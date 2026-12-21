# Wave 9 release candidate (prepared 2026-12-21)

Status: release candidate for the 105 unit converters. It falls under the owner's standing approval of 2026-12-20 for
Toolkit waves that pass the technical, SEO and visual checks and an independent validation. On 2026-12-21 the owner
also wrote: "Nu mai aștepta verdictul SEO al pilotului Wave 2. Pregătește cele 105 convertoare pentru Wave 9, verificând
cererea existentă, funcționalitatea, diferențierea, riscul de canibalizare și localizarea. Publică autonom toate
convertoarele eligibile, conform aprobării permanente deja acordate."

Publication needs this exact commit to receive an independent PASS. The migration session then uploads it. The new
design is not in this candidate.

## Content

- The 105 unit converters held back for the converter pilot verdict:
  - 102 pair converters (for example cm-to-feet, cups-to-ml, psi-to-bar, hp-to-kw);
  - the length, volume and universal unit converter hubs;
  - the technical converters: frequency, rpm, current, charge, voltage, light and data transfer rate.
- Pages: 105 English pages and 47 hand-written localized pages (de 14, fr 13, it 7, es 6, pl 5, pt 1, ja 1). No
  generated localized page is included. The Toolkit would go from 993 pages (Wave 8, live) to 1145.
- Release branch `release/toolkit-wave9-2026-12-21`, cut from the live Wave 8 commit 71567650. On top of it:
  - the approvals and hub places of the 105 tools, all in the existing "Unit converters" subgroup;
  - the regenerated docs;
  - five status tests that now allow these approvals.

## Eligibility review

- **Demand.** Every converter's own intent has recorded demand in the private research data, except
  light-units-converter, whose intent appears in a free source. No paid call was made, and no figure is published
  here.
- **Function.** An independent check compares every unit value the 105 converters return against SI and NIST SP 811
  exact factors: 3 values for each input unit, 15,180 values in all. Every value agrees within 1e-7. The only
  differences are by design: gallons-to-pounds rounds to 6 significant digits, and mmHg is taken as 1/760 atm, which
  the page states.
- **Differentiation and cannibalization.**
  - No converter shares a unit pair with a live page.
  - Two reverse pairs, cm-to-feet / feet-to-cm and grams-to-pounds / pounds-to-grams, each have their own direction,
    their own examples, and links to each other.
  - The hubs cover the generic intent.
- **Localization.** Only hand-written localized pages are included, and the i18n audit finds 0 untranslated strings.

## Checks run on this commit

- Tests and gates:
  - 3704 tests, 0 failures;
  - every generator in sync (`--check`);
  - regression: no undeclared change;
  - dash check, i18n audit and strategic data gate clean.
- Production export:
  - 1145 pages (787 English, 358 localized), 2424 files, 127.5 MiB;
  - `verify-toolkit-artifact.mjs --expect-localized`: 0 findings;
  - under 10,000 files and no file over 5 MiB.
- Against the live Wave 8 artifact (71567650):
  - 993 of 993 pages kept, 0 removed, 152 added;
  - 0 head differences on the kept pages;
  - visible changes only on the hubs (the converter lists) and in the related tools section of 131 pages.
- Visual sweep, all 1145 pages at 390 and 1280 px: 2290 page loads, 0 failing, 0 allowed.
- Sitemaps: en 787, de 73, es 49, fr 52, id 20, it 32, ja 27, ko 13, pl 51, pt 41 (1145 locations).
- Semantic digest (the migration session's script): pages 1146 (with 404.html), other 26,
  059e8dfa5aa0969d0290aea1f341a3a1b7d4676043df6a7e98af8915f9d61cd9.

## Rollback

Redeploy the Wave 8 assets version 181477c7.
