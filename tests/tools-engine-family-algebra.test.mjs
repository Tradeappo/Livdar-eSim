// Family algebra: engine values checked by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  alScientific, alLog, alTrig, alRound, alSigFigs, alBigNumber, alLongMult, alExpanded, alMatrix, alCubic,
  alShow, alSci, alParseDec, alDecText, alTrigDeg, alPiForm, alParseMatrix, alEvaluate,
} from '../lib/tools-engine/families/algebra/engines.js';
import { TOOLS } from '../lib/tools-engine/families/algebra/tools.js';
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
const ev = (text, angle = 'deg') => alEvaluate(text, angle, 'expr').value;

// ---- helpers -----------------------------------------------------------------------

test('helpers: display, exact decimals, trig at special angles, pi forms', () => {
  assert.equal(alShow(1 / 3), '0.333333333333');
  assert.equal(alShow(1234567.891), '1,234,567.891');
  assert.equal(alShow(2 ** 60), '1.15292150461 x 10^18');
  assert.equal(alShow(0.1 + 0.2), '0.3');
  assert.equal(alSci(0.000345), '3.45 x 10^-4');
  const x = alParseDec('-1,234.50', 'n');
  assert.deepEqual([x.n, x.e, x.point, x.neg], [-123450n, -2, true, true]);
  assert.deepEqual([alParseDec('2,5', 'n').n, alParseDec('2,5', 'n').e], [25n, -1]); // decimal comma
  assert.deepEqual([alParseDec('123,456', 'n').n, alParseDec('123,456', 'n').e], [123456n, 0]); // thousands
  assert.deepEqual([alParseDec('6.02 x 10^23', 'n').n, alParseDec('6.02 x 10^23', 'n').e], [602n, 21]);
  assert.deepEqual(code(() => alParseDec('1,2,3', 'n')), ['not_a_number', 'n']);
  assert.deepEqual(code(() => alParseDec('12a', 'n')), ['not_a_number', 'n']);
  assert.equal(alDecText(268n, -2), '2.68');
  assert.equal(alDecText(5n, -3), '0.005');
  assert.equal(alDecText(1234567n, -1, { grouping: true }), '123,456.7');
  assert.equal(alDecText(5n, 0, { decimals: 2 }), '5.00');
  const t = alTrigDeg(180);
  assert.equal(t.sin, 0); // exactly, not 1.2 x 10^-16
  assert.equal(t.cos, -1);
  assert.equal(alTrigDeg(90).cos, 0);
  assert.equal(alTrigDeg(-30).sin, -0.5);
  assert.equal(alTrigDeg(390).sin, 0.5);
  assert.equal(alPiForm(30), 'π/6');
  assert.equal(alPiForm(135), '3π/4');
  assert.equal(alPiForm(-180), '-π');
  assert.equal(alPiForm(1), null);
});

// ---- 1. scientific calculator ------------------------------------------------------

test('scientific: order of operations with steps and postfix order', () => {
  const v = alScientific({ expr: '2 x (3 + 4)^2 / sqrt(16)', angle: 'deg' }).values;
  assert.equal(v.result, '24.5'); // 2 x 49 / 4
  assert.equal(v.fraction, '49/2');
  assert.equal(v.postfix, '2 3 4 + 2 ^ x 16 sqrt /');
  assert.equal(v.readAs, '2 x (3 + 4)^2 / sqrt(16)');
  assert.equal(v.operations, 5);
  assert.deepEqual(v.rows.map((r) => `${r.op} = ${r.value}`), ['3 + 4 = 7', '7^2 = 49', '2 x 49 = 98', 'sqrt(16) = 4', '98 / 4 = 24.5']);
  assert.equal(v.angles, null);
});

test('scientific: precedence rules, implicit multiplication, constants, percent', () => {
  assert.equal(ev('-2^2'), -4);
  assert.equal(ev('2^3^2'), 512); // right to left: 2^9
  assert.equal(ev('2^-3'), 0.125);
  assert.equal(ev('(-2)^2'), 4);
  assert.equal(ev('10 - 4 - 3'), 3);
  assert.equal(ev('100 / 10 / 5'), 2);
  assert.equal(ev('2pi', 'rad'), 2 * Math.PI);
  assert.equal(ev('3(4 + 1)'), 15);
  assert.equal(ev('200 x 15%'), 30);
  assert.equal(ev('5!'), 120);
  assert.equal(ev('0!'), 1);
  assert.equal(ev('√16 + ∛27'), 7);
  assert.equal(ev('2 × 3 ÷ 4'), 1.5);
  assert.equal(ev('2**10'), 1024);
  assert.equal(ev('0.1 + 0.2 - 0.3'), 0); // cancellation noise is zero
  assert.equal(ev('2e3 + 1'), 2001); // E notation
  assert.equal(ev('abs(-7) + log(1000) + log2(8) + ln(e)'), 14);
  assert.equal(alScientific({ expr: '1/2pi', angle: 'rad' }).values.readAs, '1 / 2 x π'); // (1/2) x π
});

test('scientific: degrees and radians, exact at special angles', () => {
  const d = alScientific({ expr: 'sin(30) + cos(60)', angle: 'deg' }).values;
  assert.equal(d.result, '1');
  assert.equal(d.angles, 'Degrees');
  assert.equal(d.rows[0].op, 'sin(30°)');
  assert.equal(ev('tan(45)'), 1);
  assert.equal(ev('cos(90)'), 0);
  assert.equal(ev('asin(0.5)'), 30);
  assert.equal(alScientific({ expr: 'asin(1)', angle: 'deg' }).values.rows[0].value, '90°');
  assert.equal(ev('sin(pi)', 'rad'), 0);
  assert.equal(alScientific({ expr: 'sin(pi/6)', angle: 'rad' }).values.result, '0.5');
  assert.equal(alScientific({ expr: 'atan(1)', angle: 'rad' }).values.result, '0.785398163397');
});

test('scientific: domain and syntax errors use existing codes', () => {
  const c = (expr, angle = 'deg') => code(alScientific, { expr, angle });
  assert.deepEqual(c('1 / 0'), ['division_by_zero', 'expr']);
  assert.deepEqual(c('tan(90)'), ['division_by_zero', 'expr']);
  assert.deepEqual(c('0^-1'), ['division_by_zero', 'expr']);
  assert.deepEqual(c('sqrt(-4)'), ['negative_value', 'expr']);
  assert.deepEqual(c('(-8)^(1/3)'), ['negative_value', 'expr']);
  assert.deepEqual(c('ln(0)'), ['below_min', 'expr']);
  assert.deepEqual(c('asin(2)'), ['above_max', 'expr']);
  assert.deepEqual(c('2.5!'), ['not_an_integer', 'expr']);
  assert.deepEqual(c('171!'), ['above_max', 'expr']);
  assert.deepEqual(c('exp(1000)'), ['above_max', 'expr']);
  assert.deepEqual(c('2 + * 3'), ['invalid_expression', 'expr']);
  assert.deepEqual(c('(2 + 3'), ['invalid_expression', 'expr']);
  assert.deepEqual(c('2 3'), ['invalid_expression', 'expr']);
  assert.deepEqual(c('foo(2)'), ['invalid_expression', 'expr']);
  assert.deepEqual(c('2; 3'), ['invalid_expression', 'expr']);
  assert.deepEqual(c(''), ['required', 'expr']);
  assert.deepEqual(c('1 + 1', 'grad'), ['invalid_option', 'angle']);
  // Nothing is executed as code.
  assert.deepEqual(c('constructor'), ['invalid_expression', 'expr']);
  assert.deepEqual(c('alert(1)'), ['invalid_expression', 'expr']);
});

// ---- 2. logarithms -----------------------------------------------------------------

test('log: base 10, custom base with change of base, natural log', () => {
  const v = alLog({ mode: 'log', base: '10', x: 1000 }).values;
  assert.equal(v.headline, 'log_10(1,000) = 3');
  assert.equal(v.exponential, '10^3 = 1,000');
  assert.equal(v.ln, '6.90775527898'); // ln 1000 = 3 ln 10
  assert.equal(v.log2, '9.96578428466');
  assert.equal(v.characteristic, '3 and mantissa 0');
  const c = alLog({ mode: 'log', base: 'custom', customBase: 3, x: 81 }).values;
  assert.equal(c.value, '4'); // 3^4 = 81
  assert.equal(c.changeOfBase, 'log_3(81) = ln(81) / ln(3) = 4.39444915467 / 1.09861228867 = 4');
  const n = alLog({ mode: 'log', base: 'e', x: 20 }).values;
  assert.equal(n.headline, 'ln(20) = 2.99573227355');
  assert.equal(n.changeOfBase, null);
  assert.equal(alLog({ mode: 'log', base: '2', x: 0.125 }).values.value, '-3');
  assert.equal(alLog({ mode: 'log', base: '10', x: 2 }).values.characteristic, '0 and mantissa 0.301029995664');
});

test('log: antilog and base, large powers in scientific notation', () => {
  assert.equal(alLog({ mode: 'power', base: '2', y: 10 }).values.headline, '2^10 = 1,024');
  assert.equal(alLog({ mode: 'power', base: '10', y: -3 }).values.value, '0.001');
  assert.equal(alLog({ mode: 'power', base: 'e', y: 1000 }).values.value, '1.97007111402 x 10^434');
  assert.equal(alLog({ mode: 'power', base: '10', y: 1000 }).values.value, '1 x 10^1000');
  const b = alLog({ mode: 'base', x: 1000, y: 3 }).values;
  assert.equal(b.headline, 'b = 10');
  assert.equal(b.logForm, 'log_10(1,000) = 3');
  assert.equal(alLog({ mode: 'base', x: 32, y: 5 }).values.value, '2');
});

test('log: bad inputs', () => {
  assert.deepEqual(code(alLog, { mode: 'log', base: '10', x: 0 }), ['below_min', 'x']);
  assert.deepEqual(code(alLog, { mode: 'log', base: '10', x: -5 }), ['below_min', 'x']);
  assert.deepEqual(code(alLog, { mode: 'log', base: 'custom', customBase: 1, x: 5 }), ['division_by_zero', 'customBase']);
  assert.deepEqual(code(alLog, { mode: 'log', base: 'custom', customBase: 0, x: 5 }), ['below_min', 'customBase']);
  assert.deepEqual(code(alLog, { mode: 'base', x: 8, y: 0 }), ['division_by_zero', 'y']);
  assert.deepEqual(code(alLog, { mode: 'power', base: '10', y: 1001 }), ['above_max', 'y']);
  assert.deepEqual(code(alLog, { mode: 'nope', base: '10', x: 5 }), ['invalid_option', 'mode']);
});

// ---- 3. trigonometry ---------------------------------------------------------------

test('trig: all six functions of 30°, exact values and conversions', () => {
  const v = alTrig({ mode: 'angle', angle: '30', unit: 'deg', fn: 'sin' }).values;
  assert.equal(v.headline, 'sin(30°) = 1/2 = 0.5');
  assert.equal(v.cos, '√3/2 ≈ 0.866025403784');
  assert.equal(v.tan, '√3/3 ≈ 0.57735026919');
  assert.equal(v.csc, '2');
  assert.equal(v.sec, '2√3/3 ≈ 1.15470053838');
  assert.equal(v.cot, '√3 ≈ 1.73205080757');
  assert.equal(v.radians, '0.523598775598 rad = π/6');
  assert.equal(v.gradians, '33.3333333333 grad');
  assert.equal(v.quadrant, 'Quadrant I');
  assert.equal(v.reference, '30°');
  assert.equal(v.rows.length, 6);
});

test('trig: quadrants, reference angles, radians and gradians, no value at 90°', () => {
  const r = alTrig({ mode: 'angle', angle: '3pi/4', unit: 'rad', fn: 'tan' }).values;
  assert.equal(r.headline, 'tan(3π/4) = -1');
  assert.equal(r.degrees, '135°');
  assert.equal(r.quadrant, 'Quadrant II');
  assert.equal(r.reference, '45°');
  assert.equal(r.cos, '-√2/2 ≈ -0.707106781187');
  const n = alTrig({ mode: 'angle', angle: '-210', unit: 'deg', fn: 'sin' }).values;
  assert.equal(n.coterminal, '150°');
  assert.equal(n.headline, 'sin(-210°) = 1/2 = 0.5');
  const g = alTrig({ mode: 'angle', angle: '50', unit: 'grad', fn: 'cos' }).values;
  assert.equal(g.degrees, '45°'); // 50 grad x 0.9
  const u = alTrig({ mode: 'angle', angle: '90', unit: 'deg', fn: 'tan' }).values;
  assert.equal(u.headline, 'tan(90°) is not defined (division by zero)');
  assert.equal(u.sec, 'Not defined (division by zero)');
  assert.equal(u.cot, '0');
  assert.equal(u.quadrant, 'On the positive y axis');
  const one = alTrig({ mode: 'angle', angle: '1', unit: 'rad', fn: 'sin' }).values;
  assert.equal(one.headline, 'sin(1 rad) = 0.841470984808');
  assert.equal(one.degrees, '57.2957795131°');
});

test('trig: inverse functions, principal value and all solutions', () => {
  const v = alTrig({ mode: 'inverse', value: 'sqrt(3)/2', unit: 'deg', fn: 'sin' }).values;
  assert.equal(v.headline, 'arcsin(sqrt(3)/2) = 60°');
  assert.equal(v.radians, '1.0471975512 rad = π/3');
  assert.equal(v.solutions, '60° and 120°');
  assert.equal(v.general, 'θ = 60° + 360°k or θ = 120° + 360°k, for any whole number k');
  assert.equal(v.rows[1].value, '30°'); // arccos(√3/2)
  assert.equal(v.rows[3].value, 'Not defined (outside its domain)'); // arccsc needs |v| ≥ 1
  const c = alTrig({ mode: 'inverse', value: '-0.5', unit: 'rad', fn: 'cos' }).values;
  assert.equal(c.headline, 'arccos(-0.5) = 2.09439510239 rad = 2π/3');
  assert.equal(c.solutions, '120° and 240°');
  assert.equal(alTrig({ mode: 'inverse', value: '-1', unit: 'deg', fn: 'cot' }).values.headline, 'arccot(-1) = 135°');
  assert.equal(alTrig({ mode: 'inverse', value: '1', unit: 'deg', fn: 'tan' }).values.general, 'θ = 45° + 180°k, for any whole number k');
  assert.equal(alTrig({ mode: 'inverse', value: '2', unit: 'deg', fn: 'sec' }).values.headline, 'arcsec(2) = 60°');
  assert.deepEqual(code(alTrig, { mode: 'inverse', value: '2', unit: 'deg', fn: 'sin' }), ['above_max', 'value']);
  assert.deepEqual(code(alTrig, { mode: 'inverse', value: '0.5', unit: 'deg', fn: 'csc' }), ['below_min', 'value']);
  assert.deepEqual(code(alTrig, { mode: 'angle', angle: 'abc', unit: 'deg', fn: 'sin' }), ['invalid_expression', 'angle']);
  assert.deepEqual(code(alTrig, { mode: 'angle', angle: '30', unit: 'turns', fn: 'sin' }), ['invalid_option', 'unit']);
});

// ---- 4. rounding --------------------------------------------------------------------

test('rounding: 2.675 to 2 places from the decimal digits, every rule', () => {
  const v = alRound({ number: '2.675', method: 'dp', places: 2, mode: 'halfUp' }).values;
  assert.equal(v.result, '2.68');
  assert.equal(v.difference, '+0.005');
  assert.equal(v.rule, '2 decimal places (the hundredths place)');
  assert.equal(v.decision, 'The part past the rounding position is 0.005, exactly half a step of 0.01; half up moves to the next step away from zero.');
  assert.deepEqual(v.rows.map((r) => r.result), ['2.68', '2.67', '2.68', '2.68', '2.67', '2.67', '2.68']);
  assert.equal(alRound({ number: '2.665', method: 'dp', places: 2, mode: 'halfEven' }).values.result, '2.66'); // 6 is even
  assert.equal(alRound({ number: '-2.5', method: 'dp', places: 0, mode: 'halfUp' }).values.result, '-3');
  assert.equal(alRound({ number: '-2.5', method: 'dp', places: 0, mode: 'ceiling' }).values.result, '-2');
  assert.equal(alRound({ number: '-2.1', method: 'dp', places: 0, mode: 'floor' }).values.result, '-3');
  assert.equal(alRound({ number: '-2.9', method: 'dp', places: 0, mode: 'truncate' }).values.result, '-2');
  assert.equal(alRound({ number: '5', method: 'dp', places: 2, mode: 'halfUp' }).values.result, '5.00');
  assert.equal(alRound({ number: '1234.5678', method: 'dp', places: 1, mode: 'halfUp' }).values.result, '1,234.6');
});

test('rounding: significant figures and multiples', () => {
  const s = alRound({ number: '123,456', method: 'sf', sigfigs: 2, mode: 'halfEven' }).values;
  assert.equal(s.result, '120,000');
  assert.equal(s.scientific, '1.2 x 10^5');
  const c = alRound({ number: '0.0099951', method: 'sf', sigfigs: 3, mode: 'halfUp' }).values;
  assert.equal(c.result, '0.0100'); // the carry adds a digit: 3 significant figures kept
  assert.equal(c.scientific, '1.00 x 10^-2');
  const m = alRound({ number: '7.42', method: 'multiple', multiple: '0.05', mode: 'halfUp' }).values;
  assert.equal(m.result, '7.40');
  assert.equal(m.difference, '-0.02');
  assert.equal(alRound({ number: '7.475', method: 'multiple', multiple: '0.05', mode: 'halfUp' }).values.result, '7.50');
  assert.equal(alRound({ number: '1234.5', method: 'multiple', multiple: '100', mode: 'ceiling' }).values.result, '1,300');
  assert.equal(alRound({ number: '62', method: 'multiple', multiple: '5', mode: 'halfUp' }).values.result, '60');
  assert.equal(alRound({ number: '0.30', method: 'multiple', multiple: '0.25', mode: 'halfUp' }).values.result, '0.25');
});

test('rounding: bad inputs', () => {
  assert.deepEqual(code(alRound, { number: 'abc', method: 'dp', places: 2, mode: 'halfUp' }), ['not_a_number', 'number']);
  assert.deepEqual(code(alRound, { number: '1.5', method: 'multiple', multiple: '0', mode: 'halfUp' }), ['below_min', 'multiple']);
  assert.deepEqual(code(alRound, { number: '1.5', method: 'multiple', multiple: '-5', mode: 'halfUp' }), ['below_min', 'multiple']);
  assert.deepEqual(code(alRound, { number: '1.5', method: 'dp', places: 21, mode: 'halfUp' }), ['above_max', 'places']);
  assert.deepEqual(code(alRound, { number: '1.5', method: 'sf', sigfigs: 0, mode: 'halfUp' }), ['below_min', 'sigfigs']);
  assert.deepEqual(code(alRound, { number: '1.5', method: 'dp', places: 2, mode: 'random' }), ['invalid_option', 'mode']);
});

// ---- 5. significant figures --------------------------------------------------------------

test('sig figs: leading, trapped and trailing zeros digit by digit', () => {
  const v = alSigFigs({ number: '0.004050', round: 'none' }).values;
  assert.equal(v.sigFigs, 4);
  assert.equal(v.sigDigits, '4, 0, 5, 0');
  assert.equal(v.scientific, '4.050 x 10^-3');
  assert.equal(v.decimals, 6);
  assert.equal(v.range, null);
  assert.deepEqual(v.rows.map((r) => r.significant), ['No', 'No', 'No', 'Yes', 'Yes', 'Yes', 'Yes']);
  assert.equal(v.rows[4].rule, 'Zero between significant digits (trapped zero)');
  assert.equal(v.rows[6].place, 'millionths');
  assert.equal(alSigFigs({ number: '-30.0405', round: 'none' }).values.sigFigs, 6);
  assert.equal(alSigFigs({ number: '100.', round: 'none' }).values.sigFigs, 3);
  assert.equal(alSigFigs({ number: '2.50', round: 'none' }).values.sigFigs, 3);
  assert.equal(alSigFigs({ number: '0.00', round: 'none' }).values.sigFigs, 2);
  assert.equal(alSigFigs({ number: '0', round: 'none' }).values.sigFigs, 1);
});

test('sig figs: whole numbers are ambiguous, scientific notation, rounding', () => {
  const w = alSigFigs({ number: '1200', round: '3' }).values;
  assert.equal(w.sigFigs, 2);
  assert.equal(w.range, '2 to 4, depending on whether the trailing zeros were measured');
  assert.equal(w.rows[3].significant, 'Ambiguous');
  assert.equal(w.roundedSci, '1.20 x 10^3');
  const s = alSigFigs({ number: '6.0220 x 10^23', round: '2' }).values;
  assert.equal(s.sigFigs, 5);
  assert.equal(s.scientific, '6.0220 x 10^23');
  assert.equal(s.roundedSci, '6.0 x 10^23');
  assert.equal(alSigFigs({ number: '4.05', round: '5' }).values.rounded, '4.0500');
  assert.equal(alSigFigs({ number: '0.0456', round: '2' }).values.rounded, '0.046');
  assert.equal(alSigFigs({ number: '9.96', round: '2' }).values.rounded, '10');
  assert.deepEqual(code(alSigFigs, { number: '12..3', round: 'none' }), ['not_a_number', 'number']);
  assert.deepEqual(code(alSigFigs, { number: '1.2', round: '99' }), ['invalid_option', 'round']);
});

// ---- 6. big numbers -----------------------------------------------------------------------

test('big numbers: exact product, power, division with remainder', () => {
  const v = alBigNumber({ a: '123456789012345678901234567890', op: 'multiply', b: '987654321' }).values;
  assert.equal(v.result, '121,932,631,124,828,532,112,482,853,211,126,352,690');
  assert.equal(v.digits, 39);
  assert.equal(v.plain, '121932631124828532112482853211126352690');
  assert.equal(v.scientific, '1.21932631125 x 10^38'); // 12 significant digits, rounded: ...124|8
  const p = alBigNumber({ a: '2', op: 'power', b: '100' }).values;
  assert.equal(p.result, '1,267,650,600,228,229,401,496,703,205,376');
  assert.equal(p.digits, 31);
  assert.equal(p.digitSum, 115);
  const d = alBigNumber({ a: '100000000000000000000', op: 'divide', b: '7' }).values;
  assert.equal(d.result, '14,285,714,285,714,285,714');
  assert.equal(d.remainder, '2');
  assert.equal(d.decimal, '14,285,714,285,714,285,714.28571428571428571428...');
  const n = alBigNumber({ a: '-17', op: 'divide', b: '5' }).values;
  assert.equal(n.result, '-4'); // -17 = 5 x (-4) + 3
  assert.equal(n.remainder, '3');
  assert.equal(n.decimal, '-3.4');
  assert.equal(alBigNumber({ a: '-7', op: 'mod', b: '3' }).values.result, '2');
  assert.equal(alBigNumber({ a: '99999999999999999999', op: 'add', b: '1' }).values.result, '100,000,000,000,000,000,000');
  assert.equal(alBigNumber({ a: '1 000 000', op: 'subtract', b: '1,000,001' }).values.result, '-1');
});

test('big numbers: gcd with Euclid steps, lcm, limits', () => {
  const g = alBigNumber({ a: '1071', op: 'gcd', b: '462' }).values;
  assert.equal(g.result, '21');
  assert.equal(g.lcm, '23,562'); // 1071 x 462 / 21
  assert.deepEqual(g.rows.filter((r) => r.step.startsWith('Euclid')).map((r) => r.working), ['1,071 = 2 x 462 + 147', '462 = 3 x 147 + 21', '147 = 7 x 21 + 0']);
  assert.equal(alBigNumber({ a: '12', op: 'lcm', b: '18' }).values.result, '36');
  assert.equal(alBigNumber({ a: '0', op: 'power', b: '0' }).values.result, '1');
  assert.equal(alBigNumber({ a: '9'.repeat(400), op: 'power', b: '2' }).values.digits, 800);
  assert.deepEqual(code(alBigNumber, { a: '5', op: 'divide', b: '0' }), ['division_by_zero', 'b']);
  assert.deepEqual(code(alBigNumber, { a: '5', op: 'mod', b: '0' }), ['division_by_zero', 'b']);
  assert.deepEqual(code(alBigNumber, { a: '5', op: 'power', b: '-1' }), ['negative_value', 'b']);
  assert.deepEqual(code(alBigNumber, { a: '99', op: 'power', b: '3000' }), ['above_max', 'b']); // 5,987 digits
  assert.deepEqual(code(alBigNumber, { a: '1.5', op: 'add', b: '1' }), ['not_an_integer', 'a']);
  assert.deepEqual(code(alBigNumber, { a: '12x', op: 'add', b: '1' }), ['not_a_number', 'a']);
  assert.deepEqual(code(alBigNumber, { a: '1'.repeat(1001), op: 'add', b: '1' }), ['too_long', 'a']);
});

// ---- 7. long multiplication -----------------------------------------------------------------

test('long multiplication: 347 x 28 with partial products and carries', () => {
  const v = alLongMult({ a: '347', b: '28' }).values;
  assert.equal(v.product, '9,716');
  assert.equal(v.rows[0].step, 'Ones digit 8');
  assert.equal(v.rows[0].working, '8 x 7 = 56: write 6, carry 5; 8 x 4 + 5 = 37: write 7, carry 3; 8 x 3 + 3 = 27: write 27');
  assert.equal(v.rows[0].carries, '5, 3');
  assert.equal(v.rows[0].partial, '2,776');
  assert.equal(v.rows[1].step, 'Tens digit 2');
  assert.equal(v.rows[1].partial, '6,940');
  assert.equal(v.rows[2].working, '2,776 + 6,940');
  assert.equal(v.check, '9,716 / 28 = 347, the first number, so the product is right');
  assert.equal(v.nines, 'Digit sums: 347 gives 5, 28 gives 1; 5 x 1 gives 5, the same as 9,716 (5)');
  assert.equal(v.estimate, '300 x 30 = 9,000, close to 9,716');
});

test('long multiplication: decimals, signs and zero digits', () => {
  const d = alLongMult({ a: '3.47', b: '-2.8' }).values;
  assert.equal(d.product, '-9.716');
  assert.equal(d.decimals, 3);
  assert.equal(d.rows[3].working, '2 + 1 = 3 decimal places in the answer, counted from the right');
  const z = alLongMult({ a: '1205', b: '306' }).values;
  assert.equal(z.product, '368,730');
  assert.equal(z.rows[1].partial, '0');
  assert.equal(z.rows[2].partial, '361,500');
  assert.equal(alLongMult({ a: '0.25', b: '0.4' }).values.product, '0.100');
  assert.equal(alLongMult({ a: '999', b: '9' }).values.partials, 1);
  assert.deepEqual(code(alLongMult, { a: '1234567890123456', b: '2' }), ['too_long', 'a']);
  assert.deepEqual(code(alLongMult, { a: '12', b: 'x' }), ['not_a_number', 'b']);
});

// ---- 8. expanded form -----------------------------------------------------------------------

test('expanded form: 4,305.27 in every notation and in words', () => {
  const v = alExpanded({ number: '4,305.27', style: 'us' }).values;
  assert.equal(v.expanded, '4,000 + 300 + 5 + 0.2 + 0.07');
  assert.equal(v.multiplied, '4 x 1,000 + 3 x 100 + 5 x 1 + 2 x 0.1 + 7 x 0.01');
  assert.equal(v.fractions, '4 x 1,000 + 3 x 100 + 5 x 1 + 2 x (1/10) + 7 x (1/100)');
  assert.equal(v.powers, '4 x 10^3 + 3 x 10^2 + 5 x 10^0 + 2 x 10^-1 + 7 x 10^-2');
  assert.equal(v.words, 'four thousand three hundred five and twenty-seven hundredths');
  assert.equal(v.standard, '4,305.27');
  assert.deepEqual(v.rows[2], { digit: '0', place: 'tens', value: '0', words: 'zero' });
  assert.deepEqual(v.rows[5], { digit: '7', place: 'hundredths', value: '0.07', words: 'seven hundredths' });
});

test('expanded form: large, British, small, negative and limits', () => {
  assert.equal(alExpanded({ number: '7,020,506', style: 'us' }).values.expanded, '7,000,000 + 20,000 + 500 + 6');
  const uk = alExpanded({ number: '1005.1', style: 'uk' }).values;
  assert.equal(uk.words, 'one thousand and five point one');
  const s = alExpanded({ number: '0.05', style: 'us' }).values;
  assert.equal(s.words, 'five hundredths');
  assert.equal(s.powers, '5 x 10^-2');
  assert.equal(alExpanded({ number: '2.1', style: 'us' }).values.words, 'two and one tenth');
  const n = alExpanded({ number: '-70', style: 'us' }).values;
  assert.equal(n.expanded, '-70');
  assert.equal(n.words, 'negative seventy');
  assert.equal(n.fractions, null);
  assert.equal(alExpanded({ number: '-1.5', style: 'us' }).values.expanded, '-(1 + 0.5)');
  assert.equal(alExpanded({ number: '0', style: 'us' }).values.words, 'zero');
  assert.deepEqual(code(alExpanded, { number: '1234567890123456', style: 'us' }), ['above_max', 'number']);
  assert.deepEqual(code(alExpanded, { number: '0.1234567891', style: 'us' }), ['too_long', 'number']);
});

// ---- 9. matrices ------------------------------------------------------------------------------

test('matrix: parsing, determinants by cofactors and by row reduction', () => {
  assert.equal(alParseMatrix('[1, 1/2; -3 0.25]', 'a')[0][1].d, 2n);
  const d3 = alMatrix({ op: 'det', a: '2 1 3; 0 -1 4; 1 2 0' }).values;
  assert.equal(d3.headline, 'det(A) = -9'); // 2(-8) - 1(-4) + 3(1)
  assert.equal(d3.rows[1].working, '+2 x det[-1, 4; 2, 0] = +2 x (-8) = -16');
  assert.equal(d3.rows[4].working, '-16 + 4 + 3 = -9');
  assert.equal(d3.trace, '1');
  assert.equal(alMatrix({ op: 'det', a: '4 7; 2 6' }).values.headline, 'det(A) = 10');
  const d4 = alMatrix({ op: 'det', a: '1 2 3 4; 5 6 7 8; 2 6 4 8; 3 1 1 2' }).values;
  assert.equal(d4.headline, 'det(A) = 72'); // 1 x (-4) x (-6) x 3
  assert.equal(alMatrix({ op: 'det', a: '0 1; 1 0' }).values.headline, 'det(A) = -1');
  assert.equal(alMatrix({ op: 'det', a: '0 0 1 0; 0 1 0 0; 1 0 0 0; 0 0 0 1' }).values.headline, 'det(A) = -1'); // one swap
});

test('matrix: exact inverses with the check', () => {
  const i2 = alMatrix({ op: 'inverse', a: '4 7; 2 6' }).values;
  assert.equal(i2.headline, '[3/5, -7/10; -1/5, 2/5]');
  assert.equal(i2.decimal, '[0.6, -0.7; -0.2, 0.4]');
  assert.equal(i2.row1, '3/5, -7/10');
  assert.equal(i2.check, 'A x A^-1 = I, checked exactly');
  const i3 = alMatrix({ op: 'inverse', a: '2 -1 0; -1 2 -1; 0 -1 2' }).values;
  assert.equal(i3.headline, '[3/4, 1/2, 1/4; 1/2, 1, 1/2; 1/4, 1/2, 3/4]');
  assert.equal(i3.det, '4');
  assert.equal(i3.check, 'A x A^-1 = I, checked exactly');
  assert.ok(i3.rows.some((r) => r.working === 'R2 = R2 / (3/2)'));
  const i4 = alMatrix({ op: 'inverse', a: '1 0 0 0; 0 2 0 0; 0 0 4 0; 0 0 0 5' }).values;
  assert.equal(i4.headline, '[1, 0, 0, 0; 0, 1/2, 0, 0; 0, 0, 1/4, 0; 0, 0, 0, 1/5]');
  assert.deepEqual(code(alMatrix, { op: 'inverse', a: '1 2; 2 4' }), ['division_by_zero', 'a']);
});

test('matrix: transpose, rank, sums, products and scalar multiples', () => {
  const t = alMatrix({ op: 'transpose', a: '1 2 3; 4 5 6' }).values;
  assert.equal(t.headline, '[1, 4; 2, 5; 3, 6]');
  assert.equal(t.size, '3 x 2');
  const r = alMatrix({ op: 'rank', a: '1 2 3; 2 4 6; 1 0 1' }).values;
  assert.equal(r.headline, 'rank(A) = 2');
  assert.equal(r.row3, '0, 0, 0');
  const p = alMatrix({ op: 'multiply', a: '1 2 3; 4 5 6', b: '7 8; 9 10; 11 12' }).values;
  assert.equal(p.headline, '[58, 64; 139, 154]');
  assert.equal(p.rows[2].working, '1 x 7 + 2 x 9 + 3 x 11 = 58');
  assert.equal(alMatrix({ op: 'add', a: '1/2 1; 0 2', b: '1/3 0.5; 1 1' }).values.headline, '[5/6, 3/2; 1, 3]');
  assert.equal(alMatrix({ op: 'subtract', a: '5 5', b: '1 2' }).values.headline, '[4, 3]');
  assert.equal(alMatrix({ op: 'scalar', a: '1 2; 3 4', k: 1.5 }).values.headline, '[3/2, 3; 9/2, 6]');
});

test('matrix: shape errors', () => {
  assert.deepEqual(code(alMatrix, { op: 'det', a: '1 2 3; 4 5 6' }), ['matrix_shape', 'op']);
  assert.deepEqual(code(alMatrix, { op: 'det', a: '1 2; 3' }), ['matrix_shape', 'a']);
  assert.deepEqual(code(alMatrix, { op: 'det', a: '1;2;3;4;5' }), ['too_many_items', 'a']);
  assert.deepEqual(code(alMatrix, { op: 'det', a: '1 2 3 4 5' }), ['too_many_items', 'a']);
  assert.deepEqual(code(alMatrix, { op: 'add', a: '1 2', b: '1 2 3' }), ['matrix_shape', 'b']);
  assert.deepEqual(code(alMatrix, { op: 'multiply', a: '1 2', b: '1 2' }), ['matrix_shape', 'b']);
  assert.deepEqual(code(alMatrix, { op: 'det', a: '1 x; 2 3' }), ['not_a_number', 'a']);
  assert.deepEqual(code(alMatrix, { op: 'det', a: '1 1/0; 2 3' }), ['division_by_zero', 'a']);
});

// ---- 10. cubic equations -------------------------------------------------------------------------

test('cubic: three rational roots, discriminant, depressed form, factors', () => {
  const v = alCubic({ a: 1, b: -6, c: 11, d: -6 }).values;
  assert.equal(v.roots, 'x = 1, x = 2 or x = 3');
  assert.equal(v.discriminant, '4');
  assert.equal(v.nature, 'Three different real roots (Δ > 0)');
  assert.equal(v.factored, '(x - 1)(x - 2)(x - 3) = 0');
  assert.equal(v.rational, '1, 2, 3');
  assert.equal(v.depressed, 't³ - t = 0, with x = t + 2');
  assert.equal(v.sum, '6');
  assert.equal(v.product, '6');
  assert.equal(v.rows.find((r) => r.step === 'Rational root test').working, '±p/q with p dividing 6 and q dividing 1: ±1, ±2, ±3, ±6. Rational roots found: 1, 2, 3');
  const f = alCubic({ a: 6, b: -11, c: 6, d: -1 }).values;
  assert.equal(f.roots, 'x = 1/3, x = 0.5 or x = 1');
  assert.equal(f.factored, '(3x - 1)(2x - 1)(x - 1) = 0');
});

test('cubic: complex pairs, irrational roots, repeated roots', () => {
  const c = alCubic({ a: 1, b: 0, c: 0, d: -8 }).values;
  assert.equal(c.discriminant, '-1728');
  assert.equal(c.roots, 'x = 2, x ≈ -1 + 1.732051i or x ≈ -1 - 1.732051i');
  assert.equal(c.exact, 'x = 2 or x = -1 ± i√3');
  assert.equal(c.factored, '(x - 2)(x² + 2x + 4) = 0');
  assert.equal(c.method, "Cardano's formula (one real root)");
  const i = alCubic({ a: 1, b: 0, c: -2, d: -1 }).values;
  assert.equal(i.exact, 'x = -1 or x = (1 ± √5)/2');
  assert.equal(i.roots, 'x = -1, x ≈ -0.618034 or x ≈ 1.618034');
  const n = alCubic({ a: 1, b: 1, c: -2, d: -1 }).values;
  assert.equal(n.discriminant, '49');
  assert.equal(n.rational, 'None');
  assert.equal(n.roots, 'x ≈ -1.801938, x ≈ -0.445042 or x ≈ 1.24698'); // 2cos(2π/7) family
  assert.equal(n.depressed, 't³ - (7/3)t - 7/27 = 0, with x = t - 1/3');
  const d2 = alCubic({ a: 1, b: -4, c: 5, d: -2 }).values;
  assert.equal(d2.roots, 'x = 1 (double root) or x = 2');
  assert.equal(d2.factored, '(x - 1)²(x - 2) = 0');
  const t3 = alCubic({ a: 1, b: -3, c: 3, d: -1 }).values;
  assert.equal(t3.roots, 'x = 1 (triple root)');
  assert.equal(t3.factored, '(x - 1)³ = 0');
  const z = alCubic({ a: 1, b: 0, c: 4, d: 0 }).values;
  assert.equal(z.roots, 'x = 0, x ≈ 2i or x ≈ -2i');
  assert.equal(alCubic({ a: 2, b: -3, c: 4, d: 5 }).values.roots, 'x ≈ -0.70394, x ≈ 1.10197 + 1.528759i or x ≈ 1.10197 - 1.528759i');
  assert.equal(alCubic({ a: 0.5, b: -1.5, c: 1, d: 0 }).values.factored, '0.5x(x - 1)(x - 2) = 0');
});

test('cubic: a = 0 falls back to the quadratic, bad inputs', () => {
  const q = alCubic({ a: 0, b: 1, c: -5, d: 6 }).values;
  assert.equal(q.roots, 'x = 3 or x = 2');
  assert.equal(q.method, 'Quadratic formula (a = 0)');
  assert.equal(q.factored, '(x - 3)(x - 2) = 0');
  assert.deepEqual(code(alCubic, { a: 0, b: 0, c: 0, d: 6 }), ['division_by_zero', 'c']);
  assert.deepEqual(code(alCubic, { a: 2e6, b: 0, c: 0, d: 0 }), ['above_max', 'a']);
  assert.deepEqual(code(alCubic, { a: 1, b: undefined, c: 0, d: 0 }), ['required', 'b']);
});

// ---- tools: examples run and reproduce the answers --------------------------------------------

test('tools: ten tools, examples reproduce the numbers quoted in the answers', () => {
  assert.equal(TOOLS().length, 10);
  assert.equal(runEx('scientific-calculator', 'factorials').values.result, '10');
  assert.equal(runEx('log-calculator', 'antilog').values.value, '1,024');
  assert.equal(runEx('trig-calculator', 'tan-radians').values.reference, '45°');
  assert.equal(runEx('rounding-calculator', 'sig-figs-even').values.result, '120,000');
  assert.equal(runEx('significant-figures-calculator').values.sigFigs, 4);
  assert.equal(runEx('big-number-calculator', 'power-of-two').values.digits, 31);
  assert.equal(runEx('long-multiplication-calculator', 'decimals').values.product, '9.716');
  assert.equal(runEx('expanded-form-calculator').values.words, 'four thousand three hundred five and twenty-seven hundredths');
  assert.equal(runEx('matrix-calculator', 'inverse-2x2').values.headline, '[3/5, -7/10; -1/5, 2/5]');
  assert.equal(runEx('cubic-equation-solver', 'complex-pair').values.discriminant, '-1728');
  assert.equal(runEx('trig-calculator', 'arcsin').values.headline, 'arcsin(sqrt(3)/2) = 60°');
});
