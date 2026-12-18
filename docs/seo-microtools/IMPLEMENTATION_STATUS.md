# Universal Tools Engine: implementation status

Branch: `feature/livdar-universal-tools-seo` (not merged, not in production).
Last update: 2026-12-16.

## Where things are

| Part | Status | Where |
|---|---|---|
| Validation core | Done, tested | `lib/tools-engine/core.js` |
| Engines GEO, DURATION, TIME, CALENDAR, COMPENSATION, HOUSING, MOBILITY_COST, BUDGET, COMPARE | Done, tested | `lib/tools-engine/engines/` |
| Engines CLIMATE, CHECKLIST, MATCH | Existing, reused | `lib/toolkit/calc/`, `lib/atlas/` |
| Engines RULES, LIVE | Blocked | see `BLOCKED_ITEMS.md` |
| Tool registry (26 page tools, 6 modes, 16 reused or held) | Done | `lib/tools-engine/tools.js` |
| Place index (3,244 airports, 3,867 cities) | Done, `--check` in tests | `scripts/tools-engine/build-places.mjs` |
| Data source registry | Done | `lib/tools-engine/sources.js` |
| Quality gate | Done, tested | `lib/tools-engine/quality-gate.js` |
| URL manifest | Done, tested | `lib/tools-engine/manifest.js`, `URL_MANIFEST.csv` |
| Routing (preview only) | Done, tested | `lib/tools-engine/routing.js` |
| Tool page and form | Done, built | `components/toolkit/engine/` |
| Preview index | Done | `/en/toolkit/lab/` (404 on production builds) |
| Tracker files | Generated from code | `scripts/tools-engine/build-docs.mjs` |

## Publication state

Every new tool is `HOLD` or `BLOCKED`. None is approved, so a production
build routes none of them and the published Toolkit (hub and 10 tools) is
unchanged. On preview builds they are reachable, `noindex,follow`, outside the
sitemap and the hub.

## How to continue

1. Read `REQUIREMENTS_TRACEABILITY.csv` for what is open.
2. To publish a tool: set `status: 'APPROVED'` in `lib/tools-engine/tools.js`
   after owner approval, run `npm test` (the gate must pass), regenerate the
   tracker with `node scripts/tools-engine/build-docs.mjs`, then add the tool to
   the hub and to `lib/toolkit/sitemap.js` in the same change.
3. Regulated tools (mileage, per diem) and health tools need `domainReview: true`
   recorded after a review before the gate passes.

## Status on 2026-12-16 (batches 2 to 4, branch feature/livdar-tools-batch-2)

- Engine tool pages: 102. APPROVED 22 (approved for production once the illustrations are in; not merged). HOLD 78 (preview only, noindex, not in the sitemap): 71 low risk and 7 regulated (mileage, per diem and the five rule checkers). BLOCKED 2 (medical planners, pending an independent domain review). Correction of 2026-12-17: an earlier version said HOLD 76, which left out mileage and per diem.
- Publication is stopped until the owner approves the central ranking; the order of publication will follow that ranking, not the order of development.
- Rule checkers with one cited official text each (EU261/UK261, Schengen passport validity, EU duty-free allowances, cash declaration, Montreal Convention baggage deadlines) are riskClass regulated: they pass every quality-gate check except risk.reviewed and stay HOLD until a domain review is recorded.
- Inventory coverage: all 358 candidates are accounted for in `INVENTORY_COVERAGE.csv` (generated): 102 pages, 153 modes inside a page, 39 existing tools, 2 Atlas collisions, 60 blocked (with what unblocks each), 2 rejected (with the reason).
- Geographic variant pages are not generated: each tool lets the reader pick any city, airport, country and parameter.
- Illustrations: `ILLUSTRATION_MANIFEST.md` and `.csv` give one brief per tool (102 new, 13 existing kept); one image per tool serves every geographic and language variant.
- Checks: npm test 863 tests (856 pass, 7 skipped, 0 fail), dashcheck 0, quality gate passed, SEO regression without undeclared change, production and preview builds pass, 51 new pages checked in a browser at 390 px (200, result shown, noindex, no overflow, no JS error), Vercel preview dpl_8knQpRZikbPzkzzyHbY5JXNCALxp READY.

## Status on 2026-12-17 (technical tasks, branch feature/livdar-tools-batch-2)

- Engine tool pages: 104. APPROVED 22 (waiting for illustrations and the central ranking; not merged). HOLD 80: 73 low risk (two new: driving side by country, travel adapter checker) and 7 regulated. BLOCKED 2 (medical).
- Unblocked from the triage: T0064 (driving side) and T0328 (plug types and voltage), from a Wikidata CC0 snapshot (`lib/tools-engine/data/countries.js`, 249 countries; `DATA_REVIEW` lists 13 countries whose voltage or plug values need a check against the national standard). Inventory coverage: 104 pages, 58 blocked (each with what unblocks it), 2 rejected; every one of the 358 candidates is accounted for.
- Still blocked, and why: live prices, schedules and availability (needs a provider, a cost decision); per-country legal rules (visa, tax, entry, health; no maintained official source per country); medical tools (independent domain review); school holidays, festivals, seasons, terminal layouts, tolls, stations, embassies, advisories (no open, maintained dataset); aurora (NOAA live service, owner decision). T0269 (grade conversion) stays with the per-country rules: each country's formula needs an official source.
- Localization: 26 pages in 7 languages (`LOCALIZATION.md`), preview only, noindex; production output unchanged.
- CTAs: every engine tool has a primary and a secondary LIVDAR section; 7 primary CTAs were corrected to the section a reader needs next. The quality gate checks both.
- Regulated tools: values checked against the official texts (`REGULATED_SOURCES_VERIFICATION.md`); EU261 2027 amendment modelled; wording corrections in duty free and cash. Domain review still required.
- Sitemaps, canonical, hreflang and linking: `SEO_ARCHITECTURE.md`.
- Illustrations: `ILLUSTRATION_MANIFEST.md` and `.csv` regenerated (104 engine tools plus the existing ones).
- Nothing was merged or published.

## Status on 2026-12-17, second pass (branch feature/livdar-tools-batch-2)

- Fuel cost calculator localized in German (`/de/toolkit/spritkostenrechner/`) and Polish (`/pl/toolkit/kalkulator-paliwa/`), preview only, noindex, no sitemap or hreflang change on production (`LOCALIZATION.md`). Localized pages: 28 (26 engine, 2 toolkit).
- Travel adapter checker: Poland corrected to 230 V from IEC 60038; 12 countries still to check, the IEC site blocks automated access (`COUNTRY_DATA_REVIEW.md`). The tool stays HOLD.
- Nothing was merged or published.

## Status on 2026-12-17, third pass

- Fuel cost calculator also in Portuguese for Brazil (`/pt/toolkit/calculadora-de-combustivel/`, km/l, BRL, example price marked as such), Hungarian (`/hu/toolkit/uzemanyag-kalkulator/`) and Romanian (`/ro/toolkit/calculator-combustibil/`). Localized pages: 31 (26 engine, 5 toolkit); hubs: 9 (hu and ro added). Preview only, noindex; production build has none of them.
- Shared files touched, each by one line or guard: `app/[lang]/layout.jsx` (document `lang` for a toolkit only language), `lib/toolkit/sitemap.js` and `app/[lang]/toolkit/[slug]/page.jsx` (hreflang code for a language that is not a site locale), `FuelTool.jsx` (km/l unit when the language pack offers it; English unchanged).
- Travel adapter: archived IEC pages could not be read (web.archive.org resets connections from this environment); Brazil and South Africa partly confirmed from official documents, no value changed; 12 countries still flagged (`COUNTRY_DATA_REVIEW.md`).
- Illustration manifest lists the 31 localized pages and the image each reuses (no image per language).
- Nothing was merged or published.

## Status on 2026-12-17, fourth pass (scaling architecture)

- Interface chrome translated (menu, search, footer, dock, quick links) in de,
  es, pl, pt, ja, id, ko, hu, ro; English unchanged.
- Language, currency, unit and market registry (`i18n/locales.js`, `units.js`).
- One page per tool for every city and country: `?country=`, `?city=` and
  input-name prefill (`prefill.js`), LIVDAR city and country links
  (`geo-links.js`), country picker named in the page language. No geographic
  pages added.
- Client bundle no longer includes the registry (definition passed as a prop);
  Map lookups; `catalog.js`; `npm run tool:new` scaffolding; `npm run
  tools:reuse` writes REUSE_MAP.md. See SCALING_ARCHITECTURE.md.
- No tool published, no route added on production, plug data of 12 countries
  still marked unverified.

## Status on 2026-12-17, fourth pass (branch claude/compassionate-einstein-6bmpjj)

- Branch built from `finops/toolkit-static-export` (batch 2 to 4 plus the static export) merged with `main`, no conflicts.
- Batch 5, 7 unit converters on a new UNITS engine (`lib/tools-engine/engines/units.js`, exact NIST SP 811 factors): celsius-to-fahrenheit, km-to-miles, cm-to-inches, kg-to-lbs, liters-to-gallons, kph-to-mph, psi-to-bar. All HOLD, preview only and noindex; the production build routes none of them and no sitemap lists them. They were chosen from measured demand (research kept in the private research repo). Rejected on accuracy or risk grounds: shoe and clothing size converters (no cross-brand standard), jet lag (health advice). Blocked: currency converter (needs a LIVE provider).
- Tool-first audit (`scripts/toolkit/ui-audit.mjs`, Playwright, 152 pages at 390 and 1366 px): 304 of 304 checks pass. It found stat values breaking inside a number on 5 page and viewport pairs (mortgage, FIRE, airport lookup). Fixed in `app/toolkit.css` by sizing values to their tile and wrapping only at spaces. Screenshots are in `reports/toolkit-ui-audit/`.
- `FINOPS_COST_MODEL.md`: measured page weight and a cost model for 10k to 10M visits.
- Owner decisions open: publication of batch 5; a page of its own for the fuel economy converter (T0037 is a MODE today); illustrations.
- Nothing was merged or published.

## Status on 2026-12-17, fifth pass (branch feature/livdar-tools-batch-2)

Implemented and tested (preview only, nothing published, nothing merged):

- Merged the other session's batch 5 (7 unit converters D0001..D0007, HOLD) and
  its tool-first UI audit. The converters pass every shared layer without a
  special case: catalog, search, quality gate, defaults, URL prefill,
  localized errors and formats (`tests/tools-engine-batch5-arch.test.mjs`). The
  two unit modules agree on every shared factor
  (`tests/tools-engine-units-parity.test.mjs`).
- Localization of inputs, results, errors and explanations: 0 English strings
  left on the 31 localized pages (`npm run i18n:audit`). See LOCALIZATION.md.
- UX: 302 of 302 page loads pass (UX_AUDIT.md); tap target of text buttons
  raised to 43 px without moving the layout.
- Scale: measured at 500, 1,000, 5,000 and 10,000 tools; static export for the
  Cloudflare migration fixed and checked (SCALING_ARCHITECTURE.md).

Counts: the Toolkit catalog has 121 entries (111 engine pages: 22 APPROVED, 87
HOLD, 2 BLOCKED; plus the 10 live Toolkit tools). The private register counts
188 distinct microtools, because it also holds tools that are live elsewhere on
livdar.com, blocked before any build, rejected or covered by Atlas or the app.
The reconciliation (29 of 29) is in the private seo-data repository.

Architecture only, not tool implementation: the scale benchmark uses
synthetic clones; no tool beyond the 111 engine pages exists, and the 58
blocked tools are not built.

## Status on 2026-12-17, sixth pass

- 17 localized pages for first-wave tools with measured demand outside English
  (date, baggage size, inflation, sunrise and sunset, mortgage); see
  LOCALIZATION.md. 48 localized pages in all, preview only.
- Mortgage calculator: decreasing payments (equal capital) added; equal
  payments give the same figures as before; every version shows the initial
  repayment rate.
- Tests: 936, 929 pass, 0 fail, 7 skipped; i18n audit 0; regression unchanged.

## Status on 2026-12-17, seventh pass

- Market defaults for localized pages (LOCALIZATION.md, "Market defaults"):
  home city and airport per language, German grades, km/L and the 44 hour
  week for Brazil, the Polish salary example. English place defaults aligned
  with the place index (JFK name).
- Quality gate over all 111 engine pages (`scripts/tools-engine/gate-report.mjs`):
  every page passes every check except the recorded domain review, which only
  the 7 regulated and 2 medical tools need; the 2 medical tools also have no
  examples and stay BLOCKED.
- Data sources: the 14 registered source URLs answer (EUR-Lex returns 202, its
  automated-client check; the texts were verified earlier in
  REGULATED_SOURCES_VERIFICATION.md and are not fetched again). Fuel bulletin
  snapshot 2026-12-07, travel advice 2026-12-15.
- Leave accrual localized in Polish and Portuguese (50 localized pages in
  all, preview only).
- No deployment was created for this pass.

## Status on 2026-12-17, eighth pass (readiness of the 109 candidates)

- PUBLICATION_READINESS.md and .csv (generated, checked in tests): 109 of 109
  candidates are ready in code; what remains for each is a person's step
  (status approval, domain review for 7 regulated tools, an approved
  illustration, the final preview check).
- Internal linking: related tools are symmetric and filled from the family
  (`lib/tools-engine/related.js`); 27 candidates had no inbound link from
  another tool, now none. `tests/tools-engine-linking.test.mjs`.
- GEO and AEO: engine pages add a WebPage node with dateModified (the method
  review date) to their JSON-LD, next to WebApplication and BreadcrumbList.
- Accessibility: tool errors are announced (role alert), other notices are a
  polite status.
- No deployment was created for this pass.
- Central quality registry (QUALITY_REGISTRY.md and .csv, generated by
  `scripts/tools-engine/quality-registry.mjs`, checked in tests): per tool,
  quality gate, edge inputs (minimum, maximum, zero, out of range, empty,
  text, very large: no exception, no NaN, every bad value refused with a
  known code), error messages in every language of the tool, duplicates
  (title, description, H1, near-copy answers), content depth, links and CTA.
  109 of 109 pass. 22 short answers were extended with a worked example,
  each figure checked by hand. Domain review and owner visual review are
  separate columns and are not assumed.

## Status on 2026-12-17, ninth pass (questions for AEO)

- Engine pages can carry a visible Questions fold, rendered with FAQPage
  structured data only when the questions are on the page
  (`lib/tools-engine/faq.js`, `faq-l10n.js`). Each answer restates the tool's
  own method, limits, sources or worked example; no new figure.
- Written for the five tools the owner named first: Nearest Airport, Baggage
  Size, Taxi Fare, Travel Adapter Checker and When to Leave for the Airport.
  Localized for every localized page of those tools: Nearest Airport in de, es,
  pl, pt, ja and id; Baggage Size in de, es, pl and pt.
- Gate check `content.faq` and a `faq` column in QUALITY_REGISTRY; tests in
  `tests/tools-engine-faq.test.mjs`.
- Then added for four approved tools: Flight Distance (JFK to LHR, 5,540 km
  great circle, recomputed with the tool's own formula), Flight Arrival Time,
  Days Between Dates and Business Days.
- Not done: questions for the other candidates. They need the same care (no
  claim beyond the page), so they are added tool by tool, not generated.

