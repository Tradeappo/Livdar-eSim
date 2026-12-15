// The BreadcrumbList JSON-LD on Atlas pages, and the two faults it had.
//
// lib/atlas/schema.js used to prepend { name: 'Livdar', item: /{lang}/ } to the model's own
// breadcrumbs. Cohort models already start with the "Livdar" home crumb, so every cohort page
// declared Livdar twice (positions 1 and 2), and for the locales without an eSIM market
// /{lang}/ is a 307 to /en/, so the root item pointed at a redirect. The visible breadcrumb
// had been fixed for both in components/atlas/AtlasPage.jsx; the JSON-LD had not.
//
// These tests run over every real cohort 001-004 model and every legacy page and legacy hub
// that the Cloudflare export renders through atlasSchema(). The country hubs and the
// /{lang}/atlas/ directories print no BreadcrumbList, so they are checked for that instead.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { atlasSchema } from '../lib/atlas/schema.js';
import { atlasRootPath } from '../lib/atlas/crumb-root.js';
import { isPublished } from '../lib/markets.js';
import { languagesServed } from '../lib/atlas/serve-pages.js';
import { loadDataset } from '../lib/atlas/data.js';
import { publishedPages as legacyPublished } from '../lib/atlas/sitemap.js';
import { pathFor as legacyPathFor } from '../lib/atlas/taxonomy.js';
import { atlasModel as legacyModel } from '../lib/atlas/serve.js';
import { SEGMENTS as LEGACY_SEGMENTS } from '../lib/atlas/i18n.js';

const ORIGIN = 'https://livdar.com';
const PRODUCTION_ENV = { VERCEL_ENV: 'production' };

function cohortModels() {
  const out = [];
  for (const n of ['001', '002', '003', '004']) {
    const j = JSON.parse(readFileSync(new URL('../data/atlas/cohorts/cohort-' + n + '-pages.json', import.meta.url), 'utf8'));
    for (const m of j.pages) out.push({ cohort: n, model: m });
  }
  return out;
}

function legacyModels() {
  const ds = loadDataset();
  const out = [];
  for (const row of legacyPublished(ds)) {
    const path = legacyPathFor(ds, row.page);
    if (!path) continue;
    const parts = path.split('/').filter(Boolean);
    const hit = legacyModel(parts[0], parts[1], parts.slice(2), PRODUCTION_ENV, ds);
    if (hit && hit.published) out.push({ cohort: 'legacy', model: hit.model });
  }
  for (const lang of ['en', 'de', 'ro']) {
    for (const kind of ['city', 'airport']) {
      const hit = legacyModel(lang, LEGACY_SEGMENTS[kind][lang], [], PRODUCTION_ENV, ds);
      if (hit) out.push({ cohort: 'legacy-hub', model: hit.model });
    }
  }
  return out;
}

function crumbList(model) {
  const g = atlasSchema(model)['@graph'];
  const lists = g.filter((n) => n['@type'] === 'BreadcrumbList');
  assert.equal(lists.length, 1, model.url + ': exactly one BreadcrumbList');
  return lists[0].itemListElement;
}

// The paths that answer 200 as the root of a language, as served on 2026-12-15:
// /en/, /de/, /ro/ are real home pages; /{lang}/atlas/ is the crawl directory for the
// Atlas-only languages; / is the site root. Any other /{lang}/ is a 307 to /en/.
function rootIsNotARedirect(item, locale) {
  const path = item.slice(ORIGIN.length);
  if (path === '/') return true;
  if (path === '/' + locale + '/atlas/') return languagesServed().includes(locale);
  if (/^\/[a-z]{2}\/$/.test(path)) return isPublished(path.slice(1, 3));
  return false;
}

function check(model) {
  const items = crumbList(model);
  const where = model.url;
  assert.ok(items.length >= 2, where + ': at least root and page');
  items.forEach((it, i) => {
    assert.equal(it['@type'], 'ListItem', where);
    assert.equal(it.position, i + 1, where + ': positions are contiguous from 1');
    assert.ok(it.name && String(it.name).trim(), where + ': position ' + (i + 1) + ' has a name');
    if (i) assert.notEqual(it.name, items[i - 1].name, where + ': consecutive duplicate "' + it.name + '"');
    if (it.item) assert.ok(it.item.startsWith(ORIGIN + '/'), where + ': item is absolute on the site');
  });
  assert.equal(items.filter((it) => it.name === 'Livdar').length, 1, where + ': the site root is declared once');
  assert.ok(rootIsNotARedirect(items[0].item, model.locale), where + ': root item ' + items[0].item + ' is not a redirecting locale root');
  assert.equal(items[items.length - 1].item, model.url, where + ': last item is the page itself');
}

test('cohort 001-004 models: no duplicate root, contiguous positions, 200 root, last item is the page', () => {
  const all = cohortModels();
  assert.ok(all.length >= 6500, 'all cohort models loaded (' + all.length + ')');
  for (const { model } of all) check(model);
});

test('legacy pages and legacy hubs: same invariants', () => {
  const all = legacyModels();
  assert.ok(all.some((x) => x.cohort === 'legacy'), 'legacy pages present');
  assert.ok(all.some((x) => x.cohort === 'legacy-hub'), 'legacy hubs present');
  for (const { model } of all) check(model);
});

test('the JSON-LD root is the same href as the visible breadcrumb root', () => {
  for (const { model } of cohortModels().filter((_, i) => i % 50 === 0)) {
    const items = crumbList(model);
    const visible = atlasRootPath(model.locale);
    assert.equal(items[0].item, ORIGIN + (visible || '/'), model.url);
    // Visible trail and JSON-LD trail have the same names in the same order.
    assert.deepEqual(items.map((x) => x.name), model.breadcrumbs.map((b) => b.name), model.url);
  }
});

test('the regression this fixes: /es/salarios/italia/', () => {
  const m = cohortModels().find((x) => x.model.path === '/es/salarios/italia/');
  assert.ok(m, 'model exists');
  const items = crumbList(m.model);
  assert.deepEqual(items.map((x) => [x.position, x.name, x.item]), [
    [1, 'Livdar', ORIGIN + '/es/atlas/'],
    [2, m.model.breadcrumbs[1].name, ORIGIN + '/es/salarios/italia/'],
  ]);
});

test('a model that does not start at the root gets one prepended, not a duplicate', () => {
  const model = { url: ORIGIN + '/fr/x/', locale: 'fr', title: 't', description: 'd', faq: [], breadcrumbs: [{ name: 'Section', href: '/fr/s/' }, { name: 'Page' }] };
  assert.deepEqual(crumbList(model).map((x) => [x.name, x.item]), [
    ['Livdar', ORIGIN + '/fr/atlas/'],
    ['Section', ORIGIN + '/fr/s/'],
    ['Page', ORIGIN + '/fr/x/'],
  ]);
});

test('the visible breadcrumb root in AtlasPage.jsx uses the same rule as crumb-root.js', () => {
  const src = readFileSync(new URL('../components/atlas/AtlasPage.jsx', import.meta.url), 'utf8').replace(/\s+/g, ' ');
  assert.ok(src.includes("const crumbRoot = isPublished(l) ? '/' + l + '/' : languagesServed().includes(l) ? '/' + l + '/atlas/' : null;"),
    'AtlasPage crumbRoot changed; update lib/atlas/crumb-root.js to match so JSON-LD and the visible trail agree');
});
