// Reading the cost of living store.
//
// One place where pages, tools and the planner ask what a country costs, so
// that the answer is the same everywhere and carries the same provenance
// everywhere. Nothing in here computes a value; it selects one that was
// ingested and hands back the record it came from.
//
// The two units do not mix. Eurostat is an index against the EU average and
// the World Bank is a ratio against the United States, and a comparison
// between a country on one and a country on the other is meaningless. The
// comparison function refuses it rather than converting, because a conversion
// would be a number nobody measured.

import { readFileSync } from 'node:fs';
import { check as checkFreshness } from './sources/freshness.js';
import { attributionFor } from './sources/provenance.js';
import { rootFrom } from './repo-root.js';

const ROOT = rootFrom(import.meta.url);
let cache = null;

export function store() {
  if (!cache) cache = JSON.parse(readFileSync(new URL('data/atlas/sources/cost-of-living/normalized.json', ROOT), 'utf8'));
  return cache;
}

export const BASKET = {
  // Eurostat A01, "actual individual consumption": everything households
  // consume, including health, education and other individual services paid
  // for by government or non-profits. It is not only what households buy.
  A01: 'Actual individual consumption (goods and services households use, whoever pays)',
  // A0101 to A0112 follow prc_ppp_ind_1, which uses COICOP 2018. A0108 is
  // "Information and communication" (devices and software as well as phone
  // and internet services), A0109 "Recreation, sport and culture" and A0111
  // "Restaurants and accommodation services"; the labels below must not name a
  // narrower category than the index measures, in any language.
  A0101: 'Food and soft drinks',
  A0102: 'Alcohol and tobacco',
  A0103: 'Clothing and shoes',
  A0104: 'Housing, water and energy',
  A0105: 'Furniture and household goods',
  A0106: 'Health',
  A0107: 'Transport',
  A0108: 'Information and communication (devices, phone, internet)',
  A0109: 'Recreation, sport and culture',
  A0110: 'Education',
  A0111: 'Restaurants and accommodation',
  A0112: 'Other goods and services',
};

// Eurostat reserves commercial reuse of its figures for these countries, so
// they left its scale on 30 December 2026 and run on the World Bank ratio
// (scripts/atlas/ingest/cost-of-living.mjs, EUROSTAT_REUSABLE).
export const LEFT_EUROSTAT = new Set(['US', 'JP', 'GB']);

// A country's value on one scale. The World Bank measures nearly every country,
// those with a Eurostat headline included, so its ratio is read directly and not
// only where it is the headline.
export function onScale(iso2, unit) {
  const c = store().countries[iso2];
  const r = unit === 'ratio-us-1' ? c?.measures.PRICE_LEVEL : c?.measures[c.headlineMeasure];
  return r && r.unit === unit ? r : null;
}

export const COVERAGE_LEVELS = ['full-basket', 'headline-only', 'ratio-only'];

export function forCountry(iso2, { now = new Date() } = {}) {
  const c = store().countries[iso2];
  if (!c) return null;
  const headline = c.measures[c.headlineMeasure];
  const freshness = checkFreshness(headline, 'prices', now);
  return {
    iso2,
    coverage: c.coverage,
    headline: { ...headline, label: BASKET[c.headlineMeasure] || 'Whole economy price level' },
    basket: Object.fromEntries(Object.entries(c.measures).filter(([m]) => BASKET[m] && m !== 'A01').map(([m, r]) => [m, { ...r, label: BASKET[m] }])),
    annualInflationPercent: c.annualInflationPercent,
    // The inflation series is HICP, a different dataset with its own reference
    // period. It is never the price level year; null when the store has none.
    annualInflationPeriod: c.annualInflationPeriod ?? null,
    drift: c.drift,
    freshness,
    // A page must say the year. The index is annual and always lags, so
    // presenting it undated would read as current when it is not.
    asOf: headline.observedAt,
    attribution: attributionFor(Object.values(c.measures)),
  };
}

export function compare(isoA, isoB) {
  const a = forCountry(isoA);
  const b = forCountry(isoB);
  if (!a || !b) return { ok: false, why: 'one of the countries is not in the store' };
  if (a.headline.unit !== b.headline.unit) {
    return {
      ok: false,
      why: 'these two countries are measured on different scales, ' + a.headline.unit + ' against ' + b.headline.unit,
      // Naming the fix is more useful than a silent conversion, and a
      // conversion here would be a number nobody measured.
      fix: 'Both are comparable once a single source covers both. Eurostat covers Europe; the World Bank covers nearly everything at lower resolution.',
    };
  }
  const ratio = a.headline.value / b.headline.value;
  return {
    ok: true,
    unit: a.headline.unit,
    a: { iso2: isoA, value: a.headline.value, asOf: a.asOf },
    b: { iso2: isoB, value: b.headline.value, asOf: b.asOf },
    ratio: Math.round(ratio * 1000) / 1000,
    percentDifference: Math.round((ratio - 1) * 1000) / 10,
    sentence: Math.abs(ratio - 1) < 0.02
      ? 'The two cost about the same.'
      : ratio > 1
        ? isoA + ' costs about ' + Math.round((ratio - 1) * 100) + ' percent more than ' + isoB + '.'
        : isoB + ' costs about ' + Math.round((1 / ratio - 1) * 100) + ' percent more than ' + isoA + '.',
    comparableBecause: 'both values come from ' + a.headline.source + ' on the same scale, ' + (a.asOf === b.asOf ? 'for ' + a.asOf : 'for ' + a.asOf + ' and ' + b.asOf),
  };
}

// A ranking, restricted to one unit so the list is of comparable things.
export function ranking(unit = 'index-eu27-100', { measure = 'A01', limit = 50 } = {}) {
  const rows = [];
  for (const [iso2, c] of Object.entries(store().countries)) {
    const r = c.measures[measure];
    if (!r || r.unit !== unit) continue;
    rows.push({ iso2, value: r.value, asOf: r.observedAt, source: r.source });
  }
  return {
    measure,
    label: BASKET[measure] || measure,
    unit,
    countries: rows.length,
    rows: rows.sort((a, b) => b.value - a.value).slice(0, limit),
    note: 'Only countries measured on the same scale appear. A ranking that mixed the Eurostat index with the World Bank ratio would be ordering two different things.',
  };
}

// The countries either side of this one on its own scale.
//
// A country measured only by the World Bank ratio has almost nothing on its
// page that is its own: a value, a year and a rank. Two such countries with
// the same value produce two pages that differ by a name, which is how
// Argentina and Brazil came out 83 percent alike. Naming the neighbours fixes
// that with measured data rather than with padding, and it answers the
// question a rank raises and does not settle, which is what the country is
// actually next to.
//
// Both neighbours come from the same scale as the country itself, because the
// Eurostat index and the World Bank ratio are not comparable and a neighbour
// drawn from the other one would be a number nobody measured.
export function neighbours(iso2, { measure = 'A01' } = {}) {
  const self = store().countries[iso2];
  const own = self?.measures?.[measure] || (self?.headlineMeasure ? self.measures[self.headlineMeasure] : null);
  if (!own) return null;
  const rows = [];
  for (const [id, c] of Object.entries(store().countries)) {
    const r = own.unit === 'ratio-us-1' ? onScale(id, own.unit) : c.measures[measure] || (c.headlineMeasure ? c.measures[c.headlineMeasure] : null);
    if (!r || r.unit !== own.unit) continue;
    rows.push({ iso2: id, value: r.value });
  }
  rows.sort((a, b) => a.value - b.value || a.iso2.localeCompare(b.iso2));
  const i = rows.findIndex((r) => r.iso2 === iso2);
  if (i < 0) return null;
  return {
    unit: own.unit,
    of: rows.length,
    rankCheapestFirst: i + 1,
    cheaper: i > 0 ? rows[i - 1] : null,
    dearer: i < rows.length - 1 ? rows[i + 1] : null,
    value: own.value,
  };
}

// Which countries can carry which family. The country families need a
// headline; the basket families need the twelve categories, and saying so
// here keeps the page generator from discovering it at render time.
export function countriesFor(need = 'headline') {
  const all = Object.values(store().countries);
  if (need === 'basket') return all.filter((c) => c.coverage === 'full-basket').map((c) => c.iso2).sort();
  return all.filter((c) => c.headlineMeasure).map((c) => c.iso2).sort();
}

export function summary() {
  const s = store();
  return {
    countries: Object.keys(s.countries).length,
    fullBasket: s.coverage.fullBasket,
    headlineOnly: s.coverage.headlineOnly,
    ratioOnly: s.coverage.ratioOnly,
    cityLevel: s.coverage.cityLevel,
    attribution: s.attribution,
  };
}
