# Wave 4 release candidate (prepared 2026-12-20, not published)

Status: release candidate. The owner confirmed the order Wave 4 then Wave 5 on 2026-12-20; production approval covers
Wave 3a only. Nothing here is published. Publication needs, in this order: Wave 3a live and checked, the indexing
condition agreed earlier (at least 70 % of the published Toolkit URLs indexed in Search Console), independent
validation of this commit and the owner's explicit approval of this commit for production.

## Content

- 90 engine tools and their 22 hand-written localized pages: 112 new pages (list: WAVE4_CANDIDATE.md).
- The live Toolkit would go from 454 pages (Wave 3a) to 566.
- Release branch `release/toolkit-wave4-2026-12-20`, cut from the Wave 3a release commit 89ed9af9. The Toolkit code
  (lib/tools-engine, components/toolkit, lib/toolkit, app/toolkit.css, the Toolkit data snapshots and scripts, the
  tools-engine tests and the generated docs) is carried over from the integration branch at ad27040e (re-cut after the 1,000-tool audit fixes); Atlas files and
  everything outside the Toolkit stay as on the live release.
- On top: approvals of the 90 tools with `approve.mjs --with-localizations` (dated 2026-12-20), hub places for the 90
  tools (four new subgroups in Everyday calculators: Maths & geometry, Statistics, Science & tech, Sport & hobbies),
  regenerated docs.
- Carried from integration and new to production with this wave: the domain review records (no reviewed tool is in this
  wave), result tiles that keep long values on screen, the scientific calculator keypad code (the tool stays HOLD), the
  "Not meaningful" text for an empty headline, and the central localization pipeline (its generated pages stay HOLD and
  are not exported), the 1,000-tool audit fixes (simulation notice on emergency-fund and net-worth, a message for
  invalid sizes, 10 Wave 4 descriptions shortened to 165 characters, deeper Wave 5 planners that stay HOLD) and the
  bundle budget rule of 2026-12-20 (total size a warning above 500 MiB; file count, file size and script budget stay
  hard checks).

## Checks run on this commit

- 3703 tests, 0 failures; regression (no undeclared change), dash check, i18n audit and strategic data gate clean;
  every generator in sync (`--check`).
- Production export: 566 pages (259 English, 307 localized), 1266 files, 71.2 MiB, largest script 342 KiB (limits agreed for Workers static
  assets: under 10,000 files, no file over 5 MiB; total size a warning above 500 MiB); `verify-toolkit-artifact.mjs --expect-localized`:
  0 findings.
- Against the Wave 3a artifact (89ed9af9): 454 of 454 pages kept, 0 removed, 112 added. On the kept pages title,
  description, H1, canonical, robots, html lang and hreflang are identical on every page. Visible changes: the 10
  language hubs list the new tools (the English hub JSON-LD item count follows), and on 148 tool pages only the related
  tools section changes.
- Sitemaps: en 259, de 57, es 43, pl 46, pt 40, ja 26, id 20, ko 13, fr 37, it 25 (566 locations).
- Against the first Wave 4 candidate (b7a5f3ec): same 566 pages and sitemaps; only the 10 shortened descriptions (and
  their JSON-LD) and the simulation notice on emergency-fund and net-worth change.
- Visual sweep (`scripts/tools-engine/visual-sweep.mjs --dir artifacts/toolkit-static/production`), all 566 pages at
  390 and 1280 px: 1132 page loads, 0 failing (http, JavaScript errors, failed requests, overflow, one h1, form,
  result, bad values, reaction to input, images, clipping, untranslated labels).
- Strict consent on four new pages (en coin flipper, de Mondphasen, ja wareki, es CETES): before a choice no cookie, no
  storage and no third-party request; Reject sets only `livdar_consent`; Accept all loads the tags.

## Still to do before upload

- Wave 3a live and checked; the indexing condition met.
- Independent validation; the owner's explicit approval of this commit for production.
- Upload: one deployment of the static assets by the session the owner names; no Vercel deployment, no Atlas, DNS or
  front Worker change, no new cost.

## Rollback

Redeploy the Wave 3a assets version (its version id is recorded once Wave 3a is live).
