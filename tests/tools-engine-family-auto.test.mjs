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

// ---- Ethanol or gasoline ------------------------------------------------------------
import { auEthanolVsGasoline } from '../lib/tools-engine/families/auto/engines.js';

const flex = (o) => auEthanolVsGasoline(o).values;

test('ethanol vs gasoline: the 70% rule of thumb', () => {
  // 4.00 / 6.00 = 66.67% < 70%: ethanol; break-even 6.00 x 0.70 = 4.20.
  const v = flex({ ethanolPrice: 4, gasolinePrice: 6, monthlyKm: 1000 });
  assert.deepEqual(v, {
    cheaper: 'ethanol', basis: 'rule', ratioPct: 66.67, breakEvenPrice: 4.2, carSharePct: null, ruleVerdict: null,
    ethanolPer100: null, gasolinePer100: null, savingPer100: null, monthlySaving: null,
  });
  // Exactly 70%: both cost the same per km.
  const same = flex({ ethanolPrice: 4.2, gasolinePrice: 6 });
  assert.deepEqual([same.cheaper, same.ratioPct, same.breakEvenPrice], ['same', 70, 4.2]);
  // 4.59 / 6.19 = 74.15%: gasoline; break-even 6.19 x 0.70 = 4.333.
  const gas = flex({ ethanolPrice: 4.59, gasolinePrice: 6.19 });
  assert.deepEqual([gas.cheaper, gas.ratioPct, gas.breakEvenPrice], ['gasoline', 74.15, 4.33]);
  // A threshold of 75% turns 74.15% into ethanol; 60% turns 66.67% into gasoline.
  assert.equal(flex({ ethanolPrice: 4.59, gasolinePrice: 6.19, thresholdPct: 75 }).cheaper, 'ethanol');
  const low = flex({ ethanolPrice: 4, gasolinePrice: 6, thresholdPct: 60 });
  assert.deepEqual([low.cheaper, low.breakEvenPrice], ['gasoline', 3.6]);
  // 69.99% is still below 70%.
  assert.equal(flex({ ethanolPrice: 6.999, gasolinePrice: 10 }).cheaper, 'ethanol');
  assert.equal(flex({ ethanolPrice: 7.001, gasolinePrice: 10 }).cheaper, 'gasoline');
  // One consumption only: the rule of thumb is used, no costs.
  const half = auEthanolVsGasoline({ ethanolPrice: 4, gasolinePrice: 6, ethanolKml: 8 });
  assert.deepEqual([half.values.basis, half.values.ethanolPer100, half.assumptions.length], ['rule', null, 2]);
});

test('ethanol vs gasoline: measured consumption', () => {
  // 4.00 / 8 x 100 = 50.00 per 100 km; 6.00 / 11.5 x 100 = 52.17. Saving 2.17 per 100 km,
  // 1,000 km x 2.1739 / 100 = 21.74 a month. Car share 8 / 11.5 = 69.57%; break-even 6 x 8 / 11.5 = 4.17.
  const v = flex({ ethanolPrice: 4, gasolinePrice: 6, ethanolKml: 8, gasolineKml: 11.5, monthlyKm: 1000 });
  assert.deepEqual(v, {
    cheaper: 'ethanol', basis: 'measured', ratioPct: 66.67, breakEvenPrice: 4.17, carSharePct: 69.57, ruleVerdict: 'ethanol',
    ethanolPer100: 50, gasolinePer100: 52.17, savingPer100: 2.17, monthlySaving: 21.74,
  });
  // Above 70% (4.40 / 6.00 = 73.33%), yet a car at 9 / 12 = 75% makes ethanol cheaper:
  // 48.89 against 50.00 per 100 km; 1,500 km x 1.1111 / 100 = 16.67; break-even 6 x 0.75 = 4.50.
  const c = flex({ ethanolPrice: 4.4, gasolinePrice: 6, ethanolKml: 9, gasolineKml: 12, monthlyKm: 1500 });
  assert.deepEqual([c.cheaper, c.ruleVerdict, c.ratioPct, c.carSharePct, c.breakEvenPrice, c.ethanolPer100, c.gasolinePer100, c.savingPer100, c.monthlySaving], ['ethanol', 'gasoline', 73.33, 75, 4.5, 48.89, 50, 1.11, 16.67]);
  // At the car's own break-even both cost 50.00 per 100 km.
  const s = flex({ ethanolPrice: 4.5, gasolinePrice: 6, ethanolKml: 9, gasolineKml: 12, monthlyKm: 1500 });
  assert.deepEqual([s.cheaper, s.savingPer100, s.monthlySaving], ['same', 0, 0]);
  // Gasoline wins: 5.00 / 7 x 100 = 71.43 against 6.00 / 10 x 100 = 60.00; no distance, no monthly figure.
  const g = flex({ ethanolPrice: 5, gasolinePrice: 6, ethanolKml: 7, gasolineKml: 10, monthlyKm: 0 });
  assert.deepEqual([g.cheaper, g.ethanolPer100, g.gasolinePer100, g.savingPer100, g.monthlySaving, g.carSharePct], ['gasoline', 71.43, 60, 11.43, null, 70]);
});

test('ethanol vs gasoline: bad input codes', () => {
  throwsCode(() => auEthanolVsGasoline({ ethanolPrice: 0, gasolinePrice: 6 }), 'below_min', 'ethanolPrice');
  throwsCode(() => auEthanolVsGasoline({ ethanolPrice: 4, gasolinePrice: 0 }), 'below_min', 'gasolinePrice');
  throwsCode(() => auEthanolVsGasoline({ ethanolPrice: 4, gasolinePrice: 2e6 }), 'above_max', 'gasolinePrice');
  throwsCode(() => auEthanolVsGasoline({ ethanolPrice: 4, gasolinePrice: 6, thresholdPct: 59 }), 'below_min', 'thresholdPct');
  throwsCode(() => auEthanolVsGasoline({ ethanolPrice: 4, gasolinePrice: 6, thresholdPct: 81 }), 'above_max', 'thresholdPct');
  throwsCode(() => auEthanolVsGasoline({ ethanolPrice: 4, gasolinePrice: 6, ethanolKml: -1 }), 'below_min', 'ethanolKml');
  throwsCode(() => auEthanolVsGasoline({ ethanolPrice: 4, gasolinePrice: 6, gasolineKml: 51 }), 'above_max', 'gasolineKml');
  throwsCode(() => auEthanolVsGasoline({ ethanolPrice: 4, gasolinePrice: 6, monthlyKm: 100001 }), 'above_max', 'monthlyKm');
  throwsCode(() => auEthanolVsGasoline({ gasolinePrice: 6 }), 'required', 'ethanolPrice');
});

// ---- kW, PS, hp and W ------------------------------------------------------------
import { auKwToHp } from '../lib/tools-engine/families/auto/engines.js';
import { TOOLS as AUTO_TOOLS } from '../lib/tools-engine/families/auto/tools.js';
import { runTool as runAuto } from '../lib/tools-engine/run.js';

test('kW to hp: 100 kW from a registration certificate', () => {
  // 100,000 W / 745.69987158227022 = 134.10220; / 735.49875 = 135.96216.
  const v = auKwToHp({ value: 100, from: 'kw' }).values;
  assert.deepEqual(v.headline, { n: 134.1022, u: 'hp' });
  assert.deepEqual([v.kw, v.ps, v.hp, v.w], [{ n: 100, u: 'kW' }, { n: 135.9622, u: 'PS' }, { n: 134.1022, u: 'hp' }, { n: 100000, u: 'W' }]);
  // 745.69987158 / 735.49875 = 1.013870: a PS figure is 1.39% larger than the hp figure.
  assert.equal(v.psOverHpPct, 1.39);
  assert.deepEqual(v.nearby.map((r) => [r.from.n, r.to.n]), [[80, 107.2818], [90, 120.692], [100, 134.1022], [110, 147.5124], [120, 160.9227]]);
});

test('kW to hp: PS, hp and W the other way', () => {
  // 150 PS x 735.49875 = 110,324.8125 W = 110.3248 kW = 147.9480 hp.
  const ps = auKwToHp({ value: 150, from: 'ps' }).values;
  assert.deepEqual([ps.headline, ps.hp.n, ps.kw.n], [{ n: 110.3248, u: 'kW' }, 147.948, 110.3248]);
  // 300 hp x 745.69987158 = 223,709.96 W = 223.71 kW = 300 x 1.013870 = 304.1609 PS.
  const hp = auKwToHp({ value: 300, from: 'hp' }).values;
  assert.deepEqual([hp.headline, hp.ps.n], [{ n: 223.71, u: 'kW' }, 304.1609]);
  // 1 hp is 745.7 W: 750 W is 1.0058 hp and 1.0197 PS; the table steps by 100 W.
  const w = auKwToHp({ value: 750, from: 'w' }).values;
  assert.deepEqual([w.headline, w.ps.n, w.kw.n], [{ n: 1.0058, u: 'hp' }, 1.0197, 0.75]);
  assert.deepEqual(w.nearby.map((r) => r.from.n), [550, 650, 750, 850, 950]);
  // 0 is a valid power; the nearby table drops negative values.
  const zero = auKwToHp({ value: 0, from: 'kw' }).values;
  assert.deepEqual([zero.headline.n, zero.nearby.map((r) => r.from.n)], [0, [0, 10, 20]]);
  // Exactly 1 PS and 1 hp.
  assert.equal(auKwToHp({ value: 1, from: 'ps' }).values.kw.n, 0.7355);
  assert.equal(auKwToHp({ value: 1, from: 'hp' }).values.w.n, 745.6999);
});

test('kW to hp: bad input codes', () => {
  throwsCode(() => auKwToHp({ value: 100, from: 'bhp' }), 'invalid_option', 'from');
  throwsCode(() => auKwToHp({ value: -1, from: 'kw' }), 'below_min', 'value');
  throwsCode(() => auKwToHp({ value: 1e6 + 1, from: 'w' }), 'above_max', 'value');
  throwsCode(() => auKwToHp({ from: 'kw' }), 'required', 'value');
});

test('kW to hp: the answer matches the engine', () => {
  const t = AUTO_TOOLS(() => ({ name: 'currency', type: 'select', default: 'USD', options: [{ value: 'USD', label: 'USD' }] })).find((x) => x.slug === 'kw-to-hp');
  const r = runAuto(t, { value: 100, from: 'kw' }).values;
  assert.match(t.answer, /134\.10 hp or 135\.96 PS/);
  assert.deepEqual([r.hp.n, r.ps.n].map((x) => x.toFixed(2)), ['134.10', '135.96']);
  assert.match(t.answer, /110\.32 kW or 147\.95 hp/);
  assert.match(t.answer, /300 hp is 223\.71 kW/);
  assert.match(t.answer, /about 1\.4%/);
});
