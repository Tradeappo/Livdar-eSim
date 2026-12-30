# Toolkit compliance register, December 2026

Register of the consolidated branch `claude/toolkit-consolidated-2026-12-27` at edb42533, which holds the 1 January release bc26bd70, Waves 13a, 13b, 13c and 14, the feature branch and every later correction made within the existing approvals, checked on its own production and staging exports on 28 December 2026. It is not published. 914 of the 924 eligible tools meet every requirement that applies; for 53 of them that holds only with the head corrections on published localized pages (06365754, 4e04520d), which wait for the owner's decision, and without them the count is 861. The other 10 have only exceptions that cannot be closed within the approvals (listed per tool in the CSV).

Generated from the compliance audit of the 1,000 LIVDAR Toolkit tools (990 engine tools and 10 original tools).
One row per tool in `COMPLIANCE_REGISTER_2026-12.csv`: a verdict per requirement (PASS, PARTIAL, FAIL or NA) and, for every verdict that is not PASS or NA, the reason.
The full register with every justification and its evidence is kept in the private seo-data repository.

## Requirements

| Code | Requirement | PASS | PARTIAL | FAIL | NA |
|---|---|---|---|---|---|
| C01 | Formulas, results, units, rounding, edge cases | 994 | 6 | 0 | 0 |
| C02 | Relevant features, compared with documented competitors | 985 | 15 | 0 | 0 |
| C03 | Inputs, selectors, charts, simulations, interactive results where useful | 991 | 9 | 0 | 0 |
| C04 | Real data and working APIs where needed; nothing invented or simulated shown as real | 712 | 2 | 0 | 286 |
| C05 | The tool is the first main element of the page | 1000 | 0 | 0 | 0 |
| C06 | Premium, clean, responsive, consistent design (approved design) | 1000 | 0 | 0 | 0 |
| C07 | No large text blocks crowding the interface | 1000 | 0 | 0 | 0 |
| C08 | Detailed content in expandable sections, readable by users and crawlers, nothing hidden artificially | 1000 | 0 | 0 | 0 |
| C08b | Questions (FAQ) fold | 927 | 0 | 0 | 73 |
| C09 | Complete, natural translations adapted to the local market | 113 | 2 | 0 | 885 |
| C10 | Practical examples and personalised results | 998 | 0 | 0 | 2 |
| C11 | Relevant buttons to LIVDAR features | 1000 | 0 | 0 | 0 |
| C12 | Compatible with the approved Soft Realistic 3D illustrations; no unapproved illustrations | 1000 | 0 | 0 | 0 |
| C13 | Accessibility | 1000 | 0 | 0 | 0 |
| C14 | Performance (LCP, CLS, INP) | 1000 | 0 | 0 | 0 |
| C15 | Security | 1000 | 0 | 0 | 0 |
| C16 | Consent | 1000 | 0 | 0 | 0 |
| C17 | No incomplete functions, placeholders, broken buttons or silent errors | 1000 | 0 | 0 | 0 |
| C18 | Restrictions for regulated, HOLD and BLOCKED tools kept | 1000 | 0 | 0 | 0 |
| C19 | Technical SEO (canonical, hreflang, titles, structured data) | 1000 | 0 | 0 | 0 |

## Tools meeting every requirement that applies

| Status | Tools | Every applicable requirement PASS |
|---|---|---|
| APPROVED | 914 | 904 |
| BLOCKED | 14 | 14 |
| HOLD | 62 | 41 |
| LIVE-ORIGINAL | 10 | 10 |

## By release stage

Eligible tools are the 914 APPROVED tools and the 10 original tools.

| Stage | Eligible tools meeting every applicable requirement | APPROVED | Original | Missing only the Questions fold |
|---|---|---|---|---|
| Wave 13 (28cc2f0f) | 40 of 924 | 30 | 10 | 619 |
| Wave 14 (Wave 13 with the Questions folds) | 677 of 924 | 667 | 10 | 0 |
| Feature branch (3cd03ce0) | 849 of 924 | 839 | 10 | 0 |
| Consolidated branch (edb42533) | 914 of 924 | 904 | 10 | 0 |

## After edb42533

- The release owner's engine audit found that the currency picker of dividend-payout-ratio-calculator changed nothing: every result is a ratio, the tool has no money output, chart or localized page, and the results are identical in every currency. The register had passed it on C17; the picker is removed in the commit that adds this note, and the C17 PASS holds from that commit. Of the 272 page tools with a currency picker, it was the only one without a money output: the retirement runway calculator's picker stays, because its chart of the savings left is drawn in the chosen currency.

HOLD and BLOCKED tools are not published and stay so until their domain review; for them the register checks that they are kept out of production and that nothing about them is broken, not that they are ready.

