// Family geomstats: engine functions (owned by its builder).
//
// Descriptive statistics of a list of numbers, z-scores with the standard
// normal distribution, coordinate geometry (slope, midpoint) and plane and
// solid shapes (triangles, circles, spheres, cylinders, cones, trapezoids and
// parallelograms). Pure functions; every input is checked here. Unit factors
// are exact by definition (NIST SP 811): 1 in = 2.54 cm, 1 ft = 0.3048 m,
// 1 US gallon = 3.785411784 L.

import { EngineInputError, round } from '../../core.js';
import { figure, sideLabels } from '../../figure.js';

const need = (v, field, { min = -Infinity, max = Infinity, exclusiveMin = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new EngineInputError('required', field);
  if (exclusiveMin ? v <= min : v < min) throw new EngineInputError('below_min', field);
  if (v > max) throw new EngineInputError('above_max', field);
  return v;
};
const pos = (v, field, max = GS_LEN_MAX) => need(v, field, { min: 0, exclusiveMin: true, max });
const coord = (v, field) => need(v, field, { min: -GS_COORD_MAX, max: GS_COORD_MAX });
const oneOf = (v, list, field) => {
  if (!list.includes(v)) throw new EngineInputError('invalid_option', field);
  return v;
};

export const GS_LEN_MAX = 1e6;
export const GS_COORD_MAX = 1e9;
export const GS_VALUE_MAX = 1e12;
export const GS_MAX_VALUES = 500;
const DEG = Math.PI / 180;
const US_GAL = 3.785411784; // litres

// Plain number for working text and point labels: up to 4 decimals, no
// thousands separators (the lists use commas between values), never "-0".
export function gsPlain(x, places = 4) {
  const r = round(x, places);
  return String(Object.is(r, -0) ? 0 : r);
}
// Operand in working text: a negative number goes in brackets, (-3)².
const pw = (x) => { const t = gsPlain(x); return t.startsWith('-') ? `(${t})` : t; };
const q = (x, u) => { const n = Object.is(x, -0) ? 0 : x; return u ? { n, u } : { n }; };
const clamp1 = (x) => Math.max(-1, Math.min(1, x));

// ---- Lists of numbers ------------------------------------------------------------

// Numbers separated by commas, spaces or new lines. When the text holds a
// semicolon, semicolons and spaces separate the values and a comma is a decimal
// comma ("1,5; 2,25").
export function gsParseNumbers(text, field, minCount = 1) {
  if (typeof text !== 'string' || text.trim() === '') throw new EngineInputError('required', field);
  const decimalComma = text.includes(';');
  const tokens = text.split(decimalComma ? /[\s;]+/ : /[\s,]+/).filter(Boolean);
  if (tokens.length > GS_MAX_VALUES) throw new EngineInputError('too_many_items', field);
  const xs = tokens.map((raw) => {
    const tok = decimalComma ? raw.replace(',', '.') : raw;
    if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(tok)) throw new EngineInputError('not_a_number', field);
    const n = Number(tok);
    if (!Number.isFinite(n) || n > GS_VALUE_MAX) throw new EngineInputError('above_max', field);
    if (n < -GS_VALUE_MAX) throw new EngineInputError('below_min', field);
    return n;
  });
  if (xs.length < minCount) throw new EngineInputError('too_few_items', field);
  return xs;
}

const sumOf = (xs) => xs.reduce((a, x) => a + x, 0);
const median = (sorted) => {
  const n = sorted.length, mid = Math.floor(n / 2);
  return n % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};
const listText = (xs) => xs.map((x) => gsPlain(x, 6)).join(', ');
const SHOW_SORTED = 50;

export function gsMeanMedianMode({ numbers }) {
  const xs = gsParseNumbers(numbers, 'numbers');
  const n = xs.length;
  const sorted = [...xs].sort((a, b) => a - b);
  const sum = sumOf(xs);
  const freq = new Map();
  for (const x of sorted) freq.set(x, (freq.get(x) || 0) + 1);
  const top = Math.max(...freq.values());
  const modes = top > 1 ? [...freq].filter(([, c]) => c === top).map(([x]) => x) : [];
  const modeKind = modes.length === 0 ? 'none' : modes.length === 1 ? 'single' : 'multi';
  const rows = [...freq].map(([x, c]) => ({ value: q(round(x, 6)), count: c, share: round((c / n) * 100, 2), isMode: modes.includes(x) ? 'yes' : 'no' }));
  const assumptions = ['Every value counts once for each time it is listed.'];
  if (modeKind === 'none') assumptions.push('No value appears more than once, so the list has no mode.');
  if (modeKind === 'multi') assumptions.push('Several values share the highest count, so each of them is a mode.');
  return {
    values: {
      mean: q(round(sum / n, 6)),
      median: q(round(median(sorted), 6)),
      mode: modes.length ? listText(modes) : null,
      modeKind,
      modeCount: modes.length ? top : null,
      range: q(round(sorted[n - 1] - sorted[0], 6)),
      min: q(round(sorted[0], 6)),
      max: q(round(sorted[n - 1], 6)),
      count: n,
      sum: q(round(sum, 6)),
      sorted: n <= SHOW_SORTED ? listText(sorted) : null,
      rows,
    },
    assumptions,
  };
}

// ---- Standard deviation and variance ----------------------------------------------

export function gsStandardDeviation({ numbers, kind = 'sample' }) {
  oneOf(kind, ['sample', 'population'], 'kind');
  const xs = gsParseNumbers(numbers, 'numbers', 2);
  const n = xs.length;
  const mean = sumOf(xs) / n;
  const devs = xs.map((x) => x - mean);
  const ss = sumOf(devs.map((d) => d * d));
  const popVar = ss / n, sampleVar = ss / (n - 1);
  const popSd = Math.sqrt(popVar), sampleSd = Math.sqrt(sampleVar);
  const sd = kind === 'sample' ? sampleSd : popSd;
  const rows = xs.map((x, i) => ({ i: i + 1, x: q(round(x, 6)), dev: q(round(devs[i], 6)), sq: q(round(devs[i] * devs[i], 6)) }));
  return {
    values: {
      sd: q(round(sd, 6)),
      sampleSd: q(round(sampleSd, 6)),
      popSd: q(round(popSd, 6)),
      sampleVar: q(round(sampleVar, 6)),
      popVar: q(round(popVar, 6)),
      mean: q(round(mean, 6)),
      ss: q(round(ss, 6)),
      count: n,
      se: q(round(sampleSd / Math.sqrt(n), 6)),
      cv: Math.abs(mean) > 0 && round(mean, 12) !== 0 ? round((sd / Math.abs(mean)) * 100, 2) : null,
      rows,
    },
    assumptions: [
      'The sample standard deviation divides the sum of squared deviations by n - 1 (Bessel correction); the population one divides by n.',
    ],
  };
}

// ---- Standard normal distribution ---------------------------------------------------

// erf by its everywhere positive series, erf(x) = 2/√π e^(-x²) Σ 2^n x^(2n+1) / (1·3·5···(2n+1)),
// which has no cancellation; erfc by its continued fraction for x ≥ 3 (modified
// Lentz). Both reach about 15 significant digits.
function erfSeries(x) {
  let term = x, sum = x;
  for (let k = 1; k < 500; k++) {
    term *= (2 * x * x) / (2 * k + 1);
    sum += term;
    if (term <= sum * 1e-17) break;
  }
  return (2 / Math.sqrt(Math.PI)) * Math.exp(-x * x) * sum;
}
function erfcFraction(x) {
  const tiny = 1e-300;
  let f = x, C = x, D = 0;
  for (let k = 1; k < 5000; k++) {
    const a = k / 2;
    D = x + a * D; D = Math.abs(D) < tiny ? tiny : D;
    C = x + a / C; C = Math.abs(C) < tiny ? tiny : C;
    D = 1 / D;
    const delta = C * D;
    f *= delta;
    if (Math.abs(delta - 1) < 1e-16) break;
  }
  return Math.exp(-x * x) / (Math.sqrt(Math.PI) * f);
}
export function gsErf(x) {
  if (x < 0) return -gsErf(-x);
  return x < 3 ? erfSeries(x) : 1 - erfcFraction(x);
}
export function gsErfc(x) {
  if (x < 0) return 2 - gsErfc(-x);
  return x < 3 ? 1 - erfSeries(x) : erfcFraction(x);
}
// Φ(z), the share of the standard normal distribution below z.
export function gsNormalCdf(z) {
  return z < 0 ? 0.5 * gsErfc(-z / Math.SQRT2) : 1 - 0.5 * gsErfc(z / Math.SQRT2);
}
// Upper tail 1 - Φ(z), accurate far out in the tail.
const upper = (z) => (z > 0 ? 0.5 * gsErfc(z / Math.SQRT2) : 1 - gsNormalCdf(z));
// The z below which a share p (0 < p < 1) of the distribution lies, by bisection.
export function gsNormalInv(p) {
  let lo = -40, hi = 40;
  for (let i = 0; i < 200 && hi - lo > 1e-15; i++) {
    const mid = (lo + hi) / 2;
    if (gsNormalCdf(mid) < p) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

export const GS_PCT_MIN = 0.0001;
export const GS_PCT_MAX = 99.9999;
const PCT_TABLE = [1, 5, 10, 25, 50, 75, 90, 95, 97.5, 99];

// The chart's names for an area other than the default (below z): keys of the
// tool's terms for the caption, the shaded part and the rest.
const ZS_SHADE_NAMES = {
  above: ['chartAbove', 'onAbove', 'offAbove'],
  within: ['chartWithin', 'onWithin', 'offWithin'],
  beyond: ['chartBeyond', 'onBeyond', 'offBeyond'],
};

export function gsZScore({ mode = 'value', x, mean, sd, pct, shade = 'below' }) {
  oneOf(mode, ['value', 'percentile'], 'mode');
  oneOf(shade, ['below', 'above', 'within', 'beyond'], 'shade');
  const mu = need(mean, 'mean', { min: -GS_VALUE_MAX, max: GS_VALUE_MAX });
  const s = need(sd, 'sd', { min: 0, exclusiveMin: true, max: GS_VALUE_MAX });
  let z, value;
  if (mode === 'value') {
    value = need(x, 'x', { min: -GS_VALUE_MAX, max: GS_VALUE_MAX });
    z = (value - mu) / s;
  } else {
    const p = need(pct, 'pct', { min: GS_PCT_MIN, max: GS_PCT_MAX });
    z = gsNormalInv(p / 100);
    value = mu + z * s;
  }
  const below = gsNormalCdf(z);
  const above = upper(z);
  const tail = Math.min(below, above);
  const rows = PCT_TABLE.map((p) => {
    const zp = gsNormalInv(p / 100);
    return { pct: p, z: q(round(zp, 4)), value: q(round(mu + zp * s, 4)) };
  });
  // The chart: the standard normal curve φ(t) = e^(-t²/2) / √(2π) at 161
  // points across ±L, L = 4 or |z| + 0.5 when larger (at most 10), with z
  // itself a row (and -z, for an area within or beyond ±z). The shaded area
  // is the first series, in the rows' `below`, and the rest of the curve the
  // second, in `above` (named after the default, the share below z); the
  // edges are in both.
  const zr = round(z, 4);
  const az = Math.abs(zr);
  const L = Math.min(10, Math.max(4, az + 0.5));
  const both = shade === 'within' || shade === 'beyond';
  const ts = [...new Set([...Array.from({ length: 161 }, (_, i) => round(-L + (2 * L * i) / 160, 4) + 0), ...(az <= L ? [zr] : []), ...(both && az <= L ? [-zr + 0] : [])])].sort((t1, t2) => t1 - t2);
  const shaded = { below: (t) => t <= zr, above: (t) => t >= zr, within: (t) => Math.abs(t) <= az, beyond: (t) => Math.abs(t) >= az }[shade];
  const edge = (t) => (both ? Math.abs(t) === az : t === zr);
  const curve = ts.map((t) => {
    const h = round(Math.exp((-t * t) / 2) / Math.sqrt(2 * Math.PI), 6);
    return { t, below: shaded(t) ? h : null, above: !shaded(t) || edge(t) ? h : null };
  });
  const [chartName, onName, offName] = ZS_SHADE_NAMES[shade] || [null, null, null];
  return {
    values: {
      curve,
      chartName,
      onName,
      offName,
      z: q(round(z, 4)),
      value: q(round(value, 4)),
      // Rounded once, to the two decimals shown: 97.7250 would show as 97.73 for z = 2 (97.72%).
      below: round(below * 100, 2),
      above: round(above * 100, 2),
      between: round((1 - 2 * tail) * 100, 2),
      pTwo: q(round(2 * tail, 6)),
      pOne: q(round(tail, 6)),
      rows,
    },
    assumptions: [
      'The values are assumed to follow a normal distribution with the mean and standard deviation entered.',
    ],
  };
}

// ---- Averages ------------------------------------------------------------------------

export function gsAverages({ numbers, weights }) {
  const xs = gsParseNumbers(numbers, 'numbers');
  const n = xs.length;
  const sum = sumOf(xs);
  let ws = null;
  if (typeof weights === 'string' && weights.trim() !== '') {
    ws = gsParseNumbers(weights, 'weights');
    if (ws.length !== n) throw new EngineInputError(ws.length < n ? 'too_few_items' : 'too_many_items', 'weights');
    if (ws.some((w) => w < 0)) throw new EngineInputError('below_min', 'weights');
    if (sumOf(ws) <= 0) throw new EngineInputError('below_min', 'weights');
  }
  const allPositive = xs.every((x) => x > 0);
  const geometric = allPositive ? Math.exp(sumOf(xs.map(Math.log)) / n) : null;
  const harmonic = allPositive ? n / sumOf(xs.map((x) => 1 / x)) : null;
  const quadratic = Math.sqrt(sumOf(xs.map((x) => x * x)) / n);
  const wSum = ws ? sumOf(ws) : null;
  const weighted = ws ? sumOf(xs.map((x, i) => x * ws[i])) / wSum : null;
  const rows = xs.map((x, i) => ({
    i: i + 1, x: q(round(x, 6)),
    w: ws ? q(round(ws[i], 6)) : null,
    xw: ws ? q(round(x * ws[i], 6)) : null,
    inv: x !== 0 ? q(round(1 / x, 6)) : null,
  }));
  const assumptions = [];
  if (!allPositive) assumptions.push('The geometric and harmonic means need every value above zero, so they are not shown.');
  if (!ws) assumptions.push('Enter one weight for each value to get the weighted average.');
  return {
    values: {
      mean: q(round(sum / n, 6)),
      weighted: weighted === null ? null : q(round(weighted, 6)),
      geometric: geometric === null ? null : q(round(geometric, 6)),
      harmonic: harmonic === null ? null : q(round(harmonic, 6)),
      quadratic: q(round(quadratic, 6)),
      count: n,
      sum: q(round(sum, 6)),
      weightSum: wSum === null ? null : q(round(wSum, 6)),
      rows,
    },
    assumptions,
  };
}

// ---- Slope and line through two points -------------------------------------------

// "y = 2x + 1", "y = -0.5x - 3", "y = 4", with plain numbers.
function lineText(m, b) {
  if (m === 0) return `y = ${gsPlain(b)}`;
  const mt = m === 1 ? '' : m === -1 ? '-' : gsPlain(m, Math.abs(m) < 0.001 ? 6 : 4);
  const br = round(b, 4);
  const bt = br === 0 ? '' : br > 0 ? ` + ${gsPlain(br)}` : ` - ${gsPlain(-br)}`;
  return `y = ${mt}x${bt}`;
}
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));

export function gsSlope({ x1, y1, x2, y2 }) {
  const a = coord(x1, 'x1'), b = coord(y1, 'y1'), c = coord(x2, 'x2'), d = coord(y2, 'y2');
  if (a === c && b === d) throw new EngineInputError('above_max', 'x2');
  const dx = c - a, dy = d - b;
  const vertical = dx === 0;
  const m = vertical ? null : dy / dx;
  const intercept = vertical ? null : b - m * a;
  const angle = vertical ? 90 : Math.atan(m) / DEG;
  const dist = Math.hypot(dx, dy);
  let fraction = null;
  if (!vertical && dy !== 0 && Number.isInteger(dx) && Number.isInteger(dy) && Math.abs(dx) < 1e9 && Math.abs(dy) < 1e9) {
    const g = gcd(Math.abs(dy), Math.abs(dx));
    const sign = dx * dy < 0 ? '-' : '';
    const num = Math.abs(dy) / g, den = Math.abs(dx) / g;
    if (den !== 1) fraction = `${sign}${num}/${den}`;
  }
  const rows = [
    { what: 'rise', working: `${pw(d)} - ${pw(b)}`, value: q(round(dy, 6)) },
    { what: 'run', working: `${pw(c)} - ${pw(a)}`, value: q(round(dx, 6)) },
    { what: 'slope', working: vertical ? `${pw(dy)} / 0` : `${pw(dy)} / ${pw(dx)}`, value: vertical ? null : q(round(m, 6)) },
    { what: 'intercept', working: vertical ? '' : `${pw(b)} - ${pw(m)} x ${pw(a)}`, value: vertical ? null : q(round(intercept, 6)) },
    { what: 'distance', working: `√(${pw(dx)}² + ${pw(dy)}²)`, value: q(round(dist, 6)) },
  ];
  // The chart: the two points, the y-intercept (0, b) when x = 0 lies within
  // two runs of the points, and the line across the range shown, padded by
  // 15% on each side. Two rows with no point set that range. A vertical line
  // is drawn from below the lower point to above the higher one.
  const chart = [{ x: a, pt: b }, { x: c, pt: d }];
  let lo = Math.min(a, c), hi = Math.max(a, c);
  if (!vertical && lo - 2 * Math.abs(dx) <= 0 && hi + 2 * Math.abs(dx) >= 0) {
    chart.push({ x: 0, cut: round(intercept, 6) });
    lo = Math.min(lo, 0); hi = Math.max(hi, 0);
  }
  const pad = vertical ? Math.max(Math.abs(dy) / 2, 1) : (hi - lo) * 0.15;
  chart.push({ x: lo - pad }, { x: hi + pad });
  chart.sort((u, w) => u.x - w.x);
  const ySpan = [Math.min(b, d) - Math.abs(dy) * 0.15, Math.max(b, d) + Math.abs(dy) * 0.15];
  const fitLine = vertical ? ySpan.map((yy) => [a, round(yy, 6)]) : [lo - pad, hi + pad].map((xx) => [round(xx, 6), round(m * xx + intercept, 6)]);
  return {
    values: {
      points: chart.map((r) => ({ ...r, x: round(r.x, 6) })),
      fitLine,
      slope: vertical ? 'vertical' : gsPlain(m, 6),
      fraction,
      equation: vertical ? `x = ${gsPlain(a)}` : lineText(round(m, 6), intercept),
      intercept: vertical ? null : q(round(intercept, 6)),
      angle: q(round(angle, 4), '°'),
      grade: vertical ? null : round(m * 100, 2),
      rise: q(round(dy, 6)),
      run: q(round(dx, 6)),
      distance: q(round(dist, 6)),
      midpoint: `(${gsPlain((a + c) / 2)}, ${gsPlain((b + d) / 2)})`,
      rows,
    },
    assumptions: vertical
      ? ['The two points have the same x, so the line is vertical: its slope is undefined and it never crosses the y axis unless x is 0.']
      : ['The angle is measured from the positive x axis, counterclockwise positive, between -90° and 90°.'],
  };
}

// ---- Midpoint and endpoint -------------------------------------------------------------

export function gsMidpoint({ mode = 'midpoint', dims = '2d', x1, y1, z1, x2, y2, z2 }) {
  oneOf(mode, ['midpoint', 'endpoint'], 'mode');
  oneOf(dims, ['2d', '3d'], 'dims');
  const three = dims === '3d';
  const A = [coord(x1, 'x1'), coord(y1, 'y1'), three ? coord(z1, 'z1') : 0];
  const B = [coord(x2, 'x2'), coord(y2, 'y2'), three ? coord(z2, 'z2') : 0];
  // Midpoint mode: B is the second endpoint. Endpoint mode: B is the midpoint.
  const P = mode === 'midpoint' ? A.map((v, i) => (v + B[i]) / 2) : A.map((v, i) => 2 * B[i] - v);
  const ends = mode === 'midpoint' ? [A, B] : [A, P];
  const len = Math.hypot(ends[1][0] - ends[0][0], ends[1][1] - ends[0][1], ends[1][2] - ends[0][2]);
  const axes = three ? ['x', 'y', 'z'] : ['x', 'y'];
  const rows = axes.map((axis, i) => ({
    axis,
    working: mode === 'midpoint' ? `(${pw(A[i])} + ${pw(B[i])}) / 2` : `2 x ${pw(B[i])} - ${pw(A[i])}`,
    value: q(round(P[i], 6)),
  }));
  return {
    values: {
      point: `(${axes.map((_, i) => gsPlain(P[i])).join(', ')})`,
      x: q(round(P[0], 6)),
      y: q(round(P[1], 6)),
      z: three ? q(round(P[2], 6)) : null,
      length: q(round(len, 6)),
      half: q(round(len / 2, 6)),
      rows,
    },
    assumptions: [mode === 'midpoint'
      ? 'The midpoint is the average of the two endpoints on each axis.'
      : 'The missing endpoint lies as far beyond the midpoint as the known endpoint lies before it.'],
  };
}

// ---- Lengths in a chosen unit ---------------------------------------------------------

// Metres per unit of length.
export const GS_UNITS = { mm: 0.001, cm: 0.01, m: 1, in: 0.0254, ft: 0.3048 };
const unitOf = (unit) => {
  if (!GS_UNITS[unit]) throw new EngineInputError('invalid_option', 'unit');
  return { k: GS_UNITS[unit], l: unit, a: `${unit}²`, v: `${unit}³`, metric: ['mm', 'cm', 'm'].includes(unit) };
};
// Area in the other system: in² for a metric unit, cm² for inches or feet.
const otherArea = (area, U) => (U.metric
  ? q(round((area * U.k * U.k) / 0.00064516, 4), 'in²')
  : q(round((area * U.k * U.k) / 0.0001, 4), 'cm²'));
const litres = (vol, U) => vol * U.k ** 3 * 1000;

// ---- Right triangle ------------------------------------------------------------------------

export const GS_RIGHT_GIVEN = ['ab', 'ac', 'aA', 'bA', 'cA'];
const angleIn = (v, field, max) => need(v, field, { min: 0, exclusiveMin: true, max });

export function gsRightTriangle({ given = 'ab', unit = 'cm', a, b, c, angle }) {
  oneOf(given, GS_RIGHT_GIVEN, 'given');
  const U = unitOf(unit);
  let A, B, C, alpha;
  const work = [];
  if (given === 'ab') {
    A = pos(a, 'a'); B = pos(b, 'b');
    C = Math.hypot(A, B); alpha = Math.atan2(A, B) / DEG;
    work.push({ what: 'c', working: `√(${pw(A)}² + ${pw(B)}²)` }, { what: 'alpha', working: `atan(${pw(A)} / ${pw(B)})` });
  } else if (given === 'ac') {
    A = pos(a, 'a'); C = pos(c, 'c');
    if (A >= C) throw new EngineInputError('above_max', 'a');
    B = Math.sqrt(C * C - A * A); alpha = Math.asin(A / C) / DEG;
    work.push({ what: 'b', working: `√(${pw(C)}² - ${pw(A)}²)` }, { what: 'alpha', working: `asin(${pw(A)} / ${pw(C)})` });
  } else {
    alpha = angleIn(angle, 'angle', 89.99);
    if (alpha >= 90) throw new EngineInputError('above_max', 'angle');
    const s = Math.sin(alpha * DEG), co = Math.cos(alpha * DEG), t = Math.tan(alpha * DEG);
    if (given === 'aA') {
      A = pos(a, 'a'); C = A / s; B = A / t;
      work.push({ what: 'c', working: `${pw(A)} / sin(${pw(alpha)}°)` }, { what: 'b', working: `${pw(A)} / tan(${pw(alpha)}°)` });
    } else if (given === 'bA') {
      B = pos(b, 'b'); A = B * t; C = B / co;
      work.push({ what: 'a', working: `${pw(B)} x tan(${pw(alpha)}°)` }, { what: 'c', working: `${pw(B)} / cos(${pw(alpha)}°)` });
    } else {
      C = pos(c, 'c'); A = C * s; B = C * co;
      work.push({ what: 'a', working: `${pw(C)} x sin(${pw(alpha)}°)` }, { what: 'b', working: `${pw(C)} x cos(${pw(alpha)}°)` });
    }
  }
  const beta = 90 - alpha;
  const area = (A * B) / 2;
  const height = (A * B) / C;
  work.push(
    { what: 'beta', working: `90° - ${pw(alpha)}°` },
    { what: 'area', working: `${pw(A)} x ${pw(B)} / 2` },
    { what: 'perimeter', working: `${pw(A)} + ${pw(B)} + ${pw(C)}` },
  );
  const val = { a: q(round(A, 4), U.l), b: q(round(B, 4), U.l), c: q(round(C, 4), U.l), alpha: q(round(alpha, 4), '°'), beta: q(round(beta, 4), '°'), area: q(round(area, 4), U.a), perimeter: q(round(A + B + C, 4), U.l) };
  return {
    values: {
      ...val,
      height: q(round(height, 4), U.l),
      figure: gsRightTriangleFigure(A, B, val),
      inradius: q(round((A + B - C) / 2, 4), U.l),
      circumradius: q(round(C / 2, 4), U.l),
      rows: work.map((r) => ({ ...r, value: val[r.what] })),
    },
    assumptions: ['Sides a and b are the legs, c is the hypotenuse; angle α is opposite side a and β opposite side b, with the right angle between the legs.'],
  };
}

// The solved right triangle to scale (output.figure): the right angle at the
// origin, leg b along the x axis and leg a up the y axis, so α sits where b
// meets the hypotenuse, opposite a. Labels carry the rounded results.
function gsRightTriangleFigure(A, B, val) {
  const R = [0, 0]; const P = [B, 0]; const Q = [0, A];
  const pts = [R, P, Q];
  return figure({
    shapes: [
      { type: 'polygon', points: pts, style: 'fill' },
      { type: 'angle', at: R, from: P, to: Q, right: true, style: 'thin' },
      { type: 'angle', at: P, from: Q, to: R, style: 'thin', label: { text: 'α', value: val.alpha, format: 'qty' } },
      { type: 'angle', at: Q, from: R, to: P, style: 'thin', label: { text: 'β', value: val.beta, format: 'qty' } },
    ],
    labels: sideLabels(pts, [
      { text: 'b', value: val.b, format: 'qty' },
      { text: 'c', value: val.c, format: 'qty' },
      { text: 'a', value: val.a, format: 'qty' },
    ]),
    note: 'toScale',
    aria: [['a', val.a], ['b', val.b], ['c', val.c], ['α', val.alpha], ['β', val.beta]].map(([text, value]) => ({ text, value, format: 'qty' })),
  });
}

// ---- Any triangle ----------------------------------------------------------------------------

export const GS_TRI_GIVEN = ['sss', 'sas', 'asa', 'aas'];
const close = (x, y) => Math.abs(x - y) <= 1e-9 * Math.max(Math.abs(x), Math.abs(y));

export function gsTriangle({ given = 'sss', unit = 'cm', a, b, c, A, B, C }) {
  oneOf(given, GS_TRI_GIVEN, 'given');
  const U = unitOf(unit);
  let sa, sb, sc, ka, kb, kc;
  const work = [];
  const cosRule = (x, y, z) => Math.acos(clamp1((y * y + z * z - x * x) / (2 * y * z))) / DEG;
  if (given === 'sss') {
    sa = pos(a, 'a'); sb = pos(b, 'b'); sc = pos(c, 'c');
    const sides = [[sa, 'a'], [sb, 'b'], [sc, 'c']].sort((p, r) => r[0] - p[0]);
    if (sides[0][0] >= sides[1][0] + sides[2][0]) throw new EngineInputError('above_max', sides[0][1]);
    ka = cosRule(sa, sb, sc); kb = cosRule(sb, sc, sa); kc = 180 - ka - kb;
    work.push(
      { what: 'A', working: `acos((${pw(sb)}² + ${pw(sc)}² - ${pw(sa)}²) / (2 x ${pw(sb)} x ${pw(sc)}))` },
      { what: 'B', working: `acos((${pw(sc)}² + ${pw(sa)}² - ${pw(sb)}²) / (2 x ${pw(sc)} x ${pw(sa)}))` },
      { what: 'C', working: `180° - A - B` },
    );
  } else if (given === 'sas') {
    sa = pos(a, 'a'); sb = pos(b, 'b'); kc = angleIn(C, 'C', 179.99);
    if (kc >= 180) throw new EngineInputError('above_max', 'C');
    sc = Math.sqrt(Math.max(0, sa * sa + sb * sb - 2 * sa * sb * Math.cos(kc * DEG)));
    ka = cosRule(sa, sb, sc); kb = 180 - ka - kc;
    work.push(
      { what: 'c', working: `√(${pw(sa)}² + ${pw(sb)}² - 2 x ${pw(sa)} x ${pw(sb)} x cos(${pw(kc)}°))` },
      { what: 'A', working: `acos((b² + c² - a²) / (2bc))` },
      { what: 'B', working: `180° - A - ${pw(kc)}°` },
    );
  } else {
    ka = angleIn(A, 'A', 179.99); kb = angleIn(B, 'B', 179.99);
    if (ka + kb >= 180) throw new EngineInputError('above_max', 'B');
    kc = 180 - ka - kb;
    const sinA = Math.sin(ka * DEG), sinB = Math.sin(kb * DEG), sinC = Math.sin(kc * DEG);
    if (given === 'asa') {
      sc = pos(c, 'c');
      sa = (sc * sinA) / sinC; sb = (sc * sinB) / sinC;
      work.push(
        { what: 'C', working: `180° - ${pw(ka)}° - ${pw(kb)}°` },
        { what: 'a', working: `${pw(sc)} x sin(${pw(ka)}°) / sin(${pw(kc)}°)` },
        { what: 'b', working: `${pw(sc)} x sin(${pw(kb)}°) / sin(${pw(kc)}°)` },
      );
    } else {
      sa = pos(a, 'a');
      sb = (sa * sinB) / sinA; sc = (sa * sinC) / sinA;
      work.push(
        { what: 'C', working: `180° - ${pw(ka)}° - ${pw(kb)}°` },
        { what: 'b', working: `${pw(sa)} x sin(${pw(kb)}°) / sin(${pw(ka)}°)` },
        { what: 'c', working: `${pw(sa)} x sin(${pw(kc)}°) / sin(${pw(ka)}°)` },
      );
    }
  }
  const s = (sa + sb + sc) / 2;
  const area = Math.sqrt(Math.max(0, s * (s - sa) * (s - sb) * (s - sc)));
  if (!(area > 0)) throw new EngineInputError('above_max', given === 'sas' ? 'C' : 'a');
  work.push(
    { what: 'area', working: `√(${pw(s)} x ${pw(s - sa)} x ${pw(s - sb)} x ${pw(s - sc)})` },
    { what: 'perimeter', working: `${pw(sa)} + ${pw(sb)} + ${pw(sc)}` },
  );
  const maxAngle = Math.max(ka, kb, kc);
  const byAngle = Math.abs(maxAngle - 90) < 1e-7 ? 'right' : maxAngle > 90 ? 'obtuse' : 'acute';
  const eqAB = close(sa, sb), eqBC = close(sb, sc), eqAC = close(sa, sc);
  const bySide = eqAB && eqBC ? 'equilateral' : eqAB || eqBC || eqAC ? 'isosceles' : 'scalene';
  const val = {
    a: q(round(sa, 4), U.l), b: q(round(sb, 4), U.l), c: q(round(sc, 4), U.l),
    A: q(round(ka, 4), '°'), B: q(round(kb, 4), '°'), C: q(round(kc, 4), '°'),
    area: q(round(area, 4), U.a), perimeter: q(round(2 * s, 4), U.l),
  };
  return {
    values: {
      ...val,
      byAngle, bySide,
      ha: q(round((2 * area) / sa, 4), U.l), hb: q(round((2 * area) / sb, 4), U.l), hc: q(round((2 * area) / sc, 4), U.l),
      inradius: q(round(area / s, 4), U.l),
      circumradius: q(round((sa * sb * sc) / (4 * area), 4), U.l),
      rows: work.map((r) => ({ ...r, value: val[r.what] })),
      figure: gsTriangleFigure(sa, sb, sc, ka, kb, kc, val),
    },
    assumptions: ['Side a is opposite angle A, b opposite B and c opposite C. The area uses Heron\'s formula with the half perimeter s.'],
  };
}

// The solved triangle to scale (output.figure): side c along the x axis from
// A to B, C above it at distance b from A and angle A. Each corner carries
// its angle (a square for a right angle), each side its length.
function gsTriangleFigure(sa, sb, sc, ka, kb, kc, val) {
  const A = [0, 0]; const B = [sc, 0]; const C = [sb * Math.cos(ka * DEG), sb * Math.sin(ka * DEG)];
  const pts = [A, B, C];
  const right = (k) => Math.abs(k - 90) < 1e-7;
  const corner = (at, from, to, k, name, v) => ({ type: 'angle', at, from, to, right: right(k), style: 'thin', label: { text: name, value: v, format: 'qty' } });
  return figure({
    shapes: [
      { type: 'polygon', points: pts, style: 'fill' },
      corner(A, B, C, ka, 'A', val.A), corner(B, C, A, kb, 'B', val.B), corner(C, A, B, kc, 'C', val.C),
    ],
    labels: sideLabels(pts, [
      { text: 'c', value: val.c, format: 'qty' },
      { text: 'a', value: val.a, format: 'qty' },
      { text: 'b', value: val.b, format: 'qty' },
    ]),
    note: 'toScale',
    aria: ['a', 'b', 'c', 'A', 'B', 'C'].map((k) => ({ text: k, value: val[k], format: 'qty' })),
  });
}

// ---- Circle ----------------------------------------------------------------------------------

export function gsCircle({ known = 'r', unit = 'cm', value }) {
  oneOf(known, ['r', 'd', 'C', 'A'], 'known');
  const U = unitOf(unit);
  const v = pos(value, 'value', 1e9);
  const r = known === 'r' ? v : known === 'd' ? v / 2 : known === 'C' ? v / (2 * Math.PI) : Math.sqrt(v / Math.PI);
  const d = 2 * r, C = 2 * Math.PI * r, A = Math.PI * r * r;
  const val = { r: q(round(r, 4), U.l), d: q(round(d, 4), U.l), C: q(round(C, 4), U.l), A: q(round(A, 4), U.a) };
  const first = { r: [], d: [{ what: 'r', working: `${pw(v)} / 2` }], C: [{ what: 'r', working: `${pw(v)} / (2π)` }], A: [{ what: 'r', working: `√(${pw(v)} / π)` }] }[known];
  const rest = [
    { what: 'd', working: `2 x ${pw(r)}` },
    { what: 'C', working: `2 x π x ${pw(r)}` },
    { what: 'A', working: `π x ${pw(r)}²` },
  ].filter((x) => x.what !== known);
  return {
    values: { ...val, areaOther: otherArea(A, U), rows: [...first, ...rest].map((x) => ({ ...x, value: val[x.what] })) },
    assumptions: ['π is used to full double precision (3.141592653589793).'],
  };
}

// ---- Sphere -----------------------------------------------------------------------------------

export function gsSphere({ known = 'r', unit = 'cm', value }) {
  oneOf(known, ['r', 'd', 'V', 'S'], 'known');
  const U = unitOf(unit);
  const v = pos(value, 'value', 1e9);
  const r = known === 'r' ? v : known === 'd' ? v / 2 : known === 'V' ? Math.cbrt((3 * v) / (4 * Math.PI)) : Math.sqrt(v / (4 * Math.PI));
  const V = (4 / 3) * Math.PI * r ** 3, S = 4 * Math.PI * r * r;
  const L = litres(V, U);
  const val = { r: q(round(r, 4), U.l), d: q(round(2 * r, 4), U.l), V: q(round(V, 4), U.v), S: q(round(S, 4), U.a) };
  const first = { r: [], d: [{ what: 'r', working: `${pw(v)} / 2` }], V: [{ what: 'r', working: `∛(3 x ${pw(v)} / (4π))` }], S: [{ what: 'r', working: `√(${pw(v)} / (4π))` }] }[known];
  const rest = [
    { what: 'd', working: `2 x ${pw(r)}` },
    { what: 'V', working: `4/3 x π x ${pw(r)}³` },
    { what: 'S', working: `4 x π x ${pw(r)}²` },
  ].filter((x) => x.what !== known);
  return {
    values: {
      ...val,
      litres: q(round(L, 4), 'L'),
      usGal: q(round(L / US_GAL, 4), 'US gal'),
      circumference: q(round(2 * Math.PI * r, 4), U.l),
      rows: [...first, ...rest].map((x) => ({ ...x, value: val[x.what] })),
    },
    assumptions: ['An ideal solid sphere; for a hollow ball use the inside diameter to get the capacity.'],
  };
}

// ---- Cylinder and cone --------------------------------------------------------------------------

const radiusFrom = (measure, size) => {
  oneOf(measure, ['r', 'd'], 'measure');
  const s = pos(size, 'size');
  return measure === 'r' ? s : s / 2;
};

export function gsCylinder({ unit = 'cm', measure = 'r', size, height }) {
  const U = unitOf(unit);
  const r = radiusFrom(measure, size);
  const h = pos(height, 'height');
  const base = Math.PI * r * r, lateral = 2 * Math.PI * r * h, total = lateral + 2 * base, V = base * h;
  const L = litres(V, U);
  const val = { base: q(round(base, 4), U.a), V: q(round(V, 4), U.v), lateral: q(round(lateral, 4), U.a), total: q(round(total, 4), U.a) };
  const rows = [
    ...(measure === 'd' ? [{ what: 'r', working: `${pw(2 * r)} / 2`, value: q(round(r, 4), U.l) }] : []),
    { what: 'base', working: `π x ${pw(r)}²`, value: val.base },
    { what: 'V', working: `π x ${pw(r)}² x ${pw(h)}`, value: val.V },
    { what: 'lateral', working: `2 x π x ${pw(r)} x ${pw(h)}`, value: val.lateral },
    { what: 'total', working: `${pw(lateral)} + 2 x ${pw(base)}`, value: val.total },
  ];
  return {
    values: { ...val, litres: q(round(L, 4), 'L'), usGal: q(round(L / US_GAL, 4), 'US gal'), r: q(round(r, 4), U.l), d: q(round(2 * r, 4), U.l), rows },
    assumptions: ['A right circular cylinder: straight sides and flat circular ends. For a container, use the inside dimensions to get its capacity.'],
  };
}

export function gsCone({ unit = 'cm', measure = 'r', size, height }) {
  const U = unitOf(unit);
  const r = radiusFrom(measure, size);
  const h = pos(height, 'height');
  const slant = Math.hypot(r, h);
  const base = Math.PI * r * r, lateral = Math.PI * r * slant, total = base + lateral, V = (base * h) / 3;
  const L = litres(V, U);
  const val = { slant: q(round(slant, 4), U.l), base: q(round(base, 4), U.a), V: q(round(V, 4), U.v), lateral: q(round(lateral, 4), U.a), total: q(round(total, 4), U.a) };
  const rows = [
    ...(measure === 'd' ? [{ what: 'r', working: `${pw(2 * r)} / 2`, value: q(round(r, 4), U.l) }] : []),
    { what: 'V', working: `π x ${pw(r)}² x ${pw(h)} / 3`, value: val.V },
    { what: 'slant', working: `√(${pw(r)}² + ${pw(h)}²)`, value: val.slant },
    { what: 'base', working: `π x ${pw(r)}²`, value: val.base },
    { what: 'lateral', working: `π x ${pw(r)} x ${pw(slant)}`, value: val.lateral },
    { what: 'total', working: `${pw(base)} + ${pw(lateral)}`, value: val.total },
  ];
  return {
    values: {
      ...val,
      litres: q(round(L, 4), 'L'), usGal: q(round(L / US_GAL, 4), 'US gal'),
      r: q(round(r, 4), U.l),
      apex: q(round((2 * Math.atan(r / h)) / DEG, 4), '°'),
      rows,
    },
    assumptions: ['A right circular cone: the tip sits straight above the centre of the base.'],
  };
}

// ---- Trapezoid --------------------------------------------------------------------------------------

export function gsTrapezoid({ solve = 'area', unit = 'cm', a, b, h, area }) {
  oneOf(solve, ['area', 'height', 'base'], 'solve');
  const U = unitOf(unit);
  const A1 = pos(a, 'a');
  let B1, H, S, working;
  if (solve === 'area') {
    B1 = pos(b, 'b'); H = pos(h, 'h');
    S = ((A1 + B1) / 2) * H;
    working = `(${pw(A1)} + ${pw(B1)}) / 2 x ${pw(H)}`;
  } else if (solve === 'height') {
    B1 = pos(b, 'b'); S = pos(area, 'area', 1e12);
    H = (2 * S) / (A1 + B1);
    working = `2 x ${pw(S)} / (${pw(A1)} + ${pw(B1)})`;
  } else {
    H = pos(h, 'h'); S = pos(area, 'area', 1e12);
    B1 = (2 * S) / H - A1;
    if (!(B1 > 1e-12 * A1)) throw new EngineInputError('above_max', 'a');
    working = `2 x ${pw(S)} / ${pw(H)} - ${pw(A1)}`;
  }
  const answer = solve === 'area' ? q(round(S, 4), U.a) : solve === 'height' ? q(round(H, 4), U.l) : q(round(B1, 4), U.l);
  return {
    values: {
      answer,
      solved: solve,
      area: q(round(S, 4), U.a),
      h: q(round(H, 4), U.l),
      b: q(round(B1, 4), U.l),
      median: q(round((A1 + B1) / 2, 4), U.l),
      areaOther: otherArea(S, U),
      rows: [
        { what: solve, working, value: answer },
        { what: 'median', working: `(${pw(A1)} + ${pw(B1)}) / 2`, value: q(round((A1 + B1) / 2, 4), U.l) },
      ],
    },
    assumptions: ['Bases a and b are the two parallel sides; the height is measured at right angles between them.'],
  };
}

// ---- Parallelogram --------------------------------------------------------------------------------

export function gsParallelogram({ given = 'bh', unit = 'cm', base, height, side, angle }) {
  oneOf(given, ['bh', 'sides'], 'given');
  const U = unitOf(unit);
  const a = pos(base, 'base');
  let H, s = null, theta = null;
  const rows = [];
  if (given === 'bh') {
    H = pos(height, 'height');
    if (side !== undefined && side !== null) {
      s = pos(side, 'side');
      if (H > s) throw new EngineInputError('above_max', 'height');
      theta = Math.asin(Math.min(1, H / s)) / DEG;
      rows.push({ what: 'angle', working: `asin(${pw(H)} / ${pw(s)})`, value: q(round(theta, 4), '°') });
    }
    rows.push({ what: 'area', working: `${pw(a)} x ${pw(H)}`, value: q(round(a * H, 4), U.a) });
  } else {
    s = pos(side, 'side');
    theta = angleIn(angle, 'angle', 179.99);
    if (theta >= 180) throw new EngineInputError('above_max', 'angle');
    H = s * Math.sin(theta * DEG);
    rows.push(
      { what: 'height', working: `${pw(s)} x sin(${pw(theta)}°)`, value: q(round(H, 4), U.l) },
      { what: 'area', working: `${pw(a)} x ${pw(s)} x sin(${pw(theta)}°)`, value: q(round(a * H, 4), U.a) },
    );
  }
  const area = a * H;
  let p = null, qd = null;
  if (s !== null) {
    const cos = Math.cos(theta * DEG);
    p = Math.sqrt(a * a + s * s + 2 * a * s * cos);
    qd = Math.sqrt(Math.max(0, a * a + s * s - 2 * a * s * cos));
    rows.push(
      { what: 'perimeter', working: `2 x (${pw(a)} + ${pw(s)})`, value: q(round(2 * (a + s), 4), U.l) },
      { what: 'long', working: `√(${pw(a)}² + ${pw(s)}² + 2 x ${pw(a)} x ${pw(s)} x cos(${pw(theta)}°))`, value: q(round(p, 4), U.l) },
      { what: 'short', working: `√(${pw(a)}² + ${pw(s)}² - 2 x ${pw(a)} x ${pw(s)} x cos(${pw(theta)}°))`, value: q(round(qd, 4), U.l) },
    );
  }
  const assumptions = ['The height is measured at right angles to the base. Of the two angles of a parallelogram, the one used is between the base and the side; the other is 180° minus it.'];
  if (s === null) assumptions.push('Add the slanted side to get the perimeter, the angles and the diagonals.');
  return {
    values: {
      area: q(round(area, 4), U.a),
      height: q(round(H, 4), U.l),
      perimeter: s === null ? null : q(round(2 * (a + s), 4), U.l),
      angle: theta === null ? null : q(round(theta, 4), '°'),
      angle2: theta === null ? null : q(round(180 - theta, 4), '°'),
      long: p === null ? null : q(round(p, 4), U.l),
      short: qd === null ? null : q(round(qd, 4), U.l),
      areaOther: otherArea(area, U),
      rows,
    },
    assumptions,
  };
}

export const ENGINES = {
  EVERYDAY: {
    gsMeanMedianMode, gsStandardDeviation, gsZScore, gsAverages, gsSlope, gsMidpoint,
    gsRightTriangle, gsTriangle, gsCircle, gsSphere, gsCylinder, gsCone, gsTrapezoid, gsParallelogram,
  },
};
