// Family k1money: tool definitions (owned by its builder).
//
// Markets, loans and company finance: futures profit and loss, the German
// Leasingfaktor, biweekly mortgage payments, a checkbook register, pivot
// points, the real interest rate, residual income, free cash flow, margin
// calls, stock and portfolio beta and market value added. Money simulations on
// the reader's own figures, in any currency. Ids use the QN prefix, batch 35.
// Every formula is a standard definition cited in the tool's sources (read on
// 19 December 2026); every price, rate and figure is the reader's input. HOLD
// until the owner approves them. No research figures here (this repository is
// public).

import { schemaField as f } from '../../core.js';
import { KM_MONEY_MAX, KM_PRICE_MAX } from './engines.js';

// ---- Sources (read on 19 December 2026) -----------------------------------------------------
const CFTC = { name: 'CFTC: Futures Market Basics and the CFTC Glossary (contract size, margin, marking to market; read on 19 December 2026)', url: 'https://www.cftc.gov/LearnAndProtect/AdvisoriesAndArticles/FuturesMarketBasics/index.htm' };
const CFTC_GLOSS = { name: 'CFTC Glossary: tick, initial margin, maintenance margin, notional value (read on 19 December 2026)', url: 'https://www.cftc.gov/LearnAndProtect/EducationCenter/CFTCGlossary/index.htm' };
const OS_FUT = { name: 'OpenStax, Principles of Finance, 20.2 Commodity Price Risk (futures contracts and hedging; read on 19 December 2026)', url: 'https://openstax.org/books/principles-finance/pages/20-2-commodity-price-risk' };
const VWFS = { name: 'Volkswagen Financial Services, Mobilitätslexikon: Leasingfaktor (monthly rate / gross list price x 100; read on 19 December 2026)', url: 'https://www.vwfs.de/service/mobilitaetslexikon/l/leasingfaktor.html' };
const ADAC = { name: 'ADAC: Was ist der Leasingfaktor? (Leasingfaktor and Gesamtkostenfaktor; read on 19 December 2026)', url: 'https://www.adac.de/fahrzeugwelt/magazin/finanzierung/was-ist-der-leasingfaktor/' };
const OS_ANN = { name: 'OpenStax, Principles of Finance, 8.2 Annuities (payment of an amortized loan; read on 19 December 2026)', url: 'https://openstax.org/books/principles-finance/pages/8-2-annuities' };
const CFPB_PREPAY = { name: 'Consumer Financial Protection Bureau: CHARM booklet, consumer handbook on mortgages (amortization and paying ahead; read on 19 December 2026)', url: 'https://files.consumerfinance.gov/f/201401_cfpb_booklet_charm.pdf' };
const OS_BUDGET = { name: 'OpenStax, Contemporary Mathematics, 6.5 Making a Personal Budget (read on 19 December 2026)', url: 'https://openstax.org/books/contemporary-mathematics/pages/6-5-making-a-personal-budget' };
const FIDELITY_PIVOT = { name: 'Fidelity Learning Center: Pivot Points (Resistance and Support), classic floor pivot formulas (read on 19 December 2026)', url: 'https://www.fidelity.com/learning-center/trading-investing/technical-analysis/technical-indicator-guide/pivot-points-resistance-support' };
const SC_PIVOT = { name: 'StockCharts ChartSchool: Pivot Points (standard and Fibonacci pivot points; read on 19 December 2026)', url: 'https://chartschool.stockcharts.com/table-of-contents/technical-indicators-and-overlays/technical-overlays/pivot-points' };
const OS_RATES = { name: 'OpenStax, Principles of Finance, 3.4 Interest Rates (nominal and real rates; read on 19 December 2026)', url: 'https://openstax.org/books/principles-finance/pages/3-4-interest-rates' };
const FISHER = { name: 'Irving Fisher (1930), The Theory of Interest, Macmillan, chapter 2 (money interest and real interest)', url: 'https://oll.libertyfund.org/titles/fisher-the-theory-of-interest' };
const OS_RI = { name: 'OpenStax, Principles of Accounting, Volume 2: Managerial Accounting, 12.3 Return on Investment, Residual Income and Economic Value Added (read on 19 December 2026)', url: 'https://openstax.org/books/principles-managerial-accounting/pages/12-3-evaluate-an-operating-segment-or-a-project-using-return-on-investment-residual-income-and-economic-value-added' };
const OS_FCFF = { name: 'OpenStax, Principles of Finance, 5.6 Operating Cash Flow and Free Cash Flow to the Firm (FCFF) (read on 19 December 2026)', url: 'https://openstax.org/books/principles-finance/pages/5-6-operating-cash-flow-and-free-cash-flow-to-the-firm-fcff' };
const DAMODARAN = { name: 'Aswath Damodaran, NYU Stern: Damodaran Online, valuation notes (free cash flow to equity and to the firm, market value added; read on 19 December 2026)', url: 'https://pages.stern.nyu.edu/~adamodar/' };
const INV_CALL = { name: 'Investor.gov (US SEC): Margin call (read on 19 December 2026)', url: 'https://www.investor.gov/introduction-investing/investing-basics/glossary/margin-call' };
const FINRA_4210 = { name: 'FINRA Rule 4210, Margin Requirements (maintenance margin of at least 25% of the market value of long securities; read on 19 December 2026)', url: 'https://www.finra.org/rules-guidance/rulebooks/finra-rules/4210' };
const REG_T = { name: 'Federal Reserve Regulation T, 12 CFR Part 220 (initial margin of 50% for margin equity securities; read on 19 December 2026)', url: 'https://www.ecfr.gov/current/title-12/chapter-II/subchapter-A/part-220' };
const OS_CAPM = { name: 'OpenStax, Principles of Finance, 15.3 The Capital Asset Pricing Model (CAPM): beta as the slope of stock returns on market returns (read on 19 December 2026)', url: 'https://openstax.org/books/principles-finance/pages/15-3-the-capital-asset-pricing-model-capm' };
const OS_MARKET = { name: 'OpenStax, Principles of Finance, 6.5 Market Value Ratios (market capitalization and book value; read on 19 December 2026)', url: 'https://openstax.org/books/principles-finance/pages/6-5-market-value-ratios' };

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const when = (field, ...values) => ({ showWhen: { field, in: values } });
const BASE = { status: 'HOLD', researchDecision: 'DISCOVERY_2026_12_19_J_MEASURED', riskClass: 'low', batch: 35, engineId: 'EVERYDAY', sourceIds: [], category: 'finance', family: 'k1money', simulation: true, cta: 'work', cta2: 'areas' };
const money = (path, label) => ({ path, format: 'money', label });
const money4 = (path, label) => ({ path, format: 'money4', label });
const signedMoney = (path, label) => ({ path, format: 'moneySigned', label });
const pct = (path, label) => ({ path, format: 'pct', label });
const n1 = (path, label) => ({ path, format: 'num1', label });
const n2 = (path, label) => ({ path, format: 'num2', label });
const n3 = (path, label) => ({ path, format: 'num3', label });
const int = (path, label) => ({ path, format: 'int', label });
const txt = (path, label) => ({ path, format: 'text', label });
const amount = (name, label, def, o = {}) => f(name, 'number', { label, default: def, min: 0, max: KM_MONEY_MAX, ...o });
const signed = (name, label, def, o = {}) => f(name, 'number', { label, default: def, min: -KM_MONEY_MAX, max: KM_MONEY_MAX, ...o });
const rate = (name, label, def, min, max, o = {}) => f(name, 'number', { label, suffix: '%', default: def, min, max, step: 0.01, ...o });

export function TOOLS(currency) {
  return [
    // ---- 1. Futures contract ------------------------------------------------------------------
    {
      ...BASE, id: 'QN001', slug: 'futures-contract-calculator', fn: 'kmFutures', sources: [CFTC, CFTC_GLOSS, OS_FUT],
      name: 'Futures Contract Calculator', line: 'Profit or loss, tick value, margin return and leverage of a futures trade',
      title: 'Futures Contract Calculator: Profit, Ticks and Margin | LIVDAR',
      description: 'Work out the profit or loss of a futures trade from the contract multiplier, entry and exit prices, with the tick value, notional value, return on margin and leverage.',
      h1: 'Futures contract profit calculator',
      intro: 'Enter long or short, the number of contracts and the contract multiplier from the exchange specification, the entry and exit prices, the tick size, the initial margin per contract and the round trip fees.',
      inputs: [
        f('side', 'select', { label: 'Position', default: 'long', options: opts([['long', 'Long (bought first)'], ['short', 'Short (sold first)']]) }),
        f('contracts', 'integer', { label: 'Contracts', default: 2, min: 1, max: 100000 }),
        f('multiplier', 'number', { label: 'Contract multiplier (value of a 1.00 price move)', default: 50, exclusiveMin: 0, max: 1e7, hint: 'From the contract specification, for example 50 for an index future quoted in points' }),
        f('entry', 'number', { label: 'Entry price', default: 5000, exclusiveMin: 0, max: KM_PRICE_MAX, step: 0.0001 }),
        f('exit', 'number', { label: 'Exit price', default: 5025, min: 0, max: KM_PRICE_MAX, step: 0.0001 }),
        f('tick', 'number', { label: 'Tick size (smallest price step)', default: 0.25, exclusiveMin: 0, max: 1e6, step: 0.0001 }),
        amount('margin', 'Initial margin per contract', 12000, { hint: 'Set by the exchange and your broker; 0 to leave out' }),
        f('fees', 'number', { label: 'Fees per contract, round trip', default: 5, min: 0, max: 1e6, step: 0.01 }),
        currency(),
      ],
      output: {
        headline: money('net', 'Net profit or loss'),
        stats: [money('gross', 'Profit or loss before fees'), money('feeTotal', 'Fees'), n2('ticks', 'Price move in your favour, in ticks'), money4('tickValue', 'Value of one tick per contract'), money('notional', 'Contract value at entry (notional)'), money('totalMargin', 'Initial margin for all contracts'), pct('returnOnMarginPct', 'Return on the margin'), n2('leverage', 'Leverage (notional / margin)'), money4('breakEven', 'Exit price that breaks even after fees')],
      },
      answer: 'Multiply the price move by the contract multiplier and the number of contracts, then take off the fees. Two long contracts with a multiplier of 50 bought at 5,000 and sold at 5,025 gain 25 x 50 x 2 = 2,500, or 2,490 after 10 of fees. With a tick of 0.25 that is 100 ticks of 12.50 each; on 24,000 of margin the trade returns 10.38% at a leverage of 20.83.',
      method: [
        'Profit = (exit price - entry price) x multiplier x contracts for a long position, the opposite sign for a short one; net profit = profit - fees per contract x contracts.',
        'Tick value = tick size x multiplier; notional value = entry price x multiplier x contracts; return on margin = net profit / (margin per contract x contracts); leverage = notional value / total margin.',
      ],
      limits: [
        'Futures are settled every day: losses are taken from your margin before you close, and a fall below the maintenance margin brings a margin call even if the trade recovers later.',
        'Contract sizes, ticks and margins differ by exchange and contract; take them from the contract specification and your broker.',
      ],
      examples: [
        { id: 'index', title: '2 index futures, 5,000 to 5,025', input: { side: 'long', contracts: 2, multiplier: 50, entry: 5000, exit: 5025, tick: 0.25, margin: 12000, fees: 5 } },
        { id: 'short', title: 'Short 1 crude oil contract, 75.40 to 73.90', input: { side: 'short', contracts: 1, multiplier: 1000, entry: 75.4, exit: 73.9, tick: 0.01, margin: 6000, fees: 4 } },
        { id: 'loss', title: 'A losing trade: 3 contracts, 2,400 to 2,380', input: { side: 'long', contracts: 3, multiplier: 100, entry: 2400, exit: 2380, tick: 0.1, margin: 10000, fees: 6 } },
      ],
      related: ['stock-profit-calculator', 'margin-call-calculator', 'pivot-point-calculator', 'black-scholes-calculator'],
    },
    // ---- 2. Leasingfaktor --------------------------------------------------------------------
    {
      ...BASE, id: 'QN002', slug: 'leasingfaktor-calculator', fn: 'kmLeasingFactor', sources: [VWFS, ADAC],
      name: 'Leasingfaktor Calculator', line: 'Leasingfaktor and Gesamtkostenfaktor of a car lease offer',
      title: 'Leasingfaktor Calculator: Compare Car Lease Offers | LIVDAR',
      description: 'Work out the Leasingfaktor of a car lease from the monthly rate and gross list price, with the down payment and one off costs spread over the term (total cost factor).',
      h1: 'Leasingfaktor calculator',
      intro: 'Enter the gross list price of the car (Bruttolistenpreis, with VAT and options), the monthly lease rate and the term. Add the down payment (Sonderzahlung) and the one off costs such as delivery and registration to compare offers on equal terms.',
      inputs: [
        amount('listPrice', 'Gross list price (Bruttolistenpreis)', 40000, { exclusiveMin: 0, min: undefined }),
        amount('rate', 'Monthly lease rate', 320),
        f('months', 'integer', { label: 'Term in months', default: 36, min: 1, max: 120 }),
        amount('down', 'Down payment (Sonderzahlung)', 0),
        amount('extras', 'One off costs (delivery, registration)', 1000),
        currency(),
      ],
      output: {
        headline: n3('factor', 'Leasingfaktor'),
        stats: [n3('factorWithDown', 'Leasingfaktor with the down payment'), n3('totalFactor', 'Gesamtkostenfaktor (all costs)'), money('effectiveMonthly', 'Monthly cost with everything spread out'), money('totalCost', 'Total lease cost'), pct('totalCostPct', 'Total cost as a share of the list price')],
      },
      answer: 'The Leasingfaktor is the monthly rate divided by the gross list price, times 100. A car listed at 40,000 leased for 320 a month has a factor of 320 / 40,000 x 100 = 0.800. Spreading 1,000 of delivery and registration costs over 36 months adds 27.78 a month, so the Gesamtkostenfaktor is 0.869 and the lease costs 12,520 in all, 31.3% of the list price.',
      method: [
        'Leasingfaktor = monthly rate / gross list price x 100; with a down payment, (monthly rate + down payment / months) / list price x 100.',
        'Gesamtkostenfaktor = (monthly rate + (down payment + one off costs) / months) / list price x 100; a lower factor means you pay less of the car’s value each month.',
      ],
      limits: [
        'The factor ignores the mileage allowance, excess mileage charges, insurance, maintenance and the condition charges at return; compare offers with the same terms.',
        'There is no official scale for a good factor; use it to rank offers for the same kind of car.',
      ],
      examples: [
        { id: 'basic', title: 'List price 40,000, 320 a month for 36 months', input: { listPrice: 40000, rate: 320, months: 36, down: 0, extras: 1000 } },
        { id: 'down', title: 'List price 55,000, 399 a month, 3,000 down, 48 months', input: { listPrice: 55000, rate: 399, months: 48, down: 3000, extras: 1200 } },
      ],
      related: ['car-lease-calculator', 'lease-vs-buy-car-calculator', 'lease-mileage-calculator'],
    },
    // ---- 3. Biweekly mortgage ----------------------------------------------------------------
    {
      ...BASE, id: 'QN003', slug: 'biweekly-mortgage-calculator', fn: 'kmBiweekly', sources: [OS_ANN, CFPB_PREPAY],
      name: 'Biweekly Mortgage Calculator', line: 'Interest and years saved by paying half the monthly payment every two weeks',
      title: 'Biweekly Mortgage Payment Calculator: Interest Saved | LIVDAR',
      description: 'See what paying half your monthly mortgage payment every two weeks saves: the biweekly payment, interest saved, payoff time and the extra paid each year.',
      h1: 'Biweekly mortgage payment calculator',
      intro: 'Enter the loan amount, the yearly interest rate and the term. The tool compares 12 monthly payments a year with 26 half payments, which add up to one extra monthly payment each year.',
      inputs: [
        amount('amount', 'Loan amount', 300000, { exclusiveMin: 0, min: undefined }),
        rate('ratePct', 'Interest rate a year', 6.5, 0, 30),
        f('years', 'integer', { label: 'Term in years', default: 30, min: 1, max: 50 }),
        currency(),
      ],
      output: {
        headline: money('interestSaved', 'Interest saved by paying every two weeks'),
        stats: [money('monthly', 'Monthly payment'), money('biweekly', 'Payment every two weeks (half)'), money('interestMonthly', 'Total interest, monthly payments'), money('interestBiweekly', 'Total interest, biweekly payments'), int('payments', 'Biweekly payments until paid off'), n1('payoffYears', 'Paid off in (years), biweekly'), n1('yearsSaved', 'Years saved'), money('extraPerYear', 'Extra paid each year')],
        chart: { label: 'Balance at the end of each year', path: 'yearly', start: 'start', kind: 'line', x: { path: 'year', label: 'Year', format: 'int' }, series: [{ path: 'monthlyBalance', label: 'Balance, monthly payments', format: 'money' }, { path: 'biweeklyBalance', label: 'Balance, biweekly payments', format: 'money' }] },
        table: { path: 'yearly', columns: [{ path: 'year', label: 'Year' }, { path: 'monthlyBalance', label: 'Balance, monthly payments', format: 'money' }, { path: 'biweeklyBalance', label: 'Balance, biweekly payments', format: 'money' }, { path: 'monthlyInterest', label: 'Interest that year, monthly', format: 'money' }, { path: 'biweeklyInterest', label: 'Interest that year, biweekly', format: 'money' }] },
      },
      answer: 'Pay half the monthly payment every two weeks: 26 half payments are 13 monthly payments a year, one more than the monthly plan. A 300,000 loan at 6.5% over 30 years costs 1,896.20 a month and 382,633.47 in interest. Paying 948.10 every two weeks clears it in 628 payments, about 24.2 years, with 294,511.68 of interest: 88,121.79 saved.',
      method: [
        'Monthly payment = P x r / (1 - (1 + r)^-n) with r = yearly rate / 12 and n = years x 12; the biweekly payment is half of it.',
        'The biweekly schedule charges interest each period at the yearly rate / 26 on the balance and repeats until the balance is paid; the last payment is only what is left.',
        'The table and the chart follow both plans year by year: the balance at the end of each year after 12 monthly or 26 biweekly payments, and the interest paid in that year.',
      ],
      limits: [
        'Some lenders hold biweekly payments and apply them once a month, or charge a fee for the plan; the saving then comes only from the extra payment each year.',
        'Taxes, insurance and mortgage insurance in an escrow payment are not included.',
      ],
      examples: [
        { id: 'basic', title: '300,000 at 6.5% for 30 years', input: { amount: 300000, ratePct: 6.5, years: 30 } },
        { id: 'short', title: '250,000 at 5.25% for 15 years', input: { amount: 250000, ratePct: 5.25, years: 15 } },
      ],
      related: ['mortgage-calculator', 'mortgage-payoff-calculator', 'loan-calculator', 'refinance-calculator'],
    },
    // ---- 4. Checkbook ------------------------------------------------------------------------
    {
      ...BASE, id: 'QN004', slug: 'checkbook-calculator', fn: 'kmCheckbook', sources: [OS_BUDGET],
      name: 'Checkbook Calculator', line: 'Balance a checkbook register and reconcile it with the bank statement',
      title: 'Checkbook Calculator: Balance and Reconcile Your Register | LIVDAR',
      description: 'Balance a checkbook register from the starting balance, deposits, checks, fees and interest, then reconcile it with the bank statement and the items still in transit.',
      h1: 'Checkbook balancing calculator',
      intro: 'Enter the starting balance and list the deposits and the checks or withdrawals, separated by commas. Add bank fees and interest, then the statement balance, deposits not yet on the statement and checks not yet cashed to see whether the two agree.',
      inputs: [
        signed('start', 'Starting balance of the register', 1250),
        f('deposits', 'text', { label: 'Deposits', default: '800, 150.25', maxLength: 5000, hint: 'Amounts separated by commas, 0 if none; use ; between amounts written with a decimal comma' }),
        f('withdrawals', 'text', { label: 'Checks, card payments and withdrawals', default: '120.50, 64.99, 300', maxLength: 5000, hint: 'Amounts without a minus sign, 0 if none' }),
        amount('fees', 'Bank fees and charges', 12),
        amount('interest', 'Interest earned', 0.35),
        signed('statement', 'Balance on the bank statement', 1853.35, { hint: 'For the reconciliation' }),
        amount('inTransit', 'Deposits not yet on the statement', 150.25),
        amount('outstanding', 'Checks and payments not yet on the statement', 300.49),
        currency(),
      ],
      output: {
        headline: money('balance', 'Register balance'),
        stats: [money('totalDeposits', 'Deposits'), money('totalWithdrawals', 'Checks and withdrawals'), int('depositCount', 'Number of deposits'), int('withdrawalCount', 'Number of checks and withdrawals'), money('adjustedBank', 'Adjusted bank balance'), signedMoney('difference', 'Register minus adjusted bank balance'), txt('reading', 'Reconciliation')],
      },
      answer: 'Add the deposits and interest to the starting balance and take off the checks, withdrawals and fees. From 1,250, deposits of 950.25, checks of 485.49, 12 of fees and 0.35 of interest leave 1,703.11. The statement shows 1,853.35; add the 150.25 deposit in transit and take off 300.49 of uncashed checks to get 1,703.11, so the checkbook balances.',
      method: [
        'Register balance = starting balance + deposits - checks and withdrawals - bank fees + interest earned.',
        'Adjusted bank balance = statement balance + deposits in transit - outstanding checks; the two balances agree when every item is recorded once on both sides.',
      ],
      limits: [
        'The tool adds what you enter; it cannot see transactions you left out. A difference that is a round number or twice an amount often points to a missing or doubled entry.',
      ],
      examples: [
        { id: 'balanced', title: 'A register that balances', input: { start: 1250, deposits: '800, 150.25', withdrawals: '120.50, 64.99, 300', fees: 12, interest: 0.35, statement: 1853.35, inTransit: 150.25, outstanding: 300.49 } },
        { id: 'off', title: 'Off by 11.25: a fee not recorded', input: { start: 500, deposits: '1200', withdrawals: '45.10, 230, 18.75', fees: 0, interest: 0, statement: 1440, inTransit: 0, outstanding: 45.1 } },
      ],
      related: ['adding-machine', 'budget-calculator', 'money-counter'],
    },
    // ---- 5. Pivot points ---------------------------------------------------------------------
    {
      ...BASE, id: 'QN005', slug: 'pivot-point-calculator', fn: 'kmPivot', sources: [FIDELITY_PIVOT, SC_PIVOT],
      name: 'Pivot Point Calculator', line: 'Classic, Fibonacci and Woodie pivot points with three supports and resistances',
      title: 'Pivot Point Calculator: Support and Resistance Levels | LIVDAR',
      description: 'Calculate classic, Fibonacci or Woodie pivot points from the previous high, low and close, with three resistance and three support levels for the next session.',
      h1: 'Pivot point calculator',
      intro: 'Enter the high, low and close of the previous period: the day before for intraday trading, the previous week or month for longer charts. Pick the pivot method your charting platform uses.',
      inputs: [
        f('method', 'select', { label: 'Method', default: 'classic', options: opts([['classic', 'Classic (floor trader)'], ['fibonacci', 'Fibonacci'], ['woodie', 'Woodie']]) }),
        f('high', 'number', { label: 'Previous high', default: 105.2, exclusiveMin: 0, max: KM_PRICE_MAX, step: 0.0001 }),
        f('low', 'number', { label: 'Previous low', default: 101.8, exclusiveMin: 0, max: KM_PRICE_MAX, step: 0.0001, crossCheck: true }),
        f('close', 'number', { label: 'Previous close', default: 104.1, exclusiveMin: 0, max: KM_PRICE_MAX, step: 0.0001, crossCheck: true }),
        currency(),
      ],
      output: {
        headline: money4('pivot', 'Pivot point (P)'),
        stats: [money4('r3', 'Resistance 3 (R3)'), money4('r2', 'Resistance 2 (R2)'), money4('r1', 'Resistance 1 (R1)'), money4('s1', 'Support 1 (S1)'), money4('s2', 'Support 2 (S2)'), money4('s3', 'Support 3 (S3)'), money4('range', 'Range (high - low)')],
      },
      answer: 'The classic pivot is the average of the previous high, low and close. With a high of 105.20, a low of 101.80 and a close of 104.10 the pivot is 103.70. R1 = 2 x 103.70 - 101.80 = 105.60 and S1 = 2 x 103.70 - 105.20 = 102.20; adding and taking off the range of 3.40 gives R2 = 107.10 and S2 = 100.30, and R3 = 109.00, S3 = 98.80.',
      method: [
        'Classic: P = (H + L + C) / 3; R1 = 2P - L, S1 = 2P - H; R2 = P + (H - L), S2 = P - (H - L); R3 = H + 2(P - L), S3 = L - 2(H - P).',
        'Fibonacci: the same P, with R and S at P plus or minus 0.382, 0.618 and 1.000 times the range. Woodie: P = (H + L + 2C) / 4, then the classic formulas.',
      ],
      limits: [
        'Pivot points are a trading convention, not a forecast: prices often pass through the levels.',
        'Platforms differ in the session they use for the high, low and close (exchange hours or 24 hours), which moves every level.',
      ],
      examples: [
        { id: 'classic', title: 'Stock: high 105.20, low 101.80, close 104.10', input: { method: 'classic', high: 105.2, low: 101.8, close: 104.1 } },
        { id: 'fib', title: 'Currency pair, Fibonacci: 1.0950 / 1.0850 / 1.0910', input: { method: 'fibonacci', high: 1.095, low: 1.085, close: 1.091 } },
        { id: 'woodie', title: 'Index, Woodie: 5,060 / 4,990 / 5,045', input: { method: 'woodie', high: 5060, low: 4990, close: 5045 } },
      ],
      related: ['moving-average-calculator', 'futures-contract-calculator', 'stock-profit-calculator'],
    },
    // ---- 6. Real interest rate ---------------------------------------------------------------
    {
      ...BASE, id: 'QN006', slug: 'real-interest-rate-calculator', fn: 'kmRealRate', sources: [OS_RATES, FISHER],
      name: 'Real Interest Rate Calculator', line: 'The interest rate after inflation, exact Fisher equation and the quick approximation',
      title: 'Real Interest Rate Calculator: Fisher Equation | LIVDAR',
      description: 'Find the real interest rate from the nominal rate and inflation with the exact Fisher equation and the quick approximation, before and after tax on the interest.',
      h1: 'Real interest rate calculator',
      intro: 'Enter the nominal interest rate of a loan or savings account and the inflation rate for the same period. Add your tax rate on interest to see the real return you keep.',
      inputs: [
        rate('nominalPct', 'Nominal interest rate a year', 5, -50, 200),
        rate('inflationPct', 'Inflation a year', 3, -50, 200),
        rate('taxPct', 'Tax rate on interest', 0, 0, 100, { hint: '0 to leave out' }),
      ],
      output: {
        headline: pct('realExact', 'Real interest rate (exact)'),
        stats: [pct('realApprox', 'Approximation: nominal - inflation'), pct('afterTaxNominal', 'Nominal rate after tax'), pct('afterTaxReal', 'Real rate after tax')],
      },
      answer: 'Divide 1 plus the nominal rate by 1 plus inflation and take off 1. At 5% interest and 3% inflation the real rate is 1.05 / 1.03 - 1 = 1.94%, a little below the quick estimate of 5 - 3 = 2%. With 4.5% interest, 6.2% inflation and 25% tax on the interest, you keep 3.375% and lose 2.66% of purchasing power a year.',
      method: [
        'Fisher equation: 1 + nominal rate = (1 + real rate) x (1 + inflation), so real rate = (1 + nominal) / (1 + inflation) - 1; the approximation nominal - inflation is close only when both are small.',
        'After tax: nominal rate x (1 - tax rate), then the same equation with inflation.',
      ],
      limits: [
        'Use the inflation expected over the life of the loan or deposit for a forward looking rate, or the inflation that happened for a past one.',
        'Tax rules on interest and on inflation gains differ by country; here the tax is a flat share of the interest.',
      ],
      examples: [
        { id: 'basic', title: '5% interest, 3% inflation', input: { nominalPct: 5, inflationPct: 3, taxPct: 0 } },
        { id: 'negative', title: '4.5% savings, 6.2% inflation, 25% tax', input: { nominalPct: 4.5, inflationPct: 6.2, taxPct: 25 } },
      ],
      related: ['inflation-calculator', 'interest-rate-calculator', 'apr-apy-calculator', 'compound-interest-calculator'],
    },
    // ---- 7. Residual income ------------------------------------------------------------------
    {
      ...BASE, id: 'QN007', slug: 'residual-income-calculator', fn: 'kmResidualIncome', sources: [OS_RI, DAMODARAN],
      name: 'Residual Income Calculator', line: 'Income above the required return on the capital used, for a division or for shareholders',
      title: 'Residual Income Calculator: Division and Equity | LIVDAR',
      description: 'Calculate residual income: operating income minus the required return on operating assets for a division, or net income minus the cost of equity for shareholders.',
      h1: 'Residual income calculator',
      intro: 'For a division or project, enter its operating income, the average operating assets and the minimum return the company requires. For a company valuation, enter net income, the book value of equity at the start of the year and the cost of equity.',
      inputs: [
        f('mode', 'select', { label: 'Residual income of', default: 'division', options: opts([['division', 'A division or project (operating income)'], ['equity', 'Shareholders (net income and cost of equity)']]) }),
        signed('opIncome', 'Operating income', 180000, when('mode', 'division')),
        amount('assets', 'Average operating assets', 1000000, { exclusiveMin: 0, min: undefined, ...when('mode', 'division') }),
        signed('netIncome', 'Net income', 2400000, when('mode', 'equity')),
        amount('equity', 'Book value of equity at the start of the year', 20000000, { exclusiveMin: 0, min: undefined, ...when('mode', 'equity') }),
        rate('ratePct', 'Required rate of return (or cost of equity)', 12, 0, 100),
        currency(),
      ],
      output: {
        headline: money('residualIncome', 'Residual income'),
        stats: [money('charge', 'Capital charge (required return x capital)'), pct('returnPct', 'Return on the capital (ROI or ROE)'), pct('spreadPct', 'Return minus the required rate'), txt('reading', 'Reading')],
      },
      answer: 'Residual income is the income left after charging the required return on the capital used. A division earning 180,000 on 1,000,000 of operating assets, with a required return of 12%, is charged 120,000, so its residual income is 60,000: an 18% return, 6 points above the minimum. A negative figure means the capital earns less than it costs.',
      method: [
        'Division: residual income = operating income - required rate of return x average operating assets; ROI = operating income / average operating assets.',
        'Equity: residual income = net income - cost of equity x book value of equity at the start of the period; the present value of future residual income plus book value gives the residual income valuation of a share.',
      ],
      limits: [
        'The figure depends on the book values of the assets, which can be old or written down; compare divisions with similar assets.',
        'The required rate is a policy choice or an estimate of the cost of capital; small changes move the result a lot.',
      ],
      examples: [
        { id: 'division', title: 'Division: 180,000 on 1,000,000 at 12%', input: { mode: 'division', opIncome: 180000, assets: 1000000, ratePct: 12 } },
        { id: 'equity', title: 'Shareholders: 2,400,000 on 20,000,000 at 10%', input: { mode: 'equity', netIncome: 2400000, equity: 20000000, ratePct: 10 } },
        { id: 'negative', title: 'Below the hurdle: 50,000 on 800,000 at 9%', input: { mode: 'division', opIncome: 50000, assets: 800000, ratePct: 9 } },
      ],
      related: ['roic-calculator', 'wacc-calculator', 'economic-profit-calculator', 'market-value-added-calculator'],
    },
    // ---- 8. Free cash flow -------------------------------------------------------------------
    {
      ...BASE, id: 'QN008', slug: 'free-cash-flow-calculator', fn: 'kmFreeCashFlow', sources: [OS_FCFF, DAMODARAN],
      name: 'Free Cash Flow Calculator', line: 'FCF, free cash flow to the firm (FCFF) and to equity (FCFE) from the income statement',
      title: 'Free Cash Flow Calculator: FCF, FCFF and FCFE | LIVDAR',
      description: 'Calculate free cash flow, free cash flow to the firm and free cash flow to equity from EBIT, tax, depreciation, capital spending, working capital and borrowing.',
      h1: 'Free cash flow calculator (FCF, FCFF, FCFE)',
      intro: 'Enter the year’s operating profit (EBIT), the tax rate, depreciation and amortization, capital expenditure and the increase in net working capital. Add interest paid and net new borrowing for the cash flow to shareholders.',
      inputs: [
        signed('ebit', 'Operating profit (EBIT)', 500000),
        rate('taxPct', 'Tax rate', 25, 0, 100),
        amount('da', 'Depreciation and amortization', 80000),
        amount('capex', 'Capital expenditure', 120000),
        signed('dNwc', 'Increase in net working capital', 30000, { hint: 'Negative when working capital fell' }),
        amount('interest', 'Interest expense', 40000),
        signed('netBorrowing', 'Net borrowing (new debt - repayments)', 20000),
        currency(),
      ],
      output: {
        headline: money('fcf', 'Free cash flow (operating cash flow - capex)'),
        stats: [money('fcff', 'Free cash flow to the firm (FCFF)'), money('fcfe', 'Free cash flow to equity (FCFE)'), money('ocf', 'Operating cash flow'), money('nopat', 'NOPAT (EBIT after tax)'), money('netIncome', 'Net income'), money('afterTaxInterest', 'Interest after tax')],
      },
      answer: 'Start from EBIT after tax, add back depreciation and take off capital spending and the rise in working capital. EBIT of 500,000 taxed at 25% leaves 375,000; plus 80,000, less 120,000 and 30,000, the FCFF is 305,000. Net income of 345,000 gives an operating cash flow of 395,000 and a free cash flow of 275,000; with 20,000 of net borrowing the FCFE is 295,000.',
      method: [
        'FCFF = EBIT x (1 - tax rate) + depreciation and amortization - capital expenditure - increase in net working capital.',
        'Net income = (EBIT - interest) x (1 - tax rate); operating cash flow = net income + depreciation - increase in working capital; FCF = operating cash flow - capital expenditure.',
        'FCFE = FCFF - interest x (1 - tax rate) + net borrowing, which equals FCF + net borrowing.',
      ],
      limits: [
        'A loss is taxed at the same rate here, as if the tax saving could be used; with losses carried forward the cash tax differs.',
        'Leases, share based pay and other non cash items change the figures in real accounts; take them from the cash flow statement when you have it.',
      ],
      examples: [
        { id: 'basic', title: 'EBIT 500,000, capex 120,000', input: { ebit: 500000, taxPct: 25, da: 80000, capex: 120000, dNwc: 30000, interest: 40000, netBorrowing: 20000 } },
        { id: 'growth', title: 'Heavy investment: capex above cash earnings', input: { ebit: 1200000, taxPct: 21, da: 300000, capex: 1500000, dNwc: 150000, interest: 200000, netBorrowing: 600000 } },
      ],
      related: ['discounted-cash-flow-calculator', 'price-to-cash-flow-calculator', 'ebit-calculator', 'net-operating-working-capital-calculator'],
    },
    // ---- 9. Margin call ----------------------------------------------------------------------
    {
      ...BASE, id: 'QN009', slug: 'margin-call-calculator', fn: 'kmMarginCall', sources: [INV_CALL, FINRA_4210, REG_T],
      name: 'Margin Call Calculator', line: 'The share price that triggers a margin call, and the cash to deposit when it does',
      title: 'Margin Call Calculator: Trigger Price and Cash Needed | LIVDAR',
      description: 'Find the share price at which a margin account gets a margin call from the purchase price, initial and maintenance margin, with the equity left and the cash to deposit.',
      h1: 'Margin call price calculator',
      intro: 'Enter the price you paid per share, the number of shares, the share of the purchase paid with your own money (initial margin) and your broker’s maintenance margin. Add the current price to see your equity and whether a call is due.',
      inputs: [
        f('buyPrice', 'number', { label: 'Purchase price per share', default: 50, exclusiveMin: 0, max: KM_PRICE_MAX, step: 0.01 }),
        f('shares', 'integer', { label: 'Shares', default: 400, min: 1, max: 1e9 }),
        rate('initialPct', 'Initial margin (your own money)', 50, 1, 100),
        rate('maintenancePct', 'Maintenance margin', 25, 0, 95, { hint: 'Your broker’s requirement; often 30% or more' }),
        f('price', 'number', { label: 'Current share price', default: 40, min: 0, max: KM_PRICE_MAX, step: 0.01 }),
        currency(),
      ],
      output: {
        headline: money4('callPrice', 'Share price that triggers a margin call'),
        stats: [money('loan', 'Margin loan'), money('value', 'Value of the shares now'), money('equity', 'Your equity now'), pct('equityPct', 'Equity as a share of the value'), pct('roomPct', 'Fall still possible before a call'), money('deposit', 'Cash to deposit to meet the call'), money('sell', 'Or shares to sell, by value'), txt('status', 'Status')],
      },
      answer: 'Divide the loan by the shares times (1 - maintenance margin). Buying 400 shares at 50 with 50% margin borrows 10,000; with a 25% maintenance margin the call comes at 10,000 / (400 x 0.75) = 33.33. At 40 your equity is 6,000, 37.5% of the account. At 30 it falls to 2,000, and you must deposit 1,000 or sell 4,000 of shares.',
      method: [
        'Loan = purchase price x shares x (1 - initial margin); equity = current value - loan; a call is due when equity / value falls below the maintenance margin.',
        'Margin call price = loan / (shares x (1 - maintenance margin)); cash to deposit = maintenance margin x value - equity; value of shares to sell = value - equity / maintenance margin.',
      ],
      limits: [
        'Interest on the margin loan raises the loan over time and the call price with it.',
        'Brokers can raise their maintenance margin at any time and sell your shares without waiting for you to act.',
      ],
      examples: [
        { id: 'ok', title: '400 shares bought at 50, now 40', input: { buyPrice: 50, shares: 400, initialPct: 50, maintenancePct: 25, price: 40 } },
        { id: 'call', title: 'The price falls to 30: a margin call', input: { buyPrice: 50, shares: 400, initialPct: 50, maintenancePct: 25, price: 30 } },
        { id: 'strict', title: '30% maintenance, 1,000 shares at 120', input: { buyPrice: 120, shares: 1000, initialPct: 60, maintenancePct: 30, price: 95 } },
      ],
      related: ['stock-profit-calculator', 'futures-contract-calculator', 'daily-interest-calculator', 'stock-average-calculator'],
    },
    // ---- 10. Stock beta ----------------------------------------------------------------------
    {
      ...BASE, id: 'QN010', slug: 'stock-beta-calculator', fn: 'kmBeta', sources: [OS_CAPM], simulation: false,
      name: 'Stock Beta Calculator', line: 'Beta, correlation and alpha of a stock from its returns and the market’s',
      title: 'Stock Beta Calculator: Beta from Returns | LIVDAR',
      description: 'Calculate the beta of a stock from its period returns and the market index returns for the same periods, with the correlation, R squared, alpha and volatility.',
      h1: 'Stock beta calculator',
      intro: 'Enter the stock’s returns and the market index returns in percent for the same periods, oldest first, separated by commas. Monthly returns over three to five years are common; this page needs at least three pairs.',
      inputs: [
        f('stock', 'text', { label: 'Stock returns (%)', default: '2.1, -1.4, 3.5, 0.8, -2.2, 4.0', maxLength: 5000, hint: 'Use ; between numbers written with a decimal comma' }),
        f('market', 'text', { label: 'Market returns (%), same periods', default: '1.5, -0.9, 2.4, 0.5, -1.8, 2.9', maxLength: 5000 }),
      ],
      output: {
        headline: n3('beta', 'Beta'),
        stats: [n3('correlation', 'Correlation with the market'), n3('rSquared', 'R squared'), n3('alpha', 'Alpha (intercept, % per period)'), pct('stockMean', 'Average stock return per period'), pct('marketMean', 'Average market return per period'), pct('stockSd', 'Volatility of the stock (standard deviation)'), pct('marketSd', 'Volatility of the market'), int('count', 'Pairs of returns'), txt('reading', 'Reading')],
        chart: { label: 'Stock returns against market returns', path: 'points', kind: 'scatter', x: { path: 'market', label: 'Market return', format: 'pct' }, y: { format: 'pct' }, series: [{ path: 'stock', label: 'Stock return', format: 'pct' }], fit: { path: 'fitLine', label: 'Least squares line, slope = beta' } },
      },
      answer: 'Beta is the covariance of the stock and market returns divided by the variance of the market returns. For six months of stock returns of 2.1, -1.4, 3.5, 0.8, -2.2 and 4.0% against market returns of 1.5, -0.9, 2.4, 0.5, -1.8 and 2.9%, the beta is 1.370: the stock moved about 1.37% for each 1% move of the market, with a correlation of 0.998.',
      method: [
        'Beta = covariance(stock, market) / variance(market), the slope of the least squares line of stock returns on market returns.',
        'Correlation = covariance / (standard deviation of the stock x standard deviation of the market); alpha = average stock return - beta x average market return.',
        'The chart plots each period as a dot, the market return across and the stock return up, with the least squares line through them: its slope is the beta. A dot far from the line can move a beta from few periods a lot.',
      ],
      limits: [
        'Beta describes the past periods you enter: it changes with the period length, the time span and the index chosen.',
        'A few data points give a noisy beta; use at least 36 monthly returns for a stable estimate.',
      ],
      examples: [
        { id: 'basic', title: 'Six months of returns', input: { stock: '2.1, -1.4, 3.5, 0.8, -2.2, 4.0', market: '1.5, -0.9, 2.4, 0.5, -1.8, 2.9' } },
        { id: 'defensive', title: 'A defensive stock: smaller moves', input: { stock: '0.6, 0.2, 1.1, -0.4, 0.9, -0.3, 0.5, 0.7', market: '1.8, -1.2, 2.6, -2.1, 1.4, -1.9, 0.8, 2.2' } },
      ],
      related: ['capm-calculator', 'portfolio-beta-calculator', 'correlation-coefficient-calculator', 'sharpe-ratio-calculator'],
    },
    // ---- 11. Market value added --------------------------------------------------------------
    {
      ...BASE, id: 'QN011', slug: 'market-value-added-calculator', fn: 'kmMva', sources: [DAMODARAN, OS_MARKET],
      name: 'Market Value Added Calculator', line: 'MVA: the market value of a company above the capital invested in it',
      title: 'Market Value Added (MVA) Calculator | LIVDAR',
      description: 'Calculate market value added (MVA): the market value of a company’s shares and debt minus the capital investors put in, with the ratio and the MVA per share.',
      h1: 'Market value added (MVA) calculator',
      intro: 'Enter the share price, the shares outstanding, the company’s debt and the book value of its equity from the balance sheet. A positive MVA means the market values the company above the capital invested in it.',
      inputs: [
        f('price', 'number', { label: 'Share price', default: 45, min: 0, max: KM_PRICE_MAX, step: 0.01 }),
        f('shares', 'number', { label: 'Shares outstanding', default: 10000000, exclusiveMin: 0, max: 1e12, step: 1 }),
        amount('debt', 'Debt (interest bearing)', 80000000),
        signed('bookEquity', 'Book value of equity', 220000000),
        currency(),
      ],
      output: {
        headline: money('mva', 'Market value added (MVA)'),
        stats: [money('marketCap', 'Market capitalization'), money('firmValue', 'Market value of equity and debt'), money('capital', 'Capital invested (book equity + debt)'), n2('ratio', 'Market value / capital invested'), money4('perShare', 'MVA per share')],
      },
      answer: 'MVA is the market value of the shares and the debt minus the capital invested. 10,000,000 shares at 45 are worth 450,000,000; with 80,000,000 of debt the company is valued at 530,000,000 against 300,000,000 of capital (220,000,000 of book equity plus the debt). The MVA is 230,000,000, or 23 a share, and the market pays 1.77 for each unit invested.',
      method: [
        'MVA = (market capitalization + debt) - (book value of equity + debt) = market capitalization - book value of equity, when the debt is valued the same on both sides.',
        'Ratio = market value of equity and debt / capital invested; above 1 the company has created value for its investors over its life.',
      ],
      limits: [
        'Book equity is reduced by write offs and buybacks, which can make MVA look larger than the value really created.',
        'MVA moves with the share price every day; compare it with economic value added (EVA) for the yearly picture.',
      ],
      examples: [
        { id: 'basic', title: '10,000,000 shares at 45, equity 220,000,000', input: { price: 45, shares: 10000000, debt: 80000000, bookEquity: 220000000 } },
        { id: 'negative', title: 'Value destroyed: 5,000,000 shares at 12', input: { price: 12, shares: 5000000, debt: 40000000, bookEquity: 90000000 } },
      ],
      related: ['price-to-book-ratio-calculator', 'enterprise-value-calculator', 'residual-income-calculator', 'roic-calculator'],
    },
    // ---- 12. Portfolio beta ------------------------------------------------------------------
    {
      ...BASE, id: 'QN012', slug: 'portfolio-beta-calculator', fn: 'kmPortfolioBeta', sources: [OS_CAPM],
      name: 'Portfolio Beta Calculator', line: 'Weighted beta of your holdings and the exposure to change for a target beta',
      title: 'Portfolio Beta Calculator: Weighted Beta of Holdings | LIVDAR',
      description: 'Work out the beta of a portfolio as the value weighted average of its holdings’ betas, with each holding’s weight and the market exposure to shift for a target beta.',
      h1: 'Portfolio beta calculator',
      intro: 'List each holding with its market value and its beta (from your broker, a data provider or the stock beta calculator). Cash has a beta of 0. Set a target beta to see how much market exposure to add or remove.',
      inputs: [
        f('holdings', 'list', {
          label: 'Holdings (1 to 50)', minItems: 1, maxItems: 50,
          default: [{ name: 'Stock A', value: 40000, beta: 1.2 }, { name: 'Stock B', value: 35000, beta: 0.8 }, { name: 'Bond fund', value: 25000, beta: 0.1 }],
          item: [
            f('name', 'text', { label: 'Holding', default: 'Holding', maxLength: 40 }),
            amount('value', 'Market value', 10000),
            f('beta', 'number', { label: 'Beta', default: 1, min: -5, max: 10, step: 0.01 }),
          ],
        }),
        f('target', 'number', { label: 'Target beta', default: 1, min: -5, max: 10, step: 0.01 }),
        currency(),
      ],
      output: {
        headline: n3('beta', 'Portfolio beta'),
        stats: [money('total', 'Total value'), pct('movePct', 'Expected move for a 1% market move'), signedMoney('adjust', 'Market exposure to add (+) or remove (-) for the target'), int('count', 'Holdings')],
        table: { path: 'rows', columns: [{ path: 'name', label: 'Holding', format: 'text' }, { path: 'weightPct', label: 'Weight (%)', format: 'num2' }, { path: 'beta', label: 'Beta', format: 'num2' }, { path: 'contribution', label: 'Beta contribution', format: 'num3' }] },
      },
      answer: 'Weight each beta by the holding’s share of the portfolio and add them up. With 40,000 in a stock of beta 1.2, 35,000 in one of beta 0.8 and 25,000 in a bond fund of beta 0.1, the weights are 40%, 35% and 25%, so the beta is 0.48 + 0.28 + 0.025 = 0.785. To reach a beta of 1, add 21,500 of market exposure.',
      method: [
        'Portfolio beta = sum of (market value of the holding / total value x beta of the holding).',
        'Exposure to add for a target beta = (target beta - portfolio beta) x total value, as market index exposure with a beta of 1; a negative figure is exposure to remove.',
      ],
      limits: [
        'Betas are estimates from past returns and change over time; the portfolio beta is only as good as the betas you enter.',
        'Beta measures market risk only: a portfolio with a low beta can still be concentrated in one company or sector.',
      ],
      examples: [
        { id: 'basic', title: 'Two stocks and a bond fund', input: { holdings: [{ name: 'Stock A', value: 40000, beta: 1.2 }, { name: 'Stock B', value: 35000, beta: 0.8 }, { name: 'Bond fund', value: 25000, beta: 0.1 }], target: 1 } },
        { id: 'aggressive', title: 'Tech heavy portfolio down to beta 1', input: { holdings: [{ name: 'Tech fund', value: 60000, beta: 1.35 }, { name: 'Growth stock', value: 25000, beta: 1.6 }, { name: 'Cash', value: 15000, beta: 0 }], target: 1 } },
      ],
      related: ['stock-beta-calculator', 'capm-calculator', 'sharpe-ratio-calculator'],
    },
  ];
}

export const ART = {
  'futures-contract-calculator': ['a contract to buy or sell later at a set price', 'a clay contract scroll with a clay calendar and a small clay barrel of oil beside it'],
  'leasingfaktor-calculator': ['a monthly lease rate against the car’s list price', 'a small clay car on a scale with a stack of clay coins and a clay price tag'],
  'biweekly-mortgage-calculator': ['paying the home loan every two weeks', 'a clay house with a clay calendar showing every second week ticked and a shrinking clay coin stack'],
  'checkbook-calculator': ['a balanced checkbook register', 'an open clay checkbook with a clay pencil and a clay bank statement beside it'],
  'pivot-point-calculator': ['support and resistance levels', 'a clay price chart with three clay bars above and three below a central clay line'],
  'real-interest-rate-calculator': ['interest after inflation', 'a clay coin stack growing while a clay balloon labelled with a percent sign shrinks it'],
  'residual-income-calculator': ['income above the cost of capital', 'a clay coin pile with a slice set aside as a charge and the rest left over'],
  'free-cash-flow-calculator': ['cash left after investment', 'a clay pipe pouring coins into a clay bucket while a clay machine takes some away'],
  'margin-call-calculator': ['borrowed money for shares', 'a clay share certificate on a clay seesaw against a clay loan note with a clay bell'],
  'stock-beta-calculator': ['how a stock moves with the market', 'two clay line charts side by side moving together, one with bigger swings'],
  'market-value-added-calculator': ['market value above the capital invested', 'a clay factory on a pedestal taller than the clay coin stack beneath it'],
  'portfolio-beta-calculator': ['the risk of a mix of holdings', 'a clay basket of eggs of different sizes with small clay weights beside it'],
};
