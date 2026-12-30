// Family regeurope: tool definitions (owned by its builder).
//
// Regulated rules read on official pages on 19 December 2026: six German tax
// and social security rules (commuting allowance, company car benefit,
// parental benefit, statutory and survivor pensions, trade tax), EU rail
// delay compensation, rental deposit deadlines in France, Spain and England
// and Wales, the GOV.UK international driving permit table for UK licence
// holders and the GOV.UK rules for bringing a pet into Great Britain. Ids use
// the RE prefix. Every tool is riskClass 'regulated' and HOLD until a recorded
// domain review. A value the official page did not confirm on that date is a
// labelled reader input with its default visible, or left out and named in
// the limits. German wage tax is computed in one place only: the parental
// benefit calculator works out the Elterngeld-Netto from gross pay with the
// official 2026 wage tax plan (lohnsteuer2026.js), the plan § 2e BEEG takes
// for births in 2027 (read on 27 December 2026). No research figure is
// repeated here (this repository is public).

import { schemaField as f } from '../../core.js';
import { RE_MONEY_MAX } from './engines.js';
import { IDP_ROWS } from './idp-data.js';

// ---- Sources (official pages, read on 19 December 2026) ------------------------------------
const ESTG9 = { name: 'Gesetze im Internet: § 9 EStG, Werbungskosten (Absatz 1 Satz 3 Nummer 4, Entfernungspauschale), read on 19 December 2026', url: 'https://www.gesetze-im-internet.de/estg/__9.html' };
const ESTG9A = { name: 'Gesetze im Internet: § 9a EStG, Pauschbeträge für Werbungskosten (the employee lump sum, to check)', url: 'https://www.gesetze-im-internet.de/estg/__9a.html' };
const ESTG6 = { name: 'Gesetze im Internet: § 6 EStG, Bewertung (Absatz 1 Nummer 4 Satz 2, private use of a business car, Nummern 1 to 5), read on 19 December 2026', url: 'https://www.gesetze-im-internet.de/estg/__6.html' };
const ESTG8 = { name: 'Gesetze im Internet: § 8 EStG, Einnahmen (Absatz 2, company car of an employee and the commuting add-on, to check)', url: 'https://www.gesetze-im-internet.de/estg/__8.html' };
const BEEG2 = { name: 'Gesetze im Internet: § 2 BEEG, Höhe des Elterngeldes (Absätze 1, 2 and 4), read on 19 December 2026', url: 'https://www.gesetze-im-internet.de/beeg/__2.html' };
const BEEG1 = { name: 'Gesetze im Internet: § 1 BEEG, Berechtigte (Absatz 8, the income limit of 175,000 EUR, confirmed on 27 December 2026 in the BEEG text of the federal legal information portal)', url: 'https://www.gesetze-im-internet.de/beeg/__1.html' };
const BEEG_RIS = { name: 'Rechtsinformationen des Bundes, the federal legal information portal: BEEG as in force from 22 December 2025, §§ 1 (8), 2c, 2e, 2f and 4 to 4c, read on 27 December 2026', url: 'https://testphase.rechtsinformationen.bund.de/v1/legislation/eli/bund/bgbl-1/2006/s2748/2025-12-22/1/deu/2026-01-06/regelungstext-1.html' };
const BEEG2E = { name: 'Gesetze im Internet: § 2e BEEG, Abzüge für Steuern, and § 2f BEEG, Abzüge für Sozialabgaben, read on 27 December 2026', url: 'https://www.gesetze-im-internet.de/beeg/__2e.html' };
const PAP_2026 = { name: 'Federal Ministry of Finance (ITZBund): Programmablaufplan for the wage tax 2026, XML pseudocode of 23 October 2025, read on 27 December 2026', url: 'https://www.bmf-steuerrechner.de/jakarta.faces.resource/daten/xmls/Lohnsteuer2026.xml.xhtml' };
const BMG_ZB = { name: 'Federal Ministry of Health: average additional contribution of 2.9% for 2026 (Bundesanzeiger, BAnz AT 10.11.2025 B7) and for 2027 (press release of 30 October 2026), read on 27 December 2026', url: 'https://www.bundesgesundheitsministerium.de/presse/pressemitteilungen/zusatzbeitragssatz-gkv-2027-festgelegt' };
const FP_PLUS = { name: 'Familienportal of the federal family ministry: Wie viel Elterngeld kann ich bekommen? (ElterngeldPlus between 150 and 900 EUR, worked examples), read on 27 December 2026', url: 'https://familienportal.de/familienportal/familienleistungen/elterngeld/faq/wie-viel-elterngeld-kann-ich-bekommen--124616' };
const BMAS_MIDI = { name: 'Federal Ministry of Labour and Social Affairs: Midi-Jobs, the transition range from 603.01 to 2,000 EUR a month (page of 23 December 2026), read on 27 December 2026', url: 'https://www.bmas.de/DE/Soziales/Sozialversicherung/Geringfuegige-Beschaeftigung/midi-jobs.html' };
const DRV_FAQ = { name: 'Deutsche Rentenversicherung: FAQ Rentenanpassung 2026 (aktueller Rentenwert 42.52 EUR from 1 July 2026, 40.79 EUR before), read on 19 December 2026', url: 'https://www.deutsche-rentenversicherung.de/SharedDocs/FAQ/Gesetzesaenderungen/Rentenanpassung/FAQ-Rentenanpassung-2026/Rentenanpassung-2026.html' };
const SGB6_77 = { name: 'Gesetze im Internet: § 77 SGB VI, Zugangsfaktor (to check)', url: 'https://www.gesetze-im-internet.de/sgb_6/__77.html' };
const DRV_SURV = { name: 'Deutsche Rentenversicherung, press release of 13 July 2026: Hinzuverdienstgrenze bei Hinterbliebenenrenten (allowance from 1 July 2026 to 30 June 2027), read on 19 December 2026', url: 'https://www.deutsche-rentenversicherung.de/DRV/DE/Ueber-uns-und-Presse/Presse/Meldungen/2026/260713-hinzuverdienstgrenze-hinterbliebene' };
const SGB6_67 = { name: 'Gesetze im Internet: § 67 SGB VI, Rentenartfaktor (the survivor pension shares, to check)', url: 'https://www.gesetze-im-internet.de/sgb_6/__67.html' };
const BMAS_CALC = { name: 'Federal Ministry of Labour and Social Affairs: Informationen zur Rentenberechnung (0.3% less for each month before, 0.5% more for each month after the regular age), page of 24 March 2026, read on 27 December 2026', url: 'https://www.bmas.de/DE/Soziales/Rente-und-Altersvorsorge/Gesetzliche-Rentenversicherung/Rentenberechnung/rentenberechnung-art.html' };
const BMAS_AGES = { name: 'Federal Ministry of Labour and Social Affairs: Altersrenten, with its table of the retirement ages and reductions by year of birth from 1945 (regular age 65 to 67, early pension of the long-term insured from 63), read on 27 December 2026', url: 'https://www.bmas.de/DE/Soziales/Rente-und-Altersvorsorge/Leistungen-Gesetzliche-Rentenversicherung/Altersrenten/altersrenten.html' };
const BMG_KV = { name: 'Federal Ministry of Health: Beiträge (general rate 14.6% also on statutory pensions, half paid by the pensioner, ceiling 5,812.50 EUR a month in 2026), page of 3 September 2026, read on 27 December 2026', url: 'https://www.bundesgesundheitsministerium.de/beitraege' };
const BMG_PV = { name: 'Federal Ministry of Health: Finanzierung der sozialen Pflegeversicherung (3.6%, childless 4.2%, 0.25 points less for each child under 25 from the second to the fifth), page of 14 September 2026, read on 27 December 2026', url: 'https://www.bundesgesundheitsministerium.de/themen/pflege/online-ratgeber-pflege/die-pflegeversicherung/finanzierung' };
const SGB4_18B = { name: 'Gesetze im Internet: § 18b SGB IV, Höhe des zu berücksichtigenden Einkommens (Absatz 2, the last calendar year, and Absatz 5, the flat deductions of 40%, 27.5% and 39.8%), read on 27 December 2026', url: 'https://www.gesetze-im-internet.de/sgb_4/__18b.html' };
const BMAS_HB = { name: 'Federal Ministry of Labour and Social Affairs: Fragen und Antworten zur Hinterbliebenenrente (a flat deduction set by law for each kind of income, then the allowance, then 40% offset), read on 27 December 2026', url: 'https://www.bmas.de/DE/Soziales/Rente-und-Altersvorsorge/Gesetzliche-Rentenversicherung/Fragen-und-Antworten-Hinterbliebenenrente/faq-hinterbliebenenrente.html' };
const BMAS_PVR = { name: 'Federal Ministry of Labour and Social Affairs, Rentenlexikon: Pflegeversicherung der Rentner (pensioners pay the care contributions alone, on the gross pension), read on 27 December 2026', url: 'https://www.bmas.de/DE/Soziales/Rente-und-Altersvorsorge/Rentenlexikon/Functions/glossar.html?cms_lv2=e176e71d-aa45-43ae-8761-f8f13e2a0c42' };
const GEWSTG11 = { name: 'Gesetze im Internet: § 11 GewStG, Steuermesszahl und Steuermessbetrag, read on 19 December 2026', url: 'https://www.gesetze-im-internet.de/gewstg/__11.html' };
const ESTG35 = { name: 'Gesetze im Internet: § 35 EStG, Steuerermäßigung bei Einkünften aus Gewerbebetrieb, read on 19 December 2026', url: 'https://www.gesetze-im-internet.de/estg/__35.html' };
const GEWSTG16 = { name: 'Gesetze im Internet: § 16 GewStG, Hebesatz (set by each municipality, to check)', url: 'https://www.gesetze-im-internet.de/gewstg/__16.html' };
const YE_RAIL = { name: 'European Commission, Your Europe: Rail passenger rights (compensation, refunds, complaints; last checked 15 September 2026), read on 19 December 2026', url: 'https://europa.eu/youreurope/citizens/travel/passenger-rights/rail/index_en.htm' };
const EURLEX_782 = { name: 'EUR-Lex: Regulation (EU) 2021/782 on rail passengers’ rights and obligations (Articles 2, 18 and 19), read on 20 December 2026; Article 19(10) and recital 37 read again on 27 December 2026', url: 'https://eur-lex.europa.eu/eli/reg/2021/782/oj/eng' };
const SP_DEPOT = { name: 'Service-Public.fr: Restitution du dépôt de garantie (vérifié le 9 juin 2026), read on 19 December 2026', url: 'https://www.service-public.fr/particuliers/vosdroits/F31269' };
const BOE_LAU = { name: 'BOE: Ley 29/1994 de Arrendamientos Urbanos, artículo 36 (fianza), consolidated text, read on 19 December 2026 and again on 20 December 2026', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-1994-26003' };
const GOVUK_DEPOSIT = { name: 'GOV.UK: Tenancy deposit protection (England and Wales), read on 19 December 2026. Contains public sector information licensed under the Open Government Licence v3.0', url: 'https://www.gov.uk/tenancy-deposit-protection' };
const GOVUK_IDP = { name: 'GOV.UK: Driving abroad, check if you need an international driving permit (page updated 29 January 2025), read on 19 December 2026. Contains public sector information licensed under the Open Government Licence v3.0', url: 'https://www.gov.uk/driving-abroad/international-driving-permit' };
const FCDO_NIGERIA = { name: 'GOV.UK (FCDO): Nigeria travel advice, Safety and security, driving (updated 17 December 2026), read on 28 December 2026. Contains public sector information licensed under the Open Government Licence v3.0', url: 'https://www.gov.uk/foreign-travel-advice/nigeria/safety-and-security' };
const GOVUK_GETIDP = { name: 'GOV.UK: Driving abroad, get an international driving permit (cost, who can apply, validity), read on 19 December 2026. Open Government Licence v3.0', url: 'https://www.gov.uk/driving-abroad/get-an-idp' };
const GOVUK_PET = { name: 'GOV.UK: Bringing your pet dog, cat or ferret to Great Britain (updated 24 October 2024), read on 19 December 2026. Contains public sector information licensed under the Open Government Licence v3.0', url: 'https://www.gov.uk/bring-pet-to-great-britain' };

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const when = (field, ...values) => ({ showWhen: { field, in: values } });
const BASE = {
  status: 'HOLD', researchDecision: 'DOMAIN_REVIEW_2026_12_19_PACKS', riskClass: 'regulated', batch: 21,
  engineId: 'EVERYDAY', sourceIds: [],
};
const DE_MONEY = { ...BASE, simulation: true, productCurrency: 'EUR' };
const money = (path, label) => ({ path, format: 'money', label });
const term = (path, label) => ({ path, format: 'term', label });
const pct = (path, label) => ({ path, format: 'pct', label });
const amount = (name, label, def, o = {}) => f(name, 'number', { label, default: def, min: 0, max: RE_MONEY_MAX, ...o });
const DE_NOTICE = 'An estimate from the rule as read on 19 December 2026, not tax, legal or benefits advice: your tax office, pension insurer or benefits office decides.';

const COMMUTER_BASE = { distanceKm: 20, days: 220, mode: 'car', lumpSum: 1230, otherCosts: 0 };
const CAR_BASE = { listPrice: 40000, drive: 'combustion', provided: '2026-03-01', co2: 0, rangeKm: 0, emog: false, commuteKm: 0, commuteRatePct: 0.03 };
const PENSION_BASE = { points: 45, period: 'from2026', timing: 'regular', months: 0, earlyPct: 0.3, latePct: 0.5 };
const SURVIVOR_BASE = { basis: 'points', points: 45, pension: 1913.4, sharePct: 55, income: 2000, children: 0 };
const TRADE_BASE = { profit: 60000, form: 'natural', hebesatz: 400 };
const TRAIN_BASE = { price: 80, delay: 75, cause: 'operator', informed: false, refund: false };
const DEPOSIT_BASE = { country: 'fr', furnished: 'empty', keys: '2027-01-15', match: true, rent: 800, due: 800, paid: '', address: true, agreed: '2027-05-03' };
const IDP_BASE = { country: 'france', licence: 'gbni', stay: 14, hire: false };
const PET_BASE = { species: 'dog', from: 'eu', pets: 1, show: false, chip: '2027-03-01', vacc: '2027-03-01', blood: '2027-04-01', arrival: '2027-03-23', arrivalTime: '12:00', tapeworm: '2027-03-21T12:00' };

export function TOOLS(currency) {
  const eur = () => ({ ...currency(), default: 'EUR' });
  return [
    // ---- 1. Germany: commuting allowance -----------------------------------------------------
    {
      ...DE_MONEY, id: 'RE001', category: 'work', family: 'germany-tax', slug: 'commuter-allowance-calculator', fn: 'reCommuterAllowance',
      sources: [ESTG9, ESTG9A],
      name: 'Commuter Allowance Calculator (Germany, Pendlerpauschale)', line: 'The German distance allowance for trips to work, tax year 2026',
      title: 'Commuter Allowance Calculator Germany: Pendlerpauschale | LIVDAR',
      description: 'Work out the German commuting allowance (Entfernungspauschale): 0.38 EUR per full km and working day, the 4,500 EUR cap and the employee lump sum.',
      h1: 'Commuter allowance calculator for Germany (Pendlerpauschale)',
      intro: 'Enter the one way distance to your first place of work, the days you worked there and how you travel. Rule of § 9 EStG as read on 19 December 2026; amounts in euros.',
      terms: {
        car: 'Own or provided car: no 4,500 EUR cap', capped: 'Capped at 4,500 EUR a year', belowCap: 'Below the 4,500 EUR cap',
        flight: 'Flights are not covered', shuttle: 'Tax free employer shuttle: not covered',
      },
      inputs: [
        f('distanceKm', 'number', { label: 'One way distance home to work', suffix: 'km', default: 20, min: 0, max: 1000, step: 0.1, hint: 'The shortest road connection; only full kilometres count' }),
        f('days', 'integer', { label: 'Days worked at the first place of work', default: 220, min: 0, max: 366, hint: 'Home office days do not count' }),
        f('mode', 'select', { label: 'How you travel', default: 'car', options: opts([['car', 'Own or provided car'], ['other', 'Public transport, bike, on foot or a shared car'], ['flight', 'Flight'], ['shuttle', 'Tax free shuttle from the employer']]) }),
        amount('lumpSum', 'Employee lump sum for work expenses (Arbeitnehmer-Pauschbetrag)', 1230, { max: 100000, hint: 'Opens at 1,230 EUR (§ 9a EStG), not confirmed on 19 December 2026: check the current value' }),
        amount('otherCosts', 'Other work expenses a year', 0, { advanced: true }),
        eur(),
      ],
      output: {
        headline: money('allowance', 'Commuting allowance for the year'),
        stats: [
          { path: 'fullKm', format: 'int', label: 'Full kilometres counted' },
          { path: 'days', format: 'int', label: 'Working days counted' },
          { path: 'rate', format: 'money', label: 'Rate per km and day' },
          money('uncapped', 'Before any cap'),
          term('rule', 'Cap'),
          money('aboveLumpSum', 'Work expenses above the employee lump sum'),
        ],
      },
      answer: 'The German distance allowance (Entfernungspauschale) is 0.38 EUR for each full kilometre of the one way distance between home and the first place of work, for each day you work there. 20 km on 220 days gives 20 x 220 x 0.38 = 1,672 EUR a year. Only full kilometres count (10.9 km counts as 10), and the allowance is capped at 4,500 EUR a year unless you drive your own or a provided car: 60 km by train on 220 days gives 4,500 EUR, not 5,016.',
      method: [
        'Allowance = full km of the one way distance x working days at the first place of work x 0.38 EUR (§ 9 (1) Satz 3 Nr. 4 EStG, current text read on 19 December 2026, which shows 0.38 EUR from the first kilometre).',
        'At most 4,500 EUR a calendar year, except with your own or a provided car. Flights and tax free employer shuttles (§ 3 Nr. 32 EStG) are not covered. The distance is the shortest road connection, or a longer one that is obviously more convenient and regularly used.',
        'The allowance counts with your other work expenses; only the part above the employee lump sum lowers taxable income. The lump sum is your input.',
      ],
      limits: [
        'Tax year 2026 with the current text of § 9 EStG. Earlier years used 0.30 EUR for the first 20 km, which was not read again and is not computed. The employee lump sum and the right to deduct higher public transport costs (§ 9 (2) EStG) were not confirmed: check them.',
        'The allowance is a deduction, not a refund: the tax saved depends on your income tax, which the tool does not compute. Home office days, family homes in two places and disabled persons’ rules are out of scope.',
        DE_NOTICE,
      ],
      examples: [
        { id: 'car', title: '20 km by car on 220 days', input: { ...COMMUTER_BASE } },
        { id: 'train', title: '60 km by train on 220 days (cap)', input: { ...COMMUTER_BASE, distanceKm: 60, mode: 'other' } },
        { id: 'partial', title: '10.9 km on 220 days (full km only)', input: { ...COMMUTER_BASE, distanceKm: 10.9 } },
      ],
      cta: 'work', cta2: 'move', related: ['company-car-tax-calculator', 'trade-tax-calculator', 'commute-time-value-calculator', 'car-cost-per-km-calculator'],
    },
    // ---- 2. Germany: company car benefit ---------------------------------------------------------
    {
      ...DE_MONEY, id: 'RE002', category: 'work', family: 'germany-tax', slug: 'company-car-tax-calculator', fn: 'reCompanyCar',
      sources: [ESTG6, ESTG8],
      name: 'Company Car Tax Calculator (Germany, 1% rule)', line: 'The monthly taxable benefit of a company car, electric and hybrid included',
      title: 'Company Car Tax Calculator Germany: 1% Rule, EV, Hybrid | LIVDAR',
      description: 'Work out the monthly taxable benefit of a company car in Germany: the 1% rule, a quarter for electric cars, half for plug-in hybrids and the commuting add-on.',
      h1: 'Company car tax calculator for Germany (1% rule)',
      intro: 'Enter the gross list price at first registration, the drive and the date the car was acquired or first provided. The tool shows the taxable benefit, not the tax: amounts in euros, rule of § 6 EStG read on 19 December 2026.',
      terms: {
        full: 'Full list price (1% rule)', nr1: 'Acquired before 2019: full list price shown (the battery deduction of Nr. 1 is not modelled)',
        after2030: 'Acquired after 2030: no reduced base in the current text', nr3: 'Electric, list price up to 100,000 EUR: one quarter (Nr. 3)',
        nr2: 'Acquired 2019 to 2021, meets the Elektromobilitätsgesetz: half (Nr. 2)', nr2No: 'Acquired 2019 to 2021, criteria not met: full list price',
        nr4: 'Acquired 2022 to 2024, up to 50 g CO2/km or 60 km electric range: half (Nr. 4)', nr4No: 'Acquired 2022 to 2024, criteria not met: full list price',
        nr5: 'Acquired 2025 to 2030, up to 50 g CO2/km or 80 km electric range: half (Nr. 5)', nr5No: 'Acquired 2025 to 2030, criteria not met: full list price',
      },
      inputs: [
        amount('listPrice', 'Gross list price at first registration, with options and VAT', 40000, { min: 1000, max: 10000000 }),
        f('drive', 'select', { label: 'Drive', default: 'combustion', options: opts([['combustion', 'Petrol, diesel or other combustion engine'], ['ev', 'Electric, zero CO2 per km'], ['phev', 'Plug-in hybrid (externally chargeable)']]) }),
        f('provided', 'date', { label: 'Date acquired or first provided', default: CAR_BASE.provided, hint: 'The date decides the reduced base, not the registration year' }),
        f('co2', 'number', { label: 'CO2 emissions', suffix: 'g/km', default: 0, min: 0, max: 500, ...when('drive', 'phev') }),
        f('rangeKm', 'number', { label: 'Electric range', suffix: 'km', default: 0, min: 0, max: 2000, ...when('drive', 'phev') }),
        f('emog', 'boolean', { label: 'Acquired 2019 to 2021: meets the Elektromobilitätsgesetz criteria', default: false, ...when('drive', 'phev'), hint: 'Check the registration documents; the criteria were not read again' }),
        f('commuteKm', 'integer', { label: 'One way distance to the first place of work', suffix: 'km', default: 0, min: 0, max: 1000 }),
        f('commuteRatePct', 'number', { label: 'Commuting add-on per km a month', suffix: '% of the list price', default: 0.03, min: 0, max: 1, step: 0.001, advanced: true, hint: 'Opens at 0.03% (§ 8 (2) EStG), not confirmed on 19 December 2026: check the current value' }),
        eur(),
      ],
      output: {
        headline: money('monthly', 'Taxable benefit a month'),
        stats: [
          money('base', 'Private use (1% of the base)'),
          money('commute', 'Commuting add-on'),
          money('yearly', 'Taxable benefit a year'),
          pct('sharePct', 'Share of the list price used'),
          term('rule', 'Rule applied'),
          money('saving', 'Lower than the full 1% rule by, a month'),
        ],
      },
      answer: 'A company car you may also use privately adds 1% of its gross list price at first registration to your taxable pay every month: 400 EUR for a 40,000 EUR petrol car. Electric cars acquired from 2019 to 2030 with a list price up to 100,000 EUR count a quarter (150 EUR for 60,000), and plug-in hybrids acquired from 2025 count half with up to 50 g CO2/km or 80 km of electric range (250 EUR for 50,000). The commuting add-on, 0.03% of the list price per km a month by default, makes 640 EUR for 20 km on 40,000.',
      method: [
        'Private use a month = 1% of the domestic gross list price at first registration, options and VAT included (§ 6 (1) Nr. 4 Satz 2 EStG, read on 19 December 2026).',
        'Reduced base by the date acquired or first provided: electric cars 2019 to 2030 with zero CO2 and a list price up to 100,000 EUR, one quarter (Nr. 3); otherwise half for 2019 to 2021 cars meeting the Elektromobilitätsgesetz (Nr. 2), 2022 to 2024 cars with up to 50 g CO2/km or 60 km range (Nr. 4) and 2025 to 2030 cars with up to 50 g or 80 km (Nr. 5).',
        'Commuting add-on = list price used x the rate you enter x km of one way distance, each month (§ 8 (2) EStG, not read on 19 December 2026; it is applied to the same reduced base).',
      ],
      limits: [
        'The benefit only: wage tax and social contributions on it depend on your income tax, which the tool does not compute. The logbook method, the per trip alternative for few office days, employee co-payments and rounding the list price down to full 100 EUR are not modelled.',
        'The commuting add-on rate and the Elektromobilitätsgesetz criteria were not confirmed on 19 December 2026: check them. Cars acquired before 2019 show the full base; their battery deduction is out of scope.',
        DE_NOTICE,
      ],
      examples: [
        { id: 'petrol', title: 'Petrol car, list price 40,000', input: { ...CAR_BASE } },
        { id: 'ev', title: 'Electric car, 60,000, provided in 2026', input: { ...CAR_BASE, listPrice: 60000, drive: 'ev' } },
        { id: 'phev', title: 'Plug-in hybrid, 50,000, 85 km range', input: { ...CAR_BASE, listPrice: 50000, drive: 'phev', co2: 30, rangeKm: 85 } },
      ],
      cta: 'work', cta2: 'move', related: ['commuter-allowance-calculator', 'ev-vs-petrol-cost-calculator', 'car-lease-calculator', 'car-cost-per-km-calculator'],
    },
    // ---- 3. Germany: parental benefit ---------------------------------------------------------------
    {
      ...DE_MONEY, id: 'RE003', category: 'finance', family: 'germany-benefits', slug: 'parental-benefit-calculator', fn: 'reParentalBenefit',
      sourceIds: ['beegElterngeld', 'bmfPap2026', 'bmgZusatzbeitrag', 'bmasUebergangsbereich', 'familienportalElterngeld'],
      sources: [BEEG2, BEEG1, BEEG_RIS, BEEG2E, PAP_2026, BMG_ZB, FP_PLUS, BMAS_MIDI],
      name: 'Parental Benefit Calculator (Germany, Elterngeld)', line: 'Basiselterngeld a month from your Elterngeld-Netto',
      title: 'Parental Benefit Calculator Germany: Basiselterngeld | LIVDAR',
      description: 'Estimate German Basiselterngeld from your Elterngeld-Netto: 67% as a base, up to 100% for low incomes, 65% above 1,200 EUR, at least 300 and at most 1,800 EUR.',
      h1: 'Parental benefit calculator for Germany (Elterngeld)',
      intro: 'Enter your average monthly Elterngeld-Netto before the birth, the figure the parental benefit office works from, or your gross pay to work it out. Rule of § 2 BEEG as read on 19 December 2026; amounts in euros.',
      terms: {
        none: 'Between the 300 EUR minimum and the 1,800 EUR maximum', max: 'Capped at 1,800 EUR a month', min: 'Raised to the 300 EUR minimum',
        ok: 'Fits the month rules', tooFew: 'Each parent who claims needs at least 2 months',
        ownCap: 'Over 12 months for one parent (14 for a single parent), 2 ElterngeldPlus months counting as 1',
        jointCap: 'Over 14 months for both parents together, 2 ElterngeldPlus months counting as 1',
        gross: 'Average monthly gross pay', lump: 'A twelfth of the 1,230 EUR employee lump sum',
        incomeTax: 'Wage tax (2026 wage tax plan)', soli: 'Solidarity surcharge', churchTax: 'Church tax at 8%',
        social: 'Social flat rates (9%, 10% and 2% where insured)', netto: 'Elterngeld-Netto',
      },
      inputs: [
        f('mode', 'select', { label: 'Start from', default: 'netto', options: opts([['netto', 'My Elterngeld-Netto'], ['gross', 'My gross pay (births in 2027)']]) }),
        amount('netto', 'Average monthly Elterngeld-Netto before the birth', 2000, { max: 100000, ...when('mode', 'netto'), hint: 'Not your payslip net: gross employment income minus flat tax and social contribution deductions' }),
        amount('gross', 'Average monthly gross pay in the 12 months before the birth', 3000, { min: 2000.01, max: 1000000, ...when('mode', 'gross'), hint: 'Regular pay only: one-off payments such as a Christmas bonus do not count (§ 2c BEEG). Over 2,000 EUR only, as minijobs and the transition range up to 2,000 EUR have another base for the social deductions (§ 2f (2) BEEG)' }),
        f('taxClass', 'select', { label: 'Tax class (Steuerklasse)', default: 'I', options: opts([['I', 'I'], ['II', 'II'], ['III', 'III'], ['IV', 'IV'], ['V', 'V']]), ...when('mode', 'gross'), hint: 'Class VI is not used: the class of your main job counts, or IV if VI is your only class (§ 2e (3) BEEG)' }),
        f('factor', 'number', { label: 'Factor with tax class IV', default: 1, min: 0.001, max: 1, step: 0.001, advanced: true, showWhen: [{ field: 'mode', in: ['gross'] }, { field: 'taxClass', in: ['IV'] }], hint: '1 means no factor (§ 39f EStG)' }),
        f('kids', 'number', { label: 'Child allowances on your tax card (Kinderfreibeträge)', default: 0, min: 0, max: 20, step: 0.5, advanced: true, showWhen: [{ field: 'mode', in: ['gross'] }, { field: 'taxClass', in: ['I', 'II', 'III', 'IV'] }], hint: 'They lower only the solidarity surcharge and the church tax (§ 2e (4) and (5) BEEG)' }),
        f('church', 'select', { label: 'Church tax', default: 'no', options: opts([['no', 'Not liable'], ['yes', 'Liable, counted at 8%']]), ...when('mode', 'gross') }),
        f('health', 'select', { label: 'Health insurance before the birth', default: 'compulsory', options: opts([['compulsory', 'Statutory, compulsory member'], ['voluntary', 'Statutory, voluntary member'], ['private', 'Private']]), ...when('mode', 'gross') }),
        f('pension', 'select', { label: 'Compulsory pension insurance', default: 'yes', options: opts([['yes', 'Yes, or a professional pension scheme'], ['no', 'No, for example a civil servant']]), ...when('mode', 'gross') }),
        f('work', 'select', { label: 'Compulsory unemployment insurance', default: 'yes', options: opts([['yes', 'Yes'], ['no', 'No']]), ...when('mode', 'gross') }),
        f('kvz', 'number', { label: 'Additional contribution of your health insurer', suffix: '%', default: 2.9, min: 0, max: 10, step: 0.01, advanced: true, showWhen: [{ field: 'mode', in: ['gross'] }, { field: 'health', in: ['compulsory', 'voluntary'] }], hint: 'Used in the tax step only; 2.9% is the average for 2026 and 2027 set by the Federal Ministry of Health' }),
        f('steps', 'select', { label: 'Percentage steps counted per', default: 'full', advanced: true, options: opts([['full', 'Each full 2 EUR'], ['started', 'Each started 2 EUR']]), hint: '§ 2 (2) BEEG: 0.1 point for each 2 EUR; how a rest below 2 EUR counts was not confirmed' }),
        f('single', 'select', { label: 'Parents', default: 'couple', advanced: true, options: opts([['couple', 'Two parents'], ['single', 'Single parent (§ 4c BEEG)']]) }),
        f('basisMonths', 'integer', { label: 'Your months of Basiselterngeld', default: 12, min: 0, max: 14, advanced: true }),
        f('plusMonths', 'integer', { label: 'Your months of ElterngeldPlus', default: 0, min: 0, max: 28, advanced: true }),
        f('otherBasis', 'integer', { label: 'Other parent: months of Basiselterngeld', default: 2, min: 0, max: 12, advanced: true, ...when('single', 'couple') }),
        f('otherPlus', 'integer', { label: 'Other parent: months of ElterngeldPlus', default: 0, min: 0, max: 24, advanced: true, ...when('single', 'couple') }),
        f('bonus', 'select', { label: 'Partnership bonus months for each parent', default: '0', advanced: true, options: opts([['0', 'None'], ['2', '2 months'], ['3', '3 months'], ['4', '4 months']]), hint: 'Both parents work 24 to 32 hours a week in the same months (§ 4b BEEG), a single parent alone (§ 4c (2))' }),
        eur(),
      ],
      output: {
        headline: money('monthly', 'Basiselterngeld a month'),
        stats: [
          pct('pct', 'Replacement rate'),
          money('raw', 'Rate x Elterngeld-Netto, before the limits'),
          term('limit', 'Limits'),
          money('gap', 'Less than your Elterngeld-Netto by'),
          money('twelve', 'For 12 months of Basiselterngeld'),
          money('derivedNetto', 'Elterngeld-Netto worked out from your gross pay'),
          money('plus', 'ElterngeldPlus a month, for twice as many months'),
          { path: 'planMonths', format: 'int', label: 'Your months with Elterngeld in the plan' },
          money('planTotal', 'Your Elterngeld in the plan, bonus months not included'),
          term('plan', 'Month plan'),
        ],
        table: { path: 'breakdown', hideEmpty: true, label: 'From gross pay to Elterngeld-Netto', columns: [{ path: 'item', label: 'Step', format: 'term' }, { path: 'amount', label: 'EUR a month', format: 'money' }] },
      },
      answer: 'Basiselterngeld replaces 67% of the parent’s average monthly Elterngeld-Netto before the birth, with at least 300 EUR and at most 1,800 EUR a month. Below 1,000 EUR the rate rises by 0.1 point for each 2 EUR, up to 100%; above 1,200 EUR it falls by 0.1 point for each 2 EUR, down to 65%. 2,000 EUR gives 65%, so 1,300 EUR; 1,220 EUR gives 66%, so 805.20 EUR; 800 EUR gives 77%, so 616 EUR. ElterngeldPlus is half of it for twice as many months: 650 EUR from 2,000 EUR.',
      method: [
        'Basiselterngeld = rate x Elterngeld-Netto, at least 300 and at most 1,800 EUR a month. The rate is 67%; below 1,000 EUR it rises by 0.1 point for each 2 EUR below, up to 100%, and above 1,200 EUR it falls by 0.1 point for each 2 EUR above, down to 65% (§ 2 BEEG, read on 19 December 2026).',
        'From gross pay, for births in 2027 (§§ 2c, 2e and 2f BEEG, read on 27 December 2026): average monthly gross pay, minus 102.50 EUR (a twelfth of the 1,230 EUR employee lump sum), minus the wage tax, solidarity surcharge and church tax at 8% of the official 2026 wage tax plan of the Federal Ministry of Finance, the plan in force on 1 January of the year before the birth, minus 9% for health and care, 10% for pension and 2% for unemployment insurance of the gross pay, each only if you were compulsorily insured.',
        'The tax step uses your tax class, factor, child allowances and church tax, and the plan’s Vorsorgepauschale with its pension part (if compulsorily insured, a professional scheme included), its statutory health, care and unemployment parts, but no private insurance part, no care surcharge for the childless, no child reductions and no Saxony rate (§ 2e (2) BEEG). Each tax is cut to whole cents, the flat rates rounded to the cent.',
        'ElterngeldPlus = half the Basiselterngeld without income after the birth, at least 150 EUR (§ 4a BEEG). The plan: together 12 months of Basiselterngeld plus 2 partner months, 2 ElterngeldPlus months for each Basiselterngeld month, at most 12 for one parent (14 for a single parent), at least 2 months for each parent who claims, and 2 to 4 partnership bonus months for each parent on top (§§ 4, 4b and 4c BEEG).',
      ],
      limits: [
        'Not modelled: income while receiving the benefit (the partner months need a lower income, the bonus months 24 to 32 hours a week), when the months fall (Basiselterngeld up to the 14th month of life, ElterngeldPlus up to the 32nd, both parents on Basiselterngeld at once in 1 of the first 12 months only), the sibling bonus, the multiple birth supplement, premature births, maternity benefit months that count as Basiselterngeld, self-employed profits, minijobs and the transition range, and births before 2027 from gross pay.',
        'No entitlement if the taxable income of the last assessed year before the birth was over 175,000 EUR, for two parents their sum (§ 1 (8) BEEG, read on 27 December 2026). Check your case with the official Elterngeldrechner of the federal family ministry.',
        DE_NOTICE,
      ],
      examples: [
        { id: 'base', title: 'Elterngeld-Netto of 2,000 EUR', input: { netto: 2000, steps: 'full' } },
        { id: 'low', title: '800 EUR: the rate rises to 77%', input: { netto: 800, steps: 'full' } },
        { id: 'cap', title: '3,000 EUR: capped at 1,800', input: { netto: 3000, steps: 'full' } },
      ],
      cta: 'work', cta2: 'move', related: ['survivor-pension-calculator', 'statutory-pension-calculator', 'part-time-salary-calculator'],
    },
    // ---- 4. Germany: statutory old age pension ----------------------------------------------------------
    {
      ...DE_MONEY, id: 'RE004', category: 'finance', family: 'germany-benefits', slug: 'statutory-pension-calculator', fn: 'reStatutoryPension',
      sourceIds: ['drvRegelaltersgrenze', 'bmasRentenberechnung', 'bmgBeitraege', 'bmgPflegeFinanzierung', 'bmgZusatzbeitrag'],
      sources: [DRV_FAQ, SGB6_77, BMAS_CALC, BMAS_AGES, BMG_KV, BMG_PV, BMAS_PVR, BMG_ZB],
      name: 'Statutory Pension Calculator (Germany, Altersrente)', line: 'Gross monthly pension from your earnings points',
      title: 'Statutory Pension Calculator Germany: Rente from Points | LIVDAR',
      description: 'Estimate your German statutory old age pension: earnings points from your Renteninformation times the current pension value of 42.52 EUR from 1 July 2026.',
      h1: 'Statutory pension calculator for Germany (Altersrente)',
      intro: 'Enter the earnings points (Entgeltpunkte) on your Renteninformation or Rentenauskunft and when the pension starts, or your date of birth to find the regular age. Values of the Deutsche Rentenversicherung read on 19 December 2026; amounts in euros.',
      terms: {
        from2026: '42.52 EUR (from 1 July 2026)', to2026: '40.79 EUR (until 30 June 2026)',
        regular: 'At the regular age', early: 'Before the regular age: reduced', late: 'After the regular age: increased',
        beforeEarliest: 'Before 63: too early for the old age pension of the long-term insured; other pensions have their own ages',
        earlyOk: 'From 63 needs 35 insured years (long-term insured), with the reduction',
        regularOrLate: 'At or after the regular age: no reduction',
      },
      inputs: [
        f('points', 'number', { label: 'Earnings points (Entgeltpunkte)', default: 45, min: 0, max: 200, step: 0.0001, hint: 'From your Renteninformation; one year at the average salary gives about 1 point' }),
        f('period', 'select', { label: 'Current pension value (aktueller Rentenwert)', default: 'from2026', options: opts([['from2026', '42.52 EUR, from 1 July 2026'], ['to2026', '40.79 EUR, until 30 June 2026']]) }),
        f('ageFrom', 'select', { label: 'Start of the pension', default: 'manual', options: opts([['manual', 'I enter early, regular or late'], ['birth', 'From my date of birth and start month']]) }),
        f('birth', 'date', { label: 'Date of birth', default: '1964-07-15', ...when('ageFrom', 'birth'), hint: 'Born from 1930 to 2010' }),
        f('start', 'date', { label: 'Pension starts in the month of', default: '2031-08-01', ...when('ageFrom', 'birth'), hint: 'A pension is paid from the first day of a month' }),
        f('timing', 'select', { label: 'Pension starts', default: 'regular', options: opts([['regular', 'At the regular age'], ['early', 'Early'], ['late', 'Later than the regular age']]), ...when('ageFrom', 'manual') }),
        f('months', 'integer', { label: 'Months early or late', default: 0, min: 0, max: 120, showWhen: [{ field: 'ageFrom', in: ['manual'] }, { field: 'timing', in: ['early', 'late'] }] }),
        f('earlyPct', 'number', { label: 'Reduction per month early', suffix: '%', default: 0.3, min: 0, max: 2, step: 0.01, showWhen: [{ field: 'ageFrom', in: ['manual'] }, { field: 'timing', in: ['early'] }], hint: '0.3% in § 77 SGB VI, as the Federal Ministry of Labour and Social Affairs states it (read on 27 December 2026)' }),
        f('latePct', 'number', { label: 'Increase per month late', suffix: '%', default: 0.5, min: 0, max: 2, step: 0.01, showWhen: [{ field: 'ageFrom', in: ['manual'] }, { field: 'timing', in: ['late'] }], hint: '0.5% in § 77 SGB VI, as the Federal Ministry of Labour and Social Affairs states it (read on 27 December 2026)' }),
        f('health', 'select', { label: 'Health insurance as a pensioner', default: 'kvdr', advanced: true, options: opts([['kvdr', 'Statutory, compulsorily insured (KVdR)'], ['other', 'Voluntary or private']]), hint: 'With KVdR the contributions are taken from the pension; otherwise you pay them yourself (not modelled)' }),
        f('kvz', 'number', { label: 'Additional contribution of your health insurer', suffix: '%', default: 2.9, min: 0, max: 10, step: 0.01, advanced: true, ...when('health', 'kvdr'), hint: 'You pay half of it; 2.9% is the average for 2026 and 2027 set by the Federal Ministry of Health' }),
        f('care', 'select', { label: 'Care insurance', default: 'parent', advanced: true, options: opts([['parent', 'With a child, or born before 1940: 3.6%'], ['childless', 'Childless, 23 or older, born from 1940: 4.2%']]), ...when('health', 'kvdr') }),
        f('under25', 'integer', { label: 'Children under 25, counted from the second child', default: 0, min: 0, max: 4, advanced: true, showWhen: [{ field: 'health', in: ['kvdr'] }, { field: 'care', in: ['parent'] }], hint: '0.25 points less for each, from the second to the fifth child' }),
        eur(),
      ],
      output: {
        headline: money('monthly', 'Gross pension a month'),
        stats: [
          money('yearly', 'Gross pension a year'),
          money('value', 'Value of one earnings point a month'),
          { path: 'factor', format: 'num3', label: 'Access factor (Zugangsfaktor)' },
          { path: 'personal', format: 'num3', label: 'Personal earnings points' },
          money('change', 'Change against a start at the regular age'),
          pct('raisePct', 'Pension adjustment of 1 July 2026'),
          { path: 'regularFrom', format: 'isoDate', label: 'Regular pension from' },
          { path: 'regularAge', format: 'ymd', label: 'Regular age (Regelaltersgrenze)' },
          term('startTiming', 'Your start'),
          { path: 'startMonths', format: 'months', label: 'Months before or after the regular start' },
          { path: 'earliestFrom', format: 'isoDate', label: 'Earliest old age pension at 63 (35 insured years)' },
          term('startCheck', 'Start check'),
          money('net', 'Net pension after health and care insurance, before income tax'),
          money('healthContrib', 'Health insurance taken from the pension'),
          pct('kvShare', 'Health rate you pay'),
          money('careContrib', 'Care insurance taken from the pension'),
          pct('careRate', 'Care rate you pay'),
        ],
      },
      answer: 'The gross monthly old age pension is your earnings points (Entgeltpunkte, shown on your Renteninformation) times the current pension value (aktueller Rentenwert): 42.52 EUR from 1 July 2026, 40.79 EUR before. 45 points give 45 x 42.52 = 1,913.40 EUR a month and 30 points 1,275.60 EUR. Starting early or late changes the points by an access factor you can enter: 24 months early at 0.3% a month gives 0.928, so 1,775.64 EUR. A compulsorily insured pensioner then pays 8.75% for health (with the average additional contribution) and 3.6% for care insurance at the 2026 rates: 1,913.40 EUR leaves 1,677.10 EUR before income tax.',
      method: [
        'Gross pension a month = earnings points x access factor x current pension value (Deutsche Rentenversicherung, FAQ Rentenanpassung 2026, read on 19 December 2026).',
        'Current pension value: 40.79 EUR until 30 June 2026 and 42.52 EUR from 1 July 2026, a rise of 4.24% (a 1,000 EUR pension became 1,042.40 EUR). The same value applies in the east and the west.',
        'Access factor = 1, minus 0.3% for each month before the regular age, or plus 0.5% for each month after it (§ 77 SGB VI as the Federal Ministry of Labour and Social Affairs states it, read on 27 December 2026); you can change both when you enter the months yourself. From a date of birth the regular age is 65 for births up to 1946, 1 month more for each year from 1947 to 1958, 2 months more for each year from 1959 to 1963 and 67 from 1964 (§ 235 SGB VI); the pension starts on the first day of the month after that age is completed.',
        'Net pension = gross pension minus health insurance of 7.3% plus half your insurer’s additional contribution (half the general rate of 14.6%) and minus care insurance of 3.6%, 4.2% if childless, 0.25 points less for each child under 25 from the second to the fifth, which pensioners pay alone; both on the pension up to 5,812.50 EUR a month, at the 2026 rates (Federal Ministry of Health and BMAS, read on 27 December 2026).',
      ],
      limits: [
        'Earnings points are your input: the tool does not estimate them from a salary, and child raising periods, credits and the Grundrente supplement are not added. From a date of birth it finds the regular age only: whether you qualify for an earlier pension (35 insured years, a severe disability or 45 years) is not checked.',
        'Income tax is not deducted, nor contributions for voluntary or private health insurance, with a Beihilfe entitlement or on company pensions; the contribution rates can change from 2027. The value from 1 July 2027 is not set yet.',
        DE_NOTICE,
      ],
      examples: [
        { id: 'base', title: '45 points at 42.52 EUR', input: { ...PENSION_BASE } },
        { id: 'early', title: '45 points, 24 months early', input: { ...PENSION_BASE, timing: 'early', months: 24 } },
        { id: 'late', title: '45 points, 12 months late', input: { ...PENSION_BASE, timing: 'late', months: 12 } },
      ],
      cta: 'work', cta2: 'move', related: ['survivor-pension-calculator', 'pension-calculator', 'retirement-age-calculator', 'parental-benefit-calculator'],
    },
    // ---- 5. Germany: survivor pension -----------------------------------------------------------------------
    {
      ...DE_MONEY, id: 'RE005', category: 'finance', family: 'germany-benefits', slug: 'survivor-pension-calculator', fn: 'reSurvivorPension',
      sourceIds: ['sgb4Paragraph18b'],
      sources: [DRV_SURV, DRV_FAQ, SGB6_67, SGB4_18B, BMAS_HB],
      name: 'Survivor Pension Calculator (Germany, Witwenrente)', line: 'Widow or widower pension after the income offset, from 1 July 2026',
      title: 'Survivor Pension Calculator Germany: Witwenrente | LIVDAR',
      description: 'Estimate a German widow or widower pension: a share of the deceased’s pension minus 40% of your net income above 1,122.53 EUR, plus 238.11 EUR per child.',
      h1: 'Survivor pension calculator for Germany (Witwenrente)',
      intro: 'Enter the deceased’s earnings points or monthly pension, the share that applies to you and your own monthly net income, or your gross pay or profit to work it out. Allowance of 1 July 2026 to 30 June 2027 read on 19 December 2026; amounts in euros.',
      terms: { noOffset: 'Income within the allowance: no offset', reduced: 'Reduced by the income offset', zero: 'The offset is larger than the pension: nothing is paid' },
      inputs: [
        f('basis', 'select', { label: 'Deceased’s pension from', default: 'points', options: opts([['points', 'Earnings points (x 42.52 EUR)'], ['pension', 'Monthly gross pension']]) }),
        f('points', 'number', { label: 'Deceased’s earnings points', default: 45, min: 0, max: 200, step: 0.0001, ...when('basis', 'points') }),
        amount('pension', 'Deceased’s monthly gross pension', 1913.4, { max: 100000, ...when('basis', 'pension') }),
        f('sharePct', 'number', { label: 'Share of the deceased’s pension', suffix: '%', default: 55, min: 0, max: 100, step: 1, hint: 'Opens at 55% (large pension, current law); 60% under the old law, 25% for the small pension (SGB VI §§ 46, 67, 255), not confirmed on 19 December 2026: check your notice' }),
        f('incomeType', 'select', { label: 'Your income', default: 'net', options: opts([['net', 'Counted net income, entered by me'], ['wages', 'Gross pay as an employee (40% off)'], ['civil', 'Gross pay as a civil servant (27.5% off)'], ['self', 'Profit from self-employment (39.8% off)']]) }),
        amount('income', 'Your own monthly net income', 2000, { ...when('incomeType', 'net'), hint: 'Net income of the calendar year before the adjustment (2025 for July 2026), as the pension insurer counts it' }),
        amount('grossIncome', 'Your own average monthly gross income', 3000, { ...when('incomeType', 'wages', 'civil', 'self'), hint: 'The last calendar year’s income divided by the months it was earned in (§ 18b (2) SGB IV); for the self-employed the profit' }),
        f('children', 'integer', { label: 'Children entitled to an orphan’s pension', default: 0, min: 0, max: 20 }),
        eur(),
      ],
      output: {
        headline: money('paid', 'Survivor pension a month, after the offset'),
        stats: [
          money('gross', 'Before the income offset'),
          money('allowance', 'Allowance (Freibetrag)'),
          money('above', 'Your income above the allowance'),
          money('offset', 'Offset: 40% of it'),
          money('deceased', 'Deceased’s pension used'),
          term('state', 'Result'),
          money('counted', 'Your counted income after the flat deduction'),
          pct('deductionPct', 'Flat deduction (§ 18b SGB IV)'),
        ],
      },
      answer: 'A German widow or widower pension is a share of the deceased’s pension, reduced by 40% of the survivor’s own net income above an allowance. From 1 July 2026 to 30 June 2027 the allowance is 1,122.53 EUR a month plus 238.11 EUR per child entitled to an orphan’s pension. With a 55% share of a pension from 45 points, 1,052.37 EUR, and a net income of 2,000 EUR the offset is 40% of 877.47 EUR, 350.99 EUR, so 701.38 EUR is paid; with one child it is 796.63 EUR. Gross pay counts after a flat 40% deduction (§ 18b SGB IV): 3,000 EUR of pay counts as 1,800 EUR, so 781.38 EUR is paid.',
      method: [
        'Allowance = 1,122.53 EUR a month plus 238.11 EUR for each child entitled to an orphan’s pension, from 1 July 2026 to 30 June 2027 (Deutsche Rentenversicherung, press release of 13 July 2026; 26.4 and 5.6 times the pension value of 42.52 EUR).',
        'Offset = 40% of your net income above the allowance; income of the calendar year before the adjustment counts. Survivor pension = share x deceased’s pension, minus the offset, never below zero.',
        'Deceased’s pension from points = points x 42.52 EUR. The share is your input.',
        'From gross income: counted income = gross pay minus 40% for an employee, minus 27.5% for a civil servant, or profit minus 39.8% for the self-employed (§ 18b (5) SGB IV, read on 27 December 2026), rounded to the cent; earned income of the last calendar year counts, divided by the months it was earned in (§ 18b (2)).',
      ],
      limits: [
        'The shares and conditions (large or small pension, the old law for marriages before 2002, the 24 month limit of the small pension, the first three months after death without an offset) were not confirmed on 19 December 2026 and are not modelled: check your pension notice.',
        'Only pay and profit are converted from gross: for your own pensions, sick pay, rents and capital income enter the counted net income yourself, as their flat deductions (§ 18b SGB IV) are not applied. Remarriage, orphan pensions themselves and tax are out of scope.',
        DE_NOTICE,
      ],
      examples: [
        { id: 'base', title: '45 points, 55%, net income 2,000', input: { ...SURVIVOR_BASE } },
        { id: 'child', title: 'Same with one orphan child', input: { ...SURVIVOR_BASE, children: 1 } },
        { id: 'low', title: 'Net income 1,000: no offset', input: { ...SURVIVOR_BASE, income: 1000 } },
      ],
      cta: 'work', cta2: 'move', related: ['statutory-pension-calculator', 'parental-benefit-calculator', 'pension-calculator', 'retirement-runway-calculator'],
    },
    // ---- 6. Germany: trade tax ----------------------------------------------------------------------------------
    {
      ...DE_MONEY, id: 'RE006', category: 'work', family: 'germany-tax', slug: 'trade-tax-calculator', fn: 'reTradeTax',
      sources: [GEWSTG11, ESTG35, GEWSTG16],
      name: 'Trade Tax Calculator (Germany, Gewerbesteuer)', line: 'Gewerbesteuer from the Gewerbeertrag and the Hebesatz, with the § 35 credit',
      title: 'Trade Tax Calculator Germany: Gewerbesteuer and Hebesatz | LIVDAR',
      description: 'Work out German trade tax: Gewerbeertrag rounded down to 100 EUR, the 24,500 EUR allowance, 3.5% Messzahl, your municipality’s Hebesatz and the § 35 credit.',
      h1: 'Trade tax calculator for Germany (Gewerbesteuer)',
      intro: 'Enter the Gewerbeertrag after your own add-backs and deductions, the legal form and your municipality’s Hebesatz. Rules of § 11 GewStG and § 35 EStG read on 19 December 2026; amounts in euros.',
      terms: {
        noCredit: 'No § 35 credit for this legal form', full: 'The credit covers the trade tax in full',
        partial: 'The credit is limited to 4 x the Messbetrag (Hebesatz above 400%)',
      },
      inputs: [
        amount('profit', 'Gewerbeertrag (after § 8 add-backs and § 9 deductions)', 60000),
        f('form', 'select', { label: 'Legal form', default: 'natural', options: opts([['natural', 'Sole trader or partnership (24,500 EUR allowance)'], ['entity', 'Association or other entity of § 11 (1) Nr. 2 (5,000 EUR allowance)'], ['corp', 'Corporation, such as a GmbH or AG (no allowance)']]) }),
        f('hebesatz', 'number', { label: 'Hebesatz of the municipality', suffix: '%', default: 400, min: 1, max: 2000, step: 1, hint: 'Set by each municipality and changed by its council: check the current value' }),
        eur(),
      ],
      output: {
        headline: money('tax', 'Trade tax for the year'),
        stats: [
          money('mess', 'Steuermessbetrag (3.5%)'),
          money('rounded', 'Gewerbeertrag rounded down to 100'),
          money('allowance', 'Allowance used'),
          money('credit', 'Income tax credit (§ 35 EStG)'),
          money('net', 'Trade tax left after the credit'),
          term('creditState', 'Credit'),
        ],
      },
      answer: 'Gewerbesteuer starts from the Gewerbeertrag rounded down to full 100 EUR, minus an allowance of 24,500 EUR for sole traders and partnerships (5,000 EUR for certain other entities, none for corporations). 3.5% of the rest is the Steuermessbetrag, which the municipality’s Hebesatz multiplies. 60,000 EUR for a sole trader gives a Messbetrag of 1,242.50 EUR and, at 400%, 4,970 EUR of trade tax, which the income tax credit of 4 x the Messbetrag offsets in full; a GmbH pays 8,400 EUR with no credit.',
      method: [
        'Gewerbeertrag rounded down to full 100 EUR, minus the allowance (24,500 EUR for natural persons and partnerships, 5,000 EUR for the entities of § 11 (1) Nr. 2 GewStG), at most the rounded amount; Steuermessbetrag = 3.5% of the rest (§ 11 GewStG, read on 19 December 2026).',
        'Trade tax = Steuermessbetrag x Hebesatz of the municipality, which you enter.',
        'Sole traders and partners reduce their income tax by 4 x the Steuermessbetrag, at most the trade tax payable (§ 35 EStG). Above a Hebesatz of 400% the credit no longer covers the trade tax.',
      ],
      limits: [
        'The § 8 add-backs (such as part of the financing costs) and the § 9 deductions are not computed: enter the Gewerbeertrag after them. The Hebesatz and its legal minimum (§ 16 GewStG) were not checked: use your municipality’s current value.',
        'The § 35 credit is also limited to the income tax on the trade income; that cap depends on your income tax and is not computed. Advance payments, losses carried forward and the split between municipalities are out of scope.',
        DE_NOTICE,
      ],
      examples: [
        { id: 'sole', title: 'Sole trader, 60,000, Hebesatz 400%', input: { ...TRADE_BASE } },
        { id: 'high', title: 'Same at a Hebesatz of 500%', input: { ...TRADE_BASE, hebesatz: 500 } },
        { id: 'gmbh', title: 'GmbH, 60,000, Hebesatz 400%', input: { ...TRADE_BASE, form: 'corp' } },
      ],
      cta: 'work', cta2: 'move', related: ['commuter-allowance-calculator', 'break-even-calculator', 'sales-tax-vat-calculator', 'late-payment-interest-calculator'],
    },
    // ---- 7. EU rail: delay compensation ---------------------------------------------------------------------------
    {
      ...BASE, simulation: true, id: 'RE007', category: 'travel', family: 'travel-rules', slug: 'train-delay-compensation-calculator', fn: 'reTrainDelay',
      sources: [YE_RAIL, EURLEX_782],
      name: 'Train Delay Compensation Calculator (EU rail)', line: 'The EU minimum: 25% or 50% of the ticket price for a late train',
      title: 'Train Delay Compensation Calculator: EU Rail Rights | LIVDAR',
      description: 'Check the minimum EU compensation for a late train: 25% of the ticket price from 60 minutes late at your destination, 50% from 2 hours, and when none is due.',
      h1: 'Train delay compensation calculator (EU rail passenger rights)',
      intro: 'Enter the ticket price and how late you reached the final destination on your ticket. The EU minimum as stated by the European Commission’s Your Europe page, read on 19 December 2026; your operator may pay more.',
      terms: {
        over2h: '50%: 2 hours or more late', over1h: '25%: 60 to 119 minutes late', under1h: 'Under 60 minutes late: no EU compensation',
        refund: 'You took a refund instead: no compensation', informed: 'You were told of the delay before buying: no compensation',
        extraordinary: 'Extraordinary circumstances the operator proves: no compensation (a refund or rerouting is still due)',
        strike50: '50%: strikes by rail staff are not extraordinary circumstances', strike25: '25%: strikes by rail staff are not extraordinary circumstances',
        refundYes: 'A delay of 60 minutes or more: choice of a refund within 30 days or rerouting', refundNo: 'Not from this delay alone (under 60 minutes)',
      },
      inputs: [
        amount('price', 'Ticket price paid', 80, { max: 1000000 }),
        f('delay', 'integer', { label: 'Delay at the final destination', suffix: 'min', default: 75, min: 0, max: 10080 }),
        f('cause', 'select', { label: 'Cause', default: 'operator', options: opts([['operator', 'Technical or signal fault, staff shortage or another rail cause'], ['strike', 'Strike by rail company staff'], ['extraordinary', 'Extreme weather, major disaster or a third party the operator could not avoid']]) }),
        f('informed', 'boolean', { label: 'I was told of the delay before buying the ticket', default: false }),
        f('refund', 'boolean', { label: 'I took a refund of the ticket instead', default: false }),
        currency(),
      ],
      output: {
        headline: money('amount', 'Minimum compensation'),
        stats: [
          { path: 'pct', format: 'pctInt', label: 'Share of the ticket price' },
          term('reason', 'Why'),
          term('refundRight', 'Refund or rerouting'),
          money('quarter', '25% of this ticket'),
          money('half', '50% of this ticket'),
        ],
      },
      answer: 'Under EU rail passenger rights, a train that reaches your final destination 60 minutes or more late entitles you to at least 25% of the ticket price, and 50% from 2 hours. A ticket of 80 that arrives 75 minutes late gives 20; 130 minutes late, 40; 59 minutes late, nothing. Nothing is due if you were told of the delay before buying, took a refund instead, or the operator proves an extraordinary cause, such as extreme weather or a person on the track; strikes by rail company staff and faults of the rail network do not count.',
      method: [
        '25% of the ticket price for a delay of 60 to 119 minutes and 50% for 120 minutes or more, measured at the final destination of the ticket; the operator pays within 1 month of your request (Your Europe, rail passenger rights, read on 19 December 2026; Regulation (EU) 2021/782, Article 19, read on 20 December 2026).',
        'No compensation if you were told of the delay before buying, if you chose a refund, or if the operator proves the delay came from extraordinary circumstances (Article 19(10)): extreme weather or a major natural disaster, not normal seasonal weather such as autumn storms (recital 37); a major public health crisis; fault on the part of the passenger; or a third party the operator could not avoid, such as persons on the track, cable theft or sabotage. Strikes by rail company staff, and faults of another rail company on the same lines or of the infrastructure or station manager, do not count. A delay of 60 minutes or more expected also gives a choice of a refund within 30 days or rerouting.',
        'Complain to the railway company within 3 months; it replies within 1 month (3 months in justified cases), then you can go to the national enforcement body.',
      ],
      limits: [
        'The EU minimum only. National schemes and operator terms may pay more; Member States may exempt urban, suburban and regional services (Article 2), and UK domestic rail is not covered by the EU rules. For a return ticket enter the price of the delayed leg, or half the price if the ticket does not show it; season tickets and passes follow the operator’s compensation arrangements (Article 19(2) and (3)).',
        'An operator may set a minimum of up to 4 EUR per ticket below which it pays no compensation (Article 19(8)); the tool does not apply it, so check your operator’s terms for small amounts. A delay the operator shows happened outside the EU is not counted (Article 19(4)). Flights have their own rules (see the flight delay tool).',
        'Not legal advice: check your operator’s claim page and keep your ticket and the delay confirmation.',
      ],
      examples: [
        { id: 'base', title: '80 ticket, 75 minutes late', input: { ...TRAIN_BASE } },
        { id: 'long', title: '80 ticket, 130 minutes late', input: { ...TRAIN_BASE, delay: 130 } },
        { id: 'strike', title: 'Staff strike, 60 ticket, 3 hours late', input: { ...TRAIN_BASE, price: 60, delay: 180, cause: 'strike' } },
      ],
      cta: 'move', cta2: 'stay', related: ['flight-delay-compensation-calculator', 'baggage-claim-deadline-calculator', 'international-driving-permit-checker', 'days-between-dates-calculator'],
    },
    // ---- 8. Rental deposit return deadline ---------------------------------------------------------------------------
    {
      ...BASE, simulation: true, id: 'RE008', category: 'relocation', family: 'housing', slug: 'deposit-return-deadline-calculator', fn: 'reDepositReturn',
      sources: [SP_DEPOT, BOE_LAU, GOVUK_DEPOSIT],
      name: 'Deposit Return Deadline Calculator (France, Spain, England and Wales)', line: 'When a landlord must return a rental deposit, and the French late penalty',
      title: 'Deposit Return Deadline Calculator: France, Spain, UK | LIVDAR',
      description: 'Find the date a landlord must return a residential rental deposit in France, Spain or England and Wales, the French deposit cap and the 10% late penalty.',
      h1: 'Rental deposit return deadline calculator',
      intro: 'Pick the country, then enter the date you returned the keys (France, Spain) or agreed the amount (England and Wales). Residential leases only; rules read on the official pages on 19 December 2026.',
      terms: {
        frMatch: 'France: inventories match, 1 month after the keys', frDiffer: 'France: inventories differ, 2 months after the keys',
        frNoAddress: 'France: late, but no penalty without a new address given', esInterest: 'Spain: legal interest on the unpaid balance from 1 month after the keys',
        ew10: 'England and Wales: within 10 days of agreeing the amount',
      },
      inputs: [
        f('country', 'select', { label: 'Country', default: 'fr', options: opts([['fr', 'France (bail d’habitation)'], ['es', 'Spain (housing lease under the LAU)'], ['ew', 'England and Wales (assured shorthold tenancy)']]) }),
        f('furnished', 'select', { label: 'Housing', default: 'empty', options: opts([['empty', 'Unfurnished (logement vide)'], ['furnished', 'Furnished (meublé)']]), ...when('country', 'fr') }),
        f('keys', 'date', { label: 'Keys returned on', default: DEPOSIT_BASE.keys, ...when('country', 'fr', 'es') }),
        f('match', 'boolean', { label: 'The exit inventory matches the entry inventory', default: true, ...when('country', 'fr') }),
        f('agreed', 'date', { label: 'You and the landlord agreed the amount on', default: DEPOSIT_BASE.agreed, ...when('country', 'ew') }),
        amount('rent', 'Monthly rent without charges', 800, when('country', 'fr', 'es')),
        amount('due', 'Deposit amount to be returned', 800),
        f('paid', 'date', { label: 'Returned on (empty if not yet)', required: false, ...when('country', 'fr') }),
        f('address', 'boolean', { label: 'I gave the landlord my new address', default: true, ...when('country', 'fr') }),
        currency(),
      ],
      output: {
        headline: { path: 'deadline', format: 'isoDateOrNone', label: 'Return by (Spain: legal interest runs from)' },
        stats: [
          term('basis', 'Rule'),
          money('cap', 'Legal deposit cap'),
          { path: 'months', format: 'int', label: 'Started months of delay' },
          money('penalty', 'Late penalty (France)'),
          money('total', 'Amount now due to you'),
          money('extraCap', 'Spain: additional guarantees at most (lease of up to 5 years)'),
        ],
      },
      answer: 'In France the landlord must return the deposit within 1 month of the keys if the exit inventory matches the entry one, or 2 months if not: keys returned on 15 January 2027 mean 15 February or 15 March. Each started month of delay adds 10% of the monthly rent: a deposit of 90 on a monthly rent of 120 returned 5 months late becomes 150. In Spain unpaid deposit bears legal interest from one month after the keys; in England and Wales the landlord must pay within 10 days of agreeing the amount.',
      method: [
        'France: 1 month from the return of the keys if the inventories match, 2 months if not; the deposit is at most 1 month of rent without charges for unfurnished housing and 2 months furnished. The amount due rises by 10% of the monthly rent for each started month of delay, unless you did not give a new address (Service-Public.fr, verified 9 June 2026, read on 19 December 2026).',
        'Spain: the legal deposit for housing is one month of rent; the balance bears legal interest once one month has passed from the handover of the keys. Additional guarantees are capped at two months of rent in housing leases of up to 5 years (7 if the landlord is a company) and at one month in temporary leases (LAU, article 36, read again on 20 December 2026).',
        'England and Wales: the landlord must return the deposit within 10 days of you both agreeing how much you get back; a dispute goes to the deposit protection scheme (GOV.UK). Months are counted date to date; a day the month lacks becomes its last day.',
      ],
      limits: [
        'The legal maximum: your lease may set a shorter period. Commercial leases, co-ownership provisions in France, the regional deposit lodging rules in Spain, the legal interest rate and Scotland and Northern Ireland are out of scope.',
        'Germany is not covered yet: § 551 BGB could not be read on 19 December 2026, so no German cap or period is shown.',
        'Not legal advice: in a dispute ask a tenants’ association, the ADIL in France or the deposit scheme in England and Wales.',
      ],
      examples: [
        { id: 'fr', title: 'France: keys on 15 January 2027, inventories match', input: { ...DEPOSIT_BASE } },
        { id: 'frLate', title: 'France: 90 deposit, 120 rent, 5 months late', input: { ...DEPOSIT_BASE, keys: '2027-01-15', rent: 120, due: 90, paid: '2027-07-10' } },
        { id: 'ew', title: 'England and Wales: amount agreed on 3 May 2027', input: { ...DEPOSIT_BASE, country: 'ew', due: 1200 } },
      ],
      cta: 'move', cta2: 'areas', related: ['prorated-rent-calculator', 'rent-increase-calculator', 'late-payment-interest-calculator', 'days-between-dates-calculator', 'pet-travel-document-checklist'],
    },
    // ---- 9. International driving permit (UK licence holders) ------------------------------------------------------
    {
      ...BASE, id: 'RE009', category: 'travel', family: 'travel-rules', slug: 'international-driving-permit-checker', fn: 'reIdp',
      sources: [GOVUK_IDP, GOVUK_GETIDP, FCDO_NIGERIA],
      name: 'International Driving Permit Checker (UK licence holders)', line: 'Whether you need an IDP abroad with a UK driving licence, and which type',
      title: 'International Driving Permit Checker for UK Licences | LIVDAR',
      description: 'Check if you need an international driving permit with a UK licence, and which type (1926, 1949 or 1968), for 144 countries in the GOV.UK table.',
      h1: 'International driving permit checker for UK licence holders',
      intro: 'Pick the country, your licence and how long you stay. The answer restates the GOV.UK table as published (page updated 29 January 2025, read on 19 December 2026), with the country note word for word. Where official UK sources differ for a country, the answer says so instead of giving a verdict.',
      terms: {
        notNeeded: 'No IDP needed', needed: 'IDP needed', check: 'Check with the state authority and the hire company',
        visitor: 'Visitor’s licence: show your UK licence or an IDP to the police', neededPlus: 'IDP needed, plus a local recognition permit',
        paper: 'Update to a photocard licence or get an IDP', crown: 'Check with the embassy: you might need an IDP with this licence',
        notListed: 'Not listed: check with the embassy of the country',
        uncertain: 'Official UK sources differ: no answer here, confirm with the national authority before you travel',
        t1926: '1926 convention permit', t1949: '1949 convention permit', t1968: '1968 convention permit', none: 'No type listed',
        v12m: '12 months', v3y: '3 years, or until your UK licence expires if sooner',
        hireCheck: 'Check with the hire company: it may ask for an IDP even where the law does not', hireNo: 'Not hiring: no hire company rule applies',
      },
      inputs: [
        f('country', 'select', { label: 'Country you will drive in', default: 'france', options: IDP_ROWS.map(([value, label]) => ({ value, label })).concat([{ value: 'other', label: 'Another country (not in the GOV.UK table)' }]) }),
        f('licence', 'select', { label: 'Your licence', default: 'gbni', options: opts([['gbni', 'Photocard licence from Great Britain or Northern Ireland'], ['paper', 'Paper licence from Great Britain or Northern Ireland'], ['iom', 'Isle of Man licence'], ['crown', 'Gibraltar, Guernsey or Jersey licence']]) }),
        f('stay', 'integer', { label: 'Length of stay', suffix: 'days', default: 14, min: 1, max: 3650 }),
        f('hire', 'boolean', { label: 'I will hire a car', default: false }),
      ],
      output: {
        headline: term('verdict', 'International driving permit'),
        stats: [
          term('type', 'Permit type GOV.UK lists'),
          term('validity', 'A permit of this type lasts'),
          { path: 'note', format: 'text', label: 'GOV.UK note for this country' },
          term('hire', 'Car hire'),
          { path: 'sources', format: 'text', label: 'What the official UK sources say' },
          { path: 'confirm', format: 'text', label: 'Confirm before you travel with' },
        ],
      },
      answer: 'With a photocard licence issued in the UK you do not need an international driving permit in the EU, Switzerland, Norway, Iceland or Liechtenstein, though some countries limit the stay: 6 months in Germany and Belgium, 30 days in Cyprus. Elsewhere GOV.UK lists the permit type: a 1949 permit for Japan or the United States, a 1968 permit for the Bahamas for stays over 90 days. A permit costs 5.50 GBP at shops with PayPoint; 1926 and 1949 permits last 12 months and a 1968 permit 3 years.',
      method: [
        'The 144 rows of the GOV.UK table (country, permit type, note) are restated for a GB or NI photocard licence: no IDP where the note says so, the stay limits and car hire rules of the notes, and the listed type everywhere else. In the EU, Switzerland, Norway, Iceland and Liechtenstein no IDP is needed with a UK photocard licence (GOV.UK, read on 19 December 2026).',
        'A paper licence: update it to a photocard licence or get an IDP. A Gibraltar, Guernsey, Jersey or Isle of Man licence follows the same rule as a UK photocard licence where the country note names it with the UK one (Gibraltar, Guernsey and Jersey in 21 countries, the Isle of Man in 15); where the note says an Isle of Man licence needs an IDP, the answer is IDP needed; everywhere else you might need an IDP, check with the embassy.',
        'Where official UK sources differ, no answer is given for a UK licence: both are quoted with the convention each implies, and the national authority is named. Nigeria: the GOV.UK table lists a 1968 permit with no note, while the FCDO travel advice (updated 17 December 2026) says a UK licence is enough for up to 3 months, a 1968 permit is needed beyond that and a Nigerian licence after a year (both read on 28 December 2026). Confirm with the Federal Road Safety Corps and the Nigerian High Commission or embassy.',
        'A limit of 6 months is compared with 181 days, the shortest run of 6 calendar months. An IDP costs 5.50 GBP at shops with PayPoint, for residents of Great Britain or Northern Ireland aged 18 or over with a full UK licence; 1926 and 1949 permits last 12 months, a 1968 permit 3 years or until the UK licence expires.',
      ],
      limits: [
        'The GOV.UK table as published on 29 January 2025 and read on 19 December 2026; GOV.UK can change it at any time. Countries not in the table are not guessed: check with the embassy.',
        'Travelling through several countries may need more than one permit type. Hire companies can ask for an IDP where the law does not, and insurers may ask to see one after an accident.',
        'Not legal advice: check with the embassy of the country and the hire company before you travel.',
      ],
      examples: [
        { id: 'france', title: 'Photocard licence, France, 2 weeks', input: { ...IDP_BASE } },
        { id: 'germany', title: 'Photocard licence, Germany, 4 months', input: { ...IDP_BASE, country: 'germany', stay: 120 } },
        { id: 'bahamas', title: 'Photocard licence, the Bahamas, 120 days', input: { ...IDP_BASE, country: 'the-bahamas', stay: 120 } },
      ],
      cta: 'move', cta2: 'stay', related: ['driving-side-by-country', 'passport-validity-checker', 'pet-travel-document-checklist', 'train-delay-compensation-calculator', 'car-rental-cost-calculator', 'etias-eta-checker'],
    },
    // ---- 10. Pet travel into Great Britain ------------------------------------------------------------------------------
    {
      ...BASE, id: 'RE010', category: 'travel', family: 'travel-rules', slug: 'pet-travel-document-checklist', fn: 'rePetTravel',
      sources: [GOVUK_PET],
      name: 'Pet Travel Document Checklist (into Great Britain)', line: 'Documents, rabies wait and tapeworm window for a dog, cat or ferret entering Great Britain',
      title: 'Pet Travel Checklist: Dog, Cat or Ferret into Great Britain | LIVDAR',
      description: 'Check the documents and dates to bring a dog, cat or ferret into Great Britain: microchip, the 21 day rabies wait, the blood test and the dog tapeworm window.',
      h1: 'Pet travel document checklist for entering Great Britain',
      intro: 'Pick the pet and the country you travel from, then enter the microchip, vaccination and arrival dates. The rules for England, Wales and Scotland on GOV.UK, read on 19 December 2026.',
      terms: {
        doc_eu: 'An EU pet passport, an animal health certificate (AHC) issued in Great Britain in the last 6 months, a GB pet health certificate, or a GB pet passport issued before 1 January 2021',
        doc_euFim: 'An EU pet passport, an animal health certificate (AHC) issued in Great Britain in the last 6 months, a GB pet health certificate, or a GB pet passport issued before 1 January 2021',
        doc_norway: 'A pet passport, an AHC or a GB pet health certificate',
        doc_listed: 'The document the GOV.UK table of listed countries gives for your country',
        doc_unlisted: 'A GB pet health certificate, and a rabies blood test',
        doc_ni: 'No pet passport or health certificate needed', doc_ciom: 'No pet passport or health certificate needed',
        ok: 'The dates work: the pet can enter on the arrival date, if the vaccine needs no more days than you entered', tooEarly: 'The arrival is before the earliest entry date',
        revaccinate: 'Vaccinated before the microchip: the vaccination is not valid, vaccinate again after the chip',
        bloodRetake: 'Blood sample taken less than 30 days after the vaccination: take a new sample',
        noDocs: 'No pet travel document needed from here',
        chipOk: 'Microchipped before or at the vaccination', chipAfter: 'Microchipped after the vaccination: not valid', chipCheck: 'Not checked for this route',
        bloodNo: 'Not needed from this country', bloodOk: 'Sample taken 30 days or more after the vaccination', bloodEarly: 'Sample taken too soon after the vaccination',
        tapeNo: 'Not needed', tapeOk: 'Within 24 to 120 hours before arrival', tapeLate: 'Less than 24 hours before arrival: too late',
        tapeEarly: 'More than 120 hours before arrival: treat again', tapeNeeded: 'Needed: enter the treatment time to check it', tapeCheck: 'Check GOV.UK for this route',
        petsOk: 'Up to 5 pets, or for a competition, show or sporting event', balai: 'More than 5 pets: commercial (Balai) rules apply, not covered',
      },
      inputs: [
        f('species', 'select', { label: 'Pet', default: 'dog', options: opts([['dog', 'Dog'], ['cat', 'Cat'], ['ferret', 'Ferret']]) }),
        f('from', 'select', { label: 'Travelling from', default: 'eu', options: opts([['eu', 'An EU country (not Finland, Ireland or Malta)'], ['euFim', 'Finland, Ireland or Malta'], ['norway', 'Norway'], ['listed', 'Another listed country (see the GOV.UK table)'], ['unlisted', 'A country that is not listed'], ['ni', 'Northern Ireland'], ['ciom', 'The Channel Islands or the Isle of Man']]) }),
        f('chip', 'date', { label: 'Microchipped on', default: PET_BASE.chip, ...when('from', 'eu', 'euFim', 'norway', 'listed', 'unlisted') }),
        f('vacc', 'date', { label: 'Rabies vaccination (first, or last of the first course) on', default: PET_BASE.vacc, ...when('from', 'eu', 'euFim', 'norway', 'listed', 'unlisted') }),
        f('vaccineDays', 'integer', { label: 'Days the rabies vaccine needs before travel (ask your vet, at least 21)', default: 21, min: 21, max: 90, ...when('from', 'eu', 'euFim', 'norway', 'listed', 'unlisted') }),
        f('blood', 'date', { label: 'Rabies blood sample taken on', default: PET_BASE.blood, ...when('from', 'unlisted') }),
        f('arrival', 'date', { label: 'Arrival in Great Britain on', default: PET_BASE.arrival, ...when('from', 'eu', 'euFim', 'norway', 'listed', 'unlisted') }),
        f('arrivalTime', 'time', { label: 'Arrival time', default: '12:00', ...when('from', 'eu', 'listed', 'unlisted') }),
        f('tapeworm', 'datetime-local', { label: 'Dog tapeworm treatment given (empty if not yet)', required: false, ...when('from', 'eu', 'listed', 'unlisted') }),
        f('pets', 'integer', { label: 'Number of pets travelling', default: 1, min: 1, max: 50 }),
        f('show', 'boolean', { label: 'Travelling for a competition, show or sporting event (with proof)', default: false, advanced: true }),
      ],
      output: {
        headline: { path: 'earliest', format: 'isoDateOrNone', label: 'Earliest entry date' },
        stats: [
          term('status', 'Result'),
          term('document', 'Pet travel document'),
          term('chip', 'Microchip'),
          term('blood', 'Rabies blood test'),
          term('tape', 'Dog tapeworm treatment'),
          { path: 'hours', format: 'decimalHours', label: 'Treatment to arrival' },
          { path: 'window', format: 'text', label: 'Tapeworm treatment window (date and time)' },
          term('pets', 'Number of pets'),
        ],
      },
      answer: 'To bring a dog, cat or ferret into Great Britain it must be microchipped before or at its rabies vaccination, and then wait at least 21 full days after the vaccination, day 1 being the day after it: vaccinated on 1 March 2027, it can enter from 23 March. The wait depends on the vaccine: some take 30 days, so ask your vet. From a country that is not listed it also needs a blood test 30 days or more after the vaccination and a wait of 3 months from the sample. Dogs need tapeworm treatment 24 to 120 hours before arrival, except from Finland, Ireland, Northern Ireland, Malta or Norway.',
      method: [
        'Microchip before or at the same time as the rabies vaccination; earliest entry = vaccination date + wait + 1 day, with day 1 the day after the vaccination. The wait depends on the type of rabies vaccine and is at least 21 full days: with a vaccine that takes 30 days, vaccinated on 1 October, the pet can travel from 1 November (GOV.UK, read on 21 December 2026).',
        'Not listed countries: a blood sample at least 30 days after the vaccination with at least 0.5 IU/ml, then a wait of 3 months from the sample date; the later of the two dates counts. Documents follow the country you travel from; from Northern Ireland, the Channel Islands or the Isle of Man none is needed.',
        'Dogs: tapeworm treatment by a vet with praziquantel no less than 24 hours and no more than 120 hours before arrival, not needed from Finland, Ireland, Northern Ireland, Malta or Norway. More than 5 pets not for a competition or show fall under other rules.',
      ],
      limits: [
        'Entry into Great Britain only, for dogs, cats and ferrets. Entry into the EU or the United States, Northern Ireland as a destination, other animals, banned breeds, boosters, age rules, tattooed pets and the exceptions for some vaccines and routes are not covered.',
        'The GOV.UK list of listed countries was not captured: check your country in it. A future UK and EU agreement on animal health may change these rules.',
        'The 21 days are a minimum: some rabies vaccines take longer to work (GOV.UK gives a 30 day example), so ask your vet how many days your pet’s vaccine needs and enter them. Not veterinary or legal advice: check with your vet, your carrier and the Animal and Plant Health Agency before you travel.',
      ],
      examples: [
        { id: 'eu', title: 'Dog from France, vaccinated 1 March 2027', input: { ...PET_BASE } },
        { id: 'vaccine30', title: 'Cat from Spain, a vaccine that takes 30 days, vaccinated 1 October 2027', input: { ...PET_BASE, species: 'cat', vacc: '2027-10-01', chip: '2027-09-20', arrival: '2027-11-01', vaccineDays: 30 } },
        { id: 'unlisted', title: 'Dog from a country that is not listed', input: { ...PET_BASE, from: 'unlisted', arrival: '2027-07-01', tapeworm: '2027-06-29T12:00' } },
      ],
      cta: 'move', cta2: 'stay', related: ['pet-travel-cost-calculator', 'pet-crate-size-calculator', 'international-driving-permit-checker', 'passport-validity-checker', 'deposit-return-deadline-calculator'],
    },
  ];
}

export const ART = {
  'commuter-allowance-calculator': ['a daily commute to work counted as a tax allowance', 'a small car and a train on a road between a house and an office building, a kilometre marker and a calendar page'],
  'company-car-tax-calculator': ['the private use of a company car valued each month', 'a company car with a key fob, a small price tag on a stand, a charging plug and a calendar page'],
  'parental-benefit-calculator': ['a monthly parental benefit replacing part of the income after a birth', 'a baby stroller, a small stack of coins, a calendar page and a soft toy'],
  'statutory-pension-calculator': ['a monthly state pension built from points collected over a working life', 'a row of coin stacks growing step by step, a pension statement sheet and a pair of reading glasses'],
  'survivor-pension-calculator': ['a survivor pension as a share of a partner’s pension, reduced by own income', 'two coffee cups on a table, a pension letter, a smaller stack of coins beside a larger one'],
  'trade-tax-calculator': ['a local business tax set by the town', 'a small shop front, a town hall building, a stack of coins and a calculator'],
  'train-delay-compensation-calculator': ['money back for a late train', 'a train at a platform, a station clock showing a delay, a ticket and a few coins'],
  'deposit-return-deadline-calculator': ['getting a rental deposit back on time', 'a set of house keys, a calendar with a circled date, an envelope and a stack of coins'],
  'international-driving-permit-checker': ['a permit to drive abroad with a UK licence', 'a small grey permit booklet, a driving licence card, a car key and a road sign'],
  'pet-travel-document-checklist': ['documents and dates for a pet travelling into Great Britain', 'a dog in a travel crate, a pet passport, a microchip scanner and a calendar page'],
};
