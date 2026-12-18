// Market defaults of the localized pages: every home place is an entry of the
// place index, and localized pages open on the reader's own city or airport.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { placeIndex, searchPlaces } from '../lib/tools-engine/places.js';
import { HOME_PLACES, AWAY_AIRPORT } from '../lib/tools-engine/i18n/home-places.js';
import { localizeTool, LOCALIZED_PAGES } from '../lib/tools-engine/i18n/index.js';
import { ENGINE_TOOLS } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';

const places = placeIndex(JSON.parse(readFileSync(new URL('../public/toolkit/data/places.json', import.meta.url), 'utf8')));
const bySlug = Object.fromEntries(ENGINE_TOOLS.map((t) => [t.slug, t]));
const inIndex = (p) => searchPlaces(places, p.iata || p.name, { limit: 8 }).find((x) => x.kind === p.kind && (p.iata ? x.iata === p.iata : x.id === p.id));

test('every home and away place matches the place index exactly', () => {
  const all = [...Object.values(HOME_PLACES).flatMap((h) => [h.city, h.airport]), ...Object.values(AWAY_AIRPORT)];
  for (const p of all) {
    const r = inIndex(p);
    assert.ok(r, `${p.iata || p.name} not in the index`);
    for (const k of Object.keys(p)) assert.equal(r[k], p[k], `${p.iata || p.name}.${k}`);
  }
});

test('every place default of an English tool matches the place index', () => {
  for (const t of ENGINE_TOOLS) for (const f of t.inputs || []) {
    if (f.type !== 'place' || !f.default) continue;
    const p = f.default;
    const r = searchPlaces(places, p.iata || p.name, { limit: 8 }).find((x) => x.kind === p.kind && (p.iata ? x.iata === p.iata : x.name === p.name && x.country === p.country));
    assert.ok(r && r.lat === p.lat && r.lon === p.lon && r.name === p.name, `${t.slug}.${f.name}`);
  }
});

test('localized pages open on the reader\'s home place and still compute', () => {
  const expect = {
    'pl:sunrise-sunset-calculator': ['place', 'Warsaw'],
    'pl:nearest-airport-finder': ['place', 'Warsaw'],
    'de:nearest-airport-finder': ['place', 'Berlin'],
    'es:nearest-airport-finder': ['place', 'Madrid'],
    'pt:nearest-airport-finder': ['place', 'São Paulo'],
    'ja:nearest-airport-finder': ['place', 'Tokyo'],
    'id:nearest-airport-finder': ['place', 'Jakarta'],
    'de:flight-distance-calculator': ['origin', 'Frankfurt Main Airport'],
    'pl:flight-distance-calculator': ['origin', 'Warsaw Chopin Airport'],
  };
  for (const [key, [name, value]] of Object.entries(expect)) {
    const [lang, slug] = key.split(':');
    assert.ok(LOCALIZED_PAGES.some((p) => p.lang === lang && p.enSlug === slug), key);
    const t = localizeTool(bySlug[slug], lang);
    assert.equal(t.inputs.find((f) => f.name === name).default.name, value, key);
    const raw = resolveDefaults(t, { today: '2026-12-17', localZone: 'Europe/Berlin' });
    const r = runTool(t, raw, { places });
    assert.ok(r.ok, `${key}: ${r.errorCode}`);
  }
});

test('the German grade average opens on German grades (1,0 best)', () => {
  const t = localizeTool(bySlug['gpa-calculator'], 'de');
  const r = runTool(t, resolveDefaults(t, { today: '2026-12-17' }), {});
  assert.ok(r.ok);
  assert.ok(r.values.average >= 1 && r.values.average <= 2.5, String(r.values.average));
});

test('Japanese and Korean time zone pages do not open on a zero difference', () => {
  for (const lang of ['ja', 'ko']) {
    const t = localizeTool(bySlug['time-zone-converter'], lang);
    assert.equal(t.inputs.find((f) => f.name === 'to').default, 'America/New_York', lang);
  }
});

test('the Brazilian fuel range opens in km/L and matches its own answer text', () => {
  const t = localizeTool(bySlug['fuel-range-calculator'], 'pt');
  const r = runTool(t, resolveDefaults(t, { today: '2026-12-17' }), {});
  assert.ok(r.ok);
  assert.equal(Math.round(r.values.km), 420);
  assert.match(t.answer, /420 km/);
});

test('the Brazilian salary page opens on the 44 hour week its answer describes', () => {
  const t = localizeTool(bySlug['salary-converter'], 'pt');
  assert.equal(t.inputs.find((f) => f.name === 'hoursPerWeek').default, 44);
  assert.match(t.answer, /44 horas/);
});

test('the Polish salary page opens on the example of its answer (40 zł an hour, 83 200 zł a year)', () => {
  const t = localizeTool(bySlug['salary-converter'], 'pl');
  const r = runTool(t, resolveDefaults(t, { today: '2026-12-17' }), {});
  assert.ok(r.ok);
  assert.equal(Math.round(r.values.annual), 83200);
});

test('leave accrual in Polish (26 days) and Portuguese (30 days, CLT) match their worked examples', () => {
  const pl = localizeTool(bySlug['leave-accrual-calculator'], 'pl');
  const pt = localizeTool(bySlug['leave-accrual-calculator'], 'pt');
  const run = (t, months) => runTool(t, { ...resolveDefaults(t, { today: '2026-12-17' }), monthsWorked: months, taken: 0, carried: 0 }, {});
  assert.equal(run(pl, 6).values.accrued, 13);
  assert.match(pl.answer, /13 dni/);
  assert.equal(run(pt, 6).values.accrued, 15);
  assert.equal(run(pt, 1).values.perMonth, 2.5);
  assert.match(pt.answer, /15 dias/);
});
