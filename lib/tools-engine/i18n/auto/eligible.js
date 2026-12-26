// Which localized pages the central generator may build (see
// docs/seo-microtools/LOCALIZATION_PIPELINE.md).
//
// Rule: the translation memory builds the page of tool T in language L only
// when the pair `L:T` is listed here, and a pair is listed only when
//  (a) T is live in English (APPROVED) or a member of Wave 3a, 4 or 5;
//  (b) a native query with T's exact intent was measured in L's market at or
//      above the demand threshold kept in seo-data (threshold, figures and
//      sources stay in the private register, never here);
//  (c) T makes sense in that market as it is: no jurisdiction rule it does not
//      implement, no page per country or city, a national product keeps its
//      own currency. A tool that first needs a new mode for that market is
//      listed in the private table, not here.
// Hand-written pages are outside this list and stay as they are. A listed
// pair is still HOLD: preview only, noindex, never approved as a side effect
// (approve.mjs needs --include-generated and the owner's explicit decision).
//
// scope: why (a) holds. 'live' (English page published) or the wave.
export const ELIGIBLE = {
  de: {
    'dividend-yield-calculator': 'wave3a',
    'clothing-size-converter': 'wave3a',
    'dog-age-calculator': 'live',
    'feels-like-temperature-calculator': 'live',
  },
  es: { 'grams-to-cups-converter': 'wave3a' },
  fr: { 'clothing-size-converter': 'wave3a', 'deck-calculator': 'live' },
  it: { 'golden-hour-calculator': 'wave3a', 'clothing-size-converter': 'wave3a' },
  pt: { 'grams-to-cups-converter': 'wave3a', 'dog-age-calculator': 'live' },
  ja: { 'jet-lag-calculator': 'wave3a' },
};

// Market defaults of a generated page, beyond the central ones (auto/tm.js:
// a place input opens on the language's home city or airport, a unit switch
// on its metric preset, money on the market currency): the size system a
// reader of that language knows, a destination other than the reader's own zone.
export const MARKET_DEFAULTS = {
  'de:clothing-size-converter': { system: 'eu', size: 38 },
  'fr:clothing-size-converter': { system: 'fr', size: 40 },
  'it:clothing-size-converter': { system: 'it', size: 44 },
  'ja:jet-lag-calculator': { to: 'Europe/Paris' },
};

// Pairs whose page goes without the English questions: they only work in the
// English unit system, which the market does not use, or they were written
// after the page (faq-tools.js, 27 December 2026) and are not in the memory yet.
const LATER = 'questions written after the page, not in the memory yet';
export const FAQ_SKIP = {
  'fr:deck-calculator': 'questions in feet and inches only',
  'de:dividend-yield-calculator': LATER,
  'de:clothing-size-converter': LATER,
  'fr:clothing-size-converter': LATER,
  'it:clothing-size-converter': LATER,
  'es:grams-to-cups-converter': LATER,
  'pt:grams-to-cups-converter': LATER,
  'ja:jet-lag-calculator': LATER,
  'it:golden-hour-calculator': LATER,
};

export const isEligible = (lang, enSlug) => Boolean(ELIGIBLE[lang]?.[enSlug]);
export const eligiblePairs = () => Object.entries(ELIGIBLE).flatMap(([lang, o]) => Object.entries(o).map(([enSlug, scope]) => ({ lang, enSlug, scope })));

// Results in format 'text' that carry no words in any language: size codes,
// clock times, UTC offsets. The engine builds them from numbers and fixed
// codes only (life/engines.js lfClothingSize, travel_time/engines.js
// ttJetLag), so a localized page may show them as they are. A path listed here
// is checked by tests/tools-engine-i18n-eligible.test.mjs on the default run,
// every example and every choice of the select inputs: each value must pass
// neutralText. `table.<path>` names a column.
export const NEUTRAL_TEXT = {
  'clothing-size-converter': ['headline', 'us', 'uk', 'ukUs', 'eu', 'fr', 'it', 'letter', 'table.letter'],
  'jet-lag-calculator': ['fromOffset', 'toOffset', 'table.bedtime', 'table.wake'],
};

// Texts an engine writes only for inputs that no automatic run reaches (two
// zones a whole day apart): `i18n-tm.mjs --runtime` adds them to the texts the
// memory must translate, like those of the default run.
export const EXTRA_RUNTIME = {
  'jet-lag-calculator': ['The clocks differ by a whole day: the same clock time on another date, so the body clock does not shift.'],
};

// No word in any language: digits, signs and codes of one to four capitals
// (US, EU, UTC, XL, S).
export const neutralText = (v) => v === null || v === undefined
  || String(v).replace(/[()/%.,:+=·°0-9-]/g, ' ').split(/\s+/).filter(Boolean).every((w) => /^[A-Z]{1,4}$/.test(w));
