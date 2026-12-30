// Family mathseq: engine functions (owned by its builder).
//
// Sequences, counting and number sense that show their working: geometric
// sequences, Fibonacci numbers, reciprocals, clock angles, Pascal's triangle,
// discrete convolution, place value, subsets, two numbers from their sum and
// product, and triangular numbers. Pure functions; every input is checked
// here. Exact arithmetic uses BigInt where a value can outgrow a double.

import { EngineInputError, round } from '../../core.js';
import { figure, textWidth } from '../../figure.js';
import { maParseFraction, maDecimal, maGcdBig, maIsqrt, maSqrtSimplify, maMixed, maFmt, maSup } from '../maths/engines.js';
import { gsParseNumbers } from '../geomstats/engines.js';

const err = (code, field) => new EngineInputError(code, field);
const need = (v, field, { min = -Infinity, max = Infinity, int = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw err('required', field);
  if (int && !Number.isInteger(v)) throw err('not_an_integer', field);
  if (v < min) throw err('below_min', field);
  if (v > max) throw err('above_max', field);
  return v;
};
const pickOpt = (v, options, field) => {
  if (!options.includes(v)) throw err('invalid_option', field);
  return v;
};

// ---- Number text ----------------------------------------------------------------

const babs = (x) => (x < 0n ? -x : x);
// Thousands separators on an integer string or BigInt ("-1234567" -> "-1,234,567").
export function xbGroup(x) {
  const s = String(x);
  const neg = s.startsWith('-');
  const body = (neg ? s.slice(1) : s).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return neg ? `-${body}` : body;
}
// Indian grouping: the last three digits, then groups of two ("12,34,56,789").
export function xbGroupIndian(digits) {
  const s = String(digits);
  if (s.length <= 3) return s;
  const head = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${head},${s.slice(-3)}`;
}
const par = (s) => (String(s).startsWith('-') ? `(${s})` : String(s));
// A plain number for lists and working: up to 10 significant digits, no
// thousands separators, never "-0".
export function xbPlain(x) {
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a >= 1e15 || a < 1e-9) return maFmt(x, 10).replace(/,/g, '');
  const r = Number(x.toPrecision(10));
  return String(Object.is(r, -0) ? 0 : r);
}

// n/d (BigInt, d > 0) in scientific notation with `sig` significant digits.
export function xbSciBig(n, d = 1n, sig = 7) {
  if (n === 0n) return '0';
  const sign = n < 0n ? '-' : '';
  const a = babs(n);
  let shift = sig - 1 - (String(a).length - String(d).length);
  const scaled = (s) => (s >= 0 ? [a * 10n ** BigInt(s), d] : [a, d * 10n ** BigInt(-s)]);
  let [num, den] = scaled(shift);
  if (num / den < 10n ** BigInt(sig - 1)) { shift += 1; [num, den] = scaled(shift); }
  let q = num / den;
  if ((num % den) * 2n >= den) q += 1n;
  if (q >= 10n ** BigInt(sig)) { q /= 10n; shift -= 1; }
  const digits = String(q);
  const mant = `${digits[0]}${digits.length > 1 ? `.${digits.slice(1)}` : ''}`.replace(/\.?0+$/, '');
  return `${sign}${mant} x 10^${sig - 1 - shift}`;
}

// ---- Exact rationals (BigInt) ---------------------------------------------------

const Q = (n, d = 1n) => {
  if (d < 0n) { n = -n; d = -d; }
  const g = maGcdBig(n, d) || 1n;
  return { n: n / g, d: d / g };
};
const qadd = (x, y) => Q(x.n * y.d + y.n * x.d, x.d * y.d);
const qsub = (x, y) => Q(x.n * y.d - y.n * x.d, x.d * y.d);
const qmul = (x, y) => Q(x.n * y.n, x.d * y.d);
const qdiv = (x, y) => Q(x.n * y.d, x.d * y.n);
const qpow = (x, k) => ({ n: x.n ** BigInt(k), d: x.d ** BigInt(k) });
const qeq = (x, y) => x.n === y.n && x.d === y.d;
const ONE = { n: 1n, d: 1n };
const bits = (x) => babs(x).toString(16).length * 4;

// Exact form: an integer (grouped, scientific past 30 digits), a short
// decimal, a fraction when both parts are short, else scientific.
export function xbShowQ(x) {
  if (x.d === 1n) return String(babs(x.n)).length <= 30 ? xbGroup(x.n) : xbSciBig(x.n);
  const e = maDecimal(x.n, x.d, 20);
  if (e.text && e.text.replace(/[-,.]/g, '').length <= 20) return e.text;
  if (String(babs(x.n)).length <= 15 && String(x.d).length <= 15) return `${x.n}/${x.d}`;
  return xbSciBig(x.n, x.d);
}
// Decimal form: rounded to 10 places, scientific when very large or small.
export function xbDecQ(x) {
  if (x.d === 1n) return xbShowQ(x);
  const e = maDecimal(x.n, x.d, 20);
  if (e.text && e.text.replace(/[-,.]/g, '').length <= 20) return e.text;
  if (bits(x.n) < 1000 && bits(x.d) < 1000) return maFmt(Number(x.n) / Number(x.d), 10);
  return xbSciBig(x.n, x.d);
}

const SUB = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉'];
const sub = (n) => String(n).split('').map((c) => SUB[Number(c)]).join('');

// ---- 1. Geometric sequence --------------------------------------------------------

const parseQ = (text, field) => {
  const x = maParseFraction(text, field);
  return Q(x.n, x.d);
};
const SHOW_TERMS = 12;
const TABLE_TERMS = 30;

export function xbGeometric({ a1, r, n }) {
  const A = parseQ(a1, 'a1');
  const R = parseQ(r, 'r');
  need(n, 'n', { min: 1, max: 1000, int: true });
  const at = xbShowQ(A);
  const rt = xbShowQ(R);
  const term = (k) => qmul(A, qpow(R, k - 1));
  const an = term(n);
  const sumTo = (k) => (qeq(R, ONE) ? qmul(A, Q(BigInt(k))) : qdiv(qmul(A, qsub(ONE, qpow(R, k))), qsub(ONE, R)));
  const sn = sumTo(n);
  const absR = { n: babs(R.n), d: R.d };
  const converges = A.n === 0n || absR.n < absR.d;
  const inf = converges ? qdiv(A, qsub(ONE, R)) : null;

  const shown = [];
  let partial = { n: 0n, d: 1n };
  const rows = [];
  for (let k = 1; k <= Math.min(n, TABLE_TERMS); k += 1) {
    const t = term(k);
    partial = qadd(partial, t);
    if (k <= SHOW_TERMS) shown.push(xbShowQ(t));
    rows.push({ k, term: xbShowQ(t), decimal: xbDecQ(t), partial: xbShowQ(partial) });
  }
  const anText = xbShowQ(an);
  const snText = xbShowQ(sn);
  const powText = xbShowQ(qpow(R, n - 1));
  const nthWorking = `a${sub(n)} = ${at} x ${par(rt)}^${n - 1} = ${at} x ${par(powText)} = ${anText}`;
  const sumWorking = qeq(R, ONE)
    ? `S${sub(n)} = n x a${sub(1)} = ${n} x ${par(at)} = ${snText}`
    : `S${sub(n)} = ${at} x (1 - ${par(rt)}^${n}) / (1 - ${par(rt)}) = ${snText}`;
  const decimalIfDifferent = (q) => { const d = xbDecQ(q); return d === xbShowQ(q) ? null : d; };
  return {
    values: {
      nth: anText,
      nthDecimal: decimalIfDifferent(an),
      sum: snText,
      sumDecimal: decimalIfDifferent(sn),
      infinite: inf ? xbShowQ(inf) : null,
      convergence: converges ? 'converges' : 'diverges',
      terms: shown.join(', ') + (n > SHOW_TERMS ? ', ...' : ''),
      explicit: `aₙ = ${at} x ${par(rt)}^(n - 1)`,
      recursive: `aₙ = ${par(rt)} x a(n - 1), with a${sub(1)} = ${at}`,
      nthWorking,
      sumWorking,
      infiniteWorking: inf ? `S = a${sub(1)} / (1 - r) = ${at} / (1 - ${par(rt)}) = ${xbShowQ(inf)}` : null,
      rows,
    },
    assumptions: ['The first term is a1 and each term is the one before times the common ratio r.', 'The arithmetic is exact; long values are shown in scientific notation.'],
  };
}

// ---- 2. Fibonacci -----------------------------------------------------------------

export const XB_FIB_MAX_N = 2000;
const FIB_DIGITS = 500;
const fibList = (n) => {
  const out = [0n, 1n];
  for (let i = 2; i <= n; i += 1) out.push(out[i - 1] + out[i - 2]);
  return out.slice(0, n + 1);
};
const ratioText = (a, b) => (b === 0n ? null : (Number((a * 10n ** 12n) / b) / 1e12).toFixed(10));
// A non negative whole number typed as text (commas and spaces allowed).
export function xbParseWhole(text, field, maxDigits = FIB_DIGITS) {
  if (typeof text === 'number') text = String(text);
  if (typeof text !== 'string' || !text.trim()) throw err('required', field);
  const s = text.replace(/[\s,_]/g, '');
  if (/^-\d/.test(s)) throw err('negative_value', field);
  if (/^\+?\d*\.\d+$/.test(s)) {
    if (/^\+?\d*\.0+$/.test(s)) return BigInt(s.split('.')[0].replace('+', '') || '0');
    throw err('not_an_integer', field);
  }
  if (!/^\+?\d+$/.test(s)) throw err('not_a_number', field);
  const d = s.replace('+', '').replace(/^0+(?=\d)/, '');
  if (d.length > maxDigits) throw err('above_max', field);
  return BigInt(d);
}

export function xbFibonacci({ mode = 'nth', n = 20, number = '144' }) {
  pickOpt(mode, ['nth', 'check'], 'mode');
  const row = (fs, k) => ({ k, value: xbGroup(fs[k]), ratio: k >= 2 ? ratioText(fs[k], fs[k - 1]) : null });
  if (mode === 'nth') {
    need(n, 'n', { min: 0, max: XB_FIB_MAX_N, int: true });
    const fs = fibList(n + 2);
    const v = fs[n];
    const from = n <= 40 ? 0 : n - 19;
    const rows = [];
    for (let k = from; k <= n; k += 1) rows.push(row(fs, k));
    return {
      values: {
        headline: `F(${n}) = ${xbGroup(v)}`,
        value: xbGroup(v),
        digits: String(v).length,
        parity: v % 2n === 0n ? 'even' : 'odd',
        sum: xbGroup(fs[n + 2] - 1n),
        ratio: n >= 2 ? ratioText(fs[n], fs[n - 1]) : null,
        list: fs.slice(0, Math.min(n, 20) + 1).map(String).join(', ') + (n > 20 ? ', ...' : ''),
        working: n >= 2 ? `F(${n}) = F(${n - 1}) + F(${n - 2}) = ${xbGroup(fs[n - 1])} + ${xbGroup(fs[n - 2])} = ${xbGroup(v)}` : `F(${n}) = ${v} by definition`,
        index: null, below: null, above: null, test: null,
        rows,
      },
      assumptions: ['The sequence starts F(0) = 0 and F(1) = 1, so F(1) = F(2) = 1.', 'Every value is exact, however many digits it has.'],
    };
  }
  const N = xbParseWhole(number, 'number');
  const fs = [0n, 1n];
  let i = 0; // the smallest index with F(i) >= N
  while (fs[i] < N) { i += 1; if (i >= fs.length) fs.push(fs[i - 1] + fs[i - 2]); }
  const isFib = fs[i] === N;
  const plus = 5n * N * N + 4n; const minus = 5n * N * N - 4n;
  const rp = maIsqrt(plus); const rm = minus >= 0n ? maIsqrt(minus) : -1n;
  const test = rp * rp === plus
    ? `5 x ${xbGroup(N)}² + 4 = ${xbGroup(plus)} = ${xbGroup(rp)}², a perfect square`
    : rm >= 0n && rm * rm === minus
      ? `5 x ${xbGroup(N)}² - 4 = ${xbGroup(minus)} = ${xbGroup(rm)}², a perfect square`
      : `Neither 5 x ${xbGroup(N)}² + 4 = ${xbGroup(plus)} nor 5 x ${xbGroup(N)}² - 4 = ${xbGroup(minus)} is a perfect square`;
  while (fs.length < i + 4) fs.push(fs[fs.length - 1] + fs[fs.length - 2]);
  const below = isFib ? (i >= 1 ? i - 1 : null) : i - 1;
  const above = isFib ? (N === 1n ? 3 : i + 1) : i;
  const rows = [];
  for (let k = Math.max(0, i - 4); k <= i + 3; k += 1) rows.push(row(fs, k));
  const headline = isFib
    ? `Yes: ${xbGroup(N)} is F(${i})${N === 1n ? ' and F(2)' : ''}, a Fibonacci number`
    : `No: ${xbGroup(N)} lies between F(${i - 1}) = ${xbGroup(fs[i - 1])} and F(${i}) = ${xbGroup(fs[i])}`;
  return {
    values: {
      headline,
      value: null, digits: String(N).length, parity: null, sum: null, ratio: null, list: null, working: null,
      index: isFib ? i : null,
      below: below === null ? null : `F(${below}) = ${xbGroup(fs[below])}`,
      above: `F(${above}) = ${xbGroup(fs[above])}`,
      test,
      rows,
    },
    assumptions: ['A whole number N is a Fibonacci number exactly when 5N² + 4 or 5N² - 4 is a perfect square.'],
  };
}

// ---- 3. Reciprocal ------------------------------------------------------------------

const fracText = (x) => (x.d === 1n ? String(x.n) : `${x.n}/${x.d}`);
const wrap = (t) => (/[/-]/.test(t) ? `(${t})` : t);
const decimalText = (x) => {
  const e = maDecimal(x.n, x.d, 60);
  if (e.text) return e.text.length <= 40 ? e.text : maFmt(Number(x.n) / Number(x.d), 10);
  if (e.repeating) return e.repeating;
  return maFmt(Number(x.n) / Number(x.d), 10);
};

export function xbReciprocal({ value }) {
  const raw = maParseFraction(value, 'value');
  if (raw.n === 0n) throw err('division_by_zero', 'value');
  const x = Q(raw.n, raw.d);
  const rec = Q(x.d, x.n);
  const typed = String(value).trim();
  const rows = [];
  const dm = typed.replace(/\s+/g, '').match(/^([+-]?)(\d*)\.(\d+)$/);
  const asTyped = dm ? `${dm[1] === '-' ? '-' : ''}${BigInt((dm[2] || '0') + dm[3])}/${10n ** BigInt(dm[3].length)}` : fracText(raw);
  rows.push({ step: 'Write the number as a fraction', working: `${typed} = ${asTyped}${asTyped === fracText(x) ? '' : ` = ${fracText(x)} (simplified)`}` });
  rows.push({ step: 'Swap the numerator and the denominator', working: `1 ÷ ${wrap(fracText(x))} = ${fracText(rec)}` });
  const dec = decimalText(rec);
  rows.push({ step: 'Divide to get the decimal', working: rec.d === 1n ? `${dec} is already a whole number` : `${rec.n} ÷ ${rec.d} = ${dec}` });
  rows.push({ step: 'Check: a number times its reciprocal is 1', working: `${wrap(fracText(x))} x ${wrap(fracText(rec))} = ${fracText({ n: x.n * rec.n, d: x.d * rec.d })} = 1` });
  const e = maDecimal(rec.n, rec.d, 60);
  return {
    values: {
      reciprocal: fracText(rec),
      decimal: e.repeating ? maFmt(Number(rec.n) / Number(rec.d), 10) : dec,
      repeating: e.repeating || null,
      mixed: rec.d !== 1n && babs(rec.n) > rec.d ? maMixed(rec) : null,
      original: fracText(x),
      check: `${wrap(fracText(x))} x ${wrap(fracText(rec))} = 1`,
      rows,
    },
    assumptions: ['The reciprocal of a/b is b/a; zero has no reciprocal.', 'The sign stays with the number: the reciprocal of a negative number is negative.'],
  };
}

// ---- 4. Clock angle ---------------------------------------------------------------

const deg = (n) => ({ n: round(n, 4), u: '°' });
const clockTime = (h, minutes) => {
  let totalS = Math.round(minutes * 60 * 10) / 10;
  let m = Math.floor(totalS / 60);
  let s = round(totalS - m * 60, 1);
  if (s >= 60) { s -= 60; m += 1; }
  const ss = Number.isInteger(s) ? String(s).padStart(2, '0') : s.toFixed(1).padStart(4, '0');
  return `${h}:${String(m).padStart(2, '0')}:${ss}`;
};
const minutesFraction = (num) => {
  // num is 11 x minutes, a whole number when the angle is whole; show the exact fraction of a minute.
  const whole = Math.floor(num / 11); const rest = num - whole * 11;
  if (Number.isInteger(num)) return rest === 0 ? `${whole} min` : `${whole} ${rest}/11 min`;
  return `${round(num / 11, 4)} min`;
};

export function xbClockAngle({ mode = 'angle', hour = 3, minute = 15, second = 0, angle = 90 }) {
  pickOpt(mode, ['angle', 'times'], 'mode');
  need(hour, 'hour', { min: 0, max: 23, int: true });
  const h12 = hour % 12;
  if (mode === 'angle') {
    need(minute, 'minute', { min: 0, max: 59, int: true });
    need(second, 'second', { min: 0, max: 59, int: true });
    const H = round(30 * h12 + 0.5 * minute + second / 120, 6);
    const M = round(6 * minute + second / 10, 6);
    const diff = round(Math.abs(H - M), 6);
    const small = round(Math.min(diff, 360 - diff), 6);
    const kind = small === 0 ? 'zero' : small < 90 ? 'acute' : small === 90 ? 'right' : small < 180 ? 'obtuse' : 'straight';
    const sTxt = second ? ` + ${second}/120` : '';
    const rows = [
      { step: 'Hour hand: 30° per hour plus 0.5° per minute', working: `30 x ${h12} + 0.5 x ${minute}${sTxt} = ${xbPlain(H)}°` },
      { step: 'Minute hand: 6° per minute', working: `6 x ${minute}${second ? ` + ${second}/10` : ''} = ${xbPlain(M)}°` },
      { step: 'Difference between the hands', working: `|${xbPlain(H)} - ${xbPlain(M)}| = ${xbPlain(diff)}°` },
      { step: 'Smaller angle (at most 180°)', working: diff > 180 ? `360 - ${xbPlain(diff)} = ${xbPlain(small)}°` : `${xbPlain(small)}° (already at most 180°)` },
      { step: 'Reflex angle (the other way round)', working: `360 - ${xbPlain(small)} = ${xbPlain(360 - small)}°` },
    ];
    return {
      values: {
        angle: deg(small), reflex: deg(360 - small), hourHand: deg(H), minuteHand: deg(M),
        kind, time: clockTime(hour, minute + second / 60), times: null, exact: null, rows,
      },
      assumptions: ['The hour hand moves smoothly, half a degree per minute, as on a real analogue clock.', 'Hand positions are measured clockwise from 12.'],
    };
  }
  need(angle, 'angle', { min: 0, max: 180 });
  // Hour hand minus minute hand: D = 30h - 5.5m for m in [0, 60). The angle is |D| or 360 - |D|.
  const found = [];
  for (const base of [angle, -angle]) {
    for (let k = -1; k <= 1; k += 1) {
      const D = base + 360 * k;
      const num = 60 * h12 - 2 * D; // 11 x minutes
      const m = num / 11;
      if (m >= 0 && m < 60 && !found.some((x) => Math.abs(x.m - m) < 1e-9)) found.push({ m, num, D });
    }
  }
  found.sort((a, b) => a.m - b.m);
  const times = found.map((x) => clockTime(hour, x.m));
  const rows = [
    { step: 'Hand positions after m minutes', working: `hour hand 30 x ${h12} + 0.5m, minute hand 6m, so the gap is ${30 * h12} - 5.5m` },
    { step: `Set the gap to ±${xbPlain(angle)}° (or 360° minus it)`, working: `${30 * h12} - 5.5m = gap, so m = (${60 * h12} - 2 x gap) / 11` },
    ...found.map((x) => ({ step: `Solution with a gap of ${xbPlain(x.D)}°`, working: `m = (${60 * h12} - ${par(xbPlain(2 * x.D))}) / 11 = ${minutesFraction(x.num)}, time ${clockTime(hour, x.m)}` })),
  ];
  if (!found.length) rows.push({ step: 'No solution in this hour', working: `Every candidate m falls outside 0 to 60 minutes` });
  return {
    values: {
      angle: deg(angle), reflex: deg(360 - angle), hourHand: null, minuteHand: null, kind: null, time: null,
      times: times.length ? times.join(' and ') : 'none',
      exact: found.length ? found.map((x) => minutesFraction(x.num)).join(' and ') : null,
      rows,
    },
    assumptions: ['Times are those between the hour you enter and the next hour.', 'Seconds are rounded to one decimal place.'],
  };
}

// ---- 5. Pascal's triangle -------------------------------------------------------------

export function xbBinomial(n, k) {
  if (k < 0 || k > n) return 0n;
  const kk = Math.min(k, n - k);
  let c = 1n;
  for (let i = 1; i <= kk; i += 1) c = (c * BigInt(n - kk + i)) / BigInt(i);
  return c;
}
const ROW_TEXT_MAX = 50;
const term = (c, x, px, y, py) => {
  const pow = (v, p) => (p === 0 ? '' : p === 1 ? v : `${v}${maSup(p)}`);
  const body = `${pow(x, px)}${pow(y, py)}`;
  return `${c === 1n && body ? '' : xbGroup(c)}${body}`;
};

// The triangle drawn (output.figure): the rows shown as a triangle of cells,
// row 0 at the top, each entry centred under the two it is the sum of, as many
// rows as fit a phone-wide drawing at the small label size (ten at most, as
// the entries of row 10 are already too wide); every row stays in the table.
// When row n is drawn, C(n, k) is outlined in green and, off the edges, the
// two entries above it, which add up to it, in blue.
// Every row asked for is drawn; cells are as wide as the widest entry (the
// middle of the last row) at the small label size. A triangle wider than the
// box keeps that size and scrolls sideways (output.figure.wide).
function xbPascalFigure(tri, rows, n, k) {
  const R = rows;
  let wide = 0;
  for (let r = 0; r < R; r += 1) wide = Math.max(wide, textWidth(Number(tri[r][Math.floor(r / 2)]).toLocaleString('en-US'), 11.5));
  const dx = Math.max(18, wide + 5); const dy = 19;
  const at = (r, i) => [(i - r / 2) * dx, -r * dy];
  const cell = (r, i, style) => { const [x, y] = at(r, i); return { type: 'rect', at: [x - (dx - 2) / 2, y - (dy - 2) / 2], w: dx - 2, h: dy - 2, style }; };
  const lit = n < R;
  const parents = lit && k >= 1 && k <= n - 1 ? [[n - 1, k - 1], [n - 1, k]] : [];
  const cells = [];
  for (let r = 0; r < R; r += 1) for (let i = 0; i <= r; i += 1) cells.push([r, i]);
  const v = (r, i) => ({ value: Number(tri[r][i]), format: 'int' });
  return figure({
    shapes: [
      ...cells.map(([r, i]) => cell(r, i, 'muted')),
      ...parents.map(([r, i]) => cell(r, i, 'fill')),
      ...(lit ? [cell(n, k, 'highlight')] : []),
    ],
    labels: cells.map(([r, i]) => ({ at: at(r, i), dir: 'c', fixed: true, style: 'small', aria: false, ...v(r, i) })),
    note: lit ? 'all' : 'allPlain',
    maxScale: 1.6,
    focus: lit ? at(n, k) : [0, 0],
    aria: [
      { word: 'rowsDrawn', value: R, format: 'int' },
      ...(lit ? [[n, k], ...parents].map(([r, i]) => ({ text: `C(${r}, ${i})`, ...v(r, i) })) : [{ word: 'beyond' }]),
    ],
  });
}

export function xbPascal({ rows = 8, n = 7, k = 3 }) {
  need(rows, 'rows', { min: 1, max: 30, int: true });
  need(n, 'n', { min: 0, max: 1000, int: true });
  need(k, 'k', { min: 0, max: 1000, int: true });
  if (k > n) throw err('above_max', 'k');
  const tri = [[1n]];
  for (let r = 1; r < Math.max(rows, Math.min(n, ROW_TEXT_MAX) + 1); r += 1) {
    const prev = tri[r - 1];
    tri.push(prev.map((v, i) => v + (i ? prev[i - 1] : 0n)).concat(1n));
  }
  const c = xbBinomial(n, k);
  const table = [];
  for (let r = 0; r < rows; r += 1) {
    table.push({ row: r, entries: tri[r].map((v, i) => (r === n && i === k ? `[${v}]` : String(v))).join(' '), sum: 2 ** r });
  }
  const big = (v) => xbShowQ({ n: v, d: 1n }); // scientific past 30 digits
  const fact = `C(${n}, ${k}) = ${n}! / (${k}! x ${n - k}!) = ${big(c)}`;
  const rule = n >= 1 && k >= 1 && k <= n - 1
    ? `C(${n}, ${k}) = C(${n - 1}, ${k - 1}) + C(${n - 1}, ${k}) = ${big(xbBinomial(n - 1, k - 1))} + ${big(xbBinomial(n - 1, k))} = ${big(c)}`
    : `C(${n}, ${k}) = 1, an edge of the triangle`;
  const expansion = n <= 12
    ? `(x + y)${maSup(n)} = ${tri[n].map((v, i) => term(v, 'x', n - i, 'y', i) || '1').join(' + ')}`
    : null;
  return {
    values: {
      coefficient: xbGroup(c),
      digits: String(c).length,
      formula: fact,
      rule,
      symmetric: `C(${n}, ${n - k}) = ${big(c)}`,
      row: n <= ROW_TEXT_MAX ? tri[n].map(String).join(' ') : null,
      rowSum: `2${maSup(n)} = ${xbShowQ({ n: 2n ** BigInt(n), d: 1n })}`,
      expansion,
      term: String(c).length <= 30 ? term(c, 'x', n - k, 'y', k) || '1' : `${big(c)} x${maSup(n - k)}y${maSup(k)}`,
      rows: table,
      figure: xbPascalFigure(tri, rows, n, k),
    },
    assumptions: ['Rows and positions are counted from 0: row n holds C(n, 0) to C(n, n).', 'Every coefficient is exact, however many digits it has.'],
  };
}

// ---- 6. Discrete convolution -----------------------------------------------------------

const CONV_MAX = 50;
const parseSeq = (text, field) => {
  const xs = gsParseNumbers(text, field);
  if (xs.length > CONV_MAX) throw err('too_many_items', field);
  return xs;
};
const polyText = (cs) => {
  const parts = [];
  cs.forEach((c, i) => {
    if (c === 0) return;
    const v = xbPlain(Math.abs(c));
    const coef = i > 0 && v === '1' ? '' : v;
    const x = i === 0 ? '' : i === 1 ? 'x' : `x${maSup(i)}`;
    parts.push({ neg: c < 0, t: `${coef}${x}` });
  });
  if (!parts.length) return '0';
  return parts.map((p, i) => (i === 0 ? (p.neg ? `-${p.t}` : p.t) : `${p.neg ? '-' : '+'} ${p.t}`)).join(' ');
};
const clean = (x) => Number(x.toPrecision(12));

export function xbConvolution({ a, b, mode = 'full' }) {
  pickOpt(mode, ['full', 'same', 'valid'], 'mode');
  const xs = parseSeq(a, 'a');
  const hs = parseSeq(b, 'b');
  const N = xs.length; const M = hs.length;
  const full = [];
  const rows = [];
  for (let n = 0; n < N + M - 1; n += 1) {
    let y = 0;
    const terms = [];
    for (let k = Math.max(0, n - M + 1); k <= Math.min(n, N - 1); k += 1) {
      y += xs[k] * hs[n - k];
      terms.push(`${par(xbPlain(xs[k]))} x ${par(xbPlain(hs[n - k]))}`);
    }
    y = clean(y);
    full.push(y);
    rows.push({ n, terms: terms.join(' + '), value: xbPlain(y), kept: '' });
  }
  let start = 0; let len = N + M - 1;
  if (mode === 'same') { len = Math.max(N, M); start = Math.floor((Math.min(N, M) - 1) / 2); }
  if (mode === 'valid') { len = Math.max(N, M) - Math.min(N, M) + 1; start = Math.min(N, M) - 1; }
  const out = full.slice(start, start + len);
  rows.forEach((r, i) => { r.kept = i >= start && i < start + len ? 'yes' : 'no'; });
  const sa = clean(xs.reduce((s, x) => s + x, 0));
  const sb = clean(hs.reduce((s, x) => s + x, 0));
  const sy = clean(full.reduce((s, x) => s + x, 0));
  return {
    values: {
      result: out.map(xbPlain).join(', '),
      length: out.length,
      fullLength: N + M - 1,
      polynomial: `(${polyText(xs)}) x (${polyText(hs)}) = ${polyText(full)}`,
      sumCheck: `${xbPlain(sy)} = ${par(xbPlain(sa))} x ${par(xbPlain(sb))}`,
      rows,
    },
    assumptions: ['Both sequences start at index 0 and are zero outside the values you enter.', 'Values are shown to 10 significant digits.'],
  };
}

// ---- 7. Place value ----------------------------------------------------------------------

const INTL_PLACES = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions', 'ten millions', 'hundred millions', 'billions', 'ten billions', 'hundred billions', 'trillions', 'ten trillions', 'hundred trillions'];
const INDIAN_PLACES = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'lakhs', 'ten lakhs', 'crores', 'ten crores', 'hundred crores', 'thousand crores', 'ten thousand crores', 'lakh crores', 'ten lakh crores', 'crore crores'];
const INTL_PERIODS = ['ones', 'thousands', 'millions', 'billions', 'trillions'];
const INDIAN_PERIOD = (p) => (p < 3 ? 'ones' : p < 5 ? 'thousands' : p < 7 ? 'lakhs' : 'crores');
const DEC_PLACES = ['tenths', 'hundredths', 'thousandths', 'ten thousandths', 'hundred thousandths', 'millionths', 'ten millionths', 'hundred millionths', 'billionths'];
export const XB_PLACES = Array.from({ length: 24 }, (_, i) => String(14 - i)); // '14' (10^14) down to '-9'

export function xbPlaceName(p, system = 'intl') {
  if (p < 0) return DEC_PLACES[-p - 1];
  return (system === 'indian' ? INDIAN_PLACES : INTL_PLACES)[p];
}
const placeValueText = (p, system) => {
  if (p < 0) return `0.${'0'.repeat(-p - 1)}1`;
  const s = `1${'0'.repeat(p)}`;
  return system === 'indian' ? xbGroupIndian(s) : xbGroup(s);
};
const digitValueText = (d, p, system) => {
  if (d === 0) return '0';
  if (p < 0) return `0.${'0'.repeat(-p - 1)}${d}`;
  const s = `${d}${'0'.repeat(p)}`;
  return system === 'indian' ? xbGroupIndian(s) : xbGroup(s);
};

export function xbParsePlaceNumber(text, field = 'number') {
  if (typeof text === 'number') text = String(text);
  if (typeof text !== 'string' || !text.trim()) throw err('required', field);
  const s = text.replace(/[\s,_']/g, '');
  const m = s.match(/^([+-]?)(\d*)(?:\.(\d*))?$/);
  if (!m || (!m[2] && !m[3])) throw err('not_a_number', field);
  const int = (m[2] || '0').replace(/^0+(?=\d)/, '');
  const frac = m[3] || '';
  if (int.length > 15) throw err('above_max', field);
  if (frac.length > 9) throw err('too_long', field);
  return { negative: m[1] === '-', int, frac };
}

export function xbPlaceValue({ number, system = 'intl', find = 'digit', digit = '5', place = '1' }) {
  pickOpt(system, ['intl', 'indian'], 'system');
  pickOpt(find, ['digit', 'place'], 'find');
  pickOpt(digit, ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'], 'digit');
  pickOpt(place, XB_PLACES, 'place');
  const { negative, int, frac } = xbParsePlaceNumber(number);
  const cells = [];
  int.split('').forEach((ch, i) => cells.push({ d: Number(ch), p: int.length - 1 - i }));
  frac.split('').forEach((ch, i) => cells.push({ d: Number(ch), p: -(i + 1) }));
  const rows = cells.map(({ d, p }) => ({
    digit: d,
    place: xbPlaceName(p, system),
    period: p < 0 ? 'decimals' : system === 'indian' ? INDIAN_PERIOD(p) : INTL_PERIODS[Math.floor(p / 3)],
    placeValue: placeValueText(p, system),
    power: `10^${p}`,
    value: digitValueText(d, p, system),
  }));
  const standard = `${negative ? '-' : ''}${xbGroup(int)}${frac ? `.${frac}` : ''}`;
  const indian = `${negative ? '-' : ''}${xbGroupIndian(int)}${frac ? `.${frac}` : ''}`;
  const shownNumber = system === 'indian' ? indian : standard;
  let headline; let placeName = null; let value = null; let face = null; let count = null;
  if (find === 'digit') {
    const d = Number(digit);
    const hits = cells.filter((c) => c.d === d);
    count = hits.length;
    face = d;
    if (!hits.length) headline = `The digit ${d} does not appear in ${shownNumber}`;
    else {
      placeName = xbPlaceName(hits[0].p, system);
      value = digitValueText(d, hits[0].p, system);
      headline = hits.map((h) => `${xbPlaceName(h.p, system)} place, value ${digitValueText(d, h.p, system)}`).join('; ');
      headline = `${d} is in the ${headline}`;
    }
  } else {
    const p = Number(place);
    const cell = cells.find((c) => c.p === p);
    const d = cell ? cell.d : 0;
    face = d;
    placeName = xbPlaceName(p, system);
    value = digitValueText(d, p, system);
    count = cells.filter((c) => c.d === d).length;
    headline = cell
      ? `${d} is the digit in the ${placeName} place, value ${value}`
      : `No digit is written in the ${placeName} place of ${shownNumber}, so it counts as 0`;
  }
  return {
    values: {
      headline, place: placeName, value, face, occurrences: count,
      standard, indian,
      wholeDigits: int === '0' && frac ? 0 : int.length,
      decimalDigits: frac.length,
      rows,
    },
    assumptions: ['A minus sign does not change the place of a digit; values are given for the digits themselves.', 'Leading zeros of the whole part are dropped; zeros after the decimal point are kept as typed.'],
  };
}

// ---- 8. Subsets ------------------------------------------------------------------------------

const SUBSET_N_MAX = 50;
const LIST_MAX = 10;
export function xbParseItems(text, field = 'items') {
  if (typeof text !== 'string') throw err('invalid_text', field);
  const body = text.trim().replace(/^\{/, '').replace(/\}$/, '');
  const raw = body.split(/[,;]/).map((s) => s.trim()).filter(Boolean);
  const items = [...new Set(raw)];
  if (items.length > LIST_MAX) throw err('too_many_items', field);
  return { items, duplicates: raw.length - items.length };
}
const combos = (n, k) => {
  const out = [];
  const idx = Array.from({ length: k }, (_, i) => i);
  if (k > n) return out;
  for (;;) {
    out.push([...idx]);
    let i = k - 1;
    while (i >= 0 && idx[i] === n - k + i) i -= 1;
    if (i < 0) return out;
    idx[i] += 1;
    for (let j = i + 1; j < k; j += 1) idx[j] = idx[j - 1] + 1;
  }
};
const setText = (xs) => (xs.length ? `{${xs.join(', ')}}` : '∅');

export function xbSubsets({ mode = 'count', n = 5, k = 2, items = 'a, b, c' }) {
  pickOpt(mode, ['count', 'list'], 'mode');
  need(k, 'k', { min: 0, max: SUBSET_N_MAX, int: true });
  let size; let list = null; let dups = null;
  if (mode === 'count') size = need(n, 'n', { min: 0, max: SUBSET_N_MAX, int: true });
  else {
    const p = xbParseItems(items);
    list = p.items; size = list.length; dups = p.duplicates || null;
  }
  const total = 2 ** size;
  const rows = [];
  for (let j = 0; j <= size; j += 1) {
    rows.push({
      size: j,
      count: Number(xbBinomial(size, j)),
      subsets: list ? combos(size, j).map((c) => setText(c.map((i) => list[i]))).join(', ') : null,
    });
  }
  return {
    values: {
      subsets: total,
      proper: size === 0 ? 0 : total - 1,
      nonEmptyProper: size === 0 ? null : total - 2,
      nonEmpty: total - 1,
      ofSizeK: Number(xbBinomial(size, k)),
      elements: size,
      set: list ? setText(list) : null,
      powerSet: list ? `{${rows.flatMap((r) => (r.subsets ? [r.subsets] : [])).join(', ')}}`.replace('{∅', '{∅') : null,
      duplicates: dups,
      working: `2${maSup(size)} = ${xbGroup(total)}`,
      rows,
    },
    assumptions: ['A set has no repeated elements; repeated items are counted once.', 'Every set is a subset of itself; a proper subset is any subset except the set itself.'],
  };
}

// ---- 9. Two numbers from their sum and product ------------------------------------------------

const SP_MAX = 1e6;
export function xbSumProduct({ sum, product }) {
  need(sum, 'sum', { min: -SP_MAX, max: SP_MAX });
  need(product, 'product', { min: -SP_MAX, max: SP_MAX });
  const S = sum; const P = product;
  const D = round(S * S - 4 * P, 9);
  const half = S / 2;
  const intIn = Number.isInteger(S) && Number.isInteger(P);
  let x; let y; let exact = null; let nature;
  const f6 = (v) => maFmt(v, 6);
  if (D >= 0) {
    const r = Math.sqrt(D);
    x = S >= 0 ? (S + r) / 2 : (S - r) / 2;
    y = x !== 0 ? P / x : (S >= 0 ? (S - r) / 2 : (S + r) / 2);
    if (x < y) [x, y] = [y, x];
    nature = D === 0 ? 'equal' : 'real';
  } else nature = 'complex';
  if (intIn && D !== 0) {
    const [sq, t] = maSqrtSimplify(Math.abs(D));
    const radical = t === 1 ? '' : `√${t}`;
    const part = (k) => (radical ? `${k === 1 ? '' : k}${radical}` : String(k));
    const imag = (k) => (radical ? `${part(k)}i` : `${k === 1 ? '' : k}i`);
    if (D > 0 && t === 1) exact = null; // rational roots: the decimals are exact
    else if (S % 2 === 0 && sq % 2 === 0) {
      const c = S / 2; const k = sq / 2;
      exact = `${c === 0 ? '' : `${c} `}± ${D > 0 ? part(k) : imag(k)}`;
    } else exact = `(${S} ± ${D > 0 ? part(sq) : imag(sq)}) / 2`;
  }
  const im = D < 0 ? Math.sqrt(-D) / 2 : 0;
  const xText = D >= 0 ? f6(x) : `${f6(half)} + ${f6(im)}i`;
  const yText = D >= 0 ? f6(y) : `${f6(half)} - ${f6(im)}i`;
  const coef = (v) => (Math.abs(v) === 1 ? '' : xbPlain(Math.abs(v)));
  const quad = `t²${S === 0 ? '' : ` ${S < 0 ? '+' : '-'} ${coef(S)}t`}${P === 0 ? '' : ` ${P < 0 ? '-' : '+'} ${xbPlain(Math.abs(P))}`} = 0`;
  const rows = [
    { step: 'The two numbers are the roots of t² - (sum)t + (product) = 0', working: quad },
    { step: 'Discriminant D = sum² - 4 x product', working: `${par(xbPlain(S))}² - 4 x ${par(xbPlain(P))} = ${xbPlain(D)}` },
    D >= 0
      ? { step: 'Roots t = (sum ± √D) / 2', working: `(${xbPlain(S)} ± √${xbPlain(D)}) / 2 = ${xText} and ${yText}` }
      : { step: 'D is negative, so the roots are complex: t = (sum ± i√(-D)) / 2', working: `(${xbPlain(S)} ± i√${xbPlain(-D)}) / 2 = ${xText} and ${yText}` },
    { step: 'Check the sum and the product', working: D >= 0 ? `${xText} + ${par(yText)} = ${xbPlain(clean(x + y))}; ${xText} x ${par(yText)} = ${xbPlain(clean(x * y))}` : `(${xText}) + (${yText}) = ${xbPlain(S)}; (${xText}) x (${yText}) = ${xbPlain(half)}² + ${xbPlain(round(im, 9))}² = ${xbPlain(clean(half * half + im * im))}` },
  ];
  return {
    values: {
      numbers: `${xText} and ${yText}`,
      x: xText, y: yText, exact, nature,
      discriminant: D,
      difference: D >= 0 ? f6(Math.sqrt(D)) : null,
      equation: quad,
      rows,
    },
    assumptions: ['The two numbers are the roots of t² - St + P = 0, by Vieta’s formulas.', 'Decimal answers are rounded to 6 places.'],
  };
}

// ---- 10. Triangular numbers ------------------------------------------------------------------------

const T = (k) => (k * (k + 1)) / 2;
export function xbTriangular({ mode = 'nth', n = 10, number = 2016 }) {
  pickOpt(mode, ['nth', 'check'], 'mode');
  const windowRows = (centre) => {
    const out = [];
    for (let k = Math.max(0, centre - 5); k <= centre + 5; k += 1) out.push({ k, t: T(k), square: k * k });
    return out;
  };
  if (mode === 'nth') {
    need(n, 'n', { min: 0, max: 100000, int: true });
    const tn = T(n);
    return {
      values: {
        headline: `T(${n}) = ${xbGroup(tn)}`,
        t: tn,
        previous: n >= 1 ? T(n - 1) : null,
        square: n >= 1 ? `T(${n}) + T(${n - 1}) = ${xbGroup(tn)} + ${xbGroup(T(n - 1))} = ${xbGroup(n * n)} = ${n}²` : null,
        tetrahedral: (n * (n + 1) * (n + 2)) / 6,
        working: `T(${n}) = ${n} x ${n + 1} / 2 = ${xbGroup(n * (n + 1))} / 2 = ${xbGroup(tn)}`,
        index: null, inverse: null, below: null, above: null,
        rows: windowRows(n),
      },
      assumptions: ['T(n) = 1 + 2 + ... + n, with T(0) = 0.'],
    };
  }
  need(number, 'number', { min: 0, max: 1e15, int: true });
  const N = BigInt(number);
  const disc = 8n * N + 1n;
  const s = maIsqrt(disc);
  const is = s * s === disc;
  const inv = (Math.sqrt(8 * number + 1) - 1) / 2;
  const base = Number((s - 1n) / 2n); // largest k with T(k) <= N
  const rows = windowRows(base);
  return {
    values: {
      headline: is ? `Yes: ${xbGroup(number)} is T(${base}), a triangular number` : `No: ${xbGroup(number)} lies between T(${base}) = ${xbGroup(T(base))} and T(${base + 1}) = ${xbGroup(T(base + 1))}`,
      t: null, previous: null, square: null, tetrahedral: null,
      working: `n = (√(8 x ${xbGroup(number)} + 1) - 1) / 2 = (√${xbGroup(disc)} - 1) / 2 ${is ? `= (${xbGroup(s)} - 1) / 2 = ${xbGroup(base)}` : `≈ ${maFmt(inv, 6)}, not a whole number`}`,
      index: is ? base : null,
      inverse: round(inv, 6),
      below: is ? (base >= 1 ? T(base - 1) : null) : T(base),
      above: T(base + 1),
      rows,
    },
    assumptions: ['A whole number N is triangular exactly when 8N + 1 is a perfect square.'],
  };
}

export const ENGINES = {
  EVERYDAY: {
    xbGeometric, xbFibonacci, xbReciprocal, xbClockAngle, xbPascal,
    xbConvolution, xbPlaceValue, xbSubsets, xbSumProduct, xbTriangular,
  },
};
