// December 2026, non-author review of the consolidated branch: a value left in a
// field that is off the form neither blocks the result nor changes it. Found by
// a scan of every control combination of 307 tools; three tools leaked.
import test from 'node:test';
import assert from 'node:assert/strict';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { isShown } from '../lib/tools-engine/form-state.js';

const state = (slug, input) => {
  const t = engineToolBySlug(slug);
  return [t, { ...resolveDefaults(t, { today: '2026-12-28', localZone: 'UTC' }), ...input }];
};
const run = (slug, input = {}) => {
  const [t, s] = state(slug, input);
  return runTool(t, s);
};
const offForm = (slug, name, input) => {
  const [t, s] = state(slug, input);
  return !isShown(t.inputs.find((f) => f.name === name), s);
};

test('ski size: weight and skier level left from an alpine ski change nothing for a cross-country ski', () => {
  const xc = { skiType: 'xcClassic', unit: 'cm', heightCm: 175 };
  assert.ok(offForm('ski-size-calculator', 'weight', xc) && offForm('ski-size-calculator', 'skier', xc));
  const clean = run('ski-size-calculator', xc);
  assert.equal(clean.ok, true);
  // 250 is above the kilogram limit and 5 below it: both were errors on a hidden field.
  for (const weight of [250, 5, 0]) {
    const r = run('ski-size-calculator', { ...xc, weight });
    assert.equal(r.ok, true, `weight ${weight}: ${r.errorCode} ${r.field}`);
    assert.deepEqual(r.values, clean.values, `weight ${weight}`);
  }
  // A child skier picked before switching to a cross-country ski no longer lists the child rows.
  const child = run('ski-size-calculator', { ...xc, skier: 'childBeginner' });
  assert.deepEqual(child.values, clean.values);
  assert.ok(!child.values.table.some((row) => row.level.startsWith('child')));
  // On an alpine ski the weight is on the form and still checked.
  const alpine = run('ski-size-calculator', { skiType: 'allMountain', unit: 'cm', heightCm: 175, weight: 250 });
  assert.equal(alpine.ok, false);
  assert.equal(alpine.field, 'weight');
});

test('gravitational force: a mass unit left from your own masses changes nothing for a ready-made pair', () => {
  const pair = { pair: 'earthMoon' };
  assert.ok(offForm('gravitational-force-calculator', 'm1Unit', pair) && offForm('gravitational-force-calculator', 'm2Unit', pair));
  const clean = run('gravitational-force-calculator', pair);
  assert.equal(clean.ok, true);
  assert.equal(clean.values.m1, '5.9722 × 10²⁴ kg');
  for (const units of [{ m1Unit: 'g' }, { m2Unit: 't' }, { m1Unit: 'lb', m2Unit: 'earth' }]) {
    const r = run('gravitational-force-calculator', { ...pair, ...units });
    assert.equal(r.ok, true, JSON.stringify(units));
    assert.deepEqual(r.values, clean.values, JSON.stringify(units));
  }
  // With your own masses the units are on the form and still count: 70,000 g is 70 kg.
  const own = run('gravitational-force-calculator', { pair: 'custom', m1: 70000, m1Unit: 'g', m2: 70, m2Unit: 'kg', distance: 1, dUnit: 'm' });
  const kg = run('gravitational-force-calculator', { pair: 'custom', m1: 70, m1Unit: 'kg', m2: 70, m2Unit: 'kg', distance: 1, dUnit: 'm' });
  assert.equal(own.values.m1, '70,000 g');
  assert.deepEqual(own.values.newtons, kg.values.newtons);
});
