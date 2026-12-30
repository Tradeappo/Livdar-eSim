// Family bizcalc: engine functions (owned by its builder).
//
// Business, investing and real estate formulas (bond price, cap rate, gross
// rent multiplier, loan to value, net effective rent, commission, stock
// profit and average cost, PVIFA, EBIT, financial ratios, GDP, WACC, moving
// averages, price elasticity), sports statistics (winning percentage,
// batting average, cycling power), kitchen and pet estimates (cooked rice,
// turkey size, dog pregnancy, dog calories and water), and everyday tools
// (paper weight, US cash weight, wheel offset, age difference, long addition,
// torus). Pure functions; every input is checked here.

import { EngineInputError, round } from '../../core.js';
import { figure } from '../../figure.js';
import { gsParseNumbers } from '../geomstats/engines.js';
import { maSig } from '../maths/engines.js';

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
const r4 = (x) => round(x, 4);
const r6 = (x) => round(x, 6);
const group = (s) => String(s).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
// Plain number text with up to `dp` decimals and thousands separators.
const num = (x, dp = 2) => {
  const r = round(x, dp);
  const [i, d] = String(Math.abs(r)).split('.');
  return `${r < 0 ? '-' : ''}${group(i)}${d ? `.${d}` : ''}`;
};

export const BZ_MONEY_MAX = 1e12;
export const BZ_RATE_MAX = 100;

// ---- Dates (UTC day numbers) ---------------------------------------------------------

const DAY = 86400000;
const dayOf = (iso) => Date.parse(`${iso}T00:00:00Z`) / DAY;
const isoOf = (d) => new Date(d * DAY).toISOString().slice(0, 10);
const addDaysIso = (iso, n) => isoOf(dayOf(iso) + n);
const ymdParts = (iso) => iso.split('-').map(Number);
const daysInMonth = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate(); // m is 1 to 12
// Calendar difference from date a to a later date b: [years, months, days].
export function bzYmd(a, b) {
  const [ay, am, ad] = ymdParts(a);
  const [by, bm, bd] = ymdParts(b);
  let y = by - ay; let m = bm - am; let d = bd - ad;
  if (d < 0) {
    m -= 1;
    const pm = bm === 1 ? 12 : bm - 1;
    const py = bm === 1 ? by - 1 : by;
    d += daysInMonth(py, pm);
  }
  if (m < 0) { y -= 1; m += 12; }
  return [y, m, d];
}
const isoDate = (v, field) => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(`${v}T00:00:00Z`))) throw err('invalid_date', field);
  return v;
};

// =====================================================================================
// Money and real estate
// =====================================================================================

// ---- Bond price ---------------------------------------------------------------------------

export const BZ_FREQS = ['1', '2', '4', '12'];
const bondPrice = (F, c, y, n) => (y === 0 ? c * n + F : (c * (1 - (1 + y) ** -n)) / y + F * (1 + y) ** -n);

export function bzBondPrice({ face, couponPct, ytmPct, years, freq = '2' }) {
  need(face, 'face', { exclusiveMin: 0, max: BZ_MONEY_MAX });
  need(couponPct, 'couponPct', { min: 0, max: 50 });
  need(ytmPct, 'ytmPct', { min: 0, max: 50 });
  need(years, 'years', { min: 0.25, max: 100 });
  pick(freq, BZ_FREQS, 'freq');
  const k = Number(freq);
  // Priced on a coupon date, so the term must be a whole number of payments.
  const n = Math.round(years * k);
  if (Math.abs(years * k - n) > 1e-9 || n < 1) throw err('whole_coupon_periods', 'years');
  const c = (face * couponPct) / 100 / k;
  const y = ytmPct / 100 / k;
  const price = bondPrice(face, c, y, n);
  // Macaulay duration: present value weighted time of each payment, in years.
  let weighted = 0;
  for (let t = 1; t <= n; t += 1) weighted += (t * (c + (t === n ? face : 0))) / (1 + y) ** t;
  const macaulay = weighted / price / k;
  const modified = macaulay / (1 + y);
  const diff = price - face;
  const rows = [-2, -1, -0.5, 0, 0.5, 1, 2].map((d) => ytmPct + d).filter((r) => r >= 0 && r <= 50).map((r) => {
    const p = bondPrice(face, c, r / 100 / k, n);
    return { ytm: r, price: m2(p), pctOfFace: m2((p / face) * 100) };
  });
  return {
    values: {
      price: m2(price),
      pctOfFace: m2((price / face) * 100),
      standing: Math.abs(diff) < 0.005 ? 'At par: the coupon rate equals the yield' : diff > 0 ? 'At a premium: the coupon rate is above the yield' : 'At a discount: the coupon rate is below the yield',
      premium: m2(diff),
      couponPayment: m2(c),
      payments: n,
      totalCoupons: m2(c * n),
      pvCoupons: m2(price - face * (1 + y) ** -n),
      pvFace: m2(face * (1 + y) ** -n),
      currentYieldPct: price > 0 ? r4((c * k * 100) / price) : null,
      macaulay: r4(macaulay),
      modified: r4(modified),
      rows,
    },
    assumptions: [
      'The price is the present value of every coupon and of the face value, discounted at the yield to maturity divided by the payments a year.',
      'It is the price on a coupon date (no accrued interest); between coupon dates the clean price differs slightly.',
    ],
  };
}

// ---- Cap rate ---------------------------------------------------------------------------

export function bzCapRate({ find = 'rate', noi, value, ratePct }) {
  pick(find, ['rate', 'value', 'noi'], 'find');
  let N; let V; let R;
  if (find === 'rate') {
    N = need(noi, 'noi', { min: -BZ_MONEY_MAX, max: BZ_MONEY_MAX });
    V = need(value, 'value', { exclusiveMin: 0, max: BZ_MONEY_MAX });
    R = (N / V) * 100;
  } else if (find === 'value') {
    N = need(noi, 'noi', { exclusiveMin: 0, max: BZ_MONEY_MAX });
    R = need(ratePct, 'ratePct', { exclusiveMin: 0, max: BZ_RATE_MAX });
    V = N / (R / 100);
  } else {
    V = need(value, 'value', { exclusiveMin: 0, max: BZ_MONEY_MAX });
    R = need(ratePct, 'ratePct', { min: 0, max: BZ_RATE_MAX });
    N = (V * R) / 100;
  }
  const rows = (R > 0 ? [-1, -0.5, 0, 0.5, 1].map((d) => R + d).filter((r) => r > 0) : []).map((r) => ({ ratePct: r4(r), value: m2(N / (r / 100)) }));
  return {
    values: {
      headline: find === 'rate' ? r4(R) : find === 'value' ? m2(V) : m2(N),
      ratePct: r4(R), value: m2(V), noi: m2(N), noiMonthly: m2(N / 12),
      multiple: R > 0 ? r4(100 / R) : null,
      rows,
    },
    assumptions: ['Cap rate = net operating income for one year / property value. NOI is before mortgage payments, income tax and depreciation.'],
  };
}

// ---- Gross rent multiplier --------------------------------------------------------------------

export function bzGrm({ find = 'grm', price, annualRent, grm }) {
  pick(find, ['grm', 'price', 'rent'], 'find');
  let P; let R; let G;
  if (find === 'grm') {
    P = need(price, 'price', { exclusiveMin: 0, max: BZ_MONEY_MAX });
    R = need(annualRent, 'annualRent', { exclusiveMin: 0, max: BZ_MONEY_MAX });
    G = P / R;
  } else if (find === 'price') {
    R = need(annualRent, 'annualRent', { exclusiveMin: 0, max: BZ_MONEY_MAX });
    G = need(grm, 'grm', { exclusiveMin: 0, max: 1000 });
    P = G * R;
  } else {
    P = need(price, 'price', { exclusiveMin: 0, max: BZ_MONEY_MAX });
    G = need(grm, 'grm', { exclusiveMin: 0, max: 1000 });
    R = P / G;
  }
  return {
    values: {
      headline: find === 'grm' ? r4(G) : find === 'price' ? m2(P) : m2(R),
      grm: r4(G), monthlyGrm: r4(G * 12), price: m2(P), annualRent: m2(R), monthlyRent: m2(R / 12),
      grossYieldPct: r4(100 / G),
      rows: [0.8, 0.9, 1, 1.1, 1.2].map((f) => ({ grm: r4(G * f), price: m2(G * f * R) })),
    },
    assumptions: ['GRM = price / gross rent for one year, before vacancy and running costs. Some markets quote it on monthly rent: that figure is 12 times larger.'],
  };
}

// ---- Loan to value ---------------------------------------------------------------------------

export function bzLtv({ value, loan, loan2 = 0, targetPct = 80 }) {
  need(value, 'value', { exclusiveMin: 0, max: BZ_MONEY_MAX });
  need(loan, 'loan', { min: 0, max: BZ_MONEY_MAX });
  need(loan2, 'loan2', { min: 0, max: BZ_MONEY_MAX });
  need(targetPct, 'targetPct', { min: 1, max: 125 });
  const total = loan + loan2;
  const maxTotal = (value * targetPct) / 100;
  return {
    values: {
      ltvPct: r4((loan / value) * 100),
      cltvPct: r4((total / value) * 100),
      equity: m2(value - total),
      equityPct: r4(((value - total) / value) * 100),
      maxLoan: m2(maxTotal),
      room: m2(maxTotal - total),
      rows: [50, 60, 70, 75, 80, 85, 90, 95, 100].map((p) => ({ ltvPct: p, loan: m2((value * p) / 100), equity: m2(value - (value * p) / 100) })),
    },
    assumptions: ['LTV = first loan / property value; combined LTV (CLTV) adds every other loan secured on the property. The value is the appraised value or the price, whichever the lender uses.'],
  };
}

// ---- Net effective rent ----------------------------------------------------------------------

export function bzNetEffectiveRent({ rent, termMonths, freeMonths = 0, otherConcessions = 0 }) {
  need(rent, 'rent', { exclusiveMin: 0, max: BZ_MONEY_MAX });
  need(termMonths, 'termMonths', { min: 1, max: 600, int: true });
  need(freeMonths, 'freeMonths', { min: 0, max: 600 });
  need(otherConcessions, 'otherConcessions', { min: 0, max: BZ_MONEY_MAX });
  if (freeMonths > termMonths) throw err('above_max', 'freeMonths');
  const gross = rent * termMonths;
  const concessions = rent * freeMonths + otherConcessions;
  if (concessions > gross) throw err('above_max', 'otherConcessions');
  const net = gross - concessions;
  return {
    values: {
      netMonthly: m2(net / termMonths),
      netYearly: m2((net / termMonths) * 12),
      gross: m2(gross), concessions: m2(concessions), net: m2(net),
      discountPct: r4((concessions / gross) * 100),
      saving: m2(rent - net / termMonths),
    },
    assumptions: ['Net effective rent spreads the concessions evenly over the whole term: (rent x months - concessions) / months. The rent you actually pay each month is still the face rent outside the free months.'],
  };
}

// ---- Real estate commission ---------------------------------------------------------------------

export function bzCommission({ price, ratePct, listingSharePct = 50, agentSplitPct = 100, flatFee = 0 }) {
  need(price, 'price', { exclusiveMin: 0, max: BZ_MONEY_MAX });
  need(ratePct, 'ratePct', { min: 0, max: 20 });
  need(listingSharePct, 'listingSharePct', { min: 0, max: 100 });
  need(agentSplitPct, 'agentSplitPct', { min: 0, max: 100 });
  need(flatFee, 'flatFee', { min: 0, max: BZ_MONEY_MAX });
  const commission = (price * ratePct) / 100 + flatFee;
  const listing = (commission * listingSharePct) / 100;
  const buyer = commission - listing;
  return {
    values: {
      commission: m2(commission),
      effectivePct: r4((commission / price) * 100),
      listingSide: m2(listing),
      buyerSide: m2(buyer),
      listingAgent: m2((listing * agentSplitPct) / 100),
      listingBroker: m2(listing - (listing * agentSplitPct) / 100),
      sellerNet: m2(price - commission),
      rows: [1, 2, 3, 4, 5, 6].map((r) => ({ ratePct: r, commission: m2((price * r) / 100 + flatFee), sellerNet: m2(price - (price * r) / 100 - flatFee) })),
    },
    assumptions: ['Commission = sale price x rate, plus any flat fee. The rate, the split between the two sides and the agent split are what your agreement says; nothing here is a standard rate.'],
  };
}

// ---- Stock profit ---------------------------------------------------------------------------

export function bzStockProfit({ shares, buyPrice, sellPrice, buyFee = 0, sellFee = 0 }) {
  need(shares, 'shares', { exclusiveMin: 0, max: 1e10 });
  need(buyPrice, 'buyPrice', { exclusiveMin: 0, max: 1e9 });
  need(sellPrice, 'sellPrice', { min: 0, max: 1e9 });
  need(buyFee, 'buyFee', { min: 0, max: BZ_MONEY_MAX });
  need(sellFee, 'sellFee', { min: 0, max: BZ_MONEY_MAX });
  const cost = shares * buyPrice + buyFee;
  const proceeds = shares * sellPrice - sellFee;
  const profit = proceeds - cost;
  return {
    values: {
      profit: m2(profit),
      returnPct: r4((profit / cost) * 100),
      cost: m2(cost), proceeds: m2(proceeds),
      perShare: m2(profit / shares),
      breakEven: r4((cost + sellFee) / shares),
      priceChangePct: r4(((sellPrice - buyPrice) / buyPrice) * 100),
      fees: m2(buyFee + sellFee),
    },
    assumptions: ['Profit = shares x sell price - sell fee - (shares x buy price + buy fee). Dividends, taxes and currency changes are not included.'],
  };
}

// ---- Stock average cost ------------------------------------------------------------------------

export function bzStockAverage({ lots, currentPrice = 0 }) {
  if (!Array.isArray(lots) || lots.length < 1) throw err('invalid_list', 'lots');
  need(currentPrice, 'currentPrice', { min: 0, max: 1e9 });
  let shares = 0; let cost = 0;
  const rows = lots.map((l, i) => {
    need(l.shares, `lots.${i}.shares`, { exclusiveMin: 0, max: 1e10 });
    need(l.price, `lots.${i}.price`, { min: 0, max: 1e9 });
    const fee = l.fee ?? 0;
    need(fee, `lots.${i}.fee`, { min: 0, max: BZ_MONEY_MAX });
    const c = l.shares * l.price + fee;
    shares += l.shares; cost += c;
    return { lot: i + 1, shares: r4(l.shares), price: r4(l.price), cost: m2(c), runningAverage: r4(cost / shares) };
  });
  const avg = cost / shares;
  const value = currentPrice > 0 ? shares * currentPrice : null;
  return {
    values: {
      average: r4(avg),
      shares: r4(shares), cost: m2(cost), lots: lots.length,
      value: value === null ? null : m2(value),
      gain: value === null ? null : m2(value - cost),
      gainPct: value === null ? null : r4(((value - cost) / cost) * 100),
      rows,
    },
    assumptions: ['Average cost = (sum of shares x price + fees) / total shares. Sales are not subtracted: enter only the lots you still hold.'],
  };
}

// ---- PVIFA and the other interest factors --------------------------------------------------------

const pvifa = (r, n) => (r === 0 ? n : (1 - (1 + r) ** -n) / r);
const fvifa = (r, n) => (r === 0 ? n : ((1 + r) ** n - 1) / r);

export function bzPvifa({ ratePct, periods, timing = 'end', payment = 0 }) {
  need(ratePct, 'ratePct', { min: 0, max: 50 });
  need(periods, 'periods', { min: 1, max: 600, int: true });
  pick(timing, ['end', 'begin'], 'timing');
  need(payment, 'payment', { min: 0, max: BZ_MONEY_MAX });
  const r = ratePct / 100;
  const due = timing === 'begin' ? 1 + r : 1;
  const a = pvifa(r, periods) * due;
  const s = fvifa(r, periods) * due;
  const rows = [-2, -1, 0, 1, 2].map((d) => ratePct + d).filter((x) => x >= 0).map((x) => ({
    ratePct: x,
    pvifa: r6(pvifa(x / 100, periods) * (timing === 'begin' ? 1 + x / 100 : 1)),
    fvifa: r6(fvifa(x / 100, periods) * (timing === 'begin' ? 1 + x / 100 : 1)),
  }));
  return {
    values: {
      pvifa: r6(a), fvifa: r6(s),
      pvif: r6((1 + r) ** -periods), fvif: r6((1 + r) ** periods),
      pv: payment > 0 ? m2(payment * a) : null,
      fv: payment > 0 ? m2(payment * s) : null,
      rows,
    },
    assumptions: ['PVIFA = (1 - (1 + r)^-n) / r for payments at the end of each period; payments at the start (an annuity due) multiply it by (1 + r). At r = 0 it is n.'],
  };
}

// ---- EBIT ---------------------------------------------------------------------------------

export function bzEbit({ revenue, cogs = 0, opex = 0, da = 0, interest = 0, tax = 0, otherIncome = 0 }) {
  need(revenue, 'revenue', { min: 0, max: BZ_MONEY_MAX });
  for (const [k, v] of Object.entries({ cogs, opex, da, interest, tax })) need(v, k, { min: 0, max: BZ_MONEY_MAX });
  need(otherIncome, 'otherIncome', { min: -BZ_MONEY_MAX, max: BZ_MONEY_MAX });
  const gross = revenue - cogs;
  const ebitda = gross - opex;
  const ebit = ebitda - da;
  const ebt = ebit + otherIncome - interest;
  const net = ebt - tax;
  const pct = (x) => (revenue > 0 ? r4((x / revenue) * 100) : null);
  return {
    values: {
      ebit: m2(ebit), ebitda: m2(ebitda), gross: m2(gross), ebt: m2(ebt), net: m2(net),
      ebitMarginPct: pct(ebit), ebitdaMarginPct: pct(ebitda), grossMarginPct: pct(gross), netMarginPct: pct(net),
      check: `Net income ${num(net)} + interest ${num(interest)} + tax ${num(tax)} - other income ${num(otherIncome)} = EBIT ${num(net + interest + tax - otherIncome)}`,
    },
    assumptions: ['EBIT = revenue - cost of goods sold - operating expenses - depreciation and amortization; interest, income tax and non operating income are left out. EBITDA adds back depreciation and amortization.'],
  };
}

// ---- Financial ratios -----------------------------------------------------------------------------

export function bzRatios(i) {
  const keys = ['currentAssets', 'inventory', 'cash', 'currentLiabilities', 'totalAssets', 'totalLiabilities', 'revenue', 'cogs', 'ebit', 'interest'];
  for (const k of keys) need(i[k], k, { min: 0, max: BZ_MONEY_MAX });
  need(i.netIncome, 'netIncome', { min: -BZ_MONEY_MAX, max: BZ_MONEY_MAX });
  if (i.inventory > i.currentAssets) throw err('above_max', 'inventory');
  if (i.cash > i.currentAssets) throw err('above_max', 'cash');
  if (i.currentAssets > i.totalAssets) throw err('above_max', 'currentAssets');
  const q = (a, b) => (b > 0 ? r4(a / b) : null);
  const p = (a, b) => (b > 0 ? r4((a / b) * 100) : null);
  const equity = i.totalAssets - i.totalLiabilities;
  return {
    values: {
      currentRatio: q(i.currentAssets, i.currentLiabilities),
      quickRatio: q(i.currentAssets - i.inventory, i.currentLiabilities),
      cashRatio: q(i.cash, i.currentLiabilities),
      workingCapital: m2(i.currentAssets - i.currentLiabilities),
      equity: m2(equity),
      debtToEquity: q(i.totalLiabilities, equity),
      debtRatioPct: p(i.totalLiabilities, i.totalAssets),
      equityMultiplier: q(i.totalAssets, equity),
      interestCoverage: q(i.ebit, i.interest),
      grossMarginPct: p(i.revenue - i.cogs, i.revenue),
      operatingMarginPct: p(i.ebit, i.revenue),
      netMarginPct: p(i.netIncome, i.revenue),
      roaPct: p(i.netIncome, i.totalAssets),
      roePct: p(i.netIncome, equity),
      assetTurnover: q(i.revenue, i.totalAssets),
      inventoryTurnover: q(i.cogs, i.inventory),
    },
    assumptions: [
      'Ratios use the figures as entered, for one period; analysts often use average balance sheet figures for ROA, ROE and turnover.',
      'A ratio whose denominator is zero or negative (no current liabilities, no interest, negative equity) is left blank.',
    ],
  };
}

// ---- GDP (expenditure approach) ---------------------------------------------------------------------

export function bzGdp({ consumption, investment, government, exports, imports, population = 0 }) {
  for (const [k, v] of Object.entries({ consumption, government, exports, imports })) need(v, k, { min: 0, max: 1e15 });
  need(investment, 'investment', { min: -1e15, max: 1e15 });
  need(population, 'population', { min: 0, max: 1e10 });
  const nx = exports - imports;
  const gdp = consumption + investment + government + nx;
  const share = (x) => (gdp > 0 ? r4((x / gdp) * 100) : null);
  return {
    values: {
      gdp: m2(gdp), netExports: m2(nx),
      consumptionPct: share(consumption), investmentPct: share(investment), governmentPct: share(government), netExportsPct: share(nx),
      tradePct: share(exports + imports),
      perCapita: population > 0 ? m2(gdp / population) : null,
      rows: [
        { part: 'Consumption (C)', amount: m2(consumption), sharePct: share(consumption) },
        { part: 'Investment (I)', amount: m2(investment), sharePct: share(investment) },
        { part: 'Government purchases (G)', amount: m2(government), sharePct: share(government) },
        { part: 'Exports (X)', amount: m2(exports), sharePct: share(exports) },
        { part: 'Imports (M), subtracted', amount: m2(-imports), sharePct: share(-imports) },
      ],
    },
    assumptions: ['GDP = C + I + G + (X - M), with every figure for the same period, in the same currency and the same unit (for example billions).'],
  };
}

// ---- WACC ---------------------------------------------------------------------------------------

export function bzWacc({ equity, debt, preferred = 0, costEquityPct, costDebtPct, costPreferredPct = 0, taxPct }) {
  need(equity, 'equity', { min: 0, max: BZ_MONEY_MAX });
  need(debt, 'debt', { min: 0, max: BZ_MONEY_MAX });
  need(preferred, 'preferred', { min: 0, max: BZ_MONEY_MAX });
  need(costEquityPct, 'costEquityPct', { min: 0, max: 100 });
  need(costDebtPct, 'costDebtPct', { min: 0, max: 100 });
  need(costPreferredPct, 'costPreferredPct', { min: 0, max: 100 });
  need(taxPct, 'taxPct', { min: 0, max: 100 });
  const V = equity + debt + preferred;
  if (V <= 0) throw err('division_by_zero', 'equity');
  const we = equity / V; const wd = debt / V; const wp = preferred / V;
  const afterTaxDebt = costDebtPct * (1 - taxPct / 100);
  const parts = { e: we * costEquityPct, d: wd * afterTaxDebt, p: wp * costPreferredPct };
  const wacc = parts.e + parts.d + parts.p;
  return {
    values: {
      waccPct: r4(wacc),
      weightEquityPct: r4(we * 100), weightDebtPct: r4(wd * 100), weightPreferredPct: r4(wp * 100),
      afterTaxDebtPct: r4(afterTaxDebt),
      equityPartPct: r4(parts.e), debtPartPct: r4(parts.d), preferredPartPct: r4(parts.p),
      total: m2(V),
      taxShieldPct: r4(wd * costDebtPct * (taxPct / 100)),
    },
    assumptions: ['WACC = E/V x Re + D/V x Rd x (1 - T) + P/V x Rp, with market values where you have them. Interest is assumed tax deductible at the rate T.'],
  };
}

// ---- Moving averages ---------------------------------------------------------------------------------

export function bzMovingAverage({ numbers, window = 3 }) {
  const xs = gsParseNumbers(numbers, 'numbers', 2);
  need(window, 'window', { min: 2, max: 200, int: true });
  if (window > xs.length) throw err('above_max', 'window');
  const alpha = 2 / (window + 1);
  const sma = []; const ema = [];
  let sum = 0;
  for (let i = 0; i < xs.length; i += 1) {
    sum += xs[i];
    if (i >= window) sum -= xs[i - window];
    sma.push(i >= window - 1 ? sum / window : null);
    // The EMA starts at the first full window with the SMA as its seed.
    if (i < window - 1) ema.push(null);
    else if (i === window - 1) ema.push(sum / window);
    else ema.push(alpha * xs[i] + (1 - alpha) * ema[i - 1]);
  }
  const last = xs.length - 1;
  const sig = (x) => (x === null ? '' : maSig(x, 8));
  const trend = sma[last] === null ? null : xs[last] > sma[last] ? 'The last value is above its moving average' : xs[last] < sma[last] ? 'The last value is below its moving average' : 'The last value equals its moving average';
  return {
    values: {
      sma: r6(sma[last]), ema: r6(ema[last]),
      count: xs.length, averages: xs.length - window + 1, alpha: r6(alpha),
      latest: r6(xs[last]),
      trend,
      rows: xs.map((x, i) => ({ n: i + 1, value: sig(x), sma: sig(sma[i]), ema: sig(ema[i]) })),
      // The chart's rows: the same series as numbers, rounded as the figures
      // above (no average before the n-th value).
      points: xs.map((x, i) => ({ n: i + 1, value: r6(x), sma: sma[i] === null ? null : r6(sma[i]), ema: ema[i] === null ? null : r6(ema[i]) })),
    },
    assumptions: [
      `Simple moving average: the mean of the last ${window} values. Exponential moving average: smoothing factor 2 / (${window} + 1) = ${maSig(alpha, 6)}, started from the first simple average.`,
    ],
  };
}

// ---- Price elasticity of demand (midpoint method) ------------------------------------------------------

export function bzElasticity({ p1, p2, q1, q2 }) {
  need(p1, 'p1', { exclusiveMin: 0, max: 1e12 });
  need(p2, 'p2', { exclusiveMin: 0, max: 1e12 });
  need(q1, 'q1', { min: 0, max: 1e15 });
  need(q2, 'q2', { min: 0, max: 1e15 });
  if (p1 === p2) throw err('division_by_zero', 'p2');
  if (q1 + q2 === 0) throw err('division_by_zero', 'q2');
  const dq = ((q2 - q1) / ((q1 + q2) / 2)) * 100;
  const dp = ((p2 - p1) / ((p1 + p2) / 2)) * 100;
  const e = dq / dp;
  const a = Math.abs(e);
  const kind = a === 0 ? 'Perfectly inelastic: the quantity does not change'
    : Math.abs(a - 1) < 1e-9 ? 'Unit elastic: the quantity changes by the same percentage as the price'
      : a > 1 ? 'Elastic: the quantity changes by a larger percentage than the price'
        : 'Inelastic: the quantity changes by a smaller percentage than the price';
  const r1 = p1 * q1; const r2 = p2 * q2;
  return {
    values: {
      elasticity: r4(e), absolute: r4(a), kind,
      qChangePct: r4(dq), pChangePct: r4(dp),
      revenue1: r4(r1), revenue2: r4(r2),
      revenueEffect: r2 > r1 ? 'Total revenue rises' : r2 < r1 ? 'Total revenue falls' : 'Total revenue stays the same',
      working: `(${num(q2 - q1, 4)} / ${num((q1 + q2) / 2, 4)}) / (${num(p2 - p1, 4)} / ${num((p1 + p2) / 2, 4)}) = ${num(dq, 4)}% / ${num(dp, 4)}% = ${num(e, 4)}`,
    },
    assumptions: ['Midpoint (arc) method: each change is divided by the average of the start and end values, so the answer is the same whichever way the price moves.'],
  };
}

// =====================================================================================
// Sports
// =====================================================================================

const dot3 = (x) => {
  const s = x.toFixed(3);
  return s.startsWith('0.') ? s.slice(1) : s;
};

export function bzWinningPct({ wins, losses, ties = 0, tieMode = 'half', leaderWins = 0, leaderLosses = 0 }) {
  need(wins, 'wins', { min: 0, max: 100000, int: true });
  need(losses, 'losses', { min: 0, max: 100000, int: true });
  need(ties, 'ties', { min: 0, max: 100000, int: true });
  pick(tieMode, ['half', 'ignore'], 'tieMode');
  need(leaderWins, 'leaderWins', { min: 0, max: 100000, int: true });
  need(leaderLosses, 'leaderLosses', { min: 0, max: 100000, int: true });
  const games = wins + losses + ties;
  const counted = tieMode === 'half' ? games : wins + losses;
  if (counted === 0) throw err('division_by_zero', 'wins');
  const won = wins + (tieMode === 'half' ? ties / 2 : 0);
  const pct = won / counted;
  const hasLeader = leaderWins + leaderLosses > 0;
  // Each win in a row adds a game too: the smallest k with (won + k) / (counted + k) >= 0.6,
  // k >= (0.6 x counted - won) / 0.4, written in halves so the division is exact.
  const winsFor600 = Math.max(0, Math.ceil((3 * counted - 5 * won) / 2));
  return {
    values: {
      pct: r6(pct * 100), decimal: dot3(pct), games,
      record: `${wins}-${losses}${ties ? `-${ties}` : ''}`,
      gamesBehind: hasLeader ? round((leaderWins - wins + losses - leaderLosses) / 2, 1) : null,
      winsFor600,
    },
    assumptions: [tieMode === 'half' ? 'A tie counts as half a win and half a loss.' : 'Ties are left out: the percentage is wins / (wins + losses).'],
  };
}

export function bzBatting({ atBats, hits, doubles = 0, triples = 0, homeRuns = 0, walks = 0, hitByPitch = 0, sacFlies = 0 }) {
  need(atBats, 'atBats', { min: 1, max: 100000, int: true });
  need(hits, 'hits', { min: 0, max: 100000, int: true });
  for (const [k, v] of Object.entries({ doubles, triples, homeRuns, walks, hitByPitch, sacFlies })) need(v, k, { min: 0, max: 100000, int: true });
  if (hits > atBats) throw err('above_max', 'hits');
  if (doubles + triples + homeRuns > hits) throw err('above_max', 'homeRuns');
  const singles = hits - doubles - triples - homeRuns;
  const tb = singles + 2 * doubles + 3 * triples + 4 * homeRuns;
  const avg = hits / atBats;
  const obpDen = atBats + walks + hitByPitch + sacFlies;
  const obp = (hits + walks + hitByPitch) / obpDen;
  const slg = tb / atBats;
  return {
    values: {
      avg: r6(avg), avgText: dot3(avg), obp: r6(obp), obpText: dot3(obp), slg: r6(slg), slgText: dot3(slg),
      ops: r6(obp + slg), opsText: dot3(obp + slg), iso: r6(slg - avg),
      totalBases: tb, singles, plateAppearances: obpDen,
    },
    assumptions: ['AVG = H / AB; OBP = (H + BB + HBP) / (AB + BB + HBP + SF); SLG = total bases / AB; OPS = OBP + SLG. Plate appearances here leave out sacrifice bunts and catcher interference.'],
  };
}

// ---- Cycling power ---------------------------------------------------------------------------------

const G0 = 9.80665; // standard acceleration of gravity (CODATA, exact)
function cyclePower(v, { mass, grade, wind, crr, cda, rho }) {
  const th = Math.atan(grade / 100);
  const va = v + wind;
  const rolling = v * mass * G0 * crr * Math.cos(th);
  const gravity = v * mass * G0 * Math.sin(th);
  const aero = v * 0.5 * rho * cda * va * Math.abs(va);
  return { rolling, gravity, aero, total: rolling + gravity + aero };
}

export function bzCyclingPower({ mode = 'power', speedKmh, powerW, riderKg, bikeKg, gradePct = 0, windKmh = 0, crr = 0.005, cda = 0.32, rho = 1.225, efficiencyPct = 97.7 }) {
  pick(mode, ['power', 'speed'], 'mode');
  need(riderKg, 'riderKg', { min: 20, max: 250 });
  need(bikeKg, 'bikeKg', { min: 3, max: 60 });
  need(gradePct, 'gradePct', { min: -20, max: 25 });
  need(windKmh, 'windKmh', { min: -60, max: 60 });
  need(crr, 'crr', { min: 0.001, max: 0.05 });
  need(cda, 'cda', { min: 0.1, max: 1.2 });
  need(rho, 'rho', { min: 0.6, max: 1.5 });
  need(efficiencyPct, 'efficiencyPct', { min: 80, max: 100 });
  const p = { mass: riderKg + bikeKg, grade: gradePct, wind: windKmh / 3.6, crr, cda, rho };
  const eff = efficiencyPct / 100;
  let v;
  if (mode === 'power') {
    need(speedKmh, 'speedKmh', { min: 1, max: 100 });
    v = speedKmh / 3.6;
  } else {
    need(powerW, 'powerW', { min: 1, max: 3000 });
    const target = powerW * eff;
    // The wheel power rises with speed past its lowest point; search above it.
    let lo = 0; let best = Infinity;
    for (let s = 0; s <= 40; s += 0.05) { const t = cyclePower(s, p).total; if (t < best) { best = t; lo = s; } }
    let hi = 40;
    if (cyclePower(hi, p).total < target) throw err('above_max', 'powerW');
    if (cyclePower(lo, p).total > target) { v = lo; } else {
      for (let k = 0; k < 100; k += 1) { const mid = (lo + hi) / 2; if (cyclePower(mid, p).total < target) lo = mid; else hi = mid; }
      v = (lo + hi) / 2;
    }
  }
  const c = cyclePower(v, p);
  const legs = c.total / eff;
  return {
    values: {
      headline: mode === 'power' ? round(Math.max(legs, 0), 1) : round(v * 3.6, 2),
      powerW: round(legs, 1), wPerKg: round(legs / riderKg, 2),
      speedKmh: round(v * 3.6, 2), speedMph: round((v * 3.6) / 1.609344, 2),
      rollingW: round(c.rolling, 1), gravityW: round(c.gravity, 1), aeroW: round(c.aero, 1),
      drivetrainW: round(legs - c.total, 1),
      kjPerHour: round((legs * 3600) / 1000, 0),
      rows: [-10, -5, 0, 5, 10].map((d) => v * 3.6 + d).filter((s) => s >= 1).map((s) => ({ speed: round(s, 1), power: round(cyclePower(s / 3.6, p).total / eff, 1) })),
    },
    assumptions: ['Steady riding: no acceleration, no braking. Rolling resistance, gravity on the slope and air drag on the speed through the air, divided by the drivetrain efficiency.'],
  };
}

// =====================================================================================
// Kitchen and pets
// =====================================================================================

const CUP_ML = 236.5882365; // US cup, NIST SP 811

export function bzCookedRice({ mode = 'people', people = 4, cookedPerPerson = 1, dryCups = 1, yieldRatio = 3, waterRatio = 2 }) {
  pick(mode, ['people', 'dry'], 'mode');
  need(yieldRatio, 'yieldRatio', { min: 1, max: 6 });
  need(waterRatio, 'waterRatio', { min: 0.5, max: 6 });
  let dry; let cooked;
  if (mode === 'people') {
    need(people, 'people', { min: 1, max: 1000, int: true });
    need(cookedPerPerson, 'cookedPerPerson', { min: 0.25, max: 4 });
    cooked = people * cookedPerPerson;
    dry = cooked / yieldRatio;
  } else {
    need(dryCups, 'dryCups', { min: 0.25, max: 200 });
    dry = dryCups;
    cooked = dry * yieldRatio;
  }
  const water = dry * waterRatio;
  return {
    values: {
      headline: mode === 'people' ? round(dry, 2) : round(cooked, 2),
      dryCups: round(dry, 2), cookedCups: round(cooked, 2), waterCups: round(water, 2),
      dryMl: round(dry * CUP_ML, 0), cookedMl: round(cooked * CUP_ML, 0), waterMl: round(water * CUP_ML, 0),
      halfCupServings: Math.floor(cooked * 2 + 1e-9),
    },
    assumptions: [`1 cup of dry rice gives ${num(yieldRatio)} cups cooked with ${num(waterRatio)} cups of water; a US cup is 236.6 ml.`],
  };
}

export const BZ_TURKEY = { whole: 1, breast: 0.75, boneless: 0.5 };
export function bzTurkey({ guests, kind = 'whole', perPersonLb, leftoversPct = 0 }) {
  need(guests, 'guests', { min: 1, max: 200, int: true });
  pick(kind, Object.keys(BZ_TURKEY), 'kind');
  const per = perPersonLb ?? BZ_TURKEY[kind];
  need(per, 'perPersonLb', { min: 0.25, max: 3 });
  need(leftoversPct, 'leftoversPct', { min: 0, max: 200 });
  const lb = guests * per * (1 + leftoversPct / 100);
  const kg = lb * 0.45359237;
  const fridgeDays = Math.ceil(lb / 4); // 24 hours for each 4 to 5 pounds: count 4
  return {
    values: {
      lb: { n: round(lb, 1), u: 'lb' }, kg: { n: round(kg, 2), u: 'kg' },
      fridgeDays,
      fridgeDaysShort: Math.ceil(lb / 5),
      coldWaterHours: round((lb * 30) / 60, 1),
    },
    assumptions: ['Thawing: about 24 hours in the refrigerator for every 4 to 5 pounds, or about 30 minutes a pound in cold water changed every 30 minutes, then cook at once.'],
  };
}

// Canine gestation: days to whelping from each reference point, with the range.
export const BZ_WHELP = { mating: [63, 57, 72], ovulation: [63, 62, 64], lh: [65, 64, 66], diestrus: [57, 56, 58] };
export function bzDogPregnancy({ date, basis = 'mating', today }) {
  isoDate(date, 'date');
  isoDate(today, 'today');
  pick(basis, Object.keys(BZ_WHELP), 'basis');
  const [mid, lo, hi] = BZ_WHELP[basis];
  const elapsed = dayOf(today) - dayOf(date);
  if (elapsed < 0) throw err('end_before_start', 'date');
  const due = addDaysIso(date, mid);
  const toGo = dayOf(due) - dayOf(today);
  return {
    values: {
      due, from: addDaysIso(date, lo), to: addDaysIso(date, hi),
      elapsed,
      weeksDays: [Math.floor(elapsed / 7), elapsed % 7],
      toGo: Math.max(toGo, 0),
      status: dayOf(today) > dayOf(addDaysIso(date, hi)) ? 'Past the end of the usual range: call your vet' : dayOf(today) >= dayOf(addDaysIso(date, lo)) ? 'Inside the usual whelping range' : 'Before the usual whelping range',
      rows: [lo, mid, hi].map((d) => ({ day: d, date: addDaysIso(date, d) })),
    },
    assumptions: ['Whelping is counted from the date entered: 63 days after ovulation on average; from a mating the range is wider because sperm can live for days and ovulation timing varies.'],
  };
}

// Resting energy requirement and the life stage factors of the Ohio State
// University basic calorie calculator: [low, high].
export const BZ_DOG_FACTORS = {
  neutered: [1.6, 1.6], intact: [1.8, 1.8], inactive: [1.2, 1.4], loss: [1.0, 1.0], gain: [1.2, 1.8],
  working: [2.0, 5.0], puppyYoung: [3.0, 3.0], puppyOld: [2.0, 2.0],
};
export const bzRer = (kg) => 70 * kg ** 0.75;

export const BZ_DOG_STAGE_NAMES = {
  neutered: 'Neutered or spayed adult', intact: 'Intact adult', inactive: 'Inactive or prone to weight gain', loss: 'Weight loss',
  gain: 'Weight gain', working: 'Active or working dog', puppyYoung: 'Puppy up to 4 months', puppyOld: 'Puppy from 4 months to adult',
};

export function bzDogCalories({ weight, unit = 'kg', stage = 'neutered', kcalPerCup = 0 }) {
  pick(unit, ['kg', 'lb'], 'unit');
  need(weight, 'weight', { min: 0.5, max: 220 });
  pick(stage, Object.keys(BZ_DOG_FACTORS), 'stage');
  need(kcalPerCup, 'kcalPerCup', { min: 0, max: 1000 });
  const kg = unit === 'kg' ? weight : weight * 0.45359237;
  const rer = bzRer(kg);
  const [lo, hi] = BZ_DOG_FACTORS[stage];
  const mid = (lo + hi) / 2;
  return {
    values: {
      kcal: round(rer * mid, 0), low: round(rer * lo, 0), high: round(rer * hi, 0),
      rer: round(rer, 0), factor: lo === hi ? `${num(lo, 1)} x RER` : `${num(lo, 1)} to ${num(hi, 1)} x RER (middle ${num(mid, 2)})`,
      kg: round(kg, 2),
      cups: kcalPerCup > 0 ? round((rer * mid) / kcalPerCup, 2) : null,
      rows: Object.entries(BZ_DOG_FACTORS).map(([k, [a, b]]) => ({ stage: BZ_DOG_STAGE_NAMES[k], kcal: round(rer * ((a + b) / 2), 0) })),
    },
    assumptions: ['RER = 70 x (body weight in kg)^0.75; daily needs = RER x a life stage factor. A general starting point: adjust to keep your dog at a healthy body condition, with your vet.'],
  };
}

export function bzDogWater({ weight, unit = 'kg', stage = 'neutered' }) {
  pick(unit, ['kg', 'lb'], 'unit');
  need(weight, 'weight', { min: 0.5, max: 220 });
  pick(stage, Object.keys(BZ_DOG_FACTORS), 'stage');
  const kg = unit === 'kg' ? weight : weight * 0.45359237;
  const [lo, hi] = BZ_DOG_FACTORS[stage];
  const ml = bzRer(kg) * ((lo + hi) / 2); // about 1 ml of water per kcal of energy needs
  return {
    values: {
      ml: round(ml, 0), litres: round(ml / 1000, 2), cups: round(ml / CUP_ML, 1), flOz: round(ml / 29.5735295625, 1),
      mlPerKg: round(ml / kg, 1), limitMl: round(kg * 100, 0), kg: round(kg, 2),
    },
    assumptions: ['About 1 ml of water a day for each kcal of daily energy needs, from food and bowl together; wet food supplies part of it. Heat, exercise and nursing raise it.'],
  };
}

// =====================================================================================
// Everyday
// =====================================================================================

// ---- Paper weight: gsm and US basis weight -------------------------------------------------------

// Basis sheet sizes in inches of a 500 sheet ream, by paper grade.
export const BZ_PAPER = {
  bond: ['Bond, writing, ledger', 17, 22], text: ['Text, book, offset', 25, 38], cover: ['Cover', 20, 26],
  bristol: ['Bristol', 22.5, 28.5], index: ['Index', 25.5, 30.5], tag: ['Tag', 24, 36], newsprint: ['Newsprint', 24, 36],
};
const IN2_M2 = 0.00064516;
const LB_G = 453.59237;
// grams per square metre for 1 lb of basis weight.
export const bzGsmPerLb = (grade) => LB_G / (500 * BZ_PAPER[grade][1] * BZ_PAPER[grade][2] * IN2_M2);
export const BZ_SHEETS = { a4: [0.21, 0.297], letter: [8.5 * 0.0254, 11 * 0.0254], legal: [8.5 * 0.0254, 14 * 0.0254], a3: [0.297, 0.42], tabloid: [11 * 0.0254, 17 * 0.0254], a5: [0.148, 0.21] };

export function bzPaperWeight({ value, from = 'bond', sheet = 'letter', sheets = 500 }) {
  need(value, 'value', { exclusiveMin: 0, max: 2000 });
  pick(from, ['gsm', ...Object.keys(BZ_PAPER)], 'from');
  pick(sheet, Object.keys(BZ_SHEETS), 'sheet');
  need(sheets, 'sheets', { min: 1, max: 100000, int: true });
  const gsm = from === 'gsm' ? value : value * bzGsmPerLb(from);
  const out = { gsm: { n: round(gsm, 1), u: 'g/m²' } };
  for (const g of Object.keys(BZ_PAPER)) out[g] = { n: round(gsm / bzGsmPerLb(g), 1), u: 'lb' };
  const [w, h] = BZ_SHEETS[sheet];
  const sheetG = gsm * w * h;
  return {
    values: {
      headline: from === 'gsm' ? out.bond : out.gsm,
      ...out,
      sheetG: round(sheetG, 2), totalKg: round((sheetG * sheets) / 1000, 3), totalLb: round((sheetG * sheets) / LB_G, 2),
    },
    assumptions: ['Basis weight is the weight in pounds of 500 sheets of the grade’s basis size; grams per square metre is the weight of one square metre of one sheet. The two are linked by exact unit factors.'],
  };
}

// ---- US cash weight -----------------------------------------------------------------------------------

// Federal Reserve: a strap of 100 notes weighs 3.52 ounces. US Mint coin specifications.
export const BZ_NOTE_G = (3.52 * 28.349523125) / 100;
export const BZ_COINS = { cent: [0.01, 2.5], nickel: [0.05, 5.0], dime: [0.1, 2.268], quarter: [0.25, 5.67], half: [0.5, 11.34], dollarCoin: [1, 8.1] };
export const BZ_NOTES = ['1', '2', '5', '10', '20', '50', '100'];

export function bzMoneyWeight({ amount, piece = '100' }) {
  need(amount, 'amount', { exclusiveMin: 0, max: 1e10 });
  const isNote = BZ_NOTES.includes(piece);
  if (!isNote && !BZ_COINS[piece]) throw err('invalid_option', 'piece');
  const face = isNote ? Number(piece) : BZ_COINS[piece][0];
  const each = isNote ? BZ_NOTE_G : BZ_COINS[piece][1];
  const count = Math.floor(amount / face + 1e-9);
  const leftover = round(amount - count * face, 2);
  const g = count * each;
  return {
    values: {
      kg: { n: round(g / 1000, 3), u: 'kg' }, g: { n: round(g, 1), u: 'g' }, lb: { n: round(g / LB_G, 2), u: 'lb' }, oz: { n: round(g / 28.349523125, 1), u: 'oz' },
      count, leftover, eachG: round(each, 3),
      rows: BZ_NOTES.map((d) => ({ piece: `${d} dollar note${d === '1' ? '' : 's'}`, count: Math.floor(amount / Number(d) + 1e-9), kg: round((Math.floor(amount / Number(d) + 1e-9) * BZ_NOTE_G) / 1000, 3) })),
    },
    assumptions: [isNote ? 'Every US note weighs about 1 gram (0.998 g), whatever its denomination: the Federal Reserve gives 3.52 ounces for a strap of 100 notes.' : 'Coin weights are the US Mint specifications for circulating coins.'],
  };
}

// ---- Wheel offset ---------------------------------------------------------------------------------------

// The two wheels in cross-section (output.figure), to scale across the wheel
// and schematic in height: the current wheel above the new one, each from its
// inside edge (towards the suspension, on the left) to its outside edge,
// named at its inside end, against the hub mounting face, the reference line
// through both, with the rim centreline dashed and the offset beside it. Over
// the current wheel and under the new one, the distances from the hub face to
// each edge; between the wheels, thin lines carry the current edges down, and
// beside the edges, how far each moves, inwards (towards the suspension) or
// outwards.
function bzWheelFigure(e1, e2, inner1, outer1, inner2, outer2) {
  // Heights in proportion to the widest span, so that the rows and the gap
  // between them come out the same size on the page whatever the wheels.
  const E = Math.max(outer1, outer2, 0) - Math.min(-inner1, -inner2, 0);
  const H = 0.15 * E; const band = 0.32 * E; const yC = H + band;
  const mm = (n) => ({ value: { n, u: 'mm' }, format: 'qty' });
  const shapes = [{ type: 'line', from: [0, -H / 6], to: [0, yC + H * 1.17], style: 'accent' }];
  const labels = [{ at: [0, H + band * 0.8], dir: 'w', gap: 6, fixed: true, word: 'hubFace', style: 'accent', aria: false }];
  const row = (y0, inner, outer, et, style, word, up) => {
    shapes.push({ type: 'rect', at: [-inner, y0], w: inner + outer, h: H, style });
    shapes.push({ type: 'line', from: [-et, y0 - H / 8], to: [-et, y0 + H * 1.125], style: 'dashed' });
    const edge = up ? y0 + H : y0; const off = up ? 12 : -12;
    shapes.push({ type: 'dim', from: [-inner, edge], to: [0, edge], offset: off, label: mm(inner) });
    shapes.push({ type: 'dim', from: [0, edge], to: [outer, edge], offset: off, label: mm(outer) });
    labels.push({ at: [-inner, y0 + H / 2], dir: inner + outer >= 0.45 * E ? 'e' : 'w', gap: 6, fixed: true, word, style: 'strong', aria: false });
    const etAt = [-et, y0 + H / 2];
    labels.push({ at: etAt, dir: et >= 0 ? 'w' : 'e', gap: 4, text: 'ET', join: 'space', value: et, format: 'int', style: 'small', aria: false });
  };
  row(yC, inner1, outer1, e1, 'paper', 'current', true);
  row(0, inner2, outer2, e2, 'fill', 'new', false);
  shapes.push({ type: 'line', from: [-inner1, yC], to: [-inner1, 0], style: 'guide' });
  shapes.push({ type: 'line', from: [outer1, yC], to: [outer1, 0], style: 'guide' });
  const move = (d, outward) => {
    const w = Math.abs(d) < 0.05 ? 'unchanged' : (d > 0) === outward ? 'outwards' : 'inwards';
    return { word: w, join: 'line', ...(w === 'unchanged' ? {} : mm(round(Math.abs(d), 1))), aria: false };
  };
  labels.push({ at: [Math.max(-inner1, -inner2), H + band * 0.34], dir: 'e', gap: 6, fixed: true, ...move(inner2 - inner1, false) });
  labels.push({ at: [Math.max(outer1, outer2), H + band / 2], dir: 'e', gap: 6, fixed: true, ...move(outer2 - outer1, true) });
  return figure({
    shapes, labels, note: 'toScale',
    aria: [
      { word: 'inner1', ...mm(inner1) }, { word: 'outer1', ...mm(outer1) },
      { word: 'inner2', ...mm(inner2) }, { word: 'outer2', ...mm(outer2) },
      { word: 'innerChange', ...mm(round(inner2 - inner1, 1)) }, { word: 'outerChange', ...mm(round(outer2 - outer1, 1)) },
    ],
  });
}

export function bzWheelOffset({ width1, offset1, width2, offset2 }) {
  need(width1, 'width1', { min: 3, max: 16 });
  need(width2, 'width2', { min: 3, max: 16 });
  need(offset1, 'offset1', { min: -100, max: 100 });
  need(offset2, 'offset2', { min: -100, max: 100 });
  const half = (w) => (w * 25.4) / 2;
  const inner1 = half(width1) + offset1; const inner2 = half(width2) + offset2;
  const outer1 = half(width1) - offset1; const outer2 = half(width2) - offset2;
  return {
    values: {
      innerChange: round(inner2 - inner1, 1), outerChange: round(outer2 - outer1, 1),
      inner1: round(inner1, 1), inner2: round(inner2, 1), outer1: round(outer1, 1), outer2: round(outer2, 1),
      trackChange: round(2 * (outer2 - outer1), 1),
      widthChange: round((width2 - width1) * 25.4, 1),
      offsetChange: round(offset2 - offset1, 1),
      summary: `Inside edge ${inner2 - inner1 >= 0 ? `${num(inner2 - inner1, 1)} mm closer to the suspension` : `${num(inner1 - inner2, 1)} mm further from the suspension`}; outside edge ${outer2 - outer1 >= 0 ? `${num(outer2 - outer1, 1)} mm further out` : `${num(outer1 - outer2, 1)} mm further in`}`,
      figure: bzWheelFigure(offset1, offset2, round(inner1, 1), round(outer1, 1), round(inner2, 1), round(outer2, 1)),
    },
    assumptions: ['Widths are nominal rim widths; edges are measured at the rim width from the hub mounting face. A positive offset (ET) puts the mounting face outboard of the rim centreline.'],
  };
}

// ---- Age difference ---------------------------------------------------------------------------------------

export function bzAgeDifference({ birth1, birth2, today }) {
  isoDate(birth1, 'birth1'); isoDate(birth2, 'birth2'); isoDate(today, 'today');
  const d1 = dayOf(birth1); const d2 = dayOf(birth2);
  const older = d1 <= d2 ? 1 : 2;
  const [a, b] = d1 <= d2 ? [birth1, birth2] : [birth2, birth1];
  const days = Math.abs(d2 - d1);
  const ymd = bzYmd(a, b);
  const t = dayOf(today);
  const ageOlder = t >= dayOf(a) ? bzYmd(a, today) : null;
  const ageYounger = t >= dayOf(b) ? bzYmd(b, today) : null;
  // Twice as old: the younger person's age equals the difference.
  const twice = days > 0 ? addDaysIso(b, days) : null;
  return {
    values: {
      difference: ymd, days, weeks: [Math.floor(days / 7), days % 7],
      months: ymd[0] * 12 + ymd[1],
      years: round(days / 365.2425, 2),
      older: days === 0 ? 'Born on the same day' : `Person ${older} is older`,
      ageOlder: ageOlder || [0, 0, 0], ageYounger: ageYounger || [0, 0, 0],
      twiceDate: twice,
      ratio: t > dayOf(b) ? round((t - dayOf(a)) / (t - dayOf(b)), 3) : null,
    },
    assumptions: ['The difference is counted in calendar years, months and days from the earlier birth date to the later one.'],
  };
}

// ---- Long addition --------------------------------------------------------------------------------------

export function bzLongAddition({ numbers }) {
  if (typeof numbers !== 'string' || !numbers.trim()) throw err('required', 'numbers');
  const tokens = numbers.split(/[\s+;]+|,(?!\d{3}\b)/).map((s) => s.replace(/,/g, '')).filter(Boolean);
  if (tokens.length < 2) throw err('too_few_items', 'numbers');
  if (tokens.length > 12) throw err('too_many_items', 'numbers');
  const parsed = tokens.map((s) => {
    if (!/^(\d+)(\.\d+)?$|^\.\d+$/.test(s)) throw err('not_a_number', 'numbers');
    const [i, f = ''] = s.split('.');
    const ip = i.replace(/^0+(?=\d)/, '') || '0';
    if (ip.length > 18 || f.length > 10) throw err('above_max', 'numbers');
    return { i: ip, f };
  });
  const dp = Math.max(...parsed.map((p) => p.f.length));
  const ints = parsed.map((p) => BigInt(p.i + p.f.padEnd(dp, '0')));
  const width = Math.max(...ints.map((x) => x.toString().length));
  const digitsOf = (x) => x.toString().padStart(width, '0').split('').map(Number).reverse();
  const cols = ints.map(digitsOf);
  const place = (k) => {
    const p = k - dp;
    if (p < 0) return ['Tenths', 'Hundredths', 'Thousandths', 'Ten thousandths', 'Hundred thousandths', 'Millionths', 'Ten millionths', 'Hundred millionths', 'Billionths', 'Ten billionths'][-p - 1];
    return ['Ones', 'Tens', 'Hundreds', 'Thousands', 'Ten thousands', 'Hundred thousands', 'Millions', 'Ten millions', 'Hundred millions'][p] || `10^${p}`;
  };
  const rows = []; let carry = 0; const carries = [];
  for (let k = 0; k < width; k += 1) {
    const ds = cols.map((c) => c[k]);
    const s = ds.reduce((a, b) => a + b, 0) + carry;
    const write = s % 10; const out = Math.floor(s / 10);
    rows.push({ column: place(k), working: `${ds.join(' + ')}${carry ? ` + carry ${carry}` : ''} = ${s}`, write: String(write), carry: out ? String(out) : '' });
    if (out) carries.push(out);
    carry = out;
  }
  if (carry) rows.push({ column: place(width), working: `carry ${carry}`, write: String(carry), carry: '' });
  const total = ints.reduce((a, b) => a + b, 0n).toString().padStart(dp + 1, '0');
  const ip = total.slice(0, total.length - dp) || '0';
  const fp = dp ? total.slice(total.length - dp) : '';
  const show = (p) => `${group(p.i)}${dp ? `.${p.f.padEnd(dp, '0')}` : ''}`;
  return {
    values: {
      sum: `${group(ip)}${dp ? `.${fp}` : ''}`,
      expression: parsed.map(show).join(' + '),
      columns: rows.length, carries: carries.length,
      decimals: dp,
      check: `Adding from the top down gives the same total; ${parsed.length} numbers added`,
      rows,
    },
    assumptions: ['Numbers are lined up on the decimal point (missing decimal places count as zeros) and added column by column from the right, carrying the tens to the next column.'],
  };
}

// ---- Torus --------------------------------------------------------------------------------------------

export const BZ_LEN_UNITS = ['mm', 'cm', 'm', 'in', 'ft'];
export function bzTorus({ major, minor, unit = 'cm', input = 'radii' }) {
  pick(unit, BZ_LEN_UNITS, 'unit');
  pick(input, ['radii', 'diameters'], 'input');
  need(major, 'major', { exclusiveMin: 0, max: 1e6 });
  need(minor, 'minor', { exclusiveMin: 0, max: 1e6 });
  let R = major; let r = minor;
  if (input === 'diameters') {
    // Outer and inner diameters of a ring: R = (D + d) / 4, r = (D - d) / 4.
    if (minor >= major) throw err('above_max', 'minor');
    R = (major + minor) / 4; r = (major - minor) / 4;
  }
  if (r > R) throw err('above_max', 'minor');
  const V = 2 * Math.PI ** 2 * R * r * r;
  const A = 4 * Math.PI ** 2 * R * r;
  const q = (n, u) => ({ n, u });
  return {
    values: {
      volume: q(V, `${unit}³`), area: q(A, `${unit}²`),
      R: q(R, unit), r: q(r, unit),
      outer: q(2 * (R + r), unit), inner: q(2 * (R - r), unit),
      tube: q(2 * r, unit), centre: q(2 * Math.PI * R, unit),
      kind: r === R ? 'Horn torus: the hole closes to a point' : 'Ring torus: a doughnut with a hole',
    },
    assumptions: ['R is the distance from the centre of the hole to the centre of the tube, r the radius of the tube; r may not exceed R.'],
  };
}

export const ENGINES = {
  EVERYDAY: {
    bzBondPrice, bzCapRate, bzGrm, bzLtv, bzNetEffectiveRent, bzCommission, bzStockProfit, bzStockAverage, bzPvifa,
    bzEbit, bzRatios, bzGdp, bzWacc, bzMovingAverage, bzElasticity,
    bzWinningPct, bzBatting, bzCyclingPower, bzCookedRice, bzTurkey, bzDogPregnancy, bzDogCalories, bzDogWater,
    bzPaperWeight, bzMoneyWeight, bzWheelOffset, bzAgeDifference, bzLongAddition, bzTorus,
  },
};
