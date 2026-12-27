#!/usr/bin/env node
// Builds lib/tools-engine/families/opendata/frost-data.js: the stations that
// the frost date calculator searches by ZIP code, beyond the 67 of its list,
// and the US ZIP code areas. Two official files, no key, no account, no cost:
//
//   1. NOAA NCEI, U.S. Climate Normals 1991-2020, annual and seasonal normals,
//      by-station archive v1.0.1 (one CSV per station). Per station and per
//      temperature (32 and 28 degrees F) it reads the dates of the last spring
//      and the first fall freeze at 10%, 50% and 90% probability
//      (ANN-TMIN-PRBLST-TxxFPyy, ANN-TMIN-PRBFST-TxxFPyy) and the growing
//      season lengths (ANN-TMIN-PRBGSL-TxxFPyy): the 18 values the tool shows.
//   2. US Census Bureau, 2026 Gazetteer Files, ZIP Code Tabulation Areas: the
//      internal point (INTPTLAT, INTPTLONG) of each ZCTA.
//
// Rules, the same as for the 67 stations of lib/toolkit/data/freeze-dates-us.json
// (scripts/toolkit/freeze-dates-us.py): a station is kept only when all 18
// values are complete (completeness flag S, 24 years or more) and carry no
// measurement flag. It must also be consistent: the 10% spring date is not
// before the 50% one, nor that before the 90% one (the reverse in fall),
// the 28 degree dates lie inside the 32 degree ones, the season lengths are
// in order and every last spring freeze comes before the first fall freeze.
// The 67 listed stations keep their stored values: they are compared with the
// archive (differences are printed, never applied) and left out of the module.
//
// Size: the module is the data of the tool page only (it travels in the tool
// definition). Dates are days of the year, station coordinates are rounded to
// 0.01 degree and elevations to the metre, ZIP code points to 0.1 degree
// (about 11 km north to south, so a shown distance can be off by up to about
// 7 km); everything is range coded (lib/tools-engine/families/opendata/frost-codec.js),
// and every value is read back before the module is written.
//
// Usage:
//   node scripts/tools-engine/frost-normals.mjs           download the two files (or reuse them) and write the module
//   node scripts/tools-engine/frost-normals.mjs --check   rebuild in memory; exit 1 if the module differs
//   --cache <dir>   folder for the downloads (default: <system temp>/livdar-frost-normals)
// Behind an HTTPS proxy, run Node with NODE_USE_ENV_PROXY=1 (Node 22.21 or
// later) so that fetch uses it. The downloads are about 55 MB and 1 MB.
import { createReadStream, createWriteStream, existsSync, mkdirSync, readFileSync, writeFileSync, statSync, renameSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createGunzip, inflateRawSync } from 'node:zlib';
import { pipeline } from 'node:stream/promises';
import { Readable } from 'node:stream';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  PACK_ALPHABET, stationModels, codeStation, zipModels, codeZip, ZIP_START, decodeStations, decodeZips, dayOfYear, frostResiduals, FROST_PROBS,
} from '../../lib/tools-engine/families/opendata/frost-codec.js';
import { distanceKm } from '../../lib/atlas/geo.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = join(ROOT, 'lib/tools-engine/families/opendata/frost-data.js');
const LISTED = join(ROOT, 'lib/toolkit/data/freeze-dates-us.json');
const AS_OF = '2026-12-27';
export const NOAA = {
  page: 'https://www.ncei.noaa.gov/products/land-based-station/us-climate-normals',
  url: 'https://www.ncei.noaa.gov/data/normals-annualseasonal/1991-2020/archive/us-climate-normals_1991-2020_v1.0.1_annualseasonal_multivariate_by-station_c20230404.tar.gz',
  file: 'us-climate-normals_1991-2020_v1.0.1_annualseasonal_multivariate_by-station_c20230404.tar.gz',
};
export const CENSUS = {
  page: 'https://www.census.gov/geographies/reference-files/time-series/geo/gazetteer-files.html',
  url: 'https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2026_Gazetteer/2026_Gaz_zcta_national.zip',
  file: '2026_Gaz_zcta_national.zip',
};
const THRESHOLDS = ['32', '28'];
const KINDS = [['ls', 'PRBLST'], ['ff', 'PRBFST'], ['gs', 'PRBGSL']];
const VARS = THRESHOLDS.flatMap((t) => KINDS.flatMap(([k, v]) => FROST_PROBS.map((p) => ({ key: `${k}${t}${p}`, col: `ANN-TMIN-${v}-T${t}FP${p}` }))));
const ZIP_PER_DEGREE = 10;
const LINE = 400;

// ---- Files ----------------------------------------------------------------------------------------

async function fetchTo(url, dest) {
  let res;
  try {
    res = await fetch(url);
  } catch (e) {
    throw new Error(`cannot download ${url} (${e.cause?.code || e.message}); behind an HTTPS proxy run with NODE_USE_ENV_PROXY=1`);
  }
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  await pipeline(Readable.fromWeb(res.body), createWriteStream(`${dest}.part`));
  renameSync(`${dest}.part`, dest);
}

async function sha256(file) {
  const h = createHash('sha256');
  for await (const chunk of createReadStream(file)) h.update(chunk);
  return h.digest('hex');
}

async function obtain(src, cache) {
  const path = join(cache, src.file);
  if (!existsSync(path)) {
    console.log(`downloading ${src.url}`);
    await fetchTo(src.url, path);
  }
  return { path, bytes: statSync(path).size, sha256: await sha256(path) };
}

// The regular files of a .tar.gz, one by one, without unpacking it to disk.
async function eachTarFile(path, onFile) {
  let buf = Buffer.alloc(0), entry = null;
  const text = (b, from, len) => { const s = b.subarray(from, from + len); const z = s.indexOf(0); return s.subarray(0, z < 0 ? len : z).toString('utf8'); };
  for await (const chunk of createReadStream(path).pipe(createGunzip())) {
    buf = buf.length ? Buffer.concat([buf, chunk]) : chunk;
    let off = 0;
    for (;;) {
      if (!entry) {
        if (buf.length - off < 512) break;
        const h = buf.subarray(off, off + 512);
        off += 512;
        if (h.every((b) => b === 0)) continue;
        const size = parseInt(text(h, 124, 12).trim() || '0', 8);
        const prefix = text(h, 345, 155);
        entry = { name: (prefix ? `${prefix}/` : '') + text(h, 0, 100), size, padded: Math.ceil(size / 512) * 512, type: String.fromCharCode(h[156] || 48) };
      } else {
        if (buf.length - off < entry.padded) break;
        if (entry.type === '0') onFile(entry.name, buf.subarray(off, off + entry.size));
        off += entry.padded;
        entry = null;
      }
    }
    buf = buf.subarray(off);
  }
}

// The only file of a .zip (read through its central directory).
function unzipOnly(path) {
  const z = readFileSync(path);
  let eocd = -1;
  for (let i = z.length - 22; i >= 0; i--) if (z.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error(`${path}: not a zip file`);
  if (z.readUInt16LE(eocd + 10) !== 1) throw new Error(`${path}: expected one file`);
  const cd = z.readUInt32LE(eocd + 16);
  if (z.readUInt32LE(cd) !== 0x02014b50) throw new Error(`${path}: bad central directory`);
  const method = z.readUInt16LE(cd + 10), size = z.readUInt32LE(cd + 20), local = z.readUInt32LE(cd + 42);
  const start = local + 30 + z.readUInt16LE(local + 26) + z.readUInt16LE(local + 28);
  const data = z.subarray(start, start + size);
  return (method === 8 ? inflateRawSync(data) : data).toString('utf8');
}

// One CSV line, double quotes around fields allowed ("" for a quote).
export function csvFields(line) {
  const out = [];
  let cur = '', quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quoted) {
      if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') quoted = false; else cur += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { out.push(cur); cur = ''; } else cur += c;
  }
  out.push(cur);
  return out;
}

// ---- Stations -------------------------------------------------------------------------------------

// A station CSV -> null (no freeze probabilities) or { id, name, lat, lon,
// elev, raw: { key: value }, complete, why }.
export function readStation(csv) {
  const [head, row] = csv.split(/\r?\n/);
  const h = csvFields(head), r = csvFields(row || '');
  const at = (name) => { const i = h.indexOf(name); return i < 0 ? undefined : (r[i] ?? '').trim(); };
  if (at(VARS[0].col) === undefined) return null;
  const st = { id: at('STATION'), name: at('NAME'), lat: Number(at('LATITUDE')), lon: Number(at('LONGITUDE')), elev: Number(at('ELEVATION')), raw: {}, complete: true, why: '' };
  for (const { key, col } of VARS) {
    const v = at(col), comp = at(`comp_flag_${col}`), meas = at(`meas_flag_${col}`);
    st.raw[key] = v;
    if (st.complete && (v === undefined || v === '-9999.0' || v === '-9999' || comp !== 'S' || meas)) { st.complete = false; st.why = `${col}: value ${v}, completeness ${comp || 'none'}, flag ${meas || 'none'}`; }
  }
  return st;
}

// MM/DD -> MM-DD, season length -> whole days (they are published as n.0).
const mmdd = (v) => { const m = /^(\d{2})\/(\d{2})$/.exec(v); if (!m) throw new Error(`date ${v}`); return `${m[1]}-${m[2]}`; };
const days = (v) => { const n = Number(v); if (!Number.isInteger(n)) throw new Error(`season ${v}`); return n; };

// The 18 values as the tool stores them: { t32: { lastSpring, firstFall, seasonDays }, t28 }.
export function freezeValues(raw) {
  const out = {};
  for (const t of THRESHOLDS) {
    out[`t${t}`] = {
      lastSpring: Object.fromEntries(FROST_PROBS.map((p) => [p, mmdd(raw[`ls${t}${p}`])])),
      firstFall: Object.fromEntries(FROST_PROBS.map((p) => [p, mmdd(raw[`ff${t}${p}`])])),
      seasonDays: Object.fromEntries(FROST_PROBS.map((p) => [p, days(raw[`gs${t}${p}`])])),
    };
  }
  return out;
}

// A date of the freeze season as a day count from 1 January of a common year,
// placed as the engine places it (odFreezeDate): a spring date in August or
// later belongs to the year before, a fall date in June or earlier to the year after.
const placed = (md, season) => {
  const m = Number(md.slice(0, 2));
  const y = season === 'spring' ? (m >= 8 ? -1 : 0) : (m <= 6 ? 1 : 0);
  return (Date.UTC(2001 + y, m - 1, Number(md.slice(3, 5))) - Date.UTC(2001, 0, 1)) / 86400000;
};

// The consistency problems of one station's values ([] when none).
export function inconsistencies(v) {
  const out = [];
  for (const t of THRESHOLDS) {
    const { lastSpring: ls, firstFall: ff, seasonDays: gs } = v[`t${t}`];
    const s = (p) => placed(ls[p], 'spring'), f = (p) => placed(ff[p], 'fall');
    if (!(s('10') >= s('50') && s('50') >= s('90'))) out.push(`${t}F spring dates out of order`);
    if (!(f('10') <= f('50') && f('50') <= f('90'))) out.push(`${t}F fall dates out of order`);
    if (!(gs['10'] >= gs['50'] && gs['50'] >= gs['90'])) out.push(`${t}F season lengths out of order`);
    for (const p of FROST_PROBS) {
      if (!(s(p) < f(p))) out.push(`${t}F ${p}%: last spring freeze not before the first fall freeze`);
      if (!(gs[p] >= 1 && gs[p] <= 366)) out.push(`${t}F ${p}%: season length ${gs[p]}`);
    }
  }
  for (const p of FROST_PROBS) {
    if (!(placed(v.t28.lastSpring[p], 'spring') <= placed(v.t32.lastSpring[p], 'spring'))) out.push(`${p}%: 28F spring date after the 32F one`);
    if (!(placed(v.t28.firstFall[p], 'fall') >= placed(v.t32.firstFall[p], 'fall'))) out.push(`${p}%: 28F fall date before the 32F one`);
    if (!(v.t28.seasonDays[p] >= v.t32.seasonDays[p])) out.push(`${p}%: 28F season shorter than the 32F one`);
  }
  return out;
}

const median = (a) => { const b = [...a].sort((x, y) => x - y); return b[(b.length - 1) >> 1]; };
const NAME_RE = /^(.*), ([A-Z]{2}) US$/;

// ---- Coding ---------------------------------------------------------------------------------------

export function rangeEncoder() {
  let low = 0, range = 0xFFFFFFFF, cache = 0, cacheSize = 1;
  const out = [];
  const shiftLow = () => {
    if (low < 0xFF000000 || low >= 0x100000000) {
      const carry = low >= 0x100000000 ? 1 : 0;
      let temp = cache;
      do { out.push((temp + carry) & 0xFF); temp = 0xFF; } while (--cacheSize !== 0);
      cache = Math.floor(low / 0x1000000) & 0xFF;
    }
    cacheSize++;
    low = (low % 0x1000000) * 256;
  };
  const bit = (probs, i, b) => {
    const p = probs[i];
    const bound = (range >>> 11) * p;
    if (!b) { range = bound; probs[i] = p + ((2048 - p) >> 5); } else { low += bound; range -= bound; probs[i] = p - (p >> 5); }
    while (range < 0x1000000) { range *= 256; shiftLow(); }
    return b;
  };
  const finish = () => { for (let i = 0; i < 5; i++) shiftLow(); return out; };
  return { bit, finish };
}

// Bytes -> lines of LINE characters of PACK_ALPHABET (5 for 4 bytes).
export function bytesToText(bytes) {
  const b = [...bytes];
  while (b.length % 4) b.push(0);
  let s = '';
  for (let i = 0; i < b.length; i += 4) {
    let n = ((b[i] * 256 + b[i + 1]) * 256 + b[i + 2]) * 256 + b[i + 3];
    const group = [];
    for (let k = 0; k < 5; k++) { group.unshift(PACK_ALPHABET[n % 85]); n = Math.floor(n / 85); }
    s += group.join('');
  }
  return s.match(new RegExp(`.{1,${LINE}}`, 'g')).join('\n');
}

const toRecord = (st) => {
  const v = freezeValues(st.raw);
  const m = NAME_RE.exec(st.name);
  const d = {};
  for (const t of THRESHOLDS) for (const p of FROST_PROBS) {
    d[`ls${t}${p}`] = dayOfYear(v[`t${t}`].lastSpring[p]);
    d[`ff${t}${p}`] = dayOfYear(v[`t${t}`].firstFall[p]);
    d[`gs${t}${p}`] = v[`t${t}`].seasonDays[p];
  }
  return { id: st.id, prefix: st.id.slice(0, 3), num: Number(st.id.slice(3)), name: m[1], state: m[2], lat: Math.round(st.lat * 100), lon: Math.round(st.lon * 100), elev: Math.round(st.elev), days: d, values: v };
};

export function packStations(stations) {
  const recs = stations.map(toRecord).sort((a, b) => (a.id < b.id ? -1 : 1));
  const groups = [];
  for (const r of recs) {
    if (!/^US[CW]\d{8}$/.test(r.id)) throw new Error(`station id ${r.id}`);
    if (groups.length && groups[groups.length - 1][0] === r.prefix) groups[groups.length - 1][1]++; else groups.push([r.prefix, 1]);
  }
  if (new Set(groups.map((g) => g[0])).size !== groups.length) throw new Error('station groups');
  const states = [...new Set(recs.map((r) => r.state))].sort();
  const alphabet = [...new Set(recs.map((r) => r.name).join(''))].sort().join('');
  if (states.length > 64 || alphabet.length > 63) throw new Error('too many states or letters');
  const res = recs.map((r, i) => frostResiduals(r.days, i ? recs[i - 1].days : undefined));
  const centers = res[0].map((_, k) => (k < 2 ? 0 : median(res.map((x) => x[k]))));
  const ctx = { alphabet, states, centers };
  const e = rangeEncoder();
  const M = stationModels(alphabet.length + 1);
  let P = { num: 0, lat: 0, lon: 0, elev: 0, days: undefined };
  recs.forEach((r, i) => {
    const first = i === 0 || recs[i - 1].prefix !== r.prefix;
    codeStation(e.bit, M, P, { ...ctx, first }, r);
    P = r;
  });
  return { packed: { groups, states, alphabet, centers, text: bytesToText(e.finish()) }, recs };
}

export function packZips(zips) {
  const groups = new Map();
  for (const z of zips) { const k = Math.floor(z.code / 100); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(z); }
  const mean = new Map([...groups].map(([k, g]) => [k, { cLat: Math.round(g.reduce((s, z) => s + z.lat, 0) / g.length), cLon: Math.round(g.reduce((s, z) => s + z.lon, 0) / g.length) }]));
  const e = rangeEncoder();
  const M = zipModels();
  let P = ZIP_START;
  for (const z of zips) P = codeZip(e.bit, M, P, { ...z, ...mean.get(Math.floor(z.code / 100)) });
  return { count: zips.length, perDegree: ZIP_PER_DEGREE, text: bytesToText(e.finish()) };
}

// ZCTA lines -> [{ code, lat, lon }] in steps of 1/ZIP_PER_DEGREE degree, by code.
export function readZctas(text) {
  const lines = text.split(/\r?\n/).filter(Boolean);
  const sep = lines[0].includes('|') ? '|' : '\t';
  const h = lines[0].split(sep).map((x) => x.trim());
  const [ci, la, lo] = ['GEOID', 'INTPTLAT', 'INTPTLONG'].map((n) => h.indexOf(n));
  if (ci < 0 || la < 0 || lo < 0) throw new Error('Gazetteer header');
  const out = lines.slice(1).map((l) => {
    const f = l.split(sep).map((x) => x.trim());
    if (!/^\d{5}$/.test(f[ci])) throw new Error(`ZCTA ${f[ci]}`);
    const lat = Number(f[la]), lon = Number(f[lo]);
    if (!(lat > -20 && lat < 72 && lon >= -180 && lon <= 180)) throw new Error(`ZCTA ${f[ci]} at ${lat}, ${lon}`);
    return { code: Number(f[ci]), lat: Math.round(lat * ZIP_PER_DEGREE), lon: Math.round(lon * ZIP_PER_DEGREE) };
  }).sort((a, b) => a.code - b.code);
  out.forEach((z, i) => { if (i && z.code === out[i - 1].code) throw new Error(`ZCTA ${z.code} twice`); });
  return out;
}

// ---- Build ----------------------------------------------------------------------------------------

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export async function build(cache) {
  mkdirSync(cache, { recursive: true });
  const noaa = await obtain(NOAA, cache);
  const census = await obtain(CENSUS, cache);
  const all = [];
  let files = 0;
  await eachTarFile(noaa.path, (name, body) => {
    if (!name.endsWith('.csv')) return;
    files++;
    const st = readStation(body.toString('utf8'));
    if (st) all.push(st);
  });
  const complete = all.filter((s) => s.complete);
  const inconsistent = [];
  const good = complete.filter((s) => {
    const why = inconsistencies(freezeValues(s.raw));
    if (why.length) inconsistent.push(`${s.id} ${s.name}: ${why.join('; ')}`);
    if (!NAME_RE.test(s.name)) throw new Error(`station name ${s.name}`);
    return !why.length;
  });
  // The 67 listed stations: compared, never changed.
  const listed = JSON.parse(readFileSync(LISTED, 'utf8')).stations;
  const byId = new Map(all.map((s) => [s.id, s]));
  const differences = [];
  for (const s of listed) {
    const a = byId.get(s.id);
    if (!a) { differences.push(`${s.id}: not in the archive`); continue; }
    if (!a.complete) differences.push(`${s.id}: not complete in the archive (${a.why})`);
    else {
      const v = freezeValues(a.raw);
      for (const t of ['t32', 't28']) if (!same(v[t], s[t])) differences.push(`${s.id} ${t}: archive ${JSON.stringify(v[t])}, stored ${JSON.stringify(s[t])}`);
    }
    if (a.lat !== s.lat || a.lon !== s.lon || a.elev !== s.elevationM || a.name !== s.station) differences.push(`${s.id}: archive ${a.lat}, ${a.lon}, ${a.elev} m, ${a.name}; stored ${s.lat}, ${s.lon}, ${s.elevationM} m, ${s.station}`);
  }
  const listedIds = new Set(listed.map((s) => s.id));
  const added = good.filter((s) => !listedIds.has(s.id));
  const { packed: stations, recs } = packStations(added);
  const zctas = readZctas(unzipOnly(census.path));
  const zips = packZips(zctas);

  // Read everything back.
  const back = decodeStations(stations);
  if (back.length !== recs.length) throw new Error('stations: count read back');
  recs.forEach((r, i) => {
    const b = back[i];
    const want = { id: r.id, station: `${r.name}, ${r.state} US`, lat: r.lat / 100, lon: r.lon / 100, elevationM: r.elev, t32: r.values.t32, t28: r.values.t28 };
    if (!same(b, want)) throw new Error(`station ${r.id} read back as ${JSON.stringify(b)}`);
  });
  const zback = decodeZips(zips);
  zctas.forEach((z, i) => { if (zback.codes[i] !== z.code || zback.lat[i] !== z.lat || zback.lon[i] !== z.lon) throw new Error(`ZCTA ${z.code} read back`); });

  // How far the nearest station is from each ZIP code point (for the report).
  const net = [...listed.map((s) => ({ lat: s.lat, lon: s.lon })), ...back];
  const bands = { 25: 0, 50: 0, 100: 0, 200: 0 };
  for (const z of zctas) {
    const p = { lat: z.lat / ZIP_PER_DEGREE, lon: z.lon / ZIP_PER_DEGREE };
    let best = Infinity;
    for (const s of net) { const d = distanceKm(p, s); if (d < best) best = d; }
    for (const k of Object.keys(bands)) if (best <= Number(k)) bands[k]++;
  }
  const report = {
    files, withFreeze: all.length, complete: complete.length, inconsistent, kept: good.length, listed: listed.length, added: added.length,
    groups: stations.groups, states: stations.states.length, differences, zctas: zctas.length, bands,
  };
  return { noaa, census, stations, zips, report };
}

export function render({ noaa, census, stations, zips, report }) {
  const r = report;
  const pct = (n) => `${((100 * n) / r.zctas).toFixed(1)}%`;
  return `// GENERATED by scripts/tools-engine/frost-normals.mjs (built ${AS_OF}); do not edit.
//
// The stations that the frost date calculator searches by ZIP code, beyond
// the 67 of its list, and the US ZIP code areas. Read by data.js into the
// tool definition (tool.snapshot.packed), so only the tool page carries it;
// decoded by frost-codec.js.
//
// Stations: NOAA NCEI, U.S. Climate Normals 1991-2020, annual and seasonal
// normals, by-station archive v1.0.1 (US federal work, public domain; file
// and SHA-256 in FROST_DATA.sources).
// Of ${r.files} station files, ${r.withFreeze} have freeze probabilities and ${r.complete} have all 18
// values used complete (flag S) and unflagged; ${r.inconsistent.length} of those fail a consistency check.
// ${r.kept} stations are kept: the ${r.listed} of the list (lib/toolkit/data/freeze-dates-us.json, unchanged,
// ${r.differences.length} differences from the archive) and the ${r.added} below (${r.states} states).
// Per station: id, name, latitude and longitude to 0.01 degree, elevation to the metre, and the last spring
// and first fall freeze dates and growing season lengths at 32 and 28 degrees F, 10%, 50% and 90% probability.
//
// ZIP code areas: US Census Bureau, 2026 Gazetteer Files, ZIP Code Tabulation
// Areas (US federal work, public domain).
// ${r.zctas} ZCTAs, the internal point of each to 0.1 degree. The nearest station with complete data
// is within 25 km for ${pct(r.bands[25])} of them, 50 km for ${pct(r.bands[50])}, 100 km for ${pct(r.bands[100])}, 200 km for ${pct(r.bands[200])}.

export const FROST_DATA = {
  asOf: '${AS_OF}',
  sources: {
    noaa: { url: '${NOAA.url}', bytes: ${noaa.bytes}, sha256: '${noaa.sha256}', stationFiles: ${r.files}, withFreeze: ${r.withFreeze}, complete: ${r.complete}, inconsistent: ${r.inconsistent.length}, kept: ${r.kept}, listed: ${r.listed}, added: ${r.added} },
    census: { url: '${CENSUS.url}', bytes: ${census.bytes}, sha256: '${census.sha256}', zctas: ${r.zctas} },
  },
  stations: {
    groups: ${JSON.stringify(stations.groups)},
    states: ${JSON.stringify(stations.states)},
    alphabet: ${JSON.stringify(stations.alphabet)},
    centers: ${JSON.stringify(stations.centers)},
    text: \`
${stations.text}
\`,
  },
  zips: {
    count: ${zips.count},
    perDegree: ${zips.perDegree},
    text: \`
${zips.text}
\`,
  },
};
`;
}

async function main() {
  const args = process.argv.slice(2);
  const check = args.includes('--check');
  const i = args.indexOf('--cache');
  const cache = i >= 0 ? args[i + 1] : join(tmpdir(), 'livdar-frost-normals');
  const built = await build(cache);
  const r = built.report;
  console.log(`NOAA: ${r.files} station files, ${r.withFreeze} with freeze probabilities, ${r.complete} complete, ${r.inconsistent.length} inconsistent, ${r.kept} kept (${r.listed} listed + ${r.added} added: ${r.groups.map((g) => g.join(' ')).join(', ')}).`);
  for (const x of r.inconsistent) console.log(`  inconsistent: ${x}`);
  console.log(`Listed stations compared with the archive: ${r.differences.length} differences.`);
  for (const x of r.differences) console.log(`  difference: ${x}`);
  console.log(`Census: ${r.zctas} ZCTAs; nearest station within 25/50/100/200 km: ${Object.values(r.bands).join(' / ')}.`);
  const text = render(built);
  console.log(`Module: ${text.length} bytes (stations ${built.stations.text.length}, ZIP codes ${built.zips.text.length} characters).`);
  if (check) {
    const now = existsSync(OUT) ? readFileSync(OUT, 'utf8') : '';
    if (now !== text) { console.error(`${OUT} differs from a fresh build: run without --check`); process.exit(1); }
    console.log('frost-data.js is up to date.');
  } else {
    writeFileSync(OUT, text);
    console.log(`Wrote ${OUT}.`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((e) => { console.error(e.message); process.exit(1); });
}
