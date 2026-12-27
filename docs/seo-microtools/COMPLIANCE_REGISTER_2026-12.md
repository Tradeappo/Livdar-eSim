# Toolkit compliance register, December 2026

Register of the full stack: the branch `claude/toolkit-feature-gaps-2026-12-27` at 3cd03ce0, which holds every correction made within the existing approvals, checked on its own production and staging exports on 27 December 2026. It is not published: 1 January 2027 ships release a1217f36 with one correction, and the later stages need the owner's approval.

Generated from the compliance audit of the 1,000 LIVDAR Toolkit tools (990 engine tools and 10 original tools).
One row per tool in `COMPLIANCE_REGISTER_2026-12.csv`: a verdict per requirement (PASS, PARTIAL, FAIL or NA) and, for every verdict that is not PASS or NA, the reason.
The full register with every justification and its evidence is kept in the private seo-data repository.

## Requirements

| Code | Requirement | PASS | PARTIAL | FAIL | NA |
|---|---|---|---|---|---|
| C01 | Formulas, results, units, rounding, edge cases | 994 | 6 | 0 | 0 |
| C02 | Relevant features, compared with documented competitors | 980 | 20 | 0 | 0 |
| C03 | Inputs, selectors, charts, simulations, interactive results where useful | 989 | 11 | 0 | 0 |
| C04 | Real data and working APIs where needed; nothing invented or simulated shown as real | 712 | 2 | 0 | 286 |
| C05 | The tool is the first main element of the page | 1000 | 0 | 0 | 0 |
| C06 | Premium, clean, responsive, consistent design (approved design) | 1000 | 0 | 0 | 0 |
| C07 | No large text blocks crowding the interface | 1000 | 0 | 0 | 0 |
| C08 | Detailed content in expandable sections, readable by users and crawlers, nothing hidden artificially | 1000 | 0 | 0 | 0 |
| C08b | Questions (FAQ) fold | 927 | 0 | 0 | 73 |
| C09 | Complete, natural translations adapted to the local market | 57 | 58 | 0 | 885 |
| C10 | Practical examples and personalised results | 998 | 0 | 0 | 2 |
| C11 | Relevant buttons to LIVDAR features | 1000 | 0 | 0 | 0 |
| C12 | Compatible with the approved Soft Realistic 3D illustrations; no unapproved illustrations | 1000 | 0 | 0 | 0 |
| C13 | Accessibility | 1000 | 0 | 0 | 0 |
| C14 | Performance (LCP, CLS, INP) | 1000 | 0 | 0 | 0 |
| C15 | Security | 1000 | 0 | 0 | 0 |
| C16 | Consent | 1000 | 0 | 0 | 0 |
| C17 | No incomplete functions, placeholders, broken buttons or silent errors | 993 | 7 | 0 | 0 |
| C18 | Restrictions for regulated, HOLD and BLOCKED tools kept | 1000 | 0 | 0 | 0 |
| C19 | Technical SEO (canonical, hreflang, titles, structured data) | 1000 | 0 | 0 | 0 |

## Tools meeting every requirement that applies

| Status | Tools | Every applicable requirement PASS |
|---|---|---|
| APPROVED | 914 | 839 |
| BLOCKED | 14 | 14 |
| HOLD | 62 | 41 |
| LIVE-ORIGINAL | 10 | 10 |

## By release stage

Eligible tools are the 914 APPROVED tools and the 10 original tools.

| Stage | Eligible tools meeting every applicable requirement | APPROVED | Original | Missing only the Questions fold |
|---|---|---|---|---|
| Wave 13 (28cc2f0f) | 40 of 924 | 30 | 10 | 619 |
| Wave 14 (Wave 13 with the Questions folds) | 677 of 924 | 667 | 10 | 0 |
| Full stack (3cd03ce0) | 849 of 924 | 839 | 10 | 0 |

HOLD and BLOCKED tools are not published and stay so until their domain review; for them the register checks that they are kept out of production and that nothing about them is broken, not that they are ready.

