// Feature additions of December 2026 (batch d): charts for statistics, maths
// and engineering tools, drawn by the chart output of the engine tools
// (output.chart, lib/tools-engine/chart.js). Each test checks that the figures
// a page already showed are unchanged, then the chart's rows against values
// computed independently here (by hand, a closed form or a second method),
// never read back from the engine, and the chart's text alternative.
import test from 'node:test';
import assert from 'node:assert/strict';
import { chartModel } from '../lib/tools-engine/chart.js';
import { formatValue } from '../lib/tools-engine/format.js';
import { ENGINE_TOOLS } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { sxRegression } from '../lib/tools-engine/families/statistics/engines.js';

const fmtIn = (lang, currency = 'EUR') => (format, v) => formatValue(format, v, { currency, locale: lang });
const toolOf = (slug) => ENGINE_TOOLS.find((t) => t.slug === slug);
const run = (slug, over = {}) => {
  const t = toolOf(slug);
  const r = runTool(t, { ...resolveDefaults(t, { today: '2026-12-27', localZone: 'UTC' }), ...over });
  assert.ok(r.ok, `${slug} ${JSON.stringify(over)}: ${r.errorCode} ${r.field}`);
  return r.values;
};
const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what}: ${a} vs ${b}`);
const num = (v) => (v !== null && typeof v === 'object' && 'n' in v ? v.n : v);
// The chart of a tool for a result, as the page draws it in English.
const chartOf = (slug, values) => chartModel(toolOf(slug).output.chart, values, fmtIn('en'), 'en');
// The headline and every stat as the page shows them (formatted in English).
const shown = (slug, values) => {
  const o = toolOf(slug).output;
  return [o.headline, ...(o.stats || [])].map((s) => (values[s.path] == null ? null : formatValue(s.format, s.format === 'term' ? (toolOf(slug).terms?.[values[s.path]] ?? values[s.path]) : values[s.path], { currency: 'EUR' })));
};

test('moving average calculator: chart of the values with the SMA and the EMA over them', () => {
  const slug = 'moving-average-calculator';
  const v = run(slug);
  assert.deepEqual(shown(slug, v), ['28.75', '28.745', '31.00', 'The last value is above its moving average', '8', '5', '0.40']);
  // 22, 24, 23, 26, 28, 27, 29, 31 with a window of 4. SMA by hand: (22 + 24 + 23 + 26) / 4 = 23.75,
  // then 25.25, 26, 27.5 and 28.75. EMA with α = 2 / 5 = 0.4 from the first SMA:
  // 0.4 x 28 + 0.6 x 23.75 = 25.45; 0.4 x 27 + 0.6 x 25.45 = 26.07; 27.242; 28.7452.
  assert.deepEqual(v.points.map((p) => p.value), [22, 24, 23, 26, 28, 27, 29, 31]);
  assert.deepEqual(v.points.map((p) => p.sma), [null, null, null, 23.75, 25.25, 26, 27.5, 28.75]);
  const ema = [null, null, null, 23.75, 25.45, 26.07, 27.242, 28.7452];
  v.points.forEach((p, i) => (ema[i] === null ? assert.equal(p.ema, null) : near(p.ema, ema[i], 1e-9, `EMA ${i + 1}`)));
  assert.deepEqual(v.points.map((p) => p.n), [1, 2, 3, 4, 5, 6, 7, 8]);
  // The table the page shows is unchanged: eight rows of text.
  assert.equal(v.rows.length, 8);
  assert.equal(v.rows[7].ema, '28.7452');
  const m = chartOf(slug, v);
  assert.equal(m.lines.length, 3);
  // No average before the 4th value: the SMA line starts there.
  assert.ok(m.lines[1].d.startsWith('M'));
  assert.equal((m.lines[1].d.match(/M/g) || []).length, 1);
  assert.equal(m.aria, 'Value: 22.00 (Value no. 1), 31.00 (Value no. 8). SMA: 23.75 (Value no. 4), 28.75 (Value no. 8). EMA: 23.75 (Value no. 4), 28.745 (Value no. 8).');
  // Prices well away from zero: the axis is fitted to them (21 to 33), not stretched down to 0.
  assert.deepEqual(m.yTicks.map((t) => t.v), [21, 24, 27, 30, 33]);
  // Monthly sales with a 3 month window: the last SMA is (176 + 190 + 205) / 3 = 190.333.
  const sales = run(slug, { numbers: '120 135 128 150 162 158 171 169 180 176 190 205', window: 3 });
  near(sales.points[11].sma, 571 / 3, 1e-6, 'last SMA of the sales');
  assert.equal(sales.points[1].sma, null);
  near(sales.points[2].sma, (120 + 135 + 128) / 3, 1e-6, 'first SMA of the sales');
});

test('correlation coefficient calculator: scatter of the pairs, from the smallest x', () => {
  const slug = 'correlation-coefficient-calculator';
  const v = run(slug);
  assert.equal(num(v.r), 0.9846);
  assert.equal(v.r2, 96.95);
  assert.equal(v.rows.length, 7);
  // The seven pairs as entered (already in x order), plain numbers for the chart.
  assert.deepEqual(v.points, [[2, 55], [3, 60], [5, 62], [6, 70], [8, 75], [9, 80], [10, 86]].map(([x, y]) => ({ x, y })));
  const m = chartOf(slug, v);
  assert.equal(m.lines[0].d, '');
  // One dot per pair: x from 2 to 10 across the box, y on 50 to 90 (no zero for a scatter).
  assert.equal((m.lines[0].dots.match(/M/g) || []).length, 7);
  assert.ok(m.lines[0].dots.startsWith('M0 875h0'), m.lines[0].dots);
  assert.deepEqual(m.yTicks.map((t) => t.v), [50, 60, 70, 80, 90]);
  assert.equal(m.fit, null);
  assert.equal(m.aria, 'y: 55 (x 2), 86 (x 10).');
  // Pairs typed in any order are drawn the same; the table keeps the order typed.
  const mixed = run(slug, { x: '9, 2, 6, 2', y: '80, 57, 70, 55' });
  assert.deepEqual(mixed.points, [{ x: 2, y: 55 }, { x: 2, y: 57 }, { x: 6, y: 70 }, { x: 9, y: 80 }]);
  assert.deepEqual(mixed.rows.map((r) => num(r.x)), [9, 2, 6, 2]);
  // Decimal commas: 1,5; 2,5; 3,5 against 4; 2; 1.
  assert.deepEqual(run(slug, { x: '1,5; 2,5; 3,5', y: '4; 2; 1' }).points, [{ x: 1.5, y: 4 }, { x: 2.5, y: 2 }, { x: 3.5, y: 1 }]);
});

test('linear regression calculator: scatter with the least squares line and the predicted point', () => {
  const slug = 'linear-regression-calculator';
  const v = run(slug);
  assert.equal(v.equation, 'ŷ = 3.6875x + 47.0625');
  assert.equal(num(v.yHat), 72.875);
  assert.equal(v.rows.length, 7);
  // Normal equations by hand: n = 7, Σx = 43, Σy = 488, Σxy = 3,200, Σx² = 319, so
  // b = (7 x 3,200 - 43 x 488) / (7 x 319 - 43²) = 1,416 / 384 = 3.6875 and a = (488 - 3.6875 x 43) / 7 = 47.0625.
  const b = (7 * 3200 - 43 * 488) / (7 * 319 - 43 * 43);
  const a = (488 - b * 43) / 7;
  assert.equal(b, 3.6875);
  assert.equal(a, 47.0625);
  // The line from x = 2 to x = 10: 54.4375 to 83.9375; the prediction at x = 7 is a + 7b = 72.875.
  assert.deepEqual(v.fitLine, [[2, a + 2 * b], [10, a + 10 * b]]);
  assert.deepEqual(v.points.map((p) => [p.x, p.y ?? null, p.p ?? null]), [[2, 55, null], [3, 60, null], [5, 62, null], [6, 70, null], [7, null, a + 7 * b], [8, 75, null], [9, 80, null], [10, 86, null]]);
  const m = chartOf(slug, v);
  assert.equal((m.lines[0].dots.match(/M/g) || []).length, 7);
  assert.equal((m.lines[1].dots.match(/M/g) || []).length, 1);
  assert.deepEqual(m.legend.map((l) => l.label), ['Data', 'Prediction', 'Least squares line']);
  assert.equal(m.aria, 'Data: 55 (x 2), 86 (x 10). Prediction: 72.88 (x 7).');
  // Five points, predicting x = 6 beyond them: b = (5 x 66 - 15 x 20) / (5 x 55 - 15²) = 0.6,
  // a = (20 - 0.6 x 15) / 5 = 2.2. The line runs on to the prediction, 2.2 + 0.6 x 6 = 5.8.
  const ext = run(slug, { x: '1, 2, 3, 4, 5', y: '2, 4, 5, 4, 5', predict: 6 });
  assert.equal(num(ext.yHat), 5.8);
  assert.deepEqual(ext.fitLine, [[1, 2.8], [6, 5.8]]);
  assert.deepEqual(ext.points[ext.points.length - 1], { x: 6, p: 5.8 });
  // With no x to predict (the engine alone; the page fills the field with its default), the chart
  // is the pairs and the line between the smallest and largest x.
  const plain = sxRegression({ x: '2, 3, 5, 6, 8, 9, 10', y: '55, 60, 62, 70, 75, 80, 86' }).values;
  assert.equal(plain.yHat, null);
  assert.equal(plain.points.length, 7);
  assert.deepEqual(plain.fitLine.map((p) => p[0]), [2, 10]);
  const mp = chartOf(slug, plain);
  assert.deepEqual(mp.legend.map((l) => l.label), ['Data', 'Least squares line']);
  assert.equal(mp.aria, 'Data: 55 (x 2), 86 (x 10).');
});

test('stock beta calculator: scatter of stock against market returns with the least squares line', () => {
  const slug = 'stock-beta-calculator';
  const v = run(slug);
  // Unchanged figures. Volatility by hand: the squared deviations of the stock add up to 32.393 and of
  // the market to 17.193; √(32.393 / 5) = 2.545% and √(17.193 / 5) = 1.854%.
  assert.deepEqual(shown(slug, v), ['1.37', '0.998', '0.996', '0.083', '1.13%', '0.77%', '2.55%', '1.85%', '6', 'The stock has moved more than the market']);
  // Second method: the normal equations of the line of stock (y) on market (x) returns.
  const xs = [1.5, -0.9, 2.4, 0.5, -1.8, 2.9];
  const ys = [2.1, -1.4, 3.5, 0.8, -2.2, 4.0];
  const n = 6;
  const sx = xs.reduce((s, x) => s + x, 0), sy = ys.reduce((s, y) => s + y, 0);
  const sxy = xs.reduce((s, x, i) => s + x * ys[i], 0), sxx = xs.reduce((s, x) => s + x * x, 0);
  const b = (n * sxy - sx * sy) / (n * sxx - sx * sx);
  const a = (sy - b * sx) / n;
  near(v.beta, b, 0.00005, 'beta against the normal equations');
  // Dots from the lowest market return (-1.8%) to the highest (2.9%), the line between those two.
  assert.deepEqual(v.points, [[-1.8, -2.2], [-0.9, -1.4], [0.5, 0.8], [1.5, 2.1], [2.4, 3.5], [2.9, 4.0]].map(([market, stock]) => ({ market, stock })));
  assert.equal(v.fitLine[0][0], -1.8);
  assert.equal(v.fitLine[1][0], 2.9);
  near(v.fitLine[0][1], a + b * -1.8, 1e-6, 'line at -1.8%');
  near(v.fitLine[1][1], a + b * 2.9, 1e-6, 'line at 2.9%');
  const m = chartOf(slug, v);
  assert.equal((m.lines[0].dots.match(/M/g) || []).length, 6);
  assert.ok(m.fit && m.fit.d.startsWith('M0 '), 'the line starts at the left edge');
  assert.deepEqual(m.yTicks.map((t) => t.text), ['-2.5%', '0%', '2.5%', '5%']);
  assert.ok(m.yTicks.find((t) => t.v === 0).zero, 'a stronger zero line');
  assert.equal(m.aria, 'Stock return: -2.2% (Market return -1.8%), 4% (Market return 2.9%).');
  assert.deepEqual(m.legend.map((l) => l.label), ['Stock return', 'Least squares line, slope = beta']);
});

test('slope calculator: the two points, the line through them and the y-intercept', () => {
  const slug = 'slope-calculator';
  const v = run(slug);
  assert.deepEqual([v.slope, v.fraction, v.equation, num(v.intercept)], ['0.666667', '2/3', 'y = 0.6667x + 1.3333', 1.333333]);
  assert.equal(v.rows.length, 5);
  // Through (1, 2) and (4, 4): m = 2/3, b = 2 - 2/3 = 4/3. x = 0 is within two runs (6) of the points,
  // so the range is 0 to 4, padded by 15% of 4 (0.6) on each side: the line from (-0.6, 0.9333) to (4.6, 4.4).
  const line = (x) => (2 / 3) * x + 4 / 3;
  assert.deepEqual(v.points, [{ x: -0.6 }, { x: 0, cut: 1.333333 }, { x: 1, pt: 2 }, { x: 4, pt: 4 }, { x: 4.6 }]);
  near(v.fitLine[0][0], -0.6, 1e-9, 'line start');
  near(v.fitLine[0][1], line(-0.6), 1e-6, 'line at -0.6');
  near(v.fitLine[1][1], line(4.6), 1e-6, 'line at 4.6');
  const m = chartOf(slug, v);
  assert.equal((m.lines[0].dots.match(/M/g) || []).length, 2);
  assert.equal((m.lines[1].dots.match(/M/g) || []).length, 1);
  assert.equal(m.aria, 'Points: 2 (x 1), 4 (x 4). y-intercept: 1.33 (x 0).');
  // The line ends at the edges of the plot: it spans the whole range drawn.
  assert.ok(m.fit.d.startsWith('M0 ') && /L1000 /.test(m.fit.d), m.fit.d);
  // Through (-2, 5) and (3, -5): m = -2, b = 1; range -2 to 3 padded by 0.75: y from 6.5 down to -6.5.
  const neg = run(slug, { x1: -2, y1: 5, x2: 3, y2: -5 });
  assert.deepEqual(neg.fitLine, [[-2.75, 6.5], [3.75, -6.5]]);
  assert.deepEqual(neg.points.find((p) => 'cut' in p), { x: 0, cut: 1 });
  // A vertical line through (3, 1) and (3, 6): drawn at x = 3 from 0.25 to 6.75 (15% of the rise beyond
  // each point), with the range 3 ± 2.5 around it and no intercept.
  const vert = run(slug, { x1: 3, y1: 1, x2: 3, y2: 6 });
  assert.deepEqual(vert.fitLine, [[3, 0.25], [3, 6.75]]);
  assert.deepEqual(vert.points, [{ x: 0.5 }, { x: 3, pt: 1 }, { x: 3, pt: 6 }, { x: 5.5 }]);
  assert.equal(chartOf(slug, vert).aria, 'Points: 1 (x 3), 6 (x 3).');
  // Far from x = 0 (more than two runs away), no intercept is drawn: (100, 5) and (104, 9) stay readable.
  const far = run(slug, { x1: 100, y1: 5, x2: 104, y2: 9 });
  assert.ok(!far.points.some((p) => 'cut' in p));
  assert.deepEqual(far.fitLine, [[99.4, 4.4], [104.6, 9.6]]);
  // Exactly two runs away is still drawn: (2, 0) and (3, 1) show the intercept (0, -2).
  assert.deepEqual(run(slug, { x1: 2, y1: 0, x2: 3, y2: 1 }).points.find((p) => 'cut' in p), { x: 0, cut: -2 });
  assert.ok(!run(slug, { x1: 2.5, y1: 0, x2: 3.5, y2: 1 }).points.some((p) => 'cut' in p));
});

test('line intersection calculator: both lines around the crossing, parallel lines and vertical lines', () => {
  const slug = 'line-intersection-calculator';
  const v = run(slug);
  assert.deepEqual([v.point, v.relation, num(v.angle)], ['(1, 3)', 'They cross at one point', 71.565051]);
  // y = 2x + 1 and y = -x + 4 meet where 3x = 3: (1, 3). The chart runs over 1 ± 2 in 41 steps of 0.1.
  assert.equal(v.points.length, 41);
  assert.equal(v.points[20].x, 1);
  v.points.forEach((p, i) => {
    near(p.x, -1 + i / 10, 1e-9, `x ${i}`);
    near(p.y1, 2 * p.x + 1, 1e-9, `line 1 at ${p.x}`);
    near(p.y2, -p.x + 4, 1e-9, `line 2 at ${p.x}`);
  });
  assert.equal(v.points[20].y1, 3);
  assert.equal(v.points[20].y2, 3);
  assert.equal(num(v.crossX), 1);
  const m = chartOf(slug, v);
  assert.equal(m.lines.length, 2);
  assert.equal(m.lines[0].dots, '');
  assert.equal(m.aria, 'Line 1: -1 (x -1), 7 (x 3). Line 2: 5 (x -1), 1 (x 3). Lines cross at x: 1.');
  // Through (0, 0) and (4, 2), so y = x / 2, against 3x + 2y = 7, y = 3.5 - 1.5x: x / 2 = 3.5 - 1.5x at x = 1.75.
  const pts = run(slug, { line1: '(0, 0) (4, 2)', line2: '3x + 2y = 7' });
  assert.equal(num(pts.crossX), 1.75);
  near(pts.points[0].x, -0.25, 1e-9, 'start');
  near(pts.points[40].y2, 3.5 - 1.5 * 3.75, 1e-9, 'line 2 at the end');
  // Parallel: y = 2x + 1 and 4x - 2y = 6 (y = 2x - 3). The gap of 4 at a slope of 2 takes 2 across:
  // the chart runs over -2 to 2, no crossing mark.
  const par = run(slug, { line1: 'y = 2x + 1', line2: '4x - 2y = 6' });
  assert.equal(par.crossX, null);
  assert.deepEqual([par.points[0], par.points[40]], [{ x: -2, y1: -3, y2: -7 }, { x: 2, y1: 5, y2: 1 }]);
  assert.equal(chartOf(slug, par).marks.length, 0);
  // A wide gap at a gentle slope: y = 0.5x + 10 and y = 0.5x - 10 run over -40 to 40 (20 / 0.5).
  const wide = run(slug, { line1: 'y = 0.5x + 10', line2: 'y = 0.5x - 10' });
  assert.deepEqual([wide.points[0], wide.points[40]], [{ x: -40, y1: -10, y2: -30 }, { x: 40, y1: 30, y2: 10 }]);
  // A vertical line, x = 5, against y = 2x - 3: they cross at (5, 7). Line 1 is a mark at x = 5, over 5 ± 2.5.
  const vert = run(slug, { line1: 'x = 5', line2: 'y = 2x - 3' });
  assert.equal(vert.point, '(5, 7)');
  assert.deepEqual([vert.crossX, num(vert.vertical1), vert.vertical2], [null, 5, null]);
  assert.ok(vert.points.every((p) => p.y1 === null));
  assert.deepEqual(vert.points[0], { x: 2.5, y1: null, y2: 2 });
  const mv = chartOf(slug, vert);
  assert.equal(mv.lines.length, 1);
  assert.equal(mv.aria, 'Line 2: 2 (x 2.5), 12 (x 7.5). Line 1 (vertical) at x: 5.');
  // Two vertical lines have no y to draw: no chart.
  const twoV = run(slug, { line1: 'x = 5', line2: 'x = 2' });
  assert.deepEqual(twoV.points, []);
  assert.equal(chartOf(slug, twoV), null);
  // The same line twice: both series coincide.
  const same = run(slug, { line1: 'y = 2x + 1', line2: '2y = 4x + 2' });
  assert.ok(same.points.every((p) => p.y1 === p.y2));
});
