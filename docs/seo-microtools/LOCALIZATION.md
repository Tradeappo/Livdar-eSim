# Localization of the engine tools (2026-12-17)

Code: `lib/tools-engine/i18n/` (packs `de.js`, `es.js`, `pl.js`, `pt.js`,
`asia.js` for ja, id and ko; interface strings and number words `ui.js`;
formatting `format.js`; routing and alternates `index.js`; edge path list
`edge-paths.js`).

## What is localized

26 engine pages in 7 languages (plus the five fuel pages below), each a full translation of an existing English engine
tool (name, title, description, H1, intro, labels, options, outputs, short
answer, method, limits, worked example titles, assumptions, errors and
warnings, CTA text). Numbers, money, dates and plurals use the language's
locale (Intl); the currency defaults to the market's currency when the tool
offers it. Localized slugs follow the measured keyword of the market.

| Language | Market, currency | Pages |
|---|---|---|
| de | Germany, EUR | stundenlohn-rechner, flughafen-in-der-naehe, arbeitstage-rechner, stromkosten-rechner, notendurchschnitt-rechner, mieterhoehung-rechner, flugentfernung-rechner, mietkaution-rechner, umzugsvolumen-rechner, reichweite-rechner, fahrgemeinschaft-kosten-rechner |
| es | Spain, EUR | calculadora-dias-entre-fechas, aeropuerto-mas-cercano |
| pl | Poland, PLN | kalkulator-stawki-godzinowej, najblizsze-lotnisko, kalkulator-czasu-lotu |
| pt | Brazil, BRL | aeroporto-mais-proximo, calculadora-salario-por-hora, calculadora-distancia-entre-cidades, calculadora-caucao-aluguel, calculadora-autonomia-combustivel, calculadora-milhas-aereas |
| ja | Japan, JPY | jisa-keisan, saiyori-no-kuko |
| id | Indonesia, IDR | bandara-terdekat |
| ko | South Korea, KRW | sicha-gyesan |

URL: `/{lang}/toolkit/{localized-slug}/`; hub `/{lang}/toolkit/`. One page per
tool and language: no geographic pages, the reader picks places and values in
the tool.

## Publication rules

- A localized page is routed on previews only (noindex, follow), and on
  production only when `lang:english-slug` is listed in
  `APPROVED_LOCALIZATIONS` (empty) **and** its English tool is APPROVED. The
  same approval must be listed by localized slug in `APPROVED_LOCALIZED_SLUGS`
  (edge list; a test keeps the two in step).
- `lib/routing.js` lets a routed localized page through the market redirect
  (six of the seven languages have no eSIM market, and their paths otherwise
  answer 307 to /en/). On production with no approval nothing changes.
- hreflang alternates (each language plus x-default to English) appear on the
  English and localized pages, and in the sitemap, only for approved
  localizations. English output is unchanged today.
- Sitemap: one `{lang}-toolkit` sitemap per language, only once the language
  has an approved page.

## Fuel cost calculator, de, pl, pt, hu and ro (toolkit localization)

The published English tool `road-trip-fuel-cost-calculator` has five
localized versions, one per market with a measured exact keyword in the
private register (Germany, Poland, Brazil, Hungary, Romania):

| Language | Localized URL | Start country, currency |
|---|---|---|
| de | `/de/toolkit/spritkostenrechner/` | Deutschland, EUR |
| pl | `/pl/toolkit/kalkulator-paliwa/` | Polska, EUR (PLN selectable) |
| pt (Brazil) | `/pt/toolkit/calculadora-de-combustivel/` | own price, BRL, consumption in km/l |
| hu | `/hu/toolkit/uzemanyag-kalkulator/` | Magyarország, EUR (HUF selectable) |
| ro | `/ro/toolkit/calculator-combustibil/` | România, EUR (RON selectable) |

Brazil is not in the EU bulletin: the Brazilian page starts from a price that
the page, the hint and the examples call an example (R$ 6,00) and asks for the
pump price; no Brazilian average is shown or implied. It uses km/l, the unit
used in Brazil (the calculation already supported it), and notes how to use it
for flex cars (petrol or ethanol). `hu` is not a site locale: `/hu/toolkit/`
and the Hungarian page exist only as localized toolkit pages; the layout sets
`lang="hu"` for them and keeps the site chrome in English. Hubs for languages
that have only toolkit pages (hu, ro) take their strings from the fuel pack
(`hubUi`).

Code: `lib/tools-engine/i18n/toolkit-fuel.js` (all page and tool strings),
`components/toolkit/LocalizedToolPage.jsx` (page), `FuelTool({ lang })` (the
same component as English; English output is unchanged), `lib/toolkit/money.js`
(locale aware money and numbers). Prices come from the same EU Weekly Oil
Bulletin file as the English tool; worked examples are computed from it, not
written by hand. Country names come from `Intl.DisplayNames`. Decimal comma is
accepted in inputs. Errors are translated. Analytics receive only the language
and the path, never inputs.

Same rules as the engine pages: preview only, noindex, no sitemap entry and no
hreflang until `de:road-trip-fuel-cost-calculator` and
`pl:road-trip-fuel-cost-calculator` are listed in `APPROVED_LOCALIZATIONS`
and the localized slugs in `APPROVED_LOCALIZED_SLUGS` (same for pt, hu, ro). On previews the English
fuel page shows the en, de, pl, pt, hu, ro and x-default alternates so they can be checked.
One page per language: no country or city variants.

Every measured language of this tool is now localized.

## Interface chrome (header, menu, footer, dock, quick links)

Translated on every localized page in de, es, pl, pt, ja, id, ko, hu and ro
from `lib/tools-engine/i18n/chrome.js`: the menu button, search, the Explore
LIVDAR menu, the footer links, the quick link cards and the dock tabs (Areas,
Work, Stay, Move). Pulse and Walking Tour stay as product names. On a
localized page the Toolkit link goes to the hub of that language and the
privacy and cookie links to the legal pages of that site locale (English for
hu, which is not a site locale). English pages show the same text as before:
a test compares every English string with the previous literals.

## Inputs, results, errors and explanations

Everything a localized page shows is translated, not only the chrome:

- Page fields, method, limits, FAQ, labels, placeholders, hints, suffixes,
  options (except country and currency names, which come from `Intl`), item
  labels and units, headline, stats, table columns, the empty-table text,
  examples, run-time assumptions and warnings.
- Every engine error message (`lib/tools-engine/i18n/messages.js`, 48 codes in
  de, es, pl, pt, ja, id and ko; strings reviewed earlier in `ui.js` take
  precedence over it).
- Number, money, unit and temperature-feel formats per locale
  (`lib/tools-engine/i18n/format.js`, including `qty` and `tempFeel` used by the
  unit converters of batch 5).
- The language list on each page shows every language in its own name
  (`autonym`).

`npm run i18n:audit` renders every localized page with its defaults and
examples and fails on any English string left: 0 on 2026-12-17.
`tests/tools-engine-i18n-audit.test.mjs` runs the same audit in the suite.

## First-wave tools (2026-12-17, sixth pass)

The tools of the proposed first publication waves that have measured demand in
a language the Toolkit already supports got a localized page, with the slug of
the measured keyword (figures in the private register; no new research was
run). Preview only, noindex, not in the sitemap, like every localized page.

| English tool | de | es | pl | pt |
|---|---|---|---|---|
| date-calculator | datumsrechner | calculadora-de-fechas | kalkulator-dat | calculadora-de-datas |
| baggage-size-calculator | handgepaeck-groesse | medidas-equipaje-de-mano | wymiary-bagazu-podrecznego | tamanho-mala-de-mao |
| inflation-calculator | inflationsrechner | calculadora-inflacion | kalkulator-inflacji | calculadora-inflacao |
| sunrise-sunset-calculator | | | wschod-i-zachod-slonca | |
| mortgage-calculator | baufinanzierung-rechner | calculadora-hipoteca | kalkulator-kredytu-hipotecznego | simulador-financiamento-imobiliario |

- The mortgage calculator first gained decreasing payments (equal capital:
  raty malejące, SAC, cuota decreciente) next to equal payments. Brazil uses
  SAC by default (`defaults` in the pack); Poland and Spain keep equal
  payments. Every version now also shows the initial repayment rate
  (anfänglicher Tilgungssatz), the figure German lenders quote; the German
  page asks for the term to full repayment and states that the fixed-rate
  period (Zinsbindung) and the remaining debt are not computed.
- Notice periods: each date page cites the national rule on counting periods
  (BGB 187 and 188, Kodeks cywilny 111 and 112, Código Civil art. 132 in
  Brazil, art. 5 in Spain) as a limit, without applying it.
- New localized formats: dates (`isoDate`), clock times (`clock`) and the
  fit check (`yesNo`).
- Sunrise and sunset in German and Spanish were not made: their measured
  demand is too low (figures in the private register).

Leave accrual, added in the seventh pass from the other session's measured
demand in Polish and Portuguese (figures in the private register): `pl/toolkit/kalkulator-urlopu/` (26 days by
default, hint on the 20 or 26 days of the Kodeks pracy, art. 154) and
`pt/toolkit/calculadora-ferias-proporcionais/` (30 days, CLT art. 130). Both
state how the law rounds (a started month counts as full in Poland, 15 days
or more count as a month in Brazil) and that the tool does not round. The
German travel expense report is not localized: German searches expect
the tax-free meal allowances (Verpflegungspauschalen), which the tool does not
apply.

Total: 45 engine pages and 5 Toolkit pages localized on preview.

## Market defaults (2026-12-17, seventh pass)

A localized page opens on values a reader of that language would type, not on
the London, Barcelona or 40 hour week of the English page. A pack sets them in
`defaults` (by input name); `localizeTool` applies them, then the currency of
the language. Home cities and airports come from one table,
`lib/tools-engine/i18n/home-places.js`, whose entries are the place index's own
records (ids, coordinates, time zones), so a default is always a place the
search returns.

| Page | Default now | Why |
|---|---|---|
| nearest airport, de, es, pl, pt, ja, id | Berlin, Madrid, Warsaw, São Paulo, Tokyo, Jakarta | reader's own city |
| sunrise and sunset, pl | Warsaw | was London |
| flight distance, de, pl, pt | FRA to JFK, WAW to LHR, GRU to LIS | reader's own airport first |
| time zones, ja, ko | to New York | was Tokyo: a zero difference for most readers |
| grade average, de | 1,7 / 2,3 / 1,3 | German scale, 1,0 is best |
| fuel range, pt | 12 km/L | Brazil labels fuel economy in km/L (INMETRO); matches the 420 km of the answer |
| salary, pt | 44 hours a week | legal standard (Constituição Federal, art. 7, XIII), as the answer says |
| salary, pl | 40 zł an hour | the worked example of the answer (83 200 zł a year) |

Interest rates and prices are not set per market: they would be a claim about
current market levels, which the pages do not make.

`tests/tools-engine-home-places.test.mjs` (8 tests): every home place and every
place default of an English tool matches the place index exactly (this found
and fixed "John F Kennedy" against the index's "John F. Kennedy"), localized
pages open on the home place and compute, and the pt and pl defaults match
their own worked examples.

## Central generator (2026-12-19)

Localized pages are no longer written one by one where a family can be described once. `lib/tools-engine/i18n/auto/` builds them from three parts:

- a glossary (`units-glossary.js`): every unit of the converter family, named once in each of the 9 languages (de, fr, es, it, pt, pl, id, ja, ko), plus the dimension labels; ja and ko add a romanized slug token;
- sentence templates per language (`convert.js`): name, slug, title, description, H1, intro, labels, options, results, worked answer, method, limits and example titles;
- the engine's own unit table: every factor and every worked example in the text is computed from it and formatted with Intl for the language, so a page cannot state a number the engine does not use.

`auto/index.js` merges the generated entries under the hand-written packs (`client.js`). Rules: a hand-written entry for the same tool and language wins; a generated slug already used in the language is skipped (none today); hubs, the universal converter and specs with extra method lines are not generated (listed in `AUTO_SKIPPED`).

Update, 26 December 2026: the converter pages were checked one by one for local need. 28 pairs (de 11, pl 5, fr 3, it 3, pt 3, ja 2, es 1) moved to hand-written pages in `i18n/families/convert-local.js`: address, title, default unit and examples follow the way the market asks ("mm in cm", "kW na KM"), and the German pound page explains 500 g against 453.59 g. The 574 generated pages left stay in preview as HOLD: no local search was measured for them, or a published page of the language already answers the question (feet to cm in German, Spanish and French). `approve.mjs` now leaves them out even with `--include-generated`; it takes `--include-unmeasured` too. The generated horsepower page starts from the metric horsepower (ch, CV, cv, KM, PS) outside English.

Update, 28 December 2026: the questions of `faq-tools.js` (audit wave 14) are translated for every memory page that has them, in German, Spanish, French, Italian, Portuguese, Polish and Japanese. Only the French deck page goes without (`FAQ_SKIP` in `i18n/auto/eligible.js`: its questions work in feet and inches). Two texts follow the market default instead of the English one: the stair questions in Italian and Polish (centimetres) and the tie rule of the winning percentage in Japanese. A tool that gains questions later needs them translated the same way (`i18n-tm.mjs --export <lang>`, then `--import`).

Result: every one of the 58 pair converters has a page in all 9 languages: 19 hand-written, 503 generated. Generated pages are marked `generated: 'convert'` in `LOCALIZED_PAGES`. They are HOLD like every localized page: preview only, noindex, outside sitemaps and hreflang. `approve.mjs --with-localizations` leaves them out unless `--include-generated` is given, so generated text is approved by the owner explicitly, never as a side effect. A translation is not a tool: the tool count does not change.

To add a family: write a generator `(spec, lang) => entry | null` in `auto/`, list it in `GENERATORS`, and extend the glossary. To add a language: one glossary column and one template block. Checks: `tests/tools-engine-i18n-auto.test.mjs` (glossary coverage, engine numbers, precedence, no approval), the i18n completeness tests and `scripts/tools-engine/i18n-audit.mjs` (0 untranslated strings).

## Not localized (remaining work)

- Regulated, medical and HOLD-only tools are not translated until approved in
  English.

## Checks

`tests/tools-engine-i18n.test.mjs` (11 tests, including the fuel de and pl test): page count and unique slugs,
complete translations, title and description lengths, examples compute in the
page language, formatting per locale, currency defaults, production routes
nothing, preview routes 31, sitemaps and alternates under a simulated
approval, edge path list equal to the packs, no dash variants. Browser check at
390 px on a local preview build: 26 engine pages, the 5 fuel pages and 9 hubs answer 200 with
`lang` set, result shown, noindex, no overflow and no console error.

## Translation memory (2026-12-19)

Since 2026-12-20 the memory builds a page only for the pairs listed in `lib/tools-engine/i18n/auto/eligible.js` (measured
local demand, scope and market fit); see `LOCALIZATION_PIPELINE.md`. The text below describes the mechanism.

The second central generator covers every family, not only converters. `lib/tools-engine/i18n/auto/tm.js` reads the English
strings of a tool definition (name, title, description, intro, labels, hints, options, result labels, table columns, answer,
method, limits, example titles, terms) and looks each one up in one memory per language, `lib/tools-engine/i18n/tm/<lang>.js`,
keyed by the English text. A string shared by many tools is translated once. A page exists only when every string and the slug
are in the memory and the page passes the checks of a hand-written page (title ends with `| LIVDAR` and is at most 75
characters, description 50 to 175, valid slug, same number of method and limit lines); otherwise the tool is listed in
`TM_PENDING` with the reason. Tools whose engine writes English sentences into the result (outputs of format `text`) stay with
hand-written packs. BLOCKED tools are never localized.

Order of precedence for a tool and a language: hand-written pack, then the converter generator, then the memory.

Pipeline, no page-by-page work:

```
node scripts/tools-engine/i18n-tm.mjs --export de --scope approved --out de.json   # what the memory still needs
node scripts/tools-engine/i18n-tm.mjs --import de de.out.json                      # merge { slugs, strings }
node scripts/tools-engine/i18n-tm.mjs --report                                     # I18N_COVERAGE.md
```

Memory pages are marked `generated: 'tm'` and are HOLD; `approve.mjs` leaves generated pages out unless `--include-generated`.
A localized page is a version of a tool, never a new tool.

Ambiguous English strings: a memory key `<enSlug>::<English>` translates that string for one tool only
(German "Length" is "Länge" for a room and "Dauer" for a booking in `itinerary-overlap-checker`).
Words that are correctly the same in one language only ("Date" in French, "Markup" in Spanish and
Portuguese) are listed per language in `KEEP_LANG` in `i18n/audit.js`, so other languages are still audited.
Status on 2026-12-19: de, es, fr, pl and pt memories cover every APPROVED tool whose engine does not write
English text (see `I18N_COVERAGE.md`); it, id, ja and ko follow through the same `--export`/`--import` flow.
