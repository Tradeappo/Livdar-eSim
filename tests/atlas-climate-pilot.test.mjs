// The climate pilot: numbers in the copy come from the table, pages differ from each
// other, and nothing about the published URL changes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPilot, daylight, rewrittenModels, REWRITTEN_AT } from '../scripts/atlas/climate-pilot/build.mjs';
import { modelText } from '../lib/atlas/schema.js';

const rows = buildPilot();
const grams = (m) => {
  const words = (m.sections.flatMap((s) => [s.heading || '', ...s.paragraphs]).join(' ') + ' ' + m.faq.map((q) => q.q + ' ' + q.a).join(' '))
    .toLowerCase().replace(/\d[\d.,]*/g, '#').match(/[\p{L}]+|#/gu);
  return new Set(words.slice(4).map((_, i) => words.slice(i, i + 5).join(' ')));
};

test('station data is complete and plausible', () => {
  for (const { slug, st } of rows) {
    assert.equal(st.tmean.length, 12, slug); assert.equal(st.precipMm.length, 12, slug);
    assert.ok(st.tmean.every((v) => v > -40 && v < 45) && st.precipMm.every((v) => v >= 0), slug);
  }
});

test('the URL, canonical, language cluster and breadcrumb stay as published', () => {
  for (const { before, after } of rows) {
    assert.equal(after.path, before.path);
    assert.equal(after.head.canonical, before.head.canonical);
    assert.deepEqual(after.head.hreflang, before.head.hreflang);
    assert.deepEqual(after.model.breadcrumbs, before.model.breadcrumbs);
  }
});

test('titles and descriptions fit and are unique', () => {
  for (const { slug, after } of rows) {
    assert.ok(after.head.title.length <= 60, slug + ' title');
    assert.ok(after.head.description.length >= 90 && after.head.description.length <= 160, slug + ' description');
  }
  assert.equal(new Set(rows.map((r) => r.after.head.title)).size, rows.length);
});

test('no leftover of the old source or a broken value', () => {
  for (const { slug, after } of rows) assert.doesNotMatch(modelText(after.model), /NASA POWER|undefined|NaN|null|\u2014/, slug);
});

test('two pages in one language share less than a quarter of their text', () => {
  for (const a of rows) for (const b of rows) {
    if (a.slug >= b.slug || a.st.locale !== b.st.locale) continue;
    const x = grams(a.after.model); const y = grams(b.after.model);
    const shared = [...x].filter((g) => y.has(g)).length / Math.min(x.size, y.size);
    assert.ok(shared < 0.25, a.slug + ' / ' + b.slug + ' ' + shared.toFixed(2));
  }
});

test('links are the nearest published pages in the same language', () => {
  for (const { slug, st, after } of rows) {
    assert.equal(after.model.links.length, 6, slug);
    assert.ok(after.model.links.every((l) => l.href.startsWith('/' + st.locale + '/') && l.href !== after.path), slug);
  }
});

test('daylight matches known values', () => {
  assert.ok(Math.abs(daylight(51.5, 6) - 16.6) < 0.2); // London, mid June
  assert.ok(Math.abs(daylight(0, 3) - 12.1) < 0.1); // the equator
});

test('the export serves the rewritten model for exactly these pages, with a real lastmod', () => {
  const map = rewrittenModels();
  assert.deepEqual([...map.keys()].sort(), rows.map((r) => r.after.path).sort());
  for (const { after } of rows) assert.deepEqual(map.get(after.path), after.model);
  assert.equal(new Date(REWRITTEN_AT).toISOString(), REWRITTEN_AT);
});
