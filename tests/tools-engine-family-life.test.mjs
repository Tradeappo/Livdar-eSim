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

// ---- Recipe scaler ----
import { lfRecipeScale, scalePieces, lfRoastTime, lfClothingSize, CLOTHING_WOMEN, CLOTHING_MEN } from '../lib/tools-engine/families/life/engines.js';

const scale = (servings, wanted, items) => lfRecipeScale({ servings, wanted, items }).values;
const amounts = (v) => v.rows.map((r) => [r.scaled.n, r.scaled.u]);

test('recipe scaler: every amount times wanted / recipe servings', () => {
  // 6 / 4 = 1.5: 200 g -> 300 g, 300 ml -> 450 ml, 2 eggs -> 3, 2 tbsp -> 3, 30 g -> 45 g, 2 tsp -> 3.
  const v = scale(4, 6, [
    { label: 'flour', amount: 200, unit: 'g' }, { label: 'milk', amount: 300, unit: 'ml' }, { label: 'eggs', amount: 2, unit: 'piece' },
    { label: 'sugar', amount: 2, unit: 'tbsp' }, { label: 'butter', amount: 30, unit: 'g' }, { label: 'bakingPowder', amount: 2, unit: 'tsp' },
  ]);
  assert.deepEqual([v.factor, v.servings, v.wanted, v.count, v.roundedPieces], [1.5, 4, 6, 6, 0]);
  assert.deepEqual(amounts(v), [[300, 'g'], [450, 'ml'], [3, 'pc'], [3, 'tbsp'], [45, 'g'], [3, 'tsp']]);
  assert.deepEqual(v.rows[0], { label: 'flour', original: { n: 200, u: 'g' }, scaled: { n: 300, u: 'g' }, exact: null });
  assert.deepEqual(v.rows[2].exact, { n: 3, u: 'pc' });
});

test('recipe scaler: scaling down, decimals and whole eggs', () => {
  // 8 / 24 = 0.3333: 2.25 cups -> 0.75, 1 cup -> 0.33, 0.75 cup -> 0.25, 2 eggs -> 0.67 -> 1 egg, 1 tsp -> 0.33.
  const v = scale(24, 8, [
    { label: 'flour', amount: 2.25, unit: 'cup' }, { label: 'butter', amount: 1, unit: 'cup' }, { label: 'sugar', amount: 0.75, unit: 'cup' },
    { label: 'eggs', amount: 2, unit: 'piece' }, { label: 'salt', amount: 1, unit: 'tsp' },
  ]);
  assert.deepEqual([v.factor, v.roundedPieces], [0.3333, 1]);
  assert.deepEqual(amounts(v), [[0.75, 'cup'], [0.33, 'cup'], [0.25, 'cup'], [1, 'pc'], [0.33, 'tsp']]);
  assert.deepEqual(v.rows[3].exact, { n: 0.67, u: 'pc' });
  // 10 / 4 = 2.5: 1 lb -> 2.5 lb, 1 onion -> 2.5 -> 3 (a half rounds up), 15 oz -> 37.5 oz, 28 oz -> 70 oz, 2 tbsp -> 5 tbsp; litres show as L.
  const c = scale(4, 10, [
    { label: 'meat', amount: 1, unit: 'lb' }, { label: 'vegetables', amount: 1, unit: 'piece' }, { label: 'other1', amount: 15, unit: 'oz' },
    { label: 'other2', amount: 28, unit: 'oz' }, { label: 'other3', amount: 2, unit: 'tbsp' }, { label: 'water', amount: 0.4, unit: 'l' },
  ]);
  assert.deepEqual(amounts(c), [[2.5, 'lb'], [3, 'pc'], [37.5, 'oz'], [70, 'oz'], [5, 'tbsp'], [1, 'L']]);
  assert.equal(c.roundedPieces, 1);
  // Pieces: nearest whole piece, a half up, never below 1 when above 0.
  assert.deepEqual([0, 0.2, 0.5, 1.49, 1.5, 2.4, 2.5].map(scalePieces), [0, 1, 1, 1, 2, 2, 3]);
});

test('recipe scaler: edges', () => {
  // Same servings: nothing changes. Zero stays zero, also in pieces.
  const same = scale(4, 4, [{ label: 'flour', amount: 123.456, unit: 'g' }, { label: 'eggs', amount: 0, unit: 'piece' }, { label: 'salt', amount: 0, unit: 'g' }]);
  assert.deepEqual([same.factor, ...amounts(same).map((a) => a[0]), same.roundedPieces], [1, 123.46, 0, 0, 0]);
  // Largest values: 1 serving to 1,000 multiplies 100,000 g by 1,000.
  const big = scale(1, 1000, [{ label: 'flour', amount: 1e5, unit: 'g' }]);
  assert.deepEqual([big.factor, big.rows[0].scaled.n], [1000, 1e8]);
  // 1,000 servings to 1: 1 egg -> 0.001 -> still 1 egg.
  const tiny = scale(1000, 1, [{ label: 'eggs', amount: 1, unit: 'piece' }]);
  assert.deepEqual([tiny.factor, tiny.rows[0].scaled.n, tiny.rows[0].exact.n], [0.001, 1, 0]);
});

test('recipe scaler: bad input', () => {
  const row = [{ label: 'flour', amount: 100, unit: 'g' }];
  assert.throws(() => lfRecipeScale({ servings: 0, wanted: 4, items: row }), code('below_min', 'servings'));
  assert.throws(() => lfRecipeScale({ servings: 1001, wanted: 4, items: row }), code('above_max', 'servings'));
  assert.throws(() => lfRecipeScale({ servings: 2.5, wanted: 4, items: row }), code('required', 'servings'));
  assert.throws(() => lfRecipeScale({ servings: 4, wanted: 0, items: row }), code('below_min', 'wanted'));
  assert.throws(() => lfRecipeScale({ servings: 4, wanted: 1001, items: row }), code('above_max', 'wanted'));
  assert.throws(() => lfRecipeScale({ servings: 4, wanted: 6, items: [] }), code('invalid_list', 'items'));
  assert.throws(() => lfRecipeScale({ servings: 4, wanted: 6, items: Array(13).fill(row[0]) }), code('too_many_items', 'items'));
  assert.throws(() => lfRecipeScale({ servings: 4, wanted: 6, items: [{ label: 'flour', amount: -1, unit: 'g' }] }), code('below_min', 'items.0.amount'));
  assert.throws(() => lfRecipeScale({ servings: 4, wanted: 6, items: [row[0], { label: 'flour', amount: 100001, unit: 'g' }] }), code('above_max', 'items.1.amount'));
  assert.throws(() => lfRecipeScale({ servings: 4, wanted: 6, items: [{ label: 'salt', amount: 1, unit: 'pinch' }] }), code('invalid_option', 'items.0.unit'));
  // Through the form: a row with an empty amount is caught by the schema.
  const r = runTool(tool('recipe-scaler'), { servings: '4', wanted: '6', items: [{ label: 'flour', amount: '', unit: 'g' }] });
  assert.equal(r.ok, false);
});

test('recipe scaler: the answer matches the engine', () => {
  const t = tool('recipe-scaler');
  const d = runTool(t, { servings: 4, wanted: 6, items: t.examples[0].input.items }).values;
  assert.deepEqual([d.factor, ...amounts(d).map((a) => a[0])], [1.5, 300, 450, 3, 3, 45, 3]);
  assert.match(t.answer, /factor of 6 \/ 4 = 1\.5: 200 g of flour becomes 300 g, 300 ml of milk 450 ml, 2 tbsp of sugar 3 tbsp and 2 eggs 3 eggs/);
  const c = runTool(t, t.examples[1].input).values;
  assert.deepEqual([c.factor, c.rows[0].scaled.n, c.rows[1].scaled.n, c.rows[3].exact.n, c.rows[3].scaled.n], [0.3333, 0.75, 0.33, 0.67, 1]);
  assert.match(t.answer, /factor of 0\.333: 2\.25 cups of flour become 0\.75 cup, 1 cup of butter 0\.33 cup, and 2 eggs become 0\.67 egg, rounded to 1 whole egg/);
});

// ---- Roast cooking time ----

const roast = (meat, weight, unit = 'lb') => lfRoastTime({ meat, unit, weight }).values;
const span = (v) => [v.minTime?.minutes ?? null, v.maxTime?.minutes ?? null, v.time, v.fit];

test('roast: USDA turkey timetable at 325 °F', () => {
  // 16 lb is in the 14 to 18 lb row: 3 3/4 to 4 1/4 hours.
  const v = roast('turkey', 16);
  assert.deepEqual(span(v), [225, 255, '3 h 45 min to 4 h 15 min', 'listed']);
  assert.deepEqual([v.chartRow, v.ovenF, v.ovenC, v.safeF, v.safeC, v.rest, v.weightLb, v.weightKg, v.perLb], ['14 to 18 lb', { n: 325, u: '°F' }, { n: 163, u: '°C' }, { n: 165, u: '°F' }, { n: 74, u: '°C' }, 'stand20', 16, 7.26, null]);
  assert.equal(v.chartRange, '8 to 24 lb (3.6 to 10.9 kg)');
  assert.equal(v.table.length, 5);
  assert.deepEqual(v.table[0], { lb: '8 to 12 lb', kg: '3.6 to 5.4 kg', time: '2 h 45 min to 3 h 00 min' });
  // 12 lb ends the 8 to 12 row and starts the 12 to 14 row: 2 3/4 to 3 3/4 hours.
  const edge = roast('turkey', 12);
  assert.deepEqual(span(edge), [165, 225, '2 h 45 min to 3 h 45 min', 'twoRows']);
  assert.equal(edge.chartRow, '8 to 12 lb and 12 to 14 lb');
  // Chart ends: 8 lb and 24 lb; just outside, no time.
  assert.deepEqual(span(roast('turkey', 8)), [165, 180, '2 h 45 min to 3 h 00 min', 'listed']);
  assert.deepEqual(span(roast('turkey', 24)), [270, 300, '4 h 30 min to 5 h 00 min', 'listed']);
  assert.deepEqual(span(roast('turkey', 7.9)), [null, null, null, 'below']);
  assert.deepEqual(span(roast('turkey', 24.1)), [null, null, null, 'above']);
  assert.equal(roast('turkey', 24.1).chartRow, null);
  // Stuffed: 10 lb is 3 to 3 1/2 hours, 22 lb 4 3/4 to 5 1/4 hours. Breast 6 lb: 1 1/2 to 3 1/4 hours.
  assert.deepEqual(span(roast('turkeyStuffed', 10)), [180, 210, '3 h 00 min to 3 h 30 min', 'listed']);
  assert.deepEqual(span(roast('turkeyStuffed', 22)), [285, 315, '4 h 45 min to 5 h 15 min', 'listed']);
  assert.equal(lfRoastTime({ meat: 'turkeyStuffed', unit: 'lb', weight: 10 }).assumptions.length, 2);
  assert.deepEqual(span(roast('turkeyBreast', 6)), [90, 195, '1 h 30 min to 3 h 15 min', 'listed']);
  // In kilograms: 7 kg = 15.43 lb, the 14 to 18 lb row; 14 kg (30.86 lb) is above the chart.
  assert.deepEqual(span(roast('turkey', 7, 'kg')), [225, 255, '3 h 45 min to 4 h 15 min', 'listed']);
  assert.equal(roast('turkey', 14, 'kg').fit, 'above');
});

test('roast: chicken at 350 °F, rows and the gap between them', () => {
  // 1.6 kg = 3.53 lb: the 3 to 4 lb row, 1 1/4 to 1 1/2 hours; 350 °F = 176.7 °C -> 177 °C.
  const c = roast('chicken', 1.6, 'kg');
  assert.deepEqual(span(c), [75, 90, '1 h 15 min to 1 h 30 min', 'listed']);
  assert.deepEqual([c.ovenF.n, c.ovenC.n, c.weightLb, c.weightKg, c.chartRange], [350, 177, 3.53, 1.6, '3 to 7 lb (1.4 to 3.2 kg)']);
  // 4.5 lb is between 3 to 4 lb and 5 to 7 lb: 1 h 15 min to 2 h 15 min.
  const gap = roast('chicken', 4.5);
  assert.deepEqual(span(gap), [75, 135, '1 h 15 min to 2 h 15 min', 'between']);
  assert.equal(gap.chartRow, '3 to 4 lb and 5 to 7 lb');
  assert.deepEqual(span(roast('chicken', 4)), [75, 90, '1 h 15 min to 1 h 30 min', 'listed']);
  assert.deepEqual(span(roast('chicken', 5)), [120, 135, '2 h 00 min to 2 h 15 min', 'listed']);
  assert.equal(roast('chicken', 2.9).fit, 'below');
  assert.equal(roast('chicken', 0.5, 'kg').fit, 'below');
});

test('roast: beef, pork and lamb in minutes per pound', () => {
  // 2.5 kg = 5.5116 lb: 23 x 5.5116 = 126.8 -> 127 min; 30 x 5.5116 = 165.3 -> 165 min. Safe at 145 °F (63 °C) with a 3 minute rest.
  const b = roast('beef', 2.5, 'kg');
  assert.deepEqual(span(b), [127, 165, '2 h 07 min to 2 h 45 min', 'listed']);
  assert.deepEqual([b.perLb, b.safeF.n, b.safeC.n, b.rest, b.weightLb, b.chartRow], ['23 to 30 min per lb', 145, 63, 'rest3', 5.51, '4 to 8 lb']);
  assert.deepEqual(b.table, [{ lb: '4 to 8 lb', kg: '1.8 to 3.6 kg', time: '23 to 30 min per lb' }]);
  assert.deepEqual(span(roast('beef', 4)), [92, 120, '1 h 32 min to 2 h 00 min', 'listed']);
  assert.deepEqual(span(roast('beef', 8)), [184, 240, '3 h 04 min to 4 h 00 min', 'listed']);
  assert.equal(roast('beef', 8.5).fit, 'above');
  // Pork loin 4 lb: 80 to 100 min; leg of lamb 6 lb: 120 to 156 min; 9 lb: 180 to 234 min.
  assert.deepEqual(span(roast('pork', 4)), [80, 100, '1 h 20 min to 1 h 40 min', 'listed']);
  assert.equal(roast('pork', 2.9).fit, 'below');
  assert.deepEqual(span(roast('lamb', 6)), [120, 156, '2 h 00 min to 2 h 36 min', 'listed']);
  assert.deepEqual(span(roast('lamb', 9)), [180, 234, '3 h 00 min to 3 h 54 min', 'listed']);
});

test('roast: bad input', () => {
  assert.throws(() => lfRoastTime({ meat: 'goose', unit: 'lb', weight: 10 }), code('invalid_option', 'meat'));
  assert.throws(() => lfRoastTime({ meat: 'turkey', unit: 'oz', weight: 10 }), code('invalid_option', 'unit'));
  assert.throws(() => lfRoastTime({ meat: 'turkey', unit: 'lb', weight: 0.4 }), code('below_min', 'weight'));
  assert.throws(() => lfRoastTime({ meat: 'turkey', unit: 'kg', weight: 30.1 }), code('above_max', 'weight'));
  assert.throws(() => lfRoastTime({ meat: 'turkey', unit: 'lb' }), code('required', 'weight'));
  // The form limits are accepted in both units.
  for (const unit of ['lb', 'kg']) for (const weight of [0.5, 30]) assert.equal(runTool(tool('roast-cooking-time-calculator'), { meat: 'turkey', unit, weight }).ok, true);
});

test('roast: the answer matches the engine', () => {
  const t = tool('roast-cooking-time-calculator');
  assert.match(t.answer, /a 16 lb whole turkey, unstuffed, takes about 3 h 45 min to 4 h 15 min, and a 10 lb stuffed turkey 3 h 00 min to 3 h 30 min/);
  assert.equal(runTool(t, { meat: 'turkey', unit: 'lb', weight: 16 }).values.time, '3 h 45 min to 4 h 15 min');
  assert.equal(runTool(t, { meat: 'turkeyStuffed', unit: 'lb', weight: 10 }).values.time, '3 h 00 min to 3 h 30 min');
  assert.match(t.answer, /A 2\.5 kg \(5\.5 lb\) beef rib roast at 23 to 30 minutes per pound takes about 2 h 07 min to 2 h 45 min/);
  assert.equal(runTool(t, { meat: 'beef', unit: 'kg', weight: 2.5 }).values.time, '2 h 07 min to 2 h 45 min');
  assert.match(t.answer, /325 °F \(163 °C\)/);
});

// ---- Clothing sizes ----

const size = (gender, system, s) => lfClothingSize({ gender, system, size: s }).values;
const row = (v) => [v.us, v.uk, v.eu, v.fr, v.it, v.letter, v.match];

test('clothing sizes: the women\'s chart, column by column', () => {
  assert.equal(CLOTHING_WOMEN.length, 13);
  // Every column: UK = US + 4, EU = US + 30, FR = EU + 2, IT = EU + 6.
  for (const c of CLOTHING_WOMEN) assert.deepEqual([c.uk, c.eu, c.fr, c.it], [c.us + 4, c.us + 30, c.eu + 2, c.eu + 6]);
  const v = size('women', 'us', 8);
  assert.equal(v.headline, 'US 8 = UK 12 = EU 38 = FR 40 = IT 44');
  assert.deepEqual(row(v), ['8', '12', '38', '40', '44', 'S', 'listed']);
  assert.equal(v.ukUs, null);
  assert.equal(v.table.length, 13);
  // From each system.
  assert.deepEqual(row(size('women', 'uk', 16)), ['12', '16', '42', '44', '48', 'M', 'listed']);
  assert.deepEqual(row(size('women', 'eu', 38)), ['8', '12', '38', '40', '44', 'S', 'listed']);
  assert.deepEqual(row(size('women', 'fr', 32)), ['0', '4', '30', '32', '36', 'XXS', 'listed']);
  assert.deepEqual(row(size('women', 'it', 60)), ['24', '28', '54', '56', '60', 'XXL', 'listed']);
});

test('clothing sizes: between two sizes and off the chart', () => {
  // EU 37 sits between EU 36 and 38: both columns, the same letter S.
  const v = size('women', 'eu', 37);
  assert.equal(v.headline, 'US 6/8 = UK 10/12 = EU 36/38 = FR 38/40 = IT 42/44');
  assert.deepEqual(row(v), ['6/8', '10/12', '36/38', '38/40', '42/44', 'S', 'between']);
  // US 13: between M (12) and L (14).
  assert.equal(size('women', 'us', 13).letter, 'M/L');
  // Ends: US 0 and US 24 are listed; US 25 and UK 3 are not converted.
  assert.equal(size('women', 'us', 0).match, 'listed');
  const above = size('women', 'us', 25);
  assert.deepEqual([above.headline, above.us, above.match, above.table.length], [null, null, 'above', 13]);
  assert.deepEqual([size('women', 'uk', 3).match, size('women', 'eu', 0).match, size('women', 'it', 70).match], ['below', 'below', 'above']);
});

test('clothing sizes: men\'s suits and jackets', () => {
  assert.equal(CLOTHING_MEN.length, 13);
  // EU 50 = UK/US 40 (EU = UK/US + 10).
  const v = size('men', 'eu', 50);
  assert.equal(v.headline, 'UK/US 40 = EU 50');
  assert.deepEqual([v.ukUs, v.eu, v.us, v.uk, v.fr, v.it, v.letter, v.match], ['40', '50', null, null, null, null, null, 'listed']);
  assert.equal(size('men', 'us', 36).headline, 'UK/US 36 = EU 46');
  assert.equal(size('men', 'uk', 54).headline, 'UK/US 54 = EU 64');
  // EU 41: between 40 and 42.
  assert.deepEqual([size('men', 'eu', 41).ukUs, size('men', 'eu', 41).eu, size('men', 'eu', 41).match], ['30/32', '40/42', 'between']);
  assert.deepEqual([size('men', 'us', 29).match, size('men', 'eu', 66).match], ['below', 'above']);
  // No French or Italian men's row on the chart.
  const fr = size('men', 'fr', 50);
  assert.deepEqual([fr.headline, fr.eu, fr.match], [null, null, 'noRow']);
  assert.equal(size('men', 'it', 50).match, 'noRow');
});

test('clothing sizes: bad input', () => {
  assert.throws(() => lfClothingSize({ gender: 'kids', system: 'us', size: 8 }), code('invalid_option', 'gender'));
  assert.throws(() => lfClothingSize({ gender: 'women', system: 'jp', size: 9 }), code('invalid_option', 'system'));
  assert.throws(() => lfClothingSize({ gender: 'women', system: 'us', size: -1 }), code('below_min', 'size'));
  assert.throws(() => lfClothingSize({ gender: 'women', system: 'us', size: 71 }), code('above_max', 'size'));
  assert.throws(() => lfClothingSize({ gender: 'women', system: 'us' }), code('required', 'size'));
});

test('clothing sizes: the answer matches the engine', () => {
  const t = tool('clothing-size-converter');
  assert.match(t.answer, /a women's US 8 is a UK 12, an EU 38, a French 40 and an Italian 44, a size S on that chart; a UK 16 is a US 12, EU 42, French 44 and Italian 48/);
  assert.deepEqual(row(runTool(t, { gender: 'women', system: 'us', size: 8 }).values), ['8', '12', '38', '40', '44', 'S', 'listed']);
  assert.match(t.answer, /An EU 37 falls between two sizes, so both are shown: US 6\/8 and UK 10\/12/);
  assert.match(t.answer, /EU 50 is a UK\/US 40/);
  assert.equal(runTool(t, { gender: 'men', system: 'eu', size: 50 }).values.ukUs, '40');
});
