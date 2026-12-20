# Wave 4 release record (Toolkit: 90 tools, 566 pages in all)

Owner approval (2026-12-20). In the Toolkit session: "Aprob și publicarea Wave 4 după integrarea remedierilor,
verificarea independentă a versiunii finale, validarea Wave 3a în producție și îndeplinirea tuturor condițiilor de
publicare existente." In the migration session, 17:34 UTC: "Aprob publicarea Wave 4, commit f85e5a28, după verificarea
build-ului." No other wave, tool or page is covered. The second approval names the commit and does not repeat the
indexing condition (at least 70 % of the published Toolkit URLs indexed before the next wave); Wave 4 went out 28
minutes after Wave 3a, so that condition was not measured for it.

Wave 4 = Wave 3a (454 pages) plus 90 engine tools and their 22 hand-written localized pages: 566 pages (259 English,
307 localized). Tool list: WAVE4_CANDIDATE.md; release candidate record: WAVE4_RELEASE_CANDIDATE.md.

## What was published

| What | Published | Previous (rollback target) |
| --- | --- | --- |
| `livdar-toolkit` (assets) | 5f695836-fe7d-49da-8b98-dbc2776bd51b, 100 % from 2026-12-20 17:38:48 UTC, message "Toolkit Wave 4 f85e5a28 (566 pages, owner-approved 2026-12-20)" | 1270074c-4977-410d-8b97-e2bd539b9083 (Wave 3a) |
| `livdar-origin-fallback` | unchanged | - |

- Release branch `release/toolkit-wave4-2026-12-20`, commit f85e5a2862ded825aa32a08335207fd8c711e1e5, cut from the
  Wave 3a release commit 89ed9af9 with the Toolkit code of integration ad27040e (the 1,000-tool audit fixes and the
  500 MiB warning rule).
- Reference artifact: 566 pages, 1266 files, 74,673,490 bytes; `verify-toolkit-artifact.mjs --expect-localized`:
  0 findings; largest script 342 KiB.
- Semantic digest (pages 567 with 404.html, other 26):
  47d2f8e9fec56689ba16a7f62e703669d4675693b649d142540629a829d148d6, the same in the Toolkit session, the research
  session and the migration session.
- Upload by the migration session (wrangler, one deployment). No merge to `main`, no Vercel deployment, no new Worker,
  route, binding or plan; no extra cost.

## Checks

- Before: 3703 tests, 0 failures; all gates clean; against the earlier RC b7a5f3ec only the 10 shortened Wave 4
  descriptions and the simulation notice on emergency fund and net worth change; visual sweep 1132 loads, 0 failing.
  Independent validation (research session): PASS, same semantic digest from its own build.
- After (migration session): 10 of 10 sitemaps byte-identical, 566 of 566 pages 200 with matching content, all 454
  Wave 3a URLs kept. In the first minute about 130 pages still served Wave 3a while the deploy propagated.
- After (research session, independent): PASS on 5f695836. 566 of 566 pages 200 with head fields and body text equal to
  its own f85e5a28 artifact; sitemaps byte-identical; unapproved pages 404; browser sample at 390 and 1280 px with
  0 errors; strict consent.
- After (Toolkit session, every page of the manifest):
  - 566 of 566 pages answer 200 from the Toolkit origin with robots `index, follow`, a self canonical and title, H1,
    hreflang, GTM and Clarity markers equal to the artifact;
  - the 10 sitemaps answer 200 with 566 locations (en 259, de 57, es 43, fr 37, id 20, it 25, ja 26, ko 13, pl 46,
    pt 40);
  - all 742 English engine tool URLs that are not published answer 404;
  - browser at 390 and 1280 px over all 566 pages (1132 loads): 0 failures (status, one h1, no overflow, no broken
    image, no NaN or undefined text, html lang, no preview banner, no JavaScript error, no failed request);
  - strict consent on four Wave 4 pages: before a choice and after Reject no cookie except `livdar_consent` (Reject) and
    no third-party request except the zone-wide Cloudflare Web Analytics beacon (open owner item); Accept all loads GTM,
    GA4, Clarity and the affiliate script.
- Search Console: the `atlas-search-console` workflow (run 50659196556, public repository, standard runner, $0)
  resubmitted the 10 Toolkit sitemaps once for Wave 3a and Wave 4 together; the response stays out of the public log.

## Rollback

Redeploy 1270074c at 100 % to return to Wave 3a (the 112 Wave 4 pages then answer 404), or 338086ba to return to the
Wave 2 pilot. Static files only, immediate, no rebuild.

## Next

Wave 5 release candidate: `release/toolkit-wave5-2026-12-20` (WAVE5_RELEASE_CANDIDATE.md on that branch). It is not
approved for production. The indexing condition is to be measured on the 566 live URLs before it goes out, unless the
owner decides otherwise.
