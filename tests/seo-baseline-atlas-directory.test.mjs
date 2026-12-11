// The Atlas crawl directories, /{lang}/atlas/, are recorded in the SEO baseline.
//
// Before this, reports/seo-baseline.json held only the eSIM router's pages, so the
// ALLOWED_DRIFT entry for the nine directory heads (#109) declared a change nothing
// compared, and an undeclared change to those heads would have passed the gate. These tests
// pin that the directories are recorded from the same sources the page reads, that an
// undeclared change to them now fails, and that the declared #109 change is clean.
//
// Nothing here writes to reports/ or the working tree: the comparison runs on in-memory
// copies of the recorded baseline.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DIRECTORY_HEAD } from '../lib/atlas/directory-head.js';
import { languagesServed } from '../lib/atlas/serve-pages.js';
import { atlasDirectoryPages, buildBaseline, extendBaseline } from '../scripts/seo-baseline.mjs';
import { ALLOWED_DRIFT, compareBaselines, inertDeclarations, runRegression } from '../scripts/seo-regression.mjs';

const recorded = JSON.parse(readFileSync(new URL('../reports/seo-baseline.json', import.meta.url), 'utf8'));
const DIRS = ['de', 'en', 'es', 'fr', 'it', 'ja', 'nl', 'pl', 'pt'].map((l) => '/' + l + '/atlas/');
const clone = (o) => JSON.parse(JSON.stringify(o));
const isDirectoryDrift = (d) => d.paths.includes('/en/atlas/');

test('the recorded baseline holds the nine Atlas directories, heads equal to DIRECTORY_HEAD', () => {
  assert.deepEqual([...languagesServed()].sort().map((l) => '/' + l + '/atlas/'), DIRS);
  assert.equal(recorded.byType.atlasDirectory, 9);
  for (const path of DIRS) {
    const page = recorded.pages[path];
    const lang = path.split('/')[1];
    assert.ok(page, path + ' is not in the baseline');
    assert.equal(page.type, 'atlasDirectory');
    assert.equal(page.locale, lang);
    assert.equal(page.title, DIRECTORY_HEAD[lang].title);
    assert.equal(page.description, DIRECTORY_HEAD[lang].description);
    assert.equal(page.h1, 'Livdar Atlas');
    assert.equal(page.canonical, 'https://livdar.com' + path);
    assert.equal(page.xDefault, 'https://livdar.com/en/atlas/');
    assert.deepEqual(page.hreflangLangs, [...DIRS.map((p) => p.split('/')[1]), 'x-default'].sort());
    assert.equal(page.inSitemap, true);
    assert.equal(page.indexable, recorded.indexable);
    assert.deepEqual(page.schema, []);
  }
});

test('the generator reproduces the recorded directory entries field for field', () => {
  const fresh = atlasDirectoryPages();
  assert.deepEqual(Object.keys(fresh).sort(), DIRS);
  for (const path of DIRS) {
    if (fresh[path].indexable !== recorded.pages[path].indexable) continue; // other environment
    assert.deepEqual(fresh[path], recorded.pages[path], path);
  }
});

test('an undeclared change to a directory title fails the comparison', () => {
  const after = clone(recorded);
  after.pages['/en/atlas/'].title = 'Livdar Atlas';
  const withoutDeclaration = ALLOWED_DRIFT.filter((d) => !isDirectoryDrift(d));
  const r = compareBaselines(recorded, after, { allowedDrift: withoutDeclaration });
  assert.equal(r.ok, false);
  assert.ok(r.failures.some((f) => f.startsWith('Changed /en/atlas/ title')), r.failures.join('\n'));
});

test('a declared directory title change is reported as allowed, an undeclared H1 change still fails', () => {
  const titleOnly = clone(recorded);
  titleOnly.pages['/de/atlas/'].title = 'Livdar Atlas';
  const ok = compareBaselines(recorded, titleOnly);
  assert.equal(ok.ok, true, ok.failures.join('\n'));
  assert.ok(ok.drifted.some((d) => d.startsWith('allowed /de/atlas/ title')));

  const h1 = clone(recorded);
  h1.pages['/de/atlas/'].h1 = 'Atlas';
  const bad = compareBaselines(recorded, h1);
  assert.equal(bad.ok, false);
  assert.ok(bad.failures.some((f) => f.startsWith('Changed /de/atlas/ h1')));
});

test('a directory that disappears is a failure', () => {
  const after = clone(recorded);
  delete after.pages['/pt/atlas/'];
  const r = compareBaselines(recorded, after);
  assert.equal(r.ok, false);
  assert.ok(r.failures.some((f) => f.startsWith('URL disappeared: /pt/atlas/')));
});

test('the declared #109 drift is gated now: the directories are no longer inert declarations', () => {
  const declared = ALLOWED_DRIFT.find(isDirectoryDrift);
  assert.ok(declared, 'the #109 declaration is missing');
  assert.deepEqual([...declared.paths].sort(), DIRS);
  const inert = inertDeclarations(recorded.pages);
  for (const path of DIRS) assert.ok(!inert.includes(path), path + ' is still inert');
  // The remaining inert declarations are R2 page models, outside this baseline by design.
  assert.ok(inert.length > 0);
  assert.ok(inert.every((p) => !recorded.pages[p]));
});

test('the real tree passes against the recorded baseline, directories clean', () => {
  const r = runRegression({ allowIndexingMismatch: !recorded.indexable });
  assert.equal(r.ok, true, (r.failures || []).join('\n'));
  assert.equal(r.checked, recorded.pageCount);
  for (const path of DIRS) {
    assert.ok(!r.failures.some((f) => f.includes(path)));
  }
});

test('extendBaseline adds only the named type and leaves recorded pages untouched', () => {
  const fresh = buildBaseline();
  const withoutDirs = clone(recorded);
  for (const p of DIRS) delete withoutDirs.pages[p];
  delete withoutDirs.byType.atlasDirectory;
  withoutDirs.pageCount -= DIRS.length;
  fresh.indexable = withoutDirs.indexable;

  const { baseline, added } = extendBaseline(withoutDirs, fresh, ['atlasDirectory'], new Date('2026-01-01T00:00:00Z'));
  assert.deepEqual(added.sort(), DIRS);
  assert.equal(baseline.pageCount, withoutDirs.pageCount + 9);
  assert.equal(baseline.generatedAt, '2026-01-01T00:00:00.000Z');
  assert.deepEqual(baseline.knownIssues, withoutDirs.knownIssues);
  for (const [path, page] of Object.entries(withoutDirs.pages)) assert.deepEqual(baseline.pages[path], page, path);
  // Pages of other types the recorded baseline lacks are NOT pulled in.
  assert.ok(Object.keys(baseline.pages).every((p) => withoutDirs.pages[p] || DIRS.includes(p)));
  assert.equal(Object.keys(baseline.pages).length, baseline.pageCount);

  assert.throws(() => extendBaseline({ ...withoutDirs, indexable: !fresh.indexable }, fresh, ['atlasDirectory']), /same indexing environment/);
  assert.throws(() => extendBaseline(withoutDirs, fresh, []), /at least one page type/);
});

test('the recorded H1 is the one app/[lang]/atlas/page.jsx renders', () => {
  // The baseline cannot render JSX, so it mirrors the page's literal H1; this keeps the two in step.
  const src = readFileSync(new URL('../app/[lang]/atlas/page.jsx', import.meta.url), 'utf8');
  const h1s = [...src.matchAll(/<h1>([^<]*)<\/h1>/g)].map((m) => m[1]);
  assert.deepEqual(h1s, [recorded.pages['/en/atlas/'].h1]);
  assert.ok(!/ld\+json|JsonLd/.test(src), 'the directory now renders structured data; record its shape');
});

test('extending with nothing new leaves the baseline as recorded', () => {
  const fresh = buildBaseline();
  fresh.indexable = recorded.indexable;
  const { baseline, added } = extendBaseline(recorded, fresh, ['atlasDirectory']);
  assert.deepEqual(added, []);
  assert.equal(baseline, recorded);
});
