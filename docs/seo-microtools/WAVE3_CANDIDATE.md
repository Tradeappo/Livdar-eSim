# Wave 3a candidate: 59 tools (prepared, not approved)

Status: prepared on 2026-12-19, waiting for the owner's explicit approval. Nothing here is published.
Wave 3a comes after the Wave 2 pilot. It holds the tools of the refreshed launch classification (private, 2026-12-19) that are
ready in code, pass a render sweep at 390 and 1280 px, are not regulated, not health, not converters of the generator,
have no relevance or ranking hold, have measured demand and a recorded strategic relevance of HIGH or MEDIUM.

## Content

| # | English page | Relevance | Localized pages (hand-written, already in the code) |
| --- | --- | --- | --- |
| 1 | /en/toolkit/square-feet-to-square-meters/ | HIGH | de, fr |
| 2 | /en/toolkit/rental-yield-calculator/ | HIGH | es |
| 3 | /en/toolkit/cruise-budget-calculator/ | HIGH | none |
| 4 | /en/toolkit/ev-charging-time-calculator/ | HIGH | none |
| 5 | /en/toolkit/savings-goal-calculator/ | HIGH | ja, id |
| 6 | /en/toolkit/golden-hour-calculator/ | HIGH | de, es, fr |
| 7 | /en/toolkit/accommodation-cost-comparison/ | HIGH | none |
| 8 | /en/toolkit/destination-wedding-budget-calculator/ | HIGH | none |
| 9 | /en/toolkit/total-travel-time-calculator/ | HIGH | none |
| 10 | /en/toolkit/emergency-contact-card-generator/ | HIGH | none |
| 11 | /en/toolkit/quote-comparison-calculator/ | HIGH | none |
| 12 | /en/toolkit/parking-cost-calculator/ | HIGH | none |
| 13 | /en/toolkit/city-comparison-scorecard/ | HIGH | none |
| 14 | /en/toolkit/pass-break-even-calculator/ | HIGH | none |
| 15 | /en/toolkit/airport-information-lookup/ | HIGH | none |
| 16 | /en/toolkit/cycling-time-calculator/ | HIGH | none |
| 17 | /en/toolkit/rent-to-income-ratio-calculator/ | HIGH | none |
| 18 | /en/toolkit/road-trip-budget-calculator/ | HIGH | none |
| 19 | /en/toolkit/jet-lag-calculator/ | HIGH | none |
| 20 | /en/toolkit/car-cost-per-km-calculator/ | HIGH | es |
| 21 | /en/toolkit/clothing-size-converter/ | HIGH | none |
| 22 | /en/toolkit/currency-exchange-cost-calculator/ | HIGH | pl |
| 23 | /en/toolkit/weeks-in-a-year/ | MEDIUM | pl, pt |
| 24 | /en/toolkit/steps-to-miles-converter/ | MEDIUM | de, es, pl, fr, it |
| 25 | /en/toolkit/grams-to-cups-converter/ | MEDIUM | de, pl, fr |
| 26 | /en/toolkit/budget-calculator/ | MEDIUM | none |
| 27 | /en/toolkit/ethanol-vs-gasoline-calculator/ | MEDIUM | pt |
| 28 | /en/toolkit/payment-plan-calculator/ | MEDIUM | none |
| 29 | /en/toolkit/lunar-calendar-converter/ | MEDIUM | ko |
| 30 | /en/toolkit/kids-clothing-size-chart/ | MEDIUM | de, pl |
| 31 | /en/toolkit/emergency-fund-calculator/ | MEDIUM | none |
| 32 | /en/toolkit/decimal-hours-converter/ | MEDIUM | de |
| 33 | /en/toolkit/prorated-salary-calculator/ | MEDIUM | pt |
| 34 | /en/toolkit/accessible-travel-checklist/ | MEDIUM | none |
| 35 | /en/toolkit/part-time-salary-calculator/ | MEDIUM | de |
| 36 | /en/toolkit/glove-size-chart/ | MEDIUM | none |
| 37 | /en/toolkit/money-transfer-comparison/ | MEDIUM | none |
| 38 | /en/toolkit/pet-crate-size-calculator/ | MEDIUM | none |
| 39 | /en/toolkit/theme-park-budget-calculator/ | MEDIUM | none |
| 40 | /en/toolkit/travel-data-usage-calculator/ | MEDIUM | none |
| 41 | /en/toolkit/dividend-yield-calculator/ | MEDIUM | none |
| 42 | /en/toolkit/sightseeing-day-planner/ | MEDIUM | none |
| 43 | /en/toolkit/gas-mark-converter/ | MEDIUM | none |
| 44 | /en/toolkit/hiking-time-calculator/ | MEDIUM | none |
| 45 | /en/toolkit/contractor-vs-employee-calculator/ | MEDIUM | none |
| 46 | /en/toolkit/savings-rate-calculator/ | MEDIUM | none |
| 47 | /en/toolkit/break-even-calculator/ | MEDIUM | none |
| 48 | /en/toolkit/pet-travel-cost-calculator/ | MEDIUM | none |
| 49 | /en/toolkit/lease-vs-buy-car-calculator/ | MEDIUM | none |
| 50 | /en/toolkit/freelance-rate-calculator/ | MEDIUM | none |

## Added after the Wave 3b relevance review (2026-12-19)

The private relevance review of the 127 Wave 3b tools recorded 10 of them as HIGH or MEDIUM. Nine join this candidate;
savings-bond-calculator stays out until its demand is checked again, because the tool models US Series I and EE bonds while
the validated demand row it is linked to is about other countries' treasury savings bonds.

| # | English page | Relevance | Localized pages (hand-written, already in the code) |
| --- | --- | --- | --- |
| 51 | /en/toolkit/passport-photo-size-by-country/ | HIGH | none |
| 52 | /en/toolkit/international-grade-converter/ | HIGH | none |
| 53 | /en/toolkit/ppf-calculator/ | MEDIUM | none |
| 54 | /en/toolkit/tesouro-direto-calculator/ | MEDIUM | none |
| 55 | /en/toolkit/poupanca-calculator/ | MEDIUM | none |
| 56 | /en/toolkit/bond-price-calculator/ | MEDIUM | none |
| 57 | /en/toolkit/gold-value-calculator/ | MEDIUM | none |
| 58 | /en/toolkit/plywood-calculator/ | MEDIUM | none |
| 59 | /en/toolkit/board-and-batten-calculator/ | MEDIUM | none |

The money tools among them are simulations and keep the product's national currency (INR for PPF, BRL for Tesouro Direto
and poupanca), as approved for CETES, CDB and Livret A. `approve.mjs` dry run on d94e5a2e: 9 of 9 pass.

59 tools, 27 localized pages, 86 pages in all. The live Toolkit would go from 368 pages (after the Wave 2 pilot) to 454.

## Checks already run (2026-12-19)

- `approve.mjs` dry run on the integration branch (d47f3c80): 50 of 50 pass the approval checks (quality gate, not regulated, not BLOCKED); none has an illustration, as for the engine tools already live.
- Render sweep of every non-live engine page on a preview build of 38b563e1 at 390 and 1280 px, and an HTTP sweep of the hand-written localized pages: no defect on any Wave 3a page.
- The two defects the sweep found elsewhere (NaN in seven statistics results, related links to BLOCKED health tools) are fixed in d47f3c80 and guarded by tests/tools-engine-no-nan.test.mjs; none of those tools is in this wave.

## How it would be released

- Release branch cut from the live release (the Wave 2 pilot branch once it is live, otherwise the live Wave 1 commit 57284358), not from the integration branch, so earlier waves stay as they are and no Atlas change comes in.
- The tools and their engines are cherry-picked or carried over from the integration branch as needed; then approve.mjs for the 50 slugs with --with-localizations, hub groups, tests that pin these tools to HOLD, generated docs.
- Same path as Wave 1 and the pilot: production export, artifact verification, comparison with the live artifact (every published page kept), independent validation, upload, live checks, sitemap resubmission. No Vercel deployment, no new cost.

## Not in this candidate

- The rest of Wave 3b: the relevance review kept 11 generic tools with a LIVDAR use (they go to Wave 4) and held 106 as low relevance (school maths, statistics, geometry, randomizers, developer utilities); held tools stay in the code as HOLD and are not deleted.
- Wave 4 (27 tools with weaker evidence), the conditional converter wave (after the pilot verdict), tools waiting for a domain review, tools that need demand evidence, and BLOCKED tools.
