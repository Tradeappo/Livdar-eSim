// The Spanish salary page of a country without a statutory minimum wage
// answers that first. Searchers on /es/salarios/italia/ ask whether Italy has
// a minimum wage at all; the page used to say so only in its third paragraph.
//
// The branch is data-driven: it is taken only when Eurostat lists the country
// without a national statutory minimum wage (NO_STATUTORY_MINIMUM in
// lib/atlas/salary.js: DK, IT, AT, FI, SE as of 1 July 2026) AND the salary
// store holds no minimum wage series for it, and only for the Spanish copy.
// "CCNL" is the Italian term and is used for Italy only.
//
// The page is served from the stored model in cohort-002-pages.json, so the
// stored model is checked against the generator, and the rest of the cohort
// file is pinned so this change carries nothing else.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { build } from '../lib/atlas/atlas-model.js';
import { PACKS } from '../lib/atlas/content/lang/index.js';
import { forCountry, NO_STATUTORY_MINIMUM } from '../lib/atlas/salary.js';

const ROOT = new URL('../', import.meta.url);
const read = (rel) => JSON.parse(readFileSync(new URL(rel, ROOT), 'utf8'));
const NOW = new Date('2026-12-15T00:00:00Z');
const PATH = '/es/salarios/italia/';

// The approved copy (seo-qa review 2, "Approved final", and Revision 1 for
// intro, questions and source).
const APPROVED = {
  title: 'Salario medio en Italia (2025) y sin salario mínimo legal',
  description: 'Italia no tiene salario mínimo legal: los suelos se pactan por sector en convenios (CCNL). Salario medio 2025: 3338 euros brutos y 2316 netos al mes.',
  h1: 'Salario medio y salario mínimo en Italia',
  intro: 'Italia no tiene un salario mínimo fijado por ley: según Eurostat, a julio de 2026 era uno de los cinco países de la UE sin salario mínimo nacional, y los suelos salariales se pactan sector por sector en los convenios colectivos (los CCNL). Como referencia, en 2025 una persona sola sin hijos con el salario medio del país cobraba 3338 euros brutos y 2316 netos al mes, con datos de Eurostat.',
  faq: [
    { q: '¿Hay salario mínimo en Italia?', a: 'No. Según Eurostat, a 1 de julio de 2026 Italia era, junto a Dinamarca, Austria, Finlandia y Suecia, uno de los cinco países de la UE sin salario mínimo nacional.' },
    { q: '¿Cómo se fija entonces el sueldo mínimo en Italia?', a: 'En los convenios colectivos nacionales de sector (CCNL), que fijan sus propios mínimos sector por sector. Por eso no hay una cifra única para todo el país.' },
    { q: '¿Es antes o después de impuestos?', a: 'Están las dos cifras. El bruto es antes del impuesto sobre la renta y las cotizaciones sociales, el neto después, y la distancia entre ambas es la retención que aparece en esta página.' },
    { q: '¿Cobra todo el mundo 2316 euros al mes?', a: 'No. Es la media de una persona sola con salario medio en 2025. Lo que cobra cada uno depende del oficio, del sector, de la región y de la empresa, y esta serie no separa nada de eso.' },
  ],
  source: {
    source: 'Eurostat',
    dataset: 'Minimum wage statistics (Statistics Explained, data extracted July 2026)',
    licence: 'Eurostat reuse policy, commercial reuse permitted with attribution',
    observedAt: '2026-07-01',
    confidence: 'official',
    derivation: null,
    attribution: 'Eurostat, Minimum wage statistics (Eurostat reuse policy, commercial reuse permitted with attribution)',
  },
};
const OLD_NO_MINIMUM = 'Italia no tiene salario mínimo fijado por ley.';

const cohort = read('data/atlas/cohorts/cohort-002.json');
const stored = read('data/atlas/cohorts/cohort-002-pages.json').pages;
const italy = cohort.pages.find((p) => p.path === PATH);

test('the no-minimum list is Eurostat\'s and agrees with the salary store', () => {
  assert.deepEqual(NO_STATUTORY_MINIMUM.countries, ['DK', 'IT', 'AT', 'FI', 'SE']);
  assert.equal(NO_STATUTORY_MINIMUM.asOf, '2026-07-01');
  for (const c of NO_STATUTORY_MINIMUM.countries) assert.equal(forCountry(c).hasMinimumWage, false, c);
});

test('/es/salarios/italia/ is generated answer-first with the approved copy', () => {
  const m = build({ ...italy, cohort: '002' }, { now: NOW });
  assert.ok(!m.refused, m.refused);
  assert.equal(m.title, APPROVED.title);
  assert.equal(m.description, APPROVED.description);
  assert.equal(m.h1, APPROVED.h1);
  assert.ok(m.title.length <= 60 && m.description.length <= 155);
  assert.equal(m.paragraphs[0], APPROVED.intro);
  assert.ok(!m.paragraphs.some((p) => p.startsWith(OLD_NO_MINIMUM)), 'the separate no-minimum paragraph is dropped');
  assert.equal(m.paragraphs.join(' ').split('salario mínimo fijado por ley').length - 1, 1);
  assert.deepEqual(m.faq, APPROVED.faq);
  assert.equal(m.sources.length, 2);
  assert.equal(m.sources[0].dataset, 'salary-data-verified');
  assert.deepEqual(m.sources[1], APPROVED.source);
  assert.deepEqual(Object.keys(m.sources[1]), Object.keys(m.sources[0]), 'same schema keys as the existing entry');
  assert.equal(m.path, PATH);
  assert.equal(m.canonical, 'https://livdar.com' + PATH);
  assert.deepEqual(m.alternates, italy.alternates);
});

test('the stored model of /es/salarios/italia/ equals the generator', () => {
  const m = build({ ...italy, cohort: '002' }, { now: NOW });
  const s = stored.find((p) => p.path === PATH);
  for (const f of ['title', 'description', 'h1', 'paragraphs', 'faq', 'sources', 'sections', 'breadcrumbs', 'facts', 'table', 'alternates', 'canonical']) {
    assert.deepEqual(s[f], m[f], f);
  }
});

test('the other no-minimum countries never get the Italian term CCNL', () => {
  for (const c of ['DK', 'AT', 'FI', 'SE']) {
    const m = build({ ...italy, entity: c, keyword: 'salario medio x', path: undefined, cohort: '002' }, { now: NOW });
    assert.ok(!m.refused, c + ' ' + m.refused);
    const text = [m.title, m.description, m.h1, ...m.paragraphs, ...m.faq.flatMap((q) => [q.q, q.a])].join(' ');
    assert.doesNotMatch(text, /CCNL|nacionales de sector/, c);
    assert.match(m.title, /sin salario mínimo legal$/, c);
    assert.match(m.faq[0].a, /uno de los cinco países de la UE/, c);
  }
});

test('countries with a minimum wage and other languages keep the old copy', () => {
  const es = PACKS.es.salaryPage;
  const args = { c: 'Polonia', year: 2025 };
  assert.equal(es.title('Salario medio Polonia', args), 'Salario medio en Polonia en euros (2025): bruto y neto');
  assert.equal(es.h1('Salario medio Polonia'), 'Salario medio Polonia');
  assert.equal(es.description({ c: 'Polonia', net: '1', year: 2025, minimum: true }), 'Polonia: lo que se paga, según la estadística oficial europea de ingresos: 1 euros netos al mes de media para 2025, junto al bruto y al mínimo legal.');
  assert.equal(es.faq({ c: 'Polonia', net: '1', year: 2025 }).length, 2);
  // No other Spanish salary page in the cohorts takes the branch.
  for (const page of cohort.pages.filter((p) => p.family === 'work.country-salaries' && p.path !== PATH)) {
    const m = build({ ...page, cohort: '002' }, { now: NOW });
    assert.doesNotMatch(m.title, /sin salario mínimo|sans salaire minimum/, page.path);
    assert.ok(!m.sources.some((s) => s.dataset === APPROVED.source.dataset), page.path + ' cites the minimum wage record');
  }
});

// The new H1 is also the text other pages use for their link to this page
// (related links, atlas-links.js) and for a call to action pointing at it
// (atlas-cta.js). Those derived labels are materialised too: seven related
// links in cohort 002 and one call to action in cohort 001.
const DERIVED = {
  '001': { cta: ['/es/coste-de-vida/italia/'], links: ['/es/coste-de-vida/italia/'] },
  '002': {
    cta: [],
    links: ['/es/salarios/espana/', '/es/salarios/alemania/', '/es/salarios/francia/', '/es/salarios/polonia/',
      '/es/herramientas/donde-alojarse/', '/es/herramientas/donde-emigrar/', '/es/herramientas/calcular-presupuesto-de-viaje/'],
  },
};

test('every stored link and call to action into /es/salarios/italia/ uses its current heading', () => {
  for (const c of ['001', '002', '003', '004']) {
    const pages = read('data/atlas/cohorts/cohort-' + c + '-pages.json').pages;
    const links = pages.filter((p) => (p.links || []).some((l) => l.href === PATH));
    const ctas = pages.filter((p) => Object.values(p.cta || {}).some((x) => x && x.href === PATH));
    assert.deepEqual(links.map((p) => p.path), (DERIVED[c] || { links: [] }).links, c + ' links');
    assert.deepEqual(ctas.map((p) => p.path), (DERIVED[c] || { cta: [] }).cta, c + ' cta');
    for (const p of links) for (const l of p.links) if (l.href === PATH) assert.equal(l.text, APPROVED.h1, p.path);
    for (const p of ctas) for (const x of Object.values(p.cta)) if (x && x.href === PATH) assert.equal(x.label, APPROVED.h1, p.path);
  }
});

// sha256 over every stored page of cohorts 001 and 002 in order, with only the
// fields this change materialises blanked: the listed fields of
// /es/salarios/italia/ and the text of links and calls to action pointing at
// it. Equal on the base commit and after the change, so nothing else moved.
const CHANGED_FIELDS = ['title', 'description', 'h1', 'paragraphs', 'faq', 'sources', 'sections', 'breadcrumbs'];
const blank = (p) => {
  if (p.path === PATH) return { ...p, ...Object.fromEntries(CHANGED_FIELDS.map((f) => [f, null])) };
  const links = (p.links || []).map((l) => (l.href === PATH ? { ...l, text: null } : l));
  const cta = p.cta && Object.fromEntries(Object.entries(p.cta).map(([k, x]) => [k, x && x.href === PATH ? { ...x, label: null } : x]));
  return { ...p, ...(p.links ? { links } : {}), ...(p.cta ? { cta } : {}) };
};
const FROZEN = {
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
  '001': '6aed78fcd55bd6bcb433bd412747a4d8e3440c3d950ec75ae64538fb7a3023b2',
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
  '002': '70eef0b10aeed6c11e9ded86a62cc42a6cf69415800adcd6aba3270b87d3e971',
};

for (const c of ['001', '002']) {
  test('cohort ' + c + ': nothing but the materialised fields changed in the stored models', () => {
    const pages = read('data/atlas/cohorts/cohort-' + c + '-pages.json').pages;
    const h = createHash('sha256');
    for (const p of pages) {
      h.update(JSON.stringify(blank(p)));
      h.update('\n');
    }
    assert.equal(pages.length, 250);
    assert.equal(h.digest('hex'), FROZEN[c]);
  });
}
