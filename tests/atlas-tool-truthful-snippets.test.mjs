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
// - The travel budget page in en, fr, ja, es and pt (same widget) said "built on
//   measured data" and "Eurostat + World Bank"; it now says indicative trip budget
//   on national price levels (Eurostat), not city prices.
//
// Only title and description change. H1, body, facts, sources and every other
// tool page stay as generated.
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
const CHANGED_001 = [...CHANGED, '/en/tools/travel-budget-calculator/', '/fr/outils/budget-voyage/', '/ja/tool/travel-budget/'];

test('city comparison snippets describe the page: national price levels, not city prices', () => {
  const en = model('/en/tools/compare-cities/');
  assert.equal(en.title, 'Compare cities: national price levels, not city prices');
  assert.equal(en.description, 'Livdar holds no city price data. This page shows national price levels (Eurostat, 2025) and a worked country comparison instead of city prices.');
  const de = model('/de/rechner/staedte-vergleich/');
  assert.equal(de.title, 'Städtevergleich: nationale Preisniveaus, keine Stadtpreise');
  assert.equal(de.description, 'Livdar hat keine Preisdaten für Städte. Diese Seite zeigt stattdessen nationale Preisniveaus (Eurostat, 2025) und einen Ländervergleich als Rechenbeispiel.');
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
  assert.equal(m.description, 'Für den Urlaub, keine Dienstreise-Abrechnung: was ein Betrag in einem anderen Land kauft, geschätzt aus den Eurostat-Preisniveaus 2025.');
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
});

// The travel budget page in the other languages renders the same two-country
// ratio widget on the Eurostat index. Its generic snippet said "built on
// measured data" and named "Eurostat + World Bank"; it now says what the page
// does: an indicative trip budget on national price levels, not city prices.
// The source named is the one the widget runs on: the Eurostat index, or for
// the pt-BR market the World Bank ratio alongside the Eurostat preview table.
// Cohort 001 holds en, fr and ja; cohort 002 holds es and pt.
const stored2 = read('data/atlas/cohorts/cohort-002-pages.json').pages;
const cohort2 = read('data/atlas/cohorts/cohort-002.json');
const byPath2 = new Map(stored2.map((p) => [p.path, p]));
const model2 = (path) => {
  const page = cohort2.pages.find((p) => p.path === path);
  assert.ok(page, path + ' is not in cohort 002');
  const m = build({ ...page, cohort: page.cohort || '002' }, { now: new Date() });
  assert.ok(!m.refused, path + ' refused: ' + m.refused);
  return m;
};

const TRAVEL = {
  '/en/tools/travel-budget-calculator/': ['001', 'Travel budget calculator: what your money buys abroad',
    'An indicative holiday budget: what an amount buys in another country, estimated from national price levels (Eurostat and World Bank), not city prices.'],
  '/fr/outils/budget-voyage/': ['001', "Budget voyage : ce que vaut votre argent à l'étranger",
    "Estimation indicative pour un voyage : ce qu'une somme achète dans un autre pays, selon les niveaux de prix nationaux Eurostat 2025, pas les prix des villes."],
  '/ja/tool/travel-budget/': ['001', '旅行費用計算：国の物価水準でみる予算の目安',
    '旅行予算のおおまかな目安。ある金額がほかの国でどれだけの買い物になるかを、Eurostat と世界銀行の国別物価水準で見積もる。都市やホテルの価格ではない。'],
  '/es/herramientas/calcular-presupuesto-de-viaje/': ['002', 'Calcular presupuesto de viaje: cuánto rinde tu dinero fuera',
    'Estimación orientativa para un viaje: lo que compra una cantidad en otro país según los niveles de precios nacionales de Eurostat 2025, no precios de ciudades.'],
  '/pt/ferramentas/quanto-custa-viajar/': ['002', 'Quanto custa viajar: estimativa pelo nível de preços do país',
    'Estimativa indicativa de viagem: o que um valor compra em outro país, segundo os níveis de preços nacionais (Eurostat e Banco Mundial), não preços de cidades.'],
};

test('travel budget snippets in every other language: indicative trip budget on national price levels', () => {
  for (const [path, [n, title, description]] of Object.entries(TRAVEL)) {
    const m = n === '001' ? model(path) : model2(path);
    assert.equal(m.title, title, path);
    assert.equal(m.description, description, path);
    assert.doesNotMatch(m.title + ' ' + m.description, /measured data|données mesurées|datos medidos|dados medidos|測定データ| \+ /, path);
    if (m.tool.unit === 'index-eu27-100') {
      // Widget, preview table and worked example all run on the Eurostat index:
      // the snippet names Eurostat and its year, and no World Bank.
      assert.doesNotMatch(m.description, /World Bank|Banque mondiale|Banco Mundial|世界銀行/, path);
      assertEurostatYear(m);
    } else {
      // Brazil, the United States and Japan are not in the Eurostat index, so the
      // widget runs on the World Bank ratio (US = 1) beside the Eurostat preview
      // table. The snippet names both sources and no single year.
      assert.ok(['/pt/ferramentas/quanto-custa-viajar/', '/en/tools/travel-budget-calculator/', '/ja/tool/travel-budget/'].includes(path), path);
      assert.equal(m.tool.unit, 'ratio-us-1', path);
      assert.match(m.description, /Eurostat (e Banco Mundial|and World Bank|と世界銀行)/, path);
      assert.doesNotMatch(m.description, /\b20\d\d\b/, path);
    }
    assert.equal(m.tool.mode, 'ratio', path);
    assert.equal(m.tool.interactive, true, path);
    assert.ok(m.title.length <= 60, path + ' title is ' + m.title.length + ' characters');
    assert.ok(m.description.length >= 70 && m.description.length <= 160, path + ' description is ' + m.description.length + ' characters');
    const s = (n === '001' ? byPath : byPath2).get(path);
    assert.equal(s.title, m.title, path + ' stored title');
    assert.equal(s.description, m.description, path + ' stored description');
    assert.equal(s.h1, m.h1, path + ' h1');
    assert.deepEqual(s.paragraphs, m.paragraphs, path + ' paragraphs');
    assert.deepEqual(s.facts, m.facts, path + ' facts');
  }
});

test('cohort 001: only the title and description of the six tool pages changed', () => {
  const h = createHash('sha256');
  for (const p of stored) {
    h.update(JSON.stringify(CHANGED_001.includes(p.path) ? { ...p, title: null, description: null } : p));
    h.update('\n');
  }
  assert.equal(stored.length, 250);
  // Same digest on the base (0e705b7) and on this change.
  // Re-pinned when the Portugal cost of living snippet became answer-led: only
  // `title` and `description` of /pt/custo-de-vida/portugal/ changed
  // (tests/atlas-col-answer-titles.test.mjs pins the rest).
  // Re-pinned for the travel budget snippets in en, fr and ja: the digest with
  // the six pages' title and description blanked is the same on the base
  // (e8bd3c3) and on this change.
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
  assert.equal(h.digest('hex'), '10ba300cf21670e43b29a1246df87aa1e796fa18bd0524b843db2f74956586f9');
});

test('cohort 002: only the title and description of the es and pt travel budget pages changed', () => {
  const blank = ['/es/herramientas/calcular-presupuesto-de-viaje/', '/pt/ferramentas/quanto-custa-viajar/'];
  const h = createHash('sha256');
  for (const p of stored2) {
    h.update(JSON.stringify(blank.includes(p.path) ? { ...p, title: null, description: null } : p));
    h.update('\n');
  }
  assert.equal(stored2.length, 250);
  // Same digest on the base (e8bd3c3) and on this change.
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
  assert.equal(h.digest('hex'), '2ec31085620fec6328b74b9c5a450e095b5fd40e612c35a61d368625ddd3812b');
});
