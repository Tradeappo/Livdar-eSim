# The product, and the search layer under it

Generated from `reports/atlas/product-seo-map.json`, which is generated from
the taxonomy rather than written by hand. Every number here recomputes with
`node scripts/atlas/product-map.mjs --write`.

Livdar is an urban life system. Until 24 September the taxonomy described two
of its surfaces, relocation and connectivity, and had a weather section left
over from the first build. It now describes twelve, and the shape of the
programme changed as a result rather than just its size.

## The twelve surfaces

Every vertical belongs to exactly one surface and a test fails if one belongs
to two or to none.

| Surface | Stage | Families | Candidates | What is behind it |
| --- | --- | --- | --- | --- |
| Areas | discovery | 9 | 674,084 | stay booking, rental lead, venue booking, promoted listing |
| Move | transaction | 20 | 582,988 | relocation service, insurance, banking, moving service |
| Pulse | discovery | 5 | 376,520 | ticket, stay near venue, restaurant booking |
| Stay | intent | 5 | 375,470 | booking commission, rental lead, property lead |
| Work | intent | 4 | 324,839 | job listing, employer listing, coworking booking |
| Sport | discovery | 2 | 295,100 | rental, lesson, tour, club membership |
| Getting around | intent | 4 | 93,915 | transfer booking, pass, flight |
| Tools | intent | 8 | 77,021 | every other surface, because a tool ends in a decision |
| Climate | discovery | 2 | 65,962 | nothing directly |
| Community | discovery | 1 | 33,600 | event listing, membership |
| SIM and connectivity | transaction | 2 | 32,249 | eSIM, which is the part that already sells |
| Safety | discovery | 2 | 32,249 | insurance |

Read down the stage column and the programme's balance is visible:
1,477,515 candidates in discovery, 871,245 in intent, 615,237 in transaction.
That is the right shape for a product whose job is to be found early and
still be there at the decision, and it is the first time the programme could
be measured that way at all.

Climate is the only surface with nothing behind it. It is kept because it
feeds the others and it is the only surface still leashed to the active
markets, which is what stops it filling the inventory on its own. Its share
of candidates fell from 6 percent to 2.2 percent with this work, not because
anything was deleted but because the rest of the product arrived.

## What state the programme is really in

| Status | Families | Candidates |
| --- | --- | --- |
| blocked on a source | 56 | 2,646,542 |
| research needed | 2 | 193,494 |
| source ready | 5 | 63,073 |
| published | 1 | 60,888 |

One family is published. That is not a disappointing number, it is the
accurate one: 123 pages exist, all of them weather, and everything else in
this table is a combination that has been thought about rather than a page
that exists. The funnel exists precisely so those two things can never be
confused.

## The single biggest lever in the programme

Fourteen families are blocked on one source, `cost-of-living-verified`. Seven
more are blocked on `visa-rules-verified`, five on `events-verified`, four
each on `work-rules-verified`, `neighbourhood-facts-verified` and
`places-data-verified`.

| Source | Families it blocks |
| --- | --- |
| cost-of-living-verified | 14 |
| visa-rules-verified | 7 |
| events-verified | 5 |
| work-rules-verified | 4 |
| neighbourhood-facts-verified | 4 |
| places-data-verified | 4 |
| tax-rules-verified | 3 |
| rent-index-verified | 3 |
| salary-data-verified | 3 |

Nothing in the last two weeks of research changes a single one of those
numbers, and no amount of further keyword work will. The measured demand is
real and the pages cannot be built, which makes the next unit of effort a
data licensing question rather than a research question. That is the most
useful thing this report says.

## Top opportunities and groups

The ranking of families by opportunity, and the groups ordered by it, are
commercial policy and live in the private seo-data repository
(data-research/atlas-raw/reports/atlas/product-seo-map.md and
opportunities.json).

## What the map is not

It is not a publication plan. Every row is a combination that has passed a
judgement and no row has passed a gate. The ladder in
`docs/atlas-scale-limits.md` still starts at 250 pages, the first cohort
still has to be measured for two weeks, and nothing in the last two days
moves that.
