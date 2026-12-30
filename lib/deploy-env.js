// Which kind of build this is, decided once and independently of the hosting provider.
//
// The site used to read VERCEL_ENV directly. That works on Vercel and nowhere else: a
// Cloudflare build, a GitHub Actions build or a local static export has no VERCEL_ENV,
// and "no VERCEL_ENV" used to mean "behave like production" (indexable) by accident.
//
// LIVDAR_DEPLOY_ENV is the provider-neutral switch:
//
//   production    the build that serves livdar.com
//   staging       an isolated copy for QA (Cloudflare workers.dev, a static export); never indexable
//   preview       a review build of a branch; never indexable
//   development   `next dev` / local runs
//
// Precedence, fail-closed:
//   1. LIVDAR_DEPLOY_ENV when set. An unknown value is treated as "preview" (closed).
//   2. VERCEL_ENV when set (production / preview / development), so Vercel keeps working
//      exactly as before without any new variable.
//   3. Otherwise "unset": local scripts and tests. Kept distinct so existing behaviour
//      (unset = indexable unless NEXT_PUBLIC_ALLOW_INDEXING=false) does not change.
//
// If the two providers disagree (LIVDAR_DEPLOY_ENV=production on a Vercel preview), the
// more closed answer wins: see isProductionBuild().
//
// Three questions stay separate on purpose and must not be collapsed into one:
//   - isProductionBuild(): is this the build that serves production? (routing of published pages)
//   - indexingAllowed() in lib/indexing.js: may crawlers index what this build serves?
//   - content approval (APPROVED / HOLD / BLOCKED, approved localizations): lives in each
//     registry and is NEVER implied by the build kind. A production build only ever routes
//     what the registry approved; a staging build may show more, and is noindex.

export const DEPLOY_ENVS = Object.freeze(['production', 'staging', 'preview', 'development']);

function norm(v) {
  return String(v ?? '').trim().toLowerCase();
}

/** The provider-neutral build kind: one of DEPLOY_ENVS, or 'unset'. */
export function deployEnv(env = process.env) {
  const own = norm(env.LIVDAR_DEPLOY_ENV);
  if (own) return DEPLOY_ENVS.includes(own) ? own : 'preview';
  const vercel = norm(env.VERCEL_ENV);
  if (vercel === 'production') return 'production';
  if (vercel === 'development') return 'development';
  if (vercel) return 'preview';
  return 'unset';
}

/**
 * True only for the build that serves production. Every provider that states an
 * environment must agree: LIVDAR_DEPLOY_ENV=production on a Vercel preview is not production.
 */
export function isProductionBuild(env = process.env) {
  if (deployEnv(env) !== 'production') return false;
  const vercel = norm(env.VERCEL_ENV);
  return !vercel || vercel === 'production';
}

/** Builds that must never be indexable whatever any other flag says. */
export function isClosedBuild(env = process.env) {
  const kind = deployEnv(env);
  if (kind === 'staging' || kind === 'preview' || kind === 'development') return true;
  const vercel = norm(env.VERCEL_ENV);
  return Boolean(vercel) && vercel !== 'production';
}
