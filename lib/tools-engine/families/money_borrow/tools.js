// Family money_borrow: tool definitions (owned by its builder).
// Borrowing simulations: auto loan, real APR with fees, interest rate from the
// payment, refinance, debt consolidation and car lease. Ids use the MB prefix.
// All are simulations on the figures the reader enters; HOLD until the owner
// approves them.

import { schemaField as f } from '../../core.js';
import { AUTO_TERMS, DEBT_ROWS } from './engines.js';
import { MONEY_MAX } from '../money-max.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const common = {
  category: 'finance', family: 'loans', engineId: 'EVERYDAY', status: 'HOLD', simulation: true,
  researchDecision: 'DISCOVERY_2026_12_18_E_COMPETITOR_PAGES', riskClass: 'low', batch: 16, sourceIds: [], sources: [],
};
// Batch 22 tools: same rules, their own batch and research decision.
const BATCH23 = { ...common, batch: 23, researchDecision: 'DISCOVERY_2026_12_18_C_MEASURED' };
const NOT_ADVICE = 'A simulation on the figures you enter: an estimate, not a loan offer, a quote or financial advice. A lender sets the real rate, fees and payment.';
const DEBT_KINDS = [['card', 'Credit card'], ['store', 'Store card'], ['personal', 'Personal loan'], ['car', 'Car loan'], ['student', 'Student loan'], ['overdraft', 'Overdraft'], ['medical', 'Medical bill'], ['other', 'Other debt']];
const termUnit = (presets) => f('termUnit', 'select', { label: 'Term in', default: 'years', presets, options: opts([['years', 'years'], ['months', 'months']]) });

export function TOOLS(currency) {
  return [
    {
      ...common, id: 'MB001', slug: 'auto-loan-calculator', fn: 'mbAutoLoan',
      name: 'Auto Loan Calculator', line: 'Car loan payment with trade-in, down payment, tax and fees',
      title: 'Auto Loan Calculator: Car Payment with Tax and Trade-In | LIVDAR',
      description: 'Monthly car payment, amount financed, total interest and total cost of an auto loan with a trade-in, a down payment, sales tax and fees, for terms of 24 to 84 months.',
      h1: 'Auto loan calculator',
      intro: 'Enter the price of the car, your trade-in and down payment, the sales tax and fees, then the APR and the term. The table compares every term from 24 to 84 months.',
      inputs: [
        f('price', 'number', { label: 'Vehicle price', default: 35000, exclusiveMin: 0, max: MONEY_MAX }),
        f('tradeIn', 'number', { label: 'Trade-in value', default: 5000, min: 0, max: MONEY_MAX, crossCheck: true }),
        f('owed', 'number', { label: 'Still owed on the trade-in', default: 0, min: 0, max: MONEY_MAX, advanced: true }),
        f('down', 'number', { label: 'Down payment', default: 3000, min: 0, max: MONEY_MAX, crossCheck: true }),
        f('taxPct', 'number', { label: 'Sales tax', suffix: '%', default: 7, min: 0, max: 30 }),
        f('taxBase', 'select', { label: 'Sales tax is charged on', default: 'net', options: opts([['net', 'The price minus the trade-in'], ['price', 'The full price']]) }),
        f('fees', 'number', { label: 'Fees (title, registration, documentation)', default: 800, min: 0, max: MONEY_MAX }),
        f('rollIn', 'boolean', { label: 'Add the tax and fees to the loan', default: true }),
        f('aprPct', 'number', { label: 'Interest rate (APR)', suffix: '% a year', default: 6.5, min: 0, max: 50 }),
        f('months', 'select', { label: 'Loan term', default: '60', options: opts(AUTO_TERMS.map((m) => [String(m), `${m} months (${m / 12} years)`])) }),
        currency(),
      ],
      output: {
        headline: { path: 'payment', format: 'money', label: 'Monthly payment' },
        stats: [
          { path: 'financed', format: 'money', label: 'Amount financed' }, { path: 'salesTax', format: 'money', label: 'Sales tax' },
          { path: 'totalInterest', format: 'money', label: 'Total interest' }, { path: 'upfront', format: 'money', label: 'Paid at signing (cash)' },
          { path: 'totalPaid', format: 'money', label: 'Total paid: cash at signing and all payments' }, { path: 'totalCost', format: 'money', label: 'Total cost: price, tax, fees, interest and any debt left on the trade-in' },
        ],
        chart: { label: 'Balance and interest paid over the chosen term', path: 'yearly', kind: 'line', x: { path: 'year', label: 'Year', format: 'int' }, series: [{ path: 'balance', label: 'Balance still owed', format: 'money' }, { path: 'interestPaid', label: 'Interest paid so far', format: 'money' }] },
        table: { path: 'terms', columns: [{ path: 'months', label: 'Term', format: 'months' }, { path: 'payment', label: 'Monthly payment', format: 'money' }, { path: 'interest', label: 'Total interest', format: 'money' }, { path: 'paid', label: 'All payments', format: 'money' }] },
        tables: [{ path: 'schedule', label: 'Repayment schedule by year', columns: [{ path: 'year', label: 'Year', format: 'int' }, { path: 'principal', label: 'Principal repaid', format: 'money' }, { path: 'yearInterest', label: 'Interest paid', format: 'money' }, { path: 'balance', label: 'Balance at year end', format: 'money' }] }],
      },
      answer: 'A 35,000 car with a 5,000 trade-in and 3,000 down, 7% sales tax on the price minus the trade-in (2,100) and 800 of fees added to the loan means financing 29,900. At 6.5% APR over 60 months the payment is 585.03 a month and the interest 5,201.67. Over 72 months the payment falls to 502.62, but the interest rises to 6,288.42.',
      method: [
        'Sales tax = tax rate x (price minus the trade-in value), or x the full price where the trade-in does not reduce the tax.',
        'Amount financed = price minus trade-in value plus what is still owed on the trade-in minus the down payment, plus the tax and fees when they are added to the loan.',
        'Monthly payment = amount financed x r / (1 minus (1 + r) to the power of minus n), with r = APR / 12 and n the number of months; at 0% it is the amount financed / n.',
        'Total interest = payment x n minus the amount financed. Total cost = price + sales tax + fees + what was still owed on the trade-in + total interest; it equals the total paid plus the trade-in value.',
        'The chart and the yearly schedule follow the chosen term month by month: each month the interest is the balance x r and the rest of the payment repays the loan. The chart shows the balance still owed and the interest paid so far at the end of each year; the schedule gives the principal repaid and the interest paid in each year and the balance at its end.',
      ],
      limits: [
        NOT_ADVICE,
        'Whether the trade-in reduces the sales tax, and which fees apply, depend on where you buy: check with the dealer or your local tax authority. No local tax rule is built in.',
        'Dealer add-ons, extended warranties, gap insurance and a first payment due at signing are not included; a lender may round the payment differently.',
      ],
      examples: [
        { id: 'trade', title: '35,000 car, 5,000 trade-in, 3,000 down, 60 months', input: { price: 35000, tradeIn: 5000, down: 3000, taxPct: 7, taxBase: 'net', fees: 800, rollIn: true, aprPct: 6.5, months: '60' } },
        { id: 'no-trade', title: '28,000 car, 2,000 down, tax on the full price, 72 months', input: { price: 28000, tradeIn: 0, down: 2000, taxPct: 6, taxBase: 'price', fees: 500, rollIn: true, aprPct: 7.5, months: '72' } },
        { id: 'cash-fees', title: 'Tax and fees paid in cash, 48 months', input: { price: 35000, tradeIn: 5000, down: 3000, taxPct: 7, taxBase: 'net', fees: 800, rollIn: false, aprPct: 6.5, months: '48' } },
      ],
      cta: 'move', cta2: 'areas', related: ['loan-calculator', 'car-lease-calculator', 'car-cost-per-km-calculator', 'loan-apr-calculator'],
    },
    {
      ...common, id: 'MB002', slug: 'loan-apr-calculator', fn: 'mbLoanApr',
      name: 'Loan APR Calculator', line: 'The real APR of a loan once the fees are counted',
      title: 'APR Calculator: Real APR of a Loan with Fees | LIVDAR',
      description: 'Find the real APR of a loan with fees: the yearly rate that counts origination and other fees, the monthly payment and the total finance charge, for any term.',
      h1: 'APR calculator with fees',
      intro: 'Enter the loan amount, the interest rate, the term and the fees. This tool adds the fees to find the real APR of a loan; to turn a nominal rate into an annual yield (APY) instead, use the APR to APY calculator.',
      inputs: [
        f('amount', 'number', { label: 'Loan amount', default: 10000, exclusiveMin: 0, max: MONEY_MAX }),
        f('ratePct', 'number', { label: 'Interest rate (nominal)', suffix: '% a year', default: 8, min: 0, max: 60 }),
        f('term', 'number', { label: 'Term', default: 3, exclusiveMin: 0, max: 480, crossCheck: true, hint: 'Up to 40 years or 480 months' }),
        termUnit({ years: { term: 3 }, months: { term: 36 } }),
        f('fees', 'number', { label: 'Fees (origination, arrangement, broker)', default: 300, min: 0, max: MONEY_MAX, crossCheck: true }),
        f('feeMode', 'select', { label: 'The fees are', default: 'upfront', options: opts([['upfront', 'Paid upfront or taken from the loan'], ['financed', 'Added to the loan']]) }),
        currency(),
      ],
      output: {
        headline: { path: 'apr', format: 'pct', label: 'APR with the fees (US method: monthly rate x 12)' },
        stats: [
          { path: 'ratePct', format: 'pct', label: 'Nominal interest rate' }, { path: 'gap', format: 'pct', label: 'Added by the fees' },
          { path: 'aprc', format: 'pct', label: 'Effective annual rate (the APR or APRC quoted in the UK and EU)' }, { path: 'payment', format: 'money', label: 'Monthly payment' },
          { path: 'financeCharge', format: 'money', label: 'Finance charge: interest and fees' }, { path: 'received', format: 'money', label: 'Money you receive' },
          { path: 'totalPaid', format: 'money', label: 'Total of the payments' },
        ],
        table: { path: 'byTerm', columns: [{ path: 'months', label: 'Same loan and fees over', format: 'months' }, { path: 'payment', label: 'Monthly payment', format: 'money' }, { path: 'apr', label: 'APR (%)', format: 'num3' }] },
      },
      answer: 'A 10,000 loan at 8% over 3 years with 300 of fees paid upfront costs 313.36 a month. You repay the full 10,000 but receive only 9,700, so the real APR is 10.082%, not 8%, and the finance charge is 1,581.09. Fees weigh more on short loans: over 1 year the same 300 gives an APR of 13.77%. In the UK and EU the quoted APR (APRC) is the effective annual rate instead: 10.561% for this loan.',
      method: [
        'Monthly payment = principal x r / (1 minus (1 + r) to the power of minus n), with r = nominal rate / 12; the principal is the loan amount, or the amount plus the fees when they are added to the loan.',
        'The APR is the yearly rate at which the n payments, discounted month by month, are worth exactly the money you receive: the amount minus upfront fees, or the amount when the fees are financed. It is found by bisection, then APR = monthly rate x 12.',
        'Effective annual rate = (1 + monthly rate) to the power of 12, minus 1. This is how the APR (APRC) is quoted in the UK and the EU, so it is a little higher than the US figure for the same loan. Finance charge = payment x n minus the money received.',
      ],
      limits: [
        NOT_ADVICE,
        'Which costs count in a legal APR is set by each country (for example Truth in Lending in the US, the Consumer Credit Directive in the EU): enter the fees the lender must include, such as origination or arrangement fees. Optional insurance is usually left out.',
        'Equal monthly payments, the first one a month after the loan is paid out. Odd first periods, daily interest and variable rates make a lender\'s figure differ slightly.',
      ],
      examples: [
        { id: 'upfront', title: '10,000 at 8% for 3 years, 300 of fees upfront', input: { amount: 10000, ratePct: 8, term: 3, termUnit: 'years', fees: 300, feeMode: 'upfront' } },
        { id: 'financed', title: 'Same loan, fees added to the loan', input: { amount: 10000, ratePct: 8, term: 3, termUnit: 'years', fees: 300, feeMode: 'financed' } },
        { id: 'short', title: '5,000 at 10% for 12 months, 250 of fees', input: { amount: 5000, ratePct: 10, term: 12, termUnit: 'months', fees: 250, feeMode: 'upfront' } },
      ],
      cta: 'work', cta2: 'areas', related: ['apr-apy-calculator', 'loan-calculator', 'interest-rate-calculator', 'mortgage-calculator'],
    },
    {
      ...common, id: 'MB003', slug: 'interest-rate-calculator', fn: 'mbInterestRate',
      name: 'Interest Rate Calculator', line: 'The interest rate hidden in a loan payment',
      title: 'Interest Rate Calculator: Find the Rate from the Payment | LIVDAR',
      description: 'Work out the interest rate of a loan from the amount, the monthly payment and the term: yearly and monthly rate, effective rate, total interest and a yearly schedule.',
      h1: 'Interest rate calculator',
      intro: 'Enter what you borrow, what you pay each month and for how long. The tool finds the interest rate those figures imply, for example for a dealer or store financing offer that only shows the payment.',
      inputs: [
        f('amount', 'number', { label: 'Loan amount', default: 20000, exclusiveMin: 0, max: MONEY_MAX }),
        f('payment', 'number', { label: 'Monthly payment', default: 400, exclusiveMin: 0, max: MONEY_MAX, crossCheck: true }),
        f('term', 'number', { label: 'Term', default: 5, exclusiveMin: 0, max: 480, crossCheck: true, hint: 'Up to 40 years or 480 months' }),
        termUnit({ years: { term: 5 }, months: { term: 60 } }),
        currency(),
      ],
      output: {
        headline: { path: 'ratePct', format: 'pct', label: 'Interest rate (a year)' },
        stats: [
          { path: 'effectivePct', format: 'pct', label: 'Effective annual rate' }, { path: 'monthlyPct', format: 'num3', label: 'Monthly rate (%)' },
          { path: 'totalInterest', format: 'money', label: 'Total interest' }, { path: 'totalPaid', format: 'money', label: 'Total paid' },
          { path: 'months', format: 'months', label: 'Number of payments' },
        ],
        table: { path: 'yearly', columns: [{ path: 'year', label: 'Year', format: 'int' }, { path: 'principal', label: 'Principal repaid', format: 'money' }, { path: 'interest', label: 'Interest', format: 'money' }, { path: 'balance', label: 'Balance', format: 'money' }] },
      },
      answer: 'A loan of 20,000 repaid at 400 a month over 5 years (60 payments, 24,000 in all) carries an interest rate of 7.42% a year, or 0.618% a month, with 4,000 of interest. There is no closed formula for the rate: it is narrowed down until 60 payments of 400, discounted at that rate, are worth exactly 20,000.',
      method: [
        'The monthly rate i solves amount = payment x (1 minus (1 + i) to the power of minus n) / i, with n the number of months. It is found by bisection to well under 0.001%.',
        'Interest rate a year = i x 12 (the nominal rate lenders quote); effective annual rate = (1 + i) to the power of 12, minus 1.',
        'Total interest = payment x n minus the amount. When the payments add up to exactly the amount, the rate is 0%; when they add up to less, no rate fits.',
      ],
      limits: [
        NOT_ADVICE,
        'Fees are not included: if part of the amount goes to fees, the rate found on the money you receive is the APR (use the APR calculator).',
        'Assumes equal monthly payments with the first one month after the loan starts; balloon payments, deferred first payments and insurance in the payment give a different rate.',
      ],
      examples: [
        { id: 'base', title: '20,000 at 400 a month for 5 years', input: { amount: 20000, payment: 400, term: 5, termUnit: 'years' } },
        { id: 'dealer', title: 'Dealer offer: 25,000 at 520 a month for 60 months', input: { amount: 25000, payment: 520, term: 60, termUnit: 'months' } },
        { id: 'zero', title: '12,000 at 500 a month for 24 months', input: { amount: 12000, payment: 500, term: 24, termUnit: 'months' } },
      ],
      cta: 'work', cta2: 'areas', related: ['loan-calculator', 'loan-apr-calculator', 'auto-loan-calculator', 'apr-apy-calculator'],
    },
    {
      ...common, id: 'MB004', slug: 'refinance-calculator', fn: 'mbRefinance',
      name: 'Refinance Calculator', line: 'New payment, break-even and lifetime saving of a refinance',
      title: 'Refinance Calculator: Monthly Saving and Break-Even | LIVDAR',
      description: 'Compare your current loan with a refinance: the new monthly payment, the saving each month, the break-even point for closing costs and the interest left on both loans.',
      h1: 'Refinance calculator',
      intro: 'Enter the balance, rate and months left on your current mortgage or loan, then the rate, term and closing costs of the new loan.',
      terms: { current: 'Current loan', new: 'New loan (with closing costs)' },
      inputs: [
        f('balance', 'number', { label: 'Current balance', default: 250000, exclusiveMin: 0, max: MONEY_MAX }),
        f('ratePct', 'number', { label: 'Current interest rate', suffix: '% a year', default: 7, min: 0, max: 60 }),
        f('remaining', 'integer', { label: 'Months left on the current loan', suffix: 'months', default: 324, min: 1, max: 600 }),
        f('newRatePct', 'number', { label: 'New interest rate', suffix: '% a year', default: 5.75, min: 0, max: 60 }),
        f('newMonths', 'integer', { label: 'New loan term', suffix: 'months', default: 300, min: 1, max: 600 }),
        f('costs', 'number', { label: 'Closing costs and fees', default: 5000, min: 0, max: MONEY_MAX }),
        currency(),
      ],
      output: {
        headline: { path: 'saving', format: 'moneySigned', label: 'Monthly saving' },
        stats: [
          { path: 'currentPayment', format: 'money', label: 'Current monthly payment' }, { path: 'newPayment', format: 'money', label: 'New monthly payment' },
          { path: 'breakEven', format: 'months', label: 'Break-even: months to recover the costs' },
          { path: 'oldInterest', format: 'money', label: 'Interest left on the current loan' }, { path: 'newInterest', format: 'money', label: 'Interest on the new loan' },
          { path: 'netSaving', format: 'moneySigned', label: 'Net saving over the life of the loans, after costs' },
        ],
        table: { path: 'compare', columns: [{ path: 'loan', label: 'Loan', format: 'term' }, { path: 'payment', label: 'Monthly payment', format: 'money' }, { path: 'months', label: 'Term', format: 'months' }, { path: 'interest', label: 'Interest', format: 'money' }, { path: 'total', label: 'Total paid', format: 'money' }] },
      },
      answer: 'Refinancing a 250,000 balance with 324 months left from 7% to 5.75% over 300 months lowers the payment from 1,719.54 to 1,572.77, a saving of 146.77 a month. 5,000 of closing costs are recovered after 35 months, and the interest still to pay falls from 307,130.09 to 221,829.80, a net saving of 80,300.29 after costs.',
      method: [
        'Each payment = balance x r / (1 minus (1 + r) to the power of minus n), with r = yearly rate / 12 and n the months left (current loan) or the new term.',
        'Monthly saving = current payment minus new payment. Break-even = closing costs / monthly saving, rounded up to whole months; there is none when the new payment is not lower.',
        'Interest = payment x n minus the balance, for each loan. Net saving = current interest minus new interest minus closing costs.',
      ],
      limits: [
        NOT_ADVICE,
        'A longer new term can lower the payment and still cost more interest in total: read the net saving, not only the monthly saving. Prepayment penalties, points, taxes, insurance and escrow are not included unless you add them to the closing costs.',
        'The closing costs are treated as paid in cash. Rolling them into the new loan raises its balance and its interest.',
      ],
      examples: [
        { id: 'mortgage', title: '250,000 from 7% to 5.75%, 300 months, 5,000 of costs', input: { balance: 250000, ratePct: 7, remaining: 324, newRatePct: 5.75, newMonths: 300, costs: 5000 } },
        { id: 'reset', title: 'Same loan reset to a new 360 month term', input: { balance: 250000, ratePct: 7, remaining: 324, newRatePct: 5.75, newMonths: 360, costs: 5000 } },
        { id: 'car', title: 'Car loan: 18,000 from 9% to 6.5% over 48 months', input: { balance: 18000, ratePct: 9, remaining: 48, newRatePct: 6.5, newMonths: 48, costs: 200 } },
      ],
      cta: 'move', cta2: 'areas', related: ['mortgage-calculator', 'loan-calculator', 'loan-apr-calculator', 'interest-rate-calculator'],
    },
    {
      ...common, id: 'MB005', slug: 'debt-consolidation-calculator', fn: 'mbConsolidation',
      name: 'Debt Consolidation Calculator', line: 'Compare your debts with one consolidation loan',
      title: 'Debt Consolidation Loan Calculator: Will It Save You Money? | LIVDAR',
      description: 'Compare paying off up to 8 debts as they are with one debt consolidation loan: monthly payment, months to be debt free, interest with the loan fee and the saving.',
      h1: 'Debt consolidation loan calculator',
      intro: 'Add each debt with its balance, APR and monthly payment, then the APR, term and fee of the consolidation loan.',
      terms: Object.fromEntries(DEBT_KINDS),
      inputs: [
        f('debts', 'list', {
          label: 'Your debts', minItems: 1, maxItems: DEBT_ROWS,
          default: [{ kind: 'card', balance: 6000, apr: 24, payment: 200 }, { kind: 'store', balance: 3500, apr: 19, payment: 120 }, { kind: 'personal', balance: 8000, apr: 12, payment: 250 }],
          item: [
            f('kind', 'select', { label: 'Debt', options: opts(DEBT_KINDS) }),
            f('balance', 'number', { label: 'Balance', exclusiveMin: 0, max: MONEY_MAX }),
            f('apr', 'number', { label: 'APR', suffix: '%', min: 0, max: 100 }),
            f('payment', 'number', { label: 'Monthly payment', exclusiveMin: 0, max: MONEY_MAX }),
          ],
        }),
        f('loanApr', 'number', { label: 'Consolidation loan APR', suffix: '% a year', default: 11, min: 0, max: 60 }),
        f('loanMonths', 'integer', { label: 'Consolidation loan term', suffix: 'months', default: 48, min: 1, max: 360 }),
        f('feePct', 'number', { label: 'Loan fee (origination)', suffix: '% of the debts', default: 3, min: 0, max: 20 }),
        currency(),
      ],
      output: {
        headline: { path: 'difference', format: 'moneySigned', label: 'Saving with the consolidation loan' },
        stats: [
          { path: 'currentMonthly', format: 'money', label: 'Monthly payments now' }, { path: 'newPayment', format: 'money', label: 'Consolidation loan payment' },
          { path: 'monthlyLower', format: 'money', label: 'Lower each month by' }, { path: 'monthlyHigher', format: 'money', label: 'Higher each month by' }, { path: 'total', format: 'money', label: 'Total of the debts' },
          { path: 'currentInterest', format: 'money', label: 'Interest if you keep paying as now' }, { path: 'currentMonths', format: 'months', label: 'Debt free as now in' },
          { path: 'fee', format: 'money', label: 'Loan fee' }, { path: 'newCost', format: 'money', label: 'Interest and fee on the consolidation loan' },
        ],
        chart: { label: 'Debt left over time', path: 'balances', kind: 'line', x: { path: 'month', label: 'Months from now', format: 'int' }, series: [{ path: 'now', label: 'Paying as now', format: 'money' }, { path: 'loan', label: 'With the consolidation loan', format: 'money' }] },
        table: { path: 'rows', columns: [{ path: 'kind', label: 'Debt', format: 'term' }, { path: 'balance', label: 'Balance', format: 'money' }, { path: 'apr', label: 'APR (%)', format: 'num2' }, { path: 'payment', label: 'Payment', format: 'money' }, { path: 'months', label: 'Paid off in', format: 'months' }, { path: 'interest', label: 'Interest', format: 'money' }] },
      },
      answer: 'A card of 6,000 at 24%, a store card of 3,500 at 19% and a personal loan of 8,000 at 12%, paid at 570 a month in all, are cleared in 47 months with 6,177.28 of interest. A 48 month consolidation loan at 11% with a 3% fee (525, added to the loan) costs 465.87 a month and 4,861.55 in interest and fee: 1,315.73 less, and 104.13 lower each month.',
      method: [
        'Current path: each debt is run month by month (interest = balance x APR / 12, then the payment) until it is cleared; its months and interest are added up.',
        'Fee = total of the debts x fee %, added to the loan. New payment = loan x r / (1 minus (1 + r) to the power of minus n), with r = loan APR / 12 and n the term.',
        'Saving = interest on the current path minus (new payment x n minus the loan, plus the fee). A payment that does not cover a debt\'s monthly interest never clears it, so the tool asks for a larger one.',
        'The chart follows the debt left on both paths: the debts as now, at the end of each year and when each is cleared, and the consolidation loan, fee included, whose balance after k payments is loan x (1 + r) to the power of k minus new payment x ((1 + r) to the power of k minus 1) / r.',
      ],
      limits: [
        NOT_ADVICE,
        'A lower monthly payment over a longer term can cost more in total: compare the saving, not only the payment. New spending on cleared cards, late fees, promotional rates and minimum payments that fall with the balance are not included.',
        'Some lenders take the fee from the money paid out instead of adding it; you then need to borrow a little more. Free debt advice services can help before you take a new loan.',
      ],
      examples: [
        { id: 'three', title: 'Two cards and a personal loan into a 48 month loan', input: { debts: [{ kind: 'card', balance: 6000, apr: 24, payment: 200 }, { kind: 'store', balance: 3500, apr: 19, payment: 120 }, { kind: 'personal', balance: 8000, apr: 12, payment: 250 }], loanApr: 11, loanMonths: 48, feePct: 3 } },
        { id: 'cards', title: 'Two cards into a 36 month loan, no fee', input: { debts: [{ kind: 'card', balance: 4000, apr: 27, payment: 150 }, { kind: 'card', balance: 2500, apr: 22, payment: 100 }], loanApr: 9, loanMonths: 36, feePct: 0 } },
      ],
      cta: 'work', cta2: 'areas', related: ['debt-payoff-calculator', 'credit-card-interest-calculator', 'loan-apr-calculator', 'loan-calculator'],
    },
    {
      ...common, id: 'MB006', slug: 'car-lease-calculator', fn: 'mbCarLease',
      name: 'Car Lease Calculator', line: 'Monthly lease payment from price, residual and money factor',
      title: 'Car Lease Calculator: Monthly Payment and Money Factor | LIVDAR',
      description: 'Work out a car lease payment from the MSRP, the agreed price, the residual and the money factor or APR: depreciation fee, finance fee, sales tax and the total lease cost.',
      h1: 'Car lease calculator',
      intro: 'Enter the MSRP and the price you agreed, your down payment, the residual and the money factor or APR from the lease offer, the term, the sales tax and the fees.',
      inputs: [
        f('msrp', 'number', { label: 'MSRP (sticker price)', default: 40000, exclusiveMin: 0, max: MONEY_MAX, crossCheck: true }),
        f('price', 'number', { label: 'Agreed price (capitalized cost)', default: 38000, exclusiveMin: 0, max: MONEY_MAX }),
        f('down', 'number', { label: 'Down payment (cap cost reduction)', default: 2000, min: 0, max: MONEY_MAX, crossCheck: true }),
        f('residualPct', 'number', { label: 'Residual value', suffix: '% of MSRP', default: 58, exclusiveMin: 0, max: 100, crossCheck: true }),
        f('rateMode', 'select', { label: 'The rate is given as', default: 'apr', presets: { apr: { rate: 6 }, mf: { rate: 0.0025 } }, options: opts([['apr', 'APR (%)'], ['mf', 'Money factor (for example 0.0025)']]) }),
        f('rate', 'number', { label: 'APR or money factor', default: 6, min: 0, max: 50, crossCheck: true, hint: 'An APR in % (6 means 6%), or a money factor such as 0.0025 when you pick money factor above. Money factor = APR / 2400.' }),
        f('months', 'integer', { label: 'Lease term', suffix: 'months', default: 36, min: 6, max: 84 }),
        f('taxPct', 'number', { label: 'Sales tax on the payment', suffix: '%', default: 7, min: 0, max: 30 }),
        f('fees', 'number', { label: 'Fees (acquisition, documentation)', default: 995, min: 0, max: MONEY_MAX }),
        f('feesMode', 'select', { label: 'The fees are', default: 'cap', options: opts([['cap', 'Added to the lease'], ['upfront', 'Paid at signing']]) }),
        currency(),
      ],
      output: {
        headline: { path: 'monthly', format: 'money', label: 'Monthly payment with tax' },
        stats: [
          { path: 'depreciation', format: 'money', label: 'Depreciation fee a month' }, { path: 'financeFee', format: 'money', label: 'Finance fee a month' },
          { path: 'base', format: 'money', label: 'Payment before tax' }, { path: 'tax', format: 'money', label: 'Sales tax a month' },
          { path: 'capCost', format: 'money', label: 'Adjusted capitalized cost' }, { path: 'residual', format: 'money', label: 'Residual value' },
          { path: 'mf', format: 'qty', label: 'Money factor' }, { path: 'aprEq', format: 'pct', label: 'Equivalent APR' },
          { path: 'upfront', format: 'money', label: 'Down payment and fees at signing' }, { path: 'totalCost', format: 'money', label: 'Total lease cost' },
        ],
      },
      answer: 'A car with a 40,000 MSRP leased at an agreed 38,000 plus 995 of fees, with 2,000 down, a 58% residual (23,200) and a money factor of 0.0025 (6% APR) for 36 months: depreciation fee (36,995 minus 23,200) / 36 = 383.19, finance fee (36,995 + 23,200) x 0.0025 = 150.49. The payment is 533.68 a month, or 571.04 with 7% sales tax.',
      method: [
        'Adjusted capitalized cost = agreed price + fees added to the lease minus the down payment. Residual value = MSRP x residual %.',
        'Depreciation fee = (adjusted capitalized cost minus residual) / months. Finance fee = (adjusted capitalized cost + residual) x money factor, with money factor = APR / 2400.',
        'Monthly payment = (depreciation fee + finance fee) x (1 + sales tax %). Total lease cost = monthly payment x months + the down payment and any fees paid at signing.',
      ],
      limits: [
        NOT_ADVICE,
        'This is the standard US lease formula. Leases in other countries are quoted differently (for example a fixed monthly rental with VAT included in the UK, or a mileage lease in Germany), so compare the lessor\'s own figures there.',
        'Sales tax on leases differs by place: some tax the whole price or the down payment upfront. No local tax rule is built in. Mileage over the allowance, wear charges, the disposition fee and the purchase option at the end are not included.',
      ],
      examples: [
        { id: 'apr', title: '40,000 MSRP, 38,000 agreed, 58% residual, 6% APR, 36 months', input: { msrp: 40000, price: 38000, down: 2000, residualPct: 58, rateMode: 'apr', rate: 6, months: 36, taxPct: 7, fees: 995, feesMode: 'cap' } },
        { id: 'mf', title: 'Money factor 0.00125, nothing down, 24 months', input: { msrp: 32000, price: 30500, down: 0, residualPct: 65, rateMode: 'mf', rate: 0.00125, months: 24, taxPct: 6, fees: 650, feesMode: 'upfront' } },
      ],
      cta: 'move', cta2: 'areas', related: ['auto-loan-calculator', 'lease-vs-buy-car-calculator', 'car-cost-per-km-calculator', 'loan-calculator'],
    },
    {
      ...BATCH23, id: 'MB007', slug: 'lease-vs-buy-car-calculator', fn: 'mbLeaseVsBuy',
      name: 'Car Lease vs Buy Calculator', line: 'Leasing or buying a car: the total cost over the same period',
      title: 'Lease vs Buy Car Calculator: Which Costs Less | LIVDAR',
      description: 'Compare leasing a car with buying it with a loan or cash over the same period: payments, down payments, fees, the car\'s resale value and the return your cash could earn.',
      h1: 'Car lease vs buy calculator',
      intro: 'Enter the car\'s MSRP and the price you agreed, the period and the sales tax, then the lease offer and how you would buy. The lease payment uses the same formula as the car lease calculator and the loan payment the same formula as the auto loan calculator; this page sets the two side by side.',
      terms: {
        lease: 'Leasing costs less', buy: 'Buying costs less', same: 'Both cost the same',
        leaseOption: 'Lease', buyOption: 'Buy',
      },
      inputs: [
        f('msrp', 'number', { label: 'MSRP (sticker price)', default: 40000, exclusiveMin: 0, max: MONEY_MAX, crossCheck: true }),
        f('price', 'number', { label: 'Agreed price', default: 38000, exclusiveMin: 0, max: MONEY_MAX, crossCheck: true, hint: 'The same price for the lease and the purchase' }),
        f('months', 'integer', { label: 'Period to compare (the lease term)', suffix: 'months', default: 36, min: 6, max: 84 }),
        f('taxPct', 'number', { label: 'Sales tax', suffix: '%', default: 7, min: 0, max: 30, hint: 'On each lease payment, and on the price when you buy' }),
        f('down', 'number', { label: 'Lease: down payment', default: 2000, min: 0, max: MONEY_MAX, crossCheck: true }),
        f('residualPct', 'number', { label: 'Lease: residual value', suffix: '% of MSRP', default: 58, exclusiveMin: 0, max: 100, crossCheck: true }),
        f('rate', 'number', { label: 'Lease: APR', suffix: '%', default: 6, min: 0, max: 50, hint: 'From a money factor: APR = money factor x 2400' }),
        f('fees', 'number', { label: 'Lease: fees added to the lease', default: 995, min: 0, max: MONEY_MAX, hint: 'Acquisition and documentation fees' }),
        f('endFees', 'number', { label: 'Lease: fees at the end', default: 395, min: 0, max: MONEY_MAX, hint: 'Disposition fee, expected excess mileage and wear' }),
        f('buyMode', 'select', { label: 'Buy with', default: 'loan', options: opts([['loan', 'a loan'], ['cash', 'cash']]) }),
        f('buyDown', 'number', { label: 'Buy: down payment', default: 4000, min: 0, max: MONEY_MAX, crossCheck: true, hint: 'Paid up front; the loan covers the rest of the price' }),
        f('loanApr', 'number', { label: 'Buy: loan APR', suffix: '%', default: 6.5, min: 0, max: 50 }),
        f('loanMonths', 'integer', { label: 'Buy: loan term', suffix: 'months', default: 60, min: 12, max: 96, hint: 'What is still owed at the end of the period is paid from the sale' }),
        f('buyFees', 'number', { label: 'Buy: fees', default: 500, min: 0, max: MONEY_MAX, hint: 'Registration and documentation, paid at the purchase' }),
        f('resalePct', 'number', { label: 'Buy: car\'s value at the end', suffix: '% of MSRP', default: 58, min: 0, max: 100, hint: 'What you could sell it for. The lease residual is a first guess.' }),
        f('investPct', 'number', { label: 'Return your cash could earn (optional)', suffix: '% a year', default: 0, min: 0, max: 20, step: 0.1, advanced: true, hint: 'Counts the opportunity cost of money paid out. 0 = leave it out.' }),
        currency(),
      ],
      output: {
        headline: { path: 'cheaper', format: 'term', label: 'Over this period' },
        stats: [
          { path: 'difference', format: 'money', label: 'Difference in total cost' },
          { path: 'leaseCost', format: 'money', label: 'Total cost of leasing' }, { path: 'buyCost', format: 'money', label: 'Total cost of buying, net of the car\'s value' },
          { path: 'leaseMonthly', format: 'money', label: 'Lease payment a month with tax' }, { path: 'loanPayment', format: 'money', label: 'Loan payment a month' },
          { path: 'leaseUpfront', format: 'money', label: 'Paid at signing: lease' }, { path: 'buyUpfront', format: 'money', label: 'Paid at the purchase: down payment or price, tax and fees' },
          { path: 'resaleValue', format: 'money', label: 'Car\'s value at the end' }, { path: 'loanBalance', format: 'money', label: 'Loan still owed at the end' },
          { path: 'equity', format: 'moneySigned', label: 'What you own at the end (value minus loan)' },
          { path: 'leaseOpportunity', format: 'money', label: 'Opportunity cost: lease' }, { path: 'buyOpportunity', format: 'money', label: 'Opportunity cost: buy' },
        ],
        table: { path: 'rows', columns: [{ path: 'option', label: 'Option', format: 'term' }, { path: 'upfront', label: 'At the start', format: 'money' }, { path: 'payments', label: 'Payments in the period', format: 'money' }, { path: 'atEnd', label: 'At the end (fees, or minus what you own)', format: 'moneySigned' }, { path: 'opportunity', label: 'Opportunity cost', format: 'money' }, { path: 'total', label: 'Total cost', format: 'money' }] },
      },
      answer: 'Compare what each option costs over the same period, minus what you own at the end. For a car with a 40,000 MSRP at an agreed 38,000 and 7% sales tax, a 36 month lease with 2,000 down, a 58% residual and a 6% APR costs 571.04 a month and 22,952.43 in all with a 395 end fee. Buying with 4,000 down and a 60 month loan at 6.5% costs 665.25 a month; after 36 months the car is worth 23,200 with 14,933.89 still owed, so buying costs 22,842.86, 109.57 less. Counting a 4% return on the cash paid out, leasing costs 752.68 less.',
      method: [
        'Lease: the car lease calculator\'s formula. Monthly payment = ((adjusted cap cost minus residual) / months + (adjusted cap cost + residual) x APR / 2400) x (1 + sales tax), with adjusted cap cost = price + lease fees minus the down payment. Lease cost = down payment + payments + fees at the end.',
        'Buy with a loan: payment = financed x r / (1 minus (1 + r) to the power of minus n), with financed = price minus the down payment, r = APR / 12 and n = the loan term. Buy cost = down payment + sales tax on the price + fees + the payments made in the period minus (the car\'s value minus the loan still owed) at the end. With cash, the full price replaces the down payment and there is no loan.',
        'Opportunity cost (optional): every amount paid at month t is counted with what it would have earned by the end of the period, amount x ((1 + return / 12) to the power of (months minus t) minus 1). Payments are counted at the end of each month.',
        'The option with the lower total cost over the period is shown as cheaper; the difference is the gap between the two totals.',
      ],
      limits: [
        NOT_ADVICE,
        'The lease uses the standard US formula with sales tax on each payment; leases elsewhere are quoted differently, and some places tax the whole lease upfront. The car\'s value at the end is your estimate: used car prices can move a lot.',
        'Costs that are the same either way, such as fuel, insurance and servicing, are left out, as are the mileage limit, the purchase option at the end of the lease and what you keep owning after the period when you buy.',
      ],
      examples: [
        { id: 'loan', title: '36 month lease against a 60 month loan', input: { msrp: 40000, price: 38000, months: 36, taxPct: 7, down: 2000, residualPct: 58, rate: 6, fees: 995, endFees: 395, buyMode: 'loan', buyDown: 4000, loanApr: 6.5, loanMonths: 60, buyFees: 500, resalePct: 58, investPct: 0 } },
        { id: 'opportunity', title: 'The same with a 4% return on cash', input: { msrp: 40000, price: 38000, months: 36, taxPct: 7, down: 2000, residualPct: 58, rate: 6, fees: 995, endFees: 395, buyMode: 'loan', buyDown: 4000, loanApr: 6.5, loanMonths: 60, buyFees: 500, resalePct: 58, investPct: 4 } },
        { id: 'cash', title: 'Paying cash, with a 4% return on cash', input: { msrp: 40000, price: 38000, months: 36, taxPct: 7, down: 2000, residualPct: 58, rate: 6, fees: 995, endFees: 395, buyMode: 'cash', buyDown: 4000, loanApr: 6.5, loanMonths: 60, buyFees: 500, resalePct: 58, investPct: 4 } },
        { id: 'low-resale', title: 'The car is worth 48% of MSRP at the end', input: { msrp: 40000, price: 38000, months: 36, taxPct: 7, down: 2000, residualPct: 58, rate: 6, fees: 995, endFees: 395, buyMode: 'loan', buyDown: 4000, loanApr: 6.5, loanMonths: 60, buyFees: 500, resalePct: 48, investPct: 0 } },
      ],
      cta: 'move', cta2: 'areas', related: ['car-lease-calculator', 'auto-loan-calculator', 'loan-calculator', 'car-cost-per-km-calculator'],
    },
  ];
}

export const ART = {
  'auto-loan-calculator': ['A car bought with a loan', 'a small clay car with a key fob, a stack of coins and a folded loan contract on a desk'],
  'loan-apr-calculator': ['The real cost of a loan with fees', 'a clay magnifying glass over a loan paper, a small stack of coins and a fee tag on a string'],
  'interest-rate-calculator': ['Finding the rate inside a payment', 'a clay calculator with a blank screen, a small balance scale and a row of identical coin stacks'],
  'refinance-calculator': ['Swapping an old loan for a cheaper one', 'a clay house with two loan papers side by side, one larger and one smaller, and coins in between'],
  'debt-consolidation-calculator': ['Many debts merged into one', 'several small clay credit cards and bills being gathered into one neat folder with a clip'],
  'lease-vs-buy-car-calculator': ['choosing between leasing and buying a car', 'a clay car between two paths, one leading to a calendar with a returned key and the other to a key on a ring and a stack of coins, with a balance scale in front'],
  'car-lease-calculator': ['Leasing a new car', 'a shiny clay car with a ribbon, a calendar and a key on a ring next to a signed lease paper'],
};
