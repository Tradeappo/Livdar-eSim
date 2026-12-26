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
