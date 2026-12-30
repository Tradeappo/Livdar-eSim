# 1 January 2027 release candidate (prepared 2026-12-21)

Update of 27 December 2026: everything on this branch that does not depend on 1 January ships earlier as
Wave 13a (`release/toolkit-wave13-2026-12-27`, WAVE13A_RELEASE_CANDIDATE.md), with the two tools below held. On
1 January this release is the revert of the Wave 13a hold commit (the two approvals and hub entries) on top of
what is live by then.

Status: prepared, NOT to be deployed before 1 January 2027. It releases two regulated tools whose values change on
1 January 2027: late-payment-interest-calculator and motorway-vignette-checker. It falls under the owner's standing
approval of 2026-12-20 (independent validation before publication, live check, rollback) and the eligibility rule of
2026-12-21, which asked to prepare these two tools for 1 January.

Branch `release/toolkit-2027-values`, cut from the live Wave 12 commit 88203bbe:

- 35326960: the 2027 values, domain review records, FAQ and tests (both tools still HOLD in this commit);
- 20053ec5: the approvals, hub places (Pay; Driving and walking), regenerated docs and status tests;
- this note;
- merged on 2026-12-22: the validation session's branch `claude/toolkit-longtail-2026-12-22` (a33a3b1b), 9 worked
  examples on 5 published converters for common long-tail values (180 and 350 °F, 250 °C, 190, 145 and 205 cm,
  55 kg, 32 oz, 2,000 m), with titles in every language of those pages. Only example inputs are added; the
  results come from the engine. Reviewed here; it rides with this release so it needs no deployment of its own.
  Before the cut: export, compare (the 5 converter pages and their localized pages should change in body only,
  with 0 head differences), check every new example result against the exact factors, and sweep.
- merged on 2026-12-22 after the owner's confirmation: the 12 embeddable tools (202bbc59 and afb664a9, merge
  e8e38d7c), docs/seo-microtools/EMBEDS.md. They add the gallery `/en/toolkit/embed/` (indexable, in
  en-toolkit.xml), 12 noindex embed pages and one "Embed this tool on your site" link on the 12 English tool pages.
  Independent PASS on e8e38d7c. Until this release is deployed, the embed URLs answer 404 on livdar.com by design
  (EMBEDS.md, "Status").

## Values switched (official sources read on 21 December 2026)

late-payment-interest-calculator, reference rates for interest that starts to run in the first half of 2027:

- EU minimum (Directive 2011/7/EU, Article 3 (2): the rate in force on 1 January): ECB main refinancing operations
  2.90%, with effect from 23 December 2026. Statutory rate 10.90%.
- Germany (§ 247 (1) BGB): base rate 2.02% from 1 January 2027, worked out by the rule of the law (1.52% plus the
  rise of the ECB rate from 2.40% to 2.90%). Confirmed: the Bundesbank published 2.02% on 22 December 2026.
  11.02% between businesses, 7.02% with a consumer (§ 288 BGB).
- UK (Order 2002, article 4: the rate in force on 31 December): Bank Rate 4.00% since 5 November 2026. 12%.
- Defaults: 10,000 due on 29 January 2027, paid 29 April 2027 (90 days): UK 295.89, EU 268.77, Germany 271.73
  between businesses and 173.10 with a consumer.

motorway-vignette-checker:

- Austria, ASFINAG tariffs from 1 January 2027: car 9.80 (1 day), 13.00 (10 days), 32.60 (2 months), 108.90 (year);
  motorcycle 3.90, 5.20, 13.00, 43.50.
- Hungary, rates valid from 1 January 2027: D1 car 5,630, 6,990, 11,320, annual 62,560; D1M motorcycle 2,810,
  3,490, 5,660 (annual as D1).
- Unchanged and equal to the official pages on 21 December 2026: Switzerland CHF 40; Czechia (price list valid
  from 1 January 2026: CZK 230, 300, 480, 2,570); Slovakia (EUR 8.10, 10.80, 17.10, 90).
- Slovenia (car 16, 32, 117.50; motorcycle 8, 32, 58.70): the DARS shop did not load from this environment on
  21 December 2026: see step 1.

## Source check of 24 December 2026

- Bundesbank press release of 22 December 2026: 2.02% from 1 January 2027. Bank of England, 17 December 2026: Bank Rate
  held at 4%, next decision 4 February 2027. Both match the tool.
- ASFINAG (2027) and Hungary (2027 rates also on nemzetimobilfizetes.gov.hu): all values match. Czechia and Slovakia: the
  official pages still show the values above.
- Slovenia: confirmed on the DARS shop (evinjeta.dars.si/en), read in a browser: 2A 16, 32, 117.50; class 1 8, 32, 58.70,
  equal to the tool; 2B 32, 64.10, 235. The page announces no change for 2027. Read it once more on 1 January (step 1).
- Fixed: the vehicle option said "Car, van or motorhome", but vans can cost more in Slovenia (2B) and Hungary (D2).
- Later: the press reports a Hungarian decree making annual vignettes sold from 1 July 2027 valid for 365 days. The limit
  note about 31 January needs a change by then.

## Checks run on this branch (2026-12-21)

- 3705 tests, 0 failures; every generator in sync (`--check`); regression: no undeclared change; dash check,
  i18n audit and strategic data gate clean.
- Production export: 1301 pages (925 English, 376 localized), 2736 files; `verify-toolkit-artifact.mjs
  --expect-localized`: 0 findings, 914 approved engine tools; no file over 5 MiB.
- Against the Wave 12 artifact: 1299 of 1299 pages kept, 0 removed, 2 added; 0 head differences on the kept pages;
  other changes only on the English hub and in the related tools section of 9 pages.
- Visual sweep of the two added pages and the hub at 390 and 1280 px: 6 page loads, 0 failing.
- Semantic digest: pages 1302 (with 404.html), other 26,
  4b46a5603ea4100e20d7d422b33fdb42443ad2a476897f40cabe15da45123a22.

## Rehearsal of 25 December 2026 (local, nothing deployed)

Production exports of this branch at ea90adc4 (after the embeds and PR #150) and of the live Wave 12 commit 88203bbe,
which is still the deployed version (Worker version 96a29d8c):

- 1314 pages (938 English, 376 localized), 2766 files, no file over 5 MiB. These numbers replace the ones of
  21 December above.
- Against Wave 12: 1299 of 1299 pages kept, 0 removed, 15 added: the 2 tools, the embed gallery and 12 embed pages.
  0 head differences (title, meta, canonical, hreflang); visible text changed on 42 pages: the long-tail examples, the
  embed link on 12 tool pages, the hub and related tools. JSON-LD changed on the English hub only.
- `verify-toolkit-artifact.mjs --expect-localized` reported 24 false findings, because it did not know the embed pages
  (noindex, canonical on the tool page). It now checks exactly that for the 12 pages; result: 0 findings.
- The 9 long-tail examples agree with the exact factors.
- Visual sweep of 42 pages (the 2 tools, hub, embeds, 5 converters and localized versions) at 390 and 1280 px: 84 page
  loads, 0 failing.
- The affiliate loader is already excluded from `/en/toolkit/embed/` in the live front Worker (version 5602feca).

The semantic digest was not recomputed. The export must be run again on the final commit.

## Changes reviewed after the rehearsal (26 December 2026)

- Merged: PR #159 (112fce10), language links on the English tool pages and on every hub, and related tools taken
  from a family starting after the tool. Production export against 4cce0964: 1314 pages, 0 added or removed,
  0 head differences, 0 JSON-LD differences; visible text changed on 995 pages (672 English tool pages, 10 hubs,
  313 localized pages: the language block and the related tools). Pages reached by plain links from /en/toolkit/:
  938 before, 1314 after; 0 broken Toolkit links; links to noindex pages unchanged (the gallery previews).
  `verify-toolkit-artifact.mjs --expect-localized`: 0 findings. 2906 toolkit and engine tests pass; dash check and
  strategic data gate clean; readiness files in sync (only `links_in` changes). The comparison in step 6 will
  therefore show more pages with changed text than the rehearsal did; it must still show 0 head differences.
- Not merged: PR #158 (a wide and a sidebar height per embed in the gallery). Measured over every option of each
  select and five number inputs at 260, 320, 340, 640 and 720 px, three suggestions are lower than the tallest state:
  daylight-saving-time-dates (any zone that changes its clocks: 1980 px at 260 and 927 px at 640, suggested 740
  and 520), jet-lag-calculator (2024 and 987, suggested 2020 and 980) and clothing-size-converter (1805 and 1234,
  suggested 1760 and 1200). Returned to its author; a corrected version can still come in by 30 December, 12:00 UTC.
- Known from the same measurement: the snippet heights fit every default state at 340 px, but some states are
  taller and scroll inside the frame: daylight saving 1710 px (snippet 680), jet lag 1608 (1540), tip and currency
  exchange cost with an amount of 99999: 816 and 808 (760). Nothing overflows sideways.
- Taken: 0371a60a, white text on the green LIVDAR buttons that are links. `.tk a { color: inherit }` beat `.tk-btn`,
  so these buttons showed rgb(16,24,39) on rgb(8,121,83), contrast 3.27:1, below WCAG AA; seen live on 26 December on
  English, localized and original tool pages. Now 5.43:1; ghost buttons unchanged (17.77:1). Only this CSS rule was
  taken from dad30b1b (PR #152). Export: 0 head and 0 body differences on all 1314 pages (the CSS file only).
- Not taken: the rest of PR #152 (dad30b1b and cc257e7d), new button targets (trip planner, Atlas, stays) for about
  45 engine tools and the same two buttons on the ten original tools. It changes what about 55 live tools offer, adds
  strings in 9 languages and changes the registry and the quality gate: a product change for its own wave after
  1 January, not a small fix. That wave should also check what the trip planner calls upstream, so that more
  traffic to /plan costs nothing.
- PR #158, second version (d228a44b, merged locally on top of 0371a60a, not on the branch): the daylight saving
  snippet goes from 680 to 1740 and jet lag from 1540 to 1620, because the daylight saving tool opens on the
  visitor's own zone. Measured from 8 visitor time zones, every default state now fits every suggested height.
  Over every select option and amounts up to 25,000,000, these are still taller than suggested: jet lag 2024 px at
  260 and 987 at 720 (America/Anchorage; suggested 2020 and 980); clothing size 1805, 1761, 1221 and 1234 at 260,
  320, 640 and 720 for a size between two chart sizes such as 7 (suggested 1760 and 1200); tip 816 and currency
  exchange cost 808 at 340 for an amount of 99999 (snippet 760); rent increase 882 at 340 for 25,000,000 (snippet
  840). Waiting for a third version or an explicit statement of which inputs the heights leave out.
- PR #158, third version (7ec8642f): taken, merged as c0384f8e on 28 December 2026 by the coordinator session
  (non-author). Snippet heights raised to tip 840, currency exchange cost 900 and rent increase 900; suggested
  heights jet lag 1020 / 2080 and clothing size 1260 / 1840, covering the states listed above. embeds.js and
  EMBEDS.md now state what is left out: an opened "More options" panel and amounts above 25,000,000, which scroll
  inside the frame. Checked on Wave 13d (66f39c83) plus this PR: it merges without conflicts; 153 toolkit tests
  pass; dash check 0; production export 1312 pages. Measured at 260, 300, 340 and 680 px with 25,000,000 in every
  number field: currency exchange cost 883 px at most (snippet 900, sidebar 980, wide 526 of 700), rent increase 838
  (snippet 900, sidebar 960, wide 719 of 740), tip 473 (snippet 840). Every measured state fits.

## Compliance audit candidate (27 December 2026): Wave 13, not this release

claude/toolkit-jan1-2026-12-27 at ba5dceda (compliance audit session): 47 commits, 164 files over a1217f36. Production
export against a1217f36: 0 pages added or removed, 0 head differences, JSON-LD changed on 19 pages (the corrected
question lists), body markup changed on 1298 pages. That is far more than the small fixes this release takes, and
its corrected questions depend on fixes elsewhere in the branch, so they cannot ship alone. A release that carries
dated values should not depend on it: it becomes Wave 13, deployed after this release is verified live, with a
non-author review that includes a domain review of the five approved regulated tools its diff touches
(late-payment-interest-calculator, pet-travel-document-checklist, and through field-visibility.js
flight-delay-compensation-calculator, passport-validity-checker and inheritance-share-calculator) and of the
Brazilian hourly divisor note in 10e1cbb4. This release stays a1217f36, plus PR #158 if its third version passes,
plus one exception: the late-payment band fix of e0083499 (the s. 5A band tested on the debt in pounds, converted at
the dated ECB rates already on a1217f36; GBP as the default currency). It is a known wrong legal output in a
regulated tool that this release re-publishes, it applies alone to a1217f36, and the tool has no localized pages.
It joins only as its own commit, handed over by 30 December 12:00 UTC, after a non-author domain review recorded in
domain-reviews.js. Otherwise it ships with Wave 13.

## Late-payment band fix (27 December 2026): taken

- dca9300a (compliance audit session, parent a1217f36), merged in ecb1cf83: the s. 5A fixed sum is tested on the
  debt in pounds. The engine hunks are byte for byte the late-payment hunks of e0083499. 3 files: the engine, this
  tool's spec (GBP default, the ukGbpOnly term, the method sentence, two limits sentences, EUR in the eu and deB2b
  examples) and tests/tools-engine-late-payment-bands.test.mjs (5 tests).
- Non-author domain review, recorded in b29feb2c: section 5A (2) read again on legislation.gov.uk (less than 1,000
  pounds: 40; 1,000 or more but less than 10,000: 70; 10,000 or more: 100; nothing on other currencies); the ECB data
  portal gives 0.83848 GBP per EUR on 17 December 2026, the value in data/fx-rates.js. Engine runs: 10,000 GBP gives
  100; 10,000 EUR = 8,384.80 GBP gives 70; 1,000 EUR = 838.48 GBP gives 40; 1,000 GBP gives 70; 999.99 GBP gives 40;
  11,926.40 EUR = 10,000.05 GBP gives 100; 5,000 USD = 3,914.11 GBP gives 70; AED gives no band (ukGbpOnly); EU and
  DE still EUR 40. The limits sentence on the conversion day was asked for in this review. The domain review test
  pinned source read dates to 20, 21 or 24 December; it now accepts any written date.
- Checks on b29feb2c: `npm test` 3,723 tests, 3,709 pass, 0 fail, 14 skipped; every generator `--check` up to date
  (only QUALITY_REGISTRY.csv changed, the record date); dash check 0; strategic data gate 0 (2 baselined Atlas).
  Production export: 1314 pages, verify-toolkit-artifact 0 findings; against the a1217f36 export 0 pages added or
  removed, 0 head and 0 JSON-LD differences, visible body text changed on one page (late-payment: the default
  amounts in £ instead of €).

## Steps for the deploy on or after 1 January 2027

1. Re-check the values on the official pages, on or after 1 January 2027:
   - Deutsche Bundesbank, Basiszinssatz: the rate from 1 January 2027 must be 2.02%.
   - ECB key interest rates: main refinancing operations in force on 1 January 2027 must be 2.90%.
   - Bank of England, Bank Rate history: the rate in force on 31 December 2026 must be 4.00%.
   - ASFINAG and the Hungarian toll service: the tariffs above.
   - DARS (Slovenia), SFDI (Czechia), NDS (Slovakia), FOCBS (Switzerland): the current price lists must equal the
     values above. Czechia and Slovakia can publish new prices for 2027.
2. If a value differs: change the constant in `lib/tools-engine/engines/batch18.js` or
   `lib/tools-engine/families/datafacts/engines.js`, the texts that quote it (tool answer, method, FAQ), the domain
   review record and the tests, in a new commit (no rewrite of history).
3. If the Slovenian prices still cannot be read on an official page, keep motorway-vignette-checker on HOLD: revert
   its approval in a new commit (approvals.js, hub place, status tests) and release late-payment-interest-calculator
   alone. Do the same for late-payment-interest-calculator if the German base rate is not published.
4. If another wave went live after Wave 12, merge the live release branch into this one (merge, no rebase) and
   regenerate the docs.
5. Run the gates: `npm test` (0 failures), every generator with `--check`, `npm run regression`, `npm run
   dashcheck`, `node scripts/tools-engine/i18n-audit.mjs`, `node scripts/security/strategic-data-gate.mjs`.
6. Export (`node scripts/finops/export-toolkit.mjs --env production`), `verify-toolkit-artifact.mjs
   --expect-localized`, compare with the live artifact (only the 15 pages listed in the rehearsal added, 0 head differences), visual sweep,
   semantic digest; record the numbers here in a new commit and push the branch.
7. Send the commit, the digest and the rollback version to the independent verifier; deploy only after its PASS,
   through the migration session (the only deployer).
8. After the deploy: live check of the two pages, of the 13 embed URLs (EMBEDS.md, "Live check after the deploy")
   and of a HOLD sample, consent check, one sitemap resubmission,
   on the late-payment page also the band fix: the default (10,000 GBP, UK) shows £295.89 and GBP 100, and 10,000
   EUR under the UK rule names 8,384.80 GBP and gives GBP 70,
   a release note, and the same commits on the integration branch.

## Rollback

Redeploy the Wave 12 assets version (recorded in WAVE12_RELEASE.md).
