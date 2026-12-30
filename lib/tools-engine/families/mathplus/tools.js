// Family mathplus: tool definitions (owned by its builder).
// Formula tools for school, study and everyday maths: factorials, the weekday
// of a date, percent difference, exponential growth, pyramids, surface areas,
// angle units, circle sectors, sequences, p-values, percentiles, quartiles,
// ellipses, expected values and vectors, each with the formula and the
// working. Ids MP101 to MP115 (MP001 to MP012 belong to money_plan). HOLD
// until the owner approves them. No research figures here (this repository is
// public).

import { schemaField as f } from '../../core.js';
import { MPL_LEN_MAX, MPL_VALUE_MAX, MPL_FACT_MAX, MPL_GROWTH, MPL_ANGLE_MAX, MPL_SEQ, MPL_STAT_MAX, MPL_DF_MAX, MPL_VEC_MAX } from './engines.js';

// Cited references (formulas only; no text or data is copied).
const NIST = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };
const DLMF_GAMMA = { name: 'NIST Digital Library of Mathematical Functions, chapter 5: Gamma function (factorials, Stirling)', url: 'https://dlmf.nist.gov/5.4' };
const DLMF_ELLIPTIC = { name: 'NIST Digital Library of Mathematical Functions, §19.8 and §19.9: elliptic integrals, the AGM and the perimeter of an ellipse', url: 'https://dlmf.nist.gov/19.9' };
const ISO8601 = { name: 'ISO 8601-1:2019 Date and time: weekdays numbered from Monday (1) and ISO week dates', url: 'https://www.iso.org/standard/70907.html' };
const ISO80000_3 = { name: 'ISO 80000-3:2019 Quantities and units, Space and time: radian, degree, minute, second, gon and revolution', url: 'https://www.iso.org/standard/64974.html' };
const SI_BROCHURE = { name: 'BIPM, The International System of Units (SI Brochure, 9th edition), Table 8: units accepted for use with the SI', url: 'https://www.bipm.org/en/publications/si-brochure' };
const HB_NORMAL = { name: 'NIST/SEMATECH e-Handbook of Statistical Methods, 1.3.6.6.1 Normal distribution', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda3661.htm' };
const HB_T = { name: 'NIST/SEMATECH e-Handbook of Statistical Methods, 1.3.6.6.4 t distribution and 1.3.6.7.2 critical values', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda3664.htm' };
const HB_CHI2 = { name: 'NIST/SEMATECH e-Handbook of Statistical Methods, 1.3.6.7.4 critical values of the chi-square distribution, read 27 December 2026', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda3674.htm' };
const HB_F = { name: 'NIST/SEMATECH e-Handbook of Statistical Methods, 1.3.6.7.3 upper critical values of the F distribution, read 27 December 2026', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda3673.htm' };
const HB_PCT = { name: 'NIST/SEMATECH e-Handbook of Statistical Methods, 7.2.6.2 Percentiles', url: 'https://www.itl.nist.gov/div898/handbook/prc/section2/prc262.htm' };
const HB_OUTLIERS = { name: 'NIST/SEMATECH e-Handbook of Statistical Methods, 7.1.6 Outliers (inner and outer fences)', url: 'https://www.itl.nist.gov/div898/handbook/prc/section1/prc16.htm' };
const HYNDMAN_FAN = { name: 'Hyndman and Fan (1996), Sample quantiles in statistical packages, The American Statistician 50(4), 361 to 365', url: 'https://doi.org/10.1080/00031305.1996.10473566' };
const HB_DISCRETE = { name: 'NIST/SEMATECH e-Handbook of Statistical Methods, 1.3.6.4 Location and scale parameters (mean and variance of a distribution)', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda364.htm' };

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const common = {
  status: 'HOLD', researchDecision: 'UNVALIDATED_CANDIDATE_IMPLEMENTED', riskClass: 'low', batch: 19,
  engineId: 'EVERYDAY', family: 'mathplus', category: 'everyday', sourceIds: [], sources: [], cta: 'work', cta2: 'areas',
};
const SHAPE = { ...common, sourceIds: ['nistUnits'], sources: [NIST] };

const qy = (path, label) => ({ path, format: 'qty', label });
// Up to 12 significant digits, for a tool whose limits promise them.
const q12 = (path, label) => ({ path, format: 'qty12', label });
const tx = (path, label) => ({ path, format: 'text', label });
const steps = { path: 'rows', columns: [{ path: 'step', label: 'Step', format: 'text' }, { path: 'working', label: 'Working', format: 'text' }] };
const working = { path: 'rows', columns: [{ path: 'step', label: 'Step', format: 'text' }, { path: 'working', label: 'Working', format: 'text' }, { path: 'value', label: 'Result', format: 'qty' }] };

const UNITS = opts([['mm', 'millimetres (mm)'], ['cm', 'centimetres (cm)'], ['m', 'metres (m)'], ['in', 'inches (in)'], ['ft', 'feet (ft)']]);
const unitField = (presets) => f('unit', 'select', { label: 'Unit of length', default: 'cm', options: UNITS, presets });
// The same preset in every unit, except millimetres (x 10).
const presetsFor = (base) => Object.fromEntries(UNITS.map(({ value }) => [value, value === 'mm'
  ? Object.fromEntries(Object.entries(base).map(([k, v]) => [k, v * 10])) : { ...base }]));
const len = (name, label, def, o = {}) => f(name, 'number', { label, default: def, exclusiveMin: 0, max: MPL_LEN_MAX, ...o });
const numbersField = (def) => f('numbers', 'text', { label: 'Your numbers (separated by commas, spaces or new lines)', default: def, maxLength: 4000, hint: 'With decimal commas, separate the numbers with semicolons: 1,5; 2,25' });

export function TOOLS() {
  return [
    // ---- 1. Factorial ------------------------------------------------------------
    {
      ...common, id: 'MP101', slug: 'factorial-calculator', fn: 'mplFactorial', sources: [DLMF_GAMMA],
      name: 'Factorial Calculator', line: 'Exact n! up to 1000! and the double factorial n!!',
      title: 'Factorial Calculator: Exact n! up to 1000! and n!! | LIVDAR',
      description: 'Work out n! exactly for any whole number up to 1000, with its number of digits, trailing zeros and scientific notation, plus the double factorial n!!.',
      h1: 'Factorial calculator',
      intro: 'Enter a whole number n from 0 to 1000. You get n! digit for digit, the double factorial n!! and how close Stirling\'s approximation comes.',
      inputs: [
        f('n', 'integer', { label: 'n (a whole number from 0 to 1000)', default: 10, min: 0, max: MPL_FACT_MAX }),
      ],
      output: {
        headline: tx('value', 'n! (exact)'),
        stats: [
          tx('sci', 'In scientific notation'), { path: 'digits', format: 'int', label: 'Number of digits' },
          { path: 'trailingZeros', format: 'int', label: 'Zeros at the end' }, tx('product', 'The product'),
          tx('double', 'Double factorial n!! (exact)'), tx('doubleProduct', 'The double factorial product'),
          { path: 'doubleDigits', format: 'int', label: 'Digits of n!!' },
          tx('stirling', 'Stirling\'s approximation'), { path: 'stirlingError', format: 'pct', label: 'Stirling falls short by' },
        ],
        table: { path: 'rows', columns: [{ path: 'k', label: 'k', format: 'int' }, { path: 'value', label: 'k!', format: 'text' }, { path: 'digits', label: 'Digits', format: 'int' }] },
      },
      answer: 'n! multiplies every whole number from 1 to n, and 0! = 1. 10! = 10 x 9 x ... x 1 = 3 628 800, which has 7 digits and 2 zeros at the end. The double factorial skips every other number: 10!! = 10 x 8 x 6 x 4 x 2 = 3840 and 9!! = 945. 100! has 158 digits and ends in 24 zeros.',
      method: [
        'n! = 1 x 2 x ... x n, with 0! = 1 (the empty product); n!! = n x (n - 2) x (n - 4) x ... down to 2 or 1, with 0!! = 1.',
        'The product is worked out with whole number arithmetic, so every digit is exact. Zeros at the end (Legendre): n/5 + n/25 + n/125 + ..., each rounded down.',
        'Stirling\'s approximation n! ≈ √(2πn) x (n/e)^n is shown with the share by which it falls short of the exact value.',
      ],
      limits: [
        'Whole numbers from 0 to 1000; for fractions and negative numbers the factorial is extended by the gamma function, which this tool does not cover.',
        'Digits are grouped in threes with spaces so they read the same in every language; a table row shows a k! with more than 24 digits in scientific notation.',
      ],
      examples: [
        { id: 'ten', title: '10! and 10!!', input: { n: 10 } },
        { id: 'hundred', title: '100!: 158 digits', input: { n: 100 } },
        { id: 'deck', title: '52!: the orders of a deck of cards', input: { n: 52 } },
      ],
      related: ['combinations-permutations-calculator', 'big-number-calculator', 'scientific-calculator', 'exponent-calculator'],
    },
    // ---- 2. Day of the week -------------------------------------------------------
    {
      ...common, id: 'MP102', slug: 'day-of-the-week-calculator', fn: 'mplWeekday', sources: [ISO8601],
      name: 'Day of the Week Calculator', line: 'The weekday of any date, with the working',
      title: 'Day of the Week Calculator: What Day Was That Date? | LIVDAR',
      description: 'Find the weekday of any date from 1583 to 9999, with Zeller\'s congruence worked out, the day number of the year, the ISO week and the same date in later years.',
      h1: 'What day of the week was it?',
      intro: 'Today is filled in. Pick any date from 1583 on to see its weekday, which one of that weekday it is in the month, and the weekday of the same date in the next ten years.',
      terms: {
        monday: 'Monday', tuesday: 'Tuesday', wednesday: 'Wednesday', thursday: 'Thursday', friday: 'Friday', saturday: 'Saturday', sunday: 'Sunday',
        leap: 'Leap year (366 days)', common: 'Common year (365 days)',
      },
      inputs: [
        f('date', 'date', { label: 'Date', default: '@today' }),
      ],
      output: {
        headline: { path: 'weekday', format: 'term', label: 'Day of the week' },
        stats: [
          { path: 'date', format: 'isoDate', label: 'Date' }, { path: 'isoDay', format: 'int', label: 'Day of the week as a number (Monday = 1)' },
          { path: 'nth', format: 'int', label: 'Which one in the month (1 = the first)' }, { path: 'inMonth', format: 'int', label: 'Times this weekday falls in the month' },
          { path: 'dayOfYear', format: 'int', label: 'Day of the year' }, tx('isoWeekDate', 'ISO week date (year, week, day)'),
          { path: 'leap', format: 'term', label: 'Type of year' }, { path: 'jdn', format: 'int', label: 'Julian Day Number' },
          tx('working', 'Zeller\'s congruence (0 = Saturday)'),
        ],
        table: { path: 'rows', columns: [{ path: 'date', label: 'Same date in later years', format: 'isoDate' }, { path: 'weekday', label: 'Weekday', format: 'term' }] },
      },
      answer: 'Zeller\'s congruence gives the weekday from the day, the month and the year. For 25 December 2026: h = (25 + 33 + 26 + 6 + 5 + 100) mod 7 = 195 mod 7 = 6, and 6 stands for Friday. 20 July 1969 was a Sunday and 1 January 2000 a Saturday. A date moves one weekday later each year, and two after 29 February.',
      method: [
        'Zeller: h = (q + ⌊13(m + 1)/5⌋ + K + ⌊K/4⌋ + ⌊J/4⌋ + 5J) mod 7, with q the day, m the month (March = 3 ... January = 13 and February = 14 of the year before), K the year within the century and J the century; h = 0 is Saturday, 1 Sunday, 2 Monday.',
        'Checked against the Julian Day Number, a count of days used in astronomy, whose remainder on division by 7 gives the weekday (0 = Monday).',
        'Weeks start on Monday and ISO weeks follow ISO 8601: week 1 holds the first Thursday of the year.',
      ],
      limits: [
        'Gregorian calendar from 1583 to 9999. Many countries switched from the Julian calendar later (Britain and its colonies in 1752, Russia in 1918), so a date written in the old style there falls on another weekday.',
      ],
      examples: [
        { id: 'moon', title: '20 July 1969', input: { date: '1969-07-20' } },
        { id: 'y2k', title: '1 January 2000', input: { date: '2000-01-01' } },
        { id: 'christmas', title: '25 December 2026', input: { date: '2026-12-25' } },
      ],
      related: ['day-of-the-year-calculator', 'week-number', 'days-between-dates-calculator', 'date-calculator'],
    },
    // ---- 3. Percent difference ----------------------------------------------------
    {
      ...common, id: 'MP103', slug: 'percent-difference-calculator', fn: 'mplPercentDifference',
      name: 'Percent Difference Calculator', line: 'The difference between two values over their mean',
      title: 'Percent Difference Calculator with Percent Change | LIVDAR',
      description: 'Percent difference of two values, |a - b| divided by their mean, with the working and the percent change from a to b and from b to a for contrast.',
      h1: 'Percent difference calculator',
      intro: 'Enter two values of the same kind, such as two measurements or two prices. Percent difference treats them alike; percent change, shown below it, starts from one of them.',
      inputs: [
        f('a', 'number', { label: 'Value a', default: 10, min: 0, max: MPL_VALUE_MAX }),
        f('b', 'number', { label: 'Value b', default: 15, min: 0, max: MPL_VALUE_MAX }),
      ],
      output: {
        headline: { path: 'pd', format: 'pct', label: 'Percent difference' },
        stats: [
          qy('diff', 'Difference |a - b|'), qy('mean', 'Mean of a and b'),
          { path: 'changeAB', format: 'pct', label: 'Percent change from a to b' }, { path: 'changeBA', format: 'pct', label: 'Percent change from b to a' },
        ],
        table: steps,
      },
      answer: 'Percent difference = |a - b| / ((a + b) / 2) x 100. For 10 and 15 the difference is 5 and the mean 12.5, so the percent difference is 5 / 12.5 x 100 = 40%. Percent change depends on the direction: from 10 to 15 is +50%, from 15 to 10 is -33.33%.',
      method: [
        'Percent difference = |a - b| / ((a + b) / 2) x 100: the gap divided by the mean of the two values, so swapping them gives the same answer.',
        'Percent change from a to b = (b - a) / a x 100, and from b to a = (a - b) / b x 100. Use it when one value is the reference, such as an old and a new price.',
        'To compare a measurement with an accepted value, the percent error divides by the accepted value instead.',
      ],
      limits: [
        'For zero or positive values. With values of opposite signs the mean can be zero or tiny and the percentage means little.',
        'Percent change from a value of 0 is not defined and is left out.',
      ],
      examples: [
        { id: 'ten-fifteen', title: '10 and 15', input: { a: 10, b: 15 } },
        { id: 'lab', title: 'Two measurements: 9.81 and 9.63', input: { a: 9.81, b: 9.63 } },
        { id: 'prices', title: 'Two prices: 100 and 200', input: { a: 100, b: 200 } },
      ],
      related: ['percentage-calculator', 'percent-error-calculator', 'ratio-calculator'],
    },
    // ---- 4. Exponential growth -----------------------------------------------------
    {
      ...common, id: 'MP104', slug: 'exponential-growth-calculator', fn: 'mplExpGrowth',
      name: 'Exponential Growth Calculator', line: 'x0 (1 + r)^t or x0 e^(kt), doubling and half time',
      title: 'Exponential Growth Calculator: Doubling and Half Time | LIVDAR',
      description: 'Grow or shrink a starting value by a fixed rate per period, compounded each period or continuously, with the doubling or half time and a table over time.',
      h1: 'Exponential growth calculator',
      intro: 'Enter the starting value, the rate per period and the number of periods (hours, days, years: any unit, the same for the rate and the time). A negative rate gives decay.',
      inputs: [
        f('solve', 'select', { label: 'Solve for', default: 'value', options: opts([['value', 'The value after t periods'], ['rate', 'The rate, from a final value'], ['t', 'The number of periods, from a final value']]) }),
        f('model', 'select', { label: 'Growth model', default: 'discrete', options: opts([['discrete', 'Once per period: x0 (1 + r)^t'], ['continuous', 'Continuous: x0 e^(kt)']]) }),
        f('x0', 'number', { label: 'Starting value x0', default: 1000, exclusiveMin: 0, max: MPL_VALUE_MAX }),
        f('rate', 'number', { label: 'Rate per period (r, or k for continuous growth)', default: 5, min: MPL_GROWTH.rateMin, max: MPL_GROWTH.rateMax, suffix: '%', hint: 'Negative for decay, for example -20', showWhen: { field: 'solve', in: ['value', 't'] } }),
        f('t', 'number', { label: 'Number of periods t', default: 10, min: 0, max: MPL_GROWTH.tMax, showWhen: { field: 'solve', in: ['value', 'rate'] } }),
        f('x1', 'number', { label: 'Final value', default: 2000, exclusiveMin: 0, max: MPL_VALUE_MAX, showWhen: { field: 'solve', in: ['rate', 't'] } }),
      ],
      output: {
        headline: qy('value', 'Value after t periods'),
        headlineBy: { field: 'solve', stats: { rate: 'solvedRate', t: 'solvedT' } },
        stats: [
          qy('change', 'Change from the start'), { path: 'pctChange', format: 'pct', label: 'Change in percent' }, qy('factor', 'Growth factor'),
          tx('formula', 'Formula'), { path: 'equivalent', format: 'pct', label: 'Same growth in the other model (rate per period)' },
          { path: 'doubling', format: 'num2', label: 'Doubling time (periods)' }, { path: 'halving', format: 'num2', label: 'Half time (periods)' },
          { path: 'solvedRate', format: 'pct', label: 'Rate per period that reaches the final value' }, { path: 'solvedT', format: 'num2', label: 'Periods to reach the final value' },
        ],
        chart: { label: 'Value over time', path: 'curve', kind: 'line', x: { path: 't', label: 'Period', format: 'num2' }, series: [{ path: 'value', label: 'Value', format: 'qty' }], marks: [{ path: 'doubling', label: 'Doubling time', format: 'num2' }, { path: 'halving', label: 'Half time', format: 'num2' }, { path: 'tMark', label: 'After t periods', format: 'num2' }] },
        table: { path: 'rows', columns: [{ path: 't', label: 'Period', format: 'num2' }, { path: 'value', label: 'Value', format: 'qty' }, { path: 'change', label: 'Change from the start', format: 'pct' }] },
      },
      answer: 'Growth once per period: x(t) = x0 x (1 + r)^t. 1,000 growing 5% per period for 10 periods reaches 1,000 x 1.05^10 = 1,628.89 and doubles in ln 2 / ln 1.05 = 14.21 periods. Continuous growth, x0 x e^(kt), gives 1,000 x e^0.5 = 1,648.72 and doubles in ln 2 / 0.05 = 13.86 periods. At -20% per period, 500 falls to 131.07 after 6 periods.',
      method: [
        'Once per period: x(t) = x0 (1 + r)^t. Continuously: x(t) = x0 e^(kt), with k the continuous rate. The same growth is r = e^k - 1, or k = ln(1 + r).',
        'Doubling time = ln 2 / ln(1 + r), or ln 2 / k; half time = ln 2 / -ln(1 + r), or ln 2 / -k, for a negative rate.',
        'The table shows the value at 11 points from the start to t, or at every period when t is 10 or less.',
        'From a final value x1: the rate per period r = (x1 / x0)^(1/t) - 1, or k = ln(x1 / x0) / t; the number of periods t = ln(x1 / x0) / ln(1 + r), or ln(x1 / x0) / k. Growth cannot reach a value below the start, nor decay one above it.',
        'The chart draws the value from 0 to t, carried on to the doubling or half time when that comes later (up to four times t), with that time marked.',
      ],
      limits: [
        'The rate stays fixed. Real populations, prices and infections slow down as they meet limits, so a long projection can be far off.',
        'Rates from -99% to 1,000% per period and up to 1,000 periods; for money with deposits use a compound interest calculator.',
      ],
      examples: [
        { id: 'five-percent', title: '1,000 growing 5% per period for 10 periods', input: { model: 'discrete', x0: 1000, rate: 5, t: 10 } },
        { id: 'continuous', title: 'The same at a continuous 5%', input: { model: 'continuous', x0: 1000, rate: 5, t: 10 } },
        { id: 'decay', title: '500 falling 20% per period for 6 periods', input: { model: 'discrete', x0: 500, rate: -20, t: 6 } },
      ],
      related: ['half-life-calculator', 'compound-interest-calculator', 'arithmetic-sequence-calculator', 'exponent-calculator', 'log-calculator'],
    },
    // ---- 5. Pyramid ------------------------------------------------------------------
    {
      ...SHAPE, id: 'MP105', slug: 'pyramid-calculator', fn: 'mplPyramid',
      name: 'Pyramid Calculator', line: 'Volume, slant heights and surface area',
      title: 'Pyramid Calculator: Volume, Slant Height, Surface Area | LIVDAR',
      description: 'Volume, slant heights, lateral and total surface area, edge length and face angle of a right pyramid on a square or rectangular base, with the working.',
      h1: 'Pyramid calculator',
      intro: 'Pick a square or a rectangular base, then enter the base sides and the height, measured straight up from the centre of the base to the tip, all in one unit.',
      inputs: [
        f('base', 'select', { label: 'Base', default: 'square', options: opts([['square', 'Square base (side a)'], ['rectangle', 'Rectangular base (sides a and b)']]) }),
        unitField(presetsFor({ a: 6, b: 4, h: 4 })),
        len('a', 'Base side a', 6),
        len('b', 'Base side b', 4, { showWhen: { field: 'base', in: ['rectangle'] } }),
        len('h', 'Height h (centre of the base to the tip)', 4),
      ],
      output: {
        headline: qy('volume', 'Volume'),
        stats: [
          qy('total', 'Total surface area'), qy('lateral', 'Lateral area (the triangular faces)'), qy('baseArea', 'Base area'),
          qy('slantA', 'Slant height (faces on side a)'), qy('slantB', 'Slant height (faces on side b)'), qy('edge', 'Lateral edge (base corner to tip)'),
          qy('angleA', 'Face angle to the base (faces on side a)'), qy('angleB', 'Face angle to the base (faces on side b)'), qy('litres', 'Volume in litres'),
        ],
        table: working,
      },
      answer: 'A pyramid holds a third of the box with the same base and height: V = base area x h / 3. A square pyramid with 6 cm sides and a height of 4 cm has V = 36 x 4 / 3 = 48 cm³. Its slant height is √(4² + 3²) = 5 cm, so the four faces cover 4 x 6 x 5 / 2 = 60 cm² and the total surface is 60 + 36 = 96 cm².',
      method: [
        'Volume = a x b x h / 3. Slant height of the faces on side a = √(h² + (b/2)²), on side b = √(h² + (a/2)²); for a square base both are √(h² + (a/2)²).',
        'Lateral area = a x slant on a + b x slant on b (two triangles on each pair of sides); total = lateral + a x b. Lateral edge = √(h² + (a/2)² + (b/2)²).',
        'Litres use 1 L = 1 dm³, with 1 in = 2.54 cm and 1 ft = 0.3048 m exactly.',
      ],
      limits: [
        'Right pyramids only: the tip straight above the centre of the base. For a triangular base use a triangular prism and divide its volume by 3.',
        'Lengths up to 1,000,000 in the chosen unit; results are rounded for display.',
      ],
      examples: [
        { id: 'square', title: 'Square base 6 cm, height 4 cm', input: { base: 'square', unit: 'cm', a: 6, h: 4 } },
        { id: 'rectangle', title: 'Base 8 x 6 m, height 4 m', input: { base: 'rectangle', unit: 'm', a: 8, b: 6, h: 4 } },
        { id: 'tent', title: 'A tent 2 m square and 1.5 m high', input: { base: 'square', unit: 'm', a: 2, h: 1.5 } },
      ],
      related: ['cone-volume-calculator', 'cube-calculator', 'triangular-prism-calculator', 'pythagorean-theorem-calculator'],
    },
    // ---- 6. Surface area -------------------------------------------------------------
    {
      ...SHAPE, id: 'MP106', slug: 'surface-area-calculator', fn: 'mplSurfaceArea',
      name: 'Surface Area Calculator', line: 'Sphere, cube, cuboid, cylinder, cone and pyramid',
      title: 'Surface Area Calculator for 6 Solids with Formulas | LIVDAR',
      description: 'Surface area of a sphere, cube, cuboid, cylinder, cone or square pyramid, with the formula, the working, the lateral and base areas, the volume and m² and ft².',
      h1: 'Surface area calculator',
      intro: 'Pick a solid, then enter the measurements its label names; fields it does not use are hidden. All lengths in one unit; the area comes out in that unit squared and in m² and ft².',
      inputs: [
        f('shape', 'select', { label: 'Solid', default: 'sphere', options: opts([['sphere', 'Sphere (a = radius)'], ['cube', 'Cube (a = edge)'], ['cuboid', 'Cuboid or box (a, b, c)'], ['cylinder', 'Cylinder (a = radius, h)'], ['cone', 'Cone (a = radius, h)'], ['pyramid', 'Square pyramid (a = base side, h)']]) }),
        unitField(presetsFor({ a: 5, b: 3, c: 4, h: 5 })),
        len('a', 'a (radius, edge, length or base side)', 5),
        len('b', 'b (width of the box)', 3, { showWhen: { field: 'shape', in: ['cuboid'] } }),
        len('c', 'c (height of the box)', 4, { showWhen: { field: 'shape', in: ['cuboid'] } }),
        len('h', 'h (height, base to top)', 5, { showWhen: { field: 'shape', in: ['cylinder', 'cone', 'pyramid'] } }),
      ],
      output: {
        headline: qy('total', 'Total surface area'),
        stats: [
          tx('formula', 'Formula used'), qy('lateral', 'Lateral (side) area'), qy('base', 'Area of one base or face'), qy('volume', 'Volume'),
          qy('m2', 'In square metres'), qy('ft2', 'In square feet'),
        ],
        table: working,
      },
      answer: 'Each solid has its own formula. A sphere of radius 5 cm has a surface of 4 x π x 5² = 314.16 cm². A cylinder of radius 3 cm and height 5 cm: 2 x π x 3 x (3 + 5) = 150.80 cm². A cone of radius 3 cm and height 4 cm has a slant height of 5 cm, so π x 3 x (3 + 5) = 75.40 cm². A box 2 x 3 x 4 cm: 2 x (6 + 12 + 8) = 52 cm².',
      method: [
        'Sphere 4πr²; cube 6a²; cuboid 2(ab + bc + ca); cylinder 2πr² + 2πrh = 2πr(r + h).',
        'Cone πr² + πrl with the slant height l = √(r² + h²); square pyramid a² + 2a x √(h² + (a/2)²).',
        'Square metres and square feet use 1 in = 2.54 cm and 1 ft = 0.3048 m exactly.',
      ],
      limits: [
        'Ideal solids: right cylinders, cones and pyramids (not leaning), with closed ends. For an open tank or a cup, subtract the missing top.',
        'Lengths up to 1,000,000 in the chosen unit; results are rounded for display.',
      ],
      examples: [
        { id: 'sphere', title: 'Sphere of radius 5 cm', input: { shape: 'sphere', unit: 'cm', a: 5 } },
        { id: 'cylinder', title: 'Cylinder: radius 3 cm, height 5 cm', input: { shape: 'cylinder', unit: 'cm', a: 3, h: 5 } },
        { id: 'box', title: 'Box 2 x 3 x 4 ft', input: { shape: 'cuboid', unit: 'ft', a: 2, b: 3, c: 4 } },
      ],
      related: ['sphere-volume-calculator', 'cylinder-volume-calculator', 'cone-volume-calculator', 'cuboid-calculator', 'area-calculator'],
    },
    // ---- 7. Angle converter -----------------------------------------------------------
    {
      ...common, id: 'MP107', slug: 'angle-converter', fn: 'mplAngle', sources: [ISO80000_3, SI_BROCHURE],
      name: 'Angle Converter', line: 'Degrees, radians, gradians, turns, arcminutes and DMS',
      title: 'Angle Converter: Degrees, Radians, Gradians and DMS | LIVDAR',
      description: 'Convert an angle between degrees, radians, multiples of π, gradians, turns, arcminutes, arcseconds, milliradians and degrees, minutes and seconds.',
      h1: 'Angle converter',
      intro: 'Pick the unit you have and the unit you want, then enter the angle. Every other unit is listed below, with radians as a fraction of π and degrees as d° m′ s″.',
      inputs: [
        f('from', 'select', { label: 'From', default: 'deg', options: opts([['deg', 'Degrees (°)'], ['rad', 'Radians (rad)'], ['pirad', 'Multiples of π radians'], ['grad', 'Gradians (gon)'], ['turn', 'Turns (revolutions)'], ['arcmin', 'Arcminutes (′)'], ['arcsec', 'Arcseconds (″)'], ['mrad', 'Milliradians (mrad)'], ['dms', 'Degrees, minutes and seconds']]) }),
        f('value', 'number', { label: 'Angle', default: 45, min: -MPL_ANGLE_MAX, max: MPL_ANGLE_MAX, showWhen: { field: 'from', in: ['deg', 'rad', 'pirad', 'grad', 'turn', 'arcmin', 'arcsec', 'mrad'] }, hint: 'For multiples of π, 0.25 means π/4' }),
        f('d', 'integer', { label: 'Degrees', default: 12, min: -1e6, max: 1e6, showWhen: { field: 'from', in: ['dms'] }, hint: 'A minus sign here makes the whole angle negative' }),
        f('m', 'integer', { label: 'Minutes (′)', default: 30, min: 0, max: 59, showWhen: { field: 'from', in: ['dms'] } }),
        f('s', 'number', { label: 'Seconds (″)', default: 36, min: 0, max: 59.999999, showWhen: { field: 'from', in: ['dms'] } }),
        f('to', 'select', { label: 'To', default: 'rad', options: opts([['deg', 'Degrees (°)'], ['rad', 'Radians (rad)'], ['grad', 'Gradians (gon)'], ['turn', 'Turns (revolutions)'], ['arcmin', 'Arcminutes (′)'], ['arcsec', 'Arcseconds (″)'], ['mrad', 'Milliradians (mrad)']]) }),
      ],
      output: {
        headline: qy('result', 'Converted angle'),
        stats: [
          qy('degrees', 'Degrees'), qy('radians', 'Radians'), tx('piText', 'Radians as a multiple of π'), tx('dms', 'Degrees, minutes and seconds'),
          qy('gradians', 'Gradians'), qy('turns', 'Turns'), qy('arcmin', 'Arcminutes'), qy('arcsec', 'Arcseconds'), qy('mrad', 'Milliradians'),
          qy('normalized', 'Same direction between 0° and 360°'),
        ],
      },
      answer: 'A full turn is 360°, 2π radians and 400 gradians, so radians = degrees x π / 180. 45° is π/4 = 0.785398 rad, 50 gon, 1/8 of a turn, 2,700′ or 162,000″. One radian is 57.29578°, or 57° 17′ 44.81″. 12° 30′ 36″ is 12 + 30/60 + 36/3600 = 12.51°.',
      method: [
        'Degrees to radians: x π / 180; to gradians: x 400 / 360; to turns: / 360; to arcminutes: x 60; to arcseconds: x 3,600; milliradians = radians x 1,000.',
        'Degrees, minutes and seconds: d + m / 60 + s / 3,600, and back by taking the whole degrees, then 60 x the rest for minutes and again for seconds (rounded to 0.01″).',
        'Radians are also written as a fraction of π when one with a denominator up to 360 fits exactly.',
      ],
      limits: [
        'Angles up to one billion of the chosen unit. The NATO mil (6,400 to a turn) and other military mils are not the milliradian and are not covered.',
        'Results are rounded for display; a negative angle under 1° in degrees, minutes and seconds has to be entered in decimal degrees.',
      ],
      examples: [
        { id: 'forty-five', title: '45° in radians', input: { from: 'deg', value: 45, to: 'rad' } },
        { id: 'one-radian', title: '1 radian in degrees', input: { from: 'rad', value: 1, to: 'deg' } },
        { id: 'dms', title: '12° 30′ 36″ in decimal degrees', input: { from: 'dms', d: 12, m: 30, s: 36, to: 'deg' } },
      ],
      related: ['trig-calculator', 'coordinate-converter', 'bearing-calculator', 'scientific-calculator'],
    },
    // ---- 8. Circle sector -------------------------------------------------------------
    {
      ...SHAPE, id: 'MP108', slug: 'circle-sector-calculator', fn: 'mplSector',
      name: 'Circle Sector Calculator', line: 'Sector area, arc length, chord and segment',
      title: 'Circle Sector Calculator: Area, Arc Length and Chord | LIVDAR',
      description: 'Area of a circle sector, arc length, chord, segment area, sector perimeter and segment height from the radius and the angle in degrees or radians.',
      h1: 'Circle sector calculator',
      intro: 'Enter the radius and the angle at the centre, in degrees or radians. A sector is a slice of the circle; the segment is the part of it between the chord and the arc.',
      inputs: [
        unitField(presetsFor({ r: 10 })),
        len('r', 'Radius r', 10),
        f('angleUnit', 'select', { label: 'Angle in', default: 'deg', options: opts([['deg', 'Degrees (°)'], ['rad', 'Radians (rad)']]), presets: { deg: { angle: 60 }, rad: { angle: 1 } } }),
        f('angle', 'number', { label: 'Angle at the centre θ', default: 60, exclusiveMin: 0, max: 360, crossCheck: true, hint: 'Up to 360° or 2π rad (6.283185)' }),
      ],
      output: {
        headline: qy('area', 'Sector area'),
        stats: [
          qy('arc', 'Arc length'), qy('chord', 'Chord length'), qy('segment', 'Segment area (between chord and arc)'),
          qy('perimeter', 'Sector perimeter (2r + arc)'), qy('sagitta', 'Segment height (sagitta)'), { path: 'share', format: 'pct', label: 'Share of the whole circle' },
          qy('degrees', 'Angle in degrees'), qy('radians', 'Angle in radians'),
        ],
        table: working,
      },
      answer: 'With the angle θ in radians, a sector has area r²θ / 2 and arc length rθ. For r = 10 cm and θ = 60° (π/3 = 1.047198 rad): area = 100 x 1.047198 / 2 = 52.36 cm², arc = 10.47 cm, chord = 2 x 10 x sin 30° = 10 cm and the segment covers 100 x (1.047198 - 0.866025) / 2 = 9.06 cm².',
      method: [
        'Angle in radians θ = degrees x π / 180. Sector area = r²θ / 2 (the same as θ / 360° x πr²); arc length = rθ; perimeter = 2r + rθ.',
        'Chord = 2r x sin(θ / 2); segment area = r² (θ - sin θ) / 2; segment height (sagitta) = r (1 - cos(θ / 2)).',
        'm² and ft² are not shown; the area is in the unit you pick, squared.',
      ],
      limits: [
        'Angles above 0 and up to a full circle (360° or 2π rad). Beyond 180° the segment is the larger part of the circle cut off by the chord.',
        'Lengths up to 1,000,000 in the chosen unit; results are rounded for display.',
      ],
      examples: [
        { id: 'sixty', title: 'Radius 10 cm, 60°', input: { unit: 'cm', r: 10, angleUnit: 'deg', angle: 60 } },
        { id: 'radians', title: 'Radius 5 m, 1.2 rad', input: { unit: 'm', r: 5, angleUnit: 'rad', angle: 1.2 } },
        { id: 'pizza', title: 'A pizza slice: radius 6 in, 45°', input: { unit: 'in', r: 6, angleUnit: 'deg', angle: 45 } },
      ],
      related: ['circle-calculator', 'area-calculator', 'perimeter-calculator', 'trig-calculator'],
    },
    // ---- 9. Sequences -------------------------------------------------------------------
    {
      ...common, id: 'MP109', slug: 'arithmetic-sequence-calculator', fn: 'mplSequence',
      name: 'Arithmetic Sequence Calculator', line: 'nth term and sum, arithmetic or geometric',
      title: 'Arithmetic Sequence Calculator: nth Term and Sum | LIVDAR',
      description: 'The nth term and the sum of the first n terms of an arithmetic sequence, or of a geometric one with its infinite sum, with the formulas and the first terms.',
      h1: 'Arithmetic and geometric sequence calculator',
      intro: 'Pick arithmetic (add the same difference each time) or geometric (multiply by the same ratio), then enter the first term and which term you want.',
      inputs: [
        f('kind', 'select', { label: 'Sequence', default: 'arithmetic', options: opts([['arithmetic', 'Arithmetic: add d each time'], ['geometric', 'Geometric: multiply by r each time']]) }),
        f('a1', 'number', { label: 'First term a1', default: 3, min: -MPL_SEQ.valueMax, max: MPL_SEQ.valueMax }),
        f('d', 'number', { label: 'Common difference d', default: 4, min: -MPL_SEQ.valueMax, max: MPL_SEQ.valueMax, showWhen: { field: 'kind', in: ['arithmetic'] } }),
        f('r', 'number', { label: 'Common ratio r', default: 3, min: -MPL_SEQ.ratioMax, max: MPL_SEQ.ratioMax, showWhen: { field: 'kind', in: ['geometric'] } }),
        f('n', 'integer', { label: 'Term number n', default: 10, min: 1, max: MPL_SEQ.nMax }),
      ],
      output: {
        headline: q12('term', 'nth term'),
        stats: [
          q12('sum', 'Sum of the first n terms'), tx('formula', 'nth term formula'), tx('sumFormula', 'Sum formula'),
          q12('next', 'The term after it'), q12('mean', 'Mean of the first n terms'), q12('infinite', 'Sum of all terms (infinite sum)'),
        ],
        table: { path: 'rows', columns: [{ path: 'k', label: 'n', format: 'int' }, { path: 'term', label: 'Term', format: 'qty12' }, { path: 'sum', label: 'Sum so far', format: 'qty12' }] },
      },
      answer: 'An arithmetic sequence adds the same difference d: aₙ = a1 + (n - 1)d and the sum of n terms is n(a1 + aₙ) / 2. With a1 = 3 and d = 4 the 10th term is 3 + 9 x 4 = 39 and the sum is 10 x (3 + 39) / 2 = 210. A geometric sequence with a1 = 2 and r = 3 has a6 = 2 x 3^5 = 486, and its first 6 terms add up to 728.',
      method: [
        'Arithmetic: aₙ = a1 + (n - 1)d; Sₙ = n (a1 + aₙ) / 2.',
        'Geometric: aₙ = a1 x r^(n - 1); Sₙ = a1 (1 - r^n) / (1 - r), or n x a1 when r = 1. When -1 < r < 1 the terms shrink and their infinite sum is a1 / (1 - r).',
        'The mean of the first n terms is Sₙ / n; when it does not end within 12 digits (728 / 6 = 121.333...) it is shown to 6 significant digits, or every digit of a longer whole part. The table lists the first 20 terms with the running sum, and term n when it lies further on.',
      ],
      limits: [
        'Up to the 10,000th term; a geometric sequence whose terms grow beyond about 10^300 is refused.',
        'Results are rounded to 12 significant digits for display.',
      ],
      examples: [
        { id: 'arithmetic', title: 'a1 = 3, d = 4: the 10th term and the sum', input: { kind: 'arithmetic', a1: 3, d: 4, n: 10 } },
        { id: 'geometric', title: 'a1 = 2, r = 3: the 6th term', input: { kind: 'geometric', a1: 2, r: 3, n: 6 } },
        { id: 'halving', title: 'a1 = 1, r = 0.5: halves that add up to 2', input: { kind: 'geometric', a1: 1, r: 0.5, n: 10 } },
      ],
      related: ['exponent-calculator', 'compound-interest-calculator', 'scientific-calculator'],
    },
    // ---- 10. p-value -------------------------------------------------------------------
    {
      ...common, id: 'MP110', slug: 'p-value-calculator', fn: 'mplPValue', sources: [HB_NORMAL, HB_T, HB_CHI2, HB_F],
      name: 'P-Value Calculator', line: 'p-value from a z or t score, one or two tailed',
      title: 'P-Value Calculator from a Z Score or T Score | LIVDAR',
      description: 'Turn a z score, or a t score with its degrees of freedom, into a one or two tailed p-value, with the critical values at 10%, 5%, 1% and 0.1%.',
      h1: 'P-value calculator',
      intro: 'Pick the distribution of your test statistic, enter its value (and the degrees of freedom for t, chi-square or F), then pick the tail your hypothesis tests.',
      terms: { reject: 'Significant: reject the null hypothesis', keep: 'Not significant: keep the null hypothesis' },
      inputs: [
        f('dist', 'select', { label: 'Test statistic', default: 'z', options: opts([['z', 'z score (standard normal)'], ['t', 't score (Student\'s t)'], ['chi2', 'Chi-square (χ²)'], ['f', 'F ratio']]) }),
        f('stat', 'number', { label: 'Value of the statistic', default: 1.96, min: -MPL_STAT_MAX, max: MPL_STAT_MAX, hint: 'Chi-square and F values are 0 or more' }),
        f('df', 'number', { label: 'Degrees of freedom', default: 10, exclusiveMin: 0, max: MPL_DF_MAX, showWhen: { field: 'dist', in: ['t', 'chi2', 'f'] }, hint: 'n - 1 for a one sample t test; (rows - 1) x (columns - 1) for a chi-square test of independence; the numerator degrees of freedom for F' }),
        f('df2', 'number', { label: 'Denominator degrees of freedom (F only)', default: 20, exclusiveMin: 0, max: MPL_DF_MAX, showWhen: { field: 'dist', in: ['f'] }, hint: 'n - k for one way ANOVA with k groups and n values' }),
        f('tail', 'select', { label: 'Test', default: 'two', options: opts([['two', 'Two tailed (≠)'], ['left', 'Left tailed (<)'], ['right', 'Right tailed (>)']]), hint: 'Chi-square and F tests are usually right tailed' }),
      ],
      output: {
        headline: qy('p', 'p-value'),
        stats: [
          tx('pSci', 'p-value in scientific notation'), { path: 'verdict', format: 'term', label: 'At the 5% level' },
          qy('critical', 'Critical value at the 5% level'), qy('lowCritical', 'Lower critical value at the 5% level'), qy('left', 'Left tail P(below the statistic)'), qy('right', 'Right tail P(above the statistic)'), qy('two', 'Two tailed p-value'),
        ],
        table: { path: 'rows', columns: [{ path: 'alpha', label: 'Significance level α', format: 'qty' }, { path: 'critical', label: 'Critical value', format: 'qty' }, { path: 'lowCritical', label: 'Lower critical value', format: 'qty', hideEmpty: true }, { path: 'verdict', label: 'Result', format: 'term' }] },
        chart: { label: 'Distribution of the statistic with the p-value shaded', path: 'curve', kind: 'area', x: { path: 'x', label: 'Value of the statistic', format: 'numCompact' }, series: [{ path: 'p', label: 'Area of the p-value, shaded', format: 'num3' }, { path: 'rest', label: 'Rest of the curve', format: 'num3' }], marks: [{ path: 'statistic', label: 'Statistic', format: 'qty' }] },
      },
      answer: 'The p-value is the chance, if the null hypothesis is true, of a statistic at least as extreme as yours. For z = 1.96 the right tail is 0.025, so the two tailed p-value is 0.05. For t = 2.5 with 10 degrees of freedom the two tailed p-value is 0.0314: below 0.05, since the 5% critical value of t with 10 degrees of freedom is 2.228.',
      method: [
        'z: left tail Φ(z) = (1 + erf(z / √2)) / 2, right tail 1 - Φ(z). t with ν degrees of freedom: right tail = I_x(ν/2, 1/2) / 2 with x = ν / (ν + t²), the regularized incomplete beta function.',
        'Two tailed p = 2 x the smaller tail; left tailed p = the left tail; right tailed p = the right tail.',
        'Critical values solve the same equations backwards for α (two tailed: α / 2 in each tail).',
        'Chi-square with k degrees of freedom: right tail = Q(k/2, x/2), the regularized upper incomplete gamma function. F with ν1 and ν2: right tail = I_y(ν2/2, ν1/2) with y = ν2 / (ν2 + ν1 F). Their critical values are found by bisection on these tails, with a separate lower value for a two tailed test, as the curves are not symmetric. Checked against the NIST/SEMATECH tables of chi-square and F critical values.',
        'The chart draws the density of the statistic when the null hypothesis is true, with the area of the p-value shaded: the tail beyond the statistic, and for a two tailed test also the tail with the same area on the other side (beyond minus the statistic for z and t). The densities: z, e^(-x²/2) / √(2π); t, Γ((ν+1)/2) / (√(νπ) Γ(ν/2)) x (1 + x²/ν)^(-(ν+1)/2); chi-square, x^(k/2-1) e^(-x/2) / (2^(k/2) Γ(k/2)); F, √((ν1 x)^ν1 ν2^ν2 / (ν1 x + ν2)^(ν1+ν2)) / (x B(ν1/2, ν2/2)). The curve is drawn where it is at least 1% of its peak, and from -4 to 4 at least for z and t, widened to show the statistic up to 2.5 times that span; a chi-square curve with fewer than 2 degrees of freedom, or an F curve with fewer than 2 in the numerator, rises without limit at 0 and is cut at twice its height at the median.',
      ],
      limits: [
        'The p-value is only as good as the test behind it: the data must fit the test\'s assumptions, and a small p-value says nothing about the size or importance of an effect.',
        'Values below 0.000001 show as 0 in the main result; the scientific notation line gives them.',
      ],
      examples: [
        { id: 'z-196', title: 'z = 1.96, two tailed', input: { dist: 'z', stat: 1.96, tail: 'two' } },
        { id: 't-10', title: 't = 2.5 with 10 degrees of freedom', input: { dist: 't', stat: 2.5, df: 10, tail: 'two' } },
        { id: 't-left', title: 't = -1.5 with 20 degrees of freedom, left tailed', input: { dist: 't', stat: -1.5, df: 20, tail: 'left' } },
        { id: 'chi2-3', title: 'Chi-square = 9.2 with 3 degrees of freedom, right tailed', input: { dist: 'chi2', stat: 9.2, df: 3, tail: 'right' } },
        { id: 'f-3-20', title: 'F = 4.1 with 3 and 20 degrees of freedom, right tailed', input: { dist: 'f', stat: 4.1, df: 3, df2: 20, tail: 'right' } },
      ],
      related: ['z-score-calculator', 'confidence-interval-calculator', 'standard-deviation-calculator'],
    },
    // ---- 11. Percentile ----------------------------------------------------------------
    {
      ...common, id: 'MP111', slug: 'percentile-calculator', fn: 'mplPercentile', sources: [HB_PCT, HYNDMAN_FAN],
      name: 'Percentile Calculator', line: 'Value at a percentile, or the percentile of a value',
      title: 'Percentile Calculator: Excel INC, EXC or Nearest Rank | LIVDAR',
      description: 'The value at any percentile of a list of numbers, or the percentile rank of a value, by linear interpolation as in Excel PERCENTILE.INC or EXC, or by nearest rank.',
      h1: 'Percentile calculator',
      intro: 'Paste your numbers, pick what you want and the method. The methods give slightly different answers on small lists; the one used is named under the result.',
      inputs: [
        numbersField('15, 20, 35, 40, 50'),
        f('mode', 'select', { label: 'I want', default: 'value', options: opts([['value', 'The value at a percentile'], ['rank', 'The percentile rank of a value']]) }),
        f('p', 'number', { label: 'Percentile', default: 40, min: 0, max: 100, suffix: '%', showWhen: { field: 'mode', in: ['value'] } }),
        f('x', 'number', { label: 'Value', default: 35, min: -MPL_VALUE_MAX, max: MPL_VALUE_MAX, showWhen: { field: 'mode', in: ['rank'] } }),
        f('method', 'select', { label: 'Method', default: 'inc', options: opts([['inc', 'Linear, inclusive: Excel PERCENTILE.INC (default in R)'], ['exc', 'Linear, exclusive: Excel PERCENTILE.EXC (NIST)'], ['nearest', 'Nearest rank']]) }),
      ],
      output: {
        headline: qy('answer', 'Result'),
        stats: [
          qy('valueAt', 'Value at the percentile'), { path: 'rank', format: 'pct', label: 'Percentile rank of the value' },
          qy('position', 'Position in the sorted list'),
          { path: 'shareBelow', format: 'pct', label: 'Share of the numbers below it' }, { path: 'shareAtOrBelow', format: 'pct', label: 'Share at or below it' },
          { path: 'count', format: 'int', label: 'How many numbers' }, qy('min', 'Smallest'), qy('max', 'Largest'), tx('sorted', 'Sorted list'),
        ],
        table: { path: 'rows', columns: [{ path: 'pct', label: 'Percentile', format: 'pctInt' }, { path: 'value', label: 'Value', format: 'qty' }] },
      },
      answer: 'Sort the numbers, find the position for the percentile and read off the value, interpolating between neighbours. For 15, 20, 35, 40 and 50, the 40th percentile by Excel\'s PERCENTILE.INC sits at position 1 + 4 x 0.4 = 2.6, so it is 20 + 0.6 x (35 - 20) = 29. PERCENTILE.EXC uses position 6 x 0.4 = 2.4 and gives 26; the nearest rank method gives 20.',
      method: [
        'Inclusive (Excel PERCENTILE.INC, R type 7): position 1 + (n - 1)p in the sorted list, with linear interpolation between the two values around it.',
        'Exclusive (Excel PERCENTILE.EXC, the NIST e-Handbook, R type 6): position (n + 1)p; a position below 1 or above n takes the smallest or largest value. Nearest rank: the value at position ⌈np⌉, no interpolation.',
        'The percentile rank of a value runs the chosen method backwards; with the nearest rank method it is the share of numbers at or below the value.',
      ],
      limits: [
        'At least 2 and at most 500 numbers. On short lists the methods can differ a lot; say which one you used when you report a percentile.',
        'This is the percentile within your list. For a normal distribution with a known mean and standard deviation, use the z-score calculator.',
      ],
      examples: [
        { id: 'inc', title: '40th percentile of 15, 20, 35, 40, 50 (INC)', input: { numbers: '15, 20, 35, 40, 50', mode: 'value', p: 40, method: 'inc' } },
        { id: 'exc', title: 'The same by PERCENTILE.EXC', input: { numbers: '15, 20, 35, 40, 50', mode: 'value', p: 40, method: 'exc' } },
        { id: 'rank', title: 'Percentile rank of 35', input: { numbers: '15, 20, 35, 40, 50', mode: 'rank', x: 35, method: 'inc' } },
      ],
      related: ['z-score-calculator', 'mean-median-mode-calculator', 'stem-and-leaf-plot-generator', 'standard-deviation-calculator'],
    },
    // ---- 12. Quartiles -----------------------------------------------------------------
    {
      ...common, id: 'MP112', slug: 'quartile-calculator', fn: 'mplQuartiles', sources: [HYNDMAN_FAN, HB_OUTLIERS],
      name: 'Quartile Calculator', line: 'Q1, Q2, Q3, IQR and outlier fences',
      title: 'Quartile Calculator: Q1, Q3, IQR and Outlier Fences | LIVDAR',
      description: 'Quartiles Q1, Q2 and Q3 of a list of numbers, the interquartile range, the 1.5 x IQR outlier fences and the outliers, by the method you pick, all four compared.',
      h1: 'Quartile calculator',
      intro: 'Paste your numbers and pick a method. Textbooks, calculators and spreadsheets split the data in different ways; the table shows every method side by side.',
      terms: {
        inc: 'Inclusive (Excel QUARTILE.INC)', exc: 'Exclusive (Excel QUARTILE.EXC)', halves: 'Halves without the median', tukey: 'Tukey\'s hinges (halves with the median)',
      },
      inputs: [
        numbersField('6, 7, 15, 36, 39, 40, 41, 42, 43, 47, 49'),
        f('method', 'select', { label: 'Method', default: 'inc', options: opts([['inc', 'Inclusive: Excel QUARTILE.INC (default in R)'], ['exc', 'Exclusive: Excel QUARTILE.EXC'], ['halves', 'Medians of the halves, median left out (as on many school calculators)'], ['tukey', 'Tukey\'s hinges: medians of the halves, median kept in']]) }),
      ],
      output: {
        headline: { path: 'summary', format: 'unitPair', label: 'Quartiles' },
        stats: [
          qy('q1', 'First quartile Q1'), qy('q2', 'Median Q2'), qy('q3', 'Third quartile Q3'), qy('iqr', 'Interquartile range IQR = Q3 - Q1'),
          qy('lowerFence', 'Lower fence Q1 - 1.5 x IQR'), qy('upperFence', 'Upper fence Q3 + 1.5 x IQR'),
          { path: 'outlierCount', format: 'int', label: 'Outliers' }, tx('outliers', 'Outlier values'),
          qy('outerLower', 'Outer fence Q1 - 3 x IQR'), qy('outerUpper', 'Outer fence Q3 + 3 x IQR'), tx('farOut', 'Far out values (beyond the outer fences)'),
          qy('min', 'Smallest'), qy('max', 'Largest'), { path: 'count', format: 'int', label: 'How many numbers' },
        ],
        table: { path: 'rows', columns: [{ path: 'method', label: 'Method', format: 'term' }, { path: 'q1', label: 'Q1', format: 'qty' }, { path: 'q2', label: 'Q2', format: 'qty' }, { path: 'q3', label: 'Q3', format: 'qty' }, { path: 'iqr', label: 'IQR', format: 'qty' }] },
        figure: {
          label: 'Box and whisker plot', ratio: [16, 10],
          words: {
            axis: 'Values to scale along the axis; outliers as red dots, far out ones larger', lowerFence: 'Lower fence', upperFence: 'Upper fence',
            lowWhisker: 'Lower whisker end', highWhisker: 'Upper whisker end', outliers: 'Outliers', noOutliers: 'No outliers',
          },
        },
      },
      answer: 'Q1, Q2 and Q3 cut the sorted data into four parts. For 6, 7, 15, 36, 39, 40, 41, 42, 43, 47, 49, Excel\'s QUARTILE.INC gives Q1 = 25.5, Q2 = 40 and Q3 = 42.5, so IQR = 17 and the fences are 25.5 - 25.5 = 0 and 42.5 + 25.5 = 68: no outliers. The medians of the halves without the median give Q1 = 15 and Q3 = 43 instead.',
      method: [
        'Inclusive: the value at position 1 + (n - 1)p for p = 0.25, 0.5 and 0.75, interpolating between neighbours. Exclusive: position (n + 1)p.',
        'Halves: Q1 and Q3 are the medians of the lower and upper halves, the median left out when n is odd. Tukey\'s hinges keep the median in both halves.',
        'IQR = Q3 - Q1. Values more than 1.5 x IQR below Q1 or above Q3 are outliers; more than 3 x IQR, far out (Tukey\'s fences).',
      ],
      limits: [
        'At least 3 and at most 500 numbers. Methods differ most on short lists, so name the method when you report quartiles.',
        'The fences flag values to check, not errors: a long tail can be real.',
      ],
      examples: [
        { id: 'eleven', title: 'Eleven numbers, inclusive', input: { numbers: '6, 7, 15, 36, 39, 40, 41, 42, 43, 47, 49', method: 'inc' } },
        { id: 'outlier', title: '1, 2, 3, 4, 5, 6 and 50: an outlier', input: { numbers: '1, 2, 3, 4, 5, 6, 50', method: 'inc' } },
        { id: 'halves', title: 'Eight numbers, medians of the halves', input: { numbers: '2, 4, 4, 5, 7, 9, 10, 12', method: 'halves' } },
      ],
      related: ['stem-and-leaf-plot-generator', 'mean-median-mode-calculator', 'standard-deviation-calculator'],
    },
    // ---- 13. Ellipse --------------------------------------------------------------------
    {
      ...SHAPE, id: 'MP113', slug: 'ellipse-calculator', fn: 'mplEllipse', sources: [NIST, DLMF_ELLIPTIC],
      name: 'Ellipse Calculator', line: 'Area, perimeter, eccentricity and foci',
      title: 'Ellipse Calculator: Area, Perimeter, Eccentricity, Foci | LIVDAR',
      description: 'Area of an ellipse, its perimeter by Ramanujan\'s approximation and exactly, the eccentricity, the foci, the axes and the latus rectum from the two semi axes.',
      h1: 'Ellipse calculator',
      intro: 'Enter the two semi axes: half the longest width (a) and half the shortest (b), in one unit. The order does not matter; the larger is taken as a.',
      inputs: [
        unitField(presetsFor({ a: 5, b: 3 })),
        len('a', 'Semi major axis a (half the longest width)', 5),
        len('b', 'Semi minor axis b (half the shortest width)', 3),
      ],
      output: {
        headline: qy('area', 'Area'),
        stats: [
          qy('perimeter', 'Perimeter (Ramanujan)'), qy('exact', 'Perimeter (exact, by elliptic integral)'), qy('eccentricity', 'Eccentricity e'),
          qy('c', 'Centre to each focus c'), tx('foci', 'Foci (centre at 0, 0)'), qy('major', 'Major axis 2a'), qy('minor', 'Minor axis 2b'),
          qy('latus', 'Latus rectum 2b² / a'), qy('flattening', 'Flattening (a - b) / a'),
        ],
        table: working,
      },
      answer: 'The area of an ellipse is πab. With a = 5 cm and b = 3 cm: π x 5 x 3 = 47.12 cm². The perimeter has no simple formula; Ramanujan\'s approximation π(a + b)(1 + 3λ² / (10 + √(4 - 3λ²))), with λ = (a - b) / (a + b) = 0.25, gives 25.527 cm, matching the exact value to 6 decimals. c = √(25 - 9) = 4 cm, so the foci sit 4 cm from the centre and e = 4 / 5 = 0.8.',
      method: [
        'Area = πab. Eccentricity e = √(1 - b² / a²); centre to focus c = √(a² - b²) = ae; latus rectum 2b² / a; flattening (a - b) / a.',
        'Perimeter: Ramanujan\'s second approximation π(a + b)(1 + 3λ² / (10 + √(4 - 3λ²))), λ = (a - b) / (a + b), and the exact 4a E(e), with the complete elliptic integral E worked out by the arithmetic geometric mean.',
      ],
      limits: [
        'Ramanujan\'s formula is within a few parts per million for most shapes and drifts further only for very flat ellipses; the exact line shows the difference.',
        'Lengths up to 1,000,000 in the chosen unit; results are rounded for display.',
      ],
      examples: [
        { id: 'five-three', title: 'a = 5 cm, b = 3 cm', input: { unit: 'cm', a: 5, b: 3 } },
        { id: 'flat', title: 'A flat oval: a = 6 in, b = 2 in', input: { unit: 'in', a: 6, b: 2 } },
        { id: 'circle', title: 'a = b = 10 cm: a circle', input: { unit: 'cm', a: 10, b: 10 } },
      ],
      related: ['circle-calculator', 'area-calculator', 'perimeter-calculator'],
    },
    // ---- 14. Expected value ------------------------------------------------------------
    {
      ...common, id: 'MP114', slug: 'expected-value-calculator', fn: 'mplExpectedValue', sources: [HB_DISCRETE],
      name: 'Expected Value Calculator', line: 'Mean, variance and SD of outcomes and probabilities',
      title: 'Expected Value Calculator with Variance and SD | LIVDAR',
      description: 'Expected value, variance and standard deviation of a list of outcomes and their probabilities, typed as decimals, percentages or fractions, with a check they add up to 1.',
      h1: 'Expected value calculator',
      intro: 'List the outcomes and, in the same order, their probabilities as 0.25, 25% or 1/4. The tool checks that the probabilities add up to 1.',
      terms: { ok: 'Yes, they add up to 1', scaled: 'No: each was divided by their sum' },
      inputs: [
        f('outcomes', 'text', { label: 'Outcomes (values, separated by commas or spaces)', default: '1, 2, 3, 4, 5, 6', maxLength: 4000, hint: 'Winnings, scores or any amounts; a loss is negative' }),
        f('probs', 'text', { label: 'Probabilities (one per outcome, in the same order)', default: '1/6, 1/6, 1/6, 1/6, 1/6, 1/6', maxLength: 4000, hint: 'Decimals, percentages or fractions: 0.5, 50% or 1/2' }),
      ],
      output: {
        headline: qy('ev', 'Expected value E(X)'),
        stats: [
          qy('variance', 'Variance'), qy('sd', 'Standard deviation'), qy('ex2', 'E(X²)'), qy('sumP', 'Sum of the probabilities'),
          { path: 'check', format: 'term', label: 'Do they add up to 1?' }, { path: 'count', format: 'int', label: 'Outcomes' },
        ],
        table: { path: 'rows', columns: [{ path: 'x', label: 'Outcome x', format: 'qty' }, { path: 'p', label: 'Probability p', format: 'qty' }, { path: 'xp', label: 'x x p', format: 'qty' }, { path: 'dev', label: '(x - E)² x p', format: 'qty' }] },
      },
      answer: 'Multiply each outcome by its probability and add them: E(X) = Σ x p. A fair die gives (1 + 2 + 3 + 4 + 5 + 6) / 6 = 3.5, with variance 35 / 12 = 2.9167 and standard deviation 1.7078. A ticket that costs 2 and pays 100 with probability 0.01 has outcomes -2 and 98: E = -2 x 0.99 + 98 x 0.01 = -1, so it loses 1 on average.',
      method: [
        'E(X) = Σ x p; variance = Σ (x - E(X))² p = E(X²) - E(X)²; standard deviation = √variance.',
        'The probabilities are added exactly as fractions. If they do not add up to 1, each one is divided by their sum and the page says so.',
      ],
      limits: [
        'A discrete list of up to 200 outcomes that exclude each other and cover every case.',
        'An expected value is a long run average: a single play can land far from it, as the standard deviation shows.',
      ],
      examples: [
        { id: 'die', title: 'A fair die', input: { outcomes: '1, 2, 3, 4, 5, 6', probs: '1/6, 1/6, 1/6, 1/6, 1/6, 1/6' } },
        { id: 'raffle', title: 'A ticket: lose 2 or win 98 with 1% chance', input: { outcomes: '-2, 98', probs: '0.99, 0.01' } },
        { id: 'percent', title: 'Prizes 0, 10 and 50 at 70%, 25% and 5%', input: { outcomes: '0, 10, 50', probs: '70%, 25%, 5%' } },
      ],
      related: ['probability-calculator', 'standard-deviation-calculator', 'average-calculator'],
    },
    // ---- 15. Vectors --------------------------------------------------------------------
    {
      ...common, id: 'MP115', slug: 'vector-calculator', fn: 'mplVector',
      name: 'Vector Calculator', line: 'Magnitude, dot and cross product, angle',
      title: 'Vector Calculator: Dot Product, Cross Product, Angle | LIVDAR',
      description: 'Magnitude, dot product, cross product, angle between two vectors, unit vectors, projection, sum and difference of two 2D or 3D vectors, with the working.',
      h1: 'Vector calculator',
      intro: 'Pick 2D or 3D, then enter the components of vectors A and B. Every result is shown at once.',
      terms: {
        general: 'Neither parallel nor perpendicular', perpendicular: 'Perpendicular (A · B = 0)', parallel: 'Parallel, same direction',
        opposite: 'Parallel, opposite directions', zero: 'One vector is zero',
      },
      inputs: [
        f('dim', 'select', { label: 'Dimensions', default: '3', options: opts([['2', '2D (x, y)'], ['3', '3D (x, y, z)']]) }),
        f('ax', 'number', { label: 'A: x', default: 1, min: -MPL_VEC_MAX, max: MPL_VEC_MAX }),
        f('ay', 'number', { label: 'A: y', default: 2, min: -MPL_VEC_MAX, max: MPL_VEC_MAX }),
        f('az', 'number', { label: 'A: z', default: 3, min: -MPL_VEC_MAX, max: MPL_VEC_MAX, showWhen: { field: 'dim', in: ['3'] } }),
        f('bx', 'number', { label: 'B: x', default: 4, min: -MPL_VEC_MAX, max: MPL_VEC_MAX }),
        f('by', 'number', { label: 'B: y', default: 5, min: -MPL_VEC_MAX, max: MPL_VEC_MAX }),
        f('bz', 'number', { label: 'B: z', default: 6, min: -MPL_VEC_MAX, max: MPL_VEC_MAX, showWhen: { field: 'dim', in: ['3'] } }),
      ],
      output: {
        headline: qy('dot', 'Dot product A · B'),
        stats: [
          qy('magA', 'Magnitude |A|'), qy('magB', 'Magnitude |B|'), qy('angle', 'Angle between A and B'), qy('angleRad', 'Angle in radians'), qy('cos', 'Cosine of the angle'),
          tx('cross', 'Cross product A x B'), qy('crossMag', '|A x B| (area of the parallelogram)'), qy('triangle', 'Area of the triangle A, B'),
          tx('sum', 'A + B'), tx('diff', 'A - B'), tx('unitA', 'Unit vector of A'), tx('unitB', 'Unit vector of B'),
          qy('projection', 'Scalar projection of A on B'), tx('projVector', 'Vector projection of A on B'), { path: 'relation', format: 'term', label: 'A and B are' },
        ],
      },
      answer: 'For A = (1, 2, 3) and B = (4, 5, 6): A · B = 4 + 10 + 18 = 32, |A| = √14 = 3.741657 and |B| = √77 = 8.774964, so the angle is arccos(32 / √1078) = 12.93°. The cross product is (2 x 6 - 3 x 5, 3 x 4 - 1 x 6, 1 x 5 - 2 x 4) = (-3, 6, -3), with length √54 = 7.348469, the area of the parallelogram A and B span.',
      method: [
        '|A| = √(x² + y² + z²); A · B = x₁x₂ + y₁y₂ + z₁z₂; the unit vector is A / |A|.',
        'A x B = (y₁z₂ - z₁y₂, z₁x₂ - x₁z₂, x₁y₂ - y₁x₂); in 2D only its z part is not zero. Angle θ = arccos(A · B / (|A||B|)), worked out as atan2(|A x B|, A · B) for accuracy.',
        'Scalar projection of A on B = A · B / |B|; vector projection = (A · B / |B|²) B.',
      ],
      limits: [
        'Two vectors of 2 or 3 components, each between -1,000,000,000 and 1,000,000,000. The angle is undefined when a vector is zero.',
        'Components in the results are rounded to 6 decimal places.',
      ],
      examples: [
        { id: 'three-d', title: 'A = (1, 2, 3), B = (4, 5, 6)', input: { dim: '3', ax: 1, ay: 2, az: 3, bx: 4, by: 5, bz: 6 } },
        { id: 'two-d', title: 'A = (3, 4), B = (4, -3): perpendicular', input: { dim: '2', ax: 3, ay: 4, bx: 4, by: -3 } },
        { id: 'axes', title: 'A = (2, 0, 0), B = (0, 3, 0)', input: { dim: '3', ax: 2, ay: 0, az: 0, bx: 0, by: 3, bz: 0 } },
      ],
      related: ['distance-between-points-calculator', 'matrix-calculator', 'trig-calculator', 'slope-calculator'],
    },
  ];
}

export const ART = {
  'factorial-calculator': ['Factorials', 'a row of clay blocks numbered from 1 to 5 stacked into a tall tower that grows quickly, a small exclamation mark sign'],
  'day-of-the-week-calculator': ['The weekday of a date', 'a clay desk calendar with one day circled, seven small coloured pegs in a row for the days of the week'],
  'percent-difference-calculator': ['Comparing two values', 'two clay measuring cylinders filled to different levels with a small arrow and a percent sign between them'],
  'exponential-growth-calculator': ['Exponential growth', 'a clay curve rising faster and faster over a grid, small seedlings growing into a dense bush along it'],
  'pyramid-calculator': ['Pyramids', 'a square clay pyramid with one face coloured, a ruler standing beside it to show the height'],
  'surface-area-calculator': ['Surface area of solids', 'a clay sphere, cube, cylinder and cone in a row, one of them partly wrapped in patterned paper'],
  'angle-converter': ['Measuring angles', 'a clay protractor with an angle marked by two arms, a small circle divided into slices'],
  'circle-sector-calculator': ['A slice of a circle', 'a round clay pie with one slice pulled out, the curved crust edge highlighted'],
  'arithmetic-sequence-calculator': ['Number patterns', 'a staircase of clay blocks where each step is the same height taller, small numbered flags on the steps'],
  'p-value-calculator': ['Testing a result', 'a clay bell curve with one tail coloured, a small flag standing at the cut off point'],
  'percentile-calculator': ['Where a value ranks', 'a row of clay figures lined up by height with one figure highlighted, a small ruler beside them'],
  'quartile-calculator': ['Splitting data into four', 'a clay box plot with a box, a middle line and two whiskers, small dots beyond one whisker'],
  'ellipse-calculator': ['Ellipses', 'an oval clay running track with two small pins inside it marking the foci, a string looped around them'],
  'expected-value-calculator': ['Average outcome of a game', 'a clay die and a small spinner with coloured sections next to a stack of coins'],
  'vector-calculator': ['Vectors in space', 'two clay arrows starting from the same corner of a small cube frame, an arc between them'],
};
