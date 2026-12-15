# LIVDAR Tools, phase 1: research and selection

Reviewed 2026-12-15. This file is in a public repository, so it carries no
Search Console or analytics figures. Keyword figures below come only from
Ahrefs measurements already committed in `data/atlas/measurements/` (Ahrefs,
September 2026) and from `reports/ahrefs-export-2026-09-28/`. Anything else
is marked **unverified**: the Ahrefs connection available to this work was on
a plan with no API units, and the DataForSEO balance was below zero, so no new
keyword metrics were bought or invented.

## Constraint found first: /en/tools/ already belongs to the Atlas

The LIVDAR Atlas already serves 11 indexed tools under `/en/tools/`
(cost of living calculator and comparison, compare cities, moving cost,
cost of moving abroad, how much rent can I afford, salary calculator, travel
budget calculator, where should I live, where should I stay, which country
should I move to). `/en/tools/*` is routed by the `livdar-atlas` Cloudflare
worker. Building there would have meant changing Cloudflare routes and
competing with live pages for the same queries.

Phase 1 therefore lives at **`/en/toolkit/`**, served by this Next.js app with
no Cloudflare, DNS or Atlas change, and the five proposed tools that duplicate
Atlas tools were replaced.

## Ideas considered (56)

Legend. Volume and KD: Ahrefs US unless noted, from the committed
measurements; `unv.` means unverified. Overlap: an existing LIVDAR or Atlas
page answers the same query. Data: what the tool needs and whether it is free
and licensed for reuse.

| # | Idea | Area | Volume / KD | Overlap | Data | Decision |
|---|---|---|---|---|---|---|
| 1 | Trip budget calculator | travel | trip cost calculator 1,700 / 49; travel budget calculator 150 / 9 | Atlas travel-budget-calculator | Atlas data | No: duplicate |
| 2 | Cost of living comparison | cost of living | measured in Atlas tools files | Atlas cost-of-living-comparison | Atlas | No: duplicate |
| 3 | Relocation cost calculator | relocation | moving cost calculator 2,500 / 41 | Atlas moving-cost-calculator, cost-of-moving-abroad | Atlas | No: duplicate |
| 4 | Rent affordability | relocation | rent calculator 14,000 / 38 (mixed intent) | Atlas how-much-rent-can-i-afford | none needed | No: duplicate |
| 5 | Vacation destination finder (quiz) | city discovery | where should i live quiz 1,500 / 1 (nearest measured) | Atlas where-should-i-live, where-should-i-stay | | No: overlap |
| 6 | Digital nomad country finder | nomads | unv. | which-country-should-i-move-to | visa rules change often, no single open source | No: unverifiable legal data |
| 7 | Retirement country finder | retirement | unv. | which-country-should-i-move-to | tax and residency rules, no open source | No: unverifiable legal data |
| 8 | **Schengen 90/180 calculator** | travel | unv. (SERP: EC official calculator plus many niche tools) | none | EC rule text, local arithmetic | **Yes** |
| 9 | **Packing list generator** | travel | unv. | none | rules of thumb, stated as such | **Yes** |
| 10 | **Time zone overlap calculator** | remote work | unv. | none | browser IANA time zone database | **Yes** |
| 11 | **Long weekend and bridge day planner** | travel | next long weekend 1,500 / 0 (US); DE brückentage 2026 18,000 / 1; CA long weekend 2026 18,000 / 18; FR ponts 2026 1,800 / 0; PL dlugie weekendy 2026 3,800 / 0 | Atlas holiday pages list dates but do not plan leave | OpenHolidays (ODbL), GOV.UK (OGL), 5 U.S.C. 6103 | **Yes**: strongest measured family |
| 12 | **Where to go by weather** | city discovery | unv. (SERP: Kayak, editorial lists) | Atlas best-time pages per city, not across cities | NASA POWER normals already in the Atlas | **Yes** |
| 13 | **Road trip fuel cost calculator** | transport | unv. (SERP: fuel-prices.eu, omni) | none | EC Weekly Oil Bulletin (reuse authorised) | **Yes** |
| 14 | **Trip expense splitter** | travel | unv. (SERP: Splitwise, Splid) | none | none | **Yes** |
| 15 | **Rent split calculator** | relocation | unv. | rent affordability is a different question | none | **Yes** |
| 16 | **Commute cost calculator** | lifestyle | commute calculator 350 / 9, CPC 2 | none | none | **Yes** |
| 17 | **Moving checklist generator** | relocation | relocation checklist 150 / 12, CPC 0.9 | Atlas moving cost estimates money, not tasks | none | **Yes** |
| 18 | Salary after tax by country | relocation | measured family exists | Atlas salary-calculator | tax tables | No: duplicate |
| 19 | Jet lag planner | travel | unv. | none | medical guidance | Later: medical claims need review |
| 20 | Travel insurance need checker | travel | unv. | none | commercial | No: commercial bias |
| 21 | Visa requirement checker | travel | unv. | none | no open authoritative feed | No: unverifiable |
| 22 | ETIAS readiness | travel | unv. | none | ETIAS not yet operating | Later |
| 23 | EES queue planner | travel | unv. | none | no data | No |
| 24 | Baggage allowance lookup | travel | unv. | none | airline data, no licence | No |
| 25 | Currency converter | travel | high, very competitive | none | needs live rates | No: live data and cost |
| 26 | Tipping guide by country | travel | unv. | none | no authoritative source | Later |
| 27 | Plug and voltage by country | travel | unv. | none | IEC World Plugs (licence unclear) | Later: licence check |
| 28 | Best time to visit (single city) | travel | measured | Atlas best-time pages | | No: duplicate |
| 29 | Public holiday calendar | travel | measured | Atlas holiday pages | | No: duplicate |
| 30 | Driving distance and time | transport | high | none | routing API cost | No: paid API |
| 31 | EV charging cost | transport | unv. | none | electricity prices per country | Covered: fuel tool has an electric mode |
| 32 | Car vs train cost | transport | unv. | none | fares not open | Later |
| 33 | Public transport pass value | transport | unv. | none | | Covered by commute tool |
| 34 | Bike commute savings | lifestyle | unv. | none | | Covered by commute tool |
| 35 | Neighbourhood finder | city discovery | measured (areas family) | Atlas area pages | | No: duplicate |
| 36 | Walkability score | city discovery | unv. | none | OSM, heavy compute | Later |
| 37 | Daylight hours by city and month | city discovery | unv. | none | astronomical formula | Later: good candidate |
| 38 | Sunrise and sunset planner | travel | unv. | none | astronomical formula | Later |
| 39 | Remote work visa comparison | nomads | unv. | | legal data | No: unverifiable |
| 40 | Nomad monthly budget | nomads | unv. | Atlas cost of living | | No: overlap |
| 41 | Coworking cost estimate | nomads | unv. | none | no open data | No |
| 42 | Meeting time planner (multi-city) | remote work | unv. | | | Covered by time zone tool |
| 43 | Working hours across a DST change | remote work | unv. | | | Covered by time zone tool |
| 44 | Retirement income needed abroad | retirement | unv. | Atlas cost of living | | No: overlap |
| 45 | Pension tax by country | retirement | unv. | | tax treaties | No: legal risk |
| 46 | Medical travel cost comparison | medical travel | unv. | none | no open price data | No |
| 47 | Recovery time before flying | medical travel | unv. | none | clinical guidance | No: medical advice |
| 48 | Per diem calculator (business) | business travel | unv. | none | US GSA and DE BMF tables are open | Later: good candidate |
| 49 | Business trip expense report | business travel | unv. | | | Later: extension of splitter |
| 50 | Mileage reimbursement | business travel | unv. | none | IRS and HMRC rates are open | Later: good candidate |
| 51 | Deposit return deadline by country | relocation | unv. | none | tenancy law varies | No: legal risk |
| 52 | Rent increase calculator | relocation | measured | Atlas rent-increase pages | | No: duplicate |
| 53 | Moving boxes estimate | relocation | unv. | none | rules of thumb | Later |
| 54 | Change of address checklist | relocation | unv. | | | Covered by moving checklist |
| 55 | Holiday leave optimiser per state | travel | DE brückentage family | | regional holidays | Later: extend the long weekend tool |
| 56 | Children school holiday planner | lifestyle | unv. | none | school calendars, many sources | Later |

## Why these ten

Each answers one question with no account, works offline once loaded, costs
nothing to run, and either has measured demand (long weekends, commute,
moving checklist) or a clear tool intent in the result page where a
better-explained answer can compete. None duplicates an Atlas page; several
link into the Atlas (weather pages, holiday pages, moving and rent tools).

Rules that carry legal weight (Schengen) are implemented from the European
Commission's statement of the rule and the Council's wording of Regulation
(EU) No 610/2013, with their limits stated on the page. No immigration,
tax or medical rule beyond that is modelled.
