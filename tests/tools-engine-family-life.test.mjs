// Family life: engine values checked by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lfCatAge, lfJeansSize, catHumanYears, catStage } from '../lib/tools-engine/families/life/engines.js';
import { TOOLS } from '../lib/tools-engine/families/life/tools.js';
import { runTool } from '../lib/tools-engine/run.js';

const code = (c, field) => (e) => e.code === c && e.field === field;
const round1 = (x) => Math.round(x * 10) / 10;
const tool = (slug) => TOOLS().find((t) => t.slug === slug);

// ---- Cat age ----

test('cat age: International Cat Care points, then 4 a year', () => {
  const months = [0, 1, 2, 3, 4, 5, 6, 7, 12, 18, 24];
  assert.deepEqual(months.map((m) => round1(catHumanYears(m / 12))), [0, 1, 2, 4, 6, 8, 10, 12, 15, 21, 24]);
  assert.deepEqual([3, 4, 5, 10, 20].map(catHumanYears), [28, 32, 36, 56, 96]);
  const v = lfCatAge({ years: 5, months: 0 }).values;
  // 24 + 4 x 3 = 36; next birthday 24 + 4 x 4 = 40
  assert.deepEqual([v.human, v.catYears, v.stage, v.nextBirthday], [36, 5, 'youngAdult', 40]);
  assert.equal(v.table.length, 17);
  assert.deepEqual(v.table.slice(0, 4), [{ age: 0.5, human: 10, stage: 'kitten' }, { age: 1, human: 15, stage: 'youngAdult' }, { age: 1.5, human: 21, stage: 'youngAdult' }, { age: 2, human: 24, stage: 'youngAdult' }]);
  assert.deepEqual(v.table.at(-1), { age: 20, human: 96, stage: 'senior' });
});

test('cat age: linear between the table points', () => {
  // 6 months: 10 (table point)
  const k = lfCatAge({ years: 0, months: 6 }).values;
  assert.deepEqual([k.human, k.stage, k.nextBirthday], [10, 'kitten', 15]);
  // 9 months: 12 + 3 x 2 / 5 = 13.2
  assert.equal(lfCatAge({ years: 0, months: 9 }).values.human, 13.2);
  // 1 year 4 months (16 months): 15 + 6 x 4 / 6 = 19
  const y = lfCatAge({ years: 1, months: 4 }).values;
  assert.deepEqual([y.human, y.stage, y.nextBirthday], [19, 'youngAdult', 24]);
  // 1 year 9 months (21 months): 21 + 3 x 3 / 6 = 22.5
  assert.equal(lfCatAge({ years: 1, months: 9 }).values.human, 22.5);
  // 3 years 6 months: 24 + 4 x 1.5 = 30
  assert.equal(lfCatAge({ years: 3, months: 6 }).values.human, 30);
  // 14 years 3 months: 24 + 4 x 12.25 = 73
  assert.deepEqual([lfCatAge({ years: 14, months: 3 }).values.human, lfCatAge({ years: 14, months: 3 }).values.stage], [73, 'senior']);
  // 2 years 1 month: 24 + 4/12 = 24.33 -> 24.3
  assert.equal(lfCatAge({ years: 2, months: 1 }).values.human, 24.3);
  assert.equal(lfCatAge({ years: 0, months: 0 }).values.human, 0);
  // 30 years 11 months: 24 + 4 x 28.9167 = 139.67 -> 139.7
  assert.equal(lfCatAge({ years: 30, months: 11 }).values.human, 139.7);
});

test('cat age: AAHA/AAFP stages by completed years', () => {
  assert.deepEqual([0, 0.99, 1, 6.99, 7, 10, 10.5, 10.99, 11].map(catStage), ['kitten', 'kitten', 'youngAdult', 'youngAdult', 'matureAdult', 'matureAdult', 'matureAdult', 'matureAdult', 'senior']);
  assert.equal(lfCatAge({ years: 6, months: 11 }).values.stage, 'youngAdult');
  assert.equal(lfCatAge({ years: 10, months: 6 }).values.stage, 'matureAdult');
  assert.equal(lfCatAge({ years: 11, months: 0 }).values.stage, 'senior');
});

test('cat age: bad input', () => {
  assert.throws(() => lfCatAge({ years: -1, months: 0 }), code('below_min', 'years'));
  assert.throws(() => lfCatAge({ years: 31, months: 0 }), code('above_max', 'years'));
  assert.throws(() => lfCatAge({ years: 2, months: 12 }), code('above_max', 'months'));
  assert.throws(() => lfCatAge({ years: 2, months: -1 }), code('below_min', 'months'));
  assert.throws(() => lfCatAge({ years: 2.5, months: 0 }), code('required', 'years'));
  assert.throws(() => lfCatAge({ months: 0 }), code('required', 'years'));
});

// ---- Jeans ----

test('jeans: women W28 L32 on the HUGO BOSS chart', () => {
  const v = lfJeansSize({ gender: 'women', waist: 28, length: 32 }).values;
  // 28 x 2.54 = 71.12; 32 x 2.54 = 81.28
  assert.deepEqual([v.eu, v.uk, v.us, v.ukUs, v.fr, v.it, v.letter, v.match, v.series, v.alsoEu], ['38', '10', '6', null, '40', '42', 'M', 'listed', 'regular', null]);
  assert.deepEqual([v.waistCm, v.inseamCm], [71.1, 81.3]);
  assert.deepEqual(v.table.map((r) => [r.w, r.l, r.eu, r.letter]), [['27', 32, 36, 'S'], ['28/29', 32, 38, 'M'], ['30', 32, 40, 'L']]);
});

test('jeans: women length tabs keep the size; chart ends and W34 under two sizes', () => {
  for (const [l, series] of [[30, 'short'], [32, 'regular'], [34, 'long'], [36, 'extraLong'], [31, null]]) {
    const v = lfJeansSize({ gender: 'women', waist: 28, length: l }).values;
    assert.deepEqual([v.eu, v.series], ['38', series]);
  }
  const a = lfJeansSize({ gender: 'women', waist: 24, length: 30 }).values;
  assert.deepEqual([a.eu, a.uk, a.us, a.fr, a.it, a.letter, a.inseamCm], ['32', '4', '0', '34', '36', 'XXS', 76.2]);
  assert.deepEqual(a.table.map((r) => r.eu), [32, 34]);
  const b = lfJeansSize({ gender: 'women', waist: 34, length: 34 }).values;
  assert.deepEqual([b.eu, b.uk, b.us, b.fr, b.it, b.letter, b.match], ['44/46', '16/18', '12/14', '46/48', '48/50', 'XXL/XXXL', 'twoSizes']);
  assert.deepEqual(b.table.map((r) => r.eu), [42, 44, 46]);
  const c = lfJeansSize({ gender: 'women', waist: 35, length: 36 }).values;
  assert.deepEqual([c.eu, c.letter, c.waistCm, c.inseamCm], ['46', 'XXXL', 88.9, 91.4]);
});

test('jeans: men, the length picks the fit series', () => {
  const m = lfJeansSize({ gender: 'men', waist: 32, length: 32 }).values;
  assert.deepEqual([m.eu, m.uk, m.us, m.ukUs, m.fr, m.it, m.letter, m.series, m.alsoEu, m.waistCm], ['46', null, null, '30R', '46', '46', 'S', 'regular', '90', 81.3]);
  // extra long tab: W31/32 at L36 is EU 90
  const xl = lfJeansSize({ gender: 'men', waist: 32, length: 36 }).values;
  assert.deepEqual([xl.eu, xl.ukUs, xl.letter, xl.series, xl.alsoEu], ['90', '30L', 'S', 'extraLong', null]);
  // stocky tab: W31/32 at L30 is EU 23
  const st = lfJeansSize({ gender: 'men', waist: 32, length: 30 }).values;
  assert.deepEqual([st.eu, st.ukUs, st.series], ['23', '30E', 'stocky']);
  assert.deepEqual(st.table.map((r) => [r.w, r.l, r.eu]), [['29/30', 30, 22], ['31/32', 30, 23], ['33', 30, 24]]);
  // long tab: W33 at L34 is EU 94
  assert.deepEqual([lfJeansSize({ gender: 'men', waist: 33, length: 34 }).values.eu, lfJeansSize({ gender: 'men', waist: 33, length: 34 }).values.series], ['94', 'long']);
  // regular W38 is L34 (EU 54); the long tab also lists W38 L34 (EU 106)
  const r38 = lfJeansSize({ gender: 'men', waist: 38, length: 34 }).values;
  assert.deepEqual([r38.eu, r38.series, r38.alsoEu], ['54', 'regular', '106']);
  // stocky W38 and W40 are L32
  assert.deepEqual([lfJeansSize({ gender: 'men', waist: 40, length: 32 }).values.eu, lfJeansSize({ gender: 'men', waist: 40, length: 32 }).values.series], ['28', 'stocky']);
  // W32 L34 is on no tab: regular size with a warning
  const nl = lfJeansSize({ gender: 'men', waist: 32, length: 34 }).values;
  assert.deepEqual([nl.eu, nl.series], ['46', 'lengthNotListed']);
  assert.equal(lfJeansSize({ gender: 'men', waist: 44, length: 36 }).values.series, 'lengthNotListed');
});

test('jeans: men, between and double listed widths', () => {
  const b = lfJeansSize({ gender: 'men', waist: 37, length: 34 }).values;
  // long: W36 and W38 are both L34 (EU 102 and 106)
  assert.deepEqual([b.eu, b.ukUs, b.letter, b.match, b.series, b.inseamCm], ['102/106', '36L/38L', 'XL/XXL', 'between', 'long', 86.4]);
  assert.deepEqual(b.table.map((r) => r.eu), [98, 102, 106, 110]);
  // regular: W36 is L32 and W38 L34, so W37 L32 is on no series
  assert.deepEqual([lfJeansSize({ gender: 'men', waist: 37, length: 32 }).values.eu, lfJeansSize({ gender: 'men', waist: 37, length: 32 }).values.series], ['52/54', 'lengthNotListed']);
  const d = lfJeansSize({ gender: 'men', waist: 40, length: 34 }).values;
  assert.deepEqual([d.eu, d.ukUs, d.letter, d.match, d.series], ['56/58', '40R/42R', 'XXXL', 'twoSizes', 'regular']);
  assert.deepEqual(d.table.map((r) => r.eu), [54, 56, 58, 60]);
  const d36 = lfJeansSize({ gender: 'men', waist: 40, length: 36 }).values;
  assert.deepEqual([d36.eu, d36.series, d36.alsoEu], ['110/114', 'long', null]);
  const e = lfJeansSize({ gender: 'men', waist: 41, length: 34 }).values;
  assert.deepEqual([e.eu, e.letter, e.match], ['58/60', 'XXXL/4XL', 'between']);
  // 43 is not a listed width: it sits between the 42 and 44 of one column
  const f = lfJeansSize({ gender: 'men', waist: 43, length: 34 }).values;
  assert.deepEqual([f.eu, f.letter, f.match, f.series], ['60', '4XL', 'between', 'regular']);
  assert.equal(lfJeansSize({ gender: 'men', waist: 44, length: 34 }).values.match, 'listed');
  assert.deepEqual(lfJeansSize({ gender: 'men', waist: 29, length: 32 }).values.table.map((r) => r.w), ['29/30', '31/32']);
});

test('jeans: bad input', () => {
  assert.throws(() => lfJeansSize({ gender: 'women', waist: 23, length: 32 }), code('below_min', 'waist'));
  assert.throws(() => lfJeansSize({ gender: 'women', waist: 36, length: 32 }), code('above_max', 'waist'));
  assert.throws(() => lfJeansSize({ gender: 'men', waist: 28, length: 32 }), code('below_min', 'waist'));
  assert.throws(() => lfJeansSize({ gender: 'men', waist: 45, length: 32 }), code('above_max', 'waist'));
  assert.throws(() => lfJeansSize({ gender: 'women', waist: 28, length: 29 }), code('below_min', 'length'));
  assert.throws(() => lfJeansSize({ gender: 'women', waist: 28, length: 37 }), code('above_max', 'length'));
  assert.throws(() => lfJeansSize({ gender: 'women', waist: 28.5, length: 32 }), code('required', 'waist'));
  assert.throws(() => lfJeansSize({ gender: 'kids', waist: 28, length: 32 }), code('invalid_option', 'gender'));
});

test('life tools: the answers match the engines', () => {
  const cat = tool('cat-age-calculator');
  assert.equal(runTool(cat, { years: 5, months: 0 }).values.human, 36);
  assert.equal(runTool(cat, { years: 3, months: 6 }).values.human, 30);
  const jeans = tool('jeans-size-converter');
  const w = runTool(jeans, { gender: 'women', waist: 28, length: 32 }).values;
  assert.deepEqual([w.eu, w.uk, w.us, w.fr, w.it, w.letter, w.waistCm, w.inseamCm], ['38', '10', '6', '40', '42', 'M', 71.1, 81.3]);
  const m = runTool(jeans, { gender: 'men', waist: 32, length: 32 }).values;
  assert.deepEqual([m.eu, m.fr, m.it, m.letter], ['46', '46', '46', 'S']);
  assert.equal(runTool(jeans, { gender: 'men', waist: 32, length: 36 }).values.eu, '90');
  assert.equal(runTool(jeans, { gender: 'men', waist: 32, length: 30 }).values.eu, '23');
  assert.equal(runTool(cat, { years: 0, months: 6 }).values.human, 10);
});

// ---- Gas mark ----
import { lfGasMark, GAS_MARKS } from '../lib/tools-engine/families/life/engines.js';

const gas = (value, from) => lfGasMark({ value, from }).values;

test('gas mark: the scale, 250 + 25 x mark in °F, 1/2 and 1/4 below', () => {
  assert.deepEqual(GAS_MARKS.map((r) => [r[0], r[2]]), [[0.25, 225], [0.5, 250], [1, 275], [2, 300], [3, 325], [4, 350], [5, 375], [6, 400], [7, 425], [8, 450], [9, 475], [10, 500]]);
  // Gas mark 4: 350 °F = (350 - 32) x 5 / 9 = 176.67 °C, printed 180 °C, fan 160 °C.
  const v = gas(4, 'gasMark');
  assert.deepEqual(v.headline, { n: 177, u: '°C' });
  assert.deepEqual([v.c, v.cFan, v.f, v.recipeC, v.recipeFan], [{ n: 177, u: '°C' }, { n: 157, u: '°C' }, { n: 350, u: '°F' }, { n: 180, u: '°C' }, { n: 160, u: '°C' }]);
  assert.deepEqual([v.mark, v.markC, v.markF, v.range], [null, null, null, 'within']);
  // The exact column: 107, 121, 135, 149, 163, 177, 191, 204, 218, 232, 246, 260 °C.
  assert.deepEqual(v.table.map((r) => r.c), [107, 121, 135, 149, 163, 177, 191, 204, 218, 232, 246, 260]);
  assert.deepEqual(v.table.map((r) => r.recipeC), [110, 130, 140, 150, 170, 180, 190, 200, 220, 230, 240, 260]);
  assert.deepEqual(v.table.map((r) => r.mark).slice(0, 3), ['1/4', '1/2', '1']);
  assert.deepEqual(v.table[11], { mark: '10', f: 500, c: 260, recipeC: 260, recipeFan: 240 });
  // Gas mark 1/2: 250 °F = 121.1 °C; 1/4: 225 °F = 107.2 °C; 6: 400 °F = 204.4 °C.
  assert.deepEqual([gas(0.5, 'gasMark').headline.n, gas(0.5, 'gasMark').recipeC.n], [121, 130]);
  assert.deepEqual([gas(0.25, 'gasMark').headline.n, gas(0.25, 'gasMark').f.n], [107, 225]);
  assert.deepEqual([gas(6, 'gasMark').headline.n, gas(6, 'gasMark').recipeC.n], [204, 200]);
  assert.deepEqual([gas(1, 'gasMark').headline.n, gas(10, 'gasMark').f.n], [135, 500]);
});

test('gas mark: from °C, fan °C and °F to the nearest mark', () => {
  // 180 °C = 356 °F: nearest 350 °F, gas mark 4 (176.67 °C).
  const c = gas(180, 'c');
  assert.deepEqual([c.headline, c.mark, c.f.n, c.cFan.n, c.markC.n, c.markF.n, c.recipeC.n], [{ n: 4, u: 'gas mark' }, 'm4', 356, 160, 177, 350, 180]);
  // Fan 160 °C is 180 °C conventional: gas mark 4 again.
  assert.deepEqual([gas(160, 'cFan').headline.n, gas(160, 'cFan').c.n], [4, 180]);
  // 200 °C = 392 °F: gas mark 6 (400 °F); 375 °F is gas mark 5.
  assert.equal(gas(200, 'c').headline.n, 6);
  assert.deepEqual([gas(375, 'f').headline.n, gas(375, 'f').c.n], [5, 191]);
  // 170 °C (338 °F) is 13 °F from gas mark 3 and 12 °F from gas mark 4, but recipes print it as gas mark 3.
  const r = lfGasMark({ value: 170, from: 'c' });
  assert.deepEqual([r.values.headline.n, r.values.mark], [3, 'm3']);
  assert.equal(r.assumptions.length, 2);
  assert.equal(gas(150, 'cFan').headline.n, 3);
  // 171 °C is no recipe value: nearest by degrees, gas mark 4. In °F, 338 is gas mark 4 too.
  assert.equal(gas(171, 'c').headline.n, 4);
  assert.equal(gas(338, 'f').headline.n, 4);
  // A tie at 237.5 °F goes to the cooler mark, 1/4; 238 °F reads 1/2.
  assert.deepEqual([gas(237.5, 'f').headline.n, gas(237.5, 'f').mark], [0.25, 'quarter']);
  assert.equal(gas(238, 'f').headline.n, 0.5);
  assert.equal(gas(250, 'f').mark, 'half');
});

test('gas mark: outside the scale', () => {
  // Half a step beyond the ends still reads as the end: 212.5 °F and 512.5 °F.
  assert.equal(gas(212.5, 'f').headline.n, 0.25);
  assert.equal(gas(512.5, 'f').headline.n, 10);
  const lo = gas(100, 'c'); // 212 °F
  assert.deepEqual([lo.headline, lo.mark, lo.range, lo.f.n, lo.recipeC, lo.markC], [null, 'below', 'below', 212, null, null]);
  const hi = gas(270, 'c'); // 518 °F
  assert.deepEqual([hi.headline, hi.mark, hi.range, hi.f.n, hi.recipeFan], [null, 'above', 'above', 518, null]);
  // 260 °C is the recipe value of gas mark 10.
  assert.equal(gas(260, 'c').headline.n, 10);
  assert.deepEqual([gas(0, 'c').mark, gas(32, 'f').c.n, gas(575, 'f').mark], ['below', 0, 'above']);
});

test('gas mark: bad input', () => {
  assert.throws(() => lfGasMark({ value: 4, from: 'k' }), code('invalid_option', 'from'));
  assert.throws(() => lfGasMark({ value: 0, from: 'gasMark' }), code('below_min', 'value'));
  assert.throws(() => lfGasMark({ value: 11, from: 'gasMark' }), code('above_max', 'value'));
  assert.throws(() => lfGasMark({ value: 4.5, from: 'gasMark' }), code('not_an_integer', 'value'));
  assert.throws(() => lfGasMark({ value: 0.75, from: 'gasMark' }), code('not_an_integer', 'value'));
  assert.throws(() => lfGasMark({ value: -1, from: 'c' }), code('below_min', 'value'));
  assert.throws(() => lfGasMark({ value: 301, from: 'cFan' }), code('above_max', 'value'));
  assert.throws(() => lfGasMark({ value: 31, from: 'f' }), code('below_min', 'value'));
  assert.throws(() => lfGasMark({ value: 576, from: 'f' }), code('above_max', 'value'));
  assert.throws(() => lfGasMark({ from: 'c' }), code('required', 'value'));
});

test('gas mark: the answer matches the engine', () => {
  const t = tool('gas-mark-converter');
  assert.match(t.answer, /Gas mark 4 is 350 °F, which is about 177 °C; most UK recipes print it as 180 °C, or 160 °C for a fan oven/);
  const v = runTool(t, { value: 4, from: 'gasMark' }).values;
  assert.deepEqual([v.f.n, v.headline.n, v.recipeC.n, v.recipeFan.n], [350, 177, 180, 160]);
  assert.match(t.answer, /gas mark 6 is 400 °F, about 204 °C, printed as 200 °C/);
  assert.match(t.answer, /200 °C is gas mark 6 and 375 °F is gas mark 5/);
  assert.equal(runTool(t, { value: 200, from: 'c' }).values.headline.n, 6);
  assert.equal(runTool(t, { value: 375, from: 'f' }).values.headline.n, 5);
});
