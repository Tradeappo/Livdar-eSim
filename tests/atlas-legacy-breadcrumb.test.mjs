// The visible breadcrumb on the legacy Atlas pages (the 123 published
// /{lang}/cities|staedte/{city}/{month}/ pages and their two section hubs).
//
// Their model trail starts with the section hub (lib/atlas/hub.js hubCrumb: "Cities" ->
// /en/cities/), not with the site root. components/atlas/AtlasPage.jsx used to replace the
// href of crumb 0 with the language root on EVERY model, so on these pages "Cities" linked
// to /en/ and the hub got no breadcrumb link at all, while the BreadcrumbList JSON-LD (which
// prepends a root) declared Livdar -> /en/ and Cities -> /en/cities/. The visible trail and
// the JSON-LD now both come from breadcrumbTrail() in lib/atlas/crumb-root.js.
//
// Rule: position 1 is the site root (atlasRootPath). Every other crumb keeps the model's
// own href. A section crumb links to its hub, which exists by construction (the hub lists
// exactly the live pages of its locale and kind); these tests pin that against the set of
// hubs the Cloudflare export actually builds. A crumb with no href stays unlinked. The last
// crumb is the page itself and is never a link.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { atlasSchema } from '../lib/atlas/schema.js';
import { atlasRootPath, breadcrumbTrail, isRootCrumb } from '../lib/atlas/crumb-root.js';
import { loadDataset } from '../lib/atlas/data.js';
import { publishedPages as legacyPublished } from '../lib/atlas/sitemap.js';
import { pathFor as legacyPathFor } from '../lib/atlas/taxonomy.js';
import { atlasModel as legacyModel } from '../lib/atlas/serve.js';
import { hubCrumb } from '../lib/atlas/hub.js';
import { SEGMENTS as LEGACY_SEGMENTS } from '../lib/atlas/i18n.js';

const ORIGIN = 'https://livdar.com';
const PRODUCTION_ENV = { VERCEL_ENV: 'production' };

// Exactly the selection scripts/atlas/export-cloudflare.mjs makes for sections 2 and 2b.
function legacySet() {
  const ds = loadDataset();
  const pages = [];
  for (const row of legacyPublished(ds)) {
    const path = legacyPathFor(ds, row.page);
    if (!path) continue;
    const parts = path.split('/').filter(Boolean);
    const hit = legacyModel(parts[0], parts[1], parts.slice(2), PRODUCTION_ENV, ds);
    if (hit && hit.published) pages.push({ model: hit.model, family: row.page.family });
  }
  const hubs = new Map();
  for (const lang of ['en', 'de', 'ro']) {
    for (const kind of ['city', 'airport']) {
      const hit = legacyModel(lang, LEGACY_SEGMENTS[kind][lang], [], PRODUCTION_ENV, ds);
      if (hit && hit.published) hubs.set(hit.model.path, { model: hit.model, kind });
    }
  }
  return { pages, hubs };
}

const { pages, hubs } = legacySet();
const published = new Set(pages.map((p) => p.model.path).concat([...hubs.keys()]));

function cohortModels() {
  const out = [];
  for (const n of ['001', '002', '003', '004']) {
    const j = JSON.parse(readFileSync(new URL('../data/atlas/cohorts/cohort-' + n + '-pages.json', import.meta.url), 'utf8'));
    out.push(...j.pages);
  }
  return out;
}

// What AtlasPage renders: breadcrumbTrail(model, crumbRoot), crumbRoot being the same rule
// as atlasRootPath (pinned in tests/atlas-breadcrumb-jsonld.test.mjs).
const visible = (model) => breadcrumbTrail(model, atlasRootPath(model.locale));

function jsonLdTrail(model) {
  const lists = atlasSchema(model)['@graph'].filter((n) => n['@type'] === 'BreadcrumbList');
  assert.equal(lists.length, 1, model.url);
  return lists[0].itemListElement;
}

function assertSameTrail(model) {
  const v = visible(model);
  const ld = jsonLdTrail(model);
  assert.deepEqual(ld.map((x) => x.name), v.map((x) => x.name), model.url + ': JSON-LD names == visible names');
  v.forEach((c, i) => {
    const last = i === v.length - 1;
    if (last) {
      assert.equal(c.href, null, model.url + ': the page itself is not a link');
      assert.equal(ld[i].item, model.url);
    } else if (c.href) {
      assert.equal(ld[i].item, ORIGIN + c.href, model.url + ': position ' + (i + 1) + ' JSON-LD item == visible href');
    } else {
      assert.ok(c.root ? ld[i].item === ORIGIN + '/' : ld[i].item === undefined, model.url + ': unlinked crumb ' + (i + 1));
    }
  });
}

test('the legacy set is what the export ships: 123 pages and 2 hubs', () => {
  assert.equal(pages.length, 123, 'published legacy pages');
  assert.deepEqual([...hubs.keys()].sort(), ['/de/staedte/', '/en/cities/']);
});

test('every legacy page: the section crumb links to an existing, published hub', () => {
  for (const { model, family } of pages) {
    const v = visible(model);
    assert.ok(v[0].root, model.url + ': position 1 is the root');
    assert.equal(v[0].href, atlasRootPath(model.locale), model.url + ': root href');
    const section = v[1];
    const kind = family === 'airport' ? 'airport' : 'city';
    assert.deepEqual({ name: section.name, href: section.href }, hubCrumb(model.locale, kind), model.url + ': section crumb is its hub');
    assert.ok(hubs.has(section.href), model.url + ': section crumb ' + section.href + ' is not an exported hub');
    assert.notEqual(section.href, '/' + model.locale + '/', model.url + ': section crumb points at the language root again');
    const hub = hubs.get(section.href).model;
    assert.equal(hub.locale, model.locale);
    assert.ok(hub.links.some((l) => l.href === model.path), model.url + ': the hub it links to lists this page');
  }
});

test('every linked crumb on a legacy page or hub resolves to a published page or the root', () => {
  for (const model of pages.map((p) => p.model).concat([...hubs.values()].map((h) => h.model))) {
    visible(model).forEach((c, i) => {
      if (!c.href) return;
      if (c.root) assert.equal(c.href, atlasRootPath(model.locale), model.url);
      else assert.ok(published.has(c.href), model.url + ': crumb ' + (i + 1) + ' links to ' + c.href + ', which is not published');
    });
  }
});

test('the legacy hubs show the root, then themselves unlinked', () => {
  for (const [path, { model }] of hubs) {
    const v = visible(model);
    assert.deepEqual(v.map((c) => [c.name, c.href]), [['Livdar', atlasRootPath(model.locale)], [model.h1, null]], path);
  }
});

test('JSON-LD == visible trail on every legacy page, legacy hub and cohort 001-004 page', () => {
  const cohort = cohortModels();
  assert.ok(cohort.length >= 6500, 'cohort models loaded');
  for (const model of pages.map((p) => p.model).concat([...hubs.values()].map((h) => h.model), cohort)) assertSameTrail(model);
});

test('cohort pages keep their own root crumb and are not prepended a second one', () => {
  for (const model of cohortModels()) {
    const v = visible(model);
    assert.equal(v.length, model.breadcrumbs.length, model.url);
    assert.equal(v.filter((c) => c.root).length, 1, model.url);
    assert.equal(v[0].name, model.breadcrumbs[0].name, model.url);
  }
});

test('isRootCrumb matches on href only', () => {
  assert.equal(isRootCrumb({ name: 'Livdar', href: '/en/' }, 'en'), true);
  assert.equal(isRootCrumb({ name: 'Anything', href: '/en/' }, 'en'), true);
  assert.equal(isRootCrumb({ name: 'Anything', href: '/' }, 'fr'), true);
  // The brand name alone is not the root: a section crumb so labelled keeps its link.
  assert.equal(isRootCrumb({ name: 'Livdar', href: '/en/cities/' }, 'en'), false);
  assert.equal(isRootCrumb({ name: 'Livdar' }, 'en'), false);
  assert.equal(isRootCrumb({ name: 'Cities', href: '/de/' }, 'en'), false);
  assert.equal(isRootCrumb(null, 'en'), false);
  assert.equal(isRootCrumb(undefined, 'en'), false);
});

test('AtlasPage renders breadcrumbTrail(), not crumb 0 as the root', () => {
  const src = readFileSync(new URL('../components/atlas/AtlasPage.jsx', import.meta.url), 'utf8');
  assert.match(src, /breadcrumbTrail\(model, crumbRoot\)/, 'AtlasPage no longer renders the shared trail');
  assert.ok(!/i === 0 \? crumbRoot/.test(src), 'AtlasPage forces crumb 0 to the root again');
  const schema = readFileSync(new URL('../lib/atlas/schema.js', import.meta.url), 'utf8');
  assert.match(schema, /breadcrumbTrail\(model\)/, 'schema.js no longer derives from the shared trail');
});
