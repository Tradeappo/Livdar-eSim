// Averages from nearby weather stations, for the cities that have a published weather page.
//
//   NODE_USE_ENV_PROXY=1 node scripts/atlas/ingest/station-normals.mjs --cache <dir> [--write] [--report <file.csv>]
//
// Input: NOAA's GHCN-Daily on AWS Open Data (CC0 1.0, https://registry.opendata.aws/noaa-ghcn/)
// and, to compare heights, the Terrain Tiles on AWS Open Data. Files missing from --cache
// are downloaded there; the cache is never committed. The averages are OURS, worked out from
// NOAA's daily records, so no page may call them NOAA's or the WMO's own normals.
//
// THE MATCH IS DELIBERATELY NARROW, because a wrong station is worse than a coarse grid cell:
//   distance   within MAX_KM of the city;
//   height     within MAX_HEIGHT_M of it: an airport 700 m below a mountain city is another climate;
//   record     every calendar month has MIN_YEARS years, each with MIN_DAYS days;
//   mean       (high + low) / 2, or the reported daily mean when it agrees with that on shared
//              days: a station closed at night reports a mean that is only a daytime mean;
//   rain       no single day may hold a tenth of all the rain on record, and a yearly total far
//              from the grid's needs a second station that agrees.
// A city that fails keeps its grid figures and is counted by reason.

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { loadNormals } from '../../../lib/atlas/climate-store.js';

export const MAX_KM = 25;
export const MAX_HEIGHT_M = 200;
export const MIN_YEARS = 10;
export const MIN_DAYS = 20;
export const MAX_MEAN_BIAS = 1;
const FROM = 1991; const TO = 2020;
const BUCKET = 'https://noaa-ghcn-pds.s3.amazonaws.com/';
const round = (v, d = 1) => Math.round(v * 10 ** d) / 10 ** d;
const sum = (a) => a.reduce((x, y) => x + y, 0);

export function km(a, b) {
  const r = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lon - a.lon) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

// The list prints names in capitals. Short words are codes (AP, WFO) unless they are listed.
const SMALL = new Set(['DE', 'DEL', 'LA', 'LAS', 'LOS', 'EL', 'DU', 'DA', 'DO', 'DI']);
export const stationName = (s) => s.trim().replace(/\s+/g, ' ').replace(/[\p{L}']+/gu, (w, at) => {
  if (SMALL.has(w)) return at ? w.toLowerCase() : w[0] + w.slice(1).toLowerCase();
  return w === 'ASOS' || w.length < 3 || /^(WFO|DGE|OBS|AFB|AWS|WSO|USA)$/.test(w) ? w : w[0] + w.slice(1).toLowerCase();
});

export function parseStations(text) {
  return text.split('\n').filter((l) => l.trim()).map((l) => ({
    id: l.slice(0, 11), lat: Number(l.slice(12, 20)), lon: Number(l.slice(21, 30)),
    elevation: Math.abs(Number(l.slice(31, 37))) > 990 && /999/.test(l.slice(31, 37)) ? null : Number(l.slice(31, 37)),
    name: stationName(l.slice(41, 71)),
  }));
}

/** Stations whose inventory leaves room for MIN_YEARS of rain and temperature in the period. */
export function longEnough(text) {
  const seen = new Map();
  for (const l of text.split('\n')) {
    const f = l.trim().split(/\s+/);
    if (f.length < 6 || Math.min(Number(f[5]), TO) - Math.max(Number(f[4]), FROM) + 1 < MIN_YEARS) continue;
    if (!seen.has(f[0])) seen.set(f[0], new Set());
    seen.get(f[0]).add(f[3]);
  }
  return new Set([...seen].filter(([, e]) => e.has('PRCP') && (e.has('TAVG') || (e.has('TMAX') && e.has('TMIN')))).map(([id]) => id));
}

/** One station's daily rows (id, yyyymmdd, element, value in tenths, mflag, qflag, …) as averages, or { refused }. */
export function averages(csv) {
  const days = new Map();
  for (const l of csv.split('\n')) {
    const f = l.split(',');
    const y = Number((f[1] || '').slice(0, 4));
    // A quality flag means NOAA's own checks failed the value.
    if (!(y >= FROM && y <= TO) || f[5] || !['TMAX', 'TMIN', 'TAVG', 'PRCP'].includes(f[2])) continue;
    if (!days.has(f[1])) days.set(f[1], {});
    days.get(f[1])[f[2]] = Number(f[3]) / 10;
  }
  const cells = {}; let bias = 0; let pairs = 0; let rain = 0; let wettest = 0;
  for (const [d, v] of days) {
    if (v.TMAX != null && v.TMIN != null) v.MID = (v.TMAX + v.TMIN) / 2;
    if (v.MID != null && v.TAVG != null) { bias += v.TAVG - v.MID; pairs++; }
    if (v.PRCP != null) { rain += v.PRCP; wettest = Math.max(wettest, v.PRCP); }
    for (const e of Object.keys(v)) {
      const c = ((cells[e] ||= {})[d.slice(0, 6)] ||= [0, 0]);
      c[0] += v[e]; c[1]++;
    }
  }
  const monthly = (e) => {
    const m = Array.from({ length: 12 }, () => []);
    for (const [ym, [s, n]] of Object.entries(cells[e] || {})) {
      const y = Number(ym.slice(0, 4)); const mo = Number(ym.slice(4));
      if (n >= MIN_DAYS) m[mo - 1].push((s / n) * (e === 'PRCP' ? new Date(Date.UTC(y, mo, 0)).getUTCDate() : 1));
    }
    const years = Math.min(...m.map((x) => x.length));
    return years >= MIN_YEARS ? { years, v: m.map((x) => round(sum(x) / x.length)) } : null;
  };
  const p = monthly('PRCP');
  if (!p) return { refused: 'rain record too short' };
  if (rain > 0 && wettest / rain >= 0.1) return { refused: 'one day holds a tenth of the rain' };
  const mid = monthly('MID'); const avg = monthly('TAVG');
  const t = mid || (avg && pairs >= 200 && Math.abs(bias / pairs) <= MAX_MEAN_BIAS ? avg : null);
  if (!t) return { refused: avg ? 'daily mean not confirmed' : 'temperature record too short' };
  return { tmean: t.v, precipMm: p.v, years: Math.min(t.years, p.years), ...(mid ? { tmax: monthly('TMAX')?.v, tmin: monthly('TMIN')?.v } : {}) };
}

/** candidates: [{ id, name, km, elevation, averages }], nearest first. */
export function choose(city, candidates, gridMm) {
  if (!candidates.length) return { refused: 'no station near enough at the same height' };
  const usable = candidates.filter((c) => !c.averages.refused);
  if (!usable.length) return { refused: candidates[0].averages.refused };
  for (const c of usable) {
    const mm = sum(c.averages.precipMm);
    const far = Math.abs(mm - gridMm) >= 300 && (mm > 2 * gridMm || mm < gridMm / 2);
    const agrees = usable.some((o) => o !== c && Math.abs(sum(o.averages.precipMm) - mm) <= 0.3 * mm);
    if (!far || agrees) return c;
  }
  return { refused: 'rain far from the grid and no second station agrees' };
}

/** How far the published grid value is from the station: worst month and yearly rain. */
export function difference(grid, station) {
  const d = station.tmean.map((v, i) => grid.t[i] - v);
  const worst = d.reduce((w, v, i) => (Math.abs(v) > Math.abs(d[w]) ? i : w), 0);
  const gridMm = sum(grid.p); const stationMm = sum(station.precipMm);
  // A ratio means nothing in a desert, so the gap must also be a real amount of rain.
  const wrongP = Math.abs(gridMm - stationMm) >= 100 && (gridMm > stationMm * 1.3 || gridMm < stationMm * 0.7);
  return { month: worst + 1, degrees: round(d[worst]), gridMm: Math.round(gridMm), stationMm: Math.round(stationMm), material: Math.abs(d[worst]) >= 3 || wrongP };
}

const quote = (v) => (/[",\n]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : String(v));
export function report(rows) {
  const head = ['city', 'country', 'station', 'station id', 'km', 'years', 'worst month', 'grid minus station C', 'grid mm/year', 'station mm/year', 'large difference'];
  return [head, ...rows.map(({ city, station: s, diff }) => [city.name, city.iso2, s.name, s.id, s.km, s.years, diff.month, diff.degrees, diff.gridMm, diff.stationMm, diff.material ? 'yes' : 'no'])]
    .map((r) => r.map(quote).join(',')).join('\n') + '\n';
}

async function run() {
  const arg = (n) => { const i = process.argv.indexOf('--' + n); return i > -1 ? process.argv[i + 1] : null; };
  const cache = arg('cache');
  if (!cache) throw new Error('usage: station-normals.mjs --cache <dir> [--write] [--report <file.csv>]');
  mkdirSync(cache + '/raw', { recursive: true });
  const get = async (url, name) => {
    const f = cache + '/' + name;
    for (let left = 3; !existsSync(f); left--) {
      try {
        const r = await fetch(url, { signal: AbortSignal.timeout(120000) });
        if (!r.ok) throw new Error(r.status + ' ' + url);
        writeFileSync(f, Buffer.from(await r.arrayBuffer()));
      } catch (e) {
        if (!left) throw e;
        await new Promise((ok) => { setTimeout(ok, (4 - left) * 2000); });
      }
    }
    return readFileSync(f);
  };
  const pool = async (items, n, fn) => { const q = [...items]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await fn(q.shift()); })); };

  const root = new URL('../../../', import.meta.url);
  const published = new Set();
  for (const n of ['001', '002', '003', '004']) {
    for (const p of JSON.parse(readFileSync(new URL('data/atlas/cohorts/cohort-' + n + '-pages.json', root), 'utf8')).pages) if (p.family === 'weather.city-month') published.add(String(p.entity));
  }
  const { cities } = loadNormals();
  const wanted = [...published].filter((id) => cities[id]).map((id) => ({ id, name: cities[id].name, iso2: cities[id].iso2, lat: cities[id].cell.lat, lon: cities[id].cell.lon }));

  const long = longEnough((await get(BUCKET + 'ghcnd-inventory.txt', 'ghcnd-inventory.txt')).toString());
  const boxes = new Map();
  for (const s of parseStations((await get(BUCKET + 'ghcnd-stations.txt', 'ghcnd-stations.txt')).toString())) {
    if (!long.has(s.id) || s.elevation == null) continue;
    const k = Math.floor(s.lat) + ',' + Math.floor(s.lon);
    boxes.set(k, [...(boxes.get(k) || []), s]);
  }
  for (const c of wanted) {
    c.near = [];
    // Three boxes of longitude are 25 km wide or more up to 77 degrees north.
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const s of boxes.get((Math.floor(c.lat) + i) + ',' + (Math.floor(c.lon) + j)) || []) { const d = km(c, s); if (d <= MAX_KM) c.near.push({ ...s, km: round(d) }); }
    c.near.sort((a, b) => a.km - b.km);
  }

  // Height of each city, one pixel of a terrain tile at zoom 10 (about 150 m).
  const { default: sharp } = await import('sharp');
  mkdirSync(cache + '/terrain', { recursive: true });
  await pool(wanted.filter((c) => c.near.length), 12, async (c) => {
    const n = 1024; const x = ((c.lon + 180) / 360) * n; const r = (c.lat * Math.PI) / 180;
    const y = ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n;
    const [tx, ty] = [Math.floor(x), Math.floor(y)];
    const png = await get('https://s3.amazonaws.com/elevation-tiles-prod/terrarium/10/' + tx + '/' + ty + '.png', 'terrain/' + tx + '-' + ty + '.png');
    const { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const at = (Math.floor((y - ty) * 256) * info.width + Math.floor((x - tx) * 256)) * info.channels;
    c.height = data[at] * 256 + data[at + 1] + data[at + 2] / 256 - 32768;
    c.near = c.near.filter((s) => Math.abs(s.elevation - c.height) <= MAX_HEIGHT_M).slice(0, 6);
  });
  const done = new Map();
  await pool(new Set(wanted.flatMap((c) => c.near.map((s) => s.id))), 8, async (id) => {
    done.set(id, averages(gunzipSync(await get(BUCKET + 'csv.gz/by_station/' + id + '.csv.gz', 'raw/' + id + '.csv.gz')).toString()));
  });

  const matched = []; const refused = {};
  for (const { near, height, ...city } of wanted) {
    const months = cities[city.id].months;
    const grid = { t: months.map((m) => m.tmean), p: months.map((m) => m.precipMm) };
    const pick = choose(city, near.map((s) => ({ ...s, averages: done.get(s.id) })), sum(grid.p));
    if (pick.refused) { refused[pick.refused] = (refused[pick.refused] || 0) + 1; continue; }
    const station = { id: pick.id, name: pick.name, km: pick.km, elevation: pick.elevation, ...pick.averages };
    matched.push({ city, station, diff: difference(grid, station) });
  }
  matched.sort((a, b) => Number(b.diff.material) - Number(a.diff.material) || Math.abs(b.diff.degrees) - Math.abs(a.diff.degrees));
  console.log(JSON.stringify({ cities: wanted.length, matched: matched.length, large: matched.filter((m) => m.diff.material).length, refused }, null, 1));
  if (arg('report')) writeFileSync(arg('report'), report(matched));
  if (process.argv.includes('--write')) {
    writeFileSync(new URL('data/atlas/sources/climate/stations.json', root), JSON.stringify({
      source: 'NOAA GHCN-Daily station records, averaged by LIVDAR', url: 'https://registry.opendata.aws/noaa-ghcn/',
      licence: 'CC0 1.0', period: FROM + '-' + TO, minYears: MIN_YEARS, maxKm: MAX_KM, accessedOn: new Date().toISOString().slice(0, 10),
      cities: Object.fromEntries(matched.map((m) => [m.city.id, m.station])),
    }) + '\n');
  }
}

if (import.meta.url === 'file://' + process.argv[1]) await run();
