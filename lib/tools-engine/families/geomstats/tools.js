// Family geomstats: tool definitions (owned by its builder).
// Statistics of a list of numbers (mean, median, mode, standard deviation,
// averages, z-scores) and geometry (slope, midpoint, triangles, circles,
// spheres, cylinders, cones, trapezoids, parallelograms), with the formulas and
// the working shown. HOLD until the owner approves them. No research figures
// here (this repository is public).

import { schemaField as f } from '../../core.js';
import { GS_COORD_MAX, GS_LEN_MAX, GS_VALUE_MAX, GS_PCT_MIN, GS_PCT_MAX } from './engines.js';

const NIST = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };
const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const common = {
  status: 'HOLD', researchDecision: 'RECONCILIATION_2026_12_19_VALIDATED', riskClass: 'low', batch: 24,
  engineId: 'EVERYDAY', family: 'geomstats', category: 'everyday',
};
const STATS = { ...common, sourceIds: [], sources: [] };
const SHAPE = { ...common, sourceIds: ['nistUnits'], sources: [NIST] };

const UNITS = opts([['mm', 'millimetres (mm)'], ['cm', 'centimetres (cm)'], ['m', 'metres (m)'], ['in', 'inches (in)'], ['ft', 'feet (ft)']]);
const unitField = (presets) => f('unit', 'select', { label: 'Unit of length', default: 'cm', options: UNITS, presets });
const len = (name, label, def, o = {}) => f(name, 'number', { label, default: def, exclusiveMin: 0, max: GS_LEN_MAX, ...o });
const coordField = (name, label, def) => f(name, 'number', { label, default: def, min: -GS_COORD_MAX, max: GS_COORD_MAX });
const numbersField = (def) => f('numbers', 'text', {
  label: 'Numbers, separated by commas or spaces (with decimal commas, put semicolons between numbers)',
  default: def, maxLength: 4000,
});
const MEASURE = f('measure', 'select', { label: 'I know the', default: 'r', options: opts([['r', 'Radius'], ['d', 'Diameter']]) });
const working = { path: 'rows', columns: [{ path: 'what', label: 'Step', format: 'term' }, { path: 'working', label: 'Working', format: 'text' }, { path: 'value', label: 'Result', format: 'qty' }] };

export function TOOLS() {
  return [
    {
      ...STATS, id: 'GS001', slug: 'mean-median-mode-calculator', fn: 'gsMeanMedianMode',
      name: 'Mean, Median and Mode Calculator', line: 'Mean, median, mode and range of a list',
      title: 'Mean, Median, Mode and Range Calculator | LIVDAR',
      description: 'Paste a list of numbers to get the mean, median, mode or modes, range, minimum, maximum, count and sum, with the sorted list and a frequency table.',
      h1: 'Mean, median, mode and range calculator',
      intro: 'Type or paste up to 500 numbers. Commas, spaces and new lines all separate values; if your numbers use a decimal comma, separate them with semicolons instead (1,5; 2,25).',
      terms: { none: 'No mode', single: 'One mode', multi: 'Several modes', yes: 'Yes', no: 'No' },
      inputs: [numbersField('3, 7, 7, 2, 9, 4, 7, 10')],
      output: {
        headline: { path: 'mean', format: 'qty', label: 'Mean (average)' },
        stats: [
          { path: 'median', format: 'qty', label: 'Median' }, { path: 'mode', format: 'text', label: 'Mode' },
          { path: 'modeKind', format: 'term', label: 'Modes found' }, { path: 'modeCount', format: 'int', label: 'Times the mode appears' },
          { path: 'range', format: 'qty', label: 'Range' }, { path: 'min', format: 'qty', label: 'Smallest' }, { path: 'max', format: 'qty', label: 'Largest' },
          { path: 'count', format: 'int', label: 'How many numbers' }, { path: 'sum', format: 'qty', label: 'Sum' },
          { path: 'sorted', format: 'text', label: 'Sorted list' },
        ],
        table: { path: 'rows', columns: [{ path: 'value', label: 'Value', format: 'qty' }, { path: 'count', label: 'Times', format: 'int' }, { path: 'share', label: 'Share of the list', format: 'pct' }, { path: 'isMode', label: 'Mode', format: 'term' }] },
      },
      answer: 'The mean is the sum divided by the count, the median is the middle of the sorted list and the mode is the value that appears most often. For 3, 7, 7, 2, 9, 4, 7, 10 the sum is 49 and the count 8, so the mean is 6.125; sorted, the two middle values are 7 and 7, so the median is 7; 7 appears three times, so the mode is 7; the range is 10 - 2 = 8.',
      method: [
        'Mean = sum of the values / number of values.',
        'Median: sort the values; with an odd count it is the middle value, with an even count the average of the two middle values.',
        'Mode: the value or values that appear most often. When every value appears once there is no mode; when several values tie for the highest count, each is a mode.',
        'Range = largest value - smallest value.',
      ],
      limits: [
        'Up to 500 numbers. The mean is pulled by a few extreme values and the median is not, so compare the two for skewed data such as incomes or prices.',
        'The tool describes the numbers you enter; it does not estimate anything about a larger group they were taken from.',
      ],
      examples: [
        { id: 'one-mode', title: 'Eight numbers with one mode', input: { numbers: '3, 7, 7, 2, 9, 4, 7, 10' } },
        { id: 'no-mode', title: 'Five different numbers (no mode)', input: { numbers: '12, 15, 11, 18, 20' } },
        { id: 'decimal-comma', title: 'Decimal commas with semicolons, two modes', input: { numbers: '1; 2,5; 2,5; 4; 4; 6' } },
      ],
      cta: 'work', cta2: 'areas', related: ['standard-deviation-calculator', 'average-calculator', 'percentage-calculator', 'grade-calculator', 'sum-calculator'],
    },
    {
      ...STATS, id: 'GS002', slug: 'standard-deviation-calculator', fn: 'gsStandardDeviation',
      name: 'Standard Deviation Calculator', line: 'Sample and population SD and variance',
      title: 'Standard Deviation and Variance Calculator | LIVDAR',
      description: 'Sample and population standard deviation and variance of a list of numbers, with the mean, the standard error and a table of every deviation and its square.',
      h1: 'Standard deviation calculator',
      intro: 'Paste your numbers and choose sample (the numbers are part of a larger group) or population (they are the whole group). Both results are always shown.',
      terms: {},
      inputs: [
        numbersField('2, 4, 4, 4, 5, 5, 7, 9'),
        f('kind', 'select', { label: 'Headline result', default: 'sample', options: opts([['sample', 'Sample (divide by n - 1)'], ['population', 'Population (divide by n)']]) }),
      ],
      output: {
        headline: { path: 'sd', format: 'qty', label: 'Standard deviation' },
        stats: [
          { path: 'sampleSd', format: 'qty', label: 'Sample standard deviation (s)' }, { path: 'popSd', format: 'qty', label: 'Population standard deviation (σ)' },
          { path: 'sampleVar', format: 'qty', label: 'Sample variance (s²)' }, { path: 'popVar', format: 'qty', label: 'Population variance (σ²)' },
          { path: 'mean', format: 'qty', label: 'Mean' }, { path: 'count', format: 'int', label: 'How many numbers (n)' },
          { path: 'ss', format: 'qty', label: 'Sum of squared deviations' }, { path: 'se', format: 'qty', label: 'Standard error of the mean' },
          { path: 'cv', format: 'pct', label: 'Coefficient of variation' },
        ],
        table: { path: 'rows', columns: [{ path: 'i', label: '#', format: 'int' }, { path: 'x', label: 'Value', format: 'qty' }, { path: 'dev', label: 'Value - mean', format: 'qty' }, { path: 'sq', label: 'Squared', format: 'qty' }] },
      },
      answer: 'For 2, 4, 4, 4, 5, 5, 7, 9 the mean is 5 and the squared deviations add up to 32. The population variance is 32 / 8 = 4, so the population standard deviation is 2; the sample variance is 32 / 7 = 4.5714, so the sample standard deviation is √4.5714 = 2.1381. Use the sample formula when the numbers are a sample of a larger group.',
      method: [
        'Mean = sum / n. Deviation of each value = value - mean; square each one and add them up (SS).',
        'Population variance σ² = SS / n; sample variance s² = SS / (n - 1). The standard deviation is the square root of the variance.',
        'Standard error of the mean = s / √n. Coefficient of variation = standard deviation / |mean| x 100, shown when the mean is not zero.',
      ],
      limits: [
        'Needs at least two numbers and accepts up to 500. The standard deviation describes spread around the mean; for very skewed data the range or the quartiles can describe it better.',
        'Choosing sample or population is a question about your data, not the arithmetic: measurements from part of a group are a sample.',
      ],
      examples: [
        { id: 'textbook', title: 'Eight values, sample', input: { numbers: '2, 4, 4, 4, 5, 5, 7, 9', kind: 'sample' } },
        { id: 'class-scores', title: 'Scores of a whole class of eight (population)', input: { numbers: '72, 85, 90, 66, 78, 88, 95, 70', kind: 'population' } },
        { id: 'decimals', title: 'Five measurements with decimals', input: { numbers: '9.8, 10.1, 10.0, 9.9, 10.2', kind: 'sample' } },
      ],
      cta: 'work', cta2: 'areas', related: ['mean-median-mode-calculator', 'z-score-calculator', 'average-calculator'],
    },
    {
      ...STATS, id: 'GS003', slug: 'z-score-calculator', fn: 'gsZScore',
      name: 'Z-Score Calculator', line: 'z-score, percentile and p-value',
      title: 'Z-Score Calculator with Percentile and P-Value | LIVDAR',
      description: 'Turn a value into a z-score and its percentile under the normal curve, with one and two tailed p-values, or find the value at any percentile.',
      h1: 'Z-score and percentile calculator',
      intro: 'Enter the mean and the standard deviation, then either a value (to get its z-score and percentile) or a percentile (to get the value at that point).',
      // The chart's caption and series for an area other than the share below z.
      terms: {
        chartAbove: 'Normal curve with the share above z shaded', onAbove: 'Curve above z, shaded', offAbove: 'Curve below z',
        chartWithin: 'Normal curve with the share within ±z of the mean shaded', onWithin: 'Curve within ±z, shaded', offWithin: 'Tails beyond ±z',
        chartBeyond: 'Normal curve with both tails beyond ±z shaded', onBeyond: 'Tails beyond ±z, shaded', offBeyond: 'Curve within ±z',
      },
      inputs: [
        f('mode', 'select', { label: 'I want', default: 'value', options: opts([['value', 'The z-score and percentile of a value'], ['percentile', 'The value at a percentile']]) }),
        f('x', 'number', { label: 'Value (x)', default: 130, min: -GS_VALUE_MAX, max: GS_VALUE_MAX }),
        f('mean', 'number', { label: 'Mean (μ)', default: 100, min: -GS_VALUE_MAX, max: GS_VALUE_MAX }),
        f('sd', 'number', { label: 'Standard deviation (σ)', default: 15, exclusiveMin: 0, max: GS_VALUE_MAX }),
        f('pct', 'number', { label: 'Percentile (for the value at a percentile)', default: 90, min: GS_PCT_MIN, max: GS_PCT_MAX, suffix: '%' }),
        f('shade', 'select', { label: 'Area shaded on the chart', default: 'below', advanced: true, options: opts([['below', 'Below z (the percentile)'], ['above', 'Above z (the share above)'], ['within', 'Within ±z of the mean'], ['beyond', 'Beyond ±z (both tails)']]) }),
      ],
      output: {
        headline: { path: 'z', format: 'qty', label: 'z-score' },
        stats: [
          { path: 'below', format: 'pct', label: 'Percentile (share below)' }, { path: 'above', format: 'pct', label: 'Share above' },
          { path: 'between', format: 'pct', label: 'Share within ±z of the mean' }, { path: 'value', format: 'qty', label: 'Value' },
          { path: 'pOne', format: 'qty', label: 'One-tailed p-value' }, { path: 'pTwo', format: 'qty', label: 'Two-tailed p-value' },
        ],
        table: { path: 'rows', columns: [{ path: 'pct', label: 'Percentile', format: 'pct' }, { path: 'z', label: 'z', format: 'qty' }, { path: 'value', label: 'Value', format: 'qty' }] },
        chart: { label: 'Normal curve with the share below z shaded', labelPath: 'chartName', labelFormat: 'term', path: 'curve', kind: 'area', x: { path: 't', label: 'z', format: 'num2' }, series: [{ path: 'below', label: 'Curve below z, shaded', labelPath: 'onName', labelFormat: 'term', format: 'num3' }, { path: 'above', label: 'Curve above z', labelPath: 'offName', labelFormat: 'term', format: 'num3' }], marks: [{ path: 'z', label: 'z-score', format: 'num2' }] },
      },
      answer: 'z = (x - mean) / standard deviation. A score of 130 on a test scored with mean 100 and standard deviation 15 has z = (130 - 100) / 15 = 2, and 97.72% of a normal distribution lies below z = 2, so it sits at about the 98th percentile. At z = 1.96, 97.5% lies below and 2.5% above; the 90th percentile is at z = 1.2816.',
      method: [
        'z = (x - μ) / σ. The value at z is x = μ + z x σ.',
        'Share below z: Φ(z) = (1 + erf(z / √2)) / 2. erf is worked out from its series and, far in the tails, from the continued fraction of erfc, to about 15 significant digits.',
        'Value at a percentile: the z with Φ(z) equal to that share, found by bisection.',
        'One-tailed p = the smaller of Φ(z) and 1 - Φ(z); two-tailed p = twice that.',
        'The chart draws the standard normal curve φ(z) = e^(-z²/2) / √(2π) from -4 to 4 (wider for a z beyond ±3.5, up to ±10) with the area below z shaded: that area is the percentile, the rest is the share above. Area shaded on the chart picks another area instead: above z (the share above), within ±z of the mean (the share within) or beyond ±z, both tails (the two-tailed p-value).',
      ],
      limits: [
        'The percentiles assume the values follow a normal distribution. Real data with a skew or heavy tails can sit at quite different percentiles.',
        'A p-value on its own does not decide a test: the sample size, the test chosen and the question matter too.',
      ],
      examples: [
        { id: 'z-of-130', title: '130 with mean 100 and SD 15', input: { mode: 'value', x: 130, mean: 100, sd: 15 } },
        { id: 'below-mean', title: '85 with mean 100 and SD 15', input: { mode: 'value', x: 85, mean: 100, sd: 15 } },
        { id: 'top-10', title: 'Value at the 90th percentile, mean 500 and SD 100', input: { mode: 'percentile', mean: 500, sd: 100, pct: 90 } },
      ],
      cta: 'work', cta2: 'areas', related: ['standard-deviation-calculator', 'mean-median-mode-calculator', 'percentage-calculator'],
    },
    {
      ...STATS, id: 'GS004', slug: 'average-calculator', fn: 'gsAverages',
      name: 'Average Calculator', line: 'Arithmetic, weighted, geometric and harmonic',
      title: 'Average Calculator: Weighted, Geometric, Harmonic | LIVDAR',
      description: 'Arithmetic mean of a list of numbers, plus the weighted average with your weights, the geometric mean, the harmonic mean and the quadratic mean (RMS).',
      h1: 'Average calculator',
      intro: 'Paste your numbers. For a weighted average, add one weight per number in the same order (credits, quantities or percentages all work).',
      terms: {},
      inputs: [
        numbersField('2, 4, 8'),
        f('weights', 'text', { label: 'Weights (optional, one per number, in the same order)', required: false, maxLength: 4000 }),
      ],
      output: {
        headline: { path: 'mean', format: 'qty', label: 'Arithmetic mean' },
        stats: [
          { path: 'weighted', format: 'qty', label: 'Weighted average' }, { path: 'geometric', format: 'qty', label: 'Geometric mean' },
          { path: 'harmonic', format: 'qty', label: 'Harmonic mean' }, { path: 'quadratic', format: 'qty', label: 'Quadratic mean (RMS)' },
          { path: 'count', format: 'int', label: 'How many numbers' }, { path: 'sum', format: 'qty', label: 'Sum' }, { path: 'weightSum', format: 'qty', label: 'Sum of the weights' },
        ],
        table: { path: 'rows', columns: [{ path: 'i', label: '#', format: 'int' }, { path: 'x', label: 'Value', format: 'qty' }, { path: 'w', label: 'Weight', format: 'qty' }, { path: 'xw', label: 'Value x weight', format: 'qty' }, { path: 'inv', label: '1 / value', format: 'qty' }] },
      },
      answer: 'For 2, 4 and 8 the arithmetic mean is 14 / 3 = 4.6667, the geometric mean is the cube root of 2 x 4 x 8 = 64, which is 4, and the harmonic mean is 3 / (1/2 + 1/4 + 1/8) = 3.4286. With weights 1, 2 and 1 the weighted average is (2 + 8 + 8) / 4 = 4.5.',
      method: [
        'Arithmetic mean = sum / n. Weighted average = Σ(value x weight) / Σ weights.',
        'Geometric mean = the n-th root of the product of the values (worked out as e to the mean of the logarithms); it suits growth factors such as 1.05 for +5%.',
        'Harmonic mean = n / Σ(1 / value); it suits rates such as speeds over equal distances. Quadratic mean = √(Σ value² / n).',
        'For positive numbers: harmonic ≤ geometric ≤ arithmetic ≤ quadratic, equal only when all the values are equal.',
      ],
      limits: [
        'The geometric and harmonic means are shown only when every value is above zero. Weights must be zero or more, with at least one above zero.',
        'Which average fits depends on what the numbers measure; the tool shows them side by side but does not choose for you.',
      ],
      examples: [
        { id: 'three-numbers', title: '2, 4 and 8', input: { numbers: '2, 4, 8' } },
        { id: 'weighted', title: '2, 4 and 8 weighted 1, 2 and 1', input: { numbers: '2, 4, 8', weights: '1, 2, 1' } },
        { id: 'growth', title: 'Average growth factor over three years', input: { numbers: '1.05, 1.10, 0.97' } },
      ],
      cta: 'work', cta2: 'areas', related: ['mean-median-mode-calculator', 'grade-calculator', 'percentage-calculator'],
    },
    {
      ...STATS, id: 'GS005', slug: 'slope-calculator', fn: 'gsSlope',
      name: 'Slope Calculator', line: 'Slope, line equation and angle from two points',
      title: 'Slope Calculator: Slope and Line Equation | LIVDAR',
      description: 'Slope of the line through two points, as a decimal and a fraction, with the equation y = mx + b, the angle, the grade, the distance and the midpoint.',
      h1: 'Slope calculator from two points',
      intro: 'Enter two points (x1, y1) and (x2, y2). The working table shows each step, from the rise and the run to the intercept.',
      terms: { vertical: 'Undefined (vertical line)', rise: 'Rise y2 - y1', run: 'Run x2 - x1', slope: 'Slope m = rise / run', intercept: 'Intercept b = y1 - m x x1', distance: 'Distance' },
      inputs: [coordField('x1', 'Point 1: x1', 1), coordField('y1', 'Point 1: y1', 2), coordField('x2', 'Point 2: x2', 4), coordField('y2', 'Point 2: y2', 4)],
      output: {
        headline: { path: 'slope', format: 'term', label: 'Slope (m)' },
        stats: [
          { path: 'fraction', format: 'text', label: 'Slope as a fraction' }, { path: 'equation', format: 'text', label: 'Line equation' },
          { path: 'intercept', format: 'qty', label: 'y-intercept (b)' }, { path: 'angle', format: 'qty', label: 'Angle to the x axis' },
          { path: 'grade', format: 'pct', label: 'Grade (rise / run)' }, { path: 'distance', format: 'qty', label: 'Distance between the points' },
          { path: 'midpoint', format: 'text', label: 'Midpoint' },
        ],
        chart: { label: 'The two points and the line through them', path: 'points', kind: 'scatter', x: { path: 'x', label: 'x', format: 'num2' }, series: [{ path: 'pt', label: 'Points', format: 'num2' }, { path: 'cut', label: 'y-intercept', format: 'num2' }], fit: { path: 'fitLine', label: 'Line through the points' } },
        table: working,
      },
      answer: 'Slope m = (y2 - y1) / (x2 - x1). Through (1, 2) and (4, 4) the rise is 2 and the run is 3, so m = 2/3 = 0.6667; the line is y = 0.6667x + 1.3333, it climbs at 33.69° to the x axis, the grade is 66.67% and the points are 3.6056 apart.',
      method: [
        'm = (y2 - y1) / (x2 - x1); b = y1 - m x x1; the line is y = mx + b.',
        'Angle = arctan(m), in degrees; grade = m x 100%.',
        'Distance = √((x2 - x1)² + (y2 - y1)²); midpoint = ((x1 + x2) / 2, (y1 + y2) / 2).',
        'When x1 = x2 the line is vertical: the slope is undefined and the equation is x = x1.',
        'The chart draws the two points and the line through them, with the y-intercept (0, b) when x = 0 is within twice the run of the points.',
      ],
      limits: [
        'The two points must differ. Decimals are rounded for display; the fraction is shown when both differences are whole numbers.',
        'For a road or a roof, the grade or the pitch is the same slope written as a percentage or as rise per run.',
      ],
      examples: [
        { id: 'positive', title: 'Through (1, 2) and (4, 4)', input: { x1: 1, y1: 2, x2: 4, y2: 4 } },
        { id: 'negative', title: 'Through (-2, 5) and (3, -5)', input: { x1: -2, y1: 5, x2: 3, y2: -5 } },
        { id: 'vertical', title: 'A vertical line through (3, 1) and (3, 6)', input: { x1: 3, y1: 1, x2: 3, y2: 6 } },
      ],
      cta: 'move', cta2: 'areas', related: ['midpoint-calculator', 'right-triangle-calculator', 'percentage-calculator'],
    },
    {
      ...STATS, id: 'GS006', slug: 'midpoint-calculator', fn: 'gsMidpoint',
      name: 'Midpoint Calculator', line: 'Midpoint or missing endpoint, 2D and 3D',
      title: 'Midpoint Calculator: 2D, 3D and Missing Endpoint | LIVDAR',
      description: 'Find the midpoint of two points in 2D or 3D, or the missing endpoint from one endpoint and the midpoint, with the length of the segment and the working.',
      h1: 'Midpoint calculator',
      intro: 'Choose what you want. For a midpoint, enter the two endpoints A and B. For a missing endpoint, enter the known endpoint A and the midpoint M in the second row. The z fields are used in 3D only.',
      terms: {},
      inputs: [
        f('mode', 'select', { label: 'Find', default: 'midpoint', options: opts([['midpoint', 'The midpoint of A and B'], ['endpoint', 'The other endpoint from A and the midpoint']]) }),
        f('dims', 'select', { label: 'Dimensions', default: '2d', options: opts([['2d', '2D (x, y)'], ['3d', '3D (x, y, z)']]) }),
        coordField('x1', 'Point A: x', 2), coordField('y1', 'Point A: y', 3), coordField('z1', 'Point A: z (3D)', 0),
        coordField('x2', 'Point B or midpoint: x', 8), coordField('y2', 'Point B or midpoint: y', -1), coordField('z2', 'Point B or midpoint: z (3D)', 0),
      ],
      output: {
        headline: { path: 'point', format: 'text', label: 'Point found' },
        stats: [
          { path: 'x', format: 'qty', label: 'x' }, { path: 'y', format: 'qty', label: 'y' }, { path: 'z', format: 'qty', label: 'z' },
          { path: 'length', format: 'qty', label: 'Length of the segment' }, { path: 'half', format: 'qty', label: 'Half the length' },
        ],
        table: { path: 'rows', columns: [{ path: 'axis', label: 'Axis', format: 'text' }, { path: 'working', label: 'Working', format: 'text' }, { path: 'value', label: 'Result', format: 'qty' }] },
      },
      answer: 'The midpoint is the average of the coordinates: between (2, 3) and (8, -1) it is ((2 + 8) / 2, (3 + (-1)) / 2) = (5, 1), and the segment is 7.2111 long. To find a missing endpoint, double the midpoint and subtract the known end, B = 2M - A: from A (1, 2) and M (4, 6) the other end is (7, 10).',
      method: [
        'Midpoint M = ((x1 + x2) / 2, (y1 + y2) / 2), and in 3D also (z1 + z2) / 2.',
        'Missing endpoint B = (2 x Mx - x1, 2 x My - y1), and in 3D 2 x Mz - z1.',
        'Length of the segment = √((x2 - x1)² + (y2 - y1)² + (z2 - z1)²).',
      ],
      limits: [
        'Coordinates on a flat plane or in space; for places on the Earth given as latitude and longitude, the halfway point is on a great circle and needs a different formula.',
        'Results are rounded to 4 decimals for display.',
      ],
      examples: [
        { id: 'midpoint-2d', title: 'Midpoint of (2, 3) and (8, -1)', input: { mode: 'midpoint', dims: '2d', x1: 2, y1: 3, x2: 8, y2: -1 } },
        { id: 'midpoint-3d', title: 'Midpoint of (1, 2, 3) and (5, 6, 7)', input: { mode: 'midpoint', dims: '3d', x1: 1, y1: 2, z1: 3, x2: 5, y2: 6, z2: 7 } },
        { id: 'endpoint', title: 'Other end from A (1, 2) and midpoint (4, 6)', input: { mode: 'endpoint', dims: '2d', x1: 1, y1: 2, x2: 4, y2: 6 } },
      ],
      cta: 'move', cta2: 'areas', related: ['slope-calculator', 'right-triangle-calculator', 'triangle-calculator'],
    },
    {
      ...SHAPE, id: 'GS007', slug: 'right-triangle-calculator', fn: 'gsRightTriangle',
      name: 'Right Triangle Calculator', line: 'Sides, angles, area and perimeter',
      title: 'Right Triangle Calculator: Sides and Angles | LIVDAR',
      description: 'Solve a right triangle from two sides or one side and an acute angle: the missing sides, both angles, the area, the perimeter and the height, with the working.',
      h1: 'Right triangle calculator',
      intro: 'Legs a and b meet at the right angle; c is the hypotenuse opposite it. Angle α is opposite leg a and next to leg b. Pick the two values you know.',
      terms: { a: 'Leg a', b: 'Leg b', c: 'Hypotenuse c', alpha: 'Angle α', beta: 'Angle β', area: 'Area', perimeter: 'Perimeter' },
      inputs: [
        f('given', 'select', { label: 'I know', default: 'ab', options: opts([['ab', 'Both legs a and b'], ['ac', 'Leg a and the hypotenuse c'], ['aA', 'Leg a and angle α (opposite a)'], ['bA', 'Leg b and angle α (next to b)'], ['cA', 'The hypotenuse c and angle α']]) }),
        unitField({ mm: { a: 30, b: 40, c: 50 }, cm: { a: 3, b: 4, c: 5 }, m: { a: 3, b: 4, c: 5 }, in: { a: 3, b: 4, c: 5 }, ft: { a: 3, b: 4, c: 5 } }),
        len('a', 'Leg a', 3, { crossCheck: true }),
        len('b', 'Leg b', 4),
        len('c', 'Hypotenuse c', 5, { crossCheck: true }),
        f('angle', 'number', { label: 'Angle α in degrees', default: 30, exclusiveMin: 0, max: 89.99, suffix: '°' }),
      ],
      output: {
        headline: { path: 'c', format: 'qty', label: 'Hypotenuse c' },
        stats: [
          { path: 'a', format: 'qty', label: 'Leg a' }, { path: 'b', format: 'qty', label: 'Leg b' },
          { path: 'alpha', format: 'qty', label: 'Angle α' }, { path: 'beta', format: 'qty', label: 'Angle β' },
          { path: 'area', format: 'qty', label: 'Area' }, { path: 'perimeter', format: 'qty', label: 'Perimeter' },
          { path: 'height', format: 'qty', label: 'Height to the hypotenuse' }, { path: 'inradius', format: 'qty', label: 'Inscribed circle radius' },
          { path: 'circumradius', format: 'qty', label: 'Circumscribed circle radius' },
        ],
        table: working,
        figure: { label: 'The solved right triangle', ratio: [4, 3], words: { toScale: 'Drawn to scale' } },
      },
      answer: 'With legs of 3 and 4 cm the hypotenuse is √(3² + 4²) = 5 cm (Pythagoras), the angles are 36.87° and 53.13°, the area is 3 x 4 / 2 = 6 cm² and the perimeter 12 cm. From the hypotenuse and one angle, a = c x sin α and b = c x cos α, so 10 cm at 30° gives legs of 5 and 8.6603 cm.',
      method: [
        'Pythagoras: c² = a² + b², so c = √(a² + b²) and b = √(c² - a²).',
        'sin α = a / c, cos α = b / c, tan α = a / b; β = 90° - α.',
        'Area = a x b / 2; perimeter = a + b + c; height to the hypotenuse = a x b / c; inscribed radius = (a + b - c) / 2; circumscribed radius = c / 2.',
      ],
      limits: [
        'The hypotenuse must be longer than the leg, and the angle must be between 0° and 90°. Results are rounded to 4 decimals.',
        'The unit only labels the results: enter every length in the same unit.',
      ],
      examples: [
        { id: 'legs-3-4', title: 'Legs of 3 and 4 cm', input: { given: 'ab', unit: 'cm', a: 3, b: 4 } },
        { id: 'hyp-angle', title: 'Hypotenuse 10 cm at 30°', input: { given: 'cA', unit: 'cm', c: 10, angle: 30 } },
        { id: 'ladder', title: 'A 5 m ladder reaching 4.8 m up a wall', input: { given: 'ac', unit: 'm', a: 4.8, c: 5 } },
      ],
      cta: 'move', cta2: 'areas', related: ['triangle-calculator', 'slope-calculator', 'square-footage-calculator'],
    },
    {
      ...SHAPE, id: 'GS008', slug: 'triangle-calculator', fn: 'gsTriangle',
      name: 'Triangle Calculator', line: 'Solve any triangle: SSS, SAS, ASA, AAS',
      title: 'Triangle Calculator: SSS, SAS, ASA and AAS | LIVDAR',
      description: 'Solve any triangle from three sides, two sides and the angle between them, or two angles and a side: every side and angle, the area by Heron and the perimeter.',
      h1: 'Triangle calculator (law of sines and cosines)',
      intro: 'Side a is opposite angle A, b opposite B and c opposite C. Pick what you know; each field says in which cases it is used. Impossible triangles are rejected.',
      terms: { a: 'Side a', b: 'Side b', c: 'Side c', A: 'Angle A', B: 'Angle B', C: 'Angle C', area: 'Area (Heron)', perimeter: 'Perimeter', equilateral: 'Equilateral', isosceles: 'Isosceles', scalene: 'Scalene', acute: 'Acute', right: 'Right', obtuse: 'Obtuse' },
      inputs: [
        f('given', 'select', { label: 'I know', default: 'sss', options: opts([['sss', 'Three sides (SSS)'], ['sas', 'Sides a and b and the angle C between them (SAS)'], ['asa', 'Angles A and B and the side c between them (ASA)'], ['aas', 'Angles A and B and side a (AAS)']]) }),
        unitField({ mm: { a: 50, b: 60, c: 70 }, cm: { a: 5, b: 6, c: 7 }, m: { a: 5, b: 6, c: 7 }, in: { a: 5, b: 6, c: 7 }, ft: { a: 5, b: 6, c: 7 } }),
        len('a', 'Side a (SSS, SAS, AAS)', 5, { crossCheck: true }),
        len('b', 'Side b (SSS, SAS)', 6, { crossCheck: true }),
        len('c', 'Side c (SSS, ASA)', 7, { crossCheck: true }),
        f('A', 'number', { label: 'Angle A in degrees (ASA, AAS)', default: 50, exclusiveMin: 0, max: 179.99, suffix: '°', crossCheck: true }),
        f('B', 'number', { label: 'Angle B in degrees (ASA, AAS)', default: 60, exclusiveMin: 0, max: 179.99, suffix: '°', crossCheck: true }),
        f('C', 'number', { label: 'Angle C in degrees (SAS)', default: 70, exclusiveMin: 0, max: 179.99, suffix: '°', crossCheck: true }),
      ],
      output: {
        headline: { path: 'area', format: 'qty', label: 'Area' },
        stats: [
          { path: 'a', format: 'qty', label: 'Side a' }, { path: 'b', format: 'qty', label: 'Side b' }, { path: 'c', format: 'qty', label: 'Side c' },
          { path: 'A', format: 'qty', label: 'Angle A' }, { path: 'B', format: 'qty', label: 'Angle B' }, { path: 'C', format: 'qty', label: 'Angle C' },
          { path: 'perimeter', format: 'qty', label: 'Perimeter' }, { path: 'bySide', format: 'term', label: 'Type by sides' }, { path: 'byAngle', format: 'term', label: 'Type by angles' },
          { path: 'ha', format: 'qty', label: 'Height to side a' }, { path: 'hb', format: 'qty', label: 'Height to side b' }, { path: 'hc', format: 'qty', label: 'Height to side c' },
          { path: 'inradius', format: 'qty', label: 'Inscribed circle radius' }, { path: 'circumradius', format: 'qty', label: 'Circumscribed circle radius' },
        ],
        table: working,
        figure: { label: 'The solved triangle', ratio: [4, 3], words: { toScale: 'Drawn to scale' } },
      },
      answer: 'For sides of 5, 6 and 7 cm the half perimeter is s = 9 and Heron\'s formula gives the area √(9 x 4 x 3 x 2) = 14.6969 cm². The law of cosines gives the angle opposite the 7 cm side, acos((5² + 6² - 7²) / (2 x 5 x 6)) = 78.46°, and the others are 44.42° and 57.12°. Three sides make a triangle only when the longest is shorter than the other two together.',
      method: [
        'Law of cosines: c² = a² + b² - 2ab cos C, and cos A = (b² + c² - a²) / (2bc).',
        'Law of sines: a / sin A = b / sin B = c / sin C. The angles add up to 180°.',
        'Heron: area = √(s(s - a)(s - b)(s - c)) with s = (a + b + c) / 2. Height to side a = 2 x area / a; inscribed radius = area / s; circumscribed radius = abc / (4 x area).',
      ],
      limits: [
        'Two sides and an angle that is not between them (SSA) can fit two triangles, one or none, so that case is not offered: use SAS or AAS instead.',
        'A side as long as the other two together, or two angles adding up to 180° or more, is rejected. Results are rounded to 4 decimals.',
      ],
      examples: [
        { id: 'sss', title: 'Sides 5, 6 and 7 cm', input: { given: 'sss', unit: 'cm', a: 5, b: 6, c: 7 } },
        { id: 'sas', title: 'Sides 8 and 11 m with 40° between them', input: { given: 'sas', unit: 'm', a: 8, b: 11, C: 40 } },
        { id: 'asa', title: 'Angles 60° and 60° with 10 in between them', input: { given: 'asa', unit: 'in', A: 60, B: 60, c: 10 } },
      ],
      cta: 'move', cta2: 'areas', related: ['right-triangle-calculator', 'square-footage-calculator', 'parallelogram-area-calculator'],
    },
    {
      ...SHAPE, id: 'GS009', slug: 'circle-calculator', fn: 'gsCircle',
      name: 'Circle Calculator', line: 'Radius, diameter, circumference and area',
      title: 'Circle Calculator: Area, Circumference, Radius | LIVDAR',
      description: 'Enter a circle\'s radius, diameter, circumference or area and get all the others, with the formulas, the working and the area in the other unit system.',
      h1: 'Circle calculator',
      intro: 'Choose which measurement you know and enter it. Lengths are in the unit you pick; an area is in that unit squared.',
      terms: { r: 'Radius r', d: 'Diameter d', C: 'Circumference C', A: 'Area A' },
      inputs: [
        f('known', 'select', { label: 'I know the', default: 'r', options: opts([['r', 'Radius'], ['d', 'Diameter'], ['C', 'Circumference'], ['A', 'Area']]) }),
        unitField({ mm: { value: 100 }, cm: { value: 10 }, m: { value: 1 }, in: { value: 4 }, ft: { value: 1 } }),
        f('value', 'number', { label: 'Value (a length, or an area in square units)', default: 10, exclusiveMin: 0, max: 1e9 }),
      ],
      output: {
        headline: { path: 'A', format: 'qty', label: 'Area' },
        stats: [
          { path: 'r', format: 'qty', label: 'Radius' }, { path: 'd', format: 'qty', label: 'Diameter' },
          { path: 'C', format: 'qty', label: 'Circumference' }, { path: 'areaOther', format: 'qty', label: 'Area in the other unit system' },
        ],
        table: working,
      },
      answer: 'A circle of radius 10 cm has a diameter of 20 cm, a circumference of 2 x π x 10 = 62.83 cm and an area of π x 10² = 314.16 cm², which is 48.69 in². From a circumference, r = C / (2π); from an area, r = √(A / π), so 50 m² is a circle of radius 3.9894 m.',
      method: [
        'd = 2r; C = 2πr = πd; A = πr².',
        'Back to the radius: r = d / 2, r = C / (2π), r = √(A / π).',
        '1 in = 2.54 cm exactly, so 1 in² = 6.4516 cm².',
      ],
      limits: [
        'An ideal circle. For a room or a garden bed that is only roughly round, measure the diameter in two directions and use the average.',
        'Results are rounded to 4 decimals for display.',
      ],
      examples: [
        { id: 'radius', title: 'Radius 10 cm', input: { known: 'r', unit: 'cm', value: 10 } },
        { id: 'circumference', title: 'Circumference 100 in', input: { known: 'C', unit: 'in', value: 100 } },
        { id: 'area', title: 'Area 50 m²', input: { known: 'A', unit: 'm', value: 50 } },
      ],
      cta: 'move', cta2: 'areas', related: ['sphere-volume-calculator', 'cylinder-volume-calculator', 'square-footage-calculator'],
    },
    {
      ...SHAPE, id: 'GS010', slug: 'sphere-volume-calculator', fn: 'gsSphere',
      name: 'Sphere Volume Calculator', line: 'Volume and surface area of a sphere',
      title: 'Sphere Volume and Surface Area Calculator | LIVDAR',
      description: 'Volume and surface area of a sphere from its radius or diameter, in cubic units, litres and US gallons, or the radius back from a volume or a surface area.',
      h1: 'Sphere volume calculator',
      intro: 'Choose which measurement you know. A volume is in the unit you pick cubed, a surface area in that unit squared.',
      terms: { r: 'Radius r', d: 'Diameter d', V: 'Volume V', S: 'Surface area S' },
      inputs: [
        f('known', 'select', { label: 'I know the', default: 'r', options: opts([['r', 'Radius'], ['d', 'Diameter'], ['V', 'Volume'], ['S', 'Surface area']]) }),
        unitField({ mm: { value: 100 }, cm: { value: 10 }, m: { value: 1 }, in: { value: 4 }, ft: { value: 1 } }),
        f('value', 'number', { label: 'Value (a length, a volume or an area in that unit)', default: 10, exclusiveMin: 0, max: 1e9 }),
      ],
      output: {
        headline: { path: 'V', format: 'qty', label: 'Volume' },
        stats: [
          { path: 'S', format: 'qty', label: 'Surface area' }, { path: 'litres', format: 'qty', label: 'Litres' }, { path: 'usGal', format: 'qty', label: 'US gallons' },
          { path: 'r', format: 'qty', label: 'Radius' }, { path: 'd', format: 'qty', label: 'Diameter' }, { path: 'circumference', format: 'qty', label: 'Circumference (great circle)' },
        ],
        table: working,
      },
      answer: 'V = 4/3 x π x r³ and the surface S = 4 x π x r². A sphere of radius 10 cm holds 4,188.79 cm³, which is 4.1888 litres or 1.1066 US gallons, and its surface is 1,256.64 cm². From a volume, r = ∛(3V / (4π)): 1,000 cm³ is a sphere of radius 6.2035 cm.',
      method: [
        'V = (4/3)πr³; S = 4πr²; d = 2r; great circle circumference = 2πr.',
        'Back to the radius: r = ∛(3V / (4π)) or r = √(S / (4π)).',
        '1 litre = 1,000 cm³; 1 US gallon = 3.785411784 litres; 1 in = 2.54 cm (exact definitions).',
      ],
      limits: [
        'An ideal solid sphere. For the capacity of a hollow ball or a spherical tank, enter the inside diameter; for a tank filled to a given depth, use the tank volume calculator.',
        'Results are rounded to 4 decimals for display.',
      ],
      examples: [
        { id: 'radius', title: 'Radius 10 cm', input: { known: 'r', unit: 'cm', value: 10 } },
        { id: 'ball', title: 'A ball 9.5 in across', input: { known: 'd', unit: 'in', value: 9.5 } },
        { id: 'from-volume', title: 'Radius of a 1,000 cm³ sphere', input: { known: 'V', unit: 'cm', value: 1000 } },
      ],
      cta: 'move', cta2: 'areas', related: ['circle-calculator', 'cylinder-volume-calculator', 'tank-volume-calculator', 'volume-converter'],
    },
    {
      ...SHAPE, id: 'GS011', slug: 'cylinder-volume-calculator', fn: 'gsCylinder',
      name: 'Cylinder Volume Calculator', line: 'Volume and surface area of a cylinder',
      title: 'Cylinder Volume and Surface Area Calculator | LIVDAR',
      description: 'Volume of a cylinder from its radius or diameter and height, in cubic units, litres and US gallons, with the lateral and total surface area and the working.',
      h1: 'Cylinder volume calculator',
      intro: 'Enter the radius or the diameter and the height, all in the same unit. For a tank lying on its side or only partly full, use the tank volume calculator.',
      terms: { r: 'Radius r', base: 'Area of one end', V: 'Volume V', lateral: 'Curved (lateral) surface', total: 'Total surface' },
      inputs: [
        unitField({ mm: { size: 100, height: 300 }, cm: { size: 10, height: 30 }, m: { size: 0.5, height: 2 }, in: { size: 4, height: 12 }, ft: { size: 1, height: 4 } }),
        MEASURE,
        len('size', 'Radius or diameter', 10),
        len('height', 'Height', 30),
      ],
      output: {
        headline: { path: 'V', format: 'qty', label: 'Volume' },
        stats: [
          { path: 'litres', format: 'qty', label: 'Litres' }, { path: 'usGal', format: 'qty', label: 'US gallons' },
          { path: 'lateral', format: 'qty', label: 'Curved (lateral) surface' }, { path: 'total', format: 'qty', label: 'Total surface' },
          { path: 'base', format: 'qty', label: 'Area of one end' }, { path: 'd', format: 'qty', label: 'Diameter' },
        ],
        table: working,
      },
      answer: 'V = π x r² x h. A cylinder of radius 10 cm and height 30 cm holds π x 10² x 30 = 9,424.78 cm³, which is 9.4248 litres or 2.4898 US gallons. Its curved side is 2 x π x 10 x 30 = 1,884.96 cm² and with both ends the total surface is 2,513.27 cm².',
      method: [
        'V = πr²h; area of one end = πr²; curved surface = 2πrh; total surface = 2πrh + 2πr².',
        'r = d / 2 when you enter the diameter.',
        '1 litre = 1,000 cm³ = 0.001 m³; 1 US gallon = 3.785411784 litres; 1 in = 2.54 cm (exact definitions).',
      ],
      limits: [
        'A right circular cylinder with flat ends. For the capacity of a container, use the inside dimensions; wall thickness, domed ends and fittings are not included.',
        'Results are rounded to 4 decimals for display.',
      ],
      examples: [
        { id: 'radius-cm', title: 'Radius 10 cm, height 30 cm', input: { unit: 'cm', measure: 'r', size: 10, height: 30 } },
        { id: 'pipe-ft', title: 'Diameter 1 ft, 10 ft long', input: { unit: 'ft', measure: 'd', size: 1, height: 10 } },
        { id: 'can-mm', title: 'A can 66 mm across and 115 mm high', input: { unit: 'mm', measure: 'd', size: 66, height: 115 } },
      ],
      cta: 'move', cta2: 'areas', related: ['tank-volume-calculator', 'cone-volume-calculator', 'sphere-volume-calculator', 'concrete-calculator'],
    },
    {
      ...SHAPE, id: 'GS012', slug: 'cone-volume-calculator', fn: 'gsCone',
      name: 'Cone Volume Calculator', line: 'Volume, slant height and surface of a cone',
      title: 'Cone Volume, Slant Height and Surface Calculator | LIVDAR',
      description: 'Volume of a cone from its radius or diameter and height, in cubic units, litres and US gallons, with the slant height, the curved and total surface and the working.',
      h1: 'Cone volume calculator',
      intro: 'Enter the radius or the diameter of the base and the height straight up from the base to the tip, all in the same unit.',
      terms: { r: 'Radius r', V: 'Volume V', slant: 'Slant height l', base: 'Base area', lateral: 'Curved (lateral) surface', total: 'Total surface' },
      inputs: [
        unitField({ mm: { size: 50, height: 120 }, cm: { size: 5, height: 12 }, m: { size: 1, height: 2 }, in: { size: 2, height: 5 }, ft: { size: 1, height: 3 } }),
        MEASURE,
        len('size', 'Radius or diameter of the base', 5),
        len('height', 'Height (base to tip)', 12),
      ],
      output: {
        headline: { path: 'V', format: 'qty', label: 'Volume' },
        stats: [
          { path: 'slant', format: 'qty', label: 'Slant height' }, { path: 'lateral', format: 'qty', label: 'Curved (lateral) surface' },
          { path: 'total', format: 'qty', label: 'Total surface' }, { path: 'base', format: 'qty', label: 'Base area' },
          { path: 'litres', format: 'qty', label: 'Litres' }, { path: 'usGal', format: 'qty', label: 'US gallons' },
          { path: 'apex', format: 'qty', label: 'Angle at the tip' },
        ],
        table: working,
      },
      answer: 'V = π x r² x h / 3. A cone of radius 5 cm and height 12 cm holds π x 5² x 12 / 3 = 314.16 cm³ (0.3142 litres); its slant height is √(5² + 12²) = 13 cm, its curved surface π x 5 x 13 = 204.2 cm² and its total surface with the base 282.74 cm².',
      method: [
        'V = πr²h / 3, a third of the cylinder with the same base and height.',
        'Slant height l = √(r² + h²); curved surface = πrl; total surface = πrl + πr²; angle at the tip = 2 x arctan(r / h).',
        '1 litre = 1,000 cm³; 1 US gallon = 3.785411784 litres; 1 in = 2.54 cm (exact definitions).',
      ],
      limits: [
        'A right circular cone with its tip above the centre of the base. A pile of sand or gravel is only roughly a cone, so treat its volume as an estimate.',
        'Results are rounded to 4 decimals for display.',
      ],
      examples: [
        { id: 'r5-h12', title: 'Radius 5 cm, height 12 cm', input: { unit: 'cm', measure: 'r', size: 5, height: 12 } },
        { id: 'pile', title: 'A pile 4 m across and 1.5 m high', input: { unit: 'm', measure: 'd', size: 4, height: 1.5 } },
        { id: 'funnel', title: 'A funnel 6 in across and 4 in deep', input: { unit: 'in', measure: 'd', size: 6, height: 4 } },
      ],
      cta: 'move', cta2: 'areas', related: ['cylinder-volume-calculator', 'sphere-volume-calculator', 'gravel-calculator'],
    },
    {
      ...SHAPE, id: 'GS013', slug: 'trapezoid-area-calculator', fn: 'gsTrapezoid',
      name: 'Trapezoid Area Calculator', line: 'Area, height or base of a trapezoid',
      title: 'Trapezoid Area Calculator: Area, Height or Base | LIVDAR',
      description: 'Area of a trapezoid (trapezium) from its two parallel sides and height, or the missing height or base from the area, with the midsegment and the working.',
      h1: 'Trapezoid area calculator',
      intro: 'Bases a and b are the two parallel sides; the height is measured at right angles between them. Choose what to find; the area is in the unit you pick squared.',
      terms: { area: 'Area', height: 'Height h', base: 'Base b', median: 'Midsegment (a + b) / 2' },
      inputs: [
        f('solve', 'select', { label: 'Find', default: 'area', options: opts([['area', 'The area from both bases and the height'], ['height', 'The height from both bases and the area'], ['base', 'Base b from base a, the height and the area']]) }),
        unitField({ mm: { a: 80, b: 120, h: 50, area: 5000 }, cm: { a: 8, b: 12, h: 5, area: 50 }, m: { a: 4, b: 6, h: 2.5, area: 12.5 }, in: { a: 8, b: 12, h: 5, area: 50 }, ft: { a: 8, b: 12, h: 5, area: 50 } }),
        len('a', 'Base a', 8, { crossCheck: true }),
        len('b', 'Base b (to find the area or the height)', 12),
        len('h', 'Height h (to find the area or base b)', 5),
        f('area', 'number', { label: 'Area (to find the height or base b)', default: 50, exclusiveMin: 0, max: 1e12, crossCheck: true }),
      ],
      output: {
        headline: { path: 'answer', format: 'qty', label: 'Result' },
        stats: [
          { path: 'solved', format: 'term', label: 'Found' }, { path: 'area', format: 'qty', label: 'Area' },
          { path: 'h', format: 'qty', label: 'Height' }, { path: 'b', format: 'qty', label: 'Base b' },
          { path: 'median', format: 'qty', label: 'Midsegment' }, { path: 'areaOther', format: 'qty', label: 'Area in the other unit system' },
        ],
        table: working,
      },
      answer: 'Area = (a + b) / 2 x h. Bases of 8 and 12 cm with a height of 5 cm give (8 + 12) / 2 x 5 = 50 cm². Turned around, the height is 2 x area / (a + b), so bases of 6 and 10 ft around 40 ft² are 5 ft apart, and the second base is 2 x area / h - a.',
      method: [
        'Area = (a + b) / 2 x h: the midsegment (a + b) / 2 times the height.',
        'Height h = 2 x area / (a + b); base b = 2 x area / h - a.',
        '1 in = 2.54 cm exactly, so 1 in² = 6.4516 cm².',
      ],
      limits: [
        'The height is the distance at right angles between the bases, not the length of a slanted side. A base found from the area must come out above zero, or the numbers do not fit a trapezoid.',
        'Results are rounded to 4 decimals for display.',
      ],
      examples: [
        { id: 'area', title: 'Bases 8 and 12 cm, height 5 cm', input: { solve: 'area', unit: 'cm', a: 8, b: 12, h: 5 } },
        { id: 'height', title: 'Height from bases 6 and 10 ft and 40 ft²', input: { solve: 'height', unit: 'ft', a: 6, b: 10, area: 40 } },
        { id: 'base', title: 'Base b from a = 3 m, h = 2 m and 9 m²', input: { solve: 'base', unit: 'm', a: 3, h: 2, area: 9 } },
      ],
      cta: 'move', cta2: 'areas', related: ['parallelogram-area-calculator', 'triangle-calculator', 'square-footage-calculator'],
    },
    {
      ...SHAPE, id: 'GS014', slug: 'parallelogram-area-calculator', fn: 'gsParallelogram',
      name: 'Parallelogram Area Calculator', line: 'Area, perimeter, angles and diagonals',
      title: 'Parallelogram Area, Perimeter and Diagonals | LIVDAR',
      description: 'Area of a parallelogram from base and height or from two sides and the angle between them, with the perimeter, both angles and both diagonals.',
      h1: 'Parallelogram area calculator',
      intro: 'With base and height you get the area; add the slanted side to get the perimeter, the angles and the diagonals. Or enter two sides and the angle between them.',
      terms: { area: 'Area', height: 'Height', angle: 'Angle θ', perimeter: 'Perimeter', long: 'Long diagonal', short: 'Short diagonal' },
      inputs: [
        f('given', 'select', { label: 'I know', default: 'bh', options: opts([['bh', 'The base and the height'], ['sides', 'Two sides and the angle between them']]) }),
        unitField({ mm: { base: 100, height: 40 }, cm: { base: 10, height: 4 }, m: { base: 5, height: 2 }, in: { base: 10, height: 4 }, ft: { base: 10, height: 4 } }),
        len('base', 'Base a', 10),
        len('height', 'Height (with the base)', 4, { crossCheck: true }),
        f('side', 'number', { label: 'Slanted side b (optional with the height)', required: false, exclusiveMin: 0, max: GS_LEN_MAX, crossCheck: true }),
        f('angle', 'number', { label: 'Angle between the base and the side, in degrees (with two sides)', default: 60, exclusiveMin: 0, max: 179.99, suffix: '°' }),
      ],
      output: {
        headline: { path: 'area', format: 'qty', label: 'Area' },
        stats: [
          { path: 'height', format: 'qty', label: 'Height' }, { path: 'perimeter', format: 'qty', label: 'Perimeter' },
          { path: 'angle', format: 'qty', label: 'Angle θ' }, { path: 'angle2', format: 'qty', label: 'Other angle (180° - θ)' },
          { path: 'long', format: 'qty', label: 'Long diagonal' }, { path: 'short', format: 'qty', label: 'Short diagonal' },
          { path: 'areaOther', format: 'qty', label: 'Area in the other unit system' },
        ],
        table: working,
      },
      answer: 'Area = base x height, so a base of 10 cm and a height of 4 cm give 40 cm². From two sides and the angle between them, area = a x b x sin θ: sides of 10 and 6 cm at 60° give 51.96 cm², a perimeter of 32 cm and diagonals of 14 cm and 8.7178 cm.',
      method: [
        'Area = a x h = a x b x sin θ; height h = b x sin θ; perimeter = 2(a + b).',
        'Diagonals: √(a² + b² + 2ab cos θ) and √(a² + b² - 2ab cos θ). The two angles add up to 180°.',
        'From base, height and side: θ = arcsin(h / b).',
      ],
      limits: [
        'The height is measured at right angles to the base and cannot be longer than the slanted side. A rectangle is the case θ = 90°.',
        'Results are rounded to 4 decimals for display.',
      ],
      examples: [
        { id: 'base-height', title: 'Base 10 cm, height 4 cm', input: { given: 'bh', unit: 'cm', base: 10, height: 4 } },
        { id: 'two-sides', title: 'Sides 10 and 6 cm at 60°', input: { given: 'sides', unit: 'cm', base: 10, side: 6, angle: 60 } },
        { id: 'with-side', title: 'Base 12 ft, height 4 ft, slanted side 5 ft', input: { given: 'bh', unit: 'ft', base: 12, height: 4, side: 5 } },
      ],
      cta: 'move', cta2: 'areas', related: ['trapezoid-area-calculator', 'triangle-calculator', 'square-footage-calculator'],
    },
  ];
}

export const ART = {
  'mean-median-mode-calculator': ['the middle, the average and the most common value of a set of numbers', 'a row of wooden blocks of different heights sorted from short to tall, one block highlighted in the middle, a small balance beam and a magnifying glass'],
  'standard-deviation-calculator': ['how spread out a set of numbers is around its average', 'a smooth bell shaped hill made of clay with small dots scattered around its centre, a ruler lying across it and a pair of compasses'],
  'z-score-calculator': ['where one value sits on a normal bell curve', 'a clay bell curve with a small flag planted on its right slope, the area under one side shaded, a pointer stick and a small marker cone'],
  'average-calculator': ['different ways to average numbers', 'three stacks of coins of different heights with a level bar resting across them, a small weighing scale and a notepad'],
  'slope-calculator': ['the steepness of a line between two points', 'a small grid board with two pegs joined by a straight rod rising to the right, a tiny staircase showing rise and run and a protractor'],
  'midpoint-calculator': ['the point halfway between two points', 'a straight rod between two pegs on a grid board with a bright bead exactly in the middle, a folding ruler and a pair of dividers'],
  'right-triangle-calculator': ['solving a right triangle with Pythagoras', 'a wooden set square with a right angle, a ladder leaning against a small wall, a protractor and a carpenter pencil'],
  'triangle-calculator': ['solving any triangle from its sides and angles', 'three wooden sticks joined into a scalene triangle, a protractor at one corner, a pair of compasses and a small tape measure'],
  'circle-calculator': ['the radius, diameter, circumference and area of a circle', 'a round clay plate with a string running around its edge, a ruler across its centre and a pair of compasses'],
  'sphere-volume-calculator': ['the volume and surface of a sphere', 'a smooth clay ball on a small stand next to a measuring jug of water, calipers gripping the ball and a tape measure'],
  'cylinder-volume-calculator': ['the volume and surface of a cylinder', 'a clay cylinder like a tin can beside a measuring jug, a ruler standing next to it and a sheet of paper rolled into a tube'],
  'cone-volume-calculator': ['the volume and slant height of a cone', 'a clay cone like a funnel beside a small pile of sand, a measuring cup and a ruler standing next to them'],
  'trapezoid-area-calculator': ['the area of a trapezoid shaped plot or panel', 'a trapezoid shaped garden bed made of clay with two parallel edges, a tape measure along the top edge and a set square'],
  'parallelogram-area-calculator': ['the area and diagonals of a parallelogram', 'a slanted clay tile shaped like a parallelogram on a grid board, a ruler along its base, a protractor at one corner and a string along a diagonal'],
};
