# Wave 8 release candidate (prepared 2026-12-20, not published)

Status: release candidate prepared on the owner's instruction of 2026-12-20 to prepare Waves 6, 7 and 8 in
parallel at no extra cost. Nothing here is approved for production. Publication needs: Wave 7 live and checked, the
indexing condition agreed earlier (at least 70 % of the published Toolkit URLs indexed in Search Console),
independent validation of this commit and the owner's explicit approval of this commit for production. The new design
(integration branch) is not in this candidate.

## Content

- 111 engine tools, no hand-written localized pages: 111 new English pages. The Toolkit would go from 882 pages
  (Wave 7 RC) to 993.
- Release branch `release/toolkit-wave8-2026-12-20`, cut from the Wave 7 approvals commit 4d73d2d7, with the
  `costPerClick` rename commit 7151d298 merged in (website-ad-revenue-calculator is in this wave).
- On top: approvals and hub places of the 111 tools (existing subgroups, chosen from the tool family and checked by
  hand where a family is mixed).

## Open owner item

- quaternion-calculator (this wave): its only numeric input, the rotation angle, is used by the rotate operation only;
  the default operation (multiply) ignores it. The visual sweep accepts it through `visual-sweep-known.txt`. The same
  holds for matrix-calculator, which is not in a wave yet.

## Checks run on this commit

- 3704 tests, 0 failures; every generator in sync (`--check`); regression (no undeclared change), dash check, i18n audit
  and strategic data gate clean; no research key followed by a number in the export.
- Production export: 993 pages, 2120 files, 112.3 MiB; `verify-toolkit-artifact.mjs --expect-localized`: 0 findings;
  largest script 342 KiB (budget 500 KB). Under 10,000 files and no file over 5 MiB; total size under the 500 MiB
  warning level.
- Against the Wave 7 RC artifact: 882 of 882 pages kept, 0 removed, 111 added; 0 head differences on the kept pages;
  visible changes only on the English hub (list and JSON-LD item count) and in the related tools section of 215 tool
  pages.
- Sitemaps: en 682, de 59, es 43, fr 39, id 20, it 25, ja 26, ko 13, pl 46, pt 40 (993 locations).
- Visual sweep, all 993 pages at 390 and 1280 px: 1986 page loads, 0 failing (2 interaction checks accepted: the
  quaternion calculator at both widths, see the open item).
- Semantic digest (the migration session's script): pages 994 (with 404.html), other 26,
  0e24534976ca4ee46e35fdd2615c98c6fc7168c2b9f50227ad00a1a568241edf.

## Independent validation

Research session, 2026-12-20, on 0f54798e: PASS. Own export 993 pages, 2120 files, the same semantic digest
(0e245349...); verify 0 findings; against its own Wave 7 export 882 kept, 111 added, 0 removed, 0 head differences;
visual sweep 1986 loads, 0 failing, 2 accepted (quaternion calculator, through the known list); 3704 tests,
0 failures; regression, dash, qa, i18n, gate and generators clean; no research key in the export.

## Rollback

Redeploy the Wave 7 assets version (recorded once Wave 7 is live).
