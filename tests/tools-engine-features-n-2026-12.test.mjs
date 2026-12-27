// Package N, December 2026: the frost date calculator searches 2,359 NOAA
// stations by ZIP code (the 67 of its list unchanged, plus 2,292 packed in
// lib/tools-engine/families/opendata/frost-data.js) through the US Census
// Bureau's 2026 ZIP Code Tabulation Areas.
//
// How the expected values were found, outside the code under test:
// - Station values: read by hand on 27 December 2026 from three CSV files of
//   NOAA's archive us-climate-normals_1991-2020_v1.0.1_annualseasonal_multivariate_by-station_c20230404.tar.gz:
//   USC00241938.csv (COLUMBUS, MT), USC00010160.csv (ALEXANDER CITY, AL) and
//   USW00024022.csv (LARAMIE RGNL AP, WY), columns LATITUDE, LONGITUDE,
//   ELEVATION and ANN-TMIN-PRBLST, PRBFST and PRBGSL at T32FP10 to T28FP90
//   (all flagged S, no measurement flag). Coordinates rounded by hand to 0.01
//   degree and elevations to the metre, as the module stores them.
// - ZIP codes: the internal points of ZCTAs 10024, 80202 and 04660 read from
//   2026_Gaz_zcta_national.txt and rounded by hand to 0.1 degree; the nearest
//   station found by a separate Python scan of all 2,359 stations (haversine,
//   R = 6371.0088 km), and the distances computed again below by a haversine
//   written here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { MESSAGES } from '../lib/tools-engine/format.js';
import { MESSAGES_FULL } from '../lib/tools-engine/i18n/messages.js';
import { ENGINE_SOURCES } from '../lib/tools-engine/sources.js';
import { checkTool } from '../lib/tools-engine/quality-gate.js';
import { FROST_DATA } from '../lib/tools-engine/families/opendata/frost-data.js';
import { decodeStations, decodeZips } from '../lib/tools-engine/families/opendata/frost-codec.js';

const R = 6371.0088;
const rad = (d) => (d * Math.PI) / 180;
const haversine = ([la1, lo1], [la2, lo2]) => 2 * R * Math.asin(Math.sqrt(Math.sin(rad(la2 - la1) / 2) ** 2 + Math.cos(rad(la1)) * Math.cos(rad(la2)) * Math.sin(rad(lo2 - lo1) / 2) ** 2));
const t = (ls, ff, gs) => ({ lastSpring: { 10: ls[0], 50: ls[1], 90: ls[2] }, firstFall: { 10: ff[0], 50: ff[1], 90: ff[2] }, seasonDays: { 10: gs[0], 50: gs[1], 90: gs[2] } });

test('frost-date-calculator: NOAA stations by ZIP code, the list and the default unchanged', () => {
  const tool = engineToolBySlug('frost-date-calculator');
  const base = resolveDefaults(tool, { today: '2026-12-27', localZone: 'UTC' });
  const run = (over) => runTool(tool, { ...base, ...over });

  // 1. The default result is the one the tool gave before (station list, Central Park); the two
  // distances are null, and a null stat is not shown (EngineTool filters it out).
  const d = run({});
  assert.equal(d.ok, true);
  assert.deepEqual(d.values, {
    lastSpring: '2027-03-30', firstFall: '2027-11-20', frostFreeDays: 234, seasonDays: 236, station: 'NEW YORK CNTRL PK TWR, NY US', elevation: 40, distanceKm: null, distanceMi: null,
    rows: [{ risk: 'p10', lastSpring: '2027-04-09', firstFall: '2027-11-06', seasonDays: 217 }, { risk: 'p50', lastSpring: '2027-03-30', firstFall: '2027-11-20', seasonDays: 236 }, { risk: 'p90', lastSpring: '2027-03-14', firstFall: '2027-12-06', seasonDays: 257 }],
  });
  assert.deepEqual(d.assumptions, ['NOAA NCEI 1991-2020 normals for station USW00094728 (NEW YORK CNTRL PK TWR, NY US), 32F, placed in 2027. Snapshot of 2026-12-19; a climate normal, not a forecast.']);
  assert.deepEqual(d.warnings, []);
  assert.equal(base.find, 'station', 'the list stays the default way');
  assert.equal(tool.inputs.find((f) => f.name === 'station').options.length, 67, 'the place select is as it was');
  // The 67 listed stations keep their stored values.
  const stored = JSON.parse(readFileSync(new URL('../lib/toolkit/data/freeze-dates-us.json', import.meta.url), 'utf8')).stations;
  assert.deepEqual(tool.snapshot.stations.map(({ id, t32, t28 }) => ({ id, t32, t28 })), stored.map(({ id, t32, t28 }) => ({ id, t32, t28 })));

  // 2. Three packed stations, as read by hand from the NOAA files.
  const packed = decodeStations(FROST_DATA.stations);
  const byId = new Map(packed.map((s) => [s.id, s]));
  assert.deepEqual(byId.get('USC00241938'), { id: 'USC00241938', station: 'COLUMBUS, MT US', lat: 45.64, lon: -109.27, elevationM: 1098,
    t32: t(['06-12', '05-27', '05-14'], ['09-01', '09-14', '09-28'], [128, 108, 87]), t28: t(['05-27', '05-13', '04-30'], ['09-11', '09-26', '10-09'], [153, 134, 115]) });
  assert.deepEqual(byId.get('USC00010160'), { id: 'USC00010160', station: 'ALEXANDER CITY, AL US', lat: 32.95, lon: -85.95, elevationM: 195,
    t32: t(['04-12', '03-26', '03-05'], ['10-27', '11-08', '11-26'], [255, 227, 206]), t28: t(['03-31', '03-12', '02-19'], ['11-04', '11-20', '12-11'], [283, 254, 228]) });
  assert.deepEqual(byId.get('USW00024022'), { id: 'USW00024022', station: 'LARAMIE RGNL AP, WY US', lat: 41.31, lon: -105.67, elevationM: 2215,
    t32: t(['06-18', '06-02', '05-21'], ['09-03', '09-15', '09-27'], [120, 102, 84]), t28: t(['06-03', '05-20', '05-07'], ['09-10', '09-24', '10-06'], [143, 125, 106]) });
  // The packed set: as many as the build counted, none of the 67 again, ids unique.
  assert.equal(packed.length, FROST_DATA.sources.noaa.added);
  assert.equal(FROST_DATA.sources.noaa.listed + FROST_DATA.sources.noaa.added, FROST_DATA.sources.noaa.kept);
  assert.equal(byId.size, packed.length);
  assert.ok(packed.every((s) => /^US[CW]\d{8}$/.test(s.id) && !stored.some((x) => x.id === s.id)));
  const zips = decodeZips(FROST_DATA.zips);
  assert.equal(zips.codes.length, FROST_DATA.sources.census.zctas);
  assert.ok(zips.codes.every((c, i) => i === 0 || c > zips.codes[i - 1]), 'ZIP codes in order, each once');

  // 3. The nearest station to three ZIP codes, with the distance.
  const cases = [
    // ZCTA 10024 at 40.78566, -73.971269 -> 40.8, -74.0; Central Park (a listed station, 40.7789, -73.9692), 3.4969 km; next LaGuardia, 10.3 km.
    { zip: '10024', point: [40.8, -74.0], id: 'USW00094728', name: 'NEW YORK CNTRL PK TWR, NY US', at: [40.7789, -73.9692], km: 3.4969, next: 'USW00014732', far: false },
    // ZCTA 80202 at 39.751526, -104.997673 -> 39.8, -105.0; Wheat Ridge 2 (39.7750, -105.1169 -> 39.78, -105.12), 10.4914 km; next Northglenn, 11.2 km.
    { zip: '80202', point: [39.8, -105.0], id: 'USC00058995', name: 'WHEAT RIDGE 2, CO US', at: [39.78, -105.12], km: 10.4914, next: 'USC00055984', far: false },
    // ZCTA 04660 at 44.334151, -68.345146 -> 44.3, -68.3; Belfast (44.4, -68.99 after rounding), 55.9797 km: past 50 km, a warning; next W Rockport, 68.8 km.
    { zip: '04660', point: [44.3, -68.3], id: 'USC00170480', name: 'BELFAST, ME US', at: [44.4, -68.99], km: 55.9797, next: 'USC00179593', far: true },
  ];
  for (const c of cases) {
    assert.ok(Math.abs(haversine(c.point, c.at) - c.km) < 0.001, `${c.zip}: haversine here and in Python agree`);
    const r = run({ find: 'zip', zip: c.zip });
    assert.equal(r.ok, true, c.zip);
    assert.equal(r.values.station, c.name, c.zip);
    assert.equal(r.values.distanceKm, Math.round(c.km * 10) / 10, c.zip);
    assert.equal(r.values.distanceMi, Math.round((c.km / 1.609344) * 10) / 10, c.zip);
    assert.deepEqual(r.warnings, c.far ? ['station_far'] : [], c.zip);
    assert.match(r.assumptions[1], new RegExp(`\\(${c.id}\\), ${Math.round(c.km)} km; next nearest: .+ \\(${c.next}\\)`), c.zip);
    assert.deepEqual(run({ find: 'zip', zip: c.zip, station: 'USW00014735' }).values, r.values, `${c.zip}: the station list is not read`);
  }
  // A listed station keeps its snapshot date; a packed one has the archive's.
  assert.match(run({ find: 'zip', zip: '10024' }).assumptions[2], /Snapshot of 2026-12-19/);
  assert.match(run({ find: 'zip', zip: '80202' }).assumptions[2], /Snapshot of 2026-12-27/);
  // Found by ZIP code, a station gives the dates of its NOAA file: ZCTA 82072 (41.427295, -105.550267
  // -> 41.4, -105.6) is 11.6 km from Laramie; at 28°F and 10% risk, 3 June to 10 September 2027
  // (days 154 and 253: 98 days between) and the 90% season length, 106 days.
  const lar = run({ find: 'zip', zip: '82072', threshold: '28', risk: '10' });
  assert.deepEqual([lar.values.station, lar.values.lastSpring, lar.values.firstFall, lar.values.frostFreeDays, lar.values.seasonDays, lar.values.elevation], ['LARAMIE RGNL AP, WY US', '2027-06-03', '2027-09-10', 98, 106, 2215]);
  assert.ok(Math.abs(haversine([41.4, -105.6], [41.31, -105.67]) - lar.values.distanceKm) < 0.05);
  // ZIP+4 and spaces are accepted; the dates are those of the five digits.
  assert.deepEqual(run({ find: 'zip', zip: ' 10024-1234 ' }).values, run({ find: 'zip', zip: '10024' }).values);

  // 4. A ZIP code that does not exist, one in the wrong format, one too far.
  for (const zip of ['00000', '99999']) {
    const r = run({ find: 'zip', zip });
    assert.deepEqual([r.ok, r.errorCode, r.field], [false, 'zip_unknown', 'zip'], zip);
  }
  assert.match(MESSAGES.zip_unknown, /not in the Census Bureau list of ZIP code areas/);
  assert.match(MESSAGES.zip_unknown, /PO box/);
  for (const zip of ['1002', 'abcde', '100245']) assert.equal(run({ find: 'zip', zip }).errorCode, 'zip_format', zip);
  assert.equal(run({ find: 'zip', zip: '96813' }).errorCode, 'zip_far', 'Honolulu: the nearest station is in Alaska, 3,700 km away');
  for (const code of ['zip_format', 'zip_unknown', 'zip_far', 'station_far']) {
    for (const lang of ['de', 'es', 'fr', 'it', 'pl', 'pt', 'ja', 'id', 'ko']) {
      const m = MESSAGES_FULL[lang][code];
      assert.ok(m && m !== MESSAGES[code] && (MESSAGES[code].match(/\d+/g) || []).every((n) => m.includes(n)), `${code} in ${lang}: translated, with the same numbers`);
    }
  }

  // 5. Text, sources and the gate.
  const all = [tool.intro, ...tool.method, ...tool.limits].join(' ');
  assert.doesNotMatch(all, /67 airport and city stations are offered/);
  assert.match(tool.method.join(' '), /2,359 of the 7,305 stations/);
  assert.match(tool.method.join(' '), /ZIP Code Tabulation Area in the US Census Bureau 2026 Gazetteer, rounded to 0\.1 degree/);
  assert.match(tool.limits.join(' '), /no station with complete freeze data/);
  for (const id of ['nceiNormalsArchive', 'censusGazetteerZcta']) {
    const s = ENGINE_SOURCES[id];
    assert.deepEqual([s.commercialReuse, s.cost, s.state], [true, 0, 'built'], id);
    assert.match(s.refresh, /2026-12-27/, id);
    assert.ok(tool.sourceIds.includes(id), id);
  }
  assert.ok(tool.sources.every((x) => /^https:\/\//.test(x.url) && x.name));
  assert.deepEqual(checkTool(tool).failed, []);
});
