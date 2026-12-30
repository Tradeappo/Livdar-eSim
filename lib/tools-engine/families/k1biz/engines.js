// Family k1biz: engine functions (owned by its builder).
//
// Business, work and economics: the unemployment rate, parking ratios,
// marginal cost, net operating working capital, churn and retention, the
// economic order quantity, gross rating points, the marginal propensity to
// consume, receivables turnover, revenue growth, sales commission, the
// Herfindahl Hirschman index, occupancy, attrition, deadweight loss, economic
// profit, ending inventory, the Gini coefficient and website ad revenue. Pure
// functions on the reader's own figures; every input is checked here.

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
const r1 = (x) => round(x, 1);
const r3 = (x) => round(x, 3);
const r4 = (x) => round(x, 4);
const sum = (xs) => xs.reduce((a, x) => a + x, 0);
const q = (n, u) => ({ n, u });

export const KB_MONEY_MAX = 1e12;
export const KB_COUNT_MAX = 1e10;
const MONEY = { min: 0, max: KB_MONEY_MAX };
const SIGNED = { min: -KB_MONEY_MAX, max: KB_MONEY_MAX };
const POS = { exclusiveMin: 0, max: KB_MONEY_MAX };
const COUNT = { min: 0, max: KB_COUNT_MAX };

// ---- Unemployment rate -------------------------------------------------------------------------

export function kbUnemployment({ employed, unemployed, population }) {
  need(employed, 'employed', COUNT);
  need(unemployed, 'unemployed', COUNT);
  need(population, 'population', COUNT);
  const lf = employed + unemployed;
  if (lf <= 0) throw err('division_by_zero', 'employed');
  if (population > 0 && population < lf) throw err('below_min', 'population');
  const hasPop = population > 0;
  return {
    values: {
      rate: r4((unemployed / lf) * 100),
      labourForce: lf,
      lfprPct: hasPop ? r4((lf / population) * 100) : null,
      epopPct: hasPop ? r4((employed / population) * 100) : null,
      notInLf: hasPop ? population - lf : null,
    },
    assumptions: ['Labour force = employed + unemployed (people without a job who looked for work and could start); people neither working nor looking are outside the labour force.'],
  };
}

// ---- Parking ratio -----------------------------------------------------------------------------

const FT2_M2 = 0.09290304;

export function kbParking({ mode, unit, spaces, area, target }) {
  pick(mode, ['ratio', 'spaces'], 'mode');
  pick(unit, ['ft', 'm'], 'unit');
  need(area, 'area', { exclusiveMin: 0, max: 1e9 });
  const ft2 = unit === 'ft' ? area : area / FT2_M2;
  const m2a = unit === 'ft' ? area * FT2_M2 : area;
  let n;
  if (mode === 'ratio') {
    n = need(spaces, 'spaces', { min: 1, max: 1e7, int: true });
  } else {
    need(target, 'target', { exclusiveMin: 0, max: 1000 });
    const perBasis = unit === 'ft' ? ft2 / 1000 : m2a / 100;
    n = Math.ceil(perBasis * target - 1e-9);
    if (n < 1) n = 1;
  }
  const perFt = (n / ft2) * 1000;
  const perM = (n / m2a) * 100;
  const main = unit === 'ft' ? q(r3(perFt), 'per 1,000 ft²') : q(r3(perM), 'per 100 m²');
  return {
    values: {
      result: mode === 'ratio' ? main : q(n, 'spaces'),
      spaces: n,
      ratioFt: q(r3(perFt), 'per 1,000 ft²'),
      ratioM: q(r3(perM), 'per 100 m²'),
      areaPerSpace: unit === 'ft' ? q(m2(ft2 / n), 'ft²') : q(m2(m2a / n), 'm²'),
    },
    assumptions: ['Parking ratio = parking spaces / floor area x 1,000 ft² (or x 100 m²); use the floor area basis of your local code or lease (gross, rentable or leasable).'],
  };
}

// ---- Marginal cost -----------------------------------------------------------------------------

export function kbMarginalCost({ q1, cost1, q2, cost2, price }) {
  need(q1, 'q1', COUNT);
  need(cost1, 'cost1', MONEY);
  need(q2, 'q2', COUNT);
  need(cost2, 'cost2', MONEY);
  need(price, 'price', MONEY);
  const dq = q2 - q1;
  if (dq === 0) throw err('division_by_zero', 'q2');
  const mc = (cost2 - cost1) / dq;
  return {
    values: {
      mc: m2(mc),
      dq,
      dc: m2(cost2 - cost1),
      atc1: q1 > 0 ? m2(cost1 / q1) : null,
      atc2: q2 > 0 ? m2(cost2 / q2) : null,
      marginPerUnit: price > 0 ? m2(price - mc) : null,
      reading: price <= 0 ? 'Enter a price to compare it with the marginal cost'
        : price > mc ? 'The price is above the marginal cost: the extra units add to profit'
          : price < mc ? 'The price is below the marginal cost: the extra units lose money' : 'The price equals the marginal cost: the extra units break even',
    },
    assumptions: ['Marginal cost = change in total cost / change in quantity between the two output levels you enter (the average extra cost of each unit in that step).'],
  };
}

// ---- Net operating working capital -------------------------------------------------------------

export function kbNowc({ currentAssets, cash, currentLiabilities, shortDebt, revenue }) {
  need(currentAssets, 'currentAssets', MONEY);
  need(cash, 'cash', MONEY);
  need(currentLiabilities, 'currentLiabilities', MONEY);
  need(shortDebt, 'shortDebt', MONEY);
  need(revenue, 'revenue', MONEY);
  if (cash > currentAssets) throw err('above_max', 'cash');
  if (shortDebt > currentLiabilities) throw err('above_max', 'shortDebt');
  const opAssets = currentAssets - cash;
  const opLiab = currentLiabilities - shortDebt;
  const nowc = opAssets - opLiab;
  return {
    values: {
      nowc: m2(nowc),
      opAssets: m2(opAssets),
      opLiab: m2(opLiab),
      nwc: m2(currentAssets - currentLiabilities),
      currentRatio: currentLiabilities > 0 ? m2(currentAssets / currentLiabilities) : null,
      pctOfRevenue: revenue > 0 ? r4((nowc / revenue) * 100) : null,
    },
    assumptions: ['Operating current assets leave out cash and short term investments; operating current liabilities leave out notes payable and the current part of long term debt, which are financing.'],
  };
}

// ---- Churn and retention -----------------------------------------------------------------------

export function kbChurn({ start, lost, added, months }) {
  need(start, 'start', { min: 1, max: KB_COUNT_MAX, int: true });
  need(lost, 'lost', { min: 0, max: KB_COUNT_MAX, int: true });
  need(added, 'added', { min: 0, max: KB_COUNT_MAX, int: true });
  need(months, 'months', { min: 1, max: 120, int: true });
  if (lost > start) throw err('above_max', 'lost');
  const churn = lost / start;
  const end = start - lost + added;
  const monthly = 1 - (1 - churn) ** (1 / months);
  return {
    values: {
      churnPct: r4(churn * 100),
      retentionPct: r4(((end - added) / start) * 100),
      end,
      growthPct: r4(((end - start) / start) * 100),
      monthlyPct: r4(monthly * 100),
      yearlyPct: r4((1 - (1 - monthly) ** 12) * 100),
      lifetimeMonths: monthly > 0 ? r1(1 / monthly) : null,
    },
    assumptions: ['Churn = customers lost in the period / customers at the start; retention = (customers at the end - new customers) / customers at the start. Monthly and yearly rates assume the same churn each month.'],
  };
}

// ---- Economic order quantity -------------------------------------------------------------------

// Order sizes for the what-if table: with a pack size, the multiples of the
// pack around the EOQ; without, round sizes (two significant figures) from
// half to twice the EOQ. The EOQ itself, rounded to a unit, is always a row.
const twoSig = (x) => { const p = 10 ** (Math.floor(Math.log10(x)) - 1); return Math.round(x / p) * p; };
function eoqSizes(eoq, pack) {
  let sizes;
  if (pack > 0) {
    const k = Math.floor(eoq / pack);
    sizes = [-2, -1, 0, 1, 2, 3].map((i) => (k + i) * pack).filter((x) => x > 0);
  } else {
    sizes = [0.5, 0.75, 0.9, 1.1, 1.25, 1.5, 2].map((m) => twoSig(eoq * m));
  }
  sizes.push(Math.max(1, Math.round(eoq)));
  return [...new Set(sizes.map((x) => round(x, 6)))].sort((a, b) => a - b);
}

export function kbEoq({ demand, orderCost, holdingCost, leadDays, workDays, safety, pack = 0 }) {
  need(demand, 'demand', { exclusiveMin: 0, max: 1e12 });
  need(orderCost, 'orderCost', MONEY);
  need(holdingCost, 'holdingCost', POS);
  need(leadDays, 'leadDays', { min: 0, max: 3650 });
  need(workDays, 'workDays', { min: 1, max: 366, int: true });
  need(safety, 'safety', { min: 0, max: 1e12 });
  need(pack, 'pack', { min: 0, max: 1e12 });
  if (orderCost <= 0) throw err('below_min', 'orderCost');
  const eoq = Math.sqrt((2 * demand * orderCost) / holdingCost);
  const orders = demand / eoq;
  const ordering = orders * orderCost;
  const holding = (eoq / 2) * holdingCost;
  const daily = demand / workDays;
  const best = ordering + holding;
  const rows = eoqSizes(eoq, pack).map((size) => {
    const o = (demand / size) * orderCost;
    const h = (size / 2) * holdingCost;
    return { size, orders: m2(demand / size), ordering: m2(o), holding: m2(h), total: m2(o + h), extraPct: m2(((o + h) / best - 1) * 100) };
  });
  return {
    values: {
      rows,
      eoq: r1(eoq),
      eoqUnits: Math.max(1, Math.round(eoq)),
      orders: m2(orders),
      daysBetween: r1(workDays / orders),
      ordering: m2(ordering),
      holding: m2(holding),
      total: m2(ordering + holding),
      reorderPoint: Math.ceil(daily * leadDays + safety - 1e-9),
      daily: m2(daily),
    },
    assumptions: ['Steady demand, a fixed cost per order, a holding cost proportional to the average stock and no quantity discounts; at the EOQ the yearly ordering and holding costs are equal.'],
  };
}

// ---- Gross rating points -----------------------------------------------------------------------

export function kbGrp({ mode, reachPct, frequency, ratings, audience, cost }) {
  pick(mode, ['reach', 'ratings'], 'mode');
  need(audience, 'audience', COUNT);
  need(cost, 'cost', MONEY);
  let grp, spots = null, avgRating = null, freq = null;
  if (mode === 'reach') {
    need(reachPct, 'reachPct', { min: 0, max: 100 });
    freq = need(frequency, 'frequency', { min: 0, max: 1000 });
    grp = reachPct * frequency;
  } else {
    const xs = gsParseNumbers(ratings, 'ratings', 1);
    if (xs.some((x) => x < 0)) throw err('below_min', 'ratings');
    if (xs.some((x) => x > 100)) throw err('above_max', 'ratings');
    grp = sum(xs);
    spots = xs.length;
    avgRating = grp / spots;
  }
  const impressions = (grp / 100) * audience;
  return {
    values: {
      grp: r4(grp),
      impressions: Math.round(impressions),
      cpp: grp > 0 && cost > 0 ? m2(cost / grp) : null,
      cpm: impressions > 0 && cost > 0 ? m2((cost / impressions) * 1000) : null,
      spots,
      avgRating: avgRating === null ? null : r4(avgRating),
      frequency: freq,
    },
    assumptions: ['GRP = reach (% of the target audience) x average frequency, or the sum of the ratings of every spot; impressions = GRP / 100 x target audience.'],
  };
}

// ---- Marginal propensity to consume ------------------------------------------------------------

export function kbMpc({ income1, consumption1, income2, consumption2 }) {
  need(income1, 'income1', POS);
  need(consumption1, 'consumption1', MONEY);
  need(income2, 'income2', POS);
  need(consumption2, 'consumption2', MONEY);
  const dy = income2 - income1;
  if (dy === 0) throw err('division_by_zero', 'income2');
  const dc = consumption2 - consumption1;
  const mpc = dc / dy;
  return {
    values: {
      mpc: r4(mpc),
      mps: r4(1 - mpc),
      multiplier: mpc < 1 ? r4(1 / (1 - mpc)) : null,
      apc1: r4(consumption1 / income1),
      apc2: r4(consumption2 / income2),
      aps2: r4(1 - consumption2 / income2),
      dy: m2(dy),
      dc: m2(dc),
    },
    assumptions: ['Income not consumed is saved, so MPC + MPS = 1 and APC + APS = 1; the simple spending multiplier 1 / (1 - MPC) leaves out taxes and imports.'],
  };
}

// ---- Receivables turnover ----------------------------------------------------------------------

export function kbReceivables({ creditSales, arStart, arEnd, basis, terms }) {
  need(creditSales, 'creditSales', MONEY);
  need(arStart, 'arStart', MONEY);
  need(arEnd, 'arEnd', MONEY);
  pick(basis, ['365', '360'], 'basis');
  need(terms, 'terms', { min: 0, max: 365 });
  const days = Number(basis);
  const avg = (arStart + arEnd) / 2;
  if (avg <= 0) throw err('division_by_zero', 'arEnd');
  if (creditSales <= 0) throw err('below_min', 'creditSales');
  const turnover = creditSales / avg;
  const dso = days / turnover;
  return {
    values: {
      turnover: m2(turnover),
      dso: r1(dso),
      avgAr: m2(avg),
      overTerms: terms > 0 ? r1(dso - terms) : null,
      salesPerDay: m2(creditSales / days),
    },
    assumptions: ['Receivables turnover = net credit sales / average accounts receivable ((start + end) / 2); days sales outstanding = days in the year / turnover.'],
  };
}

// ---- Revenue growth ----------------------------------------------------------------------------

const PER_YEAR = { year: 1, quarter: 4, month: 12, week: 52 };

export function kbRevenueGrowth({ values, period }) {
  pick(period, Object.keys(PER_YEAR), 'period');
  const xs = gsParseNumbers(values, 'values', 2);
  if (xs.some((x) => x <= 0)) throw err('below_min', 'values');
  const n = xs.length;
  const growth = xs.map((x, i) => (i === 0 ? null : (x / xs[i - 1] - 1) * 100));
  const g = growth.slice(1);
  const cagr = (xs[n - 1] / xs[0]) ** (1 / (n - 1)) - 1;
  return {
    values: {
      cagrPct: r4(cagr * 100),
      lastPct: r4(g[g.length - 1]),
      totalPct: r4((xs[n - 1] / xs[0] - 1) * 100),
      avgPct: r4(sum(g) / g.length),
      yearlyPct: r4(((1 + cagr) ** PER_YEAR[period] - 1) * 100),
      change: m2(xs[n - 1] - xs[0]),
      periods: n - 1,
      // trend: the path at the compound rate from the first value, for the chart.
      rows: xs.map((x, i) => ({ n: i + 1, value: m2(x), growthPct: growth[i] === null ? null : r4(growth[i]), trend: m2(xs[0] * (1 + cagr) ** i) })),
    },
    assumptions: ['Growth of a period = value / value of the period before - 1; compound growth = (last / first)^(1 / number of steps) - 1.'],
  };
}

// ---- Sales commission --------------------------------------------------------------------------

export function kbCommission({ sales, plan, ratePct, threshold, rate2Pct, base, quota }) {
  need(sales, 'sales', MONEY);
  pick(plan, ['flat', 'tiered'], 'plan');
  need(ratePct, 'ratePct', { min: 0, max: 100 });
  need(base, 'base', MONEY);
  need(quota, 'quota', MONEY);
  let tier1, tier2 = 0;
  if (plan === 'tiered') {
    need(threshold, 'threshold', MONEY);
    need(rate2Pct, 'rate2Pct', { min: 0, max: 100 });
    tier1 = Math.min(sales, threshold) * (ratePct / 100);
    tier2 = Math.max(0, sales - threshold) * (rate2Pct / 100);
  } else {
    tier1 = sales * (ratePct / 100);
  }
  const commission = tier1 + tier2;
  const pay = base + commission;
  return {
    values: {
      commission: m2(commission),
      pay: m2(pay),
      effectivePct: sales > 0 ? r4((commission / sales) * 100) : null,
      sharePct: pay > 0 ? r4((commission / pay) * 100) : null,
      attainmentPct: quota > 0 ? r4((sales / quota) * 100) : null,
      tier1: m2(tier1),
      tier2: m2(tier2),
    },
    assumptions: [plan === 'tiered' ? 'Tiered plan: the first rate on sales up to the threshold and the second rate only on the sales above it.' : 'Flat plan: one rate on all sales in the period.'],
  };
}

// ---- Herfindahl Hirschman index ----------------------------------------------------------------

export function kbHhi({ shares, mergeA, mergeB }) {
  const xs = gsParseNumbers(shares, 'shares', 1);
  if (xs.some((x) => x < 0)) throw err('below_min', 'shares');
  if (xs.some((x) => x > 100)) throw err('above_max', 'shares');
  const total = sum(xs);
  if (total > 100.0001) throw err('above_max', 'shares');
  need(mergeA, 'mergeA', { min: 0, max: 500, int: true });
  need(mergeB, 'mergeB', { min: 0, max: 500, int: true });
  const hhi = sum(xs.map((x) => x * x));
  const sorted = [...xs].sort((a, b) => b - a);
  const merging = mergeA > 0 && mergeB > 0 && mergeA !== mergeB;
  if (merging && (mergeA > xs.length || mergeB > xs.length)) throw err('above_max', mergeA > xs.length ? 'mergeA' : 'mergeB');
  const delta = merging ? 2 * xs[mergeA - 1] * xs[mergeB - 1] : null;
  const post = merging ? hhi + delta : null;
  const mergedShare = merging ? xs[mergeA - 1] + xs[mergeB - 1] : null;
  const level = (h) => (h > 1800 ? 'highly concentrated (above 1,800)' : h >= 1000 ? 'moderately concentrated (1,000 to 1,800)' : 'unconcentrated (below 1,000)');
  let reading = `Market ${level(hhi)}`;
  if (merging) {
    const presumed = (post > 1800 && delta > 100) || (mergedShare > 30 && delta > 100);
    reading = presumed ? 'The merger meets a structural presumption of the 2023 US Merger Guidelines (HHI above 1,800 with a rise above 100, or a share above 30% with a rise above 100)' : 'The merger stays below the structural presumptions of the 2023 US Merger Guidelines';
  }
  return {
    values: {
      hhi: r1(hhi),
      firms: xs.length,
      total: r4(total),
      cr4: r4(sum(sorted.slice(0, 4))),
      equivalent: hhi > 0 ? m2(10000 / hhi) : null,
      delta: delta === null ? null : r1(delta),
      post: post === null ? null : r1(post),
      mergedShare: mergedShare === null ? null : r4(mergedShare),
      reading,
    },
    assumptions: ['HHI = sum of the squared market shares in percent (0 to 10,000); firms left out of the list are treated as too small to matter. A merger of firms A and B raises the HHI by 2 x share A x share B.'],
  };
}

// ---- Occupancy, ADR and RevPAR -----------------------------------------------------------------

export function kbOccupancy({ units, days, sold, revenue }) {
  need(units, 'units', { min: 1, max: 1e7, int: true });
  need(days, 'days', { min: 1, max: 3660, int: true });
  need(sold, 'sold', { min: 0, max: 1e10 });
  need(revenue, 'revenue', MONEY);
  const available = units * days;
  if (sold > available) throw err('above_max', 'sold');
  return {
    values: {
      occupancyPct: r4((sold / available) * 100),
      available,
      vacant: m2(available - sold),
      adr: sold > 0 && revenue > 0 ? m2(revenue / sold) : null,
      revpar: revenue > 0 ? m2(revenue / available) : null,
    },
    assumptions: ['Occupancy = nights sold / nights available (units x days); ADR = room revenue / nights sold; RevPAR = room revenue / nights available = occupancy x ADR.'],
  };
}

// ---- Attrition rate ----------------------------------------------------------------------------

export function kbAttrition({ startCount, endCount, leavers, voluntary, months }) {
  need(startCount, 'startCount', COUNT);
  need(endCount, 'endCount', COUNT);
  need(leavers, 'leavers', COUNT);
  need(voluntary, 'voluntary', COUNT);
  need(months, 'months', { min: 1, max: 120, int: true });
  if (voluntary > leavers) throw err('above_max', 'voluntary');
  const avg = (startCount + endCount) / 2;
  if (avg <= 0) throw err('division_by_zero', 'endCount');
  const rate = (leavers / avg) * 100;
  return {
    values: {
      ratePct: r4(rate),
      avgHeadcount: r1(avg),
      yearlyPct: r4((rate * 12) / months),
      voluntaryPct: r4((voluntary / avg) * 100),
      involuntaryPct: r4(((leavers - voluntary) / avg) * 100),
      hires: Math.max(0, m2(endCount - startCount + leavers)),
    },
    assumptions: ['Attrition = people who left / average headcount ((start + end) / 2) x 100; the yearly rate scales the period rate by 12 / months; hires = end - start + leavers.'],
  };
}

// ---- Deadweight loss of a tax ------------------------------------------------------------------

// Price controls and subsidies on the same straight lines (OpenStax, Principles
// of Economics 3e, 3.5): the loss is the triangle between demand and supply
// over the trades that no longer happen, or that happen at a cost above their
// value. A ceiling below the market price cuts trade to what sellers offer at
// the ceiling, a floor above it to what buyers take at the floor (the units
// sold are the cheapest to make and go to the buyers who value them most).
// A subsidy s per unit: Q = (a - c + s) / (b + d); its cost s x Q exceeds the
// gain in surplus by 0.5 x s x (Q with - Q without).
const DWL_PATHS = ['q0', 'p0', 'qt', 'buyerPrice', 'sellerPrice', 'revenue', 'buyerSharePct', 'surplusBefore', 'surplusAfter', 'qMarket', 'pMarket', 'qAfter', 'shortage', 'excess', 'subsidyCost', 'csAfter', 'psAfter', 'priceChange', 'quantityChange'];
const dwlValues = (v) => ({ ...Object.fromEntries(DWL_PATHS.map((k) => [k, null])), ...v });
// The chart: demand P = a - bQ down to the price 0 (or to the price after, when
// buyers pay less than 0), supply P = c + dQ and, for a tax or a subsidy, the
// supply moved up by the tax or down by the subsidy, drawn over the same prices
// up to the top of the other two lines; from Q = 0 to a little past the larger
// quantity (half as far again, short of where demand reaches 0, and at least a
// tenth past). The deadweight loss is the area between demand and supply from
// one quantity to the other; both quantities are marked, with the prices at
// the corners of that triangle: the market price, and the demand and supply
// prices at the quantity after (when anything is still traded). The surplus
// areas run from Q = 0 to the quantity traded: consumer surplus between demand
// and the price buyers pay, producer surplus between the price sellers get and
// supply and, between those two prices, the tax revenue or the cost of the
// subsidy; their amounts (consumer, producer) are listed with the chart.
function dwlChart({ a, b, c, d, q0, q1, shift = null, shiftName = null, buyers = null, sellers = null, consumer = null, producer = null, chartName = null }) {
  const D = (q) => a - b * q; const S = (q) => c + d * q;
  const qHi = Math.max(q0, q1);
  const qMax = Math.max(qHi * 1.1, Math.min(a / b, qHi * 1.5));
  if (!(qMax > 0)) return {};
  const top = Math.max(a, S(qMax));
  const places = (scale) => Math.min(12, Math.max(0, 5 - Math.floor(Math.log10(scale))));
  const rq = (v) => round(v, places(qMax)) + 0;
  const rp = (v) => round(v, places(top)) + 0;
  const low = Math.min(0, D(q1));
  const dEnd = (a - low) / b;
  const ends = [dEnd, ...(shift === null ? [] : [(low - c - shift) / d, (top - c - shift) / d])].filter((q) => q > 0 && q < qMax).map(rq);
  const qs = [...new Set([...Array.from({ length: 41 }, (_, i) => rq((qMax * i) / 40)), rq(q0), rq(q1), ...ends])].sort((x, y) => x - y);
  const tol = 1e-5 * top;
  const movedAt = (q) => { const p = S(q) + shift; return p >= low - tol && p <= top + tol ? rp(Math.min(top, Math.max(low, p))) : null; };
  const curves = qs.map((q) => ({ q, demand: q <= rq(dEnd) ? rp(D(q)) : null, supply: rp(S(q)), shifted: shift === null ? null : movedAt(q) }));
  const moved = Math.abs(q1 - q0) > 1e-9 * qHi;
  const traded = moved && q1 > 0;
  return {
    curves, shiftName,
    dwlFrom: moved ? rq(Math.min(q0, q1)) : null, dwlTo: moved ? rq(qHi) : null,
    markBefore: rq(q0), markAfter: moved ? rq(q1) : null,
    priceMarket: rp(D(q0)), priceDemand: traded ? rp(D(q1)) : null, priceSupply: traded ? rp(S(q1)) : null,
    chartName, qtyTraded: rq(q1),
    priceBuyers: q1 > 0 && buyers !== null ? rp(buyers) : null, priceSellers: q1 > 0 && sellers !== null ? rp(sellers) : null,
    consumerSurplus: consumer === null ? null : m2(consumer), producerSurplus: producer === null ? null : m2(producer),
  };
}
function kbDeadweightPolicy({ mode, a, b, c, d, ceiling, floor, subsidy }) {
  const q0 = (a - c) / (b + d);
  const p0 = a - b * q0;
  const before = 0.5 * (a - c) * q0;
  const D = (q) => a - b * q; const S = (q) => c + d * q;
  const out = { dwl: 0, qMarket: r4(q0), pMarket: m2(p0), surplusBefore: m2(before) };
  const note = [];
  // The prices buyers pay and sellers get after: the bounds of the surplus areas.
  let q1 = q0; let cs; let ps; let buyers = p0; let sellers = p0;
  if (mode === 'ceiling') {
    need(ceiling, 'ceiling', { min: 0, max: 1e9 });
    if (ceiling < p0) {
      q1 = Math.max(0, (ceiling - c) / d);
      out.shortage = r4((a - ceiling) / b - q1);
      cs = (a - ceiling) * q1 - 0.5 * b * q1 * q1; ps = (ceiling - c) * q1 - 0.5 * d * q1 * q1;
      buyers = ceiling; sellers = ceiling;
    } else note.push('The ceiling is at or above the market price, so it does not bind: trade and surplus stay as they are.');
  } else if (mode === 'floor') {
    need(floor, 'floor', { min: 0, max: 1e9 });
    if (floor > p0) {
      q1 = Math.max(0, (a - floor) / b);
      out.excess = r4((floor - c) / d - q1);
      cs = 0.5 * b * q1 * q1; ps = (floor - c) * q1 - 0.5 * d * q1 * q1;
      buyers = floor; sellers = floor;
    } else note.push('The floor is at or below the market price, so it does not bind: trade and surplus stay as they are.');
  } else {
    need(subsidy, 'subsidy', { min: 0, max: 1e9 });
    q1 = (a - c + subsidy) / (b + d);
    const pb = D(q1);
    out.buyerPrice = m2(pb); out.sellerPrice = m2(pb + subsidy);
    out.subsidyCost = m2(subsidy * q1);
    cs = 0.5 * b * q1 * q1; ps = 0.5 * d * q1 * q1;
    buyers = pb; sellers = pb + subsidy;
  }
  if (cs === undefined) { cs = 0.5 * (a - p0) * q0; ps = 0.5 * (p0 - c) * q0; }
  // The triangle: the gap between what buyers would pay and what it costs to
  // supply, over the quantity between the two outcomes.
  const dwl = 0.5 * Math.abs(D(q1) - S(q1)) * Math.abs(q0 - q1);
  return {
    values: dwlValues({
      ...out, dwl: m2(dwl), qAfter: r4(q1), csAfter: m2(cs), psAfter: m2(ps), surplusAfter: m2(cs + ps),
      ...dwlChart({ a, b, c, d, q0, q1, buyers, sellers, consumer: cs, producer: ps, ...(mode === 'subsidy' ? { shift: -subsidy, shiftName: 'supplySubsidy', chartName: 'chartSubsidy' } : { chartName: 'chartControl' }) }),
    }),
    assumptions: [
      'Straight line demand P = a - bQ and supply P = c + dQ. Under a price control, the units sold are the cheapest to make and go to the buyers who value them most; otherwise the loss is larger.',
      ...note,
    ],
  };
}

// From two observed points: the triangle 0.5 x change in price x change in
// quantity, exact when demand is straight between them and the cost of
// supplying stays at the price before (as with a markup over a flat cost).
function kbDeadweightChange({ priceBefore, qtyBefore, priceAfter, qtyAfter }) {
  need(priceBefore, 'priceBefore', { min: 0, max: 1e9 });
  need(qtyBefore, 'qtyBefore', { min: 0, max: 1e12 });
  need(priceAfter, 'priceAfter', { min: 0, max: 1e9 });
  need(qtyAfter, 'qtyAfter', { min: 0, max: 1e12 });
  const dp = priceAfter - priceBefore; const dq = qtyAfter - qtyBefore;
  return {
    values: dwlValues({ dwl: m2(0.5 * Math.abs(dp) * Math.abs(dq)), priceChange: m2(dp), quantityChange: r4(dq) }),
    assumptions: ['The loss is the triangle between the demand curve and the price before, over the trades lost: exact for straight line demand when the cost of supplying stays at the price before.'],
  };
}

export function kbDeadweight({ mode = 'tax', a, b, c, d, tax, ceiling, floor, subsidy, priceBefore, qtyBefore, priceAfter, qtyAfter }) {
  pick(mode, ['tax', 'ceiling', 'floor', 'subsidy', 'change'], 'mode');
  if (mode === 'change') return kbDeadweightChange({ priceBefore, qtyBefore, priceAfter, qtyAfter });
  if (mode !== 'tax') {
    need(a, 'a', { exclusiveMin: 0, max: 1e9 }); need(b, 'b', { exclusiveMin: 0, max: 1e9 });
    need(c, 'c', { min: 0, max: 1e9 }); need(d, 'd', { exclusiveMin: 0, max: 1e9 });
    if (c >= a) throw err('above_max', 'c');
    return kbDeadweightPolicy({ mode, a, b, c, d, ceiling, floor, subsidy });
  }
  need(a, 'a', { exclusiveMin: 0, max: 1e9 });
  need(b, 'b', { exclusiveMin: 0, max: 1e9 });
  need(c, 'c', { min: 0, max: 1e9 });
  need(d, 'd', { exclusiveMin: 0, max: 1e9 });
  need(tax, 'tax', { min: 0, max: 1e9 });
  if (c >= a) throw err('above_max', 'c');
  const q0 = (a - c) / (b + d);
  const p0 = a - b * q0;
  const qt = Math.max(0, (a - c - tax) / (b + d));
  const pb = qt > 0 ? a - b * qt : null;
  const ps = qt > 0 ? pb - tax : null;
  const cs0 = 0.5 * (a - p0) * q0;
  const ps0 = 0.5 * (p0 - c) * q0;
  const cs1 = 0.5 * b * qt * qt;
  const psur1 = 0.5 * d * qt * qt;
  const revenue = tax * qt;
  const dwl = cs0 + ps0 - cs1 - psur1 - revenue;
  return {
    values: {
      ...dwlValues({}),
      ...dwlChart({ a, b, c, d, q0, q1: qt, shift: tax, shiftName: 'supplyTax', buyers: pb, sellers: ps, consumer: cs1, producer: psur1 }),
      dwl: m2(dwl),
      q0: r4(q0), p0: m2(p0), qt: r4(qt),
      buyerPrice: pb === null ? null : m2(pb),
      sellerPrice: ps === null ? null : m2(ps),
      revenue: m2(revenue),
      buyerSharePct: r4((b / (b + d)) * 100),
      surplusBefore: m2(cs0 + ps0),
      surplusAfter: m2(cs1 + psur1),
    },
    assumptions: ['Straight line demand P = a - bQ and supply P = c + dQ; a tax per unit drives a wedge between the price buyers pay and the price sellers keep. The buyers’ share of the tax is b / (b + d).'],
  };
}

// ---- Economic profit ---------------------------------------------------------------------------

export function kbEconomicProfit({ revenue, explicit, salary, capital, returnPct, other }) {
  need(revenue, 'revenue', MONEY);
  need(explicit, 'explicit', MONEY);
  need(salary, 'salary', MONEY);
  need(capital, 'capital', MONEY);
  need(returnPct, 'returnPct', { min: 0, max: 100 });
  need(other, 'other', MONEY);
  const accounting = revenue - explicit;
  const forgoneReturn = (capital * returnPct) / 100;
  const implicit = salary + forgoneReturn + other;
  const economic = accounting - implicit;
  return {
    values: {
      economic: m2(economic),
      accounting: m2(accounting),
      implicit: m2(implicit),
      forgoneReturn: m2(forgoneReturn),
      reading: economic > 0 ? 'Positive: the business earns more than your next best use of your time and money' : economic < 0 ? 'Negative: your time and money would earn more in their next best use' : 'Zero (normal profit): the business earns exactly its opportunity cost',
    },
    assumptions: ['Accounting profit = revenue - explicit costs; economic profit = accounting profit - implicit costs (the salary and the return on your own money you give up).'],
  };
}

// ---- Ending inventory --------------------------------------------------------------------------

export function kbEndingInventory({ mode, beginning, purchases, cogs, netSales, gmPct, begRetail, purRetail }) {
  pick(mode, ['basic', 'grossProfit', 'retail'], 'mode');
  need(beginning, 'beginning', MONEY);
  need(purchases, 'purchases', MONEY);
  const available = beginning + purchases;
  let cost, ending, ratio = null, endingRetail = null;
  if (mode === 'basic') {
    cost = need(cogs, 'cogs', MONEY);
    if (cost > available) throw err('above_max', 'cogs');
    ending = available - cost;
  } else if (mode === 'grossProfit') {
    need(netSales, 'netSales', MONEY);
    need(gmPct, 'gmPct', { min: 0, max: 100 });
    cost = netSales * (1 - gmPct / 100);
    if (cost > available) throw err('above_max', 'netSales');
    ending = available - cost;
  } else {
    need(netSales, 'netSales', MONEY);
    need(begRetail, 'begRetail', MONEY);
    need(purRetail, 'purRetail', MONEY);
    const retailAvailable = begRetail + purRetail;
    if (retailAvailable <= 0) throw err('division_by_zero', 'purRetail');
    if (netSales > retailAvailable) throw err('above_max', 'netSales');
    ratio = available / retailAvailable;
    endingRetail = retailAvailable - netSales;
    ending = endingRetail * ratio;
    cost = available - ending;
  }
  const avgInv = (beginning + ending) / 2;
  return {
    values: {
      ending: m2(ending),
      available: m2(available),
      cogs: m2(cost),
      ratioPct: ratio === null ? null : r4(ratio * 100),
      endingRetail: endingRetail === null ? null : m2(endingRetail),
      turnover: avgInv > 0 ? m2(cost / avgInv) : null,
    },
    assumptions: [mode === 'basic' ? 'Ending inventory = beginning inventory + purchases - cost of goods sold (periodic method).'
      : mode === 'grossProfit' ? 'Gross profit method: cost of goods sold is estimated as net sales x (1 - gross margin); an estimate between physical counts.'
        : 'Retail method: ending inventory at retail = goods available at retail - net sales, turned into cost with the cost to retail ratio of the goods available.'],
  };
}

// ---- Gini coefficient --------------------------------------------------------------------------

export function kbGini({ values }) {
  const xs = gsParseNumbers(values, 'values', 2);
  if (xs.some((x) => x < 0)) throw err('below_min', 'values');
  const n = xs.length;
  const total = sum(xs);
  if (total <= 0) throw err('division_by_zero', 'values');
  const s = [...xs].sort((a, b) => a - b);
  let weighted = 0;
  for (let i = 0; i < n; i += 1) weighted += (i + 1) * s[i];
  const g = (2 * weighted) / (n * total) - (n + 1) / n;
  // Lorenz curve share of the poorest fraction p of the people, read between the points.
  const lorenz = (p) => {
    const k = p * n;
    const whole = Math.floor(k + 1e-9);
    let acc = sum(s.slice(0, whole));
    if (whole < n) acc += (k - whole) * s[whole];
    return acc / total;
  };
  const mid = Math.floor(n / 2);
  // The chart: the Lorenz curve (the share of the total held by the poorest
  // share of the people, in %) and the line of equality, at every whole
  // percent and at each person (up to 200 people), and the share held by the
  // bottom 40% as a line from 0 up to the curve (two rows at 40%).
  const ps = [...new Set([...Array.from({ length: 101 }, (_, i) => i), ...(n <= 200 ? Array.from({ length: n + 1 }, (_, i) => r4((100 * i) / n)) : [])])].sort((a, b) => a - b);
  const curve = ps.flatMap((p) => {
    const row = { share: p, lorenz: r4(lorenz(p / 100) * 100), equal: p, stem: null };
    return p === 40 && row.lorenz > 0 ? [{ ...row, stem: 0 }, { ...row, stem: row.lorenz }] : [row];
  });
  return {
    values: {
      curve,
      gini: r4(g),
      index: r1(g * 100),
      corrected: r4((g * n) / (n - 1)),
      mean: m2(total / n),
      median: m2(n % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2),
      top20Pct: r4((1 - lorenz(0.8)) * 100),
      bottom40Pct: r4(lorenz(0.4) * 100),
      count: n,
    },
    assumptions: ['Gini = sum of |xi - xj| over all pairs / (2 x n² x mean), computed from the sorted values; 0 is perfect equality and 1 means one person has everything.'],
  };
}

// ---- Website ad revenue ------------------------------------------------------------------------

export function kbAdRevenue({ mode, pageviews, rpm, adsPerPage, ctrPct, costPerClick, cpm, sharePct, target }) {
  pick(mode, ['rpm', 'cpc', 'cpm'], 'mode');
  need(pageviews, 'pageviews', COUNT);
  need(sharePct, 'sharePct', { min: 0, max: 100 });
  need(target, 'target', MONEY);
  let gross, impressions = null, clicks = null;
  if (mode === 'rpm') {
    need(rpm, 'rpm', { min: 0, max: 1e6 });
    gross = (pageviews / 1000) * rpm;
  } else {
    need(adsPerPage, 'adsPerPage', { min: 0, max: 100 });
    impressions = pageviews * adsPerPage;
    if (mode === 'cpc') {
      need(ctrPct, 'ctrPct', { min: 0, max: 100 });
      need(costPerClick, 'costPerClick', { min: 0, max: 1e6 });
      clicks = impressions * (ctrPct / 100);
      gross = clicks * costPerClick;
    } else {
      need(cpm, 'cpm', { min: 0, max: 1e6 });
      gross = (impressions / 1000) * cpm;
    }
  }
  const monthly = gross * (sharePct / 100);
  const pageRpm = pageviews > 0 ? (monthly / pageviews) * 1000 : 0;
  return {
    values: {
      monthly: m2(monthly),
      daily: m2((monthly * 12) / 365),
      yearly: m2(monthly * 12),
      pageRpm: m2(pageRpm),
      impressions: impressions === null ? null : Math.round(impressions),
      clicks: clicks === null ? null : Math.round(clicks),
      neededPageviews: target > 0 && pageRpm > 0 ? Math.ceil((target / pageRpm) * 1000 - 1e-9) : null,
    },
    assumptions: ['Page RPM = earnings / page views x 1,000; with cost per click, earnings = ad impressions x click through rate x cost per click; with cost per thousand, earnings = ad impressions / 1,000 x CPM. Your share is applied to every mode.'],
  };
}

export const ENGINES = {
  EVERYDAY: {
    kbUnemployment, kbParking, kbMarginalCost, kbNowc, kbChurn, kbEoq, kbGrp, kbMpc, kbReceivables, kbRevenueGrowth,
    kbCommission, kbHhi, kbOccupancy, kbAttrition, kbDeadweight, kbEconomicProfit, kbEndingInventory, kbGini, kbAdRevenue,
  },
};
