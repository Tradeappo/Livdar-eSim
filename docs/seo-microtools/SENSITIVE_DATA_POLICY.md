# Commercial SEO research stays out of this repository

This repository is public. Search volumes, keyword difficulty, CPC, traffic
estimates and projections, competitor traffic and intelligence, and the
prioritization built on them live only in the private `seo-data` repository.
Documents here say `measured, see seo-data` instead of a figure.

## How it is enforced

| Layer | What runs | Where |
|---|---|---|
| Pre-commit | `node scripts/seo/sensitive-data-check.mjs --staged` blocks the commit | `.githooks/pre-commit`; enable once per clone with `npm run hooks:install` |
| CI | `tests/sensitive-seo-data.test.mjs` runs in `npm test` | the existing `atlas-ci` workflow, on every push and pull request; no new workflow |
| On demand | `npm run seo:sensitive` | any checkout |

The check reads tracked (or staged) text files and fails on:

- figures in prose: a number with "searches", "search volume", "KD", "CPC",
  "ETV" or a projected traffic or clicks figure;
- markdown tables whose metric column (Volume, KD, CPC, Searches, ETV,
  Traffic) holds numbers;
- CSV or TSV files with a keyword column and a metric column;
- JSON files with keyword entries and numeric metric keys;
- literal keyword datasets in code;
- commercial prioritization columns in CSV, JSON or markdown tables
  (score_general, rank by volume or clicks, commercial or conversion
  potential, global volume, click estimates), even without keywords.
  Publication readiness here is engineering only: gate, tests, illustration,
  reviews and blockers. The demand-based order is in seo-data.

Unit words such as "volume" in a converter and provider names such as Ahrefs
or DataForSEO are not flagged on their own. The test file proves both sides
with examples.

## Baseline: what is still here, and why

`scripts/seo/sensitive-data-baseline.json` lists the paths that hold research
today **because live code or workflows read them**; moving them would break
the Atlas build or its workflows. Each entry has a reason and the decision it
waits for. Nothing is added there for convenience. The test fails if an entry
matches no tracked file.

| Path | Read by | Decision needed |
|---|---|---|
| `data/atlas/` (measurements, probes, competitors, serp, lots, launches) | `lib/atlas/*` at build time; atlas-keywords, atlas-publish and atlas-search-console workflows | migrate to derived eligibility flags (no figures) or a private source |
| `reports/atlas/` | atlas-monitor, atlas-ingest and atlas-publish workflows | migrate |
| `reports/ahrefs-export-2026-09-28/` | `scripts/atlas/atlas-monitor.mjs`, `build-disavow.py`, `internal-links.mjs` | migrate |
| `data/keyword-research.json`, `data/keyword-expansion-*.json` (eSIM research) | `lib/atlas/markets.js`, `scripts/research-core.mjs`, `taxonomy-funnel.mjs` | migrate with a derived market list |
| `data/market-audit.json`, `data/plan-report.json` | research and planning scripts | migrate |
| Atlas reports (`reports/next-lots.md`, `reports/search-universe.html`, `reports/handoff.html`, three session reports, `reports/USER-ACTIONS-REQUIRED.md`, `reports/atlas-cohort-candidates-2026-09-28.md`) | not read by code | move to seo-data |
| `tests/fixtures/atlas-dataset.json` | Atlas tests; synthetic values for invented places | none |

## Audit of 2026-12-17

- Redacted from the working tree, originals kept in seo-data
  (`data-research/public-repo-redactions-2026-12-17/`):
  `docs/livdar-tools/research.md` (its Volume / KD column is now Demand:
  measured or unverified) and a transport and airport passage of `HANDOFF.md`.
- Removed by the toolkit session: two monthly figures in `LOCALIZATION.md`
  (introduced in 2917415, removed in 0a9d33e).
- Git history was not rewritten, by the owner's decision: the figures above
  stay readable in past commits.
- Toolkit code (`lib/tools-engine/`), its generated docs and registries carry
  no figures. `scripts/tools-engine/build-docs.mjs` already refuses them by
  design.
