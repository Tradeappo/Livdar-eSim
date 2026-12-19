// Family numberwork: tool definitions (owned by its builder).
// Counting, probability and statistics (combinations and permutations,
// probability of events and binomial outcomes, confidence intervals, the
// Japanese deviation value, stem and leaf plots) and whole number and fraction
// work (factors and multiples, the least common denominator, fraction,
// decimal and percent conversion). HOLD until the owner approves them. No
// research figures here (this repository is public).

import { schemaField as f } from '../../core.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const common = { status: 'HOLD', researchDecision: 'RECONCILIATION_2026_12_19_VALIDATED', riskClass: 'low', batch: 25, engineId: 'EVERYDAY', family: 'numberwork', category: 'everyday', sourceIds: [], sources: [], cta: 'work', cta2: 'areas' };
const steps = { path: 'rows', columns: [{ path: 'step', label: 'Step', format: 'text' }, { path: 'working', label: 'Working', format: 'text' }] };
const probTable = { path: 'rows', columns: [{ path: 'event', label: 'Event', format: 'text' }, { path: 'decimal', label: 'Probability', format: 'text' }, { path: 'percent', label: 'Percent', format: 'text' }, { path: 'oneIn', label: '1 in N', format: 'text' }] };

export function TOOLS() {
  return [
    {
      ...common, id: 'NW001', slug: 'combinations-permutations-calculator', fn: 'nwCombinations',
      name: 'Combinations and Permutations Calculator', line: 'nCr and nPr, with or without repetition',
      title: 'Combinations and Permutations Calculator (nCr, nPr) | LIVDAR',
      description: 'Count combinations (nCr) and permutations (nPr), with or without repetition, exactly for n up to 1,000, with the formula filled in and a table for r = 0 to 10.',
      h1: 'Combinations and permutations calculator',
      intro: 'Enter how many items there are (n) and how many you pick (r), then say whether the order matters and whether an item can be picked again. Every count is exact, however many digits it has.',
      inputs: [
        f('n', 'integer', { label: 'Number of items (n)', default: 10, min: 1, max: 1000 }),
        f('r', 'integer', { label: 'Number picked (r)', default: 3, min: 0, max: 1000, hint: 'Without repetition r cannot be more than n (the count is then 0)' }),
        f('kind', 'select', {
          label: 'What to count', default: 'nCr',
          options: opts([['nCr', 'Combinations: order does not matter (nCr)'], ['nPr', 'Permutations: order matters (nPr)'], ['nCrRep', 'Combinations with repetition'], ['nPrRep', 'Permutations with repetition (n to the power r)']]),
        }),
      ],
      output: {
        headline: { path: 'result', format: 'text', label: 'Number of ways' },
        stats: [
          { path: 'formula', format: 'text', label: 'Formula with your numbers' }, { path: 'oneIn', format: 'text', label: 'Chance of one particular pick' },
          { path: 'nCr', format: 'text', label: 'Combinations C(n, r)' }, { path: 'nPr', format: 'text', label: 'Permutations P(n, r)' },
          { path: 'nCrRep', format: 'text', label: 'Combinations with repetition' }, { path: 'nPrRep', format: 'text', label: 'Permutations with repetition' },
          { path: 'digits', format: 'int', label: 'Digits in the answer' }, { path: 'factorial', format: 'text', label: 'n factorial' },
        ],
        table: { path: 'rows', columns: [{ path: 'r', label: 'r', format: 'int' }, { path: 'nCr', label: 'C(n, r)', format: 'text' }, { path: 'nPr', label: 'P(n, r)', format: 'text' }, { path: 'nCrRep', label: 'With repetition, any order', format: 'text' }, { path: 'nPrRep', label: 'n^r', format: 'text' }] },
      },
      answer: 'Combinations count picks where the order does not matter: C(n, r) = n! / (r! x (n - r)!). Choosing 3 of 10 people gives C(10, 3) = (10 x 9 x 8) / (3 x 2 x 1) = 120. When the order matters, P(10, 3) = 10 x 9 x 8 = 720. A 6 from 49 lottery has C(49, 6) = 13,983,816 combinations, so one ticket has a 1 in 13,983,816 chance.',
      method: [
        'Combinations without repetition: C(n, r) = n! / (r! x (n - r)!). Permutations without repetition: P(n, r) = n! / (n - r)! = n x (n - 1) x ... x (n - r + 1).',
        'Combinations with repetition (multisets): C(n + r - 1, r). Permutations with repetition: n^r, since each of the r places can take any of the n items.',
        'All counts use exact whole number arithmetic. Answers longer than 40 digits are shown in scientific notation with the number of digits.',
      ],
      limits: [
        'n and r from 0 to 1,000 (n at least 1). Very large counts are shown rounded to 6 significant digits; the digit count stays exact.',
        'The chance of one particular pick assumes every combination or arrangement is equally likely, as in a fair draw.',
      ],
      examples: [
        { id: 'lottery', title: 'Lottery: 6 numbers from 49', input: { n: 49, r: 6, kind: 'nCr' } },
        { id: 'podium', title: 'Gold, silver and bronze among 8 runners', input: { n: 8, r: 3, kind: 'nPr' } },
        { id: 'pin', title: '4 digit PIN codes (digits can repeat)', input: { n: 10, r: 4, kind: 'nPrRep' } },
      ],
      related: ['probability-calculator', 'factor-calculator', 'exponent-calculator'],
    },
    {
      ...common, id: 'NW002', slug: 'probability-calculator', fn: 'nwProbability',
      name: 'Probability Calculator', line: 'Two events, at least once, binomial',
      title: 'Probability Calculator: Events, At Least Once, Binomial | LIVDAR',
      description: 'Probability of two independent events (and, or, not), of at least one success in n tries, and of exactly, at most or at least k successes, as decimal, percent and 1 in N.',
      h1: 'Probability calculator',
      intro: 'Pick a question, then type each probability as a decimal (0.25), a percent (25%) or a fraction (1/4). The binomial sums are exact, even for 1,000 trials.',
      inputs: [
        f('mode', 'select', { label: 'Question', default: 'binomial', options: opts([['binomial', 'Exactly, at most or at least k successes in n trials'], ['atLeastOnce', 'At least once in n trials'], ['two', 'Two independent events A and B']]) }),
        f('pa', 'text', { label: 'Probability of A', default: '1/2', maxLength: 30, hint: 'Two events only. For example 0.5, 50% or 1/2' }),
        f('pb', 'text', { label: 'Probability of B', default: '1/6', maxLength: 30, hint: 'Two events only' }),
        f('p', 'text', { label: 'Probability of success in one trial', default: '1/2', maxLength: 30, hint: 'For example 1/6 for a six on a die, 2% for a defect rate' }),
        f('n', 'integer', { label: 'Number of trials (n)', default: 10, min: 1, max: 1000 }),
        f('k', 'integer', { label: 'Number of successes (k)', default: 3, min: 0, max: 1000, crossCheck: true, hint: 'Binomial only; at most n' }),
      ],
      output: {
        headline: { path: 'main', format: 'text', label: 'Probability' },
        stats: [
          { path: 'mainLabel', format: 'text', label: 'Event' }, { path: 'exact', format: 'text', label: 'Exact fraction' }, { path: 'oneIn', format: 'text', label: '1 in N' },
          { path: 'and', format: 'text', label: 'A and B' }, { path: 'or', format: 'text', label: 'A or B (at least one)' }, { path: 'notA', format: 'text', label: 'Not A' }, { path: 'notB', format: 'text', label: 'Not B' },
          { path: 'aNotB', format: 'text', label: 'A but not B' }, { path: 'exactlyOne', format: 'text', label: 'Exactly one of A and B' }, { path: 'neither', format: 'text', label: 'Neither' },
          { path: 'atLeastOnce', format: 'text', label: 'At least once' }, { path: 'none', format: 'text', label: 'Never in n trials' }, { path: 'needed', format: 'text', label: 'Trials needed for a chance of' },
          { path: 'exactly', format: 'text', label: 'Exactly k' }, { path: 'atMost', format: 'text', label: 'At most k' }, { path: 'atLeast', format: 'text', label: 'At least k' },
          { path: 'fewer', format: 'text', label: 'Fewer than k' }, { path: 'more', format: 'text', label: 'More than k' },
          { path: 'mean', format: 'text', label: 'Expected successes (n x p)' }, { path: 'sd', format: 'text', label: 'Standard deviation' },
        ],
        table: probTable,
      },
      answer: 'For independent events, multiply: heads on a coin (1/2) and a six on a die (1/6) is 1/2 x 1/6 = 1/12, about 8.33% or 1 in 12. The chance of at least one six in 4 rolls is 1 - (5/6)⁴ = 671/1296, about 51.77%. Exactly 3 heads in 10 tosses is C(10, 3) x 0.5¹⁰ = 120/1024 = 15/128, about 11.72%.',
      method: [
        'Independent events: P(A and B) = P(A) x P(B); P(A or B) = P(A) + P(B) - P(A) x P(B); P(not A) = 1 - P(A); P(A but not B) = P(A) x (1 - P(B)).',
        'At least once in n trials: 1 - (1 - p)^n. Trials needed for a target chance t: the smallest n with 1 - (1 - p)^n ≥ t.',
        'Binomial: P(X = j) = C(n, j) x p^j x (1 - p)^(n - j). At most, at least, fewer and more than k add these terms exactly as fractions, then divide once, so even tiny tails keep their precision.',
      ],
      limits: [
        'The events must be independent and the chance the same in every trial; draws without replacement (cards, lottery balls) need the hypergeometric model instead.',
        'Up to 1,000 trials; probabilities as decimals of up to 9 places or fractions with parts up to one billion.',
      ],
      examples: [
        { id: 'binomial-heads', title: 'Exactly 3 heads in 10 coin tosses', input: { mode: 'binomial', p: '1/2', n: 10, k: 3 } },
        { id: 'six-in-four', title: 'At least one six in 4 rolls of a die', input: { mode: 'atLeastOnce', p: '1/6', n: 4 } },
        { id: 'coin-and-die', title: 'Heads and a six (independent events)', input: { mode: 'two', pa: '1/2', pb: '1/6' } },
      ],
      related: ['combinations-permutations-calculator', 'z-score-calculator', 'confidence-interval-calculator', 'percentage-calculator'],
    },
    {
      ...common, id: 'NW003', slug: 'confidence-interval-calculator', fn: 'nwConfidenceInterval',
      name: 'Confidence Interval Calculator', line: 'For a mean or a proportion, with margin of error',
      title: 'Confidence Interval Calculator: Mean and Proportion | LIVDAR',
      description: 'Confidence interval and margin of error for a mean (t or z) or a proportion (Wilson and Wald) at 80% to 99.9% or any level, with the critical value and working.',
      h1: 'Confidence interval calculator',
      intro: 'For a mean, enter the sample mean, the standard deviation and the sample size. For a proportion, enter the number of successes (yes answers) and the sample size. Pick the confidence level.',
      inputs: [
        f('type', 'select', { label: 'Interval for', default: 'mean', options: opts([['mean', 'A mean'], ['proportion', 'A proportion (percentage)']]) }),
        f('level', 'select', { label: 'Confidence level', default: '95', options: opts([['80', '80%'], ['90', '90%'], ['95', '95%'], ['98', '98%'], ['99', '99%'], ['99.9', '99.9%'], ['custom', 'Other']]) }),
        f('customLevel', 'number', { label: 'Other confidence level (%)', default: 95, min: 50, max: 99.99, step: 0.01, hint: 'Used when the level is Other' }),
        f('mean', 'number', { label: 'Sample mean', default: 100, min: -1e12, max: 1e12, hint: 'Mean only' }),
        f('sd', 'number', { label: 'Standard deviation', default: 15, exclusiveMin: 0, max: 1e12, hint: 'Mean only' }),
        f('n', 'integer', { label: 'Sample size (mean)', default: 30, min: 2, max: 1e7 }),
        f('dist', 'select', { label: 'Standard deviation known for the population?', default: 't', options: opts([['t', 'No: sample standard deviation (t distribution)'], ['z', 'Yes: known population value (z)']]) }),
        f('successes', 'integer', { label: 'Successes (proportion)', default: 520, min: 0, max: 1e7, crossCheck: true, hint: '52% of 1,000 people is 520; at most the sample size' }),
        f('trials', 'integer', { label: 'Sample size (proportion)', default: 1000, min: 1, max: 1e7 }),
        f('method', 'select', { label: 'Proportion method', default: 'wilson', options: opts([['wilson', 'Wilson score (recommended)'], ['wald', 'Wald (textbook normal approximation)']]) }),
      ],
      output: {
        headline: { path: 'interval', format: 'text', label: 'Confidence interval' },
        stats: [
          { path: 'margin', format: 'text', label: 'Margin of error' }, { path: 'levelText', format: 'text', label: 'Confidence level' },
          { path: 'estimate', format: 'text', label: 'Point estimate' }, { path: 'critical', format: 'text', label: 'Critical value' },
          { path: 'se', format: 'text', label: 'Standard error' }, { path: 'formula', format: 'text', label: 'Working' },
          { path: 'wilson', format: 'text', label: 'Wilson interval' }, { path: 'wald', format: 'text', label: 'Wald interval' },
          { path: 'check', format: 'text', label: 'Sample size check' },
        ],
        table: { path: 'rows', columns: [{ path: 'level', label: 'Level', format: 'text' }, { path: 'critical', label: 'Critical value', format: 'text' }, { path: 'margin', label: 'Margin of error', format: 'text' }, { path: 'interval', label: 'Interval', format: 'text' }] },
      },
      answer: 'A confidence interval is the estimate plus or minus a margin of error. For a mean of 100, a standard deviation of 15 and a sample of 30, t* with 29 degrees of freedom is 2.0452, so the 95% interval is 100 ± 2.0452 x 15 / √30 = 100 ± 5.601, from 94.399 to 105.601. For 520 yes answers out of 1,000, the 95% Wilson interval is 48.902% to 55.083%.',
      method: [
        'Mean: x̄ ± t* x s / √n, with t* from Student’s t distribution with n - 1 degrees of freedom; with a known population standard deviation σ, x̄ ± z* x σ / √n.',
        't* is found by inverting the t distribution exactly (its tail is the regularized incomplete beta function), not read from a short table; z* comes from the inverse standard normal.',
        'Proportion, Wald: p̂ ± z* x √(p̂(1 - p̂) / n). Wilson: (p̂ + z²/2n ± z x √(p̂(1 - p̂)/n + z²/4n²)) / (1 + z²/n), which stays sensible for small samples and shares near 0% or 100%.',
      ],
      limits: [
        'The interval assumes a random sample; it covers sampling error only, not bias from who answered or how the question was asked.',
        'A t interval for a mean assumes a roughly normal population or a large enough sample. The Wald interval is unreliable with fewer than about 10 successes or failures.',
        'Intervals for a proportion are cut at 0% and 100%.',
      ],
      examples: [
        { id: 'mean-t', title: 'Mean 100, SD 15, n = 30 at 95%', input: { type: 'mean', level: '95', mean: 100, sd: 15, n: 30, dist: 't' } },
        { id: 'poll', title: 'Poll: 520 of 1,000 say yes, 95%', input: { type: 'proportion', level: '95', successes: 520, trials: 1000, method: 'wilson' } },
        { id: 'mean-z-99', title: 'Known σ = 2.5, mean 48.2, n = 64 at 99%', input: { type: 'mean', level: '99', mean: 48.2, sd: 2.5, n: 64, dist: 'z' } },
      ],
      related: ['standard-deviation-calculator', 'z-score-calculator', 'mean-median-mode-calculator', 'probability-calculator'],
    },
    {
      ...common, id: 'NW004', slug: 'deviation-score-calculator', fn: 'nwHensachi',
      name: 'Deviation Value (Hensachi) Calculator', line: 'Japanese hensachi from a score, or the score for a target',
      title: 'Deviation Value (Hensachi) Calculator with Percentile | LIVDAR',
      description: 'Work out the Japanese deviation value (hensachi) from a test score, or the score needed for a target value, with the share of test takers above you and a band table.',
      h1: 'Deviation value (hensachi) calculator',
      intro: 'Enter the mean and the standard deviation of the test, then your score, or the deviation value you are aiming for. The share above you and the rank assume the scores follow a normal distribution.',
      inputs: [
        f('mode', 'select', { label: 'Find', default: 'score', options: opts([['score', 'My deviation value from my score'], ['target', 'The score needed for a deviation value']]) }),
        f('score', 'number', { label: 'Your score', default: 70, min: -1e6, max: 1e6, hint: 'Used when you find your deviation value' }),
        f('target', 'number', { label: 'Target deviation value', default: 60, min: 0, max: 100, hint: 'Used when you find the score needed' }),
        f('mean', 'number', { label: 'Mean (average) score of the test', default: 55, min: -1e6, max: 1e6 }),
        f('sd', 'number', { label: 'Standard deviation of the scores', default: 15, exclusiveMin: 0, max: 1e6 }),
        f('takers', 'integer', { label: 'Number of test takers', default: 1000, min: 1, max: 1e7, hint: 'For the estimated rank' }),
      ],
      output: {
        headline: { path: 'result', format: 'text', label: 'Deviation value, or the score needed' },
        stats: [
          { path: 'hensachi', format: 'text', label: 'Deviation value (hensachi)' }, { path: 'score', format: 'text', label: 'Score' },
          { path: 'top', format: 'text', label: 'Share of test takers above' }, { path: 'percentile', format: 'text', label: 'Percentile (share below)' },
          { path: 'rank', format: 'text', label: 'Estimated rank' }, { path: 'z', format: 'text', label: 'z-score' },
          { path: 'formula', format: 'text', label: 'Working' },
        ],
        table: { path: 'rows', columns: [{ path: 'hensachi', label: 'Deviation value', format: 'text' }, { path: 'z', label: 'z', format: 'text' }, { path: 'top', label: 'Share above', format: 'text' }, { path: 'percentile', label: 'Percentile', format: 'text' }, { path: 'score', label: 'Score on this test', format: 'text' }, { path: 'rank', label: 'Rank', format: 'text' }] },
      },
      answer: 'Deviation value = 50 + 10 x (score - mean) / standard deviation. A score of 70 on a test with a mean of 55 and a standard deviation of 15 gives 50 + 10 x 15 / 15 = 60.0. If the scores are normally distributed, about 15.87% of test takers score higher, so out of 1,000 you would rank about 160th. A deviation value of 65 on that test needs 55 + 15 x 1.5 = 77.5 points.',
      method: [
        'Deviation value T = 50 + 10 x z, where z = (score - mean) / standard deviation. The mean scores 50 and each standard deviation is 10 points.',
        'The score for a target T is mean + standard deviation x (T - 50) / 10.',
        'The share above is 1 - Φ(z) of the standard normal distribution, and the rank is that share of the test takers plus one, rounded.',
      ],
      limits: [
        'The share above, the percentile and the rank assume the scores follow a normal distribution. Real score distributions are often skewed or capped, so treat them as estimates.',
        'A deviation value compares you only with the group that took the same test; values from different mock exams or groups are not directly comparable.',
      ],
      examples: [
        { id: 'from-score', title: 'Score 70, mean 55, SD 15', input: { mode: 'score', score: 70, mean: 55, sd: 15, takers: 1000 } },
        { id: 'target-65', title: 'Score needed for 65 (mean 55, SD 15)', input: { mode: 'target', target: 65, mean: 55, sd: 15, takers: 1000 } },
        { id: 'below-mean', title: 'Score 48 on a test with mean 61.4 and SD 18.2', input: { mode: 'score', score: 48, mean: 61.4, sd: 18.2, takers: 25000 } },
      ],
      related: ['z-score-calculator', 'standard-deviation-calculator', 'grade-calculator', 'gpa-calculator'],
    },
    {
      ...common, id: 'NW005', slug: 'stem-and-leaf-plot-generator', fn: 'nwStemLeaf',
      name: 'Stem and Leaf Plot Generator', line: 'Stem and leaf table with the five number summary',
      title: 'Stem and Leaf Plot Generator with Five Number Summary | LIVDAR',
      description: 'Make a stem and leaf plot from a list of numbers, with the leaf unit chosen for you or set by hand, optional split stems, the five number summary and outliers.',
      h1: 'Stem and leaf plot generator',
      intro: 'Type or paste the numbers separated by commas or spaces (with decimal commas, separate them with semicolons). Leave the leaf unit on Automatic or pick it, and split the stems when a few stems hold most of the data.',
      inputs: [
        f('numbers', 'text', { label: 'Numbers', default: '12, 15, 21, 23, 23, 27, 34, 38, 41, 45, 45, 47, 52, 58, 63', maxLength: 4000, hint: 'At least 2 and up to 500 values' }),
        f('leafUnit', 'select', { label: 'Leaf unit', default: 'auto', options: opts([['auto', 'Automatic'], ['0.001', '0.001'], ['0.01', '0.01'], ['0.1', '0.1'], ['1', '1'], ['10', '10'], ['100', '100'], ['1000', '1,000'], ['10000', '10,000']]) }),
        f('split', 'select', { label: 'Lines per stem', default: '1', options: opts([['1', 'One line per stem'], ['2', 'Split in two (leaves 0 to 4, 5 to 9)'], ['5', 'Split in five (0 to 1, 2 to 3, ...)']]) }),
      ],
      output: {
        headline: { path: 'five', format: 'text', label: 'Five number summary (min, Q1, median, Q3, max)' },
        stats: [
          { path: 'key', format: 'text', label: 'Key' }, { path: 'leafUnit', format: 'text', label: 'Leaf unit' }, { path: 'count', format: 'int', label: 'Number of values' },
          { path: 'median', format: 'text', label: 'Median' }, { path: 'iqr', format: 'text', label: 'Interquartile range (Q3 - Q1)' }, { path: 'range', format: 'text', label: 'Range' },
          { path: 'mean', format: 'text', label: 'Mean' }, { path: 'outliers', format: 'text', label: 'Outliers (1.5 x IQR rule)' }, { path: 'truncated', format: 'text', label: 'Note' },
        ],
        table: { path: 'rows', columns: [{ path: 'stem', label: 'Stem', format: 'text' }, { path: 'leaves', label: 'Leaves', format: 'text' }, { path: 'count', label: 'Count', format: 'int' }] },
      },
      answer: 'Split each value into a stem (every digit but the last) and a leaf (the last digit): 38 becomes 3 | 8. For 12, 15, 21, 23, 23, 27, 34, 38, 41, 45, 45, 47, 52, 58, 63 the stems run from 1 to 6, the row 4 | 1 5 5 7 holds 41, 45, 45 and 47, and the five number summary is 12, 23, 38, 47, 63.',
      method: [
        'Each value is divided by the leaf unit and cut to a whole number; its last digit is the leaf and the digits before it are the stem. Leaves are sorted, and stems with no values keep an empty row so the shape stays honest.',
        'Automatic leaf unit: the smallest power of ten, not finer than the most decimals in the data (up to 3), that gives at most 20 stems.',
        'Quartiles are the medians of the lower and upper halves (the median left out when the count is odd); outliers lie more than 1.5 x IQR below Q1 or above Q3.',
      ],
      limits: [
        'Up to 500 values and 100 lines. Digits below the leaf unit are cut off, not rounded, in the plot, as is usual for stem and leaf plots.',
        'Other quartile conventions (spreadsheet functions use interpolation) can give slightly different Q1 and Q3.',
      ],
      examples: [
        { id: 'test-scores', title: 'Fifteen test scores', input: { numbers: '12, 15, 21, 23, 23, 27, 34, 38, 41, 45, 45, 47, 52, 58, 63', leafUnit: 'auto', split: '1' } },
        { id: 'heights-split', title: 'Heights in metres, split stems', input: { numbers: '1.62 1.75 1.58 1.80 1.69 1.71 1.66 1.77 1.73 1.64 1.68 1.70', leafUnit: 'auto', split: '2' } },
        { id: 'temperatures', title: 'Winter temperatures with negatives', input: { numbers: '-12, -8, -5, -3, 0, 2, 4, 7, 9, 11, 15, 18', leafUnit: '1', split: '1' } },
      ],
      related: ['mean-median-mode-calculator', 'standard-deviation-calculator', 'average-calculator'],
    },
    {
      ...common, id: 'NW006', slug: 'factor-calculator', fn: 'nwFactors',
      name: 'Factor Calculator', line: 'All factors, factor pairs and multiples',
      title: 'Factor Calculator: All Factors, Factor Pairs, Multiples | LIVDAR',
      description: 'List every factor of a whole number up to one trillion with its factor pairs, the count and sum of factors, prime or composite, perfect square and its first multiples.',
      h1: 'Factor calculator',
      intro: 'Enter a whole number from 1 to 1,000,000,000,000. The tool lists every number that divides it exactly, in pairs that multiply to it, and its first multiples.',
      inputs: [
        f('n', 'integer', { label: 'Whole number', default: 36, min: 1, max: 1e12 }),
        f('multiples', 'integer', { label: 'How many multiples to list', default: 10, min: 1, max: 100 }),
      ],
      output: {
        headline: { path: 'list', format: 'text', label: 'All factors' },
        stats: [
          { path: 'count', format: 'int', label: 'Number of factors' }, { path: 'pairs', format: 'int', label: 'Factor pairs' },
          { path: 'kind', format: 'text', label: 'Prime or composite' }, { path: 'primeFactors', format: 'text', label: 'Prime factorization' },
          { path: 'square', format: 'text', label: 'Perfect square' }, { path: 'cube', format: 'text', label: 'Perfect cube' },
          { path: 'sum', format: 'int', label: 'Sum of all factors' }, { path: 'properSum', format: 'int', label: 'Sum of proper factors (without the number)' },
          { path: 'perfect', format: 'text', label: 'Perfect, abundant or deficient' }, { path: 'parity', format: 'text', label: 'Even or odd' },
          { path: 'multiples', format: 'text', label: 'First multiples' }, { path: 'morePairs', format: 'text', label: 'Note' },
        ],
        table: { path: 'rows', columns: [{ path: 'pair', label: 'Pair', format: 'text' }, { path: 'a', label: 'Factor', format: 'text' }, { path: 'b', label: 'Partner', format: 'text' }, { path: 'product', label: 'Check', format: 'text' }] },
      },
      answer: 'The factors of 36 are 1, 2, 3, 4, 6, 9, 12, 18 and 36: nine factors in five pairs, 1 x 36, 2 x 18, 3 x 12, 4 x 9 and 6 x 6. An odd number of factors means 36 is a perfect square, 6². They add up to 91. The first multiples of 36 are 36, 72, 108, 144 and so on.',
      method: [
        'The number is split into primes by trial division; every factor is a product of those primes, each used from zero times up to its power, so n = p₁^a x p₂^b x ... has (a + 1)(b + 1)... factors.',
        'Factor pairs match the smallest factor with the largest, the second smallest with the second largest, and so on; a perfect square pairs its root with itself.',
        'A number is perfect when its proper factors (all but itself) add up to it, abundant when they add up to more and deficient when they add up to less.',
      ],
      limits: [
        'Whole numbers from 1 to one trillion (10^12). When there are more than 240 factors, the smallest 120 and the largest 120 are listed; the table shows the first 100 pairs.',
        'Only positive factors are listed; each also has a negative partner, for example -6 x -6 = 36.',
      ],
      examples: [
        { id: 'thirty-six', title: 'Factors of 36', input: { n: 36, multiples: 10 } },
        { id: 'prime', title: 'Factors of 97 (a prime)', input: { n: 97, multiples: 10 } },
        { id: 'many-factors', title: 'Factors of 360', input: { n: 360, multiples: 12 } },
      ],
      related: ['prime-factorization-calculator', 'gcf-lcm-calculator', 'lcd-calculator', 'square-root-calculator'],
    },
    {
      ...common, id: 'NW007', slug: 'lcd-calculator', fn: 'nwLcd',
      name: 'Least Common Denominator Calculator', line: 'LCD of 2 to 6 fractions, rewritten with steps',
      title: 'Least Common Denominator (LCD) Calculator with Steps | LIVDAR',
      description: 'Find the least common denominator of 2 to 6 fractions, mixed numbers or decimals, rewrite each fraction over the LCD and put them in order, with every step shown.',
      h1: 'Least common denominator calculator',
      intro: 'Enter 2 to 6 fractions separated by commas, for example 1/4, 5/6, 3/8. Mixed numbers (1 1/2) and decimals (0.25) work too.',
      inputs: [
        f('fractions', 'text', { label: 'Fractions', default: '1/4, 5/6, 3/8', maxLength: 160, hint: 'Separate the fractions with commas or semicolons' }),
        f('simplify', 'boolean', { label: 'Simplify each fraction first (gives the smallest LCD)', default: true }),
      ],
      output: {
        headline: { path: 'lcd', format: 'text', label: 'Least common denominator (LCD)' },
        stats: [
          { path: 'rewritten', format: 'text', label: 'Fractions over the LCD' }, { path: 'working', format: 'text', label: 'LCD from prime factors' },
          { path: 'order', format: 'text', label: 'From smallest to largest' }, { path: 'count', format: 'int', label: 'Number of fractions' },
        ],
        table: steps,
      },
      answer: 'The least common denominator is the least common multiple of the denominators. For 1/4, 5/6 and 3/8: 4 = 2², 6 = 2 x 3 and 8 = 2³, so the LCD is 2³ x 3 = 24. The fractions become 6/24, 20/24 and 9/24, and comparing the numerators puts them in order: 1/4 < 3/8 < 5/6.',
      method: [
        'Each denominator is split into prime factors; the LCD takes every prime at the highest power found in any denominator.',
        'Each fraction is rewritten by multiplying its numerator and denominator by LCD ÷ its denominator, which does not change its value.',
        'With simplify on, each fraction is first put in lowest terms (2/4 becomes 1/2), so the LCD is as small as possible; mixed numbers become improper fractions and decimals fractions over a power of ten.',
      ],
      limits: [
        '2 to 6 fractions, with whole parts, numerators and denominators up to one billion and decimals of up to 9 places.',
        'To add or subtract the fractions after finding the LCD, use the fraction calculator.',
      ],
      examples: [
        { id: 'three-fractions', title: 'LCD of 1/4, 5/6 and 3/8', input: { fractions: '1/4, 5/6, 3/8', simplify: true } },
        { id: 'twelfths-eighteenths', title: 'LCD of 7/12 and 5/18', input: { fractions: '7/12, 5/18', simplify: true } },
        { id: 'mixed-decimal', title: 'LCD of 1 1/2, 2/3 and 0.25', input: { fractions: '1 1/2, 2/3, 0.25', simplify: true } },
      ],
      related: ['gcf-lcm-calculator', 'fraction-calculator', 'fraction-converter'],
    },
    {
      ...common, id: 'NW008', slug: 'fraction-converter', fn: 'nwFractionConvert',
      name: 'Fraction Converter', line: 'Fraction, mixed number, decimal and percent',
      title: 'Fraction Converter: Decimal, Percent, Mixed Number | LIVDAR',
      description: 'Convert between fractions, mixed numbers, decimals (repeating too) and percents in any direction, with the simplest form, equivalent fractions and every step.',
      h1: 'Fraction converter',
      intro: 'Type a fraction (3/8), a mixed number (2 3/4), a decimal (0.375), a repeating decimal with the repeating digits in brackets (0.1(6) for 0.1666...) or a percent (37.5%). Every other form appears at once.',
      inputs: [
        f('value', 'text', { label: 'Number to convert', default: '3/8', maxLength: 30, hint: 'For example 3/8, 2 3/4, 0.375, 0.(3) or 37.5%' }),
        f('readAs', 'select', { label: 'Read the number as', default: 'number', options: opts([['number', 'Typed (a % sign makes it a percent)'], ['percent', 'A percent (45 means 45%)']]) }),
      ],
      output: {
        headline: { path: 'simplest', format: 'text', label: 'Simplest fraction' },
        stats: [
          { path: 'mixed', format: 'text', label: 'Mixed number' }, { path: 'decimal', format: 'text', label: 'Decimal (digits in brackets repeat)' },
          { path: 'rounded', format: 'text', label: 'Decimal, rounded' }, { path: 'percent', format: 'text', label: 'Percent' },
          { path: 'percentMixed', format: 'text', label: 'Percent with a fraction' }, { path: 'percentRounded', format: 'text', label: 'Percent, rounded' },
          { path: 'equivalent', format: 'text', label: 'Equivalent fractions' }, { path: 'reciprocal', format: 'text', label: 'Reciprocal' },
          { path: 'terminates', format: 'text', label: 'Terminating or repeating' },
        ],
        table: steps,
      },
      answer: 'Divide the numerator by the denominator for the decimal, then multiply by 100 for the percent: 3/8 = 3 ÷ 8 = 0.375 = 37.5%. Going back, 37.5% = 37.5/100 = 375/1000 = 3/8. An improper fraction becomes a mixed number by division: 11 ÷ 4 = 2 remainder 3, so 11/4 = 2 3/4. 1/6 repeats: 0.1(6), or 16 2/3%.',
      method: [
        'Fraction to decimal: long division of the numerator by the denominator; the decimal terminates exactly when the denominator in lowest terms has no prime factor other than 2 and 5, and otherwise repeats.',
        'Decimal to fraction: write it over a power of ten (0.375 = 375/1000) and simplify by the GCF. A repeating decimal x = 0.1(6) gives 100x - 10x = 16 - 1, so x = 15/90 = 1/6.',
        'Percent to fraction: divide by 100. Fraction to percent: multiply by 100. Mixed number w a/b = (w x b + a)/b.',
      ],
      limits: [
        'Whole parts, numerators and denominators up to one billion; decimals of up to 9 places, and up to 9 digits before, after and inside the repeating brackets.',
        'Repeating blocks longer than 60 digits are shown rounded to 10 decimal places.',
      ],
      examples: [
        { id: 'improper', title: '11/4 as a mixed number, decimal and percent', input: { value: '11/4', readAs: 'number' } },
        { id: 'percent', title: '37.5% as a fraction', input: { value: '37.5%', readAs: 'number' } },
        { id: 'repeating', title: '0.1(6) (0.1666...) as a fraction', input: { value: '0.1(6)', readAs: 'number' } },
      ],
      related: ['fraction-calculator', 'decimal-to-fraction-converter', 'percentage-calculator', 'lcd-calculator'],
    },
  ];
}

export const ART = {
  'combinations-permutations-calculator': ['choosing and arranging items', 'a row of colourful clay balls in a tray, a small clay lottery drum and three podium blocks of different heights'],
  'probability-calculator': ['chance and repeated trials', 'a clay coin mid flip, a clay die and a small clay bar chart shaped like a bell'],
  'confidence-interval-calculator': ['an estimate with a margin around it', 'a clay target board with a dart near the centre, a bracket shaped clay band around it and a small clay clipboard'],
  'deviation-score-calculator': ['where a test score stands in a group', 'a clay exam paper, a clay pencil and a smooth clay bell curve hill with a small flag on its slope'],
  'stem-and-leaf-plot-generator': ['sorting numbers into stems and leaves', 'a clay plant stem with rows of small clay leaves on one side, and a clay notepad'],
  'factor-calculator': ['numbers built from factor pairs', 'clay blocks arranged in several rectangles of the same area, and a small clay magnifying glass'],
  'lcd-calculator': ['fractions sharing one denominator', 'three clay pies cut into different slice counts and one clay pie cut into many equal slices'],
  'fraction-converter': ['one value in several forms', 'a clay pie with three of eight slices raised, a clay measuring jug and a clay ring with one quarter coloured'],
};
