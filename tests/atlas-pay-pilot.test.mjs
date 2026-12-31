// The pay and cost pilot: every number in the copy comes from the data file or a stored
// Eurostat series, pages in one language differ from each other, and nothing about the
// published URL, title or description changes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildPilot, data, helpers, priceLevel } from '../scripts/atlas/pay-pilot/build.mjs';
import { modelText } from '../lib/atlas/schema.js';

const rows = buildPilot();
const grams = (m) => {
  const words = (m.sections.flatMap((s) => [s.heading || '', ...s.paragraphs]).join(' ') + ' ' + m.faq.map((q) => q.q + ' ' + q.a).join(' '))
    .toLowerCase().replace(/\d[\d.,\s\u00a0\u202f]*/g, '# ').match(/[\p{L}]+|#/gu);
  return new Set(words.slice(4).map((_, i) => words.slice(i, i + 5).join(' ')));
};

test('twelve published pages, six on pay and six on cost of living', () => {
  assert.equal(rows.length, 12);
  assert.equal(rows.filter((r) => r.after.family === 'work.country-salaries').length, 6);
  assert.equal(rows.filter((r) => r.after.family === 'cost-of-living.country').length, 6);
});

test('head, canonical, language cluster, H1 and breadcrumb stay as published', () => {
  for (const { path, before, after } of rows) {
    assert.equal(after.path, path);
    const { noindex, ...head } = after.head;
    assert.equal(noindex, true, path + ' is on trial, so it is not indexed');
    assert.deepEqual(head, before.head, path);
    assert.deepEqual(after.alternatePaths, before.alternatePaths, path);
    assert.equal(after.model.h1, before.model.h1, path);
    assert.deepEqual(after.model.breadcrumbs, before.model.breadcrumbs, path);
  }
});

test('the figure a published description promises is still on the page', () => {
  for (const { path, before, after } of rows) {
    const digits = (s) => s.replace(/(\d)[.,\s\u00a0\u202f](?=\d{3})/g, '$1').replace(/,/g, '.');
    const text = digits(modelText(after.model));
    for (const v of digits(before.head.description).match(/\d+(\.\d+)?/g).filter((x) => !['2025', '100'].includes(x))) {
      assert.ok(text.includes(v), path + ' lost ' + v);
    }
  }
});

test('the trial flag comes off without any other change', () => {
  const open = buildPilot({ noindex: false });
  rows.forEach((r, i) => {
    assert.deepEqual(open[i].after.head, r.before.head);
    assert.deepEqual(open[i].after.model, r.after.model);
  });
});

test('source data is complete and ordered as a distribution must be', () => {
  for (const k of ['all', 'women', 'men', 'manual', 'office', 'public']) {
    const [p10, p25, med, p75, p90, mean] = data.SE[k];
    assert.ok(p10 < p25 && p25 < med && med < p75 && p75 < p90 && med < mean, k);
  }
  const d = Object.values(data.FR.deciles);
  assert.ok(d.every((v, i) => i === 0 || v > d[i - 1]));
  assert.equal(data.FR.deciles['50'], data.FR.median);
  assert.equal(Object.keys(data.IE.counties).length, 26);
  assert.equal(Object.keys(data.PL.voivodeships).length, 16);
  for (const [mean, median] of Object.values(data.CZ.occupations)) assert.ok(mean > median);
  assert.ok(data.DK.women < data.DK.mean && data.DK.mean < data.DK.men);
  // Regional averages have to straddle the national one.
  const v = Object.values(data.PL.voivodeships);
  assert.ok(Math.min(...v) < data.PL.mean2025 && Math.max(...v) > data.PL.mean2025);
});

test('claims that rank or compare hold in the data', () => {
  const c = Object.entries(data.IE.counties).sort((a, b) => b[1] - a[1]).map(([k]) => k);
  assert.deepEqual([...c.slice(0, 4), c.at(-1)], ['Dublin', 'Kildare', 'Meath', 'Cork', 'Donegal']);
  assert.ok(data.IE.sectors.ict > 3 * data.IE.sectors.hospitality);
  const v = data.PL.voivodeships;
  assert.deepEqual(Object.keys(v).filter((k) => v[k] > data.PL.mean2025).sort(), ['dolnośląskie', 'mazowieckie', 'małopolskie'].sort());
  assert.equal(data.PL.medianSmall, data.PL.minimum2026);
  const all = JSON.parse(readFileSync(new URL('../data/atlas/sources/cost-of-living/normalized.json', import.meta.url), 'utf8')).countries;
  const ranked = Object.entries(all).filter(([, x]) => x.measures.A01?.unit === 'index-eu27-100').sort((a, b) => b[1].measures.A01.value - a[1].measures.A01.value);
  assert.deepEqual(ranked.slice(0, 2).map(([k]) => k), ['CH', 'IS']);
  assert.ok(priceLevel('IT', 'A0104') > priceLevel('ES', 'A0104'), 'housing is dearer in Italy than in Spain');
  const basket = Array.from({ length: 12 }, (_, i) => 'A01' + String(i + 1).padStart(2, '0'));
  assert.ok(basket.every((k) => priceLevel('NL', k) > priceLevel('ES', k)), 'nothing is cheaper in the Netherlands than in Spain');
  assert.deepEqual(basket.filter((k) => priceLevel('CY', k) > priceLevel('DE', k)), ['A0110'], 'only education is dearer in Cyprus than in Germany');
});

test('no broken value, no dash used as punctuation, no minus zero', () => {
  for (const { path, after } of rows) assert.doesNotMatch(modelText(after.model), /\$\{|undefined|NaN|null|Infinity|\u2014|-0\s?%/, path);
  assert.equal(helpers('en').n(-0.4), '0');
  assert.throws(() => helpers('en').n(undefined));
});

test('two pages in one language share less than a tenth of their text', () => {
  for (const a of rows) for (const b of rows) {
    if (a.path >= b.path || a.after.locale !== b.after.locale) continue;
    const x = grams(a.after.model); const y = grams(b.after.model);
    const shared = [...x].filter((g) => y.has(g)).length / Math.min(x.size, y.size);
    assert.ok(shared < 0.1, a.path + ' / ' + b.path + ' ' + shared.toFixed(3));
  }
});

test('tables are rectangular, links unique and every page names its sources', () => {
  for (const { path, after: { model: m } } of rows) {
    assert.ok(m.table.rows.every((r) => r.cells.length === m.table.head.length), path);
    assert.equal(new Set(m.links.map((l) => l.href)).size, 6, path);
    assert.ok(m.links.every((l) => l.href !== path && l.text), path);
    assert.ok(m.sources.length >= 2 && m.sources.every((s) => s.attribution && s.dataset.startsWith('https://')), path);
    assert.ok(m.cta.primary?.href, path);
  }
});

test('the export serves these records and keeps held-out URLs out of the sitemap', () => {
  const src = readFileSync(new URL('../scripts/atlas/export-cloudflare.mjs', import.meta.url), 'utf8');
  assert.match(src, /if \(payPilot\.has\(source\.path\)\) \{ add\(payPilot\.get\(source\.path\)\); continue; \}/);
  assert.match(src, /\.filter\(\(e\) => !heldOut\.has\(e\.url\)\)/);
  for (const { after } of rows) {
    assert.match(after.lastmod, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(after.head.og.image.url, after.head.twitter.image);
  }
});
