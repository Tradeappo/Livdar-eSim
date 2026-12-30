#!/usr/bin/env node
// Copy a Vercel project's production environment to a Cloudflare Worker without any value
// passing through a log, a file in the repository, or the model running this tool.
//
// What can be copied is decided by Vercel, not by this script:
//   plain      value readable by API      -> Worker secret (or wrangler var if --plain-as-vars)
//   encrypted  value readable by API      -> Worker secret
//   sensitive  write-only, never readable -> must come from its source system: pass it in a
//              KEY=VALUE file with --values-file (read once, never echoed), or set it later
//              with `wrangler secret put`. The script lists these names.
//
// Default is a dry run that prints names and classes only. --apply writes secrets.
//
// Environment (owner-provided, e.g. GitHub Actions secrets in a private repository):
//   VERCEL_TOKEN, VERCEL_TEAM_ID, CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID
// Usage:
//   node scripts/cf-migrate/sync-env.mjs --project <vercel id or name> --worker <script>
//        [--target production] [--values-file path] [--skip KEY,KEY] [--apply]
// Exit codes: 0 done, 1 some names still missing on the Worker, 2 usage or API error.

import { readFileSync } from 'node:fs';

const arg = (n, d = null) => { const i = process.argv.indexOf(n); return i >= 0 ? process.argv[i + 1] : d; };
const flag = (n) => process.argv.includes(n);

// Variables Vercel injects itself or that only make sense there.
export const PLATFORM_KEYS = /^(?:VERCEL|VERCEL_.*|NX_DAEMON|TURBO_.*|CRON_SECRET_VERCEL)$/;

export function classify(envs, { target = 'production', skip = [] } = {}) {
  const byKey = new Map();
  for (const e of envs) {
    if (!(e.target || []).includes(target)) continue;
    if (e.gitBranch) continue; // branch-scoped preview values never apply to production
    if (PLATFORM_KEYS.test(e.key) || skip.includes(e.key)) continue;
    // A key can exist once per target; the latest update wins if Vercel returns duplicates.
    const prev = byKey.get(e.key);
    if (!prev || (e.updatedAt || 0) > (prev.updatedAt || 0)) byKey.set(e.key, e);
  }
  const readable = []; const writeOnly = [];
  for (const e of byKey.values()) (e.type === 'sensitive' || e.type === 'secret' ? writeOnly : readable).push(e);
  return { readable, writeOnly };
}

export function parseValuesFile(text) {
  const out = new Map();
  for (const line of text.split('\n')) {
    const m = line.match(/^\s*(?:export\s+)?([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    let v = m[2];
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    out.set(m[1], v);
  }
  return out;
}

async function vercel(path) {
  const team = process.env.VERCEL_TEAM_ID ? `${path.includes('?') ? '&' : '?'}teamId=${process.env.VERCEL_TEAM_ID}` : '';
  const res = await fetch(`https://api.vercel.com${path}${team}`, { headers: { authorization: `Bearer ${process.env.VERCEL_TOKEN}` } });
  if (!res.ok) throw new Error(`Vercel ${path.split('?')[0]} -> HTTP ${res.status}`);
  return res.json();
}

async function cloudflare(method, path, body) {
  const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}${path}`, {
    method,
    headers: { authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`, 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) throw new Error(`Cloudflare ${method} ${path.replace(/secrets\/.*/, 'secrets/*')} -> HTTP ${res.status} ${(json.errors || []).map((e) => e.code).join(',')}`);
  return json.result;
}

async function main() {
  const project = arg('--project');
  const worker = arg('--worker');
  if (!project || !worker) { console.error('usage: sync-env.mjs --project <id> --worker <script> [--apply]'); return 2; }
  for (const k of ['VERCEL_TOKEN']) if (!process.env[k]) { console.error(`missing ${k}`); return 2; }
  const apply = flag('--apply');
  if (apply) for (const k of ['CLOUDFLARE_API_TOKEN', 'CLOUDFLARE_ACCOUNT_ID']) if (!process.env[k]) { console.error(`missing ${k}`); return 2; }

  const { envs } = await vercel(`/v10/projects/${encodeURIComponent(project)}/env`);
  const { readable, writeOnly } = classify(envs, { target: arg('--target', 'production'), skip: (arg('--skip', '') || '').split(',').filter(Boolean) });
  const supplied = arg('--values-file') ? parseValuesFile(readFileSync(arg('--values-file'), 'utf8')) : new Map();

  const existing = apply ? new Set((await cloudflare('GET', `/workers/scripts/${worker}/secrets`)).map((s) => s.name)) : new Set();
  const report = { copied: [], fromFile: [], missing: [], kept: [] };

  for (const e of readable) {
    if (!apply) { report.copied.push(e.key); continue; }
    const { value } = await vercel(`/v1/projects/${encodeURIComponent(project)}/env/${e.id}`);
    await cloudflare('PUT', `/workers/scripts/${worker}/secrets`, { name: e.key, text: value ?? '', type: 'secret_text' });
    report.copied.push(e.key);
  }
  for (const e of writeOnly) {
    if (supplied.has(e.key)) {
      if (apply) await cloudflare('PUT', `/workers/scripts/${worker}/secrets`, { name: e.key, text: supplied.get(e.key), type: 'secret_text' });
      report.fromFile.push(e.key);
    } else if (existing.has(e.key)) report.kept.push(e.key);
    else report.missing.push(e.key);
  }

  // Names only, never values.
  console.log(`${apply ? 'APPLIED' : 'DRY RUN'} ${project} -> ${worker}`);
  console.log(`copied from Vercel (${report.copied.length}): ${report.copied.sort().join(' ')}`);
  console.log(`from values file (${report.fromFile.length}): ${report.fromFile.sort().join(' ')}`);
  console.log(`already on Worker (${report.kept.length}): ${report.kept.sort().join(' ')}`);
  console.log(`write-only, still needed (${report.missing.length}): ${report.missing.sort().join(' ')}`);
  const buildTime = [...readable, ...writeOnly].map((e) => e.key).filter((k) => k.startsWith('NEXT_PUBLIC_')).sort();
  if (buildTime.length) console.log(`inlined at build time, also set them in the build environment (${buildTime.length}): ${buildTime.join(' ')}`);
  return report.missing.length ? 1 : 0;
}

if (import.meta.url === `file://${process.argv[1]}`) main().then((c) => process.exit(c), (e) => { console.error(String(e.message || e)); process.exit(2); });
