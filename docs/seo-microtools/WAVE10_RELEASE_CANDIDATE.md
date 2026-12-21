# Wave 10 release candidate (prepared 2026-12-21)

Status: release candidate for 58 tools. It falls under the owner's standing approval of 2026-12-20 for Toolkit waves
that pass the technical, SEO and visual checks and an independent validation. On 2026-12-21 the owner also asked to
work through the remaining groups with existing data and free or official sources only: "59 fără dovezi de cerere:
exploatează integral datele existente și sursele gratuite. 51 care necesită revizie de specialitate: continuă
validarea folosind surse oficiale. Aproximativ 97 blocate: păstrează restricțiile existente și reevaluează unde există
justificare."

Publication needs this exact commit to receive an independent PASS. The migration session then uploads it. The new
design is not in this candidate.

## Content

- 45 tools whose own intent has recorded demand in the private research data, for example auto-loan-calculator,
  fraction-calculator, mortgage-payoff-calculator, concrete-calculator, fuel-economy-calculator, world-clock,
  tire-size-calculator and jeans-size-converter.
- 8 regulated tools, each with a domain review recorded in `lib/tools-engine/domain-reviews.js` against dated official
  sources (EUR-Lex, eCFR, legislation.gov.uk, the Council of the EU):
  - international-driving-permit-checker, flight-delay-compensation-calculator, passport-validity-checker,
    eu-duty-free-allowance-checker, baggage-claim-deadline-calculator, notice-period-calculator (outcome PASS or
    FIX_THEN_PASS with the fix in code);
  - mileage-reimbursement-calculator and per-diem-calculator (FIX_THEN_PASS: the rate is a reader input, no official
    rate is claimed, and the limits say it is not tax advice).
- 5 formula and number tools re-evaluated from the blocked group: factor-calculator, standard-deviation-calculator,
  roman-numeral-converter, random-number-generator and savings-bond-calculator.
- Pages: 58 English pages and 16 hand-written localized pages (de 3, es 1, fr 2, id 2, pl 5, pt 3). No generated
  localized page is included. The Toolkit would go from 1145 pages (Wave 9, live) to 1219.
- Release branch `release/toolkit-wave10-2026-12-21`, cut from the live Wave 9 commit 10a13d80. On top of it:
  - the approvals and hub places of the 58 tools, in their existing hub groups;
  - the regenerated docs;
  - three status tests that now allow these approvals (the domain review test lists the 8 released reviewed tools and
    still requires every other reviewed tool to stay HOLD).

## Kept on HOLD

- etias-eta-checker: `approve.mjs` refuses it, because no domain review is recorded.
- cube-calculator and kinetic-energy-calculator: the recorded demand is for a formula, not a calculator.
- Every health tool, every jurisdiction payroll, tax or benefit tool, and odds-calculator, as before.
- Tools with a pending fix: late-payment-interest-calculator and motorway-vignette-checker (2027 values from
  1 January 2027), pet-travel-document-checklist (rabies 21 day warning), maternity-leave-calculator and
  parental-benefit-calculator (owner rule; related links to blocked tools to be removed).

## Eligibility review

- **Demand.** Every tool in the demand group has recorded demand in the private research data or a free source. No
  paid call was made, and no figure is published here.
- **Function.** Every tool passes the quality gate, and its defaults and examples run. Loan, interest and investment
  tools carry `simulation: true` and say they are a simulation, not an offer or advice. Plain cost tools (a quantity
  times a price the reader enters) follow the 76 live cost tools and carry no simulation flag.
- **Differentiation and cannibalization.**
  - fuel-economy-calculator (miles per gallon) and the live fuel-range-calculator (how far the tank goes) have
    different titles, H1s and intents. The private keyword attribution now gives the MPG phrase to the MPG page.
  - No other new tool shares its main intent with a live page.
- **Localization.** Only hand-written localized pages are included, and the i18n audit finds 0 untranslated strings.

## Checks run on this commit

- Tests and gates:
  - 3705 tests, 0 failures;
  - every generator in sync (`--check`);
  - regression: no undeclared change;
  - dash check, i18n audit and strategic data gate clean.
- Production export:
  - 1219 pages (845 English, 374 localized), 2572 files, 135.7 MiB;
  - `verify-toolkit-artifact.mjs --expect-localized`: 0 findings, 834 approved engine tools;
  - under 10,000 files.
- Against the live Wave 9 artifact (10a13d80):
  - 1145 of 1145 pages kept, 0 removed, 74 added;
  - 0 head differences on the kept pages;
  - visible changes only on the hubs and in the related tools section of 265 pages.
- Visual sweep, all 1219 pages at 390 and 1280 px: 2438 page loads, 0 failing, 0 allowed.
- Sitemaps: en 845, de 76, es 50, fr 54, id 22, it 32, ja 27, ko 13, pl 56, pt 44 (1219 locations).
- Semantic digest (the migration session's script): pages 1220 (with 404.html), other 26,
  b3ff9fa12c8ef504d5456d487a13ee737e16993e07afe6e147f653ea81e33653.

## Rollback

Redeploy the Wave 9 assets version c54b99e6.
