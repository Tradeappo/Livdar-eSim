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
  assert.match(tool, /<figure className="tk-engine-chart">\s*<figcaption>\{chart\.label\}<\/figcaption>/);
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
