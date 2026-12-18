// Family savings: engine functions (owned by its builder).
//
// Regulated and government savings products of three markets, each on the
// reader's own rate: the Livret A and the LDDS (France), CETES (Mexico) and a
// CDB paying a percentage of the CDI (Brazil). Rates are always inputs; no
// rate, tax table or market figure is stored here. Pure functions; every
// input is checked here as well as by the form schema.
//
// Livret A and LDDS (service-public.gouv.fr, Livret A and LDDS pages, read on
// 2026-12-18): interest runs by whole fortnights (quinzaines) starting on the
// 1st and the 16th. A deposit made up to the 15th counts from the 16th, one
// made from the 16th counts from the 1st of the next month. A withdrawal made
// up to the 15th stops interest at the last day of the previous month, one
// made from the 16th at the 15th. Interest is added to the balance on 31
// December and is exempt from income tax and social charges. Ceilings: 22,950
// (Livret A, individuals) and 12,000 (LDDS); interest may take the balance
// above them, deposits may not.
//
// CETES (Banco de México, Valores gubernamentales, Apéndice 1A): zero coupon,
// face value 10 pesos, sold at a discount; price P = VN / (1 + r x t / 360),
// rounded to 7 decimals, r the yearly yield rate and t the term in days.
// Banxico's worked example: 4.39% for 91 days gives 9.8902485.
//
// CDB at a percentage of the CDI (B3, DI index methodology and the 252
// exponential convention): daily DI rate TDI = (1 + DI)^(1/252) - 1, rounded
// to 8 decimals; a percentage p of the DI accrues 1 + TDI x p each business
// day, compounded over the business days of the term.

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
const cents = (x) => Math.round(x * 100);

// ---- SV001 Livret A and LDDS ------------------------------------------------------

export const SV_CEILINGS = { livretA: 22950, ldds: 12000 };
export const SV_MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

// Fortnights of the year: 0 is 1 to 15 January, 1 is 16 to 31 January, ...,
// 23 is 16 to 31 December. month is 1 to 12; a day after the 15th, up to 31,
// is in the second fortnight whatever the length of the month.
export const fortnightOf = (month, day) => 2 * (month - 1) + (day <= 15 ? 0 : 1);
// First fortnight in which a deposit earns interest (24: none this year).
export const depositStarts = (month, day) => fortnightOf(month, day) + 1;
// First fortnight in which a withdrawn amount no longer earns interest.
export const withdrawalStops = fortnightOf;

export function svLivretA({ account = 'livretA', opening, ratePct, monthly = 0, monthlyDay = 1, moveType = 'none', moveAmount = 0, moveMonth = 1, moveDay = 1, rateChangeMonth = 0, rate2Pct = 0, year }) {
  oneOf(account, Object.keys(SV_CEILINGS), 'account');
  need(opening, 'opening', { max: 1e7 });
  need(ratePct, 'ratePct', { max: 100 });
  need(monthly, 'monthly', { max: 1e7 });
  need(monthlyDay, 'monthlyDay', { min: 1, max: 31, integer: true });
  oneOf(moveType, ['none', 'deposit', 'withdrawal'], 'moveType');
  need(moveAmount, 'moveAmount', { max: 1e7 });
  need(moveMonth, 'moveMonth', { min: 1, max: 12, integer: true });
  need(moveDay, 'moveDay', { min: 1, max: 31, integer: true });
  need(rateChangeMonth, 'rateChangeMonth', { max: 12, integer: true });
  need(rate2Pct, 'rate2Pct', { max: 100 });
  need(year, 'year', { min: 1900, max: 2200, integer: true });
  const ceiling = SV_CEILINGS[account];

  // Movements in date order; the monthly deposit goes before a one-off
  // movement on the same day. Amounts in cents to keep the sums exact.
  const events = [];
  for (let m = 1; m <= 12; m++) if (monthly > 0) events.push({ m, d: monthlyDay, kind: 'deposit', amount: cents(monthly), order: 0 });
  if (moveType !== 'none' && moveAmount > 0) events.push({ m: moveMonth, d: moveDay, kind: moveType, amount: cents(moveAmount), order: 1 });
  events.sort((a, b) => a.m - b.m || a.d - b.d || a.order - b.order);

  let balance = cents(opening);
  let deposited = 0;
  let withdrawn = 0;
  let refused = 0;
  const change = new Array(25).fill(0); // change of the earning balance from fortnight f on
  const moved = new Array(12).fill(0);
  for (const e of events) {
    if (e.kind === 'deposit') {
      // A deposit is accepted up to the ceiling; the rest is refused.
      const room = Math.max(0, cents(ceiling) - balance);
      const ok = Math.min(e.amount, room);
      refused += e.amount - ok;
      if (ok > 0) {
        balance += ok;
        deposited += ok;
        moved[e.m - 1] += ok;
        change[depositStarts(e.m, e.d)] += ok;
      }
    } else {
      if (e.amount > balance) throw new EngineInputError('above_max', 'moveAmount');
      balance -= e.amount;
      withdrawn += e.amount;
      moved[e.m - 1] -= e.amount;
      change[withdrawalStops(e.m, e.d)] -= e.amount;
    }
  }

  // Interest: a 24th of the yearly rate on the balance earning in each
  // fortnight (never below zero), at the rate of that fortnight.
  let earning = cents(opening);
  let interest = 0;
  const table = [];
  for (let m = 0; m < 12; m++) {
    const row = { month: SV_MONTHS[m], movement: round(moved[m] / 100), earning1: 0, earning2: 0, interest: 0 };
    for (let h = 0; h < 2; h++) {
      const f = 2 * m + h;
      earning += change[f];
      const rate = rateChangeMonth > 0 && m + 1 >= rateChangeMonth ? rate2Pct : ratePct;
      const base = Math.max(0, earning) / 100;
      const i = (base * rate) / 100 / 24;
      interest += i;
      row[h ? 'earning2' : 'earning1'] = round(base);
      row.interest += i;
    }
    row.interest = round(row.interest);
    table.push(row);
  }
  const interestRounded = round(interest);
  const closing = round(balance / 100 + interestRounded);
  const assumptions = [
    'Fortnight rule: a deposit earns from the 16th when made by the 15th, else from the 1st of the next month; a withdrawal stops earning at the end of the previous fortnight.',
    'Interest is a 24th of the yearly rate for each whole fortnight, added to the balance on 31 December, free of income tax and social charges.',
  ];
  if (refused > 0) assumptions.push('Deposits above the ceiling are refused; interest can take the balance above it.');
  return {
    values: {
      interest: interestRounded,
      closing,
      deposited: round(deposited / 100),
      withdrawn: round(withdrawn / 100),
      refused: refused > 0 ? round(refused / 100) : null,
      ceiling,
      room: round(Math.max(0, ceiling - closing)),
      creditedOn: `${String(year).padStart(4, '0')}-12-31`,
      table,
    },
    assumptions,
  };
}

// ---- SV002 CETES -------------------------------------------------------------------

export const CETES_FACE = 10;
export const CETES_DAYS = [7, 728];

// Price of one CETE: VN / (1 + r x t / 360), rounded to 7 decimals (Banxico).
export const cetesPrice = (ratePct, days) => round(CETES_FACE / (1 + (ratePct / 100) * days / 360), 7);

// Whole titles a sum buys at a price, cost and what is left over, in cents.
function buy(cash, price) {
  const titles = Math.floor((cash + 1e-9) / price);
  const cost = round(titles * price);
  return { titles, cost, left: round(cash - cost), maturity: titles * CETES_FACE };
}

export function svCetes({ amount, days, ratePct, reinvest = 0 }) {
  need(amount, 'amount', { min: CETES_FACE, max: 1e10 });
  need(days, 'days', { min: CETES_DAYS[0], max: CETES_DAYS[1], integer: true });
  need(ratePct, 'ratePct', { max: 100 });
  need(reinvest, 'reinvest', { max: 120, integer: true });
  const r = ratePct / 100;
  const price = cetesPrice(ratePct, days);
  const first = buy(amount, price);
  // Each reinvestment buys again with the face value repaid and the cash
  // left over, at the same rate and term.
  const periods = [];
  let cash = amount;
  for (let k = 0; k <= reinvest; k++) {
    const b = buy(cash, price);
    const end = round(b.maturity + b.left);
    periods.push({ period: k + 1, titles: b.titles, cost: b.cost, maturity: b.maturity, end });
    cash = end;
  }
  const final = periods[periods.length - 1].end;
  return {
    values: {
      maturity: first.maturity,
      titles: first.titles,
      price,
      cost: first.cost,
      gain: round(first.maturity - first.cost),
      left: first.left,
      discountPct: round((r / (1 + (r * days) / 360)) * 100, 4),
      periodPct: round((CETES_FACE / price - 1) * 100, 4),
      final: reinvest > 0 ? final : null,
      totalGain: reinvest > 0 ? round(final - amount) : null,
      totalDays: reinvest > 0 ? days * (reinvest + 1) : null,
      table: periods,
    },
    assumptions: [
      'Price = 10 / (1 + rate x days / 360), rounded to 7 decimals; only whole titles are bought.',
      'Gross figures: the income tax withheld on the gain is not deducted.',
      ...(reinvest > 0 ? ['Each reinvestment uses the face value repaid and the cash left over, at the same rate and term.'] : []),
    ],
  };
}

// ---- SV003 CDB at a percentage of the CDI ------------------------------------------

export const CDI_DAYS_PER_YEAR = 252;
export const CDI_DAYS_PER_MONTH = 21; // 252 / 12
export const CDI_CHECKPOINTS = [1, 3, 6, 12, 24, 36, 60];

// Daily DI rate on the 252 day basis, rounded to 8 decimals (B3).
export const cdiDaily = (cdiPct) => round((1 + cdiPct / 100) ** (1 / CDI_DAYS_PER_YEAR) - 1, 8);
export const cdbFactor = (cdiPct, pctOfCdi, days) => (1 + cdiDaily(cdiPct) * (pctOfCdi / 100)) ** days;

export function svCdbCdi({ amount, cdiPct, pctOfCdi, termUnit = 'months', term }) {
  need(amount, 'amount', { exclusiveMin: true, max: 1e12 });
  need(cdiPct, 'cdiPct', { max: 200 });
  need(pctOfCdi, 'pctOfCdi', { max: 1000 });
  oneOf(termUnit, ['months', 'businessDays'], 'termUnit');
  need(term, 'term', { min: 1, max: termUnit === 'months' ? 3000 : 63000, integer: true });
  const p = round(pctOfCdi, 4);
  const days = termUnit === 'months' ? term * CDI_DAYS_PER_MONTH : term;
  const factor = cdbFactor(cdiPct, p, days);
  const gross = round(amount * factor);
  const yearly = (1 + cdiDaily(cdiPct) * (p / 100)) ** CDI_DAYS_PER_YEAR - 1;
  return {
    values: {
      gross,
      gain: round(gross - amount),
      gainPct: round((factor - 1) * 100, 2),
      annualPct: round(yearly * 100, 2),
      businessDays: days,
      dailyPct: round(cdiDaily(cdiPct) * (p / 100) * 100, 6),
      table: CDI_CHECKPOINTS.map((m) => {
        const v = round(amount * cdbFactor(cdiPct, p, m * CDI_DAYS_PER_MONTH));
        return { months: m, businessDays: m * CDI_DAYS_PER_MONTH, gross: v, gain: round(v - amount) };
      }),
    },
    assumptions: [
      'Daily DI rate = (1 + CDI)^(1/252) - 1, rounded to 8 decimals, times the percentage of the CDI, compounded each business day.',
      'The CDI stays at the rate entered for the whole term.',
      termUnit === 'months' ? 'A month counts as 21 business days (252 a year); the real count depends on the calendar and holidays.' : 'The term is counted in business days, as entered.',
      'Gross figures: income tax (IR) and IOF are not deducted.',
    ],
  };
}

export const ENGINES = { EVERYDAY: { svLivretA, svCetes, svCdbCdi } };
