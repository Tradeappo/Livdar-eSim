// Family maths: tool definitions (owned by its builder).
// School and everyday maths that shows the working step by step: fractions,
// quadratics, right triangles, scientific notation, Roman numerals, GCF and
// LCM, prime factors, roots, long division, ratios, percent error, completing
// the square, decimals to fractions and exponents. HOLD until the owner
// approves them. No research figures here (this repository is public).

import { schemaField as f } from '../../core.js';
import { MA_SIGFIGS } from './engines.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const common = { status: 'HOLD', researchDecision: 'RECONCILIATION_2026_12_19_VALIDATED', riskClass: 'low', batch: 24, engineId: 'EVERYDAY', family: 'maths', category: 'everyday', sourceIds: [], sources: [], cta: 'work', cta2: 'areas' };
const steps = { path: 'rows', columns: [{ path: 'step', label: 'Step', format: 'text' }, { path: 'working', label: 'Working', format: 'text' }] };
const SIDES = { exclusiveMin: 0, max: 1e6, crossCheck: true };
const COEF = { min: -1e6, max: 1e6 };
const LENGTHS = opts([['cm', 'centimetres (cm)'], ['mm', 'millimetres (mm)'], ['m', 'metres (m)'], ['km', 'kilometres (km)'], ['in', 'inches (in)'], ['ft', 'feet (ft)'], ['yd', 'yards (yd)'], ['mi', 'miles (mi)'], ['units', 'no unit']]);

export function TOOLS() {
  return [
    {
      ...common, id: 'MA001', slug: 'fraction-calculator', fn: 'maFraction',
      name: 'Fraction Calculator', line: 'Add, subtract, multiply and divide fractions',
      title: 'Fraction Calculator with Steps: Mixed Numbers Too | LIVDAR',
      description: 'Add, subtract, multiply or divide two fractions or mixed numbers. See every step, the simplified fraction, the mixed number and the decimal.',
      h1: 'Fraction calculator',
      intro: 'Type each fraction as 3/4, a mixed number as 1 1/2 (a space between the whole number and the fraction), a whole number or a decimal, then pick the operation.',
      inputs: [
        f('a', 'text', { label: 'First fraction', default: '1 1/2', maxLength: 30, hint: 'For example 3/4, 1 1/2, -2/3 or 0.75' }),
        f('op', 'select', { label: 'Operation', default: 'add', options: opts([['add', 'Add (+)'], ['subtract', 'Subtract (-)'], ['multiply', 'Multiply (x)'], ['divide', 'Divide (÷)']]) }),
        f('b', 'text', { label: 'Second fraction', default: '3/4', maxLength: 30 }),
      ],
      output: {
        headline: { path: 'result', format: 'text', label: 'Simplified result' },
        stats: [
          { path: 'mixed', format: 'text', label: 'As a mixed number' }, { path: 'decimal', format: 'text', label: 'As a decimal' },
          { path: 'repeating', format: 'text', label: 'Repeating decimal (digits in brackets repeat)' }, { path: 'percent', format: 'text', label: 'As a percentage' },
          { path: 'unsimplified', format: 'text', label: 'Before simplifying' }, { path: 'expression', format: 'text', label: 'The calculation' },
        ],
        table: steps,
      },
      answer: 'To add fractions, rewrite them over a common denominator, add the numerators and simplify. 1 1/2 + 3/4 is 3/2 + 3/4 = 6/4 + 3/4 = 9/4, which is 2 1/4 or 2.25. To divide, multiply by the reciprocal: 5/6 ÷ 1 1/4 = 5/6 x 4/5 = 20/30 = 2/3.',
      method: [
        'A mixed number w n/d becomes the improper fraction (w x d + n)/d; a decimal becomes a fraction over a power of ten.',
        'Add or subtract: a/b ± c/d over the least common denominator (LCD), the least common multiple of b and d. Multiply: (a x c)/(b x d). Divide: multiply by the reciprocal, a/b ÷ c/d = (a x d)/(b x c).',
        'Simplify by dividing the numerator and the denominator by their greatest common factor (GCF); an improper fraction is also shown as a mixed number and as a decimal, with any repeating block in brackets.',
      ],
      limits: [
        'Two fractions at a time, with whole parts, numerators and denominators up to one billion and decimals of up to 9 places.',
        'The arithmetic is exact; a repeating decimal is shown rounded to 10 places next to its exact repeating form.',
      ],
      examples: [
        { id: 'add-mixed', title: '1 1/2 + 3/4', input: { a: '1 1/2', op: 'add', b: '3/4' } },
        { id: 'divide-negative', title: '5/6 ÷ (-1 1/4)', input: { a: '5/6', op: 'divide', b: '-1 1/4' } },
        { id: 'subtract-decimal', title: '1/3 - 0.5', input: { a: '1/3', op: 'subtract', b: '0.5' } },
      ],
      related: ['decimal-to-fraction-converter', 'inches-to-fraction-calculator', 'gcf-lcm-calculator', 'percentage-calculator', 'number-comparison-calculator'],
    },
    {
      ...common, id: 'MA002', slug: 'quadratic-equation-solver', fn: 'maQuadratic',
      name: 'Quadratic Equation Solver', line: 'Roots of ax² + bx + c = 0 with steps',
      title: 'Quadratic Equation Solver with Steps and Discriminant | LIVDAR',
      description: 'Solve ax² + bx + c = 0: the discriminant, real or complex roots in exact and decimal form, the vertex and the factored form when the roots are rational.',
      h1: 'Quadratic equation solver',
      intro: 'Enter the coefficients a, b and c of ax² + bx + c = 0. Use a minus sign for negative coefficients and 0 for a missing term; with a = 0 the equation is solved as a linear one.',
      inputs: [
        f('a', 'number', { label: 'a (the x² coefficient)', default: 1, ...COEF }),
        f('b', 'number', { label: 'b (the x coefficient)', default: -5, ...COEF }),
        f('c', 'number', { label: 'c (the constant)', default: 6, ...COEF }),
      ],
      output: {
        headline: { path: 'roots', format: 'text', label: 'Roots' },
        stats: [
          { path: 'nature', format: 'text', label: 'Kind of roots' }, { path: 'discriminant', format: 'text', label: 'Discriminant D = b² - 4ac' },
          { path: 'exact', format: 'text', label: 'Exact roots' }, { path: 'factored', format: 'text', label: 'Factored form' },
          { path: 'vertex', format: 'text', label: 'Vertex (h, k)' }, { path: 'axis', format: 'text', label: 'Axis of symmetry' },
          { path: 'sum', format: 'text', label: 'Sum of the roots (-b/a)' }, { path: 'product', format: 'text', label: 'Product of the roots (c/a)' },
          { path: 'opens', format: 'text', label: 'Parabola opens' },
        ],
        table: steps,
      },
      answer: 'Work out the discriminant D = b² - 4ac, then x = (-b ± √D) / 2a. For x² - 5x + 6 = 0, D = 25 - 24 = 1, so x = (5 ± 1) / 2: x = 3 or x = 2, and the factored form is (x - 3)(x - 2). For x² - 2x - 1 = 0, D = 8 and x = 1 ± √2, about 2.414214 or -0.414214.',
      method: [
        'Discriminant D = b² - 4ac: D > 0 gives two real roots, D = 0 one repeated root, D < 0 two complex conjugate roots.',
        'Quadratic formula x = (-b ± √D) / 2a. When D is a perfect square of a fraction the roots are rational and the equation factors as a(x - x₁)(x - x₂); otherwise √D is simplified (√8 = 2√2) for the exact form.',
        'Vertex: h = -b / 2a and k = c - b² / 4a; the axis of symmetry is x = h. Sum of the roots = -b / a and product = c / a.',
      ],
      limits: [
        'Coefficients from -1,000,000 to 1,000,000. The exact radical form is given when the discriminant, scaled to whole numbers, is below about 9 x 10^15.',
        'Decimal roots are rounded to 6 decimal places, so a root shown as 0 may be a very small number.',
      ],
      examples: [
        { id: 'factorable', title: 'x² - 5x + 6 = 0', input: { a: 1, b: -5, c: 6 } },
        { id: 'irrational', title: 'x² - 2x - 1 = 0', input: { a: 1, b: -2, c: -1 } },
        { id: 'complex', title: 'x² + 2x + 5 = 0 (complex roots)', input: { a: 1, b: 2, c: 5 } },
      ],
      related: ['completing-the-square-calculator', 'square-root-calculator', 'fraction-calculator'],
    },
    {
      ...common, id: 'MA003', slug: 'pythagorean-theorem-calculator', fn: 'maPythagoras',
      name: 'Pythagorean Theorem Calculator', line: 'Missing side of a right triangle',
      title: 'Pythagorean Theorem Calculator: Find Any Side | LIVDAR',
      description: 'Find the hypotenuse or a missing leg of a right triangle with a² + b² = c², with the working, the exact root, both angles, the area and the perimeter.',
      h1: 'Pythagorean theorem calculator',
      intro: 'Pick the side you want, then enter the other two. Legs a and b meet at the right angle; the hypotenuse c is the longest side, opposite the right angle. All sides use the same unit.',
      inputs: [
        f('find', 'select', { label: 'Side to find', default: 'c', options: opts([['c', 'Hypotenuse c'], ['a', 'Leg a'], ['b', 'Leg b']]) }),
        f('a', 'number', { label: 'Leg a', default: 3, ...SIDES, hint: 'Not used when you find a' }),
        f('b', 'number', { label: 'Leg b', default: 4, ...SIDES, hint: 'Not used when you find b' }),
        f('c', 'number', { label: 'Hypotenuse c', default: 5, ...SIDES, hint: 'Not used when you find c; it must be longer than the leg you give' }),
        f('unit', 'select', { label: 'Unit', default: 'cm', options: LENGTHS, presets: Object.fromEntries(LENGTHS.map((o) => [o.value, { a: 3, b: 4, c: 5 }])) }),
      ],
      output: {
        headline: { path: 'missing', format: 'text', label: 'Missing side' },
        stats: [
          { path: 'exact', format: 'text', label: 'Exact value' }, { path: 'triple', format: 'text', label: 'Pythagorean triple' },
          { path: 'a', format: 'text', label: 'Leg a' }, { path: 'b', format: 'text', label: 'Leg b' }, { path: 'c', format: 'text', label: 'Hypotenuse c' },
          { path: 'angleA', format: 'text', label: 'Angle A (opposite a)' }, { path: 'angleB', format: 'text', label: 'Angle B (opposite b)' },
          { path: 'area', format: 'text', label: 'Area' }, { path: 'perimeter', format: 'text', label: 'Perimeter' },
        ],
        table: steps,
      },
      answer: 'In a right triangle a² + b² = c², where c is the hypotenuse. Legs of 3 and 4 cm give c = √(9 + 16) = √25 = 5 cm. To find a leg, subtract: with a hypotenuse of 13 in and a leg of 12 in, the other leg is √(169 - 144) = 5 in. Legs of 1 and 1 give c = √2, about 1.414214.',
      method: [
        'Hypotenuse c = √(a² + b²); a leg a = √(c² - b²) or b = √(c² - a²).',
        'Angle A = arctan(a / b) in degrees and angle B = 90° - A. Area = a x b / 2; perimeter = a + b + c.',
        'With whole number sides the root is simplified (√50 = 5√2); a whole number answer means the three sides form a Pythagorean triple, such as 3, 4, 5 or 5, 12, 13.',
      ],
      limits: [
        'Right triangles only. For any other triangle use the law of cosines; the theorem does not apply.',
        'Sides up to 1,000,000 in any one unit; results are rounded to 6 decimal places and angles to 2.',
      ],
      examples: [
        { id: 'hypotenuse', title: 'Hypotenuse of a 3 x 4 cm triangle', input: { find: 'c', a: 3, b: 4, unit: 'cm' } },
        { id: 'leg-inches', title: 'Missing leg: hypotenuse 13 in, leg 12 in', input: { find: 'a', b: 12, c: 13, unit: 'in' } },
        { id: 'ladder-feet', title: 'A 10 ft ladder 6 ft from the wall: how high it reaches', input: { find: 'b', a: 6, c: 10, unit: 'ft' } },
      ],
      related: ['roof-pitch-calculator', 'stair-calculator', 'square-root-calculator'],
    },
    {
      ...common, id: 'MA004', slug: 'scientific-notation-converter', fn: 'maSciNotation',
      name: 'Scientific Notation Converter', line: 'Decimal to scientific and engineering notation',
      title: 'Scientific Notation Converter with Significant Figures | LIVDAR',
      description: 'Convert a number to scientific notation, E notation and engineering notation and back to a decimal, with significant figures, rounding and SI prefixes.',
      h1: 'Scientific notation converter',
      intro: 'Type an ordinary decimal such as 0.000345 or 1,250,000, or a number in scientific notation such as 3.45e-4 or 3.45 x 10^-4. Choose how many significant figures to keep.',
      inputs: [
        f('value', 'text', { label: 'Number', default: '0.000345', maxLength: 60, hint: 'For example 0.000345, 6.022e23 or 1.5 x 10^-7' }),
        f('sigfigs', 'select', { label: 'Significant figures', default: 'keep', options: opts(MA_SIGFIGS.map((v) => [v, v === 'keep' ? 'Keep as typed' : v])) }),
        f('show', 'select', { label: 'Show first', default: 'scientific', options: opts([['scientific', 'Scientific notation'], ['decimal', 'Decimal number']]) }),
      ],
      output: {
        headline: { path: 'headline', format: 'text', label: 'Result' },
        stats: [
          { path: 'scientific', format: 'text', label: 'Scientific notation' }, { path: 'eNotation', format: 'text', label: 'E notation' },
          { path: 'engineering', format: 'text', label: 'Engineering notation' }, { path: 'siPrefix', format: 'text', label: 'With an SI prefix' },
          { path: 'decimal', format: 'text', label: 'Decimal number' }, { path: 'sigFigs', format: 'int', label: 'Significant figures' },
          { path: 'exponent', format: 'int', label: 'Exponent' },
        ],
        table: steps,
      },
      answer: 'Move the decimal point until one non zero digit is left of it and count the places: 0.000345 becomes 3.45 x 10^-4 (4 places to the right, so the exponent is -4), or 345 x 10^-6 in engineering notation. Going back, 6.022e23 is 602,200,000,000,000,000,000,000 written out, with 4 significant figures.',
      method: [
        'Scientific notation writes a number as m x 10^n with 1 ≤ |m| < 10. Moving the point left raises n by one per place; moving it right lowers n.',
        'Engineering notation uses an exponent that is a multiple of 3, which matches the SI prefixes (10^3 kilo, 10^-6 micro); E notation writes 3.45 x 10^-4 as 3.45e-4.',
        'Significant figures: every digit from the first non zero digit on. Zeros after the decimal point count (0.00120 has 3); zeros at the end of a whole number without a point are taken as not significant. Rounding is half up.',
      ],
      limits: [
        'Exponents from -1,000 to 1,000; the decimal form is written out only for exponents from -30 to 30.',
        'Whether trailing zeros of a whole number such as 1200 are significant depends on how it was measured; write 1200. or 1.200e3 to count them.',
      ],
      examples: [
        { id: 'small', title: '0.000345 in scientific notation', input: { value: '0.000345', sigfigs: 'keep', show: 'scientific' } },
        { id: 'avogadro-decimal', title: '6.022e23 written out', input: { value: '6.022e23', sigfigs: 'keep', show: 'decimal' } },
        { id: 'round-3', title: '299,792,458 to 3 significant figures', input: { value: '299,792,458', sigfigs: '3', show: 'scientific' } },
      ],
      related: ['exponent-calculator', 'data-size-converter', 'unit-converter'],
    },
    {
      ...common, id: 'MA005', slug: 'roman-numeral-converter', fn: 'maRoman',
      name: 'Roman Numeral Converter', line: 'Numbers to Roman numerals and back',
      title: 'Roman Numeral Converter: Numbers 1 to 3999 and Back | LIVDAR',
      description: 'Convert a number from 1 to 3999 into Roman numerals, or read a Roman numeral as a number, with each place value shown and invalid numerals flagged.',
      h1: 'Roman numeral converter',
      intro: 'Choose the direction, then enter a whole number from 1 to 3999 or a Roman numeral such as MCMLXXXVII. Lower case letters are accepted. The chart lists the common numerals.',
      inputs: [
        f('mode', 'select', { label: 'Convert', default: 'toRoman', options: opts([['toRoman', 'Number to Roman numerals'], ['fromRoman', 'Roman numerals to number']]) }),
        f('number', 'integer', { label: 'Number (1 to 3999)', default: 2026, min: 1, max: 3999 }),
        f('roman', 'text', { label: 'Roman numeral', default: 'MMXXVI', maxLength: 20 }),
      ],
      output: {
        headline: { path: 'headline', format: 'text', label: 'Result' },
        stats: [
          { path: 'roman', format: 'text', label: 'Roman numeral' }, { path: 'number', format: 'int', label: 'Number' },
          { path: 'expanded', format: 'text', label: 'By place value' }, { path: 'letters', format: 'int', label: 'Letters' },
        ],
        table: { path: 'chart', columns: [{ path: 'number', label: 'Number', format: 'int' }, { path: 'roman', label: 'Roman numeral chart', format: 'text' }] },
      },
      answer: 'Write each place value separately and join them: 1987 is 1000 + 900 + 80 + 7, so M + CM + LXXX + VII = MCMLXXXVII. Read a numeral by adding the symbols and subtracting one that stands before a larger one: MMXXVI is 1000 + 1000 + 10 + 10 + 5 + 1 = 2026.',
      method: [
        'Symbols: I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1000.',
        'Subtractive pairs: IV = 4, IX = 9, XL = 40, XC = 90, CD = 400, CM = 900. A symbol repeats at most three times.',
        'A Roman numeral is accepted only in this standard form, so IIII, VV, IC or MCCCC are reported as invalid.',
      ],
      limits: [
        'Standard numerals go up to 3999 (MMMCMXCIX). Larger numbers used a bar over a letter to multiply by 1000, which this tool does not write.',
        'Old inscriptions and clock faces sometimes use other forms, such as IIII for 4; they are not standard and are rejected here.',
      ],
      examples: [
        { id: 'year-1987', title: '1987 in Roman numerals', input: { mode: 'toRoman', number: 1987 } },
        { id: 'read-mmxxvi', title: 'What number is MMXXVI?', input: { mode: 'fromRoman', roman: 'MMXXVI' } },
        { id: 'largest', title: '3999, the largest standard numeral', input: { mode: 'toRoman', number: 3999 } },
      ],
      related: ['scientific-notation-converter', 'prime-factorization-calculator', 'percentage-calculator'],
    },
    {
      ...common, id: 'MA006', slug: 'gcf-lcm-calculator', fn: 'maGcfLcm',
      name: 'GCF and LCM Calculator', line: 'Greatest common factor and least common multiple',
      title: 'GCF and LCM Calculator with Prime Factors | LIVDAR',
      description: 'Find the greatest common factor (GCF, GCD) and least common multiple (LCM) of 2 to 6 whole numbers, with the prime factor working and Euclid’s steps.',
      h1: 'GCF and LCM calculator',
      intro: 'Enter 2 to 6 positive whole numbers separated by commas or spaces. The greatest common factor is also called the greatest common divisor (GCD) or highest common factor (HCF).',
      inputs: [
        f('numbers', 'text', { label: 'Numbers', default: '12, 18, 30', maxLength: 120, hint: '2 to 6 whole numbers, for example 12, 18, 30' }),
      ],
      output: {
        headline: { path: 'gcf', format: 'int', label: 'Greatest common factor (GCF)' },
        stats: [
          { path: 'lcm', format: 'text', label: 'Least common multiple (LCM)' }, { path: 'gcfWorking', format: 'text', label: 'GCF from prime factors' },
          { path: 'lcmWorking', format: 'text', label: 'LCM from prime factors' }, { path: 'coprime', format: 'text', label: 'Coprime' },
          { path: 'euclid', format: 'text', label: 'Euclid’s algorithm' },
        ],
        table: { path: 'rows', columns: [{ path: 'number', label: 'Number', format: 'text' }, { path: 'factors', label: 'Prime factors', format: 'text' }] },
      },
      answer: 'Factor each number into primes: 12 = 2² x 3, 18 = 2 x 3² and 30 = 2 x 3 x 5. The GCF takes each shared prime at its lowest power, 2 x 3 = 6; the LCM takes every prime at its highest power, 2² x 3² x 5 = 180. For two numbers, GCF x LCM equals their product: 48 and 18 have GCF 6 and LCM 144, and 6 x 144 = 48 x 18 = 864.',
      method: [
        'Each number is split into prime factors by trial division.',
        'GCF = the product of the primes shared by all the numbers, each at its lowest power. LCM = the product of every prime that appears, each at its highest power.',
        'For two numbers Euclid’s algorithm is shown too: divide the larger by the smaller and repeat with the remainder; the last non zero remainder is the GCF.',
      ],
      limits: [
        'Positive whole numbers up to one trillion (10^12), 2 to 6 at a time. The LCM is exact however large it gets.',
        'Fractions are not taken directly: to add fractions use the LCM of the denominators, which the fraction calculator does for you.',
      ],
      examples: [
        { id: 'three-numbers', title: 'GCF and LCM of 12, 18 and 30', input: { numbers: '12, 18, 30' } },
        { id: 'two-numbers', title: 'GCF and LCM of 48 and 18', input: { numbers: '48, 18' } },
        { id: 'coprime', title: '8, 9 and 25 (no common factor)', input: { numbers: '8 9 25' } },
      ],
      related: ['prime-factorization-calculator', 'fraction-calculator', 'ratio-calculator', 'multiples-calculator'],
    },
    {
      ...common, id: 'MA007', slug: 'prime-factorization-calculator', fn: 'maPrimeFactors',
      name: 'Prime Factorization Calculator', line: 'Prime factors, divisors and a prime check',
      title: 'Prime Factorization Calculator and Prime Checker | LIVDAR',
      description: 'Break a whole number up to one trillion into prime factors, in exponent form and as a division ladder, with its divisors and whether it is prime.',
      h1: 'Prime factorization calculator',
      intro: 'Enter a whole number from 2 to 1,000,000,000,000. The tool divides by the smallest prime again and again and shows every division.',
      inputs: [
        f('n', 'integer', { label: 'Whole number', default: 360, min: 2, max: 1e12 }),
      ],
      output: {
        headline: { path: 'exponentForm', format: 'text', label: 'Prime factorization' },
        stats: [
          { path: 'isPrime', format: 'text', label: 'Prime?' }, { path: 'productForm', format: 'text', label: 'As a product' },
          { path: 'divisors', format: 'int', label: 'Number of divisors' }, { path: 'sumDivisors', format: 'int', label: 'Sum of all divisors' },
          { path: 'distinct', format: 'int', label: 'Distinct prime factors' }, { path: 'smallest', format: 'int', label: 'Smallest prime factor' },
          { path: 'largest', format: 'int', label: 'Largest prime factor' }, { path: 'divisorList', format: 'text', label: 'All divisors' },
        ],
        table: { path: 'rows', columns: [{ path: 'number', label: 'Number', format: 'text' }, { path: 'prime', label: 'Divide by', format: 'text' }, { path: 'quotient', label: 'Result', format: 'text' }] },
      },
      answer: 'Divide by the smallest prime that goes in, again and again: 360 ÷ 2 = 180, ÷ 2 = 90, ÷ 2 = 45, ÷ 3 = 15, ÷ 3 = 5, ÷ 5 = 1, so 360 = 2³ x 3² x 5. It has (3 + 1) x (2 + 1) x (1 + 1) = 24 divisors. 97 has no prime factor up to √97 ≈ 9.8, so 97 is prime.',
      method: [
        'Trial division: divide by 2, then 3, then 5, 7, 11 and so on while the divisor squared is not larger than what is left; anything left above 1 is itself prime.',
        'For n = p₁^e₁ x p₂^e₂ x ..., the number of divisors is (e₁ + 1)(e₂ + 1)... and their sum is the product of (1 + p + ... + p^e) over the primes.',
        'A number is prime when its only factor is itself, which means it has exactly 2 divisors.',
      ],
      limits: [
        'Whole numbers from 2 to one trillion (10^12). The full list of divisors is shown when there are 64 or fewer.',
        '1 is neither prime nor composite and has no prime factors, so the tool starts at 2.',
      ],
      examples: [
        { id: 'composite', title: 'Prime factors of 360', input: { n: 360 } },
        { id: 'prime', title: 'Is 97 prime?', input: { n: 97 } },
        { id: 'large', title: 'Prime factors of 1,234,567,890', input: { n: 1234567890 } },
      ],
      related: ['gcf-lcm-calculator', 'square-root-calculator', 'exponent-calculator'],
    },
    {
      ...common, id: 'MA008', slug: 'square-root-calculator', fn: 'maRoot',
      name: 'Square Root Calculator', line: 'Square, cube and n-th roots, simplified',
      title: 'Square Root Calculator: Simplify Radicals, Cube Roots | LIVDAR',
      description: 'Square root, cube root or any root up to the 20th of a number, with the simplified radical form for whole numbers (√72 = 6√2) and the working.',
      h1: 'Square root calculator',
      intro: 'Enter a number and the root you want: 2 for a square root, 3 for a cube root, or any index up to 20. Whole numbers are also written in simplified radical form.',
      inputs: [
        f('x', 'number', { label: 'Number', default: 72, min: -1e12, max: 1e12, crossCheck: true, hint: 'A negative number has a real root only for an odd index; its square root is imaginary' }),
        f('n', 'integer', { label: 'Root (index)', default: 2, min: 2, max: 20, hint: '2 = square root, 3 = cube root' }),
      ],
      output: {
        headline: { path: 'root', format: 'text', label: 'Root' },
        stats: [
          { path: 'simplified', format: 'text', label: 'Simplified radical form' }, { path: 'perfect', format: 'text', label: 'Perfect power?' },
          { path: 'between', format: 'text', label: 'Lies between' }, { path: 'sqrt', format: 'text', label: 'Square root' },
          { path: 'cbrt', format: 'text', label: 'Cube root' }, { path: 'asPower', format: 'text', label: 'As a power' },
        ],
        table: steps,
      },
      answer: 'Factor the number and take each pair of equal factors out of the square root: 72 = 2³ x 3² = (2 x 3)² x 2, so √72 = 6√2 ≈ 8.485281374. For a cube root take groups of three: ∛72 = 2∛9 ≈ 4.160167646. 144 is a perfect square, so √144 = 12 exactly.',
      method: [
        'The n-th root of x is the number r with r^n = x, the same as x^(1/n).',
        'Simplified radical form: write x as a product of prime powers p^e; each p^e gives p^(e ÷ n, rounded down) outside the root and p^(the remainder) inside.',
        'An odd root of a negative number is negative (∛-8 = -2). The square root of a negative number is imaginary: √-16 = 4i.',
      ],
      limits: [
        'Numbers from -10^12 to 10^12 and roots up to the 20th. The simplified form is given for whole numbers; decimals get the decimal root only.',
        'Decimal roots are rounded to 10 significant digits. Even roots above the square root of a negative number are not real and are rejected.',
      ],
      examples: [
        { id: 'sqrt-72', title: 'Square root of 72', input: { x: 72, n: 2 } },
        { id: 'cbrt-negative', title: 'Cube root of -72', input: { x: -72, n: 3 } },
        { id: 'perfect', title: 'Square root of 144', input: { x: 144, n: 2 } },
      ],
      related: ['exponent-calculator', 'pythagorean-theorem-calculator', 'prime-factorization-calculator', 'square-number-calculator'],
    },
    {
      ...common, id: 'MA009', slug: 'long-division-calculator', fn: 'maLongDivision',
      name: 'Long Division Calculator', line: 'Quotient, remainder and every step',
      title: 'Long Division Calculator with Remainders and Steps | LIVDAR',
      description: 'Divide one whole number by another the long division way: the quotient, the remainder, decimal places and a table of every divide, multiply and subtract.',
      h1: 'Long division calculator',
      intro: 'Enter the dividend (the number being divided) and the divisor. Leave decimal places at 0 for a quotient and remainder, or carry on into decimals.',
      inputs: [
        f('dividend', 'integer', { label: 'Dividend', default: 723, min: 0, max: 1e12 }),
        f('divisor', 'integer', { label: 'Divisor', default: 5, min: 1, max: 1e9 }),
        f('places', 'integer', { label: 'Decimal places', default: 0, min: 0, max: 10, hint: '0 gives a remainder' }),
      ],
      output: {
        headline: { path: 'headline', format: 'text', label: 'Answer' },
        stats: [
          { path: 'quotient', format: 'int', label: 'Quotient' }, { path: 'remainder', format: 'int', label: 'Remainder' },
          { path: 'mixed', format: 'text', label: 'As a mixed number' }, { path: 'decimal', format: 'text', label: 'Exact decimal (brackets repeat)' },
          { path: 'check', format: 'text', label: 'Check' },
        ],
        table: { path: 'rows', columns: [{ path: 'step', label: 'Step', format: 'int' }, { path: 'number', label: 'Bring down to get', format: 'int' }, { path: 'fits', label: 'Quotient digit', format: 'int' }, { path: 'subtract', label: 'Multiply', format: 'text' }, { path: 'remainder', label: 'Subtract: remainder', format: 'int' }] },
      },
      answer: 'Divide digit by digit from the left. For 723 ÷ 5: 7 ÷ 5 = 1 remainder 2; bring down 2 to make 22, 22 ÷ 5 = 4 remainder 2; bring down 3 to make 23, 23 ÷ 5 = 4 remainder 3. So 723 ÷ 5 = 144 R 3, which is 144 3/5 or 144.6. Check: 144 x 5 + 3 = 723.',
      method: [
        'Divide: how many times the divisor fits into the number so far. Multiply that digit by the divisor. Subtract to get the remainder. Bring down the next digit and repeat.',
        'For decimal places, write a decimal point after the quotient and keep bringing down zeros. The digits are not rounded.',
        'Check: quotient x divisor + remainder = dividend. The exact decimal shows a repeating block in brackets, 100 ÷ 3 = 33.(3).',
      ],
      limits: [
        'Whole numbers only: dividends up to one trillion and divisors up to one billion, with up to 10 decimal places.',
        'Leading steps where the divisor does not yet fit are skipped, as written on paper.',
      ],
      examples: [
        { id: 'remainder', title: '723 ÷ 5 with a remainder', input: { dividend: 723, divisor: 5, places: 0 } },
        { id: 'decimals', title: '100 ÷ 3 to 2 decimal places', input: { dividend: 100, divisor: 3, places: 2 } },
        { id: 'two-digit', title: '4,567 ÷ 12', input: { dividend: 4567, divisor: 12, places: 0 } },
      ],
      related: ['fraction-calculator', 'decimal-to-fraction-converter', 'percentage-calculator'],
    },
    {
      ...common, id: 'MA010', slug: 'ratio-calculator', fn: 'maRatio',
      name: 'Ratio Calculator', line: 'Simplify, solve or share out a ratio',
      title: 'Ratio Calculator: Simplify, Solve Proportions, Share | LIVDAR',
      description: 'Simplify a ratio such as 12 : 18, solve a proportion A : B = C : x, or split a total in a given ratio, with the working and each part as a percentage.',
      h1: 'Ratio calculator',
      intro: 'Pick what you need: simplify A : B, find the missing term of A : B = C : x, or share a total in the ratio A : B. Decimals such as 1.5 : 2.5 are fine.',
      inputs: [
        f('mode', 'select', { label: 'What to do', default: 'simplify', options: opts([['simplify', 'Simplify A : B'], ['solve', 'Solve A : B = C : x'], ['scale', 'Share a total in A : B']]) }),
        f('a', 'number', { label: 'A', default: 12, exclusiveMin: 0, max: 1e9 }),
        f('b', 'number', { label: 'B', default: 18, exclusiveMin: 0, max: 1e9 }),
        f('c', 'number', { label: 'C (to solve a proportion)', default: 10, exclusiveMin: 0, max: 1e9 }),
        f('total', 'number', { label: 'Total (to share out)', default: 100, exclusiveMin: 0, max: 1e9 }),
      ],
      output: {
        headline: { path: 'headline', format: 'text', label: 'Result' },
        stats: [
          { path: 'simplified', format: 'text', label: 'Simplest form' }, { path: 'unit', format: 'text', label: 'As a unit ratio' },
          { path: 'shares', format: 'text', label: 'As percentages' }, { path: 'x', format: 'text', label: 'Missing term x' },
          { path: 'onePart', format: 'text', label: 'One part is worth' }, { path: 'partA', format: 'text', label: 'Share for A' },
          { path: 'partB', format: 'text', label: 'Share for B' },
        ],
        table: steps,
      },
      answer: 'Divide both terms by their greatest common factor: 12 : 18 simplifies to 2 : 3 (dividing by 6). To solve 2 : 3 = 10 : x, cross multiply: x = 3 x 10 / 2 = 15. To share 100 in the ratio 2 : 3, one part is 100 / 5 = 20, so the shares are 40 and 60.',
      method: [
        'Simplify: clear decimals by multiplying both terms by the same power of ten, then divide both by their GCF.',
        'Proportion A : B = C : x means A / B = C / x, so x = B x C / A (cross multiplication).',
        'Share a total T in A : B: one part = T / (A + B); the shares are A x one part and B x one part. Percentages = A / (A + B) and B / (A + B).',
      ],
      limits: [
        'Two positive terms in the same unit; to compare quantities in different units convert them first.',
        'Results are rounded to 6 decimal places; shares of money may need rounding to the cent so they still add up to the total.',
      ],
      examples: [
        { id: 'simplify', title: 'Simplify 12 : 18', input: { mode: 'simplify', a: 12, b: 18 } },
        { id: 'proportion', title: 'Solve 2 : 3 = 10 : x', input: { mode: 'solve', a: 2, b: 3, c: 10 } },
        { id: 'share', title: 'Share 100 in the ratio 2 : 3', input: { mode: 'scale', a: 2, b: 3, total: 100 } },
      ],
      related: ['percentage-calculator', 'fraction-calculator', 'gcf-lcm-calculator'],
    },
    {
      ...common, id: 'MA011', slug: 'percent-error-calculator', fn: 'maPercentError',
      name: 'Percent Error Calculator', line: 'Percent, absolute and relative error',
      title: 'Percent Error Calculator: Measured vs True Value | LIVDAR',
      description: 'Percent error between a measured or estimated value and the true value, with the absolute and relative error, the sign and the working step by step.',
      h1: 'Percent error calculator',
      intro: 'Enter your measured, experimental or estimated value and the true (accepted or theoretical) value it should match.',
      inputs: [
        f('measured', 'number', { label: 'Measured value', default: 52, min: -1e12, max: 1e12 }),
        f('actual', 'number', { label: 'True value', default: 50, min: -1e12, max: 1e12, hint: 'It cannot be 0' }),
      ],
      output: {
        headline: { path: 'percentError', format: 'pct', label: 'Percent error' },
        stats: [
          { path: 'signed', format: 'text', label: 'Signed error' }, { path: 'direction', format: 'text', label: 'Measured value is' },
          { path: 'absolute', format: 'text', label: 'Absolute error' }, { path: 'relative', format: 'text', label: 'Relative error' },
        ],
        table: steps,
      },
      answer: 'Percent error = |measured - true| / |true| x 100. A measured 52 against a true value of 50 gives |52 - 50| / 50 x 100 = 4%. Measuring gravity as 9.6 m/s² against the accepted 9.81 m/s² is an absolute error of 0.21 and a percent error of about 2.14%, below the true value.',
      method: [
        'Absolute error = |measured - true value|.',
        'Relative error = absolute error / |true value|; percent error = relative error x 100.',
        'The signed error (measured - true) / |true| x 100 keeps the direction: positive when the measurement is too high, negative when too low.',
      ],
      limits: [
        'The true value cannot be 0, because the error is divided by it; for values near 0 the percent error grows very large.',
        'Percent error compares one value with a known reference. Comparing two measurements with no reference calls for the percent difference instead.',
      ],
      examples: [
        { id: 'above', title: 'Measured 52, true value 50', input: { measured: 52, actual: 50 } },
        { id: 'gravity', title: 'Gravity measured as 9.6 m/s² (true 9.81)', input: { measured: 9.6, actual: 9.81 } },
        { id: 'estimate', title: 'Estimated 1,150 people, counted 1,240', input: { measured: 1150, actual: 1240 } },
      ],
      related: ['percentage-calculator', 'scientific-notation-converter', 'ratio-calculator'],
    },
    {
      ...common, id: 'MA012', slug: 'completing-the-square-calculator', fn: 'maCompleteSquare',
      name: 'Completing the Square Calculator', line: 'Vertex form a(x - h)² + k with steps',
      title: 'Completing the Square Calculator: Vertex Form Steps | LIVDAR',
      description: 'Rewrite ax² + bx + c as a(x - h)² + k by completing the square, step by step, with the vertex, the axis of symmetry and the roots it gives.',
      h1: 'Completing the square calculator',
      intro: 'Enter a, b and c of ax² + bx + c. The tool factors out a, adds and subtracts the square of half the x coefficient and collects the constant.',
      inputs: [
        f('a', 'number', { label: 'a (the x² coefficient, not 0)', default: 2, ...COEF }),
        f('b', 'number', { label: 'b (the x coefficient)', default: 6, ...COEF }),
        f('c', 'number', { label: 'c (the constant)', default: 1, ...COEF }),
      ],
      output: {
        headline: { path: 'vertexForm', format: 'text', label: 'Vertex form' },
        stats: [
          { path: 'fractionForm', format: 'text', label: 'With fractions' }, { path: 'vertex', format: 'text', label: 'Vertex (h, k)' },
          { path: 'axis', format: 'text', label: 'Axis of symmetry' }, { path: 'extreme', format: 'text', label: 'Minimum or maximum' },
          { path: 'roots', format: 'text', label: 'Roots' },
        ],
        table: steps,
      },
      answer: 'Factor a out of the x terms, add and subtract the square of half the x coefficient, then collect the constant: 2x² + 6x + 1 = 2(x² + 3x) + 1 = 2(x² + 3x + 2.25 - 2.25) + 1 = 2(x + 1.5)² - 3.5. The vertex is (-1.5, -3.5). x² - 4x + 7 = (x - 2)² + 3 has no real roots, because (x - 2)² cannot be -3.',
      method: [
        'ax² + bx + c = a(x² + (b/a)x) + c. Half of b/a, squared, is b² / 4a²; adding and subtracting it inside the bracket makes a perfect square.',
        'The result is a(x - h)² + k with h = -b / 2a and k = c - b² / 4a, worked out as exact fractions.',
        'The vertex (h, k) is the minimum when a > 0 and the maximum when a < 0. Setting a(x - h)² + k = 0 gives x = h ± √(-k / a), real only when -k / a ≥ 0.',
      ],
      limits: [
        'a must not be 0, since then there is no square to complete. Coefficients from -1,000,000 to 1,000,000.',
        'Values that do not end within 6 decimal places are shown as fractions or rounded decimals; the fraction form is given next to the decimal one.',
      ],
      examples: [
        { id: 'a-two', title: '2x² + 6x + 1', input: { a: 2, b: 6, c: 1 } },
        { id: 'no-roots', title: 'x² - 4x + 7', input: { a: 1, b: -4, c: 7 } },
        { id: 'negative-a', title: '-x² + 5x - 4', input: { a: -1, b: 5, c: -4 } },
      ],
      related: ['quadratic-equation-solver', 'square-root-calculator', 'fraction-calculator'],
    },
    {
      ...common, id: 'MA013', slug: 'decimal-to-fraction-converter', fn: 'maDecimalToFraction',
      name: 'Decimal to Fraction Converter', line: 'Exact fraction of a decimal, repeating too',
      title: 'Decimal to Fraction Converter: Repeating Decimals Too | LIVDAR',
      description: 'Turn a decimal into an exact fraction in lowest terms and a mixed number, including repeating decimals such as 0.1666..., with the working shown.',
      h1: 'Decimal to fraction converter',
      intro: 'Type the decimal. For a repeating decimal type the part before the repeat, then the digits that repeat in the second box: 0.1666... is 0.1 with 6 repeating. You can also write it as 0.1(6).',
      inputs: [
        f('decimal', 'text', { label: 'Decimal', default: '0.625', maxLength: 30, hint: 'For example 0.625, 2.75 or 0.1(6)' }),
        f('repeat', 'text', { label: 'Repeating digits (optional)', required: false, maxLength: 9, hint: 'For 0.333... type 0 above and 3 here' }),
      ],
      output: {
        headline: { path: 'fraction', format: 'text', label: 'Fraction in lowest terms' },
        stats: [
          { path: 'mixed', format: 'text', label: 'As a mixed number' }, { path: 'decimal', format: 'text', label: 'Decimal (brackets repeat)' },
          { path: 'percent', format: 'text', label: 'As a percentage' }, { path: 'unsimplified', format: 'text', label: 'Before simplifying' },
          { path: 'gcf', format: 'int', label: 'Divided by the GCF' },
        ],
        table: steps,
      },
      answer: 'Write the decimal over a power of ten and simplify: 0.625 = 625/1000, and dividing both by 125 gives 5/8. For a repeating decimal, multiply to line up the repeats and subtract: x = 0.1666..., 100x = 16.66... and 10x = 1.66..., so 90x = 15 and x = 15/90 = 1/6.',
      method: [
        'A decimal with d places = the digits without the point / 10^d, then divided by the greatest common factor of the two.',
        'A repeating decimal with f digits before the repeat and a block of r repeating digits: x x 10^(f + r) - x x 10^f cancels the repeating tail, so x = (all digits through one block - the digits before the block) / (10^f x (10^r - 1)).',
        'An improper fraction is also written as a mixed number.',
      ],
      limits: [
        'Up to 12 digits before and after the point and a repeating block of up to 9 digits. The conversion is exact.',
        'To round a measurement to the nearest 1/16 inch instead of an exact fraction, use the inches to fraction calculator.',
      ],
      examples: [
        { id: 'terminating', title: '0.625 as a fraction', input: { decimal: '0.625' } },
        { id: 'repeating', title: '0.1666... (6 repeating)', input: { decimal: '0.1', repeat: '6' } },
        { id: 'mixed', title: '2.375 as a mixed number', input: { decimal: '2.375' } },
      ],
      related: ['fraction-calculator', 'inches-to-fraction-calculator', 'percentage-calculator'],
    },
    {
      ...common, id: 'MA014', slug: 'exponent-calculator', fn: 'maExponent',
      name: 'Exponent Calculator', line: 'Powers with negative and fractional exponents',
      title: 'Exponent Calculator: Negative and Fractional Powers | LIVDAR',
      description: 'Raise a number to any power, including negative exponents (2^-3) and fractional ones (8^(2/3)), with exact results, scientific notation and the steps.',
      h1: 'Exponent calculator',
      intro: 'Enter the base and the exponent. The exponent can be a whole number, a decimal such as 2.5 or a fraction such as 2/3.',
      inputs: [
        f('base', 'number', { label: 'Base', default: 2, min: -1e6, max: 1e6 }),
        f('exponent', 'text', { label: 'Exponent', default: '10', maxLength: 20, hint: 'For example 10, -3, 0.5 or 2/3' }),
      ],
      output: {
        headline: { path: 'result', format: 'text', label: 'Result' },
        stats: [
          { path: 'scientific', format: 'text', label: 'Scientific notation' }, { path: 'exact', format: 'text', label: 'Exact value' },
          { path: 'digits', format: 'int', label: 'Digits in the result' }, { path: 'expanded', format: 'text', label: 'Written out' },
        ],
        table: steps,
      },
      answer: 'Multiply the base by itself as many times as the exponent says: 2^10 = 1,024. A negative exponent is the reciprocal, 2^-3 = 1/8 = 0.125, and a fractional exponent is a root then a power: 8^(2/3) = (∛8)^2 = 2^2 = 4. 1.05^30 = 4.321942375, how many times 1 grows in 30 years at 5% a year.',
      method: [
        'a^n for a whole n multiplies a by itself n times; a^0 = 1; a^-n = 1 / a^n.',
        'a^(p/q) = (q-th root of a)^p, so a^0.5 is the square root. A decimal exponent is turned into a fraction first (2.5 = 5/2).',
        'Whole results of a whole base are worked out exactly, digit by digit; others are rounded to 10 significant digits. Very large results are given in scientific notation from logarithms.',
      ],
      limits: [
        'Real results only: a negative base with an even root in the exponent, such as (-4)^0.5, has no real value. 0 to a negative power is undefined.',
        'Bases from -1,000,000 to 1,000,000 and exponents from -10,000 to 10,000; exact digits are written out up to 120 digits.',
      ],
      examples: [
        { id: 'power-of-two', title: '2 to the power 10', input: { base: 2, exponent: '10' } },
        { id: 'negative', title: '2 to the power -3', input: { base: 2, exponent: '-3' } },
        { id: 'fractional', title: '8 to the power 2/3', input: { base: 8, exponent: '2/3' } },
      ],
      related: ['scientific-notation-converter', 'square-root-calculator', 'percentage-calculator'],
    },
  ];
}

export const ART = {
  'fraction-calculator': ['Adding fractions', 'a round pie cut into quarters beside a pie cut into halves, one slice lifted out, a small clay fork'],
  'quadratic-equation-solver': ['Solving a quadratic', 'a smooth U shaped parabola arch made of clay crossing a flat ground line at two points, two small flags at the crossings'],
  'pythagorean-theorem-calculator': ['Right triangle sides', 'a right triangle made of clay with a small square block on each side, a ladder leaning on a wall nearby'],
  'scientific-notation-converter': ['Very big and very small numbers', 'a tiny clay atom next to a large clay planet with rings, a magnifying glass between them'],
  'roman-numeral-converter': ['Roman numerals', 'a small stone clay arch with columns, a sundial and a laurel wreath'],
  'gcf-lcm-calculator': ['Common factors and multiples', 'two stacks of clay building blocks of different heights lined up with a common height marked by a ribbon'],
  'prime-factorization-calculator': ['Breaking a number into primes', 'a clay tree whose branches split into round fruit of three different colours'],
  'square-root-calculator': ['Square roots', 'a square garden plot of clay tiles with a tree root growing below it'],
  'long-division-calculator': ['Sharing equally', 'a pile of clay coins being shared into five equal small piles with a few left over'],
  'ratio-calculator': ['Ratios and proportions', 'a balance scale with two blue blocks on one side and three orange blocks on the other, a mixing jug'],
  'percent-error-calculator': ['Measurement error', 'a clay ruler and a beaker with a liquid level slightly off a marked line, a small target with a dart near the centre'],
  'completing-the-square-calculator': ['Completing the square', 'a large clay square missing one small corner piece, the small square piece floating beside it ready to fit'],
  'decimal-to-fraction-converter': ['Decimals into fractions', 'a chocolate bar split into eight pieces with five pieces set apart, a dotted measuring tape'],
  'exponent-calculator': ['Powers and growth', 'a stack of clay cubes doubling in height from one step to the next like a staircase'],
};
