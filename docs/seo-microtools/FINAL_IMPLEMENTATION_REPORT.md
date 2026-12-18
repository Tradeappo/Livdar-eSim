# Final implementation report: Universal Tools Engine

Status on 2026-12-16. Confirmed results, estimates and goals are kept apart.

## Confirmed (built and tested)

1. **Before**: 10 published Toolkit tools (`/en/toolkit/`), 8 Atlas tools
   (`/en/tools/`), Atlas entity data (airports, cities, holidays, climate).
2. **Reused**: Atlas airports and GeoNames cities (place index), Atlas
   `distanceKm` and `utcOffsetMinutes`, Toolkit UI pieces, header, footer, dock,
   analytics, `buildMetadata`, schema builders. 14 research candidates are
   mapped to existing owners and get no new page.
3. **New**: validation core, 9 implemented engine groups, engine registry for
   all 14 groups, declarative tool registry, place index, data source registry,
   quality gate, URL manifest, preview routing, schema-driven tool page and
   form, preview index, tracker generator, geographic variant engine, the
   link from a tool's city to the LIVDAR app destination, 40 new tests.
4. **Fixed**: house style dash violations in the new code (caught by the gate);
   the engine was moved out of the shared route chunk so published pages do not
   download it.
5. **Engines working**: 9 implemented (GEO, DURATION, TIME, CALENDAR,
   COMPENSATION, HOUSING, MOBILITY_COST, BUDGET, COMPARE) plus 3 existing
   (CLIMATE, CHECKLIST, MATCH). 2 blocked (RULES, LIVE).
6. **Tools working**: 26 engine tools on the preview (22 pass the gate, 2
   regulated need a review, 2 health tools blocked), plus the 10 published.
7. **Geographic variants**: engine with 3 declared families; 56 variants from explicit seeds, 36 candidates and 20 blocked (Atlas owns the city to nearest airport intent). Validated for publication: 0. Routed: 0.
8. **URLs generated**: 26 tool URLs plus the lab index, on previews only.
9. **Passed the gate**: 22.
10. **Ready for indexing**: 0 (no approval yet).
11. **Markets**: global inputs (any currency of 20, any time zone, 3,244
    airports, 3,867 cities); no market-specific pages.
12. **Languages**: English.
13. **Sources**: OurAirports, GeoNames, IANA tz, NIST SP 811 (see
    `DATA_LICENSES.md`).
14/15. **Tests**: see `TEST_RESULTS.md`.

## Estimates

16. **Operating cost**: no new provider, API or paid service. Static pages and
    one static file of about 181 KB gzip (place index). Vercel cost change
    expected to be negligible; not measured.

## Goals (not done, need a decision)

17. Blocked: see `BLOCKED_ITEMS.md`.
18. Research gaps: the research pack's own register lists most deliverables as
    partial, 239 candidates unvalidated and no new index approvals. No new paid
    research was run.
19. Branch `feature/livdar-universal-tools-seo`.
20. Draft pull request: https://github.com/Tradeappo/Livdar-eSim/pull/136
21. Approval needed: which tools to publish, the regulated and health reviews,
    illustrations for new tools, hub placement.
22. Rollback: see `ROLLBACK_PLAN.md`.
