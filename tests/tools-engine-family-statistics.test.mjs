// Family statistics: engine values checked by hand and against published tables.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  sxNormalCdf, sxNormalUpper, sxZCritical, sxTUpper, sxTCdf, sxTCritical, sxPoissonPmf, sxPoissonTails, sxFraction, sxRanks,
  sxTTest, sxOdds, sxBayes, sxClt, sxCv, sxCorrelation, sxRegression, sxEmpiricalRule,
  sxMarginOfError, sxSampleSize, sxStandardError, sxSumOfSquares, sxOutliers, sxPoisson, sxSortNumbers,
} from '../lib/tools-engine/families/statistics/engines.js';
import { TOOLS } from '../lib/tools-engine/families/statistics/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';

const code = (fn, input) => {
  try { fn(input); } catch (e) { return `${e.code} ${e.field}`; }
  return 'no error';
};
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`);
const n = (v) => v.n;

// ---- distributions -------------------------------------------------------------------

test("Student's t: critical values match the printed tables", () => {
  // Two-sided 5%: 12.706 (df 1), 2.228 (df 10), 2.042 (df 30); one-sided 5%, df 5: 2.015; two-sided 1%, df 20: 2.845.
  near(sxTCritical(0.025, 10), 2.228139, 1e-6);
  near(sxTCritical(0.025, 1), 12.706205, 1e-6);
  near(sxTCritical(0.025, 30), 2.042272, 1e-6);
  near(sxTCritical(0.05, 5), 2.015048, 1e-6);
  near(sxTCritical(0.005, 20), 2.845340, 1e-6);
  // Very many degrees of freedom tend to the normal value 1.959964.
  near(sxTCritical(0.025, 1e8), 1.959964, 1e-6);
});

test("Student's t: tails match the closed forms for 1, 2 and 3 degrees of freedom", () => {
  for (const t of [-3, -0.5, 0, 0.7, 1, 2.5, 10]) {
    near(sxTUpper(t, 1), 0.5 - Math.atan(t) / Math.PI, 1e-13); // Cauchy
    near(sxTUpper(t, 2), 0.5 - t / (2 * Math.sqrt(2 + t * t)), 1e-13);
    const th = Math.atan(t / Math.sqrt(3));
    near(sxTUpper(t, 3), 0.5 - (th + Math.sin(th) * Math.cos(th)) / Math.PI, 1e-13);
    near(sxTCdf(t, 7) + sxTUpper(t, 7), 1, 1e-14);
  }
});

test('standard normal: table values', () => {
  near(sxNormalCdf(1.96), 0.9750021048517795, 1e-14);
  near(sxNormalCdf(1), 0.8413447460685429, 1e-14);
  near(sxNormalCdf(-1.5), 0.0668072012688581, 1e-14);
  near(sxNormalUpper(5), 2.866515718791939e-7, 1e-20);
  near(sxZCritical(0.025), 1.959963984540054, 1e-12);
  near(sxZCritical(0.005), 2.5758293035489, 1e-12);
  near(sxZCritical(0.05), 1.6448536269514722, 1e-12);
});

test('Poisson: probabilities against hand values and products of factorials', () => {
  near(sxPoissonPmf(0, 1), Math.exp(-1), 1e-15);
  near(sxPoissonPmf(2, 3), 4.5 * Math.exp(-3), 1e-15);
  near(sxPoissonTails(2, 3).le, 8.5 * Math.exp(-3), 1e-14); // e^-3 (1 + 3 + 9/2)
  // Table: λ = 10, P(X ≤ 15) = 0.9513; λ = 5, P(X ≤ 5) = 0.6160.
  near(sxPoissonTails(15, 10).le, 0.951259, 1e-6);
  near(sxPoissonTails(5, 5).le, 0.615961, 1e-6);
  // Far upper tail of λ = 1 above 10, summed independently with plain products.
  let term = Math.exp(-1); let tail = 0;
  for (let k = 1; k <= 40; k += 1) { term /= k; if (k > 10) tail += term; }
  near(sxPoissonTails(10, 1).gt, tail, 1e-21);
  // Large λ: both sides add to 1 and the pmf uses ln Γ without overflow.
  const big = sxPoissonTails(1000, 1000);
  near(big.le + big.gt, 1, 1e-12);
  // Stirling series: ln P(X = 1000) = -ln √(2000π) - 1/12000 + 1/(360 x 1000³)
  near(sxPoissonPmf(1000, 1000), Math.exp(-0.5 * Math.log(2000 * Math.PI) - 1 / 12000 + 1 / 360e9), 1e-14);
  assert.equal(sxPoissonTails(-1, 3).le, 0);
});

test('helpers: fractions and ranks', () => {
  assert.deepEqual(sxFraction(2.5), [5, 2]);
  assert.deepEqual(sxFraction(0.8), [4, 5]);
  assert.deepEqual(sxFraction(2 / 3), [2, 3]);
  assert.equal(sxFraction(Math.PI), null);
  assert.deepEqual(sxRanks([2, 4, 5, 4, 5]), [1, 2.5, 4.5, 2.5, 4.5]);
});

// ---- 1. t-test -----------------------------------------------------------------------------

test('t-test: one-sample from summary statistics', () => {
  const r = sxTTest({ test: 'one', data: 'summary', tails: 'two', alpha: '0.05', mean1: 105, sd1: 15, n1: 25, mu0: 100 }).values;
  // SE = 15 / 5 = 3, t = 5 / 3, df 24
  assert.equal(n(r.t), 1.6667);
  assert.equal(n(r.df), 24);
  assert.equal(n(r.se), 3);
  near(n(r.p), 0.10858, 1e-5);
  assert.equal(r.decision, 'keep');
  assert.equal(n(r.critical), 2.0639);
  assert.equal(r.hypotheses, 'H0: μ = 100; H1: μ ≠ 100');
  assert.equal(n(r.cohenD), 0.3333);
  // 95% interval 105 ± 2.063899 x 3
  near(n(r.ciLow), 105 - sxTCritical(0.025, 24) * 3, 1e-6);
  assert.equal(r.mean2, null);
});

test('t-test: one-sample on a list with 2 degrees of freedom matches the closed form', () => {
  // 1, 2, 6: mean 3, s = √7, SE = √7 / √3, t = 3 / SE; two-sided p = 1 - t / √(2 + t²)
  const r = sxTTest({ test: 'one', data: 'lists', tails: 'two', alpha: '0.05', mu0: 0, list1: '1, 2, 6' }).values;
  const t = 3 / Math.sqrt(7 / 3);
  assert.equal(n(r.t), 1.964);
  near(n(r.p), 1 - t / Math.sqrt(2 + t * t), 1e-6);
  const greater = sxTTest({ test: 'one', data: 'lists', tails: 'greater', alpha: '0.05', mu0: 0, list1: '1, 2, 6' }).values;
  near(n(greater.p), (1 - t / Math.sqrt(2 + t * t)) / 2, 1e-6);
  const less = sxTTest({ test: 'one', data: 'lists', tails: 'less', alpha: '0.05', mu0: 0, list1: '1, 2, 6' }).values;
  near(n(less.p), 1 - (1 - t / Math.sqrt(2 + t * t)) / 2, 1e-6);
  assert.equal(n(less.critical) < 0, true);
});

test('t-test: Welch and pooled two-sample tests', () => {
  const w = sxTTest({ test: 'welch', data: 'summary', tails: 'two', alpha: '0.05', mean1: 75.2, sd1: 8.1, n1: 30, mean2: 70.6, sd2: 9.4, n2: 32, d0: 0 }).values;
  // v1 = 65.61 / 30 = 2.187, v2 = 88.36 / 32 = 2.76125; df = 4.94825² / (2.187²/29 + 2.76125²/31)
  const v1 = 2.187, v2 = 2.76125;
  near(n(w.df), round4((v1 + v2) ** 2 / (v1 ** 2 / 29 + v2 ** 2 / 31)), 1e-9);
  assert.equal(n(w.df), 59.5918);
  assert.equal(n(w.t), 2.0679);
  assert.equal(n(w.estimate), 4.6);
  assert.equal(w.decision, 'reject');
  near(n(w.p), 0.043, 5e-4);
  const p = sxTTest({ test: 'pooled', data: 'summary', tails: 'two', alpha: '0.05', mean1: 20, sd1: 3, n1: 10, mean2: 18, sd2: 4, n2: 10, d0: 0 }).values;
  // sp² = (9 x 9 + 9 x 16) / 18 = 12.5; SE = √(12.5 x 0.2) = √2.5; t = 2 / √2.5; df 18
  assert.equal(n(p.se), 1.581139);
  assert.equal(n(p.t), 1.2649);
  assert.equal(n(p.df), 18);
  assert.equal(n(p.cohenD), 0.5657); // 2 / √12.5
});
const round4 = (x) => Math.round(x * 1e4) / 1e4;

test('t-test: paired lists, one-sided', () => {
  const r = sxTTest({ test: 'paired', data: 'lists', tails: 'greater', alpha: '0.05', d0: 0, list1: '12.1, 14.3, 11.8, 13.5, 15.0, 12.9, 14.1, 13.3', list2: '11.2, 13.1, 11.9, 12.4, 13.8, 12.0, 13.5, 12.6' }).values;
  // differences 0.9 1.2 -0.1 1.1 1.2 0.9 0.6 0.7, sum 6.5
  assert.equal(n(r.mean1), 0.8125);
  assert.equal(r.n1, 8);
  assert.equal(n(r.df), 7);
  assert.equal(n(r.t), 5.3559);
  assert.equal(n(r.critical), 1.8946);
  assert.equal(r.decision, 'reject');
  near(n(r.p), sxTUpper(0.8125 / (Number(r.sd1.n) / Math.sqrt(8)), 7), 1e-5);
});

test('t-test: bad input', () => {
  assert.equal(code(sxTTest, { test: 'z' }), 'invalid_option test');
  assert.equal(code(sxTTest, { test: 'one', data: 'summary', mean1: 1, sd1: 0, n1: 5 }), 'below_min sd1');
  assert.equal(code(sxTTest, { test: 'one', data: 'summary', mean1: 1, sd1: 2, n1: 1 }), 'below_min n1');
  assert.equal(code(sxTTest, { test: 'one', data: 'summary', mean1: 1, sd1: 2, n1: 4.5 }), 'not_an_integer n1');
  assert.equal(code(sxTTest, { test: 'paired', data: 'lists', list1: '1, 2, 3', list2: '1, 2' }), 'too_few_items list2');
  assert.equal(code(sxTTest, { test: 'one', data: 'lists', list1: '4, 4, 4' }), 'division_by_zero list1');
  assert.equal(code(sxTTest, { test: 'welch', data: 'lists', list1: '1, x', list2: '1, 2' }), 'not_a_number list1');
});

// ---- 2. Odds ---------------------------------------------------------------------------------

test('odds: every format, both directions', () => {
  const f = sxOdds({ from: 'fractional', a: 5, b: 2 }).values;
  assert.equal(f.probability, 28.5714);
  assert.equal(f.decimal, 3.5);
  assert.equal(f.moneyline, '+250');
  assert.equal(f.fractional, '5/2');
  assert.equal(f.favour, '2:5');
  const d = sxOdds({ from: 'decimal', decimal: 1.8 }).values;
  assert.equal(d.probability, 55.5556);
  assert.equal(d.fractional, '4/5');
  assert.equal(d.moneyline, '-125');
  const m = sxOdds({ from: 'moneyline', moneyline: -150 }).values;
  assert.equal(m.probability, 60);
  assert.equal(m.fractional, '2/3');
  assert.equal(m.decimal, 1.6667);
  assert.equal(sxOdds({ from: 'moneyline', moneyline: 100 }).values.probability, 50);
  const p = sxOdds({ from: 'probability', pct: 20 }).values;
  assert.equal(p.fractional, '4/1');
  assert.equal(p.moneyline, '+400');
  assert.equal(n(p.oneIn), 5);
  const fav = sxOdds({ from: 'favour', a: 3, b: 1 }).values;
  assert.equal(fav.probability, 75);
  assert.equal(fav.fractional, '1/3');
  assert.equal(fav.moneyline, '-300');
  assert.equal(sxOdds({ from: 'fractional', a: 10, b: 4 }).values.fractional, '5/2');
  assert.equal(sxOdds({ from: 'probability', pct: 31.4159 }).values.fractional, '2.1831/1');
  assert.equal(code(sxOdds, { from: 'moneyline', moneyline: 50 }), 'below_min moneyline');
  assert.equal(code(sxOdds, { from: 'decimal', decimal: 1 }), 'below_min decimal');
  assert.equal(code(sxOdds, { from: 'probability', pct: 100 }), 'above_max pct');
  assert.equal(code(sxOdds, { from: 'fractional', a: 0, b: 1 }), 'below_min a');
});

// ---- 3. Bayes ------------------------------------------------------------------------------

test("Bayes' theorem: spam filter and counts", () => {
  const r = sxBayes({ prior: 20, pBA: 40, pBnotA: 5, population: 10000 }).values;
  // P(B) = 0.08 + 0.04 = 0.12; P(A|B) = 0.08 / 0.12
  assert.equal(r.pB, 12);
  assert.equal(r.posterior, 66.6667);
  assert.equal(r.postNotB, 13.6364); // 0.2 x 0.6 / 0.88
  assert.equal(n(r.lr), 8);
  assert.equal(n(r.postOdds), 2);
  assert.deepEqual(r.rows.map((x) => x.count), [800, 1200, 400, 7600]);
  const q = sxBayes({ prior: 2, pBA: 95, pBnotA: 3 }).values;
  assert.equal(q.posterior, 39.2562); // 0.019 / 0.0484
  assert.equal(sxBayes({ prior: 0, pBA: 50, pBnotA: 10 }).values.posterior, 0);
  assert.equal(sxBayes({ prior: 30, pBA: 50, pBnotA: 0 }).values.lr, null);
  assert.equal(code(sxBayes, { prior: 0, pBA: 50, pBnotA: 0 }), 'division_by_zero pBA');
  assert.equal(code(sxBayes, { prior: 101, pBA: 50, pBnotA: 1 }), 'above_max prior');
});

// ---- 4. Central limit theorem -------------------------------------------------------------

test('central limit theorem: mean and sum', () => {
  const r = sxClt({ stat: 'mean', mu: 70, sigma: 12, n: 36, question: 'above', x1: 73 }).values;
  assert.equal(n(r.se), 2);
  assert.equal(n(r.z1), 1.5);
  assert.equal(r.prob, 6.6807); // 1 - Φ(1.5) = 0.0668072
  const b = sxClt({ stat: 'mean', mu: 500, sigma: 15, n: 25, question: 'between', x1: 495, x2: 505 }).values;
  near(b.prob, round4((2 * sxNormalCdf(5 / 3) - 1) * 100), 1e-9);
  assert.equal(b.prob, 90.4419);
  const s = sxClt({ stat: 'sum', mu: 21, sigma: 4, n: 40, question: 'below', x1: 900 }).values;
  assert.equal(n(s.center), 840);
  assert.equal(n(s.se), 25.298221); // 4 x √40
  near(s.prob, round4(sxNormalCdf(60 / (4 * Math.sqrt(40))) * 100), 1e-9);
  assert.ok(s.rows.some((x) => x.n === 40 && x.yours === 'yes'));
  assert.equal(code(sxClt, { mu: 0, sigma: 1, n: 4, question: 'between', x1: 2, x2: 1 }), 'below_min x2');
  assert.equal(code(sxClt, { mu: 0, sigma: 0, n: 4, x1: 1 }), 'below_min sigma');
});

// ---- 5. Coefficient of variation ------------------------------------------------------------

test('coefficient of variation', () => {
  const r = sxCv({ source: 'list', kind: 'sample', numbers: '10, 12, 9, 11, 13', numbers2: '100, 140, 80, 110, 120' }).values;
  // mean 11, s = √(10 / 4) = 1.581139
  assert.equal(r.cv, 14.374);
  assert.equal(n(r.sd), 1.581139);
  assert.equal(r.cv2, 20.3279); // √500 / 110
  assert.equal(r.more, 'second');
  assert.equal(sxCv({ source: 'list', kind: 'population', numbers: '2, 4, 4, 4, 5, 5, 7, 9' }).values.cv, 40); // σ = 2, mean 5
  assert.equal(sxCv({ source: 'summary', mean: 50, sd: 5 }).values.cv, 10);
  assert.equal(sxCv({ source: 'summary', mean: -50, sd: 5 }).values.cv, 10);
  assert.equal(sxCv({ source: 'list', numbers: '1, 2, 3', numbers2: '10, 20, 30' }).values.more, 'equal');
  assert.equal(code(sxCv, { source: 'summary', mean: 0, sd: 5 }), 'division_by_zero mean');
  assert.equal(code(sxCv, { source: 'list', numbers: '-1, 1' }), 'division_by_zero numbers');
});

// ---- 6 and 7. Correlation and regression ---------------------------------------------------

test('correlation: Pearson, test of r = 0, Fisher interval, Spearman', () => {
  const r = sxCorrelation({ x: '1, 2, 3, 4, 5', y: '2, 4, 5, 4, 5' }).values;
  // Sxy = 6, Sxx = 10, Syy = 6: r = 6 / √60
  assert.equal(n(r.r), 0.7746);
  assert.equal(r.r2, 60);
  assert.equal(n(r.t), 2.1213); // r √3 / √(1 - r²) = √4.5
  const th = Math.atan(Math.sqrt(4.5) / Math.sqrt(3));
  near(n(r.p), 2 * (0.5 - (th + Math.sin(th) * Math.cos(th)) / Math.PI), 1e-6);
  assert.equal(n(r.spearman), 0.7379); // 7 / √90
  assert.equal(n(r.covariance), 1.5);
  const z = Math.atanh(6 / Math.sqrt(60)), e = sxZCritical(0.025) / Math.sqrt(2);
  near(n(r.ciLow), round4(Math.tanh(z - e)), 1e-12);
  assert.equal(r.strength, 'strong');
  assert.equal(r.direction, 'positive');
  const neg = sxCorrelation({ x: '1, 2, 3', y: '6, 4, 2' }).values;
  assert.equal(n(neg.r), -1);
  assert.equal(neg.t, null);
  assert.equal(n(neg.p), 0);
  assert.equal(neg.ciLow, null);
  assert.equal(code(sxCorrelation, { x: '1, 2, 3', y: '1, 2' }), 'too_few_items y');
  assert.equal(code(sxCorrelation, { x: '1, 2', y: '1, 2' }), 'too_few_items x');
  assert.equal(code(sxCorrelation, { x: '3, 3, 3', y: '1, 2, 3' }), 'division_by_zero x');
  assert.equal(code(sxCorrelation, { x: '1, 2, 3', y: '5, 5, 5' }), 'division_by_zero y');
});

test('linear regression: least squares line, standard errors, prediction', () => {
  const r = sxRegression({ x: '1, 2, 3, 4, 5', y: '2, 4, 5, 4, 5', predict: 6 }).values;
  // b = 6 / 10, a = 4 - 0.6 x 3; SSE = 0.64 + 0.36 + 1 + 0.36 + 0.04 = 2.4
  assert.equal(r.equation, 'ŷ = 0.6x + 2.2');
  assert.equal(n(r.slope), 0.6);
  assert.equal(n(r.intercept), 2.2);
  assert.equal(n(r.sse), 2.4);
  assert.equal(n(r.se), 0.894427); // √(2.4 / 3)
  assert.equal(n(r.seSlope), 0.282843); // √0.8 / √10
  assert.equal(n(r.seIntercept), 0.938083); // √0.8 x √(1/5 + 9/10)
  assert.equal(n(r.yHat), 5.8);
  assert.equal(r.r2, 60);
  const s = sxRegression({ x: '2, 3, 5, 6, 8, 9, 10', y: '55, 60, 62, 70, 75, 80, 86', predict: 7 }).values;
  assert.equal(s.equation, 'ŷ = 3.6875x + 47.0625');
  assert.equal(n(s.yHat), 72.875);
  const exact = sxRegression({ x: '1, 2, 3', y: '5, 3, 1' });
  assert.equal(exact.values.equation, 'ŷ = -2x + 7');
  assert.equal(exact.values.p, null);
  assert.equal(exact.values.tSlope, null);
  const flat = sxRegression({ x: '1, 2, 3', y: '4, 4, 4' }).values;
  assert.equal(flat.equation, 'ŷ = 4');
  assert.equal(flat.r2, null);
  const outside = sxRegression({ x: '1, 2, 3', y: '1, 3, 2', predict: 10 });
  assert.equal(outside.assumptions.length, 2);
  assert.equal(code(sxRegression, { x: '1, 1, 1', y: '1, 2, 3' }), 'division_by_zero x');
});

// ---- 8. Empirical rule ---------------------------------------------------------------------

test('empirical rule: ranges, exact shares, a value and a list', () => {
  const r = sxEmpiricalRule({ source: 'summary', mean: 100, sd: 15, x: 130 }).values;
  assert.equal(r.range1, '85 to 115');
  assert.equal(r.range3, '55 to 145');
  assert.deepEqual(r.rows.map((x) => x.exact), [68.2689, 95.45, 99.73]);
  assert.deepEqual(r.rows.map((x) => x.chebyshev), [0, 75, 88.89]);
  assert.equal(n(r.z), 2);
  assert.equal(r.band, 'within2');
  assert.equal(r.below, 97.72);
  assert.equal(r.tail2, 2.275);
  const l = sxEmpiricalRule({ source: 'list', numbers: '2, 4, 4, 4, 5, 5, 7, 9' }).values;
  // mean 5, s = √(32/7) = 2.13809: 6 of 8 within 1 SD, all within 2
  assert.deepEqual(l.rows.map((x) => x.actual), [75, 100, 100]);
  assert.equal(l.z, null);
  assert.equal(code(sxEmpiricalRule, { source: 'list', numbers: '3, 3, 3' }), 'division_by_zero numbers');
  assert.equal(code(sxEmpiricalRule, { source: 'summary', mean: 1, sd: 0 }), 'below_min sd');
});

// ---- 9 and 10. Margin of error and sample size ----------------------------------------------

test('margin of error: share, population correction, mean', () => {
  const r = sxMarginOfError({ type: 'proportion', level: '95', n: 1000, pct: 50 }).values;
  // 1.959964 x √(0.25 / 1000) = 1.959964 x 1.581139 points
  assert.equal(n(r.moe), 3.099);
  assert.equal(r.low, 46.9);
  assert.equal(r.fpc, null);
  const f = sxMarginOfError({ type: 'proportion', level: '95', n: 400, pct: 50, population: 2000 }).values;
  assert.equal(n(f.fpc), 0.894651); // √(1600 / 1999)
  assert.equal(n(f.moe), 4.3837);
  assert.ok(f.rows.every((x) => x.n <= 2000));
  assert.equal(n(sxMarginOfError({ type: 'proportion', n: 50, pct: 50, population: 50 }).values.moe), 0);
  const m = sxMarginOfError({ type: 'mean', level: '99', n: 100, sd: 15 }).values;
  assert.equal(n(m.moe), 3.8637); // 2.575829 x 1.5
  assert.equal(m.low, null);
  assert.equal(code(sxMarginOfError, { type: 'proportion', n: 500, pct: 50, population: 400 }), 'below_min population');
  assert.equal(code(sxMarginOfError, { type: 'proportion', level: '96', n: 500, pct: 50 }), 'invalid_option level');
});

test('sample size: survey, finite population, response rate, mean', () => {
  const r = sxSampleSize({ type: 'proportion', level: '95', moe: 5, pct: 50 }).values;
  // 1.959964² x 0.25 / 0.0025 = 384.146
  assert.equal(r.n, 385);
  assert.equal(n(r.n0), 384.15);
  assert.equal(r.invites, null);
  assert.deepEqual(r.rows.filter((x) => [1, 3].includes(x.moe.n)).map((x) => x.n95), [9604, 1068]);
  const c = sxSampleSize({ type: 'proportion', level: '95', moe: 5, pct: 50, population: 5000, response: 40 }).values;
  // 384.146 / (1 + 383.146 / 5000) = 356.8; 357 / 0.4 = 892.5
  assert.equal(c.n, 357);
  assert.equal(c.invites, 893);
  assert.equal(sxSampleSize({ type: 'proportion', moe: 5, pct: 50, population: 1 }).values.n, 1);
  const m = sxSampleSize({ type: 'mean', level: '95', sd: 15, moeMean: 2 }).values;
  assert.equal(m.n, 217); // (1.959964 x 7.5)² = 216.08
  assert.equal(sxSampleSize({ type: 'proportion', level: '99', moe: 3, pct: 50 }).values.n, 1844);
  assert.equal(code(sxSampleSize, { type: 'proportion', moe: 0, pct: 50 }), 'below_min moe');
  assert.equal(code(sxSampleSize, { type: 'mean', sd: 0, moeMean: 1 }), 'below_min sd');
});

// ---- 11. Standard error -----------------------------------------------------------------------

test('standard error: list, summary, proportion', () => {
  const l = sxStandardError({ source: 'list', numbers: '2, 4, 4, 4, 5, 5, 7, 9' }).values;
  assert.equal(n(l.se), 0.755929); // √(32/7) / √8 = √(4/7)
  assert.equal(n(l.mean), 5);
  near(n(l.low95), 5 - sxZCritical(0.025) * Math.sqrt(4 / 7), 1e-6);
  assert.equal(n(sxStandardError({ source: 'summary', sd: 15, n: 36 }).values.se), 2.5);
  const p = sxStandardError({ source: 'proportion', pct: 40, n: 600 }).values;
  assert.equal(n(p.se), 2);
  assert.equal(n(p.low95), 36.080072);
  const f = sxStandardError({ source: 'summary', sd: 10, n: 100, population: 1000 }).values;
  assert.equal(n(f.se), 0.949158); // 1 x √(900/999)
  assert.equal(code(sxStandardError, { source: 'list', numbers: '5' }), 'too_few_items numbers');
  assert.equal(code(sxStandardError, { source: 'summary', sd: 1, n: 0 }), 'below_min n');
});

// ---- 12. Sum of squares -----------------------------------------------------------------------

test('sum of squares: about the mean, raw, whole numbers', () => {
  const r = sxSumOfSquares({ mode: 'deviations', numbers: '2, 4, 4, 4, 5, 5, 7, 9' }).values;
  assert.equal(n(r.ss), 32);
  assert.equal(n(r.rawSS), 232);
  assert.equal(n(r.shortcut), 32);
  assert.equal(n(r.sampleVar), 4.571429);
  assert.equal(n(r.rows[7].run), 32);
  const raw = sxSumOfSquares({ mode: 'raw', numbers: '3, 4, 12' }).values;
  assert.equal(n(raw.ss), 169);
  assert.equal(n(raw.devSS), 48.666667);
  assert.equal(sxSumOfSquares({ mode: 'raw', numbers: '7' }).values.sampleVar, null);
  assert.equal(n(sxSumOfSquares({ mode: 'natural', n: 10 }).values.ss), 385);
  assert.equal(n(sxSumOfSquares({ mode: 'natural', n: 100000 }).values.ss), 333338333350000);
  assert.equal(sxSumOfSquares({ mode: 'natural', n: 100 }).values.rows.length, 30);
  assert.equal(code(sxSumOfSquares, { mode: 'natural', n: 0 }), 'below_min n');
});

// ---- 13. Outliers --------------------------------------------------------------------------------

test('outliers: IQR fences, z-scores, modified z-scores', () => {
  const r = sxOutliers({ numbers: '12, 14, 14, 15, 16, 17, 18, 19, 21, 45', method: 'iqr', k: '1.5', zLimit: '3' }).values;
  // halves 12 14 14 15 16 | 17 18 19 21 45: Q1 = 14, Q3 = 19, IQR 5
  assert.equal(n(r.q1), 14);
  assert.equal(n(r.q3), 19);
  assert.equal(n(r.lowerFence), 6.5);
  assert.equal(n(r.upperFence), 26.5);
  assert.equal(r.count, 1);
  assert.equal(r.outliers, '45');
  assert.equal(n(r.cleanMean), 16.222222);
  assert.equal(r.countZ, 0); // 10 values: |z| cannot pass 3
  assert.equal(n(r.mad), 2.5);
  assert.equal(r.countModz, 1);
  assert.equal(n(r.rows[9].mz), 7.6893); // 0.6745 x 28.5 / 2.5
  const z = sxOutliers({ numbers: '31, 29, 33, 30, 28, 32, 35, 30, 29, 31, 58, 30', method: 'z', zLimit: '2' }).values;
  assert.equal(z.count, 1);
  assert.equal(z.outliers, '58');
  const two = sxOutliers({ numbers: '2, 48, 50, 51, 49, 52, 50, 53, 47, 95', method: 'iqr', k: '3' }).values;
  // Q1 48, Q3 52, IQR 4: fences 36 and 64
  assert.equal(two.outliers, '2, 95');
  assert.deepEqual(two.rows.filter((x) => x.iqrFlag !== 'no').map((x) => x.iqrFlag), ['low', 'high']);
  const same = sxOutliers({ numbers: '5, 5, 5, 5, 9' }).values;
  assert.equal(same.rows[0].mz, null);
  assert.equal(code(sxOutliers, { numbers: '1, 2' }), 'too_few_items numbers');
  assert.equal(code(sxOutliers, { numbers: '1, 2, 3', k: '2' }), 'invalid_option k');
});

// ---- 14. Poisson ---------------------------------------------------------------------------------

test('Poisson calculator: all five probabilities', () => {
  const r = sxPoisson({ lambda: 3, k: 2, question: 'exactly' }).values;
  assert.equal(n(r.prob), 0.224042);
  assert.equal(n(r.atMost), 0.42319);
  assert.equal(n(r.less), 0.199148); // 4 e^-3
  assert.equal(n(r.atLeast), 0.800852);
  assert.equal(n(r.more), 0.57681);
  assert.equal(r.mode, 3);
  assert.equal(r.mode2, 2);
  assert.equal(r.event, 'P(X = 2)');
  assert.equal(n(sxPoisson({ lambda: 3, k: 1, question: 'atLeast' }).values.prob), 0.950213); // 1 - e^-3
  assert.equal(n(sxPoisson({ lambda: 0.5, k: 0, question: 'atLeast' }).values.prob), 1);
  const far = sxPoisson({ lambda: 1, k: 20, question: 'atLeast' }).values;
  assert.equal(far.probSci, '1.59 x 10^-19'); // e^-1 (1/20! + 1/21! + ...)
  const rows = sxPoisson({ lambda: 1000, k: 1000, question: 'atMost' }).values.rows;
  assert.equal(rows.length, 41);
  assert.equal(code(sxPoisson, { lambda: 0, k: 1 }), 'below_min lambda');
  assert.equal(code(sxPoisson, { lambda: 2, k: 1.5 }), 'not_an_integer k');
});

// ---- 15. Number sorter -----------------------------------------------------------------------------

test('number sorter: order, duplicates, separators, decimal commas', () => {
  const r = sxSortNumbers({ numbers: '42, 7, -3, 15.5, 7, 100, 0.25' }).values;
  assert.equal(r.sorted, '-3, 0.25, 7, 7, 15.5, 42, 100');
  assert.equal(r.unique, 6);
  assert.equal(n(r.median), 7);
  assert.equal(n(r.sum), 168.75);
  assert.equal(r.removed, null);
  const d = sxSortNumbers({ numbers: '5 3 9 3 1 9 7', order: 'desc', duplicates: 'remove', separator: 'space' }).values;
  assert.equal(d.sorted, '9 7 5 3 1');
  assert.equal(d.removed, 2);
  assert.equal(sxSortNumbers({ numbers: '2,5; 1,75; 10; 0,5' }).values.sorted, '0,5; 1,75; 2,5; 10');
  assert.equal(sxSortNumbers({ numbers: '10 9 100 -0' }).values.sorted, '0, 9, 10, 100');
  assert.equal(code(sxSortNumbers, { numbers: '' }), 'required numbers');
  assert.equal(code(sxSortNumbers, { numbers: '1, 2', order: 'up' }), 'invalid_option order');
});

// ---- the answers on the pages are reproduced by the engines ------------------------------------

test('every example runs and the worked answers hold', () => {
  const tools = TOOLS();
  assert.equal(tools.length, 15);
  for (const t of tools) {
    const d = resolveDefaults(t, { today: '2027-01-15', localZone: 'UTC' });
    for (const e of t.examples) assert.equal(runTool(t, { ...d, ...e.input }).ok, true, `${t.slug} ${e.id}`);
  }
  const run = (slug, id) => {
    const t = tools.find((x) => x.slug === slug);
    const d = resolveDefaults(t, { today: '2027-01-15', localZone: 'UTC' });
    return runTool(t, { ...d, ...t.examples.find((e) => e.id === id).input }).values;
  };
  assert.equal(n(run('t-test-calculator', 'one-sample').p), 0.10858);
  assert.equal(run('odds-calculator', 'fraction').moneyline, '+250');
  assert.equal(run('bayes-theorem-calculator', 'spam').posterior, 66.6667);
  assert.equal(run('central-limit-theorem-calculator', 'above').prob, 6.6807);
  assert.equal(run('coefficient-of-variation-calculator', 'list').cv, 14.374);
  assert.equal(n(run('correlation-coefficient-calculator', 'study').r), 0.9846);
  assert.equal(run('linear-regression-calculator', 'study').equation, 'ŷ = 3.6875x + 47.0625');
  assert.equal(run('empirical-rule-calculator', 'iq').range2, '70 to 130');
  assert.equal(n(run('margin-of-error-calculator', 'small-population').moe), 4.3837);
  assert.equal(run('sample-size-calculator', 'company').invites, 893);
  assert.equal(n(run('standard-error-calculator', 'proportion').se), 2);
  assert.equal(n(run('sum-of-squares-calculator', 'natural').ss), 385);
  assert.equal(run('outlier-calculator', 'one-high').outliers, '45');
  assert.equal(n(run('poisson-distribution-calculator', 'calls').prob), 0.224042);
  assert.equal(run('number-sorter', 'mixed').sorted, '-3, 0.25, 7, 7, 15.5, 42, 100');
});
