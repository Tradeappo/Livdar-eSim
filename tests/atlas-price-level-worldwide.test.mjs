// The price level of every country in the World Bank capture, by the one rule of
// scripts/atlas/ingest/worldbank-price-level.mjs. Before it, the latest value of each
// series was divided whatever its year, and Sudan was "the most expensive country in the
// world" at 2.15: 2025 prices over a 2022 exchange rate.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { priceLevel, priceLevels, MAX_AGE, TOLERANCE, MAX_STEP, EURO_CONVERSION, REASONS, CAPTURE } from '../scripts/atlas/ingest/worldbank-price-level.mjs';
import { ISO3_TO_ISO2 } from '../scripts/atlas/ingest/cost-of-living.mjs';
import { store } from '../lib/atlas/cost-of-living.js';
import { build } from '../lib/atlas/atlas-model.js';

const read = (rel) => JSON.parse(readFileSync(new URL('../' + rel, import.meta.url), 'utf8'));
const capture = read(CAPTURE);
const result = priceLevels(capture);
const pages = ['001', '002', '003', '004'].flatMap((c) => read('data/atlas/cohorts/cohort-' + c + '-pages.json').pages);
const LANGS = ['en', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'pl', 'ja'];

test('every country of the capture has a checked figure or a stated reason', () => {
  const all = Object.keys(capture.countries);
  assert.ok(all.length >= 200, all.length + ' countries');
  assert.equal(capture.providerUpdated, '2026-12-16');
  for (const iso3 of all) {
    const iso2 = ISO3_TO_ISO2[iso3];
    assert.ok(iso2, iso3);
    const stored = store().countries[iso2]?.measures.PRICE_LEVEL;
    const out = result.excluded[iso3];
    if (out) {
      assert.ok(REASONS.includes(out.reason) && out.detail, iso3);
      assert.equal(stored, undefined, iso3 + ' has a figure although: ' + out.detail);
      assert.deepEqual(store().withoutPriceLevel[iso2], out);
      continue;
    }
    const { value, year } = result.values[iso3];
    const y = capture.countries[iso3].years[year];
    assert.equal(stored.value, value, iso3);
    assert.equal(stored.observedAt, String(year), iso3);
    assert.ok(year >= result.newest - MAX_AGE, iso3 + ' ' + year);
    // One year for both series, one currency, and the same answer from the two GDP series.
    const ratio = (y.ppp / y.rate) * (EURO_CONVERSION[iso3] && value > 0.4 ? EURO_CONVERSION[iso3].factor : 1);
    assert.ok(Math.abs(ratio - value) < 1e-3, iso3);
    const gdp = y.gdpUsd / y.gdpPpp;
    assert.ok(Math.max(value / gdp, gdp / value) - 1 <= TOLERANCE + 1e-3, iso3 + ' ' + value + ' against ' + gdp);
    const b = capture.countries[iso3].years[year - 1];
    if (b?.ppp && b?.rate) assert.ok(Math.max((y.ppp / y.rate) / (b.ppp / b.rate), (b.ppp / b.rate) / (y.ppp / y.rate)) <= MAX_STEP, iso3);
  }
  assert.deepEqual(Object.keys(store().withoutPriceLevel).length + Object.keys(result.values).length, all.length);
});

test('the rule stops each kind of wrong figure', () => {
  const y = (ppp, rate, gdp) => ({ ppp, rate, gdpUsd: gdp ?? ppp / rate, gdpPpp: 1 });
  assert.equal(priceLevel('XXX', { 2024: y(1, 2), 2025: y(1, 2) }, 2025).value, 0.5);
  // The exchange rate stops in 2022: the 2025 factor is not divided by it.
  const r = priceLevel('XXX', { 2022: y(1, 2), 2025: { ppp: 9 } }, 2025);
  assert.deepEqual([r.reason, r.year], ['too-old', 2022]);
  assert.equal(priceLevel('XXX', { 2025: { ppp: 9 } }, 2025).reason, 'no-common-year');
  assert.equal(priceLevel('XXX', { 2025: y(1, 2, 0.05) }, 2025).reason, 'currency');
  assert.equal(priceLevel('XXX', { 2025: { ppp: 1, rate: 2 } }, 2025).reason, 'currency');
  assert.equal(priceLevel('XXX', { 2024: y(1, 4), 2025: y(1, 2) }, 2025).reason, 'break');
  assert.equal(priceLevel('XXX', { 2025: y(3, 1) }, 2025).reason, 'range');
  assert.equal(priceLevel('BGR', { 2025: y(1, 4, 0.489) }, 2025).value, 0.489);
});

test('no page lists a country without a figure, and the world lists say why', () => {
  const out = new Set(Object.keys(store().withoutPriceLevel));
  for (const p of pages) {
    if (p.family === 'cost-of-living.country') assert.ok(!out.has(p.entity), p.path);
    for (const r of p.tool?.unit === 'ratio-us-1' ? p.tool.rows : []) assert.ok(!out.has(r.iso2), p.path + ' ' + r.iso2);
  }
  const n = Object.keys(result.values).length;
  for (const entity of ['cheapest-countries', 'most-expensive-countries']) for (const language of LANGS) {
    const m = build({ family: 'rankings.index', entity, language, market: null, keyword: null });
    assert.equal(m.table.rows.length, n);
    const names = [...out].map((iso2) => new Intl.DisplayNames([language], { type: 'region' }).of(iso2));
    const shown = m.table.rows.map((r) => r.cells[1]);
    assert.ok(m.faq[0].a.includes(String(out.size)), language);
    assert.ok(names.filter((x) => m.faq[0].a.includes(x)).length >= out.size - 3, language + ': ' + m.faq[0].a);
    for (const x of names) assert.ok(!shown.includes(x), language + ' ' + x);
    // The years of the list are the years of its rows.
    const years = [...new Set(m.table.rows.map((r) => r.cells[3]))].sort();
    assert.equal(m.facts.at(-1).value, years[0] + '-' + years.at(-1));
    for (const x of years) assert.ok(m.paragraphs[2].includes(x), language + ' ' + x);
    assert.ok(!/195|199/.test(JSON.stringify([m.description, m.paragraphs, m.faq])), language);
  }
  for (const p of pages.filter((x) => x.family === 'rankings.index' && x.entity !== 'cheapest-countries-europe')) {
    const m = build({ family: p.family, entity: p.entity, language: p.locale, market: p.market, keyword: p.keyword });
    assert.deepEqual([p.description, p.paragraphs, p.faq, p.table.rows], [m.description, m.paragraphs, m.faq, m.table.rows], p.path);
  }
});
