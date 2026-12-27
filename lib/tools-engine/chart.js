// The chart output of an engine tool (output.chart): scales, ticks, paths and
// the text alternative, as plain data. Pure and deterministic (no randomness,
// no window, no measuring), so the server render and the browser draw the same
// SVG. components/toolkit/engine/EngineTool.jsx (ChartView) renders the model.
//
// output.chart = {
//   label: 'Balance at the end of each year',   the caption
//   path: 'rows',                 rows (objects) in the result values
//   start: 'start',               optional: one more row object, drawn first (year 0)
//   kind: 'line' | 'area' | 'step' | 'scatter',
//   x: { path: 'year', label: 'Year', format: 'int' },
//   y: { format: 'moneyCompact', zero: true },   optional: the tick format (default
//                                 moneyCompact for a money series, else numCompact) and
//                                 whether 0 is on the axis (default true, false for a
//                                 scatter; always for 'area')
//   series: [{ path: 'balance', label: 'Balance', format: 'money' }],   one to three
//   marks: [{ path: 'breakEvenYear', label: 'Break even', format: 'num1', axis: 'x' }],
//                                 a value in the result: a dashed line at that x
//                                 (axis 'x', the default) or y (axis 'y'), with its name;
//                                 or a point, { axis: 'point', path: 'fx', yPath: 'fy',
//                                 label: 'Focus', format, yFormat, show: 'xy' | 'x' | 'y' }:
//                                 a dot at (x, y) with its name and the coordinates
//                                 (show 'xy', the default) or one of them; with
//                                 valueOnly: true the plot shows the coordinates
//                                 alone and the text alternative keeps the name
//   fit: { path: 'fit', label: 'Trend' },   'scatter' only: a straight line through
//                                 [[x1, y1], [x2, y2]] in the result values; its name
//                                 can come from the result (labelPath, as a series)
//   labelPath: 'chartName', labelFormat: 'term',   optional, on the chart or on a
//                                 series: its name from the result values (formatted,
//                                 'text' by default), as a table column's heading can
//                                 be, so a chart can name what an input changed; the
//                                 label stands when the value is missing
//   fill: 'between',              optional, 'line' and 'area': the first series is
//                                 washed down to the second instead of to zero (or,
//                                 for a line, at all), wherever both have a value;
//                                 { between: true, from: 'q1', to: 'q0' } washes only
//                                 from one x to the other (values in the result, in
//                                 either order; nothing when one is missing). The rows
//                                 go up in x.
//   fills: [{ label: 'Consumer surplus', between: ['demand', { level: 'priceBuyers' }],
//             to: 'qtyTraded', value: 'consumerSurplus', format: 'money', tone: 'blue' }],
//                                 optional, 'line' and 'area': shaded areas, each between
//                                 two bounds, a series (its path) or a level (a value in
//                                 the result: a horizontal line at that value), from one
//                                 x to another (from, to: values in the result, as with
//                                 fill; the first or the last row when not given), in a
//                                 tone of FILL_TONES (blue, amber, green in turn when not
//                                 given), named in the legend (label, or labelPath as a
//                                 series) and listed with its value (value: a path in the
//                                 result, formatted with format) in the text alternative.
//                                 An area is left out when a bound, an end of its range
//                                 or its value is missing. Drawn in their order, over the
//                                 washes of fill and 'area'.
// }
//
// A series with no value at all (the plan with an extra payment when there is
// none) is left out, with its legend entry. 'step' draws each row's value over
// the interval that ends at its x: the payment of year 3 runs from 2 to 3.
// 'area' washes the first series down to zero (or to the second series, with
// fill: 'between'); the others are lines over it.

import { pick } from './format.js';

// Colours already in app/toolkit.css (the bars' blue, the amber of a warning
// ring, the accent green), in this order; validated as a categorical palette on
// white. The dash patterns tell the series apart without colour.
export const CHART_COLORS = ['#3b5bdb', '#d97706', '#087953'];
export const CHART_DASHES = ['', '7 4', '2 4'];
export const CHART_MAX_SERIES = 3;
// Tones of the shaded areas (fills): the series colours, light, and the red of
// an error (--bad in app/toolkit.css), stronger, for the area that matters most
// (a loss). The legend shows each tone as a swatch.
export const FILL_TONES = {
  blue: { color: '#3b5bdb', opacity: 0.14 },
  amber: { color: '#d97706', opacity: 0.16 },
  green: { color: '#087953', opacity: 0.14 },
  red: { color: '#a42626', opacity: 0.34 },
};
const FILL_TURN = ['blue', 'amber', 'green'];
// The viewBox side: the plot is stretched to its box (preserveAspectRatio none,
// strokes that do not scale), so the coordinates are in thousandths of it.
export const VB = 1000;
// Dots on a line up to this many rows; a scatter always has them.
const DOTS_UP_TO = 16;
// X ticks: at most 7; with more than 5, every other one is hidden on a phone,
// keeping the rounder ones (the multiples of twice the step: 0, 1, 2 of 0 to
// 2.5 by 0.5).
const X_TICKS = 7;

const num = (v) => (v !== null && typeof v === 'object' && 'n' in v ? v.n : v);
const finite = (v) => typeof v === 'number' && Number.isFinite(v);
// A qty format reads { n, u }: a value that came with its unit keeps it, a plain
// number goes in as { n }, so a text never reads NaN.
const asFormat = (format, v, raw) => (/^qty/.test(format || '') ? (raw !== null && typeof raw === 'object' && 'n' in raw ? raw : { n: v }) : v);
const clean = (v) => Number(v.toPrecision(12));
// Coordinates to a tenth of a unit: short, and the same text on the server and in the browser.
const at = (v) => Math.round(v * 10) / 10;

// Candidate steps around a span, ascending: each multiplier times a power of ten.
function steps(span, mults, integer) {
  const e0 = Math.floor(Math.log10(span));
  const out = [];
  for (let e = e0 - 3; e <= e0 + 1; e++) {
    for (const m of mults) {
      const s = clean(m * 10 ** e);
      if (!integer || Number.isInteger(s)) out.push(s);
    }
  }
  return out;
}

// A y axis: the data range widened to round bounds, with 3 to 5 evenly spaced
// ticks (the bounds are ticks, so labels can be laid out evenly).
export function niceAxis(lo, hi) {
  if (!(hi > lo)) {
    if (lo === 0) hi = 1;
    else { lo = Math.min(lo, 0); hi = Math.max(hi, 0); }
  }
  const span = hi - lo;
  let best = null;
  for (const s of steps(span, [1, 2, 2.5, 3, 4, 5], false)) {
    const a = clean(Math.floor(lo / s + 1e-9) * s);
    const b = clean(Math.ceil(hi / s - 1e-9) * s);
    const n = Math.round((b - a) / s);
    if (n < 2 || n > 4) continue;
    if (!best || b - a < best.b - best.a - span * 1e-9) best = { a, b, s, n };
  }
  if (!best) return { lo, hi, ticks: [lo, hi] };
  return { lo: best.a, hi: best.b, ticks: Array.from({ length: best.n + 1 }, (_, i) => clean(best.a + i * best.s)) };
}

// X ticks inside the data range (it is not widened): the densest round step
// that gives at most `max` ticks; whole numbers only when every x is whole.
export function innerTicks(lo, hi, max = X_TICKS, integer = false) {
  const span = hi - lo;
  for (const s of steps(span, [1, 2, 5], integer)) {
    const first = Math.ceil(lo / s - 1e-9);
    const last = Math.floor(hi / s + 1e-9);
    if (last - first + 1 <= max) return Array.from({ length: last - first + 1 }, (_, i) => clean((first + i) * s));
  }
  return [lo, hi];
}

const MONEY = /^money/;
// Punctuation of the mark names and of the text alternative.
const PUNCT_DEFAULT = { stop: '. ', colon: ': ', comma: ', ', open: ' (', close: ')', space: ' ' };
const PUNCT = {
  ja: { stop: '。', colon: '：', comma: '、', open: '（', close: '）', space: ' ' },
  // French puts a narrow no-break space before a colon.
  fr: { ...PUNCT_DEFAULT, colon: '\u202f: ' },
};

// The area between the first two series (fill: 'between'): one closed path per
// stretch of rows where both have a value, along the first series and back
// along the second; with a range [from, to], only between those two x values,
// its ends read along the lines. '' when there is nothing to wash.
function fillBetween(series, rows, range, valueAt, X, Y) {
  const [a, b] = series;
  if (!b) return '';
  let [lo, hi] = [-Infinity, Infinity];
  if (range) {
    if (!range.every(finite)) return '';
    [lo, hi] = [Math.min(...range), Math.max(...range)];
    if (!(hi > lo)) return '';
  }
  let out = '';
  let run = [];
  const flush = () => {
    if (run.length > 1) out += `M${run.map((p) => `${p[0]} ${p[1]}`).join('L')}L${[...run].reverse().map((p) => `${p[0]} ${p[2]}`).join('L')}Z`;
    run = [];
  };
  const end = (x) => {
    const [ya, yb] = [valueAt(a, x), valueAt(b, x)];
    if (finite(ya) && finite(yb)) run.push([X(x), Y(ya), Y(yb)]);
  };
  if (range) end(lo);
  rows.forEach((row, i) => {
    if (row.x <= lo || row.x >= hi) return;
    if (!finite(a.ys[i]) || !finite(b.ys[i])) { flush(); return; }
    run.push([X(row.x), Y(a.ys[i]), Y(b.ys[i])]);
  });
  if (range) end(hi);
  flush();
  return out;
}

// The model of a chart for a result: null when there is nothing to draw.
// fmt(format, value) formats a value in the page's language and currency.
export function chartModel(chart, values, fmt, lang) {
  if (!chart || !values) return null;
  const first = chart.start ? pick(values, chart.start) : null;
  const list = pick(values, chart.path);
  const rows = [first, ...(Array.isArray(list) ? list : [])]
    .filter((r) => r && typeof r === 'object' && finite(num(r[chart.x.path])))
    .map((r) => ({ x: num(r[chart.x.path]), r }));
  if (!rows.length || (rows.length < 2 && chart.kind !== 'scatter')) return null;
  const kind = chart.kind || 'line';
  const named = (o) => o.labelPath && pick(values, o.labelPath) != null;
  const nameOf = (o) => (named(o) ? fmt(o.labelFormat || 'text', pick(values, o.labelPath)) : o.label);
  const series = (chart.series || []).slice(0, CHART_MAX_SERIES)
    .map((s, i) => ({ ...s, label: nameOf(s), color: CHART_COLORS[i], dash: CHART_DASHES[i], raw: rows.map(({ r }) => r[s.path]), ys: rows.map(({ r }) => num(r[s.path])) }))
    .filter((s) => s.ys.some(finite));
  if (!series.length) return null;

  // X domain: the rows; a step chart starts one interval before its first row.
  const xs = rows.map((r) => r.x);
  const dx = rows.length > 1 ? rows[1].x - rows[0].x : 1;
  let x0 = Math.min(...xs) - (kind === 'step' ? dx : 0);
  let x1 = Math.max(...xs);
  if (!(x1 > x0)) { x0 -= 1; x1 += 1; }

  // Y domain: every value drawn, the y marks, the fitted line and (unless the
  // tool says otherwise) zero.
  const marks = (chart.marks || []).filter((m) => m.axis !== 'point').map((m) => ({ ...m, axis: m.axis === 'y' ? 'y' : 'x', raw: pick(values, m.path), v: num(pick(values, m.path)) })).filter((m) => finite(m.v));
  // Points inside the x range; the y range is widened to hold them.
  const pointMarks = (chart.marks || []).filter((m) => m.axis === 'point');
  const pts = pointMarks.map((m) => ({ ...m, rawX: pick(values, m.path), rawY: pick(values, m.yPath), vx: num(pick(values, m.path)), vy: num(pick(values, m.yPath)) }))
    .filter((p) => finite(p.vx) && finite(p.vy) && p.vx >= x0 && p.vx <= x1);
  const fitPts = chart.fit && kind === 'scatter' ? pick(values, chart.fit.path) : null;
  const fit = Array.isArray(fitPts) && fitPts.length === 2 && fitPts.every((p) => Array.isArray(p) && finite(num(p[0])) && finite(num(p[1]))) ? fitPts.map((p) => [num(p[0]), num(p[1])]) : null;
  // Shaded areas (fills) of a line or area chart: both bounds (a series drawn,
  // or a level in the result, a flat run of values), the x range and the value.
  // An area missing one of them is left out; the levels widen the y range.
  const areas = (kind === 'line' || kind === 'area' ? chart.fills || [] : []).map((f, i) => {
    const bound = (b) => {
      if (typeof b === 'string') return series.find((s) => s.path === b) || null;
      const v = b && b.level !== undefined ? num(pick(values, b.level)) : null;
      return finite(v) ? { ys: rows.map(() => v), level: v } : null;
    };
    const [a, b] = [0, 1].map((k) => bound((f.between || [])[k]));
    const range = [f.from === undefined ? x0 : num(pick(values, f.from)), f.to === undefined ? x1 : num(pick(values, f.to))];
    const raw = f.value === undefined ? undefined : pick(values, f.value);
    return a && b && range.every(finite) && (f.value === undefined || raw != null) ? { f, i, a, b, range, raw } : null;
  }).filter(Boolean);
  const ys = series.flatMap((s) => s.ys.filter(finite));
  for (const m of marks) if (m.axis === 'y') ys.push(m.v);
  for (const p of pts) ys.push(p.vy);
  if (fit) ys.push(fit[0][1], fit[1][1]);
  for (const { a, b, range } of areas) if (range[0] !== range[1]) for (const s of [a, b]) if ('level' in s) ys.push(s.level);
  if (kind === 'area' || (kind === 'scatter' ? chart.y?.zero === true : chart.y?.zero !== false)) ys.push(0);
  const yAxis = niceAxis(Math.min(...ys), Math.max(...ys));
  const [y0, y1] = [yAxis.lo, yAxis.hi];

  const X = (v) => at(((v - x0) / (x1 - x0)) * VB);
  const Y = (v) => at(VB - ((v - y0) / (y1 - y0)) * VB);
  const pct = (v) => at(((v - x0) / (x1 - x0)) * 100);
  const yPct = (v) => at(((y1 - v) / (y1 - y0)) * 100);

  // A series' value at an x: on its row, or read along the line between two rows.
  const valueAt = (s, x) => {
    if (kind === 'step') {
      const i = rows.findIndex((r) => r.x >= x);
      return i < 0 ? null : s.ys[i];
    }
    for (let i = 0; i + 1 < rows.length; i++) {
      const [a, b] = [rows[i], rows[i + 1]];
      if (x >= a.x && x <= b.x) {
        const [ya, yb] = [s.ys[i], s.ys[i + 1]];
        if (!finite(ya) || !finite(yb)) return null;
        return b.x === a.x ? ya : ya + ((yb - ya) * (x - a.x)) / (b.x - a.x);
      }
    }
    return null;
  };

  // Paths: one per series; a missing value breaks the line.
  const base = Y(Math.min(Math.max(0, y0), y1));
  const between = (chart.fill === 'between' || chart.fill?.between === true) && (kind === 'line' || kind === 'area');
  const lines = series.map((s, si) => {
    let d = '';
    let area = '';
    let run = [];
    const flush = () => {
      if (run.length && kind === 'area' && si === 0 && !between) area += `M${run[0][0]} ${base}L${run.map((p) => p.join(' ')).join('L')}L${run[run.length - 1][0]} ${base}Z`;
      run = [];
    };
    rows.forEach((row, i) => {
      const v = s.ys[i];
      if (!finite(v)) { flush(); return; }
      if (kind === 'step') {
        const from = X(i === 0 ? row.x - dx : rows[i - 1].x);
        d += `${run.length ? 'L' : 'M'}${from} ${Y(v)}L${X(row.x)} ${Y(v)}`;
        run.push([X(row.x), Y(v)]);
        return;
      }
      d += `${run.length ? 'L' : 'M'}${X(row.x)} ${Y(v)}`;
      run.push([X(row.x), Y(v)]);
    });
    flush();
    const dots = kind === 'scatter' || (kind === 'line' && rows.length <= DOTS_UP_TO)
      ? rows.map((row, i) => (finite(s.ys[i]) ? `M${X(row.x)} ${Y(s.ys[i])}h0` : '')).join('') : '';
    return { path: s.path, color: s.color, dash: s.dash, d: kind === 'scatter' ? '' : d, area, dots };
  });
  if (between) lines[0].area = fillBetween(series, rows, chart.fill.from === undefined ? null : [num(pick(values, chart.fill.from)), num(pick(values, chart.fill.to))], valueAt, X, Y);

  // Ticks, gridlines and marks.
  const P = PUNCT[lang] || PUNCT_DEFAULT;
  const integer = xs.every((v) => Number.isInteger(v)) && Number.isInteger(x0);
  const xt = innerTicks(x0, x1, X_TICKS, integer);
  const twoSteps = xt.length > 1 ? 2 * (xt[1] - xt[0]) : 1;
  const round2 = (v) => Math.abs(v / twoSteps - Math.round(v / twoSteps)) < 1e-9;
  const xTicks = xt.map((v) => ({ v, text: fmt(chart.x.format || 'num2', asFormat(chart.x.format, v)), left: pct(v), minor: xt.length > 5 && !round2(v), edge: pct(v) < 6 ? 'start' : pct(v) > 94 ? 'end' : '' }));
  const yFormat = chart.y?.format || (MONEY.test(series[0].format || '') ? 'moneyCompact' : 'numCompact');
  const yTicks = yAxis.ticks.map((v) => ({ v, text: fmt(yFormat, asFormat(yFormat, v)), y: Y(v), zero: v === 0 && y0 < 0 }));
  // A y mark's name goes at the end of the plot where the first series is
  // farther from the line, so it does not sit on the data.
  const firstYs = series[0].ys.filter(finite);
  const farEnd = (v) => (Math.abs(firstYs[0] - v) >= Math.abs(firstYs[firstYs.length - 1] - v) ? 'start' : 'end');
  // An x mark's name sits at the top of the plot, or at the bottom when the data
  // or a y mark's name is in the way at the top and less so at the bottom;
  // names that would overlap go on the next row. The name's box is estimated
  // for the narrowest plot (a phone): its width from the length of the text,
  // a row about a sixth of the plot's height.
  const crowded = (from, to, band) => series.some((s) => {
    const xsIn = kind === 'scatter'
      ? rows.filter((r) => r.x >= from && r.x <= to).map((r) => r.x)
      : Array.from({ length: 25 }, (_, k) => from + ((to - from) * k) / 24);
    return xsIn.some((x) => {
      const v = kind === 'scatter' ? s.ys[rows.findIndex((r) => r.x === x)] : valueAt(s, x);
      if (!finite(v)) return false;
      const f = (y1 - v) / (y1 - y0);
      return band.v === 'top' ? f < band.depth : f > 1 - band.depth;
    });
  });
  const placed = [];
  const rowIn = (v, from, to) => {
    let row = 0;
    while (placed.some((p) => p.v === v && p.row === row && p.from < to && from < p.to)) row += 1;
    return row;
  };
  const inRange = marks.filter((m) => (m.axis === 'x' ? m.v >= x0 && m.v <= x1 : m.v >= y0 && m.v <= y1));
  const textOf = (m) => { const f = m.format || (m.axis === 'x' ? chart.x.format : series[0].format) || 'num2'; return `${m.label}${P.colon}${fmt(f, asFormat(f, m.v, m.raw))}`; };
  const widthOf = (text) => Math.min(0.9, (text.length * 6.8 + 14) / 230);
  // The names of the y marks, written just above their lines: an x mark's name
  // avoids them before it avoids the data.
  const yNames = inRange.filter((m) => m.axis === 'y').map((m) => {
    const w = widthOf(textOf(m)) * (x1 - x0);
    const f = (y1 - m.v) / (y1 - y0);
    return { from: farEnd(m.v) === 'start' ? x0 : x1 - w, to: farEnd(m.v) === 'start' ? x0 + w : x1, top: f - 0.13, bottom: f };
  });
  const cost = (from, to, band) => {
    const [lo, hi] = band.v === 'top' ? [0, band.depth] : [1 - band.depth, 1];
    const onName = yNames.some((b) => b.from < to && from < b.to && b.top < hi && lo < b.bottom);
    return (onName ? 2 : 0) + (crowded(from, to, band) ? 1 : 0);
  };
  const shownMarks = inRange.map((m, i) => {
    const text = textOf(m);
    if (m.axis !== 'x') return { path: m.path, axis: 'y', d: `M0 ${Y(m.v)}H${VB}`, top: yPct(m.v), side: farEnd(m.v), row: i, text };
    // The name is written to the right of the line when it fits there, else to
    // the left. A name that may fit on neither side (the estimate is for a phone)
    // goes on the side with more room and is slid along the line, where the plot
    // is too narrow, to stay inside it: 'end' is to the right, ending at the
    // right edge at worst, 'start' to the left, starting at the left edge.
    const wf = widthOf(text);
    const f = (m.v - x0) / (x1 - x0);
    const side = f + wf <= 1 ? 'right' : f - wf >= 0 ? 'left' : f < 0.5 ? 'end' : 'start';
    const w = wf * (x1 - x0);
    const [from, to] = { right: [m.v, m.v + w], left: [m.v - w, m.v], end: [x1 - w, x1], start: [x0, x0 + w] }[side];
    const top = { v: 'top', row: rowIn('top', from, to) };
    const bottom = { v: 'bottom', row: rowIn('bottom', from, to) };
    const at2 = (b) => ({ v: b.v, depth: 0.16 * (b.row + 1) });
    const spot = cost(from, to, at2(bottom)) < cost(from, to, at2(top)) ? bottom : top;
    placed.push({ ...spot, from, to });
    return { path: m.path, axis: 'x', d: `M${X(m.v)} 0V${VB}`, left: pct(m.v), side, v: spot.v, row: spot.row, text };
  });
  const fitLine = fit ? { d: `M${X(fit[0][0])} ${Y(fit[0][1])}L${X(fit[1][0])} ${Y(fit[1][1])}`, label: nameOf(chart.fit) } : null;

  // A point's name goes beside its dot, above or below, right or left: where it
  // stays inside the plot, off the other names and the other dots and as far
  // as it can off the data (the share of the box's width where a line crosses
  // it), the first of equals. The box is estimated for a phone, as for the x
  // marks.
  const pair = /,/.test(fmt('num2', 0.5)) ? '; ' : ', ';
  const taken = [
    ...placed.map((p) => ({ from: p.from, to: p.to, top: p.v === 'top' ? 0.16 * p.row : 1 - 0.16 * (p.row + 1), bottom: p.v === 'top' ? 0.16 * (p.row + 1) : 1 - 0.16 * p.row })),
    ...yNames,
  ];
  const onData = (from, to, top, bottom) => series.reduce((sum, s) => {
    const at2 = kind === 'scatter'
      ? rows.map((r, i) => [r.x, s.ys[i]]).filter(([x]) => x >= from && x <= to)
      : Array.from({ length: 25 }, (_, k) => from + ((to - from) * k) / 24).map((x) => [x, valueAt(s, x)]);
    const hit = at2.filter(([, v]) => finite(v) && (y1 - v) / (y1 - y0) >= top && (y1 - v) / (y1 - y0) <= bottom).length;
    return sum + (at2.length ? hit / at2.length : 0);
  }, 0);
  const dots = pts.map((p) => {
    const [px, py] = [(p.vx - x0) / (x1 - x0), (y1 - p.vy) / (y1 - y0)];
    return { from: x0 + (px - 0.025) * (x1 - x0), to: x0 + (px + 0.025) * (x1 - x0), top: py - 0.035, bottom: py + 0.035 };
  });
  const points = pts.map((p, i) => {
    const fx = p.format || chart.x.format || 'num2';
    const fy = p.yFormat || series[0].format || 'num2';
    const tx = fmt(fx, asFormat(fx, p.vx, p.rawX));
    const ty = fmt(fy, asFormat(fy, p.vy, p.rawY));
    const value = p.show === 'x' ? tx : p.show === 'y' ? ty : `(${tx}${pair}${ty})`;
    const named = `${p.label}${P.colon}${value}`;
    const text = p.valueOnly ? value : named;
    const [px, py] = [(p.vx - x0) / (x1 - x0), (y1 - p.vy) / (y1 - y0)];
    const wf = widthOf(text);
    const spots = [['right', 'above'], ['left', 'above'], ['right', 'below'], ['left', 'below']].map(([h, v]) => {
      const fa = h === 'right' ? px + 0.03 : px - 0.03 - wf;
      const top = v === 'above' ? py - 0.03 - 0.13 : py + 0.03;
      return { h, v, fa, fb: fa + wf, from: x0 + fa * (x1 - x0), to: x0 + (fa + wf) * (x1 - x0), top, bottom: top + 0.13 };
    });
    const costOf = (c) => (c.fa < 0 || c.fb > 1 || c.top < 0 || c.bottom > 1 ? 4 : 0)
      + (taken.some((b) => b.from < c.to && c.from < b.to && b.top < c.bottom && c.top < b.bottom) ? 2 : 0)
      + (dots.some((b, j) => j !== i && b.from < c.to && c.from < b.to && b.top < c.bottom && c.top < b.bottom) ? 2 : 0)
      + onData(c.from, c.to, c.top, c.bottom);
    const best = spots.reduce((a, c) => (costOf(c) < costOf(a) ? c : a));
    taken.push(best);
    // Both paths name the point (two points can share an x); a point shown by
    // its value alone keeps its name for the text alternative.
    return { path: `${p.path} ${p.yPath}`, axis: 'point', d: `M${X(p.vx)} ${Y(p.vy)}h0`, left: pct(p.vx), top: yPct(p.vy), h: best.h, v: best.v, text, ...(p.valueOnly ? { aria: named } : {}) };
  });

  // The shaded areas, in their order: a closed path from one end of the range
  // to the other along the first bound and back along the second (as fill
  // between), its tone, its name and, for the text alternative, its value. An
  // area with nothing to shade (an empty range) is left out.
  const fills = areas.map(({ f, i, a, b, range, raw }) => {
    const d = fillBetween([a, b], rows, range, valueAt, X, Y);
    if (!d) return null;
    const tone = FILL_TONES[f.tone] || FILL_TONES[FILL_TURN[i % FILL_TURN.length]];
    const label = nameOf(f);
    const vf = f.format || series[0].format || 'num2';
    return { path: `fill${i}`, d, color: tone.color, opacity: tone.opacity, label, text: raw === undefined ? label : `${label}${P.colon}${fmt(vf, asFormat(vf, num(raw), raw))}` };
  }).filter(Boolean);

  // Text alternative: the first and last value of each series, the shaded
  // areas with their values, then the marks.
  const xl = chart.x.label;
  const point = (s, i) => `${fmt(s.format || 'num2', asFormat(s.format, s.ys[i], s.raw[i]))}${P.open}${xl}${P.space}${fmt(chart.x.format || 'num2', asFormat(chart.x.format, rows[i].x, rows[i].r[chart.x.path]))}${P.close}`;
  const parts = series.map((s) => {
    const idx = s.ys.map((v, i) => (finite(v) ? i : -1)).filter((i) => i >= 0);
    const ends = idx.length > 1 ? [idx[0], idx[idx.length - 1]] : [idx[0]];
    return `${s.label}${P.colon}${ends.map((i) => point(s, i)).join(P.comma)}`;
  });
  for (const a of fills) parts.push(a.text);
  for (const m of shownMarks) parts.push(m.text);
  for (const p of points) parts.push(p.aria || p.text);
  const aria = parts.join(P.stop).trim() + P.stop.trim();

  return {
    lines,
    xTicks,
    yTicks,
    marks: shownMarks,
    fit: fitLine,
    legend: [...series.map((s) => ({ path: s.path, label: s.label, color: s.color, dash: s.dash })), ...(fitLine && fitLine.label ? [{ path: 'fit', label: fitLine.label, color: '#536174', dash: '6 4' }] : []),
      ...fills.map((a) => ({ path: a.path, label: a.label, color: a.color, opacity: a.opacity }))],
    aria,
    ...(pointMarks.length ? { points } : {}),
    // The shaded areas, under the marks and the lines; their names are in the legend.
    ...(chart.fills ? { fills: fills.map(({ path, d, color, opacity }) => ({ path, d, color, opacity })) } : {}),
    // The caption, when the result names it.
    ...(named(chart) ? { label: nameOf(chart) } : {}),
  };
}
