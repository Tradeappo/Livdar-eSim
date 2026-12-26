// Results an engine writes as text ("Circumference = 2 x π x 10", "1 in 120")
// on a memory page (auto/tm.js, RESULT_TEXT in auto/eligible.js). Pure and free
// of language packs, so the browser may load it.
//
// A formula (digits, signs, unit symbols, single letters, function names) is
// the same in every language: only its number separators change. Any other text
// is looked up in the memory by its template, the text with each number
// replaced by {1}, {2}...: one entry answers for every number a reader enters.
import { formatLocalized } from './format.js';

// A minus sign with no space after it belongs to the number; "x - 3" is a subtraction.
// A raised exponent after a number (3¹²) is a number of its own.
const NUMBER = /(?<![\d)])-?\d+(?:,\d{3})*(?:\.\d+)?|(?<=\d)[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g;
// Function names and unit symbols that are not words of any language. An
// uppercase abbreviation (GCF, LCD) is a word: it differs between languages.
const SYMBOL = new Set(['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'ln', 'log', 'exp',
  'mm', 'cm', 'km', 'ft', 'in', 'mi', 'yd', 'kg', 'mg', 'lb', 'oz', 'ml', 'mL', 'ms', 'min', 'kW', 'lm', 'lux', 'rad', 'Hz', 'Pa', 'sqrt']);

// A result past the largest number of the engine reads as the sign, not as a word.
const plain = (v) => String(v).replace(/Infinity/g, '∞');

export function formulaText(v) {
  if (v === null || v === undefined) return true;
  const letters = plain(v).match(/\p{L}+/gu) || [];
  // "x" is the times sign and a variable. A capital or small letter alone is a variable.
  return letters.every((w) => [...w].length === 1 || SYMBOL.has(w) || /^[a-zπθΔφλ]{2}$/u.test(w) && /[πθΔφλ]/u.test(w));
}

export function textTemplate(text) {
  const numbers = [];
  const template = plain(text).replace(NUMBER, (n) => { numbers.push(n); return `{${numbers.length}}`; });
  return { template, numbers };
}

// The memory key of a text: the text itself when it has no number.
export const textKey = (text) => textTemplate(text).template;

const local = (s, locale) => formatLocalized('numText', s, { locale });

// dict: { template: translated template }. Returns null when a text with words
// has no translation (the audit reports it; the reader sees the English text).
export function translateResultText(dict, locale, text) {
  if (text === null || text === undefined) return text;
  const s = plain(text);
  if (formulaText(s)) return local(s, locale);
  const { template, numbers } = textTemplate(s);
  const t = dict?.[template];
  return t ? t.replace(/\{(\d+)\}/g, (m, i) => local(numbers[i - 1] ?? '', locale)) : null;
}
export const resultTextIn = (dict, locale, text) => translateResultText(dict, locale, text) ?? local(String(text), locale);
