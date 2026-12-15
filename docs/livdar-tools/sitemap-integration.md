# Sitemap and discovery

**Status, 2026-12-15:** items 1 and 2 were approved and are applied. Item 3 is not.

# Original proposal

Phase 1 adds files only. Three shared resources would help the tools get
found, and each needs approval because it is shared by every surface of
livdar.com.

## 1. app/sitemap.js (recommended before launch)

Adds one sitemap file, `/sitemap/en-toolkit.xml`, with the hub and the ten
tools. No existing sitemap id, URL or entry changes.

```diff
+import { toolkitSitemapEntries, TOOLKIT_SITEMAP_ID } from '../lib/toolkit/sitemap.js';
 ...
 export async function generateSitemaps() {
   ...
-  return ids.concat(atlasSitemapIds(loadAtlas())).concat(atlasPageSitemapIds());
+  return ids.concat(atlasSitemapIds(loadAtlas())).concat(atlasPageSitemapIds()).concat([{ id: TOOLKIT_SITEMAP_ID }]);
 }
 ...
 export default async function sitemap({ id }) {
+  if (String(id || '') === TOOLKIT_SITEMAP_ID) return toolkitSitemapEntries();
   ...
```

The Cloudflare `livdar-atlas` worker only claims `/sitemap/atlas-*`, so `/sitemap/en-toolkit.xml` reaches this app. The sitemap index route (`app/sitemap.xml/route.js`) lists the ids from
`generateSitemaps()`, so it needs no edit. After deploy, submit the index again
in Search Console (no new property, no new key).

## 2. A link from the site footer (recommended)

One "Free tools" link in `components/Footer.jsx` to `/en/toolkit/`, English
pages only. Until then the tools are discoverable through the sitemap, the
hub and the cross links between the tool pages.

## 3. Links from Atlas tool pages (optional, after evaluation)

A "Related free tools" line on Atlas pages where the intent matches (for
example the Atlas holiday pages to the long weekend planner, the Atlas weather
pages to the weather finder). This changes Atlas templates, so it is left
until the 28-day evaluation shows the tools hold their own.

## Not needed

No Cloudflare route, worker, DNS record or Vercel project change:
`/en/toolkit/` is not an Atlas path, so the `livdar-origin-fallback` worker
sends it to this app, and the middleware passes it through (tested in
`tests/toolkit-registry.test.mjs`).
