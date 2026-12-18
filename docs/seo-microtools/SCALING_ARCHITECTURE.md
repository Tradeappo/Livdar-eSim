# Toolkit scaling architecture (2026-12-17)

How the Toolkit grows to hundreds or thousands of distinct interactive tools,
more languages, currencies, units and local rules, and every LIVDAR city and
country, without duplicate geographic pages and without growing each page.

Nothing here publishes a tool. New tools start as HOLD; publication needs the
approval steps in DEPLOYMENT_CHECKLIST.md and the final ranking.

## Layers

| Layer | Where | Grows by |
|---|---|---|
| Tool definitions (data) | `lib/tools-engine/tools.js`, `tools-batch2..4.js` | adding objects; no component per tool |
| Engine functions (pure) | `lib/tools-engine/engines/*.js`, listed in `engines/index.js` | one function per new calculation contract, reused by many tools |
| Catalog | `lib/tools-engine/catalog.js` | automatic: every tool with a URL, its languages, search, families, pagination |
| Page shell and form | `components/toolkit/engine/*` | nothing: one shell and one form for every engine tool |
| Chrome (header, footer, dock, quick links) | `lib/tools-engine/i18n/chrome.js` | one block per language |
| Languages, currencies, units, local rules | `lib/tools-engine/i18n/locales.js`, `lib/tools-engine/units.js` | one line per language or market |
| Tool translations | `lib/tools-engine/i18n/<lang>.js`, `toolkit-fuel.js` | one entry per tool and language |
| Geography | `lib/tools-engine/prefill.js`, `geo-links.js`, `destinations.js`, `data/countries.js`, `places.js` | data only; no page per place |
| Illustrations | `docs/seo-microtools/ILLUSTRATION_MANIFEST.csv`, `components/toolkit/catalog.js` (ART) | one image per tool, reused by every variant |
| Reuse map | `docs/seo-microtools/REUSE_MAP.md` (`npm run tools:reuse`) | regenerated |

## Page weight does not grow with the registry

The registry is about 385 KB of JSON and will grow. The browser never loads it:

- `EngineToolPage` (server) looks the tool up and passes its definition to
  `EngineIsland` and `EngineTool` as the `def` prop. A page ships only its own
  tool.
- Client code imports translations helpers from `lib/tools-engine/i18n/client.js`,
  which does not import the registry; `i18n/index.js` (server) re-exports them.
- Lookups by slug and id are Map indexes (constant time).
- `tests/tools-engine-scale.test.mjs` fails if a client island, the client
  i18n module or the prefill module imports the registry or the catalog.

## Adding a tool

1. `npm run tool:new -- --slug water-bill-calculator --name "Water Bill" --engine BUDGET --fn tipSplit --category home --family utilities`
   writes a HOLD draft (`lib/tools-engine/drafts/<slug>.js`), an illustration
   brief and a test stub. It refuses a slug that exists or an unknown engine
   and says whether the function is reused or new.
2. Fill the draft (title, description, inputs, output, answer, method, limits,
   sources, examples). Reuse an engine function when the data contract is the
   same; write a new one only for a new calculation.
3. Move the definition into a batch file, rename the test, run `npm test`,
   `npm run qa`, `npm run dashcheck`, `npm run regression`.
4. Illustration: reuse an approved image of the same family when it fits;
   otherwise add a brief to the manifest. No paid generation without approval.
5. The tool stays HOLD until the ranking and approval. HOLD tools render on
   previews only (`routing.js`).

## Adding a language

1. `LANGUAGES` in `i18n/locales.js`: intl tag, market, currency, units,
   whether it is a site locale.
2. `CHROME` in `i18n/chrome.js`: the header, footer, dock and quick link
   strings (product names Pulse and Walking Tour stay as they are).
3. Engine UI strings in `i18n/ui.js` (`UI`, `TOOL_LOCALES`), and a pack
   `i18n/<lang>.js` with the tools translated for that market.
4. If it is not a site locale (as hu), the layout sets `lang` from the page
   and hreflang falls back to the code; legal links in the footer go to the
   English pages.
5. The edge path list, sitemaps and hreflang come from `LOCALIZED_PAGES`. New
   pages stay out of production until `APPROVED_LOCALIZATIONS` lists them.

Tests check that every language has every chrome key, valid Intl tags and
currencies, and agreement between `LANGUAGES` and `TOOL_LOCALES`.

## Adding a currency, a unit or a market rule

- Currency: any ISO 4217 code that `Intl` supports formats correctly; add it to
  a market in `MARKET_RULES` or to the tool's currency list.
- Unit: add the factor to `units.js` (exact factors only, with the source in a
  comment). Fuel economy converts through L/100 km; temperature through C.
- Market rule: `MARKET_RULES.<ISO>` sets currency, distance, fuel economy,
  volume, temperature and speed defaults (US: mi, mpg-us, gal-us, F, mph; GB:
  mi, mpg-uk, mph; BR: km/l). `localeRules(lang)` gives a page its defaults.
- Week start and country and currency names come from `Intl` (no table to
  keep).

## Cities and countries without duplicate pages

One page per tool and language. A place is a value in the address:

- `?country=JP` fills the tool's country field (the destination first, marked
  `geoPrimary`); `?city=lisbon` fills its place field from the 25 LIVDAR app
  destinations, an IATA code or a GeoNames city id; any input can be set by
  name (`?litres=50&unit=mpg_us`).
- Every value is checked against its field (an option, a number inside its
  bounds, a real date, a known place); anything else is ignored.
- The canonical is the bare path; no query reaches analytics; the sitemap lists
  only the bare path.
- `geo-links.js` gives a LIVDAR city or country page its tool links
  (`toolLinksForCity`, `toolLinksForCountry`). Coverage: 25 destinations, 249
  countries.
- The country picker in country tools shows names in the page language
  (`Intl.DisplayNames`), sorted for that language.
- The Fuel tool reads `?country=XX` for its bulletin country.

Country facts with unconfirmed plug data (BO, BR, ID, LR, LY, MG, MA, KP, MF,
SA, IN, ZA) stay marked unverified in `DATA_REVIEW`; see COUNTRY_DATA_REVIEW.md.

## Importing new SEO opportunities

The keyword data lives in the private seo-data repository, never here. Its
`scripts/import_opportunities.py` validates a CSV in the template format, maps
each keyword to an existing tool or marks it as a new tool candidate or a
geographic long tail (served by a prefill link, not a page), and writes a
staging file for review. A new tool candidate becomes a draft here through
`npm run tool:new` only after approval.

## Measured scale: 500, 1,000, 5,000 and 10,000 tools

`node scripts/tools-engine/scale-bench.mjs` builds synthetic registries by
cloning the real page tools (same schema, same engines, unique slugs) and
measures every shared layer. Measured on 2026-12-17 in the build container
(one CPU core, Node 22); built page weight from the local build of 104 engine
pages (68 KB per page: html, rsc payload and metadata, 3 files). Languages:
upper bound of 10 (English + the 9 Toolkit languages).

| Tools | Registry | Quality gate | Gate before (quadratic scan) | Search, per query | Compute, EN pages | Compute, all languages | HTML, EN | HTML, all languages | Export files, EN | Export files, all languages | Edge list (before) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 104 | 0.35 MB | 17 ms | 0 ms | 0.01 ms | 0 s | 0.8 s | 7 MB | 71 MB | 208 | 2,080 | 23 KB |
| 500 | 1.7 MB | 34 ms | 5 ms | 0.02 ms | 0.2 s | 3.7 s | 34 MB | 340 MB | 1,000 | 10,000 | 110 KB |
| 1,000 | 3.3 MB | 71 ms | 13 ms | 0.07 ms | 0.4 s | 7.4 s | 68 MB | 680 MB | 2,000 | 20,000 | 220 KB |
| 5,000 | 16.7 MB | 284 ms | 309 ms | 0.31 ms | 1.8 s | 37 s | 340 MB | 3.4 GB | 10,000 | 100,000 | 1.1 MB |
| 10,000 | 33.4 MB | 542 ms | 2,177 ms | 0.81 ms | 3.6 s | 74 s | 680 MB | 6.8 GB | 20,000 | 200,000 | 2.2 MB |

What this shows:

- **Code paths are linear.** The quality gate now builds one index
  (`registryIndex`) instead of scanning the registry per tool: 542 ms at 10,000
  tools against 2.2 s projected for the old scan. Search folds the text once per
  catalog (`createCatalog`). Lookups are Map based.
- **A page does not carry the registry.** The client receives the definition of
  its own tool (about 3.3 KB), whatever the registry size.
- **The edge check no longer grows.** Previews check the language only
  (`TOOLKIT_LANGS`); unknown slugs 404 because every tool route has
  `dynamicParams = false`. Production still uses an explicit approved list,
  which is empty today.
- **The limit is the number of prerendered files, not the code.** Prerendering
  every tool in every language reaches 100,000 files at 5,000 tools and
  6.8 GB at 10,000.

### Limits of the hosting targets (checked 2026-12-17 in the Cloudflare docs)

| Target | Files per deployment | Per file |
|---|---|---|
| Cloudflare Pages, Free | 20,000 | 25 MiB |
| Cloudflare Pages, paid / Workers static assets (Wrangler 4.34.0 or later) | 100,000 | 25 MiB |
| Sitemap protocol | 50,000 URLs per file | 50 MB |

### Recommendations, in order

1. Prerender only what is **approved and indexable**: today 32 English pages
   (10 Toolkit + 22 approved engine pages). HOLD and BLOCKED pages are preview
   only and are not in a production build or export.
2. With 3 files per page, one static export fits the Free limit up to about
   6,600 pages and the paid limit up to about 33,000 pages. Beyond that, split
   the export per language (one deployment or one asset prefix per language).
3. Beyond about 5,000 tools x languages, render on demand (ISR on Vercel, or a
   Worker that renders from the registry) and prerender only the top pages.
4. Sitemaps: one file per language is enough up to 50,000 tools; the segmented
   sitemap code already splits by language.

## Static export for the Cloudflare migration

`node scripts/finops/export-toolkit.mjs` makes a local, isolated static export of
the Toolkit (no deploy, refuses to run in CI, on Vercel or on Pages). On
2026-12-17 it failed before writing anything, for three reasons, fixed in the
script only (the main build is unchanged):

- `data/publication-registry.json` (imported by `lib/content`) was not copied.
- `app/[lang]/layout.jsx` declares `dynamicParams = true` for Atlas; a static
  export refuses an open dynamic segment. The isolated copy closes it.
- The lab (`/en/toolkit/lab/`) has no params on a production build, which a
  static export refuses; it is preview only and is left out of the export.

Result: 33 pages (hub, 10 Toolkit tools, 22 approved engine pages), 117 files,
4.7 MB, `_headers` with `X-Robots-Tag: noindex, nofollow`. Served from a plain
static server, every page loads with no JavaScript error and no missing asset,
and URL prefill works without a server (`?city=tokyo` sets the target zone to
Asia/Tokyo), because prefill runs in the browser. `artifacts/` and the
temporary export folders are ignored by git.

## Work per new tool and per new page (review of 2026-12-17)

Measured on the work of 2026-12-17: 2 new engine tools (feels-like
temperature, floor area), 31 new localized pages in 5 languages, a German
taxi page, and French and Italian added as Toolkit languages.

| Step | Cost now | Shared or repeated | Automated by |
|---|---|---|---|
| Formula | one pure function in `lib/tools-engine/engines/` | per tool | unit test against published values |
| Page | one declarative entry (inputs, outputs, answer, method, limits, examples, sources, CTAs, related) | per tool | quality gate, quality registry, readiness, coverage matrix |
| UI, result view, currency picker, ECB comparison, FAQ fold, JSON-LD, CTAs, related links, sitemap, hreflang, noindex rules | none | shared by every tool | existing components |
| Formatting (money in its own minor units, numbers, units, dates, durations per language) | none | shared | `formatValue` and `formatLocalized` |
| Localized page | one pack entry per language (text only, no code) | per tool and language | i18n test (completeness, examples compute, assumptions translated), i18n audit (no English left) |
| Edge path list | none | was a hand edit per page | `scripts/tools-engine/edge-paths.mjs` |
| Generated docs | none | regenerated | `build-docs`, `quality-registry`, `readiness`, `coverage-matrix`, illustration manifest |
| Illustration | one subject line | per tool | manifest builder; images need the owner's choice of a free method (no paid generation) |
| Hosting cost | none per tool: static pages, no server, no paid API | | FinOps model |

What still repeats, and what to do about it:

- **Translating the same sentence across tools** (for example the NIST factor
  line in every converter, or the same limits text). Move recurring sentences
  to shared per-language constants; a converter page in a new language is
  then labels, answer and examples only.
- **Hard-coded page counts in tests** guard against accidental loss of pages
  but need an edit for every new localized page. Kept on purpose for now;
  switch to "at least N" if localization outpaces review.
- **A new language** needs the shared strings once (UI, messages, chrome,
  currency words, format words: about 250 strings), then only pack entries.
- **Regulated tools** (taxes, legal rules, health) are the only ones whose
  cost grows with content: each needs a cited official source and a domain
  review (`risk.reviewed`), by design.

Conclusion: the marginal cost of a tool is its formula and its text; the
marginal cost of a localized page is its text. Nothing in the shared layers
grows with the number of tools, and hosting stays static and free up to the
limits in the table above.
