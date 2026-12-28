// Batch 9 of the Universal Tools Engine registry: international sizing and
// personal finance tools from the validated build set of the 2026-12-17
// discovery (round B), kept by the strategic relevance review (International
// Shopping, Personal Finance). Ids use the H prefix.
//
// The measured evidence and the 8 criteria review are in the private
// seo-data repository; no figure is repeated here (this repository is
// public). Each tool computes in the page with no data source (engine group
// EVERYDAY). Every entry is HOLD until the owner approves it.

import { schemaField as f } from './core.js';
import { MONEY_MAX } from './families/money-max.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const base = (o) => ({
  status: 'HOLD', researchDecision: 'DISCOVERY_2026_12_17_B_MEASURED', riskClass: 'low', batch: 9,
  engineId: 'EVERYDAY', sourceIds: [], sources: [],
  ...o,
});

export function batch9Tools(currency) {
  return [
    base({
      id: 'H0001', category: 'everyday', family: 'shopping', slug: 'bra-size-calculator', fn: 'braSize',
      name: 'Bra Size Calculator', line: 'Your size from two measurements, in EU, UK, US, FR, IT and AU',
      title: 'Bra Size Calculator: EU, UK, US, FR and IT Sizes | LIVDAR',
      description: 'Find your bra size from your underbust and bust measurements, with the same size in EU, UK, US, French, Italian and Australian sizes and the sister sizes to try.',
      h1: 'Bra size calculator',
      intro: 'Measure snugly under the bust and loosely around the fullest part of the bust, then enter both.',
      inputs: [
        f('unit', 'select', { label: 'Unit', default: 'cm', options: opts([['cm', 'Centimetres'], ['in', 'Inches']]) }),
        f('underbust', 'number', { label: 'Underbust', default: 73, min: 20, max: 140 }),
        f('bust', 'number', { label: 'Bust', default: 89, min: 20, max: 180 }),
      ],
      output: {
        headline: { path: 'eu', format: 'text', label: 'EU size' },
        stats: [{ path: 'uk', format: 'text', label: 'UK' }, { path: 'us', format: 'text', label: 'US' }, { path: 'fr', format: 'text', label: 'France, Spain, Belgium' }, { path: 'it', format: 'text', label: 'Italy' }, { path: 'au', format: 'text', label: 'Australia, New Zealand' }],
        table: { path: 'sisters', columns: [{ path: 'eu', label: 'Sister size EU' }, { path: 'uk', label: 'UK' }, { path: 'us', label: 'US' }] },
      },
      answer: 'A bra size is a band and a cup. Under the European standard (EN 13402-3) the band is your underbust in centimetres rounded to the nearest 5, and the cup is the difference between bust and underbust: 12 to 14 cm is an A, and each further 2 cm is one cup up. An underbust of 73 cm and a bust of 89 cm (16 cm more) make an EU 75C, labelled 34C in the UK and US, 90C in France and 2C in Italy.',
      method: ['EU band = underbust in cm rounded to the nearest 5; cup from bust minus underbust: AA 10 to 12 cm, A 12 to 14 cm, B 14 to 16 cm, and so on, 2 cm a cup (EN 13402-3).', 'Other systems follow the labels brands print next to the EU size: UK and US band = EU band x 0.4 + 4 (EU 75 = 34), France, Spain and Belgium = EU + 15, Italy 1 = EU 70, Australia = UK band - 22.', 'Cup letters after D differ: EU E = UK DD = US DD (E); EU F = UK E = US DDD (F). Sister sizes go one band down and one cup up, or the reverse, and hold about the same volume.'],
      limits: ['A starting point, not a fitting: brands and styles fit differently, and a tape measure held a little tighter or looser moves the result. Try the sister sizes too.', 'Some US fitting guides measure the band in inches without adding to it, which gives a band one or two sizes smaller than the label conversion used here.'],
      examples: [{ id: 'cm', title: 'Underbust 73 cm, bust 89 cm', input: { unit: 'cm', underbust: 73, bust: 89 } }, { id: 'in', title: 'Underbust 31 in, bust 36 in', input: { unit: 'in', underbust: 31, bust: 36 } }],
      cta: 'stay', cta2: 'walkingTour', related: ['shoe-size-converter', 'discount-calculator', 'vat-refund-calculator'],
    }),
    base({
      id: 'H0002', category: 'work', family: 'pay', slug: 'roi-calculator', simulation: true, fn: 'roi',
      name: 'ROI Calculator', line: 'Return on investment and the annualized return',
      title: 'ROI Calculator: Return on Investment and Annual Return | LIVDAR',
      description: 'Work out the return on an investment from what you put in and what you got back: the gain, the ROI percentage and, with the number of years, the annualized return.',
      h1: 'ROI calculator',
      intro: 'Enter what you invested and what it is worth now or what you got back; add the years held for the yearly rate.',
      inputs: [
        f('invested', 'number', { label: 'Amount invested', default: 10000, exclusiveMin: 0, max: 1e12 }),
        f('returned', 'number', { label: 'Value now or amount returned', default: 15000, min: 0, max: 1e13 }),
        f('years', 'number', { label: 'Years held', suffix: 'years', default: 5, min: 0, max: 100 }),
        currency(),
      ],
      output: {
        headline: { path: 'roiPct', format: 'pct', label: 'Return on investment' },
        stats: [{ path: 'gain', format: 'money', label: 'Gain or loss' }, { path: 'cagrPct', format: 'pct', label: 'Annualized return (CAGR)' }, { path: 'multiple', format: 'num2', label: 'Times the money invested' }],
        bars: { path: 'bars', label: 'Value at the end of each year at that annual rate', format: 'money' },
      },
      answer: 'Return on investment (ROI) is the gain divided by the amount invested: (value now - invested) / invested x 100. 10,000 that grew to 15,000 is a 50% ROI. Over 5 years that is an annualized return (CAGR) of (15,000 / 10,000)^(1/5) - 1, about 8.45% a year, which is what lets you compare investments held for different lengths of time. This is a calculation on the figures you enter, not a forecast or financial advice.',
      method: ['Gain = value now - amount invested; ROI = gain / amount invested x 100.', 'Annualized return (CAGR) = (value now / amount invested)^(1 / years) - 1, shown when the years are more than 0.', 'The chart shows the value year by year at that constant annual rate, for a whole number of years up to 50.'],
      limits: ['A calculation on the figures you enter: not a forecast, an investment offer or financial advice. Past returns do not promise future ones.', 'One sum in, one sum out: deposits or withdrawals in between, dividends paid out, fees, taxes and inflation are not included. For regular savings use the compound interest calculator.'],
      examples: [{ id: 'five', title: '10,000 to 15,000 in 5 years', input: { invested: 10000, returned: 15000, years: 5 } }, { id: 'flat', title: '2,000 to 2,600, no time given', input: { invested: 2000, returned: 2600, years: 0 } }],
      cta: 'areas', cta2: 'move', related: ['compound-interest-calculator', 'percentage-calculator', 'inflation-calculator'],
    }),
    base({
      id: 'H0003', category: 'work', family: 'pay', slug: 'debt-payoff-calculator', simulation: true, fn: 'debtPayoff',
      name: 'Debt Payoff Calculator', line: 'How long a credit card or debt takes to pay off',
      title: 'Debt Payoff Calculator: Credit Card Payoff Time | LIVDAR',
      description: 'How many months it takes to pay off a credit card or other debt with a fixed monthly payment, the interest you pay, and what paying a little more each month saves.',
      h1: 'Debt payoff calculator',
      intro: 'Enter the balance, the yearly rate and what you pay each month; add an extra amount to see what it saves.',
      inputs: [
        f('balance', 'number', { label: 'Balance owed', default: 5000, exclusiveMin: 0, max: MONEY_MAX }),
        f('aprPct', 'number', { label: 'Interest rate (APR)', suffix: '% a year', default: 22, min: 0, max: 100 }),
        f('payment', 'number', { label: 'Monthly payment', default: 150, exclusiveMin: 0, max: MONEY_MAX }),
        f('extra', 'number', { label: 'Extra each month', suffix: 'a month', default: 0, min: 0, max: MONEY_MAX }),
        f('others', 'list', {
          label: 'Other debts paid at the same time (up to 5)', minItems: 0, maxItems: 5, default: [],
          item: [
            f('label', 'select', { label: 'Debt', options: opts([['B', 'Debt B'], ['C', 'Debt C'], ['D', 'Debt D'], ['E', 'Debt E'], ['F', 'Debt F']]) }),
            f('balance', 'number', { label: 'Balance owed', default: 2000, exclusiveMin: 0, max: MONEY_MAX }),
            f('aprPct', 'number', { label: 'Interest rate (APR), %', default: 18, min: 0, max: 100 }),
            f('payment', 'number', { label: 'Monthly payment', default: 60, exclusiveMin: 0, max: MONEY_MAX }),
          ],
        }),
        f('strategy', 'select', { label: 'With several debts, pay off first', default: 'avalanche', options: opts([['avalanche', 'The highest rate (avalanche)'], ['snowball', 'The smallest balance (snowball)']]), hint: 'Money left after each debt\'s own payment, and the payment of a debt once it is paid off, goes to this debt' }),
        f('targetMonths', 'integer', { label: 'Debt free within (months, 0 to leave out)', default: 0, min: 0, max: 600, advanced: true, hint: 'Shows the monthly payment needed for that date' }),
        currency(),
      ],
      output: {
        headline: { path: 'payoff', format: 'ymd', label: 'Paid off in' },
        stats: [{ path: 'interest', format: 'money', label: 'Total interest' }, { path: 'total', format: 'money', label: 'Total paid' }, { path: 'minPayment', format: 'money', label: 'Interest in the first month' }, { path: 'extraPayoff', format: 'ymd', label: 'Paid off in, with the extra' }, { path: 'extraInterestSaved', format: 'money', label: 'Interest saved by the extra' }, { path: 'extraInterest', format: 'money', label: 'Total interest, with the extra' }, { path: 'payNeeded', format: 'money', label: 'Monthly payment needed to be debt free in time' }, { path: 'otherOrderInterest', format: 'money', label: 'Total interest with the other order' }, { path: 'otherOrderExtraInterest', format: 'money', label: 'Total interest with the other order, with the extra' }],
        bars: { path: 'bars', label: 'Balance at the end of each year', format: 'money' },
        table: { path: 'rows', hideEmpty: true, columns: [{ path: 'debt', label: 'Debt', format: 'term' }, { path: 'balance', label: 'Balance owed', format: 'money' }, { path: 'aprPct', label: 'APR', format: 'pct' }, { path: 'paidOff', label: 'Paid off in', format: 'ymd' }, { path: 'interest', label: 'Interest', format: 'money' }] },
      },
      terms: { A: 'Debt A (above)', B: 'Debt B', C: 'Debt C', D: 'Debt D', E: 'Debt E', F: 'Debt F' },
      answer: 'Each month the card charges interest on the balance, about APR / 12, and the rest of your payment reduces the debt. 5,000 at 22% APR paid at 150 a month takes 4 years and 4 months and costs about 2,800 in interest; paying 200 a month cuts that to 2 years and 10 months and about 1,750 in interest. A payment at or below the first month\'s interest never pays the debt off. This is a simulation on the rate you enter, not advice.',
      method: ['Monthly rate r = APR / 12. Each month: interest = balance x r; balance = balance + interest - payment.', 'The months are counted until the balance reaches zero; the last payment is only what is left.', 'With an extra amount the same debt is run again at payment + extra, and the interest of the two runs is compared.', 'Several debts: each gets its own payment and what is left of the total, with the payments of debts already paid off, goes to the highest rate (avalanche) or the smallest balance (snowball) first. Payment needed for a date: balance x r / (1 - (1 + r)^-n) for one debt; for several, the smallest total that clears them all in time with the same order, found by trial.'],
      limits: ['A simulation on the rate you enter: not a loan offer, debt advice or an official rate.', 'The rate stays the same and no new spending is added; card fees, promotional rates and a minimum payment that falls as the balance falls are not included. Free debt advice services can help with several debts.'],
      examples: [{ id: 'card', title: '5,000 at 22%, 150 a month', input: { balance: 5000, aprPct: 22, payment: 150 } }, { id: 'more', title: 'Same card, 50 more a month', input: { balance: 5000, aprPct: 22, payment: 150, extra: 50 } }, { id: 'two', title: 'Card and a 2,000 loan at 18%, avalanche, 50 more a month', input: { balance: 5000, aprPct: 22, payment: 150, extra: 50, others: [{ label: 'B', balance: 2000, aprPct: 18, payment: 60 }], strategy: 'avalanche' } }],
      cta: 'areas', cta2: 'move', related: ['loan-calculator', 'compound-interest-calculator', 'payment-plan-calculator'],
    }),
  ];
}
