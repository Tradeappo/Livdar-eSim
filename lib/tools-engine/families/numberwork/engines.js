// Family numberwork: engine functions (owned by its builder).
//
// Counting, probability and statistics for school and everyday questions
// (combinations and permutations, probability of events and binomial
// outcomes, confidence intervals, the Japanese deviation value, stem and leaf
// plots) and whole number and fraction work (factors and multiples, the least
// common denominator, fraction, decimal and percent conversion). Pure
// functions; every input is checked here. Counts and probabilities use exact
// BigInt arithmetic, so a sum of a thousand binomial terms carries no rounding
// error until the final division.

import { EngineInputError, round } from '../../core.js';
import { maGcdBig, maDecimal, maParseFraction, maMixed, maFmt, maSig, maSci, maSup, maFactorize } from '../maths/engines.js';
import { gsNormalCdf, gsNormalInv, gsErfc, gsParseNumbers, gsPlain } from '../geomstats/engines.js';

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

// ---- Number text -------------------------------------------------------------------

const group = (s) => String(s).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const babs = (x) => (x < 0n ? -x : x);

// A BigInt in full with thousands separators while it has at most `max`
// digits, else in scientific notation with 6 significant digits.
export function nwBig(b, max = 24) {
  const s = babs(b).toString();
  const sign = b < 0n ? '-' : '';
  if (s.length <= max) return sign + group(s);
  let m = Number(`${s.slice(0, 15)}e-14`);
  let e = s.length - 1;
  m = Number(m.toPrecision(6));
  if (m >= 10) { m /= 10; e += 1; }
  return `${sign}${String(m)} x 10^${e}`;
}

// a / b for BigInts as a Number, accurate to about 17 digits however large or
// small the two are.
export function nwRatio(a, b) {
  if (a === 0n) return 0;
  const neg = (a < 0n) !== (b < 0n);
  a = babs(a); b = babs(b);
  const shift = 20 - (a.toString().length - b.toString().length);
  const q = shift >= 0 ? (a * 10n ** BigInt(shift)) / b : a / (b * 10n ** BigInt(-shift));
  return Number(`${neg ? '-' : ''}${q}e${-shift}`);
}

// ---- Exact rationals ---------------------------------------------------------------

const Q = (n, d = 1n) => {
  if (d < 0n) { n = -n; d = -d; }
  const g = maGcdBig(n, d) || 1n;
  return { n: n / g, d: d / g };
};
const qfrac = (x) => (x.d === 1n ? String(x.n) : `${x.n}/${x.d}`);
const qmul = (x, y) => Q(x.n * y.n, x.d * y.d);
const qadd = (x, y) => Q(x.n * y.d + y.n * x.d, x.d * y.d);
const qsub = (x, y) => Q(x.n * y.d - y.n * x.d, x.d * y.d);
const ONE = { n: 1n, d: 1n };
const qnum = (x) => nwRatio(x.n, x.d);

// ---- Probability text --------------------------------------------------------------

// a / b (BigInts, a > 0) as m x 10^e with 1 <= m < 10, however small or large.
function sciParts(a, b) {
  const shift = 20 - (a.toString().length - b.toString().length);
  const q = (shift >= 0 ? (a * 10n ** BigInt(shift)) / b : a / (b * 10n ** BigInt(-shift))).toString();
  return { m: Number(`${q.slice(0, 17)}e-16`), e: q.length - 1 - shift };
}
const sciText = ({ m, e }, sig = 4) => {
  let mm = Number(m.toPrecision(sig));
  if (mm >= 10) { mm /= 10; e += 1; }
  return `${mm} x 10^${e}`;
};
// A small positive share as text: plain down to 10^-6, else scientific.
const shareText = (p, scale = 0) => {
  const e = p.e + scale;
  return e >= -6 ? maSig(Number(`${p.m}e${e}`), 6) : sciText({ m: p.m, e });
};

// A probability given as a fraction n/d (not necessarily in lowest terms):
// decimal, percent, "1 in N" and, when the denominator is short, the exact
// fraction. Works far beyond the range of floating point numbers.
function probText(x) {
  const zero = x.n === 0n; const one = x.n === x.d;
  if (zero || one) {
    return { decimal: zero ? '0' : '1', percent: zero ? '0%' : '100%', oneIn: zero ? 'Impossible (never)' : '1 in 1 (certain)', exact: null };
  }
  const p = sciParts(x.n, x.d);
  const c = sciParts(x.d - x.n, x.d);
  const near1 = c.e < -6;
  const decimal = near1 ? `1 - ${sciText(c)}` : shareText(p);
  const percent = near1 ? `100% - ${sciText({ m: c.m, e: c.e + 2 })}%` : `${shareText(p, 2)}%`;
  // 1 / p = (10 / m) x 10^(-e - 1)
  const inv = { m: 10 / p.m, e: -p.e - 1 };
  if (inv.m >= 10) { inv.m /= 10; inv.e += 1; }
  const N = Number(`${inv.m}e${inv.e}`);
  let oneIn;
  if (inv.e >= 15) oneIn = `1 in ${sciText(inv)}`;
  else if (N < 100) oneIn = maSig(N, 4) === '1' ? 'Almost certain (about 1 in 1)' : `1 in ${maSig(N, 4)}`;
  else oneIn = `1 in ${group(Math.round(N))}`;
  let exact = null;
  if (x.d.toString().length <= 60) {
    const r = Q(x.n, x.d);
    if (r.d.toString().length <= 16) exact = qfrac(r);
  }
  return { decimal, percent, oneIn, exact };
}
const probRow = (event, x) => {
  const t = probText(x);
  return { event, decimal: t.decimal, percent: t.percent, oneIn: t.oneIn };
};

// "0.25", "25%", "1/4" or "12 1/2%": a probability from 0 to 1 as an exact fraction.
export function nwParseProb(text, field) {
  if (typeof text === 'number') text = String(text);
  if (typeof text !== 'string' || !text.trim()) throw err('required', field);
  let s = text.trim();
  const pct = /%$/.test(s);
  if (pct) s = s.slice(0, -1).trim();
  if (!s) throw err('not_a_number', field);
  let q;
  try {
    const r = maParseFraction(s, field);
    q = Q(r.n, r.d);
  } catch (e) {
    if (e.code === 'invalid_fraction') throw err('not_a_number', field);
    throw e;
  }
  if (pct) q = Q(q.n, q.d * 100n);
  if (q.n < 0n) throw err('below_min', field);
  if (q.n > q.d) throw err('above_max', field);
  return q;
}

// ---- 1. Combinations and permutations ------------------------------------------------

export const NW_COMBI_KINDS = ['nCr', 'nPr', 'nCrRep', 'nPrRep'];
const fall = (n, r) => { let p = 1n; for (let i = 0n; i < r; i += 1n) p *= n - i; return p; };
const fact = (r) => fall(r, r);
export function nwChoose(n, r) {
  n = BigInt(n); r = BigInt(r);
  if (r < 0n || r > n) return 0n;
  if (r > n - r) r = n - r;
  let c = 1n;
  for (let i = 1n; i <= r; i += 1n) c = (c * (n - r + i)) / i;
  return c;
}
// "10 x 9 x 8", shortened to "100 x 99 x ... x 91" past 6 factors.
const prodText = (top, count) => {
  if (count <= 0) return '1';
  const xs = (k) => String(top - k);
  if (count <= 6) return Array.from({ length: count }, (_, k) => xs(k)).join(' x ');
  return `${xs(0)} x ${xs(1)} x ... x ${xs(count - 1)}`;
};

export function nwCombinations({ n, r, kind = 'nCr' }) {
  need(n, 'n', { min: 1, max: 1000, int: true });
  need(r, 'r', { min: 0, max: 1000, int: true });
  pickOpt(kind, NW_COMBI_KINDS, 'kind');
  const N = BigInt(n); const R = BigInt(r);
  const C = nwChoose(n, r);
  const P = r <= n ? fall(N, R) : 0n;
  const CR = nwChoose(n + r - 1, r);
  const PR = N ** R;
  const result = { nCr: C, nPr: P, nCrRep: CR, nPrRep: PR }[kind];
  let formula;
  if (kind === 'nCr') {
    formula = r > n
      ? `C(${n}, ${r}) = 0: you cannot choose ${r} different items from ${n}`
      : Math.min(r, n - r) === 0
        ? `C(${n}, ${r}) = ${n}! / (${r}! x ${n - r}!) = 1`
        : `C(${n}, ${r}) = ${n}! / (${r}! x ${n - r}!) = (${prodText(n, Math.min(r, n - r))}) / (${prodText(Math.min(r, n - r), Math.min(r, n - r))}) = ${nwBig(C)}`;
  } else if (kind === 'nPr') {
    formula = r > n
      ? `P(${n}, ${r}) = 0: you cannot arrange ${r} different items from ${n}`
      : `P(${n}, ${r}) = ${n}! / ${n - r}! = ${prodText(n, r)} = ${nwBig(P)}`;
  } else if (kind === 'nCrRep') {
    const k = Math.min(r, n - 1);
    formula = `C(${n} + ${r} - 1, ${r}) = C(${n + r - 1}, ${r}) = ${k === 0 ? '' : `(${prodText(n + r - 1, k)}) / (${prodText(k, k)}) = `}${nwBig(CR)}`;
  } else {
    formula = `${n}^${r} = ${r <= 6 && r > 0 ? `${Array(r).fill(n).join(' x ')} = ` : ''}${nwBig(PR)}`;
  }
  const digits = result === 0n ? 1 : result.toString().length;
  const rows = [];
  for (let k = 0; k <= Math.min(n, 10); k += 1) {
    rows.push({
      r: k,
      nCr: nwBig(nwChoose(n, k)),
      nPr: nwBig(fall(N, BigInt(k))),
      nCrRep: nwBig(nwChoose(n + k - 1, k)),
      nPrRep: nwBig(N ** BigInt(k)),
    });
  }
  return {
    values: {
      result: nwBig(result, 40),
      formula,
      digits,
      oneIn: result > 1n ? `1 in ${nwBig(result, 40)}` : result === 1n ? '1 in 1 (only one way)' : null,
      nCr: nwBig(C), nPr: nwBig(P), nCrRep: nwBig(CR), nPrRep: nwBig(PR),
      factorial: n <= 170 ? `${n}! = ${nwBig(fact(N))}` : `${n}! has ${fact(N).toString().length} digits`,
      rows,
    },
    assumptions: [
      'Combinations ignore the order of the chosen items; permutations count every order separately.',
      'Without repetition each item can be chosen once; with repetition an item can be chosen again.',
    ],
  };
}

// ---- 2. Probability -----------------------------------------------------------------

export const NW_PROB_MODES = ['two', 'atLeastOnce', 'binomial'];
const TARGETS = [50, 75, 90, 95, 99];
const TRIALS = [1, 2, 3, 5, 10, 20, 50, 100, 200, 500, 1000];

// Smallest number of trials with a chance of at least `target` (0 to 1) of one success.
function trialsFor(p, target) {
  if (p <= 0) return null;
  if (p >= 1) return 1;
  const m = Math.max(1, Math.ceil(Math.log1p(-target) / Math.log1p(-p) - 1e-9));
  if (m > 1 && 1 - (1 - p) ** (m - 1) >= target) return m - 1;
  return m;
}

export function nwProbability({ mode = 'binomial', pa, pb, p, n, k }) {
  pickOpt(mode, NW_PROB_MODES, 'mode');
  const out = {
    main: null, mainLabel: null, exact: null, decimal: null, percent: null, oneIn: null,
    and: null, or: null, notA: null, notB: null, aNotB: null, exactlyOne: null, neither: null,
    atLeastOnce: null, none: null, needed: null,
    exactly: null, atMost: null, atLeast: null, fewer: null, more: null, mean: null, sd: null,
    rows: [],
  };
  const setMain = (label, x) => {
    const t = probText(x);
    out.main = `${t.decimal} (${t.percent})`;
    out.mainLabel = label;
    out.exact = t.exact; out.decimal = t.decimal; out.percent = t.percent; out.oneIn = t.oneIn;
  };
  const both = (x) => { const t = probText(x); return `${t.decimal} (${t.percent}, ${t.oneIn})`; };
  const assumptions = [];
  if (mode === 'two') {
    const A = nwParseProb(pa, 'pa');
    const B = nwParseProb(pb, 'pb');
    const nA = qsub(ONE, A); const nB = qsub(ONE, B);
    const AB = qmul(A, B);
    const AorB = qsub(qadd(A, B), AB);
    const AnB = qmul(A, nB);
    const one = qadd(AnB, qmul(nA, B));
    const neither = qmul(nA, nB);
    setMain('P(A and B)', AB);
    Object.assign(out, { and: both(AB), or: both(AorB), notA: both(nA), notB: both(nB), aNotB: both(AnB), exactlyOne: both(one), neither: both(neither) });
    out.rows = [
      probRow('A', A), probRow('B', B), probRow('A and B (both)', AB), probRow('A or B (at least one)', AorB),
      probRow('Not A', nA), probRow('Not B', nB), probRow('A but not B', AnB), probRow('B but not A', qmul(nA, B)),
      probRow('Exactly one of A and B', one), probRow('Neither A nor B', neither),
    ];
    assumptions.push('A and B are independent: one happening does not change the chance of the other.');
  } else {
    const P = nwParseProb(p, 'p');
    need(n, 'n', { min: 1, max: 1000, int: true });
    const a = P.n; const b = P.d; const c = b - a;
    const pv = qnum(P);
    if (mode === 'atLeastOnce') {
      const bn = b ** BigInt(n); const cn = c ** BigInt(n);
      const none = { n: cn, d: bn };
      const some = { n: bn - cn, d: bn };
      setMain(`P(at least once in ${n} trials)`, some);
      out.atLeastOnce = both(some);
      out.none = both(none);
      out.needed = pv <= 0 ? null : TARGETS.map((t) => `${t}%: ${group(trialsFor(pv, t / 100))}`).join(', ');
      const ms = [...new Set([...TRIALS, n])].sort((x, y) => x - y);
      out.rows = ms.map((m) => { const bm = b ** BigInt(m); return probRow(`At least once in ${group(m)} trial${m === 1 ? '' : 's'}`, { n: bm - c ** BigInt(m), d: bm }); });
      assumptions.push('The trials are independent and the chance is the same in every trial.');
    } else {
      need(k, 'k', { min: 0, max: 1000, int: true });
      if (k > n) throw err('above_max', 'k');
      // Exact terms C(n, j) a^j c^(n - j) over the common denominator b^n.
      const N = BigInt(n);
      const ap = [1n]; const cp = [1n];
      for (let j = 1; j <= n; j += 1) { ap.push(ap[j - 1] * a); cp.push(cp[j - 1] * c); }
      const terms = [];
      let C = 1n;
      for (let j = 0; j <= n; j += 1) {
        if (j > 0) C = (C * (N - BigInt(j) + 1n)) / BigInt(j);
        terms.push(C * ap[j] * cp[n - j]);
      }
      const den = b ** N;
      const cum = []; // cum[j] = sum of terms 0..j
      let s = 0n;
      for (const t of terms) { s += t; cum.push(s); }
      const total = cum[n];
      const below = (j) => (j < 0 ? 0n : cum[j]);
      const Pq = (num) => ({ n: num, d: den });
      const exactly = Pq(terms[k]);
      const atMost = Pq(cum[k]);
      const atLeast = Pq(total - below(k - 1));
      setMain(`P(exactly ${k} successes in ${n} trials)`, exactly);
      Object.assign(out, {
        exactly: both(exactly), atMost: both(atMost), atLeast: both(atLeast),
        fewer: both(Pq(below(k - 1))), more: both(Pq(total - cum[k])),
        mean: maSig(n * pv, 8),
        sd: maSig(Math.sqrt(n * pv * (1 - pv)), 6),
      });
      const lo = n <= 40 ? 0 : Math.max(0, k - 10);
      const hi = n <= 40 ? n : Math.min(n, k + 10);
      for (let j = lo; j <= hi; j += 1) out.rows.push(probRow(`Exactly ${group(j)} success${j === 1 ? '' : 'es'}`, Pq(terms[j])));
      assumptions.push('Binomial model: a fixed number of independent trials, each a success or a failure with the same chance.');
    }
  }
  return { values: out, assumptions };
}

// ---- 3. Confidence interval ------------------------------------------------------------

// ln Γ(z) by the Lanczos approximation (g = 7, 9 terms), about 15 digits.
const LANCZOS = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
export function nwLnGamma(z) {
  if (z < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * z))) - nwLnGamma(1 - z);
  z -= 1;
  let x = LANCZOS[0];
  for (let i = 1; i < 9; i += 1) x += LANCZOS[i] / (z + i);
  const t = z + 7.5;
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
}
// Continued fraction of the incomplete beta function (modified Lentz).
function betacf(a, b, x) {
  const tiny = 1e-300;
  let c = 1; let d = 1 - ((a + b) * x) / (a + 1);
  if (Math.abs(d) < tiny) d = tiny;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= 100000; m += 1) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((a + m2 - 1) * (a + m2));
    d = 1 + aa * d; if (Math.abs(d) < tiny) d = tiny;
    c = 1 + aa / c; if (Math.abs(c) < tiny) c = tiny;
    d = 1 / d; h *= d * c;
    aa = (-(a + m) * (a + b + m) * x) / ((a + m2) * (a + m2 + 1));
    d = 1 + aa * d; if (Math.abs(d) < tiny) d = tiny;
    c = 1 + aa / c; if (Math.abs(c) < tiny) c = tiny;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < 1e-16) break;
  }
  return h;
}
// Regularized incomplete beta I_x(a, b), with y = 1 - x passed separately so a
// value of x very close to 1 keeps its precision.
function betaReg(a, b, x, y) {
  if (x <= 0) return 0;
  if (y <= 0) return 1;
  const lbt = nwLnGamma(a + b) - nwLnGamma(a) - nwLnGamma(b) + a * Math.log(x) + b * Math.log(y);
  if (x < (a + 1) / (a + b + 2)) return (Math.exp(lbt) * betacf(a, b, x)) / a;
  return 1 - (Math.exp(lbt) * betacf(b, a, y)) / b;
}
// Shared with the p-value calculator (F distribution).
export const nwBetaReg = (a, b, x, y) => betaReg(a, b, x, y);
// Upper tail P(T > t) of Student's t distribution with v degrees of freedom, t ≥ 0.
export function nwTUpper(t, v) {
  const t2 = t * t;
  return 0.5 * betaReg(v / 2, 0.5, v / (v + t2), t2 / (v + t2));
}
// The t with an upper tail of `tail` (0 < tail < 0.5), by bisection on the exact tail.
export function nwTInv(tail, v) {
  let lo = 0; let hi = 1;
  while (nwTUpper(hi, v) > tail && hi < 1e12) { lo = hi; hi *= 2; }
  for (let i = 0; i < 200 && hi - lo > 1e-13 * hi; i += 1) {
    const mid = (lo + hi) / 2;
    if (nwTUpper(mid, v) > tail) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

export const NW_CI_LEVELS = ['80', '90', '95', '98', '99', '99.9', 'custom'];
const LEVEL_TABLE = [80, 90, 95, 98, 99, 99.9];
// Decimal places that show a margin to about 4 significant digits.
const placesFor = (moe) => (moe > 0 ? Math.min(10, Math.max(0, 3 - Math.floor(Math.log10(moe)))) : 4);
const fx = (x, dp) => maFmt(round(x, dp), dp);

export function nwConfidenceInterval({ type = 'mean', level = '95', customLevel, mean, sd, n, dist = 't', successes, trials, method = 'wilson' }) {
  pickOpt(type, ['mean', 'proportion'], 'type');
  pickOpt(level, NW_CI_LEVELS, 'level');
  const L = level === 'custom' ? need(customLevel, 'customLevel', { min: 50, max: 99.99 }) : Number(level);
  const levelText = `${maSig(L, 6)}%`;
  const out = { interval: null, lower: null, upper: null, margin: null, critical: null, se: null, levelText, formula: null, estimate: null, wald: null, wilson: null, check: null, rows: [] };
  if (type === 'mean') {
    need(mean, 'mean', { min: -1e12, max: 1e12 });
    need(sd, 'sd', { exclusiveMin: 0, max: 1e12 });
    need(n, 'n', { min: 2, max: 1e7, int: true });
    pickOpt(dist, ['t', 'z'], 'dist');
    const df = n - 1;
    const crit = (lv) => (dist === 't' ? nwTInv((1 - lv / 100) / 2, df) : gsNormalInv(1 - (1 - lv / 100) / 2));
    const se = sd / Math.sqrt(n);
    const c = crit(L);
    const moe = c * se;
    const dp = placesFor(moe);
    const sym = dist === 't' ? 't*' : 'z*';
    Object.assign(out, {
      interval: `${fx(mean - moe, dp)} to ${fx(mean + moe, dp)}`,
      lower: fx(mean - moe, dp), upper: fx(mean + moe, dp),
      margin: `± ${fx(moe, dp)}`,
      critical: dist === 't' ? `t* = ${round(c, 4).toFixed(4)} (${group(df)} degrees of freedom)` : `z* = ${round(c, 4).toFixed(4)}`,
      se: maSig(se, 6),
      estimate: maSig(mean, 10),
      formula: `${maSig(mean, 10)} ± ${round(c, 4).toFixed(4)} x ${maSig(sd, 8)} / √${group(n)} = ${maSig(mean, 10)} ± ${fx(moe, dp)}`,
    });
    out.rows = LEVEL_TABLE.map((lv) => {
      const k = crit(lv); const m = k * se;
      return { level: `${lv}%`, critical: `${sym} = ${round(k, 4).toFixed(4)}`, margin: `± ${fx(m, dp)}`, interval: `${fx(mean - m, dp)} to ${fx(mean + m, dp)}` };
    });
    return {
      values: out,
      assumptions: [
        dist === 't'
          ? 'The sample standard deviation is used, so the critical value comes from the t distribution with n minus 1 degrees of freedom.'
          : 'The population standard deviation is known, so the critical value comes from the standard normal distribution.',
        'The sample is random and the mean is roughly normal (a normal population or a large enough sample).',
      ],
    };
  }
  need(trials, 'trials', { min: 1, max: 1e7, int: true });
  need(successes, 'successes', { min: 0, max: 1e7, int: true });
  if (successes > trials) throw err('above_max', 'successes');
  pickOpt(method, ['wilson', 'wald'], 'method');
  const ph = successes / trials;
  const zOf = (lv) => gsNormalInv(1 - (1 - lv / 100) / 2);
  const wald = (z) => {
    const m = z * Math.sqrt((ph * (1 - ph)) / trials);
    return { lo: Math.max(0, ph - m), hi: Math.min(1, ph + m), half: m };
  };
  const wilson = (z) => {
    const z2 = z * z;
    const den = 1 + z2 / trials;
    const centre = (ph + z2 / (2 * trials)) / den;
    const half = (z / den) * Math.sqrt((ph * (1 - ph)) / trials + z2 / (4 * trials * trials));
    return { lo: Math.max(0, centre - half), hi: Math.min(1, centre + half), half, centre };
  };
  const z = zOf(L);
  const W = wald(z); const S = wilson(z);
  const chosen = method === 'wilson' ? S : W;
  const dp = Math.max(2, placesFor(chosen.half * 100));
  const pc = (x) => `${fx(x * 100, dp)}%`;
  const range = (r) => `${pc(r.lo)} to ${pc(r.hi)}`;
  const fewer = Math.min(successes, trials - successes);
  const zs = round(z, 4).toFixed(4);
  const nn = group(trials);
  Object.assign(out, {
    interval: range(chosen),
    lower: pc(chosen.lo), upper: pc(chosen.hi),
    margin: method === 'wald' ? `± ${fx(W.half * 100, dp)} percentage points` : `± ${fx(S.half * 100, dp)} percentage points around ${pc((S.lo + S.hi) / 2)}`,
    critical: `z* = ${round(z, 4).toFixed(4)}`,
    // The working and the standard error follow the interval shown: Wilson's
    // margin is z* times sqrt(p(1 - p)/n + z²/4n²) / (1 + z²/n).
    se: `${maSig((method === 'wilson' ? S.half / z : Math.sqrt((ph * (1 - ph)) / trials)) * 100, 6)} percentage points`,
    estimate: `${maSig(ph * 100, 8)}% (${group(successes)} of ${group(trials)})`,
    wald: range(W), wilson: range(S),
    formula: method === 'wilson'
      ? `(${maSig(ph, 8)} + ${zs}²/(2 x ${nn}) ± ${zs} x √(${maSig(ph, 6)} x ${maSig(1 - ph, 6)} / ${nn} + ${zs}²/(4 x ${nn}²))) / (1 + ${zs}²/${nn}) = ${maSig(S.centre, 6)} ± ${maSig(S.half, 4)}`
      : `${maSig(ph, 8)} ± ${zs} x √(${maSig(ph, 6)} x ${maSig(1 - ph, 6)} / ${nn}) = ${maSig(ph, 6)} ± ${maSig(W.half, 4)}`,
    check: fewer >= 10
      ? `Successes and failures are both at least 10 (${group(successes)} and ${group(trials - successes)}): the normal approximation behind both intervals is reasonable.`
      : `Only ${group(fewer)} ${successes <= trials - successes ? 'successes' : 'failures'}: the Wald interval is unreliable here; use the Wilson interval.`,
  });
  out.rows = LEVEL_TABLE.map((lv) => {
    const zz = zOf(lv); const r = method === 'wilson' ? wilson(zz) : wald(zz);
    return { level: `${lv}%`, critical: `z* = ${round(zz, 4).toFixed(4)}`, margin: `± ${fx(r.half * 100, dp)} points`, interval: range(r) };
  });
  return {
    values: out,
    assumptions: [
      'The sample is random and each answer is independent of the others.',
      'A Wald or Wilson interval that would pass 0% or 100% is cut at that bound.',
    ],
  };
}

// ---- 4. Deviation value (hensachi) -----------------------------------------------------

const HENSACHI_BANDS = [80, 75, 70, 65, 60, 55, 50, 45, 40, 35, 30, 25, 20];
const upperTail = (z) => 0.5 * gsErfc(z / Math.SQRT2);
const pctText = (x) => `${maSig(x * 100, 4)}%`;
const rankText = (share, takers) => `about ${group(Math.min(takers, Math.max(1, Math.round(share * takers) + 1)))} of ${group(takers)}`;

export function nwHensachi({ mode = 'score', score, target, mean, sd, takers = 1000 }) {
  pickOpt(mode, ['score', 'target'], 'mode');
  need(mean, 'mean', { min: -1e6, max: 1e6 });
  need(sd, 'sd', { exclusiveMin: 0, max: 1e6 });
  need(takers, 'takers', { min: 1, max: 1e7, int: true });
  let x; let T;
  if (mode === 'score') {
    x = need(score, 'score', { min: -1e6, max: 1e6 });
    T = 50 + (10 * (x - mean)) / sd;
  } else {
    T = need(target, 'target', { min: 0, max: 100 });
    x = mean + (sd * (T - 50)) / 10;
  }
  const z = (T - 50) / 10;
  const above = upperTail(z);
  const rows = HENSACHI_BANDS.map((h) => {
    const zz = (h - 50) / 10;
    return { hensachi: String(h), z: zz.toFixed(1), top: pctText(upperTail(zz)), percentile: pctText(gsNormalCdf(zz)), score: maSig(round(mean + sd * zz, 4), 10), rank: rankText(upperTail(zz), takers) };
  });
  const hText = round(T, 1).toFixed(1);
  const xText = maSig(round(x, 4), 10);
  return {
    values: {
      result: mode === 'score' ? hText : xText,
      hensachi: hText,
      score: xText,
      z: round(z, 4).toFixed(4),
      top: pctText(above),
      percentile: pctText(gsNormalCdf(z)),
      rank: rankText(above, takers),
      formula: mode === 'score'
        ? `50 + 10 x (${maSig(x, 10)} - ${maSig(mean, 10)}) / ${maSig(sd, 10)} = ${hText}`
        : `${maSig(mean, 10)} + ${maSig(sd, 10)} x (${maSig(T, 6)} - 50) / 10 = ${xText}`,
      rows,
    },
    assumptions: [
      'The scores are assumed to follow a normal distribution with the mean and standard deviation entered.',
      'A deviation value says where a score stands within one group of test takers; it does not compare different tests.',
    ],
  };
}

// ---- 5. Stem and leaf plot ---------------------------------------------------------------

export const NW_LEAF_UNITS = ['auto', '0.001', '0.01', '0.1', '1', '10', '100', '1000', '10000'];
const MAX_LINES = 100;
const decimalsOf = (x) => {
  const s = String(Math.abs(x));
  if (/e/.test(s)) { const [m, e] = s.split('e'); return Math.max(0, (m.split('.')[1] || '').length - Number(e)); }
  return (s.split('.')[1] || '').length;
};
const medianOf = (xs) => { const m = Math.floor(xs.length / 2); return xs.length % 2 ? xs[m] : (xs[m - 1] + xs[m]) / 2; };
// Five number summary with the quartiles as medians of the lower and upper
// halves, the median left out of both halves when the count is odd.
export function nwFiveNumbers(sorted) {
  const n = sorted.length;
  const lower = sorted.slice(0, Math.floor(n / 2));
  const upper = sorted.slice(Math.ceil(n / 2));
  return { min: sorted[0], q1: medianOf(lower.length ? lower : sorted), median: medianOf(sorted), q3: medianOf(upper.length ? upper : sorted), max: sorted[n - 1] };
}

export function nwStemLeaf({ numbers, leafUnit = 'auto', split = '1' }) {
  const xs = gsParseNumbers(numbers, 'numbers', 2);
  pickOpt(leafUnit, NW_LEAF_UNITS, 'leafUnit');
  pickOpt(split, ['1', '2', '5'], 'split');
  const parts = Number(split);
  const sorted = [...xs].sort((a, b) => a - b);
  // Stem and leaf of x at leaf unit u: the digits of |x| / u, cut (not rounded)
  // to a whole number; ord orders the stems, -0 below 0.
  const place = (x, u) => {
    const v = Math.trunc(round(Math.abs(x) / u, 6));
    const m = Math.floor(v / 10);
    const leaf = v % 10;
    const neg = x < 0;
    return { ord: neg ? -(m + 1) : m, label: `${neg ? '-' : ''}${m}`, leaf, neg, line: Math.floor(leaf / (10 / parts)) };
  };
  const stemsFor = (u) => place(sorted[sorted.length - 1], u).ord - place(sorted[0], u).ord + 1;
  let u;
  if (leafUnit === 'auto') {
    const minExp = -Math.min(3, Math.max(...xs.map(decimalsOf)));
    let e = minExp;
    while (e < 12 && stemsFor(10 ** e) > 20) e += 1;
    u = 10 ** e;
  } else {
    u = Number(leafUnit);
  }
  if (sorted[sorted.length - 1] / u > 9e14 || -sorted[0] / u > 9e14) throw err('above_max', 'leafUnit');
  if (stemsFor(u) * parts > MAX_LINES) throw err('too_many_items', 'leafUnit');
  const pts = sorted.map((x) => ({ x, ...place(x, u) }));
  const lineKey = (ord, line, neg) => `${ord}:${neg ? parts - 1 - line : line}`;
  const byLine = new Map();
  for (const p of pts) {
    const key = lineKey(p.ord, p.line, p.neg);
    if (!byLine.has(key)) byLine.set(key, []);
    byLine.get(key).push(p.leaf);
  }
  // Every line from the first value's to the last value's, empty ones included.
  const rows = [];
  const first = pts[0]; const last = pts[pts.length - 1];
  for (let ord = first.ord; ord <= last.ord; ord += 1) {
    const neg = ord < 0;
    const label = neg ? `-${-ord - 1}` : String(ord);
    for (let i = 0; i < parts; i += 1) {
      if (ord === first.ord && i < (first.neg ? parts - 1 - first.line : first.line)) continue;
      if (ord === last.ord && i > (last.neg ? parts - 1 - last.line : last.line)) continue;
      const leaves = byLine.get(`${ord}:${i}`) || [];
      // Negative stems list their leaves from the largest digit down, so the plot reads in increasing order.
      const shown = neg ? [...leaves].sort((a, b) => b - a) : leaves;
      rows.push({ stem: label, leaves: shown.join(' '), count: leaves.length });
    }
  }
  const unitText = maSig(u, 6);
  const keyPt = pts[Math.floor(pts.length / 2)];
  const keyValue = (keyPt.neg ? -1 : 1) * (Math.floor(Math.trunc(round(Math.abs(keyPt.x) / u, 6)) / 10) * 10 + keyPt.leaf) * u;
  const f = nwFiveNumbers(sorted);
  const iqr = f.q3 - f.q1;
  const lowF = f.q1 - 1.5 * iqr; const highF = f.q3 + 1.5 * iqr;
  const outliers = sorted.filter((x) => x < lowF - 1e-9 || x > highF + 1e-9);
  const truncated = sorted.some((x) => Math.abs(round(Math.abs(x) / u, 6) - Math.trunc(round(Math.abs(x) / u, 6))) > 1e-9);
  const P = (x) => gsPlain(x, 6);
  const mean = sorted.reduce((a, b) => a + b, 0) / sorted.length;
  return {
    values: {
      five: `${P(f.min)}, ${P(f.q1)}, ${P(f.median)}, ${P(f.q3)}, ${P(f.max)}`,
      key: `${keyPt.label} | ${keyPt.leaf} means ${P(round(keyValue, 6))}`,
      leafUnit: unitText,
      count: sorted.length,
      min: P(f.min), q1: P(f.q1), median: P(f.median), q3: P(f.q3), max: P(f.max),
      iqr: P(iqr), range: P(f.max - f.min), mean: P(mean),
      outliers: outliers.length ? outliers.map(P).join(', ') : 'None beyond 1.5 x IQR from the quartiles',
      truncated: truncated ? `Some values have digits below the leaf unit ${unitText}; they are cut off, not rounded, in the plot (the summary uses the exact values).` : null,
      rows,
    },
    assumptions: [
      'Each value is split into a stem (all digits but the last shown) and a leaf (the last shown digit) at the leaf unit; digits below the leaf unit are cut off.',
      'Quartiles are the medians of the lower and upper halves of the sorted data, leaving the median out when the count is odd.',
    ],
  };
}

// ---- 6. Factors and multiples -------------------------------------------------------------

const powText = (fs) => (fs.length ? fs.map(([p, e]) => (e > 1 ? `${group(p)}${maSup(e)}` : group(p))).join(' x ') : '1');
const LIST_ALL = 240;
const LIST_EDGE = 120;
const PAIR_ROWS = 100;

export function nwFactors({ n, multiples = 10 }) {
  need(n, 'n', { min: 1, max: 1e12, int: true });
  need(multiples, 'multiples', { min: 1, max: 100, int: true });
  const fs = maFactorize(n);
  let ds = [1];
  for (const [p, e] of fs) ds = ds.flatMap((d) => Array.from({ length: e + 1 }, (_, i) => d * p ** i));
  ds.sort((x, y) => x - y);
  const count = ds.length;
  const sum = ds.reduce((a, b) => a + b, 0);
  const aliquot = sum - n;
  const r2 = Math.round(Math.sqrt(n)); const r3 = Math.round(Math.cbrt(n));
  const square = r2 * r2 === n; const cube = r3 * r3 * r3 === n;
  const list = count <= LIST_ALL
    ? ds.map(group).join(', ')
    : `${ds.slice(0, LIST_EDGE).map(group).join(', ')}, ... , ${ds.slice(-LIST_EDGE).map(group).join(', ')}`;
  const pairs = Math.ceil(count / 2);
  const rows = [];
  for (let i = 0; i < Math.min(pairs, PAIR_ROWS); i += 1) {
    rows.push({ pair: String(i + 1), a: group(ds[i]), b: group(ds[count - 1 - i]), product: `${group(ds[i])} x ${group(ds[count - 1 - i])} = ${group(n)}` });
  }
  const kind = n === 1 ? 'Neither: 1 is neither prime nor composite' : count === 2 ? `Prime: ${group(n)} has exactly two factors, 1 and itself` : `Composite: ${group(n)} has ${group(count)} factors`;
  const perfect = aliquot === n ? 'Perfect: the proper factors add up to the number' : aliquot > n ? `Abundant: the proper factors add up to ${group(aliquot)}, more than the number` : `Deficient: the proper factors add up to ${group(aliquot)}, less than the number`;
  return {
    values: {
      count,
      list,
      pairs,
      sum,
      properSum: aliquot,
      kind,
      perfect,
      square: square ? `Yes: ${group(n)} = ${group(r2)}²` : `No: √${group(n)} ≈ ${maSig(Math.sqrt(n), 8)}`,
      cube: cube ? `Yes: ${group(n)} = ${group(r3)}³` : null,
      parity: n % 2 === 0 ? 'Even' : 'Odd',
      primeFactors: n === 1 ? '1 (no prime factors)' : powText(fs),
      multiples: Array.from({ length: multiples }, (_, i) => group(n * (i + 1))).join(', '),
      morePairs: pairs > PAIR_ROWS ? `The table shows the first ${PAIR_ROWS} of ${group(pairs)} factor pairs.` : null,
      rows,
    },
    assumptions: [
      'Factors are the positive whole numbers that divide the number exactly; negative factors are their opposites.',
      'Multiples are the number times 1, 2, 3 and so on.',
    ],
  };
}

// ---- 7. Least common denominator ------------------------------------------------------------

const lcmBig = (a, b) => (a / maGcdBig(a, b)) * b;
const splitList = (text, field) => {
  if (typeof text !== 'string') throw err('invalid_text', field);
  const items = text.split(/[,;]/).map((s) => s.trim()).filter(Boolean);
  if (items.length < 2) throw err('too_few_items', field);
  if (items.length > 6) throw err('too_many_items', field);
  return items;
};
const cmp = (x, y) => (x.n * y.d < y.n * x.d ? -1 : x.n * y.d > y.n * x.d ? 1 : 0);

export function nwLcd({ fractions, simplify = true }) {
  const items = splitList(fractions, 'fractions');
  const raw = items.map((s) => maParseFraction(s, 'fractions'));
  const fr = raw.map((x) => (simplify ? Q(x.n, x.d) : { n: x.n, d: x.d }));
  const rows = [];
  const changed = fr.some((x, i) => x.n !== raw[i].n || x.d !== raw[i].d) || items.some((s, i) => s.replace(/\s/g, '') !== qfrac(fr[i]));
  if (changed) rows.push({ step: simplify ? 'Write as fractions in lowest terms' : 'Write as fractions', working: items.map((s, i) => `${s} = ${qfrac(fr[i])}`).join(', ') });
  const dens = fr.map((x) => x.d);
  const uniq = [...new Set(dens)].sort((a, b) => (a < b ? -1 : 1));
  rows.push({ step: 'Denominators', working: dens.map(String).join(', ') });
  const facts = uniq.map((d) => [d, maFactorize(Number(d))]);
  rows.push({ step: 'Prime factors of each denominator', working: facts.map(([d, f]) => `${d} = ${d === 1n ? '1' : powText(f)}`).join('; ') });
  const highest = new Map();
  for (const [, f] of facts) for (const [p, e] of f) highest.set(p, Math.max(highest.get(p) || 0, e));
  const top = [...highest].sort((a, b) => a[0] - b[0]);
  const lcd = dens.reduce((a, b) => lcmBig(a, b), 1n);
  const working = top.length ? `${powText(top)} = ${group(lcd)}` : '1';
  rows.push({ step: 'LCD: every prime at its highest power', working });
  const over = fr.map((x) => {
    const k = lcd / x.d;
    const num = x.n * k;
    rows.push({ step: `Rewrite ${qfrac(x)}`, working: k === 1n ? `${x.n}/${x.d} already has the denominator ${group(lcd)}` : `(${x.n} x ${group(k)}) / (${x.d} x ${group(k)}) = ${group(num)}/${group(lcd)}` });
    return `${group(num)}/${group(lcd)}`;
  });
  const order = fr.map((x, i) => ({ x, i })).sort((a, b) => cmp(a.x, b.x));
  const orderText = order.map(({ x }, j) => (j === 0 ? '' : cmp(order[j - 1].x, x) === 0 ? ' = ' : ' < ') + qfrac(x)).join('');
  rows.push({ step: 'Compare the numerators', working: orderText });
  return {
    values: {
      lcd: group(lcd),
      rewritten: over.join(', '),
      working,
      order: orderText,
      count: fr.length,
      rows,
    },
    assumptions: [
      'The least common denominator is the least common multiple of the denominators.',
      simplify ? 'Each fraction is put in lowest terms first, which can make the LCD smaller.' : 'The denominators are used as typed, without simplifying the fractions first.',
    ],
  };
}

// ---- 8. Fraction, decimal and percent converter ---------------------------------------------

// Parse "3/8", "2 3/4", "0.375", "0.1(6)", "37.5%" or "12 1/2%". Returns the
// exact value and how it was written.
export function nwParseNumberForm(text, readAs = 'number') {
  if (typeof text === 'number') text = String(text);
  if (typeof text !== 'string' || !text.trim()) throw err('required', 'value');
  let s = text.trim().replace(/\s+/g, ' ');
  const pct = readAs === 'percent' || /%$/.test(s);
  s = s.replace(/ ?%$/, '');
  if (!s) throw err('invalid_fraction', 'value');
  let q; let form; let parts = null;
  const m = s.match(/^([+-]?)(\d*)\.(\d*)\((\d+)\)$/);
  if (m) {
    const [, sign, I0, F, R] = m;
    const I = I0 || '0';
    if (I.length > 9 || F.length > 9 || R.length > 9) throw err('too_long', 'value');
    const big = BigInt(I + F + R); const small = BigInt(I + F);
    const num = big - small;
    const den = 10n ** BigInt(F.length) * (10n ** BigInt(R.length) - 1n);
    q = Q(sign === '-' ? -num : num, den);
    form = 'repeating';
    parts = { I, F, R, sign, num, den, big, small };
  } else {
    const r = maParseFraction(s, 'value');
    q = Q(r.n, r.d);
    form = /\d \d+ ?\//.test(s) ? 'mixed' : s.includes('/') ? 'fraction' : s.includes('.') ? 'decimal' : 'integer';
    parts = { raw: r };
  }
  return { q, form, pct, parts, typed: s };
}

const decimalText = (q) => {
  const e = maDecimal(q.n, q.d, 60);
  return e.text || e.repeating || `${maFmt(qnum(q), 10)} (rounded; the repeating block is longer than 60 digits)`;
};

export function nwFractionConvert({ value, readAs = 'number' }) {
  pickOpt(readAs, ['number', 'percent'], 'readAs');
  const { q: typedQ, form, pct, parts, typed } = nwParseNumberForm(value, readAs);
  const q = pct ? Q(typedQ.n, typedQ.d * 100n) : typedQ;
  const rows = [];
  const pre = pct ? `${typed}%` : typed;
  // How the typed number becomes a fraction.
  const simplifyRow = (n0, d0, label = 'Simplify') => {
    const g = maGcdBig(n0, d0);
    const r = Q(n0, d0);
    rows.push({ step: g > 1n ? `${label}: divide both by the GCF ${g}` : label, working: g > 1n ? `${n0}/${d0} = ${qfrac(r)}` : `${qfrac(r)} is already in lowest terms` });
  };
  if (pct && (form === 'decimal' || form === 'integer')) {
    const r = parts.raw;
    const dp = (typed.split('.')[1] || '').length;
    const den = 10n ** BigInt(dp);
    const num = r.n * (den / r.d);
    rows.push({ step: 'Percent means per hundred: divide by 100', working: dp ? `${pre} = ${typed}/100 = ${num}/${den * 100n}` : `${pre} = ${num}/100` });
    simplifyRow(num, den * 100n);
  } else if (form === 'repeating') {
    const { I, F, R, num, den, big, small } = parts;
    const shown = `${I}.${F}${R}${R}...`;
    const hi = 10n ** BigInt(F.length + R.length); const lo = 10n ** BigInt(F.length);
    rows.push({ step: 'Call the repeating decimal x', working: `x = ${shown}` });
    rows.push({ step: 'Shift by the repeating block and subtract', working: `${group(hi)}x - ${group(lo)}x = ${group(big)} - ${group(small)}, so ${group(hi - lo)}x = ${group(num)}` });
    rows.push({ step: 'Divide and simplify', working: `x = ${num}/${den} = ${qfrac(typedQ)}` });
  } else if (form === 'decimal') {
    const r = parts.raw;
    const dp = (typed.split('.')[1] || '').length;
    const den = 10n ** BigInt(dp);
    rows.push({ step: `Write over ${group(den)} (${dp} decimal place${dp === 1 ? '' : 's'})`, working: `${typed} = ${r.n * (den / r.d)}/${den}` });
    simplifyRow(r.n * (den / r.d), den);
  } else if (form === 'mixed') {
    const r = parts.raw;
    rows.push({ step: 'Mixed number to an improper fraction', working: `${typed} = ${r.n}/${r.d} (whole number x denominator + numerator, over the denominator)` });
    simplifyRow(r.n, r.d);
  } else if (form === 'fraction') {
    simplifyRow(parts.raw.n, parts.raw.d);
  }
  if (pct && form !== 'decimal' && form !== 'integer') {
    rows.push({ step: 'Percent means per hundred: divide by 100', working: `${pre} = (${qfrac(typedQ)}) / 100 = ${typedQ.n}/${typedQ.d * 100n} = ${qfrac(q)}` });
  }
  const simplest = qfrac(q);
  const mixed = maMixed(q);
  const dec = maDecimal(q.n, q.d, 60);
  const decimal = decimalText(q);
  const rounded = dec.text ? null : maFmt(qnum(q), 10);
  if (mixed !== simplest) {
    const w = q.n / q.d; const rem = babs(q.n % q.d);
    rows.push({ step: 'To a mixed number', working: `${babs(q.n)} ÷ ${q.d} = ${babs(w)} remainder ${rem}, so ${simplest} = ${mixed}` });
  }
  rows.push({ step: 'To a decimal', working: q.d === 1n ? `${simplest} is a whole number` : `${q.n} ÷ ${q.d} = ${decimal}${dec.repeating ? ' (the digits in brackets repeat)' : ''}` });
  const p100 = Q(q.n * 100n, q.d);
  const pdec = maDecimal(p100.n, p100.d, 60);
  const percent = `${pdec.text || pdec.repeating || maFmt(qnum(p100), 8)}%`;
  rows.push({ step: 'To a percent: multiply by 100', working: `${simplest} x 100 = ${percent}` });
  let terminates;
  if (q.d === 1n) terminates = 'A whole number: no decimal part';
  else if (q.d > 1000000000000n) terminates = dec.text ? 'Terminates: the denominator has no prime factor other than 2 and 5' : 'Repeats: the denominator has a prime factor other than 2 and 5';
  else {
    const dFactors = maFactorize(Number(q.d));
    const other = dFactors.filter(([p]) => p !== 2 && p !== 5).map(([p]) => group(p));
    terminates = other.length === 0
      ? `Terminates: the denominator ${group(q.d)} = ${powText(dFactors)} has no prime factor other than 2 and 5`
      : `Repeats: the denominator ${group(q.d)} = ${powText(dFactors)} has the prime factor${other.length > 1 ? 's' : ''} ${other.join(', ')}`;
  }
  const equivalent = [1n, 2n, 3n, 4n, 5n, 6n].map((k) => `${q.n * k}/${q.d * k}`).join(' = ');
  return {
    values: {
      simplest,
      mixed: mixed !== simplest ? mixed : null,
      decimal,
      rounded,
      percent,
      percentRounded: pdec.text ? null : `${maFmt(qnum(p100), 6)}%`,
      percentMixed: pdec.text || p100.d === 1n ? null : `${maMixed(p100)}%`,
      equivalent,
      reciprocal: q.n === 0n ? null : qfrac(Q(q.d, q.n)),
      terminates,
      rows,
    },
    assumptions: [
      'The conversion is exact: decimals become fractions over a power of ten and a repeating block in brackets repeats for ever.',
      'A % sign, or reading the number as a percent, divides it by 100.',
    ],
  };
}

export const ENGINES = {
  EVERYDAY: {
    nwCombinations, nwProbability, nwConfidenceInterval, nwHensachi,
    nwStemLeaf, nwFactors, nwLcd, nwFractionConvert,
  },
};
