import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kidsClothingSize, emergencyFund, KIDS_SIZES } from '../lib/tools-engine/engines/batch14.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { checkTool } from '../lib/tools-engine/quality-gate.js';
import { runTool } from '../lib/tools-engine/run.js';
import { localizeTool } from '../lib/tools-engine/i18n/client.js';

test('kids size: the EU size is the height rounded up to the next 6 cm step', () => {
  assert.equal(KIDS_SIZES.length, 22);
  assert.equal(kidsClothingSize({ height: 95 }).values.size, '98');
  assert.equal(kidsClothingSize({ height: 98 }).values.size, '98', 'a size fits up to its own height');
  assert.equal(kidsClothingSize({ height: 98.5 }).values.size, '104');
  assert.equal(kidsClothingSize({ height: 45 }).values.size, '50');
  assert.equal(kidsClothingSize({ height: 176 }).values.size, '176');
  assert.equal(kidsClothingSize({ height: 95 }).values.age, 'a98');
  const r = kidsClothingSize({ unit: 'in', height: 48, room: 'one' }).values;
  assert.deepEqual([r.fits, r.size, r.cm], ['122', '128', 121.9]);
  assert.equal(kidsClothingSize({ height: 176, room: 'one' }).values.size, '176', 'no size above 176');
  assert.throws(() => kidsClothingSize({ height: 177 }), /above_max/);
  assert.throws(() => kidsClothingSize({ height: 30 }), /below_min/);
  assert.throws(() => kidsClothingSize({ height: 95, unit: 'ft' }), /invalid_option/);
});

test('emergency fund: target, gap and months to reach it', () => {
  const v = emergencyFund({ expenses: 2000, months: 6, saved: 3000, monthlySaving: 300 }).values;
  assert.deepEqual([v.target, v.gap, v.monthsToGoal, v.covered, v.coveredPct], [12000, 9000, 30, 1.5, 25]);
  assert.equal(emergencyFund({ expenses: 2000, months: 3, saved: 7000 }).values.monthsToGoal, 0, 'already covered');
  assert.equal(emergencyFund({ expenses: 2000, months: 3, saved: 7000 }).values.coveredPct, 100);
  assert.equal(emergencyFund({ expenses: 2000, months: 6, saved: 0, monthlySaving: 0 }).values.monthsToGoal, null, 'no saving: no date');
  assert.equal(emergencyFund({ expenses: 1000, months: 6, saved: 0, monthlySaving: 700 }).values.monthsToGoal, 9, '8.57 rounds up');
  assert.equal(emergencyFund({ expenses: 2000, saved: 3000 }).values.steps.length, 4);
  assert.throws(() => emergencyFund({ expenses: 0 }), /below_min/);
});

test('batch 14 tools: HOLD, quality gate, defaults and examples run, German page translated', () => {
  for (const slug of ['kids-clothing-size-chart', 'emergency-fund-calculator']) {
    const t = engineToolBySlug(slug);
    // Wave 3a (2026-12-20) approved both; everything else stays as tested.
    assert.ok(t.status === 'HOLD' || t.status === 'APPROVED', slug);
    const failed = checkTool(t).checks.filter((c) => !c.pass).map((c) => c.id);
    assert.deepEqual(failed, [], slug);
    const defaults = Object.fromEntries(t.inputs.map((f) => [f.name, f.default]));
    assert.equal(runTool(t, defaults).ok, true, slug + ' defaults');
    for (const e of t.examples) assert.equal(runTool(t, { ...defaults, ...e.input }).ok, true, slug + ' ' + e.id);
  }
  const de = localizeTool(engineToolBySlug('kids-clothing-size-chart'), 'de');
  assert.equal(de.slug, 'kindergroessen-tabelle');
  assert.equal(de.terms.a98, '2 bis 3 Jahre');
  assert.equal(Object.keys(de.terms).length, 22);
});
