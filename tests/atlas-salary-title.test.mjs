import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { build } from '../lib/atlas/atlas-model.js';
import { forCountry } from '../lib/atlas/salary.js';

const pages = ['cohort-001.json', 'cohort-002.json']
  .flatMap((f) => JSON.parse(readFileSync(new URL('../data/atlas/cohorts/' + f, import.meta.url), 'utf8')).pages)
  .filter((p) => p.family === 'work.country-salaries');
const byPath = new Map(pages.map((p) => [p.path, p]));
const model = (path) => {
  const p = byPath.get(path);
  assert.ok(p, 'no cohort page at ' + path);
  const m = build(p);
  assert.ok(!m.refused, path + ' refused: ' + m.refused);
  return m;
};

test('Spanish salary titles state euros and the earnings year, not the minimum wage', () => {
  const pl = model('/es/salarios/polonia/');
  const year = forCountry('PL').asOf;
  assert.equal(pl.title, 'Salario medio en Polonia en euros (' + year + '): bruto y neto');
  assert.equal(model('/es/salarios/espana/').title, 'Salario medio en España en euros (' + forCountry('ES').asOf + '): bruto y neto');
  // H1 keeps the measured keyword as it was.
  assert.equal(pl.h1, 'Salario medio Polonia');

  const es = pages.filter((p) => p.language === 'es');
  assert.ok(es.length >= 5);
  for (const p of es) {
    const m = build(p);
    const d = forCountry(p.entity);
    // The year in the title is the gross/net year, never the minimum wage year.
    const earnings = (d.measures.grossMonthly || d.measures.netMonthly).observedAt;
    // A country without a statutory minimum wage answers that first instead
    // (tests/atlas-es-salary-no-minimum.test.mjs); it names no minimum figure.
    if (!d.hasMinimumWage) {
      assert.ok(m.title.endsWith(' (' + earnings + ') y sin salario mínimo legal'), p.path + ': ' + m.title);
      assert.ok(m.title.length <= 60, p.path + ' title is ' + m.title.length + ' characters');
      continue;
    }
    assert.ok(m.title.includes('en euros (' + earnings + ')'), p.path + ': ' + m.title);
    assert.ok(!/m[ií]nimo/i.test(m.title), p.path + ' still names the minimum wage: ' + m.title);
    assert.ok(m.title.length <= 65, p.path + ' title is ' + m.title.length + ' characters');
  }
});

test('a Spanish heading that already says "en" is not doubled', () => {
  const base = byPath.get('/es/salarios/polonia/');
  const m = build({ ...base, keyword: 'salario medio en polonia' });
  assert.ok(!m.refused);
  assert.ok(m.title.startsWith('Salario medio en Polonia en euros ('), m.title);
});

// German titles carry the year and the net and gross pay since
// tests/atlas-de-salary-title-figures.test.mjs; the figures are pinned there.
test('salary titles in other languages are unchanged', () => {
  const expected = {
    '/en/salaries/poland/': 'Average salary in Poland: gross, net and the minimum wage',
    '/de/gehaelter/polen/': 'Durchschnittsgehalt Polen ' + forCountry('PL').asOf + ': 1.591 € netto, 2.219 € brutto',
    '/fr/salaires/pologne/': 'Salaire moyen Pologne : brut, net et salaire minimum',
    '/it/stipendi/polonia/': 'Stipendio medio Polonia: lordo, netto e salario minimo',
    '/pl/wynagrodzenia/polska/': 'Średnie zarobki w Polsce: brutto, netto i płaca minimalna',
    '/nl/salarissen/spanje/': 'Gemiddeld salaris Spanje: bruto, netto en het minimumloon',
    '/pt/salarios/portugal/': 'Salario medio Portugal: bruto, líquido e salário mínimo',
  };
  for (const [path, title] of Object.entries(expected)) assert.equal(model(path).title, title, path);
});
