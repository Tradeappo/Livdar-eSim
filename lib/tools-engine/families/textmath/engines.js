// Family textmath: engine functions (owned by its builder).
//
// Wet bulb temperature (Stull 2011), letters to numbers (A1Z26 both ways),
// the digit sum with the digital root and the alternating digit sum, and long
// subtraction with borrowing. Pure functions; every input is checked here.
// Whole numbers are read as their decimal digits and worked with BigInt, so
// no floating point error reaches a digit.

import { EngineInputError } from '../../core.js';
import { dewPointC, heatIndexF } from '../../engines/weather.js';

const err = (code, field) => new EngineInputError(code, field);
const need = (v, field, { min = -Infinity, max = Infinity } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw err('required', field);
  if (v < min) throw err('below_min', field);
  if (v > max) throw err('above_max', field);
  return v;
};
const pick = (v, options, field) => {
  if (!options.includes(v)) throw err('invalid_option', field);
  return v;
};
const r1 = (x) => {
  const v = Math.round(x * 10) / 10;
  return Object.is(v, -0) ? 0 : v;
};
const group = (s) => String(s).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

// ---- 1. Wet bulb temperature (Stull 2011) ----------------------------------------------

const toF = (c) => c * 9 / 5 + 32;
const toC = (f) => (f - 32) * 5 / 9;

// Stull (2011), J. Appl. Meteor. Climatol. 50: 2267 to 2269, eq. 1: wet bulb
// temperature in °C from air temperature T in °C and relative humidity RH in %,
// fitted at a pressure of 101.325 kPa.
export function tmStullWetBulbC(T, RH) {
  return T * Math.atan(0.151977 * Math.sqrt(RH + 8.313659))
    + Math.atan(T + RH) - Math.atan(RH - 1.676331)
    + 0.00391838 * RH ** 1.5 * Math.atan(0.023101 * RH)
    - 4.686035;
}

export const TM_RH_TABLE = [10, 20, 30, 40, 50, 60, 70, 80, 90, 99];

export function tmWetBulb({ temperature, unit = 'c', humidity }) {
  pick(unit, ['c', 'f'], 'unit');
  need(temperature, 'temperature');
  need(humidity, 'humidity', { min: 5, max: 99 });
  const f = unit === 'f';
  const Tc = f ? toC(temperature) : temperature;
  if (Tc < -20 - 1e-9) throw err('below_min', 'temperature');
  if (Tc > 50 + 1e-9) throw err('above_max', 'temperature');
  // The wet bulb can never be warmer than the air; the fit can overshoot by a
  // few hundredths of a degree near saturation, so it is capped at the air temperature.
  const wb = (rh) => Math.min(tmStullWetBulbC(Tc, rh), Tc);
  const twC = wb(humidity);
  const tdC = dewPointC(Tc, humidity);
  const Tf = toF(Tc);
  const hiF = Tf >= 80 ? heatIndexF(Tf, humidity) : null;
  const u = f ? '°F' : '°C';
  const show = (c) => ({ n: r1(f ? toF(c) : c), u });
  const showDiff = (dc) => ({ n: r1(f ? dc * 9 / 5 : dc), u });
  const table = TM_RH_TABLE.map((rh) => ({ humidity: rh, wetBulb: show(wb(rh)), dewPoint: show(dewPointC(Tc, rh)) }));
  const assumptions = ['Stull (2011) fit at sea level pressure (101.325 kPa); higher ground lowers the wet bulb slightly.'];
  if (twC < 0) assumptions.push('Below 0 °C the fit treats the wet bulb as covered in water, not ice.');
  return {
    values: {
      wetBulb: show(twC),
      wetBulbOther: { n: r1(f ? twC : toF(twC)), u: f ? '°C' : '°F' },
      depression: showDiff(Tc - twC),
      dewPoint: show(tdC),
      heatIndex: hiF == null ? null : { n: r1(f ? hiF : toC(hiF)), u },
      air: { n: r1(f ? Tc : Tf), u: f ? '°C' : '°F' },
      table,
    },
    assumptions,
  };
}

// ---- 2. Letters to numbers (A1Z26) ---------------------------------------------------------

const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LETTER_SEPS = { hyphen: '-', space: ' ', comma: ', ', dot: '.' };
// Accented Latin letters count as their base letter (é is e, Å is a).
const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export function tmLettersNumbers({ mode = 'toNumbers', text, separator = 'hyphen', start = '1', other = 'keep' }) {
  pick(mode, ['toNumbers', 'toLetters'], 'mode');
  pick(separator, Object.keys(LETTER_SEPS), 'separator');
  pick(start, ['1', '0'], 'start');
  pick(other, ['keep', 'drop'], 'other');
  if (typeof text !== 'string' || !text.trim()) throw err('required', 'text');
  if (text.length > 500) throw err('too_long', 'text');
  const s0 = start === '1' ? 1 : 0;
  const counts = new Array(26).fill(0);
  const keep = other === 'keep';
  let result = '';
  let letters = 0; let sum = 0; let unknown = 0;
  const words = []; let word = { text: '', sum: 0 };
  const endWord = () => { if (word.text) words.push(word); word = { text: '', sum: 0 }; };
  const addLetter = (i) => {
    counts[i] += 1; letters += 1; sum += i + s0;
    word.text += ALPHA[i]; word.sum += i + s0;
  };

  if (mode === 'toNumbers') {
    const sep = LETTER_SEPS[separator];
    const wordSep = separator === 'hyphen' ? ' ' : ' / ';
    let joined = false; // the last thing written was a letter number of this word
    let pendingBreak = false;
    for (const ch of plain(text)) {
      const up = ch.toUpperCase();
      const i = ALPHA.indexOf(up);
      if (i >= 0 && up.length === 1) {
        if (pendingBreak && result) result += wordSep;
        pendingBreak = false;
        if (joined) result += sep;
        result += String(i + s0);
        joined = true;
        addLetter(i);
      } else if (/\s/.test(ch)) {
        pendingBreak = true; joined = false; endWord();
      } else if (keep) {
        if (pendingBreak && result) result += wordSep;
        pendingBreak = false;
        result += ch; joined = false;
      }
    }
    endWord();
  } else {
    // Numbers are separated by spaces, commas, hyphens, dots or semicolons; a
    // slash or two spaces start a new word, and when hyphens join the numbers
    // of a word, one space does.
    const hyphenWords = /\d\s*-\s*\d/.test(text);
    const tokens = text.match(/\d+|\/|\s+|[,;.\-]|[^\d\s]/gu) || [];
    let pendingBreak = false;
    const write = (s) => {
      if (pendingBreak && result) result += ' ';
      pendingBreak = false;
      result += s;
    };
    for (const t of tokens) {
      if (/^\d+$/.test(t)) {
        const n = Number(t);
        const i = t.length <= 3 ? n - s0 : -1;
        if (i >= 0 && i < 26) { write(ALPHA[i]); addLetter(i); } else { write('?'); unknown += 1; }
      } else if (t === '/') { pendingBreak = true; endWord(); } else if (/^\s+$/.test(t)) {
        if (hyphenWords || t.length >= 2) { pendingBreak = true; endWord(); }
      } else if (/^[,;.\-]$/.test(t)) {
        // a separator between numbers: not written out
      } else if (keep) { write(t); }
    }
    endWord();
  }
  if (!letters) throw err('invalid_text', 'text');
  const table = counts.map((c, i) => ({ letter: ALPHA[i], number: i + s0, count: c }));
  const shown = words.slice(0, 12).map((w) => `${w.text} ${w.sum}`).join(', ') + (words.length > 12 ? ', ...' : '');
  return {
    values: {
      result: result.trim(),
      sum, letters, words: words.length,
      wordSums: words.length > 1 ? shown : null,
      unknown: unknown || null,
      table,
    },
    assumptions: [start === '1' ? 'A is 1 and Z is 26 (A1Z26).' : 'A is 0 and Z is 25.', 'Accented letters count as their base letter; other characters are kept or dropped as chosen.'],
  };
}

// ---- 3. Digit sum, digital root, alternating digit sum -----------------------------------

const MAX_DIGITS = 1000;
const listDigits = (ds) => (ds.length <= 24 ? ds.join(' + ') : `${ds.slice(0, 10).join(' + ')} + ... + ${ds.slice(-4).join(' + ')}`);

// Reads a whole number typed with optional spaces, commas, dots or apostrophes
// between groups of digits and an optional leading sign; returns its digits.
export function tmReadWhole(raw, field, maxDigits) {
  if (typeof raw !== 'string' || !raw.trim()) throw err('required', field);
  let s = raw.trim().replace(/[\s_']/g, '');
  let negative = false;
  if (/^[+-]/.test(s)) { negative = s[0] === '-'; s = s.slice(1); }
  if (/^\d{1,3}([,.]\d{3})+$/.test(s)) s = s.replace(/[,.]/g, '');
  if (!/^\d+$/.test(s)) throw err('not_an_integer', field);
  s = s.replace(/^0+(?=\d)/, '');
  if (s.length > maxDigits) throw err('above_max', field);
  return { digits: s, negative };
}

export function tmDigitSum({ number }) {
  const { digits, negative } = tmReadWhole(number, 'number', MAX_DIGITS);
  const ds = digits.split('').map(Number);
  const rows = [];
  const sum = ds.reduce((a, b) => a + b, 0);
  rows.push({ step: 'Digit sum', working: `${listDigits(ds)} (${group(ds.length)} digits)`, result: group(sum) });
  let r = sum; let iterations = 1;
  while (r >= 10) {
    const d = String(r).split('').map(Number);
    const next = d.reduce((a, b) => a + b, 0);
    rows.push({ step: `Digit sum of ${group(r)}`, working: d.join(' + '), result: String(next) });
    r = next; iterations += 1;
  }
  // Alternating digit sum from the ones digit: + ones - tens + hundreds ...
  const rev = [...ds].reverse();
  const alt = rev.reduce((a, d, i) => a + (i % 2 ? -d : d), 0);
  const altShown = rev.length <= 24
    ? rev.map((d, i) => (i === 0 ? String(d) : `${i % 2 ? '-' : '+'} ${d}`)).join(' ')
    : `${rev.slice(0, 10).map((d, i) => (i === 0 ? String(d) : `${i % 2 ? '-' : '+'} ${d}`)).join(' ')} ...`;
  rows.push({ step: 'Alternating digit sum (from the ones digit)', working: altShown, result: alt < 0 ? `negative ${group(-alt)}` : group(alt) });
  const big = BigInt(digits);
  const mod3 = Number(big % 3n); const mod9 = Number(big % 9n); const mod11 = Number(big % 11n);
  rows.push({ step: 'Divisible by 3?', working: `Digit sum ${group(sum)} leaves ${sum % 3} when divided by 3`, result: mod3 === 0 ? 'Yes' : 'No' });
  rows.push({ step: 'Divisible by 9?', working: `Digit sum ${group(sum)} leaves ${sum % 9} when divided by 9`, result: mod9 === 0 ? 'Yes' : 'No' });
  rows.push({ step: 'Divisible by 11?', working: `Alternating sum ${alt < 0 ? `negative ${group(-alt)}` : group(alt)} leaves ${((alt % 11) + 11) % 11} when divided by 11`, result: mod11 === 0 ? 'Yes' : 'No' });
  const assumptions = ['The digit sum adds the decimal digits; the digital root repeats it until one digit is left.'];
  if (negative) assumptions.push('The sign is ignored: only the digits are added.');
  return {
    values: {
      digitSum: sum,
      digitalRoot: r,
      iterations,
      alternatingSum: alt,
      digits: ds.length,
      div3: mod3 === 0 ? 'yes' : 'no',
      div9: mod9 === 0 ? 'yes' : 'no',
      div11: mod11 === 0 ? 'yes' : 'no',
      mod9, mod11,
      rows,
    },
    assumptions,
  };
}

// ---- 4. Long subtraction with borrowing -----------------------------------------------

const PLACES_UP = ['Ones', 'Tens', 'Hundreds', 'Thousands', 'Ten thousands', 'Hundred thousands', 'Millions', 'Ten millions', 'Hundred millions', 'Billions', 'Ten billions', 'Hundred billions'];
const PLACES_DOWN = ['Tenths', 'Hundredths', 'Thousandths', 'Ten thousandths', 'Hundred thousandths', 'Millionths', 'Ten millionths', 'Hundred millionths', 'Billionths', 'Ten billionths'];
const placeName = (p) => (p < 0 ? PLACES_DOWN[-p - 1] : PLACES_UP[p] || `10^${p}`);

// A non negative decimal typed with optional thousands commas: { i, f } digit strings.
export function tmReadDecimal(raw, field, { maxInt = 30, maxFrac = 10 } = {}) {
  if (typeof raw !== 'string' || !raw.trim()) throw err('required', field);
  let s = raw.trim().replace(/[\s_']/g, '');
  if (s.startsWith('+')) s = s.slice(1);
  if (s.startsWith('-')) throw err('negative_value', field);
  if (/^\d{1,3}(,\d{3})+(\.\d*)?$/.test(s)) s = s.replace(/,/g, '');
  if (!/^(\d+(\.\d*)?|\.\d+)$/.test(s)) throw err('not_a_number', field);
  const [i, f = ''] = s.split('.');
  const ip = i.replace(/^0+(?=\d)/, '') || '0';
  if (ip.length > maxInt || f.length > maxFrac) throw err('above_max', field);
  return { i: ip, f };
}

export function tmLongSubtraction({ a, b }) {
  const A = tmReadDecimal(a, 'a');
  const B = tmReadDecimal(b, 'b');
  const dp = Math.max(A.f.length, B.f.length);
  const ai = BigInt(A.i + A.f.padEnd(dp, '0'));
  const bi = BigInt(B.i + B.f.padEnd(dp, '0'));
  const negative = bi > ai;
  const [top, bottom] = negative ? [bi, ai] : [ai, bi];
  const width = Math.max(top.toString().length, dp + 1);
  const digitsOf = (x) => x.toString().padStart(width, '0').split('').map(Number).reverse();
  const T = digitsOf(top); const Bd = digitsOf(bottom);
  const rows = []; let lent = 0; let borrows = 0;
  for (let k = 0; k < width; k += 1) {
    const d = T[k]; const s = Bd[k];
    let v = d - lent;
    const needs = v < s;
    if (needs) { v += 10; borrows += 1; }
    const res = v - s;
    let topShown = String(d);
    if (lent && needs) topShown = `${d} - 1 + 10 = ${v}`;
    else if (lent) topShown = `${d} - 1 = ${v}`;
    else if (needs) topShown = `${d} + 10 = ${v}`;
    rows.push({
      column: placeName(k - dp),
      top: topShown,
      bottom: String(s),
      working: `${v} - ${s} = ${res}`,
      result: String(res),
      borrow: needs ? `1 from the ${placeName(k + 1 - dp).toLowerCase()}` : '',
    });
    lent = needs ? 1 : 0;
  }
  const diff = (top - bottom).toString().padStart(dp + 1, '0');
  const ip = diff.slice(0, diff.length - dp) || '0';
  const fp = dp ? diff.slice(diff.length - dp) : '';
  const fmt = (p) => `${group(p.i)}${dp ? `.${p.f.padEnd(dp, '0')}` : ''}`;
  const abs = `${group(ip)}${dp ? `.${fp}` : ''}`;
  const zero = top === bottom;
  const [shownTop, shownBottom] = negative ? [fmt(B), fmt(A)] : [fmt(A), fmt(B)];
  return {
    values: {
      difference: negative ? `negative ${abs}` : abs,
      sign: zero ? 'zero' : negative ? 'negative' : 'positive',
      expression: `${fmt(A)} - ${fmt(B)}`,
      worked: negative ? `${shownTop} - ${shownBottom} = ${abs}` : null,
      columns: rows.length,
      borrows,
      decimals: dp,
      check: `${abs} + ${shownBottom} = ${shownTop}`,
      rows,
    },
    assumptions: negative
      ? ['The bottom number is larger, so the smaller number is taken from the larger and the answer is negative.']
      : ['Numbers are lined up on the decimal point (missing decimal places count as zeros) and subtracted column by column from the right, borrowing 1 from the next column when the top digit is smaller.'],
  };
}

export const ENGINES = { EVERYDAY: { tmWetBulb, tmLettersNumbers, tmDigitSum, tmLongSubtraction } };
