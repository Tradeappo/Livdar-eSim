# Currency preference: review of language, country and currency (2026-12-18)

Language, country and currency are three separate settings. None of them sets
another.

| Setting | Where it comes from | What can change it |
|---|---|---|
| Language | The page URL (`/de/toolkit/...`) | Only the URL (language switch, hreflang links) |
| Country (tools with a country field) | The field's default; a localized page may set its market default (fr page: France) | The reader, in the field; a city or country in the link (prefill) |
| Currency (tools with a money field) | In this order: a `currency` in the link, the reader's saved choice (`livdar.toolkit.currency`), the region of the browser language, then the page default (EUR on de, fr, es pages) | The reader, in the currency picker (saved for every page and language) |

Code: `preferredCurrency` and `detectCurrency` in `lib/tools-engine/currencies.js`,
used by `components/toolkit/engine/EngineTool.jsx` and the currency picker. The
page language sets only the page default of the currency field
(`localizeTool` in `lib/tools-engine/i18n/client.js`); it never changes a
saved choice or a country field. A link currency is used for that page and is
not saved.

## Checked on the consolidated preview fd349f2d (2026-12-18)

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

Case 8 is intended: the currency follows the reader, not the page language. A
reader who wants euros picks them once and the choice is kept.

Tests: `tests/tools-engine-currencies.test.mjs` ("language, country and
currency are set independently").
