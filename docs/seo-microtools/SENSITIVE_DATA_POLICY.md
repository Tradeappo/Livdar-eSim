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
- literal keyword datasets in code, research metric fields in code
  (bestVolume, headVolume, competitorTraffic, domainRating, cpcAnchorUsd)
  and, in code comments and strings, the unambiguous research phrasings
  ("N searches", "at difficulty N", "takes N visits");
- competitor and research metric keys in JSON (domainRating, organicTraffic,
  organicKeywords, referringDomains, bestVolume, addressableVolume and the like),
  with or without a keyword;
- commercial prioritization columns in CSV, JSON or markdown tables
  (score_general, rank by volume or clicks, commercial or conversion
  potential, global volume, click estimates), even without keywords.
  Publication readiness here is engineering only: gate, tests, illustration,
  reviews and blockers. The demand-based order is in seo-data.

Unit words such as "volume" in a converter, a classification code such as
Eurostat's CPC1, and provider names such as Ahrefs or DataForSEO are not
flagged on their own. The test file proves both sides with examples. Files up
to 64 MB are scanned (the Atlas page manifests included).

## Baseline: synthetic fixtures only

`scripts/seo/sensitive-data-baseline.json` now lists three synthetic test
fixtures and nothing else: `tests/fixtures/atlas-dataset.json`, the invented
SERP row in `tests/atlas-serp.test.mjs` and the invented measured block in
`tests/atlas-measurement.test.mjs`. The Atlas exceptions of the first audit
were removed when their dependencies migrated (below). The test fails if an
entry matches no tracked file, and checks that the migrated paths are no
longer exempt.

## Atlas migration of 2026-12-17

Approved by the owner on 2026-12-17. Git history was not rewritten.

**Moved to seo-data** (`data-research/atlas-raw/`, same relative paths):
`data/atlas/measurements/`, `probes/`, `competitors/`, `serp/`,
`destinations/measured-2026-09-24.json`, `demand.json`;
`reports/ahrefs-export-2026-09-28/`; the eSIM keyword research
(`data/keyword-research.json`, `keyword-expansion-*.json`, `market-audit.json`,
`plan-report.json`, `cluster-priority.json`, `research-consolidated.json`,
`competitor-validation-2026-09-20.json`, `backlink-audit-2026-09-21.json`);
thirteen research reports from `reports/atlas/` (tools queue, prioritisation,
destinations, opportunities, SERP, phrasing verdicts and seven narrative
reports with figures); the Atlas reports in `reports/` that no code read; the
one-shot measurement scripts that embedded their results
(`measure-pulse`, `measure-tools-wide`, `measure-sport`, `measure-rent`,
`measure-tools`, `prioritise`); the volume fields of `registry.json`, of the
cohort 001 and 002 manifests and of `launch-package.json`; the tools queue
metrics and the absolute costs per click behind `monetisation.js`.
`code-originals-2026-12-17/` keeps every public file as it was before its
figures were withheld.

**What the public tree keeps instead**

| File | Content | Written by |
|---|---|---|
| `data/atlas/research-flags.json` | measured pages (family, entity, market, keyword) and SERP-measured keys | seo-data `scripts/atlas_public_flags.mjs` |
| `data/atlas/demand-flags.json` | per page key: meets its family's demand floor, measured on, source | same script |

The script runs the joins the Atlas code used to run, refuses to write a file
that carries a metric field, and is rerun after any new measurement. Evidence
notes in `lib/atlas` keep their source and say where the figures are
(`withheld: ... seo-data ...`); comments keep their reasoning with figures
written as N. `monetisation.js` keeps a relative value weight per transaction
(cost per click divided by the highest in the set), which leaves every score
unchanged.

**How the code reads research now.** `lib/atlas/research-store.js` resolves
`SEO_DATA_DIR` (a local seo-data checkout). Eligibility, SERP state and demand
use the raw files when it is set and the flags when it is not; measurement,
prioritisation, destinations, SERP and launch reports, the eSIM research
scripts and the Ahrefs join in `atlas-monitor.mjs` read and write only there,
with no fallback to this tree. The `atlas-keywords` workflow builds the
manifest only and no longer measures or commits measurements: Actions logs
and pull requests of a public repository are public.

**Verified identical.** The eligible page set (784 pages, same keys, same
family states) with the raw files at the old commit, with the flags, and with
`SEO_DATA_DIR`; the funnel report; the tools queue order; every monetisation
score; the seo-regression snapshot ("No undeclared change"); Atlas QA and
reconcile.

**Tests.** 28 tests check the research itself (measurement files, probes, SERP
analysis, destination demand, the Ahrefs join, the eSIM funnel). They run in
full with `SEO_DATA_DIR` and are reported as skipped, with the reason, without
it; every other test runs in both modes. Run them with:

```bash
SEO_DATA_DIR=/path/to/seo-data npm test
```

**Decision left to the owner.** The family priors and commercial judgement
weights in `lib/atlas/verticals.js` (hand-set editorial constants, not
measurements) and the per family demand floors stay in code, because the page
selection is built from them. Moving them is possible with the same flags
pattern if wanted.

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
