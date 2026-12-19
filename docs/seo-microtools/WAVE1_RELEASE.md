# Wave 1 release record (Toolkit: 72 more tools, 336 pages in all)

Owner approval (2026-12-19): publish Wave 1 on Cloudflare once the independent validation and the end-to-end test pass, keeping Wave 0 whole, without the unapproved Atlas changes, without a Vercel deployment and at no extra cost. The release used the strict consent model, confirmed by the owner directly in the migration session for commit 57284358. No other wave, tool or page is covered.

Wave 1 = Wave 0 (106 pages) plus 72 engine tools and their approved localized pages: 336 pages (105 English, 231 localized), 104 distinct tools live (10 original, 22 Wave 0 engine tools, 72 Wave 1 engine tools). The process, roles and checks are the ones of [WAVE0_RELEASE.md](WAVE0_RELEASE.md).

## What was published

| What | Published | Previous (rollback target) |
| --- | --- | --- |
| `livdar-toolkit` (assets) | 8c9680af-5169-40bb-b1e7-19e92419c4ca, 100 % from 12:07:24 UTC | eaffd17d-7f6d-45f3-8d4b-8d5df7e1a3d7 (Wave 0) |
| `livdar-origin-fallback` | unchanged: v11 8c4a7214-257a-4a77-9792-1694c03f0ef3 | - |

- Release branch `release/toolkit-wave1-strict-2026-12-19`, commit 57284358ddc290d1517d635db78ce7eec43d27b9: the Wave 1 approvals (49c73094 on `release/toolkit-wave1-2026-12-19`, cut from the Wave 0 release) plus the strict consent commit (cherry-pick of b17333ce).
- Strict consent: Google Tag Manager loads only after statistics consent; fonts are self-hosted; the consent choice can be withdrawn in the page. Before any choice a page sets no cookie and no localStorage key.
- Artifact: `export-toolkit.mjs --env production` of 57284358 from a clean `npm ci`: 742 files, semantic digest 7cb65607df4dc963ae089ca2669f098b25ef21ad5a20108d690eddb4d4e547f1, normalized digest d62ad0df0e7de902024fcd92f9fa309878025a03d56a03572881989edb396a07.
- Upload by the migration session only. No merge to `main`, no Vercel deployment, no new Worker, route, binding or plan.

## Rollback

Redeploy the Wave 0 assets version at 100 percent (migration session): `livdar-toolkit` eaffd17d-7f6d-45f3-8d4b-8d5df7e1a3d7. Static files only, immediate, no rebuild. The front Worker stays at v11. The Wave 1 pages then answer 404 again, and the sitemaps return to their Wave 0 content.

## Live checks after the release (2026-12-19, after 12:07 UTC)

- Migration session: 336 of 336 pages, the 10 Toolkit sitemaps (336 locations) equal to the artifact; 0 of 374 HOLD URLs served; strict consent live.
- Integration session: 336 pages answer 200 with title, description, H1, canonical, robots and hreflang equal to the artifact (0 differences); the 10 sitemaps answer 200 and are identical to the artifact (en 105, de 42, es 29, fr 27, id 17, it 18, ja 23, ko 10, pl 34, pt 31). Sample hreflang: the mortgage calculator lists 9 languages and x-default. A HOLD tool (`/en/toolkit/meeting-cost-calculator/`) and an unapproved localized page (`/de/toolkit/pfund-in-gramm/`) answer 404.
- Research session (independent scripts): 336 of 336 HTTP 200 with head and body hashes equal to the artifact; mobile 390 x 844 on every page: 0 overflow, 0 JavaScript errors, one h1. Consent: Reject loads no GTM, GA4, Clarity or affiliate script and sets only `livdar_consent`; Statistics loads GTM, one GA4 page_view and Clarity; Accept all adds the affiliate script. Sample HOLD tools answer 404.
- Search Console: the `atlas-search-console` workflow (run 50487393690, public repository, standard runner, $0) resubmitted the 10 Toolkit sitemaps; the response stays out of the public log.

## Open owner items (unchanged by this release)

- The zone-wide Cloudflare Web Analytics beacon loads on every livdar.com page before any consent choice (Cloudflare dashboard, Web Analytics). Keeping it as cookieless measurement or turning it off is the owner's decision.
- `/sitemap.xml` (rendered on Vercel from `main`) lists only `en-toolkit`; the 9 localized Toolkit sitemaps are submitted directly. Bing Webmaster sitemap submission is with the owner.
