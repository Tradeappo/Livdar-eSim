// The English cost of living pages are served from the stored page models in
// data/atlas/cohorts/cohort-00N-pages.json, not rebuilt at request time. These
// tests keep the stored title and description of those pages equal to what the
// generator produces now (#67), within the lengths a search result shows, and
// pin everything else in the two cohort files so that a materialisation of the
// generator's titles cannot also carry an unreviewed rebuild of other fields.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { build } from '../lib/atlas/atlas-model.js';

const ROOT = new URL('../', import.meta.url);
const read = (rel) => JSON.parse(readFileSync(new URL(rel, ROOT), 'utf8'));
const COHORTS = ['001', '002'];
const isTarget = (path) => path.startsWith('/en/cost-of-living/');

// Expected number of English cost of living pages per cohort.
const EXPECTED = { '001': 20, '002': 10 };

// sha256 over every stored page in order, with title and description of the
// English cost of living pages blanked. Any change to another page, or to any
// other field of these pages, changes the hash. Regenerate deliberately when a
// reviewed rebuild of the cohort is intended.
const FROZEN = {
  '001': 'ebbb9a7a9fcd7f39a71c68d2aab73bca127bfd47b3dbfd6a09e9dc30801ce5f7',
  '002': '8c7b6518de2c60b57c98dd9bde18c427858cb448a73c5ada29c89351def72cb7',
};

for (const c of COHORTS) {
  const cohort = read('data/atlas/cohorts/cohort-' + c + '.json');
  const stored = read('data/atlas/cohorts/cohort-' + c + '-pages.json').pages;
  const byPath = new Map(stored.map((p) => [p.path, p]));
  const targets = cohort.pages.filter((p) => isTarget(p.path));

  test('cohort ' + c + ': stored English cost of living title and description match the generator', () => {
    assert.equal(targets.length, EXPECTED[c]);
    for (const page of targets) {
      const m = build({ ...page, cohort: page.cohort || c }, { now: new Date() });
      assert.ok(!m.refused, page.path + ' refused: ' + m.refused);
      const s = byPath.get(page.path);
      assert.ok(s, page.path + ' missing from the stored models');
      assert.equal(s.title, m.title, page.path + ' title');
      assert.equal(s.description, m.description, page.path + ' description');
      assert.equal(s.h1, m.h1, page.path + ' h1');
    }
  });

  test('cohort ' + c + ': English cost of living titles and descriptions fit a search result', () => {
    const rows = stored.filter((p) => isTarget(p.path));
    assert.equal(rows.length, EXPECTED[c]);
    for (const p of rows) {
      assert.ok(p.title.length <= 60, p.path + ' title is ' + p.title.length + ' characters');
      assert.ok(p.description.length <= 160, p.path + ' description is ' + p.description.length + ' characters');
    }
  });

  test('cohort ' + c + ': nothing else in the stored models changed', () => {
    const h = createHash('sha256');
    for (const p of stored) {
      h.update(JSON.stringify(isTarget(p.path) ? { ...p, title: null, description: null } : p));
      h.update('\n');
    }
    assert.equal(stored.length, 250);
    assert.equal(h.digest('hex'), FROZEN[c]);
  });
}
