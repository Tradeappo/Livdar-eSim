# LIVDAR Toolkit: permanent product standards

These standards apply to every Toolkit tool and page, existing and future,
whoever builds it. They come from the owner's instructions of 2026-12-17.

## 1. Strategic relevance (mandatory)

Do not build a tool only because it has search volume. Prioritize tools and
page formats with a direct link to the LIVDAR ecosystem, or an indirect but
natural one:

- Travel & Tourism
- Relocation & Immigration
- Lifestyle & Daily Life
- Cities & Neighborhoods
- Cost of Living
- Jobs & Salaries
- Housing & Real Estate
- Transport & Mobility
- Personal Finance
- Retirement
- Digital Nomads
- Business Travel
- Medical Travel
- Weather & Climate
- Experiences & Entertainment
- International Shopping
- Luxury
- International Education

Every new opportunity is evaluated on eight criteria:

1. Organic traffic potential.
2. SEO difficulty.
3. Strategic relevance to LIVDAR.
4. SEO, GEO and AEO potential.
5. A natural integration with LIVDAR features.
6. Potential to convert visitors into LIVDAR users.
7. Cost to build and maintain.
8. Multilingual and international potential.

- A generic tool is accepted only with significant organic potential and a
  strategic justification that can be shown.
- Never invent an artificial link to LIVDAR to justify a tool.
- A tool with very low relevance stays in HOLD until it has a solid
  justification.
- Built tools are re-evaluated, never deleted automatically.
- There is no artificial cap on tools, languages, markets or page formats.
- The goal is millions of organic visitors who can also benefit from LIVDAR,
  not a larger page count.
- The evaluations themselves hold research figures, so they live in the
  private seo-data repository, never here.

## 2. Currencies (mandatory for every tool with money)

- **Coverage:** every active ISO 4217 fiat currency
  (`lib/tools-engine/currencies.js`, one shared layer).
- **Picker:** search by name in the page language, by code or by symbol,
  popular currencies first (`components/toolkit/CurrencyPicker.jsx`).
- **Default currency (global rule, one function: `initialCurrency` in
  `lib/tools-engine/currencies.js`, used by every engine tool and by the
  hand-built tools through `useInitialCurrency`):**
  1. the reader's explicit choice. It is stored only when the reader picks a
     currency in the picker; changing the page language never writes or
     replaces it;
  2. else, on a localized page, the currency of that page's market
     (`lib/tools-engine/i18n/locales.js`: de, es, fr, it EUR; pl PLN; pt BRL;
     ja JPY; id IDR; ko KRW);
  3. else, on a page with no market (English), the region of the browser
     language;
  4. else the tool's default.

  A currency the tool does not offer is skipped. Every currency stays
  selectable. Exceptions: the fuel cost tool keeps EUR when a country is
  picked, because the bulletin prices are in EUR; the expense split restores
  the currency of the reader's saved trip and starts a new trip in EUR.

  A link that sets the currency overrides all of these. The reader can always
  change it.
- **Formatting:** symbols, decimals and number format come from Intl, per
  currency and per page language.
- **Conversion:** only where a tool needs it, and only through dated
  reference rates with their source and date on screen
  (`lib/tools-engine/data/fx-rates.js`, the ECB euro reference rates,
  refreshed by `scripts/tools-engine/fx-snapshot.mjs`, free, one request).
  - A currency without a published rate is never converted.
  - A rate is never presented as live.
  - No new paid rate API without the owner's approval.
- **Comparison:** a money result can be shown in several currencies at once
  (`components/toolkit/CurrencyCompare.jsx`), closed by default.
- **Currency SEO pages:** only where demand is validated and the page adds
  distinct value. Never mass-generate currency pair pages.

### Three different things: format, relabel, convert

Every money tool must keep these apart, in code and in the words on the page.

| What | Where | What the reader sees |
|---|---|---|
| **Format** an amount in a currency | `formatValue('money', ...)` in `lib/tools-engine/format.js` and `i18n/format.js`; `formatMoney` in `lib/toolkit/money.js` | The currency's own symbol, minor units from Intl (JPY and KRW 0 decimals, KWD 3) and the page locale's separators. No rate involved. |
| **Relabel**: the reader picks another currency for a calculation | `CurrencyPicker` with `pageCurrency` | The inputs are read in the new currency; nothing is converted. When the currency differs from the one the example figures were written in, the picker says so in the page language ("Nothing is converted: replace the example figures with your own"). |
| **Convert** an amount into other currencies | `CurrencyCompare` (closed fold under money results), `convert` in `lib/tools-engine/currencies.js` | Only with a dated reference rate (ECB snapshot, source and date shown). A currency without a rate says "No reference rate", never a guess. Never presented as live or as a bank's rate. |

Audit of 2026-12-17: all 58 engine tools with money outputs have a currency
input and use the central picker; 4 Toolkit tools (fuel, commute, expense
split, rent split) use the same picker. No tool converts silently. Localized
pages in PLN, BRL and JPY that start from example amounts set market defaults
where the English figure would read wrong (salary per hour in pl and ja).

## 3. Every tool page

- The tool comes first. Explanatory content specific to the tool follows: the
  short answer, worked examples, the method, the limits, the sources and the
  Questions fold (FAQPage only for questions visible on the page).
- LIVDAR calls to action sit at the bottom, with contextual internal links.
- The page passes these checks:
  - the quality gate (`lib/tools-engine/quality-gate.js`);
  - the quality registry (`scripts/tools-engine/quality-registry.mjs`);
  - readiness (`scripts/tools-engine/readiness.mjs`);
  - both data gates (`scripts/seo/sensitive-data-check.mjs`,
    `scripts/security/strategic-data-gate.mjs`).
- Financial, tax or regulated figures cite official sources and carry a
  domain review before approval. Medical tools stay blocked.
- No proprietary research reaches the public repository, the bundles or the
  build output (see STRATEGIC_DATA_GATE.md).
- Production publication needs the owner's explicit approval.
