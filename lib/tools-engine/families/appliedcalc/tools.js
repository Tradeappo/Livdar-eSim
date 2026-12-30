// Family appliedcalc: tool definitions (owned by its builder).
//
// Applied formula calculators: seven money simulations (future value, NPV and
// IRR, depreciation, basis points, the rule of 72, payback period, bond
// yields) and nine everyday science and engineering formulas (friction,
// pressure, kVA, molarity, specific heat, power factor, work, voltage divider,
// flow rate). Ids use the AC prefix. Every formula is a textbook or standard
// definition, cited in each tool's sources. HOLD until the owner approves
// them. No research figures here (this repository is public).

import { schemaField as f } from '../../core.js';
import { AC_MONEY_MAX, AC_FV_MAX, AC_NPV_MAX, AC_DEP_MAX, AC_BP_MAX, AC_R72_MAX, AC_BOND_MAX, AC_FRICTION_MAX, AC_P_MAX, AC_KVA_MAX, AC_MOL_MAX, AC_SH_MAX, AC_PF_MAX, AC_WORK_MAX, AC_VD_MAX, AC_FLOW_MAX } from './engines.js';

// ---- Sources -------------------------------------------------------------------
const OS_ANNUITY = { name: 'OpenStax, Principles of Finance, 8.2 Annuities (future value of an ordinary annuity and of an annuity due)', url: 'https://openstax.org/books/principles-finance/pages/8-2-annuities' };
const OS_TVM = { name: 'OpenStax, Principles of Finance, 7.4 Applications of TVM in Finance (the rule of 72)', url: 'https://openstax.org/books/principles-finance/pages/7-4-applications-of-tvm-in-finance' };
const OS_PAYBACK = { name: 'OpenStax, Principles of Finance, 16.1 Payback Period Method', url: 'https://openstax.org/books/principles-finance/pages/16-1-payback-period-method' };
const OS_NPV = { name: 'OpenStax, Principles of Finance, 16.2 Net Present Value (NPV) Method', url: 'https://openstax.org/books/principles-finance/pages/16-2-net-present-value-npv-method' };
const OS_IRR = { name: 'OpenStax, Principles of Finance, 16.3 Internal Rate of Return (IRR) Method', url: 'https://openstax.org/books/principles-finance/pages/16-3-internal-rate-of-return-irr-method' };
const OS_BOND = { name: 'OpenStax, Principles of Finance, 10.2 Bond Valuation (yield to maturity, semiannual coupons)', url: 'https://openstax.org/books/principles-finance/pages/10-2-bond-valuation' };
const FINRA_YIELD = { name: 'FINRA: Understanding Bond Yield and Return (current yield, yield to maturity)', url: 'https://www.finra.org/investors/insights/bond-yield-return' };
const FINRA_BPS = { name: 'FINRA: Bonds and interest rates (a basis point is one one-hundredth of a percentage point)', url: 'https://finra.org/investors/learn-to-invest/types-investments/bonds/bonds-and-interest-rates' };
const OS_DEPR = { name: 'OpenStax, Principles of Accounting Volume 1, 11.3 Explain and Apply Depreciation Methods (straight line, double declining balance)', url: 'https://openstax.org/books/principles-financial-accounting/pages/11-3-explain-and-apply-depreciation-methods-to-allocate-capitalized-costs' };
const IRS_946 = { name: 'IRS Publication 946, How To Depreciate Property (150% and 200% declining balance methods)', url: 'https://www.irs.gov/publications/p946' };
const OS_PRECALC = { name: 'OpenStax, Precalculus, 4.7 Exponential and Logarithmic Models (doubling time)', url: 'https://openstax.org/books/precalculus/pages/4-7-exponential-and-logarithmic-models' };
const NIST = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };
const OS_FRICTION = { name: 'OpenStax, University Physics Volume 1, 6.2 Friction (Table 6.1, coefficients of friction)', url: 'https://openstax.org/books/university-physics-volume-1/pages/6-2-friction' };
const OS_WORK = { name: 'OpenStax, University Physics Volume 1, 7.1 Work', url: 'https://openstax.org/books/university-physics-volume-1/pages/7-1-work' };
const OS_POWER = { name: 'OpenStax, University Physics Volume 1, 7.4 Power', url: 'https://openstax.org/books/university-physics-volume-1/pages/7-4-power' };
const OS_FLUID = { name: 'OpenStax, University Physics Volume 1, 14.5 Fluid Dynamics (flow rate Q = Av)', url: 'https://openstax.org/books/university-physics-volume-1/pages/14-5-fluid-dynamics' };
const OS_HEAT = { name: 'OpenStax, University Physics Volume 2, 1.4 Heat Transfer, Specific Heat, and Calorimetry (Table 1.3)', url: 'https://openstax.org/books/university-physics-volume-2/pages/1-4-heat-transfer-specific-heat-and-calorimetry' };
const OS_RESIST = { name: 'OpenStax, University Physics Volume 2, 10.2 Resistors in Series and Parallel', url: 'https://openstax.org/books/university-physics-volume-2/pages/10-2-resistors-in-series-and-parallel' };
const OS_AC = { name: 'OpenStax, University Physics Volume 2, 15.4 Power in an AC Circuit (power factor cos φ)', url: 'https://openstax.org/books/university-physics-volume-2/pages/15-4-power-in-an-ac-circuit' };
const IEV_131 = { name: 'IEC 60050-131 (Electropedia), circuit theory: active, reactive and apparent power, power factor', url: 'https://www.electropedia.org/iev/iev.nsf/index?openform&part=131' };
const IEV_141 = { name: 'IEC 60050-141 (Electropedia), polyphase systems and circuits', url: 'https://www.electropedia.org/iev/iev.nsf/index?openform&part=141' };
const OS_MOLARITY = { name: 'OpenStax, Chemistry 2e, 3.3 Molarity (molarity and the dilution equation C1V1 = C2V2)', url: 'https://openstax.org/books/chemistry-2e/pages/3-3-molarity' };
const IUPAC_CONC = { name: 'IUPAC Gold Book: amount concentration', url: 'https://goldbook.iupac.org/terms/view/A00295' };

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const BASE = { status: 'HOLD', researchDecision: 'DISCOVERY_2026_12_19_H_FORMULAS', riskClass: 'low', batch: 19, engineId: 'EVERYDAY', cta: 'work', cta2: 'areas' };
const FINANCE = { ...BASE, category: 'finance', family: 'money', simulation: true, sourceIds: [] };
const SCIENCE = { ...BASE, category: 'everyday', family: 'appliedcalc', sourceIds: ['nistUnits'] };
const q = (path, label) => ({ path, format: 'qty', label });
const money = (path, label) => ({ path, format: 'money', label });
const pct = (path, label) => ({ path, format: 'pct', label });
const amount = (name, label, def, o = {}) => f(name, 'number', { label, default: def, min: 0, max: AC_MONEY_MAX, ...o });
const when = (field, ...values) => ({ showWhen: { field, in: values } });
const flowList = (def) => f('flows', 'list', {
  label: 'Cash flows at the end of each year, in order (year 1, year 2 ...)', minItems: 1, maxItems: AC_NPV_MAX.flows,
  default: def.map((a) => ({ amount: a })),
  item: [f('amount', 'number', { label: 'Cash flow (negative for money paid out)', min: -AC_MONEY_MAX, max: AC_MONEY_MAX })],
});
const flows = (...a) => a.map((x) => ({ amount: x }));
const COMPOUNDING = opts([['yearly', 'yearly'], ['semiannual', 'twice a year'], ['quarterly', 'quarterly'], ['monthly', 'monthly'], ['daily', 'daily (365 a year)']]);
const MASS = opts([['kg', 'kilograms (kg)'], ['g', 'grams (g)'], ['lb', 'pounds (lb)']]);

export function TOOLS(currency) {
  return [
    // ---- 1. Future value -----------------------------------------------------------
    {
      ...FINANCE, id: 'AC001', slug: 'future-value-calculator', fn: 'acFutureValue',
      sources: [OS_ANNUITY, OS_TVM],
      name: 'Future Value Calculator', line: 'What a lump sum and regular payments grow to',
      title: 'Future Value Calculator: Lump Sum and Regular Payments | LIVDAR',
      description: 'Work out the future value of a lump sum and of regular payments, paid at the start or end of each period, at any compounding frequency, with a yearly table.',
      h1: 'Future value calculator',
      intro: 'Enter what you put in now, the payment you add each period, the yearly rate and the number of years. Choose how often interest compounds and when the payments are made.',
      inputs: [
        amount('pv', 'Amount now (present value)', 10000),
        amount('payment', 'Regular payment (0 for none)', 0),
        f('payFreq', 'select', { label: 'Payments made', default: 'monthly', options: opts([['monthly', 'monthly'], ['quarterly', 'quarterly'], ['semiannual', 'twice a year'], ['yearly', 'yearly']]) }),
        f('timing', 'select', { label: 'Payment timing', default: 'end', options: opts([['end', 'at the end of each period (ordinary annuity)'], ['begin', 'at the start of each period (annuity due)']]) }),
        f('ratePct', 'number', { label: 'Interest rate', suffix: '% a year', default: 5, min: 0, max: AC_FV_MAX.ratePct, step: 0.01 }),
        f('compounding', 'select', { label: 'Compounding', default: 'yearly', options: COMPOUNDING }),
        f('years', 'integer', { label: 'Years', default: 10, min: 1, max: AC_FV_MAX.years }),
        currency(),
      ],
      output: {
        headline: money('fv', 'Future value'),
        stats: [
          money('fvLump', 'Future value of the amount now'), money('fvPayments', 'Future value of the payments'),
          money('paid', 'Total paid in'), money('interest', 'Interest earned'),
          pct('effectivePct', 'Effective yearly rate'), { path: 'payments', format: 'int', label: 'Payments counted' },
        ],
        chart: { label: 'Balance and amount paid in by year', path: 'rows', start: 'first', kind: 'area', x: { path: 'year', label: 'Year', format: 'int' }, series: [{ path: 'balance', label: 'Balance', format: 'money' }, { path: 'paid', label: 'Paid in to date', format: 'money' }] },
        table: { path: 'rows', columns: [{ path: 'year', label: 'Year', format: 'int' }, { path: 'paid', label: 'Paid in to date', format: 'money' }, { path: 'interest', label: 'Interest to date', format: 'money' }, { path: 'balance', label: 'Balance', format: 'money' }] },
      },
      answer: 'A lump sum grows by (1 + rate) for each compounding period: 10,000 at 5% compounded yearly for 10 years becomes 10,000 x 1.05^10 = 16,288.95. Saving 200 a month at 6% compounded monthly for 10 years gives 200 x (1.005^120 - 1) / 0.005 = 32,775.87 with each payment at the end of the month, or 32,939.75 when each is paid at the start.',
      method: [
        'Lump sum: FV = PV x (1 + r / k)^(k x t), with r the yearly rate, k the compounding periods a year and t the years.',
        'Payments: FV = PMT x ((1 + i)^N - 1) / i, with N the number of payments and i the rate per payment period, (1 + r / k)^(k / p) - 1 for p payments a year; paid at the start of each period, x (1 + i). At 0% the FV is PMT x N.',
        'Effective yearly rate = (1 + r / k)^k - 1. The table shows the balance at the end of each year (every 2 or 5 years for long terms).',
        'The chart draws the same points from the amount now: the balance against the amount paid in, the gap between them being the interest.',
      ],
      limits: [
        'A mathematical simulation, not financial advice: the rate is assumed constant, and tax, fees and inflation are not taken off.',
        'Payments are equal and the term is in whole years.',
      ],
      examples: [
        { id: 'lump', title: '10,000 for 10 years at 5%', input: { pv: 10000, payment: 0, payFreq: 'yearly', timing: 'end', ratePct: 5, compounding: 'yearly', years: 10 } },
        { id: 'monthly-end', title: '200 a month for 10 years at 6%', input: { pv: 0, payment: 200, payFreq: 'monthly', timing: 'end', ratePct: 6, compounding: 'monthly', years: 10 } },
        { id: 'monthly-start', title: 'The same paid at the start of each month', input: { pv: 0, payment: 200, payFreq: 'monthly', timing: 'begin', ratePct: 6, compounding: 'monthly', years: 10 } },
      ],
      related: ['present-value-calculator', 'compound-interest-calculator', 'annuity-calculator', 'rule-of-72-calculator'],
    },
    // ---- 2. NPV and IRR -----------------------------------------------------------------
    {
      ...FINANCE, id: 'AC002', slug: 'npv-calculator', fn: 'acNpv',
      sources: [OS_NPV, OS_IRR],
      name: 'NPV Calculator', line: 'Net present value and IRR of a list of cash flows',
      title: 'NPV Calculator: Net Present Value and IRR | LIVDAR',
      description: 'Net present value and internal rate of return of an investment from its yearly cash flows and a discount rate, with the discounted value of each year in a table.',
      h1: 'NPV and IRR calculator',
      intro: 'Enter the investment paid today, the discount rate and the cash flow of each year in order. Use a negative number for a year in which money goes out.',
      inputs: [
        amount('initial', 'Initial investment (paid today)', 1000),
        f('ratePct', 'number', { label: 'Discount rate', suffix: '% a year', default: 10, min: 0, max: AC_NPV_MAX.ratePct, step: 0.01 }),
        flowList([500, 400, 300, 100]),
        currency(),
      ],
      output: {
        headline: money('npv', 'Net present value (NPV)'),
        stats: [
          pct('irr', 'Internal rate of return (IRR)'), { path: 'irrNote', format: 'text', label: 'About the IRR' },
          money('pvInflows', 'Present value of the money coming in'), money('pvOutflows', 'Present value of the money going out'),
          { path: 'pi', format: 'num2', label: 'Profitability index (in / out)' }, money('total', 'Undiscounted total (all cash flows)'),
        ],
        table: { path: 'rows', columns: [{ path: 'year', label: 'Year', format: 'int' }, { path: 'flow', label: 'Cash flow', format: 'money' }, { path: 'factor', label: 'Discount factor', format: 'num3' }, { path: 'pv', label: 'Present value', format: 'money' }, { path: 'cumulative', label: 'Running NPV', format: 'money' }] },
      },
      answer: 'NPV adds up every cash flow discounted to today. An investment of 1,000 that returns 500, 400, 300 and 100 over four years, at a 10% discount rate, is worth -1,000 + 500 / 1.1 + 400 / 1.1^2 + 300 / 1.1^3 + 100 / 1.1^4 = 78.82: positive, so it beats the 10% rate. Its IRR, the rate at which the NPV is zero, is 14.49%.',
      method: [
        'NPV = -C0 + Σ CFt / (1 + r)^t, with C0 the investment today, CFt the cash flow at the end of year t and r the discount rate.',
        'IRR: the rate r at which the NPV is zero, found numerically between -99% and 1,000%. When the cash flows change sign more than once there can be several such rates, and the tool lists them instead of picking one.',
        'Profitability index = present value of the money coming in / present value of the money going out.',
      ],
      limits: [
        'A mathematical simulation, not investment advice: the result depends entirely on the cash flows and the rate you enter.',
        'Cash flows are yearly and fall at the end of each year; up to 50 years.',
      ],
      examples: [
        { id: 'four-years', title: '1,000 returning 500, 400, 300, 100 at 10%', input: { initial: 1000, ratePct: 10, flows: flows(500, 400, 300, 100) } },
        { id: 'three-years', title: '10,000 returning 3,000, 4,200, 6,800 at 8%', input: { initial: 10000, ratePct: 8, flows: flows(3000, 4200, 6800) } },
        { id: 'two-irrs', title: 'Cash flows that change sign twice', input: { initial: 1000, ratePct: 15, flows: flows(2300, -1320) } },
      ],
      related: ['payback-period-calculator', 'present-value-calculator', 'roi-calculator', 'future-value-calculator'],
    },
    // ---- 3. Depreciation ------------------------------------------------------------------
    {
      ...FINANCE, id: 'AC003', slug: 'depreciation-calculator', fn: 'acDepreciation',
      sources: [OS_DEPR, IRS_946],
      name: 'Depreciation Calculator', line: 'Straight line, declining balance and sum of the years\' digits',
      title: 'Depreciation Calculator: Straight Line, DDB, SYD | LIVDAR',
      description: 'Depreciation schedule of an asset by straight line, declining balance, double declining balance or sum of the years\' digits, with the book value each year.',
      h1: 'Depreciation calculator',
      intro: 'Enter the cost, the salvage value at the end of its life and the useful life in years, then pick a method. The table shows every year; pick a year to see it on top.',
      inputs: [
        amount('cost', 'Cost of the asset', 58000, { min: undefined, exclusiveMin: 0 }),
        amount('salvage', 'Salvage value at the end of its life', 10000, { crossCheck: true, hint: 'At most the cost' }),
        f('life', 'integer', { label: 'Useful life', suffix: 'years', default: 5, min: 1, max: AC_DEP_MAX.life }),
        f('method', 'select', { label: 'Method', default: 'sl', options: opts([['sl', 'Straight line'], ['ddb', 'Double declining balance (200%)'], ['db', 'Declining balance (choose the rate)'], ['syd', 'Sum of the years\' digits']]) }),
        f('factorPct', 'number', { label: 'Declining balance rate', suffix: '% of the straight line rate', default: 150, min: 100, max: AC_DEP_MAX.factorPct, ...when('method', 'db') }),
        f('year', 'integer', { label: 'Show year', default: 1, min: 1, max: AC_DEP_MAX.life, crossCheck: true, hint: 'At most the useful life' }),
        currency(),
      ],
      output: {
        headline: money('depreciation', 'Depreciation in the year shown'),
        stats: [
          money('bookValue', 'Book value at the end of that year'), money('accumulated', 'Accumulated depreciation by then'),
          money('base', 'Depreciable amount (cost minus salvage)'), money('firstYear', 'Depreciation in year 1'),
          pct('ratePct', 'Rate in year 1'),
        ],
        table: { path: 'rows', columns: [{ path: 'year', label: 'Year', format: 'int' }, { path: 'depreciation', label: 'Depreciation', format: 'money' }, { path: 'accumulated', label: 'Accumulated', format: 'money' }, { path: 'bookValue', label: 'Book value at year end', format: 'money' }] },
      },
      answer: 'An asset costing 58,000 with a salvage value of 10,000 and a 5 year life has 48,000 to depreciate. Straight line takes 48,000 / 5 = 9,600 a year. Double declining balance takes 40% of the book value: 23,200, 13,920, 8,352, then only 2,528 in year 4 so the book value stops at 10,000, and 0 in year 5. Sum of the years\' digits takes 5/15, 4/15 ... 1/15 of 48,000: 16,000, 12,800, 9,600, 6,400 and 3,200.',
      method: [
        'Straight line: (cost - salvage) / life each year.',
        'Declining balance: book value x (rate / life), with the rate 200% for double declining balance or the percentage chosen (150% is common). Salvage is not subtracted first, but the book value never goes below it; the last year takes whatever is left down to the salvage value.',
        'Sum of the years\' digits: (cost - salvage) x remaining life / (n (n + 1) / 2); for 5 years the digits add up to 15, so year 1 takes 5/15.',
      ],
      limits: [
        'Book depreciation in whole years: no half year or mid month convention, and no tax tables such as MACRS, which set their own rates and periods.',
        'A mathematical simulation for planning, not accounting or tax advice.',
      ],
      examples: [
        { id: 'straight-line', title: '58,000, salvage 10,000, 5 years, straight line', input: { cost: 58000, salvage: 10000, life: 5, method: 'sl', year: 1 } },
        { id: 'ddb', title: 'The same by double declining balance, year 4', input: { cost: 58000, salvage: 10000, life: 5, method: 'ddb', year: 4 } },
        { id: 'syd', title: 'The same by sum of the years\' digits', input: { cost: 58000, salvage: 10000, life: 5, method: 'syd', year: 1 } },
      ],
      related: ['break-even-calculator', 'roi-calculator', 'payback-period-calculator', 'npv-calculator'],
    },
    // ---- 4. Basis points ----------------------------------------------------------------
    {
      ...FINANCE, id: 'AC004', slug: 'basis-point-calculator', fn: 'acBasisPoints',
      sources: [FINRA_BPS],
      name: 'Basis Point Calculator', line: 'Basis points to percent, rate changes and what a bp is worth',
      title: 'Basis Point Calculator: bps to Percent and Back | LIVDAR',
      description: 'Convert basis points to percent and back, find the change in basis points between two rates and what that change is worth a year on an amount.',
      h1: 'Basis point calculator',
      intro: 'Pick what to convert. Add an amount, such as a loan or a deposit, to see what the change is worth in interest a year.',
      inputs: [
        f('mode', 'select', { label: 'I want to', default: 'change', options: opts([['change', 'Find the change between two rates'], ['bps', 'Convert basis points to percent'], ['pct', 'Convert percent to basis points']]) }),
        f('fromPct', 'number', { label: 'Old rate', suffix: '%', default: 4.25, min: -AC_BP_MAX.pct, max: AC_BP_MAX.pct, step: 0.001, ...when('mode', 'change') }),
        f('toPct', 'number', { label: 'New rate', suffix: '%', default: 4.5, min: -AC_BP_MAX.pct, max: AC_BP_MAX.pct, step: 0.001, ...when('mode', 'change') }),
        f('bps', 'number', { label: 'Basis points', suffix: 'bp', default: 25, min: -AC_BP_MAX.bps, max: AC_BP_MAX.bps, ...when('mode', 'bps') }),
        f('pct', 'number', { label: 'Percent', suffix: '%', default: 0.25, min: -AC_BP_MAX.pct, max: AC_BP_MAX.pct, step: 0.0001, ...when('mode', 'pct') }),
        amount('amount', 'Amount (optional)', 250000, { hint: '0 = none' }),
        currency(),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [
          { path: 'bps', format: 'num2', label: 'Basis points' }, pct('pct', 'In percent (percentage points)'), q('decimal', 'As a decimal'),
          { path: 'relativePct', format: 'pctSigned', label: 'Relative change of the rate' },
          money('value', 'Interest a year on the amount for that many basis points'), money('perBp', 'Value of one basis point a year on the amount'),
        ],
      },
      answer: 'A basis point is one hundredth of a percentage point: 1 bp = 0.01% = 0.0001. A rate that rises from 4.25% to 4.50% has moved (4.50 - 4.25) x 100 = 25 basis points, a relative rise of 5.9%. On 250,000 that is 250,000 x 25 / 10,000 = 625 more interest a year, and each basis point is worth 25 a year.',
      method: [
        'Percent = basis points / 100; basis points = percent x 100; decimal = basis points / 10,000.',
        'Change between two rates in basis points = (new rate - old rate) x 100; relative change = (new - old) / old.',
        'Value on an amount = amount x basis points / 10,000 a year; one basis point is worth amount / 10,000.',
      ],
      limits: [
        'The value on an amount is simple yearly interest on that amount; it does not model a loan\'s amortization or compounding.',
        'A mathematical simulation, not financial advice.',
      ],
      examples: [
        { id: 'rate-rise', title: '4.25% to 4.50% on 250,000', input: { mode: 'change', fromPct: 4.25, toPct: 4.5, amount: 250000 } },
        { id: 'bps-to-pct', title: '75 basis points in percent', input: { mode: 'bps', bps: 75, amount: 0 } },
        { id: 'pct-to-bps', title: '1.5% in basis points on 1,000,000', input: { mode: 'pct', pct: 1.5, amount: 1000000 } },
      ],
      related: ['apr-apy-calculator', 'interest-rate-calculator', 'bond-yield-calculator', 'percentage-calculator'],
    },
    // ---- 5. Rule of 72 ----------------------------------------------------------------------
    {
      ...FINANCE, id: 'AC005', slug: 'rule-of-72-calculator', fn: 'acRuleOf72',
      sources: [OS_TVM, OS_PRECALC],
      name: 'Rule of 72 Calculator', line: 'Years to double money: rules of 72, 70 and 69.3 vs exact',
      title: 'Rule of 72 Calculator: Years to Double vs Exact | LIVDAR',
      description: 'How many years money takes to double at a yearly rate by the rules of 72, 70 and 69.3, compared with the exact answer ln 2 / ln(1 + r) and a table of rates.',
      h1: 'Rule of 72 calculator',
      intro: 'Enter a yearly interest or growth rate. The rules divide 72, 70 or 69.3 by the rate; the exact answer uses logarithms. The table compares them across rates.',
      inputs: [
        f('ratePct', 'number', { label: 'Rate', suffix: '% a year', default: 8, exclusiveMin: 0, max: AC_R72_MAX.ratePct, step: 0.01 }),
      ],
      output: {
        headline: { path: 'exact', format: 'num2', label: 'Exact years to double, compounded yearly' },
        stats: [
          { path: 'r72', format: 'num2', label: 'Rule of 72 (years)' }, { path: 'r70', format: 'num2', label: 'Rule of 70 (years)' }, { path: 'r693', format: 'num2', label: 'Rule of 69.3 (years)' },
          { path: 'err72', format: 'num2', label: 'Rule of 72 minus exact (years)' }, { path: 'continuous', format: 'num2', label: 'Exact with continuous compounding (years)' },
          { path: 'exactNumerator', format: 'num2', label: 'The number that would be exact at this rate' },
        ],
        table: { path: 'rows', columns: [{ path: 'ratePct', label: 'Rate (%)', format: 'num2' }, { path: 'exact', label: 'Exact', format: 'num2' }, { path: 'r72', label: 'Rule of 72', format: 'num2' }, { path: 'r70', label: 'Rule of 70', format: 'num2' }, { path: 'r693', label: 'Rule of 69.3', format: 'num2' }] },
      },
      answer: 'At 8% a year, the rule of 72 gives 72 / 8 = 9 years to double; the exact answer is ln 2 / ln 1.08 = 9.01 years. The rule of 72 is closest at rates around 8%; the rule of 69.3 is exact for continuous compounding (ln 2 = 0.693), and the rule of 70 sits between them.',
      method: [
        'Rule of N: years to double ≈ N / rate in percent, with N = 72, 70 or 69.3.',
        'Exact, compounded once a year: (1 + r)^t = 2, so t = ln 2 / ln(1 + r). Compounded continuously: t = ln 2 / r = 69.3 / rate in percent.',
        'The number that would be exact at your rate is the exact years x the rate in percent.',
      ],
      limits: [
        'A constant rate with nothing added or taken out; tax, fees and inflation are not counted.',
        'The rules are mental shortcuts: they drift from the exact answer at high rates.',
      ],
      examples: [
        { id: 'eight', title: 'Money at 8% a year', input: { ratePct: 8 } },
        { id: 'two', title: 'Prices rising 2% a year', input: { ratePct: 2 } },
        { id: 'twenty-four', title: 'A balance growing 24% a year', input: { ratePct: 24 } },
      ],
      related: ['compound-interest-calculator', 'future-value-calculator', 'inflation-calculator', 'apr-apy-calculator'],
    },
    // ---- 6. Payback period ------------------------------------------------------------------
    {
      ...FINANCE, id: 'AC006', slug: 'payback-period-calculator', fn: 'acPayback',
      sources: [OS_PAYBACK, OS_NPV],
      name: 'Payback Period Calculator', line: 'Simple and discounted payback of an investment',
      title: 'Payback Period Calculator: Simple and Discounted | LIVDAR',
      description: 'How many years an investment takes to pay for itself from its yearly cash flows, in plain cash and discounted at a rate, with the running total each year.',
      h1: 'Payback period calculator',
      intro: 'Enter the investment, the cash flow it brings each year in order, and a discount rate for the discounted payback.',
      inputs: [
        amount('initial', 'Initial investment', 10000, { min: undefined, exclusiveMin: 0 }),
        f('ratePct', 'number', { label: 'Discount rate (for the discounted payback)', suffix: '% a year', default: 8, min: 0, max: AC_NPV_MAX.ratePct, step: 0.01 }),
        flowList([3000, 4000, 5000, 4000]),
        currency(),
      ],
      output: {
        headline: { path: 'simple', format: 'num2', label: 'Payback period (years)' },
        stats: [
          { path: 'discounted', format: 'num2', label: 'Discounted payback period (years)' }, { path: 'note', format: 'text', label: 'Note' },
          money('total', 'Total cash coming back'), money('npv', 'Net present value at the discount rate'),
        ],
        table: { path: 'rows', columns: [{ path: 'year', label: 'Year', format: 'int' }, { path: 'flow', label: 'Cash flow', format: 'money' }, { path: 'cumulative', label: 'Running total', format: 'money' }, { path: 'pv', label: 'Discounted cash flow', format: 'money' }, { path: 'cumulativePv', label: 'Running discounted total', format: 'money' }] },
      },
      answer: 'An investment of 10,000 that returns 3,000, 4,000, 5,000 and 4,000 has 3,000 still to recover after two years, which the 5,000 of year 3 covers in 3,000 / 5,000 = 0.6 of a year: payback 2.6 years. Discounted at 8%, the same cash flows are worth 2,777.78, 3,429.36 and 3,969.16, so the discounted payback is 2.96 years.',
      method: [
        'Payback = the years before the year the running total turns positive + (amount still to recover / that year\'s cash flow), assuming the cash arrives evenly through the year.',
        'Discounted payback: the same with each cash flow divided by (1 + r)^t first, so it is always at least as long as the simple payback.',
      ],
      limits: [
        'Payback ignores the cash that comes after it; use the NPV to judge the whole investment.',
        'A mathematical simulation, not investment advice; yearly cash flows only, up to 50 years.',
      ],
      examples: [
        { id: 'four-years', title: '10,000 returning 3,000, 4,000, 5,000, 4,000', input: { initial: 10000, ratePct: 8, flows: flows(3000, 4000, 5000, 4000) } },
        { id: 'even', title: '50,000 returning 12,000 a year for 6 years at 6%', input: { initial: 50000, ratePct: 6, flows: flows(12000, 12000, 12000, 12000, 12000, 12000) } },
      ],
      related: ['npv-calculator', 'roi-calculator', 'break-even-calculator', 'depreciation-calculator'],
    },
    // ---- 7. Bond yield --------------------------------------------------------------------
    {
      ...FINANCE, id: 'AC007', slug: 'bond-yield-calculator', fn: 'acBondYield',
      sources: [OS_BOND, FINRA_YIELD],
      name: 'Bond Yield Calculator', line: 'Current yield and yield to maturity from the price',
      title: 'Bond Yield Calculator: Current Yield and YTM | LIVDAR',
      description: 'Current yield and yield to maturity of a bond from its price, coupon rate, face value and years to maturity, with annual or semiannual coupons.',
      h1: 'Bond yield calculator',
      intro: 'Enter the price you pay, the face value, the coupon rate and the years left to maturity, and say whether the coupons are paid once or twice a year.',
      inputs: [
        amount('price', 'Price paid', 950, { min: undefined, exclusiveMin: 0, crossCheck: true, hint: 'Between 1% and 10 times the face value' }),
        amount('face', 'Face value (par)', 1000, { min: undefined, exclusiveMin: 0 }),
        f('couponPct', 'number', { label: 'Coupon rate', suffix: '% a year', default: 5, min: 0, max: AC_BOND_MAX.couponPct, step: 0.001 }),
        f('years', 'number', { label: 'Years to maturity', default: 10, exclusiveMin: 0, max: AC_BOND_MAX.years, step: 0.5, crossCheck: true, hint: 'Whole coupon periods: whole years, or half years with semiannual coupons' }),
        f('freq', 'select', { label: 'Coupons paid', default: 'semiannual', options: opts([['semiannual', 'twice a year (semiannual)'], ['annual', 'once a year (annual)']]) }),
        currency(),
      ],
      output: {
        headline: pct('ytm', 'Yield to maturity (yearly)'),
        stats: [
          pct('currentYield', 'Current yield'), pct('couponPct', 'Coupon rate'), pct('effectivePct', 'Effective yearly yield (compounded)'),
          money('annualCoupon', 'Coupons a year'), money('couponPayment', 'Each coupon payment'),
          money('gain', 'Gain (or loss) at maturity: face minus price'), money('totalCoupons', 'Coupons to maturity'),
        ],
        table: { path: 'rows', columns: [{ path: 'ytmPct', label: 'Yield to maturity (%)', format: 'num2' }, { path: 'price', label: 'Price', format: 'money' }] },
      },
      answer: 'A bond with a face value of 1,000 and a 5% coupon pays 50 a year. Bought at 950, its current yield is 50 / 950 = 5.26%. Its yield to maturity, which also counts the 50 gained at maturity, is the rate that makes 20 semiannual coupons of 25 and the 1,000 repaid in 10 years worth 950 today: 2.83% a half year, quoted as 5.66% a year.',
      method: [
        'Current yield = yearly coupons / price.',
        'Yield to maturity: the rate y per coupon period that solves price = Σ C / (1 + y)^t + face / (1 + y)^n, with C the coupon per period and n the number of periods, found numerically. It is quoted as y x coupons a year (for semiannual bonds, 2 x the semiannual yield).',
        'Effective yearly yield = (1 + y)^m - 1 for m coupons a year. The table shows the price at yields 1 and 2 points either side.',
      ],
      limits: [
        'Bought on a coupon date and held to maturity, every coupon paid and reinvested at the same yield; accrued interest, call features, default risk and tax are not modelled.',
        'A mathematical simulation, not investment advice.',
      ],
      examples: [
        { id: 'discount', title: '1,000 face, 5% semiannual, 10 years, bought at 950', input: { price: 950, face: 1000, couponPct: 5, years: 10, freq: 'semiannual' } },
        { id: 'premium', title: '1,000 face, 4.5% annual, 5 years, bought at 1,030', input: { price: 1030, face: 1000, couponPct: 4.5, years: 5, freq: 'annual' } },
        { id: 'par', title: 'Bought at par: the yield equals the coupon', input: { price: 1000, face: 1000, couponPct: 6, years: 7, freq: 'semiannual' } },
      ],
      related: ['dividend-yield-calculator', 'present-value-calculator', 'basis-point-calculator', 'savings-bond-calculator'],
    },
    // ---- 8. Friction ---------------------------------------------------------------------------
    {
      ...SCIENCE, id: 'AC008', slug: 'friction-calculator', fn: 'acFriction',
      sources: [OS_FRICTION, NIST],
      name: 'Friction Calculator', line: 'F = μN, static or kinetic, level or on a slope',
      title: 'Friction Calculator: F = μN, Static and Kinetic | LIVDAR',
      description: 'Friction force F = μN from the mass and the coefficient of friction, static or kinetic, on a level surface or a slope, with the normal force and the slide.',
      h1: 'Friction calculator',
      intro: 'Pick a pair of materials or enter your own coefficient, then the mass and, on a slope, its angle. Static friction is the most the surface can hold before the object moves.',
      inputs: [
        f('kind', 'select', { label: 'Friction', default: 'static', options: opts([['static', 'Static (before it moves)'], ['kinetic', 'Kinetic (while it slides)']]) }),
        f('material', 'select', {
          label: 'Surfaces', default: 'woodWood', options: opts([
            ['woodWood', 'Wood on wood (0.5 / 0.3)'], ['metalWood', 'Metal on wood (0.5 / 0.3)'], ['steelDry', 'Steel on steel, dry (0.6 / 0.3)'], ['steelOiled', 'Steel on steel, oiled (0.05 / 0.03)'],
            ['rubberDryConcrete', 'Rubber on dry concrete (1.0 / 0.7)'], ['shoesWood', 'Shoes on wood (0.9 / 0.7)'], ['shoesIce', 'Shoes on ice (0.1 / 0.05)'], ['iceIce', 'Ice on ice (0.1 / 0.03)'],
            ['steelIce', 'Steel on ice (0.04 / 0.02)'], ['teflonSteel', 'Teflon on steel (0.04 / 0.04)'], ['waxedWoodSnow', 'Waxed wood on wet snow (0.14 / 0.1)'], ['custom', 'My own coefficient'],
          ]),
        }),
        f('mu', 'number', { label: 'Coefficient of friction μ', default: 0.3, min: 0, max: AC_FRICTION_MAX.mu, step: 0.001, ...when('material', 'custom') }),
        f('mass', 'number', { label: 'Mass', default: 10, exclusiveMin: 0, max: AC_FRICTION_MAX.mass }),
        f('mUnit', 'select', { label: 'Mass unit', default: 'kg', options: MASS, presets: { kg: { mass: 10 }, g: { mass: 500 }, lb: { mass: 22 } } }),
        f('surface', 'select', { label: 'Surface', default: 'level', options: opts([['level', 'Level'], ['incline', 'Slope (incline)']]) }),
        f('angle', 'number', { label: 'Slope angle', suffix: '°', default: 30, min: 0, max: AC_FRICTION_MAX.angle, ...when('surface', 'incline') }),
      ],
      output: {
        headline: q('friction', 'Friction force'),
        stats: [
          q('normal', 'Normal force N'), q('weight', 'Weight m g'), { path: 'mu', format: 'num3', label: 'Coefficient used' }, q('frictionLbf', 'Friction force in pounds force'),
          q('downslope', 'Pull of gravity down the slope'), q('holdMargin', 'Static friction left over (negative: it slides)'),
          q('accel', 'Acceleration down the slope while sliding'), q('pushUp', 'Push to move it up the slope'), q('repose', 'Steepest slope it can rest on (tan θ = μs)'),
        ],
      },
      answer: 'Friction force is the coefficient times the normal force. A 10 kg wooden crate on a level wooden floor presses down with 10 x 9.80665 = 98.07 N, so static friction holds up to 0.5 x 98.07 = 49.03 N: push harder and it moves. On a 30° slope with a kinetic coefficient of 0.3 the normal force drops to 84.93 N, friction is 25.48 N and the crate slides down at 9.80665 x (sin 30° - 0.3 cos 30°) = 2.36 m/s².',
      method: [
        'Static friction fs ≤ μs N and kinetic friction fk = μk N, with N the normal force (OpenStax, University Physics 1, 6.2).',
        'Level surface: N = m g. Slope of angle θ: N = m g cos θ and the pull down the slope is m g sin θ; sliding, a = g (sin θ - μk cos θ). An object rests on a slope while tan θ ≤ μs.',
        'g = 9.80665 m/s² (standard gravity); 1 lb = 0.45359237 kg and 1 lbf = 4.4482216 N (NIST SP 811). The coefficients are the approximate values of OpenStax Table 6.1 (static / kinetic).',
      ],
      limits: [
        'Coefficients are approximate: real values depend on the finish, dirt, moisture and temperature of the surfaces, so treat the result as an estimate.',
        'No other force presses the object onto the surface, and air drag and rolling are not counted.',
      ],
      examples: [
        { id: 'crate-level', title: '10 kg wood on a wooden floor', input: { kind: 'static', material: 'woodWood', mass: 10, mUnit: 'kg', surface: 'level' } },
        { id: 'slope-slide', title: '10 kg sliding down a 30° slope, μk = 0.3', input: { kind: 'kinetic', material: 'custom', mu: 0.3, mass: 10, mUnit: 'kg', surface: 'incline', angle: 30 } },
        { id: 'shoes-ice', title: 'A 70 kg person standing on ice', input: { kind: 'static', material: 'shoesIce', mass: 70, mUnit: 'kg', surface: 'level' } },
      ],
      related: ['force-calculator', 'kg-to-newtons', 'work-calculator', 'acceleration-calculator'],
    },
    // ---- 9. Pressure ----------------------------------------------------------------------------
    {
      ...SCIENCE, id: 'AC009', slug: 'pressure-calculator', fn: 'acPressure',
      sources: [NIST],
      name: 'Pressure Calculator', line: 'P = F / A in Pa, kPa, bar, psi or atm',
      title: 'Pressure Calculator: P = F / A in Pa, bar, psi | LIVDAR',
      description: 'Pressure from force and area, P = F / A, or the force or area from the other two, in pascals, kilopascals, bar, psi or atmospheres, with every unit shown.',
      h1: 'Pressure calculator (force over area)',
      intro: 'Pick what to find and enter the other two, each in the unit you have. The result is shown in all the common pressure units.',
      inputs: [
        f('find', 'select', { label: 'Find', default: 'pressure', options: opts([['pressure', 'Pressure'], ['force', 'Force'], ['area', 'Area']]) }),
        f('force', 'number', { label: 'Force', default: 500, exclusiveMin: 0, max: AC_P_MAX.force, ...when('find', 'pressure', 'area') }),
        f('fUnit', 'select', { label: 'Force unit', default: 'n', options: opts([['n', 'newtons (N)'], ['kn', 'kilonewtons (kN)'], ['lbf', 'pounds force (lbf)'], ['kgf', 'kilograms force (kgf)']]), presets: { n: { force: 500 }, kn: { force: 0.5 }, lbf: { force: 112 }, kgf: { force: 51 } } }),
        f('area', 'number', { label: 'Area', default: 100, exclusiveMin: 0, max: AC_P_MAX.area, ...when('find', 'pressure', 'force') }),
        f('aUnit', 'select', { label: 'Area unit', default: 'cm2', options: opts([['cm2', 'square centimetres (cm²)'], ['mm2', 'square millimetres (mm²)'], ['m2', 'square metres (m²)'], ['in2', 'square inches (in²)'], ['ft2', 'square feet (ft²)']]), presets: { cm2: { area: 100 }, mm2: { area: 10000 }, m2: { area: 0.01 }, in2: { area: 15.5 }, ft2: { area: 0.108 } } }),
        f('pressure', 'number', { label: 'Pressure', default: 50, exclusiveMin: 0, max: AC_P_MAX.pressure, ...when('find', 'force', 'area') }),
        f('pUnit', 'select', { label: 'Pressure unit', default: 'kpa', options: opts([['kpa', 'kilopascals (kPa)'], ['pa', 'pascals (Pa)'], ['bar', 'bar'], ['psi', 'pounds per square inch (psi)'], ['atm', 'standard atmospheres (atm)']]), presets: { kpa: { pressure: 50 }, pa: { pressure: 50000 }, bar: { pressure: 0.5 }, psi: { pressure: 7.25 }, atm: { pressure: 0.49 } } }),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [q('kpa', 'Pressure in kPa'), q('bar', 'Pressure in bar'), q('psi', 'Pressure in psi'), q('atm', 'Pressure in atm'), q('pa', 'Pressure in pascals (with prefix)'), q('newtons', 'Force'), q('lbf', 'Force in lbf'), q('cm2', 'Area in cm²'), q('m2', 'Area in m²')],
        table: { path: 'rows', columns: [{ path: 'unit', label: 'Unit', format: 'text' }, { path: 'value', label: 'Pressure', format: 'qty' }] },
      },
      answer: 'Pressure is force divided by the area it acts on: 1 Pa = 1 N/m². A force of 500 N on 100 cm² (0.01 m²) gives 500 / 0.01 = 50,000 Pa = 50 kPa, which is 0.5 bar, 7.25 psi or 0.4935 atm. The same force on a tenth of the area gives ten times the pressure.',
      method: [
        'P = F / A, so F = P x A and A = F / P, with F in newtons and A in square metres giving pascals.',
        'Units (NIST SP 811): 1 bar = 100,000 Pa, 1 atm = 101,325 Pa, 1 psi = 1 lbf/in² = 6,894.757 Pa, 1 lbf = 4.4482216 N, 1 kgf = 9.80665 N, 1 in = 0.0254 m.',
      ],
      limits: [
        'The force is taken at right angles to the surface and spread evenly; a point load or a slanted force gives a different local pressure.',
        'The result is the pressure the force adds (gauge pressure); add the air pressure around it, about 1 atm at sea level, for absolute pressure.',
      ],
      examples: [
        { id: 'hand', title: '500 N on 100 cm²', input: { find: 'pressure', force: 500, fUnit: 'n', area: 100, aUnit: 'cm2', pUnit: 'kpa' } },
        { id: 'tyre', title: 'Force on 1 in² at 32 psi', input: { find: 'force', pressure: 32, pUnit: 'psi', area: 1, aUnit: 'in2', fUnit: 'lbf' } },
        { id: 'heel', title: 'Area under 60 kgf at 2 bar', input: { find: 'area', force: 60, fUnit: 'kgf', pressure: 2, pUnit: 'bar', aUnit: 'cm2' } },
      ],
      related: ['psi-to-bar', 'kpa-to-psi', 'force-calculator', 'ideal-gas-law-calculator'],
    },
    // ---- 10. kVA ---------------------------------------------------------------------------------
    {
      ...SCIENCE, id: 'AC010', slug: 'kva-calculator', fn: 'acKva',
      sources: [IEV_131, IEV_141, OS_AC],
      name: 'kVA Calculator', line: 'kVA from volts and amps, kW and amps, single or three phase',
      title: 'kVA Calculator: kVA, kW and Amps, 1 or 3 Phase | LIVDAR',
      description: 'Apparent power in kVA from volts and amps, the current from kVA, and real power in kW from the power factor, for single phase and three phase supplies.',
      h1: 'kVA calculator',
      intro: 'Choose single or three phase and what to find. For three phase, enter the line to line voltage (400 V, 415 V or 480 V, for example) and the current in each line.',
      inputs: [
        f('phase', 'select', { label: 'Supply', default: 'three', options: opts([['three', 'Three phase'], ['single', 'Single phase']]) }),
        f('find', 'select', { label: 'Find', default: 'kva', options: opts([['kva', 'kVA from volts and amps'], ['amps', 'Amps from kVA and volts'], ['fromKw', 'kVA from kW and power factor']]) }),
        f('volts', 'number', { label: 'Voltage', suffix: 'V', default: 400, exclusiveMin: 0, max: AC_KVA_MAX.volts }),
        f('amps', 'number', { label: 'Current', suffix: 'A', default: 100, exclusiveMin: 0, max: AC_KVA_MAX.amps, ...when('find', 'kva') }),
        f('kva', 'number', { label: 'Apparent power', suffix: 'kVA', default: 50, exclusiveMin: 0, max: AC_KVA_MAX.kva, ...when('find', 'amps') }),
        f('kw', 'number', { label: 'Real power', suffix: 'kW', default: 40, exclusiveMin: 0, max: AC_KVA_MAX.kva, ...when('find', 'fromKw') }),
        f('pf', 'number', { label: 'Power factor', default: 0.8, min: 0, max: 1, step: 0.01, hint: '1 for a purely resistive load such as a heater' }),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [q('kva', 'Apparent power S'), q('kw', 'Real power P = S x power factor'), q('kvar', 'Reactive power Q'), q('amps', 'Current per line')],
        table: { path: 'rows', columns: [{ path: 'volts', label: 'At this voltage', format: 'qty' }, { path: 'amps', label: 'Current for the same kVA', format: 'qty' }] },
      },
      answer: 'Single phase, kVA = volts x amps / 1,000; three phase, kVA = √3 x line voltage x amps / 1,000. A three phase load drawing 100 A at 400 V is √3 x 400 x 100 / 1,000 = 69.28 kVA, and at a power factor of 0.8 that is 55.43 kW of real power. A single phase 230 V supply carrying 10 A is 2.3 kVA.',
      method: [
        'Apparent power S = V x I (single phase) or S = √3 x VLL x I (balanced three phase, line to line voltage and line current). Current I = S / V or S / (√3 x VLL).',
        'Real power P = S x power factor and reactive power Q = √(S² - P²) (IEC 60050-131 definitions of active, reactive and apparent power and of the power factor).',
        'From real power: S = P / power factor (not defined at a power factor of 0), so 40 kW at 0.8 is 50 kVA; the current then follows from S and the voltage.',
      ],
      limits: [
        'Three phase figures assume a balanced load on the three lines; rms voltage and current as read on a meter.',
        'For sizing cables, breakers or a generator, follow the equipment ratings and local wiring rules; this is a formula check, not a design.',
      ],
      examples: [
        { id: 'three-phase', title: '400 V three phase, 100 A', input: { phase: 'three', find: 'kva', volts: 400, amps: 100, pf: 0.8 } },
        { id: 'single-phase', title: '230 V single phase, 10 A', input: { phase: 'single', find: 'kva', volts: 230, amps: 10, pf: 1 } },
        { id: 'generator-amps', title: 'Amps from a 50 kVA generator at 480 V', input: { phase: 'three', find: 'amps', volts: 480, kva: 50, pf: 0.8 } },
      ],
      related: ['power-factor-calculator', 'ohms-law-calculator', 'voltage-drop-calculator', 'hp-to-kw'],
    },
    // ---- 11. Molarity ------------------------------------------------------------------------------
    {
      ...SCIENCE, id: 'AC011', slug: 'molarity-calculator', fn: 'acMolarity',
      sources: [OS_MOLARITY, IUPAC_CONC],
      name: 'Molarity Calculator', line: 'Molarity, mass to weigh out and dilution C1V1 = C2V2',
      title: 'Molarity Calculator: Mass, Volume and Dilution | LIVDAR',
      description: 'Molarity from the mass, molar mass and volume, the mass to weigh out for a target molarity, and dilutions with C1V1 = C2V2 solved for any one value.',
      h1: 'Molarity calculator',
      intro: 'Pick a task. The volume is always the final volume of the solution. For a dilution, enter both concentrations in the same unit and both volumes in the same unit.',
      inputs: [
        f('mode', 'select', {
          label: 'I want to find', default: 'molarity', options: opts([
            ['molarity', 'Molarity from a mass and volume'], ['mass', 'Mass to weigh out for a molarity'],
            ['v1', 'Dilution: volume of stock needed (V1)'], ['v2', 'Dilution: final volume (V2)'], ['c2', 'Dilution: final concentration (C2)'], ['c1', 'Dilution: stock concentration (C1)'],
          ]),
        }),
        f('mass', 'number', { label: 'Mass of solute', default: 5.85, exclusiveMin: 0, max: AC_MOL_MAX.mass, ...when('mode', 'molarity') }),
        f('massUnit', 'select', { label: 'Mass unit', default: 'g', options: opts([['g', 'grams (g)'], ['mg', 'milligrams (mg)'], ['kg', 'kilograms (kg)']]), ...when('mode', 'molarity', 'mass') }),
        f('molarMass', 'number', { label: 'Molar mass', suffix: 'g/mol', default: 58.44, exclusiveMin: 0, max: AC_MOL_MAX.molarMass, hint: 'NaCl 58.44 g/mol; use the molecular weight calculator for others', ...when('mode', 'molarity', 'mass') }),
        f('volume', 'number', { label: 'Volume of solution', default: 0.5, exclusiveMin: 0, max: AC_MOL_MAX.volume, ...when('mode', 'molarity', 'mass') }),
        f('conc', 'number', { label: 'Target concentration', default: 0.1, exclusiveMin: 0, max: AC_MOL_MAX.conc, ...when('mode', 'mass') }),
        f('c1', 'number', { label: 'Stock concentration C1', default: 1, exclusiveMin: 0, max: AC_MOL_MAX.conc, crossCheck: true, ...when('mode', 'v1', 'v2', 'c2') }),
        f('v1', 'number', { label: 'Stock volume V1', default: 25, exclusiveMin: 0, max: AC_MOL_MAX.volume, crossCheck: true, ...when('mode', 'v2', 'c2', 'c1') }),
        f('c2', 'number', { label: 'Final concentration C2', default: 0.1, exclusiveMin: 0, max: AC_MOL_MAX.conc, crossCheck: true, ...when('mode', 'v1', 'v2', 'c1') }),
        f('v2', 'number', { label: 'Final volume V2', default: 250, exclusiveMin: 0, max: AC_MOL_MAX.volume, crossCheck: true, ...when('mode', 'v1', 'c2', 'c1') }),
        f('vUnit', 'select', { label: 'Volume unit', default: 'l', options: opts([['l', 'litres (L)'], ['ml', 'millilitres (mL)']]) }),
        f('cUnit', 'select', { label: 'Concentration unit', default: 'm', options: opts([['m', 'mol/L (M)'], ['mm', 'mmol/L (mM)'], ['um', 'µmol/L (µM)']]) }),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [
          q('molarity', 'Molarity'), q('millimolar', 'In mmol/L'), q('moles', 'Amount of solute'), q('grams', 'Mass of solute'), q('gPerL', 'Mass concentration'),
          q('litres', 'Final volume'), q('stock', 'Stock solution to measure (V1)'), q('solvent', 'Solvent to add (V2 - V1)'), { path: 'factor', format: 'num2', label: 'Dilution factor (C1 / C2)' },
        ],
      },
      answer: 'Molarity is moles of solute per litre of solution. 5.85 g of sodium chloride (58.44 g/mol) is 5.85 / 58.44 = 0.1001 mol; made up to 500 mL it is 0.1001 / 0.5 = 0.2002 mol/L. For a dilution the amount of solute stays the same, C1 x V1 = C2 x V2: 11 mL of 0.45 M stock diluted to 0.12 M makes 0.45 x 11 / 0.12 = 41.25 mL.',
      method: [
        'Moles n = mass / molar mass; molarity c = n / V with V the volume of the solution in litres (IUPAC amount concentration). Mass to weigh out = c x V x molar mass.',
        'Dilution: C1 x V1 = C2 x V2, solved for whichever value is missing; the solvent to add is V2 - V1 (OpenStax, Chemistry 2e, 3.3).',
      ],
      limits: [
        'Make the solution up to the final volume in a volumetric flask: the volume of solvent alone is not the volume of the solution.',
        'Volumes are treated as additive in a dilution, which holds well for dilute water solutions; for concentrated acids add the acid to water and follow the lab\'s safety rules.',
      ],
      examples: [
        { id: 'nacl', title: '5.85 g NaCl in 500 mL', input: { mode: 'molarity', mass: 5.85, massUnit: 'g', molarMass: 58.44, volume: 500, vUnit: 'ml', cUnit: 'm' } },
        { id: 'weigh', title: 'NaCl for 1 L of 0.1 M', input: { mode: 'mass', conc: 0.1, cUnit: 'm', molarMass: 58.44, volume: 1, vUnit: 'l', massUnit: 'g' } },
        { id: 'dilute', title: '11 mL of 0.45 M diluted to 0.12 M', input: { mode: 'v2', c1: 0.45, v1: 11, c2: 0.12, vUnit: 'ml', cUnit: 'm' } },
      ],
      related: ['molecular-weight-calculator', 'density-calculator', 'ideal-gas-law-calculator', 'mixing-ratio-calculator'],
    },
    // ---- 12. Specific heat ---------------------------------------------------------------------------
    {
      ...SCIENCE, id: 'AC012', slug: 'specific-heat-calculator', fn: 'acSpecificHeat',
      sources: [OS_HEAT, NIST],
      name: 'Specific Heat Calculator', line: 'Q = m c ΔT solved for heat, mass, c or ΔT',
      title: 'Specific Heat Calculator: Q = mcΔT for Any Value | LIVDAR',
      description: 'Heat to warm or cool a material, Q = m c ΔT, solved for heat, mass, specific heat or temperature change, with specific heats of water, metals and more.',
      h1: 'Specific heat calculator',
      intro: 'Pick what to find, a material from the table or your own specific heat, and the other values. The temperature change is the same in kelvins and degrees Celsius.',
      inputs: [
        f('find', 'select', { label: 'Find', default: 'q', options: opts([['q', 'Heat Q'], ['mass', 'Mass m'], ['c', 'Specific heat c'], ['dt', 'Temperature change ΔT']]) }),
        f('material', 'select', {
          label: 'Material', default: 'water', options: opts([
            ['water', 'Water, 15 °C (4,186)'], ['ice', 'Ice (2,090)'], ['aluminium', 'Aluminium (900)'], ['copper', 'Copper (387)'], ['ironSteel', 'Iron, steel (452)'], ['glass', 'Glass (840)'],
            ['concrete', 'Concrete, granite (840)'], ['wood', 'Wood (1,700)'], ['lead', 'Lead (128)'], ['silver', 'Silver (235)'], ['gold', 'Gold (129)'], ['ethanol', 'Ethanol (2,450)'],
            ['glycerin', 'Glycerin (2,410)'], ['mercury', 'Mercury (139)'], ['benzene', 'Benzene (1,740)'], ['air', 'Air, dry, constant pressure (1,015)'], ['steam', 'Steam, 100 °C, constant pressure (2,020)'], ['custom', 'My own value'],
          ]),
          ...when('find', 'q', 'mass', 'dt'),
        }),
        f('c', 'number', { label: 'Specific heat c', suffix: 'J/(kg K)', default: 4186, exclusiveMin: 0, max: AC_SH_MAX.c, ...when('material', 'custom') }),
        f('mass', 'number', { label: 'Mass', default: 1, exclusiveMin: 0, max: AC_SH_MAX.mass, ...when('find', 'q', 'c', 'dt') }),
        f('mUnit', 'select', { label: 'Mass unit', default: 'kg', options: MASS, presets: { kg: { mass: 1 }, g: { mass: 1000 }, lb: { mass: 2.2 } } }),
        f('dt', 'number', { label: 'Temperature change ΔT', default: 80, exclusiveMin: 0, max: AC_SH_MAX.dt, ...when('find', 'q', 'mass', 'c') }),
        f('dtUnit', 'select', { label: 'Temperature change in', default: 'k', options: opts([['k', 'kelvins or °C'], ['f', '°F']]), presets: { k: { dt: 80 }, f: { dt: 144 } } }),
        f('q', 'number', { label: 'Heat Q', default: 334.88, exclusiveMin: 0, max: AC_SH_MAX.q, ...when('find', 'mass', 'c', 'dt') }),
        f('qUnit', 'select', { label: 'Heat unit', default: 'kj', options: opts([['kj', 'kilojoules (kJ)'], ['j', 'joules (J)'], ['kwh', 'kilowatt-hours (kWh)'], ['kcal', 'kilocalories (kcal)'], ['btu', 'BTU']]), presets: { kj: { q: 334.88 }, j: { q: 334880 }, kwh: { q: 0.093 }, kcal: { q: 80 }, btu: { q: 317 } } }),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [q('joules', 'Heat'), q('kwh', 'Heat in kWh'), q('kcal', 'Heat in kcal'), q('btu', 'Heat in BTU'), q('kg', 'Mass'), q('c', 'Specific heat'), q('dtK', 'Temperature change'), q('dtF', 'Temperature change in °F')],
        table: { path: 'rows', columns: [{ path: 'material', label: 'Material', format: 'text' }, { path: 'c', label: 'Specific heat', format: 'qty' }, { path: 'q', label: 'Heat for the same mass and ΔT', format: 'qty' }] },
      },
      answer: 'The heat needed is Q = m x c x ΔT. Warming 1 kg of water (c = 4,186 J/(kg K)) from 20 °C to 100 °C, a change of 80 K, takes 1 x 4,186 x 80 = 334,880 J, or 334.88 kJ, about 0.093 kWh. The same 80 K for 1 kg of copper (387 J/(kg K)) takes only 30.96 kJ.',
      method: [
        'Q = m c ΔT, so m = Q / (c ΔT), c = Q / (m ΔT) and ΔT = Q / (m c), with m in kg, c in J/(kg K) and ΔT in K (1 K = 1 °C = 1.8 °F).',
        'Specific heats from OpenStax University Physics 2, Table 1.3 (solids and liquids at 25 °C unless noted; gases at constant pressure). Units (NIST SP 811): 1 kcal = 4,184 J (thermochemical), 1 BTU = 1,055.056 J (International Table), 1 kWh = 3.6 MJ.',
      ],
      limits: [
        'Specific heat changes a little with temperature, and the formula does not cover melting or boiling, which need latent heat on top.',
        'No heat is lost to the container or the air; a real heater needs more energy than the result.',
      ],
      examples: [
        { id: 'kettle', title: '1 kg of water from 20 °C to 100 °C', input: { find: 'q', material: 'water', mass: 1, mUnit: 'kg', dt: 80, dtUnit: 'k', qUnit: 'kj' } },
        { id: 'copper', title: 'ΔT of 500 g copper given 10 kJ', input: { find: 'dt', material: 'copper', mass: 500, mUnit: 'g', q: 10, qUnit: 'kj', dtUnit: 'k' } },
        { id: 'unknown-c', title: 'c of a 2 kg block that took 36 kJ for 20 K', input: { find: 'c', mass: 2, mUnit: 'kg', q: 36, qUnit: 'kj', dt: 20, dtUnit: 'k' } },
      ],
      related: ['energy-converter', 'heating-cost-calculator', 'watt-hour-calculator', 'density-calculator'],
    },
    // ---- 13. Power factor ------------------------------------------------------------------------------
    {
      ...SCIENCE, id: 'AC013', slug: 'power-factor-calculator', fn: 'acPowerFactor',
      sources: [IEV_131, OS_AC],
      name: 'Power Factor Calculator', line: 'PF = P / S, reactive power, angle and capacitor kvar',
      title: 'Power Factor Calculator: kvar and Capacitor Sizing | LIVDAR',
      description: 'Power factor PF = P / S, the reactive power and the phase angle, and the capacitor kvar needed to correct a load to a target power factor.',
      h1: 'Power factor calculator',
      intro: 'Enter the real power and either the apparent power or the power factor, then the power factor you want. The load is taken as lagging (inductive), like motors.',
      inputs: [
        f('mode', 'select', { label: 'I know', default: 'ps', options: opts([['ps', 'Real power (kW) and apparent power (kVA)'], ['pf', 'Real power (kW) and power factor']]) }),
        f('kw', 'number', { label: 'Real power P', suffix: 'kW', default: 80, exclusiveMin: 0, max: AC_PF_MAX.kw, crossCheck: true }),
        f('kva', 'number', { label: 'Apparent power S', suffix: 'kVA', default: 100, exclusiveMin: 0, max: AC_PF_MAX.kva, crossCheck: true, ...when('mode', 'ps') }),
        f('pf', 'number', { label: 'Power factor now', default: 0.8, min: 0.01, max: 1, step: 0.01, ...when('mode', 'pf') }),
        f('targetPf', 'number', { label: 'Target power factor', default: 0.95, min: 0.01, max: 1, step: 0.01 }),
      ],
      output: {
        headline: { path: 'pf', format: 'num3', label: 'Power factor' },
        stats: [
          q('angle', 'Phase angle φ'), q('kvar', 'Reactive power Q'), q('kva', 'Apparent power S'), q('kw', 'Real power P'),
          q('capacitor', 'Capacitor needed for the target'), q('kvaAfter', 'Apparent power after correction'), q('kvarAfter', 'Reactive power after correction'),
          pct('currentCutPct', 'Current saved at the same voltage'),
        ],
      },
      answer: 'Power factor is real power over apparent power. A load of 80 kW drawing 100 kVA has PF = 80 / 100 = 0.8, a phase angle of cos⁻¹ 0.8 = 36.87° and reactive power √(100² - 80²) = 60 kvar. To raise it to 0.95, add capacitors of 80 x (tan 36.87° - tan 18.19°) = 33.71 kvar; the supply then carries 84.21 kVA, cutting the current by 15.79%.',
      method: [
        'PF = P / S = cos φ; Q = √(S² - P²) = P tan φ; S = P / PF (IEC 60050-131; OpenStax University Physics 2, 15.4).',
        'Capacitor for a target power factor: Qc = P x (tan φ1 - tan φ2), with φ1 = cos⁻¹ PF now and φ2 = cos⁻¹ PF target. The real power does not change; the apparent power falls to P / PF target.',
      ],
      limits: [
        'Sinusoidal voltage and current: with harmonics (drives, LED drivers) the true power factor is lower and capacitors can resonate, so ask an electrician or the supplier.',
        'A capacitor bank is sized from measured demand and the nearest standard steps; this is a formula check, not a design.',
      ],
      examples: [
        { id: 'motor-load', title: '80 kW on 100 kVA to 0.95', input: { mode: 'ps', kw: 80, kva: 100, targetPf: 0.95 } },
        { id: 'from-pf', title: '150 kW at PF 0.7 to 0.98', input: { mode: 'pf', kw: 150, pf: 0.7, targetPf: 0.98 } },
      ],
      related: ['kva-calculator', 'ohms-law-calculator', 'voltage-drop-calculator', 'watt-hour-calculator'],
    },
    // ---- 14. Work -------------------------------------------------------------------------------------
    {
      ...SCIENCE, id: 'AC014', slug: 'work-calculator', fn: 'acWork',
      sources: [OS_WORK, OS_POWER, NIST],
      name: 'Work Calculator', line: 'W = F d cos θ, and work from power and time',
      title: 'Work Calculator: W = F d cos θ and W = P t | LIVDAR',
      description: 'Work done by a force over a distance at an angle, W = F d cos θ, or from power and time, W = P t, in joules, kJ, Wh, kWh, kcal and foot-pounds.',
      h1: 'Work calculator (physics)',
      intro: 'Pick force and distance, or power and time. The angle is between the force and the direction the object moves: 0° when you push straight along it.',
      inputs: [
        f('mode', 'select', { label: 'Work out from', default: 'force', options: opts([['force', 'Force, distance and angle'], ['power', 'Power and time']]) }),
        f('force', 'number', { label: 'Force', default: 50, exclusiveMin: 0, max: AC_WORK_MAX.force, ...when('mode', 'force') }),
        f('fUnit', 'select', { label: 'Force unit', default: 'n', options: opts([['n', 'newtons (N)'], ['kn', 'kilonewtons (kN)'], ['lbf', 'pounds force (lbf)']]), presets: { n: { force: 50 }, kn: { force: 0.05 }, lbf: { force: 11 } }, ...when('mode', 'force') }),
        f('distance', 'number', { label: 'Distance moved', default: 10, exclusiveMin: 0, max: AC_WORK_MAX.distance, ...when('mode', 'force') }),
        f('dUnit', 'select', { label: 'Distance unit', default: 'm', options: opts([['m', 'metres (m)'], ['cm', 'centimetres (cm)'], ['km', 'kilometres (km)'], ['ft', 'feet (ft)']]), presets: { m: { distance: 10 }, cm: { distance: 1000 }, km: { distance: 0.01 }, ft: { distance: 33 } }, ...when('mode', 'force') }),
        f('angle', 'number', { label: 'Angle between force and motion', suffix: '°', default: 30, min: 0, max: 180, ...when('mode', 'force') }),
        f('power', 'number', { label: 'Power', default: 1.5, exclusiveMin: 0, max: AC_WORK_MAX.power, ...when('mode', 'power') }),
        f('pUnit', 'select', { label: 'Power unit', default: 'kw', options: opts([['kw', 'kilowatts (kW)'], ['w', 'watts (W)'], ['hp', 'horsepower (hp, 550 ft lbf/s)']]), presets: { kw: { power: 1.5 }, w: { power: 1500 }, hp: { power: 2 } }, ...when('mode', 'power') }),
        f('time', 'number', { label: 'Time', default: 2, exclusiveMin: 0, max: AC_WORK_MAX.time, ...when('mode', 'power') }),
        f('tUnit', 'select', { label: 'Time unit', default: 'min', options: opts([['min', 'minutes'], ['s', 'seconds'], ['h', 'hours']]), presets: { min: { time: 2 }, s: { time: 120 }, h: { time: 0.5 } }, ...when('mode', 'power') }),
      ],
      output: {
        headline: q('work', 'Work done'),
        stats: [q('kj', 'In kJ'), q('wh', 'In Wh'), q('kwh', 'In kWh'), q('kcal', 'In kcal'), q('ftlbf', 'In foot-pounds'), q('along', 'Force along the motion (F cos θ)'), q('watts', 'Power'), q('seconds', 'Time')],
      },
      answer: 'Work is the force along the motion times the distance: W = F d cos θ. Pulling a sled 10 m with 50 N on a rope at 30° to the ground does 50 x 10 x cos 30° = 433.0 J of work; pulling straight along the ground would do 500 J. A 1.5 kW motor running for 2 minutes does 1,500 x 120 = 180,000 J, or 180 kJ (0.05 kWh).',
      method: [
        'W = F x d x cos θ, with θ the angle between the force and the displacement (OpenStax University Physics 1, 7.1). At 90° the work is zero; beyond 90° it is negative (the force slows the object).',
        'W = P x t for a constant power (average power = work / time, OpenStax 7.4).',
        'Units (NIST SP 811): 1 lbf = 4.4482216 N, 1 ft = 0.3048 m, 1 hp = 550 ft lbf/s = 745.7 W, 1 Wh = 3,600 J, 1 kcal = 4,184 J.',
      ],
      limits: [
        'A constant force along a straight path; for a varying force the work is the area under the force and distance curve.',
        'This is mechanical work done on the object: the energy a person or motor uses is larger because of losses.',
      ],
      examples: [
        { id: 'sled', title: '50 N at 30° over 10 m', input: { mode: 'force', force: 50, fUnit: 'n', distance: 10, dUnit: 'm', angle: 30 } },
        { id: 'motor', title: '1.5 kW for 2 minutes', input: { mode: 'power', power: 1.5, pUnit: 'kw', time: 2, tUnit: 'min' } },
        { id: 'lift', title: 'Lifting with 100 lbf through 6 ft', input: { mode: 'force', force: 100, fUnit: 'lbf', distance: 6, dUnit: 'ft', angle: 0 } },
      ],
      related: ['potential-energy-calculator', 'kinetic-energy-calculator', 'energy-converter', 'force-calculator'],
    },
    // ---- 15. Voltage divider ------------------------------------------------------------------------------
    {
      ...SCIENCE, id: 'AC015', slug: 'voltage-divider-calculator', fn: 'acVoltageDivider',
      sources: [OS_RESIST],
      name: 'Voltage Divider Calculator', line: 'Vout = Vin R2 / (R1 + R2), R2 for a voltage, with a load',
      title: 'Voltage Divider Calculator: Vout, R2 and Load | LIVDAR',
      description: 'Output voltage of a two resistor divider, Vout = Vin R2 / (R1 + R2), the R2 for a wanted voltage with the nearest E24 value, and the effect of a load.',
      h1: 'Voltage divider calculator',
      intro: 'Enter the input voltage and R1, then R2 or the output voltage you want. The output is taken across R2. Add a load resistance to see how much it pulls the output down.',
      inputs: [
        f('find', 'select', { label: 'Find', default: 'vout', options: opts([['vout', 'Output voltage Vout'], ['r2', 'R2 for a wanted Vout']]) }),
        f('vin', 'number', { label: 'Input voltage Vin', suffix: 'V', default: 9, exclusiveMin: 0, max: AC_VD_MAX.volts, crossCheck: true }),
        f('rUnit', 'select', { label: 'Resistance unit', default: 'kohm', options: opts([['kohm', 'kilohms (kΩ)'], ['ohm', 'ohms (Ω)'], ['mohm', 'megohms (MΩ)']]), presets: { kohm: { r1: 10, r2: 4.7, load: 0 }, ohm: { r1: 10000, r2: 4700, load: 0 }, mohm: { r1: 0.01, r2: 0.0047, load: 0 } } }),
        f('r1', 'number', { label: 'R1 (top, to Vin)', default: 10, exclusiveMin: 0, max: AC_VD_MAX.r }),
        f('r2', 'number', { label: 'R2 (bottom, to ground)', default: 4.7, exclusiveMin: 0, max: AC_VD_MAX.r, ...when('find', 'vout') }),
        f('vout', 'number', { label: 'Wanted output voltage', suffix: 'V', default: 3.3, exclusiveMin: 0, max: AC_VD_MAX.volts, crossCheck: true, hint: 'Below the input voltage', ...when('find', 'r2') }),
        f('load', 'number', { label: 'Load resistance across R2 (optional)', default: 0, min: 0, max: AC_VD_MAX.r, hint: '0 = no load' }),
      ],
      output: {
        headline: q('vout', 'Output voltage Vout'),
        stats: [
          q('r2', 'R2'), q('e24', 'Nearest E24 standard value'), q('e24Vout', 'Vout with that E24 resistor'), q('e12', 'Nearest E12 value'),
          { path: 'ratio', format: 'num3', label: 'Divider ratio Vout / Vin' }, q('current', 'Current through the divider'), q('p1', 'Power in R1'), q('p2', 'Power in R2'),
          q('loaded', 'Vout with the load connected'), pct('loadDropPct', 'Drop caused by the load'),
        ],
      },
      answer: 'The output across R2 is Vin x R2 / (R1 + R2). With 9 V, R1 = 10 kΩ and R2 = 4.7 kΩ, Vout = 9 x 4.7 / 14.7 = 2.88 V. To get 3.3 V from 5 V with R1 = 10 kΩ, R2 = 10 x 3.3 / (5 - 3.3) = 19.41 kΩ; the nearest E24 value, 20 kΩ, gives 3.33 V. A 10 kΩ load on a 10 kΩ / 10 kΩ divider from 9 V pulls the output from 4.5 V to 3 V.',
      method: [
        'Vout = Vin x R2 / (R1 + R2): series resistors share the voltage in proportion to their resistance (OpenStax University Physics 2, 10.2). Solved for R2: R2 = R1 x Vout / (Vin - Vout).',
        'A load RL across R2 acts in parallel with it: R2 || RL = R2 RL / (R2 + RL), which replaces R2 in the formula. Current I = Vin / (R1 + R2); power P = I² R.',
        'Nearest standard values from the IEC 60063 E24 and E12 series, by the smallest ratio.',
      ],
      limits: [
        'Ideal resistors at their nominal value; real parts have a tolerance (1% or 5%), so the output varies with them.',
        'A divider is not a power supply: keep the load much larger than R2 (10 times or more) or use a regulator.',
      ],
      examples: [
        { id: 'nine-volt', title: '9 V with 10 kΩ and 4.7 kΩ', input: { find: 'vout', vin: 9, rUnit: 'kohm', r1: 10, r2: 4.7, load: 0 } },
        { id: 'logic-level', title: 'R2 for 3.3 V from 5 V with R1 = 10 kΩ', input: { find: 'r2', vin: 5, rUnit: 'kohm', r1: 10, vout: 3.3, load: 0 } },
        { id: 'loaded', title: '10 kΩ / 10 kΩ from 9 V with a 10 kΩ load', input: { find: 'vout', vin: 9, rUnit: 'kohm', r1: 10, r2: 10, load: 10 } },
      ],
      related: ['ohms-law-calculator', 'resistor-color-code-calculator', 'voltage-drop-calculator', 'kva-calculator'],
    },
    // ---- 16. Flow rate ----------------------------------------------------------------------------------
    {
      ...SCIENCE, id: 'AC016', slug: 'flow-rate-calculator', fn: 'acFlowRate',
      sources: [OS_FLUID, NIST],
      name: 'Flow Rate Calculator', line: 'Q = A v for a pipe, or volume over time',
      title: 'Flow Rate Calculator: Pipe Size or Volume and Time | LIVDAR',
      description: 'Volume flow rate Q = A v from a pipe diameter and flow speed, or from a volume and a time, in L/s, L/min, m³/h, US gal/min and ft³/s.',
      h1: 'Flow rate calculator',
      intro: 'Pick a pipe (inside diameter and mean flow speed) or a volume filled in a time, then the unit you want the result in. Every common unit is shown below it.',
      inputs: [
        f('mode', 'select', { label: 'Work out from', default: 'pipe', options: opts([['pipe', 'Pipe diameter and flow speed'], ['volume', 'Volume and time']]) }),
        f('diameter', 'number', { label: 'Inside diameter', default: 50, exclusiveMin: 0, max: AC_FLOW_MAX.diameter, ...when('mode', 'pipe') }),
        f('dUnit', 'select', { label: 'Diameter unit', default: 'mm', options: opts([['mm', 'millimetres (mm)'], ['cm', 'centimetres (cm)'], ['m', 'metres (m)'], ['in', 'inches (in)']]), presets: { mm: { diameter: 50 }, cm: { diameter: 5 }, m: { diameter: 0.05 }, in: { diameter: 2 } }, ...when('mode', 'pipe') }),
        f('velocity', 'number', { label: 'Mean flow speed', default: 2, exclusiveMin: 0, max: AC_FLOW_MAX.velocity, ...when('mode', 'pipe') }),
        f('vUnit', 'select', { label: 'Speed unit', default: 'ms', options: opts([['ms', 'metres per second (m/s)'], ['fts', 'feet per second (ft/s)']]), presets: { ms: { velocity: 2 }, fts: { velocity: 6.5 } }, ...when('mode', 'pipe') }),
        f('volume', 'number', { label: 'Volume', default: 200, exclusiveMin: 0, max: AC_FLOW_MAX.volume, ...when('mode', 'volume') }),
        f('volUnit', 'select', { label: 'Volume unit', default: 'l', options: opts([['l', 'litres (L)'], ['m3', 'cubic metres (m³)'], ['gal', 'US gallons'], ['ft3', 'cubic feet (ft³)']]), presets: { l: { volume: 200 }, m3: { volume: 0.2 }, gal: { volume: 53 }, ft3: { volume: 7 } }, ...when('mode', 'volume') }),
        f('time', 'number', { label: 'Time', default: 2, exclusiveMin: 0, max: AC_FLOW_MAX.time, ...when('mode', 'volume') }),
        f('tUnit', 'select', { label: 'Time unit', default: 'min', options: opts([['min', 'minutes'], ['s', 'seconds'], ['h', 'hours']]), presets: { min: { time: 2 }, s: { time: 120 }, h: { time: 0.05 } }, ...when('mode', 'volume') }),
        f('out', 'select', { label: 'Show the result in', default: 'ls', options: opts([['ls', 'litres per second (L/s)'], ['lmin', 'litres per minute (L/min)'], ['m3h', 'cubic metres per hour (m³/h)'], ['gpm', 'US gallons per minute (gal/min)'], ['cfs', 'cubic feet per second (ft³/s)']]) }),
      ],
      output: {
        headline: q('result', 'Flow rate'),
        stats: [q('ls', 'Litres per second'), q('lmin', 'Litres per minute'), q('m3h', 'Cubic metres per hour'), q('gpm', 'US gallons per minute'), q('cfs', 'Cubic feet per second'), q('area', 'Inside cross section'), q('velocity', 'Flow speed')],
        table: { path: 'rows', columns: [{ path: 'speed', label: 'Flow speed', format: 'qty' }, { path: 'q', label: 'Flow rate in this pipe', format: 'qty' }] },
      },
      answer: 'Flow rate is the cross section times the mean speed, Q = A v. A pipe with a 50 mm inside diameter has A = π x 0.05² / 4 = 0.0019635 m²; water moving at 2 m/s carries 0.0019635 x 2 = 0.003927 m³/s, which is 3.93 L/s, 14.14 m³/h or 62.24 US gal/min. Filling 200 L in 2 minutes is a flow of 100 L/min, 1.67 L/s.',
      method: [
        'Q = A x v, with A = π d² / 4 from the inside diameter d and v the mean speed of the flow (OpenStax University Physics 1, 14.5). From a volume and a time: Q = V / t.',
        'Units (NIST SP 811): 1 US gallon = 3.785411784 L, 1 ft³ = 28.316847 L, 1 in = 25.4 mm, 1 ft = 0.3048 m.',
      ],
      limits: [
        'For a full pipe and the mean speed across it; the speed at the centre of a pipe is higher than the mean.',
        'This does not work out the pressure loss or the speed a pump or tap can give; use the inside diameter, not the nominal pipe size.',
      ],
      examples: [
        { id: 'pipe-50mm', title: '50 mm pipe at 2 m/s', input: { mode: 'pipe', diameter: 50, dUnit: 'mm', velocity: 2, vUnit: 'ms', out: 'ls' } },
        { id: 'bucket', title: '200 L filled in 2 minutes', input: { mode: 'volume', volume: 200, volUnit: 'l', time: 2, tUnit: 'min', out: 'lmin' } },
        { id: 'pipe-inch', title: '2 in pipe at 6.5 ft/s in gal/min', input: { mode: 'pipe', diameter: 2, dUnit: 'in', velocity: 6.5, vUnit: 'fts', out: 'gpm' } },
      ],
      related: ['liters-to-gallons', 'cubic-meter-calculator', 'aquarium-volume-calculator', 'pressure-calculator'],
    },
  ];
}

export const ART = {
  'future-value-calculator': ['money growing over time with regular payments', 'a row of coin stacks getting taller from left to right, a small calendar and a piggy bank'],
  'npv-calculator': ['future cash brought back to today', 'a timeline with coin stacks at each year shrinking as they slide back toward a small building, an hourglass'],
  'depreciation-calculator': ['an asset losing value year by year', 'a delivery van beside a descending staircase of blocks, a small ledger book'],
  'basis-point-calculator': ['tiny moves in an interest rate', 'a large percent sign split into a fine grid of one hundred little squares, a magnifying glass over one square'],
  'rule-of-72-calculator': ['money doubling', 'one coin stack beside a stack twice as tall, an hourglass and a small number 72 sign'],
  'payback-period-calculator': ['an investment paying for itself', 'a bucket being filled by coins dropping in year by year up to a marked line, a small calendar'],
  'bond-yield-calculator': ['the yield of a bond', 'a decorated bond certificate with coupons along the edge, a few coins, a small upward arrow'],
  'friction-calculator': ['friction holding and sliding', 'a wooden crate on a ramp with a protractor arc at the base, small arrows along the surface'],
  'pressure-calculator': ['force spread over an area', 'a heavy weight resting on a small square plate, a pressure gauge dial beside it'],
  'kva-calculator': ['electrical supply capacity', 'a power generator with three coloured cables, a meter dial showing kVA'],
  'molarity-calculator': ['making a solution of known strength', 'a volumetric flask with clear liquid, a small balance with a pile of salt, a pipette'],
  'specific-heat-calculator': ['heating water and metals', 'a pot of water on a burner with a thermometer, a copper block and an aluminium block beside it'],
  'power-factor-calculator': ['real and reactive power', 'an electric motor connected to a capacitor bank, a power triangle drawn on a small board'],
  'work-calculator': ['work done by a force', 'a child pulling a sled by a rope at an angle across flat snow, a measuring tape along the ground'],
  'voltage-divider-calculator': ['splitting a voltage with two resistors', 'two resistors in series on a breadboard with a battery and a small voltmeter'],
  'flow-rate-calculator': ['water flowing through a pipe', 'a clear pipe with water and flow arrows, a bucket being filled, a stopwatch'],
};
