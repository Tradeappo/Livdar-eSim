// Family algebra: tool definitions (owned by its builder).
// Calculators that show their working: a scientific calculator, logarithms,
// trigonometry, rounding, significant figures, big integers, long
// multiplication, expanded form, matrices and cubic equations. HOLD until the
// owner approves them. No research figures here (this repository is public).

import { schemaField as f } from '../../core.js';
import { AL_SF_ROUND } from './engines.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const common = { status: 'HOLD', researchDecision: 'RECONCILIATION_2026_12_19_VALIDATED', riskClass: 'low', batch: 25, engineId: 'EVERYDAY', family: 'algebra', category: 'everyday', sourceIds: [], sources: [], cta: 'work', cta2: 'areas' };
const steps = { path: 'rows', columns: [{ path: 'step', label: 'Step', format: 'text' }, { path: 'working', label: 'Working', format: 'text' }] };
const COEF = { min: -1e6, max: 1e6 };
const ROUND_MODES = opts([
  ['halfUp', 'Half up (school rounding: 5 rounds away from zero)'], ['halfDown', 'Half down (5 rounds toward zero)'],
  ['halfEven', 'Half even (bankers rounding)'], ['ceiling', 'Up (ceiling, toward plus infinity)'], ['floor', 'Floor (toward minus infinity)'],
  ['truncate', 'Down (truncate, toward zero)'], ['away', 'Away from zero (always up in size)'],
]);
const TRIG_FNS = opts([['sin', 'sin (inverse: arcsin)'], ['cos', 'cos (inverse: arccos)'], ['tan', 'tan (inverse: arctan)'], ['csc', 'csc (inverse: arccsc)'], ['sec', 'sec (inverse: arcsec)'], ['cot', 'cot (inverse: arccot)']]);

export function TOOLS() {
  return [
    {
      ...common, id: 'AL001', slug: 'scientific-calculator', fn: 'alScientific',
      name: 'Scientific Calculator', line: 'Type an expression, see each step',
      title: 'Scientific Calculator with Steps: Powers, Logs, Trig | LIVDAR',
      description: 'Type a whole expression with brackets, powers, roots, factorials, logs and trig in degrees or radians. See how it is read and each step in order.',
      h1: 'Scientific calculator',
      intro: 'Type the expression as you would write it, for example 2 x (3 + 4)^2 / sqrt(16). Use ^ for powers, ! for factorials, % for percent, pi and e for the constants and a point for decimals.',
      inputs: [
        f('expr', 'text', { label: 'Expression', default: '2 x (3 + 4)^2 / sqrt(16)', maxLength: 200, keypad: true, hint: 'Functions: sqrt, cbrt, abs, ln, log, log2, exp, sin, cos, tan, asin, acos, atan' }),
        f('angle', 'select', { label: 'Angles in', default: 'deg', options: opts([['deg', 'Degrees'], ['rad', 'Radians']]) }),
      ],
      output: {
        // numText: a number written by the engine as text, shown with the
        // reader's decimal and group separators on localized pages.
        headline: { path: 'result', format: 'numText', label: 'Result' },
        stats: [
          { path: 'readAs', format: 'numText', label: 'Read as' }, { path: 'scientific', format: 'numText', label: 'Scientific notation' },
          { path: 'fraction', format: 'text', label: 'As a fraction' }, { path: 'angles', format: 'term', label: 'Angles in' },
          { path: 'operations', format: 'int', label: 'Operations' }, { path: 'postfix', format: 'numText', label: 'Postfix (reverse Polish) order' },
        ],
        table: { path: 'rows', columns: [{ path: 'step', label: 'Step', format: 'text' }, { path: 'op', label: 'Operation', format: 'numText' }, { path: 'value', label: 'Result', format: 'numText' }] },
      },
      terms: { Degrees: 'Degrees', Radians: 'Radians' },
      answer: 'The expression is worked out in the order of operations: brackets, then powers, then multiplication and division, then addition and subtraction. 2 x (3 + 4)^2 / sqrt(16) is 2 x 49 / 4 = 24.5. In degrees sin(30) + cos(60) = 0.5 + 0.5 = 1, and 5! / (2! x 3!) = 120 / 12 = 10.',
      method: [
        'The text is split into numbers, names and operators and read by a hand-written parser; nothing is run as code. Powers are read right to left (2^3^2 = 2^9) and a leading minus applies after the power (-2^2 = -4).',
        'A number written next to a bracket, a constant or a function is multiplied (2pi, 3(4 + 1)); x% means x / 100 and n! is 1 x 2 x ... x n.',
        'Each operation is done in the order the parser found it and listed with its result; the result is shown to 12 significant digits, with a short fraction when one matches.',
      ],
      limits: [
        'Real numbers only: the square root of a negative number, the log of zero or arcsin(2) is refused rather than given as a complex number. A negative number to a fractional power is refused; use cbrt for cube roots.',
        'Calculations use double precision, about 15 to 16 significant digits, so the last digits of very long results can differ from exact arithmetic. Factorials go up to 170!.',
      ],
      examples: [
        { id: 'order-of-operations', title: '2 x (3 + 4)^2 / sqrt(16)', input: { expr: '2 x (3 + 4)^2 / sqrt(16)', angle: 'deg' } },
        { id: 'trig-degrees', title: 'sin(30) + cos(60) in degrees', input: { expr: 'sin(30) + cos(60)', angle: 'deg' } },
        { id: 'factorials', title: '5! / (2! x 3!), the number of ways to pick 2 of 5', input: { expr: '5! / (2! x 3!)', angle: 'deg' } },
      ],
      related: ['percentage-calculator', 'exponent-calculator', 'square-root-calculator', 'fraction-calculator'],
    },
    {
      ...common, id: 'AL002', slug: 'log-calculator', fn: 'alLog',
      name: 'Log Calculator', line: 'Logarithm in any base, antilog and base',
      title: 'Log Calculator: Any Base, ln, log2 and Change of Base | LIVDAR',
      description: 'Find log_b(x) in base 10, e, 2 or any base with the change of base working, solve b^y = x for x or for the base, and see ln, log and log2 together.',
      h1: 'Log calculator',
      intro: 'A logarithm answers the question "to what power must b be raised to give x?". Pick what you want to find, the base, then enter the numbers you know.',
      inputs: [
        f('mode', 'select', { label: 'Find', default: 'log', options: opts([['log', 'The logarithm y = log_b(x)'], ['power', 'The number x = b^y (antilog)'], ['base', 'The base b from b^y = x']]) }),
        f('base', 'select', { label: 'Base b', default: '10', options: opts([['10', 'Base 10 (common log)'], ['e', 'Base e (natural log, ln)'], ['2', 'Base 2 (binary log)'], ['custom', 'Another base']]), hint: 'Not used when you find the base' }),
        f('customBase', 'number', { label: 'Your base', default: 3, exclusiveMin: 0, max: 1e6, hint: 'Used with Another base; any positive number except 1' }),
        f('x', 'number', { label: 'Number x', default: 1000, exclusiveMin: 0, max: 1e15, hint: 'Not used when you find x' }),
        f('y', 'number', { label: 'Exponent y', default: 3, min: -1000, max: 1000, hint: 'Not used when you find the logarithm' }),
      ],
      output: {
        headline: { path: 'headline', format: 'text', label: 'Result' },
        stats: [
          { path: 'value', format: 'text', label: 'Value' }, { path: 'exponential', format: 'text', label: 'Exponential form' },
          { path: 'logForm', format: 'text', label: 'Logarithm form' }, { path: 'changeOfBase', format: 'text', label: 'Change of base' },
          { path: 'ln', format: 'text', label: 'Natural log ln(x)' }, { path: 'log10', format: 'text', label: 'Common log log(x)' },
          { path: 'log2', format: 'text', label: 'Binary log log2(x)' }, { path: 'characteristic', format: 'text', label: 'Characteristic and mantissa' },
        ],
        table: steps,
      },
      answer: 'log_b(x) is the power y for which b^y = x: log_10(1000) = 3 because 10^3 = 1000. For any base use the change of base rule log_b(x) = ln(x) / ln(b): log_3(81) = 4.394449 / 1.098612 = 4. The antilog goes back: 2^10 = 1,024.',
      method: [
        'log_b(x) = y means b^y = x; base 10 is written log, base e (2.718281828...) is ln and base 2 is log2.',
        'Change of base: log_b(x) = ln(x) / ln(b), which works for any positive base b other than 1.',
        'The antilog is x = b^y; the base from b^y = x is b = x^(1/y), worked out as e^(ln(x) / y). For base 10 the characteristic is the whole part of log(x) and the mantissa the decimal part.',
      ],
      limits: [
        'Real logarithms only: x and the base must be positive and the base cannot be 1. Exponents from -1,000 to 1,000.',
        'Results are rounded to 12 significant digits; results beyond about 10^300 are written in scientific notation from their logarithm.',
      ],
      examples: [
        { id: 'common-log', title: 'log of 1000 in base 10', input: { mode: 'log', base: '10', x: 1000 } },
        { id: 'base-3', title: 'log base 3 of 81', input: { mode: 'log', base: 'custom', customBase: 3, x: 81 } },
        { id: 'antilog', title: '2 to the power 10', input: { mode: 'power', base: '2', y: 10 } },
      ],
      related: ['exponent-calculator', 'scientific-notation-converter', 'scientific-calculator'],
    },
    {
      ...common, id: 'AL003', slug: 'trig-calculator', fn: 'alTrig',
      name: 'Trig Calculator', line: 'Sine, cosine, tangent and their inverses',
      title: 'Trig Calculator: sin, cos, tan, Exact Values, Inverses | LIVDAR',
      description: 'Find sin, cos, tan, csc, sec and cot of an angle in degrees, radians or gradians, with exact values, the quadrant and the reference angle, or invert a value.',
      h1: 'Trigonometry calculator',
      intro: 'Pick the function, then enter an angle (a number or an expression such as pi/6) or, for the inverse, a value such as 0.5 or sqrt(3)/2. All six functions are shown at once.',
      inputs: [
        f('mode', 'select', { label: 'Find', default: 'angle', options: opts([['angle', 'Functions of an angle'], ['inverse', 'The angle from a value (inverse function)']]) }),
        f('fn', 'select', { label: 'Function', default: 'sin', options: TRIG_FNS }),
        f('angle', 'text', { label: 'Angle', default: '30', maxLength: 60, hint: 'For example 30, -210, pi/6 or 3pi/4' }),
        f('unit', 'select', { label: 'Angle unit', default: 'deg', options: opts([['deg', 'Degrees (°)'], ['rad', 'Radians'], ['grad', 'Gradians (grad)']]), presets: { deg: { angle: '30' }, rad: { angle: 'pi/6' }, grad: { angle: '50' } } }),
        f('value', 'text', { label: 'Value (for the inverse)', default: '0.5', maxLength: 60, hint: 'For example 0.5, -1 or sqrt(3)/2' }),
      ],
      output: {
        headline: { path: 'headline', format: 'text', label: 'Result' },
        stats: [
          { path: 'degrees', format: 'text', label: 'Degrees' }, { path: 'radians', format: 'text', label: 'Radians' }, { path: 'gradians', format: 'text', label: 'Gradians' },
          { path: 'coterminal', format: 'text', label: 'Same angle from 0° to 360°' }, { path: 'quadrant', format: 'text', label: 'Quadrant' }, { path: 'reference', format: 'text', label: 'Reference angle' },
          { path: 'sin', format: 'text', label: 'sin' }, { path: 'cos', format: 'text', label: 'cos' }, { path: 'tan', format: 'text', label: 'tan' },
          { path: 'csc', format: 'text', label: 'csc = 1 / sin' }, { path: 'sec', format: 'text', label: 'sec = 1 / cos' }, { path: 'cot', format: 'text', label: 'cot = 1 / tan' },
          { path: 'range', format: 'text', label: 'Principal value' }, { path: 'solutions', format: 'text', label: 'Solutions from 0° to 360°' }, { path: 'general', format: 'text', label: 'All solutions' },
        ],
        table: { path: 'rows', columns: [{ path: 'fn', label: 'Function', format: 'text' }, { path: 'value', label: 'Value', format: 'text' }, { path: 'exact', label: 'Exact value', format: 'text' }] },
      },
      answer: 'sin(30°) = 1/2, cos(30°) = √3/2 ≈ 0.866025 and tan(30°) = √3/3 ≈ 0.57735; 30° is π/6 radians. For 135° the reference angle is 45° in quadrant II, so tan(135°) = -1. Going back, arcsin(0.5) = 30°, and sin is also 0.5 at 150°.',
      method: [
        'Radians = degrees x π / 180 and gradians = degrees x 400 / 360. The angle is brought between 0° and 360°; its quadrant sets the signs and the reference angle (the acute angle to the x axis) sets the size.',
        'Exact values for 30°, 45° and 60°: sin is 1/2, √2/2, √3/2 and cos runs the other way; tan = sin / cos, csc = 1 / sin, sec = 1 / cos and cot = cos / sin.',
        'Inverse functions give the principal value: arcsin and arccsc from -90° to 90°, arccos and arcsec from 0° to 180°, arctan between -90° and 90° and arccot between 0° and 180°. Other solutions repeat every 360° (every 180° for tan and cot).',
      ],
      limits: [
        'Exact forms are shown for multiples of 30° and 45° only; other angles are given to 12 significant digits.',
        'tan and sec have no value at 90° and 270°, csc and cot at 0° and 180°; the inverse of a value outside a function\'s range (arcsin(2)) is refused.',
      ],
      examples: [
        { id: 'sin-30', title: 'sin, cos and tan of 30°', input: { mode: 'angle', fn: 'sin', angle: '30', unit: 'deg' } },
        { id: 'tan-radians', title: 'tan(3π/4) in radians', input: { mode: 'angle', fn: 'tan', angle: '3pi/4', unit: 'rad' } },
        { id: 'arcsin', title: 'arcsin of √3/2', input: { mode: 'inverse', fn: 'sin', value: 'sqrt(3)/2', unit: 'deg' } },
      ],
      related: ['right-triangle-calculator', 'triangle-calculator', 'pythagorean-theorem-calculator'],
    },
    {
      ...common, id: 'AL004', slug: 'rounding-calculator', fn: 'alRound',
      name: 'Rounding Calculator', line: 'Decimal places, significant figures, multiples',
      title: 'Rounding Calculator: Decimals, Sig Figs, Nearest 5 or 10 | LIVDAR',
      description: 'Round a number to decimal places, significant figures or the nearest multiple of 0.05, 5, 10 or 100 with half up, half even, floor, ceiling or truncation.',
      h1: 'Rounding calculator',
      intro: 'Type the number exactly as written, choose what to round to and the rounding rule. The digits are rounded as typed, so 2.675 rounds to 2.68 half up, and every rule is compared below.',
      inputs: [
        f('number', 'text', { label: 'Number', default: '2.675', maxLength: 80, hint: 'For example 2.675, -1,234.5678 or 6.02e23; use a point for decimals' }),
        f('method', 'select', { label: 'Round to', default: 'dp', options: opts([['dp', 'Decimal places'], ['sf', 'Significant figures'], ['multiple', 'The nearest multiple of']]) }),
        f('places', 'integer', { label: 'Decimal places', default: 2, min: 0, max: 20, hint: 'Used with Decimal places' }),
        f('sigfigs', 'integer', { label: 'Significant figures', default: 3, min: 1, max: 30, hint: 'Used with Significant figures' }),
        f('multiple', 'text', { label: 'Multiple', default: '0.05', maxLength: 30, hint: 'For example 0.05, 0.25, 5, 10 or 100' }),
        f('mode', 'select', { label: 'Rule', default: 'halfUp', options: ROUND_MODES }),
      ],
      output: {
        headline: { path: 'result', format: 'text', label: 'Rounded' },
        stats: [
          { path: 'rule', format: 'text', label: 'Rounded to' }, { path: 'original', format: 'text', label: 'Number' },
          { path: 'difference', format: 'text', label: 'Change' }, { path: 'scientific', format: 'text', label: 'Scientific notation' },
          { path: 'decision', format: 'text', label: 'Why' },
        ],
        table: { path: 'rows', columns: [{ path: 'method', label: 'Rule', format: 'text' }, { path: 'result', label: 'Result', format: 'text' }, { path: 'chosen', label: 'Your rule', format: 'text' }] },
      },
      answer: 'Look at the part after the place you keep: under half a step rounds down, over half rounds up, and exactly half depends on the rule. 2.675 to 2 decimal places is 2.68 half up and also 2.68 half even (8 is even), but 2.67 truncated. 7.42 to the nearest 0.05 is 7.40, and 123,456 to 2 significant figures is 120,000.',
      method: [
        'The number is read as its decimal digits and rounded with whole number arithmetic, so no binary floating point error creeps in (many programs give 2.67 for 2.675 because 2.675 is stored as 2.67499999...).',
        'Decimal places keep that many digits after the point; significant figures count from the first non zero digit; a multiple m gives the nearest k x m.',
        'Half up moves a 5 away from zero, half down toward zero and half even to the even neighbour (bankers rounding). Ceiling always goes toward plus infinity, floor toward minus infinity, truncation toward zero.',
      ],
      limits: [
        'Up to 60 digits and up to 20 decimal places or 30 significant figures.',
        'Rounding rules for money, tax or measurement standards vary; check the rule your bank, office or teacher uses.',
      ],
      examples: [
        { id: 'two-places', title: '2.675 to 2 decimal places', input: { number: '2.675', method: 'dp', places: 2, mode: 'halfUp' } },
        { id: 'nearest-005', title: '7.42 to the nearest 0.05', input: { number: '7.42', method: 'multiple', multiple: '0.05', mode: 'halfUp' } },
        { id: 'sig-figs-even', title: '123,456 to 2 significant figures', input: { number: '123,456', method: 'sf', sigfigs: 2, mode: 'halfEven' } },
      ],
      related: ['significant-figures-calculator', 'scientific-notation-converter', 'percentage-calculator'],
    },
    {
      ...common, id: 'AL005', slug: 'significant-figures-calculator', fn: 'alSigFigs',
      name: 'Significant Figures Calculator', line: 'Count sig figs digit by digit',
      title: 'Significant Figures Calculator: Count and Round Sig Figs | LIVDAR',
      description: 'Count the significant figures in a number with the rule for every digit: leading, trapped and trailing zeros, the decimal point and scientific notation.',
      h1: 'Significant figures calculator',
      intro: 'Type the number exactly as it was measured or written, including any trailing zeros and the decimal point, for example 0.004050, 1200, 1200. or 6.0220 x 10^23.',
      inputs: [
        f('number', 'text', { label: 'Number', default: '0.004050', maxLength: 80, hint: 'Keep the zeros as written; use a point for decimals' }),
        f('round', 'select', { label: 'Also round to', default: 'none', options: opts(AL_SF_ROUND.map((v) => [v, v === 'none' ? 'Do not round' : `${v} significant figure${v === '1' ? '' : 's'}`])) }),
      ],
      output: {
        headline: { path: 'sigFigs', format: 'int', label: 'Significant figures' },
        stats: [
          { path: 'range', format: 'text', label: 'If the trailing zeros count' }, { path: 'sigDigits', format: 'text', label: 'Significant digits' },
          { path: 'scientific', format: 'text', label: 'Scientific notation' }, { path: 'decimals', format: 'int', label: 'Decimal places' },
          { path: 'rounded', format: 'text', label: 'Rounded' }, { path: 'roundedSci', format: 'text', label: 'Rounded, in scientific notation' },
        ],
        table: { path: 'rows', columns: [{ path: 'digit', label: 'Digit', format: 'text' }, { path: 'place', label: 'Place', format: 'text' }, { path: 'significant', label: 'Significant', format: 'text' }, { path: 'rule', label: 'Rule', format: 'text' }] },
      },
      answer: 'Count from the first non zero digit to the last digit that was measured. 0.004050 has 4 significant figures: the leading zeros only place the point, the zero between 4 and 5 counts, and the final zero counts because there is a decimal point. 1200 has 2 (or up to 4 if the zeros were measured), while 1200. has 4.',
      method: [
        'Non zero digits always count. Zeros between significant digits (trapped zeros) count. Leading zeros never count.',
        'Trailing zeros count when the number has a decimal point (2.50, 1200.); in a whole number without a point (1200) they are ambiguous and are not counted, so the range is shown.',
        'In scientific notation such as 6.0220 x 10^23 the digits in front of the power of ten follow the same rules; the power only moves the point. Rounding to n significant figures is half up.',
      ],
      limits: [
        'Exact numbers (counts, defined constants) have unlimited significant figures; the rules here are for measured values.',
        'For zero itself the zeros after the point are counted (0.00 has 2), a common convention; textbooks differ.',
      ],
      examples: [
        { id: 'small-decimal', title: '0.004050', input: { number: '0.004050', round: 'none' } },
        { id: 'whole-number', title: '1200 rounded to 3 significant figures', input: { number: '1200', round: '3' } },
        { id: 'scientific', title: '6.0220 x 10^23 to 2 significant figures', input: { number: '6.0220 x 10^23', round: '2' } },
      ],
      related: ['rounding-calculator', 'scientific-notation-converter', 'percent-error-calculator'],
    },
    {
      ...common, id: 'AL006', slug: 'big-number-calculator', fn: 'alBigNumber',
      name: 'Big Number Calculator', line: 'Exact arithmetic on very large integers',
      title: 'Big Number Calculator: Exact Large Integer Arithmetic | LIVDAR',
      description: 'Add, subtract, multiply, divide with remainder, raise to a power, take mod, gcd or lcm of whole numbers with up to 1,000 digits, exactly, with every digit shown.',
      h1: 'Big number calculator',
      intro: 'Paste two whole numbers of any length up to 1,000 digits; spaces and commas are ignored. Unlike an ordinary calculator, every digit of the answer is exact.',
      inputs: [
        f('a', 'text', { label: 'First number a', default: '123456789012345678901234567890', maxLength: 1300, hint: 'Whole numbers only, with an optional minus sign' }),
        f('op', 'select', { label: 'Operation', default: 'multiply', options: opts([['add', 'a + b'], ['subtract', 'a - b'], ['multiply', 'a x b'], ['divide', 'a ÷ b with remainder'], ['power', 'a to the power b'], ['mod', 'a mod b'], ['gcd', 'Greatest common divisor'], ['lcm', 'Least common multiple']]) }),
        f('b', 'text', { label: 'Second number b', default: '987654321', maxLength: 1300 }),
      ],
      output: {
        headline: { path: 'result', format: 'text', label: 'Result' },
        stats: [
          { path: 'digits', format: 'int', label: 'Digits in the result' }, { path: 'remainder', format: 'text', label: 'Remainder' },
          { path: 'quotient', format: 'text', label: 'Quotient' }, { path: 'decimal', format: 'text', label: 'As a decimal (20 places)' },
          { path: 'lcm', format: 'text', label: 'Least common multiple' }, { path: 'gcd', format: 'text', label: 'Greatest common divisor' },
          { path: 'scientific', format: 'text', label: 'Scientific notation' }, { path: 'digitSum', format: 'int', label: 'Digit sum' },
          { path: 'plain', format: 'text', label: 'Without separators' }, { path: 'check', format: 'text', label: 'Check' },
        ],
        table: steps,
      },
      answer: 'Large whole numbers are handled digit for digit, so nothing is lost to rounding. 123,456,789,012,345,678,901,234,567,890 x 987,654,321 = 121,932,631,124,828,532,112,482,853,211,126,352,690, a 39 digit number, and 2^100 = 1,267,650,600,228,229,401,496,703,205,376 exactly.',
      method: [
        'Arbitrary precision integers (BigInt): addition, subtraction and multiplication are exact for any length.',
        'Division gives the quotient and the remainder with a = b x q + r and 0 ≤ r < |b| (Euclidean division), and the decimal to 20 places; mod gives that remainder.',
        'The greatest common divisor comes from the Euclidean algorithm, shown step by step, and lcm(a, b) = |a x b| / gcd(a, b).',
      ],
      limits: [
        'Whole numbers of up to 1,000 digits each; a power may have up to 5,000 digits in its result and an exponent up to 100,000.',
        'With negative numbers the remainder is never negative, which differs from some programming languages.',
      ],
      examples: [
        { id: 'multiply', title: 'A 30 digit number times 987,654,321', input: { a: '123456789012345678901234567890', op: 'multiply', b: '987654321' } },
        { id: 'power-of-two', title: '2 to the power 100', input: { a: '2', op: 'power', b: '100' } },
        { id: 'gcd', title: 'gcd of 1071 and 462 with Euclid\'s steps', input: { a: '1071', op: 'gcd', b: '462' } },
      ],
      related: ['prime-factorization-calculator', 'gcf-lcm-calculator', 'exponent-calculator', 'number-to-words-converter', 'integer-calculator'],
    },
    {
      ...common, id: 'AL007', slug: 'long-multiplication-calculator', fn: 'alLongMult',
      name: 'Long Multiplication Calculator', line: 'Column multiplication with carries',
      title: 'Long Multiplication Calculator with Steps and Carries | LIVDAR',
      description: 'Multiply whole numbers or decimals in columns: each partial product with its carries, the sum, the decimal point placed, and a check by division and by nines.',
      h1: 'Long multiplication calculator',
      intro: 'Enter the top number and the number you multiply by. Each digit of the bottom number gives one row; decimals are multiplied as whole numbers and the point is placed at the end.',
      inputs: [
        f('a', 'text', { label: 'Top number', default: '347', maxLength: 40, hint: 'Up to 15 digits, for example 347 or 3.47' }),
        f('b', 'text', { label: 'Multiply by', default: '28', maxLength: 40, hint: 'Up to 15 digits' }),
      ],
      output: {
        headline: { path: 'product', format: 'text', label: 'Product' },
        stats: [
          { path: 'expression', format: 'text', label: 'Calculation' }, { path: 'partials', format: 'int', label: 'Rows (partial products)' },
          { path: 'decimals', format: 'int', label: 'Decimal places in the answer' }, { path: 'estimate', format: 'text', label: 'Estimate' },
          { path: 'check', format: 'text', label: 'Check by division' }, { path: 'nines', format: 'text', label: 'Check by casting out nines' },
        ],
        table: { path: 'rows', columns: [{ path: 'step', label: 'Row', format: 'text' }, { path: 'working', label: 'Working', format: 'text' }, { path: 'carries', label: 'Carries', format: 'text' }, { path: 'partial', label: 'Partial product', format: 'text' }] },
      },
      answer: 'Multiply the top number by each digit of the bottom number, shifting one place left for each digit, then add the rows. 347 x 28: 347 x 8 = 2,776 and 347 x 20 = 6,940, so 347 x 28 = 9,716. With decimals count the places: 3.47 x 2.8 has 2 + 1 = 3 decimal places, so it is 9.716.',
      method: [
        'Ones digit first: multiply each digit of the top number from the right, write the last digit of each product and carry the tens to the next column.',
        'Each next digit of the bottom number gives a row shifted one more place to the left (a zero on the right); add all rows for the product.',
        'Decimals: ignore the points, multiply, then give the answer as many decimal places as both factors together. Checks: dividing the product by the bottom number gives the top number, and the digit sums (casting out nines) must agree.',
      ],
      limits: [
        'Up to 15 digits in each number, so the table stays readable.',
        'Casting out nines catches most slips but not a swapped pair of digits.',
      ],
      examples: [
        { id: 'two-digit', title: '347 x 28', input: { a: '347', b: '28' } },
        { id: 'decimals', title: '3.47 x 2.8', input: { a: '3.47', b: '2.8' } },
        { id: 'zero-digit', title: '1205 x 306 (a zero in the middle)', input: { a: '1205', b: '306' } },
      ],
      related: ['long-division-calculator', 'big-number-calculator', 'decimal-to-fraction-converter'],
    },
    {
      ...common, id: 'AL008', slug: 'expanded-form-calculator', fn: 'alExpanded',
      name: 'Expanded Form Calculator', line: 'Place value, expanded notation, word form',
      title: 'Expanded Form Calculator: Expanded Notation and Word Form | LIVDAR',
      description: 'Write a number in expanded form, with multiplication, fractions or powers of ten, plus its word form and the place value of every digit, decimals included.',
      h1: 'Expanded form calculator',
      intro: 'Type a whole number or a decimal such as 4,305.27. Each digit is split by place value: 4 thousands, 3 hundreds, 0 tens, 5 ones, 2 tenths and 7 hundredths.',
      inputs: [
        f('number', 'text', { label: 'Number', default: '4,305.27', maxLength: 60, hint: 'Up to 15 digits before the point and 9 after' }),
        f('style', 'select', { label: 'Word form', default: 'us', options: opts([['us', 'US school style (four thousand three hundred five and twenty-seven hundredths)'], ['uk', 'British style (four thousand three hundred and five point two seven)']]) }),
      ],
      output: {
        headline: { path: 'expanded', format: 'text', label: 'Expanded form' },
        stats: [
          { path: 'multiplied', format: 'text', label: 'Expanded with multiplication' }, { path: 'fractions', format: 'text', label: 'With fractions for the decimals' },
          { path: 'powers', format: 'text', label: 'Expanded notation with powers of ten' }, { path: 'words', format: 'text', label: 'Word form' },
          { path: 'standard', format: 'text', label: 'Standard form' }, { path: 'digitCount', format: 'int', label: 'Digits' },
        ],
        table: { path: 'rows', columns: [{ path: 'digit', label: 'Digit', format: 'text' }, { path: 'place', label: 'Place', format: 'text' }, { path: 'value', label: 'Value', format: 'text' }, { path: 'words', label: 'In words', format: 'text' }] },
      },
      answer: 'Write each non zero digit at its place value and add them: 4,305.27 = 4,000 + 300 + 5 + 0.2 + 0.07, or 4 x 1,000 + 3 x 100 + 5 x 1 + 2 x 0.1 + 7 x 0.01, or with powers of ten 4 x 10^3 + 3 x 10^2 + 5 x 10^0 + 2 x 10^-1 + 7 x 10^-2. In words it is four thousand three hundred five and twenty-seven hundredths.',
      method: [
        'Each digit is worth the digit times its place value: ones, tens, hundreds and so on to the left of the point; tenths, hundredths, thousandths to the right.',
        'Expanded form adds the values of the non zero digits; expanded notation writes each as digit x place value, with fractions (1/10, 1/100) or with powers of ten (10^2, 10^-1).',
        'Word form reads the whole part in groups of three digits (thousand, million, billion) and, in US school style, the decimal part as a number of tenths, hundredths or thousandths after "and".',
      ],
      limits: [
        'Up to 15 digits before the decimal point (below one quadrillion) and 9 after it; trailing zeros after the point are dropped.',
        'Word form uses the short scale (a billion is a thousand million), as in English today.',
      ],
      examples: [
        { id: 'decimal', title: '4,305.27 in expanded form', input: { number: '4,305.27', style: 'us' } },
        { id: 'large', title: '7,020,506 in expanded form', input: { number: '7,020,506', style: 'us' } },
        { id: 'british', title: '1005.1 in British word form', input: { number: '1005.1', style: 'uk' } },
      ],
      related: ['number-to-words-converter', 'scientific-notation-converter', 'roman-numeral-converter'],
    },
    {
      ...common, id: 'AL009', slug: 'matrix-calculator', fn: 'alMatrix',
      name: 'Matrix Calculator', line: 'Determinant, inverse, rank and products',
      title: 'Matrix Calculator: Determinant, Inverse, Rank with Steps | LIVDAR',
      description: 'Determinant, inverse, transpose and rank of a matrix up to 4 x 4, or A + B, A - B, A x B and k x A, with exact fractions and every step shown.',
      h1: 'Matrix calculator',
      intro: 'Type a matrix row by row: entries separated by spaces or commas, rows by semicolons, for example 2 1 3; 0 -1 4; 1 2 0. Fractions such as 1/3 and decimals are fine.',
      inputs: [
        f('op', 'select', { label: 'Operation', default: 'det', options: opts([['det', 'Determinant of A'], ['inverse', 'Inverse of A'], ['transpose', 'Transpose of A'], ['rank', 'Rank of A (row reduction)'], ['add', 'A + B'], ['subtract', 'A - B'], ['multiply', 'A x B'], ['scalar', 'k x A']]) }),
        f('a', 'text', { label: 'Matrix A', default: '2 1 3; 0 -1 4; 1 2 0', maxLength: 300, hint: 'Up to 4 rows and 4 columns' }),
        f('b', 'text', { label: 'Matrix B', default: '1 0 2; 0 1 0; 3 0 1', maxLength: 300, hint: 'Used for A + B, A - B and A x B', showWhen: { field: 'op', in: ['add', 'subtract', 'multiply'] } }),
        f('k', 'number', { label: 'Number k', default: 2, ...COEF, hint: 'Used for k x A', showWhen: { field: 'op', in: ['scalar'] } }),
      ],
      output: {
        headline: { path: 'headline', format: 'text', label: 'Result' },
        stats: [
          { path: 'size', format: 'text', label: 'Size (rows x columns)' }, { path: 'row1', format: 'text', label: 'Row 1' }, { path: 'row2', format: 'text', label: 'Row 2' },
          { path: 'row3', format: 'text', label: 'Row 3' }, { path: 'row4', format: 'text', label: 'Row 4' }, { path: 'decimal', format: 'text', label: 'In decimals' },
          { path: 'det', format: 'text', label: 'Determinant of A' }, { path: 'trace', format: 'text', label: 'Trace of A' }, { path: 'check', format: 'text', label: 'Check' },
        ],
        table: steps,
      },
      answer: 'For a 2 x 2 matrix [a, b; c, d] the determinant is ad - bc and the inverse is [d, -b; -c, a] / (ad - bc): [4, 7; 2, 6] has determinant 24 - 14 = 10 and inverse [3/5, -7/10; -1/5, 2/5]. A 3 x 3 determinant expands along the first row: [2, 1, 3; 0, -1, 4; 1, 2, 0] gives -16 + 4 + 3 = -9.',
      method: [
        'Determinant: ad - bc for 2 x 2, cofactor expansion along the first row for 3 x 3, and row reduction to a triangle for 4 x 4 (the product of the diagonal, with the sign flipped for each row swap).',
        'Inverse: Gauss-Jordan elimination on [A | I] with exact fractions; it exists only when the determinant is not zero, and A x A^-1 = I is checked. Rank: the number of pivots in the reduced row echelon form.',
        'A + B and A - B add or subtract matching entries (same size); A x B needs as many columns in A as rows in B, and each entry is a row of A times a column of B.',
      ],
      limits: [
        'Matrices up to 4 x 4 with real entries; entries are read exactly, so long fractions can appear where decimals would be rounded.',
        'A matrix with determinant 0 (singular) has no inverse; nearly singular matrices from measured data may need numerical software.',
      ],
      examples: [
        { id: 'determinant-3x3', title: 'Determinant of a 3 x 3 matrix', input: { op: 'det', a: '2 1 3; 0 -1 4; 1 2 0' } },
        { id: 'inverse-2x2', title: 'Inverse of [4, 7; 2, 6]', input: { op: 'inverse', a: '4 7; 2 6' } },
        { id: 'product', title: 'A 2 x 3 matrix times a 3 x 2 matrix', input: { op: 'multiply', a: '1 2 3; 4 5 6', b: '7 8; 9 10; 11 12' } },
      ],
      related: ['cubic-equation-solver', 'fraction-calculator', 'scientific-calculator'],
    },
    {
      ...common, id: 'AL010', slug: 'cubic-equation-solver', fn: 'alCubic',
      name: 'Cubic Equation Solver', line: 'All roots of ax³ + bx² + cx + d = 0',
      title: 'Cubic Equation Solver: Real and Complex Roots with Steps | LIVDAR',
      description: 'Solve ax³ + bx² + cx + d = 0: the discriminant, the rational root test, all real and complex roots, the exact form when a rational root exists and the factors.',
      h1: 'Cubic equation solver',
      intro: 'Enter the coefficients a, b, c and d of ax³ + bx² + cx + d = 0. Use a minus sign for negative coefficients and 0 for a missing term; with a = 0 the equation is solved as a quadratic.',
      inputs: [
        f('a', 'number', { label: 'a (the x³ coefficient)', default: 1, ...COEF }),
        f('b', 'number', { label: 'b (the x² coefficient)', default: -6, ...COEF }),
        f('c', 'number', { label: 'c (the x coefficient)', default: 11, ...COEF }),
        f('d', 'number', { label: 'd (the constant)', default: -6, ...COEF }),
      ],
      output: {
        headline: { path: 'roots', format: 'text', label: 'Roots' },
        stats: [
          { path: 'nature', format: 'text', label: 'Kind of roots' }, { path: 'discriminant', format: 'text', label: 'Discriminant Δ' },
          { path: 'rational', format: 'text', label: 'Rational roots' }, { path: 'exact', format: 'text', label: 'Exact roots' },
          { path: 'factored', format: 'text', label: 'Factored form' }, { path: 'depressed', format: 'text', label: 'Depressed cubic' },
          { path: 'method', format: 'text', label: 'Method' }, { path: 'sum', format: 'text', label: 'Sum of the roots (-b/a)' },
          { path: 'product', format: 'text', label: 'Product of the roots (-d/a)' },
        ],
        table: steps,
      },
      answer: 'Test the rational candidates ±p/q first (p divides d, q divides a), divide out a root found and solve the quadratic left over. x³ - 6x² + 11x - 6 = 0 has Δ = 4 > 0 and the roots 1, 2 and 3, so it factors as (x - 1)(x - 2)(x - 3). x³ - 8 = 0 has Δ = -1728 < 0: one real root x = 2 and the complex pair -1 ± i√3.',
      method: [
        'Discriminant Δ = 18abcd - 4b³d + b²c² - 4ac³ - 27a²d²: Δ > 0 three different real roots, Δ = 0 a repeated root, Δ < 0 one real root and two complex conjugates.',
        'Substituting x = t - b/3a gives the depressed cubic t³ + pt + q = 0. Three real roots come from the trigonometric method t = 2√(-p/3) cos(θ - 2πk/3); one real root from Cardano\'s formula with cube roots; repeated roots from exact formulas.',
        'Rational root test: any rational root p/q in lowest terms has p dividing d and q dividing a (after clearing decimals). When one is found, synthetic division leaves a quadratic, solved exactly with the quadratic formula.',
      ],
      limits: [
        'Coefficients from -1,000,000 to 1,000,000. Irrational and complex roots are rounded to 6 decimal places, so a root shown as 0.000007 may carry more digits.',
        'The exact radical form is given only when a rational root exists; casus irreducibilis roots (three real irrational roots) have no real radical form and are given as decimals.',
      ],
      examples: [
        { id: 'three-integers', title: 'x³ - 6x² + 11x - 6 = 0', input: { a: 1, b: -6, c: 11, d: -6 } },
        { id: 'complex-pair', title: 'x³ - 8 = 0 (one real, two complex)', input: { a: 1, b: 0, c: 0, d: -8 } },
        { id: 'no-rational-root', title: 'x³ + x² - 2x - 1 = 0 (three irrational roots)', input: { a: 1, b: 1, c: -2, d: -1 } },
      ],
      related: ['quadratic-equation-solver', 'completing-the-square-calculator', 'matrix-calculator'],
    },
  ];
}

export const ART = {
  'scientific-calculator': ['A calculator that shows its working', 'a chunky clay scientific calculator with blank round buttons beside a stack of small clay brackets and a tiny pyramid of blocks showing order'],
  'log-calculator': ['Logarithms and powers', 'a clay staircase whose steps grow taller each time, a small snail climbing it, and a slide rule made of clay beside it'],
  'trig-calculator': ['Angles and the unit circle', 'a clay wheel with a single spoke at an angle, a protractor half circle and a small wave shaped ribbon rising and falling'],
  'rounding-calculator': ['Rounding numbers', 'clay marbles rolling down a hill into one of two cups on either side of a small peak, a tidy pebble path'],
  'significant-figures-calculator': ['Measured digits that count', 'a clay measuring cylinder with fine marks, a small balance scale and a magnifying glass over a row of plain beads'],
  'big-number-calculator': ['Very large whole numbers', 'a very long clay train of identical small cars stretching into the distance over gentle hills'],
  'long-multiplication-calculator': ['Multiplying in columns', 'neat clay columns of stacked blocks of different heights on a squared board, small arrows carrying a block from one column to the next'],
  'expanded-form-calculator': ['Place value', 'clay place value blocks: a large cube, flat squares, rods and small unit cubes laid out in a row from big to small'],
  'matrix-calculator': ['Grids of numbers', 'a square clay tray divided into a neat grid of small compartments holding round beads, a second tray tilted beside it'],
  'cubic-equation-solver': ['Solving a cubic', 'an S shaped clay curve winding over a flat ground line and crossing it at three points marked by small flags'],
};
