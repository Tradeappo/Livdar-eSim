// Place search (nearest airport, flight distance, sunrise and sunset): a query
// that finds nothing left the old result on screen with no message; "Tromso"
// did not find Tromsø; "Springfield" showed two identical "Springfield US" rows.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { placeIndex, searchPlaces, placeLabel, placeQuery, fold } from '../lib/tools-engine/places.js';
import { compactPlaces } from '../lib/tools-engine/places-build.js';
import { MESSAGES } from '../lib/tools-engine/format.js';
import { messageFor } from '../lib/tools-engine/i18n/index.js';

const places = placeIndex(JSON.parse(readFileSync(new URL('../public/toolkit/data/places.json', import.meta.url), 'utf8')));

test('place search: a letter without an accent finds the letter with one, both ways', () => {
  assert.equal(fold('Tromsø'), 'tromso');
  assert.equal(fold('Łódź'), 'lodz');
  assert.equal(fold('Straße'), 'strasse');
  assert.equal(fold('Ærøskøbing'), 'aeroskobing');
  for (const [q, iata] of [['Tromso', 'TOS'], ['tromsø', 'TOS'], ['Lodz', 'LCJ'], ['Goteborg', 'GOT'], ['Reykjavik', 'RKV']]) {
    assert.ok(searchPlaces(places, q, { limit: 8 }).some((x) => x.iata === iata), `${q} finds ${iata}`);
  }
  assert.ok(searchPlaces(places, 'Malaga').some((x) => x.kind === 'city' && x.name === 'Málaga'));
  assert.ok(searchPlaces(places, 'Málaga').some((x) => x.kind === 'city' && x.name === 'Málaga'));
});

test('place search: a name that repeats in a country names its region', () => {
  const spring = searchPlaces(places, 'Springfield', { kinds: ['city'] });
  assert.deepEqual(spring.map(placeLabel).sort(), ['Springfield, Massachusetts (US)', 'Springfield, Missouri (US)']);
  const kc = searchPlaces(places, 'Kansas City', { kinds: ['city'] }).map(placeLabel).sort();
  assert.deepEqual(kc, ['Kansas City, Kansas (US)', 'Kansas City, Missouri (US)']);
  // Every label shown in a list is different when the data has the region.
  for (const q of ['Springfield', 'Aurora', 'Arlington', 'Glendale', 'Columbus', 'Kansas City']) {
    const labels = searchPlaces(places, q, { kinds: ['city'], limit: 20 }).map(placeLabel);
    assert.equal(new Set(labels).size, labels.length, q);
  }
  // A name that does not repeat keeps its short label.
  assert.equal(placeLabel(searchPlaces(places, 'Denver', { kinds: ['city'] })[0]), 'Denver (US)');
  // The build only adds the region code to names that repeat in one country.
  const c = (id, name, country, admin1) => ({ id, name, country, admin1, lat: 1, lon: 1, tz: 'UTC', population: 200000 });
  const file = compactPlaces([], [c(1, 'Twin', 'US', 'MO'), c(2, 'Twin', 'US', 'MA'), c(3, 'Twin', 'CA', '08'), c(4, 'Solo', 'US', 'TX')]);
  assert.deepEqual(file.cities.map((r) => r.length), [7, 7, 6, 6]);
});

test('place search: text that finds nothing says so and lets the old place go', () => {
  const bcn = searchPlaces(places, 'BCN')[0];
  assert.deepEqual(placeQuery(places, 'Barcleona', bcn), { noMatch: true, release: true });
  assert.deepEqual(placeQuery(places, 'Lodnon', null), { noMatch: true, release: false });
  // The chosen place's own label, a query still finding places, one letter and the reader's location are fine.
  assert.deepEqual(placeQuery(places, placeLabel(bcn), bcn), { noMatch: false, release: false });
  assert.deepEqual(placeQuery(places, 'Barcel', bcn), { noMatch: false, release: false });
  assert.deepEqual(placeQuery(places, 'B', bcn), { noMatch: false, release: false });
  assert.deepEqual(placeQuery(places, 'Your location', { kind: 'point', lat: 1, lon: 1 }, { keep: 'Your location' }), { noMatch: false, release: false });
  // An emptied field lets the place go too: the field then asks for a place.
  assert.deepEqual(placeQuery(places, '', bcn), { noMatch: false, release: true });
  // Only the kinds the field takes count: a city name in an airports-only field finds nothing.
  assert.equal(placeQuery(places, 'Tokyo', null, { kinds: ['airport'] }).noMatch, false);
  assert.equal(placeQuery(places, 'Xyzzyq', null, { kinds: ['airport'] }).noMatch, true);
  // Before the place file has loaded nothing is decided.
  assert.deepEqual(placeQuery(null, 'Barcleona', bcn), { noMatch: false, release: false });
});

test('place search: the message is clear in every language, and the field uses it', () => {
  assert.match(MESSAGES.no_place_found, /^No place found\./);
  for (const lang of ['de', 'es', 'pl', 'pt', 'ja', 'id', 'ko', 'fr', 'it']) {
    const m = messageFor(lang, 'no_place_found', null);
    assert.ok(m && m !== MESSAGES.no_place_found, lang);
  }
  const src = readFileSync(new URL('../components/toolkit/engine/EngineTool.jsx', import.meta.url), 'utf8');
  assert.match(src, /noMatch \? t\.msg\('no_place_found'\)/);
  assert.match(src, /\.release\) onChange\(null\)/);
  assert.match(src, /release\(e\.target\.value\)/);
});
