// Unit symbols as each language writes them, where it differs from the
// engine's symbol: metric horsepower is CV in Spanish and Italian, ch in
// French, cv in Portuguese and KM in Polish (PS in German); millilitres are
// written ml in the European languages and Indonesian (mL stays in English,
// Japanese and Korean). Only what is shown changes: slugs and engine codes
// keep the engine's symbols.
export const SYMBOL_L10N = {
  de: { mL: 'ml' },
  es: { PS: 'CV', mL: 'ml' },
  fr: { PS: 'ch', mL: 'ml' },
  it: { PS: 'CV', mL: 'ml' },
  pt: { PS: 'cv', mL: 'ml' },
  pl: { PS: 'KM', mL: 'ml' },
  id: { mL: 'ml' },
};

export const symbolIn = (lang, symbol) => SYMBOL_L10N[lang]?.[symbol] || symbol;
