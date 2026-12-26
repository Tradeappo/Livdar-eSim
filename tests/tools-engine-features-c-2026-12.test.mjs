// Features added to existing tools (December 2026, group c). Each test checks
// the new output against values worked out by hand or by a second method,
// and that the default run keeps its headline.
import test from 'node:test';
import assert from 'node:assert/strict';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';

const run = (slug, input = {}) => {
  const t = engineToolBySlug(slug);
  return runTool(t, { ...resolveDefaults(t, { today: '2026-12-26', localZone: 'Europe/Bucharest' }), ...input });
};
const near = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `${a} is not ${b} (tolerance ${tol})`);

test('eoq-calculator: what-if table of order sizes around the EOQ', () => {
  // By hand: EOQ = √(2 x 12,000 x 50 / 2.4) = √500,000 = 707.107; the cost at
  // the EOQ is √(2 D S H) = √2,880,000 = 1,697.056. At 350 units: 12,000 / 350
  // x 50 = 1,714.29 ordering, 350 / 2 x 2.4 = 420 holding, 2,134.29 in all,
  // 2,134.29 / 1,697.056 - 1 = 25.76% above the lowest cost.
  const r = run('eoq-calculator');
  assert.ok(r.ok);
  near(r.values.eoq, 707.1, 1e-9);
  const rows = r.values.rows;
  assert.deepEqual(rows.map((x) => x.size), [350, 530, 640, 707, 780, 880, 1100, 1400]);
  const first = rows[0];
  near(first.ordering, 1714.29, 1e-9); near(first.holding, 420, 1e-9); near(first.total, 2134.29, 1e-9); near(first.extraPct, 25.76, 1e-9);
  assert.equal(rows.find((x) => x.size === 707).extraPct, 0);
  // Pack of 250: the multiples around the EOQ, 750 costs 12,000 / 750 x 50 + 750 / 2 x 2.4 = 800 + 900.
  const p = run('eoq-calculator', { pack: 250 });
  assert.deepEqual(p.values.rows.map((x) => x.size), [250, 500, 707, 750, 1000, 1250]);
  const r750 = p.values.rows.find((x) => x.size === 750);
  near(r750.ordering, 800, 1e-9); near(r750.holding, 900, 1e-9); near(r750.total, 1700, 1e-9);
});
