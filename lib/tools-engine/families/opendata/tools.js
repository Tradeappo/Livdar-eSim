// Family opendata: tool definitions (owned by its builder).
//
// Seven tools: a currency converter on the dated ECB reference rates in
// lib/tools-engine/data/fx-rates.js, and six tools that read a dated snapshot of an official open data set, captured
// on 19 December 2026 by the scripts in scripts/toolkit (raw captures in
// data/toolkit/captures, normalized files in lib/toolkit/data). Ids use the OD
// prefix, batch 29, all HOLD. Every page names the data set, its licence and
// the capture date and says that the figures are not live data. No research
// figure is repeated here (this repository is public).

import { schemaField as f } from '../../core.js';
import { FX_RATES } from '../../data/fx-rates.js';
import { OD_MONEY_MAX, OD_MONTHS, odRegionField } from './engines.js';
import { SELIC, SST, FREEZE, SCHOOL, EMBASSIES, AURORA, FROST_DATA, OD_SCHOOL_COUNTRIES, OD_EMBASSY_COUNTRIES, SNAPSHOT } from './data.js';

// ---- Sources ----------------------------------------------------------------------------------
const CAPTURED = 'snapshot captured on 19 December 2026';
const BCB = { name: `Banco Central do Brasil, SGS series 4390, Selic accumulated in the month (ODbL 1.0), ${CAPTURED}. The derived monthly table is also made available under the ODbL 1.0`, url: SELIC.source.url };
const OISST = { name: `NOAA NCEI Optimum Interpolation Sea Surface Temperature (OISST) v2.1, daily 0.25 degree grid, read through the NOAA CoastWatch ERDDAP server, ${CAPTURED}`, url: 'https://www.ncei.noaa.gov/products/optimum-interpolation-sst' };
const OISST_DATA = { name: 'NOAA CoastWatch ERDDAP: dataset ncdcOisst21Agg_LonPM180 (the queries used are in the capture file)', url: 'https://coastwatch.pfeg.noaa.gov/erddap/griddap/ncdcOisst21Agg_LonPM180.html' };
const GEONAMES = { name: 'GeoNames: city coordinates (CC BY 4.0)', url: 'https://www.geonames.org/' };
const NCEI = { name: `NOAA NCEI U.S. Climate Normals 1991-2020, annual and seasonal normals by station (freeze probabilities), ${CAPTURED}. US federal work, public domain`, url: FREEZE.source.url };
const NCEI_ALL = { name: 'NOAA NCEI U.S. Climate Normals 1991-2020, annual and seasonal normals, by-station archive v1.0.1 (every station), read on 27 December 2026. US federal work, public domain', url: 'https://www.ncei.noaa.gov/data/normals-annualseasonal/1991-2020/archive/' };
const ZCTA = { name: 'US Census Bureau, 2026 Gazetteer Files: ZIP Code Tabulation Areas (internal points), read on 27 December 2026. US federal work, public domain', url: 'https://www.census.gov/geographies/reference-files/time-series/geo/gazetteer-files.html' };
const OPENHOL = { name: `OpenHolidays data set, school holidays (ODbL 1.0), ${CAPTURED}. The derived table is also made available under the ODbL 1.0`, url: SCHOOL.source.url };
const ATLAS_DE = { name: 'LIVDAR Atlas: public holidays in Germany', url: 'https://livdar.com/en/public-holidays/germany/' };
const ATLAS_ZA = { name: 'LIVDAR Atlas: public holidays in South Africa', url: 'https://livdar.com/en/public-holidays/south-africa/' };
const GOVUK = { name: `GOV.UK: Find a British embassy, high commission or consulate (Content API), ${CAPTURED}. Contains public sector information licensed under the Open Government Licence v3.0`, url: EMBASSIES.source.url };
const FCDO = { name: 'GOV.UK: Support for British nationals abroad, a guide (FCDO, live page, checked on 19 December 2026)', url: 'https://www.gov.uk/government/publications/support-for-british-nationals-abroad-a-guide' };
const NOAA_SOLAR = { name: 'NOAA Global Monitoring Laboratory: solar calculation details (the equations)', url: 'https://gml.noaa.gov/grad/solcalc/calcdetails.html' };
const IGRF = { name: 'IGRF-14, International Association of Geomagnetism and Aeronomy, coefficients served by NOAA NCEI (degree 1 terms of epoch 2025.0, read on 19 December 2026)', url: 'https://www.ncei.noaa.gov/products/international-geomagnetic-reference-field' };
const AURORA_LIVE = AURORA.links.map((l) => ({ name: `${l.provider}: ${l.name} (live, link checked on ${l.checked})`, url: l.url }));

const ECB = { name: `European Central Bank: euro foreign exchange reference rates, published for ${FX_RATES.date}`, url: FX_RATES.url };

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const when = (field, ...values) => ({ showWhen: { field, in: values } });
const BASE = {
  status: 'HOLD', researchDecision: 'OPENDATA_2026_12_19', riskClass: 'low', batch: 29,
  engineId: 'EVERYDAY', family: 'open-data',
  // The engine reads tool.snapshot (see data.js and engines.js).
  transform: 'snapshot',
};
const money = (path, label) => ({ path, format: 'money', label });
const term = (path, label) => ({ path, format: 'term', label });
const pct = (path, label) => ({ path, format: 'pct', label });
const int = (path, label) => ({ path, format: 'int', label });
const qty = (path, label) => ({ path, format: 'qty', label });
const text = (path, label) => ({ path, format: 'text', label });
const NOT_LIVE = 'Not live data: a dated copy of the official data set, captured on 19 December 2026.';

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTH_TERMS = Object.fromEntries(OD_MONTHS.map((k, i) => [k, MONTH_NAMES[i]]));
const MONTH_OPTIONS = opts(OD_MONTHS.map((k, i) => [k, MONTH_NAMES[i]]));
const ym = (s) => `${MONTH_NAMES[Number(s.slice(5, 7)) - 1]} ${s.slice(0, 4)}`;

// Options built from the snapshots, so a city or station that is not in the
// data cannot be chosen.
const byName = (a, b) => a.label.localeCompare(b.label, 'en');
const SST_OPTIONS = SST.cities.map((c) => ({ value: c.id, label: `${c.name} (${c.country})` })).sort(byName);
const FREEZE_OPTIONS = FREEZE.stations.map((s) => ({ value: s.id, label: s.label }));
// The United Kingdom has no national school holiday dates and no national
// open data set: dates are set locally, so the tool names who sets them and the
// official lookup of each nation (checked on 28 December 2026), never dates.
const UK_SET_LOCALLY = {
  name: 'United Kingdom',
  nations: [
    { nation: 'England', who: 'The local authority for community and voluntary controlled schools, the governing body for foundation and voluntary aided schools (Education Act 2002, section 32); academies and free schools fall outside that section and set their own dates', lookup: 'GOV.UK: School term and holiday dates, search by postcode for your council (England and Wales), gov.uk/school-term-holiday-dates' },
    { nation: 'Wales', who: 'Each local authority and the governing bodies of maintained schools, who must work to make the dates the same or as similar as they can; the Welsh Government publishes the approved dates of each local authority', lookup: 'GOV.WALES: Approved school term dates, by local authority, gov.wales/approved-school-term-dates-2027-2028, or the GOV.UK postcode search' },
    { nation: 'Scotland', who: 'Each council, for its schools: the dates vary across Scotland', lookup: 'mygov.scot: School term and holiday dates, a link to each council, mygov.scot/school-term-and-holiday-dates' },
    { nation: 'Northern Ireland', who: 'The Department of Education lists the non-operational dates for schools each year; schools can operate on those dates at their own discretion and choose their own staff training days', lookup: 'Department of Education: School holidays, education-ni.gov.uk/articles/school-holidays, then the school' },
  ],
};
const UK_SOURCES = [
  { name: 'GOV.UK: School term and holiday dates (postcode search for the council, England and Wales), checked on 28 December 2026', url: 'https://www.gov.uk/school-term-holiday-dates' },
  { name: 'legislation.gov.uk: Education Act 2002, section 32, dates of terms and holidays of maintained schools in England', url: 'https://www.legislation.gov.uk/ukpga/2002/32/section/32' },
  { name: 'GOV.WALES: Approved school term dates 2027 to 2028, by local authority, checked on 28 December 2026', url: 'https://www.gov.wales/approved-school-term-dates-2027-2028' },
  { name: 'GOV.WALES: School term dates 2026 to 2027 (who sets the dates in Wales)', url: 'https://www.gov.wales/school-term-dates-2026-2027-html' },
  { name: 'mygov.scot: School term and holiday dates (links to each council), checked on 28 December 2026', url: 'https://www.mygov.scot/school-term-and-holiday-dates/' },
  { name: 'Department of Education (Northern Ireland): School holidays, checked on 28 December 2026', url: 'https://www.education-ni.gov.uk/articles/school-holidays' },
];
const SCHOOL_OPTIONS = [...OD_SCHOOL_COUNTRIES.map((iso) => ({ value: iso, label: SCHOOL.countries[iso].name })), { value: 'GB', label: UK_SET_LOCALLY.name }].sort(byName);
const EMBASSY_OPTIONS = OD_EMBASSY_COUNTRIES.map((c) => ({ value: c, label: c }));
const AURORA_OPTIONS = [...AURORA.cities.map((c) => ({ value: c.id, label: `${c.name} (${c.country})` })), { value: 'custom', label: 'Another place (enter its coordinates)' }];

const SCHOOL_DEFAULT_REGION = { DE: 'DE-BY' };
const regionFields = OD_SCHOOL_COUNTRIES.filter((iso) => SCHOOL.countries[iso].regions.length).map((iso) => f(odRegionField(iso), 'select', {
  label: `Region of ${SCHOOL.countries[iso].name}`, default: SCHOOL_DEFAULT_REGION[iso] || 'all', ...when('country', iso),
  options: [{ value: 'all', label: 'All regions' }, ...SCHOOL.countries[iso].regions.map(([code, name]) => ({ value: code, label: name }))],
}));

const SST_DEFAULT = '3128760'; // Barcelona
const FROST_DEFAULT = 'USW00094728'; // New York City, Central Park
const AURORA_DEFAULT = '643492'; // Oulu
const SELIC_BASE = { amount: 10000, start: '2025-01-01', end: '2025-12-31' };
const SST_BASE = { city: SST_DEFAULT, month: 'aug' };
const FROST_BASE = { station: FROST_DEFAULT, threshold: '32', risk: '50', year: 2027 };
const FROST_NOAA = FROST_DATA.sources.noaa;
const FROST_NOT_LIVE = 'Not live data: dated copies of the official data sets, captured on 19 December 2026 (the station list) and 27 December 2026 (the ZIP code search).';
const SCHOOL_BASE = { country: 'DE', window: '2026-27', regionDE: 'DE-BY' };
const AURORA_BASE = { city: AURORA_DEFAULT, lat: 69.65, lon: 18.96, month: 'dec', darkness: 'nautical' };

// English names of the currencies the ECB publishes, in the order of the picker.
const FX_NAMES = {
  USD: 'US dollar', EUR: 'Euro', GBP: 'British pound', INR: 'Indian rupee', AUD: 'Australian dollar', CAD: 'Canadian dollar', SGD: 'Singapore dollar', CHF: 'Swiss franc', MYR: 'Malaysian ringgit', JPY: 'Japanese yen', CNY: 'Chinese yuan',
  BRL: 'Brazilian real', BGN: 'Bulgarian lev', CZK: 'Czech koruna', DKK: 'Danish krone', HKD: 'Hong Kong dollar', HUF: 'Hungarian forint', IDR: 'Indonesian rupiah', ILS: 'Israeli shekel', ISK: 'Icelandic krona', KRW: 'South Korean won', MXN: 'Mexican peso', NOK: 'Norwegian krone', NZD: 'New Zealand dollar', PHP: 'Philippine peso', PLN: 'Polish zloty', RON: 'Romanian leu', SEK: 'Swedish krona', THB: 'Thai baht', TRY: 'Turkish lira', ZAR: 'South African rand',
};
const FX_CODES = [...Object.keys(FX_NAMES).filter((c) => c in FX_RATES.rates), ...Object.keys(FX_RATES.rates).filter((c) => !(c in FX_NAMES))];
const FX_OPTIONS = FX_CODES.map((c) => ({ value: c, label: FX_NAMES[c] ? `${c} - ${FX_NAMES[c]}` : c }));
const FX_MISSING = [['AED', 'UAE dirham'], ['SAR', 'Saudi riyal'], ['VND', 'Vietnamese dong']].filter(([c]) => !(c in FX_RATES.rates)).map(([, n]) => n);
const FX_DAY = `${Number(FX_RATES.date.slice(8))} ${ym(FX_RATES.date)}`;
const FX_BASE = { amount: 100, from: 'USD', to: 'EUR', markupPct: 0 };

export function TOOLS(currency) {
  const brl = () => ({ ...currency(), default: 'BRL' });
  return [
    // ---- 1. Selic monetary correction ------------------------------------------------------------
    {
      ...BASE, id: 'OD001', category: 'finance', slug: 'selic-monetary-correction-calculator', fn: 'odSelic', snapshot: SNAPSHOT.selic,
      riskClass: 'regulated', simulation: true, productCurrency: 'BRL',
      sourceIds: ['bcbSgs4390'], sources: [BCB],
      name: 'Selic Monetary Correction Calculator', line: 'Correct an amount by the Selic rate accumulated month by month (BCB series 4390)',
      title: 'Selic Correction Calculator: Amount Updated by Selic | LIVDAR',
      description: 'Update an amount in reais by the Selic rate accumulated in each month, from the Banco Central do Brasil series 4390, with the factor and the year by year rates.',
      h1: 'Selic monetary correction calculator',
      intro: `Enter an amount and the first and last month to correct. The tool compounds the Selic rate accumulated in each month, from the Banco Central do Brasil SGS series 4390, ${CAPTURED}; the last month in it is ${ym(SELIC.last)}. ${NOT_LIVE}`,
      terms: { dataLast: `Last month in the snapshot: ${ym(SELIC.last)} (captured 19 December 2026)` },
      inputs: [
        f('amount', 'number', { label: 'Amount to correct', default: SELIC_BASE.amount, min: 0, max: OD_MONEY_MAX }),
        f('start', 'date', { label: 'First month of the correction (any day of the month)', default: SELIC_BASE.start, hint: `From July 1994 to ${ym(SELIC.last)}` }),
        f('end', 'date', { label: 'Last month of the correction (any day of the month)', default: SELIC_BASE.end, hint: 'Both months are included' }),
        brl(),
      ],
      output: {
        headline: money('corrected', 'Amount corrected by the Selic'),
        stats: [
          money('correction', 'Correction'),
          pct('accumulatedPct', 'Selic accumulated over the period'),
          { path: 'factor', format: 'num3', label: 'Correction factor' },
          { path: 'months', format: 'months', label: 'Months compounded' },
          pct('firstRate', 'Selic of the first month'),
          pct('lastRate', 'Selic of the last month'),
          term('dataLast', 'Data'),
        ],
        table: { path: 'rows', columns: [{ path: 'year', label: 'Year', format: 'text' }, { path: 'months', label: 'Months', format: 'int' }, { path: 'pct', label: 'Selic accumulated', format: 'pct' }] },
      },
      answer: 'Selic correction multiplies the amount by the product of (1 + monthly Selic) over every month from the first to the last, both included. Example from the snapshot: 10,000 reais corrected from January to December 2025 compounds 12 monthly rates, from 1.01% in January to 1.22% in December, into a factor of 1.143328: the amount becomes 11,433.28 reais, a correction of 1,433.28 (14.33%).',
      method: [
        'Corrected amount = amount x product of (1 + Selic of the month / 100) for every month from the first to the last month entered, both included.',
        `Monthly rates: Banco Central do Brasil SGS series 4390, Selic accumulated in the month, from July 1994 to ${ym(SELIC.last)}, captured on 19 December 2026 (open data, ODbL 1.0). The month of the capture is still accumulating and is left out.`,
        'The rows give the Selic accumulated in each calendar year of the period.',
      ],
      limits: [
        'Not the Receita Federal method for tax refunds or late tax payments, and not a court, contract or official correction index: those have their own rules for the first and the last month. Use the official calculator of the body concerned.',
        `${NOT_LIVE} Months after ${ym(SELIC.last)} are not included until the snapshot is refreshed. Daily pro rata within a month is not computed.`,
      ],
      examples: [
        { id: 'y2025', title: '10,000 reais, January to December 2025', input: { ...SELIC_BASE } },
        { id: 'y2026', title: '5,000 reais, January to November 2026', input: { ...SELIC_BASE, amount: 5000, start: '2026-01-01', end: '2026-11-30' } },
        { id: 'five', title: '20,000 reais over five years, 2020 to 2024', input: { ...SELIC_BASE, amount: 20000, start: '2020-01-01', end: '2024-12-31' } },
      ],
      cta: 'move', cta2: 'areas', related: ['cdb-cdi-calculator', 'tesouro-direto-calculator', 'poupanca-calculator', 'inflation-calculator', 'compound-interest-calculator', 'embassy-finder'],
    },
    // ---- 2. Sea temperature by month -------------------------------------------------------------
    {
      ...BASE, id: 'OD002', category: 'travel', slug: 'sea-temperature-by-month', fn: 'odSeaTemperature', snapshot: SNAPSHOT.sst,
      sourceIds: ['noaaOisst', 'geonames'], sources: [OISST, OISST_DATA, GEONAMES],
      name: 'Sea Temperature by Month', line: 'Average sea surface temperature of a coastal city in each month, 1991 to 2020',
      title: 'Sea Temperature by Month: Average Water Temperature | LIVDAR',
      description: 'Average sea surface temperature month by month for coastal cities, 1991 to 2020, from the NOAA OISST satellite and buoy analysis at the nearest ocean cell.',
      h1: 'Sea temperature by month for coastal cities',
      intro: `Choose a coastal city and a month. The tool gives the 1991 to 2020 average sea surface temperature of the nearest ocean cell of the NOAA OISST v2.1 analysis, with every month for comparison; ${CAPTURED}. ${NOT_LIVE}`,
      terms: { ...MONTH_TERMS, period: 'Average 1991 to 2020 (30 years)' },
      inputs: [
        f('city', 'select', { label: 'Coastal city', default: SST_DEFAULT, options: SST_OPTIONS }),
        f('month', 'select', { label: 'Month', default: SST_BASE.month, options: MONTH_OPTIONS }),
      ],
      output: {
        headline: qty('c', 'Average sea surface temperature in this month'),
        stats: [
          qty('f', 'In Fahrenheit'),
          term('warmestMonth', 'Warmest month'),
          qty('warmest', 'Average in the warmest month'),
          term('coldestMonth', 'Coldest month'),
          qty('coldest', 'Average in the coldest month'),
          qty('range', 'Difference over the year'),
          { path: 'cellKm', format: 'km1', label: 'Distance from the city to the ocean cell' },
          text('cell', 'Ocean cell used (latitude, longitude)'),
          term('period', 'Period'),
        ],
        table: { path: 'rows', columns: [{ path: 'month', label: 'Month', format: 'term' }, { path: 'c', label: 'Celsius', format: 'qty' }, { path: 'f', label: 'Fahrenheit', format: 'qty' }] },
      },
      answer: 'The sea warms slowly and is warmest at the end of summer. Off Barcelona, at the ocean cell 18.1 km from the city centre, the 1991 to 2020 average is 25.3°C (77.5°F) in August, the warmest month, and 13.0°C in February, the coldest: a swing of 12.3 degrees over the year. In May the water is still at 16.9°C, in October 20.9°C.',
      method: [
        'NOAA OISST v2.1 daily sea surface temperature (satellite, ship and buoy data on a 0.25 degree grid), read from the NOAA CoastWatch ERDDAP server on 19 December 2026.',
        'For each city the nearest ocean cell with data within 35 km is used. Every fifth available day of 1991 to 2020 is sampled (and every day of a month the stride would miss); each year is averaged by month, then the 30 years, each year weighted equally.',
        `${SST.cities.length} cities. A city without an ocean cell within 35 km, or with a month missing, is left out (${SST.dropped.map((d) => d.name).join(', ') || 'none'}): no value is filled in.`,
      ],
      limits: [
        `${NOT_LIVE} A 30 year average of the open sea surface, not today's water at the beach: shallow bays, river mouths and the year itself can be several degrees warmer or colder.`,
        'The cell may lie a few kilometres off the coast; the distance is shown. Water quality and safety are not covered: check local flags and the official bathing water information.',
      ],
      examples: [
        { id: 'aug', title: 'Barcelona in August', input: { ...SST_BASE } },
        { id: 'may', title: 'Barcelona in May', input: { ...SST_BASE, month: 'may' } },
        { id: 'feb', title: 'The coldest water: Barcelona in February', input: { ...SST_BASE, month: 'feb' } },
      ],
      cta: 'stay', cta2: 'pulse', related: ['feels-like-temperature-calculator', 'sunrise-sunset-calculator', 'jet-lag-calculator', 'school-holidays-by-country', 'aurora-viewing-planner'],
    },
    // ---- 3. Frost dates (US) -----------------------------------------------------------------------
    {
      ...BASE, id: 'OD003', category: 'everyday', slug: 'frost-date-calculator', fn: 'odFrostDates', snapshot: SNAPSHOT.freeze,
      sourceIds: ['nceiNormals', 'nceiNormalsArchive', 'censusGazetteerZcta'], sources: [NCEI, NCEI_ALL, ZCTA],
      name: 'Frost Date Calculator (US)', line: 'Last spring and first fall freeze dates of a US weather station, 1991 to 2020 normals',
      title: 'Frost Date Calculator US: Last and First Freeze Dates | LIVDAR',
      description: 'Find the last spring and first fall freeze dates for US cities from NOAA 1991 to 2020 climate normals, at 10%, 50% or 90% risk, with the frost free days between.',
      h1: 'Frost date calculator for US weather stations',
      intro: `Choose a US weather station, or type a ZIP code to use the nearest station with complete data, then the temperature and the risk you accept. The dates come from the NOAA NCEI U.S. Climate Normals 1991 to 2020 freeze probabilities, ${CAPTURED} for the listed stations. ${FROST_NOT_LIVE}`,
      terms: { p10: '10% risk (later spring date, earlier fall date)', p50: '50% risk (median)', p90: '90% risk (earlier spring date, later fall date)' },
      inputs: [
        f('find', 'select', { label: 'Find the station by', default: 'station', options: opts([['station', 'Name (from the list)'], ['zip', 'ZIP code (nearest)']]) }),
        f('station', 'select', { label: 'Weather station', default: FROST_DEFAULT, options: FREEZE_OPTIONS }),
        f('zip', 'text', { label: 'US ZIP code', default: '10024' }),
        f('threshold', 'select', { label: 'Freeze temperature', default: '32', options: opts([['32', '32°F (0°C), light freeze'], ['28', '28°F (about -2°C), hard freeze']]) }),
        f('risk', 'select', { label: 'Risk you accept', default: '50', options: opts([['10', '10%: a freeze after the spring date or before the fall date in 1 year out of 10'], ['50', '50%: the median dates'], ['90', '90%: the dates are passed in 9 years out of 10']]) }),
        f('year', 'integer', { label: 'Year to plan', default: 2027, min: 2026, max: 2100 }),
      ],
      output: {
        headline: { path: 'lastSpring', format: 'isoDate', label: 'Last spring freeze' },
        stats: [
          { path: 'firstFall', format: 'isoDate', label: 'First fall freeze' },
          { path: 'frostFreeDays', format: 'days', label: 'Days between the two dates' },
          { path: 'seasonDays', format: 'days', label: 'Growing season of the normals at this risk' },
          text('station', 'NOAA station'),
          { path: 'elevation', format: 'int', label: 'Station elevation (metres)' },
          { path: 'distanceKm', format: 'km', label: 'Distance from the ZIP code to the station' },
          { path: 'distanceMi', format: 'mi', label: 'Distance from the ZIP code to the station (miles)' },
        ],
        table: { path: 'rows', columns: [{ path: 'risk', label: 'Risk', format: 'term' }, { path: 'lastSpring', label: 'Last spring freeze', format: 'isoDate' }, { path: 'firstFall', label: 'First fall freeze', format: 'isoDate' }, { path: 'seasonDays', label: 'Growing season', format: 'days' }] },
      },
      answer: 'The last frost date is the day after which a freeze at the station is unlikely, at the risk you choose. For New York City (Central Park) at 32°F the 1991 to 2020 normals give a median last spring freeze of 30 March and a median first fall freeze of 20 November: in 2027 that is Tuesday 30 March to Saturday 20 November, 234 days between them. Playing safe at 10% risk moves the spring date to 9 April and the fall date to 6 November.',
      method: [
        'NOAA NCEI U.S. Climate Normals 1991 to 2020, annual and seasonal normals by station: dates of the last spring and the first fall daily minimum at or below 32°F or 28°F at 10%, 50% and 90% probability, and the growing season length, as published.',
        'In spring the 10% date is the latest of the three (a 1 in 10 chance of a later freeze); in fall it is the earliest. The days between the two dates are counted in the year you plan; the normals compute the season length year by year, so the two can differ by a few days. NCEI states the season length as the chance of a longer season, so the 10% risk row shows its 90% length (the season you can count on in 9 years out of 10) and the 90% row its 10% length.',
        `A station is kept only when all 18 values used are complete (24 years or more) and unflagged and agree with each other (the 28°F dates inside the 32°F ones): ${FROST_NOAA.kept.toLocaleString('en-US')} of the ${FROST_NOAA.withFreeze.toLocaleString('en-US')} stations with freeze probabilities in NCEI's archive v1.0.1, read on 27 December 2026. ${FROST_NOAA.listed} airport and city stations are in the list; the ZIP code search uses all ${FROST_NOAA.kept.toLocaleString('en-US')}.`,
        'ZIP code search: the internal point of the ZIP Code Tabulation Area in the US Census Bureau 2026 Gazetteer, rounded to 0.1 degree, and the station at the shortest great circle distance from it (haversine, mean Earth radius 6,371 km). The distance is shown and the next nearest station is named; no station farther than 100 km is used.',
      ],
      limits: [
        `${FROST_NOT_LIVE} A 30 year climate normal at one weather station, not a forecast: low spots, valleys and gardens away from the city can freeze later in spring and earlier in fall.`,
        'United States stations only: Europe and the rest of the world are out of scope (NOAA normals cover the US). Plant hardiness zones and soil temperature are not covered.',
        'A ZIP code gives the nearest station, not your garden: its point is rounded to 0.1 degree, so the distance can be off by up to about 7 km, and a station at another elevation or nearer the coast can have quite different dates (a warning shows past 50 km). Hawaii, Puerto Rico and the island areas have no station with complete freeze data, and PO box and single address ZIP codes have no ZIP code area.',
      ],
      examples: [
        { id: 'nyc', title: 'New York City, 32°F, median dates', input: { ...FROST_BASE } },
        { id: 'safe', title: 'New York City, 32°F, play safe at 10% risk', input: { ...FROST_BASE, risk: '10' } },
        { id: 'albany', title: 'Albany, NY, hard freeze at 28°F', input: { ...FROST_BASE, station: 'USW00014735', threshold: '28' } },
      ],
      cta: 'areas', cta2: 'move', related: ['soil-calculator', 'grass-seed-calculator', 'mulch-calculator', 'sunrise-sunset-calculator', 'sea-temperature-by-month'],
    },
    // ---- 4. School holidays by country -----------------------------------------------------------
    {
      ...BASE, id: 'OD004', category: 'travel', slug: 'school-holidays-by-country', fn: 'odSchoolHolidays', snapshot: { ...SNAPSHOT.school, setLocally: { GB: UK_SET_LOCALLY } },
      sourceIds: ['openHolidaysSchool'], sources: [OPENHOL, ATLAS_DE, ATLAS_ZA, ...UK_SOURCES],
      name: 'School Holidays by Country', line: 'School holiday dates of a European country or region for the current and the next school year',
      title: 'School Holidays by Country 2026 to 2028: Dates by Region | LIVDAR',
      description: 'School holiday dates for the 2026 to 2027 and 2027 to 2028 school years by country and region, from the OpenHolidays open data set, with the days off counted.',
      h1: 'School holidays by country and region',
      intro: `Choose a country, a school year and, where holidays differ, a region. The dates come from the OpenHolidays data set (ODbL 1.0), ${CAPTURED}; the next school year may not be published yet for every country. ${NOT_LIVE}`,
      terms: { published: 'Dates published in the snapshot', none: 'No dates in the snapshot for this choice (not published yet, or not covered)', local: 'Set locally: no national dates' },
      inputs: [
        f('country', 'select', { label: 'Country', default: 'DE', options: SCHOOL_OPTIONS }),
        f('window', 'select', { label: 'School year', default: '2026-27', options: SCHOOL.windows.map((w) => ({ value: w.id, label: w.label })), ...when('country', ...OD_SCHOOL_COUNTRIES) }),
        ...regionFields,
      ],
      output: {
        headline: { path: 'calendarDays', format: 'days', label: 'Calendar days of school holidays', ifNull: 'setLocallyNote' },
        stats: [
          int('periods', 'Holiday periods'),
          { path: 'firstStart', format: 'isoDateOrNone', label: 'First period starts' },
          { path: 'lastEnd', format: 'isoDateOrNone', label: 'Last period ends' },
          text('longestName', 'Longest period'),
          { path: 'longestDays', format: 'days', label: 'Length of the longest period' },
          term('status', 'Data'),
        ],
        table: { path: 'rows', hideEmpty: true, columns: [{ path: 'name', label: 'Holiday', format: 'text' }, { path: 'from', label: 'From', format: 'isoDate' }, { path: 'to', label: 'To', format: 'isoDate' }, { path: 'days', label: 'Days', format: 'days' }, { path: 'where', label: 'Where', format: 'text' }] },
        tables: [{ path: 'setLocally', hideEmpty: true, label: 'Who sets the dates and where to find them', columns: [{ path: 'nation', label: 'Nation', format: 'text' }, { path: 'who', label: 'Who sets the dates', format: 'text' }, { path: 'lookup', label: 'Official lookup', format: 'text' }] }],
      },
      answer: 'School holidays differ by country and often by region. In Bavaria the 2026 to 2027 school year in the snapshot has 7 periods: summer holidays from 3 August to 14 September 2026 (43 days), autumn 2 to 6 November, Repentance Day on 18 November, Christmas 24 December to 8 January, a spring week 8 to 12 February, Easter 22 March to 2 April and Pentecost 18 to 28 May 2027: 93 calendar days in all, first and last day included. The United Kingdom has no national dates: they are set locally, so for it the tool names who sets them in England, Wales, Scotland and Northern Ireland and the official lookup, and shows no dates.',
      method: [
        'OpenHolidays data set (school holidays, subdivisions and groups), read through the OpenHolidays API on 19 December 2026 for school years starting 1 August 2026 and 1 August 2027 (ODbL 1.0; the derived table is also made available under the ODbL).',
        'A period belongs to the school year in which its first day falls. Days are counted from the first to the last day, weekends and public holidays included; overlapping periods are counted once in the total.',
        'Germany and South Africa link to the LIVDAR Atlas page of their public holidays; Switzerland is left out because its school holidays are set by municipality and school type.',
        'United Kingdom: there is no national data set to read, because the dates are set locally: in England by the local authority or the governing body of the school (Education Act 2002, section 32), academies and free schools setting their own; in Wales by each local authority and the governing bodies, with the approved dates published by the Welsh Government; in Scotland by each council; in Northern Ireland the Department of Education lists the non-operational dates, which schools can vary. The tool shows these official lookups (GOV.UK, GOV.WALES, mygov.scot, education-ni.gov.uk), checked on 28 December 2026, and no dates.',
      ],
      limits: [
        `${NOT_LIVE} Schools, municipalities and private schools can differ, and a period missing here may not have been published yet: check with the school or the education authority.`,
        'Where the data set lists several periods for different school levels without naming them (Portugal), they are shown as published. Public holidays outside the school holidays are not included.',
      ],
      examples: [
        { id: 'bavaria', title: 'Germany, Bavaria, 2026 to 2027', input: { ...SCHOOL_BASE } },
        { id: 'france', title: 'France, all regions, 2026 to 2027', input: { country: 'FR', window: '2026-27' } },
        { id: 'nl', title: 'Netherlands, 2027 to 2028', input: { country: 'NL', window: '2027-28' } },
      ],
      cta: 'stay', cta2: 'pulse', related: ['holiday-entitlement-calculator', 'school-year-by-birthday-calculator', 'road-trip-budget-calculator', 'sea-temperature-by-month', 'embassy-finder'],
    },
    // ---- 5. Embassy finder (UK) --------------------------------------------------------------------
    {
      ...BASE, id: 'OD005', category: 'travel', slug: 'embassy-finder', fn: 'odEmbassy', snapshot: SNAPSHOT.embassies,
      sourceIds: ['govukWorldOrgs'], sources: [GOVUK, FCDO],
      name: 'British Embassy Finder', line: 'The British embassy, high commission and consulates that cover a country, from GOV.UK',
      title: 'British Embassy Finder: UK Embassies and Consulates | LIVDAR',
      description: 'Find the British embassy, high commission or consulates covering a country, with the address, the online contact and a link to the live GOV.UK page.',
      h1: 'Find the British embassy or consulate for a country',
      intro: `Choose a country or territory. The tool lists the British offices GOV.UK names for it, main office first, from the GOV.UK Content API (Open Government Licence v3.0), ${CAPTURED}. ${NOT_LIVE} In an emergency, open the live GOV.UK page of the office.`,
      terms: { notListed: 'Not listed in the copy: see the live GOV.UK page' },
      inputs: [
        f('country', 'select', { label: 'Country or territory', default: 'France', options: EMBASSY_OPTIONS }),
      ],
      output: {
        headline: text('main', 'Main British office'),
        stats: [
          term('address', 'Address'),
          term('phone', 'Phone number in the copy'),
          term('contact', 'Online contact'),
          text('page', 'Live GOV.UK page'),
          { path: 'updated', format: 'isoDateOrNone', label: 'GOV.UK page last updated' },
          int('offices', 'British offices covering this country'),
        ],
        table: { path: 'rows', columns: [{ path: 'name', label: 'Office', format: 'text' }, { path: 'address', label: 'Address', format: 'text' }, { path: 'page', label: 'GOV.UK page', format: 'text' }, { path: 'updated', label: 'Updated', format: 'isoDate' }] },
      },
      answer: 'Each country is covered by a British embassy or high commission, sometimes with consulates. For France the copy lists 4 offices: the British Embassy Paris, 35, rue du Faubourg St Honoré, Paris, whose GOV.UK page was last updated on 5 January 2026, and the consulates in Bordeaux, Marseille and Paris. GOV.UK gives an online contact form rather than a phone number for most offices. In an emergency use the live GOV.UK page, not this copy.',
      method: [
        'GOV.UK search API for worldwide organisations, then the GOV.UK Content API for each British embassy, high commission, consulate and similar office (246 offices covering 212 countries and territories), read on 19 December 2026.',
        'The main office of each organisation gives the address, the first phone number listed and the online contact link; the date is the last public update of the office page on GOV.UK.',
        'Contains public sector information licensed under the Open Government Licence v3.0.',
      ],
      limits: [
        `${NOT_LIVE} Opening hours, phone numbers and services change: in an emergency use the live GOV.UK page of the office or the 24/7 FCDO contact it gives.`,
        'British offices only (the UK perspective): the embassies of other countries are not covered. Honorary consuls and visa application centres are not listed.',
      ],
      examples: [
        { id: 'france', title: 'France', input: { country: 'France' } },
        { id: 'japan', title: 'Japan', input: { country: 'Japan' } },
        { id: 'thailand', title: 'Thailand', input: { country: 'Thailand' } },
      ],
      cta: 'move', cta2: 'stay', related: ['passport-validity-checker', 'emergency-contact-card-generator', 'travel-adapter-checker', 'driving-side-by-country', 'school-holidays-by-country', 'selic-monetary-correction-calculator', 'currency-converter'],
    },
    // ---- 6. Aurora viewing planner -----------------------------------------------------------------
    {
      ...BASE, id: 'OD006', category: 'travel', slug: 'aurora-viewing-planner', fn: 'odAurora', snapshot: SNAPSHOT.aurora,
      sourceIds: ['noaaSolar', 'igrf14', 'geonames'], sources: [NOAA_SOLAR, IGRF, GEONAMES, ...AURORA_LIVE],
      name: 'Aurora Viewing Planner', line: 'Hours of darkness by month and the geomagnetic latitude of a place, with the official live aurora forecasts',
      title: 'Aurora Viewing Planner: Dark Hours by Month | LIVDAR',
      description: 'Plan a northern lights trip: hours of civil, nautical and astronomical darkness by month, the geomagnetic latitude and links to the official live aurora forecasts.',
      h1: 'Aurora viewing planner: darkness by month',
      intro: `Choose a place, a month and how dark the sky must be. The tool computes the darkness on the 15th of each month with the NOAA solar equations and the geomagnetic latitude from the IGRF-14 model; the links to official live forecasts were checked on 19 December 2026. ${NOT_LIVE} No aurora forecast or probability is given here.`,
      terms: {
        ...MONTH_TERMS,
        civil: 'Civil darkness (sun more than 6 degrees below the horizon)', nautical: 'Nautical darkness (sun more than 12 degrees below)', astronomical: 'Astronomical darkness (sun more than 18 degrees below)',
        noDark: 'No darkness of this level on the 15th: the sky stays too bright', shortDark: 'Under 2 hours of darkness of this level', dark: '2 hours or more of darkness of this level',
      },
      inputs: [
        f('city', 'select', { label: 'Place', default: AURORA_DEFAULT, options: AURORA_OPTIONS }),
        f('lat', 'number', { label: 'Latitude', suffix: '°', default: AURORA_BASE.lat, min: -90, max: 90, step: 0.01, ...when('city', 'custom'), hint: 'North positive, south negative' }),
        f('lon', 'number', { label: 'Longitude', suffix: '°', default: AURORA_BASE.lon, min: -180, max: 180, step: 0.01, ...when('city', 'custom'), hint: 'East positive, west negative' }),
        f('month', 'select', { label: 'Month', default: AURORA_BASE.month, options: MONTH_OPTIONS }),
        f('darkness', 'select', { label: 'How dark the sky must be', default: 'nautical', options: opts([['civil', 'Civil darkness (sun 6 degrees below the horizon)'], ['nautical', 'Nautical darkness (12 degrees below)'], ['astronomical', 'Astronomical darkness (18 degrees below)']]) }),
      ],
      output: {
        headline: { path: 'darkMinutes', format: 'minutesHM', label: 'Darkness on the 15th of the month' },
        stats: [
          { path: 'geomagneticLat', format: 'num1', label: 'Geomagnetic latitude (degrees, IGRF-14 dipole)' },
          int('darkMonths', 'Months with at least 1 hour of this darkness'),
          term('season', 'This month'),
          term('level', 'Darkness level'),
        ],
        table: { path: 'rows', columns: [{ path: 'month', label: 'Month', format: 'term' }, { path: 'civil', label: 'Civil', format: 'minutesHM' }, { path: 'nautical', label: 'Nautical', format: 'minutesHM' }, { path: 'astronomical', label: 'Astronomical', format: 'minutesHM' }] },
      },
      answer: 'The aurora is only visible when the sky is dark, so the first check is how many dark hours a night gives. In Oulu, Finland, on 15 December the sun stays more than 12 degrees below the horizon for 15 h 02 min (nautical darkness), and 8 months of the year give at least an hour of it; from May to August there is none. Oulu lies at a geomagnetic latitude of 62.3 degrees. Whether an aurora appears depends on live space weather and clouds: use the official forecasts linked below.',
      method: [
        'Darkness: the NOAA solar equations (the same code as the sunrise and golden hour tools) give the time the sun spends more than 6, 12 or 18 degrees below a flat horizon on the 15th of each month of 2027.',
        'Geomagnetic latitude: the centred dipole of the IGRF-14 model at epoch 2025.0 (g10, g11, h11); the north geomagnetic pole is at 80.8 degrees north, 72.8 degrees west, and the latitude follows from the spherical distance to it. The aurora oval is centred on that pole.',
        'Links: official live aurora and space weather products of NOAA, the Met Office, the Finnish Meteorological Institute, Natural Resources Canada and the Australian Bureau of Meteorology, each checked on 19 December 2026.',
      ],
      limits: [
        `${NOT_LIVE} No aurora forecast, Kp value or probability is computed or stored: the aurora depends on live space weather, clouds and light pollution. Check the live forecasts before you go out.`,
        'Darkness assumes a flat horizon at sea level and ignores the moon; mountains and city lights shorten the usable dark time.',
      ],
      examples: [
        { id: 'oulu', title: 'Oulu in December, nautical darkness', input: { ...AURORA_BASE } },
        { id: 'tromso', title: 'Tromsø (69.65 N, 18.96 E) in January, astronomical darkness', input: { ...AURORA_BASE, city: 'custom', month: 'jan', darkness: 'astronomical' } },
        { id: 'edinburgh', title: 'Edinburgh in June: no nautical darkness', input: { ...AURORA_BASE, city: '2650225', month: 'jun' } },
      ],
      cta: 'walkingTour', cta2: 'stay', related: ['golden-hour-calculator', 'sunrise-sunset-calculator', 'moon-phase', 'jet-lag-calculator', 'sea-temperature-by-month', 'frost-date-calculator'],
    },
    // ---- 7. Currency converter -----------------------------------------------------------------------
    {
      ...BASE, id: 'OD007', category: 'travel', slug: 'currency-converter', fn: 'odCurrency', snapshot: { date: FX_RATES.date, rates: FX_RATES.rates },
      researchDecision: 'UNBLOCK_PLAN_2026_12_19', reviewed: '2026-12-25',
      sourceIds: ['ecbFxRates'], sources: [ECB],
      name: 'Currency Converter', line: 'Convert money at the European Central Bank reference rate',
      title: 'Currency Converter: ECB Reference Exchange Rates | LIVDAR',
      description: 'Convert dollars, euros, pounds, rupees and other main currencies at the European Central Bank reference rate, with the date of the rate and your bank markup.',
      h1: 'Currency converter',
      intro: `Enter an amount and pick two currencies. The rates are the European Central Bank reference rates of ${FX_DAY}: not live data, and not the rate a bank, card or exchange office will give you.`,
      inputs: [
        f('amount', 'number', { label: 'Amount', default: FX_BASE.amount, min: 0, max: OD_MONEY_MAX }),
        f('from', 'select', { label: 'From', default: FX_BASE.from, options: FX_OPTIONS }),
        f('to', 'select', { label: 'To', default: FX_BASE.to, options: FX_OPTIONS }),
        f('markupPct', 'number', { label: 'Markup of your bank or card (optional)', suffix: '%', default: 0, min: 0, max: 50, step: 0.1, hint: 'Shows what you get when the rate you are given is worse than the reference rate' }),
      ],
      output: {
        headline: text('converted', 'Converted amount'),
        stats: [
          text('amountText', 'Amount you convert'),
          text('rateText', 'Rate used'),
          text('inverseText', 'The other way round'),
          { path: 'date', format: 'isoDate', label: 'Date of the ECB rate' },
          text('withMarkup', 'With the markup you get'),
          text('markupCost', 'Cost of the markup'),
        ],
        table: { path: 'rows', columns: [{ path: 'from', label: 'Amount', format: 'text' }, { path: 'to', label: 'Converted', format: 'text' }, { path: 'back', label: 'The other way', format: 'text' }, { path: 'backFrom', label: 'Converted back', format: 'text' }] },
      },
      answer: 'To convert money, multiply the amount by the rate: at a rate of 0.90 euros for a dollar, 100 dollars are 90 euros, and 100 euros are 100 / 0.90 = 111.11 dollars. The European Central Bank publishes reference rates of about 30 currencies against the euro on working days. A bank or card adds its own markup: at 3% the 90 euros become 87.30.',
      method: [
        `Rates: units of each currency for 1 euro, published by the European Central Bank for ${FX_DAY}. Between two other currencies the rate is derived: rate of the target / rate of the source.`,
        'Converted amount = amount x rate, rounded to the smallest unit of the currency. Very small results keep four significant digits.',
        'With a markup: amount x rate x (1 - markup / 100). The cost of the markup is the difference, in the target currency.',
      ],
      limits: [
        `Not live data: the rates are those of ${FX_DAY}, and markets have moved since. The ECB publishes them for information only and does not recommend them for transactions.`,
        `Only the currencies the ECB publishes are listed. Many others${FX_MISSING.length ? `, such as the ${FX_MISSING.join(', the ')},` : ''} are missing because the ECB gives no reference rate for them.`,
        'Fixed fees, cash machine fees and the choice to pay in your own currency abroad are not included: compare a real offer in the currency exchange cost calculator.',
      ],
      examples: [
        { id: 'usd-eur', title: '100 US dollars in euros', input: { ...FX_BASE } },
        { id: 'gbp-inr', title: '250 British pounds in Indian rupees', input: { ...FX_BASE, amount: 250, from: 'GBP', to: 'INR' } },
        { id: 'eur-thb', title: '500 euros in Thai baht', input: { ...FX_BASE, amount: 500, from: 'EUR', to: 'THB' } },
      ],
      cta: 'stay', cta2: 'pulse', related: ['currency-exchange-cost-calculator', 'money-transfer-comparison', 'cash-declaration-checker', 'vat-refund-calculator', 'tip-calculator', 'travel-budget-pace-calculator', 'embassy-finder'],
    },
  ];
}

export const ART = {
  'currency-converter': ['converting money between two currencies', 'a gold coin and a silver coin standing side by side, joined by two curved green arrows that form a loop'],
  'selic-monetary-correction-calculator': ['an amount in reais updated month by month by the Brazilian base interest rate', 'a stack of real coins, a monthly calendar with small upward steps and a Brazilian central bank style column building'],
  'sea-temperature-by-month': ['the average warmth of the sea in each month at a coastal city', 'a beach with gentle waves, a floating thermometer and a strip of twelve month tiles'],
  'frost-date-calculator': ['the last spring frost and the first fall frost of a garden', 'young seedlings in a bed, a frosted leaf, a garden thermometer and a calendar with two circled dates'],
  'school-holidays-by-country': ['school holiday periods of a country and its regions', 'a school backpack, a wall calendar with shaded weeks and a small map divided into regions'],
  'embassy-finder': ['finding the British embassy or consulate that covers a country', 'a passport, a small embassy building with a flag pole, a map pin and an envelope'],
  'aurora-viewing-planner': ['planning a night to watch the northern lights', 'a night sky with green aurora curtains, a snowy cabin, a compass and a calendar of dark months'],
};
