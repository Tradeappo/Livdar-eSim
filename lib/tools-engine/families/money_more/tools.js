// Family money_more: tool definitions (owned by its builder).
// Savings, home buying, payout and budget simulations (ids MM001 onwards).
// Every tool is a finance simulation on the reader's own figures: no country
// tax rules, no market data, HOLD until the owner approves publication.

import { schemaField as f } from '../../core.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const COMMON = {
  status: 'HOLD', researchDecision: 'DISCOVERY_2026_12_18_F_MEASURED', riskClass: 'low', simulation: true,
  batch: 17, engineId: 'EVERYDAY', sourceIds: [], sources: [],
};
// Realistic form maxima; the engines accept at least these values.
const money = (name, label, def, o = {}) => f(name, 'number', { label, default: def, min: 0, max: 1e8, ...o });

const BUDGET_EXAMPLE = {
  housing: 1300, utilities: 200, groceries: 450, transport: 300, insurance: 150, debtMin: 150,
  dining: 250, entertainment: 120, shopping: 200, travel: 150, savings: 400, extraDebt: 100,
};
const BUDGET_ZERO = Object.fromEntries(Object.keys(BUDGET_EXAMPLE).map((k) => [k, 0]));

export function TOOLS(currency) {
  return [
    {
      ...COMMON, id: 'MM001', category: 'finance', family: 'money', slug: 'cd-calculator', fn: 'mmCdCalculator',
      name: 'CD Calculator', line: 'Value at maturity, APY and the cost of an early withdrawal',
      title: 'CD Calculator: Value at Maturity, APY and Early Withdrawal | LIVDAR',
      description: 'Work out what a certificate of deposit is worth at maturity from the deposit, the APY or interest rate and the term, and what an early withdrawal penalty costs.',
      h1: 'CD calculator',
      intro: 'Enter the deposit, the rate and the term. Add an early withdrawal to see what the penalty costs you. Unlike the compound interest calculator, a CD takes one deposit and no monthly additions, so this one focuses on the APY and the early withdrawal penalty.',
      terms: {
        eats: 'Yes: the penalty is larger than the interest earned, so part of your deposit goes too',
        safe: 'No: the penalty comes out of the interest earned',
      },
      inputs: [
        f('deposit', 'number', { label: 'Deposit', default: 10000, exclusiveMin: 0, max: 1e8 }),
        f('rateType', 'select', { label: 'Rate given as', default: 'apy', options: opts([['apy', 'APY (annual percentage yield)'], ['apr', 'Interest rate (APR, nominal)']]) }),
        f('ratePct', 'number', { label: 'Rate', suffix: '% a year', default: 4.5, min: 0, max: 50, step: 0.01 }),
        f('compounding', 'select', { label: 'Interest compounded', default: 'daily', hint: 'Turns an interest rate into APY, and gives the APR equivalent', options: opts([['daily', 'daily'], ['monthly', 'monthly'], ['quarterly', 'quarterly'], ['yearly', 'yearly']]) }),
        f('months', 'integer', { label: 'Term', suffix: 'months', default: 12, min: 1, max: 120 }),
        f('earlyMonths', 'integer', { label: 'Withdraw early after', suffix: 'months', default: 0, min: 0, max: 119, crossCheck: true, hint: '0 = keep it to maturity; must be shorter than the term' }),
        f('penaltyMonths', 'number', { label: 'Early withdrawal penalty', suffix: 'months of interest', default: 3, min: 0, max: 24, hint: 'Each bank sets its own: check your CD terms' }),
        currency(),
      ],
      output: {
        headline: { path: 'maturity', format: 'money', label: 'Value at maturity' },
        stats: [
          { path: 'interest', format: 'money', label: 'Interest earned by maturity' },
          { path: 'apyPct', format: 'pct', label: 'APY' }, { path: 'aprPct', format: 'pct', label: 'Interest rate (APR) equivalent, compounded as chosen' },
          { path: 'earlyInterest', format: 'money', label: 'Interest earned before the early withdrawal' },
          { path: 'penalty', format: 'money', label: 'Early withdrawal penalty' },
          { path: 'earlyNet', format: 'money', label: 'You get back if you withdraw early' },
          { path: 'eats', format: 'term', label: 'Does the penalty eat into your deposit?' },
          { path: 'principalLoss', format: 'money', label: 'Part of the deposit lost' },
          { path: 'earlyReturnPct', format: 'pct', label: 'Gain or loss on the deposit if withdrawn early' },
        ],
        table: { path: 'terms', columns: [{ path: 'months', label: 'Term (months)', format: 'int' }, { path: 'value', label: 'Value at maturity', format: 'money' }, { path: 'interest', label: 'Interest', format: 'money' }] },
      },
      answer: 'A CD grows as deposit x (1 + APY)^(months / 12): 10,000 at 4.5% APY for 12 months is worth 10,450 at maturity, 450 of interest. Withdrawn after 6 months with a penalty of 3 months of interest, it has earned 222.52, the penalty is 110.05 (3 months of simple interest at the 4.40% rate behind that APY, compounded daily) and you get back 10,112.47.',
      method: [
        'APY from an interest rate (APR) compounded n times a year: APY = (1 + APR / n)^n - 1. APR from an APY: APR = n x ((1 + APY)^(1 / n) - 1), with n = 365, 12, 4 or 1.',
        'Value at maturity = deposit x (1 + APY)^(months / 12). Interest = value - deposit.',
        'Early withdrawal after k months: interest earned = deposit x ((1 + APY)^(k / 12) - 1). Penalty = deposit x APR x penalty months / 12, simple interest on the whole deposit. You get back deposit + interest earned - penalty; when the penalty is larger than the interest earned, the difference comes out of the deposit.',
        'The table repeats the value at maturity for common terms at the same APY.',
      ],
      limits: [
        'An estimate, not financial advice or a bank offer. Tax on the interest is not applied, and interest is assumed to stay in the CD until maturity.',
        'Early withdrawal penalties are set by each bank: some count days instead of months, some charge only the interest earned, some charge a minimum amount, and some CDs have no penalty. A penalty of a few months of interest is a common convention, not a rule: read your CD agreement.',
        'Rates are fixed for the term here. Deposit insurance limits, such as FDIC cover in the US, are not checked.',
      ],
      examples: [
        { id: 'base', title: '10,000 at 4.5% APY for 12 months', input: { deposit: 10000, rateType: 'apy', ratePct: 4.5, compounding: 'daily', months: 12, earlyMonths: 0, penaltyMonths: 3 } },
        { id: 'early', title: 'The same, withdrawn after 6 months', input: { deposit: 10000, rateType: 'apy', ratePct: 4.5, compounding: 'daily', months: 12, earlyMonths: 6, penaltyMonths: 3 } },
        { id: 'principal', title: 'A 24 month CD broken after 2 months', input: { deposit: 25000, rateType: 'apr', ratePct: 4, compounding: 'monthly', months: 24, earlyMonths: 2, penaltyMonths: 6 } },
      ],
      cta: 'work', cta2: 'areas', related: ['compound-interest-calculator', 'apr-apy-calculator', 'savings-goal-calculator', 'simple-interest-calculator'],
    },
    {
      ...COMMON, id: 'MM002', category: 'relocation', family: 'housing', slug: 'closing-cost-calculator', fn: 'mmClosingCosts',
      name: 'Closing Cost Calculator', line: 'Buyer closing costs, their share of the price and cash to close',
      title: 'Closing Cost Calculator: Buyer Costs and Cash to Close | LIVDAR',
      description: 'Estimate the closing costs of buying a home from editable line items: lender fees, title, prepaid interest and escrow, as a share of the price, with cash to close.',
      h1: 'Closing cost calculator for home buyers',
      intro: 'Enter the price, the down payment and the mortgage rate, then adjust each line. The default figures are illustrative US examples, not quotes: replace them with the ones on your Loan Estimate.',
      terms: {
        origination: 'Loan origination fee', appraisal: 'Appraisal', inspection: 'Home inspection', title: 'Title insurance', other: 'Recording and other fees',
        prepaidInterest: 'Prepaid interest', taxEscrow: 'Property tax escrow deposit', insEscrow: 'Home insurance escrow deposit',
        below: 'Below 2% of the price', within: 'Within 2% to 5% of the price', above: 'Above 5% of the price',
      },
      inputs: [
        f('price', 'number', { label: 'Home price', default: 400000, exclusiveMin: 0, max: 1e8 }),
        f('downPct', 'number', { label: 'Down payment', suffix: '% of the price', default: 20, min: 0, max: 100 }),
        f('ratePct', 'number', { label: 'Mortgage rate', suffix: '% a year', default: 7, min: 0, max: 30, step: 0.01 }),
        f('originationPct', 'number', { label: 'Loan origination fee', suffix: '% of the loan', default: 1, min: 0, max: 10, step: 0.05 }),
        money('appraisal', 'Appraisal', 600),
        money('inspection', 'Home inspection', 450, { hint: 'Often paid before closing; counted here as a buying cost' }),
        f('titlePct', 'number', { label: 'Title insurance', suffix: '% of the price', default: 0.5, min: 0, max: 10, step: 0.05 }),
        money('otherFees', 'Recording and other fees', 1500, { hint: 'Recording, settlement or escrow fee, credit report, survey' }),
        f('prepaidDays', 'integer', { label: 'Prepaid interest', suffix: 'days', default: 15, min: 0, max: 31, hint: 'Days from closing to the end of the month' }),
        money('taxYear', 'Property tax per year', 4800),
        money('insYear', 'Home insurance per year', 1800),
        f('taxMonths', 'number', { label: 'Property tax paid into escrow', suffix: 'months', default: 3, min: 0, max: 24, advanced: true }),
        f('insMonths', 'number', { label: 'Insurance paid into escrow', suffix: 'months', default: 3, min: 0, max: 24, advanced: true }),
        money('credits', 'Seller or lender credits', 0, { advanced: true, hint: 'Reduce the cash to close, up to the closing costs' }),
        currency(),
      ],
      output: {
        headline: { path: 'total', format: 'money', label: 'Closing costs' },
        stats: [
          { path: 'totalPct', format: 'pct', label: 'Share of the home price' },
          { path: 'compare', format: 'term', label: 'Compared with the 2% to 5% often quoted in the US' },
          { path: 'cashToClose', format: 'money', label: 'Cash to close (down payment plus costs)' },
          { path: 'downPayment', format: 'money', label: 'Down payment' }, { path: 'loan', format: 'money', label: 'Loan amount' },
          { path: 'fees', format: 'money', label: 'Fees (lender, title, inspection and other)' },
          { path: 'prepaids', format: 'money', label: 'Prepaid interest and escrow deposits' },
          { path: 'credit', format: 'money', label: 'Credits applied' },
        ],
        table: { path: 'rows', columns: [{ path: 'item', label: 'Item', format: 'term' }, { path: 'amount', label: 'Amount', format: 'money' }, { path: 'sharePct', label: 'Share of the price', format: 'pct' }] },
      },
      answer: 'Buyer closing costs in the US are commonly quoted at about 2% to 5% of the price, and they vary by state and lender. For a 400,000 home with 20% down and a 320,000 loan at 7%, a 1% origination fee (3,200), 0.5% title insurance (2,000), appraisal, inspection, 1,500 of other fees, 15 days of prepaid interest (920.55) and three months of tax and insurance escrow come to 10,320.55, or 2.58% of the price; cash to close is 90,320.55.',
      method: [
        'Loan = price x (1 - down payment %). Origination fee = loan x origination %. Title insurance = price x title %.',
        'Prepaid interest = loan x rate x days / 365. Escrow deposits, only with a loan = yearly property tax / 12 x months + yearly insurance / 12 x months.',
        'Closing costs = the sum of the lines; share = closing costs / price. Cash to close = down payment + closing costs - credits, with credits counted up to the closing costs.',
      ],
      limits: [
        'An estimate, not a quote or financial advice. The default figures are illustrative US examples, not prices: fees vary by state, county, lender and title company. Ask lenders for a Loan Estimate, which lists the real costs, and compare it with the Closing Disclosure before you sign.',
        'No state or local tax tables are applied: transfer or stamp taxes, HOA charges and points are not listed, so add them under other fees. Some lenders count interest on a 360 day year, and some ask for the first year of home insurance at closing. Earnest money already paid is credited against the cash to close.',
      ],
      examples: [
        { id: 'base', title: '400,000 home with 20% down', input: { price: 400000, downPct: 20, ratePct: 7, originationPct: 1, appraisal: 600, inspection: 450, titlePct: 0.5, otherFees: 1500, prepaidDays: 15, taxYear: 4800, insYear: 1800, taxMonths: 3, insMonths: 3, credits: 0 } },
        { id: 'low-down', title: '300,000 home with 5% down and a seller credit', input: { price: 300000, downPct: 5, ratePct: 6.5, originationPct: 1, appraisal: 550, inspection: 400, titlePct: 0.6, otherFees: 1800, prepaidDays: 20, taxYear: 3600, insYear: 1500, taxMonths: 3, insMonths: 14, credits: 3000 } },
        { id: 'cash', title: 'A cash purchase with no loan', input: { price: 250000, downPct: 100, ratePct: 0, originationPct: 0, appraisal: 0, inspection: 450, titlePct: 0.5, otherFees: 1200, prepaidDays: 0, taxYear: 3000, insYear: 1200, taxMonths: 0, insMonths: 0, credits: 0 } },
      ],
      cta: 'move', cta2: 'areas', related: ['mortgage-calculator', 'home-affordability-calculator', 'rent-vs-buy-calculator', 'move-in-cost-calculator'],
    },
    {
      ...COMMON, id: 'MM003', category: 'finance', family: 'money', slug: 'annuity-calculator', fn: 'mmAnnuityPayout',
      name: 'Annuity Calculator', line: 'The payout a lump sum gives each month, quarter or year',
      title: 'Annuity Calculator: Payout per Month From a Lump Sum | LIVDAR',
      description: 'Work out the payout a lump sum gives each month, quarter or year over the years you choose at a steady return, with yearly raises and a balance table.',
      h1: 'Annuity payout calculator',
      intro: 'Enter the starting balance, an annual return and the number of years to pay it out. This models paying out a sum you hold, not an insurance contract. The present value calculator works the other way round, from payments to a value today, and the retirement runway calculator starts from monthly spending and income.',
      inputs: [
        f('balance', 'number', { label: 'Starting balance', default: 500000, exclusiveMin: 0, max: 1e9 }),
        f('ratePct', 'number', { label: 'Annual return', suffix: '% a year', default: 5, min: 0, max: 20, step: 0.1 }),
        f('years', 'integer', { label: 'Payout years', suffix: 'years', default: 25, min: 1, max: 60 }),
        f('frequency', 'select', { label: 'Payouts', default: 'monthly', options: opts([['monthly', 'monthly'], ['quarterly', 'quarterly'], ['yearly', 'yearly']]) }),
        f('timing', 'select', { label: 'Paid', default: 'end', options: opts([['end', 'at the end of each period'], ['begin', 'at the start of each period']]) }),
        f('increasePct', 'number', { label: 'Yearly payout increase', suffix: '% a year', default: 0, min: 0, max: 10, step: 0.1, advanced: true, hint: 'For example to keep up with inflation' }),
        currency(),
      ],
      output: {
        headline: { path: 'payment', format: 'money', label: 'Payout per period (first year)' },
        stats: [
          { path: 'payments', format: 'int', label: 'Number of payouts' },
          { path: 'lastYearPayment', format: 'money', label: 'Payout per period in the last year' },
          { path: 'totalPaid', format: 'money', label: 'Total paid out' }, { path: 'interest', format: 'money', label: 'Return earned during the payout' },
          { path: 'periodRatePct', format: 'pct', label: 'Return per period' },
        ],
        table: { path: 'rows', columns: [{ path: 'year', label: 'Year', format: 'int' }, { path: 'paid', label: 'Paid out', format: 'money' }, { path: 'interest', label: 'Return earned', format: 'money' }, { path: 'balance', label: 'Balance at the end of the year', format: 'money' }] },
      },
      answer: 'A balance of 500,000 earning 5% a year pays 2,890.69 a month for 25 years when each payout comes at the end of the month: 867,207.28 in all, of which 367,207.28 is the return earned while the money is paid out. Raising the payout 2% a year, 300,000 at 4% paid at the start of each month over 20 years starts at 1,520.85 and reaches 2,215.59 in the last year.',
      method: [
        'Return per period i = (1 + annual return)^(1 / m) - 1, with m payouts a year, so a balance with no payouts grows by exactly the annual return in a year.',
        'Payout: P = balance / (a x the sum over years y = 0 to Y - 1 of ((1 + increase) x (1 + i)^-m)^y), with a = the sum of (1 + i)^-k for k = 1 to m (paid at the end) or k = 0 to m - 1 (paid at the start). With no increase this is the usual annuity payment, balance x i / (1 - (1 + i)^-n), divided by (1 + i) when paid at the start.',
        'Total paid out = the sum of every payout; return earned = total paid out - starting balance. The table follows the balance year by year: each period it earns i and the payout is taken (paid at the start: taken first, then the balance earns), reaching 0 with the last payout.',
      ],
      limits: [
        'An estimate, not financial advice: real returns change from year to year, and a run of bad years early in the payout can leave too little for the later payouts.',
        'No tax, fees or insurance product rules are applied. An annuity bought from an insurer pays what its contract says, which can depend on your age and life expectancy and include guarantees and charges this calculator does not model: compare its quote with this result.',
      ],
      examples: [
        { id: 'payout', title: '500,000 paid out monthly over 25 years at 5%', input: { balance: 500000, ratePct: 5, years: 25, frequency: 'monthly', timing: 'end', increasePct: 0 } },
        { id: 'quarterly', title: '100,000 paid quarterly over 10 years at 6%', input: { balance: 100000, ratePct: 6, years: 10, frequency: 'quarterly', timing: 'begin', increasePct: 0 } },
        { id: 'raise', title: '300,000 over 20 years, raised 2% a year', input: { balance: 300000, ratePct: 4, years: 20, frequency: 'monthly', timing: 'begin', increasePct: 2 } },
      ],
      cta: 'work', cta2: 'areas', related: ['present-value-calculator', 'retirement-runway-calculator', 'retirement-savings-calculator', 'rmd-calculator'],
    },
    {
      ...COMMON, id: 'MM004', category: 'finance', family: 'money', slug: 'budget-calculator', fn: 'mmBudget',
      name: 'Budget Calculator', line: 'Your take-home pay split by the 50/30/20 rule, and your spending against it',
      title: 'Budget Calculator: 50/30/20 Rule Monthly Budget | LIVDAR',
      description: 'Split your monthly take-home pay with the 50/30/20 rule, or 60/20/20 and 70/20/10, and compare your own spending on needs, wants and savings with each target.',
      h1: 'Budget calculator with the 50/30/20 rule',
      intro: 'Enter your monthly take-home pay and pick a rule. Add what you spend in each category to compare it with the targets: the figures shown are an example to replace with yours, and 0 leaves a line out.',
      terms: { needs: 'Needs', wants: 'Wants', savings: 'Savings', living: 'Living costs (needs and wants)', debt: 'Extra debt payments' },
      inputs: [
        f('income', 'number', { label: 'Take-home pay per month', default: 4000, exclusiveMin: 0, max: 1e8, hint: 'After tax and payroll deductions' }),
        f('rule', 'select', { label: 'Rule', default: 'r503020', options: opts([['r503020', '50/30/20: needs, wants, savings'], ['r602020', '60/20/20: needs, wants, savings'], ['r702010', '70/20/10: living costs, savings, extra debt payments']]) }),
        money('housing', 'Needs: rent or mortgage', BUDGET_EXAMPLE.housing),
        money('utilities', 'Needs: utilities and phone', BUDGET_EXAMPLE.utilities),
        money('groceries', 'Needs: groceries', BUDGET_EXAMPLE.groceries),
        money('transport', 'Needs: transport', BUDGET_EXAMPLE.transport, { hint: 'Fuel, transit pass, car payment' }),
        money('insurance', 'Needs: insurance', BUDGET_EXAMPLE.insurance),
        money('debtMin', 'Needs: minimum debt payments', BUDGET_EXAMPLE.debtMin, { hint: 'Minimums on cards and other loans (not the car payment above)' }),
        money('dining', 'Wants: dining out', BUDGET_EXAMPLE.dining),
        money('entertainment', 'Wants: entertainment and subscriptions', BUDGET_EXAMPLE.entertainment),
        money('shopping', 'Wants: shopping', BUDGET_EXAMPLE.shopping),
        money('travel', 'Wants: travel', BUDGET_EXAMPLE.travel),
        money('savings', 'Savings and investing', BUDGET_EXAMPLE.savings),
        money('extraDebt', 'Extra debt payments', BUDGET_EXAMPLE.extraDebt, { hint: 'Above the minimums' }),
        currency(),
      ],
      output: {
        headline: { path: 'savingsTarget', format: 'money', label: 'Savings target a month' },
        stats: [
          { path: 'needsTarget', format: 'money', label: 'Needs target' }, { path: 'wantsTarget', format: 'money', label: 'Wants target' },
          { path: 'livingTarget', format: 'money', label: 'Living costs target (needs and wants)' }, { path: 'debtTarget', format: 'money', label: 'Extra debt payments target' },
          { path: 'spent', format: 'money', label: 'Spending and saving entered' }, { path: 'spentPct', format: 'pct', label: 'Share of take-home pay' },
          { path: 'unallocated', format: 'moneySigned', label: 'Left unallocated' },
          { path: 'savingsRatePct', format: 'pct', label: 'Your savings rate (savings and extra debt payments)' },
        ],
        table: { path: 'rows', columns: [{ path: 'bucket', label: 'Bucket', format: 'term' }, { path: 'targetPct', label: 'Target share', format: 'pctInt' }, { path: 'target', label: 'Target', format: 'money' }, { path: 'actual', label: 'Yours', format: 'money' }, { path: 'actualPct', label: 'Your share', format: 'pct' }, { path: 'difference', label: 'Difference', format: 'moneySigned' }] },
      },
      answer: 'The 50/30/20 rule splits take-home pay into 50% for needs, 30% for wants and 20% for savings and extra debt payments. On 4,000 a month that is 2,000 for needs, 1,200 for wants and 800 for savings. With 2,550 spent on needs, 720 on wants and 500 saved or paid off debt early, needs run 550 over target, savings 300 under, and 230 is left unallocated.',
      method: [
        '50/30/20 and 60/20/20: targets = take-home pay x 50%, 30% and 20% (or 60%, 20% and 20%) for needs, wants and savings; extra debt payments count with savings.',
        '70/20/10: 70% for living costs (needs and wants together), 20% for savings and 10% for extra debt payments; some versions use the 10% for giving instead.',
        'Needs: housing, utilities, groceries, transport, insurance and minimum debt payments. Wants: dining out, entertainment, shopping and travel.',
        'Your share = what you entered in a bucket / take-home pay. Difference = yours - target. Left unallocated = take-home pay - everything entered.',
      ],
      limits: [
        'A rule of thumb, not financial advice: in a high cost city housing alone can take more than half of take-home pay, and paying off high interest debt or building an emergency fund can matter more than the split.',
        'Which costs count as needs or wants is your call: a phone plan or a car can be either. No tax is worked out: enter your pay after tax.',
      ],
      examples: [
        { id: 'base', title: '50/30/20 on 4,000 a month', input: { income: 4000, rule: 'r503020', ...BUDGET_EXAMPLE } },
        { id: 'seventy', title: 'The same spending under 70/20/10', input: { income: 4000, rule: 'r702010', ...BUDGET_EXAMPLE } },
        { id: 'targets', title: 'Targets only: 60/20/20 on 5,000', input: { income: 5000, rule: 'r602020', ...BUDGET_ZERO } },
      ],
      cta: 'work', cta2: 'areas', related: ['emergency-fund-calculator', 'rent-affordability-calculator', 'savings-goal-calculator', 'debt-payoff-calculator'],
    },
    {
      ...COMMON, batch: 18, researchDecision: 'DISCOVERY_2026_12_18_E_COMPETITOR_PAGES',
      id: 'MM005', category: 'finance', family: 'money', slug: 'pension-calculator', fn: 'mmPension',
      name: 'Pension Calculator', line: 'Lump sum or monthly pension: which is worth more at your return',
      title: 'Pension Calculator: Lump Sum or Monthly Pension? | LIVDAR',
      description: 'Compare a pension lump sum offer with the monthly pension: the value today of the payments at your return, the break-even rate and when the payments pass the lump sum.',
      h1: 'Pension calculator: lump sum or monthly pension',
      intro: 'Enter the lump sum and the monthly pension your plan offers, how many years you expect the pension to be paid and the return you could earn on the lump sum. Add a yearly increase if the pension has one, and the years until it starts if it is deferred. The figures shown are an example to replace with your offer.',
      terms: {
        pension: 'The monthly pension is worth more',
        lump: 'The lump sum is worth more',
        equal: 'About equal (within 2% of the lump sum)',
        lumpAlways: 'None: the payments add up to less than the lump sum, so the lump sum is worth more at any return',
        pensionAlways: 'None up to 30%: the pension is worth more even at a 30% return',
        never: 'Never within the period: the payments add up to less than the lump sum',
      },
      inputs: [
        f('lumpSum', 'number', { label: 'Lump sum offered', default: 300000, exclusiveMin: 0, max: 1e8 }),
        f('monthlyPension', 'number', { label: 'Monthly pension offered', default: 1500, exclusiveMin: 0, max: 1e6 }),
        f('years', 'integer', { label: 'Years the pension is paid', suffix: 'years', default: 25, min: 1, max: 50, hint: 'From the age you would start drawing it to the age you plan for' }),
        f('ratePct', 'number', { label: 'Return you could earn on the lump sum', suffix: '% a year', default: 5, min: 0, max: 20, step: 0.1, hint: 'Used to value the pension payments today: a steady, realistic figure after fees' }),
        f('colaPct', 'number', { label: 'Yearly pension increase (COLA)', suffix: '% a year', default: 0, min: 0, max: 10, step: 0.1, hint: '0 if the pension stays fixed' }),
        f('deferYears', 'integer', { label: 'Years until the pension starts', suffix: 'years', default: 0, min: 0, max: 40, hint: '0 if it starts now; the lump sum is taken today' }),
        currency(),
      ],
      output: {
        headline: { path: 'difference', format: 'moneySigned', label: 'Value today of the pension minus the lump sum' },
        stats: [
          { path: 'verdict', format: 'term', label: 'Which is worth more at your return' },
          { path: 'pensionValue', format: 'money', label: 'Value today of the pension payments' },
          { path: 'lumpSum', format: 'money', label: 'Lump sum' },
          { path: 'breakEvenRatePct', format: 'pct', label: 'Break-even return: above it the lump sum is worth more' },
          { path: 'breakEvenNote', format: 'term', label: 'Break-even return: above it the lump sum is worth more' },
          { path: 'matchTime', format: 'ymd', label: 'Time from today until the pension paid adds up to the lump sum' },
          { path: 'matchNote', format: 'term', label: 'Time from today until the pension paid adds up to the lump sum' },
          { path: 'totalPaid', format: 'money', label: 'Pension paid over the whole period, at face value' },
          { path: 'equivalentPension', format: 'money', label: 'First-year monthly pension, raised the same way each year, that the lump sum is worth' },
        ],
        table: { path: 'rows', columns: [{ path: 'year', label: 'Year from today', format: 'int' }, { path: 'monthly', label: 'Monthly pension', format: 'money' }, { path: 'paid', label: 'Paid in the year', format: 'money' }, { path: 'cumulative', label: 'Paid so far', format: 'money' }, { path: 'cumulativeValue', label: 'Value today of the payments so far', format: 'money' }] },
      },
      answer: 'Compare the lump sum with the value today of the pension payments, discounted at the return you could earn on the lump sum. A pension of 1,500 a month for 25 years, paid at the end of each month, is worth 259,453.54 today at 5% a year: 40,546.46 less than a lump sum of 300,000, so the lump sum is worth more. The break-even return is 3.54%: below it the pension is worth more. At face value the payments add up to 300,000 after 16 years and 8 months.',
      method: [
        'Monthly discount: i = (1 + yearly return)^(1 / 12) - 1. Each payment is made at the end of its month, and the pension is raised by the yearly increase once a year, from its second year of payments.',
        'A deferred pension starts after d years: the first payment falls in month 12 x d + 1 from today, so the whole stream is worth (1 + yearly return)^-d of the same pension starting now. The monthly pension entered is the first payment.',
        'Value today of the pension = the sum over every month k from today of the payment in that month / (1 + i)^k. Difference = value today of the pension - lump sum; within 2% of the lump sum either way counts as about equal.',
        'Break-even return = the yearly return at which the value today of the pension equals the lump sum, found by bisection between 0% and 30%, with the same start date. There is none when the payments add up to less than the lump sum even at 0%, or are worth more than it even at 30%, and the result says which.',
        'Time from today until the pension paid adds up to the lump sum = the first month in which the payments, counted at face value with the yearly increase, reach the lump sum, waiting years included; never when they do not within the period. First-year monthly pension the lump sum is worth = the lump sum divided by the value today of a pension of 1 a month, raised and started the same way.',
      ],
      limits: [
        'An estimate, not financial advice. Tax is ignored, and a lump sum and a pension are often taxed very differently. Survivor or spouse options, the solvency of the employer or insurer that pays the pension and your own health are not counted: a pension paid for life is worth more the longer you live, and it stops at death unless a survivor option applies.',
        'The return is assumed steady every year; invested, a lump sum can earn more or less, and it can run out if spent faster. Inflation counts only through the yearly increase you enter: a fixed pension buys less every year.',
        'No country or plan rules are applied: check with your plan how the lump sum is worked out, whether a partial lump sum is possible and by when you must choose.',
      ],
      examples: [
        { id: 'base', title: '300,000 or 1,500 a month for 25 years at 5%', input: { lumpSum: 300000, monthlyPension: 1500, years: 25, ratePct: 5, colaPct: 0, deferYears: 0 } },
        { id: 'short', title: '500,000 or 2,000 a month for only 20 years', input: { lumpSum: 500000, monthlyPension: 2000, years: 20, ratePct: 3, colaPct: 0, deferYears: 0 } },
        { id: 'deferred', title: '250,000 today or 1,400 a month from year 6, raised 2% a year', input: { lumpSum: 250000, monthlyPension: 1400, years: 25, ratePct: 4, colaPct: 2, deferYears: 5 } },
      ],
      cta: 'work', cta2: 'areas', related: ['annuity-calculator', 'present-value-calculator', 'retirement-savings-calculator', 'retirement-runway-calculator'],
    },
    {
      ...COMMON, batch: 19, researchDecision: 'DISCOVERY_2026_12_18_G_GLOBAL_SUGGESTIONS', simulation: false,
      id: 'MM006', category: 'work', family: 'pay', slug: 'prorated-salary-calculator', fn: 'mmProratedSalary',
      name: 'Prorated Salary Calculator', line: 'Gross pay for part of a month when you start or leave a job',
      title: 'Prorated Salary Calculator: Pay for a Partial Month | LIVDAR',
      description: 'Work out the gross pay for part of a month when you start or leave a job mid month: by calendar days, a 30 day month or working days, side by side.',
      h1: 'Prorated salary calculator',
      intro: 'Enter the gross monthly salary and the first and last day paid in that month, then pick the method your employer uses. The table compares all three methods for the same days.',
      terms: {
        calendar: 'Calendar days', commercial30: '30 day month', workdays: 'Working days (Monday to Friday)',
      },
      inputs: [
        f('salary', 'number', { label: 'Monthly salary (gross)', default: 3000, exclusiveMin: 0, max: 1e8, hint: 'Before tax and social contributions' }),
        f('start', 'date', { label: 'First day paid', default: '2027-01-18', hint: 'Your first day in the job that month, or the 1st if you leave this month' }),
        f('end', 'date', { label: 'Last day paid', default: '2027-01-31', hint: 'In the same month as the first day: your last day, or the end of the month if you start this month' }),
        f('basis', 'select', {
          label: 'Method', default: 'calendar',
          options: opts([['calendar', 'Calendar days in that month'], ['commercial30', '30 day month (commercial month)'], ['workdays', 'Working days (Monday to Friday)']]),
        }),
        currency(),
      ],
      output: {
        headline: { path: 'pay', format: 'money', label: 'Gross pay for those days' },
        stats: [
          { path: 'daysCounted', format: 'days', label: 'Days counted' },
          { path: 'daysInBasis', format: 'days', label: 'Days in the month for this method' },
          { path: 'dailyRate', format: 'money', label: 'Daily rate' },
          { path: 'sharePct', format: 'pct', label: 'Share of the monthly salary' },
          { path: 'calendarDays', format: 'days', label: 'Calendar days in the period' },
        ],
        table: {
          path: 'rows',
          columns: [
            { path: 'basis', label: 'Method', format: 'term' },
            { path: 'counted', label: 'Days counted', format: 'int' },
            { path: 'inBasis', label: 'Days in the month', format: 'int' },
            { path: 'daily', label: 'Daily rate', format: 'money' },
            { path: 'pay', label: 'Gross pay', format: 'money' },
          ],
        },
      },
      answer: 'A prorated salary is the monthly salary times the share of the month you are paid for. Starting a job on 18 January 2027 at 3,000 a month gross means 14 of 31 calendar days: 3,000 x 14 / 31 = 1,354.84. On a 30 day month it is 3,000 x 14 / 30 = 1,400, and by working days, 10 of the 21 weekdays in January, 1,428.57. These are gross figures before tax and social contributions; your contract decides the method.',
      method: [
        'Days in the period: from the first day paid to the last day paid, both included, inside one calendar month.',
        'Calendar days: pay = salary x days in the period / days in that month (28 to 31).',
        '30 day month: pay = salary x days counted / 30. A whole month counts as 30 days, February included, and the days counted are capped at 30, so 31 days never pay more than one salary. This is a common convention, not a universal rule.',
        'Working days: pay = salary x weekdays (Monday to Friday) in the period / weekdays in that month.',
        'Daily rate = salary / days in the month for the method; share of the salary = days counted / days in the month for the method.',
      ],
      limits: [
        'Gross pay only: income tax, social contributions and other deductions are not taken out, and no country rule is applied.',
        'Employers, contracts and collective agreements may use another rule: a fixed number of days, a different treatment of the 31st or of February, shifts instead of weekdays, or a full or empty first month. Check your contract or payslip.',
        'Public holidays on weekdays count as working days here. Overtime, bonuses, allowances, unpaid leave and holiday pay owed when you leave are not included.',
      ],
      examples: [
        { id: 'start', title: 'Starting on 18 January 2027, 3,000 a month', input: { salary: 3000, start: '2027-01-18', end: '2027-01-31', basis: 'calendar' } },
        { id: 'leap', title: 'Starting on 10 February 2028, a leap year', input: { salary: 2900, start: '2028-02-10', end: '2028-02-29', basis: 'calendar' } },
        { id: 'leave', title: 'Leaving on 12 June 2026, by working days', input: { salary: 4200, start: '2026-06-01', end: '2026-06-12', basis: 'workdays' } },
      ],
      cta: 'work', cta2: 'areas', related: ['salary-converter', 'prorated-rent-calculator', 'business-days-calculator', 'bonus-proration-calculator'],
    },
  ];
}

export const ART = {
  'cd-calculator': ['a fixed term deposit growing until maturity', 'a small bank vault door, a stack of coins rising step by step, a calendar page and a padlock'],
  'closing-cost-calculator': ['the costs of closing on a home', 'a small house with a key, a pen resting on a folded document, a stack of coins and a pocket calculator'],
  'annuity-calculator': ['a lump sum paid out in regular amounts', 'a large jar of coins pouring into a row of small envelopes, a calendar and an hourglass'],
  'budget-calculator': ['a monthly budget split into three parts', 'a wallet, three jars of coins of different heights, a shopping bag and a small house'],
  'pension-calculator': ['choosing between a lump sum and a monthly pension', 'a balance scale with one large bag of coins on one side and a row of small envelopes on the other, a rocking chair and a calendar'],
  'prorated-salary-calculator': ['pay for part of a month when starting or leaving a job', 'a clay wall calendar with part of the days shaded, a pay envelope with a few coins, a small briefcase and an office lanyard'],
};
