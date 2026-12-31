// A salary page description may name the statutory minimum wage only when the
// salary store actually holds one for that country. Austria, Denmark, Finland,
// Italy and Sweden have no minimum wage series in
// data/atlas/sources/salary/normalized.json, and their descriptions used to
// promise one in every language ("…and the statutory minimum").
//
// The pages are served from the stored models in
// data/atlas/cohorts/cohort-00N-pages.json, so the stored descriptions of the
// published pages are checked against the generator as well, and the rest of
// both cohort files is pinned so the materialisation carries nothing else.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { build } from '../lib/atlas/atlas-model.js';
import { PACKS } from '../lib/atlas/content/lang/index.js';
import { forCountry } from '../lib/atlas/salary.js';

const ROOT = new URL('../', import.meta.url);
const read = (rel) => JSON.parse(readFileSync(new URL(rel, ROOT), 'utf8'));

// The words each language uses for the minimum wage in the description.
const MARKER = {
  en: /statutory minimum/,
  de: /Mindestlohn/,
  es: /mínimo legal/,
  fr: /minimum légal/,
  it: /minimo di legge/,
  ja: /最低賃金/,
  nl: /wettelijk minimum/,
  pl: /ustawowego minimum/,
  pt: /mínimo legal/,
};

test('every language has a minimum-wage marker and a description variant without it', () => {
  assert.deepEqual(Object.keys(MARKER).sort(), Object.keys(PACKS).sort());
  for (const [l, p] of Object.entries(PACKS)) {
    const args = { c: 'X', net: '1', year: 2025 };
    const withMin = p.salaryPage.description({ ...args, minimum: true });
    const without = p.salaryPage.description({ ...args, minimum: false });
    assert.match(withMin, MARKER[l], l + ' with a minimum wage');
    assert.doesNotMatch(without, MARKER[l], l + ' without a minimum wage');
    // Not stating it is the safe default when the caller does not say.
    assert.doesNotMatch(p.salaryPage.description(args), MARKER[l], l + ' default');
  }
});

// A Spanish page of a country without a minimum wage states the absence
// ("no tiene salario mínimo legal", tests/atlas-es-salary-no-minimum.test.mjs).
// That names no minimum wage figure, so it does not count as a claim of one.
const STATES_ABSENCE = /no tiene salario mínimo legal/;
const claimsMinimum = (lang, d) => MARKER[lang].test(d) && !STATES_ABSENCE.test(d);

test('the generator names the minimum wage only for countries whose data has one', () => {
  const cases = [
    { path: '/en/salaries/spain/', entity: 'ES', language: 'en', has: true },
    { path: '/en/salaries/italy/', entity: 'IT', language: 'en', has: false },
    { path: '/es/salarios/espana/', entity: 'ES', language: 'es', has: true },
    { path: '/es/salarios/italia/', entity: 'IT', language: 'es', has: false },
  ];
  const all = ['001', '002'].flatMap((c) => read('data/atlas/cohorts/cohort-' + c + '.json').pages.map((p) => ({ ...p, cohort: p.cohort || c })));
  const byPath = new Map(all.map((p) => [p.path, p]));
  for (const k of cases) {
    const page = byPath.get(k.path);
    assert.ok(page, k.path + ' is in a cohort');
    assert.equal(page.entity, k.entity);
    assert.equal(forCountry(k.entity).hasMinimumWage, k.has, k.entity + ' minimum wage in the data');
    const m = build(page, { now: new Date() });
    assert.ok(!m.refused, k.path + ' refused: ' + m.refused);
    assert.equal(claimsMinimum(k.language, m.description), k.has, k.path);
  }
  // And across every salary page in the published cohorts.
  for (const page of all.filter((p) => p.family === 'work.country-salaries')) {
    const m = build(page, { now: new Date() });
    assert.ok(!m.refused, page.path + ' refused: ' + m.refused);
    const lang = page.path.split('/')[1];
    assert.equal(claimsMinimum(lang, m.description), forCountry(page.entity).hasMinimumWage, page.path);
  }
});

// The published pages whose stored description changes here.
const CHANGED = {
  '001': ['/en/salaries/austria/', '/en/salaries/denmark/', '/en/salaries/finland/', '/en/salaries/italy/', '/en/salaries/sweden/'],
  '002': ['/de/gehaelter/daenemark/', '/es/salarios/italia/', '/fr/salaires/danemark/', '/fr/salaires/italie/', '/it/stipendi/austria/',
    '/it/stipendi/danimarca/', '/it/stipendi/italia/', '/pl/wynagrodzenia/dania/', '/pl/wynagrodzenia/szwecja/'],
};

// sha256 over every stored page in order, with only the description of the
// pages above blanked. Identical before and after this change.
// Re-pinned when salary titles stopped naming the minimum wage for countries
// without one in the data: only `title` of the 13 pages listed in
// tests/atlas-salary-title-minimum-wage.test.mjs changed (that test pins the
// rest).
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
const FROZEN = {
  // Re-pinned for the travel budget tool snippets (en, fr, ja, es, pt): only their
  // title and description changed (tests/atlas-tool-truthful-snippets.test.mjs pins the rest).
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
  '001': 'cf4fa3a85237c00a9e4aa902b15c3af78941926f995be297da5cdc2d53b38a46',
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
  '002': '730a66b48baa1111691dacc67b9d7b9836d2a0954ec869c1790098d3f1aa4fea',
};

for (const c of ['001', '002']) {
  const cohort = read('data/atlas/cohorts/cohort-' + c + '.json');
  const stored = read('data/atlas/cohorts/cohort-' + c + '-pages.json').pages;
  const byPath = new Map(stored.map((p) => [p.path, p]));
  const changed = new Set(CHANGED[c]);

  test('cohort ' + c + ': stored salary descriptions match the generator and claim a minimum wage only where the data has one', () => {
    const salary = cohort.pages.filter((p) => p.family === 'work.country-salaries');
    const without = salary.filter((p) => !forCountry(p.entity).hasMinimumWage).map((p) => p.path).sort();
    assert.deepEqual(without, [...changed].sort());
    for (const page of salary) {
      const m = build({ ...page, cohort: page.cohort || c }, { now: new Date() });
      const s = byPath.get(page.path);
      assert.ok(s, page.path + ' missing from the stored models');
      assert.equal(s.description, m.description, page.path + ' description');
      assert.equal(s.title, m.title, page.path + ' title');
      assert.equal(s.h1, m.h1, page.path + ' h1');
      if (changed.has(page.path)) assert.ok(s.description.length <= 160, page.path + ' description is ' + s.description.length + ' characters');
    }
  });

  test('cohort ' + c + ': nothing but those descriptions changed in the stored models', () => {
    const h = createHash('sha256');
    for (const p of stored) {
      h.update(JSON.stringify(changed.has(p.path) ? { ...p, description: null } : p));
      h.update('\n');
    }
    assert.equal(stored.length, 250);
    assert.equal(h.digest('hex'), FROZEN[c]);
  });
}
