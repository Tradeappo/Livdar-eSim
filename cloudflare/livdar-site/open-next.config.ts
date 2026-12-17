import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";
import { withRegionalCache } from "@opennextjs/cloudflare/overrides/incremental-cache/regional-cache";

// Prerendered pages are served from Workers static assets: no R2, KV or Durable Object, so
// nothing billable beyond Worker requests. Pages rendered on request are kept in the Cache API
// of each data center (free) for their revalidate period, so a page renders once per data
// center per period instead of on every request. The static store is read-only, so its
// "failed to set" log line on those renders is expected.
export default defineCloudflareConfig({
  incrementalCache: withRegionalCache(staticAssetsIncrementalCache, { mode: "long-lived" }),
  enableCacheInterception: true,
});
