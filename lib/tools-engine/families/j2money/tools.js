// Family j2money: tool definitions (owned by its builder, round J group j2).
// Money simulations on the reader's own figures (any currency): mortgage
// points, adjustable rate mortgage, price to sales, revenue, future salary,
// commercial lease and lease mileage; and operations calculators: lead time,
// cycle time, takt time, dimensional weight, 3D printing cost and floor area
// ratio. Ids use the QD prefix. Every rate, price, fee and divisor is an
// input. HOLD until the owner approves them. No research figures here (this
// repository is public).

import { schemaField as f } from '../../core.js';
import { QD_MONEY_MAX } from './engines.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const when = (field, ...values) => ({ showWhen: { field, in: values } });
const BASE = { status: 'HOLD', researchDecision: 'DISCOVERY_2026_12_19_J_MEASURED', riskClass: 'low', batch: 32, engineId: 'EVERYDAY', family: 'j2money', category: 'everyday', sourceIds: [], cta: 'work', cta2: 'areas' };
const FIN = { ...BASE, category: 'finance', simulation: true, cta: 'work', cta2: 'move' };
const HOUSE = { ...FIN, cta: 'move', cta2: 'areas' };
const q = (path, label) => ({ path, format: 'qty', label });
const pct = (path, label) => ({ path, format: 'pct', label });
const n2 = (path, label) => ({ path, format: 'num2', label });
const int = (path, label) => ({ path, format: 'int', label });
const term = (path, label) => ({ path, format: 'term', label });
const money = (path, label) => ({ path, format: 'money', label });
const amount = (name, label, def, o = {}) => f(name, 'number', { label, default: def, min: 0, max: QD_MONEY_MAX, ...o });

const CFPB_POINTS = { name: 'Consumer Financial Protection Bureau: What are discount points and lender credits and how do they work?', url: 'https://www.consumerfinance.gov/ask-cfpb/what-are-discount-points-and-lender-credits-and-how-do-they-work-en-136/' };
const CFPB_ARM = { name: 'Consumer Financial Protection Bureau: Consumer Handbook on Adjustable-Rate Mortgages (index, margin, initial, periodic and lifetime caps)', url: 'https://files.consumerfinance.gov/f/201401_cfpb_booklet_charm.pdf' };
const OS_ANNUITY = { name: 'OpenStax, Principles of Finance, 8.2 Annuities (level payment of an amortizing loan)', url: 'https://openstax.org/books/principles-finance/pages/8-2-annuities' };
const OS_MARKET = { name: 'OpenStax, Principles of Finance, 6.5 Market Value Ratios', url: 'https://openstax.org/books/principles-finance/pages/6-5-market-value-ratios' };
const SEC_CAP = { name: 'Investor.gov (US SEC): market capitalization = share price x shares outstanding', url: 'https://www.investor.gov/introduction-investing/investing-basics/glossary/market-capitalization' };
const OS_PROF = { name: 'OpenStax, Principles of Finance, 6.6 Profitability Ratios and the DuPont Method (profit margin = net income / sales)', url: 'https://openstax.org/books/principles-finance/pages/6-6-profitability-ratios-and-the-dupont-method' };
const OS_TVM = { name: 'OpenStax, Principles of Finance, 7.4 Applications of TVM in Finance (growth at a compound rate)', url: 'https://openstax.org/books/principles-finance/pages/7-4-applications-of-tvm-in-finance' };
const LITTLE = { name: 'Little (1961), A proof for the queuing formula L = λW, Operations Research 9(3): 383 to 387', url: 'https://doi.org/10.1287/opre.9.3.383' };
const SILVER = { name: 'Silver, Pyke and Thomas, Inventory and Production Management in Supply Chains (CRC Press): reorder point and safety stock', url: 'https://www.routledge.com/Inventory-and-Production-Management-in-Supply-Chains/Silver-Pyke-Thomas/p/book/9781466558618' };
const LEI_CYCLE = { name: 'Lean Enterprise Institute, Lean Lexicon: cycle time', url: 'https://www.lean.org/lexicon-terms/cycle-time/' };
const LEI_TAKT = { name: 'Lean Enterprise Institute, Lean Lexicon: takt time', url: 'https://www.lean.org/lexicon-terms/takt-time/' };
const UPS_DIM = { name: 'UPS: shipping dimensions and weight (billable weight is the greater of actual and dimensional weight)', url: 'https://www.ups.com/us/en/support/shipping-support/shipping-dimensions-weight.page' };
const NATUREWORKS = { name: 'NatureWorks: Ingeo PLA technical data sheets (density about 1.24 g/cm³)', url: 'https://www.natureworksllc.com/' };
const NYC_ZR = { name: 'New York City Zoning Resolution, Section 12-10 Definitions: floor area ratio = total floor area / lot area', url: 'https://zr.planning.nyc.gov/article-i/chapter-2/12-10' };

export function TOOLS(currency) {
  return [
    // ---- QD001 Mortgage points -----------------------------------------------------------
    {
      ...HOUSE, id: 'QD001', slug: 'mortgage-points-calculator', fn: 'qdMortgagePoints', sources: [CFPB_POINTS, OS_ANNUITY],
      name: 'Mortgage Points Calculator', line: 'Is buying down the rate worth it: break even and savings',
      title: 'Mortgage Points Calculator: Break Even on Discount Points | LIVDAR',
      description: 'See what discount points cost, how much they cut your monthly payment, how many months it takes to break even and what you save if you keep the loan.',
      h1: 'Mortgage points calculator',
      intro: 'Enter the loan amount, the rate without points, the rate the lender offers with points, the number of points and how long you expect to keep the loan.',
      inputs: [
        amount('loan', 'Loan amount', 300000, { min: 1 }),
        f('rate', 'number', { label: 'Interest rate without points', suffix: '%', default: 7, min: 0, max: 30, step: 0.001 }),
        f('pointRate', 'number', { label: 'Interest rate with points', suffix: '%', default: 6.5, min: 0, max: 30, step: 0.001, crossCheck: true, hint: 'Lower than the rate without points' }),
        f('points', 'number', { label: 'Points bought (1 point = 1% of the loan)', default: 2, min: 0, max: 10, step: 0.125 }),
        f('years', 'integer', { label: 'Loan term', suffix: 'years', default: 30, min: 1, max: 50 }),
        f('keepYears', 'integer', { label: 'Years you expect to keep the loan', default: 10, min: 1, max: 50 }),
        currency(),
      ],
      output: {
        headline: int('headline', 'Months to break even'),
        stats: [money('cost', 'Cost of the points'), money('paymentWithout', 'Monthly payment without points'), money('paymentWith', 'Monthly payment with points'), money('saving', 'Monthly saving'), n2('breakEvenYears', 'Years to break even'),
          { path: 'net', format: 'moneySigned', label: 'Net gain over the years you keep the loan' }, { path: 'lifetime', format: 'moneySigned', label: 'Net gain over the full term' }, money('interestWithout', 'Total interest without points'), money('interestWith', 'Total interest with points')],
        chart: { label: 'Net gain from the points by year', path: 'rows', start: 'first', kind: 'line', x: { path: 'year', label: 'Year', format: 'int' }, series: [{ path: 'net', label: 'Net gain with the lower balance', format: 'moneySigned' }, { path: 'simple', label: 'Payment savings minus points', format: 'moneySigned' }], marks: [{ path: 'breakEvenYears', label: 'Break even', format: 'num2' }, { path: 'kept', label: 'Years kept', format: 'int' }] },
        table: { path: 'rows', columns: [{ path: 'year', label: 'Year', format: 'int' }, { path: 'simple', label: 'Payment savings minus points', format: 'moneySigned' }, { path: 'net', label: 'Net gain with the lower balance', format: 'moneySigned' }] },
      },
      answer: 'Divide the cost of the points by the monthly saving. Two points on a 300,000 loan cost 6,000. They cut the rate from 7% to 6.5% on 30 years, so the payment falls from 1,995.91 to 1,896.20, saving 99.70 a month; 6,000 / 99.70 = 60.2, so you break even in month 61. Kept 10 years, the gain is 9,073 counting the lower balance.',
      method: [
        'Payment = P r / (1 - (1 + r)^-n), with r the monthly rate and n the months; cost of points = points x loan / 100.',
        'Break even = cost / monthly saving, rounded up; net gain = (payments + balance owed) without points - (payments + balance owed + points) with points, at the year you keep the loan.',
        'The table and the chart give both gains at the end of each year, up to 30 years. They start at minus the cost of the points on the day you pay them and turn positive once the points have paid for themselves.',
      ],
      limits: [
        'A simulation on your figures, not a lender’s offer: compare Loan Estimates, as points and rates differ between lenders.',
        'If you sell or refinance before the break even month, the points cost more than they save. Tax effects are not included.',
      ],
      examples: [
        { id: 'two', title: '300,000 at 7%, 2 points for 6.5%, kept 10 years', input: { loan: 300000, rate: 7, pointRate: 6.5, points: 2, years: 30, keepYears: 10 } },
        { id: 'one', title: '200,000 over 15 years, 1 point for 0.25%', input: { loan: 200000, rate: 6.5, pointRate: 6.25, points: 1, years: 15, keepYears: 5 } },
      ],
      related: ['mortgage-calculator', 'refinance-calculator', 'arm-mortgage-calculator'],
    },
    // ---- QD002 Adjustable rate mortgage ---------------------------------------------------------
    {
      ...HOUSE, id: 'QD002', slug: 'arm-mortgage-calculator', fn: 'qdArm', sources: [CFPB_ARM, OS_ANNUITY],
      name: 'ARM Mortgage Calculator', line: 'Adjustable rate payments after the fixed period, and the worst case',
      title: 'ARM Calculator: Adjustable Rate Mortgage Payments and Caps | LIVDAR',
      description: 'Model an adjustable rate mortgage such as a 5/1 ARM: the payment after the fixed period at your index and margin, and the worst case under the rate caps.',
      h1: 'ARM mortgage calculator',
      intro: 'Enter the loan, the term, the starting rate and how long it is fixed, how often it adjusts, the index and margin, and the three caps (first, periodic and lifetime).',
      inputs: [
        amount('loan', 'Loan amount', 400000, { min: 1 }),
        f('years', 'integer', { label: 'Loan term', suffix: 'years', default: 30, min: 2, max: 50 }),
        f('initialRate', 'number', { label: 'Starting rate', suffix: '%', default: 6, min: 0, max: 30, step: 0.001 }),
        f('fixedYears', 'integer', { label: 'Fixed period', suffix: 'years', default: 5, min: 1, max: 30, crossCheck: true, hint: 'The 5 in a 5/1 ARM' }),
        f('adjustYears', 'integer', { label: 'Adjusts every', suffix: 'years', default: 1, min: 1, max: 10 }),
        f('index', 'number', { label: 'Index rate you expect', suffix: '%', default: 4, min: -5, max: 30, step: 0.01 }),
        f('margin', 'number', { label: 'Margin', suffix: '%', default: 2.75, min: 0, max: 20, step: 0.01 }),
        f('capFirst', 'number', { label: 'First adjustment cap', suffix: '%', default: 2, min: 0, max: 30, step: 0.125 }),
        f('capPeriodic', 'number', { label: 'Later adjustment cap', suffix: '%', default: 2, min: 0, max: 30, step: 0.125 }),
        f('capLife', 'number', { label: 'Lifetime cap above the starting rate', suffix: '%', default: 5, min: 0, max: 30, step: 0.125 }),
        currency(),
      ],
      output: {
        headline: money('headline', 'Payment in the fixed period'),
        stats: [money('firstReset', 'Payment after the first adjustment'), pct('firstRate', 'Rate after the first adjustment'), { path: 'change', format: 'moneySigned', label: 'Change at the first adjustment' }, pct('indexed', 'Fully indexed rate (index + margin)'),
          money('worstPayment', 'Highest payment in the worst case'), pct('worstRate', 'Highest rate in the worst case'), money('interest', 'Total interest at your index'), money('worstInterest', 'Total interest in the worst case'), money('balanceAtReset', 'Balance at the first adjustment')],
        chart: { label: 'Monthly payment in each year', path: 'rows', kind: 'step', x: { path: 'year', label: 'Year', format: 'int' }, series: [{ path: 'payment', label: 'Payment at your index', format: 'money' }, { path: 'worstPayment', label: 'Worst case payment', format: 'money' }], marks: [{ path: 'resetYear', label: 'First adjustment', format: 'int' }] },
        table: { path: 'rows', columns: [{ path: 'year', label: 'Year', format: 'int' }, { path: 'rate', label: 'Rate at your index (%)', format: 'num2' }, { path: 'payment', label: 'Payment', format: 'money' }, { path: 'worstRate', label: 'Worst case rate (%)', format: 'num2' }, { path: 'worstPayment', label: 'Worst case payment', format: 'money' }] },
      },
      answer: 'After the fixed period the rate moves to index + margin, limited by the caps. A 400,000 loan over 30 years at 6% pays 2,398.20 for 5 years. With a 4% index and 2.75% margin the rate resets to 6.75% and the payment to 2,571.69. In the worst case with 2/2/5 caps it rises to 8%, 10% and then 11%, a payment of 3,623.77.',
      method: [
        'New rate at each reset = index + margin, but at most the previous rate ± the cap for that reset and at most the starting rate + the lifetime cap (CFPB handbook).',
        'At each reset the payment is recalculated to pay off the balance left over the months left: P r / (1 - (1 + r)^-n).',
        'The chart shows the payment of each year at your index and in the worst case: it stays flat between resets and steps at each one.',
      ],
      limits: [
        'A simulation: the real index moves every period. Read your note for floors, payment caps and how the index is rounded.',
        'Interest only and negative amortization ARMs are not modelled.',
      ],
      examples: [
        { id: 'fiveOne', title: '5/1 ARM at 6%, index 4% + 2.75%, caps 2/2/5', input: { loan: 400000, years: 30, initialRate: 6, fixedYears: 5, adjustYears: 1, index: 4, margin: 2.75, capFirst: 2, capPeriodic: 2, capLife: 5 } },
        { id: 'sevenOne', title: '7/1 ARM at 5.5%, index 4.5% + 2.75%, caps 5/1/5', input: { loan: 300000, years: 30, initialRate: 5.5, fixedYears: 7, adjustYears: 1, index: 4.5, margin: 2.75, capFirst: 5, capPeriodic: 1, capLife: 5 } },
      ],
      related: ['mortgage-calculator', 'mortgage-points-calculator', 'refinance-calculator'],
    },
    // ---- QD003 Price to sales ---------------------------------------------------------------
    {
      ...FIN, id: 'QD003', slug: 'price-to-sales-ratio-calculator', fn: 'qdPriceToSales', sources: [OS_MARKET, SEC_CAP],
      name: 'Price to Sales Ratio Calculator', line: 'P/S and EV to sales from price, shares and revenue',
      title: 'Price to Sales Ratio Calculator: P/S and EV to Sales | LIVDAR',
      description: 'Find a company’s price to sales ratio from its share price, shares and revenue, and its enterprise value to sales ratio from its debt and cash.',
      h1: 'Price to sales ratio calculator',
      intro: 'Enter the share price and shares outstanding (or the market value), the revenue of the last twelve months, and the debt and cash from the balance sheet.',
      inputs: [
        f('mode', 'select', { label: 'I have', default: 'price', options: opts([['price', 'Share price and shares outstanding'], ['cap', 'The market capitalization']]) }),
        amount('price', 'Share price', 50, { min: 0.0001, max: 1e9, ...when('mode', 'price') }),
        f('shares', 'number', { label: 'Shares outstanding', default: 1000000, min: 1, max: 1e13, ...when('mode', 'price') }),
        amount('marketCap', 'Market capitalization', 3000000000, { min: 1, ...when('mode', 'cap') }),
        amount('revenue', 'Revenue, last twelve months', 20000000, { min: 1 }),
        amount('debt', 'Total debt', 5000000),
        amount('cash', 'Cash and equivalents', 2000000),
        currency(),
      ],
      output: {
        headline: n2('headline', 'Price to sales (P/S)'),
        stats: [n2('evSales', 'Enterprise value to sales (EV/Sales)'), money('marketCap', 'Market capitalization'), money('ev', 'Enterprise value'), money('salesPerShare', 'Sales per share'), pct('salesYield', 'Sales yield (sales / market value)')],
      },
      answer: 'P/S = market capitalization / revenue. At 50 a share with 1,000,000 shares the company is worth 50,000,000; with 20,000,000 of revenue its P/S is 2.5. Adding 5,000,000 of debt and taking away 2,000,000 of cash gives an enterprise value of 53,000,000 and EV/Sales of 2.65.',
      method: [
        'Market capitalization = share price x shares outstanding; P/S = market capitalization / revenue (or price / sales per share).',
        'Enterprise value = market capitalization + debt - cash; EV/Sales = enterprise value / revenue.',
      ],
      limits: [
        'Compare P/S only between companies with similar margins: revenue says nothing about profit.',
        'Use diluted shares and trailing revenue from the same date for a fair figure; this is not investment advice.',
      ],
      examples: [
        { id: 'price', title: '50 a share, 1 million shares, 20 million revenue', input: { mode: 'price', price: 50, shares: 1000000, revenue: 20000000, debt: 5000000, cash: 2000000 } },
        { id: 'cap', title: '3 billion market value, 600 million revenue, net cash', input: { mode: 'cap', marketCap: 3000000000, revenue: 600000000, debt: 0, cash: 100000000 } },
      ],
      related: ['financial-ratios-calculator', 'dividend-yield-calculator', 'stock-profit-calculator'],
    },
    // ---- QD004 Revenue ----------------------------------------------------------------------
    {
      ...FIN, id: 'QD004', slug: 'revenue-calculator', fn: 'qdRevenue', sources: [OS_PROF],
      name: 'Revenue Calculator', line: 'Sales revenue from price and units, or from profit and margin',
      title: 'Revenue Calculator: Sales Revenue from Price and Units | LIVDAR',
      description: 'Work out net sales revenue from price and units sold after discounts and returns, or from profit and profit margin, per day, week, month and year.',
      h1: 'Revenue calculator',
      intro: 'Enter the price and units sold in a period, with any average discount and returns rate, or find revenue from your profit and profit margin.',
      inputs: [
        f('mode', 'select', { label: 'Find revenue from', default: 'units', options: opts([['units', 'Price and units sold'], ['margin', 'Profit and profit margin']]) }),
        f('period', 'select', { label: 'Figures are per', default: 'month', options: opts([['day', 'day'], ['week', 'week'], ['month', 'month'], ['quarter', 'quarter'], ['year', 'year']]) }),
        amount('price', 'Price per unit', 25, { ...when('mode', 'units') }),
        f('units', 'number', { label: 'Units sold', default: 1200, min: 0, max: 1e12, ...when('mode', 'units') }),
        f('discountPct', 'number', { label: 'Average discount', suffix: '%', default: 10, min: 0, max: 100, step: 0.1, ...when('mode', 'units') }),
        f('returnsPct', 'number', { label: 'Returns and refunds', suffix: '%', default: 2, min: 0, max: 100, step: 0.1, ...when('mode', 'units') }),
        amount('profit', 'Net profit', 45000, { min: -QD_MONEY_MAX, crossCheck: true, ...when('mode', 'margin') }),
        f('marginPct', 'number', { label: 'Profit margin', suffix: '%', default: 15, min: -1000, max: 100, step: 0.1, ...when('mode', 'margin') }),
        currency(),
      ],
      output: {
        headline: money('headline', 'Net revenue in the period'),
        stats: [money('gross', 'Gross revenue (price x units)'), money('discount', 'Discounts'), money('returns', 'Returns'), money('perUnit', 'Net revenue per unit'), money('yearly', 'A year at this rate'), money('monthly', 'A month at this rate'), money('weekly', 'A week at this rate'), money('daily', 'A day at this rate')],
      },
      answer: 'Revenue = price x units sold, less discounts and returns. Selling 1,200 units a month at 25 gives 30,000 gross; a 10% average discount takes off 3,000 and 2% returns another 540, so net revenue is 26,460 a month, 317,520 a year. From profit: 45,000 at a 15% margin means 300,000 of revenue.',
      method: [
        'Gross revenue = price x units; net revenue = gross - discounts - returns, with returns taken on the discounted sales.',
        'From the profit margin: revenue = net profit / margin (OpenStax, profitability ratios). Periods use 365 days, 52 weeks and 12 months a year.',
      ],
      limits: [
        'Revenue is not profit: costs, taxes and fees come off it. Sales tax or VAT collected for the state is not revenue.',
      ],
      examples: [
        { id: 'units', title: '1,200 units at 25, 10% discount, 2% returns', input: { mode: 'units', period: 'month', price: 25, units: 1200, discountPct: 10, returnsPct: 2 } },
        { id: 'margin', title: '45,000 profit at a 15% margin', input: { mode: 'margin', period: 'year', profit: 45000, marginPct: 15 } },
      ],
      related: ['break-even-calculator', 'ebit-calculator', 'price-to-sales-ratio-calculator'],
    },
    // ---- QD005 Future salary ----------------------------------------------------------------
    {
      ...FIN, id: 'QD005', slug: 'future-salary-calculator', fn: 'qdFutureSalary', sources: [OS_TVM],
      name: 'Future Salary Calculator', line: 'Your salary after years of raises, in today’s money too',
      title: 'Future Salary Calculator: Pay After Yearly Raises | LIVDAR',
      description: 'Project your salary after a number of years of yearly raises, what it is worth in today’s money after inflation, and how much you earn along the way.',
      h1: 'Future salary calculator',
      intro: 'Enter your salary now, the raise you expect each year, the number of years and the inflation rate you want to compare against.',
      inputs: [
        amount('salary', 'Salary now (a year)', 50000),
        f('raisePct', 'number', { label: 'Raise each year', suffix: '%', default: 3, min: -50, max: 100, step: 0.1 }),
        f('years', 'integer', { label: 'Years from now', default: 10, min: 1, max: 60 }),
        f('inflationPct', 'number', { label: 'Inflation a year', suffix: '%', default: 2.5, min: -10, max: 100, step: 0.1 }),
        currency(),
      ],
      output: {
        headline: money('headline', 'Salary in the final year'),
        stats: [money('real', 'Worth in today’s money'), money('increase', 'Increase over today'), pct('increasePct', 'Increase in percent'), pct('realChangePct', 'Real change after inflation'), money('monthly', 'Monthly at the final salary'), money('total', 'Total earned over the years, from today’s salary')],
        chart: { label: 'Salary year by year', path: 'rows', start: 'first', kind: 'line', x: { path: 'year', label: 'Year', format: 'int' }, series: [{ path: 'salary', label: 'Salary', format: 'money' }, { path: 'real', label: 'In today’s money', format: 'money' }] },
        table: { path: 'rows', columns: [{ path: 'year', label: 'Year', format: 'int' }, { path: 'salary', label: 'Salary', format: 'money' }, { path: 'real', label: 'In today’s money', format: 'money' }] },
      },
      answer: 'Future salary = salary x (1 + raise)^years. 50,000 growing 3% a year for 10 years becomes 50,000 x 1.03¹⁰ = 67,195.82. With 2.5% inflation that is worth 67,195.82 / 1.025¹⁰ = 52,493.27 in today’s money, a real rise of only 4.99%.',
      method: [
        'Salary after n years = S (1 + g)^n, with g the yearly raise (compound growth, OpenStax).',
        'Value in today’s money = future salary / (1 + i)^n, with i the inflation rate; total earned adds the salary paid in each year.',
        'The chart follows the salary and its value in today’s money year by year, from today’s salary.',
      ],
      limits: [
        'Raises are rarely the same every year; promotions, job changes and taxes are not modelled.',
      ],
      examples: [
        { id: 'ten', title: '50,000 with 3% raises for 10 years', input: { salary: 50000, raisePct: 3, years: 10, inflationPct: 2.5 } },
        { id: 'five', title: '4,000 with 5% raises for 5 years', input: { salary: 4000, raisePct: 5, years: 5, inflationPct: 3 } },
      ],
      related: ['pay-raise-calculator', 'inflation-calculator', 'salary-converter'],
    },
    // ---- QD006 Commercial lease ---------------------------------------------------------------
    {
      ...HOUSE, id: 'QD006', slug: 'commercial-lease-calculator', fn: 'qdCommercialLease', sources: [],
      name: 'Commercial Lease Calculator', line: 'Monthly rent and total cost of a triple net lease',
      title: 'Commercial Lease Calculator: Rent per Square Foot and NNN | LIVDAR',
      description: 'Turn a commercial rent per square foot or square metre a year into monthly rent, add triple net charges, escalations and free months, and see the total lease cost.',
      h1: 'Commercial lease calculator',
      intro: 'Enter the space, the base rent per unit of area a year, the triple net (NNN) charges per unit of area a year, the term, the yearly escalation and any free months.',
      inputs: [
        f('area', 'number', { label: 'Rentable area (sq ft or m²)', default: 2000, min: 1, max: 1e9 }),
        amount('rent', 'Base rent per unit of area a year', 30, { max: 1e6 }),
        amount('nnn', 'NNN charges per unit of area a year', 8, { max: 1e6, hint: 'Property tax, insurance and common area maintenance' }),
        f('years', 'integer', { label: 'Lease term', suffix: 'years', default: 5, min: 1, max: 50 }),
        f('escalationPct', 'number', { label: 'Yearly rent increase', suffix: '%', default: 3, min: -20, max: 50, step: 0.1 }),
        f('freeMonths', 'integer', { label: 'Free months of base rent', default: 3, min: 0, max: 600, crossCheck: true }),
        currency(),
      ],
      output: {
        headline: money('headline', 'Monthly rent in year one'),
        stats: [money('baseMonthly', 'Base rent a month'), money('nnnMonthly', 'NNN charges a month'), money('yearOne', 'Year one rent before free months'), money('total', 'Total cost over the term'), money('baseTotal', 'Base rent over the term'),
          money('abated', 'Base rent waived in free months'), money('nnnTotal', 'NNN charges over the term'), money('effective', 'Effective cost per unit of area a year'), money('effectiveMonthly', 'Average cost a month')],
        table: { path: 'rows', columns: [{ path: 'year', label: 'Year', format: 'int' }, { path: 'perArea', label: 'Base rent per area', format: 'money' }, { path: 'monthly', label: 'Monthly rent with NNN', format: 'money' }, { path: 'total', label: 'Paid in the year', format: 'money' }] },
      },
      answer: 'Commercial rent is quoted per unit of area a year: monthly rent = area x rate / 12. For 2,000 sq ft at 30 base plus 8 NNN the first year costs 5,000 + 1,333.33 = 6,333.33 a month. With 3% yearly increases and 3 free months over 5 years the lease costs 383,548.15 in all, an effective 38.35 per sq ft a year.',
      method: [
        'Base rent in year y = rate x (1 + escalation)^(y - 1) x area; monthly = yearly / 12; free months waive the base rent of the first months.',
        'Total = base rent - waived rent + NNN x area x years; effective rate = total / (area x years).',
      ],
      limits: [
        'A simulation: NNN charges are estimates that the landlord reconciles each year, and leases measure area in different ways.',
        'Leasing commissions, tenant improvements, deposits and taxes on rent are not included.',
      ],
      examples: [
        { id: 'nnn', title: '2,000 sq ft at 30 + 8 NNN, 5 years, 3%, 3 months free', input: { area: 2000, rent: 30, nnn: 8, years: 5, escalationPct: 3, freeMonths: 3 } },
        { id: 'metric', title: '150 m² at 240 a year, no NNN, 3 years', input: { area: 150, rent: 240, nnn: 0, years: 3, escalationPct: 2, freeMonths: 0 } },
      ],
      related: ['net-effective-rent-calculator', 'square-footage-calculator', 'cap-rate-calculator'],
    },
    // ---- QD007 Lease mileage ------------------------------------------------------------------
    {
      ...FIN, id: 'QD007', slug: 'lease-mileage-calculator', fn: 'qdLeaseMileage', sources: [],
      name: 'Lease Mileage Calculator', line: 'Are you over your car lease miles, and what it will cost',
      title: 'Lease Mileage Calculator: Over the Miles and Excess Fee | LIVDAR',
      description: 'Check whether you are on track with the miles or kilometres on your car lease, project the total by the end and estimate the excess mileage charge.',
      h1: 'Lease mileage calculator',
      intro: 'Enter the yearly allowance in your lease, the lease length, the months so far, the distance driven since the lease began and the charge per mile or km over.',
      inputs: [
        f('allowance', 'number', { label: 'Allowance a year (miles or km)', default: 12000, min: 0, max: 1000000 }),
        f('term', 'integer', { label: 'Lease length', suffix: 'months', default: 36, min: 1, max: 120 }),
        f('elapsed', 'integer', { label: 'Months so far', default: 14, min: 1, max: 120, crossCheck: true }),
        f('driven', 'number', { label: 'Driven since the lease began', default: 16000, min: 0, max: 10000000 }),
        amount('fee', 'Charge per mile or km over', 0.25, { max: 10000, step: 0.01 }),
        currency(),
      ],
      output: {
        headline: money('headline', 'Projected excess mileage charge'),
        stats: [int('projected', 'Projected distance at lease end'), int('allowedTotal', 'Total allowance'), int('allowedNow', 'Allowance to date'), int('pace', 'Ahead (+) or behind (-) the allowance now'), int('excess', 'Projected distance over'),
          int('perMonthNow', 'Your average a month'), int('perMonthLeft', 'A month you can still drive to stay inside'), int('remaining', 'Allowance left')],
      },
      answer: 'Compare your distance with the allowance to date, then project your pace to the end. On a 36 month lease with 12,000 a year, after 14 months you may have driven 14,000; at 16,000 you are 2,000 over pace. Projected to 36 months that is 41,143, 5,143 over the 36,000 allowance, which at 0.25 costs 1,285.71.',
      method: [
        'Allowance to date = yearly allowance x months / 12; projected total = distance / months so far x lease months.',
        'Excess charge = (projected - total allowance) x charge per unit, if above zero; distance left to stay inside = (total allowance - distance) / months left.',
      ],
      limits: [
        'A projection at your average pace: a long trip or a change of job changes it. Your lease decides the exact charge, any wear and tear fees and whether buying extra miles early is cheaper.',
      ],
      examples: [
        { id: 'over', title: '12,000 a year, 16,000 after 14 of 36 months', input: { allowance: 12000, term: 36, elapsed: 14, driven: 16000, fee: 0.25 } },
        { id: 'under', title: '15,000 a year, 26,000 after 24 of 48 months', input: { allowance: 15000, term: 48, elapsed: 24, driven: 26000, fee: 0.12 } },
      ],
      related: ['car-lease-calculator', 'lease-vs-buy-car-calculator', 'car-cost-per-km-calculator'],
    },
    // ---- QD008 Lead time ----------------------------------------------------------------------
    {
      ...BASE, id: 'QD008', slug: 'lead-time-calculator', fn: 'qdLeadTime', sources: [SILVER, LITTLE],
      name: 'Lead Time Calculator', line: 'Order to delivery lead time and the reorder point',
      title: 'Lead Time Calculator: Lead Time and Reorder Point | LIVDAR',
      description: 'Add up supplier and process stages to get the lead time and the reorder point for your stock, or find process lead time from WIP and throughput.',
      h1: 'Lead time calculator',
      intro: 'Enter the days each stage takes, from order processing to receiving, with your daily demand and safety stock. Or use Little’s law with work in process and throughput.',
      inputs: [
        f('mode', 'select', { label: 'Method', default: 'stages', options: opts([['stages', 'Add up the stages (with reorder point)'], ['little', 'Little’s law: work in process / throughput']]) }),
        f('processing', 'number', { label: 'Order processing', suffix: 'days', default: 2, min: 0, max: 3650, ...when('mode', 'stages') }),
        f('production', 'number', { label: 'Production or picking', suffix: 'days', default: 10, min: 0, max: 3650, ...when('mode', 'stages') }),
        f('transit', 'number', { label: 'Transit', suffix: 'days', default: 5, min: 0, max: 3650, ...when('mode', 'stages') }),
        f('receiving', 'number', { label: 'Receiving and inspection', suffix: 'days', default: 1, min: 0, max: 3650, ...when('mode', 'stages') }),
        f('demand', 'number', { label: 'Average demand a day', suffix: 'units', default: 40, min: 0, max: 1e9, ...when('mode', 'stages') }),
        f('safety', 'number', { label: 'Safety stock', suffix: 'units', default: 100, min: 0, max: 1e12, ...when('mode', 'stages') }),
        f('wip', 'number', { label: 'Work in process', suffix: 'units', default: 500, min: 0, max: 1e12, ...when('mode', 'little') }),
        f('throughput', 'number', { label: 'Throughput a day', suffix: 'units', default: 50, min: 0.001, max: 1e12, ...when('mode', 'little') }),
      ],
      output: {
        headline: n2('headline', 'Lead time in days'),
        stats: [n2('weeks', 'Lead time in weeks'), int('reorderPoint', 'Reorder point (units)'), n2('leadDemand', 'Demand during the lead time (units)')],
      },
      answer: 'Lead time is the sum of the stages: 2 + 10 + 5 + 1 = 18 days. At 40 units a day you sell 720 units while you wait, so with 100 units of safety stock you should reorder when stock falls to 820. By Little’s law, 500 units in process at 50 a day means a 10 day lead time.',
      method: [
        'Lead time = sum of the stage times; reorder point = demand a day x lead time + safety stock, rounded up.',
        'Little’s law: lead time = work in process / throughput, for a stable process (Little, 1961).',
      ],
      limits: [
        'Uses averages: if demand or lead time varies a lot, size the safety stock from that variation.',
        'Count calendar or working days the same way for every stage and for demand.',
      ],
      examples: [
        { id: 'stages', title: '18 day supply chain, 40 a day, 100 safety stock', input: { mode: 'stages', processing: 2, production: 10, transit: 5, receiving: 1, demand: 40, safety: 100 } },
        { id: 'little', title: '500 units in process at 50 a day', input: { mode: 'little', wip: 500, throughput: 50 } },
      ],
      related: ['cycle-time-calculator', 'takt-time-calculator', 'dimensional-weight-calculator'],
    },
    // ---- QD009 Cycle time ----------------------------------------------------------------------
    {
      ...BASE, id: 'QD009', slug: 'cycle-time-calculator', fn: 'qdCycleTime', sources: [LEI_CYCLE],
      name: 'Cycle Time Calculator', line: 'Seconds per unit from run time and output',
      title: 'Cycle Time Calculator: Seconds per Unit and Output per Hour | LIVDAR',
      description: 'Find the average cycle time per unit from shift time, breaks, downtime and units made, with output per hour and the performance against an ideal cycle.',
      h1: 'Cycle time calculator',
      intro: 'Enter the shift length, planned breaks and unplanned downtime in minutes, the units made, and optionally the ideal cycle time of the machine or line.',
      inputs: [
        f('shift', 'number', { label: 'Shift length', suffix: 'min', default: 480, min: 1, max: 100000 }),
        f('breaks', 'number', { label: 'Planned breaks', suffix: 'min', default: 30, min: 0, max: 100000 }),
        f('downtime', 'number', { label: 'Downtime', suffix: 'min', default: 20, min: 0, max: 100000, crossCheck: true }),
        f('units', 'number', { label: 'Units made', default: 860, min: 1, max: 1e9 }),
        f('ideal', 'number', { label: 'Ideal cycle time (0 to skip)', suffix: 's', default: 25, min: 0, max: 1000000 }),
      ],
      output: {
        headline: n2('headline', 'Cycle time in seconds per unit'),
        stats: [n2('minutes', 'Cycle time in minutes'), n2('perHour', 'Units per hour'), { path: 'runTime', format: 'minutesHM', label: 'Run time' }, pct('availability', 'Availability (run time / planned time)'), pct('performance', 'Performance against the ideal cycle')],
      },
      answer: 'Cycle time = net run time / units. A 480 minute shift less 30 minutes of breaks and 20 of downtime runs 430 minutes, 25,800 seconds; making 860 units gives 30 s a unit, 120 an hour. Against a 25 s ideal cycle that is 83.3% performance.',
      method: [
        'Run time = shift - breaks - downtime; cycle time = run time x 60 / units, as measured (Lean Lexicon).',
        'Units per hour = 3,600 / cycle time; performance = ideal cycle / actual cycle; availability = run time / (shift - breaks).',
      ],
      limits: [
        'An average over the run: it hides slow and fast cycles and counts good and bad units alike.',
      ],
      examples: [
        { id: 'shift', title: '480 min shift, 860 units', input: { shift: 480, breaks: 30, downtime: 20, units: 860, ideal: 25 } },
        { id: 'cell', title: '600 min, 60 breaks, 45 down, 1,500 units', input: { shift: 600, breaks: 60, downtime: 45, units: 1500, ideal: 18 } },
      ],
      related: ['takt-time-calculator', 'lead-time-calculator', 'time-calculator'],
    },
    // ---- QD010 Takt time -----------------------------------------------------------------------
    {
      ...BASE, id: 'QD010', slug: 'takt-time-calculator', fn: 'qdTakt', sources: [LEI_TAKT],
      name: 'Takt Time Calculator', line: 'The pace of production that meets customer demand',
      title: 'Takt Time Calculator: Production Pace and Operators | LIVDAR',
      description: 'Calculate takt time from available working time and customer demand, the output per hour it needs and how many operators the total work content takes.',
      h1: 'Takt time calculator',
      intro: 'Enter the shifts a day, the shift length and breaks in minutes, the customer demand a day and, if you know it, the total work content of one unit in seconds.',
      inputs: [
        f('shifts', 'integer', { label: 'Shifts a day', default: 2, min: 1, max: 24 }),
        f('shiftMinutes', 'number', { label: 'Shift length', suffix: 'min', default: 480, min: 1, max: 1440 }),
        f('breaks', 'number', { label: 'Breaks per shift', suffix: 'min', default: 60, min: 0, max: 1440, crossCheck: true }),
        f('demand', 'number', { label: 'Customer demand a day', suffix: 'units', default: 840, min: 1, max: 1e9 }),
        f('workContent', 'number', { label: 'Work content of one unit (0 to skip)', suffix: 's', default: 300, min: 0, max: 10000000 }),
      ],
      output: {
        headline: n2('headline', 'Takt time in seconds'),
        stats: [n2('minutes', 'Takt time in minutes'), { path: 'available', format: 'minutesHM', label: 'Available time a day' }, n2('perHour', 'Units an hour needed'), int('operators', 'Operators or stations needed'), pct('loadPct', 'Work content as a share of takt')],
      },
      answer: 'Takt time = available time / demand. Two 480 minute shifts with 60 minutes of breaks each give 840 minutes, 50,400 seconds; for 840 units a day takt is 60 s, so one unit must leave the line every minute. With 300 s of work content you need 300 / 60 = 5 operators.',
      method: [
        'Available time = shifts x (shift length - breaks); takt = available time / demand (Lean Lexicon).',
        'Operators = work content / takt, rounded up; units an hour = 3,600 / takt.',
      ],
      limits: [
        'Takt is set by demand, not by the machine: compare it with your cycle time, which must be shorter to keep up.',
      ],
      examples: [
        { id: 'twoShifts', title: 'Two shifts, 840 units a day', input: { shifts: 2, shiftMinutes: 480, breaks: 60, demand: 840, workContent: 300 } },
        { id: 'oneShift', title: 'One 8 h shift, 45 min breaks, 300 units', input: { shifts: 1, shiftMinutes: 480, breaks: 45, demand: 300, workContent: 240 } },
      ],
      related: ['cycle-time-calculator', 'lead-time-calculator', 'time-calculator'],
    },
    // ---- QD011 Dimensional weight ---------------------------------------------------------------
    {
      ...BASE, id: 'QD011', slug: 'dimensional-weight-calculator', fn: 'qdDimWeight', sources: [UPS_DIM],
      name: 'Dimensional Weight Calculator', line: 'Volumetric weight and billable weight of a parcel',
      title: 'Dimensional Weight Calculator: Billable Parcel Weight | LIVDAR',
      description: 'Find the dimensional (volumetric) weight of a box from its size and your carrier’s divisor, and the billable weight that shipping is charged on.',
      h1: 'Dimensional weight calculator',
      intro: 'Enter the box length, width and height, its actual weight and the divisor your carrier uses for the service. Inches give pounds, centimetres give kilograms.',
      terms: { dim: 'Dimensional weight', actual: 'Actual weight' },
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'in', options: opts([['in', 'inches and pounds'], ['cm', 'centimetres and kilograms']]), presets: { in: { length: 20, width: 16, height: 12, actual: 15, divisor: 139 }, cm: { length: 50, width: 40, height: 30, actual: 8, divisor: 5000 } } }),
        f('length', 'number', { label: 'Length', default: 20, min: 0.1, max: 10000 }),
        f('width', 'number', { label: 'Width', default: 16, min: 0.1, max: 10000 }),
        f('height', 'number', { label: 'Height', default: 12, min: 0.1, max: 10000 }),
        f('actual', 'number', { label: 'Actual weight of one box', default: 15, min: 0, max: 1000000, step: 0.1 }),
        f('divisor', 'number', { label: 'Carrier divisor', default: 139, min: 1, max: 100000, hint: 'From your carrier: often 139 or 166 for inches, 5000 or 6000 for cm' }),
        f('pieces', 'integer', { label: 'Number of boxes', default: 1, min: 1, max: 100000 }),
      ],
      output: {
        headline: q('headline', 'Billable weight of the shipment'),
        stats: [q('dim', 'Dimensional weight of one box'), q('actual', 'Actual weight of one box'), q('perPiece', 'Billable weight of one box'), term('charged', 'Charged on'), q('volume', 'Volume of one box'), q('cubicFt', 'Volume in ft³ or m³')],
      },
      answer: 'Dimensional weight = length x width x height / divisor, and you pay on the greater of it and the actual weight. A 20 x 16 x 12 in box is 3,840 in³; with a 139 divisor that is 27.6 lb, so a 15 lb box bills as 28 lb. A 50 x 40 x 30 cm box at 5000 is 12 kg.',
      method: [
        'Dimensional weight = L x W x H / divisor (in³ per lb or cm³ per kg, set by the carrier and service).',
        'Billable weight = the greater of actual and dimensional weight, rounded up to the next whole pound or kilogram, times the number of boxes.',
      ],
      limits: [
        'Carriers differ on the divisor, on rounding each dimension and on minimum sizes: check your carrier’s current rules.',
      ],
      examples: [
        { id: 'inches', title: '20 x 16 x 12 in, 15 lb, divisor 139', input: { unit: 'in', length: 20, width: 16, height: 12, actual: 15, divisor: 139, pieces: 1 } },
        { id: 'cm', title: 'Two 50 x 40 x 30 cm boxes, 8 kg, divisor 5000', input: { unit: 'cm', length: 50, width: 40, height: 30, actual: 8, divisor: 5000, pieces: 2 } },
      ],
      related: ['baggage-size-calculator', 'moving-volume-calculator', 'volume-converter'],
    },
    // ---- QD012 3D printing cost ------------------------------------------------------------------
    {
      ...BASE, id: 'QD012', slug: '3d-printing-cost-calculator', fn: 'qd3dPrint', sources: [NATUREWORKS],
      name: '3D Printing Cost Calculator', line: 'Filament, electricity and failures for one print',
      title: '3D Printing Cost Calculator: Filament and Power per Print | LIVDAR',
      description: 'Estimate what a 3D print costs from the filament it uses (by weight or length), the spool price, print time, printer power, electricity price and failure rate.',
      h1: '3D printing cost calculator',
      intro: 'Enter the filament the slicer reports, by weight or by length, your spool price and weight, the print time, the printer’s average power and your electricity price.',
      inputs: [
        f('mode', 'select', { label: 'Filament used, as', default: 'weight', options: opts([['weight', 'Weight in grams'], ['length', 'Length in metres']]) }),
        f('grams', 'number', { label: 'Filament weight', suffix: 'g', default: 50, min: 0, max: 10000000, ...when('mode', 'weight') }),
        f('metres', 'number', { label: 'Filament length', suffix: 'm', default: 20, min: 0, max: 1000000, ...when('mode', 'length') }),
        f('diameter', 'number', { label: 'Filament diameter', suffix: 'mm', default: 1.75, min: 0.5, max: 5, step: 0.01, ...when('mode', 'length') }),
        f('density', 'number', { label: 'Filament density', suffix: 'g/cm³', default: 1.24, min: 0.5, max: 3, step: 0.01, hint: 'PLA about 1.24; see your filament’s data sheet', ...when('mode', 'length') }),
        amount('spoolPrice', 'Spool price', 25, { max: 1000000 }),
        f('spoolGrams', 'number', { label: 'Filament on the spool', suffix: 'g', default: 1000, min: 1, max: 1000000 }),
        f('hours', 'number', { label: 'Print time', suffix: 'h', default: 4, min: 0, max: 10000, step: 0.1 }),
        f('watts', 'number', { label: 'Average printer power', suffix: 'W', default: 120, min: 0, max: 100000 }),
        amount('energyPrice', 'Electricity price per kWh', 0.3, { max: 1000, step: 0.01 }),
        f('failPct', 'number', { label: 'Failed prints', suffix: '%', default: 5, min: 0, max: 90 }),
        amount('extra', 'Other costs per print (parts, labour)', 0, { max: 1e9 }),
        currency(),
      ],
      output: {
        headline: money('headline', 'Cost per successful print'),
        stats: [money('material', 'Filament'), money('energy', 'Electricity'), money('extra', 'Other costs'), money('one', 'Cost of one attempt'), money('failureCost', 'Allowance for failed prints'), q('grams', 'Filament weight'), q('kwh', 'Energy used'), money('perGram', 'Cost per gram printed')],
      },
      answer: 'Cost = filament + electricity, divided by the share of prints that succeed. 50 g from a 1 kg spool at 25 costs 1.25; 4 hours at 120 W uses 0.48 kWh, 0.14 at 0.30. One attempt costs 1.39, and with 5% failed prints each good print costs 1.39 / 0.95 = 1.47.',
      method: [
        'Filament cost = grams / spool grams x spool price; from length, grams = π (d / 2)² x length x density.',
        'Electricity = hours x watts / 1,000 x price per kWh; cost per good print = (filament + electricity + other) / (1 - failure rate).',
      ],
      limits: [
        'Printer wear, nozzle and bed replacement and support material are not counted unless you add them as other costs.',
        'Average power depends on the bed and nozzle temperature and the room: measure it with a plug in meter if you can.',
      ],
      examples: [
        { id: 'weight', title: '50 g print, 4 hours at 120 W', input: { mode: 'weight', grams: 50, spoolPrice: 25, spoolGrams: 1000, hours: 4, watts: 120, energyPrice: 0.3, failPct: 5, extra: 0 } },
        { id: 'length', title: '20 m of 1.75 mm PLA, 3 hours, 1 extra', input: { mode: 'length', metres: 20, diameter: 1.75, density: 1.24, spoolPrice: 25, spoolGrams: 1000, hours: 3, watts: 120, energyPrice: 0.3, failPct: 0, extra: 1 } },
      ],
      related: ['electricity-cost-calculator', 'cylinder-volume-calculator', 'water-heating-calculator'],
    },
    // ---- QD013 Floor area ratio -------------------------------------------------------------------
    {
      ...BASE, id: 'QD013', slug: 'floor-area-ratio-calculator', fn: 'qdFar', sources: [NYC_ZR], cta: 'move', cta2: 'areas',
      name: 'Floor Area Ratio Calculator', line: 'FAR of a building, or the floor area a FAR allows',
      title: 'Floor Area Ratio Calculator: FAR and Buildable Area | LIVDAR',
      description: 'Find the floor area ratio (FAR) of a building from its floor area and lot area, or the most floor area a zoning FAR allows on a lot, with the footprint per floor.',
      h1: 'Floor area ratio calculator',
      intro: 'Enter the lot area and either the building’s total floor area or the FAR your zoning allows, and the number of floors to see the footprint and lot coverage.',
      inputs: [
        f('mode', 'select', { label: 'Find', default: 'ratio', options: opts([['ratio', 'FAR from floor area and lot'], ['max', 'Floor area allowed by a FAR']]) }),
        f('unit', 'select', { label: 'Area unit', default: 'ft2', options: opts([['ft2', 'square feet'], ['m2', 'square metres']]), presets: { ft2: { lot: 10000, floorArea: 25000 }, m2: { lot: 1000, floorArea: 2500 } } }),
        f('lot', 'number', { label: 'Lot area', default: 10000, min: 1, max: 1e10 }),
        f('floorArea', 'number', { label: 'Total floor area of the building', default: 25000, min: 0, max: 1e11, ...when('mode', 'ratio') }),
        f('far', 'number', { label: 'Floor area ratio allowed', default: 3.4, min: 0, max: 100, step: 0.01, ...when('mode', 'max') }),
        f('floors', 'integer', { label: 'Floors', default: 5, min: 1, max: 200 }),
      ],
      output: {
        headline: q('headline', 'Result'),
        stats: [n2('ratio', 'Floor area ratio'), q('floorArea', 'Total floor area'), q('footprint', 'Floor area per floor'), q('lot', 'Lot area'), pct('coverage', 'Lot coverage of one floor')],
      },
      answer: 'FAR = total floor area / lot area. A 25,000 sq ft building on a 10,000 sq ft lot has a FAR of 2.5; over 5 floors each floor is 5,000 sq ft, covering 50% of the lot. A FAR of 3.4 on an 800 m² lot allows 2,720 m² of floor area.',
      method: [
        'FAR = total floor area / lot area (NYC Zoning Resolution 12-10, the same definition most codes use); allowed floor area = FAR x lot area.',
        'Floor area per floor = total floor area / floors; lot coverage = floor area per floor / lot area.',
      ],
      limits: [
        'What counts as floor area (basements, parking, balconies) and bonuses for public space differ by code: read your local zoning rules.',
        'Height limits, setbacks and coverage limits can stop a lot from reaching its FAR.',
      ],
      examples: [
        { id: 'ratio', title: '25,000 sq ft on a 10,000 sq ft lot, 5 floors', input: { mode: 'ratio', unit: 'ft2', lot: 10000, floorArea: 25000, floors: 5 } },
        { id: 'max', title: 'FAR 3.4 on an 800 m² lot, 6 floors', input: { mode: 'max', unit: 'm2', lot: 800, far: 3.4, floors: 6 } },
      ],
      related: ['square-footage-calculator', 'area-calculator', 'commercial-lease-calculator'],
    },
  ];
}

export const ART = {
  'mortgage-points-calculator': ['buying down a mortgage rate', 'a small clay house beside a clay stack of coins and a clay percent sign getting smaller'],
  'arm-mortgage-calculator': ['an adjustable mortgage rate', 'a clay house with a clay dial whose needle moves up and a small clay calendar'],
  'price-to-sales-ratio-calculator': ['a share price against sales', 'a clay stock chart beside a clay cash register on a clay scale'],
  'revenue-calculator': ['money from sales', 'a clay shop counter with clay boxes and a clay cash register'],
  'future-salary-calculator': ['a salary growing over the years', 'clay coin stacks rising step by step beside a clay calendar'],
  'commercial-lease-calculator': ['renting a shop', 'a clay shopfront with a clay for lease sign and a clay floor plan'],
  'lease-mileage-calculator': ['miles on a leased car', 'a clay car with a large clay odometer and a clay road'],
  'lead-time-calculator': ['an order travelling to the customer', 'clay boxes moving from a clay factory to a clay truck and a clay warehouse'],
  'cycle-time-calculator': ['time per unit on a line', 'a clay conveyor with clay parts and a clay stopwatch'],
  'takt-time-calculator': ['the pace of production', 'a clay assembly line with a clay metronome and clay boxes evenly spaced'],
  'dimensional-weight-calculator': ['a parcel measured for shipping', 'a clay cardboard box with a clay tape measure and a clay scale'],
  '3d-printing-cost-calculator': ['a 3D printer at work', 'a clay 3D printer printing a small clay figure with a clay filament spool'],
  'floor-area-ratio-calculator': ['a building on its lot', 'a clay building of five floors on a clay lot outline'],
};
