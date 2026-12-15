// Sitemap entries for LIVDAR Tools. Ready to be listed by app/sitemap.js as
// one extra sitemap id, 'en-toolkit'. Phase 1 does not edit app/sitemap.js,
// which is shared by every surface of the site: the two-line patch is in
// docs/livdar-tools/sitemap-integration.md and waits for approval.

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
