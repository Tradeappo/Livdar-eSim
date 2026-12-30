// Unit symbols as each language writes them, where it differs from the
// engine's symbol. Metric horsepower is CV in Spanish and Italian, ch in
// French, cv in Portuguese and KM in Polish (PS in German). Millilitres are
// ml in the European languages and Indonesian (mL stays in English, Japanese
// and Korean). German writes l for the litre, sm for the nautical mile and kp
// (kilopond) for the kilogram-force. The acre is ac outside English, and the
// thousandth of an inch mils in Spanish and Portuguese, where "6 mil" reads
// as six thousand. Only what is shown changes: slugs and engine codes keep
// the engine's symbols.
export const SYMBOL_L10N = {
  de: { L: 'l', mL: 'ml', acre: 'ac', nmi: 'sm', kgf: 'kp', 'kgf·m': 'kp·m' },
  es: { PS: 'CV', mL: 'ml', acre: 'ac', mil: 'mils' },
  fr: { PS: 'ch', mL: 'ml', acre: 'ac' },
  it: { PS: 'CV', mL: 'ml', acre: 'ac' },
  pt: { PS: 'cv', mL: 'ml', acre: 'ac', mil: 'mils' },
  pl: { PS: 'KM', mL: 'ml', acre: 'ac' },
  id: { mL: 'ml', acre: 'ac' },
};

export const symbolIn = (lang, symbol) => SYMBOL_L10N[lang]?.[symbol] || symbol;

// Unit names that are words rather than symbols take the plural of the number
// (Intl plural rules): "1 taza estadounidense", "1,5 tazas estadounidenses", "1,5 tasse US".
export const UNIT_WORDS = {
  de: { 'US cup': ['US-Cup', 'US-Cups'] },
  es: { 'US cup': ['taza estadounidense', 'tazas estadounidenses'] },
  fr: { 'US cup': ['tasse US', 'tasses US'] },
  it: { 'US cup': ['tazza US', 'tazze US'] },
  pt: { 'US cup': ['xícara americana', 'xícaras americanas'] },
};

export function unitWordIn(lang, symbol, n) {
  const w = UNIT_WORDS[lang]?.[symbol];
  if (!w) return null;
  let one = Math.abs(n) === 1;
  try { one = new Intl.PluralRules(lang).select(Math.abs(n)) === 'one'; } catch { /* keep the plain rule */ }
  if (n === 0 && lang === 'pt') one = false; // Portuguese writes "0 xícaras", as format.js writes "0 dias"
  return one ? w[0] : w[1];
}

// Unit names a tool writes as words of the page language, by English symbol:
// the fuel range calculator's tank, reserve and usable fuel (format 'qtyNamed'
// in ./format.js, and the field unit in ../mode-labels.js). They are the names
// the translation memory gives the fields (tm/<lang>.js; a test keeps them
// equal). A pair is [singular, plural], chosen by the Intl plural rules of the
// number: "1 US-Gallone", "11 US-Gallonen", "1 galão (EUA)", "0 galões (EUA)".
// A single name is an abbreviation that does not change. The litre keeps its
// symbol (L, or l in German, SYMBOL_L10N).
export const UNIT_NAMES = {
  de: { 'US gal': ['US-Gallone', 'US-Gallonen'], 'UK gal': ['brit. Gallone', 'brit. Gallonen'] },
  pt: { 'US gal': ['galão (EUA)', 'galões (EUA)'], 'UK gal': ['galão (RU)', 'galões (RU)'] },
  es: { 'US gal': 'gal (EE. UU.)', 'UK gal': 'gal (R. U.)' },
  fr: { 'US gal': 'gal US', 'UK gal': 'gal UK' },
  it: { 'US gal': 'gal USA', 'UK gal': 'gal UK' },
  pl: { 'US gal': 'gal. USA', 'UK gal': 'gal. bryt.' },
  id: { 'US gal': 'gal AS', 'UK gal': 'gal Inggris' },
  ja: { 'US gal': '米ガロン', 'UK gal': '英ガロン' },
  ko: { 'US gal': '미국 갤런', 'UK gal': '영국 갤런' },
};

const pluralOne = (lang, n) => {
  if (!Number.isFinite(n)) return false;
  if (n === 0 && lang === 'pt') return false; // Brazil writes "0 galões", as format.js writes "0 dias"
  try { return new Intl.PluralRules(lang).select(Math.abs(n)) === 'one'; } catch { return Math.abs(n) === 1; }
};
const formOf = (lang, w, n) => (Array.isArray(w) ? w[pluralOne(lang, n) ? 0 : 1] : w);

// The name of a unit (English symbol) in the page language that agrees with n, or null.
export function unitNameIn(lang, symbol, n) {
  const w = UNIT_NAMES[lang]?.[symbol];
  return w ? formOf(lang, w, n) : null;
}

// A unit name as a page writes it (either form, or the English symbol), in the
// form that agrees with n: the unit after a number typed in a field. Text that
// is not a unit name is returned as it is.
export function unitNameAgreeing(lang, text, n) {
  for (const [symbol, w] of Object.entries(UNIT_NAMES[lang] || {})) {
    if (text === symbol || (Array.isArray(w) ? w.includes(text) : w === text)) return formOf(lang, w, n);
  }
  return text;
}
