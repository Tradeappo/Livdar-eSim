# Currency preference: review of language, country and currency (2026-12-18)

Language, country and currency are three separate settings. None of them sets
another.

| Setting | Where it comes from | What can change it |
|---|---|---|
| Language | The page URL (`/de/toolkit/...`) | Only the URL (language switch, hreflang links) |
| Country (tools with a country field) | The field's default; a localized page may set its market default (fr page: France) | The reader, in the field; a city or country in the link (prefill) |
| Currency (tools with a money field) | The owner's global rule (2026-12-18), in this order: a `currency` in the link, the reader's explicit saved choice (`livdar.toolkit.currency`), the market currency of a localized page (EUR on de, fr, es, it; PLN on pl; BRL on pt; JPY, IDR, KRW), the region of the browser language on pages with no market (English), then the tool default | The reader, in the currency picker (saved for every page and language) |

Code: `initialCurrency` (with `detectCurrency`) in `lib/tools-engine/currencies.js`,
used by `components/toolkit/engine/EngineTool.jsx` and by `useInitialCurrency`
in the currency picker (commute and rent split tools). The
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
   language German. Superseded by the owner's global rule of 2026-12-18: a
   localized page now opens in its market currency (EUR here) unless the
   reader has explicitly picked a currency; the browser region applies only on
   pages with no market (English). Cases 1 to 7 are unchanged.

Tests: `tests/tools-engine-currencies.test.mjs` ("language, country and
currency are set independently").
