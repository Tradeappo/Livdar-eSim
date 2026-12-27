// Feature additions of December 2026 (batch a): the chart output of the
// engine tools (output.chart, lib/tools-engine/chart.js), then the yearly
// schedules and charts of the money tools. Every expected value is computed
// independently here (by hand, a closed form or a second loop), never read
// back from the engine.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { niceAxis, innerTicks, chartModel, CHART_COLORS } from '../lib/tools-engine/chart.js';
import { formatValue } from '../lib/tools-engine/format.js';
import { LOCALIZED_FORMATS } from '../lib/tools-engine/i18n/format.js';
import { LOCALE_PACKS, localizeTool } from '../lib/tools-engine/i18n/index.js';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const read = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const fmtIn = (lang, currency = 'EUR') => (format, v) => formatValue(format, v, { currency, locale: lang });

// ---- The chart output ----------------------------------------------------------

test('chart: the y axis is widened to round bounds with 3 to 5 evenly spaced ticks', () => {
  // 0 to 208,962: steps of 50k would need 6 ticks, so 100k (0, 100k, 200k, 300k).
  assert.deepEqual(niceAxis(0, 208962.13), { lo: 0, hi: 300000, ticks: [0, 100000, 200000, 300000] });
  // -4,804 to 29,893: steps of 10k from -10k to 30k (5 ticks) are the tightest fit.
  assert.deepEqual(niceAxis(-4803.56, 29893.23).ticks, [-10000, 0, 10000, 20000, 30000]);
  // 2,398 to 3,624 without zero: 2,000 to 4,000 by 500.
  assert.deepEqual(niceAxis(2398.2, 3623.77).ticks, [2000, 2500, 3000, 3500, 4000]);
  // 0 to 100: by 25 (0, 25, 50, 75, 100), not 0 to 120.
  assert.deepEqual(niceAxis(0, 100).ticks, [0, 25, 50, 75, 100]);
  // Decimals stay exact: 0 to 0.3 by 0.1.
  assert.deepEqual(niceAxis(0, 0.3).ticks, [0, 0.1, 0.2, 0.3]);
  // A flat series still gets an axis.
  assert.deepEqual(niceAxis(0, 0).ticks.length >= 3, true);
  for (const [lo, hi] of [[0, 1], [3, 7.5], [-12.3, -0.4], [0, 987654321], [1999.5, 2000.5]]) {
    const a = niceAxis(lo, hi);
    assert.ok(a.ticks.length >= 3 && a.ticks.length <= 5, `${lo}..${hi}: ${a.ticks}`);
    assert.ok(a.lo <= lo && a.hi >= hi, `${lo}..${hi} inside ${a.lo}..${a.hi}`);
  }
});

test('chart: x ticks stay inside the data, at most 7, whole numbers for whole x', () => {
  assert.deepEqual(innerTicks(0, 30, 7, true), [0, 5, 10, 15, 20, 25, 30]);
  assert.deepEqual(innerTicks(1, 15, 7, true), [2, 4, 6, 8, 10, 12, 14]);
  assert.deepEqual(innerTicks(1, 30, 7, true), [5, 10, 15, 20, 25, 30]);
  assert.deepEqual(innerTicks(0, 1, 7, true), [0, 1]);
  assert.deepEqual(innerTicks(1, 8, 7, false), [2, 4, 6, 8]);
});

test('chart: a line chart maps its rows into the viewBox, with dots, marks and a text alternative', () => {
  const chart = { label: 'Balance', path: 'rows', kind: 'line', x: { path: 'year', label: 'Year', format: 'int' }, series: [{ path: 'b', label: 'Balance', format: 'money' }], marks: [{ path: 'be', label: 'Break even', format: 'num1' }, { path: 'far', label: 'Out of range', format: 'num1' }] };
  const values = { rows: [{ year: 0, b: 0 }, { year: 5, b: 50 }, { year: 10, b: 100 }], be: 2.5, far: 11 };
  const m = chartModel(chart, values, fmtIn('en'), 'en');
  // y 0..100 by 25; x 0..10: (5, 50) is the middle of the 1000 x 1000 box.
  assert.deepEqual(m.yTicks.map((t) => t.text), ['€0', '€25', '€50', '€75', '€100']);
  assert.equal(m.lines[0].d, 'M0 1000L500 500L1000 0');
  assert.equal(m.lines[0].dots, 'M0 1000h0M500 500h0M1000 0h0');
  assert.equal(m.lines[0].color, CHART_COLORS[0]);
  assert.equal(m.lines[0].area, '');
  // The mark at x = 2.5 is a quarter of the way; the one at 11 is outside the data, so left out.
  assert.deepEqual(m.marks.map((k) => [k.d, k.left, k.side, k.text]), [['M250 0V1000', 25, 'right', 'Break even: 2.5']]);
  assert.deepEqual(m.xTicks.map((t) => t.text), ['0', '2', '4', '6', '8', '10']);
  // One series: no legend (the caption names it).
  assert.equal(m.legend.length, 1);
  assert.equal(m.aria, 'Balance: €0.00 (Year 0), €100.00 (Year 10). Break even: 2.5.');
  // Deterministic: the server and the browser get the same model.
  assert.deepEqual(chartModel(chart, values, fmtIn('en'), 'en'), m);
});

test('chart: a step chart holds each value over the interval that ends at its x', () => {
  const chart = { label: 'Payment', path: 'rows', kind: 'step', x: { path: 'year', label: 'Year', format: 'int' }, y: { zero: false }, series: [{ path: 'p', label: 'Payment', format: 'money' }, { path: 'w', label: 'Worst case', format: 'money' }] };
  const values = { rows: [{ year: 1, p: 100, w: 100 }, { year: 2, p: 150, w: 200 }, { year: 3, p: 150, w: 200 }, { year: 4, p: 150, w: 200 }] };
  const m = chartModel(chart, values, fmtIn('en'), 'en');
  // x runs from 0 (one interval before year 1) to 4: 250 units a year; y 100..200 by 25.
  assert.deepEqual(m.yTicks.map((t) => t.v), [100, 125, 150, 175, 200]);
  assert.equal(m.lines[0].d, 'M0 1000L250 1000L250 500L500 500L500 500L750 500L750 500L1000 500');
  assert.equal(m.lines[0].dots, '');
  assert.equal(m.lines[1].dash, '7 4');
  assert.equal(m.legend.length, 2);
});

test('chart: an area chart washes the first series down to zero; a missing value breaks a line', () => {
  const chart = { label: 'Growth', path: 'rows', kind: 'area', x: { path: 't', label: 'Year', format: 'int' }, series: [{ path: 'v', label: 'Value', format: 'money' }, { path: 'c', label: 'Paid in', format: 'money' }], y: { zero: false } };
  const values = { rows: [{ t: 0, v: 50, c: 50 }, { t: 1, v: 100, c: null }, { t: 2, v: 100, c: 100 }] };
  const m = chartModel(chart, values, fmtIn('en'), 'en');
  // Zero stays on an area chart's axis even when the tool asks otherwise: 0..100 by 25.
  assert.equal(m.yTicks[0].v, 0);
  assert.equal(m.lines[0].area, 'M0 1000L0 500L500 0L1000 0L1000 1000Z');
  assert.equal(m.lines[1].area, '');
  assert.equal(m.lines[1].d, 'M0 500M1000 0');
  // The text alternative skips the missing value.
  assert.match(m.aria, /Paid in: €50\.00 \(Year 0\), €100\.00 \(Year 2\)/);
});

test('chart: a scatter shows points and a fitted line from two end points, without zero by default', () => {
  const chart = { label: 'Points', path: 'pts', kind: 'scatter', x: { path: 'x', label: 'Hours', format: 'num1' }, series: [{ path: 'y', label: 'Score', format: 'num1' }], fit: { path: 'fit', label: 'Fitted line' }, marks: [{ path: 'mean', label: 'Mean', format: 'num1', axis: 'y' }] };
  const values = { pts: [{ x: 1, y: 52 }, { x: 4, y: 66 }, { x: 8, y: 85 }], fit: [[1, 51], [8, 84]], mean: 67.2 };
  const m = chartModel(chart, values, fmtIn('en'), 'en');
  // y 51..85 without zero: 50 to 90 by 10.
  assert.deepEqual(m.yTicks.map((t) => t.v), [50, 60, 70, 80, 90]);
  assert.equal(m.lines[0].d, '');
  // x 1..8 is 7 wide: x = 4 is at 3/7 of 1000 = 428.6; y = 66 is 16/40 up from 50, so 600 from the top.
  assert.equal(m.lines[0].dots, 'M0 950h0M428.6 600h0M1000 125h0');
  assert.equal(m.fit.d, 'M0 975L1000 150');
  // The mean line: 67.2 is 17.2/40 up, so 43% from the top; its name goes at the
  // end where the points are farther from it (52 at the start, 85 at the end).
  assert.deepEqual([m.marks[0].d, m.marks[0].top, m.marks[0].side], ['M0 570H1000', 57, 'end']);
  assert.deepEqual(m.legend.map((l) => l.label), ['Score', 'Fitted line']);
  // The same chart with zero asked for.
  const z = chartModel({ ...chart, y: { zero: true } }, values, fmtIn('en'), 'en');
  assert.equal(z.yTicks[0].v, 0);
});

test('chart: a starting row, up to three series, and nothing to draw', () => {
  const chart = { label: 'Balance', path: 'rows', start: 'start', kind: 'line', x: { path: 'year', label: 'Year' }, series: [1, 2, 3, 4].map((k) => ({ path: 's' + k, label: 'S' + k, format: 'num2' })) };
  const values = { start: { year: 0, s1: 10, s2: 10, s3: 10, s4: 10 }, rows: [{ year: 1, s1: 5, s2: 6, s3: 7, s4: 8 }] };
  const m = chartModel(chart, values, fmtIn('en'), 'en');
  assert.equal(m.lines.length, 3, 'a fourth series is not drawn');
  assert.ok(m.lines[0].d.startsWith('M0 0'), 'the starting row is drawn first');
  assert.equal(chartModel(chart, { rows: [] }, fmtIn('en'), 'en'), null);
  assert.equal(chartModel(chart, { rows: [{ year: 1, s1: null }, { year: 2, s1: null }] }, fmtIn('en'), 'en'), null);
  // A series with no value at all is left out with its legend entry.
  const two = chartModel({ ...chart, start: undefined }, { rows: [{ year: 1, s1: 1, s2: null }, { year: 2, s1: 2, s2: null }] }, fmtIn('en'), 'en');
  assert.deepEqual(two.legend.map((l) => l.label), ['S1']);
});

test('chart: the text alternative follows the page language', () => {
  const chart = { label: 'x', path: 'rows', kind: 'line', x: { path: 'year', label: '年', format: 'int' }, series: [{ path: 'b', label: '残高', format: 'money' }], marks: [{ path: 'be', label: '損益分岐', format: 'num1' }] };
  const values = { rows: [{ year: 1, b: 1000000 }, { year: 2, b: 500000 }], be: 1.5 };
  const ja = chartModel(chart, values, fmtIn('ja', 'JPY'), 'ja');
  assert.equal(ja.aria, '残高：￥1,000,000（年 1）、￥500,000（年 2）。損益分岐：1.5。');
  // 0 to 1,000,000 by 250,000, written in man (10,000).
  assert.deepEqual(ja.yTicks.map((t) => t.text), ['￥0', '￥25万', '￥50万', '￥75万', '￥100万']);
  const fr = chartModel({ ...chart, x: { ...chart.x, label: 'Année' }, series: [{ ...chart.series[0], label: 'Solde' }], marks: [{ ...chart.marks[0], label: 'Équilibre' }] }, values, fmtIn('fr'), 'fr');
  assert.match(fr.aria, /^Solde\u202f: 1\u202f000\u202f000,00\u00a0€ \(Année 1\)/);
  assert.match(fr.aria, /Équilibre\u202f: 1,5\.$/);
});

test('chart: axis ticks are written short in every language, exact to the value', () => {
  assert.equal(formatValue('moneyCompact', 250000, { currency: 'EUR' }), '€250k');
  assert.equal(formatValue('moneyCompact', 1250000, { currency: 'EUR' }), '€1.25m');
  assert.equal(formatValue('moneyCompact', -10000, { currency: 'EUR' }), '-€10k');
  assert.equal(formatValue('moneyCompact', 0, { currency: 'EUR' }), '€0');
  assert.equal(formatValue('numCompact', 2500), '2.5k');
  assert.equal(formatValue('moneyCompact', 250000, { currency: 'EUR', locale: 'de' }), '250.000\u00a0€');
  assert.equal(formatValue('moneyCompact', 1250000, { currency: 'EUR', locale: 'de' }), '1,25\u00a0Mio.\u00a0€');
  assert.equal(formatValue('moneyCompact', 250000, { currency: 'JPY', locale: 'ja' }), '￥25万');
  assert.equal(formatValue('moneyCompact', 250000, { currency: 'PLN', locale: 'pl' }), '250\u00a0tys.\u00a0zł');
  assert.equal(formatValue('numCompact', 0.25, { locale: 'de' }), '0,25');
  assert.ok(LOCALIZED_FORMATS.includes('moneyCompact') && LOCALIZED_FORMATS.includes('numCompact'));
});

test('chart: plain SVG with no randomness, no window and no chart library', () => {
  const code = read('lib/tools-engine/chart.js').replace(/\/\/.*$/gm, '');
  for (const bad of [/Math\.random/, /\bwindow\b/, /\bdocument\b/, /\bDate\b/, /\bimport\(/, /performance\./]) assert.ok(!bad.test(code), `chart.js uses ${bad}`);
  const tool = read('components/toolkit/engine/EngineTool.jsx');
  // A figure with its caption: the chart's label, or the caption the result names.
  assert.match(tool, /<figure className="tk-engine-chart">\s*<figcaption>\{m\.label \?\? chart\.label\}<\/figcaption>/);
  assert.match(tool, /role="img" aria-label=\{m\.aria\}/);
  // The colours are the ones app/toolkit.css already uses.
  const css = read('app/toolkit.css');
  for (const c of CHART_COLORS) assert.ok(css.toLowerCase().includes(c), `${c} is not a toolkit colour`);
  const pkg = JSON.parse(read('package.json'));
  for (const dep of Object.keys({ ...pkg.dependencies, ...pkg.devDependencies })) assert.ok(!/chart|d3|plot|vega|victory/i.test(dep), `chart library ${dep}`);
});

test('chart: a localized page translates the caption, axis, series and marks, or takes the table column', () => {
  const tool = { slug: 'chart-l10n-probe', name: 'x', inputs: [], examples: [], output: {
    headline: { path: 'a', format: 'money', label: 'A' },
    table: { path: 'rows', columns: [{ path: 'year', label: 'Year' }, { path: 'balance', label: 'Balance', format: 'money' }] },
    chart: { label: 'Balance by year', path: 'rows', kind: 'line', x: { path: 'year', label: 'Year' }, series: [{ path: 'balance', label: 'Balance', format: 'money' }, { path: 'other', label: 'Other plan', format: 'money' }], marks: [{ path: 'be', label: 'Break even' }] },
  } };
  const packs = LOCALE_PACKS.fr.tools;
  packs[tool.slug] = { slug: 'x', name: 'x', out: { a: 'A' }, cols: { year: 'Année', balance: 'Capital restant dû' }, chart: { label: 'Capital restant dû par année', series: { other: 'Autre plan' }, marks: { be: 'Équilibre : atteint' } } };
  try {
    const c = localizeTool(tool, 'fr').output.chart;
    assert.equal(c.label, 'Capital restant dû par année');
    assert.equal(c.x.label, 'Année');
    assert.deepEqual(c.series.map((s) => s.label), ['Capital restant dû', 'Autre plan']);
    // French typography: a narrow no-break space before a colon.
    assert.equal(c.marks[0].label, 'Équilibre\u202f: atteint');
    assert.equal(c.kind, 'line');
  } finally {
    delete packs[tool.slug];
  }
});

// Server render of a tool with a chart, twice (the server page, then the
// browser's first render from the same result): the same HTML, with the figure,
// its caption and the text alternative. Runs when the dev dependencies are installed.
let renderTool = null;
try {
  const req = createRequire(ROOT + 'package.json');
  const esbuild = req('esbuild');
  const out = esbuild.buildSync({
    stdin: { contents: "export { default as EngineTool } from './components/toolkit/engine/EngineTool.jsx';", resolveDir: ROOT, loader: 'jsx' },
    bundle: true, platform: 'node', format: 'cjs', jsx: 'automatic', packages: 'external', loader: { '.jsx': 'jsx', '.js': 'jsx' }, write: false, logLevel: 'silent',
  });
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', out.outputFiles[0].text)(mod, mod.exports, req);
  const { renderToString } = req('react-dom/server');
  const { createElement } = req('react');
  renderTool = (props) => renderToString(createElement(mod.exports.EngineTool, props));
} catch (err) {
  renderTool = null;
  console.log('# EngineTool render check skipped (dev dependencies not installed): ' + err.message);
}

test('chart: the server renders the chart from the default result, the same each time', { skip: !renderTool && 'dev dependencies not installed' }, async () => {
  const { ENGINE_TOOLS } = await import('../lib/tools-engine/tools.js');
  const { resultFor } = await import('../lib/tools-engine/run-core.js');
  const { engineFunction } = await import('../lib/tools-engine/engines/index.js');
  const { staticState } = await import('../lib/tools-engine/form-state.js');
  const base = ENGINE_TOOLS.find((t) => t.slug === 'sip-calculator');
  const def = JSON.parse(JSON.stringify({ ...base, output: { ...base.output, chart: { label: 'Value by year', path: 'rows', kind: 'area', x: { path: 'year', label: 'Year', format: 'int' }, series: [{ path: 'value', label: 'Value', format: 'money' }, { path: 'invested', label: 'Invested', format: 'money' }] } } }));
  const initial = JSON.parse(JSON.stringify(resultFor(engineFunction(def.engineId, def.fn), def, staticState(def), null)));
  const a = renderTool({ slug: def.slug, def, initial });
  const b = renderTool({ slug: def.slug, def, initial });
  assert.equal(a, b);
  assert.match(a, /<figure class="tk-engine-chart"><figcaption>Value by year<\/figcaption>/);
  assert.match(a, /<svg viewBox="0 0 1000 1000" preserveAspectRatio="none" role="img" aria-label="Value: €[\d,.]+ \(Year 1\), €208,962\.13 \(Year 15\)\. Invested: €[\d,.]+ \(Year 1\), €90,000\.00 \(Year 15\)\."/);
  assert.match(a, /class="tk-legend tk-engine-chart-legend"/);
});

// ---- The money tools -------------------------------------------------------------

const { ENGINE_TOOLS } = await import('../lib/tools-engine/tools.js');
const { runTool, resolveDefaults } = await import('../lib/tools-engine/run.js');
const toolOf = (slug) => ENGINE_TOOLS.find((t) => t.slug === slug);
const run = (slug, over = {}) => {
  const t = toolOf(slug);
  const r = runTool(t, { ...resolveDefaults(t, { today: '2026-12-27', localZone: 'UTC' }), ...over });
  assert.ok(r.ok, `${slug} ${JSON.stringify(over)}: ${r.errorCode} ${r.field}`);
  return r.values;
};
const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what}: ${a} vs ${b}`);
const sum = (rows, k) => rows.reduce((s, r) => s + r[k], 0);
// The headline and every stat of a tool's output, as the page shows them.
const shown = (slug, values) => {
  const o = toolOf(slug).output;
  return [o.headline, ...(o.stats || [])].map((s) => JSON.stringify(values[s.path] ?? null));
};
// A balance after k level payments A at monthly rate r (the closed form).
const balanceAfter = (L, r, A, k) => L * (1 + r) ** k - (A * ((1 + r) ** k - 1)) / r;

test('mortgage calculator: yearly repayment table, balance chart and an extra monthly payment', () => {
  const L = 240000; const r = 0.04 / 12; const n = 300;
  const P = (L * r) / (1 - (1 + r) ** -n);
  const v = run('mortgage-calculator');
  // The headline and stats are unchanged.
  assert.deepEqual(shown('mortgage-calculator', v).slice(0, 7), ['1266.81', '1266.81', '240000', '140042.53', '380042.53', '80', '2.33']);
  assert.equal(v.extraInterest, null); assert.equal(v.interestSaved, null); assert.equal(v.timeSaved, null);
  // 25 yearly rows: the principal adds up to the loan, the interest to the total, the balance ends at 0.
  assert.equal(v.yearly.length, 25);
  near(sum(v.yearly, 'principal'), L, 0.05, 'principal repaid');
  near(sum(v.yearly, 'interest'), 140042.53, 0.05, 'interest');
  assert.equal(v.yearly[24].balance, 0);
  // Year 1 by the closed form: B12 = L(1 + r)^12 - P((1 + r)^12 - 1) / r.
  const b12 = balanceAfter(L, r, P, 12);
  near(v.yearly[0].balance, b12, 0.006, 'balance after a year');
  near(v.yearly[0].interest, 12 * P - (L - b12), 0.006, 'interest in year 1');
  // The chart starts at the loan in year 0 and has no second line without an extra payment.
  assert.deepEqual(v.balances[0], { year: 0, balance: L, baseBalance: null });
  assert.equal(v.balances.length, 26);
  assert.ok(v.balances.every((b) => b.baseBalance === null));

  // Equal capital: 800 a month, so 9,600 of principal a year; year 1 interest is
  // r x (240,000 + 239,200 + ... + 231,200) = r x (12 x 240,000 - 800 x 66) = 9,424.
  const d = run('mortgage-calculator', { schedule: 'decreasing' });
  assert.deepEqual(shown('mortgage-calculator', d).slice(0, 7), ['1600', '802.67', '240000', '120400', '360400', '80', '4']);
  assert.ok(d.yearly.every((y) => Math.abs(y.principal - 9600) < 0.01));
  near(d.yearly[0].interest, 9424, 0.005, 'equal capital, year 1 interest');
  near(sum(d.yearly, 'interest'), 120400, 0.05, 'equal capital, total interest');

  // 200 extra a month on equal payments: A = P + 200 clears the loan after
  // ln(1 / (1 - Lr / A)) / ln(1 + r) = 236.9 months, so in 237 (5 years 3 months sooner).
  const A = P + 200;
  const months = Math.ceil(Math.log(1 / (1 - (L * r) / A)) / Math.log(1 + r));
  assert.equal(months, 237);
  const lastPay = balanceAfter(L, r, A, months - 1) * (1 + r);
  const interestWith = (months - 1) * A + lastPay - L;
  const e = run('mortgage-calculator', { extra: 200 });
  assert.deepEqual(shown('mortgage-calculator', e).slice(0, 7), shown('mortgage-calculator', v).slice(0, 7), 'the plan without the extra payment keeps its figures');
  near(e.extraInterest, interestWith, 0.006, 'interest with the extra payment');
  near(e.interestSaved, 140042.53 - e.extraInterest, 0.0001, 'interest saved');
  assert.deepEqual(e.timeSaved, [5, 3, 0]);
  assert.equal(e.yearly.length, 20);
  near(sum(e.yearly, 'principal'), L, 0.05, 'principal with the extra payment');
  // The chart compares both balances; the line with the extra payment ends at 0 in year 20.
  assert.deepEqual(e.balances[0], { year: 0, balance: L, baseBalance: L });
  assert.equal(e.balances[20].balance, 0);
  assert.equal(e.balances[21].balance, null);
  assert.equal(e.balances[25].baseBalance, 0);
  near(e.balances[1].balance, balanceAfter(L, r, A, 12), 0.006, 'balance after a year with the extra payment');

  // 200 extra on equal capital: 1,000 of principal a month, 240 months, and the
  // interest is L x r x (240 + 1) / 2 = 96,400: 24,000 less, 5 years sooner.
  const de = run('mortgage-calculator', { schedule: 'decreasing', extra: 200 });
  near(de.extraInterest, 96400, 0.005, 'equal capital with extra');
  near(de.interestSaved, 24000, 0.005, 'equal capital saving');
  assert.deepEqual(de.timeSaved, [5, 0, 0]);
});

test('auto loan calculator: balance and interest paid at the end of each year of the chosen term', () => {
  const v = run('auto-loan-calculator');
  assert.deepEqual(shown('auto-loan-calculator', v), ['585.03', '29900', '2100', '5201.67', '3000', '38101.67', '43101.67']);
  // 29,900 at 6.5% over 60 months: B_k by the closed form and the interest paid
  // so far = k payments minus the principal repaid (L - B_k).
  const L = 29900; const r = 0.065 / 12; const P = (L * r) / (1 - (1 + r) ** -60);
  assert.equal(v.yearly.length, 6);
  assert.deepEqual(v.yearly[0], { year: 0, balance: L, interestPaid: 0 });
  for (const k of [1, 2, 3, 4]) {
    const b = balanceAfter(L, r, P, 12 * k);
    near(v.yearly[k].balance, b, 0.006, `balance after ${k} years`);
    near(v.yearly[k].interestPaid, 12 * k * P - (L - b), 0.006, `interest after ${k} years`);
  }
  assert.equal(v.yearly[5].balance, 0);
  near(v.yearly[5].interestPaid, v.totalInterest, 0.006, 'interest over the term');
  // 72 months: 7 points, the last one at year 6.
  const w = run('auto-loan-calculator', { months: '72' });
  assert.equal(w.yearly.length, 7);
  near(w.yearly[6].interestPaid, 6288.42, 0.006, 'interest over 72 months');
});

test('biweekly mortgage calculator: both plans year by year, in a table and a balance chart', () => {
  const v = run('biweekly-mortgage-calculator');
  assert.deepEqual(shown('biweekly-mortgage-calculator', v), ['88121.79', '1896.2', '948.1', '382633.47', '294511.68', '628', '24.2', '5.8', '1896.2']);
  // 300,000 at 6.5%: the monthly plan pays P = L r / (1 - (1 + r)^-360) with r = 6.5% / 12;
  // the biweekly plan pays P / 2 every two weeks at 6.5% / 26. Balances by the closed form.
  const L = 300000; const rm = 0.065 / 12; const rb = 0.065 / 26;
  const P = (L * rm) / (1 - (1 + rm) ** -360);
  assert.equal(v.yearly.length, 30);
  assert.deepEqual(v.start, { year: 0, monthlyBalance: L, biweeklyBalance: L });
  for (const y of [1, 10, 20]) {
    near(v.yearly[y - 1].monthlyBalance, balanceAfter(L, rm, P, 12 * y), 0.006, `monthly balance, year ${y}`);
    near(v.yearly[y - 1].biweeklyBalance, balanceAfter(L, rb, P / 2, 26 * y), 0.006, `biweekly balance, year ${y}`);
  }
  // Year 1 interest = payments minus principal repaid.
  near(v.yearly[0].monthlyInterest, 12 * P - (L - balanceAfter(L, rm, P, 12)), 0.006, 'monthly interest, year 1');
  near(v.yearly[0].biweeklyInterest, 13 * P - (L - balanceAfter(L, rb, P / 2, 26)), 0.006, 'biweekly interest, year 1');
  // The biweekly plan is repaid in year 25 (628 payments / 26 = 24.15 years); the monthly one in year 30.
  assert.ok(v.yearly[24].biweeklyBalance === 0 && v.yearly[23].biweeklyBalance > 0);
  assert.equal(v.yearly[29].monthlyBalance, 0);
  near(sum(v.yearly, 'monthlyInterest'), v.interestMonthly, 0.05, 'monthly interest adds up');
  near(sum(v.yearly, 'biweeklyInterest'), v.interestBiweekly, 0.05, 'biweekly interest adds up');
});

test('home equity loan calculator: balance and interest paid by year, also for a term in part years', () => {
  const v = run('home-equity-loan-calculator');
  assert.deepEqual(shown('home-equity-loan-calculator', v), ['100000', 'null', '100000', '984.74', '77253.12', '177253.12', '180000', '45', '80']);
  // 100,000 at 8.5% over 15 years: balances by the closed form.
  const L = 100000; const r = 0.085 / 12; const P = (L * r) / (1 - (1 + r) ** -180);
  assert.equal(v.yearly.length, 16);
  assert.deepEqual(v.yearly[0], { year: 0, balance: L, interestPaid: 0 });
  for (const k of [1, 5, 10, 14]) {
    near(v.yearly[k].balance, balanceAfter(L, r, P, 12 * k), 0.006, `balance after ${k} years`);
    near(v.yearly[k].interestPaid, 12 * k * P - (L - balanceAfter(L, r, P, 12 * k)), 0.006, `interest after ${k} years`);
  }
  near(v.yearly[15].interestPaid, 77253.12, 0.006, 'interest over the term');
  // 7.5 years: the last point is the 90th payment, at 7.5.
  const h = run('home-equity-loan-calculator', { years: 7.5 });
  assert.deepEqual(h.yearly.map((y) => y.year).slice(-2), [7, 7.5]);
  assert.equal(h.yearly[h.yearly.length - 1].balance, 0);
  // No equity under the limit: nothing to chart.
  assert.deepEqual(run('home-equity-loan-calculator', { homeValue: 300000, balance: 250000 }).yearly, []);
});

test('rent vs buy calculator: net cost of both for every year, the break-even year and its mark', () => {
  const v = run('rent-vs-buy-calculator');
  assert.deepEqual(shown('rent-vs-buy-calculator', v).slice(0, 5), ['"buy"', '64281.57', '102293.87', '1266.81', '139433.19']);
  // Year 1 by hand: buying = 60,000 deposit + 15,000 buying costs + 12 payments
  // + 3,000 upkeep - (300,000 x 1.02 x 0.97 - balance after 12 payments);
  // renting = 1,300 x 12 - 75,000 x 3% = 13,350.
  const L = 240000; const r = 0.04 / 12; const P = (L * r) / (1 - (1 + r) ** -300);
  near(v.rows[0].buyNet, 60000 + 15000 + 12 * P + 3000 - (300000 * 1.02 * 0.97 - balanceAfter(L, r, P, 12)), 0.006, 'buying, year 1');
  assert.equal(v.rows[0].rentNet, 13350);
  // Year 0: selling straight away costs the buying and selling costs, 15,000 + 9,000.
  assert.deepEqual(v.start, { year: 0, buyNet: 24000, rentNet: 0 });
  // The row of your stay (7 years) is the result above; one row per year of the 25 year term.
  assert.equal(v.rows.length, 25);
  assert.deepEqual([v.rows[6].buyNet, v.rows[6].rentNet], [v.buyNet, v.rentNet]);
  // Renting is cheaper up to year 3 (43,151.30 against 41,263.52), buying from year 4.
  assert.ok(v.rows[2].buyNet > v.rows[2].rentNet && v.rows[3].buyNet <= v.rows[3].rentNet);
  assert.equal(v.breakEvenYear, 4);
  assert.equal(v.breakEvenNote, null);
  assert.equal(v.horizon, 7);
  // A rent so low that buying never catches up within the term.
  const never = run('rent-vs-buy-calculator', { rent: 100 });
  assert.equal(never.breakEvenYear, null);
  assert.equal(never.breakEvenNote, 'never');
});

test('mortgage payoff calculator: a chart of both balances from today', () => {
  const v = run('mortgage-payoff-calculator');
  assert.deepEqual(shown('mortgage-payoff-calculator', v).slice(0, 1), ['[17,6,0]']);
  assert.deepEqual(v.first, { year: 0, base: 250000, extra: 250000 });
  // With a lump sum, the plan with the extra starts lower.
  assert.deepEqual(run('mortgage-payoff-calculator', { extra: 0, lump: 10000, targetYears: 15 }).first, { year: 0, base: 250000, extra: 240000 });
  // The chart draws today's balance, then the table's rows: 22 years for the regular payment.
  const m = chartModel(toolOf('mortgage-payoff-calculator').output.chart, v, fmtIn('en'), 'en');
  assert.equal(v.rows.length, 22);
  assert.equal(m.aria, 'Balance, with the extra: €250,000.00 (Year 0), €0.00 (Year 22). Balance, regular payment only: €250,000.00 (Year 0), €0.00 (Year 22).');
  // Year 1 balance with 2,000 a month at 6.5%, by the closed form.
  near(v.rows[0].extra, balanceAfter(250000, 0.065 / 12, 2000, 12), 0.006, 'balance with the extra after a year');
});

test('HELOC calculator: a step chart of the payment over the draw and repayment periods', () => {
  const v = run('heloc-calculator');
  assert.deepEqual(shown('heloc-calculator', v).slice(0, 5), ['354.17', '"interestOnly"', '433.91', '79.74', '22.52']);
  // 50,000 at 8.5%: interest only = 50,000 x 0.085 / 12; then 20 years of
  // P = L r / (1 - (1 + r)^-240).
  const io = (50000 * 0.085) / 12; const r = 0.085 / 12; const P = (50000 * r) / (1 - (1 + r) ** -240);
  assert.equal(v.timeline.length, 30);
  near(v.timeline[0].payment, io, 0.006, 'year 1');
  near(v.timeline[9].payment, io, 0.006, 'year 10, the last of the draw period');
  near(v.timeline[10].payment, P, 0.006, 'year 11, repayment');
  assert.equal(v.drawEnds, 10);
  // A draw period ending inside a year gets its own point, so the step falls at 2.5.
  const h = run('heloc-calculator', { drawYears: 2.5, repayYears: 3 });
  assert.deepEqual(h.timeline.map((p) => p.year), [1, 2, 2.5, 3, 4, 5, 5.5]);
  assert.equal(h.timeline[2].payment, h.timeline[0].payment);
  assert.ok(h.timeline[3].payment > h.timeline[2].payment);
  // No draw period: repayment from the first month, no mark.
  const n = run('heloc-calculator', { drawYears: 0 });
  assert.equal(n.drawEnds, null);
  assert.ok(n.timeline.every((p) => p.payment === n.repayPayment));
  const m = chartModel(toolOf('heloc-calculator').output.chart, v, fmtIn('en'), 'en');
  assert.equal(m.marks.length, 1);
  assert.equal(m.aria, 'Monthly payment: €354.17 (Year 1), €433.91 (Year 30). Repayment starts: 10.');
});

test('chart: an x mark name moves to the bottom when the data fills the top; names stack only when they overlap', () => {
  const chart = (kind, marks) => ({ label: 'P', path: 'rows', kind, x: { path: 'x', label: 'Year', format: 'int' }, series: [{ path: 'a', label: 'A', format: 'money' }], marks });
  const fmt = fmtIn('en');
  // A payment that steps up near the top of the axis just after the mark.
  const high = Array.from({ length: 30 }, (_, i) => ({ x: i + 1, a: i < 10 ? 350 : 480 }));
  const m1 = chartModel(chart('step', [{ path: 'm', label: 'Change' }]), { rows: high, m: 10 }, fmt, 'en');
  assert.deepEqual([m1.marks[0].v, m1.marks[0].row, m1.marks[0].side], ['bottom', 0, 'right']);
  // A rising line leaves the top free on the left: two names close together stack.
  const rising = Array.from({ length: 31 }, (_, i) => ({ x: i, a: (100 * i) / 30 }));
  const two = [{ path: 'm', label: 'One' }, { path: 'n', label: 'Two' }];
  const m2 = chartModel(chart('line', two), { rows: rising, m: 3, n: 5 }, fmt, 'en');
  assert.deepEqual(m2.marks.map((k) => [k.v, k.row]), [['top', 0], ['top', 1]]);
  // Far apart, they share the top row.
  const m3 = chartModel(chart('line', two), { rows: rising, m: 3, n: 15 }, fmt, 'en');
  assert.deepEqual(m3.marks.map((k) => [k.v, k.row, k.side]), [['top', 0, 'right'], ['top', 0, 'right']]);
  // A name too long for the room right of its line is written to the left.
  const long = chartModel(chart('line', [{ path: 'm', label: 'Original maturity' }]), { rows: rising, m: 22 }, fmt, 'en');
  assert.equal(long.marks[0].side, 'left');
  const short = chartModel(chart('line', [{ path: 'm', label: 'End' }]), { rows: rising, m: 20 }, fmt, 'en');
  assert.equal(short.marks[0].side, 'right');
  // A name that fits on neither side is written across its line, against the
  // edge of the plot on the side with more room, never past it.
  const sides = (m) => chartModel(chart('line', [{ path: 'm', label: 'Original maturity' }]), { rows: rising, m }, fmt, 'en').marks[0].side;
  assert.deepEqual([sides(18), sides(12)], ['start', 'end']);
});

test('ARM mortgage calculator: a step chart of the payment at your index and in the worst case', () => {
  const v = run('arm-mortgage-calculator');
  assert.equal(v.headline.toFixed(2), '2398.20');
  assert.equal(v.firstReset.toFixed(2), '2571.69');
  assert.equal(v.worstPayment.toFixed(2), '3623.77');
  // 400,000 over 30 years at 6%: P0 = L r / (1 - (1 + r)^-360); after 5 years the rest
  // is repaid over 300 months at 6.75% (index 4 + margin 2.75, within the 2 point cap).
  const r0 = 0.06 / 12; const P0 = (400000 * r0) / (1 - (1 + r0) ** -360);
  const B5 = balanceAfter(400000, r0, P0, 60); const r6 = 0.0675 / 12;
  const P6 = (B5 * r6) / (1 - (1 + r6) ** -300);
  near(v.rows[4].payment, P0, 0.006, 'year 5, still fixed');
  near(v.rows[5].payment, P6, 0.006, 'year 6, after the first reset');
  // The worst case steps 8%, 10%, then 11% (the 6% start + the 5 point lifetime cap).
  assert.deepEqual(v.rows.slice(4, 9).map((r) => r.worstRate), [6, 8, 10, 11, 11]);
  assert.equal(v.resetYear, 5);
  const m = chartModel(toolOf('arm-mortgage-calculator').output.chart, v, fmtIn('en'), 'en');
  assert.equal(m.lines.length, 2);
  // Flat over each year, then a vertical step at the end of year 5 (x = 5 / 30 of the width).
  const jump = m.lines[0].d.match(/L166\.7 ([\d.]+)L166\.7 ([\d.]+)/);
  assert.ok(m.lines[0].d.startsWith('M0 ') && jump && Number(jump[2]) < Number(jump[1]));
  assert.equal(m.aria, 'Payment at your index: €2,398.20 (Year 1), €2,571.69 (Year 30). Worst case payment: €2,398.20 (Year 1), €3,623.77 (Year 30). First adjustment: 5.');
});

test('chart: negative compact ticks take a plain hyphen in every language', async () => {
  const { compactText } = await import('../lib/tools-engine/zero.js');
  for (const intl of ['en-GB', 'de-DE', 'pt-BR', 'sv-SE', 'fi-FI', 'nb-NO']) {
    const t = compactText(intl, -6000, { style: 'currency', currency: 'EUR' });
    assert.ok(t.startsWith('-') && !/\u2212/.test(t), `${intl}: ${t}`);
  }
  assert.equal(compactText('en-GB', -2500), '-2.5k');
  assert.equal(compactText('en-GB', -0), '0');
});

test('mortgage points calculator: net gain chart from minus the cost of the points, crossing zero at break even', () => {
  const v = run('mortgage-points-calculator');
  assert.equal(v.headline, 61);
  assert.equal(v.net.toFixed(2), '9073.18');
  // 300,000 over 30 years: 7% without points, 6.5% with 2 points (6,000).
  const L = 300000; const r0 = 0.07 / 12; const r1 = 0.065 / 12;
  const P0 = (L * r0) / (1 - (1 + r0) ** -360); const P1 = (L * r1) / (1 - (1 + r1) ** -360);
  assert.deepEqual(v.first, { year: 0, simple: -6000, net: -6000 });
  near(v.rows[4].simple, (P0 - P1) * 60 - 6000, 0.006, 'payment savings minus points after 5 years');
  near(v.rows[4].net, P0 * 60 + balanceAfter(L, r0, P0, 60) - (P1 * 60 + balanceAfter(L, r1, P1, 60) + 6000), 0.006, 'net gain after 5 years');
  // The payment savings alone pass zero between years 5 and 6 (month 61); the net gain,
  // helped by the lower balance, already turns positive in year 4.
  assert.ok(v.rows[4].simple < 0 && v.rows[5].simple > 0);
  assert.ok(v.rows[2].net < 0 && v.rows[3].net > 0);
  assert.equal(v.kept, 10);
  const m = chartModel(toolOf('mortgage-points-calculator').output.chart, v, fmtIn('en'), 'en');
  assert.ok(m.yTicks.some((t) => t.zero), 'a stronger zero line');
  assert.equal(m.yTicks[0].text.startsWith('-€'), true);
  assert.equal(m.aria, 'Net gain with the lower balance: -€6,000.00 (Year 0), +€29,893.23 (Year 30). Payment savings minus points: -€6,000.00 (Year 0), +€29,893.23 (Year 30). Break even: 5.08. Years kept: 10.');
});

test('exponential growth calculator: solve for the rate or the periods from a final value; curve chart with the doubling time', async () => {
  const { outputFor } = await import('../lib/tools-engine/run-core.js');
  const slug = 'exponential-growth-calculator';
  const tool = toolOf(slug);
  const v = run(slug);
  // Today's answer is unchanged.
  assert.deepEqual([v.value.n, v.doubling, v.halving, v.rows.length, v.solvedRate, v.solvedT], [1628.89462678, 14.2067, null, 11, null, null]);
  // The rate that doubles 1,000 in 10 periods: 2^(1/10) - 1 = 7.1773%, or ln 2 / 10 = 6.9315% continuously.
  const rate = run(slug, { solve: 'rate', x1: 2000 });
  near(rate.solvedRate, (2 ** 0.1 - 1) * 100, 0.00006, 'rate');
  near(run(slug, { solve: 'rate', x1: 2000, model: 'continuous' }).solvedRate, (Math.LN2 / 10) * 100, 0.00006, 'continuous rate');
  assert.equal(rate.value.n, 2000);
  assert.equal(rate.doubling, 10);
  // 1,000 down to 500 in 3 periods: 0.5^(1/3) - 1 = -20.63%, with a half time of 3.
  const down = run(slug, { solve: 'rate', x1: 500, t: 3 });
  near(down.solvedRate, (0.5 ** (1 / 3) - 1) * 100, 0.00006, 'decay rate');
  assert.equal(down.halving, 3);
  // The periods to reach 2,000 at 5%: ln 2 / ln 1.05 = 14.2067, or ln 2 / 0.05 = 13.8629.
  near(run(slug, { solve: 't', x1: 2000 }).solvedT, Math.LN2 / Math.log(1.05), 0.00006, 'periods');
  near(run(slug, { solve: 't', x1: 2000, model: 'continuous' }).solvedT, Math.LN2 / 0.05, 0.00006, 'continuous periods');
  assert.equal(run(slug, { solve: 't', x1: 1000 }).solvedT, 0);
  // Out of reach: growth to a smaller value, decay to a larger one, no growth at all, t = 0.
  const fails = (over) => runTool(tool, { ...resolveDefaults(tool, {}), ...over });
  assert.deepEqual([fails({ solve: 't', x1: 500 }).errorCode, fails({ solve: 't', x1: 500 }).field], ['below_min', 'x1']);
  assert.equal(fails({ solve: 't', x1: 3000, rate: -20 }).errorCode, 'above_max');
  assert.equal(fails({ solve: 't', x1: 3000, rate: 0 }).errorCode, 'above_max');
  assert.deepEqual([fails({ solve: 'rate', t: 0 }).errorCode, fails({ solve: 'rate', t: 0 }).field], ['below_min', 't']);
  // The answer leads: the rate or the periods become the headline.
  assert.equal(outputFor(tool.output, { solve: 'rate' }).headline.path, 'solvedRate');
  assert.equal(outputFor(tool.output, { solve: 't' }).headline.path, 'solvedT');
  assert.equal(outputFor(tool.output, { solve: 'value' }).headline.path, 'value');
  // A field hidden in a mode changes nothing there.
  const same = (a, b) => assert.equal(JSON.stringify(a), JSON.stringify(b));
  same(run(slug, { x1: 5000 }), v);
  same(run(slug, { solve: 'rate', x1: 2000, rate: 12 }), rate);
  same(run(slug, { solve: 't', x1: 2000, t: 3 }), run(slug, { solve: 't', x1: 2000 }));
  for (const f of ['rate', 't', 'x1']) assert.ok(tool.inputs.find((i) => i.name === f).showWhen.field === 'solve');
  // The curve runs on to the doubling time (14.21 periods, after t = 10), with both marked.
  assert.equal(v.curve.length, 41);
  near(v.curve[40].t, 14.2067, 0.0001, 'curve end');
  near(v.curve[40].value.n, 2000, 0.01, 'doubled at the end');
  assert.equal(v.tMark, 10);
  const m = chartModel(tool.output.chart, v, fmtIn('en'), 'en');
  assert.deepEqual(m.marks.map((k) => k.text), ['Doubling time: 14.21', 'After t periods: 10']);
  // 500 falling 20% for 6 periods: the half time (3.11) comes before t, so the curve ends at t.
  const decay = run(slug, { x0: 500, rate: -20, t: 6 });
  assert.equal(decay.curve[40].t, 6);
  assert.equal(decay.tMark, null);
  assert.deepEqual(chartModel(tool.output.chart, decay, fmtIn('en'), 'en').marks.map((k) => k.text), ['Half time: 3.11']);
  // A doubling time far beyond t (0.1% a period) is not drawn.
  const slow = run(slug, { rate: 0.1 });
  assert.equal(slow.curve[40].t, 10);
  assert.equal(chartModel(tool.output.chart, slow, fmtIn('en'), 'en').marks.length, 0);
});

test('chart: on a phone the thinned x ticks keep the round values', () => {
  const chart = { label: 'B', path: 'rows', kind: 'line', x: { path: 'x', label: 'Year', format: 'num1' }, series: [{ path: 'a', label: 'A', format: 'money' }] };
  const visible = (rows) => chartModel(chart, { rows }, fmtIn('en'), 'en').xTicks.filter((t) => !t.minor).map((t) => t.v);
  // 0 to 2.83 years by 0.5: 0, 1 and 2 stay; 0, 2, 4, 6, 8, 10: 0, 4 and 8; 1 to 6: 2, 4 and 6.
  assert.deepEqual(visible([{ x: 0, a: 5 }, { x: 1, a: 3 }, { x: 2, a: 1 }, { x: 2.83, a: 0 }]), [0, 1, 2]);
  assert.deepEqual(visible([{ x: 0, a: 1 }, { x: 10, a: 2 }]), [0, 4, 8]);
  assert.deepEqual(visible([1, 2, 3, 4, 5, 6].map((x) => ({ x, a: x }))), [2, 4, 6]);
  // Five ticks or fewer: all of them.
  assert.deepEqual(visible([{ x: 0, a: 1 }, { x: 30, a: 2 }]), [0, 10, 20, 30]);
});

test('credit card interest calculator: balance and interest drawdown chart', () => {
  const v = run('credit-card-interest-calculator');
  assert.deepEqual(shown('credit-card-interest-calculator', v), ['1773.28', '34', '6773.28', '92.48', '1.85']);
  // 5,000 at 22% APR, 200 a month: monthly rate (1 + 0.22 / 365)^(365 / 12) - 1.
  const r = (1 + 0.22 / 365) ** (365 / 12) - 1;
  assert.deepEqual(v.drawdown[0], { year: 0, balance: 5000, interestPaid: 0 });
  near(v.drawdown[1].balance, balanceAfter(5000, r, 200, 12), 0.006, 'balance after a year');
  near(v.drawdown[2].interestPaid, 24 * 200 - (5000 - balanceAfter(5000, r, 200, 24)), 0.006, 'interest after two years');
  // The last point is the 34th payment: 2.83 years, nothing left, all the interest paid.
  assert.deepEqual(v.drawdown[3], { year: 2.83, balance: 0, interestPaid: 1773.28 });
  assert.equal(v.drawdown.length, v.rows.length + 1);
});

test('retirement savings calculator: savings by age chart, every year from today', () => {
  const v = run('retirement-savings-calculator');
  assert.deepEqual(shown('retirement-savings-calculator', v), ['1026644.47', '465861.03', '32', '50000', '265362.18', '711282.29', '923.79']);
  assert.deepEqual(v.now, { age: 35, balance: 50000, real: 50000, contributed: 50000 });
  assert.equal(v.yearly.length, 32);
  // Year 1 by hand: 50,000 grows a year at 6% and 12 payments of 500 at the
  // monthly rate 1.06^(1/12) - 1, paid at the end of each month.
  const rm = 1.06 ** (1 / 12) - 1;
  near(v.yearly[0].balance, 50000 * 1.06 + (500 * ((1 + rm) ** 12 - 1)) / rm, 0.006, 'balance at 36');
  near(v.yearly[0].real, v.yearly[0].balance / 1.025, 0.011, "today's money at 36");
  // The every-five-years table rows are the same points.
  for (const r of v.rows) assert.deepEqual(v.yearly.find((y) => y.age === r.age), r);
  assert.equal(v.yearly[31].balance, v.nominal);
});

test('SIP calculator: value and amount invested chart, with the value before costs when there is a yearly cost', () => {
  const v = run('sip-calculator');
  assert.deepEqual(shown('sip-calculator', v).slice(0, 4), ['208962.13', '90000', '118962.13', '132.18']);
  // 500 a month at the start of each month, 10% / 12 a month: after a year
  // FV = 500 x ((1 + i)^12 - 1) / i x (1 + i).
  const i = 0.1 / 12;
  near(v.rows[0].value, (500 * ((1 + i) ** 12 - 1) / i) * (1 + i), 0.006, 'value after a year');
  assert.deepEqual(v.first, { year: 0, invested: 0, value: 0, gains: 0, beforeCost: null });
  assert.ok(v.rows.every((r) => !('beforeCost' in r)), 'no third line without a cost');
  const tool = toolOf('sip-calculator');
  assert.equal(chartModel(tool.output.chart, v, fmtIn('en'), 'en').legend.length, 2);
  // With a 1% cost, the value without it is the plan at the full 10%.
  const c = run('sip-calculator', { costPct: 1 });
  assert.deepEqual(c.rows.map((r) => r.beforeCost), v.rows.map((r) => r.value));
  near(c.rows[0].value, (500 * ((1 + 0.09 / 12) ** 12 - 1) / (0.09 / 12)) * (1 + 0.09 / 12), 0.006, 'value after a year at 9%');
  assert.equal(chartModel(tool.output.chart, c, fmtIn('en'), 'en').legend.length, 3);
});

test('SWP calculator: balance and total withdrawn chart, ending where the money runs out', () => {
  const v = run('swp-calculator');
  assert.deepEqual(shown('swp-calculator', v), ['0', '"runsOut"', '19', '6', '887671.27', '387671.27', '3854.01', 'null']);
  // 500,000, 4,000 taken at the start of each month, the rest growing at 7% / 12:
  // after k withdrawals B_k = (B_{k-1} - 4,000)(1 + i), so B_12 = 500,000 (1 + i)^12 - 4,000 (1 + i) ((1 + i)^12 - 1) / i.
  const i = 0.07 / 12; const g = (1 + i) ** 12;
  assert.deepEqual(v.drawdown[0], { year: 0, balance: 500000, withdrawn: 0 });
  near(v.drawdown[1].balance, 500000 * g - (4000 * (1 + i) * (g - 1)) / i, 0.006, 'balance after a year');
  assert.equal(v.drawdown[1].withdrawn, 48000);
  // Year 19, month 6: the 222nd withdrawal empties it, 18 years and 5 months in.
  const last = v.drawdown[v.drawdown.length - 1];
  assert.deepEqual([last.year, last.balance, last.withdrawn], [18.42, 0, 887671.27]);
  assert.equal(v.runsOutAt, 18.42);
  assert.equal(v.drawdown.length, 20);
  // A plan that lasts: no mark, the line runs to the last year.
  const ok = run('swp-calculator', { withdrawal: 3000 });
  assert.equal(ok.runsOutAt, null);
  assert.equal(ok.drawdown[ok.drawdown.length - 1].year, 20);
});

test('annuity calculator: balance and total paid out chart', () => {
  const v = run('annuity-calculator');
  assert.deepEqual(shown('annuity-calculator', v), ['2890.69', '300', 'null', '867207.28', '367207.28', '0.4074']);
  // 500,000 at 5% a year (i = 1.05^(1/12) - 1 a month), paid at the end of each month:
  // P = B i / (1 - (1 + i)^-300); after 12 payouts the balance is the closed form.
  const i = 1.05 ** (1 / 12) - 1; const P = (500000 * i) / (1 - (1 + i) ** -300);
  assert.deepEqual(v.drawdown[0], { year: 0, balance: 500000, paidSoFar: 0 });
  near(v.drawdown[1].balance, balanceAfter(500000, i, P, 12), 0.006, 'balance after a year');
  near(v.drawdown[1].paidSoFar, 12 * P, 0.006, 'paid after a year');
  assert.equal(v.drawdown.length, 26);
  assert.deepEqual([v.drawdown[25].balance, v.drawdown[25].paidSoFar], [0, v.totalPaid]);
  // With a 2% yearly increase the second year pays 2% more each month.
  const up = run('annuity-calculator', { increasePct: 2 });
  near(up.drawdown[2].paidSoFar - up.drawdown[1].paidSoFar, 12 * up.payment * 1.02, 0.08, 'second year (the payout shown is rounded to the cent)');
});

test('PPF calculator: balance and deposits chart, with the original maturity marked after extensions', () => {
  const v = run('ppf-calculator');
  assert.deepEqual(shown('ppf-calculator', v), ['4068209.22', '2250000', '1818209.22', '80.81', '15', 'null', '10650']);
  // 1,50,000 paid by 5 April each year at 7.1%: the deposit counts for all 12 months,
  // so each year the balance grows to (balance + 1,50,000) x 1.071.
  let b = 0;
  for (let y = 1; y <= 15; y++) {
    b = (b + 150000) * 1.071;
    near(v.growth[y].balance, b, 0.006, `balance in year ${y}`);
    assert.equal(v.growth[y].deposited, 150000 * y);
  }
  assert.deepEqual(v.growth[0], { year: 0, balance: 0, deposited: 0 });
  assert.equal(v.maturityYear, null);
  const ext = run('ppf-calculator', { extensions: 1 });
  assert.equal(ext.growth.length, 21);
  assert.equal(ext.maturityYear, 15);
  assert.equal(chartModel(toolOf('ppf-calculator').output.chart, ext, fmtIn('en', 'INR'), 'en').marks[0].text, 'Original maturity: 15');
});

test('future value calculator: balance and amount paid in chart from the amount now', () => {
  const v = run('future-value-calculator');
  assert.deepEqual(shown('future-value-calculator', v), ['16288.95', '16288.95', 'null', '10000', '6288.95', '5', 'null']);
  assert.deepEqual(v.first, { year: 0, paid: 10000, interest: 0, balance: 10000 });
  // 10,000 at 5% compounded yearly: 10,000 x 1.05^y.
  for (const y of [1, 5, 10]) near(v.rows[y - 1].balance, 10000 * 1.05 ** y, 0.006, `year ${y}`);
  // With 100 a month at the end of each month: payments FV = 100 x ((1 + i)^12 - 1) / i after a year,
  // with i = 1.05^(1/12) - 1 a month.
  const w = run('future-value-calculator', { payment: 100 });
  const i = 1.05 ** (1 / 12) - 1;
  near(w.rows[0].balance, 10500 + (100 * ((1 + i) ** 12 - 1)) / i, 0.006, 'year 1 with payments');
  const m = chartModel(toolOf('future-value-calculator').output.chart, w, fmtIn('en'), 'en');
  assert.equal(m.lines[0].area.length > 0, true);
  // After 10 years: 10,000 x 1.05^10 + 100 x (1.05^10 - 1) / i = 16,288.95 + 15,436.31.
  near(w.rows[9].balance, 10000 * 1.05 ** 10 + (100 * (1.05 ** 10 - 1)) / i, 0.006, 'year 10 with payments');
  assert.equal(m.aria, 'Balance: €10,000.00 (Year 0), €31,725.26 (Year 10). Paid in to date: €10,000.00 (Year 0), €22,000.00 (Year 10).');
});

test('expense ratio calculator: chart of the three balances every year', () => {
  const v = run('expense-ratio-calculator');
  assert.deepEqual(shown('expense-ratio-calculator', v), ['7046.43', '31650.42', '38696.84', '3906.57', '107', '37930.22', '6279.8', '10000']);
  // 10,000 at 7% before fees: with a 1% fee each year x 1.07 x 0.99; 0.1%: x 1.07 x 0.999; none: x 1.07.
  assert.equal(v.growth.length, 21);
  assert.deepEqual(v.growth[0], { year: 0, balance: 10000, balance2: 10000, noFee: 10000 });
  for (const y of [1, 10, 20]) {
    near(v.growth[y].balance, 10000 * (1.07 * 0.99) ** y, 0.006, `this fund, year ${y}`);
    near(v.growth[y].balance2, 10000 * (1.07 * 0.999) ** y, 0.006, `fund to compare, year ${y}`);
    near(v.growth[y].noFee, 10000 * 1.07 ** y, 0.006, `no fees, year ${y}`);
  }
  // The table keeps every fifth year; the chart has them all.
  for (const r of v.rows) assert.deepEqual(v.growth[r.year], r);
});

test('529 calculator: balance chart with the cost of college as a line to reach', () => {
  const v = run('529-calculator');
  assert.deepEqual(shown('529-calculator', v), ['84975.15', '191191.04', '44.45', '106215.9', '615.23', '50000', '34975.15']);
  assert.deepEqual(v.first, { year: 0, paidIn: 5000, balance: 5000 });
  // 5,000 now and 250 at the end of each month at 6% / 12: after a year
  // 5,000 x 1.005^12 + 250 x (1.005^12 - 1) / 0.005.
  near(v.rows[0].balance, 5000 * 1.005 ** 12 + (250 * (1.005 ** 12 - 1)) / 0.005, 0.006, 'balance after a year');
  const m = chartModel(toolOf('529-calculator').output.chart, v, fmtIn('en', 'USD'), 'en');
  assert.equal(m.marks[0].axis, 'y');
  assert.equal(m.marks[0].text, 'Cost of college: US$191,191.04');
  // The axis reaches the cost even though the balance stays below it.
  assert.ok(m.yTicks[m.yTicks.length - 1].v >= 191191.04);
  // No years to save: nothing to chart.
  assert.equal(chartModel(toolOf('529-calculator').output.chart, run('529-calculator', { years: 0 }), fmtIn('en', 'USD'), 'en'), null);
});

test('chart: an x mark name keeps clear of a y mark name before it keeps clear of the data', () => {
  const chart = (marks) => ({ label: 'P', path: 'rows', kind: 'line', x: { path: 'x', label: 'Year', format: 'int' }, y: { format: 'numCompact' }, series: [{ path: 'a', label: 'A', format: 'num2' }], marks });
  // A falling line in the lower half; the y mark's name sits above its line, near the top at the right end
  // (a y mark at the very top writes its name above the plot, out of the way).
  const rows = Array.from({ length: 31 }, (_, x) => ({ x, a: 50 - (50 * x) / 30 }));
  const both = chartModel(chart([{ path: 'cap', label: 'Cap', axis: 'y' }, { path: 'm', label: 'M' }]), { rows, cap: 70, m: 25 }, fmtIn('en'), 'en');
  assert.equal(both.marks[0].side, 'end');
  assert.equal(both.marks[1].v, 'bottom');
  // Without the y mark the top is free.
  const alone = chartModel(chart([{ path: 'm', label: 'M' }]), { rows, m: 25 }, fmtIn('en'), 'en');
  assert.equal(alone.marks[0].v, 'top');
});

test('millionaire calculator: balance by age chart with the target line', () => {
  const v = run('millionaire-calculator');
  assert.deepEqual(shown('millionaire-calculator', v), ['56', '26', '"Reached in 26 years"', '686.63', '1382300.95', '526234.72']);
  // From 30 to the chosen 60 (the target comes first, at 56): 31 points.
  assert.deepEqual([v.byAge.length, v.byAge[0].age, v.byAge[30].age], [31, 30, 60]);
  // 20,000 and 1,000 at the end of each month at 7% / 12, by the closed form.
  const i = 0.07 / 12;
  const fv = (n) => 20000 * (1 + i) ** n + (1000 * ((1 + i) ** n - 1)) / i;
  near(v.byAge[1].balance, fv(12), 0.006, 'balance at 31');
  assert.equal(v.byAge[30].balance, v.atTargetAge);
  // The target is crossed between 55 and 56.
  assert.ok(v.byAge[25].balance < 1000000 && v.byAge[26].balance >= 1000000);
  assert.deepEqual([v.goal, v.lateAge], [1000000, null]);
  const m = chartModel(toolOf('millionaire-calculator').output.chart, v, fmtIn('en'), 'en');
  assert.deepEqual(m.marks.map((k) => k.text), ['Target: €1,000,000.00', 'Reached at age: 56']);
  // Chosen age before the target is reached: the chart runs on to the target and marks the chosen age.
  const late = run('millionaire-calculator', { targetAge: 45 });
  assert.equal(late.byAge[late.byAge.length - 1].age, 56);
  assert.equal(late.lateAge, 45);
});

test('opportunity cost calculator: both values and the money put in, year by year', () => {
  const v = run('opportunity-cost-calculator');
  assert.deepEqual(shown('opportunity-cost-calculator', v), ['59014.54', '59014.54', '0', '30000', '29014.54']);
  // 30,000 at 7% a year, against money spent: 30,000 x 1.07^y and 0.
  assert.equal(v.yearly.length, 11);
  for (const y of [0, 5, 10]) near(v.yearly[y].alt, 30000 * 1.07 ** y, 0.006, `alternative, year ${y}`);
  assert.ok(v.yearly.every((r) => r.choice === 0 && r.spent === 30000));
  assert.equal(v.yearly[10].alt - v.yearly[10].choice, v.cost);
  // 200 a month at 7% / 12 against 2%: the money put in grows by 2,400 a year.
  const m = run('opportunity-cost-calculator', { mode: 'monthly', amount: 200, choicePct: 2 });
  assert.deepEqual(m.yearly[0], { year: 0, alt: 0, choice: 0, spent: 0 });
  near(m.yearly[1].alt, (200 * ((1 + 0.07 / 12) ** 12 - 1)) / (0.07 / 12), 0.006, 'alternative after a year');
  near(m.yearly[1].choice, (200 * ((1 + 0.02 / 12) ** 12 - 1)) / (0.02 / 12), 0.006, 'choice after a year');
  assert.equal(m.yearly[3].spent, 7200);
});

test('equity vesting calculator: vesting timeline with the cliff and today marked', () => {
  const v = run('equity-vesting-calculator');
  assert.deepEqual(shown('equity-vesting-calculator', v), ['1800', '3000', '37.5', '100', '30']);
  // 4,800 over 4 years with a 12 month cliff: nothing, then 1,200 at month 12 and 100 more each month.
  const t = v.timeline;
  assert.deepEqual(t.slice(0, 4), [{ month: 0, vested: 0 }, { month: 12, vested: 0 }, { month: 12, vested: 1200 }, { month: 13, vested: 1200 }]);
  assert.deepEqual(t[t.length - 1], { month: 48, vested: 4800 });
  // Read off the timeline at month 18 (today): 1,800, the headline.
  const at18 = t.filter((p) => p.month <= 18).pop().vested;
  assert.equal(at18, v.vested);
  assert.deepEqual([v.cliff, v.now], [12, 18]);
  const m = chartModel(toolOf('equity-vesting-calculator').output.chart, v, fmtIn('en'), 'en');
  assert.deepEqual(m.marks.map((k) => k.text), ['Cliff: 12', 'Now: 18']);
  assert.equal(m.aria, 'Vested: 0 (Months since the grant 0), 4,800 (Months since the grant 48). Cliff: 12. Now: 18.');
  // No cliff: no mark, shares vest from the first month.
  const flat = run('equity-vesting-calculator', { cliffMonths: 0 });
  assert.equal(flat.cliff, null);
  assert.deepEqual(flat.timeline.slice(1, 3), [{ month: 1, vested: 0 }, { month: 1, vested: 100 }]);
});

test('retirement runway calculator: savings left by year until they run out', () => {
  const v = run('retirement-runway-calculator');
  assert.deepEqual(shown('retirement-runway-calculator', v), ['17.4', '209']);
  // 300,000, drawing 1,700 at the end of each month at 2% / 12: month by month.
  const d = v.drawdown;
  assert.equal(d[0].balance, 300000);
  let b = 300000;
  for (let k = 1; k <= 120; k++) b = b * (1 + 0.02 / 12) - 1700;
  near(d[10].balance, b, 0.01, 'balance after 10 years');
  assert.deepEqual([d.length, d[17].year, d[18].year, d[18].balance], [19, 17, 17.43, 0]);
  const m = chartModel(toolOf('retirement-runway-calculator').output.chart, v, fmtIn('en'), 'en');
  assert.equal(m.marks[0].text, 'Run out after: 17.4 years');
  // At 0%: a straight line, 300,000 / 1,700 = 176.5 months.
  const flat = run('retirement-runway-calculator', { realReturnPct: 0 });
  near(flat.drawdown[5].balance, 300000 - 1700 * 60, 0.001, 'balance after 5 years at 0%');
  // Lasting indefinitely: no chart.
  const forever = run('retirement-runway-calculator', { realReturnPct: 8 });
  assert.equal(forever.drawdown, undefined);
  assert.equal(chartModel(toolOf('retirement-runway-calculator').output.chart, forever, fmtIn('en'), 'en'), null);
  // A very long runway: one point every few years, about 60 at most.
  const long = run('retirement-runway-calculator', { monthlySpend: 900, realReturnPct: 0 });
  assert.equal(long.years, 250);
  assert.ok(long.drawdown.length <= 62 && long.drawdown[long.drawdown.length - 1].balance === 0);
});

test('FIRE calculator: savings chart on the way to the FIRE number', () => {
  const v = run('fire-calculator');
  assert.deepEqual(shown('fire-calculator', v), ['750000', '21', '700000']);
  // 50,000 growing 4% a year with 20,000 added after growth: closed form.
  const at = (y) => 50000 * 1.04 ** y + (20000 * (1.04 ** y - 1)) / 0.04;
  assert.equal(v.growth.length, 22);
  near(v.growth[10].savings, at(10), 0.006, 'savings after 10 years');
  assert.ok(at(20) < 750000 && at(21) >= 750000);
  assert.deepEqual(v.growth[21], { year: 21, savings: Math.round(at(21) * 100) / 100, paidIn: 470000 });
  const m = chartModel(toolOf('fire-calculator').output.chart, v, fmtIn('en'), 'en');
  assert.deepEqual(m.marks.map((k) => k.text), ['FIRE number: €750,000.00', 'Reached in year: 21']);
  // Never reached within 100 years: every other year, the target still drawn.
  const never = run('fire-calculator', { annualContribution: 0, savings: 1000, realReturnPct: 0 });
  assert.equal(never.years, null);
  assert.deepEqual([never.growth.length, never.growth[1].year, never.growth[50].year], [51, 2, 100]);
  assert.equal(chartModel(toolOf('fire-calculator').output.chart, never, fmtIn('en'), 'en').marks.length, 1);
});

test('debt consolidation calculator: debt left over time on both paths', () => {
  const v = run('debt-consolidation-calculator');
  assert.deepEqual(shown('debt-consolidation-calculator', v), ['1315.73', '570', '465.87', '104.13', 'null', '17500', '6177.28', '47', '525', '4861.55']);
  const b = v.balances;
  // Rows at 0, each year end, each debt's payoff month and the end of the loan.
  assert.deepEqual(b.map((x) => x.month), [...new Set([0, 12, 24, 36, ...v.rows.map((x) => x.months), 47, 48])].sort((x, y) => x - y));
  assert.deepEqual(b[0], { month: 0, now: 17500, loan: 18025 });
  // Each debt run month by month on its own (interest, then the payment).
  const left = (bal, apr, pay, k) => { for (let i = 0; i < k && bal > 0.005; i++) bal = bal * (1 + apr / 1200) - Math.min(pay, bal * (1 + apr / 1200)); return bal > 0.005 ? bal : 0; };
  const now12 = left(6000, 24, 200, 12) + left(3500, 19, 120, 12) + left(8000, 12, 250, 12);
  near(b.find((x) => x.month === 12).now, now12, 0.01, 'debts as now after a year');
  // The loan by its own schedule, month by month: 18,025 at 11% / 12 with the level payment.
  const r = 0.11 / 12;
  const pay = (18025 * r) / (1 - (1 + r) ** -48);
  near(pay, 465.87, 0.005, 'loan payment');
  let loan = 18025;
  for (let i = 0; i < 12; i++) loan = loan * (1 + r) - pay;
  near(b.find((x) => x.month === 12).loan, loan, 0.006, 'loan after a year');
  assert.deepEqual(b[b.length - 1], { month: 48, now: 0, loan: 0 });
  assert.equal(b.find((x) => x.month === 47).now, 0);
});

test('balance transfer calculator: card balance over time on both paths', () => {
  const v = run('balance-transfer-calculator');
  assert.deepEqual(shown('balance-transfer-calculator', v), ['1044.94', '1285.72', '240.78', '150', '26', '21', '1400', '343.33']);
  const b = v.balances;
  // Rows at 0, 12, the end of the promotion (15), 24 and both payoffs (21, 26).
  assert.deepEqual(b.map((x) => x.month), [0, 12, 15, 21, 24, 26]);
  // With the transfer: 5,150 at 0% falls by 250 a month for 15 months.
  assert.deepEqual([b[0].moved, b[1].moved, b[2].moved], [5150, 2150, 1400]);
  assert.equal(b[2].moved, v.leftAfterIntro);
  // Keeping the card: 5,000 at 22% / 12, by the closed form after 12 payments of 250.
  const r = 0.22 / 12;
  near(b[1].now, 5000 * (1 + r) ** 12 - (250 * ((1 + r) ** 12 - 1)) / r, 0.006, 'card after a year');
  assert.deepEqual([b[3].moved, b[5].now, b[5].moved], [0, 0, 0]);
  assert.equal(v.promoEnds, 15);
  // No promotion: no mark.
  assert.equal(run('balance-transfer-calculator', { introMonths: 0 }).promoEnds, null);
});

test('bike commute savings calculator: net saving chart crossing zero at the payback', () => {
  const v = run('bike-commute-savings-calculator');
  assert.deepEqual(shown('bike-commute-savings-calculator', v), ['16.1', '792', '672']);
  // 6 a day x 3 days x 44 weeks = 792, less 120 of upkeep = 672 a year against a 900 bike.
  assert.deepEqual(v.running, [{ month: 0, net: -900 }, { month: 12, net: -228 }, { month: 24, net: 444 }, { month: 36, net: 1116 }]);
  const m = chartModel(toolOf('bike-commute-savings-calculator').output.chart, v, fmtIn('en'), 'en');
  assert.equal(m.marks[0].text, 'Pays for itself: 16.1 months');
  // The line crosses zero at the payback: 900 / 672 x 12 = 16.07 months.
  const x0 = 12 + (228 / (444 + 228)) * 12;
  near(x0, (900 / 672) * 12, 1e-9, 'zero crossing');
  // Upkeep at least the saving: no payback and no chart.
  const never = run('bike-commute-savings-calculator', { upkeepYear: 800 });
  assert.equal(never.running, undefined);
  assert.equal(chartModel(toolOf('bike-commute-savings-calculator').output.chart, never, fmtIn('en'), 'en'), null);
});

test('future salary calculator: salary year by year, in today’s money too', () => {
  const v = run('future-salary-calculator');
  assert.deepEqual(shown('future-salary-calculator', v).map((x) => Number(x).toFixed(2)), ['67195.82', '52493.27', '17195.82', '34.39', '4.99', '5599.65', '573193.97']);
  assert.deepEqual(v.first, { year: 0, salary: 50000, real: 50000 });
  // 50,000 with 3% raises: after 5 years 50,000 x 1.03^5, worth that / 1.025^5 today.
  near(v.rows[4].salary, 50000 * 1.03 ** 5, 1e-6, 'salary after 5 years');
  near(v.rows[4].real, (50000 * 1.03 ** 5) / 1.025 ** 5, 1e-6, 'in today’s money');
  const m = chartModel(toolOf('future-salary-calculator').output.chart, v, fmtIn('en'), 'en');
  assert.equal(m.aria, 'Salary: €50,000.00 (Year 0), €67,195.82 (Year 10). In today’s money: €50,000.00 (Year 0), €52,493.27 (Year 10).');
});

test('chart: where two series meet, the points of the first series are drawn on top', { skip: !renderTool && 'dev dependencies not installed' }, async () => {
  const { ENGINE_TOOLS } = await import('../lib/tools-engine/tools.js');
  const { resultFor } = await import('../lib/tools-engine/run-core.js');
  const { engineFunction } = await import('../lib/tools-engine/engines/index.js');
  const { staticState } = await import('../lib/tools-engine/form-state.js');
  const base = ENGINE_TOOLS.find((t) => t.slug === 'sip-calculator');
  const def = JSON.parse(JSON.stringify({ ...base, output: { ...base.output, chart: { label: 'P', path: 'rows', kind: 'line', x: { path: 'year', label: 'Year', format: 'int' }, series: [{ path: 'value', label: 'Value', format: 'money' }, { path: 'invested', label: 'Invested', format: 'money' }] } } }));
  const initial = JSON.parse(JSON.stringify(resultFor(engineFunction(def.engineId, def.fn), def, staticState(def), null)));
  const html = renderTool({ slug: def.slug, def, initial });
  const blue = html.lastIndexOf('stroke="#3b5bdb" stroke-width="8"');
  const amber = html.lastIndexOf('stroke="#d97706" stroke-width="8"');
  assert.ok(blue > 0 && amber > 0 && blue > amber);
});

test('revenue growth calculator: revenue against the compound growth path', () => {
  const v = run('revenue-growth-calculator');
  assert.deepEqual(shown('revenue-growth-calculator', v), ['12.7498', '16.2162', '43.3333', '12.7819', '12.7498', '520000', '3']);
  // CAGR from 1.2m to 1.72m in 3 steps: (1.72 / 1.2)^(1/3) - 1 = 12.75%.
  const g = Math.cbrt(1720000 / 1200000);
  assert.deepEqual(v.rows.map((r) => r.trend), [1200000, Math.round(1200000 * g * 100) / 100, Math.round(1200000 * g * g * 100) / 100, 1720000]);
  const m = chartModel(toolOf('revenue-growth-calculator').output.chart, v, fmtIn('en'), 'en');
  assert.deepEqual(m.legend.map((s) => s.label), ['Revenue', 'At the compound growth rate']);
});

test('auto loan calculator: yearly repayment schedule under the comparison of terms', () => {
  const v = run('auto-loan-calculator');
  // Total cost = total paid + the trade-in value (38,101.67 + 5,000).
  assert.deepEqual(shown('auto-loan-calculator', v), ['585.03', '29900', '2100', '5201.67', '3000', '38101.67', '43101.67']);
  // 29,900 at 6.5% / 12 over 60 months, by the closed form at each year end.
  const r = 0.065 / 12;
  const pay = (29900 * r) / (1 - (1 + r) ** -60);
  const left = (k) => 29900 * (1 + r) ** k - (pay * ((1 + r) ** k - 1)) / r;
  assert.deepEqual(v.schedule.map((x) => x.year), [1, 2, 3, 4, 5]);
  for (const y of [1, 3]) {
    near(v.schedule[y - 1].principal, left(12 * (y - 1)) - left(12 * y), 0.011, `principal in year ${y}`);
    near(v.schedule[y - 1].yearInterest, 12 * pay - (left(12 * (y - 1)) - left(12 * y)), 0.011, `interest in year ${y}`);
    near(v.schedule[y - 1].balance, left(12 * y), 0.006, `balance after year ${y}`);
  }
  // The principal adds up to the amount financed and the interest to the total interest.
  near(sum(v.schedule, 'principal'), 29900, 0.001, 'principal');
  near(sum(v.schedule, 'yearInterest'), 5201.67, 0.011, 'interest');
  assert.equal(v.schedule[4].balance, 0);
  // The comparison of terms is still the main table; the schedule is a further
  // table whose column paths stay apart from it (both are named from cols).
  const o = toolOf('auto-loan-calculator').output;
  assert.deepEqual([o.table.path, o.tables.map((x) => x.path)], ['terms', ['schedule']]);
  assert.ok(o.tables[0].columns.every((c) => !o.table.columns.some((m) => m.path === c.path)));
  // Localized pages name the caption and the columns from the pack.
  const de = localizeTool(toolOf('auto-loan-calculator'), 'de').output;
  assert.equal(de.tables[0].label, 'Tilgungsplan nach Jahren');
  assert.deepEqual(de.tables[0].columns.map((c) => c.label), ['Jahr', 'Tilgung', 'Zinsen', 'Restschuld am Jahresende']);
  assert.equal(de.table.columns.find((c) => c.path === 'interest').label, 'Zinsen gesamt');
  // 84 months: seven rows.
  assert.equal(run('auto-loan-calculator', { months: '84' }).schedule.length, 7);
});


// The server render of a tool from its default result (as the page sends it).
const renderDefault = async (def) => {
  const { resultFor } = await import('../lib/tools-engine/run-core.js');
  const { engineFunction } = await import('../lib/tools-engine/engines/index.js');
  const { staticState } = await import('../lib/tools-engine/form-state.js');
  const initial = JSON.parse(JSON.stringify(resultFor(engineFunction(def.engineId, def.fn), def, staticState(def), null)));
  return renderTool({ slug: def.slug, def, initial });
};
const SCHEDULE_FIGURE = '<figure class="tk-engine-bars"><figcaption>Repayment schedule by year</figcaption><div class="tk-engine-table-wrap" tabindex="0" role="region" aria-label="Repayment schedule by year">';

test('auto loan calculator: the schedule is shown under the comparison of terms, with its caption', { skip: !renderTool && 'dev dependencies not installed' }, async () => {
  const html = await renderDefault(toolOf('auto-loan-calculator'));
  const at = html.indexOf(SCHEDULE_FIGURE);
  assert.ok(at > html.indexOf('aria-label="Auto Loan Calculator"'), 'after the comparison of terms');
  const fig = html.slice(at, html.indexOf('</figure>', at));
  assert.match(fig, /<thead><tr><th scope="col">Year<\/th><th scope="col">Principal repaid<\/th><th scope="col">Interest paid<\/th><th scope="col">Balance at year end<\/th><\/tr><\/thead>/);
  assert.equal((fig.match(/<tr>/g) || []).length, 6);
  assert.match(fig, /<tr><td>5<\/td><td>€6,779\.28<\/td><td>€241\.05<\/td><td>€0\.00<\/td><\/tr>/);
});
test('home equity loan calculator: yearly repayment schedule under the comparison of terms', () => {
  const v = run('home-equity-loan-calculator');
  assert.deepEqual(shown('home-equity-loan-calculator', v), ['100000', 'null', '100000', '984.74', '77253.12', '177253.12', '180000', '45', '80']);
  // 100,000 at 8.5% / 12 over 180 months, by the closed form at each year end.
  const L = 100000; const r = 0.085 / 12; const P = (L * r) / (1 - (1 + r) ** -180);
  assert.equal(v.schedule.length, 15);
  for (const y of [1, 8, 15]) {
    const a = balanceAfter(L, r, P, 12 * (y - 1)); const b = y === 15 ? 0 : balanceAfter(L, r, P, 12 * y);
    near(v.schedule[y - 1].principal, a - b, 0.011, `principal in year ${y}`);
    near(v.schedule[y - 1].yearInterest, 12 * P - (a - b), 0.011, `interest in year ${y}`);
    near(v.schedule[y - 1].balance, b, 0.006, `balance after year ${y}`);
  }
  near(sum(v.schedule, 'principal'), 100000, 0.001, 'principal');
  near(sum(v.schedule, 'yearInterest'), 77253.12, 0.011, 'interest');
  // 7.5 years: the last row covers the last six payments and ends at 0.
  const h = run('home-equity-loan-calculator', { years: 7.5 });
  const P90 = (L * r) / (1 - (1 + r) ** -90);
  const last = h.schedule[h.schedule.length - 1];
  assert.deepEqual(h.schedule.map((x) => x.year), [1, 2, 3, 4, 5, 6, 7, 7.5]);
  near(last.principal, balanceAfter(L, r, P90, 84), 0.006, 'principal in the last half year');
  near(last.yearInterest, 6 * P90 - balanceAfter(L, r, P90, 84), 0.011, 'interest in the last half year');
  assert.equal(last.balance, 0);
  assert.equal(formatValue('num2', last.year, { currency: 'USD', locale: 'en' }), '7.5');
  // No equity under the limit: no schedule, so none is shown.
  assert.deepEqual(run('home-equity-loan-calculator', { homeValue: 300000, balance: 250000 }).schedule, []);
  // The payments by term are still the main table; the schedule is a further
  // table, left out when empty, whose column paths stay apart from it.
  const o = toolOf('home-equity-loan-calculator').output;
  assert.deepEqual([o.table.path, o.tables.map((x) => x.path), o.tables[0].hideEmpty], ['rows', ['schedule'], true]);
  assert.ok(o.tables[0].columns.every((c) => !o.table.columns.some((m) => m.path === c.path)));
});

test('home equity loan calculator: the schedule is shown under the payments by term, and not without equity', { skip: !renderTool && 'dev dependencies not installed' }, async () => {
  const def = toolOf('home-equity-loan-calculator');
  const html = await renderDefault(def);
  const at = html.indexOf(SCHEDULE_FIGURE);
  assert.ok(at > html.indexOf('aria-label="Home Equity Loan Calculator"'), 'after the payments by term');
  const fig = html.slice(at, html.indexOf('</figure>', at));
  assert.equal((fig.match(/<tr>/g) || []).length, 16);
  assert.match(fig, /<tr><td>15<\/td><td>€11,290\.32<\/td><td>€526\.55<\/td><td>€0\.00<\/td><\/tr>/);
  // A term in part years: the last row is at 7.5.
  const set = (vals) => JSON.parse(JSON.stringify({ ...def, inputs: def.inputs.map((f) => (f.name in vals ? { ...f, default: vals[f.name] } : f)) }));
  const half = await renderDefault(set({ years: 7.5 }));
  assert.match(half.slice(half.indexOf(SCHEDULE_FIGURE)), /<tr><td>7\.5<\/td><td>€8,818\.82<\/td><td>€219\.92<\/td><td>€0\.00<\/td><\/tr>/);
  // No equity to borrow: no schedule.
  const none = await renderDefault(set({ homeValue: 300000, balance: 250000 }));
  assert.ok(none.includes('aria-label="Home Equity Loan Calculator"'));
  assert.ok(!none.includes('Repayment schedule by year'));
});

test('further result tables: the figure may be narrower than its table, which then scrolls inside it', () => {
  // A grid item keeps its content's width unless its min-width is 0: without
  // this rule a wide further table widened the whole result past a phone screen.
  assert.match(read('app/toolkit.css'), /\.tk \.tk-result > \.tk-engine-bars \{ min-width: 0; \}/);
  assert.match(read('app/toolkit.css'), /\.tk-engine-table-wrap \{ overflow-x: auto;/);
});

// The text alternative, ticks and mark names of every chart, on the defaults and
// every worked example, in English and German: a qty series (exponential growth)
// once read "Value: NaN (Period 0)" because its plain numbers went to the qty format.
test('chart texts: never NaN, undefined or Infinity, on any chart tool', () => {
  const bad = [];
  let n = 0;
  for (const t of ENGINE_TOOLS.filter((x) => x.output?.chart)) {
    const base = resolveDefaults(t, {});
    for (const input of [base, ...(t.examples || []).map((e) => ({ ...base, ...e.input }))]) {
      const r = runTool(t, input);
      if (!r.ok) continue;
      for (const lang of ['en', 'de']) {
        const m = chartModel(t.output.chart, r.values, (f, v) => formatValue(f, v, { currency: 'EUR', lang }), lang);
        if (!m) continue;
        n += 1;
        const text = [m.aria, ...m.xTicks.map((x) => x.text), ...m.yTicks.map((x) => x.text), ...m.marks.map((x) => x.text)].join(' | ');
        if (/NaN|undefined|Infinity|\[object/.test(text)) bad.push(`${t.slug} (${lang}): ${text.slice(0, 120)}`);
      }
    }
  }
  assert.ok(n > 100, `${n} charts`);
  assert.deepEqual(bad, []);
  const t = toolOf('exponential-growth-calculator');
  const m = chartModel(t.output.chart, runTool(t, resolveDefaults(t, {})).values, (f, v) => formatValue(f, v, { currency: 'EUR', lang: 'en' }), 'en');
  assert.match(m.aria, /^Value: 1,000 \(Period 0\), 2,000 \(Period 14\.21\)\./);
});
