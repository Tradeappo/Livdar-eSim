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
