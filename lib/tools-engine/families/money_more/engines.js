// Family money_more: engine functions (owned by its builder).
// Savings, home buying, payout and budget simulations. Pure functions on the
// figures the reader enters; every input is checked here as well as by the
// form schema, so the engines are safe to call directly. Results are
// estimates, not financial advice; no country tax rules are applied.

import { EngineInputError, round, isIsoDate } from '../../core.js';
import { MONEY_MAX } from '../money-max.js';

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
  need(deposit, 'deposit', { exclusiveMin: true, max: MONEY_MAX });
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
  need(price, 'price', { exclusiveMin: true, max: MONEY_MAX });
  need(downPct, 'downPct', { max: 100 });
  need(ratePct, 'ratePct', { max: 30 });
  need(originationPct, 'originationPct', { max: 10 });
  need(appraisal, 'appraisal', { max: MONEY_MAX });
  need(inspection, 'inspection', { max: MONEY_MAX });
  need(titlePct, 'titlePct', { max: 10 });
  need(otherFees, 'otherFees', { max: MONEY_MAX });
  need(prepaidDays, 'prepaidDays', { max: 31, integer: true });
  need(taxYear, 'taxYear', { max: MONEY_MAX });
  need(taxMonths, 'taxMonths', { max: 24 });
  need(insYear, 'insYear', { max: MONEY_MAX });
  need(insMonths, 'insMonths', { max: 24 });
  need(credits, 'credits', { max: MONEY_MAX });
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
  need(balance, 'balance', { exclusiveMin: true, max: MONEY_MAX });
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
  const rows = payoutRows(balance, p0, i, m, g, begin, years);
  // For the chart: the balance and the total paid out at the start and at the end of each year.
  let paidSoFar = 0;
  const drawdown = [{ year: 0, balance: round(balance), paidSoFar: 0 }, ...rows.map((r, y) => { paidSoFar += p0 * m * (1 + g) ** y; return { year: r.year, balance: r.balance, paidSoFar: round(paidSoFar) }; })];
  return {
    values: {
      payment: round(p0),
      lastYearPayment: g > 0 ? round(p0 * (1 + g) ** (years - 1)) : null,
      payments: years * m,
      totalPaid: round(total),
      interest: round(total - balance),
      periodRatePct: round(i * 100, 4),
      rows,
      drawdown,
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
  need(income, 'income', { exclusiveMin: true, max: MONEY_MAX });
  oneOf(rule, Object.keys(MM_BUDGET_RULES), 'rule');
  const amt = {};
  for (const k of ALL_CATEGORIES) amt[k] = need(input[k] ?? 0, k, { max: MONEY_MAX });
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

// ---- MM005 Pension: lump sum or monthly pension ------------------------------------

export const MM_PENSION_MAX_RATE = 30; // % a year: the break-even search range is 0 to this
export const MM_PENSION_EQUAL_PCT = 2; // within 2% of the lump sum counts as about equal

// Value today of a monthly pension of `p` that starts after `defer` years and
// is then paid at the end of each month for `years`, raised by `g` once a year
// from its first year, discounted at the yearly rate `r`.
function pensionValue(p, years, r, g, defer = 0) {
  const v = (1 + r) ** (-1 / 12); // one month of discount
  let a = 0;
  for (let j = 1; j <= 12; j += 1) a += v ** j;
  let factor = 0;
  for (let y = 0; y < years; y += 1) factor += ((1 + g) / (1 + r)) ** y;
  const perUnit = a * factor * (1 + r) ** -defer;
  return { value: p * perUnit, perUnit };
}

export function mmPension({ lumpSum, monthlyPension, years, ratePct, colaPct = 0, deferYears = 0 }) {
  need(lumpSum, 'lumpSum', { exclusiveMin: true, max: MONEY_MAX });
  need(monthlyPension, 'monthlyPension', { exclusiveMin: true, max: MONEY_MAX });
  need(years, 'years', { min: 1, max: 60, integer: true });
  need(ratePct, 'ratePct', { max: MM_PENSION_MAX_RATE });
  need(colaPct, 'colaPct', { max: 20 });
  need(deferYears, 'deferYears', { max: 40, integer: true });
  const r = ratePct / 100;
  const g = colaPct / 100;
  const d = deferYears;
  const { value, perUnit } = pensionValue(monthlyPension, years, r, g, d);
  const diff = value - lumpSum;

  // Break-even return: the yearly rate at which the pension is worth exactly
  // the lump sum. The value falls as the rate rises, so bisection finds it.
  const gap = (x) => pensionValue(monthlyPension, years, x, g, d).value - lumpSum;
  const top = MM_PENSION_MAX_RATE / 100;
  let breakEven = null;
  let breakEvenNote = null;
  if (gap(0) < 0) breakEvenNote = 'lumpAlways';
  else if (gap(top) > 0) breakEvenNote = 'pensionAlways';
  else {
    let lo = 0;
    let hi = top;
    for (let k = 0; k < 100; k += 1) {
      const mid = (lo + hi) / 2;
      if (gap(mid) > 0) lo = mid; else hi = mid;
    }
    breakEven = round(((lo + hi) / 2) * 100, 2);
  }

  // Payments counted at face value, month by month from today, with the yearly
  // raise; the table numbers the years from today, payments from year d + 1.
  const rows = [];
  let paid = 0;
  let pv = 0;
  let matchMonth = null;
  const v = (1 + r) ** (-1 / 12);
  for (let y = 0; y < years; y += 1) {
    const pay = monthlyPension * (1 + g) ** y;
    for (let j = 1; j <= 12; j += 1) {
      paid += pay;
      pv += pay * v ** (12 * (d + y) + j);
      if (matchMonth === null && paid >= lumpSum - 1e-9) matchMonth = 12 * (d + y) + j;
    }
    rows.push({ year: d + y + 1, monthly: round(pay), paid: round(pay * 12), cumulative: round(paid), cumulativeValue: round(pv) });
  }

  const assumptions = [
    'The pension is paid at the end of each month and raised once a year; the lump sum is compared at the same yearly return.',
    'No tax, survivor benefit or early death is counted: the pension is paid for the whole period entered.',
  ];
  if (d > 0) assumptions.push('The lump sum is taken today and the pension starts later; the monthly pension entered is the first payment, not today\'s value.');
  return {
    values: {
      difference: round(diff),
      pensionValue: round(value),
      lumpSum: round(lumpSum),
      verdict: Math.abs(diff) <= (lumpSum * MM_PENSION_EQUAL_PCT) / 100 ? 'equal' : diff > 0 ? 'pension' : 'lump',
      breakEvenRatePct: breakEven,
      breakEvenNote,
      matchTime: matchMonth === null ? null : [Math.floor(matchMonth / 12), matchMonth % 12, 0],
      matchNote: matchMonth === null ? 'never' : null,
      totalPaid: round(paid),
      // The first-year monthly pension, raised the same way, that the lump sum is worth at this return.
      equivalentPension: round(lumpSum / perUnit),
      rows,
    },
    assumptions,
  };
}

// ---- MM006 Prorated salary for a partial month -----------------------------------

export const MM_SALARY_BASES = ['calendar', 'commercial30', 'workdays'];
const MM_COMMERCIAL_MONTH = 30;

const monthDays = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
const isWeekday = (y, m, d) => {
  const w = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return w !== 0 && w !== 6;
};

// Gross pay for the days worked inside one calendar month, by three common
// conventions: calendar days, a 30 day month, and working days (Monday to
// Friday). No tax, social contribution or country rule is applied.
export function mmProratedSalary({ salary, start, end, basis = 'calendar' }) {
  need(salary, 'salary', { exclusiveMin: true, max: MONEY_MAX });
  oneOf(basis, MM_SALARY_BASES, 'basis');
  if (!isIsoDate(start)) throw new EngineInputError('invalid_date', 'start');
  if (!isIsoDate(end)) throw new EngineInputError('invalid_date', 'end');
  if (end < start) throw new EngineInputError('end_before_start', 'end');
  const [y, m, d1] = start.split('-').map(Number);
  const [y2, m2, d2] = end.split('-').map(Number);
  // The end must fall in the start's month: a later month is past its last day.
  if (y2 !== y || m2 !== m) throw new EngineInputError('above_max', 'end');
  const dim = monthDays(y, m);
  const days = d2 - d1 + 1;
  const whole = days === dim;
  let weekdaysMonth = 0;
  let weekdaysWorked = 0;
  for (let d = 1; d <= dim; d += 1) {
    if (!isWeekday(y, m, d)) continue;
    weekdaysMonth += 1;
    if (d >= d1 && d <= d2) weekdaysWorked += 1;
  }
  const count = {
    calendar: [days, dim],
    // A whole month counts 30 days (February included); otherwise the days
    // worked, capped at 30, so 31 days never pay more than one salary.
    commercial30: [whole ? MM_COMMERCIAL_MONTH : Math.min(days, MM_COMMERCIAL_MONTH), MM_COMMERCIAL_MONTH],
    workdays: [weekdaysWorked, weekdaysMonth],
  };
  const rows = MM_SALARY_BASES.map((b) => {
    const [c, n] = count[b];
    return { basis: b, counted: c, inBasis: n, daily: round(salary / n), pay: round((salary * c) / n), sharePct: round((c / n) * 100, 2) };
  });
  const row = rows.find((r) => r.basis === basis);
  const assumptions = ['Gross pay before income tax and social contributions; no country rule is applied.'];
  if (basis === 'calendar') assumptions.push('Every calendar day of the month counts the same, weekends included.');
  if (basis === 'commercial30') assumptions.push('Every month counts as 30 days and a whole month as one full salary, so 31 days are paid as 30.');
  if (basis === 'workdays') assumptions.push('Monday to Friday count as working days; public holidays are not taken out.');
  if (whole) assumptions.push('The period covers the whole month, so the pay is one full monthly salary.');
  return {
    values: {
      pay: row.pay,
      daysCounted: row.counted,
      daysInBasis: row.inBasis,
      dailyRate: row.daily,
      sharePct: row.sharePct,
      // Shown when it differs in meaning from the days counted.
      calendarDays: basis === 'calendar' ? null : days,
      rows,
    },
    assumptions,
  };
}

// ---- MM007 Dividend yield ------------------------------------------------------------

export const MM_DIVIDEND_FREQUENCY = { yearly: 1, semiannual: 2, quarterly: 4, monthly: 12 };
// Share prices 20% and 10% lower and higher, for the table.
export const MM_DIVIDEND_PRICE_STEPS = [-20, -10, 0, 10, 20];

export function mmDividendYield({ price, dividend, frequency = 'quarterly', invested = 0, fractional = false, costPrice = 0 }) {
  need(price, 'price', { exclusiveMin: true, max: MONEY_MAX });
  need(dividend, 'dividend', { max: MONEY_MAX });
  oneOf(frequency, Object.keys(MM_DIVIDEND_FREQUENCY), 'frequency');
  need(invested, 'invested', { max: MONEY_MAX });
  need(costPrice, 'costPrice', { max: MONEY_MAX });
  const n = MM_DIVIDEND_FREQUENCY[frequency];
  const annual = dividend * n;
  // Shares an amount buys at a price: whole shares unless fractional shares are allowed.
  const sharesAt = (p) => (fractional ? invested / p : Math.floor(round(invested / p, 6)));
  const hasAmount = invested > 0;
  const shares = hasAmount ? sharesAt(price) : null;
  const income = hasAmount ? shares * annual : null;
  const assumptions = [
    'The dividend per payment is assumed to stay the same for a whole year.',
    'Income is before tax, fees and currency costs.',
  ];
  if (hasAmount && !fractional) assumptions.push('Only whole shares are bought; the rest of the amount stays as cash.');
  return {
    values: {
      yieldPct: round((annual / price) * 100, 2),
      annualPerShare: round(annual, 4),
      paymentsPerYear: n,
      shares: shares === null ? null : round(shares, 4),
      spent: hasAmount && !fractional ? round(shares * price, 2) : null,
      cashLeft: hasAmount && !fractional ? round(invested - shares * price, 2) : null,
      annualIncome: income === null ? null : round(income, 2),
      monthlyIncome: income === null ? null : round(income / 12, 2),
      perPayment: hasAmount ? round(shares * dividend, 2) : null,
      yieldOnCostPct: costPrice > 0 ? round((annual / costPrice) * 100, 2) : null,
      rows: MM_DIVIDEND_PRICE_STEPS.map((pct) => {
        const p = price * (1 + pct / 100);
        const s = hasAmount ? sharesAt(p) : null;
        return {
          changePct: pct, price: round(p, 2), yieldPct: round((annual / p) * 100, 2),
          shares: s === null ? null : round(s, 4), annualIncome: s === null ? null : round(s * annual, 2),
        };
      }),
    },
    assumptions,
  };
}

// ---- MM008 Savings rate --------------------------------------------------------------

// Commonly cited rules of thumb for the share of income to save: 10% as a
// floor, 15% often quoted for retirement saving, 20% from the 50/30/20 budget.
// Conventions shown for comparison, not targets set by any authority.
export const MM_SAVINGS_RULES = [['min10', 10], ['retire15', 15], ['rule20', 20]];

export function mmSavingsRate({ income, basis = 'net', period = 'month', mode = 'savings', amount }) {
  oneOf(basis, ['net', 'gross'], 'basis');
  oneOf(period, ['month', 'year'], 'period');
  oneOf(mode, ['savings', 'spending'], 'mode');
  need(income, 'income', { exclusiveMin: true, max: MONEY_MAX });
  need(amount, 'amount', { max: MONEY_MAX });
  if (mode === 'savings' && amount > income) throw new EngineInputError('above_max', 'amount');
  const perMonth = period === 'year' ? 1 / 12 : 1;
  const saved = mode === 'savings' ? amount : income - amount;
  const spent = income - saved;
  const incomeM = income * perMonth;
  const savedM = saved * perMonth;
  const spentM = spent * perMonth;
  const rate = (saved / income) * 100;
  const ratePct = round(rate, 2);
  const assumptions = [basis === 'net'
    ? 'Savings rate on take-home pay: tax and payroll deductions are already out of the income.'
    : 'Savings rate on income before tax: tax and payroll deductions count as spending, so the same savings give a lower rate than on take-home pay.'];
  if (saved < 0) assumptions.push('Spending is above income: the gap comes out of savings or is borrowed.');
  return {
    values: {
      ratePct,
      savedMonthly: round(savedM),
      savedYearly: round(savedM * 12),
      spentMonthly: round(spentM),
      spentYearly: round(spentM * 12),
      incomeMonthly: round(incomeM),
      incomeYearly: round(incomeM * 12),
      // Months of current spending that one year of saving pays for.
      monthsCovered: saved > 0 && spent > 0 ? round((savedM * 12) / spentM, 1) : null,
      rows: MM_SAVINGS_RULES.map(([rule, pct]) => ({
        rule, targetPct: pct,
        target: round((incomeM * pct) / 100),
        gap: round(savedM - (incomeM * pct) / 100),
        status: ratePct >= pct ? 'reached' : 'below',
      })),
    },
    assumptions,
  };
}

// ---- MM009 Break-even point --------------------------------------------------------

export const MM_BREAK_EVEN_STEPS = [0.5, 0.75, 1, 1.25, 1.5, 2];
// Whole units, rounded up: a break-even of 400.0000001 units from floating
// point error is still 400.
const ceilUnits = (x) => Math.max(0, Math.ceil(x - 1e-9));

export function mmBreakEven({ fixedCosts, price, variableCost, targetProfit = 0, expectedUnits = 0 }) {
  need(fixedCosts, 'fixedCosts', { max: MONEY_MAX });
  need(price, 'price', { exclusiveMin: true, max: MONEY_MAX });
  need(variableCost, 'variableCost', { max: MONEY_MAX });
  need(targetProfit, 'targetProfit', { max: MONEY_MAX });
  need(expectedUnits, 'expectedUnits', { max: 1e12 });
  // At a price at or below the variable cost each sale adds nothing or loses
  // money, so no volume covers the fixed costs.
  if (variableCost >= price) throw new EngineInputError('price_not_above_variable_cost', 'variableCost');
  const cm = price - variableCost;
  const units = fixedCosts / cm;
  const whole = ceilUnits(units);
  const target = targetProfit > 0 ? (fixedCosts + targetProfit) / cm : null;
  const profitAt = (q) => q * cm - fixedCosts;
  return {
    values: {
      breakEvenUnits: whole,
      breakEvenUnitsExact: round(units, 2),
      breakEvenRevenue: round(units * price),
      contributionMargin: round(cm),
      contributionRatioPct: round((cm / price) * 100, 2),
      targetUnits: target === null ? null : ceilUnits(target),
      targetRevenue: target === null ? null : round(target * price),
      expectedProfit: expectedUnits > 0 ? round(profitAt(expectedUnits)) : null,
      safetyMarginPct: expectedUnits > 0 ? round(((expectedUnits - units) / expectedUnits) * 100, 2) : null,
      // Volumes around the break even point; a small break even gives fewer distinct rows.
      rows: whole > 0 ? [...new Set(MM_BREAK_EVEN_STEPS.map((k) => Math.round(whole * k)))].map((q) => (
        { units: q, revenue: round(q * price), costs: round(fixedCosts + q * variableCost), profit: round(profitAt(q)) }
      )) : [],
    },
    assumptions: ['One product, or an average price and variable cost per unit across your products; fixed costs stay the same at every volume and every unit made is sold.'],
  };
}

export const ENGINES = { EVERYDAY: { mmCdCalculator, mmClosingCosts, mmAnnuityPayout, mmBudget, mmPension, mmProratedSalary, mmDividendYield, mmSavingsRate, mmBreakEven } };
