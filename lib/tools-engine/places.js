// The place index the geographic tools run on in the browser.
//
// It is built from the Atlas entity store, not from a new source: the airports
// are data/atlas/entities/airports.json (OurAirports, public domain, scheduled
// service with an IATA code, large and medium) and the cities are the GeoNames
// shards in data/atlas/entities/cities (CC BY 4.0) with 150,000 people or more.
// Names, coordinates and time zones are copied as they are; nothing is
// estimated. The compact file is versioned by a hash of its content so a
// browser never mixes two versions.
//
// Row formats (arrays, to keep the file small):
//   airport: [iata, name, country, lat, lon, municipality, elevationFt,
//             longestRunwayFt, runways, surface, tz]
//   city:    [id, name, country, lat, lon, tz, admin1?]   (largest population first;
//             admin1, the region code, only on a name that repeats in its country)
// An airport's tz is its own IANA zone (see places-build.js airportZones).

import { regionName } from './data/admin-regions.js';

export const CITY_MIN_POPULATION = 150000;
export const PLACES_FORMAT = 1;

// Expand the compact file into lookup structures. Runs in the browser and in
// tests; no Node APIs.
export function placeIndex(compact) {
  const airports = compact.airports.map(([iata, name, country, lat, lon, municipality, elevationFt = null, longestRunwayFt = null, runways = 0, surface = '', tz = '']) => ({ kind: 'airport', iata, name, country, lat, lon, municipality, elevationFt, longestRunwayFt, runways, surface, ...(tz ? { tz } : {}) }));
  // population rank stands in for population: the file is sorted largest first.
  const cities = compact.cities.map(([id, name, country, lat, lon, tz, admin1], rank) => {
    const region = regionName(country, admin1);
    return { kind: 'city', id, name, country, lat, lon, tz, rank, ...(region ? { region } : {}) };
  });
  const byIata = new Map(airports.map((x) => [x.iata, x]));
  return { airports, cities, byIata, list: airports, get: (code) => byIata.get(code) };
}

// Letters that are not a base letter plus an accent: "Tromso" finds Tromsø
// and "Tromsø" finds Tromso, as "Malaga" finds Málaga.
const LETTERS = { ø: 'o', æ: 'ae', œ: 'oe', ß: 'ss', ł: 'l', đ: 'd', ð: 'd', þ: 'th', ı: 'i', ħ: 'h', ŧ: 't' };
export const fold = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[øæœßłđðþıħŧ]/g, (c) => LETTERS[c]);

// Search airports and cities by IATA code, name or town. An exact IATA match
// comes first; then airports and cities whose name starts with the query,
// larger cities first; then names that contain it.
export function searchPlaces(index, query, { limit = 8, kinds = ['airport', 'city'] } = {}) {
  const q = fold(query).trim();
  if (q.length < 2) return [];
  const out = [];
  const seen = new Set();
  const push = (x, score) => {
    const key = x.kind + ':' + (x.iata || x.id);
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ x, score });
  };
  if (kinds.includes('airport') && q.length === 3) {
    const hit = index.byIata.get(q.toUpperCase());
    if (hit) push(hit, 0);
  }
  if (kinds.includes('city')) for (const c of index.cities) { const n = fold(c.name); if (n.startsWith(q)) push(c, 1); }
  if (kinds.includes('airport')) for (const a of index.airports) { if (fold(a.municipality).startsWith(q) || fold(a.name).startsWith(q)) push(a, 2); }
  if (out.length < limit) {
    if (kinds.includes('city')) for (const c of index.cities) { if (fold(c.name).includes(q)) push(c, 3); }
    if (kinds.includes('airport')) for (const a of index.airports) { if (fold(a.name).includes(q) || fold(a.municipality).includes(q)) push(a, 4); }
  }
  out.sort((p, r) => p.score - r.score || (p.x.rank ?? 1e9) - (r.x.rank ?? 1e9));
  return out.slice(0, limit).map((o) => o.x);
}

export const placeLabel = (x) => (x.kind === 'airport' ? `${x.iata} · ${x.name}${x.municipality ? ', ' + x.municipality : ''} (${x.country})` : `${x.name}${x.region ? ', ' + x.region : ''} (${x.country})`);

// What typed text means for a place field holding `value`: `noMatch` when
// text that is not the chosen place finds nothing (the field says "No place
// found"), and `release` when the chosen place must be let go, because the
// field was emptied or its text finds nothing, so the old result does not stay
// on screen as the answer. `keep` is text that stands for the value without
// being its label ("Your location").
export function placeQuery(index, text, value, { kinds, keep } = {}) {
  const q = String(text ?? '');
  const typed = q !== (value ? placeLabel(value) : '') && q !== keep;
  const finds = index && q.trim().length >= 2 ? searchPlaces(index, q, { ...(kinds ? { kinds } : {}), limit: 1 }).length > 0 : null;
  const noMatch = Boolean(index && typed && finds === false);
  return { noMatch, release: Boolean(value && index && typed && (!q.trim() || finds === false)) };
}
