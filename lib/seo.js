import { getLocale, DEFAULT_LOCALE } from './i18n.js';
import { IDENTITY } from './content/legal.js';
import { routes, absolute, SITE_URL } from './routes.js';
import { indexingAllowed } from './indexing.js';
import { ui } from './content/ui.js';
import { localesWithDestination, localesWithGuide, localesWithRegion, localesWithCompatibility, localesWithLegal, contentLocales } from './content/index.js';

// Hreflang is only ever built from pages that exist. A cluster that points at a
// URL which was never published is worse than no cluster at all.
function cluster(pairs) {
  const languages = {};
  pairs.forEach(([locale, path]) => {
    const l = getLocale(locale);
    if (l) languages[l.hreflang] = absolute(path);
  });
  const fallback = pairs.find(([locale]) => locale === DEFAULT_LOCALE) || pairs[0];
  if (fallback) languages['x-default'] = absolute(fallback[1]);
  return languages;
}

// Indexing is opened only when the site runs on its own domain. A preview
// deployment carries a different host, and a preview that gets indexed competes
// with production for the same queries. robots.txt already blocks the crawl;
// this closes the same door at page level, so the two can never disagree.
const INDEXABLE = indexingAllowed();

// The social card. One image for the whole site, drawn by
// scripts/make-og-image.mjs and committed to public/img/.
//
// Ahrefs Site Audit reported "Open Graph tags incomplete" on 583 URLs and was
// right: every page carried six og tags and no og:image. The Twitter card was
// worse than incomplete, because `summary_large_image` promises an image and
// there was none, so a shared Livdar link rendered as a bare text stub.
//
// Absolute, because a relative og:image is ignored by most consumers. 1200x630
// because that is what every platform crops to. `alt` because the card carries
// words and a reader who cannot see it should still get them.
const OG_IMAGE = {
  url: absolute('/img/og-default.png'),
  width: 1200,
  height: 630,
  alt: 'Livdar: cost of living, salaries, holidays and rent, measured across 9 languages and 11 markets',
};

// The three hub types (esim, regions, guides) have no content document: their title and
// description come from the UI strings. Both the page metadata and the SEO baseline read them
// from here, so the baseline cannot record a different title from the one the page serves.
export const HUB_TITLE_SUFFIX = ' | LIVDAR';

export function hubHead(locale, hub) {
  const t = ui(locale);
  return { title: t.nav[hub] + HUB_TITLE_SUFFIX, description: t.hubMeta[hub], h1: t.nav[hub] };
}

export function buildMetadata({ title, description, path, locale, alternates, robots, type = 'website', image = OG_IMAGE }) {
  const canonical = absolute(path);
  return {
    title,
    description,
    alternates: {
      canonical,
      languages: alternates,
    },
    robots: INDEXABLE ? robots || { index: true, follow: true } : { index: false, follow: false },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: 'Livdar',
      locale,
      type,
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image.url],
    },
  };
}

export function homeAlternates() {
  return cluster(contentLocales().map((l) => [l, routes.home(l)]));
}

export function hubAlternates(kind) {
  const fn = kind === 'guides' ? routes.guidesHub : kind === 'regions' ? routes.regionsHub : routes.esimHub;
  return cluster(contentLocales().map((l) => [l, fn(l)]));
}

export function destinationAlternates(destinationId) {
  const locales = localesWithDestination(destinationId);
  return cluster(locales.map((l) => [l, routes.destination(l, destinationId)]));
}

export function guideAlternates(slug) {
  const locales = localesWithGuide(slug);
  return cluster(locales.map((l) => [l, routes.guide(l, slug)]));
}

export function regionAlternates(regionId) {
  return cluster(localesWithRegion(regionId).map((l) => [l, routes.region(l, regionId)]));
}

// The compatibility page has its own cluster. It used to borrow the eSIM hub's,
// which pointed every market at a page that is not its translation and left the
// page without a self reference.
export function compatibilityAlternates() {
  return cluster(localesWithCompatibility().map((l) => [l, routes.compatibility(l)]));
}

export function legalAlternates(kind) {
  return cluster(localesWithLegal(kind).map((l) => [l, routes[kind](l)]));
}

// Structured data. Only types the page genuinely satisfies. No Product schema
// while there is no product with a price, no FAQPage where the block is not a
// real question and answer list visible on the page.

export function organizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: 'LIVDAR',
    alternateName: 'Livdar',
    url: SITE_URL,
    slogan: 'Urban Life OS',
    description: 'LIVDAR is an Urban Life OS for visiting, moving to and living in cities: Atlas city data, Travel, Relocation, Walking Tour and Pulse.',
    knowsAbout: ['city data', 'cost of living', 'relocation', 'travel planning', 'walking tours', 'city events'],
    email: IDENTITY.contactEmail,
  };
}

export function websiteSchema(locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: 'LIVDAR',
    alternateName: 'LIVDAR Urban Life OS',
    url: absolute(routes.home(locale)),
    inLanguage: locale,
    publisher: { '@id': `${SITE_URL}/#organization` },
    // No SearchAction: the only search box was the legacy eSIM destination
    // filter, and LIVDAR no longer promotes that product.
  };
}

export function webPageSchema({ name, description, path, locale, pageType = 'WebPage', dateModified }) {
  return {
    '@context': 'https://schema.org',
    '@type': pageType,
    name,
    description,
    url: absolute(path),
    inLanguage: locale,
    isPartOf: { '@id': `${SITE_URL}/#website` },
    ...(dateModified ? { dateModified } : {}),
  };
}

export function articleSchema({ headline, description, path, locale, datePublished, dateModified }) {
  const url = absolute(path);
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline,
    description,
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    inLanguage: locale,
    author: { '@id': `${SITE_URL}/#organization` },
    publisher: { '@id': `${SITE_URL}/#organization` },
    ...(datePublished ? { datePublished } : {}),
    ...(dateModified ? { dateModified } : {}),
  };
}

export function breadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absolute(item.path),
    })),
  };
}

// A hub is a list of pages, and saying so is the one piece of structured data
// these three pages were missing. Only published URLs go in, so the list is a
// description of what exists rather than a claim about what might.
//
// Deliberately not ItemList with prices attached. There is no Offer anywhere on
// this site while the catalogue is illustrative, and a list that carried prices
// would be exactly the fabrication the sample marker exists to prevent.
export function collectionPageSchema({ name, description, path, locale, items }) {
  if (!Array.isArray(items) || !items.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    description,
    url: absolute(path),
    inLanguage: locale,
    isPartOf: { '@id': `${SITE_URL}/#website` },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: items.length,
      itemListElement: items.map((item, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: item.name,
        url: absolute(item.path),
      })),
    },
  };
}

export function faqSchema(faq) {
  if (!Array.isArray(faq) || faq.length < 2) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

export function jsonLd(objects) {
  return objects.filter(Boolean).map((o) => JSON.stringify(o));
}
