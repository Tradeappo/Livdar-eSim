#!/usr/bin/env node
// The portfolio's one secret migration utility: Vercel project environments -> Cloudflare
// Worker secrets, for every project in a portfolio map, in one run.
//
// No value is ever printed, written to disk, committed, or seen by whoever runs it. Output is
// names, counts and group labels only.
//
// Where each production value comes from, in order:
//   1. readable  (plain / encrypted): Vercel REST API, decrypted value endpoint.
//   2. write-only ("sensitive"): Vercel never returns these through any API, but it does give
//      them to builds. With --relay the tool creates one throw-away build of the project:
//        - the upload holds only a tiny script, a list of NAMES and an RSA public key that was
//          generated in this process's memory a moment earlier;
//        - the script encrypts the requested values to that key (RSA-OAEP-256 + AES-256-GCM)
//          and prints only ciphertext to the build log, then exits 1;
//        - the deployment therefore always fails: it is never served, never aliased, never
//          promoted (autoAssignCustomDomains is also false), and vercel.json in the upload
//          overrides the build for this deployment only (project settings are not touched);
//        - this process reads the log, decrypts in memory, then deletes the deployment and its
//          log. The private key never leaves memory.
//      Cost: one short build per project (seconds of build time on the existing plan).
//   3. --values-file KEY=VALUE (read once, never echoed) for anything still missing.
//   Nothing is regenerated: some "internal" secrets sign links already sent to customers.
//
// Deduplication: values are compared through an HMAC keyed with a random per-run key, so the
// report can say "these 5 names across 4 projects are one credential" without revealing it.
//
// Commands:
//   plan    --inventory env-inventory.json [--scan scan.json]       offline, names only
//   migrate --map portfolio.json [--project name]... [--relay] [--values-file f] [--apply]
//           [--public-env-dir dir]
//
// portfolio.json (keep it private, it names every project):
//   [{ "project": "<vercel project id or name>", "worker": "<worker script name>", "skip": [] }]
// --public-env-dir writes <dir>/<worker>.env with NEXT_PUBLIC_* values only (public by design,
// they ship in client JavaScript) for the Cloudflare build, which inlines them.
//
// Environment: VERCEL_TOKEN, VERCEL_TEAM_ID, and for --apply CLOUDFLARE_API_TOKEN,
// CLOUDFLARE_ACCOUNT_ID. Exit codes: 0 complete, 1 names still missing, 2 usage or API error.

import crypto from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { classify, parseValuesFile, PLATFORM_KEYS } from './sync-env.mjs';

// ---------------------------------------------------------------- relay (pure parts, tested)

export const RELAY_PREFIX = 'CFRELAY';
const CHUNK = 3000;

// The script that runs inside the throw-away build. Plain Node, no dependencies.
export const RELAY_SCRIPT = `import { readFileSync } from 'node:fs';
import crypto from 'node:crypto';
const names = JSON.parse(readFileSync(new URL('./names.json', import.meta.url), 'utf8'));
const pub = readFileSync(new URL('./relay-key.pem', import.meta.url), 'utf8');
const values = {}; const absent = [];
for (const n of names) { if (typeof process.env[n] === 'string') values[n] = process.env[n]; else absent.push(n); }
const key = crypto.randomBytes(32); const iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv);
const ct = Buffer.concat([c.update(JSON.stringify(values), 'utf8'), c.final()]);
const ek = crypto.publicEncrypt({ key: pub, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, key);
const blob = Buffer.from(JSON.stringify({ ek: ek.toString('base64'), iv: iv.toString('base64'), tag: c.getAuthTag().toString('base64'), ct: ct.toString('base64') })).toString('base64');
const parts = blob.match(/.{1,${CHUNK}}/g) || [];
parts.forEach((p, i) => console.log('${RELAY_PREFIX}', i, parts.length, p));
console.log('${RELAY_PREFIX}-ABSENT', JSON.stringify(absent));
console.log('env relay done: this build fails on purpose and is never served');
process.exit(1);
`;

export function relayFiles(names, publicKeyPem) {
  const vercelJson = {
    // Per-deployment overrides from the uploaded vercel.json; project settings stay as they are.
    framework: null,
    installCommand: 'echo no-install',
    buildCommand: 'node relay.mjs',
    outputDirectory: 'relay-output-never-created',
    // Exit 1 means "do not skip the build" for Vercel's ignored build step.
    ignoreCommand: 'exit 1',
  };
  const files = {
    'package.json': JSON.stringify({ name: 'env-relay', private: true, type: 'module' }),
    'relay.mjs': RELAY_SCRIPT,
    'names.json': JSON.stringify(names),
    'relay-key.pem': publicKeyPem,
    'vercel.json': JSON.stringify(vercelJson),
  };
  return Object.entries(files).map(([file, text]) => ({ file, data: Buffer.from(text).toString('base64'), encoding: 'base64' }));
}

export function newRelayKeys() {
  return crypto.generateKeyPairSync('rsa', {
    modulusLength: 3072,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  });
}

// Lines of the build log -> { values: Map, absent: [] }. Throws if the ciphertext is incomplete.
export function openRelayLog(lines, privateKeyPem) {
  const parts = new Map(); let total = null; let absent = [];
  for (const raw of lines) {
    const line = String(raw);
    const a = line.indexOf(RELAY_PREFIX + '-ABSENT ');
    if (a >= 0) { absent = JSON.parse(line.slice(a + RELAY_PREFIX.length + 8)); continue; }
    const m = line.match(new RegExp(RELAY_PREFIX + ' (\\d+) (\\d+) ([A-Za-z0-9+/=]+)'));
    if (m) { parts.set(Number(m[1]), m[3]); total = Number(m[2]); }
  }
  if (total === null || parts.size !== total) throw new Error(`relay log incomplete (${parts.size}/${total ?? '?'} parts)`);
  const blob = JSON.parse(Buffer.from([...Array(total).keys()].map((i) => parts.get(i)).join(''), 'base64').toString('utf8'));
  const key = crypto.privateDecrypt({ key: privateKeyPem, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, Buffer.from(blob.ek, 'base64'));
  const d = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(blob.iv, 'base64'));
  d.setAuthTag(Buffer.from(blob.tag, 'base64'));
  const json = Buffer.concat([d.update(Buffer.from(blob.ct, 'base64')), d.final()]).toString('utf8');
  return { values: new Map(Object.entries(JSON.parse(json))), absent };
}

// ---------------------------------------------------------------- dedup (pure, tested)

// entries: [{ project, name, value }] -> groups of 2+ entries that hold the same value.
export function sharedValueGroups(entries, runKey = crypto.randomBytes(32)) {
  const by = new Map();
  for (const e of entries) {
    if (!e.value) continue;
    const h = crypto.createHmac('sha256', runKey).update(e.value).digest('hex');
    if (!by.has(h)) by.set(h, []);
    by.get(h).push(`${e.project}:${e.name}`);
  }
  return [...by.values()].filter((g) => g.length > 1).map((g) => g.sort());
}

// Offline plan from a names-only inventory: { project: [{ key, type, target, branch, integration }] }.
export function planFromInventory(inventory, used = {}) {
  const rows = [];
  for (const [project, list] of Object.entries(inventory)) {
    for (const e of list) {
      if (!/production/.test(e.target) || e.branch || PLATFORM_KEYS.test(e.key)) continue;
      rows.push({ project, key: e.key, writeOnly: e.type === 'sensitive' || e.type === 'secret', integration: !!e.integration, referenced: used[project] ? used[project].has(e.key) : null });
    }
  }
  const byName = new Map();
  for (const r of rows) { if (!byName.has(r.key)) byName.set(r.key, []); byName.get(r.key).push(r.project); }
  return {
    total: rows.length,
    readable: rows.filter((r) => !r.writeOnly).length,
    writeOnly: rows.filter((r) => r.writeOnly).length,
    distinctNames: byName.size,
    sharedNames: [...byName].filter(([, ps]) => ps.length > 1).map(([k, ps]) => ({ name: k, projects: ps.length })).sort((a, b) => b.projects - a.projects),
    referenced: rows.filter((r) => r.referenced === true).length,
    notReferenced: rows.filter((r) => r.referenced === false).length,
    integrationInjected: rows.filter((r) => r.integration).length,
  };
}

// ---------------------------------------------------------------- API calls

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function vercel(method, path, body) {
  const sep = path.includes('?') ? '&' : '?';
  const team = process.env.VERCEL_TEAM_ID ? `${sep}teamId=${process.env.VERCEL_TEAM_ID}` : '';
  const res = await fetch(`https://api.vercel.com${path}${team}`, {
    method,
    headers: { authorization: `Bearer ${process.env.VERCEL_TOKEN}`, 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`Vercel ${method} ${path.split('?')[0].replace(/\/env\/[^/]+$/, '/env/*')} -> HTTP ${res.status}`);
  return res.status === 204 ? null : res.json();
}

async function cloudflare(method, path, body) {
  const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}${path}`, {
    method,
    headers: { authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`, 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) throw new Error(`Cloudflare ${method} ${path} -> HTTP ${res.status} ${(json.errors || []).map((e) => e.code).join(',')}`);
  return json.result;
}

// Runs the throw-away build and returns the decrypted values, in memory only.
export async function relay(project, projectName, names) {
  const { publicKey, privateKey } = newRelayKeys();
  const dep = await vercel('POST', '/v13/deployments?skipAutoDetectionConfirmation=1', {
    name: projectName,
    project,
    target: 'production',
    autoAssignCustomDomains: false,
    files: relayFiles(names, publicKey),
    meta: { purpose: 'cf-migrate env relay, fails on purpose' },
  });
  try {
    let state = dep.readyState;
    for (let i = 0; i < 90 && !['ERROR', 'READY', 'CANCELED'].includes(state); i++) {
      await sleep(4000);
      state = (await vercel('GET', `/v13/deployments/${dep.id}`)).readyState;
    }
    if (state === 'READY') throw new Error('relay build unexpectedly succeeded; it was deleted and nothing was read');
    const events = await vercel('GET', `/v3/deployments/${dep.id}/events?builds=1&limit=-1`);
    const lines = (Array.isArray(events) ? events : []).map((e) => e.payload?.text ?? e.text ?? '');
    return openRelayLog(lines, privateKey);
  } finally {
    await vercel('DELETE', `/v13/deployments/${dep.id}`).catch((e) => console.error(`could not delete relay deployment: ${e.message}`));
  }
}

// ---------------------------------------------------------------- CLI

const arg = (n, d = null) => { const i = process.argv.indexOf(n); return i >= 0 ? process.argv[i + 1] : d; };
const args = (n) => process.argv.flatMap((a, i) => (a === n ? [process.argv[i + 1]] : []));
const flag = (n) => process.argv.includes(n);

async function cmdPlan() {
  const inv = JSON.parse(readFileSync(arg('--inventory'), 'utf8'));
  const used = {};
  if (arg('--scan')) {
    const scan = JSON.parse(readFileSync(arg('--scan'), 'utf8'));
    for (const r of scan.reports || []) used[r.project || r.name] = new Set(r.envNames);
  }
  const p = planFromInventory(inv, used);
  console.log(`production variables ${p.total}: readable ${p.readable}, write-only ${p.writeOnly}`);
  console.log(`distinct names ${p.distinctNames}; integration-injected ${p.integrationInjected}`);
  if (p.referenced || p.notReferenced) console.log(`referenced in code ${p.referenced}, not found in code ${p.notReferenced} (a lower bound: every variable is still copied)`);
  console.log('names used by several projects: ' + p.sharedNames.map((s) => `${s.name}x${s.projects}`).join(' '));
  return 0;
}

async function cmdMigrate() {
  if (!process.env.VERCEL_TOKEN) { console.error('missing VERCEL_TOKEN'); return 2; }
  const apply = flag('--apply');
  if (apply) for (const k of ['CLOUDFLARE_API_TOKEN', 'CLOUDFLARE_ACCOUNT_ID']) if (!process.env[k]) { console.error(`missing ${k}`); return 2; }
  const only = args('--project');
  const map = JSON.parse(readFileSync(arg('--map'), 'utf8')).filter((m) => !only.length || only.includes(m.project) || only.includes(m.worker));
  const supplied = arg('--values-file') ? parseValuesFile(readFileSync(arg('--values-file'), 'utf8')) : new Map();
  const runKey = crypto.randomBytes(32);
  const all = []; let missingTotal = 0;

  for (const m of map) {
    const proj = await vercel('GET', `/v9/projects/${encodeURIComponent(m.project)}`);
    const { envs } = await vercel('GET', `/v10/projects/${encodeURIComponent(m.project)}/env`);
    const { readable, writeOnly } = classify(envs, { target: 'production', skip: m.skip || [] });
    const values = new Map(); const source = { api: [], relay: [], file: [], missing: [] };
    for (const e of readable) {
      const { value } = await vercel('GET', `/v1/projects/${encodeURIComponent(m.project)}/env/${e.id}`);
      values.set(e.key, value ?? ''); source.api.push(e.key);
    }
    let need = writeOnly.map((e) => e.key);
    if (need.length && flag('--relay')) {
      const r = await relay(proj.id, proj.name, need);
      for (const n of need) if (r.values.has(n)) { values.set(n, r.values.get(n)); source.relay.push(n); }
      need = need.filter((n) => !r.values.has(n));
    }
    for (const n of need) if (supplied.has(n)) { values.set(n, supplied.get(n)); source.file.push(n); } else source.missing.push(n);

    if (apply) for (const [name, text] of values) await cloudflare('PUT', `/workers/scripts/${m.worker}/secrets`, { name, text, type: 'secret_text' });
    const pub = [...values].filter(([k]) => k.startsWith('NEXT_PUBLIC_'));
    if (arg('--public-env-dir') && pub.length) {
      mkdirSync(arg('--public-env-dir'), { recursive: true });
      writeFileSync(join(arg('--public-env-dir'), `${m.worker}.env`), pub.map(([k, v]) => `${k}=${JSON.stringify(v)}`).join('\n') + '\n', { mode: 0o600 });
    }
    for (const [name, value] of values) all.push({ project: m.worker, name, value });
    missingTotal += source.missing.length;
    console.log(`${apply ? 'APPLIED' : 'DRY RUN'} ${proj.name} -> ${m.worker}: api ${source.api.length}, relay ${source.relay.length}, file ${source.file.length}, missing ${source.missing.length}${source.missing.length ? ' (' + source.missing.sort().join(' ') + ')' : ''}`);
    values.clear();
  }
  const groups = sharedValueGroups(all, runKey);
  all.length = 0;
  console.log(`shared credentials (same value under several names or projects): ${groups.length}`);
  groups.forEach((g, i) => console.log(`  credential ${i + 1}: ${g.join(', ')}`));
  return missingTotal ? 1 : 0;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const cmd = process.argv[2];
  const run = cmd === 'plan' ? cmdPlan : cmd === 'migrate' ? cmdMigrate : null;
  if (!run) { console.error('usage: secrets.mjs plan|migrate ... (see the header)'); process.exit(2); }
  run().then((c) => process.exit(c), (e) => { console.error(String(e.message || e)); process.exit(2); });
}
