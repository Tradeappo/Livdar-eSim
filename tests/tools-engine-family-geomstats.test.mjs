// Family geomstats: exact values of the engine functions, checked by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  gsParseNumbers, gsErf, gsErfc, gsNormalCdf, gsNormalInv,
  gsMeanMedianMode, gsStandardDeviation, gsZScore, gsAverages, gsSlope, gsMidpoint,
  gsRightTriangle, gsTriangle, gsCircle, gsSphere, gsCylinder, gsCone, gsTrapezoid, gsParallelogram,
} from '../lib/tools-engine/families/geomstats/engines.js';

const code = (fn, input) => {
  try { fn(input); } catch (e) { return `${e.code} ${e.field}`; }
  return 'no error';
};
const near = (a, b, tol = 1e-12) => assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`);
const n = (v) => v.n;

test('number lists: separators, decimal commas and bad input', () => {
  assert.deepEqual(gsParseNumbers('1, 2  3\n4', 'numbers'), [1, 2, 3, 4]);
  assert.deepEqual(gsParseNumbers('1,5; 2,25; -3', 'numbers'), [1.5, 2.25, -3]);
  assert.deepEqual(gsParseNumbers('-1.5e2, .5, +7', 'numbers'), [-150, 0.5, 7]);
  assert.equal(code(gsMeanMedianMode, { numbers: '' }), 'required numbers');
  assert.equal(code(gsMeanMedianMode, { numbers: '1, two, 3' }), 'not_a_number numbers');
  assert.equal(code(gsMeanMedianMode, { numbers: '1, 2e13' }), 'above_max numbers');
  assert.equal(code(gsMeanMedianMode, { numbers: '-2e13' }), 'below_min numbers');
  assert.equal(code(gsMeanMedianMode, { numbers: Array.from({ length: 501 }, () => '1').join(' ') }), 'too_many_items numbers');
  assert.equal(code(gsStandardDeviation, { numbers: '5' }), 'too_few_items numbers');
});

test('mean, median and mode', () => {
  const r = gsMeanMedianMode({ numbers: '3, 7, 7, 2, 9, 4, 7, 10' }).values;
  // sum 49 / 8 = 6.125; sorted 2 3 4 7 7 7 9 10, median (7 + 7) / 2
  assert.equal(n(r.mean), 6.125);
  assert.equal(n(r.median), 7);
  assert.equal(r.mode, '7');
  assert.equal(r.modeKind, 'single');
  assert.equal(r.modeCount, 3);
  assert.equal(n(r.range), 8);
  assert.equal(n(r.sum), 49);
  assert.equal(r.count, 8);
  assert.equal(r.sorted, '2, 3, 4, 7, 7, 7, 9, 10');
  assert.deepEqual(r.rows.map((x) => [n(x.value), x.count, x.share, x.isMode]), [[2, 1, 12.5, 'no'], [3, 1, 12.5, 'no'], [4, 1, 12.5, 'no'], [7, 3, 37.5, 'yes'], [9, 1, 12.5, 'no'], [10, 1, 12.5, 'no']]);
  const none = gsMeanMedianMode({ numbers: '12, 15, 11, 18, 20' }).values;
  assert.equal(n(none.median), 15);
  assert.equal(n(none.mean), 15.2);
  assert.equal(none.mode, null);
  assert.equal(none.modeKind, 'none');
  assert.equal(none.modeCount, null);
  const two = gsMeanMedianMode({ numbers: '1; 2,5; 2,5; 4; 4; 6' });
  assert.equal(two.values.mode, '2.5, 4');
  assert.equal(two.values.modeKind, 'multi');
  assert.equal(n(two.values.median), 3.25);
  assert.equal(n(two.values.mean), 3.333333);
  assert.equal(two.assumptions.length, 2);
  const many = gsMeanMedianMode({ numbers: Array.from({ length: 51 }, (_, i) => String(i)).join(',') }).values;
  assert.equal(many.sorted, null, 'long lists are not repeated in a stat');
  assert.equal(n(many.median), 25);
});

test('standard deviation: sample and population', () => {
  const r = gsStandardDeviation({ numbers: '2, 4, 4, 4, 5, 5, 7, 9' }).values;
  // mean 5, SS = 9 + 1 + 1 + 1 + 0 + 0 + 4 + 16 = 32
  assert.equal(n(r.mean), 5);
  assert.equal(n(r.ss), 32);
  assert.equal(n(r.popVar), 4);
  assert.equal(n(r.popSd), 2);
  assert.equal(n(r.sampleVar), 4.571429); // 32 / 7
  assert.equal(n(r.sampleSd), 2.13809); // √4.571428...
  assert.equal(n(r.sd), 2.13809, 'sample by default');
  assert.equal(n(r.se), 0.755929); // 2.13809 / √8
  assert.equal(r.cv, 42.76);
  assert.deepEqual(r.rows.map((x) => n(x.dev)), [-3, -1, -1, -1, 0, 0, 2, 4]);
  assert.deepEqual(r.rows.map((x) => n(x.sq)), [9, 1, 1, 1, 0, 0, 4, 16]);
  const p = gsStandardDeviation({ numbers: '2, 4, 4, 4, 5, 5, 7, 9', kind: 'population' }).values;
  assert.equal(n(p.sd), 2);
  const z = gsStandardDeviation({ numbers: '-1, 1' }).values;
  assert.equal(n(z.mean), 0);
  assert.equal(z.cv, null, 'no coefficient of variation around a zero mean');
  assert.equal(n(z.sampleSd), 1.414214);
  assert.equal(code(gsStandardDeviation, { numbers: '1, 2', kind: 'both' }), 'invalid_option kind');
});

test('normal distribution: erf, CDF and inverse against reference values', () => {
  near(gsErf(0), 0);
  near(gsErf(0.5), 0.5204998778130465, 1e-15);
  near(gsErf(1), 0.8427007929497149, 1e-15);
  near(gsErf(-1), -0.8427007929497149, 1e-15);
  near(gsErfc(3), 2.209049699858544e-5, 1e-19);
  near(gsErfc(2.9999999) - gsErfc(3.0000001), 2 * 2 / Math.sqrt(Math.PI) * Math.exp(-9) * 1e-7, 2e-15); // no jump where the method changes
  near(gsNormalCdf(1.96), 0.9750021048517795, 1e-15);
  near(gsNormalCdf(1), 0.8413447460685429, 1e-15);
  near(gsNormalCdf(-1), 0.15865525393145707, 1e-15);
  near(gsNormalCdf(2), 0.9772498680518208, 1e-15);
  near(gsNormalCdf(3), 0.9986501019683699, 1e-15);
  near(gsNormalCdf(0), 0.5, 1e-16);
  near(gsNormalCdf(-5) / 2.866515718791939e-7, 1, 1e-12);
  near(gsNormalInv(0.95), 1.6448536269514722, 1e-12);
  near(gsNormalInv(0.975), 1.959963984540054, 1e-12);
  near(gsNormalInv(0.99), 2.3263478740408408, 1e-12);
  near(gsNormalInv(0.5), 0, 1e-12);
  near(gsNormalInv(0.001), -3.090232306167813, 1e-12);
});

test('z-score: from a value and from a percentile', () => {
  const r = gsZScore({ mode: 'value', x: 130, mean: 100, sd: 15 }).values;
  assert.equal(n(r.z), 2);
  assert.equal(r.below, 97.72); // Φ(2) = 0.97725, rounded once to the 2 decimals shown
  assert.equal(r.above, 2.28);
  assert.equal(r.between, 95.45);
  assert.equal(n(r.pOne), 0.02275);
  assert.equal(n(r.pTwo), 0.0455);
  assert.deepEqual(r.rows.map((x) => n(x.z)), [-2.3263, -1.6449, -1.2816, -0.6745, 0, 0.6745, 1.2816, 1.6449, 1.96, 2.3263]);
  const z196 = gsZScore({ x: 1.96, mean: 0, sd: 1 }).values;
  assert.equal(z196.below, 97.5);
  assert.equal(n(z196.pTwo), 0.049996);
  const low = gsZScore({ x: 85, mean: 100, sd: 15 }).values;
  assert.equal(n(low.z), -1);
  assert.equal(low.below, 15.87);
  assert.equal(n(low.pOne), 0.158655);
  const p = gsZScore({ mode: 'percentile', mean: 500, sd: 100, pct: 90 }).values;
  assert.equal(n(p.z), 1.2816);
  assert.equal(n(p.value), 628.1552); // 500 + 1.2815516 x 100
  assert.equal(p.below, 90);
  assert.equal(code(gsZScore, { x: 1, mean: 0, sd: 0 }), 'below_min sd');
  assert.equal(code(gsZScore, { mode: 'percentile', mean: 0, sd: 1, pct: 100 }), 'above_max pct');
  assert.equal(code(gsZScore, { mode: 'other', mean: 0, sd: 1 }), 'invalid_option mode');
});

test('averages: arithmetic, weighted, geometric, harmonic, quadratic', () => {
  const r = gsAverages({ numbers: '2, 4, 8' }).values;
  assert.equal(n(r.mean), 4.666667);
  assert.equal(n(r.geometric), 4); // ∛64
  assert.equal(n(r.harmonic), 3.428571); // 3 / 0.875
  assert.equal(n(r.quadratic), 5.291503); // √(84 / 3)
  assert.equal(r.weighted, null);
  const w = gsAverages({ numbers: '2, 4, 8', weights: '1, 2, 1' }).values;
  assert.equal(n(w.weighted), 4.5); // (2 + 8 + 8) / 4
  assert.equal(n(w.weightSum), 4);
  assert.deepEqual(w.rows.map((x) => n(x.xw)), [2, 8, 8]);
  const g = gsAverages({ numbers: '1.05, 1.10, 0.97' }).values;
  assert.equal(n(g.geometric), 1.038607); // ∛(1.12035)
  const neg = gsAverages({ numbers: '-2, 4' });
  assert.equal(neg.values.geometric, null);
  assert.equal(neg.values.harmonic, null);
  assert.equal(n(neg.values.mean), 1);
  assert.equal(code(gsAverages, { numbers: '1, 2', weights: '1' }), 'too_few_items weights');
  assert.equal(code(gsAverages, { numbers: '1, 2', weights: '1, 2, 3' }), 'too_many_items weights');
  assert.equal(code(gsAverages, { numbers: '1, 2', weights: '1, -2' }), 'below_min weights');
  assert.equal(code(gsAverages, { numbers: '1, 2', weights: '0, 0' }), 'below_min weights');
});

test('slope: line through two points', () => {
  const r = gsSlope({ x1: 1, y1: 2, x2: 4, y2: 4 }).values;
  assert.equal(r.slope, '0.666667');
  assert.equal(r.fraction, '2/3');
  assert.equal(r.equation, 'y = 0.6667x + 1.3333');
  assert.equal(n(r.intercept), 1.333333);
  assert.equal(n(r.angle), 33.6901);
  assert.equal(r.grade, 66.67);
  assert.equal(n(r.distance), 3.605551); // √13
  assert.equal(r.midpoint, '(2.5, 3)');
  const neg = gsSlope({ x1: -2, y1: 5, x2: 3, y2: -5 }).values;
  assert.equal(neg.slope, '-2');
  assert.equal(neg.fraction, null, 'a whole number needs no fraction');
  assert.equal(neg.equation, 'y = -2x + 1');
  assert.equal(n(neg.angle), -63.4349);
  assert.equal(neg.rows[3].working, '5 - (-2) x (-2)');
  const v = gsSlope({ x1: 3, y1: 1, x2: 3, y2: 6 }).values;
  assert.equal(v.slope, 'vertical');
  assert.equal(v.equation, 'x = 3');
  assert.equal(v.intercept, null);
  assert.equal(v.grade, null);
  assert.equal(n(v.angle), 90);
  assert.equal(gsSlope({ x1: 0, y1: 4, x2: 5, y2: 4 }).values.equation, 'y = 4');
  assert.equal(gsSlope({ x1: 0, y1: 0, x2: 2, y2: -1 }).values.fraction, '-1/2');
  assert.equal(code(gsSlope, { x1: 1, y1: 1, x2: 1, y2: 1 }), 'above_max x2');
  assert.equal(code(gsSlope, { x1: 2e9, y1: 1, x2: 1, y2: 1 }), 'above_max x1');
});

test('midpoint and missing endpoint', () => {
  const r = gsMidpoint({ x1: 2, y1: 3, x2: 8, y2: -1 }).values;
  assert.equal(r.point, '(5, 1)');
  assert.equal(r.z, null);
  assert.equal(n(r.length), 7.211103); // √52
  assert.equal(r.rows[1].working, '(3 + (-1)) / 2');
  const d3 = gsMidpoint({ dims: '3d', x1: 1, y1: 2, z1: 3, x2: 5, y2: 6, z2: 7 }).values;
  assert.equal(d3.point, '(3, 4, 5)');
  assert.equal(n(d3.length), 6.928203); // √48
  const e = gsMidpoint({ mode: 'endpoint', x1: 1, y1: 2, x2: 4, y2: 6 }).values;
  assert.equal(e.point, '(7, 10)');
  assert.equal(n(e.length), 10);
  assert.equal(n(e.half), 5);
  assert.equal(code(gsMidpoint, { dims: '4d', x1: 0, y1: 0, x2: 0, y2: 0 }), 'invalid_option dims');
  assert.equal(code(gsMidpoint, { dims: '3d', x1: 0, y1: 0, x2: 0, y2: 0 }), 'required z1');
});

test('right triangle from every pair of known values', () => {
  const r = gsRightTriangle({ given: 'ab', unit: 'cm', a: 3, b: 4 }).values;
  assert.deepEqual([r.c, r.alpha, r.beta, r.area, r.perimeter, r.height, r.inradius, r.circumradius], [
    { n: 5, u: 'cm' }, { n: 36.8699, u: '°' }, { n: 53.1301, u: '°' }, { n: 6, u: 'cm²' }, { n: 12, u: 'cm' }, { n: 2.4, u: 'cm' }, { n: 1, u: 'cm' }, { n: 2.5, u: 'cm' },
  ]);
  const ca = gsRightTriangle({ given: 'cA', c: 10, angle: 30 }).values;
  assert.equal(n(ca.a), 5);
  assert.equal(n(ca.b), 8.6603);
  assert.equal(n(ca.beta), 60);
  const ac = gsRightTriangle({ given: 'ac', unit: 'm', a: 4.8, c: 5 }).values;
  assert.equal(n(ac.b), 1.4);
  assert.equal(ac.b.u, 'm');
  assert.equal(n(ac.alpha), 73.7398);
  const aA = gsRightTriangle({ given: 'aA', a: 5, angle: 30 }).values;
  assert.equal(n(aA.c), 10);
  assert.equal(n(aA.b), 8.6603);
  const bA = gsRightTriangle({ given: 'bA', b: 4, angle: 45 }).values;
  assert.equal(n(bA.a), 4);
  assert.equal(n(bA.c), 5.6569);
  assert.equal(code(gsRightTriangle, { given: 'ac', a: 5, c: 5 }), 'above_max a');
  assert.equal(code(gsRightTriangle, { given: 'cA', c: 5, angle: 90 }), 'above_max angle');
  assert.equal(code(gsRightTriangle, { given: 'ab', a: 0, b: 4 }), 'below_min a');
  assert.equal(code(gsRightTriangle, { given: 'ab', unit: 'yd', a: 3, b: 4 }), 'invalid_option unit');
});

test('any triangle: SSS, SAS, ASA, AAS and impossible triangles', () => {
  const r = gsTriangle({ given: 'sss', a: 5, b: 6, c: 7 }).values;
  // s = 9, area = √216
  assert.equal(n(r.area), 14.6969);
  assert.equal(n(r.A), 44.4153);
  assert.equal(n(r.B), 57.1217);
  assert.equal(n(r.C), 78.463);
  assert.equal(n(r.perimeter), 18);
  assert.equal(r.bySide, 'scalene');
  assert.equal(r.byAngle, 'acute');
  assert.equal(n(r.inradius), 1.633); // √216 / 9
  assert.equal(n(r.circumradius), 3.5722); // 210 / (4√216)
  const right = gsTriangle({ given: 'sas', a: 3, b: 4, C: 90 }).values;
  assert.equal(n(right.c), 5);
  assert.equal(n(right.area), 6);
  assert.equal(right.byAngle, 'right');
  const sas = gsTriangle({ given: 'sas', unit: 'm', a: 8, b: 11, C: 40 }).values;
  assert.equal(n(sas.area), 28.2827); // 0.5 x 8 x 11 x sin 40°
  assert.equal(n(sas.c), 7.0835); // √(185 - 176 cos 40°)
  const eq = gsTriangle({ given: 'asa', A: 60, B: 60, c: 10 }).values;
  assert.equal(n(eq.a), 10);
  assert.equal(eq.bySide, 'equilateral');
  assert.equal(n(eq.area), 43.3013);
  const aas = gsTriangle({ given: 'aas', A: 30, B: 120, a: 5 }).values;
  assert.equal(n(aas.b), 8.6603); // 5 sin 120 / sin 30
  assert.equal(n(aas.c), 5);
  assert.equal(aas.bySide, 'isosceles');
  assert.equal(aas.byAngle, 'obtuse');
  assert.equal(code(gsTriangle, { given: 'sss', a: 1, b: 2, c: 3 }), 'above_max c');
  assert.equal(code(gsTriangle, { given: 'sss', a: 10, b: 2, c: 3 }), 'above_max a');
  assert.equal(code(gsTriangle, { given: 'asa', A: 100, B: 80, c: 3 }), 'above_max B');
  assert.equal(code(gsTriangle, { given: 'sas', a: 3, b: 4, C: 180 }), 'above_max C');
});

test('circle from radius, diameter, circumference or area', () => {
  const r = gsCircle({ known: 'r', unit: 'cm', value: 10 }).values;
  assert.deepEqual([r.d, r.C, r.A, r.areaOther], [{ n: 20, u: 'cm' }, { n: 62.8319, u: 'cm' }, { n: 314.1593, u: 'cm²' }, { n: 48.6948, u: 'in²' }]);
  assert.deepEqual(r.rows.map((x) => x.what), ['d', 'C', 'A']);
  const c = gsCircle({ known: 'C', unit: 'in', value: 100 }).values;
  assert.equal(n(c.r), 15.9155); // 100 / 2π
  assert.equal(n(c.A), 795.7747);
  assert.deepEqual(c.areaOther, { n: 5134.0202, u: 'cm²' });
  const a = gsCircle({ known: 'A', unit: 'm', value: 50 }).values;
  assert.equal(n(a.r), 3.9894);
  assert.equal(n(gsCircle({ known: 'd', value: 7 }).values.r), 3.5);
  assert.equal(code(gsCircle, { known: 'x', value: 1 }), 'invalid_option known');
  assert.equal(code(gsCircle, { known: 'r', value: 0 }), 'below_min value');
});

test('sphere volume, surface and back from a volume', () => {
  const r = gsSphere({ known: 'r', unit: 'cm', value: 10 }).values;
  assert.equal(n(r.V), 4188.7902);
  assert.equal(n(r.S), 1256.6371);
  assert.deepEqual(r.litres, { n: 4.1888, u: 'L' });
  assert.deepEqual(r.usGal, { n: 1.1066, u: 'US gal' });
  const v = gsSphere({ known: 'V', unit: 'cm', value: 1000 }).values;
  assert.equal(n(v.r), 6.2035);
  assert.equal(n(v.V), 1000);
  const s = gsSphere({ known: 'S', unit: 'm', value: 4 * Math.PI }).values;
  assert.equal(n(s.r), 1);
  assert.deepEqual(s.litres, { n: 4188.7902, u: 'L' });
  const ft = gsSphere({ known: 'd', unit: 'ft', value: 2 }).values;
  assert.equal(n(ft.V), 4.1888);
  assert.equal(n(ft.usGal), 31.3343); // 4.18879 ft³ x 28.3168 L / 3.78541
});

test('cylinder volume and surfaces', () => {
  const r = gsCylinder({ unit: 'cm', measure: 'r', size: 10, height: 30 }).values;
  assert.equal(n(r.V), 9424.778);
  assert.equal(n(r.litres), 9.4248);
  assert.equal(n(r.usGal), 2.4898);
  assert.equal(n(r.lateral), 1884.9556);
  assert.equal(n(r.total), 2513.2741);
  assert.equal(n(r.base), 314.1593);
  const ft = gsCylinder({ unit: 'ft', measure: 'd', size: 1, height: 10 }).values;
  assert.equal(n(ft.V), 7.854);
  assert.equal(n(ft.usGal), 58.7519); // 7.85398 ft³ x 7.48052
  assert.equal(ft.rows[0].what, 'r', 'the radius step is shown for a diameter');
  const can = gsCylinder({ unit: 'mm', measure: 'd', size: 66, height: 115 }).values;
  assert.equal(n(can.litres), 0.3934);
  assert.equal(code(gsCylinder, { measure: 'x', size: 1, height: 1 }), 'invalid_option measure');
  assert.equal(code(gsCylinder, { size: 1, height: 2e6 }), 'above_max height');
});

test('cone volume, slant height and surfaces', () => {
  const r = gsCone({ unit: 'cm', measure: 'r', size: 5, height: 12 }).values;
  assert.equal(n(r.V), 314.1593);
  assert.equal(n(r.slant), 13);
  assert.equal(n(r.lateral), 204.2035);
  assert.equal(n(r.total), 282.7433);
  assert.equal(n(r.litres), 0.3142);
  assert.equal(n(r.apex), 45.2397);
  const pile = gsCone({ unit: 'm', measure: 'd', size: 4, height: 1.5 }).values;
  assert.equal(n(pile.V), 6.2832); // π x 4 x 1.5 / 3 = 2π
  assert.equal(n(pile.slant), 2.5);
});

test('trapezoid: area, height and base', () => {
  const r = gsTrapezoid({ solve: 'area', unit: 'cm', a: 8, b: 12, h: 5 }).values;
  assert.deepEqual(r.answer, { n: 50, u: 'cm²' });
  assert.equal(n(r.median), 10);
  assert.deepEqual(r.areaOther, { n: 7.75, u: 'in²' });
  const h = gsTrapezoid({ solve: 'height', unit: 'ft', a: 6, b: 10, area: 40 }).values;
  assert.deepEqual(h.answer, { n: 5, u: 'ft' });
  assert.deepEqual(h.areaOther, { n: 37161.216, u: 'cm²' });
  const b = gsTrapezoid({ solve: 'base', unit: 'm', a: 3, h: 2, area: 9 }).values;
  assert.deepEqual(b.answer, { n: 6, u: 'm' });
  assert.equal(b.solved, 'base');
  assert.equal(code(gsTrapezoid, { solve: 'base', a: 10, h: 2, area: 9 }), 'above_max a');
  assert.equal(code(gsTrapezoid, { solve: 'height', a: 1, b: 1 }), 'required area');
});

test('parallelogram: base and height, or two sides and an angle', () => {
  const r = gsParallelogram({ given: 'bh', unit: 'cm', base: 10, height: 4 }).values;
  assert.deepEqual(r.area, { n: 40, u: 'cm²' });
  assert.equal(r.perimeter, null);
  assert.equal(r.long, null);
  const s = gsParallelogram({ given: 'sides', base: 10, side: 6, angle: 60 }).values;
  assert.equal(n(s.area), 51.9615);
  assert.equal(n(s.height), 5.1962);
  assert.equal(n(s.perimeter), 32);
  assert.equal(n(s.long), 14);
  assert.equal(n(s.short), 8.7178);
  assert.equal(n(s.angle2), 120);
  const w = gsParallelogram({ given: 'bh', unit: 'ft', base: 12, height: 4, side: 5 }).values;
  assert.equal(n(w.angle), 53.1301); // asin(0.8)
  assert.equal(n(w.perimeter), 34);
  assert.equal(n(w.long), 15.5242); // √(144 + 25 + 2 x 12 x 5 x 0.6) = √241
  assert.equal(n(w.short), 9.8489); // √97
  const rect = gsParallelogram({ given: 'sides', base: 3, side: 4, angle: 90 }).values;
  assert.equal(n(rect.long), 5);
  assert.equal(n(rect.short), 5);
  assert.equal(code(gsParallelogram, { given: 'bh', base: 10, height: 6, side: 5 }), 'above_max height');
  assert.equal(code(gsParallelogram, { given: 'sides', base: 10, angle: 60 }), 'required side');
  assert.equal(code(gsParallelogram, { given: 'sides', base: 10, side: 5, angle: 180 }), 'above_max angle');
});
