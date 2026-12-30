// Family j2money: engine functions (owned by its builder, round J group j2).
//
// Money and operations formulas on the reader's own figures: mortgage
// points, adjustable rate mortgage, price to sales, revenue, future salary,
// commercial lease, lease mileage, lead time, cycle time, takt time,
// dimensional weight, 3D printing cost and floor area ratio. Every rate,
// price, fee and divisor is an input; nothing here is a live market figure.

import { j2err as err, j2need as need, j2pick as pick, j2qty as qty } from '../j2sci/engines.js';

export const QD_MONEY_MAX = 1e12;
const M = QD_MONEY_MAX;

// Level monthly payment of a loan (annuity formula).
export function qdPayment(principal, annualPct, months) {
  const r = annualPct / 100 / 12;
  if (months <= 0) return 0;
  return r === 0 ? principal / months : (principal * r) / (1 - (1 + r) ** -months);
}
// Balance after k payments of a level loan.
export function qdBalance(principal, annualPct, months, k) {
  const r = annualPct / 100 / 12;
  const pmt = qdPayment(principal, annualPct, months);
  if (r === 0) return Math.max(0, principal - pmt * k);
  return Math.max(0, principal * (1 + r) ** k - (pmt * ((1 + r) ** k - 1)) / r);
}

// ---- 1. Mortgage points ------------------------------------------------------------------

export function qdMortgagePoints({ loan, rate, pointRate, points, years, keepYears }) {
  need(loan, 'loan', { exclusiveMin: 0, max: M });
  need(rate, 'rate', { min: 0, max: 30 });
  need(pointRate, 'pointRate', { min: 0, max: 30 });
  need(points, 'points', { min: 0, max: 10 });
  need(years, 'years', { min: 1, max: 50, int: true });
  need(keepYears, 'keepYears', { min: 1, max: 50, int: true });
  if (pointRate >= rate) throw err('above_max', 'pointRate');
  const n = years * 12;
  const keep = Math.min(keepYears, years) * 12;
  const cost = (loan * points) / 100;
  const p0 = qdPayment(loan, rate, n);
  const p1 = qdPayment(loan, pointRate, n);
  const saving = p0 - p1;
  const breakEven = Math.ceil(cost / saving - 1e-9);
  // Full cost while you keep the loan: payments + points + balance still owed.
  const outlay = (pmt, r, k) => pmt * k + qdBalance(loan, r, n, k);
  const net = outlay(p0, rate, keep) - (outlay(p1, pointRate, keep) + cost);
  const rows = [];
  for (let y = 1; y <= Math.min(years, 30); y++) {
    const k = y * 12;
    rows.push({ year: y, simple: saving * k - cost, net: outlay(p0, rate, k) - (outlay(p1, pointRate, k) + cost) });
  }
  return {
    values: {
      headline: breakEven, cost, paymentWithout: p0, paymentWith: p1, saving, breakEvenYears: breakEven / 12,
      net, interestWithout: p0 * n - loan, interestWith: p1 * n - loan, lifetime: (p0 - p1) * n - cost, rateCut: rate - pointRate, rows,
      // Day one, where the chart starts: the points are paid, nothing saved yet.
      first: { year: 0, simple: -cost, net: -cost },
      kept: Math.min(keepYears, years),
    },
    assumptions: ['Fixed rate loans held to the year you enter, no extra payments; savings are not discounted for the time value of money.'],
  };
}

// ---- 2. Adjustable rate mortgage --------------------------------------------------------------

export function qdArm({ loan, years, initialRate, fixedYears, adjustYears, index, margin, capFirst, capPeriodic, capLife }) {
  need(loan, 'loan', { exclusiveMin: 0, max: M });
  need(years, 'years', { min: 1, max: 50, int: true });
  need(initialRate, 'initialRate', { min: 0, max: 30 });
  need(fixedYears, 'fixedYears', { min: 1, max: 30, int: true });
  need(adjustYears, 'adjustYears', { min: 1, max: 10, int: true });
  need(index, 'index', { min: -5, max: 30 });
  need(margin, 'margin', { min: 0, max: 20 });
  need(capFirst, 'capFirst', { min: 0, max: 30 });
  need(capPeriodic, 'capPeriodic', { min: 0, max: 30 });
  need(capLife, 'capLife', { min: 0, max: 30 });
  if (fixedYears >= years) throw err('above_max', 'fixedYears');
  const n = years * 12;
  const ceiling = initialRate + capLife;
  const run = (target) => {
    let bal = loan; let rate = initialRate; let pmt = qdPayment(loan, rate, n); let interest = 0; let first = null; let maxPmt = pmt; let maxRate = rate;
    const yearly = [];
    for (let m = 0; m < n; m++) {
      const reset = m >= fixedYears * 12 && (m - fixedYears * 12) % (adjustYears * 12) === 0;
      if (reset) {
        const cap = m === fixedYears * 12 ? capFirst : capPeriodic;
        rate = Math.max(0, rate - cap, Math.min(target, rate + cap, ceiling));
        pmt = qdPayment(bal, rate, n - m);
        if (first === null) first = { rate, pmt };
        maxPmt = Math.max(maxPmt, pmt); maxRate = Math.max(maxRate, rate);
      }
      const i = (bal * rate) / 1200;
      interest += i;
      bal = Math.max(0, bal + i - pmt);
      if ((m + 1) % 12 === 0) yearly.push({ rate, pmt, bal });
    }
    return { interest, first, maxPmt, maxRate, yearly };
  };
  const indexed = index + margin;
  const scen = run(indexed);
  const worst = run(Infinity);
  const rows = scen.yearly.map((y, i) => ({ year: i + 1, rate: y.rate, payment: y.pmt, worstRate: worst.yearly[i].rate, worstPayment: worst.yearly[i].pmt, balance: y.bal }));
  const p0 = qdPayment(loan, initialRate, n);
  return {
    values: {
      headline: p0, firstReset: scen.first.pmt, firstRate: scen.first.rate, indexed, change: scen.first.pmt - p0, worstPayment: worst.maxPmt, worstRate: worst.maxRate, ceiling,
      interest: scen.interest, worstInterest: worst.interest, balanceAtReset: qdBalance(loan, initialRate, n, fixedYears * 12), rows,
      resetYear: fixedYears,
    },
    assumptions: ['The index stays at the value you enter for the whole loan; the worst case raises the rate by the full cap at every reset up to the lifetime cap.', 'Rate floors, payment caps and negative amortization options in some contracts are not modelled.'],
  };
}

// ---- 3. Price to sales ------------------------------------------------------------------------

export function qdPriceToSales({ mode = 'price', price, shares, marketCap, revenue, debt, cash }) {
  pick(mode, ['price', 'cap'], 'mode');
  need(revenue, 'revenue', { exclusiveMin: 0, max: M });
  need(debt, 'debt', { min: 0, max: M });
  need(cash, 'cash', { min: 0, max: M });
  let cap; let sh = null;
  if (mode === 'price') { need(price, 'price', { exclusiveMin: 0, max: 1e9 }); sh = need(shares, 'shares', { exclusiveMin: 0, max: 1e13 }); cap = price * shares; } else cap = need(marketCap, 'marketCap', { exclusiveMin: 0, max: M });
  const ev = cap + debt - cash;
  return {
    values: {
      headline: cap / revenue, evSales: ev / revenue, marketCap: cap, ev, salesPerShare: sh === null ? null : revenue / sh, salesYield: (revenue / cap) * 100,
    },
    assumptions: ['Revenue of the last twelve months (or one fiscal year); enterprise value uses total debt minus cash and equivalents.'],
  };
}

// ---- 4. Revenue -----------------------------------------------------------------------------

const PERIODS = { day: 365, week: 52, month: 12, quarter: 4, year: 1 };
export function qdRevenue({ mode = 'units', period = 'month', price, units, discountPct, returnsPct, profit, marginPct }) {
  pick(mode, ['units', 'margin'], 'mode'); pick(period, Object.keys(PERIODS), 'period');
  let gross; let discount = null; let returns = null; let net;
  if (mode === 'units') {
    need(price, 'price', { min: 0, max: M }); need(units, 'units', { min: 0, max: 1e12 });
    need(discountPct, 'discountPct', { min: 0, max: 100 }); need(returnsPct, 'returnsPct', { min: 0, max: 100 });
    gross = price * units;
    discount = (gross * discountPct) / 100;
    returns = ((gross - discount) * returnsPct) / 100;
    net = gross - discount - returns;
  } else {
    need(profit, 'profit', { min: -M, max: M }); need(marginPct, 'marginPct', { min: -1000, max: 100 });
    if (marginPct === 0) throw err('division_by_zero', 'marginPct');
    net = profit / (marginPct / 100);
    if (net < 0) throw err('below_min', 'profit');
    gross = net;
  }
  const yearly = net * PERIODS[period];
  return {
    // Gross revenue (price x units) only exists in units mode; in margin mode it is not shown.
    values: { headline: net, gross: mode === 'units' ? gross : null, discount, returns, yearly, monthly: yearly / 12, weekly: yearly / 52, daily: yearly / 365, perUnit: mode === 'units' && units > 0 ? net / units : null },
    assumptions: ['Revenue is the money from sales before any costs; it is not profit.'],
  };
}

// ---- 5. Future salary -------------------------------------------------------------------------

export function qdFutureSalary({ salary, raisePct, years, inflationPct }) {
  need(salary, 'salary', { min: 0, max: M });
  need(raisePct, 'raisePct', { min: -50, max: 100 });
  need(years, 'years', { min: 1, max: 60, int: true });
  need(inflationPct, 'inflationPct', { min: -10, max: 100 });
  const g = 1 + raisePct / 100; const inf = 1 + inflationPct / 100;
  const future = salary * g ** years;
  const real = future / inf ** years;
  let total = 0; const rows = [];
  for (let y = 1; y <= years; y++) {
    const s = salary * g ** (y - 1); // salary paid in year y
    total += s;
    rows.push({ year: y, salary: salary * g ** y, real: (salary * g ** y) / inf ** y });
  }
  return {
    values: { headline: future, real, increase: future - salary, increasePct: (g ** years - 1) * 100, realChangePct: ((g / inf) ** years - 1) * 100, total, monthly: future / 12, rows, first: { year: 0, salary, real: salary } },
    assumptions: ['The same raise every year, applied once a year; taxes and promotions are not included.'],
  };
}

// ---- 6. Commercial lease ------------------------------------------------------------------------

export function qdCommercialLease({ area, rent, nnn, years, escalationPct, freeMonths }) {
  need(area, 'area', { exclusiveMin: 0, max: 1e9 });
  need(rent, 'rent', { min: 0, max: 1e6 });
  need(nnn, 'nnn', { min: 0, max: 1e6 });
  need(years, 'years', { min: 1, max: 50, int: true });
  need(escalationPct, 'escalationPct', { min: -20, max: 50 });
  need(freeMonths, 'freeMonths', { min: 0, max: 600, int: true });
  if (freeMonths > years * 12) throw err('above_max', 'freeMonths');
  const rows = [];
  let baseTotal = 0; let abated = 0;
  for (let y = 1; y <= years; y++) {
    const perArea = rent * (1 + escalationPct / 100) ** (y - 1);
    const yearBase = perArea * area;
    const freeHere = Math.max(0, Math.min(12, freeMonths - (y - 1) * 12));
    const free = (yearBase / 12) * freeHere;
    abated += free;
    baseTotal += yearBase;
    rows.push({ year: y, perArea, monthly: yearBase / 12 + (nnn * area) / 12, total: yearBase - free + nnn * area });
  }
  const nnnTotal = nnn * area * years;
  const total = baseTotal - abated + nnnTotal;
  return {
    values: {
      headline: (rent * area) / 12 + (nnn * area) / 12, baseMonthly: (rent * area) / 12, nnnMonthly: (nnn * area) / 12, yearOne: rent * area + nnn * area,
      total, baseTotal, abated, nnnTotal, effective: total / (area * years), effectiveMonthly: total / (years * 12), rows,
    },
    assumptions: ['The escalation applies to the base rent once a year; the triple net charges (taxes, insurance, maintenance) stay at your estimate and are still paid in free months.'],
  };
}

// ---- 7. Lease mileage -----------------------------------------------------------------------------

export function qdLeaseMileage({ allowance, term, elapsed, driven, fee }) {
  need(allowance, 'allowance', { min: 0, max: 1e6 });
  need(term, 'term', { min: 1, max: 120, int: true });
  need(elapsed, 'elapsed', { min: 1, max: 120, int: true });
  need(driven, 'driven', { min: 0, max: 1e7 });
  need(fee, 'fee', { min: 0, max: 1e4 });
  if (elapsed > term) throw err('above_max', 'elapsed');
  const allowedTotal = (allowance * term) / 12;
  const allowedNow = (allowance * elapsed) / 12;
  const projected = (driven / elapsed) * term;
  const excess = Math.max(0, projected - allowedTotal);
  const left = term - elapsed;
  return {
    values: {
      headline: excess * fee, projected, allowedTotal, allowedNow, pace: driven - allowedNow, excess,
      perMonthNow: driven / elapsed, perMonthLeft: left > 0 ? Math.max(0, allowedTotal - driven) / left : null, remaining: allowedTotal - driven,
    },
    assumptions: ['Projects your average monthly distance so far to the end of the lease; the fee applies to every unit over the total allowance.'],
  };
}

// ---- 8. Lead time ---------------------------------------------------------------------------------

export function qdLeadTime({ mode = 'stages', processing, production, transit, receiving, demand, safety, wip, throughput }) {
  pick(mode, ['stages', 'little'], 'mode');
  if (mode === 'stages') {
    need(processing, 'processing', { min: 0, max: 3650 }); need(production, 'production', { min: 0, max: 3650 });
    need(transit, 'transit', { min: 0, max: 3650 }); need(receiving, 'receiving', { min: 0, max: 3650 });
    need(demand, 'demand', { min: 0, max: 1e9 }); need(safety, 'safety', { min: 0, max: 1e12 });
    const lt = processing + production + transit + receiving;
    return {
      values: { headline: lt, weeks: lt / 7, reorderPoint: Math.ceil(demand * lt + safety - 1e-9), leadDemand: demand * lt, wipDays: null },
      assumptions: ['Stages run one after another; reorder point = demand per day x lead time + safety stock.'],
    };
  }
  need(wip, 'wip', { min: 0, max: 1e12 });
  need(throughput, 'throughput', { exclusiveMin: 0, max: 1e12 });
  const lt = wip / throughput;
  return {
    values: { headline: lt, weeks: lt / 7, reorderPoint: null, leadDemand: null, wipDays: lt },
    assumptions: ['Little’s law holds for a stable process measured over a long enough period: average work in process = throughput x lead time.'],
  };
}

// ---- 9. Cycle time ----------------------------------------------------------------------------------

export function qdCycleTime({ shift, breaks, downtime, units, ideal }) {
  need(shift, 'shift', { exclusiveMin: 0, max: 100000 });
  need(breaks, 'breaks', { min: 0, max: 100000 });
  need(downtime, 'downtime', { min: 0, max: 100000 });
  need(units, 'units', { exclusiveMin: 0, max: 1e9 });
  need(ideal, 'ideal', { min: 0, max: 1e6 });
  const run = shift - breaks - downtime;
  if (run <= 0) throw err('above_max', 'downtime');
  const ct = (run * 60) / units;
  return {
    values: { headline: ct, minutes: ct / 60, perHour: 3600 / ct, runTime: run, availability: (run / (shift - breaks)) * 100, performance: ideal > 0 ? (ideal / ct) * 100 : null },
    assumptions: ['Average cycle time over the run: net run time divided by the units made, good and bad.'],
  };
}

// ---- 10. Takt time -----------------------------------------------------------------------------------

export function qdTakt({ shifts, shiftMinutes, breaks, demand, workContent }) {
  need(shifts, 'shifts', { min: 1, max: 24, int: true });
  need(shiftMinutes, 'shiftMinutes', { exclusiveMin: 0, max: 1440 });
  need(breaks, 'breaks', { min: 0, max: 1440 });
  need(demand, 'demand', { exclusiveMin: 0, max: 1e9 });
  need(workContent, 'workContent', { min: 0, max: 1e7 });
  const avail = shifts * (shiftMinutes - breaks);
  if (avail <= 0) throw err('above_max', 'breaks');
  const takt = (avail * 60) / demand;
  return {
    values: { headline: takt, minutes: takt / 60, available: avail, perHour: 3600 / takt, operators: workContent > 0 ? Math.ceil(workContent / takt - 1e-9) : null, loadPct: workContent > 0 ? (workContent / takt) * 100 : null },
    assumptions: ['Takt time = available working time / customer demand in the same period.'],
  };
}

// ---- 11. Dimensional weight ----------------------------------------------------------------------------

export function qdDimWeight({ unit = 'in', length, width, height, actual, divisor, pieces }) {
  pick(unit, ['in', 'cm'], 'unit');
  need(length, 'length', { exclusiveMin: 0, max: 10000 });
  need(width, 'width', { exclusiveMin: 0, max: 10000 });
  need(height, 'height', { exclusiveMin: 0, max: 10000 });
  need(actual, 'actual', { min: 0, max: 1e6 });
  need(divisor, 'divisor', { min: 1, max: 100000 });
  need(pieces, 'pieces', { min: 1, max: 100000, int: true });
  const w = unit === 'in' ? 'lb' : 'kg';
  const vol = length * width * height;
  const dim = vol / divisor;
  const billable = Math.ceil(Math.max(dim, actual) - 1e-9);
  return {
    values: {
      headline: qty(billable * pieces, w), dim: qty(dim, w), actual: qty(actual, w), volume: qty(vol, unit + '³'), cubicFt: qty(unit === 'in' ? vol / 1728 : vol / 1e6, unit === 'in' ? 'ft³' : 'm³'),
      perPiece: qty(billable, w), charged: dim > actual ? 'dim' : 'actual',
    },
    assumptions: ['Billable weight = the larger of actual and dimensional weight, rounded up to the next whole unit, as most carriers do; some also round each dimension first.'],
  };
}

// ---- 12. 3D printing cost ---------------------------------------------------------------------------------

export function qd3dPrint({ mode = 'weight', grams, metres, diameter, density, spoolPrice, spoolGrams, hours, watts, energyPrice, failPct, extra }) {
  pick(mode, ['weight', 'length'], 'mode');
  need(spoolPrice, 'spoolPrice', { min: 0, max: 1e6 });
  need(spoolGrams, 'spoolGrams', { exclusiveMin: 0, max: 1e6 });
  need(hours, 'hours', { min: 0, max: 10000 });
  need(watts, 'watts', { min: 0, max: 100000 });
  need(energyPrice, 'energyPrice', { min: 0, max: 1000 });
  need(failPct, 'failPct', { min: 0, max: 90 });
  need(extra, 'extra', { min: 0, max: 1e9 });
  let g;
  if (mode === 'weight') g = need(grams, 'grams', { min: 0, max: 1e7 });
  else {
    need(metres, 'metres', { min: 0, max: 1e6 }); need(diameter, 'diameter', { min: 0.5, max: 5 }); need(density, 'density', { min: 0.5, max: 3 });
    g = (Math.PI * (diameter / 20) ** 2) * metres * 100 * density; // cm² x cm x g/cm³
  }
  const material = (g / spoolGrams) * spoolPrice;
  const kwh = (hours * watts) / 1000;
  const energy = kwh * energyPrice;
  const one = material + energy + extra;
  const expected = one / (1 - failPct / 100);
  return {
    values: { headline: expected, material, energy, extra, one, failureCost: expected - one, grams: qty(g, 'g'), kwh: qty(kwh, 'kWh'), perGram: g > 0 ? expected / g : null },
    assumptions: ['A failed print is taken to waste a whole print’s material and energy, so the cost is divided by the success rate.'],
  };
}

// ---- 13. Floor area ratio --------------------------------------------------------------------------------

export function qdFar({ mode = 'ratio', unit = 'ft2', lot, floorArea, far, floors }) {
  pick(mode, ['ratio', 'max'], 'mode'); pick(unit, ['ft2', 'm2'], 'unit');
  const u = unit === 'ft2' ? 'ft²' : 'm²';
  need(lot, 'lot', { exclusiveMin: 0, max: 1e10 });
  need(floors, 'floors', { min: 1, max: 200, int: true });
  let ratio; let fa;
  if (mode === 'ratio') { fa = need(floorArea, 'floorArea', { min: 0, max: 1e11 }); ratio = fa / lot; } else { ratio = need(far, 'far', { min: 0, max: 100 }); fa = ratio * lot; }
  const footprint = fa / floors;
  return {
    values: { headline: mode === 'ratio' ? qty(ratio) : qty(fa, u), ratio, floorArea: qty(fa, u), footprint: qty(footprint, u), lot: qty(lot, u), coverage: (footprint / lot) * 100 },
    assumptions: ['Gross floor area as your local zoning code defines it; codes exclude different spaces (cellars, parking, mechanical floors).'],
  };
}

export const ENGINES = {
  EVERYDAY: {
    qdMortgagePoints, qdArm, qdPriceToSales, qdRevenue, qdFutureSalary, qdCommercialLease, qdLeaseMileage, qdLeadTime, qdCycleTime, qdTakt, qdDimWeight, qd3dPrint, qdFar,
  },
};
