// Family money_more: engine functions (owned by its builder).
// Savings, home buying, payout and budget simulations. Pure functions on the
// figures the reader enters; every input is checked here as well as by the
// form schema, so the engines are safe to call directly. Results are
// estimates, not financial advice; no country tax rules are applied.

import { EngineInputError, round } from '../../core.js';

const need = (v, field, { min = 0, max = Infinity, exclusiveMin = false, integer = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new EngineInputError('required', field);
  if (integer && !Number.isInteger(v)) throw new EngineInputError('not_an_integer', field);
  if (exclusiveMin ? v <= min : v < min) throw new EngineInputError('below_min', field);
  if (v > max) throw new EngineInputError('above_max', field);
  return v;
};
const oneOf = (v, list, field) => {
  if (!list.includes(v)) throw new EngineInputError('invalid_option', field);
  return v;
};

// ---- MM001 CD calculator ---------------------------------------------------------

export const MM_CD_COMPOUNDING = { daily: 365, monthly: 12, quarterly: 4, yearly: 1 };
export const MM_CD_TERMS = [3, 6, 12, 18, 24, 36, 60];

export function mmCdCalculator({ deposit, rateType = 'apy', ratePct, compounding = 'daily', months, earlyMonths = 0, penaltyMonths = 3 }) {
  need(deposit, 'deposit', { exclusiveMin: true, max: 1e10 });
  oneOf(rateType, ['apy', 'apr'], 'rateType');
  oneOf(compounding, Object.keys(MM_CD_COMPOUNDING), 'compounding');
  need(ratePct, 'ratePct', { max: 100 });
  need(months, 'months', { min: 1, max: 600, integer: true });
  need(earlyMonths, 'earlyMonths', { max: 600, integer: true });
  need(penaltyMonths, 'penaltyMonths', { max: 120 });
  if (earlyMonths >= months) throw new EngineInputError('above_max', 'earlyMonths');
  const n = MM_CD_COMPOUNDING[compounding];
  const r = ratePct / 100;
  // APY (effective yearly yield) and APR (nominal rate compounded n times a year).
  const apy = rateType === 'apy' ? r : (1 + r / n) ** n - 1;
  const apr = rateType === 'apr' ? r : n * ((1 + apy) ** (1 / n) - 1);
  const grow = (m) => deposit * ((1 + apy) ** (m / 12) - 1);
  const interest = grow(months);
  const values = {
    maturity: round(deposit + interest),
    interest: round(interest),
    apyPct: round(apy * 100, 2),
    aprPct: round(apr * 100, 2),
    earlyInterest: null, penalty: null, earlyNet: null, principalLoss: null, eats: null, earlyReturnPct: null,
    terms: MM_CD_TERMS.map((m) => ({ months: m, value: round(deposit + grow(m)), interest: round(grow(m)) })),
  };
  const assumptions = ['Interest stays in the CD until maturity and the rate is fixed for the whole term.'];
  if (earlyMonths > 0) {
    // Penalty: penaltyMonths of simple interest on the deposit at the nominal rate.
    // Rounded to the cent first, so the lines shown add up.
    const earned = round(grow(earlyMonths));
    const penalty = round(deposit * apr * (penaltyMonths / 12));
    const net = round(deposit + earned - penalty);
    values.earlyInterest = earned;
    values.penalty = penalty;
    values.earlyNet = net;
    values.principalLoss = penalty > earned ? round(penalty - earned) : null;
    values.eats = penalty > earned ? 'eats' : 'safe';
    values.earlyReturnPct = round(((net - deposit) / deposit) * 100, 2);
    assumptions.push('Penalty counted as months of simple interest on the whole deposit, a common bank convention; your bank sets its own rule.');
  }
  return { values, assumptions };
}

// ---- MM002 Closing cost calculator -------------------------------------------------

export const MM_CLOSING_LINES = ['origination', 'appraisal', 'inspection', 'title', 'other', 'prepaidInterest', 'taxEscrow', 'insEscrow'];

export function mmClosingCosts({
  price, downPct, ratePct = 0, originationPct = 0, appraisal = 0, inspection = 0, titlePct = 0, otherFees = 0,
  prepaidDays = 0, taxYear = 0, taxMonths = 0, insYear = 0, insMonths = 0, credits = 0,
}) {
  need(price, 'price', { exclusiveMin: true, max: 1e10 });
  need(downPct, 'downPct', { max: 100 });
  need(ratePct, 'ratePct', { max: 30 });
  need(originationPct, 'originationPct', { max: 10 });
  need(appraisal, 'appraisal', { max: 1e8 });
  need(inspection, 'inspection', { max: 1e8 });
  need(titlePct, 'titlePct', { max: 10 });
  need(otherFees, 'otherFees', { max: 1e9 });
  need(prepaidDays, 'prepaidDays', { max: 31, integer: true });
  need(taxYear, 'taxYear', { max: 1e9 });
  need(taxMonths, 'taxMonths', { max: 24 });
  need(insYear, 'insYear', { max: 1e9 });
  need(insMonths, 'insMonths', { max: 24 });
  need(credits, 'credits', { max: 1e9 });
  const down = price * (downPct / 100);
  const loan = price - down;
  // Each line rounded to the cent, so the lines shown add up to the total.
  const amounts = {
    origination: round(loan * (originationPct / 100)),
    appraisal: round(appraisal),
    inspection: round(inspection),
    title: round(price * (titlePct / 100)),
    other: round(otherFees),
    prepaidInterest: round((loan * (ratePct / 100) * prepaidDays) / 365),
    // Escrow deposits are a lender requirement: none without a loan.
    taxEscrow: loan > 0 ? round((taxYear / 12) * taxMonths) : 0,
    insEscrow: loan > 0 ? round((insYear / 12) * insMonths) : 0,
  };
  const total = MM_CLOSING_LINES.reduce((a, k) => a + amounts[k], 0);
  const fees = amounts.origination + amounts.appraisal + amounts.inspection + amounts.title + amounts.other;
  const prepaids = total - fees;
  const credit = Math.min(credits, total);
  const totalPct = round((total / price) * 100, 2);
  const assumptions = ['Illustrative line items you can edit, not a quote: the Loan Estimate from your lender lists the real figures.'];
  if (loan === 0 && (taxYear * taxMonths > 0 || insYear * insMonths > 0)) assumptions.push('No loan, so no escrow account: property tax and insurance are paid directly and are not counted.');
  if (credits > total) assumptions.push('Credits above the closing costs are not counted: lenders usually cap them at the costs.');
  return {
    values: {
      total: round(total),
      totalPct,
      compare: totalPct < 2 ? 'below' : totalPct <= 5 ? 'within' : 'above',
      cashToClose: round(down + total - credit),
      downPayment: round(down),
      loan: round(loan),
      fees: round(fees),
      prepaids: round(prepaids),
      credit: credit > 0 ? round(credit) : null,
      rows: MM_CLOSING_LINES.filter((k) => amounts[k] > 0).map((k) => ({ item: k, amount: round(amounts[k]), sharePct: round((amounts[k] / price) * 100, 2) })),
    },
    assumptions,
  };
}

// ---- MM003 Annuity payout ----------------------------------------------------------

export const MM_FREQUENCY = { monthly: 12, quarterly: 4, yearly: 1 };

// Pays out `p0` a period, raised by `g` once a year, from `balance` for
// `years`; returns the yearly rows of the balance.
function payoutRows(balance, p0, i, m, g, begin, years) {
  let b = balance;
  const rows = [];
  for (let y = 0; y < years; y += 1) {
    const pay = p0 * (1 + g) ** y;
    let yearInterest = 0;
    for (let k = 0; k < m; k += 1) {
      if (!begin) { yearInterest += b * i; b *= 1 + i; }
      b -= pay;
      if (begin) { yearInterest += b * i; b *= 1 + i; }
    }
    // The last balance is 0 up to rounding error.
    rows.push({ year: y + 1, paid: round(pay * m), interest: round(yearInterest), balance: y === years - 1 ? 0 : round(Math.max(0, b)) });
  }
  return rows;
}

export function mmAnnuityPayout({ balance, ratePct, years, frequency = 'monthly', timing = 'end', increasePct = 0 }) {
  oneOf(frequency, Object.keys(MM_FREQUENCY), 'frequency');
  oneOf(timing, ['end', 'begin'], 'timing');
  need(balance, 'balance', { exclusiveMin: true, max: 1e10 });
  need(ratePct, 'ratePct', { max: 50 });
  need(years, 'years', { min: 1, max: 60, integer: true });
  need(increasePct, 'increasePct', { max: 20 });
  const m = MM_FREQUENCY[frequency];
  const i = (1 + ratePct / 100) ** (1 / m) - 1;
  const g = increasePct / 100;
  const begin = timing === 'begin';
  // Value today of one payout a period for `years`, raised by g once a year.
  const v = 1 / (1 + i);
  let a = 0;
  for (let k = 1; k <= m; k += 1) a += v ** (begin ? k - 1 : k);
  let factor = 0;
  let raised = 0; // sum of (1 + g)^y: payouts a period over the years, in first year units
  for (let y = 0; y < years; y += 1) {
    factor += ((1 + g) * v ** m) ** y;
    raised += (1 + g) ** y;
  }
  const p0 = balance / (a * factor);
  const total = p0 * m * raised;
  return {
    values: {
      payment: round(p0),
      lastYearPayment: g > 0 ? round(p0 * (1 + g) ** (years - 1)) : null,
      payments: years * m,
      totalPaid: round(total),
      interest: round(total - balance),
      periodRatePct: round(i * 100, 4),
      rows: payoutRows(balance, p0, i, m, g, begin, years),
    },
    assumptions: ['A steady return every year, payouts of equal size within each year, no fees and no tax.'],
  };
}

// ---- MM004 Budget (50/30/20) -------------------------------------------------------

export const MM_BUDGET_RULES = {
  r503020: [['needs', 50], ['wants', 30], ['savings', 20]],
  r602020: [['needs', 60], ['wants', 20], ['savings', 20]],
  r702010: [['living', 70], ['savings', 20], ['debt', 10]],
};
export const MM_BUDGET_CATEGORIES = {
  needs: ['housing', 'utilities', 'groceries', 'transport', 'insurance', 'debtMin'],
  wants: ['dining', 'entertainment', 'shopping', 'travel'],
  saving: ['savings'],
  extraDebt: ['extraDebt'],
};
const ALL_CATEGORIES = Object.values(MM_BUDGET_CATEGORIES).flat();

export function mmBudget(input) {
  const { income, rule = 'r503020' } = input;
  need(income, 'income', { exclusiveMin: true, max: 1e10 });
  oneOf(rule, Object.keys(MM_BUDGET_RULES), 'rule');
  const amt = {};
  for (const k of ALL_CATEGORIES) amt[k] = need(input[k] ?? 0, k, { max: 1e9 });
  const sum = (keys) => keys.reduce((a, k) => a + amt[k], 0);
  const needs = sum(MM_BUDGET_CATEGORIES.needs);
  const wants = sum(MM_BUDGET_CATEGORIES.wants);
  const actual = {
    needs, wants,
    living: needs + wants,
    // 50/30/20 and 60/20/20: extra debt payments count with savings; 70/20/10 gives them their own 10%.
    savings: amt.savings + (rule === 'r702010' ? 0 : amt.extraDebt),
    debt: amt.extraDebt,
  };
  const spent = needs + wants + amt.savings + amt.extraDebt;
  const has = spent > 0;
  const buckets = MM_BUDGET_RULES[rule];
  const target = Object.fromEntries(buckets.map(([b, pct]) => [b, (income * pct) / 100]));
  const rows = buckets.map(([b, pct]) => ({
    bucket: b, targetPct: pct, target: round(target[b]),
    actual: has ? round(actual[b]) : null,
    actualPct: has ? round((actual[b] / income) * 100, 2) : null,
    difference: has ? round(actual[b] - target[b]) : null,
  }));
  const t = (b) => (b in target ? round(target[b]) : null);
  const assumptions = ['Take-home pay after tax and payroll deductions, per month. The split is a rule of thumb, not financial advice.'];
  if (has && spent > income) assumptions.push('What you entered adds up to more than your take-home pay.');
  return {
    values: {
      savingsTarget: t('savings'),
      needsTarget: t('needs'), wantsTarget: t('wants'), livingTarget: t('living'), debtTarget: t('debt'),
      spent: has ? round(spent) : null,
      spentPct: has ? round((spent / income) * 100, 2) : null,
      unallocated: has ? round(income - spent) : null,
      savingsRatePct: has ? round(((amt.savings + amt.extraDebt) / income) * 100, 2) : null,
      rows,
    },
    assumptions,
  };
}

export const ENGINES = { EVERYDAY: { mmCdCalculator, mmClosingCosts, mmAnnuityPayout, mmBudget } };
