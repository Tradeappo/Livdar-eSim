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
