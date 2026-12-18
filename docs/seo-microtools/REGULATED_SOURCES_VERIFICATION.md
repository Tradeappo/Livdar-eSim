# Regulated tools: verification against official sources (2026-12-17)

Each rule value was read in the official text (EU Publications Office
repository for EUR-Lex documents, legislation.gov.uk, GOV.UK, eCFR). No
commercial or blog source was used. This is a source check, not the domain
review: the five rule checkers stay HOLD (riskClass regulated,
`domainReview` false) until the owner records a domain review.

| # | Claim in the engine | Verdict | Official text |
|---|---|---|---|
| 1 | EU261 amounts 250 / 400 / 600 EUR by distance band, intra-EU over 1,500 km is band (b) | Confirmed | Reg. (EC) 261/2004 Art. 7(1) |
| 2 | 50% reduction when a reroute arrives within 2 / 3 / 4 h | Confirmed until 22.10.2027 | Art. 7(2) |
| 3 | Delay compensation from 3 h at arrival; none for extraordinary circumstances | Confirmed | CJEU C-402/07 Sturgeon; Art. 5(3) |
| 4 | UK261 amounts 220 / 350 / 520 GBP | Confirmed (band (b) is 1,500 to 3,500 km for all flights; no intra-EU rule, as the engine already applies) | legislation.gov.uk, eur/2004/261 Art. 7 |
| 5 | Schengen: valid 3 months after departure, issued within 10 years | Confirmed | Reg. (EU) 2016/399 Art. 6(1)(a)(i) and (ii) |
| 6 | EU duty-free: 430 EUR air and sea, 300 EUR others, at least 150 EUR under 15; tobacco 200/100/50/250 g or lower 40/20/10/50 g; 4 L wine, 16 L beer, 1 L spirits or 2 L fortified, combinable to 100% | Confirmed with two wording corrections (applied) | Directive 2007/74/EC Arts. 7 to 10 |
| 7 | EU cash: declare 10,000 EUR or more | Confirmed | Reg. (EU) 2018/1672 Art. 3(1) |
| 8 | UK cash: declare 10,000 GBP or more | Confirmed for Great Britain; Northern Ireland differs (note added) | GOV.UK, take cash in and out of the UK |
| 9 | US: report more than 10,000 USD | Confirmed (exactly 10,000 is not reported) | 31 CFR 1010.340(a) |
| 10 | Montreal: 7 days damage, 21 days delay, lost after 21 days, action within 2 years | Confirmed | Montreal Convention Arts. 31(2), 17(3), 35(1) |

## Changes made from this check

- **EU261 from 23 October 2027**: Regulation (EU) 2026/2202 amends Reg.
  261/2004 from that date (delay compensation only when it exceeds 3 hours;
  the 50% reduction only for the over 3,500 km band with arrival no more than
  4 hours late; amounts per journey). The calculator has a flight date
  (default today) and applies those two rules to EU flights on or after
  `EU261_AMENDED_FROM` with a warning; partial reductions for earlier reroutes
  (new Art. 7(3)) are not modelled and the warning says so. UK261 unchanged.
- **Duty free**: limits now say that each Member State chooses the higher or
  lower tobacco limits (Art. 8) and that the under 15 goods limit is a floor
  of 150 EUR that a state may apply.
- **Cash**: limits now mention the Northern Ireland rule.
- Sources registry (`lib/tools-engine/sources.js`): checked date set to
  2026-12-17; the EU261 entry records the amendment.

## Note on access

EUR-Lex answers scripted clients with a bot check (HTTP 202); the CELEX links
in the pages are correct and open in a browser. The same texts were read
through `publications.europa.eu/resource/celex/<CELEX>`.
