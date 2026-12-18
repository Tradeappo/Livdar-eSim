#!/usr/bin/env node
// FinOps monitor: Neon public network transfer (egress) per project against the Free plan allowance.
//
//   NEON_API_KEY=... node scripts/finops/neon-transfer-monitor.mjs [--org org-a,org-b] [--limit-gb 5] [--out dir]
//   node scripts/finops/neon-transfer-monitor.mjs --input reports/private/neon-projects.json
//
// Why. In December 2026 one Free-plan project used its whole monthly 5 GB of public network
// transfer; Neon then suspends that project's compute until the next billing period. Nothing
// alerted before the cap. This check reads each project's own counters (data_transfer_bytes and
// its consumption period, from GET /api/v2/projects) and alerts EARLY:
//   - WARN  at 50 % used, or when the month-to-date daily rate projects past 80 % by period end
//   - ALERT at 80 % used, or when the projection passes 100 %
//   - CRIT  at 95 % used (suspension is close)
// The Free plan allowance applies to each project separately. Neon's Free plan exposes no daily
// history, so the projection is a straight line from the period start; a burst shows up as a
// high projection on the next run, which is why the job runs several times a day.
// It never changes anything, never queries a database and never creates resources (the Neon API
// reads project metadata only, which costs no transfer). Exit code 2 when ALERT or CRIT fires,
// so a scheduled job notifies.
//
// PRIVACY. This repository is public and so are its Actions logs. Printed output carries levels
// and counts only, never project names, ids or byte figures; those go to --out files. Run the
// scheduled version from a PRIVATE repository (docs/finops/neon-transfer-monitor.workflow.yml).

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const GB = 1e9; // Neon counts decimal gigabytes; 5 GB = 5,000,000,000 bytes (the strictest reading)
export const LEVELS = ['OK', 'WARN', 'ALERT', 'CRIT'];

export function assessProject(p, { limitBytes = 5 * GB, now = Date.now() } = {}) {
  const used = Number(p.data_transfer_bytes) || 0;
  const start = Date.parse(p.consumption_period_start);
  const end = Date.parse(p.consumption_period_end);
  const pct = used / limitBytes;
  let projectedPct = pct;
  if (Number.isFinite(start) && Number.isFinite(end) && end > start) {
    const elapsed = Math.max(now - start, 6 * 3600e3); // a few hours in, a straight line says little
    projectedPct = Math.min(pct * ((end - start) / elapsed), 99);
  }
  let level = 'OK';
  if (pct >= 0.5 || projectedPct >= 0.8) level = 'WARN';
  if (pct >= 0.8 || projectedPct >= 1) level = 'ALERT';
  if (pct >= 0.95) level = 'CRIT';
  const resetAt = Number.isFinite(end) ? new Date(end).toISOString() : null;
  return { id: p.id, name: p.name, org: p.org_id || p.owner_id || null, usedBytes: used, pct, projectedPct, level, resetAt };
}

export function summarize(rows) {
  const counts = Object.fromEntries(LEVELS.map((l) => [l, 0]));
  for (const r of rows) counts[r.level]++;
  const worst = rows.reduce((w, r) => (LEVELS.indexOf(r.level) > LEVELS.indexOf(w) ? r.level : w), 'OK');
  return { projects: rows.length, counts, worst, alert: worst === 'ALERT' || worst === 'CRIT' };
}

// Public line: levels and counts only.
export function publicLine(s) {
  return `neon-transfer: ${s.projects} projects; ` + LEVELS.map((l) => `${l} ${s.counts[l]}`).join(', ') + `; worst ${s.worst}`;
}

async function api(path, key) {
  const r = await fetch('https://console.neon.tech/api/v2' + path, { headers: { Authorization: `Bearer ${key}`, Accept: 'application/json' } });
  if (!r.ok) throw new Error(`Neon API ${r.status} on ${path.split('?')[0]}`);
  return r.json();
}

async function fetchProjects(key, orgs) {
  const out = [];
  const scopes = orgs.length ? orgs : [null];
  for (const org of scopes) {
    let cursor = null;
    do {
      const q = new URLSearchParams({ limit: '400' });
      if (org) q.set('org_id', org);
      if (cursor) q.set('cursor', cursor);
      const d = await api('/projects?' + q, key);
      for (const p of d.projects || []) out.push({ ...p, org_id: p.org_id || org });
      cursor = d.pagination && d.pagination.next && (d.projects || []).length ? d.pagination.next : null;
    } while (cursor);
  }
  return out;
}

async function main() {
  const argv = process.argv.slice(2);
  const arg = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null; };
  const limitBytes = Number(arg('--limit-gb') || 5) * GB;
  let projects;
  if (arg('--input')) projects = JSON.parse(readFileSync(arg('--input'), 'utf8')).projects;
  else {
    const key = process.env.NEON_API_KEY;
    if (!key) { console.error('NEON_API_KEY is not set (read-only key is enough)'); return 1; }
    projects = await fetchProjects(key, (arg('--org') || '').split(',').filter(Boolean));
  }
  const rows = projects.map((p) => assessProject(p, { limitBytes })).sort((a, b) => b.pct - a.pct);
  const s = summarize(rows);
  console.log(publicLine(s));
  const outDir = arg('--out');
  if (outDir) {
    mkdirSync(outDir, { recursive: true });
    writeFileSync(join(outDir, 'neon-transfer.json'), JSON.stringify({ at: new Date().toISOString(), limitBytes, summary: s, projects: rows }, null, 2));
    const md = ['| Project | Used | Projected | Level | Resets |', '|---|---|---|---|---|',
      ...rows.map((r) => `| ${r.name} (${r.id}) | ${(r.usedBytes / GB).toFixed(2)} GB (${(r.pct * 100).toFixed(1)} %) | ${(r.projectedPct * 100).toFixed(0)} % | ${r.level} | ${r.resetAt || '?'} |`)];
    writeFileSync(join(outDir, 'neon-transfer.md'), md.join('\n') + '\n');
  }
  return s.alert ? 2 : 0;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().then((code) => process.exit(code), (e) => { console.error(e.message); process.exit(1); });
}
