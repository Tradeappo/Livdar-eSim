# Blocked items

| Item | Why | What unblocks it |
|---|---|---|
| RULES engine (visa, tax, social security, statutory entitlements) | No verified, dated, jurisdiction-scoped rule set exists (Atlas: visa-rules-verified, tax-rules-verified, work-rules-verified are not built) | A licensed official source ingested with dates and tests |
| LIVE engine (prices, fares, schedules, availability) | Needs a contracted provider; simulated prices are not allowed | Owner approval of a provider and its cost |
| T0231 medical travel budget planner, T0253 treatment quote comparison | Health related: independent domain review required. They only add up quotes the reader enters; no prices, no diagnoses, no outcomes | A recorded domain review (`domainReview: true`) and owner approval |
| T0062 mileage reimbursement, T0182 per diem | Regulated rates differ by country and year; the tools take the rate from the reader | A recorded review of the wording, or a verified rate source |
| T0305 holiday calendar, T0001 airport code lookup | Would compete with Atlas pages | Keep held; Atlas owns the intent |
| Geographic variant pages | No approved variant list; thin page risk | Owner approval of a list with distinct value per page |
| Illustrations for the new tools | The approved 3D set covers the 10 published tools only | Approved assets from the owner |
| Localization of the engine tools | Toolkit is English only | Approved translations per market |
| Indexing of any new URL | No tool is approved | Owner approval per tool |
| Research metrics (volume, difficulty, forecasts) in this repository | The repository is public; research data stays private | None needed |

## Added 2026-12-17 (fourth pass)

| Item | Why it is blocked | What unblocks it |
|---|---|---|
| Batch 5 unit converters (7) | HOLD by the publication rule | Owner approval per tool, and an illustration |
| Currency converter with live rates | Needs a LIVE FX provider; demo rates must never be shown as real | Provider choice, cost approval, LIVE engine. A converter on the dated ECB reference rates (`currency-converter`) is built and on HOLD; the owner decides whether dated rates are enough |
| Shoe, clothing and bra size converters | No cross-brand standard, so results would be wrong | Not planned |
| Jet lag calculator | Health advice outside the risk policy | Not planned |
| Fuel economy converter page (mpg and l/100km) | The registry keeps it as a MODE of fuel range | Owner decision on a page of its own |
| Aurora finder, travel advisory, IDP checker, pet-friendly stays | Need LIVE data (space weather, government advisories, per-country rules, hotel inventory) | Provider and cost approval; LiteAPI is connected but its use for listings is not approved |
