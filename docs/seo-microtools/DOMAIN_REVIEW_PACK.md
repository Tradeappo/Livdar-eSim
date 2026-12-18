# Domain review pack: regulated tools (2026-12-18)

This pack is for the reviewer who records the domain review of the eight tools
with `riskClass: 'regulated'`. Each section lists what the tool computes, every
rule value it uses, the official source and whether the value matches it as
read on 2026-12-18, test cases run through the real engine (`runTool`, the same
path the page uses), and the questions only a reviewer can settle.

Rules for this pack: only official sources were used (EUR-Lex texts through the
EU Publications Office, the Official Journal copy on BOE, legislation.gov.uk,
GOV.UK, eCFR, gesetze-im-internet.de, BOE, service-public.gouv.fr, the Sejm ELI
API, the Council register copy of the Schengen Handbook, the UK Civil Aviation
Authority, oesterreich.gv.at, douane.gouv.fr). The first pass changed no code
and reported four tools as NEEDS_FIX; the second pass the same day fixed them
in code (section "Fixes applied" at the end). The per-tool sections keep the
first-pass findings, marked as fixed, so the reviewer can see what changed.

What this pack does not do: it is a technical check against official texts, not
legal advice. Signing a section here is the human decision that the quality
gate check `risk.reviewed` waits for (`domainReview: true` in the tool
definition). The two `riskClass: 'health'` tools (T0231
medical-travel-budget-planner, T0253 treatment-quote-comparison) are BLOCKED
and outside this pack.

## Summary

| Tool | Rule values matched | Engine test cases matched | Mismatches | Verdict |
|---|---|---|---|---|
| T0062 mileage-reimbursement-calculator | n/a (no rule values; rate entered by the reader) | 5 / 5 | 0 | READY_FOR_SIGNOFF |
| T0182 per-diem-calculator | n/a (no rule values); formula reproduces US FTR and German EStG patterns | 6 / 6 | 0 | READY_FOR_SIGNOFF |
| T0025 flight-delay-compensation-calculator | 13 / 13 after the fix | 16 / 16 after the fix | 0 (3 fixed) | READY_FOR_SIGNOFF (fixed 2026-12-18: delay reduction per Sturgeon para. 63 and amended Art. 7(2)(b); short-notice cancellation exemptions in the limits) |
| T0203 passport-validity-checker | 3 / 3 after the fix | 9 / 9 after the fix, including the Schengen Handbook worked example | 0 (1 fixed) | READY_FOR_SIGNOFF (fixed: optional entry date; 10 years counted to the day of entry) |
| T0223 eu-duty-free-allowance-checker | 10 / 10 after the fix | 11 / 11 after the fix | 0 (1 fixed) | READY_FOR_SIGNOFF (fixed: under 15 limit DE 175, AT 150, FR 150 from national texts; other countries keep the 150 floor and the limits say so) |
| T0224 cash-declaration-checker | 4 / 4 | 6 / 6 | 0 | READY_FOR_SIGNOFF |
| T0332 baggage-claim-deadline-calculator | 5 / 5 after the fix | 7 / 7 after the fix | 0 (2 fixed) | READY_FOR_SIGNOFF (fixed: separate flight arrival date; 2 years from arrival; no "lost" date for a delivered bag) |
| K0014 holiday-entitlement-calculator | 14 / 14 | 16 / 16 | 0 | READY_FOR_SIGNOFF (technical; Spanish note reworded to match the 21.4 working days shown); the qualified legal review per country required by HOLIDAY_ENTITLEMENT_REVIEW.md still applies |

Quality gate state for all eight (run 2026-12-18 with `checkTool`, after the
fixes): every check passes except `risk.reviewed`; status HOLD; `domainReview`
not set. READY_FOR_SIGNOFF means the technical check found nothing left to fix;
the sign-off itself is a person's decision.

Note on the earlier check: `REGULATED_SOURCES_VERIFICATION.md` (2026-12-17),
row 3, confirms the delay rule but does not mention the 50% reduction for
delays that CJEU C-402/07 Sturgeon, para. 63, reads into Article 7(2)(c). The
flight mismatches below came from that gap.

---

## 1. T0062 Mileage reimbursement calculator

- Definition: `lib/tools-engine/tools.js` from line 439 (id at line 440; the file has uncommitted edits by other work, so lines may move). Engine:
  `mileage` in `lib/tools-engine/engines/money.js` line 123 (engine group
  MOBILITY_COST).
- Purpose: total a business mileage claim at a rate the reader enters.
- Formula: reimbursement = distance per trip x trips x rate; total distance =
  distance x trips (rounded to 2 and 1 decimals).

### Rule table

| Rule | Value in code | Official value | Source | Match |
|---|---|---|---|---|
| Official mileage rate | none: the reader enters it; default 0.30 is an input example, not presented as an official rate | not applicable | none cited (`sourceIds: []`) | n/a |

Context for the reviewer (not used by the tool): German federal travel law sets
20 cent a km for a private car (BRKG § 5(1), gesetze-im-internet.de/brkg_2005/__5.html,
read 2026-12-18). The default 0.30 is therefore not the BRKG rate and is not
claimed as any official rate.

### Test cases

| Input | Engine output | Expected | Match |
|---|---|---|---|
| 40 km, 10 trips, 0.30 (default and page example) | total 120.00, distance 400 | 120.00, 400 | yes |
| 250 km, 1 trip, 0.30 (answer text) | 75.00 | 75.00 | yes |
| 0 km, 5 trips | 0.00 | 0.00 | yes |
| trips 0 | error below_min (trips) | rejected | yes |
| distance -5 | error below_min (distance) | rejected | yes |

### Disclaimer and limits check

- Limits: "No official rate is filled in: rates differ by country, vehicle and
  year." Present.
- No "not tax advice" line. The tool does not say whether the amount is
  tax-free. Low risk because nothing official is claimed.

### Open questions for the reviewer

1. Keep `riskClass: 'regulated'` (and the HOLD) for a tool that holds no rule,
   or reclassify it as `low`? That is an owner decision; this pack does not
   change it.
2. Add a limits line "Whether the claim is tax-free depends on the tax rules
   where you work; this is not tax advice"?
3. Is a default rate of 0.30 acceptable, given it can be read as a German rate
   (the German federal rate is 0.20)?

Reviewed by ____ on ____; decision ____

---

## 2. T0182 Per diem calculator

- Definition: `lib/tools-engine/tools.js` from line 509 (id at line 510). Engine: `perDiem`
  in `lib/tools-engine/engines/money.js` line 157 (BUDGET).
- Purpose: total a daily allowance with reduced first and last travel days.
- Formula: total = rate x (days - partialDays) + rate x partialFactor x
  partialDays; partialDays > days is rejected.

### Rule table

| Rule | Value in code | Official value | Source | Match |
|---|---|---|---|---|
| Daily rate | none: reader enters it (default 60) | not applicable | none cited | n/a |
| Reduced share for travel days | reader enters it (default 0.75) | US federal travel: 75% of the M&IE rate on the first and last day of travel of 24 h or more | 41 CFR 301-11.20(a), eCFR up to date as of 2026-12-16: https://www.ecfr.gov/current/title-41/subtitle-F/chapter-301/subchapter-B/part-301-11/subpart-B/section-301-11.20 | default consistent (not claimed) |
| Reduced share (Germany, for comparison) | user input | 28 EUR a full day, 14 EUR on arrival and departure days (50%) | EStG § 9(4a), https://www.gesetze-im-internet.de/estg/__9.html | formula reproduces it with factor 0.5 |

### Test cases

| Input | Engine output | Expected | Match |
|---|---|---|---|
| 5 days, 60, 2 travel days at 0.75 (default, page example) | 270.00 | 3 x 60 + 2 x 45 = 270.00 | yes |
| 5 days, 50, 2 at 0.75 (answer text) | 225.00 | 225.00 | yes |
| 3 days, M&IE 80, 2 at 0.75 (41 CFR 301-11.20(a) pattern) | 200.00 | 80 + 2 x 60 = 200.00 | yes |
| 3 days, 28, 2 at 0.5 (EStG § 9(4a): 28 / 14 / 14) | 56.00 | 56.00 | yes |
| 1 day, 28, 1 at 0.5 (EStG single day > 8 h: 14) | 14.00 | 14.00 | yes |
| 1 day, 2 travel days | error above_max (partialDays) | rejected | yes |

### Disclaimer and limits check

- Limits: "No official per diem rate is filled in: they are set by employers
  and tax authorities by destination and year." Present.
- Not stated: in the US federal system the per diem is lodging plus M&IE and
  the 75% applies to M&IE only (41 CFR 301-11.20(a)); the tool applies the
  factor to the whole rate it is given.

### Open questions for the reviewer

1. Add a limits line that the reduced share often applies to meals only
   (US M&IE), so readers should enter the meal rate, not lodging plus meals?
2. Add "not tax advice" as for the mileage tool?
3. Same reclassification question as T0062.

Reviewed by ____ on ____; decision ____

---

## 3. T0025 Flight delay compensation calculator

- Definition: `lib/tools-engine/tools-batch4.js` lines 255 to 278. Engine:
  `flightCompensation` in `lib/tools-engine/engines/plan2.js` lines 137 to 157
  (RULES_CITED). Warning text: `lib/tools-engine/format.js` line 174 and
  `lib/tools-engine/i18n/messages.js` (8 languages).
- Purpose: EU261 / UK261 fixed compensation by distance for an arrival delay,
  a cancellation or denied boarding, with the 50% reduction and the EU
  amendment from 23 October 2027.
- Formula: km = great-circle distance; band 0 if km <= 1500, band 1 if km <=
  3500 or (EU and intra-EU), else band 2; amount = table[regime][band]; delay:
  0 if delay < 3 h (from 2027-10-23: <= 3 h); cancelled/denied with a reroute
  arriving within 2/3/4 h by band (from 2027-10-23: band 2 within 4 h only):
  half.

### Rule table

| # | Rule | Value in code | Official value | Source | Match |
|---|---|---|---|---|---|
| 1 | EU amounts | 250 / 400 / 600 EUR (plan2.js 139) | 250 / 400 / 600 EUR | Reg. (EC) 261/2004 Art. 7(1), https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32004R0261 (read via publications.europa.eu/resource/celex/32004R0261) | yes |
| 2 | EU band (b) includes all intra-EU flights over 1,500 km | yes (plan2.js 145) | "all intra-Community flights of more than 1500 kilometres" | Art. 7(1)(b) | yes |
| 3 | Distance method | great circle | "measured by the great circle route method" | Art. 7(4) | yes |
| 4 | Reroute 50% reduction thresholds | 2 / 3 / 4 h by band | 2 / 3 / 4 h | Art. 7(2) | yes |
| 5 | UK amounts and bands | 220 / 350 / 520 GBP; band (b) 1,500 to 3,500 km for all flights | same; latest revised text, amounts from 31.12.2020 | https://www.legislation.gov.uk/eur/2004/261/article/7 | yes |
| 6 | Delay threshold (current) | 3 h or more at arrival | "reaches his final destination three hours or more after the arrival time originally scheduled" | CJEU C-402/07 Sturgeon, para. 63, https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:62007CJ0402 | yes |
| 7 | 50% reduction for an arrival delay | **not modelled** (plan2.js 151: only `cancelled` or `denied`) | compensation "may be reduced by 50%, in accordance with Article 7(2)(c) ... where the delay is ... less than four hours" for band (c) | Sturgeon, para. 63 | **no** |
| 8 | Amendment applies from | 2027-10-23 (plan2.js 137) | "Será aplicable a partir del 23 de octubre de 2027" | Reg. (EU) 2026/2202, Art. 3, OJ L 2026/2202 of 2.10.2026, ELI http://data.europa.eu/eli/reg/2026/2202/oj (read in the ES language version, BOE copy https://www.boe.es/doue/2026/2202/L00001-00045.pdf) | yes |
| 9 | Amended delay threshold | more than 3 h (plan2.js 149) | "un retraso a la llegada que supere las tres horas" | amended Art. 6(4) | yes |
| 10 | Amended amounts | unchanged 250 / 400 / 600 | 250 / 400 / 600 EUR (per journey) | amended Art. 7(1) | yes |
| 11 | Amended 50% reduction, reroute | band (c) only, arrival within 4 h | band (c), arrival not more than 4 h late, if rerouted (a) | amended Art. 7(2)(a) | yes |
| 12 | Amended 50% reduction, arrival delay | **not modelled** | band (c), arrival not more than 4 h late, if "se produce un retraso a la llegada del viaje inicialmente reservado" | amended Art. 7(2)(b) | **no** |
| 13 | Cancellation exemptions | limits mention only "notified more than 14 days ahead" | current: none if informed 2+ weeks ahead, or 7 to 14 days ahead with a reroute leaving <= 2 h early and arriving < 4 h late, or < 7 days ahead with a reroute leaving <= 1 h early and arriving < 2 h late (Art. 5(1)(c)(i) to (iii)); amended: 14 days, or < 14 days with a reroute leaving <= 1 h early and arriving < 2 h late (amended Art. 5(5)) | Art. 5(1)(c); amended Art. 5(5) | **partial** (limits text incomplete) |

Extraordinary circumstances (Art. 5(3)) are disclosed in the limits and in the
warning `extraordinary_circumstances`; correct.

### Test cases

| Input | Engine output | Expected | Match |
|---|---|---|---|
| LHR to JFK (5,540 km), UK261, delay 4 h (page example) | GBP 520 | GBP 520 (4 h is not "less than four hours") | yes |
| LHR to JFK, UK261, delay 3.5 h | GBP 520 | GBP 520, which the carrier may reduce to 260 (Sturgeon para. 63; for UK261 this is retained pre-2021 case law, see question 2) | **no** |
| CDG to JFK (5,834 km), EU261, delay 3.5 h, 2027-03-01 | EUR 600 | EUR 600, reducible to 300 (Sturgeon para. 63) | **no** |
| CDG to JFK, EU261, delay 3.5 h, 2027-11-01 | EUR 600, amended | EUR 600, reducible to 300 (amended Art. 7(2)(b)) | **no** |
| CDG to JFK, EU261, delay exactly 3 h, 2027-11-01 | EUR 0 | 0 (must exceed 3 h) | yes |
| LHR to CDG (348 km), EU261, delay 2.9 h | EUR 0 | 0 | yes |
| LHR to CDG, EU261, delay 3 h | EUR 250 | 250 | yes |
| MAD to BER (1,850 km) cancelled, intra-EU, reroute 5 h late (page example) | EUR 400 | 400 | yes |
| MAD to BER cancelled, intra-EU, reroute 2.5 h, 2027-03-01 | EUR 200 | 200 (Art. 7(2)(b)) | yes |
| MAD to BER cancelled, intra-EU, reroute 2.5 h, 2027-11-01 | EUR 400 | 400 (amended reduction is band (c) only) | yes |
| CDG to RUN (9,370 km) denied boarding, intra-EU | EUR 400, band "Within the EU, over 1,500 km" | 400 (Art. 7(1)(b)) | yes |
| Quality gate default run (LHR to JFK, EU, delay 4 h) | passes `functional.defaults` | runs | yes |

No official worked example with figures was found in the regulation texts.

### Defects found in the first pass (fixed, see "Fixes applied")

- `lib/tools-engine/engines/plan2.js` line 151: the 50% reduction is only
  applied to `cancelled` and `denied`. For `delay` in band (c) with 3 h <=
  delay < 4 h (current law, Sturgeon para. 63) and 3 h < delay <= 4 h (from
  2027-10-23, amended Art. 7(2)(b)), the reduced amount should be shown in the
  same way as for a reroute.
- `lib/tools-engine/tools-batch4.js` line 273 (method) and line 272 (answer)
  describe the reduction for reroutes only; `format.js` line 174 and the 8
  translations in `i18n/messages.js` describe the amended reduction as
  "over 3,500 km only" without saying it also covers delayed arrival.
- `lib/tools-engine/tools-batch4.js` line 274 (limits): only the 14-day notice
  exemption is named; the short-notice reroute exemptions (Art. 5(1)(c)(ii) and
  (iii), amended Art. 5(5)) are not, and the tool cannot ask for the notice
  period or the reroute departure time. A cancelled flight with a reroute
  arriving 1.5 h late can show a payment that is not due.

### Disclaimer and limits check

- "Not legal advice", extraordinary circumstances, scope, and the not-modelled
  partial reductions of amended Art. 7(3) (warning text): present.
- Missing: the short-notice cancellation exemptions (above). Optional: the new
  9-month claim period from 23.10.2027 (amended Art. 7(9)).

### Open questions for the reviewer

1. Show the carrier's optional 50% reduction for delays as "due: X, or X/2 if
   the airline applies Article 7(2)", or as the halved figure like the reroute
   case? The reroute case currently shows the halved figure as "due".
2. UK261: confirm that Sturgeon para. 63 applies to UK261 as retained case law
   (the legislation.gov.uk text of Art. 7(2) mentions re-routing only).
3. For connecting flights the distance is between the first departure and the
   final destination (Art. 7(1) last paragraph; amended Art. 7(5)). Should the
   page tell readers to enter the final destination, not the connection?

Reviewed by ____ on ____; decision ____

---

## 4. T0203 Passport validity checker

- Definition: `lib/tools-engine/tools-batch4.js` lines 279 to 298. Engine:
  `passportValidity` in `lib/tools-engine/engines/plan2.js` lines 160 to 169.
- Purpose: check a passport against the Schengen entry rule or a "valid N
  months after you leave" rule.
- Formula: needed = departure + 3 months (custom: + N months; day clamped to
  month end); valid if expiry >= needed. Schengen also: issued >= departure -
  120 months.

### Rule table

| Rule | Value in code | Official value | Source | Match |
|---|---|---|---|---|
| Validity after departure | 3 months after the departure date | "validity shall extend at least three months after the intended date of departure from the territory of the Member States" | Reg. (EU) 2016/399 Art. 6(1)(a)(i), https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32016R0399 (2016 text via publications.europa.eu; the consolidated version could not be retrieved, see question 3) | yes |
| Issue date within 10 years | 10 years | "it shall have been issued within the previous 10 years" | Art. 6(1)(a)(ii) | yes (value) |
| Date the 10 years are counted to | **departure date** (plan2.js line 166) | "must be fulfilled at the day of entry (but not necessarily during the stay)" | Schengen Handbook, Commission Recommendation C(2022) 7591, Annex, section 3.1(a), Council doc. ST 14348/22 ADD 1, https://data.consilium.europa.eu/doc/document/ST-14348-2022-ADD-1/en/pdf | **no** |
| Custom N months | entered by the reader (default 6) | not a cited rule | none | n/a |

### Test cases

| Input | Engine output | Expected | Match |
|---|---|---|---|
| Handbook worked example: arrival 21.11.2022, 20-day stay (leave 11.12.2022), issued 23.11.2012, valid to 23.03.2023 | **not valid**: issuedOk false, validOk true (needed 2023-03-11) | entry condition fulfilled (Handbook section 3.1(a) example) | **no** |
| Page example: issued 2016-05-01, expires 2027-06-30, leave 2027-04-20 | not valid (needed 2027-07-20, issued too early) | not valid on both counts | yes |
| Issued 2020-01-01, expires 2027-07-20, leave 2027-04-20 | valid, 0 days to spare | valid ("at least three months") | yes |
| Same, expires 2027-07-19 | not valid, -1 day | not valid | yes |
| Issued 2020-01-01, expires 2028-02-29, leave 2027-11-30 | valid, needed 2028-02-29 | valid (month-end handling, see question 2) | yes |
| Custom 6 months, expires 2027-07-31, leave 2027-01-31 | valid | valid | yes |
| Issued 2017-04-10, leave 2027-04-20 (entry date unknown to the tool) | not valid (issuedOk false) | depends on the entry date: valid if entry is on or before 2027-04-10 | **cannot be decided by the tool** (same defect) |

### Defects found in the first pass (fixed, see "Fixes applied")

- `lib/tools-engine/engines/plan2.js` line 166 compares the issue date with
  departure - 10 years; the Handbook applies it on the day of entry. The tool
  has no entry date input, so it wrongly fails passports issued just over 10
  years before departure but under 10 years before entry. The method text
  `lib/tools-engine/tools-batch4.js` line 294 ("issue date on or after
  departure - 10 years") repeats the error. Fix needs an entry date input (or
  "today" as the entry date with a note).

### Disclaimer and limits check

- "Entry rules for your nationality and destination decide ... Not legal
  advice." Present.
- The answer says "Many other countries ask for 6 months of validity" (line
  293) without a source. It is general and the 6 months is only an editable
  default, but it is an unsourced claim on a regulated page.

### Open questions for the reviewer

1. Accept "today" as the entry date, or add an entry date field?
2. Month arithmetic: 30 November + 3 months gives the last day of February
   (clamped). Acceptable reading of "three months after"?
3. The consolidated Schengen Borders Code (after Reg. (EU) 2024/1717) could not
   be fetched; please confirm Art. 6(1)(a) is unchanged in the consolidated
   text on EUR-Lex.
4. Keep or source the "6 months" sentence in the answer?

Reviewed by ____ on ____; decision ____

---

## 5. T0223 EU duty-free allowance checker

- Definition: `lib/tools-engine/tools-batch4.js` lines 300 to 326. Engine:
  `dutyFree` and `EU_ALLOWANCE` in `lib/tools-engine/engines/plan2.js` lines
  187 to 218.
- Purpose: compare goods, tobacco and alcohol brought into the EU from outside
  with the travellers' allowances.
- Formula: goods value <= limit (430 air/sea, 300 land, 150 under 15); from 17:
  tobacco shares summed <= 100% (low limits by country and mode), wine <= 4 L,
  beer <= 16 L, spirits share + fortified share <= 100%; under 17 any tobacco or
  alcohol is over.

### Rule table

| Rule | Value in code | Official value | Source | Match |
|---|---|---|---|---|
| Goods limit air and sea | 430 EUR | 430 EUR | Directive 2007/74/EC Art. 7(1), https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32007L0074; Your Europe (last checked 21/09/2026) https://europa.eu/youreurope/citizens/travel/carry/alcohol-tobacco-cash/index_en.htm | yes |
| Goods limit land | 300 EUR | 300 EUR | Art. 7(1) | yes |
| Under 15 goods limit | 150 EUR in every country (plan2.js 188, 198) | Member State option, not lower than 150 EUR (Art. 7(2)); **Germany 175 EUR** | Art. 7(2); EF-VO § 2(1) Nr. 5 c, https://www.gesetze-im-internet.de/ef-vo_2008/__2.html; verwaltung.bund.de Leistung 99122005058002 | **no for DE** (150 is the EU floor, disclosed in limits) |
| Tobacco higher limits | 200 / 100 / 50 / 250 g | 200 cigarettes, 100 cigarillos, 50 cigars, 250 g | Art. 8(1); Your Europe | yes |
| Tobacco lower limits | 40 / 20 / 10 / 50 g | 40, 20, 10, 50 g | Art. 8(1); Your Europe | yes |
| Countries with lower limits | land and sea: BG HR GR HU LV LT PL SK; all: EE RO | same list; Your Europe calls it indicative | Your Europe; Art. 8(2) allows non-air only | yes |
| Tobacco combination | shares summed <= 100% | "aggregate of the percentages ... does not exceed 100 %" | Art. 8(4) | yes |
| Alcohol | 1 L over 22% or 2 L up to 22%, combinable; 4 L still wine; 16 L beer | same | Art. 9; Your Europe | yes |
| Minimum age tobacco and alcohol | 17 | under 17 excluded | Art. 10 | yes |
| Excise goods not counted in goods value | separate rows | Art. 12 | Art. 12 | yes |

### Test cases

| Input | Engine output | Expected | Match |
|---|---|---|---|
| Air, DE, 30, goods 400, 200 cigarettes, 4 L wine, 1 L spirits (page example) | within; all rows within | within | yes |
| Land, PL, 200 cigarettes, goods 300 | over (tobacco 500%); goods 300 within | over (low limit 40) | yes |
| Air, PL, 200 cigarettes | within (high limits for air) | within | yes |
| Air, EE, 200 cigarettes | over (500%) | over (low limits for all) | yes |
| Air, DE, age 14, goods 160 | over (limit 150) | **within (DE limit 175)** | **no** |
| Air, DE, 0.5 L spirits + 1 L fortified | 100%, within | within | yes |
| Air, DE, 1 L spirits + 0.1 L fortified | 105%, over | over | yes |
| Land, AT, age 16, 1 L beer | over ("None under 17") | over | yes |
| Land, goods exactly 300 | within | within ("does not exceed") | yes |

### Defects found in the first pass (fixed, see "Fixes applied")

- `lib/tools-engine/engines/plan2.js` lines 188 and 198: one under-15 value
  (150) for every country. Germany, the default country, applies 175. The
  limits text (tools-batch4.js line 323) discloses "the tool uses 150", so the
  error is disclosed and on the strict side, but the result is wrong for the
  default country. Other countries' under-15 values were not verified here.

### Disclaimer and limits check

- Limits: under-15 floor, each state chooses tobacco limits, no pooling, "Not
  legal advice; customs decide." Present.

### Open questions for the reviewer

1. Add a per-country under-15 value (verified DE 175; others to verify), or
   keep 150 with the disclosure?
2. Your Europe calls the low-tobacco country list "indicative and may change";
   is a yearly re-check enough?

Reviewed by ____ on ____; decision ____

---

## 6. T0224 Cash declaration checker

- Definition: `lib/tools-engine/tools-batch4.js` lines 328 to 345. Engine:
  `cashDeclaration` and `CASH_RULES` in `lib/tools-engine/engines/plan2.js`
  lines 221 to 231.
- Purpose: say whether carried cash must be declared at the EU, GB or US
  border.
- Formula: value = amount x rate; EU and UK: declare if value >= 10,000; US:
  if value > 10,000.

### Rule table

| Rule | Value in code | Official value | Source | Match |
|---|---|---|---|---|
| EU threshold | EUR 10,000 or more | "cash of a value of EUR 10 000 or more" | Reg. (EU) 2018/1672 Art. 3(1), https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32018R1672 | yes |
| GB threshold | GBP 10,000 or more | "You must declare cash of £10,000 or more"; groups combined | GOV.UK, https://www.gov.uk/guidance/taking-cash-in-and-out-of-great-britain (no update date shown) | yes |
| Northern Ireland (limits text) | EUR 10,000 or more with non-EU countries and on arrival from GB | same on GOV.UK | same page | yes |
| US threshold | more than USD 10,000 | "an aggregate amount exceeding $10,000 at one time" | 31 CFR 1010.340(a), eCFR up to date as of 2026-12-16 | yes |

### Test cases

| Input | Engine output | Expected | Match |
|---|---|---|---|
| EU, 10,000 at 1 (page example) | must declare | must (10,000 or more) | yes |
| EU, 9,999.99 | no | no | yes |
| US, 10,000 (page example) | no | no (exceeding only) | yes |
| US, 10,000.01 | must | must | yes |
| UK, 12,000 at 0.85 | 10,200 GBP, must | must | yes |
| UK, rate 0 | error below_min (rate) | rejected | yes |

### Disclaimer and limits check

- Limits: what counts as cash, groups, Northern Ireland, "Not legal advice".
  Present.

### Open questions for the reviewer

1. The limits say "travelling together may count as one amount". GOV.UK says so
   for GB; Reg. 2018/1672 Art. 3 puts the duty on each "carrier". Keep the
   sentence general or make it GB-only?
2. The tool uses the reader's exchange rate; customs use their own rate. Add a
   note that a value close to the threshold should be declared?

Reviewed by ____ on ____; decision ____

---

## 7. T0332 Baggage claim deadline calculator

- Definition: `lib/tools-engine/tools-batch4.js` lines 347 to 363. Engine:
  `baggageClaim` in `lib/tools-engine/engines/plan2.js` lines 173 to 182.
- Purpose: Montreal Convention complaint, "treated as lost" and court action
  dates.
- Formula: one date `received`; damaged: complaint = received + 7 days;
  delayed: complaint = received + 21 days and lostFrom = received + 21 days;
  lost: lostFrom = received + 21 days; action = received + 2 years (29 February
  clamped to 28).

### Rule table

| Rule | Value in code | Official value | Source | Match |
|---|---|---|---|---|
| Damage complaint | 7 days from receipt | "within seven days from the date of receipt" (and forthwith after discovery) | Montreal Convention Art. 31(2), OJ L 194, 18.7.2001, https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:22001A0718(01) | yes |
| Delay complaint | 21 days | "within 21 days from the date on which the baggage ... placed at his or her disposal" | Art. 31(2); also restated in the new annex to Reg. 2027/97 by Reg. (EU) 2026/2202 | yes |
| Treated as lost | 21 days after it ought to have arrived | "has not arrived at the expiration of 21 days after the date on which it ought to have arrived" | Art. 17(3) | yes for `lost`; see defect for `delayed` |
| Action limit | 2 years | "two years, reckoned from the date of arrival at the destination, or from the date on which the aircraft ought to have arrived" | Art. 35(1) | value yes |
| Date the 2 years run from | **the one input date** (bag received, or flight arrival) | date of arrival at destination | Art. 35(1) | **no** for delayed and damaged bags delivered after the flight |

### Test cases

| Input | Engine output | Expected | Match |
|---|---|---|---|
| Delayed, delivered 2027-03-03 (page example) | complaint by 2027-03-24; lost from 2027-03-24; action by 2029-03-03 | complaint 2027-03-24; no "lost" date (bag delivered); action 2 years from the flight's arrival, which is before 2027-03-03 | **no** |
| Damaged, received 2027-03-03 (same day as arrival) | complaint 2027-03-10; action 2029-03-03 | 2027-03-10; 2029-03-03 | yes |
| Lost, flight arrived 2027-03-03 | lost from 2027-03-24; action 2029-03-03 | same | yes |
| Lost, flight arrived 2028-02-29 | lost from 2028-03-21; action 2030-02-28 | lost from 2028-03-21; action date per the court's law (Art. 35(2)) | **open** (question 2) |

### Defects found in the first pass (fixed, see "Fixes applied")

- `lib/tools-engine/engines/plan2.js` line 177: `lostFrom` is set for a
  `delayed` bag, counted from the delivery date. A delivered bag is not lost,
  and Art. 17(3) counts from the date it ought to have arrived.
- `lib/tools-engine/engines/plan2.js` line 180 with the single input at
  `lib/tools-engine/tools-batch4.js` line 355 ("Date you got the bag, or the
  flight arrived"): Art. 35(1) counts from arrival at destination, so for a
  delayed bag the action date shown is later than the real limit by the length
  of the delay. Needs a separate flight arrival date, or the action date
  computed only from the arrival.

### Disclaimer and limits check

- "File a report at the airport ...; airlines may set earlier internal steps.
  Courts count limitation periods by local law. Not legal advice." Present.
- The method line (tools-batch4.js 359) says "Action: 2 years from arrival",
  which is right, but the input does not ask for the arrival.

### Open questions for the reviewer

1. Is "date + 7 days" (2027-03-03 gives 2027-03-10) the right reading of
   "within seven days from the date of receipt"? Same for 21 days.
2. Art. 35(2) leaves the counting method to the court's law; is the 29 February
   to 28 February clamp acceptable as a guide?
3. Should the page mention that Regulation (EU) 2026/2202 adds a mandatory
   complaint form at EU airports from 23.10.2027 (new annex to Reg. 2027/97)?

Reviewed by ____ on ____; decision ____

---

## 8. K0014 Holiday entitlement calculator

- Definition: `lib/tools-engine/tools-batch13.js` lines 61 to 87. Engine:
  `holidayEntitlement` in `lib/tools-engine/engines/batch13.js` lines 143 to
  198. Earlier technical review: `docs/seo-microtools/HOLIDAY_ENTITLEMENT_REVIEW.md`.
- Purpose: statutory minimum paid leave for UK, Germany, France, Spain and
  Poland, for a full or part year.
- Formulas: UK min(5.6 x days, 28), part year 1/12 a month rounded up to a
  half day; DE 24 x min(days, 6) / 6, with <= 6 months 1/12 a month, half day or
  more rounds up; FR min(ceil(2.5 x months), 30); ES 30 x months / 12; PL 20 or
  26, x share of full time rounded up, x months / 12 rounded up.

This pack re-read the rows the earlier review marked "Not re-verified": BUrlG
§ 3 and § 4 (gesetze-im-internet.de answered this time) and Kodeks pracy art.
154, 155, 155¹, 155²a, 155³ (official consolidated text Dz.U. 2026 poz. 1245,
announced 1.9.2026, from the Sejm ELI API). Légifrance was not retried; France
rests on service-public.gouv.fr F2258 ("Vérifié le 30 avril 2026").

### Rule table

| Country | Rule | Value in code | Official value | Source | Match |
|---|---|---|---|---|---|
| UK | Minimum | 5.6 weeks x days | "28 days' paid annual leave ... equivalent of 5.6 weeks" | https://www.gov.uk/holiday-entitlement-rights/entitlement | yes |
| UK | Cap | 28 days | "limited to 28 days ... staff working 6 days a week are only entitled to 28 days" | same | yes |
| UK | Part time | 3 days gives 16.8 | "3 days a week ... at least 16.8 days" | same | yes |
| UK | Part year | 1/12 a month, rounded up to a half day | "28 days ÷ 12 = 2.33 ... rounding up to the nearest half day"; accrual "28 ÷ 12 × 3" = 7 | https://www.gov.uk/holiday-entitlement-rights/calculate-leave-entitlement | yes |
| UK | Irregular hours | not calculated (12.07% named) | 12.07% of hours worked | same | yes (limitation stated) |
| DE | Minimum | 24 Werktage on 6 days | "mindestens 24 Werktage" | BUrlG § 3(1), https://www.gesetze-im-internet.de/burlg/__3.html | yes (now verified) |
| DE | Waiting period | full leave from 7 months | "nach sechsmonatigem Bestehen" | BUrlG § 4 | yes (now verified), see question 1 |
| DE | Partial leave and rounding | 1/12 per full month; >= 0.5 day rounds up | § 5(1) a to c; § 5(2) | BUrlG § 5 | yes |
| FR | Accrual | 2.5 jours ouvrables a month, max 30, rounded up | 2.5 a month; "portée au nombre entier immédiatement supérieur" (12.5 gives 13) | https://www.service-public.gouv.fr/particuliers/vosdroits/F2258 | yes |
| FR | Jours ouvrés | ceil(x 5/6), 25 a year | must give at least the ouvrables rights | F2258 | yes |
| ES | Minimum | 30 calendar days | "En ningún caso la duración será inferior a treinta días naturales" | Estatuto de los Trabajadores art. 38.1, https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430 | yes |
| PL | 20 / 26 days | under 10 years 20, from 10 years 26 | art. 154 § 1 | Dz.U. 2026 poz. 1245, https://api.sejm.gov.pl/eli/acts/DU/2026/1245/text.pdf | yes (now verified) |
| PL | Part time | proportional, part day rounded up | art. 154 § 2 | same | yes (now verified) |
| PL | Part year | 1/12 a month, part month and part day rounded up | art. 155²a § 1 and 2, art. 155³ § 1 | same | yes (now verified) |

### Test cases

| Input | Engine output | Expected | Match |
|---|---|---|---|
| UK, 3 days a week (page example) | 16.8 | 16.8 (gov.uk example) | yes |
| UK, 6 days | 28 | 28 (gov.uk cap example) | yes |
| UK, 5 days, 1 month | 2.5 | 2.5 (gov.uk worked example) | yes |
| UK, 5 days, 3 months | 7 | 7 (gov.uk accrual example) | yes |
| DE, 5 days, 12 months | 20 | 24 x 5 / 6 = 20 | yes |
| DE, 6 days | 24 | 24 (§ 3) | yes |
| DE, 4 months (page example) | 7 | 20 x 4 / 12 = 6.67, rounds up (§ 5(2)) = 7 | yes |
| DE, 6 months | 10 | 10 (§ 5(1)); see question 1 | yes |
| FR, 5 months | 13 jours ouvrables, 11 ouvrés | 13 (F2258 worked example) | yes |
| FR, 12 months | 30, 25 ouvrés | 30 / 25 | yes |
| ES, 12 months | 30 calendar days (21.4 working on 5 days) | 30 | yes |
| ES, 6 months | 15 | 15 (pro rata; practice, see question 3) | yes |
| PL, 50%, 4 years (page example) | 10 | 20 x 0.5 = 10 | yes |
| PL, 10 years | 26 | 26 | yes |
| PL, 75%, 12 years | 20 | 26 x 0.75 = 19.5, rounded up 20 (art. 154 § 2) | yes |
| PL, 3 years, 7 months | 12 | 20 x 7 / 12 = 11.67, rounded up 12 (art. 155³) | yes |

### Disclaimer and limits check

- Limits: legal minimum only, special groups, "Not legal advice", French sick
  leave accrual and Polish first job not calculated. Present.
- Minor wording: the Spanish assumption (batch13.js line 182) says "about 22
  working days" while the output field shows 21.4 for a 5-day week (30 x 5 /
  7). Not a rule mismatch.

### Open questions for the reviewer

1. Germany: a job starting on 1 July completes the 6-month waiting period on
   31 December, inside the calendar year (§ 4, § 5(1)(a) "wegen Nichterfüllung
   der Wartezeit in diesem Kalenderjahr"). The engine gives 6/12 for 6 months.
   Should 6 months starting 1 July give the full leave? Needs a German
   employment law reviewer.
2. UK: gov.uk rounds the month's share (2.33 to 2.5); the engine rounds the
   total (4 months: 9.33 to 9.5, not 4 x 2.5 = 10). Which does the reviewer
   accept?
3. Spain: pro rata for part of a year is practice and case law, not art. 38;
   confirm.
4. The qualified legal review per country required by
   HOLIDAY_ENTITLEMENT_REVIEW.md ("What must happen before publication") is
   still open; this pack does not replace it.

Reviewed by ____ on ____; decision ____

---

## Sources read for this pack (2026-12-18)

| Source | Address | How read |
|---|---|---|
| Reg. (EC) 261/2004 | https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32004R0261 | publications.europa.eu/resource/celex/32004R0261 |
| Reg. (EU) 2026/2202 (OJ L 2.10.2026) | http://data.europa.eu/eli/reg/2026/2202/oj | Spanish OJ copy, https://www.boe.es/doue/2026/2202/L00001-00045.pdf |
| UK Reg. 261/2004 Art. 7 | https://www.legislation.gov.uk/eur/2004/261/article/7 | direct |
| CJEU C-402/07 Sturgeon | https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:62007CJ0402 | publications.europa.eu/resource/celex/62007CJ0402 |
| Reg. (EU) 2016/399 | https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32016R0399 | publications.europa.eu (2016 text) |
| Schengen Handbook 2022 | https://data.consilium.europa.eu/doc/document/ST-14348-2022-ADD-1/en/pdf | direct (PDF) |
| Directive 2007/74/EC | https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32007L0074 | publications.europa.eu |
| Your Europe allowances | https://europa.eu/youreurope/citizens/travel/carry/alcohol-tobacco-cash/index_en.htm | direct, "Last checked: 21/09/2026" |
| EF-VO § 2 (Germany) | https://www.gesetze-im-internet.de/ef-vo_2008/__2.html | direct |
| Reg. (EU) 2018/1672 | https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32018R1672 | publications.europa.eu |
| GOV.UK cash | https://www.gov.uk/guidance/taking-cash-in-and-out-of-great-britain | direct |
| 31 CFR 1010.340 | https://www.ecfr.gov/current/title-31/subtitle-B/chapter-X/part-1010/subpart-C/section-1010.340 | eCFR versioner API, 2026-12-16 |
| 41 CFR 301-11.20 | https://www.ecfr.gov/current/title-41/subtitle-F/chapter-301/subchapter-B/part-301-11/subpart-B/section-301-11.20 | eCFR versioner API, 2026-12-16 |
| EStG § 9, BRKG § 5 | https://www.gesetze-im-internet.de/estg/__9.html, https://www.gesetze-im-internet.de/brkg_2005/__5.html | direct |
| Montreal Convention | https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:22001A0718(01) | publications.europa.eu |
| GOV.UK holiday | https://www.gov.uk/holiday-entitlement-rights/entitlement, /calculate-leave-entitlement | direct |
| BUrlG §§ 3 to 5 | https://www.gesetze-im-internet.de/burlg/ | direct |
| Service-public F2258 | https://www.service-public.gouv.fr/particuliers/vosdroits/F2258 | direct, "Vérifié le 30 avril 2026" |
| Estatuto de los Trabajadores | https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430 | direct |
| Kodeks pracy, Dz.U. 2026 poz. 1245 | https://api.sejm.gov.pl/eli/acts/DU/2026/1245/text.pdf | Sejm ELI API |

Engine runs: all test cases above were run on 2026-12-18 on branch
`feature/livdar-tools-batch-2` (HEAD 32b9de8f) through `runTool` with the tool
definitions and `public/toolkit/data/places.json`, today = 2026-12-18.

---

## Fixes applied (second pass, 2026-12-18)

Status stays HOLD and `domainReview` stays unset for every tool. The English
title, description and H1 of each page are unchanged (`npm run -s regression`:
"No undeclared change").

### T0025 flight delay compensation

- `lib/tools-engine/engines/plan2.js` `flightCompensation`: for `delay` on a
  band (c) flight (over 3,500 km and not intra-EU), the amount is halved when
  the arrival is 3 hours or more but under 4 hours late (CJEU C-402/07
  Sturgeon, para. 63), and, for EU flights from 23 October 2027, more than 3
  and no more than 4 hours late (amended Art. 7(2)(b): "no supere en cuatro
  horas"). New warning `compensation_halved`; the stat "Full amount" shows the
  unreduced sum.
- UK261: the UK Civil Aviation Authority's delays page (read 2026-12-18) gives
  "between three and four hours late ... £260 per person" and "more than four
  hours late ... £520 per person" for flights over 3,500 km, so the same split
  applies and is cited instead of an argument about retained case law. The
  method text and the sources list now name the CAA page.
- Limits: the short-notice cancellation exemptions of Art. 5(1)(c)(i) to (iii)
  (same wording in the UK text, legislation.gov.uk article 5) and amended Art.
  5(5) for EU flights from 23.10.2027, with a line that the tool does not ask
  when the passenger was told.
- Exact-hour boundaries (raised by the independent preview check, resolved
  2026-12-18 from the official texts, read on the Publications Office Cellar
  and caa.co.uk): Sturgeon para. 61 and operative point 2 say "three hours or
  more" and para. 63 "less than four hours"; Art 7(2)(c) says "does not
  exceed ... by four hours"; the CAA says "more than three hours" and
  "between three and four hours ... £260"; Regulation (EU) 2026/2202 (from
  23 October 2027) says "exceeding three hours" and "does not exceed ... by
  four hours". Third reading (2026-12-18, after the growth session's source
  review, replacing the second): the literal Art 7(2)(c) "does not exceed ...
  four hours" is written for a REROUTE after a cancellation; for an arrival
  delay the reduction comes only from Sturgeon para. 63 ("less than four
  hours"), repeated in Nelson C-581/10 para. 78 and in the Commission
  Guidelines C/2024/5687 s.4.4.10 (EUR-Lex did not serve these two pages to
  this session; quoted by the growth session from the Publications Office
  Cellar resources publications.europa.eu/resource/celex/52024XC05687 and
  publications.europa.eu/resource/celex/62010CJ0581). So exactly 4 hours on a band (c)
  flight gives the FULL amount (EUR 600, GBP 520; Sturgeon binds UK courts as
  assimilated law, EU (Withdrawal) Act 2018 s.6). UK261 exactly 3 hours is
  settled by UK Art 6(3), inserted by SI 2023/1370 from 14.12.2023: "In case
  of a delay of three hours or more in reaching the final destination"
  (verified on legislation.gov.uk). Notes, one per rule set, in 10 languages:
  `delay_exact_boundary_eu_4h` (some airlines cite Art 7(2)(c) and may offer
  half), `delay_exact_boundary_uk_4h` (CAA bands unclear at 4:00, airlines may
  offer GBP 260; keep flagged as disputed in QA), `delay_exact_boundary_uk_3h`
  (CAA guidance says more than three hours). The default delay and the UK
  example are 5 hours, clear of any boundary. Flights from 23 October 2027
  follow Regulation (EU) 2026/2202 by the flight date field (exactly 3 hours:
  nothing; exactly 4 hours: EUR 300). Sign-off should still confirm this
  reading; the tool stays HOLD.
- Default route changed on 2026-12-18 from London Heathrow to Frankfurt am
  Main Airport (FRA to JFK), so the default EU261 rule set matches an EU departure;
  the UK261 example (LHR to JFK) is unchanged.
- Answer, method and the `eu261_amended_2027` warning updated; the warning and
  the new `compensation_halved` message are translated in all 9 languages of
  `lib/tools-engine/i18n/messages.js` (the tool has no localized pages).

| Input | Engine output | Expected | Match |
|---|---|---|---|
| CDG to JFK, EU, delay 3.5 h, 2027-03-01 | EUR 300 (full 600), warning compensation_halved | 300 (Sturgeon para. 63) | yes |
| CDG to JFK, EU, delay 3 h | EUR 300 | 300 | yes |
| CDG to JFK, EU, delay 4 h | EUR 600, note eu_4h | 600 ("less than four hours" is halved) | yes |
| CDG to JFK, EU, delay 3.99 h | EUR 300 | 300 | yes |
| CDG to JFK, EU, delay 2.9 h | EUR 0 | 0 | yes |
| LHR to JFK, UK, delay 3.5 h | GBP 260 | 260 (CAA) | yes |
| LHR to JFK, UK, delay 4 h | GBP 520, note uk_4h (disputed) | 520 (Sturgeon as assimilated law; CAA unclear) | yes |
| LHR to JFK, UK, delay 5 h (page example) | GBP 520 | 520 | yes |
| MAD to BER, intra-EU, delay 3.5 h | EUR 400 | 400 (band (b), no reduction) | yes |
| CDG to RUN, intra-EU over 3,500 km, delay 3.5 h | EUR 400 | 400 (band (b)) | yes |
| CDG to JFK, EU, 2027-11-01, delay 3 h | EUR 0 | 0 (must exceed 3 h) | yes |
| CDG to JFK, EU, 2027-11-01, delay 3.5 h | EUR 300 | 300 (amended Art. 7(2)(b)) | yes |
| CDG to JFK, EU, 2027-11-01, delay 4 h | EUR 300 | 300 ("no supere en cuatro horas") | yes |
| CDG to JFK, EU, 2027-11-01, delay 4.1 h | EUR 600 | 600 | yes |
| MAD to BER cancelled, reroute 2.5 h, 2027-03-01 / 2027-11-01 | 200 / 400 | 200 / 400 | yes |
| MAD to BER cancelled, reroute 5 h (page example) | EUR 400 | 400 | yes |
| LHR to CDG, EU, delay 3 h | EUR 250 | 250 | yes |
| CDG to RUN denied boarding, intra-EU | EUR 400 | 400 | yes |

Open for the reviewer: confirm the full amount at exactly 4 hours under both
rule sets (UK case kept flagged as disputed), and whether flight date or
booking date decides between the current and the 2027 EU rules (Regulation
(EU) 2026/2202 has no transitional provision found).

### T0203 passport validity

- New optional input `entry` ("You enter the country or area on (empty: the
  day you leave)", under More options). Empty keeps the old behaviour (the
  departure date, stricter), so existing links give the same result. An entry
  date after the departure date is rejected (`end_before_start`).
- `passportValidity` checks the 10 years against the entry date (Schengen
  Handbook, C(2022) 7591, Annex, section 3.1(a)); method text and sources (the
  Handbook added) updated.

| Input | Engine output | Expected | Match |
|---|---|---|---|
| Handbook example: entry 2022-11-21, leave 2022-12-11, issued 2012-11-23, valid to 2023-03-23 | valid (issuedOk true, needed 2023-03-11) | fulfilled (Handbook 3.1(a)) | yes |
| Same without entry date | not valid (stricter fallback) | not valid on the departure date | yes |
| Entry 2022-12-12 after leaving 2022-12-11 | error end_before_start | rejected | yes |
| The six first-pass cases (page example, boundaries, month end, custom 6 months) | unchanged | unchanged | yes |

### T0223 EU duty-free allowance

- `EU_ALLOWANCE.under15ByCountry` = DE 175 (Einreise-Freimengen-Verordnung §
  2(1) Nr. 5 c, gesetze-im-internet.de), AT 150 (oesterreich.gv.at, "unter 15
  Jahren ... 150 Euro ... sowohl auf dem Luft- als auch auf dem Landweg"), FR
  150 (douane.gouv.fr allowances page and service-public.gouv.fr F828,
  "Vérifié le 27 janvier 2026"). Other countries keep the 150 EUR floor of Art.
  7(2); the limits text says they were not checked one by one and may allow
  more. Sources list extended with the three national pages.

| Input | Engine output | Expected | Match |
|---|---|---|---|
| Air, DE, age 14, goods 160 | within, limit 175 | within (175) | yes |
| Air, DE, age 14, goods 176 | over | over | yes |
| Air, AT, age 14, goods 160 | over, limit 150 | over (150) | yes |
| Air, FR / IT, age 14 | limit 150 / 150 | 150 / floor 150 | yes |
| The eight other first-pass cases | unchanged | unchanged | yes |

### T0332 baggage claim deadlines

- New optional input `arrived` ("Date the flight arrived, if earlier (empty:
  the same day)", under More options). The 2-year action date counts from it
  (Art. 35(1)); the complaint dates still count from receipt (Art. 31(2)); for
  `lost`, the 21 days count from the arrival (Art. 17(3)). A delivered (delayed)
  bag gets no "treated as lost" date. An arrival after the receipt is rejected
  for damaged and delayed bags. Method and limits updated.

| Input | Engine output | Expected | Match |
|---|---|---|---|
| Delayed, arrived 2027-03-03, delivered 2027-03-10 | complaint 2027-03-31, no lost date, action 2029-03-03 | same | yes |
| Delayed, delivered 2027-03-03, no arrival (page example) | complaint 2027-03-24, no lost date, action 2029-03-03 | same | yes |
| Lost, arrived 2027-03-03 | lost from 2027-03-24 | same | yes |
| Lost, flight arrived 2028-02-29 | action 2030-02-28 | 28 Feb (see open question 2) | yes |
| Damaged, received 2027-03-03 | complaint 2027-03-10 | same | yes |
| Damaged, received before the arrival | error end_before_start | rejected | yes |
| Damaged and delayed first-pass cases | unchanged | unchanged | yes |

### K0014 holiday entitlement (wording only)

- The Spanish note said "about 22 working days" while the result shows 21.4
  on a five day week; it now says "about 21 working days on a five day week".
  The four translations of that note (de, es, fr, pl) were updated with it. No
  rule changed.

### Checks run after the fixes

- `node --test tests/tools-engine-*.test.mjs`: 444 pass, 2 fail. The 2
  failures were already failing before this change and come from other
  uncommitted work in the tree: `build-docs.mjs --check` (TOOL_REGISTRY.json,
  ENGINE_REGISTRY.json, URL_MANIFEST.csv, VALIDATED_TOOLS_INVENTORY.csv stale),
  `readiness.mjs --check` (a syntax error at `scripts/tools-engine/readiness.mjs`
  line 62, an unescaped apostrophe in "owner's"). The quality registry test,
  also failing before, passes after regenerating the registry.
- New tests: `tests/tools-engine-batch3-4.test.mjs`, test "domain review fixes
  (2026-12-18)"; the under 15 case of the duty-free test now uses 176 EUR;
  `tests/tools-engine-holiday-review.test.mjs` checks the Spanish note.
- `node scripts/tools-engine/i18n-audit.mjs`: 0 untranslated strings.
- `npm run -s dashcheck`: 0 dashes.
- `npm run -s regression`: no undeclared change.
- `node scripts/tools-engine/quality-registry.mjs` then `--check`: up to date,
  all candidates pass.

### Savings family (SV001 to SV003), 2026-12-18

- Owner decision relayed by the growth session: CETES (SV002) and Livret A
  (SV001) GO on measured demand; CDB/CDI (SV003) HOLD_RANKING: the head terms
  are hard to rank for. SV003 is built, stays HOLD and unpublished with its pt
  page, and is not to be proposed for approval until the owner revisits it.
- Livret A fortnight rule verified on service-public.gouv.fr F2365 (table
  "Date de la valeur prise en compte"): deposit up to the 15th counts from the
  16th, from the 16th from the 1st of the next month; withdrawal up to the
  15th stops at the last day of the previous month, from the 16th at the 15th.
  Ceilings 22,950 (Livret A) and 12,000 (LDDS); interest added on 31 December.
  The rate is an input; the default 2% is labelled as an example.
- CETES: price = 10 / (1 + r x t / 360), 7 decimals (Banxico annex, its own
  example reproduced), whole titles with the remainder shown, discount rate
  shown, gross figures (no withholding rate hardcoded).
- Currency (owner decision 2026-12-18): a tool for a national financial
  product always uses that product's currency, whatever the page language,
  the reader's stored choice or a link says; its currency field is fixed (no
  picker). Tools: livret-a-calculator EUR, cetes-calculator MXN,
  cdb-cdi-calculator BRL, rmd-calculator USD (IRS rule for IRAs and 401(k)
  plans). Generic calculators (loans, CDs, SIP, recurring deposits and the
  rest) keep every currency. The list is pinned in
  tests/tools-engine-currencies.test.mjs, so a new national product is added
  there on purpose.

