# Engine tool pages: automated QA audit

Crawl: 2026-12-18T13:56:00.152Z, production build for preview (VERCEL_ENV=preview, `next start`), headless Chromium, locale en, time zone UTC. Script: `scripts/tools-engine/qa-audit.mjs` (re-run the report alone with `--report-only`). Row-level data: `QA_AUDIT.csv` (one row per page and viewport).

## Totals

| | Pages | Rows (page x viewport) |
|---|---:|---:|
| English engine pages (PAGE_TOOLS, not BLOCKED) | 290 | 580 |
| Localized pages (LOCALIZED_PAGES) | 306 | 612 |
| All | 596 | 1192 |
| With any finding | 3 | 6 |
| With a defect (finding other than not-in-build) | 2 | 4 |

Viewports 390x900 and 1280x900.

| Check | Pages with the problem | Rows |
|---|---:|---:|
| HTTP status not 200 (`http-404`) | 0 | 0 |
| Route missing from the audited build (tool added to the working tree after the build) (`not-in-build`) | 1 | 2 |
| Uncaught page error (`page-error`) | 0 | 0 |
| Console error (`console-error`) | 0 | 0 |
| Tool result or LIVDAR button not rendered within 15 s (`no-result-or-cta-rendered`) | 0 | 0 |
| Horizontal overflow (`horizontal-overflow`) | 0 | 0 |
| NaN / undefined / Infinity / [object] visible (`bad-text-visible`) | 0 | 0 |
| NaN / undefined / Infinity / [object] in folded content (`bad-text-in-folds`) | 0 | 0 |
| html lang differs from the page language (`html-lang`) | 0 | 0 |
| robots meta missing (`robots-missing`) | 0 | 0 |
| HOLD or localized page without noindex (`hold-not-noindex`) | 0 | 0 |
| Order not tool, LIVDAR block, folds (`order`) | 0 | 0 |
| No link in the LIVDAR continue block (`no-cta-link`) | 0 | 0 |
| No result for the default values (`no-default-result`) | 0 | 0 |
| Empty default headline (`empty-headline`) | 0 | 0 |
| Default headline differs from runTool() on the defaults (`headline-mismatch`) | 0 | 0 |
| Not exactly one h1 (`h1-count`) | 0 | 0 |
| Image without alt (`img-no-alt`) | 0 | 0 |
| Form control without an accessible name (`unnamed-control`) | 0 | 0 |
| English string left on a localized page (`english-leftover`) | 2 | 4 |

Default headline against `runTool()` + `resolveDefaults()` + `formatValue()` (English rows): 512 match, 0 differ only in format, 0 mismatch, 58 skipped (date defaults), 8 skipped (table-only output, checked non-empty instead).

## Findings by type

### Route missing from the audited build (tool added to the working tree after the build) (`not-in-build`)

| Page | Tool (English slug) | Viewports | Detail | Owning file |
|---|---|---|---|---|
| `/en/toolkit/unit-converter/` | unit-converter | 1280, 390 | HTTP 404; slug is in the working tree but not in .next/prerender-manifest.json | `lib/tools-engine/families/convert-specs/universal.js` |

### English string left on a localized page (`english-leftover`)

| Page | Tool (English slug) | Viewports | Detail | Owning file |
|---|---|---|---|---|
| `/hu/toolkit/uzemanyag-kalkulator/` | road-trip-fuel-cost-calculator | 1280, 390 | placeholder: Search by name or code | `components/toolkit/CurrencyPicker.jsx (WORDS has no hu/ro entry)` |
| `/ro/toolkit/calculator-combustibil/` | road-trip-fuel-cost-calculator | 1280, 390 | placeholder: Search by name or code | `components/toolkit/CurrencyPicker.jsx (WORDS has no hu/ro entry)` |

## Notes on the checks

- Order: `.tk-app` (form and result) must precede `.tk-continue` (Continue in LIVDAR), and every `details` outside the tool (the `.tk-folds`) must follow `.tk-continue`, both in DOM order and in rendered position. The "More options" `details` inside the tool is part of the tool. See tests/toolkit-ux-order.test.mjs.
- Robots: every audited page carries `noindex, nofollow`. On a preview host lib/seo.js forces `{ index: false, follow: false }` for every page, so APPROVED tools are noindex here as well; this is by design and not reported.
- Headline comparison runs in Node on the English definition with the dynamic defaults resolved for today and zone UTC; tools whose defaults are dates (`@today`, `@now`, ...) are skipped because the browser resolves them on its own clock. The browser context uses locale `en` without a region, so the currency picker keeps the tool default currency.
- English leftovers: a string in a label, legend, option, placeholder, button, result label, column, chart caption, note or heading of a localized page that is identical to a string on the English page of the same tool and contains a word that is not a unit, code, number, proper noun, country name in the page language (Intl.DisplayNames) or a word the language shares with English (list COGNATES in the script). A stop-word scan of all localized strings and a scan of ja/ko pages for ASCII-only words found nothing beyond the rows listed.
- Accessibility: visible `input`, `select` and `textarea` need a name from a `label`, `aria-label`, `aria-labelledby` or `title`; exactly one `h1`; every `img` has an `alt` attribute (empty alt for decorative art is accepted).
- Overflow: `document.documentElement.scrollWidth > window.innerWidth` after the tool has rendered its default result.
