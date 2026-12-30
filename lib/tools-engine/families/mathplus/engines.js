// Family mathplus: engine functions (owned by its builder).
//
// Formula tools for school, study and everyday maths: factorials, the weekday
// of a date, percent difference, exponential growth, pyramids and surface
// areas, angle units, circle sectors, arithmetic and geometric sequences,
// p-values from z and t, percentiles and quartiles of a list, ellipses,
// expected values and 2D or 3D vectors. Pure functions; every input is checked
// here. Formulas come from standard references, named next to each engine.
// Length factors are exact by definition (NIST SP 811): 1 in = 2.54 cm,
// 1 ft = 0.3048 m.

import { EngineInputError, isIsoDate, round } from '../../core.js';
import { figure } from '../../figure.js';
import { gsNormalCdf, gsNormalInv, gsErfc, gsParseNumbers, gsPlain } from '../geomstats/engines.js';
import { nwTUpper, nwTInv, nwParseProb, nwRatio, nwLnGamma, nwBetaReg } from '../numberwork/engines.js';
import { maGcdBig, maSig } from '../maths/engines.js';
import { isoWeek } from '../../engines/everyday.js';

const err = (code, field) => new EngineInputError(code, field);
const need = (v, field, { min = -Infinity, max = Infinity, exclusiveMin, int = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw err('required', field);
  if (int && !Number.isInteger(v)) throw err('not_an_integer', field);
  if (exclusiveMin !== undefined ? v <= exclusiveMin : v < min) throw err('below_min', field);
  if (v > max) throw err('above_max', field);
  return v;
};
const pickOpt = (v, options, field) => {
  if (!options.includes(v)) throw err('invalid_option', field);
  return v;
};
// A quantity for the 'qty' format; never "-0".
const q = (n, u) => {
  const x = Object.is(n, -0) ? 0 : n;
  return u ? { n: x, u } : { n: x };
};
const plain = (x, dp = 6) => gsPlain(x, dp);
// 12 significant digits: keeps very small and very large values exact enough.
const sig = (x) => (x === 0 || !Number.isFinite(x) ? x : Number(x.toPrecision(12)));
const par = (x, dp = 6) => { const t = plain(x, dp); return t.startsWith('-') ? `(${t})` : t; };

export const MPL_LEN_MAX = 1e6;
export const MPL_VALUE_MAX = 1e12;
export const MPL_UNITS = { mm: 0.001, cm: 0.01, m: 1, in: 0.0254, ft: 0.3048 };
const FT = 0.3048;
const DEG = Math.PI / 180;
const unitOf = (unit) => pickOpt(unit, Object.keys(MPL_UNITS), 'unit');
const len = (v, field) => need(v, field, { exclusiveMin: 0, max: MPL_LEN_MAX });

// ---- 1. Factorial ------------------------------------------------------------------
// n! = 1 x 2 x ... x n with 0! = 1, and n!! = n x (n - 2) x ... down to 1 or 2
// with 0!! = 1 (NIST DLMF §5.4(i): Γ(n + 1) = n!). Trailing zeros by
// Legendre's formula. Stirling: n! ≈ √(2πn) (n/e)^n (DLMF §5.11(i)).

export const MPL_FACT_MAX = 1000;

// Digits in groups of three separated by spaces (ISO 80000-1 and the SI
// Brochure 5.4.4): the same in every language, so it needs no translation.
export function mplGroup(s) {
  if (s.length <= 4) return s;
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}
// A big integer as m x 10^e with up to `sig` significant digits.
export function mplSciBig(s, sig = 10) {
  if (s.length <= 1) return s;
  const head = s.slice(0, sig);
  const rest = s.slice(sig);
  let digits = head;
  // Round half up on the first dropped digit.
  if (rest && rest[0] >= '5') digits = (BigInt(head) + 1n).toString();
  let e = s.length - 1;
  if (digits.length > head.length) { e += 1; digits = digits.slice(0, sig); }
  const m = `${digits[0]}.${digits.slice(1)}`.replace(/0+$/, '').replace(/\.$/, '');
  return `${m} x 10^${e}`;
}
const factText = (s) => (s.length <= 24 ? mplGroup(s) : mplSciBig(s));
const productText = (terms) => (terms.length <= 8 ? terms.join(' x ') : `${terms.slice(0, 4).join(' x ')} x ... x ${terms.slice(-2).join(' x ')}`);

export function mplFactorial({ n }) {
  need(n, 'n', { min: 0, max: MPL_FACT_MAX, int: true });
  const facts = [1n];
  for (let k = 1; k <= n; k += 1) facts.push(facts[k - 1] * BigInt(k));
  const s = facts[n].toString();
  let dbl = 1n;
  const dTerms = [];
  for (let k = n; k > 1; k -= 2) { dbl *= BigInt(k); dTerms.push(k); }
  const ds = dbl.toString();
  let zeros = 0;
  for (let p = 5; p <= n; p *= 5) zeros += Math.floor(n / p);
  let lnF = 0;
  for (let k = 2; k <= n; k += 1) lnF += Math.log(k);
  let stirling = null;
  let stirlingError = null;
  if (n >= 1) {
    const lnS = 0.5 * Math.log(2 * Math.PI * n) + n * (Math.log(n) - 1);
    const log10S = lnS / Math.LN10;
    const e = Math.floor(log10S);
    let m = 10 ** (log10S - e);
    m = Number(m.toPrecision(7));
    stirling = m >= 10 ? `1 x 10^${e + 1}` : (e < 6 ? plain(10 ** log10S, 4) : `${m} x 10^${e}`);
    stirlingError = round((1 - Math.exp(lnS - lnF)) * 100, 4);
  }
  const terms = n <= 1 ? ['1'] : Array.from({ length: n }, (_, i) => String(n - i));
  const rows = [];
  for (let k = Math.max(0, n - 9); k <= n; k += 1) {
    const ks = facts[k].toString();
    rows.push({ k, value: factText(ks), digits: ks.length });
  }
  return {
    values: {
      value: mplGroup(s),
      sci: mplSciBig(s),
      digits: s.length,
      trailingZeros: zeros,
      product: n <= 1 ? `${n}! = 1` : `${n}! = ${productText(terms)}`,
      double: mplGroup(ds),
      doubleProduct: n <= 1 ? `${n}!! = 1` : `${n}!! = ${productText(dTerms.map(String))}`,
      doubleDigits: ds.length,
      stirling,
      stirlingError,
      rows,
    },
    assumptions: [
      '0! = 1 and 0!! = 1 by definition (the empty product).',
      'The exact value is worked out with whole number arithmetic, digit for digit; digits are grouped in threes with spaces.',
    ],
  };
}

// ---- 2. Day of the week ----------------------------------------------------------------
// Zeller's congruence for the Gregorian calendar, checked against the Julian
// Day Number (Fliegel and Van Flandern 1968; Meeus, Astronomical Algorithms,
// ch. 7). Weeks start on Monday and ISO weeks follow ISO 8601.

export const MPL_WEEKDAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const monthDays = (y, m) => [31, isLeap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
const tdiv = (a, b) => Math.trunc(a / b);
export function mplJdn(y, m, d) {
  const a = tdiv(m - 14, 12);
  return tdiv(1461 * (y + 4800 + a), 4) + tdiv(367 * (m - 2 - 12 * a), 12) - tdiv(3 * tdiv(y + 4900 + a, 100), 4) + d - 32075;
}
// ISO day number, Monday = 1 ... Sunday = 7, by Zeller's congruence.
export function mplZeller(y, m, d) {
  const mm = m < 3 ? m + 12 : m;
  const yy = m < 3 ? y - 1 : y;
  const K = yy % 100;
  const J = Math.floor(yy / 100);
  const parts = [d, Math.floor((13 * (mm + 1)) / 5), K, Math.floor(K / 4), Math.floor(J / 4), 5 * J];
  const total = parts.reduce((s, x) => s + x, 0);
  const h = total % 7; // 0 = Saturday, 1 = Sunday, ..., 6 = Friday
  return { iso: ((h + 5) % 7) + 1, h, total, parts, mm, yy, K, J };
}

export function mplWeekday({ date }) {
  if (!isIsoDate(date)) throw err('invalid_date', 'date');
  const [y, m, d] = date.split('-').map(Number);
  if (y < 1583) throw err('below_min', 'date');
  if (y > 9999) throw err('above_max', 'date');
  const z = mplZeller(y, m, d);
  const jdn = mplJdn(y, m, d);
  const fromJdn = (jdn % 7) + 1; // JDN mod 7: 0 = Monday
  if (fromJdn !== z.iso) throw new Error('weekday cross check failed');
  const t = Date.UTC(y, m - 1, d);
  const doy = Math.round((t - Date.UTC(y, 0, 1)) / 86400000) + 1;
  const [wy, w] = isoWeek(t);
  const weekday = MPL_WEEKDAYS[z.iso - 1];
  const nth = Math.floor((d - 1) / 7) + 1;
  const mlen = monthDays(y, m);
  const inMonth = nth + Math.floor((mlen - d) / 7);
  const rows = [];
  for (let yy = y + 1; yy <= 9999 && rows.length < 10; yy += 1) {
    if (m === 2 && d === 29 && !isLeap(yy)) continue;
    rows.push({ date: `${String(yy).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`, weekday: MPL_WEEKDAYS[mplZeller(yy, m, d).iso - 1] });
  }
  const zName = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'][z.h];
  return {
    values: {
      weekday,
      date,
      isoDay: z.iso,
      dayOfYear: doy,
      isoWeekDate: `${wy}-W${String(w).padStart(2, '0')}-${z.iso}`,
      nth,
      inMonth,
      jdn,
      leap: isLeap(y) ? 'leap' : 'common',
      working: `h = (${z.parts.join(' + ')}) mod 7 = ${z.total} mod 7 = ${z.h}, so ${zName}`,
      rows,
    },
    assumptions: [
      'Gregorian calendar, from 1583 on; weeks start on Monday (ISO 8601).',
      'Zeller\'s congruence counts January and February as months 13 and 14 of the year before.',
    ],
  };
}

// ---- 3. Percent difference -------------------------------------------------------------
// Percent difference = |a - b| / ((a + b) / 2) x 100, the difference over the
// mean of two values when neither is the reference; percent change =
// (new - old) / old x 100 when one is.

export function mplPercentDifference({ a, b }) {
  need(a, 'a', { min: 0, max: MPL_VALUE_MAX });
  need(b, 'b', { min: 0, max: MPL_VALUE_MAX });
  if (a + b === 0) throw err('division_by_zero', 'b');
  const diff = Math.abs(a - b);
  const mean = (a + b) / 2;
  const pd = (diff / mean) * 100;
  const changeAB = a === 0 ? null : ((b - a) / a) * 100;
  const changeBA = b === 0 ? null : ((a - b) / b) * 100;
  const rows = [
    { step: 'Difference', working: `|${plain(a)} - ${plain(b)}| = ${plain(diff)}` },
    { step: 'Mean of the two', working: `(${plain(a)} + ${plain(b)}) / 2 = ${plain(mean)}` },
    { step: 'Percent difference', working: `${plain(diff)} / ${plain(mean)} x 100 = ${plain(pd, 4)}%` },
  ];
  if (changeAB !== null) rows.push({ step: 'Change from a to b', working: `(${plain(b)} - ${plain(a)}) / ${plain(a)} x 100 = ${plain(changeAB, 4)}%` });
  if (changeBA !== null) rows.push({ step: 'Change from b to a', working: `(${plain(a)} - ${plain(b)}) / ${plain(b)} x 100 = ${plain(changeBA, 4)}%` });
  return {
    values: {
      pd: round(pd, 4),
      diff: q(round(diff, 6)),
      mean: q(round(mean, 6)),
      changeAB: changeAB === null ? null : round(changeAB, 4),
      changeBA: changeBA === null ? null : round(changeBA, 4),
      rows,
    },
    assumptions: [
      'Percent difference treats both values alike and divides by their mean; percent change divides by the starting value, so it depends on the direction.',
    ],
  };
}

// ---- 4. Exponential growth -------------------------------------------------------------
// Discrete: x(t) = x0 (1 + r)^t. Continuous: x(t) = x0 e^(kt). Doubling time
// ln 2 / ln(1 + r) or ln 2 / k; half time with -ln(1 + r) or -k.

export const MPL_GROWTH = { rateMin: -99, rateMax: 1000, tMax: 1000 };

export function mplExpGrowth({ model = 'discrete', x0, rate, t, solve = 'value', x1 }) {
  pickOpt(model, ['discrete', 'continuous'], 'model');
  pickOpt(solve, ['value', 'rate', 't'], 'solve');
  need(x0, 'x0', { exclusiveMin: 0, max: MPL_VALUE_MAX });
  if (solve !== 'rate') need(rate, 'rate', { min: MPL_GROWTH.rateMin, max: MPL_GROWTH.rateMax });
  if (solve !== 't') need(t, 't', { min: 0, max: MPL_GROWTH.tMax });
  // Solving from a final value x1: ln(x1 / x0) = g t, with g the continuous
  // rate per period (ln(1 + r) once per period, k continuously).
  let solvedRate = null;
  let solvedT = null;
  if (solve !== 'value') {
    need(x1, 'x1', { exclusiveMin: 0, max: MPL_VALUE_MAX });
    const lf = Math.log(x1 / x0);
    if (solve === 'rate') {
      if (t === 0) throw err('below_min', 't');
      const gg = lf / t;
      solvedRate = model === 'discrete' ? Math.expm1(gg) * 100 : gg * 100;
      if (solvedRate < MPL_GROWTH.rateMin) throw err('below_min', 'x1');
      if (solvedRate > MPL_GROWTH.rateMax) throw err('above_max', 'x1');
      rate = solvedRate;
    } else {
      const gg = model === 'discrete' ? Math.log1p(rate / 100) : rate / 100;
      // Growth never comes down to a smaller value, decay never up to a larger one.
      if (lf !== 0 && (gg === 0 || Math.sign(lf) !== Math.sign(gg))) throw err(lf > 0 ? 'above_max' : 'below_min', 'x1');
      solvedT = lf === 0 ? 0 : lf / gg;
      if (solvedT > MPL_GROWTH.tMax) throw err('above_max', 'x1');
      t = solvedT;
    }
  }
  const r = rate / 100;
  const factorAt = (tt) => (model === 'discrete' ? (1 + r) ** tt : Math.exp(r * tt));
  const factor = factorAt(t);
  const x = x0 * factor;
  if (!Number.isFinite(x) || x > 1e300) throw err('above_max', 't');
  const g = model === 'discrete' ? Math.log1p(r) : r; // continuous rate per period
  const doubling = g > 0 ? Math.LN2 / g : null;
  const halving = g < 0 ? Math.LN2 / -g : null;
  const equivalent = model === 'discrete' ? Math.log1p(r) * 100 : Math.expm1(r) * 100;
  const steps = t <= 10 ? [...Array.from({ length: Math.floor(t) + 1 }, (_, i) => i), ...(Number.isInteger(t) ? [] : [t])]
    : Array.from({ length: 11 }, (_, i) => round((t * i) / 10, 4));
  const rows = steps.map((tt) => ({ t: tt, value: q(sig(x0 * factorAt(tt))), change: round((factorAt(tt) - 1) * 100, 4) }));
  // The curve for the chart: 0 to t, carried on to the doubling or half time
  // when that comes later, up to four times t (the value there is 2 x0 or x0 / 2).
  // It ends at that time as the stat shows it (4 decimals), with the value at
  // the exact time.
  const twice = doubling ?? halving;
  const shown = twice === null ? null : round(twice, 4);
  const carry = shown !== null && shown > t && shown <= 4 * Math.max(t, 1);
  const [end, endAt] = carry ? [shown, twice] : [t, t];
  const curve = end > 0 ? Array.from({ length: 41 }, (_, i) => ({ t: (end * i) / 40, value: q(sig(x0 * factorAt((endAt * i) / 40))) })) : [];
  return {
    values: {
      solvedRate: solvedRate === null ? null : round(solvedRate, 4),
      solvedT: solvedT === null ? null : round(solvedT, 4),
      curve,
      tMark: carry ? t : null,
      value: q(sig(x)),
      change: q(sig(x - x0)),
      pctChange: round((factor - 1) * 100, 4),
      factor: q(sig(factor)),
      formula: model === 'discrete' ? `x(t) = ${plain(x0)} x (1 + ${plain(r, 8)})^${plain(t, 4)}` : `x(t) = ${plain(x0)} x e^(${plain(r, 8)} x ${plain(t, 4)})`,
      equivalent: round(equivalent, 4),
      doubling: doubling === null ? null : round(doubling, 4),
      halving: halving === null ? null : round(halving, 4),
      rows,
    },
    assumptions: [
      model === 'discrete' ? 'The rate is applied once per period (compounded each period).' : 'The rate is a continuous rate: growth is compounded at every instant.',
      'The rate stays the same in every period.',
    ],
  };
}

// ---- 5. Pyramid ------------------------------------------------------------------------
// Right pyramid on a rectangular base a x b and height h: V = abh / 3; the
// slant height of the faces on side a is √(h² + (b/2)²) and on side b
// √(h² + (a/2)²); lateral area = a s_a + b s_b; lateral edge
// √(h² + (a/2)² + (b/2)²).

export function mplPyramid({ base = 'square', a, b, h, unit = 'cm' }) {
  pickOpt(base, ['square', 'rectangle'], 'base');
  const f = MPL_UNITS[unitOf(unit)];
  len(a, 'a');
  if (base === 'rectangle') len(b, 'b');
  len(h, 'h');
  const bb = base === 'square' ? a : b;
  const baseArea = a * bb;
  const volume = (baseArea * h) / 3;
  const sa = Math.hypot(h, bb / 2);
  const sb = Math.hypot(h, a / 2);
  const lateral = a * sa + bb * sb;
  const total = lateral + baseArea;
  const edge = Math.sqrt(h * h + (a / 2) ** 2 + (bb / 2) ** 2);
  const angleA = Math.atan2(h, bb / 2) / DEG;
  const angleB = Math.atan2(h, a / 2) / DEG;
  const u2 = `${unit}²`, u3 = `${unit}³`;
  const sq = base === 'square';
  const rows = [
    { step: 'Base area', working: sq ? `${plain(a)}² = ${plain(baseArea)}` : `${plain(a)} x ${plain(bb)} = ${plain(baseArea)}`, value: q(round(baseArea, 6), u2) },
    { step: 'Volume', working: `${plain(baseArea)} x ${plain(h)} / 3 = ${plain(volume)}`, value: q(round(volume, 6), u3) },
    { step: sq ? 'Slant height' : 'Slant height on side a', working: `√(${plain(h)}² + ${plain(bb / 2)}²) = ${plain(sa)}`, value: q(round(sa, 6), unit) },
  ];
  if (!sq) rows.push({ step: 'Slant height on side b', working: `√(${plain(h)}² + ${plain(a / 2)}²) = ${plain(sb)}`, value: q(round(sb, 6), unit) });
  rows.push(
    { step: 'Lateral area', working: sq ? `4 x ${plain(a)} x ${plain(sa)} / 2 = ${plain(lateral)}` : `${plain(a)} x ${plain(sa)} + ${plain(bb)} x ${plain(sb)} = ${plain(lateral)}`, value: q(round(lateral, 6), u2) },
    { step: 'Total surface area', working: `${plain(lateral)} + ${plain(baseArea)} = ${plain(total)}`, value: q(round(total, 6), u2) },
    { step: 'Lateral edge', working: `√(${plain(h)}² + ${plain(a / 2)}² + ${plain(bb / 2)}²) = ${plain(edge)}`, value: q(round(edge, 6), unit) },
  );
  return {
    values: {
      volume: q(round(volume, 6), u3),
      lateral: q(round(lateral, 6), u2),
      total: q(round(total, 6), u2),
      baseArea: q(round(baseArea, 6), u2),
      slantA: q(round(sa, 6), unit),
      slantB: sq ? null : q(round(sb, 6), unit),
      edge: q(round(edge, 6), unit),
      angleA: q(round(angleA, 4), '°'),
      angleB: sq ? null : q(round(angleB, 4), '°'),
      litres: q(round(volume * f ** 3 * 1000, 6), 'L'),
      rows,
    },
    assumptions: ['A right pyramid: the apex is straight above the centre of the base.'],
  };
}

// ---- 6. Surface area -------------------------------------------------------------------
// Sphere 4πr²; cube 6a²; cuboid 2(ab + bc + ca); cylinder 2πr(r + h); cone
// πr(r + l) with l = √(r² + h²); square pyramid a² + 2a√(h² + (a/2)²).

export const MPL_SOLIDS = ['sphere', 'cube', 'cuboid', 'cylinder', 'cone', 'pyramid'];

export function mplSurfaceArea({ shape = 'sphere', unit = 'cm', a, b, c, h }) {
  pickOpt(shape, MPL_SOLIDS, 'shape');
  const f = MPL_UNITS[unitOf(unit)];
  len(a, 'a');
  const u2 = `${unit}²`, u3 = `${unit}³`;
  const pa = plain(a);
  let total, lateral = null, base = null, volume, formula;
  const rows = [];
  if (shape === 'sphere') {
    total = 4 * Math.PI * a * a; volume = (4 / 3) * Math.PI * a ** 3; formula = 'A = 4πr²';
    rows.push({ step: 'Surface', working: `4 x π x ${pa}² = ${plain(total)}`, value: q(round(total, 6), u2) });
  } else if (shape === 'cube') {
    base = a * a; lateral = 4 * base; total = 6 * base; volume = a ** 3; formula = 'A = 6a²';
    rows.push({ step: 'One face', working: `${pa}² = ${plain(base)}`, value: q(round(base, 6), u2) }, { step: 'Six faces', working: `6 x ${plain(base)} = ${plain(total)}`, value: q(round(total, 6), u2) });
  } else if (shape === 'cuboid') {
    len(b, 'b'); len(c, 'c');
    base = a * b; lateral = 2 * c * (a + b); total = 2 * (a * b + b * c + c * a); volume = a * b * c; formula = 'A = 2(ab + bc + ca)';
    rows.push(
      { step: 'Faces a x b, b x c, c x a', working: `${pa} x ${plain(b)} = ${plain(a * b)}, ${plain(b)} x ${plain(c)} = ${plain(b * c)}, ${plain(c)} x ${pa} = ${plain(c * a)}`, value: q(round(a * b + b * c + c * a, 6), u2) },
      { step: 'Total, each face twice', working: `2 x ${plain(a * b + b * c + c * a)} = ${plain(total)}`, value: q(round(total, 6), u2) },
    );
  } else if (shape === 'cylinder') {
    len(h, 'h');
    base = Math.PI * a * a; lateral = 2 * Math.PI * a * h; total = 2 * base + lateral; volume = base * h; formula = 'A = 2πr(r + h)';
    rows.push(
      { step: 'Two circular ends', working: `2 x π x ${pa}² = ${plain(2 * base)}`, value: q(round(2 * base, 6), u2) },
      { step: 'Curved side', working: `2 x π x ${pa} x ${plain(h)} = ${plain(lateral)}`, value: q(round(lateral, 6), u2) },
      { step: 'Total', working: `${plain(2 * base)} + ${plain(lateral)} = ${plain(total)}`, value: q(round(total, 6), u2) },
    );
  } else if (shape === 'cone') {
    len(h, 'h');
    const l = Math.hypot(a, h);
    base = Math.PI * a * a; lateral = Math.PI * a * l; total = base + lateral; volume = (base * h) / 3; formula = 'A = πr(r + l), l = √(r² + h²)';
    rows.push(
      { step: 'Slant height l', working: `√(${pa}² + ${plain(h)}²) = ${plain(l)}`, value: q(round(l, 6), unit) },
      { step: 'Base', working: `π x ${pa}² = ${plain(base)}`, value: q(round(base, 6), u2) },
      { step: 'Curved side', working: `π x ${pa} x ${plain(l)} = ${plain(lateral)}`, value: q(round(lateral, 6), u2) },
      { step: 'Total', working: `${plain(base)} + ${plain(lateral)} = ${plain(total)}`, value: q(round(total, 6), u2) },
    );
  } else {
    len(h, 'h');
    const s = Math.hypot(h, a / 2);
    base = a * a; lateral = 2 * a * s; total = base + lateral; volume = (base * h) / 3; formula = 'A = a² + 2a√(h² + (a/2)²)';
    rows.push(
      { step: 'Slant height', working: `√(${plain(h)}² + ${plain(a / 2)}²) = ${plain(s)}`, value: q(round(s, 6), unit) },
      { step: 'Base', working: `${pa}² = ${plain(base)}`, value: q(round(base, 6), u2) },
      { step: 'Four triangular faces', working: `2 x ${pa} x ${plain(s)} = ${plain(lateral)}`, value: q(round(lateral, 6), u2) },
      { step: 'Total', working: `${plain(base)} + ${plain(lateral)} = ${plain(total)}`, value: q(round(total, 6), u2) },
    );
  }
  const m2 = total * f * f;
  return {
    values: {
      total: q(round(total, 6), u2),
      formula,
      lateral: lateral === null ? null : q(round(lateral, 6), u2),
      base: base === null ? null : q(round(base, 6), u2),
      volume: q(round(volume, 6), u3),
      m2: q(round(m2, 8), 'm²'),
      ft2: q(round(m2 / (FT * FT), 8), 'ft²'),
      rows,
    },
    assumptions: ['Ideal solids with flat faces and right angles where the shape has them; a cone, cylinder and pyramid stand upright (right, not oblique).'],
  };
}

// ---- 7. Angle converter ----------------------------------------------------------------
// ISO 80000-3 and the SI Brochure (Table 8): 1° = π/180 rad, 1′ = 1/60°,
// 1″ = 1/60′; 1 gon = π/200 rad (400 gon to a turn); 1 turn = 2π rad.

export const MPL_ANGLE_UNITS = ['deg', 'rad', 'pirad', 'grad', 'turn', 'arcmin', 'arcsec', 'mrad', 'dms'];
export const MPL_ANGLE_MAX = 1e9;
const TO_DEG = { deg: 1, rad: 180 / Math.PI, pirad: 180, grad: 0.9, turn: 360, arcmin: 1 / 60, arcsec: 1 / 3600, mrad: 0.18 / Math.PI };

// "π/4", "3π/2", "-π/6"; a decimal multiple of π when no small fraction fits.
export function mplPiText(deg) {
  const x = deg / 180;
  if (x === 0) return '0';
  for (let den = 1; den <= 360; den += 1) {
    const num = Math.round(x * den);
    if (num !== 0 && Math.abs(x * den - num) < 1e-9 * Math.max(1, Math.abs(num))) {
      const sign = num < 0 ? '-' : '';
      const an = Math.abs(num);
      return `${sign}${an === 1 ? '' : an}π${den === 1 ? '' : `/${den}`}`;
    }
  }
  return `${plain(x, 8)}π`;
}
// Degrees as d° m′ s″, the seconds to 2 decimals.
export function mplDms(deg) {
  const sign = deg < 0 ? '-' : '';
  const cs = Math.round(Math.abs(deg) * 360000); // hundredths of a second
  const d = Math.floor(cs / 360000);
  const m = Math.floor((cs % 360000) / 6000);
  const s = (cs % 6000) / 100;
  return `${sign}${d}° ${m}′ ${plain(s, 2)}″`;
}

export const MPL_ANGLE_TARGETS = ['deg', 'rad', 'grad', 'turn', 'arcmin', 'arcsec', 'mrad'];
const SYMBOL = { deg: '°', rad: 'rad', grad: 'gon', turn: '', arcmin: '′', arcsec: '″', mrad: 'mrad' };

export function mplAngle({ from = 'deg', value, d, m, s, to = 'rad' }) {
  pickOpt(from, MPL_ANGLE_UNITS, 'from');
  pickOpt(to, MPL_ANGLE_TARGETS, 'to');
  let deg;
  if (from === 'dms') {
    need(d, 'd', { min: -1e6, max: 1e6, int: true });
    need(m, 'm', { min: 0, max: 59, int: true });
    need(s, 's', { min: 0, max: 59.999999 });
    const mag = Math.abs(d) + m / 60 + s / 3600;
    deg = d < 0 || Object.is(d, -0) ? -mag : mag;
  } else {
    need(value, 'value', { min: -MPL_ANGLE_MAX, max: MPL_ANGLE_MAX });
    deg = value * TO_DEG[from];
  }
  const norm = ((deg % 360) + 360) % 360;
  const result = sig(deg / TO_DEG[to]);
  return {
    values: {
      result: q(Math.abs(result) < 1e-12 ? 0 : result, SYMBOL[to]),
      degrees: q(round(deg, 8), '°'),
      radians: q(round(deg * DEG, 10), 'rad'),
      piText: `${mplPiText(deg)} rad`,
      gradians: q(round(deg / 0.9, 8), 'gon'),
      turns: q(round(deg / 360, 10)),
      arcmin: q(round(deg * 60, 6), '′'),
      arcsec: q(round(deg * 3600, 4), '″'),
      mrad: q(round(deg * DEG * 1000, 6), 'mrad'),
      dms: mplDms(deg),
      normalized: q(round(Object.is(norm, -0) ? 0 : norm, 8), '°'),
    },
    assumptions: ['A full turn is 360°, 2π rad and 400 gon; 1° = 60′ (arcminutes) and 1′ = 60″ (arcseconds).'],
  };
}

// ---- 8. Circle sector ------------------------------------------------------------------
// Sector of radius r and angle θ (radians): area r²θ/2, arc rθ, chord
// 2r sin(θ/2), segment area r²(θ - sin θ)/2, sagitta r(1 - cos(θ/2)).

export function mplSector({ r, angle, angleUnit = 'deg', unit = 'cm' }) {
  pickOpt(angleUnit, ['deg', 'rad'], 'angleUnit');
  unitOf(unit);
  len(r, 'r');
  need(angle, 'angle', { exclusiveMin: 0, max: angleUnit === 'deg' ? 360 : 2 * Math.PI });
  const th = angleUnit === 'deg' ? angle * DEG : angle;
  const deg = th / DEG;
  const area = (r * r * th) / 2;
  const arc = r * th;
  const chord = 2 * r * Math.sin(th / 2);
  const segment = (r * r * (th - Math.sin(th))) / 2;
  const sagitta = r * (1 - Math.cos(th / 2));
  const u2 = `${unit}²`;
  const pr = plain(r), pt = plain(th, 6);
  const rows = [
    { step: 'Angle in radians', working: angleUnit === 'deg' ? `${plain(angle)} x π / 180 = ${pt}` : `${pt}`, value: q(round(th, 6), 'rad') },
    { step: 'Sector area', working: `${pr}² x ${pt} / 2 = ${plain(area)}`, value: q(round(area, 6), u2) },
    { step: 'Arc length', working: `${pr} x ${pt} = ${plain(arc)}`, value: q(round(arc, 6), unit) },
    { step: 'Chord', working: `2 x ${pr} x sin(${plain(th / 2)}) = ${plain(chord)}`, value: q(round(chord, 6), unit) },
    { step: 'Segment area', working: `${pr}² x (${pt} - sin ${pt}) / 2 = ${plain(segment)}`, value: q(round(segment, 6), u2) },
  ];
  return {
    values: {
      area: q(round(area, 6), u2),
      arc: q(round(arc, 6), unit),
      chord: q(round(chord, 6), unit),
      segment: q(round(segment, 6), u2),
      perimeter: q(round(2 * r + arc, 6), unit),
      sagitta: q(round(sagitta, 6), unit),
      share: round((deg / 360) * 100, 4),
      degrees: q(round(deg, 6), '°'),
      radians: q(round(th, 8), 'rad'),
      rows,
    },
    assumptions: ['The segment is the part of the sector between the chord and the arc.'],
  };
}

// ---- 9. Arithmetic and geometric sequences ------------------------------------------------
// Arithmetic: a_n = a1 + (n - 1)d, S_n = n(a1 + a_n)/2. Geometric:
// a_n = a1 r^(n - 1), S_n = a1(1 - r^n)/(1 - r) (n a1 when r = 1), and
// S∞ = a1/(1 - r) when |r| < 1.

export const MPL_SEQ = { valueMax: 1e9, ratioMax: 1000, nMax: 10000 };

// The mean Sₙ / n is a quotient and can repeat (728 / 6 = 121.333...). A mean
// that ends within 12 significant digits is kept whole, like the terms and
// sums; one that does not keeps 6 significant digits, or every digit of its
// whole part when that is longer (up to 12).
const meanSig = (x) => {
  if (x === 0 || !Number.isFinite(x)) return x;
  const digits = x.toPrecision(12).split('e')[0].replace(/[-.]/g, '').replace(/^0+/, '').replace(/0+$/, '');
  if (digits.length < 12) return sig(x);
  const whole = Math.floor(Math.log10(Math.abs(x))) + 1;
  return Number(x.toPrecision(Math.min(12, Math.max(6, whole))));
};

export function mplSequence({ kind = 'arithmetic', a1, d, r, n }) {
  pickOpt(kind, ['arithmetic', 'geometric'], 'kind');
  need(a1, 'a1', { min: -MPL_SEQ.valueMax, max: MPL_SEQ.valueMax });
  need(n, 'n', { min: 1, max: MPL_SEQ.nMax, int: true });
  const ar = kind === 'arithmetic';
  if (ar) need(d, 'd', { min: -MPL_SEQ.valueMax, max: MPL_SEQ.valueMax });
  else need(r, 'r', { min: -MPL_SEQ.ratioMax, max: MPL_SEQ.ratioMax });
  const term = (k) => (ar ? a1 + (k - 1) * d : a1 * r ** (k - 1));
  const sum = (k) => {
    if (ar) return (k * (a1 + term(k))) / 2;
    if (r === 1) return k * a1;
    return (a1 * (1 - r ** k)) / (1 - r);
  };
  const an = term(n);
  const sn = sum(n);
  const next = term(n + 1);
  if (![an, sn, next].every((x) => Number.isFinite(x) && Math.abs(x) < 1e300)) throw err('above_max', 'n');
  const show = Math.min(n, 20);
  const rows = [];
  let run = 0;
  for (let k = 1; k <= show; k += 1) { run += term(k); rows.push({ k, term: q(sig(term(k))), sum: q(sig(run)) }); }
  if (n > show) rows.push({ k: n, term: q(sig(an)), sum: q(sig(sn)) });
  const infinite = !ar && Math.abs(r) < 1 ? a1 / (1 - r) : null;
  // The working with the same 12 significant digits as the results.
  const t12 = (x) => maSig(x, 12);
  const p12 = (x) => { const t = t12(x); return t.startsWith('-') ? `(${t})` : t; };
  return {
    values: {
      term: q(sig(an)),
      sum: q(sig(sn)),
      next: q(sig(next)),
      mean: q(meanSig(sn / n)),
      formula: ar ? `a${n} = ${t12(a1)} + (${n} - 1) x ${p12(d)} = ${t12(an)}` : `a${n} = ${t12(a1)} x ${p12(r)}^${n - 1} = ${t12(an)}`,
      sumFormula: ar ? `S${n} = ${n} x (${t12(a1)} + ${t12(an)}) / 2 = ${t12(sn)}`
        : r === 1 ? `S${n} = ${n} x ${t12(a1)} = ${t12(sn)}` : `S${n} = ${t12(a1)} x (1 - ${p12(r)}^${n}) / (1 - ${p12(r)}) = ${t12(sn)}`,
      infinite: infinite === null ? null : q(sig(infinite)),
      rows,
    },
    assumptions: [ar ? 'Each term is the one before plus the common difference d.' : 'Each term is the one before times the common ratio r.'],
  };
}

// ---- 10. p-value -----------------------------------------------------------------------
// Standard normal: P(Z < z) = Φ(z) (NIST/SEMATECH e-Handbook 1.3.6.6.1).
// Student's t with ν degrees of freedom: P(T > t) = I_x(ν/2, 1/2) / 2 with
// x = ν / (ν + t²) for t ≥ 0 (Abramowitz and Stegun, Handbook of
// Mathematical Functions, 26.7; NIST/SEMATECH e-Handbook 1.3.6.6.4).
// Chi-square with k degrees of freedom: P(X > x) = Q(k/2, x/2), the
// regularized upper incomplete gamma function (A and S 26.4.19; e-Handbook
// 1.3.6.6.6). F with ν1 and ν2: P(F > f) = I_y(ν2/2, ν1/2) with
// y = ν2 / (ν2 + ν1 f) (A and S 26.6.2; e-Handbook 1.3.6.6.5).

// Regularized incomplete gamma P(a, x) and Q(a, x) = 1 - P(a, x): the series
// below a + 1, the continued fraction (modified Lentz) above (Numerical
// Recipes 6.2); each returns the smaller tail directly to keep its precision.
function gammaPQ(a, x) {
  if (x <= 0) return [0, 1];
  const lead = -x + a * Math.log(x) - nwLnGamma(a);
  if (x < a + 1) {
    let ap = a; let sum = 1 / a; let del = sum;
    for (let n = 0; n < 1e6; n += 1) { ap += 1; del *= x / ap; sum += del; if (Math.abs(del) < Math.abs(sum) * 1e-16) break; }
    const p = sum * Math.exp(lead);
    return [p, 1 - p];
  }
  const tiny = 1e-300;
  let b = x + 1 - a; let c = 1 / tiny; let d = 1 / b; let h = d;
  for (let i = 1; i < 1e6; i += 1) {
    const an = -i * (i - a); b += 2;
    d = an * d + b; if (Math.abs(d) < tiny) d = tiny;
    c = b + an / c; if (Math.abs(c) < tiny) c = tiny;
    d = 1 / d; const del = d * c; h *= del;
    if (Math.abs(del - 1) < 1e-16) break;
  }
  const q = Math.exp(lead) * h;
  return [1 - q, q];
}
// [left tail, right tail] of the chi-square and F distributions at x ≥ 0.
const chi2Tails = (x, k) => gammaPQ(k / 2, x / 2);
const fTails = (x, d1, d2) => {
  if (x <= 0) return [0, 1];
  const u = d1 * x; const right = nwBetaReg(d2 / 2, d1 / 2, d2 / (d2 + u), u / (d2 + u));
  const left = nwBetaReg(d1 / 2, d2 / 2, u / (d2 + u), d2 / (d2 + u));
  return [left, right];
};
// The x with a right tail of `tail` (side 1) or a left tail of `tail` (side 0),
// by bisection on the exact tail.
function tailInv(tails, tail, side) {
  const above = (x) => (side ? tails(x)[1] > tail : tails(x)[0] < tail);
  let lo = 0; let hi = 1;
  while (above(hi) && hi < 1e300) { lo = hi; hi *= 2; }
  for (let i = 0; i < 400 && hi - lo > 1e-13 * hi; i += 1) {
    const mid = (lo + hi) / 2;
    if (above(mid)) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

export const MPL_STAT_MAX = 1000;
export const MPL_DF_MAX = 1e7;
const ALPHAS = [0.1, 0.05, 0.01, 0.001];
const zUpper = (z) => (z > 0 ? 0.5 * gsErfc(z / Math.SQRT2) : 1 - gsNormalCdf(z));
const sciP = (p) => {
  if (p === 0) return '< 1 x 10^-300';
  const [m, e] = p.toExponential(3).split('e');
  return `${m.replace(/0+$/, '').replace(/\.$/, '')} x 10^${Number(e)}`;
};

// The chart: the density of the statistic under the null hypothesis, the area
// of the p-value as the first series (one run per tail, so two tails are two
// shaded areas) and the rest of the curve as the second; the boundaries are in
// both. A two tailed test shades the tail beyond the statistic and the tail
// with the same probability on the other side: beyond minus the statistic for
// z and t, the matching quantile for chi-square and F, as the critical values
// are found.
const lnBeta = (a, b) => nwLnGamma(a) + nwLnGamma(b) - nwLnGamma(a + b);
const MPL_PDF = {
  z: (x) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI),
  t: (x, v) => Math.exp(nwLnGamma((v + 1) / 2) - nwLnGamma(v / 2) - 0.5 * Math.log(v * Math.PI) - ((v + 1) / 2) * Math.log1p((x * x) / v)),
  chi2: (x, k) => (x > 0 ? Math.exp((k / 2 - 1) * Math.log(x) - x / 2 - (k / 2) * Math.LN2 - nwLnGamma(k / 2)) : k < 2 ? Infinity : k === 2 ? 0.5 : 0),
  f: (x, d1, d2) => (x > 0 ? Math.exp(0.5 * (d1 * Math.log(d1) + d2 * Math.log(d2)) + (d1 / 2 - 1) * Math.log(x) - ((d1 + d2) / 2) * Math.log(d1 * x + d2) - lnBeta(d1 / 2, d2 / 2)) : d1 < 2 ? Infinity : d1 === 2 ? 1 : 0),
};
// The x between lo and hi where a monotone g reaches `level`, by bisection.
function crossAt(g, level, lo, hi) {
  const rising = g(hi) > g(lo);
  for (let i = 0; i < 200 && hi - lo > 1e-12 * Math.max(1, Math.abs(hi)); i += 1) {
    const mid = (lo + hi) / 2;
    if ((g(mid) < level) === rising) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}
// The span drawn: where the curve is at least 1% of its peak, and at least -4
// to 4 for z and t (z: exactly -4 to 4, as in the z-score calculator), widened
// to show the statistic and the other end of a two tailed test, to at most 2.5
// times that span. A curve that rises without limit at 0 (chi-square with
// fewer than 2 degrees of freedom, F with fewer than 2 in the numerator) comes
// into the chart at twice its height at the median.
function mplCurve({ dist, stat, df, df2, tail, left, right, tails }) {
  const pdf = dist === 'z' ? MPL_PDF.z : dist === 't' ? (x) => MPL_PDF.t(x, df) : dist === 'chi2' ? (x) => MPL_PDF.chi2(x, df) : (x) => MPL_PDF.f(x, df, df2);
  const symmetric = dist === 'z' || dist === 't';
  let other = null;
  if (tail === 'two') other = symmetric ? -stat : left <= right ? tailInv(tails, left, 1) : tailInv(tails, right, 0);
  if (other !== null && !(Math.abs(other) < 1e12)) other = other > 0 ? Infinity : -Infinity;
  let lo; let hi; let start = null;
  if (symmetric) {
    const w = dist === 'z' ? 4 : Math.max(4, Math.sqrt(df * (100 ** (2 / (df + 1)) - 1)));
    hi = Math.min(2.5 * w, Math.max(w, Math.abs(stat) + 0.5));
    lo = -hi;
  } else {
    const mode = dist === 'chi2' ? Math.max(0, df - 2) : df > 2 ? ((df - 2) / df) * (df2 / (df2 + 2)) : 0;
    let peak;
    if (df >= 2) peak = pdf(mode);
    else {
      const median = tailInv(tails, 0.5, 1);
      peak = 2 * pdf(median);
      start = crossAt(pdf, peak, 0, median);
    }
    let far = Math.max(1, 2 * mode, start || 0);
    while (pdf(far) > peak / 100 && far < 1e12) far *= 2;
    hi = crossAt(pdf, peak / 100, Math.max(mode, start || 0), far);
    const near = mode > 0 ? crossAt(pdf, peak / 100, 0, mode) : 0;
    lo = near > 0.3 * hi ? near : 0;
    const width = hi - lo;
    for (const v of [stat, other]) {
      if (v === null || !Number.isFinite(v)) continue;
      if (v > hi && v <= lo + 2.5 * width) hi = v + 0.04 * width;
      if (v < lo && v >= hi - 2.5 * width) lo = Math.max(0, v - 0.04 * width);
    }
  }
  const places = Math.min(12, Math.max(0, 5 - Math.floor(Math.log10(hi - lo))));
  if (other !== null && Number.isFinite(other)) other = round(other, places + 2) + 0;
  const [lowEnd, highEnd] = other === null ? [stat, stat] : [Math.min(stat, other), Math.max(stat, other)];
  const shaded = (x) => (tail === 'left' ? x <= stat : tail === 'right' ? x >= stat : x <= lowEnd || x >= highEnd);
  // A cut curve starts at its first grid point, rounded up so it is never above the cut.
  const from = start === null ? lo : Math.ceil(start * 10 ** places) / 10 ** places;
  const grid = Array.from({ length: 161 }, (_, i) => round(from + ((hi - from) * i) / 160, places) + 0);
  const xs = [...new Set([...(start === null ? [] : [lo]), ...grid, ...[lowEnd, highEnd].filter((v) => v >= lo && v <= hi)])].sort((a, b) => a - b);
  const rows = xs.map((x) => {
    const d = start !== null && x < from ? NaN : pdf(x);
    const y = Number.isFinite(d) ? Number(d.toPrecision(6)) : null;
    const edge = x === lowEnd || x === highEnd;
    return { x, p: y !== null && shaded(x) ? y : null, rest: y !== null && (!shaded(x) || edge) ? y : null };
  });
  return rows;
}

export function mplPValue({ dist = 'z', stat, df, df2, tail = 'two' }) {
  pickOpt(dist, ['z', 't', 'chi2', 'f'], 'dist');
  pickOpt(tail, ['two', 'left', 'right'], 'tail');
  need(stat, 'stat', { min: -MPL_STAT_MAX, max: MPL_STAT_MAX });
  if (dist === 'chi2' || dist === 'f') {
    // Chi-square and F statistics are never negative and their tails are not
    // mirror images: each critical value is found on its own side.
    need(stat, 'stat', { min: 0, max: MPL_STAT_MAX });
    need(df, 'df', { exclusiveMin: 0, max: MPL_DF_MAX });
    if (dist === 'f') need(df2, 'df2', { exclusiveMin: 0, max: MPL_DF_MAX });
    const tails = dist === 'chi2' ? (x) => chi2Tails(x, df) : (x) => fTails(x, df, df2);
    const [left, right] = tails(stat);
    const two = Math.min(1, 2 * Math.min(left, right));
    const p = tail === 'two' ? two : tail === 'left' ? left : right;
    const upper = (a) => tailInv(tails, tail === 'two' ? a / 2 : a, 1);
    const lower = (a) => tailInv(tails, tail === 'two' ? a / 2 : a, 0);
    const critFor = (a) => (tail === 'left' ? lower(a) : upper(a));
    const rows = ALPHAS.map((a) => ({
      alpha: q(a), critical: q(round(critFor(a), 6)), lowCritical: tail === 'two' ? q(round(lower(a), 6)) : null, verdict: p <= a ? 'reject' : 'keep',
    }));
    return {
      values: {
        curve: mplCurve({ dist, stat, df, df2, tail, left, right, tails }),
        statistic: stat,
        p: q(round(p, 6)),
        pSci: p < 0.0001 ? sciP(p) : null,
        left: q(round(left, 6)),
        right: q(round(right, 6)),
        two: q(round(two, 6)),
        verdict: p <= 0.05 ? 'reject' : 'keep',
        critical: q(round(critFor(0.05), 6)),
        lowCritical: tail === 'two' ? q(round(lower(0.05), 6)) : null,
        rows,
      },
      assumptions: [
        dist === 'chi2' ? 'The test statistic follows the chi-square distribution with the degrees of freedom entered when the null hypothesis is true.' : 'The test statistic follows the F distribution with the numerator and denominator degrees of freedom entered when the null hypothesis is true.',
        'Chi-square and F tests are usually right tailed; a two tailed test rejects below the lower or above the upper critical value, each with half of α.',
      ],
    };
  }
  let right, left, crit;
  if (dist === 'z') {
    right = zUpper(stat);
    left = stat <= 0 ? 0.5 * gsErfc(-stat / Math.SQRT2) : 1 - right;
    crit = (a) => gsNormalInv(1 - a);
  } else {
    need(df, 'df', { exclusiveMin: 0, max: MPL_DF_MAX });
    const up = nwTUpper(Math.abs(stat), df);
    right = stat >= 0 ? up : 1 - up;
    left = stat <= 0 ? up : 1 - up;
    crit = (a) => nwTInv(a, df);
  }
  const two = Math.min(1, 2 * Math.min(left, right));
  const p = tail === 'two' ? two : tail === 'left' ? left : right;
  const critFor = (a) => {
    const c = crit(tail === 'two' ? a / 2 : a);
    return tail === 'left' ? -c : c;
  };
  const reject = (a) => (tail === 'two' ? Math.abs(stat) >= crit(a / 2) : tail === 'right' ? stat >= crit(a) : stat <= -crit(a));
  const rows = ALPHAS.map((a) => ({ alpha: q(a), critical: q(round(critFor(a), 6)), lowCritical: null, verdict: reject(a) ? 'reject' : 'keep' }));
  return {
    values: {
      curve: mplCurve({ dist, stat, df, tail }),
      statistic: stat,
      p: q(round(p, 6)),
      pSci: p < 0.0001 ? sciP(p) : null,
      left: q(round(left, 6)),
      right: q(round(right, 6)),
      two: q(round(two, 6)),
      verdict: p <= 0.05 ? 'reject' : 'keep',
      critical: q(round(critFor(0.05), 6)),
      lowCritical: null,
      rows,
    },
    assumptions: [
      dist === 'z' ? 'The test statistic follows the standard normal distribution when the null hypothesis is true.' : 'The test statistic follows Student\'s t distribution with the degrees of freedom entered when the null hypothesis is true.',
      'A two tailed test rejects the null hypothesis when the size of the statistic is at least the critical value; a one tailed test looks at one side only.',
    ],
  };
}

// ---- 11. Percentile --------------------------------------------------------------------
// Sample quantiles (Hyndman and Fan 1996): 'inc' is definition 7, position
// 1 + (n - 1)p, as Excel PERCENTILE.INC and R; 'exc' is definition 6, position
// (n + 1)p, as Excel PERCENTILE.EXC and the NIST/SEMATECH e-Handbook 7.2.6.2;
// 'nearest' is the nearest rank ⌈pn⌉ (definition 1).

export const MPL_PCT_METHODS = ['inc', 'exc', 'nearest'];

// Value at the share p (0 to 1) of sorted values, with its 1-based position.
export function mplQuantile(xs, p, method) {
  const n = xs.length;
  if (method === 'nearest') {
    const k = Math.max(1, Math.ceil(p * n - 1e-12));
    return { value: xs[k - 1], pos: k, clamped: false };
  }
  let h = method === 'inc' ? 1 + (n - 1) * p : (n + 1) * p;
  let clamped = false;
  if (h < 1) { h = 1; clamped = true; }
  if (h > n) { h = n; clamped = true; }
  const lo = Math.floor(h + 1e-12);
  const frac = h - lo;
  const value = lo >= n ? xs[n - 1] : xs[lo - 1] + (frac > 1e-12 ? frac * (xs[lo] - xs[lo - 1]) : 0);
  return { value, pos: h, clamped };
}
// Percentile rank of x: the inverse of the chosen method (0 to 100).
export function mplPercentRank(xs, x, method) {
  const n = xs.length;
  const below = xs.filter((v) => v < x).length;
  const equal = xs.filter((v) => v === x).length;
  if (method === 'nearest') return ((below + equal) / n) * 100;
  if (x <= xs[0] && equal === 0) return 0;
  if (x >= xs[n - 1] && equal === 0) return 100;
  let pos; // 1-based position in the sorted list
  if (equal > 0) pos = below + 1;
  else pos = below + (x - xs[below - 1]) / (xs[below] - xs[below - 1]);
  const p = method === 'inc' ? (pos - 1) / (n - 1) : pos / (n + 1);
  return Math.min(100, Math.max(0, p * 100));
}

export function mplPercentile({ numbers, mode = 'value', p, x, method = 'inc' }) {
  pickOpt(mode, ['value', 'rank'], 'mode');
  pickOpt(method, MPL_PCT_METHODS, 'method');
  const xs = gsParseNumbers(numbers, 'numbers', 2).sort((u, v) => u - v);
  const n = xs.length;
  let answer, valueAt = null, rank = null, position = null, clamped = false;
  if (mode === 'value') {
    need(p, 'p', { min: 0, max: 100 });
    const r = mplQuantile(xs, p / 100, method);
    valueAt = r.value; position = r.pos; clamped = r.clamped;
    answer = q(round(r.value, 6));
  } else {
    need(x, 'x', { min: -MPL_VALUE_MAX, max: MPL_VALUE_MAX });
    rank = mplPercentRank(xs, x, method);
    answer = q(round(rank, 4), '%');
  }
  const xv = mode === 'rank' ? x : valueAt;
  const below = xs.filter((v) => v < xv).length;
  const atOrBelow = xs.filter((v) => v <= xv).length;
  const table = [10, 25, 50, 75, 90].map((pp) => ({ pct: pp, value: q(round(mplQuantile(xs, pp / 100, method).value, 6)) }));
  const assumptions = [{
    inc: 'Linear interpolation between closest ranks at position 1 + (n - 1)p, as Excel PERCENTILE.INC.',
    exc: 'Linear interpolation at position (n + 1)p, as Excel PERCENTILE.EXC and the NIST e-Handbook.',
    nearest: 'Nearest rank: the value at position ⌈pn⌉ of the sorted list, no interpolation.',
  }[method]];
  if (clamped) assumptions.push('The position falls outside the list, so the smallest or the largest value is used.');
  return {
    values: {
      answer,
      valueAt: valueAt === null ? null : q(round(valueAt, 6)),
      rank: rank === null ? null : round(rank, 4),
      position: position === null ? null : q(round(position, 6)),
      shareBelow: round((below / n) * 100, 4),
      shareAtOrBelow: round((atOrBelow / n) * 100, 4),
      count: n,
      min: q(xs[0]),
      max: q(xs[n - 1]),
      sorted: xs.length <= 60 ? xs.map((v) => plain(v)).join(', ') : `${xs.slice(0, 60).map((v) => plain(v)).join(', ')}, ...`,
      rows: table,
    },
    assumptions,
  };
}

// ---- 12. Quartiles ---------------------------------------------------------------------
// 'inc' and 'exc' are Hyndman and Fan definitions 7 and 6 at p = 0.25, 0.5,
// 0.75 (Excel QUARTILE.INC and QUARTILE.EXC); 'halves' takes the medians of
// the lower and upper halves leaving the median out when n is odd; 'tukey'
// keeps it in (Tukey's hinges). Fences at 1.5 and 3 x IQR beyond the quartiles
// (NIST/SEMATECH e-Handbook 7.1.6).

export const MPL_QUARTILE_METHODS = ['inc', 'exc', 'halves', 'tukey'];
const medianOf = (s) => { const n = s.length, k = Math.floor(n / 2); return n % 2 ? s[k] : (s[k - 1] + s[k]) / 2; };
export function mplQuartileSet(xs, method) {
  const n = xs.length;
  if (method === 'inc' || method === 'exc') {
    const at = (pp) => mplQuantile(xs, pp, method).value;
    return { q1: at(0.25), q2: at(0.5), q3: at(0.75) };
  }
  const half = method === 'halves' ? Math.floor(n / 2) : Math.ceil(n / 2);
  return { q1: medianOf(xs.slice(0, half)), q2: medianOf(xs), q3: medianOf(xs.slice(n - half)) };
}

// The box plot (output.figure), values to scale along the axis: the box from
// Q1 to Q3 with the median, the whiskers to the furthest values inside the
// 1.5 x IQR fences, the fences as dashed lines, outliers as red dots (far out
// ones, beyond 3 x IQR, larger), and an axis with round ticks over the values
// and the fences. Heights are in steps (u) of about one pixel at the drawing's
// scale, with room for the labels down to three quarters of that: Q1 below the
// box's left end and Q3 below its right end, so that they never meet however
// close they are, Q2 above the box, and each fence's label at the top of its
// line, the upper fence one row higher, so that the two never meet either.
function mplBoxPlot(xs, q1, q2, q3, lf, uf, lo, uo) {
  const lowV = Math.min(xs[0], lf); const highV = Math.max(xs[xs.length - 1], uf);
  const R = highV - lowV || Math.max(Math.abs(highV) * 0.2, 1);
  const a = (highV - lowV ? lowV : lowV - R / 2) - 0.05 * R; const b = a + 1.1 * R;
  const raw = R / 5; const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].find((m) => m * mag >= raw - 1e-12) * mag;
  const ticks = [];
  for (let t = Math.ceil(a / step - 1e-9) * step; t <= b + step * 1e-9 && ticks.length < 12; t += step) ticks.push(Number(t.toPrecision(12)));
  const v = (x) => ({ value: { n: round(x, 6) }, format: 'qty' });
  const u = R / 250;
  const y1 = 32 * u; const h = 20 * u; const ym = y1 + h / 2; const top = 82 * u; const top2 = 108 * u;
  const inside = xs.filter((x) => x >= lf && x <= uf);
  const wl = inside.length ? inside[0] : q1; const wh = inside.length ? inside[inside.length - 1] : q3;
  const mild = xs.filter((x) => (x < lf && x >= lo) || (x > uf && x <= uo));
  const far = xs.filter((x) => x < lo || x > uo);
  const outs = [...new Set([...mild, ...far])];
  const flat = q3 - q1 === 0;
  return figure({
    shapes: [
      { type: 'line', from: [a, 0], to: [b, 0], style: 'thin' },
      ...ticks.map((t) => ({ type: 'line', from: [t, 0], to: [t, -4 * u], style: 'thin' })),
      ...(flat ? [] : [{ type: 'line', from: [lf, 2 * u], to: [lf, top], style: 'dashed' }, { type: 'line', from: [uf, 2 * u], to: [uf, top2], style: 'dashed' }]),
      { type: 'line', from: [wl, ym], to: [q1, ym], style: 'outline' },
      { type: 'line', from: [q3, ym], to: [wh, ym], style: 'outline' },
      ...[wl, wh].map((x) => ({ type: 'line', from: [x, ym - h / 4], to: [x, ym + h / 4], style: 'outline' })),
      { type: 'rect', at: [q1, y1], w: q3 - q1, h, style: 'fill' },
      { type: 'line', from: [q2, y1], to: [q2, y1 + h], style: 'outline' },
      ...(mild.length ? [{ type: 'dots', points: mild.map((x) => [x, ym]), size: 3, style: 'solidAlert' }] : []),
      ...(far.length ? [{ type: 'dots', points: far.map((x) => [x, ym]), size: 4.5, style: 'solidAlert' }] : []),
    ],
    labels: [
      ...ticks.map((t) => ({ at: [t, -4 * u], dir: 's', gap: 2, fixed: true, style: 'small', aria: false, ...v(t) })),
      ...(flat
        ? [{ at: [q2, y1 + h], dir: 'n', gap: 3, text: 'Q1 = Q2 = Q3', ...v(q2) }]
        : [
          { at: [q2, y1 + h], dir: 'n', gap: 3, inside: true, text: 'Q2', join: 'space', ...v(q2) },
          { at: [q1, y1], dir: 'sw', gap: 3, inside: true, text: 'Q1', join: 'space', ...v(q1) },
          { at: [q3, y1], dir: 'se', gap: 3, inside: true, text: 'Q3', join: 'space', ...v(q3) },
          { at: [lf, top], dir: 'ne', gap: 3, inside: true, word: 'lowerFence', join: 'space', style: 'muted', ...v(lf) },
          { at: [uf, top2], dir: 'nw', gap: 3, inside: true, word: 'upperFence', join: 'space', style: 'muted', ...v(uf) },
        ]),
      ...(outs.length <= 6 ? outs.map((x) => ({ at: [x, ym], dir: 'n', gap: 6, style: 'small', optional: true, aria: false, ...v(x) })) : []),
    ],
    note: 'axis',
    aria: [
      { text: 'Q1', ...v(q1) }, { text: 'Q2', ...v(q2) }, { text: 'Q3', ...v(q3) },
      { word: 'lowerFence', ...v(lf) }, { word: 'upperFence', ...v(uf) },
      { word: 'lowWhisker', ...v(wl) }, { word: 'highWhisker', ...v(wh) },
      outs.length ? { word: 'outliers', value: outs.length, format: 'int' } : { word: 'noOutliers' },
    ],
  });
}

export function mplQuartiles({ numbers, method = 'inc' }) {
  pickOpt(method, MPL_QUARTILE_METHODS, 'method');
  const xs = gsParseNumbers(numbers, 'numbers', 3).sort((u, v) => u - v);
  const n = xs.length;
  const { q1, q2, q3 } = mplQuartileSet(xs, method);
  const iqr = q3 - q1;
  const lf = q1 - 1.5 * iqr, uf = q3 + 1.5 * iqr;
  const lo = q1 - 3 * iqr, uo = q3 + 3 * iqr;
  const outliers = xs.filter((v) => v < lf || v > uf);
  const far = xs.filter((v) => v < lo || v > uo);
  const rows = MPL_QUARTILE_METHODS.map((m) => {
    const s = mplQuartileSet(xs, m);
    return { method: m, q1: q(round(s.q1, 6)), q2: q(round(s.q2, 6)), q3: q(round(s.q3, 6)), iqr: q(round(s.q3 - s.q1, 6)) };
  });
  return {
    values: {
      // Written out as given; the decimal mark follows the language (unitPair).
      summary: `Q1 ${plain(q1)}; Q2 ${plain(q2)}; Q3 ${plain(q3)}`,
      iqr: q(round(iqr, 6)),
      q1: q(round(q1, 6)),
      q2: q(round(q2, 6)),
      q3: q(round(q3, 6)),
      lowerFence: q(round(lf, 6)),
      upperFence: q(round(uf, 6)),
      outerLower: q(round(lo, 6)),
      outerUpper: q(round(uo, 6)),
      outlierCount: outliers.length,
      outliers: outliers.length ? outliers.map((v) => plain(v)).join(', ') : null,
      farOut: far.length ? far.map((v) => plain(v)).join(', ') : null,
      min: q(xs[0]),
      max: q(xs[n - 1]),
      count: n,
      rows,
      figure: mplBoxPlot(xs, q1, q2, q3, lf, uf, lo, uo),
    },
    assumptions: [
      {
        inc: 'Quartiles by linear interpolation at position 1 + (n - 1)p, as Excel QUARTILE.INC.',
        exc: 'Quartiles by linear interpolation at position (n + 1)p, as Excel QUARTILE.EXC; a position outside the list uses the smallest or largest value.',
        halves: 'Q1 and Q3 are the medians of the lower and upper halves, with the median left out of both halves when the count is odd.',
        tukey: 'Tukey\'s hinges: Q1 and Q3 are the medians of the lower and upper halves, with the median kept in both halves when the count is odd.',
      }[method],
      'Outliers lie more than 1.5 x IQR below Q1 or above Q3; far out values more than 3 x IQR.',
    ],
  };
}

// ---- 13. Ellipse -----------------------------------------------------------------------
// Area πab. Perimeter: Ramanujan's second approximation
// π(a + b)(1 + 3λ²/(10 + √(4 - 3λ²))), λ = (a - b)/(a + b) (NIST DLMF
// §19.9(i)), and the exact 4aE(e) by the arithmetic geometric mean (DLMF
// §19.8(i)). Eccentricity e = √(1 - b²/a²); foci at ±c with c = √(a² - b²).

// Complete elliptic integral of the second kind E(k) by the AGM.
export function mplEllipticE(k) {
  let a = 1, g = Math.sqrt(1 - k * k), c = k;
  let sum = (c * c) / 2;
  let pow = 0.5;
  for (let i = 0; i < 60 && Math.abs(c) > 1e-17; i += 1) {
    const an = (a + g) / 2;
    c = (a - g) / 2;
    g = Math.sqrt(a * g);
    a = an;
    pow *= 2;
    sum += pow * c * c;
  }
  return (Math.PI / (2 * a)) * (1 - sum);
}

export function mplEllipse({ a, b, unit = 'cm' }) {
  unitOf(unit);
  len(a, 'a'); len(b, 'b');
  const A = Math.max(a, b), B = Math.min(a, b);
  const area = Math.PI * A * B;
  const lam = (A - B) / (A + B);
  const l2 = lam * lam;
  const ram2 = Math.PI * (A + B) * (1 + (3 * l2) / (10 + Math.sqrt(4 - 3 * l2)));
  const e = Math.sqrt(1 - (B / A) ** 2);
  const exact = 4 * A * mplEllipticE(e);
  const c = Math.sqrt(A * A - B * B);
  const u2 = `${unit}²`;
  const pc = plain(c);
  const rows = [
    { step: 'Area', working: `π x ${plain(A)} x ${plain(B)} = ${plain(area)}`, value: q(round(area, 6), u2) },
    { step: 'λ = (a - b) / (a + b)', working: `(${plain(A)} - ${plain(B)}) / (${plain(A)} + ${plain(B)}) = ${plain(lam, 8)}`, value: q(round(lam, 8)) },
    { step: 'Ramanujan perimeter', working: `π x ${plain(A + B)} x (1 + 3 x ${plain(l2, 8)} / (10 + √(4 - 3 x ${plain(l2, 8)}))) = ${plain(ram2)}`, value: q(round(ram2, 6), unit) },
    { step: 'Focal distance c', working: `√(${plain(A)}² - ${plain(B)}²) = ${pc}`, value: q(round(c, 6), unit) },
    { step: 'Eccentricity', working: `${pc} / ${plain(A)} = ${plain(e, 8)}`, value: q(round(e, 8)) },
  ];
  return {
    values: {
      area: q(round(area, 6), u2),
      perimeter: q(round(ram2, 6), unit),
      exact: q(round(exact, 6), unit),
      eccentricity: q(round(e, 8)),
      c: q(round(c, 6), unit),
      foci: c === 0 ? 'Both at the centre (a circle)' : `(-${pc}, 0) and (${pc}, 0)`,
      major: q(round(2 * A, 6), unit),
      minor: q(round(2 * B, 6), unit),
      latus: q(round((2 * B * B) / A, 6), unit),
      flattening: q(round((A - B) / A, 8)),
      rows,
    },
    assumptions: ['a and b are the semi axes (half the longest and half the shortest width); the larger is taken as the semi major axis a, lying along the x axis with the centre at (0, 0).'],
  };
}

// ---- 14. Expected value ----------------------------------------------------------------
// E[X] = Σ x p, Var(X) = Σ (x - E[X])² p, SD = √Var (any probability
// textbook; NIST/SEMATECH e-Handbook 1.3.6.4 for discrete distributions).

export const MPL_EV_MAX_ITEMS = 200;
function parseProbList(text, field) {
  if (typeof text !== 'string' || !text.trim()) throw err('required', field);
  const decimalComma = text.includes(';');
  const toks = text.split(decimalComma ? /[\s;]+/ : /[\s,]+/).filter(Boolean).map((t) => (decimalComma ? t.replace(',', '.') : t));
  if (toks.length > MPL_EV_MAX_ITEMS) throw err('too_many_items', field);
  return toks.map((t) => nwParseProb(t, field));
}

export function mplExpectedValue({ outcomes, probs }) {
  const xs = gsParseNumbers(outcomes, 'outcomes', 1);
  if (xs.length > MPL_EV_MAX_ITEMS) throw err('too_many_items', 'outcomes');
  const ps = parseProbList(probs, 'probs');
  if (ps.length < xs.length) throw err('too_few_items', 'probs');
  if (ps.length > xs.length) throw err('too_many_items', 'probs');
  // Exact sum of the probabilities as a fraction.
  let sn = 0n, sd = 1n;
  for (const p of ps) {
    sn = sn * p.d + p.n * sd; sd *= p.d;
    const g = maGcdBig(sn, sd) || 1n;
    sn /= g; sd /= g;
  }
  if (sn === 0n) throw err('division_by_zero', 'probs');
  const sum = nwRatio(sn, sd);
  const exact = sn === sd;
  const w = ps.map((p) => Number(p.n) / Number(p.d) / sum);
  const mu = xs.reduce((s, x, i) => s + x * w[i], 0);
  const ex2 = xs.reduce((s, x, i) => s + x * x * w[i], 0);
  const v = xs.reduce((s, x, i) => s + (x - mu) ** 2 * w[i], 0);
  const rows = xs.map((x, i) => ({ x: q(x), p: q(round(w[i], 8)), xp: q(round(x * w[i], 8)), dev: q(round((x - mu) ** 2 * w[i], 8)) }));
  const assumptions = ['The outcomes are exclusive and the list covers every outcome.'];
  if (!exact) assumptions.push('The probabilities do not add up to 1, so each one is divided by their sum before the results are worked out.');
  return {
    values: {
      ev: q(round(mu, 8)),
      variance: q(round(v, 8)),
      sd: q(round(Math.sqrt(v), 8)),
      ex2: q(round(ex2, 8)),
      sumP: q(round(sum, 10)),
      check: exact ? 'ok' : 'scaled',
      count: xs.length,
      rows,
    },
    assumptions,
  };
}

// ---- 15. Vectors -----------------------------------------------------------------------
// |A| = √(Σ a_i²); A · B = Σ a_i b_i; A x B = (a2b3 - a3b2, a3b1 - a1b3,
// a1b2 - a2b1); angle = arccos(A · B / (|A||B|)); scalar projection of A on
// B = A · B / |B|.

export const MPL_VEC_MAX = 1e9;
const vtext = (v) => `(${v.map((x) => plain(x)).join(', ')})`;

export function mplVector({ dim = '3', ax, ay, az, bx, by, bz }) {
  pickOpt(dim, ['2', '3'], 'dim');
  const three = dim === '3';
  const c = (v, f) => need(v, f, { min: -MPL_VEC_MAX, max: MPL_VEC_MAX });
  const A = [c(ax, 'ax'), c(ay, 'ay')];
  const B = [c(bx, 'bx'), c(by, 'by')];
  if (three) { A.push(c(az, 'az')); B.push(c(bz, 'bz')); }
  const A3 = three ? A : [...A, 0], B3 = three ? B : [...B, 0];
  const dot = A.reduce((s, x, i) => s + x * B[i], 0);
  const magA = Math.hypot(...A), magB = Math.hypot(...B);
  const cross = [A3[1] * B3[2] - A3[2] * B3[1], A3[2] * B3[0] - A3[0] * B3[2], A3[0] * B3[1] - A3[1] * B3[0]];
  const crossMag = Math.hypot(...cross);
  const both = magA > 0 && magB > 0;
  const cosT = both ? Math.max(-1, Math.min(1, dot / (magA * magB))) : null;
  // atan2 of |A x B| and A · B keeps small angles accurate.
  const angle = both ? Math.atan2(crossMag, dot) : null;
  const tol = 1e-12 * (magA * magB || 1);
  let relation = 'general';
  if (!both) relation = 'zero';
  else if (Math.abs(dot) <= tol) relation = 'perpendicular';
  else if (crossMag <= tol) relation = dot > 0 ? 'parallel' : 'opposite';
  const sum = A.map((x, i) => x + B[i]);
  const diff = A.map((x, i) => x - B[i]);
  return {
    values: {
      dot: q(round(dot, 8)),
      magA: q(round(magA, 8)),
      magB: q(round(magB, 8)),
      angle: angle === null ? null : q(round(angle / DEG, 6), '°'),
      angleRad: angle === null ? null : q(round(angle, 8), 'rad'),
      cos: cosT === null ? null : q(round(cosT, 8)),
      cross: vtext(cross.map((x) => round(x, 8))),
      crossMag: q(round(crossMag, 8)),
      triangle: q(round(crossMag / 2, 8)),
      sum: vtext(sum.map((x) => round(x, 8))),
      diff: vtext(diff.map((x) => round(x, 8))),
      unitA: magA > 0 ? vtext(A.map((x) => round(x / magA, 6))) : null,
      unitB: magB > 0 ? vtext(B.map((x) => round(x / magB, 6))) : null,
      projection: magB > 0 ? q(round(dot / magB, 8)) : null,
      projVector: magB > 0 ? vtext(B.map((x) => round((dot / (magB * magB)) * x, 6))) : null,
      relation,
    },
    assumptions: [three ? 'Cartesian components in a right handed x, y, z system.' : 'Cartesian components in the x, y plane; the cross product points along z.'],
  };
}

export const ENGINES = {
  EVERYDAY: {
    mplFactorial, mplWeekday, mplPercentDifference, mplExpGrowth, mplPyramid, mplSurfaceArea, mplAngle,
    mplSector, mplSequence, mplPValue, mplPercentile, mplQuartiles, mplEllipse, mplExpectedValue, mplVector,
  },
};
