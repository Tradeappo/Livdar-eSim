// Reading the rent series, and the one question it can actually answer.
//
// Eurostat publishes two things about rent for every country in this file: an
// index of rents paid against 2015, and the change in that index over the last
// year. It publishes no rent level in euros, and the housing price level index
// that exists instead bundles rent with water and energy and cannot be split.
// So this module refuses the question everybody wants, which is what rent costs
// in a city, and answers the one it has, which is how much rents have moved and
// how that compares with the other thirty six countries.
//
// That is not a consolation question. In the Netherlands `huurverhoging 2026`
// is four thousand four hundred searches a month at difficulty zero, and in
// France `irl 2026` is four thousand three hundred: both markets regulate the
// annual increase and both ask about it every year. The answer they need is a
// number and a comparison, and both are in this file.

import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { rootFrom } from './repo-root.js';

const ROOT = rootFrom(import.meta.url);

let cache = null;
export function store() {
  if (cache) return cache;
  const u = new URL('data/atlas/sources/rent/normalized.json', ROOT);
  cache = existsSync(u) ? JSON.parse(readFileSync(u, 'utf8')) : { countries: {} };
  return cache;
}

export const resetRentCache = () => { cache = null; };

export const countries = () => Object.keys(store().countries);

const rowsWithInflation = () => Object.entries(store().countries)
  .map(([iso2, c]) => ({
    iso2,
    index: c.measures?.rentIndex?.value ?? null,
    inflation: c.measures?.rentInflation?.value ?? null,
    observedAt: c.measures?.rentInflation?.observedAt || c.measures?.rentIndex?.observedAt || null,
  }))
  .filter((r) => r.inflation != null);

// One country, with its place among the others.
//
// The ranking is fastest first, because the question the keyword asks is how
// much rents are going up and the interesting end is the top. Turkey is in the
// ranking rather than excluded from it: seventy seven percent in a year is a
// real published figure and hiding it would make every other country look
// worse placed than it is. The page names it as the outlier it is.
export function forCountry(iso2) {
  const all = rowsWithInflation().sort((a, b) => b.inflation - a.inflation);
  const i = all.findIndex((r) => r.iso2 === iso2);
  if (i < 0) return null;
  const own = all[i];
  if (own.index == null) return null;
  const median = all[Math.floor(all.length / 2)];
  return {
    iso2,
    index: own.index,
    // How far above the 2015 level, which is the index minus its base and the
    // form a sentence can use.
    aboveBase: Math.round((own.index - 100) * 10) / 10,
    inflation: own.inflation,
    observedAt: own.observedAt,
    rankFastestFirst: i + 1,
    of: all.length,
    fastest: all[0],
    slowest: all[all.length - 1],
    median,
    // The countries either side in the ranking, which is what turns a rank into
    // a comparison a reader can place themselves in.
    faster: i > 0 ? all[i - 1] : null,
    slower: i < all.length - 1 ? all[i + 1] : null,
    // Fastest first, for the table. The page's own country is added by the
    // model if it falls outside the slice.
    ranked: all,
  };
}

export function sourceRecord() {
  const s = store();
  const any = Object.values(s.countries || {})[0];
  const m = any?.measures?.rentIndex || null;
  return {
    source: s.provider || 'Eurostat',
    sourceRef: m?.dataset || s.dataset || 'prc_hicp_midx',
    observedAt: m?.observedAt || null,
    confidence: m?.confidence || 'official',
    licence: m?.licence || s.licence || 'Eurostat reuse policy, commercial reuse permitted with attribution',
    derivation: null,
    note: 'An index of rents paid against 2015 and its annual change. Eurostat publishes no rent level in euros and nothing below the country, so neither appears here.',
  };
}

export const notCovered = () => store().notCovered || {};

// ------------------------------------------------- housing on cost of living

// The capture the normalised file was built from. It is the only place that
// keeps each series' exact reference period: the normalised records say
// `2025` for all three, but the index is the December 2025 monthly value and
// only the annual change and the overburden rate are 2025 annual figures. A
// page that printed the index as "2025" would be labelling a month as a year.
export const RENT_FILES = {
  normalized: 'data/atlas/sources/rent/normalized.json',
  capture: 'data/atlas/sources/rent/eurostat-rent-2025.json',
};

// The three series the housing section needs, with the unit each must carry
// in the normalised file and in the capture. A different unit is a different
// measure, and the section is omitted rather than printed on the wrong one.
//
// `period` is the kind of reference period each series must have: the annual
// change and the overburden rate are annual figures and the index is a monthly
// observation. A capture whose period is of the other kind is a different
// series, and the section is omitted rather than labelled wrongly.
export const HOUSING_MEASURES = {
  rentInflation: { unit: 'percent', captureUnit: 'RCH_A_AVG', dataset: 'prc_hicp_aind', period: 'year' },
  rentIndex: { unit: 'index-2015-100', captureUnit: 'I15', dataset: 'prc_hicp_midx', period: 'month' },
  housingCostOverburden: { unit: 'percent', captureUnit: 'PC', dataset: 'ilc_lvho07a', period: 'year' },
};

let captureCache = null;
let blobCache = null;
function readRel(rel) {
  const u = new URL(rel, ROOT);
  return existsSync(u) ? readFileSync(u) : null;
}
export function capture() {
  if (captureCache) return captureCache;
  const buf = readRel(RENT_FILES.capture);
  captureCache = buf ? JSON.parse(buf.toString('utf8')) : { series: {} };
  return captureCache;
}

// Git blob ids of the two files, computed from their bytes the way
// `git hash-object` does, so a model records exactly which version of the
// source it was built from without needing a git checkout at build time.
export function sourceBlobs() {
  if (blobCache) return blobCache;
  blobCache = {};
  for (const [k, rel] of Object.entries(RENT_FILES)) {
    const buf = readRel(rel);
    blobCache[k] = { file: rel, gitBlob: buf ? createHash('sha1').update('blob ' + buf.length + '\0').update(buf).digest('hex') : null };
  }
  return blobCache;
}

export const resetHousingCache = () => { captureCache = null; blobCache = null; };

// Period labels as the capture states them: `2025-12` is a month, `2025` a
// year. Anything else is refused rather than guessed.
export function periodOf(period) {
  const s = String(period || '');
  let m = /^(\d{4})-(\d{2})$/.exec(s);
  if (m && Number(m[2]) >= 1 && Number(m[2]) <= 12) return { kind: 'month', year: Number(m[1]), month: Number(m[2]), raw: s };
  m = /^(\d{4})$/.exec(s);
  if (m) return { kind: 'year', year: Number(m[1]), raw: s };
  return null;
}

// The three rent measures for one country, each with its value from the
// normalised file and its dataset, unit and exact period from the capture.
// Returns null when any one of them is missing, carries another unit, or
// disagrees with the capture it was built from: the housing section is then
// omitted, never printed with a gap or a placeholder.
export function housingFor(iso2, { normalized = store(), raw = capture() } = {}) {
  const c = normalized.countries?.[iso2];
  if (!c) return null;
  const out = {};
  for (const [measure, spec] of Object.entries(HOUSING_MEASURES)) {
    const r = c.measures?.[measure];
    const s = raw.series?.[measure];
    if (!r || typeof r.value !== 'number' || !Number.isFinite(r.value)) return null;
    if (r.unit !== spec.unit || r.dataset !== spec.dataset) return null;
    if (!s || s.dataset !== spec.dataset || s.unit !== spec.captureUnit) return null;
    const period = periodOf(s.period);
    if (!period || period.kind !== spec.period) return null;
    // The capture is keyed by Eurostat's geography code (EL for Greece), which
    // the normalised record keeps as providerGeo.
    const rawValue = s.values?.[r.providerGeo || iso2];
    if (rawValue !== r.value) return null;
    out[measure] = { value: r.value, unit: r.unit, dataset: s.dataset, period, unitMeaning: s.unitMeaning, providerUpdated: s.providerUpdated || null, licence: r.licence, source: r.source };
  }
  return { iso2, ...out, notCovered: normalized.notCovered || {}, provenance: { ...sourceBlobs(), ingestedAt: normalized.ingestedAt || null, capturedOn: raw.capturedOn || null } };
}
