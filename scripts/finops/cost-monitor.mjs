#!/usr/bin/env node
// FinOps monitor: daily Vercel spend and deployment counts, with anomaly alerts.
//
//   VERCEL_TOKEN=... node scripts/finops/cost-monitor.mjs --team team_xxx [--days 30] [--out dir]
//   node scripts/finops/cost-monitor.mjs --input reports/private/vercel-billing-2026-12.json
//
// What it checks (thresholds below, all overridable by env):
//   - total spend of the latest complete day vs the median of the previous 14 days
//   - Build CPU spend per day (the largest variable line item on this team)
//   - Deployment Storage growth (it grew ~24x between November and mid-December 2026)
//   - deployments per project in the last 24 h, previews vs production (builds after
//     previews were disabled are a regression)
// It never changes anything and never creates resources. Exit code 2 when an alert fires,
// so a scheduled job can notify.
//
// PRIVACY. This repository is public and so are its Actions logs. By default the monitor
// prints alert NAMES and ratios only, never dollar amounts; amounts go to --out files.
// Run the scheduled version from a PRIVATE repository (docs/finops/cost-monitor.workflow.yml).
//
// Billing data comes from GET /v1/billing/charges (FOCUS records), one UTC day per request:
// the API rejects responses over 4 MB, and one-day windows are what it asks for.

import { writeFile, mkdir, readFile } from 'node:fs/promises';

export const THRESHOLDS = {
  dayVsMedian: Number(process.env.FINOPS_DAY_VS_MEDIAN ?? 2.0), // latest day > 2x median
  minDayUSD: Number(process.env.FINOPS_MIN_DAY_USD ?? 1.5), // ignore spikes below this absolute level
  buildCpuDayUSD: Number(process.env.FINOPS_BUILD_CPU_DAY_USD ?? 2.0),
  storageGrowth: Number(process.env.FINOPS_STORAGE_GROWTH ?? 3.0), // latest vs median of 14 days before
  previewDeploys24h: Number(process.env.FINOPS_PREVIEWS_24H ?? 0), // previews are disabled: any is a regression
  prodDeploys24h: Number(process.env.FINOPS_PROD_24H ?? 15),
};

const median = (xs) => {
  const a = xs.filter((x) => Number.isFinite(x)).sort((p, q) => p - q);
  if (!a.length) return null;
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
};

/** days: [{ day, total, byService: { name: usd } }] in chronological order. Pure. */
export function spendAlerts(days, t = THRESHOLDS) {
  const alerts = [];
  if (days.length < 3) return alerts;
  const last = days[days.length - 1];
  const prev = days.slice(-15, -1);
  const svc = (d, name) => d.byService?.[name] ?? 0;
  const mTotal = median(prev.map((d) => d.total));
  if (mTotal != null && last.total >= t.minDayUSD && last.total > t.dayVsMedian * mTotal) {
    alerts.push({ id: 'spend-spike', day: last.day, ratio: +(last.total / mTotal).toFixed(2) });
  }
  if (svc(last, 'Build CPU Minutes') > t.buildCpuDayUSD) {
    alerts.push({ id: 'build-cpu-high', day: last.day, ratio: +(svc(last, 'Build CPU Minutes') / t.buildCpuDayUSD).toFixed(2) });
  }
  const mStore = median(prev.map((d) => svc(d, 'Deployment Storage')));
  if (mStore && svc(last, 'Deployment Storage') > t.storageGrowth * mStore) {
    alerts.push({ id: 'deployment-storage-growth', day: last.day, ratio: +(svc(last, 'Deployment Storage') / mStore).toFixed(2) });
  }
  return alerts;
}

/** deployments: [{ project, target, created }] for the last 24 h. Pure. */
export function deployAlerts(deployments, t = THRESHOLDS) {
  const by = {};
  for (const d of deployments) {
    const k = d.project;
    by[k] ??= { production: 0, preview: 0 };
    by[k][d.target === 'production' ? 'production' : 'preview']++;
  }
  const alerts = [];
  for (const [project, c] of Object.entries(by)) {
    if (c.preview > t.previewDeploys24h) alerts.push({ id: 'preview-builds', project, count: c.preview });
    if (c.production > t.prodDeploys24h) alerts.push({ id: 'production-build-burst', project, count: c.production });
  }
  return { counts: by, alerts };
}

// ---- I/O ----

const pick = (o, names) => {
  for (const n of names) {
    for (const k of Object.keys(o)) if (k.toLowerCase() === n.toLowerCase()) return o[k];
  }
  return undefined;
};

/** Normalise one day of FOCUS records (array, {data}, {records} or JSONL text). */
export function summariseFocus(day, payload) {
  let records = payload;
  if (typeof payload === 'string') records = payload.split('\n').filter(Boolean).map((l) => JSON.parse(l));
  else if (!Array.isArray(payload)) records = payload.data ?? payload.records ?? payload.charges ?? [];
  const byService = {};
  let total = 0;
  for (const r of records) {
    const cost = Number(pick(r, ['BilledCost', 'billedCost', 'billed_cost']));
    const service = pick(r, ['ServiceName', 'serviceName', 'service']) ?? 'unknown';
    if (!Number.isFinite(cost)) throw new Error('billing record without a BilledCost field: the API format changed; refusing to report zero');
    byService[service] = (byService[service] ?? 0) + cost;
    total += cost;
  }
  return { day, total, byService, records: records.length };
}

async function api(path, token) {
  const r = await fetch('https://api.vercel.com' + path, { headers: { authorization: 'Bearer ' + token } });
  const text = await r.text();
  if (!r.ok) throw new Error(`${r.status} ${path.split('?')[0]}: ${text.slice(0, 200)}`);
  try { return JSON.parse(text); } catch { return text; }
}

async function fromApi(team, days, token) {
  const out = [];
  const today = new Date(new Date().toISOString().slice(0, 10) + 'T00:00:00Z');
  for (let i = days; i >= 1; i--) {
    const from = new Date(today - i * 864e5).toISOString();
    const to = new Date(today - (i - 1) * 864e5).toISOString();
    out.push(summariseFocus(from.slice(0, 10), await api(`/v1/billing/charges?teamId=${team}&from=${from}&to=${to}`, token)));
  }
  const since = Date.now() - 864e5;
  const deps = [];
  let until;
  for (let page = 0; page < 10; page++) {
    const q = `/v6/deployments?teamId=${team}&limit=100&since=${since}` + (until ? `&until=${until}` : '');
    const res = await api(q, token);
    for (const d of res.deployments ?? []) deps.push({ project: d.name, target: d.target, created: d.created, state: d.state });
    if (!res.pagination?.next) break;
    until = res.pagination.next;
  }
  return { days: out, deployments: deps };
}

async function fromInput(file) {
  const j = JSON.parse(await readFile(file, 'utf8'));
  const days = (j.days ?? []).filter((d) => d.status === 'covered').map((d) => ({
    day: d.billingDayPT ?? d.queryFrom?.slice(0, 10),
    total: d.totalBilledCostUSD,
    byService: Object.fromEntries((d.byService_FULL ?? []).map((s) => [s.service, s.billedCostUSD])),
  }));
  return { days, deployments: [] };
}

async function main() {
  const arg = (k, d) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : d);
  const input = arg('--input');
  const team = arg('--team', process.env.VERCEL_TEAM_ID);
  const outDir = arg('--out');
  let data;
  if (input) data = await fromInput(input);
  else {
    if (!process.env.VERCEL_TOKEN || !team) {
      console.log('cost-monitor: VERCEL_TOKEN or --team missing; nothing checked.');
      return 0;
    }
    data = await fromApi(team, Number(arg('--days', 30)), process.env.VERCEL_TOKEN);
  }
  const spend = spendAlerts(data.days);
  const deploys = deployAlerts(data.deployments);
  const alerts = [...spend, ...deploys.alerts];
  if (outDir) {
    await mkdir(outDir, { recursive: true });
    await writeFile(outDir + '/cost-monitor.json', JSON.stringify({ at: new Date().toISOString(), thresholds: THRESHOLDS, ...data, deployCounts: deploys.counts, alerts }, null, 2));
  }
  // Names and ratios only; no amounts on stdout (public logs).
  console.log(`cost-monitor: ${data.days.length} billing days, ${data.deployments.length} deployments in 24 h, ${alerts.length} alert(s)`);
  for (const a of alerts) console.log('ALERT ' + JSON.stringify(a));
  return alerts.length ? 2 : 0;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().then((code) => process.exit(code), (e) => { console.error(e.message); process.exit(1); });
}
