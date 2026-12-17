# Travel adapter checker: country data review (2026-12-17)

Tool: `travel-adapter-checker` (T0328), HOLD. Data: Wikidata snapshot in
`lib/tools-engine/data/countries.js` (CC0). Countries in `DATA_REVIEW` show the
warning "The plug or voltage data for this country is being checked against the
national standard." The tool stays HOLD until every listed country is checked
against a national or IEC source. No value is changed without such a source.

## Status per country

| ISO | Country | Snapshot (plugs, volts) | Why listed | Status |
|---|---|---|---|---|
| PL | Poland | C E, 230 | Snapshot had 220 and 230 V | **Corrected**: 230 V only. Source: IEC 60038 (230/400 V; "the evolution of 220/380 V and 240/415 V systems ... has been completed in Europe"), adopted in Poland as PN-EN 60038:2012. Removed from the list. |
| BR | Brazil | C N, 127 and 220 | Two voltages, Type N | **Partly confirmed**: INMETRO booklet: plugs of two or three pins, earth on the central pin (ABNT NBR 14136). Decree 97.280/1988 (planalto.gov.br) listed 220/127 V and 254/127 V networks, but it was revoked by Decree 10.810/2021, so voltages stay unconfirmed. IEC letters not stated by these sources. Stays listed. |
| SA | Saudi Arabia | G, 220 and 230 | Change from 127/220 V and Type A/B | Open. SASO pages answer 404 and the Intertek page 403. Search snippets of SASO (not readable, not used as a source) mention a change from 127/220 V to 230/400 V with 127 V still in use during a 10 year transition: the snapshot may leave out 127 V. Stays listed. |
| IN | India | C D, 230 | Plug list to confirm | Open. BIS IS 1293 pages answered 503; the voltage is defined in IS 12360, not read. Stays listed. |
| ZA | South Africa | C D N, 230 | Plug list to confirm (SANS 164) | **Partly confirmed**: Government Gazette 33763, R.1075 (19.11.2010, NRCS): plugs must comply with SANS 164-0 and parts 1 to 6, rated voltage not exceeding 250 V. Which IEC letters and the nominal voltage are not stated. Stays listed. |
| BO | Bolivia | A C, 115 and 230 | Two voltages | Open. No national source reached. |
| ID | Indonesia | C F, 127 and 230 | 127 V legacy | Open. No national source reached. |
| LR | Liberia | A B C E F, 120 and 220 | Mixed systems | Open. |
| LY | Libya | C F L, 127 and 230 | 127 V legacy | Open. |
| MG | Madagascar | C E J K, 127 and 220 | Mixed list | Open. |
| MA | Morocco | C E, 127 and 220 | 127 V legacy | Open. |
| KP | North Korea | A C F, 110 and 220 | No reliable source expected | Open. |
| MF | Saint-Martin | C F, 120 and 220 | French side, 230 V expected | Open. |

## Second pass (2026-12-17, archived copies approved by the owner)

- The Wayback Machine has a copy of iec.ch/world-plugs (snapshot 20261105005410, found with the archive.org availability API), but web.archive.org resets every connection from this environment (no HTTP answer, the environment network is not the cause: it is unrestricted). No IEC data could be read.
- Also tried: legacy.trade.gov Electric Current Worldwide (503), CIA World Factbook travel facts (discontinued, redirect), EDF SEI Guadeloupe and Saint-Martin documents (403), Energisa Brazil (403), BIS PM 1293 (503), JERC Goa supply code (404), Indonesian PUIL PDF (HTML page instead of the PDF), French, Belgian and Korean travel advice pages (no plug or voltage data).
- Read and used: INMETRO plug booklet (Brazil), Decree 97.280/1988 (Brazil, revoked), Government Gazette 33763 (South Africa). None confirms an IEC letter or a current nominal voltage, so no value was changed.
- Result: 12 countries remain unverified and keep the warning. Nothing was inferred from secondary sites.

## Sources tried (automated access, first pass)

| Source | Result |
|---|---|
| IEC World Plugs (iec.ch/world-plugs), every page | HTTP 403 (bot protection) |
| ITA trade.gov electrical standards | 503 and 404 |
| SASO (saso.gov.sa) campaign pages | 404 |
| Intertek SASO note | 403 |
| BIS India blog and PDF | 503 |
| gov.za SANS notice | PDF is a scanned image |
| URE Poland | no voltage data |
| INMETRO Brazil | 200, plug standard confirmed |
| IEC 60038:2009 (law.resource.org) | 200, voltage table read |

Bypassing bot protection (spoofed browser, Wayback Machine) was not used: it
needs the owner's approval.

## How to finish

Either the owner opens the IEC World Plugs page for the 12 countries in a
browser and sends the values (or approves reading an archived copy), or a
national source is provided per country. Then: correct the row, remove the ISO
code from `DATA_REVIEW`, update the test in
`tests/tools-engine-batch3-4.test.mjs`, and the tool can be proposed for
approval.
