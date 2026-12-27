// Features added to existing tools (December 2026, group o): results that can be
// read or used at a glance (a colour picker, every row of Pascal's triangle, a
// solved triangle, a bingo board, charts and a timeline). Each test checks the
// new output against values worked out by hand, from an official table or by a
// second method, and that the default run keeps its headline and stats.
import test from 'node:test';
import assert from 'node:assert/strict';
import { figureModel, figure, FIG_W } from '../lib/tools-engine/figure.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { formatValue } from '../lib/tools-engine/format.js';

const tool = (slug) => engineToolBySlug(slug);
const run = (slug, input = {}) => {
  const t = tool(slug);
  const r = runTool(t, { ...resolveDefaults(t, { today: '2026-12-27', localZone: 'UTC' }), ...input });
  assert.equal(r.ok, true, `${slug} ${r.errorCode}`);
  return r;
};
const near = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `${a} is not ${b} (tolerance ${tol})`);
const en = (format, v) => formatValue(format, v, { currency: 'EUR' });
// The x and y coordinates of the absolute points of a path made of M and L commands.
const points = (d) => [...d.matchAll(/[ML](-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g)].map((m) => [Number(m[1]), Number(m[2])]);
const extent = (d) => {
  const p = points(d);
  const xs = p.map((q) => q[0]); const ys = p.map((q) => q[1]);
  return { w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys), x: (Math.max(...xs) + Math.min(...xs)) / 2 };
};

// ---- A wide figure (output.figure.wide) --------------------------------------------------------------

test('figure model: a wide figure keeps one px per unit and grows its box; other figures keep theirs', () => {
  // 40 boxes of 20 units side by side: 800 units, far wider than the 280 px box.
  const row = (opts = {}) => figure({ shapes: Array.from({ length: 40 }, (_, i) => ({ type: 'rect', at: [i * 20, 0], w: 18, h: 18, style: 'muted' })), ...opts });
  const plain = figureModel({ label: 'Boxes', ratio: [4, 3] }, row(), en);
  assert.equal(plain.w, FIG_W);
  assert.equal(plain.wide, undefined);
  const spec = { label: 'Boxes', ratio: [4, 3], wide: true, words: { scroll: 'Scroll sideways' } };
  const m = figureModel(spec, row({ focus: [0, 9] }), en);
  assert.equal(m.wide, true);
  // 39 x 20 + 18 = 798 units at 1 px each, the 2 px kept round every corner,
  // the box padding (4 px a side) and one px of rounding: 798 + 4 + 8 + 1.
  assert.equal(m.w, 811);
  assert.equal(m.h, FIG_W * 3 / 4); // never shorter than the box of its ratio
  const first = extent(m.shapes[0].d);
  near(first.w, 18, 0.11); near(first.h, 18, 0.11); // one px per unit
  // The focus is the left edge of the first box (x = 0), as a share of the width.
  const left = Math.min(...points(m.shapes[0].d).map((q) => q[0]));
  near(m.focus, (left / m.w) * 100, 0.02);
  assert.equal(m.note, 'Scroll sideways');
  // A least scale of 2: twice the size.
  const two = figureModel(spec, row({ minScale: 2 }), en);
  near(extent(two.shapes[0].d).w, 36, 0.11);
  assert.equal(two.focus, 50); // no focus given: the middle
  // A wide figure that fits its box is drawn as any other figure.
  const small = figure({ shapes: [{ type: 'rect', at: [0, 0], w: 10, h: 10, style: 'muted' }] });
  assert.deepEqual(figureModel(spec, small, en), figureModel({ label: 'Boxes', ratio: [4, 3] }, small, en));
});

// ---- pascals-triangle-generator: every row drawn -----------------------------------------------------

test("pascals-triangle-generator: every row asked for is drawn, readable, in a box that scrolls sideways", () => {
  const spec = tool('pascals-triangle-generator').output.figure;
  // 30 rows: 1 + 2 + ... + 30 = 30 x 31 / 2 = 465 cells. C(12, 5) = 12! / (5! 7!) = 792 =
  // C(11, 4) + C(11, 5) = 330 + 462 (11 x 10 x 9 x 8 / 24 = 330, 11 x 10 x 9 x 8 x 7 / 120 = 462).
  const f = run('pascals-triangle-generator', { rows: 30, n: 12, k: 5 }).values.figure;
  assert.equal(f.shapes.filter((s) => s.style === 'muted').length, 465);
  assert.equal(f.labels.length, 465);
  const centre = (s) => [s.at[0] + s.w / 2, s.at[1] + s.h / 2];
  const valueAt = (p) => f.labels.find((l) => Math.hypot(l.at[0] - p[0], l.at[1] - p[1]) < 0.01).value;
  assert.equal(valueAt(centre(f.shapes.find((s) => s.style === 'highlight'))), 792);
  assert.deepEqual(f.shapes.filter((s) => s.style === 'fill').map((s) => valueAt(centre(s))), [330, 462]);
  // The last row holds C(29, 14) = 77,558,760, the widest entry; every label keeps the
  // small size (11.5 px) because the drawing keeps one px per unit.
  assert.ok(f.labels.some((l) => l.value === 77558760));
  assert.ok(f.labels.every((l) => l.style === 'small'));
  const m = figureModel(spec, f, en);
  assert.equal(m.wide, true);
  assert.ok(m.w > FIG_W * 5, `width ${m.w}`);
  const lit = extent(m.shapes.find((s, i) => f.shapes[i].style === 'highlight').d);
  near(lit.h, 17, 0.11); // a cell is 19 units high less 2 of gap: 17 px
  assert.equal(m.labels.length, 465);
  assert.match(m.note, /Scroll sideways to see the whole triangle/);
  assert.match(m.aria, /Rows drawn: 30.*C\(12, 5\) = 792.*C\(11, 4\) = 330.*C\(11, 5\) = 462/);
  // The box opens on C(12, 5): its centre, as a share of the width.
  near(m.focus, (lit.x / m.w) * 100, 0.02);
  // Row n beyond the rows drawn: nothing marked, the box opens on the middle (the apex).
  const plain = figureModel(spec, run('pascals-triangle-generator', { rows: 20, n: 52, k: 5 }).values.figure, en);
  assert.equal(plain.wide, true);
  assert.equal(plain.focus, 50);
  // Up to 10 rows the triangle fits the box and is drawn as before.
  const ten = figureModel(spec, run('pascals-triangle-generator', { rows: 10, n: 9, k: 4 }).values.figure, en);
  assert.equal(ten.wide, undefined);
  assert.equal(ten.w, FIG_W);
  // The default run keeps its headline and stats.
  const d = run('pascals-triangle-generator').values;
  assert.equal(d.coefficient, '35');
  assert.equal(d.rule, 'C(7, 3) = C(6, 2) + C(6, 3) = 15 + 20 = 35');
});

// ---- hex-color-converter: a colour picker in the result ----------------------------------------------

test('hex-color-converter: the colour picker shows the result colour and writes into the colour input', () => {
  const t = tool('hex-color-converter');
  // The picker names the tool's own text input and the HEX result it shows.
  assert.deepEqual(t.output.picker, { input: 'color', path: 'headline', label: 'Pick a colour' });
  assert.equal(t.inputs.find((f) => f.name === t.output.picker.input).type, 'text');
  // The browser's colour control takes #rrggbb only: every way of typing a colour gives one.
  for (const color of ['#1E90FF', '#abc', 'rgb(30, 144, 255)', 'hsl(210, 100%, 56%)', 'cmyk(88%, 44%, 0%, 0%)', '30, 144, 255']) {
    assert.match(run('hex-color-converter', { color }).values.headline, /^#[0-9A-F]{6}$/, color);
  }
  // A colour picked (the control gives lower case, the page writes upper case) is read back as
  // itself: #FF7F50 is FF = 255, 7F = 127, 50 = 80.
  for (const picked of ['#ff7f50', '#FF7F50']) {
    const v = run('hex-color-converter', { color: picked }).values;
    assert.equal(v.headline, '#FF7F50');
    assert.equal(v.rgb, 'rgb(255, 127, 80)');
  }
  // The default run keeps its headline and stats.
  const d = run('hex-color-converter').values;
  assert.equal(d.headline, '#1E90FF');
  assert.equal(d.rgb, 'rgb(30, 144, 255)');
  assert.equal(d.contrastWhite, '3.23:1');
  assert.equal(d.contrastBlack, '6.48:1');
});

// ---- resistor-color-code-calculator: the bands in order, in the text alternative too -----------------

test('resistor-color-code-calculator: every band in order in the drawing and its text alternative', () => {
  const spec = tool('resistor-color-code-calculator').output.figure;
  // Five bands brown, black, black, red, brown: 100 x 10² = 10 kΩ ±1% (IEC 60062 digits:
  // brown 1, black 0; multiplier red x 100; tolerance brown ±1%). Both black bands are named.
  const five = run('resistor-color-code-calculator', { bands: '5', b1: 'brown', b2: 'black', b3: 'black', mult: 'red', tol: 'brown' });
  assert.equal(formatValue('qty', five.values.result), '10 kΩ');
  const m = figureModel(spec, five.values.figure, en);
  assert.deepEqual(m.labels.map((l) => l.text), ['Brown\n1', 'Black\n0', 'Black\n0', 'Red\n× 100', 'Brown\n±1%']);
  assert.match(m.aria, /Resistance: 10 kΩ, Brown 1, Black 0, Black 0, Red × 100, Brown ±1%$/);
  // Each band is drawn in its own colour, left to right in band order.
  const bands = five.values.figure.shapes.filter((s) => s.style === 'swatch');
  assert.deepEqual(bands.map((b) => b.fill), ['#a52a2a', '#000000', '#000000', '#ff0000', '#a52a2a']); // CSS brown, black, red
  assert.ok(bands.every((b, i) => i === 0 || b.at[0] > bands[i - 1].at[0]));
  // Six bands red, red, black, brown, brown, brown: 220 x 10 = 2.2 kΩ ±1%, 100 ppm/K.
  const six = figureModel(spec, run('resistor-color-code-calculator', { bands: '6', b1: 'red', b2: 'red', b3: 'black', mult: 'brown', tol: 'brown', tcr: 'brown' }).values.figure, en);
  assert.match(six.aria, /Resistance: 2\.2 kΩ, Red 2, Red 2, Black 0, Brown × 10, Brown ±1%, Brown 100 ppm\/K$/);
  // A figure without a list of its own names each label text once, as before.
  const twice = figure({ shapes: [{ type: 'line', from: [0, 0], to: [10, 0] }, { type: 'line', from: [0, 5], to: [10, 5] }], labels: [{ at: [5, 0], dir: 's', text: 'a', value: 5, format: 'int' }, { at: [5, 5], dir: 'n', text: 'a', value: 5, format: 'int' }] });
  assert.equal(figureModel({ label: 'Two', ratio: [4, 3] }, twice, en).aria, 'Two. a = 5');
});

// ---- law-of-cosines-calculator: the solved triangle ---------------------------------------------------

test('law-of-cosines-calculator: the solved triangle drawn to scale with its sides and angles', () => {
  const spec = tool('law-of-cosines-calculator').output.figure;
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const angleAt = (p, q, r) => { // the angle at p between q and r, in degrees
    const u = [q[0] - p[0], q[1] - p[1]]; const v = [r[0] - p[0], r[1] - p[1]];
    return Math.acos((u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v))) * 180 / Math.PI;
  };
  // SAS a = 5, b = 7, C = 60°: c² = 25 + 49 - 2 x 5 x 7 x 0.5 = 39, so c = √39 = 6.2450.
  const r = run('law-of-cosines-calculator');
  const [A, B, C] = r.values.figure.shapes.find((s) => s.type === 'polygon').points;
  near(dist(A, B), Math.sqrt(39), 1e-3); // side c, opposite C
  near(dist(B, C), 5, 1e-3); // side a, opposite A
  near(dist(C, A), 7, 1e-3); // side b, opposite B
  near(angleAt(C, A, B), 60, 1e-2);
  // A from the law of sines, a second method: sin A = 5 sin 60° / √39 = 0.69338, A = 43.898°.
  near(angleAt(A, B, C), Math.asin(5 * Math.sin(Math.PI / 3) / Math.sqrt(39)) * 180 / Math.PI, 1e-2);
  const m = figureModel(spec, r.values.figure, en);
  assert.deepEqual(m.labels.map((l) => l.text).sort(), ['A = 43.9 °', 'B = 76.1 °', 'C = 60 °', 'a = 5', 'b = 7', 'c = 6.24']);
  assert.equal(m.aria, 'The solved triangle. Drawn to scale. a = 5, b = 7, c = 6.24, A = 43.9 °, B = 76.1 °, C = 60 °');
  // 3, 4, 5: 3² + 4² = 5², so C is a right angle, drawn as a square; A = atan(3 / 4) = 36.87°.
  const right = run('law-of-cosines-calculator', { given: 'sss', a: 3, b: 4, c: 5 }).values.figure;
  const corners = right.shapes.filter((s) => s.type === 'angle');
  assert.deepEqual(corners.map((s) => [s.label.text, s.right]), [['A', false], ['B', false], ['C', true]]);
  near(corners[0].label.value.n, Math.atan(3 / 4) * 180 / Math.PI, 1e-6);
  // The default run keeps its headline and stats.
  near(r.values.headline.n, Math.sqrt(39), 1e-9);
  near(r.values.A.n + r.values.B.n + r.values.C.n, 180, 1e-9);
  assert.equal(r.values.kind, 'acute');
  near(r.values.area.n, 0.5 * 5 * 7 * Math.sin(Math.PI / 3), 1e-9);
});

// ---- bingo-number-generator: the board of called numbers ----------------------------------------------

test('bingo-number-generator: the board marks every number called so far and outlines the latest', () => {
  const spec = tool('bingo-number-generator').output.figure;
  const seed = '5f0e3b2a9c1d4e7f8a6b5c4d3e2f1a0b5f0e3b2a9c1d4e7f8a6b5c4d3e2f1a0b';
  const centre = (s) => [s.at[0] + s.w / 2, s.at[1] + s.h / 2];
  for (const [kind, drawn, total] of [['75', 20, 75], ['90', 30, 90], ['75', 1, 75], ['90', 90, 90]]) {
    const v = run('bingo-number-generator', { kind, drawn, seed }).values;
    const b = v.board;
    const cells = b.shapes.filter((s) => s.type === 'rect');
    assert.equal(cells.length, total, `${kind} cells`);
    const valueAt = (p) => b.labels.find((l) => l.value != null && Math.hypot(l.at[0] - p[0], l.at[1] - p[1]) < 0.01).value;
    // Every number of the drum once, the called ones (the "Called, sorted" stat) marked.
    assert.deepEqual(cells.map((s) => valueAt(centre(s))).sort((x, y) => x - y), Array.from({ length: total }, (_, i) => i + 1));
    const marked = cells.filter((s) => s.style !== 'muted').map((s) => valueAt(centre(s))).sort((x, y) => x - y);
    assert.deepEqual(marked, v.sorted.split(' ').map(Number), `${kind} marked`);
    // The latest call (the headline, with its letter in 75 ball) is the one outlined in green.
    const lit = cells.filter((s) => s.style === 'highlight');
    assert.equal(lit.length, 1);
    assert.equal(String(valueAt(centre(lit[0]))), v.last.split(' ').pop());
    const m = figureModel(spec, b, en);
    assert.ok(m.aria.startsWith(`The board. Numbers called so far in blue, the latest outlined in green. Called: ${drawn}, Left in the drum: ${total - drawn}, Latest: ${v.last.split(' ').pop()}`), m.aria.slice(0, 160));
  }
  // Places, worked out by hand: 75 ball, 35 is in column N (31 to 45), the 5th from the top;
  // 90 ball, 89 is in the 9th row of ten (81 to 90), 9th from the left.
  const b75 = run('bingo-number-generator', { kind: '75', drawn: 20, seed }).values.board;
  const c35 = centre(b75.shapes.find((s) => b75.labels.some((l) => l.value === 35 && Math.hypot(l.at[0] - centre(s)[0], l.at[1] - centre(s)[1]) < 0.01)));
  const n = b75.labels.find((l) => l.text === 'N');
  near(c35[0], n.at[0], 0.01);
  near(n.at[1] - c35[1], 5 * 17, 0.01); // the header row, then 31, 32, 33, 34 above it
  const b90 = run('bingo-number-generator', { kind: '90', drawn: 30, seed }).values.board;
  const pos = (k) => b90.labels.find((l) => l.value === k).at;
  near(pos(89)[0] - pos(81)[0], 8 * 27, 0.01); near(pos(81)[1] - pos(1)[1], -8 * 26, 0.01);
  // 75 ball: the called numbers in the text alternative carry their letters, in order.
  assert.match(figureModel(spec, b75, en).aria, /Latest: 35, B 1, B 8, I 16, I 21, .*O 74$/);
});

// ---- cdb-cdi-calculator (net after IR and IOF) ------------------------------------------------------

test('cdb-cdi-calculator: the net amount after IR by holding period and IOF within 30 days', async () => {
  const { iofPct, cdbCalendarDays, cdbNet } = await import('../lib/tools-engine/families/savings/engines.js');
  // Decreto 6.306/2007, Anexo: % of the yield by days held, read on planalto.gov.br.
  const anexo = { 1: 96, 2: 93, 5: 83, 10: 66, 14: 53, 15: 50, 20: 33, 28: 6, 29: 3, 30: 0, 31: 0, 365: 0 };
  for (const [d, p] of Object.entries(anexo)) assert.equal(iofPct(Number(d)), p, `IOF day ${d}`);
  // Lei 11.033/2004 art. 1: 22.5% up to 180 days, 20% from 181 to 360, 17.5% from 361 to 720, 15% above.
  const rate = (d) => cdbNet(10000, 10100, d).irRate;
  for (const [d, p] of [[31, 22.5], [180, 22.5], [181, 20], [360, 20], [361, 17.5], [720, 17.5], [721, 15], [1825, 15]]) assert.equal(rate(d), p, `IR day ${d}`);
  // Calendar days: 365 / 12 a month, 365 / 252 a business day, to the nearest day.
  for (const [unit, term, days] of [['months', 1, 30], ['months', 3, 91], ['months', 6, 183], ['months', 12, 365], ['months', 24, 730], ['businessDays', 1, 1], ['businessDays', 10, 14], ['businessDays', 20, 29], ['businessDays', 21, 30], ['businessDays', 126, 183], ['businessDays', 252, 365]]) {
    assert.equal(cdbCalendarDays(unit, term), days, `${term} ${unit}`);
  }
  // IOF is at most 1% a day of the amount redeemed: 1% of 10,500 is below 96% of a 500 gain.
  assert.equal(cdbNet(10000, 10500, 1).iof, 105);

  // Worked by hand: TDI = 1.1^(1/252) - 1 = 0.00037829; gross from the existing method, unchanged.
  const cases = [
    // 12 months, 365 days, 17.5%: 0.175 x 1,000.01 = 175.00.
    [{}, { gross: 11000.01, gain: 1000.01, calendarDays: 365, iof: 0, irRate: 17.5, ir: 175, net: 10825.01, netGain: 825.01 }],
    // 24 months at 110%, 730 days, 15%: 0.15 x 2,332.84 = 349.93.
    [{ pctOfCdi: 110, term: 24 }, { gross: 12332.84, calendarDays: 730, iof: 0, irRate: 15, ir: 349.93, net: 11982.91 }],
    // 126 business days of 50,000 at 95%: 182.5 days, so 183, 20%: 0.2 x 2,315.68 = 463.14.
    [{ amount: 50000, pctOfCdi: 95, termUnit: 'businessDays', term: 126 }, { gross: 52315.68, calendarDays: 183, irRate: 20, ir: 463.14, net: 51852.54 }],
    // 10 business days, 14 days: IOF 53% of 37.89 = 20.08; IR 22.5% of 17.81 = 4.01.
    [{ termUnit: 'businessDays', term: 10 }, { gross: 10037.89, gain: 37.89, calendarDays: 14, iof: 20.08, irRate: 22.5, ir: 4.01, net: 10013.8, netGain: 13.8 }],
    // 20 business days, 29 days: IOF 3% of 75.93 = 2.28; IR 22.5% of 73.65 = 16.57.
    [{ termUnit: 'businessDays', term: 20 }, { gross: 10075.93, calendarDays: 29, iof: 2.28, ir: 16.57, net: 10057.08 }],
    // 1 business day: IOF 96% of 3.78 = 3.63; IR 22.5% of 0.15 = 0.03.
    [{ termUnit: 'businessDays', term: 1 }, { gross: 10003.78, calendarDays: 1, iof: 3.63, ir: 0.03, net: 10000.12 }],
  ];
  for (const [input, want] of cases) {
    const { values } = run('cdb-cdi-calculator', input);
    for (const [k, v] of Object.entries(want)) assert.equal(values[k], v, `${JSON.stringify(input)} ${k}`);
  }

  // The table's net column: 1 month is 30 days (no IOF), 6 months 183 days (20%), 60 months 15%.
  const { values } = run('cdb-cdi-calculator');
  const net = Object.fromEntries(values.table.map((r) => [r.months, r.net]));
  assert.deepEqual(net, { 1: 10061.8, 3: 10186.88, 6: 10390.47, 12: 10825.01, 24: 11785.02, 36: 12813.53, 60: 15189.39 });
  // The gross stays the headline; the stats that were there keep their order, the net ones follow the gross gain.
  const t = tool('cdb-cdi-calculator');
  assert.equal(t.output.headline.path, 'gross');
  assert.deepEqual(t.output.stats.map((s) => s.path), ['gain', 'net', 'netGain', 'ir', 'irRate', 'iof', 'calendarDays', 'gainPct', 'annualPct', 'businessDays', 'dailyPct']);
  assert.deepEqual(values.table.map((r) => r.gross), [10079.74, 10241.14, 10488.09, 11000.01, 12100.02, 13310.03, 16105.17]);
  assert.ok(t.sourceIds.includes('brCdbNetTax'));
  assert.ok(t.sources.some((s) => s.url.includes('d6306.htm')) && t.sources.some((s) => s.url.includes('l11033.htm')) && t.sources.some((s) => s.url.includes('l8981.htm')));
});

// ---- 401k, IRA, IKE/IKZE and PPK projections as charts ----------------------------------------------

const chartOf = async (slug, input = {}) => {
  const { chartModel } = await import('../lib/tools-engine/chart.js');
  const t = tool(slug);
  const r = run(slug, input);
  return { t, values: r.values, model: chartModel(t.output.chart, r.values, en, 'en') };
};
// Future value of equal payments at each period end: p x ((1 + r)^n - 1) / r.
const annuity = (p, r, n) => p * (((1 + r) ** n - 1) / r);

test('401k-calculator: the projection drawn from year 0, with your own deferrals inside what was paid in', async () => {
  const { t, values, model } = await chartOf('401k-calculator');
  assert.equal(t.output.chart.kind, 'area');
  assert.equal(t.output.chart.start, 'first');
  assert.deepEqual(t.output.chart.series.map((s) => s.path), ['balance', 'contributed', 'deferred']);
  // Defaults: 10% of 100,000 = 10,000 deferred, match 50% of 6,000 = 3,000: 13,000 a year at 5% for 25 years.
  assert.deepEqual(values.first, { year: 0, contributed: 0, balance: 0, deferred: 0 });
  const last = values.table.at(-1);
  near(last.balance, annuity(13000, 0.05, 25), 0.005);
  assert.equal(last.balance, 620452.28);
  assert.equal(last.contributed, 325000);
  assert.equal(last.deferred, 250000);
  values.table.forEach((row, i) => {
    assert.equal(row.deferred, 10000 * (i + 1));
    assert.ok(row.deferred <= row.contributed && row.contributed <= row.balance);
  });
  assert.equal(model.aria, `Projected balance: ${en('money', 0)} (Year 0), ${en('money', 620452.28)} (Year 25). Paid in so far, you and your employer: ${en('money', 0)} (Year 0), ${en('money', 325000)} (Year 25). Your own deferrals so far: ${en('money', 0)} (Year 0), ${en('money', 250000)} (Year 25).`);
  // The headline and the stats keep their values.
  assert.deepEqual([values.allowed, values.employer, values.yearly, values.projected, values.growth], [10000, 3000, 13000, 620452.28, 295452.28]);
  // A balance today starts the chart: 50,000 x 1.05 + 13,000 = 65,500 after a year.
  const start = (await chartOf('401k-calculator', { startBalance: 50000 })).values;
  assert.equal(start.first.balance, 50000);
  assert.equal(start.table[0].balance, 65500);
  // 30% asked: 24,500 deferred (the 2026 limit), match 50% of 6,000: 27,500 paid in the first year.
  const capped = (await chartOf('401k-calculator', { deferralPct: 30 })).values.table[0];
  assert.deepEqual([capped.deferred, capped.contributed], [24500, 27500]);
});

test('ira-calculator: the projected balance over what was paid in, from year 0', async () => {
  const ira = await chartOf('ira-calculator');
  assert.deepEqual(ira.t.output.chart.series.map((s) => s.path), ['balance', 'contributed']);
  assert.deepEqual(ira.values.first, { year: 0, contributed: 0, balance: 0 });
  // 7,500 a year at 5% for 25 years.
  near(ira.values.table.at(-1).balance, annuity(7500, 0.05, 25), 0.005);
  assert.equal(ira.values.table.at(-1).contributed, 187500);
  assert.equal(ira.model.aria, `Projected balance: ${en('money', 0)} (Year 0), ${en('money', 357953.24)} (Year 25). Paid in so far: ${en('money', 0)} (Year 0), ${en('money', 187500)} (Year 25).`);
  assert.equal(ira.values.projected, 357953.24);
  assert.equal(ira.t.output.chart.label, 'Projected balance and what was paid in, by year');
});

test('ike-ikze-calculator: the projected value over what was paid in, from year 0', async () => {
  const ikze = await chartOf('ike-ikze-calculator');
  assert.equal(ikze.t.output.chart.label, 'Projected value and what was paid in, by year');
  assert.deepEqual(ikze.values.first, { year: 0, contributed: 0, balance: 0 });
  // IKZE limit 1.2 x 10,033 = 12,039.60 a year at 5% for 20 years.
  near(ikze.values.table.at(-1).balance, annuity(12039.6, 0.05, 20), 0.005);
  assert.equal(ikze.values.table.at(-1).contributed, 240792);
  assert.equal(ikze.model.aria, `Projected value: ${en('money', 0)} (Year 0), ${en('money', 398100.86)} (Year 20). Paid in so far: ${en('money', 0)} (Year 0), ${en('money', 240792)} (Year 20).`);
  assert.deepEqual([ikze.values.allowed, ikze.values.projected, ikze.values.growth], [12039.6, 398100.86, 157308.86]);
  // No years: nothing to draw.
  assert.equal((await chartOf('ike-ikze-calculator', { years: 0 })).model, null);
});

test('ppk-calculator: the projected balance over what was paid in, with your own contributions inside it', async () => {
  const { t, values, model } = await chartOf('ppk-calculator');
  assert.deepEqual(t.output.chart.series.map((s) => s.path), ['balance', 'paidIn', 'fromYou']);
  assert.deepEqual(values.first, { year: 0, paidIn: 0, balance: 0, fromYou: 0 });
  // 160 from you and 120 from the employer a month; 250 welcome payment at the end of year 1.
  const g = 1.05 ** (1 / 12);
  const balance10 = 280 * ((1.05 ** 10 - 1) / (g - 1)) + 250 * 1.05 ** 9;
  const last = values.table.at(-1);
  near(last.balance, balance10, 0.01);
  assert.deepEqual([last.paidIn, last.fromYou], [33850, 19200]);
  values.table.forEach((row, i) => assert.equal(row.fromYou, 1920 * (i + 1)));
  assert.match(model.aria, /^Projected balance: .* \(Year 10\)\. Paid in so far, by you, your employer and the state: .*\(Year 10\)\. Your own contributions so far: .*\(Year 10\)\.$/);
  assert.deepEqual([values.monthly, values.employee, values.employer, values.paidIn], [280, 160, 120, 33850]);
  // One year with the annual payment, no return: 3,360 + 250 + 240 = 3,850 paid in, 1,920 of it from you.
  const one = (await chartOf('ppk-calculator', { annualEligible: true, years: 1, returnPct: 0 })).values.table;
  assert.deepEqual(one, [{ year: 1, paidIn: 3850, balance: 3850, fromYou: 1920 }]);
});

// ---- maternity-leave-calculator (key dates in order) ------------------------------------------------

test('maternity-leave-calculator: the key dates already worked out, in order, with the two SMP rates after the first day of leave', () => {
  const t = tool('maternity-leave-calculator');
  const spec = t.output.tables[0];
  assert.deepEqual(spec.columns.map((c) => [c.path, c.format]), [['what', 'term'], ['date', 'isoDate'], ['perWeek', 'money']]);
  for (const r of run('maternity-leave-calculator').values.timeline) assert.ok(t.terms[r.what], r.what);
  // Due Tuesday 15 June 2027: the expected week starts Sunday 13 June; qualifying week 15 weeks before
  // (28 February), earliest start 11 weeks before (28 March), automatic start 4 weeks before (16 May).
  // Leave from 20 June 2027: 26 weeks end on 18 December 2027, 52 weeks on 17 June 2028.
  // SMP: 90% of 600 = 540 for weeks 1 to 6, then the standard rate 194.32 (lower than 540).
  const { values } = run('maternity-leave-calculator');
  assert.deepEqual(values.timeline, [
    { what: 'tlQualifying', date: '2027-02-28', perWeek: null },
    { what: 'tlEarliest', date: '2027-03-28', perWeek: null },
    { what: 'tlAuto', date: '2027-05-16', perWeek: null },
    { what: 'tlEwc', date: '2027-06-13', perWeek: null },
    { what: 'tlStart', date: '2027-06-20', perWeek: null },
    { what: 'tlSmpHigh', date: null, perWeek: 540 },
    { what: 'tlSmpLow', date: null, perWeek: 194.32 },
    { what: 'tlOrdinaryEnd', date: '2027-12-18', perWeek: null },
    { what: 'tlLeaveEnd', date: '2028-06-17', perWeek: null },
  ]);
  // Every date and rate in the list is one the result already shows.
  assert.deepEqual([values.qualifying, values.earliest, values.auto, values.ewc, values.ordinaryEnd, values.leaveEnd, values.high, values.low], ['2027-02-28', '2027-03-28', '2027-05-16', '2027-06-13', '2027-12-18', '2028-06-17', 540, 194.32]);
  // A start before the earliest usual start sorts in place: 1 March 2027 + 181 days = 29 August 2027,
  // + 363 days = 27 February 2028 (29 February 2028 falls inside).
  const early = run('maternity-leave-calculator', { start: '2027-03-01' }).values.timeline;
  assert.deepEqual(early.map((r) => r.what), ['tlQualifying', 'tlStart', 'tlSmpHigh', 'tlSmpLow', 'tlEarliest', 'tlAuto', 'tlEwc', 'tlOrdinaryEnd', 'tlLeaveEnd']);
  assert.deepEqual(early.filter((r) => r.date).map((r) => r.date), ['2027-02-28', '2027-03-01', '2027-03-28', '2027-05-16', '2027-06-13', '2027-08-29', '2028-02-27']);
  // No SMP (earnings below the lower earnings limit): the dates only.
  const low = run('maternity-leave-calculator', { awe: 100 }).values.timeline;
  assert.equal(low.length, 7);
  assert.ok(low.every((r) => r.perWeek === null));
});
