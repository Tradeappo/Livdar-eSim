// Family appliedcalc: engine functions (owned by its builder).
//
// Applied formulas for money, mechanics, electrics, chemistry and fluids:
// future value, net present value and IRR, depreciation, basis points, the
// rule of 72, payback period, bond yields, friction, pressure, kVA, molarity,
// specific heat, power factor, work, voltage dividers and flow rate. Pure
// functions; every input is checked here. Unit factors are the exact NIST
// SP 811 values (read from the science family); standard gravity is
// 9.80665 m/s² (exact by definition).

import { EngineInputError, round } from '../../core.js';
import { SN_G0, SN_LB, SN_LBF, SN_FT, SN_IN, SN_GAL, SN_FT3, SN_PSI, SN_ATM, SN_CAL, SN_BTU, SN_FTLBF, snSig, snOut, snScaled } from '../science/engines.js';
import { phNearest, phOhms, PH_E12, PH_E24 } from '../physics/engines.js';

// ---- Shared helpers ----------------------------------------------------------

const need = (v, field, { min = -Infinity, max = Infinity, exclusiveMin = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new EngineInputError('required', field);
  if (exclusiveMin ? v <= min : v < min) throw new EngineInputError('below_min', field);
  if (v > max) throw new EngineInputError('above_max', field);
  return v;
};
const pos = (v, field, max) => need(v, field, { min: 0, exclusiveMin: true, max });
const nonNeg = (v, field, max) => need(v, field, { min: 0, max });
const pick = (table, key, field) => {
  if (typeof key !== 'string' || !Object.prototype.hasOwnProperty.call(table, key)) throw new EngineInputError('invalid_option', field);
  return table[key];
};
const qty = (n, u) => ({ n: snOut(n), u });
const m2 = (x) => round(x, 2);
const RAD = Math.PI / 180;

export const AC_MONEY_MAX = 1e12;
export const AC_KGF = SN_G0; // N in one kilogram force (NIST SP 811)
export const AC_HP = 550 * SN_FTLBF; // W in one mechanical horsepower (550 ft lbf/s), 745.69987...

// Present value of a list of cash flows at a rate per period; flows[0] is at time 0.
export function acNpvAt(flows, rate) {
  let s = 0;
  for (let t = 0; t < flows.length; t += 1) s += flows[t] / (1 + rate) ** t;
  return s;
}

// Internal rate of return: the rates between -99% and 1,000% a period at which
// the net present value is zero, found by scanning for sign changes and then
// bisecting each bracket. Returns every root found, lowest first.
export function acIrrRoots(flows) {
  const f = (r) => acNpvAt(flows, r);
  const grid = [];
  for (let r = -0.99; r < 10; r += r < 1 ? 0.005 : 0.05) grid.push(Math.round(r * 1e6) / 1e6);
  grid.push(10);
  const roots = [];
  let a = grid[0]; let fa = f(a);
  for (let k = 1; k < grid.length; k += 1) {
    const b = grid[k]; const fb = f(b);
    if (fa === 0) roots.push(a);
    else if (fa * fb < 0) {
      let lo = a; let hi = b; let flo = fa;
      for (let i = 0; i < 200; i += 1) {
        const mid = (lo + hi) / 2; const fm = f(mid);
        if (fm === 0 || hi - lo < 1e-14) { lo = mid; hi = mid; break; }
        if (flo * fm < 0) hi = mid; else { lo = mid; flo = fm; }
      }
      roots.push((lo + hi) / 2);
    }
    a = b; fa = fb;
  }
  return roots;
}

// ---- 1. Future value -----------------------------------------------------------

export const AC_COMPOUND = { yearly: 1, semiannual: 2, quarterly: 4, monthly: 12, daily: 365 };
export const AC_PAYFREQ = { yearly: 1, semiannual: 2, quarterly: 4, monthly: 12 };
export const AC_FV_MAX = { years: 100, ratePct: 100 };

export function acFutureValue({ pv, payment, ratePct, years, compounding = 'monthly', payFreq = 'monthly', timing = 'end' }) {
  nonNeg(pv, 'pv', AC_MONEY_MAX);
  nonNeg(payment, 'payment', AC_MONEY_MAX);
  need(ratePct, 'ratePct', { min: 0, max: AC_FV_MAX.ratePct });
  const T = need(years, 'years', { min: 1, max: AC_FV_MAX.years });
  if (!Number.isInteger(T)) throw new EngineInputError('not_an_integer', 'years');
  const k = pick(AC_COMPOUND, compounding, 'compounding');
  const p = pick(AC_PAYFREQ, payFreq, 'payFreq');
  if (timing !== 'end' && timing !== 'begin') throw new EngineInputError('invalid_option', 'timing');
  const r = ratePct / 100;
  // Rate per payment period equivalent to the nominal rate compounded k times a year.
  const i = (1 + r / k) ** (k / p) - 1;
  const lumpAt = (t) => pv * (1 + r / k) ** (k * t);
  const payAt = (n) => {
    if (n === 0) return 0;
    const ann = i === 0 ? payment * n : payment * (((1 + i) ** n - 1) / i);
    return timing === 'begin' ? ann * (1 + i) : ann;
  };
  const N = p * T;
  const fvLump = lumpAt(T);
  const fvPay = payAt(N);
  const fv = fvLump + fvPay;
  const paid = pv + payment * N;
  const step = T <= 30 ? 1 : T <= 60 ? 2 : 5;
  const rows = [];
  for (let y = step; y < T; y += step) rows.push(y);
  rows.push(T);
  return {
    values: {
      fv: m2(fv), fvLump: m2(fvLump), fvPayments: payment > 0 ? m2(fvPay) : null,
      paid: m2(paid), interest: m2(fv - paid),
      effectivePct: round(((1 + r / k) ** k - 1) * 100, 4), periodPct: round(i * 100, 6), payments: payment > 0 ? N : null,
      // Where the chart starts: the amount now, nothing earned yet.
      first: { year: 0, paid: m2(pv), interest: 0, balance: m2(pv) },
      rows: rows.map((y) => {
        const bal = lumpAt(y) + payAt(p * y);
        const put = pv + payment * p * y;
        return { year: y, paid: m2(put), interest: m2(bal - put), balance: m2(bal) };
      }),
    },
    assumptions: [
      'The rate is a nominal yearly rate compounded at the frequency chosen and stays the same for the whole period.',
      'Payments are equal and made at the payment frequency chosen, at the end or at the start of each period. No tax, fees or inflation are taken off.',
    ],
  };
}

// ---- 2. Net present value and IRR ------------------------------------------------

export const AC_NPV_MAX = { ratePct: 100, flows: 50 };

export function acNpv({ initial, ratePct, flows = [] }) {
  const c0 = nonNeg(initial, 'initial', AC_MONEY_MAX);
  need(ratePct, 'ratePct', { min: 0, max: AC_NPV_MAX.ratePct });
  if (!Array.isArray(flows) || flows.length < 1) throw new EngineInputError('invalid_list', 'flows');
  if (flows.length > AC_NPV_MAX.flows) throw new EngineInputError('too_many_items', 'flows');
  const cf = flows.map((x, j) => need(x?.amount, `flows.${j}.amount`, { min: -AC_MONEY_MAX, max: AC_MONEY_MAX }));
  const r = ratePct / 100;
  const all = [-c0, ...cf];
  const npv = acNpvAt(all, r);
  let cum = -c0;
  const rows = [{ year: 0, flow: m2(-c0), factor: 1, pv: m2(-c0), cumulative: m2(-c0) }];
  let pvIn = 0; let pvOut = c0;
  cf.forEach((x, j) => {
    const factor = 1 / (1 + r) ** (j + 1);
    const pvx = x * factor;
    if (pvx >= 0) pvIn += pvx; else pvOut -= pvx;
    cum += pvx;
    rows.push({ year: j + 1, flow: m2(x), factor: round(factor, 6), pv: m2(pvx), cumulative: m2(cum) });
  });
  const roots = acIrrRoots(all);
  const signChanges = all.filter((x) => x !== 0).reduce((n, x, j, a) => n + (j > 0 && Math.sign(x) !== Math.sign(a[j - 1]) ? 1 : 0), 0);
  const irr = roots.length === 1 ? round(roots[0] * 100, 4) : null;
  let irrNote = null;
  if (roots.length === 0) irrNote = 'No IRR between -99% and 1,000%: the cash flows never sum to zero at any rate in that range.';
  else if (roots.length > 1) irrNote = `${roots.length} rates give an NPV of zero (${roots.map((x) => `${round(x * 100, 2)}%`).join(', ')}), because the cash flows change sign more than once; the IRR is not a reliable guide here.`;
  return {
    values: {
      npv: m2(npv), pvInflows: m2(pvIn), pvOutflows: m2(pvOut),
      pi: pvOut > 0 ? round(pvIn / pvOut, 4) : null,
      irr, irrNote, total: m2(cf.reduce((a, x) => a + x, 0) - c0), years: cf.length, signChanges,
      rows,
    },
    assumptions: [
      'The investment is paid at the start (year 0) and each cash flow arrives at the end of its year.',
      'One discount rate for every year; the IRR is the rate at which the NPV is zero.',
    ],
  };
}

// ---- 3. Depreciation --------------------------------------------------------------

export const AC_DEP_MAX = { life: 50, factorPct: 300 };
export const AC_DEP_METHODS = ['sl', 'db', 'ddb', 'syd'];

export function acDepreciationSchedule(cost, salvage, life, method, factorPct = 150) {
  const base = cost - salvage;
  const out = [];
  let bv = cost; let acc = 0;
  const syd = (life * (life + 1)) / 2;
  const rate = method === 'ddb' ? 2 / life : (factorPct / 100) / life;
  for (let y = 1; y <= life; y += 1) {
    let d;
    if (method === 'sl') d = base / life;
    else if (method === 'syd') d = (base * (life - y + 1)) / syd;
    else {
      d = Math.min(bv * rate, Math.max(bv - salvage, 0));
      if (y === life) d = Math.max(bv - salvage, 0); // the last year brings the book value down to the salvage value
    }
    acc += d; bv -= d;
    out.push({ year: y, depreciation: m2(d), accumulated: m2(acc), bookValue: m2(Math.max(bv, salvage)) });
  }
  return out;
}

export function acDepreciation({ cost, salvage, life, method = 'sl', factorPct = 150, year = 1 }) {
  const C = pos(cost, 'cost', AC_MONEY_MAX);
  const S = nonNeg(salvage, 'salvage', AC_MONEY_MAX);
  if (S > C) throw new EngineInputError('above_max', 'salvage');
  const L = need(life, 'life', { min: 1, max: AC_DEP_MAX.life });
  if (!Number.isInteger(L)) throw new EngineInputError('not_an_integer', 'life');
  if (!AC_DEP_METHODS.includes(method)) throw new EngineInputError('invalid_option', 'method');
  const F = need(factorPct, 'factorPct', { min: 100, max: AC_DEP_MAX.factorPct });
  const Y = need(year, 'year', { min: 1, max: AC_DEP_MAX.life });
  if (!Number.isInteger(Y)) throw new EngineInputError('not_an_integer', 'year');
  if (Y > L) throw new EngineInputError('above_max', 'year');
  const rows = acDepreciationSchedule(C, S, L, method, F);
  const r = rows[Y - 1];
  const ratePct = method === 'sl' ? 100 / L : method === 'syd' ? (100 * L) / ((L * (L + 1)) / 2) : method === 'ddb' ? 200 / L : F / L;
  return {
    values: {
      depreciation: r.depreciation, bookValue: r.bookValue, accumulated: r.accumulated,
      base: m2(C - S), firstYear: rows[0].depreciation, ratePct: round(ratePct, 4),
      year: Y, rows,
    },
    assumptions: [
      'Whole years from the date the asset is put into use; no part year (half year or mid month) convention.',
      'The book value never falls below the salvage value; declining balance methods take the rest in the last year.',
    ],
  };
}

// ---- 4. Basis points ----------------------------------------------------------------

export const AC_BP_MAX = { bps: 1e6, pct: 1e4 };

export function acBasisPoints({ mode = 'bps', bps, pct, fromPct, toPct, amount = 0 }) {
  let B; let result;
  let pctPoints = null; let relativePct = null;
  if (mode === 'bps') { B = need(bps, 'bps', { min: -AC_BP_MAX.bps, max: AC_BP_MAX.bps }); result = qty(B / 100, '%'); }
  else if (mode === 'pct') { B = need(pct, 'pct', { min: -AC_BP_MAX.pct, max: AC_BP_MAX.pct }) * 100; result = qty(B, 'bp'); }
  else if (mode === 'change') {
    const a = need(fromPct, 'fromPct', { min: -AC_BP_MAX.pct, max: AC_BP_MAX.pct });
    const b = need(toPct, 'toPct', { min: -AC_BP_MAX.pct, max: AC_BP_MAX.pct });
    B = round((b - a) * 100, 6);
    result = qty(B, 'bp');
    pctPoints = round(b - a, 6);
    relativePct = a !== 0 ? round(((b - a) / Math.abs(a)) * 100, 4) : null;
  } else throw new EngineInputError('invalid_option', 'mode');
  B = round(B, 6);
  const A = nonNeg(amount, 'amount', AC_MONEY_MAX);
  return {
    values: {
      result, bps: B, pct: round(B / 100, 6), decimal: { n: snSig(B / 10000), u: '' },
      pctPoints, relativePct,
      value: A > 0 ? m2((A * B) / 10000) : null, perBp: A > 0 ? m2(A / 10000) : null,
    },
    assumptions: ['1 basis point = 0.01 percentage point = 0.0001; 100 basis points = 1 percentage point.'],
  };
}

// ---- 5. Rule of 72 ----------------------------------------------------------------------

export const AC_R72_MAX = { ratePct: 100 };
const R72_RATES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 25, 30];

export function acRuleOf72({ ratePct }) {
  const R = need(ratePct, 'ratePct', { min: 0, exclusiveMin: true, max: AC_R72_MAX.ratePct });
  const exact = (x) => Math.log(2) / Math.log(1 + x / 100);
  const row = (x) => ({ ratePct: x, exact: round(exact(x), 2), r72: round(72 / x, 2), r70: round(70 / x, 2), r693: round(69.3 / x, 2) });
  const ex = exact(R);
  return {
    values: {
      exact: round(ex, 4), r72: round(72 / R, 4), r70: round(70 / R, 4), r693: round(69.3 / R, 4),
      err72: round(72 / R - ex, 4), err70: round(70 / R - ex, 4), err693: round(69.3 / R - ex, 4),
      continuous: round(Math.log(2) / (R / 100), 4),
      exactNumerator: round(ex * R, 2),
      rows: [...new Set([...R72_RATES, R])].sort((a, b) => a - b).map(row),
    },
    assumptions: ['The rate is compounded once a year and stays the same; nothing is added or taken out.'],
  };
}

// ---- 6. Payback period ----------------------------------------------------------------------

export function acPayback({ initial, ratePct, flows = [] }) {
  const c0 = pos(initial, 'initial', AC_MONEY_MAX);
  need(ratePct, 'ratePct', { min: 0, max: AC_NPV_MAX.ratePct });
  if (!Array.isArray(flows) || flows.length < 1) throw new EngineInputError('invalid_list', 'flows');
  if (flows.length > AC_NPV_MAX.flows) throw new EngineInputError('too_many_items', 'flows');
  const cf = flows.map((x, j) => need(x?.amount, `flows.${j}.amount`, { min: -AC_MONEY_MAX, max: AC_MONEY_MAX }));
  const r = ratePct / 100;
  // The first year in which the running total turns from negative to zero or
  // above, with the year split in proportion (cash assumed to arrive evenly).
  const payback = (series) => {
    let cum = -c0;
    for (let j = 0; j < series.length; j += 1) {
      const next = cum + series[j];
      if (cum < 0 && next >= 0) return j + (-cum) / series[j];
      cum = next;
    }
    return null;
  };
  const disc = cf.map((x, j) => x / (1 + r) ** (j + 1));
  const simple = payback(cf);
  const discounted = payback(disc);
  let cum = -c0; let dcum = -c0;
  const rows = cf.map((x, j) => {
    cum += x; dcum += disc[j];
    return { year: j + 1, flow: m2(x), cumulative: m2(cum), pv: m2(disc[j]), cumulativePv: m2(dcum) };
  });
  // Paid back and then lost again: report it.
  const later = (series, at) => at !== null && series.slice(Math.ceil(at)).reduce((a, x) => a + x, 0) < 0;
  let note = null;
  if (simple === null) note = 'Not paid back: the cash flows entered never add up to the investment.';
  else if (discounted === null) note = 'Paid back in plain cash, but not once the cash flows are discounted at this rate.';
  else if (later(cf, simple)) note = 'Paid back, but later cash flows are negative again; check the running total in the table.';
  return {
    values: {
      simple: simple === null ? null : round(simple, 2), discounted: discounted === null ? null : round(discounted, 2),
      note, total: m2(cf.reduce((a, x) => a + x, 0)), npv: m2(dcum), years: cf.length,
      rows,
    },
    assumptions: [
      'The investment is paid at the start; each year\'s cash flow arrives evenly through that year, so the payback year is split in proportion.',
      'The discounted payback discounts each year\'s cash flow by (1 + rate) to the power of its year.',
    ],
  };
}

// ---- 7. Bond yield ------------------------------------------------------------------------

export const AC_BOND_FREQ = { annual: 1, semiannual: 2 };
export const AC_BOND_MAX = { years: 100, couponPct: 100 };

export function acBondPrice(face, couponPct, n, m, i) {
  const c = (face * couponPct) / 100 / m;
  let p = 0;
  for (let t = 1; t <= n; t += 1) p += c / (1 + i) ** t;
  return p + face / (1 + i) ** n;
}

export function acBondYield({ price, face, couponPct, years, freq = 'semiannual' }) {
  const F = pos(face, 'face', AC_MONEY_MAX);
  const P = pos(price, 'price', AC_MONEY_MAX);
  if (P < F * 0.01) throw new EngineInputError('below_min', 'price');
  if (P > F * 10) throw new EngineInputError('above_max', 'price');
  const cp = need(couponPct, 'couponPct', { min: 0, max: AC_BOND_MAX.couponPct });
  const Y = pos(years, 'years', AC_BOND_MAX.years);
  const m = pick(AC_BOND_FREQ, freq, 'freq');
  const n = Math.round(Y * m);
  if (Math.abs(Y * m - n) > 1e-9 || n < 1) throw new EngineInputError('whole_coupon_periods', 'years');
  // Yield per coupon period by bisection: the price falls as the yield rises.
  let lo = -0.99; let hi = 10;
  for (let k = 0; k < 300; k += 1) {
    const mid = (lo + hi) / 2;
    if (acBondPrice(F, cp, n, m, mid) > P) lo = mid; else hi = mid;
  }
  const i = (lo + hi) / 2;
  const annualCoupon = (F * cp) / 100;
  const ytm = i * m;
  const near = [-2, -1, 0, 1, 2].map((d) => ytm * 100 + d).filter((y) => y / m > -99);
  return {
    values: {
      ytm: round(ytm * 100, 4), currentYield: round((annualCoupon / P) * 100, 4),
      effectivePct: round(((1 + i) ** m - 1) * 100, 4), couponPct: cp,
      annualCoupon: m2(annualCoupon), couponPayment: m2(annualCoupon / m), payments: n,
      totalCoupons: m2(annualCoupon * Y), gain: m2(F - P),
      rows: near.map((y) => ({ ytmPct: round(y, 2), price: m2(acBondPrice(F, cp, n, m, y / 100 / m)) })),
    },
    assumptions: [
      'The bond is bought on a coupon date (no accrued interest) and held to maturity; every coupon is paid in full.',
      'The yield to maturity is the yield per coupon period times the number of coupons a year, the usual bond equivalent yield.',
    ],
  };
}

// ---- 8. Friction ----------------------------------------------------------------------------

// OpenStax University Physics Volume 1, Table 6.1 (approximate coefficients).
export const AC_MU = {
  rubberDryConcrete: [1.0, 0.7], woodWood: [0.5, 0.3], waxedWoodSnow: [0.14, 0.1], metalWood: [0.5, 0.3],
  steelDry: [0.6, 0.3], steelOiled: [0.05, 0.03], teflonSteel: [0.04, 0.04], shoesWood: [0.9, 0.7],
  shoesIce: [0.1, 0.05], iceIce: [0.1, 0.03], steelIce: [0.04, 0.02],
};
export const AC_MASS = { kg: [1, 'kg'], g: [1e-3, 'g'], lb: [SN_LB, 'lb'] };
export const AC_FRICTION_MAX = { mass: 1e7, mu: 5, angle: 89.9 };

export function acFriction({ surface = 'level', kind = 'static', material = 'woodWood', mu, mass, mUnit = 'kg', angle = 0 }) {
  if (surface !== 'level' && surface !== 'incline') throw new EngineInputError('invalid_option', 'surface');
  if (kind !== 'static' && kind !== 'kinetic') throw new EngineInputError('invalid_option', 'kind');
  let muS; let muK;
  if (material === 'custom') { const x = nonNeg(mu, 'mu', AC_FRICTION_MAX.mu); muS = x; muK = x; }
  else [muS, muK] = pick(AC_MU, material, 'material');
  const u = kind === 'static' ? muS : muK;
  const [mk] = pick(AC_MASS, mUnit, 'mUnit');
  const M = pos(mass, 'mass', AC_FRICTION_MAX.mass) * mk;
  const th = surface === 'incline' ? need(angle, 'angle', { min: 0, max: AC_FRICTION_MAX.angle }) * RAD : 0;
  const W = M * SN_G0;
  const N = W * Math.cos(th);
  const Ff = u * N;
  const down = W * Math.sin(th);
  const incline = surface === 'incline';
  // Kinetic: acceleration down the slope when it slides; static: does it hold?
  const accel = incline && kind === 'kinetic' ? Math.max(0, SN_G0 * (Math.sin(th) - muK * Math.cos(th))) : null;
  return {
    values: {
      friction: snScaled(Ff, 'N'), frictionLbf: qty(Ff / SN_LBF, 'lbf'),
      normal: snScaled(N, 'N'), weight: snScaled(W, 'N'), mu: round(u, 4),
      downslope: incline ? snScaled(down, 'N') : null,
      pushUp: incline ? snScaled(down + Ff, 'N') : null,
      holdMargin: incline && kind === 'static' ? snScaled(Ff - down, 'N') : null,
      accel: accel === null ? null : qty(accel, 'm/s²'),
      repose: qty(Math.atan(muS) / RAD, '°'),
    },
    assumptions: [
      'Friction force = coefficient x normal force; static friction can rise up to that maximum, kinetic friction acts while the object slides.',
      'Standard gravity 9.80665 m/s²; no push or pull other than gravity presses the object onto the surface.',
    ],
  };
}

// ---- 9. Pressure ------------------------------------------------------------------------------

export const AC_P_UNITS = { pa: [1, 'Pa'], kpa: [1e3, 'kPa'], bar: [1e5, 'bar'], psi: [SN_PSI, 'psi'], atm: [SN_ATM, 'atm'] };
export const AC_F_UNITS = { n: [1, 'N'], kn: [1e3, 'kN'], lbf: [SN_LBF, 'lbf'], kgf: [AC_KGF, 'kgf'] };
export const AC_A_UNITS = { m2: [1, 'm²'], cm2: [1e-4, 'cm²'], mm2: [1e-6, 'mm²'], in2: [SN_IN * SN_IN, 'in²'], ft2: [SN_FT * SN_FT, 'ft²'] };
export const AC_P_MAX = { pressure: 1e12, force: 1e12, area: 1e9 };

export function acPressure({ find = 'pressure', pressure, pUnit = 'kpa', force, fUnit = 'n', area, aUnit = 'cm2' }) {
  const [pk, pu] = pick(AC_P_UNITS, pUnit, 'pUnit');
  const [fk, fu] = pick(AC_F_UNITS, fUnit, 'fUnit');
  const [ak, au] = pick(AC_A_UNITS, aUnit, 'aUnit');
  let P; let F; let A; let result;
  if (find === 'pressure') { F = pos(force, 'force', AC_P_MAX.force) * fk; A = pos(area, 'area', AC_P_MAX.area) * ak; P = F / A; result = qty(P / pk, pu); }
  else if (find === 'force') { P = pos(pressure, 'pressure', AC_P_MAX.pressure) * pk; A = pos(area, 'area', AC_P_MAX.area) * ak; F = P * A; result = qty(F / fk, fu); }
  else if (find === 'area') { P = pos(pressure, 'pressure', AC_P_MAX.pressure) * pk; F = pos(force, 'force', AC_P_MAX.force) * fk; A = F / P; result = qty(A / ak, au); }
  else throw new EngineInputError('invalid_option', 'find');
  return {
    values: {
      result,
      pa: snScaled(P, 'Pa'), kpa: qty(P / 1e3, 'kPa'), bar: qty(P / 1e5, 'bar'), psi: qty(P / SN_PSI, 'psi'), atm: qty(P / SN_ATM, 'atm'),
      newtons: snScaled(F, 'N'), lbf: qty(F / SN_LBF, 'lbf'), m2: qty(A, 'm²'), cm2: qty(A / 1e-4, 'cm²'),
      rows: Object.entries(AC_P_UNITS).map(([, [k, u]]) => ({ unit: u, value: qty(P / k, u) })),
    },
    assumptions: ['The force acts at right angles to the surface and is spread evenly over the area; the result is that pressure above the surrounding (gauge) pressure.'],
  };
}

// ---- 10. kVA -------------------------------------------------------------------------------

export const AC_KVA_MAX = { volts: 1e6, amps: 1e6, kva: 1e7 };
const KVA_VOLTS = { single: [120, 208, 230, 240, 277], three: [208, 400, 415, 480, 690] };

export function acKva({ phase = 'single', find = 'kva', volts, amps, kva, kw, pf }) {
  const factor = phase === 'single' ? 1 : phase === 'three' ? Math.sqrt(3) : null;
  if (factor === null) throw new EngineInputError('invalid_option', 'phase');
  const V = pos(volts, 'volts', AC_KVA_MAX.volts);
  const PF = need(pf, 'pf', { min: 0, max: 1 });
  let S; let I; let result;
  if (find === 'kva') { I = pos(amps, 'amps', AC_KVA_MAX.amps); S = (factor * V * I) / 1000; result = qty(S, 'kVA'); }
  else if (find === 'amps') { S = pos(kva, 'kva', AC_KVA_MAX.kva); I = (S * 1000) / (factor * V); result = qty(I, 'A'); }
  else if (find === 'fromKw') {
    // kVA from kW: S = P / power factor, undefined at a power factor of 0.
    const P0 = pos(kw, 'kw', AC_KVA_MAX.kva);
    if (PF === 0) throw new EngineInputError('division_by_zero', 'pf');
    S = P0 / PF; I = (S * 1000) / (factor * V); result = qty(S, 'kVA');
  }
  else throw new EngineInputError('invalid_option', 'find');
  const P = S * PF;
  return {
    values: {
      result, kva: qty(S, 'kVA'), amps: qty(I, 'A'), kw: qty(P, 'kW'),
      kvar: qty(Math.sqrt(Math.max(0, S * S - P * P)), 'kvar'), va: snScaled(S * 1000, 'VA'), pf: PF,
      rows: KVA_VOLTS[phase].map((v) => ({ volts: { n: v, u: 'V' }, amps: qty((S * 1000) / (factor * v), 'A') })),
    },
    assumptions: [
      phase === 'single' ? 'Single phase: S = V x I, with the rms voltage and current.' : 'Three phase, balanced load: S = √3 x V x I, with the line to line voltage and the line current.',
      find === 'fromKw' ? 'Apparent power from real power: S = P / power factor; reactive power Q = √(S² - P²).' : 'Real power P = S x power factor; reactive power Q = √(S² - P²).',
    ],
  };
}

// ---- 11. Molarity ---------------------------------------------------------------------------

export const AC_MASS_G = { g: [1, 'g'], mg: [1e-3, 'mg'], kg: [1e3, 'kg'] };
export const AC_VOL_L = { l: [1, 'L'], ml: [1e-3, 'mL'] };
export const AC_CONC = { m: [1, 'mol/L'], mm: [1e-3, 'mmol/L'], um: [1e-6, 'µmol/L'] };
export const AC_MOL_MAX = { mass: 1e6, molarMass: 1e6, volume: 1e6, conc: 1e6 };

export function acMolarity({ mode = 'molarity', mass, massUnit = 'g', molarMass, volume, vUnit = 'l', conc, cUnit = 'm', c1, v1, c2, v2 }) {
  const [vk, vu] = pick(AC_VOL_L, vUnit, 'vUnit');
  const [ck, cu] = pick(AC_CONC, cUnit, 'cUnit');
  if (mode === 'molarity' || mode === 'mass') {
    const [mk, mu] = pick(AC_MASS_G, massUnit, 'massUnit');
    const MM = pos(molarMass, 'molarMass', AC_MOL_MAX.molarMass);
    const V = pos(volume, 'volume', AC_MOL_MAX.volume) * vk;
    let g; let C; let result;
    if (mode === 'molarity') { g = pos(mass, 'mass', AC_MOL_MAX.mass) * mk; C = g / MM / V; result = qty(C / ck, cu); }
    else { C = pos(conc, 'conc', AC_MOL_MAX.conc) * ck; g = C * V * MM; result = qty(g / mk, mu); }
    return {
      values: {
        result, molarity: qty(C, 'mol/L'), millimolar: qty(C * 1000, 'mmol/L'), moles: qty(g / MM, 'mol'), grams: qty(g, 'g'),
        litres: qty(V, 'L'), gPerL: qty(g / V, 'g/L'), stock: null, solvent: null, factor: null,
      },
      assumptions: ['Molarity = moles of solute / litres of solution (the final volume, not the volume of solvent added); moles = mass / molar mass.'],
    };
  }
  const find = mode;
  let C1; let V1; let C2; let V2; let result;
  if (find === 'v1') {
    C1 = pos(c1, 'c1', AC_MOL_MAX.conc); C2 = pos(c2, 'c2', AC_MOL_MAX.conc); V2 = pos(v2, 'v2', AC_MOL_MAX.volume);
    if (C2 > C1) throw new EngineInputError('above_max', 'c2');
    V1 = (C2 * V2) / C1; result = qty(V1, vu);
  } else if (find === 'v2') {
    C1 = pos(c1, 'c1', AC_MOL_MAX.conc); V1 = pos(v1, 'v1', AC_MOL_MAX.volume); C2 = pos(c2, 'c2', AC_MOL_MAX.conc);
    if (C2 > C1) throw new EngineInputError('above_max', 'c2');
    V2 = (C1 * V1) / C2; result = qty(V2, vu);
  } else if (find === 'c2') {
    C1 = pos(c1, 'c1', AC_MOL_MAX.conc); V1 = pos(v1, 'v1', AC_MOL_MAX.volume); V2 = pos(v2, 'v2', AC_MOL_MAX.volume);
    if (V1 > V2) throw new EngineInputError('above_max', 'v1');
    C2 = (C1 * V1) / V2; result = qty(C2, cu);
  } else if (find === 'c1') {
    V1 = pos(v1, 'v1', AC_MOL_MAX.volume); C2 = pos(c2, 'c2', AC_MOL_MAX.conc); V2 = pos(v2, 'v2', AC_MOL_MAX.volume);
    if (V1 > V2) throw new EngineInputError('above_max', 'v1');
    C1 = (C2 * V2) / V1; result = qty(C1, cu);
  } else throw new EngineInputError('invalid_option', 'mode');
  return {
    values: {
      result, molarity: qty(C2 * ck, 'mol/L'), millimolar: qty(C2 * ck * 1000, 'mmol/L'), moles: qty(C1 * ck * V1 * vk, 'mol'), grams: null,
      litres: qty(V2 * vk, 'L'), gPerL: null,
      stock: qty(V1, vu), solvent: qty(V2 - V1, vu), factor: round(C1 / C2, 4),
    },
    assumptions: ['Dilution keeps the amount of solute: C1 x V1 = C2 x V2. Volumes are taken as additive, which holds well for dilute water solutions.'],
  };
}

// ---- 12. Specific heat ------------------------------------------------------------------------

// OpenStax University Physics Volume 2, Table 1.3 (J/(kg K); gases at constant pressure).
export const AC_C = {
  water: 4186, ice: 2090, aluminium: 900, copper: 387, ironSteel: 452, glass: 840, concrete: 840, wood: 1700,
  lead: 128, silver: 235, gold: 129, ethanol: 2450, glycerin: 2410, mercury: 139, benzene: 1740, air: 1015, steam: 2020,
};
const C_NAMES = {
  water: 'Water (15 °C)', ice: 'Ice', aluminium: 'Aluminium', copper: 'Copper', ironSteel: 'Iron, steel', glass: 'Glass', concrete: 'Concrete, granite',
  wood: 'Wood', lead: 'Lead', silver: 'Silver', gold: 'Gold', ethanol: 'Ethanol', glycerin: 'Glycerin', mercury: 'Mercury', benzene: 'Benzene',
  air: 'Air (dry, constant pressure)', steam: 'Steam (100 °C, constant pressure)',
};
export const AC_Q_UNITS = { j: [1, 'J'], kj: [1e3, 'kJ'], kwh: [3.6e6, 'kWh'], kcal: [SN_CAL * 1000, 'kcal'], btu: [SN_BTU, 'BTU'] };
export const AC_DT_UNITS = { k: [1, 'K'], f: [5 / 9, '°F'] };
export const AC_SH_MAX = { q: 1e12, mass: 1e7, c: 1e5, dt: 1e4 };

export function acSpecificHeat({ find = 'q', q, qUnit = 'kj', mass, mUnit = 'kg', material = 'water', c, dt, dtUnit = 'k' }) {
  const [qk, qu] = pick(AC_Q_UNITS, qUnit, 'qUnit');
  const [mk, mu] = pick(AC_MASS, mUnit, 'mUnit');
  const [tk, tu] = pick(AC_DT_UNITS, dtUnit, 'dtUnit');
  const cOf = () => (material === 'custom' ? pos(c, 'c', AC_SH_MAX.c) : pick(AC_C, material, 'material'));
  let Q; let M; let C; let T; let result;
  if (find === 'q') { M = pos(mass, 'mass', AC_SH_MAX.mass) * mk; C = cOf(); T = pos(dt, 'dt', AC_SH_MAX.dt) * tk; Q = M * C * T; result = qty(Q / qk, qu); }
  else if (find === 'mass') { Q = pos(q, 'q', AC_SH_MAX.q) * qk; C = cOf(); T = pos(dt, 'dt', AC_SH_MAX.dt) * tk; M = Q / (C * T); result = qty(M / mk, mu); }
  else if (find === 'c') { Q = pos(q, 'q', AC_SH_MAX.q) * qk; M = pos(mass, 'mass', AC_SH_MAX.mass) * mk; T = pos(dt, 'dt', AC_SH_MAX.dt) * tk; C = Q / (M * T); result = qty(C, 'J/(kg K)'); }
  else if (find === 'dt') { Q = pos(q, 'q', AC_SH_MAX.q) * qk; M = pos(mass, 'mass', AC_SH_MAX.mass) * mk; C = cOf(); T = Q / (M * C); result = qty(T / tk, tu); }
  else throw new EngineInputError('invalid_option', 'find');
  return {
    values: {
      result,
      joules: snScaled(Q, 'J'), kwh: qty(Q / 3.6e6, 'kWh'), kcal: qty(Q / (SN_CAL * 1000), 'kcal'), btu: qty(Q / SN_BTU, 'BTU'),
      kg: qty(M, 'kg'), c: qty(C, 'J/(kg K)'), dtK: qty(T, 'K'), dtF: qty(T * 1.8, '°F'),
      rows: Object.entries(AC_C).map(([key, cx]) => ({ material: C_NAMES[key], c: { n: cx, u: 'J/(kg K)' }, q: snScaled(M * cx * T, 'J') })),
    },
    assumptions: [
      'Q = m x c x ΔT with c constant over the temperature change and no change of state (no melting or boiling) in that range.',
      'A temperature change of 1 K equals 1 °C and 1.8 °F. No heat is lost to the surroundings.',
    ],
  };
}

// ---- 13. Power factor -------------------------------------------------------------------------

export const AC_PF_MAX = { kw: 1e7, kva: 1e7 };

export function acPowerFactor({ mode = 'ps', kw, kva, pf, targetPf = 0.95 }) {
  const P = pos(kw, 'kw', AC_PF_MAX.kw);
  let S; let PF;
  if (mode === 'ps') { S = pos(kva, 'kva', AC_PF_MAX.kva); if (P > S) throw new EngineInputError('above_max', 'kw'); PF = P / S; }
  else if (mode === 'pf') { PF = need(pf, 'pf', { min: 0.01, max: 1 }); S = P / PF; }
  else throw new EngineInputError('invalid_option', 'mode');
  const T = need(targetPf, 'targetPf', { min: 0.01, max: 1 });
  const phi = Math.acos(Math.min(1, PF));
  const Q = P * Math.tan(phi);
  const phi2 = Math.acos(T);
  const Qc = Math.max(0, P * (Math.tan(phi) - Math.tan(phi2)));
  const S2 = T > PF ? P / T : S;
  return {
    values: {
      pf: round(PF, 4), angle: qty(phi / RAD, '°'), kvar: qty(Q, 'kvar'), kva: qty(S, 'kVA'), kw: qty(P, 'kW'),
      capacitor: qty(Qc, 'kvar'), kvaAfter: qty(S2, 'kVA'), kvarAfter: qty(Q - Qc, 'kvar'),
      currentCutPct: round((1 - S2 / S) * 100, 2),
    },
    assumptions: [
      'Sinusoidal voltage and current: PF = P / S = cos φ, and Q = √(S² - P²) = P x tan φ.',
      'A lagging (inductive) load corrected by capacitors; at the same voltage the current falls in proportion to the apparent power.',
    ],
  };
}

// ---- 14. Work ------------------------------------------------------------------------------------

export const AC_WF_UNITS = { n: [1, 'N'], kn: [1e3, 'kN'], lbf: [SN_LBF, 'lbf'] };
export const AC_WD_UNITS = { m: [1, 'm'], cm: [0.01, 'cm'], km: [1e3, 'km'], ft: [SN_FT, 'ft'] };
export const AC_WP_UNITS = { w: [1, 'W'], kw: [1e3, 'kW'], hp: [AC_HP, 'hp'] };
export const AC_WT_UNITS = { s: [1, 's'], min: [60, 'min'], h: [3600, 'h'] };
export const AC_WORK_MAX = { force: 1e9, distance: 1e7, power: 1e9, time: 1e6 };

export function acWork({ mode = 'force', force, fUnit = 'n', distance, dUnit = 'm', angle = 0, power, pUnit = 'kw', time, tUnit = 'min' }) {
  let W; let along = null; let watts = null; let secs = null;
  if (mode === 'force') {
    const [fk] = pick(AC_WF_UNITS, fUnit, 'fUnit');
    const [dk] = pick(AC_WD_UNITS, dUnit, 'dUnit');
    const F = pos(force, 'force', AC_WORK_MAX.force) * fk;
    const d = pos(distance, 'distance', AC_WORK_MAX.distance) * dk;
    const th = need(angle, 'angle', { min: 0, max: 180 }) * RAD;
    const cos = Math.abs(Math.cos(th)) < 1e-12 ? 0 : Math.cos(th);
    along = F * cos;
    W = along * d;
  } else if (mode === 'power') {
    const [pk] = pick(AC_WP_UNITS, pUnit, 'pUnit');
    const [tk] = pick(AC_WT_UNITS, tUnit, 'tUnit');
    watts = pos(power, 'power', AC_WORK_MAX.power) * pk;
    secs = pos(time, 'time', AC_WORK_MAX.time) * tk;
    W = watts * secs;
  } else throw new EngineInputError('invalid_option', 'mode');
  return {
    values: {
      work: snScaled(W, 'J'), kj: qty(W / 1e3, 'kJ'), wh: qty(W / 3600, 'Wh'), kwh: qty(W / 3.6e6, 'kWh'), kcal: qty(W / (SN_CAL * 1000), 'kcal'), ftlbf: qty(W / SN_FTLBF, 'ft lbf'),
      along: along === null ? null : snScaled(along, 'N'), watts: watts === null ? null : snScaled(watts, 'W'), seconds: secs === null ? null : qty(secs, 's'),
    },
    assumptions: [
      mode === 'force' ? 'A constant force over a straight displacement: W = F x d x cos θ, with θ the angle between the force and the direction of motion.' : 'A constant power over the time: W = P x t.',
    ],
  };
}

// ---- 15. Voltage divider -------------------------------------------------------------------------

export const AC_R_UNITS = { ohm: [1, 'Ω'], kohm: [1e3, 'kΩ'], mohm: [1e6, 'MΩ'] };
export const AC_VD_MAX = { volts: 1e5, r: 1e6 };

export function acVoltageDivider({ find = 'vout', vin, vout, r1, r2, rUnit = 'kohm', load = 0 }) {
  const [rk] = pick(AC_R_UNITS, rUnit, 'rUnit');
  const Vin = pos(vin, 'vin', AC_VD_MAX.volts);
  const R1 = pos(r1, 'r1', AC_VD_MAX.r) * rk;
  const RL = nonNeg(load, 'load', AC_VD_MAX.r) * rk;
  let R2; let Vout; let std = null; let stdVout = null;
  if (find === 'vout') { R2 = pos(r2, 'r2', AC_VD_MAX.r) * rk; Vout = (Vin * R2) / (R1 + R2); }
  else if (find === 'r2') {
    Vout = pos(vout, 'vout', AC_VD_MAX.volts);
    if (Vout >= Vin) throw new EngineInputError('above_max', 'vout');
    R2 = (R1 * Vout) / (Vin - Vout);
    std = phNearest(R2, PH_E24);
    stdVout = (Vin * std) / (R1 + std);
  } else throw new EngineInputError('invalid_option', 'find');
  const I = Vin / (R1 + R2);
  const R2L = RL > 0 ? (R2 * RL) / (R2 + RL) : null;
  const loaded = R2L === null ? null : (Vin * R2L) / (R1 + R2L);
  return {
    values: {
      vout: qty(Vout, 'V'), r2: phOhms(snSig(R2)), ratio: round(Vout / Vin, 6),
      current: snScaled(I, 'A'), p1: snScaled(I * I * R1, 'W'), p2: snScaled(I * I * R2, 'W'),
      e24: std === null ? null : phOhms(std), e24Vout: stdVout === null ? null : qty(stdVout, 'V'),
      e12: find === 'r2' ? phOhms(phNearest(R2, PH_E12)) : null,
      loaded: loaded === null ? null : qty(loaded, 'V'), loadDropPct: loaded === null ? null : round(((Vout - loaded) / Vout) * 100, 2),
    },
    assumptions: [
      'Two resistors in series across a DC (or resistive AC) source: Vout = Vin x R2 / (R1 + R2), taken across R2.',
      'With a load, R2 is replaced by R2 in parallel with the load: R2 RL / (R2 + RL).',
    ],
  };
}

// ---- 16. Flow rate -------------------------------------------------------------------------------

export const AC_DIAM = { mm: [1e-3, 'mm'], cm: [1e-2, 'cm'], m: [1, 'm'], in: [SN_IN, 'in'] };
export const AC_VEL = { ms: [1, 'm/s'], fts: [SN_FT, 'ft/s'] };
export const AC_FVOL = { l: [1e-3, 'L'], m3: [1, 'm³'], gal: [SN_GAL, 'US gal'], ft3: [SN_FT3, 'ft³'] };
export const AC_FT = { s: [1, 's'], min: [60, 'min'], h: [3600, 'h'] };
export const AC_Q_OUT = { ls: [1e-3, 'L/s'], lmin: [1e-3 / 60, 'L/min'], m3h: [1 / 3600, 'm³/h'], gpm: [SN_GAL / 60, 'US gal/min'], cfs: [SN_FT3, 'ft³/s'] };
export const AC_FLOW_MAX = { diameter: 1e4, velocity: 1e3, volume: 1e9, time: 1e7 };
const FLOW_SPEEDS = [0.5, 1, 1.5, 2, 2.5, 3];

export function acFlowRate({ mode = 'pipe', diameter, dUnit = 'mm', velocity, vUnit = 'ms', volume, volUnit = 'l', time, tUnit = 'min', out = 'ls' }) {
  const [ok, ou] = pick(AC_Q_OUT, out, 'out');
  let Q; let A = null; let v = null;
  if (mode === 'pipe') {
    const [dk] = pick(AC_DIAM, dUnit, 'dUnit');
    const [vk] = pick(AC_VEL, vUnit, 'vUnit');
    const D = pos(diameter, 'diameter', AC_FLOW_MAX.diameter) * dk;
    v = pos(velocity, 'velocity', AC_FLOW_MAX.velocity) * vk;
    A = (Math.PI / 4) * D * D;
    Q = A * v;
  } else if (mode === 'volume') {
    const [vk] = pick(AC_FVOL, volUnit, 'volUnit');
    const [tk] = pick(AC_FT, tUnit, 'tUnit');
    Q = (pos(volume, 'volume', AC_FLOW_MAX.volume) * vk) / (pos(time, 'time', AC_FLOW_MAX.time) * tk);
  } else throw new EngineInputError('invalid_option', 'mode');
  return {
    values: {
      result: qty(Q / ok, ou),
      ls: qty(Q * 1e3, 'L/s'), lmin: qty(Q * 6e4, 'L/min'), m3h: qty(Q * 3600, 'm³/h'), gpm: qty((Q * 60) / SN_GAL, 'US gal/min'), cfs: qty(Q / SN_FT3, 'ft³/s'),
      area: A === null ? null : qty(A * 1e4, 'cm²'), velocity: v === null ? null : qty(v, 'm/s'),
      rows: A === null ? [] : FLOW_SPEEDS.map((s) => ({ speed: { n: s, u: 'm/s' }, q: qty((A * s) / ok, ou) })),
    },
    assumptions: [
      mode === 'pipe' ? 'Full round pipe: Q = A x v, with A = π d² / 4 from the inside diameter and v the mean speed of the flow.' : 'A steady flow: Q = volume / time.',
    ],
  };
}

export const ENGINES = {
  EVERYDAY: {
    acFutureValue, acNpv, acDepreciation, acBasisPoints, acRuleOf72, acPayback, acBondYield,
    acFriction, acPressure, acKva, acMolarity, acSpecificHeat, acPowerFactor, acWork, acVoltageDivider, acFlowRate,
  },
};
