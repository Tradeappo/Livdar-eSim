// The Spanish salary pages in cohort 002 are served from the stored page models
// in data/atlas/cohorts/cohort-002-pages.json, not rebuilt at request time.
// These tests keep the stored title of those five pages equal to what the
// generator produces now (#93), within the length a search result shows, and
// pin everything else in the cohort file so that materialising the titles
// cannot also carry an unreviewed rebuild of other fields or pages.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { build } from '../lib/atlas/atlas-model.js';

const ROOT = new URL('../', import.meta.url);
const read = (rel) => JSON.parse(readFileSync(new URL(rel, ROOT), 'utf8'));
const isTarget = (path) => path.startsWith('/es/salarios/');
const PATHS = ['espana', 'alemania', 'francia', 'italia', 'polonia'].map((s) => '/es/salarios/' + s + '/');

// sha256 over every stored cohort 002 page in order, with only the title of
// the five Spanish salary pages blanked. Equal before and after the
// materialisation, so any other change to the file changes the hash.
// Re-pinned when salary descriptions stopped claiming a statutory minimum wage
// for countries without one in the data: only `description` of nine cohort 002
// salary pages changed, /es/salarios/italia/ among them
// (tests/atlas-salary-minimum-wage.test.mjs pins the rest).
// Re-pinned when salary titles stopped naming the minimum wage for countries
// without one in the data: only `title` of eight cohort 002 salary pages
// changed; /es/salarios/italia/ is not among them
// (tests/atlas-salary-title-minimum-wage.test.mjs pins the rest).
// Re-pinned for cohort 002 when the German salary titles started to carry the
// year and the net and gross pay: only `title` of the five /de/gehaelter/ pages
// changed (tests/atlas-de-salary-title-figures.test.mjs pins the rest).
// Re-pinned for the travel budget tool snippets (en, fr, ja, es, pt): only their
// title and description changed (tests/atlas-tool-truthful-snippets.test.mjs pins the rest).
// Re-pinned for the answer-first no-minimum-wage copy of /es/salarios/italia/:
// besides its title, only its description, h1, paragraphs, faq, sources,
// sections and breadcrumbs changed, plus the text of links and calls to action
// pointing at it (tests/atlas-es-salary-no-minimum.test.mjs
// pins the rest).
// Re-pinned for the answer-first no-minimum-wage copy of /es/salarios/italia/: only the
// label of the /es/coste-de-vida/italia/ call to action pointing at it changed
// (its new H1; tests/atlas-es-salary-no-minimum.test.mjs pins the rest).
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
const FROZEN = '6835ba66b43113bc98976f51afa43d37c8b6fee25b400d35b5f40d6754ab6fa6';

const cohort = read('data/atlas/cohorts/cohort-002.json');
const stored = read('data/atlas/cohorts/cohort-002-pages.json').pages;
const byPath = new Map(stored.map((p) => [p.path, p]));

test('cohort 002: stored Spanish salary titles match the generator', () => {
  const targets = cohort.pages.filter((p) => isTarget(p.path));
  assert.deepEqual(targets.map((p) => p.path).sort(), [...PATHS].sort());
  for (const page of targets) {
    const m = build({ ...page, cohort: page.cohort || '002' }, { now: new Date() });
    assert.ok(!m.refused, page.path + ' refused: ' + m.refused);
    const s = byPath.get(page.path);
    assert.ok(s, page.path + ' missing from the stored models');
    assert.equal(s.title, m.title, page.path + ' title');
    // A country without a statutory minimum wage (Italy here) answers that
    // first (tests/atlas-es-salary-no-minimum.test.mjs).
    assert.match(s.title, page.entity === 'IT'
      ? /^Salario medio en .+ \(\d{4}\) y sin salario mínimo legal$/
      : /^Salario medio en .+ en euros \(\d{4}\): bruto y neto$/, page.path);
    assert.ok(s.title.length <= 60, page.path + ' title is ' + s.title.length + ' characters');
    assert.equal(s.description, m.description, page.path + ' description');
    assert.equal(s.h1, m.h1, page.path + ' h1');
  }
});

test('cohort 002: nothing but the Spanish salary titles changed in the stored models', () => {
  const h = createHash('sha256');
  for (const p of stored) {
    h.update(JSON.stringify(isTarget(p.path) ? { ...p, title: null } : p));
    h.update('\n');
  }
  assert.equal(stored.length, 250);
  assert.equal(h.digest('hex'), FROZEN);
});
