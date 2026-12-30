// Family k1biz: tool definitions (owned by its builder).
//
// Business, work and economics: the unemployment rate, parking ratios,
// marginal cost, net operating working capital, churn, the economic order
// quantity, gross rating points, the marginal propensity to consume,
// receivables turnover, revenue growth, sales commission, the Herfindahl
// Hirschman index, occupancy, attrition, deadweight loss, economic profit,
// ending inventory, the Gini coefficient and website ad revenue. Ids use the
// QO prefix, batch 35. Every formula is a standard definition cited in the
// tool's sources (read on 19 December 2026); every price, rate and count is
// the reader's input. Money tools work in any currency. HOLD until the owner
// approves them. No research figures here (this repository is public).

import { schemaField as f } from '../../core.js';
import { KB_MONEY_MAX, KB_COUNT_MAX } from './engines.js';

// ---- Sources (read on 19 December 2026) -----------------------------------------------------
const OS_UNEMP = { name: 'OpenStax, Principles of Economics 3e, 21.1 How Economists Define and Compute Unemployment Rate (read on 19 December 2026)', url: 'https://openstax.org/books/principles-economics-3e/pages/21-1-how-economists-define-and-compute-unemployment-rate' };
const BLS_CPS = { name: 'US Bureau of Labor Statistics: Labor force statistics from the Current Population Survey, concepts and definitions (read on 19 December 2026)', url: 'https://www.bls.gov/cps/definitions.htm' };
const OS_COSTS = { name: 'OpenStax, Principles of Economics 3e, 7.3 Costs in the Short Run (marginal and average cost; read on 19 December 2026)', url: 'https://openstax.org/books/principles-economics-3e/pages/7-3-costs-in-the-short-run' };
const OS_WC = { name: 'OpenStax, Principles of Finance, 19.1 What Is Working Capital? (read on 19 December 2026)', url: 'https://openstax.org/books/principles-finance/pages/19-1-what-is-working-capital' };
const DAMODARAN = { name: 'Aswath Damodaran, NYU Stern: Damodaran Online, valuation notes (non cash working capital; read on 19 December 2026)', url: 'https://pages.stern.nyu.edu/~adamodar/' };
const OS_MKT_METRICS = { name: 'OpenStax, Principles of Marketing, 2.4 Marketing Plan Progress Using Metrics (customer retention rate; read on 19 December 2026)', url: 'https://openstax.org/books/principles-marketing/pages/2-4-marketing-plan-progress-using-metrics' };
const HARRIS = { name: 'Harris (1913), How Many Parts to Make at Once, reprinted in Operations Research 38(6): 947 to 950 (1990)', url: 'https://doi.org/10.1287/opre.38.6.947' };
const OS_INV = { name: 'OpenStax, Principles of Finance, 19.5 Inventory Management (economic order quantity; read on 19 December 2026)', url: 'https://openstax.org/books/principles-finance/pages/19-5-inventory-management' };
const OS_AD = { name: 'OpenStax, Principles of Marketing, 14.3 The Use of Metrics to Measure Advertising Campaign Effectiveness (ratings and impressions; read on 19 December 2026)', url: 'https://openstax.org/books/principles-marketing/pages/14-3-the-use-of-metrics-to-measure-advertising-campaign-effectiveness' };
const OS_KEYNES = { name: 'OpenStax, Principles of Economics 3e, Appendix D The Expenditure Output Model (marginal propensity to consume and save, the multiplier; read on 19 December 2026)', url: 'https://openstax.org/books/principles-economics-3e/pages/d-the-expenditure-output-model' };
const OS_EFF = { name: 'OpenStax, Principles of Finance, 6.2 Operating Efficiency Ratios (accounts receivable turnover and days sales outstanding; read on 19 December 2026)', url: 'https://openstax.org/books/principles-finance/pages/6-2-operating-efficiency-ratios' };
const OS_SALES = { name: 'OpenStax, Principles of Finance, 18.2 Forecasting Sales (growth rates of sales; read on 19 December 2026)', url: 'https://openstax.org/books/principles-finance/pages/18-2-forecasting-sales' };
const DOJ_HHI = { name: 'US Department of Justice, Antitrust Division: Herfindahl Hirschman Index (read on 19 December 2026)', url: 'https://www.justice.gov/atr/herfindahl-hirschman-index' };
const MERGER_2023 = { name: 'US Department of Justice and Federal Trade Commission: Merger Guidelines (18 December 2023), Guideline 1 and the structural presumptions (read on 19 December 2026)', url: 'https://www.justice.gov/atr/2023-merger-guidelines' };
const OS_MERGERS = { name: 'OpenStax, Principles of Economics 3e, 11.1 Corporate Mergers (concentration ratio and HHI; read on 19 December 2026)', url: 'https://openstax.org/books/principles-economics-3e/pages/11-1-corporate-mergers' };
const STR = { name: 'CoStar (STR): Glossary of hotel performance terms, occupancy, ADR and RevPAR (read on 19 December 2026)', url: 'https://www.costar.com/products/str-benchmark/resources/glossary' };
const BLS_JOLTS = { name: 'US Bureau of Labor Statistics: Job Openings and Labor Turnover Survey, definitions (separations and the separations rate; read on 19 December 2026)', url: 'https://www.bls.gov/jlt/jltdef.htm' };
const OS_EFFICIENCY = { name: 'OpenStax, Principles of Economics 3e, 3.5 Demand, Supply, and Efficiency (consumer and producer surplus, deadweight loss; read on 19 December 2026)', url: 'https://openstax.org/books/principles-economics-3e/pages/3-5-demand-supply-and-efficiency' };
const OS_INCIDENCE = { name: 'OpenStax, Principles of Economics 3e, 5.3 Elasticity and Pricing (tax incidence; read on 19 December 2026)', url: 'https://openstax.org/books/principles-economics-3e/pages/5-3-elasticity-and-pricing' };
const OS_PROFIT = { name: 'OpenStax, Principles of Economics 3e, 7.1 Explicit and Implicit Costs, and Accounting and Economic Profit (read on 19 December 2026)', url: 'https://openstax.org/books/principles-economics-3e/pages/7-1-explicit-and-implicit-costs-and-accounting-and-economic-profit' };
const OS_ENDINV = { name: 'OpenStax, Principles of Accounting, Volume 1, 10.2 Calculate the Cost of Goods Sold and Ending Inventory Using the Periodic Method (read on 19 December 2026)', url: 'https://openstax.org/books/principles-financial-accounting/pages/10-2-calculate-the-cost-of-goods-sold-and-ending-inventory-using-the-periodic-method' };
const IRS_538 = { name: 'IRS Publication 538, Accounting Periods and Methods: inventories and the retail method (read on 19 December 2026)', url: 'https://www.irs.gov/publications/p538' };
const OS_LORENZ = { name: 'OpenStax, Principles of Economics 3e, 15.4 Income Inequality: Measurement and Causes (Lorenz curve; read on 19 December 2026)', url: 'https://openstax.org/books/principles-economics-3e/pages/15-4-income-inequality-measurement-and-causes' };
const BEA_GINI = { name: 'US Bureau of Economic Analysis, Survey of Current Business (August 2025): Measuring Income Distribution, a Primer on the Gini Coefficient (read on 19 December 2026)', url: 'https://apps.bea.gov/scb/issues/2025/08-august/0825-gini-primer.htm' };
const ADSENSE_RPM = { name: 'Google AdSense Help: Page revenue per thousand impressions (RPM) (read on 19 December 2026)', url: 'https://support.google.com/adsense/answer/190515' };
const OS_ONLINE = { name: 'OpenStax, Principles of Marketing, 16.3 Metrics Used to Evaluate the Success of Online Marketing (impressions and click through rate; read on 19 December 2026)', url: 'https://openstax.org/books/principles-marketing/pages/16-3-metrics-used-to-evaluate-the-success-of-online-marketing' };

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const when = (field, ...values) => ({ showWhen: { field, in: values } });
const BASE = { status: 'HOLD', researchDecision: 'DISCOVERY_2026_12_19_J_MEASURED', riskClass: 'low', batch: 35, engineId: 'EVERYDAY', sourceIds: [], category: 'work', family: 'k1biz', cta: 'work', cta2: 'areas' };
const MONEYTOOL = { ...BASE, simulation: true };
const money = (path, label) => ({ path, format: 'money', label });
const signedMoney = (path, label) => ({ path, format: 'moneySigned', label });
const pct = (path, label) => ({ path, format: 'pct', label });
const n1 = (path, label) => ({ path, format: 'num1', label });
const n2 = (path, label) => ({ path, format: 'num2', label });
const n3 = (path, label) => ({ path, format: 'num3', label });
const int = (path, label) => ({ path, format: 'int', label });
const qty = (path, label) => ({ path, format: 'qty', label });
const txt = (path, label) => ({ path, format: 'text', label });
const amount = (name, label, def, o = {}) => f(name, 'number', { label, default: def, min: 0, max: KB_MONEY_MAX, ...o });
const count = (name, label, def, o = {}) => f(name, 'number', { label, default: def, min: 0, max: KB_COUNT_MAX, step: 1, ...o });
const rate = (name, label, def, min, max, o = {}) => f(name, 'number', { label, suffix: '%', default: def, min, max, step: 0.01, ...o });

export function TOOLS(currency) {
  return [
    // ---- 1. Unemployment rate ----------------------------------------------------------------
    {
      ...BASE, id: 'QO001', slug: 'unemployment-rate-calculator', fn: 'kbUnemployment', sources: [OS_UNEMP, BLS_CPS],
      name: 'Unemployment Rate Calculator', line: 'Unemployment rate, labour force participation rate and employment to population ratio',
      title: 'Unemployment Rate Calculator: Labour Force Participation | LIVDAR',
      description: 'Calculate the unemployment rate from the employed and unemployed, with the labour force, the labour force participation rate and the employment to population ratio.',
      h1: 'Unemployment rate calculator',
      intro: 'Enter the number of people employed and unemployed (without work, available and looking). Add the working age population to get the participation rate. Use the same unit for all, people or thousands.',
      inputs: [
        count('employed', 'Employed', 155000),
        count('unemployed', 'Unemployed (looking for work)', 6500),
        count('population', 'Working age population (0 to leave out)', 265000, { crossCheck: true, hint: 'Civilian population of working age outside institutions' }),
      ],
      output: {
        headline: pct('rate', 'Unemployment rate'),
        stats: [int('labourForce', 'Labour force (employed + unemployed)'), pct('lfprPct', 'Labour force participation rate'), pct('epopPct', 'Employment to population ratio'), int('notInLf', 'Not in the labour force')],
      },
      answer: 'Divide the unemployed by the labour force, the employed plus the unemployed. With 155,000 employed and 6,500 unemployed the labour force is 161,500 and the unemployment rate is 6,500 / 161,500 = 4.02%. Out of a working age population of 265,000, the participation rate is 60.94% and 58.49% are employed; 103,500 are outside the labour force.',
      method: [
        'Unemployment rate = unemployed / (employed + unemployed) x 100.',
        'Labour force participation rate = labour force / working age population x 100; employment to population ratio = employed / working age population x 100.',
      ],
      limits: [
        'People who have stopped looking for work are not counted as unemployed, so the rate can fall while fewer people work; read it with the participation rate.',
        'Official rates come from surveys with their own age limits and seasonal adjustment; use the published rate for official comparisons.',
      ],
      examples: [
        { id: 'country', title: '155,000 employed, 6,500 unemployed', input: { employed: 155000, unemployed: 6500, population: 265000 } },
        { id: 'town', title: 'A town: 4,600 employed, 240 unemployed', input: { employed: 4600, unemployed: 240, population: 7800 } },
        { id: 'rate', title: 'Rate only: 9,000 employed, 1,000 unemployed', input: { employed: 9000, unemployed: 1000, population: 0 } },
      ],
      related: ['percentage-calculator', 'gdp-calculator', 'attrition-rate-calculator', 'mpc-calculator'],
    },
    // ---- 2. Parking ratio --------------------------------------------------------------------
    {
      ...BASE, id: 'QO002', slug: 'parking-ratio-calculator', fn: 'kbParking', sources: [],
      name: 'Parking Ratio Calculator', line: 'Parking spaces per 1,000 ft² or per 100 m², or the spaces a ratio requires',
      title: 'Parking Ratio Calculator: Spaces per 1,000 sq ft | LIVDAR',
      description: 'Work out the parking ratio of a building as spaces per 1,000 square feet or per 100 m², or the number of spaces a required ratio gives for a floor area.',
      h1: 'Parking ratio calculator',
      intro: 'Pick whether you know the spaces and want the ratio, or know the ratio a code or tenant asks for and want the spaces. Enter the floor area on the basis the code or lease uses: gross, rentable or leasable.',
      inputs: [
        f('mode', 'select', { label: 'Find', default: 'ratio', options: opts([['ratio', 'The parking ratio of a building'], ['spaces', 'The spaces a required ratio needs']]) }),
        f('unit', 'select', { label: 'Area unit', default: 'ft', options: opts([['ft', 'Square feet (ratio per 1,000 ft²)'], ['m', 'Square metres (ratio per 100 m²)']]), presets: { ft: { area: 20000, target: 4 }, m: { area: 1860, target: 4.3 } } }),
        f('area', 'number', { label: 'Floor area', default: 20000, exclusiveMin: 0, max: 1e9 }),
        f('spaces', 'integer', { label: 'Parking spaces', default: 100, min: 1, max: 1e7, ...when('mode', 'ratio') }),
        f('target', 'number', { label: 'Required ratio (spaces per 1,000 ft² or per 100 m²)', default: 4, exclusiveMin: 0, max: 1000, step: 0.01, ...when('mode', 'spaces') }),
      ],
      output: {
        headline: qty('result', 'Result'),
        stats: [int('spaces', 'Parking spaces'), qty('ratioFt', 'Ratio per 1,000 ft²'), qty('ratioM', 'Ratio per 100 m²'), qty('areaPerSpace', 'Floor area per space')],
      },
      answer: 'Divide the spaces by the floor area and multiply by 1,000 square feet. A 20,000 ft² office building with 100 spaces has a ratio of 100 / 20,000 x 1,000 = 5 spaces per 1,000 ft², one space for every 200 ft², or 5.38 per 100 m². A 35,000 ft² building that must provide 3.5 spaces per 1,000 ft² needs 122.5, rounded up to 123 spaces.',
      method: [
        'Parking ratio = spaces / floor area x 1,000 (square feet) or x 100 (square metres); 1 ft² = 0.09290304 m², so a ratio per 1,000 ft² x 1.0764 is the ratio per 100 m².',
        'Spaces required = floor area / 1,000 ft² (or / 100 m²) x required ratio, rounded up to a whole space.',
      ],
      limits: [
        'Codes and leases use different floor area bases and may count accessible, compact or shared spaces differently; check the exact rule that applies.',
      ],
      examples: [
        { id: 'ratio', title: '100 spaces, 20,000 ft² office', input: { mode: 'ratio', unit: 'ft', area: 20000, spaces: 100 } },
        { id: 'spaces', title: '35,000 ft² at 3.5 per 1,000 ft²', input: { mode: 'spaces', unit: 'ft', area: 35000, target: 3.5 } },
        { id: 'metric', title: '60 spaces for 2,500 m²', input: { mode: 'ratio', unit: 'm', area: 2500, spaces: 60 } },
      ],
      related: ['floor-area-ratio-calculator', 'square-footage-calculator', 'commercial-lease-calculator'],
    },
    // ---- 3. Marginal cost --------------------------------------------------------------------
    {
      ...MONEYTOOL, id: 'QO003', slug: 'marginal-cost-calculator', fn: 'kbMarginalCost', sources: [OS_COSTS],
      name: 'Marginal Cost Calculator', line: 'The cost of each extra unit between two output levels, against the price',
      title: 'Marginal Cost Calculator: Cost of One More Unit | LIVDAR',
      description: 'Calculate marginal cost from the total cost at two output levels, with the average total cost at each and the margin each extra unit earns at your selling price.',
      h1: 'Marginal cost calculator',
      intro: 'Enter the quantity produced and the total cost at the current level, then at the new level. Add the selling price to see whether the extra units add to profit.',
      inputs: [
        count('q1', 'Quantity now', 1000),
        amount('cost1', 'Total cost now', 50000),
        count('q2', 'New quantity', 1200, { crossCheck: true }),
        amount('cost2', 'Total cost at the new quantity', 58000),
        amount('price', 'Selling price per unit (0 to leave out)', 45),
        currency(),
      ],
      output: {
        headline: money('mc', 'Marginal cost per unit'),
        stats: [int('dq', 'Extra units'), money('dc', 'Extra cost'), money('atc1', 'Average total cost now'), money('atc2', 'Average total cost at the new quantity'), signedMoney('marginPerUnit', 'Price minus marginal cost'), txt('reading', 'Reading')],
      },
      answer: 'Divide the change in total cost by the change in quantity. Going from 1,000 to 1,200 units raises the total cost from 50,000 to 58,000, so each of the 200 extra units costs 8,000 / 200 = 40. The average cost falls from 50 to 48.33, and at a price of 45 each extra unit adds 5 to profit.',
      method: [
        'Marginal cost = (total cost at the new quantity - total cost now) / (new quantity - quantity now).',
        'Average total cost = total cost / quantity; producing more adds to profit while the price is above the marginal cost.',
      ],
      limits: [
        'The result is the average extra cost over the step you enter; over a large step it hides changes in cost from unit to unit.',
      ],
      examples: [
        { id: 'basic', title: '1,000 to 1,200 units', input: { q1: 1000, cost1: 50000, q2: 1200, cost2: 58000, price: 45 } },
        { id: 'rising', title: 'Overtime pushes the cost up: 500 to 600 units', input: { q1: 500, cost1: 20000, q2: 600, cost2: 27500, price: 60 } },
      ],
      related: ['break-even-calculator', 'margin-calculator', 'economic-profit-calculator', 'eoq-calculator'],
    },
    // ---- 4. Net operating working capital ----------------------------------------------------
    {
      ...MONEYTOOL, id: 'QO004', slug: 'net-operating-working-capital-calculator', fn: 'kbNowc', sources: [OS_WC, DAMODARAN],
      name: 'Net Operating Working Capital Calculator', line: 'NOWC: operating current assets minus operating current liabilities',
      title: 'Net Operating Working Capital Calculator (NOWC) | LIVDAR',
      description: 'Calculate net operating working capital: current assets without cash minus current liabilities without short term debt, with net working capital and the current ratio.',
      h1: 'Net operating working capital (NOWC) calculator',
      intro: 'Enter the current assets and current liabilities from the balance sheet. Take out the cash and short term investments the business does not need to operate, and the notes payable and current part of long term debt, which are financing.',
      inputs: [
        amount('currentAssets', 'Current assets', 850000),
        amount('cash', 'Cash and short term investments', 120000, { crossCheck: true }),
        amount('currentLiabilities', 'Current liabilities', 600000),
        amount('shortDebt', 'Notes payable and current part of debt', 150000, { crossCheck: true }),
        amount('revenue', 'Revenue for the year (0 to leave out)', 3000000),
        currency(),
      ],
      output: {
        headline: signedMoney('nowc', 'Net operating working capital'),
        stats: [money('opAssets', 'Operating current assets'), money('opLiab', 'Operating current liabilities'), signedMoney('nwc', 'Net working capital (all current items)'), n2('currentRatio', 'Current ratio'), pct('pctOfRevenue', 'NOWC as a share of revenue')],
      },
      answer: 'Take cash out of the current assets and short term debt out of the current liabilities, then subtract. With 850,000 of current assets including 120,000 of cash, and 600,000 of current liabilities including 150,000 of short term debt, NOWC is 730,000 - 450,000 = 280,000, or 9.33% of 3,000,000 of revenue. Net working capital on all items is 250,000.',
      method: [
        'NOWC = (current assets - cash and short term investments) - (current liabilities - notes payable and current debt).',
        'Net working capital = current assets - current liabilities; current ratio = current assets / current liabilities.',
      ],
      limits: [
        'Some analysts keep the cash a business needs to operate in NOWC; take out only the excess cash if you know it.',
        'Working capital swings with the season; compare the same date each year or use averages.',
      ],
      examples: [
        { id: 'basic', title: 'Current assets 850,000, liabilities 600,000', input: { currentAssets: 850000, cash: 120000, currentLiabilities: 600000, shortDebt: 150000, revenue: 3000000 } },
        { id: 'negative', title: 'A retailer paid by customers before it pays suppliers', input: { currentAssets: 400000, cash: 50000, currentLiabilities: 520000, shortDebt: 20000, revenue: 2000000 } },
      ],
      related: ['financial-ratios-calculator', 'free-cash-flow-calculator', 'days-payable-outstanding-calculator', 'receivables-turnover-calculator'],
    },
    // ---- 5. Churn rate -----------------------------------------------------------------------
    {
      ...BASE, id: 'QO005', slug: 'churn-rate-calculator', fn: 'kbChurn', sources: [OS_MKT_METRICS],
      name: 'Churn Rate Calculator', line: 'Customer churn and retention rate, monthly and yearly',
      title: 'Churn Rate Calculator: Customer Churn and Retention | LIVDAR',
      description: 'Calculate the customer churn rate and the customer retention rate of a period, with net growth, the monthly and yearly churn and the average customer lifetime.',
      h1: 'Customer churn and retention rate calculator',
      intro: 'Enter the customers at the start of the period, those who left during it and the new customers gained, and the length of the period in months. Count subscribers, accounts or paying users the same way throughout.',
      inputs: [
        f('start', 'integer', { label: 'Customers at the start', default: 2000, min: 1, max: KB_COUNT_MAX }),
        f('lost', 'integer', { label: 'Customers lost in the period', default: 90, min: 0, max: KB_COUNT_MAX, crossCheck: true }),
        f('added', 'integer', { label: 'New customers in the period', default: 250, min: 0, max: KB_COUNT_MAX }),
        f('months', 'integer', { label: 'Length of the period in months', default: 1, min: 1, max: 120 }),
      ],
      output: {
        headline: pct('churnPct', 'Churn rate for the period'),
        stats: [pct('retentionPct', 'Customer retention rate'), int('end', 'Customers at the end'), pct('growthPct', 'Net customer growth'), pct('monthlyPct', 'Churn a month'), pct('yearlyPct', 'Churn a year at that pace'), n1('lifetimeMonths', 'Average customer lifetime (months)')],
      },
      answer: 'Divide the customers lost by the customers at the start. Starting a month with 2,000 customers and losing 90 is a churn rate of 4.5%; with 250 new customers you end at 2,160, so the retention rate is (2,160 - 250) / 2,000 = 95.5%. At 4.5% a month, 42.45% of customers leave in a year and the average customer stays 22.2 months.',
      method: [
        'Churn rate = customers lost / customers at the start x 100; customer retention rate = (customers at the end - new customers) / customers at the start x 100.',
        'Monthly churn from a longer period = 1 - (1 - churn)^(1 / months); yearly churn = 1 - (1 - monthly churn)^12; average lifetime = 1 / monthly churn.',
      ],
      limits: [
        'New customers who leave in the same period are often counted differently; keep one rule from period to period.',
        'Revenue churn can differ from customer churn when large and small customers leave at different rates.',
      ],
      examples: [
        { id: 'month', title: 'A month: 2,000 customers, 90 lost, 250 new', input: { start: 2000, lost: 90, added: 250, months: 1 } },
        { id: 'quarter', title: 'A quarter: 12,000 customers, 1,080 lost', input: { start: 12000, lost: 1080, added: 900, months: 3 } },
      ],
      related: ['cac-calculator', 'nps-calculator', 'attrition-rate-calculator', 'revenue-growth-calculator'],
    },
    // ---- 6. EOQ ------------------------------------------------------------------------------
    {
      ...MONEYTOOL, id: 'QO006', slug: 'eoq-calculator', fn: 'kbEoq', sources: [HARRIS, OS_INV],
      name: 'EOQ Calculator', line: 'Economic order quantity, ordering and holding cost and the reorder point',
      title: 'EOQ Calculator: Economic Order Quantity and Reorder Point | LIVDAR',
      description: 'Calculate the economic order quantity from yearly demand, the cost per order and the holding cost per unit, with orders a year, total stock cost and the reorder point.',
      h1: 'Economic order quantity (EOQ) calculator',
      intro: 'Enter the units you use or sell in a year, the fixed cost of placing one order and the cost of holding one unit in stock for a year. Add the supplier lead time and any safety stock for the reorder point.',
      inputs: [
        f('demand', 'number', { label: 'Demand a year (units)', default: 12000, exclusiveMin: 0, max: 1e12 }),
        amount('orderCost', 'Cost per order', 50, { exclusiveMin: 0, min: undefined, hint: 'Ordering, shipping and receiving costs that do not depend on the quantity' }),
        amount('holdingCost', 'Holding cost per unit a year', 2.4, { exclusiveMin: 0, min: undefined, hint: 'Storage, insurance and the cost of the money tied up' }),
        f('leadDays', 'number', { label: 'Lead time in days', default: 7, min: 0, max: 3650 }),
        f('workDays', 'integer', { label: 'Days the business sells or uses stock a year', default: 365, min: 1, max: 366 }),
        f('safety', 'number', { label: 'Safety stock (units)', default: 0, min: 0, max: 1e12 }),
        f('pack', 'number', { label: 'Pack or pallet size (0 for round sizes)', default: 0, min: 0, max: 1e12, advanced: true, hint: 'The table then shows multiples of this size around the EOQ' }),
        currency(),
      ],
      output: {
        headline: n1('eoq', 'Economic order quantity (units)'),
        stats: [int('eoqUnits', 'Order size, rounded'), n2('orders', 'Orders a year'), n1('daysBetween', 'Days between orders'), money('ordering', 'Ordering cost a year'), money('holding', 'Holding cost a year'), money('total', 'Total ordering and holding cost'), int('reorderPoint', 'Reorder point (units)'), n2('daily', 'Units used a day')],
        table: { path: 'rows', columns: [{ path: 'size', label: 'Order size', format: 'num2' }, { path: 'orders', label: 'Orders a year', format: 'num2' }, { path: 'ordering', label: 'Ordering cost', format: 'money' }, { path: 'holding', label: 'Holding cost', format: 'money' }, { path: 'total', label: 'Total cost', format: 'money' }, { path: 'extraPct', label: 'Above the lowest cost', format: 'pct' }] },
      },
      answer: 'The EOQ is the square root of 2 x demand x cost per order / holding cost. With 12,000 units a year, 50 per order and 2.40 to hold a unit for a year, EOQ = √(2 x 12,000 x 50 / 2.40) = 707.1 units, about 17 orders a year. Ordering and holding each cost 848.53, 1,697.06 in all. With a 7 day lead time, reorder at 231 units.',
      method: [
        'EOQ = √(2 D S / H), with D the yearly demand, S the cost per order and H the holding cost per unit a year (Harris, 1913).',
        'Orders a year = D / EOQ; yearly cost = D / Q x S + Q / 2 x H; reorder point = daily demand x lead time + safety stock, rounded up.',
        'The table applies the same yearly cost to round order sizes from half to twice the EOQ, or to multiples of your pack size, and compares each with the cost at the EOQ.',
      ],
      limits: [
        'The model assumes steady demand, a fixed lead time and no quantity discounts; with discounts compare the total cost at each price break.',
        'Round the EOQ to the pack or pallet size your supplier ships; the table shows that the total cost changes little near the optimum.',
      ],
      examples: [
        { id: 'basic', title: '12,000 units a year, 50 per order', input: { demand: 12000, orderCost: 50, holdingCost: 2.4, leadDays: 7, workDays: 365, safety: 0 } },
        { id: 'workdays', title: '5,000 units over 250 working days, 50 safety stock', input: { demand: 5000, orderCost: 120, holdingCost: 8, leadDays: 10, workDays: 250, safety: 50 } },
      ],
      related: ['lead-time-calculator', 'cogs-calculator', 'ending-inventory-calculator', 'marginal-cost-calculator'],
    },
    // ---- 7. GRP ------------------------------------------------------------------------------
    {
      ...MONEYTOOL, id: 'QO007', slug: 'grp-calculator', fn: 'kbGrp', sources: [OS_AD],
      name: 'GRP Calculator', line: 'Gross rating points from reach and frequency or from spot ratings, with CPP and CPM',
      title: 'GRP Calculator: Gross Rating Points, CPP and CPM | LIVDAR',
      description: 'Calculate gross rating points from reach and frequency or from the ratings of each spot, with the gross impressions, the cost per rating point and the cost per thousand.',
      h1: 'Gross rating points (GRP) calculator',
      intro: 'Enter the reach (share of the target audience that sees the ad at least once) and the average frequency, or list the rating of each spot. Add the size of the target audience and the campaign cost for the impressions, CPP and CPM.',
      inputs: [
        f('mode', 'select', { label: 'Work out GRP from', default: 'reach', options: opts([['reach', 'Reach and average frequency'], ['ratings', 'The rating of each spot']]) }),
        rate('reachPct', 'Reach (% of the target audience)', 60, 0, 100, when('mode', 'reach')),
        f('frequency', 'number', { label: 'Average frequency (times seen)', default: 3.5, min: 0, max: 1000, step: 0.1, ...when('mode', 'reach') }),
        f('ratings', 'text', { label: 'Ratings of the spots (%)', default: '8, 6.5, 12, 4, 9.5', maxLength: 5000, ...when('mode', 'ratings'), hint: 'One rating per spot, separated by commas' }),
        count('audience', 'Target audience (people)', 1000000),
        amount('cost', 'Campaign cost (0 to leave out)', 50000),
        currency(),
      ],
      output: {
        headline: n1('grp', 'Gross rating points (GRP)'),
        stats: [int('impressions', 'Gross impressions'), money('cpp', 'Cost per rating point (CPP)'), money('cpm', 'Cost per thousand impressions (CPM)'), int('spots', 'Spots'), n2('avgRating', 'Average rating per spot'), n2('frequency', 'Average frequency')],
      },
      answer: 'Multiply the reach in percent by the average frequency. A campaign that reaches 60% of its audience an average of 3.5 times delivers 60 x 3.5 = 210 GRP. For an audience of 1,000,000 that is 2,100,000 impressions; at a cost of 50,000 each rating point costs 238.10 and each thousand impressions 23.81. Five spots rated 8, 6.5, 12, 4 and 9.5 add up to 40 GRP.',
      method: [
        'GRP = reach (%) x average frequency = sum of the ratings of all spots; target rating points (TRP) are the same measure for a narrower target group.',
        'Gross impressions = GRP / 100 x target audience; CPP = cost / GRP; CPM = cost / impressions x 1,000.',
      ],
      limits: [
        'GRP counts the same person every time they see the ad, so 200 GRP can mean 100% reach twice or 20% reach ten times; look at reach and frequency too.',
        'Ratings come from the audience measurement firm of each medium; GRP from different media are not directly comparable.',
      ],
      examples: [
        { id: 'reach', title: '60% reach, 3.5 frequency, 50,000 cost', input: { mode: 'reach', reachPct: 60, frequency: 3.5, audience: 1000000, cost: 50000 } },
        { id: 'ratings', title: 'Five spots for a 2,500,000 audience', input: { mode: 'ratings', ratings: '8, 6.5, 12, 4, 9.5', audience: 2500000, cost: 30000 } },
      ],
      related: ['cpa-calculator', 'engagement-rate-calculator', 'website-ad-revenue-calculator'],
    },
    // ---- 8. MPC ------------------------------------------------------------------------------
    {
      ...MONEYTOOL, id: 'QO008', slug: 'mpc-calculator', fn: 'kbMpc', sources: [OS_KEYNES],
      name: 'MPC Calculator', line: 'Marginal propensity to consume and to save, APC and the spending multiplier',
      title: 'MPC Calculator: Marginal Propensity to Consume and MPS | LIVDAR',
      description: 'Calculate the marginal propensity to consume and to save from two levels of income and consumption, with the average propensities and the spending multiplier.',
      h1: 'Marginal propensity to consume (MPC) calculator',
      intro: 'Enter disposable income and consumer spending before and after a change, for a household or a whole economy. Income that is not spent counts as saving.',
      inputs: [
        amount('income1', 'Disposable income before', 50000, { exclusiveMin: 0, min: undefined }),
        amount('consumption1', 'Consumption before', 42000),
        amount('income2', 'Disposable income after', 55000, { exclusiveMin: 0, min: undefined, crossCheck: true }),
        amount('consumption2', 'Consumption after', 45500),
        currency(),
      ],
      output: {
        headline: n3('mpc', 'Marginal propensity to consume (MPC)'),
        stats: [n3('mps', 'Marginal propensity to save (MPS)'), n3('multiplier', 'Spending multiplier 1 / (1 - MPC)'), n3('apc1', 'Average propensity to consume before'), n3('apc2', 'Average propensity to consume after'), n3('aps2', 'Average propensity to save after'), money('dy', 'Change in income'), money('dc', 'Change in consumption')],
      },
      answer: 'Divide the change in consumption by the change in income. When income rises from 50,000 to 55,000 and spending from 42,000 to 45,500, MPC = 3,500 / 5,000 = 0.70 and MPS = 1 - 0.70 = 0.30. The simple multiplier is 1 / 0.30 = 3.33. On average 84% of income was spent before the rise and 82.7% after it.',
      method: [
        'MPC = change in consumption / change in income; MPS = change in saving / change in income = 1 - MPC.',
        'APC = consumption / income; APS = 1 - APC; simple spending multiplier = 1 / (1 - MPC) = 1 / MPS.',
      ],
      limits: [
        'The multiplier here ignores taxes and imports, which make the real multiplier smaller.',
        'An MPC of 1 or more (spending rising faster than income, as with borrowing) gives no multiplier.',
      ],
      examples: [
        { id: 'household', title: 'Income 50,000 to 55,000', input: { income1: 50000, consumption1: 42000, income2: 55000, consumption2: 45500 } },
        { id: 'economy', title: 'An economy: income 2,000 to 2,100 billion', input: { income1: 2000, consumption1: 1600, income2: 2100, consumption2: 1680 } },
      ],
      related: ['gdp-calculator', 'savings-rate-calculator', 'unemployment-rate-calculator', 'elasticity-calculator'],
    },
    // ---- 9. Receivables turnover -------------------------------------------------------------
    {
      ...MONEYTOOL, id: 'QO009', slug: 'receivables-turnover-calculator', fn: 'kbReceivables', sources: [OS_EFF],
      name: 'Receivables Turnover Calculator', line: 'Accounts receivable turnover and days sales outstanding (DSO)',
      title: 'Receivables Turnover Calculator: AR Turnover and DSO | LIVDAR',
      description: 'Calculate the accounts receivable turnover ratio from net credit sales and average receivables, with days sales outstanding and how far collections run past your terms.',
      h1: 'Accounts receivable turnover calculator',
      intro: 'Enter the net credit sales for the year and the accounts receivable at the start and the end of the year. Add your payment terms to see how collections compare.',
      inputs: [
        amount('creditSales', 'Net credit sales for the year', 1200000, { exclusiveMin: 0, min: undefined }),
        amount('arStart', 'Accounts receivable at the start', 140000),
        amount('arEnd', 'Accounts receivable at the end', 160000),
        f('basis', 'select', { label: 'Days in the year', default: '365', options: opts([['365', '365 days'], ['360', '360 days']]) }),
        f('terms', 'number', { label: 'Payment terms in days (0 to leave out)', default: 30, min: 0, max: 365 }),
        currency(),
      ],
      output: {
        headline: n2('turnover', 'Receivables turnover (times a year)'),
        stats: [n1('dso', 'Days sales outstanding (DSO)'), money('avgAr', 'Average accounts receivable'), n1('overTerms', 'Days beyond (+) or within (-) your terms'), money('salesPerDay', 'Credit sales a day')],
      },
      answer: 'Divide net credit sales by the average receivables. With 1,200,000 of credit sales and receivables of 140,000 at the start and 160,000 at the end, the average is 150,000 and the turnover is 8 times a year. Customers take 365 / 8 = 45.6 days to pay on average, 15.6 days more than 30 day terms.',
      method: [
        'Receivables turnover = net credit sales / average accounts receivable, with the average = (start + end) / 2.',
        'Days sales outstanding = days in the year / receivables turnover = average receivables / net credit sales x days.',
      ],
      limits: [
        'Use credit sales only: cash sales in the figure make collections look faster than they are.',
        'Two balance sheet dates can miss seasonal peaks; monthly averages give a truer picture.',
      ],
      examples: [
        { id: 'basic', title: 'Credit sales 1,200,000, receivables 140,000 to 160,000', input: { creditSales: 1200000, arStart: 140000, arEnd: 160000, basis: '365', terms: 30 } },
        { id: 'fast', title: 'Credit sales 4,800,000 on 45 day terms', input: { creditSales: 4800000, arStart: 390000, arEnd: 410000, basis: '360', terms: 45 } },
      ],
      related: ['days-payable-outstanding-calculator', 'financial-ratios-calculator', 'net-operating-working-capital-calculator'],
    },
    // ---- 10. Revenue growth ------------------------------------------------------------------
    {
      ...MONEYTOOL, id: 'QO010', slug: 'revenue-growth-calculator', fn: 'kbRevenueGrowth', sources: [OS_SALES],
      name: 'Revenue Growth Calculator', line: 'Growth period over period, week over week to year over year, and the compound rate',
      title: 'Revenue Growth Calculator: Period over Period and CAGR | LIVDAR',
      description: 'Calculate revenue growth from a series of weekly, monthly, quarterly or yearly figures: growth of each period, the latest change, total growth and the compound rate.',
      h1: 'Revenue growth rate calculator',
      intro: 'List the revenue of consecutive periods, oldest first, separated by commas, and say what one period is. Weekly figures give week over week growth, yearly figures year over year growth.',
      inputs: [
        f('values', 'text', { label: 'Revenue per period, oldest first', default: '1200000, 1350000, 1480000, 1720000', maxLength: 5000, hint: 'Use ; between numbers written with a decimal comma' }),
        f('period', 'select', { label: 'One period is', default: 'year', options: opts([['year', 'A year'], ['quarter', 'A quarter'], ['month', 'A month'], ['week', 'A week']]) }),
        currency(),
      ],
      output: {
        headline: pct('cagrPct', 'Compound growth per period'),
        stats: [pct('lastPct', 'Latest period over the one before'), pct('totalPct', 'Total growth, first to last'), pct('avgPct', 'Average of the period growth rates'), pct('yearlyPct', 'Compound growth turned into a year'), money('change', 'Change in revenue, first to last'), int('periods', 'Periods of growth')],
        chart: { label: 'Revenue against the compound growth path', path: 'rows', kind: 'line', x: { path: 'n', label: 'Period', format: 'int' }, series: [{ path: 'value', label: 'Revenue', format: 'money' }, { path: 'trend', label: 'At the compound growth rate', format: 'money' }] },
        table: { path: 'rows', columns: [{ path: 'n', label: 'Period', format: 'int' }, { path: 'value', label: 'Revenue', format: 'money' }, { path: 'growthPct', label: 'Growth (%)', format: 'num2' }] },
      },
      answer: 'Growth of a period is its revenue divided by the period before, minus 1. Revenue of 1,200,000, 1,350,000, 1,480,000 and 1,720,000 grew 12.5%, 9.63% and 16.22% a year. Over three years revenue rose 43.33%, a compound rate of (1,720,000 / 1,200,000)^(1/3) - 1 = 12.75% a year, slightly below the 12.78% simple average.',
      method: [
        'Period growth = revenue of the period / revenue of the period before - 1; total growth = last / first - 1.',
        'Compound growth (CAGR) = (last / first)^(1 / number of periods of growth) - 1; as a yearly rate, (1 + growth)^(periods in a year) - 1.',
        'The chart shows the revenue of each period against the path at the compound rate, first x (1 + CAGR)^k after k periods, which ends at the last value.',
      ],
      limits: [
        'Short periods are noisy: one holiday or launch week can swing week over week growth; a yearly rate from weekly data exaggerates a short burst.',
        'Values must be above zero; growth from zero or from a loss has no percentage.',
      ],
      examples: [
        { id: 'yoy', title: 'Four years of revenue', input: { values: '1200000, 1350000, 1480000, 1720000', period: 'year' } },
        { id: 'wow', title: 'Week over week: four weeks of sales', input: { values: '18400, 19150, 18900, 20300', period: 'week' } },
        { id: 'mom', title: 'Month over month with a dip', input: { values: '52000, 49500, 55800, 61200, 59900, 66400', period: 'month' } },
      ],
      related: ['percentage-calculator', 'roi-calculator', 'revenue-calculator', 'churn-rate-calculator'],
    },
    // ---- 11. Sales commission ----------------------------------------------------------------
    {
      ...MONEYTOOL, id: 'QO011', slug: 'sales-commission-calculator', fn: 'kbCommission', sources: [],
      name: 'Sales Commission Calculator', line: 'Flat or tiered commission, total pay and quota attainment',
      title: 'Sales Commission Calculator: Flat and Tiered Plans | LIVDAR',
      description: 'Work out sales commission at a flat rate or with a higher rate above a threshold, with the base pay, total earnings, the effective rate and attainment of the quota.',
      h1: 'Sales commission calculator',
      intro: 'Enter the sales of the period and the commission plan: one rate on everything, or a first rate up to a threshold and a second rate on the sales above it. Add the base pay and the quota if you have them.',
      inputs: [
        amount('sales', 'Sales in the period', 85000),
        f('plan', 'select', { label: 'Plan', default: 'tiered', options: opts([['flat', 'Flat rate on all sales'], ['tiered', 'Two tiers: a higher rate above a threshold']]) }),
        rate('ratePct', 'Commission rate (first tier)', 5, 0, 100),
        amount('threshold', 'Threshold where the second rate starts', 50000, when('plan', 'tiered')),
        rate('rate2Pct', 'Commission rate above the threshold', 8, 0, 100, when('plan', 'tiered')),
        amount('base', 'Base pay for the period', 3000),
        amount('quota', 'Sales quota (0 to leave out)', 100000),
        currency(),
      ],
      output: {
        headline: money('commission', 'Commission'),
        stats: [money('pay', 'Total pay (base + commission)'), pct('effectivePct', 'Effective commission rate'), pct('sharePct', 'Commission as a share of pay'), pct('attainmentPct', 'Quota attainment'), money('tier1', 'Commission on the first tier'), money('tier2', 'Commission above the threshold')],
      },
      answer: 'In a tiered plan each rate applies only to the sales in its band. On 85,000 of sales, 5% of the first 50,000 is 2,500 and 8% of the 35,000 above it is 2,800: a commission of 5,300, an effective rate of 6.24%. With 3,000 of base pay you earn 8,300, and the sales are 85% of a 100,000 quota.',
      method: [
        'Flat plan: commission = sales x rate. Tiered plan: commission = rate 1 x the sales up to the threshold + rate 2 x the sales above it.',
        'Effective rate = commission / sales; quota attainment = sales / quota; total pay = base pay + commission.',
      ],
      limits: [
        'Some plans pay the higher rate on all sales once the threshold is passed, or pay on gross margin instead of sales; check your plan.',
        'Draws, clawbacks for returns and accelerators above the quota are not modelled; tax is not taken off.',
      ],
      examples: [
        { id: 'tiered', title: '85,000 of sales, 5% then 8% above 50,000', input: { sales: 85000, plan: 'tiered', ratePct: 5, threshold: 50000, rate2Pct: 8, base: 3000, quota: 100000 } },
        { id: 'flat', title: '42,000 at a flat 10%, no base pay', input: { sales: 42000, plan: 'flat', ratePct: 10, base: 0, quota: 40000 } },
      ],
      related: ['real-estate-commission-calculator', 'pay-raise-calculator', 'take-home-pay-calculator', 'revenue-growth-calculator'],
    },
    // ---- 12. HHI -----------------------------------------------------------------------------
    {
      ...BASE, id: 'QO012', slug: 'hhi-calculator', fn: 'kbHhi', sources: [DOJ_HHI, MERGER_2023, OS_MERGERS],
      name: 'HHI Calculator', line: 'Herfindahl Hirschman index of market concentration, and the change from a merger',
      title: 'HHI Calculator: Herfindahl Hirschman Index and Mergers | LIVDAR',
      description: 'Calculate the Herfindahl Hirschman index from the market shares of the firms in a market, with the four firm ratio and the rise in HHI when two of the firms merge.',
      h1: 'Herfindahl Hirschman index (HHI) calculator',
      intro: 'List the market shares of the firms in percent, separated by commas. To test a merger, give the positions of the two merging firms in your list (1 for the first share, 2 for the second and so on).',
      inputs: [
        f('shares', 'text', { label: 'Market shares (%)', default: '30, 25, 20, 15, 10', maxLength: 5000, hint: 'The shares can add up to less than 100; firms left out are treated as very small' }),
        f('mergeA', 'integer', { label: 'Merging firm 1 (position in the list, 0 for none)', default: 3, min: 0, max: 500, crossCheck: true }),
        f('mergeB', 'integer', { label: 'Merging firm 2 (position in the list, 0 for none)', default: 4, min: 0, max: 500, crossCheck: true }),
      ],
      output: {
        headline: n1('hhi', 'HHI'),
        stats: [int('firms', 'Firms listed'), n2('total', 'Shares listed, total (%)'), pct('cr4', 'Four firm concentration ratio (CR4)'), n2('equivalent', 'Equivalent number of equal firms'), n1('delta', 'Rise in HHI from the merger'), n1('post', 'HHI after the merger'), pct('mergedShare', 'Share of the merged firm'), txt('reading', 'Reading')],
      },
      answer: 'Square each firm’s market share in percent and add the squares. Shares of 30, 25, 20, 15 and 10% give 900 + 625 + 400 + 225 + 100 = 2,250, a highly concentrated market. If the firms with 20% and 15% merge, the HHI rises by 2 x 20 x 15 = 600 to 2,850, and the merged firm holds 35%.',
      method: [
        'HHI = sum of (market share in %)², from near 0 for many tiny firms to 10,000 for a monopoly; the rise from a merger of firms with shares a and b is 2ab.',
        'The US agencies treat an HHI above 1,800 as highly concentrated; under the 2023 Merger Guidelines a merger that raises the HHI by more than 100 into that range, or creates a firm above 30% with such a rise, is presumed to lessen competition.',
      ],
      limits: [
        'The result depends on how the market is defined; the agencies define it product by product and region by region.',
        'A presumption is where a review starts, not its outcome; other markets use other thresholds.',
      ],
      examples: [
        { id: 'merger', title: 'Five firms, the third and fourth merge', input: { shares: '30, 25, 20, 15, 10', mergeA: 3, mergeB: 4 } },
        { id: 'fragmented', title: 'Ten firms with 74% of a fragmented market', input: { shares: '12, 10, 9, 8, 8, 7, 6, 5, 5, 4', mergeA: 0, mergeB: 0 } },
      ],
      related: ['gini-coefficient-calculator', 'percentage-calculator', 'sum-of-squares-calculator'],
    },
    // ---- 13. Occupancy rate ------------------------------------------------------------------
    {
      ...MONEYTOOL, id: 'QO013', slug: 'occupancy-rate-calculator', fn: 'kbOccupancy', sources: [STR],
      name: 'Occupancy Rate Calculator', line: 'Occupancy, ADR and RevPAR of a hotel, rental or building',
      title: 'Occupancy Rate Calculator: Occupancy, ADR and RevPAR | LIVDAR',
      description: 'Calculate the occupancy rate of a hotel, holiday let or rental building from the units and nights available and sold, with the average daily rate and RevPAR.',
      h1: 'Occupancy rate calculator',
      intro: 'Enter the rooms or units you have, the number of days in the period and the nights sold (occupied units for a rental building on one day). Add the room revenue for the average daily rate and the revenue per available room.',
      inputs: [
        f('units', 'integer', { label: 'Rooms or units', default: 120, min: 1, max: 1e7 }),
        f('days', 'integer', { label: 'Days in the period', default: 30, min: 1, max: 3660 }),
        f('sold', 'number', { label: 'Room nights sold (or units occupied)', default: 2700, min: 0, max: 1e10, step: 1, crossCheck: true }),
        amount('revenue', 'Room revenue for the period', 405000),
        currency(),
      ],
      output: {
        headline: pct('occupancyPct', 'Occupancy rate'),
        stats: [int('available', 'Room nights available'), int('vacant', 'Room nights unsold'), money('adr', 'Average daily rate (ADR)'), money('revpar', 'Revenue per available room (RevPAR)')],
      },
      answer: 'Divide the nights sold by the nights available. A 120 room hotel has 3,600 room nights in a 30 day month; selling 2,700 of them is 75% occupancy. 405,000 of room revenue is an average daily rate of 405,000 / 2,700 = 150 and a RevPAR of 405,000 / 3,600 = 112.50, which is also 75% x 150.',
      method: [
        'Occupancy = room nights sold / (rooms x days) x 100; for a rental building on one day, occupied units / total units x 100.',
        'ADR = room revenue / room nights sold; RevPAR = room revenue / room nights available = occupancy x ADR.',
      ],
      limits: [
        'Hotels may leave out rooms out of order and complimentary rooms; use the same rule as the figures you compare with.',
        'Physical occupancy of a building differs from economic occupancy, which counts the rent actually collected.',
      ],
      examples: [
        { id: 'hotel', title: '120 room hotel, 2,700 nights sold in 30 days', input: { units: 120, days: 30, sold: 2700, revenue: 405000 } },
        { id: 'holiday', title: 'One holiday let, 212 nights booked in a year', input: { units: 1, days: 365, sold: 212, revenue: 38160 } },
        { id: 'building', title: 'Apartment building: 37 of 40 units let', input: { units: 40, days: 1, sold: 37, revenue: 0 } },
      ],
      related: ['rental-yield-calculator', 'cap-rate-calculator', 'hotel-cost-calculator'],
    },
    // ---- 14. Attrition rate ------------------------------------------------------------------
    {
      ...BASE, id: 'QO014', slug: 'attrition-rate-calculator', fn: 'kbAttrition', sources: [BLS_JOLTS],
      name: 'Attrition Rate Calculator', line: 'Employee attrition (turnover) rate, voluntary and involuntary, and the yearly rate',
      title: 'Attrition Rate Calculator: Employee Turnover Rate | LIVDAR',
      description: 'Calculate the employee attrition rate from the leavers and the average headcount of a period, split into voluntary and involuntary leavers, with the yearly rate.',
      h1: 'Employee attrition rate calculator',
      intro: 'Enter the headcount at the start and the end of the period, the number of employees who left and how many of them left of their own choice. Give the length of the period in months for the yearly rate.',
      inputs: [
        count('startCount', 'Headcount at the start', 250),
        count('endCount', 'Headcount at the end', 262),
        count('leavers', 'Employees who left', 30),
        count('voluntary', 'Of them, left by their own choice', 21, { crossCheck: true }),
        f('months', 'integer', { label: 'Length of the period in months', default: 12, min: 1, max: 120 }),
      ],
      output: {
        headline: pct('ratePct', 'Attrition rate for the period'),
        stats: [n1('avgHeadcount', 'Average headcount'), pct('yearlyPct', 'Attrition a year at that pace'), pct('voluntaryPct', 'Voluntary attrition'), pct('involuntaryPct', 'Involuntary attrition'), int('hires', 'Hires in the period (implied)')],
      },
      answer: 'Divide the leavers by the average headcount. With 250 employees at the start of the year, 262 at the end and 30 leavers, the average headcount is 256 and the attrition rate is 30 / 256 = 11.72%. The 21 who resigned give 8.2% voluntary attrition and the other 9 give 3.52%; the company hired 42 people.',
      method: [
        'Attrition rate = leavers in the period / average headcount x 100, with the average headcount = (start + end) / 2, the separations rate of the BLS turnover survey.',
        'Yearly rate = rate for the period x 12 / months; hires = end headcount - start headcount + leavers.',
      ],
      limits: [
        'Decide whether retirements, transfers and the end of fixed term contracts count as leavers, and keep the rule from period to period.',
        'Scaling a short period to a year assumes the same pace all year; seasonal businesses should use a full year.',
      ],
      examples: [
        { id: 'year', title: 'A year: 250 to 262 staff, 30 leavers', input: { startCount: 250, endCount: 262, leavers: 30, voluntary: 21, months: 12 } },
        { id: 'month', title: 'A month: 80 to 78 staff, 3 leavers', input: { startCount: 80, endCount: 78, leavers: 3, voluntary: 2, months: 1 } },
      ],
      related: ['fte-calculator', 'churn-rate-calculator', 'labor-cost-calculator', 'unemployment-rate-calculator'],
    },
    // ---- 15. Deadweight loss -----------------------------------------------------------------
    {
      ...MONEYTOOL, id: 'QO015', slug: 'deadweight-loss-calculator', fn: 'kbDeadweight', sources: [OS_EFFICIENCY, OS_INCIDENCE],
      name: 'Deadweight Loss Calculator', line: 'Deadweight loss, tax revenue and tax incidence with straight line supply and demand',
      title: 'Deadweight Loss Calculator: Tax on Supply and Demand | LIVDAR',
      description: 'Calculate the deadweight loss of a per unit tax with straight line demand and supply: the new quantity, buyer and seller prices, tax revenue and who bears the tax.',
      h1: 'Deadweight loss calculator',
      intro: 'Describe demand as P = a - bQ and supply as P = c + dQ: a is the price at which buyers stop buying, c the price at which sellers start selling, b and d the slopes. Enter the tax per unit, or pick a price ceiling, a price floor or a subsidy, or work from the prices and quantities before and after.',
      // The chart's name for the moved supply, and its caption in the other modes.
      terms: {
        supplyTax: 'Supply with the tax', supplySubsidy: 'Supply with the subsidy',
        chartSubsidy: 'Supply and demand: surplus, cost of the subsidy and deadweight loss', chartControl: 'Supply and demand: surplus and deadweight loss',
      },
      inputs: [
        f('mode', 'select', { label: 'What changes the market', default: 'tax', options: opts([['tax', 'A tax per unit'], ['ceiling', 'A price ceiling (maximum price)'], ['floor', 'A price floor (minimum price)'], ['subsidy', 'A subsidy per unit'], ['change', 'Prices and quantities before and after']]) }),
        f('a', 'number', { label: 'Demand: price at zero quantity (a)', default: 100, exclusiveMin: 0, max: 1e9, ...when('mode', 'tax', 'ceiling', 'floor', 'subsidy') }),
        f('b', 'number', { label: 'Demand: slope (b)', default: 2, exclusiveMin: 0, max: 1e9, step: 0.0001, ...when('mode', 'tax', 'ceiling', 'floor', 'subsidy') }),
        f('c', 'number', { label: 'Supply: price at zero quantity (c)', default: 10, min: 0, max: 1e9, crossCheck: true, ...when('mode', 'tax', 'ceiling', 'floor', 'subsidy') }),
        f('d', 'number', { label: 'Supply: slope (d)', default: 1, exclusiveMin: 0, max: 1e9, step: 0.0001, ...when('mode', 'tax', 'ceiling', 'floor', 'subsidy') }),
        f('tax', 'number', { label: 'Tax per unit', default: 15, min: 0, max: 1e9, ...when('mode', 'tax') }),
        f('ceiling', 'number', { label: 'Price ceiling', default: 30, min: 0, max: 1e9, ...when('mode', 'ceiling') }),
        f('floor', 'number', { label: 'Price floor', default: 50, min: 0, max: 1e9, ...when('mode', 'floor') }),
        f('subsidy', 'number', { label: 'Subsidy per unit', default: 15, min: 0, max: 1e9, ...when('mode', 'subsidy') }),
        f('priceBefore', 'number', { label: 'Price before', default: 40, min: 0, max: 1e9, ...when('mode', 'change') }),
        f('qtyBefore', 'number', { label: 'Quantity before', default: 30, min: 0, max: 1e12, ...when('mode', 'change') }),
        f('priceAfter', 'number', { label: 'Price after', default: 50, min: 0, max: 1e9, ...when('mode', 'change') }),
        f('qtyAfter', 'number', { label: 'Quantity after', default: 25, min: 0, max: 1e12, ...when('mode', 'change') }),
        currency(),
      ],
      output: {
        headline: money('dwl', 'Deadweight loss'),
        stats: [
          n2('q0', 'Quantity without the tax'), money('p0', 'Price without the tax'), n2('qt', 'Quantity with the tax'), money('buyerPrice', 'Price buyers pay'), money('sellerPrice', 'Price sellers keep'), money('revenue', 'Tax revenue'), pct('buyerSharePct', 'Share of the tax borne by buyers'), money('surplusBefore', 'Consumer and producer surplus before'), money('surplusAfter', 'Consumer and producer surplus after'),
          n2('qMarket', 'Market quantity without the policy'), money('pMarket', 'Market price without the policy'), n2('qAfter', 'Quantity traded with the policy'), n2('shortage', 'Shortage at the ceiling'), n2('excess', 'Unsold surplus at the floor'), money('subsidyCost', 'Cost of the subsidy'), money('csAfter', 'Consumer surplus after'), money('psAfter', 'Producer surplus after'),
          money('priceChange', 'Change in price'), n2('quantityChange', 'Change in quantity'),
        ],
        chart: {
          label: 'Supply and demand: surplus, tax revenue and deadweight loss', labelPath: 'chartName', labelFormat: 'term', path: 'curves', kind: 'line',
          // Each area equals a figure of the result; the loss, in the strongest tone, is drawn last.
          fills: [
            { label: 'Consumer surplus', between: ['demand', { level: 'priceBuyers' }], to: 'qtyTraded', value: 'consumerSurplus', format: 'money', tone: 'blue' },
            { label: 'Producer surplus', between: [{ level: 'priceSellers' }, 'supply'], to: 'qtyTraded', value: 'producerSurplus', format: 'money', tone: 'amber' },
            { label: 'Tax revenue', between: [{ level: 'priceBuyers' }, { level: 'priceSellers' }], to: 'qtyTraded', value: 'revenue', format: 'money', tone: 'green' },
            { label: 'Cost of the subsidy', between: [{ level: 'priceSellers' }, { level: 'priceBuyers' }], to: 'qtyTraded', value: 'subsidyCost', format: 'money', tone: 'green' },
            { label: 'Deadweight loss', between: ['demand', 'supply'], from: 'dwlFrom', to: 'dwlTo', value: 'dwl', format: 'money', tone: 'red' },
          ],
          x: { path: 'q', label: 'Quantity', format: 'num2' },
          series: [{ path: 'demand', label: 'Demand', format: 'money' }, { path: 'supply', label: 'Supply', format: 'money' }, { path: 'shifted', label: 'Supply with the tax or subsidy', labelPath: 'shiftName', labelFormat: 'term', format: 'money' }],
          marks: [
            { path: 'markBefore', label: 'Before', format: 'num2' }, { path: 'markAfter', label: 'After', format: 'num2' },
            { axis: 'point', path: 'markBefore', yPath: 'priceMarket', label: 'Market price', show: 'y', valueOnly: true, yFormat: 'money' },
            { axis: 'point', path: 'markAfter', yPath: 'priceDemand', label: 'Demand price', show: 'y', valueOnly: true, yFormat: 'money' },
            { axis: 'point', path: 'markAfter', yPath: 'priceSupply', label: 'Supply price', show: 'y', valueOnly: true, yFormat: 'money' },
          ],
        },
      },
      answer: 'The deadweight loss is the triangle between supply and demand over the trades the tax prevents: half the tax times the drop in quantity. With demand P = 100 - 2Q and supply P = 10 + Q, the market trades 30 units at 40. A tax of 15 cuts this to 25 units: buyers pay 50, sellers keep 35, the tax raises 375 and the loss is 0.5 x 15 x 5 = 37.5.',
      method: [
        'Without the tax Q = (a - c) / (b + d) and P = a - bQ; with a tax t, Q = (a - c - t) / (b + d), buyers pay a - bQ and sellers keep that price - t.',
        'Deadweight loss = surplus before - (surplus after + tax revenue) = 0.5 x t x (Q without - Q with); buyers bear b / (b + d) of the tax.',
        'Price ceiling P below the market price: sellers offer Q = (P - c) / d and the loss is 0.5 x (a - bQ - P) x (Q without - Q). Price floor P above it: buyers take Q = (a - P) / b and the loss is 0.5 x (P - c - dQ) x (Q without - Q). Both are the triangles of OpenStax 3.5.',
        'Subsidy s per unit: Q = (a - c + s) / (b + d), sellers receive buyers\' price + s, the subsidy costs s x Q and the loss is 0.5 x s x (Q with - Q without), the part of the cost that adds no surplus. Before and after: deadweight loss = 0.5 x change in price x change in quantity. The chart draws demand, supply and, for a tax or a subsidy, the supply moved up by the tax or down by the subsidy, from a quantity of 0 to a little past the larger quantity. Shaded areas, up to the quantity traded: the consumer surplus between demand and the price buyers pay, the producer surplus between the price sellers keep and supply, and between those two prices the tax revenue or the cost of the subsidy; then the deadweight loss, darkest: the triangle between demand and supply from one quantity to the other. The areas are the figures in the results: under a tax both surpluses add up to the consumer and producer surplus after, and all four areas to the surplus before; under a subsidy, ceiling or floor each surplus is a figure of its own. A subsidy pays for the band between both prices, so its cost overlaps both surpluses and covers the loss. Under a price ceiling or floor both sides trade at the controlled price, so there is no revenue to shade, only both surpluses and the loss. Dashed lines mark the quantity before and after, and dots the market price and, at the quantity after, the prices on the demand and the supply line: the corners of the triangle. From prices and quantities before and after there are no lines to draw, so there is no chart.',
      ],
      limits: [
        'Real demand and supply curves are rarely straight lines; the result is a local estimate around the prices you know.',
        'If the tax is larger than a - c, trade stops and the whole surplus is lost.',
        'Under a price control the goods are taken to go to the buyers who value them most and come from the cheapest sellers; queues or unsold stock make the loss larger. The before and after triangle is exact when the price before equals the cost of supplying; with a tax, use the tax as the change in price.',
      ],
      examples: [
        { id: 'basic', title: 'Demand 100 - 2Q, supply 10 + Q, tax 15', input: { a: 100, b: 2, c: 10, d: 1, tax: 15 } },
        { id: 'even', title: 'Equal slopes: buyers and sellers share the tax', input: { a: 50, b: 0.5, c: 5, d: 0.5, tax: 6 } },
        { id: 'ceiling', title: 'Price ceiling of 30 on demand 100 - 2Q and supply 10 + Q', input: { mode: 'ceiling', a: 100, b: 2, c: 10, d: 1, ceiling: 30 } },
      ],
      related: ['consumer-surplus-calculator', 'elasticity-calculator', 'economic-profit-calculator'],
    },
    // ---- 16. Economic profit -----------------------------------------------------------------
    {
      ...MONEYTOOL, id: 'QO016', slug: 'economic-profit-calculator', fn: 'kbEconomicProfit', sources: [OS_PROFIT],
      name: 'Economic Profit Calculator', line: 'Accounting profit minus the implicit costs of your own time and money',
      title: 'Economic Profit Calculator: Accounting vs Economic Profit | LIVDAR',
      description: 'Work out economic profit: revenue minus explicit costs and the implicit costs of the salary and the return on your own money you give up, against accounting profit.',
      h1: 'Economic profit calculator',
      intro: 'Enter the revenue and the explicit costs you pay out. Then add the implicit costs: the salary you could earn elsewhere, the money you have in the business and the return it could earn, and any other opportunity cost.',
      inputs: [
        amount('revenue', 'Revenue', 250000),
        amount('explicit', 'Explicit costs (wages, rent, materials)', 180000),
        amount('salary', 'Salary you give up', 60000),
        amount('capital', 'Your own money in the business', 100000),
        rate('returnPct', 'Return it could earn elsewhere', 5, 0, 100),
        amount('other', 'Other implicit costs', 0, { hint: 'For example the rent you could get for your own premises' }),
        currency(),
      ],
      output: {
        headline: signedMoney('economic', 'Economic profit'),
        stats: [signedMoney('accounting', 'Accounting profit'), money('implicit', 'Implicit costs'), money('forgoneReturn', 'Return given up on your money'), txt('reading', 'Reading')],
      },
      answer: 'Take the explicit costs from the revenue for the accounting profit, then take off the implicit costs. A business with 250,000 of revenue and 180,000 of costs makes an accounting profit of 70,000. The owner gives up a 60,000 salary and 5% on 100,000 invested, 65,000 of implicit costs, so the economic profit is 5,000.',
      method: [
        'Accounting profit = revenue - explicit costs.',
        'Economic profit = accounting profit - implicit costs = revenue - explicit costs - (salary given up + return given up on own capital + other opportunity costs).',
      ],
      limits: [
        'Implicit costs are estimates of your next best alternative; a different job offer or investment changes the result.',
        'Taxes are not considered; compare after tax figures when the tax on the alternatives differs.',
      ],
      examples: [
        { id: 'basic', title: 'Revenue 250,000, costs 180,000', input: { revenue: 250000, explicit: 180000, salary: 60000, capital: 100000, returnPct: 5, other: 0 } },
        { id: 'negative', title: 'Profitable on paper, not in economic terms', input: { revenue: 120000, explicit: 70000, salary: 55000, capital: 40000, returnPct: 6, other: 0 } },
      ],
      related: ['opportunity-cost-calculator', 'roic-calculator', 'break-even-calculator', 'marginal-cost-calculator'],
    },
    // ---- 17. Ending inventory ----------------------------------------------------------------
    {
      ...MONEYTOOL, id: 'QO017', slug: 'ending-inventory-calculator', fn: 'kbEndingInventory', sources: [OS_ENDINV, IRS_538],
      name: 'Ending Inventory Calculator', line: 'Ending inventory from COGS, by the gross profit method or the retail method',
      title: 'Ending Inventory Calculator: Gross Profit and Retail Methods | LIVDAR',
      description: 'Calculate ending inventory from beginning inventory, purchases and cost of goods sold, or estimate it with the gross profit method or the retail inventory method.',
      h1: 'Ending inventory calculator',
      intro: 'Pick the method. With the cost of goods sold known, the basic formula gives ending inventory. Without a count, estimate it from sales and the usual gross margin, or from retail prices with the retail method.',
      inputs: [
        f('mode', 'select', { label: 'Method', default: 'basic', options: opts([['basic', 'Cost of goods sold known'], ['grossProfit', 'Gross profit method (estimate)'], ['retail', 'Retail inventory method (estimate)']]) }),
        amount('beginning', 'Beginning inventory at cost', 40000),
        amount('purchases', 'Net purchases at cost', 125000),
        amount('cogs', 'Cost of goods sold', 130000, { crossCheck: true, ...when('mode', 'basic') }),
        amount('netSales', 'Net sales', 200000, { crossCheck: true, ...when('mode', 'grossProfit', 'retail') }),
        rate('gmPct', 'Usual gross margin', 35, 0, 100, when('mode', 'grossProfit')),
        amount('begRetail', 'Beginning inventory at retail prices', 64000, when('mode', 'retail')),
        amount('purRetail', 'Purchases at retail prices', 186000, when('mode', 'retail')),
        currency(),
      ],
      output: {
        headline: money('ending', 'Ending inventory at cost'),
        stats: [money('available', 'Goods available for sale at cost'), money('cogs', 'Cost of goods sold (used or estimated)'), pct('ratioPct', 'Cost to retail ratio'), money('endingRetail', 'Ending inventory at retail prices'), n2('turnover', 'Inventory turnover (COGS / average inventory)')],
      },
      answer: 'Ending inventory is the goods available for sale minus the cost of the goods sold. With 40,000 of beginning inventory and 125,000 of purchases, 165,000 of goods were available; after 130,000 of cost of goods sold, 35,000 is left. The gross profit method gives the same 35,000 when 200,000 of sales carry a 35% margin, since the cost of those sales is 130,000.',
      method: [
        'Ending inventory = beginning inventory + net purchases - cost of goods sold (periodic method).',
        'Gross profit method: estimated COGS = net sales x (1 - gross margin). Retail method: cost to retail ratio = goods available at cost / at retail; ending inventory = (goods available at retail - net sales) x ratio.',
      ],
      limits: [
        'The two estimating methods are for interim reports and insurance claims; a physical count is still needed at year end.',
        'Markdowns, shrinkage and theft lower the real inventory; the estimate assumes the usual margin held in the period.',
      ],
      examples: [
        { id: 'basic', title: 'Beginning 40,000, purchases 125,000, COGS 130,000', input: { mode: 'basic', beginning: 40000, purchases: 125000, cogs: 130000 } },
        { id: 'gross', title: 'Gross profit method: sales 200,000 at 35% margin', input: { mode: 'grossProfit', beginning: 40000, purchases: 125000, netSales: 200000, gmPct: 35 } },
        { id: 'retail', title: 'Retail method: 250,000 of goods at retail', input: { mode: 'retail', beginning: 40000, purchases: 125000, netSales: 200000, begRetail: 64000, purRetail: 186000 } },
      ],
      related: ['cogs-calculator', 'eoq-calculator', 'financial-ratios-calculator'],
    },
    // ---- 18. Gini coefficient ----------------------------------------------------------------
    {
      ...BASE, id: 'QO018', slug: 'gini-coefficient-calculator', fn: 'kbGini', sources: [OS_LORENZ, BEA_GINI],
      name: 'Gini Coefficient Calculator', line: 'Gini coefficient of a list of incomes or values, with income shares',
      title: 'Gini Coefficient Calculator: Income Inequality | LIVDAR',
      description: 'Calculate the Gini coefficient of a list of incomes, wealth or any values, with the Gini index, the sample corrected value and the shares of the top 20% and bottom 40%.',
      h1: 'Gini coefficient calculator',
      intro: 'List the income (or wealth, sales or any non negative value) of each person, household or unit, separated by commas. The order does not matter.',
      inputs: [
        f('values', 'text', { label: 'Values, one per person or household', default: '12000, 18000, 25000, 32000, 41000, 55000, 70000, 95000, 140000, 250000', maxLength: 5000, hint: 'Use ; between numbers written with a decimal comma' }),
      ],
      output: {
        headline: n3('gini', 'Gini coefficient (0 to 1)'),
        stats: [n1('index', 'Gini index (0 to 100)'), n3('corrected', 'Sample corrected Gini, x n / (n - 1)'), n2('mean', 'Mean'), n2('median', 'Median'), pct('top20Pct', 'Share held by the top 20%'), pct('bottom40Pct', 'Share held by the bottom 40%'), int('count', 'Values')],
        chart: { label: 'Lorenz curve and the line of equality, the area between them shaded', path: 'curve', kind: 'line', fill: 'between', x: { path: 'share', label: 'Share of people', format: 'pct' }, y: { format: 'pct' }, series: [{ path: 'lorenz', label: 'Lorenz curve', format: 'pct' }, { path: 'equal', label: 'Line of equality', format: 'pct' }, { path: 'stem', label: 'Share held by the bottom 40%', format: 'pct' }] },
      },
      answer: 'The Gini coefficient is the average absolute difference between all pairs of values divided by twice the mean. For ten household incomes from 12,000 to 250,000, with a mean of 73,800, the Gini is 0.471, an index of 47.1. The top 20% of households hold 52.85% of the income and the bottom 40% hold 11.79%.',
      method: [
        'Gini = sum of |xi - xj| over all pairs / (2 x n² x mean) = 2 x sum of (i x x(i)) / (n x total) - (n + 1) / n, with the values sorted from smallest to largest.',
        'It equals twice the area between the line of equality and the Lorenz curve; the shares of the top 20% and bottom 40% are read from the Lorenz curve.',
        'The chart draws the Lorenz curve through each person against the line of equality, with a line from 0 up to the curve at 40% of the people for the share held by the bottom 40%. The area between the two curves is shaded: the Gini coefficient is that area divided by the whole triangle under the line of equality.',
      ],
      limits: [
        'A short list gives a rough figure: the largest possible Gini of n values is (n - 1) / n, which the corrected value adjusts for.',
        'Official Gini figures use household survey weights and income definitions (before or after taxes and transfers); compare like with like.',
      ],
      examples: [
        { id: 'incomes', title: 'Ten household incomes', input: { values: '12000, 18000, 25000, 32000, 41000, 55000, 70000, 95000, 140000, 250000' } },
        { id: 'equal', title: 'Almost equal salaries', input: { values: '41000, 42000, 43500, 44000, 45000, 46500' } },
      ],
      related: ['hhi-calculator', 'standard-deviation-calculator', 'coefficient-of-variation-calculator', 'percentile-calculator'],
    },
    // ---- 19. Website ad revenue --------------------------------------------------------------
    {
      ...MONEYTOOL, id: 'QO019', slug: 'website-ad-revenue-calculator', fn: 'kbAdRevenue', sources: [ADSENSE_RPM, OS_ONLINE],
      name: 'Website Ad Revenue Calculator', line: 'Display ad earnings from page views with RPM, cost per click or CPM',
      title: 'Website Ad Revenue Calculator: Page RPM, CPC and CPM | LIVDAR',
      description: 'Estimate the ad revenue of a website or blog from monthly page views and your page RPM, or from ad impressions with click through rate and cost per click, or CPM.',
      h1: 'Website ad revenue calculator',
      intro: 'Enter your monthly page views and either the page RPM from your ad network report, or the ads per page with the click through rate and cost per click, or the CPM. Set the share you keep if the network reports gross figures.',
      inputs: [
        f('mode', 'select', { label: 'Estimate from', default: 'rpm', options: opts([['rpm', 'Page RPM (earnings per 1,000 page views)'], ['cpc', 'Clicks: click through rate and cost per click'], ['cpm', 'Impressions: CPM (per 1,000 ad impressions)']]) }),
        count('pageviews', 'Page views a month', 150000),
        f('rpm', 'number', { label: 'Page RPM', default: 8, min: 0, max: 1e6, step: 0.01, ...when('mode', 'rpm') }),
        f('adsPerPage', 'number', { label: 'Ads per page', default: 3, min: 0, max: 100, step: 1, ...when('mode', 'cpc', 'cpm') }),
        rate('ctrPct', 'Click through rate per ad impression', 0.8, 0, 100, when('mode', 'cpc')),
        f('costPerClick', 'number', { label: 'Cost per click (your earnings per click)', default: 0.45, min: 0, max: 1e6, step: 0.01, ...when('mode', 'cpc') }),
        f('cpm', 'number', { label: 'CPM (earnings per 1,000 ad impressions)', default: 1.5, min: 0, max: 1e6, step: 0.01, ...when('mode', 'cpm') }),
        rate('sharePct', 'Share you keep', 100, 0, 100, { hint: '100 when the figures are already your earnings' }),
        amount('target', 'Monthly income goal (0 to leave out)', 1000),
        currency(),
      ],
      output: {
        headline: money('monthly', 'Ad revenue a month'),
        stats: [money('daily', 'A day'), money('yearly', 'A year'), money('pageRpm', 'Page RPM'), int('impressions', 'Ad impressions a month'), int('clicks', 'Clicks a month'), int('neededPageviews', 'Page views a month for the income goal')],
      },
      answer: 'Divide the page views by 1,000 and multiply by the page RPM. A site with 150,000 page views a month at an RPM of 8 earns 150 x 8 = 1,200 a month, 14,400 a year, and needs 125,000 page views for 1,000 a month. With 3 ads a page, a 0.8% click rate and 0.45 a click, the same traffic earns 1,620 a month.',
      method: [
        'Earnings = page views / 1,000 x page RPM; page RPM = earnings / page views x 1,000.',
        'From clicks: ad impressions = page views x ads per page; earnings = impressions x click through rate x cost per click. From CPM: earnings = impressions / 1,000 x CPM. Both are then multiplied by the share you keep.',
      ],
      limits: [
        'RPM, click rates and prices change with the season, the country of your visitors and the topic; use your own recent reports.',
        'Ad blockers, invalid clicks and unfilled ad space lower real earnings below the estimate.',
      ],
      examples: [
        { id: 'rpm', title: '150,000 page views at an RPM of 8', input: { mode: 'rpm', pageviews: 150000, rpm: 8, sharePct: 100, target: 1000 } },
        { id: 'cpc', title: 'Clicks: 3 ads, 0.8% CTR, 0.45 a click', input: { mode: 'cpc', pageviews: 150000, adsPerPage: 3, ctrPct: 0.8, costPerClick: 0.45, sharePct: 100, target: 1000 } },
        { id: 'cpm', title: 'Impressions: 40,000 views, 4 ads, CPM 2.20', input: { mode: 'cpm', pageviews: 40000, adsPerPage: 4, cpm: 2.2, sharePct: 100, target: 500 } },
      ],
      related: ['streaming-royalties-calculator', 'cpa-calculator', 'engagement-rate-calculator', 'grp-calculator'],
    },
  ];
}

export const ART = {
  'unemployment-rate-calculator': ['people working and looking for work', 'a row of small clay figures, most holding clay briefcases, a few holding clay magnifying glasses'],
  'parking-ratio-calculator': ['parking spaces for a building', 'a clay office block beside a clay car park with neat rows of small clay cars'],
  'marginal-cost-calculator': ['the cost of one more unit', 'a clay production line with one extra clay box at the end and a clay coin beside it'],
  'net-operating-working-capital-calculator': ['money tied up in daily operations', 'two clay trays, one with stock and invoices, one with bills, a balance between them'],
  'churn-rate-calculator': ['customers leaving and staying', 'a clay revolving door with small clay figures walking in and a few walking out'],
  'eoq-calculator': ['the best order size', 'a clay stack of boxes on a pallet with a clay calendar and a clay truck'],
  'grp-calculator': ['how many times an ad is seen', 'a clay television and a clay billboard with small clay eyes looking at them'],
  'mpc-calculator': ['spending part of extra income', 'a clay wallet splitting coins into a clay shopping bag and a clay piggy bank'],
  'receivables-turnover-calculator': ['customers paying their invoices', 'a clay stack of invoices with a clay clock and clay coins flowing back'],
  'revenue-growth-calculator': ['sales growing period after period', 'a clay bar chart with rising bars and a clay arrow above them'],
  'sales-commission-calculator': ['earnings from sales', 'a clay handshake over a clay price tag with a few clay coins set aside'],
  'hhi-calculator': ['market shares of firms', 'a clay pie cut into slices of very different sizes'],
  'occupancy-rate-calculator': ['rooms filled in a hotel', 'a clay hotel facade with most windows lit and a few dark'],
  'attrition-rate-calculator': ['employees leaving a team', 'a clay office door with a small clay figure leaving carrying a clay box'],
  'deadweight-loss-calculator': ['trade lost to a tax', 'two crossing clay lines with a small clay triangle cut out between them'],
  'economic-profit-calculator': ['profit after the cost of your own time and money', 'a clay coin stack with a clay clock and a clay piggy bank taken away from it'],
  'ending-inventory-calculator': ['stock left on the shelves', 'clay warehouse shelves with some clay boxes left and a clay clipboard'],
  'gini-coefficient-calculator': ['how evenly income is shared', 'a curved clay ramp below a straight clay diagonal with small clay coins along it'],
  'website-ad-revenue-calculator': ['money from ads on a website', 'a clay laptop showing a clay page with small clay ad boxes and clay coins beside it'],
};
