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
const FROZEN = '9d8a893b347262af35e7930070d61534346a40027c95a82b0c99e3eac981c941';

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
    assert.match(s.title, /^Salario medio en .+ en euros \(\d{4}\): bruto y neto$/, page.path);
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
