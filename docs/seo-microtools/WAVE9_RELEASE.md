# Wave 9 release record (Toolkit: 1145 pages in all)

Published under the owner's standing approval of 2026-12-20 (see `WAVE5_TO_8_RELEASE.md`) and the owner's message of
2026-12-21: "Nu mai aștepta verdictul SEO al pilotului Wave 2. Pregătește cele 105 convertoare pentru Wave 9, verificând
cererea existentă, funcționalitatea, diferențierea, riscul de canibalizare și localizarea. Publică autonom toate
convertoarele eligibile, conform aprobării permanente deja acordate." The new design is not part of this release.

## What was published

| Wave | Release commit | Pages | Files | Version (live from, UTC) | Rollback |
| --- | --- | --- | --- | --- | --- |
| 9 | 10a13d80 | 1145 (+152) | 2424 | c54b99e6-d489-43e6-8849-f1345d2e8ec3 (live check 08:46:19) | 181477c7 (Wave 8) |

- 105 unit converters: 102 pair converters, the length, volume and universal converter hubs, and the technical
  converters (frequency, rpm, current, charge, voltage, light, data transfer rate).
- 105 English pages and 47 hand-written localized pages (de 14, fr 13, it 7, es 6, pl 5, pt 1, ja 1).
- Branch `release/toolkit-wave9-2026-12-21`; candidate notes in `WAVE9_RELEASE_CANDIDATE.md` on that branch.
- Semantic digest 059e8dfa5aa0969d0290aea1f341a3a1b7d4676043df6a7e98af8915f9d61cd9 (pages 1146 with 404.html,
  other 26).

## Validation before publication

- Independent PASS for the exact commit and digest. The validator's own run: export, verify (0 findings), 3704 tests
  with 0 failures, every gate clean, a visual sweep of 2290 loads with 0 failing, and 6657 round trips across all 105
  converters with every selectable unit (0 differences above 1e-6, except the by-design 6 significant digit rounding of
  gallons-to-pounds).
- Our own checks: 15,180 unit values against SI and NIST SP 811 factors, no shared unit pair with a live page, and a
  visual sweep of 2290 loads with 0 failing.

## Checks in production

- The migration session (08:46:19 UTC): 10 sitemaps byte-identical, 1145 of 1145 pages match, HOLD pages 404.
- Our own HTTP check: 1145 of 1145 pages answer 200 from the Toolkit origin with the expected canonical, title, H1,
  hreflang, robots and tags; the 10 sitemaps are byte-identical to the artifact; the 214 engine tools not yet published
  answer 404; `/en/toolkit/lab/` answers 404; a slashless URL answers 308.
- Browser check of the 152 added pages at 390 and 1280 px: 304 loads, 0 failures (status, one H1, no horizontal
  overflow, no broken image, no NaN or undefined text, no preview banner, the tool reacts to input).
- Consent on 4 converter pages (cm-to-feet, psi-to-bar, unit-converter, cm-in-fuss): with no choice and after Reject,
  only the Cloudflare beacon loads and no tracking cookie is set; after Accept, the tags load. Same as earlier waves.

## Open items, not blocking

- Some reverse conversions exceed the input maximum, so the result cannot be typed back in (electric-charge, frequency,
  voltage, data-transfer-rate, electric-current, psi-to-bar, mg-to-mcg, nanometers-to-meters). Forward results are
  correct.
- The sitemap resubmission covered Waves 9 and 10 together (run 50772523901, success); see `WAVE10_RELEASE.md`.

## Rollback

Redeploy the Wave 8 assets version 181477c7.
