// Three Atlas tool snippets promised more than the pages do.
//
// - The city comparison (/en/tools/compare-cities/, /de/rechner/staedte-vergleich/)
//   asks for two cities, but the only price data in the store is national. Its
//   title and description now say it compares the countries the cities are in,
//   not city prices, and they name each institution once (the generic
//   description printed "Eurostat + World Bank + Eurostat").
// - The German travel budget tool (/de/rechner/reisekosten-rechner/) compares
//   what an amount buys in another country on national price levels. It is not a
//   business-travel expense calculator, so the title says holiday budget estimate
//   and the description says it is not a business-travel expense statement.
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

const CHANGED = ['/de/rechner/reisekosten-rechner/', '/de/rechner/staedte-vergleich/', '/en/tools/compare-cities/'];

test('city comparison snippets say national price levels, not city prices', () => {
  const en = model('/en/tools/compare-cities/');
  assert.equal(en.title, 'Compare cities: national price levels, not city prices');
  assert.equal(en.description, 'Livdar holds no city price data, so this compares the countries the two cities are in: Eurostat and World Bank price levels for 2024, as national figures.');
  const de = model('/de/rechner/staedte-vergleich/');
  assert.equal(de.title, 'Städte vergleich: nationale Preisniveaus, keine Stadtpreise');
  assert.equal(de.description, 'Livdar hat keine Preisdaten für Städte. Verglichen werden die Länder der beiden Städte: Preisniveaus 2024 von Eurostat und World Bank, als nationale Werte.');
  for (const m of [en, de]) {
    // Each institution once; the generic description repeated Eurostat.
    assert.equal(m.description.split('Eurostat').length - 1, 1, m.path);
    assert.ok(!m.description.includes(' + '), m.path);
    // The year is the store's, the same one the page's table and refresh line show.
    assert.ok(m.description.includes(String(m.table.rows[0].cells[2])), m.path + ' year');
    // The city comparison has no country picker, and the spec still says why.
    assert.equal(m.tool.interactive, false, m.path);
  }
});

test('German travel budget snippet is a holiday estimate, not business-travel expenses', () => {
  const m = model('/de/rechner/reisekosten-rechner/');
  assert.equal(m.title, 'Urlaubsbudget-Rechner: Was Ihr Reisegeld im Zielland kauft (Schätzung)');
  assert.equal(m.description, 'Für den Urlaub, keine Dienstreise-Abrechnung: was ein Betrag in einem anderen Land kauft, geschätzt aus den Preisniveaus 2024 von Eurostat und World Bank.');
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
  assert.equal(h.digest('hex'), 'df00e734fcbdaa56dd68b90f052d6576c77d3515982833274e6734e467925ce7');
});
