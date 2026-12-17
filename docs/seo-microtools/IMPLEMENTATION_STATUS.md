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
