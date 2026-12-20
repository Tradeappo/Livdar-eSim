// Family numberwork: engine values checked by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  nwCombinations, nwProbability, nwConfidenceInterval, nwHensachi, nwStemLeaf, nwFactors, nwLcd, nwFractionConvert,
  nwChoose, nwBig, nwRatio, nwParseProb, nwTInv, nwTUpper, nwLnGamma, nwFiveNumbers,
} from '../lib/tools-engine/families/numberwork/engines.js';
import { TOOLS } from '../lib/tools-engine/families/numberwork/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';

const code = (fn, input) => {
  try { fn(input); } catch (e) { return [e.code, e.field]; }
  return null;
};
const tool = (slug) => TOOLS().find((t) => t.slug === slug);
const runEx = (slug, id) => {
  const t = tool(slug);
  const d = resolveDefaults(t, { today: '2027-01-15', localZone: 'Europe/Berlin' });
  const ex = id ? t.examples.find((e) => e.id === id).input : {};
  return runTool(t, { ...d, ...ex });
};
const near = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`);

// ---- helpers -----------------------------------------------------------------------

test('helpers: binomial coefficients, big numbers, exact ratios, five numbers', () => {
  assert.equal(nwChoose(10, 3), 120n);
  assert.equal(nwChoose(49, 6), 13983816n);
  assert.equal(nwChoose(5, 7), 0n);
  assert.equal(nwChoose(52, 5), 2598960n);
  assert.equal(nwBig(1234567n), '1,234,567');
  assert.equal(nwBig(10n ** 30n), '1 x 10^30');
  assert.equal(nwBig(999999999999999999999999999999n), '1 x 10^30'); // rounds up to the next power
  assert.equal(nwRatio(1n, 3n), 1 / 3);
  assert.equal(nwRatio(10n ** 400n, 10n ** 401n), 0.1); // beyond the range of a double on both sides
  assert.deepEqual(nwFiveNumbers([1, 2, 3, 4, 5, 6, 7]), { min: 1, q1: 2, median: 4, q3: 6, max: 7 });
  assert.deepEqual(nwFiveNumbers([1, 2, 3, 4, 5, 6]), { min: 1, q1: 2, median: 3.5, q3: 5, max: 6 });
  near(nwLnGamma(5), Math.log(24), 1e-13);
  near(nwLnGamma(0.5), Math.log(Math.sqrt(Math.PI)), 1e-13);
});

test('helpers: probabilities typed as decimal, percent or fraction', () => {
  assert.deepEqual(nwParseProb('0.25', 'p'), { n: 1n, d: 4n });
  assert.deepEqual(nwParseProb('25%', 'p'), { n: 1n, d: 4n });
  assert.deepEqual(nwParseProb('2/8', 'p'), { n: 1n, d: 4n });
  assert.deepEqual(nwParseProb('12 1/2%', 'p'), { n: 1n, d: 8n });
  assert.deepEqual(nwParseProb('1', 'p'), { n: 1n, d: 1n });
  assert.deepEqual(code(() => nwParseProb('1.5', 'p')), ['above_max', 'p']);
  assert.deepEqual(code(() => nwParseProb('120%', 'p')), ['above_max', 'p']);
  assert.deepEqual(code(() => nwParseProb('-0.1', 'p')), ['below_min', 'p']);
  assert.deepEqual(code(() => nwParseProb('half', 'p')), ['not_a_number', 'p']);
  assert.deepEqual(code(() => nwParseProb('', 'p')), ['required', 'p']);
  assert.deepEqual(code(() => nwParseProb('1/0', 'p')), ['division_by_zero', 'p']);
});

test("helpers: Student's t quantiles match published tables", () => {
  // Two sided 95%: 12.706205 (df 1), 2.262157 (9), 2.045230 (29), 1.962339 (1000).
  near(nwTInv(0.025, 1), 12.706205, 1e-6);
  near(nwTInv(0.025, 9), 2.262157, 1e-6);
  near(nwTInv(0.025, 29), 2.045230, 1e-6);
  near(nwTInv(0.025, 1000), 1.962339, 1e-6);
  // Two sided 99% with 29 df: 2.756386; 99.9% with 1 df: 636.619249.
  near(nwTInv(0.005, 29), 2.756386, 1e-6);
  near(nwTInv(0.0005, 1), 636.619249, 1e-4);
  // Large df tends to the normal 1.959964.
  near(nwTInv(0.025, 1e7), 1.959964, 1e-6);
  // df 1 is the Cauchy distribution: P(T > 1) = 1/4.
  near(nwTUpper(1, 1), 0.25, 1e-14);
});

// ---- 1. Combinations and permutations -----------------------------------------------------

test('combinations and permutations: all four counts, formula and table', () => {
  const r = nwCombinations({ n: 10, r: 3, kind: 'nCr' }).values;
  assert.equal(r.result, '120');
  assert.equal(r.formula, 'C(10, 3) = 10! / (3! x 7!) = (10 x 9 x 8) / (3 x 2 x 1) = 120');
  assert.equal(r.nPr, '720');
  assert.equal(r.nCrRep, '220'); // C(12, 3)
  assert.equal(r.nPrRep, '1,000');
  assert.equal(r.oneIn, '1 in 120');
  assert.equal(r.factorial, '10! = 3,628,800');
  assert.equal(r.rows.length, 11);
  assert.deepEqual(r.rows[5], { r: 5, nCr: '252', nPr: '30,240', nCrRep: '2,002', nPrRep: '100,000' });
  assert.equal(nwCombinations({ n: 49, r: 6, kind: 'nCr' }).values.oneIn, '1 in 13,983,816');
  assert.equal(nwCombinations({ n: 8, r: 3, kind: 'nPr' }).values.formula, 'P(8, 3) = 8! / 5! = 8 x 7 x 6 = 336');
  assert.equal(nwCombinations({ n: 5, r: 3, kind: 'nCrRep' }).values.result, '35');
  assert.equal(nwCombinations({ n: 10, r: 4, kind: 'nPrRep' }).values.formula, '10^4 = 10 x 10 x 10 x 10 = 10,000');
  const none = nwCombinations({ n: 3, r: 5, kind: 'nCr' }).values;
  assert.equal(none.result, '0');
  assert.equal(none.oneIn, null);
  assert.equal(none.nCrRep, '21'); // C(7, 5)
  assert.equal(none.rows.length, 4); // r = 0 to n
  // Exact even for huge counts: 1000! has 2,568 digits, 1000^1000 has 3,001.
  assert.equal(nwCombinations({ n: 1000, r: 1000, kind: 'nPr' }).values.digits, 2568);
  assert.equal(nwCombinations({ n: 1000, r: 1000, kind: 'nPrRep' }).values.digits, 3001);
  assert.equal(nwCombinations({ n: 1000, r: 1000, kind: 'nCr' }).values.formula, 'C(1000, 1000) = 1000! / (1000! x 0!) = 1');
  assert.deepEqual(code(nwCombinations, { n: 0, r: 0 }), ['below_min', 'n']);
  assert.deepEqual(code(nwCombinations, { n: 10, r: 1001 }), ['above_max', 'r']);
  assert.deepEqual(code(nwCombinations, { n: 2.5, r: 1 }), ['not_an_integer', 'n']);
  assert.deepEqual(code(nwCombinations, { n: 10, r: 3, kind: 'x' }), ['invalid_option', 'kind']);
});

// ---- 2. Probability ------------------------------------------------------------------------

test('probability: two independent events', () => {
  const v = nwProbability({ mode: 'two', pa: '1/2', pb: '1/6' }).values;
  assert.equal(v.main, '0.0833333 (8.33333%)');
  assert.equal(v.exact, '1/12');
  assert.equal(v.oneIn, '1 in 12');
  assert.equal(v.or, '0.583333 (58.3333%, 1 in 1.714)'); // 7/12
  assert.equal(v.aNotB, '0.416667 (41.6667%, 1 in 2.4)'); // 5/12
  assert.equal(v.exactlyOne, '0.5 (50%, 1 in 2)');
  assert.equal(v.neither, '0.416667 (41.6667%, 1 in 2.4)');
  assert.equal(v.atLeastOnce, null);
  assert.equal(v.exactly, null);
  assert.equal(v.rows.length, 10);
  assert.deepEqual(code(nwProbability, { mode: 'two', pa: '2', pb: '0.5' }), ['above_max', 'pa']);
});

test('probability: at least once in n trials', () => {
  const v = nwProbability({ mode: 'atLeastOnce', p: '1/6', n: 4 }).values;
  assert.equal(v.exact, '671/1296'); // 1 - (5/6)^4
  assert.equal(v.main, '0.517747 (51.7747%)');
  assert.equal(v.none, '0.482253 (48.2253%, 1 in 2.074)');
  // (5/6)^m drops below 0.5 at m = 4, 0.25 at 8, 0.1 at 13, 0.05 at 17, 0.01 at 26.
  assert.equal(v.needed, '50%: 4, 75%: 8, 90%: 13, 95%: 17, 99%: 26');
  assert.deepEqual(v.rows[1], { event: 'At least once in 2 trials', decimal: '0.305556', percent: '30.5556%', oneIn: '1 in 3.273' }); // 11/36
  assert.equal(v.rows.at(-1).decimal, '1 - 6.588 x 10^-80'); // (5/6)^1000 = 10^-79.18: never shown as a plain 1
  const zero = nwProbability({ mode: 'atLeastOnce', p: '0', n: 4 }).values;
  assert.equal(zero.main, '0 (0%)');
  assert.equal(zero.oneIn, 'Impossible (never)');
  assert.equal(zero.needed, null);
});

test('probability: binomial sums are exact', () => {
  const v = nwProbability({ mode: 'binomial', p: '0.5', n: 10, k: 3 }).values;
  assert.equal(v.exact, '15/128'); // 120 / 1024
  assert.equal(v.atMost, '0.171875 (17.1875%, 1 in 5.818)'); // 176 / 1024
  assert.equal(v.atLeast, '0.945313 (94.5313%, 1 in 1.058)'); // 968 / 1024
  assert.equal(v.fewer, '0.0546875 (5.46875%, 1 in 18.29)'); // 56 / 1024
  assert.equal(v.more, '0.828125 (82.8125%, 1 in 1.208)'); // 848 / 1024
  assert.equal(v.mean, '5');
  assert.equal(v.sd, '1.58114');
  assert.equal(v.rows.length, 11);
  assert.deepEqual(v.rows[0], { event: 'Exactly 0 successes', decimal: '0.000976563', percent: '0.0976563%', oneIn: '1 in 1,024' });
  // 2% defects, 50 items, exactly 2: 1225 x 0.0004 x 0.98⁴⁸ = 0.49 x 0.379185 = 0.185801
  const d = nwProbability({ mode: 'binomial', p: '2%', n: 50, k: 2 }).values;
  assert.equal(d.decimal, '0.185801');
  // A tail far below the range of floating point numbers keeps its value.
  const tiny = nwProbability({ mode: 'binomial', p: '1/999999999', n: 1000, k: 1000 }).values;
  assert.equal(tiny.decimal, '1 x 10^-9000');
  assert.equal(tiny.oneIn, '1 in 1 x 10^9000');
  assert.equal(tiny.atMost, '1 (100%, 1 in 1 (certain))');
  // Large n: 21 table rows around k.
  assert.equal(nwProbability({ mode: 'binomial', p: '0.3', n: 1000, k: 300 }).values.rows.length, 21);
  assert.deepEqual(code(nwProbability, { mode: 'binomial', p: '0.5', n: 10, k: 11 }), ['above_max', 'k']);
  assert.deepEqual(code(nwProbability, { mode: 'binomial', p: '0.5', n: 1001, k: 1 }), ['above_max', 'n']);
  assert.deepEqual(code(nwProbability, { mode: 'x', p: '0.5', n: 10, k: 1 }), ['invalid_option', 'mode']);
});

// ---- 3. Confidence interval ------------------------------------------------------------------

test('confidence interval: mean with t and z', () => {
  const v = nwConfidenceInterval({ type: 'mean', level: '95', mean: 100, sd: 15, n: 30, dist: 't' }).values;
  // t* = 2.045230, SE = 15 / √30 = 2.738613, margin 5.601.
  assert.equal(v.interval, '94.399 to 105.601');
  assert.equal(v.margin, '± 5.601');
  assert.equal(v.critical, 't* = 2.0452 (29 degrees of freedom)');
  assert.equal(v.se, '2.73861');
  assert.equal(v.formula, '100 ± 2.0452 x 15 / √30 = 100 ± 5.601');
  assert.equal(v.rows.length, 6);
  assert.deepEqual(v.rows[4], { level: '99%', critical: 't* = 2.7564', margin: '± 7.549', interval: '92.451 to 107.549' });
  assert.equal(v.wilson, null);
  // z: 1.959964 x 2.738613 = 5.3676.
  assert.equal(nwConfidenceInterval({ type: 'mean', level: '95', mean: 100, sd: 15, n: 30, dist: 'z' }).values.interval, '94.632 to 105.368');
  // 99% z: 2.575829 x 2.5 / 8 = 0.80495.
  assert.equal(nwConfidenceInterval({ type: 'mean', level: '99', mean: 48.2, sd: 2.5, n: 64, dist: 'z' }).values.interval, '47.3951 to 49.0049');
  // Custom 50%: t with 1 df is the Cauchy quartile, exactly 1.
  assert.equal(nwConfidenceInterval({ type: 'mean', level: 'custom', customLevel: 50, mean: 0, sd: Math.SQRT2, n: 2, dist: 't' }).values.margin, '± 1');
  assert.deepEqual(code(nwConfidenceInterval, { type: 'mean', mean: 1, sd: 0, n: 30 }), ['below_min', 'sd']);
  assert.deepEqual(code(nwConfidenceInterval, { type: 'mean', mean: 1, sd: 1, n: 1 }), ['below_min', 'n']);
  assert.deepEqual(code(nwConfidenceInterval, { type: 'mean', level: 'custom', customLevel: 99.995, mean: 1, sd: 1, n: 5 }), ['above_max', 'customLevel']);
  assert.deepEqual(code(nwConfidenceInterval, { type: 'mean', level: '97', mean: 1, sd: 1, n: 5 }), ['invalid_option', 'level']);
});

test('confidence interval: proportion, Wilson and Wald', () => {
  const v = nwConfidenceInterval({ type: 'proportion', level: '95', successes: 520, trials: 1000, method: 'wilson' }).values;
  assert.equal(v.interval, '48.902% to 55.083%');
  assert.equal(v.wilson, '48.902% to 55.083%');
  assert.equal(v.wald, '48.904% to 55.096%'); // 0.52 ± 1.959964 x 0.015799
  assert.equal(v.estimate, '52% (520 of 1,000)');
  assert.equal(v.critical, 'z* = 1.9600');
  assert.match(v.check, /^Successes and failures are both at least 10/);
  const small = nwConfidenceInterval({ type: 'proportion', level: '90', successes: 3, trials: 40, method: 'wald' }).values;
  assert.equal(small.interval, '0.65% to 14.35%'); // 0.075 ± 1.644854 x 0.041646
  assert.match(small.check, /^Only 3 successes/);
  // Wald collapses at 0 successes; Wilson does not.
  const zero = nwConfidenceInterval({ type: 'proportion', level: '95', successes: 0, trials: 20, method: 'wilson' }).values;
  assert.equal(zero.wald, '0% to 0%');
  assert.equal(zero.wilson, '0% to 16.113%');
  assert.deepEqual(code(nwConfidenceInterval, { type: 'proportion', successes: 11, trials: 10 }), ['above_max', 'successes']);
  assert.deepEqual(code(nwConfidenceInterval, { type: 'proportion', successes: 1, trials: 10, method: 'exact' }), ['invalid_option', 'method']);
});

// ---- 4. Deviation value ---------------------------------------------------------------------

test('deviation value: both directions, share above and bands', () => {
  const v = nwHensachi({ mode: 'score', score: 70, mean: 55, sd: 15, takers: 1000 }).values;
  assert.equal(v.result, '60.0');
  assert.equal(v.z, '1.0000');
  assert.equal(v.top, '15.87%'); // 1 - Φ(1) = 0.158655
  assert.equal(v.percentile, '84.13%');
  assert.equal(v.rank, 'about 160 of 1,000');
  assert.equal(v.formula, '50 + 10 x (70 - 55) / 15 = 60.0');
  assert.equal(v.rows.length, 13);
  assert.deepEqual(v.rows[3], { hensachi: '65', z: '1.5', top: '6.681%', percentile: '93.32%', score: '77.5', rank: 'about 68 of 1,000' });
  assert.deepEqual(v.rows[0], { hensachi: '80', z: '3.0', top: '0.135%', percentile: '99.87%', score: '100', rank: 'about 2 of 1,000' });
  const t = nwHensachi({ mode: 'target', target: 65, mean: 55, sd: 15, takers: 1000 }).values;
  assert.equal(t.result, '77.5');
  assert.equal(t.hensachi, '65.0');
  const low = nwHensachi({ mode: 'score', score: 48, mean: 61.4, sd: 18.2, takers: 25000 }).values;
  assert.equal(low.result, '42.6'); // 50 + 10 x (-13.4) / 18.2 = 42.637
  assert.equal(low.top, '76.92%');
  assert.deepEqual(code(nwHensachi, { mode: 'score', score: 1, mean: 1, sd: 0 }), ['below_min', 'sd']);
  assert.deepEqual(code(nwHensachi, { mode: 'target', target: 101, mean: 1, sd: 1 }), ['above_max', 'target']);
  assert.deepEqual(code(nwHensachi, { mode: 'rank', mean: 1, sd: 1 }), ['invalid_option', 'mode']);
});

// ---- 5. Stem and leaf plot --------------------------------------------------------------------

test('stem and leaf: automatic unit, rows and five number summary', () => {
  const v = nwStemLeaf({ numbers: '12, 15, 21, 23, 23, 27, 34, 38, 41, 45, 45, 47, 52, 58, 63' }).values;
  assert.equal(v.five, '12, 23, 38, 47, 63');
  assert.equal(v.leafUnit, '1');
  assert.equal(v.key, '3 | 8 means 38');
  assert.equal(v.iqr, '24');
  assert.equal(v.mean, '36.266667');
  assert.deepEqual(v.rows.map((r) => `${r.stem}|${r.leaves}`), ['1|2 5', '2|1 3 3 7', '3|4 8', '4|1 5 5 7', '5|2 8', '6|3']);
  assert.equal(v.truncated, null);
  assert.equal(v.outliers, 'None beyond 1.5 x IQR from the quartiles');
});

test('stem and leaf: split stems, decimals, negatives, empty stems, truncation', () => {
  const h = nwStemLeaf({ numbers: '1.62 1.75 1.58 1.80 1.69 1.71 1.66 1.77 1.73 1.64 1.68 1.70', split: '2' }).values;
  assert.equal(h.leafUnit, '0.01');
  assert.deepEqual(h.rows.map((r) => `${r.stem}|${r.leaves}`), ['15|8', '16|2 4', '16|6 8 9', '17|0 1 3', '17|5 7', '18|0']);
  assert.equal(h.five, '1.58, 1.65, 1.695, 1.74, 1.8');
  const t = nwStemLeaf({ numbers: '-12, -8, -5, -3, 0, 2, 4, 7, 9, 11, 15, 18', leafUnit: '1' }).values;
  assert.deepEqual(t.rows.map((r) => `${r.stem}|${r.leaves}`), ['-1|2', '-0|8 5 3', '0|0 2 4 7 9', '1|1 5 8']);
  const g = nwStemLeaf({ numbers: '102, 115, 230, 450, 999' }).values;
  assert.equal(g.leafUnit, '10');
  assert.equal(g.rows.length, 9); // stems 1 to 9, empty ones kept
  assert.deepEqual(g.rows[2], { stem: '3', leaves: '', count: 0 });
  assert.match(g.truncated, /cut off, not rounded/);
  assert.equal(g.five, '102, 108.5, 230, 724.5, 999');
  const o = nwStemLeaf({ numbers: '10 11 12 13 14 15 40' }).values;
  assert.equal(o.outliers, '40'); // Q3 15 + 1.5 x 4 = 21
  assert.deepEqual(code(nwStemLeaf, { numbers: '5' }), ['too_few_items', 'numbers']);
  assert.deepEqual(code(nwStemLeaf, { numbers: '1, two' }), ['not_a_number', 'numbers']);
  assert.deepEqual(code(nwStemLeaf, { numbers: '1, 5000', leafUnit: '0.001' }), ['too_many_items', 'leafUnit']);
  assert.deepEqual(code(nwStemLeaf, { numbers: '1, 2', split: '3' }), ['invalid_option', 'split']);
});

// ---- 6. Factors -----------------------------------------------------------------------------

test('factors: list, pairs, sums, kinds and multiples', () => {
  const v = nwFactors({ n: 36, multiples: 10 }).values;
  assert.equal(v.list, '1, 2, 3, 4, 6, 9, 12, 18, 36');
  assert.equal(v.count, 9);
  assert.equal(v.pairs, 5);
  assert.equal(v.sum, 91);
  assert.equal(v.properSum, 55);
  assert.equal(v.square, 'Yes: 36 = 6²');
  assert.equal(v.cube, null);
  assert.equal(v.primeFactors, '2² x 3²');
  assert.match(v.perfect, /^Abundant/);
  assert.equal(v.multiples, '36, 72, 108, 144, 180, 216, 252, 288, 324, 360');
  assert.deepEqual(v.rows[4], { pair: '5', a: '6', b: '6', product: '6 x 6 = 36' });
  assert.equal(nwFactors({ n: 97, multiples: 3 }).values.kind, 'Prime: 97 has exactly two factors, 1 and itself');
  assert.match(nwFactors({ n: 28, multiples: 1 }).values.perfect, /^Perfect/); // 1 + 2 + 4 + 7 + 14 = 28
  assert.equal(nwFactors({ n: 360, multiples: 1 }).values.count, 24);
  const one = nwFactors({ n: 1, multiples: 3 }).values;
  assert.equal(one.kind, 'Neither: 1 is neither prime nor composite');
  assert.equal(one.cube, 'Yes: 1 = 1³');
  assert.equal(nwFactors({ n: 1e12, multiples: 2 }).values.count, 169); // 2^12 x 5^12
  const big = nwFactors({ n: 963761198400, multiples: 1 }).values;
  assert.equal(big.count, 6720);
  assert.equal(big.rows.length, 100);
  assert.equal(big.morePairs, 'The table shows the first 100 of 3,360 factor pairs.');
  assert.deepEqual(code(nwFactors, { n: 0 }), ['below_min', 'n']);
  assert.deepEqual(code(nwFactors, { n: 1e12 + 1 }), ['above_max', 'n']);
  assert.deepEqual(code(nwFactors, { n: 2.5 }), ['not_an_integer', 'n']);
  assert.deepEqual(code(nwFactors, { n: 10, multiples: 101 }), ['above_max', 'multiples']);
});

// ---- 7. Least common denominator ---------------------------------------------------------------

test('lcd: rewrite, order, simplify first or not', () => {
  const v = nwLcd({ fractions: '1/4, 5/6, 3/8', simplify: true }).values;
  assert.equal(v.lcd, '24');
  assert.equal(v.rewritten, '6/24, 20/24, 9/24');
  assert.equal(v.working, '2³ x 3 = 24');
  assert.equal(v.order, '1/4 < 3/8 < 5/6');
  assert.deepEqual(v.rows[3], { step: 'Rewrite 1/4', working: '(1 x 6) / (4 x 6) = 6/24' });
  assert.equal(nwLcd({ fractions: '7/12, 5/18' }).values.rewritten, '21/36, 10/36');
  const m = nwLcd({ fractions: '1 1/2, 2/3, 0.25' }).values;
  assert.equal(m.lcd, '12');
  assert.equal(m.rewritten, '18/12, 8/12, 3/12');
  assert.equal(m.order, '1/4 < 2/3 < 3/2');
  assert.equal(nwLcd({ fractions: '2/4, 1/6', simplify: false }).values.lcd, '12');
  assert.equal(nwLcd({ fractions: '2/4, 1/6', simplify: true }).values.lcd, '6');
  assert.equal(nwLcd({ fractions: '1/2; 2/4; 3' }).values.order, '1/2 = 1/2 < 3');
  assert.deepEqual(code(nwLcd, { fractions: '1/2' }), ['too_few_items', 'fractions']);
  assert.deepEqual(code(nwLcd, { fractions: '1/2, 1/3, 1/4, 1/5, 1/6, 1/7, 1/8' }), ['too_many_items', 'fractions']);
  assert.deepEqual(code(nwLcd, { fractions: '1/2, 1/0' }), ['division_by_zero', 'fractions']);
  assert.deepEqual(code(nwLcd, { fractions: '1/2, x' }), ['invalid_fraction', 'fractions']);
});

// ---- 8. Fraction converter ---------------------------------------------------------------------

test('fraction converter: every direction, exact', () => {
  const a = nwFractionConvert({ value: '6/16' }).values;
  assert.equal(a.simplest, '3/8');
  assert.equal(a.decimal, '0.375');
  assert.equal(a.percent, '37.5%');
  assert.equal(a.rounded, null);
  assert.equal(a.equivalent, '3/8 = 6/16 = 9/24 = 12/32 = 15/40 = 18/48');
  assert.equal(a.reciprocal, '8/3');
  assert.equal(a.terminates, 'Terminates: the denominator 8 = 2³ has no prime factor other than 2 and 5');
  const b = nwFractionConvert({ value: '11/4' }).values;
  assert.equal(b.mixed, '2 3/4');
  assert.equal(b.decimal, '2.75');
  assert.equal(b.percent, '275%');
  const c = nwFractionConvert({ value: '0.1(6)' }).values;
  assert.equal(c.simplest, '1/6');
  assert.equal(c.decimal, '0.1(6)');
  assert.equal(c.rounded, '0.1666666667');
  assert.equal(c.percent, '16.(6)%');
  assert.equal(c.percentMixed, '16 2/3%');
  assert.deepEqual(c.rows[1], { step: 'Shift by the repeating block and subtract', working: '100x - 10x = 16 - 1, so 90x = 15' });
  const p = nwFractionConvert({ value: '37.5%' }).values;
  assert.equal(p.simplest, '3/8');
  assert.deepEqual(p.rows.slice(0, 2), [
    { step: 'Percent means per hundred: divide by 100', working: '37.5% = 37.5/100 = 375/1000' },
    { step: 'Simplify: divide both by the GCF 125', working: '375/1000 = 3/8' },
  ]);
  assert.equal(nwFractionConvert({ value: '45', readAs: 'percent' }).values.simplest, '9/20');
  assert.equal(nwFractionConvert({ value: '12 1/2%' }).values.simplest, '1/8');
  assert.equal(nwFractionConvert({ value: '0.(9)' }).values.simplest, '1');
  assert.equal(nwFractionConvert({ value: '1/7' }).values.decimal, '0.(142857)');
  assert.equal(nwFractionConvert({ value: '-2 3/4' }).values.simplest, '-11/4');
  assert.equal(nwFractionConvert({ value: '0' }).values.reciprocal, null);
  assert.deepEqual(code(nwFractionConvert, { value: '' }), ['required', 'value']);
  assert.deepEqual(code(nwFractionConvert, { value: 'abc' }), ['invalid_fraction', 'value']);
  assert.deepEqual(code(nwFractionConvert, { value: '1/0' }), ['division_by_zero', 'value']);
  assert.deepEqual(code(nwFractionConvert, { value: '0.(1234567890)' }), ['too_long', 'value']);
  assert.deepEqual(code(nwFractionConvert, { value: '1/2', readAs: 'x' }), ['invalid_option', 'readAs']);
});

// ---- Tools: defaults and examples reproduce the answers ------------------------------------------

test('tools: defaults and examples give the figures quoted in the answers', () => {
  assert.equal(runEx('combinations-permutations-calculator').values.result, '120');
  assert.equal(runEx('combinations-permutations-calculator', 'lottery').values.result, '13,983,816');
  assert.equal(runEx('combinations-permutations-calculator', 'podium').values.result, '336');
  assert.equal(runEx('combinations-permutations-calculator', 'pin').values.result, '10,000');
  assert.equal(runEx('probability-calculator').values.exact, '15/128');
  assert.equal(runEx('probability-calculator', 'six-in-four').values.exact, '671/1296');
  assert.equal(runEx('probability-calculator', 'coin-and-die').values.exact, '1/12');
  assert.equal(runEx('confidence-interval-calculator').values.interval, '94.399 to 105.601');
  assert.equal(runEx('confidence-interval-calculator', 'poll').values.interval, '48.902% to 55.083%');
  assert.equal(runEx('deviation-score-calculator').values.result, '60.0');
  assert.equal(runEx('deviation-score-calculator', 'target-65').values.result, '77.5');
  assert.equal(runEx('stem-and-leaf-plot-generator').values.five, '12, 23, 38, 47, 63');
  assert.equal(runEx('factor-calculator').values.sum, 91);
  assert.equal(runEx('lcd-calculator').values.lcd, '24');
  assert.equal(runEx('fraction-converter', 'improper').values.mixed, '2 3/4');
  assert.equal(runEx('fraction-converter', 'repeating').values.percentMixed, '16 2/3%');
  for (const t of TOOLS()) {
    assert.equal(t.batch, 25);
    assert.equal(t.status, 'HOLD');
    assert.ok(t.title.endsWith(' | LIVDAR') && t.title.length <= 70, t.slug);
  }
});
