# Test results (2026-12-17, validation of feature/livdar-tools-batch-2 at 2917415)

Independent run on 2917415 (merge of 3774409: mortgage schedule and 17 localized pages). Preview reused: READY deployment `livdar-esim-6isqgfujm-tradeappos-projects.vercel.app` (preview target, protected), created by the branch push; no deployment was created for this check.

| Check | Result |
|---|---|
| `npm test` after local `next build`, Worker bundle and Atlas export | 936 tests: 935 pass, 0 fail, 1 skipped (`atlas-r2-release-spec`, no release.json) |
| `npm run qa`, `regression`, `dashcheck`, `i18n:audit` | passed, no undeclared change, 0 dash variants, 0 untranslated strings |
| `node scripts/finops/export-toolkit.mjs` | exit 0, 33 pages |
| MASTER register (188 rows, D0001..D0007 present) against the code | 0 mismatches; every code page is in the register |
| `reconcile_check.py` against 2917415 | 29 of 29 |
| `scripts/toolkit/ui-audit.mjs` on the preview, 169 pages at 390 and 1366 px | 338 of 338 pass |
| `scripts/toolkit/functional-check.mjs` on the preview | 17 of 17 |
| The 17 new localized pages on the preview | 17 of 17: 200, document language, noindex, result shown, no English text in the tool, decimal comma, mortgage currency (de and es EUR, pl zl, pt R$), no JS error |
| Mortgage schedule | annuity default unchanged (1,266.81 EUR); decreasing: first 1,600.00, last 802.67, interest 120,400.00 (checked by hand: 240,000 / 300 + 4 % / 12 of the balance) |

Run order matters in a fresh checkout: `next build` needs the Atlas shards that `npm test` (pretest) or `npm run build` create; a bare `next build` before them fails on a missing shard. Vercel runs `npm run build`, which creates them.

# Test results (2026-12-17, validation of feature/livdar-tools-batch-2 at fa3abfb)

Independent run in a separate checkout of fa3abfb. The Vercel preview reused is the READY deployment of that commit (`livdar-esim-lbvey4m9g-tradeappos-projects.vercel.app`, preview target, protected); no deployment was created.

| Check | Result |
|---|---|
| `npm test`, no build in the checkout | 931 tests: 918 pass, 0 fail, 13 skipped |
| `npm test` after `next build`, `node cloudflare/build.mjs` and `node scripts/atlas/export-cloudflare.mjs` (all local) | 931 tests: 930 pass, 0 fail, 1 skipped (`atlas-r2-release-spec`: no `data/atlas/r2-maintenance/release.json` in the repository) |
| `npm run qa`, `regression`, `dashcheck` | quality gate passed, no undeclared change, 0 dash variants (4496 files) |
| `node scripts/finops/export-toolkit.mjs` (local static export for Cloudflare) | exit 0; 33 pages (hub and 32 approved tools), every page noindex, `_headers` generated, no HOLD page (batch 5 absent) |
| Atlas Worker bundle and R2 export | exit 0; export reports 0 failures |
| MASTER register (188 rows, private research repo) against the code | every BUILT row exists in code with the same status, production routes exactly the APPROVED tools, all 121 code pages are in the register, no duplicate slug |
| `reconcile_check.py` against fa3abfb | 29 of 29 |
| `scripts/toolkit/ui-audit.mjs` on the preview, 152 pages at 390 and 1366 px | 304 of 304 pass; first input top median 281 px (mobile), 286 px (desktop); tool first, explanations below |
| `scripts/toolkit/functional-check.mjs` on the preview | 17 of 17: kg/lb both ways, psi to bar, absolute zero error, minimum error in en, de and pl, `?country=JP` (left side), `?country=ZZ` ignored, `?city=lisbon` (LIS 6.6 km), canonical without query, JPY switch, de 62,82 EUR, pt R$ 250,00, ro 54,34 EUR and noindex, ja and ko `lang` |

Note: on the unit converters the field minimum (0) answers before the engine, so a negative value shows the generic localized "too small" message rather than `negative_value`. Both reject the value; no change made.

# Test results (2026-12-17, fourth pass: scaling architecture)

- `npm test`: 890 tests, 883 pass, 0 fail, 7 skipped (13 new in
  `tests/tools-engine-scale.test.mjs`).
- `npm run dashcheck`: 0 dash variants. `npm run qa`: passed. `npm run
  regression`: no undeclared change.
- `VERCEL_ENV=production next build`: OK, no localized tool page and no new
  route; English chrome text checked in the built HTML.
- Preview build and Playwright at 390 px: /de/toolkit/flugentfernung-rechner/,
  /hu/toolkit/, /ro/toolkit/ answer 200 with translated menu and footer, no
  overflow, no console error; `?country=JP` on driving-side-by-country selects
  Japan and shows Left; `?city=lisbon` on flight-distance-calculator fills
  Lisbon; both keep the bare canonical.

# Test results (2026-12-17, fourth pass: batch 5 units, UI audit, branch claude/compassionate-einstein-6bmpjj)

| Check | Result |
|---|---|
| `npm test` (with a local build present) | 906 tests: 899 pass, 0 fail, 7 skipped |
| `tests/tools-engine-units.test.mjs` | 7 pass: fixed points (0 C = 32 F, minus 40 equal), exact factors, feet and inches, stone and pounds, nearby table, batch 5 HOLD, passes the gate, not routed in production |
| `tests/v41-footer-toolkit-link.test.mjs` | Failed once on the merged branch: the hu and ro hubs (routed by the localized fuel tool) were missing from the allowed set. The set now follows the router; the noindex assertion is unchanged and passes |
| `npm run qa`, `regression`, `dashcheck` | quality gate passed (115 paths), no undeclared change, 0 dash variants |
| `next build` (preview) | Success |
| `next build` with `VERCEL_ENV=production` | Success; no batch 5 page built, no batch 5 URL in any sitemap |
| UI audit, 152 pages x 2 viewports | 304 of 304 pass after the CSS fix (5 value-break failures before it); first input top median 281 px on mobile, 286 px on desktop |
| Page weight, production build | 19 to 25 requests, 239 to 338 KB on a first view (`FINOPS_COST_MODEL.md`) |

# Test results (2026-12-17, third pass: fuel pt, hu, ro)

| Check | Result |
|---|---|
| `npm test` | 877 tests: 870 pass, 0 fail, 7 skipped (pre-existing) |
| `tests/tools-engine-i18n.test.mjs` | 11 pass; fuel test covers de, pl, pt, hu, ro (strings, lengths, examples recomputed for pt in km/l and ro, hub strings, noindex, production routes nothing, preview alternates) |
| `npm run qa`, `regression`, `dashcheck` | passed, no undeclared change, 0 dash variants |
| `next build` (preview) | Success; 31 localized pages, 9 hubs |
| `next build` with `VERCEL_ENV=production` | Success; no localized fuel page, no hu or ro hub |
| Local preview, 390 px, the 5 new URLs only | 200, `lang` pt, hu, ro, noindex, no overflow, no console error; pt R$ 250,00 with km/l and own price, hu 50,93 EUR Magyarország, ro 54,34 EUR România; `/ro/` home unchanged (200) |

# Test results (2026-12-17, second pass: fuel de and pl, Poland voltage)

| Check | Result |
|---|---|
| `npm test` (whole repository) | 877 tests: 870 pass, 0 fail, 7 skipped (skips pre-existing) |
| `tests/tools-engine-i18n.test.mjs` | 11 pass, including fuel de and pl: complete strings, lengths, examples, noindex, production routes nothing, preview alternates en, de, pl |
| `npm run qa`, `npm run regression`, `npm run dashcheck` | passed, no undeclared change, 0 dash variants |
| `next build` (preview) | Success; 104 English engine pages, 28 localized pages, 7 hubs |
| `next build` with `VERCEL_ENV=production` | Success; no localized page (no spritkostenrechner, no kalkulator-paliwa) |
| Browser, local preview build, 390 px | 139 pages (104 English, 28 localized, 7 hubs): 200, result shown, noindex, no overflow, no console error; de shows 62,82 € and Deutschland, pl shows 43,16 € and Polska; errors in the page language |

# Test results (2026-12-17, first pass, branch feature/livdar-tools-batch-2)

| Check | Result |
|---|---|
| `npm test` (whole repository) | 875 tests: 868 pass, 0 fail, 7 skipped (skips pre-existing) |
| `tests/tools-engine-i18n.test.mjs` | 10 pass: localized pages, translations, formats, routing, sitemaps and alternates, edge path list |
| `tests/tools-engine-batch3-4.test.mjs` | 16 pass, including EU261 from 23.10.2027 and the country facts tools |
| `npm run qa` | Quality gate passed |
| `npm run regression` | No undeclared change (title, description, H1, canonical, hreflang, robots, structured data) |
| `npm run dashcheck` | 0 dash variants |
| `next build` (preview) | Success; 104 English engine pages, 26 localized pages, 7 localized hubs |
| `next build` with `VERCEL_ENV=production` | Success; no localized page or hub, no new sitemap (only `en-toolkit`), new tools not routed |
| Browser, local preview build, 390 px | 137 pages (104 English, 26 localized, 7 hubs): 200, result shown, noindex, `lang` set, no horizontal overflow, no console error |

Shared file touched: `lib/routing.js` (one rule: a routed localized toolkit
page passes the market redirect; on production nothing passes until a
localization is approved). The guard tests were updated to allow exactly this
rule and a noindex localized hub on previews.

# Test results (2026-12-16, branch feature/livdar-universal-tools-seo)

## Automated

| Check | Result |
|---|---|
| `npm test` (whole repository) | 833 tests: 826 pass, 0 fail, 7 skipped (skips pre-existing) |
| `tests/tools-engine.test.mjs` | 24 pass: 37 geo reference fixtures within 0.1 km, poles, antimeridian, DST gap and overlap (Berlin), New York and Tokyo across seasons, Kolkata +05:30, Kiritimati day shift, date and business day edge cases, pay, housing, mobility, budget and compare values, validation, registry contract |
| `tests/tools-engine-gate.test.mjs` | 16 pass: geographic variants (symmetric folding, blocked seeds, directional pairs, Atlas-owned family, manifest), LIVDAR destination matching, registry consistency, gate per tool, broken tool detection, approval plus gate, manifest (no URL indexable or in sitemap), routing (production routes none), sitemap unchanged at 11 URLs, formatting, messages for every error code, worked examples, tracker files and place index up to date |
| `npm run qa` | Quality gate passed |
| `npm run regression` | No undeclared change in titles, descriptions, H1, canonical, hreflang, robots, structured data |
| `npm run dashcheck` | 0 forbidden dashes |
| `next build` (preview mode) | Success; 26 engine pages and `/en/toolkit/lab/` generated; route chunk for the 10 published tools 1.69 kB (engine and the LIVDAR button in their own chunks) |
| `next build` with `VERCEL_ENV=production` | Success; only the 10 published tools under `/en/toolkit/`; `/en/toolkit/lab/` prerendered as 404 |

## Vercel preview (sample: all 26 engine pages, iPhone 13)

Deployment dpl_F5fBu7M4TbSR6NwjrwNmCBWUVyJQ (livdar-site-rhoj0slmj-3-business.vercel.app):

- 26 of 26 engine pages answer 200, show the preview banner, robots noindex, a computed result on load, no horizontal overflow, the app dock present.
- Place search "Toky" lists Tokyo and Haneda; picking Tokyo gives 10,865 km from JFK.
- GPA list: "Add a row" adds a fourth course.
- Tip calculator: "abc" as the bill shows "Enter a number." and pushes `tool_error` with `error_code` and `tool_field` only.
- dataLayer events carry no input values: `tool_view`, `tool_start`, `tool_error`.
- `/en/toolkit/lab/` lists 26 tools with their gate status.
- 0 JavaScript errors.

Not tested individually: every input combination of every tool; the tests
cover the engines, the preview check covers each page on its defaults plus the
interactions above.

## Production check of the app link (read only, 2026-12-16)

With `livdar:pulse-destination` set to `Tokyo` on livdar.com, `https://livdar.com/#stay`
opens Stay on Tokyo (60 mentions of Tokyo, 0 of Miami, a real Tokyo stay listed).
This is the app's own shared destination mechanism; the Toolkit only sets the key
when the reader clicks the button on livdar.com.

## 2026-12-17, fifth pass (after the merge of batch 5)

- `npm test`: 931 tests, 924 pass, 0 fail, 7 skipped (run on a production build, `VERCEL_ENV=production npx next build`).
- `npm run qa`: quality gate passed. `npm run regression`: no undeclared change of title, description, H1, canonical, hreflang, robots or structured data. `npm run dashcheck`: 0 dash variants. `npm run i18n:audit`: 0 untranslated strings.
- Browser, local preview build: 151 URLs x 2 viewports, 302 of 302 answered 200, no overflow, no console error, every input labelled and at least 16 px (UX_AUDIT.md).
- Static export (`scripts/finops/export-toolkit.mjs`, local only): 33 pages, 117 files, 4.7 MB, no JavaScript error, no missing asset, URL prefill works without a server.
- Private register (seo-data): `reconcile_check.py` 29 of 29 against this branch.
