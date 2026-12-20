# Wave 3a release record (Toolkit: 59 tools, 454 pages in all)

Owner approval (2026-12-20, in the Toolkit session): "Aprob explicit publicarea Wave 3a, commit 89ed9af9, pe Cloudflare.
Execută acum publicarea și verificările în producție. Rollback: 338086ba." No other wave, tool or page is covered.

Wave 3a = Wave 2 pilot (368 pages) plus 59 engine tools and their 27 hand-written localized pages: 454 pages
(169 English, 285 localized). Tool list: WAVE3_CANDIDATE.md; release candidate record: WAVE3A_RELEASE_CANDIDATE.md.

## What was published

| What | Published | Previous (rollback target) |
| --- | --- | --- |
| `livdar-toolkit` (assets) | 1270074c-4977-410d-8b97-e2bd539b9083, 100 % from 2026-12-20 17:10:52 UTC, message "Toolkit Wave 3a 89ed9af9 (454 pages, owner-approved 2026-12-20)" | 338086ba-3a8e-44e3-9969-607fa8ee955a (Wave 2 pilot) |
| `livdar-origin-fallback` | unchanged | - |

- Release branch `release/toolkit-wave3a-2026-12-20`, commit 89ed9af9c7c93e2a92d4a11e7e3f1c2ab641665b.
- Reference artifact: `export-toolkit.mjs --env production`, 1042 files, 454 pages; `verify-toolkit-artifact.mjs
  --expect-localized`: 0 findings.
- Build agreement before the upload: the byte totals differ between containers (chunk content), so the gate is the
  semantic digest (title, description, robots, canonical, hreflang, JSON-LD and visible text of every HTML page, raw
  hash of every other file outside `_next`): 455 HTML files (with 404.html), 26 other files,
  20a20317d8888cdd396659297aaeffe8ef8c04611d1c1733c28f3adea77d422a in the Toolkit session and in the migration session.
- Upload by the migration session (wrangler, one deployment, 1009 new assets). No merge to `main`, no Vercel
  deployment, no new Worker, route, binding or plan.

## Checks

- Before: 3682 tests, 0 failures; all gates clean. Independent validation (research session): PASS on e16a3e87 and
  delta PASS on 89ed9af9 (rental yield simulation notice).
- After (migration session): 10 sitemaps byte-identical to its build (454 locations); 454 of 454 pages answer 200 with
  the same semantic hash; `/de/toolkit/pfund-in-gramm/` answers 404; referenced scripts and styles answer 200.
- After (research session, independent): PASS. 454 of 454 pages 200 with head fields and visible text equal to its own
  89ed9af9 artifact; 10 of 10 sitemaps byte-identical; unapproved pages answer 404; browser sample at 390 and 1280 px
  with 0 errors; strict consent.

Wave 3a was live for 28 minutes: the owner approved Wave 4 (f85e5a28) in the migration session at 17:34 UTC and it
replaced Wave 3a at 17:38 UTC (WAVE4_RELEASE.md). All 454 Wave 3a URLs are kept in Wave 4.

## Rollback

Redeploy 338086ba at 100 % to return to the Wave 2 pilot (the 86 Wave 3a pages then answer 404). Rolling back Wave 4
alone means redeploying 1270074c.
