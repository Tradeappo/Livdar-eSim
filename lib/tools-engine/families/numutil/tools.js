// Family numutil: tool definitions (owned by its builder).
// Small formula tools that show their working: pixels to inches, the law of
// cosines, adding feet and inch fractions, signed integers, multiples, square
// numbers, the sum of a list, comparing two numbers, 0 to 60 times and an
// adding machine tape. HOLD until the owner approves them. No research
// figures here (this repository is public).

import { schemaField as f } from '../../core.js';
import { NU_PRECISIONS } from './engines.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const show = (field, ...values) => ({ showWhen: { field, in: values } });
const common = { status: 'HOLD', researchDecision: 'RECONCILIATION_2026_12_19_VALIDATED', riskClass: 'low', batch: 27, engineId: 'EVERYDAY', family: 'numutil', category: 'everyday', sourceIds: [], sources: [], cta: 'work', cta2: 'areas' };
const steps = { path: 'rows', columns: [{ path: 'step', label: 'Step', format: 'text' }, { path: 'working', label: 'Working', format: 'text' }] };
const q = (path, label) => ({ path, format: 'qty', label });
const int = (path, label) => ({ path, format: 'int', label });
const text = (path, label) => ({ path, format: 'text', label });
const term = (path, label) => ({ path, format: 'term', label });

const NIST = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };
const CSS = { name: 'W3C CSS Values and Units Module Level 3, 6.2 Absolute lengths: 1in = 96px = 2.54cm', url: 'https://www.w3.org/TR/css-values-3/#absolute-lengths' };
const DLMF = { name: 'NIST Digital Library of Mathematical Functions, 4.42 Solution of Triangles', url: 'https://dlmf.nist.gov/4.42' };

const TAPE = [{ op: 'add', amount: 120.5, note: 'Invoice 1' }, { op: 'add', amount: 79.99, note: 'Invoice 2' }, { op: 'subtract', amount: 25.49, note: 'Credit note' }];

export function TOOLS() {
  return [
    {
      ...common, id: 'NU001', slug: 'pixels-to-inches', fn: 'nuPixelsToInches',
      sourceIds: ['nistUnits'], sources: [CSS, NIST],
      name: 'Pixels to Inches Converter', line: 'Print size from pixels and PPI, or pixels from inches',
      title: 'Pixels to Inches Converter: Print Size from PPI or DPI | LIVDAR',
      description: 'Turn pixels into inches and centimeters at any PPI or DPI, or find the pixels a print size needs, with a table for 72, 96, 150, 300 and 600 PPI.',
      h1: 'Pixels to inches converter',
      intro: 'Enter the width or height of an image in pixels and the resolution in pixels per inch (PPI, called DPI in many print settings). To go the other way, choose inches to pixels and enter the size you want.',
      inputs: [
        f('mode', 'select', { label: 'Convert', default: 'toLength', options: opts([['toLength', 'Pixels to inches and cm'], ['toPixels', 'Inches or cm to pixels']]) }),
        f('pixels', 'integer', { label: 'Pixels', default: 3000, min: 1, max: 1000000, ...show('mode', 'toLength') }),
        f('length', 'number', { label: 'Print size', default: 8, exclusiveMin: 0, max: 10000, ...show('mode', 'toPixels') }),
        f('lengthUnit', 'select', { label: 'Unit of the print size', default: 'in', options: opts([['in', 'inches (in)'], ['cm', 'centimetres (cm)'], ['mm', 'millimetres (mm)']]), presets: { in: { length: 8 }, cm: { length: 20 }, mm: { length: 200 } }, ...show('mode', 'toPixels') }),
        f('ppi', 'number', { label: 'Resolution (PPI or DPI)', default: 300, min: 1, max: 10000 }),
      ],
      output: {
        headline: q('headline', 'Result'),
        stats: [q('inches', 'Inches'), q('cm', 'Centimetres'), q('mm', 'Millimetres'), q('pixels', 'Pixels'), q('ppcm', 'Pixels per centimetre'), q('cssInches', 'On screen: CSS inches at 96 px per inch')],
        table: { path: 'table', columns: [{ path: 'ppi', label: 'PPI', format: 'int' }, { path: 'result', label: 'Result at this PPI', format: 'qty' }] },
      },
      answer: 'Divide the pixels by the resolution: a photo 3,000 pixels wide printed at 300 PPI is 3,000 / 300 = 10 in, or 25.4 cm, and at 150 PPI the same photo prints 20 in wide. To print 8 in wide at 300 PPI you need 8 x 300 = 2,400 pixels. On screens CSS counts 96 px per inch, so 1,920 px is 20 CSS inches.',
      method: [
        'Inches = pixels / PPI; centimetres = inches x 2.54 (1 in = 2.54 cm exactly); pixels = inches x PPI, rounded to a whole pixel.',
        'The PPI of an image file and the DPI of a print setting are used the same way here: the number of image pixels placed along one inch of paper.',
        'CSS sizes screen content with a reference pixel of 1/96 in (W3C CSS Values and Units), whatever the physical density of the display.',
      ],
      limits: [
        'The PPI stored in a file changes only the print size, not the pixels: resampling is what adds or removes pixels.',
        'A screen shows an image at its own pixel density; for the physical density of a monitor or phone use the PPI calculator.',
      ],
      examples: [
        { id: 'photo', title: '3,000 px at 300 PPI', input: { mode: 'toLength', pixels: 3000, ppi: 300 } },
        { id: 'screen', title: '1,920 px at 96 PPI', input: { mode: 'toLength', pixels: 1920, ppi: 96 } },
        { id: 'print', title: 'Pixels for an 8 in print at 300 PPI', input: { mode: 'toPixels', length: 8, lengthUnit: 'in', ppi: 300 } },
      ],
      related: ['ppi-calculator', 'image-file-size-calculator', 'aspect-ratio-calculator'],
    },
    {
      ...common, id: 'NU002', slug: 'law-of-cosines-calculator', fn: 'nuLawOfCosines',
      sources: [DLMF],
      name: 'Law of Cosines Calculator', line: 'Third side from SAS, or every angle from SSS',
      title: 'Law of Cosines Calculator: SAS and SSS with Steps | LIVDAR',
      description: 'Use the law of cosines c² = a² + b² - 2ab cos C to find the third side from two sides and the angle between them, or every angle from three sides.',
      h1: 'Law of cosines calculator',
      intro: 'Side a is opposite angle A, b opposite B and c opposite C. Enter two sides and the angle C between them (SAS) to get side c, or all three sides (SSS) to get the angles. Use one unit for every side.',
      terms: { acute: 'Acute (every angle under 90°)', right: 'Right (one angle of 90°)', obtuse: 'Obtuse (one angle over 90°)' },
      inputs: [
        f('given', 'select', { label: 'I know', default: 'sas', options: opts([['sas', 'Sides a and b and the angle C between them (SAS)'], ['sss', 'Three sides a, b and c (SSS)']]) }),
        f('a', 'number', { label: 'Side a', default: 5, exclusiveMin: 0, max: 1e6 }),
        f('b', 'number', { label: 'Side b', default: 7, exclusiveMin: 0, max: 1e6 }),
        f('c', 'number', { label: 'Side c', default: 6, exclusiveMin: 0, max: 1e6, crossCheck: true, hint: 'Shorter than a + b', ...show('given', 'sss') }),
        f('C', 'number', { label: 'Angle C between a and b, in degrees', default: 60, exclusiveMin: 0, max: 179.99, suffix: '°', ...show('given', 'sas') }),
      ],
      output: {
        headline: q('headline', 'Side c (SAS) or angle C (SSS)'),
        stats: [
          q('a', 'Side a'), q('b', 'Side b'), q('c', 'Side c'), q('A', 'Angle A'), q('B', 'Angle B'), q('C', 'Angle C'),
          term('kind', 'Kind of triangle'), q('area', 'Area (in the square of your unit)'), q('perimeter', 'Perimeter'),
        ],
        table: steps,
        figure: { label: 'The solved triangle', ratio: [4, 3], words: { toScale: 'Drawn to scale' } },
      },
      answer: 'The law of cosines is c² = a² + b² - 2ab cos C. With a = 5, b = 7 and C = 60°, c² = 25 + 49 - 70 x 0.5 = 39, so c = √39 ≈ 6.245, and the other angles are A ≈ 43.90° and B ≈ 76.10°. From three sides, cos C = (a² + b² - c²) / 2ab: sides 5, 6 and 7 give cos C = 0.2, so C ≈ 78.46°. When C = 90° the cosine is 0 and the rule becomes Pythagoras.',
      method: [
        'c² = a² + b² - 2ab cos C, and in the same way a² = b² + c² - 2bc cos A and b² = a² + c² - 2ac cos B (NIST DLMF 4.42).',
        'SAS: c from the formula, then A from cos A = (b² + c² - a²) / 2bc and B = 180° - A - C. SSS: each angle from its cosine; the longest side must be shorter than the other two together.',
        'Area = ab sin C / 2. The triangle is right when its largest angle is 90° and obtuse when it is over 90°.',
      ],
      limits: [
        'Angles in degrees; every side in the same unit, and the area in that unit squared.',
        'For two sides and an angle that is not between them (SSA), or two angles and a side, use the law of sines. Results are rounded for display.',
      ],
      examples: [
        { id: 'sas', title: 'a = 5, b = 7, C = 60°', input: { given: 'sas', a: 5, b: 7, C: 60 } },
        { id: 'sss', title: 'Sides 5, 6 and 7', input: { given: 'sss', a: 5, b: 6, c: 7 } },
        { id: 'right', title: 'Sides 3, 4 and 5 (a right triangle)', input: { given: 'sss', a: 3, b: 4, c: 5 } },
      ],
      related: ['law-of-sines-calculator', 'triangle-calculator', 'pythagorean-theorem-calculator'],
    },
    {
      ...common, id: 'NU003', slug: 'inch-fraction-calculator', fn: 'nuInchFraction',
      sourceIds: ['nistUnits'], sources: [NIST],
      name: 'Inch Fraction Calculator', line: 'Add and subtract feet, inches and fractions',
      title: 'Inch Fraction Calculator: Add and Subtract Feet and Inches | LIVDAR',
      description: 'Add or subtract measurements in feet, inches and fractions such as 5\' 3 1/2", rounded to the nearest 1/16 or 1/32 in, with decimal inches and mm.',
      h1: 'Inch fraction calculator',
      intro: 'Type each measurement the way a tape reads: 5\' 3 1/2" or 5 ft 3-1/2 in, inches only such as 43 15/16 or 7/8, or decimal inches such as 63.5. Pick add or subtract and the smallest mark to round to.',
      inputs: [
        f('a', 'text', { label: 'First measurement', default: '5\' 3 1/2"', maxLength: 30, hint: 'For example 5\' 3 1/2", 43 15/16, 7/8 or 63.5' }),
        f('op', 'select', { label: 'Operation', default: 'add', options: opts([['add', 'Add (+)'], ['subtract', 'Subtract (-)']]) }),
        f('b', 'text', { label: 'Second measurement', default: '3\' 7 15/16"', maxLength: 30 }),
        f('precision', 'select', { label: 'Round to', default: '16', options: opts(NU_PRECISIONS.map((p) => [p, `1/${p} in`])) }),
      ],
      output: {
        headline: text('result', 'Result in feet and inches'),
        stats: [
          text('inches', 'In inches'), q('decimalIn', 'Decimal inches'), q('decimalFt', 'Decimal feet'), q('mm', 'Millimetres'), q('cm', 'Centimetres'),
          text('exact', 'Exact result before rounding'), q('error', 'Rounding difference'),
        ],
        table: steps,
      },
      answer: 'Turn both measurements into inches, add or subtract, round to the nearest mark and turn each 12 inches into a foot. 5\' 3 1/2" is 63 1/2 in and 3\' 7 15/16" is 43 15/16 in; together they make 107 7/16 in, which is 8\' 11 7/16" or 107.4375 in (2,728.91 mm). For 10\' minus 4\' 5 3/8": 120 - 53 3/8 = 66 5/8 in, or 5\' 6 5/8".',
      method: [
        'Each measurement becomes an exact fraction of an inch: feet x 12 + whole inches + numerator / denominator (1 ft = 12 in).',
        'The sum or difference is exact; it is then rounded to the nearest 1/8, 1/16, 1/32 or 1/64 inch (halves away from zero) and reduced, so 14/16 shows as 7/8.',
        'Decimal inches x 25.4 give millimetres (1 in = 25.4 mm exactly, NIST SP 811).',
      ],
      limits: [
        'Measurements up to 1,000,000 inches, decimals of up to 6 places. A result below zero is shown with a minus sign.',
        'A tape is rarely read closer than 1/32 in; round cut lengths to a mark you can see.',
      ],
      examples: [
        { id: 'add', title: '5\' 3 1/2" + 3\' 7 15/16"', input: { a: '5\' 3 1/2"', op: 'add', b: '3\' 7 15/16"', precision: '16' } },
        { id: 'subtract', title: '10\' minus 4\' 5 3/8"', input: { a: '10\'', op: 'subtract', b: '4\' 5 3/8"', precision: '16' } },
        { id: 'thirtyseconds', title: '2 9/32 in + 1 13/32 in, to 1/32', input: { a: '2 9/32', op: 'add', b: '1 13/32', precision: '32' } },
      ],
      related: ['inches-to-fraction-calculator', 'fraction-calculator', 'feet-to-inches'],
    },
    {
      ...common, id: 'NU004', slug: 'integer-calculator', fn: 'nuInteger',
      name: 'Integer Calculator', line: 'Add, subtract, multiply and divide signed integers',
      title: 'Integer Calculator: Negative Numbers with the Sign Rules | LIVDAR',
      description: 'Add, subtract, multiply or divide positive and negative whole numbers and see which sign rule applies, with every step and the remainder for division.',
      h1: 'Integer calculator',
      intro: 'Enter two whole numbers, negative ones with a minus sign, and pick the operation. The result names the sign rule that decides whether the answer is positive or negative.',
      terms: {
        addSame: 'Same signs: add the absolute values and keep the sign', addDiff: 'Different signs: subtract the absolute values, keep the sign of the larger', addZero: 'Adding 0 leaves the other number as it is',
        subSame: 'Subtracting is adding the opposite; then same signs: add the absolute values', subDiff: 'Subtracting is adding the opposite; then different signs: subtract the absolute values', subZero: 'Subtracting is adding the opposite; adding 0 changes nothing',
        mulSame: 'Same signs: the product is positive', mulDiff: 'Different signs: the product is negative', mulZero: 'A factor of 0 makes the product 0',
        divSame: 'Same signs: the quotient is positive', divDiff: 'Different signs: the quotient is negative', divZero: '0 divided by a non zero number is 0',
        positive: 'Positive', negative: 'Negative', zero: 'Zero',
      },
      inputs: [
        f('a', 'integer', { label: 'First integer', default: -8, min: -10000000, max: 10000000 }),
        f('op', 'select', { label: 'Operation', default: 'add', options: opts([['add', 'Add (+)'], ['subtract', 'Subtract (-)'], ['multiply', 'Multiply (x)'], ['divide', 'Divide (÷)']]) }),
        f('b', 'integer', { label: 'Second integer', default: 5, min: -10000000, max: 10000000 }),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [term('rule', 'Sign rule'), term('sign', 'Sign of the result'), text('fraction', 'As a fraction'), int('quotient', 'Whole quotient'), int('remainder', 'Remainder')],
        table: steps,
      },
      answer: 'With the same signs, add the absolute values and keep the sign; with different signs, subtract the smaller absolute value from the larger and keep the sign of the larger: -8 + 5 = -3. Subtracting is adding the opposite: 4 - (-6) = 4 + 6 = 10. When you multiply or divide, matching signs give a positive answer and different signs a negative one: -6 x -7 = 42 and -17 ÷ 5 = -3.4, which is -4 remainder 3.',
      method: [
        'Addition: same signs give |a| + |b| with that sign; different signs give the larger absolute value minus the smaller, with the sign of the number whose absolute value is larger.',
        'Subtraction a - b = a + (-b): change the sign of the second number, then add.',
        'Multiplication and division: work with the absolute values; the answer is positive when the signs match and negative when they differ. The remainder follows Euclidean division, a = b x q + r with 0 ≤ r < |b|.',
      ],
      limits: [
        'Whole numbers from -10,000,000 to 10,000,000; for larger whole numbers use the big number calculator.',
        'Division by 0 is undefined. A quotient that is not whole is shown as a fraction and as a decimal rounded for display.',
      ],
      examples: [
        { id: 'add', title: '-8 + 5', input: { a: -8, op: 'add', b: 5 } },
        { id: 'subtract', title: '4 - (-6)', input: { a: 4, op: 'subtract', b: -6 } },
        { id: 'divide', title: '-17 ÷ 5', input: { a: -17, op: 'divide', b: 5 } },
      ],
      related: ['big-number-calculator', 'absolute-value-calculator', 'long-division-calculator'],
    },
    {
      ...common, id: 'NU005', slug: 'multiples-calculator', fn: 'nuMultiples',
      name: 'Multiples Calculator', line: 'First multiples of a number and common multiples',
      title: 'Multiples Calculator: List Multiples and Common Multiples | LIVDAR',
      description: 'List the first multiples of a whole number, or the common multiples of up to five numbers, with the least common multiple and each list side by side.',
      h1: 'Multiples calculator',
      intro: 'Enter one whole number to list its multiples, or two to five numbers separated by commas or spaces to list the multiples they share. Choose how many to show.',
      inputs: [
        f('numbers', 'text', { label: 'Whole numbers (1 to 5 of them)', default: '4, 6', maxLength: 80, hint: 'For example 7, or 4, 6, or 3 5 10' }),
        f('count', 'integer', { label: 'How many multiples', default: 10, min: 1, max: 50 }),
      ],
      output: {
        headline: text('list', 'Common multiples (the multiples, for one number)'),
        stats: [int('lcm', 'Least common multiple (LCM)'), int('nth', 'Last one listed'), int('count', 'Numbers entered')],
        table: { path: 'rows', columns: [{ path: 'number', label: 'Number', format: 'int' }, { path: 'multiples', label: 'Its first multiples', format: 'text' }] },
      },
      answer: 'The multiples of a number are the number times 1, 2, 3 and so on: the first multiples of 4 are 4, 8, 12, 16 and 20. Common multiples appear in every list: 4 and 6 share 12, 24, 36, 48 and 60, which are exactly the multiples of their least common multiple, 12. So the common multiples of several numbers are the multiples of their LCM.',
      method: [
        'Multiples of n: n x 1, n x 2, n x 3 and so on; n is a multiple of itself and every whole number is a multiple of 1.',
        'Least common multiple: LCM(a, b) = a / GCF(a, b) x b, taken pair by pair for more numbers, with the greatest common factor from Euclid’s algorithm.',
        'Every common multiple is a multiple of the LCM, so the common multiples are LCM x 1, LCM x 2 and so on.',
      ],
      limits: [
        'Up to five whole numbers from 1 to 1,000,000, a least common multiple up to one trillion and up to 50 multiples.',
        'The list of multiples never ends: the tool shows the first ones you ask for.',
      ],
      examples: [
        { id: 'pair', title: 'Common multiples of 4 and 6', input: { numbers: '4, 6', count: 5 } },
        { id: 'seven', title: 'First 12 multiples of 7', input: { numbers: '7', count: 12 } },
        { id: 'three', title: 'Common multiples of 3, 5 and 10', input: { numbers: '3, 5, 10', count: 5 } },
      ],
      related: ['gcf-lcm-calculator', 'factor-calculator', 'lcd-calculator'],
    },
    {
      ...common, id: 'NU006', slug: 'square-number-calculator', fn: 'nuSquareNumber',
      name: 'Square Number Calculator', line: 'n squared, perfect squares and the nearest squares',
      title: 'Square Number Calculator: n Squared and Perfect Squares | LIVDAR',
      description: 'Square any number (n²), check whether it is a perfect square and find the perfect squares just below and above it, with a table of nearby squares.',
      h1: 'Square number calculator',
      intro: 'Enter a number, whole or decimal, positive or negative. The tool squares it and, for a number of 0 or more, says whether it is a perfect square and which perfect squares lie closest.',
      terms: { yes: 'Yes', no: 'No', notWhole: 'No, it is not a whole number', negative: 'No, a negative number is never a perfect square' },
      inputs: [f('n', 'number', { label: 'Number n', default: 50, min: -1000000, max: 1000000 })],
      output: {
        headline: q('square', 'n squared (n²)'),
        stats: [
          text('exact', 'Exact square'), term('perfect', 'Is n a perfect square?'), q('root', 'Square root of n'),
          int('lower', 'Perfect square at or below n'), int('upper', 'Next perfect square above n'), int('nearest', 'Nearest perfect square'),
        ],
        table: { path: 'table', columns: [{ path: 'k', label: 'k', format: 'int' }, { path: 'square', label: 'k²', format: 'int' }] },
      },
      answer: 'To square a number, multiply it by itself: 50² = 50 x 50 = 2,500 and (-2.5)² = 6.25. A perfect square is a whole number times itself, such as 144 = 12². 50 is not one: it lies between 7² = 49 and 8² = 64, and the nearest perfect square is 49. Mind the brackets: -5² usually means -(5²) = -25, while (-5)² = 25.',
      method: [
        'n² = n x n, worked out exactly for decimals (1.5² = 2.25).',
        'A whole number n ≥ 0 is a perfect square when its integer square root r, the largest whole number with r² ≤ n, satisfies r x r = n.',
        'The perfect squares around n are r² and (r + 1)²; the nearer one is reported, the lower one on a tie.',
      ],
      limits: [
        'Numbers from -1,000,000 to 1,000,000 with up to 6 decimal places.',
        'Only whole numbers can be perfect squares; for square roots and simplified radicals use the square root calculator.',
      ],
      examples: [
        { id: 'fifty', title: '50 squared, and is 50 a perfect square?', input: { n: 50 } },
        { id: 'perfect', title: '144', input: { n: 144 } },
        { id: 'negative', title: '(-2.5)²', input: { n: -2.5 } },
      ],
      related: ['square-root-calculator', 'exponent-calculator', 'factor-calculator'],
    },
    {
      ...common, id: 'NU007', slug: 'sum-calculator', fn: 'nuSum',
      name: 'Sum Calculator', line: 'Add up a list of numbers exactly',
      title: 'Sum Calculator: Add Up a List of Numbers | LIVDAR',
      description: 'Paste a list of numbers and get the exact total, the count, the average and the sums of the positive and the negative numbers, with no rounding errors.',
      h1: 'Sum calculator',
      intro: 'Paste or type numbers separated by commas, spaces or new lines, for example a column copied from a spreadsheet. Put semicolons between numbers that use a decimal comma.',
      inputs: [f('numbers', 'text', { label: 'Numbers, separated by commas, spaces or new lines', default: '12.5, 7.25, 3, 0.1, 0.2', maxLength: 4000 })],
      output: {
        headline: q('sum', 'Sum'),
        stats: [text('exact', 'Exact sum'), int('count', 'Numbers added'), q('mean', 'Average (sum / count)'), q('positive', 'Sum of the positive numbers'), q('negative', 'Sum of the negative numbers')],
        table: { path: 'rows', columns: [{ path: 'n', label: '#', format: 'int' }, { path: 'value', label: 'Number read', format: 'qty' }] },
      },
      answer: 'Add the numbers one after another: 12.5 + 7.25 + 3 + 0.1 + 0.2 = 23.05 from 5 numbers, so the average is 23.05 / 5 = 4.61. The tool adds in exact decimals, so 0.1 + 0.2 gives 0.3 and not the 0.30000000000000004 of a plain binary sum. With negatives, 10 + (-4) + 2.5 = 8.5: the positive numbers make 12.5 and the negative ones -4.',
      method: [
        'Sum = x₁ + x₂ + ... + xₙ, added in exact decimal arithmetic; the average is the sum divided by the count.',
        'The positive and the negative numbers are also summed apart, so a list of income and costs shows both sides.',
      ],
      limits: [
        'Up to 500 numbers between -1,000,000,000,000 and 1,000,000,000,000; the table lists the first 100.',
        'Thousands separators are not read: write 1234.5, not 1,234.5, or use semicolons between numbers with a decimal comma.',
      ],
      examples: [
        { id: 'decimals', title: '12.5, 7.25, 3, 0.1 and 0.2', input: { numbers: '12.5, 7.25, 3, 0.1, 0.2' } },
        { id: 'negatives', title: '10, -4 and 2.5', input: { numbers: '10, -4, 2.5' } },
        { id: 'comma', title: 'Decimal commas: 1,5; 2,25; 3', input: { numbers: '1,5; 2,25; 3' } },
      ],
      related: ['mean-median-mode-calculator', 'average-calculator', 'long-addition-calculator'],
    },
    {
      ...common, id: 'NU008', slug: 'number-comparison-calculator', fn: 'nuCompare',
      name: 'Number Comparison Calculator', line: 'Greater than, less than or equal: numbers and fractions',
      title: 'Compare Numbers and Fractions: Greater, Less or Equal | LIVDAR',
      description: 'Compare two numbers, fractions, mixed numbers or decimals: see whether the first is greater than, less than or equal to the second, with the working.',
      h1: 'Number comparison calculator',
      intro: 'Type two values as whole numbers, decimals, fractions such as 3/4 or mixed numbers such as 2 1/4, negative ones with a minus sign. The tool says which is larger and shows the working.',
      terms: { gt: 'The first is greater (>)', lt: 'The first is less (<)', eq: 'They are equal (=)' },
      inputs: [
        f('a', 'text', { label: 'First number', default: '3/4', maxLength: 30, hint: 'For example 3/4, 2 1/4, -0.5 or 7' }),
        f('b', 'text', { label: 'Second number', default: '2/3', maxLength: 30 }),
      ],
      output: {
        headline: text('statement', 'Comparison'),
        stats: [
          term('relation', 'Result'), q('aValue', 'First number as a decimal'), q('bValue', 'Second number as a decimal'),
          q('difference', 'Difference (first minus second)'), text('exactDifference', 'Exact difference'), text('common', 'Over a common denominator'),
        ],
        table: steps,
      },
      answer: 'Compare fractions by cross multiplying: for 3/4 and 2/3, 3 x 3 = 9 and 2 x 4 = 8, and 9 > 8, so 3/4 > 2/3. Over the common denominator 12 they are 9/12 and 8/12, a difference of 1/12, about 0.0833. With negative numbers the one closer to zero is larger: -1/2 < -1/3. 2 1/4 and 2.25 are equal.',
      method: [
        'Each value becomes an exact fraction n/d with d > 0: a mixed number w n/d is (w x d + n)/d and a decimal goes over a power of ten.',
        'a/b > c/d exactly when a x d > c x b (cross multiplication, valid because both denominators are positive).',
        'The common denominator is the least common multiple of the two denominators; the difference is computed exactly.',
      ],
      limits: [
        'Whole parts, numerators and denominators up to one billion, and decimals of up to 9 places.',
        'Two values at a time; to sort a longer list, use the mean, median and mode calculator.',
      ],
      examples: [
        { id: 'fractions', title: '3/4 and 2/3', input: { a: '3/4', b: '2/3' } },
        { id: 'negative', title: '-1/2 and -1/3', input: { a: '-1/2', b: '-1/3' } },
        { id: 'equal', title: '2 1/4 and 2.25', input: { a: '2 1/4', b: '2.25' } },
      ],
      related: ['fraction-calculator', 'fraction-converter', 'lcd-calculator'],
    },
    {
      ...common, id: 'NU009', slug: 'zero-to-sixty-calculator', fn: 'nuZeroToSixty',
      sourceIds: ['nistUnits'], sources: [NIST],
      name: '0 to 60 Calculator', line: '0 to 60 mph or 0 to 100 km/h time from acceleration or power',
      title: '0 to 60 Calculator: 0 to 60 mph and 0 to 100 km/h Time | LIVDAR',
      description: 'Estimate the 0 to 60 mph or 0 to 100 km/h time from a constant acceleration, or the ideal lower limit from engine power and mass, with the distance.',
      h1: '0 to 60 calculator',
      intro: 'Choose a constant acceleration in m/s² or in g, or the power and the mass of the car with its driver. The power model is the ideal case in which every watt goes into speed, so real cars are slower.',
      inputs: [
        f('mode', 'select', { label: 'From', default: 'accel', options: opts([['accel', 'A constant acceleration'], ['power', 'Power and mass (ideal lower limit)']]) }),
        f('target', 'select', { label: 'Benchmark', default: 'mph60', options: opts([['mph60', '0 to 60 mph'], ['kmh100', '0 to 100 km/h']]) }),
        f('accel', 'number', { label: 'Acceleration', default: 5, exclusiveMin: 0, max: 100, ...show('mode', 'accel') }),
        f('accelUnit', 'select', { label: 'Acceleration unit', default: 'ms2', options: opts([['ms2', 'm/s²'], ['g', 'g (9.80665 m/s²)']]), presets: { ms2: { accel: 5 }, g: { accel: 0.5 } }, ...show('mode', 'accel') }),
        f('power', 'number', { label: 'Power', default: 150, exclusiveMin: 0, max: 100000, ...show('mode', 'power') }),
        f('powerUnit', 'select', { label: 'Power unit', default: 'kw', options: opts([['kw', 'kW'], ['hp', 'hp (mechanical)'], ['ps', 'PS (metric horsepower)']]), presets: { kw: { power: 150 }, hp: { power: 200 }, ps: { power: 200 } }, ...show('mode', 'power') }),
        f('mass', 'number', { label: 'Mass with the driver', default: 1500, exclusiveMin: 0, max: 100000, ...show('mode', 'power') }),
        f('massUnit', 'select', { label: 'Mass unit', default: 'kg', options: opts([['kg', 'kg'], ['lb', 'lb']]), presets: { kg: { mass: 1500 }, lb: { mass: 3300 } }, ...show('mode', 'power') }),
      ],
      output: {
        headline: q('time', 'Time from standstill'),
        stats: [
          q('other', 'Time to the other benchmark (100 km/h or 60 mph)'), q('avgAccel', 'Average acceleration'), q('g', 'Average acceleration in g'),
          q('distance', 'Distance covered'), q('distanceFt', 'Distance in feet'), q('ptw', 'Power to mass'), q('energy', 'Kinetic energy at the benchmark speed'),
        ],
        table: { path: 'table', columns: [{ path: 'speed', label: 'Speed', format: 'qty' }, { path: 'time', label: 'Time', format: 'qty' }, { path: 'distance', label: 'Distance', format: 'qty' }] },
      },
      answer: 'At a constant acceleration t = v / a. 60 mph is 26.8224 m/s, so at 0.5 g (4.903 m/s²) a car needs 26.8224 / 4.903 = 5.47 s and covers 73.4 m; 100 km/h takes 5.67 s. From power alone, the kinetic energy m v² / 2 divided by the power gives the fastest possible time: 1,500 kg and 150 kW cannot reach 60 mph in less than 3.60 s. Real cars take longer, because grip, gear changes and air drag hold them back.',
      method: [
        'Constant acceleration from rest: t = v / a and distance = v² / 2a, with 60 mph = 26.8224 m/s (1 mph = 0.44704 m/s exactly), 100 km/h = 27.78 m/s and 1 g = 9.80665 m/s².',
        'Constant power from rest: the work P x t equals the kinetic energy m v² / 2, so t = m v² / 2P, and the distance is 2/3 x v x t.',
        'Power units: 1 hp = 745.7 W and 1 PS = 735.5 W (NIST SP 811).',
      ],
      limits: [
        'The model ignores traction, gears and drag, as well as rolling resistance and drivetrain losses, so the power result is a lower limit, not a prediction.',
        'Use the mass with the driver and, if you know it, the power at the wheels; a time measured in a road test is always the better figure.',
      ],
      examples: [
        { id: 'half-g', title: '0 to 60 mph at 0.5 g', input: { mode: 'accel', target: 'mph60', accel: 0.5, accelUnit: 'g' } },
        { id: 'kmh', title: '0 to 100 km/h at 0.5 g', input: { mode: 'accel', target: 'kmh100', accel: 0.5, accelUnit: 'g' } },
        { id: 'power', title: '150 kW and 1,500 kg, ideal 0 to 60 mph', input: { mode: 'power', target: 'mph60', power: 150, powerUnit: 'kw', mass: 1500, massUnit: 'kg' } },
      ],
      related: ['acceleration-calculator', 'horsepower-calculator', 'kinetic-energy-calculator'],
    },
    {
      ...common, id: 'NU010', slug: 'adding-machine', fn: 'nuAddingMachine',
      name: 'Adding Machine', line: 'A running total tape with plus and minus lines',
      title: 'Adding Machine Online: Running Total Tape with Subtotals | LIVDAR',
      description: 'Add and subtract a list of amounts like a desk adding machine: each line shows its running subtotal, with the total, the sum added and the sum taken off.',
      h1: 'Adding machine',
      intro: 'Add one line per amount, choose plus or minus and, if you like, a short note. The tape shows the subtotal after every line and the total at the end.',
      inputs: [
        f('entries', 'list', {
          label: 'Lines', minItems: 1, maxItems: 100, default: TAPE,
          item: [
            f('op', 'select', { label: 'Plus or minus', default: 'add', options: opts([['add', '+ (add)'], ['subtract', '- (subtract)']]) }),
            f('amount', 'number', { label: 'Amount', default: 0, min: 0, max: 1e12, step: 0.01 }),
            f('note', 'text', { label: 'Note (optional)', required: false, default: '', maxLength: 40 }),
          ],
        }),
      ],
      output: {
        headline: q('total', 'Total'),
        stats: [text('exact', 'Exact total'), int('lines', 'Lines'), q('added', 'Sum of the plus lines'), q('subtracted', 'Sum of the minus lines')],
        table: { path: 'rows', columns: [{ path: 'line', label: '#', format: 'int' }, { path: 'op', label: '+ or -', format: 'text' }, { path: 'amount', label: 'Amount', format: 'qty' }, { path: 'subtotal', label: 'Subtotal', format: 'qty' }, { path: 'note', label: 'Note', format: 'text' }] },
      },
      answer: 'An adding machine keeps a running total: each amount is added or taken off and the new subtotal is printed. 120.50 + 79.99 = 200.49, then 200.49 - 25.49 = 175.00, so the total is 175. The plus lines add up to 200.49 and the minus line takes off 25.49. Every line is worked out in exact decimals, so cents never drift.',
      method: [
        'Subtotal after a line = subtotal before it + the amount (plus line) or - the amount (minus line), starting from 0.',
        'Total = sum of the plus lines - sum of the minus lines, in exact decimal arithmetic.',
      ],
      limits: [
        'Up to 100 lines, each from 0 to 1,000,000,000,000; set the sign with the plus or minus choice, not in the amount.',
        'Amounts carry no currency or unit: the same tape works for money, hours or quantities.',
      ],
      examples: [
        { id: 'invoices', title: 'Two invoices and a credit note', input: { entries: TAPE } },
        { id: 'budget', title: 'Income minus three bills', input: { entries: [{ op: 'add', amount: 2500, note: 'Salary' }, { op: 'subtract', amount: 950, note: 'Rent' }, { op: 'subtract', amount: 120.4, note: 'Power' }, { op: 'subtract', amount: 60, note: 'Phone' }] } },
        { id: 'hours', title: 'Hours worked in a week', input: { entries: [{ op: 'add', amount: 7.5, note: 'Mon' }, { op: 'add', amount: 8.25, note: 'Tue' }, { op: 'add', amount: 6, note: 'Wed' }, { op: 'add', amount: 8, note: 'Thu' }, { op: 'add', amount: 5.75, note: 'Fri' }] } },
      ],
      related: ['long-addition-calculator', 'money-counter', 'budget-calculator'],
    },
  ];
}

export const ART = {
  'pixels-to-inches': ['Pixels becoming a printed size', 'a clay photo print on a table beside a clay ruler and a small grid of square clay tiles'],
  'law-of-cosines-calculator': ['A triangle from two sides and the angle between them', 'two clay sticks hinged at one corner with a clay protractor and a loose third stick closing the triangle'],
  'inch-fraction-calculator': ['Adding tape measure lengths', 'a clay tape measure laid along two clay boards joined end to end, with small fraction marks'],
  'integer-calculator': ['Positive and negative numbers', 'a clay number line with a green arrow stepping right and a red arrow stepping left from zero'],
  'multiples-calculator': ['Counting in equal jumps', 'two clay frogs hopping along a clay number track with different stride lengths, landing together on one stone'],
  'square-number-calculator': ['Numbers as squares', 'a clay square made of small tiles in a seven by seven grid beside a smaller tile square'],
  'sum-calculator': ['Adding up a list', 'a clay notepad with a column of numbers and a clay pencil underlining the total'],
  'number-comparison-calculator': ['Which number is larger', 'a clay balance scale with two clay pie slices of slightly different sizes'],
  'zero-to-sixty-calculator': ['Accelerating from standstill', 'a small clay car on a clay track with a speedometer and a stopwatch beside the start line'],
  'adding-machine': ['A running total tape', 'a clay desk adding machine with a curling paper tape of numbers'],
};
