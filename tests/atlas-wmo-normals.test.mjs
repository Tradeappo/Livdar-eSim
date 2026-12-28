import test from 'node:test';
import assert from 'node:assert/strict';
import { splitCsv, parseComposite, joinStations, matchCities, difference, report } from '../scripts/atlas/ingest/wmo-normals.mjs';

// The column order documented in the accession readme: element, region, ids, position,
// country, station, twelve months and the year.
const HEAD = 'Elem,Region,ID,WIGOS_ID,Latitude,Longitude,Elevation,Country,Station,January,February,March,April,May,June,July,August,September,October,November,December,Annual';
const row = (id, lat, lon, el, name, m) => ['3', '3', id, 'x', lat, lon, el, 'Test', name, ...m, '0'].join(',');
const T = Array(12).fill('24.0'); const P = Array(12).fill('70');
const csv = (...rows) => [HEAD, ...rows].join('\r\n');

test('quoted names keep their commas', () => assert.deepEqual(splitCsv('1,"CALI, AIRPORT",3'), ['1', 'CALI, AIRPORT', '3']));

test('missing months and missing-value codes drop the station', () => {
  const bad = [...T]; bad[3] = '-9999'; const gap = [...T]; gap[5] = '';
  const m = parseComposite(csv(row('1', 3.5, -76.4, 961, '"CALI, AIRPORT"', T), row('2', 1, 1, 0, 'BAD', bad), row('3', 1, 1, 0, 'GAP', gap)), 'TAVG');
  assert.deepEqual([...m.keys()], ['1']);
  assert.equal(m.get('1').name, 'CALI, AIRPORT'); assert.equal(m.get('1').months.length, 12);
});

test('a file without the documented columns is refused', () => assert.throws(() => parseComposite('a,b\n1,2', 'TAVG')));

const stations = joinStations({
  TAVG: parseComposite(csv(row('1', 3.45, -76.5, 961, 'NEAR', T), row('2', 3.5, -76.65, 1900, 'HIGH', T), row('3', 10, 10, 5, 'NO RAIN', T)), 'TAVG'),
  PRCP: parseComposite(csv(row('1', 3.45, -76.5, 961, 'NEAR', P), row('2', 3.5, -76.65, 1900, 'HIGH', P)), 'PRCP'),
});

test('a station needs both temperature and rain', () => assert.deepEqual(stations.map((s) => s.id), ['1', '2']));

test('nearest station within range, height conflicts flagged, far cities left alone', () => {
  const { matched, unmatched } = matchCities([{ id: 'a', name: 'Cali', lat: 3.43, lon: -76.52 }, { id: 'b', name: 'Far', lat: 40, lon: 0 }], stations);
  assert.equal(matched.length, 1); assert.equal(matched[0].station.id, '1'); assert.equal(matched[0].heightConflict, true);
  assert.deepEqual(unmatched.map((c) => c.id), ['b']);
});

test('material differences: degrees, rain ratio, and deserts do not trip the ratio', () => {
  const st = { tmean: Array(12).fill(24), precipMm: Array(12).fill(70) };
  assert.equal(difference({ t: Array(12).fill(16), p: st.precipMm }, st).material, true);
  assert.equal(difference({ t: st.tmean, p: Array(12).fill(145) }, st).material, true);
  assert.equal(difference({ t: Array(12).fill(23), p: Array(12).fill(75) }, st).material, false);
  assert.equal(difference({ t: st.tmean, p: Array(12).fill(2) }, { ...st, precipMm: Array(12).fill(0.2) }).material, false);
});

test('the report quotes names with commas', () => {
  const diff = difference({ t: Array(12).fill(16), p: Array(12).fill(70) }, stations[0]);
  assert.match(report([{ city: { name: 'Cali', iso2: 'CO' }, station: { ...stations[0], name: 'A, B' }, km: 20, diff }]), /Cali,CO,"A, B",20,1,-8,840,840,yes,no/);
});

test('a city page with a station shows its figures and names both sources, in every language', async () => {
  const { setStations } = await import('../lib/atlas/climate-stations.js');
  const { build: buildPage } = await import('../lib/atlas/atlas-model.js');
  const build = (p) => buildPage({ ...p, language: p.locale });
  const { pages: cohort } = await import('../lib/atlas/serve-pages.js');
  const all = cohort().filter((p) => p.family === 'weather.city-month');
  const picks = [...new Set(all.map((p) => p.locale))].map((l) => all.find((p) => p.locale === l));
  assert.equal(picks.length, 9);
  const temps = Array.from({ length: 12 }, (_, i) => 10 + i);
  const st = { name: 'FIXTURE FIELD', km: 0.4, tmean: temps, precipMm: Array(12).fill(33) };
  const text = (m) => JSON.stringify([m.paragraphs, m.facts, m.table, m.faq, m.description]);
  for (const p of picks) {
    setStations({ cities: {} });
    const before = build(p);
    assert.ok(!before.refused, p.locale + ' ' + before.refused);
    setStations({ source: 'WMO fixture', url: 'https://example.org', licence: 'CC0', maxKm: 25, cities: { [p.entity]: st } });
    const after = build(p);
    setStations({ cities: {} });
    assert.match(text(after), /FIXTURE FIELD/, p.locale);
    assert.match(text(after), /NASA.POWER/, p.locale);
    assert.match(text(after), /1991-2020/, p.locale);
    assert.doesNotMatch(text(before), /FIXTURE|1991-2020/, p.locale);
    assert.equal(after.sources.length, before.sources.length + 1, p.locale);
    assert.equal(after.h1, before.h1);
    // Nothing on the page may still claim a model cell or a twenty year average, apart from
    // the one sentence that names where humidity and wind come from.
    const claims = JSON.stringify([after.title, after.description, after.faq, after.paragraphs.filter((x) => !x.includes('FIXTURE FIELD'))]);
    assert.doesNotMatch(claims, /twenty|zwanzig|veinte|vingt|vent.anni|venti anni|ventennale|twintig|dwudziest|20 lat|vinte|20年|二十年|\bcell\b|zelle|celda|maille|\bcella\b|\bcel\b|modelcel|komórk|célula|格子|2001/i, p.locale);
    assert.match(after.table.rows[0].cells[2], /^33/);
    assert.equal(after.table.rows[0].cells[3], before.table.rows[0].cells[3], 'humidity stays');
  }
  setStations();
});
