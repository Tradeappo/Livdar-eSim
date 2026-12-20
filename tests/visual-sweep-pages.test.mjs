// Page list, known-issue list and summary of the visual sweep
// (scripts/tools-engine/visual-sweep-pages.mjs). No browser here: the sweep
// itself runs on demand (docs/seo-microtools/VISUAL_SWEEP.md).
import test from 'node:test';
import assert from 'node:assert/strict';
import { pagesFromFiles, classifyPath, selectPages, parseViewports, parseAllowKnown, allowedBy, summarize, markdown, CHECKS } from '../scripts/tools-engine/visual-sweep-pages.mjs';

const lookups = {
  engine: (s) => ({ 'paint-calculator': { id: 'T1', status: 'APPROVED' }, 'odds-calculator': { id: 'T2', status: 'HOLD' } })[s] || null,
  toolkit: (s) => s === 'schengen-calculator',
  localized: (lang, slug) => (lang === 'de' && slug === 'farbrechner' ? { enSlug: 'paint-calculator', kind: 'engine' } : lang === 'de' && slug === 'spritkostenrechner' ? { enSlug: 'road-trip-fuel-cost-calculator', kind: 'toolkit' } : null),
};

test('pages come from index.html files under /{lang}/toolkit/ only', () => {
  const files = ['/en/toolkit/index.html', '/en/toolkit/paint-calculator/index.html', 'de/toolkit/farbrechner/index.html', '/404.html',
    '/en/toolkit/paint-calculator/index.txt', '/toolkit-assets/toolkit/art/index.html', '/en/toolkit/paint-calculator/index.html'];
  assert.deepEqual(pagesFromFiles(files).sort(), ['/de/toolkit/farbrechner/', '/en/toolkit/', '/en/toolkit/paint-calculator/']);
});

test('pages are classified from the registry lookups', () => {
  assert.equal(classifyPath('/en/toolkit/', lookups).kind, 'hub');
  assert.deepEqual(classifyPath('/en/toolkit/odds-calculator/', lookups), { path: '/en/toolkit/odds-calculator/', lang: 'en', slug: 'odds-calculator', kind: 'engine', enSlug: 'odds-calculator', status: 'HOLD', id: 'T2' });
  assert.equal(classifyPath('/en/toolkit/schengen-calculator/', lookups).kind, 'toolkit');
  const de = classifyPath('/de/toolkit/farbrechner/', lookups);
  assert.equal(de.kind, 'engine'); assert.equal(de.enSlug, 'paint-calculator'); assert.equal(de.status, 'APPROVED');
  assert.equal(classifyPath('/de/toolkit/spritkostenrechner/', lookups).kind, 'toolkit');
  assert.equal(classifyPath('/de/toolkit/unknown/', lookups).kind, 'other');
});

test('filters by slug, English slug, path or hub, and by language; English first', () => {
  const pages = ['/de/toolkit/farbrechner/', '/en/toolkit/odds-calculator/', '/en/toolkit/', '/de/toolkit/', '/en/toolkit/paint-calculator/'].map((p) => classifyPath(p, lookups));
  assert.deepEqual(selectPages(pages).map((p) => p.path), ['/en/toolkit/', '/en/toolkit/odds-calculator/', '/en/toolkit/paint-calculator/', '/de/toolkit/', '/de/toolkit/farbrechner/']);
  assert.deepEqual(selectPages(pages, { only: ['paint-calculator'] }).map((p) => p.path), ['/en/toolkit/paint-calculator/', '/de/toolkit/farbrechner/']);
  assert.deepEqual(selectPages(pages, { only: ['farbrechner'] }).map((p) => p.path), ['/de/toolkit/farbrechner/']);
  assert.deepEqual(selectPages(pages, { only: ['hub'], lang: ['de'] }).map((p) => p.path), ['/de/toolkit/']);
});

test('viewports are validated', () => {
  assert.deepEqual(parseViewports('390,1280'), [390, 1280]);
  assert.deepEqual(parseViewports('390, 390'), [390]);
  assert.throws(() => parseViewports('abc'));
});

test('the known-issue list needs a reason and a known check', () => {
  const e = parseAllowKnown('# comment\n\nodds-calculator interaction 390 # odds field only reacts with the format switch\n* clip # best effort\n');
  assert.equal(e.length, 2);
  const p = classifyPath('/en/toolkit/odds-calculator/', lookups);
  assert.equal(allowedBy(e, p, 390, 'interaction').reason, 'odds field only reacts with the format switch');
  assert.equal(allowedBy(e, p, 1280, 'interaction'), null);
  assert.ok(allowedBy(e, p, 1280, 'clip'));
  assert.throws(() => parseAllowKnown('odds-calculator interaction'), /reason/);
  assert.throws(() => parseAllowKnown('odds-calculator nope # x'), /unknown check/);
});

test('summary counts failures by check and the Markdown lists them', () => {
  const results = [
    { path: '/en/toolkit/a/', viewport: 390, kind: 'engine', status: 'HOLD', failures: [{ check: 'overflow', detail: 'scrollWidth 420 > 390' }], allowed: [], skipped: ['l10n'] },
    { path: '/en/toolkit/a/', viewport: 1280, kind: 'engine', status: 'HOLD', failures: [], allowed: [{ check: 'clip', detail: 'x' }], skipped: ['l10n'] },
  ];
  const s = summarize(results);
  assert.equal(s.pages, 1); assert.equal(s.runs, 2); assert.equal(s.failed, 1);
  assert.equal(s.byCheck.overflow.fail, 1); assert.equal(s.byCheck.clip.allowed, 1); assert.equal(s.byCheck.l10n.skipped, 2);
  assert.deepEqual(Object.keys(s.byCheck), CHECKS);
  const md = markdown(s, { base: 'x', viewports: [390, 1280], seconds: 1 });
  assert.match(md, /\/en\/toolkit\/a\/ @390: overflow/);
});
