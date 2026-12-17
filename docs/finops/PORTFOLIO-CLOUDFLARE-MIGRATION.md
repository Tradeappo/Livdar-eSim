# Vercel to Cloudflare: portfolio migration runbook

Status 2026-12-17: evaluation and tooling done, pilots run locally, nothing deployed.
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
| `scripts/cf-migrate/sync-env.mjs` | Copies a Vercel project's production variables to Worker secrets through the two APIs; values never printed or written. Lists write-only ("sensitive") names that must come from their source systems. Dry run by default. |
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
| Parity | 66/73 paths identical on every compared field |
| Latency (local, prerendered pages) | p50 13 ms, p95 49 ms wall time |
| Failures | 4 Atlas routes with `dynamicParams = true` (cities, airports and their localized segments): 500 |

Root cause of the failures: 17 modules in `lib/atlas/` read about 64 MB of JSON shards with
`readFileSync` at request time (`outputFileTracingIncludes` in `next.config.mjs`). A Worker has
no file system for them and 64 MB of data cannot be bundled. The guard in `serve-pages.js`
throws as designed instead of caching empty pages. Fix options, in order of preference:

1. Prerender every eligible page of those routes (`dynamicParams = false`) so no request reads
   data at runtime; asset count stays well under 100,000 (Paid) and likely under 20,000.
2. Serve the shards as Worker static assets behind `run_worker_first` (not publicly listable)
   and read them through the `ASSETS` binding with an async loader.

The remaining differences: the `/` redirect goes straight to `/en/` instead of `/en` then
`/en/` (one hop fewer, same destination); content-type of empty redirect bodies (ignored now).

Second pilot (another portfolio app, Next 15 with Postgres and Stripe): build passes with
placeholder build-time values, 10.9 MB bundle, 41/41 sampled URLs at parity, server-rendered
pages at p50 37 ms wall time locally, which confirms the Paid-plan requirement unless pages
are served from the prerendered cache.

## Migration gates for every app (no step skips the one before)

1. `scan.mjs`: resolve blockers (native modules, headless browser, Node middleware).
2. `scaffold.mjs --write` on a branch; build locally; `parity.mjs` against production: 100%.
3. Staging on workers.dev (free): `--expect-noindex` parity, Stripe in test mode only, webhook
   signature check with `constructEventAsync`, login, invoice generation against test data,
   database read and write on a Neon branch, cron dispatch to staging URLs. No real payments.
4. Cutover by route or DNS only after 3 passes; Vercel deployment stays live and unchanged.
   Rollback: remove the Worker route or revert DNS (TTL 60 s set a day before); nothing on
   Vercel is deleted.
5. Observe 14 days (errors, CPU ms per request, conversion events) before disabling the Vercel
   project's builds; cancel the Vercel plan only after every production app passed step 5.

## Data and secrets that do not move by themselves

- The portfolio's Postgres databases are in Vercel-managed Neon organizations. Neon does not
  allow transfers out of Vercel-managed organizations: each database must be copied to a project
  in a Neon-managed organization (dump/restore with a write freeze; connection strings change).
  This must happen before the Vercel team is cancelled.
- Vercel Blob objects must be copied to R2 and stored URLs rewritten before cancellation.
- Vercel "sensitive" variables cannot be read back by any API. `sync-env.mjs` copies the readable
  ones and lists the rest; they come from their source systems (Stripe, Resend, Neon, providers).
- `NEXT_PUBLIC_*` values are inlined at build time: they must be in the build environment too.

## FinOps protections that stay on during the migration

Vercel ignored-build rules and disabled previews, the cost monitor, the GitHub Actions path
filters and concurrency limits, and the export gate stay unchanged until each app is cut over.
Workers Paid is not activated by any tool here; it needs the owner's explicit approval.
