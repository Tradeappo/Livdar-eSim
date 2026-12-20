# Wave 7 release candidate (prepared 2026-12-20, not published)

Status: release candidate prepared on the owner's instruction of 2026-12-20 to prepare Waves 6, 7 and 8 in
parallel at no extra cost. Nothing here is approved for production. Publication needs: Wave 6 live and checked, the
indexing condition agreed earlier (at least 70 % of the published Toolkit URLs indexed in Search Console),
independent validation of this commit and the owner's explicit approval of this commit for production. The new design
(integration branch) is not in this candidate.

## Content

- 111 engine tools, no hand-written localized pages: 111 new English pages. The Toolkit would go from 771 pages
  (Wave 6 RC) to 882.
- Release branch `release/toolkit-wave7-2026-12-20`, cut from the Wave 6 release candidate c785899c.
- On top: approvals and hub places of the 111 tools (existing subgroups, chosen from the tool family and checked by
  hand where a family is mixed), and the owner-approved rename of the cost per click input to `costPerClick` in
  cpa-calculator (this wave) and website-ad-revenue-calculator (Wave 8), the same change as on integration, so the
  strategic data gate keeps its build-output rule without an exception.

## Checks run on this commit

- 3704 tests, 0 failures; every generator in sync (`--check`); regression (no undeclared change), dash check, i18n audit
  and strategic data gate clean; no research key followed by a number in the export.
- Production export: 882 pages, 1898 files, 101.6 MiB; `verify-toolkit-artifact.mjs --expect-localized`: 0 findings;
  largest script 342 KiB (budget 500 KB). Under 10,000 files and no file over 5 MiB; total size under the 500 MiB
  warning level.
- Against the Wave 6 RC artifact (c785899c): 771 of 771 pages kept, 0 removed, 111 added; 0 head differences on the
  kept pages; visible changes only on the English hub (list and JSON-LD item count) and in the related tools section of
  202 tool pages.
- Sitemaps: en 571, de 59, es 43, fr 39, id 20, it 25, ja 26, ko 13, pl 46, pt 40 (882 locations).
- Visual sweep, all 882 pages at 390 and 1280 px: 1764 page loads, 0 failing.
- Semantic digest (the migration session's script): pages 883 (with 404.html), other 26,
  f81c1fd89f121e93f0311ca6694715878062055bbb10631d7dda8ea78464a451.

## Independent validation

Research session, 2026-12-20, on 9394e1a8: PASS. Own export 882 pages, 1898 files, the same semantic digest
(f81c1fd8...); verify 0 findings; against its own Wave 6 export 771 kept, 111 added, 0 removed, 0 head differences;
visual sweep 1764 loads, 0 failing; 3704 tests, 0 failures; regression, dash, qa, i18n, gate and generators clean;
no research key in the export (cpa-calculator keeps "cpc" only as a mode value).

## Rollback

Redeploy the Wave 6 assets version (recorded once Wave 6 is live).
