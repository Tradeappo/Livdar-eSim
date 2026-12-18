// Batch 10 of the Universal Tools Engine registry: time, running and housing
// tools from discovery round C (2026-12-18), chosen where demand measured in
// round B (2026-12-17) meets a LIVDAR vertical (Time and travel planning,
// Lifestyle and Experiences, Housing and Relocation). Ids use the I prefix.
//
// The measured evidence and the 8 criteria review are in the private
// seo-data repository; no figure is repeated here (this repository is
// public). Each tool computes in the page with no data source (engine group
// EVERYDAY). Every entry is HOLD until the owner approves it.

import { schemaField as f } from './core.js';
import { MONEY_MAX } from './families/money-max.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const base = (o) => ({
  status: 'HOLD', researchDecision: 'DISCOVERY_2026_12_18_C_MEASURED_B', riskClass: 'low', batch: 10,
  engineId: 'EVERYDAY', sourceIds: [], sources: [],
  ...o,
});

export function batch10Tools(currency) {
  return [
    base({
      id: 'I0001', category: 'everyday', family: 'time', slug: 'time-calculator', fn: 'timeCalc',
      name: 'Time Calculator', line: 'Add or subtract hours, minutes and seconds',
      title: 'Time Calculator: Add and Subtract Hours and Minutes | LIVDAR',
      description: 'Add or subtract durations in hours, minutes and seconds, such as two flight legs or a run and a rest, and see the total in hours, minutes and decimal hours.',
      h1: 'Time calculator',
      intro: 'Type two durations as 2:45:30, 1:30 or 1h 30m, and choose whether to add or subtract them.',
      inputs: [
        f('a', 'text', { label: 'First duration', default: '2:45:30', maxLength: 30 }),
        f('op', 'select', { label: 'Operation', default: 'add', options: opts([['add', 'Add (+)'], ['subtract', 'Subtract (-)']]) }),
        f('b', 'text', { label: 'Second duration', default: '1:20', maxLength: 30 }),
      ],
      output: {
        headline: { path: 'result', format: 'text', label: 'Result (h:mm:ss)' },
        stats: [{ path: 'hours', format: 'num2', label: 'Decimal hours' }, { path: 'minutes', format: 'num2', label: 'Total minutes' }, { path: 'seconds', format: 'int', label: 'Total seconds' }],
      },
      answer: 'To add durations, add the seconds, minutes and hours separately and carry every 60 seconds to a minute and every 60 minutes to an hour. 2 hours 45 minutes 30 seconds plus 1 hour 20 minutes is 4 hours 5 minutes 30 seconds, or 4.09 decimal hours. Subtracting works the same way, borrowing 60 when needed.',
      method: ['Each duration is turned into seconds: hours x 3600 + minutes x 60 + seconds. A bare number is hours (1.5 = 1 hour 30 minutes); two parts such as 1:30 are hours and minutes.', 'The seconds are added or subtracted, then written back as hours, minutes and seconds.', 'Decimal hours = seconds / 3600, which is what timesheets and invoices usually need.'],
      limits: ['Durations only: to count the time between two clock times use the work hours calculator, and across time zones the time zone converter.', 'A negative result means the second duration is longer than the first.'],
      examples: [{ id: 'legs', title: 'Two flight legs: 2:45 + 7:50', input: { a: '2:45', op: 'add', b: '7:50' } }, { id: 'sub', title: '8 hours minus 1h 15m', input: { a: '8', op: 'subtract', b: '1h 15m' } }],
      cta: 'pulse', cta2: 'work', related: ['work-hours-calculator', 'total-travel-time-calculator', 'time-zone-converter'],
    }),
    base({
      id: 'I0002', category: 'travel', family: 'time', slug: 'military-time-converter', fn: 'clock24',
      name: '24-Hour Clock Converter', line: 'Military time, 24 hour and 12 hour AM/PM',
      title: 'Military Time Converter: 24-Hour to 12-Hour Clock | LIVDAR',
      description: 'Convert between the 24 hour clock (military time) and the 12 hour AM and PM clock, with a full chart, for timetables, flights and bookings abroad.',
      h1: '24-hour clock and military time converter',
      intro: 'Pick a time; it is shown on the 24 hour clock, in military time and on the 12 hour clock.',
      inputs: [f('time', 'time', { label: 'Time', default: '17:30' })],
      output: {
        headline: { path: 'h12', format: 'text', label: '12 hour clock' },
        stats: [{ path: 'h24', format: 'text', label: '24 hour clock' }, { path: 'military', format: 'text', label: 'Military time' }],
        table: { path: 'table', columns: [{ path: 'h24', label: '24 hour' }, { path: 'military', label: 'Military' }, { path: 'h12', label: '12 hour' }] },
      },
      answer: 'On the 24 hour clock the hours run from 00 to 23. For times from 13:00 on, subtract 12 and add PM: 17:30 is 5:30 PM, written 1730 in military time and said "seventeen thirty". Midnight is 00:00 (12:00 AM) and noon is 12:00 (12:00 PM). Most of Europe and Asia, and every airline and train timetable, use the 24 hour clock.',
      method: ['12 hour = the 24 hour hour minus 12 from 13:00 to 23:59, plus PM; 01:00 to 11:59 keep their number, plus AM.', '00:00 to 00:59 are 12:00 to 12:59 AM; 12:00 to 12:59 are 12:00 to 12:59 PM.', 'Military time drops the colon and keeps the leading zero: 07:05 is 0705.'],
      limits: ['Times only, in the same time zone: for another zone use the time zone converter.'],
      examples: [{ id: 'pm', title: '17:30', input: { time: '17:30' } }, { id: 'night', title: '00:45', input: { time: '00:45' } }],
      cta: 'pulse', cta2: 'walkingTour', related: ['time-zone-converter', 'flight-arrival-time-calculator', 'time-calculator'],
    }),
    base({
      id: 'I0003', category: 'travel', family: 'outdoors', slug: 'pace-calculator', fn: 'runPace',
      name: 'Pace Calculator', line: 'Running pace, speed and race time predictions',
      title: 'Pace Calculator: Running Pace per km and Mile | LIVDAR',
      description: 'Running pace per kilometre and per mile and your speed from a distance and a time, with the same pace over 5K, 10K, half and full marathon and a Riegel prediction.',
      h1: 'Running pace calculator',
      intro: 'Enter the distance you ran and your time as h:mm:ss or mm:ss.',
      inputs: [
        f('distance', 'number', { label: 'Distance', default: 10, exclusiveMin: 0, max: 1000 }),
        f('unit', 'select', { label: 'Unit', default: 'km', options: opts([['km', 'Kilometres'], ['mi', 'Miles']]) }),
        f('time', 'text', { label: 'Time', default: '50:00', maxLength: 20 }),
      ],
      output: {
        headline: { path: 'paceKm', format: 'text', label: 'Pace per km' },
        stats: [{ path: 'paceMi', format: 'text', label: 'Pace per mile' }, { path: 'kmh', format: 'num2', label: 'Speed (km/h)' }, { path: 'mph', format: 'num2', label: 'Speed (mph)' }],
        table: { path: 'races', columns: [{ path: 'race', label: 'Race', format: 'term' }, { path: 'samePace', label: 'At this pace' }, { path: 'riegel', label: 'Predicted (Riegel)' }] },
      },
      terms: { '5k': '5K', '10k': '10K', half: 'Half marathon', marathon: 'Marathon' },
      answer: 'Pace is time divided by distance. 10 km in 50 minutes is a pace of 5:00 per kilometre, 8:03 per mile, or 12 km/h. At that pace a half marathon takes 1:45:29, but most runners slow down over longer races: Riegel\'s formula, time x (new distance / old distance)^1.06, predicts about 1:50:19.',
      method: ['Pace = time / distance; speed = distance / time. 1 mile = 1.609344 km.', 'Same pace: pace x race distance (5 km, 10 km, 21.0975 km, 42.195 km).', 'Riegel prediction (1981): T2 = T1 x (D2 / D1)^1.06, a widely used estimate for trained runners.'],
      limits: ['Predictions assume similar training, terrain and weather; heat, hills and altitude slow most runners.', 'Two part times such as 50:00 are minutes and seconds; write hours as 1:05:00.'],
      examples: [{ id: '10k', title: '10 km in 50:00', input: { distance: 10, unit: 'km', time: '50:00' } }, { id: 'mara', title: 'Marathon in 3:59:59', input: { distance: 26.2188, unit: 'mi', time: '3:59:59' } }],
      cta: 'walkingTour', cta2: 'pulse', related: ['walking-time-calculator', 'cycling-time-calculator', 'hiking-time-calculator'],
    }),
    base({
      id: 'I0004', category: 'relocation', family: 'housing', slug: 'home-affordability-calculator', simulation: true, fn: 'homeAffordability',
      name: 'Home Affordability Calculator', line: 'How much house you can afford on your income',
      title: 'Home Affordability Calculator: How Much House Can I Afford | LIVDAR',
      description: 'Estimate the home price you can afford from your income, debts, down payment and mortgage rate, using the 28% and 36% debt to income guidelines.',
      h1: 'How much house can I afford?',
      intro: 'Enter your yearly gross income, monthly debt payments, down payment and the mortgage rate and term.',
      inputs: [
        f('income', 'number', { label: 'Gross income per year', default: 90000, exclusiveMin: 0, max: MONEY_MAX }),
        f('debts', 'number', { label: 'Other debt payments per month', default: 400, min: 0, max: MONEY_MAX }),
        f('down', 'number', { label: 'Down payment', default: 40000, min: 0, max: MONEY_MAX }),
        f('ratePct', 'number', { label: 'Mortgage rate', suffix: '% a year', default: 6.5, min: 0, max: 30 }),
        f('years', 'number', { label: 'Term', suffix: 'years', default: 30, min: 5, max: 40 }),
        f('taxInsPct', 'number', { label: 'Property tax and insurance', suffix: '% of the price a year', default: 1.5, min: 0, max: 10, advanced: true }),
        f('frontPct', 'number', { label: 'Housing limit', suffix: '% of income', default: 28, min: 5, max: 60, advanced: true }),
        f('backPct', 'number', { label: 'All debts limit', suffix: '% of income', default: 36, min: 5, max: 70, advanced: true }),
        currency(),
      ],
      output: {
        headline: { path: 'price', format: 'money', label: 'Home price you can afford' },
        stats: [{ path: 'loan', format: 'money', label: 'Mortgage amount' }, { path: 'payment', format: 'money', label: 'Monthly housing payment' }, { path: 'principalInterest', format: 'money', label: 'Principal and interest' }, { path: 'taxIns', format: 'money', label: 'Property tax and insurance' }],
        table: { path: 'table', columns: [{ path: 'ratePct', label: 'Rate (%)', format: 'num2' }, { path: 'price', label: 'Affordable price', format: 'money' }] },
      },
      answer: 'Lenders in the US usually keep the housing payment (mortgage, property tax and insurance) under 28% of gross monthly income and all debts under 36%. On 90,000 a year with 400 a month of other debts, the limit is 2,100 a month; with 40,000 down at 6.5% over 30 years and 1.5% a year for tax and insurance, that buys about 310,800. This is a simulation on the figures you enter, not a loan offer.',
      method: ['Monthly budget = the lower of income / 12 x housing limit and income / 12 x all debts limit - other debts.', 'Loan L solves budget = L x a + (L + down) x t, with a = r / (1 - (1 + r)^-n) the monthly mortgage factor and t the yearly tax and insurance share / 12.', 'Price = loan + down payment. The table repeats the calculation 1 point either side of the rate.'],
      limits: ['A simulation on the figures you enter: not a loan offer, financial advice or an official rate.', 'The 28% and 36% limits are a US guideline; in Europe many lenders cap all repayments at about a third of net income (in France 35% including insurance). Closing costs, HOA or service charges and mortgage insurance are not included.'],
      examples: [{ id: 'us', title: '90,000 income, 40,000 down, 6.5%', input: { income: 90000, debts: 400, down: 40000, ratePct: 6.5, years: 30 } }, { id: 'eu', title: '60,000 income, 35% limit, 3.5% over 25 years', input: { income: 60000, debts: 0, down: 50000, ratePct: 3.5, years: 25, frontPct: 35, backPct: 35, taxInsPct: 0.5 } }],
      cta: 'move', cta2: 'areas', related: ['mortgage-calculator', 'rent-vs-buy-calculator', 'move-in-cost-calculator'],
    }),
  ];
}
