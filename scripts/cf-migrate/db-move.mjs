#!/usr/bin/env node
// Copy one Postgres database to another and prove the copy is identical, for moving a Neon
// project out of a Vercel-managed organization (Neon cannot transfer those; the documented path
// is a copy into a new project, see docs/finops/PORTFOLIO-CLOUDFLARE-MIGRATION.md).
//
// Safety:
//   - connection strings are read from environment variables NAMED on the command line, never
//     passed as arguments (so they are not in shell history or the process list) and never
//     printed; the pg tools receive them as PG* variables;
//   - the source is only read; the target must be empty unless --allow-nonempty;
//   - the dump is written to a private temporary directory (mode 0700) and deleted afterwards,
//     because it contains customer data; nothing is kept in the repository or CI artifacts;
//   - verification compares the schema fingerprint (NOT NULL constraint rows, which Postgres 18
//     catalogues and 17 does not, are left out: is_nullable already covers them), extensions, sequences, and for every table
//     the row count and an order-independent checksum of all rows; the report holds table
//     names and counts only, never row contents;
//   - the source checksums are taken again after the copy: if they changed, writes happened
//     during the copy and the run fails (repeat it inside a write freeze).
//   - --keep-backup DIR keeps an ENCRYPTED copy of the dump (AES-256-GCM, key derived with
//     scrypt from the passphrase in the variable named by --backup-key-env) plus a manifest with
//     its SHA-256 and the per-table row counts and checksums (no row contents). Keep DIR outside
//     the repository and the passphrase in a password manager; without both the file is useless.
// Rollback is the source itself: it is not modified, and the old connection string keeps
// working until the source project is deleted, which this tool never does. The encrypted
// backup is a second rollback point that survives the source.
//
// Usage:
//   SRC_URL=... DST_URL=... node scripts/cf-migrate/db-move.mjs --from-env SRC_URL --to-env DST_URL
//        [--apply] [--snapshot] [--verify-only] [--allow-nonempty] [--json report.json]
//        [--keep-backup DIR --backup-key-env VAR]
//   DST_URL=... KEY=... node scripts/cf-migrate/db-move.mjs --restore-from DIR/db.dump.enc
//        --to-env DST_URL --backup-key-env KEY [--apply] [--allow-nonempty]
//     restores an encrypted backup and verifies the result against its manifest.
// --snapshot copies a live source without a write freeze (see snapshotScript). The source is
// always opened read-only (default_transaction_read_only=on).
// Without --apply it runs the preflight only. Use the DIRECT (unpooled) connection strings.
// Exit codes: 0 identical, 1 differences or preflight failure, 2 usage.

import { execFileSync } from 'node:child_process';
import { createCipheriv, createDecipheriv, createHash, randomBytes, scryptSync } from 'node:crypto';
import { closeSync, createReadStream, createWriteStream, mkdirSync, mkdtempSync, openSync, readFileSync, readSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export function pgEnv(url) {
  const u = new URL(url);
  if (!/^postgres(ql)?:$/.test(u.protocol)) throw new Error('not a postgres URL');
  const env = {
    PGHOST: u.hostname,
    PGPORT: u.port || '5432',
    PGUSER: decodeURIComponent(u.username),
    PGPASSWORD: decodeURIComponent(u.password),
    PGDATABASE: decodeURIComponent(u.pathname.replace(/^\//, '')),
  };
  const ssl = u.searchParams.get('sslmode');
  if (ssl) env.PGSSLMODE = ssl;
  return env;
}

const baseEnv = () => {
  const keep = {};
  for (const k of ['PATH', 'HOME', 'LANG', 'LC_ALL', 'TMPDIR', 'SSL_CERT_FILE', 'PGSSLROOTCERT']) if (process.env[k]) keep[k] = process.env[k];
  return keep;
};

// Connection strings registered here are opened with default_transaction_read_only=on, so every
// statement on them (psql, pg_dump) runs in a read-only transaction: the server refuses writes.
export const READ_ONLY = new Set();

export function connEnv(url) {
  const env = { ...baseEnv(), ...pgEnv(url) };
  if (READ_ONLY.has(url)) env.PGOPTIONS = '-c default_transaction_read_only=on';
  return env;
}

function run(cmd, args, url, opts = {}) {
  return execFileSync(cmd, args, { env: connEnv(url), encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'], ...opts });
}

export function sql(url, query) {
  return run('psql', ['-X', '-A', '-t', '-F', '\t', '-v', 'ON_ERROR_STOP=1', '-c', query], url).trim();
}

const qi = (s) => '"' + String(s).replace(/"/g, '""') + '"';

export const USER_SCHEMAS = "n.nspname NOT IN ('pg_catalog','information_schema','pg_toast') AND n.nspname NOT LIKE 'pg_temp%' AND n.nspname NOT LIKE 'pg_toast_temp%'";

// Inventory queries, shared by inventory() and the snapshot script.
export const QUERIES = {
  tables: `SELECT n.nspname, c.relname FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE c.relkind IN ('r','p') AND ${USER_SCHEMAS} ORDER BY 1,2`,
  schema: `SELECT md5(coalesce(string_agg(x, '|' ORDER BY x), '')) FROM (
      SELECT table_schema||'.'||table_name||'.'||column_name||':'||data_type||':'||is_nullable||':'||coalesce(column_default,'') AS x
      FROM information_schema.columns WHERE table_schema NOT IN ('pg_catalog','information_schema')
      UNION ALL SELECT 'idx:'||schemaname||'.'||tablename||':'||indexdef FROM pg_indexes WHERE schemaname NOT IN ('pg_catalog','information_schema')
      UNION ALL SELECT 'con:'||n.nspname||'.'||conrelid::regclass::text||':'||pg_get_constraintdef(c.oid) FROM pg_constraint c JOIN pg_namespace n ON n.oid=c.connamespace WHERE ${USER_SCHEMAS} AND c.contype <> 'n'
    ) s`,
  extensions: "SELECT string_agg(extname, ',' ORDER BY extname) FROM pg_extension WHERE extname <> 'plpgsql'",
  sequences: `SELECT schemaname||'.'||sequencename||'='||coalesce(last_value::text,'null') FROM pg_sequences WHERE schemaname NOT IN ('pg_catalog','information_schema') ORDER BY 1`,
};

// A restore re-parses CHECK constraints and defaults, and Postgres may print the same expression
// with its casts in other places (e.g. `(ARRAY['a'::varchar])::text[]` becomes
// `ARRAY[('a'::varchar)::text]`). schemaNorm fingerprints the schema with casts, parentheses and
// spaces removed; a copy whose raw fingerprint differs but whose normalised one matches is
// reported as equivalent, never silently.
QUERIES.schemaNorm = QUERIES.schema.replace("string_agg(x, '|' ORDER BY x)", "string_agg(regexp_replace(x, '::[a-z_ ]+(\\[\\])?|[() ]', '', 'g'), '|' ORDER BY regexp_replace(x, '::[a-z_ ]+(\\[\\])?|[() ]', '', 'g'))");

export const checksumSql = (s, t) => `SELECT count(*), md5(coalesce(string_agg(h, '' ORDER BY h), '')) FROM (SELECT md5(r::text) AS h FROM ${qi(s)}.${qi(t)} r) x`;

export function inventory(url) {
  const tables = sql(url, QUERIES.tables).split('\n').filter(Boolean).map((l) => l.split('\t'));
  const schema = sql(url, QUERIES.schema);
  const schemaNorm = sql(url, QUERIES.schemaNorm);
  const extensions = sql(url, QUERIES.extensions);
  const sequences = sql(url, QUERIES.sequences).split('\n').filter(Boolean);
  return { tables, schema, schemaNorm, extensions, sequences };
}

export function tableChecksums(url, tables) {
  const out = {};
  for (const [s, t] of tables) {
    const name = `${s}.${t}`;
    const [count, sum] = sql(url, checksumSql(s, t)).split('\t');
    out[name] = { rows: Number(count), sum };
  }
  return out;
}

// Sequences are not transactional. In snapshot mode pg_dump reads them before the source state is
// taken, so the source may legitimately be ahead of the copy; only a copy AHEAD of the source, or
// a missing sequence, is a difference (`sequencesMayAdvance`).
export function compareSequences(src, copy, sequencesMayAdvance = false) {
  const parse = (list) => new Map(list.map((x) => { const k = x.lastIndexOf('='); return [x.slice(0, k), x.slice(k + 1)]; }));
  const a = parse(src); const b = parse(copy);
  let diff = 0;
  for (const name of new Set([...a.keys(), ...b.keys()])) {
    const x = a.get(name); const y = b.get(name);
    if (x === undefined || y === undefined) { diff++; continue; }
    if (x === y) continue;
    if (sequencesMayAdvance && x !== 'null' && (y === 'null' || BigInt(y) <= BigInt(x))) continue;
    diff++;
  }
  return diff;
}

export function compareStates(a, b, { sequencesMayAdvance = false } = {}) {
  const diffs = [];
  if (a.schema !== b.schema && !(a.schemaNorm && a.schemaNorm === b.schemaNorm)) diffs.push('schema fingerprint');
  if ((a.extensions || '') !== (b.extensions || '')) diffs.push(`extensions (${a.extensions || 'none'} vs ${b.extensions || 'none'})`);
  const seqDiff = compareSequences(a.sequences, b.sequences, sequencesMayAdvance);
  if (seqDiff) diffs.push(`${seqDiff} sequence values`);
  const names = new Set([...Object.keys(a.sums), ...Object.keys(b.sums)]);
  for (const n of names) {
    const x = a.sums[n]; const y = b.sums[n];
    if (!x || !y) diffs.push(`table ${n} missing on one side`);
    else if (x.rows !== y.rows) diffs.push(`table ${n}: ${x.rows} vs ${y.rows} rows`);
    else if (x.sum !== y.sum) diffs.push(`table ${n}: same row count, different content`);
  }
  return diffs;
}

// Encrypted backup format: MAGIC | salt (16) | iv (12) | AES-256-GCM ciphertext | tag (16).
const MAGIC = Buffer.from('LVDB1');
const HEAD = MAGIC.length + 16 + 12;
const deriveKey = (pass, salt) => scryptSync(pass, salt, 32, { N: 1 << 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });

export function checkPassphrase(pass) {
  if (!pass || pass.length < 20) throw new Error('backup passphrase missing or shorter than 20 characters');
  return pass;
}

export async function encryptFile(input, output, pass) {
  const salt = randomBytes(16); const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', deriveKey(checkPassphrase(pass), salt), iv);
  const out = createWriteStream(output, { mode: 0o600 });
  out.write(Buffer.concat([MAGIC, salt, iv]));
  await pipeline(createReadStream(input), cipher, out, { end: false });
  out.end(cipher.getAuthTag());
  await new Promise((res, rej) => { out.on('finish', res); out.on('error', rej); });
}

export async function decryptFile(input, output, pass) {
  const size = statSync(input).size;
  if (size < HEAD + 16) throw new Error('backup file too short');
  const fd = openSync(input, 'r');
  const head = Buffer.alloc(HEAD); readSync(fd, head, 0, HEAD, 0);
  const tag = Buffer.alloc(16); readSync(fd, tag, 0, 16, size - 16);
  closeSync(fd);
  if (!head.subarray(0, MAGIC.length).equals(MAGIC)) throw new Error('not a db-move backup');
  const salt = head.subarray(MAGIC.length, MAGIC.length + 16);
  const iv = head.subarray(MAGIC.length + 16, HEAD);
  const decipher = createDecipheriv('aes-256-gcm', deriveKey(checkPassphrase(pass), salt), iv);
  decipher.setAuthTag(tag);
  try {
    await pipeline(createReadStream(input, { start: HEAD, end: size - 17 }), decipher, createWriteStream(output, { mode: 0o600 }));
  } catch (e) {
    rmSync(output, { force: true });
    throw new Error('backup could not be decrypted: wrong passphrase or the file was altered');
  }
}

export async function sha256File(file) {
  const h = createHash('sha256');
  await pipeline(createReadStream(file), h);
  return h.digest('hex');
}

// What the manifest records about a database: enough to prove a restore is complete, nothing
// that reveals a row.
export const stateSummary = (st) => ({ schema: st.schema, schemaNorm: st.schemaNorm, extensions: st.extensions, sequences: st.sequences, sums: st.sums });

function serverMajor(url) { return Number(sql(url, 'SHOW server_version_num')) / 10000 | 0; }
function clientMajor(cmd) { return Number((execFileSync(cmd, ['--version'], { encoding: 'utf8' }).match(/(\d+)\./) || [])[1]); }

function state(url) {
  const inv = inventory(url);
  return { ...inv, sums: tableChecksums(url, inv.tables) };
}

// --snapshot: copy a LIVE source without a write freeze. One read-only REPEATABLE READ transaction
// exports its snapshot, pg_dump dumps exactly that snapshot (--snapshot), and the same transaction
// then computes the inventory and per-table checksums. Source state and dump therefore describe
// the same instant, so writes the application makes meanwhile cannot make the verification fail.
const shq = (x) => `'${String(x).replace(/'/g, `'\\''`)}'`;

export function snapshotScript(tables, dumpPath) {
  const lines = [
    'BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;',
    'SELECT pg_export_snapshot() AS livdar_snap \\gset',
    '\\setenv LIVDAR_SNAP :livdar_snap',
    `\\! pg_dump -Fc --no-owner --no-acl --snapshot="$LIVDAR_SNAP" -f ${shq(dumpPath)} && echo '@@dump ok' || echo '@@dump failed'`,
    '\\echo @@schema', `${QUERIES.schema};`,
    '\\echo @@schemanorm', `${QUERIES.schemaNorm};`,
    '\\echo @@extensions', `${QUERIES.extensions};`,
    '\\echo @@sequences', `${QUERIES.sequences};`,
  ];
  for (const [s, t] of tables) lines.push(`\\echo @@table ${s}.${t}`, `${checksumSql(s, t)};`);
  lines.push('\\echo @@end', 'COMMIT;');
  return lines.join('\n') + '\n';
}

export function parseSnapshotOutput(out) {
  const sections = new Map(); let cur = null; let dumped = null;
  for (const line of out.split('\n')) {
    if (line === '@@dump ok' || line === '@@dump failed') { dumped = line === '@@dump ok'; continue; }
    if (line.startsWith('@@')) { cur = line.slice(2); sections.set(cur, []); continue; }
    if (cur) sections.get(cur).push(line);
  }
  if (!sections.has('end')) throw new Error('snapshot script did not finish');
  const first = (k) => (sections.get(k) || [])[0] || '';
  const sums = {};
  for (const [k, v] of sections) {
    if (!k.startsWith('table ')) continue;
    const [count, sum] = (v[0] || '').split('\t');
    sums[k.slice(6)] = { rows: Number(count), sum };
  }
  return { dumped, schema: first('schema'), schemaNorm: first('schemanorm'), extensions: first('extensions'), sequences: (sections.get('sequences') || []).filter(Boolean), sums };
}

function snapshotDump(src, dump, work) {
  const tables = sql(src, QUERIES.tables).split('\n').filter(Boolean).map((l) => l.split('\t'));
  const script = join(work, 'snapshot.sql');
  writeFileSync(script, snapshotScript(tables, dump), { mode: 0o600 });
  const out = run('psql', ['-X', '-q', '-A', '-t', '-F', '\t', '-v', 'ON_ERROR_STOP=1', '-f', script], src);
  const st = parseSnapshotOutput(out);
  if (!st.dumped || !statSync(dump).size) throw new Error('pg_dump of the exported snapshot failed');
  return { ...st, tables };
}

async function restore(argv, get, step, report) {
  const file = get('--restore-from');
  const dst = process.env[get('--to-env') || ''];
  const pass = process.env[get('--backup-key-env') || ''];
  if (!dst || !pass) { console.error('usage: --restore-from FILE --to-env VAR --backup-key-env VAR'); return 2; }
  const manifest = JSON.parse(readFileSync(file.replace(/\.enc$/, '') + '.manifest.json', 'utf8'));
  const digest = await sha256File(file);
  if (digest !== manifest.sha256) { step('FAIL backup checksum does not match its manifest'); return 1; }
  step(`backup checksum matches its manifest (taken ${manifest.at}, ${Object.keys(manifest.state.sums).length} tables)`);
  const dMaj = serverMajor(dst);
  if (dMaj < manifest.sourceMajor) { step('FAIL target major version is older than the backup source'); return 1; }
  const dstTables = inventory(dst).tables.length;
  if (dstTables && !argv.includes('--allow-nonempty')) { step(`FAIL target already has ${dstTables} tables`); return 1; }
  if (!argv.includes('--apply')) { step('preflight passed; rerun with --apply to restore'); return 0; }
  const work = mkdtempSync(join(tmpdir(), 'dbrestore-'));
  try {
    const dump = join(work, 'db.dump');
    await decryptFile(file, dump, pass);
    run('pg_restore', ['--no-owner', '--no-acl', '--exit-on-error', '-d', pgEnv(dst).PGDATABASE, dump], dst);
    step('restore finished');
  } finally {
    rmSync(work, { recursive: true, force: true });
    step('temporary decrypted dump deleted');
  }
  const copy = state(dst);
  const diffs = compareStates(manifest.state, copy);
  report.tables = Object.fromEntries(Object.entries(manifest.state.sums).map(([n, t]) => [n, { rows: t.rows, identical: !!copy.sums[n] && copy.sums[n].rows === t.rows && copy.sums[n].sum === t.sum }]));
  if (diffs.length) { step(`FAIL restore differs from the backup: ${diffs.join('; ')}`); return 1; }
  step(`verified against the manifest: schema, extensions, ${copy.sequences.length} sequences and ${copy.tables.length} tables identical`);
  return 0;
}

async function main(argv) {
  const get = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null; };
  const report = { at: new Date().toISOString(), steps: [] };
  const step = (s) => { report.steps.push(s); console.log(s); };
  if (get('--restore-from')) {
    const code = await restore(argv, get, step, report);
    if (get('--json')) writeFileSync(get('--json'), JSON.stringify(report, null, 2));
    return code;
  }
  const src = process.env[get('--from-env') || ''];
  const dst = process.env[get('--to-env') || ''];
  if (!src || !dst) { console.error('usage: --from-env VAR --to-env VAR (variables holding the direct connection strings)'); return 2; }
  READ_ONLY.add(src);
  const apply = argv.includes('--apply');
  const verifyOnly = argv.includes('--verify-only');
  const backupDir = get('--keep-backup');
  const pass = backupDir ? process.env[get('--backup-key-env') || ''] : null;
  if (backupDir) {
    try { checkPassphrase(pass); } catch (e) { console.error(`${e.message}: set it in the variable named by --backup-key-env`); return 2; }
    if (verifyOnly) { console.error('--keep-backup needs a copy, not --verify-only'); return 2; }
  }

  const sMaj = serverMajor(src); const dMaj = serverMajor(dst); const cMaj = clientMajor('pg_dump');
  step(`source Postgres ${sMaj}, target Postgres ${dMaj}, pg_dump ${cMaj}`);
  if (dMaj < sMaj) { step('FAIL target major version is older than the source'); return 1; }
  if (!verifyOnly && cMaj < sMaj) { step(`FAIL pg_dump ${cMaj} cannot dump Postgres ${sMaj}: install postgresql-client-${sMaj}`); return 1; }

  const snapshot = argv.includes('--snapshot');
  if (snapshot && verifyOnly) { console.error('--snapshot copies; it cannot be combined with --verify-only'); return 2; }
  let before = null;
  if (snapshot) step(`source: ${sql(src, QUERIES.tables).split('\n').filter(Boolean).length} tables (checksums are taken inside the dump snapshot)`);
  else {
    before = state(src);
    const rows = Object.values(before.sums).reduce((a, t) => a + t.rows, 0);
    step(`source: ${before.tables.length} tables, ${rows} rows, extensions ${before.extensions || 'none'}`);
  }
  const dstTables = inventory(dst).tables.length;
  if (!verifyOnly && dstTables && !argv.includes('--allow-nonempty')) { step(`FAIL target already has ${dstTables} tables`); return 1; }

  if (!verifyOnly) {
    if (!apply) { step('preflight passed; rerun with --apply to copy'); return 0; }
    const work = mkdtempSync(join(tmpdir(), 'dbmove-'));
    try {
      const dump = join(work, 'db.dump');
      if (snapshot) {
        before = snapshotDump(src, dump, work);
        const rows = Object.values(before.sums).reduce((a, t) => a + t.rows, 0);
        step(`snapshot dump written to a private temporary directory: ${before.tables.length} tables, ${rows} rows, extensions ${before.extensions || 'none'}`);
      } else {
        run('pg_dump', ['-Fc', '--no-owner', '--no-acl', '-f', dump], src);
        step('dump written to a private temporary directory');
      }
      if (backupDir) {
        mkdirSync(backupDir, { recursive: true, mode: 0o700 });
        const stamp = report.at.replace(/[:.]/g, '-');
        const enc = join(backupDir, `db-${stamp}.dump.enc`);
        await encryptFile(dump, enc, pass);
        const manifest = { at: report.at, sourceMajor: sMaj, cipher: 'aes-256-gcm, scrypt N=32768 r=8 p=1', sha256: await sha256File(enc), bytes: statSync(enc).size, state: stateSummary(before) };
        writeFileSync(enc.replace(/\.enc$/, '') + '.manifest.json', JSON.stringify(manifest, null, 2), { mode: 0o600 });
        step(`encrypted backup kept: ${enc} (+ manifest)`);
      }
      run('pg_restore', ['--no-owner', '--no-acl', '--exit-on-error', '-d', pgEnv(dst).PGDATABASE, dump], dst);
      step('restore finished');
    } finally {
      rmSync(work, { recursive: true, force: true });
      step('temporary dump deleted');
    }
  }

  const copy = state(dst);
  const after = snapshot ? before : state(src);
  const changed = snapshot ? [] : compareStates(before, after);
  const diffs = compareStates(after, copy, { sequencesMayAdvance: snapshot });
  report.tables = Object.fromEntries(Object.entries(after.sums).map(([n, t]) => [n, { rows: t.rows, identical: !!copy.sums[n] && copy.sums[n].rows === t.rows && copy.sums[n].sum === t.sum }]));
  if (changed.length) step(`FAIL the source changed during the copy (${changed.length} differences): repeat inside a write freeze`);
  if (diffs.length) step(`FAIL copy differs: ${diffs.join('; ')}`);
  else step(`verified: schema${after.schema === copy.schema ? '' : ' (equivalent: differs only in how casts are printed)'}, extensions, ${after.sequences.length} sequences and ${after.tables.length} tables identical`);
  if (get('--json')) writeFileSync(get('--json'), JSON.stringify(report, null, 2));
  return changed.length || diffs.length ? 1 : 0;
}

if (import.meta.url === `file://${process.argv[1]}`) main(process.argv.slice(2)).then((c) => process.exit(c), (e) => { console.error(String(e.message || e).replace(/postgres(ql)?:\/\/[^\s]+/g, '<url>')); process.exit(2); });
