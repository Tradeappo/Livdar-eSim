# Localization pipeline (2026-12-26)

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
- since 2026-12-26, translates results an engine writes as text (the steps of a calculation, a verdict): `RESULT_TEXT`
  lists those tools. A formula keeps its signs and gets the reader's number separators; a sentence is looked up by its
  template, where every number is a mark ({1}, {2}), so one entry answers for every input (`i18n/result-text.js`).
  `--runtime` collects the templates over many inputs, a page exists only when all of them are translated, and the
  page ships only its own tool's texts to the browser;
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

## Pages built by the rule (2026-12-26)

177 more memory pages, all live in English, all HOLD. A pair was left out when the language already has a hand-written
page for the same intent (a room area page next to the area calculator in Italian and Portuguese, a cylinder and tank
page in French), when the tool first needs a mode for that market, or when its subject is regulated there.

| Language | Pages | English tool (localized slug) |
|---|---|---|
| de | 30 | area-calculator (flaechenrechner), circle-calculator (kreisrechner), cuboid-calculator (quader-volumen-berechnen), cylinder-volume-calculator (zylinder-volumen-berechnen), density-calculator (dichte-berechnen), driving-time-calculator (fahrzeit-berechnen), ev-range-calculator (e-auto-reichweite-rechner), fraction-calculator (bruchrechner), free-fall-calculator (freier-fall-rechner), heating-cost-calculator (heizkosten-rechner), length-converter (laengeneinheiten-umrechnen), net-worth-calculator (nettovermoegen-berechnen), perimeter-calculator (umfang-berechnen), random-letter-generator (buchstaben-generator), random-number-generator (zufallszahlen-generator), ratio-calculator (dreisatz-verhaeltnis-rechner), rental-yield-calculator (mietrendite-rechner), right-triangle-calculator (hypotenuse-berechnen), savings-goal-calculator (sparziel-rechner), scale-calculator (massstabsrechner), slope-calculator (steigung-berechnen), square-root-calculator (wurzelrechner), standard-deviation-calculator (standardabweichung-berechnen), three-phase-current-calculator (drehstrom-rechner), time-unit-converter (zeiteinheiten-umrechnen), trapezoid-area-calculator (trapez-flaeche-berechnen), triangle-calculator (dreiecksrechner), unit-converter (einheiten-umrechner), voltage-divider-calculator (spannungsteiler-rechner), volume-converter (volumeneinheiten-umrechnen) |
| es | 24 | average-velocity-calculator (calculadora-de-velocidad-media), circle-calculator (calculadora-de-circunferencia), cuboid-calculator (volumen-de-un-prisma-rectangular), cylinder-volume-calculator (volumen-de-un-cilindro), data-size-converter (mb-a-gb), dew-point-calculator (calcular-punto-de-rocio), gcf-lcm-calculator (calculadora-de-mcd-y-mcm), length-converter (conversor-de-medidas), log-calculator (calculadora-de-logaritmos), mean-median-mode-calculator (calculadora-de-media-mediana-y-moda), perimeter-calculator (calculadora-de-perimetros), ratio-calculator (regla-de-3), right-triangle-calculator (calcular-hipotenusa), roi-calculator (calculadora-roi), scale-calculator (calculadora-de-escalas), shoe-size-converter (conversor-tallas-zapatos), simple-interest-calculator (calculadora-interes-simple), sphere-volume-calculator (volumen-de-una-esfera), square-root-calculator (calculadora-de-raiz-cuadrada), taxi-fare-calculator (calcular-precio-taxi), time-unit-converter (minutos-a-horas), trapezoid-area-calculator (area-de-un-trapecio), triangle-calculator (area-de-un-triangulo), unit-converter (conversor-de-unidades) |
| pl | 34 | area-calculator (kalkulator-pola-powierzchni), attendance-percentage-calculator (kalkulator-frekwencji), cat-age-calculator (wiek-kota-kalkulator), chinese-zodiac-calculator (chinski-zodiak), circle-calculator (pole-kola-kalkulator), cuboid-calculator (objetosc-prostopadloscianu-kalkulator), cylinder-volume-calculator (objetosc-walca-kalkulator), data-size-converter (mb-na-gb), density-calculator (kalkulator-gestosci), exponent-calculator (kalkulator-poteg), gcf-lcm-calculator (kalkulator-nww-i-nwd), heating-cost-calculator (kalkulator-kosztow-ogrzewania), log-calculator (kalkulator-logarytmow), margin-calculator (kalkulator-marzy), mean-median-mode-calculator (kalkulator-mediany-i-sredniej), number-to-million-converter (miliony-miliardy-biliony), one-rep-max-calculator (kalkulator-1rm), random-letter-generator (losowanie-liter), random-number-generator (losowanie-liczb), ratio-calculator (kalkulator-proporcji), right-triangle-calculator (kalkulator-trojkata-prostokatnego), roi-calculator (kalkulator-roi), savings-goal-calculator (kalkulator-oszczedzania-na-cel), scale-calculator (kalkulator-skali), shoe-size-converter (przelicznik-rozmiarow-butow), simple-interest-calculator (kalkulator-odsetek-prostych), sphere-volume-calculator (objetosc-kuli-kalkulator), square-root-calculator (kalkulator-pierwiastkow), stair-calculator (kalkulator-schodow), standard-deviation-calculator (kalkulator-odchylenia-standardowego), taxi-fare-calculator (kalkulator-ceny-taksowki), time-unit-converter (przelicznik-jednostek-czasu), trapezoid-area-calculator (pole-trapezu-kalkulator), triangle-calculator (kalkulator-trojkata) |
| pt | 22 | average-velocity-calculator (calculadora-de-velocidade-media), circle-calculator (area-do-circulo), cylinder-volume-calculator (volume-do-cilindro), density-calculator (calculadora-de-densidade), driving-time-calculator (calculadora-tempo-de-viagem-de-carro), fraction-calculator (calculadora-de-fracao), gcf-lcm-calculator (calculadora-mmc-e-mdc), leap-year-checker (ano-bissexto), log-calculator (calculadora-de-logaritmo), margin-calculator (calculadora-de-margem-e-markup), mean-median-mode-calculator (calculadora-media-moda-e-mediana), number-to-million-converter (milhao-bilhao-trilhao), perimeter-calculator (calculadora-de-perimetro), poupanca-calculator (rendimento-da-poupanca), right-triangle-calculator (calcular-hipotenusa), scale-calculator (calculadora-de-escala), shoe-size-converter (conversor-tamanho-de-calcado), square-root-calculator (calculadora-de-raiz-quadrada), tesouro-direto-calculator (simulador-tesouro-direto), trapezoid-area-calculator (area-do-trapezio), triangle-calculator (area-do-triangulo), unit-converter (conversor-de-medidas) |
| ja | 22 | circle-calculator (en-no-menseki), cylinder-volume-calculator (enchu-no-taiseki), data-size-converter (mb-gb-kansan), earned-run-average-calculator (bogyoritsu-keisan), exponent-calculator (bekijo-keisan), feels-like-temperature-calculator (taikan-ondo-keisan), gcf-lcm-calculator (saisho-kobaisu-saidai-koyakusu), log-calculator (taisu-keisan), mean-median-mode-calculator (heikin-chuoti-saihinchi), random-number-generator (ransu-jenereta), right-triangle-calculator (chokkaku-sankakukei-keisan), shoe-size-converter (kutsu-saizu-kansan), speed-distance-time-calculator (hayasa-kyori-jikan-keisan), square-root-calculator (ruto-keisan), time-calculator (jikan-keisan), time-unit-converter (jikan-tani-kansan), trapezoid-area-calculator (daikei-no-menseki), triangle-calculator (sankakukei-keisan), unit-converter (tani-kansan), unit-price-calculator (tanka-keisan), voltage-divider-calculator (bunatsu-keisan), winning-percentage-calculator (shoritsu-keisan) |
| id | 2 | simple-interest-calculator (kalkulator-bunga-tunggal), time-calculator (kalkulator-waktu) |
| ko | 1 | shoe-size-converter (sinbal-saijeu-byeonhwan) |
| fr | 19 | area-calculator (calcul-aire), circle-calculator (calcul-circonference-cercle), cuboid-calculator (calcul-volume-pave-droit), data-size-converter (mo-en-go), density-calculator (calcul-masse-volumique), driving-time-calculator (calcul-temps-de-trajet-voiture), length-converter (convertisseur-de-longueur), perimeter-calculator (calcul-perimetre), rental-yield-calculator (calcul-rentabilite-locative), right-triangle-calculator (calcul-triangle-rectangle), scale-calculator (calculateur-d-echelle), shoe-size-converter (convertisseur-pointure), sphere-volume-calculator (calcul-volume-sphere), taxi-fare-calculator (prix-course-taxi), tile-calculator (calcul-carrelage), time-unit-converter (secondes-en-minutes), trapezoid-area-calculator (calcul-surface-trapeze), triangle-calculator (calcul-aire-triangle), volume-converter (convertisseur-de-volume) |
| it | 23 | average-velocity-calculator (calcolo-velocita-media), circle-calculator (calcolo-area-cerchio), cuboid-calculator (calcolo-volume-parallelepipedo), cylinder-volume-calculator (calcolo-volume-cilindro), density-calculator (calcolo-densita), driving-time-calculator (calcolo-tempo-di-guida), gcf-lcm-calculator (calcolo-mcm-e-mcd), margin-calculator (calcolo-margine-ricarico), mean-median-mode-calculator (calcolo-media-mediana-e-moda), number-to-million-converter (milioni-miliardi-convertitore), perimeter-calculator (calcolo-perimetro), random-number-generator (generatore-numeri-casuali), right-triangle-calculator (calcolo-ipotenusa), slope-calculator (calcolo-pendenza-retta), sphere-volume-calculator (calcolo-volume-sfera), square-root-calculator (calcolo-radice-quadrata), stair-calculator (calcolo-scale), taxi-fare-calculator (calcolo-tariffa-taxi), tile-calculator (calcolo-piastrelle), time-unit-converter (minuti-in-ore), trapezoid-area-calculator (calcolo-area-trapezio), unit-converter (convertitore-di-misure), unit-price-calculator (calcolo-prezzo-al-kg) |

## Checks

`tests/tools-engine-i18n-eligible.test.mjs`: no memory page for an unlisted pair; every listed pair has a complete
page and fits the scope and risk rules; the audit finds no untranslated string (terms, questions and text results
included); one localized slug per language, never an English slug; a valid hreflang cluster on previews and nothing
indexable or alternate on production; market defaults and neutral results as declared. `tests/tools-engine-i18n-result-text.test.mjs`: every
text result of these pages is translated, also for inputs the collector does not use, and keeps its numbers.
