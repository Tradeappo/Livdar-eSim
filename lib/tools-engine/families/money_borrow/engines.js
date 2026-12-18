// Family money_borrow: engine functions (owned by its builder).
// Borrowing simulations: auto loan, real APR with fees, implied interest rate,
// refinance, debt consolidation and car lease. Pure functions; every input is
// checked here as well as by the form schema. Rates are monthly (yearly / 12),
// payments are level and paid at the end of each month.

import { EngineInputError, round } from '../../core.js';
import { loanSchedule } from '../../engines/everyday.js';
import { MONEY_MAX } from '../money-max.js';

const need = (v, field, { min = 0, max = Infinity, exclusiveMin = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new EngineInputError('required', field);
  if (exclusiveMin ? v <= min : v < min) throw new EngineInputError('below_min', field);
  if (v > max) throw new EngineInputError('above_max', field);
  return v;
};
const months = (v, field, max = 600) => {
  need(v, field, { min: 1, max });
  if (!Number.isInteger(v)) throw new EngineInputError('not_an_integer', field);
  return v;
};
const oneOf = (v, list, field) => {
  if (!list.includes(v)) throw new EngineInputError('invalid_option', field);
  return v;
};

// Level monthly payment of principal p over n months at monthly rate r.
export const mbPayment = (p, r, n) => (r === 0 ? p / n : (p * r) / (1 - (1 + r) ** -n));
// Present value of n level payments at monthly rate i.
const pv = (pay, i, n) => (i === 0 ? pay * n : (pay * (1 - (1 + i) ** -n)) / i);

// Monthly rate i at which n payments of `pay` are worth `target` today, by
// bisection (the present value falls as the rate rises). null when the rate
// would be below zero or above `hi` a month.
export function mbSolveRate(pay, n, target, hi = 1) {
  if (pay * n < target - 1e-9) return null;
  if (Math.abs(pay * n - target) <= 1e-9) return 0;
  if (pv(pay, hi, n) > target) return null;
  let lo = 0;
  for (let k = 0; k < 200; k++) {
    const mid = (lo + hi) / 2;
    if (pv(pay, mid, n) > target) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

// Months and interest to clear `balance` at monthly rate r paying `pay` a month.
// null when the payment does not cover the first month's interest, or does
// not clear the balance within 1200 months (100 years).
export function mbAmortize(balance, r, pay) {
  if (!(pay > balance * r + 0.005)) return null;
  let bal = balance; let n = 0; let interest = 0;
  while (bal > 0.005 && n < 1200) {
    const i = bal * r;
    interest += i;
    bal = bal + i - Math.min(pay, bal + i);
    n += 1;
  }
  if (bal > 0.005) return null; // not cleared within 100 years
  return { months: n, interest };
}

const termMonths = (term, unit) => {
  oneOf(unit, ['years', 'months'], 'termUnit');
  need(term, 'term', { exclusiveMin: true, max: unit === 'years' ? 40 : 480 });
  const n = Math.round(unit === 'years' ? term * 12 : term);
  if (n < 1) throw new EngineInputError('below_min', 'term');
  return n;
};

// ---- Auto loan --------------------------------------------------------------

export const AUTO_TERMS = [24, 36, 48, 60, 72, 84];

export function mbAutoLoan({ price, tradeIn = 0, owed = 0, down = 0, taxPct = 0, taxBase = 'net', fees = 0, rollIn = true, aprPct, months: n }) {
  need(price, 'price', { exclusiveMin: true, max: MONEY_MAX });
  need(tradeIn, 'tradeIn', { max: price });
  need(owed, 'owed', { max: MONEY_MAX });
  need(down, 'down', { max: MONEY_MAX });
  need(taxPct, 'taxPct', { max: 30 });
  oneOf(taxBase, ['price', 'net'], 'taxBase');
  need(fees, 'fees', { max: MONEY_MAX });
  need(aprPct, 'aprPct', { max: 50 });
  n = Number(n);
  oneOf(n, AUTO_TERMS, 'months');
  const tax = ((taxBase === 'net' ? price - tradeIn : price) * taxPct) / 100;
  const rolled = rollIn ? tax + fees : 0;
  const financed = price - tradeIn + owed - down + rolled;
  if (financed <= 0) throw new EngineInputError('above_max', 'down');
  const r = aprPct / 100 / 12;
  const at = (m) => {
    const pay = mbPayment(financed, r, m);
    return { months: m, payment: round(pay, 2), interest: round(pay * m - financed, 2), paid: round(pay * m, 2) };
  };
  const chosen = at(n);
  const upfront = down + (rollIn ? 0 : tax + fees);
  const assumptions = ['A fixed rate and equal monthly payments, the first one month after signing.'];
  if (owed > 0) assumptions.push('What is still owed on the trade-in is added to the new loan.');
  if (taxBase === 'net' && tradeIn > 0) assumptions.push('Sales tax is charged on the price minus the trade-in value.');
  return {
    values: {
      payment: chosen.payment,
      financed: round(financed, 2),
      salesTax: round(tax, 2),
      totalInterest: chosen.interest,
      upfront: round(upfront, 2),
      totalPaid: round(upfront + chosen.paid, 2),
      totalCost: round(price + tax + fees + owed + chosen.interest, 2),
      terms: AUTO_TERMS.map(at),
    },
    assumptions,
  };
}

// ---- Real APR of a loan with fees -------------------------------------------

export const APR_TABLE_MONTHS = [12, 24, 36, 60, 84, 120, 180, 240, 360];

export function mbLoanApr({ amount, ratePct, term, termUnit = 'years', fees = 0, feeMode = 'upfront' }) {
  need(amount, 'amount', { exclusiveMin: true, max: MONEY_MAX });
  need(ratePct, 'ratePct', { max: 60 });
  const n = termMonths(term, termUnit);
  oneOf(feeMode, ['upfront', 'financed'], 'feeMode');
  need(fees, 'fees', { max: MONEY_MAX });
  if (feeMode === 'upfront' && fees >= amount) throw new EngineInputError('above_max', 'fees');
  const r = ratePct / 100 / 12;
  const at = (m) => {
    const principal = feeMode === 'financed' ? amount + fees : amount;
    const received = feeMode === 'financed' ? amount : amount - fees;
    const pay = mbPayment(principal, r, m);
    const i = mbSolveRate(pay, m, received, 2);
    return { pay, received, i };
  };
  const { pay, received, i } = at(n);
  if (i === null) throw new EngineInputError('above_max', 'fees');
  const finance = pay * n - received;
  return {
    values: {
      apr: round(i * 1200, 3),
      aprc: round(((1 + i) ** 12 - 1) * 100, 3),
      ratePct: round(ratePct, 3),
      gap: round(i * 1200 - ratePct, 3),
      payment: round(pay, 2),
      financeCharge: round(finance, 2),
      received: round(received, 2),
      totalPaid: round(pay * n, 2),
      byTerm: APR_TABLE_MONTHS.map((m) => {
        const x = at(m);
        return { months: m, payment: round(x.pay, 2), apr: x.i === null ? null : round(x.i * 1200, 3) };
      }),
    },
    assumptions: [
      feeMode === 'financed' ? 'The fees are added to the loan: you receive the amount and repay the amount plus the fees.' : 'The fees are paid at the start or taken from the loan: you repay the full amount but receive the amount minus the fees.',
      'Equal monthly payments; the APR is the yearly rate at which those payments are worth exactly what you receive.',
    ],
  };
}

// ---- Interest rate from the payment -----------------------------------------

export function mbInterestRate({ amount, payment, term, termUnit = 'years' }) {
  need(amount, 'amount', { exclusiveMin: true, max: MONEY_MAX });
  need(payment, 'payment', { exclusiveMin: true, max: MONEY_MAX });
  const n = termMonths(term, termUnit);
  if (payment * n < amount - 0.005) throw new EngineInputError('below_min', 'payment');
  const i = payment * n <= amount + 0.005 ? 0 : mbSolveRate(payment, n, amount, 1);
  if (i === null) throw new EngineInputError('above_max', 'payment');
  const ratePct = i * 1200;
  const sched = loanSchedule({ amount, ratePct, years: n / 12 });
  return {
    values: {
      ratePct: round(ratePct, 3),
      effectivePct: round(((1 + i) ** 12 - 1) * 100, 3),
      monthlyPct: round(i * 100, 4),
      totalInterest: round(Math.max(payment * n - amount, 0), 2),
      totalPaid: round(payment * n, 2),
      months: n,
      yearly: sched.values.yearly,
    },
    assumptions: ['Equal monthly payments, the first one month after the loan is paid out, and no fees: with fees included the result is the APR.'],
  };
}

// ---- Refinance --------------------------------------------------------------

export function mbRefinance({ balance, ratePct, remaining, newRatePct, newMonths, costs = 0 }) {
  need(balance, 'balance', { exclusiveMin: true, max: MONEY_MAX });
  need(ratePct, 'ratePct', { max: 60 });
  months(remaining, 'remaining');
  need(newRatePct, 'newRatePct', { max: 60 });
  months(newMonths, 'newMonths');
  need(costs, 'costs', { max: MONEY_MAX });
  const oldPay = mbPayment(balance, ratePct / 1200, remaining);
  const newPay = mbPayment(balance, newRatePct / 1200, newMonths);
  const oldInterest = oldPay * remaining - balance;
  const newInterest = newPay * newMonths - balance;
  const saving = oldPay - newPay;
  const breakEven = saving > 0.005 ? Math.ceil(costs / saving) : null;
  const assumptions = ['Both loans have a fixed rate and equal monthly payments; the closing costs are paid in cash, not added to the new loan.'];
  if (newMonths > remaining) assumptions.push('The new loan runs longer than the current one: a lower payment can still cost more interest in total.');
  return {
    values: {
      saving: round(saving, 2),
      currentPayment: round(oldPay, 2),
      newPayment: round(newPay, 2),
      breakEven,
      oldInterest: round(oldInterest, 2),
      newInterest: round(newInterest, 2),
      netSaving: round(oldInterest - newInterest - costs, 2),
      compare: [
        { loan: 'current', payment: round(oldPay, 2), months: remaining, interest: round(oldInterest, 2), total: round(oldPay * remaining, 2) },
        { loan: 'new', payment: round(newPay, 2), months: newMonths, interest: round(newInterest, 2), total: round(newPay * newMonths + costs, 2) },
      ],
    },
    assumptions,
  };
}

// ---- Debt consolidation -----------------------------------------------------

export const DEBT_KINDS = ['card', 'store', 'personal', 'car', 'student', 'overdraft', 'medical', 'other'];
export const DEBT_ROWS = 8;

export function mbConsolidation({ debts, loanApr, loanMonths, feePct = 0 }) {
  if (!Array.isArray(debts) || debts.length === 0) throw new EngineInputError('too_few_items', 'debts');
  if (debts.length > DEBT_ROWS) throw new EngineInputError('too_many_items', 'debts');
  need(loanApr, 'loanApr', { max: 60 });
  months(loanMonths, 'loanMonths', 360);
  need(feePct, 'feePct', { max: 20 });
  let total = 0; let monthly = 0; let interest = 0; let longest = 0;
  const rows = debts.map((d, k) => {
    const kind = oneOf(d.kind || 'other', DEBT_KINDS, `debts.${k}.kind`);
    const balance = need(d.balance, `debts.${k}.balance`, { exclusiveMin: true, max: MONEY_MAX });
    const apr = need(d.apr, `debts.${k}.apr`, { max: 100 });
    const pay = need(d.payment, `debts.${k}.payment`, { exclusiveMin: true, max: MONEY_MAX });
    const a = mbAmortize(balance, apr / 1200, pay);
    if (!a) throw new EngineInputError('below_min', `debts.${k}.payment`);
    total += balance; monthly += pay; interest += a.interest; longest = Math.max(longest, a.months);
    return { kind, balance: round(balance, 2), apr: round(apr, 2), payment: round(pay, 2), months: a.months, interest: round(a.interest, 2) };
  });
  const fee = (total * feePct) / 100;
  const principal = total + fee;
  const newPay = mbPayment(principal, loanApr / 1200, loanMonths);
  const newInterest = newPay * loanMonths - principal;
  const newCost = newInterest + fee;
  const assumptions = ['Each debt keeps its rate and its payment until it is cleared, with no new spending; the consolidation loan has a fixed rate.'];
  if (fee > 0) assumptions.push('The fee is added to the consolidation loan, so interest is charged on it too.');
  return {
    values: {
      difference: round(interest - newCost, 2),
      currentMonthly: round(monthly, 2),
      newPayment: round(newPay, 2),
      monthlyLower: monthly - newPay > 0.005 ? round(monthly - newPay, 2) : null,
      monthlyHigher: newPay - monthly > 0.005 ? round(newPay - monthly, 2) : null,
      total: round(total, 2),
      currentInterest: round(interest, 2),
      currentMonths: longest,
      fee: fee > 0 ? round(fee, 2) : null,
      newInterest: round(newInterest, 2),
      newCost: round(newCost, 2),
      rows,
    },
    assumptions,
  };
}

// ---- Car lease (US style money factor) ---------------------------------------

export function mbCarLease({ msrp, price, down = 0, residualPct, rateMode = 'apr', rate, months: n, taxPct = 0, fees = 0, feesMode = 'cap' }) {
  need(msrp, 'msrp', { exclusiveMin: true, max: MONEY_MAX });
  need(price, 'price', { exclusiveMin: true, max: MONEY_MAX });
  need(down, 'down', { max: MONEY_MAX });
  need(residualPct, 'residualPct', { exclusiveMin: true, max: 100 });
  oneOf(rateMode, ['apr', 'mf'], 'rateMode');
  need(rate, 'rate', { max: rateMode === 'mf' ? 0.05 : 50 });
  months(n, 'months', 120);
  need(taxPct, 'taxPct', { max: 30 });
  need(fees, 'fees', { max: MONEY_MAX });
  oneOf(feesMode, ['cap', 'upfront'], 'feesMode');
  const mf = rateMode === 'mf' ? rate : rate / 2400;
  const capCost = price + (feesMode === 'cap' ? fees : 0) - down;
  const residual = (msrp * residualPct) / 100;
  if (capCost <= residual) throw new EngineInputError('above_max', down > 0 ? 'down' : 'residualPct');
  const depreciation = (capCost - residual) / n;
  const financeFee = (capCost + residual) * mf;
  const base = depreciation + financeFee;
  const tax = (base * taxPct) / 100;
  const monthly = base + tax;
  const upfront = down + (feesMode === 'upfront' ? fees : 0);
  return {
    values: {
      monthly: round(monthly, 2),
      depreciation: round(depreciation, 2),
      financeFee: round(financeFee, 2),
      base: round(base, 2),
      tax: round(tax, 2),
      capCost: round(capCost, 2),
      residual: round(residual, 2),
      mf: { n: round(mf, 6), u: '' },
      aprEq: round(mf * 2400, 3),
      upfront: round(upfront, 2),
      totalCost: round(monthly * n + upfront, 2),
    },
    assumptions: [
      'The standard US lease formula: a depreciation fee plus a finance fee each month, with sales tax charged on the monthly payment.',
      'Money factor = APR / 2400. Mileage overage, wear charges and the disposition fee at the end of the lease are not included.',
    ],
  };
}

export const ENGINES = {
  EVERYDAY: { mbAutoLoan, mbLoanApr, mbInterestRate, mbRefinance, mbConsolidation, mbCarLease },
};
