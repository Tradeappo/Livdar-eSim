# Wave 0 release runbook (Toolkit: 22 APPROVED engine tools and 64 localized pages)

Owner approval (2026-12-18): prepare Wave 0 on a release branch cut from `main` without the unapproved Atlas changes (`release/toolkit-wave0-2026-12-18`); ship the 22 APPROVED engine tools and the 64 localized pages together, not English alone; prepare and test the Cloudflare routing for every language at no extra cost. The production upload still needs the owner's explicit approval after independent verification. No other wave, tool or page is covered.

Wave 0 = 106 pages: the English hub, the 10 original tools, the 22 APPROVED engine tools, 64 localized pages (de 14, es 9, pl 9, pt 12, ja 8, id 4, ko 1, fr 5, it 2) and the 9 localized hubs; 10 sitemaps (`en-toolkit` and `{lang}-toolkit`).

## How production serves the Toolkit (read from Cloudflare, 2026-12-18)

- `livdar.com/*` runs through the Worker `livdar-origin-fallback`. On the apex host it sends `/en/toolkit`, `/en/toolkit/*`, `/toolkit-assets/*` and `/sitemap/en-toolkit.xml` to the assets-only Worker `livdar-toolkit` (service binding `TOOLKIT`); everything else goes to the Vercel origin, with an R2 snapshot fallback.
- Localized Toolkit paths (`/de/toolkit/...`, `/fr/toolkit/...` and the rest) are not sent to `livdar-toolkit`. Locales that are not a live eSIM market (es, fr, it, pl, pt, ja, ko, id) answer 307 to `/en/` in the front Worker; `/de/toolkit/...` reaches Vercel.
- The 307 on localized paths comes from the Vercel middleware, not the front Worker. The migration session prepared `livdar-origin-fallback` v11 (private branch, not deployed): on the apex host, GET/HEAD of `/{de,es,fr,it,pl,pt,ja,id,ko}/toolkit/*` and `/sitemap/{lang}-toolkit.xml` go to `livdar-toolkit` ahead of Vercel, with the same trailing-slash, HSTS and charset handling as English; a 404 from `livdar-toolkit` on a non-English path falls back to today's answer. No new binding, route or Worker.
- Wave 0 is therefore two uploads by the migration session, in this order: the static export to `livdar-toolkit`, then v11 of `livdar-origin-fallback`. Shipping the export without v11 would put hreflang on the English pages to localized URLs that still redirect, so the two go together (or the export waits).
- The sitemap index `/sitemap.xml` is rendered by `app/sitemap.js` on Vercel from `main`. Without a merge to `main` it keeps listing only `en-toolkit`; the 9 language sitemaps are still served and reachable through the hreflang of the English pages, and can be submitted in Search Console. Listing them in the index needs the release merged to `main`, a separate owner decision (it also deploys the consent banner change site-wide).

## Roles

- Release branch, approvals (`scripts/tools-engine/approve.mjs --slugs <22> --with-localizations --write`, 64 keys) and the export: the integration session.
- Upload to `livdar-toolkit` and any change to `livdar-origin-fallback`: the Cloudflare migration session only.
- Independent verification and the post-release checks: the research session.

## Checks before the upload

1. Exact commit of the release branch, recorded with the artifact.
2. `node scripts/finops/export-toolkit.mjs --env production` writes `artifacts/toolkit-static/production/` and `production.manifest.json` (commit, file list with sha256, sitemap counts). It builds English plus every language with an approved localization, renders the 10 sitemaps with Next's own serializer from `lib/toolkit/sitemap.js` (byte-identical to `app/sitemap.js` in the production build), and fails on any page outside the union of those sitemaps.
   Then `node scripts/tools-engine/verify-toolkit-artifact.mjs artifacts/toolkit-static/production --expect-localized`: 0 findings. It checks that the page set is the original tools, the hub, the 22 APPROVED tools and the approved localized pages (no HOLD or BLOCKED page), one self canonical on livdar.com per page, indexable robots meta, hreflang only to pages in the artifact, JSON-LD that parses and no internal Toolkit link to a page outside the artifact.
3. `npm test`, the quality gate, dashcheck, i18n audit, strategic data gate on the build output, bundle budget (integration session).
4. Browser check of all 106 pages at 390 and 1280 px on the artifact served locally: status 200, no console error, no failed asset, no overflow, one h1, `html lang` of the page language, no preview note, no NaN; every tool page reacts to an input change. FAQ present, figures of the worked examples matching the engine.
5. Sitemaps in the artifact: `en-toolkit` (hub, original tools, 22 tools: 33 URLs) and one per language (hub and approved pages: 73 URLs in all), with hreflang alternates only to approved pages.
6. End to end before the upload (migration session, local, no cost): `wrangler dev` with the artifact as the assets Worker and v11 with the service binding, then the parity suite.
7. Analytics: the pages load Google Tag Manager only after the Consent Mode defaults; the container forwards `tool_view`, `tool_start`, `tool_complete` and `internal_cta_click` with `tool_id` to GA4; the production export carries the same GTM and Clarity IDs as livdar.com (recorded in the manifest); Clarity loads only after statistics consent and the affiliate loader only after marketing consent. Before any choice, GTM sends cookieless Consent Mode pings (advanced mode), as livdar.com does today.
8. Cost: assets-only Worker; static asset requests are free (FINOPS_COST_MODEL.md). No new resource, plan or binding.

## Upload and live checks

1. Record the current `livdar-toolkit` version before the upload (2026-12-18 16:11 UTC: version 1 at 100 percent).
2. Upload the artifact as a new version; deploy it at 100 percent (assets-only, no canary needed for static files, or a short canary if the migration session prefers).
3. Deploy `livdar-origin-fallback` v11 (record v10 as the rollback version).
4. Live checks on livdar.com: the 106 URLs answer 200 from `x-livdar-origin: toolkit`, no `x-robots-tag: noindex`, robots meta `index, follow`, canonical self, hreflang as in the artifact; the 10 original tools unchanged; a HOLD URL (for example `/en/toolkit/sip-calculator/`) and an unapproved localized URL still answer as before (404 or the previous redirect); the 10 `/sitemap/*-toolkit.xml` files match the artifact; one tool event reaches GA4 DebugView or Realtime after consent.

## Rollback

- Toolkit content: redeploy the previous `livdar-toolkit` version at 100 percent (`wrangler versions deploy <previous version id>@100%`, run by the migration session). Static files only: the rollback is immediate and needs no rebuild.
- Front Worker: redeploy v10 at 100 percent; localized paths return to today's answers. When both are rolled back, roll back `livdar-toolkit` first: its previous version has no localized pages or hreflang, and v11 already falls back to today's answer on their 404, so no English page points at a route that is gone.
- Any error or 5xx from `livdar-toolkit` already falls back to the previous path (Vercel), where the 22 tools answer 404: a failure removes the new pages, it does not break the site.
- After a rollback: resubmit nothing; the sitemap returns to its previous content with the old version.

## Release record (2026-12-19)

Owner approval: 2026-12-19, explicit, for commit d0177a6357f842b48722f1d8e1db68ff664488b0 of `release/toolkit-wave0-2026-12-18` only. No merge to `main`, no Vercel deployment, no new resource.

| What | Published | Previous (rollback target) |
| --- | --- | --- |
| `livdar-toolkit` (assets) | eaffd17d-7f6d-45f3-8d4b-8d5df7e1a3d7, 100 % from 07:18:44 UTC | bff57c1e-0776-459d-80d1-620bf67a4c03 |
| `livdar-origin-fallback` | v11 8c4a7214-257a-4a77-9792-1694c03f0ef3: 1 % canary 07:19:37, 100 % 07:20:04 UTC | v10 3a6d7d7d-4067-403e-8f32-1a341d279fe4 |

- Artifact: `export-toolkit.mjs --env production` of d0177a63, built by the migration session: 272 files, 14,264,703 bytes, build ID Y503MZnzqptXmMHGPJtXL, manifest sha256 70b3dd0edabdd97b491f944161e73cd147632e2534ad3a6fc44cd10db575ac0b, analytics GTM-WKGXHXWC and Clarity ynyhu4a8l1. A second build of the same commit by the integration session differs only in webpack module and chunk ids, because its node_modules is a symlink to another checkout; the deployed build, from a clean checkout of d0177a63, is the reference.
- Rollback: fallback v10 at 100 %, then `livdar-toolkit` bff57c1e at 100 % (migration session).

Live checks after the release (integration session, 07:22 to 07:27 UTC):
- 106 of 106 URLs answer 200 from `x-livdar-origin: toolkit`, no `x-robots-tag`; robots `index, follow`, one self canonical, hreflang, title and H1 equal to the artifact; Clarity and GTM in every page; a LIVDAR CTA on every page, all CTA targets 200.
- The 10 Toolkit sitemaps equal the artifact byte for byte. `/sitemap.xml` lists `en-toolkit` only (no merge to `main`).
- Not published: `/en/toolkit/sip-calculator/`, `/en/toolkit/grams-to-kg/` and `/en/toolkit/lab/` answer 404; an unapproved localized page (`/pl/toolkit/ile-tygodni-ma-rok/`) keeps its previous 307. Slashless URLs answer 308.
- Browser, 106 pages at 390 and 1280 px: 0 failures (status, console errors, failed requests, overflow, h1, html lang, preview note, NaN). All 96 tool pages react to input.
- Consent and analytics: no choice sets no cookie and loads no Clarity (GTM sends cookieless Consent Mode pings, gcs=G100, as livdar.com did before); Reject sets only `livdar_consent`; Accept all loads Clarity and the affiliate script and sets the GA cookies. `tool_view`, `tool_start` and `tool_complete` reach GA4 after consent.
- Search Console: the `atlas-search-console` workflow (run 50459854193, public repository, standard runner, $0) submitted `/sitemap.xml` and the 10 Toolkit sitemaps at 07:27 UTC; the response stays out of the public log.
- IndexNow: the growth session submitted the 106 Wave 0 URLs once, at about 07:35 UTC, with the existing key (api.indexnow.org answered 200). It also checked all 106 live pages independently (SEO fields, structure, browser, consent): 0 blocking findings.
- Bing Webmaster sitemap submission: open, for the owner.
- Migration session live check: the 106 live pages equal the published artifact byte for byte once the two edge additions are removed (the affiliate gate from the front Worker and the zone-wide Cloudflare Web Analytics beacon, present on every livdar.com page since before the release). Of the 592 HOLD and BLOCKED URLs, 356 answer 404 and 236 keep the previous 307 to /en/; none serves a tool page. Consent: 8 of 8 cases correct.
