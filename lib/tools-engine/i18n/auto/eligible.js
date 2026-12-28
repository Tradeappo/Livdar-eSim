// Which localized pages the central generator may build (see
// docs/seo-microtools/LOCALIZATION_PIPELINE.md).
//
// Rule: the translation memory builds the page of tool T in language L only
// when the pair `L:T` is listed here, and a pair is listed only when
//  (a) T is live in English (APPROVED), a member of Wave 3a, 4 or 5, or a new
//      tool of batch 40 (family l1work), published together with its English page;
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
    'old-currency-to-euro-converter': 'batch40',
    'early-payment-discount-calculator': 'batch40',
    'dividend-yield-calculator': 'wave3a',
    'clothing-size-converter': 'wave3a',
    'dog-age-calculator': 'live',
    'feels-like-temperature-calculator': 'live',
    'unit-converter': 'live',
    'ratio-calculator': 'live',
    'scale-calculator': 'live',
    'random-number-generator': 'live',
    'area-calculator': 'live',
    'circle-calculator': 'live',
    'cylinder-volume-calculator': 'live',
    'triangle-calculator': 'live',
    'trapezoid-area-calculator': 'live',
    'right-triangle-calculator': 'live',
    'cuboid-calculator': 'live',
    'perimeter-calculator': 'live',
    'square-root-calculator': 'live',
    'fraction-calculator': 'live',
    'slope-calculator': 'live',
    'random-letter-generator': 'live',
    'density-calculator': 'live',
    'standard-deviation-calculator': 'live',
    'rental-yield-calculator': 'live',
    'time-unit-converter': 'live',
    'length-converter': 'live',
    'volume-converter': 'live',
    'driving-time-calculator': 'live',
    'voltage-divider-calculator': 'live',
    'savings-goal-calculator': 'live',
    'heating-cost-calculator': 'live',
    'ev-range-calculator': 'live',
    'three-phase-current-calculator': 'live',
    'free-fall-calculator': 'live',
    'net-worth-calculator': 'live',
  },
  es: {
    'grams-to-cups-converter': 'wave3a',
    'unit-converter': 'live',
    'ratio-calculator': 'live',
    'scale-calculator': 'live',
    'circle-calculator': 'live',
    'cylinder-volume-calculator': 'live',
    'triangle-calculator': 'live',
    'trapezoid-area-calculator': 'live',
    'right-triangle-calculator': 'live',
    'sphere-volume-calculator': 'live',
    'cuboid-calculator': 'live',
    'perimeter-calculator': 'live',
    'average-velocity-calculator': 'live',
    'gcf-lcm-calculator': 'live',
    'square-root-calculator': 'live',
    'mean-median-mode-calculator': 'live',
    'log-calculator': 'live',
    'time-unit-converter': 'live',
    'length-converter': 'live',
    'data-size-converter': 'live',
    'roi-calculator': 'live',
    'simple-interest-calculator': 'live',
    'taxi-fare-calculator': 'live',
    'shoe-size-converter': 'live',
    'dew-point-calculator': 'live',
  },
  fr: {
    'old-currency-to-euro-converter': 'batch40',
    'clothing-size-converter': 'wave3a',
    'deck-calculator': 'live',
    'scale-calculator': 'live',
    'area-calculator': 'live',
    'circle-calculator': 'live',
    'triangle-calculator': 'live',
    'trapezoid-area-calculator': 'live',
    'right-triangle-calculator': 'live',
    'sphere-volume-calculator': 'live',
    'cuboid-calculator': 'live',
    'perimeter-calculator': 'live',
    'density-calculator': 'live',
    'rental-yield-calculator': 'live',
    'time-unit-converter': 'live',
    'length-converter': 'live',
    'volume-converter': 'live',
    'data-size-converter': 'live',
    'taxi-fare-calculator': 'live',
    'tile-calculator': 'live',
    'shoe-size-converter': 'live',
    'driving-time-calculator': 'live',
  },
  it: {
    'golden-hour-calculator': 'wave3a',
    'clothing-size-converter': 'wave3a',
    'unit-converter': 'live',
    'random-number-generator': 'live',
    'circle-calculator': 'live',
    'cylinder-volume-calculator': 'live',
    'trapezoid-area-calculator': 'live',
    'right-triangle-calculator': 'live',
    'sphere-volume-calculator': 'live',
    'cuboid-calculator': 'live',
    'perimeter-calculator': 'live',
    'average-velocity-calculator': 'live',
    'gcf-lcm-calculator': 'live',
    'square-root-calculator': 'live',
    'mean-median-mode-calculator': 'live',
    'number-to-million-converter': 'live',
    'slope-calculator': 'live',
    'density-calculator': 'live',
    'time-unit-converter': 'live',
    'margin-calculator': 'live',
    'taxi-fare-calculator': 'live',
    'tile-calculator': 'live',
    'driving-time-calculator': 'live',
    'stair-calculator': 'live',
    'unit-price-calculator': 'live',
  },
  pt: {
    'grams-to-cups-converter': 'wave3a',
    'dog-age-calculator': 'live',
    'unit-converter': 'live',
    'scale-calculator': 'live',
    'circle-calculator': 'live',
    'cylinder-volume-calculator': 'live',
    'triangle-calculator': 'live',
    'trapezoid-area-calculator': 'live',
    'right-triangle-calculator': 'live',
    'perimeter-calculator': 'live',
    'average-velocity-calculator': 'live',
    'gcf-lcm-calculator': 'live',
    'square-root-calculator': 'live',
    'mean-median-mode-calculator': 'live',
    'log-calculator': 'live',
    'number-to-million-converter': 'live',
    'leap-year-checker': 'live',
    'fraction-calculator': 'live',
    'density-calculator': 'live',
    'margin-calculator': 'live',
    'shoe-size-converter': 'live',
    'driving-time-calculator': 'live',
    'poupanca-calculator': 'live',
    'tesouro-direto-calculator': 'live',
  },
  pl: {
    'ratio-calculator': 'live',
    'scale-calculator': 'live',
    'random-number-generator': 'live',
    'area-calculator': 'live',
    'circle-calculator': 'live',
    'cylinder-volume-calculator': 'live',
    'triangle-calculator': 'live',
    'trapezoid-area-calculator': 'live',
    'right-triangle-calculator': 'live',
    'sphere-volume-calculator': 'live',
    'cuboid-calculator': 'live',
    'gcf-lcm-calculator': 'live',
    'square-root-calculator': 'live',
    'mean-median-mode-calculator': 'live',
    'log-calculator': 'live',
    'number-to-million-converter': 'live',
    'random-letter-generator': 'live',
    'exponent-calculator': 'live',
    'density-calculator': 'live',
    'standard-deviation-calculator': 'live',
    'time-unit-converter': 'live',
    'data-size-converter': 'live',
    'attendance-percentage-calculator': 'live',
    'margin-calculator': 'live',
    'roi-calculator': 'live',
    'simple-interest-calculator': 'live',
    'taxi-fare-calculator': 'live',
    'shoe-size-converter': 'live',
    'stair-calculator': 'live',
    'savings-goal-calculator': 'live',
    'heating-cost-calculator': 'live',
    'chinese-zodiac-calculator': 'live',
    'one-rep-max-calculator': 'live',
    'cat-age-calculator': 'live',
  },
  ja: {
    'jet-lag-calculator': 'wave3a',
    'unit-converter': 'live',
    'random-number-generator': 'live',
    'circle-calculator': 'live',
    'cylinder-volume-calculator': 'live',
    'triangle-calculator': 'live',
    'trapezoid-area-calculator': 'live',
    'right-triangle-calculator': 'live',
    'gcf-lcm-calculator': 'live',
    'square-root-calculator': 'live',
    'mean-median-mode-calculator': 'live',
    'log-calculator': 'live',
    'time-calculator': 'live',
    'exponent-calculator': 'live',
    'time-unit-converter': 'live',
    'data-size-converter': 'live',
    'shoe-size-converter': 'live',
    'voltage-divider-calculator': 'live',
    'unit-price-calculator': 'live',
    'speed-distance-time-calculator': 'live',
    'feels-like-temperature-calculator': 'live',
    'earned-run-average-calculator': 'live',
    'winning-percentage-calculator': 'live',
  },
  id: {
    'time-calculator': 'live',
    'simple-interest-calculator': 'live',
  },
  ko: {
    'shoe-size-converter': 'live',
  },
};

// Market defaults of a generated page, beyond the central ones (auto/tm.js:
// a place input opens on the language's home city or airport, a unit switch
// on its metric preset, money on the market currency): the size system a
// reader of that language knows, a destination other than the reader's own zone.
export const MARKET_DEFAULTS = {
  'fr:old-currency-to-euro-converter': { oldCurrency: 'FRF' },
  'de:clothing-size-converter': { system: 'eu', size: 38 },
  'fr:clothing-size-converter': { system: 'fr', size: 40 },
  'it:clothing-size-converter': { system: 'it', size: 44 },
  'ja:jet-lag-calculator': { to: 'Europe/Paris' },
  'it:stair-calculator': { unit: 'metric', totalRise: 270, targetRiser: 18, tread: 27 },
  'pl:stair-calculator': { unit: 'metric', totalRise: 270, targetRiser: 18, tread: 27 },
  'it:number-to-million-converter': { value: 1.5, from: 'billion' },
  'pt:number-to-million-converter': { value: 1.5, from: 'billion' },
  'pl:number-to-million-converter': { value: 1.5, from: 'billion' },
  'de:random-letter-generator': { alphabet: 'de' },
  'pl:random-letter-generator': { alphabet: 'pl' },
  // Nippon Professional Baseball leaves ties out of the winning percentage.
  'ja:winning-percentage-calculator': { tieMode: 'ignore' },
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

// Tools whose engine writes text into the result that the memory translates
// (../result-text.js): formulas keep their signs and get the reader's number
// separators, any other text is a memory entry with {1}, {2}... for its numbers.
// Every such text of the default run, the examples, the select choices and
// RESULT_RUNS is listed in ../tm/runtime.js, so a page is built only when all
// of them are translated.
export const RESULT_TEXT = [
  'unit-converter',
  'ratio-calculator',
  'scale-calculator',
  'random-number-generator',
  'area-calculator',
  'circle-calculator',
  'cylinder-volume-calculator',
  'triangle-calculator',
  'trapezoid-area-calculator',
  'right-triangle-calculator',
  'sphere-volume-calculator',
  'cuboid-calculator',
  'perimeter-calculator',
  'average-velocity-calculator',
  'gcf-lcm-calculator',
  'square-root-calculator',
  'mean-median-mode-calculator',
  'log-calculator',
  'number-to-million-converter',
  'time-calculator',
  'leap-year-checker',
  'fraction-calculator',
  'slope-calculator',
  'random-letter-generator',
  'exponent-calculator',
  'winning-percentage-calculator',
];

// More inputs the texts of a RESULT_TEXT tool are collected and checked with:
// other wordings that depend on what the reader types.
export const RESULT_RUNS = {
  'gcf-lcm-calculator': ['7, 9', '12, 12', '4, 6, 9', '17, 34', '8', '1, 5', '48, 18'].map((numbers) => ({ numbers })),
  'mean-median-mode-calculator': ['1, 2, 3', '5, 5, 5', '1, 1, 2, 2, 3', '-4, 0.5, 1000', '7'].map((numbers) => ({ numbers })),
  'fraction-calculator': [['1/2', '1/3'], ['1/2', '1/2'], ['4', '2'], ['-3/4', '1/4'], ['0', '5/6'], ['2 1/3', '-1 1/6'], ['0.25', '1.5'], ['7/3', '7/3'], ['1/7', '2/9']].map(([a, b]) => ({ a, b })),
  'exponent-calculator': [['2', '0'], ['0', '3'], ['-2', '3'], ['-2', '4'], ['10', '-3'], ['8', '2/3'], ['8', '-2/3'], ['2', '0.5'], ['1.5', '3'], ['2', '200'], ['2', '1'], ['9', '1/2'], ['0.5', '-2'], ['7', '-1'], ['-8', '1/3'], ['3', '2.7']].map(([base, exponent]) => ({ base: Number(base), exponent })),
  'slope-calculator': [[1, 1, 1, 5], [1, 4, 9, 4], [0, 0, 3, 3], [-2, 5, 4, -7]].map(([x1, y1, x2, y2]) => ({ x1, y1, x2, y2 })),
  'random-number-generator': [{ count: 6, unique: true }, { count: 20 }, { min: 0, max: 1, decimals: 4 }],
  'random-letter-generator': [{ count: 5 }, { count: 10, unique: true }],
  'square-root-calculator': [[81, 2], [27, 3], [-27, 3], [-4, 2], [2, 2], [0, 2], [1, 2], [50, 2], [48, 3], [16, 4], [32, 4], [-32, 5], [0.25, 2], [7, 3], [1000000, 2], [12.5, 2], [97, 2], [-50, 2], [180, 2], [5, 5], [2.5, 3], [-2.5, 3], [1.44, 2]].map(([x, n]) => ({ x, n })),
  'ratio-calculator': [[8, 6], [7, 9], [5, 5], [1.5, 2.5], [1, 4], [100, 25]].flatMap(([a, b]) => [{ a, b }, { a, b, mode: 'solve' }, { a, b, mode: 'scale' }]),
  'log-calculator': [[2, 8], [10, 0.01], [3, 5], [0.5, 8], [10, 1]].flatMap(([customBase, x]) => ['log', 'power', 'base'].map((mode) => ({ mode, base: 'custom', customBase, x, y: 2 }))),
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
