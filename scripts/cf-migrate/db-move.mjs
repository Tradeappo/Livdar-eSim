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
//   - verification compares the schema fingerprint, extensions, sequences, and for every table
//     the row count and an order-independent checksum of all rows; the report holds table
//     names and counts only, never row contents;
//   - the source checksums are taken again after the copy: if they changed, writes happened
//     during the copy and the run fails (repeat it inside a write freeze).
// Rollback is the source itself: it is not modified, and the old connection string keeps
// working until the source project is deleted, which this tool never does.
//
// Usage:
//   SRC_URL=... DST_URL=... node scripts/cf-migrate/db-move.mjs --from-env SRC_URL --to-env DST_URL
//        [--apply] [--verify-only] [--allow-nonempty] [--json report.json]
// Without --apply it runs the preflight only. Use the DIRECT (unpooled) connection strings.
// Exit codes: 0 identical, 1 differences or preflight failure, 2 usage.

import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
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

function run(cmd, args, url, opts = {}) {
  return execFileSync(cmd, args, { env: { ...baseEnv(), ...pgEnv(url) }, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'], ...opts });
}

export function sql(url, query) {
  return run('psql', ['-X', '-A', '-t', '-F', '\t', '-v', 'ON_ERROR_STOP=1', '-c', query], url).trim();
}

const qi = (s) => '"' + String(s).replace(/"/g, '""') + '"';

export const USER_SCHEMAS = "n.nspname NOT IN ('pg_catalog','information_schema','pg_toast') AND n.nspname NOT LIKE 'pg_temp%' AND n.nspname NOT LIKE 'pg_toast_temp%'";

export function inventory(url) {
  const tables = sql(url, `SELECT n.nspname, c.relname FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE c.relkind IN ('r','p') AND ${USER_SCHEMAS} ORDER BY 1,2`)
    .split('\n').filter(Boolean).map((l) => l.split('\t'));
  const schema = sql(url, `SELECT md5(coalesce(string_agg(x, '|' ORDER BY x), '')) FROM (
      SELECT table_schema||'.'||table_name||'.'||column_name||':'||data_type||':'||is_nullable||':'||coalesce(column_default,'') AS x
      FROM information_schema.columns WHERE table_schema NOT IN ('pg_catalog','information_schema')
      UNION ALL SELECT 'idx:'||schemaname||'.'||tablename||':'||indexdef FROM pg_indexes WHERE schemaname NOT IN ('pg_catalog','information_schema')
      UNION ALL SELECT 'con:'||n.nspname||'.'||conrelid::regclass::text||':'||pg_get_constraintdef(c.oid) FROM pg_constraint c JOIN pg_namespace n ON n.oid=c.connamespace WHERE ${USER_SCHEMAS}
    ) s`);
  const extensions = sql(url, "SELECT string_agg(extname, ',' ORDER BY extname) FROM pg_extension WHERE extname <> 'plpgsql'");
  const sequences = sql(url, `SELECT schemaname||'.'||sequencename||'='||coalesce(last_value::text,'null') FROM pg_sequences WHERE schemaname NOT IN ('pg_catalog','information_schema') ORDER BY 1`)
    .split('\n').filter(Boolean);
  return { tables, schema, extensions, sequences };
}

export function tableChecksums(url, tables) {
  const out = {};
  for (const [s, t] of tables) {
    const name = `${s}.${t}`;
    const [count, sum] = sql(url, `SELECT count(*), md5(coalesce(string_agg(h, '' ORDER BY h), '')) FROM (SELECT md5(r::text) AS h FROM ${qi(s)}.${qi(t)} r) x`).split('\t');
    out[name] = { rows: Number(count), sum };
  }
  return out;
}

export function compareStates(a, b) {
  const diffs = [];
  if (a.schema !== b.schema) diffs.push('schema fingerprint');
  if ((a.extensions || '') !== (b.extensions || '')) diffs.push(`extensions (${a.extensions || 'none'} vs ${b.extensions || 'none'})`);
  const seqA = new Set(a.sequences); const seqB = new Set(b.sequences);
  const seqDiff = [...seqA].filter((x) => !seqB.has(x)).length + [...seqB].filter((x) => !seqA.has(x)).length;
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

function serverMajor(url) { return Number(sql(url, 'SHOW server_version_num')) / 10000 | 0; }
function clientMajor(cmd) { return Number((execFileSync(cmd, ['--version'], { encoding: 'utf8' }).match(/(\d+)\./) || [])[1]); }

function state(url) {
  const inv = inventory(url);
  return { ...inv, sums: tableChecksums(url, inv.tables) };
}

async function main(argv) {
  const get = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null; };
  const src = process.env[get('--from-env') || ''];
  const dst = process.env[get('--to-env') || ''];
  if (!src || !dst) { console.error('usage: --from-env VAR --to-env VAR (variables holding the direct connection strings)'); return 2; }
  const apply = argv.includes('--apply');
  const verifyOnly = argv.includes('--verify-only');
  const report = { at: new Date().toISOString(), steps: [] };
  const step = (s) => { report.steps.push(s); console.log(s); };

  const sMaj = serverMajor(src); const dMaj = serverMajor(dst); const cMaj = clientMajor('pg_dump');
  step(`source Postgres ${sMaj}, target Postgres ${dMaj}, pg_dump ${cMaj}`);
  if (dMaj < sMaj) { step('FAIL target major version is older than the source'); return 1; }
  if (!verifyOnly && cMaj < sMaj) { step(`FAIL pg_dump ${cMaj} cannot dump Postgres ${sMaj}: install postgresql-client-${sMaj}`); return 1; }

  const before = state(src);
  const rows = Object.values(before.sums).reduce((a, t) => a + t.rows, 0);
  step(`source: ${before.tables.length} tables, ${rows} rows, extensions ${before.extensions || 'none'}`);
  const dstTables = inventory(dst).tables.length;
  if (!verifyOnly && dstTables && !argv.includes('--allow-nonempty')) { step(`FAIL target already has ${dstTables} tables`); return 1; }

  if (!verifyOnly) {
    if (!apply) { step('preflight passed; rerun with --apply to copy'); return 0; }
    const work = mkdtempSync(join(tmpdir(), 'dbmove-'));
    try {
      const dump = join(work, 'db.dump');
      run('pg_dump', ['-Fc', '--no-owner', '--no-acl', '-f', dump], src);
      step('dump written to a private temporary directory');
      run('pg_restore', ['--no-owner', '--no-acl', '--exit-on-error', '-d', pgEnv(dst).PGDATABASE, dump], dst);
      step('restore finished');
    } finally {
      rmSync(work, { recursive: true, force: true });
      step('temporary dump deleted');
    }
  }

  const copy = state(dst);
  const after = state(src);
  const changed = compareStates(before, after);
  const diffs = compareStates(after, copy);
  report.tables = Object.fromEntries(Object.entries(after.sums).map(([n, t]) => [n, { rows: t.rows, identical: !!copy.sums[n] && copy.sums[n].rows === t.rows && copy.sums[n].sum === t.sum }]));
  if (changed.length) step(`FAIL the source changed during the copy (${changed.length} differences): repeat inside a write freeze`);
  if (diffs.length) step(`FAIL copy differs: ${diffs.join('; ')}`);
  else step(`verified: schema, extensions, ${after.sequences.length} sequences and ${after.tables.length} tables identical`);
  if (get('--json')) writeFileSync(get('--json'), JSON.stringify(report, null, 2));
  return changed.length || diffs.length ? 1 : 0;
}

if (import.meta.url === `file://${process.argv[1]}`) main(process.argv.slice(2)).then((c) => process.exit(c), (e) => { console.error(String(e.message || e).replace(/postgres(ql)?:\/\/[^\s]+/g, '<url>')); process.exit(2); });
