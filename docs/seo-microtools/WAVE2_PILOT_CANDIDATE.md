# Wave 2 candidate: unit converter pilot (prepared, not approved)

Status: prepared on 2026-12-19, waiting for the owner's explicit approval. Nothing here is published.
The publication plan moves the converters after Wave 1 as a measured pilot: five converters first,
then the rest only if their Search Console click through holds up after about four weeks.

## Content

| English page | Localized pages (hand-written, already in the code) |
| --- | --- |
| /en/toolkit/celsius-to-fahrenheit/ | de, es, pl, pt, fr, it (6) |
| /en/toolkit/kg-to-lbs/ | de, es, pl, pt, fr, it (6) |
| /en/toolkit/km-to-miles/ | de, es, pt, fr, it (5) |
| /en/toolkit/cm-to-inches/ | de, es, pl, fr, it (5) |
| /en/toolkit/grams-to-ounces/ | de, es, pl, fr, it (5) |

5 tools, 27 localized pages, 32 pages in all. The live Toolkit would go from 336 to 368 pages.

The five follow the reassessment (four by the realistic model plus grams-to-ounces, aligned with the
validation session). Each has four FAQ questions in English and in every language with a page
(lib/tools-engine/faq.js and faq-l10n.js, commit 15611573, figures re-derived from the engine in
tests/tools-engine-faq-converters.test.mjs); the release branch takes that commit too. weeks-in-a-year
leaves the pilot (it is a date fact, not a unit conversion) and stays HOLD.

## How it would be released

- Release branch cut from the live Wave 1 commit 57284358 (not from the integration branch), so Wave 0
  and Wave 1 stay as they are and no Atlas change comes in.
- On approval: `node scripts/tools-engine/approve.mjs --slugs celsius-to-fahrenheit,kg-to-lbs,km-to-miles,cm-to-inches,grams-to-ounces --with-localizations --write`,
  the hub group "Unit converters" (curated on the integration branch in 35b375b0), the batch 5 tests that
  pin these converters to HOLD, then the generated docs.
- Dry run on 57284358 (2026-12-19): 5 of 5 pass the approval checks (quality gate, not regulated, not
  BLOCKED); none has an illustration, as for the engine tools already live.
- A probe with the approvals written showed exactly the expected follow-ups (hub group, batch 5 HOLD
  tests, generated docs) and a regression run with no undeclared change on the live URLs.
- Then the same path as Wave 1: production export, artifact verification, independent check, upload by
  the migration session, live checks, sitemap resubmission. No Vercel deployment, no new cost.

## Not in this candidate

- Translation memory pages (auto/tm.js) for live tools: they exist only on the integration branch and
  stay HOLD. They can follow as their own wave once the owner wants them reviewed.
- The other 28 converters of the plan: they wait for the pilot's measured click through.
