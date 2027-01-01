# LIVDAR Tools: measurement and the 7, 28 and 90 day evaluations

No new tag, container, script, workflow or schedule. Everything below is read
from what already runs: the GTM container on every `[lang]` page (consent
mode, Clarity only with consent), the daily Search Console and GA4 collection
in the private SEO data store, and its experiments file.

## Events (already defined in `lib/analytics.js`, reused as is)

| Event | When | Key event |
|---|---|---|
| `tool_view` | 30% of the tool, or 240 px of it, is on screen; or the first input, whichever comes first | no |
| `tool_start` | first change to any input | no |
| `tool_complete` | a valid result is on screen after an input change; once per distinct input set | **yes** (already in `KEY_EVENTS`) |
| `internal_cta_click` | click on a "Continue in LIVDAR" link | no |

Parameters on every event: `tool_id` (the slug, or `hub`), `tool_type =
livdar-tool`, `surface = toolkit`, `page_language`, `page_path`. Clicks add
`cta_target` and `cta_label`. **No event carries a value the reader typed**
(no dates, amounts, names or places), which the end-to-end test checks.

GA4 needs one thing done in the interface, not in code: register `tool_id`,
`tool_type`, `surface` and `cta_target` as event-scoped custom dimensions if
they are not registered already (the Atlas tools use the same names, so they
probably are). Without it the events count but cannot be split by tool.

## What is reported per tool

| Measure | Source |
|---|---|
| Indexed URLs | Search Console, URL inspection or Pages report (manual at 7 days, the API is not wired) |
| Impressions, clicks, CTR, average position | Search Console, page dimension, daily collection |
| Top queries per tool | Search Console, page and query |
| Users and sessions per tool page | GA4, landing page |
| Completion rate | `tool_complete` users / `tool_view` users, per `tool_id` |
| Start rate | `tool_start` users / `tool_view` users |
| Clicks into LIVDAR | `internal_cta_click` per `tool_id` and `cta_target` |
| Arrivals in the app | GA4 `page_view` on `/`, `/plan`, `/walking-tour`, `/discover` with a page referrer under `/toolkit/`. Counted once city-pulse-app ships `frontend/src/lib/analyticsGate.js`; before that the app sends nothing, so an empty report is missing data, not zero |
| Onward conversions | GA4 key events in the same session after an `internal_cta_click` |
| Mobile and desktop performance | the existing daily Lighthouse run, once the URLs are in its list |

## Experiments file entries (add on the day of deploy, not before)

Add these to the experiments file in the private SEO data store with
`shipped` set to the deploy date and `checkAfter` to deploy + 28 days. They
are new pages, so the "before" window is empty by design and the comparison
is against zero.

```json
[
 {
  "id": "livdar-toolkit-hub",
  "site": "livdar",
  "page": "https://livdar.com/en/toolkit/",
  "shipped": null,
  "change": "LIVDAR Tools phase 1: new page /en/toolkit/ (no earlier version).",
  "checkAfter": null
 },
 {
  "id": "livdar-toolkit-schengen-calculator",
  "site": "livdar",
  "page": "https://livdar.com/en/toolkit/schengen-calculator/",
  "shipped": null,
  "change": "LIVDAR Tools phase 1: new page /en/toolkit/schengen-calculator/ (no earlier version).",
  "checkAfter": null
 },
 {
  "id": "livdar-toolkit-long-weekend-planner",
  "site": "livdar",
  "page": "https://livdar.com/en/toolkit/long-weekend-planner/",
  "shipped": null,
  "change": "LIVDAR Tools phase 1: new page /en/toolkit/long-weekend-planner/ (no earlier version).",
  "checkAfter": null
 },
 {
  "id": "livdar-toolkit-time-zone-overlap-calculator",
  "site": "livdar",
  "page": "https://livdar.com/en/toolkit/time-zone-overlap-calculator/",
  "shipped": null,
  "change": "LIVDAR Tools phase 1: new page /en/toolkit/time-zone-overlap-calculator/ (no earlier version).",
  "checkAfter": null
 },
 {
  "id": "livdar-toolkit-packing-list-generator",
  "site": "livdar",
  "page": "https://livdar.com/en/toolkit/packing-list-generator/",
  "shipped": null,
  "change": "LIVDAR Tools phase 1: new page /en/toolkit/packing-list-generator/ (no earlier version).",
  "checkAfter": null
 },
 {
  "id": "livdar-toolkit-where-to-go-by-weather",
  "site": "livdar",
  "page": "https://livdar.com/en/toolkit/where-to-go-by-weather/",
  "shipped": null,
  "change": "LIVDAR Tools phase 1: new page /en/toolkit/where-to-go-by-weather/ (no earlier version).",
  "checkAfter": null
 },
 {
  "id": "livdar-toolkit-road-trip-fuel-cost-calculator",
  "site": "livdar",
  "page": "https://livdar.com/en/toolkit/road-trip-fuel-cost-calculator/",
  "shipped": null,
  "change": "LIVDAR Tools phase 1: new page /en/toolkit/road-trip-fuel-cost-calculator/ (no earlier version).",
  "checkAfter": null
 },
 {
  "id": "livdar-toolkit-trip-expense-splitter",
  "site": "livdar",
  "page": "https://livdar.com/en/toolkit/trip-expense-splitter/",
  "shipped": null,
  "change": "LIVDAR Tools phase 1: new page /en/toolkit/trip-expense-splitter/ (no earlier version).",
  "checkAfter": null
 },
 {
  "id": "livdar-toolkit-rent-split-calculator",
  "site": "livdar",
  "page": "https://livdar.com/en/toolkit/rent-split-calculator/",
  "shipped": null,
  "change": "LIVDAR Tools phase 1: new page /en/toolkit/rent-split-calculator/ (no earlier version).",
  "checkAfter": null
 },
 {
  "id": "livdar-toolkit-commute-cost-calculator",
  "site": "livdar",
  "page": "https://livdar.com/en/toolkit/commute-cost-calculator/",
  "shipped": null,
  "change": "LIVDAR Tools phase 1: new page /en/toolkit/commute-cost-calculator/ (no earlier version).",
  "checkAfter": null
 },
 {
  "id": "livdar-toolkit-moving-checklist-generator",
  "site": "livdar",
  "page": "https://livdar.com/en/toolkit/moving-checklist-generator/",
  "shipped": null,
  "change": "LIVDAR Tools phase 1: new page /en/toolkit/moving-checklist-generator/ (no earlier version).",
  "checkAfter": null
 }
]
```

## Evaluations

**Day 7: does it work and is it found.** All 11 URLs return 200 on
livdar.com, carry `index, follow`, the canonical and the JSON-LD; the
sitemap lists them (if approved); Search Console has crawled at least the
hub; GA4 shows `tool_view`, `tool_start` and `tool_complete` with a
`tool_id`. Any tool with views and no completions is a bug, not a result.

**Day 28: early demand.** Per tool: indexed or not, impressions, top
queries, average position, completion rate, clicks into LIVDAR. Expected:
the long weekend planner and the commute and moving tools first, since they
have measured demand and low difficulty. A tool with no impressions at 28
days is checked for indexing before it is judged.

**Day 90: decision.** Keep, improve or retire each tool, and decide
whether phase 2 happens. Proposed thresholds, to be confirmed: a tool earns
a second language or variants only with at least 500 impressions in the
last 28 days or a completion rate above 40% on at least 50 views. No new
tool or language is added before this evaluation and approval.
