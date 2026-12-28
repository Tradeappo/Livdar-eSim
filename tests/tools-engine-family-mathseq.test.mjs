// Family mathseq: engine values checked by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  xbGeometric, xbFibonacci, xbReciprocal, xbClockAngle, xbPascal, xbConvolution, xbPlaceValue,
  xbSubsets, xbSumProduct, xbTriangular, xbBinomial, xbSciBig, xbGroupIndian, xbParseWhole, xbShowQ,
} from '../lib/tools-engine/families/mathseq/engines.js';
import { TOOLS } from '../lib/tools-engine/families/mathseq/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { exampleResults } from '../lib/tools-engine/examples.js';

const code = (fn, input) => {
  try { fn(input); } catch (e) { return [e.code, e.field]; }
  return null;
};
const runEx = (slug, id) => {
  const t = TOOLS().find((x) => x.slug === slug);
  const d = resolveDefaults(t, { today: '2027-01-15', localZone: 'Europe/Berlin' });
  const ex = id ? t.examples.find((e) => e.id === id).input : {};
  return runTool(t, { ...d, ...ex });
};

test('helpers: binomial, scientific BigInt, Indian grouping, whole number parsing', () => {
  assert.equal(xbBinomial(7, 3), 35n);
  assert.equal(xbBinomial(52, 5), 2598960n);
  assert.equal(xbBinomial(4, 5), 0n);
  assert.equal(xbSciBig(2n ** 1000n), '1.071509 x 10^301');
  assert.equal(xbSciBig(-12345678n, 1n, 3), '-1.23 x 10^7');
  assert.equal(xbSciBig(1n, 3n), '3.333333 x 10^-1');
  assert.equal(xbSciBig(9999999n, 1n, 3), '1 x 10^7'); // rounds up to the next power
  assert.equal(xbGroupIndian('12345678'), '1,23,45,678');
  assert.equal(xbGroupIndian('100000'), '1,00,000');
  assert.equal(xbGroupIndian('999'), '999');
  assert.equal(xbParseWhole('1,000,000', 'x'), 1000000n);
  assert.equal(xbParseWhole('12.0', 'x'), 12n);
  assert.deepEqual(code(() => xbParseWhole('-5', 'x')), ['negative_value', 'x']);
  assert.deepEqual(code(() => xbParseWhole('2.5', 'x')), ['not_an_integer', 'x']);
  assert.deepEqual(code(() => xbParseWhole('abc', 'x')), ['not_a_number', 'x']);
  assert.equal(xbShowQ({ n: 1n, d: 3n }), '1/3');
  assert.equal(xbShowQ({ n: 7n, d: 8n }), '0.875');
});

test('geometric sequence: nth term, sums, infinite sum, exact fractions', () => {
  const a = xbGeometric({ a1: '3', r: '2', n: 10 }).values;
  assert.equal(a.nth, '1,536'); // 3 x 2^9
  assert.equal(a.sum, '3,069'); // 3 x (2^10 - 1)
  assert.equal(a.infinite, null);
  assert.equal(a.convergence, 'diverges');
  assert.equal(a.nthWorking, 'a₁₀ = 3 x 2^9 = 3 x 512 = 1,536');
  assert.equal(a.rows.length, 10);
  assert.deepEqual(a.rows[3], { k: 4, term: '24', decimal: '24', partial: '45' });
  const h = xbGeometric({ a1: '1', r: '1/2', n: 8 }).values;
  assert.equal(h.nth, '0.0078125'); // 1/128
  assert.equal(h.sum, '1.9921875'); // 255/128
  assert.equal(h.infinite, '2');
  const t = xbGeometric({ a1: '1', r: '1/3', n: 4 }).values;
  assert.equal(t.nth, '1/27');
  assert.equal(t.nthDecimal, '0.037037037');
  assert.equal(t.sum, '40/27');
  assert.equal(t.infinite, '1.5'); // 1 / (2/3)
  const neg = xbGeometric({ a1: '5', r: '-3', n: 6 }).values;
  assert.equal(neg.nth, '-1,215');
  assert.equal(neg.sum, '-910'); // 5 - 15 + 45 - 135 + 405 - 1215
  const one = xbGeometric({ a1: '4', r: '1', n: 5 }).values;
  assert.equal(one.sum, '20');
  assert.equal(one.sumWorking, 'S₅ = n x a₁ = 5 x 4 = 20');
  const big = xbGeometric({ a1: '1', r: '2', n: 1000 }).values;
  assert.equal(big.nth, '5.357543 x 10^300'); // 2^999
  assert.equal(big.rows.length, 30);
  assert.deepEqual(code(xbGeometric, { a1: '1', r: '2', n: 0 }), ['below_min', 'n']);
  assert.deepEqual(code(xbGeometric, { a1: '1', r: '2', n: 1001 }), ['above_max', 'n']);
  assert.deepEqual(code(xbGeometric, { a1: 'x', r: '2', n: 3 }), ['invalid_fraction', 'a1']);
  assert.deepEqual(code(xbGeometric, { a1: '1', r: '1/0', n: 3 }), ['division_by_zero', 'r']);
});

test('Fibonacci: exact values, sums, checking a number', () => {
  const f = xbFibonacci({ mode: 'nth', n: 12 }).values;
  assert.equal(f.value, '144');
  assert.equal(f.sum, '376'); // F(14) - 1 = 377 - 1
  assert.equal(f.parity, 'even');
  assert.equal(f.working, 'F(12) = F(11) + F(10) = 89 + 55 = 144');
  assert.equal(f.rows.length, 13);
  const h = xbFibonacci({ mode: 'nth', n: 100 }).values;
  assert.equal(h.value, '354,224,848,179,261,915,075');
  assert.equal(h.digits, 21);
  assert.equal(h.ratio, '1.6180339887');
  assert.equal(h.rows.length, 20);
  assert.equal(xbFibonacci({ mode: 'nth', n: 0 }).values.value, '0');
  assert.equal(xbFibonacci({ mode: 'nth', n: 2000 }).values.digits, 418);
  const c = xbFibonacci({ mode: 'check', number: '144' }).values;
  assert.equal(c.index, 12);
  assert.equal(c.test, '5 x 144² + 4 = 103,684 = 322², a perfect square');
  assert.equal(c.above, 'F(13) = 233');
  const no = xbFibonacci({ mode: 'check', number: '150' }).values;
  assert.equal(no.index, null);
  assert.equal(no.headline, 'No: 150 lies between F(12) = 144 and F(13) = 233');
  assert.equal(xbFibonacci({ mode: 'check', number: '0' }).values.index, 0);
  assert.equal(xbFibonacci({ mode: 'check', number: '1' }).values.headline, 'Yes: 1 is F(1) and F(2), a Fibonacci number');
  assert.equal(xbFibonacci({ mode: 'check', number: '13' }).values.test, '5 x 13² - 4 = 841 = 29², a perfect square');
  assert.equal(xbFibonacci({ mode: 'check', number: '354224848179261915075' }).values.index, 100);
  assert.deepEqual(code(xbFibonacci, { mode: 'nth', n: 2001 }), ['above_max', 'n']);
  assert.deepEqual(code(xbFibonacci, { mode: 'check', number: '-3' }), ['negative_value', 'number']);
  assert.deepEqual(code(xbFibonacci, { mode: 'x', n: 3 }), ['invalid_option', 'mode']);
});

test('reciprocal: fractions, mixed numbers, decimals, negatives, zero', () => {
  const m = xbReciprocal({ value: '2 1/2' }).values;
  assert.equal(m.reciprocal, '2/5');
  assert.equal(m.decimal, '0.4');
  assert.equal(m.rows[1].working, '1 ÷ (5/2) = 2/5');
  const d = xbReciprocal({ value: '0.25' }).values;
  assert.equal(d.reciprocal, '4');
  assert.equal(d.rows[0].working, '0.25 = 25/100 = 1/4 (simplified)');
  const n = xbReciprocal({ value: '-7' }).values;
  assert.equal(n.reciprocal, '-1/7');
  assert.equal(n.repeating, '-0.(142857)');
  assert.equal(n.decimal, '-0.1428571429');
  const t = xbReciprocal({ value: '0.3' }).values;
  assert.equal(t.reciprocal, '10/3');
  assert.equal(t.mixed, '3 1/3');
  assert.equal(t.repeating, '3.(3)');
  assert.equal(xbReciprocal({ value: '-3/4' }).values.reciprocal, '-4/3');
  assert.deepEqual(code(xbReciprocal, { value: '0' }), ['division_by_zero', 'value']);
  assert.deepEqual(code(xbReciprocal, { value: 'abc' }), ['invalid_fraction', 'value']);
});

test('clock angle: angle at a time and times for an angle', () => {
  const a = xbClockAngle({ mode: 'angle', hour: 3, minute: 15, second: 0 }).values;
  assert.deepEqual(a.angle, { n: 7.5, u: '°' });
  assert.deepEqual(a.reflex, { n: 352.5, u: '°' });
  assert.deepEqual(a.hourHand, { n: 97.5, u: '°' });
  assert.equal(a.kind, 'acute');
  assert.deepEqual(xbClockAngle({ mode: 'angle', hour: 9, minute: 0, second: 0 }).values.angle, { n: 90, u: '°' });
  assert.equal(xbClockAngle({ mode: 'angle', hour: 18, minute: 0, second: 0 }).values.kind, 'straight');
  // 21:45:30: hour hand 270 + 22.5 + 0.25 = 292.75, minute hand 270 + 3 = 273.
  assert.deepEqual(xbClockAngle({ mode: 'angle', hour: 21, minute: 45, second: 30 }).values.angle, { n: 19.75, u: '°' });
  // 12:40: hour hand 20, minute hand 240, difference 220, smaller angle 140.
  assert.deepEqual(xbClockAngle({ mode: 'angle', hour: 12, minute: 40, second: 0 }).values.angle, { n: 140, u: '°' });
  const t = xbClockAngle({ mode: 'times', hour: 3, angle: 90 }).values;
  assert.equal(t.times, '3:00:00 and 3:32:43.6'); // m = 0 and 360/11
  assert.equal(t.exact, '0 min and 32 8/11 min');
  // The times asked for lead the page, not the 90° typed in (audit of 28 December 2026).
  const ex = exampleResults(TOOLS().find((x) => x.slug === 'clock-angle-calculator'));
  assert.equal(ex.find((e) => e.id === 'right-angles').resultText, 'Times with this angle: 3:00:00 and 3:32:43.6');
  assert.equal(ex.find((e) => e.id === 'quarter-past-three').resultText, 'Angle between the hands: 7.5 °');
  assert.equal(xbClockAngle({ mode: 'times', hour: 3, angle: 0 }).values.times, '3:16:21.8'); // 180/11 min
  assert.equal(xbClockAngle({ mode: 'times', hour: 11, angle: 0 }).values.times, 'none');
  assert.deepEqual(code(xbClockAngle, { mode: 'angle', hour: 24, minute: 0, second: 0 }), ['above_max', 'hour']);
  assert.deepEqual(code(xbClockAngle, { mode: 'times', hour: 3, angle: 181 }), ['above_max', 'angle']);
});

test("Pascal's triangle: rows, coefficients, Pascal's rule, expansion", () => {
  const p = xbPascal({ rows: 8, n: 7, k: 3 }).values;
  assert.equal(p.coefficient, '35');
  assert.equal(p.rule, 'C(7, 3) = C(6, 2) + C(6, 3) = 15 + 20 = 35');
  assert.equal(p.row, '1 7 21 35 35 21 7 1');
  assert.equal(p.rowSum, '2⁷ = 128');
  assert.equal(p.term, '35x⁴y³');
  assert.equal(p.rows[7].entries, '1 7 21 [35] 35 21 7 1');
  assert.equal(p.rows[4].entries, '1 4 6 4 1');
  assert.equal(p.rows[7].sum, 128);
  assert.equal(xbPascal({ rows: 3, n: 2, k: 1 }).values.expansion, '(x + y)² = x² + 2xy + y²');
  assert.equal(xbPascal({ rows: 3, n: 0, k: 0 }).values.expansion, '(x + y)⁰ = 1');
  assert.equal(xbPascal({ rows: 3, n: 52, k: 5 }).values.coefficient, '2,598,960');
  const big = xbPascal({ rows: 1, n: 1000, k: 500 }).values;
  assert.equal(big.digits, 300);
  assert.equal(big.row, null);
  assert.equal(xbPascal({ rows: 30, n: 29, k: 14 }).values.coefficient, '77,558,760');
  assert.deepEqual(code(xbPascal, { rows: 8, n: 7, k: 8 }), ['above_max', 'k']);
  assert.deepEqual(code(xbPascal, { rows: 31, n: 7, k: 3 }), ['above_max', 'rows']);
});

test('convolution: full, same, valid, polynomial check', () => {
  const c = xbConvolution({ a: '1, 2, 3', b: '0, 1, 0.5', mode: 'full' }).values;
  assert.equal(c.result, '0, 1, 2.5, 4, 1.5');
  assert.equal(c.rows[2].terms, '1 x 0.5 + 2 x 1 + 3 x 0');
  assert.equal(c.polynomial, '(1 + 2x + 3x²) x (x + 0.5x²) = x + 2.5x² + 4x³ + 1.5x⁴');
  assert.equal(c.sumCheck, '9 = 6 x 1.5');
  assert.equal(xbConvolution({ a: '1, 2, 3', b: '0, 1, 0.5', mode: 'same' }).values.result, '1, 2.5, 4');
  assert.equal(xbConvolution({ a: '1, 2, 3', b: '0, 1, 0.5', mode: 'valid' }).values.result, '2.5');
  const s = xbConvolution({ a: '3, 6, 9, 6, 3', b: '0.25, 0.5, 0.25', mode: 'same' }).values;
  assert.equal(s.result, '3, 6, 7.5, 6, 3');
  assert.equal(s.fullLength, 7);
  assert.equal(xbConvolution({ a: '1 4 9 16', b: '1 -1', mode: 'valid' }).values.result, '3, 5, 7');
  assert.equal(xbConvolution({ a: '0.1; 0,2', b: '3', mode: 'full' }).values.result, '0.3, 0.6'); // decimal commas
  assert.deepEqual(code(xbConvolution, { a: '1, x', b: '1', mode: 'full' }), ['not_a_number', 'a']);
  assert.deepEqual(code(xbConvolution, { a: Array.from({ length: 51 }, () => 1).join(','), b: '1', mode: 'full' }), ['too_many_items', 'a']);
  assert.deepEqual(code(xbConvolution, { a: '1', b: '1', mode: 'circular' }), ['invalid_option', 'mode']);
});

test('place value: digit lookup, place lookup, Indian system', () => {
  const p = xbPlaceValue({ number: '3,456.78', system: 'intl', find: 'digit', digit: '5', place: '1' }).values;
  assert.equal(p.place, 'tens');
  assert.equal(p.value, '50');
  assert.equal(p.headline, '5 is in the tens place, value 50');
  assert.deepEqual(p.rows[5], { digit: 8, place: 'hundredths', period: 'decimals', placeValue: '0.01', power: '10^-2', value: '0.08' });
  const twice = xbPlaceValue({ number: '5,050', system: 'intl', find: 'digit', digit: '5', place: '1' }).values;
  assert.equal(twice.occurrences, 2);
  assert.equal(twice.headline, '5 is in the thousands place, value 5,000; tens place, value 50');
  const ind = xbPlaceValue({ number: '12345678', system: 'indian', find: 'place', digit: '5', place: '5' }).values;
  assert.equal(ind.headline, '3 is the digit in the lakhs place, value 3,00,000');
  assert.equal(ind.indian, '1,23,45,678');
  assert.equal(ind.rows[0].place, 'crores');
  const intlBig = xbPlaceValue({ number: '12345678', system: 'intl', find: 'place', digit: '5', place: '7' }).values;
  assert.equal(intlBig.headline, '1 is the digit in the ten millions place, value 10,000,000');
  const none = xbPlaceValue({ number: '3,456.78', system: 'intl', find: 'place', digit: '5', place: '-3' }).values;
  assert.equal(none.value, '0');
  assert.equal(xbPlaceValue({ number: '0.625', system: 'intl', find: 'place', digit: '5', place: '-1' }).values.value, '0.6');
  assert.equal(xbPlaceValue({ number: '1,204', system: 'intl', find: 'digit', digit: '9', place: '1' }).values.headline, 'The digit 9 does not appear in 1,204');
  assert.deepEqual(code(xbPlaceValue, { number: '1234567890123456', find: 'digit', digit: '5', place: '1' }), ['above_max', 'number']);
  assert.deepEqual(code(xbPlaceValue, { number: '0.1234567891', find: 'digit', digit: '5', place: '1' }), ['too_long', 'number']);
  assert.deepEqual(code(xbPlaceValue, { number: '12a', find: 'digit', digit: '5', place: '1' }), ['not_a_number', 'number']);
  assert.deepEqual(code(xbPlaceValue, { number: '12', find: 'digit', digit: '5', place: '15' }), ['invalid_option', 'place']);
});

test('subsets: counts, proper subsets, listing, duplicates', () => {
  const c = xbSubsets({ mode: 'count', n: 5, k: 2 }).values;
  assert.equal(c.subsets, 32);
  assert.equal(c.proper, 31);
  assert.equal(c.nonEmptyProper, 30);
  assert.equal(c.ofSizeK, 10);
  assert.deepEqual(c.rows.map((r) => r.count), [1, 5, 10, 10, 5, 1]);
  assert.equal(xbSubsets({ mode: 'count', n: 50, k: 25 }).values.subsets, 1125899906842624);
  assert.equal(xbSubsets({ mode: 'count', n: 50, k: 25 }).values.ofSizeK, 126410606437752);
  assert.equal(xbSubsets({ mode: 'count', n: 3, k: 5 }).values.ofSizeK, 0);
  const l = xbSubsets({ mode: 'list', items: 'a, b, c', k: 2 }).values;
  assert.equal(l.powerSet, '{∅, {a}, {b}, {c}, {a, b}, {a, c}, {b, c}, {a, b, c}}');
  assert.equal(l.rows[2].subsets, '{a, b}, {a, c}, {b, c}');
  const d = xbSubsets({ mode: 'list', items: '{x, y, x}', k: 1 }).values;
  assert.equal(d.elements, 2);
  assert.equal(d.duplicates, 1);
  assert.equal(d.subsets, 4);
  const e = xbSubsets({ mode: 'list', items: '{}', k: 0 }).values;
  assert.equal(e.subsets, 1);
  assert.equal(e.proper, 0);
  assert.equal(e.nonEmptyProper, null);
  assert.deepEqual(code(xbSubsets, { mode: 'list', items: 'a,b,c,d,e,f,g,h,i,j,k', k: 1 }), ['too_many_items', 'items']);
  assert.deepEqual(code(xbSubsets, { mode: 'count', n: 51, k: 1 }), ['above_max', 'n']);
});

test('sum and product: real, irrational, equal and complex pairs', () => {
  const w = xbSumProduct({ sum: 10, product: 21 }).values;
  assert.equal(w.numbers, '7 and 3');
  assert.equal(w.discriminant, 16);
  assert.equal(w.exact, null);
  assert.equal(w.equation, 't² - 10t + 21 = 0');
  const i = xbSumProduct({ sum: 6, product: 7 }).values;
  assert.equal(i.exact, '3 ± √2');
  assert.equal(i.numbers, '4.414214 and 1.585786');
  assert.equal(xbSumProduct({ sum: 5, product: 3 }).values.exact, '(5 ± √13) / 2');
  const c = xbSumProduct({ sum: 2, product: 5 }).values;
  assert.equal(c.numbers, '1 + 2i and 1 - 2i');
  assert.equal(c.exact, '1 ± 2i');
  assert.equal(c.nature, 'complex');
  assert.equal(xbSumProduct({ sum: 0, product: 1 }).values.exact, '± i');
  assert.equal(xbSumProduct({ sum: 1, product: 1 }).values.exact, '(1 ± √3i) / 2');
  const e = xbSumProduct({ sum: 8, product: 16 }).values;
  assert.equal(e.nature, 'equal');
  assert.equal(e.numbers, '4 and 4');
  const n = xbSumProduct({ sum: -1, product: -6 }).values;
  assert.equal(n.numbers, '2 and -3');
  assert.equal(n.equation, 't² + t - 6 = 0');
  assert.equal(xbSumProduct({ sum: 0.5, product: -0.5 }).values.numbers, '1 and -0.5');
  assert.deepEqual(code(xbSumProduct, { sum: 1e6 + 1, product: 1 }), ['above_max', 'sum']);
});

test('triangular numbers: nth, test, inverse, neighbours', () => {
  const t = xbTriangular({ mode: 'nth', n: 10 }).values;
  assert.equal(t.t, 55);
  assert.equal(t.previous, 45);
  assert.equal(t.tetrahedral, 220);
  assert.equal(t.square, 'T(10) + T(9) = 55 + 45 = 100 = 10²');
  assert.equal(xbTriangular({ mode: 'nth', n: 100000 }).values.t, 5000050000);
  assert.equal(xbTriangular({ mode: 'nth', n: 0 }).values.previous, null);
  const y = xbTriangular({ mode: 'check', number: 2016 }).values;
  assert.equal(y.index, 63);
  assert.equal(y.below, 1953);
  assert.equal(y.above, 2080);
  const no = xbTriangular({ mode: 'check', number: 2000 }).values;
  assert.equal(no.index, null);
  assert.equal(no.inverse, 62.74753);
  assert.equal(no.below, 1953);
  assert.equal(no.above, 2016);
  // T(44,721,359) = 999,999,997,764,120 is the largest triangular number up to 10^15.
  assert.equal(xbTriangular({ mode: 'check', number: 999999997764120 }).values.index, 44721359);
  assert.equal(xbTriangular({ mode: 'check', number: 1e15 }).values.index, null);
  assert.deepEqual(code(xbTriangular, { mode: 'check', number: 2.5 }), ['not_an_integer', 'number']);
  assert.deepEqual(code(xbTriangular, { mode: 'nth', n: 100001 }), ['above_max', 'n']);
});

test('tool pages: defaults and examples run with the expected headlines', () => {
  assert.equal(runEx('geometric-sequence-calculator').values.nth, '1,536');
  assert.equal(runEx('fibonacci-calculator').values.value, '6,765');
  assert.equal(runEx('reciprocal-calculator').values.reciprocal, '2/5');
  assert.deepEqual(runEx('clock-angle-calculator').values.angle, { n: 7.5, u: '°' });
  assert.equal(runEx('pascals-triangle-generator', 'large').values.coefficient, '2,598,960');
  assert.equal(runEx('convolution-calculator', 'smoothing').values.result, '3, 6, 7.5, 6, 3');
  assert.equal(runEx('place-value-calculator', 'indian-lakhs').values.value, '3,00,000');
  assert.equal(runEx('subset-calculator', 'list-fruit').values.subsets, 16);
  assert.equal(runEx('sum-product-calculator', 'complex').values.numbers, '1 + 2i and 1 - 2i');
  assert.equal(runEx('triangular-number-calculator', 'check-2016').values.index, 63);
});
