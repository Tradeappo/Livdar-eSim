import test from 'node:test';
import assert from 'node:assert/strict';
import { spendAlerts, deployAlerts, summariseFocus, THRESHOLDS } from '../scripts/finops/cost-monitor.mjs';

const day = (d, total, build = 0, storage = 0.02) => ({ day: d, total, byService: { 'Build CPU Minutes': build, 'Deployment Storage': storage } });

test('a quiet month raises nothing', () => {
  const days = Array.from({ length: 15 }, (_, i) => day('2026-12-' + String(i + 1).padStart(2, '0'), 1.0, 0.3));
  assert.deepEqual(spendAlerts(days), []);
});

test('a day at more than twice the median spend alerts, with a ratio and no amount', () => {
  const days = [...Array.from({ length: 14 }, (_, i) => day('d' + i, 1.0, 0.3)), day('last', 3.1, 0.3)];
  const a = spendAlerts(days);
  assert.equal(a[0].id, 'spend-spike');
  assert.equal(a[0].ratio, 3.1);
  assert.equal('total' in a[0], false);
});

test('small absolute days never alert on ratio alone', () => {
  const days = [...Array.from({ length: 14 }, (_, i) => day('d' + i, 0.2)), day('last', 0.9)];
  assert.deepEqual(spendAlerts(days).filter((x) => x.id === 'spend-spike'), []);
});

test('build CPU above the daily ceiling and storage growth both alert', () => {
  const days = [...Array.from({ length: 14 }, (_, i) => day('d' + i, 1.0, 0.3, 0.02)), day('last', 1.2, THRESHOLDS.buildCpuDayUSD + 0.5, 0.41)];
  const ids = spendAlerts(days).map((x) => x.id);
  assert.ok(ids.includes('build-cpu-high'));
  assert.ok(ids.includes('deployment-storage-growth'));
});

test('any preview deployment is a regression; production bursts alert', () => {
  const deps = [
    { project: 'livdar-site', target: 'production' },
    { project: 'foiauto-co', target: null },
    ...Array.from({ length: THRESHOLDS.prodDeploys24h + 1 }, () => ({ project: 'meniudigital-restaurant', target: 'production' })),
  ];
  const { alerts, counts } = deployAlerts(deps);
  assert.equal(counts['livdar-site'].production, 1);
  assert.deepEqual(alerts.map((a) => a.id + ':' + a.project).sort(), ['preview-builds:foiauto-co', 'production-build-burst:meniudigital-restaurant']);
});

test('FOCUS records are summed per service; a changed format fails loudly instead of reporting zero', () => {
  const s = summariseFocus('2026-12-16', { data: [{ BilledCost: 0.5, ServiceName: 'Build CPU Minutes' }, { BilledCost: 0.25, ServiceName: 'Build CPU Minutes' }, { BilledCost: 0.1, ServiceName: 'Pro' }] });
  assert.equal(s.byService['Build CPU Minutes'], 0.75);
  assert.equal(+s.total.toFixed(2), 0.85);
  assert.equal(summariseFocus('x', '{"billedCost":1,"serviceName":"Pro"}\n').total, 1);
  assert.throws(() => summariseFocus('x', [{ cost: 1 }]), /format changed/);
});
