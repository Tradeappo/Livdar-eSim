# Currency preference: review of language, country and currency (2026-12-18)

Language, country and currency are three separate settings. None of them sets
another.

| Setting | Where it comes from | What can change it |
|---|---|---|
| Language | The page URL (`/de/toolkit/...`) | Only the URL (language switch, hreflang links) |
| Country (tools with a country field) | The field's default; a localized page may set its market default (fr page: France) | The reader, in the field; a city or country in the link (prefill) |
| Currency (tools with a money field) | The global currency rule (`initialCurrency`): a `currency` in the link, the reader's explicit choice (`livdar.toolkit.currency`, written only by the picker), the market currency of a localized page (EUR on de, fr, es, it; PLN on pl; BRL on pt; JPY, IDR, KRW), the browser region on pages without a market (English), then the tool default. A currency the tool does not offer is skipped. | The reader, in the currency picker (saved for every page and language) |

Code: `initialCurrency` and `detectCurrency` in `lib/tools-engine/currencies.js`,
used by `components/toolkit/engine/EngineTool.jsx` and the currency picker
(owner mandated global rule, integrated in bf312e2d). The
page language sets only the page default of the currency field
(`localizeTool` in `lib/tools-engine/i18n/client.js`); it never changes a
saved choice or a country field. A link currency is used for that page and is
not saved.

## Checked on the consolidated preview fd349f2d (2026-12-18, before the global rule)

1. German salary page, German browser, nothing saved: EUR.
2. The reader picks GBP: amounts in GBP, GBP saved.
3. French holiday page next: language French, country France (the currency
   choice does not change the country).
4. English salary page: GBP (the choice follows the reader across languages).
5. Polish holiday page: language Polish, country Poland.
6. German salary page with `?currency=JPY`: JPY, language German.
7. Saved choice after that link: still GBP.
8. German salary page, US English browser, nothing saved: USD (browser region),
   language German.

Case 8 changed with the global rule (bf312e2d): a German page now opens in EUR
for a US English browser, because the page market comes before the browser
region. An explicit choice still wins everywhere. The checks on the bf312e2d
preview are recorded below.

Tests: `tests/tools-engine-currencies.test.mjs` ("global currency rule" and
"language and country are set independently of the currency").

## Checked on the consolidated preview bf312e2d (2026-12-18, global rule)

| Case | Result |
|---|---|
| a. German hourly wage page, US English browser, `livdarLang=en` | EUR (page market) |
| b. Same page, saved choice USD | USD |
| c. Pick JPY on a German page, then open the Polish mortgage page | JPY kept, JPY saved |
| d. Polish mortgage page, US English browser, nothing saved | PLN |
| e. English salary page, Australian English browser | AUD (also commute cost and rent split) |
| f. `?currency=GBP` with USD saved | GBP shown; USD still saved |
