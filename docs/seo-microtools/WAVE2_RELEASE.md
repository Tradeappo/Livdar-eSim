# Wave 2 pilot release record (Toolkit: 5 unit converters, 368 pages in all)

Owner approval (2026-12-19, in the Toolkit session): publish the Wave 2 pilot, commit a48d2b8a, on Cloudflare, Worker `livdar-toolkit`, after the independent validation and the check that every published page is kept; no Atlas, DNS, front Worker or Vercel change; no extra cost. No other wave, tool or page is covered.

Wave 2 pilot = Wave 1 (336 pages) plus 5 converter tools and their approved localized pages: 368 pages (110 English, 258 localized), 109 distinct tools live.

| Tool | English page |
| --- | --- |
| Celsius to Fahrenheit | /en/toolkit/celsius-to-fahrenheit/ |
| Kilograms to pounds | /en/toolkit/kg-to-lbs/ |
| Kilometers to miles | /en/toolkit/km-to-miles/ |
| Centimeters to inches | /en/toolkit/cm-to-inches/ |
| Grams to ounces | /en/toolkit/grams-to-ounces/ |

## What was published

| What | Published | Previous (rollback target) |
| --- | --- | --- |
| `livdar-toolkit` (assets) | 338086ba-3a8e-44e3-9969-607fa8ee955a, 100 % from 18:05:53 UTC, message "Toolkit Wave 2 pilot a48d2b8a (368 pages)" | 8c9680af-5169-40bb-b1e7-19e92419c4ca (Wave 1) |
| `livdar-origin-fallback` | unchanged | - |

- Release branch `release/toolkit-wave2-pilot-2026-12-19`, commit a48d2b8ad99e1697bff9951573e86e9db2f5941c, cut from the live Wave 1 commit 57284358: the FAQ commit 15611573 (cherry-pick 9c3a4f95), then the approvals of the 5 tools, the hub group "Unit converters", the tests and the generated docs.
- Reference artifact (Toolkit session): `export-toolkit.mjs --env production`, 806 files, 368 pages; `verify-toolkit-artifact.mjs --expect-localized`: 0 findings.
- Upload by the migration session (wrangler, one deployment). No merge to `main`, no Vercel deployment, no new Worker, route, binding or plan.

## Checks before the release

- Toolkit session: 1450 tests, 0 failures; regression, dash, strategic data and i18n audits clean. Against the Wave 1 artifact: 336 of 336 pages present with the same title, description, H1, canonical and robots; 55 pages change only in related links; no orphan page. Browser check of 42 pages at 390 and 1280 px: 0 failures.
- Independent validation (research session): PASS. 368 of 368 pages; on the old pages only the hub JSON-LD numberOfItems changes (104 to 109); the old sitemap blocks are byte-identical; consent unchanged; FAQ figures checked.

## Rollback

Redeploy the Wave 1 assets version at 100 percent: `livdar-toolkit` 8c9680af-5169-40bb-b1e7-19e92419c4ca. Static files only, immediate, no rebuild. The front Worker stays as it is. The 32 pilot pages then answer 404 again and the sitemaps return to their Wave 1 content.

## Live checks after the release (2026-12-19, after 18:05 UTC)

- Toolkit session, every page of the manifest: 368 of 368 answer 200 with title, description, H1, canonical, robots and hreflang equal to the reference artifact; visible text, links and JSON-LD equal on every page (0 differences). The upload is a separate build, so the build id and the asset chunk names differ; all 37 referenced `/toolkit-assets/` files answer 200.
- The 10 Toolkit sitemaps answer 200 and are byte-identical to the reference artifact: 368 locations (en 110, de 47, es 34, fr 32, id 17, it 23, ja 23, ko 10, pl 38, pt 34).
- HOLD: 593 of 593 English tool URLs that are not published answer 404; an unapproved localized page (`/de/toolkit/pfund-in-gramm/`) answers 404.
- Strict consent at 390 px on a pilot page, a localized hub and a second pilot page: before any choice no cookie and no localStorage key, and no external request except the zone-wide Cloudflare Web Analytics beacon (open owner item below); Reject sets only `livdar_consent` and loads no tag; Accept all loads GTM, GA4, Clarity and the affiliate script; one h1 and 0 JavaScript errors on every page.
- Search Console: the `atlas-search-console` workflow (run 50521543977, public repository, standard runner, $0) resubmitted the 10 Toolkit sitemaps; the response stays out of the public log.
- Independent production check (research session, against its own production export of a48d2b8a): PASS. 368 of 368 pages answer 200 with 0 differences in title, description, canonical, robots, html lang, H1, hreflang set, number of JSON-LD blocks, visible text and internal links (build ids and asset chunks ignored); the 10 Toolkit sitemaps are byte-identical to the artifact; all 606 English tool URLs outside the manifest answer non-200 and none answers 200, `/de/toolkit/pfund-in-gramm/` and `/en/toolkit/lab/` answer 404. Browser, the 31 added localized pages and the 10 hubs at 390 and 1280 px (84 checks): all 200, language matches the path, 0 overflow, one h1, every converter reacts to input with correct figures, 0 JavaScript errors, no cookie and no localStorage before consent. Strict consent on `/en/toolkit/kg-to-lbs/`, `/pl/toolkit/cm-na-cale/` and `/de/toolkit/`: no tag before a choice, Reject sets only `livdar_consent`, Accept loads GTM and Clarity, withdrawal works.
- Migration session (uploader): the same results on its own checks (368 pages, 10 sitemaps with 368 locations, HOLD URLs not served, strict consent in every state, mobile 10 of 10).

## Open owner items (unchanged by this release)

- The zone-wide Cloudflare Web Analytics beacon loads on every livdar.com page before any consent choice. Keeping it as cookieless measurement or turning it off is the owner's decision.
- `/sitemap.xml` (rendered on Vercel from `main`) lists only `en-toolkit`; the 9 localized Toolkit sitemaps are submitted directly.
