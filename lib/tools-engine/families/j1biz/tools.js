// Family j1biz: tool definitions (owned by its builder).
//
// Business operations, marketing, workforce and economics: Net Promoter Score,
// workplace injury rates (TRIR), FTE, man hours, labor cost, billable hours,
// burn rate, CAC, CPA, COGS, days payable outstanding, the insurance loss
// ratio, consumer surplus and comparative advantage, plus the bond order of a
// diatomic molecule. Ids use the QC prefix. Every formula is a standard
// definition, cited in each tool's sources (read on 19 December 2026); every
// figure is the reader's input. HOLD until the owner approves them. No
// research figures here (this repository is public).

import { schemaField as f } from '../../core.js';
import { QC_MONEY_MAX, QC_COUNT_MAX } from './engines.js';

// ---- Sources (read on 19 December 2026) ------------------------------------------------------
const HBR_NPS = { name: 'Reichheld (2003), The One Number You Need to Grow, Harvard Business Review, December 2003 (read on 19 December 2026)', url: 'https://hbr.org/2003/12/the-one-number-you-need-to-grow' };
const BLS_RATES = { name: 'US Bureau of Labor Statistics: How to compute nonfatal incidence rates (N = 200,000 hours; read on 19 December 2026)', url: 'https://www.bls.gov/iif/overview/compute-nonfatal-incidence-rates.htm' };
const OSHA_1904 = { name: '29 CFR Part 1904, Recording and reporting occupational injuries and illnesses (recordable cases and days away, restricted or transferred; read on 19 December 2026)', url: 'https://www.ecfr.gov/current/title-29/subtitle-B/chapter-XVII/part-1904' };
const GADS_CPA = { name: 'Google Ads Help: About Target CPA bidding (cost per action, the average cost of a conversion; read on 19 December 2026)', url: 'https://support.google.com/google-ads/answer/2471188' };
const GUPTA_2004 = { name: 'Gupta, Lehmann and Stuart (2004), Valuing Customers, Journal of Marketing Research 41(1): 7 to 18 (customer lifetime value from margin and retention)', url: 'https://doi.org/10.1509/jmkr.41.1.7.25084' };
const OS_INV = { name: 'OpenStax, Principles of Accounting, Volume 1, 10.1 Describe and Demonstrate the Basic Inventory Valuation Methods and Their Cost Flow Assumptions (read on 19 December 2026)', url: 'https://openstax.org/books/principles-financial-accounting/pages/10-1-describe-and-demonstrate-the-basic-inventory-valuation-methods-and-their-cost-flow-assumptions' };
const OS_EFF = { name: 'OpenStax, Principles of Finance, 6.2 Operating Efficiency Ratios (inventory, receivables and payables in days; read on 19 December 2026)', url: 'https://openstax.org/books/principles-finance/pages/6-2-operating-efficiency-ratios' };
const NAIC = { name: 'NAIC, Glossary of insurance terms: loss ratio, expense ratio and combined ratio (read on 19 December 2026)', url: 'https://content.naic.org/glossary-insurance-terms' };
const OS_SURPLUS = { name: 'OpenStax, Principles of Economics 3e, 3.5 Demand, Supply, and Efficiency (consumer and producer surplus; read on 19 December 2026)', url: 'https://openstax.org/books/principles-economics-3e/pages/3-5-demand-supply-and-efficiency' };
const OS_TRADE = { name: 'OpenStax, Principles of Economics 3e, 33.1 Absolute and Comparative Advantage (read on 19 December 2026)', url: 'https://openstax.org/books/principles-economics-3e/pages/33-1-absolute-and-comparative-advantage' };
const OS_MO = { name: 'OpenStax, Chemistry 2e, 8.4 Molecular Orbital Theory (bond order and the orbital order of diatomic molecules; read on 19 December 2026)', url: 'https://openstax.org/books/chemistry-2e/pages/8-4-molecular-orbital-theory' };

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const when = (field, ...values) => ({ showWhen: { field, in: values } });
const BASE = { status: 'HOLD', researchDecision: 'DISCOVERY_2026_12_19_J_MEASURED', riskClass: 'low', batch: 31, engineId: 'EVERYDAY', sourceIds: [], cta: 'work', cta2: 'areas' };
const BIZ = { ...BASE, category: 'work', family: 'bizcalc', simulation: true };
const PEOPLE = { ...BASE, category: 'work', family: 'pay' };
const SCIENCE = { ...BASE, category: 'everyday', family: 'science' };
const money = (path, label) => ({ path, format: 'money', label });
const pct = (path, label) => ({ path, format: 'pct', label });
const n1 = (path, label) => ({ path, format: 'num1', label });
const n2 = (path, label) => ({ path, format: 'num2', label });
const int = (path, label) => ({ path, format: 'int', label });
const txt = (path, label) => ({ path, format: 'text', label });
const amount = (name, label, def, o = {}) => f(name, 'number', { label, default: def, min: 0, max: QC_MONEY_MAX, ...o });
const count = (name, label, def, o = {}) => f(name, 'integer', { label, default: def, min: 0, max: QC_COUNT_MAX, ...o });

export function TOOLS(currency) {
  return [
    // ---- 1. NPS ------------------------------------------------------------------------------------
    {
      ...BASE, category: 'work', family: 'bizcalc', id: 'QC001', slug: 'nps-calculator', fn: 'qcNps', sources: [HBR_NPS],
      name: 'NPS Calculator', line: 'Net Promoter Score from promoters, passives and detractors',
      title: 'NPS Calculator: Net Promoter Score from Survey Answers | LIVDAR',
      description: 'Calculate your Net Promoter Score from the number of promoters, passives and detractors in a survey, with each share and the promoters needed to reach a target.',
      h1: 'Net Promoter Score (NPS) calculator',
      intro: 'Count the answers to “How likely are you to recommend us?” on the 0 to 10 scale: 9 and 10 are promoters, 7 and 8 passives, 0 to 6 detractors. Set a target score to see how far you are from it.',
      inputs: [
        count('promoters', 'Promoters (9 or 10)', 120),
        count('passives', 'Passives (7 or 8)', 50),
        count('detractors', 'Detractors (0 to 6)', 30),
        f('targetNps', 'number', { label: 'Target NPS', default: 50, min: -100, max: 99, step: 1 }),
      ],
      output: {
        headline: n1('nps', 'Net Promoter Score'),
        stats: [pct('promotersPct', 'Promoters'), pct('passivesPct', 'Passives'), pct('detractorsPct', 'Detractors'), int('responses', 'Answers'), int('extraPromoters', 'Extra promoters needed for the target')],
      },
      answer: 'NPS is the percentage of promoters minus the percentage of detractors. With 120 promoters, 50 passives and 30 detractors out of 200 answers, 60% are promoters and 15% detractors, so the NPS is 60 - 15 = 45. Passives count in the total but not in the score. To reach 50 you would need 20 more promoters among new answers.',
      method: [
        'NPS = promoters / answers x 100 - detractors / answers x 100, a whole score from -100 to 100 (Reichheld 2003).',
        'Extra promoters x for a target T: (P + x - D) / (N + x) = T / 100, so x = (T N / 100 - P + D) / (1 - T / 100), rounded up.',
      ],
      limits: [
        'A small number of answers gives a score that moves a lot from one survey to the next; compare scores from the same question, scale and kind of customer.',
      ],
      examples: [
        { id: 'basic', title: '120 promoters, 50 passives, 30 detractors', input: { promoters: 120, passives: 50, detractors: 30, targetNps: 50 } },
        { id: 'negative', title: 'More detractors than promoters', input: { promoters: 40, passives: 70, detractors: 90, targetNps: 0 } },
      ],
      related: ['percentage-calculator', 'cac-calculator', 'average-calculator'],
    },
    // ---- 2. TRIR -----------------------------------------------------------------------------------
    {
      ...PEOPLE, id: 'QC002', slug: 'trir-calculator', fn: 'qcTrir', sources: [BLS_RATES, OSHA_1904],
      name: 'TRIR Calculator', line: 'Total recordable incident rate, DART and lost time rates',
      title: 'TRIR Calculator: Total Recordable Incident Rate | LIVDAR',
      description: 'Calculate the total recordable incident rate (TRIR) of a workplace from recordable cases and hours worked, with the DART rate and the lost time rate per 200,000 hours.',
      h1: 'Total recordable incident rate (TRIR) calculator',
      intro: 'Enter the recordable injury and illness cases in the period, the cases with days away, restricted work or a job transfer (DART), the cases with days away from work, and the total hours worked by all employees.',
      inputs: [
        count('recordable', 'Recordable cases', 6),
        count('dart', 'DART cases (days away, restricted or transferred)', 3),
        count('lostTime', 'Cases with days away from work', 2),
        f('hours', 'number', { label: 'Hours worked by all employees', default: 480000, exclusiveMin: 0, max: 1e12, step: 1 }),
      ],
      output: {
        headline: n2('trir', 'TRIR (per 200,000 hours)'),
        stats: [n2('dartRate', 'DART rate'), n2('ltir', 'Lost time incident rate'), n2('perMillion', 'Recordable cases per million hours'), n1('employees', 'Full time workers these hours represent (2,000 hours each)')],
      },
      answer: 'TRIR scales the recordable cases to 200,000 hours, which is 100 full time workers for a year. A site with 6 recordable cases in 480,000 hours worked has a TRIR of 6 x 200,000 / 480,000 = 2.50. Its 3 DART cases give a DART rate of 1.25 and its 2 days away cases a lost time rate of 0.83.',
      method: [
        'Incidence rate = number of cases x 200,000 / total hours worked by all employees in the period (BLS); 200,000 = 100 employees x 40 hours x 50 weeks.',
        'Which cases are recordable, and which count as DART, is set by the OSHA recordkeeping rule (29 CFR 1904).',
      ],
      limits: [
        'Count the hours actually worked, not paid leave; compare with the rates of your industry for the same year from the BLS survey.',
      ],
      examples: [
        { id: 'site', title: '6 cases in 480,000 hours', input: { recordable: 6, dart: 3, lostTime: 2, hours: 480000 } },
        { id: 'small', title: 'A 25 person firm: 1 case in 52,000 hours', input: { recordable: 1, dart: 1, lostTime: 0, hours: 52000 } },
      ],
      related: ['fte-calculator', 'man-hours-calculator', 'work-hours-calculator'],
    },
    // ---- 3. FTE -------------------------------------------------------------------------------------
    {
      ...PEOPLE, id: 'QC003', slug: 'fte-calculator', fn: 'qcFte', sources: [BLS_RATES],
      name: 'FTE Calculator', line: 'Full time equivalents from the hours your staff work',
      title: 'FTE Calculator: Full Time Equivalent Employees | LIVDAR',
      description: 'Convert full time and part time staff into full time equivalents (FTE) from the hours each group works a week and the hours of one full time employee.',
      h1: 'Full time equivalent (FTE) calculator',
      intro: 'Add each group of staff with the number of people and the hours each works a week, and enter the weekly hours that count as full time in your organisation.',
      inputs: [
        f('groups', 'list', {
          label: 'Staff groups', minItems: 1, maxItems: 20,
          default: [{ people: 10, hours: 40 }, { people: 6, hours: 20 }, { people: 4, hours: 10 }],
          item: [
            f('people', 'integer', { label: 'People', min: 0, max: 1e6, default: 1 }),
            f('hours', 'number', { label: 'Hours each a week', min: 0, max: 168, default: 40, step: 0.5 }),
          ],
        }),
        f('fullTime', 'number', { label: 'Full time hours a week', default: 40, exclusiveMin: 0, max: 168, step: 0.5, hint: 'Your organisation’s definition' }),
      ],
      output: {
        headline: n2('fte', 'Full time equivalents (FTE)'),
        stats: [int('headcount', 'Headcount'), n2('hours', 'Hours worked a week'), n2('perPerson', 'Average FTE per person'), n2('gap', 'Headcount minus FTE')],
        table: { path: 'rows', columns: [{ path: 'group', label: 'Group', format: 'int' }, { path: 'people', label: 'People', format: 'int' }, { path: 'hours', label: 'Hours each', format: 'num2' }, { path: 'totalHours', label: 'Hours in all', format: 'num2' }, { path: 'fte', label: 'FTE', format: 'num2' }] },
      },
      answer: 'FTE turns hours into full time workers. Ten people on 40 hours, six on 20 and four on 10 work 400 + 120 + 40 = 560 hours a week. At 40 hours for one full time employee that is 560 / 40 = 14 FTE, although the headcount is 20. With a 37.5 hour full time week the same staff are 14.93 FTE.',
      method: [
        'FTE = total hours worked a week by all staff / hours of one full time employee a week.',
        'For a year, use yearly hours on both sides (for example 2,080 hours = 40 hours x 52 weeks).',
      ],
      limits: [
        'Laws and programmes use their own FTE definitions (for example 30 hours a week for some US health coverage rules); use the one that applies to your purpose.',
      ],
      examples: [
        { id: 'mixed', title: '10 full time, 6 half time, 4 on 10 hours', input: { groups: [{ people: 10, hours: 40 }, { people: 6, hours: 20 }, { people: 4, hours: 10 }], fullTime: 40 } },
        { id: 'uk', title: '37.5 hour week: 8 full time and 5 on 15 hours', input: { groups: [{ people: 8, hours: 37.5 }, { people: 5, hours: 15 }], fullTime: 37.5 } },
      ],
      related: ['part-time-salary-calculator', 'man-hours-calculator', 'labor-cost-calculator'],
    },
    // ---- 4. Man hours --------------------------------------------------------------------------------
    {
      ...PEOPLE, simulation: true, id: 'QC004', slug: 'man-hours-calculator', fn: 'qcManHours', sources: [],
      name: 'Man Hours Calculator', line: 'Total labour hours, the days a job takes or the crew it needs',
      title: 'Man Hours Calculator: Labour Hours, Days and Crew Size | LIVDAR',
      description: 'Work out the man hours of a job from the workers, hours a day and days, or the days or crew size a job of known man hours needs, with the labour cost at your rate.',
      h1: 'Man hours calculator',
      intro: 'Choose what to find. Enter the crew size, the hours each works a day and the days, or the man hours the job needs. Add an hourly rate for the labour cost.',
      inputs: [
        f('find', 'select', { label: 'Find', default: 'total', options: opts([['total', 'Man hours from crew and days'], ['days', 'Days from man hours and crew'], ['workers', 'Crew size from man hours and days']]) }),
        f('workers', 'number', { label: 'Workers', default: 8, exclusiveMin: 0, max: 1e6, step: 1, ...when('find', 'total', 'days') }),
        f('hoursPerDay', 'number', { label: 'Hours each a day', default: 8, exclusiveMin: 0, max: 24, step: 0.25 }),
        f('days', 'number', { label: 'Days', default: 15, exclusiveMin: 0, max: 1e5, step: 0.5, ...when('find', 'total', 'workers') }),
        f('totalHours', 'number', { label: 'Man hours the job needs', default: 960, exclusiveMin: 0, max: 1e12, ...when('find', 'days', 'workers') }),
        amount('rate', 'Hourly labour rate (optional)', 35, { hint: '0 to leave out' }),
        currency(),
      ],
      output: {
        headline: n2('headline', 'Result (man hours, days or workers)'),
        stats: [n2('total', 'Man hours'), n2('days', 'Days'), int('wholeDays', 'Whole days'), n2('workers', 'Workers'), int('wholeWorkers', 'Whole workers'), money('cost', 'Labour cost')],
      },
      answer: 'A man hour is one person working for one hour. A crew of 8 working 8 hours a day for 15 days puts in 8 x 8 x 15 = 960 man hours; at 35 an hour that is 33,600 of labour. The same 960 hours with 6 workers takes 960 / (6 x 8) = 20 days, and finishing in 12 days needs 960 / (8 x 12) = 10 workers.',
      method: [
        'Man hours = workers x hours a day x days; days = man hours / (workers x hours a day); workers = man hours / (hours a day x days), rounded up to whole people.',
        'Labour cost = man hours x hourly rate.',
      ],
      limits: [
        'Assumes every worker is equally productive and the work can be shared; adding people to a job does not always shorten it in the same proportion.',
      ],
      examples: [
        { id: 'total', title: '8 workers, 8 hours, 15 days', input: { find: 'total', workers: 8, hoursPerDay: 8, days: 15, rate: 35 } },
        { id: 'days', title: '960 man hours with 6 workers', input: { find: 'days', workers: 6, hoursPerDay: 8, totalHours: 960, rate: 35 } },
        { id: 'workers', title: 'Crew to do 960 hours in 12 days', input: { find: 'workers', hoursPerDay: 8, days: 12, totalHours: 960, rate: 0 } },
      ],
      related: ['work-hours-calculator', 'fte-calculator', 'labor-cost-calculator', 'trir-calculator'],
    },
    // ---- 5. Labor cost ---------------------------------------------------------------------------------
    {
      ...BIZ, id: 'QC005', slug: 'labor-cost-calculator', fn: 'qcLaborCost', sources: [],
      name: 'Labor Cost Calculator', line: 'Wages plus employer costs, per hour and as a share of sales',
      title: 'Labor Cost Calculator: Loaded Cost and Labor Cost % | LIVDAR',
      description: 'Work out the full cost of your staff: wages plus employer taxes and benefits and overhead, the loaded cost per hour and the labor cost as a share of revenue.',
      h1: 'Labor cost calculator',
      intro: 'Enter the number of employees, the hourly wage, the hours a week and the weeks a year. Add the employer costs on top of wages (taxes, insurance, benefits) as a share of wages, any staff overhead, and the revenue for the labor cost percentage.',
      inputs: [
        f('employees', 'integer', { label: 'Employees', default: 5, min: 1, max: 1e6 }),
        f('wage', 'number', { label: 'Hourly wage', default: 18, min: 0, max: 1e6, step: 0.01 }),
        f('hoursWeek', 'number', { label: 'Hours a week each', default: 40, exclusiveMin: 0, max: 168, step: 0.5 }),
        f('weeks', 'number', { label: 'Paid weeks a year', default: 52, exclusiveMin: 0, max: 53, step: 1 }),
        f('burdenPct', 'number', { label: 'Employer costs on top of wages', suffix: '% of wages', default: 20, min: 0, max: 200, step: 0.5, hint: 'Your own figure: payroll taxes, insurance and benefits' }),
        amount('overhead', 'Other staff costs a year (training, equipment)', 0),
        amount('revenue', 'Revenue a year (optional)', 750000, { hint: '0 to leave out' }),
        currency(),
      ],
      output: {
        headline: money('total', 'Labor cost a year'),
        stats: [money('wages', 'Wages'), money('burden', 'Employer costs'), money('perHour', 'Loaded cost per paid hour'), money('perEmployee', 'Cost per employee'), n2('hours', 'Paid hours a year'), pct('laborPct', 'Labor cost as a share of revenue')],
      },
      answer: 'Labor cost is more than wages. Five employees at 18 an hour, 40 hours a week for 52 weeks, earn 187,200 a year; with employer costs of 20% of wages (37,440) the labor cost is 224,640, or 21.60 per paid hour and 44,928 per employee. Against 750,000 of revenue, labor is 29.95% of sales.',
      method: [
        'Wages = employees x hourly wage x hours a week x weeks; employer costs = wages x the percentage you enter; labor cost = wages + employer costs + other staff costs.',
        'Loaded cost per hour = labor cost / paid hours; labor cost percentage = labor cost / revenue x 100.',
      ],
      limits: [
        'The employer cost percentage depends on your country, payroll taxes and benefits: enter your own. Paid hours include holidays, so the cost per productive hour is higher.',
      ],
      examples: [
        { id: 'team', title: '5 staff at 18 an hour, 20% on top', input: { employees: 5, wage: 18, hoursWeek: 40, weeks: 52, burdenPct: 20, overhead: 0, revenue: 750000 } },
        { id: 'cafe', title: 'A cafe: 8 part timers on 25 hours at 15', input: { employees: 8, wage: 15, hoursWeek: 25, weeks: 52, burdenPct: 12, overhead: 4000, revenue: 520000 } },
      ],
      related: ['contractor-vs-employee-calculator', 'salary-converter', 'fte-calculator', 'man-hours-calculator', 'billable-hours-calculator'],
    },
    // ---- 6. Billable hours ---------------------------------------------------------------------------------
    {
      ...BIZ, id: 'QC006', slug: 'billable-hours-calculator', fn: 'qcBillableHours', sources: [],
      name: 'Billable Hours Calculator', line: 'Utilization rate and the revenue from billable time',
      title: 'Billable Hours Calculator: Utilization Rate and Revenue | LIVDAR',
      description: 'Work out your billable utilization rate from billable and available hours, the revenue it earns at your hourly rate, and the hours and revenue at a target utilization.',
      h1: 'Billable hours and utilization calculator',
      intro: 'Enter the hours you are available to work in a week, the hours you can bill to clients, your hourly rate and the weeks you work in a year. Set a target utilization to compare.',
      inputs: [
        f('available', 'number', { label: 'Available hours a week', default: 40, exclusiveMin: 0, max: 168, step: 0.5 }),
        f('billable', 'number', { label: 'Billable hours a week', default: 28, min: 0, max: 168, step: 0.5, crossCheck: true }),
        amount('rate', 'Hourly rate', 95),
        f('weeks', 'number', { label: 'Working weeks a year', default: 46, min: 1, max: 53, step: 1 }),
        f('targetPct', 'number', { label: 'Target utilization', suffix: '%', default: 80, min: 0, max: 100, step: 1 }),
        currency(),
      ],
      output: {
        headline: pct('utilizationPct', 'Utilization rate'),
        stats: [money('weekly', 'Billed a week'), money('yearly', 'Billed a year'), n2('yearlyHours', 'Billable hours a year'), n2('nonBillable', 'Non billable hours a week'), money('effectiveRate', 'Earned per available hour'), n2('targetHours', 'Billable hours a week at the target'), money('targetYearly', 'Billed a year at the target')],
      },
      answer: 'Utilization is the share of your working time you can bill. Billing 28 of 40 available hours is 70%; at 95 an hour that is 2,660 a week and 122,360 over 46 working weeks, or 66.50 for every hour you are available. At an 80% target you would bill 32 hours a week, 139,840 a year.',
      method: [
        'Utilization = billable hours / available hours x 100; billed = billable hours x hourly rate x working weeks.',
        'Earned per available hour = billed a week / available hours; hours at a target = available hours x target.',
      ],
      limits: [
        'Billed is not collected: write offs, discounts and unpaid invoices lower what you receive. Admin, sales and training time are part of the non billable hours.',
      ],
      examples: [
        { id: 'consultant', title: '28 of 40 hours at 95', input: { available: 40, billable: 28, rate: 95, weeks: 46, targetPct: 80 } },
        { id: 'lawyer', title: '1,800 hours a year: 36 of 45 a week at 250', input: { available: 45, billable: 36, rate: 250, weeks: 50, targetPct: 85 } },
      ],
      related: ['freelance-rate-calculator', 'work-hours-calculator', 'labor-cost-calculator'],
    },
    // ---- 7. Burn rate ---------------------------------------------------------------------------------------
    {
      ...BIZ, id: 'QC007', slug: 'burn-rate-calculator', fn: 'qcBurnRate', sources: [],
      name: 'Burn Rate Calculator', line: 'Monthly cash burn and the runway it leaves',
      title: 'Burn Rate Calculator: Cash Burn and Runway | LIVDAR',
      description: 'Work out a startup’s gross and net burn rate from its monthly spending and income, or from two cash balances, and how many months of runway the cash in the bank gives.',
      h1: 'Burn rate and runway calculator',
      intro: 'Choose your figures: monthly cash spent and received with the cash in the bank, or the cash balance at two dates and the months between them.',
      inputs: [
        f('mode', 'select', { label: 'From', default: 'flows', options: opts([['flows', 'Monthly spending and income'], ['balances', 'Two cash balances']]) }),
        amount('cash', 'Cash in the bank now', 600000, when('mode', 'flows')),
        amount('revenue', 'Cash received a month', 40000, when('mode', 'flows')),
        amount('expenses', 'Cash spent a month', 115000, when('mode', 'flows')),
        amount('startCash', 'Cash at the start', 900000, when('mode', 'balances')),
        amount('endCash', 'Cash now', 660000, when('mode', 'balances')),
        f('months', 'integer', { label: 'Months between the two', default: 3, min: 1, max: 120, ...when('mode', 'balances') }),
        currency(),
      ],
      output: {
        headline: { path: 'net', format: 'money', label: 'Net burn a month' },
        stats: [money('gross', 'Gross burn a month (all spending)'), n1('runway', 'Runway (months)'), money('cash', 'Cash the runway is based on'), money('yearly', 'Net burn a year'), txt('status', 'Reading')],
      },
      answer: 'Burn rate is the cash a company uses up each month. Spending 115,000 a month while taking in 40,000 is a gross burn of 115,000 and a net burn of 75,000; 600,000 in the bank then lasts 600,000 / 75,000 = 8.0 months. From balances, falling from 900,000 to 660,000 in 3 months is a burn of 80,000 a month and a runway of 8.3 months.',
      method: [
        'Gross burn = cash spent a month; net burn = cash spent - cash received (or the fall in cash / months).',
        'Runway = cash in the bank / net burn, in months.',
      ],
      limits: [
        'Assumes the burn stays the same; hiring, growth in revenue and one off costs change it. Fundraising takes months, so plan before the runway gets short.',
      ],
      examples: [
        { id: 'flows', title: 'Spending 115,000, receiving 40,000, 600,000 in the bank', input: { mode: 'flows', cash: 600000, revenue: 40000, expenses: 115000 } },
        { id: 'balances', title: 'Cash down from 900,000 to 660,000 in 3 months', input: { mode: 'balances', startCash: 900000, endCash: 660000, months: 3 } },
      ],
      related: ['break-even-calculator', 'retirement-runway-calculator', 'cac-calculator'],
    },
    // ---- 8. CAC ---------------------------------------------------------------------------------------------
    {
      ...BIZ, id: 'QC008', slug: 'cac-calculator', fn: 'qcCac', sources: [GUPTA_2004],
      name: 'CAC Calculator', line: 'Customer acquisition cost, payback and LTV to CAC',
      title: 'CAC Calculator: Customer Acquisition Cost and Payback | LIVDAR',
      description: 'Calculate customer acquisition cost from your sales and marketing spending and new customers, with the payback period, customer lifetime value and the LTV to CAC ratio.',
      h1: 'Customer acquisition cost (CAC) calculator',
      intro: 'Enter the marketing and sales spending of a period and the new customers won in it. Add the monthly revenue per customer, your gross margin and the monthly churn for the payback and lifetime value.',
      inputs: [
        amount('marketing', 'Marketing spending', 30000),
        amount('sales', 'Sales spending (salaries, commissions)', 20000),
        amount('other', 'Other acquisition costs (tools, agencies)', 0),
        f('customers', 'integer', { label: 'New customers won', default: 125, min: 1, max: QC_COUNT_MAX }),
        amount('arpa', 'Revenue per customer a month', 50),
        f('marginPct', 'number', { label: 'Gross margin', suffix: '%', default: 80, min: 0, max: 100, step: 0.5 }),
        f('churnPct', 'number', { label: 'Customers lost a month (churn)', suffix: '%', default: 2, min: 0, max: 100, step: 0.1, hint: '0 leaves the lifetime value out' }),
        currency(),
      ],
      output: {
        headline: money('cac', 'Customer acquisition cost'),
        stats: [money('spend', 'Acquisition spending'), n1('payback', 'Months to earn back the CAC'), money('monthlyProfit', 'Gross profit per customer a month'), money('ltv', 'Customer lifetime value (LTV)'), n2('ltvCac', 'LTV to CAC'), n1('lifetime', 'Average customer lifetime (months)')],
      },
      answer: 'CAC is what it costs to win one customer. Spending 30,000 on marketing and 20,000 on sales to win 125 customers is a CAC of 50,000 / 125 = 400. A customer paying 50 a month at an 80% margin brings 40 of gross profit a month, so the CAC is earned back in 10 months. With 2% monthly churn a customer stays 50 months on average and is worth 2,000: an LTV to CAC of 5.0.',
      method: [
        'CAC = (marketing + sales + other acquisition costs of a period) / new customers won in that period; payback = CAC / (revenue per customer a month x gross margin).',
        'Lifetime value = monthly gross profit per customer / monthly churn, the simple form of the margin and retention model without discounting (Gupta, Lehmann and Stuart 2004).',
      ],
      limits: [
        'Spending and the customers it wins often fall in different months; use a period long enough to match them. Churn and margin change over a customer’s life.',
      ],
      examples: [
        { id: 'saas', title: '50,000 spent, 125 customers at 50 a month', input: { marketing: 30000, sales: 20000, other: 0, customers: 125, arpa: 50, marginPct: 80, churnPct: 2 } },
        { id: 'shop', title: 'An online shop: 12,000 for 400 customers', input: { marketing: 12000, sales: 0, other: 1500, customers: 400, arpa: 15, marginPct: 45, churnPct: 6 } },
      ],
      related: ['cpa-calculator', 'break-even-calculator', 'burn-rate-calculator', 'nps-calculator'],
    },
    // ---- 9. CPA ------------------------------------------------------------------------------------------------
    {
      ...BIZ, id: 'QC009', slug: 'cpa-calculator', fn: 'qcCpa', sources: [GADS_CPA],
      name: 'CPA Calculator', line: 'Cost per acquisition of an ad campaign, and its return',
      title: 'CPA Calculator: Cost per Acquisition and ROAS | LIVDAR',
      description: 'Calculate the cost per acquisition (CPA) of an ad campaign from ad spend and conversions, or from cost per click and conversion rate, with the return on ad spend.',
      h1: 'Cost per acquisition (CPA) calculator',
      intro: 'Choose your figures: the ad spend and the conversions it brought, or the cost per click and the conversion rate. Add what one conversion is worth to you to see whether the campaign pays.',
      inputs: [
        f('mode', 'select', { label: 'From', default: 'spend', options: opts([['spend', 'Ad spend and conversions'], ['cpc', 'Cost per click and conversion rate']]) }),
        amount('spend', 'Ad spend', 5000),
        f('conversions', 'integer', { label: 'Conversions', default: 125, min: 1, max: QC_COUNT_MAX, ...when('mode', 'spend') }),
        f('costPerClick', 'number', { label: 'Cost per click', default: 1.2, min: 0, max: 1e6, step: 0.01, ...when('mode', 'cpc') }),
        f('convRatePct', 'number', { label: 'Conversion rate', suffix: '% of clicks', default: 3, exclusiveMin: 0, max: 100, step: 0.01, ...when('mode', 'cpc') }),
        amount('value', 'Value of one conversion (revenue or profit)', 120),
        currency(),
      ],
      output: {
        headline: money('cpa', 'Cost per acquisition'),
        stats: [n2('conversions', 'Conversions'), n2('clicks', 'Clicks bought'), n2('roas', 'Return on ad spend (value / CPA)'), { path: 'profitPer', format: 'moneySigned', label: 'Value minus CPA per conversion' }, txt('verdict', 'Reading')],
      },
      answer: 'CPA is the ad spend divided by the conversions it brought. A campaign that spent 5,000 for 125 sales has a CPA of 40. The same follows from the clicks: at 1.20 a click and a 3% conversion rate, each sale needs 33.33 clicks, 1.20 / 0.03 = 40. If a sale is worth 120, every 1 spent returns 3 (a ROAS of 3.00), 80 per conversion.',
      method: [
        'CPA = ad spend / conversions = cost per click / conversion rate; conversions = spend / CPA.',
        'Return on ad spend = value per conversion / CPA; the campaign breaks even when the CPA equals the value of a conversion.',
      ],
      limits: [
        'Which conversions are counted, and over what window after the click, depends on your tracking; use profit rather than revenue per conversion to judge whether a campaign pays.',
      ],
      examples: [
        { id: 'spend', title: '5,000 spent, 125 conversions', input: { mode: 'spend', spend: 5000, conversions: 125, value: 120 } },
        { id: 'cpc', title: '1.20 a click, 3% conversion rate', input: { mode: 'cpc', spend: 5000, costPerClick: 1.2, convRatePct: 3, value: 120 } },
      ],
      related: ['cac-calculator', 'roi-calculator', 'break-even-calculator'],
    },
    // ---- 10. COGS ------------------------------------------------------------------------------------------------
    {
      ...BIZ, id: 'QC010', slug: 'cogs-calculator', fn: 'qcCogs', sources: [OS_INV],
      name: 'COGS Calculator', line: 'Cost of goods sold from inventory and purchases',
      title: 'COGS Calculator: Cost of Goods Sold and Gross Margin | LIVDAR',
      description: 'Calculate the cost of goods sold for a period from beginning inventory, purchases, freight in, returns and ending inventory, with the gross profit and gross margin.',
      h1: 'Cost of goods sold (COGS) calculator',
      intro: 'Enter the inventory at the start of the period, the purchases with any freight in and returns to suppliers, and the inventory counted at the end. Add the revenue for the gross margin.',
      inputs: [
        amount('beginning', 'Inventory at the start', 40000),
        amount('purchases', 'Purchases in the period', 120000),
        amount('freight', 'Freight in', 5000),
        amount('returns', 'Returns and discounts from suppliers', 0),
        amount('ending', 'Inventory at the end', 35000, { crossCheck: true }),
        amount('revenue', 'Revenue (optional)', 200000, { hint: '0 to leave out' }),
        currency(),
      ],
      output: {
        headline: money('cogs', 'Cost of goods sold'),
        stats: [money('available', 'Goods available for sale'), money('gross', 'Gross profit'), pct('marginPct', 'Gross margin'), pct('cogsPct', 'COGS as a share of revenue'), n2('turnover', 'Inventory turnover')],
      },
      answer: 'COGS is what the goods you sold cost you. Starting with 40,000 of stock, buying 120,000 with 5,000 of freight in and ending with 35,000 means 165,000 of goods were available and 165,000 - 35,000 = 130,000 were sold. Against 200,000 of revenue the gross profit is 70,000, a gross margin of 35%.',
      method: [
        'COGS = beginning inventory + purchases + freight in - returns and discounts - ending inventory (periodic inventory method).',
        'Gross profit = revenue - COGS; gross margin = gross profit / revenue x 100; inventory turnover = COGS / average inventory.',
      ],
      limits: [
        'The ending inventory value depends on the costing method (FIFO, weighted average); manufacturers also add direct labour and production overhead.',
      ],
      examples: [
        { id: 'shop', title: 'A shop: 40,000 start, 120,000 bought, 35,000 left', input: { beginning: 40000, purchases: 120000, freight: 5000, returns: 0, ending: 35000, revenue: 200000 } },
        { id: 'returns', title: 'With 3,000 of supplier returns', input: { beginning: 15000, purchases: 60000, freight: 1200, returns: 3000, ending: 18000, revenue: 95000 } },
      ],
      related: ['margin-calculator', 'days-payable-outstanding-calculator', 'ebit-calculator'],
    },
    // ---- 11. DPO ---------------------------------------------------------------------------------------------------
    {
      ...BIZ, id: 'QC011', slug: 'days-payable-outstanding-calculator', fn: 'qcDpo', sources: [OS_EFF],
      name: 'Days Payable Outstanding Calculator', line: 'DPO, with DSO, DIO and the cash conversion cycle',
      title: 'Days Payable Outstanding Calculator (DPO) | LIVDAR',
      description: 'Calculate days payable outstanding from accounts payable and cost of goods sold, with days sales outstanding, days inventory and the cash conversion cycle.',
      h1: 'Days payable outstanding (DPO) calculator',
      intro: 'Enter accounts payable at the start and end of the period and the cost of goods sold. Add the average receivables, revenue and inventory for DSO, DIO and the cash conversion cycle.',
      inputs: [
        amount('apStart', 'Accounts payable at the start', 45000),
        amount('apEnd', 'Accounts payable at the end', 55000),
        f('cogs', 'number', { label: 'Cost of goods sold for the period', default: 600000, exclusiveMin: 0, max: QC_MONEY_MAX }),
        f('days', 'integer', { label: 'Days in the period', default: 365, min: 1, max: 366 }),
        amount('receivables', 'Average accounts receivable', 80000),
        amount('revenue', 'Revenue for the period', 900000),
        amount('inventory', 'Average inventory', 70000),
        currency(),
      ],
      output: {
        headline: n2('dpo', 'Days payable outstanding (DPO)'),
        stats: [money('avgPayables', 'Average accounts payable'), n2('turnover', 'Payables turnover (times)'), n2('dio', 'Days inventory outstanding (DIO)'), n2('dso', 'Days sales outstanding (DSO)'), n2('ccc', 'Cash conversion cycle (days)')],
      },
      answer: 'DPO is how many days a company takes to pay its suppliers. Payables of 45,000 at the start and 55,000 at the end average 50,000; against 600,000 of cost of goods sold in a year that is 50,000 / 600,000 x 365 = 30.42 days. With 32.44 days to collect from customers and 42.58 days of inventory, the cash conversion cycle is 32.44 + 42.58 - 30.42 = 44.61 days.',
      method: [
        'DPO = average accounts payable / cost of goods sold x days in the period; payables turnover = COGS / average payables.',
        'DIO = average inventory / COGS x days; DSO = average receivables / revenue x days; cash conversion cycle = DIO + DSO - DPO.',
      ],
      limits: [
        'Some analysts use purchases or total costs instead of COGS: compare DPO worked out the same way. A long DPO can mean good terms or late payment.',
      ],
      examples: [
        { id: 'year', title: 'Payables 45,000 to 55,000, COGS 600,000', input: { apStart: 45000, apEnd: 55000, cogs: 600000, days: 365, receivables: 80000, revenue: 900000, inventory: 70000 } },
        { id: 'quarter', title: 'One quarter of 90 days', input: { apStart: 120000, apEnd: 100000, cogs: 450000, days: 90, receivables: 150000, revenue: 700000, inventory: 200000 } },
      ],
      related: ['financial-ratios-calculator', 'cogs-calculator', 'business-days-calculator'],
    },
    // ---- 12. Loss ratio ------------------------------------------------------------------------------------------------
    {
      ...BIZ, id: 'QC012', slug: 'loss-ratio-calculator', fn: 'qcLossRatio', sources: [NAIC],
      name: 'Loss Ratio Calculator', line: 'Insurance loss, expense and combined ratios',
      title: 'Loss Ratio Calculator: Loss, Expense and Combined Ratio | LIVDAR',
      description: 'Calculate an insurer’s loss ratio from losses, loss adjustment expenses and earned premiums, with the expense ratio, combined ratio and underwriting result.',
      h1: 'Insurance loss ratio calculator',
      intro: 'Enter the losses incurred, the loss adjustment expenses, the earned premiums and the underwriting expenses of the same period.',
      inputs: [
        amount('losses', 'Losses incurred', 6200000),
        amount('lae', 'Loss adjustment expenses', 800000),
        f('premiums', 'number', { label: 'Earned premiums', default: 10000000, exclusiveMin: 0, max: QC_MONEY_MAX }),
        amount('expenses', 'Underwriting expenses (commissions, admin)', 2500000),
        currency(),
      ],
      output: {
        headline: pct('lossPct', 'Loss ratio'),
        stats: [pct('expensePct', 'Expense ratio'), pct('combinedPct', 'Combined ratio'), { path: 'result', format: 'moneySigned', label: 'Underwriting result' }, pct('pureLossPct', 'Loss ratio without adjustment expenses'), txt('verdict', 'Reading')],
      },
      answer: 'The loss ratio is the share of premiums paid out in claims. An insurer with 6,200,000 of losses and 800,000 of loss adjustment expenses on 10,000,000 of earned premiums has a loss ratio of 70%. Adding 2,500,000 of underwriting expenses, a 25% expense ratio, gives a combined ratio of 95%: an underwriting profit of 500,000 before investment income.',
      method: [
        'Loss ratio = (losses incurred + loss adjustment expenses) / earned premiums x 100; expense ratio = underwriting expenses / premiums x 100.',
        'Combined ratio = loss ratio + expense ratio; below 100% the insurer makes an underwriting profit.',
      ],
      limits: [
        'Statutory reporting divides expenses by written rather than earned premiums, and regulators may set minimum loss ratios for some lines (such as health); use the definition that applies.',
      ],
      examples: [
        { id: 'insurer', title: '7,000,000 of claims on 10,000,000 of premiums', input: { losses: 6200000, lae: 800000, premiums: 10000000, expenses: 2500000 } },
        { id: 'loss', title: 'A bad year: combined ratio above 100%', input: { losses: 9100000, lae: 900000, premiums: 11000000, expenses: 3000000 } },
      ],
      related: ['actual-cash-value-calculator', 'financial-ratios-calculator', 'percentage-calculator'],
    },
    // ---- 13. Consumer surplus ----------------------------------------------------------------------------------------------
    {
      ...BIZ, simulation: undefined, id: 'QC013', slug: 'consumer-surplus-calculator', fn: 'qcConsumerSurplus', sources: [OS_SURPLUS],
      name: 'Consumer Surplus Calculator', line: 'Consumer and producer surplus of a market or a buyer',
      title: 'Consumer Surplus Calculator: Consumer and Producer Surplus | LIVDAR',
      description: 'Calculate consumer surplus and producer surplus for a market with straight line demand and supply, or the surplus of one buyer from what they would pay and the price.',
      h1: 'Consumer surplus calculator',
      intro: 'For a market, enter the highest price anyone would pay (where demand reaches zero), the market price and the quantity sold, and the lowest price at which sellers would supply. For one buyer, enter the most they would pay and the price.',
      inputs: [
        f('mode', 'select', { label: 'For', default: 'market', options: opts([['market', 'A market (straight line demand and supply)'], ['buyer', 'One buyer']]) }),
        amount('maxPrice', 'Highest price on the demand curve', 100, when('mode', 'market')),
        amount('price', 'Market price', 40, { crossCheck: true, ...when('mode', 'market') }),
        f('quantity', 'number', { label: 'Quantity sold', default: 600, min: 0, max: 1e12, ...when('mode', 'market') }),
        amount('minPrice', 'Lowest price on the supply curve', 10, { crossCheck: true, ...when('mode', 'market') }),
        amount('wtp', 'Most the buyer would pay', 80, when('mode', 'buyer')),
        amount('paid', 'Price paid', 55, when('mode', 'buyer')),
        f('units', 'number', { label: 'Units bought', default: 1, min: 0, max: 1e12, ...when('mode', 'buyer') }),
        currency(),
      ],
      output: {
        headline: money('cs', 'Consumer surplus'),
        stats: [money('ps', 'Producer surplus'), money('total', 'Total surplus'), money('spending', 'Spending at the price')],
        figure: {
          label: 'Demand, supply and the two surpluses', ratio: [4, 3],
          words: {
            schematic: 'Each axis to its own scale; consumer surplus shaded above the price, producer surplus below', cs: 'Consumer surplus', ps: 'Producer surplus', price: 'Price', quantity: 'Quantity',
            demand: 'Demand', supply: 'Supply', maxPrice: 'Highest price on the demand curve', minPrice: 'Lowest price on the supply curve',
          },
        },
      },
      answer: 'Consumer surplus is the gap between what buyers would pay and what they pay. With demand falling in a straight line from 100 to the market price of 40, where 600 units sell, it is the triangle ½ x 600 x (100 - 40) = 18,000. If sellers would supply from a price of 10, producer surplus is ½ x 600 x (40 - 10) = 9,000, a total surplus of 27,000. A buyer who would pay 80 and pays 55 gains 25.',
      method: [
        'Consumer surplus = ½ x quantity x (highest price on the demand curve - market price); producer surplus = ½ x quantity x (market price - lowest price on the supply curve).',
        'For one buyer: surplus = (willingness to pay - price paid) x units.',
      ],
      limits: [
        'The triangles assume straight line demand and supply; with curved demand the surplus is the area under the actual curve.',
      ],
      examples: [
        { id: 'market', title: 'Demand from 100, price 40, 600 sold', input: { mode: 'market', maxPrice: 100, price: 40, quantity: 600, minPrice: 10 } },
        { id: 'buyer', title: 'A buyer who would pay 80 and pays 55', input: { mode: 'buyer', wtp: 80, paid: 55, units: 1 } },
      ],
      related: ['elasticity-calculator', 'comparative-advantage-calculator', 'opportunity-cost-calculator'],
    },
    // ---- 14. Comparative advantage -------------------------------------------------------------------------------------------
    {
      ...BASE, category: 'work', family: 'bizcalc', id: 'QC014', slug: 'comparative-advantage-calculator', fn: 'qcComparativeAdvantage', sources: [OS_TRADE],
      name: 'Comparative Advantage Calculator', line: 'Opportunity costs, who should specialise and the terms of trade',
      title: 'Comparative Advantage Calculator: Opportunity Cost | LIVDAR',
      description: 'Compare two producers making two goods: the opportunity cost of each good, who has the absolute and the comparative advantage, and the terms of trade that help both.',
      h1: 'Comparative advantage calculator',
      intro: 'Enter how much of good 1 and good 2 producer A can make in the same time if it makes only that good, and the same for producer B. The producers can be countries, firms or people.',
      inputs: [
        f('a1', 'number', { label: 'Producer A: good 1 per unit of time', default: 10, exclusiveMin: 0, max: 1e12 }),
        f('a2', 'number', { label: 'Producer A: good 2 per unit of time', default: 20, exclusiveMin: 0, max: 1e12 }),
        f('b1', 'number', { label: 'Producer B: good 1 per unit of time', default: 6, exclusiveMin: 0, max: 1e12 }),
        f('b2', 'number', { label: 'Producer B: good 2 per unit of time', default: 6, exclusiveMin: 0, max: 1e12 }),
      ],
      output: {
        headline: txt('comp1', 'Comparative advantage in good 1'),
        stats: [txt('comp2', 'Comparative advantage in good 2'), n2('oppA1', 'Opportunity cost of good 1 for A (units of good 2)'), n2('oppB1', 'Opportunity cost of good 1 for B (units of good 2)'), n2('oppA2', 'Opportunity cost of good 2 for A (units of good 1)'), n2('oppB2', 'Opportunity cost of good 2 for B (units of good 1)'), txt('abs1', 'Absolute advantage in good 1'), txt('abs2', 'Absolute advantage in good 2'), txt('terms', 'Terms of trade that benefit both')],
      },
      answer: 'Comparative advantage goes to the producer that gives up less. A makes 10 of good 1 or 20 of good 2, so each unit of good 1 costs A 2 units of good 2; B makes 6 of either, so good 1 costs B only 1 unit of good 2. A is better at both (absolute advantage), yet B has the comparative advantage in good 1 and A in good 2. Trading 1 unit of good 1 for between 1 and 2 units of good 2 helps both.',
      method: [
        'Opportunity cost of good 1 = output of good 2 / output of good 1 in the same time, for each producer; the lower one has the comparative advantage in good 1.',
        'Absolute advantage = the higher output; both gain from trade when the price of good 1 lies between the two opportunity costs.',
      ],
      limits: [
        'The Ricardian model assumes constant costs, two goods and no transport costs or trade barriers.',
      ],
      examples: [
        { id: 'basic', title: 'A: 10 or 20, B: 6 or 6', input: { a1: 10, a2: 20, b1: 6, b2: 6 } },
        { id: 'countries', title: 'Two countries: 50 or 100 against 30 or 120', input: { a1: 50, a2: 100, b1: 30, b2: 120 } },
      ],
      related: ['opportunity-cost-calculator', 'consumer-surplus-calculator', 'gdp-calculator'],
    },
    // ---- 15. Bond order ----------------------------------------------------------------------------------------------------------
    {
      ...SCIENCE, id: 'QC015', slug: 'bond-order-calculator', fn: 'qcBondOrder', sources: [OS_MO],
      name: 'Bond Order Calculator', line: 'Bond order of a diatomic molecule from molecular orbitals',
      title: 'Bond Order Calculator: Molecular Orbital Theory | LIVDAR',
      description: 'Find the bond order of a diatomic molecule or ion of the first two periods from its electrons, with the orbital configuration and magnetism, or from bonding counts.',
      h1: 'Bond order calculator',
      intro: 'For a diatomic molecule or ion such as H₂, N₂, O₂ or O₂⁻, enter its total number of electrons: the tool fills the molecular orbitals. Or enter the bonding and antibonding electrons yourself.',
      inputs: [
        f('mode', 'select', { label: 'From', default: 'electrons', options: opts([['electrons', 'Total electrons of a diatomic molecule'], ['counts', 'Bonding and antibonding electrons']]) }),
        f('electrons', 'integer', { label: 'Total electrons', default: 16, min: 1, max: 20, hint: 'O₂ has 16, N₂ 14, CO 14, O₂⁻ 17', ...when('mode', 'electrons') }),
        f('bonding', 'integer', { label: 'Electrons in bonding orbitals', default: 8, min: 0, max: 100, ...when('mode', 'counts') }),
        f('antibonding', 'integer', { label: 'Electrons in antibonding orbitals', default: 4, min: 0, max: 100, ...when('mode', 'counts') }),
      ],
      output: {
        headline: n1('bondOrder', 'Bond order'),
        stats: [int('bonding', 'Bonding electrons'), int('antibonding', 'Antibonding electrons'), int('unpaired', 'Unpaired electrons'), txt('magnetism', 'Magnetism'), txt('bond', 'Bond'), txt('config', 'Configuration')],
        figure: {
          label: 'The molecular orbitals filled', ratio: [4, 3],
          words: {
            schematic: 'Schematic: energy rises upward, not to scale; * marks an antibonding orbital; each arrow is an electron, unpaired ones in red',
            unpaired: 'Unpaired', unpairedAll: 'Unpaired electrons', bondOrder: 'Bond order', bonding: 'Bonding electrons', antibonding: 'Antibonding electrons',
          },
        },
      },
      answer: 'Bond order is half the difference between bonding and antibonding electrons. O₂ has 16 electrons: 10 fill bonding orbitals and 6 antibonding ones, so its bond order is (10 - 6) / 2 = 2, a double bond, and its two unpaired π* electrons make it paramagnetic. N₂, with 14 electrons, has a bond order of (10 - 4) / 2 = 3, a triple bond; He₂ has 0 and does not form.',
      method: [
        'Bond order = (bonding electrons - antibonding electrons) / 2.',
        'Orbitals fill in the order σ1s, σ*1s, σ2s, σ*2s, π2p, σ2p, π*2p, σ*2p up to 14 electrons (B₂ to N₂), and with σ2p below π2p from 15 electrons (O₂ to Ne₂); degenerate π orbitals fill singly first (Hund’s rule).',
      ],
      limits: [
        'For diatomic molecules and ions of hydrogen to neon only; heteronuclear molecules are given the same orbital order, a simplification.',
      ],
      examples: [
        { id: 'o2', title: 'O₂: 16 electrons', input: { mode: 'electrons', electrons: 16 } },
        { id: 'n2', title: 'N₂: 14 electrons', input: { mode: 'electrons', electrons: 14 } },
        { id: 'counts', title: 'NO: 8 bonding, 3 antibonding (valence)', input: { mode: 'counts', bonding: 8, antibonding: 3 } },
      ],
      related: ['molecular-weight-calculator', 'percent-yield-calculator', 'molarity-calculator'],
    },
  ];
}

export const ART = {
  'nps-calculator': ['customers who would recommend you', 'a clay scale from 0 to 10 with green, grey and red clay figures standing on it'],
  'trir-calculator': ['workplace injury rate', 'a clay hard hat beside a clay clipboard with a short tally and a clay clock'],
  'fte-calculator': ['part time staff added into full time', 'clay figures of different heights grouped into equal full height blocks'],
  'man-hours-calculator': ['people times hours', 'a row of small clay workers beside a clay hourglass and a clay calendar'],
  'labor-cost-calculator': ['the full cost of staff', 'a clay pay envelope on top of a larger clay coin stack labelled with no text'],
  'billable-hours-calculator': ['billable time in the week', 'a clay clock face with most of its sectors painted and a clay invoice beside it'],
  'burn-rate-calculator': ['cash burning month by month', 'a clay candle made of coins slowly melting beside a clay calendar'],
  'cac-calculator': ['the cost of winning a customer', 'a clay magnet pulling a small clay figure toward a clay coin pile'],
  'cpa-calculator': ['ad spend per sale', 'a clay megaphone pouring coins into a clay shopping bag'],
  'cogs-calculator': ['the cost of the goods sold', 'clay boxes moving out of a clay warehouse door with a clay coin tag on each'],
  'days-payable-outstanding-calculator': ['days taken to pay suppliers', 'a clay calendar with clay invoices pinned to some days'],
  'loss-ratio-calculator': ['claims against premiums', 'a clay umbrella over a clay coin stack with some coins flowing out to claims'],
  'consumer-surplus-calculator': ['the area under demand above the price', 'a clay triangle on a clay graph above a flat price line'],
  'comparative-advantage-calculator': ['two producers trading', 'two small clay workshops exchanging clay apples and clay gears across a table'],
  'bond-order-calculator': ['bonds between two atoms', 'two clay spheres joined by two clay bars with small clay electrons around them'],
};
