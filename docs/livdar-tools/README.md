# LIVDAR Tools

Free, account-free microtools served at `/en/toolkit/` by this Next.js app.
Phase 1: ten tools. See `research.md` for why these ten,
`measurement.md` for how they are evaluated, and `sitemap-integration.md`
for the one shared-file change that waits for approval.

## Where things are

| Path | What |
|---|---|
| `lib/toolkit/registry.js` | The single source for every tool: slug, title, description, H1, answer, method, limits, sources, FAQ, examples, related tools, LIVDAR links. |
| `lib/toolkit/calc/*.js` | Pure calculators, no DOM, no network. Unit tested. |
| `lib/toolkit/examples.js` | Worked examples on each page, computed by the calculators at build time. |
| `lib/toolkit/{dates,money,validate}.js` | Shared helpers: UTC date arithmetic, currency minor units and exact allocation, input validation. |
| `lib/toolkit/data/*.json` | Dated data snapshots built by `scripts/toolkit/`. |
| `lib/toolkit/sitemap.js` | Sitemap entries, not yet wired (see `sitemap-integration.md`). |
| `components/toolkit/ui.jsx` | Inputs, results, notices, analytics hook, local storage. |
| `components/toolkit/ToolPage.jsx`, `ToolkitHub.jsx` | Server-rendered page shells with JSON-LD. |
| `components/toolkit/ToolIsland.jsx` | Slug to client tool, one chunk per tool. |
| `components/toolkit/tools/*.jsx` | One interactive component per tool. |
| `app/[lang]/toolkit/` | Routes. `dynamicParams = false`, English only. |
| `app/toolkit.css` | Styles, scoped under `.tk`, built on the tokens in `globals.css`. |
| `tests/toolkit-*.test.mjs` | Unit and integration tests (`npm test`). |

## Data refresh

| Data | Source and licence | Refresh |
|---|---|---|
| Public holidays | OpenHolidays (ODbL 1.0) via the Atlas store, so `lib/toolkit/data/holidays.json` is a derivative database also made available under the ODbL 1.0; GOV.UK bank holidays (OGL v3); US federal holidays computed from 5 U.S.C. 6103 | `node scripts/toolkit/build-data.mjs` after the Atlas holiday store is updated; add the next year before December |
| Climate normals | NASA POWER 2001 to 2020 via the Atlas store, only cities with a published Atlas weather page; POWER's requested reference sentence is on the page | same script |
| Travel advice | US Department of State advisories (public domain) and UK FCDO travel advice via the GOV.UK Content API (OGL v3.0). Countries at US Level 3 or 4, or under an FCDO whole-country warning, are left out of the weather finder; FCDO warnings for parts of a country are shown per city | `SSL_CERT_FILE=... python3 -I scripts/toolkit/travel-advice.py capture`, then `build`. Refresh at least monthly and after major events |
| Fuel prices | European Commission Weekly Oil Bulletin, prices with taxes (© European Union, CC BY 4.0 under Decision 2011/833/EU; converted to EUR per litre) | download the xlsx into `data/toolkit/captures/`, run `python3 -I scripts/toolkit/fuel-prices.py <file>`. Monthly is enough: the page always shows the bulletin date |

## Annual refresh

Some pages name years or dated rules in visible text. Review them every
December, and whenever the source changes:

- **Long weekend planner.** The title, description and data note say
  "2026 and 2027", and `lib/toolkit/data/holidays.json` holds those two years.
  Before December 2027, add the next year's calendars with
  `node scripts/toolkit/build-data.mjs`, check every calendar for that year,
  then update the years in the registry entry. The title and description are
  indexed: declare the change in `scripts/seo-regression.mjs` `ALLOWED_DRIFT`
  in the same pull request, with the reason.
- **Schengen calculator.** The limits cite the Entry/Exit System as fully
  operational since 10 April 2026 and the Schengen area as 29 countries.
  Recheck both against the European Commission pages listed as sources.
- **`REVIEWED`** in `lib/toolkit/registry.js` is the date on every page and in
  `dateModified`. Change it only after the content has actually been rechecked.

## Local storage

The Schengen calculator (stays), the trip expense splitter (people and
expenses) and the packing and moving checklists (ticks) keep the reader's
entries in this browser's `localStorage` under `livdar-tools:*`. Nothing is
sent anywhere. The Schengen and expense tools show "Saved only in this
browser" with a button that removes the stored key. Everything read back goes
through a validator in `lib/toolkit/storage.js`; malformed, oversized or
out-of-range state is discarded and the tool starts from its default.

## Adding a tool

1. Write the calculator in `lib/toolkit/calc/` with tests.
2. Add the registry entry (unique title of at most 62 characters, description of 110 to 160, at least two FAQ items, method, limits, sources).
3. Add at least one example builder in `lib/toolkit/examples.js`.
4. Add the component in `components/toolkit/tools/` and one line in `ToolIsland.jsx`.
5. `npm test`, `npm run dashcheck`, `npm run build`.

The registry test fails on duplicate titles, descriptions, H1s or primary
keywords, so a new tool cannot cannibalise an existing one by accident.

## Rules kept

No paid API, no request at run time (every tool computes in the browser),
no account, no input value in any analytics event, no live-data claim, and
the only links into LIVDAR are routes that answer 200 and do what the label
says (no booking, payment, sign-in or model-dependent route).
