// Feature additions of December 2026 (batch f): several shaded areas on one
// chart (output.chart.fills, lib/tools-engine/chart.js), used by the deadweight
// loss calculator for both surpluses, the tax revenue or the cost of the
// subsidy and the loss; and residuals against x as a second view of the one
// chart of the linear regression calculator. Each test checks that the figures
// a page already showed are unchanged, then the chart against values computed
// independently here (corners of the areas by hand, the normal equations),
// never read back from the engine, and the chart's text alternative.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { chartModel, FILL_TONES } from '../lib/tools-engine/chart.js';
import { formatValue } from '../lib/tools-engine/format.js';
import { ENGINE_TOOLS } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const read = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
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
// The chart as the page draws it in English: 'term' values in the tool's own words.
const pageChart = (slug, values, chart = toolOf(slug).output.chart) => {
  const t = toolOf(slug);
  return chartModel(chart, values, (format, v) => formatValue(format, format === 'term' ? (t.terms?.[v] ?? v) : v, { currency: 'EUR' }), 'en');
};
// The headline and every stat as the page shows them (formatted in English).
const shown = (slug, values) => {
  const t = toolOf(slug);
  return Object.fromEntries([t.output.headline, ...(t.output.stats || [])].map((s) => [s.path, values[s.path] == null ? null : formatValue(s.format, s.format === 'term' ? (t.terms?.[values[s.path]] ?? values[s.path]) : values[s.path], { currency: 'EUR' })]));
};
// The area of a polygon given by its corners (the shoelace formula).
const polygon = (pts) => Math.abs(pts.reduce((s, [x, y], i) => { const [u, w] = pts[(i + 1) % pts.length]; return s + x * w - u * y; }, 0)) / 2;
// The area of the closed paths of an SVG path (M x y L x y ... Z, one or more)
// in data units: the viewBox spans x0 to x1 across and y1 to y0 down, 1000 each.
const pathArea = (d, [x0, x1], [y0, y1]) => d.split('Z').filter(Boolean)
  .map((p) => polygon(p.replace(/^M/, '').split('L').map((xy) => xy.trim().split(' ').map(Number)).map(([x, y]) => [x0 + (x / 1000) * (x1 - x0), y1 - (y / 1000) * (y1 - y0)])))
  .reduce((s, a) => s + a, 0);
// The area between two bounds (functions of a drawn row: a line's value, or a
// level) from lo to hi along the rows the chart draws, the ends read along
// the lines; trapezoids, exact for straight lines.
const alongRows = (rows, upper, lower, lo, hi) => {
  const gap = (q) => {
    const i = Math.max(1, rows.findIndex((r) => r.q >= q));
    const [r0, r1] = [rows[i - 1], rows[i]];
    const t = (q - r0.q) / (r1.q - r0.q);
    return (upper(r0) - lower(r0)) * (1 - t) + (upper(r1) - lower(r1)) * t;
  };
  const qs = [lo, ...rows.map((r) => r.q).filter((q) => q > lo && q < hi), hi];
  return qs.reduce((s, q, i) => (i ? s + ((q - qs[i - 1]) * (gap(q) + gap(qs[i - 1]))) / 2 : s), 0);
};

// ---- chart.js: several shaded areas -------------------------------------------------

test('chart fills: several areas, each between two lines or a line and a level, in its own tone, named and valued', () => {
  // Top runs from 4 down to 2 and Bottom from 0 up to 2 over x = 0 to 4; a level at 2.
  // x 0 to 4 on 0 to 1000 (250 a unit), y 0 to 4 on 1000 to 0 (250 a unit).
  const chart = (fills, extra = {}) => ({ label: 'Band', path: 'rows', kind: 'line', x: { path: 'x', label: 'x', format: 'num2' }, series: [{ path: 'top', label: 'Top', format: 'num2' }, { path: 'bottom', label: 'Bottom', format: 'num2' }], ...(fills ? { fills } : {}), ...extra });
  const rows = [0, 1, 2, 3, 4].map((x) => ({ x, top: 4 - x / 2, bottom: x / 2 }));
  // The values of the areas, by hand: above the level from 0 to 2, (2 + 1.5) / 2 + (1.5 + 1) / 2 = 3;
  // below it from 1 to 4, the integral of 2 - x / 2 = [2x - x² / 4] from 1 to 4 = 4 - 1.75 = 2.25;
  // between the lines from 2.5 to 3.5, the integral of 4 - x = 1.
  const values = { rows, mid: 2, xa: 2, xb: 1, c0: 3.5, c1: 2.5, va: 3, vb: 2.25, vc: 1 };
  const fills = [
    { label: 'Above the middle', between: ['top', { level: 'mid' }], to: 'xa', value: 'va' },
    { label: 'Below the middle', between: [{ level: 'mid' }, 'bottom'], from: 'xb', value: 'vb', tone: 'green' },
    { label: 'Between', between: ['top', 'bottom'], from: 'c0', to: 'c1', value: 'vc', tone: 'red' },
    // Left out: no value in the result, no level, an empty range, a series not drawn.
    { label: 'No value', between: ['top', 'bottom'], value: 'missing' },
    { label: 'No level', between: ['top', { level: 'nolevel' }], value: 'va' },
    { label: 'Empty', between: ['top', 'bottom'], from: 'xa', to: 'xa', value: 'va' },
    { label: 'No series', between: ['top', 'other'], value: 'va' },
  ];
  const fmt = fmtIn('en');
  const plain = chartModel(chart(), values, fmt, 'en');
  assert.equal('fills' in plain, false, 'a chart without fills has no fills (charts drawn before are unchanged)');
  const m = chartModel(chart(fills), values, fmt, 'en');
  // In their order, each along its first bound and back along the second; the ends read along the lines
  // (Top 2.75 and Bottom 1.25 at x = 2.5, Top 2.25 and Bottom 1.75 at x = 3.5); the tones blue (the first
  // in turn), green and red as asked.
  assert.deepEqual(m.fills, [
    { path: 'fill0', d: 'M0 0L250 125L500 250L500 500L250 500L0 500Z', color: '#3b5bdb', opacity: 0.14 },
    { path: 'fill1', d: 'M250 500L500 500L750 500L1000 500L1000 500L750 625L500 750L250 875Z', color: '#087953', opacity: 0.14 },
    { path: 'fill2', d: 'M625 312.5L750 375L875 437.5L875 562.5L750 625L625 687.5Z', color: '#a42626', opacity: 0.34 },
  ]);
  // The drawn areas are the values by hand.
  m.fills.forEach((f, i) => near(pathArea(f.d, [0, 4], [0, 4]), [3, 2.25, 1][i], 1e-9, f.path));
  // The legend: the lines, then the areas with their tones; the text alternative lists each area's value.
  assert.deepEqual(m.legend, [
    { path: 'top', label: 'Top', color: '#3b5bdb', dash: '' }, { path: 'bottom', label: 'Bottom', color: '#d97706', dash: '7 4' },
    { path: 'fill0', label: 'Above the middle', color: '#3b5bdb', opacity: 0.14 }, { path: 'fill1', label: 'Below the middle', color: '#087953', opacity: 0.14 }, { path: 'fill2', label: 'Between', color: '#a42626', opacity: 0.34 },
  ]);
  assert.equal(m.aria, 'Top: 4 (x 0), 2 (x 4). Bottom: 0 (x 0), 2 (x 4). Above the middle: 3. Below the middle: 2.25. Between: 1.');
  // Everything else is as without the areas.
  const { fills: f0, legend, aria, ...rest } = m;
  const { legend: l0, aria: a0, ...rest0 } = plain;
  assert.deepEqual(rest, rest0);
  assert.deepEqual(legend.slice(0, 2), l0);
  assert.equal(a0, 'Top: 4 (x 0), 2 (x 4). Bottom: 0 (x 0), 2 (x 4).');
  // A name from the result, the punctuation and the numbers of the page's language; no value: the name alone.
  const terms = { above: 'Über der Mitte' };
  const de = chartModel(chart([{ label: 'Above', labelPath: 'nm', labelFormat: 'term', between: ['top', { level: 'mid' }], to: 'xa', value: 'vb' }, { label: 'Plain', between: ['top', 'bottom'], from: 'c1', to: 'c0' }]), { ...values, nm: 'above' }, (f, v) => formatValue(f, f === 'term' ? terms[v] ?? v : v, { locale: 'de' }), 'de');
  assert.match(de.aria, /\. Über der Mitte: 2,25\. Plain\.$/);
  assert.match(chartModel(chart([fills[1]]), values, fmtIn('fr'), 'fr').aria, /\. Below the middle\u202f: 2,25\.$/);
  // A level above the lines widens the y axis to hold it: 0 to 6.
  const high = chartModel(chart([{ label: 'Up to 6', between: [{ level: 'six' }, 'top'], value: 'va' }]), { ...values, six: 6 }, fmt, 'en');
  assert.deepEqual(high.yTicks.map((t) => t.v), [0, 2, 4, 6]);
  // A step or scatter chart draws no areas.
  assert.deepEqual(chartModel(chart(fills, { kind: 'step' }), values, fmt, 'en').fills, []);
  assert.deepEqual(chartModel(chart(fills, { kind: 'scatter' }), values, fmt, 'en').fills, []);
  // An 'area' chart washes its first series to zero and draws the areas over it.
  const area = chartModel(chart([fills[2]], { kind: 'area' }), values, fmt, 'en');
  assert.match(area.lines[0].area, /^M0 1000L0 0L/);
  assert.equal(area.fills[0].d, m.fills[2].d);
  // The tones are colours app/toolkit.css already uses.
  const css = read('app/toolkit.css').toLowerCase();
  for (const t of Object.values(FILL_TONES)) assert.ok(css.includes(t.color), `${t.color} is not a toolkit colour`);
});

test('chart fit line: its name from the result, the label when missing', () => {
  const chart = { label: 'Pairs', path: 'rows', kind: 'scatter', x: { path: 'x', label: 'x', format: 'num2' }, series: [{ path: 'y', label: 'Data', format: 'num2' }], fit: { path: 'line', label: 'Trend', labelPath: 'lineName', labelFormat: 'term' } };
  const rows = [{ x: 0, y: 1 }, { x: 1, y: 2 }, { x: 2, y: 2 }];
  const fmt = (f, v) => formatValue(f, f === 'term' ? ({ flat: 'Level line' }[v] ?? v) : v, { currency: 'EUR' });
  const named = chartModel(chart, { rows, line: [[0, 1], [2, 2]], lineName: 'flat' }, fmt, 'en');
  assert.equal(named.fit.label, 'Level line');
  assert.deepEqual(named.legend.map((l) => l.label), ['Data', 'Level line']);
  const plain = chartModel(chart, { rows, line: [[0, 1], [2, 2]], lineName: null }, fmt, 'en');
  assert.equal(plain.fit.label, 'Trend');
  const { labelPath, labelFormat, ...fit } = chart.fit;
  assert.deepEqual(plain, chartModel({ ...chart, fit }, { rows, line: [[0, 1], [2, 2]] }, fmt, 'en'));
});

// ---- Deadweight loss calculator --------------------------------------------------------

test('deadweight loss calculator: consumer and producer surplus, tax revenue or subsidy cost and the loss shaded, each equal to its figure', () => {
  const slug = 'deadweight-loss-calculator';
  // One case: the result, the areas by hand from their corners (price against
  // quantity), and the figures the page shows that they must equal.
  const check = (over, corners, figures, legend) => {
    const v = run(slug, over);
    const m = pageChart(slug, v);
    const hand = Object.fromEntries(Object.entries(corners).map(([k, pts]) => [k, polygon(pts)]));
    // The figures on the page are the areas by hand, to the cent.
    for (const [name, [path, f]] of Object.entries(figures)) assert.equal(shown(slug, v)[path], formatValue('money', f(hand), { currency: 'EUR' }), `${JSON.stringify(over)} ${name}`);
    // The areas the chart draws, in its order and its words.
    const areas = m.legend.filter((l) => l.opacity);
    assert.deepEqual(areas.map((l) => l.label), legend, JSON.stringify(over));
    assert.equal(m.fills.length, areas.length);
    // Each drawn area equals the area by hand: to the cent along the rows and levels the chart draws,
    // and within the rounding of the path (a tenth of a unit of 1000) on the path itself.
    const curves = v.curves;
    const xr = [curves[0].q, curves[curves.length - 1].q];
    const yr = [m.yTicks[0].v, m.yTicks[m.yTicks.length - 1].v];
    const rowArea = {
      'Consumer surplus': () => alongRows(curves, (r) => r.demand, () => v.priceBuyers, 0, v.qtyTraded),
      'Producer surplus': () => alongRows(curves, () => v.priceSellers, (r) => r.supply, 0, v.qtyTraded),
      'Tax revenue': () => alongRows(curves, () => v.priceBuyers, () => v.priceSellers, 0, v.qtyTraded),
      'Cost of the subsidy': () => alongRows(curves, () => v.priceSellers, () => v.priceBuyers, 0, v.qtyTraded),
      'Deadweight loss': () => alongRows(curves, (r) => Math.max(r.demand, r.supply), (r) => Math.min(r.demand, r.supply), v.dwlFrom, v.dwlTo),
    };
    areas.forEach((l, i) => {
      near(rowArea[l.label](), hand[l.label], 0.005, `${JSON.stringify(over)} ${l.label} along the rows`);
      near(pathArea(m.fills[i].d, xr, yr), hand[l.label], 0.002 * hand[l.label] + 0.5, `${JSON.stringify(over)} ${l.label} path`);
    });
    // The text alternative names each area with its amount, after the lines and before the marks.
    const listed = areas.map((l) => `${l.label}: ${formatValue('money', hand[l.label], { currency: 'EUR' })}.`).join(' ');
    assert.ok(m.aria.includes(`). ${listed} Before: `), m.aria);
    // The loss is drawn last, in the strongest tone; the others light, in the colours of their lines.
    const tones = Object.fromEntries(areas.map((l) => [l.label, [l.color, l.opacity]]));
    if (tones['Deadweight loss']) {
      assert.equal(areas[areas.length - 1].label, 'Deadweight loss');
      assert.deepEqual(tones['Deadweight loss'], ['#a42626', 0.34]);
      for (const [k, [, o]] of Object.entries(tones)) if (k !== 'Deadweight loss') assert.ok(o < 0.34, k);
    }
    if (tones['Consumer surplus']) assert.equal(tones['Consumer surplus'][0], m.legend[0].color, 'consumer surplus in the colour of demand');
    if (tones['Producer surplus']) assert.equal(tones['Producer surplus'][0], m.legend[1].color, 'producer surplus in the colour of supply');
    return { v, m, hand };
  };

  // Tax 15 on P = 100 - 2Q and P = 10 + Q: 30 units at 40 before; 25 after, buyers pay 50,
  // sellers keep 35. Consumer surplus: the triangle (0, 100), (25, 50), (0, 50) = 0.5 x 25 x 50 = 625;
  // producer surplus: (0, 35), (25, 35), (0, 10) = 312.5; the tax revenue: 25 x 15 = 375; the loss:
  // (25, 50), (30, 40), (25, 35) = 37.5. The page shows the loss, the revenue, the surplus after
  // (625 + 312.5 = 937.5) and before (all four, 1,350).
  const taxFigures = {
    loss: ['dwl', (h) => h['Deadweight loss']], revenue: ['revenue', (h) => h['Tax revenue']],
    after: ['surplusAfter', (h) => h['Consumer surplus'] + h['Producer surplus']],
    before: ['surplusBefore', (h) => h['Consumer surplus'] + h['Producer surplus'] + h['Tax revenue'] + h['Deadweight loss']],
  };
  const taxLegend = ['Consumer surplus', 'Producer surplus', 'Tax revenue', 'Deadweight loss'];
  const tax = check({}, {
    'Consumer surplus': [[0, 100], [25, 50], [0, 50]], 'Producer surplus': [[0, 35], [25, 35], [0, 10]],
    'Tax revenue': [[0, 50], [25, 50], [25, 35], [0, 35]], 'Deadweight loss': [[25, 50], [30, 40], [25, 35]],
  }, taxFigures, taxLegend);
  assert.deepEqual([tax.hand['Consumer surplus'], tax.hand['Producer surplus'], tax.hand['Tax revenue'], tax.hand['Deadweight loss']], [625, 312.5, 375, 37.5]);
  assert.equal(tax.m.aria.split('). ')[3], 'Consumer surplus: €625.00. Producer surplus: €312.50. Tax revenue: €375.00. Deadweight loss: €37.50. Before: 30. After: 25. Market price: €40.00. Demand price: €50.00. Supply price: €35.00.');
  assert.equal('label' in tax.m, false, 'the tax mode keeps the chart label as its caption');
  assert.equal(toolOf(slug).output.chart.label, 'Supply and demand: surplus, tax revenue and deadweight loss');
  // The worked example of the same market is the same chart.
  const basic = toolOf(slug).examples.find((e) => e.id === 'basic').input;
  assert.deepEqual(pageChart(slug, run(slug, basic)), tax.m);
  // Equal slopes (example even): 50 - 0.5Q and 5 + 0.5Q with a tax of 6: 45 units before at 27.5, 39 after,
  // buyers pay 30.5 and sellers keep 24.5. Each surplus 0.5 x 39 x 19.5 = 380.25, revenue 39 x 6 = 234, loss 0.5 x 6 x 6 = 18.
  const even = toolOf(slug).examples.find((e) => e.id === 'even').input;
  const ev = check(even, {
    'Consumer surplus': [[0, 50], [39, 30.5], [0, 30.5]], 'Producer surplus': [[0, 24.5], [39, 24.5], [0, 5]],
    'Tax revenue': [[0, 30.5], [39, 30.5], [39, 24.5], [0, 24.5]], 'Deadweight loss': [[39, 30.5], [45, 27.5], [39, 24.5]],
  }, taxFigures, taxLegend);
  assert.deepEqual(Object.values(ev.hand), [380.25, 380.25, 234, 18]);
  // A price ceiling of 30 (example ceiling): sellers offer 20 units, at the ceiling; buyers would pay 60 for the 20th.
  // Consumer surplus: (0, 100), (20, 60), (20, 30), (0, 30) = (70 + 30) / 2 x 20 = 1,000; producer surplus:
  // (0, 30), (20, 30), (0, 10) = 200; the loss (20, 60), (30, 40), (20, 30) = 0.5 x 30 x 10 = 150. No revenue.
  // No loss drawn: the page shows a loss of 0.
  const control = { loss: ['dwl', (h) => h['Deadweight loss'] ?? 0], consumers: ['csAfter', (h) => h['Consumer surplus']], producers: ['psAfter', (h) => h['Producer surplus']] };
  const ceiling = toolOf(slug).examples.find((e) => e.id === 'ceiling').input;
  const ce = check(ceiling, {
    'Consumer surplus': [[0, 100], [20, 60], [20, 30], [0, 30]], 'Producer surplus': [[0, 30], [20, 30], [0, 10]], 'Deadweight loss': [[20, 60], [30, 40], [20, 30]],
  }, control, ['Consumer surplus', 'Producer surplus', 'Deadweight loss']);
  assert.equal(ce.m.label, 'Supply and demand: surplus and deadweight loss');
  // A price floor of 50: buyers take 25 units, at the floor; it costs 35 to supply the 25th.
  // Consumer surplus (0, 100), (25, 50), (0, 50) = 625; producer surplus (0, 50), (25, 50), (25, 35), (0, 10) =
  // (40 + 15) / 2 x 25 = 687.5; the loss (25, 50), (30, 40), (25, 35) = 37.5.
  check({ mode: 'floor' }, {
    'Consumer surplus': [[0, 100], [25, 50], [0, 50]], 'Producer surplus': [[0, 50], [25, 50], [25, 35], [0, 10]], 'Deadweight loss': [[25, 50], [30, 40], [25, 35]],
  }, control, ['Consumer surplus', 'Producer surplus', 'Deadweight loss']);
  // A subsidy of 15: 35 units, buyers pay 30, sellers get 45. Consumer surplus (0, 100), (35, 30), (0, 30) = 1,225;
  // producer surplus (0, 45), (35, 45), (0, 10) = 612.5; the cost of the subsidy 35 x 15 = 525, the band between
  // both prices, over the two surpluses; the loss (30, 40), (35, 45), (35, 30) = 37.5, inside that band.
  const su = check({ mode: 'subsidy' }, {
    'Consumer surplus': [[0, 100], [35, 30], [0, 30]], 'Producer surplus': [[0, 45], [35, 45], [0, 10]],
    'Cost of the subsidy': [[0, 45], [35, 45], [35, 30], [0, 30]], 'Deadweight loss': [[30, 40], [35, 45], [35, 30]],
  }, { ...control, cost: ['subsidyCost', (h) => h['Cost of the subsidy']] }, ['Consumer surplus', 'Producer surplus', 'Cost of the subsidy', 'Deadweight loss']);
  assert.equal(su.m.label, 'Supply and demand: surplus, cost of the subsidy and deadweight loss');
  // The cost exceeds the gain in surplus by the loss: 525 - ((1,225 + 612.5) - 1,350) = 37.5.
  assert.equal(su.hand['Cost of the subsidy'] - (su.hand['Consumer surplus'] + su.hand['Producer surplus'] - 1350), su.hand['Deadweight loss']);
  // A tax of 95 stops trade: no surplus is left, no revenue, and the whole surplus before,
  // (0, 100), (30, 40), (0, 10) = 0.5 x 90 x 30 = 1,350, is the loss.
  check({ tax: 95 }, { 'Deadweight loss': [[0, 100], [30, 40], [0, 10]] }, { loss: ['dwl', (h) => h['Deadweight loss']] }, ['Deadweight loss']);
  // A ceiling above the market price does not bind: the surpluses of the market, 0.5 x 30 x 60 = 900 and
  // 0.5 x 30 x 30 = 450, and no loss.
  check({ mode: 'ceiling', ceiling: 45 }, { 'Consumer surplus': [[0, 100], [30, 40], [0, 40]], 'Producer surplus': [[0, 40], [30, 40], [0, 10]] }, control, ['Consumer surplus', 'Producer surplus']);
  // From prices and quantities before and after there are still no lines and no chart.
  assert.equal(pageChart(slug, run(slug, { mode: 'change' })), null);
});

test('deadweight loss calculator: the lines, marks and prices are the chart batch d2 drew, the loss the same triangle', () => {
  const slug = 'deadweight-loss-calculator';
  const { fills, labelPath, labelFormat, ...rest } = toolOf(slug).output.chart;
  const d2 = { ...rest, label: 'Supply and demand with the deadweight loss shaded', fill: { between: true, from: 'dwlFrom', to: 'dwlTo' } };
  const cases = [{}, ...toolOf(slug).examples.map((e) => e.input), { mode: 'floor' }, { mode: 'subsidy' }, { tax: 95 }, { tax: 80 }, { mode: 'subsidy', subsidy: 60 }];
  for (const over of cases) {
    const v = run(slug, over);
    const before = pageChart(slug, v, d2);
    const now = pageChart(slug, v);
    assert.deepEqual(now.lines, before.lines.map((l) => ({ ...l, area: '' })), JSON.stringify(over));
    assert.deepEqual([now.xTicks, now.yTicks, now.marks, now.points], [before.xTicks, before.yTicks, before.marks, before.points], JSON.stringify(over));
    assert.deepEqual(now.legend.filter((l) => !l.opacity), before.legend);
    assert.equal(now.fills[now.fills.length - 1].d, before.lines[0].area, `${JSON.stringify(over)}: the loss`);
  }
});

// ---- Linear regression calculator ------------------------------------------------------

test('linear regression calculator: Chart: Residuals plots y - ŷ against x with the zero line; results and table unchanged', () => {
  const slug = 'linear-regression-calculator';
  const tool = toolOf(slug);
  const field = tool.inputs.find((f) => f.name === 'plot');
  assert.deepEqual([field.type, field.label, field.default, field.advanced, field.options.map((o) => o.label)], ['select', 'Chart', 'fit', true, ['Data with the least squares line', 'Residuals against x']]);
  // The least squares line from the normal equations (n = 7, Σx = 43, Σy = 488, Σxy = 3,200, Σx² = 319):
  // b = 1,416 / 384 = 3.6875, a = (488 - 3.6875 x 43) / 7 = 47.0625; the residuals y - (a + bx) by hand.
  const resid = (xs, ys) => {
    const n = xs.length;
    const sx = xs.reduce((s, x) => s + x, 0); const sy = ys.reduce((s, y) => s + y, 0);
    const sxy = xs.reduce((s, x, i) => s + x * ys[i], 0); const sxx = xs.reduce((s, x) => s + x * x, 0);
    const b = (n * sxy - sx * sy) / (n * sxx - sx * sx);
    const a = (sy - b * sx) / n;
    return xs.map((x, i) => ys[i] - (a + b * x));
  };
  const xs = [2, 3, 5, 6, 8, 9, 10];
  const e = resid(xs, [55, 60, 62, 70, 75, 80, 86]);
  assert.deepEqual(e, [55 - 54.4375, 60 - 58.125, 62 - 65.5, 70 - 69.1875, 75 - 76.5625, 80 - 80.25, 86 - 83.9375]);
  const fit = run(slug);
  const res = run(slug, { plot: 'residuals' });
  // The figures, the table and the line are the same in both views.
  assert.deepEqual(shown(slug, res), shown(slug, fit));
  assert.deepEqual(res.rows, fit.rows);
  // The residuals sum to 0 and their squares to the sum of squared residuals shown, 23.5.
  near(e.reduce((s, x) => s + x, 0), 0, 1e-12, 'sum of residuals');
  assert.equal(e.reduce((s, x) => s + x * x, 0), num(fit.sse));
  // The chart rows: each x with its residual, from the smallest x; the zero line from the smallest to the largest x.
  assert.deepEqual(res.points, xs.map((x, i) => ({ x, res: e[i] })));
  assert.deepEqual(res.fitLine, [[2, 0], [10, 0]]);
  const m = pageChart(slug, res);
  assert.equal(m.label, 'Residuals y - ŷ against x');
  assert.deepEqual(m.legend.map((l) => l.label), ['Residual y - ŷ', 'Zero line (on the least squares line)']);
  // Seven dots and no predicted point (a prediction has no residual); y from -5 to 2.5, so 0 is a third of the way down.
  assert.equal(m.lines.length, 1);
  assert.equal((m.lines[0].dots.match(/M/g) || []).length, 7);
  assert.deepEqual(m.yTicks.map((t) => t.v), [-5, -2.5, 0, 2.5]);
  assert.equal(m.fit.d, 'M0 333.3L1000 333.3');
  assert.equal(m.aria, 'Residual y - ŷ: 0.56 (x 2), 2.06 (x 10).');
  // Rent against floor area (example rent): Σx = 375, Σy = 6,410, Σxy = 430,930, Σx² = 25,823, so
  // b = 181,830 / 14,313; the residuals from those sums, to the 6 decimals of the table.
  const rent = tool.examples.find((x) => x.id === 'rent').input;
  const rx = [35, 48, 55, 62, 80, 95];
  const re = resid(rx, [720, 890, 950, 1080, 1290, 1480]);
  near((6 * 430930 - 375 * 6410) / (6 * 25823 - 375 * 375), 181830 / 14313, 1e-12, 'slope of the rents');
  const rr = run(slug, { ...rent, plot: 'residuals' });
  assert.deepEqual(rr.points.map((p) => p.x), rx);
  rr.points.forEach((p, i) => near(p.res, re[i], 5e-7, `residual at ${p.x}`));
  rr.rows.forEach((row) => near(num(row.res), re[rx.indexOf(num(row.x))], 5e-7, `table residual at ${num(row.x)}`));
  assert.deepEqual(shown(slug, rr), shown(slug, run(slug, rent)));
  // Pairs typed in any order are drawn from the smallest x; a residual of 0 is drawn as 0.
  const exact = run(slug, { x: '3, 1, 2', y: '6, 2, 4', plot: 'residuals' });
  assert.deepEqual(exact.points, [{ x: 1, res: 0 }, { x: 2, res: 0 }, { x: 3, res: 0 }]);
  assert.ok(exact.points.every((p) => !Object.is(p.res, -0)));
});

test('linear regression calculator: the default chart and every worked example draw the chart batch d drew', () => {
  const slug = 'linear-regression-calculator';
  const chart = toolOf(slug).output.chart;
  const { labelPath, labelFormat, ...rest } = chart;
  const { labelPath: lp, labelFormat: lf, ...fit } = chart.fit;
  const d = { ...rest, series: chart.series.filter((s) => s.path !== 'res'), fit };
  for (const over of [{}, ...toolOf(slug).examples.map((e) => e.input), { predict: null }]) {
    const v = run(slug, over);
    assert.equal(v.chartName, null);
    assert.deepEqual(pageChart(slug, v), pageChart(slug, v, d), JSON.stringify(over));
  }
});

// ---- The chart view -------------------------------------------------------------------

test('chart view: the areas under the lines, a swatch in the legend for each', () => {
  const tool = read('components/toolkit/engine/EngineTool.jsx');
  assert.match(tool, /\{\(m\.fills \|\| \[\]\)\.map\(\(a\) => <path key=\{a\.path\} d=\{a\.d\} fill=\{a\.color\} fillOpacity=\{a\.opacity\} stroke="none" \/>\)\}/);
  // Drawn after the washes of the series and before the marks and the lines.
  const svg = tool.slice(tool.indexOf('<svg viewBox={`0 0 ${VB} ${VB}`}'));
  assert.ok(svg.indexOf('l.area ?') < svg.indexOf('m.fills') && svg.indexOf('m.fills') < svg.indexOf('m.marks.map'));
  assert.match(tool, /\{s\.opacity \? <rect x="1" width="16" height="8" rx="2" fill=\{s\.color\} fillOpacity=\{s\.opacity\} \/> : <path d="M1 4H17"/);
});

// Server render of the two tools (the server page; the browser's first render
// is the same), as features-a does. Runs when the dev dependencies are installed.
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

test('chart view: the server renders the shaded areas, their swatches and the residual view', { skip: !renderTool && 'dev dependencies not installed' }, async () => {
  const { resultFor } = await import('../lib/tools-engine/run-core.js');
  const { engineFunction } = await import('../lib/tools-engine/engines/index.js');
  const { staticState } = await import('../lib/tools-engine/form-state.js');
  const page = (slug, over = {}) => {
    const base = toolOf(slug);
    const def = JSON.parse(JSON.stringify({ ...base, inputs: base.inputs.map((f) => (f.name in over ? { ...f, default: over[f.name] } : f)) }));
    const initial = JSON.parse(JSON.stringify(resultFor(engineFunction(def.engineId, def.fn), def, staticState(def), null)));
    return renderTool({ slug: def.slug, def, initial });
  };
  const html = page('deadweight-loss-calculator');
  assert.match(html, /<figure class="tk-engine-chart"><figcaption>Supply and demand: surplus, tax revenue and deadweight loss<\/figcaption>/);
  // Four areas in their tones, then the marks; four swatches in the legend after the three lines.
  const areas = [...html.matchAll(/<path d="M[^"]+Z" fill="(#[0-9a-f]{6})" fill-opacity="([\d.]+)" stroke="none"><\/path>/g)].map((x) => [x[1], Number(x[2])]);
  assert.deepEqual(areas, [['#3b5bdb', 0.14], ['#d97706', 0.16], ['#087953', 0.14], ['#a42626', 0.34]]);
  const swatches = [...html.matchAll(/<rect x="1" width="16" height="8" rx="2" fill="(#[0-9a-f]{6})" fill-opacity="([\d.]+)"><\/rect><\/svg>([^<]+)<\/span>/g)].map((x) => [x[1], x[3]]);
  assert.deepEqual(swatches, [['#3b5bdb', 'Consumer surplus'], ['#d97706', 'Producer surplus'], ['#087953', 'Tax revenue'], ['#a42626', 'Deadweight loss']]);
  assert.match(html, /aria-label="[^"]*Consumer surplus: €625\.00\. Producer surplus: €312\.50\. Tax revenue: €375\.00\. Deadweight loss: €37\.50\. Before: 30\./);
  assert.equal(page('deadweight-loss-calculator'), html, 'the same each time');
  const reg = page('linear-regression-calculator', { plot: 'residuals' });
  assert.match(reg, /<figcaption>Residuals y - ŷ against x<\/figcaption>/);
  // The select sits in .tk-select with the option chosen drawn over it (tests/toolkit-select-text.test.mjs).
  assert.match(reg, /<label for="[^"]+">Chart<\/label><div class="tk-select"><select id="[^"]+" name="plot"><option value="fit">Data with the least squares line<\/option><option value="residuals" selected="">Residuals against x<\/option><\/select><span class="tk-select-text" aria-hidden="true">Residuals against x<\/span><\/div>/);
  assert.match(page('linear-regression-calculator'), /<figcaption>Data with the least squares line<\/figcaption>/);
});
