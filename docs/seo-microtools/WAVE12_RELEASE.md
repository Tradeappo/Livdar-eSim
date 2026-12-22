# Wave 12 release record (Toolkit: 1299 pages in all)

Published under the owner's standing approval of 2026-12-20 (see `WAVE5_TO_8_RELEASE.md`) and the owner's new
eligibility rule of 2026-12-21: "Publică autonom instrumentele eligibile care trec verificările tehnice, funcționale,
SEO și de calitate, fără canibalizare sau pagini redundante." The restrictions for health, payroll, tax, jurisdiction
benefits and gambling stay. The new design is not part of this release.

## What was published

| Wave | Release commit | Pages | Files | Version (live from, UTC) | Rollback |
| --- | --- | --- | --- | --- | --- |
| 12 | 88203bbe | 1299 (+79) | 2732 | 96a29d8c-0663-47c6-8bd9-dad14f6ad1c6 (2026-12-22 01:01) | 0b0acbd4 (Wave 11) |

- 77 tools from the re-evaluation of the 155 unpublished tools, on 77 English pages, plus two localized pages:
  `/de/toolkit/taschenrechner/` (scientific-calculator) and `/pt/toolkit/calculadora-minutos-em-horas/`
  (time-unit-converter). The list, the regulated domain reviews and the checks are in `WAVE12_RELEASE_CANDIDATE.md`
  on the release branch.
- Fix to the live UK ETA Checker (etias-eta-checker): when no ETA applies (exempt, or an Irish resident entering from
  the Common Travel Area), the result no longer shows the fee, the validity or the decision time.
- Kept on HOLD: law-of-cosines-calculator (redundant with the live triangle-calculator), poland-e8-points-calculator
  and selamatan-calculator (no Polish or Indonesian page). late-payment-interest-calculator and
  motorway-vignette-checker wait for their 1 January 2027 values on a separate branch.
- Branch `release/toolkit-wave12-2026-12-21`. On this branch: the UK ETA fix (b73029e9, from cc8372c0) and the
  regenerated quality registry (3a722f63). The approvals stay on the release branch.
- Semantic digest af63603a88091a9cd183ea19353df36ee24df16d6ce258ff89a60de26446852e (pages 1300 with 404.html,
  other 26).

Two corrections to the candidate notes, from the independent validation:

- The visible changes on kept pages are on the English, German and Portuguese hubs (the Portuguese hub lists the new
  localized page), not only the English and German hubs.
- Train delay compensation: Regulation (EU) 2021/782 Article 19(8) lets a carrier set a minimum below which it does
  not pay, of up to EUR 4. It is not a general rule that nothing is paid under EUR 4. The live tool already says
  this correctly (an operator may set such a minimum; the tool does not apply it); only the candidate notes were imprecise.

## Validation before publication

- Independent PASS for the exact commit and digest:
  - 1299 pages, verify 0 findings;
  - a visual sweep of 2598 loads with 0 failing;
  - 3705 tests with 0 failures;
  - cannibalization scan clean.
- Our own checks: the same tests, gates, export, comparison against Wave 11 (1220 kept, 0 head differences, 79 added)
  and sweep.

## Checks in production

- The migration session:
  - 2732 files, verify 0 findings, no file over 5 MiB, digest identical;
  - 1220 locations kept and 0 lost, 1299 of 1299 pages match, 10 of 10 sitemaps byte-identical;
  - the HOLD probe answers 404.
- The validator (independent, 07:10 to 07:40 UTC): PASS. 1299 of 1299 pages 200 with 0 head and 0 body differences
  from the release candidate, 10 of 10 sitemaps identical. A browser sample of the 77 tools, both localized pages
  and the English, German and Portuguese hubs at 390 and 1280 px (164 loads): no overflow, no console errors, no
  tracking before consent or after Reject.
- Our own HTTP check: 1299 of 1299 pages with the expected canonical, title, H1, hreflang, robots and tags, all from
  the Toolkit origin; 10 sitemaps byte-identical to the artifact. Every one of the 78 tools still unpublished answers
  404, and so does `/en/toolkit/lab/`. A URL without the trailing slash answers 308. The check's three old
  "unpublished" probes (sip-calculator, grams-to-kg, ile-tygodni-ma-rok) answer 200 because those tools were
  published in earlier waves. This is expected.
- Browser check of the 79 added pages, the English, German and Portuguese hubs and the UK ETA page, at 390 and
  1280 px: 0 failures (status, one H1, no horizontal overflow, no NaN, no preview banner, correct html lang). The
  Cloudflare analytics beacon was blocked during the check so that it does not count as traffic. Six tools did not
  react to the automated first-input probe (force, kinetic energy, potential energy, resistor colour code, standard
  error, inheritance share): checked one by one, each result changes with its inputs and selectors.
- Consent on aquarium-volume-calculator: with no choice and after Reject, only the Cloudflare beacon loads and no
  tracking cookie is set; after Accept, the tags load. Same as earlier waves.
- One sitemap resubmission: Search Console workflow run 50942125428, success.

## Rollback

Redeploy the Wave 11 assets version 0b0acbd4-8e64-437d-b868-78512db99750.
