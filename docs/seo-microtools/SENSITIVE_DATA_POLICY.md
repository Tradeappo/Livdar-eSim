# Commercial SEO research stays out of this repository

This repository is public. Search volumes, keyword difficulty, CPC, traffic
estimates and projections, competitor traffic and intelligence, and the
prioritization built on them live only in the private `seo-data` repository.
So do the editorial weights, demand thresholds, commercial scoring formulas and
SEO prioritization logic that turn research into decisions. This repository
keeps the functional application logic, the user-facing calculations and the
sanitized outputs of that policy: eligibility flags, market gates and
publication status. Documents here say `measured, see seo-data` instead of a
figure.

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
  reviews and blockers. The demand-based order is in seo-data;
- demand floors with a figure anywhere (`minimumMonthlyVolume`,
  `minimumQualityScore`, `minNamedVolume`, `neighbourhoodVolumeCredit`,
  `atlasFamilyMonthlyVolume`), in code or JSON;
- policy definitions in code: family prior weights, vertical priority tables,
  scoring constants (`EVIDENCE_WEIGHT`, `IMPRESSION_REFERENCE`,
  `POSITION_FLOOR`, `CPC_ANCHOR`, `APPROVE_AT`, `VALUE_WEIGHT` and the like),
  the `...v(0.x, ...)` family vectors, `valueWeight: N`, and
  `priority: 'high' | 'medium' | 'low'` labels in `lib/atlas/` and
  `scripts/atlas/`;
- policy keys in Atlas outputs: any JSON under `data/atlas/` or
  `reports/atlas/` carrying a key from `POLICY_KEYS` in
  `lib/atlas/public-output.js` (priority, prior, band, opportunity,
  monetisationScore, queueScore, selection and the rest).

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

## Policy migration of 2026-12-17

The second step moved the decisions themselves.

**Moved to seo-data** (`data-research/atlas-raw/`):

- `policy/atlas-policy.json`: family priorities and vertical priority, the
  prior weights and per-family vectors, the research reasoning behind each
  family, market and lifecycle shape, the evidence for each list entry, and
  every demand floor (Atlas family floor, POI gate, programmatic floors);
- `lib/atlas/`: the scoring, monetisation, cohort selection, destination
  ranking, tools queue order and GSC cohort scoring modules;
- `scripts/`: cluster priority, plan report, market audit, research
  consolidation, destinations, product map and cohort scripts;
- `tests/atlas-policy/` (in seo-data): the 39 tests that assert policy values.
  Run them with
  `LIVDAR_ESIM=/path/to/Livdar-eSim node --test tests/*.test.mjs tests/atlas-policy/*.test.mjs`
  from the seo-data checkout.
- `code-originals-2026-12-17-policy/`: the originals of every public file
  this step changed or deleted.

**Kept here, sanitized**:

- `data/atlas/family-gates.json`: the market gate of each family
  (`active` or `research`), which is all the build and the app need;
- `data/atlas/demand-flags.json`, `data/atlas/research-flags.json`: per page
  and per family booleans (`meetsFloor`) with no figure;
- cohorts, the measurement plan, the inventory, the product map and the
  registry shards, with every policy key removed by
  `publicOutput()` in `lib/atlas/public-output.js`;
- the POI gate and the programmatic eligibility API take boolean decisions
  (`meetsDemandFloor`, `meetsQualityFloor`) and fail closed when a decision
  is missing.

**Loader**: `lib/atlas/policy.js` reads the private policy when
`SEO_DATA_DIR` is set and throws otherwise. Only Node scripts import it; the
app and components never do (a test enforces this), so the build, the
Cloudflare export and every public workflow run without it.

**Regenerating the flags**: after a policy or measurement change, run
`node scripts/atlas_public_flags.mjs /path/to/Livdar-eSim` in seo-data, check
with `--check`, and commit the three flag files here.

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
