#!/usr/bin/env node
// The portfolio's one secret migration utility: Vercel project environments -> Cloudflare
// Worker secrets, for every project in a portfolio map, in one run.
//
// No value is ever printed, written to disk, committed, or seen by whoever runs it. Output is
// names, counts and group labels only.
//
// Where each production value comes from, in order (supported mechanisms only):
//   1. readable (plain / encrypted): Vercel REST API, decrypted value endpoint.
//   2. database variables injected by the Neon integration: the Neon API (NEON_API_KEY), from
//      the map entry's "neon" block. One pooled and one direct URI give every derived name.
//   3. --values-file: one KEY=VALUE file the owner builds once from the original providers
//      (Stripe, Resend, ...) or from an existing secret store or local env file. A plain KEY
//      applies to every project that needs it (a shared credential is entered once);
//      "project:KEY" overrides it for one project. Read once, never echoed.
//   Vercel "sensitive" values are never extracted from Vercel by any route (no build-log
//   tricks): `owner-list` prints the deduplicated names that only their providers can supply.
//   4. regeneration, only for REGENERABLE names the map entry allows (secrets used only between
//      our own systems). Everything else keeps its value: some sign links already sent to
//      customers.
//
// Deduplication: values are compared through an HMAC keyed with a random per-run key, so the
// report can say "these 5 names across 4 projects are one credential" without revealing it.
//
// Commands:
//   plan       --inventory env-inventory.json [--scan scan.json]    offline, names only
//   owner-list --inventory env-inventory.json [--neon-projects a,b]  offline: what only the
//              owner can supply, one line per credential name, grouped by provider
//   migrate    --map portfolio.json [--project name]... [--values-file f] [--apply]
//           [--create-workers] [--public-env-dir dir]
//
// portfolio.json (keep it private, it names every project):
//   [{ "project": "<vercel project id or name>", "worker": "<worker script name>",
//      "skip": [],        obsolete names: not read by the code any more, build-only, dev keys
//      "cutover": [],     names set only at cutover from the new provider (database URLs from
//                         the independent Neon project, Blob tokens replaced by R2 bindings)
//      "regenerate": [],  names from REGENERABLE that may get a new random value when no
//                         supported mechanism can read the current one
//      "set": { "NAME": "value" },  non-secret values for write-only names, recovered from a
//                         verified public source (a site URL from the production domain)
//      "cronDispatcher": "<worker>",  optional: CRON_SECRET is mirrored there as
//                         CRON_SECRET_<WORKER>, so the dispatcher and the app always agree
//      "neon": { "projectId": "...", "branchId": "...", "database": "...", "role": "..." } }]
// NEXT_PUBLIC_* values are never Worker secrets: the build inlines them, so --public-env-dir
// writes <dir>/<worker>.env with them (public by design, they ship in client JavaScript).
// --create-workers: a production Worker that does not exist yet gets an inert placeholder (503
// to every request, workers.dev and preview URLs off, no route), only so that it can hold
// secrets before the real deploy. It is not a cutover: no hostname reaches it. Secrets survive
// the later deploy of the real application under the same name.
// After --apply the Worker's secret names are read back and compared with what was written.
//
// Environment: VERCEL_TOKEN, VERCEL_TEAM_ID, NEON_API_KEY (when a map entry has neon), and for --apply CLOUDFLARE_API_TOKEN,
// CLOUDFLARE_ACCOUNT_ID. Exit codes: 0 complete, 1 names still missing, 2 usage or API error or a
// name absent after apply.

import crypto from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { classify, parseValuesFile, PLATFORM_KEYS } from './sync-env.mjs';

// ---------------------------------------------------------------- providers (pure, tested)

// The names the Vercel Neon integration injects, derived from the two URIs Neon's API returns.
// prefix: the integration's optional name prefix (for example DATABASE_ gives DATABASE_PGHOST).
export function neonDerived(pooledUri, directUri, prefix = '') {
  const p = new URL(pooledUri); const d = new URL(directUri);
  const db = decodeURIComponent(d.pathname.slice(1));
  const user = decodeURIComponent(d.username); const pass = decodeURIComponent(d.password);
  const noSsl = (u) => { const x = new URL(u); x.searchParams.delete('sslmode'); x.searchParams.delete('channel_binding'); return x.toString(); };
  const prisma = new URL(pooledUri); prisma.searchParams.set('pgbouncer', 'true'); prisma.searchParams.set('connect_timeout', '15');
  const base = new Map([
    ['DATABASE_URL', pooledUri], ['DATABASE_URL_UNPOOLED', directUri],
    ['POSTGRES_URL', pooledUri], ['POSTGRES_URL_NON_POOLING', directUri],
    ['POSTGRES_URL_NO_SSL', noSsl(pooledUri)], ['POSTGRES_PRISMA_URL', prisma.toString()],
    ['PGHOST', p.hostname], ['PGHOST_UNPOOLED', d.hostname], ['POSTGRES_HOST', p.hostname],
    ['PGUSER', user], ['POSTGRES_USER', user], ['PGPASSWORD', pass], ['POSTGRES_PASSWORD', pass],
    ['PGDATABASE', db], ['POSTGRES_DATABASE', db],
  ]);
  if (!prefix) return base;
  const out = new Map(base);
  for (const [k, v] of base) out.set(prefix + k.replace(/^DATABASE_/, ''), v);
  out.set(prefix + 'URL', pooledUri); out.set(prefix + 'URL_UNPOOLED', directUri);
  return out;
}

// Which original provider issues a credential, from its name (for the owner list).
const PROVIDERS = [
  ['Stripe', /^(NEXT_PUBLIC_)?STRIPE_/], ['Resend', /^RESEND_/], ['Neon / Postgres', /^(DATABASE_URL|DATABASE_(PG|POSTGRES_)|POSTGRES_|PG[A-Z_]+$|NEON_)/],
  ['Vercel Blob', /^BLOB_/], ['Oblio', /^OBLIO_/], ['SMSLink', /^SMSLINK_/], ['Google', /^(GOOGLE_|GA_|NEXT_PUBLIC_GA|NEXT_PUBLIC_GTM|GTM_)/],
  ['OpenAI', /^OPENAI_/], ['Anthropic', /^ANTHROPIC_/], ['Upstash / KV', /^(KV_|UPSTASH_|REDIS_)/], ['SMTP', /^(SMTP_|EMAIL_SERVER|MAIL_)/],
  ['ONRC', /^ONRC_/], ['Auth', /^(NEXTAUTH_|AUTH_|JWT_|SESSION_)/],
];
// Secrets used only between our own systems: a new random value is safe at cutover (cron
// calls, admin sessions). Everything else that is internal keeps its value: it signs links
// already sent to customers, salts stored hashes, or is shared with a third party.
export const REGENERABLE = new Set(['CRON_SECRET', 'ADMIN_SESSION_SECRET']);

export function providerOf(name) {
  if (REGENERABLE.has(name)) return 'Regenerate at cutover (no owner input)';
  for (const [p, re] of PROVIDERS) if (re.test(name)) return p;
  return /SECRET|SALT|SIGNING|TOKEN$/.test(name) ? 'Internal (keep the current value)' : 'Other';
}

// The owner's part, deduplicated: write-only names no supported mechanism can read, one line
// per name with the projects that need it. Database names are left out for projects whose
// database the Neon API supplies.
export function ownerList(inventory, neonProjects = new Set()) {
  const need = new Map();
  for (const [project, list] of Object.entries(inventory)) {
    for (const e of list) {
      if (!/production/.test(e.target) || e.branch || PLATFORM_KEYS.test(e.key)) continue;
      if (!(e.type === 'sensitive' || e.type === 'secret')) continue;
      if (neonProjects.has(project) && providerOf(e.key) === 'Neon / Postgres') continue;
      if (REGENERABLE.has(e.key)) continue;
      if (!need.has(e.key)) need.set(e.key, new Set());
      need.get(e.key).add(project);
    }
  }
  const groups = {};
  for (const [name, ps] of [...need].sort()) (groups[providerOf(name)] ||= []).push({ name, projects: [...ps].sort() });
  return { names: need.size, entries: [...need.values()].reduce((a, s) => a + s.size, 0), groups };
}

// A value for project p and name k from the owner's file: "p:k" first, then "k".
export function suppliedValue(supplied, project, worker, key) {
  for (const k of [`${project}:${key}`, `${worker}:${key}`, key]) if (supplied.has(k)) return supplied.get(k);
  return undefined;
}

// Write-only names no mechanism could read. A name the Worker already holds (entered by the
// owner, or regenerated by an earlier run) keeps its value. Otherwise a name in REGENERABLE that
// the map entry allows gets a new random value; CRON_SECRET is regenerated again only when the
// dispatcher lacks its mirror, and then both get one new value, so they always agree.
export function resolveRegeneration(missing, allowed = [], existing = new Set(), mirrorPresent = true) {
  const out = { regenerate: [], keep: [], missing: [] };
  for (const n of missing) {
    if (!REGENERABLE.has(n) || !allowed.includes(n)) (existing.has(n) ? out.keep : out.missing).push(n);
    else if (existing.has(n) && (n !== 'CRON_SECRET' || mirrorPresent)) out.keep.push(n);
    else out.regenerate.push(n);
  }
  return out;
}

// Names that become Worker secrets: everything except NEXT_PUBLIC_* (inlined at build time).
export const isBuildPublic = (name) => name.startsWith('NEXT_PUBLIC_');
export const mirrorName = (worker) => `CRON_SECRET_${worker.toUpperCase().replace(/[^A-Z0-9]/g, '_')}`;

// The inert script a not-yet-deployed production Worker holds until the real deploy.
export const PLACEHOLDER = "export default { fetch() { return new Response('Not deployed yet', { status: 503, headers: { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } }); } };\n";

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

async function workerExists(name) {
  const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/workers/scripts/${name}/settings`, { headers: { authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}` } });
  if (res.status === 404) return false;
  if (!res.ok) throw new Error(`Cloudflare GET /workers/scripts/${name}/settings -> HTTP ${res.status}`);
  return true;
}

async function createPlaceholder(name) {
  const form = new FormData();
  form.append('metadata', JSON.stringify({ main_module: 'placeholder.mjs', compatibility_date: '2026-12-17' }));
  form.append('placeholder.mjs', new Blob([PLACEHOLDER], { type: 'application/javascript+module' }), 'placeholder.mjs');
  const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/workers/scripts/${name}`, { method: 'PUT', headers: { authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}` }, body: form });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) throw new Error(`Cloudflare PUT /workers/scripts/${name} -> HTTP ${res.status} ${(json.errors || []).map((e) => e.code).join(',')}`);
  await cloudflare('POST', `/workers/scripts/${name}/subdomain`, { enabled: false, previews_enabled: false });
}

const secretNames = async (worker) => new Set((await cloudflare('GET', `/workers/scripts/${worker}/secrets`)).map((x) => x.name));

async function neonUris(n) {
  const q = (pooled) => new URLSearchParams({ branch_id: n.branchId, database_name: n.database, role_name: n.role, pooled: String(pooled) });
  const get = async (pooled) => {
    const res = await fetch(`https://console.neon.tech/api/v2/projects/${n.projectId}/connection_uri?${q(pooled)}`, { headers: { authorization: `Bearer ${process.env.NEON_API_KEY}`, accept: 'application/json' } });
    if (!res.ok) throw new Error(`Neon connection_uri ${n.projectId} -> HTTP ${res.status}`);
    return (await res.json()).uri;
  };
  return neonDerived(await get(true), await get(false));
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

async function cmdOwnerList() {
  const inv = JSON.parse(readFileSync(arg('--inventory'), 'utf8'));
  const r = ownerList(inv, new Set((arg('--neon-projects') || '').split(',').filter(Boolean)));
  console.log(`owner-supplied credentials: ${r.names} names (${r.entries} project entries)`);
  for (const [prov, list] of Object.entries(r.groups)) {
    console.log(`${prov}:`);
    for (const e of list) console.log(`  ${e.name}  (${e.projects.length} project${e.projects.length > 1 ? 's' : ''}: ${e.projects.join(', ')})`);
  }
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

  const created = new Set();
  const ensure = async (name) => {
    if (created.has(name) || await workerExists(name)) return true;
    if (!flag('--create-workers')) return false;
    await createPlaceholder(name); created.add(name);
    console.log(`created placeholder Worker ${name} (503, workers.dev off, no route)`);
    return true;
  };
  let problems = 0;

  for (const m of map) {
    const proj = await vercel('GET', `/v9/projects/${encodeURIComponent(m.project)}`);
    const { envs } = await vercel('GET', `/v10/projects/${encodeURIComponent(m.project)}/env`);
    const { readable, writeOnly } = classify(envs, { target: 'production', skip: [...(m.skip || []), ...(m.cutover || [])] });
    const values = new Map(); const source = { api: [], neon: [], set: [], file: [], regenerated: [], kept: [], missing: [] };
    for (const e of readable) {
      const { value } = await vercel('GET', `/v1/projects/${encodeURIComponent(m.project)}/env/${e.id}`);
      values.set(e.key, value ?? ''); source.api.push(e.key);
    }
    let need = writeOnly.map((e) => e.key);
    if (need.length && m.neon) {
      if (!process.env.NEON_API_KEY) { console.error('missing NEON_API_KEY'); return 2; }
      const derived = await neonUris(m.neon);
      for (const n of need) if (derived.has(n)) { values.set(n, derived.get(n)); source.neon.push(n); }
      need = need.filter((n) => !derived.has(n));
      derived.clear();
    }
    // Non-secret values the map states, recovered from a verified public source (for example
    // a site URL from the project's production domain and the live canonical link).
    for (const n of need) if (m.set && m.set[n] !== undefined) { values.set(n, m.set[n]); source.set.push(n); }
    need = need.filter((n) => !(m.set && m.set[n] !== undefined));
    const unresolved = [];
    for (const n of need) {
      const v = suppliedValue(supplied, m.project, m.worker, n);
      if (v !== undefined) { values.set(n, v); source.file.push(n); } else unresolved.push(n);
    }

    const exists = apply ? await ensure(m.worker) : await workerExists(m.worker);
    if (apply && !exists) { console.error(`${m.worker}: no such Worker (pass --create-workers)`); return 2; }
    const existing = exists ? await secretNames(m.worker) : new Set();
    const disp = m.cronDispatcher;
    const dispExists = disp ? (apply ? await ensure(disp) : await workerExists(disp)) : false;
    const dispHas = disp && dispExists ? (await secretNames(disp)).has(mirrorName(m.worker)) : !disp;
    const r = resolveRegeneration(unresolved, m.regenerate || [], existing, dispHas);
    for (const n of r.regenerate) { values.set(n, crypto.randomBytes(32).toString('hex')); source.regenerated.push(n); }
    source.kept.push(...r.keep); source.missing.push(...r.missing);

    const toWorker = [...values].filter(([k]) => !isBuildPublic(k));
    if (apply) {
      for (const [name, text] of toWorker) await cloudflare('PUT', `/workers/scripts/${m.worker}/secrets`, { name, text, type: 'secret_text' });
      if (disp && values.has('CRON_SECRET')) await cloudflare('PUT', `/workers/scripts/${disp}/secrets`, { name: mirrorName(m.worker), text: values.get('CRON_SECRET'), type: 'secret_text' });
      // Read the names back: every name written (or kept) must be there.
      const now = await secretNames(m.worker);
      const expected = [...toWorker.map(([k]) => k), ...source.kept];
      const absent = expected.filter((k) => !now.has(k));
      const extra = [...now].filter((k) => !expected.includes(k));
      if (disp && (values.has('CRON_SECRET') || source.kept.includes('CRON_SECRET')) && !(await secretNames(disp)).has(mirrorName(m.worker))) absent.push(`${disp}:${mirrorName(m.worker)}`);
      problems += absent.length;
      console.log(`  verified ${m.worker}: ${now.size} secret names; absent ${absent.length}${absent.length ? ' (' + absent.join(' ') + ')' : ''}; not written by this run ${extra.length}${extra.length ? ' (' + extra.sort().join(' ') + ')' : ''}`);
    }
    const pub = [...values].filter(([k]) => k.startsWith('NEXT_PUBLIC_'));
    if (arg('--public-env-dir') && pub.length) {
      mkdirSync(arg('--public-env-dir'), { recursive: true });
      writeFileSync(join(arg('--public-env-dir'), `${m.worker}.env`), pub.map(([k, v]) => `${k}=${JSON.stringify(v)}`).join('\n') + '\n', { mode: 0o600 });
    }
    for (const [name, value] of values) all.push({ project: m.worker, name, value });
    missingTotal += source.missing.length;
    const pubCount = [...values.keys()].filter(isBuildPublic).length;
    console.log(`${apply ? 'APPLIED' : 'DRY RUN'} ${proj.name} -> ${m.worker}${exists ? '' : ' (Worker not created yet)'}: worker secrets ${toWorker.length}, build-time public ${pubCount}; from api ${source.api.length}, neon ${source.neon.length}, set ${source.set.length}, file ${source.file.length}, regenerated ${source.regenerated.length}${source.regenerated.length ? ' (' + source.regenerated.join(' ') + ')' : ''}, kept ${source.kept.length}; excluded obsolete ${(m.skip || []).length}, at cutover ${(m.cutover || []).length}; missing ${source.missing.length}${source.missing.length ? ' (' + source.missing.sort().join(' ') + ')' : ''}`);
    values.clear();
  }
  const groups = sharedValueGroups(all, runKey);
  all.length = 0;
  console.log(`shared credentials (same value under several names or projects): ${groups.length}`);
  groups.forEach((g, i) => console.log(`  credential ${i + 1}: ${g.join(', ')}`));
  if (problems) { console.error(`${problems} secret names absent after apply`); return 2; }
  return missingTotal ? 1 : 0;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const cmd = process.argv[2];
  const run = { plan: cmdPlan, 'owner-list': cmdOwnerList, migrate: cmdMigrate }[cmd];
  if (!run) { console.error('usage: secrets.mjs plan|owner-list|migrate ... (see the header)'); process.exit(2); }
  run().then((c) => process.exit(c), (e) => { console.error(String(e.message || e)); process.exit(2); });
}
