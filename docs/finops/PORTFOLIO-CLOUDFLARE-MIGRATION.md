# Vercel to Cloudflare: portfolio migration runbook

Status 2026-12-17: Workers Paid conditionally approved by the owner (target $5 to $8 a month in
total at current traffic), not activated yet. Tooling done, both pilots at parity locally,
nothing deployed.
Per-project findings, costs and the owner checklist are in the private report (not in this
public repository). This file is the reusable method and the evidence for this repository.

## Platform facts checked 2026-12-17 (Cloudflare docs)

| Limit | Workers Free | Workers Paid ($5/month account minimum) |
|---|---|---|
| Requests | 100,000/day | 10M/month included, then $0.30/M |
| CPU per request | 10 ms | 30 s default (up to 5 min); 30M CPU ms/month included, then $0.02/M |
| Worker size | 64 MiB uncompressed (the 3 MB/10 MB compressed limits were removed 2026-09-04) | 64 MiB |
| Static asset files per version | 20,000 | 100,000 |
| Requests to static assets | free, unlimited | free, unlimited |
| Cron Triggers per account | 5 | 1,000 |
| Workers Builds | 3,000 min/month, 2 vCPU, 1 concurrent | 6,000 min/month, 4 vCPU, then $0.005/min |
| Browser Rendering | 10 min/day | 10 h/month, then $0.09/h |

Consequences:

- Static sites, static exports and SPAs run on the Free plan at no cost (asset requests are free).
- A server-rendered Next.js request costs more than 10 ms CPU in practice (pilot below), so
  every server-rendered app needs Workers Paid. Free would fail requests with error 1102.
- Cloudflare recommends vinext for new Next.js apps; for existing apps OpenNext
  (`@opennextjs/cloudflare`) is the supported adapter that keeps `next build` unchanged.
  Version pairing: OpenNext 1.21.0 accepts Next >= 15.5.29; 1.21.1 requires >= 15.5.31.
  Node.js middleware (Next 15.2+) is not supported by OpenNext.

## Tooling (this directory set is provider-neutral and reusable)

| Tool | What it does |
|---|---|
| `scripts/cf-migrate/scan.mjs` | Reads a checkout (no install, no .env): framework, ISR, middleware, route handlers, Vercel-only packages, native modules, runtime file reads, Stripe sync webhooks, vercel.json crons/routing; env var names referenced in code. Verdict: target, plan, blockers. |
| `scripts/cf-migrate/scaffold.mjs` | Writes the standard `wrangler.jsonc` (+ `open-next.config.ts`) with FinOps defaults: CPU cap, preview URLs off, sampled logs, staging env with `LIVDAR_DEPLOY_ENV=staging`, no routes, no crons. Dry run by default; never overwrites. |
| `scripts/cf-migrate/parity.mjs` | Regression gate: compares a candidate (local workerd or staging) with production on status, redirect target, canonical, hreflang, robots, title, description, h1, JSON-LD; samples the sitemap; reports p50/p95 latency. `--expect-noindex` enforces noindex on staging. |
| `scripts/cf-migrate/secrets.mjs` | The one secret migration utility. `plan` and `owner-list` deduplicate names across the portfolio; `migrate` takes each value from the Vercel API (readable), the Neon API (database variables) or one owner values file, compares values by HMAC under a per-run random key to report shared credentials, and PUTs them to the Worker's secrets. Output is names and counts only. |
| `scripts/cf-migrate/sync-env.mjs` | Single-project predecessor of `secrets.mjs` (kept for its classifier and values-file parser). |
| `scripts/cf-migrate/bundle-runtime-files.mjs` | Copies the data files that server-rendered routes read at request time (from Next's `.nft.json` traces) into the Worker as Data modules, checks a size budget, the wrangler `rules` globs and the required runtime vars. Fails the build instead of shipping a Worker that 500s. |
| `scripts/cf-migrate/db-move.mjs` | Copies one Postgres database to another (`pg_dump -Fc`, `pg_restore`) and proves the copy: schema fingerprint, extensions, sequences, per-table row count and content checksum, plus a check that the source did not change meanwhile. Optionally keeps an encrypted backup with a manifest and restores it with the same verification. Connection strings and the passphrase only from env vars. |
| `scripts/finops/cf-usage-monitor.mjs` | Rolling 30-day requests and CPU per Worker from the Analytics API, projected against the Paid inclusions and a monthly budget; alerts on budget, 60% of a quota and Worker error rate. Prints ratios only. |
| `docs/finops/cf-app-deploy.workflow.yml` | Template for an app repository: manual dispatch, staging build and deploy, parity and performance gate, production version upload behind a required reviewer, one-command rollback. |
| `cloudflare/cron-dispatcher/` | One Worker, one Cron Trigger, every scheduled job of every project (Vercel Cron semantics: GET with `Authorization: Bearer <CRON_SECRET>`), so the Free plan's 5-trigger limit is never the reason to upgrade. |

## Pilot: this repository (livdar-site), local workerd, 2026-12-17

Commands: `npm ci`, `npm i --no-save @opennextjs/cloudflare@1.21.0 wrangler@4`, the
`open-next.config.ts` from `scaffold.mjs`, `LIVDAR_DEPLOY_ENV=staging npx opennextjs-cloudflare build`,
`npx opennextjs-cloudflare populateCache local`, `npx wrangler dev --local`, then `parity.mjs`
against the production origin with a 60-URL sitemap sample plus redirects, API, 404 and
dynamic routes.

| Measure | Result |
|---|---|
| Build | passes (full prebuild pipeline, quality gate, Atlas QA, `next build`, OpenNext bundle) |
| Worker bundle | 19,987 KiB uncompressed / 1,965 KiB gzip (limit 64 MiB) |
| Static assets incl. prerendered cache | 7,061 files (Free limit 20,000) |
| Parity, first run | 66/73 paths identical; 4 Atlas routes returned 500 |
| Parity, after the fixes below | 99/100 paths identical (80 sitemap samples), p50 19 ms, p95 42 ms |

Root cause of the 500s: Atlas modules read JSON shards with `readFileSync` at request time and
the Worker had no copy of them. Fix, with no change to application code: Workers expose bundled
modules on a read-only file system under `/bundle`, which is the Worker's working directory, so
`bundle-runtime-files.mjs` copies exactly the files traced for routes that still render at
runtime into `.open-next/` and wrangler uploads them as `Data` modules
(`find_additional_modules: true`, `rules: [{type: "Data", globs: ["data/**/*"]}]`). Routes
whose every page is prerendered are skipped. Result: 151 files, 13.1 MiB, well under the limit.
One 50 MiB shard is excluded because it is only reachable from fully prerendered child
sitemaps; the remaining edge case is an invented sitemap id of that group, which returns 500
instead of an empty sitemap.

Two more findings, both now enforced by the tooling:

- `LIVDAR_DEPLOY_ENV` must be a runtime var of the Worker (`vars`), not only a build variable.
  Without it the indexing and publication gates read the build as unset: staging pages said
  `index, follow` and unpublished Atlas pages could render. `scaffold.mjs` writes it for
  production and staging and `bundle-runtime-files.mjs --require-var` fails the build if missing.
- The default OpenNext incremental cache is read-only. The scaffold now wraps it in the regional
  cache (Cache API, free, per data center): first render 578 ms, then 18 ms locally.

The remaining difference: the `/` redirect goes straight to `/en/` instead of `/en` then
`/en/` (one hop fewer, same destination). Not customer-facing: the public `/` is served by
another app.

Second pilot (another portfolio app, Next 15 with Postgres and Stripe): build passes with
placeholder build-time values, 10.9 MB bundle, 41/41 sampled URLs at parity, server-rendered
pages at p50 37 ms wall time locally, which confirms the Paid-plan requirement unless pages
are served from the prerendered cache. Its Stripe webhook verified a signed test event (200) and
rejected a tampered one (400) with the synchronous `stripe.webhooks.constructEvent` under
`nodejs_compat`: no code change needed.

## livdar.com production topology on Workers (prepared 2026-12-19, not live)

- `livdar-site` Worker: production build of `main` (`build-livdar-site.sh production`, which now
  fails when `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_GTM_ID` or `NEXT_PUBLIC_CLARITY_ID` is missing),
  `workers_dev` false, no route. Its only entry point is the service binding `SITE` of the front
  Worker `livdar-origin-fallback`.
- The front Worker sends every request it does not route elsewhere (Toolkit, LIVDAR app; Atlas
  paths never reach it) to `SITE`. A throw or a 5xx on GET/HEAD is retried once on the Vercel
  origin while it still exists; a plain-text var `ORIGIN_MODE=vercel` restores the Vercel path
  without a code change.
- Edge cache in the front Worker (Cache API of the zone, no KV/R2/D1): only GET on the apex host,
  no Authorization, Range or Next.js RSC/router/action request header, not `/api/*`; only 200
  answers without Set-Cookie, without private/no-store/no-cache, with `s-maxage` > 0 and no Vary
  beyond the Next.js router headers. Fresh for `s-maxage` capped at 300 s, then served stale for up
  to `stale-while-revalidate` (capped at one day) while one background refresh runs, so a release
  is visible within one request after 5 minutes. `EDGE_CACHE_GEN` in the cache key drops every
  entry at once. Browsers get `public, max-age=0, must-revalidate` for Next.js generated
  `s-maxage` headers, as Vercel sends them.
- Measured on 30 front-routed sitemap URLs through the real binding, warm: parity 30/30 (status,
  canonical, title, meta robots, description, H1, hreflang) and robots.txt, sitemaps, llms.txt and
  the IndexNow key byte-identical to Vercel. The 30-URL sample of the staging run is 29/30 Atlas
  pages, which the zone routes to `livdar-atlas`: that sample does not measure this origin.
- Version overrides (`Cloudflare-Workers-Version-Overrides`) only reach versions that are part of
  the active deployment, so an uploaded but undeployed version cannot be tested on the real route;
  the first on-route test of a candidate is a canary.

## Migration gates for every app (no step skips the one before)

1. `scan.mjs`: resolve blockers (native modules, headless browser, Node middleware).
2. `scaffold.mjs --write` on a branch; build locally; `parity.mjs` against production: 100%.
3. Staging on workers.dev: `--expect-noindex` parity with `--max-p95 1500 --max-p95-vs-ref 1.5`,
   Stripe in test mode only, signed test webhook events, login, invoice generation against test data,
   database read and write on a Neon branch, cron dispatch to staging URLs. No real payments.
4. Cutover by route or DNS only after 3 passes; Vercel deployment stays live and unchanged.
   Rollback: remove the Worker route or revert DNS (TTL 60 s set a day before); nothing on
   Vercel is deleted.
5. Observe 14 days (errors, CPU ms per request, conversion events) before disabling the Vercel
   project's builds; cancel the Vercel plan only after every production app passed step 5.

## Secrets

`secrets.mjs` moves every production variable of every project through supported mechanisms
only; Vercel's write-only ("sensitive") protection is never bypassed.

1. Readable values come from the Vercel API.
2. Database variables injected by the Neon integration come from the Neon API (a pooled and a
   direct connection URI give every derived name, including prefixed ones).
3. Secrets used only between our own systems (cron and admin session secrets) get a new random
   value at cutover.
4. Everything else is listed once by `owner-list`, deduplicated across projects and grouped by
   the provider that issues it (Stripe, Resend, Oblio, ...). The owner fills one values file
   from the providers' dashboards or an existing secret store; a plain `KEY` applies to every
   project that needs it, `project:KEY` overrides it for one project.

Nothing that signs links already sent to customers or salts stored hashes is regenerated.
`NEXT_PUBLIC_*` values are written only to a local build env file (mode 600) because they are
inlined at build time.

## Databases

Leaving Vercel does not require moving a database on day one. The apps keep their existing
connection strings during the app migration, which moves no data. But databases created through
the Vercel Marketplace live in Vercel-managed Neon organizations: Neon cannot transfer projects
out of them, and removing the integration deletes them. So before the Vercel team is cancelled,
each database is copied to a Neon-managed organization:

1. Create the target project (same Postgres major or newer, same region).
2. Start a write freeze (maintenance or read-only flag; pause scheduled jobs).
3. `SRC_URL=... DST_URL=... BACKUP_KEY=... node scripts/cf-migrate/db-move.mjs --from-env SRC_URL --to-env DST_URL --apply --keep-backup DIR --backup-key-env BACKUP_KEY`
   (the client must be at least the source's major version). It refuses a non-empty target,
   exits 1 if any table, sequence, extension or the schema differs, or if the source changed
   during the copy, and deletes its plaintext dump. With `--keep-backup` it keeps an encrypted
   copy (AES-256-GCM, key derived with scrypt from a passphrase of at least 20 characters) and
   a manifest with the file's SHA-256 and per-table row counts and checksums. `DIR` must be
   outside the repository and outside CI artifacts; the passphrase goes in a password manager.
4. Prove the backup restores before relying on it: `--restore-from DIR/<file>.dump.enc --to-env
   SCRATCH_URL --backup-key-env BACKUP_KEY --apply` into an empty scratch database checks the
   SHA-256, decrypts to a private temporary directory, restores, deletes the plaintext and
   compares the result with the manifest. A wrong passphrase or an altered file is refused.
5. Put the new connection string in the Worker secret, redeploy, run the app's tests against
   it, end the freeze.
6. Rollback: put the old string back. The source is never modified or deleted by the tool, and
   the Vercel team is cancelled only after every app has run on its new database; the encrypted
   backup is a second rollback point that survives the source.

Vercel Blob objects are copied before cancellation to an object store the portfolio already
pays for, or to R2 (R2 writes need the owner's approval), and stored URLs are rewritten.

## FinOps protections that stay on during the migration

Vercel ignored-build rules and disabled previews, the cost monitor, the GitHub Actions path
filters and concurrency limits, and the export gate stay unchanged until each app is cut over.
Workers Paid is not activated by any tool here; it needs the owner's explicit approval.

Safeguards once Workers Paid is on (it has no hard spending cap):

- CPU cap per request in every `wrangler.jsonc`: 300 ms for server-rendered Next.js (pilots
  measured 40 to 90 ms uncached), 50 ms for everything else. A runaway request fails instead of
  billing CPU.
- Prerendered pages are static assets (free); rendered pages go through the regional cache.
- `cf-usage-monitor.mjs` daily from a private repository: projected month against the budget
  and against 60% of the included requests and CPU.
- Preview URLs off, sampled logs, no Logpush, no Workers Builds (builds run in CI).
