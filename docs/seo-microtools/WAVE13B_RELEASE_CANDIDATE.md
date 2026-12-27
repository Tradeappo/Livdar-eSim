# Wave 13b release candidate (prepared 2026-12-27)

Status: release candidate on `release/toolkit-wave13b-2026-12-27`, built on the Wave 13a candidate (e6a7d76a). It
falls under the owner's standing approval of 2026-12-20 (independent validation before publication, live check,
rollback) and the owner's instruction of 2026-12-27 to publish validated independent improvements without waiting
for a calendar date. No tool is added or approved here: the 912 approved engine tools and the 1312 pages are the
same as in Wave 13a. The new design is not in this candidate.

Publication needs an independent PASS on the exact commit. The migration session then uploads it. Wave 13b contains
all of Wave 13a: if Wave 13a has not been deployed when this candidate passes, deploy this one instead, so there is
one deployment, not two.

## What ships, on top of Wave 13a

- The compliance and list-fields branch (merged at 28cc2f0f, non-author reviews of 27 December 2026: the commits,
  and the localization of es, pt, pl, de, fr, it, ja, ko and id): fields shown only when they matter, list cells
  that fit, engine fixes from the compliance audit (values, labels, signed zero, empty headlines), localized FAQs,
  and a result box that keeps its place while the engine loads (b9065c7c, 5cf73f51).
- The head corrections (06365754, non-author review): titles, descriptions, H1 and Open Graph text on 108 localized
  pages in 8 languages. Canonical, robots and hreflang do not change. The owner's head rule protects the title,
  description, H1 and canonical of indexed URLs; the indexing state of these pages was checked before the merge.
- Fixes from the reviews (3b31c517): Spanish and Portuguese unit words, the Portuguese move-in cost example (a
  deposit is not taken together with rent in advance, Lei 8.245/1991), German litre symbols, Polish spoon names
  (5 unpublished converter slugs renamed), French, Japanese and Indonesian wording.
- Stand-in results are drawn, not page text (faf15162, 9fbee0c7). Tools whose defaults are the reader's own date,
  time or zone are rendered on the server for a stand-in (1 January 2026, 09:00, UTC). Those values were page text:
  a crawler without JavaScript read the ISO week, the age or today's date of 1 January 2026 as the page's answer.
  They are now drawn by CSS from an attribute (StandIn), with the same size, until the browser's values arrive. The
  moving checklist does the same with its stand-in dates.
- An error on a whole list is named in a notice (041391fe): a booking that ends before it starts no longer makes
  the result disappear without a message (itinerary-overlap-checker, days-abroad-calculator).
- UK ETA checker (dd7c5ff0): airside transit needs no ETA, but GOV.UK says a Direct Airside Transit visa may be
  needed depending on the nationality. A visa national, or someone unsure of their group, is now told to check it;
  the transit visa page is a source and the domain review record is updated.
- Source links and the top bar (b7eef7b8 and 1e789f04 by the compliance session, merged at 106b5414 after a
  non-author review): four source links that answer 404 are replaced (the IAU list of resolutions, the current KMK
  agreement of 6 June 2024, the Iowa State fact sheet A3-24 on field capacity, checked in the documents), and on
  the 376 localized pages the LIVDAR mark of the top bar leads to the hub in the page's language.

## Checks run on 106b5414

- `node --test tests/*.test.mjs`: 3812 tests, 3798 pass, 0 fail, 14 skipped (Atlas shards generated first).
- Every generator in sync (`--check`): build-docs, coverage-matrix, edge-paths, engine-loaders, quality-registry,
  readiness; `i18n-tm.mjs --report --check`; dash check 0; strategic data gate 0 findings (2 on baselined Atlas
  paths); i18n audit 0 untranslated strings.
- Production export: 1312 pages (936 English, 376 localized), 2763 files; `verify-toolkit-artifact.mjs
  --expect-localized`: 0 findings, 912 approved engine tools. Semantic digest: pages 1313, other 26,
  acfbf796b3696fc2c85a8633626e4c4968410d14fba61028abb8b71d73131bfe.
- Against the export of 9fbee0c7, before that merge: only the mark link on the 376 localized pages, the replaced
  source links and the method sentence of acres-per-hour-calculator change. The stand-in check and the browser
  checks below ran on the 9fbee0c7 export.
- Against the Wave 13a export (e6a7d76a): 0 pages added, 0 removed; head differences on the 108 pages of the head
  corrections only; JSON-LD changed on 118 pages (107 of those, and corrected FAQ answers on 11 others); visible text
  changed on 764 pages (the branch and fixes above; most other body differences are React element ids).
- Stand-in check: the export was made a second time with another stand-in (17 June 2026, 15:37, Asia/Tokyo, another
  random seed) and compared page by page with the real one. JSON-LD is identical; heads differ only by build id and
  asset names; result values differ only inside StandIn attributes. What remains is input state, not answers: the
  selected option of a time zone select ("UTC", 14 pages), the stand-in date in date inputs (107 pages, as in Wave
  13a) and two stat labels of the jet lag calculator and its embed.
- Browser, local Worker with the export, 390 and 1280 px: the 109 stand-in pages answer 200 with no console error,
  the real result visible and no StandIn left after load; cumulative layout shift summed over the 218 loads fell
  from 10.41 (Wave 13a, highest 1.15 on todays-date) to 0.16 (highest 0.03). That gain comes from the result box of
  28cc2f0f; drawing the stand-in values keeps the box size and adds no shift. The list error notice, both ETA
  airside verdicts and the moving checklist (real dates after load, no shift) were checked in the browser, and a
  sweep of 25 changed pages and hubs at both widths found no failure.

## Deploy and live check

1. The migration session uploads the export of this exact commit to the livdar-toolkit Worker.
2. A sample of pages in every language answers 200 with the expected title and canonical, including pages of the
   head corrections (for example `/de/toolkit/arbeitstage-rechner/`).
3. In the HTML of `/en/toolkit/week-number/` the week value is only in a StandIn attribute, not page text; a browser
   shows the current week.
4. `/en/toolkit/etias-eta-checker/` names the Direct Airside Transit visa in its method.
5. The Wave 13a checks still hold (embeds, headers, the two tools held until 1 January answer the Toolkit 404 page).
6. Sitemap resubmission once, through the Search Console workflow.

## Rollback

Redeploy the previous assets version: Wave 13a if it was deployed, otherwise Wave 12 (96a29d8c).

## Not in this candidate

- The 1 January release: this branch, or whatever is live by then, plus a revert of the Wave 13a hold commit
  (JAN2027_RELEASE_CANDIDATE.md).
- Minor findings of the reviews, for a later wave: an empty half row before some lists at 560 px and wider, fields
  that have no effect in some modes, and the input states listed above.
