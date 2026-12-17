import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { run } from '../scripts/atlas/cohort-qa.mjs';
import { eligiblePages } from '../lib/atlas/eligibility-pages.js';

const cohort = JSON.parse(readFileSync(new URL('../data/atlas/cohorts/cohort-001.json', import.meta.url), 'utf8'));

test('the cohort is exactly the size it claims and every page is eligible', () => {
  assert.equal(cohort.pages.length, cohort.target);
  assert.equal(cohort.shortfall, 0);
  assert.deepEqual(cohort.duplicates, []);
  assert.deepEqual(cohort.withoutPath, []);

  // Every page in the manifest is still resolvable as an eligible page. If a
  // source goes away or a measurement is withdrawn, this is the assertion
  // that notices before a publication run does.
  const eligible = new Set(eligiblePages().pages.map((p) => [p.family, p.entity, p.market].join('|')));
  for (const p of cohort.pages) {
    assert.ok(eligible.has([p.family, p.entity, p.market].join('|')), p.family + '/' + p.entity + '/' + p.market + ' is in the cohort and is no longer eligible');
  }
});

test('every cohort QA check passes on the manifest that would be published', () => {
  const r = run();
  assert.equal(r.pages, r.expected, 'some pages did not build');
  assert.equal(r.failureCount, 0, 'QA failures: ' + JSON.stringify(r.failures.slice(0, 5)));
  assert.equal(r.pass, true);
  assert.equal(r.links.orphans, 0);
  assert.ok(r.links.minInbound >= 2);
  // The checks are listed in the report so that a check being removed is as
  // visible as a check failing.
  for (const c of ['provenance', 'no long dashes', 'hreflang reciprocal', 'near duplicate', 'no orphans', 'word floor', 'freshness']) {
    assert.ok(r.checks.includes(c), 'the QA report no longer runs ' + c);
  }
  assert.equal(r.similarity.pairsOverThreshold, 0);
});
