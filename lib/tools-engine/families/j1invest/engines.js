// Family j1invest: engine functions (owned by its builder).
//
// Investing, valuation and company accounts: price to earnings, price to book,
// price to cash flow, earnings per share, enterprise value, net debt, dividend
// payout, return on invested capital, debt to capital, retained earnings,
// goodwill, discounted cash flow, perpetuities, Black Scholes option prices,
// value at risk, CAPM, the Sharpe ratio, stock splits, fund expense ratios and
// the taxable equivalent yield. Pure functions on the reader's own figures;
// every input is checked here.

import { EngineInputError, round } from '../../core.js';
import { gsNormalCdf, gsNormalInv } from '../geomstats/engines.js';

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
// A ratio, or null when the divisor is zero or negative (the ratio has no meaning then).
const ratio = (a, b, k = 1) => (b > 0 ? (a / b) * k : null);
const nz = (x, f = m2) => (x === null || !Number.isFinite(x) ? null : f(x));

export const QA_MONEY_MAX = 1e12;
export const QA_SHARES_MAX = 1e12;
export const QA_RATE_MAX = 100;
const MONEY = { min: 0, max: QA_MONEY_MAX };
const SIGNED = { min: -QA_MONEY_MAX, max: QA_MONEY_MAX };
const POS = { exclusiveMin: 0, max: QA_MONEY_MAX };

// ---- Price to earnings -------------------------------------------------------------------

export function qaPriceEarnings({ price, eps, growthPct, targetPe }) {
  need(price, 'price', POS);
  need(eps, 'eps', { min: -1e6, max: 1e6 });
  need(growthPct, 'growthPct', { min: 0, max: QA_RATE_MAX });
  need(targetPe, 'targetPe', { min: 0, max: 1000 });
  const pe = eps > 0 ? price / eps : null;
  return {
    values: {
      pe: nz(pe),
      earningsYieldPct: r4((eps / price) * 100),
      peg: pe !== null && growthPct > 0 ? m2(pe / growthPct) : null,
      priceAtTarget: eps > 0 ? m2(targetPe * eps) : null,
      verdict: eps > 0 ? `The price is ${m2(pe)} times a year of earnings` : 'Earnings are zero or negative: the P/E ratio has no meaning, use the earnings yield or another measure',
    },
    assumptions: ['P/E = share price / earnings per share for the same 12 months (trailing) or the next 12 months (forward), as entered.'],
  };
}

// ---- Price to book -----------------------------------------------------------------------

export function qaPriceToBook({ price, shares, equity, intangibles }) {
  need(price, 'price', POS);
  need(shares, 'shares', { exclusiveMin: 0, max: QA_SHARES_MAX });
  need(equity, 'equity', SIGNED);
  need(intangibles, 'intangibles', MONEY);
  const bvps = equity / shares;
  const tbvps = (equity - intangibles) / shares;
  return {
    values: {
      pb: nz(ratio(price, bvps)),
      bvps: m2(bvps),
      ptb: nz(ratio(price, tbvps)),
      tbvps: m2(tbvps),
      marketCap: m2(price * shares),
      discountPct: bvps > 0 ? m2(((price - bvps) / bvps) * 100) : null,
    },
    assumptions: ['Book value is the shareholders’ equity on the balance sheet; tangible book value leaves out goodwill and other intangible assets.'],
  };
}

// ---- Price to cash flow --------------------------------------------------------------------

export function qaPriceToCashFlow({ price, shares, ocf, capex }) {
  need(price, 'price', POS);
  need(shares, 'shares', { exclusiveMin: 0, max: QA_SHARES_MAX });
  need(ocf, 'ocf', SIGNED);
  need(capex, 'capex', MONEY);
  const cfps = ocf / shares;
  const fcf = ocf - capex;
  const fcfps = fcf / shares;
  const cap = price * shares;
  return {
    values: {
      pcf: nz(ratio(price, cfps)),
      cfps: m2(cfps),
      fcf: m2(fcf),
      fcfps: m2(fcfps),
      pfcf: nz(ratio(price, fcfps)),
      marketCap: m2(cap),
      fcfYieldPct: r4((fcf / cap) * 100),
    },
    assumptions: ['Operating cash flow and capital spending are for the same 12 months; free cash flow = operating cash flow - capital expenditure.'],
  };
}

// ---- Earnings per share --------------------------------------------------------------------

export function qaEps({ netIncome, prefDividends, shares, dilutiveShares, addBack, price }) {
  need(netIncome, 'netIncome', SIGNED);
  need(prefDividends, 'prefDividends', MONEY);
  need(shares, 'shares', { exclusiveMin: 0, max: QA_SHARES_MAX });
  need(dilutiveShares, 'dilutiveShares', { min: 0, max: QA_SHARES_MAX });
  need(addBack, 'addBack', MONEY);
  need(price, 'price', MONEY);
  const common = netIncome - prefDividends;
  const basic = common / shares;
  const raw = (common + addBack) / (shares + dilutiveShares);
  // IAS 33: potential shares count only when they lower EPS (or raise a loss per share).
  const anti = raw > basic;
  const diluted = anti ? basic : raw;
  return {
    values: {
      basic: r4(basic),
      diluted: r4(diluted),
      common: m2(common),
      // Antidilutive potential shares are left out of the diluted count as well.
      dilutedShares: anti ? shares : dilutiveShares + shares,
      dilutionPct: basic !== 0 ? m2(((basic - diluted) / Math.abs(basic)) * 100) : 0,
      pe: price > 0 && basic > 0 ? m2(price / basic) : null,
      note: anti ? 'The potential shares would raise the EPS (antidilutive), so diluted EPS equals basic EPS' : dilutiveShares > 0 ? 'The potential shares lower the EPS: diluted EPS is below basic EPS' : 'No potential shares entered: diluted EPS equals basic EPS',
    },
    assumptions: ['Use the weighted average number of ordinary shares outstanding in the period, as IAS 33 requires.'],
  };
}

// ---- Enterprise value ------------------------------------------------------------------------

export function qaEnterpriseValue({ price, shares, debt, preferred, minority, cash, ebitda, revenue }) {
  need(price, 'price', MONEY);
  need(shares, 'shares', { min: 0, max: QA_SHARES_MAX });
  for (const [k, v] of Object.entries({ debt, preferred, minority, cash })) need(v, k, MONEY);
  need(ebitda, 'ebitda', SIGNED);
  need(revenue, 'revenue', MONEY);
  const cap = price * shares;
  const ev = cap + debt + preferred + minority - cash;
  return {
    values: {
      ev: m2(ev),
      marketCap: m2(cap),
      netDebt: m2(debt - cash),
      evEbitda: nz(ratio(ev, ebitda)),
      evRevenue: nz(ratio(ev, revenue)),
      cashShare: ev > 0 ? m2((cash / ev) * 100) : null,
    },
    assumptions: ['Enterprise value = market value of the shares + debt + preferred shares + minority interest - cash and cash equivalents.'],
  };
}

// ---- Net debt ----------------------------------------------------------------------------------

export function qaNetDebt({ shortDebt, longDebt, leases, cash, investments, ebitda, equity }) {
  for (const [k, v] of Object.entries({ shortDebt, longDebt, leases, cash, investments })) need(v, k, MONEY);
  need(ebitda, 'ebitda', SIGNED);
  need(equity, 'equity', SIGNED);
  const gross = shortDebt + longDebt + leases;
  const net = gross - cash - investments;
  return {
    values: {
      net: m2(net),
      gross: m2(gross),
      liquid: m2(cash + investments),
      netToEbitda: nz(ratio(net, ebitda)),
      gearingPct: nz(ratio(net, equity, 100)),
      position: net > 0 ? 'Net debt: debt is larger than cash' : net < 0 ? 'Net cash: cash is larger than debt' : 'Debt and cash are equal',
    },
    assumptions: ['Net debt = short and long term borrowings (and leases, if you include them) - cash and liquid investments.'],
  };
}

// ---- Dividend payout ratio ----------------------------------------------------------------------

export function qaPayoutRatio({ basis = 'total', dividends, netIncome, dps, eps, roePct }) {
  pick(basis, ['total', 'share'], 'basis');
  let d; let e;
  if (basis === 'total') { d = need(dividends, 'dividends', MONEY); e = need(netIncome, 'netIncome', SIGNED); } else { d = need(dps, 'dps', { min: 0, max: 1e6 }); e = need(eps, 'eps', { min: -1e6, max: 1e6 }); }
  need(roePct, 'roePct', { min: 0, max: QA_RATE_MAX });
  const payout = e > 0 ? (d / e) * 100 : null;
  const retention = payout === null ? null : 100 - payout;
  return {
    values: {
      payoutPct: nz(payout),
      retentionPct: nz(retention),
      cover: d > 0 && e > 0 ? m2(e / d) : null,
      growthPct: retention !== null && roePct > 0 ? m2((roePct * retention) / 100) : null,
      note: payout === null ? 'Earnings are zero or negative, so the payout ratio has no meaning' : payout > 100 ? 'More is paid out than earned: the dividend is paid partly from reserves or debt' : 'The dividend is covered by the earnings',
    },
    assumptions: ['Payout ratio = dividends / net income (or dividend per share / earnings per share) for the same year; retention ratio = 1 - payout ratio.'],
  };
}

// ---- Return on invested capital -------------------------------------------------------------------

export function qaRoic({ ebit, taxPct, debt, equity, cash, waccPct }) {
  need(ebit, 'ebit', SIGNED);
  need(taxPct, 'taxPct', { min: 0, max: QA_RATE_MAX });
  need(debt, 'debt', MONEY);
  need(equity, 'equity', SIGNED);
  need(cash, 'cash', MONEY);
  need(waccPct, 'waccPct', { min: 0, max: QA_RATE_MAX });
  const nopat = ebit * (1 - taxPct / 100);
  const ic = debt + equity - cash;
  const roic = ratio(nopat, ic, 100);
  return {
    values: {
      roicPct: nz(roic),
      nopat: m2(nopat),
      investedCapital: m2(ic),
      spreadPct: roic === null ? null : m2(roic - waccPct),
      economicProfit: ic > 0 ? m2(nopat - (waccPct / 100) * ic) : null,
      verdict: roic === null ? 'Invested capital is zero or negative: ROIC has no meaning' : roic > waccPct ? 'Above the cost of capital: the business creates value' : roic < waccPct ? 'Below the cost of capital: the business destroys value' : 'Equal to the cost of capital',
    },
    assumptions: ['NOPAT = EBIT x (1 - tax rate); invested capital = debt + equity - cash, from the same balance sheet date.'],
  };
}

// ---- Debt to capital ----------------------------------------------------------------------------------

export function qaDebtToCapital({ shortDebt, longDebt, equity }) {
  need(shortDebt, 'shortDebt', MONEY);
  need(longDebt, 'longDebt', MONEY);
  need(equity, 'equity', SIGNED);
  const debt = shortDebt + longDebt;
  const capital = debt + equity;
  return {
    values: {
      debtToCapitalPct: nz(ratio(debt, capital, 100)),
      equityToCapitalPct: nz(ratio(equity, capital, 100)),
      debt: m2(debt),
      capital: m2(capital),
      debtToEquity: nz(ratio(debt, equity)),
    },
    assumptions: ['Debt is interest bearing borrowings only (not trade payables or other liabilities); capital = debt + shareholders’ equity.'],
  };
}

// ---- Retained earnings ----------------------------------------------------------------------------------

export function qaRetainedEarnings({ beginning, netIncome, cashDividends, stockDividends }) {
  need(beginning, 'beginning', SIGNED);
  need(netIncome, 'netIncome', SIGNED);
  need(cashDividends, 'cashDividends', MONEY);
  need(stockDividends, 'stockDividends', MONEY);
  const div = cashDividends + stockDividends;
  const ending = beginning + netIncome - div;
  return {
    values: {
      ending: m2(ending),
      change: m2(ending - beginning),
      dividends: m2(div),
      retainedPct: netIncome > 0 ? m2(((netIncome - div) / netIncome) * 100) : null,
      state: ending < 0 ? 'Negative: an accumulated deficit' : 'Positive retained earnings',
    },
    assumptions: ['Ending retained earnings = beginning retained earnings + net income (or - net loss) - dividends declared in the period.'],
  };
}

// ---- Goodwill ----------------------------------------------------------------------------------------------

export function qaGoodwill({ price, nci, assets, liabilities }) {
  need(price, 'price', MONEY);
  need(nci, 'nci', MONEY);
  need(assets, 'assets', MONEY);
  need(liabilities, 'liabilities', MONEY);
  const net = assets - liabilities;
  const raw = price + nci - net;
  return {
    values: {
      goodwill: m2(Math.max(0, raw)),
      bargain: m2(Math.max(0, -raw)),
      netAssets: m2(net),
      sharePct: price > 0 && raw > 0 ? m2((raw / price) * 100) : 0,
      verdict: raw > 0 ? 'Goodwill: the price is above the fair value of the net assets' : raw < 0 ? 'Bargain purchase: the fair value of the net assets is above the price, a gain under IFRS 3' : 'No goodwill: the price equals the net assets',
    },
    assumptions: ['Goodwill = consideration paid + non-controlling interest - fair value of the identifiable assets acquired net of the liabilities assumed (IFRS 3).'],
  };
}

// ---- Discounted cash flow ------------------------------------------------------------------------------------

export function qaDcf({ fcf, growthPct, years, discountPct, terminalPct, netDebt, shares, price, gridRateStep = 1, gridGrowthStep = 0.5 }) {
  need(fcf, 'fcf', SIGNED);
  need(growthPct, 'growthPct', { min: -50, max: QA_RATE_MAX });
  need(years, 'years', { min: 1, max: 30, int: true });
  need(discountPct, 'discountPct', { exclusiveMin: 0, max: 50 });
  need(terminalPct, 'terminalPct', { min: -10, max: 20 });
  if (terminalPct >= discountPct) throw err('above_max', 'terminalPct');
  need(netDebt, 'netDebt', SIGNED);
  need(shares, 'shares', { exclusiveMin: 0, max: QA_SHARES_MAX });
  need(price, 'price', MONEY);
  need(gridRateStep, 'gridRateStep', { exclusiveMin: 0, max: 10 });
  need(gridGrowthStep, 'gridGrowthStep', { exclusiveMin: 0, max: 10 });
  const r = discountPct / 100; const g = growthPct / 100; const gt = terminalPct / 100;
  // Value per share for another discount rate and terminal growth rate (both
  // in %), with the same first stage; null where the growth is not below the rate.
  const valueAt = (rPct, gtPct) => {
    if (gtPct >= rPct) return null;
    const rr = rPct / 100; let c = fcf; let pv = 0;
    for (let t = 1; t <= years; t += 1) { c *= 1 + g; pv += c * (1 + rr) ** -t; }
    const tvx = (c * (1 + gtPct / 100)) / (rr - gtPct / 100);
    return m2((pv + tvx * (1 + rr) ** -years - netDebt) / shares);
  };
  const steps = [-2, -1, 0, 1, 2];
  const gridGrowth = steps.map((k) => r4(terminalPct + k * gridGrowthStep));
  const grid = steps.map((k) => r4(discountPct + k * gridRateStep)).filter((x) => x > 0)
    .map((rate) => ({ rate, ...Object.fromEntries(gridGrowth.map((gg, i) => [`v${i}`, valueAt(rate, gg)])) }));
  const rows = [];
  let cf = fcf; let pvSum = 0;
  for (let t = 1; t <= years; t += 1) {
    cf *= 1 + g;
    const df = (1 + r) ** -t;
    pvSum += cf * df;
    rows.push({ year: t, fcf: m2(cf), factor: r4(df), pv: m2(cf * df) });
  }
  const tv = (cf * (1 + gt)) / (r - gt);
  const pvTv = tv * (1 + r) ** -years;
  const ev = pvSum + pvTv;
  const equity = ev - netDebt;
  const perShare = equity / shares;
  return {
    values: {
      perShare: m2(perShare),
      ev: m2(ev),
      equity: m2(equity),
      pvFcf: m2(pvSum),
      terminal: m2(tv),
      pvTerminal: m2(pvTv),
      terminalSharePct: ev > 0 ? m2((pvTv / ev) * 100) : null,
      marginPct: price > 0 && perShare > 0 ? m2(((perShare - price) / perShare) * 100) : null,
      rows,
      grid, gridGrowth,
    },
    assumptions: [
      'Free cash flow grows at the first stage rate each year, then at the terminal rate for ever (Gordon growth model); each flow is discounted at the end of its year.',
      'Equity value = enterprise value - net debt; value per share = equity value / shares outstanding.',
    ],
  };
}

// ---- Perpetuity ------------------------------------------------------------------------------------------------

export function qaPerpetuity({ kind = 'level', timing = 'end', payment, ratePct, growthPct }) {
  pick(kind, ['level', 'growing'], 'kind');
  pick(timing, ['end', 'begin'], 'timing');
  need(payment, 'payment', POS);
  need(ratePct, 'ratePct', { exclusiveMin: 0, max: QA_RATE_MAX });
  need(growthPct, 'growthPct', { min: -50, max: 50 });
  const r = ratePct / 100;
  const g = kind === 'growing' ? growthPct / 100 : 0;
  if (g >= r) throw err('above_max', 'growthPct');
  const pvEnd = payment / (r - g);
  const pv = timing === 'begin' ? pvEnd * (1 + r) : pvEnd;
  const rows = [-2, -1, 0, 1, 2].map((d) => ratePct + d).filter((x) => x > 0 && x / 100 > g).map((x) => {
    const p = payment / (x / 100 - g);
    return { ratePct: x, pv: m2(timing === 'begin' ? p * (1 + x / 100) : p) };
  });
  return {
    values: {
      pv: m2(pv),
      firstPayment: m2(payment),
      yieldPct: r4((payment / pv) * 100),
      multiple: m2(pv / payment),
      rows,
    },
    assumptions: ['Payments go on for ever at fixed intervals; the rate and the growth rate are per payment period.'],
  };
}

// ---- Black Scholes -------------------------------------------------------------------------------------------------

const phi = (x) => Math.exp(-(x * x) / 2) / Math.sqrt(2 * Math.PI);

export function qaBlackScholes({ spot, strike, days, ratePct, volPct, divPct }) {
  need(spot, 'spot', { exclusiveMin: 0, max: 1e9 });
  need(strike, 'strike', { exclusiveMin: 0, max: 1e9 });
  need(days, 'days', { min: 1, max: 3650 });
  need(ratePct, 'ratePct', { min: -10, max: 50 });
  need(volPct, 'volPct', { min: 1, max: 300 });
  need(divPct, 'divPct', { min: 0, max: 50 });
  const S = spot; const K = strike; const T = days / 365; const r = ratePct / 100; const v = volPct / 100; const q = divPct / 100;
  const sq = v * Math.sqrt(T);
  const d1 = (Math.log(S / K) + (r - q + (v * v) / 2) * T) / sq;
  const d2 = d1 - sq;
  const eq = Math.exp(-q * T); const er = Math.exp(-r * T);
  const N = gsNormalCdf;
  const call = S * eq * N(d1) - K * er * N(d2);
  const put = K * er * N(-d2) - S * eq * N(-d1);
  const common = -(S * eq * phi(d1) * v) / (2 * Math.sqrt(T));
  return {
    values: {
      call: r4(call),
      put: r4(put),
      d1: r4(d1),
      d2: r4(d2),
      nd1: r4(N(d1)),
      nd2: r4(N(d2)),
      callDelta: r4(eq * N(d1)),
      putDelta: r4(-eq * N(-d1)),
      gamma: round((eq * phi(d1)) / (S * sq), 6),
      vega: r4((S * eq * phi(d1) * Math.sqrt(T)) / 100),
      callTheta: r4((common - r * K * er * N(d2) + q * S * eq * N(d1)) / 365),
      putTheta: r4((common + r * K * er * N(-d2) - q * S * eq * N(-d1)) / 365),
      parity: r4(S * eq - K * er),
      years: r4(T),
    },
    assumptions: [
      'European options: exercised only at expiry. The volatility, rate and dividend yield are constant and continuously compounded; time is days / 365.',
      'Vega is the change in price for one percentage point of volatility; theta is the change per calendar day.',
    ],
  };
}

// ---- Value at risk ---------------------------------------------------------------------------------------------------

export const QA_LEVELS = ['90', '95', '97.5', '99', '99.5'];

export function qaVar({ value, volPct, meanPct, confidence = '95', days, tradingDays }) {
  need(value, 'value', POS);
  need(volPct, 'volPct', { exclusiveMin: 0, max: 300 });
  need(meanPct, 'meanPct', { min: -100, max: 100 });
  pick(confidence, QA_LEVELS, 'confidence');
  need(days, 'days', { min: 1, max: 1000, int: true });
  need(tradingDays, 'tradingDays', { min: 200, max: 366, int: true });
  const t = days / tradingDays;
  const s = (volPct / 100) * Math.sqrt(t);
  const mu = (meanPct / 100) * t;
  const at = (c) => {
    const z = gsNormalInv(c);
    const v = Math.max(0, value * (z * s - mu));
    const es = Math.max(0, value * ((s * phi(z)) / (1 - c) - mu));
    return { z, v, es };
  };
  const c = Number(confidence) / 100;
  const main = at(c);
  return {
    values: {
      var: m2(main.v),
      varPct: r4((main.v / value) * 100),
      es: m2(main.es),
      z: r4(main.z),
      horizonVolPct: r4(s * 100),
      dailyVol: m2(value * (volPct / 100) / Math.sqrt(tradingDays)),
      rows: QA_LEVELS.map((l) => { const x = at(Number(l) / 100); return { level: Number(l), z: r4(x.z), var: m2(x.v), es: m2(x.es) }; }),
    },
    assumptions: [
      'Parametric (variance covariance) method: returns over the horizon are normal, with the volatility scaled by the square root of time.',
      'Value at risk is the loss not exceeded with the chosen confidence; expected shortfall is the average loss beyond it.',
    ],
  };
}

// ---- CAPM --------------------------------------------------------------------------------------------------------------

export function qaCapm({ rfPct, beta, marketPct, actualPct }) {
  need(rfPct, 'rfPct', { min: -10, max: 50 });
  need(beta, 'beta', { min: -5, max: 5 });
  need(marketPct, 'marketPct', { min: -50, max: 100 });
  need(actualPct, 'actualPct', { min: -100, max: 1000 });
  const premium = marketPct - rfPct;
  const expected = rfPct + beta * premium;
  return {
    values: {
      expectedPct: r4(expected),
      premiumPct: r4(premium),
      riskPremiumPct: r4(beta * premium),
      alphaPct: r4(actualPct - expected),
      risk: beta > 1 ? 'More volatile than the market (beta above 1)' : beta < 0 ? 'Moves against the market (negative beta)' : beta < 1 ? 'Less volatile than the market (beta below 1)' : 'Moves with the market (beta 1)',
      rows: [0, 0.5, 1, 1.5, 2].map((b) => ({ beta: b, expected: r4(rfPct + b * premium) })),
    },
    assumptions: ['Expected return = risk free rate + beta x (market return - risk free rate); alpha = actual return - expected return (Jensen’s alpha).'],
  };
}

// ---- Sharpe ratio --------------------------------------------------------------------------------------------------------

const PER_YEAR = { year: 1, month: 12, week: 52, day: 252 };

export function qaSharpe({ returnPct, rfPct, sdPct, period = 'year' }) {
  need(returnPct, 'returnPct', { min: -100, max: 1000 });
  need(rfPct, 'rfPct', { min: -10, max: 100 });
  need(sdPct, 'sdPct', { exclusiveMin: 0, max: 500 });
  pick(period, Object.keys(PER_YEAR), 'period');
  const excess = returnPct - rfPct;
  const s = excess / sdPct;
  const annual = s * Math.sqrt(PER_YEAR[period]);
  return {
    values: {
      sharpe: r4(s),
      annualSharpe: r4(annual),
      excessPct: r4(excess),
      reading: annual < 0 ? 'Negative: the risk free rate did better' : annual < 1 ? 'Below 1: modest return for the risk taken' : annual < 2 ? 'From 1 to 2: good return for the risk taken' : '2 or more: very high return for the risk taken (check the data)',
    },
    assumptions: ['Sharpe ratio = (portfolio return - risk free rate) / standard deviation of the return, all for the same period; a ratio for a shorter period is annualized by the square root of the periods in a year (12, 52 or 252).'],
  };
}

// ---- Stock split ------------------------------------------------------------------------------------------------------------

export function qaStockSplit({ shares, price, splitNew, splitOld, costBasis }) {
  need(shares, 'shares', { exclusiveMin: 0, max: QA_SHARES_MAX });
  need(price, 'price', { exclusiveMin: 0, max: 1e9 });
  need(splitNew, 'splitNew', { min: 1, max: 1000, int: true });
  need(splitOld, 'splitOld', { min: 1, max: 1000, int: true });
  need(costBasis, 'costBasis', MONEY);
  const k = splitNew / splitOld;
  const after = shares * k;
  const whole = Math.floor(after + 1e-9);
  const frac = Math.max(0, after - whole);
  const newPrice = price / k;
  return {
    values: {
      newShares: r4(after),
      wholeShares: whole,
      fraction: r4(frac),
      newPrice: r4(newPrice),
      value: m2(shares * price),
      cashInLieu: m2(frac * newPrice),
      costPerShare: costBasis > 0 && after > 0 ? r4(costBasis / after) : null,
      kind: k > 1 ? `Forward split: ${splitNew} new shares for every ${splitOld}` : k < 1 ? `Reverse split: ${splitNew} new share${splitNew > 1 ? 's' : ''} for every ${splitOld}` : 'No change: the ratio is 1 for 1',
    },
    assumptions: ['A split changes the number of shares and the price per share in inverse proportion; the value of the holding is unchanged before market moves. Fractional shares are often paid out in cash.'],
  };
}

// ---- Expense ratio --------------------------------------------------------------------------------------------------------------

function feeGrowth(amount, yearly, r, e, years) {
  let b = amount; let fees = 0; const path = [];
  for (let y = 1; y <= years; y += 1) {
    const gross = b * (1 + r);
    const fee = gross * e;
    fees += fee;
    b = gross - fee + yearly;
    path.push(b);
  }
  return { b, fees, path };
}

export function qaExpenseRatio({ amount, yearly, returnPct, erPct, erPct2, years }) {
  need(amount, 'amount', MONEY);
  need(yearly, 'yearly', MONEY);
  need(returnPct, 'returnPct', { min: -50, max: 50 });
  need(erPct, 'erPct', { min: 0, max: 10 });
  need(erPct2, 'erPct2', { min: 0, max: 10 });
  need(years, 'years', { min: 1, max: 80, int: true });
  const r = returnPct / 100;
  const none = feeGrowth(amount, yearly, r, 0, years);
  const a = feeGrowth(amount, yearly, r, erPct / 100, years);
  const b = feeGrowth(amount, yearly, r, erPct2 / 100, years);
  const paid = amount + yearly * years;
  return {
    values: {
      cost: m2(none.b - a.b),
      balance: m2(a.b),
      noFee: m2(none.b),
      fees: m2(a.fees),
      firstYearFee: m2(amount * (1 + r) * (erPct / 100)),
      balance2: m2(b.b),
      difference: m2(b.b - a.b),
      paidIn: m2(paid),
      rows: a.path.map((v, i) => ({ year: i + 1, balance: m2(v), balance2: m2(b.path[i]), noFee: m2(none.path[i]) })).filter((x, i, arr) => arr.length <= 12 || (i + 1) % 5 === 0 || i === arr.length - 1),
      // Every year for the chart, from the amount invested now.
      growth: [{ year: 0, balance: m2(amount), balance2: m2(amount), noFee: m2(amount) }, ...a.path.map((v, i) => ({ year: i + 1, balance: m2(v), balance2: m2(b.path[i]), noFee: m2(none.path[i]) }))],
    },
    assumptions: ['Each year the fund grows at the return before fees, then the expense ratio is taken from the balance; contributions are added at the end of each year.'],
  };
}

// ---- Taxable equivalent yield -------------------------------------------------------------------------------------------------------

export function qaTaxEquivalentYield({ yieldPct, fedPct, statePct, exempt = 'both', taxablePct }) {
  need(yieldPct, 'yieldPct', { min: 0, max: 50 });
  need(fedPct, 'fedPct', { min: 0, max: 60 });
  need(statePct, 'statePct', { min: 0, max: 20 });
  pick(exempt, ['both', 'federal'], 'exempt');
  need(taxablePct, 'taxablePct', { min: 0, max: 50 });
  const t = (fedPct + statePct) / 100;
  const keep = exempt === 'both' ? 1 : 1 - statePct / 100;
  const after = yieldPct * keep;
  const tey = after / (1 - t);
  const taxableAfter = taxablePct * (1 - t);
  return {
    values: {
      tey: r4(tey),
      afterTaxFree: r4(after),
      taxableAfter: r4(taxableAfter),
      combinedPct: r4(t * 100),
      better: taxableAfter > after + 1e-12 ? 'The taxable yield pays more after tax' : taxableAfter < after - 1e-12 ? 'The tax free yield pays more after tax' : 'Both pay the same after tax',
    },
    assumptions: ['TEY = tax free yield x (share kept from state tax) / (1 - federal rate - state rate); the two rates are added, without the deduction of one tax from the other.'],
  };
}

export const ENGINES = {
  EVERYDAY: {
    qaPriceEarnings, qaPriceToBook, qaPriceToCashFlow, qaEps, qaEnterpriseValue, qaNetDebt, qaPayoutRatio, qaRoic, qaDebtToCapital,
    qaRetainedEarnings, qaGoodwill, qaDcf, qaPerpetuity, qaBlackScholes, qaVar, qaCapm, qaSharpe, qaStockSplit, qaExpenseRatio, qaTaxEquivalentYield,
  },
};
