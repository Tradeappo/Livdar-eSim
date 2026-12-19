// Family mathplus: engine values checked by hand and against published values.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  mplFactorial, mplWeekday, mplPercentDifference, mplExpGrowth, mplPyramid, mplSurfaceArea, mplAngle, mplSector,
  mplSequence, mplPValue, mplPercentile, mplQuartiles, mplEllipse, mplExpectedValue, mplVector,
  mplGroup, mplSciBig, mplJdn, mplZeller, mplPiText, mplDms, mplQuantile, mplPercentRank, mplEllipticE,
} from '../lib/tools-engine/families/mathplus/engines.js';
import { TOOLS } from '../lib/tools-engine/families/mathplus/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';

const code = (fn, input) => {
  try { fn(input); } catch (e) { return [e.code, e.field]; }
  return null;
};
const near = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`);
const tool = (slug) => TOOLS().find((t) => t.slug === slug);
const runEx = (slug, id) => {
  const t = tool(slug);
  const d = resolveDefaults(t, { today: '2026-12-19', localZone: 'Europe/Berlin' });
  const ex = id ? t.examples.find((e) => e.id === id).input : {};
  const r = runTool(t, { ...d, ...ex });
  assert.equal(r.ok, true, `${slug} ${id}: ${r.errorCode} ${r.field}`);
  return r.values;
};

test('family mathplus: ids MP101 to MP115, batch 19, HOLD, low risk', () => {
  const tools = TOOLS();
  assert.equal(tools.length, 15);
  tools.forEach((t, i) => {
    assert.equal(t.id, `MP${101 + i}`);
    assert.equal(t.batch, 19);
    assert.equal(t.status, 'HOLD');
    assert.equal(t.riskClass, 'low');
    assert.equal(t.family, 'mathplus');
    assert.ok(t.title.endsWith(' | LIVDAR') && t.title.length <= 70, t.slug);
    assert.ok(t.description.length >= 70 && t.description.length <= 170, t.slug);
  });
});

// ---- 1. Factorial: OEIS A000142 (n!) and A006882 (n!!); 1000! has 2568 digits ----

test('factorial: exact values, digits, trailing zeros, double factorial', () => {
  assert.equal(mplGroup('3628800'), '3 628 800');
  assert.equal(mplGroup('3840'), '3840');
  assert.equal(mplSciBig('3628800'), '3.6288 x 10^6');
  assert.equal(mplSciBig('99999999999'), '1 x 10^11'); // rounds up to the next power
  const ten = mplFactorial({ n: 10 }).values;
  assert.equal(ten.value, '3 628 800');
  assert.equal(ten.digits, 7);
  assert.equal(ten.trailingZeros, 2);
  assert.equal(ten.double, '3840'); // 10 x 8 x 6 x 4 x 2
  assert.equal(ten.stirling, '3.598696 x 10^6'); // √(20π) (10/e)^10 = 3 598 695.62
  near(ten.stirlingError, 0.8296, 1e-4);
  assert.equal(mplFactorial({ n: 9 }).values.double, '945');
  assert.equal(mplFactorial({ n: 20 }).values.value, '2 432 902 008 176 640 000');
  const zero = mplFactorial({ n: 0 }).values;
  assert.equal(zero.value, '1');
  assert.equal(zero.double, '1');
  assert.equal(zero.stirling, null);
  const hundred = mplFactorial({ n: 100 }).values;
  assert.equal(hundred.digits, 158);
  assert.equal(hundred.trailingZeros, 24);
  assert.equal(hundred.sci, '9.332621544 x 10^157');
  const big = mplFactorial({ n: 1000 }).values;
  assert.equal(big.digits, 2568);
  assert.equal(big.trailingZeros, 249);
  assert.equal(big.sci, '4.023872601 x 10^2567');
  assert.equal(big.rows.length, 10);
  assert.deepEqual(code(mplFactorial, { n: 1001 }), ['above_max', 'n']);
  assert.deepEqual(code(mplFactorial, { n: 2.5 }), ['not_an_integer', 'n']);
  assert.deepEqual(code(mplFactorial, { n: -1 }), ['below_min', 'n']);
});

// ---- 2. Day of the week: JD 2451545 is 2000 January 1 (Meeus, ch. 7); ISO 8601 ----

test('day of the week: Zeller, Julian Day Number and ISO week dates', () => {
  assert.equal(mplJdn(2000, 1, 1), 2451545);
  assert.equal(mplJdn(1858, 11, 17), 2400001); // the Modified Julian Date epoch, MJD 0 = JD 2400000.5
  assert.equal(mplZeller(2026, 12, 25).iso, 5);
  const cases = { '1969-07-20': 'sunday', '2000-01-01': 'saturday', '2024-02-29': 'thursday', '1583-01-01': 'saturday', '2026-12-25': 'friday', '1776-07-04': 'thursday', '9999-12-31': 'friday' };
  for (const [d, w] of Object.entries(cases)) assert.equal(mplWeekday({ date: d }).values.weekday, w, d);
  // ISO 8601 week dates: 2005-01-01 is 2004-W53-6 and 2008-12-29 is 2009-W01-1.
  assert.equal(mplWeekday({ date: '2005-01-01' }).values.isoWeekDate, '2004-W53-6');
  assert.equal(mplWeekday({ date: '2008-12-29' }).values.isoWeekDate, '2009-W01-1');
  const xmas = mplWeekday({ date: '2026-12-25' }).values;
  assert.equal(xmas.working, 'h = (25 + 33 + 26 + 6 + 5 + 100) mod 7 = 195 mod 7 = 6, so Friday');
  assert.equal(xmas.dayOfYear, 359);
  assert.equal(xmas.nth, 4);
  assert.equal(xmas.inMonth, 4);
  assert.equal(xmas.rows[0].date, '2027-12-25');
  assert.equal(xmas.rows[0].weekday, 'saturday');
  // 29 February: the later years are leap years only.
  assert.deepEqual(mplWeekday({ date: '2024-02-29' }).values.rows.slice(0, 2).map((r) => r.date), ['2028-02-29', '2032-02-29']);
  assert.equal(mplWeekday({ date: '2026-12-01' }).values.inMonth, 5); // Tuesdays 1, 8, 15, 22, 29
  assert.deepEqual(code(mplWeekday, { date: '1582-12-31' }), ['below_min', 'date']);
  assert.deepEqual(code(mplWeekday, { date: '2026-02-30' }), ['invalid_date', 'date']);
});

// ---- 3. Percent difference -------------------------------------------------------------

test('percent difference: over the mean, with percent change both ways', () => {
  const v = mplPercentDifference({ a: 10, b: 15 }).values;
  assert.equal(v.pd, 40);
  assert.equal(v.changeAB, 50);
  assert.equal(v.changeBA, -33.3333);
  assert.deepEqual(v.mean, { n: 12.5 });
  assert.equal(mplPercentDifference({ a: 100, b: 200 }).values.pd, 66.6667);
  near(mplPercentDifference({ a: 9.81, b: 9.63 }).values.pd, 1.8519, 1e-4);
  const z = mplPercentDifference({ a: 0, b: 5 }).values;
  assert.equal(z.pd, 200);
  assert.equal(z.changeAB, null);
  assert.deepEqual(code(mplPercentDifference, { a: 0, b: 0 }), ['division_by_zero', 'b']);
  assert.deepEqual(code(mplPercentDifference, { a: -1, b: 5 }), ['below_min', 'a']);
});

// ---- 4. Exponential growth: compound factor tables, 1.05^10 = 1.628895 ----------------

test('exponential growth: discrete and continuous, doubling and half time', () => {
  const d = mplExpGrowth({ model: 'discrete', x0: 1000, rate: 5, t: 10 }).values;
  near(d.value.n, 1628.894627, 1e-6);
  near(d.doubling, 14.2067, 1e-4); // ln 2 / ln 1.05
  near(d.equivalent, 4.879, 1e-4); // ln 1.05 = 0.048790
  assert.equal(d.halving, null);
  assert.equal(d.rows.length, 11);
  const c = mplExpGrowth({ model: 'continuous', x0: 1000, rate: 5, t: 10 }).values;
  near(c.value.n, 1648.721271, 1e-6); // 1000 e^0.5
  near(c.doubling, 13.8629, 1e-4); // ln 2 / 0.05
  near(c.equivalent, 5.1271, 1e-4); // e^0.05 - 1
  const k = mplExpGrowth({ model: 'discrete', x0: 500, rate: -20, t: 6 }).values;
  assert.equal(k.value.n, 131.072); // 500 x 0.8^6
  near(k.halving, 3.1063, 1e-4); // ln 2 / -ln 0.8
  assert.equal(k.doubling, null);
  assert.equal(mplExpGrowth({ model: 'discrete', x0: 100, rate: 100, t: 8 }).values.value.n, 25600);
  assert.equal(mplExpGrowth({ model: 'discrete', x0: 100, rate: 0, t: 8 }).values.doubling, null);
  assert.deepEqual(mplExpGrowth({ model: 'discrete', x0: 10, rate: 5, t: 2.5 }).values.rows.map((r) => r.t), [0, 1, 2, 2.5]);
  assert.deepEqual(code(mplExpGrowth, { model: 'discrete', x0: 1e12, rate: 1000, t: 1000 }), ['above_max', 't']);
  assert.deepEqual(code(mplExpGrowth, { model: 'discrete', x0: 0, rate: 5, t: 1 }), ['below_min', 'x0']);
});

// ---- 5. Pyramid: 3-4-5 right triangle in the face ----------------------------------------

test('pyramid: square and rectangular bases', () => {
  const s = mplPyramid({ base: 'square', a: 6, b: 99, h: 4, unit: 'cm' }).values;
  assert.deepEqual(s.volume, { n: 48, u: 'cm³' });
  assert.deepEqual(s.slantA, { n: 5, u: 'cm' });
  assert.deepEqual(s.lateral, { n: 60, u: 'cm²' });
  assert.deepEqual(s.total, { n: 96, u: 'cm²' });
  assert.equal(s.edge.n, 5.830952); // √34
  assert.equal(s.angleA.n, 53.1301); // atan(4/3)
  assert.equal(s.slantB, null);
  assert.equal(s.litres.n, 0.048);
  const r = mplPyramid({ base: 'rectangle', a: 8, b: 6, h: 4, unit: 'm' }).values;
  assert.equal(r.volume.n, 64);
  assert.equal(r.slantA.n, 5);
  assert.equal(r.slantB.n, 5.656854); // √32
  assert.equal(r.lateral.n, 73.941125); // 40 + 24√2
  assert.equal(r.total.n, 121.941125);
  assert.equal(r.edge.n, 6.403124); // √41
  assert.equal(r.litres.n, 64000);
  const tent = mplPyramid({ base: 'square', a: 2, h: 1.5, unit: 'm' }).values;
  assert.equal(tent.volume.n, 2);
  assert.equal(tent.lateral.n, 7.211103); // 2 x 2 x √3.25
  assert.deepEqual(code(mplPyramid, { base: 'rectangle', a: 2, h: 1, unit: 'm' }), ['required', 'b']);
});

// ---- 6. Surface area ---------------------------------------------------------------

test('surface area: six solids', () => {
  const sa = (shape, o) => mplSurfaceArea({ shape, unit: 'cm', ...o }).values;
  assert.equal(sa('sphere', { a: 5 }).total.n, 314.159265); // 100π
  assert.equal(sa('sphere', { a: 5 }).lateral, null);
  assert.equal(sa('cube', { a: 2 }).total.n, 24);
  assert.equal(sa('cuboid', { a: 2, b: 3, c: 4 }).total.n, 52);
  assert.equal(sa('cuboid', { a: 2, b: 3, c: 4 }).lateral.n, 40);
  assert.equal(sa('cylinder', { a: 3, h: 5 }).total.n, 150.796447); // 48π
  assert.equal(sa('cylinder', { a: 3, h: 5 }).lateral.n, 94.24778); // 30π
  assert.equal(sa('cone', { a: 3, h: 4 }).total.n, 75.398224); // 24π
  assert.equal(sa('cone', { a: 3, h: 4 }).lateral.n, 47.12389); // 15π
  assert.equal(sa('pyramid', { a: 6, h: 4 }).total.n, 96);
  // A 2 x 3 x 4 ft box: 52 ft² = 52 x 0.09290304 m².
  const box = mplSurfaceArea({ shape: 'cuboid', unit: 'ft', a: 2, b: 3, c: 4 }).values;
  near(box.m2.n, 4.83095808, 1e-8);
  near(box.ft2.n, 52, 1e-6);
  assert.deepEqual(code(mplSurfaceArea, { shape: 'cylinder', unit: 'cm', a: 3 }), ['required', 'h']);
});

// ---- 7. Angles: ISO 80000-3, 1 rad = 180/π ° = 57.295 779 51° ----------------------------

test('angle converter: units, π fractions and DMS', () => {
  const v = mplAngle({ from: 'deg', value: 45, to: 'rad' }).values;
  near(v.result.n, Math.PI / 4, 1e-11);
  assert.equal(v.piText, 'π/4 rad');
  assert.equal(v.gradians.n, 50);
  assert.equal(v.turns.n, 0.125);
  assert.equal(v.arcmin.n, 2700);
  assert.equal(v.arcsec.n, 162000);
  const rad = mplAngle({ from: 'rad', value: 1, to: 'deg' }).values;
  assert.equal(rad.result.n, 57.2957795131);
  assert.equal(rad.dms, '57° 17′ 44.81″');
  assert.equal(rad.mrad.n, 1000);
  const dms = mplAngle({ from: 'dms', d: 12, m: 30, s: 36, to: 'deg' }).values;
  assert.equal(dms.result.n, 12.51);
  assert.equal(mplAngle({ from: 'dms', d: -12, m: 30, s: 36, to: 'deg' }).values.result.n, -12.51);
  assert.equal(mplAngle({ from: 'pirad', value: 1.5, to: 'deg' }).values.result.n, 270);
  assert.equal(mplAngle({ from: 'grad', value: 100, to: 'turn' }).values.result.n, 0.25);
  assert.equal(mplAngle({ from: 'deg', value: -30, to: 'deg' }).values.normalized.n, 330);
  assert.equal(mplAngle({ from: 'arcsec', value: 3600, to: 'arcmin' }).values.result.n, 60);
  assert.equal(mplPiText(270), '3π/2');
  assert.equal(mplPiText(-30), '-π/6');
  assert.equal(mplPiText(180), 'π');
  assert.equal(mplDms(359.999999), '360° 0′ 0″'); // the seconds round up and carry
  assert.deepEqual(code(mplAngle, { from: 'dms', d: 1, m: 60, s: 0 }), ['above_max', 'm']);
});

// ---- 8. Circle sector --------------------------------------------------------------

test('circle sector: area, arc, chord, segment', () => {
  const v = mplSector({ r: 10, angle: 60, angleUnit: 'deg', unit: 'cm' }).values;
  assert.equal(v.area.n, 52.359878); // 50π/3
  assert.equal(v.arc.n, 10.471976); // 10π/3
  assert.equal(v.chord.n, 10); // an equilateral triangle
  assert.equal(v.segment.n, 9.058607); // 50(π/3 - √3/2)
  assert.equal(v.sagitta.n, 1.339746); // 10(1 - √3/2)
  assert.equal(v.perimeter.n, 30.471976);
  assert.equal(v.share, 16.6667);
  const r = mplSector({ r: 5, angle: 1.2, angleUnit: 'rad', unit: 'm' }).values;
  assert.equal(r.area.n, 15);
  assert.equal(r.arc.n, 6);
  assert.equal(r.chord.n, 5.646425); // 10 sin 0.6
  const full = mplSector({ r: 1, angle: 360, angleUnit: 'deg', unit: 'm' }).values;
  near(full.area.n, Math.PI, 1e-6);
  assert.equal(full.chord.n, 0);
  near(full.segment.n, Math.PI, 1e-6);
  assert.deepEqual(code(mplSector, { r: 1, angle: 7, angleUnit: 'rad', unit: 'm' }), ['above_max', 'angle']);
});

// ---- 9. Sequences ------------------------------------------------------------------

test('sequences: arithmetic and geometric terms and sums', () => {
  const a = mplSequence({ kind: 'arithmetic', a1: 3, d: 4, n: 10 }).values;
  assert.equal(a.term.n, 39);
  assert.equal(a.sum.n, 210);
  assert.equal(a.formula, 'a10 = 3 + (10 - 1) x 4 = 39');
  assert.equal(a.infinite, null);
  // 1 + 2 + ... + 100 = 5050 (Gauss).
  assert.equal(mplSequence({ kind: 'arithmetic', a1: 1, d: 1, n: 100 }).values.sum.n, 5050);
  const g = mplSequence({ kind: 'geometric', a1: 2, r: 3, n: 6 }).values;
  assert.equal(g.term.n, 486);
  assert.equal(g.sum.n, 728);
  const h = mplSequence({ kind: 'geometric', a1: 1, r: 0.5, n: 10 }).values;
  assert.equal(h.term.n, 0.001953125);
  assert.equal(h.sum.n, 1.998046875);
  assert.equal(h.infinite.n, 2);
  assert.equal(mplSequence({ kind: 'geometric', a1: 5, r: 1, n: 4 }).values.sum.n, 20);
  assert.equal(mplSequence({ kind: 'geometric', a1: 1, r: -1, n: 5 }).values.sum.n, 1);
  const long = mplSequence({ kind: 'arithmetic', a1: 1, d: 2, n: 50 }).values;
  assert.equal(long.rows.length, 21);
  assert.deepEqual(long.rows[20], { k: 50, term: { n: 99 }, sum: { n: 2500 } });
  assert.deepEqual(code(mplSequence, { kind: 'geometric', a1: 1, r: 1000, n: 200 }), ['above_max', 'n']);
});

// ---- 10. p-values: NIST e-Handbook tables; t with 1 df is the Cauchy distribution ----------

test('p-value: z and t, all tails, critical values', () => {
  const z = mplPValue({ dist: 'z', stat: 1.96, tail: 'two' }).values;
  near(z.p.n, 0.049996, 1e-6); // Φ(1.96) = 0.97500
  assert.equal(z.critical.n, 1.959964);
  assert.equal(z.verdict, 'reject');
  near(mplPValue({ dist: 'z', stat: 1.644854, tail: 'right' }).values.p.n, 0.05, 1e-6);
  near(mplPValue({ dist: 'z', stat: -1.644854, tail: 'left' }).values.p.n, 0.05, 1e-6);
  // t, 10 df: the two sided 5% critical value 2.228 (e-Handbook 1.3.6.7.2).
  const t = mplPValue({ dist: 't', stat: 2.228139, df: 10, tail: 'two' }).values;
  near(t.p.n, 0.05, 1e-6);
  assert.equal(t.critical.n, 2.228139);
  near(mplPValue({ dist: 't', stat: 2.5, df: 10, tail: 'two' }).values.p.n, 0.031447, 1e-6);
  // 1 df: P(T > 1) = 1/2 - atan(1)/π = 0.25. 2 df: P(T > 2) = 1/2 - 1/√6.
  near(mplPValue({ dist: 't', stat: 1, df: 1, tail: 'right' }).values.p.n, 0.25, 1e-9);
  near(mplPValue({ dist: 't', stat: 2, df: 2, tail: 'right' }).values.p.n, 0.5 - 1 / Math.sqrt(6), 1e-6);
  const left = mplPValue({ dist: 't', stat: -1.5, df: 20, tail: 'left' }).values;
  near(left.p.n + left.right.n, 1, 1e-6);
  assert.equal(left.critical.n, -1.724718); // t(0.95, 20) = 1.725
  // A huge df behaves like z.
  near(mplPValue({ dist: 't', stat: 2, df: 1e7, tail: 'two' }).values.p.n, mplPValue({ dist: 'z', stat: 2, tail: 'two' }).values.p.n, 1e-6);
  const tiny = mplPValue({ dist: 'z', stat: 6, tail: 'right' }).values;
  assert.equal(tiny.pSci, '9.866 x 10^-10');
  assert.deepEqual(code(mplPValue, { dist: 't', stat: 1, df: 0, tail: 'two' }), ['below_min', 'df']);
});

// ---- 11. Percentiles: Excel PERCENTILE.INC and .EXC, nearest rank ----------------------------

test('percentiles: three methods and the percentile rank', () => {
  const xs = [15, 20, 35, 40, 50];
  // INC: 1 + 4 x 0.4 = 2.6 -> 20 + 0.6 x 15 = 29. EXC: 6 x 0.4 = 2.4 -> 26. Nearest: ⌈2⌉ = 2 -> 20.
  assert.equal(mplQuantile(xs, 0.4, 'inc').value, 29);
  near(mplQuantile(xs, 0.4, 'exc').value, 26, 1e-9);
  assert.equal(mplQuantile(xs, 0.4, 'nearest').value, 20);
  // Nearest rank, the textbook list: 30th = 20, 50th = 35, 100th = 50.
  assert.equal(mplQuantile(xs, 0.3, 'nearest').value, 20);
  assert.equal(mplQuantile(xs, 0.5, 'nearest').value, 35);
  assert.equal(mplQuantile(xs, 1, 'nearest').value, 50);
  assert.equal(mplQuantile(xs, 0, 'inc').value, 15);
  assert.equal(mplQuantile(xs, 0.1, 'exc').clamped, true); // (n + 1)p = 0.6 < 1
  assert.equal(mplPercentRank(xs, 35, 'inc'), 50);
  assert.equal(mplPercentRank(xs, 29, 'inc'), 40); // the inverse of the value above
  near(mplPercentRank(xs, 26, 'exc'), 40, 1e-9);
  assert.equal(mplPercentRank(xs, 35, 'nearest'), 60);
  assert.equal(mplPercentRank(xs, 10, 'inc'), 0);
  assert.equal(mplPercentRank(xs, 60, 'exc'), 100);
  const v = mplPercentile({ numbers: '50 40 35 20 15', mode: 'value', p: 90, method: 'inc' }).values;
  assert.equal(v.answer.n, 46);
  assert.equal(v.sorted, '15, 20, 35, 40, 50');
  const r = mplPercentile({ numbers: '15, 20, 35, 40, 50', mode: 'rank', x: 35, method: 'inc' }).values;
  assert.deepEqual(r.answer, { n: 50, u: '%' });
  assert.equal(r.shareBelow, 40);
  assert.equal(r.shareAtOrBelow, 60);
  assert.deepEqual(code(mplPercentile, { numbers: '5', mode: 'value', p: 50, method: 'inc' }), ['too_few_items', 'numbers']);
});

// ---- 12. Quartiles: the textbook set 6, 7, 15, 36, 39, 40, 41, 42, 43, 47, 49 ------------------

test('quartiles: four methods, IQR and fences', () => {
  const data = '6, 7, 15, 36, 39, 40, 41, 42, 43, 47, 49';
  const q = (method) => mplQuartiles({ numbers: data, method }).values;
  assert.deepEqual([q('inc').q1.n, q('inc').q2.n, q('inc').q3.n], [25.5, 40, 42.5]);
  assert.deepEqual([q('exc').q1.n, q('exc').q2.n, q('exc').q3.n], [15, 40, 43]);
  assert.deepEqual([q('halves').q1.n, q('halves').q3.n], [15, 43]);
  assert.deepEqual([q('tukey').q1.n, q('tukey').q3.n], [25.5, 42.5]);
  assert.equal(q('inc').iqr.n, 17);
  assert.equal(q('inc').lowerFence.n, 0);
  assert.equal(q('inc').upperFence.n, 68);
  assert.equal(q('inc').outlierCount, 0);
  assert.equal(q('inc').summary, 'Q1 25.5; Q2 40; Q3 42.5');
  assert.equal(q('inc').rows.length, 4);
  // Excel QUARTILE.INC of 1..6 and 50: 2.5, 4, 5.5; 50 lies beyond 5.5 + 3 x 3.
  const o = mplQuartiles({ numbers: '1, 2, 3, 4, 5, 6, 50', method: 'inc' }).values;
  assert.deepEqual([o.q1.n, o.q3.n, o.upperFence.n], [2.5, 5.5, 10]);
  assert.equal(o.outliers, '50');
  assert.equal(o.farOut, '50');
  const e = mplQuartiles({ numbers: '2, 4, 4, 5, 7, 9, 10, 12', method: 'halves' }).values;
  assert.deepEqual([e.q1.n, e.q2.n, e.q3.n], [4, 6, 9.5]);
  assert.equal(mplQuartiles({ numbers: '2, 4, 4, 5, 7, 9, 10, 12', method: 'inc' }).values.q3.n, 9.25);
});

// ---- 13. Ellipse: DLMF §19.9; a = 5, b = 3 has perimeter 25.526 998 86 ----------------------

test('ellipse: area, perimeters, eccentricity and foci', () => {
  near(mplEllipticE(0), Math.PI / 2, 1e-15);
  near(mplEllipticE(Math.SQRT1_2), 1.3506438810476755, 1e-14); // E(1/√2), DLMF 19.6
  const v = mplEllipse({ a: 5, b: 3, unit: 'cm' }).values;
  assert.equal(v.area.n, 47.12389); // 15π
  assert.equal(v.exact.n, 25.526999);
  assert.equal(v.perimeter.n, 25.526999);
  assert.equal(v.eccentricity.n, 0.8);
  assert.equal(v.c.n, 4);
  assert.equal(v.foci, '(-4, 0) and (4, 0)');
  assert.equal(v.latus.n, 3.6);
  // The exact perimeter against a direct numerical integral of the arc length.
  const a = 6, b = 2, N = 20000;
  let s = 0;
  for (let i = 0; i <= N; i += 1) {
    const t = (i / N) * (Math.PI / 2);
    const w = i === 0 || i === N ? 1 : i % 2 ? 4 : 2;
    s += w * Math.sqrt((a * Math.sin(t)) ** 2 + (b * Math.cos(t)) ** 2);
  }
  const integral = 4 * s * (Math.PI / 2) / (3 * N);
  const flat = mplEllipse({ a: 2, b: 6, unit: 'in' }).values; // the order does not matter
  near(flat.exact.n, integral, 1e-6);
  near(flat.perimeter.n, integral, 1e-5);
  const circle = mplEllipse({ a: 10, b: 10, unit: 'cm' }).values;
  near(circle.exact.n, 20 * Math.PI, 1e-6);
  assert.equal(circle.eccentricity.n, 0);
});

// ---- 14. Expected value ----------------------------------------------------------------

test('expected value: a fair die, a raffle, scaled probabilities', () => {
  const die = mplExpectedValue({ outcomes: '1, 2, 3, 4, 5, 6', probs: '1/6, 1/6, 1/6, 1/6, 1/6, 1/6' }).values;
  assert.equal(die.ev.n, 3.5);
  near(die.variance.n, 35 / 12, 1e-8);
  near(die.sd.n, Math.sqrt(35 / 12), 1e-8);
  assert.equal(die.check, 'ok');
  assert.equal(die.sumP.n, 1);
  const raffle = mplExpectedValue({ outcomes: '-2, 98', probs: '0.99, 0.01' }).values;
  assert.equal(raffle.ev.n, -1);
  assert.equal(raffle.variance.n, 99);
  assert.equal(raffle.ex2.n, 100);
  const pct = mplExpectedValue({ outcomes: '0, 10, 50', probs: '70%, 25%, 5%' }).values;
  assert.equal(pct.ev.n, 5);
  assert.equal(pct.variance.n, 125);
  const scaled = mplExpectedValue({ outcomes: '0, 10, 50', probs: '0.5, 0.2, 0.2' });
  assert.equal(scaled.values.check, 'scaled');
  assert.equal(scaled.values.sumP.n, 0.9);
  near(scaled.values.ev.n, 12 / 0.9, 1e-8);
  assert.equal(scaled.assumptions.length, 2);
  // Decimal commas with semicolons.
  assert.equal(mplExpectedValue({ outcomes: '1,5; 2,5', probs: '0,5; 0,5' }).values.ev.n, 2);
  assert.deepEqual(code(mplExpectedValue, { outcomes: '1, 2, 3', probs: '0.5, 0.5' }), ['too_few_items', 'probs']);
  assert.deepEqual(code(mplExpectedValue, { outcomes: '1, 2', probs: '0, 0' }), ['division_by_zero', 'probs']);
  assert.deepEqual(code(mplExpectedValue, { outcomes: '1, 2', probs: '0.5, 1.5' }), ['above_max', 'probs']);
});

// ---- 15. Vectors -------------------------------------------------------------------

test('vectors: dot and cross products, angles, projections', () => {
  const v = mplVector({ dim: '3', ax: 1, ay: 2, az: 3, bx: 4, by: 5, bz: 6 }).values;
  assert.equal(v.dot.n, 32);
  assert.equal(v.magA.n, 3.74165739); // √14
  assert.equal(v.magB.n, 8.77496439); // √77
  assert.equal(v.cross, '(-3, 6, -3)');
  assert.equal(v.crossMag.n, 7.34846923); // √54
  assert.equal(v.angle.n, 12.933154); // arccos(32 / √1078)
  assert.equal(v.sum, '(5, 7, 9)');
  assert.equal(v.unitA, '(0.267261, 0.534522, 0.801784)');
  near(v.projection.n, 32 / Math.sqrt(77), 1e-8);
  assert.equal(v.relation, 'general');
  const p = mplVector({ dim: '2', ax: 3, ay: 4, bx: 4, by: -3 }).values;
  assert.equal(p.dot.n, 0);
  assert.equal(p.angle.n, 90);
  assert.equal(p.cross, '(0, 0, -25)');
  assert.equal(p.relation, 'perpendicular');
  assert.equal(mplVector({ dim: '3', ax: 1, ay: 2, az: 3, bx: 2, by: 4, bz: 6 }).values.relation, 'parallel');
  const opp = mplVector({ dim: '2', ax: 1, ay: 1, bx: -2, by: -2 }).values;
  assert.equal(opp.relation, 'opposite');
  assert.equal(opp.angle.n, 180);
  const zero = mplVector({ dim: '2', ax: 0, ay: 0, bx: 1, by: 2 }).values;
  assert.equal(zero.angle, null);
  assert.equal(zero.unitA, null);
  assert.equal(zero.relation, 'zero');
  assert.equal(mplVector({ dim: '3', ax: 2, ay: 0, az: 0, bx: 0, by: 3, bz: 0 }).values.cross, '(0, 0, 6)');
});

// ---- The worked examples on the pages ------------------------------------------------------

test('family mathplus: the figures in each answer come from the engine', () => {
  assert.equal(runEx('factorial-calculator', 'ten').value, '3 628 800');
  assert.equal(runEx('factorial-calculator', 'hundred').trailingZeros, 24);
  assert.equal(runEx('day-of-the-week-calculator', 'moon').weekday, 'sunday');
  assert.equal(runEx('day-of-the-week-calculator', 'y2k').weekday, 'saturday');
  assert.equal(runEx('percent-difference-calculator', 'ten-fifteen').changeBA, -33.3333);
  assert.equal(runEx('exponential-growth-calculator', 'decay').value.n, 131.072);
  assert.equal(runEx('pyramid-calculator', 'square').total.n, 96);
  assert.equal(runEx('surface-area-calculator', 'box').total.n, 52);
  assert.equal(runEx('angle-converter', 'one-radian').dms, '57° 17′ 44.81″');
  assert.equal(runEx('angle-converter', 'dms').result.n, 12.51);
  assert.equal(runEx('circle-sector-calculator', 'sixty').segment.n, 9.058607);
  assert.equal(runEx('arithmetic-sequence-calculator', 'geometric').sum.n, 728);
  near(runEx('p-value-calculator', 't-10').p.n, 0.0314, 1e-4);
  assert.equal(runEx('percentile-calculator', 'exc').answer.n, 26);
  assert.equal(runEx('quartile-calculator', 'eleven').iqr.n, 17);
  assert.equal(runEx('ellipse-calculator', 'five-three').c.n, 4);
  assert.equal(runEx('expected-value-calculator', 'raffle').ev.n, -1);
  assert.equal(runEx('vector-calculator', 'three-d').cross, '(-3, 6, -3)');
});
