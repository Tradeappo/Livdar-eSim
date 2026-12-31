// The English cost of living pages are served from the stored page models in
// data/atlas/cohorts/cohort-00N-pages.json, not rebuilt at request time. These
// tests keep the stored title and description of those pages equal to what the
// generator produces now (#67), within the lengths a search result shows, and
// pin everything else in the two cohort files so that a materialisation of the
// generator's titles cannot also carry an unreviewed rebuild of other fields.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { build } from '../lib/atlas/atlas-model.js';

const ROOT = new URL('../', import.meta.url);
const read = (rel) => JSON.parse(readFileSync(new URL(rel, ROOT), 'utf8'));
const COHORTS = ['001', '002'];
const isTarget = (path) => path.startsWith('/en/cost-of-living/');

// Expected number of English cost of living pages per cohort.
const EXPECTED = { '001': 20, '002': 10 };

// sha256 over every stored page in order, with title and description of the
// English cost of living pages blanked. Any change to another page, or to any
// other field of these pages, changes the hash. Regenerate deliberately when a
// reviewed rebuild of the cohort is intended.
// Re-pinned for the reviewed internal-link maintenance in
// data/atlas/r2-maintenance/release.json: only `links` entries (href/text) of
// the listed source pages changed (scripts/atlas/crawl-push-links.mjs --check).
// Re-pinned for cohort 002 when the five Spanish salary titles (#93) were
// materialised: only `title` of /es/salarios/{espana,alemania,francia,italia,
// polonia}/ changed (tests/atlas-es-salary-stored.test.mjs pins the rest).
// Re-pinned for cohorts 001 and 002 when salary descriptions stopped claiming
// a statutory minimum wage for countries without one in the data: only
// `description` of the 14 pages listed in
// tests/atlas-salary-minimum-wage.test.mjs changed (that test pins the rest).
// Re-pinned for cohorts 001 and 002 when salary titles stopped naming the
// minimum wage for countries without one in the data: only `title` of the 13
// pages listed in tests/atlas-salary-title-minimum-wage.test.mjs changed (that
// test pins the rest).
// Re-pinned for cohort 002 when the German salary titles started to carry the
// year and the net and gross pay: only `title` of the five /de/gehaelter/ pages
// changed (tests/atlas-de-salary-title-figures.test.mjs pins the rest).
// Re-pinned for cohort 001 when three tool snippets were corrected for
// truthfulness: only `title` and `description` of /en/tools/compare-cities/,
// /de/rechner/staedte-vergleich/ and /de/rechner/reisekosten-rechner/ changed
// (tests/atlas-tool-truthful-snippets.test.mjs pins the rest).
// Re-pinned for cohort 001 when the Portugal cost of living snippet became
// answer-led: only `title` and `description` of /pt/custo-de-vida/portugal/
// changed (tests/atlas-col-answer-titles.test.mjs pins the rest).
// Re-pinned for the travel budget tool snippets (en, fr, ja, es, pt): only their
// title and description changed (tests/atlas-tool-truthful-snippets.test.mjs pins the rest).
const FROZEN = {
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
  // Re-pinned for the Eurostat price levels revised on 2026-12-17.
  // 31 December 2026: pages about one country or city link to each other, no eSIM call to action
  // 31 December 2026: titles and first sentences with figure, year and source; best time on every city
  '001': '9952995df7cbcc443921d9dd93795fb424e25f7b4bdd27a3bab087b88e6d1d6a',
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
  '002': '6cb0aaa4c43fdbbaa351377ba06448d65dc06eed3ea417fd76476e8139ccec82',
};

for (const c of COHORTS) {
  const cohort = read('data/atlas/cohorts/cohort-' + c + '.json');
  const stored = read('data/atlas/cohorts/cohort-' + c + '-pages.json').pages;
  const byPath = new Map(stored.map((p) => [p.path, p]));
  const targets = cohort.pages.filter((p) => isTarget(p.path));

  test('cohort ' + c + ': stored English cost of living title and description match the generator', () => {
    assert.equal(targets.length, EXPECTED[c]);
    for (const page of targets) {
      const m = build({ ...page, cohort: page.cohort || c }, { now: new Date() });
      assert.ok(!m.refused, page.path + ' refused: ' + m.refused);
      const s = byPath.get(page.path);
      assert.ok(s, page.path + ' missing from the stored models');
      assert.equal(s.title, m.title, page.path + ' title');
      assert.equal(s.description, m.description, page.path + ' description');
      assert.equal(s.h1, m.h1, page.path + ' h1');
    }
  });

  test('cohort ' + c + ': English cost of living titles and descriptions fit a search result', () => {
    const rows = stored.filter((p) => isTarget(p.path));
    assert.equal(rows.length, EXPECTED[c]);
    for (const p of rows) {
      assert.ok(p.title.length <= 60, p.path + ' title is ' + p.title.length + ' characters');
      assert.ok(p.description.length <= 160, p.path + ' description is ' + p.description.length + ' characters');
    }
  });

  test('cohort ' + c + ': nothing else in the stored models changed', () => {
    const h = createHash('sha256');
    for (const p of stored) {
      h.update(JSON.stringify(isTarget(p.path) ? { ...p, title: null, description: null } : p));
      h.update('\n');
    }
    assert.equal(stored.length, 250);
    assert.equal(h.digest('hex'), FROZEN[c]);
  });
}
