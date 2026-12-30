// Family appliedcalc: engine values checked by hand against textbook and
// standard values. Each test names its reference.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  acFutureValue, acNpv, acNpvAt, acIrrRoots, acDepreciation, acDepreciationSchedule, acBasisPoints, acRuleOf72, acPayback,
  acBondYield, acBondPrice, acFriction, acPressure, acKva, acMolarity, acSpecificHeat, acPowerFactor, acWork,
  acVoltageDivider, acFlowRate, AC_HP, AC_C, AC_MU,
} from '../lib/tools-engine/families/appliedcalc/engines.js';
import { TOOLS, ART } from '../lib/tools-engine/families/appliedcalc/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';

const cur = (o = {}) => ({ name: 'currency', type: 'select', label: 'Currency', default: 'USD', options: [{ value: 'USD', label: 'USD' }], ...o });
const tool = (slug) => TOOLS(cur).find((t) => t.slug === slug);
const runEx = (slug, id) => {
  const t = tool(slug);
  const d = resolveDefaults(t, { today: '2027-01-15', localZone: 'Europe/Berlin' });
  const ex = id ? t.examples.find((e) => e.id === id).input : {};
  const r = runTool(t, { ...d, ...ex });
  assert.equal(r.ok, true, `${slug} ${id}: ${r.errorCode} ${r.field}`);
  return r.values;
};
const code = (fn, c, field) => assert.throws(fn, (e) => e.code === c && e.field === field);
const close = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps * Math.max(1, Math.abs(b)), `${a} vs ${b}`);
const flows = (...a) => a.map((amount) => ({ amount }));

test('family appliedcalc: 16 tools, AC ids, batch 19, HOLD, art for each', () => {
  const all = TOOLS(cur);
  assert.equal(all.length, 16);
  all.forEach((t, i) => {
    assert.equal(t.id, `AC${String(i + 1).padStart(3, '0')}`);
    assert.equal(t.status, 'HOLD');
    assert.equal(t.batch, 19);
    assert.equal(t.riskClass, 'low');
    assert.ok(ART[t.slug], t.slug);
    assert.ok(t.title.endsWith(' | LIVDAR') && t.title.length <= 70, t.slug);
    assert.ok(t.sources.length >= 1, t.slug);
  });
  const money = all.filter((t) => t.simulation).map((t) => t.slug);
  assert.deepEqual(money, ['future-value-calculator', 'npv-calculator', 'depreciation-calculator', 'basis-point-calculator', 'rule-of-72-calculator', 'payback-period-calculator', 'bond-yield-calculator']);
  for (const t of all.filter((x) => x.simulation)) assert.equal(t.productCurrency, undefined);
});

// ---- AC001 future value (OpenStax Principles of Finance 8.2: FV = PMT ((1 + r)^N - 1) / r; due x (1 + r)) ----

test('future value: lump sum and ordinary annuity against the textbook factors', () => {
  // 10,000 x 1.05^10 = 16,288.946...
  assert.equal(acFutureValue({ pv: 10000, payment: 0, ratePct: 5, years: 10, compounding: 'yearly', payFreq: 'yearly' }).values.fv, 16288.95);
  // FVIFA(5%, 10) = 12.5779: 1,000 a year for 10 years = 12,577.89.
  assert.equal(acFutureValue({ pv: 0, payment: 1000, ratePct: 5, years: 10, compounding: 'yearly', payFreq: 'yearly' }).values.fv, 12577.89);
  // 200 x (1.005^120 - 1) / 0.005 = 32,775.87; annuity due x 1.005 = 32,939.75.
  const end = acFutureValue({ pv: 0, payment: 200, ratePct: 6, years: 10, compounding: 'monthly', payFreq: 'monthly', timing: 'end' }).values;
  assert.equal(end.fv, 32775.87);
  assert.equal(end.paid, 24000);
  assert.equal(end.interest, 8775.87);
  assert.equal(end.payments, 120);
  assert.equal(end.effectivePct, 6.1678); // 1.005^12 - 1
  assert.equal(end.rows.length, 10);
  assert.equal(end.rows[9].balance, 32775.87);
  assert.equal(acFutureValue({ pv: 0, payment: 200, ratePct: 6, years: 10, compounding: 'monthly', payFreq: 'monthly', timing: 'begin' }).values.fv, 32939.75);
  // 0%: just the sum of the payments.
  assert.equal(acFutureValue({ pv: 500, payment: 100, ratePct: 0, years: 2, compounding: 'yearly', payFreq: 'monthly' }).values.fv, 2900);
  // Monthly payments with yearly compounding use the equivalent monthly rate 1.12^(1/12) - 1.
  const g = acFutureValue({ pv: 0, payment: 100, ratePct: 12, years: 1, compounding: 'yearly', payFreq: 'monthly' }).values;
  const i = 1.12 ** (1 / 12) - 1;
  assert.equal(g.fv, Math.round(100 * ((1.12 - 1) / i) * 100) / 100);
  assert.equal(runEx('future-value-calculator', 'monthly-start').fv, 32939.75);
  code(() => acFutureValue({ pv: 0, payment: 0, ratePct: 5, years: 2.5 }), 'not_an_integer', 'years');
  code(() => acFutureValue({ pv: 0, payment: 0, ratePct: 5, years: 5, timing: 'mid' }), 'invalid_option', 'timing');
});

// ---- AC002 NPV and IRR (OpenStax Principles of Finance 16.2 and 16.3) ----

test('NPV and IRR: the classic 1,000 / 500, 400, 300, 100 project at 10%', () => {
  // -1,000 + 454.55 + 330.58 + 225.39 + 68.30 = 78.82; IRR 14.49% (NPV = 0).
  const v = acNpv({ initial: 1000, ratePct: 10, flows: flows(500, 400, 300, 100) }).values;
  assert.equal(v.npv, 78.82);
  assert.equal(v.irr, 14.4888);
  assert.equal(v.irrNote, null);
  assert.deepEqual(v.rows.map((r) => r.pv), [-1000, 454.55, 330.58, 225.39, 68.3]);
  assert.equal(v.pi, 1.0788);
  close(acNpvAt([-1000, 500, 400, 300, 100], v.irr / 100), 0, 1e-3);
  assert.equal(runEx('npv-calculator').npv, 78.82);
});

test('NPV: two IRRs when the cash flows change sign twice, none when they never balance', () => {
  // -1,000 + 2,300 / x - 1,320 / x² = 0 gives x² - 2.3 x + 1.32 = 0, x = 1.1 or 1.2: IRR 10% and 20%.
  const roots = acIrrRoots([-1000, 2300, -1320]);
  assert.equal(roots.length, 2);
  close(roots[0], 0.1, 1e-9);
  close(roots[1], 0.2, 1e-9);
  const v = acNpv({ initial: 1000, ratePct: 15, flows: flows(2300, -1320) }).values;
  assert.equal(v.irr, null);
  assert.match(v.irrNote, /10%, 20%/);
  // x² - 3.6 x + 4.32 has no real root: no IRR at all.
  assert.match(acNpv({ initial: 1000, ratePct: 10, flows: flows(3600, -4320) }).values.irrNote, /No IRR/);
  code(() => acNpv({ initial: 1000, ratePct: 10, flows: [] }), 'invalid_list', 'flows');
  code(() => acNpv({ initial: 1000, ratePct: 10, flows: [{ amount: 'x' }] }), 'required', 'flows.0.amount');
});

// ---- AC003 depreciation (OpenStax Principles of Accounting 1, 11.3: Kenzie printing press) ----

test('depreciation: straight line, DDB and SYD on the 58,000 / 10,000 / 5 year press', () => {
  const dep = (m) => acDepreciationSchedule(58000, 10000, 5, m).map((r) => r.depreciation);
  assert.deepEqual(dep('sl'), [9600, 9600, 9600, 9600, 9600]);
  // OpenStax DDB: 23,200, 13,920, 8,352, 2,528 (capped at salvage), 0.
  assert.deepEqual(dep('ddb'), [23200, 13920, 8352, 2528, 0]);
  // SYD: 48,000 x 5/15, 4/15, 3/15, 2/15, 1/15.
  assert.deepEqual(dep('syd'), [16000, 12800, 9600, 6400, 3200]);
  // 150% declining balance (rate 30%): 17,400, 12,180, 8,526, 5,968.20, rest 3,925.80 to salvage.
  assert.deepEqual(acDepreciationSchedule(58000, 10000, 5, 'db', 150).map((r) => r.depreciation), [17400, 12180, 8526, 5968.2, 3925.8]);
  // DDB with no salvage leaves a balance that the last year takes: 1,000 over 3 years: 666.67, 222.22, 111.11.
  assert.deepEqual(acDepreciationSchedule(1000, 0, 3, 'ddb').map((r) => r.depreciation), [666.67, 222.22, 111.11]);
  const v = acDepreciation({ cost: 58000, salvage: 10000, life: 5, method: 'ddb', year: 4 }).values;
  assert.deepEqual([v.depreciation, v.bookValue, v.accumulated, v.ratePct], [2528, 10000, 48000, 40]);
  assert.equal(runEx('depreciation-calculator', 'syd').depreciation, 16000);
  code(() => acDepreciation({ cost: 100, salvage: 200, life: 5, method: 'sl' }), 'above_max', 'salvage');
  code(() => acDepreciation({ cost: 100, salvage: 0, life: 5, method: 'sl', year: 6 }), 'above_max', 'year');
  code(() => acDepreciation({ cost: 100, salvage: 0, life: 5, method: 'units' }), 'invalid_option', 'method');
});

// ---- AC004 basis points (FINRA: 1 bp = 0.01 percentage point; 100 bp = 1%) ----

test('basis points: conversions, a rate change and its value on an amount', () => {
  assert.deepEqual(acBasisPoints({ mode: 'bps', bps: 50 }).values.result, { n: 0.5, u: '%' }); // FINRA: 1/2 of 1% = 50 bp
  assert.deepEqual(acBasisPoints({ mode: 'pct', pct: 1 }).values.result, { n: 100, u: 'bp' }); // FINRA: 1% = 100 bp
  const v = acBasisPoints({ mode: 'change', fromPct: 4.25, toPct: 4.5, amount: 250000 }).values;
  assert.deepEqual([v.bps, v.pct, v.pctPoints, v.relativePct, v.value, v.perBp], [25, 0.25, 0.25, 5.8824, 625, 25]);
  assert.deepEqual(v.decimal, { n: 0.0025, u: '' });
  const down = acBasisPoints({ mode: 'change', fromPct: 3, toPct: 2.5, amount: 0 }).values;
  assert.deepEqual([down.bps, down.value], [-50, null]);
  code(() => acBasisPoints({ mode: 'other' }), 'invalid_option', 'mode');
});

// ---- AC005 rule of 72 (OpenStax Principles of Finance 7.4; exact t = ln 2 / ln(1 + r)) ----

test('rule of 72: OpenStax examples and the exact doubling time', () => {
  // OpenStax 7.4: 9% doubles in about 8 years, 6% in 12, 2% in 36.
  assert.equal(acRuleOf72({ ratePct: 9 }).values.r72, 8);
  assert.equal(acRuleOf72({ ratePct: 6 }).values.r72, 12);
  assert.equal(acRuleOf72({ ratePct: 2 }).values.r72, 36);
  // Exact at 8%: ln 2 / ln 1.08 = 9.0065; continuous: 69.3147 / 8 = 8.6643.
  const v = acRuleOf72({ ratePct: 8 }).values;
  assert.deepEqual([v.exact, v.r72, v.r70, v.r693, v.err72, v.continuous], [9.0065, 9, 8.75, 8.6625, -0.0065, 8.6643]);
  close(1.08 ** v.exact, 2, 1e-4);
  assert.ok(v.rows.some((r) => r.ratePct === 8));
  code(() => acRuleOf72({ ratePct: 0 }), 'below_min', 'ratePct');
});

// ---- AC006 payback (OpenStax Principles of Finance 16.1) ----

test('payback: simple and discounted, split in proportion within the year', () => {
  // 10,000; after two years 3,000 is left, recovered in 3,000 / 5,000 = 0.6 of year 3.
  const v = acPayback({ initial: 10000, ratePct: 8, flows: flows(3000, 4000, 5000, 4000) }).values;
  assert.equal(v.simple, 2.6);
  // Discounted at 8%: 2,777.78 + 3,429.36 = 6,207.13; 3,792.87 left of 3,969.16 -> 2.9556.
  assert.equal(v.discounted, 2.96);
  assert.deepEqual(v.rows.slice(0, 3).map((r) => r.pv), [2777.78, 3429.36, 3969.16]);
  assert.equal(v.note, null);
  // Even flows: 50,000 / 12,000 = 4.1667 years.
  assert.equal(runEx('payback-period-calculator', 'even').simple, 4.17);
  // Never paid back.
  const n = acPayback({ initial: 10000, ratePct: 5, flows: flows(1000, 1000) }).values;
  assert.equal(n.simple, null);
  assert.match(n.note, /Not paid back/);
  // Paid back in cash, not once discounted: 1,000 back over two years at 10%.
  assert.match(acPayback({ initial: 1000, ratePct: 10, flows: flows(500, 500) }).values.note, /not once the cash flows are discounted/);
  code(() => acPayback({ initial: 0, ratePct: 5, flows: flows(1) }), 'below_min', 'initial');
});

// ---- AC007 bond yield (FINRA current yield; OpenStax 10.2 YTM, semiannual x 2) ----

test('bond yield: current yield, YTM by bisection, par bonds', () => {
  // FINRA: a 4.5% 1,000 bond at 1,030 has a current yield of 45 / 1,030 = 4.37%.
  assert.equal(acBondYield({ price: 1030, face: 1000, couponPct: 4.5, years: 5, freq: 'annual' }).values.currentYield, 4.3689);
  // At par the yield to maturity equals the coupon rate.
  assert.equal(acBondYield({ price: 1000, face: 1000, couponPct: 6, years: 7, freq: 'semiannual' }).values.ytm, 6);
  // 950, 5% semiannual, 10 years: the yield found prices the bond back at 950.
  const v = acBondYield({ price: 950, face: 1000, couponPct: 5, years: 10, freq: 'semiannual' }).values;
  assert.deepEqual([v.ytm, v.currentYield, v.couponPayment, v.payments, v.gain], [5.6617, 5.2632, 25, 20, 50]);
  close(acBondPrice(1000, 5, 20, 2, v.ytm / 200), 950, 1e-5);
  assert.equal(v.rows.find((r) => r.ytmPct === 5.66).price, 950);
  // A zero coupon bond: 1,000 in 10 years for 1,000 / 1.05^10 = 613.9133 yields 5% a year.
  assert.equal(acBondYield({ price: 1000 / 1.05 ** 10, face: 1000, couponPct: 0, years: 10, freq: 'annual' }).values.ytm, 5);
  code(() => acBondYield({ price: 950, face: 1000, couponPct: 5, years: 2.5, freq: 'annual' }), 'whole_coupon_periods', 'years');
  code(() => acBondYield({ price: 5, face: 1000, couponPct: 5, years: 2, freq: 'annual' }), 'below_min', 'price');
});

// ---- AC008 friction (OpenStax University Physics 1, 6.2, Table 6.1; g = 9.80665 m/s²) ----

test('friction: level and inclined, static and kinetic', () => {
  assert.deepEqual(AC_MU.woodWood, [0.5, 0.3]);
  assert.deepEqual(AC_MU.rubberDryConcrete, [1.0, 0.7]);
  const v = acFriction({ surface: 'level', kind: 'static', material: 'woodWood', mass: 10, mUnit: 'kg' }).values;
  assert.deepEqual(v.normal, { n: 98.0665, u: 'N' });
  close(v.friction.n, 49.03325, 1e-5); // 0.5 x 98.0665 = 49.03325
  close(v.repose.n, (Math.atan(0.5) * 180) / Math.PI, 1e-5); // 26.565°
  // 30° slope, μk 0.3: N = 98.0665 cos 30° = 84.9281 N, f = 25.4784 N, a = 9.80665 (0.5 - 0.3 x 0.866025) = 2.35548.
  const s = acFriction({ surface: 'incline', kind: 'kinetic', material: 'custom', mu: 0.3, mass: 10, mUnit: 'kg', angle: 30 }).values;
  assert.deepEqual([s.normal.n, s.friction.n, s.accel.n], [84.9281, 25.4784, 2.35548]);
  close(s.downslope.n, 49.03325, 1e-5); // 98.0665 x sin 30°
  // Static on a slope gentler than the angle of repose holds: margin positive.
  assert.ok(acFriction({ surface: 'incline', kind: 'static', material: 'woodWood', mass: 1, angle: 20 }).values.holdMargin.n > 0);
  assert.ok(acFriction({ surface: 'incline', kind: 'static', material: 'woodWood', mass: 1, angle: 30 }).values.holdMargin.n < 0);
  code(() => acFriction({ material: 'glassOnSilk', mass: 1 }), 'invalid_option', 'material');
});

// ---- AC009 pressure (P = F / A; NIST SP 811 factors) ----

test('pressure: force over area in every unit, solved three ways', () => {
  const v = acPressure({ find: 'pressure', force: 500, fUnit: 'n', area: 100, aUnit: 'cm2', pUnit: 'kpa' }).values;
  assert.deepEqual([v.result, v.bar, v.psi, v.atm], [{ n: 50, u: 'kPa' }, { n: 0.5, u: 'bar' }, { n: 7.25189, u: 'psi' }, { n: 0.493462, u: 'atm' }]);
  // 1 psi over 1 in² is 1 lbf by definition.
  close(acPressure({ find: 'force', pressure: 1, pUnit: 'psi', area: 1, aUnit: 'in2', fUnit: 'lbf' }).values.result.n, 1, 1e-6);
  // 1 atm = 101,325 Pa: on 1 m² that is 101,325 N.
  assert.deepEqual(acPressure({ find: 'force', pressure: 1, pUnit: 'atm', area: 1, aUnit: 'm2', fUnit: 'n' }).values.result, { n: 101325, u: 'N' });
  // 60 kgf (588.399 N) at 2 bar needs 29.42 cm².
  assert.deepEqual(acPressure({ find: 'area', force: 60, fUnit: 'kgf', pressure: 2, pUnit: 'bar', aUnit: 'cm2' }).values.result, { n: 29.42, u: 'cm²' });
  code(() => acPressure({ find: 'pressure', force: 0, area: 1 }), 'below_min', 'force');
});

// ---- AC010 kVA (IEC 60050-131/141: S = VI, S = √3 V I; P = S PF) ----

test('kVA: single and three phase, amps from kVA, kW and kvar', () => {
  const v = acKva({ phase: 'three', find: 'kva', volts: 400, amps: 100, pf: 0.8 }).values;
  assert.deepEqual([v.kva.n, v.kw.n, v.kvar.n], [69.282, 55.4256, 41.5692]); // √3 x 40 = 69.282; x 0.8; x 0.6
  assert.deepEqual(acKva({ phase: 'single', find: 'kva', volts: 230, amps: 10, pf: 1 }).values.kva, { n: 2.3, u: 'kVA' });
  // 50 kVA at 480 V three phase: 50,000 / (√3 x 480) = 60.1407 A.
  assert.deepEqual(acKva({ phase: 'three', find: 'amps', volts: 480, kva: 50, pf: 0.8 }).values.result, { n: 60.1407, u: 'A' });
  code(() => acKva({ phase: 'two', find: 'kva', volts: 1, amps: 1, pf: 1 }), 'invalid_option', 'phase');
  code(() => acKva({ phase: 'single', find: 'kva', volts: 1, amps: 1, pf: 1.2 }), 'above_max', 'pf');
});

// ---- AC011 molarity (OpenStax Chemistry 2e 3.3; IUPAC amount concentration) ----

test('molarity: from a mass, mass to weigh out, and OpenStax dilution examples', () => {
  // 5.85 g / 58.44 g/mol / 0.5 L = 0.200205 mol/L.
  assert.deepEqual(acMolarity({ mode: 'molarity', mass: 5.85, massUnit: 'g', molarMass: 58.44, volume: 500, vUnit: 'ml', cUnit: 'm' }).values.result, { n: 0.200205338809, u: 'mol/L' });
  // OpenStax 3.3: 0.133 mol of sucrose (342.3 g/mol) in 355 mL is 0.375 M.
  close(acMolarity({ mode: 'molarity', mass: 0.133 * 342.3, molarMass: 342.3, volume: 355, vUnit: 'ml' }).values.molarity.n, 0.374648, 1e-5);
  assert.deepEqual(acMolarity({ mode: 'mass', conc: 0.1, molarMass: 58.44, volume: 1, vUnit: 'l', massUnit: 'g' }).values.result, { n: 5.844, u: 'g' });
  // OpenStax 3.3 example: 11 mL of 0.45 M HBr diluted to 0.12 M gives 41 mL (41.25).
  const d = acMolarity({ mode: 'v2', c1: 0.45, v1: 11, c2: 0.12, vUnit: 'ml', cUnit: 'm' }).values;
  assert.deepEqual([d.result, d.solvent, d.factor], [{ n: 41.25, u: 'mL' }, { n: 30.25, u: 'mL' }, 3.75]);
  // OpenStax 3.3 example: 0.850 L of 5.00 M copper nitrate diluted to 1.80 L is 2.36 M (2.36111).
  assert.deepEqual(acMolarity({ mode: 'c2', c1: 5, v1: 0.85, v2: 1.8, vUnit: 'l', cUnit: 'm' }).values.result, { n: 2.36111, u: 'mol/L' });
  // Stock for 250 mL of 0.1 M from 1 M: 25 mL.
  assert.deepEqual(acMolarity({ mode: 'v1', c1: 1, c2: 0.1, v2: 250, vUnit: 'ml', cUnit: 'm' }).values.result, { n: 25, u: 'mL' });
  code(() => acMolarity({ mode: 'v1', c1: 0.1, c2: 1, v2: 1 }), 'above_max', 'c2');
  code(() => acMolarity({ mode: 'c2', c1: 1, v1: 2, v2: 1 }), 'above_max', 'v1');
});

// ---- AC012 specific heat (OpenStax University Physics 2, 1.4, Table 1.3) ----

test('specific heat: Q = m c ΔT both ways, with Table 1.3 values', () => {
  assert.deepEqual([AC_C.water, AC_C.aluminium, AC_C.copper, AC_C.ironSteel], [4186, 900, 387, 452]);
  // 1 kg water, 80 K: 334,880 J.
  const v = acSpecificHeat({ find: 'q', mass: 1, mUnit: 'kg', material: 'water', dt: 80, dtUnit: 'k', qUnit: 'kj' }).values;
  assert.deepEqual([v.result, v.joules, v.kwh.n, v.dtF.n], [{ n: 334.88, u: 'kJ' }, { n: 334.88, u: 'kJ' }, 0.0930222, 144]);
  assert.deepEqual(v.rows.find((r) => r.material === 'Copper').q, { n: 30.96, u: 'kJ' });
  // OpenStax 1.4 example: 0.500 kg aluminium pan (900) and 0.250 kg water (4186) heated 20 °C to 80 °C: 27.0 kJ + 62.8 kJ.
  assert.equal(acSpecificHeat({ find: 'q', mass: 0.5, material: 'aluminium', dt: 60, qUnit: 'j' }).values.result.n, 27000);
  assert.equal(acSpecificHeat({ find: 'q', mass: 0.25, material: 'water', dt: 60, qUnit: 'j' }).values.result.n, 62790);
  assert.deepEqual(acSpecificHeat({ find: 'c', mass: 2, q: 36, qUnit: 'kj', dt: 20 }).values.result, { n: 900, u: 'J/(kg K)' });
  close(acSpecificHeat({ find: 'dt', mass: 500, mUnit: 'g', material: 'copper', q: 10, qUnit: 'kj' }).values.result.n, 10000 / (0.5 * 387), 1e-5);
  // 1 BTU warms 1 lb of water by about 1 °F (c = 4186 gives 0.9999).
  close(acSpecificHeat({ find: 'dt', mass: 1, mUnit: 'lb', material: 'water', q: 1, qUnit: 'btu', dtUnit: 'f' }).values.result.n, 1, 1e-3);
  code(() => acSpecificHeat({ find: 'q', mass: 1, material: 'custom', c: 0, dt: 1 }), 'below_min', 'c');
});

// ---- AC013 power factor (IEC 60050-131; Qc = P (tan φ1 - tan φ2)) ----

test('power factor: 80 kW / 100 kVA and the capacitor to reach 0.95', () => {
  const v = acPowerFactor({ mode: 'ps', kw: 80, kva: 100, targetPf: 0.95 }).values;
  assert.deepEqual([v.pf, v.angle.n, v.kvar.n, v.capacitor.n, v.kvaAfter.n, v.currentCutPct], [0.8, 36.8699, 60, 33.7053, 84.2105263158, 15.79]);
  // From the power factor: 150 kW at 0.7 is 214.286 kVA; to 0.98: 150 (1.020204 - 0.203058) = 122.572 kvar.
  const w = acPowerFactor({ mode: 'pf', kw: 150, pf: 0.7, targetPf: 0.98 }).values;
  assert.deepEqual([w.kva.n, w.capacitor.n], [214.286, 122.572]);
  // A target below the present PF needs no capacitor.
  assert.equal(acPowerFactor({ mode: 'pf', kw: 10, pf: 0.95, targetPf: 0.9 }).values.capacitor.n, 0);
  code(() => acPowerFactor({ mode: 'ps', kw: 120, kva: 100 }), 'above_max', 'kw');
});

// ---- AC014 work (OpenStax University Physics 1, 7.1 and 7.4) ----

test('work: F d cos θ and P t', () => {
  // 50 x 10 x cos 30° = 433.013 J.
  assert.deepEqual(acWork({ mode: 'force', force: 50, fUnit: 'n', distance: 10, dUnit: 'm', angle: 30 }).values.work, { n: 433.013, u: 'J' });
  assert.deepEqual(acWork({ mode: 'force', force: 50, distance: 10, angle: 90 }).values.work, { n: 0, u: 'J' });
  assert.deepEqual(acWork({ mode: 'force', force: 50, distance: 10, angle: 180 }).values.work, { n: -500, u: 'J' });
  // 1.5 kW for 2 minutes = 180 kJ = 0.05 kWh.
  const p = acWork({ mode: 'power', power: 1.5, pUnit: 'kw', time: 2, tUnit: 'min' }).values;
  assert.deepEqual([p.work, p.kwh], [{ n: 180, u: 'kJ' }, { n: 0.05, u: 'kWh' }]);
  // 100 lbf through 6 ft is 600 ft lbf by definition; 1 hp = 550 ft lbf/s = 745.69987 W (NIST SP 811).
  close(acWork({ mode: 'force', force: 100, fUnit: 'lbf', distance: 6, dUnit: 'ft', angle: 0 }).values.ftlbf.n, 600, 1e-6);
  close(AC_HP, 745.69987158227, 1e-9);
});

// ---- AC015 voltage divider (OpenStax University Physics 2, 10.2) ----

test('voltage divider: Vout, R2 for a voltage with E24, and a load', () => {
  assert.deepEqual(acVoltageDivider({ find: 'vout', vin: 9, r1: 10, r2: 4.7, rUnit: 'kohm' }).values.vout, { n: 2.87755102041, u: 'V' });
  const r = acVoltageDivider({ find: 'r2', vin: 5, vout: 3.3, r1: 10, rUnit: 'kohm' }).values;
  assert.deepEqual([r.r2, r.e24, r.e24Vout, r.e12], [{ n: 19.4118, u: 'kΩ' }, { n: 20, u: 'kΩ' }, { n: 3.33333, u: 'V' }, { n: 18, u: 'kΩ' }]);
  const l = acVoltageDivider({ find: 'vout', vin: 9, r1: 10, r2: 10, rUnit: 'kohm', load: 10 }).values;
  assert.deepEqual([l.vout.n, l.loaded.n, l.loadDropPct], [4.5, 3, 33.33]);
  code(() => acVoltageDivider({ find: 'r2', vin: 5, vout: 5, r1: 10 }), 'above_max', 'vout');
});

// ---- AC016 flow rate (OpenStax University Physics 1, 14.5: Q = A v) ----

test('flow rate: pipe and volume over time', () => {
  // π x 0.05² / 4 x 2 = 0.00392699 m³/s.
  const v = acFlowRate({ mode: 'pipe', diameter: 50, dUnit: 'mm', velocity: 2, vUnit: 'ms', out: 'ls' }).values;
  assert.deepEqual([v.result, v.m3h, v.gpm], [{ n: 3.92699, u: 'L/s' }, { n: 14.1372, u: 'm³/h' }, { n: 62.2441, u: 'US gal/min' }]);
  // 200 L in 2 minutes = 100 L/min.
  assert.deepEqual(acFlowRate({ mode: 'volume', volume: 200, volUnit: 'l', time: 2, tUnit: 'min', out: 'lmin' }).values.result, { n: 100, u: 'L/min' });
  // 1 US gal in 1 min is 1 gpm.
  close(acFlowRate({ mode: 'volume', volume: 1, volUnit: 'gal', time: 1, tUnit: 'min', out: 'gpm' }).values.result.n, 1, 1e-9);
  code(() => acFlowRate({ mode: 'pipe', diameter: 0, velocity: 1 }), 'below_min', 'diameter');
});

// ---- Every answer's figures come out of the engine ----

test('answers: the worked examples are what the tools compute', () => {
  assert.equal(runEx('future-value-calculator', 'lump').fv, 16288.95);
  assert.equal(runEx('future-value-calculator', 'monthly-end').fv, 32775.87);
  assert.equal(runEx('npv-calculator', 'four-years').irr, 14.4888);
  assert.equal(runEx('depreciation-calculator', 'ddb').depreciation, 2528);
  assert.equal(runEx('basis-point-calculator', 'rate-rise').value, 625);
  assert.equal(runEx('rule-of-72-calculator', 'eight').exact, 9.0065);
  assert.equal(runEx('payback-period-calculator', 'four-years').discounted, 2.96);
  const b = runEx('bond-yield-calculator', 'discount');
  assert.deepEqual([b.ytm, b.currentYield], [5.6617, 5.2632]);
  assert.equal(runEx('friction-calculator', 'slope-slide').accel.n, 2.35548);
  assert.equal(runEx('pressure-calculator', 'hand').psi.n, 7.25189);
  assert.equal(runEx('kva-calculator', 'three-phase').kw.n, 55.4256);
  assert.equal(runEx('molarity-calculator', 'dilute').result.n, 41.25);
  assert.equal(runEx('specific-heat-calculator', 'kettle').result.n, 334.88);
  assert.equal(runEx('power-factor-calculator', 'motor-load').capacitor.n, 33.7053);
  assert.equal(runEx('work-calculator', 'motor').work.n, 180);
  assert.equal(runEx('voltage-divider-calculator', 'logic-level').e24Vout.n, 3.33333);
  assert.equal(runEx('flow-rate-calculator', 'bucket').ls.n, 1.66667);
});
