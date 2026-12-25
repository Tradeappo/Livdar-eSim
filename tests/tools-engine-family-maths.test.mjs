// Family maths: engine values checked by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  maFraction, maQuadratic, maPythagoras, maSciNotation, maRoman, maGcfLcm, maPrimeFactors, maRoot,
  maLongDivision, maRatio, maPercentError, maCompleteSquare, maDecimalToFraction, maExponent,
  maFactorize, maSqrtSimplify, maDecimal, maParseFraction,
} from '../lib/tools-engine/families/maths/engines.js';
import { TOOLS } from '../lib/tools-engine/families/maths/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';

const code = (fn, input) => {
  try { fn(input); } catch (e) { return [e.code, e.field]; }
  return null;
};
const tool = (slug) => TOOLS().find((t) => t.slug === slug);
const runEx = (slug, id) => {
  const t = tool(slug);
  const d = resolveDefaults(t, { today: '2027-01-15', localZone: 'Europe/Berlin' });
  const ex = id ? t.examples.find((e) => e.id === id).input : {};
  return runTool(t, { ...d, ...ex });
};

// ---- helpers -----------------------------------------------------------------------

test('helpers: factorize, square free part, decimal expansion, fraction parsing', () => {
  assert.deepEqual(maFactorize(360), [[2, 3], [3, 2], [5, 1]]);
  assert.deepEqual(maFactorize(97), [[97, 1]]);
  assert.deepEqual(maFactorize(1), []);
  assert.deepEqual(maSqrtSimplify(72), [6, 2]); // 72 = 6² x 2
  assert.deepEqual(maSqrtSimplify(8), [2, 2]);
  assert.deepEqual(maSqrtSimplify(49), [7, 1]);
  assert.deepEqual(maDecimal(1n, 6n), { exact: true, repeating: '0.1(6)', text: null });
  assert.deepEqual(maDecimal(9n, 4n), { exact: true, repeating: null, text: '2.25' });
  assert.deepEqual(maDecimal(-1n, 7n).repeating, '-0.(142857)');
  assert.deepEqual(maParseFraction('1 1/2', 'a'), { n: 3n, d: 2n });
  assert.deepEqual(maParseFraction('-2/4', 'a'), { n: -2n, d: 4n }); // kept as written
  assert.deepEqual(maParseFraction('0.75', 'a'), { n: 3n, d: 4n });
  assert.deepEqual(maParseFraction('3/-4', 'a'), { n: -3n, d: 4n });
});

// ---- 1. fractions -------------------------------------------------------------------

test('fraction: 1 1/2 + 3/4 = 9/4 = 2 1/4 = 2.25', () => {
  const v = maFraction({ a: '1 1/2', op: 'add', b: '3/4' }).values;
  assert.equal(v.result, '9/4');
  assert.equal(v.mixed, '2 1/4');
  assert.equal(v.decimal, '2.25');
  assert.equal(v.repeating, null);
  assert.equal(v.percent, '225%');
  assert.equal(v.rows[1].working, 'LCD of 2 and 4 is 4: 6/4 + 3/4');
  assert.equal(v.rows[2].working, '(6 + 3) / 4 = 9/4');
});

test('fraction: divide by a negative mixed number, subtract a decimal, multiply', () => {
  const d = maFraction({ a: '5/6', op: 'divide', b: '-1 1/4' }).values;
  assert.equal(d.result, '-2/3'); // 5/6 x (-4/5) = -20/30
  assert.equal(d.unsimplified, '-20/30');
  assert.equal(d.repeating, '-0.(6)');
  assert.equal(d.decimal, '-0.6666666667');
  const s = maFraction({ a: '1/3', op: 'subtract', b: '0.5' }).values;
  assert.equal(s.result, '-1/6');
  assert.equal(s.repeating, '-0.1(6)');
  const m = maFraction({ a: '2/3', op: 'multiply', b: '9/4' }).values;
  assert.equal(m.result, '3/2'); // 18/12
  assert.equal(m.mixed, '1 1/2');
  assert.equal(maFraction({ a: '1/2', op: 'add', b: '1/2' }).values.result, '1');
  assert.equal(maFraction({ a: '1/2', op: 'add', b: '1/2' }).values.mixed, null);
});

test('fraction: bad input codes', () => {
  assert.deepEqual(code(maFraction, { a: '1/0', op: 'add', b: '1' }), ['division_by_zero', 'a']);
  assert.deepEqual(code(maFraction, { a: '1/2', op: 'divide', b: '0' }), ['division_by_zero', 'b']);
  assert.deepEqual(code(maFraction, { a: 'abc', op: 'add', b: '1' }), ['invalid_fraction', 'a']);
  assert.deepEqual(code(maFraction, { a: '1', op: 'power', b: '1' }), ['invalid_option', 'op']);
  assert.deepEqual(code(maFraction, { a: '2000000000/3', op: 'add', b: '1' }), ['above_max', 'a']);
  assert.deepEqual(code(maFraction, { a: '0.1234567891', op: 'add', b: '1' }), ['too_long', 'a']);
});

// ---- 2. quadratic --------------------------------------------------------------------

test('quadratic: x² - 5x + 6 = 0 factors as (x - 3)(x - 2)', () => {
  const v = maQuadratic({ a: 1, b: -5, c: 6 }).values;
  assert.equal(v.roots, 'x = 3 or x = 2');
  assert.equal(v.discriminant, '1');
  assert.equal(v.factored, '(x - 3)(x - 2)');
  assert.equal(v.vertex, '(2.5, -0.25)'); // k = 6 - 25/4
  assert.equal(v.sum, '5');
  assert.equal(v.product, '6');
  assert.equal(v.exact, null);
});

test('quadratic: irrational, complex, double, rational with a leading factor, linear', () => {
  const i = maQuadratic({ a: 1, b: -2, c: -1 }).values;
  assert.equal(i.discriminant, '8');
  assert.equal(i.exact, 'x = 1 ± √2');
  assert.equal(i.roots, 'x ≈ 2.414214 or x ≈ -0.414214');
  const c = maQuadratic({ a: 1, b: 2, c: 5 }).values;
  assert.equal(c.discriminant, '-16');
  assert.equal(c.roots, 'x = -1 + 2i or x = -1 - 2i');
  assert.equal(c.exact, 'x = -1 ± 2i');
  assert.equal(maQuadratic({ a: 1, b: 0, c: 1 }).values.roots, 'x = i or x = -i');
  const d = maQuadratic({ a: 4, b: -4, c: 1 }).values;
  assert.equal(d.roots, 'x = 0.5 (a double root)');
  assert.equal(d.factored, '(2x - 1)²');
  assert.equal(d.x2, null);
  assert.equal(maQuadratic({ a: 2, b: -1, c: -1 }).values.factored, '(x - 1)(2x + 1)');
  assert.equal(maQuadratic({ a: 2, b: -4, c: -6 }).values.factored, '2(x - 3)(x + 1)');
  assert.equal(maQuadratic({ a: 1, b: -3, c: 0 }).values.factored, 'x(x - 3)');
  assert.equal(maQuadratic({ a: 2, b: 2, c: -1 }).values.exact, 'x = (-1 ± √3)/2'); // D = 12 = 4 x 3
  const l = maQuadratic({ a: 0, b: 2, c: -3 }).values;
  assert.equal(l.roots, 'x = 1.5');
  assert.equal(l.exact, 'x = 3/2');
  assert.equal(l.vertex, null);
});

test('quadratic: bad input codes', () => {
  assert.deepEqual(code(maQuadratic, { a: 0, b: 0, c: 1 }), ['division_by_zero', 'b']);
  assert.deepEqual(code(maQuadratic, { a: 2e6, b: 0, c: 1 }), ['above_max', 'a']);
  assert.deepEqual(code(maQuadratic, { a: 1, b: undefined, c: 1 }), ['required', 'b']);
});

// ---- 3. Pythagoras ---------------------------------------------------------------------

test('pythagoras: 3, 4, 5 and 5, 12, 13; legs of 1 give √2', () => {
  const v = maPythagoras({ find: 'c', a: 3, b: 4, unit: 'cm' }).values;
  assert.equal(v.missing, '5 cm');
  assert.equal(v.triple, 'Yes: 3, 4, 5 is a Pythagorean triple');
  assert.equal(v.area, '6 cm²');
  assert.equal(v.perimeter, '12 cm');
  assert.equal(v.angleA, '36.87°'); // atan(3/4) = 36.8699°
  assert.equal(v.angleB, '53.13°');
  const l = maPythagoras({ find: 'a', b: 12, c: 13, unit: 'in' }).values;
  assert.equal(l.missing, '5 in');
  assert.equal(l.rows[1].working, '13² - 12² = 169 - 144 = 25');
  const r = maPythagoras({ find: 'c', a: 1, b: 1, unit: 'units' }).values;
  assert.equal(r.missing, '1.414214');
  assert.equal(r.exact, 'c = √2');
  assert.equal(r.area, '0.5 square units');
  assert.equal(maPythagoras({ find: 'b', a: 6, c: 10, unit: 'ft' }).values.missing, '8 ft');
  assert.equal(maPythagoras({ find: 'c', a: 5, b: 5, unit: 'm' }).values.exact, 'c = 5√2'); // √50
});

test('pythagoras: bad input codes', () => {
  assert.deepEqual(code(maPythagoras, { find: 'a', b: 13, c: 12, unit: 'cm' }), ['below_min', 'c']);
  assert.deepEqual(code(maPythagoras, { find: 'c', a: 0, b: 4, unit: 'cm' }), ['below_min', 'a']);
  assert.deepEqual(code(maPythagoras, { find: 'd', a: 3, b: 4, unit: 'cm' }), ['invalid_option', 'find']);
  assert.deepEqual(code(maPythagoras, { find: 'c', a: 3, b: 4, unit: 'furlong' }), ['invalid_option', 'unit']);
});

// ---- 4. scientific notation -----------------------------------------------------------

test('scientific notation: both directions, engineering, SI prefix', () => {
  const v = maSciNotation({ value: '0.000345' }).values;
  assert.equal(v.scientific, '3.45 x 10^-4');
  assert.equal(v.eNotation, '3.45e-4');
  assert.equal(v.engineering, '345 x 10^-6');
  assert.equal(v.siPrefix, '345 µ (micro)');
  assert.equal(v.sigFigs, 3);
  assert.equal(v.exponent, -4);
  const b = maSciNotation({ value: '6.022e23', show: 'decimal' }).values;
  assert.equal(b.headline, '602,200,000,000,000,000,000,000');
  assert.equal(b.engineering, '602.2 x 10^21');
  assert.equal(maSciNotation({ value: '3.45 x 10^-4' }).values.decimal, '0.000345');
  assert.equal(maSciNotation({ value: '-1.5×10^-7' }).values.scientific, '-1.5 x 10^-7');
});

test('scientific notation: significant figures and rounding', () => {
  const r = maSciNotation({ value: '299,792,458', sigfigs: '3' }).values;
  assert.equal(r.scientific, '3.00 x 10^8');
  assert.equal(r.decimal, '300,000,000');
  assert.equal(maSciNotation({ value: '0.00120' }).values.sigFigs, 3); // trailing zero after the point counts
  assert.equal(maSciNotation({ value: '123000' }).values.sigFigs, 3); // trailing zeros of a whole number do not
  assert.equal(maSciNotation({ value: '1.20e5' }).values.scientific, '1.20 x 10^5');
  const up = maSciNotation({ value: '9.996', sigfigs: '3' }).values;
  assert.equal(up.scientific, '1.00 x 10^1');
  assert.equal(up.decimal, '10.0');
  assert.equal(maSciNotation({ value: '0.000345', sigfigs: '2' }).values.scientific, '3.5 x 10^-4'); // half up
  assert.equal(maSciNotation({ value: '0' }).values.headline, '0');
  assert.equal(maSciNotation({ value: '1e50' }).values.decimal, null);
});

test('scientific notation: bad input codes', () => {
  assert.deepEqual(code(maSciNotation, { value: '12abc' }), ['not_a_number', 'value']);
  assert.deepEqual(code(maSciNotation, { value: '1e2000' }), ['above_max', 'value']);
  assert.deepEqual(code(maSciNotation, { value: '1', sigfigs: '11' }), ['invalid_option', 'sigfigs']);
});

// ---- 5. Roman numerals -------------------------------------------------------------------

test('roman: both directions and place values', () => {
  const v = maRoman({ mode: 'toRoman', number: 1987 }).values;
  assert.equal(v.headline, 'MCMLXXXVII');
  assert.equal(v.expanded, 'M (1000) + CM (900) + LXXX (80) + VII (7)');
  assert.equal(v.letters, 10);
  assert.equal(maRoman({ mode: 'toRoman', number: 3999 }).values.roman, 'MMMCMXCIX');
  assert.equal(maRoman({ mode: 'toRoman', number: 4 }).values.roman, 'IV');
  const f = maRoman({ mode: 'fromRoman', roman: 'mmxxvi' }).values;
  assert.equal(f.headline, '2026');
  assert.equal(f.number, 2026);
  assert.equal(maRoman({ mode: 'fromRoman', roman: 'XLIX' }).values.number, 49);
});

test('roman: the chart lists the common numerals, each read back as its number', () => {
  const { chart } = maRoman({ mode: 'toRoman', number: 2026 }).values;
  assert.equal(chart.length, 39);
  for (const { number, roman } of chart) assert.equal(maRoman({ mode: 'fromRoman', roman }).values.number, number, roman);
  const of = (n) => chart.find((x) => x.number === n).roman;
  assert.deepEqual([4, 9, 12, 19, 40, 90, 400, 900].map(of), ['IV', 'IX', 'XII', 'XIX', 'XL', 'XC', 'CD', 'CM']);
});

test('roman: invalid numerals and numbers', () => {
  for (const r of ['IIII', 'IC', 'VV', 'MMMM', 'ABC', 'XM']) assert.deepEqual(code(maRoman, { mode: 'fromRoman', roman: r }), ['invalid_roman', 'roman'], r);
  assert.deepEqual(code(maRoman, { mode: 'toRoman', number: 0 }), ['below_min', 'number']);
  assert.deepEqual(code(maRoman, { mode: 'toRoman', number: 4000 }), ['above_max', 'number']);
  assert.deepEqual(code(maRoman, { mode: 'toRoman', number: 2.5 }), ['not_an_integer', 'number']);
});

// ---- 6. GCF and LCM ------------------------------------------------------------------------

test('gcf and lcm: 12, 18, 30; 48 and 18 with Euclid; coprime', () => {
  const v = maGcfLcm({ numbers: '12, 18, 30' }).values;
  assert.equal(v.gcf, 6);
  assert.equal(v.lcm, '180');
  assert.equal(v.lcmWorking, '2² x 3² x 5 = 180');
  assert.equal(v.rows[0].factors, '2² x 3');
  const t = maGcfLcm({ numbers: '48 18' }).values;
  assert.equal(t.gcf, 6);
  assert.equal(t.lcm, '144'); // 48 x 18 / 6 = 144
  assert.equal(t.euclid, '48 = 2 x 18 + 12; 18 = 1 x 12 + 6; 12 = 2 x 6 + 0');
  const c = maGcfLcm({ numbers: '8 9 25' }).values;
  assert.equal(c.gcf, 1);
  assert.equal(c.lcm, '1,800');
  // the LCM is exact beyond 2^53
  assert.equal(maGcfLcm({ numbers: '999999999989, 999999999959' }).values.lcm, '999,999,999,948,000,000,000,451');
});

test('gcf and lcm: bad input codes', () => {
  assert.deepEqual(code(maGcfLcm, { numbers: '12' }), ['too_few_items', 'numbers']);
  assert.deepEqual(code(maGcfLcm, { numbers: '1 2 3 4 5 6 7' }), ['too_many_items', 'numbers']);
  assert.deepEqual(code(maGcfLcm, { numbers: '12, 0' }), ['below_min', 'numbers']);
  assert.deepEqual(code(maGcfLcm, { numbers: '12, -4' }), ['below_min', 'numbers']);
  assert.deepEqual(code(maGcfLcm, { numbers: '12, 4.5' }), ['not_an_integer', 'numbers']);
  assert.deepEqual(code(maGcfLcm, { numbers: '12, x' }), ['not_a_number', 'numbers']);
  assert.deepEqual(code(maGcfLcm, { numbers: '12, 2000000000000' }), ['above_max', 'numbers']);
});

// ---- 7. prime factorization -----------------------------------------------------------------

test('prime factors: 360, 97, 1234567890 and a 12 digit prime', () => {
  const v = maPrimeFactors({ n: 360 }).values;
  assert.equal(v.exponentForm, '2³ x 3² x 5');
  assert.equal(v.productForm, '2 x 2 x 2 x 3 x 3 x 5');
  assert.equal(v.divisors, 24); // 4 x 3 x 2
  assert.equal(v.sumDivisors, 1170); // 15 x 13 x 6
  assert.equal(v.rows.length, 6);
  assert.deepEqual(v.rows[3], { number: '45', prime: '3', quotient: '15' });
  const p = maPrimeFactors({ n: 97 }).values;
  assert.equal(p.isPrime, 'Yes: 97 is a prime number');
  assert.equal(p.divisorList, '1, 97');
  const l = maPrimeFactors({ n: 1234567890 }).values;
  assert.equal(l.exponentForm, '2 x 3² x 5 x 3,607 x 3,803');
  assert.equal(l.divisors, 48);
  assert.equal(maPrimeFactors({ n: 999999999989 }).values.divisors, 2);
  assert.equal(maPrimeFactors({ n: 1e12 }).values.exponentForm, '2¹² x 5¹²');
  assert.equal(maPrimeFactors({ n: 1e12 }).values.divisorList, null); // 169 divisors
});

test('prime factors: bad input codes', () => {
  assert.deepEqual(code(maPrimeFactors, { n: 1 }), ['below_min', 'n']);
  assert.deepEqual(code(maPrimeFactors, { n: 1e12 + 1 }), ['above_max', 'n']);
  assert.deepEqual(code(maPrimeFactors, { n: 10.5 }), ['not_an_integer', 'n']);
});

// ---- 8. roots ------------------------------------------------------------------------------

test('roots: √72 = 6√2, ∛-72 = -2∛9, √144, √-16, decimals', () => {
  const v = maRoot({ x: 72, n: 2 }).values;
  assert.equal(v.root, '8.485281374');
  assert.equal(v.simplified, '6√2');
  assert.equal(v.between, 'Between 8² = 64 and 9² = 81');
  assert.equal(v.cbrt, '4.160167646');
  const c = maRoot({ x: -72, n: 3 }).values;
  assert.equal(c.root, '-4.160167646');
  assert.equal(c.simplified, '-2∛9');
  const p = maRoot({ x: 144, n: 2 }).values;
  assert.equal(p.root, '12');
  assert.equal(p.perfect, 'Yes: 144 = 12²');
  assert.equal(maRoot({ x: -16, n: 2 }).values.root, '4i');
  assert.equal(maRoot({ x: -8, n: 2 }).values.simplified, '2i√2');
  assert.equal(maRoot({ x: 32, n: 5 }).values.root, '2');
  assert.equal(maRoot({ x: 80, n: 4 }).values.simplified, '2∜5'); // 80 = 2⁴ x 5
  assert.equal(maRoot({ x: 2.5, n: 2 }).values.simplified, null);
  assert.equal(maRoot({ x: 2.5, n: 2 }).values.root, '1.58113883');
});

test('roots: bad input codes', () => {
  assert.deepEqual(code(maRoot, { x: -16, n: 4 }), ['below_min', 'x']);
  assert.deepEqual(code(maRoot, { x: 16, n: 1 }), ['below_min', 'n']);
  assert.deepEqual(code(maRoot, { x: 16, n: 21 }), ['above_max', 'n']);
  assert.deepEqual(code(maRoot, { x: 2e12, n: 2 }), ['above_max', 'x']);
});

// ---- 9. long division -------------------------------------------------------------------------

test('long division: 723 ÷ 5 = 144 R 3 with the steps', () => {
  const v = maLongDivision({ dividend: 723, divisor: 5, places: 0 }).values;
  assert.equal(v.headline, '144 R 3');
  assert.equal(v.mixed, '144 3/5');
  assert.equal(v.decimal, '144.6');
  assert.equal(v.check, '144 x 5 + 3 = 723');
  assert.deepEqual(v.rows.map((r) => [r.number, r.fits, r.remainder]), [[7, 1, 2], [22, 4, 2], [23, 4, 3]]);
});

test('long division: decimals, leading zero steps skipped, dividend below divisor', () => {
  const d = maLongDivision({ dividend: 100, divisor: 3, places: 2 }).values;
  assert.equal(d.headline, '33.33');
  assert.equal(d.decimal, '33.(3)');
  assert.equal(d.rows.length, 4);
  const t = maLongDivision({ dividend: 4567, divisor: 12, places: 0 }).values;
  assert.equal(t.headline, '380 R 7');
  assert.equal(t.decimal, '380.58(3)');
  assert.equal(t.rows[0].number, 45);
  const s = maLongDivision({ dividend: 3, divisor: 5, places: 1 }).values;
  assert.equal(s.headline, '0.6');
  assert.equal(s.mixed, '3/5');
  assert.equal(maLongDivision({ dividend: 20, divisor: 4, places: 0 }).values.headline, '5');
  assert.deepEqual(code(maLongDivision, { dividend: 5, divisor: 0, places: 0 }), ['below_min', 'divisor']);
  assert.deepEqual(code(maLongDivision, { dividend: 5, divisor: 2, places: 11 }), ['above_max', 'places']);
});

// ---- 10. ratio ------------------------------------------------------------------------------------

test('ratio: simplify, solve, share', () => {
  const s = maRatio({ mode: 'simplify', a: 12, b: 18 }).values;
  assert.equal(s.headline, '2 : 3');
  assert.equal(s.unit, '1 : 1.5');
  assert.equal(s.shares, '40% : 60%');
  assert.equal(maRatio({ mode: 'simplify', a: 1.5, b: 2.5 }).values.simplified, '3 : 5');
  assert.equal(maRatio({ mode: 'simplify', a: 1.5, b: 2.5 }).values.unit, '1 : 1.6667');
  const p = maRatio({ mode: 'solve', a: 2, b: 3, c: 10 }).values;
  assert.equal(p.headline, 'x = 15');
  assert.equal(p.partA, null);
  const t = maRatio({ mode: 'scale', a: 2, b: 3, total: 100 }).values;
  assert.equal(t.headline, '40 and 60');
  assert.equal(t.onePart, '20');
  assert.equal(t.x, null);
  assert.deepEqual(code(maRatio, { mode: 'simplify', a: 0, b: 3 }), ['below_min', 'a']);
  assert.deepEqual(code(maRatio, { mode: 'solve', a: 2, b: 3 }), ['required', 'c']);
  assert.deepEqual(code(maRatio, { mode: 'mix', a: 2, b: 3 }), ['invalid_option', 'mode']);
});

// ---- 11. percent error -------------------------------------------------------------------------------

test('percent error: 52 vs 50 is 4%; gravity 9.6 vs 9.81', () => {
  const v = maPercentError({ measured: 52, actual: 50 }).values;
  assert.equal(v.percentError, 4);
  assert.equal(v.signed, '+4%');
  assert.equal(v.relative, '0.04');
  const g = maPercentError({ measured: 9.6, actual: 9.81 }).values;
  assert.equal(g.percentError, 2.1407); // 0.21 / 9.81 = 0.0214067
  assert.equal(g.absolute, '0.21');
  assert.equal(g.signed, '-2.1407%');
  assert.equal(g.direction, 'Below the true value');
  assert.equal(maPercentError({ measured: -9, actual: -10 }).values.percentError, 10);
  assert.deepEqual(code(maPercentError, { measured: 5, actual: 0 }), ['division_by_zero', 'actual']);
});

// ---- 12. completing the square ---------------------------------------------------------------------------

test('completing the square: 2x² + 6x + 1 = 2(x + 1.5)² - 3.5', () => {
  const v = maCompleteSquare({ a: 2, b: 6, c: 1 }).values;
  assert.equal(v.vertexForm, '2(x + 1.5)² - 3.5');
  assert.equal(v.fractionForm, '2(x + 3/2)² - 7/2');
  assert.equal(v.vertex, '(-1.5, -3.5)');
  assert.equal(v.extreme, 'Minimum value -3.5 at x = -1.5');
  assert.equal(v.rows[1].working, '2(x² + 3x) + 1');
  assert.equal(v.rows[3].working, '2(x² + 3x + 2.25 - 2.25) + 1');
  const n = maCompleteSquare({ a: 1, b: -4, c: 7 }).values;
  assert.equal(n.vertexForm, '(x - 2)² + 3');
  assert.equal(n.fractionForm, null);
  assert.equal(n.roots, 'No real roots: (x - h)² would have to be negative');
  const m = maCompleteSquare({ a: -1, b: 5, c: -4 }).values;
  assert.equal(m.vertexForm, '-(x - 2.5)² + 2.25');
  assert.equal(m.extreme, 'Maximum value 2.25 at x = 2.5');
  assert.equal(maCompleteSquare({ a: 1, b: 0, c: -9 }).values.vertexForm, 'x² - 9');
  assert.equal(maCompleteSquare({ a: 1, b: 1, c: 0 }).values.vertexForm, '(x + 0.5)² - 0.25');
  assert.equal(maCompleteSquare({ a: 3, b: 2, c: 0 }).values.vertexForm, '3(x + 1/3)² - 1/3');
  assert.deepEqual(code(maCompleteSquare, { a: 0, b: 2, c: 1 }), ['division_by_zero', 'a']);
});

// ---- 13. decimal to fraction ---------------------------------------------------------------------------------

test('decimal to fraction: terminating, repeating, negative, 0.(9)', () => {
  const v = maDecimalToFraction({ decimal: '0.625' }).values;
  assert.equal(v.fraction, '5/8');
  assert.equal(v.unsimplified, '625/1000');
  assert.equal(v.gcf, 125);
  const r = maDecimalToFraction({ decimal: '0.1', repeat: '6' }).values;
  assert.equal(r.fraction, '1/6');
  assert.equal(r.unsimplified, '15/90');
  assert.equal(r.decimal, '0.1(6)');
  assert.equal(maDecimalToFraction({ decimal: '0.(3)' }).values.fraction, '1/3');
  assert.equal(maDecimalToFraction({ decimal: '0.(142857)' }).values.fraction, '1/7');
  const n = maDecimalToFraction({ decimal: '-2.(36)' }).values;
  assert.equal(n.fraction, '-26/11');
  assert.equal(n.mixed, '-2 4/11');
  assert.equal(maDecimalToFraction({ decimal: '0', repeat: '9' }).values.fraction, '1');
  assert.equal(maDecimalToFraction({ decimal: '2.375' }).values.mixed, '2 3/8');
  assert.equal(maDecimalToFraction({ decimal: '7' }).values.fraction, '7');
  assert.deepEqual(code(maDecimalToFraction, { decimal: '1.2.3' }), ['not_a_number', 'decimal']);
  assert.deepEqual(code(maDecimalToFraction, { decimal: '0.1', repeat: '6a' }), ['not_a_number', 'repeat']);
  assert.deepEqual(code(maDecimalToFraction, { decimal: '0.1234567890123' }), ['too_long', 'decimal']);
});

// ---- 14. exponents -------------------------------------------------------------------------------------------------

test('exponent: whole, negative, fractional, decimal, huge, not real', () => {
  const v = maExponent({ base: 2, exponent: '10' }).values;
  assert.equal(v.result, '1,024');
  assert.equal(v.digits, 4);
  assert.equal(v.scientific, '1.024 x 10^3');
  const n = maExponent({ base: 2, exponent: '-3' }).values;
  assert.equal(n.result, '0.125');
  assert.equal(n.exact, '1/8');
  const f = maExponent({ base: 8, exponent: '2/3' }).values;
  assert.equal(f.result, '4');
  assert.equal(f.exact, '8^(2/3) = (∛8)^2 = 4');
  assert.equal(maExponent({ base: 1.05, exponent: '30' }).values.result, '4.321942375');
  assert.equal(maExponent({ base: 9, exponent: '0.5' }).values.result, '3');
  assert.equal(maExponent({ base: -8, exponent: '1/3' }).values.result, '-2');
  assert.equal(maExponent({ base: -2, exponent: '3' }).values.result, '-8');
  assert.equal(maExponent({ base: 10, exponent: '500' }).values.result, '1 x 10^500');
  assert.equal(maExponent({ base: 10, exponent: '500' }).values.digits, 501);
  assert.equal(maExponent({ base: 2, exponent: '100' }).values.exact, '1,267,650,600,228,229,401,496,703,205,376');
  assert.equal(maExponent({ base: 0, exponent: '0' }).values.result, '1');
  assert.equal(maExponent({ base: -4, exponent: '0.5' }).values.result, 'Not a real number');
  assert.deepEqual(code(maExponent, { base: 0, exponent: '-1' }), ['division_by_zero', 'base']);
  assert.deepEqual(code(maExponent, { base: 2, exponent: 'x' }), ['invalid_fraction', 'exponent']);
  assert.deepEqual(code(maExponent, { base: 2, exponent: '20000' }), ['above_max', 'exponent']);
});

// ---- tools: defaults and examples reproduce the answers ---------------------------------------------------------------

test('tools: 14 maths tools, defaults and the answer figures', () => {
  assert.equal(TOOLS().length, 14);
  assert.equal(runEx('fraction-calculator').values.result, '9/4');
  assert.equal(runEx('fraction-calculator', 'divide-negative').values.result, '-2/3');
  assert.equal(runEx('quadratic-equation-solver', 'irrational').values.exact, 'x = 1 ± √2');
  assert.equal(runEx('pythagorean-theorem-calculator', 'leg-inches').values.missing, '5 in');
  assert.equal(runEx('scientific-notation-converter', 'avogadro-decimal').values.headline, '602,200,000,000,000,000,000,000');
  assert.equal(runEx('roman-numeral-converter', 'year-1987').values.headline, 'MCMLXXXVII');
  assert.equal(runEx('roman-numeral-converter', 'read-mmxxvi').values.headline, '2026');
  assert.equal(runEx('gcf-lcm-calculator', 'two-numbers').values.lcm, '144');
  assert.equal(runEx('prime-factorization-calculator').values.exponentForm, '2³ x 3² x 5');
  assert.equal(runEx('square-root-calculator').values.simplified, '6√2');
  assert.equal(runEx('long-division-calculator').values.headline, '144 R 3');
  assert.equal(runEx('ratio-calculator', 'share').values.headline, '40 and 60');
  assert.equal(runEx('percent-error-calculator', 'gravity').values.percentError, 2.1407);
  assert.equal(runEx('completing-the-square-calculator').values.vertexForm, '2(x + 1.5)² - 3.5');
  assert.equal(runEx('decimal-to-fraction-converter', 'repeating').values.fraction, '1/6');
  assert.equal(runEx('decimal-to-fraction-converter').values.fraction, '5/8');
  assert.equal(runEx('exponent-calculator', 'fractional').values.result, '4');
  // the optional repeat box left empty
  assert.equal(runTool(tool('decimal-to-fraction-converter'), { decimal: '0.5', repeat: '' }).values.fraction, '1/2');
});
