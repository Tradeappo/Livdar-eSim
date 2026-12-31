// Answer-led cost of living snippets for an explicit list of pages
// (COL_ANSWER_SNIPPETS in lib/atlas/atlas-model.js). For now that is one page:
// /pt/custo-de-vida/portugal/ states the gap to the EU average in its title and
// description, as the English titles do. The figure is the Eurostat price level
// index the page already shows (its first paragraph states the same gap). No
// monthly budget and no comparison with Brazil (a World Bank ratio page, on
// another scale).
//
// Only title and description change. H1, body, facts, links and every other
// cost of living page stay as generated. The page is served from the stored
// models in data/atlas/cohorts/cohort-001-pages.json, so the stored snippet is
// checked against the generator and the rest of the cohort file is pinned.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { build, colGap, COL_ANSWER_SNIPPETS, PACKS } from '../lib/atlas/atlas-model.js';
import { forCountry, store as colStore } from '../lib/atlas/cost-of-living.js';
import pt from '../lib/atlas/content/lang/pt.js';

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

const PATH = '/pt/custo-de-vida/portugal/';

test('the answer list is exactly the reviewed page, and only Portuguese has the pack', () => {
  assert.deepEqual(Object.keys(COL_ANSWER_SNIPPETS), ['pt']);
  assert.deepEqual([...COL_ANSWER_SNIPPETS.pt], ['PT']);
  for (const [l, p] of Object.entries(PACKS)) assert.equal(Boolean(p.colAnswer), l === 'pt', l);
});

test('Portugal states the gap to the EU average, with no budget and no Brazil', () => {
  const x = colStore().countries.PT;
  const a01 = x.measures[x.headlineMeasure];
  assert.equal(a01.unit, 'index-eu27-100');
  assert.equal(a01.source, 'Eurostat');
  const pct = Math.round(a01.value - 100);
  const m = model(PATH);
  assert.equal(m.title, 'Custo de vida em Portugal: ' + Math.abs(pct) + '% ' + (pct > 0 ? 'acima' : 'abaixo') + ' da média da UE (' + a01.observedAt + ')');
  // As the 2025 data (Eurostat prc_ppp_ind_1) stands, so a data refresh that moves it is reviewed.
  assert.equal(m.title, 'Custo de vida em Portugal: 16% abaixo da média da UE (2025)');
  assert.equal(m.description, 'Os preços em Portugal estão 16% abaixo da média da União Europeia: nível de preços 83,9 (UE = 100) em 2025, segundo o Eurostat, com a fonte de cada número.');
  assert.equal(m.h1, 'Custo de vida em Portugal');
  assert.doesNotMatch(m.title + ' ' + m.description, /€|euros?\b|por mês|mensal|Brasil|cabaz/i);
  // The body already states the same gap and year.
  assert.match(m.paragraphs[0], /83,9/);
  assert.match(m.paragraphs[0], /16 por cento abaixo da média/);
  assert.match(m.paragraphs[0], /2025/);
});

// Synthetic inputs: the Portuguese answer only speaks on the Eurostat EU = 100
// index. A World Bank ratio gap, a missing gap or a heading it cannot read the
// place from gives null, and the model falls back to the regular snippet.
test('the Portuguese answer pack refuses anything but a gap on the EU index', () => {
  const h = 'Custo de vida em Exemplo';
  assert.equal(pt.colAnswer.title(h, colGap(0.8, 'ratio-us-1', '2025')), null);
  assert.equal(pt.colAnswer.description(h, { value: '0,8', ...colGap(0.8, 'ratio-us-1', '2025') }), null);
  assert.equal(pt.colAnswer.title(h, {}), null);
  assert.equal(pt.colAnswer.description(h, { value: '90' }), null);
  assert.equal(pt.colAnswer.description('Exemplo: preços', { value: '90', ...colGap(90, 'index-eu27-100', '2024') }), null);
  assert.equal(pt.colAnswer.title(h, colGap(100, 'index-eu27-100', '2024')), h + ': na média da UE (2024)');
  assert.equal(pt.colAnswer.title(h, colGap(112.4, 'index-eu27-100', '2024')), h + ': 12% acima da média da UE (2024)');
  assert.deepEqual(colGap(85, 'index-eu27-100', '2024'), { ref: 'eu', pct: -15, year: '2024' });
  assert.deepEqual(colGap(0.9014, 'ratio-us-1', '2025'), { ref: 'us', pct: -10, year: '2025' });
});

test('every other Polish and Portuguese cost of living page states its own gap', () => {
  const pages = [...cohorts['001'].pages, ...cohorts['002'].pages]
    .filter((p) => /^\/(pl\/koszty-zycia|pt\/custo-de-vida)\//.test(p.path) && p.path !== PATH);
  assert.ok(pages.length >= 30, 'found ' + pages.length);
  for (const p of pages) {
    const m = model(p.path);
    const x = forCountry(p.entity).headline;
    const gap = colGap(x.value, x.unit, forCountry(p.entity).asOf);
    assert.ok(gap, p.path);
    const own = m.h1 + ': ' + PACKS[p.path.slice(1, 3)].col.gap(gap);
    assert.ok([own, own + ' (' + gap.year + ')'].includes(m.title), p.path + ': ' + m.title);
    assert.equal(byPath.get(p.path)?.title ?? m.title, m.title, p.path + ' stored');
  }
});

test('stored snippet matches the generator and fits a search result; H1 and body are untouched', () => {
  const m = model(PATH);
  const s = byPath.get(PATH);
  for (const f of ['title', 'description', 'h1']) assert.equal(s[f], m[f], f);
  assert.deepEqual(s.paragraphs, m.paragraphs);
  assert.deepEqual(s.facts, m.facts);
  assert.ok(m.title.length <= 70, 'title is ' + m.title.length + ' characters');
  assert.ok(m.description.length >= 70 && m.description.length <= 160, 'description is ' + m.description.length + ' characters');
});

test('cohort 001: only the title and description of the Portugal page changed', () => {
  const h = createHash('sha256');
  for (const p of stored) {
    h.update(JSON.stringify(p.path === PATH ? { ...p, title: null, description: null } : p));
    h.update('\n');
  }
  assert.equal(stored.length, 250);
  // Same digest on the base (b5143ba) and on this change.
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
  assert.equal(h.digest('hex'), '6b5ed9cf1c1aeb43f658f8b8424977eda7e0620650b0307c78260714e68d6a3c');
});
