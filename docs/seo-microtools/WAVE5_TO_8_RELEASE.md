# Waves 5 to 8 release record (Toolkit: 993 pages in all)

Owner approval (2026-12-20, about 20:41 UTC). The owner wrote it in the Toolkit session and in the migration session,
and the research session checked it in the migration session's transcript. It is a standing approval for Waves 5, 6, 7,
8 and every later Toolkit tool wave that passes the technical, SEO and visual checks and an independent validation:
"Acord aprobare permanentă pentru publicarea succesivă a Wave 5, 6, 7, 8 și a tuturor valurilor viitoare de instrumente
Toolkit care trec verificările tehnice, SEO, vizuale și validarea independentă." The same message removes the 70 %
indexing gate: indexing is still monitored, but it no longer blocks publication unless there is a systemic technical or
SEO problem. Problem tools must be fixed or excluded before a wave goes out. Permanent conditions:
- Cloudflare only.
- Zero extra cost.
- Independent validation before publication.
- A live check and a rollback option.
- No regressions, invented data or exposure of private research.
- No Atlas or Vercel change.

The new design and the illustration library are outside this approval.

## What was published

All four waves went out the same evening, in order, as `livdar-toolkit` assets versions at 100 %. The migration
session did the uploads (wrangler, one deployment per wave) after its own build matched the semantic digest of the
independent PASS.

| Wave | Release commit | Pages | Files | Bytes | Version (live from, UTC) | Rollback |
| --- | --- | --- | --- | --- | --- | --- |
| 5 | 0fdf9f47 | 660 (+94) | 1454 | 84,242,845 | 639e1039-ae37-4298-a86d-b5bb58fdfdbe (20:42:29) | 5f695836 (Wave 4) |
| 6 | c785899c | 771 (+111) | 1676 | 95,495,384 | 845cf735-6509-4f0c-b23b-39d8759ec215 (20:45:18) | 639e1039 |
| 7 | 9394e1a8 | 882 (+111) | 1898 | 106,528,943 | cb7919de-83fb-45a9-996c-ecbf6791892a (20:49:33) | 845cf735 |
| 8 | 71567650 | 993 (+111) | 2120 | 117,724,224 | 181477c7-bc54-4abd-8720-53bbc8138ae5 (about 20:59) | cb7919de |

Semantic digests (identical in the Toolkit, research and migration sessions):
- Wave 5: 34d8cfbe251ff4a89067a8f2eaf4f1c6953a09d0cc323db9ff1e654dc4f20b5a
- Wave 6: 95f47f2104f0444a7d4f69c986c770e3abae1623d8e21cfc3d2745ef595901c4
- Wave 7: f81c1fd89f121e93f0311ca6694715878062055bbb10631d7dda8ea78464a451
- Wave 8: 592c54606f1e5094f8857c2254635aafb856adc469b38c5b13cc2f6af8a9bafe

- Release branches `release/toolkit-wave5-2026-12-20` to `release/toolkit-wave8-2026-12-20`, each cut from the one
  before. Their records are the WAVEn_RELEASE_CANDIDATE.md files on those branches. Wave 5 is built on live Wave 4
  (f85e5a28). None of them contains the new design.
- Wave 8 was re-cut before publication as 71567650 (on 0f54798e and its docs commit). The quaternion calculator now shows
  q2, the vector, the axis and the angle only for the operations that use them. Before, its only number field, the
  angle, had no effect under the default operation. The matrix calculator, not yet in a wave, got the same treatment.
  The visual-sweep known list is now empty. The same commit is on integration as 04a6fb49.
- Wave 7 and Wave 8 carry the `costPerClick` input rename (owner-approved) for the ad revenue tools. The research-key
  scan of every export found 0 findings.
- No merge to `main`, no Vercel deployment, no new Worker, route, binding or plan; no extra cost.

## Checks

- Before, for each wave:
  - tests 3703 to 3704, 0 failures; every generator in sync; regression, dash check, i18n audit and strategic data
    gate clean;
  - `verify-toolkit-artifact.mjs --expect-localized`: 0 findings; largest script 342 KiB; no file over 5 MiB;
  - against the previous wave: every page kept, 0 head differences;
  - visual sweep of every page at 390 and 1280 px: 0 failing (Wave 8 re-cut: 1986 loads, 0 failing, 0 allowed).
  - Independent validation (research session): PASS for each exact commit, with the same digest from its own build.
- After (migration session and research session, each wave): sitemaps byte-identical and every page equal to the
  artifact; HOLD samples 404.
- After (Toolkit session):
  - Wave 7 live: 882 of 882 pages correct.
  - Wave 8 live: 993 of 993 pages correct:
    - each answers 200 from the Toolkit origin;
    - robots is `index, follow` and the canonical is self;
    - title, H1, hreflang, GTM and Clarity markers equal the artifact.
  - The 10 sitemaps are byte-identical, with 993 locations: en 682, de 59, es 43, fr 39, id 20, it 25, ja 26, ko 13,
    pl 46, pt 40.
  - All 319 English engine tool URLs that are not published answer 404, and the slashless URLs answer 308.
  - Browser at 390 and 1280 px over all 993 live pages (1986 loads): 0 failures. The check covered status, one h1, no
    overflow, no broken image, no NaN or undefined text, html lang, no preview banner, no JavaScript error and no
    failed request.
    - The quick input probe (first number field plus 7) leaves the page unchanged on 16 tools. On these the change
      stays inside the tool's limits or validation; the full visual sweep of the same artifact records each of them as
      updated or validation.
  - Strict consent on one new page of each wave (grundpreis-rechner, 3d-printing-cost-calculator,
    absolute-humidity-calculator, quaternion-calculator):
    - before a choice and after Reject: no cookie except `livdar_consent` (after Reject), and no third-party request
      except the zone-wide Cloudflare Web Analytics beacon (open owner item);
    - Accept all loads GTM, GA4, Clarity and the affiliate script.
- Search Console: the `atlas-search-console` workflow (run 50679942538; public repository, standard runner, $0)
  resubmitted the 10 Toolkit sitemaps once for Waves 5 to 8 together. Its response stays out of the public log.

## Rollback

Redeploy the previous version at 100 %: cb7919de returns to Wave 7, 845cf735 to Wave 6, 639e1039 to Wave 5 and
5f695836 to Wave 4. The pages added after that wave then answer 404. These are static files only: the rollback is
immediate and needs no rebuild.

## Next

Under the standing approval, the next wave is cut from the Wave 8 release branch with problem tools fixed or excluded,
validated independently, then uploaded by the migration session. Out of scope, and kept as HOLD or open owner items:
- medical tools;
- jurisdiction payroll and tax tools;
- odds-calculator;
- the reviewed regulated tools;
- the new design and the illustration library.
