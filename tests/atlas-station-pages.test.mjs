import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { corrected, REVISED_AT, FIELDS } from '../scripts/atlas/apply-station-weather.mjs';
import { pages } from '../lib/atlas/serve-pages.js';
import { allHubs, hubModel } from '../lib/atlas/country-hubs.js';
import { idFor, sitemapEntries } from '../lib/atlas/sitemap-pages.js';

const published = ['001', '002', '003', '004'].flatMap((n) => JSON.parse(readFileSync(new URL('../data/atlas/cohorts/cohort-' + n + '-pages.json', import.meta.url), 'utf8')).pages);
const served = new Map(pages().map((p) => [p.path, p]));
const revised = published.filter((p) => served.get(p.path)?.revisedAt);

test('the shards serve every published page, corrected only where the figures were far off', () => {
  assert.equal(served.size, published.length);
  assert.equal(revised.length, 678);
  for (const row of published) {
    const now = served.get(row.path);
    if (!now.revisedAt) { assert.deepEqual(now, row, row.path); continue; }
    assert.equal(row.family, 'weather.city-month');
    for (const k of Object.keys(row)) if (!FIELDS.includes(k)) assert.deepEqual(now[k], row[k], row.path + ' ' + k);
    assert.equal(now.facts[3].value, '1991-2020', row.path);
  }
});

test('correcting twice gives the same page', () => {
  for (const row of revised.filter((_, i) => i % 50 === 0)) assert.deepEqual(corrected(corrected(row)), corrected(row), row.path);
});

test('the sitemap dates corrected pages, and only those, with the revision', () => {
  for (const id of new Set(revised.map((p) => idFor(p.locale, p.surface, p.cohort)))) {
    for (const e of sitemapEntries(id, { absolute: (p) => p })) {
      const isNew = new Date(e.lastModified).toISOString() === REVISED_AT;
      assert.equal(isNew, Boolean(served.get(e.url).revisedAt), e.url);
    }
  }
});

test('a country table names every period its cities use', () => {
  let mixed = 0;
  for (const [lang, byIso] of Object.entries(allHubs())) for (const hub of Object.values(byIso)) {
    const m = hubModel(lang, hub);
    const periods = new Set(hub.cities.map((p) => p.facts[3].value));
    for (const y of periods) assert.ok(m.intro.includes(y), hub.path + ' ' + y);
    if (periods.size > 1) mixed += 1;
    assert.ok(m.title.length <= 75, hub.path);
  }
  assert.ok(mixed > 0);
});
