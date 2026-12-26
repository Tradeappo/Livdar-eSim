// Unit symbols as each language writes them, where it differs from the
// engine's symbol: metric horsepower is CV in Spanish and Italian, ch in
// French, cv in Portuguese and KM in Polish (PS in German); millilitres are
// written ml in the European languages and Indonesian (mL stays in English,
// Japanese and Korean). Only what is shown changes: slugs and engine codes
// keep the engine's symbols. The acre is written ac outside English, and the
// thousandth of an inch mils in Spanish and Portuguese, where "6 mil" reads as
// six thousand.
export const SYMBOL_L10N = {
  de: { mL: 'ml', acre: 'ac' },
  es: { PS: 'CV', mL: 'ml', acre: 'ac', mil: 'mils' },
  fr: { PS: 'ch', mL: 'ml', acre: 'ac' },
  it: { PS: 'CV', mL: 'ml', acre: 'ac' },
  pt: { PS: 'cv', mL: 'ml', acre: 'ac', mil: 'mils' },
  pl: { PS: 'KM', mL: 'ml', acre: 'ac' },
  id: { mL: 'ml', acre: 'ac' },
};

export const symbolIn = (lang, symbol) => SYMBOL_L10N[lang]?.[symbol] || symbol;
