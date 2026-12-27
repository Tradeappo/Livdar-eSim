// Feature additions of December 2026 (batch d2): more charts for statistics,
// maths and economics tools, drawn by the chart output of the engine tools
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

const fmtIn = (lang, currency = 'EUR') => (format, v) => formatValue(format, v, { currency, locale: lang });
const toolOf = (slug) => ENGINE_TOOLS.find((t) => t.slug === slug);
const run = (slug, over = {}) => {
  const t = toolOf(slug);
  const r = runTool(t, { ...resolveDefaults(t, { today: '2026-12-27', localZone: 'UTC' }), ...over });
  assert.ok(r.ok, `${slug} ${JSON.stringify(over)}: ${r.errorCode} ${r.field}`);
  return r.values;
};
const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what}: ${a} vs ${b}`);
// The chart of a tool for a result, as the page draws it in English.
const chartOf = (slug, values) => chartModel(toolOf(slug).output.chart, values, fmtIn('en'), 'en');
// The headline and every stat as the page shows them (formatted in English).
const shown = (slug, values) => {
  const o = toolOf(slug).output;
  return [o.headline, ...(o.stats || [])].map((s) => (values[s.path] == null ? null : formatValue(s.format, s.format === 'term' ? (toolOf(slug).terms?.[values[s.path]] ?? values[s.path]) : values[s.path], { currency: 'EUR' })));
};
// The standard normal distribution function (Abramowitz and Stegun 26.2.17,
// error below 7.5e-8), written out here, apart from the engines' erf.
const Phi = (z) => {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const tail = (Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI)) * t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z >= 0 ? 1 - tail : tail;
};
// The area under the drawn rows of a series (trapezoids between neighbours with a value).
const areaOf = (rows, key) => rows.reduce((s, r, i) => (i && r[key] !== null && rows[i - 1][key] !== null ? s + ((r.x - rows[i - 1].x) * (r[key] + rows[i - 1][key])) / 2 : s), 0);
// Runs of a series: [first x, last x] of each stretch of rows with a value.
const runsOf = (rows, key) => {
  const out = [];
  let open = null;
  rows.forEach((r, i) => {
    if (r[key] !== null && open === null) open = r.x;
    if (r[key] === null && open !== null) { out.push([open, rows[i - 1].x]); open = null; }
  });
  if (open !== null) out.push([open, rows[rows.length - 1].x]);
  return out;
};

test('p-value calculator: the curve of the statistic with the area of the p-value shaded', () => {
  const slug = 'p-value-calculator';
  // Default: z = 1.96, two tailed. The figures the page showed are unchanged.
  let v = run(slug);
  assert.deepEqual(shown(slug, v), ['0.05', null, 'Significant: reject the null hypothesis', '1.96', null, '0.975', '0.025', '0.05']);
  let rows = v.curve;
  // From -4 to 4, both tails beyond ±1.96 shaded (two runs), the middle not.
  assert.equal(rows[0].x, -4);
  assert.equal(rows[rows.length - 1].x, 4);
  assert.deepEqual(runsOf(rows, 'p'), [[-4, -1.96], [1.96, 4]]);
  assert.deepEqual(runsOf(rows, 'rest'), [[-1.96, 1.96]]);
  const phi = (x) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI);
  const at = (x) => rows.find((r) => r.x === x);
  // φ(1.96) = e^(-1.9208) / √(2π) = 0.0584409; both series meet there.
  near(at(1.96).p, 0.0584409, 1e-7, 'φ(1.96)');
  assert.equal(at(1.96).rest, at(1.96).p);
  near(at(0).rest, 1 / Math.sqrt(2 * Math.PI), 1e-6, 'φ(0)');
  // Each value to 6 significant digits.
  for (const r of rows) near(r.p ?? r.rest, phi(r.x), 5e-6 * phi(r.x) + 1e-12, `φ(${r.x})`);
  // The shaded area is the p-value, less the two tails beyond ±4:
  // 2 x (Φ(-1.96) - Φ(-4)) = 2 x (0.0249979 - 0.0000317) = 0.0499324.
  near(areaOf(rows, 'p'), 2 * (Phi(-1.96) - Phi(-4)), 2e-4, 'shaded area');
  let m = chartOf(slug, v);
  assert.equal(m.lines.length, 2);
  assert.match(m.lines[0].area, /^M.*ZM.*Z$/, 'two shaded areas');
  assert.match(m.aria, /Statistic: 1\.96\.$/);

  // t = 2.5 with 10 degrees of freedom, two tailed: the density
  // Γ(5.5) / (√(10π) Γ(5)) x (1 + 2.5²/10)^-5.5, with Γ(5.5) = 945/32 x √π and Γ(5) = 24.
  v = run(slug, { dist: 't', stat: 2.5, df: 10, tail: 'two' });
  rows = v.curve;
  const tPdf = (x) => ((945 / 32) * Math.sqrt(Math.PI)) / (Math.sqrt(10 * Math.PI) * 24) * (1 + (x * x) / 10) ** -5.5;
  near(tPdf(2.5), 0.0269387, 1e-6, 'hand value of the t density');
  near(rows.find((r) => r.x === 2.5).p, tPdf(2.5), 1e-7, 't density at 2.5');
  near(rows.find((r) => r.x === 0).rest, tPdf(0), 1e-6, 't density at 0');
  assert.deepEqual(runsOf(rows, 'p'), [[-4, -2.5], [2.5, 4]]);

  // t = -1.5 with 20 degrees of freedom, left tailed: only the left tail.
  v = run(slug, { dist: 't', stat: -1.5, df: 20, tail: 'left' });
  assert.deepEqual(runsOf(v.curve, 'p'), [[-4, -1.5]]);
  assert.deepEqual(runsOf(v.curve, 'rest'), [[-1.5, 4]]);

  // Chi-square 9.2 with 3 degrees of freedom, right tailed: the density
  // √x e^(-x/2) / (2^1.5 Γ(1.5)), Γ(1.5) = √π / 2, and the right tail in closed form,
  // P(X > x) = 2 (1 - Φ(√x)) + √(2x/π) e^(-x/2).
  v = run(slug, { dist: 'chi2', stat: 9.2, df: 3, tail: 'right' });
  assert.deepEqual(shown(slug, v), ['0.0267', null, 'Significant: reject the null hypothesis', '7.81', null, '0.9733', '0.0267', '0.0535']);
  rows = v.curve;
  const c3 = (x) => (Math.sqrt(x) * Math.exp(-x / 2)) / (2 ** 1.5 * (Math.sqrt(Math.PI) / 2));
  const s3 = (x) => 2 * (1 - Phi(Math.sqrt(x))) + Math.sqrt((2 * x) / Math.PI) * Math.exp(-x / 2);
  near(s3(9.2), 0.026747, 2e-6, 'closed form tail');
  near(rows.find((r) => r.x === 9.2).p, c3(9.2), 1e-7, 'chi-square density at 9.2');
  assert.equal(rows[0].x, 0);
  const end = rows[rows.length - 1].x;
  // The curve runs to where it is 1% of its peak, c3(1) at the mode k - 2 = 1.
  near(c3(end), c3(1) / 100, 1e-6, 'the right end at 1% of the peak');
  assert.deepEqual(runsOf(rows, 'p'), [[9.2, end]]);
  near(areaOf(rows, 'p'), s3(9.2) - s3(end), 2e-4, 'shaded area');
  assert.match(chartOf(slug, v).aria, /Statistic: 9\.2\.$/);

  // F = 4.1 with 3 and 20: the density √((3x)³ 20²⁰ / (3x + 20)²³) / (x B(1.5, 10)),
  // B(1.5, 10) = Γ(1.5) Γ(10) / Γ(11.5) with Γ(11.5) = 10.5 x 9.5 x ... x 0.5 x √π.
  v = run(slug, { dist: 'f', stat: 4.1, df: 3, df2: 20, tail: 'right' });
  let g115 = Math.sqrt(Math.PI);
  for (let k = 0.5; k <= 10.5; k += 1) g115 *= k;
  const B = ((Math.sqrt(Math.PI) / 2) * 362880) / g115;
  const fPdf = (x) => Math.exp(0.5 * (3 * Math.log(3 * x) + 20 * Math.log(20) - 23 * Math.log(3 * x + 20))) / (x * B);
  near(v.curve.find((r) => r.x === 4.1).p, fPdf(4.1), 1e-7, 'F density at 4.1');
  assert.deepEqual(runsOf(v.curve, 'p').length, 1);

  // Chi-square 20 with 10 degrees of freedom, two tailed: the right tail
  // e^(-10) x (1 + 10 + 10²/2 + 10³/6 + 10⁴/24) = 0.0292527 and the left tail with the
  // same area, below the q where the distribution function 1 - e^(-q/2) Σ (q/2)^j / j!
  // reaches 0.0292527 (found here by bisection).
  v = run(slug, { dist: 'chi2', stat: 20, df: 10, tail: 'two' });
  const cdf10 = (x) => 1 - Math.exp(-x / 2) * [0, 1, 2, 3, 4].reduce((s, j) => s + (x / 2) ** j / [1, 1, 2, 6, 24][j], 0);
  const right = 1 - cdf10(20);
  near(right, 0.0292527, 1e-7, 'right tail by hand');
  let [lo, hi] = [0, 10];
  for (let i = 0; i < 100; i += 1) { const mid = (lo + hi) / 2; if (cdf10(mid) < right) lo = mid; else hi = mid; }
  rows = v.curve;
  const runs = runsOf(rows, 'p');
  assert.equal(runs.length, 2);
  assert.equal(runs[0][0], 0);
  near(runs[0][1], lo, 1e-5, 'the other end of the two tailed area');
  assert.equal(runs[1][0], 20);
  // The left shaded area is that tail: the curve starts at 0, nothing is cut.
  const leftRows = rows.filter((r) => r.x <= runs[0][1]);
  near(areaOf(leftRows, 'p'), right, 3e-4, 'left shaded area');

  // Chi-square with 1 degree of freedom rises without limit at 0: the curve comes
  // into the chart at twice its height at the median, (Φ⁻¹(0.75))² = 0.4549364,
  // where the density is e^(-x/2) / √(2πx) = 0.471136.
  v = run(slug, { dist: 'chi2', stat: 3.84, df: 1, tail: 'right' });
  rows = v.curve;
  const c1 = (x) => Math.exp(-x / 2) / Math.sqrt(2 * Math.PI * x);
  near(c1(0.4549364), 0.471136, 1e-6, 'density at the median');
  assert.equal(rows[0].x, 0);
  assert.equal(rows[0].rest, null);
  const firstDrawn = rows.find((r) => r.rest !== null);
  near(firstDrawn.rest, 2 * 0.471136, 0.002, 'the cut');
  assert.ok(rows.every((r) => (r.p ?? r.rest ?? 0) <= 2 * 0.471136 + 1e-6), 'nothing above the cut');
});

test('power analysis calculator: power curve against the sample size per group', () => {
  const slug = 'power-analysis-calculator';
  let v = run(slug);
  assert.deepEqual(shown(slug, v), ['64', '64', '128', '80 %', '63.75', '1.96', '0.8416']);
  // Two groups, d = 0.5, two sided α = 0.05: z = 1.959964, Guenther's correction
  // z² / 4 = 0.960365, power = Φ(0.5 √((n - 0.960365) / 2) - 1.959964), in %.
  const zA = 1.959964;
  const two = (n) => 100 * Phi(0.5 * Math.sqrt((n - (zA * zA) / 4) / 2) - zA);
  near(two(64), 80.1547, 2e-4, 'power at 64 by hand');
  let rows = v.curve;
  // From a quarter of 64 to three times it: 16 to 192, 177 sizes, so 121 of them evenly spread.
  assert.equal(rows.length, 121);
  assert.deepEqual([rows[0].n, rows[rows.length - 1].n], [16, 192]);
  assert.ok(rows.every((r, i) => Number.isInteger(r.n) && (!i || r.n > rows[i - 1].n)));
  for (const r of rows) near(r.power, two(r.n), 1e-4, `power at ${r.n}`);
  near(rows.find((r) => r.n === 64).power, 80.1547, 1e-4, 'the answer on the curve');
  // The table is unchanged: its rows are on the curve.
  assert.deepEqual(v.rows.map((r) => r.n), [16, 32, 48, 64, 80, 96, 128, 192]);
  for (const r of v.rows) near(r.power.n, two(r.n), 1e-4, `table at ${r.n}`);
  let m = chartOf(slug, v);
  assert.equal(m.aria, 'Power: 27.8% (Sample size per group 16), 99.83% (Sample size per group 192). n per group: 64. Power: 80%.');
  assert.deepEqual(m.marks.map((k) => k.axis), ['x', 'y']);

  // Power for 30 per group: 8 to 90, every whole size, 47.82% at 30.
  v = run(slug, { mode: 'power', n: 30 });
  assert.deepEqual(shown(slug, v), ['47.82 %', '30', '60', '47.82 %', '30', '1.96', '-0.0547']);
  rows = v.curve;
  assert.equal(rows.length, 83);
  near(rows.find((r) => r.n === 30).power, two(30), 1e-4, 'power at 30');
  near(two(30), 47.8181, 2e-4, 'power at 30 by hand');
  m = chartOf(slug, v);
  assert.match(m.aria, /n per group: 30\. Power: 47\.82%\.$/);

  // One sample or paired: k = 1 and the correction z² / 2.
  v = run(slug, { design: 'one' });
  const one = (n) => 100 * Phi(0.5 * Math.sqrt(n - (zA * zA) / 2) - zA);
  assert.equal(v.perGroup, 34);
  for (const r of v.curve) near(r.power, one(r.n), 1e-4, `paired power at ${r.n}`);
});

// chart.js, fill: 'between': the first series washed down to the second.
test('chart fill between: the area between the first two series, whole or from one x to another', () => {
  const chart = (extra = {}) => ({ label: 'Band', path: 'rows', kind: 'line', x: { path: 'x', label: 'x', format: 'num2' }, series: [{ path: 'hi', label: 'Upper', format: 'num2' }, { path: 'lo', label: 'Lower', format: 'num2' }], ...extra });
  const rows = [[0, 2, 0], [1, 3, 1], [2, 4, 1], [3, 3, 1], [4, 2, 0]].map(([x, hi, lo]) => ({ x, hi, lo }));
  const fmt = fmtIn('en');
  // x 0 to 4 on 0 to 1000 (250 a unit), y 0 to 4 on 1000 to 0 (250 a unit).
  const plain = chartModel(chart(), { rows }, fmt, 'en');
  assert.equal(plain.lines[0].area, '', 'a line without fill has no area');
  const m = chartModel(chart({ fill: 'between' }), { rows }, fmt, 'en');
  assert.equal(m.lines[0].area, 'M0 500L250 250L500 0L750 250L1000 500L1000 1000L750 750L500 750L250 750L0 1000Z');
  assert.equal(m.lines[1].area, '');
  // Everything else is as without the fill.
  assert.deepEqual({ ...m, lines: m.lines.map((l) => ({ ...l, area: '' })) }, plain);
  // A missing value on either series breaks the area: two stretches, each of two rows.
  const gap = rows.map((r) => (r.x === 2 ? { ...r, lo: null } : r));
  assert.equal(chartModel(chart({ fill: 'between' }), { rows: gap }, fmt, 'en').lines[0].area, 'M0 500L250 250L250 750L0 1000ZM750 250L1000 500L1000 1000L750 750Z');
  // From x = 3.5 to x = 0.5 (either order): the ends read along both lines,
  // 2.5 and 0.5 at x = 0.5 and at x = 3.5.
  const part = chartModel(chart({ fill: { between: true, from: 'b', to: 'a' } }), { rows, a: 0.5, b: { n: 3.5 } }, fmt, 'en');
  assert.equal(part.lines[0].area, 'M125 375L250 250L500 0L750 250L875 375L875 875L750 750L500 750L250 750L125 875Z');
  // No range value, or an empty range: no area.
  assert.equal(chartModel(chart({ fill: { between: true, from: 'b', to: 'a' } }), { rows, a: 0.5, b: null }, fmt, 'en').lines[0].area, '');
  assert.equal(chartModel(chart({ fill: { between: true, from: 'a', to: 'b' } }), { rows, a: 2, b: 2 }, fmt, 'en').lines[0].area, '');
  // 'area' with the fill: washed to the second series, not to zero.
  const area = chartModel(chart({ kind: 'area', fill: 'between' }), { rows }, fmt, 'en');
  assert.equal(area.lines[0].area, m.lines[0].area);
  assert.match(chartModel(chart({ kind: 'area' }), { rows }, fmt, 'en').lines[0].area, /^M0 1000L0 500L/);
  // One series: nothing to wash to. A step or scatter chart ignores the fill.
  assert.equal(chartModel({ ...chart({ fill: 'between' }), series: [chart().series[0]] }, { rows }, fmt, 'en').lines[0].area, '');
  assert.equal(chartModel(chart({ kind: 'step', fill: 'between' }), { rows }, fmt, 'en').lines[0].area, '');
  assert.equal(chartModel(chart({ kind: 'scatter', fill: 'between' }), { rows }, fmt, 'en').lines[0].area, '');
});

// chart.js, a point mark: a dot at (x, y) with its name, also in the text alternative.
test('chart point mark: a dot with its name and coordinates, placed off the data', () => {
  const chart = (marks, rows = 'rows') => ({ label: 'Curve', path: rows, kind: 'line', x: { path: 'x', label: 'x', format: 'num2' }, series: [{ path: 'y', label: 'Curve', format: 'num2' }], marks });
  const sq = [0, 1, 2, 3, 4].map((x) => ({ x, y: x * x }));
  const fmt = fmtIn('en');
  const focus = { axis: 'point', path: 'fx', yPath: 'fy', label: 'Focus' };
  // Without a point mark the model has no points (charts drawn before are unchanged).
  assert.equal('points' in chartModel(chart([{ path: 'fx', label: 'x mark' }]), { rows: sq, fx: 1 }, fmt, 'en'), false);
  // The point at (1, 20) widens y to 0 to 20; x 0 to 4 is 250 a unit, y 50 a unit.
  let m = chartModel(chart([focus]), { rows: sq, fx: 1, fy: 20 }, fmt, 'en');
  assert.deepEqual(m.yTicks.map((t) => t.v), [0, 5, 10, 15, 20]);
  assert.deepEqual(m.marks, [], 'a point is not an x or y mark');
  assert.equal(m.points.length, 1);
  // At the top of the plot the name cannot go above: below and to the right, clear of the curve.
  assert.deepEqual(m.points[0], { path: 'fx fy', axis: 'point', d: 'M250 0h0', left: 25, top: 0, h: 'right', v: 'below', text: 'Focus: (1, 20)' });
  assert.match(m.aria, /\. Focus: \(1, 20\)\.$/);
  // One coordinate only, in its own format; a value with a unit keeps it.
  m = chartModel(chart([{ ...focus, show: 'x' }, { axis: 'point', path: 'gx', yPath: 'gy', label: 'Top', show: 'y', yFormat: 'qty' }]), { rows: sq, fx: 1, fy: 20, gx: 4, gy: { n: 16, u: 'm' } }, fmt, 'en');
  assert.deepEqual(m.points.map((p) => p.text), ['Focus: 1', 'Top: 16 m']);
  // Two points on one x keep their own names (the chart view's keys).
  m = chartModel(chart([focus, { ...focus, yPath: 'gy', label: 'Other' }]), { rows: sq, fx: 1, fy: 20, gy: 3 }, fmt, 'en');
  assert.deepEqual(m.points.map((p) => p.path), ['fx fy', 'fx gy']);
  // A decimal comma: the coordinates are parted by a semicolon.
  m = chartModel(chart([focus]), { rows: sq, fx: 1.5, fy: 2.5 }, fmtIn('de'), 'de');
  assert.equal(m.points[0].text, 'Focus: (1,5; 2,5)');
  // Outside the x range, or without a value: not drawn, not in the text, y not widened.
  m = chartModel(chart([focus]), { rows: sq, fx: 5, fy: 40 }, fmt, 'en');
  assert.deepEqual(m.points, []);
  assert.deepEqual(m.yTicks.map((t) => t.v), [0, 4, 8, 12, 16]);
  assert.doesNotMatch(m.aria, /Focus/);
  assert.deepEqual(chartModel(chart([focus]), { rows: sq, fx: 1, fy: null }, fmt, 'en').points, []);
  // Off the data: on y = x from (0, 0) to (4, 4), the name of the point (2, 3) would
  // cross the line above and to the right, so it goes above and to the left.
  m = chartModel(chart([{ ...focus, label: 'P' }]), { rows: [{ x: 0, y: 0 }, { x: 4, y: 4 }], fx: 2, fy: 3 }, fmt, 'en');
  assert.deepEqual([m.points[0].h, m.points[0].v, m.points[0].text], ['left', 'above', 'P: (2, 3)']);
});

// chart.js, a point shown by its value alone, and names kept off the other dots.
test('chart point mark: shown by its value alone, the name kept for the text alternative; off the other dots', () => {
  const chart = (marks) => ({ label: 'Line', path: 'rows', kind: 'line', x: { path: 'x', label: 'x', format: 'num2' }, series: [{ path: 'y', label: 'Line', format: 'num2' }], marks });
  // A line along the top, y = 20, on x 0 to 10: the y axis runs from 0 to 20.
  const flat = Array.from({ length: 11 }, (_, x) => ({ x, y: 20 }));
  const fmt = fmtIn('en');
  const a = { axis: 'point', path: 'ax', yPath: 'ay', label: 'Price A', show: 'y', valueOnly: true, yFormat: 'money' };
  const b = { ...a, path: 'bx', yPath: 'by', label: 'Price B' };
  // A (5, 10) and B (6, 12), in the middle of the plot.
  const m = chartModel(chart([a, b]), { rows: flat, ax: 5, ay: 10, bx: 6, by: 12 }, (f, v) => formatValue(f, v, { currency: 'EUR' }), 'en');
  assert.deepEqual(m.yTicks.map((t) => t.v), [0, 5, 10, 15, 20]);
  assert.deepEqual(m.points.map((p) => [p.text, p.aria]), [['€10.00', 'Price A: €10.00'], ['€12.00', 'Price B: €12.00']]);
  assert.match(m.aria, /\. Price A: €10\.00\. Price B: €12\.00\.$/);
  // Above and to the right of A is B's dot, so A's value goes above and to the
  // left; B's goes above and to the right, its first choice.
  assert.deepEqual(m.points.map((p) => [p.h, p.v]), [['left', 'above'], ['right', 'above']]);
  // Alone, A's value goes above and to the right.
  assert.deepEqual([chartModel(chart([a]), { rows: flat, ax: 5, ay: 10 }, fmt, 'en').points[0]].map((p) => [p.h, p.v]), [['right', 'above']]);
  // Without valueOnly the name is on the plot and there is no separate text.
  const n = chartModel(chart([{ ...a, valueOnly: undefined }]), { rows: flat, ax: 5, ay: 10 }, fmt, 'en');
  assert.equal('aria' in n.points[0], false);
  assert.equal(n.points[0].text, 'Price A: €10.00');
});

// chart.js, labelPath: a chart or a series named from the result values.
test('chart label paths: the caption and a series named by the result, the label when missing', () => {
  const chart = { label: 'Curve with the part below shaded', labelPath: 'cap', labelFormat: 'term', path: 'rows', kind: 'area', x: { path: 'x', label: 'x', format: 'num2' }, series: [{ path: 'a', label: 'Below, shaded', labelPath: 'on', labelFormat: 'term', format: 'num2' }, { path: 'b', label: 'Above', format: 'num2' }] };
  const rows = [{ x: 0, a: 1, b: null }, { x: 1, a: 2, b: 2 }, { x: 2, a: null, b: 1 }];
  const terms = { capAbove: 'Curve with the part above shaded', onAbove: 'Above, shaded' };
  // The page's formatter resolves a term in the tool's own words.
  const fmt = (format, v) => formatValue(format, format === 'term' ? (terms[v] ?? v) : v, { currency: 'EUR' });
  const named = chartModel(chart, { rows, cap: 'capAbove', on: 'onAbove' }, fmt, 'en');
  assert.equal(named.label, 'Curve with the part above shaded');
  assert.deepEqual(named.legend.map((l) => l.label), ['Above, shaded', 'Above']);
  assert.match(named.aria, /^Above, shaded: 1 \(x 0\), 2 \(x 1\)\. Above: 2 \(x 1\), 1 \(x 2\)\.$/);
  // Missing values: the labels stand and the model has no caption of its own,
  // as a chart without label paths (the chart view writes chart.label).
  const plain = chartModel(chart, { rows, cap: null }, fmt, 'en');
  assert.equal('label' in plain, false);
  assert.deepEqual(plain.legend.map((l) => l.label), ['Below, shaded', 'Above']);
  const { labelPath, labelFormat, ...noPaths } = chart;
  assert.deepEqual(plain, chartModel({ ...noPaths, series: noPaths.series.map(({ labelPath: p, labelFormat: f, ...s }) => s) }, { rows }, fmt, 'en'));
  // 'text' by default: the value as it is.
  assert.equal(chartModel({ ...chart, labelFormat: undefined }, { rows, cap: 'Written by the engine' }, fmt, 'en').label, 'Written by the engine');
});

test('parabola calculator: the focus as a point', () => {
  const slug = 'parabola-calculator';
  // y = x² - 4x + 3: vertex (2, -1), p = 1 / (4 x 1) = 1/4, focus (2, -1 + 1/4) = (2, -0.75).
  let v = run(slug);
  assert.deepEqual(shown(slug, v).slice(0, 3), ['(2, -1)', '(2, -0.75)', 'y = -1.25']);
  assert.equal(v.focusY.n, -0.75);
  let m = chartOf(slug, v);
  const [y0, y1] = [m.yTicks[0].v, m.yTicks[m.yTicks.length - 1].v];
  // x from -0.5 to 4.5: x = 2 is at 500 of 1000.
  assert.equal(m.points[0].d, `M500 ${Math.round((1000 - ((-0.75 - y0) / (y1 - y0)) * 1000) * 10) / 10}h0`);
  assert.equal(m.points[0].text, 'Focus: (2, -0.75)');
  assert.match(m.aria, /Vertex at x: 2\. Focus: \(2, -0\.75\)\.$/);
  // y = -0.5x² + 2x + 4: h = -2 / (2 x -0.5) = 2, k = 4 + 4 / 2 = 6, p = 1 / (4 x -0.5) = -0.5,
  // so the focus (2, 5.5) is below the vertex of a parabola that opens down.
  v = run(slug, { a: -0.5, b: 2, c: 4 });
  m = chartOf(slug, v);
  assert.equal(m.points[0].text, 'Focus: (2, 5.5)');
  // Vertex form y = -2(x + 1)² + 8: p = -1/8, focus (-1, 7.875).
  v = run(slug, { form: 'vertex', a: -2, h: -1, k: 8 });
  assert.equal(chartOf(slug, v).points[0].text, 'Focus: (-1, 7.88)');
});

// The chart as the page draws it: 'term' values in the tool's own words.
const pageChart = (slug, values) => {
  const t = toolOf(slug);
  return chartModel(t.output.chart, values, (format, v) => formatValue(format, format === 'term' ? (t.terms?.[v] ?? v) : v, { currency: 'EUR' }), 'en');
};

test('z-score calculator: shade below z, above z, within ±z or beyond ±z', () => {
  const slug = 'z-score-calculator';
  const phi = (t) => Math.exp((-t * t) / 2) / Math.sqrt(2 * Math.PI);
  // The default (below z) is drawn as before: the same rows, names and caption.
  let v = run(slug);
  assert.deepEqual(shown(slug, v), ['2', '97.72%', '2.28%', '95.45%', '130', '0.0228', '0.0455']);
  assert.deepEqual([v.chartName, v.onName, v.offName], [null, null, null]);
  let m = pageChart(slug, v);
  assert.equal('label' in m, false);
  assert.deepEqual(m.legend.map((l) => l.label), ['Curve below z, shaded', 'Curve above z']);
  assert.deepEqual(runsOf(v.curve.map((r) => ({ x: r.t, p: r.below })), 'p'), [[-4, 2]]);
  // Above z = 2: the shaded area is the share above, 1 - Φ(2) = 2.275%, less the tail beyond 4.
  v = run(slug, { shade: 'above' });
  assert.deepEqual(shown(slug, v), ['2', '97.72%', '2.28%', '95.45%', '130', '0.0228', '0.0455']);
  let rows = v.curve.map((r) => ({ x: r.t, p: r.below, rest: r.above }));
  assert.deepEqual(runsOf(rows, 'p'), [[2, 4]]);
  assert.deepEqual(runsOf(rows, 'rest'), [[-4, 2]]);
  near(areaOf(rows, 'p'), Phi(-2) - Phi(-4), 2e-4, 'area above 2');
  m = pageChart(slug, v);
  assert.equal(m.label, 'Normal curve with the share above z shaded');
  assert.deepEqual(m.legend.map((l) => l.label), ['Curve above z, shaded', 'Curve below z']);
  // Within ±2: a row at -2 too; the shaded area is Φ(2) - Φ(-2) = 95.45%.
  v = run(slug, { shade: 'within' });
  rows = v.curve.map((r) => ({ x: r.t, p: r.below, rest: r.above }));
  assert.deepEqual(runsOf(rows, 'p'), [[-2, 2]]);
  assert.deepEqual(runsOf(rows, 'rest'), [[-4, -2], [2, 4]]);
  near(rows.find((r) => r.x === -2).p, phi(2), 1e-6, 'φ(-2)');
  near(areaOf(rows, 'p'), Phi(2) - Phi(-2), 2e-4, 'area within ±2');
  m = pageChart(slug, v);
  assert.equal(m.label, 'Normal curve with the share within ±z of the mean shaded');
  assert.deepEqual(m.legend.map((l) => l.label), ['Curve within ±z, shaded', 'Tails beyond ±z']);
  assert.equal(m.aria, 'Curve within ±z, shaded: 0.054 (z -2), 0.054 (z 2). Tails beyond ±z: 0.00 (z -4), 0.00 (z 4). z-score: 2.');
  // Beyond ±1 for x = 85 (z = -1): both tails, 2 Φ(-1) = 31.73%, the two-tailed p-value.
  v = run(slug, { shade: 'beyond', x: 85 });
  assert.deepEqual(shown(slug, v).slice(0, 2), ['-1', '15.87%']);
  rows = v.curve.map((r) => ({ x: r.t, p: r.below, rest: r.above }));
  assert.deepEqual(runsOf(rows, 'p'), [[-4, -1], [1, 4]]);
  assert.deepEqual(runsOf(rows, 'rest'), [[-1, 1]]);
  near(areaOf(rows, 'p'), 2 * (Phi(-1) - Phi(-4)), 2e-4, 'area beyond ±1');
  assert.deepEqual(pageChart(slug, v).legend.map((l) => l.label), ['Tails beyond ±z, shaded', 'Curve within ±z']);
  // Every example is as before, and an unknown area is refused.
  for (const e of toolOf(slug).examples) assert.equal(run(slug, e.input).chartName, null);
  const t = toolOf(slug);
  assert.equal(runTool(t, { ...resolveDefaults(t, {}), shade: 'left' }).ok, false);
});

test('gini coefficient calculator: the area between the line of equality and the Lorenz curve shaded', () => {
  const slug = 'gini-coefficient-calculator';
  const xs = [12000, 18000, 25000, 32000, 41000, 55000, 70000, 95000, 140000, 250000];
  const v = run(slug);
  // Gini by its definition: the sum of |xi - xj| over all pairs / (2 n² mean).
  const n = xs.length;
  const mean = xs.reduce((s, x) => s + x, 0) / n;
  const g = xs.reduce((s, a) => s + xs.reduce((t, b) => t + Math.abs(a - b), 0), 0) / (2 * n * n * mean);
  near(mean, 73800, 1e-9, 'mean');
  near(g, 0.470732, 1e-6, 'Gini by hand (0.471 shown)');
  // The shaded area, between the two curves in percent of people and of the total:
  // the Gini is that area over the triangle under the line of equality, 100 x 100 / 2.
  const rows = v.curve.map((r) => ({ x: r.share, gap: r.equal - r.lorenz }));
  const area = rows.reduce((s, r, i) => (i ? s + ((r.x - rows[i - 1].x) * (r.gap + rows[i - 1].gap)) / 2 : s), 0);
  near(area / 5000, g, 2e-6, 'shaded area over the triangle');
  const m = chartOf(slug, v);
  assert.equal(m.lines[0].area.split('Z').length - 1, 1, 'one shaded area');
  assert.ok(m.lines[0].area.startsWith('M0 1000L'), 'from (0, 0) along the Lorenz curve');
  assert.ok(m.lines[0].area.endsWith('L0 1000Z'), 'back along the line of equality to (0, 0)');
  assert.equal(m.lines[1].area, '');
  assert.equal(m.lines[2].area, '');
});

test('deadweight loss calculator: supply and demand with the deadweight loss shaded', () => {
  const slug = 'deadweight-loss-calculator';
  // The area between demand and supply over the rows from one quantity to the
  // other (exact for straight lines, as the rows hold both quantities).
  const gap = (v) => {
    const rows = v.curves.filter((r) => r.q >= v.dwlFrom && r.q <= v.dwlTo);
    return rows.reduce((s, r, i) => (i ? s + ((r.q - rows[i - 1].q) * (Math.abs(r.demand - r.supply) + Math.abs(rows[i - 1].demand - rows[i - 1].supply))) / 2 : s), 0);
  };
  // Tax 15 on P = 100 - 2Q and P = 10 + Q: 30 units at 40 before; 25 after,
  // buyers pay 100 - 50 = 50, sellers keep 35; the loss 0.5 x 15 x 5 = 37.5,
  // the integral of (100 - 2Q) - (10 + Q) from 25 to 30.
  let v = run(slug);
  assert.deepEqual(shown(slug, v).slice(0, 4), ['€37.50', '30', '€40.00', '25']);
  assert.deepEqual([v.dwlFrom, v.dwlTo, v.markBefore, v.markAfter, v.priceMarket, v.priceDemand, v.priceSupply], [25, 30, 30, 25, 40, 50, 35]);
  near(gap(v), 37.5, 1e-9, 'tax triangle');
  for (const r of v.curves) {
    near(r.demand, 100 - 2 * r.q, 1e-9, 'demand');
    near(r.supply, 10 + r.q, 1e-9, 'supply');
    near(r.shifted, 25 + r.q, 1e-9, 'supply with the tax');
  }
  assert.equal(v.curves[v.curves.length - 1].q, 45);
  let m = pageChart(slug, v);
  // The three lines, then the shaded areas (batch f), the loss last, in one piece.
  assert.deepEqual(m.legend.map((l) => l.label), ['Demand', 'Supply', 'Supply with the tax', 'Consumer surplus', 'Producer surplus', 'Tax revenue', 'Deadweight loss']);
  assert.equal(m.fills[m.fills.length - 1].d.split('Z').length - 1, 1, 'one loss area');
  assert.deepEqual(m.marks.map((k) => k.text), ['Before: 30', 'After: 25']);
  assert.deepEqual(m.points.map((k) => k.text), ['€40.00', '€50.00', '€35.00']);
  assert.match(m.aria, /Before: 30\. After: 25\. Market price: €40\.00\. Demand price: €50\.00\. Supply price: €35\.00\.$/);
  // A price ceiling of 30: sellers offer 20; the loss 0.5 x (60 - 30) x 10 = 150. No moved supply.
  v = run(slug, { mode: 'ceiling', ceiling: 30 });
  assert.equal(v.dwl.n ?? v.dwl, 150);
  near(gap(v), 150, 1e-9, 'ceiling triangle');
  assert.deepEqual([v.markAfter, v.priceDemand, v.priceSupply], [20, 60, 30]);
  assert.ok(v.curves.every((r) => r.shifted === null));
  assert.deepEqual(pageChart(slug, v).legend.map((l) => l.label), ['Demand', 'Supply', 'Consumer surplus', 'Producer surplus', 'Deadweight loss']);
  // A price floor of 50: buyers take 25; the loss 0.5 x (50 - 35) x 5 = 37.5.
  v = run(slug, { mode: 'floor', floor: 50 });
  near(gap(v), 37.5, 1e-9, 'floor triangle');
  // A subsidy of 15: 35 units, buyers pay 30, sellers get 45; the loss 0.5 x 15 x 5 = 37.5.
  // The supply moved down starts where its price is 0, at Q = 5.
  v = run(slug, { mode: 'subsidy', subsidy: 15 });
  near(gap(v), 37.5, 1e-9, 'subsidy triangle');
  assert.deepEqual([v.dwlFrom, v.dwlTo, v.priceDemand, v.priceSupply], [30, 35, 30, 45]);
  assert.deepEqual(v.curves.filter((r) => r.shifted !== null).map((r) => r.q)[0], 5);
  assert.deepEqual(pageChart(slug, v).legend.map((l) => l.label), ['Demand', 'Supply', 'Supply with the subsidy', 'Consumer surplus', 'Producer surplus', 'Cost of the subsidy', 'Deadweight loss']);
  // A tax of 95 stops trade: the whole surplus 0.5 x 90 x 30 = 1350 is lost and
  // shaded; no prices after, and the moved supply is above the chart.
  v = run(slug, { tax: 95 });
  near(gap(v), 1350, 1e-9, 'no trade');
  assert.deepEqual([v.dwlFrom, v.markAfter, v.priceDemand, v.priceSupply], [0, 0, null, null]);
  // A subsidy of 60: buyers pay 0 at 50 units, so demand stops there; supply goes on.
  v = run(slug, { mode: 'subsidy', subsidy: 60 });
  assert.deepEqual(v.curves.filter((r) => r.demand !== null).map((r) => r.q).slice(-1), [50]);
  // A ceiling above the market price does not bind: only the market is marked.
  v = run(slug, { mode: 'ceiling', ceiling: 45 });
  assert.deepEqual([v.dwlFrom, v.markAfter, v.priceDemand], [null, null, null]);
  m = pageChart(slug, v);
  // No loss shaded: only the two surpluses (batch f).
  assert.deepEqual(m.legend.filter((l) => l.opacity).map((l) => l.label), ['Consumer surplus', 'Producer surplus']);
  assert.deepEqual(m.points.map((k) => k.text), ['€40.00']);
  // From prices and quantities before and after there is nothing to draw.
  assert.equal(run(slug, { mode: 'change' }).curves, undefined);
});

test('phase shift calculator: the midline as a full line in the legend, the shift marked', () => {
  const slug = 'phase-shift-calculator';
  const deg = Math.PI / 180;
  // y = 3 sin(2x - 90°) + 1: midline y = 1, shift 90 / 2 = 45°, period 180°.
  let v = run(slug);
  assert.deepEqual(shown(slug, v).slice(0, 2), ['45 °', 'to the right']);
  assert.ok(v.curve.every((p) => p.mid === 1), 'midline y = D across the chart');
  assert.deepEqual(v.shiftDrawn, { n: 45, u: '°' });
  // The shifted curve starts at x = 45 the cycle the plain one starts at x = 0.
  const at = (x) => v.curve.find((p) => p.x === x);
  near(at(45).shifted, at(0).plain, 1e-9, 'cycle start');
  near(at(45).shifted, 3 * Math.sin(0) + 1, 1e-9, 'on the midline for a sine');
  let m = chartOf(slug, v);
  assert.deepEqual(m.legend.map((l) => l.label), ['With the phase shift', 'Without it (C = 0)', 'Midline (y = D)']);
  assert.deepEqual(m.marks.map((k) => [k.text, k.left]), [['Phase shift: 45 °', 20]]);
  // y = -2 cos(0.5x + 1) in radians: midline 0, shift -2 rad, at the left edge.
  v = run(slug, { mode: 'function', fn: 'cos', angleUnit: 'rad', amplitude: -2, b: 0.5, c: -1, d: 0 });
  m = chartOf(slug, v);
  assert.deepEqual(m.marks.map((k) => [k.text, k.left]), [['Phase shift: -2 rad', 0]]);
  near(v.curve.find((p) => p.x === -2).shifted, -2 * Math.cos(0), 1e-9, 'a cosine starts its cycle at its extreme');
  // A shift of 1125° with B = 2 (period 180°) is drawn by its part within one cycle: 1125 - 6 x 180 = 45°.
  v = run(slug, { c: 2250 });
  assert.equal(shown(slug, v)[0], '1,125 °');
  assert.deepEqual(v.shiftDrawn, { n: 45, u: '°' });
  near(3 * Math.sin((2 * 45 - 2250) * deg) + 1, 1, 1e-9, '1125° and 45° give the same graph');
});
