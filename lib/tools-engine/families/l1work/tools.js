// Family l1work: tool definitions (owned by its builder).
//
// Old European currencies in euro, the early payment discount (Skonto), the US
// freight class by density, the time until or since a moment, and a weekly
// time card. Ids use the LA prefix, batch 40. Rates and scales are cited in
// the tool's sources (read on 26 December 2026); prices, wages and shifts are
// the reader's inputs. HOLD until the owner approves them. No research figures
// here (this repository is public).

import { schemaField as f } from '../../core.js';
import { OLD_CURRENCIES, WEEKDAYS } from './engines.js';

const EU_RATES = { name: 'Council Regulation (EC) No 2866/98 on the conversion rates between the euro and the currencies of the Member States adopting the euro, consolidated text (read on 26 December 2026)', url: 'https://eur-lex.europa.eu/eli/reg/1998/2866/2023-01-01' };
const EU_BG = { name: 'Council Regulation (EU) 2025/1409: conversion rate to the euro for Bulgaria, from 1 January 2026 (read on 26 December 2026)', url: 'https://eur-lex.europa.eu/eli/reg/2025/1409/oj' };
const BDE = { name: 'Banco de España: irrevocable exchange rates of the euro, table by country (read on 26 December 2026)', url: 'https://www.bde.es/wbe/en/sobre-banco/actividad-europea/eurosistema-sebc/historia-eurosistema/euro/tipos-irrevocables/' };
const EU_ROUND = { name: 'Council Regulation (EC) No 1103/97, Articles 4 and 5: conversion and rounding rules (read on 26 December 2026)', url: 'https://eur-lex.europa.eu/eli/reg/1997/1103/2001-01-01/eng' };
const INSEE = { name: 'INSEE: franc to euro converter, purchasing power of the euro and the franc (read on 26 December 2026)', url: 'https://www.insee.fr/en/information/2417794' };
const OS_CREDIT = { name: 'OpenStax, Principles of Finance, 19.2 What Is Trade Credit? (read on 26 December 2026)', url: 'https://openstax.org/books/principles-finance/pages/19-2-what-is-trade-credit' };
const ESTES = { name: 'Estes Express Lines: freight class and density calculator, density scale (read on 26 December 2026)', url: 'https://www.estes-express.com/ship/density-calculator' };
const ODFL = { name: 'Old Dominion Freight Line: NMFC class changes, 13 step density scale in force since 19 July 2025 (read on 26 December 2026)', url: 'https://www.odfl.com/us/en/resources/freight-knowledge/odfl-blog/nmfc-class-changes.html' };
const NIST = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };
const IANA = { name: 'IANA Time Zone Database', url: 'https://www.iana.org/time-zones' };
const CFR = { name: 'US Code of Federal Regulations, 29 CFR 785.48: use of time clocks and rounding (read on 26 December 2026)', url: 'https://www.ecfr.gov/current/title-29/subtitle-B/chapter-V/subchapter-B/part-785/subpart-D/section-785.48' };

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const common = { status: 'HOLD', researchDecision: 'ROUND_L_2026_12_26_MEASURED', riskClass: 'low', batch: 40, engineId: 'EVERYDAY', family: 'l1work', sourceIds: [], cta: 'work', cta2: 'areas' };
const stat = (path, format, label) => ({ path, format, label });

const CURRENCY_NAMES = {
  DEM: 'German mark (DEM)', FRF: 'French franc (FRF)', FRF1959: 'Old French franc, before 1960', ITL: 'Italian lira (ITL)',
  ESP: 'Spanish peseta (ESP)', ATS: 'Austrian schilling (ATS)', BEF: 'Belgian franc (BEF)', NLG: 'Dutch guilder (NLG)',
  PTE: 'Portuguese escudo (PTE)', IEP: 'Irish pound (IEP)', FIM: 'Finnish markka (FIM)', LUF: 'Luxembourg franc (LUF)',
  GRD: 'Greek drachma (GRD)', SIT: 'Slovenian tolar (SIT)', CYP: 'Cyprus pound (CYP)', MTL: 'Maltese lira (MTL)',
  SKK: 'Slovak koruna (SKK)', EEK: 'Estonian kroon (EEK)', LVL: 'Latvian lats (LVL)', LTL: 'Lithuanian litas (LTL)',
  HRK: 'Croatian kuna (HRK)', BGN: 'Bulgarian lev (BGN)',
};
const DAY_NAMES = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' };
const WEEK = ['mon', 'tue', 'wed', 'thu', 'fri'].map((day) => ({ day, start: '09:00', end: '17:30', breakMinutes: 30 }));

export function TOOLS(currency) {
  return [
    {
      ...common, id: 'LA001', slug: 'old-currency-to-euro-converter', fn: 'l1OldCurrency', category: 'finance',
      sources: [EU_RATES, EU_BG, BDE, EU_ROUND, INSEE],
      name: 'Old Currency to Euro Converter', line: 'Marks, francs, lire and pesetas at the official rate',
      title: 'Old Currency to Euro Converter: Marks, Francs, Lire | LIVDAR',
      description: 'Convert German marks, francs, lire, pesetas and 17 other currencies the euro replaced, both ways, at the fixed official rate, with old French francs too.',
      h1: 'Old currency to euro converter',
      intro: 'Pick the old currency and enter an amount from a contract, a price tag or a savings book. The rates were fixed for good when each country adopted the euro, so the result never changes.',
      terms: CURRENCY_NAMES,
      inputs: [
        f('amount', 'number', { label: 'Amount', default: 100, min: 0, max: 1e12 }),
        f('oldCurrency', 'select', { label: 'Old currency', default: 'DEM', options: opts(OLD_CURRENCIES.map((c) => [c, CURRENCY_NAMES[c]])) }),
        f('direction', 'select', { label: 'Convert', default: 'toEuro', options: opts([['toEuro', 'Old currency to euro'], ['fromEuro', 'Euro to old currency']]) }),
      ],
      output: {
        headline: stat('headline', 'numText', 'Converted amount'),
        stats: [stat('euro', 'numText', 'In euro'), stat('old', 'numText', 'In the old currency'), stat('rate', 'numText', 'Official rate'), stat('year', 'numText', 'Euro since')],
        table: { path: 'rows', columns: [{ path: 'currency', label: 'Currency', format: 'term' }, { path: 'amount', label: 'Same value', format: 'num2' }, { path: 'rate', label: 'Units per euro', format: 'numText' }, { path: 'year', label: 'Euro since', format: 'numText' }] },
      },
      answer: 'Divide the old amount by the official rate: 100 German marks / 1.95583 = 51.13 euro, 100 French francs / 6.55957 = 15.24 euro, 10,000 lire / 1,936.27 = 5.16 euro and 1,000 pesetas / 166.386 = 6.01 euro. To go back, multiply the euro by the same rate.',
      method: [
        'Euro = old amount / rate; old amount = euro x rate. The rate is the number of old units for one euro, set by regulation with six significant figures.',
        'The rate itself is never rounded and no inverse rate is used; only the result is rounded, to the nearest cent (Regulation 1103/97, Articles 4 and 5).',
        'Old French francs, in use until the end of 1959, are divided by 100 first: 100 old francs became one new franc on 1 January 1960, so one euro is 655.957 old francs.',
      ],
      limits: [
        'This is the face value at the fixed rate. It says nothing about what the money could buy then: for that you need a price index.',
        'Whether notes and coins can still be exchanged depends on the country. Some national central banks have closed the exchange; ask the central bank before you travel.',
      ],
      examples: [
        { id: 'marks', title: '100 German marks in euro', input: { amount: 100, oldCurrency: 'DEM', direction: 'toEuro' } },
        { id: 'francs', title: '1,000 French francs in euro', input: { amount: 1000, oldCurrency: 'FRF', direction: 'toEuro' } },
        { id: 'back', title: '50 euro in German marks', input: { amount: 50, oldCurrency: 'DEM', direction: 'fromEuro' } },
      ],
      related: ['currency-exchange-cost-calculator', 'inflation-calculator', 'money-counter'],
    },
    {
      ...common, id: 'LA002', slug: 'early-payment-discount-calculator', fn: 'l1EarlyPayment', category: 'finance', simulation: true,
      sources: [OS_CREDIT],
      name: 'Early Payment Discount Calculator', line: 'What 2/10 net 30 is worth, as a yearly rate',
      title: 'Early Payment Discount Calculator: 2/10 Net 30 | LIVDAR',
      description: 'Enter the invoice, the discount and both deadlines to see what to pay, what you save and the yearly rate of paying early, and compare it with a loan.',
      h1: 'Early payment discount calculator',
      intro: 'Terms such as 2/10 net 30 mean 2% off if you pay within 10 days, or the full amount within 30. Enter your terms to see whether paying early beats keeping the money, even if you have to borrow it.',
      inputs: [
        f('invoice', 'number', { label: 'Invoice amount', default: 1000, exclusiveMin: 0, max: 1e12 }),
        f('discount', 'number', { label: 'Discount for early payment', suffix: '%', default: 2, exclusiveMin: 0, max: 50 }),
        f('discountDays', 'integer', { label: 'Days to pay with the discount', default: 10, min: 0, max: 365, crossCheck: true }),
        f('netDays', 'integer', { label: 'Days to pay in full', default: 30, min: 1, max: 730, crossCheck: true, hint: 'Longer than the discount period' }),
        f('loanRate', 'number', { label: 'Your borrowing or overdraft rate, % a year', default: 10, min: 0, max: 100 }),
        f('basis', 'select', { label: 'Days in a year', default: '365', advanced: true, options: opts([['365', '365 days'], ['360', '360 days']]) }),
        currency(),
      ],
      output: {
        headline: stat('pay', 'money', 'Amount to pay early'),
        stats: [
          stat('saved', 'money', 'You save'), stat('simple', 'pct', 'Yearly rate of paying early'), stat('effective', 'pct', 'With compounding'),
          stat('days', 'days', 'Days you pay earlier'), stat('loanCost', 'money', 'Interest if you borrow for those days'), stat('net', 'moneySigned', 'Left after that interest'),
        ],
        table: { path: 'rows', columns: [{ path: 'discount', label: 'Discount (%)', format: 'int' }, { path: 'pay', label: 'To pay', format: 'money' }, { path: 'saved', label: 'Saved', format: 'money' }, { path: 'simple', label: 'Yearly rate', format: 'pct' }] },
      },
      answer: 'Yearly rate = discount / (100 - discount) x 365 / days paid earlier. With 2/10 net 30 on 1,000 you pay 980 and save 20 for paying 20 days sooner: 2 / 98 x 365 / 20 = 37.24% a year. If your overdraft costs less than that, taking the discount pays even with borrowed money.',
      method: [
        'Saving = invoice x discount / 100; amount to pay early = invoice - saving.',
        'Yearly rate = discount / (100 - discount) x days in a year / (full term - discount term). With a 360 day year the same terms give 36.73%.',
        'With compounding = (1 + discount / (100 - discount)) ^ (days in a year / days paid earlier) - 1.',
        'Interest if you borrow = amount to pay early x borrowing rate x days paid earlier / days in a year.',
      ],
      limits: [
        'The result assumes that you would otherwise pay on the last day of the full term and that the supplier accepts the discount on the whole invoice.',
        'If the invoice includes VAT or sales tax, a discount usually lowers the tax too; check how your accounts must show it.',
        'An illustration, not financial advice.',
      ],
      examples: [
        { id: 'classic', title: '2/10 net 30 on 1,000', input: { invoice: 1000, discount: 2, discountDays: 10, netDays: 30, loanRate: 10, basis: '365' } },
        { id: 'three', title: '3% in 14 days or 60 days net, on 5,000', input: { invoice: 5000, discount: 3, discountDays: 14, netDays: 60, loanRate: 10, basis: '365' } },
      ],
      related: ['discount-calculator', 'late-payment-interest-calculator', 'apr-apy-calculator'],
    },
    {
      ...common, id: 'LA003', slug: 'freight-class-calculator', fn: 'l1FreightClass', category: 'work',
      sources: [ESTES, ODFL, NIST],
      name: 'Freight Class Calculator', line: 'Density and US freight class of a shipment',
      title: 'Freight Class Calculator: Density and NMFC Class | LIVDAR',
      description: 'Enter the size and weight of each pallet to get the density in pounds per cubic foot and the freight class on the 13 step scale used since July 2025.',
      h1: 'Freight class calculator',
      intro: 'For less than truckload (LTL) freight in the United States. Measure each pallet or crate at its longest, widest and highest points, packaging and pallet included, and weigh it as it will ship.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'us', options: opts([['us', 'Inches and pounds'], ['metric', 'Centimetres and kilograms']]), presets: { us: { pieces: [{ count: 1, length: 48, width: 40, height: 48, weight: 500 }] }, metric: { pieces: [{ count: 1, length: 122, width: 102, height: 122, weight: 227 }] } } }),
        f('pieces', 'list', { label: 'Pallets or crates', wide: true, minItems: 1, maxItems: 20, default: [{ count: 1, length: 48, width: 40, height: 48, weight: 500 }], item: [
          f('count', 'integer', { label: 'How many', default: 1, min: 1, max: 1000 }),
          f('length', 'number', { label: 'Length (in or cm)', default: 48, exclusiveMin: 0, max: 5000 }),
          f('width', 'number', { label: 'Width (in or cm)', default: 40, exclusiveMin: 0, max: 5000 }),
          f('height', 'number', { label: 'Height (in or cm)', default: 48, exclusiveMin: 0, max: 5000 }),
          f('weight', 'number', { label: 'Weight each (lb or kg)', default: 500, exclusiveMin: 0, max: 100000 }),
        ] }),
      ],
      output: {
        headline: stat('class', 'text', 'Freight class by density'),
        stats: [
          stat('density', 'qty', 'Density'), stat('densityMetric', 'qty', 'Density, metric'), stat('weight', 'qty', 'Total weight'), stat('volume', 'qty', 'Total volume'),
          stat('nextClass', 'text', 'Next lower class'), stat('nextVolume', 'qty', 'Volume to reach it at this weight'),
        ],
        table: { path: 'rows', columns: [{ path: 'range', label: 'Density (lb/ft³)', format: 'text' }, { path: 'class', label: 'Class', format: 'text' }, { path: 'here', label: 'Yours', format: 'text' }] },
      },
      answer: 'Density = weight in pounds / volume in cubic feet, and the volume is length x width x height in inches / 1,728. A 48 x 40 x 48 in pallet of 500 lb fills 53.33 ft³, so its density is 9.38 lb/ft³ and it is class 100 (8 to under 10). A lower class means denser freight and usually a lower rate.',
      method: [
        'Volume in ft³ = length x width x height in inches / 1,728, added up over every piece. Centimetres are divided by 2.54 and kilograms by 0.45359237.',
        'Density = total weight / total volume. The class is the step of the scale that the density falls in: each step includes its lower limit.',
        'Volume to reach the next class = total weight / lower limit of the next step: the size to repack to if the weight stays the same.',
      ],
      limits: [
        'This is the general density scale in force since 19 July 2025 (NMFC Docket 2025-1). Some goods have their own item number with a fixed class or special handling, stowage or liability rules, which come first.',
        'The carrier can measure and reclassify the shipment. Confirm the item number and the class with the carrier before you book.',
      ],
      examples: [
        { id: 'pallet', title: 'One 48 x 40 x 48 in pallet, 500 lb', input: { unit: 'us', pieces: [{ count: 1, length: 48, width: 40, height: 48, weight: 500 }] } },
        { id: 'mixed', title: 'Two dense pallets and a light crate', input: { unit: 'us', pieces: [{ count: 2, length: 48, width: 40, height: 40, weight: 900 }, { count: 1, length: 60, width: 48, height: 60, weight: 200 }] } },
        { id: 'metric', title: 'One 120 x 100 x 110 cm pallet, 400 kg', input: { unit: 'metric', pieces: [{ count: 1, length: 120, width: 100, height: 110, weight: 400 }] } },
      ],
      related: ['dimensional-weight-calculator', 'pallet-calculator', 'container-loading-calculator'],
    },
    {
      ...common, id: 'LA004', slug: 'time-until-calculator', fn: 'l1TimeUntil', category: 'everyday', cta: 'areas', cta2: 'work',
      sources: [IANA],
      name: 'Time Until Calculator', line: 'Days, hours and minutes to a moment, or since it',
      title: 'Time Until Calculator: How Long Until or Since | LIVDAR',
      description: 'See how long until a date and time, or how long since one, in days, hours and minutes, with total hours, minutes and seconds and clock changes counted.',
      h1: 'Time until calculator',
      intro: 'Enter a date and a time, ahead or in the past. The count starts from now on your device; change it under Count from to measure between any two moments.',
      terms: { until: 'Still to come', since: 'Already past', now: 'The same moment' },
      inputs: [
        f('target', 'datetime-local', { label: 'Date and time', default: '@now+1' }),
        f('from', 'datetime-local', { label: 'Count from', default: '@nowExact', hint: 'Now, unless you change it' }),
        f('zone', 'zone', { label: 'Time zone', default: '@local', advanced: true }),
      ],
      output: {
        headline: stat('span', 'text', 'Time between'),
        stats: [
          stat('kind', 'term', 'That moment is'), stat('date', 'isoDate', 'Day'), stat('ymd', 'ymd', 'Years, months and days'), stat('weeks', 'weeksDays', 'Weeks and days'),
          stat('hours', 'num2', 'Total hours'), stat('minutes', 'int', 'Total minutes'), stat('seconds', 'int', 'Total seconds'),
        ],
      },
      answer: 'Count the whole days first, then the hours and minutes left over. From 9:00 on 1 March to 15:30 on 4 March is 3 days, 6 hours and 30 minutes, or 78.5 hours. For a time later today, subtract the clock times: at 10:15 there are 4 hours and 45 minutes until 3 pm (15:00).',
      method: [
        'Whole days are counted from clock time to the same clock time, then the remaining hours and minutes are added.',
        'Total hours, minutes and seconds are the time that really passes: a day on which the clocks change has 23 or 25 hours in most places that change them.',
        'Years and months go from day to same day; when a month is too short, its last day is used.',
      ],
      limits: [
        'The page works out the span when you open it or change a field; it does not tick like a timer.',
        'Dates from 1900 to 2200, to the minute, in one time zone. When the clocks go back an hour repeats, and the first one is used. For two places use the time zone converter.',
      ],
      examples: [
        { id: 'until', title: 'From 10:15 to 3 pm the same day', input: { target: '2027-03-01T15:00', from: '2027-03-01T10:15', zone: 'Europe/London' } },
        { id: 'since', title: 'Since midnight on 1 January 2000', input: { target: '2000-01-01T00:00', from: '2027-01-01T12:00', zone: 'Europe/London' } },
        { id: 'clocks', title: 'A weekend when the clocks go forward', input: { target: '2027-03-29T08:00', from: '2027-03-27T18:00', zone: 'Europe/London' } },
      ],
      related: ['days-between-dates-calculator', 'time-calculator', 'time-zone-converter'],
    },
    {
      ...common, id: 'LA005', slug: 'time-card-calculator', fn: 'l1TimeCard', category: 'work',
      sources: [CFR],
      name: 'Time Card Calculator', line: 'A whole week of shifts, breaks, overtime and pay',
      title: 'Time Card Calculator: Weekly Hours, Breaks and Pay | LIVDAR',
      description: 'Fill in when you clocked in and out each day to get the hours of the week in hours and decimals, less breaks, with rounding, overtime and gross pay.',
      h1: 'Time card calculator',
      intro: 'Add one line per shift with the times and the unpaid break. Days can differ, a day can have two shifts, and a shift can run past midnight. Add your hourly rate to see the gross pay.',
      terms: DAY_NAMES,
      inputs: [
        f('shifts', 'list', { label: 'Shifts', wide: true, minItems: 1, maxItems: 21, default: WEEK, item: [
          f('day', 'select', { label: 'Day', default: 'mon', options: opts(WEEKDAYS.map((d) => [d, DAY_NAMES[d]])) }),
          f('start', 'time', { label: 'In', default: '09:00' }),
          f('end', 'time', { label: 'Out', default: '17:30' }),
          f('breakMinutes', 'integer', { label: 'Break (min)', default: 30, min: 0, max: 720 }),
        ] }),
        f('rate', 'number', { label: 'Hourly rate', default: 20, min: 0, max: 1e7 }),
        f('overtimeAfter', 'number', { label: 'Overtime after, hours a week', default: 40, min: 0, max: 168 }),
        f('multiplier', 'number', { label: 'Overtime rate, times the normal rate', default: 1.5, min: 1, max: 5, step: 0.05 }),
        f('rounding', 'select', { label: 'Round clock times', default: '0', advanced: true, options: opts([['0', 'No rounding'], ['5', 'To the nearest 5 minutes'], ['6', 'To the nearest 6 minutes (tenth of an hour)'], ['15', 'To the nearest quarter of an hour']]) }),
        currency(),
      ],
      output: {
        headline: stat('total', 'minutesHM', 'Hours this week'),
        stats: [
          stat('decimal', 'decimalHours', 'In decimal hours'), stat('pay', 'money', 'Gross pay'), stat('regular', 'minutesHM', 'Normal hours'), stat('overtime', 'minutesHM', 'Overtime hours'),
          stat('regularPay', 'money', 'Normal pay'), stat('overtimePay', 'money', 'Overtime pay'), stat('breaks', 'minutesHM', 'Unpaid breaks'), stat('average', 'minutesHM', 'Average per shift'),
        ],
        table: { path: 'rows', columns: [{ path: 'day', label: 'Day', format: 'term' }, { path: 'start', label: 'In', format: 'text' }, { path: 'end', label: 'Out', format: 'text' }, { path: 'breakMinutes', label: 'Break (min)', format: 'int' }, { path: 'worked', label: 'Worked', format: 'minutesHM' }, { path: 'decimal', label: 'Decimal', format: 'num2' }] },
      },
      answer: 'For each shift subtract the start from the end and take off the unpaid break, then add the week up. 9:00 to 17:30 with a 30 minute break is 8 hours, so five such days make 40 hours. For pay turn minutes into decimals: 7 hours 45 minutes is 7.75 hours, and at 20 an hour that is 155.',
      method: [
        'Worked time = out - in - unpaid break. A time out earlier than the time in belongs to the next day.',
        'With rounding, each clock time goes to the nearest 5, 6 or 15 minutes before the subtraction; the break is kept as entered.',
        'Hours above the weekly limit are overtime. Gross pay = normal hours x rate + overtime hours x rate x overtime factor.',
      ],
      limits: [
        'Overtime rules differ by country, state and contract: some count daily hours, Sundays or nights. Here overtime starts only from the weekly limit you enter.',
        'In the United States rounding is accepted only if it does not underpay over time (29 CFR 785.48). Elsewhere exact times may be required.',
        'Gross pay before tax and other deductions. What you enter stays in your browser.',
      ],
      examples: [
        { id: 'week', title: 'Five days, 9:00 to 17:30', input: { shifts: WEEK, rate: 20, overtimeAfter: 40, multiplier: 1.5, rounding: '0' } },
        { id: 'overtime', title: 'A long week with overtime', input: { shifts: [...WEEK.map((s) => ({ ...s, end: '18:15' })), { day: 'sat', start: '08:00', end: '12:00', breakMinutes: 0 }], rate: 20, overtimeAfter: 40, multiplier: 1.5, rounding: '0' } },
        { id: 'night', title: 'Three night shifts', input: { shifts: ['mon', 'wed', 'fri'].map((day) => ({ day, start: '22:00', end: '06:00', breakMinutes: 45 })), rate: 18, overtimeAfter: 40, multiplier: 1.5, rounding: '0' } },
      ],
      related: ['work-hours-calculator', 'overtime-calculator', 'decimal-hours-converter'],
    },
  ];
}

export const ART = {
  'old-currency-to-euro-converter': ['old banknotes and coins becoming euro', 'a small clay chest with worn clay coins of different sizes on one side and a neat stack of clay euro coins on the other'],
  'early-payment-discount-calculator': ['a discount for paying an invoice early', 'a clay invoice with a cut corner beside a clay calendar with an early day marked and a few clay coins'],
  'freight-class-calculator': ['measuring and weighing a pallet of freight', 'a clay pallet stacked with clay boxes on a floor scale with a clay tape measure along one side'],
  'time-until-calculator': ['the time left until an appointment', 'a clay desk calendar with one day circled beside a round clay clock and a small clay hourglass'],
  'time-card-calculator': ['a week of clocked hours', 'a clay wall clock above a clay card with seven rows and a small clay pen'],
};
