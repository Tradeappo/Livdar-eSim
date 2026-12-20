# Strategic data gate

This repository is public. LIVDAR's SEO strategy lives in the private seo-data
repository. That covers research metrics and everything built on them:
internal priority labels, commercial and demand scores, weights, demand floors
and thresholds, score formulas, rankings and publication orders. The public
product keeps only what it needs to run.

Two checks enforce this:

| Check | Covers | Where it runs |
|---|---|---|
| `scripts/seo/sensitive-data-check.mjs` | research metrics in tracked files: volumes, KD, CPC, ETV, traffic projections, research tables | `npm test` (so CI on every push), pre-commit hook |
| `scripts/security/strategic-data-gate.mjs` | priority labels, strategy weights, floors and thresholds, score formulas, strategy scores, ranking tables and ranking files | `npm test` (so CI on every push) |
| `strategic-data-gate.mjs --artifacts` | built output: `.next/static` and `.next/server` (JS bundles, RSC payloads, HTML), `cloudflare/dist`, the R2 export; research keys, priority labels, ranking files, and any public source map | `npm test` after a build; to run on every Vercel build as `postbuild` (coordinated with the owner of `package.json`) |
| `strategic-data-gate.mjs --history` | read-only audit of every public branch's history. It prints counts and paths only, never a figure, and rewrites nothing | on demand |

## Rules

- A finding fails the check. Move the data to seo-data and leave a pointer by
  name ("see the private register"), never the figure.
- `scripts/security/strategic-baseline.json` lists only Atlas files whose
  migration to seo-data is in progress. Nothing outside `lib/atlas/` may be
  listed there, and an entry is removed once its file is cleaned.
- The public product may carry editorial status (APPROVED, HOLD, BLOCKED),
  engineering readiness, gate results and risk class. These are not demand
  derived.
- The history is not rewritten without the owner's decision. The audit reports
  what it holds.
- Tool inputs never take the name of a research key (`cpc`, `etv`,
  `search_volume`, ... the `BUILT_KEY` list in the gate). Such a name followed by
  a number ships in every build and trips the build-output rule on legitimate
  data. The test "no tool input or example input is named like a research key"
  enforces it.

## Resolved false positive (2026-12-20)

With a full `next build`, the build-output rule flagged `cpc: 1.2` and
`cpc: 0.45` in `.next/server` for /en/toolkit/cpa-calculator/ and
/en/toolkit/website-ad-revenue-calculator/. These were the default and example
values of the tools' own "Cost per click" input, not research data. Neither tool
is published (both HOLD), so no production export ever carried the match.
The rule was kept as it is, with no exception added. The input was renamed
`costPerClick` in both tools, with its engine parameter, examples and tests.
The mode value `'cpc'` is a string, which the rule does not match.
