# LIVDAR Toolkit on Cloudflare: build, staging, cutover, rollback

Status (2026-12-17): artifact built and verified; staging and production deploys are waiting
for a Cloudflare API token. Nothing on livdar.com has changed.

## How livdar.com is served today (verified 2026-12-17)

| Path | Served by |
|---|---|
| `livdar.com/*`, `www.livdar.com/*` | Worker `livdar-origin-fallback` → `ORIGIN_URL=https://livdar-site.vercel.app` (Vercel team 3 Business). The Worker also injects an affiliate loader into HTML of non-app pages and routes the LIVDAR app paths to `city-pulse-app`. Its deployed source is **not** in this repository. |
| Atlas paths (107 patterns, `cloudflare/routes.production.json`) | Worker `livdar-atlas` (R2 `livdar-atlas-data`) |
| `/en/toolkit/**`, `/sitemap/en-toolkit.xml` | the fallback Worker → Vercel `livdar-site` (static prerendered pages) |

`livdar-site` is the production origin. The Vercel project `livdar-esim` (Hobby team) builds the
same repository and has `livdar.com` attached, but it is not on the request path while the
Worker route exists. Do not pause or disconnect `livdar-site`.

## Build the artifact (local or standard GitHub runner; free)

```bash
npm ci
node scripts/finops/export-toolkit.mjs --env staging      # noindex, no analytics ids
node scripts/finops/export-toolkit.mjs --env production   # indexable, same URLs as livdar.com
```

Output: `artifacts/toolkit-static/{staging,production}/` and `*.manifest.json` (files, sizes,
sha256, problems). The script exits 1 if any page, canonical, robots value, chunk or referenced
public file is wrong. 2026-12-17: 11 pages, 69 files, ~2.1 MiB, ~19 s.

Local QA, Workers-like serving (auto trailing slash, 404 page, `_headers`):

```bash
node scripts/finops/serve-static.mjs artifacts/toolkit-static/production 8787
node tests/e2e/toolkit-parity.mjs --candidate http://127.0.0.1:8787
```

Result 2026-12-17: 22/22 page × viewport checks pass against live livdar.com; head, JSON-LD,
headings, visible text, links and sitemap identical.

## Staging (free, workers.dev, noindex)

Needs one secret: a Cloudflare API token with **Account → Workers Scripts → Edit** only.

- GitHub: create environment `toolkit-staging` with secrets `CLOUDFLARE_API_TOKEN` and
  `CLOUDFLARE_ACCOUNT_ID` (`6399a10eac8a470f6a2d98a589e767c4`), then run workflow
  `toolkit-cloudflare` with mode `deploy-staging` (or `parity` to also run the browser QA).

### Token and GitHub environment setup (owner, about 5 minutes, free)

Cloudflare dashboard, My Profile, API Tokens, Create Token, Custom token:

| Field | Value |
|---|---|
| Permissions | Account, Workers Scripts, Edit (nothing else) |
| Account resources | Include, only the Livdar account `6399a10e...` |
| Zone resources | none (staging and the unrouted `upload-prod` need no zone access) |
| Client IP filtering | leave empty (GitHub-hosted runner IPs are not fixed) |
| TTL | an end date 90 days out; rotate after cutover |

Only the route-based cutover option below needs a second token with Zone, Workers Routes, Edit on
`livdar.com`. The service-binding option needs nothing beyond Workers Scripts, Edit.

GitHub, Settings, Environments:

| Environment | Secrets | Protection |
|---|---|---|
| `toolkit-staging` | `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` | deployment branches: protected branches plus `claude/*` |
| `toolkit-production` | the same two secrets | required reviewer: the owner; deployment branches: `main` only |

Environment secrets are only exposed to jobs that name the environment, so pull requests from
forks and the other workflows never see the token. Wrangler masks the token in logs; the workflow
prints no environment values.

No token in the session: the Cloudflare connector used for read-only checks is an OAuth session
whose calls carry inline content only, so it cannot upload the 69-file asset bundle. Cloudflare
Workers Builds (connect the repository in the dashboard) is the token-free alternative; it runs on
the free build quota but AGENTS.md requires explicit owner approval before enabling Builds.
- Locally: `npm ci --prefix cloudflare` then
  `cloudflare/node_modules/.bin/wrangler deploy --config cloudflare/toolkit/wrangler.staging.jsonc`.

The Worker is assets-only (no script), so requests cost nothing on the Workers Free plan. It has
no route on livdar.com; every response is `X-Robots-Tag: noindex`.

## Production state (cut over 2026-12-18, owner-approved)

`livdar.com/en/toolkit/*`, `/toolkit-assets/*` and `/sitemap/en-toolkit.xml` are served by the
assets-only Worker `livdar-toolkit` through option 1 below (service binding `TOOLKIT` in
`livdar-origin-fallback`, apex host, GET and HEAD only). `www.livdar.com`, `/toolkit/art/*` and
`/img/*` still come from Vercel. Source and rollback of the fallback Worker: private repository
`Tradeappo/seo-data`, `infra/cloudflare/livdar-origin-fallback/` (README lists the version ids).

Kept identical to the Vercel answers: page HTML and metadata, sitemap bytes, `308` to the
trailing-slash URL, `404` for explicit `.html` files, HSTS, the security headers and the affiliate
loader. RSC `.txt` payloads carry `X-Robots-Tag: noindex`. Errors or 5xx from `livdar-toolkit` fall
back to Vercel.

**Release process.** A Toolkit change merged to `main` reaches livdar.com only after:

```
node scripts/finops/export-toolkit.mjs --env production
npx wrangler deploy --config cloudflare/toolkit/wrangler.production.jsonc
```

The Vercel build alone no longer changes these paths, and the Toolkit sitemap is part of the
artifact, so a newly APPROVED tool needs this upload as well. Check afterwards with
`node tests/e2e/toolkit-parity.mjs --candidate https://livdar.com --reference https://livdar-site.vercel.app`.
Keep the Toolkit in the Vercel build (rollback target) for at least one full billing cycle.

## Production cutover (owner decision; not automated)

Preconditions: staging parity passed; this branch merged to `main`; the production artifact
uploaded as Worker `livdar-toolkit` (workflow mode `upload-prod`, unrouted).

**The affiliate loader must be preserved.** Live Toolkit pages receive it from
`livdar-origin-fallback`. A route straight to the assets Worker would drop it. Two safe options:

1. (Recommended) Start from the fallback Worker's source as versioned in the private repository
   `Tradeappo/seo-data` (`infra/cloudflare/workers/livdar-origin-fallback/`; verified byte-identical
   to the live script on 2026-12-17; never copy it into this public repository), then add a service binding `TOOLKIT` → `livdar-toolkit` and send
   `/en/toolkit/`, `/toolkit-assets/` and `/sitemap/en-toolkit.xml` to `env.TOOLKIT.fetch()`
   *before* its HTML post-processing, so the existing injection applies unchanged. Release it as
   a new version and promote with `wrangler versions deploy`.
2. Zone routes `livdar.com/en/toolkit/*`, `livdar.com/toolkit-assets/*` and
   `livdar.com/sitemap/en-toolkit.xml` → `livdar-toolkit`, **only** if the owner accepts losing
   the affiliate loader on Toolkit pages. Needs Zone → Workers Routes → Edit.

Verify after cutover: `scripts/finops/serve-static.mjs` is not involved; run
`node tests/e2e/toolkit-parity.mjs --candidate https://livdar.com` against a Vercel-served
reference (`--reference https://livdar-site.vercel.app`), check `curl -I` status codes, canonical,
robots, and that `/sitemap/en-toolkit.xml` is byte-identical in `loc`/`lastmod`.

## Rollback

- Option 1: `wrangler versions deploy <previous fallback version>@100%` (instant).
- Option 2: delete the three routes; the fallback Worker serves the same pages from Vercel again.

The Vercel Toolkit pages stay in the main build until Cloudflare has served production for a
full billing cycle without regressions; only then remove them from the Vercel build.

## Economics (be precise)

- The Toolkit's runtime cost on Vercel today is near zero (static prerendered pages, CDN hits).
- The cost is in **builds**: every Toolkit commit to `main` triggers a full `livdar-site` build.
  After cutover, Toolkit-only commits can be added to the Vercel ignored-build exclusions
  (`scripts/finops/vercel-ignore-build.sh`) and ship through this workflow instead (free runner,
  free assets-only Worker). Saving = full-site builds avoided for Toolkit-only commits; measure it
  with `scripts/finops/cost-monitor.mjs` before claiming a number.

## Tools Engine branch (`feature/livdar-tools-batch-2`)

Not merged to `main`; 257 registry entries (22 APPROVED, 80 HOLD, 2 BLOCKED, 153 MODE). Its
`lib/tools-engine/routing.js` defines `isProductionBuild` as `VERCEL_ENV === 'production'` and
routes HOLD and BLOCKED tools on every other build. **On a Cloudflare or local export
`VERCEL_ENV` is empty, so a production artifact would publish HOLD/BLOCKED pages** (noindex, but
public). Before that branch is merged or exported:

- replace its `isProductionBuild` with the one from `lib/deploy-env.js` (`LIVDAR_DEPLOY_ENV`
  first, then `VERCEL_ENV`), so `LIVDAR_DEPLOY_ENV=production` closes the preview routes;
- the export already sets `LIVDAR_ENGINE_PREVIEW=0` for production (closes them today), and
  fails if the production artifact contains any page that is not in the production Toolkit
  sitemap, i.e. anything not APPROVED;
- `APPROVED_LOCALIZATIONS` stays the only gate for translations; an APPROVED tool does not
  approve its translations.

Verified 2026-12-17 in an isolated worktree of `feature/livdar-tools-batch-2` (1ef5f75) with
this export script:

| Build (1ef5f75) | Without the patch | With the patch |
|---|---|---|
| Production export | fails the gate: the 22 APPROVED engine tools are in the sitemap but `noindex` (`engineRobots` keys on `VERCEL_ENV`) | passes: 33 pages, all indexable, no HOLD/BLOCKED page, `lab/` dropped (real 404) |
| Staging export | 156 pages in 10 languages, all noindex | same |
| `npm test` (after `atlas:shard`) | n/a | 877 tests, 864 pass, 0 fail |

### Integration steps (rehearsed 2026-12-17 on 2917415, again on a0ed027)

The branch now carries an earlier, staging-only copy of `scripts/finops/export-toolkit.mjs`
(commits edccc8f, 3b7edab, fa3abfb). Merging `main` after PR #143 conflicts in two files only:

1. `git merge origin/main` on `feature/livdar-tools-batch-2`.
2. `scripts/finops/export-toolkit.mjs`: take `main`'s version (`git checkout --theirs`). It is a
   superset: staging and production targets, publication gate, soft-404 drop (covers the
   preview-only `lab/` route the branch removed by hand), `data/` resolved through `lib/`.
3. `.gitignore`: take `main`'s block (it covers the branch's `/artifacts/` and
   `/.toolkit-export-*/` and adds `reports/private/`).
4. `git apply docs/finops/tools-engine-deploy-env.patch`: only `lib/tools-engine/routing.js`
   and `lib/tools-engine/i18n/edge-paths.js` change; `lib/deploy-env.js` and `lib/indexing.js`
   arrive with `main`.

Rehearsal result (local worktree, nothing pushed to the branch):

| Check | On 2917415 | On a0ed027 (14 commits later, same conflicts) |
|---|---|---|
| `npm test` (after `node scripts/atlas/shard-manifests.mjs`) | 946 tests, 933 pass, 0 fail | 976 tests, 935 pass, 0 fail |
| Quality gate | pass | pass |
| Production export | 33 pages, English only, `lab/` dropped, 0 gate problems | 33 pages, English only, `lab/` dropped, 0 gate problems |
| Staging export | 180 pages in 10 languages, all noindex, 0 gate problems | 182 pages in 10 languages, all noindex, 0 gate problems |
| Remaining direct `VERCEL_ENV` readers in app code | only `app/api/runtime/route.js` (diagnostics output, no routing) |

Translations stay gated by `APPROVED_LOCALIZATIONS` / `APPROVED_LOCALIZED_SLUGS` (both empty):
no localized page reaches the production artifact.
On Vercel nothing changes: without `LIVDAR_DEPLOY_ENV` the decision is still `VERCEL_ENV`.
