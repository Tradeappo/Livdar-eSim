// The pages about one country (what it costs, what it pays, when to go, its holidays, its
// rents) and the pages about one city link to each other, whatever cohort each is in.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { placeIndex, withPlaceLinks } from '../lib/atlas/atlas-links.js';

const pages = ['001', '002', '003', '004'].flatMap((n) => JSON.parse(readFileSync(new URL('../data/atlas/cohorts/cohort-' + n + '-pages.json', import.meta.url), 'utf8')).pages);
const places = placeIndex(pages);

test('every page about a place links to the other pages about it', () => {
  let checked = 0;
  for (const [key, list] of places) {
    if (!key.includes('|country|')) continue;
    for (const p of list) for (const q of list) {
      if (p === q) continue;
      checked++;
      assert.ok(p.links.some((l) => l.href === q.path), p.path + ' does not link to ' + q.path);
    }
  }
  assert.ok(checked >= 200, 'only ' + checked + ' pairs checked');
  for (const p of pages.filter((x) => x.family === 'neighbourhoods.city-where-to-stay')) {
    const same = places.get(p.locale + '|city|' + p.entity).filter((q) => q !== p).slice(0, 4);
    for (const q of same) assert.ok(p.links.some((l) => l.href === q.path), p.path + ' does not link to ' + q.path);
  }
});

test('stored links are what the generator gives, without repeats or a link to the page itself', () => {
  for (const p of pages) {
    assert.deepEqual(p.links, withPlaceLinks(p, p.links, places), p.path);
    const hrefs = p.links.map((l) => l.href);
    assert.equal(new Set(hrefs).size, hrefs.length, p.path + ' links twice to one page');
    assert.ok(!hrefs.includes(p.path), p.path + ' links to itself');
  }
});
