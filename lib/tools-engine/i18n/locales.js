// One registry for the languages and markets of the Toolkit.
//
// A language is one line in LANGUAGES: its Intl locale, the market whose
// measured demand it serves, the currency and unit system that market uses by
// default. Number, date, plural and currency formatting all come from Intl, so
// adding a language needs no formatting code. Translations (UI, CHROME, tool
// packs) are separate files keyed by the same code; a missing translation falls
// back to English and the tests list what is missing.
//
// MARKET_RULES holds the local conventions a tool may need (distance, fuel
// economy, temperature, week start, currency). Only conventions that differ
// from the default are written; everything else is metric with the market's
// own currency. Currency per market is written only for the markets listed:
// a market without a currency here lets the reader choose.
//
// To add a language: one line here, one CHROME entry, one UI entry (engine
// pages) and the tool packs to translate. To add a market rule: one line in
// MARKET_RULES with the source of the convention in a comment.

export const LANGUAGES = {
  en: { intl: 'en-GB', market: null, currency: 'EUR', units: 'metric', siteLocale: true },
  de: { intl: 'de-DE', market: 'DE', currency: 'EUR', units: 'metric', siteLocale: true },
  es: { intl: 'es-ES', market: 'ES', currency: 'EUR', units: 'metric', siteLocale: true },
  pl: { intl: 'pl-PL', market: 'PL', currency: 'PLN', units: 'metric', siteLocale: true },
  pt: { intl: 'pt-BR', market: 'BR', currency: 'BRL', units: 'metric', siteLocale: true },
  ja: { intl: 'ja-JP', market: 'JP', currency: 'JPY', units: 'metric', siteLocale: true },
  id: { intl: 'id-ID', market: 'ID', currency: 'IDR', units: 'metric', siteLocale: true },
  ko: { intl: 'ko-KR', market: 'KR', currency: 'KRW', units: 'metric', siteLocale: true },
  ro: { intl: 'ro-RO', market: 'RO', currency: 'RON', units: 'metric', siteLocale: true },
  fr: { intl: 'fr-FR', market: 'FR', currency: 'EUR', units: 'metric', siteLocale: true },
  it: { intl: 'it-IT', market: 'IT', currency: 'EUR', units: 'metric', siteLocale: true },
  // A language with Toolkit pages only (not a locale of the rest of the site).
  hu: { intl: 'hu-HU', market: 'HU', currency: 'HUF', units: 'metric', siteLocale: false },
};

// Default: metric, km, L/100 km, Celsius. The first day of the week comes from
// Intl (weekStartOf) where the runtime knows it, else Monday (ISO 8601).
export const DEFAULT_RULES = { distance: 'km', fuelEconomy: 'l100km', volume: 'l', temperature: 'C', speed: 'kmh' };

// Conventions that differ from the default. Each one is a published fact of
// that market (road signs, the unit on fuel economy labels, the weather
// service unit), not a preference.
export const MARKET_RULES = {
  US: { currency: 'USD', distance: 'mi', fuelEconomy: 'mpg-us', volume: 'gal-us', temperature: 'F', speed: 'mph' }, // EPA fuel economy label (mpg), NWS (F)
  GB: { currency: 'GBP', distance: 'mi', fuelEconomy: 'mpg-uk', speed: 'mph' }, // road signs in miles (Traffic Signs Regulations 2016), fuel economy in mpg
  BR: { currency: 'BRL', fuelEconomy: 'kmpl' }, // INMETRO vehicle label (km/l)
  DE: { currency: 'EUR' }, ES: { currency: 'EUR' }, PT: { currency: 'EUR' }, FR: { currency: 'EUR' }, IT: { currency: 'EUR' }, NL: { currency: 'EUR' }, AT: { currency: 'EUR' },
  PL: { currency: 'PLN' }, RO: { currency: 'RON' }, HU: { currency: 'HUF' }, CZ: { currency: 'CZK' },
  JP: { currency: 'JPY' }, KR: { currency: 'KRW' }, ID: { currency: 'IDR' },
  CH: { currency: 'CHF' }, AE: { currency: 'AED' }, SG: { currency: 'SGD' }, AR: { currency: 'ARS' }, MC: { currency: 'EUR' },
};

export const rulesFor = (market) => ({ ...DEFAULT_RULES, ...(market ? MARKET_RULES[market] || {} : {}) });
export const languageOf = (lang) => LANGUAGES[lang] || null;
export const intlOf = (lang) => (LANGUAGES[lang] || LANGUAGES.en).intl;
// Rules for a page language: its market's conventions, its default currency.
export function localeRules(lang) {
  const L = LANGUAGES[lang] || LANGUAGES.en;
  return { ...rulesFor(L.market), currency: L.currency, intl: L.intl, lang };
}

// Display names in the page language, from Intl (no translation table).
export function countryName(code, lang = 'en') {
  try { return new Intl.DisplayNames([intlOf(lang)], { type: 'region' }).of(code) || code; } catch { return code; }
}
export function currencyName(code, lang = 'en') {
  try { return new Intl.DisplayNames([intlOf(lang)], { type: 'currency' }).of(code) || code; } catch { return code; }
}

// 1 = Monday ... 7 = Sunday, as Intl.Locale weekInfo gives it.
export function weekStartOf(lang) {
  try {
    const loc = new Intl.Locale(intlOf(lang));
    const info = typeof loc.getWeekInfo === 'function' ? loc.getWeekInfo() : loc.weekInfo;
    if (info && info.firstDay) return info.firstDay;
  } catch { /* fall back */ }
  return 1;
}

// A language's own name for itself (Deutsch, polski, 日本語), capitalised, for
// the list of language versions of a page.
const AUTONYM_OVERRIDES = { id: 'Bahasa Indonesia' };
export function autonym(code) {
  if (AUTONYM_OVERRIDES[code]) return AUTONYM_OVERRIDES[code];
  try {
    const n = new Intl.DisplayNames([code], { type: 'language' }).of(code);
    return n && n !== code ? n.charAt(0).toLocaleUpperCase(code) + n.slice(1) : code.toUpperCase();
  } catch {
    return code.toUpperCase();
  }
}

