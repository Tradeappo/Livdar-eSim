// Measured station normals, for the cities that have a usable station nearby.
//
// The grid store covers every city, but one cell is tens of kilometres wide, so on a coast
// or in the mountains it can describe somewhere else. Where a weather station measured
// both temperature and rain close to the city, its figures replace the cell's.
//
// The file is written by scripts/atlas/ingest/station-normals.mjs --write. Without it every
// reader falls back to the grid, so the site builds the same before and after the ingest.
//
// Humidity and wind stay with the grid: only temperature and precipitation are replaced,
// and a page that shows both must name both sources.
import { readFileSync, existsSync } from 'node:fs';
import { rootFrom } from './repo-root.js';

const FILE = new URL('data/atlas/sources/climate/stations.json', rootFrom(import.meta.url));
let cache;

export function loadStations() {
  if (cache === undefined) cache = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : { cities: {} };
  return cache;
}

/** For tests: put a store in place, or pass nothing to read the file again. */
export const setStations = (store) => { cache = store; };

export const stationFor = (cityId) => loadStations().cities[String(cityId)] || null;

/** Twelve month rows with the station's temperature and rain over the grid's. */
export const withStation = (months, station) => (station
  ? months.map((m, i) => ({ ...m, tmean: station.tmean[i], precipMm: station.precipMm[i] }))
  : months);

export function stationSourceRecord() {
  const s = loadStations();
  return { source: s.source, sourceRef: s.url, licence: s.licence, observedAt: '2020', confidence: 'official-derived', derivation: 'Averages for ' + s.period + ' worked out from daily records of one station within ' + s.maxKm + ' km of the city, with at least ' + s.minYears + ' years for every month.' };
}
