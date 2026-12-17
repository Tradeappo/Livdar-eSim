import test from 'node:test';
import assert from 'node:assert/strict';
import { assess, PLAN } from '../scripts/finops/cf-usage-monitor.mjs';

const T = { quotaShare: 0.6, errorRate: 0.05, minRequestsForErrorRate: 500 };

test('cf-usage-monitor: low traffic stays at the base price with no alerts', () => {
  const a = assess([{ script: 'a', requests: 200000, errors: 10, cpuMs: 2e6 }], { days: 30, budgetUSD: 8, t: T });
  assert.equal(a.projectedUSD, PLAN.baseUSD);
  assert.deepEqual(a.alerts, []);
  assert.ok(a.reqShare < 0.1 && a.cpuShare < 0.1);
});

test('cf-usage-monitor: a short window is projected to 30 days', () => {
  const a = assess([{ script: 'a', requests: 1e6, errors: 0, cpuMs: 0 }], { days: 3, t: T });
  assert.equal(a.reqShare, 1); // 1M in 3 days -> 10M a month
  assert.ok(a.alerts.some((x) => x.name === 'requests-near-included'));
});

test('cf-usage-monitor: overage past the budget raises projected-over-budget', () => {
  // 60M CPU ms a month = 30M over -> $0.60; 30M requests = 20M over -> $6.00; total $11.60
  const a = assess([{ script: 'a', requests: 30e6, errors: 0, cpuMs: 60e6 }], { days: 30, budgetUSD: 8, t: T });
  assert.ok(Math.abs(a.projectedUSD - 11.6) < 1e-9);
  const names = a.alerts.map((x) => x.name);
  assert.ok(names.includes('projected-over-budget') && names.includes('cpu-near-included'));
});

test('cf-usage-monitor: error rate alert needs enough requests', () => {
  const a = assess([
    { script: 'noisy', requests: 4000, errors: 800, cpuMs: 0 },
    { script: 'tiny', requests: 100, errors: 50, cpuMs: 0 },
  ], { t: T });
  const w = a.alerts.filter((x) => x.name === 'worker-error-rate').map((x) => x.worker);
  assert.deepEqual(w, ['noisy']);
});

test('cf-usage-monitor: an error burst that ended is judged on the recent window', () => {
  const month = [{ script: 'cron', requests: 4140, errors: 840, cpuMs: 10000 }];
  const week = [{ script: 'cron', requests: 1000, errors: 0, cpuMs: 2500 }];
  assert.equal(assess(month, { t: T, recentRows: week }).alerts.length, 0);
  assert.equal(assess(month, { t: T }).alerts[0].name, 'worker-error-rate');
});
