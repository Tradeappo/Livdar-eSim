// Family statistics: engine functions (owned by its builder).
//
// Inferential and descriptive statistics with the working shown: t-tests,
// odds, Bayes' theorem, sampling distributions (central limit theorem),
// margin of error and sample size, standard error, coefficient of variation,
// correlation and least squares regression, the empirical rule, sums of
// squares, outliers, the Poisson distribution and a number sorter. Pure,
// deterministic functions; every input is checked here.
//
// Distributions: the standard normal (erf series and erfc continued fraction,
// geomstats), Student's t through the regularized incomplete beta function and
// ln Γ by Lanczos (numberwork), and the Poisson probabilities in log space
// with ln Γ, so no factorial overflows. Tests compare them with table values.

import { EngineInputError, round } from '../../core.js';
import { gsParseNumbers, gsNormalCdf, gsNormalInv, gsErfc, gsPlain } from '../geomstats/engines.js';
import { nwTUpper, nwTInv, nwLnGamma, nwFiveNumbers } from '../numberwork/engines.js';
import { maSci } from '../maths/engines.js';

const err = (code, field) => new EngineInputError(code, field);
const need = (v, field, { min = -Infinity, max = Infinity, exclusiveMin = false, exclusiveMax = false, int = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw err('required', field);
  if (int && !Number.isInteger(v)) throw err('not_an_integer', field);
  if (exclusiveMin ? v <= min : v < min) throw err('below_min', field);
  if (exclusiveMax ? v >= max : v > max) throw err('above_max', field);
  return v;
};
const oneOf = (v, list, field) => {
  if (!list.includes(v)) throw err('invalid_option', field);
  return v;
};
const given = (v) => v !== undefined && v !== null && !(typeof v === 'string' && v.trim() === '');
const q = (x) => ({ n: Object.is(x, -0) ? 0 : x });
const q6 = (x) => q(round(x, 6));
const q4 = (x) => q(round(x, 4));
// Number in working text: up to 6 significant digits, no grouping, never "-0".
const p6 = (x) => {
  if (x === 0 || !Number.isFinite(x)) return '0';
  const v = Math.abs(x) >= 1e-4 && Math.abs(x) < 1e12 ? round(x, Math.max(0, 5 - Math.floor(Math.log10(Math.abs(x))))) : Number(x.toPrecision(6));
  return String(Object.is(v, -0) ? 0 : v);
};
// Operand in working text: a negative number goes in brackets.
const pw = (x) => { const t = p6(x); return t.startsWith('-') ? `(${t})` : t; };
const sumOf = (xs) => xs.reduce((a, x) => a + x, 0);
// Scientific text for a probability below 0.0001 (the decimal shows 0 there).
const sciSmall = (p) => (p > 0 && p < 1e-4 ? maSci(p, 3) : null);

export const SX_VALUE_MAX = 1e12;
export const SX_N_MAX = 1e8;
export const SX_LEVELS = ['80', '90', '95', '98', '99', '99.9'];

// ---- Distributions ------------------------------------------------------------------

// Standard normal: share below z, share above z (accurate far in the tail),
// and the z with a given upper tail.
export const sxNormalCdf = (z) => gsNormalCdf(z);
export const sxNormalUpper = (z) => (z > 0 ? 0.5 * gsErfc(z / Math.SQRT2) : 1 - gsNormalCdf(z));
export const sxZCritical = (tail) => -gsNormalInv(tail);
// Student's t with v degrees of freedom (v may be fractional, as in Welch's test).
export const sxTUpper = (t, v) => (t >= 0 ? nwTUpper(t, v) : 1 - nwTUpper(-t, v));
export const sxTCdf = (t, v) => (t >= 0 ? 1 - nwTUpper(t, v) : nwTUpper(-t, v));
export const sxTCritical = (tail, v) => nwTInv(tail, v);
// Poisson: P(X = k) = e^(-λ) λ^k / k!, in log space.
export const sxPoissonPmf = (k, lam) => Math.exp(k * Math.log(lam) - lam - nwLnGamma(k + 1));
// P(X ≤ k) and P(X > k), each summed directly on its own side so a tiny tail
// keeps its precision.
export function sxPoissonTails(k, lam) {
  if (k < 0) return { le: 0, gt: 1 };
  if (k < lam) {
    let s = 0;
    for (let j = 0; j <= k; j += 1) s += sxPoissonPmf(j, lam);
    return { le: s, gt: 1 - s };
  }
  let s = 0;
  for (let j = k + 1; j < k + 1e6; j += 1) {
    const t = sxPoissonPmf(j, lam);
    s += t;
    if (t === 0 || t < s * 1e-17) break;
  }
  return { le: 1 - s, gt: s };
}

const levelZ = (level) => sxZCritical((1 - Number(level) / 100) / 2);
const stats = (xs) => {
  const n = xs.length;
  const mean = sumOf(xs) / n;
  const ss = sumOf(xs.map((x) => (x - mean) ** 2));
  return { n, mean, ss, sd: n > 1 ? Math.sqrt(ss / (n - 1)) : 0 };
};
const fpcOf = (N, n, field) => {
  if (!given(N)) return null;
  need(N, field, { min: 1, max: 1e10, int: true });
  if (N < n) throw err('below_min', field);
  return N === n ? 0 : Math.sqrt((N - n) / (N - 1));
};

// ---- 1. t-test ------------------------------------------------------------------------

export const SX_T_TESTS = ['one', 'welch', 'pooled', 'paired'];
export const SX_ALPHAS = ['0.1', '0.05', '0.01', '0.001'];

export function sxTTest({ test = 'welch', data = 'summary', tails = 'two', alpha = '0.05', mean1, sd1, n1, mean2, sd2, n2, mu0 = 0, d0 = 0, list1, list2 }) {
  oneOf(test, SX_T_TESTS, 'test');
  oneOf(data, ['summary', 'lists'], 'data');
  oneOf(tails, ['two', 'greater', 'less'], 'tails');
  oneOf(alpha, SX_ALPHAS, 'alpha');
  const a = Number(alpha);
  const two = test === 'welch' || test === 'pooled';
  let s1, s2 = null;
  if (data === 'lists') {
    const xs = gsParseNumbers(list1, 'list1', 2);
    if (test === 'one') s1 = stats(xs);
    else {
      const ys = gsParseNumbers(list2, 'list2', 2);
      if (test === 'paired') {
        if (ys.length !== xs.length) throw err(ys.length < xs.length ? 'too_few_items' : 'too_many_items', 'list2');
        s1 = stats(xs.map((x, i) => x - ys[i]));
      } else { s1 = stats(xs); s2 = stats(ys); }
    }
    if (s1.sd === 0 && (!s2 || s2.sd === 0)) throw err('division_by_zero', 'list1');
  } else {
    s1 = {
      mean: need(mean1, 'mean1', { min: -SX_VALUE_MAX, max: SX_VALUE_MAX }),
      sd: need(sd1, 'sd1', { min: 0, exclusiveMin: true, max: SX_VALUE_MAX }),
      n: need(n1, 'n1', { min: 2, max: SX_N_MAX, int: true }),
    };
    if (two) {
      s2 = {
        mean: need(mean2, 'mean2', { min: -SX_VALUE_MAX, max: SX_VALUE_MAX }),
        sd: need(sd2, 'sd2', { min: 0, exclusiveMin: true, max: SX_VALUE_MAX }),
        n: need(n2, 'n2', { min: 2, max: SX_N_MAX, int: true }),
      };
    }
  }
  const h = test === 'one' ? need(mu0, 'mu0', { min: -SX_VALUE_MAX, max: SX_VALUE_MAX }) : need(d0, 'd0', { min: -SX_VALUE_MAX, max: SX_VALUE_MAX });
  const rows = [];
  let est, se, df, sp;
  const sym = test === 'one' ? 'μ' : test === 'paired' ? 'μd' : 'μ1 - μ2';
  if (!two) {
    est = s1.mean;
    se = s1.sd / Math.sqrt(s1.n);
    df = s1.n - 1;
    sp = s1.sd;
    const bar = test === 'paired' ? 'd̄' : 'x̄';
    if (test === 'paired') rows.push({ step: 'Differences', working: 'd = value in list 1 - value in list 2, for each pair', value: null });
    rows.push({ step: 'Sample', working: `${bar} = ${p6(s1.mean)}, s = ${p6(s1.sd)}, n = ${s1.n}`, value: q6(s1.mean) });
    rows.push({ step: 'Standard error', working: `SE = s / √n = ${p6(s1.sd)} / √${s1.n}`, value: q6(se) });
    rows.push({ step: 't statistic', working: `t = (${bar} - ${p6(h)}) / SE = (${p6(s1.mean)} - ${pw(h)}) / ${p6(se)}`, value: null });
    rows.push({ step: 'Degrees of freedom', working: `df = n - 1 = ${s1.n} - 1`, value: q(df) });
  } else {
    est = s1.mean - s2.mean;
    const v1 = (s1.sd ** 2) / s1.n, v2 = (s2.sd ** 2) / s2.n;
    sp = Math.sqrt(((s1.n - 1) * s1.sd ** 2 + (s2.n - 1) * s2.sd ** 2) / (s1.n + s2.n - 2));
    rows.push({ step: 'Sample 1', working: `x̄1 = ${p6(s1.mean)}, s1 = ${p6(s1.sd)}, n1 = ${s1.n}`, value: q6(s1.mean) });
    rows.push({ step: 'Sample 2', working: `x̄2 = ${p6(s2.mean)}, s2 = ${p6(s2.sd)}, n2 = ${s2.n}`, value: q6(s2.mean) });
    if (test === 'welch') {
      se = Math.sqrt(v1 + v2);
      df = (v1 + v2) ** 2 / (v1 ** 2 / (s1.n - 1) + v2 ** 2 / (s2.n - 1));
      rows.push({ step: 'Standard error', working: `SE = √(s1²/n1 + s2²/n2) = √(${p6(v1)} + ${p6(v2)})`, value: q6(se) });
    } else {
      se = sp * Math.sqrt(1 / s1.n + 1 / s2.n);
      df = s1.n + s2.n - 2;
      rows.push({ step: 'Pooled standard deviation', working: `sp = √(((n1 - 1)s1² + (n2 - 1)s2²) / (n1 + n2 - 2))`, value: q6(sp) });
      rows.push({ step: 'Standard error', working: `SE = sp x √(1/n1 + 1/n2) = ${p6(sp)} x √(1/${s1.n} + 1/${s2.n})`, value: q6(se) });
    }
    rows.push({ step: 't statistic', working: `t = (x̄1 - x̄2 - ${pw(h)}) / SE = (${p6(est)} - ${pw(h)}) / ${p6(se)}`, value: null });
    rows.push({ step: 'Degrees of freedom', working: test === 'welch' ? 'Welch: df = (s1²/n1 + s2²/n2)² / ((s1²/n1)²/(n1 - 1) + (s2²/n2)²/(n2 - 1))' : `df = n1 + n2 - 2 = ${s1.n} + ${s2.n} - 2`, value: q4(df) });
  }
  if (!(se > 0)) throw err('division_by_zero', data === 'lists' ? 'list1' : 'sd1');
  const t = (est - h) / se;
  rows[rows.findIndex((r) => r.step === 't statistic')].value = q4(t);
  let p;
  if (tails === 'two') p = Math.min(1, 2 * nwTUpper(Math.abs(t), df));
  else if (tails === 'greater') p = sxTUpper(t, df);
  else p = sxTCdf(t, df);
  const crit = sxTCritical(tails === 'two' ? a / 2 : a, df);
  const reject = p <= a;
  const tci = sxTCritical(a / 2, df);
  const pWork = tails === 'two' ? 'p = 2 x P(T > |t|)' : tails === 'greater' ? 'p = P(T > t)' : 'p = P(T < t)';
  rows.push({ step: 'p-value', working: `${pWork} with ${p6(df)} df`, value: q6(p) });
  rows.push({ step: 'Critical value', working: `t* for α = ${alpha}, ${tails === 'two' ? 'two-sided' : 'one-sided'}`, value: q4(tails === 'less' ? -crit : crit) });
  rows.push({ step: 'Decision', working: reject ? `p = ${p6(p)} ≤ α = ${alpha}: reject H0` : `p = ${p6(p)} > α = ${alpha}: do not reject H0`, value: null });
  const op = tails === 'two' ? '≠' : tails === 'greater' ? '>' : '<';
  return {
    values: {
      t: q4(t),
      p: q6(p),
      pSci: sciSmall(p),
      df: q4(df),
      decision: reject ? 'reject' : 'keep',
      hypotheses: `H0: ${sym} = ${p6(h)}; H1: ${sym} ${op} ${p6(h)}`,
      critical: q4(tails === 'less' ? -crit : crit),
      estimate: q6(est),
      se: q6(se),
      ciLevel: round((1 - a) * 100, 1),
      ciLow: q6(est - tci * se),
      ciHigh: q6(est + tci * se),
      cohenD: sp > 0 ? q4((est - h) / sp) : null,
      mean1: q6(s1.mean), sd1: q6(s1.sd), n1: s1.n,
      mean2: s2 ? q6(s2.mean) : null, sd2: s2 ? q6(s2.sd) : null, n2: s2 ? s2.n : null,
      rows,
    },
    assumptions: [
      test === 'welch' ? 'Welch test: the two groups may have different variances; the degrees of freedom come from the Welch formula.'
        : test === 'pooled' ? 'Pooled test: the two groups are assumed to have the same variance.'
          : test === 'paired' ? 'Paired test: each value in list 1 belongs with the value in the same place in list 2.'
            : 'One-sample test against the hypothesised mean.',
      'The data are assumed to be independent random samples from roughly normal populations, or samples large enough for the t approximation.',
    ],
  };
}

// ---- 2. Odds ----------------------------------------------------------------------------

export const SX_ODDS_FROM = ['fractional', 'decimal', 'moneyline', 'favour', 'probability'];
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
// Best fraction a/b for x > 0 with b up to maxDen, when it matches x to 1e-9.
export function sxFraction(x, maxDen = 100) {
  let h0 = 0, h1 = 1, k0 = 1, k1 = 0, v = x;
  for (let i = 0; i < 40; i += 1) {
    const a = Math.floor(v);
    const h2 = a * h1 + h0, k2 = a * k1 + k0;
    if (k2 > maxDen) break;
    h0 = h1; h1 = h2; k0 = k1; k1 = k2;
    if (Math.abs(h1 / k1 - x) <= 1e-9 * x) break;
    const frac = v - a;
    if (frac < 1e-12) break;
    v = 1 / frac;
  }
  return k1 > 0 && Math.abs(h1 / k1 - x) <= 1e-9 * Math.max(1, x) ? [h1, k1] : null;
}
const ratioText = (num, den, sep) => {
  // num and den positive; whole numbers stay exact, others are approximated.
  if (Number.isInteger(num) && Number.isInteger(den) && num < 1e9 && den < 1e9) {
    const g = gcd(num, den);
    return `${num / g}${sep}${den / g}`;
  }
  const f = sxFraction(num / den);
  return f ? `${f[0]}${sep}${f[1]}` : `${p6(num / den)}${sep}1`;
};

export function sxOdds({ from = 'fractional', a, b, decimal, moneyline, pct }) {
  oneOf(from, SX_ODDS_FROM, 'from');
  let p, against, favour;
  const rows = [];
  if (from === 'fractional' || from === 'favour') {
    const x = need(a, 'a', { min: 0, exclusiveMin: true, max: 1e6 });
    const y = need(b, 'b', { min: 0, exclusiveMin: true, max: 1e6 });
    p = from === 'fractional' ? y / (x + y) : x / (x + y);
    against = from === 'fractional' ? [x, y] : [y, x];
    rows.push({ step: 'Probability', working: from === 'fractional' ? `p = b / (a + b) = ${p6(y)} / (${p6(x)} + ${p6(y)})` : `p = a / (a + b) = ${p6(x)} / (${p6(x)} + ${p6(y)})`, value: q6(p) });
  } else if (from === 'decimal') {
    const d = need(decimal, 'decimal', { min: 1, exclusiveMin: true, max: 1e6 });
    p = 1 / d;
    rows.push({ step: 'Probability', working: `p = 1 / decimal odds = 1 / ${p6(d)}`, value: q6(p) });
  } else if (from === 'moneyline') {
    const m = need(moneyline, 'moneyline', { min: -1e6, max: 1e6 });
    if (Math.abs(m) < 100) throw err('below_min', 'moneyline');
    p = m > 0 ? 100 / (m + 100) : -m / (-m + 100);
    rows.push({ step: 'Probability', working: m > 0 ? `p = 100 / (moneyline + 100) = 100 / (${p6(m)} + 100)` : `p = |moneyline| / (|moneyline| + 100) = ${p6(-m)} / (${p6(-m)} + 100)`, value: q6(p) });
  } else {
    p = need(pct, 'pct', { min: 0, exclusiveMin: true, max: 100, exclusiveMax: true }) / 100;
    rows.push({ step: 'Probability', working: `p = ${p6(pct)}% / 100`, value: q6(p) });
  }
  if (!against) against = [1 - p, p];
  const dec = 1 / p;
  const r = (1 - p) / p; // odds against as a single number (profit per 1 staked)
  const ml = p > 0.5 ? (-100 * p) / (1 - p) : (100 * (1 - p)) / p;
  const mlText = `${ml > 0 ? '+' : ml < 0 ? '-' : '+'}${p6(round(Math.abs(ml), 2))}`;
  const frac = ratioText(against[0], against[1], '/');
  rows.push({ step: 'Fractional odds (against)', working: `(1 - p) / p = ${p6(1 - p)} / ${p6(p)} = ${frac}`, value: q6(r) });
  rows.push({ step: 'Decimal odds', working: `1 / p = 1 / ${p6(p)}`, value: q6(dec) });
  rows.push({ step: 'Moneyline', working: p > 0.5 ? `-100 x p / (1 - p) = ${mlText}` : `+100 x (1 - p) / p = ${mlText}`, value: q(round(ml, 2)) });
  rows.push({ step: 'Odds in favour', working: `p : (1 - p) = ${ratioText(against[1], against[0], ':')}`, value: q6(1 / r) });
  return {
    values: {
      probability: round(p * 100, 4),
      notProbability: round((1 - p) * 100, 4),
      fractional: frac,
      against: ratioText(against[0], against[1], ':'),
      favour: ratioText(against[1], against[0], ':'),
      decimal: round(dec, 4),
      moneyline: mlText,
      oneIn: q4(dec),
      rows,
    },
    assumptions: [
      'These are fair odds: they carry no bookmaker margin, so the implied probabilities of all outcomes add up to 100%.',
    ],
  };
}

// ---- 3. Bayes' theorem ---------------------------------------------------------------

export function sxBayes({ prior, pBA, pBnotA, population = 10000 }) {
  const pa = need(prior, 'prior', { min: 0, max: 100 }) / 100;
  const t = need(pBA, 'pBA', { min: 0, max: 100 }) / 100;
  const f = need(pBnotA, 'pBnotA', { min: 0, max: 100 }) / 100;
  const N = need(population, 'population', { min: 1, max: 1e9, int: true });
  const pb = pa * t + (1 - pa) * f;
  if (!(pb > 0)) throw err('division_by_zero', 'pBA');
  const post = (pa * t) / pb;
  const pnb = 1 - pb;
  const postNotB = pnb > 1e-15 ? (pa * (1 - t)) / pnb : null;
  const lr = f > 0 ? t / f : null;
  const priorOdds = pa < 1 ? pa / (1 - pa) : null;
  const postOdds = post < 1 ? post / (1 - post) : null;
  // Probabilities (in percent), odds and ratios: 4 decimals, or 4 significant
  // digits below 0.01, so a rare event does not read 0%.
  const fine = (v) => (v !== 0 && Math.abs(v) < 0.01 ? Number(v.toPrecision(4)) : round(v, 4));
  const pc = (x) => fine(x * 100);
  const cells = [['ab', pa * t], ['anb', pa * (1 - t)], ['nab', (1 - pa) * f], ['nanb', (1 - pa) * (1 - f)]];
  const rows = cells.map(([group, s]) => ({ group, count: round(s * N, 2), share: pc(s) }));
  return {
    values: {
      posterior: pc(post),
      posteriorNot: pc(1 - post),
      pB: pc(pb),
      postNotB: postNotB === null ? null : pc(postNotB),
      lr: lr === null ? null : q(fine(lr)),
      priorOdds: priorOdds === null ? null : q(fine(priorOdds)),
      postOdds: postOdds === null ? null : q(fine(postOdds)),
      working: `P(A|B) = P(B|A) x P(A) / P(B) = ${p6(t)} x ${p6(pa)} / ${p6(pb)} = ${p6(post)}`,
      evidenceWorking: `P(B) = P(B|A) x P(A) + P(B|not A) x P(not A) = ${p6(t)} x ${p6(pa)} + ${p6(f)} x ${p6(1 - pa)} = ${p6(pb)}`,
      countB: round(pb * N, 2),
      countAB: round(pa * t * N, 2),
      rows,
    },
    assumptions: [
      'P(B|A) and P(B|not A) are taken as known; the result is only as good as these three inputs.',
    ],
  };
}

// ---- 4. Central limit theorem ---------------------------------------------------------

const CLT_N = [1, 4, 9, 16, 25, 36, 49, 64, 100, 400];

export function sxClt({ stat = 'mean', mu, sigma, n, question = 'above', x1, x2 }) {
  oneOf(stat, ['mean', 'sum'], 'stat');
  oneOf(question, ['below', 'above', 'between'], 'question');
  const m = need(mu, 'mu', { min: -SX_VALUE_MAX, max: SX_VALUE_MAX });
  const s = need(sigma, 'sigma', { min: 0, exclusiveMin: true, max: SX_VALUE_MAX });
  const size = need(n, 'n', { min: 1, max: SX_N_MAX, int: true });
  const a = need(x1, 'x1', { min: -1e15, max: 1e15 });
  let b = null;
  if (question === 'between') {
    b = need(x2, 'x2', { min: -1e15, max: 1e15 });
    if (b <= a) throw err('below_min', 'x2');
  }
  const centerOf = (k) => (stat === 'mean' ? m : k * m);
  const seOf = (k) => (stat === 'mean' ? s / Math.sqrt(k) : s * Math.sqrt(k));
  const probOf = (k) => {
    const c = centerOf(k), e = seOf(k);
    const z1 = (a - c) / e;
    if (question === 'below') return sxNormalCdf(z1);
    if (question === 'above') return sxNormalUpper(z1);
    const z2 = (b - c) / e;
    return z1 > 0 ? sxNormalUpper(z1) - sxNormalUpper(z2) : sxNormalCdf(z2) - sxNormalCdf(z1);
  };
  const center = centerOf(size), se = seOf(size);
  const z1 = (a - center) / se;
  const z2 = b === null ? null : (b - center) / se;
  const prob = Math.max(0, probOf(size));
  const ns = [...new Set([...CLT_N, size])].sort((x, y) => x - y);
  const rows = ns.map((k) => ({ n: k, se: q6(seOf(k)), prob: round(Math.max(0, probOf(k)) * 100, 4), yours: k === size ? 'yes' : 'no' }));
  const sym = stat === 'mean' ? 'x̄' : 'Σx';
  const working = [
    stat === 'mean' ? `SE = σ / √n = ${p6(s)} / √${size} = ${p6(se)}` : `centre = n x μ = ${p6(center)}; SE = σ x √n = ${p6(s)} x √${size} = ${p6(se)}`,
    `z = (${p6(a)} - ${pw(center)}) / ${p6(se)} = ${p6(round(z1, 4))}`,
    z2 === null ? null : `z2 = (${p6(b)} - ${pw(center)}) / ${p6(se)} = ${p6(round(z2, 4))}`,
    question === 'below' ? `P(${sym} < ${p6(a)}) = Φ(${p6(round(z1, 4))})` : question === 'above' ? `P(${sym} > ${p6(a)}) = 1 - Φ(${p6(round(z1, 4))})` : `P(${p6(a)} < ${sym} < ${p6(b)}) = Φ(${p6(round(z2, 4))}) - Φ(${p6(round(z1, 4))})`,
  ].filter(Boolean).join('; ');
  const assumptions = ['The sample is random and the values are independent of each other.'];
  if (size < 30) assumptions.push('With fewer than about 30 values in a sample, the normal shape holds only if the population itself is close to normal.');
  return {
    values: {
      prob: round(prob * 100, 4),
      probDecimal: q6(prob),
      probSci: sciSmall(prob),
      center: q6(center),
      se: q6(se),
      z1: q4(z1),
      z2: z2 === null ? null : q4(z2),
      working,
      rows,
    },
    assumptions,
  };
}

// ---- 5. Coefficient of variation -----------------------------------------------------

export function sxCv({ source = 'list', kind = 'sample', numbers, numbers2, mean, sd }) {
  oneOf(source, ['list', 'summary'], 'source');
  oneOf(kind, ['sample', 'population'], 'kind');
  const fromList = (text, field) => {
    const xs = gsParseNumbers(text, field, 2);
    const st = stats(xs);
    const s = kind === 'sample' ? st.sd : Math.sqrt(st.ss / st.n);
    if (round(st.mean, 12) === 0) throw err('division_by_zero', field);
    return { mean: st.mean, sd: s, n: st.n, negative: xs.some((x) => x < 0) };
  };
  let d1;
  if (source === 'list') d1 = fromList(numbers, 'numbers');
  else {
    const m = need(mean, 'mean', { min: -SX_VALUE_MAX, max: SX_VALUE_MAX });
    if (m === 0) throw err('division_by_zero', 'mean');
    d1 = { mean: m, sd: need(sd, 'sd', { min: 0, max: SX_VALUE_MAX }), n: null, negative: m < 0 };
  }
  const d2 = source === 'list' && given(numbers2) ? fromList(numbers2, 'numbers2') : null;
  const cv = d1.sd / Math.abs(d1.mean);
  const cv2 = d2 ? d2.sd / Math.abs(d2.mean) : null;
  let more = null;
  if (d2) more = round(cv, 10) === round(cv2, 10) ? 'equal' : cv > cv2 ? 'first' : 'second';
  const rows = [
    { step: 'Mean', working: d1.n ? `x̄ = sum / ${d1.n}` : 'entered', value: q6(d1.mean) },
    { step: 'Standard deviation', working: d1.n ? (kind === 'sample' ? 's = √(Σ(x - x̄)² / (n - 1))' : 'σ = √(Σ(x - x̄)² / n)') : 'entered', value: q6(d1.sd) },
    { step: 'Coefficient of variation', working: `CV = ${p6(d1.sd)} / |${p6(d1.mean)}| x 100%`, value: q4(cv * 100) },
  ];
  if (d2) rows.push({ step: 'Second data set', working: `CV = ${p6(d2.sd)} / |${p6(d2.mean)}| x 100%`, value: q4(cv2 * 100) });
  const assumptions = ['The coefficient of variation (relative standard deviation) compares spread with the size of the mean, so it suits data measured from a true zero.'];
  if (d1.negative || d2?.negative) assumptions.push('Some values or the mean are negative: a CV is hard to interpret when values can fall below zero.');
  return {
    values: {
      cv: round(cv * 100, 4),
      cvRatio: q6(cv),
      mean: q6(d1.mean),
      sd: q6(d1.sd),
      n: d1.n,
      cv2: cv2 === null ? null : round(cv2 * 100, 4),
      mean2: d2 ? q6(d2.mean) : null,
      sd2: d2 ? q6(d2.sd) : null,
      more,
      rows,
    },
    assumptions,
  };
}

// ---- 6 and 7. Paired lists: correlation and regression ------------------------------

function pairs(xText, yText) {
  const xs = gsParseNumbers(xText, 'x', 3);
  const ys = gsParseNumbers(yText, 'y', 3);
  if (ys.length !== xs.length) throw err(ys.length < xs.length ? 'too_few_items' : 'too_many_items', 'y');
  const n = xs.length;
  const mx = sumOf(xs) / n, my = sumOf(ys) / n;
  let sxx = 0, syy = 0, sxy = 0;
  for (let i = 0; i < n; i += 1) {
    const dx = xs[i] - mx, dy = ys[i] - my;
    sxx += dx * dx; syy += dy * dy; sxy += dx * dy;
  }
  // A list whose values are all equal has no spread.
  const flat = (vs, s) => s === 0 || vs.every((v) => v === vs[0]);
  if (flat(xs, sxx)) throw err('division_by_zero', 'x');
  return { xs, ys, n, mx, my, sxx, syy, sxy, flatY: flat(ys, syy) };
}
const clamp1 = (r) => Math.max(-1, Math.min(1, r));
// The pairs of a scatter chart as plain numbers (6 decimals, as the table),
// ordered by x then y; the order of the dots changes nothing in the picture.
const scatterPoints = (xs, ys) => xs.map((x, i) => ({ x: round(x, 6), y: round(ys[i], 6) })).sort((a, b) => a.x - b.x || a.y - b.y);
// Ranks 1..n, ties get the average of their ranks.
export function sxRanks(xs) {
  const idx = xs.map((x, i) => [x, i]).sort((a, b) => a[0] - b[0]);
  const r = new Array(xs.length);
  for (let i = 0; i < idx.length;) {
    let j = i;
    while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j += 1;
    for (let k = i; k <= j; k += 1) r[idx[k][1]] = (i + j) / 2 + 1;
    i = j + 1;
  }
  return r;
}
const pearson = (xs, ys) => {
  const n = xs.length, mx = sumOf(xs) / n, my = sumOf(ys) / n;
  let a = 0, b = 0, c = 0;
  for (let i = 0; i < n; i += 1) { const dx = xs[i] - mx, dy = ys[i] - my; a += dx * dy; b += dx * dx; c += dy * dy; }
  return b > 0 && c > 0 ? clamp1(a / Math.sqrt(b * c)) : null;
};
const strengthOf = (r) => {
  const x = Math.abs(r);
  return x < 0.2 ? 'veryWeak' : x < 0.4 ? 'weak' : x < 0.6 ? 'moderate' : x < 0.8 ? 'strong' : 'veryStrong';
};

export function sxCorrelation({ x, y }) {
  const d = pairs(x, y);
  if (d.flatY) throw err('division_by_zero', 'y');
  const r = clamp1(d.sxy / Math.sqrt(d.sxx * d.syy));
  const df = d.n - 2;
  const perfect = Math.abs(r) >= 1 - 1e-15;
  const t = perfect ? null : (r * Math.sqrt(df)) / Math.sqrt(1 - r * r);
  const p = perfect ? 0 : Math.min(1, 2 * nwTUpper(Math.abs(t), df));
  let ciLow = null, ciHigh = null;
  if (d.n >= 4 && !perfect) {
    const z = Math.atanh(r), e = sxZCritical(0.025) / Math.sqrt(d.n - 3);
    ciLow = q4(Math.tanh(z - e)); ciHigh = q4(Math.tanh(z + e));
  }
  const rho = pearson(sxRanks(d.xs), sxRanks(d.ys));
  const rows = d.xs.map((xi, i) => ({ i: i + 1, x: q6(xi), y: q6(d.ys[i]), dx: q6(xi - d.mx), dy: q6(d.ys[i] - d.my), prod: q6((xi - d.mx) * (d.ys[i] - d.my)) }));
  return {
    values: {
      // The scatter of the chart: the pairs as entered, from the smallest x.
      points: scatterPoints(d.xs, d.ys),
      r: q4(r),
      r2: round(r * r * 100, 2),
      strength: strengthOf(r),
      direction: round(r, 12) > 0 ? 'positive' : round(r, 12) < 0 ? 'negative' : 'none',
      n: d.n,
      t: t === null ? null : q4(t),
      df,
      p: q6(p),
      pSci: sciSmall(p),
      ciLow, ciHigh,
      spearman: rho === null ? null : q4(rho),
      covariance: q6(d.sxy / (d.n - 1)),
      meanX: q6(d.mx), meanY: q6(d.my),
      working: `r = Sxy / √(Sxx x Syy) = ${p6(d.sxy)} / √(${p6(d.sxx)} x ${p6(d.syy)})`,
      rows,
    },
    assumptions: [
      'Pearson r measures a straight-line relationship; a strong curve can still give an r near 0.',
      'The p-value tests r = 0 with a t test on n - 2 degrees of freedom and assumes roughly normal data.',
    ],
  };
}

const lineText = (b, a) => {
  const bt = b === 0 ? '' : b === 1 ? 'x' : b === -1 ? '-x' : `${p6(b)}x`;
  if (!bt) return `ŷ = ${p6(a)}`;
  const ar = p6(a);
  return ar === '0' ? `ŷ = ${bt}` : ar.startsWith('-') ? `ŷ = ${bt} - ${ar.slice(1)}` : `ŷ = ${bt} + ${ar}`;
};

export function sxRegression({ x, y, predict, plot = 'fit' }) {
  oneOf(plot, ['fit', 'residuals'], 'plot');
  const d = pairs(x, y);
  const b = d.sxy / d.sxx;
  const a = d.my - b * d.mx;
  const fit = d.xs.map((xi) => a + b * xi);
  const res = d.ys.map((yi, i) => yi - fit[i]);
  const sse = sumOf(res.map((e) => e * e));
  const df = d.n - 2;
  const se = Math.sqrt(sse / df);
  const exact = sse <= 1e-20 * Math.max(1e-300, d.syy) || d.flatY;
  const seB = se / Math.sqrt(d.sxx);
  const seA = se * Math.sqrt(1 / d.n + (d.mx * d.mx) / d.sxx);
  const tB = exact ? null : b / seB;
  const p = exact ? null : Math.min(1, 2 * nwTUpper(Math.abs(tB), df));
  const r2 = d.flatY ? null : Math.max(0, Math.min(1, 1 - sse / d.syy));
  const r = d.flatY ? null : clamp1(d.sxy / Math.sqrt(d.sxx * d.syy));
  let yHat = null;
  const assumptions = ['Least squares: the line makes the sum of the squared vertical distances (residuals) as small as possible.'];
  // The chart: the pairs, the predicted point and the line across both.
  const points = scatterPoints(d.xs, d.ys);
  if (given(predict)) {
    const x0 = need(predict, 'predict', { min: -SX_VALUE_MAX, max: SX_VALUE_MAX });
    yHat = q6(a + b * x0);
    if (x0 < Math.min(...d.xs) || x0 > Math.max(...d.xs)) assumptions.push('The prediction is outside the range of the x values (extrapolation), where the line may not hold.');
    points.push({ x: round(x0, 6), p: yHat.n });
    points.sort((u, w) => u.x - w.x);
  }
  const ends = [points[0].x, points[points.length - 1].x];
  if (exact) assumptions.push('The points lie exactly on a line, so the standard errors are zero and no t test is shown.');
  const rows = d.xs.map((xi, i) => ({ i: i + 1, x: q6(xi), y: q6(d.ys[i]), fit: q6(fit[i]), res: q6(res[i]) }));
  // Chart: Residuals draws each residual y - ŷ against its x (as the table
  // rounds it), from the smallest x, with the zero line (the least squares
  // line) across the x values; every other value stays the same.
  const resPlot = plot === 'residuals';
  const xMin = Math.min(...d.xs); const xMax = Math.max(...d.xs);
  return {
    values: {
      equation: lineText(round(b, 12), round(a, 12)),
      slope: q6(b),
      intercept: q6(a),
      r2: r2 === null ? null : round(r2 * 100, 2),
      r: r === null ? null : q4(r),
      n: d.n,
      yHat,
      se: q6(se),
      seSlope: q6(exact ? 0 : seB),
      seIntercept: q6(exact ? 0 : seA),
      tSlope: tB === null ? null : q4(tB),
      p: p === null ? null : q6(p),
      pSci: p === null ? null : sciSmall(p),
      sse: q6(sse),
      working: `b = Sxy / Sxx = ${p6(d.sxy)} / ${p6(d.sxx)}; a = ȳ - b x̄ = ${p6(d.my)} - ${pw(b)} x ${pw(d.mx)}`,
      rows,
      points: resPlot ? d.xs.map((xi, i) => ({ x: round(xi, 6), res: round(res[i], 6) + 0 })).sort((u, w) => u.x - w.x || u.res - w.res) : points,
      fitLine: resPlot ? [[round(xMin, 6), 0], [round(xMax, 6), 0]] : ends.map((xe) => [xe, round(a + b * xe, 6)]),
      chartName: resPlot ? 'chartResiduals' : null, fitName: resPlot ? 'fitZero' : null,
    },
    assumptions,
  };
}

// ---- 8. Empirical rule ----------------------------------------------------------------

const RULE = [68, 95, 99.7];

export function sxEmpiricalRule({ source = 'summary', mean, sd, numbers, x }) {
  oneOf(source, ['summary', 'list'], 'source');
  let m, s, xs = null;
  if (source === 'list') {
    xs = gsParseNumbers(numbers, 'numbers', 2);
    const st = stats(xs);
    m = st.mean; s = st.sd;
    if (!(s > 0)) throw err('division_by_zero', 'numbers');
  } else {
    m = need(mean, 'mean', { min: -SX_VALUE_MAX, max: SX_VALUE_MAX });
    s = need(sd, 'sd', { min: 0, exclusiveMin: true, max: SX_VALUE_MAX });
  }
  const rows = [1, 2, 3].map((k) => {
    const lo = m - k * s, hi = m + k * s;
    const exact = 1 - 2 * sxNormalUpper(k);
    const tol = 1e-9 * Math.max(1, Math.abs(lo), Math.abs(hi));
    const actual = xs ? xs.filter((v) => v >= lo - tol && v <= hi + tol).length / xs.length : null;
    return { k, low: q6(lo), high: q6(hi), rule: RULE[k - 1], exact: round(exact * 100, 4), chebyshev: round((1 - 1 / (k * k)) * 100, 2), actual: actual === null ? null : round(actual * 100, 2) };
  });
  let z = null, band = null, below = null;
  if (given(x)) {
    const v = need(x, 'x', { min: -1e15, max: 1e15 });
    z = (v - m) / s;
    const az = Math.abs(z);
    band = az <= 1 ? 'within1' : az <= 2 ? 'within2' : az <= 3 ? 'within3' : 'beyond3';
    below = sxNormalCdf(z);
  }
  const range = (r) => `${p6(r.low.n)} to ${p6(r.high.n)}`;
  return {
    values: {
      range1: range(rows[0]), range2: range(rows[1]), range3: range(rows[2]),
      low1: rows[0].low, high1: rows[0].high, low2: rows[1].low, high2: rows[1].high, low3: rows[2].low, high3: rows[2].high,
      mean: q6(m), sd: q6(s), n: xs ? xs.length : null,
      z: z === null ? null : q4(z), band, below: below === null ? null : round(below * 100, 2),
      tail2: round(sxNormalUpper(2) * 100, 4),
      rows,
    },
    assumptions: [
      '68%, 95% and 99.7% are the rounded shares of a normal distribution within 1, 2 and 3 standard deviations of the mean; the exact shares are in the table.',
      xs ? 'From a list, the mean and the sample standard deviation (n - 1) of your numbers are used, and the table shows the share of your numbers in each range.' : 'The rule assumes the values follow a roughly normal, bell-shaped distribution.',
    ],
  };
}

// ---- 9. Margin of error -----------------------------------------------------------------

const MOE_N = [100, 200, 300, 400, 500, 750, 1000, 1500, 2000, 3000, 5000, 10000];

export function sxMarginOfError({ type = 'proportion', level = '95', n, pct = 50, sd, population }) {
  oneOf(type, ['proportion', 'mean'], 'type');
  oneOf(level, SX_LEVELS, 'level');
  const size = need(n, 'n', { min: 1, max: SX_N_MAX, int: true });
  const p = type === 'proportion' ? need(pct, 'pct', { min: 0, max: 100 }) / 100 : null;
  const s = type === 'mean' ? need(sd, 'sd', { min: 0, max: SX_VALUE_MAX }) : null;
  const fpc = fpcOf(population, size, 'population');
  const z = levelZ(level);
  // Margin for a sample of k, in percentage points for a proportion.
  const moeOf = (k, L = level) => {
    const zz = L === level ? z : levelZ(L);
    const f = given(population) ? (population === k ? 0 : Math.sqrt((population - k) / (population - 1))) : 1;
    const se = type === 'proportion' ? Math.sqrt((p * (1 - p)) / k) * 100 : s / Math.sqrt(k);
    return zz * se * f;
  };
  const se = type === 'proportion' ? Math.sqrt((p * (1 - p)) / size) * 100 : s / Math.sqrt(size);
  const moe = moeOf(size);
  const ns = [...new Set([...MOE_N, size])].filter((k) => !given(population) || k <= population).sort((a, b) => a - b);
  const rows = ns.map((k) => ({ n: k, moe90: q4(moeOf(k, '90')), moe95: q4(moeOf(k, '95')), moe99: q4(moeOf(k, '99')), yours: k === size ? 'yes' : 'no' }));
  const working = type === 'proportion'
    ? `MOE = z x √(p(1 - p) / n)${fpc === null ? '' : ' x FPC'} = ${p6(round(z, 4))} x √(${p6(p)} x ${p6(1 - p)} / ${size})${fpc === null ? '' : ` x ${p6(fpc)}`}`
    : `MOE = z x s / √n${fpc === null ? '' : ' x FPC'} = ${p6(round(z, 4))} x ${p6(s)} / √${size}${fpc === null ? '' : ` x ${p6(fpc)}`}`;
  // A share's margin is in percentage points; a mean's is in the units of the data.
  const pts = (v) => (type === 'proportion' ? { ...v, u: 'percentage points' } : v);
  return {
    values: {
      moe: pts(q4(moe)),
      z: q4(z),
      se: pts(q6(se)),
      fpc: fpc === null ? null : q6(fpc),
      low: type === 'proportion' ? round(Math.max(0, p * 100 - moe), 2) : null,
      high: type === 'proportion' ? round(Math.min(100, p * 100 + moe), 2) : null,
      working,
      rows,
    },
    assumptions: [
      'A simple random sample is assumed; the margin covers sampling error only, not bias from who answers or how a question is asked.',
      fpc === null ? 'The population is taken as very large compared with the sample (no finite population correction).' : 'The finite population correction √((N - n) / (N - 1)) is applied.',
    ],
  };
}

// ---- 10. Sample size ------------------------------------------------------------------------

const SIZE_MOE = [1, 2, 2.5, 3, 4, 5, 6, 7, 8, 10];
const SIZE_MEAN = [0.25, 0.5, 0.75, 1, 1.5, 2, 3];

export function sxSampleSize({ type = 'proportion', level = '95', moe = 5, pct = 50, sd, moeMean, population, response = 100 }) {
  oneOf(type, ['proportion', 'mean'], 'type');
  oneOf(level, SX_LEVELS, 'level');
  let E, p = null, s = null;
  if (type === 'proportion') {
    E = need(moe, 'moe', { min: 0.1, max: 50 }) / 100;
    p = need(pct, 'pct', { min: 1, max: 99 }) / 100;
  } else {
    s = need(sd, 'sd', { min: 0, exclusiveMin: true, max: SX_VALUE_MAX });
    E = need(moeMean, 'moeMean', { min: 0, exclusiveMin: true, max: SX_VALUE_MAX });
  }
  const N = given(population) ? need(population, 'population', { min: 1, max: 1e10, int: true }) : null;
  const rate = need(response, 'response', { min: 1, max: 100 }) / 100;
  const n0Of = (e, L) => {
    const z = levelZ(L);
    return type === 'proportion' ? (z * z * p * (1 - p)) / (e * e) : ((z * s) / e) ** 2;
  };
  const finite = (n0) => (N === null ? n0 : n0 / (1 + (n0 - 1) / N));
  const up = (x) => Math.max(1, Math.ceil(round(x, 9)));
  const z = levelZ(level);
  const n0 = n0Of(E, level);
  const nf = finite(n0);
  const size = up(nf);
  const invites = Math.ceil(round(size / rate, 9));
  const moes = type === 'proportion' ? SIZE_MOE.map((x) => x / 100) : SIZE_MEAN.map((k) => k * E);
  if (!moes.some((e) => Math.abs(e - E) < 1e-12)) moes.push(E);
  moes.sort((a, b) => a - b);
  const rows = moes.map((e) => ({
    moe: q4(type === 'proportion' ? e * 100 : e),
    n90: up(finite(n0Of(e, '90'))), n95: up(finite(n0Of(e, '95'))), n99: up(finite(n0Of(e, '99'))),
    yours: Math.abs(e - E) < 1e-12 ? 'yes' : 'no',
  }));
  const working = type === 'proportion'
    ? `n0 = z² x p(1 - p) / E² = ${p6(round(z, 4))}² x ${p6(p)} x ${p6(1 - p)} / ${p6(E)}²`
    : `n0 = (z x σ / E)² = (${p6(round(z, 4))} x ${p6(s)} / ${p6(E)})²`;
  return {
    values: {
      n: size,
      n0: q(round(n0, 2)),
      nInfinite: up(n0),
      z: q4(z),
      invites: rate < 1 ? invites : null,
      fpcWorking: N === null ? null : `n = n0 / (1 + (n0 - 1) / N) = ${p6(n0)} / (1 + (${p6(n0)} - 1) / ${N})`,
      working,
      rows,
    },
    assumptions: [
      'The result is rounded up to the next whole respondent, so the margin of error is met or beaten.',
      type === 'proportion' ? 'With an unknown share, 50% gives the largest, safest sample size.' : 'The standard deviation is an estimate from earlier data or a pilot; a larger true value needs a larger sample.',
    ],
  };
}

// ---- 11. Standard error -------------------------------------------------------------------

export function sxStandardError({ source = 'list', numbers, sd, n, pct, population }) {
  oneOf(source, ['list', 'summary', 'proportion'], 'source');
  let se, size, s = null, mean = null, p = null;
  const rows = [];
  if (source === 'list') {
    const st = stats(gsParseNumbers(numbers, 'numbers', 2));
    size = st.n; s = st.sd; mean = st.mean;
    rows.push({ step: 'Mean', working: `x̄ = sum / n = ${p6(st.mean * st.n)} / ${st.n}`, value: q6(mean) });
    rows.push({ step: 'Sample standard deviation', working: `s = √(Σ(x - x̄)² / (n - 1)) = √(${p6(st.ss)} / ${st.n - 1})`, value: q6(s) });
  } else {
    size = need(n, 'n', { min: 1, max: SX_N_MAX, int: true });
    if (source === 'summary') s = need(sd, 'sd', { min: 0, max: SX_VALUE_MAX });
    else p = need(pct, 'pct', { min: 0, max: 100 }) / 100;
  }
  const fpc = fpcOf(population, size, 'population');
  const f = fpc === null ? 1 : fpc;
  if (source === 'proportion') {
    se = Math.sqrt((p * (1 - p)) / size) * 100 * f;
    rows.push({ step: 'Standard error', working: `SE = √(p(1 - p) / n) = √(${p6(p)} x ${p6(1 - p)} / ${size})${fpc === null ? '' : ' x FPC'}, in percentage points`, value: q6(se) });
  } else {
    se = (s / Math.sqrt(size)) * f;
    rows.push({ step: 'Standard error', working: `SE = s / √n = ${p6(s)} / √${size}${fpc === null ? '' : ` x ${p6(fpc)}`}`, value: q6(se) });
  }
  const z = sxZCritical(0.025);
  const centre = source === 'proportion' ? p * 100 : mean;
  rows.push({ step: '95% margin', working: `1.96 x SE = ${p6(round(z, 4))} x ${p6(se)}`, value: q6(z * se) });
  return {
    values: {
      se: q6(se),
      sd: s === null ? null : q6(s),
      n: size,
      mean: mean === null ? null : q6(mean),
      variance: q6(se * se),
      moe95: q6(z * se),
      low95: centre === null ? null : q6(source === 'proportion' ? Math.max(0, centre - z * se) : centre - z * se),
      high95: centre === null ? null : q6(source === 'proportion' ? Math.min(100, centre + z * se) : centre + z * se),
      fpc: fpc === null ? null : q6(fpc),
      rows,
    },
    assumptions: [
      source === 'proportion' ? 'The standard error of a proportion is in percentage points of the share.' : 'The standard error of the mean uses the sample standard deviation (n - 1).',
      'The 95% range uses z = 1.96, a large sample approximation; for a small sample from a list the t value is a little larger.',
    ],
  };
}

// ---- 12. Sum of squares ---------------------------------------------------------------------

export function sxSumOfSquares({ mode = 'deviations', numbers, n }) {
  oneOf(mode, ['deviations', 'raw', 'natural'], 'mode');
  if (mode === 'natural') {
    const k = need(n, 'n', { min: 1, max: 100000, int: true });
    const total = (k * (k + 1) * (2 * k + 1)) / 6;
    const rows = [];
    let run = 0;
    for (let i = 1; i <= Math.min(k, 30); i += 1) { run += i * i; rows.push({ i, x: q(i), dev: null, sq: null, raw: q(i * i), run: q(run) }); }
    return {
      values: {
        ss: q(total), devSS: null, rawSS: null, sum: null, mean: null, count: k, sumSq: null, shortcut: null, sampleVar: null, popVar: null,
        working: `1² + 2² + ... + ${k}² = n(n + 1)(2n + 1) / 6 = ${k} x ${k + 1} x ${2 * k + 1} / 6`,
        rows,
      },
      assumptions: ['The sum of the squares of the whole numbers 1 to n, by the closed formula.'],
    };
  }
  const xs = gsParseNumbers(numbers, 'numbers', 1);
  const st = stats(xs);
  const raw = sumOf(xs.map((x) => x * x));
  const sum = st.mean * st.n;
  const total = sumOf(xs);
  let run = 0;
  const rows = xs.map((x, i) => {
    run += mode === 'raw' ? x * x : (x - st.mean) ** 2;
    return { i: i + 1, x: q6(x), dev: q6(x - st.mean), sq: q6((x - st.mean) ** 2), raw: q6(x * x), run: q6(run) };
  });
  return {
    values: {
      ss: q6(mode === 'raw' ? raw : st.ss),
      devSS: q6(st.ss),
      rawSS: q6(raw),
      sum: q6(total),
      mean: q6(st.mean),
      count: st.n,
      sumSq: q6(total * total),
      shortcut: q6(raw - (sum * sum) / st.n),
      sampleVar: st.n > 1 ? q6(st.ss / (st.n - 1)) : null,
      popVar: q6(st.ss / st.n),
      working: mode === 'raw'
        ? `Σx² = ${xs.slice(0, 8).map((x) => `${pw(x)}²`).join(' + ')}${xs.length > 8 ? ' + ...' : ''}`
        : `SS = Σ(x - x̄)² = Σx² - (Σx)² / n = ${p6(raw)} - ${pw(total)}² / ${st.n}`,
      rows,
    },
    assumptions: [
      mode === 'raw' ? 'Raw sum of squares: every value squared, then added.' : 'Sum of squares about the mean: the squared deviations from the mean, added (the numerator of the variance).',
    ],
  };
}

// ---- 13. Outliers ---------------------------------------------------------------------

export function sxOutliers({ numbers, method = 'iqr', k = '1.5', zLimit = '3' }) {
  oneOf(method, ['iqr', 'z', 'modz'], 'method');
  oneOf(k, ['1.5', '3'], 'k');
  oneOf(zLimit, ['2', '2.5', '3'], 'zLimit');
  const xs = gsParseNumbers(numbers, 'numbers', 3);
  const sorted = [...xs].sort((a, b) => a - b);
  const five = nwFiveNumbers(sorted);
  const iqr = five.q3 - five.q1;
  const K = Number(k), ZL = Number(zLimit);
  const lowF = five.q1 - K * iqr, highF = five.q3 + K * iqr;
  const st = stats(xs);
  const absDev = [...xs.map((x) => Math.abs(x - five.median))].sort((a, b) => a - b);
  const mid = Math.floor(absDev.length / 2);
  const mad = absDev.length % 2 ? absDev[mid] : (absDev[mid - 1] + absDev[mid]) / 2;
  const tol = 1e-9 * Math.max(1, Math.abs(lowF), Math.abs(highF));
  const rows = xs.map((x, i) => {
    const z = st.sd > 0 ? (x - st.mean) / st.sd : null;
    const mz = mad > 0 ? (0.6745 * (x - five.median)) / mad : null;
    return {
      i: i + 1, x: q6(x),
      z: z === null ? null : q4(z), mz: mz === null ? null : q4(mz),
      iqrFlag: x < lowF - tol ? 'low' : x > highF + tol ? 'high' : 'no',
      zFlag: z !== null && Math.abs(z) > ZL ? 'yes' : 'no',
      mzFlag: mz !== null && Math.abs(mz) > 3.5 ? 'yes' : 'no',
    };
  });
  const pick = (flag) => rows.filter((r) => r[flag] !== 'no').map((r) => r.x.n);
  const list = (vals) => (vals.length ? [...vals].sort((a, b) => a - b).map((v) => p6(v)).join(', ') : null);
  const byIqr = pick('iqrFlag'), byZ = pick('zFlag'), byMz = pick('mzFlag');
  const chosen = method === 'iqr' ? 'iqrFlag' : method === 'z' ? 'zFlag' : 'mzFlag';
  const kept = rows.filter((r) => r[chosen] === 'no').map((r) => xs[r.i - 1]);
  const assumptions = ['Quartiles are the medians of the lower and upper halves (the median left out of both halves when the count is odd); other software may use another rule and get slightly different fences.'];
  if (st.n <= 10 && ZL >= 3) assumptions.push('With 10 values or fewer a z-score can never pass 3, so the z-score method cannot flag anything at that limit.');
  if (mad === 0) assumptions.push('More than half of the values are equal, so the median absolute deviation is 0 and modified z-scores are not shown.');
  return {
    values: {
      count: method === 'iqr' ? byIqr.length : method === 'z' ? byZ.length : byMz.length,
      outliers: list(method === 'iqr' ? byIqr : method === 'z' ? byZ : byMz),
      lowerFence: q6(lowF), upperFence: q6(highF),
      q1: q6(five.q1), median: q6(five.median), q3: q6(five.q3), iqr: q6(iqr),
      mean: q6(st.mean), sd: q6(st.sd), mad: q6(mad),
      countIqr: byIqr.length, countZ: byZ.length, countModz: byMz.length,
      listIqr: list(byIqr), listZ: list(byZ), listModz: list(byMz),
      cleanMean: kept.length ? q6(sumOf(kept) / kept.length) : null,
      n: st.n,
      rows,
    },
    assumptions,
  };
}

// ---- 14. Poisson distribution -----------------------------------------------------------

export function sxPoisson({ lambda, k, question = 'exactly' }) {
  oneOf(question, ['exactly', 'atMost', 'less', 'atLeast', 'more'], 'question');
  const lam = need(lambda, 'lambda', { min: 0, exclusiveMin: true, max: 10000 });
  const kk = need(k, 'k', { min: 0, max: 100000, int: true });
  const exactly = sxPoissonPmf(kk, lam);
  const t = sxPoissonTails(kk, lam);
  const tPrev = sxPoissonTails(kk - 1, lam);
  const vals = { exactly, atMost: t.le, less: tPrev.le, atLeast: tPrev.gt, more: t.gt };
  const main = Math.max(0, Math.min(1, vals[question]));
  const sd = Math.sqrt(lam);
  const half = Math.min(20, Math.ceil(4 * sd) + 1);
  const lo = Math.max(0, Math.floor(lam) - half), hi = Math.floor(lam) + half;
  let cdf = lo > 0 ? sxPoissonTails(lo - 1, lam).le : 0;
  const rows = [];
  for (let j = lo; j <= hi; j += 1) {
    const pj = sxPoissonPmf(j, lam);
    cdf += pj;
    rows.push({ k: j, p: q6(pj), cdf: q6(Math.min(1, cdf)), yours: j === kk ? 'yes' : 'no' });
  }
  const modeLow = Number.isInteger(lam) ? lam - 1 : Math.floor(lam);
  const sign = { exactly: '=', atMost: '≤', less: '<', atLeast: '≥', more: '>' }[question];
  return {
    values: {
      prob: q6(main),
      probPct: round(main * 100, 4),
      probSci: sciSmall(main),
      event: `P(X ${sign} ${kk})`,
      exactly: q6(vals.exactly), atMost: q6(vals.atMost), less: q6(vals.less), atLeast: q6(vals.atLeast), more: q6(vals.more),
      mean: q6(lam), sd: q6(sd),
      mode: Math.floor(lam),
      mode2: Number.isInteger(lam) && lam >= 1 ? modeLow : null,
      working: `P(X = ${kk}) = e^(-${p6(lam)}) x ${p6(lam)}^${kk} / ${kk}!`,
      rows,
    },
    assumptions: [
      'Events happen one at a time, independently, at a constant average rate λ over the interval.',
    ],
  };
}

// ---- 15. Number sorter ---------------------------------------------------------------------

export function sxSortNumbers({ numbers, order = 'asc', duplicates = 'keep', separator = 'comma' }) {
  oneOf(order, ['asc', 'desc'], 'order');
  oneOf(duplicates, ['keep', 'remove'], 'duplicates');
  oneOf(separator, ['comma', 'space', 'semicolon'], 'separator');
  const xs = gsParseNumbers(numbers, 'numbers', 1);
  const decimalComma = numbers.includes(';');
  const sorted = [...xs].sort((a, b) => (order === 'asc' ? a - b : b - a));
  const out = duplicates === 'remove' ? sorted.filter((x, i) => i === 0 || x !== sorted[i - 1]) : sorted;
  const show = (x) => { const s = String(Object.is(x, -0) ? 0 : x); return decimalComma ? s.replace('.', ',') : s; };
  const sep = decimalComma && separator === 'comma' ? '; ' : { comma: ', ', space: ' ', semicolon: '; ' }[separator];
  const asc = [...xs].sort((a, b) => a - b);
  const n = xs.length, mid = Math.floor(n / 2);
  const median = n % 2 ? asc[mid] : (asc[mid - 1] + asc[mid]) / 2;
  const unique = new Set(xs).size;
  const freq = new Map();
  for (const x of xs) freq.set(x, (freq.get(x) || 0) + 1);
  const rows = out.map((x, i) => ({ rank: i + 1, value: show(x), times: freq.get(x) }));
  return {
    values: {
      sorted: out.map(show).join(sep),
      count: n,
      unique,
      removed: duplicates === 'remove' ? n - out.length : null,
      min: q(asc[0]), max: q(asc[n - 1]), median: q(median), range: q(round(asc[n - 1] - asc[0], 10)), sum: q(round(sumOf(xs), 10)),
      rows,
    },
    assumptions: [
      decimalComma ? 'Semicolons separate the numbers and a comma is the decimal mark, in the input and in the result.' : 'Commas, spaces and new lines separate the numbers; a dot is the decimal mark.',
    ],
  };
}

export const ENGINES = {
  EVERYDAY: {
    sxTTest, sxOdds, sxBayes, sxClt, sxCv, sxCorrelation, sxRegression, sxEmpiricalRule,
    sxMarginOfError, sxSampleSize, sxStandardError, sxSumOfSquares, sxOutliers, sxPoisson, sxSortNumbers,
  },
};
