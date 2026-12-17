// The monitoring join, and the internal link graph under it.
//
// The join's job is to make one question answerable: which pages carry demand
// and have nothing to show for it. That needs demand and Google's numbers in
// the same row, and it needs a missing Google number to read as "we do not
// know" rather than "zero", because those lead to opposite decisions. These
// tests hold that distinction and the graph the join depends on.

import test from 'node:test';
import assert from 'node:assert/strict';
import { build, newestImport, DEMAND_PROVEN, UTILITY_PROVEN, COHORT_SPECS } from '../scripts/atlas/atlas-monitor.mjs';
import { report as internalLinks, graph } from '../scripts/atlas/internal-links.mjs';
import { MANIFESTS } from '../lib/atlas/serve-pages.js';
import { readFileSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { hasResearch, NO_RESEARCH } from '../lib/atlas/research-store.js';

// Tests marked `research` read the private keyword, SERP or competitor research
// (Tradeappo/seo-data, data-research/atlas-raw). They run in full with
// SEO_DATA_DIR set and are reported as skipped, with the reason, without it.
const research = { skip: hasResearch() ? false : NO_RESEARCH };

const ROOT = new URL('../', import.meta.url);
const pages = MANIFESTS.flatMap((m) => JSON.parse(readFileSync(new URL(m, ROOT), 'utf8')).pages || []);

test('the graph covers every published page and invents none', () => {
  const g = graph();
  assert.equal(g.pages.length, pages.length);
  assert.equal(g.incoming.size, pages.length);
  assert.equal(g.outgoing.size, pages.length);
});

test('no Atlas page is orphaned', () => {
  // Every page must be reachable by an internal link from another page, not
  // only from a sitemap. A sitemap entry is a hint; a link is a path.
  const r = internalLinks({});
  const orphans = r.rows.filter((x) => x.in === 0).map((x) => x.path);
  assert.deepEqual(orphans, [], orphans.length + ' orphaned pages');
});

test('an anchor href is not counted as a link to a page', () => {
  // Tool call to action hrefs are `#salary-calculator` and similar. Counting
  // those as internal links would inflate every tool page's incoming count.
  const g = graph();
  for (const [, hrefs] of g.outgoing) {
    for (const h of hrefs) assert.ok(!h.startsWith('#'), 'anchor counted as a link: ' + h);
  }
});

test('the join produces one row per published page', () => {
  const r = build({});
  assert.equal(r.rows.length, pages.length);
  assert.equal(new Set(r.rows.map((x) => x.path)).size, pages.length);
});

test('no import at all reads as unknown, never as zero', () => {
  // "No impressions recorded" and "we cannot see impressions" are different
  // findings and only one of them is bad news.
  const r = build({ gscPath: 'data/atlas/gsc/does-not-exist.json' });
  assert.equal(r.signal_counts.unknown, pages.length);
  assert.equal(r.signal_counts.none, 0);
  for (const row of r.rows) assert.equal(row.signal, 'unknown');
  assert.match(r.gsc_source, /not found/);
});

// Search Console measurements are kept out of this public repository (#65), so
// the window tests run on synthetic imports written to a temporary directory.
// They hold only zeros and dates; no measured number is involved.
function syntheticImport(endDate) {
  const dir = mkdtempSync(join(tmpdir(), 'atlas-gsc-'));
  const file = join(dir, 'pages-' + endDate + '.json');
  writeFileSync(file, JSON.stringify({
    property: 'sc-domain:example.test',
    window: { startDate: '2020-01-01', endDate },
    pages: pages.map((p) => ({ key: p.path, impressions: 0, clicks: 0 })),
  }));
  return file;
}

test('a window that predates the pages reads as out_of_window, never as zero', () => {
  // The most expensive mistake available here. The import reports 0 impressions
  // for every page and attaches the note "shown to nobody", which is true of
  // the window and false of the pages. Reading it as a real zero would turn
  // "not measured yet" into "this failed".
  const r = build({ gscPath: syntheticImport('2020-01-31') });
  assert.ok(r.gsc_window, 'an import was found');
  assert.equal(r.gsc_window_covers_launch, false);
  assert.equal(r.signal_counts.out_of_window, pages.length);
  assert.equal(r.signal_counts.none, 0);
  assert.match(r.gsc_reading, /window ends/);
  assert.match(r.high_demand_without_impressions_label, /not yet measured/);
});

test('once a window reaches the pages, a zero is a real zero', () => {
  const r = build({ gscPath: syntheticImport('2099-12-31') });
  assert.equal(r.gsc_window_covers_launch, true);
  assert.equal(r.signal_counts.out_of_window, 0);
  assert.match(r.gsc_reading, /real zero/);
});

test('the default import is the newest one in data/atlas/gsc, or none', () => {
  // The directory is gitignored since #65; a local checkout may still hold
  // imports. Without one, the source must say so and nothing reads as zero.
  const newest = newestImport();
  const r = build({});
  if (newest) {
    assert.ok(r.gsc_source.startsWith(newest), r.gsc_source);
  } else {
    assert.match(r.gsc_source, /^no import in data\/atlas\/gsc\//);
    assert.equal(r.signal_counts.none, 0);
    assert.equal(r.signal_counts.unknown, pages.length);
  }
});

test('every row carries the dimensions a decision needs', () => {
  const r = build({});
  for (const row of r.rows.slice(0, 40)) {
    for (const k of ['path', 'surface', 'family', 'locale', 'market', 'entity']) {
      assert.ok(row[k], 'row is missing ' + k + ': ' + row.path);
    }
    assert.ok(typeof row.internal_links_in === 'number', 'no link count on ' + row.path);
  }
});

// Every page qualifies on measured demand OR on utility, and says which. This
// used to require an Ahrefs volume on every page, which was true while every
// published page had been measured and stopped being the rule when the city
// weather cohort was approved on utility. What it protects is unchanged: a page
// whose demand join broke still fails here, because it is neither kind.
test('every page is DEMAND_PROVEN or UTILITY_PROVEN, and the join is complete', research, () => {
  const r = build({});
  const neither = r.rows.filter((x) => !x.qualification).map((x) => x.path);
  assert.deepEqual(neither.slice(0, 3), [], neither.length + ' pages are neither demand proven nor declared utility');
  for (const x of r.rows) {
    if (x.qualification === DEMAND_PROVEN) assert.ok(x.ahrefs_volume != null, x.path + ' is demand proven with no volume');
    // Unknown is null. Zero would claim a measurement that never happened.
    if (x.qualification === UTILITY_PROVEN) assert.equal(x.ahrefs_volume, null, x.path + ' is utility proven but carries a volume');
  }
  // The exemption is exactly the pages whose spec declares it, and every one of
  // them carries the measured pattern example it rests on, so nothing can drift
  // into the utility bucket by losing its demand row.
  const declared = COHORT_SPECS.flatMap((spec) => JSON.parse(readFileSync(new URL(spec, ROOT), 'utf8')).pages || []).filter((p) => p.demand && p.demand.basis === 'utility');
  assert.equal(r.by_qualification[UTILITY_PROVEN], declared.length);
  for (const p of declared) {
    assert.equal(p.volume, null, p.path + ' declares utility with a volume');
    assert.ok(p.demand.patternEvidence && p.demand.patternEvidence.keyword, p.path + ' declares utility with no pattern evidence');
  }
  // The pages measured before stay measured: the 500 are all demand proven.
  assert.ok(r.by_qualification[DEMAND_PROVEN] >= 500, 'only ' + r.by_qualification[DEMAND_PROVEN] + ' pages are demand proven');
});

test('the priority list is the pages with demand and no impressions', research, () => {
  const r = build({});
  assert.ok(r.high_demand_without_impressions.length > 0);
  for (const x of r.high_demand_without_impressions) assert.ok(x.volume >= 5000);
  const vols = r.high_demand_without_impressions.map((x) => x.volume);
  assert.deepEqual(vols, [...vols].sort((a, b) => b - a), 'largest demand first');
});
