// Structured data for LIVDAR Tools pages.
//
// Every page's JSON-LD is one self-contained set: the Organization and WebSite
// nodes that the WebApplication, WebPage and CollectionPage refer to by @id are
// emitted on the same page, from the same shared builders the home page uses
// (lib/seo.js), so no @id reference on a toolkit page is left dangling.

import { TOOLKIT_BASE, TOOLKIT_LOCALE, toolPath, TOOLS, REVIEWED } from './registry.js';
import { organizationSchema, websiteSchema, breadcrumbSchema, faqSchema, webPageSchema, collectionPageSchema } from '../seo.js';
import { SITE_URL } from '../routes.js';
import { PAGE_TOOLS } from '../tools-engine/tools.js';

export function toolSchema(tool) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: tool.name,
    description: tool.description,
    url: SITE_URL + toolPath(tool.slug),
    applicationCategory: tool.category === 'work' ? 'BusinessApplication' : tool.category === 'travel' ? 'TravelApplication' : 'UtilitiesApplication',
    operatingSystem: 'Any (runs in the browser)',
    browserRequirements: 'Requires JavaScript',
    isAccessibleForFree: true,
    inLanguage: TOOLKIT_LOCALE,
    publisher: { '@id': `${SITE_URL}/#organization` },
  };
}

// The nodes referenced by @id from the page nodes.
export function siteNodes() {
  return [organizationSchema(), websiteSchema(TOOLKIT_LOCALE)];
}

export function toolPageJsonLd(tool, crumbs) {
  return [
    toolSchema(tool),
    webPageSchema({ name: tool.title, description: tool.description, path: toolPath(tool.slug), locale: TOOLKIT_LOCALE, dateModified: REVIEWED }),
    breadcrumbSchema(crumbs),
    faqSchema(tool.faq),
    ...siteNodes(),
  ];
}

export function hubJsonLd(hub, crumbs) {
  return [
    collectionPageSchema({ name: hub.title, description: hub.description, path: TOOLKIT_BASE, locale: TOOLKIT_LOCALE, items: [...TOOLS, ...PAGE_TOOLS.filter((t) => t.status === 'APPROVED')].map((t) => ({ name: t.name, path: toolPath(t.slug) })) }),
    breadcrumbSchema(crumbs),
    ...siteNodes(),
  ];
}
