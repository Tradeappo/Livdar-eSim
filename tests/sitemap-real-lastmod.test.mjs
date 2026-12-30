// Sitemap lastmod for the non-Atlas pages comes from version-controlled dates
// (lib/content-freshness.js): a family date plus per-route overrides for pages
// whose visible content changed later. These tests pin that the dates are real
// ISO dates, never in the future, never earlier than their family, and that the
// sitemap actually serves them for the listed routes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import {
  CONTENT_LAST_MODIFIED,
  ROUTE_LAST_MODIFIED,
  PAGE_LAST_MODIFIED,
  lastModifiedFor,
  lastModifiedForRoute,
  lastModifiedForPage,
} from '../lib/content-freshness.js';
import { routes, absolute } from '../lib/routes.js';
import { contentLocales, publishedDestinationIds, publishedRegionIds, publishedGuideSlugs } from '../lib/content/index.js';

// Fixed reference: the newest date any override or family may carry. Raise it
// only together with a new date, to the merge day of the PR that changed the page.
const REFERENCE = Date.parse('2026-12-28T23:59:59.999Z');
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

// The dates this change derives from git history (merge commits on main).
const EXPECTED_ROUTES = {
  home: '2026-12-10T00:00:00.000Z', // #104 69aabc4
  esimHub: '2026-12-17T00:00:00.000Z', // #139 05d6fe2
  regionsHub: '2026-11-30T00:00:00.000Z', // #58 f6afc57
  guidesHub: '2026-11-30T00:00:00.000Z', // #58 f6afc57
  privacy: '2026-12-28T00:00:00.000Z', // policy correction of 28 December 2026
  cookies: '2026-12-28T00:00:00.000Z', // policy correction of 28 December 2026
};

test('family dates and route overrides are valid ISO dates, not in the future', () => {
  for (const [key, value] of Object.entries({ ...CONTENT_LAST_MODIFIED, ...ROUTE_LAST_MODIFIED })) {
    assert.match(value, ISO, key);
    const t = Date.parse(value);
    assert.ok(Number.isFinite(t), key);
    assert.equal(new Date(t).toISOString(), value, key + ' round-trips');
    assert.ok(t <= REFERENCE, key + ' is after the fixed reference');
    assert.ok(t <= Date.now(), key + ' is in the future');
  }
});

test('route overrides are known routes and never earlier than the core family', () => {
  for (const [key, value] of Object.entries(ROUTE_LAST_MODIFIED)) {
    assert.equal(typeof routes[key], 'function', key + ' is a lib/routes.js route key');
    assert.ok(Date.parse(value) >= Date.parse(CONTENT_LAST_MODIFIED.core), key);
  }
  assert.deepEqual(ROUTE_LAST_MODIFIED, EXPECTED_ROUTES);
});

test('lastModifiedForRoute: override wins, family otherwise, never earlier than the family', () => {
  for (const [key, value] of Object.entries(ROUTE_LAST_MODIFIED)) {
    assert.equal(lastModifiedForRoute(key).toISOString(), value);
  }
  assert.equal(lastModifiedForRoute('compatibility').toISOString(), CONTENT_LAST_MODIFIED.core);
  assert.equal(lastModifiedForRoute(null, 'destinations').toISOString(), CONTENT_LAST_MODIFIED.destinations);
  assert.equal(lastModifiedForRoute(null, 'regions').toISOString(), CONTENT_LAST_MODIFIED.regions);
  assert.equal(lastModifiedForRoute(null, 'guides').toISOString(), CONTENT_LAST_MODIFIED.guides);
  // An override older than its family does not pull the page back.
  assert.equal(lastModifiedForRoute('home', 'destinations').toISOString(), CONTENT_LAST_MODIFIED.destinations);
  // Prototype keys are not overrides.
  assert.equal(lastModifiedForRoute('constructor').toISOString(), CONTENT_LAST_MODIFIED.core);
});

// Region pages whose visible text or tiles changed after the regions family date,
// all on 2026-09-22 UTC: #11 55d0e34 (German umlauts), #9 c03d9d6 (canada, mexico,
// india, indonesia, vietnam published in en and de), #12 aab305c (spain, greece,
// italy published in en). ro region pages did not change.
const EXPECTED_REGION_PAGES = {
  de: ['africa', 'asia', 'europe', 'north-america', 'south-america', 'southeast-asia'],
  en: ['asia', 'europe', 'north-america', 'southeast-asia'],
};

test('region page overrides: exactly the pages changed on 2026-09-22, later than the family, ro untouched', () => {
  assert.deepEqual(Object.keys(PAGE_LAST_MODIFIED), ['regions']);
  const regions = PAGE_LAST_MODIFIED.regions;
  assert.deepEqual(
    Object.fromEntries(Object.entries(regions).map(([l, pages]) => [l, Object.keys(pages).sort()])),
    EXPECTED_REGION_PAGES
  );
  for (const [locale, pages] of Object.entries(regions)) {
    assert.ok(contentLocales().includes(locale), locale);
    for (const [id, value] of Object.entries(pages)) {
      assert.ok(publishedRegionIds(locale).includes(id), locale + '/' + id + ' is a published region');
      assert.equal(value, '2026-09-22T00:00:00.000Z', locale + '/' + id);
      assert.ok(Date.parse(value) > Date.parse(CONTENT_LAST_MODIFIED.regions));
      assert.ok(Date.parse(value) <= REFERENCE);
      assert.equal(lastModifiedForPage('regions', locale, id).toISOString(), value);
    }
  }
  assert.equal(lastModifiedForPage('regions', 'ro', 'europe').toISOString(), CONTENT_LAST_MODIFIED.regions);
  assert.equal(lastModifiedForPage('regions', 'de', 'caribbean').toISOString(), CONTENT_LAST_MODIFIED.regions);
  assert.equal(lastModifiedForPage('regions', 'en', 'africa').toISOString(), CONTENT_LAST_MODIFIED.regions);
  // A family without page overrides is its family date.
  assert.equal(lastModifiedForPage('guides', 'en', 'anything').toISOString(), CONTENT_LAST_MODIFIED.guides);
});

// The own-key guard is what stops an inherited property from becoming a lastmod.
// Object.prototype members are functions (an Invalid Date that loses the "later
// than the family" comparison by accident), so the only way to prove the guard
// is a string on the prototype chain: without hasOwnProperty, the lookup would
// return it. The key is removed again whatever happens.
const PROTO_KEYS = ['constructor', 'toString', 'valueOf', 'hasOwnProperty', '__proto__', '__defineGetter__'];
function withPollutedPrototype(key, value, fn) {
  assert.equal(Object.prototype.hasOwnProperty.call(Object.prototype, key), false, key + ' already exists');
  Object.defineProperty(Object.prototype, key, { value, configurable: true, writable: true, enumerable: false });
  try {
    fn();
  } finally {
    delete Object.prototype[key];
  }
  assert.equal(key in {}, false);
}

test('lastModifiedForRoute ignores inherited keys: prototype members and a polluted prototype', () => {
  for (const key of PROTO_KEYS) {
    const d = lastModifiedForRoute(key);
    assert.ok(d instanceof Date && Number.isFinite(d.getTime()), key);
    assert.equal(d.toISOString(), CONTENT_LAST_MODIFIED.core, key);
  }
  withPollutedPrototype('livdarInheritedRoute', '2099-01-01T00:00:00.000Z', () => {
    assert.equal(ROUTE_LAST_MODIFIED.livdarInheritedRoute, '2099-01-01T00:00:00.000Z', 'the key is visible through the prototype');
    assert.equal(lastModifiedForRoute('livdarInheritedRoute').toISOString(), CONTENT_LAST_MODIFIED.core);
    assert.equal(lastModifiedForRoute('livdarInheritedRoute', 'regions').toISOString(), CONTENT_LAST_MODIFIED.regions);
  });
});

test('lastModifiedForPage ignores inherited keys at every level', () => {
  for (const key of PROTO_KEYS) {
    for (const d of [
      lastModifiedForPage('regions', 'de', key),
      lastModifiedForPage('regions', key, 'europe'),
    ]) {
      assert.ok(d instanceof Date && Number.isFinite(d.getTime()), key);
      assert.equal(d.toISOString(), CONTENT_LAST_MODIFIED.regions, key);
    }
  }
  withPollutedPrototype('livdarInheritedPage', '2099-01-01T00:00:00.000Z', () => {
    assert.equal(lastModifiedForPage('regions', 'ro', 'livdarInheritedPage').toISOString(), CONTENT_LAST_MODIFIED.regions);
    assert.equal(lastModifiedForPage('regions', 'de', 'livdarInheritedPage').toISOString(), CONTENT_LAST_MODIFIED.regions);
  });
  withPollutedPrototype('livdarInheritedLocale', { europe: '2099-01-01T00:00:00.000Z' }, () => {
    assert.equal(lastModifiedForPage('regions', 'livdarInheritedLocale', 'europe').toISOString(), CONTENT_LAST_MODIFIED.regions);
  });
});

test('the retired eSIM destination family carries the #123/#124 date; Atlas keeps the core date', () => {
  assert.equal(CONTENT_LAST_MODIFIED.destinations, '2026-12-16T00:00:00.000Z');
  assert.equal(CONTENT_LAST_MODIFIED.core, '2026-09-21T00:00:00.000Z');
  // app/sitemap.js passes lastModifiedFor('atlas') to the Atlas page sitemaps; it must stay core.
  assert.equal(lastModifiedFor('atlas').toISOString(), CONTENT_LAST_MODIFIED.core);
  const src = readFileSync(new URL('../app/sitemap.js', import.meta.url), 'utf8');
  assert.match(src, /lastModified: lastModifiedFor\('atlas'\)/);
});

// app/sitemap.js reads the Atlas group shards written by `npm run atlas:shard`
// (the pretest and build step). Without them the import throws, so the check is
// skipped, never weakened: when the shards exist it runs in full.
const SHARD_DIR = new URL('../data/atlas/cohorts/by-group/', import.meta.url);
function shardsReady() {
  const index = new URL('segment-groups.json', SHARD_DIR);
  if (!existsSync(index)) return false;
  const { groups } = JSON.parse(readFileSync(index, 'utf8'));
  return groups.every((g) => existsSync(new URL(g + '-pages.json', SHARD_DIR)));
}
const SHARDS_READY = shardsReady();
const SKIP = !SHARDS_READY && 'Atlas group shards absent: run npm run atlas:shard (npm test does it in pretest)';

const iso = (e) => new Date(e.lastModified).toISOString();

test('sitemap serves the route overrides and family dates for every content locale', { skip: SKIP }, async () => {
  const sm = await import('../app/sitemap.js');
  const locales = contentLocales();
  assert.ok(locales.length > 0);
  for (const locale of locales) {
    const core = new Map((await sm.default({ id: locale + '-core' })).map((e) => [e.url, iso(e)]));
    for (const key of ['home', 'esimHub', 'regionsHub', 'guidesHub', 'privacy', 'cookies']) {
      const url = absolute(routes[key](locale));
      assert.ok(core.has(url), url + ' is in the core sitemap');
      assert.equal(core.get(url), ROUTE_LAST_MODIFIED[key], url);
    }
    assert.equal(core.get(absolute(routes.compatibility(locale))), CONTENT_LAST_MODIFIED.core);

    const dest = await sm.default({ id: locale + '-destinations' });
    assert.equal(dest.length, publishedDestinationIds(locale).length);
    dest.forEach((e) => assert.equal(iso(e), CONTENT_LAST_MODIFIED.destinations, e.url));

    const regions = await sm.default({ id: locale + '-regions' });
    assert.equal(regions.length, publishedRegionIds(locale).length);
    const regionPages = (PAGE_LAST_MODIFIED.regions[locale]) || {};
    regions.forEach((e) => {
      const id = publishedRegionIds(locale).find((r) => absolute(routes.region(locale, r)) === e.url);
      assert.ok(id, e.url + ' is a published region page');
      const expected = Object.prototype.hasOwnProperty.call(regionPages, id) ? regionPages[id] : CONTENT_LAST_MODIFIED.regions;
      assert.equal(iso(e), expected, e.url);
    });

    const guides = await sm.default({ id: locale + '-guides' });
    assert.equal(guides.length, publishedGuideSlugs(locale).length);
    guides.forEach((e) => assert.equal(iso(e), CONTENT_LAST_MODIFIED.guides, e.url));

    // Every non-Atlas lastmod is within [family date, reference].
    for (const e of [...dest, ...regions, ...guides]) assert.ok(Date.parse(iso(e)) <= REFERENCE, e.url);
    for (const value of core.values()) {
      assert.ok(Date.parse(value) >= Date.parse(CONTENT_LAST_MODIFIED.core) && Date.parse(value) <= REFERENCE);
    }
  }
});
