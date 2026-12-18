# Performance audit of the engine tool pages (lab)

Measured 2026-12-18 on a production build for preview (`VERCEL_ENV=preview`, `next start`), headless Chromium, cold load with the cache disabled. Mobile profile: 412x823, CPU slowed 4x, network about slow 4G (150 ms round trip, 1.6 Mbps down). Lab figures, not field data: field data (Core Web Vitals of real visitors) exists only after publication.

## Change in this audit: no layout shift when the script runs

Before, every engine page rendered "Loading the calculator..." on the server and drew the form and the result only once the script had run, which pushed the LIVDAR block and the folds down the page. Layout shift (CLS) was 0.32 to 0.65 on all 22 APPROVED tools and on the localized pages measured (de, fr, ja): "poor" by the Core Web Vitals scale (good is 0.1 or less).

Now (components/toolkit/engine/EngineTool.jsx):

- Tools with fixed defaults: the server renders the form and the default result, the same markup the browser hydrates. A saved currency or a link that fills the form replaces it after mount.
- Tools whose defaults are the browser's own (today, now, the reader's time zone; 33 tools): the server renders the form and result with a fixed stand-in date and zone, hidden (`visibility: hidden`, `aria-busy`) until the browser has set its own values. The box keeps its size and no reader sees a stale date.
- Tools that need the place index: default places carry their coordinates, so 6 of 8 show their result before the index arrives; the 2 that search the index (nearest airport, airport information) keep the room of the result (`.tk-result-pending`).
- The currency comparison starts from fixed targets and reads the saved ones after mount (components/toolkit/CurrencyCompare.jsx), so server and browser render the same markup.

Result: CLS 0.000 to 0.005 on all 22 APPROVED tools, all 33 tools with browser defaults and the localized pages measured. The QA crawl of 681 pages (313 English, 368 localized; 2 viewports) found no console error, no hydration warning and no other finding (QA_AUDIT.md).

## APPROVED tools after the change (mobile profile)

| Page | LCP ms | CLS | TBT ms | FCP ms | Requests | JS kB |
|---|---:|---:|---:|---:|---:|---:|
| /en/toolkit/flight-distance-calculator/ | 2448 | 0.001 | 186 | 548 | 18 | 266 |
| /en/toolkit/nearest-airport-finder/ | 2456 | 0.004 | 165 | 528 | 18 | 266 |
| /en/toolkit/walking-time-calculator/ | 2396 | 0.000 | 173 | 536 | 17 | 266 |
| /en/toolkit/time-zone-converter/ | 2520 | 0.000 | 175 | 540 | 20 | 266 |
| /en/toolkit/flight-arrival-time-calculator/ | 2648 | 0.000 | 251 | 544 | 19 | 266 |
| /en/toolkit/days-between-dates-calculator/ | 2600 | 0.000 | 245 | 648 | 20 | 266 |
| /en/toolkit/business-days-calculator/ | 2552 | 0.000 | 266 | 552 | 19 | 266 |
| /en/toolkit/work-hours-calculator/ | 2424 | 0.000 | 219 | 616 | 19 | 266 |
| /en/toolkit/salary-converter/ | 2640 | 0.000 | 323 | 564 | 18 | 266 |
| /en/toolkit/pay-raise-calculator/ | 2516 | 0.000 | 255 | 568 | 18 | 266 |
| /en/toolkit/overtime-calculator/ | 2652 | 0.000 | 225 | 556 | 17 | 266 |
| /en/toolkit/rent-increase-calculator/ | 2560 | 0.000 | 226 | 524 | 19 | 266 |
| /en/toolkit/move-in-cost-calculator/ | 2652 | 0.000 | 180 | 620 | 19 | 266 |
| /en/toolkit/ev-vs-petrol-cost-calculator/ | 2532 | 0.000 | 212 | 536 | 19 | 266 |
| /en/toolkit/fuel-range-calculator/ | 2444 | 0.000 | 313 | 672 | 19 | 266 |
| /en/toolkit/carpool-cost-calculator/ | 2604 | 0.000 | 203 | 564 | 20 | 266 |
| /en/toolkit/electricity-cost-calculator/ | 2488 | 0.000 | 168 | 540 | 17 | 266 |
| /en/toolkit/tip-calculator/ | 2576 | 0.000 | 202 | 540 | 18 | 266 |
| /en/toolkit/study-abroad-budget-calculator/ | 2644 | 0.000 | 268 | 572 | 19 | 266 |
| /en/toolkit/points-value-calculator/ | 2524 | 0.000 | 237 | 620 | 17 | 266 |
| /en/toolkit/cruise-drink-package-calculator/ | 2444 | 0.000 | 221 | 544 | 16 | 266 |
| /en/toolkit/gpa-calculator/ | 2424 | 0.000 | 197 | 552 | 17 | 266 |

The hub (/en/toolkit/) measures LCP 640 ms, CLS 0.000, 125 kB of script.

## What is left (decisions, not defects)

- Largest Contentful Paint about 2.4 to 2.7 s on a first visit. The largest element painted is the cookie consent banner, which the client renders after hydration for a visitor with no recorded choice. With a recorded choice (returning visitor) the LCP of a tool page with fixed defaults is 550 to 730 ms. The banner is shared by the whole site (V41 design and consent logic), so it was not changed here: rendering it in the server HTML, hidden by an inline check of the consent cookie, would bring a first visit to the same figure. Owner decision.
- Tools with browser defaults paint their result at hydration (LCP about 2.6 s in this profile with a recorded choice). Showing the stand-in values instead of hiding them would paint earlier but show a stale date for a moment; the hidden form was preferred.
- Script per tool page: about 266 kB compressed, against 125 kB on the hub. Splitting the engine (format, currency picker, place search) by tool would shorten hydration on slow phones. Not needed for the thresholds above; a candidate for a later change.

Scripts used: scratch Playwright scripts reading PerformanceObserver (largest-contentful-paint, layout-shift, longtask) on the pages above; the QA crawl is scripts/tools-engine/qa-audit.mjs.
