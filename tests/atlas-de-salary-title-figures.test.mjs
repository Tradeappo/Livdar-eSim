// German salary page titles carry the earnings year and the net and gross
// monthly pay ("Durchschnittsgehalt Tschechien 2025: 1.742 € netto,
// 2.231 € brutto"). The figures are not typed anywhere: they are the values of
// the salary store, formatted exactly as the description and the first
// paragraph of the same page format them. The title no longer names the
// minimum wage (#96 made that clause conditional; the figures replace it).
//
// Only the German title changes. The pages are served from the stored models
// in data/atlas/cohorts/cohort-002-pages.json, so the stored titles are checked
// against the generator, and the rest of the cohort file is pinned so the
// materialisation carries nothing else.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { build } from '../lib/atlas/atlas-model.js';
import { PACKS } from '../lib/atlas/content/lang/index.js';
import { forCountry } from '../lib/atlas/salary.js';

const ROOT = new URL('../', import.meta.url);
const read = (rel) => JSON.parse(readFileSync(new URL(rel, ROOT), 'utf8'));
const de = (v) => new Intl.NumberFormat('de', { maximumFractionDigits: 0 }).format(v);

const cohort = read('data/atlas/cohorts/cohort-002.json');
const stored = read('data/atlas/cohorts/cohort-002-pages.json').pages;
const byPath = new Map(stored.map((p) => [p.path, p]));
const salaryDe = cohort.pages.filter((p) => p.family === 'work.country-salaries' && p.language === 'de');

// The published German salary pages whose stored title changes here.
const CHANGED = ['/de/gehaelter/daenemark/', '/de/gehaelter/deutschland/', '/de/gehaelter/polen/',
  '/de/gehaelter/spanien/', '/de/gehaelter/tschechien/'];

test('German salary titles state the year, net and gross pay from the salary store', () => {
  assert.deepEqual(salaryDe.map((p) => p.path).sort(), CHANGED);
  for (const page of salaryDe) {
    const m = build({ ...page, cohort: page.cohort || '002' }, { now: new Date() });
    assert.ok(!m.refused, page.path + ' refused: ' + m.refused);
    const d = forCountry(page.entity);
    const net = de(d.measures.netMonthly.value);
    const gross = de(d.measures.grossMonthly.value);
    assert.equal(m.title, m.h1 + ' ' + d.asOf + ': ' + net + ' € netto, ' + gross + ' € brutto', page.path);
    // The same figures and year the page already shows in its snippet and its answer.
    assert.ok(m.description.includes(' ' + net + ' Euro im Monat für ' + d.asOf), page.path + ' description');
    assert.ok(m.paragraphs[0].includes(gross + ' Euro im Monat brutto und ' + net + ' Euro netto, gemessen für ' + d.asOf), page.path + ' answer');
    assert.doesNotMatch(m.title, /Mindestlohn/, page.path);
    assert.ok(m.title.length <= 70, page.path + ' title is ' + m.title.length + ' characters');
    // H1 keeps the measured keyword.
    assert.equal(m.h1, 'Durchschnittsgehalt ' + m.entityName, page.path + ' h1');
  }
});

test('German salary title without figures, or with a year in the heading, keeps the descriptive form', () => {
  const t = PACKS.de.salaryPage.title;
  assert.equal(t('X', { year: 2025, minimum: true }), 'X: brutto, netto und Mindestlohn');
  assert.equal(t('X', { year: 2025 }), 'X: brutto und netto');
  assert.equal(t('X'), 'X: brutto und netto');
  assert.equal(t('X 2024', { year: 2025, net: '1', gross: '2' }), 'X 2024: brutto und netto');
  assert.equal(t('X', { year: 2025, net: '1.000' }), 'X 2025: 1.000 € netto');
});

test('cohort 002: stored German salary titles match the generator', () => {
  for (const page of salaryDe) {
    const m = build({ ...page, cohort: page.cohort || '002' }, { now: new Date() });
    const s = byPath.get(page.path);
    assert.ok(s, page.path + ' missing from the stored models');
    assert.equal(s.title, m.title, page.path + ' title');
    assert.equal(s.h1, m.h1, page.path + ' h1');
    assert.equal(s.description, m.description, page.path + ' description');
  }
});

// sha256 over every stored page of cohort 002 in order, with only the title of
// the five pages above blanked. Identical before and after this change, so
// nothing but those five titles moved (other languages included).
// Re-pinned for the travel budget tool snippets (en, fr, ja, es, pt): only their
// title and description changed (tests/atlas-tool-truthful-snippets.test.mjs pins the rest).
// Re-pinned for the answer-first no-minimum-wage copy of /es/salarios/italia/: only its
// title, description, h1, paragraphs, faq, sources, sections and breadcrumbs changed,
// plus the text of links and calls to action pointing at it
// (tests/atlas-es-salary-no-minimum.test.mjs pins the rest).
// Re-pinned for the Eurostat prc_ppp_ind_1 (2025) price level refresh, the HICP period fix in the
// inflation sentence and the accurate A01 label: only generator fields of the 300 pages listed by
// tests/atlas-col-pli-2025.test.mjs changed (that test checks stored == generator for them).
// Re-pinned for the COICOP 2018 category labels (A0108 information and communication,
// A0109 recreation, sport and culture, A0111 restaurants and accommodation): only the basket
// table and the basket spread sentence of the country cost of living pages changed
// (tests/atlas-col-coicop2018.test.mjs and tests/atlas-col-pli-2025.test.mjs check stored == generator).
// Re-pinned for the pages of tests/atlas-eurostat-reuse.test.mjs, which pins every other page.
// Re-pinned for the pages of tests/atlas-bulgaria-price-level.test.mjs; tests/atlas-eurostat-reuse.test.mjs pins every other page.
// Re-pinned for the public holiday pages of 2027 and the text of the links to them.
// Re-pinned for the worldwide price level rule (2026-12-31).
// Re-pinned for the French spelling fixes (2026-12-31).
// Re-pinned for the districts inside each city (2026-12-31).
// Re-pinned for the Eurostat price levels revised on 2026-12-17.
// 31 December 2026: pages about one country or city link to each other, no eSIM call to action
// 31 December 2026: titles and first sentences with figure, year and source; best time on every city
// 31 December 2026: best-time pages on the longer rain scale, one Swiss holiday name.
const FROZEN = 'b44eac3f8b78c25b3ee4a0ac60e352b7721fcb4b3853a376c0dc1784d6a6ff4b';

test('cohort 002: nothing but the German salary titles changed in the stored models', () => {
  const changed = new Set(CHANGED);
  const h = createHash('sha256');
  for (const p of stored) {
    h.update(JSON.stringify(changed.has(p.path) ? { ...p, title: null } : p));
    h.update('\n');
  }
  assert.equal(stored.length, 250);
  assert.equal(h.digest('hex'), FROZEN);
});
