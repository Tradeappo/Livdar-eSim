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
  // The chosen term month by month: the balance at the end of each year and
  // the interest paid so far, from the signing (year 0) to the last payment.
  const pay = mbPayment(financed, r, n);
  const yearly = [{ year: 0, balance: round(financed, 2), interestPaid: 0 }];
  let bal = financed; let paidInterest = 0;
  for (let m = 1; m <= n; m++) {
    const i = bal * r;
    paidInterest += i;
    bal = m === n ? 0 : bal + i - pay;
    if (m % 12 === 0) yearly.push({ year: m / 12, balance: round(Math.max(bal, 0), 2), interestPaid: round(paidInterest, 2) });
  }
  // The repayment schedule, one row a year from the same run: the principal
  // repaid and the interest paid in the year, and the balance at its end. The
  // principal adds up to the amount financed, the interest to the total. Its
  // fields are named apart from the comparison's (interest there is a total),
  // as both tables take their column names from the same pack key.
  const schedule = yearly.slice(1).map((y, k) => ({ year: y.year, principal: round(yearly[k].balance - y.balance, 2), yearInterest: round(y.interestPaid - yearly[k].interestPaid, 2), balance: y.balance }));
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
      yearly,
      schedule,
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
  const sim = [];
  const rows = debts.map((d, k) => {
    const kind = oneOf(d.kind || 'other', DEBT_KINDS, `debts.${k}.kind`);
    const balance = need(d.balance, `debts.${k}.balance`, { exclusiveMin: true, max: MONEY_MAX });
    const apr = need(d.apr, `debts.${k}.apr`, { max: 100 });
    const pay = need(d.payment, `debts.${k}.payment`, { exclusiveMin: true, max: MONEY_MAX });
    const a = mbAmortize(balance, apr / 1200, pay);
    if (!a) throw new EngineInputError('below_min', `debts.${k}.payment`);
    total += balance; monthly += pay; interest += a.interest; longest = Math.max(longest, a.months);
    sim.push({ bal: balance, r: apr / 1200, pay });
    return { kind, balance: round(balance, 2), apr: round(apr, 2), payment: round(pay, 2), months: a.months, interest: round(a.interest, 2) };
  });
  const fee = (total * feePct) / 100;
  const principal = total + fee;
  const newPay = mbPayment(principal, loanApr / 1200, loanMonths);
  const newInterest = newPay * loanMonths - principal;
  const newCost = newInterest + fee;
  // For the chart: the debt left on both paths, at the end of each year (every
  // few years on a long horizon), when a debt is cleared and when the loan ends.
  // The debts as now are run month by month as above; the loan balance after k
  // payments is principal x (1 + r)^k - payment x ((1 + r)^k - 1) / r.
  const r1 = loanApr / 1200;
  const loanLeft = (k) => (k >= loanMonths ? 0 : r1 === 0 ? principal - newPay * k : principal * (1 + r1) ** k - (newPay * ((1 + r1) ** k - 1)) / r1);
  const end = Math.max(longest, loanMonths);
  const at = new Set([0, end, loanMonths, ...rows.map((x) => x.months)]);
  const every = 12 * Math.max(1, Math.ceil(end / 12 / 60));
  for (let k = every; k < end; k += every) at.add(k);
  const nowAt = new Map([[0, total]]);
  for (let k = 1; k <= end; k += 1) {
    let left = 0;
    for (const x of sim) {
      if (x.bal > 0.005) { const i = x.bal * x.r; x.bal = x.bal + i - Math.min(x.pay, x.bal + i); }
      if (x.bal > 0.005) left += x.bal;
    }
    if (at.has(k)) nowAt.set(k, left);
  }
  const balances = [...at].sort((a, b) => a - b).map((k) => ({ month: k, now: round(nowAt.get(k), 2), loan: round(Math.max(0, loanLeft(k)), 2) }));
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
      balances,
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

// ---- Lease or buy a car over the same period ----------------------------------

// Every amount is counted in money at the end of the period: what you pay,
// plus (optionally) what that money would have earned at the return you
// enter, minus what you own at the end. The lease payment comes from
// mbCarLease and the loan payment from mbPayment, the same formulas as the car
// lease and auto loan calculators.
export function mbLeaseVsBuy({
  msrp, price, months: n, taxPct = 0, down = 0, residualPct, rate, fees = 0, endFees = 0,
  buyMode = 'loan', buyDown = 0, loanApr = 0, loanMonths = 60, buyFees = 0, resalePct, investPct = 0,
}) {
  oneOf(buyMode, ['loan', 'cash'], 'buyMode');
  const lease = mbCarLease({ msrp, price, down, residualPct, rateMode: 'apr', rate, months: n, taxPct, fees, feesMode: 'cap' }).values;
  need(endFees, 'endFees', { max: MONEY_MAX });
  need(buyDown, 'buyDown', { max: MONEY_MAX });
  need(loanApr, 'loanApr', { max: 50 });
  months(loanMonths, 'loanMonths', 120);
  need(buyFees, 'buyFees', { max: MONEY_MAX });
  need(resalePct, 'resalePct', { max: 100 });
  need(investPct, 'investPct', { max: 20 });
  const loan = buyMode === 'loan';
  if (loan && buyDown >= price) throw new EngineInputError('above_max', 'buyDown');
  const g = investPct / 100 / 12;
  // What an amount paid at month t would have grown by at month n.
  const lost = (amount, t) => amount * ((1 + g) ** (n - t) - 1);
  const lostSeries = (pay, count) => {
    let s = 0;
    for (let t = 1; t <= count; t++) s += lost(pay, t);
    return s;
  };

  // Lease: the payments total of the car lease calculator (its total lease
  // cost minus the amount at signing), paid at the end of each month like the loan.
  const leasePaid = lease.totalCost - lease.upfront;
  const leasePay = leasePaid / n;
  const leaseLost = lost(lease.upfront, 0) + lostSeries(leasePay, n);
  const leaseCost = lease.upfront + leasePaid + endFees + leaseLost;

  // Buy: sales tax on the price and the buying fees paid at the purchase.
  const tax = (price * taxPct) / 100;
  const upfront = (loan ? buyDown : price) + tax + buyFees;
  const financed = loan ? price - buyDown : 0;
  const r = loanApr / 100 / 12;
  const pay = loan ? mbPayment(financed, r, loanMonths) : 0;
  const k = loan ? Math.min(n, loanMonths) : 0;
  const balance = !loan || k === loanMonths ? 0 : (r === 0 ? financed - pay * k : financed * (1 + r) ** k - (pay * ((1 + r) ** k - 1)) / r);
  const resale = (msrp * resalePct) / 100;
  const equity = resale - balance;
  const buyLost = lost(upfront, 0) + lostSeries(pay, k);
  const buyCost = upfront + pay * k + buyLost - equity;

  const lc = round(leaseCost, 2);
  const bc = round(buyCost, 2);
  const assumptions = [
    'Both options over the same period. Lease payment by the standard US lease formula, with sales tax on each payment and the lease fees added to the lease; sales tax on the full price when you buy.',
    'Running costs that are the same either way (fuel, insurance, servicing) are left out, and the car is assumed to be worth the resale value you enter at the end.',
  ];
  if (loan && n < loanMonths) assumptions.push('The loan runs longer than the period: what is still owed is paid off from the sale of the car.');
  if (loan && n > loanMonths) assumptions.push('The loan is repaid before the end of the period: the later months cost nothing.');
  if (investPct > 0) assumptions.push('Opportunity cost: each amount paid is counted with the return it would have earned, monthly, until the end of the period.');
  return {
    values: {
      cheaper: lc < bc ? 'lease' : lc > bc ? 'buy' : 'same',
      difference: round(Math.abs(lc - bc), 2),
      leaseCost: lc,
      buyCost: bc,
      leaseMonthly: lease.monthly,
      loanPayment: loan ? round(pay, 2) : null,
      leaseUpfront: round(lease.upfront, 2),
      buyUpfront: round(upfront, 2),
      resaleValue: round(resale, 2),
      loanBalance: loan ? round(balance, 2) : null,
      equity: round(equity, 2),
      leaseOpportunity: investPct > 0 ? round(leaseLost, 2) : null,
      buyOpportunity: investPct > 0 ? round(buyLost, 2) : null,
      rows: [
        { option: 'leaseOption', upfront: round(lease.upfront, 2), payments: round(leasePaid, 2), atEnd: round(endFees, 2), opportunity: round(leaseLost, 2), total: lc },
        { option: 'buyOption', upfront: round(upfront, 2), payments: round(pay * k, 2), atEnd: round(-equity, 2) || 0, opportunity: round(buyLost, 2), total: bc },
      ],
    },
    assumptions,
  };
}

export const ENGINES = {
  EVERYDAY: { mbAutoLoan, mbLoanApr, mbInterestRate, mbRefinance, mbConsolidation, mbCarLease, mbLeaseVsBuy },
};
