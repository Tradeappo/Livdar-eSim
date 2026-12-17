// Sitemap entries for LIVDAR Tools, served by app/sitemap.js as one extra
// sitemap id, 'en-toolkit' (/sitemap/en-toolkit.xml), and listed in the
// /sitemap.xml index.

import { absolute } from '../routes.js';
import { TOOLS, TOOLKIT_BASE, toolPath, REVIEWED } from './registry.js';
import { PAGE_TOOLS } from '../tools-engine/tools.js';

// Engine tools join the sitemap only when the owner approved them; the tests
// fail if an approved tool does not pass the quality gate.
export const approvedEngineTools = () => PAGE_TOOLS.filter((t) => t.status === 'APPROVED');

export const TOOLKIT_SITEMAP_ID = 'en-toolkit';

export function toolkitSitemapEntries() {
  const lastModified = new Date(REVIEWED + 'T00:00:00Z');
  return [
    { url: absolute(TOOLKIT_BASE), lastModified, changeFrequency: 'monthly', priority: 0.6 },
    ...TOOLS.map((t) => ({ url: absolute(toolPath(t.slug)), lastModified, changeFrequency: 'monthly', priority: 0.6 })),
    ...approvedEngineTools().map((t) => ({ url: absolute(toolPath(t.slug)), lastModified: new Date(t.approvedOn + 'T00:00:00Z'), changeFrequency: 'monthly', priority: 0.6 })),
  ];
}
