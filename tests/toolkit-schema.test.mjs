// LIVDAR Tools: every @id a toolkit page refers to in its JSON-LD is defined
// on the same page, and the page nodes are connected: the WebPage names the
// WebApplication as its main entity, its breadcrumb trail and its publisher.

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { TOOLS, TOOLKIT_BASE, toolPath } from '../lib/toolkit/registry.js';
import { toolPageJsonLd, registryToolPage, hubJsonLd, localizedHubJsonLd } from '../lib/toolkit/schema.js';
import { SITE_URL } from '../lib/routes.js';
import { PAGE_TOOLS, engineToolBySlug, ENGINE_TOOLKIT_REVIEWED } from '../lib/tools-engine/tools.js';
import { faqFor } from '../lib/tools-engine/faq.js';
import { routedLocalizedPages, localizeTool, localizedPath, localizedHubPath, localizedCard, hubUi, publishedLocalizedLangs, memoryFaq, UI, TOOL_LOCALES } from '../lib/tools-engine/i18n/index.js';

const PRODUCTION = { VERCEL_ENV: 'production' };

function ids(nodes) {
  const defined = new Set();
  const referenced = new Set();
  const walk = (v, top) => {
    if (Array.isArray(v)) return v.forEach((x) => walk(x, false));
    if (!v || typeof v !== 'object') return;
    const keys = Object.keys(v);
    if (typeof v['@id'] === 'string') (keys.length === 1 && !top ? referenced : defined).add(v['@id']);
    for (const k of keys) if (k !== '@id') walk(v[k], false);
  };
  nodes.forEach((n) => walk(n, true));
  return { defined, referenced };
}

const crumbsFor = (t) => [{ name: 'LIVDAR', path: '/' }, { name: 'Tools', path: TOOLKIT_BASE }, { name: t.name, path: toolPath(t.slug) }];

// Every published tool page, described as the page components describe it to
// toolPageJsonLd: the registry tools (ToolPage), the APPROVED engine tools in
// English and their approved localized versions (EngineToolPage).
function publishedToolPages() {
  const pages = TOOLS.map((t) => ({ id: t.slug, page: registryToolPage(t), crumbs: crumbsFor(t) }));
  for (const t of PAGE_TOOLS.filter((x) => x.status === 'APPROVED')) {
    pages.push({ id: t.slug, page: { path: toolPath(t.slug), lang: 'en', locale: 'en', h1: t.h1, name: t.name, title: t.title, description: t.description, category: t.category, sources: t.sources, faq: faqFor(t.slug, 'en'), dateModified: ENGINE_TOOLKIT_REVIEWED }, crumbs: crumbsFor(t) });
  }
  for (const p of routedLocalizedPages(PRODUCTION).filter((x) => x.kind === 'engine')) {
    const base = engineToolBySlug(p.enSlug);
    const t = localizeTool(base, p.lang);
    const own = faqFor(p.enSlug, p.lang);
    const path = localizedPath(p.lang, t.slug);
    pages.push({
      id: `${p.lang}:${p.enSlug}`,
      page: { path, enSlug: p.enSlug, lang: p.lang, locale: TOOL_LOCALES[p.lang].intl, h1: t.h1, name: t.name, title: t.title, description: t.description, category: base.category, sources: t.sources, faq: own.length ? own : memoryFaq(p.lang, p.enSlug), dateModified: ENGINE_TOOLKIT_REVIEWED },
      crumbs: [{ name: 'LIVDAR', path: '/' }, { name: UI[p.lang].tools, path: localizedHubPath(p.lang) }, { name: t.name, path }],
    });
  }
  return pages;
}

test('tool pages: no dangling @id; Organization and WebSite defined once', () => {
  for (const t of TOOLS) {
    const nodes = toolPageJsonLd(registryToolPage(t), crumbsFor(t)).filter(Boolean);
    const { defined, referenced } = ids(nodes);
    for (const r of referenced) assert.ok(defined.has(r), `${t.slug}: ${r} referenced but not defined`);
    assert.ok(referenced.has(`${SITE_URL}/#organization`) && referenced.has(`${SITE_URL}/#website`), t.slug);
    assert.equal(nodes.filter((n) => n['@type'] === 'Organization').length, 1, t.slug);
    assert.equal(nodes.filter((n) => n['@type'] === 'WebSite').length, 1, t.slug);
    assert.deepEqual(nodes.slice(0, 4).map((n) => n['@type']), ['WebApplication', 'WebPage', 'BreadcrumbList', 'FAQPage'], t.slug);
  }
});

test('every published tool page: one connected graph, every @id it refers to defined on the page', () => {
  const pages = publishedToolPages();
  assert.ok(pages.length > TOOLS.length + 900, `${pages.length} pages`);
  for (const { id, page, crumbs } of pages) {
    const nodes = toolPageJsonLd(page, crumbs).filter(Boolean);
    const { defined, referenced } = ids(nodes);
    for (const r of referenced) assert.ok(defined.has(r), `${id}: ${r} referenced but not defined`);
    const url = SITE_URL + page.path;
    const app = nodes.find((n) => n['@type'] === 'WebApplication');
    const webPage = nodes.find((n) => n['@type'] === 'WebPage');
    const trail = nodes.find((n) => n['@type'] === 'BreadcrumbList');
    assert.equal(app['@id'], url + '#app', id);
    assert.equal(app.url, url, id);
    assert.equal(trail['@id'], url + '#breadcrumb', id);
    assert.deepEqual(webPage.mainEntity, { '@id': app['@id'] }, id);
    assert.deepEqual(webPage.breadcrumb, { '@id': trail['@id'] }, id);
    assert.deepEqual(webPage.publisher, { '@id': `${SITE_URL}/#organization` }, id);
    assert.equal(webPage.url, url, id);
    assert.equal(webPage.inLanguage, page.locale, id);
    assert.equal(nodes.filter((n) => n['@type'] === 'Organization').length, 1, id);
    assert.equal(nodes.filter((n) => n['@type'] === 'WebSite').length, 1, id);
    // The last crumb is the page itself.
    assert.equal(trail.itemListElement.at(-1).item, url, id);
  }
});

test('the WebApplication is named as the page names it: the H1, the card name as alternateName where it is another name', () => {
  let alternates = 0;
  for (const { id, page, crumbs } of publishedToolPages()) {
    const app = toolPageJsonLd(page, crumbs).find((n) => n && n['@type'] === 'WebApplication');
    assert.equal(app.name, page.h1, id);
    if (page.name.toLowerCase() === page.h1.toLowerCase()) assert.equal(app.alternateName, undefined, id);
    else { assert.equal(app.alternateName, page.name, id); alternates++; }
    assert.equal(app.inLanguage, page.lang, id);
  }
  assert.ok(alternates > 0);
});

// The sources fold of a page, in the page's language, as citations: the same
// names and links in the same order, and nothing the page does not show.
test('the WebPage cites the sources the page lists, as the page lists them', () => {
  let citing = 0;
  for (const { id, page, crumbs } of publishedToolPages()) {
    const webPage = toolPageJsonLd(page, crumbs).find((n) => n && n['@type'] === 'WebPage');
    if (!page.sources.length) { assert.equal('citation' in webPage, false, id); continue; }
    citing++;
    assert.deepEqual(webPage.citation, page.sources.map((s) => ({ '@type': 'CreativeWork', name: s.name, url: s.url })), id);
    for (const c of webPage.citation) assert.deepEqual(Object.keys(c).sort(), ['@type', 'name', 'url'], id);
  }
  assert.ok(citing > 0);
  // A localized page cites the names it shows, in its own language, not the English ones.
  const translated = publishedToolPages().filter(({ page }) => page.lang !== 'en' && page.sources.some((src, i) => src.name !== engineToolBySlug(page.enSlug).sources[i].name));
  assert.ok(translated.length > 0, 'a localized page with a source title in its own language');
});

test('a page in another language does not call the site English', () => {
  for (const { id, page, crumbs } of publishedToolPages()) {
    const site = toolPageJsonLd(page, crumbs).find((n) => n && n['@type'] === 'WebSite');
    if (page.lang === 'en') assert.equal(site.inLanguage, 'en', id);
    else assert.equal('inLanguage' in site, false, id);
    assert.equal(site['@id'], `${SITE_URL}/#website`, id);
  }
});

test('hub: no dangling @id', () => {
  const nodes = hubJsonLd({ title: 'T', description: 'D' }, [{ name: 'LIVDAR', path: '/' }, { name: 'Tools', path: TOOLKIT_BASE }]);
  const { defined, referenced } = ids(nodes);
  for (const r of referenced) assert.ok(defined.has(r), `${r} referenced but not defined`);
  assert.equal(nodes[0]['@type'], 'CollectionPage');
});

// The hub of each published language lists its tools as the English hub does:
// a CollectionPage whose items are the hub's cards, in order, with their names
// and links, and the site nodes it refers to.
test('localized hubs: a CollectionPage of the tools the hub lists, every @id defined', () => {
  const langs = publishedLocalizedLangs(PRODUCTION);
  assert.equal(langs.length, 9);
  for (const lang of langs) {
    const crumbs = [{ name: 'LIVDAR', path: '/' }, { name: UI[lang].tools, path: localizedHubPath(lang) }];
    const nodes = localizedHubJsonLd(lang, crumbs, PRODUCTION);
    const { defined, referenced } = ids(nodes);
    for (const r of referenced) assert.ok(defined.has(r), `${lang}: ${r} referenced but not defined`);
    assert.deepEqual(nodes.map((n) => n['@type']), ['CollectionPage', 'BreadcrumbList', 'Organization', 'WebSite'], lang);
    const [page, , , site] = nodes;
    const cards = routedLocalizedPages(PRODUCTION).filter((p) => p.lang === lang).map(localizedCard);
    assert.ok(cards.length > 0, lang);
    assert.equal(page.name, hubUi(lang).hubTitle, lang);
    assert.equal(page.description, hubUi(lang).hubDescription, lang);
    assert.equal(page.url, SITE_URL + localizedHubPath(lang), lang);
    assert.equal(page.inLanguage, lang, lang);
    assert.equal(page.mainEntity.numberOfItems, cards.length, lang);
    assert.deepEqual(page.mainEntity.itemListElement.map((i) => [i.position, i.name, i.url]), cards.map((c, i) => [i + 1, c.name, SITE_URL + c.href]), lang);
    assert.equal('inLanguage' in site, false, lang);
  }
  // On a preview nothing is indexable, so the hub lists no tool in its data.
  assert.equal(localizedHubJsonLd('de', [{ name: 'LIVDAR', path: '/' }], { VERCEL_ENV: 'preview' })[0], null);
});
