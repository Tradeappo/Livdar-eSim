# Holiday entitlement calculator: technical source review (2026-12-18)

Tool: `holiday-entitlement-calculator` (K0014), riskClass `regulated`, status
**HOLD**. Engine: `holidayEntitlement` in `lib/tools-engine/engines/batch13.js`.
Regression tests: `tests/tools-engine-holiday-review.test.mjs` (one block per
jurisdiction).

**This is a technical review against official sources. It is not legal advice
and not a qualified legal review.** The owner's approval of this document is
not professional legal validation. `domainReview` stays unset, so the quality
gate check `risk.reviewed` keeps failing and the tool stays HOLD. Recording a
qualified legal review (an employment lawyer or an equivalent professional for
each country) is what unblocks it.

## How the sources were read

Each source was read from an official government or legislation site on
2026-12-18. "Verified" means the text was read that day. "Not re-verified"
means the official site could not be read from this environment, so the rule
rests on earlier work and must be checked by the legal reviewer.

| Country | Source | Read on 2026-12-18 | Date shown by the source |
|---|---|---|---|
| UK (GB) | gov.uk/holiday-entitlement-rights, /calculate-leave-entitlement, /taking-holiday-before-leaving-a-job | Verified | No date shown |
| UK (NI) | nidirect.gov.uk/articles/holiday-entitlements | Verified | No date shown |
| Germany | gesetze-im-internet.de: BUrlG § 5 and § 7 | Verified | No date shown |
| Germany | BUrlG § 3 (24 Werktage), § 4 (Wartezeit), § 13 | **Not re-verified**: the site answered 503 and reset connections | |
| Germany | JArbSchG § 19, SGB IX § 208 | Verified | No date shown |
| France | service-public.gouv.fr F2258 (congés payés, secteur privé) | Verified | "Vérifié le 30 avril 2026" |
| France | Code du travail L3141-3 to L3141-7 on Légifrance | **Not re-verified**: Légifrance answered 403 | |
| Spain | BOE, Estatuto de los Trabajadores (RDL 2/2015), art. 38.1 and 12.4.d | Verified | Consolidated text updated 25/11/2026; art. 12 in force from 19/11/2026 |
| Poland | Kodeks pracy (ISAP), art. 154, 155, 155¹, 155² | **Not re-verified**: ISAP served a human verification page | |

## Rules checked, per country

### United Kingdom (Great Britain and Northern Ireland)

| Rule | Engine | Source | Status |
|---|---|---|---|
| Statutory minimum 5.6 weeks | 5.6 x days a week | gov.uk: "legally entitled to 5.6 weeks' paid holiday a year"; nidirect: "a minimum of 5.6 weeks" | Matches |
| Cap of 28 days | min(5.6 x days, 28) | gov.uk: "limited to 28 days" | Matches |
| Part time | 3 days a week gives 16.8 | gov.uk: "3 days a week ... at least 16.8 days"; nidirect: 4 days gives 22.4 | Matches |
| Bank holidays | Can be included, stated in the assumption | gov.uk: employers "can choose to include bank holidays"; nidirect: they "can be included in your minimum entitlement" | Matches |
| Starting part way through the year | 1/12 a month, rounded **up to the nearest half day** | gov.uk worked example: 28 / 12 = 2.33, "rounding up to the nearest half day" | **Changed in this review** (was rounded to 0.1 day) |
| Leaving part way through the year | Same share of the year | gov.uk: depends on "how much of the leave year has passed"; no rounding rule stated | Approximation, noted |
| Irregular hours and part year workers | Not calculated; the assumption names the 12.07% accrual | gov.uk: "12.07% of the hours they worked in a pay period", rounded up from 0.5 hour; for leave years that began on or after 1 April 2024 | Limitation, stated |
| Northern Ireland | Same calculation | nidirect: 5.6 weeks, bank holidays may be included; the 12.07% rule is not stated for NI | Limitation, stated |

### Germany

| Rule | Engine | Source | Status |
|---|---|---|---|
| 24 Werktage on a 6 day week | 24 x days / 6 (20 on 5 days) | BUrlG § 3 | Not re-verified (see above) |
| Part year | Full leave from 7 months in the year; 1/12 a full month up to 6 | BUrlG § 5 (1) a to c, read in full: 1/12 per full month when the waiting period is not met in the year, when leaving before it, or when leaving in the first half of the year after it | Matches (fixed before this review) |
| Rounding | Half a day or more rounds up; a smaller fraction is kept, not rounded down | BUrlG § 5 (2): "Bruchteile von Urlaubstagen, die mindestens einen halben Tag ergeben, sind auf volle Urlaubstage aufzurunden" | Matches |
| Young workers | Not calculated; limits name the special rule | JArbSchG § 19 (2): at least 30, 27 or 25 Werktage under 16, 17 or 18 | Limitation, stated |
| Severely disabled workers | Not calculated; limits name the special rule | SGB IX § 208: 5 extra working days, pro rata 1/12 a month | Limitation, stated |
| Carry over | Not calculated | BUrlG § 7 (3) | Out of scope |

### France

| Rule | Engine | Source | Status |
|---|---|---|---|
| 2.5 jours ouvrables a month, 30 a year | min(ceil(2.5 x months), 30) | F2258: 2.5 jours ouvrables per month of effective work, "30 jours ouvrables (5 semaines)" | Matches |
| Rounding up to a whole day | ceil | F2258: "portée au nombre entier immédiatement supérieur", 12.5 gives 13 | Matches |
| Jours ouvrés | ceil(ouvrables x 5 / 6) | F2258: an ouvrés count must give "des droits ... au moins égaux" to the ouvrables count | Matches (never below) |
| Part time | Same as full time (days a week and share ignored) | F2258: "à temps plein ou à temps partiel ... 2,5 jours ouvrables par mois" | Matches |
| Reference period | Months worked, whatever the period | F2258: 1 June to 31 May unless an agreement sets another (1 April for caisse sectors) | Limitation, stated |
| Sick leave accrual | Not calculated | F2258: 2 jours ouvrables a month, 24 a year, for non professional illness | Limitation, stated in the tool limits |

### Spain

| Rule | Engine | Source | Status |
|---|---|---|---|
| At least 30 calendar days | 30 | ET art. 38.1: "En ningún caso la duración será inferior a treinta días naturales" | Matches |
| Not replaceable by money | Stated | ET art. 38.1: "no sustituible por compensación económica" | Matches |
| Part time | Same 30 calendar days | ET art. 12.4.d: "los mismos derechos que los trabajadores a tiempo completo" | Matches |
| Part year | 30 x months / 12 | Not in art. 38: proportional leave on starting or leaving is practice and case law | **Practice, not statute**: the legal reviewer must confirm |
| Working days | 30 x days a week / 7 (21.4 on 5 days) | Approximation; the assumption says "about 22 working days" | Approximation, stated |

### Poland

| Rule | Engine | Source | Status |
|---|---|---|---|
| 20 days under 10 years, 26 from 10 years | By years of service | Kodeks pracy art. 154 § 1 | Not re-verified |
| School years count toward service | Input "years of service including school" | Art. 155 | Not re-verified |
| Part time | ceil(full x share) | Art. 154 § 2: proportional, an incomplete day rounded up | Not re-verified (fixed: the full year figure now follows the share) |
| Part year | ceil(full x months / 12) | Art. 155¹: 1/12 a month, an incomplete month rounded up | Not re-verified |
| First job | Not calculated separately | Art. 153: 1/12 after each month in the first calendar year | Limitation, stated in the tool limits |

## Assumptions the tool states

- The result is the statutory minimum. Contracts and collective agreements often
  give more; the "contract days" input lets the reader enter that.
- Months are whole months of employment in the leave year (calendar year in
  Germany and Poland, the employer's leave year in the UK, the reference period
  in France).
- Public holidays: included in the UK minimum only if the employer chooses;
  elsewhere they are not part of the leave and are not added or subtracted.

## What must happen before publication

1. A qualified legal review per country, recorded in this file with the
   reviewer, the date and any changes. Only then may `domainReview: true` be set.
2. The rows marked "Not re-verified" read again from the official text.
3. A yearly re-check of each source (UK leave year rules changed in 2024,
   French sick leave rules in 2024).
