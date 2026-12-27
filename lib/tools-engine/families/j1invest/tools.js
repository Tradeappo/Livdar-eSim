// Family j1invest: tool definitions (owned by its builder).
//
// Investing, valuation and company accounts: market ratios (P/E, P/B, P/CF,
// EPS, enterprise value), leverage and returns (net debt, debt to capital,
// ROIC, dividend payout), accounting (retained earnings, goodwill), valuation
// (discounted cash flow, perpetuity), option and risk models (Black Scholes,
// value at risk, CAPM, Sharpe ratio), stock splits, fund expense ratios and the
// taxable equivalent yield. Money simulations on the reader's own figures, in
// any currency. Ids use the QA prefix. Every formula is a standard definition,
// cited in each tool's sources (read on 19 December 2026); every price, rate
// and figure is the reader's input. HOLD until the owner approves them. No
// research figures here (this repository is public).

import { schemaField as f } from '../../core.js';
import { QA_MONEY_MAX, QA_SHARES_MAX, QA_LEVELS } from './engines.js';

// ---- Sources (read on 19 December 2026) -----------------------------------------------------
const OS_MARKET = { name: 'OpenStax, Principles of Finance, 6.5 Market Value Ratios (EPS, P/E, P/B, dividend payout; read on 19 December 2026)', url: 'https://openstax.org/books/principles-finance/pages/6-5-market-value-ratios' };
const OS_SOLV = { name: 'OpenStax, Principles of Finance, 6.4 Solvency Ratios (debt ratios; read on 19 December 2026)', url: 'https://openstax.org/books/principles-finance/pages/6-4-solvency-ratios' };
const OS_PROF = { name: 'OpenStax, Principles of Finance, 6.6 Profitability Ratios and the DuPont Method (read on 19 December 2026)', url: 'https://openstax.org/books/principles-finance/pages/6-6-profitability-ratios-and-the-dupont-method' };
const OS_VAL = { name: 'OpenStax, Principles of Finance, 11.1 Multiple Approaches to Stock Valuation (read on 19 December 2026)', url: 'https://openstax.org/books/principles-finance/pages/11-1-multiple-approaches-to-stock-valuation' };
const OS_DCF = { name: 'OpenStax, Principles of Finance, 11.3 Discounted Cash Flow (DCF) Model (read on 19 December 2026)', url: 'https://openstax.org/books/principles-finance/pages/11-3-discounted-cash-flow-dcf-model' };
const OS_PERP = { name: 'OpenStax, Principles of Finance, 8.1 Perpetuities (level and growing perpetuities; read on 19 December 2026)', url: 'https://openstax.org/books/principles-finance/pages/8-1-perpetuities' };
const OS_ACCT = { name: 'OpenStax, Principles of Accounting, Volume 1: Financial Accounting (statement of retained earnings, chapters 2 and 14; read on 19 December 2026)', url: 'https://openstax.org/details/books/principles-financial-accounting' };
const IAS33 = { name: 'IFRS Foundation, IAS 33 Earnings per Share (basic and diluted EPS, antidilution; read on 19 December 2026)', url: 'https://www.ifrs.org/issued-standards/list-of-standards/ias-33-earnings-per-share/' };
const IFRS3 = { name: 'IFRS Foundation, IFRS 3 Business Combinations (goodwill and bargain purchase; read on 19 December 2026)', url: 'https://www.ifrs.org/issued-standards/list-of-standards/ifrs-3-business-combinations/' };
const DAMODARAN = { name: 'Aswath Damodaran, NYU Stern: Damodaran Online, valuation notes (enterprise value, net debt and return on invested capital; read on 19 December 2026)', url: 'https://pages.stern.nyu.edu/~adamodar/' };
const INV_PE = { name: 'Investor.gov (US SEC): Price earnings (P/E) ratio (read on 19 December 2026)', url: 'https://www.investor.gov/introduction-investing/investing-basics/glossary/price-earnings-pe-ratio' };
const INV_PB = { name: 'Investor.gov (US SEC): Price to book ratio (read on 19 December 2026)', url: 'https://www.investor.gov/introduction-investing/investing-basics/glossary/price-to-book-ratio' };
const INV_EPS = { name: 'Investor.gov (US SEC): Earnings per share (EPS) (read on 19 December 2026)', url: 'https://www.investor.gov/introduction-investing/investing-basics/glossary/earnings-share-eps' };
const INV_PAYOUT = { name: 'Investor.gov (US SEC): Dividend payout ratio (read on 19 December 2026)', url: 'https://www.investor.gov/introduction-investing/investing-basics/glossary/dividend-payout-ratio' };
const INV_SPLIT = { name: 'Investor.gov (US SEC): Stock split (read on 19 December 2026)', url: 'https://www.investor.gov/introduction-investing/investing-basics/glossary/stock-split' };
const INV_ER = { name: 'Investor.gov (US SEC): Expense ratio (read on 19 December 2026)', url: 'https://www.investor.gov/introduction-investing/investing-basics/glossary/expense-ratio' };
const INV_FEES = { name: 'Investor.gov (US SEC): Mutual fund fees and expenses (read on 19 December 2026)', url: 'https://www.investor.gov/introduction-investing/investing-basics/glossary/mutual-fund-fees-and-expenses' };
const INV_TEY = { name: 'Investor.gov (US SEC): Taxable equivalent yield (read on 19 December 2026)', url: 'https://www.investor.gov/introduction-investing/investing-basics/glossary/taxable-equivalent-yield' };
const INV_VAR = { name: 'Investor.gov (US SEC): Value at risk (read on 19 December 2026)', url: 'https://www.investor.gov/introduction-investing/investing-basics/glossary/value-risk' };
const INV_BETA = { name: 'Investor.gov (US SEC): Beta (read on 19 December 2026)', url: 'https://www.investor.gov/introduction-investing/investing-basics/glossary/beta' };
const BIS_VAR = { name: 'Basel Committee on Banking Supervision, Minimum capital requirements for market risk (January 2019): value at risk and expected shortfall (read on 19 December 2026)', url: 'https://www.bis.org/bcbs/publ/d457.htm' };
const NIST_NORMAL = { name: 'NIST/SEMATECH e-Handbook of Statistical Methods, 1.3.6.7.1 Cumulative distribution function of the standard normal distribution (read on 19 December 2026)', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda3671.htm' };
const BS_1973 = { name: 'Black and Scholes (1973), The Pricing of Options and Corporate Liabilities, Journal of Political Economy 81(3): 637 to 654', url: 'https://doi.org/10.1086/260062' };
const SHARPE_1964 = { name: 'Sharpe (1964), Capital Asset Prices: A Theory of Market Equilibrium under Conditions of Risk, Journal of Finance 19(3): 425 to 442', url: 'https://doi.org/10.1111/j.1540-6261.1964.tb02865.x' };
const SHARPE_1994 = { name: 'Sharpe (1994), The Sharpe Ratio, Journal of Portfolio Management 21(1): 49 to 58', url: 'https://doi.org/10.3905/jpm.1994.409501' };

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const when = (field, ...values) => ({ showWhen: { field, in: values } });
const BASE = { status: 'HOLD', researchDecision: 'DISCOVERY_2026_12_19_J_MEASURED', riskClass: 'low', batch: 31, engineId: 'EVERYDAY', sourceIds: [], category: 'finance', family: 'money', simulation: true, cta: 'work', cta2: 'areas' };
const money = (path, label) => ({ path, format: 'money', label });
const money4 = (path, label) => ({ path, format: 'money4', label });
const pct = (path, label) => ({ path, format: 'pct', label });
const n2 = (path, label) => ({ path, format: 'num2', label });
const n3 = (path, label) => ({ path, format: 'num3', label });
const int = (path, label) => ({ path, format: 'int', label });
const txt = (path, label) => ({ path, format: 'text', label });
const amount = (name, label, def, o = {}) => f(name, 'number', { label, default: def, min: 0, max: QA_MONEY_MAX, ...o });
const signed = (name, label, def, o = {}) => f(name, 'number', { label, default: def, min: -QA_MONEY_MAX, max: QA_MONEY_MAX, ...o });
const sharesField = (def, o = {}) => f('shares', 'number', { label: 'Shares outstanding', default: def, exclusiveMin: 0, max: QA_SHARES_MAX, step: 1, ...o });
const rate = (name, label, def, min, max, o = {}) => f(name, 'number', { label, suffix: '%', default: def, min, max, step: 0.01, ...o });

export function TOOLS(currency) {
  return [
    // ---- 1. Price to earnings --------------------------------------------------------------
    {
      ...BASE, id: 'QA001', slug: 'price-to-earnings-ratio-calculator', fn: 'qaPriceEarnings', sources: [OS_MARKET, INV_PE],
      name: 'Price to Earnings Ratio Calculator', line: 'P/E, earnings yield, PEG and the price at a target P/E',
      title: 'P/E Ratio Calculator: Price to Earnings and PEG | LIVDAR',
      description: 'Work out the price to earnings ratio of a share from its price and earnings per share, with the earnings yield, the PEG ratio and the price at a target P/E.',
      h1: 'Price to earnings (P/E) ratio calculator',
      intro: 'Enter the share price and the earnings per share for the same 12 months. Add the expected yearly earnings growth for the PEG ratio and a P/E you consider fair for the matching price.',
      inputs: [
        amount('price', 'Share price', 150, { exclusiveMin: 0, min: undefined }),
        f('eps', 'number', { label: 'Earnings per share (EPS)', default: 6, min: -1e6, max: 1e6, step: 0.01, hint: 'Trailing (last 12 months) or forward (next 12 months)' }),
        rate('growthPct', 'Expected earnings growth a year', 12, 0, 100, { hint: 'For the PEG ratio; 0 leaves it out' }),
        f('targetPe', 'number', { label: 'Target P/E', default: 20, min: 0, max: 1000, step: 0.1 }),
        currency(),
      ],
      output: {
        headline: n2('pe', 'P/E ratio'),
        stats: [pct('earningsYieldPct', 'Earnings yield (EPS / price)'), n2('peg', 'PEG ratio (P/E / growth)'), money('priceAtTarget', 'Price at the target P/E'), txt('verdict', 'Reading')],
      },
      answer: 'The P/E ratio is the share price divided by the earnings per share. A share at 150 that earned 6 per share has a P/E of 150 / 6 = 25: investors pay 25 for each unit of yearly earnings, an earnings yield of 4%. With 12% expected growth the PEG ratio is 25 / 12 = 2.08, and at a P/E of 20 the same earnings would justify a price of 120.',
      method: [
        'P/E = price per share / earnings per share; earnings yield = EPS / price x 100, the P/E turned upside down.',
        'PEG = P/E / expected yearly earnings growth in percent; price at a target P/E = target P/E x EPS.',
      ],
      limits: [
        'A P/E means nothing when earnings are zero or negative; compare P/E ratios only between similar companies and the same earnings basis.',
        'Growth forecasts are opinions: the PEG ratio is only as good as the growth figure you enter.',
      ],
      examples: [
        { id: 'basic', title: 'Price 150, EPS 6, growth 12%', input: { price: 150, eps: 6, growthPct: 12, targetPe: 20 } },
        { id: 'value', title: 'Price 42, EPS 3.5, growth 4%', input: { price: 42, eps: 3.5, growthPct: 4, targetPe: 15 } },
        { id: 'loss', title: 'A loss making company: EPS -1.20', input: { price: 18, eps: -1.2, growthPct: 0, targetPe: 20 } },
      ],
      related: ['eps-calculator', 'price-to-book-ratio-calculator', 'dividend-yield-calculator', 'price-to-cash-flow-calculator'],
    },
    // ---- 2. Price to book --------------------------------------------------------------------
    {
      ...BASE, id: 'QA002', slug: 'price-to-book-ratio-calculator', fn: 'qaPriceToBook', sources: [OS_MARKET, INV_PB],
      name: 'Price to Book Ratio Calculator', line: 'P/B and tangible P/B from the price and the balance sheet',
      title: 'Price to Book Ratio Calculator (P/B) | LIVDAR',
      description: 'Find the price to book ratio of a share from its price, shares outstanding and shareholders’ equity, with book value per share and the tangible P/B.',
      h1: 'Price to book (P/B) ratio calculator',
      intro: 'Enter the share price, the number of shares outstanding and the total shareholders’ equity from the latest balance sheet. Add goodwill and other intangible assets for the tangible book value.',
      inputs: [
        amount('price', 'Share price', 40, { exclusiveMin: 0, min: undefined }),
        sharesField(10000000),
        signed('equity', 'Total shareholders’ equity (book value)', 250000000),
        amount('intangibles', 'Goodwill and other intangible assets', 50000000, { hint: '0 if you do not want the tangible figures' }),
        currency(),
      ],
      output: {
        headline: n2('pb', 'Price to book ratio'),
        stats: [money('bvps', 'Book value per share'), n2('ptb', 'Price to tangible book'), money('tbvps', 'Tangible book value per share'), money('marketCap', 'Market capitalization'), pct('discountPct', 'Price above (+) or below (-) book value')],
      },
      answer: 'Book value per share is the shareholders’ equity divided by the shares outstanding, and the P/B ratio is the price divided by it. A company with 250,000,000 of equity and 10,000,000 shares has a book value of 25 per share; at a price of 40 the P/B is 1.60. Without 50,000,000 of goodwill and intangibles the tangible book value is 20 per share, a P/B of 2.00.',
      method: [
        'Book value per share = total shareholders’ equity / shares outstanding; P/B = share price / book value per share.',
        'Tangible book value per share = (equity - goodwill - other intangible assets) / shares; P/B can also be read as market capitalization / equity.',
      ],
      limits: [
        'Book value follows accounting rules, not market prices: for companies whose value is in brands, software or people, a high P/B says little.',
        'A negative equity gives no meaningful P/B; use the figures of one balance sheet date and preferred equity left out.',
      ],
      examples: [
        { id: 'basic', title: 'Price 40, 10,000,000 shares, equity 250,000,000', input: { price: 40, shares: 10000000, equity: 250000000, intangibles: 50000000 } },
        { id: 'bank', title: 'A bank below book: price 18, book 24 a share', input: { price: 18, shares: 1000000, equity: 24000000, intangibles: 2000000 } },
      ],
      related: ['price-to-earnings-ratio-calculator', 'financial-ratios-calculator', 'enterprise-value-calculator'],
    },
    // ---- 3. Price to cash flow ----------------------------------------------------------------
    {
      ...BASE, id: 'QA003', slug: 'price-to-cash-flow-calculator', fn: 'qaPriceToCashFlow', sources: [OS_VAL, DAMODARAN],
      name: 'Price to Cash Flow Calculator', line: 'P/CF and price to free cash flow per share',
      title: 'Price to Cash Flow Ratio Calculator (P/CF, P/FCF) | LIVDAR',
      description: 'Work out the price to cash flow ratio from the share price, shares outstanding and operating cash flow, with free cash flow per share, P/FCF and the FCF yield.',
      h1: 'Price to cash flow ratio calculator',
      intro: 'Enter the share price, the shares outstanding and the operating cash flow for the last 12 months. Add the capital expenditure to see the free cash flow figures.',
      inputs: [
        amount('price', 'Share price', 50, { exclusiveMin: 0, min: undefined }),
        sharesField(100000000),
        signed('ocf', 'Operating cash flow for 12 months', 500000000),
        amount('capex', 'Capital expenditure for 12 months', 200000000),
        currency(),
      ],
      output: {
        headline: n2('pcf', 'Price to cash flow (P/CF)'),
        stats: [money('cfps', 'Operating cash flow per share'), money('fcf', 'Free cash flow'), money('fcfps', 'Free cash flow per share'), n2('pfcf', 'Price to free cash flow (P/FCF)'), money('marketCap', 'Market capitalization'), pct('fcfYieldPct', 'Free cash flow yield')],
      },
      answer: 'Divide the operating cash flow by the shares to get cash flow per share, then divide the price by it. 500,000,000 of operating cash flow over 100,000,000 shares is 5 per share, so a price of 50 is a P/CF of 10. After 200,000,000 of capital spending the free cash flow is 3 per share: a P/FCF of 16.67 and a free cash flow yield of 6%.',
      method: [
        'Cash flow per share = operating cash flow / shares outstanding; P/CF = price / cash flow per share = market capitalization / operating cash flow.',
        'Free cash flow = operating cash flow - capital expenditure; P/FCF = price / FCF per share; FCF yield = FCF / market capitalization x 100.',
      ],
      limits: [
        'Cash flow swings with working capital from year to year: compare several years, and similar companies only.',
        'When the cash flow is zero or negative the ratio has no meaning and is left empty.',
      ],
      examples: [
        { id: 'basic', title: 'Price 50, cash flow 5 a share, capex 2', input: { price: 50, shares: 100000000, ocf: 500000000, capex: 200000000 } },
        { id: 'small', title: 'Price 12, 8,000,000 shares, cash flow 9,600,000', input: { price: 12, shares: 8000000, ocf: 9600000, capex: 4000000 } },
      ],
      related: ['price-to-earnings-ratio-calculator', 'discounted-cash-flow-calculator', 'enterprise-value-calculator'],
    },
    // ---- 4. EPS -------------------------------------------------------------------------------
    {
      ...BASE, id: 'QA004', slug: 'eps-calculator', fn: 'qaEps', sources: [IAS33, INV_EPS],
      name: 'EPS Calculator', line: 'Basic and diluted earnings per share',
      title: 'EPS Calculator: Basic and Diluted Earnings per Share | LIVDAR',
      description: 'Calculate basic and diluted earnings per share from net income, preferred dividends and the weighted shares, with the dilution and the P/E at a share price.',
      h1: 'Earnings per share (EPS) calculator',
      intro: 'Enter the net income, any preferred dividends and the weighted average ordinary shares of the period. For diluted EPS add the extra shares from options, warrants and convertibles and any interest saved on converted debt after tax.',
      inputs: [
        signed('netIncome', 'Net income for the period', 10000000),
        amount('prefDividends', 'Preferred dividends', 1000000),
        sharesField(4500000, { label: 'Weighted average ordinary shares' }),
        f('dilutiveShares', 'number', { label: 'Extra shares from options and convertibles', default: 500000, min: 0, max: QA_SHARES_MAX, step: 1 }),
        amount('addBack', 'Earnings added back on conversion (after tax)', 0, { hint: 'Interest saved on convertible debt, after tax' }),
        amount('price', 'Share price (for the P/E)', 36, { hint: '0 to leave out' }),
        currency(),
      ],
      output: {
        headline: money4('basic', 'Basic EPS'),
        stats: [money4('diluted', 'Diluted EPS'), money('common', 'Earnings for ordinary shareholders'), int('dilutedShares', 'Shares for diluted EPS'), pct('dilutionPct', 'Dilution'), n2('pe', 'P/E on basic EPS'), txt('note', 'Note')],
      },
      answer: 'Basic EPS is the earnings left for ordinary shareholders divided by the weighted average shares. A company earning 10,000,000 that pays 1,000,000 of preferred dividends has 9,000,000 for 4,500,000 shares: basic EPS of 2.00. With 500,000 extra shares from options the diluted EPS is 9,000,000 / 5,000,000 = 1.80, 10% lower, and a price of 36 is 18 times basic EPS.',
      method: [
        'Basic EPS = (net income - preferred dividends) / weighted average ordinary shares outstanding (IAS 33).',
        'Diluted EPS = (earnings for ordinary shares + earnings added back on conversion) / (weighted shares + potential ordinary shares). Potential shares that would raise EPS are antidilutive and left out, so diluted EPS is never above basic EPS.',
      ],
      limits: [
        'The treasury stock method and the order of dilution of several kinds of securities are not modelled: enter the net extra shares you have worked out.',
        'EPS depends on accounting choices and buybacks; compare it over time with the net income itself.',
      ],
      examples: [
        { id: 'basic', title: 'Net income 10,000,000, 4,500,000 shares', input: { netIncome: 10000000, prefDividends: 1000000, shares: 4500000, dilutiveShares: 500000, addBack: 0, price: 36 } },
        { id: 'convert', title: 'Convertible bonds: 200,000 added back for 1,000,000 shares', input: { netIncome: 5000000, prefDividends: 0, shares: 10000000, dilutiveShares: 1000000, addBack: 200000, price: 7 } },
        { id: 'loss', title: 'A loss: options are antidilutive', input: { netIncome: -2000000, prefDividends: 0, shares: 8000000, dilutiveShares: 400000, addBack: 0, price: 0 } },
      ],
      related: ['price-to-earnings-ratio-calculator', 'dividend-payout-ratio-calculator', 'ebit-calculator', 'stock-split-calculator'],
    },
    // ---- 5. Enterprise value ---------------------------------------------------------------------
    {
      ...BASE, id: 'QA005', slug: 'enterprise-value-calculator', fn: 'qaEnterpriseValue', sources: [DAMODARAN, OS_VAL],
      name: 'Enterprise Value Calculator', line: 'EV from market cap, debt and cash, with EV/EBITDA',
      title: 'Enterprise Value Calculator: EV, EV/EBITDA, EV/Sales | LIVDAR',
      description: 'Work out a company’s enterprise value from its share price, shares, debt, preferred shares, minority interest and cash, with the EV/EBITDA and EV/revenue multiples.',
      h1: 'Enterprise value (EV) calculator',
      intro: 'Enter the share price and shares outstanding, the debt, preferred shares and minority interest, and the cash and cash equivalents. Add EBITDA and revenue for the multiples.',
      inputs: [
        amount('price', 'Share price', 20),
        f('shares', 'number', { label: 'Shares outstanding', default: 50000000, min: 0, max: QA_SHARES_MAX, step: 1 }),
        amount('debt', 'Total debt (short and long term)', 300000000),
        amount('preferred', 'Preferred shares', 0),
        amount('minority', 'Minority (non-controlling) interest', 0),
        amount('cash', 'Cash and cash equivalents', 100000000),
        signed('ebitda', 'EBITDA for 12 months', 150000000),
        amount('revenue', 'Revenue for 12 months', 800000000),
        currency(),
      ],
      output: {
        headline: money('ev', 'Enterprise value'),
        stats: [money('marketCap', 'Market capitalization'), money('netDebt', 'Net debt (debt - cash)'), n2('evEbitda', 'EV / EBITDA'), n2('evRevenue', 'EV / revenue'), pct('cashShare', 'Cash as a share of EV')],
      },
      answer: 'Enterprise value is what it would cost to buy the whole business: the shares plus the debt, minus the cash you would get with it. 50,000,000 shares at 20 are worth 1,000,000,000; adding 300,000,000 of debt and taking off 100,000,000 of cash gives an EV of 1,200,000,000. On 150,000,000 of EBITDA that is 8.00 times EBITDA, and 1.50 times revenue of 800,000,000.',
      method: [
        'EV = market capitalization (price x shares) + total debt + preferred shares + minority interest - cash and cash equivalents.',
        'EV / EBITDA and EV / revenue compare companies with different debt levels on the same footing, because EV counts every provider of capital.',
      ],
      limits: [
        'Use market values where you have them; book values of debt are a common stand in. Leases, pensions and investments in associates are left to you to add or not.',
        'Multiples are left empty when EBITDA or revenue is zero or negative.',
      ],
      examples: [
        { id: 'basic', title: '50,000,000 shares at 20, debt 300,000,000, cash 100,000,000', input: { price: 20, shares: 50000000, debt: 300000000, preferred: 0, minority: 0, cash: 100000000, ebitda: 150000000, revenue: 800000000 } },
        { id: 'netcash', title: 'A cash rich company: cash above debt', input: { price: 85, shares: 2000000, debt: 10000000, preferred: 0, minority: 0, cash: 60000000, ebitda: 25000000, revenue: 140000000 } },
      ],
      related: ['net-debt-calculator', 'ebit-calculator', 'wacc-calculator', 'price-to-book-ratio-calculator', 'roic-calculator'],
    },
    // ---- 6. Net debt -------------------------------------------------------------------------------
    {
      ...BASE, id: 'QA006', slug: 'net-debt-calculator', fn: 'qaNetDebt', sources: [DAMODARAN, OS_SOLV],
      name: 'Net Debt Calculator', line: 'Debt minus cash, net debt to EBITDA and gearing',
      title: 'Net Debt Calculator: Net Debt to EBITDA and Gearing | LIVDAR',
      description: 'Calculate a company’s net debt from its borrowings, leases, cash and liquid investments, with the net debt to EBITDA ratio and the net gearing on equity.',
      h1: 'Net debt calculator',
      intro: 'Enter the short and long term borrowings, any lease liabilities you want to count, and the cash and liquid investments. Add EBITDA and equity for the leverage ratios.',
      inputs: [
        amount('shortDebt', 'Short term borrowings', 50000000),
        amount('longDebt', 'Long term borrowings', 450000000),
        amount('leases', 'Lease liabilities (optional)', 0),
        amount('cash', 'Cash and cash equivalents', 120000000),
        amount('investments', 'Liquid short term investments', 0),
        signed('ebitda', 'EBITDA for 12 months', 190000000),
        signed('equity', 'Shareholders’ equity', 950000000),
        currency(),
      ],
      output: {
        headline: money('net', 'Net debt'),
        stats: [money('gross', 'Gross debt'), money('liquid', 'Cash and liquid investments'), n2('netToEbitda', 'Net debt / EBITDA'), pct('gearingPct', 'Net gearing (net debt / equity)'), txt('position', 'Position')],
      },
      answer: 'Net debt is the borrowing left if all the cash were used to repay it. With 50,000,000 of short term and 450,000,000 of long term debt, gross debt is 500,000,000; less 120,000,000 of cash, net debt is 380,000,000. That is 2.00 times an EBITDA of 190,000,000 and 40% of 950,000,000 of equity. A negative result means the company holds net cash.',
      method: [
        'Net debt = short term borrowings + long term borrowings (+ lease liabilities if counted) - cash and cash equivalents - liquid investments.',
        'Net debt / EBITDA shows the years of operating profit needed to repay the debt; net gearing = net debt / shareholders’ equity x 100.',
      ],
      limits: [
        'Not all cash can repay debt: cash held abroad, in escrow or needed to run the business is often excluded by lenders and analysts.',
        'Ratios are left empty when EBITDA or equity is zero or negative.',
      ],
      examples: [
        { id: 'basic', title: 'Debt 500,000,000, cash 120,000,000', input: { shortDebt: 50000000, longDebt: 450000000, leases: 0, cash: 120000000, investments: 0, ebitda: 190000000, equity: 950000000 } },
        { id: 'netcash', title: 'Net cash: cash above borrowings', input: { shortDebt: 0, longDebt: 20000000, leases: 5000000, cash: 40000000, investments: 10000000, ebitda: 30000000, equity: 120000000 } },
      ],
      related: ['enterprise-value-calculator', 'debt-to-capital-ratio-calculator', 'financial-ratios-calculator'],
    },
    // ---- 7. Dividend payout ratio -----------------------------------------------------------------------
    {
      ...BASE, id: 'QA007', slug: 'dividend-payout-ratio-calculator', fn: 'qaPayoutRatio', sources: [OS_MARKET, INV_PAYOUT],
      name: 'Dividend Payout Ratio Calculator', line: 'Payout, retention, dividend cover and sustainable growth',
      title: 'Dividend Payout Ratio Calculator: Payout and Retention | LIVDAR',
      description: 'Work out the dividend payout ratio from total dividends and net income or per share figures, with the retention ratio, dividend cover and sustainable growth.',
      h1: 'Dividend payout ratio calculator',
      intro: 'Choose company totals or per share figures and enter the dividends and earnings of the same year. Add the return on equity to estimate the growth the retained earnings can fund.',
      inputs: [
        f('basis', 'select', { label: 'Figures', default: 'total', options: opts([['total', 'Company totals'], ['share', 'Per share']]) }),
        amount('dividends', 'Dividends paid in the year', 40000000, when('basis', 'total')),
        signed('netIncome', 'Net income for the year', 100000000, when('basis', 'total')),
        f('dps', 'number', { label: 'Dividend per share', default: 1.2, min: 0, max: 1e6, step: 0.01, ...when('basis', 'share') }),
        f('eps', 'number', { label: 'Earnings per share', default: 3, min: -1e6, max: 1e6, step: 0.01, ...when('basis', 'share') }),
        rate('roePct', 'Return on equity (optional)', 15, 0, 100, { hint: 'For the sustainable growth rate; 0 leaves it out' }),
        currency(),
      ],
      output: {
        headline: pct('payoutPct', 'Dividend payout ratio'),
        stats: [pct('retentionPct', 'Retention ratio'), n2('cover', 'Dividend cover (times)'), pct('growthPct', 'Sustainable growth (ROE x retention)'), txt('note', 'Reading')],
      },
      answer: 'The payout ratio is the share of earnings paid out as dividends. A company that earned 100,000,000 and paid 40,000,000 in dividends has a payout ratio of 40%; it keeps 60%, a dividend cover of 2.50 times. With a 15% return on equity the retained earnings can fund growth of about 15% x 60% = 9% a year. Per share, 1.20 of dividends on 3.00 of EPS is also 40%.',
      method: [
        'Payout ratio = dividends / net income x 100 = dividend per share / earnings per share x 100; retention ratio = 100% - payout ratio.',
        'Dividend cover = earnings / dividends; sustainable growth rate = return on equity x retention ratio.',
      ],
      limits: [
        'A payout ratio above 100% means the dividend is not covered by the year’s earnings. With zero earnings or a loss the ratio is not meaningful and is not shown: none of the dividend is covered by the year’s earnings.',
        'One year’s earnings can be unusual; many investors also compare dividends with free cash flow.',
      ],
      examples: [
        { id: 'total', title: 'Dividends 40,000,000 on 100,000,000 of earnings', input: { basis: 'total', dividends: 40000000, netIncome: 100000000, roePct: 15 } },
        { id: 'share', title: '1.20 dividend on 3.00 EPS', input: { basis: 'share', dps: 1.2, eps: 3, roePct: 0 } },
        { id: 'over', title: 'Paying out more than earned', input: { basis: 'total', dividends: 120000000, netIncome: 90000000, roePct: 8 } },
      ],
      related: ['dividend-yield-calculator', 'eps-calculator', 'retained-earnings-calculator'],
    },
    // ---- 8. ROIC ------------------------------------------------------------------------------------------
    {
      ...BASE, id: 'QA008', slug: 'roic-calculator', fn: 'qaRoic', sources: [DAMODARAN, OS_PROF],
      name: 'ROIC Calculator', line: 'Return on invested capital against the cost of capital',
      title: 'ROIC Calculator: Return on Invested Capital vs WACC | LIVDAR',
      description: 'Calculate return on invested capital from EBIT, the tax rate, debt, equity and cash, then compare it with your cost of capital for the spread and economic profit.',
      h1: 'Return on invested capital (ROIC) calculator',
      intro: 'Enter the operating profit (EBIT), the tax rate, and the debt, equity and cash from the balance sheet. Add the weighted average cost of capital to see whether the business earns more than its capital costs.',
      inputs: [
        signed('ebit', 'Operating profit (EBIT) for 12 months', 200000000),
        rate('taxPct', 'Tax rate', 25, 0, 100),
        amount('debt', 'Debt', 400000000),
        signed('equity', 'Shareholders’ equity', 800000000),
        amount('cash', 'Cash (excess cash taken out)', 200000000),
        rate('waccPct', 'Cost of capital (WACC)', 9, 0, 100),
        currency(),
      ],
      output: {
        headline: pct('roicPct', 'Return on invested capital'),
        stats: [money('nopat', 'NOPAT (EBIT after tax)'), money('investedCapital', 'Invested capital'), pct('spreadPct', 'ROIC minus WACC'), money('economicProfit', 'Economic profit (value created)'), txt('verdict', 'Reading')],
      },
      answer: 'ROIC is the after tax operating profit earned on the capital put into the business. EBIT of 200,000,000 taxed at 25% leaves NOPAT of 150,000,000. Debt of 400,000,000 plus equity of 800,000,000 minus 200,000,000 of cash is 1,000,000,000 of invested capital, so ROIC is 15%. Against a 9% cost of capital that is a 6 point spread, 60,000,000 of economic profit.',
      method: [
        'NOPAT = EBIT x (1 - tax rate); invested capital = debt + shareholders’ equity - cash not needed in the business; ROIC = NOPAT / invested capital x 100.',
        'Economic profit = NOPAT - WACC x invested capital = (ROIC - WACC) x invested capital.',
      ],
      limits: [
        'Analysts define invested capital in several ways (average or year end capital, leases, goodwill): compare ROIC only when it is worked out the same way.',
        'ROIC is left empty when invested capital is zero or negative.',
      ],
      examples: [
        { id: 'basic', title: 'EBIT 200,000,000, invested capital 1,000,000,000', input: { ebit: 200000000, taxPct: 25, debt: 400000000, equity: 800000000, cash: 200000000, waccPct: 9 } },
        { id: 'low', title: 'Earning less than the cost of capital', input: { ebit: 30000000, taxPct: 21, debt: 250000000, equity: 300000000, cash: 50000000, waccPct: 8 } },
      ],
      related: ['wacc-calculator', 'ebit-calculator', 'financial-ratios-calculator'],
    },
    // ---- 9. Debt to capital -------------------------------------------------------------------------------
    {
      ...BASE, id: 'QA009', slug: 'debt-to-capital-ratio-calculator', fn: 'qaDebtToCapital', sources: [OS_SOLV],
      name: 'Debt to Capital Ratio Calculator', line: 'Debt / (debt + equity), with the equity share',
      title: 'Debt to Capital Ratio Calculator | LIVDAR',
      description: 'Work out the debt to capital ratio of a company from its short and long term debt and shareholders’ equity, with the equity to capital share and debt to equity.',
      h1: 'Debt to capital ratio calculator',
      intro: 'Enter the interest bearing debt, short and long term, and the shareholders’ equity from the same balance sheet.',
      inputs: [
        amount('shortDebt', 'Short term debt', 100000),
        amount('longDebt', 'Long term debt', 200000),
        signed('equity', 'Shareholders’ equity', 700000),
        currency(),
      ],
      output: {
        headline: pct('debtToCapitalPct', 'Debt to capital'),
        stats: [pct('equityToCapitalPct', 'Equity to capital'), money('debt', 'Total debt'), money('capital', 'Total capital (debt + equity)'), n2('debtToEquity', 'Debt to equity')],
      },
      answer: 'The debt to capital ratio shows how much of a company’s funding is borrowed. With 100,000 of short term and 200,000 of long term debt, total debt is 300,000; with 700,000 of equity, total capital is 1,000,000, so debt to capital is 30% and equity to capital 70%. The same figures give a debt to equity ratio of 0.43.',
      method: [
        'Debt to capital = total debt / (total debt + shareholders’ equity) x 100; equity to capital = 100% - debt to capital.',
        'Debt counts interest bearing borrowings (loans, bonds, notes); trade payables and other non interest liabilities are left out.',
      ],
      limits: [
        'Book values can differ widely from market values; some analysts also add leases to debt. Use the same definition when comparing companies.',
        'With negative equity the ratio is above 100% or meaningless, and is left empty if capital is zero or negative.',
      ],
      examples: [
        { id: 'basic', title: 'Debt 300,000, equity 700,000', input: { shortDebt: 100000, longDebt: 200000, equity: 700000 } },
        { id: 'leveraged', title: 'A leveraged company: debt 6,500,000, equity 2,000,000', input: { shortDebt: 500000, longDebt: 6000000, equity: 2000000 } },
      ],
      related: ['financial-ratios-calculator', 'net-debt-calculator', 'wacc-calculator'],
    },
    // ---- 10. Retained earnings -----------------------------------------------------------------------------
    {
      ...BASE, id: 'QA010', slug: 'retained-earnings-calculator', fn: 'qaRetainedEarnings', sources: [OS_ACCT],
      name: 'Retained Earnings Calculator', line: 'Ending retained earnings after profit and dividends',
      title: 'Retained Earnings Calculator: Ending Balance | LIVDAR',
      description: 'Calculate ending retained earnings from the beginning balance, the net income or loss of the period and the cash and stock dividends declared, with the share kept.',
      h1: 'Retained earnings calculator',
      intro: 'Enter the retained earnings at the start of the period, the net income (negative for a loss) and the dividends declared in cash and in shares.',
      inputs: [
        signed('beginning', 'Retained earnings at the start', 500000),
        signed('netIncome', 'Net income (or loss) for the period', 120000),
        amount('cashDividends', 'Cash dividends declared', 30000),
        amount('stockDividends', 'Stock dividends declared', 0),
        currency(),
      ],
      output: {
        headline: money('ending', 'Retained earnings at the end'),
        stats: [{ path: 'change', format: 'moneySigned', label: 'Change in the period' }, money('dividends', 'Dividends declared'), pct('retainedPct', 'Share of net income kept'), txt('state', 'Balance')],
      },
      answer: 'Retained earnings are the profits a company has kept rather than paid out. Starting with 500,000, adding a net income of 120,000 and taking off 30,000 of cash dividends gives 500,000 + 120,000 - 30,000 = 590,000 at the end of the period. The balance grew by 90,000, as the company kept 75% of what it earned.',
      method: [
        'Ending retained earnings = beginning retained earnings + net income (or - net loss) - cash dividends - stock dividends declared.',
        'Share kept = (net income - dividends) / net income x 100; a negative balance is an accumulated deficit.',
      ],
      limits: [
        'Prior period corrections and some changes in accounting policy are booked directly to retained earnings and are not modelled here.',
        'Stock dividends move value from retained earnings to share capital at the amount your accounting rules set.',
      ],
      examples: [
        { id: 'basic', title: '500,000 start, 120,000 profit, 30,000 dividends', input: { beginning: 500000, netIncome: 120000, cashDividends: 30000, stockDividends: 0 } },
        { id: 'loss', title: 'A loss year with a dividend kept', input: { beginning: 200000, netIncome: -80000, cashDividends: 20000, stockDividends: 0 } },
      ],
      related: ['dividend-payout-ratio-calculator', 'goodwill-calculator', 'financial-ratios-calculator'],
    },
    // ---- 11. Goodwill ----------------------------------------------------------------------------------------
    {
      ...BASE, id: 'QA011', slug: 'goodwill-calculator', fn: 'qaGoodwill', sources: [IFRS3],
      name: 'Goodwill Calculator', line: 'Goodwill or a bargain purchase in an acquisition',
      title: 'Goodwill Calculator: Purchase Price Allocation | LIVDAR',
      description: 'Work out the goodwill of an acquisition from the price paid, any non-controlling interest and the fair value of the assets and liabilities acquired, or the bargain gain.',
      h1: 'Goodwill calculator',
      intro: 'Enter the consideration paid, the non-controlling interest if you buy less than 100%, and the fair values of the identifiable assets acquired and liabilities assumed.',
      inputs: [
        amount('price', 'Consideration paid', 5000000),
        amount('nci', 'Non-controlling interest', 0, { hint: '0 when you buy 100%' }),
        amount('assets', 'Fair value of identifiable assets', 6000000),
        amount('liabilities', 'Fair value of liabilities assumed', 2500000),
        currency(),
      ],
      output: {
        headline: money('goodwill', 'Goodwill'),
        stats: [money('netAssets', 'Fair value of the net assets'), money('bargain', 'Bargain purchase gain'), pct('sharePct', 'Goodwill as a share of the price'), txt('verdict', 'Result')],
      },
      answer: 'Goodwill is the part of the purchase price that the identifiable net assets do not explain. Paying 5,000,000 for a business whose assets are worth 6,000,000 at fair value and whose liabilities are 2,500,000 buys 3,500,000 of net assets, so goodwill is 5,000,000 - 3,500,000 = 1,500,000, or 30% of the price. If the net assets were worth more than the price, the difference would be a bargain purchase gain.',
      method: [
        'Goodwill = consideration transferred + non-controlling interest - (fair value of identifiable assets - fair value of liabilities assumed), as in IFRS 3.',
        'A negative result is a bargain purchase: after a reassessment of the values it is recognised as a gain in profit or loss.',
      ],
      limits: [
        'Fair values need a purchase price allocation, often by a valuer; previously held interests and contingent consideration are not modelled.',
        'Accounting rules differ between frameworks (IFRS, US GAAP) in the details, such as how the non-controlling interest is measured.',
      ],
      examples: [
        { id: 'basic', title: '5,000,000 paid for 3,500,000 of net assets', input: { price: 5000000, nci: 0, assets: 6000000, liabilities: 2500000 } },
        { id: 'nci', title: '80% bought for 4,000,000, NCI 900,000', input: { price: 4000000, nci: 900000, assets: 5500000, liabilities: 1000000 } },
        { id: 'bargain', title: 'A bargain purchase', input: { price: 2000000, nci: 0, assets: 3000000, liabilities: 600000 } },
      ],
      related: ['retained-earnings-calculator', 'enterprise-value-calculator', 'financial-ratios-calculator'],
    },
    // ---- 12. DCF ------------------------------------------------------------------------------------------------
    {
      ...BASE, id: 'QA012', slug: 'discounted-cash-flow-calculator', fn: 'qaDcf', sources: [OS_DCF, DAMODARAN],
      name: 'Discounted Cash Flow Calculator', line: 'Intrinsic value per share from free cash flow (DCF)',
      title: 'DCF Calculator: Intrinsic Value per Share | LIVDAR',
      description: 'Value a company with a two stage discounted cash flow model: free cash flow growth, a discount rate and a terminal growth rate give the intrinsic value per share.',
      h1: 'Discounted cash flow (DCF) calculator',
      intro: 'Enter the free cash flow of the last year, how fast it grows over the first years, your discount rate and the growth after that for ever. Net debt and the shares turn the business value into an intrinsic value per share.',
      inputs: [
        signed('fcf', 'Free cash flow of the last year', 1000000),
        rate('growthPct', 'Growth in the first stage', 8, -50, 100, { suffix: '% a year' }),
        f('years', 'integer', { label: 'Years in the first stage', default: 5, min: 1, max: 30 }),
        rate('discountPct', 'Discount rate (for example the WACC)', 10, 0.01, 50, { suffix: '% a year', min: undefined, exclusiveMin: 0 }),
        rate('terminalPct', 'Terminal growth rate', 2.5, -10, 20, { suffix: '% a year', hint: 'Must be below the discount rate', crossCheck: true }),
        signed('netDebt', 'Net debt (debt - cash)', 2000000, { hint: 'Negative for net cash' }),
        sharesField(1000000),
        amount('price', 'Current share price (optional)', 15, { hint: 'For the margin of safety; 0 to leave out' }),
        rate('gridRateStep', 'Sensitivity table: discount rate step', 1, undefined, 10, { min: undefined, exclusiveMin: 0, advanced: true, hint: 'In percentage points: 1 shows 8%, 9%, 10%, 11% and 12% around a rate of 10%' }),
        rate('gridGrowthStep', 'Sensitivity table: terminal growth step', 0.5, undefined, 10, { min: undefined, exclusiveMin: 0, advanced: true, hint: 'In percentage points: 0.5 shows 1.5% to 3.5% around a growth of 2.5%' }),
        currency(),
      ],
      output: {
        headline: money('perShare', 'Intrinsic value per share'),
        stats: [money('ev', 'Enterprise value'), money('equity', 'Equity value'), money('pvFcf', 'Present value of the first stage'), money('terminal', 'Terminal value'), money('pvTerminal', 'Present value of the terminal value'), pct('terminalSharePct', 'Terminal value share of EV'), pct('marginPct', 'Margin of safety at the current price')],
        table: { path: 'rows', columns: [{ path: 'year', label: 'Year', format: 'int' }, { path: 'fcf', label: 'Free cash flow', format: 'money' }, { path: 'factor', label: 'Discount factor', format: 'num3' }, { path: 'pv', label: 'Present value', format: 'money' }] },
        tables: [{
          path: 'grid', label: 'Value per share: discount rate down the side, terminal growth rate across the top',
          columns: [
            { path: 'rate', label: 'Discount rate', format: 'pct' },
            ...['two steps lower', 'one step lower', 'as entered', 'one step higher', 'two steps higher'].map((x, i) => ({ path: `v${i}`, label: `Terminal growth, ${x}`, format: 'money', labelPath: `gridGrowth.${i}`, labelFormat: 'pct' })),
          ],
        }],
      },
      answer: 'A DCF values a business as the present value of its future free cash flow. 1,000,000 growing 8% a year for 5 years, discounted at 10%, is worth 4,733,794.79 today. After year 5 the flow grows 2.5% for ever: a terminal value of 20,080,817.05, worth 12,468,607.49 today. The enterprise value is 17,202,402.28; less 2,000,000 of net debt over 1,000,000 shares gives 15.20 a share, 1.33% above a price of 15.',
      method: [
        'First stage: FCF in year t = FCF0 x (1 + g)^t, discounted by (1 + r)^t. Terminal value at the end of year n = FCFn x (1 + gT) / (r - gT), the Gordon growth formula, discounted by (1 + r)^n.',
        'Enterprise value = sum of the discounted flows + discounted terminal value; equity value = EV - net debt; intrinsic value per share = equity value / shares.',
        'Margin of safety = (intrinsic value - price) / intrinsic value x 100. The sensitivity table repeats the value per share for discount rates 1 and 2 steps either side of yours and terminal growth rates 1 and 2 steps either side of yours, with the same first stage; a cell stays blank where the growth is not below the rate.',
      ],
      limits: [
        'The result is very sensitive to the discount and terminal growth rates; the terminal value is often most of the total. The sensitivity table shows how far the value moves.',
        'A forecast, not a fact: every input is your estimate, and the terminal growth rate must stay below the discount rate.',
      ],
      examples: [
        { id: 'basic', title: 'FCF 1,000,000, 8% growth for 5 years, 10% discount', input: { fcf: 1000000, growthPct: 8, years: 5, discountPct: 10, terminalPct: 2.5, netDebt: 2000000, shares: 1000000, price: 15 } },
        { id: 'mature', title: 'A mature business: 3% growth for 10 years at 8%', input: { fcf: 50000000, growthPct: 3, years: 10, discountPct: 8, terminalPct: 2, netDebt: 150000000, shares: 40000000, price: 20 } },
      ],
      related: ['npv-calculator', 'wacc-calculator', 'perpetuity-calculator', 'present-value-calculator'],
    },
    // ---- 13. Perpetuity ---------------------------------------------------------------------------------------------
    {
      ...BASE, id: 'QA013', slug: 'perpetuity-calculator', fn: 'qaPerpetuity', sources: [OS_PERP],
      name: 'Perpetuity Calculator', line: 'Present value of a level or growing perpetuity',
      title: 'Perpetuity Calculator: Level and Growing Perpetuity | LIVDAR',
      description: 'Find the present value of a perpetuity, a payment that goes on for ever, level or growing, paid at the end or the start of each period, at your discount rate.',
      h1: 'Perpetuity calculator',
      intro: 'Enter the payment each period and the discount rate per period. For a growing perpetuity add the growth rate of the payment; choose whether the first payment comes now or after one period.',
      inputs: [
        f('kind', 'select', { label: 'Type', default: 'level', options: opts([['level', 'Level perpetuity (same payment)'], ['growing', 'Growing perpetuity']]) }),
        f('timing', 'select', { label: 'First payment', default: 'end', options: opts([['end', 'At the end of the first period'], ['begin', 'Now (perpetuity due)']]) }),
        amount('payment', 'Payment each period (the first one)', 1000, { exclusiveMin: 0, min: undefined }),
        rate('ratePct', 'Discount rate per period', 5, 0.01, 100, { min: undefined, exclusiveMin: 0 }),
        rate('growthPct', 'Growth of the payment per period', 2, -50, 50, { crossCheck: true, hint: 'Must be below the discount rate', ...when('kind', 'growing') }),
        currency(),
      ],
      output: {
        headline: money('pv', 'Present value'),
        stats: [money('firstPayment', 'First payment'), pct('yieldPct', 'First payment as a share of the value'), n2('multiple', 'Value as a multiple of the payment')],
        table: { path: 'rows', columns: [{ path: 'ratePct', label: 'Discount rate (%)', format: 'num2' }, { path: 'pv', label: 'Present value', format: 'money' }] },
      },
      answer: 'A perpetuity pays the same amount for ever, and its value today is the payment divided by the rate: 1,000 a year at 5% is worth 1,000 / 0.05 = 20,000. If the payment grows 2% a year the value is 1,000 / (0.05 - 0.02) = 33,333.33. When the first payment is made now (a perpetuity due) the level value rises to 21,000.',
      method: [
        'Level perpetuity: PV = C / r. Growing perpetuity: PV = C / (r - g), with C the first payment, r the discount rate and g the growth rate per period (g below r).',
        'Perpetuity due (first payment today): PV = C / (r - g) x (1 + r), the same as C plus the value of the payments from the next period on.',
      ],
      limits: [
        'No payment lasts for ever in practice; a perpetuity is a model for long lived income such as preferred dividends, consols or a terminal value.',
        'The rate and the growth must be for the same period as the payment.',
      ],
      examples: [
        { id: 'level', title: '1,000 a year at 5%', input: { kind: 'level', timing: 'end', payment: 1000, ratePct: 5 } },
        { id: 'growing', title: '1,000 growing 2% at 5%', input: { kind: 'growing', timing: 'end', payment: 1000, ratePct: 5, growthPct: 2 } },
        { id: 'due', title: 'Perpetuity due: 1,000 now and every year at 5%', input: { kind: 'level', timing: 'begin', payment: 1000, ratePct: 5 } },
      ],
      related: ['present-value-calculator', 'discounted-cash-flow-calculator', 'annuity-calculator'],
    },
    // ---- 14. Black Scholes --------------------------------------------------------------------------------------------
    {
      ...BASE, id: 'QA014', slug: 'black-scholes-calculator', fn: 'qaBlackScholes', sources: [BS_1973, NIST_NORMAL],
      name: 'Black Scholes Calculator', line: 'European call and put prices with the Greeks',
      title: 'Black Scholes Calculator: Option Price and Greeks | LIVDAR',
      description: 'Price a European call and put option with the Black Scholes model from the share price, strike, days to expiry, rate, volatility and dividend yield, with the Greeks.',
      h1: 'Black Scholes option pricing calculator',
      intro: 'Enter the price of the underlying, the strike, the days to expiry, the risk free rate, the volatility and any dividend yield, all as yearly continuously compounded rates.',
      inputs: [
        f('spot', 'number', { label: 'Price of the underlying', default: 100, exclusiveMin: 0, max: 1e9, step: 0.01 }),
        f('strike', 'number', { label: 'Strike price', default: 100, exclusiveMin: 0, max: 1e9, step: 0.01 }),
        f('days', 'number', { label: 'Days to expiry', default: 365, min: 1, max: 3650, step: 1 }),
        rate('ratePct', 'Risk free rate', 5, -10, 50, { suffix: '% a year' }),
        rate('volPct', 'Volatility', 20, 1, 300, { suffix: '% a year' }),
        rate('divPct', 'Dividend yield', 0, 0, 50, { suffix: '% a year' }),
        currency(),
      ],
      output: {
        headline: money4('call', 'Call price'),
        stats: [money4('put', 'Put price'), n3('d1', 'd1'), n3('d2', 'd2'), n3('callDelta', 'Call delta'), n3('putDelta', 'Put delta'), { path: 'gamma', format: 'num3', label: 'Gamma' }, money4('vega', 'Vega (per 1 point of volatility)'), money4('callTheta', 'Call theta (per day)'), money4('putTheta', 'Put theta (per day)'), money4('parity', 'Call minus put (put call parity)')],
      },
      answer: 'For a share at 100, a strike of 100, one year to expiry, a 5% rate and 20% volatility, d1 = (ln(100 / 100) + (0.05 + 0.02) x 1) / 0.2 = 0.35 and d2 = 0.15. The call is worth 100 x N(0.35) - 100 x e^(-0.05) x N(0.15) = 10.4506 and the put 5.5735; their difference, 4.8771, is 100 - 100 x e^(-0.05), as put call parity requires.',
      method: [
        'd1 = (ln(S / K) + (r - q + σ² / 2) T) / (σ √T), d2 = d1 - σ √T, with T = days / 365 and N the standard normal distribution.',
        'Call = S e^(-qT) N(d1) - K e^(-rT) N(d2); put = K e^(-rT) N(-d2) - S e^(-qT) N(-d1) (Black and Scholes 1973, with Merton’s continuous dividend yield).',
        'Greeks: call delta = e^(-qT) N(d1), gamma = e^(-qT) n(d1) / (S σ √T), vega = S e^(-qT) n(d1) √T / 100, with n the normal density.',
      ],
      limits: [
        'European exercise only: American options, which can be exercised early, can be worth more, especially puts and calls on dividend paying shares.',
        'Assumes constant volatility and rates and lognormal prices; market prices show a volatility smile that one number cannot capture.',
      ],
      examples: [
        { id: 'atm', title: 'At the money: 100, 100, 1 year, 5%, 20%', input: { spot: 100, strike: 100, days: 365, ratePct: 5, volPct: 20, divPct: 0 } },
        { id: 'hull', title: 'In the money: 42, strike 40, 6 months, 10%, 20%', input: { spot: 42, strike: 40, days: 182.5, ratePct: 10, volPct: 20, divPct: 0 } },
        { id: 'dividend', title: 'With a 3% dividend yield, 90 days', input: { spot: 250, strike: 260, days: 90, ratePct: 4, volPct: 30, divPct: 3 } },
      ],
      related: ['value-at-risk-calculator', 'stock-profit-calculator', 'sharpe-ratio-calculator'],
    },
    // ---- 15. Value at risk -----------------------------------------------------------------------------------------------
    {
      ...BASE, id: 'QA015', slug: 'value-at-risk-calculator', fn: 'qaVar', sources: [BIS_VAR, INV_VAR, NIST_NORMAL],
      name: 'Value at Risk Calculator', line: 'Parametric VaR and expected shortfall of a portfolio',
      title: 'Value at Risk Calculator: VaR and Expected Shortfall | LIVDAR',
      description: 'Estimate the value at risk of a portfolio by the parametric method: the loss not exceeded at 90% to 99.5% confidence over your horizon, with expected shortfall.',
      h1: 'Value at risk (VaR) calculator',
      intro: 'Enter the portfolio value, its yearly volatility and expected return, the confidence level and the holding period in trading days.',
      inputs: [
        amount('value', 'Portfolio value', 1000000, { exclusiveMin: 0, min: undefined }),
        rate('volPct', 'Volatility (standard deviation)', 20, 0.01, 300, { suffix: '% a year', min: undefined, exclusiveMin: 0 }),
        rate('meanPct', 'Expected return', 0, -100, 100, { suffix: '% a year', hint: '0 is the usual, cautious choice for short horizons' }),
        f('confidence', 'select', { label: 'Confidence level', default: '95', options: QA_LEVELS.map((l) => ({ value: l, label: `${l}%` })) }),
        f('days', 'integer', { label: 'Holding period', suffix: 'trading days', default: 1, min: 1, max: 1000 }),
        f('tradingDays', 'integer', { label: 'Trading days in a year', default: 252, min: 200, max: 366, advanced: true }),
        currency(),
      ],
      output: {
        headline: money('var', 'Value at risk'),
        stats: [pct('varPct', 'VaR as a share of the portfolio'), money('es', 'Expected shortfall (average loss beyond VaR)'), n3('z', 'z score'), pct('horizonVolPct', 'Volatility over the horizon'), money('dailyVol', 'One day standard deviation')],
        table: { path: 'rows', columns: [{ path: 'level', label: 'Confidence (%)', format: 'num1' }, { path: 'z', label: 'z', format: 'num3' }, { path: 'var', label: 'Value at risk', format: 'money' }, { path: 'es', label: 'Expected shortfall', format: 'money' }] },
      },
      answer: 'Value at risk is the loss a portfolio should not exceed with a chosen confidence over a set time. A 1,000,000 portfolio with 20% yearly volatility moves about 20% / √252 = 1.26% in one trading day. At 95% confidence z is 1.6449, so the one day VaR is 1,000,000 x 1.6449 x 1.26% = 20,723.21: on 1 day in 20 the loss should be larger. The expected shortfall, the average loss on those days, is 25,987.74.',
      method: [
        'VaR = V x (z x σ x √(h / N) - μ x h / N), with V the value, σ and μ the yearly volatility and return, h the days held, N the trading days in a year and z the normal quantile of the confidence level.',
        'Expected shortfall = V x (σ √(h / N) x n(z) / (1 - c) - μ h / N), with n the normal density and c the confidence (Basel Committee market risk standard).',
      ],
      limits: [
        'Real returns have fatter tails than the normal distribution: large losses happen more often than this method says, and VaR says nothing about how bad the worst days are.',
        'The square root of time rule assumes independent daily returns and an unchanged portfolio over the horizon.',
      ],
      examples: [
        { id: 'day', title: '1,000,000 at 20% volatility, 95%, 1 day', input: { value: 1000000, volPct: 20, meanPct: 0, confidence: '95', days: 1, tradingDays: 252 } },
        { id: 'tenday', title: 'Same portfolio at 99% over 10 days', input: { value: 1000000, volPct: 20, meanPct: 0, confidence: '99', days: 10, tradingDays: 252 } },
      ],
      related: ['sharpe-ratio-calculator', 'black-scholes-calculator', 'capm-calculator'],
    },
    // ---- 16. CAPM ------------------------------------------------------------------------------------------------------------
    {
      ...BASE, id: 'QA016', slug: 'capm-calculator', fn: 'qaCapm', sources: [SHARPE_1964, INV_BETA],
      name: 'CAPM Calculator', line: 'Expected return from beta, and Jensen’s alpha',
      title: 'CAPM Calculator: Expected Return, Beta and Alpha | LIVDAR',
      description: 'Use the capital asset pricing model to find the expected return of a stock or portfolio from the risk free rate, its beta and the market return, with Jensen’s alpha.',
      h1: 'CAPM calculator',
      intro: 'Enter the risk free rate, the beta of the stock or portfolio and the return you expect from the market. Add the return actually earned to see the alpha.',
      inputs: [
        rate('rfPct', 'Risk free rate', 4, -10, 50, { suffix: '% a year' }),
        f('beta', 'number', { label: 'Beta', default: 1.2, min: -5, max: 5, step: 0.01 }),
        rate('marketPct', 'Expected market return', 10, -50, 100, { suffix: '% a year' }),
        rate('actualPct', 'Actual return (for alpha)', 12, -100, 1000, { suffix: '% a year' }),
      ],
      output: {
        headline: pct('expectedPct', 'Expected return (cost of equity)'),
        stats: [pct('premiumPct', 'Market risk premium'), pct('riskPremiumPct', 'Risk premium of this asset (beta x market premium)'), { path: 'alphaPct', format: 'pctSigned', label: 'Alpha (actual - expected)' }, txt('risk', 'Beta')],
        table: { path: 'rows', columns: [{ path: 'beta', label: 'Beta', format: 'num2' }, { path: 'expected', label: 'Expected return (%)', format: 'num2' }] },
      },
      answer: 'CAPM says an asset should earn the risk free rate plus its beta times the market risk premium. With a 4% risk free rate and a 10% expected market return the premium is 6%; a stock with a beta of 1.2 should earn 4% + 1.2 x 6% = 11.2%. If it actually returned 12%, its alpha is 0.8 points: it beat what its market risk would explain.',
      method: [
        'Expected return = risk free rate + beta x (market return - risk free rate) (Sharpe 1964).',
        'Jensen’s alpha = actual return - CAPM expected return; a beta above 1 means the asset tends to move more than the market.',
      ],
      limits: [
        'Beta is measured from past returns and changes over time; the market return is a forecast. The model leaves out size, value and other factors.',
        'Use the same period and currency for every rate.',
      ],
      examples: [
        { id: 'basic', title: 'Risk free 4%, beta 1.2, market 10%', input: { rfPct: 4, beta: 1.2, marketPct: 10, actualPct: 12 } },
        { id: 'defensive', title: 'A defensive stock: beta 0.6', input: { rfPct: 3.5, beta: 0.6, marketPct: 9, actualPct: 6 } },
      ],
      related: ['wacc-calculator', 'sharpe-ratio-calculator', 'roi-calculator'],
    },
    // ---- 17. Sharpe ratio ------------------------------------------------------------------------------------------------------
    {
      ...BASE, id: 'QA017', slug: 'sharpe-ratio-calculator', fn: 'qaSharpe', sources: [SHARPE_1994],
      name: 'Sharpe Ratio Calculator', line: 'Excess return per unit of risk, annualized',
      title: 'Sharpe Ratio Calculator: Risk Adjusted Return | LIVDAR',
      description: 'Calculate the Sharpe ratio of a fund or portfolio from its return, the risk free rate and the standard deviation, with yearly, monthly or daily figures.',
      h1: 'Sharpe ratio calculator',
      intro: 'Enter the average return, the risk free rate and the standard deviation of the returns, all for the same period, and choose that period.',
      inputs: [
        f('period', 'select', { label: 'The figures are', default: 'year', options: opts([['year', 'Yearly'], ['month', 'Monthly'], ['week', 'Weekly'], ['day', 'Daily (252 trading days)']]), presets: { year: { returnPct: 12, rfPct: 4, sdPct: 16 }, month: { returnPct: 1, rfPct: 0.3, sdPct: 4 }, week: { returnPct: 0.25, rfPct: 0.07, sdPct: 2 }, day: { returnPct: 0.05, rfPct: 0.015, sdPct: 1 } } }),
        rate('returnPct', 'Average return of the portfolio', 12, -100, 1000, { suffix: '% per period' }),
        rate('rfPct', 'Risk free rate', 4, -10, 100, { suffix: '% per period' }),
        rate('sdPct', 'Standard deviation of the return', 16, 0.01, 500, { suffix: '% per period', min: undefined, exclusiveMin: 0 }),
      ],
      output: {
        headline: n3('annualSharpe', 'Sharpe ratio (yearly)'),
        stats: [n3('sharpe', 'Sharpe ratio for the period entered'), pct('excessPct', 'Excess return over the risk free rate'), txt('reading', 'Reading')],
      },
      answer: 'The Sharpe ratio divides the return above the risk free rate by the volatility. A portfolio that returned 12% a year with a 16% standard deviation, when the risk free rate was 4%, has a Sharpe ratio of (12 - 4) / 16 = 0.50. Monthly figures are annualized with √12: a 1% monthly return, 0.3% risk free and 4% volatility give 0.175 a month, about 0.606 a year.',
      method: [
        'Sharpe ratio = (Rp - Rf) / σp, with Rp the average return, Rf the risk free rate and σp the standard deviation of the return over the same period (Sharpe 1994).',
        'Annualized Sharpe ratio = the ratio for the period x √(periods in a year): 12 for months, 52 for weeks, 252 for trading days.',
      ],
      limits: [
        'The standard deviation treats gains and losses alike and assumes returns are roughly normal; strategies with rare large losses can show a flattering ratio.',
        'Compare ratios only over the same period and with the same risk free rate.',
      ],
      examples: [
        { id: 'year', title: '12% return, 4% risk free, 16% volatility', input: { period: 'year', returnPct: 12, rfPct: 4, sdPct: 16 } },
        { id: 'month', title: 'Monthly: 1%, 0.3% risk free, 4% volatility', input: { period: 'month', returnPct: 1, rfPct: 0.3, sdPct: 4 } },
      ],
      related: ['capm-calculator', 'value-at-risk-calculator', 'roi-calculator', 'expense-ratio-calculator'],
    },
    // ---- 18. Stock split -----------------------------------------------------------------------------------------------------
    {
      ...BASE, id: 'QA018', slug: 'stock-split-calculator', fn: 'qaStockSplit', sources: [INV_SPLIT],
      name: 'Stock Split Calculator', line: 'Shares, price and cost basis after a forward or reverse split',
      title: 'Stock Split Calculator: Shares and Price After a Split | LIVDAR',
      description: 'See how many shares you hold after a stock split or reverse split, the new share price, any fractional share paid in cash and your new cost basis per share.',
      h1: 'Stock split calculator',
      intro: 'Enter the shares you own, the share price before the split and the split ratio as new shares for old shares: 3 for 1 is a forward split, 1 for 10 a reverse split. Add what you paid in total for the cost basis per share.',
      inputs: [
        f('shares', 'number', { label: 'Shares you own', default: 150, exclusiveMin: 0, max: QA_SHARES_MAX, step: 1 }),
        f('price', 'number', { label: 'Share price before the split', default: 300, exclusiveMin: 0, max: 1e9, step: 0.01 }),
        f('splitNew', 'integer', { label: 'New shares', default: 3, min: 1, max: 1000 }),
        f('splitOld', 'integer', { label: 'For every old shares', default: 1, min: 1, max: 1000 }),
        amount('costBasis', 'Total cost of your shares (optional)', 30000, { hint: '0 to leave out' }),
        currency(),
      ],
      output: {
        headline: n3('newShares', 'Shares after the split'),
        stats: [money4('newPrice', 'Price after the split'), money('value', 'Value of the holding (unchanged)'), int('wholeShares', 'Whole shares'), n3('fraction', 'Fractional share'), money('cashInLieu', 'Cash for the fraction'), money4('costPerShare', 'New cost basis per share'), txt('kind', 'Split')],
      },
      answer: 'A split multiplies the shares and divides the price by the same ratio, so the holding is worth the same. 150 shares at 300 after a 3 for 1 split become 450 shares at 100, still worth 45,000; a 30,000 cost becomes 66.67 per share. In a 1 for 10 reverse split, 155 shares at 2 become 15.5 shares at 20: usually 15 whole shares and 10 in cash for the half share.',
      method: [
        'Shares after = shares x new / old; price after = price x old / new; the value of the holding stays shares x price.',
        'New cost basis per share = total cost / shares after the split; a fraction of a share is often sold and paid in cash at the price after the split.',
      ],
      limits: [
        'The market price moves on the day of the split; the tool shows the mechanical adjustment only. How fractions are handled and taxed depends on your broker and country.',
      ],
      examples: [
        { id: 'forward', title: '150 shares at 300, 3 for 1', input: { shares: 150, price: 300, splitNew: 3, splitOld: 1, costBasis: 30000 } },
        { id: 'reverse', title: '155 shares at 2, 1 for 10 reverse split', input: { shares: 155, price: 2, splitNew: 1, splitOld: 10, costBasis: 0 } },
        { id: 'threefortwo', title: '3 for 2 split of 101 shares at 90', input: { shares: 101, price: 90, splitNew: 3, splitOld: 2, costBasis: 7575 } },
      ],
      related: ['stock-average-calculator', 'stock-profit-calculator', 'eps-calculator'],
    },
    // ---- 19. Expense ratio ---------------------------------------------------------------------------------------------------
    {
      ...BASE, id: 'QA019', slug: 'expense-ratio-calculator', fn: 'qaExpenseRatio', sources: [INV_ER, INV_FEES],
      name: 'Expense Ratio Calculator', line: 'What a fund’s yearly fee costs you over the years',
      title: 'Expense Ratio Calculator: Fund Fees Over Time | LIVDAR',
      description: 'See what a fund’s expense ratio costs over the years: the fees paid, the growth lost and the balance compared with a cheaper fund, at your return and contributions.',
      h1: 'Expense ratio calculator',
      intro: 'Enter the amount invested, any yearly addition, the return before fees and the years. Enter the expense ratio of your fund and of a second fund to compare.',
      inputs: [
        amount('amount', 'Amount invested now', 10000),
        amount('yearly', 'Added at the end of each year', 0),
        rate('returnPct', 'Return before fees', 7, -50, 50, { suffix: '% a year' }),
        rate('erPct', 'Expense ratio of this fund', 1, 0, 10, { suffix: '% a year', step: 0.001 }),
        rate('erPct2', 'Expense ratio of a fund to compare', 0.1, 0, 10, { suffix: '% a year', step: 0.001 }),
        f('years', 'integer', { label: 'Years', default: 20, min: 1, max: 80 }),
        currency(),
      ],
      output: {
        headline: money('cost', 'Total cost of the fees (growth lost)'),
        stats: [money('balance', 'Balance after fees'), money('noFee', 'Balance with no fees'), money('fees', 'Fees paid'), money('firstYearFee', 'Fee in the first year'), money('balance2', 'Balance in the fund to compare'), money('difference', 'Extra in the fund to compare'), money('paidIn', 'Total paid in')],
        chart: { label: 'Balance with and without fees', path: 'growth', kind: 'line', x: { path: 'year', label: 'Year', format: 'int' }, series: [{ path: 'balance', label: 'This fund', format: 'money' }, { path: 'balance2', label: 'Fund to compare', format: 'money' }, { path: 'noFee', label: 'No fees', format: 'money' }] },
        table: { path: 'rows', columns: [{ path: 'year', label: 'Year', format: 'int' }, { path: 'balance', label: 'This fund', format: 'money' }, { path: 'balance2', label: 'Fund to compare', format: 'money' }, { path: 'noFee', label: 'No fees', format: 'money' }] },
      },
      answer: 'An expense ratio is taken from your balance every year, so its cost grows with the balance. 10,000 earning 7% a year before fees grows to 38,696.84 in 20 years with no fees. With a 1% expense ratio it reaches 31,650.42: the fees took 3,906.57 directly and 7,046.43 of growth in all. In a fund charging 0.1% the same money reaches 37,930.22, 6,279.80 more.',
      method: [
        'Each year: balance x (1 + return) gives the value before fees; the fee is that value x the expense ratio; the balance after fees is the difference, plus the yearly addition.',
        'Cost of the fees = balance with no fees - balance after fees: the fees paid plus the growth those fees would have earned.',
        'The chart follows the three balances year by year from the amount invested now.',
      ],
      limits: [
        'Funds take the fee daily from their assets; a yearly step gives very close results. Sales loads, trading costs, account fees and taxes are not included.',
        'The return is an assumption, not a forecast; returns vary from year to year.',
      ],
      examples: [
        { id: 'basic', title: '10,000 for 20 years: 1% against 0.1%', input: { amount: 10000, yearly: 0, returnPct: 7, erPct: 1, erPct2: 0.1, years: 20 } },
        { id: 'saver', title: '6,000 a year for 30 years: 0.75% against 0.03%', input: { amount: 0, yearly: 6000, returnPct: 6, erPct: 0.75, erPct2: 0.03, years: 30 } },
      ],
      related: ['compound-interest-calculator', 'future-value-calculator', 'sip-calculator', 'taxable-equivalent-yield-calculator'],
    },
    // ---- 20. Taxable equivalent yield -----------------------------------------------------------------------------------------
    {
      ...BASE, id: 'QA020', slug: 'taxable-equivalent-yield-calculator', fn: 'qaTaxEquivalentYield', sources: [INV_TEY],
      name: 'Taxable Equivalent Yield Calculator', line: 'Compare a tax free bond with a taxable one at your tax rates',
      title: 'Taxable Equivalent Yield Calculator | LIVDAR',
      description: 'Find the taxable equivalent yield of a tax free bond, such as a municipal bond, at your own income tax rates, and compare it with a taxable yield after tax.',
      h1: 'Taxable equivalent yield calculator',
      intro: 'Enter the yield of the tax free bond, your marginal income tax rates and whether the bond is also free of state or local tax. Add a taxable yield to compare.',
      inputs: [
        rate('yieldPct', 'Yield of the tax free bond', 3.5, 0, 50),
        rate('fedPct', 'Your federal or national marginal tax rate', 24, 0, 60, { hint: 'Your own rate: the tool holds no tax tables' }),
        rate('statePct', 'Your state or local marginal tax rate', 5, 0, 20),
        f('exempt', 'select', { label: 'The bond is free of', default: 'both', options: opts([['both', 'Federal and state tax'], ['federal', 'Federal tax only']]) }),
        rate('taxablePct', 'A taxable yield to compare', 4.5, 0, 50),
      ],
      output: {
        headline: pct('tey', 'Taxable equivalent yield'),
        stats: [pct('afterTaxFree', 'Tax free bond, after any state tax'), pct('taxableAfter', 'Taxable yield after tax'), pct('combinedPct', 'Combined tax rate used'), txt('better', 'Comparison')],
      },
      answer: 'The taxable equivalent yield is what a taxable bond must pay to match a tax free one after tax. At a 24% federal and 5% state rate, a 3.5% bond free of both taxes equals a taxable yield of 3.5% / (1 - 0.29) = 4.93%. A 4.5% taxable bond keeps only 3.195% after tax, so the tax free bond pays more. If the bond is free of federal tax only, the equivalent is 4.68%.',
      method: [
        'TEY = tax free yield x k / (1 - federal rate - state rate), with k = 1 when the bond is free of both taxes and k = 1 - state rate when it is free of federal tax only.',
        'Taxable yield after tax = taxable yield x (1 - federal rate - state rate).',
      ],
      limits: [
        'Rates are simply added: the deduction of state tax from federal income, alternative minimum tax and surtaxes on investment income are not modelled.',
        'Enter your own marginal rates; the tool does not know any country’s tax rules.',
      ],
      examples: [
        { id: 'both', title: '3.5% tax free at 24% federal and 5% state', input: { yieldPct: 3.5, fedPct: 24, statePct: 5, exempt: 'both', taxablePct: 4.5 } },
        { id: 'federal', title: 'Out of state bond: free of federal tax only', input: { yieldPct: 3.5, fedPct: 24, statePct: 5, exempt: 'federal', taxablePct: 4.5 } },
        { id: 'high', title: 'Top bracket: 37% federal, 10% state', input: { yieldPct: 3, fedPct: 37, statePct: 10, exempt: 'both', taxablePct: 5 } },
      ],
      related: ['bond-yield-calculator', 'bond-price-calculator', 'apr-apy-calculator'],
    },
  ];
}

export const ART = {
  'price-to-earnings-ratio-calculator': ['what a share costs against its earnings', 'a clay share certificate on one pan of a balance and a small stack of clay coins on the other'],
  'price-to-book-ratio-calculator': ['market price against book value', 'a clay price tag leaning on a closed clay ledger book'],
  'price-to-cash-flow-calculator': ['price against the cash a business makes', 'a clay price tag beside a clay pipe pouring small clay coins'],
  'eps-calculator': ['profit shared out per share', 'a clay pie cut into equal slices, each slice holding one small clay coin'],
  'enterprise-value-calculator': ['the price of a whole business', 'a small clay factory on a plate with a clay coin stack and a clay loan note, a cash pile taken off'],
  'net-debt-calculator': ['debt minus cash', 'a tall clay stack of loan notes beside a shorter stack of clay coins, a gap marked between them'],
  'dividend-payout-ratio-calculator': ['earnings split between payout and reinvestment', 'a clay coin jar pouring part of its coins into a clay hand and keeping the rest'],
  'roic-calculator': ['return on the capital put in', 'a clay seed pot with a growing clay plant made of coins'],
  'debt-to-capital-ratio-calculator': ['borrowed and owned funding', 'a clay column split into a red debt block on top of a larger green equity block'],
  'retained-earnings-calculator': ['profit kept in the business', 'a clay piggy bank keeping most coins while a few roll out'],
  'goodwill-calculator': ['the price above the net assets', 'a clay shop on a scale with a clay heart shaped tag added to one side'],
  'discounted-cash-flow-calculator': ['future cash brought back to today', 'a row of clay coins getting smaller toward the front along a clay timeline'],
  'perpetuity-calculator': ['payments that never end', 'a clay coin rolling along an endless clay ribbon looping back'],
  'black-scholes-calculator': ['the price of an option', 'a clay ticket stub with a clay bell curve behind it and a clay calendar'],
  'value-at-risk-calculator': ['the loss at the edge of the curve', 'a clay bell curve with its left tail painted red and a small clay coin stack beside it'],
  'capm-calculator': ['return for market risk', 'a clay straight line rising from a small clay coin with dots placed along it'],
  'sharpe-ratio-calculator': ['return per unit of risk', 'a clay mountain path with a clay climber and a clay flag, a measuring stick beside it'],
  'stock-split-calculator': ['one share becoming several', 'a clay coin cut into three equal smaller coins on a clay board'],
  'expense-ratio-calculator': ['fees taken each year', 'a clay jar of coins with a tiny clay tap dripping coins out at the bottom'],
  'taxable-equivalent-yield-calculator': ['tax free against taxed income', 'two clay coin stacks, one with a clay tax bite taken out, the other whole'],
};
