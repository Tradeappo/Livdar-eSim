// The World Bank publishes the PPP conversion factor of Bulgaria in euros and its
// exchange rate in leva. Dividing one by the other gave 0.2338 and put Bulgaria
// ninth among the cheapest countries of the world. In one currency it is 0.4573.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { store } from '../lib/atlas/cost-of-living.js';
import { build } from '../lib/atlas/atlas-model.js';
import { run } from '../scripts/atlas/ingest/cost-of-living.mjs';

const read = (rel) => JSON.parse(readFileSync(new URL('../' + rel, import.meta.url), 'utf8'));
const PAGES = read('tests/fixtures/bulgaria-price-level-pages.json');
const listed = new Set(PAGES);
const LEVA_PER_EURO = 1.95583;
const cohort = (c) => read('data/atlas/cohorts/cohort-' + c + '-pages.json').pages;
const pages = ['001', '002', '003', '004'].flatMap(cohort);

test('the price level of Bulgaria is in one currency, with the conversion on record', () => {
  // From the two published series: euros per international dollar, leva per US dollar.
  const y = read('data/atlas/sources/cost-of-living/worldbank-price-level-series.json').countries.BGR.years['2025'];
  assert.equal(Math.round((y.ppp / y.rate) * 1e4) / 1e4, 0.2338);
  assert.equal(Math.round((y.ppp * LEVA_PER_EURO / y.rate) * 1e4) / 1e4, 0.4573);
  const r = store().countries.BG.measures.PRICE_LEVEL;
  assert.equal(r.value, 0.4573);
  assert.equal(r.source, 'World Bank');
  assert.match(r.derivation, /1\.95583/);
  // The stored file is what the ingest produces, at the clock it was written with.
  const again = run({ now: new Date(store().generatedAt) });
  assert.deepEqual(JSON.parse(JSON.stringify(again)), read('data/atlas/sources/cost-of-living/normalized.json'));
});

test('no stored page carries the wrong value', () => {
  assert.equal(PAGES.length, 18);
  for (const p of pages) assert.ok(!JSON.stringify(p).includes('0.2338'), p.path);
  for (const p of pages) {
    const row = p.tool?.unit === 'ratio-us-1' ? p.tool.rows.find((r) => r.iso2 === 'BG') : null;
    if (!row) continue;
    assert.equal(row.value, 0.4573, p.path);
    if (p.tool.mode === 'filter') {
      const v = p.tool.rows.map((r) => r.value);
      assert.deepEqual(v, [...v].sort((a, b) => a - b), p.path);
    }
  }
});

test('Bulgaria is not among the fifty cheapest in nine languages', () => {
  const lists = pages.filter((p) => p.family === 'rankings.index' && p.entity === 'cheapest-countries');
  assert.equal(lists.length, 9);
  for (const p of lists) {
    assert.ok(listed.has(p.path), p.path);
    assert.ok(!/Bulgari|Bulgarije|Bułgari|ブルガリア|Bulgarie|Bulgária/.test(JSON.stringify([p.title, p.description, p.paragraphs, p.sections, p.faq])), p.path);
    const model = build({ family: p.family, entity: p.entity, language: p.locale, market: p.market });
    assert.deepEqual(p.table.rows, model.table.rows, p.path);
    const row = p.table.rows.find((r) => /^(Bulgari|Bulgarije|Bułgari|ブルガリア|Bulgarie|Bulgária)/.test(r.cells[1]));
    assert.ok(Number(row.cells[0]) > 50, p.path);
    assert.match(row.cells[2], /^0[.,]46$/);
  }
});
