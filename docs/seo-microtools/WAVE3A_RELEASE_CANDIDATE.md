# Wave 3a release candidate (prepared 2026-12-20, not published)

Status: release candidate prepared on the owner's instruction of 2026-12-20. Nothing is published. Publication on
Cloudflare (Worker `livdar-toolkit`, static assets) needs the owner's explicit approval of this commit.

## Content

- 59 engine tools and their 27 hand-written localized pages: 86 new pages (list: WAVE3_CANDIDATE.md).
- The live Toolkit goes from 368 pages (Wave 2 pilot) to 454.
- Release branch `release/toolkit-wave3a-2026-12-20`, cut from the live Wave 2 commit a48d2b8a. The Toolkit code
  (lib/tools-engine, components/toolkit, the Toolkit data snapshots and scripts, the tools-engine tests and the generated
  docs) is carried over from the integration branch at d5932ee7; Atlas files and everything outside the Toolkit stay as
  on the live release.
- On top: the approvals of the 59 tools with `approve.mjs --with-localizations` (dated 2026-12-20), the hub groups of the
  58 tools that had none, two tests that pinned these tools to HOLD, regenerated docs.
- The browser now loads a family's engines only on that family's pages (largest script 347 KB; budget 500 KB).

## Checks run on this commit

- 3682 tests, 0 failures; regression (no undeclared change), dash check, i18n audit and strategic data gate clean;
  every generator in sync (`--check`).
- Production export: 454 pages (169 English, 285 localized), 1042 files, 64.8 MiB (limits agreed for Workers static
  assets: under 10,000 files, no file over 5 MiB, under 100 MiB); `verify-toolkit-artifact.mjs --expect-localized`:
  0 findings; no file loads a Vercel-only path.
- Against the live Wave 2 artifact (a48d2b8a): 368 of 368 pages kept, 0 removed, 86 added. On the kept pages title,
  description, H1, canonical, robots, html lang and hreflang are identical on every page. Visible changes: the 10
  language hubs list the new tools (the English hub JSON-LD item count follows), and on 186 tool pages only the
  related tools section changes (new related tools). Nothing above the related section changes on any kept page.
- Sitemaps: en 169, de 54, es 38, pl 43, pt 37, ja 24, id 18, ko 11, fr 36, it 24 (454 locations).
- Browser, the 86 new pages at 390 and 1280 px (172 checks): status 200, one h1, no horizontal overflow, no JavaScript
  error, the result renders, and the result reacts to input on every page with a numeric input (one page,
  parking cost, keeps the same figure by design when the daily cap applies); no cookie and no localStorage before consent.
- Strict consent on three new pages (en, de, pt): before a choice no cookie, no storage and no external request;
  Reject sets only `livdar_consent`; Accept all loads the tags.

## Still to do before upload

- Independent validation (as for Wave 1 and the Wave 2 pilot).
- The owner's explicit approval of this commit for production.
- Upload: one deployment of the static assets by the session the owner names; no Vercel deployment, no Atlas, DNS or
  front Worker change, no new cost.

## Rollback

Redeploy the Wave 2 assets version at 100 percent: `livdar-toolkit` 338086ba-3a8e-44e3-9969-607fa8ee955a. Static files
only, immediate. The 86 pages then answer 404 again and the sitemaps return to their Wave 2 content.
