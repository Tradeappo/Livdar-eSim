// Structured data for LIVDAR Tools pages.
//
// Every page's JSON-LD is one connected, self-contained set: the WebPage names
// the WebApplication as its main entity, and its breadcrumb trail and its
// publisher, by @id; the Organization and WebSite nodes that the page nodes
// refer to are emitted on the same page, from the same shared builders the
// home page uses (lib/seo.js), so no @id reference on a toolkit page is left
// dangling. Everything here restates what the page itself shows.

import { TOOLKIT_BASE, TOOLKIT_LOCALE, toolPath, TOOLS, REVIEWED } from './registry.js';
import { organizationSchema, websiteSchema, breadcrumbSchema, faqSchema, webPageSchema, collectionPageSchema } from '../seo.js';
import { SITE_URL } from '../routes.js';
import { PAGE_TOOLS } from '../tools-engine/tools.js';
import { routedLocalizedPages, localizedRobots, localizedCard, localizedHubPath, hubUi } from '../tools-engine/i18n/index.js';

const organization = () => ({ '@id': `${SITE_URL}/#organization` });

// The @id of a tool page's WebApplication and of its BreadcrumbList: the
// page's canonical URL with a fragment.
export const appId = (url) => `${url}#app`;
export const breadcrumbId = (url) => `${url}#breadcrumb`;

// The same node, with its @id right after its type.
const withId = ({ '@context': context, '@type': type, ...rest }, id) => ({ '@context': context, '@type': type, '@id': id, ...rest });

// The card name is an alternate name only where it is another name, not the
// H1 in other capitals ("Time Zone Converter" on the card, "Time zone
// converter" as the H1).
const sameName = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();

// The WebApplication of a tool page, named as the page names it: the H1, with
// the short card name as alternateName where that is a different name.
export function toolSchema(page) {
  const url = SITE_URL + page.path;
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    '@id': appId(url),
    name: page.h1,
    ...(page.name && !sameName(page.name, page.h1) ? { alternateName: page.name } : {}),
    description: page.description,
    url,
    applicationCategory: page.category === 'work' ? 'BusinessApplication' : page.category === 'travel' ? 'TravelApplication' : 'UtilitiesApplication',
    operatingSystem: 'Any (runs in the browser)',
    browserRequirements: 'Requires JavaScript',
    isAccessibleForFree: true,
    inLanguage: page.lang || TOOLKIT_LOCALE,
    publisher: organization(),
  };
}

// The sources a page lists, as the page lists them: the name it shows and,
// where there is one, the link. No date is added that the page does not show.
export const citations = (sources) => (sources || []).filter((s) => s && s.name).map((s) => ({ '@type': 'CreativeWork', name: s.name, ...(s.url ? { url: s.url } : {}) }));

// The nodes referenced by @id from the page nodes. The site has pages in
// several languages, so on a page in another language the WebSite node does
// not name one: it carries no inLanguage there.
export function siteNodes(lang = TOOLKIT_LOCALE) {
  const site = websiteSchema(TOOLKIT_LOCALE);
  if (lang !== TOOLKIT_LOCALE) delete site.inLanguage;
  return [organizationSchema(), site];
}

// The JSON-LD of one tool page, in any language. `page` is what the page
// shows: path (its canonical path), lang (the page language), locale (the
// WebPage inLanguage), h1, name (the card name), title, description,
// category, sources, faq and dateModified.
export function toolPageJsonLd(page, crumbs) {
  const url = SITE_URL + page.path;
  const lang = page.lang || TOOLKIT_LOCALE;
  const cited = citations(page.sources);
  return [
    toolSchema(page),
    {
      ...webPageSchema({ name: page.title, description: page.description, path: page.path, locale: page.locale || lang, dateModified: page.dateModified }),
      mainEntity: { '@id': appId(url) },
      publisher: organization(),
      breadcrumb: { '@id': breadcrumbId(url) },
      ...(cited.length ? { citation: cited } : {}),
    },
    withId(breadcrumbSchema(crumbs), breadcrumbId(url)),
    faqSchema(page.faq),
    ...siteNodes(lang),
  ];
}

// A tool of the registry (lib/toolkit/registry.js), as its page (ToolPage) shows it.
export const registryToolPage = (tool) => ({
  path: toolPath(tool.slug), lang: TOOLKIT_LOCALE, locale: TOOLKIT_LOCALE, h1: tool.h1, name: tool.name, title: tool.title,
  description: tool.description, category: tool.category, sources: tool.sources, faq: tool.faq, dateModified: REVIEWED,
});

export function hubJsonLd(hub, crumbs) {
  return [
    collectionPageSchema({ name: hub.title, description: hub.description, path: TOOLKIT_BASE, locale: TOOLKIT_LOCALE, items: [...TOOLS, ...PAGE_TOOLS.filter((t) => t.status === 'APPROVED')].map((t) => ({ name: t.name, path: toolPath(t.slug) })) }),
    breadcrumbSchema(crumbs),
    ...siteNodes(),
  ];
}

// The hub of one language, /{lang}/toolkit/, as the English hub: a
// CollectionPage with the tools it lists that are indexable in this build, in
// the order of its cards, named as its cards name them, and the site nodes.
export function localizedHubJsonLd(lang, crumbs, env = process.env) {
  const L = hubUi(lang);
  const items = routedLocalizedPages(env)
    .filter((p) => p.lang === lang && localizedRobots(p, env).index)
    .map(localizedCard)
    .map((c) => ({ name: c.name, path: c.href }));
  return [
    collectionPageSchema({ name: L.hubTitle, description: L.hubDescription, path: localizedHubPath(lang), locale: lang, items }),
    breadcrumbSchema(crumbs),
    ...siteNodes(lang),
  ];
}
