// A salary page title may name the statutory minimum wage only when the salary
// store actually holds one for that country. Austria, Denmark, Finland, Italy
// and Sweden have no minimum wage series in
// data/atlas/sources/salary/normalized.json. Their descriptions stopped
// promising one in tests/atlas-salary-minimum-wage.test.mjs (#95); their
// titles still did ("…: gross, net and the minimum wage").
//
// The pages are served from the stored models in
// data/atlas/cohorts/cohort-00N-pages.json, so the stored titles of the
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

// The words each language uses for the minimum wage in the title.
// Spanish titles have not named it since #93, with or without a minimum.
const MARKER = {
  en: /minimum wage/,
  de: /Mindestlohn/,
  es: /mínimo/,
  fr: /salaire minimum/,
  it: /salario minimo/,
  ja: /最低賃金/,
  nl: /minimumloon/,
  pl: /płaca minimalna/,
  pt: /salário mínimo/,
};

// Titles of countries with a minimum wage must not change.
const WITH_MINIMUM = {
  en: 'X: gross, net and the minimum wage',
  de: 'X: brutto, netto und Mindestlohn',
  fr: 'X : brut, net et salaire minimum',
  it: 'X: lordo, netto e salario minimo',
  pl: 'X: brutto, netto i płaca minimalna',
  nl: 'X: bruto, netto en het minimumloon',
  pt: 'X: bruto, líquido e salário mínimo',
  ja: 'X：総支給、手取り、最低賃金',
};

test('every language has a title variant without the minimum wage, and the variant with it is unchanged', () => {
  assert.deepEqual(Object.keys(MARKER).sort(), Object.keys(PACKS).sort());
  for (const [l, p] of Object.entries(PACKS)) {
    const args = { c: 'X', year: 2025 };
    const withMin = p.salaryPage.title('X', { ...args, minimum: true });
    const without = p.salaryPage.title('X', { ...args, minimum: false });
    if (l === 'es') assert.doesNotMatch(withMin, MARKER[l], 'es never names it');
    else {
      assert.equal(withMin, WITH_MINIMUM[l], l + ' with a minimum wage is byte-identical');
      assert.match(withMin, MARKER[l], l + ' with a minimum wage');
    }
    assert.doesNotMatch(without, MARKER[l], l + ' without a minimum wage');
    // Not stating it is the safe default when the caller does not say.
    assert.doesNotMatch(p.salaryPage.title('X', args), MARKER[l], l + ' default');
    assert.doesNotMatch(p.salaryPage.title('X'), MARKER[l], l + ' no options');
  }
});

// The published pages whose stored title changes here. /es/salarios/italia/
// is not among them: its title has not named the minimum wage since #93.
const CHANGED = {
  '001': ['/en/salaries/austria/', '/en/salaries/denmark/', '/en/salaries/finland/', '/en/salaries/italy/', '/en/salaries/sweden/'],
  '002': ['/de/gehaelter/daenemark/', '/fr/salaires/danemark/', '/fr/salaires/italie/', '/it/stipendi/austria/',
    '/it/stipendi/danimarca/', '/it/stipendi/italia/', '/pl/wynagrodzenia/dania/', '/pl/wynagrodzenia/szwecja/'],
};

// sha256 over every stored page in order, with only the title of the pages
// above blanked. Identical before and after this change.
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
  '001': '64db5fbc94ca28817cea28dd9495053f100b33058707f44ad8c527c4cd9b470b',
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
  '002': 'd9f02fe5f9e151320e7c2851dd6803b18001254d761dfbe03767b9c186cb4ac9',
};

for (const c of ['001', '002']) {
  const cohort = read('data/atlas/cohorts/cohort-' + c + '.json');
  const stored = read('data/atlas/cohorts/cohort-' + c + '-pages.json').pages;
  const byPath = new Map(stored.map((p) => [p.path, p]));
  const changed = new Set(CHANGED[c]);

  test('cohort ' + c + ': stored salary titles match the generator and name a minimum wage only where the data has one', () => {
    const salary = cohort.pages.filter((p) => p.family === 'work.country-salaries');
    const without = salary.filter((p) => !forCountry(p.entity).hasMinimumWage && !p.path.startsWith('/es/')).map((p) => p.path).sort();
    assert.deepEqual(without, [...changed].sort());
    for (const page of salary) {
      const m = build({ ...page, cohort: page.cohort || c }, { now: new Date() });
      assert.ok(!m.refused, page.path + ' refused: ' + m.refused);
      const s = byPath.get(page.path);
      assert.ok(s, page.path + ' missing from the stored models');
      assert.equal(s.title, m.title, page.path + ' title');
      assert.equal(s.description, m.description, page.path + ' description');
      assert.equal(s.h1, m.h1, page.path + ' h1');
      const lang = page.path.split('/')[1];
      // The Spanish page of a country without one states the absence instead
      // (tests/atlas-es-salary-no-minimum.test.mjs).
      if (!forCountry(page.entity).hasMinimumWage && lang === 'es') assert.match(s.title, /sin salario mínimo legal$/, page.path);
      else if (!forCountry(page.entity).hasMinimumWage) assert.doesNotMatch(s.title, MARKER[lang], page.path);
      // German titles state the net and gross figures instead of naming the
      // minimum wage (tests/atlas-de-salary-title-figures.test.mjs, which also
      // bounds their length).
      else if (lang !== 'es' && lang !== 'de') assert.match(s.title, MARKER[lang], page.path);
      if (changed.has(page.path) && lang !== 'de') assert.ok(s.title.length <= 60, page.path + ' title is ' + s.title.length + ' characters');
    }
  });

  test('cohort ' + c + ': nothing but those titles changed in the stored models', () => {
    const h = createHash('sha256');
    for (const p of stored) {
      h.update(JSON.stringify(changed.has(p.path) ? { ...p, title: null } : p));
      h.update('\n');
    }
    assert.equal(stored.length, 250);
    assert.equal(h.digest('hex'), FROZEN[c]);
  });
}
