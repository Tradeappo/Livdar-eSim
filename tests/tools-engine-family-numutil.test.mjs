// Family numutil and the batch 27 pair converters: values checked by hand
// against the cited references (W3C CSS Values and Units 6.2 for 96 px per
// inch, NIST DLMF 4.42 for the law of cosines, NIST SP 811 Appendix B for
// every conversion factor and the hp, PS, mph and g values, Euclidean
// division as defined in Knuth, The Art of Computer Programming, Vol. 1, 1.2.4).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ENGINES, nuParseFeetInches } from '../lib/tools-engine/families/numutil/engines.js';
import { TOOLS, ART } from '../lib/tools-engine/families/numutil/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { checkTool } from '../lib/tools-engine/quality-gate.js';
import { formatValue } from '../lib/tools-engine/format.js';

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
const near = (q, b, rel = 1e-6) => {
  const a = typeof q === 'object' && q !== null ? q.n : q;
  assert.ok(Math.abs(a - b) <= rel * Math.abs(b) + 1e-12, `${a} vs ${b}`);
};

test('numutil: ten HOLD tools, batch 27, ids NU001 to NU010, art for each', () => {
  const tools = TOOLS();
  assert.equal(tools.length, 10);
  assert.deepEqual(tools.map((t) => t.id), Array.from({ length: 10 }, (_, i) => `NU${String(i + 1).padStart(3, '0')}`));
  for (const t of tools) {
    assert.equal(t.status, 'HOLD');
    assert.equal(t.batch, 27);
    assert.ok(RAW[t.fn], `${t.slug} engine`);
    assert.ok(ART[t.slug], `${t.slug} art`);
    assert.deepEqual(checkTool(engineToolBySlug(t.slug)).failed, [], t.slug);
  }
});

test('pixels to inches: inches = px / PPI, 1 in = 2.54 cm, CSS 96 px per inch (W3C)', () => {
  const v = E.nuPixelsToInches({ mode: 'toLength', pixels: 3000, ppi: 300 });
  near(v.inches, 10); near(v.cm, 25.4); near(v.mm, 254); near(v.cssInches, 31.25);
  near(v.ppcm, 300 / 2.54);
  near(E.nuPixelsToInches({ mode: 'toLength', pixels: 3000, ppi: 150 }).inches, 20);
  near(E.nuPixelsToInches({ mode: 'toLength', pixels: 1920, ppi: 96 }).cssInches, 20);
  const back = E.nuPixelsToInches({ mode: 'toPixels', length: 8, lengthUnit: 'in', ppi: 300 });
  near(back.pixels, 2400);
  near(E.nuPixelsToInches({ mode: 'toPixels', length: 20, lengthUnit: 'cm', ppi: 300 }).pixels, 2362, 0);
  assert.deepEqual(code(RAW.nuPixelsToInches, { mode: 'toLength', pixels: 0, ppi: 300 }), ['below_min', 'pixels']);
  assert.deepEqual(code(RAW.nuPixelsToInches, { mode: 'toLength', pixels: 10, ppi: 300, lengthUnit: 'ft' }), ['invalid_option', 'lengthUnit']);
});

test('law of cosines: SAS and SSS (NIST DLMF 4.42)', () => {
  // c² = 25 + 49 - 70 cos 60° = 39.
  const sas = E.nuLawOfCosines({ given: 'sas', a: 5, b: 7, C: 60 });
  near(sas.c, Math.sqrt(39)); near(sas.headline, Math.sqrt(39));
  near(sas.A, 43.897886, 1e-6); near(sas.B, 76.102114, 1e-6);
  near(sas.area, 35 * Math.sqrt(3) / 4); near(sas.perimeter, 12 + Math.sqrt(39));
  assert.equal(sas.kind, 'acute');
  // cos C = (25 + 36 - 49) / 60 = 0.2; Heron: s = 9, area = √(9 x 4 x 3 x 2) = 6√6.
  const sss = E.nuLawOfCosines({ given: 'sss', a: 5, b: 6, c: 7 });
  near(sss.C, Math.acos(0.2) * 180 / Math.PI); near(sss.area, 6 * Math.sqrt(6));
  near(sss.A.n + sss.B.n + sss.C.n, 180);
  const right = E.nuLawOfCosines({ given: 'sss', a: 3, b: 4, c: 5 });
  near(right.C, 90); assert.equal(right.kind, 'right'); near(right.area, 6);
  assert.equal(E.nuLawOfCosines({ given: 'sss', a: 3, b: 4, c: 6 }).kind, 'obtuse');
  assert.ok(code(RAW.nuLawOfCosines, { given: 'sss', a: 1, b: 2, c: 3 }), 'degenerate triangle refused');
});

test('inch fractions: exact feet and inches, rounded to the chosen mark', () => {
  assert.deepEqual(nuParseFeetInches('5\' 3 1/2"', 'a'), { n: 127n, d: 2n });
  assert.deepEqual(nuParseFeetInches('5 ft 3-1/2 in', 'a'), { n: 127n, d: 2n });
  assert.deepEqual(nuParseFeetInches('7/8', 'a'), { n: 7n, d: 8n });
  assert.deepEqual(nuParseFeetInches('63.5', 'a'), { n: 127n, d: 2n });
  // 63 1/2 + 43 15/16 = 107 7/16 in = 8' 11 7/16"; x 25.4 = 2,728.9125 mm.
  const add = E.nuInchFraction({ a: '5\' 3 1/2"', op: 'add', b: '3\' 7 15/16"', precision: '16' });
  assert.equal(add.result, '8\' 11 7/16"');
  near(add.decimalIn, 107.4375); near(add.mm, 2728.9125);
  assert.equal(E.nuInchFraction({ a: '10\'', op: 'subtract', b: '4\' 5 3/8"', precision: '16' }).result, '5\' 6 5/8"');
  assert.equal(E.nuInchFraction({ a: '2 9/32', op: 'add', b: '1 13/32', precision: '32' }).result, '3 11/16"');
  // 1/3 in to the nearest 1/16 is 5/16 (5.333 sixteenths).
  const third = E.nuInchFraction({ a: '1/3', op: 'add', b: '0', precision: '16' });
  assert.equal(third.result, '5/16"'); near(third.error, 5 / 16 - 1 / 3);
  assert.equal(E.nuInchFraction({ a: '1', op: 'subtract', b: '2 1/2', precision: '16' }).result, '-1 1/2"');
  assert.deepEqual(code(RAW.nuInchFraction, { a: '3/0', op: 'add', b: '1', precision: '16' }), ['division_by_zero', 'a']);
  assert.deepEqual(code(RAW.nuInchFraction, { a: 'abc', op: 'add', b: '1', precision: '16' }), ['invalid_fraction', 'a']);
});

test('integers: sign rules and Euclidean division', () => {
  assert.deepEqual([E.nuInteger({ a: -8, op: 'add', b: 5 }).result.n, E.nuInteger({ a: -8, op: 'add', b: 5 }).rule], [-3, 'addDiff']);
  assert.equal(E.nuInteger({ a: 4, op: 'subtract', b: -6 }).result.n, 10);
  const mul = E.nuInteger({ a: -6, op: 'multiply', b: -7 });
  assert.deepEqual([mul.result.n, mul.rule, mul.sign], [42, 'mulSame', 'positive']);
  // -17 = 5 x (-4) + 3 with 0 ≤ 3 < 5.
  const div = E.nuInteger({ a: -17, op: 'divide', b: 5 });
  assert.deepEqual([div.result.n, div.quotient, div.remainder, div.rule], [-3.4, -4, 3, 'divDiff']);
  assert.equal(div.fraction, '-17/5 = -3 2/5');
  const div2 = E.nuInteger({ a: 17, op: 'divide', b: -5 });
  assert.deepEqual([div2.quotient, div2.remainder], [-3, 2]);
  assert.equal(E.nuInteger({ a: 0, op: 'multiply', b: -9 }).rule, 'mulZero');
  assert.deepEqual(code(RAW.nuInteger, { a: 1, op: 'divide', b: 0 }), ['division_by_zero', 'b']);
  assert.deepEqual(code(RAW.nuInteger, { a: 1.5, op: 'add', b: 0 }), ['not_an_integer', 'a']);
});

test('multiples: n x k, common multiples are the multiples of the LCM', () => {
  const v = E.nuMultiples({ numbers: '4, 6', count: 5 });
  assert.equal(v.list, '12, 24, 36, 48, 60'); assert.equal(v.lcm, 12); assert.equal(v.nth, 60);
  assert.equal(v.rows[0].multiples, '4, 8, 12, 16, 20');
  assert.equal(E.nuMultiples({ numbers: '7', count: 12 }).nth, 84);
  assert.equal(E.nuMultiples({ numbers: '3 5 10', count: 5 }).lcm, 30);
  assert.equal(E.nuMultiples({ numbers: '1000000', count: 3 }).list, '1,000,000, 2,000,000, 3,000,000');
  assert.deepEqual(code(RAW.nuMultiples, { numbers: '0', count: 5 }), ['below_min', 'numbers']);
  assert.deepEqual(code(RAW.nuMultiples, { numbers: '1 2 3 4 5 6', count: 5 }), ['too_many_items', 'numbers']);
  assert.deepEqual(code(RAW.nuMultiples, { numbers: '2.5', count: 5 }), ['not_an_integer', 'numbers']);
});

test('square numbers: n², perfect squares and the squares around n', () => {
  const v = E.nuSquareNumber({ n: 50 });
  assert.deepEqual([v.square.n, v.perfect, v.lower, v.upper, v.nearest], [2500, 'no', 49, 64, 49]);
  const p = E.nuSquareNumber({ n: 144 });
  assert.deepEqual([p.square.n, p.perfect, p.root.n], [20736, 'yes', 12]);
  const neg = E.nuSquareNumber({ n: -2.5 });
  assert.deepEqual([neg.square.n, neg.perfect, neg.nearest], [6.25, 'negative', null]);
  assert.equal(E.nuSquareNumber({ n: 1.5 }).exact, '2.25');
  assert.equal(E.nuSquareNumber({ n: 2.5 }).perfect, 'notWhole');
  assert.equal(E.nuSquareNumber({ n: 1000000 }).square.n, 1e12);
});

test('sum: exact decimal addition, count and mean', () => {
  const v = E.nuSum({ numbers: '12.5, 7.25, 3, 0.1, 0.2' });
  assert.deepEqual([v.sum.n, v.exact, v.count, v.mean.n], [23.05, '23.05', 5, 4.61]);
  assert.equal(E.nuSum({ numbers: '0.1 0.2' }).sum.n, 0.3, '0.1 + 0.2 is exactly 0.3');
  const s = E.nuSum({ numbers: '10, -4, 2.5' });
  assert.deepEqual([s.sum.n, s.positive.n, s.negative.n], [8.5, 12.5, -4]);
  assert.equal(E.nuSum({ numbers: '1,5; 2,25; 3' }).sum.n, 6.75);
  assert.deepEqual(code(RAW.nuSum, { numbers: '1, x' }), ['not_a_number', 'numbers']);
});

test('compare: cross multiplication and the common denominator', () => {
  const v = E.nuCompare({ a: '3/4', b: '2/3' });
  assert.deepEqual([v.statement, v.relation, v.exactDifference, v.common], ['3/4 > 2/3', 'gt', '1/12', '9/12 and 8/12']);
  assert.equal(E.nuCompare({ a: '-1/2', b: '-1/3' }).relation, 'lt');
  assert.equal(E.nuCompare({ a: '2 1/4', b: '2.25' }).relation, 'eq');
  assert.equal(E.nuCompare({ a: '0.1', b: '1/10' }).relation, 'eq');
  assert.deepEqual(code(RAW.nuCompare, { a: '1/0', b: '1' }), ['division_by_zero', 'a']);
});

test('0 to 60: t = v / a and t = m v² / 2P (NIST SP 811 factors)', () => {
  const v60 = 60 * 0.44704; const g = 9.80665;
  const a = E.nuZeroToSixty({ mode: 'accel', target: 'mph60', accel: 0.5, accelUnit: 'g' });
  near(a.time, v60 / (0.5 * g)); near(a.distance, v60 ** 2 / (2 * 0.5 * g));
  near(a.other, (100 / 3.6) / (0.5 * g));
  near(a.time, 5.4702, 1e-4);
  assert.equal(a.ptw, null);
  const p = E.nuZeroToSixty({ mode: 'power', target: 'mph60', power: 150, powerUnit: 'kw', mass: 1500, massUnit: 'kg' });
  near(p.time, 1500 * v60 ** 2 / (2 * 150000)); near(p.time, 3.5972, 1e-4);
  near(p.distance, (2 / 3) * v60 * p.time.n);
  near(p.energy, 0.5 * 1500 * v60 ** 2 / 1000);
  const hp = E.nuZeroToSixty({ mode: 'power', target: 'kmh100', power: 200, powerUnit: 'hp', mass: 3300, massUnit: 'lb' });
  near(hp.time, 3300 * 0.45359237 * (100 / 3.6) ** 2 / (2 * 200 * 745.69987158227022));
  assert.deepEqual(code(RAW.nuZeroToSixty, { mode: 'accel', target: 'mph60', accel: 0, accelUnit: 'g' }), ['below_min', 'accel']);
});

test('adding machine: running subtotals in exact decimals', () => {
  const v = E.nuAddingMachine({ entries: [{ op: 'add', amount: 120.5, note: 'a' }, { op: 'add', amount: 79.99, note: '' }, { op: 'subtract', amount: 25.49, note: '' }] });
  assert.deepEqual([v.total.n, v.added.n, v.subtracted.n, v.lines], [175, 200.49, 25.49, 3]);
  assert.deepEqual(v.rows.map((r) => r.subtotal.n), [120.5, 200.49, 175]);
  assert.equal(E.nuAddingMachine({ entries: [{ op: 'add', amount: 0.1 }, { op: 'add', amount: 0.2 }] }).total.n, 0.3);
  assert.deepEqual(code(RAW.nuAddingMachine, { entries: [] }), ['too_few_items', 'entries']);
});

test('worked answers: every figure quoted in an answer is what the engine gives', () => {
  const px = runEx('pixels-to-inches', 'photo');
  near(px.inches, 10); near(px.cm, 25.4);
  near(runEx('pixels-to-inches', 'print').pixels, 2400);
  const lc = runEx('law-of-cosines-calculator', 'sas');
  assert.equal(formatValue('qty', { n: lc.c.n }), '6.24'); near(lc.A, 43.9, 1e-3); near(lc.B, 76.1, 1e-3);
  near(runEx('law-of-cosines-calculator', 'sss').C, 78.46, 1e-4);
  assert.equal(runEx('inch-fraction-calculator', 'add').result, '8\' 11 7/16"');
  assert.equal(runEx('integer-calculator', 'subtract').result.n, 10);
  assert.equal(runEx('multiples-calculator', 'pair').list, '12, 24, 36, 48, 60');
  assert.equal(runEx('square-number-calculator', 'fifty').nearest, 49);
  near(runEx('sum-calculator', 'negatives').sum, 8.5);
  assert.equal(runEx('number-comparison-calculator', 'equal').relation, 'eq');
  near(runEx('zero-to-sixty-calculator', 'half-g').time, 5.47, 1e-3);
  near(runEx('zero-to-sixty-calculator', 'half-g').distance, 73.4, 1e-3);
  near(runEx('zero-to-sixty-calculator', 'kmh').time, 5.67, 1e-3);
  near(runEx('zero-to-sixty-calculator', 'power').time, 3.6, 1e-3);
  near(runEx('adding-machine', 'invoices').total, 175);
});

// Batch 27 pair converters: factors from NIST SP 811 Appendix B.
test('batch 27 converters: NIST SP 811 factors', () => {
  const conv = (slug, value, from) => {
    const t = engineToolBySlug(slug);
    assert.ok(['HOLD', 'APPROVED'].includes(t.status), slug); // published in Wave 9 (2026-12-21)
    assert.deepEqual(checkTool(t).failed, [], slug);
    return runTool(t, { ...resolveDefaults(t, {}), value, ...(from ? { from } : {}) }).values.headline;
  };
  near(conv('barrels-to-liters', 1), 158.987294928); // 42 US gal x 3.785411784 L
  near(conv('cc-to-ml', 250), 250);
  near(conv('dm-to-meters', 25), 2.5);
  near(conv('grams-to-mg', 2.5), 2500);
  near(conv('mg-to-lbs', 1000000), 1 / 0.45359237 / 1000 * 1000); // 1 kg in lb
  near(conv('mg-to-ounces', 28349.523125), 1); // 1 oz = 28.349523125 g
  near(conv('nanometers-to-meters', 550), 5.5e-7);
  near(conv('mmhg-to-atm', 760), 1);
  near(conv('torr-to-atm', 380), 0.5);
  near(conv('mph-to-km-per-second', 1000), 0.44704); // 1 mph = 0.44704 m/s
  near(conv('inch-pounds-to-newton-meters', 1), 0.1129848290276167); // 0.0254 m x 4.4482216152605 N
  assert.equal(formatValue('qty', { n: 5.5e-7, u: 'm' }), '0.00000055 m');
});
