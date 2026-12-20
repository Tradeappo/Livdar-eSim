# Wave 6 release candidate (prepared 2026-12-20, not published)

Status: release candidate prepared on the owner's instruction of 2026-12-20 to prepare Waves 6, 7 and 8 in
parallel at no extra cost. Nothing here is approved for production. Publication needs: Wave 5 live and
checked, the indexing condition agreed earlier (at least 70 % of the published Toolkit URLs indexed in Search
Console), independent validation of this commit and the owner's explicit approval of this commit for production.
The new design (integration branch) is not in this candidate.

## Content

- 111 engine tools, no hand-written localized pages: 111 new English pages. The Toolkit would go from 660 pages
  (Wave 5 RC) to 771.
- Release branch `release/toolkit-wave6-2026-12-20`, cut from the Wave 5 release candidate 0fdf9f47. The Toolkit code
  is unchanged from Wave 4 and Wave 5 (integration ad27040e); only the approvals, the hub places and the generated docs
  are new.
- Hub places: the 111 tools are added to existing subgroups, chosen from the tool family and checked by hand where a
  family is mixed (no new subgroup).

## Checks run on this commit

- 3703 tests, 0 failures; every generator in sync (`--check`); regression (no undeclared change), dash check, i18n audit
  and strategic data gate clean.
- Production export: 771 pages, 1676 files, 91.1 MiB; `verify-toolkit-artifact.mjs --expect-localized`: 0 findings;
  largest script 342 KiB (budget 500 KB). Under 10,000 files and no file over 5 MiB; total size under the 500 MiB
  warning level.
- Against the Wave 5 RC artifact (0fdf9f47): 660 of 660 pages kept, 0 removed, 111 added; 0 head differences on the
  kept pages; visible changes only on the English hub (list and JSON-LD item count) and in the related tools section of
  142 tool pages.
- Sitemaps: en 460, de 59, es 43, fr 39, id 20, it 25, ja 26, ko 13, pl 46, pt 40 (771 locations).
- Visual sweep, all 771 pages at 390 and 1280 px: 1542 page loads, 0 failing.
- Semantic digest (the migration session's script): pages 772 (with 404.html), other 26,
  95f47f2104f0444a7d4f69c986c770e3abae1623d8e21cfc3d2745ef595901c4.

## Independent validation

Research session, 2026-12-20, on c785899c: PASS. Own export 771 pages, 1676 files, the same semantic digest
(95f47f21...); verify 0 findings; against the live Wave 4 artifact 566 kept, 205 added, 0 removed, 0 head
differences; visual sweep 1542 loads, 0 failing; 3703 tests, 0 failures; no research key in the export.

## Rollback

Redeploy the Wave 5 assets version (recorded once Wave 5 is live).
