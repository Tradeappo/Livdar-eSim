// Family j1credit: tool definitions (owned by its builder).
//
// Personal credit, loans, savings goals and property: credit utilization, PMI,
// blended rate, balloon loans, balance transfers, finance charges, daily
// interest, cash back, car affordability, 529 college savings, the millionaire
// target, lifetime earnings, opportunity cost, DSCR, after repair value, actual
// cash value, price per acre and making change. Ids use the QB prefix. Every
// rate, price and fee is the reader's input; the only fixed figures are
// definitions and the US PMI removal thresholds of the Homeowners Protection
// Act, cited in that tool (sources read on 19 December 2026). HOLD until the
// owner approves them. No research figures here (this repository is public).

import { schemaField as f } from '../../core.js';
import { QB_MONEY_MAX } from './engines.js';

// ---- Sources (read on 19 December 2026) ---------------------------------------------------------
const CFPB_UTIL = { name: 'Consumer Financial Protection Bureau: What is a credit utilization rate? (read on 19 December 2026)', url: 'https://www.consumerfinance.gov/ask-cfpb/what-is-a-credit-utilization-rate-en-1997/' };
const CFPB_PMI = { name: 'Consumer Financial Protection Bureau: What is private mortgage insurance? (read on 19 December 2026)', url: 'https://www.consumerfinance.gov/ask-cfpb/what-is-private-mortgage-insurance-en-122/' };
const CFPB_PMI_REMOVE = { name: 'Consumer Financial Protection Bureau: When can I remove private mortgage insurance (PMI) from my loan? (80% on request, 78% automatic; read on 19 December 2026)', url: 'https://www.consumerfinance.gov/ask-cfpb/when-can-i-remove-private-mortgage-insurance-pmi-from-my-loan-en-202/' };
const HPA = { name: '12 U.S.C. 4902, Homeowners Protection Act: termination of private mortgage insurance (automatic termination at 78% and final termination at the midpoint of the amortization period; read on 19 December 2026)', url: 'https://www.law.cornell.edu/uscode/text/12/4902' };
const HPA_DEF = { name: '12 U.S.C. 4901, Homeowners Protection Act definitions (cancellation date at 80%, termination date at 78% of the original value, midpoint of the amortization period, original value, single family principal residence; govinfo, read on 20 December 2026)', url: 'https://www.govinfo.gov/content/pkg/USCODE-2023-title12/html/USCODE-2023-title12-chap49-sec4901.htm' };
const CFPB_BALLOON = { name: 'Consumer Financial Protection Bureau: What is a balloon payment? When is one allowed? (read on 19 December 2026)', url: 'https://www.consumerfinance.gov/ask-cfpb/what-is-a-balloon-payment-when-is-one-allowed-en-104/' };
const CFPB_BT = { name: 'Consumer Financial Protection Bureau: What is a balance transfer fee? (read on 19 December 2026)', url: 'https://www.consumerfinance.gov/ask-cfpb/what-is-a-balance-transfer-fee-en-25/' };
const REGZ_4 = { name: 'CFPB, Regulation Z (12 CFR 1026.4): Finance charge (read on 19 December 2026)', url: 'https://www.consumerfinance.gov/rules-policy/regulations/1026/4/' };
const REGZ_7 = { name: 'CFPB, Regulation Z (12 CFR 1026.7): Periodic statement, periodic rates and the balance computation method (read on 19 December 2026)', url: 'https://www.consumerfinance.gov/rules-policy/regulations/1026/7/' };
const OS_MATH = { name: 'OpenStax, Contemporary Mathematics, chapter 6 Money Management: simple and compound interest (read on 19 December 2026)', url: 'https://openstax.org/details/books/contemporary-mathematics' };
const OS_ANNUITY = { name: 'OpenStax, Principles of Finance, 8.2 Annuities (present and future value of level payments; read on 19 December 2026)', url: 'https://openstax.org/books/principles-finance/pages/8-2-annuities' };
const INV_529 = { name: 'Investor.gov (US SEC): 529 plans (read on 19 December 2026)', url: 'https://www.investor.gov/introduction-investing/investing-basics/glossary/529-plans' };
const OS_OPP = { name: 'OpenStax, Principles of Economics 3e, 2.1 How Individuals Make Choices Based on Their Budget Constraint (opportunity cost; read on 19 December 2026)', url: 'https://openstax.org/books/principles-economics-3e/pages/2-1-how-individuals-make-choices-based-on-their-budget-constraint' };
const OS_SOLV = { name: 'OpenStax, Principles of Finance, 6.4 Solvency Ratios (coverage ratios; read on 19 December 2026)', url: 'https://openstax.org/books/principles-finance/pages/6-4-solvency-ratios' };
const CDI_HOME = { name: 'California Department of Insurance: Residential insurance, homeowners and renters (actual cash value and replacement cost; read on 19 December 2026)', url: 'https://www.insurance.ca.gov/01-consumers/105-type/95-guides/03-res/res-ins-guide.cfm' };
const NIST = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors (acre, foot; read on 19 December 2026)', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const when = (field, ...values) => ({ showWhen: { field, in: values } });
const BASE = { status: 'HOLD', researchDecision: 'DISCOVERY_2026_12_19_J_MEASURED', riskClass: 'low', batch: 31, engineId: 'EVERYDAY', sourceIds: [], category: 'finance', simulation: true, cta: 'work', cta2: 'areas' };
const LOANS = { ...BASE, family: 'loans' };
const MONEY = { ...BASE, family: 'money' };
const HOUSING = { ...BASE, family: 'housing', cta: 'move', cta2: 'work' };
const money = (path, label) => ({ path, format: 'money', label });
const pct = (path, label) => ({ path, format: 'pct', label });
const n2 = (path, label) => ({ path, format: 'num2', label });
const n1 = (path, label) => ({ path, format: 'num1', label });
const int = (path, label) => ({ path, format: 'int', label });
const months = (path, label) => ({ path, format: 'months', label });
const txt = (path, label) => ({ path, format: 'text', label });
const amount = (name, label, def, o = {}) => f(name, 'number', { label, default: def, min: 0, max: QB_MONEY_MAX, ...o });
const positive = (name, label, def, o = {}) => amount(name, label, def, { exclusiveMin: 0, min: undefined, ...o });
const rate = (name, label, def, min, max, o = {}) => f(name, 'number', { label, suffix: '% a year', default: def, min, max, step: 0.01, ...o });

export function TOOLS(currency) {
  return [
    // ---- 1. Credit utilization -----------------------------------------------------------------
    {
      ...LOANS, id: 'QB001', slug: 'credit-utilization-calculator', fn: 'qbCreditUtilization', sources: [CFPB_UTIL],
      name: 'Credit Utilization Calculator', line: 'Card balances against limits, per card and overall',
      title: 'Credit Utilization Calculator: Per Card and Overall | LIVDAR',
      description: 'Work out your credit utilization ratio for each credit card and all cards together, and how much to pay down to bring it under the target you choose.',
      h1: 'Credit utilization calculator',
      intro: 'Add each credit card with its statement balance and credit limit, and choose the utilization you want to stay under.',
      inputs: [
        f('cards', 'list', {
          label: 'Your cards', minItems: 1, maxItems: 20,
          default: [{ balance: 1200, limit: 5000 }, { balance: 2500, limit: 4000 }, { balance: 300, limit: 6000 }],
          item: [
            f('balance', 'number', { label: 'Balance', min: 0, max: QB_MONEY_MAX, default: 0 }),
            f('limit', 'number', { label: 'Credit limit', exclusiveMin: 0, max: QB_MONEY_MAX, default: 1000 }),
          ],
        }),
        f('targetPct', 'number', { label: 'Target utilization', suffix: '%', default: 10, min: 0, max: 100, step: 1, hint: 'The level you want to stay under' }),
        currency(),
      ],
      output: {
        headline: pct('overallPct', 'Overall utilization'),
        stats: [money('balance', 'Total balances'), money('limit', 'Total credit limits'), money('available', 'Credit still available'), pct('highestPct', 'Highest single card'), money('payDown', 'Pay down to reach the target overall')],
        table: { path: 'rows', columns: [{ path: 'card', label: 'Card', format: 'int' }, { path: 'balance', label: 'Balance', format: 'money' }, { path: 'limit', label: 'Limit', format: 'money' }, { path: 'pct', label: 'Utilization (%)', format: 'num2' }, { path: 'payDown', label: 'Pay down to the target', format: 'money' }] },
      },
      answer: 'Credit utilization is the share of your credit limit you are using. Three cards with balances of 1,200, 2,500 and 300 on limits of 5,000, 4,000 and 6,000 use 4,000 of 15,000: 26.67% overall. The second card alone is at 62.5%. To bring the total under 10% you would pay down 2,500, of which 2,100 on the second card.',
      method: [
        'Utilization per card = balance / credit limit x 100; overall utilization = sum of the balances / sum of the limits x 100.',
        'Pay down to reach a target = balance - target x limit, for each card and for all cards together (never below zero).',
      ],
      limits: [
        'Scoring models use the balances reported by the card issuers, usually the statement balance, and weigh utilization in their own way; the target is your choice.',
        'Closed cards and charge cards without a preset limit are not counted.',
      ],
      examples: [
        { id: 'three', title: 'Three cards, 26.67% overall', input: { cards: [{ balance: 1200, limit: 5000 }, { balance: 2500, limit: 4000 }, { balance: 300, limit: 6000 }], targetPct: 10 } },
        { id: 'one', title: 'One card at 4,500 of 5,000', input: { cards: [{ balance: 4500, limit: 5000 }], targetPct: 30 } },
      ],
      related: ['credit-card-interest-calculator', 'balance-transfer-calculator', 'debt-payoff-calculator', 'cash-back-calculator'],
    },
    // ---- 2. PMI ----------------------------------------------------------------------------------
    {
      ...HOUSING, id: 'QB002', productCurrency: 'USD', riskClass: 'regulated', slug: 'pmi-calculator', fn: 'qbPmi', sources: [CFPB_PMI, CFPB_PMI_REMOVE, HPA, HPA_DEF],
      name: 'PMI Calculator', line: 'Private mortgage insurance cost and when it ends',
      title: 'PMI Calculator: Mortgage Insurance Cost and Removal | LIVDAR',
      description: 'Estimate private mortgage insurance on a US home loan with less than 20% down: the monthly PMI, your total payment, and the payment when you can cancel PMI or it ends.',
      h1: 'PMI calculator',
      intro: 'Enter the home price, your down payment, the mortgage rate and term, and the yearly PMI rate from your lender’s quote. PMI usually applies when you put down less than 20%.',
      inputs: [
        positive('price', 'Home price (original value)', 400000),
        f('downPct', 'number', { label: 'Down payment', suffix: '% of the price', default: 10, min: 0, max: 99, step: 0.5 }),
        rate('ratePct', 'Mortgage rate', 6.5, 0, 30),
        f('years', 'integer', { label: 'Loan term', suffix: 'years', default: 30, min: 1, max: 40 }),
        f('pmiPct', 'number', { label: 'PMI rate from your quote', suffix: '% of the loan a year', default: 0.5, min: 0, max: 5, step: 0.01, hint: 'Your lender’s figure: rates depend on your credit and down payment' }),
        currency(),
      ],
      output: {
        headline: money('monthly', 'PMI a month'),
        stats: [money('total', 'Payment with PMI (principal, interest and PMI)'), money('pmt', 'Principal and interest'), money('loan', 'Loan amount'), pct('ltvPct', 'Loan to value at the start'), money('yearly', 'PMI a year'), int('requestMonth', 'Payment after which you can ask to cancel (80%)'), int('autoMonth', 'Payment after which PMI ends automatically'), money('pmiTotal', 'PMI paid until it ends automatically'), txt('note', 'Note')],
      },
      answer: 'PMI is a yearly premium charged as a share of the loan. On a 400,000 home with 10% down, the 360,000 loan has a 90% loan to value; at a 0.5% PMI rate that is 1,800 a year or 150 a month, on top of 2,275.44 of principal and interest at 6.5% over 30 years. On schedule the balance reaches 80% of the original value after payment 95, when you can ask to cancel, and 78% after payment 109, when PMI must end: 16,350 of PMI in all.',
      method: [
        'Monthly PMI = loan x yearly PMI rate / 12, charged while the loan is above 80% of the original value; the mortgage payment = loan x i / (1 - (1 + i)^-n), with i = rate / 12.',
        'Under the Homeowners Protection Act you can ask to cancel PMI once the scheduled balance reaches 80% of the original value, and it ends automatically at 78% or at the midpoint of the loan term, if your payments are current.',
      ],
      limits: [
        'For US conventional loans with borrower paid PMI on a single family principal residence, closed on or after 29 July 1999 (Homeowners Protection Act). FHA mortgage insurance, VA funding fees and lender paid PMI follow other rules.',
        'Extra payments or a new appraisal can end PMI sooner; the lender may require a good payment history and no second liens. Check your PMI disclosure.',
      ],
      examples: [
        { id: 'ten', title: '400,000 home, 10% down, 0.5% PMI', input: { price: 400000, downPct: 10, ratePct: 6.5, years: 30, pmiPct: 0.5 } },
        { id: 'five', title: '300,000 home, 5% down, 15 years, 0.9% PMI', input: { price: 300000, downPct: 5, ratePct: 7, years: 15, pmiPct: 0.9 } },
        { id: 'twenty', title: '20% down: no PMI', input: { price: 400000, downPct: 20, ratePct: 6.5, years: 30, pmiPct: 0.5 } },
      ],
      related: ['loan-to-value-calculator', 'home-affordability-calculator', 'mortgage-payoff-calculator', 'closing-cost-calculator'],
    },
    // ---- 3. Blended rate ----------------------------------------------------------------------------
    {
      ...LOANS, id: 'QB003', slug: 'blended-rate-calculator', fn: 'qbBlendedRate', sources: [OS_MATH],
      name: 'Blended Rate Calculator', line: 'The weighted average interest rate of several loans',
      title: 'Blended Rate Calculator: Weighted Average Interest Rate | LIVDAR',
      description: 'Find the blended interest rate of several loans or debts, weighted by their balances, with the yearly and monthly interest they cost together at today’s balances.',
      h1: 'Blended interest rate calculator',
      intro: 'Add each loan with its balance and interest rate: a first and second mortgage, student loans or several debts you compare with a consolidation offer.',
      inputs: [
        f('loans', 'list', {
          label: 'Your loans', minItems: 1, maxItems: 20,
          default: [{ balance: 200000, ratePct: 3 }, { balance: 50000, ratePct: 7 }, { balance: 10000, ratePct: 9 }],
          item: [
            f('balance', 'number', { label: 'Balance', exclusiveMin: 0, max: QB_MONEY_MAX, default: 1000 }),
            f('ratePct', 'number', { label: 'Interest rate', suffix: '%', min: 0, max: 100, default: 5, step: 0.01 }),
          ],
        }),
        currency(),
      ],
      output: {
        headline: pct('blendedPct', 'Blended rate'),
        stats: [money('balance', 'Total balance'), money('yearly', 'Interest a year at these balances'), money('monthly', 'Interest a month'), pct('highestPct', 'Highest rate')],
        table: { path: 'rows', columns: [{ path: 'loan', label: 'Loan', format: 'int' }, { path: 'balance', label: 'Balance', format: 'money' }, { path: 'ratePct', label: 'Rate (%)', format: 'num2' }, { path: 'sharePct', label: 'Share of the total (%)', format: 'num2' }, { path: 'interest', label: 'Interest a year', format: 'money' }] },
      },
      answer: 'A blended rate weights each rate by its balance. A 200,000 mortgage at 3%, a 50,000 second loan at 7% and 10,000 of debt at 9% cost 6,000 + 3,500 + 900 = 10,400 of interest a year on 260,000, so the blended rate is 10,400 / 260,000 = 4%. A new single loan would need a rate below 4% to cost less interest at these balances.',
      method: [
        'Blended rate = sum of (balance x rate) / sum of the balances: the weighted average of the rates.',
        'Interest a year = sum of balance x rate; a month is a twelfth of that, at today’s balances.',
      ],
      limits: [
        'A snapshot: loans with different terms are repaid at different speeds, so the blend changes over time. Fees and compounding are not counted.',
        'Comparing with a consolidation loan also needs its fees and term: see the debt consolidation calculator.',
      ],
      examples: [
        { id: 'mix', title: 'Mortgage, second loan and a debt', input: { loans: [{ balance: 200000, ratePct: 3 }, { balance: 50000, ratePct: 7 }, { balance: 10000, ratePct: 9 }] } },
        { id: 'students', title: 'Four student loans', input: { loans: [{ balance: 5500, ratePct: 4.5 }, { balance: 6500, ratePct: 5.05 }, { balance: 7500, ratePct: 6.54 }, { balance: 12000, ratePct: 7.05 }] } },
      ],
      related: ['debt-consolidation-calculator', 'loan-calculator', 'refinance-calculator'],
    },
    // ---- 4. Balloon payment -------------------------------------------------------------------------------
    {
      ...LOANS, id: 'QB004', slug: 'balloon-payment-calculator', fn: 'qbBalloon', sources: [CFPB_BALLOON, OS_ANNUITY],
      name: 'Balloon Payment Calculator', line: 'Monthly payment and the lump sum due at the end',
      title: 'Balloon Payment Calculator: Loan with a Balloon | LIVDAR',
      description: 'Work out the monthly payment and the balloon payment due at the end of a balloon loan, from an amortization period or a balloon amount you set, with total interest.',
      h1: 'Balloon payment calculator',
      intro: 'Choose how the loan is set up: payments as if repaid over a longer amortization period, with the rest due as a balloon, or a balloon amount you choose. Enter the loan, rate and the years until the balloon is due.',
      inputs: [
        f('mode', 'select', { label: 'Loan set up', default: 'amortize', options: opts([['amortize', 'Payments over an amortization period'], ['target', 'A balloon amount I choose']]) }),
        positive('amount', 'Loan amount', 200000),
        rate('ratePct', 'Interest rate', 6, 0, 50),
        f('termYears', 'integer', { label: 'Balloon due after', suffix: 'years', default: 7, min: 1, max: 40 }),
        f('amortYears', 'integer', { label: 'Amortization period', suffix: 'years', default: 30, min: 1, max: 40, ...when('mode', 'amortize') }),
        amount('balloonAmount', 'Balloon amount', 50000, { crossCheck: true, hint: 'Not more than the loan', ...when('mode', 'target') }),
        currency(),
      ],
      output: {
        headline: money('balloon', 'Balloon payment due'),
        stats: [money('pmt', 'Monthly payment'), int('payments', 'Monthly payments before the balloon'), money('totalPaid', 'Total paid, balloon included'), money('interest', 'Total interest'), pct('balloonPct', 'Balloon as a share of the loan')],
      },
      answer: 'A balloon loan has low regular payments and a large final payment. A 200,000 loan at 6% with payments worked out over 30 years costs 1,199.10 a month; when the balloon falls due after 7 years (84 payments), 179,278.77 is still owed. In all you pay 280,003.26, of which 80,003.26 is interest. Set a balloon amount instead to see the payment it needs.',
      method: [
        'Payment over an amortization period of n months = loan x i / (1 - (1 + i)^-n), i = rate / 12; balloon = the balance after the payments made: loan x (1 + i)^k - payment x ((1 + i)^k - 1) / i.',
        'With a balloon B due after k months, payment = (loan - B / (1 + i)^k) x i / (1 - (1 + i)^-k).',
      ],
      limits: [
        'You must repay or refinance the balloon when it is due; refinancing is not guaranteed. Some balloon mortgages are restricted by law.',
        'Fixed rate and monthly payments; fees are not included.',
      ],
      examples: [
        { id: 'mortgage', title: '200,000 at 6%, 30 year amortization, 7 year balloon', input: { mode: 'amortize', amount: 200000, ratePct: 6, termYears: 7, amortYears: 30 } },
        { id: 'car', title: '30,000 car loan, 10,000 balloon after 5 years', input: { mode: 'target', amount: 30000, ratePct: 7, termYears: 5, balloonAmount: 10000 } },
      ],
      related: ['loan-calculator', 'auto-loan-calculator', 'refinance-calculator', 'pmi-calculator'],
    },
    // ---- 5. Balance transfer ---------------------------------------------------------------------------------
    {
      ...LOANS, id: 'QB005', slug: 'balance-transfer-calculator', fn: 'qbBalanceTransfer', sources: [CFPB_BT],
      name: 'Balance Transfer Calculator', line: 'Interest saved with a 0% transfer, after the fee',
      title: 'Balance Transfer Calculator: Is a 0% Offer Worth It? | LIVDAR',
      description: 'Compare keeping a credit card balance with moving it to a balance transfer card: the fee, the promotional rate, the interest saved and the time to pay it off.',
      h1: 'Balance transfer calculator',
      intro: 'Enter your balance, its APR and what you pay each month, then the transfer fee, the promotional APR and how long it lasts, and the APR afterwards.',
      inputs: [
        positive('balance', 'Balance to transfer', 5000),
        rate('aprPct', 'APR on the current card', 22, 0, 100),
        positive('payment', 'Monthly payment', 250),
        f('feePct', 'number', { label: 'Transfer fee', suffix: '% of the balance', default: 3, min: 0, max: 20, step: 0.1 }),
        rate('introAprPct', 'Promotional APR', 0, 0, 100),
        f('introMonths', 'integer', { label: 'Promotional period', suffix: 'months', default: 15, min: 0, max: 60 }),
        rate('afterAprPct', 'APR after the promotion', 22, 0, 100),
        currency(),
      ],
      output: {
        headline: money('saving', 'Saving with the transfer'),
        stats: [money('costNow', 'Interest if you keep the card'), money('costMoved', 'Fee and interest with the transfer'), money('fee', 'Transfer fee'), months('monthsNow', 'Paid off as now in'), months('monthsMoved', 'Paid off with the transfer in'), money('leftAfterIntro', 'Balance left when the promotion ends'), money('clearIntro', 'Monthly payment to clear it within the promotion')],
        chart: { label: 'Card balance over time', path: 'balances', kind: 'line', x: { path: 'month', label: 'Months from now', format: 'int' }, series: [{ path: 'now', label: 'Keeping the card', format: 'money' }, { path: 'moved', label: 'With the transfer', format: 'money' }], marks: [{ path: 'promoEnds', label: 'Promotion ends', format: 'int' }] },
      },
      answer: 'A transfer saves money when the interest avoided is larger than the fee. A 5,000 balance at 22% APR paid at 250 a month is cleared in 26 months with 1,285.72 of interest. Moved with a 3% fee (150) to 0% for 15 months, 1,400 is left when the offer ends; at 22% afterwards it is cleared in 21 months with 90.78 of interest, so the transfer saves 1,044.94. Paying 343.33 a month would clear it inside the offer.',
      method: [
        'Each month: interest = balance x APR / 12, then the payment is taken off; the months and the interest are added up until the balance is paid.',
        'With the transfer the fee is added to the balance, the promotional APR applies for its months and the standard APR afterwards; saving = interest now - (fee + interest with the transfer).',
        'The chart follows the balance on both paths, read at the end of each year, when the promotion ends and when each is paid off.',
      ],
      limits: [
        'Assumes no new purchases on either card and the same payment every month; card issuers charge interest daily and may set a minimum payment.',
        'A late payment can end a promotional rate early. Check whether the card charges deferred interest.',
      ],
      examples: [
        { id: 'basic', title: '5,000 at 22%: 0% for 15 months, 3% fee', input: { balance: 5000, aprPct: 22, payment: 250, feePct: 3, introAprPct: 0, introMonths: 15, afterAprPct: 22 } },
        { id: 'large', title: '12,000 at 27%: 0% for 21 months, 5% fee', input: { balance: 12000, aprPct: 27, payment: 500, feePct: 5, introAprPct: 0, introMonths: 21, afterAprPct: 24 } },
      ],
      related: ['credit-card-interest-calculator', 'debt-payoff-calculator', 'credit-utilization-calculator', 'finance-charge-calculator', 'blended-rate-calculator'],
    },
    // ---- 6. Finance charge ---------------------------------------------------------------------------------------
    {
      ...LOANS, id: 'QB006', slug: 'finance-charge-calculator', fn: 'qbFinanceCharge', sources: [REGZ_4, REGZ_7],
      name: 'Finance Charge Calculator', line: 'Credit card interest for a billing cycle (average daily balance)',
      title: 'Finance Charge Calculator: Average Daily Balance | LIVDAR',
      description: 'Work out the finance charge on a credit card for one billing cycle with the average daily balance method, from the balance, a payment, a purchase and the APR.',
      h1: 'Credit card finance charge calculator',
      intro: 'Enter the balance at the start of the billing cycle, a payment and a purchase with the day of the cycle each was posted, the days in the cycle and the APR.',
      inputs: [
        amount('balance', 'Balance at the start of the cycle', 1000),
        amount('payment', 'Payment', 400),
        f('paymentDay', 'integer', { label: 'Day of the cycle the payment posted', default: 11, min: 1, max: 31, crossCheck: true }),
        amount('purchases', 'Purchases', 300),
        f('purchaseDay', 'integer', { label: 'Day of the cycle the purchases posted', default: 21, min: 1, max: 31, crossCheck: true }),
        f('days', 'integer', { label: 'Days in the billing cycle', default: 30, min: 1, max: 31 }),
        rate('aprPct', 'APR', 24, 0, 100),
        currency(),
      ],
      output: {
        headline: money('charge', 'Finance charge for the cycle'),
        stats: [money('adb', 'Average daily balance'), { path: 'dprPct', format: 'num3', label: 'Daily periodic rate (%)' }, money('perDay', 'Interest a day at the average balance'), money('endBalance', 'Balance at the end of the cycle')],
      },
      answer: 'Most cards charge interest on the average daily balance. Starting a 30 day cycle at 1,000, paying 400 on day 11 and spending 300 on day 21 gives daily balances that add up to 25,000, an average of 833.33. At 24% APR the daily rate is 24% / 365 = 0.0658%, so the finance charge is 833.33 x 0.000658 x 30 = 16.44.',
      method: [
        'Average daily balance = sum of each day’s balance / days in the cycle; a payment or purchase counts from the day it posts to the end of the cycle.',
        'Finance charge = average daily balance x (APR / 365) x days in the cycle.',
      ],
      limits: [
        'Card issuers state their own method (with or without new purchases, daily compounding, 360 or 365 days), a grace period on purchases when the last balance was paid in full, and minimum charges: check your agreement.',
        'One payment and one purchase are modelled; add the others to the right days yourself.',
      ],
      examples: [
        { id: 'basic', title: '1,000 balance, 400 paid on day 11, 300 spent on day 21', input: { balance: 1000, payment: 400, paymentDay: 11, purchases: 300, purchaseDay: 21, days: 30, aprPct: 24 } },
        { id: 'nopay', title: '2,500 carried, nothing paid, 31 days at 29.99%', input: { balance: 2500, payment: 0, paymentDay: 1, purchases: 0, purchaseDay: 1, days: 31, aprPct: 29.99 } },
      ],
      related: ['credit-card-interest-calculator', 'daily-interest-calculator', 'balance-transfer-calculator'],
    },
    // ---- 7. Daily interest -----------------------------------------------------------------------------------------
    {
      ...LOANS, id: 'QB007', slug: 'daily-interest-calculator', fn: 'qbDailyInterest', sources: [OS_MATH],
      name: 'Daily Interest Calculator', line: 'Interest per day on a balance, on a 365, 360 or 366 day year',
      title: 'Daily Interest Calculator: Interest per Day | LIVDAR',
      description: 'Calculate the interest per day on a loan or savings balance and the interest over a number of days, on a 365, 360 or 366 day year, simple or compounded daily.',
      h1: 'Interest per day calculator',
      intro: 'Enter the balance, the yearly interest rate, the day count basis and the number of days. Lenders often quote per diem interest for a payoff or a closing date.',
      inputs: [
        positive('principal', 'Balance', 250000),
        rate('ratePct', 'Interest rate', 6.5, 0, 100),
        f('basis', 'select', { label: 'Days in the year', default: '365', options: opts([['365', '365 (actual/365)'], ['360', '360 (banker’s year)'], ['366', '366 (leap year)']]) }),
        f('days', 'integer', { label: 'Number of days', default: 30, min: 1, max: 3660 }),
        f('compound', 'select', { label: 'Interest', default: 'no', options: opts([['no', 'Simple (on the balance only)'], ['yes', 'Compounded daily']]) }),
        currency(),
      ],
      output: {
        headline: money('perDay', 'Interest per day'),
        stats: [money('total', 'Interest for the days'), money('endBalance', 'Balance with the interest'), money('simple', 'Simple interest for comparison'), { path: 'dailyRatePct', format: 'num3', label: 'Daily rate (%)' }],
        table: { path: 'rows', columns: [{ path: 'basis', label: 'Days in the year', format: 'int' }, { path: 'perDay', label: 'Per day', format: 'money' }, { path: 'total', label: 'For the days', format: 'money' }] },
      },
      answer: 'Daily interest is the balance times the yearly rate divided by the days in the year. A 250,000 balance at 6.5% costs 250,000 x 0.065 / 365 = 44.52 a day, or 1,335.62 over 30 days. Lenders that count a 360 day year charge 45.14 a day, 1,354.17 for the same 30 days, which is why the day count basis matters.',
      method: [
        'Interest per day = balance x yearly rate / days in the year (365, 360 or 366); simple interest for d days = interest per day x d.',
        'Compounded daily: balance x ((1 + rate / days in the year)^d - 1).',
      ],
      limits: [
        'Your lender’s statement or payoff letter states its own day count and the exact daily amount; payments made during the period change the balance.',
      ],
      examples: [
        { id: 'mortgage', title: '250,000 at 6.5% for 30 days', input: { principal: 250000, ratePct: 6.5, basis: '365', days: 30, compound: 'no' } },
        { id: 'bank', title: '1,000,000 at 5% on a 360 day year, 90 days', input: { principal: 1000000, ratePct: 5, basis: '360', days: 90, compound: 'no' } },
        { id: 'savings', title: '20,000 saved at 4%, compounded daily for a year', input: { principal: 20000, ratePct: 4, basis: '365', days: 365, compound: 'yes' } },
      ],
      related: ['simple-interest-calculator', 'finance-charge-calculator', 'late-payment-interest-calculator'],
    },
    // ---- 8. Cash back ----------------------------------------------------------------------------------------------------
    {
      ...MONEY, id: 'QB008', slug: 'cash-back-calculator', fn: 'qbCashBack', sources: [],
      name: 'Cash Back Calculator', line: 'Yearly card rewards by category, after the annual fee',
      title: 'Cash Back Calculator: Credit Card Rewards a Year | LIVDAR',
      description: 'Work out the cash back a credit card pays in a year from your monthly spending in each category and its rates, after the annual fee, and compare it with a flat rate card.',
      h1: 'Cash back calculator',
      intro: 'Add your monthly spending for each reward category with the card’s cash back rate, the annual fee, and the rate of a simple flat rate card to compare.',
      inputs: [
        f('categories', 'list', {
          label: 'Spending by category', minItems: 1, maxItems: 12,
          default: [{ spend: 600, ratePct: 3 }, { spend: 200, ratePct: 2 }, { spend: 1200, ratePct: 1 }],
          item: [
            f('spend', 'number', { label: 'Spending a month', min: 0, max: QB_MONEY_MAX, default: 0 }),
            f('ratePct', 'number', { label: 'Cash back rate', suffix: '%', min: 0, max: 20, default: 1, step: 0.1 }),
          ],
        }),
        amount('annualFee', 'Annual fee', 95),
        f('flatPct', 'number', { label: 'Flat rate card to compare', suffix: '%', default: 2, min: 0, max: 20, step: 0.1 }),
        currency(),
      ],
      output: {
        headline: money('net', 'Cash back a year after the fee'),
        stats: [money('reward', 'Cash back before the fee'), money('monthly', 'Cash back a month on average'), money('spend', 'Spending a year'), pct('effectivePct', 'Effective rate after the fee'), money('flat', 'Flat rate card a year'), { path: 'versusFlat', format: 'moneySigned', label: 'This card against the flat rate card' }],
        table: { path: 'rows', columns: [{ path: 'category', label: 'Category', format: 'int' }, { path: 'yearly', label: 'Spending a year', format: 'money' }, { path: 'ratePct', label: 'Rate (%)', format: 'num2' }, { path: 'reward', label: 'Cash back', format: 'money' }] },
      },
      answer: 'Cash back is each category’s spending times its rate. Spending 600 a month on groceries at 3%, 200 on fuel at 2% and 1,200 on everything else at 1% earns 216 + 48 + 144 = 408 a year; after a 95 annual fee you keep 313, an effective 1.30% on 24,000 of spending. A no fee 2% flat card would pay 480, 167 more.',
      method: [
        'Cash back a year = sum of (monthly spending x 12 x category rate); net = cash back - annual fee; effective rate = net / yearly spending x 100.',
        'Flat rate card = yearly spending x its rate, to compare.',
      ],
      limits: [
        'Category caps, rotating categories, sign up bonuses and the value of points are not modelled. Interest on a balance you do not pay in full usually costs more than any reward.',
      ],
      examples: [
        { id: 'family', title: 'Groceries, fuel and the rest, 95 fee', input: { categories: [{ spend: 600, ratePct: 3 }, { spend: 200, ratePct: 2 }, { spend: 1200, ratePct: 1 }], annualFee: 95, flatPct: 2 } },
        { id: 'dining', title: 'Dining at 4%, no fee', input: { categories: [{ spend: 400, ratePct: 4 }, { spend: 800, ratePct: 1.5 }], annualFee: 0, flatPct: 2 } },
      ],
      related: ['credit-utilization-calculator', 'budget-calculator', 'credit-card-interest-calculator'],
    },
    // ---- 9. Car affordability -------------------------------------------------------------------------------------------
    {
      ...LOANS, id: 'QB009', slug: 'car-affordability-calculator', fn: 'qbCarAffordability', sources: [OS_ANNUITY],
      name: 'Car Affordability Calculator', line: 'The car price your monthly budget can pay for',
      title: 'Car Affordability Calculator: How Much Car Can I Afford? | LIVDAR',
      description: 'Work back from the monthly car payment you can afford to the car price: the loan it repays at your APR and term, plus down payment and trade in, after tax and fees.',
      h1: 'How much car can I afford?',
      intro: 'Enter the monthly payment you are comfortable with, the APR and term of the loan, your down payment and trade in, the sales tax and the fees. Add your monthly income to see the payment’s share of it.',
      inputs: [
        positive('payment', 'Monthly payment you can afford', 500),
        rate('aprPct', 'Loan APR', 7, 0, 40),
        f('months', 'select', { label: 'Loan term', default: '60', options: opts([['24', '24 months'], ['36', '36 months'], ['48', '48 months'], ['60', '60 months'], ['72', '72 months'], ['84', '84 months']]) }),
        amount('down', 'Down payment', 3000),
        amount('tradeIn', 'Trade in value', 2000),
        f('taxPct', 'number', { label: 'Sales tax', suffix: '%', default: 7, min: 0, max: 30, step: 0.01 }),
        f('taxBase', 'select', { label: 'Tax charged on', default: 'price', options: opts([['price', 'The full price'], ['net', 'The price minus the trade in']]) }),
        amount('fees', 'Fees (registration, documents)', 500),
        amount('income', 'Your monthly income (optional)', 6000, { hint: '0 to leave out' }),
        currency(),
      ],
      output: {
        headline: money('price', 'Car price you can afford'),
        stats: [money('loan', 'Loan the payment repays'), money('tax', 'Sales tax'), money('interest', 'Interest over the loan'), money('totalCost', 'Total paid: down payment, trade in and payments'), pct('incomePct', 'Payment as a share of income')],
      },
      answer: 'Start from the payment: 500 a month for 60 months at 7% APR repays a loan of 25,251. Add a 3,000 down payment and a 2,000 trade in, take off 500 of fees, and the 29,751 left must cover the price plus 7% tax: 29,751 / 1.07 = 27,804.67. You would pay 4,749 of interest, and the payment is 8.33% of a 6,000 monthly income.',
      method: [
        'Loan = payment x (1 - (1 + i)^-n) / i, with i = APR / 12 and n the months.',
        'Tax on the full price: price = (loan + down payment + trade in - fees) / (1 + tax). Tax on the price minus the trade in: price = (loan + down payment + trade in x (1 + tax) - fees) / (1 + tax).',
      ],
      limits: [
        'Insurance, fuel, maintenance and depreciation are not included: budget for them on top of the payment.',
        'Your rate depends on your credit; tax rules and fees depend on where you register the car.',
      ],
      examples: [
        { id: 'basic', title: '500 a month for 60 months at 7%', input: { payment: 500, aprPct: 7, months: '60', down: 3000, tradeIn: 2000, taxPct: 7, taxBase: 'price', fees: 500, income: 6000 } },
        { id: 'net', title: 'Same budget, tax on the price minus the trade in', input: { payment: 500, aprPct: 7, months: '60', down: 3000, tradeIn: 2000, taxPct: 7, taxBase: 'net', fees: 500, income: 6000 } },
        { id: 'short', title: '650 a month for 48 months at 5.9%', input: { payment: 650, aprPct: 5.9, months: '48', down: 5000, tradeIn: 0, taxPct: 6, taxBase: 'price', fees: 400, income: 0 } },
      ],
      related: ['auto-loan-calculator', 'lease-vs-buy-car-calculator', 'home-affordability-calculator', 'balloon-payment-calculator'],
    },
    // ---- 10. 529 ---------------------------------------------------------------------------------------------------------
    {
      ...MONEY, id: 'QB010', productCurrency: 'USD', slug: '529-calculator', fn: 'qb529', sources: [INV_529, OS_ANNUITY],
      name: '529 Calculator', line: 'College savings in a 529 plan against the future cost',
      title: '529 Calculator: College Savings Plan Projection | LIVDAR',
      description: 'Project a 529 college savings plan: the balance when college starts, the future college cost from your cost figure, the share covered and the monthly saving needed.',
      h1: '529 college savings calculator',
      intro: 'Enter what is saved now, the monthly contribution, an assumed return and the years until college. Enter today’s yearly cost of the college you have in mind and how fast you expect it to rise.',
      inputs: [
        amount('savings', 'Saved in the 529 plan now', 5000),
        amount('monthly', 'Monthly contribution', 250),
        rate('returnPct', 'Yearly return (assumption)', 6, 0, 20),
        f('years', 'integer', { label: 'Years until college', default: 15, min: 0, max: 25 }),
        amount('costToday', 'Yearly college cost in today’s money', 25000, { hint: 'Tuition, fees, room and board: your own figure' }),
        rate('costGrowthPct', 'College cost increase', 4, 0, 15),
        f('collegeYears', 'integer', { label: 'Years of college', default: 4, min: 1, max: 8 }),
        currency(),
      ],
      output: {
        headline: money('balance', 'Balance when college starts'),
        stats: [money('cost', 'Projected cost of college'), pct('coveredPct', 'Share of the cost covered'), money('gap', 'Gap still to fund'), money('needed', 'Monthly contribution to cover it all'), money('paidIn', 'Total contributed'), money('growth', 'Investment growth')],
        chart: { label: 'Balance against the cost of college', path: 'rows', start: 'first', kind: 'area', x: { path: 'year', label: 'Year', format: 'int' }, series: [{ path: 'balance', label: 'Projected balance', format: 'money' }, { path: 'paidIn', label: 'Contributed so far', format: 'money' }], marks: [{ path: 'cost', label: 'Cost of college', format: 'money', axis: 'y' }] },
        table: { path: 'rows', columns: [{ path: 'year', label: 'Year', format: 'int' }, { path: 'paidIn', label: 'Contributed so far', format: 'money' }, { path: 'balance', label: 'Projected balance', format: 'money' }] },
      },
      answer: 'A 529 plan grows tax free when spent on qualified education. 5,000 saved now plus 250 a month at a 6% return grows to 84,975.15 in 15 years, of which 34,975.15 is growth. If a year of college costs 25,000 today and rises 4% a year, four years starting in 15 years cost 191,191.04, so the plan covers 44.45%. Covering it all would take about 615.23 a month.',
      method: [
        'Balance = savings x (1 + i)^n + contribution x ((1 + i)^n - 1) / i, with i = yearly return / 12 and n the months until college.',
        'Cost = sum over the college years k = 0, 1, ... of today’s cost x (1 + cost increase)^(years until college + k); monthly needed = (cost - savings x (1 + i)^n) x i / ((1 + i)^n - 1).',
        'The chart follows the balance and the contributions year by year until college starts, with the projected cost of college as the line to reach.',
      ],
      limits: [
        'Returns are not guaranteed and the plan’s investments can lose value; fees, state tax benefits, financial aid and contribution limits are not modelled.',
        'Withdrawals not used for qualified education expenses can owe income tax and a penalty on the earnings.',
      ],
      examples: [
        { id: 'newborn', title: 'From birth: 5,000 now and 250 a month', input: { savings: 5000, monthly: 250, returnPct: 6, years: 15, costToday: 25000, costGrowthPct: 4, collegeYears: 4 } },
        { id: 'late', title: 'Starting at 10: 500 a month for 8 years', input: { savings: 0, monthly: 500, returnPct: 5, years: 8, costToday: 30000, costGrowthPct: 4, collegeYears: 4 } },
      ],
      related: ['compound-interest-calculator', 'sip-calculator', 'millionaire-calculator'],
    },
    // ---- 11. Millionaire -------------------------------------------------------------------------------------------------
    {
      ...MONEY, id: 'QB011', slug: 'millionaire-calculator', fn: 'qbMillionaire', sources: [OS_ANNUITY],
      name: 'Millionaire Calculator', line: 'When your savings reach a million, and what it takes',
      title: 'Millionaire Calculator: When Will I Be a Millionaire? | LIVDAR',
      description: 'Find out at what age your savings and monthly investing reach one million or any target, the monthly amount needed by a chosen age, and the target in today’s money.',
      h1: 'Millionaire calculator',
      intro: 'Enter your age, what you have saved, what you add each month and an assumed yearly return. The target is one million by default: change it to any amount, and set the age you would like to reach it by.',
      inputs: [
        f('age', 'integer', { label: 'Your age', default: 30, min: 0, max: 100 }),
        amount('savings', 'Saved and invested now', 20000),
        amount('monthly', 'Added each month', 1000),
        rate('returnPct', 'Yearly return (assumption)', 7, 0, 30),
        positive('target', 'Target', 1000000),
        f('targetAge', 'integer', { label: 'Age you would like to reach it by', default: 60, min: 1, max: 120, crossCheck: true }),
        rate('inflationPct', 'Inflation', 2.5, 0, 20),
        currency(),
      ],
      output: {
        headline: n1('ageThen', 'Age when you reach the target'),
        stats: [n1('years', 'Years from now'), txt('verdict', 'Time to the target'), money('needed', 'Monthly amount to reach it by your chosen age'), money('atTargetAge', 'Balance at your chosen age as now'), money('realValue', 'The target in today’s money then')],
        chart: { label: 'Balance by age', path: 'byAge', kind: 'line', x: { path: 'age', label: 'Age', format: 'int' }, series: [{ path: 'balance', label: 'Balance', format: 'money' }], marks: [{ path: 'goal', label: 'Target', format: 'money', axis: 'y' }, { path: 'ageThen', label: 'Reached at age', format: 'num1' }, { path: 'lateAge', label: 'Your chosen age', format: 'int' }] },
      },
      answer: 'Compound growth does most of the work over long periods. At 30, with 20,000 invested and 1,000 added each month at a 7% yearly return, you reach 1,000,000 after 312 months, at 56. To get there by 60 instead, 686.63 a month would be enough. With 2.5% inflation, that million would buy what 526,234.72 buys today.',
      method: [
        'Each month: balance = balance x (1 + return / 12) + monthly amount, until the balance reaches the target.',
        'Monthly amount for a target by an age: (target - savings x (1 + i)^n) x i / ((1 + i)^n - 1), with i = return / 12 and n the months; today’s money = target / (1 + inflation)^years.',
        'The chart follows the balance at each age from now to the later of the age you reach the target and the age you chose, with the target as a line.',
      ],
      limits: [
        'Returns vary from year to year and can be negative; taxes and fees lower them. The result is an illustration, not a forecast.',
      ],
      examples: [
        { id: 'thirty', title: 'Age 30, 20,000 saved, 1,000 a month at 7%', input: { age: 30, savings: 20000, monthly: 1000, returnPct: 7, target: 1000000, targetAge: 60, inflationPct: 2.5 } },
        { id: 'young', title: 'Age 22, nothing saved, 400 a month at 8%', input: { age: 22, savings: 0, monthly: 400, returnPct: 8, target: 1000000, targetAge: 65, inflationPct: 2.5 } },
        { id: 'two', title: 'Age 40, target 2,000,000 by 65', input: { age: 40, savings: 250000, monthly: 2000, returnPct: 6, target: 2000000, targetAge: 65, inflationPct: 3 } },
      ],
      related: ['fire-calculator', 'compound-interest-calculator', 'retirement-savings-calculator', 'lifetime-earnings-calculator', '529-calculator'],
    },
    // ---- 12. Lifetime earnings ----------------------------------------------------------------------------------------------
    {
      ...MONEY, id: 'QB012', category: 'work', family: 'pay', slug: 'lifetime-earnings-calculator', fn: 'qbLifetimeEarnings', sources: [OS_MATH],
      name: 'Lifetime Earnings Calculator', line: 'Everything you will earn until retirement',
      title: 'Lifetime Earnings Calculator: Career Pay Until Retirement | LIVDAR',
      description: 'Add up what you will earn from now until retirement from your salary and yearly raise, with your final salary, the average and the total in today’s money.',
      h1: 'Lifetime earnings calculator',
      intro: 'Enter your age, the age you plan to retire, your gross salary a year and the raise you expect each year. Inflation turns the total into today’s money.',
      inputs: [
        f('age', 'integer', { label: 'Your age now', default: 30, min: 14, max: 90 }),
        f('retireAge', 'integer', { label: 'Retirement age', default: 67, min: 15, max: 100, crossCheck: true }),
        amount('salary', 'Gross salary a year now', 60000),
        rate('raisePct', 'Yearly raise', 3, -10, 20),
        rate('inflationPct', 'Inflation', 2.5, 0, 20),
        currency(),
      ],
      output: {
        headline: money('total', 'Earnings until retirement'),
        stats: [money('real', 'In today’s money'), money('finalSalary', 'Salary in the last year'), money('average', 'Average a year'), int('years', 'Years of work')],
        table: { path: 'rows', columns: [{ path: 'age', label: 'Age', format: 'int' }, { path: 'salary', label: 'Salary that year', format: 'money' }, { path: 'cumulative', label: 'Earned so far', format: 'money' }] },
      },
      answer: 'Lifetime earnings add up each year’s salary as it grows. At 30, earning 60,000 a year with 3% raises, you earn 37 more salaries before retiring at 67: 3,970,453.36 in all, ending at 173,896.70 a year. Because prices also rise, 2.5% inflation makes that worth 2,426,495.40 in today’s money, an average of 107,309.55 a year in the money of each year.',
      method: [
        'Total = sum over k = 0 to n - 1 of salary x (1 + raise)^k, with n = retirement age - age now.',
        'In today’s money = sum of salary x (1 + raise)^k / (1 + inflation)^k.',
      ],
      limits: [
        'Gross pay only: taxes, bonuses, career breaks, job changes and pension contributions are not modelled.',
      ],
      examples: [
        { id: 'basic', title: 'Age 30, 60,000, 3% raises until 67', input: { age: 30, retireAge: 67, salary: 60000, raisePct: 3, inflationPct: 2.5 } },
        { id: 'grad', title: 'Graduate at 22 on 45,000, 4% raises until 65', input: { age: 22, retireAge: 65, salary: 45000, raisePct: 4, inflationPct: 2.5 } },
      ],
      related: ['salary-converter', 'pay-raise-calculator', 'millionaire-calculator'],
    },
    // ---- 13. Opportunity cost -------------------------------------------------------------------------------------------------
    {
      ...MONEY, id: 'QB013', slug: 'opportunity-cost-calculator', fn: 'qbOpportunityCost', sources: [OS_OPP, OS_ANNUITY],
      name: 'Opportunity Cost Calculator', line: 'What money spent or tied up could have become',
      title: 'Opportunity Cost Calculator: The Cost of a Choice | LIVDAR',
      description: 'Work out the opportunity cost of spending or tying up money: what a lump sum or a monthly amount would grow to in the best alternative, against your choice.',
      h1: 'Opportunity cost calculator',
      intro: 'Enter the amount, once or every month, the return of the best alternative you give up and the return of your choice (-100% if the money is simply spent), and the years.',
      inputs: [
        f('mode', 'select', { label: 'The money is', default: 'once', options: opts([['once', 'One amount now'], ['monthly', 'An amount every month']]) }),
        positive('amount', 'Amount', 30000),
        rate('altPct', 'Return of the best alternative', 7, -50, 50),
        rate('choicePct', 'Return of your choice', -100, -100, 50, { hint: '-100% if the money is spent and keeps no value' }),
        f('years', 'integer', { label: 'Years', default: 10, min: 1, max: 80 }),
        currency(),
      ],
      output: {
        headline: money('cost', 'Opportunity cost'),
        stats: [money('alt', 'Value in the best alternative'), money('choice', 'Value of your choice'), money('spent', 'Money put in'), money('growth', 'Growth given up in the alternative')],
        chart: { label: 'Value over the years', path: 'yearly', kind: 'line', x: { path: 'year', label: 'Year', format: 'int' }, series: [{ path: 'alt', label: 'Best alternative', format: 'money' }, { path: 'choice', label: 'Your choice', format: 'money' }, { path: 'spent', label: 'Money put in', format: 'money' }] },
      },
      answer: 'Opportunity cost is the value of the best alternative you give up. Spending 30,000 today instead of investing it at 7% a year gives up 30,000 x 1.07^10 = 59,014.54 in 10 years: that is the opportunity cost if the purchase keeps no value. Spending 200 a month for 10 years gives up 34,616.96. If your choice also earns something, the cost is the difference between the two.',
      method: [
        'Opportunity cost = value of the best alternative - value of the option chosen, both after the same years.',
        'One amount: value = amount x (1 + return)^years. Monthly: value = amount x ((1 + i)^n - 1) / i, with i = return / 12 and n the months.',
        'The chart follows both values and the money put in year by year; the gap between the two values is the opportunity cost at that year.',
      ],
      limits: [
        'The alternative’s return is an assumption; risk, taxes, inflation and what the choice gives you in use are left out.',
      ],
      examples: [
        { id: 'car', title: '30,000 spent instead of invested at 7% for 10 years', input: { mode: 'once', amount: 30000, altPct: 7, choicePct: -100, years: 10 } },
        { id: 'habit', title: '200 a month for 10 years', input: { mode: 'monthly', amount: 200, altPct: 7, choicePct: -100, years: 10 } },
        { id: 'cash', title: '50,000 in a 2% account instead of a 6% fund, 15 years', input: { mode: 'once', amount: 50000, altPct: 6, choicePct: 2, years: 15 } },
      ],
      related: ['compound-interest-calculator', 'future-value-calculator', 'comparative-advantage-calculator', 'car-affordability-calculator'],
    },
    // ---- 14. DSCR ------------------------------------------------------------------------------------------------------------------
    {
      ...HOUSING, id: 'QB014', slug: 'dscr-calculator', fn: 'qbDscr', sources: [OS_SOLV, OS_ANNUITY],
      name: 'DSCR Calculator', line: 'Debt service coverage and the largest loan the income supports',
      title: 'DSCR Calculator: Debt Service Coverage Ratio | LIVDAR',
      description: 'Calculate the debt service coverage ratio of a rental or business loan from net operating income and loan payments, and the largest loan at a lender’s minimum DSCR.',
      h1: 'Debt service coverage ratio (DSCR) calculator',
      intro: 'Enter the net operating income for a year and either the loan (amount, rate and term) or the yearly debt service. Set the minimum DSCR your lender asks for.',
      inputs: [
        f('noi', 'number', { label: 'Net operating income a year', default: 120000, min: -QB_MONEY_MAX, max: QB_MONEY_MAX, hint: 'Income after running costs, before loan payments' }),
        f('mode', 'select', { label: 'Debt payments from', default: 'loan', options: opts([['loan', 'The loan amount, rate and term'], ['service', 'Yearly debt service I know']]) }),
        positive('loanAmount', 'Loan amount', 1200000, when('mode', 'loan')),
        rate('ratePct', 'Interest rate', 6.5, 0, 30),
        f('years', 'integer', { label: 'Amortization', suffix: 'years', default: 25, min: 1, max: 40 }),
        positive('debtService', 'Yearly debt service (principal and interest)', 90000, when('mode', 'service')),
        f('targetDscr', 'number', { label: 'Lender’s minimum DSCR', default: 1.25, min: 0.5, max: 5, step: 0.01, hint: 'From your lender' }),
        currency(),
      ],
      output: {
        headline: n2('dscr', 'DSCR'),
        stats: [money('debtService', 'Debt service a year'), { path: 'cashAfter', format: 'moneySigned', label: 'Income left after debt service' }, money('maxDebtService', 'Most debt service at the minimum DSCR'), money('maxLoan', 'Largest loan at the minimum DSCR'), txt('verdict', 'Reading')],
      },
      answer: 'DSCR is the yearly net operating income divided by the yearly loan payments. A property earning 120,000 of NOI with a 1,200,000 loan at 6.5% over 25 years pays 97,229.83 a year, a DSCR of 1.23: it covers the payments but misses a 1.25 minimum. At 1.25 the income supports 96,000 of debt service, a loan of 1,184,821.56 at the same rate and term.',
      method: [
        'DSCR = net operating income / annual debt service, with debt service = 12 x the monthly payment loan x i / (1 - (1 + i)^-n).',
        'Most debt service = NOI / minimum DSCR; largest loan = the present value of that payment over the same term at the same rate.',
      ],
      limits: [
        'Lenders define NOI in their own way (vacancy allowances, reserves, management fees) and set their own minimum; their figure decides.',
      ],
      examples: [
        { id: 'rental', title: '120,000 NOI, 1,200,000 at 6.5% over 25 years', input: { noi: 120000, mode: 'loan', loanAmount: 1200000, ratePct: 6.5, years: 25, targetDscr: 1.25 } },
        { id: 'service', title: '85,000 NOI against 60,000 of debt service', input: { noi: 85000, mode: 'service', debtService: 60000, ratePct: 7, years: 30, targetDscr: 1.2 } },
      ],
      related: ['cap-rate-calculator', 'rental-property-cash-flow-calculator', 'loan-to-value-calculator'],
    },
    // ---- 15. ARV ---------------------------------------------------------------------------------------------------------------------
    {
      // No source: the figures come from the comparable sales entered, and no source in the toolkit
      // covers the after repair value (the insurance guide on actual cash value is unrelated).
      ...HOUSING, id: 'QB015', slug: 'arv-calculator', fn: 'qbArv', sources: [],
      name: 'ARV Calculator', line: 'After repair value from comparable sales, and a maximum offer',
      title: 'ARV Calculator: After Repair Value and Max Offer | LIVDAR',
      description: 'Estimate the after repair value of a property from comparable sales per square foot or metre, then the most to offer under your own rule percentage and repair budget.',
      h1: 'After repair value (ARV) calculator',
      intro: 'Add recent sales of renovated homes like the one you are looking at, with their price and floor area, then the area of the property, your repair budget and the rule percentage you work with.',
      inputs: [
        f('comps', 'list', {
          label: 'Comparable sales', minItems: 1, maxItems: 10,
          default: [{ price: 304000, area: 1600 }, { price: 330000, area: 1500 }, { price: 285000, area: 1500 }],
          item: [
            f('price', 'number', { label: 'Sale price', exclusiveMin: 0, max: QB_MONEY_MAX, default: 100000 }),
            f('area', 'number', { label: 'Floor area (sq ft or m²)', exclusiveMin: 0, max: 1e7, default: 1000 }),
          ],
        }),
        f('area', 'number', { label: 'Floor area of the property', suffix: 'same unit', default: 1550, exclusiveMin: 0, max: 1e7 }),
        amount('repairs', 'Repair budget', 40000),
        f('rulePct', 'number', { label: 'Your rule percentage', suffix: '% of the ARV', default: 70, min: 1, max: 100, step: 1, hint: 'The share of the ARV you are prepared to pay in, before repairs' }),
        amount('purchase', 'Asking price (optional)', 170000),
        currency(),
      ],
      output: {
        headline: money('arv', 'After repair value (ARV)'),
        stats: [money('perArea', 'Average price per unit of area'), money('maxOffer', 'Maximum offer'), money('allIn', 'Asking price plus repairs'), pct('allInPct', 'All in as a share of the ARV'), { path: 'equity', format: 'moneySigned', label: 'ARV minus asking price and repairs' }],
        table: { path: 'rows', columns: [{ path: 'comp', label: 'Sale', format: 'int' }, { path: 'price', label: 'Price', format: 'money' }, { path: 'area', label: 'Area', format: 'num2' }, { path: 'perArea', label: 'Price per unit', format: 'money' }] },
      },
      answer: 'ARV estimates what a property will sell for once repaired, from similar renovated homes. Sales at 304,000 for 1,600 sq ft, 330,000 for 1,500 and 285,000 for 1,500 average 200 per sq ft, so a 1,550 sq ft house has an ARV of 310,000. Under a 70% rule with a 40,000 repair budget the most to offer is 310,000 x 0.7 - 40,000 = 177,000.',
      method: [
        'ARV = average of (sale price / floor area) of the comparable sales x floor area of the property.',
        'Maximum offer = ARV x rule percentage - repair budget; the margin left covers your selling, holding and financing costs and the profit.',
      ],
      limits: [
        'Only as good as the comparables: use recent sales of similar homes nearby, in the same condition you plan to reach. An appraisal or a local agent gives a firmer figure.',
        'The rule percentage is your own: costs and margins differ by market and project.',
      ],
      examples: [
        { id: 'flip', title: 'Three comparables, 1,550 sq ft, 40,000 of repairs', input: { comps: [{ price: 304000, area: 1600 }, { price: 330000, area: 1500 }, { price: 285000, area: 1500 }], area: 1550, repairs: 40000, rulePct: 70, purchase: 170000 } },
        { id: 'metric', title: 'Flat of 85 m², two sales, 25,000 of works', input: { comps: [{ price: 255000, area: 80 }, { price: 280000, area: 90 }], area: 85, repairs: 25000, rulePct: 75, purchase: 180000 } },
      ],
      related: ['rental-property-cash-flow-calculator', 'cap-rate-calculator', 'price-per-acre-calculator', 'dscr-calculator'],
    },
    // ---- 16. Actual cash value ------------------------------------------------------------------------------------------------------
    {
      ...MONEY, id: 'QB016', slug: 'actual-cash-value-calculator', fn: 'qbActualCashValue', sources: [CDI_HOME],
      name: 'Actual Cash Value Calculator', line: 'Replacement cost minus depreciation, and the insurance payout',
      title: 'Actual Cash Value Calculator: ACV for an Insurance Claim | LIVDAR',
      description: 'Estimate the actual cash value of a damaged or stolen item for an insurance claim: replacement cost minus depreciation for its age, and the payout after the deductible.',
      h1: 'Actual cash value (ACV) calculator',
      intro: 'Enter what it costs to replace the item new, its age and its expected useful life, or a yearly depreciation rate. Add your deductible to see the payout under an actual cash value policy.',
      inputs: [
        f('method', 'select', { label: 'Depreciation', default: 'life', options: opts([['life', 'From the useful life'], ['rate', 'A yearly rate']]) }),
        positive('cost', 'Replacement cost (new, like kind and quality)', 1000),
        f('age', 'number', { label: 'Age of the item', suffix: 'years', default: 3, min: 0, max: 100, step: 0.5 }),
        f('life', 'number', { label: 'Useful life', suffix: 'years', default: 10, exclusiveMin: 0, max: 100, step: 0.5, ...when('method', 'life') }),
        f('ratePct', 'number', { label: 'Depreciation a year', suffix: '%', default: 10, min: 0, max: 100, step: 0.5, ...when('method', 'rate') }),
        f('floorPct', 'number', { label: 'Lowest value kept', suffix: '% of the cost', default: 0, min: 0, max: 100, step: 1, hint: 'Some insurers never depreciate below a floor' }),
        amount('deductible', 'Deductible', 250),
        currency(),
      ],
      output: {
        headline: money('acv', 'Actual cash value'),
        stats: [money('depreciation', 'Depreciation'), pct('depreciationPct', 'Depreciation as a share of the cost'), money('payout', 'Payout after the deductible (actual cash value policy)'), money('payoutRc', 'Payout after the deductible (replacement cost policy)')],
      },
      answer: 'Actual cash value is the replacement cost minus depreciation. A television that costs 1,000 to replace, 3 years into a 10 year useful life, has lost 3 / 10 = 30% of its value: its ACV is 700. With a 250 deductible an actual cash value policy pays 450, while a replacement cost policy would pay 750 once the item is replaced.',
      method: [
        'Depreciation = replacement cost x age / useful life (or x yearly rate x age), never below the floor you set; ACV = replacement cost - depreciation.',
        'Payout = ACV - deductible under an actual cash value policy; replacement cost - deductible under a replacement cost policy.',
      ],
      limits: [
        'Insurers use their own depreciation tables, condition and market value, and policy limits; for a total loss of a building, ACV may be its fair market value. Your adjuster’s figure decides.',
      ],
      examples: [
        { id: 'tv', title: 'Television: 1,000 new, 3 of 10 years used', input: { method: 'life', cost: 1000, age: 3, life: 10, floorPct: 0, deductible: 250 } },
        { id: 'roof', title: 'Roof: 18,000 new, 12 of 20 years used', input: { method: 'life', cost: 18000, age: 12, life: 20, floorPct: 0, deductible: 1000 } },
        { id: 'rate', title: 'Laptop at 25% a year for 5 years, 10% floor', input: { method: 'rate', cost: 1500, age: 5, ratePct: 25, floorPct: 10, deductible: 100 } },
      ],
      related: ['depreciation-calculator', 'net-worth-calculator', 'arv-calculator', 'loss-ratio-calculator'],
    },
    // ---- 17. Price per acre --------------------------------------------------------------------------------------------------------
    {
      ...BASE, simulation: undefined, category: 'everyday', family: 'home', cta: 'move', cta2: 'areas', id: 'QB017', slug: 'price-per-acre-calculator', fn: 'qbPricePerAcre', sources: [NIST],
      name: 'Price per Acre Calculator', line: 'Land price per acre, hectare, square foot and square metre',
      title: 'Price per Acre Calculator: Land Price per Acre and Hectare | LIVDAR',
      description: 'Work out the price per acre of land from its price and size in acres, hectares, square feet or square metres, or the total price from a price per acre or hectare.',
      h1: 'Price per acre calculator',
      intro: 'Enter the price and the size of the land in any unit to compare it per acre, hectare, square foot and square metre, or enter a price per unit and the size for the total.',
      inputs: [
        f('find', 'select', { label: 'Find', default: 'perArea', options: opts([['perArea', 'Price per acre from the total'], ['total', 'Total price from a price per unit']]) }),
        positive('price', 'Total price', 250000, when('find', 'perArea')),
        positive('pricePer', 'Price per unit of area', 20000, when('find', 'total')),
        f('area', 'number', { label: 'Land size', default: 12.5, exclusiveMin: 0, max: 1e9, step: 0.01 }),
        f('unit', 'select', { label: 'Unit', default: 'acre', options: opts([['acre', 'acres'], ['ha', 'hectares'], ['sqft', 'square feet'], ['m2', 'square metres']]), presets: { acre: { area: 12.5 }, ha: { area: 5 }, sqft: { area: 544500 }, m2: { area: 50000 } } }),
        { ...currency(), advanced: false },
      ],
      output: {
        headline: money('headline', 'Result (price per unit, or the total)'),
        stats: [money('total', 'Total price'), money('perAcre', 'Price per acre'), money('perHa', 'Price per hectare'), { path: 'perSqft', format: 'money4', label: 'Price per square foot' }, { path: 'perM2', format: 'money4', label: 'Price per square metre' }, n2('acres', 'Size in acres'), n2('hectares', 'Size in hectares')],
      },
      answer: 'Divide the price by the size in acres. A 12.5 acre plot for 250,000 costs 250,000 / 12.5 = 20,000 an acre. An acre is 4,046.86 m², so the same land is 5.06 hectares at 49,421.08 a hectare, or 0.46 a square foot. Going the other way, 8 hectares at 30,000 a hectare cost 240,000.',
      method: [
        'Price per unit = total price / size in that unit; total = price per unit x size.',
        '1 acre = 43,560 sq ft = 4,046.8564224 m²; 1 hectare = 10,000 m² = 2.4711 acres; 1 sq ft = 0.09290304 m² (NIST SP 811).',
      ],
      limits: [
        'A price per acre compares land of similar use and access only: buildings, water rights, zoning and road frontage change the value of each acre.',
      ],
      examples: [
        { id: 'acres', title: '12.5 acres for 250,000', input: { find: 'perArea', price: 250000, area: 12.5, unit: 'acre' } },
        { id: 'hectares', title: '8 hectares at 30,000 a hectare', input: { find: 'total', pricePer: 30000, area: 8, unit: 'ha' } },
        { id: 'lot', title: 'A 21,780 sq ft lot for 95,000', input: { find: 'perArea', price: 95000, area: 21780, unit: 'sqft' } },
      ],
      related: ['acres-to-hectares', 'square-feet-to-acres', 'unit-price-calculator', 'arv-calculator'],
    },
    // ---- 18. Money change -----------------------------------------------------------------------------------------------------------
    {
      ...BASE, simulation: undefined, category: 'everyday', family: 'shopping', cta: 'work', cta2: 'stay', id: 'QB018', slug: 'money-change-calculator', fn: 'qbMoneyChange', sources: [],
      name: 'Money Change Calculator', line: 'Change due and the fewest notes and coins to give',
      title: 'Money Change Calculator: Change Due in Notes and Coins | LIVDAR',
      description: 'Work out the change due from the price and the amount paid, and how to give it with notes and coins, largest first, in 12 common currencies such as USD, EUR and GBP.',
      h1: 'Money change calculator',
      intro: 'Enter the price and the amount the customer paid, and pick the currency. The change is counted out the way a cashier does, from the largest note or coin down.',
      inputs: [
        f('price', 'number', { label: 'Price', default: 37.63, min: 0, max: 1e9, step: 0.01 }),
        f('paid', 'number', { label: 'Amount paid', default: 50, min: 0, max: 1e9, step: 0.01 }),
        f('rare', 'select', { label: 'Rarely used pieces', default: 'no', options: opts([['no', 'Leave out the US $2 note and the 50¢ and $1 coins'], ['yes', 'Use every note and coin in circulation']]) }),
        { ...currency(), advanced: false },
      ],
      output: {
        headline: money('change', 'Change due'),
        stats: [money('owed', 'Still owed (paid less than the price)'), int('pieces', 'Pieces to give'), int('notes', 'Notes'), int('coins', 'Coins'), money('remainder', 'Below the smallest coin (round in cash)'), txt('list', 'Note')],
        table: { path: 'rows', columns: [{ path: 'value', label: 'Note or coin', format: 'num2' }, { path: 'kind', label: 'Kind', format: 'text' }, { path: 'count', label: 'How many', format: 'int' }, { path: 'subtotal', label: 'Subtotal', format: 'money' }] },
      },
      answer: 'Change is the amount paid minus the price, counted out from the largest piece down. For a price of 37.63 paid with 50 US dollars the change is 12.37: one 10 dollar bill, two 1 dollar bills, a quarter, a dime and two pennies, 7 pieces. In euros, 36.55 of change is a 20, a 10 and a 5 euro note, then a 1 euro, a 50 cent and a 5 cent coin.',
      method: [
        'Change due = amount paid - price, worked in thousandths so that the cents are exact.',
        'Largest first: take as many of the largest note or coin as fit, then the next, down to the smallest coin of the currency (the denomination lists of the money counter, from each central bank or mint).',
      ],
      limits: [
        'A till may lack some notes or coins; where the smallest coin is above a cent or rounding rules apply in cash (as in Switzerland), the amount left below the smallest coin is shown.',
        'Notes and coins are listed for 12 currencies; for others only the change due is shown.',
      ],
      examples: [
        { id: 'usd', title: '37.63 paid with 50 dollars', input: { price: 37.63, paid: 50, rare: 'no', currency: 'USD' } },
        { id: 'eur', title: '13.45 paid with 50 euros', input: { price: 13.45, paid: 50, rare: 'no', currency: 'EUR' } },
        { id: 'gbp', title: '4.99 paid with a 20 pound note', input: { price: 4.99, paid: 20, rare: 'no', currency: 'GBP' } },
      ],
      related: ['money-counter', 'tip-calculator', 'discount-calculator'],
    },
  ];
}

export const ART = {
  'credit-utilization-calculator': ['card balances against their limits', 'three clay credit cards without markings, each with a clay bar gauge partly filled'],
  'pmi-calculator': ['insurance on a mortgage with a small down payment', 'a small clay house with a clay umbrella over it and a thin clay coin stack beside'],
  'blended-rate-calculator': ['several loan rates mixed into one', 'three clay jars of different heights pouring into one clay bowl'],
  'balloon-payment-calculator': ['small payments and one big one at the end', 'a row of small clay coins ending in a large clay balloon tied to a coin'],
  'balance-transfer-calculator': ['moving a card balance to a cheaper card', 'a clay arrow carrying a clay coin stack from one plain clay card to another'],
  'finance-charge-calculator': ['interest for one billing cycle', 'a clay calendar page with a clay credit card and a small clay coin dropping out'],
  'daily-interest-calculator': ['interest counted day by day', 'a clay tear off calendar with a single clay coin on each page'],
  'cash-back-calculator': ['rewards coming back from spending', 'a plain clay card with small clay coins bouncing back into a clay wallet'],
  'car-affordability-calculator': ['a car price that fits the budget', 'a small clay car on a clay coin stack balanced against a clay calendar'],
  '529-calculator': ['saving for college', 'a clay graduation cap on top of a growing clay coin jar'],
  'millionaire-calculator': ['savings growing to a million', 'a clay staircase of coin stacks rising to a clay flag'],
  'lifetime-earnings-calculator': ['a career of pay added up', 'a clay timeline of rising clay coin stacks ending at a small clay rocking chair'],
  'opportunity-cost-calculator': ['the road not taken with money', 'a clay fork in a path with a coin tree growing on one side and a shopping bag on the other'],
  'dscr-calculator': ['income covering loan payments', 'a clay apartment block holding up a clay loan note on its roof with room to spare'],
  'arv-calculator': ['the value after repairs', 'a clay house half covered in scaffolding beside three finished clay houses'],
  'actual-cash-value-calculator': ['value after wear and tear', 'a clay television beside a clay price tag with a slice cut away'],
  'price-per-acre-calculator': ['the price of each acre of land', 'a clay field divided into square plots with one plot holding a clay price tag'],
  'money-change-calculator': ['counting out change', 'a clay cash drawer with plain clay notes and coins laid out from largest to smallest'],
};
