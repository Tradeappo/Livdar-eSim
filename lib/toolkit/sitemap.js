// Sitemap entries for LIVDAR Tools, served by app/sitemap.js as one extra
// sitemap id, 'en-toolkit' (/sitemap/en-toolkit.xml), and listed in the
// /sitemap.xml index.

import { absolute } from '../routes.js';
import { TOOLS, TOOLKIT_BASE, toolPath, REVIEWED } from './registry.js';
import { PAGE_TOOLS } from '../tools-engine/tools.js';
import { publishedLocalizedLangs, routedLocalizedPages, isLocalizationApproved, localizedPath, localizedHubPath, publishedToolAlternates } from '../tools-engine/i18n/index.js';
import { getLocale } from '../i18n.js';
import { EMBED_BASE } from './embeds.js';
import { isIndexHeld } from '../tools-engine/routing.js';

// Engine tools join the sitemap only when the owner approved them; the tests
// fail if an approved tool does not pass the quality gate.
export const approvedEngineTools = () => PAGE_TOOLS.filter((t) => t.status === 'APPROVED');
// The sitemap leaves out approved tools held out of the index (routing.js, INDEX_HOLD).
export const sitemapEngineTools = () => approvedEngineTools().filter((t) => !isIndexHeld(t.slug));

export const TOOLKIT_SITEMAP_ID = 'en-toolkit';

// One sitemap file per language with published localized tools
// ('de-toolkit', ...). None today: nothing localized is approved.
export const toolkitSitemapIds = (env = process.env) => [TOOLKIT_SITEMAP_ID, ...publishedLocalizedLangs(env).map((l) => `${l}-toolkit`)];
export const isToolkitSitemap = (id, env = process.env) => toolkitSitemapIds(env).includes(id);

const languagesOf = (pairs) => (pairs ? Object.fromEntries([...pairs.map(([l, p]) => [getLocale(l)?.hreflang ?? l, absolute(p)]), ['x-default', absolute(pairs[0][1])]]) : undefined);
const withAlternates = (entry, pairs) => (pairs ? { ...entry, alternates: { languages: languagesOf(pairs) } } : entry);

export function toolkitSitemapEntries() {
  const lastModified = new Date(REVIEWED + 'T00:00:00Z');
  return [
    { url: absolute(TOOLKIT_BASE), lastModified, changeFrequency: 'monthly', priority: 0.6 },
    ...TOOLS.map((t) => withAlternates({ url: absolute(toolPath(t.slug)), lastModified, changeFrequency: 'monthly', priority: 0.6 }, publishedToolAlternates(t.slug, toolPath(t.slug)))),
    ...sitemapEngineTools().map((t) => withAlternates({ url: absolute(toolPath(t.slug)), lastModified: new Date(t.approvedOn + 'T00:00:00Z'), changeFrequency: 'monthly', priority: 0.6 }, publishedToolAlternates(t.slug, toolPath(t.slug)))),
    // The embed gallery (lib/toolkit/embeds.js); the embed pages themselves stay out.
    { url: absolute(EMBED_BASE), lastModified, changeFrequency: 'monthly', priority: 0.4 },
  ];
}

export function localizedToolkitSitemapEntries(lang, env = process.env) {
  if (!publishedLocalizedLangs(env).includes(lang)) return [];
  const lastModified = new Date(REVIEWED + 'T00:00:00Z');
  const pages = routedLocalizedPages(env).filter((p) => p.lang === lang && isLocalizationApproved(p));
  return [
    { url: absolute(localizedHubPath(lang)), lastModified, changeFrequency: 'monthly', priority: 0.5 },
    ...pages.map((p) => withAlternates({ url: absolute(localizedPath(lang, p.slug)), lastModified, changeFrequency: 'monthly', priority: 0.6 }, publishedToolAlternates(p.enSlug, toolPath(p.enSlug)))),
  ];
}

// Every URL the Toolkit sitemaps list in a build: the 'en-toolkit' file and the
// file of each published language, mapped as app/sitemap.js and the static
// export map them. IndexNow (scripts/indexnow-submit.mjs) allows exactly these.
export const toolkitSitemapUrls = (env = process.env) => toolkitSitemapIds(env)
  .flatMap((id) => (id === TOOLKIT_SITEMAP_ID ? toolkitSitemapEntries() : localizedToolkitSitemapEntries(id.slice(0, -'-toolkit'.length), env)))
  .map((e) => e.url);
