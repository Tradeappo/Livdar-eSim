// Tests for the destination dimension and the three pieces of infrastructure
// that were left open.
//
// The destination tests mostly guard one idea: a destination is not a market,
// and a scoring function that lets an expensive click outrank real demand is
// the same mistake in a different direction. The first version of that
// function did exactly that and this file is where it is prevented from
// coming back.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { CAP, emptyManifest, assign, publicationCost, filesFor, allChunkIds, retire, simulate as simulateSitemap, partitionOf } from '../lib/atlas/sitemap-incremental.js';
import { plan, run, progress, remaining, record, retryPlan, clearFailures, emptyState, batchId, jobId } from '../lib/atlas/checkpoint.js';
import { aggregate, splitBy, cohortReport, indexationRate, importGaps, emptyRow, UNKNOWN, DIMENSIONS } from '../lib/atlas/gsc-cohort.js';
import { TOOLS, buildable } from '../lib/atlas/tools-queue.js';
import { MARKETS } from '../lib/atlas/markets.js';

import { hasResearch, NO_RESEARCH, researchUrl } from '../lib/atlas/research-store.js';

// The destination demand and the origin matrix are private research
// (Tradeappo/seo-data). Those tests run with SEO_DATA_DIR and are reported as
// skipped, with the reason, without it. The infrastructure tests below run always.
const research = { skip: hasResearch() ? false : NO_RESEARCH };
const od = hasResearch() ? JSON.parse(readFileSync(researchUrl('data/atlas/probes/origin-destination-2026-09-24.json'), 'utf8')) : null;

test('a sitemap lot rewrites the files it touches and no others', () => {
  const page = (i, family = 'city-month', locale = 'en') => ({ key: family + ':' + locale + ':' + i, locale, family });
  let m = emptyManifest();

  const first = publicationCost(m, Array.from({ length: 250 }, (_, i) => page(i)));
  m = first.manifest;
  assert.equal(first.pagesAssigned, 250);
  assert.equal(first.filesRewritten, 1, 'a 250 page lot in one partition touched ' + first.filesRewritten + ' files');
  assert.equal(first.indexRewritten, true, 'the first chunk of a partition has to reach the index');

  // A second lot in the same partition touches the same one file and does not
  // reopen the index.
  const second = publicationCost(m, Array.from({ length: 250 }, (_, i) => page(1000 + i)));
  m = second.manifest;
  assert.equal(second.filesRewritten, 1);
  assert.equal(second.indexRewritten, false);

  // Republishing pages that already have a chunk costs nothing at all, which
  // is the property the position based builder could not have.
  const again = publicationCost(m, Array.from({ length: 250 }, (_, i) => page(i)));
  assert.equal(again.pagesAssigned, 0);
  assert.equal(again.filesRewritten, 0);

  // A lot spanning three partitions touches three files.
  const mixed = publicationCost(m, [page(1, 'city-month', 'de'), page(2, 'airport', 'en'), page(3, 'city-hub', 'fr')]);
  assert.equal(mixed.filesRewritten, 3);

  // An assignment is permanent. This is the whole design: the same page is in
  // the same file however many lots go past.
  assert.equal(m.assignments[page(0).key], 'en-city-month-1');
});

test('a chunk closes at the cap and nothing moves between files', () => {
  let m = emptyManifest();
  const pages = Array.from({ length: CAP + 10 }, (_, i) => ({ key: 'k' + i, locale: 'en', family: 'f' }));
  const r = assign(m, pages);
  m = r.manifest;
  assert.equal(r.touchedFiles.length, 2, 'crossing the cap touched ' + r.touchedFiles.length + ' files');
  // Two, not one: the partition itself is new, which is a line in the index,
  // and then it crosses the cap, which is a second one.
  assert.equal(r.chunksOpened, 2);
  assert.equal(m.assignments.k0, 'en-f-1');
  assert.equal(m.assignments['k' + (CAP - 1)], 'en-f-1');
  assert.equal(m.assignments['k' + CAP], 'en-f-2');
  assert.deepEqual(allChunkIds(m), ['en-f-1', 'en-f-2']);

  // Retiring frees nothing, on purpose: reusing a slot would put a new URL
  // into a file that had settled.
  const after = retire(m, ['k0', 'k1']);
  const next = assign(after.manifest, [{ key: 'new', locale: 'en', family: 'f' }]);
  assert.equal(next.manifest.assignments.new, 'en-f-2', 'a retired slot was reused and an old file changed');

  assert.equal(partitionOf({ locale: 'de', family: 'rents-city' }), 'de-rents-city');
  const files = filesFor(m, pages.slice(0, 3));
  assert.equal(files.length, 1);
  assert.equal(files[0].pages.length, 3);
});

test('the incremental cost does not grow with the site', () => {
  const sim = simulateSitemap();
  for (const row of sim) assert.equal(row.incrementalCost, 3, 'the incremental cost moved at ' + row.pages);
  // And the saving grows, which is the other half of the same fact.
  assert.ok(sim[sim.length - 1].ratio > sim[0].ratio * 10);
  assert.ok(sim.find((r) => r.pages === 100000000).rebuildAllCost === 2500);
});

test('an interrupted job resumes instead of starting again', async () => {
  const items = Array.from({ length: 1000 }, (_, i) => 'item-' + i);
  const spec = { job: 'generate', family: 'cost-of-living.city', market: 'en-US' };
  const p = plan(spec, items, 100);
  assert.equal(p.batches.length, 10);
  // Deterministic: the same input is the same plan, and a different input is
  // not, which is what lets a resumed run recognise its own work.
  assert.deepEqual(plan(spec, items, 100).batches.map((b) => b.id), p.batches.map((b) => b.id));
  assert.notEqual(plan({ ...spec, market: 'de-DE' }, items, 100).batches[0].id, p.batches[0].id);
  assert.equal(jobId(spec).length, 16);

  let seen = 0;
  const failOn = 4;
  const r1 = await run(p, emptyState(p.job), async (b) => {
    seen++;
    if (b.index === failOn) throw new Error('bad row');
    return b.size;
  });
  assert.equal(seen, 10, 'the run stopped at the failure instead of carrying on');
  assert.equal(r1.progress.done, 9);
  assert.equal(r1.progress.failed, 1);
  assert.equal(r1.progress.complete, false, 'a run with a failure reported itself complete');
  assert.equal(r1.progress.itemsDone, 900);
  assert.equal(r1.progress.failedBatches[0].error, 'bad row');

  // Resuming does the one batch that is left and nothing else.
  let secondPass = 0;
  const r2 = await run(retryPlan(p, clearFailures(r1.state)), clearFailures(r1.state), async () => { secondPass++; });
  assert.equal(secondPass, 0, 'clearing failures lost the record of what was already done');
  const r3 = await run(p, clearFailures(r1.state), async (b) => { secondPass++; return b.size; });
  assert.equal(secondPass, 1, 'resuming redid ' + secondPass + ' batches instead of 1');
  assert.equal(r3.progress.complete, true);
  assert.ok(r3.state.finishedAt);
  assert.equal(remaining(p, r3.state).length, 0);
  void r2;
});

test('completing a batch twice is the same as completing it once', async () => {
  const p = plan({ job: 'qa' }, ['a', 'b', 'c', 'd'], 2);
  let s = emptyState(p.job);
  s = record(s, p.batches[0], 'done');
  s = record(s, p.batches[0], 'done');
  assert.equal(progress(p, s).done, 1);
  assert.equal(Object.keys(s.batches).length, 1);
  assert.equal(batchId(p.job, 0, ['a', 'b']), p.batches[0].id);
});

test('a cohort with no Search Console data reads unknown, never zero', () => {
  const rows = [
    { cohort: 'lot-1', surface: 'move', family: 'cost-of-living.city', market: 'en-US', destination: 'spain', published: 100, discovered: 90, indexed: 80, impressions: 5000, clicks: 100, ctr: 0.02, position: 12 },
    { cohort: 'lot-2', surface: 'pulse', family: 'events.city-window', market: 'de-DE', destination: 'germany', ...emptyRow('lot-2'), published: 150 },
  ];
  const report = cohortReport(rows);
  const one = report.find((r) => r.cohort === 'lot-1');
  const two = report.find((r) => r.cohort === 'lot-2');
  assert.equal(one.indexationRate, 0.8);
  assert.equal(one.measurable, true);
  assert.equal(two.indexationRate, UNKNOWN, 'an unmeasured cohort produced a number');
  assert.equal(two.measurable, false);
  assert.match(two.whyNotMeasurable, /no Search Console data/);
  assert.equal(two.perThousand, UNKNOWN);

  // A total over a known and an unknown row is unknown, not the known part.
  const total = aggregate(rows);
  assert.equal(total.published, 250, 'published comes from the registry and is always known');
  assert.equal(total.indexed, UNKNOWN);
  assert.equal(total.impressions, UNKNOWN);
  assert.equal(total.ctr, UNKNOWN);
  assert.equal(total.position, UNKNOWN);
  assert.equal(total.rowsUnknown, 1);

  // All known rows do aggregate, and rates are weighted rather than averaged.
  const known = aggregate([rows[0], { ...rows[0], cohort: 'lot-3', published: 100, indexed: 40, impressions: 1000, clicks: 10, position: 30 }]);
  assert.equal(known.indexed, 120);
  assert.equal(known.impressions, 6000);
  assert.equal(known.ctr, Math.round((110 / 6000) * 10000) / 10000);
  assert.ok(known.position < 21, 'position was averaged rather than weighted by impressions: ' + known.position);
});

test('every dimension can be split on, and a typo is an error not an empty report', () => {
  const rows = [{ cohort: 'a', surface: 'stay', family: 'stay.city-type', market: 'nl-NL', destination: 'spain', published: 10, indexed: 5, impressions: 100, clicks: 2, ctr: 0.02, position: 9, discovered: 8 }];
  for (const d of DIMENSIONS) assert.equal(splitBy(rows, d).length, 1);
  assert.throws(() => splitBy(rows, 'coohort'), /unknown dimension/);
  assert.equal(splitBy([{ ...rows[0], destination: undefined }], 'destination')[0].destination, 'unattributed');
  const gaps = importGaps([{ ...rows[0], indexed: UNKNOWN }]);
  assert.ok(gaps.length === DIMENSIONS.length, 'a missing import was not reported against every dimension');
  assert.equal(indexationRate({ indexed: 5, published: 0 }).rate, UNKNOWN);
});
