// Geographic variant engine.
//
// A variant is one tool with its places fixed (JFK to LHR, nearest airport to
// Barcelona). Families declare which entities they take, what makes a variant
// eligible, whether the pair is symmetric (one canonical URL for A-B and B-A)
// or directional, who owns the intent, and the quality floor. Candidates come
// only from an explicit seed list; nothing enumerates the cartesian product.
//
// No family is approved for publication, so every variant ends as `candidate`
// or `blocked` in the manifest. Routes for variants are not generated: the
// tools already answer every pair on one URL.

import { distanceKm } from './engines/geo.js';
import { searchPlaces } from './places.js';

export const VARIANT_FAMILIES = {
  'airport-to-airport': {
    tool: 'flight-distance-calculator', entities: ['airport', 'airport'], symmetric: true,
    owner: 'toolkit', status: 'HOLD',
    eligibility: ['both airports in the OurAirports index with scheduled service', 'distinct airports', 'at least 100 km apart (a shorter pair is not a flight question)'],
    minDistanceKm: 100,
    quality: ['distance, miles, nautical miles, bearing and air time computed for the pair', 'both airport names and countries shown', 'no text beyond the computed values differs between variants, so publication needs a demand and utility review'],
    canonical: 'one URL per unordered pair: codes in alphabetical order; the reverse order is a redirect',
    freshness: 'OurAirports, refreshed weekly in the Atlas (max age 60 days)',
    demand: 'Not documented in this repository; the research pack holds route fixtures, not approved demand per pair.',
  },
  'city-to-nearest-airport': {
    tool: 'nearest-airport-finder', entities: ['city'], symmetric: false,
    owner: 'atlas', status: 'BLOCKED',
    eligibility: ['city in the GeoNames index with 150,000 people or more', 'at least one airport within 150 km'],
    maxNearestKm: 150,
    quality: ['the ranked list of airports with distances'],
    canonical: 'the Atlas city page owns the city intent; a Toolkit variant would compete with it',
    freshness: 'OurAirports and GeoNames, with the Atlas builds',
    demand: 'Not documented in this repository.',
    blocked: 'Atlas city and airport pages own this intent (HOLD_ATLAS_COLLISION).',
  },
  'city-to-city-time': {
    tool: 'time-zone-converter', entities: ['city', 'city'], symmetric: false,
    owner: 'toolkit', status: 'HOLD',
    eligibility: ['both cities with an IANA zone', 'the zones differ at some time of the year'],
    quality: ['the current difference and the difference in both DST seasons'],
    canonical: 'directional: the time "in B when it is 9:00 in A" depends on the order; A-B and B-A are separate candidates and must each show distinct values',
    freshness: 'IANA tz as shipped in Node and the browser',
    demand: 'Not documented in this repository.',
  },
};

const slugify = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function resolve(places, kind, ref) {
  if (kind === 'airport') return places.get(String(ref).toUpperCase()) || null;
  return searchPlaces(places, String(ref), { limit: 1, kinds: ['city'] })[0] || null;
}
const key = (kind, e) => (kind === 'airport' ? e.iata.toLowerCase() : `${slugify(e.name)}-${e.country.toLowerCase()}`);

// seeds: arrays of entity references, e.g. [['JFK', 'LHR'], ...] or [['Barcelona']].
export function generateVariants(familyId, seeds, places) {
  const fam = VARIANT_FAMILIES[familyId];
  if (!fam) throw new Error(`unknown variant family ${familyId}`);
  const out = new Map();
  for (const seed of seeds) {
    const ents = fam.entities.map((kind, i) => resolve(places, kind, seed[i]));
    const row = { family: familyId, tool: fam.tool, seed: seed.join(' '), url: '', canonical: '', state: 'candidate', reason: '' };
    if (ents.some((e) => !e)) { out.set('missing:' + row.seed, { ...row, state: 'blocked', reason: 'entity not in the index' }); continue; }
    let keys = ents.map((e, i) => key(fam.entities[i], e));
    if (keys.length === 2 && keys[0] === keys[1]) { out.set('same:' + row.seed, { ...row, state: 'blocked', reason: 'same entity twice' }); continue; }
    if (fam.minDistanceKm && distanceKm(ents[0], ents[1]) < fam.minDistanceKm) { out.set('near:' + row.seed, { ...row, state: 'blocked', reason: `under ${fam.minDistanceKm} km` }); continue; }
    const asked = keys.join('-to-');
    if (fam.symmetric) keys = [...keys].sort();
    const path = `/en/toolkit/${fam.tool}/${keys.join('-to-')}/`;
    if (out.has(path)) continue; // duplicate, including the reverse of a symmetric pair
    out.set(path, {
      ...row, url: path, canonical: path,
      state: fam.status === 'BLOCKED' ? 'blocked' : 'candidate',
      reason: fam.status === 'BLOCKED' ? fam.blocked : (fam.symmetric && asked !== keys.join('-to-') ? 'reverse order folded into the canonical pair; ' : '') + 'awaiting a demand and utility review',
    });
  }
  return [...out.values()];
}
