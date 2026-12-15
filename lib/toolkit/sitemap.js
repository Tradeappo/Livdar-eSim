// Sitemap entries for LIVDAR Tools, served by app/sitemap.js as one extra
// sitemap id, 'en-toolkit' (/sitemap/en-toolkit.xml), and listed in the
// /sitemap.xml index.

import { absolute } from '../routes.js';
import { TOOLS, TOOLKIT_BASE, toolPath, REVIEWED } from './registry.js';

export const TOOLKIT_SITEMAP_ID = 'en-toolkit';

export function toolkitSitemapEntries() {
  const lastModified = new Date(REVIEWED + 'T00:00:00Z');
  return [
    { url: absolute(TOOLKIT_BASE), lastModified, changeFrequency: 'monthly', priority: 0.6 },
    ...TOOLS.map((t) => ({ url: absolute(toolPath(t.slug)), lastModified, changeFrequency: 'monthly', priority: 0.6 })),
  ];
}
