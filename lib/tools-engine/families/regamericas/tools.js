// Family regamericas: tool definitions (owned by its builder).
//
// Regulated retirement and pay rules: the US 401(k) and IRA contribution
// limits, the Brazilian FGTS, the Mexican PTU profit share and the Polish IKE
// and IKZE limits. Ids use the RA prefix. Every tool is riskClass 'regulated'
// and HOLD until a recorded domain review: the rules were read on official
// pages on 19 December 2026 (each named in `sources`), and every value that was
// not verified there is the reader's input, with its default visible and a
// hint to check it. National products keep their own currency. No research
// figure is repeated here (this repository is public).

import { schemaField as f } from '../../core.js';
import { RA_MONEY_MAX, RA_RETURN_MAX, RA_YEARS_MAX } from './engines.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const when = (field, ...values) => ({ showWhen: { field, in: values } });
const COMMON = {
  status: 'HOLD', researchDecision: 'DOMAIN_REVIEW_PACK_2026_12_19_PENDING', riskClass: 'regulated', simulation: true,
  batch: 21, engineId: 'EVERYDAY', sourceIds: [], sources: [],
};
const RETIRE = { ...COMMON, category: 'finance', family: 'money', cta: 'work', cta2: 'areas' };
const PAY = { ...COMMON, category: 'work', family: 'pay', cta: 'work', cta2: 'move' };
const money = (path, label) => ({ path, format: 'money', label });
const term = (path, label) => ({ path, format: 'term', label });

// ---- Sources (all read on 19 December 2026) ------------------------------------------
const IRS_401K = { name: 'IRS: Retirement topics, 401(k) and profit sharing plan contribution limits (2026 limits, read on 19 December 2026)', url: 'https://www.irs.gov/retirement-plans/plan-participant-employee/retirement-topics-401k-and-profit-sharing-plan-contribution-limits' };
const IRS_2027 = { name: 'IRS news release IR-2026-136 of 12 November 2026: 401(k) limit increases to 25,500 for 2027, IRA limit remains 7,500 (2027 limits and the 2026 and 2027 phase-out ranges, read on 19 December 2026)', url: 'https://www.irs.gov/newsroom/401k-limit-increases-to-25500-for-2027-ira-limit-remains-7500' };
const IRS_IRA = { name: 'IRS: Retirement topics, IRA contribution limits (read on 19 December 2026)', url: 'https://www.irs.gov/retirement-plans/plan-participant-employee/retirement-topics-ira-contribution-limits' };
const FGTS_LAW = { name: 'Planalto: Lei nº 8.036, de 11 de maio de 1990 (FGTS), consolidated text, arts. 13, 15, 18 and 20 (read on 19 December 2026)', url: 'https://www.planalto.gov.br/ccivil_03/leis/l8036consol.htm' };
const LFT = { name: 'Cámara de Diputados: Ley Federal del Trabajo, última reforma DOF 14-05-2026, arts. 117 to 128 (read on 19 December 2026)', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf' };
const IKZE_LIMIT = { name: 'Ministerstwo Rodziny, Pracy i Polityki Społecznej (gov.pl): Roczny limit wpłat na IKZE (read on 19 December 2026)', url: 'https://www.gov.pl/web/rodzina/roczny-limit-wplat-na-ikze' };

const PROJECTION = (currency, extra = []) => [
  f('startBalance', 'number', { label: 'Balance today', default: 0, min: 0, max: RA_MONEY_MAX, advanced: true }),
  f('returnPct', 'number', { label: 'Yearly return for the projection', suffix: '% a year', default: 5, min: 0, max: RA_RETURN_MAX, step: 0.1, hint: 'An assumption for the illustration, not a forecast' }),
  f('years', 'integer', { label: 'Years to project', default: 25, min: 0, max: RA_YEARS_MAX }),
  ...extra,
  currency,
];
const TABLE = { path: 'table', columns: [{ path: 'year', label: 'Year', format: 'int' }, { path: 'contributed', label: 'Paid in so far', format: 'money' }, { path: 'balance', label: 'Projected balance', format: 'money' }] };
// The projection table as a chart, from year 0: the balance over what was paid in.
const CHART = (balance, paidIn = 'Paid in so far', ...more) => ({
  label: `${balance} and what was paid in, by year`, path: 'table', start: 'first', kind: 'area', x: { path: 'year', label: 'Year', format: 'int' },
  series: [{ path: 'balance', label: balance, format: 'money' }, { path: 'contributed', label: paidIn, format: 'money' }, ...more],
});

const K_BASE = { year: '2026', age: 40, salary: 100000, deferralMode: 'pct', deferralPct: 10, deferralAmount: 10000, matchPct: 50, matchCapPct: 6, startBalance: 0, returnPct: 5, years: 25 };
const I_BASE = { year: '2026', account: 'roth', age: 35, filing: 'single', coverage: 'none', magi: 60000, compensation: 60000, contribution: 7500, startBalance: 0, returnPct: 5, years: 25 };
const F_BASE = { salary: 3000, months: 24, startBalance: 0, trPct: 0, exit: 'semJustaCausa' };
const P_BASE = { source: 'renta', rentaGravable: 10000000, ptuPct: 10, pool: 1000000, totalDays: 7300, employeeDays: 365, totalSalaries: 6000000, employeeSalary: 300000, worker: 'regular', highestUnionSalary: 0, platformHours: 0, exempt: false, dailyQuota: 822, capDays: 90, avgPtu: 30000, taxDueDate: '2027-03-31' };
const Z_BASE = { account: 'ikze', forecastWage: 10033, selfEmployed: false, ikeLimit: 30099, contribution: 15000, taxRatePct: 32, returnPct: 5, years: 20 };

export function TOOLS(currency) {
  return [
    // ---- RA001 401(k) ----------------------------------------------------------------
    {
      ...RETIRE, id: 'RA001', productCurrency: 'USD', slug: '401k-calculator', fn: 'ra401k', sources: [IRS_401K, IRS_2027],
      name: '401(k) Calculator', line: 'IRS deferral limit, catch-up, employer match and a projection',
      title: '401(k) Calculator 2026 and 2027: Limits, Match, Growth | LIVDAR',
      description: 'Check how much you can defer into a 401(k) in 2026 or 2027 under the IRS limit and catch-ups, add the employer match and project the balance.',
      h1: '401(k) contribution and growth calculator',
      intro: 'Pick the tax year, enter your age at the end of that year, your salary, what you want to defer and your employer\'s match. The IRS limits for 2026 and 2027 were read on 19 December 2026. Amounts are in US dollars.',
      terms: {
        overallOk: 'Within the 2026 overall limit', overallOver: 'Above the 2026 overall limit: the plan must cut it',
        overallUnchecked: 'Not checked: the 2027 overall limit was not verified',
      },
      inputs: [
        f('year', 'select', { label: 'Tax year', default: '2026', options: opts([['2026', '2026'], ['2027', '2027']]) }),
        f('age', 'integer', { label: 'Age at the end of the year', default: 40, min: 18, max: 100, hint: 'Catch-up from 50; a higher catch-up at 60 to 63' }),
        f('salary', 'number', { label: 'Yearly salary', default: 100000, min: 0, max: RA_MONEY_MAX }),
        f('deferralMode', 'select', { label: 'Your deferral as', default: 'pct', options: opts([['pct', 'a share of salary'], ['amount', 'an amount a year']]) }),
        f('deferralPct', 'number', { label: 'Your deferral', suffix: '% of salary', default: 10, min: 0, max: 100, step: 0.5, ...when('deferralMode', 'pct') }),
        f('deferralAmount', 'number', { label: 'Your deferral', suffix: 'a year', default: 10000, min: 0, max: RA_MONEY_MAX, ...when('deferralMode', 'amount') }),
        f('matchPct', 'number', { label: 'Employer match', suffix: '% of your deferral', default: 50, min: 0, max: 200, step: 1, hint: 'As your plan states it, for example 50% of what you defer' }),
        f('matchCapPct', 'number', { label: 'Matched up to', suffix: '% of salary', default: 6, min: 0, max: 100, step: 0.5 }),
        ...PROJECTION({ ...currency(), default: 'USD' }),
      ],
      output: {
        headline: money('allowed', 'Your deferral this year, after the IRS limit'),
        stats: [
          money('limit', 'Your deferral limit, with any catch-up'),
          money('catchUpUsed', 'Of which catch-up'),
          money('notAllowed', 'Asked for above the limit'),
          money('employer', 'Employer match this year'),
          money('yearly', 'Paid in this year, you and your employer'),
          term('overallStatus', 'Overall limit on annual additions'),
          money('overallRoom', 'Room left under the 2026 overall limit'),
          money('projected', 'Projected balance (illustration)'),
          money('growth', 'Of which growth'),
        ],
        table: TABLE,
        chart: CHART('Projected balance', 'Paid in so far, you and your employer', { path: 'deferred', label: 'Your own deferrals so far', format: 'money' }),
      },
      answer: 'In 2026 an employee can defer up to 24,500 into a 401(k), plus a catch-up of 8,000 from age 50, or 11,250 at ages 60 to 63 (age at the end of the year); for 2027 the IRS set 25,500, 8,500 and 11,750. At age 40 on a salary of 100,000, a 10% deferral is 10,000 and an employer match of 50% on up to 6% of pay adds 3,000: 13,000 a year, which at an assumed 5% a year grows to 620,452.28 in 25 years. Asking for 30% (30,000) is capped at 24,500.',
      method: [
        'Deferral limit = 24,500 in 2026 or 25,500 in 2027, plus a catch-up at age 50 or more of 8,000 (2026) or 8,500 (2027), or at ages 60 to 63 of 11,250 (2026) or 11,750 (2027): IRS contribution limits page and news release IR-2026-136, read on 19 December 2026. Your deferral = the lesser of what you ask, the limit and your salary.',
        'Employer match = match rate x the lesser of your deferral and the matched share of salary. In 2026 your deferrals without the catch-up plus the employer money may not exceed the lesser of 100% of pay or 72,000 (IRS).',
        'Projection = balance today x (1 + r)^n + yearly contributions x ((1 + r)^n - 1) / r, with the contributions paid at each year end and the return r yours to enter.',
      ],
      limits: [
        'Not checked: the 2027 overall limit and the cap on pay counted for the match (Notice 2026-66, not read), plan terms and testing that can set lower limits, and the rule that high earners\' catch-ups must be Roth from 2026 (its pay threshold was not verified).',
        'The deferral limit counts across all your employers. SIMPLE 401(k) plans, Roth versus pre-tax tax effects, vesting, loans and withdrawals are out of scope.',
        'The projection is an illustration at a fixed return, not a forecast, and not tax or investment advice: check your plan documents and the IRS pages.',
      ],
      examples: [
        { id: 'base', title: 'Age 40, 100,000 salary, 10% with a 50% match up to 6%', input: { ...K_BASE } },
        { id: 'capped', title: 'Asking for 30% of 100,000 in 2026', input: { ...K_BASE, deferralPct: 30 } },
        { id: 'catchup6063', title: 'Age 61 in 2026, 40,000 asked', input: { ...K_BASE, age: 61, deferralMode: 'amount', deferralAmount: 40000 } },
        { id: 'y2027', title: 'Age 50 in 2027, 40,000 asked', input: { ...K_BASE, year: '2027', age: 50, deferralMode: 'amount', deferralAmount: 40000 } },
      ],
      related: ['ira-calculator', 'retirement-savings-calculator', 'rmd-calculator', 'compound-interest-calculator'],
    },
    // ---- RA002 IRA -------------------------------------------------------------------
    {
      ...RETIRE, id: 'RA002', productCurrency: 'USD', slug: 'ira-calculator', fn: 'raIra', sources: [IRS_IRA, IRS_2027],
      name: 'IRA Calculator (Traditional and Roth)', line: 'IRA limit, Roth income phase-out, deductible part and growth',
      title: 'IRA Calculator 2026 and 2027: Roth and Traditional Limits | LIVDAR',
      description: 'Find your 2026 or 2027 IRA limit, how much of it a Roth IRA allows at your income, how much of a traditional IRA you can deduct, and project the balance.',
      h1: 'IRA calculator for traditional and Roth IRAs',
      intro: 'Pick the tax year and the kind of IRA, then enter your age at the end of the year, your filing status, your modified AGI and your taxable compensation. The IRS limits and income ranges for 2026 and 2027 were read on 19 December 2026. Amounts are in US dollars.',
      terms: {
        noRange: 'No income limit applies', below: 'Below the range: the full limit', inside: 'Inside the range: reduced pro rata', above: 'Above the range: nothing',
      },
      inputs: [
        f('year', 'select', { label: 'Tax year', default: '2026', options: opts([['2026', '2026'], ['2027', '2027']]), hint: 'You can contribute for a year until the tax filing deadline of the next year' }),
        f('account', 'select', { label: 'IRA', default: 'roth', options: opts([['roth', 'Roth IRA'], ['traditional', 'Traditional IRA']]) }),
        f('age', 'integer', { label: 'Age at the end of the year', default: 35, min: 18, max: 100, hint: '1,100 more from age 50' }),
        f('filing', 'select', { label: 'Filing status', default: 'single', options: opts([['single', 'Single or head of household'], ['mfj', 'Married filing jointly'], ['mfs', 'Married filing separately']]) }),
        f('coverage', 'select', { label: 'Workplace retirement plan', default: 'self', options: opts([['self', 'I am covered by one'], ['spouse', 'Only my spouse is covered'], ['none', 'Neither of us is covered']]), ...when('account', 'traditional') }),
        f('magi', 'number', { label: 'Modified AGI', default: 60000, min: 0, max: RA_MONEY_MAX, hint: 'Modified adjusted gross income as defined for this IRA in IRS Publication 590-A' }),
        f('compensation', 'number', { label: 'Taxable compensation', default: 60000, min: 0, max: RA_MONEY_MAX, hint: 'Wages and self employment income; you cannot contribute more than this' }),
        f('contribution', 'number', { label: 'Planned contribution', default: 7500, min: 0, max: RA_MONEY_MAX }),
        ...PROJECTION({ ...currency(), default: 'USD' }),
      ],
      output: {
        headline: money('allowed', 'Most you can contribute to this IRA'),
        stats: [
          money('limit', 'IRA limit for your age (all IRAs together)'),
          money('contributed', 'Your planned contribution, within the limit'),
          money('excess', 'Planned above what is allowed'),
          money('deductible', 'Deductible part (traditional IRA)'),
          money('nondeductible', 'Not deductible (traditional IRA)'),
          term('phase', 'Your income against the range'),
          money('rangeFrom', 'Income range starts at'),
          money('rangeTo', 'Income range ends at'),
          money('projected', 'Projected balance (illustration)'),
        ],
        table: TABLE,
        chart: CHART('Projected balance'),
      },
      answer: 'For 2026 and 2027 you can put up to 7,500 a year into all your traditional and Roth IRAs together, 8,600 from age 50, or your taxable compensation if that is less. A Roth IRA allowance shrinks inside an income range: for single filers in 2026 it runs from 153,000 to 168,000 of modified AGI, so at 160,500 half is left, 3,750 before the IRS rounding. A traditional IRA deduction for a single filer covered by a workplace plan shrinks between 81,000 and 91,000 in 2026: at 86,000, 3,750 of a 7,500 contribution is deductible.',
      method: [
        'Limit = 7,500 (2026 and 2027) plus 1,100 at age 50 or more, or the taxable compensation if less, for all IRAs together: IRS IRA contribution limits page and news release IR-2026-136, read on 19 December 2026.',
        'Roth ranges of modified AGI, 2026 and 2027: single or head of household 153,000 to 168,000 and 158,000 to 173,000; married filing jointly 242,000 to 252,000 and 250,000 to 260,000; married filing separately 0 to 10,000. Traditional deduction, covered by a plan: single 81,000 to 91,000 and 83,000 to 93,000; jointly 129,000 to 149,000 and 133,000 to 153,000; only the spouse covered 242,000 to 252,000 and 250,000 to 260,000; separately 0 to 10,000 (IR-2026-136).',
        'Inside a range the amount = limit x (end of the range - modified AGI) / (end - start). Projection: the contribution kept every year, paid at the year end, at the return you enter.',
      ],
      limits: [
        'The amount inside a range is shown before the IRS rounding and minimum of Publication 590-A, which were not verified: check the worksheet. Heads of household use the single ranges, and married filing separately is treated as living together all year: check Publication 590-A.',
        'Spousal IRAs, backdoor Roth contributions, conversions, required distributions and the 5 year rule are out of scope.',
        'An estimate, not tax advice: the projection is an illustration at a fixed return.',
      ],
      examples: [
        { id: 'base', title: 'Roth IRA, age 35, 60,000 of income', input: { ...I_BASE } },
        { id: 'rothPhase', title: 'Roth IRA, single, modified AGI 160,500 (2026)', input: { ...I_BASE, magi: 160500, compensation: 160500 } },
        { id: 'tradPhase', title: 'Traditional IRA, single and covered, modified AGI 86,000 (2026)', input: { ...I_BASE, account: 'traditional', coverage: 'self', magi: 86000, compensation: 86000 } },
        { id: 'age52', title: 'Age 52 in 2026, 9,000 planned', input: { ...I_BASE, age: 52, contribution: 9000 } },
      ],
      related: ['401k-calculator', 'ike-ikze-calculator', 'rmd-calculator', 'retirement-savings-calculator'],
    },
    // ---- RA003 FGTS (Brazil) ---------------------------------------------------------------
    {
      ...PAY, id: 'RA003', productCurrency: 'BRL', slug: 'fgts-calculator', fn: 'raFgts', sources: [FGTS_LAW],
      name: 'FGTS Calculator (Brazil)', line: 'Monthly FGTS deposit, projected balance and the termination fine',
      title: 'FGTS Calculator: Deposits, Balance and the 40% Fine | LIVDAR',
      description: 'Work out the monthly FGTS deposit of 8% of pay, an illustrative balance with 3% a year plus TR, and the 40% or 20% fine when the job ends in Brazil.',
      h1: 'FGTS calculator: deposits, balance and fine',
      intro: 'Enter the monthly remuneration, the months worked, any balance already in the account and how the job ends. The rules follow Lei 8.036/1990 as read on 19 December 2026. FGTS is held in reais, so amounts are in BRL. Your real balance is the one on the Caixa statement or the FGTS app.',
      terms: { yes: 'Yes, on this ground', no: 'No, not on this ground', notYet: 'Not while the job goes on' },
      inputs: [
        f('salary', 'number', { label: 'Monthly remuneration', default: 3000, min: 0, max: RA_MONEY_MAX, hint: 'The pay the 8% deposit is worked out on' }),
        f('months', 'integer', { label: 'Months of deposits', default: 24, min: 1, max: 600 }),
        f('startBalance', 'number', { label: 'Balance already in the account', default: 0, min: 0, max: RA_MONEY_MAX, advanced: true }),
        f('trPct', 'number', { label: 'TR (monetary correction)', suffix: '% a month', default: 0, min: 0, max: 5, step: 0.0001, hint: '0 assumes no correction: check the current TR published by the Banco Central do Brasil' }),
        f('exit', 'select', { label: 'How the job ends', default: 'semJustaCausa', options: opts([
          ['semJustaCausa', 'Dismissal without just cause (40% fine)'], ['culpaReciproca', 'Mutual fault recognised by the labour court (20% fine)'],
          ['forcaMaior', 'Force majeure recognised by the labour court (20% fine)'], ['pedido', 'Resignation'], ['justaCausa', 'Dismissal for just cause'], ['employed', 'Still employed'],
        ]) }),
        { ...currency(), default: 'BRL' },
      ],
      output: {
        headline: money('balance', 'Projected FGTS balance (illustration)'),
        stats: [
          money('deposit', 'Monthly deposit by the employer (8%)'),
          money('deposited', 'Total deposited'),
          money('growth', 'Interest and correction'),
          { path: 'finePct', format: 'pctInt', label: 'Fine rate' },
          money('fine', 'Fine paid by the employer'),
          term('withdrawal', 'Withdrawal of the balance'),
          money('available', 'Balance plus fine you could withdraw'),
        ],
        table: { path: 'table', columns: [{ path: 'month', label: 'Month', format: 'int' }, { path: 'deposited', label: 'Deposited so far', format: 'money' }, { path: 'balance', label: 'Projected balance', format: 'money' }] },
      },
      answer: 'Each month the employer deposits 8% of the remuneration in the worker\'s FGTS account: 240 on a salary of 3,000. The balance earns monetary correction (TR) plus 3% a year. After 24 months with the TR at zero, 5,760 deposited grows to about 5,926.36. On dismissal without just cause the employer pays a fine of 40% of the balance (2,370.54 here) and the worker can withdraw both; mutual fault or force majeure recognised by the labour court gives a 20% fine, and a resignation gives no fine and no withdrawal on that ground.',
      method: [
        'Monthly deposit = 8% of the previous month\'s remuneration, by the 20th of each month (Lei 8.036/1990, art. 15, read on 19 December 2026).',
        'Balances earn monetary correction plus 3% a year (art. 13). The projection credits 3% a year as its monthly equivalent (1.03^(1/12) - 1, about 0.2466%), multiplied by 1 + the monthly TR you enter, with each deposit at the end of its month; this convention is an illustration.',
        'Fine: 40% on dismissal without just cause, 20% for mutual fault or force majeure recognised by the labour court (art. 18). Withdrawal is allowed on those grounds (art. 20 I), not on resignation or dismissal for just cause.',
      ],
      limits: [
        'The fine is worked out on the projected balance: the law counts all deposits of the contract with correction and interest, including amounts already withdrawn, as the Caixa statement shows. Check your balance in the FGTS app.',
        'Not modelled: deposits on the 13th salary, holiday pay and overtime (add them to the remuneration), the rates for domestic workers and apprentices, the yearly profit distribution, indirect dismissal and the saque aniversário regime, which changes what you can withdraw on dismissal.',
        'An estimate, not legal advice.',
      ],
      examples: [
        { id: 'base', title: '3,000 a month for 24 months, dismissal without just cause', input: { ...F_BASE } },
        { id: 'mutual', title: 'Balance of 10,000, mutual fault (one more month)', input: { salary: 0, months: 1, startBalance: 10000, trPct: 0, exit: 'culpaReciproca' } },
        { id: 'resign', title: '3,000 a month for 12 months, resignation', input: { ...F_BASE, months: 12, exit: 'pedido' } },
      ],
      related: ['ptu-calculator', 'cdb-cdi-calculator', 'poupanca-calculator', 'salary-converter'],
    },
    // ---- RA004 PTU (Mexico) ---------------------------------------------------------------
    {
      ...PAY, id: 'RA004', productCurrency: 'MXN', slug: 'ptu-calculator', fn: 'raPtu', sources: [LFT],
      name: 'PTU Calculator (Mexico)', line: 'Your share of the employer\'s profit sharing, the cap and the deadline',
      title: 'PTU Calculator: Mexican Profit Sharing per Worker | LIVDAR',
      description: 'Work out a worker\'s PTU in Mexico: the amount to share, the half by days and the half by salary, the cap of art. 127 and the date the PTU is due.',
      h1: 'PTU calculator: profit sharing per worker',
      intro: 'Enter the company\'s taxable income (renta gravable) or the amount to share from its PTU project, the totals of days and salaries of the workers who take part, and your own figures. The rules follow the Ley Federal del Trabajo as read on 19 December 2026. Amounts are in Mexican pesos.',
      terms: {
        eligible: 'You take part', trust: 'You take part as a trust employee (salary capped)', exempt: 'The company is exempt (art. 126)',
        director: 'Directors, administrators and general managers do not take part', domestic: 'Domestic workers do not take part',
        eventualShort: 'Eventual workers take part only after 60 days in the year', platformShort: 'Platform workers take part only after 288 hours in the year',
      },
      inputs: [
        f('source', 'select', { label: 'Start from', default: 'renta', options: opts([['renta', 'The company\'s taxable income (renta gravable)'], ['pool', 'The amount to share, if you know it']]) }),
        f('rentaGravable', 'number', { label: 'Renta gravable of the year', default: 10000000, min: 0, max: 1e13, ...when('source', 'renta') }),
        f('ptuPct', 'number', { label: 'PTU percentage', suffix: '%', default: 10, min: 0, max: 100, step: 0.1, hint: 'Set by the Comisión Nacional: 10% is the figure in use, not verified here; check the current resolution', ...when('source', 'renta') }),
        f('pool', 'number', { label: 'Amount to share among the workers', default: 1000000, min: 0, max: 1e13, ...when('source', 'pool') }),
        f('totalDays', 'number', { label: 'Days worked by all workers who take part', default: 7300, min: 1, max: 1e9 }),
        f('employeeDays', 'number', { label: 'Days you worked in the year', default: 365, min: 0, max: 366, crossCheck: true, hint: 'Maternity leave and work accident leave count as days worked' }),
        f('totalSalaries', 'number', { label: 'Salaries of all workers who take part', default: 6000000, min: 0.01, max: 1e13 }),
        f('employeeSalary', 'number', { label: 'Your salary in the year', default: 300000, min: 0, max: 1e11, crossCheck: true, hint: 'Cash daily quota only: no bonuses, benefits or overtime (art. 124)' }),
        f('worker', 'select', { label: 'You are', default: 'regular', options: opts([
          ['regular', 'A worker (unionised or not)'], ['trust', 'A trust employee (de confianza)'], ['eventual', 'An eventual worker'],
          ['platform', 'A digital platform worker'], ['director', 'A director, administrator or general manager'], ['domestic', 'A domestic worker'],
        ]) }),
        f('highestUnionSalary', 'number', { label: 'Yearly salary of the highest paid unionised worker', default: 0, min: 0, max: 1e11, hint: 'Your salary counts up to this plus 20%; 0 if unknown', ...when('worker', 'trust') }),
        f('platformHours', 'number', { label: 'Hours worked through the platform in the year', default: 0, min: 0, max: 8784, ...when('worker', 'platform') }),
        f('exempt', 'boolean', { label: 'The company is exempt under art. 126 (for example its first year)', default: false }),
        f('dailyQuota', 'number', { label: 'Your daily salary (cuota diaria)', default: 822, min: 0, max: 1e8, hint: 'For the cap of three months of salary' }),
        f('capDays', 'number', { label: 'Days counted as three months of salary', default: 90, min: 0, max: 366, step: 1, hint: '90 daily quotas assumed: check how your employer counts three months' }),
        f('avgPtu', 'number', { label: 'Your average PTU of the last three years', default: 30000, min: 0, max: 1e11 }),
        f('taxDueDate', 'date', { label: 'Date the company\'s annual tax return is due', default: '2027-03-31', hint: 'Check the date for your employer; the PTU is due within 60 days after it' }),
        { ...currency(), default: 'MXN' },
      ],
      output: {
        headline: money('share', 'Your PTU'),
        stats: [
          term('status', 'Who takes part'),
          money('distributable', 'Amount shared among the workers'),
          money('half', 'Each half (days and salaries)'),
          money('dayPart', 'Your part by days worked'),
          money('salaryPart', 'Your part by salary'),
          money('beforeCap', 'Your PTU before the cap'),
          money('cap', 'Cap: three months of salary or your 3 year average, the higher'),
          money('cut', 'Cut by the cap'),
          { path: 'deadline', format: 'isoDateOrNone', label: 'Due by' },
        ],
      },
      answer: 'Mexican companies share a percentage of their taxable income (renta gravable) with their workers: at 10%, a company with 10,000,000 shares 1,000,000. Half is split by days worked and half by salaries earned in the year. A worker with 365 of the 7,300 days and 300,000 of the 6,000,000 in salaries gets 25,000 + 25,000 = 50,000, capped at three months of salary or the average PTU of the last three years, whichever is higher (73,980 here, so no cut). With the annual return due on 31 March 2027, the PTU is due by 30 May 2027.',
      method: [
        'Amount to share = renta gravable x the percentage set by the Comisión Nacional (LFT arts. 117 and 120, read on 19 December 2026), or the amount from the company\'s PTU project.',
        'Two equal halves (art. 123): the first by days worked, whatever the salary; the second in proportion to salaries (cash daily quota, art. 124). A trust employee\'s salary counts up to the highest unionised salary plus 20%; directors, administrators, general managers and domestic workers do not take part; eventual workers need 60 days and platform workers 288 hours (art. 127).',
        'Cap (art. 127 VIII): three months of salary or the average PTU of the last three years, whichever favours the worker. Due within 60 days after the date the annual tax must be paid (art. 122).',
      ],
      limits: [
        'Check the values marked to check: the 10% percentage (Comisión Nacional resolution not verified), how three months of salary are counted (90 daily quotas assumed) and your employer\'s tax due date. The part cut by the cap is not shared out again here.',
        'The tool cannot know the company\'s renta gravable: use the PTU project your employer must show. Income tax on the PTU and its exempt part are not computed.',
        'An estimate, not legal advice.',
      ],
      examples: [
        { id: 'base', title: '1,000,000 to share, 365 days and 300,000 of salary', input: { ...P_BASE } },
        { id: 'capped', title: 'Daily salary of 274 and a 3 year average of 30,000', input: { ...P_BASE, dailyQuota: 274 } },
        { id: 'eventual', title: 'Eventual worker with 45 days', input: { ...P_BASE, worker: 'eventual', employeeDays: 45 } },
      ],
      related: ['fgts-calculator', 'salary-converter', 'pay-raise-calculator', 'cetes-calculator'],
    },
    // ---- RA005 IKE and IKZE (Poland) ---------------------------------------------------------
    {
      ...RETIRE, id: 'RA005', productCurrency: 'PLN', slug: 'ike-ikze-calculator', fn: 'raIkeIkze', sources: [IKZE_LIMIT],
      name: 'IKE and IKZE Calculator (Poland)', line: 'Yearly limit, allowed payment, IKZE tax saving and a projection',
      title: 'IKE and IKZE Calculator: Yearly Limit and Tax Saving | LIVDAR',
      description: 'Work out the yearly IKZE limit from the forecast average wage, what you can pay into an IKE or IKZE, the tax an IKZE payment saves and a projection.',
      h1: 'IKE and IKZE calculator',
      intro: 'Pick the account, enter the forecast average monthly wage of the budget law, your planned payment and your tax rate. The IKZE limit rule was read on the ministry page on 19 December 2026; the yearly figures are yours to check against the Monitor Polski notice. Amounts are in zloty.',
      terms: {
        wageEmployee: '1.2 x the forecast average wage', wageBusiness: '1.8 x the forecast average wage (non agricultural business)',
        previousYear: 'The previous year\'s limit (the new one may not be lower)', ikeEntered: 'The IKE limit you entered',
      },
      inputs: [
        f('account', 'select', { label: 'Account', default: 'ikze', options: opts([['ikze', 'IKZE (indywidualne konto zabezpieczenia emerytalnego)'], ['ike', 'IKE (indywidualne konto emerytalne)']]) }),
        f('forecastWage', 'number', { label: 'Forecast average monthly wage in the budget law', default: 10033, min: 0, max: 1e7, step: 0.01, hint: '10,033 is the 2027 figure as reported, not yet checked against the Monitor Polski notice: check the current value', ...when('account', 'ikze') }),
        f('selfEmployed', 'boolean', { label: 'I run a non agricultural business (higher IKZE limit)', default: false, ...when('account', 'ikze') }),
        f('prevLimit', 'number', { label: 'Previous year\'s IKZE limit (optional)', required: false, min: 0, max: 1e8, step: 0.01, hint: 'The new limit may not be lower than it', ...when('account', 'ikze') }),
        f('ikeLimit', 'number', { label: 'IKE yearly limit', default: 30099, min: 0, max: 1e8, step: 0.01, hint: '30,099 is the 2027 limit as reported, not verified: check the Monitor Polski notice', ...when('account', 'ike') }),
        f('contribution', 'number', { label: 'Planned payment this year', default: 15000, min: 0, max: 1e9 }),
        f('taxRatePct', 'number', { label: 'Tax rate your IKZE payment saves', suffix: '%', default: 32, min: 0, max: 100, step: 1, hint: 'Your marginal PIT rate, for example 12% or 32% on the scale or 19% flat: check how the deduction applies to you', ...when('account', 'ikze') }),
        f('returnPct', 'number', { label: 'Yearly return for the projection', suffix: '% a year', default: 5, min: 0, max: RA_RETURN_MAX, step: 0.1, hint: 'An assumption for the illustration, not a forecast' }),
        f('years', 'integer', { label: 'Years of payments', default: 20, min: 0, max: RA_YEARS_MAX }),
        { ...currency(), default: 'PLN' },
      ],
      output: {
        headline: money('allowed', 'Payment allowed this year'),
        stats: [
          money('limit', 'Yearly limit'),
          term('limitBasis', 'Limit worked out as'),
          money('excess', 'Planned above the limit'),
          money('relief', 'Tax saved by the IKZE deduction'),
          money('netCost', 'Net cost of the payment'),
          money('projected', 'Projected value (illustration)'),
          money('growth', 'Of which growth'),
        ],
        table: TABLE,
        chart: CHART('Projected value'),
      },
      answer: 'The yearly IKZE limit is 1.2 times the forecast average monthly wage in the budget law, 1.8 times for people running a non agricultural business, and never lower than the previous year\'s limit. With a forecast wage of 10,033 (the 2027 figure as reported, still to be checked) that is 12,039.60, or 18,059.40 for the self employed. A planned 15,000 is capped at 12,039.60; deducted at a 32% tax rate it saves 3,852.67, at 12% 1,444.75. Paying the same every year for 20 years at an assumed 5% gives about 398,100.86.',
      method: [
        'IKZE limit = 1.2 x the forecast average monthly wage of the budget law, or 1.8 x for persons running non agricultural business, and not lower than the previous year\'s limit (Ministry of Family, Labour and Social Policy, gov.pl, read on 19 December 2026). The minister announces the amount in Monitor Polski before the year starts.',
        'Payment allowed = the lesser of your planned payment and the limit. Tax saved = the payment x the tax rate you enter; net cost = payment - tax saved.',
        'Projection = payment x ((1 + r)^n - 1) / r, with one payment at each year end and the return r yours to enter.',
      ],
      limits: [
        'The yearly figures are inputs, not verified facts: the forecast wage, the IKE limit (3 times the forecast wage under the act, not read) and the tax rate. Check the Monitor Polski notices and the PIT act before relying on the result.',
        'Not modelled: the tax on IKZE withdrawals, the tax freedom of IKE withdrawals, early withdrawals and transfers, and the limit of minors. Limits are per person across all providers.',
        'An estimate, not tax advice: the projection is an illustration at a fixed return.',
      ],
      examples: [
        { id: 'base', title: 'IKZE, 15,000 planned, 32% tax rate', input: { ...Z_BASE } },
        { id: 'business', title: 'IKZE for a non agricultural business, 20,000 planned', input: { ...Z_BASE, selfEmployed: true, contribution: 20000 } },
        { id: 'ike', title: 'IKE, the full yearly limit', input: { ...Z_BASE, account: 'ike', contribution: 30099 } },
      ],
      related: ['401k-calculator', 'ira-calculator', 'retirement-savings-calculator', 'compound-interest-calculator'],
    },
  ];
}

export const ART = {
  '401k-calculator': ['a workplace retirement account filling up with employee and employer contributions', 'a glass jar of coins with two hands adding coins, a small calendar page, a rising line of coin stacks and a briefcase'],
  'ira-calculator': ['a personal retirement account with a yearly contribution limit', 'a piggy bank with a small lid gauge, a stack of coins at a measuring line, a calendar page and a sprouting plant'],
  'fgts-calculator': ['a monthly deposit into a workers\' guarantee fund that grows over time', 'a small safe receiving one coin each month, a row of calendar pages, a growing coin stack and a folded work card'],
  'ptu-calculator': ['company profits shared out among workers by days and by salary', 'a round cake cut into two halves, small coin piles beside a calendar and a pay slip, and a balance scale'],
  'ike-ikze-calculator': ['yearly payments into a retirement savings account with a limit and a tax saving', 'a savings box with a filling gauge, a stack of coins, a small receipt with a percent sign and a calendar page'],
};
