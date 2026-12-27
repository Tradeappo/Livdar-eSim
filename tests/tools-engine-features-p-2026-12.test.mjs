// Package P, December 2026: regulated tools kept on HOLD, brought up to the
// official values in force or announced for 2027, and three feature gaps built
// from official rules only, for a later domain review. Every expected value
// below is worked out by hand (or read from the official table or worked
// example named in the comment next to it), never read back from the engine.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ruCarTax, ruVedFirstYear, vedDieselOneBandUp, VED_FIRST_YEAR, VED_FIRST_YEAR_2728 } from '../lib/tools-engine/families/regrules/engines.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { checkTool } from '../lib/tools-engine/quality-gate.js';

const pick = (v, keys) => keys.map((k) => v[k]);
const run = (slug, over = {}) => {
  const tool = engineToolBySlug(slug);
  const r = runTool(tool, { ...resolveDefaults(tool, { today: '2026-12-27', localZone: 'UTC' }), ...over });
  assert.ok(r.ok, `${slug} ${JSON.stringify(over)}: ${r.errorCode} ${r.field}`);
  return r.values;
};
const example = (slug, id) => run(slug, engineToolBySlug(slug).examples.find((e) => e.id === id).input);
// Every tool of the package stays on HOLD: no status change, no domain review recorded.
const held = (slug) => {
  const t = engineToolBySlug(slug);
  assert.equal(t.status, 'HOLD', slug);
  assert.notEqual(t.domainReview, true, slug);
  assert.equal(t.riskClass, 'regulated', slug);
  assert.ok(checkTool(t, { today: '2026-12-27' }).checks.some((c) => c.id === 'risk.reviewed' && !c.pass), `${slug}: still needs its review`);
};

// ---- UK vehicle tax (VED) ----------------------------------------------------------------------------
test('car tax: rates from 1 April 2026 with the supplement for every way of paying (V149), defaults and examples unchanged', () => {
  held('car-tax-calculator');
  const base = { payment: 'first', fuel: 'petrol', co2: 120, listPrice: 30000, registered: '2026-06-01', method: 'year12', altThreshold: 40000 };
  const car = (o) => ruCarTax({ ...base, ...o }).values;
  // Defaults: 111 to 130 g/km, petrol, first payment: 455 (GOV.UK table).
  assert.deepEqual(pick(run('car-tax-calculator'), ['amount', 'firstYear', 'rates']), [455, 455, 'y2627']);
  assert.equal(example('car-tax-calculator', 'expensive').amount, 640);
  assert.equal(example('car-tax-calculator', 'ev').amount, 640);
  // V149, from 1 April 2026, totals including the 440 supplement: 640 single 12 months, 672 by 12 monthly
  // Direct Debits, 352 single 6 months, 336 for 6 months by Direct Debit.
  const supp = { payment: 'supplement', listPrice: 45000 };
  assert.deepEqual(['year12', 'dd12', 'six', 'dd6'].map((method) => car({ ...supp, method }).amount), [640, 672, 352, 336]);
  assert.deepEqual(['year12', 'dd12', 'six', 'dd6'].map((method) => car({ ...supp, method }).standard), [200, 210, 110, 105]);
  // Alternative fuel: 40,000 (V149: petrol, diesel and alternative fuel cars over 40,000). 40,000 itself is not above it.
  assert.equal(car({ ...supp, fuel: 'alternative', listPrice: 40000 }).amount, 200);
  assert.equal(car({ ...supp, fuel: 'alternative', listPrice: 40001 }).amount, 640);
  // Zero emission: over 50,000, only when registered from 1 April 2025.
  assert.equal(car({ ...supp, fuel: 'electric', listPrice: 50001, registered: '2025-04-01', method: 'dd6' }).amount, 336);
  assert.equal(car({ ...supp, fuel: 'electric', listPrice: 50001, registered: '2025-03-31', method: 'dd6' }).amount, 105);
});

test('car tax: rates announced for 1 April 2027 (Budget 2026, Annex A), only the 12 month rates', () => {
  // Annex A, first year rates 2027 to 2028: 0 -> 10, 1-50 -> 120, 51-75 -> 140, 76-90 -> 295, 91-100 -> 380,
  // 101-110 -> 425, 111-130 -> 475, 131-150 -> 585, 151-170 -> 1,475, 171-190 -> 2,375, 191-225 -> 3,575,
  // 226-255 -> 5,070, over 255 -> 5,950.
  assert.deepEqual(VED_FIRST_YEAR_2728.map((r) => r[1]), [10, 120, 140, 295, 380, 425, 475, 585, 1475, 2375, 3575, 5070, 5950]);
  // Other diesel: one band up (Annex A). The rule reproduces the published 2026 to 2027 diesel column exactly.
  assert.deepEqual(vedDieselOneBandUp(VED_FIRST_YEAR.map((r) => r[1])), VED_FIRST_YEAR.map((r) => r[2]));
  assert.deepEqual(VED_FIRST_YEAR_2728.map((r) => r[2]), [10, 140, 295, 380, 425, 475, 585, 1475, 2375, 3575, 5070, 5950, 5950]);
  assert.deepEqual([ruVedFirstYear(130, false, VED_FIRST_YEAR_2728).rate, ruVedFirstYear(131, false, VED_FIRST_YEAR_2728).rate, ruVedFirstYear(130, true, VED_FIRST_YEAR_2728).rate], [475, 585, 585]);
  const base = { payment: 'first', fuel: 'petrol', co2: 120, listPrice: 30000, registered: '2026-06-01', method: 'year12', altThreshold: 40000 };
  const car = (o) => ruCarTax({ ...base, ...o }).values;
  // The first payment takes the rates of the registration date: 31 March 2027 -> 455, 1 April 2027 -> 475.
  assert.deepEqual(pick(car({ registered: '2027-03-31' }), ['amount', 'rates']), [455, 'y2627']);
  assert.deepEqual(pick(car({ registered: '2027-04-01' }), ['amount', 'rates']), [475, 'y2728']);
  assert.equal(car({ registered: '2027-04-01', fuel: 'diesel' }).amount, 585);
  assert.deepEqual(pick(car({ registered: '2028-04-01' }), ['amount', 'status']), [null, 'notAnnounced']);
  // Later payments from 1 April 2027: 210, with the supplement 210 + 460 = 670.
  assert.deepEqual(pick(car({ payment: 'later', rateYear: 'y2728' }), ['amount', 'standard', 'supplement']), [210, 210, 0]);
  assert.deepEqual(pick(car({ payment: 'supplement', listPrice: 45000, rateYear: 'y2728' }), ['amount', 'standard', 'supplement']), [670, 210, 460]);
  // No Direct Debit or 6 month amount was announced for 2027 to 2028.
  assert.deepEqual(pick(car({ payment: 'supplement', listPrice: 45000, rateYear: 'y2728', method: 'dd12' }), ['amount', 'standard', 'status']), [null, null, 'yearOnly2728']);
  const t = engineToolBySlug('car-tax-calculator');
  assert.equal(t.inputs.find((i) => i.name === 'rateYear').advanced, true);
  assert.ok(t.sources.some((s) => /V149/.test(s.name)) && t.sources.some((s) => /Budget 2026/.test(s.name)));
  for (const k of ['yearOnly2728', 'notAnnounced', 'y2627', 'y2728']) assert.ok(t.terms[k], k);
});
