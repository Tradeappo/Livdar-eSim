// Family textmath: tool definitions (owned by its builder).
// Wet bulb temperature (Stull 2011), letters to numbers (A1Z26 both ways),
// the digit sum with the digital root and the divisibility checks it gives,
// and long subtraction with every borrow shown. HOLD until the owner approves
// them. No research figures here (this repository is public).

import { schemaField as f } from '../../core.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const show = (field, ...values) => ({ showWhen: { field, in: values } });
const common = { status: 'HOLD', researchDecision: 'RECONCILIATION_2026_12_19_VALIDATED', riskClass: 'low', batch: 29, engineId: 'EVERYDAY', family: 'textmath', category: 'everyday', sourceIds: [], sources: [], cta: 'work', cta2: 'areas' };
const q = (path, label) => ({ path, format: 'qty', label });
const int = (path, label) => ({ path, format: 'int', label });
const text = (path, label) => ({ path, format: 'text', label });
const term = (path, label) => ({ path, format: 'term', label });

const STULL = { name: 'Stull (2011), Wet-Bulb Temperature from Relative Humidity and Air Temperature, Journal of Applied Meteorology and Climatology 50: 2267 to 2269', url: 'https://doi.org/10.1175/JAMC-D-11-0143.1' };
const MAGNUS = { name: 'Alduchov and Eskridge (1996), Improved Magnus Form Approximation of Saturation Vapor Pressure, Journal of Applied Meteorology 35: 601 to 609', url: 'https://doi.org/10.1175/1520-0450(1996)035%3C0601:IMFAOS%3E2.0.CO;2' };
const NWS_HI = { name: 'US National Weather Service, Weather Prediction Center: The Heat Index Equation', url: 'https://www.wpc.ncep.noaa.gov/html/heatindex_equation.shtml' };
const SHERWOOD = { name: 'Sherwood and Huber (2010), An adaptability limit to climate change due to heat stress, PNAS 107(21): 9552 to 9555', url: 'https://doi.org/10.1073/pnas.0913352107' };
const VECELLIO = { name: 'Vecellio, Wolf, Cottle and Kenney (2022), Evaluating the 35 °C wet-bulb temperature adaptability threshold for young, healthy subjects (PSU HEAT Project), Journal of Applied Physiology 132(2): 340 to 345', url: 'https://doi.org/10.1152/japplphysiol.00738.2021' };

export function TOOLS() {
  return [
    {
      ...common, id: 'TM001', slug: 'wet-bulb-temperature-calculator', fn: 'tmWetBulb', cta: 'pulse', cta2: 'areas',
      sources: [STULL, MAGNUS, NWS_HI, SHERWOOD, VECELLIO],
      name: 'Wet Bulb Temperature Calculator', line: 'Wet bulb from air temperature and humidity',
      title: 'Wet Bulb Temperature Calculator: °C and °F (Stull) | LIVDAR',
      description: 'Find the wet bulb temperature from the air temperature and relative humidity with the Stull formula, in °C and °F, with the dew point and the heat index.',
      h1: 'Wet bulb temperature calculator',
      intro: 'Enter the air temperature and the relative humidity. The wet bulb temperature is how far a wet thermometer cools by evaporation: the lowest temperature evaporating water can bring the air to. It always lies between the dew point and the air temperature.',
      inputs: [
        f('unit', 'select', { label: 'Unit', default: 'c', options: opts([['c', '°C'], ['f', '°F']]), presets: { c: { temperature: 30 }, f: { temperature: 86 } } }),
        f('temperature', 'number', { label: 'Air temperature', default: 30, min: -20, max: 122, step: 0.1, crossCheck: true, hint: '-20 to 50 °C (-4 to 122 °F)' }),
        f('humidity', 'number', { label: 'Relative humidity', suffix: '%', default: 50, min: 5, max: 99, step: 0.1, hint: '5% to 99%' }),
      ],
      output: {
        headline: q('wetBulb', 'Wet bulb temperature'),
        stats: [
          q('wetBulbOther', 'Wet bulb in the other unit'), q('depression', 'Wet bulb depression (air minus wet bulb)'),
          q('dewPoint', 'Dew point (Magnus formula)'), q('heatIndex', 'Heat index (NWS, from 27 °C or 80 °F)'), q('air', 'Air temperature in the other unit'),
        ],
        table: { path: 'table', columns: [{ path: 'humidity', label: 'Humidity (%)', format: 'int' }, { path: 'wetBulb', label: 'Wet bulb', format: 'qty' }, { path: 'dewPoint', label: 'Dew point', format: 'qty' }] },
      },
      answer: 'The wet bulb temperature is the lowest temperature evaporating water can cool the air to. With the Stull (2011) formula, air at 30 °C (86 °F) and 50% relative humidity has a wet bulb temperature of about 22.3 °C (72.1 °F), 7.7 °C below the air, while its dew point is 18.4 °C. At 20 °C and 50% it is 13.7 °C, the worked example in Stull\'s paper.',
      method: [
        'Stull (2011): Tw = T atan(0.151977 (RH + 8.313659)^0.5) + atan(T + RH) - atan(RH - 1.676331) + 0.00391838 RH^1.5 atan(0.023101 RH) - 4.686035, with T in °C, RH in % and the arctangents in radians.',
        'Dew point by the Magnus formula (Alduchov and Eskridge 1996): γ = ln(RH / 100) + 17.625 T / (243.04 + T); Td = 243.04 γ / (17.625 - γ).',
        'Heat index by the US National Weather Service equation (Rothfusz regression with its adjustments), shown from 27 °C (80 °F) where it applies. °F = °C x 9 / 5 + 32.',
      ],
      limits: [
        'Stull\'s formula is an empirical fit at sea level pressure (101.325 kPa), valid for relative humidity from 5% to 99% and air from -20 °C to 50 °C, and accurate to about 1 °C; it is least accurate when the air is both cold and very dry. At altitude a psychrometric calculation with the real pressure is more exact.',
        'Heat stress: Sherwood and Huber (2010) proposed a wet bulb of 35 °C as a theoretical upper limit for people, and laboratory tests by Vecellio and others (2022) found lower limits, near 31 °C in humid heat for young healthy adults. These are research findings, not safety limits; workplace heat rules use the WBGT index, which also counts sun and wind and is a different number.',
      ],
      examples: [
        { id: 'stull', title: '20 °C and 50% humidity (Stull\'s example)', input: { unit: 'c', temperature: 20, humidity: 50 } },
        { id: 'us', title: '95 °F and 60% humidity', input: { unit: 'f', temperature: 95, humidity: 60 } },
        { id: 'desert', title: 'Dry heat: 40 °C and 15% humidity', input: { unit: 'c', temperature: 40, humidity: 15 } },
      ],
      related: ['dew-point-calculator', 'feels-like-temperature-calculator', 'celsius-to-fahrenheit'],
    },
    {
      ...common, id: 'TM002', slug: 'letters-to-numbers-converter', fn: 'tmLettersNumbers',
      name: 'Letters to Numbers Converter', line: 'A1Z26: letters to alphabet positions and back',
      title: 'Letters to Numbers Converter: A1Z26 Both Ways | LIVDAR',
      description: 'Turn letters into their position in the alphabet (A = 1 to Z = 26) or numbers back into letters, with the separator you want, the sum of the letters and a table.',
      h1: 'Letters to numbers converter',
      intro: 'Type text to turn each letter into its place in the alphabet (the A1Z26 code used in puzzles and escape rooms), or switch to numbers to letters to decode a message. Accented letters count as their base letter.',
      inputs: [
        f('mode', 'select', { label: 'Convert', default: 'toNumbers', options: opts([['toNumbers', 'Letters to numbers'], ['toLetters', 'Numbers to letters']]), presets: { toNumbers: { text: 'Hello World' }, toLetters: { text: '8-5-12-12-15 23-15-18-12-4' } } }),
        f('text', 'text', { label: 'Text or numbers', default: 'Hello World', maxLength: 500, hint: 'Numbers to letters: separate numbers with spaces, commas or hyphens; a slash starts a new word' }),
        f('separator', 'select', { label: 'Separator between numbers', default: 'hyphen', options: opts([['hyphen', 'Hyphen: 8-5-12 (words split by a space)'], ['space', 'Space: 8 5 12 (words split by /)'], ['comma', 'Comma: 8, 5, 12 (words split by /)'], ['dot', 'Dot: 8.5.12 (words split by /)']]), ...show('mode', 'toNumbers') }),
        f('start', 'select', { label: 'Numbering', default: '1', options: opts([['1', 'A = 1 to Z = 26 (A1Z26)'], ['0', 'A = 0 to Z = 25']]) }),
        f('other', 'select', { label: 'Spaces aside, other characters', default: 'keep', options: opts([['keep', 'Keep them as they are'], ['drop', 'Drop them']]) }),
      ],
      output: {
        headline: text('result', 'Result'),
        stats: [int('sum', 'Sum of the letter values'), int('letters', 'Letters'), int('words', 'Words'), text('wordSums', 'Sum of each word'), int('unknown', 'Numbers with no letter (shown as ?)')],
        table: { path: 'table', columns: [{ path: 'letter', label: 'Letter', format: 'text' }, { path: 'number', label: 'Number', format: 'int' }, { path: 'count', label: 'Times in your text', format: 'int' }] },
      },
      answer: 'Replace each letter by its place in the alphabet: A = 1, B = 2 and so on to Z = 26. HELLO becomes 8-5-12-12-15 and WORLD 23-15-18-12-4; the letter values of HELLO add up to 52 and of HELLO WORLD to 124. To decode, turn each number back into its letter: 3-1-20 reads CAT. Some puzzles start at A = 0, which makes every number one smaller.',
      method: [
        'Letters to numbers: each letter A to Z becomes its position (A = 1 to Z = 26, or A = 0 to Z = 25); the numbers of a word are joined by the separator and words are split by a space or a slash.',
        'Numbers to letters: each number becomes the letter at that position. Numbers may be separated by spaces, commas, dots or hyphens; a slash or two spaces start a new word, and when hyphens join the numbers of a word, one space does. A number outside the alphabet is shown as ?.',
        'The sum adds the values of every letter (a word sum, as in letter value puzzles).',
      ],
      limits: [
        'The 26 letters of the English alphabet only: accented letters count as their base letter (é is e), and letters of other alphabets are treated as other characters.',
        'Kept digits and punctuation are copied as they are, so a kept digit looks like a letter number; choose Drop to remove them. When decoding, commas, dots and hyphens are read as separators.',
      ],
      examples: [
        { id: 'hello', title: 'Hello World to numbers', input: { mode: 'toNumbers', text: 'Hello World', separator: 'hyphen', start: '1', other: 'keep' } },
        { id: 'decode', title: 'Decode 3 1 20 / 4 15 7', input: { mode: 'toLetters', text: '3 1 20 / 4 15 7', start: '1', other: 'keep' } },
        { id: 'zero', title: 'Café au lait with A = 0, commas', input: { mode: 'toNumbers', text: 'Café au lait', separator: 'comma', start: '0', other: 'drop' } },
      ],
      related: ['t9-text-converter', 'binary-to-text-converter', 'random-letter-generator', 'character-counter'],
    },
    {
      ...common, id: 'TM003', slug: 'digit-sum-calculator', fn: 'tmDigitSum',
      terms: { yes: 'Yes', no: 'No' },
      name: 'Digit Sum Calculator', line: 'Digit sum, digital root and alternating sum',
      title: 'Digit Sum Calculator: Digital Root and Divisibility | LIVDAR',
      description: 'Add the digits of a whole number of up to 1,000 digits: the digit sum, the digital root, the alternating digit sum and the checks for 3, 9 and 11, with the working.',
      h1: 'Digit sum calculator',
      intro: 'Enter a whole number. The digit sum (cross sum, Quersumme in German) adds its digits; adding the digits again until one digit is left gives the digital root. Spaces and thousands commas are ignored.',
      inputs: [
        f('number', 'text', { label: 'Whole number', default: '987654321', maxLength: 1400, hint: 'Up to 1,000 digits' }),
      ],
      output: {
        headline: int('digitSum', 'Digit sum'),
        stats: [
          int('digitalRoot', 'Digital root (repeated digit sum)'), int('alternatingSum', 'Alternating digit sum (from the ones digit)'), int('digits', 'Number of digits'),
          term('div3', 'Divisible by 3'), term('div9', 'Divisible by 9'), term('div11', 'Divisible by 11'),
          int('mod9', 'Remainder when divided by 9'), int('mod11', 'Remainder when divided by 11'),
        ],
        table: { path: 'rows', columns: [{ path: 'step', label: 'Step', format: 'text' }, { path: 'working', label: 'Working', format: 'text' }, { path: 'result', label: 'Result', format: 'text' }] },
      },
      answer: 'Add the digits: the digit sum of 987,654,321 is 9 + 8 + 7 + 6 + 5 + 4 + 3 + 2 + 1 = 45, and adding again, 4 + 5 = 9, gives the digital root 9. A number is divisible by 3 or by 9 exactly when its digit sum is, so 987,654,321 is divisible by both. Its alternating digit sum from the ones digit, 1 - 2 + 3 - 4 + 5 - 6 + 7 - 8 + 9 = 5, is not a multiple of 11, so the number is not either.',
      method: [
        'Digit sum: add every decimal digit. Digital root: repeat the digit sum until one digit is left; for a number above 0 it equals 1 + (n - 1) mod 9, and it is 9 exactly for the multiples of 9.',
        'Because 10 leaves 1 when divided by 9 (and by 3), a number leaves the same remainder as its digit sum: divisible by 3 or 9 exactly when the digit sum is.',
        'Alternating digit sum: + ones - tens + hundreds - thousands and so on. Because 10 leaves 10, that is one less than 11, a number leaves the same remainder by 11 as this sum: divisible by 11 exactly when the alternating sum is a multiple of 11, zero included.',
      ],
      limits: [
        'Whole numbers in base 10 with up to 1,000 digits; a leading sign is ignored, since only the digits are added. Decimal points are read as thousands separators only in groups of three, so enter whole numbers.',
        'Some puzzles and numerology systems define the digit sum differently; this tool uses the plain arithmetic definition.',
      ],
      examples: [
        { id: 'nine-digits', title: '987,654,321', input: { number: '987654321' } },
        { id: 'eleven', title: '918,082: a multiple of 11', input: { number: '918082' } },
        { id: 'power', title: '2 to the power 100 (31 digits)', input: { number: '1267650600228229401496703205376' } },
      ],
      related: ['big-number-calculator', 'factor-calculator', 'prime-factorization-calculator', 'long-division-calculator'],
    },
    {
      ...common, id: 'TM004', slug: 'long-subtraction-calculator', fn: 'tmLongSubtraction',
      terms: { positive: 'Positive', negative: 'Negative: the number taken away is larger', zero: 'Zero: the numbers are equal' },
      name: 'Long Subtraction Calculator', line: 'Column subtraction with borrowing, step by step',
      title: 'Long Subtraction Calculator with Borrowing and Steps | LIVDAR',
      description: 'Subtract whole numbers or decimals in columns, with every borrow shown: the top digit after borrowing, the bottom digit and the result digit for each column.',
      h1: 'Long subtraction calculator',
      intro: 'Enter the top number and the number to take away from it. Decimals are lined up on the point. If the second number is larger, the smaller is taken from the larger and the answer is negative.',
      inputs: [
        f('a', 'text', { label: 'Top number (minuend)', default: '5003', maxLength: 50, hint: 'Up to 30 digits, and up to 10 after the point' }),
        f('b', 'text', { label: 'Number to subtract (subtrahend)', default: '2648', maxLength: 50, hint: 'Up to 30 digits, and up to 10 after the point' }),
      ],
      output: {
        headline: text('difference', 'Difference'),
        stats: [
          text('expression', 'Calculation, lined up'), term('sign', 'Sign of the answer'), text('worked', 'Worked as the larger minus the smaller'),
          int('columns', 'Columns'), int('borrows', 'Borrows'), int('decimals', 'Decimal places'), text('check', 'Check by addition'),
        ],
        table: { path: 'rows', columns: [
          { path: 'column', label: 'Column', format: 'text' }, { path: 'top', label: 'Top digit after borrowing', format: 'text' },
          { path: 'bottom', label: 'Bottom digit', format: 'text' }, { path: 'working', label: 'Working', format: 'text' },
          { path: 'result', label: 'Result digit', format: 'text' }, { path: 'borrow', label: 'Borrow', format: 'text' },
        ] },
      },
      answer: 'Subtract column by column from the right, borrowing 1 from the next column whenever the top digit is smaller. 5,003 - 2,648: in the ones 3 is smaller than 8, so borrow and work 13 - 8 = 5; the tens and hundreds are 0, so each lends on and becomes 9: 9 - 4 = 5 and 9 - 6 = 3; the thousands have lent 1, so 4 - 2 = 2. The difference is 2,355, and 2,355 + 2,648 = 5,003 checks it.',
      method: [
        'Write the numbers under each other with the decimal points lined up; missing decimal places count as zeros.',
        'From the right: if the top digit (less any 1 it has lent) is smaller than the bottom digit, borrow 1 from the next column, which adds 10 to this column; then write top minus bottom. A run of zeros lends on, each zero becoming 9.',
        'If the second number is larger, subtract the smaller from the larger and write the answer as negative. Check: the difference plus the smaller number gives the larger.',
      ],
      limits: [
        'Numbers from 0 up with up to 30 digits before the point and 10 after; for negative numbers or more than two numbers use the integer or scientific calculator.',
        'The answer keeps as many decimal places as the longer number, so 10.5 - 0.5 is written 10.0, as the columns give it.',
      ],
      examples: [
        { id: 'zeros', title: '5,003 - 2,648 (borrowing across zeros)', input: { a: '5003', b: '2648' } },
        { id: 'decimals', title: '12.5 - 3.75', input: { a: '12.5', b: '3.75' } },
        { id: 'negative', title: '1,234 - 5,678 (a negative answer)', input: { a: '1234', b: '5678' } },
      ],
      related: ['long-addition-calculator', 'long-multiplication-calculator', 'long-division-calculator', 'big-number-calculator'],
    },
  ];
}

export const ART = {
  'wet-bulb-temperature-calculator': ['a thermometer with a wet wick cooling in warm humid air', 'two glass thermometers side by side, one wrapped in a damp cloth wick dipping into a small water cup, a few water droplets and a soft sun, no text or digits'],
  'letters-to-numbers-converter': ['decoding a secret message where letters become numbers', 'wooden alphabet blocks with blank faces next to a row of round counting beads, a magnifying glass and a small sealed envelope, no text or digits'],
  'digit-sum-calculator': ['adding up the digits of a long number', 'a long strip of blank number tiles folding into a small stack that ends in a single glowing tile, with a little abacus beside it, no text or digits'],
  'long-subtraction-calculator': ['column subtraction with borrowing on paper', 'a sheet of squared paper with blank columns, a pencil, an eraser and small arrows of clay hopping from one column to the next, no text or digits'],
};
