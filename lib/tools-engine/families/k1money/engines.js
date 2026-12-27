// Family k1money: engine functions (owned by its builder).
//
// Markets, loans and company finance: futures profit and loss, the German
// Leasingfaktor, biweekly mortgage payments, a checkbook register with its
// bank reconciliation, pivot points, the real interest rate (Fisher), residual
// income, free cash flow (FCF, FCFF, FCFE), margin calls, stock beta from
// returns, market value added and portfolio beta. Pure functions on the
// reader's own figures; every input is checked here.

import { EngineInputError, round } from '../../core.js';
import { gsParseNumbers } from '../geomstats/engines.js';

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
const m2 = (x) => round(x, 2);
const r3 = (x) => round(x, 3);
const r4 = (x) => round(x, 4);
const r6 = (x) => round(x, 6);
const sum = (xs) => xs.reduce((a, x) => a + x, 0);

export const KM_MONEY_MAX = 1e12;
export const KM_PRICE_MAX = 1e9;
const MONEY = { min: 0, max: KM_MONEY_MAX };
const SIGNED = { min: -KM_MONEY_MAX, max: KM_MONEY_MAX };
const POS = { exclusiveMin: 0, max: KM_MONEY_MAX };

// A list of amounts typed as text (0 when there are none).
function amounts(text, field) {
  const xs = gsParseNumbers(text, field, 1);
  if (xs.some((x) => x < 0)) throw err('below_min', field);
  return xs;
}

// ---- Futures contract ------------------------------------------------------------------------

export function kmFutures({ side, contracts, multiplier, entry, exit, tick, margin, fees }) {
  pick(side, ['long', 'short'], 'side');
  need(contracts, 'contracts', { min: 1, max: 100000, int: true });
  need(multiplier, 'multiplier', { exclusiveMin: 0, max: 1e7 });
  need(entry, 'entry', { exclusiveMin: 0, max: KM_PRICE_MAX });
  need(exit, 'exit', { min: 0, max: KM_PRICE_MAX });
  need(tick, 'tick', { exclusiveMin: 0, max: 1e6 });
  need(margin, 'margin', MONEY);
  need(fees, 'fees', { min: 0, max: 1e6 });
  const dir = side === 'long' ? 1 : -1;
  const gross = dir * (exit - entry) * multiplier * contracts;
  const feeTotal = fees * contracts;
  const net = gross - feeTotal;
  const notional = entry * multiplier * contracts;
  const totalMargin = margin * contracts;
  return {
    values: {
      net: m2(net),
      gross: m2(gross),
      feeTotal: m2(feeTotal),
      ticks: r4((dir * (exit - entry)) / tick),
      tickValue: r4(tick * multiplier),
      notional: m2(notional),
      totalMargin: m2(totalMargin),
      returnOnMarginPct: totalMargin > 0 ? r4((net / totalMargin) * 100) : null,
      leverage: totalMargin > 0 ? m2(notional / totalMargin) : null,
      breakEven: r6(entry + (dir * feeTotal) / (multiplier * contracts)),
    },
    assumptions: ['Profit = (exit price - entry price) x contract multiplier x contracts, reversed for a short position, less the round trip fees; daily settlement (marking to market) moves the same total through your account over the holding period.'],
  };
}

// ---- Leasingfaktor ---------------------------------------------------------------------------

export function kmLeasingFactor({ listPrice, rate, months, down, extras }) {
  need(listPrice, 'listPrice', POS);
  need(rate, 'rate', MONEY);
  need(months, 'months', { min: 1, max: 120, int: true });
  need(down, 'down', MONEY);
  need(extras, 'extras', MONEY);
  const f = (monthly) => r3((monthly / listPrice) * 100);
  const effective = rate + (down + extras) / months;
  const total = rate * months + down + extras;
  return {
    values: {
      factor: f(rate),
      factorWithDown: f(rate + down / months),
      totalFactor: f(effective),
      effectiveMonthly: m2(effective),
      totalCost: m2(total),
      totalCostPct: r4((total / listPrice) * 100),
    },
    assumptions: ['Leasingfaktor = monthly rate / gross list price (Bruttolistenpreis, with VAT and options) x 100; the down payment and one off costs are spread evenly over the term for the factors that include them.'],
  };
}

// ---- Biweekly mortgage -----------------------------------------------------------------------

const annuity = (p, r, n) => (r === 0 ? p / n : (p * r) / (1 - (1 + r) ** -n));

export function kmBiweekly({ amount, ratePct, years }) {
  need(amount, 'amount', POS);
  need(ratePct, 'ratePct', { min: 0, max: 30 });
  need(years, 'years', { min: 1, max: 50, int: true });
  const n = years * 12;
  const monthly = annuity(amount, ratePct / 1200, n);
  const totalMonthly = monthly * n;
  const half = monthly / 2;
  const r = ratePct / 2600;
  let bal = amount;
  let paid = 0;
  let count = 0;
  while (bal > 1e-9 && count < years * 26 + 1) {
    const interest = bal * r;
    const pay = Math.min(half, bal + interest);
    bal = bal + interest - pay;
    paid += pay;
    count += 1;
  }
  const interestMonthly = totalMonthly - amount;
  const interestBiweekly = paid - amount;
  const payoffYears = count / 26;
  // Both plans year by year: the balance at the end of the year and the
  // interest paid in it, 12 monthly payments against 26 half payments.
  const yearly = [];
  let bm = amount; let bb = amount;
  for (let y = 1; y <= years; y++) {
    let im = 0; let ib = 0;
    for (let k = 0; k < 12 && bm > 1e-9; k++) {
      const i = bm * (ratePct / 1200);
      im += i;
      bm = y === years && k === 11 ? 0 : bm + i - Math.min(monthly, bm + i);
    }
    for (let k = 0; k < 26 && bb > 1e-9; k++) {
      const i = bb * r;
      ib += i;
      bb = bb + i - Math.min(half, bb + i);
    }
    yearly.push({ year: y, monthlyBalance: m2(Math.max(bm, 0)), biweeklyBalance: m2(Math.max(bb, 0)), monthlyInterest: m2(im), biweeklyInterest: m2(ib) });
  }
  return {
    values: {
      // The difference of the two totals as shown, in cents.
      interestSaved: m2(m2(interestMonthly) - m2(interestBiweekly)),
      monthly: m2(monthly),
      biweekly: m2(half),
      interestMonthly: m2(interestMonthly),
      interestBiweekly: m2(interestBiweekly),
      payments: count,
      payoffYears: round(payoffYears, 1),
      yearsSaved: round(years - payoffYears, 1),
      extraPerYear: m2(half * 26 - monthly * 12),
      start: { year: 0, monthlyBalance: m2(amount), biweeklyBalance: m2(amount) },
      yearly,
    },
    assumptions: ['Half the monthly payment every two weeks, 26 payments a year, with interest charged each period at the yearly rate / 26; the monthly plan is the same loan, rate and term paid 12 times a year.'],
  };
}

// ---- Checkbook register ----------------------------------------------------------------------

export function kmCheckbook({ start, deposits, withdrawals, fees, interest, statement, inTransit, outstanding }) {
  need(start, 'start', SIGNED);
  const dep = amounts(deposits, 'deposits');
  const wd = amounts(withdrawals, 'withdrawals');
  need(fees, 'fees', MONEY);
  need(interest, 'interest', MONEY);
  need(statement, 'statement', SIGNED);
  need(inTransit, 'inTransit', MONEY);
  need(outstanding, 'outstanding', MONEY);
  const totalDeposits = sum(dep);
  const totalWithdrawals = sum(wd);
  const balance = start + totalDeposits - totalWithdrawals - fees + interest;
  const adjustedBank = statement + inTransit - outstanding;
  const difference = m2(balance) - m2(adjustedBank);
  const off = Math.abs(difference) >= 0.005;
  return {
    values: {
      balance: m2(balance),
      totalDeposits: m2(totalDeposits),
      totalWithdrawals: m2(totalWithdrawals),
      depositCount: dep.filter((x) => x > 0).length,
      withdrawalCount: wd.filter((x) => x > 0).length,
      adjustedBank: m2(adjustedBank),
      difference: m2(difference),
      reading: !off ? 'Balanced: your register matches the bank statement after the items in transit'
        : difference > 0 ? 'Your register is higher than the bank: look for a fee, a check or a card payment you did not record'
          : 'Your register is lower than the bank: look for a deposit or interest you did not record, or an amount written twice',
    },
    assumptions: ['Register balance = starting balance + deposits - checks and withdrawals - bank fees + interest earned; adjusted bank balance = statement balance + deposits in transit - outstanding checks.'],
  };
}

// ---- Pivot points ----------------------------------------------------------------------------

export function kmPivot({ method, high, low, close }) {
  pick(method, ['classic', 'fibonacci', 'woodie'], 'method');
  need(high, 'high', { exclusiveMin: 0, max: KM_PRICE_MAX });
  need(low, 'low', { exclusiveMin: 0, max: KM_PRICE_MAX });
  need(close, 'close', { exclusiveMin: 0, max: KM_PRICE_MAX });
  if (low > high) throw err('above_max', 'low');
  if (close > high) throw err('above_max', 'close');
  if (close < low) throw err('below_min', 'close');
  const range = high - low;
  let p, r1, r2, r3, s1, s2, s3;
  if (method === 'fibonacci') {
    p = (high + low + close) / 3;
    r1 = p + 0.382 * range; r2 = p + 0.618 * range; r3 = p + range;
    s1 = p - 0.382 * range; s2 = p - 0.618 * range; s3 = p - range;
  } else {
    p = method === 'woodie' ? (high + low + 2 * close) / 4 : (high + low + close) / 3;
    r1 = 2 * p - low; s1 = 2 * p - high;
    r2 = p + range; s2 = p - range;
    r3 = high + 2 * (p - low); s3 = low - 2 * (high - p);
  }
  return {
    values: { pivot: r6(p), r1: r6(r1), r2: r6(r2), r3: r6(r3), s1: r6(s1), s2: r6(s2), s3: r6(s3), range: r6(range) },
    assumptions: ['Levels from the high, low and close of the previous period (day, week or month); a support level can come out below zero for a very wide range.'],
  };
}

// ---- Real interest rate (Fisher) -------------------------------------------------------------

export function kmRealRate({ nominalPct, inflationPct, taxPct }) {
  need(nominalPct, 'nominalPct', { min: -50, max: 200 });
  need(inflationPct, 'inflationPct', { min: -50, max: 200 });
  need(taxPct, 'taxPct', { min: 0, max: 100 });
  const i = nominalPct / 100;
  const pi = inflationPct / 100;
  const t = taxPct / 100;
  const afterTax = i > 0 ? i * (1 - t) : i;
  return {
    values: {
      realExact: r4(((1 + i) / (1 + pi) - 1) * 100),
      realApprox: r4(nominalPct - inflationPct),
      afterTaxNominal: r4(afterTax * 100),
      afterTaxReal: r4(((1 + afterTax) / (1 + pi) - 1) * 100),
    },
    assumptions: ['Fisher equation: (1 + nominal rate) = (1 + real rate) x (1 + inflation); tax is taken on positive nominal interest only.'],
  };
}

// ---- Residual income -------------------------------------------------------------------------

export function kmResidualIncome({ mode, opIncome, assets, netIncome, equity, ratePct }) {
  pick(mode, ['division', 'equity'], 'mode');
  need(ratePct, 'ratePct', { min: 0, max: 100 });
  let income, capital;
  if (mode === 'division') {
    income = need(opIncome, 'opIncome', SIGNED);
    capital = need(assets, 'assets', POS);
  } else {
    income = need(netIncome, 'netIncome', SIGNED);
    capital = need(equity, 'equity', POS);
  }
  const charge = (ratePct / 100) * capital;
  const ri = income - charge;
  const roi = (income / capital) * 100;
  return {
    values: {
      residualIncome: m2(ri),
      charge: m2(charge),
      returnPct: r4(roi),
      spreadPct: r4(roi - ratePct),
      reading: ri > 0 ? 'Positive: the income beats the required return on the capital used' : ri < 0 ? 'Negative: the income does not cover the required return on the capital used' : 'Zero: the income exactly covers the required return',
    },
    assumptions: [mode === 'division' ? 'Residual income = operating income - required rate of return x average operating assets.' : 'Residual income = net income - cost of equity x book value of equity at the start of the period.'],
  };
}

// ---- Free cash flow --------------------------------------------------------------------------

export function kmFreeCashFlow({ ebit, taxPct, da, capex, dNwc, interest, netBorrowing }) {
  need(ebit, 'ebit', SIGNED);
  need(taxPct, 'taxPct', { min: 0, max: 100 });
  need(da, 'da', MONEY);
  need(capex, 'capex', MONEY);
  need(dNwc, 'dNwc', SIGNED);
  need(interest, 'interest', MONEY);
  need(netBorrowing, 'netBorrowing', SIGNED);
  const t = taxPct / 100;
  const nopat = ebit * (1 - t);
  const fcff = nopat + da - capex - dNwc;
  const netIncome = (ebit - interest) * (1 - t);
  const ocf = netIncome + da - dNwc;
  const fcf = ocf - capex;
  const fcfe = fcff - interest * (1 - t) + netBorrowing;
  return {
    values: { fcf: m2(fcf), fcff: m2(fcff), fcfe: m2(fcfe), ocf: m2(ocf), nopat: m2(nopat), netIncome: m2(netIncome), afterTaxInterest: m2(interest * (1 - t)) },
    assumptions: ['One tax rate for the whole year and no non cash items other than depreciation and amortization; FCFE equals FCF plus net borrowing.'],
  };
}

// ---- Margin call -----------------------------------------------------------------------------

export function kmMarginCall({ buyPrice, shares, initialPct, maintenancePct, price }) {
  need(buyPrice, 'buyPrice', { exclusiveMin: 0, max: KM_PRICE_MAX });
  need(shares, 'shares', { min: 1, max: 1e9, int: true });
  need(initialPct, 'initialPct', { min: 1, max: 100 });
  need(maintenancePct, 'maintenancePct', { min: 0, max: 95 });
  need(price, 'price', { min: 0, max: KM_PRICE_MAX });
  const mm = maintenancePct / 100;
  const loan = buyPrice * shares * (1 - initialPct / 100);
  const callPrice = loan / (shares * (1 - mm));
  const value = price * shares;
  const equity = value - loan;
  const equityPct = value > 0 ? (equity / value) * 100 : null;
  const below = equity < mm * value - 1e-9 || (value === 0 && loan > 0);
  const deposit = below ? mm * value - equity : 0;
  const sell = below && mm > 0 ? Math.min(value, value - equity / mm) : 0;
  return {
    values: {
      callPrice: r4(callPrice),
      loan: m2(loan),
      value: m2(value),
      equity: m2(equity),
      equityPct: equityPct === null ? null : r4(equityPct),
      roomPct: price > 0 && !below ? r4(((price - callPrice) / price) * 100) : null,
      deposit: m2(deposit),
      sell: m2(sell),
      status: below ? 'Below the maintenance margin: expect a margin call' : 'Above the maintenance margin: no margin call at this price',
    },
    assumptions: ['The loan stays as borrowed (interest not added); margin call price = loan / (shares x (1 - maintenance margin)). Brokers may set a higher maintenance margin than the regulatory minimum.'],
  };
}

// ---- Stock beta from returns -----------------------------------------------------------------

export function kmBeta({ stock, market }) {
  const s = gsParseNumbers(stock, 'stock', 3);
  const m = gsParseNumbers(market, 'market', 3);
  if (s.length !== m.length) throw err(s.length > m.length ? 'too_many_items' : 'too_few_items', 'market');
  const n = s.length;
  const ms = sum(s) / n;
  const mm = sum(m) / n;
  let cov = 0, vm = 0, vs = 0;
  for (let i = 0; i < n; i += 1) {
    cov += (s[i] - ms) * (m[i] - mm);
    vm += (m[i] - mm) ** 2;
    vs += (s[i] - ms) ** 2;
  }
  if (vm === 0) throw err('division_by_zero', 'market');
  const beta = cov / vm;
  const corr = vs > 0 ? cov / Math.sqrt(vm * vs) : null;
  // The chart: each period as a dot (market return across, stock return up),
  // from the lowest market return, and the least squares line between the
  // lowest and the highest market return: slope beta, through the two means.
  const points = m.map((x, i) => ({ market: round(x, 6), stock: round(s[i], 6) })).sort((a, b) => a.market - b.market || a.stock - b.stock);
  const lineAt = (x) => round(ms + beta * (x - mm), 6);
  return {
    values: {
      points,
      fitLine: [points[0].market, points[n - 1].market].map((x) => [x, lineAt(x)]),
      beta: r4(beta),
      correlation: corr === null ? null : r4(corr),
      rSquared: corr === null ? null : r4(corr * corr),
      alpha: r4(ms - beta * mm),
      stockMean: r4(ms),
      marketMean: r4(mm),
      stockSd: r4(Math.sqrt(vs / (n - 1))),
      marketSd: r4(Math.sqrt(vm / (n - 1))),
      count: n,
      reading: beta > 1 ? 'The stock has moved more than the market' : beta >= 0 ? 'The stock has moved less than the market' : 'The stock has tended to move against the market',
    },
    assumptions: ['Beta = covariance of the stock and market returns / variance of the market returns (the least squares slope); both lists are returns for the same periods, in percent.'],
  };
}

// ---- Market value added ----------------------------------------------------------------------

export function kmMva({ price, shares, debt, bookEquity }) {
  need(price, 'price', { min: 0, max: KM_PRICE_MAX });
  need(shares, 'shares', { exclusiveMin: 0, max: 1e12 });
  need(debt, 'debt', MONEY);
  need(bookEquity, 'bookEquity', SIGNED);
  const cap = price * shares;
  const firm = cap + debt;
  const capital = bookEquity + debt;
  const mva = firm - capital;
  return {
    values: {
      mva: m2(mva),
      marketCap: m2(cap),
      firmValue: m2(firm),
      capital: m2(capital),
      ratio: capital > 0 ? r4(firm / capital) : null,
      perShare: r4(mva / shares),
    },
    assumptions: ['Debt is taken at the same value in the market value and in the capital invested, so MVA = market capitalization - book value of equity.'],
  };
}

// ---- Portfolio beta --------------------------------------------------------------------------

export function kmPortfolioBeta({ holdings, target }) {
  if (!Array.isArray(holdings) || holdings.length === 0) throw err('invalid_list', 'holdings');
  need(target, 'target', { min: -5, max: 10 });
  holdings.forEach((h, i) => {
    need(h.value, `holdings.${i}.value`, MONEY);
    need(h.beta, `holdings.${i}.beta`, { min: -5, max: 10 });
  });
  const total = sum(holdings.map((h) => h.value));
  if (total <= 0) throw err('division_by_zero', 'holdings');
  const beta = sum(holdings.map((h) => h.value * h.beta)) / total;
  const rows = holdings.map((h, i) => ({ name: h.name || `Holding ${i + 1}`, weightPct: r4((h.value / total) * 100), beta: h.beta, contribution: r4((h.value / total) * h.beta) }));
  return {
    values: {
      beta: r4(beta),
      total: m2(total),
      movePct: r4(beta),
      adjust: m2((target - beta) * total),
      count: holdings.length,
      rows,
    },
    assumptions: ['Portfolio beta = sum of (weight x beta) with weights from the market value of each holding; cash has a beta of 0.'],
  };
}

export const ENGINES = {
  EVERYDAY: {
    kmFutures, kmLeasingFactor, kmBiweekly, kmCheckbook, kmPivot, kmRealRate, kmResidualIncome, kmFreeCashFlow,
    kmMarginCall, kmBeta, kmMva, kmPortfolioBeta,
  },
};
