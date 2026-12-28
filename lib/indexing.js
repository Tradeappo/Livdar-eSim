// One server-side decision for pages, robots, sitemaps and QA.
//
// Previews and staging must stay closed even if a broadly scoped environment
// variable accidentally says otherwise. Production can still be closed
// explicitly for an incident or a staged launch.
//
// The build kind comes from lib/deploy-env.js (LIVDAR_DEPLOY_ENV, else VERCEL_ENV),
// so the rule is the same on Vercel, on Cloudflare and in a local static export.
// A build that states no environment at all (local scripts, tests) keeps the old
// behaviour: indexable unless NEXT_PUBLIC_ALLOW_INDEXING is "false".
import { isClosedBuild } from './deploy-env.js';

export function indexingAllowed(env = process.env) {
  if (isClosedBuild(env)) return false;
  return env.NEXT_PUBLIC_ALLOW_INDEXING !== 'false';
}
