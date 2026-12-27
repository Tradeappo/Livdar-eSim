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

// The midline across and the shift as a dashed line since batch d2 (it was a segment of the midline).
test('phase shift calculator: the curve with and without the shift over a period, the midline and the shift marked', () => {
  const slug = 'phase-shift-calculator';
  const deg = Math.PI / 180;
  // y = 3 sin(2x - 90°) + 1: shift 90 / 2 = 45° to the right, period 360 / 2 = 180°. The chart runs
  // from 0 to 45 + 180 = 225 in 200 steps of 1.125.
  const v = run(slug);
  assert.deepEqual([num(v.shift), v.direction, num(v.period)], [45, 'to the right', 180]);
  assert.equal(v.curve.length, 201);
  v.curve.forEach((p, i) => {
    near(p.x, i * 1.125, 1e-9, `x ${i}`);
    near(p.shifted, 3 * Math.sin((2 * p.x - 90) * deg) + 1, 1e-5, `shifted at ${p.x}`);
    near(p.plain, 3 * Math.sin(2 * p.x * deg) + 1, 1e-5, `plain at ${p.x}`);
    // 45 is 40 steps: the shifted curve is the plain one moved 45 to the right.
    if (i >= 40) near(p.shifted, v.curve[i - 40].plain, 1e-5, `moved by 45 at ${p.x}`);
    assert.equal(p.mid, 1, `midline at ${p.x}`);
  });
  const m = chartOf(slug, v);
  assert.equal(m.lines.length, 3);
  assert.equal(m.aria, 'With the phase shift: -2 (x 0), 1 (x 225). Without it (C = 0): 1 (x 0), 4 (x 225). Midline (y = D): 1 (x 0), 1 (x 225). Phase shift: 45 °.');
  // y = -2 cos(0.5x + 1) in radians: C = -1, so the shift is -1 / 0.5 = -2 (to the left) and the period
  // 2π / 0.5 = 4π. The chart runs from -2 to 4π, with x = 0 added.
  const rad = run(slug, { mode: 'function', fn: 'cos', angleUnit: 'rad', amplitude: -2, b: 0.5, c: -1, d: 0 });
  assert.equal(rad.curve.length, 202);
  near(rad.curve[0].x, -2, 1e-12, 'start');
  near(rad.curve.at(-1).x, 4 * Math.PI, 1e-4, 'end');
  for (const p of rad.curve) {
    near(p.shifted, -2 * Math.cos(0.5 * p.x + 1), 1e-5, `shifted at ${p.x}`);
    near(p.plain, -2 * Math.cos(0.5 * p.x), 1e-5, `plain at ${p.x}`);
  }
  assert.ok(rad.curve.every((p) => p.mid === 0));
  assert.deepEqual(rad.shiftDrawn, { n: -2, u: 'rad' });
  assert.equal(chartOf(slug, rad).aria, 'With the phase shift: -2 (x -2), -1.08 (x 12.57). Without it (C = 0): -1.08 (x -2), -2 (x 12.57). Midline (y = D): 0 (x -2), 0 (x 12.57). Phase shift: -2 rad.');
  // A signal delay has no curve in x: no chart.
  assert.equal(chartOf(slug, run(slug, { mode: 'signal', frequency: 60, delay: 4 })), null);
  // C = 2000 with B = 2: a shift of 1000°, more than three periods, is drawn by its part within one
  // cycle, 1000 - 5 x 180 = 100°, where the shifted sine crosses its midline going up.
  const far = run(slug, { c: 2000 });
  assert.equal(num(far.shift), 1000);
  near(far.curve.at(-1).x, 280, 1e-9, 'one period after 100');
  const at100 = far.curve.find((p) => p.x === 100);
  near(at100.shifted, 1, 1e-9, 'shifted at 100');
  assert.equal(num(far.shiftDrawn), 100);
  // No shift: both curves are the same, on the midline y = 1, and the shift is marked at 0.
  const none = run(slug, { c: 0 });
  assert.ok(none.curve.every((p) => p.shifted === p.plain && p.mid === 1));
  assert.equal(chartOf(slug, none).lines.length, 3);
  assert.deepEqual(chartOf(slug, none).marks.map((k) => k.text), ['Phase shift: 0 °']);
  // B = -2, C = 90: shift -45; the shifted curve is the plain one moved 45 to the left.
  const negB = run(slug, { b: -2 });
  near(negB.curve[0].x, -45, 1e-9, 'starts at the shift');
  const step = negB.curve[1].x - negB.curve[0].x;
  const k = Math.round(45 / step);
  near(k * step, 45, 1e-9, '45 is a whole number of steps');
  for (let i = 0; i + k < negB.curve.length; i += 1) near(negB.curve[i].shifted, negB.curve[i + k].plain, 1e-5, `moved left at ${negB.curve[i].x}`);
});

test('parabola calculator: the parabola with its directrix and the vertex marked', () => {
  const slug = 'parabola-calculator';
  // y = x² - 4x + 3: vertex (2, -1), p = 1 / 4, directrix y = -1.25, x intercepts 1 and 3. The range is
  // 2 ± w: w = max(1 / |a| = 1, 1.5 x 1 = 1.5) = 1.5, and x = 0 is within 2w, so w = 1.25 x 2 = 2.5.
  const v = run(slug);
  assert.deepEqual([v.vertex, v.directrix, v.roots], ['(2, -1)', 'y = -1.25', 'x = 1 and x = 3']);
  assert.equal(v.curve.length, 101);
  v.curve.forEach((p, i) => {
    near(p.x, -0.5 + i * 0.05, 1e-9, `x ${i}`);
    near(p.y, p.x * p.x - 4 * p.x + 3, 1e-9, `y at ${p.x}`);
    assert.equal(p.dir, -1.25);
  });
  assert.deepEqual(v.curve[50], { x: 2, y: -1, dir: -1.25 });
  const m = chartOf(slug, v);
  assert.equal(m.lines.length, 2);
  assert.equal(m.lines[0].dots, '');
  // The focus (2, -1 + 1/4), drawn as a point since batch d2.
  assert.equal(m.aria, 'Parabola: 5.25 (x -0.5), 5.25 (x 4.5). Directrix: -1.25 (x -0.5), -1.25 (x 4.5). Vertex at x: 2. Focus: (2, -0.75).');
  // y = -2(x + 1)² + 8 = -2x² - 4x + 6: intercepts -3 and 1, w = max(0.5, 1.5 x 2) = 3 (x = 0 is near but
  // 1.25 x 1 is less): -4 to 2. p = 1 / (4 x -2) = -0.125, so the directrix is y = 8.125.
  const vx = run(slug, { form: 'vertex', a: -2, h: -1, k: 8 });
  near(vx.curve[0].x, -4, 1e-12, 'start');
  near(vx.curve[100].x, 2, 1e-12, 'end');
  for (const p of vx.curve) near(p.y, -2 * p.x * p.x - 4 * p.x + 6, 1e-9, `y at ${p.x}`);
  assert.equal(vx.curve[0].dir, 8.125);
  assert.equal(chartOf(slug, vx).aria, 'Parabola: -10 (x -4), -10 (x 2). Directrix: 8.13 (x -4), 8.13 (x 2). Vertex at x: -1. Focus: (-1, 7.88).');
  // y = 0.5x² - 2x + 1: intercepts 2 ± √2, w = max(2, 1.5√2) = 2.121..., then 1.25 x 2 = 2.5. p = 0.5.
  const irr = run(slug, { form: 'standard', a: 0.5, b: -2, c: 1 });
  assert.deepEqual([irr.curve[0], irr.curve[100]], [{ x: -0.5, y: 2.125, dir: -1.5 }, { x: 4.5, y: 2.125, dir: -1.5 }]);
  // y = (x - 1)²: one intercept at the vertex, w = max(1, 0) = 1, then 1.25 x 1 = 1.25.
  const one = run(slug, { form: 'standard', a: 1, b: -2, c: 1 });
  assert.deepEqual([one.curve[0], one.curve[100]], [{ x: -0.25, y: 1.5625, dir: -0.25 }, { x: 2.25, y: 1.5625, dir: -0.25 }]);
  // y = x² + 1: no intercepts, w = 1 around x = 0.
  const none = run(slug, { form: 'standard', a: 1, b: 0, c: 1 });
  assert.deepEqual([none.curve[0], none.curve[50], none.curve[100]], [{ x: -1, y: 2, dir: 0.75 }, { x: 0, y: 1, dir: 0.75 }, { x: 1, y: 2, dir: 0.75 }]);
  // y = 0.01(x - 300)² + 50: w = 100 and x = 0 is far (300 > 200): 200 to 400, directrix 50 - 25 = 25.
  const far = run(slug, { form: 'vertex', a: 0.01, h: 300, k: 50 });
  assert.deepEqual([far.curve[0], far.curve[100]], [{ x: 200, y: 150, dir: 25 }, { x: 400, y: 150, dir: 25 }]);
  // A very flat parabola, y = 0.000001x²: w = 1,000,000, the curve rises to 1,000,000 at both ends and
  // the directrix is y = -1 / (4 x 0.000001) = -250,000.
  const flat = run(slug, { form: 'standard', a: 0.000001, b: 0, c: 0 });
  assert.deepEqual([flat.curve[0], flat.curve[50], flat.curve[100]], [{ x: -1e6, y: 1e6, dir: -250000 }, { x: 0, y: 0, dir: -250000 }, { x: 1e6, y: 1e6, dir: -250000 }]);
});

test('cycloid calculator: the arches rolled, the path of the point so far and the point', () => {
  const slug = 'cycloid-calculator';
  const deg = Math.PI / 180;
  // r = 10 cm, one arch, a quarter turn: 200 steps of 1.8° from 0 to 360°, so 90° is a row, given
  // twice for the line from the ground up to the point (5.708, 10).
  const v = run(slug);
  assert.equal(v.rows.length, 13);
  assert.equal(v.curve.length, 202);
  // Row by row: x = r(t - sin t), y = r(1 - cos t) at t = 1.8° x j, with j = 50 given twice.
  const js = [...Array.from({ length: 51 }, (_, j) => j), ...Array.from({ length: 151 }, (_, j) => j + 50)];
  v.curve.forEach((p, i) => {
    const t = 1.8 * js[i] * deg;
    near(p.x, 10 * (t - Math.sin(t)), 6e-5, `x at row ${i}`);
    near(p.y, 10 * (1 - Math.cos(t)), 6e-5, `y at row ${i}`);
  });
  assert.deepEqual(v.curve[0], { x: 0, y: 0, path: 0, stem: null });
  assert.deepEqual(v.curve.at(-1), { x: 62.8319, y: 0, path: null, stem: null });
  const xP = 10 * (Math.PI / 2 - 1);
  const stem = v.curve.filter((p) => p.stem !== null);
  assert.equal(stem.length, 2);
  near(stem[0].x, xP, 1e-4, 'stem x');
  assert.deepEqual([stem[0].stem, stem[1].stem, stem[1].y, stem[1].path], [0, 10, 10, 10]);
  assert.equal(v.curve.filter((p) => p.path !== null).length, 52);
  assert.equal(v.curve.findLastIndex((p) => p.path !== null), v.curve.indexOf(stem[1]));
  const m = chartOf(slug, v);
  assert.equal(m.lines.length, 3);
  assert.equal(m.marks.length, 0);
  assert.equal(m.aria, 'Cycloid: 0 (Distance along 0), 0 (Distance along 62.83). Path of the point so far: 0 (Distance along 0), 10 (Distance along 5.71). Point at the angle turned: 0 (Distance along 5.71), 10 (Distance along 5.71).');
  // Bike wheel 0.7 m across (r = 0.35 m), 10 arches, half a turn: 20 steps of 18° an arch, every cusp
  // (y = 0) at a whole turn, 7π = 21.99 m in all; the valve at (0.35π, 0.7).
  const bike = run(slug, { unit: 'm', measure: 'd', size: 0.7, arches: 10, angle: 180 });
  assert.equal(bike.curve.length, 202);
  for (let k = 0; k <= 10; k += 1) {
    const cusp = bike.curve.find((p) => Math.abs(p.x - 0.7 * Math.PI * k) < 1e-4);
    assert.ok(cusp && cusp.y === 0, `cusp ${k}`);
  }
  near(bike.curve.at(-1).x, 7 * Math.PI, 1e-4, 'ten arches');
  const bStem = bike.curve.filter((p) => p.stem !== null);
  near(bStem[1].x, 0.35 * Math.PI, 1e-4, 'valve x');
  assert.equal(bStem[1].stem, 0.7);
  // More than 10 arches draw 10.
  near(run(slug, { unit: 'm', measure: 'd', size: 0.7, arches: 1000, angle: 180 }).curve.at(-1).x, 7 * Math.PI, 1e-4, 'capped at ten');
  // Radius 13 in, 120° (not a step of 1.8°, so added): (13(2π/3 - sin 120°), 19.5) = (15.969, 19.5).
  const inch = run(slug, { unit: 'in', measure: 'r', size: 13, arches: 1, angle: 120 });
  assert.equal(inch.curve.length, 203);
  const iStem = inch.curve.filter((p) => p.stem !== null);
  near(iStem[0].x, 13 * (120 * deg - Math.sin(120 * deg)), 1e-4, 'point x');
  assert.equal(iStem[1].stem, 19.5);
  // Three arches: 66 steps an arch (199 rows), 300° is step 55.
  assert.equal(run(slug, { arches: 3, angle: 300 }).curve.length, 200);
  // No turn: no path and no point line, only the arch.
  const zero = run(slug, { angle: 0 });
  assert.ok(zero.curve.every((p) => p.path === null && p.stem === null));
  assert.equal(chartOf(slug, zero).lines.length, 1);
  // A full turn: the point is back on the ground at 2πr, the path is the whole first arch (two
  // arches 125.66 wide, so to 3 decimals).
  const full = run(slug, { arches: 2, angle: 360 });
  assert.ok(full.curve.every((p) => p.stem === null));
  assert.equal(full.curve.findLast((p) => p.path !== null).x, 62.832);
});

test('vertical curve calculator: road profile, grade lines, PVC, PVI, PVT and the high or low point', () => {
  const slug = 'vertical-curve-calculator';
  // +3% to -2% over 400 ft around the PVI at 1000, elevation 100: A = -5, PVC 800 at 94, PVT 1200 at
  // 96, high point at x = 3 x 400 / 5 = 240 (station 1040), 94 + 7.2 - 3.6 = 97.6. The chart runs from
  // 700 to 1300 in steps of 4, which hit every station named.
  const v = run(slug);
  assert.equal(v.rows.length, 9);
  assert.equal(v.profile.length, 151);
  const road = (st) => (st <= 800 ? 94 + 0.03 * (st - 800) : st >= 1200 ? 96 - 0.02 * (st - 1200) : 94 + 0.03 * (st - 800) - (5 * (st - 800) ** 2) / 80000);
  const grade = (st) => (st <= 1000 ? 100 + 0.03 * (st - 1000) : 100 - 0.02 * (st - 1000));
  v.profile.forEach((p, i) => {
    near(p.station, 700 + 4 * i, 1e-9, `station ${i}`);
    near(p.road, road(p.station), 1e-5, `road at ${p.station}`);
    if (p.station >= 800 && p.station <= 1200) near(p.grades, grade(p.station), 1e-5, `grade line at ${p.station}`);
    else assert.equal(p.grades, null);
  });
  // The same road as the table at every station listed there (800, 850, ... 1200).
  for (const r of v.rows) near(r.elevation, road(r.station), 1e-9, `table at ${r.station}`);
  assert.deepEqual(v.profile.find((p) => p.station === 1000), { station: 1000, road: 97.5, grades: 100 });
  near(v.highAt, 97.6, 1e-9, 'high point');
  assert.equal(v.lowAt, null);
  const m = chartOf(slug, v);
  assert.equal(m.lines.length, 2);
  assert.equal(m.marks.length, 4);
  assert.equal(m.aria, 'Road profile: 91 (Station 700), 94 (Station 1,300). Grade lines to the PVI: 94 (Station 800), 96 (Station 1,200). PVC: 800. PVI: 1,000. PVT: 1,200. High point: 97.6.');
  // Sag, -4% to +2% over 300 m around 2500 at 250: PVC 2350 at 256, PVT 2650 at 253, low point at
  // x = 4 x 300 / 6 = 200 (station 2550, between two steps of 3, so added) at 256 - 8 + 4 = 252; the
  // grade line out is there at 250 + 0.02 x 50 = 251, under the road.
  const sag = run(slug, { unit: 'm', g1: -4, g2: 2, length: 300, pviStation: 2500, pviElevation: 250, interval: 20 });
  assert.equal(sag.profile.length, 152);
  assert.deepEqual(sag.profile.find((p) => p.station === 2550), { station: 2550, road: 252, grades: 251 });
  near(sag.lowAt, 252, 1e-9, 'low point');
  assert.equal(sag.highAt, null);
  assert.equal(chartOf(slug, sag).aria, 'Road profile: 259 (Station 2,275), 254.5 (Station 2,725). Grade lines to the PVI: 256 (Station 2,350), 253 (Station 2,650). PVC: 2,350. PVI: 2,500. PVT: 2,650. Low point: 252.');
  // +1% to +4%: the lowest point is the PVC itself, outside the curve, so neither is marked.
  const same = run(slug, { unit: 'm', g1: 1, g2: 4, length: 200, pviStation: 500, pviElevation: 80, interval: 25 });
  assert.deepEqual([same.highAt, same.lowAt, same.profile.length], [null, null, 151]);
  assert.equal(chartOf(slug, same).marks.length, 3);
  // Equal grades: one straight line, the grade lines on it.
  const flat = run(slug, { g1: 2, g2: 2 });
  assert.ok(flat.profile.every((p) => Math.abs(p.road - (100 + 0.02 * (p.station - 1000))) < 1e-9 && (p.grades === null || p.grades === p.road)));
});

test('gini coefficient calculator: Lorenz curve, line of equality and the share of the bottom 40%', () => {
  const slug = 'gini-coefficient-calculator';
  const xs = [12000, 18000, 25000, 32000, 41000, 55000, 70000, 95000, 140000, 250000];
  const total = xs.reduce((a, b) => a + b, 0);
  // Gini from all pairs: sum of |xi - xj| / (2 n² mean).
  let pairs = 0;
  for (const a of xs) for (const b of xs) pairs += Math.abs(a - b);
  const gini = pairs / (2 * xs.length ** 2 * (total / xs.length));
  const v = run(slug);
  near(v.gini, gini, 5e-5, 'gini');
  // Every whole percent (the ten people fall on 10%, 20%, ...), 40% twice for the line up to the curve.
  assert.equal(v.curve.length, 102);
  const cum = xs.map((_, i) => xs.slice(0, i + 1).reduce((a, b) => a + b, 0) / total * 100);
  const at = (p) => {
    const k = p / 10;
    const lo = Math.floor(k);
    const below = lo === 0 ? 0 : cum[lo - 1];
    return lo >= 10 ? 100 : below + (k - lo) * (cum[lo] - below);
  };
  for (const r of v.curve) {
    near(r.lorenz, at(r.share), 1e-4, `Lorenz at ${r.share}%`);
    assert.equal(r.equal, r.share);
  }
  // Twice the area between the line of equality and the curve (trapezoids over the rows) is the Gini.
  let area = 0;
  for (let i = 1; i < v.curve.length; i += 1) area += ((v.curve[i].share - v.curve[i - 1].share) / 100) * ((v.curve[i].lorenz + v.curve[i - 1].lorenz) / 200);
  near(1 - 2 * area, gini, 1e-5, 'twice the area');
  // The bottom 40%: 12,000 + 18,000 + 25,000 + 32,000 = 87,000 of 738,000 = 11.7886%.
  const stem = v.curve.filter((r) => r.stem !== null);
  assert.deepEqual(stem.map((r) => [r.share, r.stem]), [[40, 0], [40, 11.7886]]);
  assert.equal(v.bottom40Pct, 11.7886);
  const m = chartOf(slug, v);
  assert.equal(m.lines.length, 3);
  assert.equal(m.lines[0].dots, '');
  assert.equal(m.aria, 'Lorenz curve: 0% (Share of people 0%), 100% (Share of people 100%). Line of equality: 0% (Share of people 0%), 100% (Share of people 100%). Share held by the bottom 40%: 0% (Share of people 40%), 11.79% (Share of people 40%).');
  // Six salaries: each person is a row (16.67%, 33.33%, 66.67%, 83.33% added to the whole percents).
  // The bottom 40% hold 41,000 + 42,000 + 0.4 x 43,500 = 100,400 of 262,000 = 38.3206%.
  const eq = run(slug, { values: '41000, 42000, 43500, 44000, 45000, 46500' });
  assert.equal(eq.curve.length, 106);
  assert.deepEqual(eq.curve.find((r) => r.share === 33.3333), { share: 33.3333, lorenz: 31.6794, equal: 33.3333, stem: null });
  assert.equal(eq.curve.filter((r) => r.stem !== null)[1].stem, 38.3206);
  let eqArea = 0;
  for (let i = 1; i < eq.curve.length; i += 1) eqArea += ((eq.curve[i].share - eq.curve[i - 1].share) / 100) * ((eq.curve[i].lorenz + eq.curve[i - 1].lorenz) / 200);
  near(1 - 2 * eqArea, eq.gini, 5e-5, 'six salaries');
  // One person holds everything: the bottom 40% hold nothing, so no line is drawn up to the curve.
  const one = run(slug, { values: '0, 0, 0, 0, 0, 100' });
  assert.ok(one.curve.every((r) => r.stem === null));
  assert.equal(one.curve.find((r) => r.share === 83.3333).lorenz, 0);
  // Two values, 1 and 3: the bottom 40% hold 0.8 of 4 = 20%.
  assert.equal(run(slug, { values: '1, 3' }).curve.filter((r) => r.stem !== null)[1].stem, 20);
  // More than 200 values: whole percents only. For 1 to 250, the bottom 100 hold 5,050 of 31,375.
  const many = run(slug, { values: Array.from({ length: 250 }, (_, i) => i + 1).join(', ') });
  assert.equal(many.curve.length, 102);
  near(many.curve.filter((r) => r.stem !== null)[1].stem, (5050 / 31375) * 100, 1e-4, 'bottom 40% of 250');
});

test('z-score calculator: normal curve with the share below z shaded and z marked', () => {
  const slug = 'z-score-calculator';
  const phi = (t) => Math.exp(-t * t / 2) / Math.sqrt(2 * Math.PI);
  // The area of the shaded rows (trapezoids) against the percentile shown.
  const shaded = (c) => {
    const rows = c.filter((r) => r.below !== null);
    let a = 0;
    for (let i = 1; i < rows.length; i += 1) a += (rows[i].t - rows[i - 1].t) * (rows[i].below + rows[i - 1].below) / 2;
    return a * 100;
  };
  // 130 with mean 100 and SD 15: z = 2. The curve from -4 to 4 in steps of 0.05 (z = 2 is step 120),
  // shaded up to 2: an area of 97.72%, the percentile.
  const v = run(slug);
  assert.equal(v.curve.length, 161);
  v.curve.forEach((r, i) => {
    near(r.t, -4 + i * 0.05, 1e-9, `t ${i}`);
    const h = r.below ?? r.above;
    near(h, phi(r.t), 5e-7, `height at ${r.t}`);
    assert.equal(r.below === null, r.t > 2);
    assert.equal(r.above === null, r.t < 2);
  });
  assert.deepEqual(v.curve[120], { t: 2, below: 0.053991, above: 0.053991 });
  assert.deepEqual(v.curve[80], { t: 0, below: 0.398942, above: null });
  near(shaded(v.curve), v.below, 0.01, 'shaded area');
  assert.equal(v.below, 97.72);
  const m = chartOf(slug, v);
  assert.equal(m.lines.length, 2);
  assert.ok(m.lines[0].area.startsWith('M0 '), 'the first series is filled');
  assert.equal(m.lines[1].area, '');
  assert.equal(m.aria, 'Curve below z, shaded: 0.00 (z -4), 0.054 (z 2). Curve above z: 0.054 (z 2), 0.00 (z 4). z-score: 2.');
  // 85: z = -1, shaded up to -1, 15.87% (less the 0.003% below -4, not drawn).
  const neg = run(slug, { mode: 'value', x: 85, mean: 100, sd: 15 });
  near(shaded(neg.curve), neg.below, 0.02, 'shaded area below -1');
  assert.equal(chartOf(slug, neg).aria, 'Curve below z, shaded: 0.00 (z -4), 0.242 (z -1). Curve above z: 0.242 (z -1), 0.00 (z 4). z-score: -1.');
  // The 90th percentile: z = 1.2816, between two steps, so added; the shaded area is 90%.
  const top = run(slug, { mode: 'percentile', mean: 500, sd: 100, pct: 90 });
  assert.equal(top.curve.length, 162);
  // φ(1.2816) = e^(-0.821249...) / √(2π) = 0.175487.
  assert.deepEqual(top.curve.find((r) => r.t === 1.2816), { t: 1.2816, below: 0.175487, above: 0.175487 });
  near(shaded(top.curve), 90, 0.01, 'shaded area at the 90th percentile');
  // z = 6: the curve runs over ±6.5 so that z shows.
  const far = run(slug, { x: 190 });
  assert.deepEqual([far.curve[0].t, far.curve.at(-1).t], [-6.5, 6.5]);
  assert.equal(chartOf(slug, far).marks.length, 1);
  // z far beyond: at most ±10, all of it shaded and z itself off the chart.
  const huge = run(slug, { x: 1000 });
  assert.equal(huge.curve.length, 161);
  assert.deepEqual([huge.curve[0].t, huge.curve.at(-1).t], [-10, 10]);
  assert.ok(huge.curve.every((r) => r.below !== null && r.above === null));
  assert.equal(chartOf(slug, huge).marks.length, 0);
});
