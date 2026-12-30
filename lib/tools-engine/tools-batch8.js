// Batch 8 of the Universal Tools Engine registry: shopping and housing tools
// found by the competitor discovery of 2026-12-17 (round B) and kept by the
// strategic relevance review (International Shopping, Housing and
// Relocation, Lifestyle and Travel). Ids use the G prefix.
//
// The measured evidence and the 8 criteria review are in the private
// seo-data repository; no figure is repeated here (this repository is
// public). Each tool computes in the page with no data source (engine group
// EVERYDAY). Every entry is HOLD until the owner approves it.

import { schemaField as f } from './core.js';
import { MONEY_MAX } from './families/money-max.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const base = (o) => ({
  status: 'HOLD', researchDecision: 'DISCOVERY_2026_12_17_B_MEASURED', riskClass: 'low', batch: 8,
  engineId: 'EVERYDAY', sourceIds: [], sources: [],
  ...o,
});

export function batch8Tools(currency) {
  return [
    base({
      id: 'G0001', category: 'everyday', family: 'shopping', slug: 'discount-calculator', fn: 'discount',
      name: 'Discount Calculator', line: 'Sale price, savings and stacked discounts',
      title: 'Discount Calculator: Sale Price, % Off and Extra Discounts | LIVDAR',
      description: 'The price after a percentage off, the amount you save, and what an extra discount on the sale price really adds up to, with a table of common discounts.',
      h1: 'Discount calculator',
      intro: 'Enter the original price and the discount; add an extra discount if the sale has one.',
      inputs: [
        // Solving backwards: the original price from the sale price, or the discount from both prices.
        f('mode', 'select', { label: 'Find', default: 'final', options: opts([['final', 'The price after the discount'], ['original', 'The original price, from the sale price'], ['pct', 'The discount, from the two prices']]) }),
        f('price', 'number', { label: 'Original price', default: 80, min: 0, max: MONEY_MAX, showWhen: { field: 'mode', in: ['final', 'pct'] } }),
        f('salePrice', 'number', { label: 'Sale price', default: 56, min: 0, max: MONEY_MAX, showWhen: { field: 'mode', in: ['original', 'pct'] } }),
        f('pct', 'number', { label: 'Discount', suffix: '% off', default: 30, min: 0, max: 100, showWhen: { field: 'mode', in: ['final', 'original'] } }),
        f('extraPct', 'number', { label: 'Extra discount on the sale price', suffix: '% off', default: 0, min: 0, max: 100, showWhen: { field: 'mode', in: ['final', 'original'] } }),
        currency(),
      ],
      output: {
        headline: { path: 'final', format: 'money', label: 'You pay' },
        headlineBy: { field: 'mode', stats: { original: 'original', pct: 'effectivePct' } },
        stats: [{ path: 'original', format: 'money', label: 'Original price' }, { path: 'saved', format: 'money', label: 'You save' }, { path: 'effectivePct', format: 'pct', label: 'Total discount' }, { path: 'afterFirst', format: 'money', label: 'Price after the first discount' }],
        table: { path: 'table', columns: [{ path: 'pct', label: '% off', format: 'int' }, { path: 'price', label: 'Price', format: 'money' }, { path: 'saved', label: 'Saving', format: 'money' }] },
      },
      answer: 'To take a percentage off a price, multiply the price by (1 - discount / 100): 30% off 80 is 80 x 0.7 = 56, a saving of 24. Two discounts in a row do not add up: 30% off and then an extra 20% off leaves 0.7 x 0.8 = 56% of the price, a total discount of 44%, not 50%.',
      method: ['Sale price = price x (1 - discount / 100).', 'An extra discount applies to the sale price: final = price x (1 - first / 100) x (1 - extra / 100).', 'Total discount = (price - final) / price x 100.', 'Backwards: original price = sale price / ((1 - first / 100) x (1 - extra / 100)), so 56 after 30% off was 80; the discount from two prices is (original - sale price) / original x 100.'],
      limits: ['Sales tax or VAT is not added or removed: in most of Europe shelf prices include VAT, in the US and Canada tax is added at the till. Use the sales tax calculator for that step.', 'Some shops round each line or apply a discount before a coupon in another order; the result can then differ by a cent.'],
      examples: [{ id: 'sale', title: '30% off 80', input: { price: 80, pct: 30, extraPct: 0 } }, { id: 'stack', title: '30% off, then an extra 20% off', input: { price: 80, pct: 30, extraPct: 20 } }],
      cta: 'stay', cta2: 'areas', related: ['percentage-calculator', 'sales-tax-vat-calculator', 'vat-refund-calculator'],
    }),
    base({
      id: 'G0002', category: 'everyday', family: 'shopping', slug: 'shoe-size-converter', fn: 'shoeSize',
      name: 'Shoe Size Converter', line: 'EU, UK, US and Japanese shoe sizes',
      title: 'Shoe Size Converter: EU, UK, US and Japan Sizes | LIVDAR',
      description: 'Convert a shoe size between EU, UK, US men\'s, US women\'s and Japanese (cm) sizes, or from your foot length, with the sizes either side to try.',
      h1: 'Shoe size converter',
      intro: 'Pick the size system you know, enter your size, and see it in every other system.',
      inputs: [
        f('system', 'select', { label: 'I know my size in', default: 'eu', options: opts([['eu', 'EU'], ['uk', 'UK'], ['usM', 'US men'], ['usW', 'US women'], ['jp', 'Japan (cm)'], ['footCm', 'Foot length (cm)']]) }),
        f('size', 'number', { label: 'Size', default: 42, min: 1, max: 60 }),
      ],
      output: {
        headline: { path: 'eu', format: 'num1', label: 'EU size' },
        stats: [{ path: 'uk', format: 'num1', label: 'UK size' }, { path: 'usM', format: 'num1', label: 'US men' }, { path: 'usW', format: 'num1', label: 'US women' }, { path: 'jp', format: 'num1', label: 'Japan (cm)' }, { path: 'footCm', format: 'num1', label: 'Foot length (cm)' }],
        table: { path: 'table', columns: [{ path: 'footCm', label: 'Foot (cm)', format: 'num1' }, { path: 'eu', label: 'EU', format: 'num1' }, { path: 'uk', label: 'UK', format: 'num1' }, { path: 'usM', label: 'US men', format: 'num1' }, { path: 'usW', label: 'US women', format: 'num1' }, { path: 'jp', label: 'Japan', format: 'num1' }] },
      },
      answer: 'Shoe sizes come from the length of the shoe last. An EU size counts Paris points of 2/3 cm, UK and US sizes count barleycorns of 1/3 inch, and Japan uses the foot length in centimetres. A 26 cm foot is about EU 41.5, UK 7.5, US men 8.5 and US women 10.',
      method: ['Foot length to last length: add about 1.5 cm, the allowance most size charts use.', 'EU = 1.5 x last length in cm (Paris point); UK adult = 3 x last length in inches - 25; US men = UK + 1; US women = US men + 1.5.', 'Japan and Mondopoint (ISO 9407) = foot length in cm. Results are rounded to the nearest half size.'],
      limits: ['These are the standard conversions; brands and countries differ by up to one size, and some brands use their own charts. Check the brand\'s chart when one exists.', 'Adult sizes only: children\'s UK and US sizes count from a different starting point.'],
      examples: [{ id: 'eu42', title: 'EU 42', input: { system: 'eu', size: 42 } }, { id: 'usw8', title: 'US women 8', input: { system: 'usW', size: 8 } }, { id: 'foot', title: 'A 24.5 cm foot', input: { system: 'footCm', size: 24.5 } }],
      cta: 'stay', cta2: 'walkingTour', related: ['discount-calculator', 'sales-tax-vat-calculator', 'vat-refund-calculator'],
    }),
    base({
      id: 'G0003', category: 'relocation', family: 'housing', slug: 'prorated-rent-calculator', fn: 'proratedRent',
      name: 'Prorated Rent Calculator', line: 'Rent for part of a month at move in or move out',
      title: 'Prorated Rent Calculator: Rent for a Partial Month | LIVDAR',
      description: 'Work out the rent for part of a month when you move in or out mid month, by the actual days in the month, a 30 day month or a 365 day year.',
      h1: 'Prorated rent calculator',
      intro: 'Enter the monthly rent and the move date, then pick the method your lease uses.',
      inputs: [
        f('rent', 'number', { label: 'Monthly rent', default: 1200, exclusiveMin: 0, max: MONEY_MAX }),
        f('mode', 'select', { label: 'I am', default: 'moveIn', options: opts([['moveIn', 'Moving in (pay from this day)'], ['moveOut', 'Moving out (pay up to this day)']]) }),
        f('date', 'date', { label: 'Move date', default: '@today' }),
        f('method', 'select', { label: 'Method', default: 'actual', options: opts([['actual', 'Actual days in the month'], ['banker', '30 day month'], ['yearly', 'Yearly rent over 365 days']]) }),
        currency(),
      ],
      output: {
        headline: { path: 'amount', format: 'money', label: 'Rent for those days' },
        stats: [{ path: 'days', format: 'days', label: 'Days charged' }, { path: 'daysInMonth', format: 'days', label: 'Days in the month' }, { path: 'daily', format: 'money', label: 'Daily rent' }],
        table: { path: 'compare', columns: [{ path: 'method', label: 'Method', format: 'term' }, { path: 'daily', label: 'Daily rent', format: 'money' }, { path: 'amount', label: 'Rent for those days', format: 'money' }] },
      },
      terms: { actual: 'Actual days in the month', banker: '30 day month', yearly: 'Yearly rent over 365 days' },
      answer: 'Prorated rent is the monthly rent divided by the days in the month, times the days you live there. Moving in on 20 February 2026 with a rent of 1,200 means 9 days of a 28 day month: 1,200 / 28 x 9 = 385.71. A 30 day month or a 365 day year gives a slightly different figure, so the lease decides.',
      method: ['Moving in: the days from the move date to the end of the month, both included. Moving out: the days from the 1st to the move date, both included.', 'Daily rent: rent / days in that month (actual), rent / 30 (30 day month) or rent x 12 / 365 (yearly).', 'Prorated rent = daily rent x days, never more than one month of rent.'],
      limits: ['The lease and local law decide whether rent is prorated at all, and by which method; some leases charge the whole first month.', 'Deposits, fees and utilities are not included.'],
      examples: [{ id: 'feb', title: 'Moving in on 20 February 2026', input: { rent: 1200, mode: 'moveIn', date: '2026-02-20', method: 'actual' } }, { id: 'out', title: 'Moving out on 10 March 2026, 30 day month', input: { rent: 950, mode: 'moveOut', date: '2026-03-10', method: 'banker' } }],
      cta: 'move', cta2: 'areas', related: ['move-in-cost-calculator', 'rent-increase-calculator', 'rent-split-calculator'],
    }),
    base({
      id: 'G0004', category: 'travel', family: 'time', slug: 'sleep-cycle-calculator', fn: 'sleepCycles',
      name: 'Sleep Cycle Calculator', line: 'When to go to bed, or when to wake up',
      title: 'Sleep Cycle Calculator: Best Time to Sleep or Wake Up | LIVDAR',
      description: 'Find bedtimes that end on a full sleep cycle for the time you need to wake up, or wake up times for when you go to bed, such as before an early flight.',
      h1: 'Sleep cycle calculator',
      intro: 'Pick whether you know your wake up time or your bedtime, and enter it.',
      inputs: [
        f('mode', 'select', { label: 'I know', default: 'wakeAt', options: opts([['wakeAt', 'When I need to wake up'], ['sleepAt', 'When I go to bed']]) }),
        f('time', 'time', { label: 'Time', default: '06:30' }),
        f('fallAsleepMin', 'integer', { label: 'Minutes to fall asleep', default: 15, min: 0, max: 90, advanced: true }),
        f('cycleMin', 'integer', { label: 'Length of one cycle', suffix: 'minutes', default: 90, min: 70, max: 120, advanced: true }),
      ],
      output: {
        headline: { path: 'best', format: 'text', label: 'Suggested time (5 cycles)' },
        stats: [{ path: 'bestHours', format: 'num1', label: 'Hours of sleep' }],
        table: { path: 'rows', columns: [{ path: 'cycles', label: 'Cycles', format: 'int' }, { path: 'hours', label: 'Hours of sleep', format: 'num1' }, { path: 'time', label: 'Time' }] },
      },
      answer: 'Sleep runs in cycles of about 90 minutes. Waking at the end of a cycle, rather than in deep sleep, usually feels easier. To wake at 06:30 after five cycles (7.5 hours) and about 15 minutes to fall asleep, go to bed at 22:45; six cycles mean 21:15, four cycles 00:15.',
      method: ['Bedtime = wake up time - (cycles x cycle length) - time to fall asleep.', 'Wake up time = bedtime + time to fall asleep + cycles x cycle length.', 'Cycles of 90 minutes and 15 minutes to fall asleep are averages; both can be changed under More options.'],
      limits: ['Not medical advice: cycle length varies from person to person and night to night. Most adults need 7 to 9 hours; see a doctor about lasting sleep problems.', 'Across time zones, set the times in the zone where you sleep; the body clock takes a few days to adjust.'],
      examples: [{ id: 'wake', title: 'Wake up at 06:30', input: { mode: 'wakeAt', time: '06:30' } }, { id: 'flight', title: 'Wake up at 04:00 for an early flight', input: { mode: 'wakeAt', time: '04:00' } }, { id: 'bed', title: 'Going to bed at 23:00', input: { mode: 'sleepAt', time: '23:00' } }],
      cta: 'pulse', cta2: 'walkingTour', related: ['time-zone-converter', 'flight-arrival-time-calculator', 'week-number'],
    }),
  ];
}
