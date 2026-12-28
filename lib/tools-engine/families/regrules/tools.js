// Family regrules: tool definitions (owned by its builder).
//
// Regulated rules read on official pages on 19 December 2026: UK Capital Gains
// Tax, UK vehicle tax (VED), UK maternity leave and Statutory Maternity Pay,
// the UK statutory minimum notice, UK Statutory Sick Pay, the UK Electronic
// Travel Authorisation, German statutory shares of a surviving spouse, the
// German company bicycle and the Spanish plusvalía municipal. Ids use the RU
// prefix. Every tool is riskClass 'regulated' and HOLD until a recorded domain
// review. A value the official page did not confirm on that date is a labelled
// reader input with its default visible, or left out and named in the limits.
// No research figure is repeated here (this repository is public).

import { schemaField as f } from '../../core.js';
import { RU_MONEY_MAX } from './engines.js';

// ---- Sources (official pages, read on 19 December 2026) ------------------------------------
const OGL = 'Contains public sector information licensed under the Open Government Licence v3.0';
const GOVUK_CGT = { name: `GOV.UK: Capital Gains Tax (allowance, rates, losses and HMRC worked examples), read on 19 December 2026. ${OGL}`, url: 'https://www.gov.uk/capital-gains-tax' };
const GOVUK_VED = { name: `GOV.UK: Vehicle tax rate tables (cars registered on or after 1 April 2017, expensive car supplement), read on 19 December 2026 and again on 27 December 2026. ${OGL}`, url: 'https://www.gov.uk/vehicle-tax-rate-tables' };
const GOVUK_V149 = { name: `GOV.UK (DVLA): V149 Rates of vehicle tax for cars, motorcycles, light goods vehicles and private light goods vehicles, rates on or after 1 April 2026 (totals with the expensive car supplement, thresholds by fuel), read on 27 December 2026. ${OGL}`, url: 'https://assets.publishing.service.gov.uk/media/69a83810dcb774b435560510/v149-rates-of-vehicle-tax-for-cars-motorcycles-light-goods-vehicles-and-private-light-goods-vehicles-april-2026.pdf' };
const HMRC_OOTLAR_2026 = { name: `GOV.UK (HMRC): Budget 2026, overview of tax legislation and rates, Annex A, Vehicle Excise Duty rates announced for 2027 to 2028 (published 28 October 2026, updated 5 November 2026), read on 27 December 2026. ${OGL}`, url: 'https://www.gov.uk/government/publications/budget-2026-overview-of-tax-legislation-and-rates-ootlar/annex-a-rates-and-allowances' };
const GOVUK_MAT = { name: `GOV.UK: Maternity pay and leave (leave, start dates, Statutory Maternity Pay, eligibility), read on 19 December 2026. ${OGL}`, url: 'https://www.gov.uk/maternity-pay-leave' };
const LEG_ERA86 = { name: 'legislation.gov.uk: Employment Rights Act 1996, section 86 (rights of employer and employee to minimum notice), current version, read on 19 December 2026. Open Government Licence v3.0', url: 'https://www.legislation.gov.uk/ukpga/1996/18/section/86' };
const LEG_ERA210 = { name: 'legislation.gov.uk: Employment Rights Act 1996, section 210 (introductory: in a period of continuous employment, a month means a calendar month and a year twelve calendar months), current version, read on 27 December 2026. Open Government Licence v3.0', url: 'https://www.legislation.gov.uk/ukpga/1996/18/section/210' };
const LEG_ERA211 = { name: 'legislation.gov.uk: Employment Rights Act 1996, section 211 (period of continuous employment), current version, read on 27 December 2026. Open Government Licence v3.0', url: 'https://www.legislation.gov.uk/ukpga/1996/18/section/211' };
const GOVUK_NOTICE_START = { name: `GOV.UK: Handing in your notice (the notice period usually runs from the start of the day after it is handed in), read on 27 December 2026. ${OGL}`, url: 'https://www.gov.uk/handing-in-your-notice/giving-notice' };
const GOVUK_NOTICE_END = { name: `GOV.UK: Dismissal: your rights, notice periods (the employment ends when the notice expires; worked example), read on 27 December 2026. ${OGL}`, url: 'https://www.gov.uk/dismissal/notice-periods-payments' };
const GOVUK_SSP = { name: `GOV.UK: Statutory Sick Pay (what you get, eligibility, linked periods, fit notes), read on 19 December 2026. ${OGL}`, url: 'https://www.gov.uk/statutory-sick-pay' };
const GOVUK_ETA = { name: `GOV.UK: Apply for an electronic travel authorisation (ETA) (page updated 28 May 2025), read on 19 December 2026 and again on 21 December 2026. ${OGL}`, url: 'https://www.gov.uk/eta' };
const GOVUK_TRANSIT = { name: `GOV.UK: Visa to pass through the UK in transit (page updated 13 November 2024), read on 27 December 2026. ${OGL}`, url: 'https://www.gov.uk/transit-visa' };
const GOVUK_RULES = { name: 'GOV.UK: Immigration Rules (Appendix ETA and the visa national list in Appendix Visitor, not captured: check your nationality)', url: 'https://www.gov.uk/guidance/immigration-rules' };
const BGB1931 = { name: 'Gesetze im Internet: § 1931 BGB, gesetzliches Erbrecht des Ehegatten (Absätze 1, 3 and 4 read on 19 December 2026 and again on 20 December 2026; Absätze 1 to 4 read on 27 December 2026)', url: 'https://www.gesetze-im-internet.de/bgb/__1931.html' };
const BGB1371 = { name: 'Gesetze im Internet: § 1371 BGB, Zugewinnausgleich im Todesfall (Absatz 1), read on 19 December 2026 and again on 20 December 2026', url: 'https://www.gesetze-im-internet.de/bgb/__1371.html' };
const BGB1924 = { name: 'Gesetze im Internet: § 1924 BGB, gesetzliche Erben erster Ordnung (children in equal parts, the descendants of a child who died in that child’s place), read on 27 December 2026', url: 'https://www.gesetze-im-internet.de/bgb/__1924.html' };
const BGB1925 = { name: 'Gesetze im Internet: § 1925 BGB, gesetzliche Erben zweiter Ordnung (parents in equal parts, the part of a parent who died to that parent’s descendants or to the other parent), read on 27 December 2026', url: 'https://www.gesetze-im-internet.de/bgb/__1925.html' };
const BGB1926 = { name: 'Gesetze im Internet: § 1926 BGB, gesetzliche Erben dritter Ordnung (the grandparents and their descendants; grandparents who are alive inherit alone and in equal parts), read on 27 December 2026', url: 'https://www.gesetze-im-internet.de/bgb/__1926.html' };
const EU650 = { name: 'Official Journal of the European Union L 201, 27 July 2012: Regulation (EU) No 650/2012 on succession, Articles 1, 21, 22, 23 and 83 (the law of the last habitual residence, or the law of nationality the deceased chose, governs the whole succession, the shares included), read on 27 December 2026', url: 'https://eur-lex.europa.eu/eli/reg/2012/650/oj' };
const ESTG6 = { name: 'Gesetze im Internet: § 6 EStG, Bewertung (Absatz 1 Nummer 4 Satz 6, private use of a business bicycle), read on 19 December 2026', url: 'https://www.gesetze-im-internet.de/estg/__6.html' };
const ESTG8 = { name: 'Gesetze im Internet: § 8 EStG, Einnahmen (Absatz 2 Satz 10, the average values the decrees of the Länder set for bicycles; the statute itself was not read)', url: 'https://www.gesetze-im-internet.de/estg/__8.html' };
const ESTG3 = { name: 'Gesetze im Internet: § 3 EStG, steuerfreie Einnahmen (Nummer 37, a bicycle provided in addition to salary, not read)', url: 'https://www.gesetze-im-internet.de/estg/__3.html' };
const BIKE_DECREE = { name: 'Gleich lautende Erlasse der obersten Finanzbehörden der Länder of 9 January 2020, Steuerliche Behandlung der Überlassung von (Elektro-)Fahrrädern (Rdnr. 1 to 3, 5 and 6), as published by the Bavarian State Tax Office, read on 27 December 2026', url: 'https://www.lfst.bayern.de/fileadmin/RESSOURCEN/INFORMATIONEN/Steuerinfos/Weitere_Themen/Elektromobilitaet/2020-01-09-gleich-lautende-erlasse-steuerliche-behandlung-der-ueberlassung-von-elektro-fahrraedern.pdf' };
const SVEV3 = { name: 'Rechtsinformationen des Bundes, the federal legal information portal: § 3 (1) SvEV, average values set under § 8 (2) Satz 10 EStG count for social insurance, read on 27 December 2026', url: 'https://testphase.rechtsinformationen.bund.de/v1/legislation/eli/bund/bgbl-1/2006/s3385/2026-01-16/1/deu/2026-10-29/regelungstext-1.html' };
const AOK_BIKE = { name: 'AOK employer portal: Mobilität, Firmenwagen und Jobrad (page of 30 April 2026: under a salary conversion the bike lowers the gross pay; 4,000 EUR minus 100 plus 12 gives 3,912 EUR of taxable and contributory pay), read on 27 December 2026', url: 'https://www.aok.de/fk/sozialversicherung/beitraege-zur-sozialversicherung/beitragspflichtiges-entgelt-lohnarten/mobilitaet/' };
const RV_2027 = { name: 'Bundesgesetzblatt 2026 I Nr. 375: Bekanntmachung der Beitragssätze in der allgemeinen Rentenversicherung und der knappschaftlichen Rentenversicherung für das Jahr 2027 (18.6%), read on 27 December 2026', url: 'https://www.recht.bund.de/bgbl/1/2026/375/VO.html' };
const SV_2027 = { name: 'Bundesgesetzblatt 2026 I Nr. 387: Sozialversicherungsrechengrößen-Verordnung 2027 (ceilings of 6,375 EUR a month for health and 8,850 EUR a month for pension and unemployment insurance, in force on 1 January 2027), read on 27 December 2026', url: 'https://www.recht.bund.de/bgbl/1/2026/387/VO.html' };
const BA_AV = { name: 'Federal Employment Agency: Haushaltsplan 2026 (unemployment insurance rate of 2.6% since 1 January 2023, paid half each by employees and employers), read on 27 December 2026', url: 'https://statistik.arbeitsagentur.de/Statistikdaten/Detail/202612/iiia5/abrechnung-haushaltsplan/haushaltsplan-d-0-202612-pdf.pdf?__blob=publicationFile&v=2' };
const BMG_KV_BIKE = { name: 'Federal Ministry of Health: Beiträge (general health rate of 14.6%; employees and employers pay the contributions, additional contribution included, half each), page of 3 September 2026, read on 27 December 2026', url: 'https://www.bundesgesundheitsministerium.de/beitraege' };
const BMG_PV_BIKE = { name: 'Federal Ministry of Health: Finanzierung der sozialen Pflegeversicherung (3.6%, paid half each, 1.8%; in Saxony 2.3% by the employee; the same ceiling as the health insurance), page of 14 September 2026, read on 27 December 2026', url: 'https://www.bundesgesundheitsministerium.de/themen/pflege/online-ratgeber-pflege/die-pflegeversicherung/finanzierung' };
const BMG_ZB_BIKE = { name: 'Federal Ministry of Health: average additional contribution of 2.9% for 2027 (press release of 30 October 2026), read on 27 December 2026', url: 'https://www.bundesgesundheitsministerium.de/presse/pressemitteilungen/zusatzbeitragssatz-gkv-2027-festgelegt' };
const BMAS_MIDI_BIKE = { name: 'Federal Ministry of Labour and Social Affairs: Midi-Jobs, the transition range up to 2,000 EUR a month (page of 23 December 2026), read on 27 December 2026', url: 'https://www.bmas.de/DE/Soziales/Sozialversicherung/Geringfuegige-Beschaeftigung/midi-jobs.html' };
const BOE_TRLRHL = { name: 'BOE: Real Decreto Legislativo 2/2004, texto refundido de la Ley Reguladora de las Haciendas Locales, artículos 107 and 108 and the notes under article 107, consolidated text, read on 19 December 2026 and again on 27 December 2026 (last updated 7 October 2026)', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2004-4214' };
const BOE_RDL29 = { name: 'BOE: Real Decreto-ley 29/2026, de 6 de octubre, artículo 10 (maximum coefficients of article 107.4 TRLRHL with effect from 1 December 2026), BOE-A-2026-20823, read on 27 December 2026', url: 'https://www.boe.es/buscar/doc.php?id=BOE-A-2026-20823' };
const BOE_RDL29_CONV = { name: 'BOE: Resolución de 12 de noviembre de 2026, del Congreso de los Diputados, acuerdo de convalidación del Real Decreto-ley 29/2026 (BOE of 13 November 2026, BOE-A-2026-23755), read on 27 December 2026', url: 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-23755' };

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const when = (field, ...values) => ({ showWhen: { field, in: values } });
const BASE = {
  status: 'HOLD', researchDecision: 'DOMAIN_REVIEW_2026_12_19_PACKS', riskClass: 'regulated', batch: 28,
  engineId: 'EVERYDAY', sourceIds: [],
};
const UK_MONEY = { ...BASE, simulation: true, productCurrency: 'GBP' };
const EU_MONEY = { ...BASE, simulation: true, productCurrency: 'EUR' };
const money = (path, label) => ({ path, format: 'money', label });
const term = (path, label) => ({ path, format: 'term', label });
const pct = (path, label) => ({ path, format: 'pct', label });
const int = (path, label) => ({ path, format: 'int', label });
const date = (path, label) => ({ path, format: 'isoDateOrNone', label });
const amount = (name, label, def, o = {}) => f(name, 'number', { label, default: def, min: 0, max: RU_MONEY_MAX, ...o });
const UK_NOTICE = 'An estimate from the rule as read on 19 December 2026, not tax, legal or employment advice: HMRC, your employer or the official service decides.';

const CGT_BASE = { taxableIncome: 20000, gains: 12600, lossesYear: 0, lossesBf: 0, kind: 'standard' };
const VED_BASE = { payment: 'first', fuel: 'petrol', co2: 120, listPrice: 30000, registered: '2026-06-01', method: 'year12', altThreshold: 40000 };
const MAT_BASE = { due: '2027-06-15', start: '2027-06-20', awe: 600, service: true, smpRate: 194.32, lel: 129 };
const NOTICE_BASE = { start: '2019-02-01', given: '2027-01-11', by: 'employer' };
const SSP_BASE = { awe: 600, qd: 5, daysOff: 10, paidWeeks: 0, part: 'prorata', start: '2027-04-20' };
const ETA_BASE = { passport: 'other', nationality: 'usa', permission: false, irish: false, purpose: 'visit', route: 'stay', months: 0.5, travellers: 1, apply: '2027-01-11', expiry: '2031-05-01' };
const INH_BASE = { law: 'de', will: false, regime: 'zugewinn', relatives: 'children', children: 2 };
const BIKE_BASE = { setup: 'conversion', listPrice: 4000, benefitPct: 0.25, rate: 100, insurance: 10, subsidy: 0, months: 36, buyout: 0 };
const PLUS_BASE = { acquired: '2016-12-10', transfer: '2027-01-15', land: 50000, reduction: 0, coefSource: 'max', coefficient: 0.22, rate: 30, bonus: 0, useReal: false, purchase: 200000, sale: 220000, landShare: 40 };

export function TOOLS(currency) {
  const gbp = () => ({ ...currency(), default: 'GBP' });
  const eur = () => ({ ...currency(), default: 'EUR' });
  return [
    // ---- 1. UK: Capital Gains Tax ----------------------------------------------------------------
    {
      ...UK_MONEY, id: 'RU001', category: 'finance', family: 'uk-tax', slug: 'capital-gains-tax-calculator', fn: 'ruCapitalGains',
      sources: [GOVUK_CGT],
      name: 'Capital Gains Tax Calculator (UK, 2026 to 2027)', line: 'CGT on your gains of the tax year: allowance, 18% and 24% bands, losses',
      title: 'Capital Gains Tax Calculator UK 2026/27: 18% and 24% | LIVDAR',
      description: 'Work out UK Capital Gains Tax for 2026 to 2027: the 3,000 annual exempt amount, 18% within your unused basic rate band, 24% above, losses and property.',
      h1: 'Capital Gains Tax calculator (UK, 2026 to 2027)',
      intro: 'Enter your taxable income after the Personal Allowance and your total gains of the tax year. UK module for individuals, tax year 6 April 2026 to 5 April 2027, rules of GOV.UK read on 19 December 2026; amounts in pounds.',
      terms: {
        standard: 'Shares, funds and other assets', property: 'UK residential property that is not your main home', badr: 'Business Asset Disposal Relief: 18%',
        y2627: 'Tax year 2026 to 2027 (6 April 2026 to 5 April 2027)',
      },
      inputs: [
        amount('taxableIncome', 'Taxable income of the tax year, after the Personal Allowance', 20000, { hint: 'Your income minus the Personal Allowance; it decides how much of the basic rate band is left' }),
        amount('gains', 'Total gains of the tax year', 12600),
        f('kind', 'select', { label: 'What you disposed of', default: 'standard', options: opts([['standard', 'Shares, funds and other assets'], ['property', 'UK residential property that is not your main home (second home, buy to let)'], ['badr', 'Qualifying business assets (Business Asset Disposal Relief)']]) }),
        amount('lossesYear', 'Losses of the same tax year', 0),
        amount('lossesBf', 'Losses brought forward from earlier years', 0, { advanced: true, hint: 'Losses must be claimed within 4 years' }),
        gbp(),
      ],
      output: {
        headline: money('tax', 'Capital Gains Tax to pay'),
        stats: [
          money('taxable', 'Taxable gain after the allowance'),
          money('atLower', 'Gain taxed at 18%'),
          money('atHigher', 'Gain taxed at 24%'),
          money('bandLeft', 'Unused basic rate band'),
          money('allowanceUsed', 'Annual exempt amount used'),
          money('bfUsed', 'Losses brought forward used'),
          pct('effectivePct', 'Tax as a share of your gains'),
          term('year', 'Rule year'),
        ],
      },
      answer: 'For 2026 to 2027 the first 3,000 of your gains is tax free. The rest is added on top of your taxable income: the part that fits in the unused basic rate band (37,700) is taxed at 18%, the part above at 24%. HMRC’s own example: taxable income 20,000 and gains 52,600 leave 49,600 taxable; 17,700 at 18% is 3,186 and 31,900 at 24% is 7,656, so 10,842 in all. With gains of 12,600 the tax is 9,600 x 18% = 1,728.',
      method: [
        'Taxable gain = total gains minus losses of the same year, minus losses brought forward (only down to the allowance), minus the annual exempt amount of 3,000 (GOV.UK, read on 19 December 2026).',
        'Rates for individuals: 18% on the part within the unused basic rate band of 37,700, 24% above; higher and additional rate taxpayers pay 24% on all of it. Business Asset Disposal Relief gains are taxed at 18% from 6 April 2026.',
        'The allowance is set against the gains charged at the highest rate. Residential property uses the same rates; main home relief is not computed.',
      ],
      limits: [
        'Individuals, tax year 2026 to 2027, disposals from 6 April 2026. Trustees, personal representatives, carried interest, non residents and the US tax are out of scope; the 2027 to 2028 figures are not published here. Scottish taxpayers: check the band to use on GOV.UK.',
        'Main home relief (Private Residence Relief), lettings relief, the conditions and lifetime limit of Business Asset Disposal Relief and the deadline to report and pay on UK property are not computed or checked: see GOV.UK.',
        UK_NOTICE,
      ],
      examples: [
        { id: 'hmrc', title: 'HMRC example: income 20,000, gains 52,600', input: { ...CGT_BASE, gains: 52600 } },
        { id: 'property', title: 'Buy to let flat: income 30,000, gain 20,000', input: { ...CGT_BASE, taxableIncome: 30000, gains: 20000, kind: 'property' } },
        { id: 'badr', title: 'Sole trader, Business Asset Disposal Relief gain 50,000', input: { ...CGT_BASE, taxableIncome: 60000, gains: 50000, kind: 'badr' } },
      ],
      cta: 'work', cta2: 'move', related: ['take-home-pay-calculator', 'stamp-duty-calculator', 'stock-profit-calculator', 'plusvalia-municipal-calculator', 'car-tax-calculator'],
    },
    // ---- 2. UK: vehicle tax (VED) ------------------------------------------------------------------
    {
      ...UK_MONEY, id: 'RU002', category: 'transport', family: 'uk-tax', slug: 'car-tax-calculator', fn: 'ruCarTax',
      sources: [GOVUK_VED, GOVUK_V149, HMRC_OOTLAR_2026],
      name: 'Car Tax Calculator (UK vehicle tax, VED)', line: 'First year rate by CO2, standard rate and the expensive car supplement',
      title: 'Car Tax Calculator UK: VED by CO2 and List Price | LIVDAR',
      description: 'Work out UK car tax (VED) for cars registered from 1 April 2017: the first year rate by CO2 and fuel, the standard rate and the expensive car supplement.',
      h1: 'Car tax calculator (UK vehicle tax)',
      intro: 'Enter the fuel, the CO2 emissions, the list price and the date the car was first registered. Rates in force from 1 April 2026, read on GOV.UK on 19 December 2026 and again on 27 December 2026, and the rates announced for 1 April 2027; amounts in pounds.',
      terms: {
        ok: 'Car first registered on or after 1 April 2017', before2017: 'Registered before 1 April 2017: other tables apply, not computed',
        yearOnly2728: 'For 1 April 2027 only the 12 month rate was announced: choose 12 months in one payment',
        notAnnounced: 'Registered from 1 April 2028: rates not announced yet',
        y2627: 'Rates in force from 1 April 2026', y2728: 'Rates announced in Budget 2026 for 1 April 2027 (Finance Bill 2026-27)',
        none: 'Not applicable', zero: 'Zero emission (0 g/km)', upTo0: '0 g/km', upTo50: '1 to 50 g/km', upTo75: '51 to 75 g/km', upTo90: '76 to 90 g/km',
        upTo100: '91 to 100 g/km', upTo110: '101 to 110 g/km', upTo130: '111 to 130 g/km', upTo150: '131 to 150 g/km', upTo170: '151 to 170 g/km',
        upTo190: '171 to 190 g/km', upTo225: '191 to 225 g/km', upTo255: '226 to 255 g/km', over255: 'Over 255 g/km',
        firstLower: 'First payment: petrol, RDE2 diesel, alternative fuel and zero emission rates', firstDiesel: 'First payment: rates for other diesel cars',
        evExempt: 'Zero emission car registered before 1 April 2025: no expensive car supplement', afterWindow: 'After the 5 years of the supplement: standard rate',
        supplement: 'List price above the threshold: expensive car supplement added', belowThreshold: 'List price not above the threshold: standard rate',
      },
      inputs: [
        f('payment', 'select', { label: 'Which tax payment', default: 'first', options: opts([['first', 'First tax payment, when the car is registered'], ['supplement', 'Second to sixth year (the supplement years)'], ['later', 'Seventh year onwards']]) }),
        f('fuel', 'select', { label: 'Fuel', default: 'petrol', options: opts([['petrol', 'Petrol'], ['rde2', 'Diesel meeting the RDE2 standard'], ['alternative', 'Alternative fuel (hybrid, bioethanol, LPG)'], ['electric', 'Electric (zero emission)'], ['diesel', 'Any other diesel']]) }),
        f('co2', 'integer', { label: 'CO2 emissions', suffix: 'g/km', default: 120, min: 0, max: 1000, hint: 'From the V5C registration certificate' }),
        amount('listPrice', 'List price when new, with options, before discounts', 30000, { max: 10000000 }),
        f('registered', 'date', { label: 'Date first registered', default: VED_BASE.registered }),
        f('method', 'select', { label: 'How you pay the standard rate', default: 'year12', ...when('payment', 'supplement', 'later'), options: opts([['year12', '12 months in one payment'], ['dd12', '12 monthly Direct Debit payments'], ['six', '6 months in one payment'], ['dd6', '6 months by Direct Debit']]) }),
        f('rateYear', 'select', { label: 'Rates for a payment made', default: 'y2627', advanced: true, ...when('payment', 'supplement', 'later'), options: opts([['y2627', 'From 1 April 2026 (rates in force)'], ['y2728', 'From 1 April 2027 (rates announced in Budget 2026)']]), hint: 'The first payment takes the rates of the date the car is registered' }),
        amount('altThreshold', 'Supplement threshold for alternative fuel cars', 40000, { max: 10000000, advanced: true, ...when('fuel', 'alternative'), hint: 'The V149 rates from 1 April 2026 give 40,000 for petrol, diesel and alternative fuel cars and 50,000 for zero emission cars: check the current value' }),
        gbp(),
      ],
      output: {
        headline: { ...money('amount', 'Vehicle tax for this payment'), ifNull: 'status' },
        stats: [
          money('firstYear', 'First year rate for these emissions'),
          money('standard', 'Standard rate for the period chosen'),
          money('supplement', 'Expensive car supplement a year'),
          money('threshold', 'List price threshold for the supplement'),
          term('band', 'CO2 band'),
          term('rule', 'Rule applied'),
          term('status', 'Scope'),
          term('rates', 'Rates used'),
        ],
      },
      answer: 'A car first registered from 1 April 2017 pays a first year rate set by its CO2 emissions, then the standard rate of 200 a year. A petrol car with 120 g/km pays 455 at registration, an older style diesel 560 and an electric car 10. From the second payment, a car with a list price above 40,000 (above 50,000 for electric cars) pays an extra 440 a year for 5 years, so 640: a 45,000 petrol car pays 640 a year in years 2 to 6, a 30,000 one 200. Budget 2026 announced 210 and an extra 460 a year from 1 April 2027.',
      method: [
        'First tax payment: the first year rate for the CO2 band, from 10 for 0 g/km to 5,690 above 255 g/km; diesel cars that do not meet RDE2 pay the higher column (GOV.UK rate tables and the V149 leaflet, rates from 1 April 2026, read on 27 December 2026).',
        'Later payments: the standard rate of 200 for 12 months, 210 by 12 monthly Direct Debits, 110 for 6 months or 105 for 6 months by Direct Debit, the same for every fuel.',
        'Expensive car supplement: 440 a year more for 5 years from the second payment when the list price is above 40,000 (petrol, diesel and alternative fuel), or above 50,000 for electric cars; zero emission cars registered before 1 April 2025 do not pay it. With the supplement the totals are 640 for 12 months, 672 by 12 monthly Direct Debits, 352 for 6 months and 336 for 6 months by Direct Debit (V149).',
        'From 1 April 2027 (announced in Budget 2026, to be legislated in Finance Bill 2026-27): first year rates from 10 for 0 g/km to 5,950 above 255 g/km, a standard rate of 210 for 12 months and a supplement of 460 a year, so 670. Other diesel cars pay one band higher, the rule Annex A restates. The first payment takes the rates of the date the car is registered.',
      ],
      limits: [
        'Cars first registered from 1 April 2017 only; older cars, motorcycles, vans and other vehicles use other tables. Rates change every 1 April: those in force from 1 April 2026, and the rates announced for 1 April 2027, which Parliament has still to pass.',
        'For 1 April 2027 only the 12 month rates were announced: Direct Debit and 6 month amounts are not shown. Rates for payments from 1 April 2028 were not announced on 27 December 2026. The list price is the published price before discounts, with options.',
        UK_NOTICE,
      ],
      examples: [
        { id: 'petrol', title: 'New petrol car, 120 g/km', input: { ...VED_BASE } },
        { id: 'expensive', title: 'Petrol car of 45,000, second payment', input: { ...VED_BASE, payment: 'supplement', listPrice: 45000 } },
        { id: 'ev', title: 'Electric car of 55,000 registered June 2025, second payment', input: { ...VED_BASE, payment: 'supplement', fuel: 'electric', co2: 0, listPrice: 55000, registered: '2025-06-01' } },
      ],
      cta: 'move', cta2: 'work', related: ['company-car-tax-calculator', 'car-cost-per-km-calculator', 'ev-vs-petrol-cost-calculator', 'capital-gains-tax-calculator', 'bike-leasing-calculator', 'etias-eta-checker'],
    },
    // ---- 3. UK: maternity leave and pay ---------------------------------------------------------------
    {
      ...UK_MONEY, id: 'RU003', category: 'work', family: 'uk-work', slug: 'maternity-leave-calculator', fn: 'ruMaternity',
      sources: [GOVUK_MAT],
      name: 'Maternity Leave Calculator (UK)', line: 'Key dates from the due date, 52 weeks of leave and Statutory Maternity Pay',
      title: 'Maternity Leave Calculator UK: Dates and SMP | LIVDAR',
      description: 'Work out UK maternity leave dates from the due date: the expected week of childbirth, the earliest start, the qualifying week, 52 weeks of leave and SMP.',
      h1: 'Maternity leave calculator (UK)',
      intro: 'Enter the due date, the day your leave starts and your average weekly earnings. UK module, rules of GOV.UK read on 19 December 2026; pay in pounds.',
      terms: {
        startOk: 'Leave starts within the usual window', tooEarly: 'Before the usual earliest start (11 weeks before the expected week)',
        eligible: 'Eligible for SMP on these answers', earnings: 'Average earnings below the lower earnings limit: no SMP', service: 'Less than 26 weeks of employment into the qualifying week: no SMP',
        tlQualifying: 'Qualifying week starts', tlEarliest: 'Earliest usual start of leave', tlAuto: 'Pregnancy related absence starts leave from',
        tlEwc: 'Expected week of childbirth starts', tlStart: 'First day of maternity leave', tlSmpHigh: 'SMP weeks 1 to 6 (90%)',
        tlSmpLow: 'SMP weeks 7 to 39 (standard rate or 90%)', tlOrdinaryEnd: 'Last day of Ordinary Maternity Leave (26 weeks)',
        tlLeaveEnd: 'Last day of Additional Maternity Leave (52 weeks)',
      },
      inputs: [
        f('due', 'date', { label: 'Due date', default: MAT_BASE.due }),
        f('start', 'date', { label: 'First day of maternity leave', default: MAT_BASE.start }),
        amount('awe', 'Average weekly earnings before tax', 600, { max: 1000000, hint: 'As your employer works it out for the 8 weeks up to the qualifying week' }),
        f('service', 'boolean', { label: 'Employed by the same employer for 26 weeks or more into the qualifying week', default: true }),
        amount('smpRate', 'SMP standard rate a week', 194.32, { max: 10000, advanced: true, hint: 'GOV.UK showed 194.32 on 19 December 2026 without a year label; the rate changes each April: check the current value' }),
        amount('lel', 'Lower earnings limit a week', 129, { max: 10000, advanced: true, hint: 'GOV.UK showed 129 on 19 December 2026; it changes each April: check the current value' }),
        gbp(),
      ],
      output: {
        headline: date('leaveEnd', 'Last day of 52 weeks of leave'),
        stats: [
          date('ewc', 'Expected week of childbirth starts (Sunday)'),
          date('earliest', 'Earliest usual start of leave'),
          date('qualifying', 'Qualifying week starts'),
          date('auto', 'Pregnancy related absence starts leave from'),
          date('ordinaryEnd', 'Last day of Ordinary Maternity Leave (26 weeks)'),
          term('start', 'Start date'),
          money('smp', 'Statutory Maternity Pay, 39 weeks in all'),
          money('high', 'SMP a week, weeks 1 to 6 (90%)'),
          money('low', 'SMP a week, weeks 7 to 39'),
          term('eligible', 'SMP'),
        ],
        tables: [{
          path: 'timeline', label: 'Key dates and SMP, in order',
          columns: [{ path: 'what', label: 'What happens', format: 'term' }, { path: 'date', label: 'Date', format: 'isoDate' }, { path: 'perWeek', label: 'SMP a week', format: 'money', hideEmpty: true }],
        }],
      },
      answer: 'The expected week of childbirth starts on the Sunday on or before the due date: for a due date of Tuesday 15 June 2027 it starts on Sunday 13 June. Leave can usually start 11 weeks before that week (from Sunday 28 March 2027), the qualifying week starts 15 weeks before (Sunday 28 February) and leave lasts 52 weeks: starting on 20 June 2027 it ends on 17 June 2028. SMP is 90% of average weekly earnings for 6 weeks, then the standard rate or 90%, whichever is lower, for 33 weeks: 600 a week gives 6 x 540 + 33 x 194.32 = 9,652.56.',
      method: [
        'The expected week of childbirth runs Sunday to Saturday; leave usually starts at the earliest 11 weeks before it, and starts automatically with pregnancy related absence in the 4 weeks before it (GOV.UK, read on 19 December 2026).',
        'Statutory Maternity Leave is 52 weeks: 26 weeks of Ordinary and 26 of Additional Maternity Leave; the 2 weeks after the birth must be taken (4 in a factory).',
        'SMP: up to 39 weeks, 90% of average weekly earnings for 6 weeks with no cap, then the standard rate or 90%, whichever is lower, for 33 weeks. It needs average earnings of at least the lower earnings limit and 26 weeks of continuous employment into the qualifying week, the 15th week before the expected week.',
      ],
      limits: [
        'UK module only; German and Polish rules are not covered. Leave moves when the baby comes early or late: enter the actual dates then. Shared Parental Leave, Maternity Allowance, contractual pay and the date SMP stops are not computed.',
        'The SMP standard rate and the lower earnings limit change each April and are inputs: the defaults are the figures GOV.UK showed on 19 December 2026, whose tax year the page does not state. Northern Ireland has its own guidance.',
        UK_NOTICE,
      ],
      examples: [
        { id: 'base', title: 'Due 15 June 2027, earnings 600 a week', input: { ...MAT_BASE } },
        { id: 'low', title: 'Earnings 200 a week', input: { ...MAT_BASE, awe: 200 } },
        { id: 'below', title: 'Earnings 120 a week (below the limit)', input: { ...MAT_BASE, awe: 120 } },
      ],
      cta: 'work', cta2: 'move', related: ['sick-pay-calculator', 'holiday-entitlement-calculator', 'parental-benefit-calculator'],
    },
    // ---- 4. UK: statutory minimum notice ----------------------------------------------------------------
    {
      ...BASE, id: 'RU004', category: 'work', family: 'uk-work', slug: 'notice-period-calculator', fn: 'ruNotice',
      sourceIds: ['govUkNoticeEnd'], sources: [LEG_ERA86, LEG_ERA210, LEG_ERA211, GOVUK_NOTICE_START, GOVUK_NOTICE_END],
      name: 'Notice Period Calculator (UK statutory minimum)', line: 'The minimum notice an employer or employee must give, from the years worked',
      title: 'Notice Period Calculator UK: Statutory Minimum Notice | LIVDAR',
      description: 'Work out the UK statutory minimum notice from the start date and the day notice is given: 1 week, then 1 week per full year from 2 years, at most 12 weeks.',
      h1: 'Notice period calculator (UK statutory minimum)',
      intro: 'Enter the day the employment started, the day notice is given and who gives it. Employment Rights Act 1996 section 86 for England, Wales and Scotland, current text read on 19 December 2026.',
      terms: {
        underMonth: 'Employed for less than one month: no statutory minimum', employee: 'Employee gives notice: at least 1 week',
        underTwo: 'Employer, less than 2 years: at least 1 week', perYear: 'Employer, 2 to under 12 years: 1 week per full year', twelve: 'Employer, 12 years or more: 12 weeks',
      },
      inputs: [
        f('start', 'date', { label: 'First day of employment', default: NOTICE_BASE.start }),
        f('given', 'date', { label: 'Day notice is given', default: NOTICE_BASE.given }),
        f('by', 'select', { label: 'Who gives notice', default: 'employer', options: opts([['employer', 'The employer (dismissal)'], ['employee', 'The employee (resignation)']]) }),
      ],
      output: {
        headline: int('weeks', 'Statutory minimum notice, in weeks'),
        stats: [
          { path: 'days', format: 'days', label: 'The same in days' },
          { path: 'service', format: 'ymd', label: 'Continuous employment when notice is given' },
          int('years', 'Full years of continuous employment'),
          term('rule', 'Rule applied'),
          date('end', 'Last day of employment with this minimum notice'),
        ],
      },
      answer: 'An employer must give at least 1 week of notice after one month of continuous employment, 1 week for each full year from 2 years, and 12 weeks from 12 years. An employee who resigns must give at least 1 week, however long they have worked. Someone employed from 1 February 2019 who is given notice of dismissal on Monday 11 January 2027 has 7 full years (7 years and 11 months), so at least 7 weeks: the notice runs from the next day, and the employment ends on Monday 1 March 2027 at the earliest. After 15 years it is 12 weeks, and after 3 weeks there is no statutory minimum.',
      method: [
        'Employer notice (ERA 1996 s.86(1), read on 19 December 2026): after one month of continuous employment, not less than 1 week if under 2 years, 1 week for each year of continuous employment from 2 to under 12 years, and 12 weeks from 12 years.',
        'Employee notice (s.86(2)): not less than 1 week after one month of employment. A contract may give more, never less (s.86(3)); either side may waive notice or accept pay in lieu, and notice is not needed after gross misconduct (s.86(6)).',
        'Continuous employment is counted in calendar months from the first day of work to the day notice is given, both days included (a month is a calendar month, s.210(2); the period begins with the first day of work, s.211(1); both read on 27 December 2026): someone who started on 11 January has one month on 10 February, and someone who started on 12 January 2025 has 2 full years on 11 January 2027.',
        'End date: the notice period usually runs from the start of the day after the notice is given, and the employment ends when it expires (GOV.UK, read on 27 December 2026). The last day is the day notice is given plus 7 days for each week, on the same weekday: 1 week given on Monday 21 September 2026 ends on Monday 28 September 2026, the GOV.UK example. The weeks are whole weeks, so month ends and leap years change nothing.',
      ],
      limits: [
        'The statutory minimum in England, Wales and Scotland only: your contract or a collective agreement may give longer notice, and Northern Ireland has its own order. Germany, Poland and France are not covered yet.',
        'The end date assumes that the notice runs from the day after it is given, as GOV.UK says it usually does: your contract can set another start, and a longer notice in your contract ends later. Breaks in continuous employment, pay in lieu, garden leave and the coming changes of the Employment Rights Act 2025 are not modelled.',
        'Not legal advice: check with Acas or an employment adviser.',
      ],
      examples: [
        { id: 'seven', title: 'Employer notice after 7 years and 11 months', input: { ...NOTICE_BASE } },
        { id: 'fifteen', title: 'Employer notice after 15 years', input: { ...NOTICE_BASE, start: '2012-01-02' } },
        { id: 'resign', title: 'Employee resigns after 10 years', input: { ...NOTICE_BASE, start: '2017-01-02', by: 'employee' } },
      ],
      cta: 'work', cta2: 'move', related: ['sick-pay-calculator', 'maternity-leave-calculator', 'holiday-entitlement-calculator', 'leave-accrual-calculator', 'business-days-calculator'],
    },
    // ---- 5. UK: Statutory Sick Pay ------------------------------------------------------------------------
    {
      ...UK_MONEY, id: 'RU005', category: 'work', family: 'uk-work', slug: 'sick-pay-calculator', fn: 'ruSickPay',
      sources: [GOVUK_SSP],
      name: 'Sick Pay Calculator (UK Statutory Sick Pay)', line: 'SSP for the working days you are off sick, with the 28 week limit',
      title: 'Sick Pay Calculator UK: Statutory Sick Pay (SSP) | LIVDAR',
      description: 'Work out UK Statutory Sick Pay: 123.25 a week or 80% of your average weekly earnings, whichever is lower, for the working days you are off, up to 28 weeks.',
      h1: 'Sick pay calculator (UK Statutory Sick Pay)',
      intro: 'Enter your average weekly earnings, the days you normally work in a week and the full working days you are off sick. Rules of GOV.UK read on 19 December 2026; amounts in pounds.',
      terms: {
        flat: 'The weekly rate (lower than 80% of earnings)', pct80: '80% of average weekly earnings (lower than the weekly rate)',
        noEarlier: 'No earlier period entered', linked: 'Linked: 8 weeks or less after the earlier period', notLinked: 'Not linked: more than 8 weeks apart',
        prorata: 'Part weeks pro rata', weeks: 'Full weeks only',
      },
      inputs: [
        amount('awe', 'Average weekly earnings before tax', 600, { max: 1000000, hint: 'Over the 8 weeks before you went off sick' }),
        f('qd', 'integer', { label: 'Days you normally work in a week (qualifying days)', default: 5, min: 1, max: 7 }),
        f('daysOff', 'integer', { label: 'Full working days off sick', default: 10, min: 0, max: 1000, hint: 'Only full days you would normally have worked count' }),
        f('paidWeeks', 'number', { label: 'Weeks of SSP already paid in this linked period', default: 0, min: 0, max: 28, step: 0.1 }),
        f('part', 'select', { label: 'Part weeks', default: 'prorata', advanced: true, options: opts([['prorata', 'Pro rata: weekly amount divided by your qualifying days'], ['weeks', 'Full weeks only']]), hint: 'The daily method was not confirmed on GOV.UK on 19 December 2026: check with your employer' }),
        f('start', 'date', { label: 'First day of this sickness', default: SSP_BASE.start, advanced: true }),
        f('earlierEnd', 'date', { label: 'Last day of an earlier sickness (empty if none)', required: false, advanced: true }),
        gbp(),
      ],
      output: {
        headline: money('total', 'Statutory Sick Pay for these days'),
        stats: [
          money('weekly', 'SSP a week'),
          money('daily', 'SSP a day'),
          term('basis', 'Weekly amount set by'),
          int('payable', 'Days paid'),
          int('unpaid', 'Days not paid (28 week limit reached)'),
          { path: 'weeksLeft', format: 'num2', label: 'Weeks of SSP left after these days' },
          term('linked', 'Earlier period'),
          { path: 'gap', format: 'days', label: 'Days between the two periods' },
        ],
      },
      answer: 'Statutory Sick Pay is 123.25 a week or 80% of your average weekly earnings, whichever is lower, for the full days you are off sick that you would normally have worked, for up to 28 weeks. Off for 2 full weeks with average earnings of 600 a week gives 2 x 123.25 = 246.50; with earnings of 120 a week it is 80%, so 96 a week. For part of a week the tool divides the weekly amount by your qualifying days: 3 days of a 5 day week give 3 x 24.65 = 73.95.',
      method: [
        'SSP a week = 123.25 or 80% of average weekly earnings over an 8 week period, whichever is lower, paid for the full days off sick you would normally have worked, for up to 28 weeks (GOV.UK, read on 19 December 2026).',
        'Periods of sickness 8 weeks or less apart are linked and count towards the same 28 weeks; there is no SSP after a series of linked periods lasting more than 3 years. A fit note is needed after more than 7 days off in a row, non working days included.',
        'Part weeks: weekly amount divided by the qualifying days in the week, times the days off (a reader setting, see the limits).',
      ],
      limits: [
        'UK Statutory Sick Pay only: Polish and German sick pay are not covered. Employer sick pay schemes may pay more; agricultural workers have other rules. The weekly amount is the one GOV.UK showed on 19 December 2026; it changes each April.',
        'The daily method for part weeks and its rounding were not confirmed: choose full weeks only if your employer pays that way. Linked periods are tested as at most 56 days between the two periods; the 3 year limit is not checked.',
        UK_NOTICE,
      ],
      examples: [
        { id: 'twoWeeks', title: 'Off 2 full weeks, earnings 600 a week', input: { ...SSP_BASE } },
        { id: 'low', title: 'Earnings 120 a week, off 1 full week', input: { ...SSP_BASE, awe: 120, daysOff: 5 } },
        { id: 'linked', title: 'Off 3 days, earlier sickness ended 3 March', input: { ...SSP_BASE, daysOff: 3, earlierEnd: '2027-03-03' } },
      ],
      cta: 'work', cta2: 'move', related: ['maternity-leave-calculator', 'notice-period-calculator', 'take-home-pay-calculator', 'holiday-entitlement-calculator', 'overtime-calculator'],
    },
    // ---- 6. UK: Electronic Travel Authorisation ---------------------------------------------------------------
    {
      ...UK_MONEY, id: 'RU006', category: 'travel', family: 'travel-rules', slug: 'etias-eta-checker', fn: 'ruEta',
      sources: [GOVUK_ETA, GOVUK_TRANSIT, GOVUK_RULES],
      name: 'UK ETA Checker (Electronic Travel Authorisation)', line: 'Whether you need a UK ETA, what it costs and how long it is valid',
      title: 'UK ETA Checker: Who Needs One, Cost and Validity | LIVDAR',
      description: 'Check whether you need a UK Electronic Travel Authorisation (ETA) for a visit or a transit, what it costs per traveller and the date it stops being valid.',
      h1: 'UK ETA checker (Electronic Travel Authorisation)',
      intro: 'Answer a few questions about your passport, your trip and your route. Rules of the GOV.UK ETA page read on 21 December 2026; the fee is in pounds. The list of nationalities was not captured: confirm yours on GOV.UK.',
      terms: {
        eta: 'You need an ETA (GOV.UK names your country group)', etaTransit: 'You need an ETA: you pass through UK passport control',
        confirm: 'You may need an ETA or a visa: check your nationality on GOV.UK', irishCheck: 'You live in Ireland: no ETA if you enter from Ireland, Guernsey, Jersey or the Isle of Man (from 16, bring proof you live in Ireland); if you enter from anywhere else you need one, at 20 per traveller, valid 2 years or until your passport expires',
        britishIrish: 'No ETA: British and Irish citizens do not need one', dual: 'No ETA: dual British or Irish citizens cannot get one, travel with your British or Irish passport or proof of citizenship',
        botc: 'No ETA: British overseas territories citizen or BN(O) passport', permission: 'No ETA: you already have a UK visa or permission to live, work or study in the UK',
        airside: 'No ETA: you stay airside and do not pass through UK passport control', visa: 'A visa, not an ETA: apply for a visa on GOV.UK',
        airsideCheck: 'No ETA airside, but you might need a Direct Airside Transit visa: check your nationality on GOV.UK',
        otherPurpose: 'An ETA does not cover this purpose: check which visa you need on GOV.UK', tooLong: 'An ETA covers stays of up to 6 months: check which visa you need',
        creativeTooLong: 'The Creative Worker concession covers up to 3 months: check which visa you need', passportExpired: 'Your passport expires before you apply: renew it first',
        twoYears: '2 years from the grant', passport: 'Until your passport expires (sooner than 2 years)', none: 'Not applicable',
        decision: 'Usually within a day, up to 3 working days',
      },
      inputs: [
        f('passport', 'select', { label: 'Passport you travel on', default: 'other', options: opts([['other', 'A passport of another country'], ['britishIrish', 'British or Irish passport'], ['dual', 'Another passport, but I am also a British or Irish citizen'], ['botc', 'British overseas territories citizen or BN(O) passport']]) }),
        f('nationality', 'select', { label: 'Nationality of that passport', default: 'usa', ...when('passport', 'other'), options: opts([['usa', 'United States'], ['canada', 'Canada'], ['australia', 'Australia'], ['europe', 'A European country, no UK visa needed'], ['visa', 'A country whose citizens need a visa to visit the UK'], ['unsure', 'Another country, or not sure']]), hint: 'GOV.UK names Europe, the USA, Australia, Canada and certain other countries; the full list was not captured' }),
        f('permission', 'boolean', { label: 'You have a UK visa, or permission to live, work or study in the UK', default: false }),
        f('irish', 'boolean', { label: 'You live in Ireland', default: false, advanced: true }),
        f('purpose', 'select', { label: 'Purpose of the trip', default: 'visit', options: opts([['visit', 'Tourism, family, business or short study'], ['creative', 'Creative Worker concession'], ['ppe', 'Permitted paid engagement'], ['other', 'Work, longer study or living in the UK']]) }),
        f('route', 'select', { label: 'Your route', default: 'stay', options: opts([['stay', 'Visiting the UK, Jersey, Guernsey or the Isle of Man'], ['landside', 'Transit, passing through UK passport control'], ['airside', 'Transit, staying airside without passport control']]) }),
        f('months', 'number', { label: 'Length of stay', suffix: 'months', default: 0.5, min: 0, max: 120, step: 0.5 }),
        f('travellers', 'integer', { label: 'Travellers, babies included', default: 1, min: 1, max: 50 }),
        f('apply', 'date', { label: 'Day you apply', default: ETA_BASE.apply }),
        f('expiry', 'date', { label: 'Passport expiry date', default: ETA_BASE.expiry }),
        gbp(),
      ],
      output: {
        headline: term('verdict', 'Result'),
        stats: [
          money('cost', 'ETA fee for all travellers (no refund)'),
          date('validUntil', 'ETA valid until'),
          term('validRule', 'Validity'),
          term('decision', 'Decision time'),
        ],
      },
      answer: 'Visitors to the UK, Jersey, Guernsey or the Isle of Man for up to 6 months usually need an electronic travel authorisation if they are from Europe, the USA, Australia, Canada or certain other countries, babies included. It costs 20 per traveller, with no refund, and is valid for 2 years or until the passport expires, whichever is sooner. A US citizen applying on 11 January 2027 with a passport valid to 2031 holds an ETA until 11 January 2029; with a passport expiring on 11 November 2027 it ends that day. British and Irish citizens need none.',
      method: [
        'An ETA covers trips of up to 6 months for tourism, family, business or short study, up to 3 months under the Creative Worker concession, and permitted paid engagements; it is also needed to pass through UK passport control in transit (GOV.UK, read on 21 December 2026).',
        'No ETA for British or Irish passport holders (dual citizens cannot get one), British overseas territories citizen and BN(O) passports, or people with a UK visa or permission to live, work or study in the UK; residents of Ireland from an ETA country are exempt when they enter from Ireland, Guernsey, Jersey or the Isle of Man.',
        'Fee 20 per traveller, no refund. Valid for 2 years or until the passport expires, whichever is sooner, for several trips; a decision usually comes within a day, at most 3 working days.',
        'In airside transit (changing flights without passing through UK border control) no ETA is needed, but depending on the nationality a Direct Airside Transit visa may be (GOV.UK transit visa page, read on 27 December 2026). The tool names it for visa nationals and for anyone unsure of their group.',
      ],
      limits: [
        'The list of ETA nationalities and of visa nationals (Immigration Rules, Appendix ETA and Appendix Visitor) was not captured on 21 December 2026: confirm your nationality on GOV.UK. Other exemptions (France-UK school trips, people exempt from immigration control, pending EU Settlement Scheme applications) are not asked.',
        'ETIAS for the Schengen area is not covered: its status could not be confirmed on the EU portal on 19 December 2026. Apply only on GOV.UK or the official UK ETA app; an ETA does not guarantee entry.',
        'Not legal or immigration advice: GOV.UK and the Home Office decide.',
      ],
      examples: [
        { id: 'usa', title: 'US citizen, 2 weeks in London', input: { ...ETA_BASE } },
        { id: 'airside', title: 'Australian in airside transit at Heathrow', input: { ...ETA_BASE, nationality: 'australia', route: 'airside' } },
        { id: 'passport', title: 'French citizen, passport expiring in 10 months', input: { ...ETA_BASE, nationality: 'europe', purpose: 'visit', expiry: '2027-11-11', months: 0.1 } },
      ],
      cta: 'move', cta2: 'stay', related: ['passport-validity-checker', 'international-driving-permit-checker', 'pet-travel-document-checklist', 'days-between-dates-calculator', 'car-tax-calculator'],
    },
    // ---- 7. Germany: statutory shares of a surviving spouse -----------------------------------------------------
    {
      ...BASE, id: 'RU007', category: 'finance', family: 'germany-law', slug: 'inheritance-share-calculator', fn: 'ruInheritance',
      sourceIds: ['bgbRelativesShares'], sources: [BGB1931, BGB1371, BGB1924, BGB1925, BGB1926, EU650],
      name: 'Inheritance Share Calculator (Germany, no will)', line: 'The statutory share of a surviving spouse under German law',
      title: 'Inheritance Share Calculator Germany: Spouse Share | LIVDAR',
      description: 'Work out the statutory inheritance share of a surviving spouse under German law when there is no will: § 1931 BGB, Zugewinn quarter and Gütertrennung.',
      h1: 'Inheritance share calculator for Germany (no will)',
      intro: 'First confirm that German succession law applies and that there is no will. Then enter the matrimonial property regime and the relatives who survive. Rules of §§ 1931 and 1371 BGB read on 19 December 2026, §§ 1924, 1925, 1926 and 1931 (2) and the EU Succession Regulation on 27 December 2026.',
      terms: {
        ok: 'German statutory succession, no will: shares below', otherLaw: 'Another country’s law applies: this tool cannot compute the shares',
        unsureLaw: 'Check first which country’s law applies (EU Succession Regulation, Articles 21 and 22); the tool stops here', will: 'A will or an inheritance contract decides: out of scope',
        noSpouse: 'No surviving spouse: the relatives share the whole estate (§§ 1924 and 1925 BGB)',
        gemeinschaft: 'Gütergemeinschaft: the deceased’s share of the joint property belongs to the estate (§ 1482 BGB), or does not if a marriage contract continues the community (§ 1483 BGB): not modelled', noRelatives: 'No spouse and no descendants, parents, their descendants or grandparents: not modelled',
        none: 'Not applicable', f1_4: 'One quarter (1/4)', f1_3: 'One third (1/3)', f1_2: 'One half (1/2)', f2_3: 'Two thirds (2/3)', f3_4: 'Three quarters (3/4)', whole: 'The whole estate', other: 'See the percentage',
        q1931Children: '§ 1931 (1): one quarter next to descendants', q1931ChildrenZugewinn: '§ 1931 (1) quarter plus the Zugewinn quarter (§ 1371 (1))',
        h1931Parents: '§ 1931 (1): one half next to the second order or grandparents', h1931ParentsZugewinn: '§ 1931 (1) half plus the Zugewinn quarter (§ 1371 (1))',
        equal1931_4: '§ 1931 (4): Gütertrennung with one or two children, equal shares',
        whole1931_2: '§ 1931 (2): no relatives of the first or second order and no grandparents, the whole estate',
        c1924: '§ 1924 (4): the children in equal parts', p1925_2: '§ 1925 (2): the parents in equal parts', p1925_3alone: '§ 1925 (3): the surviving parent alone',
        p1925_3desc: '§ 1925 (3): the surviving parent and the other parent’s descendants, half each', notSplit: 'Neither parent alive: the rest goes to the parents’ other descendants (§ 1925 (3)) or, with none, to the grandparents and their descendants (§ 1926): not split here',
      },
      inputs: [
        f('law', 'select', { label: 'Does German succession law apply to this estate?', default: 'de', options: opts([['de', 'Yes, German law applies'], ['other', 'No, another country’s law applies'], ['unsure', 'Not sure']]), hint: 'Under the EU Succession Regulation (650/2012) it is the law of the State where the deceased had their habitual residence at death (Article 21), unless they chose the law of a State whose nationality they had (Article 22); that law decides the shares (Article 23). In doubt, ask a notary' }),
        f('will', 'boolean', { label: 'There is a will or an inheritance contract', default: false }),
        f('regime', 'select', { label: 'Surviving spouse and matrimonial property regime', default: 'zugewinn', options: opts([['zugewinn', 'Married, community of accrued gains (Zugewinngemeinschaft, the default)'], ['trennung', 'Married, separation of property (Gütertrennung)'], ['gemeinschaft', 'Married, community of property (Gütergemeinschaft)'], ['none', 'No surviving spouse']]) }),
        f('relatives', 'select', { label: 'Relatives who survive', default: 'children', options: opts([['children', 'Children or their descendants'], ['parents', 'No descendants; parents, their descendants or grandparents'], ['none', 'None of these']]) }),
        f('children', 'integer', { label: 'Number of children', default: 2, min: 1, max: 30, hint: 'A child who died before counts if he or she left descendants: they share that child’s part (§ 1924 (3) BGB)', ...when('relatives', 'children') }),
        f('parentsAlive', 'select', { label: 'Parents of the deceased', default: 'both', options: opts([['both', 'Both parents are alive'], ['one', 'One is alive; the other died, leaving no other children or their descendants'], ['oneDesc', 'One is alive; the other died, leaving other children or their descendants'], ['none', 'Neither parent is alive']]), hint: 'Other descendants of a parent who died: the deceased’s brothers, sisters, nieces or nephews through that parent (§ 1925 (3) BGB)', ...when('relatives', 'parents') }),
      ],
      output: {
        headline: { ...pct('spousePct', 'Statutory share of the surviving spouse'), ifNull: 'verdict' },
        stats: [
          term('verdict', 'Scope'),
          term('spouse', 'Spouse share as a fraction'),
          pct('basePct', 'Share under § 1931 BGB'),
          pct('zugewinnPct', 'Zugewinn increase (§ 1371 BGB)'),
          pct('groupPct', 'Left for the other relatives together'),
          pct('childPct', 'Each child (§ 1931 (4) BGB)'),
          pct('eachChildPct', 'Each child, or the descendants of a child who died together (§ 1924 BGB)'),
          pct('parentPct', 'Each living parent (§ 1925 BGB)'),
          pct('parentDescPct', 'Descendants of the parent who died, together (§ 1925 (3) BGB)'),
          term('rule', 'Rule applied'),
          term('split', 'How the rest is shared'),
        ],
      },
      answer: 'Without a will, a surviving spouse under German law inherits one quarter next to the deceased’s descendants and one half next to parents, their descendants or grandparents (§ 1931 BGB). In the default regime, the community of accrued gains, the share rises by one quarter (§ 1371 BGB): a spouse with children takes 1/4 + 1/4 = 1/2, a spouse with parents only 1/2 + 1/4 = 3/4. With separation of property and one or two children, spouse and each child take equal shares: 1/2 each with one child, 1/3 each with two. The rest is shared per person: children in equal parts, so 1/4 each for two children next to a spouse in the community of accrued gains (§ 1924 BGB), and parents in equal parts, 1/8 each next to such a spouse (§ 1925 BGB). With no descendants, no parents or their descendants and no grandparents the spouse takes the whole estate (§ 1931 (2) BGB).',
      method: [
        'Spouse share: one quarter next to relatives of the first order (descendants), one half next to relatives of the second order (parents and their descendants) or grandparents (§ 1931 (1) BGB, read on 19 December 2026).',
        'Zugewinngemeinschaft: the share is increased by one quarter of the estate, whether or not a gain was made (§ 1371 (1), kept by § 1931 (3)). Gütertrennung with one or two children: spouse and each child inherit in equal shares (§ 1931 (4)).',
        'The rest is shared per person (§§ 1924 and 1925 BGB, read on 27 December 2026): children in equal parts, the descendants of a child who died taking that child’s part; both parents in equal parts, the part of a parent who died going to that parent’s descendants or, if there are none, to the other parent. With neither parent alive the rest goes to the parents’ other descendants or, with none, to the grandparents and their descendants, the heirs of the third order (§ 1926, read on 27 December 2026); it is not split here. With no relatives of the first or second order and no grandparents the spouse takes the whole estate (§ 1931 (2), read on 27 December 2026); the Zugewinn quarter has nothing left to add then.',
      ],
      limits: [
        'German law, no will and no inheritance contract. The tool stops when another law may apply: under the EU Succession Regulation the law of the last habitual residence, or the law of nationality the deceased chose, governs the whole succession, the spouse’s share included (Articles 21 to 23, read on 27 December 2026). Gütergemeinschaft, registered partners and compulsory shares are out of scope; so are the split among the grandchildren of one child or among the descendants of a parent who died, the shares when neither parent is alive, and an estate with neither a spouse nor relatives of the first or second order or grandparents. When grandparents survive together with descendants of a grandparent who died, the spouse also takes the share those descendants would have (§ 1931 (1), second sentence): not computed.',
        'The Zugewinn quarter follows the inheritance route; renouncing the inheritance to claim the actual gain and the compulsory share instead is not modelled. Inheritance tax is a separate question.',
        'Not legal advice: a notary or the probate court (Nachlassgericht) decides.',
      ],
      examples: [
        { id: 'zugewinn', title: 'Spouse (Zugewinngemeinschaft) and 2 children', input: { ...INH_BASE } },
        { id: 'trennung', title: 'Spouse (Gütertrennung) and 2 children', input: { ...INH_BASE, regime: 'trennung' } },
        { id: 'parents', title: 'Spouse (Zugewinngemeinschaft), no children, parents alive', input: { ...INH_BASE, relatives: 'parents' } },
      ],
      cta: 'move', cta2: 'work', related: ['bike-leasing-calculator', 'plusvalia-municipal-calculator', 'statutory-pension-calculator', 'commuter-allowance-calculator'],
    },
    // ---- 8. Germany: company bicycle under salary conversion ----------------------------------------------------
    {
      ...EU_MONEY, id: 'RU008', category: 'work', family: 'germany-tax', slug: 'bike-leasing-calculator', fn: 'ruBikeLeasing',
      sourceIds: ['bikeDecree2020', 'svevParagraph3', 'aokDienstrad', 'rvBeitragssatz2027', 'svRechengroessen2027', 'baArbeitslosenversicherung', 'bmgBeitraege', 'bmgPflegeFinanzierung', 'bmgZusatzbeitrag', 'bmasUebergangsbereich'],
      sources: [ESTG6, ESTG8, ESTG3, BIKE_DECREE, SVEV3, AOK_BIKE, RV_2027, SV_2027, BA_AV, BMG_KV_BIKE, BMG_PV_BIKE, BMG_ZB_BIKE, BMAS_MIDI_BIKE],
      name: 'Bike Leasing Calculator (Germany, Dienstrad)', line: 'Taxable benefit and lease cost of a company bicycle via salary conversion',
      title: 'Bike Leasing Calculator Germany: Dienstrad Benefit | LIVDAR',
      description: 'Estimate a German company bike lease (Dienstrad) under salary conversion: the monthly taxable benefit from the list price and the lease cost over the term.',
      h1: 'Bike leasing calculator for Germany (Dienstrad)',
      intro: 'Enter the list price (UVP) of the bicycle or e-bike, the monthly lease rate, insurance, the term and how the bike is provided; for a salary conversion also your gross pay and tax rate to see the net cost. Rules as read on 19 and 27 December 2026; amounts in euros.',
      terms: {
        conversion: 'Salary conversion: the list price x the rate you enter, rounded down to whole euros (0.25% is 1% of a quarter of the list price, rounded down to full 100 EUR)', additional: 'In addition to salary: the tax free rule (§ 3 Nr. 37 EStG) was not read, no benefit computed',
        selfEmployed: 'Self-employed, business bicycle that is not a motor vehicle: private use not taxed (§ 6 EStG)', spedelec: 'S-Pedelec (over 25 km/h): company car rules, not computed here',
        transition: 'Pay of 2,000 EUR a month or less before or after the conversion (transition range): not computed', payTooLow: 'The pay given up is more than your pay: not computed',
      },
      inputs: [
        f('setup', 'select', { label: 'How the bike is provided', default: 'conversion', options: opts([['conversion', 'By my employer, through salary conversion (Gehaltsumwandlung)'], ['additional', 'By my employer, in addition to my salary'], ['selfEmployed', 'As a business bicycle of my own business (self-employed)'], ['spedelec', 'An S-Pedelec (motor support above 25 km/h)']]) }),
        amount('listPrice', 'List price of the bike (UVP)', 4000, { max: 100000 }),
        f('benefitPct', 'number', { label: 'Taxable benefit a month', suffix: '% of the list price', default: 0.25, min: 0, max: 10, step: 0.01, ...when('setup', 'conversion'), hint: '0.25%: 1% of a quarter of the list price, rounded down to full 100 EUR, for a bike first provided from 2019 to 2030; 1% for one provided before 2019 (decrees of the Länder of 9 January 2020, read on 27 December 2026): check the current value' }),
        amount('rate', 'Lease rate a month', 100, { max: 10000 }),
        amount('insurance', 'Insurance and service a month', 10, { max: 10000 }),
        amount('subsidy', 'Employer contribution a month', 0, { max: 10000 }),
        f('months', 'integer', { label: 'Lease term', suffix: 'months', default: 36, min: 1, max: 120 }),
        amount('grossPay', 'Your gross pay a month, before the conversion', 4000, { ...when('setup', 'conversion'), hint: 'For the contribution ceilings; pay up to 2,000 EUR (transition range) is not modelled' }),
        f('taxRate', 'number', { label: 'Your marginal tax rate (your own figure)', suffix: '%', default: 30, min: 0, max: 60, step: 0.1, ...when('setup', 'conversion'), hint: 'The share of each extra euro of pay that goes in income tax, with the solidarity surcharge and church tax if you pay them; the tool holds no wage tax tables for 2027' }),
        amount('buyout', 'Purchase price at the end of the lease', 0, { max: 100000, advanced: true }),
        f('insured', 'select', { label: 'Your social insurance', default: 'statutory', advanced: true, ...when('setup', 'conversion'), options: opts([['statutory', 'Statutory health, care, pension and unemployment insurance'], ['private', 'Private health insurance; pension and unemployment insurance'], ['none', 'No social insurance (for example a civil servant)']]) }),
        f('kvz', 'number', { label: 'Additional contribution of your health insurer', suffix: '%', default: 2.9, min: 0, max: 10, step: 0.01, advanced: true, showWhen: [{ field: 'setup', in: ['conversion'] }, { field: 'insured', in: ['statutory'] }], hint: '2.9% is the average for 2027 set by the Federal Ministry of Health; your insurer’s rate may differ' }),
        f('careShare', 'number', { label: 'Your share of the care insurance', suffix: '%', default: 1.8, min: 0, max: 5, step: 0.05, advanced: true, showWhen: [{ field: 'setup', in: ['conversion'] }, { field: 'insured', in: ['statutory'] }], hint: '1.8% is half of 3.6%, for an employee with children outside Saxony; 2.3% in Saxony (Federal Ministry of Health). Without children, or with two or more children under 25, your share differs: see your payslip' }),
        eur(),
      ],
      output: {
        headline: money('benefit', 'Taxable benefit a month'),
        stats: [
          money('yearly', 'Taxable benefit a year'),
          money('termBenefit', 'Taxable benefit over the term'),
          money('conversion', 'Gross salary given up a month'),
          money('leaseTotal', 'Lease and insurance over the term'),
          money('employeeTotal', 'Gross salary given up over the term'),
          money('withBuyout', 'With the purchase price at the end'),
          money('employerTotal', 'Employer contribution over the term'),
          term('rule', 'Rule applied'),
          money('svPay', 'Taxable and contributory pay after the conversion'),
          money('taxSaved', 'Tax saved a month, at your marginal rate'),
          money('socialSaved', 'Social contributions saved a month (2027 rates)'),
          money('netCost', 'Net cost to you a month'),
          money('netTotal', 'Net cost over the term'),
          money('netWithBuyout', 'Net cost with the purchase price at the end'),
          money('buySaving', 'Saving against buying at the list price'),
          term('netState', 'Net effect'),
        ],
      },
      answer: 'Under salary conversion the employee gives up part of the gross salary for the lease rate and insurance, and pays tax on a monthly benefit from the private use of the bike: 0.25% of the list price by default, so 10 EUR a month for a 4,000 EUR e-bike and 120 EUR a year. The lease of 100 EUR plus 10 EUR insurance costs 3,960 EUR over 36 months. With a gross pay of 4,000 EUR and a marginal tax rate of 30%, the 110 EUR given up and the 10 EUR benefit lower the taxable and contributory pay by 100 EUR: 30 EUR less tax and 21.15 EUR less in contributions at the 2027 rates, so the bike costs 58.85 EUR a month net, 2,118.60 EUR over the term. A self-employed person’s business bicycle that is not a motor vehicle is not taxed for private use (§ 6 EStG).',
      method: [
        'Business bicycle of a self-employed person: private use of a bicycle that is not a motor vehicle is left out (§ 6 (1) Nr. 4 Satz 6 EStG, read on 19 December 2026).',
        'Employee under salary conversion: taxable benefit a month = 1% of a quarter of the list price (UVP including VAT) rounded down to full 100 EUR, for a bike first provided from 2019 to 2030 (decrees of the Länder of 9 January 2020 under § 8 (2) Satz 10 EStG, Rdnr. 2, read on 27 December 2026), which is the list price x 0.25% rounded down to whole euros; a rate you enter is rounded the same way (1% of the list price rounded down to full 100 EUR for a bike provided before 2019, Rdnr. 1). The 50 EUR limit for benefits in kind does not apply (Rdnr. 3).',
        'Gross salary given up = lease rate + insurance minus the employer contribution, a month and over the term; the purchase price at the end is your input.',
        'Net effect: the taxable and contributory pay = gross pay minus the pay given up plus the benefit, which counts for social insurance at the same value (§ 3 (1) SvEV; AOK example: 4,000 minus 100 plus 12 = 3,912 EUR). Tax saved = (pay given up minus the benefit) x your marginal rate. Contributions saved = your contributions on the pay before minus after, from 1 January 2027: pension 9.3% (half of 18.6%) and unemployment 1.3% (half of 2.6%) up to 8,850 EUR a month, health 7.3% plus half of the additional contribution and your care share up to 6,375 EUR a month (BGBl. 2026 I Nr. 375 and Nr. 387, BMG), rounded to the cent. Net cost = pay given up minus tax and contributions saved; saving against buying = list price minus (net cost x months + purchase price at the end).',
      ],
      limits: [
        'Income tax is your marginal rate times the change in taxable pay: the tool holds no wage tax tables for 2027. Contributions use the 2027 rates for one year; pay of 2,000 EUR or less (transition range), a minijob, the lower pension from lower pension contributions and a purchase below market value at the end are not modelled. Buying at the list price leaves out discounts and the insurance and service you would pay yourself; with no purchase price at the end you do not keep the bike.',
        'The tax free rule for a bike in addition to salary (§ 3 Nr. 37 EStG) was not read; an S-Pedelec follows the company car rules (Rdnr. 6 of the decrees), which are not computed here: check them with your employer or tax adviser.',
        'An estimate from the rule as read on 19 December 2026, not tax advice: your tax office decides.',
      ],
      examples: [
        { id: 'conversion', title: 'E-bike of 4,000 EUR via salary conversion', input: { ...BIKE_BASE } },
        { id: 'subsidy', title: 'Same bike with a 30 EUR employer contribution', input: { ...BIKE_BASE, subsidy: 30 } },
        { id: 'self', title: 'Self-employed, business bicycle', input: { ...BIKE_BASE, setup: 'selfEmployed' } },
      ],
      cta: 'work', cta2: 'move', related: ['company-car-tax-calculator', 'commuter-allowance-calculator', 'bike-commute-savings-calculator', 'car-tax-calculator', 'inheritance-share-calculator'],
    },
    // ---- 9. Spain: plusvalía municipal -------------------------------------------------------------------------------
    {
      ...EU_MONEY, id: 'RU009', category: 'relocation', family: 'housing', slug: 'plusvalia-municipal-calculator', fn: 'ruPlusvalia',
      sources: [BOE_TRLRHL, BOE_RDL29, BOE_RDL29_CONV],
      name: 'Plusvalía Municipal Calculator (Spain, IIVTNU)', line: 'The municipal tax on the rise in value of urban land on a sale, gift or inheritance',
      title: 'Plusvalía Municipal Calculator Spain: IIVTNU | LIVDAR',
      description: 'Estimate Spain’s plusvalía municipal: cadastral land value x the coefficient for the years held x your town’s rate, or the real gain when it is lower.',
      h1: 'Plusvalía municipal calculator (Spain)',
      intro: 'Enter the acquisition and transfer dates, the cadastral value of the land and your municipality’s rate. Articles 107 and 108 of the TRLRHL as displayed in BOE on 19 December 2026 and checked again on 27 December 2026; amounts in euros.',
      terms: {
        objective: 'Objective method: land value x coefficient', real: 'Real gain method: lower than the objective base', noGain: 'No gain on the land: base 0 (check the rule of art. 104.5, not read)',
        ok: 'Within scope', beforeTable: 'Transfer before 1 December 2026: the earlier coefficient table was not captured; enter your own coefficient',
        max: 'Maximum coefficient from the BOE table (status to confirm)', own: 'Your municipality’s coefficient',
      },
      inputs: [
        f('acquired', 'date', { label: 'Date acquired (previous taxable transfer)', default: PLUS_BASE.acquired, hint: 'For an inheritance, the death of the previous owner' }),
        f('transfer', 'date', { label: 'Date of this sale, gift or inheritance', default: PLUS_BASE.transfer }),
        amount('land', 'Cadastral value of the land (valor catastral del suelo)', 50000),
        f('reduction', 'number', { label: 'Municipal reduction of the land value', suffix: '%', default: 0, min: 0, max: 15, step: 0.1, hint: 'Up to 15% if your municipality applies one (art. 107.2)' }),
        f('coefSource', 'select', { label: 'Coefficient', default: 'max', options: opts([['max', 'Maximum for the years held, BOE table read on 19 December 2026'], ['own', 'My municipality’s coefficient']]), hint: 'The table in force from 1 December 2026 (RDL 29/2026, convalidated on 12 November 2026); your municipality’s ordinance may set lower coefficients: check it' }),
        f('coefficient', 'number', { label: 'Your municipality’s coefficient', default: 0.22, min: 0, max: 1, step: 0.01, ...when('coefSource', 'own') }),
        f('rate', 'number', { label: 'Municipal tax rate', suffix: '%', default: 30, min: 0, max: 30, step: 0.1, hint: 'Set by your municipality’s ordinance, at most 30% (art. 108): check the current value' }),
        f('bonus', 'number', { label: 'Municipal bonus (bonificación)', suffix: '%', default: 0, min: 0, max: 95, step: 1, advanced: true, hint: 'Up to 95% for transfers on death to descendants, spouses and ascendants (art. 108.4); conditions not read: check the ordinance' }),
        f('useReal', 'boolean', { label: 'Compare with the real gain', default: false }),
        amount('purchase', 'Purchase price', 200000, { ...when('useReal', 'true') }),
        amount('sale', 'Sale price or declared value', 220000, { ...when('useReal', 'true') }),
        f('landShare', 'number', { label: 'Land share of the cadastral value', suffix: '%', default: 40, min: 0, max: 100, step: 0.1, ...when('useReal', 'true'), hint: 'Land value divided by the total cadastral value; the method was not confirmed: check it' }),
        eur(),
      ],
      output: {
        headline: money('tax', 'Plusvalía municipal to pay'),
        stats: [
          int('years', 'Full years held'),
          int('months', 'Further full months'),
          { path: 'coefficient', format: 'num3', label: 'Coefficient used' },
          money('objective', 'Objective base'),
          money('real', 'Real gain on the land'),
          money('base', 'Taxable base used'),
          money('bonusAmount', 'Bonus'),
          term('method', 'Method'),
          term('source', 'Coefficient source'),
          term('status', 'Scope'),
        ],
      },
      answer: 'The plusvalía municipal is the cadastral value of the land at the transfer times a coefficient for the full years held, times your municipality’s rate. With the maximum coefficients displayed in BOE for transfers from 1 December 2026 and the maximum rate of 30%, land worth 50,000 held 10 full years gives 50,000 x 0.22 = 11,000 and a tax of 3,300; held 6 months, 0.17 x 6/12 = 0.085 and a tax of 1,275. If the real gain on the land is lower, it becomes the base: a 20,000 gain with a 40% land share gives 8,000 and a tax of 2,400.',
      method: [
        'Objective base = cadastral land value at the transfer, minus any municipal reduction of up to 15%, x the coefficient for the full years held; under one year the coefficient is prorated by full months (art. 107 TRLRHL, read in BOE on 19 December 2026).',
        'Maximum coefficients for transfers from 1 December 2026 (RDL 29/2026, art. 10), as displayed: 0.17 under 1 year, 0.16 for 1 and 2 years, 0.17 for 3 and 4, 0.19, 0.21, 0.23, 0.24, 0.25 for 5 to 9, 0.22 for 10, 0.18, 0.14, 0.12 for 11 to 13, 0.11 for 14 to 17, 0.13 for 18, 0.20 for 19 and 0.30 from 20 years. Your municipality may set lower ones.',
        'If the real gain is lower than the objective base, it is the base on the taxpayer’s request (art. 107.5). Tax = base x the municipal rate, at most 30% (art. 108), minus any bonus of up to 95% (art. 108.4).',
      ],
      limits: [
        'The maximum coefficients are those of RDL 29/2026, art. 10, for transfers from 1 December 2026, which the Diputación Permanente of Congress convalidated on 12 November 2026 (BOE of 13 November 2026); no table for 2027 had been published on 27 December 2026. Transfers before 1 December 2026 need the earlier table, which was not captured: use your own coefficient.',
        'Who pays, the filing deadlines, the no gain rule (art. 104.5), the conditions of the bonus and the details of the real gain method were not read: check your municipality’s ordinance. Retention for non resident sellers is not modelled.',
        'An estimate from the rule as read on 19 December 2026, not tax advice: your town hall (ayuntamiento) decides.',
      ],
      examples: [
        { id: 'ten', title: 'Land value 50,000, held 10 years, rate 30%', input: { ...PLUS_BASE } },
        { id: 'real', title: 'Real gain lower: bought 200,000, sold 220,000, land share 40%', input: { ...PLUS_BASE, useReal: true } },
        { id: 'heir', title: 'Inheritance by a child with a 95% bonus', input: { ...PLUS_BASE, bonus: 95 } },
      ],
      cta: 'move', cta2: 'areas', related: ['capital-gains-tax-calculator', 'stamp-duty-calculator', 'inheritance-share-calculator', 'deposit-return-deadline-calculator', 'late-payment-interest-calculator'],
    },
  ];
}

export const ART = {
  'capital-gains-tax-calculator': ['tax on the gain made when selling shares or a second home', 'a small house model, a share certificate, a rising arrow card and a stack of coins'],
  'car-tax-calculator': ['a yearly road tax for a car set by its emissions', 'a small car, a tax disc style round card, an exhaust cloud marked CO2 and a calendar page'],
  'maternity-leave-calculator': ['dates of maternity leave and the pay that comes with it', 'a calendar with marked weeks, a baby bottle, a small pay envelope and a soft toy'],
  'notice-period-calculator': ['the minimum notice before a job ends', 'an envelope with a letter, a desk calendar with circled weeks and an office badge'],
  'sick-pay-calculator': ['pay for working days missed through illness', 'a thermometer, a calendar with crossed days, a pay envelope and a cup of tea'],
  'etias-eta-checker': ['a digital permission to travel to the UK', 'a passport, a phone showing a confirmation tick, a boarding pass and a small suitcase'],
  'inheritance-share-calculator': ['an estate divided into fixed shares among family members', 'a round cake cut into quarters, a house key, a family photo frame and a notary stamp'],
  'bike-leasing-calculator': ['a company e-bike paid through the salary', 'an e-bike, a payslip sheet, a small padlock and a calendar page'],
  'plusvalia-municipal-calculator': ['a town tax on the rise in value of land when a home changes hands', 'a small Spanish style house, a land plot outline, a town hall building and a stack of coins'],
};
