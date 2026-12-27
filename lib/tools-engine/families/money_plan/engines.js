// Family money_plan: engine functions (owned by its builder).
// Housing budget, property and savings simulations. Pure functions on the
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
// An optional number: missing or empty reads as 0.
const opt = (v, field, o) => (v === undefined || v === null ? 0 : need(v, field, o));
const oneOf = (v, list, field) => {
  if (!list.includes(v)) throw new EngineInputError('invalid_option', field);
  return v;
};

// Fixed monthly payment that repays `amount` over `months` at a yearly rate.
const pmt = (amount, ratePct, months) => {
  if (!(amount > 0)) return 0;
  const r = ratePct / 100 / 12;
  return r === 0 ? amount / months : (amount * r) / (1 - (1 + r) ** -months);
};
const ym = (months) => [Math.floor(months / 12), months % 12, 0];

// ---- MP001 Rent affordability --------------------------------------------------

export const MP_RENT_RULES = ['pct30', 'x40', 'needs'];

export function mpRentAffordability({ income, period = 'year', debts = 0, rule = 'pct30', netMonthly = 0, otherNeeds = 0, targetRent = 0 }) {
  oneOf(period, ['year', 'month'], 'period');
  oneOf(rule, MP_RENT_RULES, 'rule');
  need(income, 'income', { exclusiveMin: true, max: MONEY_MAX });
  need(debts, 'debts', { max: MONEY_MAX });
  opt(netMonthly, 'netMonthly', { max: MONEY_MAX });
  need(otherNeeds, 'otherNeeds', { max: MONEY_MAX });
  opt(targetRent, 'targetRent', { max: MONEY_MAX });
  const gross = period === 'year' ? income / 12 : income;
  if (netMonthly > gross) throw new EngineInputError('above_max', 'netMonthly');
  const net = netMonthly > 0 ? netMonthly : gross;
  const target = targetRent > 0 ? targetRent : 0;
  const max = {
    pct30: gross * 0.3,
    x40: (gross * 12) / 40,
    needs: Math.max(0, net * 0.5 - debts - otherNeeds),
  };
  // Yearly income each rule asks for the target rent (take-home pay for 50/30/20).
  const incomeFor = {
    pct30: (target / 0.3) * 12,
    x40: target * 40,
    needs: ((target + debts + otherNeeds) / 0.5) * 12,
  };
  const maxRent = max[rule];
  // 50/30/20 is a rule for take-home pay: without it the row would read the gross
  // income, so it is left out unless it is the chosen rule (flagged below).
  const rows = netMonthly > 0 || rule === 'needs' ? MP_RENT_RULES : MP_RENT_RULES.filter((k) => k !== 'needs');
  const table = rows.map((k) => ({
    rule: k, maxRent: round(max[k]), yearlyRent: round(max[k] * 12), sharePct: round((max[k] / gross) * 100, 2),
    incomeNeeded: target ? round(incomeFor[k]) : null,
    basis: target ? (k === 'needs' ? 'takeHome' : 'gross') : null,
  }));
  const assumptions = ['Rules of thumb used by renters and landlords, not a landlord\'s decision or financial advice.'];
  if (rule === 'needs' && !(netMonthly > 0)) assumptions.push('No take-home pay entered: the 50/30/20 rule is applied to the gross income, so it reads high.');
  if (rule === 'needs' && max.needs === 0) assumptions.push('Debts and other essentials already use the whole 50% needs share: no rent fits under this rule.');
  return {
    values: {
      maxRent: round(maxRent),
      yearlyRent: round(maxRent * 12),
      sharePct: round((maxRent / gross) * 100, 2),
      shareWithDebts: round(((maxRent + debts) / gross) * 100, 2),
      grossMonthly: round(gross),
      // Gross income for the 30% and 40x rules; take-home pay for 50/30/20.
      incomeForTarget: target && rule !== 'needs' ? round(incomeFor[rule]) : null,
      takeHomeForTarget: target && rule === 'needs' ? round(incomeFor.needs) : null,
      targetSharePct: target ? round((target / gross) * 100, 2) : null,
      guarantorIncome: target && rule === 'x40' ? round(target * 80) : null,
      table,
    },
    assumptions,
  };
}

// ---- MP002 Debt to income ratio ------------------------------------------------

const DTI_LINES = ['housing', 'car', 'student', 'cards', 'other'];
// What the ratio is compared with: common US lender thresholds (36% and 43%,
// the default) or the French HCSF norm for new home loans, an effort rate of
// at most 35% (loan payments with borrower insurance over net income before
// tax), from which banks may depart for 20% of their quarterly lending
// (Banque de France; sources.js hcsfNorm).
const MP_DTI_REFERENCES = ['lenders', 'hcsf'];
const HCSF_MAX = 0.35;

export function mpDebtToIncome({ income, housing = 0, car = 0, student = 0, cards = 0, other = 0, reference = 'lenders' }) {
  oneOf(reference, MP_DTI_REFERENCES, 'reference');
  need(income, 'income', { exclusiveMin: true, max: MONEY_MAX });
  const amounts = { housing, car, student, cards, other };
  for (const k of DTI_LINES) need(amounts[k], k, { max: MONEY_MAX });
  const total = DTI_LINES.reduce((a, k) => a + amounts[k], 0);
  const back = (total / income) * 100;
  const front = (housing / income) * 100;
  // Bands on the ratio as displayed (2 decimals): 36.00% is in the first band,
  // 35.00% within the HCSF norm. Only the band of the chosen reference is set.
  const shown = round(back, 2);
  const hcsf = reference === 'hcsf';
  const band = shown <= 36 ? 'under36' : shown <= 43 ? 'from36to43' : 'over43';
  return {
    values: {
      backPct: round(back, 2),
      frontPct: round(front, 2),
      band: hcsf ? null : band,
      hcsfBand: hcsf ? (shown <= 35 ? 'within35' : 'over35') : null,
      totalDebts: round(total),
      // The rooms before 36% and 43% stay with the HCSF norm; the 35% ones join them.
      room35: hcsf ? round(Math.max(0, income * HCSF_MAX - total)) : null,
      room36: round(Math.max(0, income * 0.36 - total)),
      room43: round(Math.max(0, income * 0.43 - total)),
      incomeFor35: hcsf && total > 0 ? round(total / HCSF_MAX) : null,
      incomeFor36: total > 0 ? round(total / 0.36) : null,
      rows: DTI_LINES.filter((k) => amounts[k] > 0).map((k) => ({ line: k, amount: round(amounts[k]), sharePct: round((amounts[k] / income) * 100, 2) })),
    },
    assumptions: [hcsf
      ? 'French HCSF norm for new home loans: all loan payments, borrower insurance included, at most 35% of net income before income tax; banks may depart from it for up to 20% of their new home lending each quarter. 36% and 43% are common US lender thresholds, not rules.'
      : 'Gross monthly income before tax and minimum monthly payments, the way lenders usually count them. 28%, 36% and 43% are common lender thresholds, not rules.'],
  };
}

// ---- MP003 Rental property cash flow -------------------------------------------

export function mpRentalCashFlow({ price, downPct, ratePct, years, closing = 0, rent, vacancyPct = 0, taxYear = 0, insYear = 0, maintPct = 0, mgmtPct = 0, hoa = 0 }) {
  need(price, 'price', { exclusiveMin: true, max: MONEY_MAX });
  need(downPct, 'downPct', { max: 100 });
  need(ratePct, 'ratePct', { max: 30 });
  need(years, 'years', { min: 1, max: 40 });
  need(closing, 'closing', { max: MONEY_MAX });
  need(rent, 'rent', { exclusiveMin: true, max: MONEY_MAX });
  need(vacancyPct, 'vacancyPct', { max: 100 });
  need(taxYear, 'taxYear', { max: MONEY_MAX });
  need(insYear, 'insYear', { max: MONEY_MAX });
  need(maintPct, 'maintPct', { max: 100 });
  need(mgmtPct, 'mgmtPct', { max: 100 });
  need(hoa, 'hoa', { max: MONEY_MAX });
  const down = price * (downPct / 100);
  const loan = price - down;
  const payment = pmt(loan, ratePct, Math.round(years * 12));
  const vacancy = rent * (vacancyPct / 100);
  const collected = rent - vacancy;
  const maint = rent * (maintPct / 100);
  const mgmt = collected * (mgmtPct / 100);
  const tax = taxYear / 12;
  const ins = insYear / 12;
  const opex = tax + ins + maint + mgmt + hoa;
  const noiMonthly = collected - opex;
  const cashFlow = noiMonthly - payment;
  const invested = down + closing;
  // Rent at which the cash flow is zero: R x ((1 - v)(1 - mgmt) - maint) = fixed costs.
  const k = (1 - vacancyPct / 100) * (1 - mgmtPct / 100) - maintPct / 100;
  const fixed = tax + ins + hoa + payment;
  const line = (key, m) => ({ line: key, monthly: round(m), yearly: round(m * 12) });
  return {
    values: {
      cashFlow: round(cashFlow),
      annualCashFlow: round(cashFlow * 12),
      noi: round(noiMonthly * 12),
      capRatePct: round(((noiMonthly * 12) / price) * 100, 2),
      cocPct: invested > 0 ? round(((cashFlow * 12) / invested) * 100, 2) : null,
      payment: round(payment),
      cashInvested: round(invested),
      dscr: payment > 0 ? round(noiMonthly / payment, 2) : null,
      breakEvenRent: k > 0 ? round(fixed / k) : null,
      rows: [
        line('rent', rent), line('vacancy', -vacancy), line('tax', -tax), line('insurance', -ins), line('maintenance', -maint),
        line('management', -mgmt), line('hoa', -hoa), line('noi', noiMonthly), line('mortgage', -payment), line('cashFlow', cashFlow),
      ].filter((r) => r.monthly !== 0 || ['noi', 'cashFlow', 'rent'].includes(r.line)),
    },
    assumptions: ['A fixed rate mortgage, costs as entered and the same rent all year; no income tax, depreciation, rent growth or resale value.'],
  };
}

// ---- MP004 Home equity loan ----------------------------------------------------

export function mpHomeEquityLoan({ homeValue, balance = 0, cltvPct = 80, ratePct, years, amount = 0 }) {
  need(homeValue, 'homeValue', { exclusiveMin: true, max: MONEY_MAX });
  need(balance, 'balance', { max: MONEY_MAX });
  need(cltvPct, 'cltvPct', { exclusiveMin: true, max: 100 });
  need(ratePct, 'ratePct', { max: 30 });
  need(years, 'years', { min: 1, max: 30 });
  opt(amount, 'amount', { max: MONEY_MAX });
  const maxBorrow = Math.max(0, homeValue * (cltvPct / 100) - balance);
  const reduced = amount > maxBorrow + 0.005;
  const borrow = amount > 0 && !reduced ? amount : maxBorrow;
  const n = Math.round(years * 12);
  const payment = pmt(borrow, ratePct, n);
  const totalPaid = payment * n;
  const terms = [5, 10, 15, 20, 30];
  // The loan month by month: the balance and the interest paid so far at the
  // end of each year (and at the last payment of a term in part years).
  const yearly = [];
  if (borrow > 0) {
    const rm = ratePct / 1200;
    let bal = borrow; let paidInterest = 0;
    yearly.push({ year: 0, balance: round(borrow), interestPaid: 0 });
    for (let m = 1; m <= n; m++) {
      const i = bal * rm;
      paidInterest += i;
      bal = m === n ? 0 : bal + i - payment;
      if (m % 12 === 0 || m === n) yearly.push({ year: round(m / 12, 2), balance: round(Math.max(bal, 0)), interestPaid: round(paidInterest) });
    }
  }
  // The repayment schedule, one row a year from the same run (the last row ends
  // with the last payment): the principal repaid and the interest paid in it
  // and the balance at its end. The principal adds up to the amount borrowed.
  // Its fields are named apart from the payments by term (interest there is a
  // total), as both tables take their column names from the same pack key.
  const schedule = yearly.slice(1).map((y, k) => ({ year: y.year, principal: round(yearly[k].balance - y.balance), yearInterest: round(y.interestPaid - yearly[k].interestPaid), balance: y.balance }));
  const assumptions = ['A fixed rate loan repaid in equal monthly payments; closing costs and fees are not included.'];
  if (maxBorrow === 0) assumptions.push('The mortgage balance already reaches the combined loan to value limit: there is no equity to borrow under it.');
  else if (reduced) assumptions.push('Amount reduced to the maximum the CLTV limit allows.');
  return {
    values: {
      maxBorrow: round(maxBorrow),
      status: maxBorrow === 0 ? 'noEquity' : reduced ? 'reduced' : null,
      borrow: round(borrow),
      payment: borrow > 0 ? round(payment) : null,
      totalInterest: borrow > 0 ? round(totalPaid - borrow) : null,
      totalPaid: borrow > 0 ? round(totalPaid) : null,
      equity: round(homeValue - balance),
      equityPct: round(((homeValue - balance) / homeValue) * 100, 2),
      cltvAfterPct: round(((balance + borrow) / homeValue) * 100, 2),
      rows: borrow > 0 ? terms.map((y) => { const p = pmt(borrow, ratePct, y * 12); return { years: y, payment: round(p), interest: round(p * y * 12 - borrow) }; }) : [],
      yearly,
      schedule,
    },
    assumptions,
  };
}

// ---- MP005 HELOC -----------------------------------------------------------------

export function mpHeloc({ drawn, ratePct, drawYears, repayYears, homeValue = 0, mortgageBalance = 0, cltvPct = 85 }) {
  need(drawn, 'drawn', { exclusiveMin: true, max: MONEY_MAX });
  need(ratePct, 'ratePct', { max: 30 });
  need(drawYears, 'drawYears', { max: 30 });
  need(repayYears, 'repayYears', { min: 1, max: 30 });
  opt(homeValue, 'homeValue', { max: MONEY_MAX });
  opt(mortgageBalance, 'mortgageBalance', { max: MONEY_MAX });
  need(cltvPct, 'cltvPct', { exclusiveMin: true, max: 100 });
  const drawMonths = Math.round(drawYears * 12);
  const repayMonths = Math.round(repayYears * 12);
  const at = (rate) => {
    const io = drawMonths > 0 ? drawn * (rate / 100 / 12) : null;
    const repay = pmt(drawn, rate, repayMonths);
    return { io, repay, interest: (io || 0) * drawMonths + repay * repayMonths - drawn };
  };
  const base = at(ratePct);
  // The monthly payment over the life of the line: one point at the end of
  // each year, and one where the draw period ends inside a year, each holding
  // the payment of the months since the point before (a step chart).
  const timeline = [];
  for (let m = 1; m <= drawMonths + repayMonths; m++) {
    if (m % 12 === 0 || m === drawMonths || m === drawMonths + repayMonths) {
      timeline.push({ year: round(m / 12, 2), payment: round(m <= drawMonths ? base.io : base.repay) });
    }
  }
  const available = homeValue > 0 ? Math.max(0, homeValue * (cltvPct / 100) - mortgageBalance) : null;
  const assumptions = ['The full balance stays drawn through the draw period and is then repaid in equal monthly payments; the rate is held fixed, while most HELOC rates are variable.'];
  if (available !== null && drawn > available) assumptions.push('The balance entered is more than the credit line the combined loan to value limit allows.');
  return {
    values: {
      // The first payment due: interest only in a draw period, else the repayment payment.
      firstPayment: round(base.io === null ? base.repay : base.io),
      firstKind: base.io === null ? 'repay' : 'interestOnly',
      ioPayment: base.io === null ? null : round(base.io),
      repayPayment: round(base.repay),
      jump: base.io === null ? null : round(base.repay - base.io),
      jumpPct: base.io > 0 ? round(((base.repay - base.io) / base.io) * 100, 2) : null,
      totalInterest: round(base.interest),
      totalPaid: round(drawn + base.interest),
      creditLine: available === null ? null : round(available),
      creditLeft: available === null ? null : round(Math.max(0, available - drawn)),
      rows: [-1, 0, 1, 2].map((d) => ratePct + d).filter((p) => p >= 0).map((p) => { const s = at(p); return { ratePct: round(p, 2), io: s.io === null ? null : round(s.io), repay: round(s.repay), interest: round(s.interest) }; }),
      timeline,
      drawEnds: drawMonths > 0 ? round(drawMonths / 12, 2) : null,
    },
    assumptions,
  };
}

// ---- MP006 Mortgage payoff -------------------------------------------------------

const MAX_MONTHS = 1200;
const addMonths = (iso, m) => {
  const [y, mo, d] = iso.split('-').map(Number);
  const t = y * 12 + (mo - 1) + m;
  const ny = Math.floor(t / 12); const nm = t % 12;
  const last = new Date(Date.UTC(ny, nm + 1, 0)).getUTCDate();
  return `${ny}-${String(nm + 1).padStart(2, '0')}-${String(Math.min(d, last)).padStart(2, '0')}`;
};

export function mpMortgagePayoff({ balance, ratePct, payment, extra = 0, lump = 0, targetYears = 0, start }) {
  need(balance, 'balance', { exclusiveMin: true, max: MONEY_MAX });
  need(ratePct, 'ratePct', { max: 30 });
  need(payment, 'payment', { exclusiveMin: true, max: MONEY_MAX });
  need(extra, 'extra', { max: MONEY_MAX });
  need(lump, 'lump', { max: MONEY_MAX });
  opt(targetYears, 'targetYears', { max: 50 });
  if (start !== undefined && !isIsoDate(start)) throw new EngineInputError('invalid_date', 'start');
  if (lump >= balance) throw new EngineInputError('above_max', 'lump');
  const r = ratePct / 100 / 12;
  if (payment <= balance * r) throw new EngineInputError('below_min', 'payment');
  const run = (bal0, pay) => {
    let bal = bal0; let months = 0; let interest = 0; const ends = [];
    while (bal > 0.005) {
      const i = bal * r;
      bal = bal + i - Math.min(pay, bal + i);
      interest += i; months += 1;
      if (months % 12 === 0) ends.push(Math.max(bal, 0));
      if (months > MAX_MONTHS) throw new EngineInputError('below_min', 'payment');
    }
    return { months, interest, ends };
  };
  const base = run(balance, payment);
  const now = run(balance - lump, payment + extra);
  // More a month, on top of the payment and the extra entered (after the lump
  // sum), that clears the balance within the target; rounded up to the cent.
  let extraNeeded = null;
  let targetStatus = null;
  if (targetYears > 0) {
    const n = Math.max(1, Math.round(targetYears * 12));
    if (now.months <= n) { extraNeeded = 0; targetStatus = 'met'; } else {
      const x = Math.max(0, pmt(balance - lump, ratePct, n) - payment - extra);
      extraNeeded = Math.ceil(x * 100 - 1e-9) / 100;
      targetStatus = 'short';
    }
  }
  const years = Math.ceil(base.months / 12);
  const rows = Array.from({ length: years }, (_, i) => ({ year: i + 1, base: round(base.ends[i] ?? 0), extra: round(now.ends[i] ?? 0) }));
  return {
    values: {
      // Today's balances, where the chart starts (after the lump sum with the extra).
      first: { year: 0, base: round(balance), extra: round(balance - lump) },
      payoffNew: ym(now.months),
      payoffBase: ym(base.months),
      saved: base.months > now.months ? ym(base.months - now.months) : null,
      monthsNew: now.months,
      monthsBase: base.months,
      dateNew: start ? addMonths(start, now.months - 1) : null,
      dateBase: start ? addMonths(start, base.months - 1) : null,
      interestBase: round(base.interest),
      interestNew: round(now.interest),
      interestSaved: extra > 0 || lump > 0 ? round(base.interest - now.interest) : null,
      extraNeeded,
      targetStatus,
      rows,
    },
    assumptions: ['A fixed rate, interest charged monthly on the balance, the payment entered as principal and interest only; extra payments go to the principal with no prepayment fee.'],
  };
}

// ---- MP007 Retirement savings ----------------------------------------------------

export function mpRetirementSavings({ age, retireAge, savings = 0, monthly = 0, growthPct = 0, returnPct, inflationPct = 0 }) {
  need(age, 'age', { min: 16, max: 80, integer: true });
  need(retireAge, 'retireAge', { min: 17, max: 90, integer: true });
  if (retireAge <= age) throw new EngineInputError('below_min', 'retireAge');
  need(savings, 'savings', { max: MONEY_MAX });
  need(monthly, 'monthly', { max: MONEY_MAX });
  need(growthPct, 'growthPct', { max: 20 });
  need(returnPct, 'returnPct', { max: 20 });
  need(inflationPct, 'inflationPct', { max: 20 });
  const years = retireAge - age;
  const rm = (1 + returnPct / 100) ** (1 / 12) - 1;
  const infl = 1 + inflationPct / 100;
  let bal = savings; let paid = 0; let c = monthly;
  const rows = [];
  // Every year for the chart, from today's savings at today's age.
  const yearly = [];
  for (let y = 1; y <= years; y++) {
    for (let m = 0; m < 12; m++) { bal = bal * (1 + rm) + c; paid += c; }
    if (y % 5 === 0 || y === years) rows.push({ age: age + y, balance: round(bal), real: round(bal / infl ** y), contributed: round(savings + paid) });
    yearly.push({ age: age + y, balance: round(bal), real: round(bal / infl ** y), contributed: round(savings + paid) });
    if (y < years) c *= 1 + growthPct / 100;
  }
  return {
    values: {
      now: { age, balance: round(savings), real: round(savings), contributed: round(savings) },
      yearly,
      nominal: round(bal),
      real: round(bal / infl ** years),
      years,
      contributed: round(paid),
      startSavings: round(savings),
      growth: round(bal - savings - paid),
      lastMonthly: round(c),
      rows,
    },
    assumptions: ['A constant yearly return and inflation, contributions at the end of each month and raised once a year; no tax, fees or account limits.'],
  };
}

// ---- MP008 Present value ---------------------------------------------------------

export const MP_COMPOUNDING = { yearly: 1, semiannual: 2, quarterly: 4, monthly: 12, daily: 365 };

export function mpPresentValue({ fv = 0, ratePct, years, compounding = 'yearly', payment = 0, timing = 'end' }) {
  const k = MP_COMPOUNDING[compounding];
  if (!k) throw new EngineInputError('invalid_option', 'compounding');
  oneOf(timing, ['end', 'begin'], 'timing');
  need(fv, 'fv', { max: 1e12 });
  need(ratePct, 'ratePct', { max: 100 });
  need(years, 'years', { exclusiveMin: true, max: 100 });
  opt(payment, 'payment', { max: MONEY_MAX });
  if (!(fv > 0) && !(payment > 0)) throw new EngineInputError('required', 'fv');
  // Whole payment periods only (at least 1 when a payment is entered).
  const periods = Math.max(payment > 0 ? 1 : 0, Math.floor(years * k + 1e-9));
  const pv = (rate) => {
    const i = rate / 100 / k;
    const df = (1 + i) ** -(years * k);
    let ann = 0;
    if (payment > 0) {
      ann = i === 0 ? payment * periods : payment * ((1 - (1 + i) ** -periods) / i);
      if (timing === 'begin') ann *= 1 + i;
    }
    return { df, lump: fv * df, ann };
  };
  const p = pv(ratePct);
  const rows = [-2, -1, 0, 1, 2].map((d) => ratePct + d).filter((x) => x >= 0).map((x) => { const s = pv(x); return { ratePct: round(x, 2), factor: fv > 0 ? round(s.df, 4) : null, pv: round(s.lump + s.ann) }; });
  return {
    values: {
      pv: round(p.lump + p.ann),
      pvLump: fv > 0 ? round(p.lump) : null,
      pvPayments: payment > 0 ? round(p.ann) : null,
      factor: fv > 0 ? round(p.df, 4) : null,
      discount: fv > 0 ? round(fv - p.lump) : null,
      effectivePct: round(((1 + ratePct / 100 / k) ** k - 1) * 100, 2),
      periods: payment > 0 ? periods : null,
      rows,
    },
    assumptions: ['A constant rate for the whole period; payments, if any, are equal and made once per compounding period.'],
  };
}

// ---- MP009 SIP (systematic investment plan) ---------------------------------------

export const MP_TIMING = ['start', 'end'];

// The value of a fixed monthly investment at a yearly return quoted as a
// nominal rate: monthly rate = yearly rate / 12. A yearly cost (an expense
// ratio style charge) is taken off the return before it is split by month.
export function mpSip({ monthly, returnPct, years, stepUpPct = 0, costPct = 0, timing = 'start' }) {
  oneOf(timing, MP_TIMING, 'timing');
  need(monthly, 'monthly', { exclusiveMin: true, max: MONEY_MAX });
  need(returnPct, 'returnPct', { max: 50 });
  need(years, 'years', { min: 1, max: 50, integer: true });
  need(stepUpPct, 'stepUpPct', { max: 100 });
  need(costPct, 'costPct', { max: 10 });
  const run = (ratePct) => {
    const i = ratePct / 100 / 12;
    let bal = 0; let paid = 0; let c = monthly;
    const rows = [];
    for (let y = 1; y <= years; y++) {
      for (let m = 0; m < 12; m++) {
        bal = timing === 'start' ? (bal + c) * (1 + i) : bal * (1 + i) + c;
        paid += c;
      }
      rows.push({ year: y, invested: round(paid), value: round(bal), gains: round(bal - paid) });
      if (y < years) c *= 1 + stepUpPct / 100;
    }
    return { bal, paid, last: c, rows };
  };
  const net = run(returnPct - costPct);
  const gross = costPct > 0 ? run(returnPct) : null;
  const assumptions = ['The yearly return is split into twelve equal monthly rates and held constant; no tax, entry or exit charges are applied.'];
  if (costPct > returnPct) assumptions.push('The yearly cost is higher than the expected return: the plan loses value each month.');
  return {
    values: {
      finalValue: round(net.bal),
      invested: round(net.paid),
      gains: round(net.bal - net.paid),
      gainPct: round(((net.bal - net.paid) / net.paid) * 100, 2),
      costDrag: gross ? round(gross.bal - net.bal) : null,
      valueBeforeCost: gross ? round(gross.bal) : null,
      lastMonthly: stepUpPct > 0 ? round(net.last) : null,
      months: years * 12,
      // With a yearly cost, each year also carries the value without it (the chart's third line).
      rows: gross ? net.rows.map((r, k) => ({ ...r, beforeCost: gross.rows[k].value })) : net.rows,
      first: { year: 0, invested: 0, value: 0, gains: 0, beforeCost: gross ? 0 : null },
    },
    assumptions,
  };
}

// ---- MP010 Recurring deposit -------------------------------------------------------

export const MP_RD_COMPOUNDING = { quarterly: 4, monthly: 12 };

// Each deposit is made at the start of a month and grows to maturity at
// (1 + r / k)^(k x months left / 12). For quarterly compounding over whole
// quarters this equals the closed form P x ((1 + i)^N - 1) / (1 - (1 + i)^(-1/3)).
export function mpRecurringDeposit({ deposit, ratePct, months, compounding = 'quarterly' }) {
  const k = MP_RD_COMPOUNDING[compounding];
  if (!k) throw new EngineInputError('invalid_option', 'compounding');
  need(deposit, 'deposit', { exclusiveMin: true, max: MONEY_MAX });
  need(ratePct, 'ratePct', { max: 30 });
  need(months, 'months', { min: 6, max: 120, integer: true });
  const g = (1 + ratePct / 100 / k) ** (k / 12); // growth of one month
  // Value after t months of the deposits made so far: sum of P x g^(t - j + 1).
  const valueAt = (t) => {
    let v = 0;
    for (let j = 1; j <= t; j++) v += deposit * g ** (t - j + 1);
    return v;
  };
  const maturity = valueAt(months);
  const deposited = deposit * months;
  const marks = [];
  for (let t = 12; t < months; t += 12) marks.push(t);
  marks.push(months);
  return {
    values: {
      maturity: round(maturity),
      deposited: round(deposited),
      interest: round(maturity - deposited),
      interestPct: round(((maturity - deposited) / deposited) * 100, 2),
      effectivePct: round(((1 + ratePct / 100 / k) ** k - 1) * 100, 2),
      rows: marks.map((t) => { const v = valueAt(t); return { month: t, deposited: round(deposit * t), value: round(v), interest: round(v - deposit * t) }; }),
    },
    assumptions: ['A fixed rate for the whole term, every deposit on time at the start of the month, and interest left in until maturity; no tax withheld and no early closure.'],
  };
}

// ---- MP011 SWP (systematic withdrawal plan) ----------------------------------------

// Each month: the withdrawal comes out first, then the rest grows at the
// yearly return / 12. The withdrawal rises once a year by the increase.
export function mpSwp({ balance, withdrawal, increasePct = 0, returnPct, years }) {
  need(balance, 'balance', { exclusiveMin: true, max: MONEY_MAX });
  need(withdrawal, 'withdrawal', { exclusiveMin: true, max: MONEY_MAX });
  need(increasePct, 'increasePct', { max: 50 });
  need(returnPct, 'returnPct', { max: 50 });
  need(years, 'years', { min: 1, max: 50, integer: true });
  const i = returnPct / 100 / 12;
  const n = years * 12;
  let bal = balance; let out = 0; let w = withdrawal; let runsOut = null;
  const rows = [];
  // For the chart: the balance and the total withdrawn at the start, at the end
  // of each year and at the withdrawal that empties the balance (in years).
  const drawdown = [{ year: 0, balance: round(balance), withdrawn: 0 }];
  let yearOut = 0;
  for (let m = 1; m <= n; m++) {
    const paid = Math.min(w, bal);
    bal -= paid; out += paid; yearOut += paid;
    // The money runs out in the month the balance reaches 0, unless that is
    // the last month and its withdrawal was paid in full.
    if (bal <= 0.005 && runsOut === null && (m < n || w - paid > 0.005)) {
      runsOut = m;
      drawdown.push({ year: round((m - 1) / 12, 2), balance: 0, withdrawn: round(out) });
    }
    if (bal <= 0.005) bal = 0;
    bal *= 1 + i;
    if (m % 12 === 0) {
      if (runsOut === null) drawdown.push({ year: m / 12, balance: round(bal), withdrawn: round(out) });
      rows.push({ year: m / 12, withdrawn: round(yearOut), balance: round(bal) });
      yearOut = 0;
      if (runsOut !== null) break;
      w *= 1 + increasePct / 100;
    }
  }
  if (runsOut !== null) bal = 0;
  // Level withdrawal that leaves 0 after the last month (an annuity due):
  // balance / sum of (1 + i)^-(m - 1); with the yearly increase, each term is
  // scaled by (1 + increase)^(year - 1). Rounded down to the cent so it lasts.
  const pv = (inc) => {
    let s = 0;
    for (let m = 1; m <= n; m++) s += (1 + inc / 100) ** Math.floor((m - 1) / 12) * (1 + i) ** -(m - 1);
    return s;
  };
  const floorCent = (x) => Math.floor(x * 100 + 1e-7) / 100;
  return {
    values: {
      endBalance: round(bal),
      totalWithdrawn: round(out),
      growth: round(out + bal - balance),
      lasts: runsOut === null ? 'whole' : 'runsOut',
      runsOutYear: runsOut === null ? null : Math.ceil(runsOut / 12),
      runsOutMonth: runsOut === null ? null : ((runsOut - 1) % 12) + 1,
      sustainable: floorCent(balance / pv(0)),
      sustainableRising: increasePct > 0 ? floorCent(balance / pv(increasePct)) : null,
      rows,
      drawdown,
      runsOutAt: runsOut === null ? null : round((runsOut - 1) / 12, 2),
    },
    assumptions: ['A constant return credited monthly, withdrawals at the start of each month and raised once a year; no tax, exit charges or market swings.'],
  };
}

// ---- MP012 Rent to income ratio ------------------------------------------------

// Shares of gross income the table checks the rent against. 30% is the common
// renter's rule of thumb; the others are shown for comparison, not as rules.
export const MP_RTI_SHARES = [25, 30, 33, 35, 40, 50];

export function mpRentToIncome({ rent, income, period = 'year', targetPct = 30 }) {
  oneOf(period, ['year', 'month'], 'period');
  need(rent, 'rent', { exclusiveMin: true, max: MONEY_MAX });
  need(income, 'income', { exclusiveMin: true, max: MONEY_MAX });
  need(targetPct, 'targetPct', { min: 1, max: 100 });
  const gross = period === 'year' ? income / 12 : income;
  const ratio = (rent / gross) * 100;
  // Judged on the shown two decimal ratio, so 30.00% is within a 30% target.
  const ratioPct = round(ratio, 2);
  const assumptions = ['The ratio uses income before tax, as landlords and the 30% rule do; utilities, deposits and fees are not part of the rent.'];
  if (rent > gross) assumptions.push('The rent is higher than the whole gross monthly income.');
  return {
    values: {
      ratioPct,
      verdict: ratioPct <= targetPct ? 'within' : 'over',
      grossMonthly: round(gross),
      grossYearly: round(gross * 12),
      affordableRent: round((gross * targetPct) / 100),
      rentGap: round((gross * targetPct) / 100 - rent),
      incomeNeededMonthly: round(rent / (targetPct / 100)),
      incomeNeededYearly: round((rent / (targetPct / 100)) * 12),
      income40x: round(rent * 40),
      meets40x: gross * 12 >= rent * 40 - 0.005 ? 'yes40' : 'no40',
      incomeMultiple: round((gross * 12) / rent, 2),
      rows: MP_RTI_SHARES.map((pct) => ({
        sharePct: pct,
        maxRent: round((gross * pct) / 100),
        incomeNeeded: round((rent / (pct / 100)) * 12),
        fits: ratioPct <= pct ? 'fits' : 'above',
      })),
    },
    assumptions,
  };
}

export const ENGINES = {
  EVERYDAY: { mpRentAffordability, mpDebtToIncome, mpRentalCashFlow, mpHomeEquityLoan, mpHeloc, mpMortgagePayoff, mpRetirementSavings, mpPresentValue, mpSip, mpRecurringDeposit, mpSwp, mpRentToIncome },
};
