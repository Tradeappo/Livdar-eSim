// Family textmath: values checked by hand. Wet bulb against the worked
// example of Stull (2011) (20 °C and 50% give 13.7 °C) and the formula
// evaluated independently; dew point by the Magnus formula worked on paper;
// letter positions, digit sums and column subtractions counted by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ENGINES, tmStullWetBulbC } from '../lib/tools-engine/families/textmath/engines.js';
import { TOOLS, ART } from '../lib/tools-engine/families/textmath/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';

const RAW = ENGINES.EVERYDAY;
const E = Object.fromEntries(Object.entries(RAW).map(([k, fn]) => [k, (input) => fn(input).values]));
const code = (fn, input) => {
  try { fn(input); } catch (e) { return [e.code, e.field]; }
  return null;
};
const tool = (slug) => TOOLS().find((t) => t.slug === slug);
const runEx = (slug, id) => {
  const t = tool(slug);
  const ex = id ? t.examples.find((e) => e.id === id).input : {};
  return runTool(t, { ...resolveDefaults(t, {}), ...ex }).values;
};

test('textmath: four tools, ids TM001 to TM004, art for each', () => {
  const t = TOOLS();
  assert.deepEqual(t.map((x) => x.id), ['TM001', 'TM002', 'TM003', 'TM004']);
  for (const x of t) {
    assert.ok(ART[x.slug], x.slug);
    assert.equal(x.batch, 30);
    assert.equal(x.status, 'HOLD');
  }
});

// ---- Wet bulb ----------------------------------------------------------------------------

test('wet bulb: Stull worked example, 20 °C and 50% give 13.7 °C', () => {
  assert.ok(Math.abs(tmStullWetBulbC(20, 50) - 13.6993) < 1e-3);
  const v = E.tmWetBulb({ temperature: 20, unit: 'c', humidity: 50 });
  assert.deepEqual(v.wetBulb, { n: 13.7, u: '°C' });
  assert.deepEqual(v.wetBulbOther, { n: 56.7, u: '°F' });
  assert.deepEqual(v.depression, { n: 6.3, u: '°C' });
  assert.equal(v.heatIndex, null, 'below 80 °F there is no heat index');
});

test('wet bulb: 30 °C and 50%, with the Magnus dew point', () => {
  const v = E.tmWetBulb({ temperature: 30, unit: 'c', humidity: 50 });
  assert.deepEqual(v.wetBulb, { n: 22.3, u: '°C' });
  assert.deepEqual(v.wetBulbOther, { n: 72.1, u: '°F' });
  // γ = ln 0.5 + 17.625 x 30 / 273.04 = 1.24338; Td = 243.04 x 1.24338 / 16.38162 = 18.45
  assert.deepEqual(v.dewPoint, { n: 18.4, u: '°C' });
  assert.deepEqual(v.air, { n: 86, u: '°F' });
  assert.equal(v.table.length, 10);
  assert.deepEqual(v.table.find((r) => r.humidity === 50).wetBulb, { n: 22.3, u: '°C' });
});

test('wet bulb: 95 °F and 60% in °F, with the NWS heat index', () => {
  const v = E.tmWetBulb({ temperature: 95, unit: 'f', humidity: 60 });
  // 35 °C: Stull gives 28.488 °C = 83.28 °F
  assert.deepEqual(v.wetBulb, { n: 83.3, u: '°F' });
  assert.deepEqual(v.wetBulbOther, { n: 28.5, u: '°C' });
  assert.deepEqual(v.depression, { n: 11.7, u: '°F' });
  assert.deepEqual(v.heatIndex, { n: 113.1, u: '°F' });
});

test('wet bulb: never above the air temperature, never below the dew point', () => {
  assert.deepEqual(E.tmWetBulb({ temperature: 50, unit: 'c', humidity: 99 }).wetBulb, { n: 50, u: '°C' });
  for (const [T, rh] of [[-10, 40], [0, 80], [25, 20], [45, 70]]) {
    const v = E.tmWetBulb({ temperature: T, unit: 'c', humidity: rh });
    assert.ok(v.wetBulb.n <= T && v.wetBulb.n >= v.dewPoint.n, `${T} ${rh}`);
  }
});

test('wet bulb: range checks in both units', () => {
  const f = RAW.tmWetBulb;
  assert.deepEqual(code(f, { temperature: 51, unit: 'c', humidity: 50 }), ['above_max', 'temperature']);
  assert.deepEqual(code(f, { temperature: -21, unit: 'c', humidity: 50 }), ['below_min', 'temperature']);
  assert.deepEqual(code(f, { temperature: 123, unit: 'f', humidity: 50 }), ['above_max', 'temperature']);
  assert.equal(code(f, { temperature: 122, unit: 'f', humidity: 50 }), null);
  assert.equal(code(f, { temperature: -4, unit: 'f', humidity: 50 }), null);
  assert.deepEqual(code(f, { temperature: 20, unit: 'c', humidity: 4 }), ['below_min', 'humidity']);
  assert.deepEqual(code(f, { temperature: 20, unit: 'c', humidity: 100 }), ['above_max', 'humidity']);
  assert.deepEqual(code(f, { temperature: 20, unit: 'k', humidity: 50 }), ['invalid_option', 'unit']);
});

// ---- Letters to numbers ---------------------------------------------------------------------

test('letters to numbers: Hello World', () => {
  const v = E.tmLettersNumbers({ mode: 'toNumbers', text: 'Hello World' });
  assert.equal(v.result, '8-5-12-12-15 23-15-18-12-4');
  assert.equal(v.sum, 124); // 52 + 72
  assert.equal(v.letters, 10);
  assert.equal(v.words, 2);
  assert.equal(v.wordSums, 'HELLO 52, WORLD 72');
  assert.equal(v.unknown, null);
  assert.deepEqual(v.table[11], { letter: 'L', number: 12, count: 3 });
  assert.equal(E.tmLettersNumbers({ text: 'Hello World', separator: 'space' }).result, '8 5 12 12 15 / 23 15 18 12 4');
  assert.equal(E.tmLettersNumbers({ text: 'abc', separator: 'dot' }).result, '1.2.3');
  assert.equal(E.tmLettersNumbers({ text: 'Hi!', other: 'keep' }).result, '8-9!');
  assert.equal(E.tmLettersNumbers({ text: 'Hi!', other: 'drop' }).result, '8-9');
});

test('letters to numbers: A = 0, accents and dropped characters', () => {
  const v = E.tmLettersNumbers({ mode: 'toNumbers', text: 'Café au lait', separator: 'comma', start: '0', other: 'drop' });
  assert.equal(v.result, '2, 0, 5, 4 / 0, 20 / 11, 0, 8, 19');
  assert.equal(v.sum, 69); // 11 + 20 + 38
  assert.deepEqual(v.table[25], { letter: 'Z', number: 25, count: 0 });
});

test('numbers to letters: separators, word breaks and unknown numbers', () => {
  const v = E.tmLettersNumbers({ mode: 'toLetters', text: '3 1 20 / 4 15 7' });
  assert.equal(v.result, 'CAT DOG');
  assert.equal(v.sum, 50);
  assert.equal(E.tmLettersNumbers({ mode: 'toLetters', text: '8-5-12-12-15 23-15-18-12-4' }).result, 'HELLO WORLD');
  assert.equal(E.tmLettersNumbers({ mode: 'toLetters', text: '8,5,12,12,15' }).result, 'HELLO');
  assert.equal(E.tmLettersNumbers({ mode: 'toLetters', text: '7 4 11 11 14', start: '0' }).result, 'HELLO');
  const u = E.tmLettersNumbers({ mode: 'toLetters', text: '27 1 0' });
  assert.equal(u.result, '?A?');
  assert.equal(u.unknown, 2);
  // Round trip: encoding then decoding gives the letters back.
  for (const separator of ['hyphen', 'space', 'comma', 'dot']) {
    const enc = E.tmLettersNumbers({ text: 'The quick brown fox', separator, other: 'drop' }).result;
    assert.equal(E.tmLettersNumbers({ mode: 'toLetters', text: enc }).result, 'THE QUICK BROWN FOX', separator);
  }
});

test('letters to numbers: bad input codes', () => {
  const f = RAW.tmLettersNumbers;
  assert.deepEqual(code(f, { text: '!!!' }), ['invalid_text', 'text']);
  assert.deepEqual(code(f, { mode: 'toLetters', text: 'abc', other: 'drop' }), ['invalid_text', 'text']);
  assert.deepEqual(code(f, { text: '' }), ['required', 'text']);
  assert.deepEqual(code(f, { text: 'a', mode: 'x' }), ['invalid_option', 'mode']);
  assert.deepEqual(code(f, { text: 'a', start: '2' }), ['invalid_option', 'start']);
});

// ---- Digit sum ---------------------------------------------------------------------------

test('digit sum: 987,654,321', () => {
  const v = E.tmDigitSum({ number: '987654321' });
  assert.equal(v.digitSum, 45);
  assert.equal(v.digitalRoot, 9);
  assert.equal(v.alternatingSum, 5); // 1 - 2 + 3 - 4 + 5 - 6 + 7 - 8 + 9
  assert.equal(v.digits, 9);
  assert.deepEqual([v.div3, v.div9, v.div11], ['yes', 'yes', 'no']);
  assert.deepEqual([v.mod9, v.mod11], [0, 5]); // 11 x 89,786,756 = 987,654,316
  assert.equal(v.rows[0].working, '9 + 8 + 7 + 6 + 5 + 4 + 3 + 2 + 1 (9 digits)');
  assert.equal(v.rows[1].working, '4 + 5');
});

test('digit sum: 918,082 is a multiple of 11', () => {
  const v = E.tmDigitSum({ number: '918,082' });
  assert.equal(v.digitSum, 28);
  assert.equal(v.digitalRoot, 1); // 28, 10, 1
  assert.equal(v.iterations, 3);
  assert.equal(v.alternatingSum, -22); // 2 - 8 + 0 - 8 + 1 - 9
  assert.deepEqual([v.div3, v.div9, v.div11], ['no', 'no', 'yes']); // 918,082 = 11 x 83,462
});

test('digit sum: 2 to the power 100 and 1,000 nines', () => {
  const v = E.tmDigitSum({ number: '1267650600228229401496703205376' });
  assert.equal(v.digitSum, 115);
  assert.equal(v.digitalRoot, 7); // 2^6 leaves 1 by 9, so 2^100 leaves 2^4 = 16, that is 7
  assert.equal(v.mod11, 1); // 2^10 leaves 1 by 11
  assert.equal(v.alternatingSum, 1);
  const n = E.tmDigitSum({ number: '9'.repeat(1000) });
  assert.equal(n.digitSum, 9000);
  assert.equal(n.digitalRoot, 9);
  assert.equal(n.alternatingSum, 0);
  assert.equal(n.div11, 'yes');
});

test('digit sum: separators, sign, zero and bad input', () => {
  assert.equal(E.tmDigitSum({ number: '1 234 567' }).digitSum, 28);
  assert.equal(E.tmDigitSum({ number: '0' }).digitalRoot, 0);
  const neg = RAW.tmDigitSum({ number: '-45' });
  assert.equal(neg.values.digitSum, 9);
  assert.equal(neg.assumptions.length, 2);
  const f = RAW.tmDigitSum;
  assert.deepEqual(code(f, { number: '12.5' }), ['not_an_integer', 'number']);
  assert.deepEqual(code(f, { number: 'abc' }), ['not_an_integer', 'number']);
  assert.deepEqual(code(f, { number: '1'.repeat(1001) }), ['above_max', 'number']);
  assert.deepEqual(code(f, { number: '' }), ['required', 'number']);
});

// ---- Long subtraction ------------------------------------------------------------------------

test('long subtraction: 5,003 - 2,648 borrows across zeros', () => {
  const v = E.tmLongSubtraction({ a: '5003', b: '2648' });
  assert.equal(v.difference, '2,355');
  assert.equal(v.sign, 'positive');
  assert.equal(v.borrows, 3);
  assert.equal(v.columns, 4);
  assert.equal(v.worked, null);
  assert.equal(v.check, '2,355 + 2,648 = 5,003');
  assert.deepEqual(v.rows.map((r) => r.top), ['3 + 10 = 13', '0 - 1 + 10 = 9', '0 - 1 + 10 = 9', '5 - 1 = 4']);
  assert.deepEqual(v.rows.map((r) => r.result).reverse().join(''), '2355');
  assert.equal(v.rows[0].borrow, '1 from the tens');
  assert.equal(v.rows[3].borrow, '');
});

test('long subtraction: decimals lined up on the point', () => {
  const v = E.tmLongSubtraction({ a: '12.5', b: '3.75' });
  assert.equal(v.difference, '8.75');
  assert.equal(v.expression, '12.50 - 3.75');
  assert.equal(v.decimals, 2);
  assert.equal(v.rows[0].column, 'Hundredths');
  assert.equal(v.rows[0].borrow, '1 from the tenths');
  assert.equal(v.rows[1].borrow, '1 from the ones');
  assert.equal(E.tmLongSubtraction({ a: '10.5', b: '0.5' }).difference, '10.0');
  assert.equal(E.tmLongSubtraction({ a: '0.3', b: '0.1' }).difference, '0.2');
});

test('long subtraction: a negative answer is stated in words', () => {
  const v = E.tmLongSubtraction({ a: '1234', b: '5678' });
  assert.equal(v.difference, 'negative 4,444');
  assert.equal(v.sign, 'negative');
  assert.equal(v.worked, '5,678 - 1,234 = 4,444');
  assert.equal(v.borrows, 0);
  const z = E.tmLongSubtraction({ a: '42', b: '42' });
  assert.equal(z.difference, '0');
  assert.equal(z.sign, 'zero');
});

test('long subtraction: 30 digits and bad input', () => {
  const v = E.tmLongSubtraction({ a: `1${'0'.repeat(29)}`, b: '1' });
  assert.equal(v.difference.replace(/,/g, ''), '9'.repeat(29));
  assert.ok(v.difference.startsWith('99,999,'));
  assert.equal(v.borrows, 29);
  assert.equal(E.tmLongSubtraction({ a: '1,000', b: '1' }).difference, '999');
  const f = RAW.tmLongSubtraction;
  assert.deepEqual(code(f, { a: '1'.repeat(31), b: '1' }), ['above_max', 'a']);
  assert.deepEqual(code(f, { a: '1', b: '0.12345678901' }), ['above_max', 'b']);
  assert.deepEqual(code(f, { a: '-5', b: '1' }), ['negative_value', 'a']);
  assert.deepEqual(code(f, { a: 'abc', b: '1' }), ['not_a_number', 'a']);
  assert.deepEqual(code(f, { a: '5', b: '' }), ['required', 'b']);
});

// ---- Pages: defaults and examples reproduce the answers ------------------------------------

test('textmath pages: defaults and examples give the numbers in the answers', () => {
  assert.deepEqual(runEx('wet-bulb-temperature-calculator').wetBulb, { n: 22.3, u: '°C' });
  assert.deepEqual(runEx('wet-bulb-temperature-calculator', 'stull').wetBulb, { n: 13.7, u: '°C' });
  assert.equal(runEx('letters-to-numbers-converter').sum, 124);
  assert.equal(runEx('letters-to-numbers-converter', 'decode').result, 'CAT DOG');
  assert.equal(runEx('digit-sum-calculator').digitSum, 45);
  assert.equal(runEx('digit-sum-calculator', 'eleven').div11, 'yes');
  assert.equal(runEx('long-subtraction-calculator').difference, '2,355');
  assert.equal(runEx('long-subtraction-calculator', 'negative').difference, 'negative 4,444');
});
