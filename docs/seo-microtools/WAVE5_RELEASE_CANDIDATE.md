# Wave 5 release candidate (prepared 2026-12-20, not published)

Status: release candidate. The owner confirmed the order Wave 4 then Wave 5 on 2026-12-20. Nothing here is approved
for production. Publication needs: Wave 4 live and checked (done, version 5f695836), the indexing condition agreed
earlier (at least 70 % of the published Toolkit URLs indexed in Search Console) unless the owner decides otherwise,
independent validation of this commit and the owner's explicit approval of this commit for production.

## Content

- 90 engine tools and their 4 hand-written localized pages: 94 new pages. The live Toolkit would go from 566 pages
  (Wave 4) to 660.
- Localized pages: /de/toolkit/grundpreis-rechner/, /de/toolkit/umzugsvolumen-rechner/,
  /fr/toolkit/calcul-interets-livret-a/, /fr/toolkit/calcul-prix-unitaire/.
- Release branch `release/toolkit-wave5-2026-12-20`, cut from the live Wave 4 release commit f85e5a28. The Toolkit code
  is unchanged from Wave 4 (integration ad27040e); only the approvals, the hub places and the generated docs are new.
- Hub places: the 90 tools are added to the existing subgroups (flights, trip money, on the trip, home, buying, study,
  driving, pay, time, saving, debt, indoor, outdoor, maths, statistics, science, sport, fun) and a new Everyday subgroup
  "Kitchen & shopping" (recipe scaler, sourdough, fresh to dried herbs, party drinks, unit price).
- Audit fixes already in this code (e498d8e1): 7 Wave 5 descriptions at 165 characters or fewer, 23 planners deepened,
  the travel budget pace intro, second example and method line.

## Checks run on this commit

- 3703 tests, 0 failures; every generator in sync (`--check`); regression (no undeclared change), dash check, i18n audit
  and strategic data gate clean.
- Production export: 660 pages (349 English, 311 localized), 1454 files, 80.3 MiB; `verify-toolkit-artifact.mjs
  --expect-localized`: 0 findings; largest script 342 KiB (budget 500 KB). Limits: under 10,000 files and no file over
  5 MiB are hard checks; total size is a warning above 500 MiB.
- Against the live Wave 4 artifact (f85e5a28): 566 of 566 pages kept, 0 removed, 94 added. On the kept pages title,
  description, H1, canonical, robots, html lang and hreflang are identical on every page. Visible changes: the
  language hubs list the new tools (the English hub JSON-LD item count follows), and on 194 tool pages only the related
  tools section changes.
- Sitemaps: en 349, de 59, es 43, fr 39, id 20, it 25, ja 26, ko 13, pl 46, pt 40 (660 locations).
- Visual sweep (`scripts/tools-engine/visual-sweep.mjs`), all 660 pages at 390 and 1280 px: 1320 page loads, 0 failing.
- Semantic digest (the migration session's script): pages 661 (with 404.html), other 26,
  34d8cfbe251ff4a89067a8f2eaf4f1c6953a09d0cc323db9ff1e654dc4f20b5a.

## Independent validation

Research session, 2026-12-20, on 0fdf9f47: PASS. Own export 660 pages, 1454 files, the same semantic digest
(34d8cfbe...); verify 0 findings; against f85e5a28 566 kept, 0 removed, 94 added, 0 head differences; visual sweep
1320 loads, 0 failing; 3703 tests, 0 failures. The premium design (integration 6537171a) is not in this candidate.

## Rollback

Redeploy the Wave 4 assets version 5f695836-fe7d-49da-8b98-dbc2776bd51b at 100 %.
