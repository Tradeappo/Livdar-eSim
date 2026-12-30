#!/usr/bin/env node
// FinOps monitor for Cloudflare Workers: rolling 30-day requests and CPU time per Worker,
// projected against what Workers Paid includes, with alerts before the bill moves.
//
//   CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=... node scripts/finops/cf-usage-monitor.mjs \
//        [--days 30] [--error-days 7] [--budget-usd 8] [--out dir]
//   node scripts/finops/cf-usage-monitor.mjs --input rows.json      (offline, for tests)
//
// Workers Paid has no hard spending cap, so this is the guard: it alerts when the projected
// month would cost more than the budget, when usage passes a share of the included quota,
// and when a Worker's error rate jumps (errors also cost requests). It changes nothing.
//
// PRIVACY. Like cost-monitor.mjs, stdout carries alert names and percentages of the included
// quota only, never dollar amounts or per-project volumes; those go to --out files. Run the
// scheduled version from a PRIVATE repository. Token permission: Account Analytics Read.
//
// Prices (Workers Paid, checked 2026-12-17): $5/month base, includes 10M requests and 30M CPU
// ms; then $0.30 per million requests and $0.02 per million CPU ms. Static asset requests are
// free and are not in this dataset.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

export const PLAN = { baseUSD: 5, inclRequests: 10e6, inclCpuMs: 30e6, perMRequestsUSD: 0.30, perMCpuMsUSD: 0.02 };
export const THRESHOLDS = {
  quotaShare: Number(process.env.FINOPS_CF_QUOTA_SHARE ?? 0.6), // alert at 60% of an included quota
  errorRate: Number(process.env.FINOPS_CF_ERROR_RATE ?? 0.05),
  minRequestsForErrorRate: 200,
};

// rows: [{ script, requests, errors, cpuMs }] for a window of `days` days. recentRows: the same
// for a short recent window (default: rows). Error rates are judged on recentRows, so a failure
// that ended weeks ago does not keep alerting while the 30-day volume still contains it.
export function assess(rows, { days = 30, budgetUSD = 8, plan = PLAN, t = THRESHOLDS, recentRows = rows } = {}) {
  const scale = 30 / days;
  const req = rows.reduce((a, r) => a + r.requests, 0) * scale;
  const cpu = rows.reduce((a, r) => a + r.cpuMs, 0) * scale;
  const overReq = Math.max(0, req - plan.inclRequests) / 1e6 * plan.perMRequestsUSD;
  const overCpu = Math.max(0, cpu - plan.inclCpuMs) / 1e6 * plan.perMCpuMsUSD;
  const projectedUSD = plan.baseUSD + overReq + overCpu;
  const alerts = [];
  const reqShare = req / plan.inclRequests;
  const cpuShare = cpu / plan.inclCpuMs;
  if (projectedUSD > budgetUSD) alerts.push({ name: 'projected-over-budget', ratio: projectedUSD / budgetUSD });
  if (reqShare > t.quotaShare) alerts.push({ name: 'requests-near-included', ratio: reqShare });
  if (cpuShare > t.quotaShare) alerts.push({ name: 'cpu-near-included', ratio: cpuShare });
  for (const r of recentRows) {
    if (r.requests >= t.minRequestsForErrorRate && r.errors / r.requests > t.errorRate) {
      alerts.push({ name: 'worker-error-rate', worker: r.script, ratio: r.errors / r.requests });
    }
  }
  return { reqShare, cpuShare, projectedUSD, alerts };
}

async function fetchRows(days) {
  const end = new Date(); end.setUTCHours(0, 0, 0, 0); end.setUTCDate(end.getUTCDate() + 1);
  const start = new Date(end.getTime() - days * 86400000);
  const query = `query($a: string!, $s: Date!, $e: Date!) { viewer { accounts(filter: {accountTag: $a}) {
    workersInvocationsAdaptive(limit: 1000, filter: {date_geq: $s, date_lt: $e}) {
      sum { requests errors cpuTimeUs } dimensions { scriptName } } } } }`;
  const res = await fetch('https://api.cloudflare.com/client/v4/graphql', {
    method: 'POST',
    headers: { authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`, 'content-type': 'application/json' },
    body: JSON.stringify({ query, variables: { a: process.env.CLOUDFLARE_ACCOUNT_ID, s: start.toISOString().slice(0, 10), e: end.toISOString().slice(0, 10) } }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(`Cloudflare GraphQL -> HTTP ${res.status} ${(json.errors || []).map((e) => e.message).join('; ')}`);
  const by = new Map();
  for (const x of json.data.viewer.accounts[0].workersInvocationsAdaptive) {
    const k = x.dimensions.scriptName;
    const r = by.get(k) || { script: k, requests: 0, errors: 0, cpuMs: 0 };
    r.requests += x.sum.requests; r.errors += x.sum.errors; r.cpuMs += x.sum.cpuTimeUs / 1000;
    by.set(k, r);
  }
  return [...by.values()];
}

async function main(argv) {
  const get = (n, d) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : d; };
  const days = Number(get('--days', 30));
  const errorDays = Number(get('--error-days', 7));
  const rows = get('--input') ? JSON.parse(readFileSync(get('--input'), 'utf8')) : await fetchRows(days);
  const recentRows = get('--input') ? rows : await fetchRows(errorDays);
  const a = assess(rows, { days, budgetUSD: Number(get('--budget-usd', 8)), recentRows });
  console.log(`requests ${(a.reqShare * 100).toFixed(1)}% of included, CPU ${(a.cpuShare * 100).toFixed(1)}% of included (rolling ${days} days)`);
  for (const x of a.alerts) console.log(`ALERT ${x.name}${x.worker ? ' ' + x.worker : ''} ratio ${x.ratio.toFixed(2)}`);
  if (!a.alerts.length) console.log('no alerts');
  if (get('--out')) {
    mkdirSync(get('--out'), { recursive: true });
    writeFileSync(join(get('--out'), 'cf-usage.json'), JSON.stringify({ at: new Date().toISOString(), days, rows, ...a }, null, 2));
  }
  return a.alerts.length ? 2 : 0;
}

if (import.meta.url === `file://${process.argv[1]}`) main(process.argv.slice(2)).then((c) => process.exit(c), (e) => { console.error(String(e.message || e)); process.exit(1); });
