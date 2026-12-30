// Builds the compact place file (Node only: uses node:crypto for the version
// hash). The browser side is lib/tools-engine/places.js.
import { createHash } from 'node:crypto';
import { CITY_MIN_POPULATION, PLACES_FORMAT } from './places.js';
import { AIRPORT_ZONES } from './data/airport-zones.js';

const r5 = (x) => Math.round(x * 1e5) / 1e5;
const r3 = (x) => Math.round(x * 1e3) / 1e3; // about 100 m, ample for a city centre

const RAD = Math.PI / 180;
// Squared chord on the unit sphere: orders places by distance like the great circle.
const chord2 = (a, b) => {
  const x = Math.cos(a.lat * RAD) * Math.cos(a.lon * RAD) - Math.cos(b.lat * RAD) * Math.cos(b.lon * RAD);
  const y = Math.cos(a.lat * RAD) * Math.sin(a.lon * RAD) - Math.cos(b.lat * RAD) * Math.sin(b.lon * RAD);
  const z = Math.sin(a.lat * RAD) - Math.sin(b.lat * RAD);
  return x * x + y * y + z * z;
};

// The IANA zone of each airport. OurAirports carries none, so an airport takes
// the zone of the nearest city of any size in its own country (a city across a
// border keeps another country's clock), or the hand-checked zone in
// data/airport-zones.js where that town sits across a zone line. A country
// with no city in the store falls back to the nearest city anywhere.
export function airportZones(airports, cities, overrides = AIRPORT_ZONES) {
  const byCountry = new Map();
  const usable = cities.filter((c) => c.tz && Number.isFinite(c.lat) && Number.isFinite(c.lon)).sort((x, y) => x.id - y.id);
  for (const c of usable) {
    if (!byCountry.has(c.country)) byCountry.set(c.country, []);
    byCountry.get(c.country).push(c);
  }
  const out = new Map();
  for (const a of airports) {
    if (a.tz) { out.set(a.iata, a.tz); continue; }
    if (overrides[a.iata]) { out.set(a.iata, overrides[a.iata]); continue; }
    const pool = byCountry.get(a.country) || usable;
    let best = null;
    let bd = Infinity;
    for (const c of pool) {
      const d = chord2(a, c);
      if (d < bd) { bd = d; best = c; }
    }
    if (best) out.set(a.iata, best.tz);
  }
  return out;
}

export function compactPlaces(airports, cities, runways = {}) {
  const usable = airports.filter((x) => x.iata && Number.isFinite(x.lat) && Number.isFinite(x.lon));
  const zones = airportZones(usable, cities);
  const a = usable
    .map((x) => { const rw = runways[x.iata] || [null, 0, '']; return [x.iata, x.name, x.country, r5(x.lat), r5(x.lon), x.municipality || '', Number.isFinite(x.elevationFt) ? x.elevationFt : null, rw[0], rw[1], rw[2], zones.get(x.iata) || '']; })
    .sort((x, y) => x[0].localeCompare(y[0]));
  const kept = cities
    .filter((x) => (x.population || 0) >= CITY_MIN_POPULATION && x.tz && Number.isFinite(x.lat) && Number.isFinite(x.lon))
    .sort((x, y) => y.population - x.population || x.id - y.id);
  // A name that repeats in one country (Springfield, US) carries its region
  // code, so the search can name the region (places.js).
  const count = new Map();
  for (const x of kept) count.set(x.name + '|' + x.country, (count.get(x.name + '|' + x.country) || 0) + 1);
  const c = kept.map((x) => {
    const row = [x.id, x.name, x.country, r3(x.lat), r3(x.lon), x.tz];
    if (count.get(x.name + '|' + x.country) > 1 && x.admin1 != null) row.push(String(x.admin1));
    return row;
  });
  const body = { format: PLACES_FORMAT, airports: a, cities: c };
  const version = createHash('sha256').update(JSON.stringify(body)).digest('hex').slice(0, 12);
  return { ...body, version };
}
