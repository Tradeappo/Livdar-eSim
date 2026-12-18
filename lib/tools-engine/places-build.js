// Builds the compact place file (Node only: uses node:crypto for the version
// hash). The browser side is lib/tools-engine/places.js.
import { createHash } from 'node:crypto';
import { CITY_MIN_POPULATION, PLACES_FORMAT } from './places.js';

const r5 = (x) => Math.round(x * 1e5) / 1e5;
const r3 = (x) => Math.round(x * 1e3) / 1e3; // about 100 m, ample for a city centre

export function compactPlaces(airports, cities, runways = {}) {
  const a = airports
    .filter((x) => x.iata && Number.isFinite(x.lat) && Number.isFinite(x.lon))
    .map((x) => { const rw = runways[x.iata] || [null, 0, '']; return [x.iata, x.name, x.country, r5(x.lat), r5(x.lon), x.municipality || '', Number.isFinite(x.elevationFt) ? x.elevationFt : null, rw[0], rw[1], rw[2]]; })
    .sort((x, y) => x[0].localeCompare(y[0]));
  const c = cities
    .filter((x) => (x.population || 0) >= CITY_MIN_POPULATION && x.tz && Number.isFinite(x.lat) && Number.isFinite(x.lon))
    .sort((x, y) => y.population - x.population || x.id - y.id)
    .map((x) => [x.id, x.name, x.country, r3(x.lat), r3(x.lon), x.tz]);
  const body = { format: PLACES_FORMAT, airports: a, cities: c };
  const version = createHash('sha256').update(JSON.stringify(body)).digest('hex').slice(0, 12);
  return { ...body, version };
}

