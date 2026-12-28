// Spanish airport names on the Spanish page of the nearest airport finder:
// the Wikidata Spanish label (rdfs:label@es, CC0) of each airport, matched by
// IATA code (P238) and ICAO code (P239), in public/toolkit/data/airport-names-es.json
// (scripts/tools-engine/airport-names.mjs), applied by lib/tools-engine/airport-names.js.
// The labels below were read by hand on 2026-12-28 from the Wikidata Query
// Service: Q166276 (MAD, LEMD) "aeropuerto Adolfo Suárez Madrid-Barajas",
// Q8691 (LHR, EGLL) "Aeropuerto de Londres-Heathrow", Q8685 (JFK, KJFK)
// "Aeropuerto Internacional John F. Kennedy", Q131402 (MUC, EDDM) "Aeropuerto
// Internacional de Múnich-Franz Josef Strauss", Q56973 (BCN, LEBL) "Aeropuerto
// Josep Tarradellas Barcelona-El Prat", Q1142410 (GRO, LEGE) "Aeropuerto de
// Gerona". The English page and every other language keep the names as
// OurAirports writes them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { placeIndex } from '../lib/tools-engine/places.js';
import { withAirportNames } from '../lib/tools-engine/airport-names.js';
import { engineToolBySlug, PAGE_TOOLS } from '../lib/tools-engine/tools.js';
import { exampleResults } from '../lib/tools-engine/examples.js';
import { localizeTool } from '../lib/tools-engine/i18n/client.js';
import { spanishName, pickItem, render } from '../scripts/tools-engine/airport-names.mjs';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const FILE = JSON.parse(read('public/toolkit/data/airport-names-es.json'));
const EN_INDEX = placeIndex(JSON.parse(read('public/toolkit/data/places.json')));
const ES_INDEX = withAirportNames(EN_INDEX, FILE.names);
const EN = engineToolBySlug('nearest-airport-finder');

test('airport names (es): the file names its source, licence and date, and every name is a Spanish airport name', () => {
  assert.match(FILE.source, /Wikidata.*\(P238\).*\(P239\)/);
  assert.equal(FILE.licence, 'CC0 1.0 Universal (Wikidata structured data)');
  assert.equal(FILE.retrieved, '2026-12-28');
  const entries = Object.entries(FILE.names);
  assert.equal(entries.length, FILE.counts.kept);
  assert.ok(entries.length > 1500 && entries.length <= FILE.counts.withEs && FILE.counts.withEs <= FILE.counts.matched && FILE.counts.matched <= FILE.counts.airports);
  for (const [iata, [src, es]] of entries) {
    assert.equal(EN_INDEX.get(iata)?.name, src, `${iata}: the source name it was made from`);
    assert.match(es, /^(Aeropuerto|Aeródromo|Aerodromo|Aeroparque|Base Aérea|Base Aerea|Base de la Fuerza Aérea|Base de la Fuerza Aerea)\b/i, iata);
    assert.notEqual(es, src, iata);
  }
  // The page fetches the file next to the place index; no script chunk carries it.
  assert.ok(read('public/toolkit/data/airport-names-es.json').length < 200000);
});

test('airport names (es): Madrid, London Heathrow, New York JFK and Munich read as Wikidata writes them in Spanish', () => {
  const want = {
    MAD: ['Adolfo Suárez Madrid-Barajas Airport', 'Aeropuerto Adolfo Suárez Madrid-Barajas'],
    LHR: ['London Heathrow Airport', 'Aeropuerto de Londres-Heathrow'],
    JFK: ['John F. Kennedy International Airport', 'Aeropuerto Internacional John F. Kennedy'],
    MUC: ['Munich Airport', 'Aeropuerto Internacional de Múnich-Franz Josef Strauss'],
    BCN: ['Josep Tarradellas Barcelona-El Prat Airport', 'Aeropuerto Josep Tarradellas Barcelona-El Prat'],
  };
  for (const [iata, [src, es]] of Object.entries(want)) {
    assert.deepEqual(FILE.names[iata], [src, es], iata);
    assert.equal(ES_INDEX.get(iata).name, es, iata);
    assert.equal(EN_INDEX.get(iata).name, src, iata);
  }
  // Gerona shares no word with Girona-Costa Brava Airport or its town (Girona): the source name stays.
  assert.equal(FILE.names.GRO, undefined);
  assert.equal(ES_INDEX.get('GRO').name, 'Girona-Costa Brava Airport');
});

test('airport names (es): only a Spanish airport name that differs from the source and shares a word with it is taken', () => {
  // Wikidata writes "aeropuerto Adolfo Suárez Madrid-Barajas" in lower case: the table shows a capital.
  assert.equal(spanishName('Adolfo Suárez Madrid-Barajas Airport', 'aeropuerto Adolfo Suárez Madrid-Barajas', ['MAD', 'LEMD'], 'Madrid'), 'Aeropuerto Adolfo Suárez Madrid-Barajas');
  // An exonym close to the English: Sevilla and Seville.
  assert.equal(spanishName('Seville Airport', 'Aeropuerto de Sevilla', ['SVQ', 'LEZL'], 'Sevilla'), 'Aeropuerto de Sevilla');
  // An en dash of a label is written as a hyphen (house style).
  assert.equal(spanishName('London Gatwick Airport', `Aeropuerto de Londres${String.fromCodePoint(0x2013)}Gatwick`, ['LGW'], 'London'), 'Aeropuerto de Londres-Gatwick');
  // Left out: a bare town, an English or Catalan copy, a label with the code, an older name
  // that shares no word (McCarran for Harry Reid), the same name in other case, no label.
  assert.equal(spanishName('Asheville Regional Airport', 'Asheville', ['AVL'], 'Asheville'), null);
  assert.equal(spanishName('Anaa Airport', 'Anaa Airport', ['AAA'], 'Anaa'), null);
  assert.equal(spanishName('Molokai Airport', 'Aeroport de Molokai', ['MKK'], 'Kaunakakai'), null);
  assert.equal(spanishName('Sarajevo International Airport', 'Aeropuerto Internacional de Sarajevo (SJJ)', ['SJJ', 'LQSA'], 'Sarajevo'), null);
  assert.equal(spanishName('Harry Reid International Airport', 'Aeropuerto Internacional McCarran', ['LAS', 'KLAS'], 'Las Vegas'), null);
  assert.equal(spanishName('Aeropuerto de Reus', 'aeropuerto de Reus', ['REU'], 'Reus'), null);
  assert.equal(spanishName('Reus Airport', null, ['REU'], 'Reus'), null);
});

test('airport names (es): an item is taken only when its codes match the airport', () => {
  const item = (id, icao = []) => ({ item: id, icao: new Set(icao), es: id });
  const a = { iata: 'XXX', icao: 'ABCD' };
  assert.equal(pickItem(a, { XXX: [item('Q1', ['ABCD'])] }, {}).item, 'Q1');
  assert.equal(pickItem(a, { XXX: [item('Q1', ['WXYZ']), item('Q2', ['ABCD'])] }, {}).item, 'Q2');
  assert.equal(pickItem(a, { XXX: [item('Q1')] }, {}).item, 'Q1');
  // Another airport's ICAO code, or two items and no ICAO match: no name.
  assert.equal(pickItem(a, { XXX: [item('Q1', ['WXYZ'])] }, {}), null);
  assert.equal(pickItem(a, { XXX: [item('Q1'), item('Q2')] }, {}), null);
  // No item by IATA code: the ICAO code alone, when one item has it.
  assert.equal(pickItem(a, {}, { ABCD: [item('Q3', ['ABCD'])] }).item, 'Q3');
  assert.equal(pickItem(a, {}, { ABCD: [item('Q3'), item('Q4')] }), null);
});

test('airport names (es): a name made from an older source name is not used, and the rest of the index is untouched', () => {
  const stale = withAirportNames(EN_INDEX, { LHR: ['Heathrow (old name)', 'Aeropuerto viejo'] });
  assert.equal(stale.get('LHR').name, 'London Heathrow Airport');
  assert.equal(withAirportNames(EN_INDEX, null), EN_INDEX);
  assert.equal(ES_INDEX.cities, EN_INDEX.cities);
  assert.equal(ES_INDEX.airports.length, EN_INDEX.airports.length);
  for (const [i, a] of ES_INDEX.airports.entries()) assert.deepEqual({ ...a, name: null }, { ...EN_INDEX.airports[i], name: null });
  // The English index is not changed by building the Spanish one.
  assert.equal(EN_INDEX.get('MAD').name, 'Adolfo Suárez Madrid-Barajas Airport');
});

test('airport names (es): the Spanish page shows them, the English and other pages do not', () => {
  assert.deepEqual(EN.placeNames, ['es']);
  assert.deepEqual(PAGE_TOOLS.filter((t) => t.placeNames).map((t) => t.slug), ['nearest-airport-finder']);
  // Worked example of the Spanish page (Barcelona): the three nearest, as the page shows them.
  const es = exampleResults(localizeTool(EN, 'es'), ES_INDEX).find((e) => e.id === 'barcelona');
  assert.match(es.resultText, /^BCN Aeropuerto Josep Tarradellas Barcelona-El Prat ES 12,2 km; GRO Girona-Costa Brava Airport ES 76,1 km; REU Aeropuerto de Reus ES 87,0 km/);
  const en = exampleResults(EN, EN_INDEX).find((e) => e.id === 'barcelona');
  assert.match(en.resultText, /^BCN Josep Tarradellas Barcelona-El Prat Airport ES 12\.2 km/);
  // The page reads the file only for a language the tool lists, on the server and in the browser.
  const page = read('components/toolkit/engine/EngineToolPage.jsx');
  assert.match(page, /places\(local && tool\.placeNames\?\.includes\(lang\) \? lang : null\)/);
  assert.match(page, /airport-names-\$\{namesLang\}\.json/);
  const client = read('components/toolkit/engine/EngineTool.jsx');
  assert.match(client, /loadPlaces\(lang && tool\.placeNames\?\.includes\(lang\) \? lang : null\)/);
  assert.match(client, /data\/airport-names-\$\{namesLang\}\.json/);
  for (const lang of EN.placeNames) assert.ok(read(`public/toolkit/data/airport-names-${lang}.json`).length > 0, lang);
});

test('airport names (es): the refresh script writes the file in the repository, entry for entry', () => {
  assert.equal(render(FILE.names, FILE.retrieved, FILE.counts), read('public/toolkit/data/airport-names-es.json'));
});
