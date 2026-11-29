# SEO / GEO / AEO department: portfolio ledger

Persistent state for the scheduled SEO runs. Each run appends a dated entry and
updates the inventory. Read this first; reuse what is here.

## Inventory (verified 2026-11-29)

| Site | Repo | Host | Prod branch | robots / sitemap / llms.txt | Notes |
|---|---|---|---|---|---|
| livdar.com (root `/`) | Tradeappo/city-pulse-app (`frontend/`) | Vercel `city-pulse-app` behind Cloudflare | **`hotfix/livdar-auth-security-20261126`** (main is Sept, do NOT merge main into prod) | served by Livdar-eSim | React SPA; LIVDAR City Pulse + Walking Tour live here |
| livdar.com `/{en,de,ro}/…` eSIM | Tradeappo/Livdar-eSim | origin behind Cloudflare | main | 200 / 200 (index of ~100 sitemaps) / 200 | |
| livdar.com Atlas (`/en/atlas/`, `/en/cities/`, `/de/wetter/`…) | Tradeappo/Livdar-eSim (`lib/atlas`, `scripts/atlas`) | Cloudflare Worker `livdar-atlas` (+ `livdar-atlas-staging`), ~110 routes | main + atlas-* workflows | `/sitemap/atlas-*` via worker | Sample of 15 URLs: all 200, self-canonical, JSON-LD, no noindex |
| livdar.com fallback | worker `livdar-origin-fallback` on `livdar.com/*`, `www.livdar.com/*` | Cloudflare + R2 snapshot | — | — | Serves R2 snapshot only when origin 5xx/402; www→apex 308; `/__fallback-health` |
| Livdar Pulse Integrated | Tradeappo/livdar-pulse-integrated | Vercel `livdar-pulse-integrated` | — | — | Part of LIVDAR (Pulse feed / Walking Tours), not a separate brand |
| Walking Tour QA | (Vercel `livdar-walking-tour-qa`) | Vercel | — | — | LIVDAR QA project |
| www.cartela.credit | Tradeappo/cartela-credit | Vercel | main | 200/200/200 | apex 308→www |
| www.meniudigital.restaurant | Tradeappo/meniudigital.restaurant | Vercel | main | 200/200/200 | |
| www.foiauto.co | Tradeappo/foiauto.co | Vercel | main | 200/200/200 | |
| ifunciara.ro | Tradeappo/cfunciara-platform | Vercel | main | 200/200/200 | |
| www.certificatconstatator.net | Tradeappo/certificaticonstator | Vercel | main | 200/200/200 | NB `certificatconstatator.ro` is an unrelated Express site |
| smspro.ro | Tradeappo/sms-marketing-platform | Vercel | main | 200/200/200 | worker `smspro-cron` on Cloudflare |

Existing SEO Atlas infrastructure (reuse, do not rebuild): `Livdar-eSim/docs/atlas*.md`,
`docs/seo-scale-runbook.md`, `scripts/atlas/*`, `scripts/seo-*.mjs`, `.github/workflows/atlas-*.yml`
(ci, generate, ingest, keywords, monitor, publish, search-console), `data/seo-operations.json`,
`reports/atlas/product-seo-map.*`. Per-site prior work: cfunciara `reports/58,77,80-*seo*`,
sms `docs/GEO-*.md` + `docs/seo-exports/`, cartela `src/components/seo`, foiauto/certificat `public/llms.txt`.

## Run log

### 2026-11-29
- Inventory above built from Cloudflare (scripts, routes), Vercel (team `3-business`) and live probes.
- Finding: livdar.com `/` (React SPA) had no H1, no JSON-LD, generic description; non-JS crawlers
  (Ahrefs, GPTBot, ClaudeBot, PerplexityBot) saw an empty page.
- Fix: city-pulse-app `claude/modest-newton-2xvaia` @ eda7894, based on production commit 21ac8ec:
  Organization+WebSite JSON-LD, OG tags, descriptive title/description, `<noscript>` H1 + summary +
  hub links (all 200). No hreflang (root is not a translation of /en/).
- Blocker: production for this project is deployed from a hotfix branch, so shipping needs the
  owner to merge into `hotfix/livdar-auth-security-20261126` (or redeploy from this branch)
  and to reconcile `main` with that branch. Merging the PR into `main` would roll back the
  security hotfix if `main` were deployed.
- Watch: SPA serves the same `<link rel="canonical" href="https://livdar.com/">` on every client
  route (pre-existing); Walking Tour / Pulse deep links therefore canonicalise to `/`.

## Next run backlog
1. Confirm the city-pulse root change is live (JSON-LD present at `/`).
2. Per-route canonical/title for SPA routes (Walking Tour, Pulse) or prerender them.
3. GSC/Ahrefs: pull 28-day deltas per site (Ahrefs MCP + `atlas-search-console` workflow).
4. Re-check cartela/meniudigital/foiauto/ifunciara/smspro templates for H1/JSON-LD regressions.
