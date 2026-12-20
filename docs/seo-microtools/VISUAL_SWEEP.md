# Visual sweep: every Toolkit page in a real browser

`scripts/tools-engine/visual-sweep.mjs` opens every Toolkit page (the hubs,
every English tool of every status including HOLD and BLOCKED, and every
localized page) in Chromium at 390 px (phone) and 1280 px (desktop), checks
what a reader sees and does, and fails when anything is wrong. It runs
locally, costs nothing, needs no network beyond the pages it serves, and is the
gate before each wave.

## How to run

```sh
node scripts/finops/export-toolkit.mjs --env staging        # build every routed page, noindex (about 1 minute)
node scripts/tools-engine/visual-sweep.mjs                   # serves that artifact itself and checks it
```

The sweep starts its own static server on a free local port for
`artifacts/toolkit-static/staging` and stops it at the end. Playwright and
Chromium come with the repository's dev dependencies; nothing is installed. It
is not part of `npm test` (no browser there); `tests/visual-sweep-pages.test.mjs`
covers its page list, allow list and summary.

| Option | Default | Meaning |
| --- | --- | --- |
| `--dir DIR` | `artifacts/toolkit-static/staging` | artifact to serve and list pages from |
| `--base URL` | (own server) | check a running server instead; pages from `--dir` if it exists, else from the registry |
| `--only a,b` | all | slugs (English or localized), paths, or `hub` |
| `--lang en,de` | all | languages |
| `--viewports 390,1280` | `390,1280` | widths in px |
| `--concurrency N` | 6 | pages in parallel per viewport |
| `--limit N` | all | first N pages only |
| `--screenshots-on-fail DIR` | `artifacts/visual-sweep/shots` | full-page JPEG of each failing load; `none` to skip |
| `--json OUT` | `artifacts/visual-sweep/visual-sweep.json` | every page load with its checks |
| `--md OUT` | `artifacts/visual-sweep/visual-sweep.md` | counts by check and the failures |
| `--allow-known FILE` | `scripts/tools-engine/visual-sweep-known.txt` | accepted, documented issues |

Exit status 0 when every page load passes (or fails only on an accepted issue),
1 when any fails, 2 on a usage error. `artifacts/` is gitignored; delete the
artifact (about 330 MB) when done.

A failing load is retried once in a fresh tab before it counts, so a timing
hiccup on a busy machine is not reported as a defect (`flaky` in the JSON
records the first attempt). A tab that crashes is replaced; the browser is
relaunched if it dies.

## What is checked, per page and viewport

| Check | Pass when |
| --- | --- |
| `http` | the page answers 200 |
| `js` | no uncaught page error and no console error |
| `net` | no request to the same origin fails or answers 4xx/5xx (chunks, data, art) |
| `overflow` | `document.scrollWidth` is at most the viewport width + 1 |
| `h1` | exactly one `h1`, visible |
| `form` | tool pages: the tool box (`.tk-tool`, engine tools `.tk-engine`) is there, settled (no `aria-busy`) and has visible inputs |
| `result` | tool pages: a visible, non-empty result; or the designed empty state (no server-rendered result and a hint or message shown in the box) |
| `badtext` | no `NaN`, `undefined`, `Infinity` or `[object Object]` in the tool box, on load and after the interaction |
| `interaction` | changing up to three visible numeric inputs (to 2x+1, x+3, 1, then -1) changes the result or shows a validation message; not applicable to tools without a numeric input |
| `img` | every `img` has an `alt` attribute and no loaded image is broken |
| `clip` | no text runs past the viewport edge outside a scrollable box, and no text is cut by a box that hides its overflow without an ellipsis (best effort) |
| `l10n` | localized engine pages: none of the English labels, options, result labels, table columns or interface words shows where the language has its own (best effort; the same packs as `i18n-audit.mjs`) |

The JSON also records, per load, whether the first result was server rendered
(`ssrResult`) and how the interaction ended (`updated`, `validation`, `n/a`).
Neither file carries any research or demand data: only paths, statuses and
check results.

## Accepted issues

`scripts/tools-engine/visual-sweep-known.txt`, one per line:
`<slug|path|*> <check|*> [<viewport>|*] # reason`. The reason is required. A
slug covers its localized pages too. The page still runs every check; only the
listed check stops failing the gate. Fix the page instead whenever the fix is
small and safe.

## As the wave gate

1. Build the staging artifact from the release candidate commit.
2. Run the sweep on the whole artifact (or `--only` the wave's slugs plus the
   hubs for a quick pass; the gate itself is the whole artifact, because CSS and
   shared components change every page).
3. Exit status 0 is required. A failure is fixed, or added to the allow list
   with its reason in the same commit, for review.
4. Record the summary line (pages, loads, failures by check) in the wave's
   release note.

## Latest results

2026-12-20, branch `feature/livdar-tools-batch-2` at `d5932ee7` plus the fixes
below, 2,455 pages (1,002 English including the hub and the lab page, 1,453
localized in 11 languages including 11 localized hubs), 4,910 page loads,
854 s (about 14 minutes) at concurrency 6 on 4 cores. Of the 4,910 loads, the interaction check changed the result on 4,126, got a validation message on 306 and did not apply on 474 (no numeric input, or a hub). No load needed its retry.

| | Before | After |
| --- | ---: | ---: |
| Failing page loads | 22 (16 pages) | 0 |
| `overflow` | 17 | 0 |
| `clip` | 14 | 0 |
| `interaction` | 4 | 0 (4 accepted) |
| every other check | 0 | 0 |

Fixed:

- Result tiles at 390 px (and four at 1280 px): a value with a long run
  without a space (US$380,000,000.00, an IP address in binary, a 40 digit
  product) ran past its tile and off the screen on 14 HOLD tools. The tile's
  column now never grows past the tile (`app/toolkit.css`), a value like that
  takes the whole row (`lib/toolkit/stat-width.js`, used by `Stat` in
  `components/toolkit/ui.jsx`; `tests/toolkit-stat-width.test.mjs`), and a big
  headline value like that is set a size smaller. No APPROVED page has such a
  value with its default inputs, so no published page changes.
- Worked examples with a long number (big-number-calculator,
  floating-point-calculator) now wrap inside their card.

Accepted (allow list): matrix-calculator and quaternion-calculator, whose only
numeric input is used by one operation and labelled so; the default operation
ignores it.
