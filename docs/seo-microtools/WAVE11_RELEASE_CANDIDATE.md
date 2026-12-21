# Wave 11 release candidate (prepared 2026-12-21)

Status: release candidate for 1 tool, plus fixes to two regulated tools that stay on HOLD. It falls under the owner's
standing approval of 2026-12-20 for Toolkit waves that pass the technical, SEO and visual checks and an independent
validation. On 2026-12-21 the owner also wrote: "Continuă în paralel remedierea problemelor restante și publicarea
autonomă a instrumentelor eligibile, conform aprobării permanente. Nu mai solicita aprobări individuale."

Publication needs this exact commit to receive an independent PASS. The migration session then uploads it. The new
design is not in this candidate.

## Content

- etias-eta-checker (UK ETA Checker, English page only). Its domain review is now recorded in
  `lib/tools-engine/domain-reviews.js`: GOV.UK "Get an electronic travel authorisation (ETA) to visit the UK" (page
  updated 28 May 2025), read on 21 December 2026.
  - Matches: fee GBP 20 with no refund; valid 2 years or until the passport expires, whichever is sooner; a decision
    usually within a day, at most 3 working days; up to 6 months for a visit, 3 months under the Creative Worker
    concession, permitted paid engagements, and transit through UK passport control; no ETA for British or Irish
    citizens, dual British or Irish citizens, British overseas territories citizen and BN(O) passports, or airside
    transit.
  - Fixed: a UK visa also exempts (input label and result), and the Ireland residence condition is stated (no ETA
    when entering from Ireland, Guernsey, Jersey or the Isle of Man).
- The Toolkit would go from 1219 pages (Wave 10, live) to 1220.
- Release branch `release/toolkit-wave11-2026-12-21`, cut from the live Wave 10 commit 33b8c3c5:
  - 97c4878e: the regulated fixes (below) and the domain review records;
  - 3953522c: the approval, the hub place, the regenerated docs and two test updates.

## Fixes to tools that stay on HOLD

- pet-travel-document-checklist: GOV.UK (re-read on 21 December 2026) says the wait after the rabies vaccination
  depends on the vaccine type, at least 21 full days, with a 30 day example. The wait is now an input (default and
  minimum 21), and the result, answer, method and limits say it is a minimum. The domain review record is updated
  (FIX_THEN_PASS). It stays on HOLD: its recorded demand is very small.
- maternity-leave-calculator and parental-benefit-calculator: the related tools reported as blocked in the
  2026-12-19 classification are no longer linked. Their computed related lists contain only HOLD or live tools, and
  production pages link only to routed tools. Both stay on HOLD by owner rule.

## Kept on HOLD

- deposit-return-deadline-calculator: review PASS, but no keyword of its intent is in the recorded data.
- cash-declaration-checker and train-delay-compensation-calculator: review PASS, but demand is weak or for another
  market.
- late-payment-interest-calculator and motorway-vignette-checker: 2027 values apply only from 1 January 2027.
- Every health tool, every jurisdiction payroll, tax or benefit tool, odds-calculator, and the tools held by the
  demand and difficulty gates.

## Checks run on this commit

- Tests and gates:
  - 3705 tests, 0 failures;
  - every generator in sync (`--check`);
  - regression: no undeclared change;
  - dash check, i18n audit and strategic data gate clean.
- Production export:
  - 1220 pages (846 English, 374 localized), 2574 files;
  - `verify-toolkit-artifact.mjs --expect-localized`: 0 findings, 835 approved engine tools;
  - no file over 5 MiB.
- Against the live Wave 10 artifact (33b8c3c5):
  - 1219 of 1219 pages kept, 0 removed, 1 added;
  - 0 head differences on the kept pages;
  - visible changes only on the English hub and in the related tools section of 2 pages.
- Visual sweep, all 1220 pages at 390 and 1280 px: 2440 page loads, 0 failing.
- Sitemaps: en 846, de 76, es 50, fr 54, id 22, it 32, ja 27, ko 13, pl 56, pt 44 (1220 locations).
- Semantic digest (the migration session's script): pages 1221 (with 404.html), other 26,
  72c5edace7d7d0396477410bfc76ac9351f0e7d78a82231cf27c0c4d51d2384a.

## Rollback

Redeploy the Wave 10 assets version 023a025b.
