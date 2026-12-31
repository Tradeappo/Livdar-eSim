// Every place a city page or the district tool names is in that city, by the GeoNames
// administrative codes. Distance alone had put Bonn on the Köln page, Marne la Vallée on the
// Paris page and Kawasaki and Saitama on the Tokyo page.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isInside, MUNICIPALITY, OFFICIAL_DISTRICTS, build as buildSource } from '../scripts/atlas/ingest/neighbourhood-facts.mjs';
import { store, cityIds, forCity } from '../lib/atlas/neighbourhoods.js';
import { build } from '../lib/atlas/atlas-model.js';

const read = (rel) => JSON.parse(readFileSync(new URL('../' + rel, import.meta.url), 'utf8'));
const { codes } = read('data/atlas/sources/neighbourhoods/admin-codes.json');
const pages = ['001', '002', '003', '004'].flatMap((c) => read('data/atlas/cohorts/cohort-' + c + '-pages.json').pages);

test('every place of every city is inside the city', () => {
  assert.equal(cityIds().length, 39);
  for (const id of cityIds()) for (const n of forCity(id).byDistance) {
    if (n.kind === 'official district') continue;
    assert.ok(isInside(codes[n.id] ?? '', codes[id], MUNICIPALITY[id], { certain: n.kind === 'absorbed city' }) || codes[n.id] === undefined, forCity(id).cityName + ': ' + n.name + ' ' + codes[n.id]);
  }
  const all = Object.fromEntries(cityIds().map((id) => [forCity(id).cityName, new Set(forCity(id).byDistance.map((n) => n.name))]));
  for (const [city, names] of Object.entries({ 'Köln': ['Bonn'], Paris: ['Marne La Vallée', 'La Defense'], Tokyo: ['Kawasaki', 'Saitama', 'Kawaguchi', 'Matsudo'], 'New York City': ['Newark', 'Jersey City'], 'São Paulo': ['Guarulhos', 'Osasco'], 'Gdańsk': ['Gdynia'], Toronto: ['Markham'], London: ['Ewell'] })) {
    for (const n of names) assert.ok(!all[city].has(n), n + ' is on the ' + city + ' list');
  }
  assert.equal(all.Paris.size, 20);
  assert.deepEqual(Object.keys(OFFICIAL_DISTRICTS), ['2988507']);
  // The stored source is what the ingest builds.
  const again = JSON.parse(JSON.stringify({ ...buildSource(), builtOn: store().builtOn }));
  assert.deepEqual(again.store, store().store);
});

test('the rule itself', () => {
  assert.equal(isInside('07.053.05314.05314000', '07.053.05315.05315000', undefined), false);
  assert.equal(isInside('11', '11.75.751.75056', undefined, { certain: true }), false); // a town that does not say
  assert.equal(isInside('11', '11.75.751.75056', undefined), true); // a section of a town that does not say
  assert.equal(isInside('40.1856942', '40', MUNICIPALITY[1850147]), false); // Mitaka is in the prefecture, not in the wards
});

test('the stored pages list what the source has, and their sentences hold together', () => {
  const own = pages.filter((p) => p.family === 'neighbourhoods.city-where-to-stay');
  assert.equal(own.length, 40);
  for (const p of own) {
    const d = forCity(p.entity);
    const m = build({ family: p.family, entity: p.entity, language: p.locale, market: p.market, keyword: p.keyword });
    assert.deepEqual([p.title, p.description, p.facts, p.paragraphs, p.faq, p.table], [m.title, m.description, m.facts, m.paragraphs, m.faq, m.table], p.path);
    assert.equal(p.table.rows.length, d.count, p.path);
    assert.ok(p.description.length <= 175, p.path + ' ' + p.description.length);
    // "between 22 and 22 km" is one distance.
    for (const s of p.paragraphs) assert.doesNotMatch(s, /\b(\d+)(?: km)? (?:and|und|et|y|e|en|a) \1 km|(\d+)キロから\2キロ/, p.path);
    // The answer about the centre gives the distance.
    const km = new Intl.NumberFormat(p.locale, { maximumFractionDigits: 1 }).format(d.nearest.distanceKm);
    assert.ok(p.faq[0].a.includes(km), p.path);
  }
});
