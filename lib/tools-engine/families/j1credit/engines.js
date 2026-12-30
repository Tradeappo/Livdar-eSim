// Family j1credit: engine functions (owned by its builder).
//
// Personal credit, loans, savings goals and property: credit utilization,
// private mortgage insurance, blended rate, balloon loans, balance transfers,
// credit card finance charges, daily interest, cash back rewards, car
// affordability, 529 college savings, the millionaire target, lifetime
// earnings, opportunity cost, DSCR, after repair value, actual cash value,
// price per acre and making change. Pure functions on the reader's figures;
// every input is checked here.

import { EngineInputError, round } from '../../core.js';
import { EX_CASH } from '../extras/engines.js';

const err = (code, field) => new EngineInputError(code, field);
const need = (v, field, { min = -Infinity, max = Infinity, exclusiveMin, int = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw err('required', field);
  if (int && !Number.isInteger(v)) throw err('not_an_integer', field);
  if (exclusiveMin !== undefined ? v <= exclusiveMin : v < min) throw err('below_min', field);
  if (v > max) throw err('above_max', field);
  return v;
};
const pick = (v, options, field) => {
  if (!options.includes(v)) throw err('invalid_option', field);
  return v;
};
const list = (v, field, max) => {
  if (!Array.isArray(v) || !v.length) throw err('invalid_list', field);
  if (v.length > max) throw err('too_many_items', field);
  return v;
};
const m2 = (x) => round(x, 2);
const r4 = (x) => round(x, 4);

export const QB_MONEY_MAX = 1e12;
const MONEY = { min: 0, max: QB_MONEY_MAX };
const POS = { exclusiveMin: 0, max: QB_MONEY_MAX };

// Level payment of a loan of `pv` over n periods at rate i per period.
export const qbPayment = (pv, i, n) => (i === 0 ? pv / n : (pv * i) / (1 - (1 + i) ** -n));
// Present value of n level payments of `pmt` at rate i per period.
export const qbPresent = (pmt, i, n) => (i === 0 ? pmt * n : (pmt * (1 - (1 + i) ** -n)) / i);
// Future value of `pv` now plus `pmt` at the end of each of n periods.
export const qbFuture = (pv, pmt, i, n) => (i === 0 ? pv + pmt * n : pv * (1 + i) ** n + (pmt * ((1 + i) ** n - 1)) / i);
// Balance of a loan after k level payments.
const balanceAfter = (pv, i, pmt, k) => (i === 0 ? pv - pmt * k : pv * (1 + i) ** k - (pmt * ((1 + i) ** k - 1)) / i);

// ---- Credit utilization -------------------------------------------------------------------

export function qbCreditUtilization({ cards, targetPct }) {
  list(cards, 'cards', 20);
  need(targetPct, 'targetPct', { min: 0, max: 100 });
  let bal = 0; let lim = 0; let highest = 0;
  const t = targetPct / 100;
  const rows = cards.map((c, i) => {
    const b = need(c.balance, `cards.${i}.balance`, MONEY);
    const l = need(c.limit, `cards.${i}.limit`, POS);
    bal += b; lim += l;
    const u = (b / l) * 100;
    highest = Math.max(highest, u);
    return { card: i + 1, balance: m2(b), limit: m2(l), pct: m2(u), payDown: m2(Math.max(0, b - t * l)) };
  });
  return {
    values: {
      overallPct: m2((bal / lim) * 100),
      balance: m2(bal),
      limit: m2(lim),
      available: m2(Math.max(0, lim - bal)),
      highestPct: m2(highest),
      payDown: m2(Math.max(0, bal - t * lim)),
      rows,
    },
    assumptions: ['Utilization = balance / credit limit x 100, for each card and for all cards together; the balance is the one reported on the statement.'],
  };
}

// ---- Private mortgage insurance -------------------------------------------------------------

export function qbPmi({ price, downPct, ratePct, years, pmiPct }) {
  need(price, 'price', POS);
  need(downPct, 'downPct', { min: 0, max: 99 });
  need(ratePct, 'ratePct', { min: 0, max: 30 });
  need(years, 'years', { min: 1, max: 40, int: true });
  need(pmiPct, 'pmiPct', { min: 0, max: 5 });
  const loan = price * (1 - downPct / 100);
  const i = ratePct / 100 / 12;
  const n = years * 12;
  const pmt = qbPayment(loan, i, n);
  const ltv = (loan / price) * 100;
  const monthly = ltv > 80 ? (loan * pmiPct) / 100 / 12 : 0;
  // First payment after which the scheduled balance is at or below a share of the original value.
  const reach = (share) => {
    if (loan <= share * price) return 0;
    for (let k = 1; k <= n; k += 1) if (balanceAfter(loan, i, pmt, k) <= share * price + 1e-6) return k;
    return n;
  };
  const request = reach(0.8);
  const midpoint = Math.ceil(n / 2) + 1;
  const auto = ltv > 80 ? Math.min(reach(0.78), midpoint) : 0;
  return {
    values: {
      monthly: m2(monthly),
      ltvPct: m2(ltv),
      loan: m2(loan),
      pmt: m2(pmt),
      total: m2(pmt + monthly),
      yearly: m2(monthly * 12),
      requestMonth: ltv > 80 ? request : 0,
      autoMonth: auto,
      pmiTotal: m2(monthly * auto),
      note: ltv <= 80 ? 'No PMI: the loan is 80% of the value or less'
        : request > auto ? 'PMI ends at the midpoint of the loan term, before the balance is scheduled to reach 80% of the original value'
          : 'PMI is usually required: the down payment is below 20% of the value',
    },
    assumptions: [
      'PMI rate is the yearly premium as a share of the original loan, paid monthly, as quoted by the lender; it does not change.',
      'Removal dates follow the scheduled balance on the original value with no extra payments: you can ask at 80% loan to value, and it ends automatically at 78% or at the midpoint of the loan term if you are current (Homeowners Protection Act).',
    ],
  };
}

// ---- Blended rate -----------------------------------------------------------------------------

export function qbBlendedRate({ loans }) {
  list(loans, 'loans', 20);
  let bal = 0; let interest = 0; let top = 0;
  const rows = loans.map((l, i) => {
    const b = need(l.balance, `loans.${i}.balance`, POS);
    const r = need(l.ratePct, `loans.${i}.ratePct`, { min: 0, max: 100 });
    bal += b; interest += (b * r) / 100; top = Math.max(top, r);
    return { loan: i + 1, balance: m2(b), ratePct: r, interest: m2((b * r) / 100) };
  });
  return {
    values: {
      blendedPct: r4((interest / bal) * 100),
      balance: m2(bal),
      yearly: m2(interest),
      monthly: m2(interest / 12),
      highestPct: top,
      rows: rows.map((r) => ({ ...r, sharePct: m2((r.balance / bal) * 100) })),
    },
    assumptions: ['The blended rate is the average of the rates weighted by the balances: yearly interest on all balances / total balance. It is a snapshot: balances change as loans are repaid.'],
  };
}

// ---- Balloon payment ----------------------------------------------------------------------------

export function qbBalloon({ mode = 'amortize', amount, ratePct, termYears, amortYears, balloonAmount }) {
  pick(mode, ['amortize', 'target'], 'mode');
  need(amount, 'amount', POS);
  need(ratePct, 'ratePct', { min: 0, max: 50 });
  need(termYears, 'termYears', { min: 1, max: 40, int: true });
  need(amortYears, 'amortYears', { min: 1, max: 40, int: true });
  need(balloonAmount, 'balloonAmount', MONEY);
  const i = ratePct / 100 / 12;
  let pmt; let balloon; let k;
  if (mode === 'amortize') {
    const n = amortYears * 12;
    k = Math.min(termYears * 12, n);
    pmt = qbPayment(amount, i, n);
    balloon = k >= n ? 0 : Math.max(0, balanceAfter(amount, i, pmt, k));
  } else {
    if (balloonAmount > amount) throw err('above_max', 'balloonAmount');
    k = termYears * 12;
    balloon = balloonAmount;
    const v = (1 + i) ** -k;
    pmt = i === 0 ? (amount - balloon) / k : ((amount - balloon * v) * i) / (1 - v);
  }
  const paid = pmt * k + balloon;
  return {
    values: {
      balloon: m2(balloon),
      pmt: m2(pmt),
      payments: k,
      totalPaid: m2(paid),
      interest: m2(paid - amount),
      balloonPct: m2((balloon / amount) * 100),
    },
    assumptions: ['Monthly payments at a fixed rate (yearly rate / 12); the balloon is the balance still owed with the last regular payment.'],
  };
}

// ---- Balance transfer -----------------------------------------------------------------------------

function payDown(start, payment, rateFor) {
  let b = start; let interest = 0; let months = 0;
  while (b > 0.005 && months < 1200) {
    const r = rateFor(months);
    const int = b * r;
    if (payment <= int + 1e-9) return null;
    interest += int;
    b = b + int - payment;
    months += 1;
  }
  if (months >= 1200) return null;
  return { interest, months };
}

export function qbBalanceTransfer({ balance, aprPct, payment, feePct, introAprPct, introMonths, afterAprPct }) {
  need(balance, 'balance', POS);
  need(aprPct, 'aprPct', { min: 0, max: 100 });
  need(payment, 'payment', POS);
  need(feePct, 'feePct', { min: 0, max: 20 });
  need(introAprPct, 'introAprPct', { min: 0, max: 100 });
  need(introMonths, 'introMonths', { min: 0, max: 60, int: true });
  need(afterAprPct, 'afterAprPct', { min: 0, max: 100 });
  const fee = (balance * feePct) / 100;
  const now = payDown(balance, payment, () => aprPct / 1200);
  const moved = payDown(balance + fee, payment, (m) => (m < introMonths ? introAprPct : afterAprPct) / 1200);
  if (!now || !moved) throw err('payment_too_low', 'payment');
  // Balance left when the offer ends.
  let b = balance + fee;
  for (let m = 0; m < introMonths && b > 0; m += 1) b = Math.max(0, b * (1 + introAprPct / 1200) - payment);
  const start = balance + fee;
  const ii = introAprPct / 1200;
  const clearIntro = introMonths > 0 ? qbPayment(start, ii, introMonths) : null;
  // For the chart: the balance on both paths, month by month as above, read at
  // the end of each year (every few years on a long horizon), when the
  // promotion ends and when each is paid off.
  const end = Math.max(now.months, moved.months);
  const at = new Set([now.months, moved.months]);
  if (introMonths > 0 && introMonths < end) at.add(introMonths);
  const every = 12 * Math.max(1, Math.ceil(end / 12 / 60));
  for (let k = every; k < end; k += every) at.add(k);
  let bn = balance; let bm = start;
  const balances = [{ month: 0, now: m2(bn), moved: m2(bm) }];
  for (let k = 1; k <= end; k += 1) {
    bn = Math.max(0, bn * (1 + aprPct / 1200) - payment);
    bm = Math.max(0, bm * (1 + (k - 1 < introMonths ? introAprPct : afterAprPct) / 1200) - payment);
    if (at.has(k)) balances.push({ month: k, now: m2(bn), moved: m2(bm) });
  }
  return {
    values: {
      balances,
      promoEnds: introMonths > 0 && introMonths < end ? introMonths : null,
      saving: m2(now.interest - (moved.interest + fee)),
      costNow: m2(now.interest),
      costMoved: m2(moved.interest + fee),
      fee: m2(fee),
      interestMoved: m2(moved.interest),
      monthsNow: now.months,
      monthsMoved: moved.months,
      leftAfterIntro: m2(b),
      clearIntro: clearIntro === null ? null : m2(clearIntro),
    },
    assumptions: [
      'Interest each month is the balance x APR / 12; the same payment is made every month and nothing new is charged to either card.',
      'The transfer fee is added to the transferred balance; the promotional rate applies to the first months, then the standard rate.',
    ],
  };
}

// ---- Finance charge -----------------------------------------------------------------------------------

export function qbFinanceCharge({ balance, payment, paymentDay, purchases, purchaseDay, days, aprPct }) {
  need(balance, 'balance', MONEY);
  need(payment, 'payment', MONEY);
  need(purchases, 'purchases', MONEY);
  need(days, 'days', { min: 1, max: 31, int: true });
  need(paymentDay, 'paymentDay', { min: 1, max: 31, int: true });
  need(purchaseDay, 'purchaseDay', { min: 1, max: 31, int: true });
  if (paymentDay > days) throw err('above_max', 'paymentDay');
  if (purchaseDay > days) throw err('above_max', 'purchaseDay');
  need(aprPct, 'aprPct', { min: 0, max: 100 });
  const sum = balance * days - payment * (days - paymentDay + 1) + purchases * (days - purchaseDay + 1);
  const adb = Math.max(0, sum / days);
  const dpr = aprPct / 100 / 365;
  const charge = adb * dpr * days;
  return {
    values: {
      charge: m2(charge),
      adb: m2(adb),
      dprPct: round(dpr * 100, 6),
      endBalance: m2(balance - payment + purchases + charge),
      perDay: m2(adb * dpr),
    },
    assumptions: ['Average daily balance method: each day’s balance is added up and divided by the days in the cycle; the payment and the purchase count from the day they post. Daily periodic rate = APR / 365.'],
  };
}

// ---- Daily interest ------------------------------------------------------------------------------------

export function qbDailyInterest({ principal, ratePct, basis = '365', days, compound = 'no' }) {
  need(principal, 'principal', POS);
  need(ratePct, 'ratePct', { min: 0, max: 100 });
  pick(basis, ['365', '360', '366'], 'basis');
  need(days, 'days', { min: 1, max: 3660, int: true });
  pick(compound, ['no', 'yes'], 'compound');
  const daily = ratePct / 100 / Number(basis);
  const simple = principal * daily * days;
  const total = compound === 'yes' ? principal * ((1 + daily) ** days - 1) : simple;
  return {
    values: {
      perDay: m2(principal * daily),
      total: m2(total),
      simple: m2(simple),
      endBalance: m2(principal + total),
      dailyRatePct: round(daily * 100, 6),
      // Each basis in the chosen mode: simple, or compounded daily at rate / basis.
      rows: ['365', '360', '366'].map((b) => ({
        basis: Number(b), perDay: m2((principal * ratePct) / 100 / Number(b)),
        total: m2(compound === 'yes' ? principal * ((1 + ratePct / 100 / Number(b)) ** days - 1) : (principal * ratePct * days) / 100 / Number(b)),
      })),
    },
    assumptions: ['Interest per day = principal x yearly rate / days in the year basis (365, 360 or 366). Simple interest does not add earlier interest to the principal; daily compounding does.'],
  };
}

// ---- Cash back -------------------------------------------------------------------------------------------

export function qbCashBack({ categories, annualFee, flatPct }) {
  list(categories, 'categories', 12);
  need(annualFee, 'annualFee', MONEY);
  need(flatPct, 'flatPct', { min: 0, max: 20 });
  let spend = 0; let reward = 0;
  const rows = categories.map((c, i) => {
    const s = need(c.spend, `categories.${i}.spend`, MONEY);
    const r = need(c.ratePct, `categories.${i}.ratePct`, { min: 0, max: 20 });
    spend += s * 12; reward += (s * 12 * r) / 100;
    return { category: i + 1, yearly: m2(s * 12), ratePct: r, reward: m2((s * 12 * r) / 100) };
  });
  const net = reward - annualFee;
  const flat = (spend * flatPct) / 100;
  return {
    values: {
      net: m2(net),
      reward: m2(reward),
      monthly: m2(reward / 12),
      spend: m2(spend),
      effectivePct: spend > 0 ? r4((net / spend) * 100) : null,
      flat: m2(flat),
      versusFlat: m2(net - flat),
      rows,
    },
    assumptions: ['Rewards = monthly spending x 12 x the cash back rate of each category, minus the yearly fee; caps, sign up bonuses and interest on unpaid balances are not counted.'],
  };
}

// ---- Car affordability -------------------------------------------------------------------------------------

export function qbCarAffordability({ payment, aprPct, months, down, tradeIn, taxPct, taxBase = 'net', fees, income }) {
  need(payment, 'payment', POS);
  need(aprPct, 'aprPct', { min: 0, max: 40 });
  pick(months, ['24', '36', '48', '60', '72', '84'], 'months');
  need(down, 'down', MONEY);
  need(tradeIn, 'tradeIn', MONEY);
  need(taxPct, 'taxPct', { min: 0, max: 30 });
  pick(taxBase, ['net', 'price'], 'taxBase');
  need(fees, 'fees', MONEY);
  need(income, 'income', MONEY);
  const n = Number(months);
  const i = aprPct / 1200;
  const loan = qbPresent(payment, i, n);
  const t = taxPct / 100;
  const raw = taxBase === 'net' ? (loan + down + tradeIn * (1 + t) - fees) / (1 + t) : (loan + down + tradeIn - fees) / (1 + t);
  const price = Math.max(0, raw);
  const tax = taxBase === 'net' ? Math.max(0, price - tradeIn) * t : price * t;
  return {
    values: {
      price: m2(price),
      loan: m2(loan),
      tax: m2(tax),
      interest: m2(payment * n - loan),
      totalCost: m2(down + tradeIn + payment * n),
      incomePct: income > 0 ? m2((payment / income) * 100) : null,
    },
    assumptions: [
      'The loan is the amount the monthly payment repays over the term at the APR; the car price is what the loan, the down payment and the trade in cover after tax and fees.',
      'Fees are paid from the down payment and the loan; insurance, fuel and running costs are not included.',
    ],
  };
}

// ---- 529 college savings ----------------------------------------------------------------------------------------

export function qb529({ savings, monthly, returnPct, years, costToday, costGrowthPct, collegeYears }) {
  need(savings, 'savings', MONEY);
  need(monthly, 'monthly', MONEY);
  need(returnPct, 'returnPct', { min: 0, max: 20 });
  need(years, 'years', { min: 0, max: 25, int: true });
  need(costToday, 'costToday', MONEY);
  need(costGrowthPct, 'costGrowthPct', { min: 0, max: 15 });
  need(collegeYears, 'collegeYears', { min: 1, max: 8, int: true });
  const i = returnPct / 1200;
  const n = years * 12;
  const fv = qbFuture(savings, monthly, i, n);
  let cost = 0;
  for (let k = 0; k < collegeYears; k += 1) cost += costToday * (1 + costGrowthPct / 100) ** (years + k);
  const gap = Math.max(0, cost - fv);
  const grown = savings * (1 + i) ** n;
  let needed = null;
  if (n > 0) needed = Math.max(0, i === 0 ? (cost - grown) / n : ((cost - grown) * i) / ((1 + i) ** n - 1));
  const rows = [];
  for (let y = 1; y <= years; y += 1) rows.push({ year: y, paidIn: m2(savings + monthly * 12 * y), balance: m2(qbFuture(savings, monthly, i, 12 * y)) });
  return {
    values: {
      balance: m2(fv),
      cost: m2(cost),
      coveredPct: cost > 0 ? m2(Math.min(100, (fv / cost) * 100)) : 100,
      gap: m2(gap),
      needed: needed === null ? null : m2(needed),
      paidIn: m2(savings + monthly * n),
      growth: m2(fv - savings - monthly * n),
      rows,
      // Where the chart starts: what is saved now.
      first: { year: 0, paidIn: m2(savings), balance: m2(savings) },
    },
    assumptions: [
      'Monthly contributions at the end of each month and a steady yearly return compounded monthly; growth is tax free when used for qualified education expenses.',
      'The cost of each college year is today’s cost grown by the cost increase rate to that year; the balance is compared with the total, before any growth during college.',
    ],
  };
}

// ---- Millionaire --------------------------------------------------------------------------------------------------

export function qbMillionaire({ age, savings, monthly, returnPct, target, targetAge, inflationPct }) {
  need(age, 'age', { min: 0, max: 100, int: true });
  need(savings, 'savings', MONEY);
  need(monthly, 'monthly', MONEY);
  need(returnPct, 'returnPct', { min: 0, max: 30 });
  need(target, 'target', POS);
  need(targetAge, 'targetAge', { min: 1, max: 120, int: true });
  if (targetAge <= age) throw err('below_min', 'targetAge');
  need(inflationPct, 'inflationPct', { min: 0, max: 20 });
  const i = returnPct / 1200;
  let months = null;
  if (savings >= target) months = 0;
  else {
    let b = savings;
    for (let k = 1; k <= 1200; k += 1) { b = b * (1 + i) + monthly; if (b >= target) { months = k; break; } }
  }
  const n = (targetAge - age) * 12;
  const grown = savings * (1 + i) ** n;
  const needed = Math.max(0, i === 0 ? (target - grown) / n : ((target - grown) * i) / ((1 + i) ** n - 1));
  const real = months === null ? null : target / (1 + inflationPct / 100) ** (months / 12);
  // "36 years and 1 month": singular for 1, a zero part left out.
  const count = (k, one, many) => (k ? `${k} ${k === 1 ? one : many}` : '');
  const span = months ? [count(Math.floor(months / 12), 'year', 'years'), count(months % 12, 'month', 'months')].filter(Boolean).join(' and ') : '';
  // For the chart: the balance at each age from now to the later of the age
  // the target is reached and the age chosen (at most 100 years).
  const span1 = Math.min(100, Math.max(targetAge - age, months === null ? 0 : Math.ceil(months / 12)));
  const byAge = Array.from({ length: span1 + 1 }, (_, y) => ({ age: age + y, balance: m2(qbFuture(savings, monthly, i, 12 * y)) }));
  return {
    values: {
      byAge,
      goal: target,
      lateAge: months !== null && age + months / 12 > targetAge ? targetAge : null,
      years: months === null ? null : round(months / 12, 1),
      ageThen: months === null ? null : round(age + months / 12, 1),
      months,
      needed: m2(needed),
      atTargetAge: m2(qbFuture(savings, monthly, i, n)),
      realValue: real === null ? null : m2(real),
      verdict: months === null ? 'Not reached within 100 years at these figures' : months === 0 ? 'Already reached' : `Reached in ${span}`,
    },
    assumptions: ['Savings grow at a steady yearly return compounded monthly, with the monthly amount added at the end of each month; taxes and fees are not included.'],
  };
}

// ---- Lifetime earnings --------------------------------------------------------------------------------------------

export function qbLifetimeEarnings({ age, retireAge, salary, raisePct, inflationPct }) {
  need(age, 'age', { min: 14, max: 90, int: true });
  need(retireAge, 'retireAge', { min: 15, max: 100, int: true });
  if (retireAge <= age) throw err('below_min', 'retireAge');
  need(salary, 'salary', MONEY);
  need(raisePct, 'raisePct', { min: -10, max: 20 });
  need(inflationPct, 'inflationPct', { min: 0, max: 20 });
  const n = retireAge - age;
  const g = raisePct / 100; const p = inflationPct / 100;
  let total = 0; let real = 0; let last = salary;
  const rows = [];
  for (let k = 0; k < n; k += 1) {
    const s = salary * (1 + g) ** k;
    total += s; real += s / (1 + p) ** k; last = s;
    if (k % 5 === 0 || k === n - 1) rows.push({ age: age + k, salary: m2(s), cumulative: m2(total) });
  }
  return {
    values: {
      total: m2(total),
      real: m2(real),
      finalSalary: m2(last),
      average: m2(total / n),
      years: n,
      rows,
    },
    assumptions: ['One year’s gross salary for each year from your age now to the year before retirement, rising by the yearly raise; today’s money divides each year by the inflation since today.'],
  };
}

// ---- Opportunity cost -------------------------------------------------------------------------------------------------

export function qbOpportunityCost({ mode = 'once', amount, altPct, choicePct, years }) {
  pick(mode, ['once', 'monthly'], 'mode');
  need(amount, 'amount', POS);
  need(altPct, 'altPct', { min: -50, max: 50 });
  need(choicePct, 'choicePct', { min: -100, max: 50 });
  need(years, 'years', { min: 1, max: 80, int: true });
  const grow = (pct) => (mode === 'once' ? amount * (1 + pct / 100) ** years : qbFuture(0, amount, pct / 1200, years * 12));
  const spent = mode === 'once' ? amount : amount * 12 * years;
  const alt = grow(altPct);
  const choice = choicePct === -100 ? 0 : grow(choicePct);
  // The same values at the end of every year, for the chart.
  const at = (pct, y) => (mode === 'once' ? amount * (1 + pct / 100) ** y : qbFuture(0, amount, pct / 1200, y * 12));
  const yearly = Array.from({ length: years + 1 }, (_, y) => ({ year: y, alt: m2(at(altPct, y)), choice: choicePct === -100 ? 0 : m2(at(choicePct, y)), spent: m2(mode === 'once' ? amount : amount * 12 * y) }));
  return {
    values: {
      yearly,
      cost: m2(alt - choice),
      alt: m2(alt),
      choice: m2(choice),
      spent: m2(spent),
      growth: m2(alt - spent),
    },
    assumptions: ['The money goes either to your choice or to the best alternative, each growing at its own steady yearly rate (monthly sums compounded monthly); taxes and inflation are left out. A choice that is spent and keeps no value has a return of -100%.'],
  };
}

// ---- DSCR ----------------------------------------------------------------------------------------------------------------

export function qbDscr({ noi, mode = 'loan', loanAmount, ratePct, years, debtService, targetDscr }) {
  need(noi, 'noi', { min: -QB_MONEY_MAX, max: QB_MONEY_MAX });
  pick(mode, ['loan', 'service'], 'mode');
  need(loanAmount, 'loanAmount', POS);
  need(ratePct, 'ratePct', { min: 0, max: 30 });
  need(years, 'years', { min: 1, max: 40, int: true });
  need(debtService, 'debtService', POS);
  need(targetDscr, 'targetDscr', { min: 0.5, max: 5 });
  const i = ratePct / 1200; const n = years * 12;
  const ds = mode === 'loan' ? 12 * qbPayment(loanAmount, i, n) : debtService;
  const maxDs = Math.max(0, noi / targetDscr);
  return {
    values: {
      dscr: m2(noi / ds),
      debtService: m2(ds),
      cashAfter: m2(noi - ds),
      maxDebtService: m2(maxDs),
      maxLoan: m2(qbPresent(maxDs / 12, i, n)),
      verdict: noi / ds >= targetDscr ? 'Meets the lender’s minimum DSCR' : noi / ds >= 1 ? 'Covers the debt, but below the lender’s minimum' : 'Below 1: the income does not cover the payments',
    },
    assumptions: ['DSCR = net operating income / annual debt service (principal and interest); the largest loan is the one whose payments at the target DSCR use up the allowed debt service at the same rate and term.'],
  };
}

// ---- After repair value ---------------------------------------------------------------------------------------------------

export function qbArv({ comps, area, repairs, rulePct, purchase }) {
  list(comps, 'comps', 10);
  need(area, 'area', POS);
  need(repairs, 'repairs', MONEY);
  need(rulePct, 'rulePct', { min: 1, max: 100 });
  need(purchase, 'purchase', MONEY);
  const rows = comps.map((c, i) => {
    const p = need(c.price, `comps.${i}.price`, POS);
    const a = need(c.area, `comps.${i}.area`, POS);
    return { comp: i + 1, price: m2(p), area: a, perArea: m2(p / a) };
  });
  const per = comps.reduce((s, c) => s + c.price / c.area, 0) / comps.length;
  const arv = per * area;
  const maxOffer = (arv * rulePct) / 100 - repairs;
  return {
    values: {
      arv: m2(arv),
      perArea: m2(per),
      maxOffer: m2(maxOffer),
      allIn: m2(purchase + repairs),
      equity: m2(arv - purchase - repairs),
      allInPct: m2(((purchase + repairs) / arv) * 100),
      rows,
    },
    assumptions: ['ARV = average sale price per unit of area of the comparable sales x the area of the property; maximum offer = ARV x your rule percentage - repair costs. Selling and holding costs are left to the rule percentage.'],
  };
}

// ---- Actual cash value ------------------------------------------------------------------------------------------------------

export function qbActualCashValue({ method = 'life', cost, age, life, ratePct, floorPct, deductible }) {
  pick(method, ['life', 'rate'], 'method');
  need(cost, 'cost', POS);
  need(age, 'age', { min: 0, max: 100 });
  need(life, 'life', { exclusiveMin: 0, max: 100 });
  need(ratePct, 'ratePct', { min: 0, max: 100 });
  need(floorPct, 'floorPct', { min: 0, max: 100 });
  need(deductible, 'deductible', MONEY);
  const used = method === 'life' ? age / life : (age * ratePct) / 100;
  const keep = Math.max(floorPct / 100, 1 - used);
  const acv = cost * Math.min(1, keep);
  return {
    values: {
      acv: m2(acv),
      depreciation: m2(cost - acv),
      depreciationPct: m2((1 - Math.min(1, keep)) * 100),
      payout: m2(Math.max(0, acv - deductible)),
      payoutRc: m2(Math.max(0, cost - deductible)),
    },
    assumptions: ['Straight line depreciation: the item loses an equal share of its replacement cost each year of its useful life (or the yearly rate you enter), down to the floor you set.'],
  };
}

// ---- Price per acre ---------------------------------------------------------------------------------------------------------

// Square metres per unit: the international acre is 43,560 sq ft = 4,046.8564224 m²,
// with 1 ft = 0.3048 m exactly (NIST SP 811, Appendix B).
export const QB_AREA = { acre: 4046.8564224, ha: 10000, sqft: 0.09290304, m2: 1 };

export function qbPricePerAcre({ find = 'perArea', price, area, unit = 'acre', pricePer }) {
  pick(find, ['perArea', 'total'], 'find');
  need(area, 'area', { exclusiveMin: 0, max: 1e9 });
  pick(unit, Object.keys(QB_AREA), 'unit');
  const m2Area = area * QB_AREA[unit];
  const total = find === 'perArea' ? need(price, 'price', POS) : need(pricePer, 'pricePer', POS) * area;
  const perM2 = total / m2Area;
  return {
    values: {
      headline: m2(find === 'perArea' ? perM2 * QB_AREA[unit] : total),
      total: m2(total),
      perAcre: m2(perM2 * QB_AREA.acre),
      perHa: m2(perM2 * QB_AREA.ha),
      perSqft: r4(perM2 * QB_AREA.sqft),
      perM2: r4(perM2),
      acres: r4(m2Area / QB_AREA.acre),
      hectares: r4(m2Area / QB_AREA.ha),
    },
    assumptions: ['1 acre = 4,046.8564224 m² (international acre), 1 hectare = 10,000 m², 1 sq ft = 0.09290304 m².'],
  };
}

// ---- Money change -------------------------------------------------------------------------------------------------------------

// Pieces most tills do not stock; left out unless the reader includes them.
export const QB_RARE = { USD: { notes: [2], coins: [0.5, 1] } };
const MILLI = 1000;

export function qbMoneyChange({ price, paid, currency, rare = 'no' }) {
  need(price, 'price', { min: 0, max: 1e9 });
  need(paid, 'paid', { min: 0, max: 1e9 });
  if (typeof currency !== 'string' || !/^[A-Z]{3}$/.test(currency)) throw err('invalid_option', 'currency');
  pick(rare, ['no', 'yes'], 'rare');
  const due = Math.round(paid * MILLI) - Math.round(price * MILLI);
  const set = EX_CASH[currency] || null;
  const rows = [];
  let notes = 0; let coins = 0; let left = Math.max(0, due);
  if (set) {
    const skip = (rare === 'yes' ? null : QB_RARE[currency]) || { notes: [], coins: [] };
    const pieces = [
      ...set.notes.filter((v) => !skip.notes.includes(v)).map((v) => ({ v, kind: 'note' })),
      ...set.coins.filter((v) => !skip.coins.includes(v)).map((v) => ({ v, kind: 'coin' })),
    ].sort((a, b) => b.v - a.v || (a.kind === 'note' ? -1 : 1));
    for (const p of pieces) {
      const unit = Math.round(p.v * MILLI);
      const k = Math.floor(left / unit);
      if (k > 0) {
        rows.push({ value: p.v, kind: p.kind, count: k, subtotal: (k * unit) / MILLI });
        left -= k * unit;
        if (p.kind === 'note') notes += k; else coins += k;
      }
    }
  }
  return {
    values: {
      change: due >= 0 ? due / MILLI : 0,
      owed: due < 0 ? -due / MILLI : 0,
      pieces: notes + coins,
      notes,
      coins,
      remainder: set && left > 0 ? left / MILLI : 0,
      list: set ? null : 'No note and coin list for this currency: only the change due is shown',
      rows,
    },
    assumptions: ['Change = amount paid - price; it is counted out the way a cashier does, largest note or coin first, from the notes and coins in circulation in the chosen currency.'],
  };
}

export const ENGINES = {
  EVERYDAY: {
    qbCreditUtilization, qbPmi, qbBlendedRate, qbBalloon, qbBalanceTransfer, qbFinanceCharge, qbDailyInterest, qbCashBack, qbCarAffordability,
    qb529, qbMillionaire, qbLifetimeEarnings, qbOpportunityCost, qbDscr, qbArv, qbActualCashValue, qbPricePerAcre, qbMoneyChange,
  },
};
