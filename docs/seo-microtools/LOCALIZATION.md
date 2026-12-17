# Localization of the engine tools (2026-12-17)

Code: `lib/tools-engine/i18n/` (packs `de.js`, `es.js`, `pl.js`, `pt.js`,
`asia.js` for ja, id and ko; interface strings and number words `ui.js`;
formatting `format.js`; routing and alternates `index.js`; edge path list
`edge-paths.js`).

## What is localized

26 pages in 7 languages, each a full translation of an existing English engine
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

## Not localized (remaining work)

- The published Fuel cost tool (`road-trip-fuel-cost-calculator`) uses its own
  component and registry; localizing it needs that component converted to the
  engine or its own string tables. Deferred; this is the largest measured
  demand among localizable tools.
- Header, footer, app dock and quick links stay English (Pulse, Areas, Work,
  Stay, Move are product names).
- Regulated, medical and HOLD-only tools are not translated until approved in
  English.

## Checks

`tests/tools-engine-i18n.test.mjs` (10 tests): page count and unique slugs,
complete translations, title and description lengths, examples compute in the
page language, formatting per locale, currency defaults, production routes
nothing, preview routes 26, sitemaps and alternates under a simulated
approval, edge path list equal to the packs, no dash variants. Browser check at
390 px on a local preview build: 26 pages and 7 hubs answer 200 with
`lang` set, result shown, noindex, no overflow and no console error.
