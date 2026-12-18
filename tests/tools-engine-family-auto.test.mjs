// Family auto: exact values checked by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { auTireSize, auFuelEconomy } from '../lib/tools-engine/families/auto/engines.js';

const tire = (o, n) => auTireSize({ origWidth: o[0], origAspect: o[1], origRim: o[2], newWidth: n[0], newAspect: n[1], newRim: n[2] });
const throwsCode = (fn, code, field) => assert.throws(fn, (e) => e.code === code && e.field === field);

test('tire size: 225/45R17 against 235/40R18', () => {
  const { values: v } = tire([225, 45, 17], [235, 40, 18]);
  // 17 x 25.4 + 2 x 225 x 0.45 = 431.8 + 202.5 = 634.3 mm; 18 x 25.4 + 2 x 235 x 0.40 = 457.2 + 188 = 645.2 mm.
  assert.equal(v.origDiameterMm, 634.3);
  assert.equal(v.newDiameterMm, 645.2);
  assert.equal(v.diffMm, 10.9);
  assert.equal(v.diffPct, 1.72); // 10.9 / 634.3 = 1.7184%
  assert.equal(v.verdict, 'within');
  assert.equal(v.actualAt60Mph, 61); // 60 x 645.2 / 634.3 = 61.03
  assert.equal(v.actualAt100Kmh, 101.7);
  assert.equal(v.origSidewallMm, 101.3); // 101.25
  assert.equal(v.newSidewallMm, 94);
  assert.deepEqual(v.rows[0], { tire: '225/45R17', diameterMm: 634.3, diameterIn: 24.97, sidewallMm: 101.3, circumferenceMm: 1992.7, revsKm: 501.8, revsMile: 807.6 });
  assert.deepEqual(v.rows[1], { tire: '235/40R18', diameterMm: 645.2, diameterIn: 25.4, sidewallMm: 94, circumferenceMm: 2027, revsKm: 493.4, revsMile: 794 });
});

test('tire size: over the 3% guideline, and a smaller tire', () => {
  const big = tire([205, 55, 16], [225, 50, 17]).values; // 631.9 mm to 656.8 mm
  assert.equal(big.diffPct, 3.94);
  assert.equal(big.verdict, 'over');
  assert.equal(big.actualAt60Mph, 62.4);
  const small = tire([235, 40, 18], [225, 45, 17]).values;
  assert.equal(small.diffPct, -1.69); // 634.3 / 645.2 - 1
  assert.equal(small.diffMm, -10.9);
  assert.equal(small.actualAt100Kmh, 98.3);
  assert.equal(small.verdict, 'within');
  const same = tire([225, 45, 17], [225, 45, 17]).values;
  assert.equal(same.diffPct, 0);
  assert.equal(same.actualAt60Mph, 60);
});

test('tire size: bad input codes', () => {
  throwsCode(() => tire([100, 45, 17], [235, 40, 18]), 'below_min', 'origWidth');
  throwsCode(() => tire([225, 96, 17], [235, 40, 18]), 'above_max', 'origAspect');
  throwsCode(() => tire([225, 45, 17], [235, 40, 27]), 'above_max', 'newRim');
  throwsCode(() => tire([225, 45, 17], [Number.NaN, 40, 18]), 'required', 'newWidth');
});

test('fuel economy: 300 miles on 10 US gallons at 3.50 a gallon', () => {
  const { values: v } = auFuelEconomy({ units: 'mi_usgal', distance: 300, fuel: 10, price: 3.5, priceUnit: 'same' });
  assert.deepEqual(v.economy, { n: 30, u: 'mpg (US)' });
  assert.equal(v.mpgUs, null); // shown by the headline
  assert.equal(v.mpgUk, 36.03); // 30 x 4.54609 / 3.785411784 = 36.0285
  assert.equal(v.l100, 7.84); // 37.854 L / 482.803 km x 100 = 7.8405
  assert.equal(v.kml, 12.75);
  assert.equal(v.km, 482.8);
  assert.equal(v.litres, 37.85);
  assert.equal(v.cost, 35);
  assert.equal(v.costPerMile, 0.1167);
  assert.equal(v.costPerKm, 0.0725); // 35 / 482.8032 = 0.072494
});

test('fuel economy: km and litres, UK gallons priced per litre, no price', () => {
  const m = auFuelEconomy({ units: 'km_l', distance: 620, fuel: 41.5, price: 1.75 }).values;
  assert.deepEqual(m.economy, { n: 6.69, u: 'L/100 km' }); // 41.5 / 620 x 100 = 6.6935
  assert.equal(m.l100, null); // shown by the headline
  assert.equal(m.mpgUs, 35.14);
  assert.equal(m.kml, 14.94);
  assert.equal(m.cost, 72.63); // 41.5 x 1.75 = 72.625
  assert.equal(m.costPerKm, 0.1171);
  const uk = auFuelEconomy({ units: 'mi_ukgal', distance: 410, fuel: 9.5, price: 1.45, priceUnit: 'l' }).values;
  assert.deepEqual(uk.economy, { n: 43.16, u: 'mpg (UK)' }); // 410 / 9.5 = 43.158
  assert.equal(uk.mpgUk, null);
  assert.equal(uk.l100, 6.55);
  assert.equal(uk.litres, 43.19); // 9.5 x 4.54609 = 43.1879
  assert.equal(uk.cost, 62.62); // 43.1879 x 1.45 = 62.6224
  const per = auFuelEconomy({ units: 'km_l', distance: 100, fuel: 7, price: 7, priceUnit: 'usgal' }).values;
  assert.equal(per.cost, 12.94); // 7 L x (7 / 3.785411784) per litre = 12.944
  const free = auFuelEconomy({ units: 'mi_usgal', distance: 300, fuel: 10, price: 0 }).values;
  assert.equal(free.cost, null);
  assert.equal(free.costPerMile, null);
  assert.equal(free.costPerKm, null);
});

test('fuel economy: bad input codes', () => {
  throwsCode(() => auFuelEconomy({ units: 'km_gal', distance: 300, fuel: 10 }), 'invalid_option', 'units');
  throwsCode(() => auFuelEconomy({ units: 'km_l', distance: 0, fuel: 10 }), 'below_min', 'distance');
  throwsCode(() => auFuelEconomy({ units: 'km_l', distance: 300, fuel: 0 }), 'below_min', 'fuel');
  throwsCode(() => auFuelEconomy({ units: 'km_l', distance: 300, fuel: 10, price: -1 }), 'below_min', 'price');
  throwsCode(() => auFuelEconomy({ units: 'km_l', distance: 300, fuel: 10, price: 1, priceUnit: 'barrel' }), 'invalid_option', 'priceUnit');
});

test('tire size: the verdict agrees with the one decimal headline', () => {
  const v = tire([225, 45, 17], [245, 40, 18]).values;
  assert.equal(v.diffPct, 2.98);
  assert.equal(v.verdict, 'within');
  // 3.01% is shown as +3.0%, so it must not be judged over 3%.
  const edge = tire([155, 35, 16], [155, 40, 16]).values;
  assert.equal(edge.diffPct, 3.01);
  assert.equal(edge.verdict, 'within');
});
