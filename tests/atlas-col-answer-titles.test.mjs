// Answer-led cost of living snippets for a short, explicit list of pages
// (COL_ANSWER_SNIPPETS in lib/atlas/atlas-model.js).
//
// - Polish: /pl/koszty-zycia/{czechy,malta,grecja}/ answer "is life there
//   expensive" against Poland, because that is what a Polish reader compares
//   with. The percentage is computed by the model from the Eurostat price level
//   index (prc_ppp_ind, A01) of both countries for the same year, never typed.
//   Countries without a value on that same index and year (the World Bank ratio
//   pages such as Australia) get no comparison with Poland.
// - Portuguese: /pt/custo-de-vida/portugal/ states the gap to the EU average in
//   its title and description, as the English titles do. No monthly budget and
//   no comparison with Brazil (a World Bank ratio page, another scale).
//
// Only title (and, for Portugal, description) changes. H1, body, facts, links
// and every other cost of living page stay as generated. The pages are served
// from the stored models in data/atlas/cohorts/cohort-001-pages.json, so the
// stored snippets are checked against the generator and the rest of the cohort
// file is pinned.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { build, colVsHome, COL_ANSWER_SNIPPETS } from '../lib/atlas/atlas-model.js';
import { store as colStore } from '../lib/atlas/cost-of-living.js';

const ROOT = new URL('../', import.meta.url);
const read = (rel) => JSON.parse(readFileSync(new URL(rel, ROOT), 'utf8'));

const cohorts = { '001': read('data/atlas/cohorts/cohort-001.json'), '002': read('data/atlas/cohorts/cohort-002.json') };
const stored = read('data/atlas/cohorts/cohort-001-pages.json').pages;
const byPath = new Map(stored.map((p) => [p.path, p]));
const model = (path) => {
  for (const [c, cohort] of Object.entries(cohorts)) {
    const page = cohort.pages.find((p) => p.path === path);
    if (!page) continue;
    const m = build({ ...page, cohort: page.cohort || c }, { now: new Date() });
    assert.ok(!m.refused, path + ' refused: ' + m.refused);
    return m;
  }
  assert.fail(path + ' is not in cohort 001 or 002');
};

const CHANGED = {
  '/pl/koszty-zycia/czechy/': ['title'],
  '/pl/koszty-zycia/malta/': ['title'],
  '/pl/koszty-zycia/grecja/': ['title'],
  '/pt/custo-de-vida/portugal/': ['title', 'description'],
};

// The headline measure of a country straight from the store.
const a01 = (iso2) => {
  const x = colStore().countries[iso2];
  return x.measures[x.headlineMeasure];
};

test('the answer list is exactly the reviewed pages', () => {
  assert.deepEqual(Object.keys(COL_ANSWER_SNIPPETS).sort(), ['pl', 'pt']);
  assert.deepEqual([...COL_ANSWER_SNIPPETS.pl].sort(), ['CZ', 'GR', 'MT']);
  assert.deepEqual([...COL_ANSWER_SNIPPETS.pt], ['PT']);
});

test('the gap to Poland is computed from the same Eurostat index and year', () => {
  const pl = a01('PL');
  for (const iso2 of ['CZ', 'MT', 'GR']) {
    const x = a01(iso2);
    assert.equal(x.unit, 'index-eu27-100', iso2);
    assert.equal(pl.unit, 'index-eu27-100');
    assert.equal(x.source, 'Eurostat', iso2);
    assert.equal(x.source, pl.source, iso2);
    assert.equal(x.measure, pl.measure, iso2);
    assert.equal(String(x.observedAt), String(pl.observedAt), iso2 + ' year');
    const v = colVsHome(iso2, 'PL');
    assert.deepEqual(v, { pct: Math.round((x.value / pl.value - 1) * 100), year: String(x.observedAt) }, iso2);
  }
  // Nothing is compared across scales, with itself, or without a home.
  assert.equal(a01('AU').unit, 'ratio-us-1');
  assert.equal(colVsHome('AU', 'PL'), null);
  assert.equal(colVsHome('TH', 'PL'), null);
  assert.equal(colVsHome('PL', 'PL'), null);
  assert.equal(colVsHome('CZ', undefined), null);
});

test('Polish titles answer "is it expensive" against Poland, with the computed figure', () => {
  const pl = a01('PL');
  const names = { CZ: 'w Czechach', MT: 'na Malcie', GR: 'w Grecji' };
  const paths = { CZ: '/pl/koszty-zycia/czechy/', MT: '/pl/koszty-zycia/malta/', GR: '/pl/koszty-zycia/grecja/' };
  for (const iso2 of ['CZ', 'MT', 'GR']) {
    const pct = Math.round((a01(iso2).value / pl.value - 1) * 100);
    assert.ok(pct > 0, iso2 + ' is dearer than Poland in the data');
    const m = model(paths[iso2]);
    assert.equal(m.title, 'Czy życie ' + names[iso2] + ' jest drogie? O ' + pct + '% drożej niż w Polsce (' + pl.observedAt + ')');
    assert.equal(m.h1, 'Koszty życia ' + names[iso2], paths[iso2] + ' h1');
  }
  // The figures as they stand in the 2024 data, so a data refresh that moves
  // them is a reviewed change and not a silent one.
  assert.equal(model('/pl/koszty-zycia/czechy/').title, 'Czy życie w Czechach jest drogie? O 14% drożej niż w Polsce (2024)');
  assert.equal(model('/pl/koszty-zycia/malta/').title, 'Czy życie na Malcie jest drogie? O 33% drożej niż w Polsce (2024)');
  assert.equal(model('/pl/koszty-zycia/grecja/').title, 'Czy życie w Grecji jest drogie? O 18% drożej niż w Polsce (2024)');
});

test('Portugal states the gap to the EU average, with no budget and no Brazil', () => {
  const pt = a01('PT');
  assert.equal(pt.unit, 'index-eu27-100');
  assert.equal(pt.source, 'Eurostat');
  const pct = Math.round(pt.value - 100);
  const m = model('/pt/custo-de-vida/portugal/');
  assert.equal(m.title, 'Custo de vida em Portugal: ' + Math.abs(pct) + '% ' + (pct > 0 ? 'acima' : 'abaixo') + ' da média da UE (' + pt.observedAt + ')');
  assert.equal(m.title, 'Custo de vida em Portugal: 15% abaixo da média da UE (2024)');
  assert.equal(m.description, 'Os preços em Portugal estão 15% abaixo da média da União Europeia: nível de preços 85 (UE = 100) em 2024, segundo o Eurostat, com a fonte de cada número.');
  assert.equal(m.h1, 'Custo de vida em Portugal');
  assert.doesNotMatch(m.title + ' ' + m.description, /€|euros?\b|por mês|mensal|Brasil|cabaz/i);
});

test('other Polish and Portuguese cost of living pages keep their regular snippets', () => {
  const pages = [...cohorts['001'].pages, ...cohorts['002'].pages]
    .filter((p) => /^\/(pl\/koszty-zycia|pt\/custo-de-vida)\//.test(p.path) && !CHANGED[p.path]);
  assert.ok(pages.length >= 30, 'found ' + pages.length);
  for (const p of pages) {
    const m = model(p.path);
    if (p.path.startsWith('/pl/')) {
      assert.equal(m.title, m.h1 + ': co naprawdę mówi poziom cen', p.path);
      assert.doesNotMatch(m.title + ' ' + m.description, /niż w Polsce|drożej|taniej|drogie\?/, p.path);
    } else {
      assert.equal(m.title, m.h1 + ': o que o nível de preços diz de facto', p.path);
    }
  }
  // Australia (World Bank ratio) and Japan (headline only) in particular.
  for (const path of ['/pl/koszty-zycia/australia/', '/pl/koszty-zycia/japonia/', '/pt/custo-de-vida/brasil/']) {
    assert.doesNotMatch(model(path).title, /drogie\?|%/, path);
  }
});

test('stored snippets match the generator and fit a search result; H1 and body are untouched', () => {
  for (const [path, fields] of Object.entries(CHANGED)) {
    const m = model(path);
    const s = byPath.get(path);
    assert.ok(s, path + ' missing from the stored models');
    for (const f of ['title', 'description', 'h1']) assert.equal(s[f], m[f], path + ' ' + f);
    assert.deepEqual(s.paragraphs, m.paragraphs, path + ' paragraphs');
    assert.deepEqual(s.facts, m.facts, path + ' facts');
    assert.ok(m.title.length <= 70, path + ' title is ' + m.title.length + ' characters');
    assert.ok(m.description.length >= 70 && m.description.length <= 160, path + ' description is ' + m.description.length + ' characters');
    assert.ok(fields.includes('title'));
  }
});

test('cohort 001: only the title (and the Portugal description) of the four pages changed', () => {
  const h = createHash('sha256');
  for (const p of stored) {
    let q = p;
    if (CHANGED[p.path]) {
      q = { ...p };
      for (const f of CHANGED[p.path]) q[f] = null;
    }
    h.update(JSON.stringify(q));
    h.update('\n');
  }
  assert.equal(stored.length, 250);
  // Same digest on the base (b5143ba) and on this change.
  assert.equal(h.digest('hex'), '8c9b17ca8078e880577f4d4dfdb7fb49598532c7a76811da321d5b8ec3fca663');
});
