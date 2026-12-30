// Recorded domain reviews of regulated engine tools, by slug.
//
// A record here sets `domainReview: true` on the tool (tools.js), which is what
// the quality gate check `risk.reviewed` and scripts/tools-engine/approve.mjs
// wait for. It is a source check, not an approval: the tool keeps its status
// (HOLD) until the owner approves it.
//
// Method (docs/seo-microtools/DOMAIN_REVIEW_PACK.md and the batch 21 and 28
// regulated families): every rule value, threshold and formula the tool uses is
// compared with the official text it names, read on the review date; the worked
// examples are run through the engine; scope and limits are checked for an honest
// "simulation, not advice" statement. Outcome PASS, or FIX_THEN_PASS when wording
// or a value was corrected from the official source in the same change (with a
// test). A record without sources carries a note saying why (no rule value in
// the tool). Tools that could not be verified stay out of this file and on HOLD.
//
// Never listed here: health tools (BLOCKED), jurisdiction payroll and tax tools
// (owner rule: they stay HOLD) and odds-calculator (owner: HOLD).

const read = (name, url) => ({ name: `${name}, read on 20 December 2026`, url });
const read21 = (name, url) => ({ name: `${name}, read on 21 December 2026`, url });
const read27 = (name, url) => ({ name: `${name}, read on 27 December 2026`, url });
const read28 = (name, url) => ({ name: `${name}, read on 28 December 2026`, url });

export const DOMAIN_REVIEWS = {
  'pmi-calculator': {
    // 2026-12-21 re-read of the CFPB page: request at a scheduled 80 % of the original value, automatic end at 78 %, and
    // the month after the midpoint of the amortization schedule. The engine equals this; the PMI rate is the reader's
    // own quote, no rate is claimed. No live tool computes PMI (mortgage-calculator has no PMI input).
    date: '2026-12-21', outcome: 'FIX_THEN_PASS',
    sources: [
      read('12 U.S.C. 4901, Homeowners Protection Act, definitions (govinfo)', 'https://www.govinfo.gov/content/pkg/USCODE-2023-title12/html/USCODE-2023-title12-chap49-sec4901.htm'),
      read('12 U.S.C. 4902, Homeowners Protection Act, termination of private mortgage insurance (govinfo)', 'https://www.govinfo.gov/content/pkg/USCODE-2023-title12/html/USCODE-2023-title12-chap49-sec4902.htm'),
      read('Consumer Financial Protection Bureau: When can I remove private mortgage insurance (PMI) from my loan? (last reviewed 28 August 2026)', 'https://www.consumerfinance.gov/ask-cfpb/when-can-i-remove-private-mortgage-insurance-pmi-from-my-loan-en-202/'),
    ],
  },
  'bacon-curing-calculator': {
    date: '2026-12-20', outcome: 'FIX_THEN_PASS',
    sources: [read('eCFR: 9 CFR 424.22(b), nitrite in bacon (up to date as of 17 December 2026)', 'https://www.ecfr.gov/current/title-9/chapter-III/subchapter-E/part-424/subpart-C/section-424.22')],
  },
  'selic-monetary-correction-calculator': {
    date: '2026-12-20', outcome: 'PASS',
    sources: [
      read('Banco Central do Brasil, SGS series 4390, Selic accumulated in the month: all 389 months of the snapshot equal the live series', 'https://api.bcb.gov.br/dados/serie/bcdata.sgs.4390/dados?formato=json'),
      read('Banco Central do Brasil open data portal: series 4390 (unit, periodicity, ODbL licence)', 'https://dadosabertos.bcb.gov.br/dataset/4390-taxa-de-juros---selic-acumulada-no-mes'),
    ],
  },
  'train-delay-compensation-calculator': {
    // 2026-12-21 re-read of Article 19: 25 % for 60 to 119 minutes, 50 % from 120 minutes (1); legs and return tickets
    // (3); delay outside the Union not counted (4); EUR 4 threshold allowed (8); no right when informed before buying (9);
    // extraordinary circumstances exempt, staff strikes not exempt (10). All equal the engine and its limits.
    // 2026-12-27 non-author review of the wording change 2fbe4f48: Article 19(10) points (a) extraordinary circumstances
    // not connected with the railway (extreme weather, major natural disasters, major public health crises), (b) fault
    // of the passenger and (c) third-party behaviour, and its second subparagraph (staff strikes, other undertakings on
    // the same infrastructure and infrastructure or station managers do not exempt); recital 37 (an exceptional natural
    // catastrophe, as distinct from normal seasonal weather such as autumnal storms); Article 19(1). The texts equal
    // them; the first FAQ answer now also names the passenger's own fault (point (b)).
    date: '2026-12-27', outcome: 'FIX_THEN_PASS',
    sources: [
      read27('EUR-Lex: Regulation (EU) 2021/782, Article 19(1) and (10) and recital 37', 'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32021R0782'),
      read21('EUR-Lex: Regulation (EU) 2021/782, Articles 2, 18 and 19', 'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32021R0782'),
      read('European Commission, Your Europe: Rail passenger rights', 'https://europa.eu/youreurope/citizens/travel/passenger-rights/rail/index_en.htm'),
    ],
  },
  'mileage-reimbursement-calculator': {
    date: '2026-12-20', outcome: 'FIX_THEN_PASS',
    sources: [],
    note: 'No rule value to check: the rate is a reader input and no official rate is claimed; the limits now say it is not tax advice.',
  },
  'per-diem-calculator': {
    date: '2026-12-20', outcome: 'FIX_THEN_PASS',
    sources: [read('eCFR: 41 CFR 301-11.20, M&IE on travel days (up to date as of 17 December 2026)', 'https://www.ecfr.gov/current/title-41/subtitle-F/chapter-301/subchapter-B/part-301-11/subpart-B/section-301-11.20')],
  },
  'flight-delay-compensation-calculator': {
    // 2026-12-27 non-author review of the wording change 2fbe4f48, against the Official Journal text of Regulation (EU)
    // 2026/2202: new Article 7(1) (a) EUR 250 up to 1,500 km, (b) EUR 400 within the Union over 1,500 km and other
    // journeys of 1,500 to 3,500 km, (c) EUR 600 otherwise; Article 7(2) halves point (c) only, for an arrival no more
    // than 4 hours late after a rerouting or a delay; Article 7(3) for a rerouting after a cancellation that departs
    // more than 1 hour early. "Only over 3,500 km and not within the EU" and the halving note equal the text; that a
    // rerouting departing up to 1 hour early falls under neither rule is stated in the tool as a reading, not a rule.
    date: '2026-12-27', outcome: 'FIX_THEN_PASS',
    sources: [
      read27('EUR-Lex: Regulation (EU) 2026/2202, OJ L of 2 October 2026, new Article 7(1) to (3) (applies from 23 October 2027)', 'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=OJ:L_202602202'),
      read('EUR-Lex: Regulation (EC) No 261/2004, Articles 5 to 7', 'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32004R0261'),
      read('EUR-Lex: Regulation (EU) 2026/2202, OJ L of 2 October 2026 (amended Articles 6 and 7; applies from 23 October 2027), English text', 'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=OJ:L_202602202'),
      read('legislation.gov.uk: UK Regulation 261/2004, Article 7', 'https://www.legislation.gov.uk/eur/2004/261/article/7'),
    ],
  },
  'passport-validity-checker': {
    // 2026-12-27 non-author review of the limit added in 2fbe4f48: the FCDO entry requirements for Bosnia and
    // Herzegovina, Montenegro and Cyprus (pages updated 15 December 2026) each ask for a passport issued less than
    // 10 years before the day you arrive (or enter). The limit and its three examples equal them.
    date: '2026-12-27', outcome: 'FIX_THEN_PASS',
    sources: [
      read27('GOV.UK foreign travel advice: Bosnia and Herzegovina, Montenegro and Cyprus, entry requirements (updated 15 December 2026)', 'https://www.gov.uk/foreign-travel-advice/bosnia-and-herzegovina/entry-requirements'),
      read('EUR-Lex: Schengen Borders Code, Regulation (EU) 2016/399, consolidated text of 10 July 2024, Article 6(1)(a)', 'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:02016R0399-20240710'),
      read('Council of the EU: Practical Handbook for Border Guards, section 3.1 (ST 14348/22 ADD 1)', 'https://data.consilium.europa.eu/doc/document/ST-14348-2022-ADD-1/en/pdf'),
    ],
  },
  'eu-duty-free-allowance-checker': {
    date: '2026-12-20', outcome: 'PASS',
    sources: [
      read('EUR-Lex: Council Directive 2007/74/EC, Articles 7 to 12', 'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32007L0074'),
      read('European Commission, Your Europe: alcohol, tobacco and cash allowances (last checked 21 September 2026)', 'https://europa.eu/youreurope/citizens/travel/carry/alcohol-tobacco-cash/index_en.htm'),
      read('Gesetze im Internet: Einreise-Freimengen-Verordnung, section 2', 'https://www.gesetze-im-internet.de/ef-vo_2008/__2.html'),
      read('oesterreich.gv.at: importing other goods', 'https://www.oesterreich.gv.at/themen/eu_und_international/einfuhr-von-waren-nach-oesterreich-und-zoll/1/Seite.2960303.html'),
      read('douane.gouv.fr: allowances in value and quantity', 'https://www.douane.gouv.fr/fiche/franchises-douanieres-et-fiscales-en-valeur-et-en-quantites'),
    ],
  },
  'cash-declaration-checker': {
    // 2026-12-20 PASS; 2026-12-21 re-read: EUR 10,000 or more entering or leaving the EU (Article 3), GBP 10,000 or more
    // between Great Britain and outside the UK, a family or group counting as one amount, Northern Ireland EUR 10,000
    // (GOV.UK page updated 31 October 2024; the old guidance URL now redirects there, the source link is updated), and
    // more than USD 10,000 for the United States (31 CFR 1010.340(a)): all equal the tool.
    date: '2026-12-21', outcome: 'FIX_THEN_PASS',
    sources: [
      read21('EUR-Lex: Regulation (EU) 2018/1672, Articles 3 and 4', 'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32018R1672'),
      read21('GOV.UK Content API: Take cash in and out of the UK (page updated 31 October 2024)', 'https://www.gov.uk/api/content/take-cash-in-out-uk'),
      read21('eCFR: 31 CFR 1010.340 (up to date as of 17 December 2026)', 'https://www.ecfr.gov/current/title-31/subtitle-B/chapter-X/part-1010/subpart-C/section-1010.340'),
    ],
  },
  'baggage-claim-deadline-calculator': {
    date: '2026-12-20', outcome: 'PASS',
    sources: [read('EUR-Lex: Montreal Convention 1999, Articles 17, 31 and 35 (OJ L 194, 18.7.2001)', 'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:22001A0718(01)')],
  },
  'deposit-return-deadline-calculator': {
    date: '2026-12-20', outcome: 'FIX_THEN_PASS',
    sources: [
      read('Service-Public.fr: Dépôt de garantie dans un bail d’habitation (vérifié le 9 juin 2026)', 'https://www.service-public.fr/particuliers/vosdroits/F31269'),
      read('BOE: Ley 29/1994 de Arrendamientos Urbanos, artículo 36, consolidated text', 'https://www.boe.es/buscar/act.php?id=BOE-A-1994-26003'),
      read('GOV.UK: Tenancy deposit protection', 'https://www.gov.uk/tenancy-deposit-protection'),
    ],
  },
  'international-driving-permit-checker': {
    // 2026-12-28, second non-author review (the compliance session, not the author of e8d9e251): Nigeria. Re-read
    // through the GOV.UK Content API on 28 December 2026: the table (page updated 29 January 2025) lists Nigeria with
    // "1968" and no note; the FCDO travel advice (Safety and security, updated 17 December 2026) says "You can drive in
    // Nigeria with a UK driving licence for up to 3 months", a 1968 IDP beyond that and a Nigerian licence for stays of
    // more than a year. The two differ, so the checker gives no verdict for a UK photocard or paper licence, quotes both
    // sources with their dates and names the FRSC and the Nigerian High Commission; the Crown dependency licences keep
    // "check with the embassy" and every other country is unchanged (checked: Ghana still "needed").
    // 2026-12-20 PASS. 2026-12-28, non-author review (the consolidation session, not the author of 4e9520bf) of the
    // Gibraltar, Guernsey, Jersey and Isle of Man licences. The GOV.UK notes, re-read on 28 December 2026 (page updated
    // 29 January 2025), name these photocard licences with the UK one in Belgium (up to 6 months), Portugal (up to 185
    // days), Denmark (up to 90 days) and Czechia (no IDP, while "a licence from the Isle of Man" may need one), and only
    // some of them in Malta (Guernsey and the Isle of Man "may need an IDP") and Estonia (the Isle of Man "will need" one).
    // The engine follows a note for these licences only where it names Gibraltar, Guernsey and Jersey together (crownOk,
    // 21 rows) or the Isle of Man with nothing else said about it (iomOk, 15 rows); every other note keeps "check with
    // the embassy", a paper licence is unchanged, and the test recomputes both flags from the 144 notes row by row.
    date: '2026-12-28', outcome: 'PASS',
    sources: [
      read('GOV.UK Content API: Driving abroad, international driving permit (page updated 29 January 2025; the 144 rows equal the snapshot)', 'https://www.gov.uk/api/content/driving-abroad'),
      read('GOV.UK: Get an international driving permit', 'https://www.gov.uk/driving-abroad/get-an-idp'),
      read28('GOV.UK Content API: Driving abroad (page updated 29 January 2025), the notes of Belgium, Czechia, Denmark, Estonia, Malta and Portugal', 'https://www.gov.uk/api/content/driving-abroad'),
      read28('GOV.UK Content API: FCDO travel advice, Nigeria, Safety and security (updated 17 December 2026)', 'https://www.gov.uk/api/content/foreign-travel-advice/nigeria'),
    ],
  },
  'pet-travel-document-checklist': {
    // 2026-12-20 PASS; 2026-12-21 re-read: the wait depends on the vaccine (at least 21 full days, GOV.UK example 30 days),
    // so the wait is now an input (default 21, minimum 21) with the warning in the result, answer, method and limits.
    date: '2026-12-21', outcome: 'FIX_THEN_PASS',
    sources: [read21('GOV.UK Content API: Bringing your pet dog, cat or ferret to Great Britain (page updated 24 October 2024: microchip, rabies vaccination and the vaccine-dependent wait, blood test, tapeworm, 5 pets)', 'https://www.gov.uk/api/content/bring-pet-to-great-britain')],
  },
  'etias-eta-checker': {
    // UK ETA: fee GBP 20 with no refund, 2 years or until the passport expires, decision within a day and at most
    // 3 working days, 6 months (Creative Worker 3 months), permitted paid engagement, landside transit, and the
    // exemptions. Fixed: a UK visa exempts too; the Ireland residence condition is now stated.
    // 2026-12-27, independent review of the field display rules: airside transit needs no ETA, but the GOV.UK
    // transit visa page says someone changing flights without passing UK border control "might need a Direct Airside
    // Transit visa" and that "what you need to do depends on your nationality". The airside verdict ignored that.
    // Fixed: a visa national, or someone unsure of their group, in airside transit is told no ETA but to check the
    // Direct Airside Transit visa on GOV.UK (airsideCheck); the method says so. The United States, Canada, Australia
    // and European country choices keep the plain airside verdict (a European visa national picks the visa choice).
    date: '2026-12-27', outcome: 'FIX_THEN_PASS',
    sources: [
      read21('GOV.UK Content API: Get an electronic travel authorisation (ETA) to visit the UK (page updated 28 May 2025)', 'https://www.gov.uk/api/content/eta'),
      { name: 'GOV.UK Content API: Visa to pass through the UK in transit (page updated 13 November 2024), read on 27 December 2026', url: 'https://www.gov.uk/api/content/transit-visa' },
    ],
  },
  'notice-period-calculator': {
    // 2026-12-20 PASS (s.86). 2026-12-28, non-author review (the consolidation session, not the author of 2fbe4f48 and
    // 3c7b5aa1) of how continuous employment is counted. legislation.gov.uk, read on 28 December 2026 (both pages up to
    // date with the changes in force on or before 23 December 2026): s.210 (2), in a period of continuous employment
    // expressed in months or years "a month means a calendar month" and "a year means a year of twelve calendar months";
    // s.211 (1), the period "begins with the day on which the employee starts work" and "ends with the day by reference
    // to which the length of the employee's period of continuous employment is to be ascertained". GOV.UK, Continuous
    // employment: "calculated from the first day of work". The engine counts calendar months from the first day of work
    // through the day notice is given, both days included, and the method cites each section for its part. Engine run:
    // started 11 January 2026, notice on 10 February 2026 is one month (1 week, ending 17 February), on 9 February no
    // statutory notice; started 12 January 2025, notice on 11 January 2027 is 2 years (2 weeks), on 10 January 1 week.
    date: '2026-12-28', outcome: 'PASS',
    sources: [
      read('legislation.gov.uk: Employment Rights Act 1996, section 86, current version', 'https://www.legislation.gov.uk/ukpga/1996/18/section/86'),
      read28('legislation.gov.uk: Employment Rights Act 1996, section 210, current version', 'https://www.legislation.gov.uk/ukpga/1996/18/section/210'),
      read28('legislation.gov.uk: Employment Rights Act 1996, section 211, current version', 'https://www.legislation.gov.uk/ukpga/1996/18/section/211'),
      read27('GOV.UK Content API: Continuous employment (last updated 12 June 2018)', 'https://www.gov.uk/api/content/continuous-employment-what-it-is'),
    ],
  },
  'inheritance-share-calculator': {
    // 2026-12-20 FIX_THEN_PASS; 2026-12-21 re-read: § 1931 (1) one quarter next to the first order, one half next to the
    // second order or grandparents; (2) whole estate with none of them (the tool stops there, not modelled); (4)
    // Gütertrennung with one or two children in equal shares; § 1371 (1) plus one quarter in Zugewinngemeinschaft.
    // The engine and its 3 examples equal the text; the cases it does not compute stop with a stated scope.
    // 2026-12-27, non-author review (the release owner session, not the author of e2c40a15 and 0bc75fee) of the split
    // per person and the follow-ups. The BGB was read on dejure.org because gesetze-im-internet.de answered 502 from this
    // environment: § 1924 (3) and (4), the descendants of a child who died take its place and children inherit in equal
    // parts; § 1925 (2) and (3), both parents in equal parts, a parent who died replaced by his or her descendants and,
    // with none, the other parent alone; § 1926 (1) and (2), the third order is the grandparents and their descendants
    // (not split, as the tool says); § 1931 (1) to (4) and § 1371 (1) as recorded before; § 1482, the deceased's share of
    // the Gesamtgut belongs to the estate; § 1483 (1), third sentence, with a continued community agreed by marriage
    // contract it does not. EUR-Lex, Regulation (EU) No 650/2012: Article 21 (1) the law of the last habitual residence,
    // Article 22 (1) the choice of the law of a nationality, Article 23 (1) and (2) (b) that law decides the shares, the
    // spouse's included, Article 1 (2) (d) and Article 83 (1). Engine run on every regime, relatives and parents option:
    // the spouse takes 1/4 or 1/2, plus 1/4 in Zugewinngemeinschaft, 1/2 or 1/3 with Gütertrennung and one or two
    // children, the whole estate with none of the relatives; each child 1/n of the rest; each parent 1/2 of it, the
    // surviving parent all of it or 1/2 next to the other parent's descendants; neither parent alive, not split. With a
    // will the form shows only the law and the will. The answer's fractions and the 3 examples equal the engine. Not
    // blocking: the law hint leaves out the exception of Article 21 (2) (a State the deceased was manifestly more closely
    // connected with) and Article 83 (deaths from 17 August 2015); both are covered by "in doubt, ask a notary".
    date: '2026-12-27', outcome: 'PASS',
    sources: [
      read21('Gesetze im Internet: § 1931 BGB', 'https://www.gesetze-im-internet.de/bgb/__1931.html'),
      read21('Gesetze im Internet: § 1371 BGB', 'https://www.gesetze-im-internet.de/bgb/__1371.html'),
      read27('dejure.org: § 1924 BGB, heirs of the first order', 'https://dejure.org/gesetze/BGB/1924.html'),
      read27('dejure.org: § 1925 BGB, heirs of the second order', 'https://dejure.org/gesetze/BGB/1925.html'),
      read27('dejure.org: § 1926 BGB, heirs of the third order', 'https://dejure.org/gesetze/BGB/1926.html'),
      read27('dejure.org: § 1482 BGB, Gütergemeinschaft ended by death', 'https://dejure.org/gesetze/BGB/1482.html'),
      read27('dejure.org: § 1483 BGB, continued Gütergemeinschaft', 'https://dejure.org/gesetze/BGB/1483.html'),
      read27('EUR-Lex: Regulation (EU) No 650/2012, Articles 1, 21, 22, 23 and 83', 'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32012R0650'),
    ],
  },
  'late-payment-interest-calculator': {
    // 2026-12-21, values for the first half of 2027 (deploy on or after 1 January 2027). Directive 2011/7/EU: reference
    // rate plus at least 8 points, simple interest (Article 2 (6), (7)); for the first semester the rate in force on 1 January
    // (Article 3 (2)); at least EUR 40 (Article 6). ECB: main refinancing operations 2.90% from 23 December 2026, so 2.90%
    // on 1 January 2027. § 288 BGB: 5 points, 9 points without a consumer, EUR 40 lump sum. § 247 (1) BGB: the base rate
    // moves on 1 January by the change of the ECB rate since the last change (2.40% to 2.90%), so 1.52% + 0.50 = 2.02%;
    // confirmed by the Bundesbank press release of 22 December 2026 (2.02% from 1 January 2027, before 1.52%). UK: 8 points over the Bank Rate in force on
    // 31 December for interest that starts to run 1 January to 30 June (Order 2002 article 4); Bank Rate 4.00% since
    // 5 November 2026; fixed sums 40, 70 or 100 pounds (1998 Act section 5A). Engine, answer, FAQ and tests switched
    // from the second half 2026 values (2.40%, 1.52%, 3.75%).
    // 2026-12-27, second review, by the release owner (not the author) of the band fix dca9300a. Section 5A (2) sets the
    // fixed sum by the debt in pounds: less than 1,000 gives 40; 1,000 or more but less than 10,000 gives 70; 10,000 or
    // more gives 100 (read again on legislation.gov.uk). The Act says nothing about a debt in another currency, so the
    // tool converts the debt for the band test only, at the dated ECB euro reference rates already in data/fx-rates.js
    // (17 December 2026, 1 EUR = 0.83848 GBP, the same value as the ECB data portal), names the conversion and its date in
    // the result, gives no band for a currency without an ECB rate (ukGbpOnly), and says in the limits that near a band
    // limit the rate of another day can give another band (a sentence asked for in this review). Engine run: 10,000 GBP
    // gives 100; 10,000 EUR is 8,384.80 GBP and gives 70; 1,000 EUR is 838.48 GBP and gives 40; 1,000 GBP gives 70;
    // 999.99 GBP gives 40; 11,926.40 EUR is 10,000.05 GBP and gives 100; AED gives no band. Interest, the reference rates
    // and the EU and German EUR 40 do not change; the default currency becomes GBP.
    date: '2026-12-27', outcome: 'FIX_THEN_PASS',
    sources: [
      { name: 'legislation.gov.uk: Late Payment of Commercial Debts (Interest) Act 1998, section 5A, read on 27 December 2026', url: 'https://www.legislation.gov.uk/ukpga/1998/20/section/5A' },
      { name: 'European Central Bank data portal: euro reference rate of the pound sterling on 17 December 2026 (0.83848), read on 27 December 2026', url: 'https://data-api.ecb.europa.eu/service/data/EXR/D.GBP.EUR.SP00.A?startPeriod=2026-12-17&endPeriod=2026-12-17' },
      read21('EUR-Lex: Directive 2011/7/EU, Articles 2, 3 and 6', 'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32011L0007'),
      read21('European Central Bank: key ECB interest rates (main refinancing operations 2.90% from 23 December 2026)', 'https://www.ecb.europa.eu/stats/policy_and_exchange_rates/key_ecb_interest_rates/html/index.en.html'),
      read21('Gesetze im Internet: § 288 BGB', 'https://www.gesetze-im-internet.de/bgb/__288.html'),
      read21('Gesetze im Internet: § 247 BGB', 'https://www.gesetze-im-internet.de/bgb/__247.html'),
      read21('Deutsche Bundesbank: Basiszinssatz (1.52% from 1 July 2026)', 'https://www.bundesbank.de/de/bundesbank/organisation/agb-und-regelungen/basiszinssatz-607820'),
      { name: 'Deutsche Bundesbank: press release of 22 December 2026, base rate 2.02% from 1 January 2027, read on 24 December 2026', url: 'https://www.bundesbank.de/de/presse/pressemitteilungen/bekanntgabe-des-basiszinssatzes-zum-1-januar-2027-anpassung-auf-2-02--1019710' },
      read21('legislation.gov.uk: Late Payment of Commercial Debts (Rate of Interest) (No. 3) Order 2002, article 4', 'https://www.legislation.gov.uk/uksi/2002/1675/article/4'),
      read21('legislation.gov.uk: Late Payment of Commercial Debts (Interest) Act 1998, section 5A', 'https://www.legislation.gov.uk/ukpga/1998/20/section/5A'),
      read21('Bank of England: Bank Rate history (4.00% from 5 November 2026)', 'https://www.bankofengland.co.uk/boeapps/database/Bank-Rate.asp'),
    ],
  },
  'motorway-vignette-checker': {
    // 2026-12-21, Austrian tariffs from 1 January 2027 (deploy on or after that day): car 9.80, 13.00, 32.60 and 108.90,
    // motorcycle 3.90, 5.20, 13.00 and 43.50 (ASFINAG help page, which also lists the tariffs until 31 December 2026 the
    // tool used before). Switzerland CHF 40 (FOCBS); Czechia price list valid from 1 January 2026 (CZK 230, 300, 480,
    // 2,570, standard fuel) and Slovakia (EUR 8.10, 10.80, 17.10, 90) equal the tool. Hungary: rates valid from 1 January
    // 2027 (D1 5,630, 6,990, 11,320, annual 62,560; D1M 2,810, 3,490, 5,660), switched. Slovenia: the DARS shop, read
    // on 2026-12-24, lists 2A 16, 32, 117.50 and class 1 8, 32, 58.70, equal to the tool.
    // 2026-12-24: the vehicle option said "Car, van or motorhome", but the prices are Slovenian class 2A and Hungarian D1;
    // vans can be class 2B (Slovenia) or D2 (Hungary, category N1), which cost more. The option is now the passenger car, with a limit note.
    // 2026-12-27 non-author review of the validity windows in b608a4f5: ASFINAG, the 2-month vignette "Gilt zwei Monate ab
    // dem gewählten Gültigkeitsbeginn" (start 10.11.2026, last day 10.01.2027); Hungary, the monthly e-vignette is valid
    // from the starting day until the 24th hour of the same day (by number) in the following month, or until midnight on
    // the last day of that month. The engine's calendar windows (15 March to 15 April is 32 days) equal both.
    date: '2026-12-27', outcome: 'FIX_THEN_PASS',
    sources: [
      read27('ASFINAG: Vignette, validity of the 2-month vignette', 'https://help.asfinag.at/vignette-und-streckenmaut/vignette/'),
      read27('Nemzeti Útdíjfizetési Szolgáltató (Hungary): e-vignette rates and validity of the monthly e-vignette', 'https://nemzetiutdij.hu/en/e-vignette/tolls/e-vignette-rates'),
      read21('ASFINAG: Vignette, tariffs until 31 December 2026 and from 1 January 2027', 'https://help.asfinag.at/vignette-und-streckenmaut/vignette/'),
      read21('Federal Office for Customs and Border Security (Switzerland): vignette FAQ', 'https://www.bazg.admin.ch/en/faq-vignette-and-e-vignette-purchase'),
      read21('SFDI (Czechia): electronic vignette price list (valid from 1 January 2026)', 'https://edalnice.gov.cz/en/price-list/index.html'),
      read21('NDS (Slovakia): types and prices of e-vignettes', 'https://eznamka.sk/en/evignettes/types-and-prices'),
      { name: 'DARS (Slovenia): official e-vignette webshop, prices by toll class, read on 24 December 2026', url: 'https://evinjeta.dars.si/en' },
      read21('Nemzeti Útdíjfizetési Szolgáltató (Hungary): e-vignette rates, valid from 1 January 2027', 'https://nemzetiutdij.hu/en/e-vignette/tolls/e-vignette-rates'),
    ],
  },
};
