// Three Atlas tool snippets promised more than the pages do.
//
// - The city comparison (/en/tools/compare-cities/, /de/rechner/staedte-vergleich/)
//   asks for two cities, but the only price data in the store is national and
//   the page has no inputs: it shows a table of national price levels and one
//   worked country example. Its title and description now say that, instead of
//   city prices. The generic description printed "Eurostat + World Bank +
//   Eurostat"; everything the page shows is the Eurostat index, so the snippet
//   names Eurostat and its year only (the World Bank series carries other years).
// - The German travel budget tool (/de/rechner/reisekosten-rechner/) compares
//   what an amount buys in another country on national price levels. It is not a
//   business-travel expense calculator, so the title says holiday budget estimate
//   and the description says it is not a business-travel expense statement. The
//   widget runs on the Eurostat index alone, so the snippet names Eurostat only.
//
// Only title and description change. H1, body, facts, sources and every other
// tool page (including /en/tools/travel-budget-calculator/) stay as generated.
// The pages are served from the stored models in
// data/atlas/cohorts/cohort-001-pages.json, so the stored snippets are checked
// against the generator and the rest of the cohort file is pinned.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { build } from '../lib/atlas/atlas-model.js';
import { store as colStore } from '../lib/atlas/cost-of-living.js';

const ROOT = new URL('../', import.meta.url);
const read = (rel) => JSON.parse(readFileSync(new URL(rel, ROOT), 'utf8'));

const cohort = read('data/atlas/cohorts/cohort-001.json');
const stored = read('data/atlas/cohorts/cohort-001-pages.json').pages;
const byPath = new Map(stored.map((p) => [p.path, p]));
const model = (path) => {
  const page = cohort.pages.find((p) => p.path === path);
  assert.ok(page, path + ' is not in cohort 001');
  const m = build({ ...page, cohort: page.cohort || '001' }, { now: new Date() });
  assert.ok(!m.refused, path + ' refused: ' + m.refused);
  return m;
};

// The year in a snippet is the year of the Eurostat price level index the page
// shows (preview table, worked example and widget), not of the World Bank series.
const assertEurostatYear = (m) => {
  const a01 = colStore().countries.CH.measures.A01;
  assert.equal(a01.source, 'Eurostat');
  assert.equal(a01.unit, 'index-eu27-100');
  assert.equal(m.table.rows[0].cells[2], String(a01.observedAt), m.path + ' table year');
  assert.ok(m.description.includes(String(a01.observedAt)), m.path + ' year');
  if (m.tool.interactive) assert.equal(m.tool.unit, 'index-eu27-100', m.path + ' widget scale');
};

const CHANGED = ['/de/rechner/reisekosten-rechner/', '/de/rechner/staedte-vergleich/', '/en/tools/compare-cities/'];

test('city comparison snippets describe the page: national price levels, not city prices', () => {
  const en = model('/en/tools/compare-cities/');
  assert.equal(en.title, 'Compare cities: national price levels, not city prices');
  assert.equal(en.description, 'Livdar holds no city price data. This page shows national price levels (Eurostat, 2024) and a worked country comparison instead of city prices.');
  const de = model('/de/rechner/staedte-vergleich/');
  assert.equal(de.title, 'Städtevergleich: nationale Preisniveaus, keine Stadtpreise');
  assert.equal(de.description, 'Livdar hat keine Preisdaten für Städte. Diese Seite zeigt stattdessen nationale Preisniveaus (Eurostat, 2024) und einen Ländervergleich als Rechenbeispiel.');
  for (const m of [en, de]) {
    // The page has no inputs, so the snippet must not say it compares two cities.
    assert.equal(m.tool.interactive, false, m.path);
    assert.doesNotMatch(m.description, /compares the countries|Verglichen werden|World Bank| \+ /, m.path);
    assertEurostatYear(m);
  }
});

test('German travel budget snippet is a holiday estimate, not business-travel expenses', () => {
  const m = model('/de/rechner/reisekosten-rechner/');
  assert.equal(m.title, 'Urlaubsbudget-Rechner: Was Ihr Reisegeld im Zielland kauft (Schätzung)');
  assert.equal(m.description, 'Für den Urlaub, keine Dienstreise-Abrechnung: was ein Betrag in einem anderen Land kauft, geschätzt aus den Eurostat-Preisniveaus 2024.');
  assert.doesNotMatch(m.description, /World Bank/);
  assertEurostatYear(m);
  assert.doesNotMatch(m.title + ' ' + m.description, /Pauschale|Verpflegung|Kilometer|steuerfrei|Spesen/i);
  // What the snippet describes is what the page renders: a two-country ratio
  // of price levels for an amount (components/atlas/AtlasTool.jsx, Ratio).
  assert.equal(m.tool.mode, 'ratio');
  assert.equal(m.tool.interactive, true);
});

test('snippets fit a search result and the H1 and body are untouched', () => {
  for (const path of CHANGED) {
    const m = model(path);
    assert.ok(m.title.length <= 70, path + ' title is ' + m.title.length + ' characters');
    assert.ok(m.description.length >= 70 && m.description.length <= 160, path + ' description is ' + m.description.length + ' characters');
    const s = byPath.get(path);
    assert.equal(s.title, m.title, path + ' stored title');
    assert.equal(s.description, m.description, path + ' stored description');
    assert.equal(s.h1, m.h1, path + ' h1');
    assert.deepEqual(s.paragraphs, m.paragraphs, path + ' paragraphs');
    assert.deepEqual(s.facts, m.facts, path + ' facts');
  }
  // The English travel budget page keeps its generic snippet.
  const tb = model('/en/tools/travel-budget-calculator/');
  assert.equal(tb.title, 'Travel budget calculator: built on measured data');
  assert.equal(byPath.get('/en/tools/travel-budget-calculator/').title, tb.title);
});

test('cohort 001: only the title and description of the three tool pages changed', () => {
  const h = createHash('sha256');
  for (const p of stored) {
    h.update(JSON.stringify(CHANGED.includes(p.path) ? { ...p, title: null, description: null } : p));
    h.update('\n');
  }
  assert.equal(stored.length, 250);
  // Same digest on the base (0e705b7) and on this change.
  // Re-pinned when four cost of living snippets became answer-led: only `title`
  // of /pl/koszty-zycia/{czechy,malta,grecja}/ and `title` and `description` of
  // /pt/custo-de-vida/portugal/ changed (tests/atlas-col-answer-titles.test.mjs
  // pins the rest).
  assert.equal(h.digest('hex'), '9ad46b4521a40a325a7bd3ab735a96d2c667650a5a53398f84990a98f511603b');
});
