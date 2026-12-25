# Infrastructure and FinOps guardrails

These instructions apply to all automated and human changes (Claude Code, Codex, ChatGPT agents,
CI). Preserve existing product, SEO, security and publication requirements.

## Rules

- No paid plan activation, upgrade, new billable resource or operation with unconfirmed incremental cost without explicit owner approval.
- Before any build/deploy, check account plan, remaining quota, expected incremental cost, and existing running jobs. If unavailable, stop the billable operation; continue offline work.
- Batch related changes; do not deploy per edit. Prefer local tests and existing free resources. Never assume GitHub Actions or Cloudflare builds are free.
- Keep production deployment and preview deployment separate. Verify Vercel ignore-build rules and do not bypass them for agent-generated branches.
- Measure project-level cost, distinguish full billing totals from sampled attribution, and preserve rollback.
- Never alter DNS, payment webhooks, secrets, or production routing until staging parity is tested and rollback is documented. Never expose secrets.
- Preserve APPROVED/HOLD/BLOCKED gates, canonicals, hreflang, URLs, sitemap and robots directives.
- Record actual commit, deployment, tests, and cost delta. Do not claim completion from API acceptance alone.
- Reuse existing Atlas Workers and R2; do not duplicate them. Do not delete the Vercel origin until production parity and rollback are confirmed.
- This repository is PUBLIC, and so are its Actions logs and artifacts. Never commit or print
  billing figures, other projects' data, Search Console data, or security findings here; keep
  them in `reports/private/` (gitignored) or the private repository `Tradeappo/seo-data`.
- Do not change repository visibility.
- Database transfer: agents and tests never connect to production or preview databases; use a
  local Postgres, PGlite, fixtures and mocks. Large shared non-transactional data is served from
  static files, CDN caching with ETag/304 or an included key-value store, never re-read from
  Postgres on every cold start. Neon Free quotas are never bypassed with new projects.
- Production tests: no real payments, refunds, orders, invoices, SMS or emails; production
  checks are a few anonymous GETs of public pages and health endpoints.
- API consumption: every paid third-party call has a timeout, a retry limit and a budget;
  shared responses are cached.
- The full mandatory rule set for every repository of the portfolio (costs, database transfer,
  build frequency, secrets, production testing, caching and storage, API limits, deployment
  verification and rollback) is `docs/finops/AGENT-GUARDRAILS.md`. Each application repository
  carries a copy in its own `AGENTS.md`.

## Facts verified 2026-12-17 (re-check before acting on them)

- `livdar.com/*` → Cloudflare Worker `livdar-origin-fallback` → `https://livdar-site.vercel.app`
  (Vercel team 3 Business, paid). **`livdar-site` is the production origin: never pause it or
  disconnect its git.** Atlas paths → Worker `livdar-atlas` (`cloudflare/routes.production.json`).
- Vercel project `livdar-esim` (Hobby team) builds the same repo and has `livdar.com` attached but
  is not on the request path; its builds are not billed.
- Since 2026-12-18 the Toolkit (`/en/toolkit/*`, `/toolkit-assets/*`, `/sitemap/en-toolkit.xml`) is
  served by Worker `livdar-toolkit` via a service binding in `livdar-origin-fallback`. A Toolkit change
  on `main` needs the production export and upload in `docs/finops/TOOLKIT-CLOUDFLARE.md` to go live.
- The fallback Worker injects an affiliate loader into HTML and routes LIVDAR app paths to
  `city-pulse-app`. Its deployed source is not in this repository: version it before changing it.

## Technical protections in place (do not weaken)

| Protection | Where |
|---|---|
| Preview deployments disabled | Vercel `livdar-site`, `meniudigital-restaurant`, `foiauto-co`; `city-pulse-app` and `livdar-walking-tour-qa` build a preview only for a commit tagged `[preview]` |
| Ignored build step: previews skipped; production skipped for docs/tests/CI-only commits; fail-safe builds on any doubt | Vercel `livdar-site`; source of truth `scripts/finops/vercel-ignore-build.sh` |
| Provider-neutral build kind (`LIVDAR_DEPLOY_ENV`, else `VERCEL_ENV`); staging/preview always noindex | `lib/deploy-env.js`, `lib/indexing.js` |
| Toolkit export gate: production artifact may contain only pages in the production sitemap; soft-404 pages dropped; staging noindex + no analytics | `scripts/finops/export-toolkit.mjs` |
| Path filters, concurrency (cancel superseded), timeouts, depth-1 sparse checkout, 7-day artifacts | `.github/workflows/toolkit-cloudflare.yml`, `atlas-ci.yml` |
| Cost anomaly monitor (no amounts in public logs) | `scripts/finops/cost-monitor.mjs`, template `docs/finops/cost-monitor.workflow.yml` |
| Neon transfer and compute monitor: alert at 80 % of a project's monthly transfer or CU-hours, or when the trend would exceed either; public output has levels only | `scripts/finops/neon-transfer-monitor.mjs`, template `docs/finops/neon-transfer-monitor.workflow.yml` |

## Before a deploy

1. `npm test` locally (and `node scripts/finops/export-toolkit.mjs --env production` for Toolkit changes).
2. Group commits; one push per reviewed batch.
3. Cloudflare: assets-only Workers and workers.dev staging are free; routes, DNS, R2 writes,
   Durable Objects, Workers Paid, Builds and Logpush need explicit approval.
4. See `docs/finops/TOOLKIT-CLOUDFLARE.md` for Toolkit staging, cutover and rollback.
