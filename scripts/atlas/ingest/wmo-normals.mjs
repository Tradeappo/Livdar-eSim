// Station climate normals for the cities we publish, from the WMO Climatological
// Standard Normals 1991-2020 (NOAA NCEI accession 0253808, CC0 1.0,
// https://doi.org/10.25921/800j-vn07).
//
// Usage: node scripts/atlas/ingest/wmo-normals.mjs --in <dir with the composite CSVs>
//          [--write] [--report <file.csv>]
//
// Reads wmo_normals_9120_{TAVG,PRCP,TMAX,TMIN}.csv. Without --write it only reports.
// It fetches nothing: the files are downloaded from the accession by hand or by CI.
//
// THE MATCH IS DELIBERATELY NARROW. A city takes a station only within MAX_KM, and only
// a station that has all twelve months of both temperature and rain. A city with no such
// station keeps its grid value and is listed as unmatched, because a station further away
// is another place's climate. Where two usable stations near one city sit at very
// different heights, the pair is flagged for a person to choose.

import { readFileSync, writeFileSync } from 'node:fs';
import { loadNormals } from '../../../lib/atlas/climate-store.js';

export const MAX_KM = 25;
export const HEIGHT_CONFLICT_M = 200;

/** One CSV line, quotes respected: station names contain commas. */
export function splitCsv(line) {
  const out = []; let cur = ''; let q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') { if (q && line[i + 1] === '"') { cur += '"'; i++; } else q = !q; }
    else if (ch === ',' && !q) { out.push(cur.trim()); cur = ''; } else cur += ch;
  }
  out.push(cur.trim());
  return out;
}

// Outside these limits a cell is a missing-value code or a unit error, not weather.
const LIMITS = { TAVG: [-75, 45], TMAX: [-70, 55], TMIN: [-80, 40], PRCP: [0, 3000] };

/**
 * One composite file as a map from station id to { id, name, country, lat, lon, elevation,
 * months }. The columns are found by name, so a reordered release fails loudly here
 * instead of putting longitudes into January.
 */
export function parseComposite(text, element) {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim());
  const at = lines.findIndex((l) => /latitude/i.test(l) && /longitude/i.test(l));
  if (at < 0) throw new Error(element + ': no header row naming Latitude and Longitude');
  const head = splitCsv(lines[at]).map((h) => h.toLowerCase());
  const col = (re) => { const i = head.findIndex((h) => re.test(h)); if (i < 0) throw new Error(element + ': no column for ' + re); return i; };
  const c = { id: col(/^id$/), lat: col(/^lat/), lon: col(/^lon/), el: col(/^elev/), country: col(/^country/), name: col(/^station/) };
  const jan = head.findIndex((h) => /^jan/.test(h));
  const first = jan >= 0 ? jan : c.name + 1;
  const [lo, hi] = LIMITS[element];
  const out = new Map();
  for (const line of lines.slice(at + 1)) {
    const f = splitCsv(line);
    const months = f.slice(first, first + 12).map((v) => (v === '' ? NaN : Number(v)));
    if (months.length !== 12 || months.some((v) => !(v >= lo && v <= hi))) continue;
    const lat = Number(f[c.lat]); const lon = Number(f[c.lon]);
    if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180) || f[c.lat] === '') continue;
    out.set(f[c.id], { id: f[c.id], name: f[c.name], country: f[c.country], lat, lon, elevation: f[c.el] === '' ? null : Number(f[c.el]), months });
  }
  return out;
}

export function km(a, b) {
  const r = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lon - a.lon) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

/** Stations with temperature and rain, plus the usual daily high and low where present. */
export function joinStations({ TAVG, PRCP, TMAX = new Map(), TMIN = new Map() }) {
  return [...TAVG.values()].filter((s) => PRCP.has(s.id)).map(({ months, ...s }) => ({
    ...s, tmean: months, precipMm: PRCP.get(s.id).months,
    tmax: TMAX.get(s.id)?.months || null, tmin: TMIN.get(s.id)?.months || null,
  }));
}

/** cities: [{ id, name, iso2, lat, lon }]. */
export function matchCities(cities, stations) {
  const matched = []; const unmatched = [];
  for (const city of cities) {
    const near = stations.map((s) => ({ s, d: km(city, s) })).filter((x) => x.d <= MAX_KM).sort((a, b) => a.d - b.d);
    if (!near.length) { unmatched.push(city); continue; }
    const heights = near.map((x) => x.s.elevation).filter((v) => v != null);
    matched.push({ city, station: near[0].s, km: Math.round(near[0].d * 10) / 10, heightConflict: heights.length > 1 && Math.max(...heights) - Math.min(...heights) > HEIGHT_CONFLICT_M });
  }
  return { matched, unmatched };
}

/** How far the published grid value is from the station: worst month and yearly rain. */
export function difference(grid, station) {
  const d = station.tmean.map((v, i) => grid.t[i] - v);
  const worst = d.reduce((w, v, i) => (Math.abs(v) > Math.abs(d[w]) ? i : w), 0);
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const gridMm = sum(grid.p); const stationMm = sum(station.precipMm);
  const wrongT = Math.abs(d[worst]) >= 3;
  // A ratio means nothing in a desert, so the gap must also be a real amount of rain.
  const wrongP = Math.abs(gridMm - stationMm) >= 100 && (gridMm > stationMm * 1.3 || gridMm < stationMm * 0.7);
  return { month: worst + 1, degrees: Math.round(d[worst] * 10) / 10, gridMm: Math.round(gridMm), stationMm: Math.round(stationMm), material: wrongT || wrongP };
}

const quote = (v) => (/[",\n]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : String(v));

export function report(rows) {
  const head = ['city', 'country', 'station', 'km', 'worst month', 'grid minus station C', 'grid mm/year', 'station mm/year', 'material', 'height conflict'];
  return [head, ...rows.map(({ city, station, km: d, diff, heightConflict }) => [city.name, city.iso2, station.name, d, diff.month, diff.degrees, diff.gridMm, diff.stationMm, diff.material ? 'yes' : 'no', heightConflict ? 'yes' : 'no'])]
    .map((r) => r.map(quote).join(',')).join('\n') + '\n';
}

if (import.meta.url === 'file://' + process.argv[1]) {
  const arg = (n) => { const i = process.argv.indexOf('--' + n); return i > -1 ? process.argv[i + 1] : null; };
  const dir = arg('in');
  if (!dir) throw new Error('usage: wmo-normals.mjs --in <dir> [--write] [--report <file.csv>]');
  const composite = (e) => parseComposite(readFileSync(dir + '/wmo_normals_9120_' + e + '.csv', 'utf8'), e);
  const stations = joinStations({ TAVG: composite('TAVG'), PRCP: composite('PRCP'), TMAX: composite('TMAX'), TMIN: composite('TMIN') });
  const root = new URL('../../../', import.meta.url);
  const published = new Set();
  for (const n of ['001', '002', '003', '004']) {
    for (const p of JSON.parse(readFileSync(new URL('data/atlas/cohorts/cohort-' + n + '-pages.json', root), 'utf8')).pages) {
      if (p.family === 'weather.city-month') published.add(String(p.entity));
    }
  }
  const { cities } = loadNormals();
  const wanted = [...published].filter((id) => cities[id]).map((id) => ({ id, name: cities[id].name, iso2: cities[id].iso2, ...cities[id].cell }));
  const { matched, unmatched } = matchCities(wanted, stations);
  for (const m of matched) m.diff = difference({ t: cities[m.city.id].months.map((x) => x.tmean), p: cities[m.city.id].months.map((x) => x.precipMm) }, m.station);
  matched.sort((a, b) => Number(b.diff.material) - Number(a.diff.material) || Math.abs(b.diff.degrees) - Math.abs(a.diff.degrees));
  console.log(JSON.stringify({ stations: stations.length, cities: wanted.length, matched: matched.length, unmatched: unmatched.length, material: matched.filter((m) => m.diff.material).length, heightConflicts: matched.filter((m) => m.heightConflict).length }));
  if (arg('report')) writeFileSync(arg('report'), report(matched));
  if (process.argv.includes('--write')) {
    const usable = matched.filter((m) => !m.heightConflict);
    writeFileSync(new URL('data/atlas/sources/climate/wmo-stations.json', root), JSON.stringify({
      source: 'WMO Climatological Standard Normals 1991-2020, NOAA NCEI accession 0253808', url: 'https://doi.org/10.25921/800j-vn07',
      licence: 'CC0 1.0', period: '1991-2020', maxKm: MAX_KM,
      cities: Object.fromEntries(usable.map((m) => [m.city.id, { ...m.station, km: m.km }])),
    }) + '\n');
  }
}
