# Wave 13a release candidate (prepared 2026-12-27)

Status: release candidate. It publishes now the work of `release/toolkit-2027-values` that does not depend on
1 January 2027, and keeps on HOLD the two tools whose values come into force that day. It falls under the owner's
standing approval of 2026-12-20 (independent validation before publication, live check, rollback) and the embed
approval of 2026-12-22. On 2026-12-27 the owner wrote: "Nu amâna artificial îmbunătățirile independente până după
Wave 14 sau 1 ianuarie. Pregătește, verifică și publică autonom modificările eligibile imediat ce sunt validate, dacă
nu interferează cu alte lansări. … Nu aștepta date calendaristice decât acolo unde există o dependență reală."

Publication needs an independent PASS on the exact commit. The migration session then uploads it. The new design is
not in this candidate.

## What ships

Branch `release/toolkit-wave13-2026-12-27`, cut from `release/toolkit-2027-values` at bc26bd70, plus one commit
that holds the two dated tools. Compared with the live Wave 12 commit 88203bbe:

- the 12 embeddable tools: the gallery `/en/toolkit/embed/` (indexable, in en-toolkit.xml), 12 embed pages
  (noindex, canonical on the tool page, framing allowed by their own `_headers` rule) and one "Embed this tool on
  your site" link on the 12 English tool pages. Rules and headers: EMBEDS.md;
- PR #159: language links on the English tool pages and on every hub, and related tools taken from a family
  starting after the tool;
- the button contrast fix of PR #158 (0371a60a);
- 9 worked examples on 5 published converters for common long-tail values, with titles in every language of
  those pages;
- release notes.

## What stays on HOLD until 1 January 2027

The only real date dependency of the branch:

- late-payment-interest-calculator: the reference rates for interest that starts to run in the first half of 2027
  (JAN2027_RELEASE_CANDIDATE.md lists them with their sources), and the band fix reviewed on 27 December 2026;
- motorway-vignette-checker: the 2027 vignette prices.

Their code is in the branch and is reviewed (domain review records in domain-reviews.js), but they are not
approved here: the approvals and the hub entries of 20053ec5 come out in this candidate and go back in on
1 January with a revert of the hold commit. No page links to them; their slugs appear only in the page data of two
tools (`related` lists), exactly as on the live site today, and the page shows no link for a tool that is not
published.

## Checks run on this commit

- Tests: see the release record (`node --test tests/*.test.mjs`, 0 failures expected). The Atlas tests need the
  ignored cohort shards: run `node scripts/atlas/shard-manifests.mjs` once in a fresh worktree.
- Every generator in sync (`--check`): build-docs, coverage-matrix, edge-paths, engine-loaders, quality-registry,
  readiness; `i18n-tm.mjs --report --check`; dash check 0; strategic data gate 0 findings (2 on baselined Atlas
  paths); i18n audit 0 untranslated strings.
- Production export: 1312 pages (936 English, 376 localized); `verify-toolkit-artifact.mjs --expect-localized`:
  0 findings, 912 approved engine tools.
- Against the live Wave 12 export (88203bbe): 1299 of 1299 pages kept, 0 removed, 13 added (the gallery and the 12
  embed pages); 0 head differences (title, description, robots, canonical, hreflang); visible text changed on
  1003 pages: the language block and related tools of PR #159, the embed link, the long-tail examples and the hubs.
- Against the export of the reviewed 1 January candidate (b597f200, the content of bc26bd70): 0 added, 2 removed
  (the two held tools), 0 head differences; visible text changed on 13 pages, all explained: the English hub (the two
  entries) and the related tools of 12 tool pages (the held tool leaves the list and the next one moves up).
  JSON-LD changed on the English hub only (its item list).

## Deploy and live check

1. The migration session uploads the export of this exact commit to the livdar-toolkit Worker.
2. `/en/toolkit/embed/` answers 200 and is indexable; `/en/toolkit/embed/tip-calculator/` answers 200 with
   `X-Robots-Tag: noindex`, the embed Content-Security-Policy and no `X-Frame-Options`; `/en/toolkit/tip-calculator/`
   and `/en/toolkit/` keep `X-Frame-Options: SAMEORIGIN` and have no Content-Security-Policy.
3. The 12 English tool pages carry the embed link; `/sitemap/en-toolkit.xml` lists the gallery and no embed page.
4. `/en/toolkit/late-payment-interest-calculator/` and `/en/toolkit/motorway-vignette-checker/` still answer the
   Toolkit 404 page.
5. A sample of tool pages in every language answers 200 with an unchanged title and canonical.
6. Sitemap resubmission once, through the Search Console workflow.

## Rollback

Redeploy the Wave 12 assets version 96a29d8c.

## 1 January 2027

The 1 January release becomes this branch plus a revert of the hold commit (the two approvals and hub entries),
on top of whatever has been published by then. JAN2027_RELEASE_CANDIDATE.md keeps the values, the sources and the
checks for that day.
