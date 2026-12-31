// Eurostat licenses its figures for commercial reuse for EU, EFTA and candidate
// countries only. The United States, Japan and the United Kingdom are in the same
// table and stay out: they run on the World Bank ratio, CC BY 4.0.
//
// The correction covers exactly the pages in tests/fixtures/eurostat-reuse-pages.json.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { store, neighbours, LEFT_EUROSTAT } from '../lib/atlas/cost-of-living.js';
import { compare } from '../lib/atlas/tools/cost-of-living.js';
import { priceRows } from '../lib/atlas/tool-spec.js';
import { EUROSTAT_REUSABLE } from '../scripts/atlas/ingest/cost-of-living.mjs';

const read = (rel) => JSON.parse(readFileSync(new URL('../' + rel, import.meta.url), 'utf8'));
const FIXED = read('tests/fixtures/eurostat-reuse-pages.json');
const fixed = new Set(FIXED);
// Corrected later, for the lev and euro mix-up in the World Bank ratio of Bulgaria.
const bulgaria = new Set(read('tests/fixtures/bulgaria-price-level-pages.json'));
const pages = ['001', '002'].flatMap((c) => read('data/atlas/cohorts/cohort-' + c + '-pages.json').pages);

test('the store holds Eurostat figures for licensed countries only', () => {
  for (const x of ['US', 'JP', 'UK', 'GB', 'CA']) assert.ok(!EUROSTAT_REUSABLE.has(x), x);
  for (const [iso2, c] of Object.entries(store().countries)) {
    const eurostat = Object.values(c.measures).some((r) => r.source === 'Eurostat');
    if (eurostat) assert.ok(EUROSTAT_REUSABLE.has(iso2) || iso2 === 'GR', iso2);
  }
  for (const iso2 of LEFT_EUROSTAT) assert.deepEqual(Object.keys(store().countries[iso2].measures), ['PRICE_LEVEL'], iso2);
});

test('the three countries stay comparable with Europe, on the World Bank ratio', () => {
  const m = store().countries;
  const c = compare('US', 'DE', { income: 1000 });
  assert.equal(c.ok, true);
  assert.equal(c.unit, 'ratio-us-1');
  assert.equal(c.b.value, m.DE.measures.PRICE_LEVEL.value);
  assert.deepEqual(c.attribution, ['World Bank']);
  assert.equal(c.widestGaps, undefined);
  // Every country the World Bank measures is in the picker of an American page.
  const rows = priceRows('ratio-us-1', 'en');
  assert.equal(rows.length, 185);
  for (const iso2 of ['US', 'JP', 'GB', 'DE', 'BR']) assert.ok(rows.some((r) => r.iso2 === iso2), iso2);
  assert.equal(neighbours('JP').of, 185);
});

test('the corrected pages carry none of the withdrawn figures', () => {
  assert.equal(fixed.size, 91);
  const docs = pages.filter((p) => fixed.has(p.path));
  assert.equal(docs.length, 91);
  for (const p of docs) {
    if (p.tool?.unit === 'index-eu27-100') assert.ok(!p.tool.rows.some((r) => LEFT_EUROSTAT.has(r.iso2)), p.path);
    if (LEFT_EUROSTAT.has(p.entity)) {
      assert.deepEqual(p.sources.map((s) => s.source), ['World Bank'], p.path);
      assert.equal(p.table.rows.length, 1, p.path);
    }
    // 143.4, 128.2 and 88.8 beside the country's name, the way a neighbour is written.
    const prose = JSON.stringify([p.paragraphs, p.sections]);
    assert.ok(!/(128[.,]2|143[.,]4|88[.,]8)/.test(prose) || !/(United Kingdom|Reino Unido|United States|Japan|Japon|Japón|Japão|Giappone|Regno Unito|Vereinigte)/.test(prose), p.path);
  }
});

test('no other stored page changed', () => {
  const h = createHash('sha256');
  for (const p of pages) if (!fixed.has(p.path) && !bulgaria.has(p.path)) h.update(JSON.stringify(p) + '\n');
  // Re-pinned for the public holiday pages of 2027 and the text of the links to them.
  // Re-pinned for the worldwide price level rule (2026-12-31).
  // Re-pinned for the French spelling fixes (2026-12-31).
  // Re-pinned for the districts inside each city (2026-12-31).
  // Re-pinned for the Eurostat price levels revised on 2026-12-17.
  // 31 December 2026: pages about one country or city link to each other, no eSIM call to action
  // 31 December 2026: titles and first sentences with figure, year and source; best time on every city
  // 31 December 2026: best-time pages on the longer rain scale, one Swiss holiday name.
  assert.equal(h.digest('hex'), 'c0981a23005ebacb8902a5f3096be67362f78bd1933d9bed4c77bebb8a93ede2');
});

test('the country finders on the ratio open with an answer and count comfortable months', () => {
  const finders = pages.filter((p) => fixed.has(p.path) && p.tool?.mode === 'filter' && p.tool.unit === 'ratio-us-1');
  assert.equal(finders.length, 6);
  for (const p of finders) {
    const rows = p.tool.rows;
    const level = Math.round(rows[Math.floor(rows.length / 2)].value * 20) / 20;
    assert.ok(rows.filter((r) => r.value <= level && (r.comfortable == null || r.comfortable >= 6)).length >= 12, p.path);
    assert.ok(new Set(rows.map((r) => r.comfortable)).size > 5, p.path + ' has the same number of months everywhere');
  }
});
