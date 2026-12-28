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
//   city:    [id, name, country, lat, lon, tz]   (largest population first)
// An airport's tz is its own IANA zone (see places-build.js airportZones).

export const CITY_MIN_POPULATION = 150000;
export const PLACES_FORMAT = 1;

// Expand the compact file into lookup structures. Runs in the browser and in
// tests; no Node APIs.
export function placeIndex(compact) {
  const airports = compact.airports.map(([iata, name, country, lat, lon, municipality, elevationFt = null, longestRunwayFt = null, runways = 0, surface = '', tz = '']) => ({ kind: 'airport', iata, name, country, lat, lon, municipality, elevationFt, longestRunwayFt, runways, surface, ...(tz ? { tz } : {}) }));
  // population rank stands in for population: the file is sorted largest first.
  const cities = compact.cities.map(([id, name, country, lat, lon, tz], rank) => ({ kind: 'city', id, name, country, lat, lon, tz, rank }));
  const byIata = new Map(airports.map((x) => [x.iata, x]));
  return { airports, cities, byIata, list: airports, get: (code) => byIata.get(code) };
}

const fold = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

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

export const placeLabel = (x) => (x.kind === 'airport' ? `${x.iata} · ${x.name}${x.municipality ? ', ' + x.municipality : ''} (${x.country})` : `${x.name} (${x.country})`);
