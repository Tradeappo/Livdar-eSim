# Localization pipeline (2026-12-20)

One central pipeline builds the localized pages of eligible tools. Nothing is written page by page, no page is made per
country or city, and a localized page is a version of a tool, never a new tool. Every page it builds is HOLD: preview
only, noindex, outside sitemaps and hreflang on production, and `approve.mjs --with-localizations` leaves it out unless
`--include-generated` is given with the owner's explicit decision.

## Rule

The translation memory builds the page of tool T in language L only when the pair `L:T` is listed in
`lib/tools-engine/i18n/auto/eligible.js`. A pair is listed only when all three hold:

1. **Scope.** T is live in English (APPROVED) or a member of Wave 3a, 4 or 5.
2. **Local demand.** A native query with T's exact intent was measured in L's market at or above the
   demand threshold, measured, see seo-data.
   English queries typed in that market, brand or navigational queries and English proxy keywords do not count. The
   figures and their sources stay in the private register (LOCALIZATION_ELIGIBLE_2026-12-20), never in this repository.
3. **Market fit.** T works for that market as it is: no jurisdiction rule it does not implement, no page per country
   or city, a national product keeps its own currency. A tool that first needs a new mode for that market (another
   size system, a grading scale, a preset) is listed in the private table, not built.

Hand-written pages are outside the rule and stay as they are. The converter generator (`auto/convert.js`, 602 pages)
is a separate track that waits for the owner's decision on the conditional converter wave.

## What the generator does

`auto/tm.js` reads the English tool definition and looks every visible string up in the memory of the language
(`i18n/tm/<lang>.js`, keyed by the English text, shared by all tools): name, title, description, H1, intro, labels,
hints, options, result labels, table columns, answer, method, limits, example titles, terms and, when the English page
has them, the questions (FAQ). A page exists only when every string and the localized slug are in the memory and it
passes the checks of a hand-written page; otherwise the pair is reported as pending.

Since 2026-12-20 it also:

- applies market defaults: a place opens on the language's home city or airport (`home-places.js`), a unit switch with
  a metric preset opens on metric, money on the market currency (`locales.js`), plus per pair defaults in
  `MARKET_DEFAULTS` (the size system a reader knows, a destination other than the reader's own zone);
- localizes tools whose results are codes rather than words (sizes, clock times, UTC offsets): `NEUTRAL_TEXT` lists
  those results, and the audit checks every value on every run;
- checks, besides the default run and the worked examples, every choice of the select inputs, and texts an engine
  writes only for inputs no run reaches (`EXTRA_RUNTIME`); a text with a variable part is translated by pattern
  (`patterns.js`).

Numbers, dates, money and units follow the locale registry (`locales.js`, `format.js`). Routing, canonical and the
hreflang cluster come from the existing system (`i18n/index.js`): a generated page joins its tool's cluster on previews
and on production only once approved.

## Commands

```
node scripts/tools-engine/i18n-tm.mjs --export <lang> --out need.json      # strings the eligible pairs still need
node scripts/tools-engine/i18n-tm.mjs --import <lang> done.json            # merge { slugs, strings } into the memory
node scripts/tools-engine/i18n-tm.mjs --runtime && node scripts/tools-engine/i18n-tm.mjs --report
node scripts/tools-engine/i18n-audit.mjs                                    # 0 untranslated strings
node --test tests/tools-engine-i18n-eligible.test.mjs
```

To add a page: add the pair to `ELIGIBLE` (after the private table records the evidence), export, translate with care
(native wording, the language's own number formats), import, rerun the checks and the generated files.

## Pages built by the rule (2026-12-20)

| Language | Tool | Localized slug | Scope |
|---|---|---|---|
| de | dividend-yield-calculator | dividenden-rechner | Wave 3a |
| de | clothing-size-converter | konfektionsgroessen-umrechnen | Wave 3a |
| de | dog-age-calculator | hundejahre-rechner | live |
| de | feels-like-temperature-calculator | gefuehlte-temperatur-berechnen | live |
| es | grams-to-cups-converter | taza-a-gramos | Wave 3a |
| fr | clothing-size-converter | conversion-taille-vetement | Wave 3a |
| fr | deck-calculator | calcul-terrasse-bois | live |
| it | golden-hour-calculator | ora-d-oro | Wave 3a |
| it | clothing-size-converter | conversione-taglie | Wave 3a |
| pt | grams-to-cups-converter | xicara-em-gramas | Wave 3a |
| pt | dog-age-calculator | idade-de-cachorro-em-anos-humanos | live |
| ja | jet-lag-calculator | jisaboke-taisaku | Wave 3a |

12 memory pages, 8 of them new. The other 456 memory pages built on 2026-12-19 for live tools had no recorded local
demand: they are no longer built (they were never approved or published); their strings stay in the memory, so
listing a pair brings its page back at once. `I18N_COVERAGE.md` counts them per language.

## Checks

`tests/tools-engine-i18n-eligible.test.mjs`: no memory page for an unlisted pair; every listed pair has a complete
page and fits the scope and risk rules; the audit finds no untranslated string (terms, questions and text results
included); one localized slug per language, never an English slug; a valid hreflang cluster on previews and nothing
indexable or alternate on production; market defaults and neutral results as declared.
