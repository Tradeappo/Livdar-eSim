// Family physics: engine functions (owned by its builder).
//
// Everyday mechanics and electrics: potential energy, free fall, average
// velocity, acceleration, voltage drop in a cable, resistor colour codes,
// two-part mixing ratios, salt for a saltwater pool and aquarium volume.
// Pure functions; every input is checked here. Unit factors are the exact
// NIST SP 811 values; standard gravity is 9.80665 m/s² (exact). The surface
// gravity of other bodies is read from the science family (NASA fact sheet).

import { EngineInputError, round } from '../../core.js';
import { figure } from '../../figure.js';
import { SN_BODIES, SN_G0, SN_LB, SN_FT, SN_IN, SN_GAL, SN_LBF, SN_FTLBF, snSig, snOut, snScaled } from '../science/engines.js';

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
const nf = (d) => new Intl.NumberFormat('en-GB', { maximumFractionDigits: d });

export const PH_G0 = SN_G0;
export const PH_MPH = 0.44704; // m/s, exact (1 mile = 1,609.344 m)
export const PH_MILE = 1609.344; // m, exact
export const PH_KNOT = 1852 / 3600; // m/s, exact
export const PH_LITRE_GAL = SN_GAL * 1000; // litres in a US gallon, 3.785411784
export const PH_LITRE_FLOZ = PH_LITRE_GAL / 128; // litres in a US fluid ounce
export const PH_LITRE_UKGAL = 4.54609; // litres in an imperial gallon, exact
export const PH_LITRE_IN3 = SN_IN ** 3 * 1000; // litres in a cubic inch, 0.016387064

// Speeds in m/s.
export const PH_SPEED = { kmh: [1 / 3.6, 'km/h'], mph: [PH_MPH, 'mph'], ms: [1, 'm/s'], fts: [SN_FT, 'ft/s'], kn: [PH_KNOT, 'knots'] };
const BODY_NAMES = { earth: 'Earth (standard gravity)', moon: 'Moon', mercury: 'Mercury', venus: 'Venus', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune', pluto: 'Pluto' };

// Time steps for a motion table: a quarter second for short motions, then
// whole seconds (or larger steps) with at most 30 rows; the end time is the
// last row.
export function phSteps(T) {
  const step = T < 3 ? (T < 1 ? 0.1 : 0.25) : [1, 2, 5, 10, 30, 60, 120, 300].find((s) => T / s <= 30) || 600;
  const out = [];
  for (let i = 1; i * step < T - 1e-9 && out.length < 40; i += 1) out.push(round(i * step, 6));
  out.push(T);
  return out;
}

// ---- 1. Potential energy ---------------------------------------------------------

export const PH_E_UNITS = { j: [1, 'J'], kj: [1000, 'kJ'], wh: [3600, 'Wh'], kcal: [4184, 'kcal'], ftlbf: [SN_FTLBF, 'ft lbf'] };
export const PH_M_UNITS = { kg: [1, 'kg'], g: [1e-3, 'g'], lb: [SN_LB, 'lb'] };
export const PH_H_UNITS = { m: [1, 'm'], cm: [0.01, 'cm'], ft: [SN_FT, 'ft'], in: [SN_IN, 'in'] };
export const PH_K_UNITS = { nm: [1, 'N/m'], nmm: [1000, 'N/mm'], lbfin: [SN_LBF / SN_IN, 'lbf/in'] };
export const PH_X_UNITS = { m: [1, 'm'], cm: [0.01, 'cm'], mm: [1e-3, 'mm'], in: [SN_IN, 'in'] };
export const PH_PE_MAX = { energy: 1e12, mass: 1e9, height: 1e6, k: 1e9, x: 1e4 };
const STRETCH = [[0.25, 'A quarter of the stretch'], [0.5, 'Half the stretch'], [0.75, 'Three quarters'], [1, 'Your stretch'], [1.5, '1.5 times the stretch'], [2, 'Twice the stretch']];

export function phPotentialEnergy({ mode = 'gravity', find = 'energy', energy, eUnit = 'j', mass, mUnit = 'kg', height, hUnit = 'm', body = 'earth', findSpring = 'energy', k, kUnit = 'nm', x, xUnit = 'cm' }) {
  const [ek, eu] = pick(PH_E_UNITS, eUnit, 'eUnit');
  if (mode === 'gravity') {
    const [mk, mu] = pick(PH_M_UNITS, mUnit, 'mUnit');
    const [hk, hu] = pick(PH_H_UNITS, hUnit, 'hUnit');
    let g = pick(SN_BODIES, body, 'body');
    let E; let m; let h; let result;
    if (find === 'energy') { m = pos(mass, 'mass', PH_PE_MAX.mass) * mk; h = pos(height, 'height', PH_PE_MAX.height) * hk; E = m * g * h; result = qty(E / ek, eu); }
    else if (find === 'mass') { E = pos(energy, 'energy', PH_PE_MAX.energy) * ek; h = pos(height, 'height', PH_PE_MAX.height) * hk; m = E / (g * h); result = qty(m / mk, mu); }
    else if (find === 'height') { E = pos(energy, 'energy', PH_PE_MAX.energy) * ek; m = pos(mass, 'mass', PH_PE_MAX.mass) * mk; h = E / (m * g); result = qty(h / hk, hu); }
    else if (find === 'gravity') { E = pos(energy, 'energy', PH_PE_MAX.energy) * ek; m = pos(mass, 'mass', PH_PE_MAX.mass) * mk; h = pos(height, 'height', PH_PE_MAX.height) * hk; g = E / (m * h); result = qty(g, 'm/s²'); }
    else throw new EngineInputError('invalid_option', 'find');
    return {
      values: {
        result,
        joules: snScaled(E, 'J'), kwh: qty(E / 3.6e6, 'kWh'), kcal: qty(E / 4184, 'kcal'), ftlbf: qty(E / SN_FTLBF, 'ft lbf'),
        kg: qty(m, 'kg'), metres: qty(h, 'm'), feet: qty(h / SN_FT, 'ft'),
        g: qty(g, 'm/s²'), gRatio: round(g / SN_G0, 3),
        speed: qty(Math.sqrt(2 * g * h), 'm/s'), speedKmh: qty(Math.sqrt(2 * g * h) * 3.6, 'km/h'),
        springForce: null, kNm: null, stretchM: null,
        rows: Object.entries(SN_BODIES).map(([b, gb]) => ({ label: BODY_NAMES[b], input: { n: gb, u: 'm/s²' }, energy: snScaled(m * gb * h, 'J') })),
      },
      assumptions: [
        'Gravitational potential energy E = m x g x h, measured from the height you count as zero.',
        'g is taken as constant over the height, which holds for heights small next to the radius of the body.',
      ],
    };
  }
  if (mode !== 'elastic') throw new EngineInputError('invalid_option', 'mode');
  const [kk, ku] = pick(PH_K_UNITS, kUnit, 'kUnit');
  const [xk, xu] = pick(PH_X_UNITS, xUnit, 'xUnit');
  let E; let K; let X; let result;
  if (findSpring === 'energy') { K = pos(k, 'k', PH_PE_MAX.k) * kk; X = pos(x, 'x', PH_PE_MAX.x) * xk; E = 0.5 * K * X * X; result = qty(E / ek, eu); }
  else if (findSpring === 'k') { E = pos(energy, 'energy', PH_PE_MAX.energy) * ek; X = pos(x, 'x', PH_PE_MAX.x) * xk; K = (2 * E) / (X * X); result = qty(K / kk, ku); }
  else if (findSpring === 'x') { E = pos(energy, 'energy', PH_PE_MAX.energy) * ek; K = pos(k, 'k', PH_PE_MAX.k) * kk; X = Math.sqrt((2 * E) / K); result = qty(X / xk, xu); }
  else throw new EngineInputError('invalid_option', 'findSpring');
  return {
    values: {
      result,
      joules: snScaled(E, 'J'), kwh: qty(E / 3.6e6, 'kWh'), kcal: qty(E / 4184, 'kcal'), ftlbf: qty(E / SN_FTLBF, 'ft lbf'),
      kg: null, metres: null, feet: null, g: null, gRatio: null, speed: null, speedKmh: null,
      springForce: snScaled(K * X, 'N'), kNm: qty(K, 'N/m'), stretchM: qty(X, 'm'),
      rows: STRETCH.map(([fct, label]) => ({ label, input: qty((X * fct) / xk, xu), energy: snScaled(0.5 * K * (X * fct) ** 2, 'J') })),
    },
    assumptions: [
      'Elastic potential energy E = 1/2 x k x x², for a spring that follows Hooke\'s law (force proportional to the stretch).',
      'The stretch or compression is measured from the spring\'s free length.',
    ],
  };
}

// ---- 2. Free fall ------------------------------------------------------------------

export const PH_FALL_MAX = { height: 1e5, time: 1000 };

export function phFreeFall({ given = 'height', height, time, units = 'metric', body = 'earth' }) {
  if (units !== 'metric' && units !== 'us') throw new EngineInputError('invalid_option', 'units');
  const g = pick(SN_BODIES, body, 'body');
  const lk = units === 'us' ? SN_FT : 1; const lu = units === 'us' ? 'ft' : 'm';
  const sk = units === 'us' ? SN_FT : 1; const su = units === 'us' ? 'ft/s' : 'm/s';
  const fk = units === 'us' ? PH_MPH : 1 / 3.6; const fu = units === 'us' ? 'mph' : 'km/h';
  let h; let T; let result;
  if (given === 'height') { h = pos(height, 'height', PH_FALL_MAX.height) * lk; T = Math.sqrt((2 * h) / g); result = qty(T, 's'); }
  else if (given === 'time') { T = pos(time, 'time', PH_FALL_MAX.time); h = 0.5 * g * T * T; result = qty(h / lk, lu); }
  else throw new EngineInputError('invalid_option', 'given');
  const v = g * T;
  return {
    values: {
      result,
      time: qty(T, 's'), distance: qty(h / lk, lu),
      speed: qty(v / sk, su), speedRoad: qty(v / fk, fu), average: qty(h / T / sk, su),
      g: qty(g, 'm/s²'),
      rows: phSteps(T).map((t) => ({ t: qty(t, 's'), fallen: qty((0.5 * g * t * t) / lk, lu), speed: qty((g * t) / sk, su), speedRoad: qty((g * t) / fk, fu) })),
    },
    assumptions: [
      'The object starts from rest and falls in a vacuum: air resistance is ignored.',
      'Gravity is constant over the fall: t = √(2h / g), v = g x t and h = 1/2 x g x t².',
    ],
  };
}

// ---- 3. Average velocity -------------------------------------------------------------

export const PH_D_UNITS = { m: [1, 'm'], km: [1000, 'km'], ft: [SN_FT, 'ft'], mi: [PH_MILE, 'mi'] };
export const PH_T_UNITS = { s: [1, 's'], min: [60, 'min'], h: [3600, 'h'] };
export const PH_AV_MAX = { distance: 1e7, time: 1e6, speed: 1e5, legs: 10 };

export function phAverageVelocity({ mode = 'displacement', distance, dUnit = 'km', time, tUnit = 'h', u, v, vUnit = 'kmh', legs = [] }) {
  const [dk, du] = pick(PH_D_UNITS, dUnit, 'dUnit');
  const [tk, tu] = pick(PH_T_UNITS, tUnit, 'tUnit');
  const [vk, vu] = pick(PH_SPEED, vUnit, 'vUnit');
  let D; let T; let avg; let mean = null; let accel = null; let rows;
  if (mode === 'displacement') {
    D = need(distance, 'distance', { min: -PH_AV_MAX.distance, max: PH_AV_MAX.distance }) * dk;
    T = pos(time, 'time', PH_AV_MAX.time) * tk;
    avg = D / T;
    rows = [{ label: 'Whole trip', distance: qty(D / dk, du), time: qty(T / tk, tu), speed: qty(avg / vk, vu), share: 100 }];
  } else if (mode === 'accel') {
    const U = need(u, 'u', { min: -PH_AV_MAX.speed, max: PH_AV_MAX.speed }) * vk;
    const V = need(v, 'v', { min: -PH_AV_MAX.speed, max: PH_AV_MAX.speed }) * vk;
    T = pos(time, 'time', PH_AV_MAX.time) * tk;
    avg = (U + V) / 2; D = avg * T; accel = qty((V - U) / T, 'm/s²');
    rows = [
      { label: 'Start', distance: null, time: null, speed: qty(U / vk, vu), share: null },
      { label: 'End', distance: null, time: null, speed: qty(V / vk, vu), share: null },
      { label: 'Average over the time', distance: qty(D / dk, du), time: qty(T / tk, tu), speed: qty(avg / vk, vu), share: 100 },
    ];
  } else if (mode === 'legs') {
    if (!Array.isArray(legs) || legs.length < 1) throw new EngineInputError('required', 'legs');
    if (legs.length > PH_AV_MAX.legs) throw new EngineInputError('above_max', 'legs');
    const parts = legs.map((l, i) => ({
      d: need(l.distance, `legs.${i}.distance`, { min: -PH_AV_MAX.distance, max: PH_AV_MAX.distance }) * dk,
      t: pos(l.time, `legs.${i}.time`, PH_AV_MAX.time) * tk,
    }));
    D = parts.reduce((a, p) => a + p.d, 0); T = parts.reduce((a, p) => a + p.t, 0);
    avg = D / T;
    mean = qty(parts.reduce((a, p) => a + p.d / p.t, 0) / parts.length / vk, vu);
    rows = parts.map((p, i) => ({ label: `Leg ${i + 1}`, distance: qty(p.d / dk, du), time: qty(p.t / tk, tu), speed: qty(p.d / p.t / vk, vu), share: round((p.t / T) * 100, 2) }));
    rows.push({ label: 'Whole trip', distance: qty(D / dk, du), time: qty(T / tk, tu), speed: qty(avg / vk, vu), share: 100 });
  } else throw new EngineInputError('invalid_option', 'mode');
  return {
    values: {
      result: qty(avg / vk, vu),
      ms: qty(avg, 'm/s'), kmh: qty(avg * 3.6, 'km/h'), mph: qty(avg / PH_MPH, 'mph'),
      distance: qty(D / dk, du), time: qty(T / tk, tu),
      mean, accel,
      rows,
    },
    assumptions: [
      'Average velocity = total displacement / total time; legs are weighted by the time they take, not counted equally.',
      'From a start and an end velocity, (u + v) / 2 is the average only when the acceleration is constant.',
    ],
  };
}

// ---- 4. Acceleration -------------------------------------------------------------------

export const PH_BENCH = { kmh100: [100 / 3.6, '0 to 100 km/h'], mph60: [60 * PH_MPH, '0 to 60 mph'] };
export const PH_ACC_MAX = { speed: 1e4, time: 3600, distance: 1e6 };
const PH_L_UNITS = { m: [1, 'm'], ft: [SN_FT, 'ft'] };

export function phAcceleration({ mode = 'velocity', u, v, vUnit = 'kmh', time, distance, dUnit = 'm', bench = 'kmh100' }) {
  const [vk, vu] = pick(PH_SPEED, vUnit, 'vUnit');
  const [dk, du] = pick(PH_L_UNITS, dUnit, 'dUnit');
  const T = pos(time, 'time', PH_ACC_MAX.time);
  let U; let V; let a; let other = null;
  if (mode === 'velocity') {
    U = nonNeg(u, 'u', PH_ACC_MAX.speed) * vk; V = nonNeg(v, 'v', PH_ACC_MAX.speed) * vk;
    a = (V - U) / T;
  } else if (mode === 'distance') {
    U = nonNeg(u, 'u', PH_ACC_MAX.speed) * vk; const D = pos(distance, 'distance', PH_ACC_MAX.distance) * dk;
    a = (2 * (D - U * T)) / (T * T); V = U + a * T;
  } else if (mode === 'sprint') {
    const [target] = pick(PH_BENCH, bench, 'bench');
    U = 0; V = target; a = V / T;
    const [otherKey] = Object.keys(PH_BENCH).filter((x) => x !== bench);
    other = { label: PH_BENCH[otherKey][1], time: qty(PH_BENCH[otherKey][0] / a, 's') };
  } else throw new EngineInputError('invalid_option', 'mode');
  const D = ((U + V) / 2) * T;
  return {
    values: {
      result: qty(a, 'm/s²'),
      fts2: qty(a / SN_FT, 'ft/s²'), g: qty(a / SN_G0, 'g'), kmhs: qty(a * 3.6, 'km/h per s'), mphs: qty(a / PH_MPH, 'mph per s'),
      start: qty(U / vk, vu), final: qty(V / vk, vu), distance: qty(D / dk, du), time: qty(T, 's'),
      otherLabel: other ? other.label : null, otherTime: other ? other.time : null,
      rows: phSteps(T).map((t) => ({ t: qty(t, 's'), speed: qty((U + a * t) / vk, vu), distance: qty((U * t + 0.5 * a * t * t) / dk, du) })),
    },
    assumptions: [
      'The acceleration is taken as constant over the time, so the result is the average acceleration.',
      'A negative acceleration means slowing down.',
    ],
  };
}

// ---- 5. Voltage drop ---------------------------------------------------------------------

// Resistivity at 20 °C in ohm mm²/m and its temperature coefficient per °C at
// 20 °C: annealed copper by the International Annealed Copper Standard
// (IEC 60028, NBS Handbook 100: 1/58 ohm mm²/m, 0.00393 per °C) and
// hard-drawn aluminium by IEC 60889 (0.028264 ohm mm²/m, 0.00403 per °C).
export const PH_RHO20 = { cu: 1 / 58, al: 0.028264 };
export const PH_ALPHA20 = { cu: 0.00393, al: 0.00403 };
export const PH_AWG = { '4/0': -3, '3/0': -2, '2/0': -1, '1/0': 0, ...Object.fromEntries(Array.from({ length: 24 }, (_, i) => [String(i + 1), i + 1])) };
// AWG diameter d = 0.005 in x 92^((36 - n) / 39) (ASTM B258); area = pi/4 x d².
export function phAwgArea(n) {
  const d = 0.127 * 92 ** ((36 - n) / 39);
  return (Math.PI / 4) * d * d;
}
export const PH_MM2_SIZES = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240];
export const PH_AWG_SIZES = ['14', '12', '10', '8', '6', '4', '3', '2', '1', '1/0', '2/0', '3/0', '4/0'];
export const PH_VD_MAX = { size: 1000, length: 1e4, current: 2000, voltage: 1000, tempMin: -40, tempMax: 150 };

export function phVoltageDrop({ phase = 'single', material = 'cu', sizeUnit = 'mm2', size, awg = '12', length, lUnit = 'm', current, voltage, temp = 20 }) {
  const factor = pick({ single: 2, three: Math.sqrt(3) }, phase, 'phase');
  const rho20 = pick(PH_RHO20, material, 'material');
  const [lk] = pick(PH_L_UNITS, lUnit, 'lUnit');
  let area; let sizeText;
  if (sizeUnit === 'mm2') { area = pos(size, 'size', PH_VD_MAX.size); sizeText = `${nf(2).format(area)} mm²`; }
  else if (sizeUnit === 'awg') { area = phAwgArea(pick(PH_AWG, awg, 'awg')); sizeText = `${awg} AWG`; }
  else throw new EngineInputError('invalid_option', 'sizeUnit');
  const L = pos(length, 'length', PH_VD_MAX.length) * lk;
  const I = pos(current, 'current', PH_VD_MAX.current);
  const V = pos(voltage, 'voltage', PH_VD_MAX.voltage);
  const T = need(temp, 'temp', { min: PH_VD_MAX.tempMin, max: PH_VD_MAX.tempMax });
  const rho = rho20 * (1 + PH_ALPHA20[material] * (T - 20));
  const drop = (a) => factor * L * I * (rho / a);
  const loss = (a) => (phase === 'single' ? 2 : 3) * I * I * L * (rho / a);
  const vd = drop(area);
  const end = V - vd;
  const row = (label, a) => {
    const d = drop(a);
    return { size: label, area: round(a, 2), ohmKm: round((rho / a) * 1000, 4), drop: qty(d, 'V'), pct: round((d / V) * 100, 2), end: V - d > 0 ? qty(V - d, 'V') : null };
  };
  const assumptions = [
    'Resistance only: the reactance of the cable, the power factor and the heating of the conductor by the current are not included.',
    'Single phase counts the conductor out and back (2 x the length); three phase uses √3 x the length for the line to line voltage of a balanced load.',
  ];
  if (end <= 0) assumptions.push('The drop is as large as the supply voltage: the circuit cannot work like this. Use a larger conductor or a shorter run.');
  return {
    values: {
      result: round((vd / V) * 100, 2),
      drop: qty(vd, 'V'), end: end > 0 ? qty(end, 'V') : null, loss: qty(loss(area), 'W'),
      area: qty(area, 'mm²'), sizeText, ohmKm: qty((rho / area) * 1000, 'Ω/km'),
      circuitOhm: qty((factor === 2 ? 2 : 1) * L * (rho / area), 'Ω'),
      rows: sizeUnit === 'awg' ? PH_AWG_SIZES.map((s) => row(`${s} AWG`, phAwgArea(PH_AWG[s]))) : PH_MM2_SIZES.map((s) => row(`${nf(2).format(s)} mm²`, s)),
    },
    assumptions,
  };
}

// ---- 6. Resistor colour code -----------------------------------------------------------------

// IEC 60062 colour code: digits, multiplier (power of ten), tolerance (%) and
// temperature coefficient (ppm/K).
export const PH_DIGIT = { black: 0, brown: 1, red: 2, orange: 3, yellow: 4, green: 5, blue: 6, violet: 7, grey: 8, white: 9 };
export const PH_MULT = { pink: -3, silver: -2, gold: -1, black: 0, brown: 1, red: 2, orange: 3, yellow: 4, green: 5, blue: 6, violet: 7, grey: 8, white: 9 };
export const PH_TOL = { brown: 1, red: 2, orange: 0.05, yellow: 0.02, green: 0.5, blue: 0.25, violet: 0.1, grey: 0.01, gold: 5, silver: 10, none: 20 };
export const PH_TCR = { black: 250, brown: 100, red: 50, orange: 15, yellow: 25, green: 20, blue: 10, violet: 5, grey: 1 };
// IEC 60063 preferred numbers, one decade.
export const PH_E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82];
export const PH_E24 = [10, 11, 12, 13, 15, 16, 18, 20, 22, 24, 27, 30, 33, 36, 39, 43, 47, 51, 56, 62, 68, 75, 82, 91];
export const PH_E96 = [100, 102, 105, 107, 110, 113, 115, 118, 121, 124, 127, 130, 133, 137, 140, 143, 147, 150, 154, 158, 162, 165, 169, 174, 178, 182, 187, 191, 196, 200, 205, 210, 215, 221, 226, 232, 237, 243, 249, 255, 261, 267, 274, 280, 287, 294, 301, 309, 316, 324, 332, 340, 348, 357, 365, 374, 383, 392, 402, 412, 422, 432, 442, 453, 464, 475, 487, 499, 511, 523, 536, 549, 562, 576, 590, 604, 619, 634, 649, 665, 681, 698, 715, 732, 750, 768, 787, 806, 825, 845, 866, 887, 909, 931, 953, 976];
// The colour of each band name in the drawing: the CSS named colour of the
// same name (CSS Color Module Level 4, W3C; source w3cCssColor4).
export const PH_BAND_HEX = {
  black: '#000000', brown: '#a52a2a', red: '#ff0000', orange: '#ffa500', yellow: '#ffff00', green: '#008000', blue: '#0000ff',
  violet: '#ee82ee', grey: '#808080', white: '#ffffff', gold: '#ffd700', silver: '#c0c0c0', pink: '#ffc0cb',
};
const R_UNITS = { ohm: 1, k: 1e3, M: 1e6 };
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const pow10 = (e) => (e >= 0 ? 10 ** e : 1 / 10 ** -e);
const times10 = (m, e) => (e >= 0 ? m * 10 ** e : m / 10 ** -e);

// A resistance as a quantity with the prefix that keeps it from 1 to 999.
export function phOhms(r, digits = 6) {
  if (r === 0) return { n: 0, u: 'Ω' };
  const [k, u] = [[1e9, 'GΩ'], [1e6, 'MΩ'], [1e3, 'kΩ'], [1, 'Ω']].find(([x]) => r >= x * (1 - 1e-12)) || [1, 'Ω'];
  return { n: snSig(r / k, digits), u };
}
// Nearest value of a series (mantissas of one decade), by ratio.
export function phNearest(r, series) {
  if (!(r > 0)) return null;
  const top = series[0] * 10;
  const e = Math.floor(Math.log10(r / series[0]) + 1e-12);
  const m = r / pow10(e);
  let best = series[0]; let bestD = Infinity;
  for (const c of [...series, top]) { const d = Math.abs(Math.log(m / c)); if (d < bestD - 1e-12) { best = c; bestD = d; } }
  return snSig(times10(best, e));
}
const inSeries = (r, series) => r > 0 && phNearest(r, series) === snSig(r);

// The resistor with its bands (output.figure), schematic: the body between
// its leads and the bands in reading order from the left, the first nearest
// the end, a wider gap before the tolerance band, which is half as wide again
// as the others (IEC 60062, 3.1), each band in its colour with a thin outline
// so that white, yellow and silver show on the body. Under or over each band,
// in turn: its colour and what it stands for, on a short leader, moved along
// the row when the place over its band is taken.
function phResistorFigure(names, digits, e, tolPct, ppm, ohms) {
  const n = digits.length;
  const W = 7; const H = 30; const pitch = 13;
  const bands = [];
  let x = 9;
  names.forEach((c, i) => {
    const isTol = tolPct !== null && i === n + 1;
    if (isTol) x += 9;
    const w = isTol ? 1.5 * W : W;
    const meaning = i < n ? { value: digits[i], format: 'int' }
      : i === n ? { prefix: '× ', value: { n: pow10(e) }, format: 'qty' }
        : isTol ? { prefix: '±', value: tolPct, format: 'pctSig' }
          : { value: { n: ppm, u: 'ppm/K' }, format: 'qty' };
    bands.push({ c, x, w, meaning });
    x += w + pitch - W;
  });
  const L = x + 15 - (pitch - W);
  const label = (b, i) => {
    const cx = b.x + b.w / 2; const up = i % 2 === 1;
    const y = up ? H + 9 : -9;
    return {
      at: [cx, y], alts: [12, -12, 24, -24, 36, -36].map((d) => [cx + d, y]), leader: [cx, up ? H : 0],
      dir: up ? 'n' : 's', gap: 2, word: b.c, join: 'line', ...b.meaning,
    };
  };
  return figure({
    shapes: [
      { type: 'line', from: [-14, H / 2], to: [0, H / 2], style: 'thin' },
      { type: 'line', from: [L, H / 2], to: [L + 14, H / 2], style: 'thin' },
      { type: 'rect', at: [0, 0], w: L, h: H, style: 'muted' },
      ...bands.map((b) => ({ type: 'rect', at: [b.x, 0], w: b.w, h: H, style: 'swatch', fill: PH_BAND_HEX[b.c] })),
    ],
    labels: bands.map(label),
    note: 'schematic',
    aria: [{ word: 'resistance', value: ohms, format: 'qty' }, ...bands.map((b) => ({ word: b.c, join: 'space', ...b.meaning }))],
  });
}

export function phResistorColor({ mode = 'decode', bands = '4', b1 = 'yellow', b2 = 'violet', b3 = 'black', mult = 'red', tol = 'gold', tcr = 'brown', value, vUnit = 'k' }) {
  const n = pick({ 4: 2, 5: 3, 6: 3 }, bands, 'bands');
  const tolPct = pick(PH_TOL, tol, 'tol');
  if (tol === 'none' && bands !== '4') throw new EngineInputError('invalid_option', 'tol');
  const ppm = bands === '6' ? pick(PH_TCR, tcr, 'tcr') : null;
  let digits; let e; let R; let exact = true;
  if (mode === 'decode') {
    digits = [pick(PH_DIGIT, b1, 'b1'), pick(PH_DIGIT, b2, 'b2'), ...(n === 3 ? [pick(PH_DIGIT, b3, 'b3')] : [])];
    e = pick(PH_MULT, mult, 'mult');
    R = snSig(times10(Number(digits.join('')), e));
  } else if (mode === 'encode') {
    const want = pos(value, 'value', 1000) * pick(R_UNITS, vUnit, 'vUnit');
    e = Math.floor(Math.log10(want) + 1e-12) - (n - 1);
    let mant = Math.round(round(want / pow10(e), 9));
    if (mant >= 10 ** n) { mant /= 10; e += 1; }
    if (e < PH_MULT.pink) throw new EngineInputError('below_min', 'value');
    if (e > PH_MULT.white) throw new EngineInputError('above_max', 'value');
    digits = String(mant).padStart(n, '0').split('').map(Number);
    R = snSig(times10(mant, e));
    exact = Math.abs(R - want) <= want * 1e-9;
  } else throw new EngineInputError('invalid_option', 'mode');
  const colourOf = (d) => Object.keys(PH_DIGIT).find((c) => PH_DIGIT[c] === d);
  const multColour = Object.keys(PH_MULT).find((c) => PH_MULT[c] === e);
  const names = [...digits.map(colourOf), multColour, ...(tol === 'none' ? [] : [tol]), ...(ppm === null ? [] : [tcr])];
  const ord = ['First', 'Second', 'Third'];
  const rows = [
    ...digits.map((d, i) => ({ band: `Band ${i + 1}`, colour: cap(colourOf(d)), meaning: `${ord[i]} digit: ${d}` })),
    { band: `Band ${n + 1}`, colour: cap(multColour), meaning: `Multiplier: x ${nf(3).format(pow10(e))}` },
    tol === 'none' ? { band: 'No band', colour: 'None', meaning: 'Tolerance: ±20%' } : { band: `Band ${n + 2}`, colour: cap(tol), meaning: `Tolerance: ±${tolPct}%` },
    ...(ppm === null ? [] : [{ band: `Band ${n + 3}`, colour: cap(tcr), meaning: `Temperature coefficient: ${ppm} ppm/K` }]),
  ];
  const series = [['E12', PH_E12], ['E24', PH_E24], ['E96', PH_E96]].filter(([, s]) => inSeries(R, s)).map(([k]) => k);
  return {
    values: {
      result: phOhms(R),
      colours: names.map(cap).join(', '),
      exact: mode === 'encode' ? (exact ? 'Yes, exactly' : 'No: rounded to the digits the bands can show') : null,
      // Ten digits: a 3 digit value at ±0.01% needs 7 (248.9751 kΩ).
      min: phOhms(R * (1 - tolPct / 100), 10), max: phOhms(R * (1 + tolPct / 100), 10),
      tolerance: `±${tolPct}%`, tcr: ppm === null ? null : `${ppm} ppm/K`,
      e12: R > 0 ? phOhms(phNearest(R, PH_E12)) : null, e24: R > 0 ? phOhms(phNearest(R, PH_E24)) : null, e96: R > 0 ? phOhms(phNearest(R, PH_E96)) : null,
      series: series.length ? series.join(', ') : 'None of E12, E24 or E96',
      rows,
      figure: phResistorFigure(names, digits, e, tol === 'none' ? null : tolPct, ppm, phOhms(R)),
    },
    assumptions: [
      'Bands are read from the end away from the tolerance band, which usually has a wider gap before it.',
      'Colours, tolerances and temperature coefficients follow IEC 60062; preferred values follow IEC 60063.',
    ],
  };
}

// ---- 7. Mixing ratio -----------------------------------------------------------------------

// Volumes in litres (NIST SP 811: 1 US gallon = 3.785411784 L, 128 US fl oz).
export const PH_VOL = { ml: [1e-3, 'ml'], l: [1, 'L'], floz: [PH_LITRE_FLOZ, 'US fl oz'], gal: [PH_LITRE_GAL, 'US gal'] };
export const PH_MIX_MAX = { amount: 1e6, part: 1e4 };
const MIX_TOTALS = { metric: [0.5, 1, 2, 5, 10, 20], us: [0.5, 1, 2, 2.5, 5] };

export function phMixingRatio({ find = 'total', amount, unit = 'l', ratioType = 'parts', a, b, pct }) {
  const [uk, uu] = pick(PH_VOL, unit, 'unit');
  let fA;
  if (ratioType === 'parts') { const A = pos(a, 'a', PH_MIX_MAX.part); const B = pos(b, 'b', PH_MIX_MAX.part); fA = A / (A + B); }
  else if (ratioType === 'inTotal') {
    const A = pos(a, 'a', PH_MIX_MAX.part); const B = pos(b, 'b', PH_MIX_MAX.part);
    if (B <= A) throw new EngineInputError('below_min', 'b');
    fA = A / B;
  } else if (ratioType === 'percent') fA = need(pct, 'pct', { min: 0, exclusiveMin: true, max: 99.9 }) / 100;
  else throw new EngineInputError('invalid_option', 'ratioType');
  const x = pos(amount, 'amount', PH_MIX_MAX.amount) * uk;
  let A; let B;
  if (find === 'total') { A = fA * x; B = x - A; }
  else if (find === 'fromA') { A = x; B = (x * (1 - fA)) / fA; }
  else if (find === 'fromB') { B = x; A = (x * fA) / (1 - fA); }
  else throw new EngineInputError('invalid_option', 'find');
  const perB = fA / (1 - fA); // volume of A per volume of B
  const ratio = A <= B ? `1:${nf(2).format(1 / perB)}` : `${nf(2).format(perB)}:1`;
  const us = unit === 'floz' || unit === 'gal';
  // Each part in the handier unit of the system the reader uses: ml below a
  // litre, US fl oz below a quarter gallon (32 fl oz).
  const nice = (l) => (us ? (l < 32 * PH_LITRE_FLOZ ? qty(l / PH_LITRE_FLOZ, 'US fl oz') : qty(l / PH_LITRE_GAL, 'US gal')) : (l < 1 ? qty(l * 1000, 'ml') : qty(l, 'L')));
  return {
    values: {
      result: nice(A),
      partB: nice(B), total: qty((A + B) / uk, uu),
      aMl: qty(A * 1000, 'ml'), aFloz: qty(A / PH_LITRE_FLOZ, 'US fl oz'),
      bL: qty(B, 'L'), bGal: qty(B / PH_LITRE_GAL, 'US gal'),
      share: round(fA * 100, 2), ratio,
      perLitre: qty(perB * 1000, 'ml per L'), perGallon: qty(perB * 128, 'fl oz per gal'),
      rows: (us ? MIX_TOTALS.us : MIX_TOTALS.metric).map((t) => (us
        ? { total: qty(t, 'US gal'), a: qty(t * fA * 128, 'US fl oz'), b: qty(t * (1 - fA), 'US gal') }
        : { total: qty(t, 'L'), a: qty(t * fA * 1000, 'ml'), b: qty(t * (1 - fA), 'L') })),
    },
    assumptions: [
      'The parts are measured by volume and the volumes add up: mixing does not shrink or swell the total.',
      'A ratio a:b in parts means a parts of the first with b parts of the second, so a + b parts in all.',
    ],
  };
}

// ---- 8. Pool salt ------------------------------------------------------------------------

export const PH_POOL_VOL = { l: [1, 'L'], m3: [1000, 'm³'], usgal: [PH_LITRE_GAL, 'US gal'] };
export const PH_BAGS = { '20kg': [20, '20 kg bags'], '25kg': [25, '25 kg bags'], '40lb': [40 * SN_LB, '40 lb bags'], '50lb': [50 * SN_LB, '50 lb bags'] };
export const PH_SALT_MAX = { volume: 1e7, ppm: 50000 };

export function phPoolSalt({ volume, vUnit = 'm3', current, target, massUnit = 'kg', bag = '20kg' }) {
  const [vk, vu] = pick(PH_POOL_VOL, vUnit, 'vUnit');
  const [bagKg, bagLabel] = pick(PH_BAGS, bag, 'bag');
  const [mk, mu] = pick({ kg: [1, 'kg'], lb: [SN_LB, 'lb'] }, massUnit, 'massUnit');
  const L = pos(volume, 'volume', PH_SALT_MAX.volume) * vk;
  const c = nonNeg(current, 'current', PH_SALT_MAX.ppm);
  const t = nonNeg(target, 'target', PH_SALT_MAX.ppm);
  const kg = (Math.max(0, t - c) * L) / 1e6; // ppm = mg per litre
  const bags = kg / bagKg;
  const whole = kg > 0 ? Math.ceil(round(bags, 9)) : 0;
  const drainShare = t < c ? 1 - t / c : null;
  const rows = [];
  if (whole > 0) {
    const step = Math.max(1, Math.ceil(whole / 30));
    for (let i = step; i <= whole; i += step) rows.push({ bags: i, salt: qty((i * bagKg) / mk, mu), ppm: Math.round(c + (i * bagKg * 1e6) / L) });
    if (rows[rows.length - 1].bags !== whole) rows.push({ bags: whole, salt: qty((whole * bagKg) / mk, mu), ppm: Math.round(c + (whole * bagKg * 1e6) / L) });
  }
  return {
    values: {
      result: qty(kg / mk, mu),
      bags: round(bags, 2), bagsWhole: whole, bagLabel,
      ppmWholeBags: whole > 0 ? Math.round(c + (whole * bagKg * 1e6) / L) : null,
      inPool: qty((c * L) / 1e6 / mk, mu),
      litres: qty(L, 'L'),
      drainPct: drainShare === null ? null : round(drainShare * 100, 1),
      drain: drainShare === null ? null : qty((drainShare * L) / vk, vu),
      rows,
    },
    assumptions: [
      'Salt level in ppm is taken as milligrams of salt per litre of water, so salt to add = (target - current) x volume.',
      'Lowering the level assumes refill water with no salt, mixed in fully.',
    ],
  };
}

// ---- 9. Aquarium volume ---------------------------------------------------------------------

export const PH_AQ_MAX = 2000;
export const PH_WATER = { fresh: 1, marine: 1.025 }; // kg per litre, conventions
// Area of a circular segment with chord c and height s (s at most c / 2).
export function phSegmentArea(c, s) {
  const R = (c * c) / (8 * s) + s / 2;
  const theta = 2 * Math.asin(Math.min(1, c / (2 * R)));
  return ((R * R) / 2) * (theta - Math.sin(theta));
}

export function phAquariumVolume({ shape = 'rect', unit = 'cm', length, width, centre, diameter, side, radius, height, gap = 0, substrate = 0, water = 'fresh' }) {
  const toL = pick({ cm: 1e-3, in: PH_LITRE_IN3 }, unit, 'unit');
  const density = pick(PH_WATER, water, 'water');
  let area;
  if (shape === 'rect') area = pos(length, 'length', PH_AQ_MAX) * pos(width, 'width', PH_AQ_MAX);
  else if (shape === 'cylinder') { const d = pos(diameter, 'diameter', PH_AQ_MAX); area = (Math.PI / 4) * d * d; }
  else if (shape === 'bow') {
    const l = pos(length, 'length', PH_AQ_MAX); const w = pos(width, 'width', PH_AQ_MAX); const c = pos(centre, 'centre', PH_AQ_MAX);
    if (c <= w) throw new EngineInputError('below_min', 'centre');
    if (c - w > l / 2) throw new EngineInputError('above_max', 'centre');
    area = l * w + phSegmentArea(l, c - w);
  } else if (shape === 'hex') { const s = pos(side, 'side', PH_AQ_MAX); area = ((3 * Math.sqrt(3)) / 2) * s * s; }
  else if (shape === 'corner') { const r = pos(radius, 'radius', PH_AQ_MAX); area = (Math.PI / 4) * r * r; }
  else throw new EngineInputError('invalid_option', 'shape');
  const H = pos(height, 'height', PH_AQ_MAX);
  const gp = nonNeg(gap, 'gap', PH_AQ_MAX);
  if (gp >= H) throw new EngineInputError('above_max', 'gap');
  const sub = nonNeg(substrate, 'substrate', PH_AQ_MAX);
  if (sub >= H - gp) throw new EngineInputError('above_max', 'substrate');
  const gross = area * H * toL; const filled = area * (H - gp) * toL; const net = area * (H - gp - sub) * toL;
  const us = unit === 'in';
  const row = (label, l) => ({ label, litres: qty(l, 'L'), usGal: qty(l / PH_LITRE_GAL, 'US gal'), ukGal: qty(l / PH_LITRE_UKGAL, 'UK gal'), kg: qty(l * density, 'kg'), lb: qty((l * density) / SN_LB, 'lb') });
  return {
    values: {
      result: us ? qty(net / PH_LITRE_GAL, 'US gal') : qty(net, 'L'),
      grossL: qty(gross, 'L'), grossGal: qty(gross / PH_LITRE_GAL, 'US gal'),
      filledL: qty(filled, 'L'), filledGal: qty(filled / PH_LITRE_GAL, 'US gal'),
      netL: qty(net, 'L'), netGal: qty(net / PH_LITRE_GAL, 'US gal'),
      weightKg: qty(net * density, 'kg'), weightLb: qty((net * density) / SN_LB, 'lb'),
      perDepth: us ? qty((area * toL) / PH_LITRE_GAL, 'US gal per inch') : qty(area * toL, 'L per cm'),
      footprint: us ? qty(area, 'in²') : qty(area, 'cm²'),
      rows: [row('Gross (full to the rim)', gross), row('Filled to the water level', filled), row('Water after the substrate', net)],
    },
    assumptions: [
      'Dimensions are inside measurements; the tank has straight vertical sides, so volume = base area x height.',
      'Substrate is treated as solid: the water held between its grains and any rocks or decoration are not counted.',
    ],
  };
}

export const ENGINES = {
  EVERYDAY: { phPotentialEnergy, phFreeFall, phAverageVelocity, phAcceleration, phVoltageDrop, phResistorColor, phMixingRatio, phPoolSalt, phAquariumVolume },
};
