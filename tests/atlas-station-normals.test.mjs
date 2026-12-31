import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseStations, longEnough, averages, choose, difference, report } from '../scripts/atlas/ingest/station-normals.mjs';

// Daily rows in the GHCN-Daily layout, made up for the test: 1991 to 1991 + years - 1.
const rows = (years, f) => {
  const out = [];
  for (let y = 1991; y < 1991 + years; y++) for (let m = 1; m <= 12; m++) for (let d = 1; d <= 28; d++) {
    const day = `${y}${String(m).padStart(2, '0')}${String(d).padStart(2, '0')}`;
    for (const [e, v, q = ''] of f(y, m, d)) out.push(['X', day, e, v, '', q, 'S', ''].join(','));
  }
  return out.join('\n');
};

test('station list: fixed columns, and the missing-height code is not a height', () => {
  const l = 'CO000080259   3.5430  -76.3820  969.0    CALI/ALFONSO BONILL            80259';
  const [a, b] = parseStations(l + '\n' + l.replace(' 969.0', '-999.9'));
  assert.deepEqual([a.id, a.lat, a.lon, a.elevation, a.name], ['CO000080259', 3.543, -76.382, 969, 'Cali/Alfonso Bonill']);
  assert.equal(b.elevation, null);
});

test('inventory: a station needs rain and temperature for ten years of the period', () => {
  const inv = ['A 1 1 PRCP 1980 2020', 'A 1 1 TMAX 1980 2020', 'A 1 1 TMIN 1980 2020', 'B 1 1 PRCP 1980 1999', 'B 1 1 TAVG 1980 2020', 'C 1 1 PRCP 1980 2020'].join('\n');
  assert.deepEqual([...longEnough(inv)], ['A']);
});

test('averages: month totals use the length of the month, flagged values are ignored', () => {
  const a = averages(rows(10, (y, m, d) => [['TMAX', 300], ['TMIN', 200], ['PRCP', 10], ...(d === 1 ? [['TMAX', 9000, 'X']] : [])].slice(d === 1 ? 1 : 0)));
  assert.equal(a.years, 10); assert.equal(a.tmean[0], 25); assert.equal(a.tmax[0], 30);
  assert.equal(a.precipMm[0], 31); assert.equal(a.precipMm[3], 30);
});

test('averages: short records, daytime-only means and freak rain are refused', () => {
  assert.match(averages(rows(9, () => [['TMAX', 300], ['TMIN', 200], ['PRCP', 10]])).refused, /too short/);
  assert.match(averages(rows(10, () => [['TAVG', 250], ['PRCP', 10]])).refused, /not confirmed/);
  const paired = (gap) => rows(10, (y) => [['TAVG', 250 + gap], ['PRCP', 10], ...(y === 1991 ? [['TMAX', 300], ['TMIN', 200]] : [])]);
  assert.match(averages(paired(20)).refused, /not confirmed/);
  assert.equal(averages(paired(5)).tmean[0], 25.5);
  assert.match(averages(rows(10, (y, m, d) => [['TMAX', 300], ['TMIN', 200], ['PRCP', y === 1995 && m === 1 && d === 1 ? 9000 : 1]])).refused, /one day/);
});

const st = (mm) => ({ tmean: Array(12).fill(24), precipMm: Array(12).fill(mm / 12) });
test('choose: nearest usable; rain far from the grid needs a second station', () => {
  const c = (km, averages) => ({ id: 'S' + km, km, averages });
  assert.equal(choose({}, [c(1, { refused: 'x' }), c(5, st(900))], 1000).km, 5);
  assert.match(choose({}, [c(1, st(2300))], 900).refused, /no second station/);
  assert.equal(choose({}, [c(1, st(2300)), c(9, st(2200))], 900).km, 1);
  assert.match(choose({}, [], 900).refused, /no station/);
});

test('difference and report', () => {
  assert.equal(difference({ t: Array(12).fill(16), p: Array(12).fill(70) }, st(840)).material, true);
  assert.equal(difference({ t: Array(12).fill(23), p: Array(12).fill(75) }, st(840)).material, false);
  assert.equal(difference({ t: Array(12).fill(24), p: Array(12).fill(5) }, st(4)).material, false, 'desert');
  const diff = difference({ t: Array(12).fill(16), p: Array(12).fill(70) }, st(840));
  assert.match(report([{ city: { name: 'Cali', iso2: 'CO' }, station: { name: 'A, B', id: 'S', km: 20, years: 12 }, diff }]), /Cali,CO,"A, B",S,20,12,1,-8,840,840,yes/);
});

test('the store: complete, near, and long enough', async () => {
  const { loadStations } = await import('../lib/atlas/climate-stations.js');
  const s = loadStations();
  assert.ok(Object.keys(s.cities).length > 900);
  for (const [id, c] of Object.entries(s.cities)) {
    assert.ok(c.km <= s.maxKm && c.years >= s.minYears, id);
    assert.ok(c.tmean.length === 12 && c.tmean.every((v) => v > -50 && v < 45), id);
    assert.ok(c.precipMm.length === 12 && c.precipMm.every((v) => v >= 0 && v < 1500), id);
  }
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
    assert.doesNotMatch(claims, /twenty|zwanzig|veinte|vingt|vent.anni|venti anni|ventennale|twintig|dwudziest|thirty|20 lat|vinte|(?<!20)20年|二十年|\bcell\b|zelle|celda|maille|\bcella\b|\bcel\b|modelcel|komórk|célula|格子|2001/i, p.locale);
    assert.match(after.table.rows[0].cells[2], /^33/);
    assert.equal(after.table.rows[0].cells[3], before.table.rows[0].cells[3], 'humidity stays');
  }
  setStations();
});

test('rebuilding a published page is faithful: without a station it reproduces it, with one it keeps the address and links', async () => {
  const { readFileSync } = await import('node:fs');
  const { setStations } = await import('../lib/atlas/climate-stations.js');
  const { build } = await import('../lib/atlas/atlas-model.js');
  const { rebuilt, FIELDS } = await import('../scripts/atlas/apply-station-weather.mjs');
  const rows = JSON.parse(readFileSync(new URL('../data/atlas/cohorts/cohort-004-pages.json', import.meta.url), 'utf8')).pages.filter((p) => p.family === 'weather.city-month' && !JSON.stringify(p.sources).includes('GHCN'));
  setStations({ cities: {} });
  for (const row of rows.filter((_, i) => i % 97 === 0)) {
    const m = JSON.parse(JSON.stringify(build({ ...row, language: row.locale })));
    for (const f of FIELDS) assert.deepEqual(m[f], row[f], row.path + ' ' + f);
    assert.equal(rebuilt(row), null);
  }
  setStations();
  const next = rows.map(rebuilt).filter(Boolean);
  assert.ok(next.length > 1000);
  for (const n of next) {
    const row = rows.find((r) => r.path === n.path);
    for (const k of Object.keys(row)) if (!FIELDS.includes(k)) assert.deepEqual(n[k], row[k], n.path + ' ' + k);
    assert.ok(n.title.length <= 75 && n.description.length <= 175, n.path + ' ' + n.title.length + ' ' + n.description.length);
    assert.doesNotMatch(JSON.stringify(n.paragraphs), /undefined|NaN/);
  }
});

test('every published city page agrees with the station near the city, where there is one', async () => {
  const { isFarOff } = await import('../scripts/atlas/apply-station-weather.mjs');
  const { stationFor } = await import('../lib/atlas/climate-stations.js');
  let n = 0;
  for (const c of ['001', '002', '003', '004']) {
    for (const p of JSON.parse(readFileSync(new URL('../data/atlas/cohorts/cohort-' + c + '-pages.json', import.meta.url), 'utf8')).pages) {
      if (p.family !== 'weather.city-month' || !stationFor(p.entity) || !isFarOff(p)) continue;
      n++;
      assert.match(JSON.stringify(p.sources), /GHCN-Daily/, p.path);
    }
  }
  assert.equal(n, 678);
});
