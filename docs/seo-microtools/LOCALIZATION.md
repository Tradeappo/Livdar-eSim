# Localization of the engine tools (2026-12-17)

Code: `lib/tools-engine/i18n/` (packs `de.js`, `es.js`, `pl.js`, `pt.js`,
`asia.js` for ja, id and ko; interface strings and number words `ui.js`;
formatting `format.js`; routing and alternates `index.js`; edge path list
`edge-paths.js`).

## What is localized

26 engine pages in 7 languages (plus the two fuel pages below), each a full translation of an existing English engine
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

## Fuel cost calculator, de and pl (toolkit localization)

The published English tool `road-trip-fuel-cost-calculator` now has two
localized versions, chosen for the measured organic demand in the private
register (Germany and Poland are the two largest fuel calculator markets
measured):

| Language | Localized URL | Start country, currency |
|---|---|---|
| de | `/de/toolkit/spritkostenrechner/` | Deutschland, EUR |
| pl | `/pl/toolkit/kalkulator-paliwa/` | Polska, EUR (PLN selectable) |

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
and the localized slugs in `APPROVED_LOCALIZED_SLUGS`. On previews the English
fuel page shows the en, de, pl and x-default alternates so they can be checked.
One page per language: no country or city variants.

Possible next languages for this tool (measured demand, not started): pt, hu, ro.

## Not localized (remaining work)

- Header, footer, app dock and quick links stay English (Pulse, Areas, Work,
  Stay, Move are product names).
- Regulated, medical and HOLD-only tools are not translated until approved in
  English.

## Checks

`tests/tools-engine-i18n.test.mjs` (11 tests, including the fuel de and pl test): page count and unique slugs,
complete translations, title and description lengths, examples compute in the
page language, formatting per locale, currency defaults, production routes
nothing, preview routes 28, sitemaps and alternates under a simulated
approval, edge path list equal to the packs, no dash variants. Browser check at
390 px on a local preview build: 26 engine pages, the 2 fuel pages and 7 hubs answer 200 with
`lang` set, result shown, noindex, no overflow and no console error.
