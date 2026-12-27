// Family waves: engine functions (owned by its builder).
//
// Physics of light, sound, electricity, heat and gravity: Earth curvature,
// three phase current, wire size for a voltage drop, time dilation, E = mc²,
// the Schwarzschild radius, Snell's law, Carnot efficiency, the Doppler effect
// for sound, redshift, RLC impedance, RMS voltage and TNT equivalent.
// Pure functions; every input is checked here. Constants: c = 299,792,458 m/s
// (exact) and G = 6.67430e-11 m³/(kg s²) (CODATA 2018); unit factors are the
// exact NIST SP 811 values.

import { EngineInputError, round } from '../../core.js';
import { snSig, snSci, SN_C, SN_H, SN_K, SN_E, SN_FT, SN_LB, SN_BTU } from '../science/engines.js';
import { PH_RHO20, PH_ALPHA20, PH_AWG, phAwgArea } from '../physics/engines.js';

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
// Eight significant digits, so the two decimals shown are never rounded twice.
const sig = (x) => snSig(x, 8);
const qty = (n, u) => ({ n: sig(n), u });
const RAD = Math.PI / 180;

export const PW_C = SN_C; // m/s, exact
export const PW_G = 6.6743e-11; // m³/(kg s²), CODATA 2018
export const PW_HBAR = SN_H / (2 * Math.PI); // J s
export const PW_MILE = 1609.344; // m, exact
export const PW_MPH = PW_MILE / 3600; // m/s, exact
export const PW_DAY = 86400; // s
export const PW_YEAR = 365.25 * PW_DAY; // Julian year, s
export const PW_LY = PW_C * PW_YEAR; // light-year, m (IAU)
export const PW_AU = 149597870700; // astronomical unit, m (IAU 2012, exact)
export const PW_PC = (648000 / Math.PI) * PW_AU; // parsec, m (IAU 2015)
export const PW_TNT = 4.184e9; // J per tonne of TNT, by definition
export const PW_HP = 745.69987158227022; // W, mechanical horsepower (550 ft lbf/s)
// Masses in kg: NASA Goddard Planetary and Sun Fact Sheets.
export const PW_MASS = { earth: 5.9722e24, jupiter: 1.89813e27, sun: 1.9885e30, moon: 7.346e22 };

// SI prefixes from quecto to quetta, so very large and very small values stay readable.
const PREFIX = [[1e30, 'Q'], [1e27, 'R'], [1e24, 'Y'], [1e21, 'Z'], [1e18, 'E'], [1e15, 'P'], [1e12, 'T'], [1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p'], [1e-15, 'f'], [1e-18, 'a'], [1e-21, 'z'], [1e-24, 'y'], [1e-27, 'r'], [1e-30, 'q']];
export function pwScaled(x, unit) {
  const a = Math.abs(x);
  if (a === 0) return { n: 0, u: unit };
  let i = PREFIX.findIndex(([k]) => a >= k * (1 - 1e-12));
  if (i < 0) i = PREFIX.length - 1;
  let n = sig(x / PREFIX[i][0]);
  if (Math.abs(n) >= 1000 && i > 0) { i -= 1; n = sig(x / PREFIX[i][0]); }
  return { n, u: PREFIX[i][1] + unit };
}
// A time in seconds in the unit that reads best.
export function pwTime(s) {
  const a = Math.abs(s);
  if (a === 0) return { n: 0, u: 's' };
  if (a < 1) return pwScaled(s, 's');
  if (a < 120) return qty(s, 's');
  if (a < 7200) return qty(s / 60, 'min');
  if (a < 2 * PW_DAY) return qty(s / 3600, 'h');
  if (a < 2 * PW_YEAR) return qty(s / PW_DAY, 'days');
  return qty(s / PW_YEAR, 'years');
}
// A length in metres: SI prefixes below a metre, km up to 10 million km, then au.
export function pwLength(m) {
  const a = Math.abs(m);
  if (a < 1) return pwScaled(m, 'm');
  if (a < 1000) return qty(m, 'm');
  if (a < 1e10) return qty(m / 1000, 'km');
  return qty(m / PW_AU, 'au');
}
// A mass in kg: grams with prefixes below 1 kg, kg below a tonne, then tonnes with prefixes.
export function pwMass(kg) {
  const a = Math.abs(kg);
  if (a < 1) return pwScaled(kg * 1000, 'g');
  if (a < 1000) return qty(kg, 'kg');
  return pwScaled(kg / 1000, 't');
}
// Energy in kWh, MWh, GWh or TWh (Wh below 1 kWh).
export function pwKwh(j) {
  return pwScaled(j / 3600, 'Wh');
}
// TNT equivalent of an energy in joules: g, kg, t, kt, Mt or Gt of TNT.
export function pwTntQty(j) {
  const t = j / PW_TNT;
  const a = Math.abs(t);
  if (a < 1e-3) return pwScaled(t * 1e6, 'g TNT');
  if (a < 1) return qty(t * 1000, 'kg TNT');
  if (a < 1000) return qty(t, 't TNT');
  if (a < 1e6) return qty(t / 1e3, 'kt TNT');
  if (a < 1e9) return qty(t / 1e6, 'Mt TNT');
  return qty(t / 1e9, 'Gt TNT');
}
const step = (key, value) => ({ step: key, value });

// ---- 1. Earth curvature -----------------------------------------------------------

// Mean Earth radius R1 of the IUGG (6,371.0088 km). Standard refraction is the
// surveying convention k = 0.13: light bends down with the curvature of a
// sphere of radius R / k, so the Earth looks like a sphere of radius R / (1 - k).
export const PW_EARTH_R = 6371008.8;
export const PW_REFRACTION_K = 0.13;
export const PW_CURVE_MAX = { distance: 2000, height: 1e5 };
const CURVE_UNITS = { metric: { d: 1000, du: 'km', h: 1, hu: 'm' }, us: { d: PW_MILE, du: 'mi', h: SN_FT, hu: 'ft' } };
const CURVE_STEPS = [1, 2, 5, 10, 20, 50, 100, 200, 500];

// Drop, horizon and hidden height on a sphere of radius Re for an observer at
// height h and a target at an arc distance d along the surface.
export function pwCurve(d, h, Re) {
  const drop = 2 * Re * Math.sin(d / (2 * Re)) ** 2; // R (1 - cos θ), below the tangent plane
  const bulge = 2 * Re * Math.sin(d / (4 * Re)) ** 2; // surface above the chord at mid distance
  const horizon = Re * Math.atan(Math.sqrt(h * (2 * Re + h)) / Re); // arc distance to the horizon
  const rest = d - horizon;
  const hidden = rest > 0 ? (2 * Re * Math.sin(rest / (2 * Re)) ** 2) / Math.cos(rest / Re) : 0; // R (sec x - 1)
  return { drop, bulge, horizon, hidden };
}

export function pwEarthCurvature({ units = 'metric', distance, observer, target, refraction = 'standard' }) {
  const u = pick(CURVE_UNITS, units, 'units');
  const k = pick({ none: 0, standard: PW_REFRACTION_K }, refraction, 'refraction');
  const d = pos(distance, 'distance', PW_CURVE_MAX.distance) * u.d;
  const h = nonNeg(observer, 'observer', PW_CURVE_MAX.height) * u.h;
  const T = nonNeg(target, 'target', PW_CURVE_MAX.height) * u.h;
  const geo = pwCurve(d, h, PW_EARTH_R);
  const refr = pwCurve(d, h, PW_EARTH_R / (1 - PW_REFRACTION_K));
  const use = k ? refr : geo;
  const H = (m) => qty(m / u.h, u.hu);
  const D = (m) => qty(m / u.d, u.du);
  return {
    values: {
      result: H(use.hidden),
      // The bulge with refraction is the apparent one, under its own label.
      dropGeo: H(geo.drop), dropRefr: H(refr.drop), bulge: k ? null : H(geo.bulge), bulgeRefr: k ? H(refr.bulge) : null,
      horizon: D(use.horizon), hiddenGeo: H(geo.hidden), hiddenRefr: H(refr.hidden),
      visible: T > 0 ? H(Math.max(T - use.hidden, 0)) : null,
      hiddenShare: T > 0 ? round(Math.min(use.hidden / T, 1) * 100, 2) : null,
      radius: qty((PW_EARTH_R / (1 - k)) / 1000, 'km'),
      rows: CURVE_STEPS.map((s) => {
        const g = pwCurve(s * u.d, h, PW_EARTH_R);
        const r = pwCurve(s * u.d, h, PW_EARTH_R / (1 - PW_REFRACTION_K));
        return { distance: qty(s, u.du), drop: H(g.drop), hiddenGeo: H(g.hidden), hiddenRefr: H(r.hidden) };
      }),
    },
    assumptions: [
      'The Earth is a smooth sphere of mean radius 6,371.0088 km; hills, waves and the flattening at the poles are ignored.',
      'The distance is measured along the surface. Standard refraction uses the surveying convention k = 0.13; real refraction changes with the weather.',
    ],
  };
}

// ---- 2. Three phase current ---------------------------------------------------------

export const PW_3P_MAX = { power: 1e6, voltage: 1e5, current: 1e5 };
const P_UNITS = { kw: [1000, 'kW'], w: [1, 'W'], hp: [PW_HP, 'hp'], kva: [1000, 'kVA'] };

export function pwThreePhase({ find = 'current', power, pUnit = 'kw', voltage, vType = 'll', pf = 0.85, eff = 100, current }) {
  const [pk, pu] = pick(P_UNITS, pUnit, 'pUnit');
  const V = pos(voltage, 'voltage', PW_3P_MAX.voltage);
  const VLL = pick({ ll: 1, ln: Math.sqrt(3) }, vType, 'vType') * V;
  const PF = need(pf, 'pf', { min: 0, exclusiveMin: true, max: 1 });
  const E = need(eff, 'eff', { min: 0, exclusiveMin: true, max: 100 }) / 100;
  const apparent = pUnit === 'kva';
  let S; let I; let result;
  if (find === 'current') {
    const P = pos(power, 'power', PW_3P_MAX.power) * pk;
    S = apparent ? P : P / E / PF;
    I = S / (Math.sqrt(3) * VLL);
    result = qty(I, 'A');
  } else if (find === 'power') {
    I = pos(current, 'current', PW_3P_MAX.current);
    S = Math.sqrt(3) * VLL * I;
    result = qty((apparent ? S : S * PF * E) / pk, pu);
  } else throw new EngineInputError('invalid_option', 'find');
  const Pin = S * PF;
  const Q = S * Math.sqrt(Math.max(1 - PF * PF, 0));
  const VLN = VLL / Math.sqrt(3);
  return {
    values: {
      result, current: qty(I, 'A'),
      apparent: qty(S / 1000, 'kVA'), real: qty(Pin / 1000, 'kW'), reactive: qty(Q / 1000, 'kvar'),
      output: !apparent && E < 1 ? qty((Pin * E) / 1000, 'kW') : null,
      vll: qty(VLL, 'V'), vln: qty(VLN, 'V'),
      single: qty(S / VLN, 'A'),
      // The working in the order of the mode: from the power to the current,
      // or from the current entered to the power (S = √3 x V x I).
      rows: find === 'current' ? [
        step('vll', qty(VLL, 'V')),
        step(apparent ? 'apparentKva' : 'apparent', qty(S / 1000, 'kVA')),
        step('real', qty(Pin / 1000, 'kW')),
        step('reactive', qty(Q / 1000, 'kvar')),
        step('sqrt3v', qty(Math.sqrt(3) * VLL, 'V')),
        step('current', qty(I, 'A')),
      ] : [
        step('vll', qty(VLL, 'V')),
        step('sqrt3v', qty(Math.sqrt(3) * VLL, 'V')),
        step('currentIn', qty(I, 'A')),
        step('apparentI', qty(S / 1000, 'kVA')),
        step('real', qty(Pin / 1000, 'kW')),
        step('reactive', qty(Q / 1000, 'kvar')),
      ],
    },
    assumptions: [
      'A balanced three phase load: the same current flows in each of the three lines.',
      'The power factor and the efficiency are the values you enter; for a load given in kVA they are not needed to find the current.',
    ],
  };
}

// ---- 3. Wire size for a maximum voltage drop -------------------------------------------

// Standard metric cross sections (IEC 60228) and the AWG and kcmil sizes in
// increasing area. 1 kcmil = 1,000 circular mils = 0.506707479 mm².
export const PW_KCMIL = 0.506707479;
export const PW_MM2_SIZES = [0.5, 0.75, 1, 1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240, 300, 400, 500, 630];
export const PW_AWG_LIST = [
  ...['24', '22', '20', '18', '16', '14', '12', '10', '8', '6', '4', '3', '2', '1', '1/0', '2/0', '3/0', '4/0'].map((g) => [`${g} AWG`, phAwgArea(PH_AWG[g])]),
  ...[250, 300, 350, 400, 500, 600, 750, 1000].map((k) => [`${k} kcmil`, k * PW_KCMIL]),
];
export const PW_WIRE_MAX = { length: 1e4, current: 2000, voltage: 1000, maxDrop: 20, tempMin: -40, tempMax: 150 };

export function pwWireSize({ phase = 'single', material = 'cu', length, lUnit = 'm', current, voltage, maxDrop = 3, temp = 20, sizes = 'mm2' }) {
  const factor = pick({ single: 2, three: Math.sqrt(3) }, phase, 'phase');
  const rho20 = pick(PH_RHO20, material, 'material');
  const lk = pick({ m: 1, ft: SN_FT }, lUnit, 'lUnit');
  pick({ mm2: 1, awg: 1 }, sizes, 'sizes');
  const L = pos(length, 'length', PW_WIRE_MAX.length) * lk;
  const I = pos(current, 'current', PW_WIRE_MAX.current);
  const V = pos(voltage, 'voltage', PW_WIRE_MAX.voltage);
  const pct = need(maxDrop, 'maxDrop', { min: 0, exclusiveMin: true, max: PW_WIRE_MAX.maxDrop });
  const T = need(temp, 'temp', { min: PW_WIRE_MAX.tempMin, max: PW_WIRE_MAX.tempMax });
  const rho = rho20 * (1 + PH_ALPHA20[material] * (T - 20));
  const allowed = (pct / 100) * V;
  const minArea = (factor * L * I * rho) / allowed;
  const drop = (a) => (factor * L * I * rho) / a;
  const metric = PW_MM2_SIZES.find((s) => s >= minArea * (1 - 1e-9));
  const awg = PW_AWG_LIST.find(([, a]) => a >= minArea * (1 - 1e-9));
  const list = sizes === 'awg' ? PW_AWG_LIST : PW_MM2_SIZES.map((s) => [`${s} mm²`, s]);
  const assumptions = [
    'Sized only by the voltage drop you allow: current carrying capacity, insulation, installation method and local electrical rules are not checked.',
    'Resistance only, at the conductor temperature you enter; reactance and the power factor are not included.',
  ];
  if (!metric || !awg) assumptions.push('The minimum area is larger than the biggest size listed: use parallel conductors or a higher voltage, with a qualified designer.');
  return {
    values: {
      result: qty(minArea, 'mm²'), kcmil: qty(minArea / PW_KCMIL, 'kcmil'),
      allowed: qty(allowed, 'V'),
      metric: metric ? qty(metric, 'mm²') : null,
      metricDrop: metric ? round((drop(metric) / V) * 100, 2) : null,
      awg: awg ? awg[0] : null,
      awgArea: awg ? qty(awg[1], 'mm²') : null,
      awgDrop: awg ? round((drop(awg[1]) / V) * 100, 2) : null,
      rows: list.map(([label, a]) => {
        const d = drop(a);
        return { size: label, area: round(a, 2), drop: qty(d, 'V'), pct: round((d / V) * 100, 2), ok: d <= allowed * (1 + 1e-9) ? 'ok' : 'over' };
      }),
    },
    assumptions,
  };
}

// ---- 4. Time dilation ------------------------------------------------------------------

const SPEED_UNITS = { c: [PW_C, 'c'], kms: [1000, 'km/s'], kmh: [1 / 3.6, 'km/h'], mph: [PW_MPH, 'mph'], ms: [1, 'm/s'] };
const TIME_UNITS = { s: [1, 's'], min: [60, 'min'], h: [3600, 'h'], days: [PW_DAY, 'days'], years: [PW_YEAR, 'years'] };
const BODY_MASS = { earth: [PW_MASS.earth, 'Earth masses'], sun: [PW_MASS.sun, 'solar masses'], jupiter: [PW_MASS.jupiter, 'Jupiter masses'], kg: [1, 'kg'] };
const R_UNITS = { km: [1000, 'km'], mi: [PW_MILE, 'mi'], m: [1, 'm'] };
export const PW_TD_MAX = { time: 1e9, speed: 1.1e9, mass: 1e45, radius: 1e15 };
const BETAS = [0.1, 0.5, 0.8, 0.9, 0.99, 0.999];
const RADII = [1, 2, 5, 10, 100];

// ln of the clock rate dτ/dt: special relativity sqrt(1 - β²) times the
// gravitational factor sqrt(1 - rs / r). log1p keeps tiny effects exact.
const lnRate = (beta2, rsr) => 0.5 * Math.log1p(-beta2) + 0.5 * Math.log1p(-rsr);

export function pwTimeDilation({ mode = 'velocity', given = 'traveller', time, tUnit = 'years', speed, sUnit = 'c', mass, mUnit = 'earth', radius, rUnit = 'km' }) {
  const useV = pick({ velocity: true, gravity: false, both: true }, mode, 'mode');
  const useG = mode !== 'velocity';
  const [tk, tu] = pick(TIME_UNITS, tUnit, 'tUnit');
  const tIn = pos(time, 'time', PW_TD_MAX.time) * tk;
  let v = 0; let beta2 = 0;
  if (useV) {
    const [sk] = pick(SPEED_UNITS, sUnit, 'sUnit');
    v = pos(speed, 'speed', PW_TD_MAX.speed) * sk;
    if (v >= PW_C) throw new EngineInputError('above_max', 'speed');
    beta2 = (v / PW_C) ** 2;
  }
  let rs = 0; let r = 0; let rk = 1; let ru = 'km';
  if (useG) {
    const [mk] = pick(BODY_MASS, mUnit, 'mUnit');
    [rk, ru] = pick(R_UNITS, rUnit, 'rUnit');
    rs = (2 * PW_G * pos(mass, 'mass', PW_TD_MAX.mass) * mk) / (PW_C * PW_C);
    r = pos(radius, 'radius', PW_TD_MAX.radius) * rk;
    if (rs >= r) throw new EngineInputError('below_min', 'radius');
  }
  const given1 = pick({ traveller: true, observer: false }, given, 'given');
  const at = (b2, rsr) => {
    const ln = lnRate(b2, rsr);
    const tau = given1 ? tIn : tIn * Math.exp(ln);
    const t = given1 ? tIn * Math.exp(-ln) : tIn;
    const diff = given1 ? tIn * Math.expm1(-ln) : -tIn * Math.expm1(ln);
    return { ln, tau, t, diff, perDay: -Math.expm1(ln) * PW_DAY };
  };
  const main = at(beta2, useG ? rs / r : 0);
  const rows = useV
    ? BETAS.map((b) => { const x = at(b * b, useG ? rs / r : 0); return { at: qty(b, 'c'), gamma: round(1 / Math.sqrt(1 - b * b), 4), other: qty((given1 ? x.t : x.tau) / tk, tu), perDay: pwTime(x.perDay) }; })
    : RADII.map((m) => { const x = at(0, rs / (r * m)); return { at: qty((r * m) / rk, ru), gamma: round(Math.exp(-x.ln), 4), other: qty((given1 ? x.t : x.tau) / tk, tu), perDay: pwTime(x.perDay) }; });
  return {
    values: {
      result: qty((given1 ? main.t : main.tau) / tk, tu),
      traveller: qty(main.tau / tk, tu), observer: qty(main.t / tk, tu),
      difference: pwTime(main.diff), perDay: pwTime(main.perDay),
      gamma: useV ? round(1 / Math.sqrt(1 - beta2), 6) : null,
      speedKms: useV ? qty(v / 1000, 'km/s') : null,
      beta: useV ? qty(v / PW_C, 'c') : null,
      travelled: useV ? (v * main.t >= 0.01 * PW_LY ? qty((v * main.t) / PW_LY, 'light-years') : qty((v * main.t) / 1000, 'km')) : null,
      rs: useG ? pwLength(rs) : null,
      rows,
    },
    assumptions: [
      'Special relativity: the moving clock runs slow by the factor √(1 - v²/c²) for an observer at rest, at a constant speed.',
      'Gravity: a clock at rest at a distance r from the centre of a non rotating mass runs slow by √(1 - rs/r) compared with a clock far away.',
    ],
  };
}

// ---- 5. Mass energy equivalence --------------------------------------------------------

// 1 dalton (unified atomic mass unit) = 1.66053906660e-27 kg (CODATA 2018).
export const PW_DALTON = 1.6605390666e-27;
const M_UNITS = { kg: [1, 'kg'], g: [1e-3, 'g'], mg: [1e-6, 'mg'], lb: [SN_LB, 'lb'], u: [PW_DALTON, 'u'] };
const E_UNITS = { j: [1, 'J'], mj: [1e6, 'MJ'], kwh: [3.6e6, 'kWh'], gwh: [3.6e12, 'GWh'], mev: [1e6 * SN_E, 'MeV'], kt: [PW_TNT * 1000, 'kt TNT'] };
export const PW_ME_MAX = { mass: 1e30, energy: 1e40 };

export function pwMassEnergy({ find = 'energy', mass, mUnit = 'g', energy, eUnit = 'kwh' }) {
  const [mk, mu] = pick(M_UNITS, mUnit, 'mUnit');
  const [ek, eu] = pick(E_UNITS, eUnit, 'eUnit');
  const c2 = PW_C * PW_C;
  let m; let E; let result;
  if (find === 'energy') { m = pos(mass, 'mass', PW_ME_MAX.mass) * mk; E = m * c2; result = qty(E / ek, eu); }
  else if (find === 'mass') { E = pos(energy, 'energy', PW_ME_MAX.energy) * ek; m = E / c2; result = mUnit === 'u' ? qty(m / mk, mu) : pwMass(m); }
  else throw new EngineInputError('invalid_option', 'find');
  return {
    values: {
      result,
      joules: pwScaled(E, 'J'), kwh: pwKwh(E), tnt: pwTntQty(E), ev: E / SN_E < 1e19 ? pwScaled(E / SN_E, 'eV') : null,
      kg: pwMass(m), sci: snSci(E, 4),
      rows: [step('mass', pwMass(m)), step('c2', qty(c2, 'm²/s²')), step('energy', pwScaled(E, 'J'))],
    },
    assumptions: [
      'E = mc² gives the energy equivalent of the whole mass, as if it were all converted.',
      'Real processes release only a small part of it: fission about 0.1% of the fuel mass, fusion of hydrogen to helium about 0.7%.',
    ],
  };
}

// ---- 6. Schwarzschild radius ---------------------------------------------------------------

export const PW_SR_MAX = { mass: 1e45, radius: 1e20 };
const SR_RADIUS = { km: [1000, 'km'], m: [1, 'm'], mm: [1e-3, 'mm'], au: [PW_AU, 'au'] };
const SR_REFS = [['earth', PW_MASS.earth], ['jupiter', PW_MASS.jupiter], ['sun', PW_MASS.sun], ['sun10', 10 * PW_MASS.sun], ['sun1m', 1e6 * PW_MASS.sun], ['sun1b', 1e9 * PW_MASS.sun]];
const rsOf = (M) => (2 * PW_G * M) / (PW_C * PW_C);
const hawking = (M) => (PW_HBAR * PW_C ** 3) / (8 * Math.PI * PW_G * M * SN_K);

export function pwSchwarzschild({ find = 'radius', mass, mUnit = 'sun', radius, rUnit = 'km' }) {
  const [mk, mu] = pick(BODY_MASS, mUnit, 'mUnit');
  const [rk, ru] = pick(SR_RADIUS, rUnit, 'rUnit');
  let M; let rs; let result;
  if (find === 'radius') { M = need(mass, 'mass', { min: 1e-3, max: PW_SR_MAX.mass }) * mk; rs = rsOf(M); result = pwLength(rs); }
  else if (find === 'mass') { rs = pos(radius, 'radius', PW_SR_MAX.radius) * rk; M = (rs * PW_C * PW_C) / (2 * PW_G); result = qty(M / mk, mu); }
  else throw new EngineInputError('invalid_option', 'find');
  return {
    values: {
      result, rs: pwLength(rs), diameter: pwLength(2 * rs), circumference: pwLength(2 * Math.PI * rs),
      photon: pwLength(1.5 * rs), isco: pwLength(3 * rs),
      sun: M >= 1e-6 * PW_MASS.sun ? qty(M / PW_MASS.sun, 'solar masses') : null, earth: M >= 1e-6 * PW_MASS.earth ? qty(M / PW_MASS.earth, 'Earth masses') : null,
      sci: `${snSci(rs, 5)} m`, kgSci: `${snSci(M, 5)} kg`,
      temperature: pwScaled(hawking(M), 'K'),
      rows: SR_REFS.map(([key, m]) => ({ body: key, rs: pwLength(rsOf(m)), temperature: pwScaled(hawking(m), 'K') })),
    },
    assumptions: [
      'A non rotating, uncharged black hole (Schwarzschild solution of general relativity).',
      'The radius is the size the mass would need to be squeezed into to become a black hole; a planet or star of that mass is far larger.',
    ],
  };
}

// ---- 7. Snell's law ------------------------------------------------------------------------

// Typical refractive indices for yellow light (589 nm) at room temperature.
export const PW_MEDIA = { vacuum: 1, air: 1.000293, water: 1.333, ice: 1.309, ethanol: 1.361, acrylic: 1.49, crown: 1.52, polycarbonate: 1.586, flint: 1.62, sapphire: 1.77, diamond: 2.417 };
export const PW_N_MAX = { min: 1, max: 5 };
const deg = (x) => round(x / RAD, 2);

// Fresnel reflectance for unpolarised light, from medium n1 into n2.
export function pwReflectance(n1, n2, i, t) {
  const ci = Math.cos(i); const ct = Math.cos(t);
  const rs = ((n1 * ci - n2 * ct) / (n1 * ci + n2 * ct)) ** 2;
  const rp = ((n1 * ct - n2 * ci) / (n1 * ct + n2 * ci)) ** 2;
  return (rs + rp) / 2;
}

export function pwSnell({ find = 'refraction', angle, medium1 = 'air', n1, medium2 = 'water', n2 }) {
  const N1 = medium1 === 'custom' ? need(n1, 'n1', PW_N_MAX) : pick(PW_MEDIA, medium1, 'medium1');
  const N2 = medium2 === 'custom' ? need(n2, 'n2', PW_N_MAX) : pick(PW_MEDIA, medium2, 'medium2');
  const a = need(angle, 'angle', { min: 0, max: 90 }) * RAD;
  let i; let t;
  if (find === 'refraction') { i = a; const s = (N1 / N2) * Math.sin(i); t = s <= 1 ? Math.asin(s) : null; }
  else if (find === 'incidence') {
    t = a; const s = (N2 / N1) * Math.sin(t);
    if (s > 1) throw new EngineInputError('above_max', 'angle');
    i = Math.asin(s);
  } else throw new EngineInputError('invalid_option', 'find');
  const R = t === null ? 1 : pwReflectance(N1, N2, i, t);
  const row = (x) => {
    const s = (N1 / N2) * Math.sin(x * RAD);
    const tt = s <= 1 ? Math.asin(s) : null;
    return { incidence: qty(x, '°'), refraction: tt === null ? null : qty(deg(tt), '°'), reflect: round((tt === null ? 1 : pwReflectance(N1, N2, x * RAD, tt)) * 100, 2), state: tt === null ? 'tir' : 'refracted' };
  };
  return {
    values: {
      result: find === 'refraction' ? (t === null ? null : qty(deg(t), '°')) : qty(deg(i), '°'),
      incidence: qty(deg(i), '°'), refraction: t === null ? null : qty(deg(t), '°'),
      state: t === null ? 'tir' : 'refracted',
      critical: N1 > N2 ? qty(deg(Math.asin(N2 / N1)), '°') : null,
      brewster: qty(deg(Math.atan(N2 / N1)), '°'),
      deviation: t === null ? null : qty(Math.abs(deg(i) - deg(t)), '°'),
      reflect: round(R * 100, 2), transmit: round((1 - R) * 100, 2),
      n1: round(N1, 6), n2: round(N2, 6),
      v1: qty(PW_C / N1 / 1000, 'km/s'), v2: qty(PW_C / N2 / 1000, 'km/s'),
      rows: [0, 10, 20, 30, 40, 50, 60, 70, 80, 89].map(row),
    },
    assumptions: [
      'Angles are measured from the normal, the line at right angles to the surface.',
      'The refractive indices of the listed materials are typical values for yellow light; they change slightly with the colour of the light and the temperature.',
    ],
  };
}

// ---- 8. Carnot efficiency -----------------------------------------------------------------

export const PW_CARNOT_MAX = { temp: 1e5, heat: 1e12 };
const toK = (v, unit, field) => {
  const K = unit === 'c' ? v + 273.15 : unit === 'f' ? (v + 459.67) * (5 / 9) : v;
  if (K < 0) throw new EngineInputError('below_absolute_zero', field);
  return K;
};

export function pwCarnot({ unit = 'c', hot, cold, heat = 100 }) {
  pick({ c: 1, f: 1, k: 1 }, unit, 'unit');
  const Th = toK(need(hot, 'hot', { min: -459.67, max: PW_CARNOT_MAX.temp }), unit, 'hot');
  const Tc = toK(need(cold, 'cold', { min: -459.67, max: PW_CARNOT_MAX.temp }), unit, 'cold');
  if (Tc >= Th) throw new EngineInputError('above_max', 'cold');
  const Q = pos(heat, 'heat', PW_CARNOT_MAX.heat);
  const eta = 1 - Tc / Th;
  return {
    values: {
      result: round(eta * 100, 2),
      work: qty(eta * Q, ''), rejected: qty((1 - eta) * Q, ''),
      copCooling: round(Tc / (Th - Tc), 3), copHeating: round(Th / (Th - Tc), 3),
      hotK: qty(Th, 'K'), coldK: qty(Tc, 'K'), deltaK: qty(Th - Tc, 'K'),
      rows: [step('hotK', qty(Th, 'K')), step('coldK', qty(Tc, 'K')), step('ratio', qty(Tc / Th, '')), step('eta', qty(eta * 100, '%')), step('work', qty(eta * Q, ''))],
    },
    assumptions: [
      'The Carnot limit is the most any heat engine can turn into work between these two temperatures; real engines reach well below it.',
      'Temperatures are converted to kelvin before dividing: the formula only works on the absolute scale.',
    ],
  };
}

// ---- 9. Doppler effect for sound ---------------------------------------------------------

const D_UNITS = { ms: [1, 'm/s'], kmh: [1 / 3.6, 'km/h'], mph: [PW_MPH, 'mph'] };
export const PW_DOP_MAX = { freq: 1e7, sound: 1e5, speed: 1e5 };
const semis = (r) => round(12 * Math.log2(r), 2);

export function pwDoppler({ unit = 'ms', freq, sound, vs, sDir = 'towards', vo, oDir = 'towards' }) {
  const [uk, uu] = pick(D_UNITS, unit, 'unit');
  const f = pos(freq, 'freq', PW_DOP_MAX.freq);
  const c = pos(sound, 'sound', PW_DOP_MAX.sound) * uk;
  const s = nonNeg(vs, 'vs', PW_DOP_MAX.speed) * uk;
  const o = nonNeg(vo, 'vo', PW_DOP_MAX.speed) * uk;
  const ss = pick({ towards: 1, away: -1 }, sDir, 'sDir');
  const so = pick({ towards: 1, away: -1 }, oDir, 'oDir');
  if (s >= c && ss === 1) throw new EngineInputError('above_max', 'vs');
  if (o >= c && so === -1) throw new EngineInputError('above_max', 'vo');
  const heard = (a, b) => (f * (c + b * o)) / (c - a * s);
  const fx = heard(ss, so);
  const fa = s < c ? heard(1, 1) : null;
  const fr = o < c ? heard(-1, -1) : null;
  const row = (key, x) => ({ case: key, freq: x === null ? null : qty(x, 'Hz'), shift: x === null ? null : qty(x - f, 'Hz'), semitones: x === null ? null : semis(x / f) });
  return {
    values: {
      result: qty(fx, 'Hz'), shift: qty(fx - f, 'Hz'), ratio: round(fx / f, 5), semitones: semis(fx / f),
      approach: fa === null ? null : qty(fa, 'Hz'), recede: fr === null ? null : qty(fr, 'Hz'),
      passDrop: fa === null || fr === null ? null : semis(fa / fr),
      wavelength: qty((c - ss * s) / f, 'm'), wavelengthRest: qty(c / f, 'm'),
      sound: qty(c / uk, uu),
      rows: [row('entered', fx), row('approach', fa), row('recede', fr)],
    },
    assumptions: [
      'Source and observer move along the line joining them, at constant speeds, in still air.',
      'The speed of sound is the value you enter: about 343 m/s in air at 20 °C.',
    ],
  };
}

// ---- 10. Redshift ------------------------------------------------------------------------

const L_UNITS = { nm: [1, 'nm'], a: [0.1, 'Å'], um: [1000, 'µm'] };
export const PW_Z_MAX = { wave: 1e9, z: 1e4, h0Min: 1, h0Max: 200 };
const C_KMS = PW_C / 1000;

export function pwRedshift({ mode = 'wavelengths', lUnit = 'nm', emitted, observed, z, velocity, h0 = 70 }) {
  const [lk, lu] = pick(L_UNITS, lUnit, 'lUnit');
  const H0 = need(h0, 'h0', { min: PW_Z_MAX.h0Min, max: PW_Z_MAX.h0Max });
  const lam0 = pos(emitted, 'emitted', PW_Z_MAX.wave) * lk;
  let Z;
  if (mode === 'wavelengths') Z = (pos(observed, 'observed', PW_Z_MAX.wave) * lk) / lam0 - 1;
  else if (mode === 'z') Z = need(z, 'z', { min: -1, exclusiveMin: true, max: PW_Z_MAX.z });
  else if (mode === 'velocity') {
    const b = need(velocity, 'velocity', { min: -C_KMS, exclusiveMin: true, max: C_KMS }) / C_KMS;
    if (b >= 1) throw new EngineInputError('above_max', 'velocity');
    Z = Math.sqrt((1 + b) / (1 - b)) - 1;
  } else throw new EngineInputError('invalid_option', 'mode');
  const s = (1 + Z) ** 2;
  const beta = (s - 1) / (s + 1);
  const cz = C_KMS * Z;
  const hubble = Z > 0 && Z <= 0.1;
  const dMpc = cz / H0;
  return {
    values: {
      result: qty(Z, ''), onePlusZ: qty(1 + Z, ''),
      kind: Math.abs(Z) < 1e-12 ? 'none' : Z > 0 ? 'red' : 'blue',
      velocity: qty(beta * C_KMS, 'km/s'), beta: qty(beta, 'c'), cz: qty(cz, 'km/s'),
      distance: hubble ? qty(dMpc, 'Mpc') : null,
      distanceLy: hubble ? qty((dMpc * PW_PC) / PW_LY, 'million light-years') : null,
      observed: qty((lam0 * (1 + Z)) / lk, lu), shift: qty((lam0 * Z) / lk, lu),
      rows: [step('ratio', qty(1 + Z, '')), step('z', qty(Z, '')), step('beta', qty(beta, 'c')), step('cz', qty(cz, 'km/s')), step('distance', hubble ? qty(dMpc, 'Mpc') : null)],
    },
    assumptions: [
      'The velocity is the relativistic Doppler speed along the line of sight; for distant galaxies the redshift comes from the expansion of space, so it is a speed equivalent, not a measured motion.',
      'The Hubble distance d = cz / H0 is shown only for redshifts from 0 to 0.1, where the linear law is a fair approximation.',
    ],
  };
}

// ---- 11. RLC impedance ------------------------------------------------------------------------

const LU = { h: 1, mh: 1e-3, uh: 1e-6 };
const CU = { uf: 1e-6, nf: 1e-9, pf: 1e-12 };
const FU = { hz: 1, khz: 1e3, mhz: 1e6 };
export const PW_RLC_MAX = { r: 1e9, l: 1e6, c: 1e9, freq: 1e9, voltage: 1e6 };
const SWEEP_F0 = [0.1, 0.25, 0.5, 0.8, 0.9, 1, 1.1, 1.25, 2, 4, 10];
const SWEEP_F = [0.1, 0.5, 1, 2, 10];

// Complex impedance [re, im] of the circuit at angular frequency w; a value of
// 0 leaves the part out (no resistor, coil or capacitor in that place).
export function pwImpedance(circuit, R, L, C, w) {
  if (circuit === 'series') return [R, (L > 0 ? w * L : 0) - (C > 0 ? 1 / (w * C) : 0)];
  const G = R > 0 ? 1 / R : 0;
  const B = (C > 0 ? w * C : 0) - (L > 0 ? 1 / (w * L) : 0);
  const y2 = G * G + B * B;
  if (y2 === 0) return null;
  return [G / y2, -B / y2];
}

export function pwRlc({ circuit = 'series', r, l, lUnit = 'mh', c, cUnit = 'uf', freq, fUnit = 'hz', voltage = 10 }) {
  pick({ series: 1, parallel: 1 }, circuit, 'circuit');
  const R = nonNeg(r, 'r', PW_RLC_MAX.r);
  const L = nonNeg(l, 'l', PW_RLC_MAX.l) * pick(LU, lUnit, 'lUnit');
  const C = nonNeg(c, 'c', PW_RLC_MAX.c) * pick(CU, cUnit, 'cUnit');
  const f = pos(freq, 'freq', PW_RLC_MAX.freq) * pick(FU, fUnit, 'fUnit');
  const V = pos(voltage, 'voltage', PW_RLC_MAX.voltage);
  if (R === 0 && L === 0 && C === 0) throw new EngineInputError('required', 'r');
  const w = 2 * Math.PI * f;
  const Z = pwImpedance(circuit, R, L, C, w);
  if (!Z) throw new EngineInputError('division_by_zero', 'freq');
  const mag = Math.hypot(Z[0], Z[1]);
  const phase = Math.atan2(Z[1], Z[0]) / RAD;
  const f0 = L > 0 && C > 0 ? 1 / (2 * Math.PI * Math.sqrt(L * C)) : null;
  const Q = f0 === null || R === 0 ? null : circuit === 'series' ? Math.sqrt(L / C) / R : R * Math.sqrt(C / L);
  const sweep = (f0 ? SWEEP_F0.map((m) => m * f0) : SWEEP_F.map((m) => m * f)).map((x) => {
    const z = pwImpedance(circuit, R, L, C, 2 * Math.PI * x);
    return { freq: pwScaled(x, 'Hz'), impedance: z ? pwScaled(Math.hypot(z[0], z[1]), 'Ω') : null, phase: z ? qty(round(Math.atan2(z[1], z[0]) / RAD, 2), '°') : null };
  });
  const I = mag > 0 ? V / mag : null;
  return {
    values: {
      result: pwScaled(mag, 'Ω'), phase: qty(round(phase, 2), '°'),
      nature: Math.abs(phase) < 1e-9 ? 'resistive' : phase > 0 ? 'inductive' : 'capacitive',
      resistance: pwScaled(Z[0], 'Ω'), reactance: pwScaled(Z[1], 'Ω'),
      xl: L > 0 ? pwScaled(w * L, 'Ω') : null, xc: C > 0 ? pwScaled(1 / (w * C), 'Ω') : null,
      f0: f0 === null ? null : pwScaled(f0, 'Hz'),
      q: Q === null ? null : round(Q, 3), bandwidth: Q === null ? null : pwScaled(f0 / Q, 'Hz'),
      current: I === null ? null : pwScaled(I, 'A'), pf: round(Math.cos(phase * RAD), 4),
      power: I === null ? null : pwScaled(V * I * Math.cos(phase * RAD), 'W'),
      rows: sweep,
    },
    assumptions: [
      'Ideal parts: the coil has no resistance of its own and the capacitor no leakage. A value of 0 leaves that part out of the circuit.',
      'A positive phase angle means the circuit is inductive (the current lags the voltage); a negative one means it is capacitive.',
    ],
  };
}

// ---- 12. RMS voltage --------------------------------------------------------------------------

// Value / peak for waveforms symmetric about zero, with no DC offset. The
// average is the mean of the absolute value (the rectified average).
export const PW_WAVES = {
  sine: { rms: Math.SQRT1_2, avg: 2 / Math.PI },
  square: { rms: 1, avg: 1 },
  triangle: { rms: 1 / Math.sqrt(3), avg: 0.5 },
};
export const PW_RMS_MAX = 1e6;

export function pwRms({ wave = 'sine', given = 'rms', value }) {
  const w = pick(PW_WAVES, wave, 'wave');
  pick({ rms: 1, peak: 1, pp: 1, avg: 1 }, given, 'given');
  const x = pos(value, 'value', PW_RMS_MAX);
  const peakOf = (k) => x / (given === 'peak' ? 1 : given === 'pp' ? 2 : PW_WAVES[k][given]);
  const vp = peakOf(wave);
  return {
    values: {
      result: qty(given === 'rms' ? vp : vp * w.rms, 'V'),
      rms: qty(vp * w.rms, 'V'), peak: qty(vp, 'V'), pp: qty(2 * vp, 'V'), avg: qty(vp * w.avg, 'V'),
      crest: round(1 / w.rms, 4), form: round(w.rms / w.avg, 4),
      rows: Object.keys(PW_WAVES).map((k) => { const p = peakOf(k); return { wave: k, rms: qty(p * PW_WAVES[k].rms, 'V'), peak: qty(p, 'V'), pp: qty(2 * p, 'V'), avg: qty(p * PW_WAVES[k].avg, 'V') }; }),
    },
    assumptions: [
      'An ideal waveform, symmetric about zero, with no DC offset; the square wave has a 50% duty cycle.',
      'The average is the rectified average (the mean of the absolute value); the plain mean over a full cycle is zero.',
    ],
  };
}

// ---- 13. TNT equivalent ---------------------------------------------------------------------

const TE_UNITS = { j: [1, 'J'], kj: [1e3, 'kJ'], mj: [1e6, 'MJ'], gj: [1e9, 'GJ'], kwh: [3.6e6, 'kWh'], mwh: [3.6e9, 'MWh'], gwh: [3.6e12, 'GWh'], kcal: [4184, 'kcal'], btu: [SN_BTU, 'BTU'] };
const TT_UNITS = { g: [1e-6, 'g TNT'], kg: [1e-3, 'kg TNT'], t: [1, 't TNT'], kt: [1e3, 'kt TNT'], mt: [1e6, 'Mt TNT'] };
export const PW_TNT_MAX = { energy: 1e30, tnt: 1e12 };

export function pwTnt({ direction = 'toTnt', energy, eUnit = 'kwh', tnt, tUnit = 't' }) {
  const [ek, eu] = pick(TE_UNITS, eUnit, 'eUnit');
  const [tk] = pick(TT_UNITS, tUnit, 'tUnit');
  let J; let result;
  if (direction === 'toTnt') { J = pos(energy, 'energy', PW_TNT_MAX.energy) * ek; result = pwTntQty(J); }
  else if (direction === 'fromTnt') { J = pos(tnt, 'tnt', PW_TNT_MAX.tnt) * tk * PW_TNT; result = qty(J / ek, eu); }
  else throw new EngineInputError('invalid_option', 'direction');
  const tonnes = J / PW_TNT;
  return {
    values: {
      result, joules: pwScaled(J, 'J'), kwh: pwKwh(J), tonnes: qty(tonnes, 't TNT'),
      kg: qty(tonnes * 1000, 'kg TNT'),
      mass: pwMass(J / (PW_C * PW_C)),
      rows: Object.entries(TT_UNITS).map(([k, [f, u]]) => ({ unit: k, value: qty(tonnes / f, u) })),
    },
    assumptions: [
      'One tonne of TNT is defined as 4.184 x 10⁹ J (one gram as 4,184 J); real TNT releases a little more or less depending on how it is measured.',
      'A conversion of energy only: it says nothing about how fast the energy is released or its effects.',
    ],
  };
}

export const ENGINES = {
  EVERYDAY: { pwEarthCurvature, pwThreePhase, pwWireSize, pwTimeDilation, pwMassEnergy, pwSchwarzschild, pwSnell, pwCarnot, pwDoppler, pwRedshift, pwRlc, pwRms, pwTnt },
};
