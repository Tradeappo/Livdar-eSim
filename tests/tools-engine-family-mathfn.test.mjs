// Family mathfn: engine values checked by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  xaAvgRate, xaCoterminal, xaParabola, xaPointSlope, xaLawOfSines, xaAbsolute, xaFoil,
  xaHyperbolic, xaQuaternion, xaRotation, xaTrigIdentities, xaNum, xaQText,
} from '../lib/tools-engine/families/mathfn/engines.js';
import { TOOLS } from '../lib/tools-engine/families/mathfn/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';

const code = (fn, input) => {
  try { fn(input); } catch (e) { return [e.code, e.field]; }
  return null;
};
const near = (actual, expected, tol = 1e-6) => assert.ok(Math.abs(actual - expected) <= tol, `${actual} is not ${expected}`);
const tool = (slug) => TOOLS().find((t) => t.slug === slug);
const runEx = (slug, id) => {
  const t = tool(slug);
  const d = resolveDefaults(t, { today: '2027-01-15', localZone: 'Europe/Berlin' });
  const ex = id ? t.examples.find((e) => e.id === id).input : {};
  return runTool(t, { ...d, ...ex });
};

test('helpers: plain numbers and quaternion text', () => {
  assert.equal(xaNum(0.1 + 0.2), '0.3');
  assert.equal(xaNum(-0), '0');
  assert.equal(xaNum(1234567.5), '1234567.5');
  assert.equal(xaNum(2 / 3, 6), '0.666667');
  assert.equal(xaQText([1, -2, 0, 4.5]), '1 - 2i + 0j + 4.5k');
});

// ---- 1. average rate of change ------------------------------------------------------

test('average rate of change: x² on [1, 3] is (9 - 1) / 2 = 4, secant y = 4x - 3', () => {
  const v = xaAvgRate({ mode: 'poly', coeffs: '1, 0, 0', x1: 1, x2: 3 }).values;
  assert.equal(v.rate.n, 4);
  assert.equal(v.fa.n, 1);
  assert.equal(v.fb.n, 9);
  assert.equal(v.secant, 'y = 4x - 3');
  assert.equal(v.polynomial, 'x²');
  assert.equal(v.percent, 800);
});

test('average rate of change: x³ - 2x on [0, 2] is 2; decimals stay exact', () => {
  assert.equal(xaAvgRate({ mode: 'poly', coeffs: '1, 0, -2, 0', x1: 0, x2: 2 }).values.rate.n, 2);
  // f(x) = 2x² - 3x + 0.5: f(-1.5) = 9.5, f(2.25) = 3.875, rate = -5.625 / 3.75 = -3/2
  const v = xaAvgRate({ mode: 'poly', coeffs: '2, -3, 0.5', x1: -1.5, x2: 2.25 }).values;
  assert.equal(v.exact, '-3/2');
  assert.equal(v.fa.n, 9.5);
  assert.equal(v.fb.n, 3.875);
  assert.equal(v.secant, 'y = -1.5x + 7.25');
  // leading zeros are dropped
  assert.equal(xaAvgRate({ mode: 'poly', coeffs: '0, 0, 3, -5', x1: 0, x2: 1 }).values.polynomial, '3x - 5');
});

test('average rate of change: two points, 60 / 10 = 6, and a fraction', () => {
  const v = xaAvgRate({ mode: 'points', x1: 2010, y1: 150, x2: 2020, y2: 210 }).values;
  assert.equal(v.rate.n, 6);
  assert.equal(v.secant, 'y = 6x - 11910');
  assert.equal(v.percent, 40);
  assert.equal(xaAvgRate({ mode: 'points', x1: 1, y1: 2, x2: 4, y2: 4 }).values.exact, '2/3');
  assert.equal(xaAvgRate({ mode: 'points', x1: 1, y1: 0, x2: 4, y2: 4 }).values.percent, null);
});

test('average rate of change: bad input', () => {
  assert.deepEqual(code(xaAvgRate, { mode: 'poly', coeffs: '1, 0', x1: 2, x2: 2 }), ['division_by_zero', 'x2']);
  assert.deepEqual(code(xaAvgRate, { mode: 'poly', coeffs: 'x^2', x1: 1, x2: 2 }), ['not_a_number', 'coeffs']);
  assert.deepEqual(code(xaAvgRate, { mode: 'poly', coeffs: '1,1,1,1,1,1,1,1,1,1,1,1', x1: 1, x2: 2 }), ['too_many_items', 'coeffs']);
  assert.deepEqual(code(xaAvgRate, { mode: 'other' }), ['invalid_option', 'mode']);
  assert.deepEqual(code(xaAvgRate, { mode: 'poly', x1: 2e6, x2: 1 }), ['above_max', 'x1']);
});

// ---- 2. coterminal angles ------------------------------------------------------------

test('coterminal: -45° is 315° (7π/4), quadrant IV, reference 45°', () => {
  const v = xaCoterminal({ angle: '-45', unit: 'deg', count: 2 }).values;
  assert.deepEqual(v.principal, { n: 315, u: '°' });
  assert.equal(v.pi, '7π/4');
  assert.deepEqual(v.negative, { n: -45, u: '°' });
  assert.equal(v.turns, 1);
  assert.deepEqual(v.reference, { n: 45, u: '°' });
  assert.equal(v.quadrant, 'q4');
  assert.deepEqual(v.table.map((r) => r.degrees.n), [-765, -405, 315, 675]);
  assert.deepEqual(v.table.map((r) => r.pi), ['-17π/4', '-9π/4', '7π/4', '15π/4']);
});

test('coterminal: 765° and 45° differ by two turns; 100° and 45° do not', () => {
  const v = xaCoterminal({ angle: '765', unit: 'deg', count: 1, compare: '45' }).values;
  assert.deepEqual(v.principal, { n: 45, u: '°' });
  assert.equal(v.turns, -2);
  assert.equal(v.compare, 'yes');
  assert.equal(v.compareNote, 'They differ by 720°, which is 2 full turns');
  assert.equal(xaCoterminal({ angle: '100', unit: 'deg', count: 1, compare: '45' }).values.compare, 'no');
  assert.equal(xaCoterminal({ angle: '100', unit: 'deg', count: 1, compare: '' }).values.compare, null);
});

test('coterminal: radians, 11π/3 is 5π/3 = 300°; 720° lands on the positive x axis', () => {
  const v = xaCoterminal({ angle: '11pi/3', unit: 'rad', count: 1 }).values;
  near(v.principal.n, (5 * Math.PI) / 3, 1e-12);
  assert.equal(v.principal.u, 'rad');
  assert.deepEqual(v.other, { n: 300, u: '°' });
  assert.equal(v.pi, '5π/3');
  assert.equal(v.quadrant, 'q4');
  const z = xaCoterminal({ angle: '720', unit: 'deg', count: 1 }).values;
  assert.equal(z.principal.n, 0);
  assert.equal(z.quadrant, 'axisPosX');
  assert.equal(xaCoterminal({ angle: 'pi/3', unit: 'rad', count: 1, compare: '7pi/3' }).values.compare, 'yes');
});

test('coterminal: bad input', () => {
  assert.deepEqual(code(xaCoterminal, { angle: '2e10', unit: 'deg', count: 1 }), ['above_max', 'angle']);
  assert.deepEqual(code(xaCoterminal, { angle: '', unit: 'deg', count: 1 }), ['required', 'angle']);
  assert.deepEqual(code(xaCoterminal, { angle: '30', unit: 'grad', count: 1 }), ['invalid_option', 'unit']);
  assert.deepEqual(code(xaCoterminal, { angle: '30', unit: 'deg', count: 11 }), ['above_max', 'count']);
});

// ---- 3. parabola ---------------------------------------------------------------------

test('parabola: y = x² - 4x + 3 has vertex (2, -1), focus (2, -0.75), directrix y = -1.25', () => {
  const v = xaParabola({ form: 'standard', a: 1, b: -4, c: 3 }).values;
  assert.equal(v.vertex, '(2, -1)');
  assert.equal(v.focus, '(2, -0.75)');
  assert.equal(v.directrix, 'y = -1.25');
  assert.equal(v.axis, 'x = 2');
  assert.equal(v.opens, 'up');
  assert.equal(v.extremeKind, 'minimum');
  assert.equal(v.roots, 'x = 1 and x = 3');
  assert.equal(v.factored, 'y = (x - 1)(x - 3)');
  assert.equal(v.vertexForm, 'y = (x - 2)² - 1');
  assert.equal(v.focal.n, 0.25);
  assert.equal(v.latus.n, 1);
  assert.equal(v.discriminant.n, 4);
});

test('parabola: vertex form y = -2(x + 1)² + 8 expands to -2x² - 4x + 6', () => {
  const v = xaParabola({ form: 'vertex', a: -2, h: -1, k: 8 }).values;
  assert.equal(v.standard, 'y = -2x² - 4x + 6');
  assert.equal(v.focus, '(-1, 7.875)'); // p = 1 / (4 x -2) = -0.125
  assert.equal(v.directrix, 'y = 8.125');
  assert.equal(v.opens, 'down');
  assert.equal(v.extremeKind, 'maximum');
  assert.equal(v.roots, 'x = -3 and x = 1');
  assert.equal(v.factored, 'y = -2(x + 3)(x - 1)');
  assert.equal(v.yIntercept.n, 6);
});

test('parabola: irrational, double and missing intercepts', () => {
  const i = xaParabola({ form: 'standard', a: 0.5, b: -2, c: 1 }).values;
  assert.equal(i.roots, 'x ≈ 0.5857864 and x ≈ 3.414214 (exactly 2 ± √2)');
  assert.equal(i.factored, null);
  assert.equal(xaParabola({ form: 'standard', a: 2, b: 3, c: -1 }).values.roots, 'x ≈ -1.780776 and x ≈ 0.2807764 (exactly -0.75 ± (1/4)√17)');
  const d = xaParabola({ form: 'standard', a: 1, b: -2, c: 1 }).values;
  assert.equal(d.roots, 'x = 1 (touches the x axis at the vertex)');
  assert.equal(d.factored, 'y = (x - 1)²');
  assert.equal(xaParabola({ form: 'standard', a: 1, b: 2, c: 5 }).values.roots, 'None (the parabola does not cross the x axis)');
  assert.deepEqual(code(xaParabola, { form: 'standard', a: 0, b: 1, c: 1 }), ['division_by_zero', 'a']);
  assert.deepEqual(code(xaParabola, { form: 'standard', a: 1, b: 2e6, c: 1 }), ['above_max', 'b']);
});

// ---- 4. point slope form --------------------------------------------------------------

test('point slope: (1, 2) with slope 2/3', () => {
  const v = xaPointSlope({ given: 'pointSlope', x1: 1, y1: 2, slope: '2/3' }).values;
  assert.equal(v.pointSlope, 'y - 2 = (2/3)(x - 1)');
  assert.equal(v.slopeIntercept, 'y = (2/3)x + 4/3');
  assert.equal(v.standard, '2x - 3y = -4');
  assert.equal(v.general, '2x - 3y + 4 = 0');
  assert.equal(v.xIntercept.n, -2);
});

test('point slope: two points (-2, 5) and (3, -5) give slope -2', () => {
  const v = xaPointSlope({ given: 'twoPoints', x1: -2, y1: 5, x2: 3, y2: -5 }).values;
  assert.equal(v.slopeExact, '-2');
  assert.equal(v.pointSlope, 'y - 5 = -2(x + 2)');
  assert.equal(v.slopeIntercept, 'y = -2x + 1');
  assert.equal(v.standard, '2x + y = 1');
  assert.equal(v.xIntercept.n, 0.5);
});

test('point slope: negative point, mixed number slope, vertical and horizontal lines', () => {
  const n = xaPointSlope({ given: 'pointSlope', x1: -3, y1: -1, slope: '-1/2' }).values;
  assert.equal(n.pointSlope, 'y + 1 = (-1/2)(x + 3)');
  assert.equal(n.standard, 'x + 2y = -5');
  const m = xaPointSlope({ given: 'pointSlope', x1: 1.5, y1: -2, slope: '1 1/2' }).values;
  assert.equal(m.standard, '6x - 4y = 17'); // y = 1.5x - 4.25, times 4
  const v = xaPointSlope({ given: 'twoPoints', x1: 3, y1: 1, x2: 3, y2: 6 }).values;
  assert.equal(v.pointSlope, 'x = 3');
  assert.equal(v.slope, null);
  assert.equal(v.general, 'x - 3 = 0');
  const h = xaPointSlope({ given: 'pointSlope', x1: 4, y1: 3, slope: '0' }).values;
  assert.equal(h.pointSlope, 'y - 3 = 0');
  assert.equal(h.standard, 'y = 3');
  assert.equal(h.xIntercept, null);
  assert.deepEqual(code(xaPointSlope, { given: 'twoPoints', x1: 1, y1: 1, x2: 1, y2: 1 }), ['division_by_zero', 'y2']);
  assert.deepEqual(code(xaPointSlope, { given: 'pointSlope', x1: 1, y1: 1, slope: 'steep' }), ['invalid_fraction', 'slope']);
});

// ---- 5. law of sines --------------------------------------------------------------------

test('law of sines: a = 6, b = 8, A = 40° gives two triangles', () => {
  const v = xaLawOfSines({ given: 'ssa', a: 6, b: 8, A: 40 }).values;
  assert.equal(v.count, 'two');
  near(v.B.n, 58.98697, 1e-5); // asin(8 sin 40° / 6)
  near(v.C.n, 81.01303, 1e-5);
  near(v.c.n, 9.219754, 1e-6);
  near(v.B2.n, 121.01303, 1e-5);
  near(v.C2.n, 18.98697, 1e-5);
  near(v.c2.n, 3.036958, 1e-6);
  near(v.height.n, 5.142301, 1e-6);
});

test('law of sines: one, right and no triangle in the SSA case', () => {
  const one = xaLawOfSines({ given: 'ssa', a: 10, b: 8, A: 40 }).values;
  assert.equal(one.count, 'one');
  assert.equal(one.B2, null);
  near(one.B.n, 30.946007, 1e-6);
  const right = xaLawOfSines({ given: 'ssa', a: 5, b: 10, A: 30 }).values;
  assert.equal(right.count, 'one');
  assert.equal(right.B.n, 90);
  near(right.c.n, 8.660254, 1e-6);
  const none = xaLawOfSines({ given: 'ssa', a: 3, b: 8, A: 40 }).values;
  assert.equal(none.count, 'none');
  assert.equal(none.c, null);
  assert.equal(xaLawOfSines({ given: 'ssa', a: 5, b: 8, A: 100 }).values.count, 'none');
  assert.equal(xaLawOfSines({ given: 'ssa', a: 10, b: 8, A: 100 }).values.count, 'one');
});

test('law of sines: AAS and ASA', () => {
  const v = xaLawOfSines({ given: 'aas', a: 12, A: 35, B: 75 }).values;
  assert.equal(v.C.n, 70);
  near(v.b.n, 20.208483, 1e-6); // 12 sin 75° / sin 35°
  near(v.c.n, 19.659649, 1e-6);
  const e = xaLawOfSines({ given: 'asa', c: 10, A: 60, B: 60 }).values;
  near(e.a.n, 10, 1e-12);
  near(e.area.n, 43.30127, 1e-5);
  assert.deepEqual(code(xaLawOfSines, { given: 'aas', a: 10, A: 100, B: 80 }), ['above_max', 'B']);
  assert.deepEqual(code(xaLawOfSines, { given: 'ssa', a: 0, b: 8, A: 40 }), ['below_min', 'a']);
  assert.deepEqual(code(xaLawOfSines, { given: 'ssa', a: 5, b: 8, A: 180 }), ['above_max', 'A']);
});

// ---- 6. absolute value ----------------------------------------------------------------

test('absolute value: |2x - 3| = 5 gives x = -1 or x = 4', () => {
  const v = xaAbsolute({ mode: 'solve', a: 2, b: -3, relation: 'eq', c: 5 }).values;
  assert.equal(v.result, 'x = -1 or x = 4');
  assert.equal(v.interval, '{-1, 4}');
  assert.equal(v.check, '|2(-1) - 3| = |-5| = 5 and |2(4) - 3| = |5| = 5');
});

test('absolute value: inequalities, a negative a, c = 0 and c < 0', () => {
  assert.equal(xaAbsolute({ mode: 'solve', a: 2, b: -3, relation: 'lt', c: 5 }).values.interval, '(-1, 4)');
  const ge = xaAbsolute({ mode: 'solve', a: 1, b: 1, relation: 'ge', c: 2 }).values;
  assert.equal(ge.result, 'x ≤ -3 or x ≥ 1');
  assert.equal(ge.interval, '(-∞, -3] ∪ [1, ∞)');
  assert.equal(xaAbsolute({ mode: 'solve', a: -2, b: 4, relation: 'lt', c: 6 }).values.result, '-1 < x < 5');
  assert.equal(xaAbsolute({ mode: 'solve', a: 3, b: -1, relation: 'gt', c: 0 }).values.result, 'x ≠ 1/3');
  assert.equal(xaAbsolute({ mode: 'solve', a: 3, b: -1, relation: 'eq', c: 0 }).values.result, 'x = 1/3');
  assert.equal(xaAbsolute({ mode: 'solve', a: 3, b: -1, relation: 'le', c: -2 }).values.result, 'No solution');
  assert.equal(xaAbsolute({ mode: 'solve', a: 3, b: -1, relation: 'gt', c: -2 }).values.result, 'All real numbers');
  assert.equal(xaAbsolute({ mode: 'solve', a: 0, b: -1, relation: 'ge', c: 1 }).values.result, 'All real numbers');
});

test('absolute value: of a number and of an expression; bad input', () => {
  const v = xaAbsolute({ mode: 'value', expr: '-7.5' }).values;
  assert.equal(v.result, '|-7.5| = 7.5');
  assert.equal(v.absValue.n, 7.5);
  assert.equal(xaAbsolute({ mode: 'value', expr: '3 - 10' }).values.result, '|3 - 10| = 7');
  assert.deepEqual(code(xaAbsolute, { mode: 'solve', a: 1, b: 1, relation: 'ne', c: 1 }), ['invalid_option', 'relation']);
  assert.deepEqual(code(xaAbsolute, { mode: 'value', expr: '' }), ['required', 'expr']);
});

// ---- 7. FOIL ------------------------------------------------------------------------------

test('FOIL: (2x + 5)(3x - 4) = 6x² + 7x - 20', () => {
  const v = xaFoil({ mode: 'product', a: 2, b: 5, c: 3, d: -4 }).values;
  assert.equal(v.first, '(2x)(3x) = 6x²');
  assert.equal(v.outer, '(2x)(-4) = -8x');
  assert.equal(v.inner, '(5)(3x) = 15x');
  assert.equal(v.last, '(5)(-4) = -20');
  assert.equal(v.expanded, '6x² + 7x - 20');
  assert.equal(v.zeros, 'x = -2.5 or x = 4/3');
  assert.equal(v.check, 'At x = 2: (9)(2) = 18 and 6(4) + 7(2) - 20 = 18');
  assert.equal(v.pattern, 'general');
});

test('FOIL: square, difference of squares and decimals', () => {
  const s = xaFoil({ mode: 'square', a: 2, b: 5 }).values;
  assert.equal(s.expanded, '4x² + 20x + 25');
  assert.equal(s.pattern, 'perfectSquare');
  const d = xaFoil({ mode: 'product', a: 1, b: 7, c: 1, d: -7 }).values;
  assert.equal(d.expanded, 'x² - 49');
  assert.equal(d.pattern, 'differenceOfSquares');
  assert.equal(d.rows[5].working, '-7x + 7x = 0, so (x + 7)(x - 7) = x² - 49');
  assert.equal(xaFoil({ mode: 'product', a: 0.5, b: -1, c: -2, d: 3 }).values.expanded, '-x² + 3.5x - 3');
  assert.deepEqual(code(xaFoil, { mode: 'product', a: 0, b: 0, c: 1, d: 1 }), ['division_by_zero', 'a']);
  assert.deepEqual(code(xaFoil, { mode: 'cube', a: 1, b: 1 }), ['invalid_option', 'mode']);
});

// ---- 8. hyperbolic functions -------------------------------------------------------------

test('hyperbolic: sinh 1 = 1.1752011936, cosh 1 = 1.5430806348, tanh 1 = 0.7615941560', () => {
  const v = xaHyperbolic({ mode: 'functions', fn: 'sinh', x: 1 }).values;
  assert.equal(v.result, 'sinh(1) = 1.175201194');
  near(v.sinh.n, 1.1752011936, 1e-10);
  near(v.cosh.n, 1.5430806348, 1e-10);
  near(v.tanh.n, 0.761594156, 1e-9);
  near(v.coth.n, 1.3130352855, 1e-10);
  assert.equal(v.identity, 'cosh²(1) - sinh²(1) = 1');
  const z = xaHyperbolic({ mode: 'functions', fn: 'csch', x: 0 }).values;
  assert.equal(z.result, 'csch(0) is not defined (division by zero)');
  assert.equal(z.csch, null);
  assert.equal(z.cosh.n, 1);
});

test('hyperbolic inverses: arsinh 2 = ln(2 + √5), artanh 0.5 = ½ ln 3, arsech 0.5 = arcosh 2', () => {
  near(xaHyperbolic({ mode: 'inverse', fn: 'sinh', value: 2 }).values.value.n, Math.log(2 + Math.sqrt(5)), 1e-12);
  near(xaHyperbolic({ mode: 'inverse', fn: 'tanh', value: 0.5 }).values.value.n, 0.5 * Math.log(3), 1e-12);
  near(xaHyperbolic({ mode: 'inverse', fn: 'sech', value: 0.5 }).values.value.n, Math.log(2 + Math.sqrt(3)), 1e-12);
  near(xaHyperbolic({ mode: 'inverse', fn: 'coth', value: 2 }).values.value.n, 0.5 * Math.log(3), 1e-12);
  assert.equal(xaHyperbolic({ mode: 'inverse', fn: 'cosh', value: 2 }).values.other, 'cosh is even, so x = -1.316957897 gives the same value; arcosh returns the value ≥ 0');
  assert.deepEqual(code(xaHyperbolic, { mode: 'inverse', fn: 'cosh', value: 0.5 }), ['below_min', 'value']);
  assert.deepEqual(code(xaHyperbolic, { mode: 'inverse', fn: 'tanh', value: 1 }), ['above_max', 'value']);
  assert.deepEqual(code(xaHyperbolic, { mode: 'inverse', fn: 'tanh', value: -2 }), ['below_min', 'value']);
  assert.deepEqual(code(xaHyperbolic, { mode: 'inverse', fn: 'csch', value: 0 }), ['division_by_zero', 'value']);
  assert.deepEqual(code(xaHyperbolic, { mode: 'inverse', fn: 'coth', value: -0.5 }), ['above_max', 'value']);
  assert.deepEqual(code(xaHyperbolic, { mode: 'functions', fn: 'sinh', x: 701 }), ['above_max', 'x']);
});

// ---- 9. quaternions --------------------------------------------------------------------------

test('quaternion: (1 + 2i + 3j + 4k)(5 + 6i + 7j + 8k) = -60 + 12i + 30j + 24k, reversed -60 + 20i + 14j + 32k', () => {
  const v = xaQuaternion({ op: 'multiply', q1: '1, 2, 3, 4', q2: '5, 6, 7, 8' }).values;
  assert.equal(v.result, '-60 + 12i + 30j + 24k');
  assert.equal(v.reverse, '-60 + 20i + 14j + 32k');
  near(v.norm.n, Math.sqrt(5220), 1e-12);
  assert.equal(xaQuaternion({ op: 'add', q1: '1, 2, 3, 4', q2: '5, 6, 7, 8' }).values.result, '6 + 8i + 10j + 12k');
  assert.equal(xaQuaternion({ op: 'subtract', q1: '1, 2, 3, 4', q2: '5, 6, 7, 8' }).values.result, '-4 - 4i - 4j - 4k');
});

test('quaternion: conjugate, norm √30, inverse q*/30 and division', () => {
  assert.equal(xaQuaternion({ op: 'conjugate', q1: '1, 2, 3, 4' }).values.result, '1 - 2i - 3j - 4k');
  assert.equal(xaQuaternion({ op: 'norm', q1: '1, 2, 3, 4' }).values.result, '|q1| = 5.477225575');
  const inv = xaQuaternion({ op: 'inverse', q1: '1, 2, 3, 4' }).values;
  near(inv.w.n, 1 / 30, 1e-15);
  near(inv.z.n, -4 / 30, 1e-15);
  assert.equal(inv.rows[2].working, 'q1 q1⁻¹ = 1 + 0i + 0j + 0k');
  // q1 q2⁻¹ = (70 + 8i + 0j + 16k) / 174
  const d = xaQuaternion({ op: 'divide', q1: '1, 2, 3, 4', q2: '5, 6, 7, 8' }).values;
  near(d.w.n, 70 / 174, 1e-15);
  near(d.x.n, 8 / 174, 1e-15);
  assert.equal(d.y.n, 0);
  near(d.z.n, 16 / 174, 1e-15);
  assert.equal(xaQuaternion({ op: 'normalize', q1: '0, 3, 0, 4' }).values.result, '0 + 0.6i + 0j + 0.8k');
});

test('quaternion: rotations, (1, 0, 0) by 90° about z is (0, 1, 0); bad input', () => {
  const v = xaQuaternion({ op: 'rotate', vector: '1, 0, 0', axis: '0, 0, 2', angle: 90 }).values;
  assert.equal(v.rotated, '(0, 1, 0)');
  assert.equal(v.axisOut, '(0, 0, 1)');
  assert.equal(v.matrix, '[0, -1, 0] [1, 0, 0] [0, 0, 1]');
  near(v.w.n, Math.SQRT1_2, 1e-15);
  assert.equal(xaQuaternion({ op: 'rotate', vector: '0, 1, 0', axis: '1, 0, 0', angle: 180 }).values.rotated, '(0, -1, 0)');
  const q = xaQuaternion({ op: 'rotateQ', q1: '0.7071067812, 0, 0, 0.7071067812', vector: '1, 0, 0' }).values;
  assert.equal(q.rotated, '(0, 1, 0)');
  assert.equal(q.angle.n, 90);
  assert.deepEqual(code(xaQuaternion, { op: 'multiply', q1: '1, 2, 3', q2: '5, 6, 7, 8' }), ['too_few_items', 'q1']);
  assert.deepEqual(code(xaQuaternion, { op: 'multiply', q1: '1, 2, 3, 4, 5', q2: '5, 6, 7, 8' }), ['too_many_items', 'q1']);
  assert.deepEqual(code(xaQuaternion, { op: 'inverse', q1: '0, 0, 0, 0' }), ['division_by_zero', 'q1']);
  assert.deepEqual(code(xaQuaternion, { op: 'rotate', vector: '1, 0, 0', axis: '0, 0, 0', angle: 90 }), ['division_by_zero', 'axis']);
});

// ---- 10. rotation ----------------------------------------------------------------------------

test('rotation: (3, 1) by 90° counterclockwise is (-1, 3)', () => {
  const v = xaRotation({ x: 3, y: 1, angle: '90', unit: 'deg', direction: 'ccw', cx: 0, cy: 0 }).values;
  assert.equal(v.image, '(-1, 3)');
  assert.equal(v.rule, '(x, y) → (-y, x)');
  assert.equal(v.matrix, '[0, -1] [1, 0]');
  near(v.radius.n, Math.sqrt(10), 1e-12);
  assert.equal(xaRotation({ x: 2, y: 5, angle: '270', direction: 'ccw' }).values.image, '(5, -2)');
  assert.equal(xaRotation({ x: 2, y: 5, angle: '90', direction: 'cw' }).values.image, '(5, -2)');
  assert.equal(xaRotation({ x: 2, y: 5, angle: '180', direction: 'ccw' }).values.rule, '(x, y) → (-x, -y)');
});

test('rotation: about a centre and in radians', () => {
  assert.equal(xaRotation({ x: 3, y: 1, angle: '90', direction: 'ccw', cx: 1, cy: 1 }).values.image, '(1, 3)');
  const c = xaRotation({ x: 5, y: 2, angle: '45', unit: 'deg', direction: 'cw', cx: 1, cy: 1 }).values;
  near(c.nx.n, 1 + 5 / Math.SQRT2, 1e-12); // 1 + 4 cos 45° + 1 sin 45°
  near(c.ny.n, 1 - 3 / Math.SQRT2, 1e-12);
  assert.equal(c.rule, null);
  const r = xaRotation({ x: 2, y: 0, angle: 'pi/3', unit: 'rad', direction: 'ccw' }).values;
  assert.equal(r.image, '(1, 1.732050808)');
  assert.deepEqual(r.after, { n: 60, u: '°' });
  assert.deepEqual(code(xaRotation, { x: 2, y: 0, angle: 'pi/', unit: 'rad' })?.[1], 'angle');
});

// ---- 11. trig identities ---------------------------------------------------------------------

test('trig identities: A = 30°, B = 45° verifies all 17', () => {
  const v = xaTrigIdentities({ A: '30', B: '45', unit: 'deg' }).values;
  assert.equal(v.verified, 17);
  assert.equal(v.checked, 17);
  near(v.sinSum.n, (Math.sqrt(6) + Math.sqrt(2)) / 4, 1e-12); // sin 75°
  near(v.sinHalf.n, (Math.sqrt(6) - Math.sqrt(2)) / 4, 1e-12); // sin 15°
  near(v.sinDiff.n, -(Math.sqrt(6) - Math.sqrt(2)) / 4, 1e-12); // sin(-15°)
  assert.deepEqual(v.rows[0], { group: 'Pythagorean', identity: 'sin²A + cos²A = 1', left: '1', right: '1', holds: 'Holds' });
  assert.equal(v.rows[10].left, '0.9659258263');
});

test('trig identities: undefined rows are skipped (tan 2A at 135°, tan 90°)', () => {
  const o = xaTrigIdentities({ A: '135', B: '60', unit: 'deg' }).values;
  assert.equal(o.checked, 16);
  assert.equal(o.verified, 16);
  assert.equal(o.rows[6].holds, 'Not defined here');
  assert.equal(o.tanA.n, -1);
  const r = xaTrigIdentities({ A: '90', B: '90', unit: 'deg' }).values;
  assert.equal(r.tanA, null);
  assert.equal(r.verified, r.checked);
  const rad = xaTrigIdentities({ A: 'pi/3', B: 'pi/4', unit: 'rad' }).values;
  assert.equal(rad.angles, 'A = π/3 rad = 60°, B = π/4 rad = 45°');
  assert.equal(rad.cos2A.n, -0.5);
  assert.deepEqual(code(xaTrigIdentities, { A: '30', B: '', unit: 'deg' }), ['required', 'B']);
});

// ---- tool definitions ------------------------------------------------------------------------

test('tools: every default and example runs, answers match the engine', () => {
  for (const t of TOOLS()) {
    assert.equal(runEx(t.slug).ok, true, t.slug);
    for (const e of t.examples) assert.equal(runEx(t.slug, e.id).ok, true, `${t.slug} ${e.id}`);
  }
  assert.equal(runEx('law-of-sines-calculator', 'ambiguous').values.count, 'two');
  assert.equal(runEx('foil-calculator', 'square').values.expanded, '4x² + 20x + 25');
  assert.equal(runEx('rotation-calculator', 'quarter-turn').values.image, '(-1, 3)');
  assert.equal(runEx('coterminal-angle-calculator', 'large').values.compare, 'yes');
});
