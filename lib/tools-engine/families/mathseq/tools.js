// Family mathseq: tool definitions (owned by its builder).
// Sequences, counting and number sense with the working shown: geometric
// sequences, Fibonacci numbers, reciprocals, clock angles, Pascal's triangle,
// convolution, place value, subsets, sum and product, triangular numbers.
// HOLD until the owner approves them. No research figures here (this
// repository is public).

import { schemaField as f } from '../../core.js';
import { XB_PLACES, xbPlaceName } from './engines.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const common = { status: 'HOLD', researchDecision: 'RECONCILIATION_2026_12_19_VALIDATED', riskClass: 'low', batch: 26, engineId: 'EVERYDAY', family: 'mathseq', category: 'everyday', sourceIds: [], sources: [], cta: 'work', cta2: 'areas' };
const steps = { path: 'rows', columns: [{ path: 'step', label: 'Step', format: 'text' }, { path: 'working', label: 'Working', format: 'text' }] };
const placeLabel = (p) => {
  const n = Number(p);
  const intl = xbPlaceName(n, 'intl');
  const indian = xbPlaceName(n, 'indian');
  const value = n < 0 ? `0.${'0'.repeat(-n - 1)}1` : `1${'0'.repeat(n)}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const name = intl[0].toUpperCase() + intl.slice(1);
  return `${name} (${value})${indian !== intl ? `, ${indian} in the Indian system` : ''}`;
};

export function TOOLS() {
  return [
    {
      ...common, id: 'XB001', slug: 'geometric-sequence-calculator', fn: 'xbGeometric',
      name: 'Geometric Sequence Calculator', line: 'Nth term, sum and infinite sum',
      title: 'Geometric Sequence Calculator: Nth Term and Sum | LIVDAR',
      description: 'Find the nth term of a geometric sequence, the sum of the first n terms and the infinite sum when |r| < 1, with exact fractions, the formulas and a term table.',
      h1: 'Geometric sequence calculator',
      intro: 'Enter the first term a1, the common ratio r (each term is the one before times r) and the term number n. Fractions such as 1/2 and negative ratios such as -3 are accepted, and every value is exact.',
      inputs: [
        f('a1', 'text', { label: 'First term a1', default: '3', maxLength: 30, hint: 'A number, a fraction such as 2/3 or a decimal' }),
        f('r', 'text', { label: 'Common ratio r', default: '2', maxLength: 30, hint: 'For example 2, -3, 1/2 or 0.75' }),
        f('n', 'integer', { label: 'Term number n', default: 10, min: 1, max: 1000 }),
      ],
      output: {
        headline: { path: 'nth', format: 'text', label: 'nth term' },
        stats: [
          { path: 'nthDecimal', format: 'text', label: 'nth term as a decimal' }, { path: 'nthWorking', format: 'text', label: 'Working for the nth term' },
          { path: 'sum', format: 'text', label: 'Sum of the first n terms' }, { path: 'sumDecimal', format: 'text', label: 'Sum as a decimal' },
          { path: 'sumWorking', format: 'text', label: 'Working for the sum' },
          { path: 'infinite', format: 'text', label: 'Infinite sum' }, { path: 'convergence', format: 'term', label: 'Infinite series' },
          { path: 'infiniteWorking', format: 'text', label: 'Working for the infinite sum' },
          { path: 'terms', format: 'text', label: 'Terms' }, { path: 'explicit', format: 'text', label: 'Explicit formula' },
          { path: 'recursive', format: 'text', label: 'Recursive formula' },
        ],
        table: { path: 'rows', columns: [{ path: 'k', label: 'n', format: 'int' }, { path: 'term', label: 'Term', format: 'text' }, { path: 'decimal', label: 'Decimal', format: 'text' }, { path: 'partial', label: 'Sum so far', format: 'text' }] },
      },
      terms: { converges: 'Converges (|r| < 1)', diverges: 'Diverges (|r| ≥ 1), no finite sum' },
      answer: 'The nth term is a1 x r^(n - 1) and the sum of the first n terms is a1 x (1 - r^n) / (1 - r). With a1 = 3 and r = 2, the 10th term is 3 x 2^9 = 1,536 and the first 10 terms add up to 3,069. With a1 = 1 and r = 1/2 the series converges and the infinite sum is 1 / (1 - 1/2) = 2.',
      method: [
        'Explicit formula: aₙ = a1 x r^(n - 1). Recursive formula: each term is r times the one before.',
        'Sum of the first n terms: Sₙ = a1 x (1 - r^n) / (1 - r) when r is not 1, and Sₙ = n x a1 when r = 1.',
        'When |r| < 1 the terms shrink towards 0 and the infinite series converges to S = a1 / (1 - r); otherwise it has no finite sum.',
        'The arithmetic is done with exact fractions, so 1/3 stays 1/3; very long values are shown in scientific notation.',
      ],
      limits: [
        'n from 1 to 1,000. The table lists up to the first 30 terms; numerators and denominators of a1 and r up to one billion and decimals of up to 9 places.',
        'Only geometric sequences, where each term is a fixed multiple of the one before. For a fixed difference between terms, use an arithmetic sequence instead.',
      ],
      examples: [
        { id: 'doubling', title: 'a1 = 3, r = 2: the 10th term and the sum', input: { a1: '3', r: '2', n: 10 } },
        { id: 'half', title: 'a1 = 1, r = 1/2: converging to 2', input: { a1: '1', r: '1/2', n: 8 } },
        { id: 'negative-ratio', title: 'a1 = 5, r = -3: alternating signs', input: { a1: '5', r: '-3', n: 6 } },
      ],
      related: ['exponent-calculator', 'fraction-calculator', 'big-number-calculator', 'fibonacci-calculator'],
    },
    {
      ...common, id: 'XB002', slug: 'fibonacci-calculator', fn: 'xbFibonacci',
      name: 'Fibonacci Calculator', line: 'The nth Fibonacci number, exactly',
      title: 'Fibonacci Calculator: Nth Fibonacci Number and Checker | LIVDAR',
      description: 'Find the nth Fibonacci number exactly, up to F(2000), list the sequence with the golden ratio, or check whether a number is a Fibonacci number and find its neighbours.',
      h1: 'Fibonacci calculator',
      intro: 'Choose whether to find the nth Fibonacci number or to check a number. The sequence starts F(0) = 0 and F(1) = 1, and each number is the sum of the two before it: 0, 1, 1, 2, 3, 5, 8, 13 and so on.',
      inputs: [
        f('mode', 'select', { label: 'What to do', default: 'nth', options: opts([['nth', 'Find the nth Fibonacci number'], ['check', 'Check whether a number is a Fibonacci number']]) }),
        f('n', 'integer', { label: 'n (0 to 2000)', default: 20, min: 0, max: 2000, hint: 'Used when you find the nth number' }),
        f('number', 'text', { label: 'Number to check', default: '144', maxLength: 600, hint: 'A whole number of up to 500 digits; used when you check a number' }),
      ],
      output: {
        headline: { path: 'headline', format: 'text', label: 'Result' },
        stats: [
          { path: 'value', format: 'text', label: 'Fibonacci number' }, { path: 'digits', format: 'int', label: 'Digits' },
          { path: 'working', format: 'text', label: 'Working' }, { path: 'parity', format: 'term', label: 'Even or odd' },
          { path: 'sum', format: 'text', label: 'Sum F(0) + ... + F(n)' }, { path: 'ratio', format: 'text', label: 'Ratio F(n) / F(n - 1)' },
          { path: 'list', format: 'text', label: 'The sequence from F(0)' },
          { path: 'index', format: 'int', label: 'Position n in the sequence' }, { path: 'test', format: 'text', label: 'Perfect square test' },
          { path: 'below', format: 'text', label: 'Fibonacci number below' }, { path: 'above', format: 'text', label: 'Fibonacci number above' },
        ],
        table: { path: 'rows', columns: [{ path: 'k', label: 'n', format: 'int' }, { path: 'value', label: 'F(n)', format: 'text' }, { path: 'ratio', label: 'F(n) / F(n - 1)', format: 'text' }] },
      },
      terms: { even: 'Even', odd: 'Odd' },
      answer: 'Each Fibonacci number is the sum of the two before it, starting from F(0) = 0 and F(1) = 1, so F(12) = 89 + 55 = 144 and F(100) = 354,224,848,179,261,915,075. A whole number N is a Fibonacci number when 5N² + 4 or 5N² - 4 is a perfect square: 5 x 144² + 4 = 103,684 = 322², so 144 is one.',
      method: [
        'F(0) = 0, F(1) = 1 and F(n) = F(n - 1) + F(n - 2). Every value is worked out exactly with whole number arithmetic, whatever its length.',
        'The sum of F(0) to F(n) is F(n + 2) - 1, and the ratio of neighbours F(n) / F(n - 1) approaches the golden ratio φ = (1 + √5) / 2 ≈ 1.6180339887. Binet’s formula F(n) = (φ^n - (1 - φ)^n) / √5 gives the same values.',
        'Checking a number: a whole number N is a Fibonacci number exactly when 5N² + 4 or 5N² - 4 is a perfect square; the tool also walks the sequence to give its position and its neighbours.',
      ],
      limits: [
        'n from 0 to 2,000 (F(2000) has 418 digits); numbers to check up to 500 digits. Negative positions (the negafibonacci numbers) are not covered.',
        'Some books start the sequence at F(1) = F(2) = 1 without F(0); the numbers are the same, only F(0) = 0 is added here.',
      ],
      examples: [
        { id: 'f12', title: 'The 12th Fibonacci number', input: { mode: 'nth', n: 12 } },
        { id: 'f100', title: 'F(100), exactly', input: { mode: 'nth', n: 100 } },
        { id: 'check-150', title: 'Is 150 a Fibonacci number?', input: { mode: 'check', number: '150' } },
      ],
      related: ['geometric-sequence-calculator', 'big-number-calculator', 'pascals-triangle-generator'],
    },
    {
      ...common, id: 'XB003', slug: 'reciprocal-calculator', fn: 'xbReciprocal',
      name: 'Reciprocal Calculator', line: 'One divided by a number, as a fraction and a decimal',
      title: 'Reciprocal Calculator: Fraction and Decimal with Steps | LIVDAR',
      description: 'Find the reciprocal (multiplicative inverse) of a whole number, fraction, mixed number or decimal, as a simplified fraction and a decimal, with every step shown.',
      h1: 'Reciprocal calculator',
      intro: 'Type a whole number, a fraction such as 3/4, a mixed number such as 2 1/2 or a decimal such as 0.25. The reciprocal is 1 divided by the number: write it as a fraction and swap the top and the bottom.',
      inputs: [
        f('value', 'text', { label: 'Number', default: '2 1/2', maxLength: 30, hint: 'For example 7, 3/4, 2 1/2, -0.4 or 0.125' }),
      ],
      output: {
        headline: { path: 'reciprocal', format: 'text', label: 'Reciprocal (as a fraction)' },
        stats: [
          { path: 'decimal', format: 'text', label: 'As a decimal' }, { path: 'repeating', format: 'text', label: 'Repeating decimal (digits in brackets repeat)' },
          { path: 'mixed', format: 'text', label: 'As a mixed number' }, { path: 'original', format: 'text', label: 'Your number as a fraction' },
          { path: 'check', format: 'text', label: 'Check' },
        ],
        table: steps,
      },
      answer: 'The reciprocal of a number is 1 divided by it: write the number as a fraction and swap the numerator and the denominator. 2 1/2 is 5/2, so its reciprocal is 2/5 = 0.4. The reciprocal of 0.25 = 1/4 is 4, and the reciprocal of -7 is -1/7 = -0.(142857). Zero has no reciprocal.',
      method: [
        'A mixed number w n/d becomes (w x d + n)/d; a decimal becomes a fraction over a power of ten and is simplified (0.25 = 25/100 = 1/4).',
        'The reciprocal of a/b is b/a. The sign stays: the reciprocal of a negative number is negative.',
        'A number times its reciprocal is always 1, which is the check shown. The decimal is exact when it ends, otherwise the repeating block is shown in brackets.',
      ],
      limits: [
        'Whole parts, numerators and denominators up to one billion and decimals of up to 9 places.',
        'Zero has no reciprocal, because nothing times 0 gives 1.',
      ],
      examples: [
        { id: 'mixed', title: 'Reciprocal of 2 1/2', input: { value: '2 1/2' } },
        { id: 'decimal', title: 'Reciprocal of 0.25', input: { value: '0.25' } },
        { id: 'negative', title: 'Reciprocal of -7', input: { value: '-7' } },
      ],
      related: ['fraction-calculator', 'fraction-converter', 'decimal-to-fraction-converter'],
    },
    {
      ...common, id: 'XB004', slug: 'clock-angle-calculator', fn: 'xbClockAngle',
      name: 'Clock Angle Calculator', line: 'The angle between the hour and minute hands',
      title: 'Clock Angle Calculator: Angle Between Clock Hands | LIVDAR',
      description: 'Find the angle between the hour and the minute hand at any time, both ways round, or find the times within an hour when the hands make a given angle, with steps.',
      h1: 'Clock angle calculator',
      intro: 'Enter a time to get the angle between the hands of an analogue clock, or pick an hour and an angle to find when the hands make that angle. Hours from 0 to 23 are read on a 12 hour dial, so 15 is 3 o’clock.',
      inputs: [
        f('mode', 'select', { label: 'What to find', default: 'angle', options: opts([['angle', 'The angle at a given time'], ['times', 'The times in an hour with a given angle']]) }),
        f('hour', 'integer', { label: 'Hour (0 to 23)', default: 3, min: 0, max: 23 }),
        f('minute', 'integer', { label: 'Minutes', default: 15, min: 0, max: 59, hint: 'Used for the angle at a given time' }),
        f('second', 'integer', { label: 'Seconds', default: 0, min: 0, max: 59, hint: 'Used for the angle at a given time' }),
        f('angle', 'number', { label: 'Angle between the hands (degrees)', default: 90, min: 0, max: 180, hint: 'Used to find the times; 0 to 180' }),
      ],
      output: {
        headline: { path: 'angle', format: 'qty', label: 'Angle between the hands' },
        stats: [
          { path: 'time', format: 'text', label: 'Time' }, { path: 'kind', format: 'term', label: 'Kind of angle' },
          { path: 'reflex', format: 'qty', label: 'The other way round (reflex)' },
          { path: 'hourHand', format: 'qty', label: 'Hour hand, clockwise from 12' }, { path: 'minuteHand', format: 'qty', label: 'Minute hand, clockwise from 12' },
          { path: 'times', format: 'text', label: 'Times with this angle' }, { path: 'exact', format: 'text', label: 'Minutes past the hour, exactly' },
        ],
        table: steps,
      },
      terms: { zero: 'Zero (the hands overlap)', acute: 'Acute (less than 90°)', right: 'Right angle (90°)', obtuse: 'Obtuse (between 90° and 180°)', straight: 'Straight (180°)' },
      answer: 'The hour hand moves 30° per hour plus 0.5° per minute and the minute hand 6° per minute. At 3:15 the hour hand is at 97.5° and the minute hand at 90°, so the angle is 7.5° (352.5° the other way round). Between 3 and 4 the hands are at right angles twice: at 3:00:00 and at 3:32:43.6, which is 32 8/11 minutes past 3.',
      method: [
        'Hour hand: 30 x (hour mod 12) + 0.5 x minutes + seconds / 120 degrees. Minute hand: 6 x minutes + seconds / 10 degrees, both clockwise from 12.',
        'The angle is the difference between the two; when it is over 180° the smaller angle is 360° minus it. The reflex angle is 360° minus the smaller one.',
        'For the times: the gap after m minutes is 30h - 5.5m. Setting it to plus or minus the angle (or that plus or minus 360°) gives m = (60h - 2 x gap) / 11, kept when m is between 0 and 60.',
      ],
      limits: [
        'An ideal analogue clock whose hour hand moves smoothly; clocks whose hands jump once a minute differ by up to half a degree.',
        'Times are shown to a tenth of a second; the exact minutes are given as a fraction of eleven.',
      ],
      examples: [
        { id: 'quarter-past-three', title: 'Angle at 3:15', input: { mode: 'angle', hour: 3, minute: 15, second: 0 } },
        { id: 'nine-forty-five', title: 'Angle at 21:45:30', input: { mode: 'angle', hour: 21, minute: 45, second: 30 } },
        { id: 'right-angles', title: 'When are the hands at 90° between 3 and 4?', input: { mode: 'times', hour: 3, angle: 90 } },
      ],
      related: ['trig-calculator', 'fraction-calculator', 'bearing-calculator'],
    },
    {
      ...common, id: 'XB005', slug: 'pascals-triangle-generator', fn: 'xbPascal',
      name: "Pascal's Triangle Generator", line: 'Rows of Pascal’s triangle and binomial coefficients',
      title: "Pascal's Triangle Generator: Rows and nCk Values | LIVDAR",
      description: "Generate up to 30 rows of Pascal's triangle, show any row n and highlight one binomial coefficient C(n, k), exact up to n = 1,000, with the binomial expansion.",
      h1: "Pascal's triangle generator",
      intro: 'Choose how many rows to draw, then a row n and a position k to highlight. Rows and positions are counted from 0, so row 4 is 1 4 6 4 1 and C(4, 2) = 6 is its middle entry.',
      inputs: [
        f('rows', 'integer', { label: 'Rows to show', default: 8, min: 1, max: 30 }),
        f('n', 'integer', { label: 'Row n', default: 7, min: 0, max: 1000 }),
        f('k', 'integer', { label: 'Position k in the row', default: 3, min: 0, max: 1000, crossCheck: true, hint: 'From 0 to n' }),
      ],
      output: {
        headline: { path: 'coefficient', format: 'text', label: 'Binomial coefficient C(n, k)' },
        stats: [
          { path: 'formula', format: 'text', label: 'Formula' }, { path: 'rule', format: 'text', label: 'Pascal’s rule: the two entries above' },
          { path: 'symmetric', format: 'text', label: 'Mirror entry' }, { path: 'row', format: 'text', label: 'Row n' },
          { path: 'rowSum', format: 'text', label: 'Sum of row n' }, { path: 'term', format: 'text', label: 'Term of (x + y)^n' },
          { path: 'expansion', format: 'text', label: 'Binomial expansion' }, { path: 'digits', format: 'int', label: 'Digits in C(n, k)' },
        ],
        table: { path: 'rows', columns: [{ path: 'row', label: 'Row', format: 'int' }, { path: 'entries', label: 'Entries (C(n, k) in brackets)', format: 'text' }, { path: 'sum', label: 'Row sum', format: 'int' }] },
        figure: {
          label: 'The first rows as a triangle', ratio: [4, 3],
          words: {
            all: 'Row 0 at the top; C(n, k) in green and, off the edges, the two entries above it that add up to it in blue',
            some: 'The first rows that fit, row 0 at the top; every row is in the table. C(n, k) in green and, off the edges, the two entries above it in blue',
            allPlain: 'Row 0 at the top; row n is further down',
            somePlain: 'The first rows that fit, row 0 at the top; every row is in the table, and row n is further down',
            rowsDrawn: 'Rows drawn', beyond: 'Row n is not among the rows drawn',
          },
        },
      },
      answer: 'Each entry of Pascal’s triangle is the sum of the two entries above it. Row 7 is 1 7 21 35 35 21 7 1, and its entry at position 3 is C(7, 3) = 7! / (3! x 4!) = 35, which is 15 + 20 from row 6. So the term with x⁴y³ in (x + y)⁷ is 35x⁴y³, and row 7 adds up to 2⁷ = 128.',
      method: [
        'Row 0 is 1. Each new row starts and ends with 1, and every other entry is the sum of the two above it: C(n, k) = C(n - 1, k - 1) + C(n - 1, k).',
        'Entry k of row n is the binomial coefficient C(n, k) = n! / (k! x (n - k)!), the number of ways to choose k items from n. It is worked out exactly with whole number arithmetic.',
        'Row n gives the coefficients of (x + y)^n, its entries add up to 2^n, and the row reads the same from both ends, so C(n, k) = C(n, n - k).',
      ],
      limits: [
        'Up to 30 rows in the table; the drawing shows the first rows, 10 at most, as wider entries no longer fit it. C(n, k) for n up to 1,000. Row n is written out for n up to 50, and the expansion for n up to 12.',
        'The drawing marks C(n, k) and the two entries above it only when row n is among the rows drawn.',
      ],
      examples: [
        { id: 'row-7', title: 'Row 7 and C(7, 3)', input: { rows: 8, n: 7, k: 3 } },
        { id: 'small', title: 'First 6 rows, C(4, 2)', input: { rows: 6, n: 4, k: 2 } },
        { id: 'large', title: 'C(52, 5), the number of 5 card poker hands', input: { rows: 10, n: 52, k: 5 } },
      ],
      related: ['combinations-permutations-calculator', 'probability-calculator', 'fibonacci-calculator', 'subset-calculator'],
    },
    {
      ...common, id: 'XB006', slug: 'convolution-calculator', fn: 'xbConvolution',
      name: 'Convolution Calculator', line: 'Discrete convolution of two sequences',
      title: 'Convolution Calculator: Discrete Convolution with Steps | LIVDAR',
      description: 'Convolve two lists of numbers (discrete convolution, full, same or valid) and see every output value worked out term by term, with the matching polynomial product.',
      h1: 'Convolution calculator',
      intro: 'Type two sequences, each as numbers separated by commas or spaces (with a decimal comma, separate the values with semicolons). Both start at index 0. The full convolution y[n] = Σ x[k] h[n - k] is worked out term by term.',
      inputs: [
        f('a', 'text', { label: 'First sequence x', default: '1, 2, 3', maxLength: 600, hint: 'Up to 50 numbers, for example 1, 2, 3' }),
        f('b', 'text', { label: 'Second sequence h', default: '0, 1, 0.5', maxLength: 600, hint: 'Up to 50 numbers' }),
        f('mode', 'select', { label: 'Output', default: 'full', options: opts([['full', 'Full (every overlap)'], ['same', 'Same (as long as the longer sequence, centred)'], ['valid', 'Valid (full overlap only)']]) }),
      ],
      output: {
        headline: { path: 'result', format: 'text', label: 'Convolution x * h' },
        stats: [
          { path: 'length', format: 'int', label: 'Values in the output' }, { path: 'fullLength', format: 'int', label: 'Values in the full convolution' },
          { path: 'polynomial', format: 'text', label: 'As a polynomial product' }, { path: 'sumCheck', format: 'text', label: 'Check: sum of the full output = sum of x times sum of h' },
        ],
        table: { path: 'rows', columns: [{ path: 'n', label: 'n', format: 'int' }, { path: 'terms', label: 'x[k] x h[n - k]', format: 'text' }, { path: 'value', label: 'y[n]', format: 'text' }, { path: 'kept', label: 'In the chosen output', format: 'text' }] },
      },
      answer: 'Each output value adds the products of the overlapping terms: y[n] = Σ x[k] h[n - k]. Convolving 1, 2, 3 with 0, 1, 0.5 gives 0, 1, 2.5, 4, 1.5; for example y[2] = 1 x 0.5 + 2 x 1 + 3 x 0 = 2.5. The full result has 3 + 3 - 1 = 5 values, and its sum, 9, equals 6 x 1.5.',
      method: [
        'Full discrete convolution: y[n] = Σ x[k] h[n - k] over every k where both terms exist, for n from 0 to N + M - 2, where N and M are the lengths.',
        'Same keeps max(N, M) values from the middle of the full result, starting at index floor((min(N, M) - 1) / 2); valid keeps the max(N, M) - min(N, M) + 1 values where the shorter sequence lies fully inside the longer. These follow the common numerical library conventions.',
        'Convolution is the same as multiplying two polynomials whose coefficients are the sequences, which is shown as a check, and the sum of the full output equals the product of the two sums.',
      ],
      limits: [
        'Up to 50 values in each sequence, each up to 10^12 in size; values are shown to 10 significant digits.',
        'Linear convolution of finite sequences only: no circular convolution, no correlation (which flips one sequence) and no continuous signals.',
      ],
      examples: [
        { id: 'basic', title: '1, 2, 3 convolved with 0, 1, 0.5', input: { a: '1, 2, 3', b: '0, 1, 0.5', mode: 'full' } },
        { id: 'smoothing', title: 'Smoothing 3, 6, 9, 6, 3 with weights 0.25, 0.5, 0.25 (same)', input: { a: '3, 6, 9, 6, 3', b: '0.25, 0.5, 0.25', mode: 'same' } },
        { id: 'difference', title: 'Differences: 1, 4, 9, 16 with 1, -1 (valid)', input: { a: '1, 4, 9, 16', b: '1, -1', mode: 'valid' } },
      ],
      related: ['big-number-calculator', 'matrix-calculator', 'mean-median-mode-calculator'],
    },
    {
      ...common, id: 'XB007', slug: 'place-value-calculator', fn: 'xbPlaceValue',
      name: 'Place Value Calculator', line: 'The place and value of every digit',
      title: 'Place Value Calculator: International and Indian Systems | LIVDAR',
      description: 'Find the place and the value of a digit, or the digit in a given place, in any number with decimals, with a place value chart in the international or Indian system.',
      h1: 'Place value calculator',
      intro: 'Type a number such as 3,456.78, then either pick a digit to find its place and value, or pick a place to find its digit. The chart lists every digit with its place, its period and its value; choose the Indian system for lakhs and crores.',
      inputs: [
        f('number', 'text', { label: 'Number', default: '3,456.78', maxLength: 40, hint: 'Up to 15 digits before the point and 9 after' }),
        f('find', 'select', { label: 'What to find', default: 'digit', options: opts([['digit', 'The place and value of a digit'], ['place', 'The digit in a place']]) }),
        f('digit', 'select', { label: 'Digit', default: '5', options: opts(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => [d, d])) }),
        f('place', 'select', { label: 'Place', default: '1', options: opts(XB_PLACES.map((p) => [p, placeLabel(p)])) }),
        f('system', 'select', { label: 'Place names', default: 'intl', options: opts([['intl', 'International (thousands, millions)'], ['indian', 'Indian (lakhs, crores)']]) }),
      ],
      output: {
        headline: { path: 'headline', format: 'text', label: 'Place and value' },
        stats: [
          { path: 'place', format: 'text', label: 'Place' }, { path: 'value', format: 'text', label: 'Place value of the digit' },
          { path: 'face', format: 'int', label: 'Face value (the digit itself)' }, { path: 'occurrences', format: 'int', label: 'Times the digit appears' },
          { path: 'standard', format: 'text', label: 'International grouping' }, { path: 'indian', format: 'text', label: 'Indian grouping' },
          { path: 'wholeDigits', format: 'int', label: 'Digits before the decimal point' }, { path: 'decimalDigits', format: 'int', label: 'Digits after the decimal point' },
        ],
        table: { path: 'rows', columns: [{ path: 'digit', label: 'Digit', format: 'int' }, { path: 'place', label: 'Place', format: 'text' }, { path: 'period', label: 'Period', format: 'text' }, { path: 'placeValue', label: 'Place value', format: 'text' }, { path: 'power', label: 'Power of ten', format: 'text' }, { path: 'value', label: 'Value of the digit', format: 'text' }] },
      },
      answer: 'The value of a digit is the digit times its place value. In 3,456.78 the 5 is in the tens place, so its value is 5 x 10 = 50, while its face value is 5; the 7 is in the tenths place, value 0.7. In the Indian system 12,345,678 is written 1,23,45,678 and its 3 is in the lakhs place, value 3,00,000.',
      method: [
        'Places to the left of the decimal point are ones, tens, hundreds, thousands and so on, each ten times the one to its right; to the right of the point come tenths, hundredths and thousandths.',
        'Place value of a digit = digit x value of its place; the face value is the digit itself. A zero has a value of 0 wherever it stands.',
        'International periods group three places (ones, thousands, millions, billions). The Indian system names lakh (1,00,000) and crore (1,00,00,000) and groups digits in twos after the first three.',
      ],
      limits: [
        'Up to 15 digits before the decimal point and 9 after it. A minus sign is ignored for the places; values are given for the digits themselves.',
        'Indian place names above ten crores vary by region; this tool uses hundred crores, thousand crores and lakh crores.',
      ],
      examples: [
        { id: 'digit-five', title: 'Place value of 5 in 3,456.78', input: { number: '3,456.78', find: 'digit', digit: '5', system: 'intl' } },
        { id: 'indian-lakhs', title: 'Digit in the lakhs place of 12,345,678 (Indian system)', input: { number: '12345678', find: 'place', place: '5', system: 'indian' } },
        { id: 'tenths', title: 'Digit in the tenths place of 0.625', input: { number: '0.625', find: 'place', place: '-1', system: 'intl' } },
      ],
      related: ['expanded-form-calculator', 'rounding-calculator', 'number-to-words-converter'],
    },
    {
      ...common, id: 'XB008', slug: 'subset-calculator', fn: 'xbSubsets',
      name: 'Subset Calculator', line: 'Count and list the subsets of a set',
      title: 'Subset Calculator: Subsets, Proper Subsets, Power Set | LIVDAR',
      description: 'Count the subsets and proper subsets of a set with n elements, the subsets of each size, or type a small set to list every subset and its power set.',
      h1: 'Subset calculator',
      intro: 'Count the subsets of a set from its number of elements, or type the elements separated by commas (for example a, b, c) to list every subset. A set with n elements has 2^n subsets, including the empty set and the set itself.',
      inputs: [
        f('mode', 'select', { label: 'What to do', default: 'count', options: opts([['count', 'Count from the number of elements'], ['list', 'List the subsets of a set I type']]) }),
        f('n', 'integer', { label: 'Number of elements n', default: 5, min: 0, max: 50, hint: 'Used to count' }),
        f('items', 'text', { label: 'Elements of the set', default: 'a, b, c', maxLength: 200, hint: 'Up to 10 elements, separated by commas; used to list' }),
        f('k', 'integer', { label: 'Subset size k', default: 2, min: 0, max: 50, hint: 'For the count of subsets with exactly k elements' }),
      ],
      output: {
        headline: { path: 'subsets', format: 'int', label: 'Number of subsets (2^n)' },
        stats: [
          { path: 'proper', format: 'int', label: 'Proper subsets (2^n - 1)' }, { path: 'nonEmptyProper', format: 'int', label: 'Non empty proper subsets (2^n - 2)' },
          { path: 'nonEmpty', format: 'int', label: 'Non empty subsets (2^n - 1)' }, { path: 'ofSizeK', format: 'int', label: 'Subsets with exactly k elements, C(n, k)' },
          { path: 'elements', format: 'int', label: 'Elements in the set' }, { path: 'working', format: 'text', label: 'Working' },
          { path: 'set', format: 'text', label: 'The set' }, { path: 'powerSet', format: 'text', label: 'Power set (all subsets)' },
          { path: 'duplicates', format: 'int', label: 'Repeated elements counted once' },
        ],
        table: { path: 'rows', columns: [{ path: 'size', label: 'Size', format: 'int' }, { path: 'count', label: 'Subsets', format: 'int' }, { path: 'subsets', label: 'The subsets', format: 'text' }] },
      },
      answer: 'A set with n elements has 2^n subsets, because each element is either in a subset or not. {a, b, c} has 2³ = 8 subsets: ∅, {a}, {b}, {c}, {a, b}, {a, c}, {b, c} and {a, b, c}; 7 of them are proper subsets. A set of 5 elements has 32 subsets, and 10 of them have exactly 2 elements.',
      method: [
        'Subsets: 2^n, from the empty set ∅ to the set itself. The set of all subsets is the power set.',
        'Proper subsets: 2^n - 1, every subset except the set itself; leaving out the empty set too gives 2^n - 2. Some textbooks use the second count; both are shown.',
        'Subsets with exactly k elements: C(n, k) = n! / (k! x (n - k)!). The counts for k = 0 to n add up to 2^n.',
      ],
      limits: [
        'Counts for sets of up to 50 elements; listing for sets of up to 10 elements (1,024 subsets).',
        'Elements are text separated by commas or semicolons; repeated elements are counted once, as in any set. Upper and lower case count as different elements.',
      ],
      examples: [
        { id: 'count-5', title: 'Subsets of a 5 element set', input: { mode: 'count', n: 5, k: 2 } },
        { id: 'list-abc', title: 'All subsets of {a, b, c}', input: { mode: 'list', items: 'a, b, c', k: 2 } },
        { id: 'list-fruit', title: 'Subsets of {apple, banana, cherry, date}', input: { mode: 'list', items: 'apple, banana, cherry, date', k: 2 } },
      ],
      related: ['combinations-permutations-calculator', 'pascals-triangle-generator', 'probability-calculator'],
    },
    {
      ...common, id: 'XB009', slug: 'sum-product-calculator', fn: 'xbSumProduct',
      name: 'Sum and Product Calculator', line: 'Two numbers from their sum and product',
      title: 'Sum and Product Calculator: Find Two Numbers | LIVDAR',
      description: 'Find two numbers whose sum and product you know, real or complex, through the quadratic t² - St + P = 0, with the discriminant, the exact form and a check.',
      h1: 'Find two numbers from their sum and product',
      intro: 'Enter the sum S and the product P of two unknown numbers. They are the two roots of t² - St + P = 0, so the tool solves that quadratic; when no real numbers fit, the complex pair is given.',
      inputs: [
        f('sum', 'number', { label: 'Sum S', default: 10, min: -1000000, max: 1000000 }),
        f('product', 'number', { label: 'Product P', default: 21, min: -1000000, max: 1000000 }),
      ],
      output: {
        headline: { path: 'numbers', format: 'text', label: 'The two numbers' },
        stats: [
          { path: 'exact', format: 'text', label: 'Exact form' }, { path: 'nature', format: 'term', label: 'Kind of numbers' },
          { path: 'discriminant', format: 'num2', label: 'Discriminant S² - 4P' }, { path: 'difference', format: 'text', label: 'Difference between them' },
          { path: 'equation', format: 'text', label: 'Quadratic equation' },
        ],
        table: steps,
      },
      terms: { real: 'Two different real numbers', equal: 'One number, twice (equal)', complex: 'Complex conjugates (no real pair)' },
      answer: 'Two numbers with sum S and product P are the roots of t² - St + P = 0, so t = (S ± √(S² - 4P)) / 2. For a sum of 10 and a product of 21, S² - 4P = 100 - 84 = 16, so the numbers are (10 ± 4) / 2: 7 and 3. For a sum of 2 and a product of 5, S² - 4P = -16 and the numbers are complex: 1 + 2i and 1 - 2i.',
      method: [
        'If x + y = S and xy = P, then x and y are the roots of t² - St + P = 0 (Vieta’s formulas).',
        'Discriminant D = S² - 4P. D > 0 gives two different real numbers, D = 0 one number twice (S/2), and D < 0 a pair of complex conjugates S/2 ± (√(-D)/2)i.',
        'For whole number inputs the square root is simplified for the exact form, such as 3 ± √2 for a sum of 6 and a product of 7. The difference between two real answers is √D.',
      ],
      limits: [
        'Sum and product from -1,000,000 to 1,000,000. Decimal answers are rounded to 6 places; the exact form is given for whole number inputs.',
        'The order of the two numbers does not matter: x and y can be swapped.',
      ],
      examples: [
        { id: 'whole', title: 'Sum 10, product 21', input: { sum: 10, product: 21 } },
        { id: 'irrational', title: 'Sum 6, product 7', input: { sum: 6, product: 7 } },
        { id: 'complex', title: 'Sum 2, product 5 (complex)', input: { sum: 2, product: 5 } },
      ],
      related: ['quadratic-equation-solver', 'factor-calculator', 'square-root-calculator'],
    },
    {
      ...common, id: 'XB010', slug: 'triangular-number-calculator', fn: 'xbTriangular',
      name: 'Triangular Number Calculator', line: 'The nth triangular number and the inverse',
      title: 'Triangular Number Calculator: Nth Term and Checker | LIVDAR',
      description: 'Find the nth triangular number n(n + 1)/2, or check whether a number is triangular and find n with the inverse formula, with the working and the neighbours.',
      h1: 'Triangular number calculator',
      intro: 'A triangular number counts the dots in a triangle with rows of 1, 2, 3 and more dots: 1, 3, 6, 10, 15 and so on. Find the nth one, or type a number to test whether it is triangular and which n it belongs to.',
      inputs: [
        f('mode', 'select', { label: 'What to do', default: 'nth', options: opts([['nth', 'Find the nth triangular number'], ['check', 'Check a number and find n']]) }),
        f('n', 'integer', { label: 'n (0 to 100,000)', default: 10, min: 0, max: 100000, hint: 'Used to find the nth number' }),
        f('number', 'integer', { label: 'Number to check', default: 2016, min: 0, max: 1000000000000000, hint: 'Used to check a number' }),
      ],
      output: {
        headline: { path: 'headline', format: 'text', label: 'Result' },
        stats: [
          { path: 't', format: 'int', label: 'Triangular number T(n)' }, { path: 'working', format: 'text', label: 'Working' },
          { path: 'previous', format: 'int', label: 'T(n - 1)' }, { path: 'square', format: 'text', label: 'Two neighbours make a square' },
          { path: 'tetrahedral', format: 'int', label: 'Sum of T(1) to T(n) (tetrahedral number)' },
          { path: 'index', format: 'int', label: 'n for this number' }, { path: 'inverse', format: 'num3', label: 'Inverse (√(8N + 1) - 1) / 2' },
          { path: 'below', format: 'int', label: 'Triangular number below' }, { path: 'above', format: 'int', label: 'Triangular number above' },
        ],
        table: { path: 'rows', columns: [{ path: 'k', label: 'n', format: 'int' }, { path: 't', label: 'T(n)', format: 'int' }, { path: 'square', label: 'n²', format: 'int' }] },
      },
      answer: 'The nth triangular number is T(n) = n(n + 1)/2, the sum 1 + 2 + ... + n, so T(10) = 10 x 11 / 2 = 55. A number N is triangular when 8N + 1 is a perfect square, and then n = (√(8N + 1) - 1) / 2: for 2,016, 8 x 2,016 + 1 = 16,129 = 127², so 2,016 = T(63).',
      method: [
        'T(n) = 1 + 2 + ... + n = n(n + 1)/2, with T(0) = 0. Two neighbours add up to a square: T(n) + T(n - 1) = n².',
        'Inverse: solving n² + n - 2N = 0 gives n = (√(8N + 1) - 1) / 2. N is triangular exactly when 8N + 1 is a perfect square; otherwise the largest whole n below the inverse gives the triangular number just below N.',
        'The sum of the first n triangular numbers is the tetrahedral number n(n + 1)(n + 2)/6.',
      ],
      limits: [
        'n from 0 to 100,000 and numbers to check from 0 to 10^15; the perfect square test is exact.',
        'Only the triangular numbers; other figurate numbers (square, pentagonal, hexagonal) are not covered.',
      ],
      examples: [
        { id: 't10', title: 'The 10th triangular number', input: { mode: 'nth', n: 10 } },
        { id: 'check-2016', title: 'Is 2,016 triangular?', input: { mode: 'check', number: 2016 } },
        { id: 'check-2000', title: 'Is 2,000 triangular?', input: { mode: 'check', number: 2000 } },
      ],
      related: ['square-root-calculator', 'quadratic-equation-solver', 'pascals-triangle-generator'],
    },
  ];
}

export const ART = {
  'geometric-sequence-calculator': ['A sequence that grows by a fixed factor', 'a row of clay cubes, each one twice the size of the one before, on a long wooden shelf'],
  'fibonacci-calculator': ['The Fibonacci spiral', 'a clay nautilus shell beside a sunflower head with spiralling seeds and a small pine cone'],
  'reciprocal-calculator': ['Flipping a fraction', 'a round clay pie with one slice cut out, next to a small clay seesaw tipped the other way'],
  'clock-angle-calculator': ['Angle between clock hands', 'a round clay wall clock with two hands apart and a small curved arc marking the gap between them, a clay protractor beside it'],
  'pascals-triangle-generator': ['Pascal’s triangle', 'small clay balls stacked into a neat triangle, each row one ball wider than the row above'],
  'convolution-calculator': ['Sliding one sequence over another', 'two rows of clay bars of different heights, one row sliding past the other on a little track'],
  'place-value-calculator': ['Place value chart', 'clay place value blocks sorted into columns of a wooden tray: large cubes, flat squares, rods and tiny unit cubes, with a small decimal dot bead'],
  'subset-calculator': ['Subsets of a set', 'three coloured clay balls in a bowl, with small open boxes holding different groups of them, one box empty'],
  'sum-product-calculator': ['Two unknown numbers', 'two closed clay gift boxes side by side on a balance scale, a small plus token and a small times token in front'],
  'triangular-number-calculator': ['Triangular numbers', 'clay bowling pins set up in a triangle of rows growing by one pin, beside a small stack of oranges in a triangle'],
};
