// Data sources the engine tools read, with licence and freshness.
//
// The Atlas registry (lib/atlas/sources/registry.js) stays the owner of the
// Atlas sources; this file only lists what the engine tools use, and points
// at the Atlas store a dataset is built from. A tool may cite only an id that
// is listed here, and only a source whose licence allows commercial reuse.

export const ENGINE_SOURCES = {
  wikidata: {
    id: 'wikidata', provider: 'Wikidata (Wikimedia Foundation)', dataset: 'Driving side (P1622), plug type (P2853) and mains voltage (P2884) of countries, current statements only',
    url: 'https://www.wikidata.org/', licence: 'CC0 1.0 (public domain dedication)', commercialReuse: true, storageRights: true,
    attribution: 'Source: Wikidata (CC0).',
    store: 'snapshot in lib/tools-engine/data/countries.js', derived: null,
    refresh: 'yearly rebuild with the query in the file header; built 2026-12-17; DATA_REVIEW lists values to confirm', cost: 0, state: 'built',
  },
  eu261: {
    id: 'eu261', provider: 'European Union (EUR-Lex) and UK legislation.gov.uk', dataset: 'Regulation (EC) No 261/2004, Articles 5 to 8, and the UK retained version (amounts cited, nothing copied)',
    url: 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32004R0261', licence: 'EU legal acts: reuse allowed (Commission Decision 2011/833/EU); UK: Open Government Licence v3.0', commercialReuse: true, storageRights: true,
    attribution: 'Source: Regulation (EC) No 261/2004 (EUR-Lex); UK Regulation 261/2004 (legislation.gov.uk, OGL v3.0).',
    store: 'constants EU261 in lib/tools-engine/engines/plan2.js', derived: null,
    refresh: 'on any amendment of the Regulation; checked 2026-12-17 against the official text; amended by Regulation (EU) 2026/2202 from 2027-10-23, modelled by EU261_AMENDED_FROM', cost: 0, state: 'built',
  },
  schengenCode: {
    id: 'schengenCode', provider: 'European Union (EUR-Lex)', dataset: 'Schengen Borders Code, Regulation (EU) 2016/399, Article 6(1)(a)',
    url: 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32016R0399', licence: 'EU legal acts: reuse allowed (Commission Decision 2011/833/EU)', commercialReuse: true, storageRights: true,
    attribution: 'Source: Regulation (EU) 2016/399 (EUR-Lex).',
    store: 'rule in lib/tools-engine/engines/plan2.js passportValidity', derived: null,
    refresh: 'on any amendment; checked 2026-12-17 against the official text', cost: 0, state: 'built',
  },
  euAllowances: {
    id: 'euAllowances', provider: 'European Union (Your Europe)', dataset: 'Duty-free allowances for travellers entering the EU (Council Directive 2007/74/EC as published on Your Europe)',
    url: 'https://europa.eu/youreurope/citizens/travel/carry/alcohol-tobacco-cash/index_en.htm', licence: 'European Commission reuse policy (Decision 2011/833/EU)', commercialReuse: true, storageRights: true,
    attribution: 'Source: Your Europe, European Union.',
    store: 'constants EU_ALLOWANCE in lib/tools-engine/engines/plan2.js', derived: null,
    refresh: 'yearly check; checked 2026-12-17 against the official text', cost: 0, state: 'built',
  },
  cashRules: {
    id: 'cashRules', provider: 'EUR-Lex, GOV.UK and eCFR', dataset: 'Cash declaration thresholds: Regulation (EU) 2018/1672 Art. 3; GOV.UK guidance; 31 CFR 1010.340',
    url: 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32018R1672', licence: 'EU reuse policy; Open Government Licence v3.0; US federal work (public domain)', commercialReuse: true, storageRights: true,
    attribution: 'Sources: Regulation (EU) 2018/1672; GOV.UK (OGL v3.0); 31 CFR 1010.340.',
    store: 'constants CASH_RULES in lib/tools-engine/engines/plan2.js', derived: null,
    refresh: 'yearly check; checked 2026-12-17 against the official text', cost: 0, state: 'built',
  },
  montreal1999: {
    id: 'montreal1999', provider: 'European Union (EUR-Lex)', dataset: 'Convention for the Unification of Certain Rules for International Carriage by Air (Montreal, 1999), Articles 17, 31 and 35',
    url: 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:22001A0718(01)', licence: 'EU reuse policy (Decision 2011/833/EU)', commercialReuse: true, storageRights: true,
    attribution: 'Source: Montreal Convention 1999, OJ L 194, 18.7.2001 (EUR-Lex).',
    store: 'deadlines in lib/tools-engine/engines/plan2.js baggageClaim', derived: null,
    refresh: 'fixed treaty text; checked 2026-12-17 against the official text', cost: 0, state: 'built',
  },
  ourairports: {
    id: 'ourairports', provider: 'OurAirports', dataset: 'airports.csv',
    url: 'https://ourairports.com/data/', licence: 'public-domain', commercialReuse: true, storageRights: true,
    attribution: 'Airport data: OurAirports (public domain).',
    store: 'data/atlas/entities/airports.json', derived: 'public/toolkit/data/places.json',
    refresh: 'weekly (Atlas source entry ourairports, maxAgeDays 60)', cost: 0, state: 'built',
  },
  geonames: {
    id: 'geonames', provider: 'GeoNames', dataset: 'cities with population and time zone',
    url: 'https://www.geonames.org/', licence: 'CC BY 4.0', commercialReuse: true, storageRights: true,
    attribution: 'City data: GeoNames, CC BY 4.0.',
    store: 'data/atlas/entities/cities/*.json', derived: 'public/toolkit/data/places.json (cities of 150,000 people or more)',
    refresh: 'with the Atlas city build', cost: 0, state: 'built',
  },
  'iana-tz': {
    id: 'iana-tz', provider: 'IANA', dataset: 'Time Zone Database, as shipped in the browser and in Node (Intl)',
    url: 'https://www.iana.org/time-zones', licence: 'public-domain', commercialReuse: true, storageRights: true,
    attribution: 'Time zone rules: IANA Time Zone Database.',
    store: 'runtime (Intl.DateTimeFormat); no copy in the repository', derived: null,
    refresh: 'follows the browser and Node release', cost: 0, state: 'built',
  },
  nwsHeatIndex: {
    id: 'nwsHeatIndex', provider: 'NOAA National Weather Service (Weather Prediction Center)', dataset: 'The heat index equation (Rothfusz regression, NWS SR 90-23, with the simple formula and adjustments)',
    url: 'https://www.wpc.ncep.noaa.gov/html/heatindex_equation.shtml', licence: 'public-sector (US federal work)', commercialReuse: true, storageRights: true,
    attribution: 'Heat index: NOAA National Weather Service.',
    store: 'formula in lib/tools-engine/engines/weather.js', derived: null,
    refresh: 'fixed formula; checked 2026-12-17 against the NWS page', cost: 0, state: 'built',
  },
  nwsWindChill: {
    id: 'nwsWindChill', provider: 'NOAA National Weather Service', dataset: 'Wind chill index of 2001 (NWS and Environment Canada), with its validity range',
    url: 'https://www.weather.gov/safety/cold-wind-chill-chart', licence: 'public-sector (US federal work)', commercialReuse: true, storageRights: true,
    attribution: 'Wind chill: NOAA National Weather Service.',
    store: 'formula in lib/tools-engine/engines/weather.js', derived: null,
    refresh: 'fixed formula; checked 2026-12-17', cost: 0, state: 'built',
  },
  kmkOberstufe: {
    id: 'kmkOberstufe', provider: 'Kultusministerkonferenz (KMK)', dataset: 'Vereinbarung zur Gestaltung der gymnasialen Oberstufe und der Abiturpruefung: the 15 point scale and the formula for the Abitur average (Anlage)',
    url: 'https://www.kmk.org/fileadmin/veroeffentlichungen_beschluesse/1972/1972_07_07-Vereinbarung-Gestaltung-Sek2.pdf', licence: 'official text (public body)', commercialReuse: true, storageRights: true,
    attribution: 'Grade scale and Abitur formula: KMK agreement on the upper secondary school.',
    store: 'scale and formula in lib/tools-engine/engines/batch11.js', derived: null,
    refresh: 'fixed rule; check when the KMK amends the agreement', cost: 0, state: 'built',
  },
  euUnitPrice: {
    id: 'euUnitPrice', provider: 'European Union', dataset: 'Directive 98/6/EC on consumer protection in the indication of the prices of products (unit price per kilogram, litre or piece)',
    url: 'https://eur-lex.europa.eu/eli/dir/1998/6/oj', licence: 'EU legal text (reuse allowed)', commercialReuse: true, storageRights: true,
    attribution: 'Unit price basis: Directive 98/6/EC.',
    store: 'units in lib/tools-engine/engines/batch11.js', derived: null,
    refresh: 'fixed rule', cost: 0, state: 'built',
  },
  irsPub590b: {
    id: 'irsPub590b', provider: 'US Internal Revenue Service', dataset: 'Publication 590-B: Uniform Lifetime Table (Treas. Reg. 1.401(a)(9)-9) and the RMD ages of the SECURE 2.0 Act',
    url: 'https://www.irs.gov/publications/p590b', licence: 'public-sector (US federal work)', commercialReuse: true, storageRights: true,
    attribution: 'Distribution periods: IRS Publication 590-B, Uniform Lifetime Table.',
    store: 'table in lib/tools-engine/engines/batch12.js', derived: null,
    refresh: 'check each January and when Congress changes the RMD age', cost: 0, state: 'built',
  },
  ssaFra: {
    id: 'ssaFra', provider: 'US Social Security Administration', dataset: 'Full retirement age by year of birth (Social Security Amendments of 1983)',
    url: 'https://www.ssa.gov/benefits/retirement/planner/ageincrease.html', licence: 'public-sector (US federal work)', commercialReuse: true, storageRights: true,
    attribution: 'US full retirement age: Social Security Administration.',
    store: 'rule in lib/tools-engine/engines/batch12.js', derived: null,
    refresh: 'check yearly for changes in law', cost: 0, state: 'built',
  },
  drvRegelaltersgrenze: {
    id: 'drvRegelaltersgrenze', provider: 'Deutsche Rentenversicherung', dataset: 'Regelaltersgrenze by birth year (SGB VI, section 235)',
    url: 'https://www.deutsche-rentenversicherung.de/DRV/DE/Rente/Allgemeine-Informationen/Wissenswertes-zur-Rente/FAQs/Rente/Regelaltersgrenze/Regelaltersgrenze_Liste.html', licence: 'official text (public body); the law itself is not protected (section 5 UrhG)', commercialReuse: true, storageRights: true,
    attribution: 'German retirement age: SGB VI section 235, as listed by the Deutsche Rentenversicherung.',
    store: 'rule in lib/tools-engine/engines/batch12.js', derived: null,
    refresh: 'check yearly for changes in law', cost: 0, state: 'built',
  },
  zusWiek: {
    id: 'zusWiek', provider: 'Zaklad Ubezpieczen Spolecznych (ZUS)', dataset: 'Powszechny wiek emerytalny (60 for women, 65 for men since 1 October 2017)',
    url: 'https://www.zus.pl/swiadczenia/emerytury', licence: 'official text (public body); statutes are not protected (art. 4 of the Polish copyright act)', commercialReuse: true, storageRights: true,
    attribution: 'Polish retirement age: the act on pensions from the Social Insurance Fund, as published by ZUS.',
    store: 'rule in lib/tools-engine/engines/batch12.js', derived: null,
    refresh: 'check yearly for changes in law', cost: 0, state: 'built',
  },
  nistUnits: {
    id: 'nistUnits', provider: 'NIST', dataset: 'Special Publication 811, Appendix B conversion factors',
    url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors', licence: 'public-sector (US federal work)', commercialReuse: true, storageRights: true,
    attribution: 'Unit factors: NIST SP 811.',
    store: 'constants in lib/tools-engine/engines/money.js, geo.js and units.js', derived: null,
    refresh: 'fixed definitions; no refresh needed', cost: 0, state: 'built',
  },
  kemenagHisab: {
    id: 'kemenagHisab', provider: 'Kementerian Agama Republik Indonesia (Bimas Islam)', dataset: 'Prayer time criteria: Subuh at 20 degrees, Isya at 18 degrees, ihtiyat (the criteria, not a dataset)',
    url: 'https://bimasislam.kemenag.go.id/jadwalshalat', licence: 'public-sector (criteria cited, no data copied)', commercialReuse: true, storageRights: true,
    attribution: 'Indonesian prayer time criteria: Kementerian Agama RI.',
    store: 'angles in lib/tools-engine/engines/batch13.js; no data copied', derived: null,
    refresh: 'check each January and when the law or the criteria change', cost: 0, state: 'built',
  },
  govUkHoliday: {
    id: 'govUkHoliday', provider: 'UK Government (GOV.UK)', dataset: 'Holiday entitlement: statutory 5.6 weeks (Working Time Regulations 1998)',
    url: 'https://www.gov.uk/holiday-entitlement-rights', licence: 'Open Government Licence v3.0', commercialReuse: true, storageRights: true,
    attribution: 'Contains public sector information licensed under the Open Government Licence v3.0.',
    store: 'rule in lib/tools-engine/engines/batch13.js', derived: null,
    refresh: 'check each January and when the law or the criteria change', cost: 0, state: 'built',
  },
  burlg: {
    id: 'burlg', provider: 'Bundesministerium der Justiz', dataset: 'Bundesurlaubsgesetz (BUrlG), sections 3 and 5',
    url: 'https://www.gesetze-im-internet.de/burlg/', licence: 'public-sector (German statute, not protected by copyright, section 5 UrhG)', commercialReuse: true, storageRights: true,
    attribution: 'Bundesurlaubsgesetz, sections 3 and 5.',
    store: 'rule in lib/tools-engine/engines/batch13.js', derived: null,
    refresh: 'check each January and when the law or the criteria change', cost: 0, state: 'built',
  },
  codeTravailConges: {
    id: 'codeTravailConges', provider: 'Legifrance', dataset: 'Code du travail, articles L3141-3 and L3141-7 (conges payes)',
    url: 'https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006072050/LEGISCTA000033020517/', licence: 'public-sector (French statute, Licence Ouverte)', commercialReuse: true, storageRights: true,
    attribution: 'Code du travail, articles L3141-3 and L3141-7.',
    store: 'rule in lib/tools-engine/engines/batch13.js', derived: null,
    refresh: 'check each January and when the law or the criteria change', cost: 0, state: 'built',
  },
  estatutoArt38: {
    id: 'estatutoArt38', provider: 'Agencia Estatal Boletin Oficial del Estado', dataset: 'Estatuto de los Trabajadores, article 38 (vacaciones anuales)',
    url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430', licence: 'public-sector (Spanish statute)', commercialReuse: true, storageRights: true,
    attribution: 'Estatuto de los Trabajadores, article 38.',
    store: 'rule in lib/tools-engine/engines/batch13.js', derived: null,
    refresh: 'check each January and when the law or the criteria change', cost: 0, state: 'built',
  },
  kodeksPracyUrlop: {
    id: 'kodeksPracyUrlop', provider: 'Sejm Rzeczypospolitej Polskiej (ISAP)', dataset: 'Kodeks pracy, articles 153 to 155 (urlop wypoczynkowy)',
    url: 'https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU19740240141', licence: 'public-sector (Polish statute, not protected by copyright)', commercialReuse: true, storageRights: true,
    attribution: 'Kodeks pracy, articles 153 to 155.',
    store: 'rule in lib/tools-engine/engines/batch13.js', derived: null,
    refresh: 'check each January and when the law or the criteria change', cost: 0, state: 'built',
  },
  noaaSolar: {
    id: 'noaaSolar', provider: 'NOAA Global Monitoring Laboratory', dataset: 'Solar calculation details (the equations, not a dataset)',
    url: 'https://gml.noaa.gov/grad/solcalc/calcdetails.html', licence: 'public-sector (US federal work)', commercialReuse: true, storageRights: true,
    attribution: 'Sun position method: NOAA Global Monitoring Laboratory.',
    store: 'equations in lib/tools-engine/engines/sun.js; no data copied', derived: null,
    refresh: 'fixed astronomy; no refresh needed', cost: 0, state: 'built',
  },
  iataLithium: {
    id: 'iataLithium', provider: 'IATA', dataset: 'Lithium battery guidance for passengers (thresholds cited, nothing copied)',
    url: 'https://www.iata.org/en/programs/cargo/dgr/lithium-batteries/', licence: 'cited reference: two public thresholds (100 Wh and 160 Wh) are named, no content is reproduced', commercialReuse: true, storageRights: false,
    attribution: 'Thresholds as published in IATA lithium battery guidance; airlines may be stricter.',
    store: 'two constants in lib/tools-engine/engines/money2.js', derived: null,
    refresh: 'review yearly with the IATA Dangerous Goods Regulations edition', cost: 0, state: 'built',
  },
  ukGhg2026: {
    id: 'ukGhg2026', provider: 'UK Department for Energy Security and Net Zero', dataset: 'Government GHG Conversion Factors for Company Reporting 2026, flat file v1.2: business travel, air, international (to/from non-UK)',
    url: 'https://www.gov.uk/government/publications/greenhouse-gas-reporting-conversion-factors-2026', licence: 'Open Government Licence v3.0', commercialReuse: true, storageRights: true,
    attribution: 'Contains public sector information licensed under the Open Government Licence v3.0 (UK GHG Conversion Factors 2026).',
    store: 'five factor pairs in lib/tools-engine/engines/plan.js (AIR_FACTORS_2026)', derived: null,
    refresh: 'yearly, each June with the new factor set (next: June 2027)', cost: 0, state: 'built',
  },
  iataPets: {
    id: 'iataPets', provider: 'IATA', dataset: 'Pet container requirements (formula cited, nothing copied)',
    url: 'https://www.iata.org/contentassets/b0016da92c86449f850fe9560827bbea/pet-container-requirements.pdf', licence: 'cited reference: the public sizing formula is named, no content is reproduced', commercialReuse: true, storageRights: false,
    attribution: 'Container sizing as published in IATA pet container requirements; airlines may be stricter.',
    store: 'formula in lib/tools-engine/engines/plan.js (petCrate)', derived: null,
    refresh: 'review yearly with the IATA Live Animals Regulations edition', cost: 0, state: 'built',
  },
};

// Sources the research asked for that are not available to the engine, so
// the tools that need them are blocked rather than guessed.
export const MISSING_SOURCES = [
  { need: 'Verified visa, tax and work rules per country', atlas: ['visa-rules-verified', 'tax-rules-verified', 'work-rules-verified'], blocks: 'RULES engine', reason: 'Atlas lists these as not built; no licensed, maintained source exists in the repository.' },
  { need: 'Live prices, fares, exchange rates and availability', atlas: [], blocks: 'LIVE engine', reason: 'Needs a commercial provider or a paid API; activating one requires the owner’s approval and is out of scope.' },
  { need: 'Statutory mileage and per diem rates', atlas: [], blocks: 'presets for T0062 and T0182', reason: 'Rates differ per country and per year; the tools take the rate from the reader and say so.' },
];
