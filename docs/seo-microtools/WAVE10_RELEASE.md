# Wave 10 release record (Toolkit: 1219 pages in all)

Published under the owner's standing approval of 2026-12-20 (see `WAVE5_TO_8_RELEASE.md`) and the owner's message of
2026-12-21, which asked to work through the remaining groups with existing data, free sources and official sources
only, and to publish every eligible wave without asking again. The new design is not part of this release.

## What was published

| Wave | Release commit | Pages | Files | Version (live from, UTC) | Rollback |
| --- | --- | --- | --- | --- | --- |
| 10 | 33b8c3c5 | 1219 (+74) | 2572 | 023a025b-08e9-4ffc-a2c7-001e77e23a66 (live check 09:21:52) | c54b99e6 (Wave 9) |

- 58 tools:
  - 45 with recorded demand for their own intent (for example auto-loan-calculator, fraction-calculator,
    mortgage-payoff-calculator, concrete-calculator, fuel-economy-calculator, world-clock);
  - 8 regulated tools with a domain review recorded against dated official sources: international-driving-permit-checker,
    flight-delay-compensation-calculator, mileage-reimbursement-calculator, per-diem-calculator,
    passport-validity-checker, eu-duty-free-allowance-checker, baggage-claim-deadline-calculator,
    notice-period-calculator;
  - 5 formula and number tools re-evaluated from the blocked group: factor-calculator, standard-deviation-calculator,
    roman-numeral-converter, random-number-generator, savings-bond-calculator.
- 58 English pages and 16 hand-written localized pages (de 3, es 1, fr 2, id 2, pl 5, pt 3).
- Kept on HOLD: etias-eta-checker (no recorded domain review), cube-calculator and kinetic-energy-calculator
  (formula intent), every health tool, every jurisdiction payroll, tax or benefit tool, odds-calculator, and the tools
  with a pending fix (see `WAVE10_RELEASE_CANDIDATE.md` on the release branch).
- Semantic digest b3ff9fa12c8ef504d5456d487a13ee737e16993e07afe6e147f653ea81e33653 (pages 1220 with 404.html,
  other 26).

## Validation before publication

- Independent PASS for the exact commit and digest. The validator's own run: export, verify (0 findings, 834 approved),
  3691 tests passing with 0 failures, every gate clean, a visual sweep of 2438 loads with 0 failing.
- The validator checked scenarios on the 8 regulated tools against the official rules (EU261 and UK261 amounts and
  thresholds, the Schengen passport rule, EU duty-free limits, baggage claim deadlines, Employment Rights
  Act 1996 section 86 notice periods, GOV.UK permit rules, and the per diem and mileage arithmetic). It confirmed
  `simulation: true` on every loan, interest and investment tool, and that fuel-economy-calculator and the live
  fuel-range-calculator have different intents, titles and H1s.
- Our own checks: 3705 tests with 0 failures, every gate clean, 1145 of 1145 Wave 9 pages kept with 0 head differences,
  and a visual sweep of 2438 loads with 0 failing.

## Checks in production

- The migration session (09:21:52 UTC): 10 sitemaps byte-identical, 1219 of 1219 pages match, HOLD pages 404.
- The validator: 1219 of 1219 pages identical to the validated artifact in head and body; 80 browser loads with 0
  errors and 0 tracking before consent; flight-delay and the permit checker recalculate live.
- Our own HTTP check: 1219 of 1219 pages answer 200 from the Toolkit origin with the expected canonical, title, H1,
  hreflang, robots and tags; the 10 sitemaps are byte-identical to the artifact; the 156 engine tools not yet published
  answer 404, as do `/en/toolkit/etias-eta-checker/` and `/en/toolkit/lab/`; a slashless URL answers 308.
- Browser check of the 74 added pages at 390 and 1280 px: 148 loads, 0 failures. The automatic input probe gets no
  reaction on 9 pages: 6 have no numeric field (dates or text), and on the other 3 a manual check confirms that the
  result changes (duty-free goes over the allowance at 1000 EUR and uses the 300 EUR land limit; flight-delay switches
  to GBP 520 for UK rules; the permit checker changes for another country).
- Consent on 4 pages (auto-loan-calculator, flight-delay-compensation-calculator, per-diem-calculator,
  autokredit-rechner): with no choice and after Reject, only the Cloudflare beacon loads and no tracking cookie is set;
  after Accept, the tags load. Same as earlier waves.
- One sitemap resubmission for Waves 9 and 10 together: Search Console workflow run 50772523901, success.

## Open items, not blocking

- Regulation (EU) 2026/2202 (the EU261 amendment that applies from 23 October 2027) could not be re-read by the
  validator, because EUR-Lex returned a bot challenge. It affects only flights from that date, and the tool warns for
  them.

## Rollback

Redeploy the Wave 9 assets version c54b99e6.
