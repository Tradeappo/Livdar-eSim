# Wave 11 release record (Toolkit: 1220 pages in all)

Published under the owner's standing approval of 2026-12-20 (see `WAVE5_TO_8_RELEASE.md`) and the owner's message of
2026-12-21: "Continuă în paralel remedierea problemelor restante și publicarea autonomă a instrumentelor eligibile,
conform aprobării permanente. Nu mai solicita aprobări individuale." The new design is not part of this release.

## What was published

| Wave | Release commit | Pages | Files | Version (live from, UTC) | Rollback |
| --- | --- | --- | --- | --- | --- |
| 11 | 03f49817 | 1220 (+1) | 2574 | 0b0acbd4-8e64-437d-b868-78512db99750 (19:45) | 023a025b (Wave 10) |

- etias-eta-checker (UK ETA Checker), English page. Its domain review is recorded against GOV.UK "Get an electronic
  travel authorisation (ETA) to visit the UK" (page updated 28 May 2025), read on 21 December 2026. Fixed in the same
  release: a UK visa also exempts, and the Ireland residence condition is stated.
- Fixes to tools that stay on HOLD: pet-travel-document-checklist now takes the vaccine-dependent rabies wait (at least
  21 full days, GOV.UK 30 day example), with the warning in the result, answer, method and limits.
- Branch `release/toolkit-wave11-2026-12-21`; candidate notes in `WAVE11_RELEASE_CANDIDATE.md` on that branch. The
  fixes are also on this branch (675450f1, 51b23edb).
- Semantic digest 72c5edace7d7d0396477410bfc76ac9351f0e7d78a82231cf27c0c4d51d2384a (pages 1221 with 404.html,
  other 26).

## Validation before publication

- Independent PASS for the exact commit and digest: 1220 pages, 2574 files, verify 0 findings, 1219 pages kept with 0
  head differences and 1 added, a visual sweep of 2440 loads with 0 failing, 3705 tests with 0 failures. The validator
  checked the ETA and pet travel facts against the GOV.UK Content API: all match.
- Our own checks: the same tests, gates, export, comparison and sweep.

## Checks in production

- The migration session: verify 0 findings, 1219 kept and 0 lost, 10 sitemaps identical, HOLD slugs 404, the ETA
  page 200 from the Toolkit origin.
- The validator: 1220 of 1220 pages identical to the release candidate in head and body, 10 of 10 sitemaps identical,
  browser sample with 0 errors and 0 tracking before consent.
- Our own HTTP check: 1220 of 1220 pages with the expected canonical, title, H1, hreflang, robots and tags; 10
  sitemaps byte-identical to the artifact; the 155 engine tools not yet published answer 404, as do
  `/en/toolkit/cash-declaration-checker/` and `/en/toolkit/lab/`; a slashless URL answers 308.
- Browser check of the added page at 390 and 1280 px: 0 failures, the tool reacts to input.
- Consent on the ETA page and one live travel page: with no choice and after Reject, only the Cloudflare beacon loads
  and no tracking cookie is set; after Accept, the tags load. Same as earlier waves.
- One sitemap resubmission: Search Console workflow run 50884598765, success.

## Open items, not blocking

- The validator notes that when the result says a resident of Ireland may need no ETA, the fee and validity are
  still shown. It accepts this as a conditional answer.

## Rollback

Redeploy the Wave 10 assets version 023a025b.
