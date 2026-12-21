# Wave 12 release candidate (prepared 2026-12-21)

Status: release candidate for 77 tools (79 pages with two localized pages), plus a fix to the live UK ETA Checker.
It falls under the owner's standing approval of 2026-12-20 for Toolkit waves that pass the technical, SEO and visual
checks and an independent validation. On 2026-12-21 the owner changed the eligibility rule: high SEO difficulty or
low search demand alone no longer block a tool that is already built; the restrictions for health, payroll, tax,
jurisdiction benefits and gambling stay, and regulated tools still need a proper validation. The owner wrote:
"Publică autonom instrumentele eligibile care trec verificările tehnice, funcționale, SEO și de calitate, fără
canibalizare sau pagini redundante."

Publication needs this exact commit to receive an independent PASS. The migration session then uploads it. The new
design is not in this candidate.

## How the tools were chosen

All 155 unpublished tools were re-evaluated (long tail demand, real use, difference from live tools, relevance and
commercial value). The private re-evaluation sorted them into: publish; publish if a named check passes; keep
(owner restriction, redundant with a live tool, or quality); and wait for the 1 January 2027 values. Every tool
marked publish is in this candidate. Of the tools marked "publish if a check passes", 21 passed and 3 did not.

## Content: 77 tools

Maths and geometry: adding-machine, big-number-calculator, combinations-permutations-calculator,
completing-the-square-calculator, cube-calculator, cuboid-calculator, digit-sum-calculator,
distance-between-points-calculator, expanded-form-calculator, exponent-calculator, hemisphere-calculator,
line-intersection-calculator, long-multiplication-calculator, matrix-calculator, multiples-calculator,
number-comparison-calculator, number-to-words-converter, parallelogram-area-calculator, perimeter-calculator,
quadrilateral-calculator, regular-polygon-calculator, rhombus-calculator, rounding-calculator, scientific-calculator,
scientific-notation-converter, significant-figures-calculator, square-root-calculator, stadium-shape-calculator,
trig-calculator, triangular-prism-calculator.

Statistics: confidence-interval-calculator, margin-of-error-calculator, probability-calculator,
standard-error-calculator, stem-and-leaf-plot-generator, z-score-calculator.

Science and tech: average-velocity-calculator, barcode-generator, force-calculator, free-fall-calculator,
hex-color-converter, kinetic-energy-calculator, mole-fraction-calculator, ohms-law-calculator, password-generator,
potential-energy-calculator, qr-code-generator, resistor-color-code-calculator, speed-of-sound-calculator,
wavelength-frequency-calculator, zero-to-sixty-calculator.

Everyday, fun and units: character-counter, dice-roller, pixels-to-inches, random-card-generator,
random-letter-generator, random-name-picker, t9-text-converter, time-unit-converter, unix-timestamp-converter,
aquarium-volume-calculator, mixing-ratio-calculator.

Study: attendance-percentage-calculator, german-grade-to-gpa-converter, language-learning-hours-calculator,
school-year-by-birthday-calculator, test-grade-calculator.

Travel, living and money: baby-travel-checklist, pet-travel-document-checklist, cash-declaration-checker,
train-delay-compensation-calculator, deposit-return-deadline-calculator, rent-affordability-calculator,
leasingfaktor-calculator, pension-calculator, pmi-calculator, inheritance-share-calculator.

Localized pages released with their English tool: `/de/toolkit/taschenrechner/` (scientific-calculator) and
`/pt/toolkit/calculadora-minutos-em-horas/` (time-unit-converter).

Every tool is placed in an existing hub subgroup; no top row of the approved design changes.

## Regulated tools: domain reviews (lib/tools-engine/domain-reviews.js)

- cash-declaration-checker (FIX_THEN_PASS, 21 December 2026): EUR-Lex Regulation (EU) 2018/1672 Articles 3 and 4
  (EUR 10,000 or more); GOV.UK "Take cash in and out of the UK", page updated 31 October 2024 (GBP 10,000 or more,
  a group travelling together counts as one amount, the EU rule for Northern Ireland); eCFR 31 CFR 1010.340 (more
  than USD 10,000). The engine matches all three. The GOV.UK source link now points at the current page (the old
  guidance address redirects there).
- train-delay-compensation-calculator (FIX_THEN_PASS, 21 December 2026): Regulation (EU) 2021/782 Article 19:
  25 % from 60 minutes, 50 % from 120 minutes, no payment under EUR 4, no payment when the delay was announced
  before purchase, extraordinary circumstances exempt and staff strikes not exempt. The engine matches.
- inheritance-share-calculator (FIX_THEN_PASS, 21 December 2026): BGB section 1931 (1), (2) and (4) and section
  1371 (1), read on Gesetze im Internet. The engine matches.
- pmi-calculator (FIX_THEN_PASS, 21 December 2026): Homeowners Protection Act (12 U.S.C. 4901, 4902) and the CFPB
  page: removal on request at 80 %, automatic at 78 % of the original value, and final termination at the
  midpoint of the term. The engine matches. Marked as a simulation.
- pet-travel-document-checklist (FIX_THEN_PASS, 21 December 2026): GOV.UK pet travel rules into Great Britain,
  including the vaccine-dependent wait of at least 21 days fixed in Wave 11.
- deposit-return-deadline-calculator (FIX_THEN_PASS, 20 December 2026): Service-Public.fr, BOE Ley 29/1994
  article 36, GOV.UK tenancy deposit protection.

The other money tools (leasingfaktor-calculator, pension-calculator, rent-affordability-calculator) carry the
simulation flag.

## Checks that passed (publish if a check passes)

- barcode-generator and qr-code-generator: generated codes decode with an independent decoder (zxing-cpp): QR
  for a URL, UTF-8 text, a 1500 character text, Wi-Fi with escaped characters and e-mail; EAN-13, UPC-A, EAN-8
  and Code 128.
- password-generator: a 256-bit seed from `crypto.getRandomValues`, expanded with SHA-256 and rejection sampling;
  the seed is never in the URL, and analytics receive field names only.
- school-year-by-birthday-calculator: Japan (School Education Act article 17, e-Gov: children born on 1 April
  start a year earlier than those born on 2 April) and England (GOV.UK school starting age) match.
- character-counter, pixels-to-inches, time-unit-converter, pension-calculator and the shape tools (cube, cuboid,
  hemisphere, parallelogram, quadrilateral, regular polygon, rhombus, stadium, triangular prism): each answers a
  question that no live tool answers (checked against the live area, surface area, PPI and word tools).
- cash-declaration-checker, train-delay-compensation-calculator, inheritance-share-calculator and pmi-calculator:
  their domain reviews above.

## Kept on HOLD

- law-of-cosines-calculator: redundant with the live triangle-calculator (law of sines and cosines, SSS and SAS).
- poland-e8-points-calculator: needs a Polish page; there is none.
- selamatan-calculator: needs an Indonesian page; there is none.
- late-payment-interest-calculator and motorway-vignette-checker: their 2027 values apply from 1 January 2027 and
  are prepared on a separate branch.
- Every health tool, every jurisdiction payroll, tax or benefit tool, odds-calculator, and the tools the
  re-evaluation keeps for redundancy or quality.

## Fix to a live tool: UK ETA Checker (etias-eta-checker)

When the answer is that an Irish resident entering from Ireland, Guernsey, Jersey or the Isle of Man may not need
an ETA, or that the traveller is exempt, the result no longer shows the GBP 20 fee, the validity or the decision
time. They appear only on the path where an ETA is needed; the Irish answer says in words that entering from
anywhere else needs an ETA at 20 per traveller, valid 2 years or until the passport expires. Tests cover the Irish,
the British or Irish citizen and the ETA paths.

## Functional check

All 77 tools were run with their defaults, every example and every number input at its minimum and maximum: 0
errors, no NaN. Example outputs were checked against known values, for example C(49, 6) = 13,983,816, a z-score of
2 at the 97.725th percentile, a 20 m free fall in 2.02 s, the Japanese school year cut-off, the monthly PMI of the default example
and the Bavarian grade conversion.

## Release branch

`release/toolkit-wave12-2026-12-21`, cut from the live Wave 11 commit 03f49817:

- cc8372c0: the UK ETA fix with tests; domain review records re-read on 21 December 2026; the GOV.UK cash source
  address;
- ac95920c: the approvals (with localizations), the hub places, the regenerated docs and the status tests.

## Checks run on this commit

- Tests and gates:
  - 3705 tests, 0 failures;
  - every generator in sync (`--check`);
  - regression: no undeclared change;
  - dash check, i18n audit and strategic data gate clean.
- Production export:
  - 1299 pages (923 English, 376 localized), 2732 files;
  - `verify-toolkit-artifact.mjs --expect-localized`: 0 findings, 912 approved engine tools;
  - no file over 5 MiB.
- Against the live Wave 11 artifact (03f49817):
  - 1220 of 1220 pages kept, 0 removed, 79 added;
  - 0 head differences on the kept pages (title, description, H1, canonical, robots, hreflang);
  - visible changes only on the English and German hubs and in the related tools section of other pages.
- Visual sweep, all 1299 pages at 390 and 1280 px: 2598 page loads, 0 failing.
- Sitemaps: en 923, de 77, es 50, fr 54, id 22, it 32, ja 27, ko 13, pl 56, pt 45 (1299 locations).
- Semantic digest (the migration session's script): pages 1300 (with 404.html), other 26,
  af63603a88091a9cd183ea19353df36ee24df16d6ce258ff89a60de26446852e.

## Rollback

Redeploy the Wave 11 assets version 0b0acbd4.
