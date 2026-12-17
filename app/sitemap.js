// Sitemap index, split by market and by cluster.
//
// Every entry is generated from the same source that drives generateStaticParams
// (lib/resolve.js and the content registry), so the sitemap cannot list a page
// that was never built and cannot omit a page that was. Nothing unpublished and
// nothing noindex can appear here, because nothing unpublished has a route.

import { REGIONS } from '../lib/destinations.js';
import { contentLocales, publishedDestinationIds, publishedGuideSlugs, publishedRegionIds, legalContent, LEGAL_KINDS } from '../lib/content/index.js';
import { routes, absolute } from '../lib/routes.js';
import {
  homeAlternates,
  hubAlternates,
  destinationAlternates,
  guideAlternates,
  regionAlternates,
  compatibilityAlternates,
  legalAlternates,
} from '../lib/seo.js';
import { lastModifiedFor, lastModifiedForRoute, lastModifiedForPage } from '../lib/content-freshness.js';
import { loadDataset as loadAtlas } from '../lib/atlas/data.js';
import { atlasSitemapIds, atlasSitemapEntries } from '../lib/atlas/sitemap.js';
import { atlasAlternates } from '../lib/atlas/serve.js';
import { buildModel as buildAtlasModel } from '../lib/atlas/model.js';
import { parseKey as parseAtlasKey } from '../lib/atlas/taxonomy.js';
import { toolkitSitemapEntries, TOOLKIT_SITEMAP_ID, toolkitSitemapIds, localizedToolkitSitemapEntries } from '../lib/toolkit/sitemap.js';
import { sitemapIds as atlasPageSitemapIds, sitemapEntries as atlasPageSitemapEntries, isPagesSitemap, isDirectorySitemap, directoryEntries, hubEntries } from '../lib/atlas/sitemap-pages.js';

const REGION_IDS = REGIONS.filter((r) => r.id !== 'global').map((r) => r.id);

// Next.js appends ".xml" itself, so the ids stay extension free.
export async function generateSitemaps() {
  const ids = [];
  contentLocales().forEach((locale) => {
    ids.push({ id: locale + '-core' });
    if (publishedDestinationIds(locale).length) ids.push({ id: locale + '-destinations' });
    if (publishedRegionIds(locale).length) ids.push({ id: locale + '-regions' });
    if (publishedGuideSlugs(locale).length) ids.push({ id: locale + '-guides' });
  });
  // Livdar Atlas: published pages only, one file per locale and page family.
  // The data page families are split by language and surface instead, so a
  // crawl log answers the surface question without a join.
  // LIVDAR Tools: the English hub and its tools in one file, plus one file per
  // language with published localized tools (none until approved).
  return ids.concat(atlasSitemapIds(loadAtlas())).concat(atlasPageSitemapIds()).concat(toolkitSitemapIds().map((id) => ({ id })));
}

// `routeKey` names the lib/routes.js route, so a page whose content changed after
// its family date carries its own version-controlled date (lib/content-freshness.js).
function entry(path, alternates, priority, changeFrequency, family = 'core', routeKey = null) {
  return {
    url: absolute(path),
    lastModified: lastModifiedForRoute(routeKey, family),
    changeFrequency,
    priority,
    alternates: alternates ? { languages: alternates } : undefined,
  };
}

function coreEntries(locale) {
  return [
    entry(routes.home(locale), homeAlternates(), 1.0, 'weekly', 'core', 'home'),
    entry(routes.esimHub(locale), hubAlternates('esim'), 0.9, 'weekly', 'core', 'esimHub'),
    entry(routes.regionsHub(locale), hubAlternates('regions'), 0.7, 'monthly', 'core', 'regionsHub'),
    entry(routes.guidesHub(locale), hubAlternates('guides'), 0.7, 'monthly', 'core', 'guidesHub'),
    entry(routes.compatibility(locale), compatibilityAlternates(), 0.6, 'monthly', 'core', 'compatibility'),
    ...LEGAL_KINDS.filter((k) => legalContent(locale, k)).map((k) =>
      entry(routes[k](locale), legalAlternates(k), 0.2, 'yearly', 'core', k)
    ),
  ];
}

function destinationEntries(locale) {
  return publishedDestinationIds(locale).map((id) =>
    entry(routes.destination(locale, id), destinationAlternates(id), 0.8, 'weekly', 'destinations')
  );
}

// Region pages carry a per-locale page date where their visible text or tiles
// changed after the family date (PAGE_LAST_MODIFIED in lib/content-freshness.js).
function regionEntries(locale) {
  return publishedRegionIds(locale).map((id) => ({
    ...entry(routes.region(locale, id), regionAlternates(id), 0.6, 'monthly', 'regions'),
    lastModified: lastModifiedForPage('regions', locale, id),
  }));
}

function guideEntries(locale) {
  return publishedGuideSlugs(locale).map((slug) =>
    entry(routes.guide(locale, slug), guideAlternates(slug), 0.6, 'monthly', 'guides')
  );
}

export default async function sitemap({ id }) {
  const raw = String(id || '');
  if (raw === TOOLKIT_SITEMAP_ID) return toolkitSitemapEntries();
  if (raw.endsWith('-toolkit') && toolkitSitemapIds().includes(raw)) return localizedToolkitSitemapEntries(raw.slice(0, -'-toolkit'.length));
  // The Atlas crawl directories, one entry per language the manifest publishes in. This used
  // to be a line in coreEntries() below, which runs only for the three locales with an eSIM
  // market, so it declared /ro/atlas/ (which has no Atlas pages and answers 404) and omitted
  // the seven directories that do exist.
  if (isDirectorySitemap(raw)) {
    return [...directoryEntries({ absolute }), ...hubEntries({ absolute })];
  }
  if (isPagesSitemap(raw)) {
    return atlasPageSitemapEntries(raw, { absolute, lastModified: lastModifiedFor('atlas') });
  }
  if (raw.startsWith('atlas-')) {
    const ds = loadAtlas();
    const isLive = (k) => ds.registry.entries[k] && ds.registry.entries[k].state === 'published';
    return atlasSitemapEntries(ds, raw, (key) => {
      const model = buildAtlasModel(ds, parseAtlasKey(key), isLive);
      return model ? atlasAlternates(ds, model).languages : undefined;
    });
  }
  const cut = raw.lastIndexOf('-');
  if (cut < 1) return [];
  const locale = raw.slice(0, cut);
  const kind = raw.slice(cut + 1);

  if (!contentLocales().includes(locale)) return [];

  if (kind === 'core') return coreEntries(locale);
  if (kind === 'destinations') return destinationEntries(locale);
  if (kind === 'regions') return regionEntries(locale);
  if (kind === 'guides') return guideEntries(locale);
  return [];
}
