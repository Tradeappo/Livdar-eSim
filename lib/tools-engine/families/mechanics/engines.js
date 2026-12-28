// Family mechanics: engine functions (owned by its builder).
//
// Classical mechanics for students and everyday questions: gravitation,
// pendulums, rotation, efficiency, momentum and collisions, centripetal force,
// braking distance, engine displacement, escape velocity, levers, terminal
// velocity and thermal expansion. Pure functions; every input is checked here.
//
// Constants: G = 6.67430e-11 m³/(kg s²) (CODATA 2018, NIST); standard gravity
// 9.80665 m/s² (exact); unit factors from NIST SP 811. Body values are the
// IAU 2015 nominal values (Resolution B3) for the Sun, Earth and Jupiter and
// the NASA fact sheet values for the Moon and Mars: GM and equatorial radius.

import { EngineInputError, round } from '../../core.js';
import { SN_G0, SN_LB, SN_FT, SN_IN, SN_LBF, SN_GAL, SN_FT3, SN_IN3, SN_C, snSig, snOut, snSci } from '../science/engines.js';
import { PH_MPH, PH_MILE, PH_KNOT, phSteps } from '../physics/engines.js';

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

// SI prefixes from quecto to quetta: a value shown with the prefix that keeps
// it between 1 and 1,000 (forces between people are nanonewtons, between
// planets zettanewtons).
const PREFIXES = [[1e30, 'Q'], [1e27, 'R'], [1e24, 'Y'], [1e21, 'Z'], [1e18, 'E'], [1e15, 'P'], [1e12, 'T'], [1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p'], [1e-15, 'f'], [1e-18, 'a'], [1e-21, 'z'], [1e-24, 'y']];
export function pmScaled(x, unit) {
  const a = Math.abs(x);
  if (a === 0 || !Number.isFinite(x)) return { n: 0, u: unit };
  let i = PREFIXES.findIndex(([k]) => a >= k * (1 - 1e-12));
  if (i < 0) i = PREFIXES.length - 1;
  let n = snSig(x / PREFIXES[i][0]);
  if (Math.abs(n) >= 1000 && i > 0) { i -= 1; n = snSig(x / PREFIXES[i][0]); }
  return { n: snOut(x / PREFIXES[i][0]), u: PREFIXES[i][1] + unit };
}

// A number for the working column: plain digits when readable (five
// significant digits), scientific notation otherwise.
export function pmNum(x, digits = 5) {
  const a = Math.abs(x);
  if (a === 0) return '0';
  if (a >= 1e-4 && a < 1e9) return new Intl.NumberFormat('en-GB', { maximumSignificantDigits: digits }).format(x);
  return snSci(x, digits);
}
const step = (label, working, value = null) => ({ step: label, working, value });

// ---- Constants ----------------------------------------------------------------

export const PM_G = 6.6743e-11; // m³/(kg s²), CODATA 2018
export const PM_AU = 149597870700; // m, IAU 2012 (exact)
// GM in m³/s² and equatorial radius in m.
export const PM_BODY = {
  earth: { gm: 3.986004e14, r: 6.3781e6, name: 'Earth' }, // IAU 2015 nominal
  moon: { gm: 4.9028e12, r: 1.7381e6, name: 'Moon' }, // NASA Moon fact sheet
  mars: { gm: 4.2828e13, r: 3.3962e6, name: 'Mars' }, // NASA Mars fact sheet
  jupiter: { gm: 1.2668653e17, r: 7.1492e7, name: 'Jupiter' }, // IAU 2015 nominal
  sun: { gm: 1.3271244e20, r: 6.957e8, name: 'Sun' }, // IAU 2015 nominal
};
export const PM_MASS = Object.fromEntries(Object.entries(PM_BODY).map(([k, b]) => [k, b.gm / PM_G]));

export const PM_M_UNITS = { kg: [1, 'kg'], g: [1e-3, 'g'], t: [1000, 't'], lb: [SN_LB, 'lb'] };
export const PM_SPEED = { kmh: [1 / 3.6, 'km/h'], mph: [PH_MPH, 'mph'], ms: [1, 'm/s'], fts: [SN_FT, 'ft/s'], kn: [PH_KNOT, 'knots'] };
export const PM_LEN = { m: [1, 'm'], cm: [0.01, 'cm'], mm: [1e-3, 'mm'], km: [1000, 'km'], in: [SN_IN, 'in'], ft: [SN_FT, 'ft'], mi: [PH_MILE, 'mi'], au: [PM_AU, 'au'] };
const lenUnits = (keys) => Object.fromEntries(keys.map((k) => [k, PM_LEN[k]]));
export const PM_F_UNITS = { n: [1, 'N'], kn: [1000, 'kN'], lbf: [SN_LBF, 'lbf'], kgf: [SN_G0, 'kgf'] };

// ---- 1. Gravitational force ----------------------------------------------------

export const PM_GF_MAX = { mass: 1e31, distance: 1e13, force: 1e30 };
export const PM_LY = 9460730472580800; // light-year, m (IAU: c x 365.25 days, exact)
// A distance in metres in a unit that reads well: metres (with a prefix below
// 1 m), kilometres up to 0.1 au, astronomical units up to a light-year, then
// light-years.
export function pmReadableDistance(r) {
  if (r < 1000) return pmScaled(r, 'm');
  if (r < 0.1 * PM_AU) return qty(r / 1000, 'km');
  if (r < PM_LY) return qty(r / PM_AU, 'au');
  return qty(r / PM_LY, 'light-years');
}
const GF_MASS = { ...PM_M_UNITS, earth: [PM_MASS.earth, 'Earth masses'], sun: [PM_MASS.sun, 'solar masses'] };
const GF_DIST = lenUnits(['m', 'cm', 'km', 'ft', 'mi', 'au']);
// Ready-made pairs: masses in kg and centre to centre distance in m.
export const PM_PAIRS = {
  people: { m1: 70, m2: 70, r: 1, d: 'm' },
  personEarth: { m1: 70, m2: PM_MASS.earth, r: PM_BODY.earth.r, d: 'km' },
  earthMoon: { m1: PM_MASS.earth, m2: PM_MASS.moon, r: 3.844e8, d: 'km' },
  earthSun: { m1: PM_MASS.earth, m2: PM_MASS.sun, r: PM_AU, d: 'km' },
};

export function pmGravForce({ pair = 'custom', find = 'force', m1, m1Unit = 'kg', m2, m2Unit = 'kg', distance, dUnit = 'm', force, fUnit = 'n' }) {
  let [mk1, mu1] = pick(GF_MASS, m1Unit, 'm1Unit');
  let [mk2, mu2] = pick(GF_MASS, m2Unit, 'm2Unit');
  let [dk, du] = pick(GF_DIST, dUnit, 'dUnit');
  const [fk] = pick(PM_F_UNITS, fUnit, 'fUnit');
  let M1; let M2; let R; let F; let result; let mode = find;
  if (pair !== 'custom') {
    const p = pick(PM_PAIRS, pair, 'pair');
    M1 = p.m1; M2 = p.m2; R = p.r; mode = 'force'; [dk, du] = GF_DIST[p.d];
    // The mass unit selects are off the form for a ready-made pair: both masses in kilograms.
    [mk1, mu1] = GF_MASS.kg; [mk2, mu2] = GF_MASS.kg;
    F = (PM_G * M1 * M2) / (R * R);
    result = pmScaled(F, 'N');
  } else if (find === 'force') {
    M1 = pos(m1, 'm1', PM_GF_MAX.mass) * mk1; M2 = pos(m2, 'm2', PM_GF_MAX.mass) * mk2; R = pos(distance, 'distance', PM_GF_MAX.distance) * dk;
    F = (PM_G * M1 * M2) / (R * R);
    result = pmScaled(F, 'N');
  } else if (find === 'distance') {
    M1 = pos(m1, 'm1', PM_GF_MAX.mass) * mk1; M2 = pos(m2, 'm2', PM_GF_MAX.mass) * mk2; F = pos(force, 'force', PM_GF_MAX.force) * fk;
    R = Math.sqrt((PM_G * M1 * M2) / F);
    result = qty(R / dk, du);
  } else if (find === 'm2') {
    M1 = pos(m1, 'm1', PM_GF_MAX.mass) * mk1; R = pos(distance, 'distance', PM_GF_MAX.distance) * dk; F = pos(force, 'force', PM_GF_MAX.force) * fk;
    M2 = (F * R * R) / (PM_G * M1);
    result = qty(M2 / mk2, mu2);
  } else throw new EngineInputError('invalid_option', 'find');
  const g1 = (PM_G * M2) / (R * R); const g2 = (PM_G * M1) / (R * R);
  const rows = [
    step('Masses in kilograms', `m1 = ${pmNum(M1)} kg, m2 = ${pmNum(M2)} kg`),
    step('Distance between the centres', `r = ${pmNum(R)} m, r² = ${pmNum(R * R)} m²`, qty(R / dk, du)),
  ];
  if (mode === 'force') {
    rows.push(step('Multiply G by both masses', `G x m1 x m2 = ${pmNum(PM_G)} x ${pmNum(M1)} x ${pmNum(M2)} = ${pmNum(PM_G * M1 * M2)}`));
    rows.push(step('Divide by r²', `F = ${pmNum(PM_G * M1 * M2)} / ${pmNum(R * R)} = ${pmNum(F)} N`, pmScaled(F, 'N')));
  } else if (mode === 'distance') {
    rows.push(step('Force in newtons', `F = ${pmNum(F)} N`, pmScaled(F, 'N')));
    rows.push(step('Solve for r', `r = √(G x m1 x m2 / F) = √(${pmNum(PM_G * M1 * M2)} / ${pmNum(F)}) = ${pmNum(R)} m`, qty(R / dk, du)));
  } else {
    rows.push(step('Force in newtons', `F = ${pmNum(F)} N`, pmScaled(F, 'N')));
    rows.push(step('Solve for m2', `m2 = F x r² / (G x m1) = ${pmNum(F * R * R)} / ${pmNum(PM_G * M1)} = ${pmNum(M2)} kg`, qty(M2 / mk2, mu2)));
  }
  const unitText = mode === 'force' ? 'N' : mode === 'distance' ? du : mu2;
  const resultNumber = mode === 'force' ? F : mode === 'distance' ? R / dk : M2 / mk2;
  return {
    values: {
      result,
      resultSci: `${pmNum(resultNumber)} ${unitText}`,
      newtons: pmScaled(F, 'N'),
      lbf: F / SN_LBF >= 1e-6 && F / SN_LBF < 1e15 ? qty(F / SN_LBF, 'lbf') : null,
      weightOf: F / SN_G0 <= 1e12 ? pmScaled((F / SN_G0) * 1000, 'g') : null,
      accel1: pmScaled(g1, 'm/s²'), accel2: pmScaled(g2, 'm/s²'),
      distance: qty(R / dk, du), m1: `${pmNum(M1 / mk1)} ${mu1}`, m2: `${pmNum(M2 / mk2)} ${mu2}`,
      // In the chosen unit the distance can be absurd (10^17 au): then it is
      // also given in a unit that reads well, the chosen one left as it is.
      readableDistance: (R / dk >= 1e6 || R / dk < 1e-3) && pmReadableDistance(R).u !== du ? pmReadableDistance(R) : null,
      rows,
    },
    assumptions: [
      'Newton\'s law of gravitation F = G x m1 x m2 / r², with G = 6.67430 x 10^-11 m³/(kg s²) (CODATA 2018).',
      'The bodies are points or spheres, and r is measured between their centres.',
    ],
  };
}

// ---- 2. Pendulum ------------------------------------------------------------------

export const PM_PEND_MAX = { length: 1000, period: 1000, amplitude: 170, gravity: 1000 };
const PEND_LEN = lenUnits(['m', 'cm', 'ft', 'in']);
export const PM_SURFACE_G = { earth: SN_G0, moon: PM_BODY.moon.gm / PM_BODY.moon.r ** 2, mars: PM_BODY.mars.gm / PM_BODY.mars.r ** 2, jupiter: PM_BODY.jupiter.gm / PM_BODY.jupiter.r ** 2 };

// Arithmetic geometric mean: the exact period of a pendulum swinging through
// an amplitude theta is T0 / agm(1, cos(theta / 2)).
export function pmAgm(a, b) {
  let x = a; let y = b;
  for (let i = 0; i < 60 && Math.abs(x - y) > 1e-15 * x; i += 1) [x, y] = [(x + y) / 2, Math.sqrt(x * y)];
  return (x + y) / 2;
}

export function pmPendulum({ find = 'period', length, lUnit = 'm', period, amplitude = 5, body = 'earth', gravity }) {
  const [lk, lu] = pick(PEND_LEN, lUnit, 'lUnit');
  const th = nonNeg(amplitude, 'amplitude', PM_PEND_MAX.amplitude) * (Math.PI / 180);
  const factor = 1 / pmAgm(1, Math.cos(th / 2)); // T / T0
  let g; let L; let T0; let T; let result;
  const bodyG = () => (body === 'custom' ? pos(gravity, 'gravity', PM_PEND_MAX.gravity) : pick(PM_SURFACE_G, body, 'body'));
  if (find === 'period') {
    g = bodyG(); L = pos(length, 'length', PM_PEND_MAX.length) * lk;
    T0 = 2 * Math.PI * Math.sqrt(L / g); T = T0 * factor; result = qty(T, 's');
  } else if (find === 'length') {
    g = bodyG(); T = pos(period, 'period', PM_PEND_MAX.period);
    T0 = T / factor; L = g * (T0 / (2 * Math.PI)) ** 2; result = qty(L / lk, lu);
  } else if (find === 'gravity') {
    L = pos(length, 'length', PM_PEND_MAX.length) * lk; T = pos(period, 'period', PM_PEND_MAX.period);
    T0 = T / factor; g = (4 * Math.PI * Math.PI * L) / (T0 * T0); result = qty(g, 'm/s²');
  } else throw new EngineInputError('invalid_option', 'find');
  const vmax = Math.sqrt(2 * g * L * (1 - Math.cos(th)));
  const rows = [
    step('Length in metres', `L = ${pmNum(L)} m`, qty(L, 'm')),
    step('Gravity', `g = ${pmNum(g)} m/s²`, qty(g, 'm/s²')),
  ];
  if (find === 'period') rows.push(step('Small swing period', `T0 = 2π x √(L / g) = 2π x √(${pmNum(L)} / ${pmNum(g)}) = ${pmNum(T0)} s`, qty(T0, 's')));
  else if (find === 'length') rows.push(step('Small swing period', `T0 = T / ${pmNum(factor)} = ${pmNum(T0)} s`, qty(T0, 's')), step('Solve for L', `L = g x (T0 / 2π)² = ${pmNum(g)} x (${pmNum(T0)} / 2π)² = ${pmNum(L)} m`, qty(L / lk, lu)));
  else rows.push(step('Small swing period', `T0 = T / ${pmNum(factor)} = ${pmNum(T0)} s`, qty(T0, 's')), step('Solve for g', `g = 4π² x L / T0² = 4π² x ${pmNum(L)} / ${pmNum(T0)}² = ${pmNum(g)} m/s²`, qty(g, 'm/s²')));
  rows.push(step('Correction for the amplitude', `T / T0 = 1 / agm(1, cos(θ / 2)) = ${pmNum(factor)}`, qty((factor - 1) * 100, '%')));
  if (find === 'period') rows.push(step('Period at this amplitude', `T = ${pmNum(T0)} x ${pmNum(factor)} = ${pmNum(T)} s`, qty(T, 's')));
  return {
    values: {
      result,
      period: qty(T, 's'), smallPeriod: qty(T0, 's'), swing: qty(T / 2, 's'),
      frequency: qty(1 / T, 'Hz'), perMinute: qty(60 / T, 'per min'),
      length: qty(L / lk, lu), metres: qty(L, 'm'), feet: qty(L / SN_FT, 'ft'),
      g: qty(g, 'm/s²'), correction: round((factor - 1) * 100, 3),
      vmax: vmax > 0 ? qty(vmax, 'm/s') : null,
      rows,
    },
    assumptions: [
      'A simple pendulum: a point mass on a light rod or string that does not stretch, swinging without friction or air drag.',
      'The period includes the exact correction for the amplitude, so it holds for wide swings too.',
    ],
  };
}

// ---- 3. Angular velocity ------------------------------------------------------------

export const PM_RATE = { rpm: [(2 * Math.PI) / 60, 'rpm'], hz: [2 * Math.PI, 'rev/s'], rads: [1, 'rad/s'], degs: [Math.PI / 180, '°/s'] };
export const PM_ANGLE = { deg: [Math.PI / 180, '°'], rad: [1, 'rad'], rev: [2 * Math.PI, 'rev'] };
export const PM_TIME = { s: [1, 's'], min: [60, 'min'], h: [3600, 'h'] };
const ROT_R = lenUnits(['m', 'cm', 'mm', 'in', 'ft']);
export const PM_AV_MAX = { rate: 1e6, angle: 1e6, time: 1e6, speed: 1e5, radius: 1e5 };

export function pmAngularVelocity({ mode = 'rpm', rate, rateUnit = 'rpm', angle, angleUnit = 'deg', time, tUnit = 's', speed, vUnit = 'kmh', radius, rUnit = 'cm' }) {
  const [rk, ru] = pick(ROT_R, rUnit, 'rUnit');
  const r = pos(radius, 'radius', PM_AV_MAX.radius) * rk;
  let w; const rows = [];
  if (mode === 'rpm') {
    const [k, u] = pick(PM_RATE, rateUnit, 'rateUnit');
    const x = pos(rate, 'rate', PM_AV_MAX.rate); w = x * k;
    rows.push(step('Convert to rad/s', `ω = ${pmNum(x)} ${u} x ${pmNum(k)} = ${pmNum(w)} rad/s`, qty(w, 'rad/s')));
  } else if (mode === 'angle') {
    const [ak, au] = pick(PM_ANGLE, angleUnit, 'angleUnit');
    const [tk, tu] = pick(PM_TIME, tUnit, 'tUnit');
    const a = pos(angle, 'angle', PM_AV_MAX.angle); const t = pos(time, 'time', PM_AV_MAX.time);
    rows.push(step('Angle in radians', `θ = ${pmNum(a)} ${au} = ${pmNum(a * ak)} rad`, qty(a * ak, 'rad')));
    rows.push(step('Time in seconds', `t = ${pmNum(t)} ${tu} = ${pmNum(t * tk)} s`, qty(t * tk, 's')));
    w = (a * ak) / (t * tk);
    rows.push(step('Divide the angle by the time', `ω = θ / t = ${pmNum(a * ak)} / ${pmNum(t * tk)} = ${pmNum(w)} rad/s`, qty(w, 'rad/s')));
  } else if (mode === 'linear') {
    const [vk, vu] = pick(PM_SPEED, vUnit, 'vUnit');
    const v = pos(speed, 'speed', PM_AV_MAX.speed);
    rows.push(step('Speed in m/s', `v = ${pmNum(v)} ${vu} = ${pmNum(v * vk)} m/s`, qty(v * vk, 'm/s')));
    rows.push(step('Radius in metres', `r = ${pmNum(radius)} ${ru} = ${pmNum(r)} m`, qty(r, 'm')));
    w = (v * vk) / r;
    rows.push(step('Divide the speed by the radius', `ω = v / r = ${pmNum(v * vk)} / ${pmNum(r)} = ${pmNum(w)} rad/s`, qty(w, 'rad/s')));
  } else throw new EngineInputError('invalid_option', 'mode');
  const rpm = (w * 60) / (2 * Math.PI);
  rows.push(step('Revolutions per minute', `rpm = ω x 60 / 2π = ${pmNum(rpm)}`, qty(rpm, 'rpm')));
  const v = w * r;
  if (mode !== 'linear') rows.push(step('Speed at the radius', `v = ω x r = ${pmNum(w)} x ${pmNum(r)} = ${pmNum(v)} m/s`, qty(v, 'm/s')));
  return {
    values: {
      result: qty(w, 'rad/s'),
      rpm: qty(rpm, 'rpm'), degs: qty((w * 180) / Math.PI, '°/s'), hz: qty(w / (2 * Math.PI), 'Hz'),
      period: qty((2 * Math.PI) / w, 's'),
      speed: qty(v, 'm/s'), speedKmh: qty(v * 3.6, 'km/h'), speedMph: qty(v / PH_MPH, 'mph'),
      accel: pmScaled(w * w * r, 'm/s²'), accelG: qty((w * w * r) / SN_G0, 'g'),
      rows,
    },
    assumptions: [
      'Angular velocity is the angle turned per unit of time; one revolution is 2π radians.',
      'The speed and acceleration at the radius assume steady rotation about a fixed axis.',
    ],
  };
}

// ---- 4. Efficiency ---------------------------------------------------------------------

// Power units in W and energy units in J (NIST SP 811: mechanical horsepower
// 745.69987 W, metric horsepower 735.49875 W, International Table Btu).
export const PM_EFF_UNITS = {
  w: [1, 'W', 'power'], kw: [1000, 'kW', 'power'], hp: [745.69987158227022, 'hp', 'power'], btuh: [1055.05585262 / 3600, 'Btu/h', 'power'],
  j: [1, 'J', 'energy'], kj: [1000, 'kJ', 'energy'], kwh: [3.6e6, 'kWh', 'energy'], btu: [1055.05585262, 'Btu', 'energy'], kcal: [4184, 'kcal', 'energy'],
};
export const PM_EFF_MAX = { amount: 1e12, stages: 8 };

export function pmEfficiency({ mode = 'ratio', output, input, efficiency, unit = 'kw', stages = [] }) {
  const [k, u, kindOf] = pick(PM_EFF_UNITS, unit, 'unit');
  let out; let inp; let eff; let result; const rows = [];
  if (mode === 'ratio') {
    inp = pos(input, 'input', PM_EFF_MAX.amount); out = nonNeg(output, 'output', PM_EFF_MAX.amount);
    if (out > inp) throw new EngineInputError('above_max', 'output');
    eff = out / inp; result = qty(eff * 100, '%');
    rows.push(step('Divide the useful output by the input', `η = ${pmNum(out)} / ${pmNum(inp)} = ${pmNum(eff)}`, qty(eff, '')));
    rows.push(step('As a percentage', `${pmNum(eff)} x 100 = ${pmNum(eff * 100)}%`, qty(eff * 100, '%')));
  } else if (mode === 'output') {
    inp = pos(input, 'input', PM_EFF_MAX.amount); eff = pos(efficiency, 'efficiency', 100) / 100;
    out = inp * eff; result = qty(out, u);
    rows.push(step('Multiply the input by the efficiency', `output = ${pmNum(inp)} x ${pmNum(eff)} = ${pmNum(out)} ${u}`, qty(out, u)));
  } else if (mode === 'input') {
    out = pos(output, 'output', PM_EFF_MAX.amount); eff = pos(efficiency, 'efficiency', 100) / 100;
    inp = out / eff; result = qty(inp, u);
    rows.push(step('Divide the output by the efficiency', `input = ${pmNum(out)} / ${pmNum(eff)} = ${pmNum(inp)} ${u}`, qty(inp, u)));
  } else if (mode === 'chain') {
    if (!Array.isArray(stages) || stages.length < 1) throw new EngineInputError('required', 'stages');
    if (stages.length > PM_EFF_MAX.stages) throw new EngineInputError('above_max', 'stages');
    inp = pos(input, 'input', PM_EFF_MAX.amount);
    let flow = inp; eff = 1;
    stages.forEach((s, i) => {
      const e = pos(s.eff, `stages.${i}.eff`, 100) / 100;
      const next = flow * e;
      rows.push(step(`Stage ${i + 1}`, `${pmNum(flow)} x ${pmNum(e * 100)}% = ${pmNum(next)} ${u}, loss ${pmNum(flow - next)} ${u}`, qty(next, u)));
      flow = next; eff *= e;
    });
    out = flow; result = qty(eff * 100, '%');
    rows.push(step('Overall efficiency', `η = ${stages.map((s) => `${pmNum(s.eff)}%`).join(' x ')} = ${pmNum(eff * 100)}%`, qty(eff * 100, '%')));
  } else throw new EngineInputError('invalid_option', 'mode');
  const loss = inp - out;
  rows.push(step('Losses', `input - output = ${pmNum(inp)} - ${pmNum(out)} = ${pmNum(loss)} ${u}`, qty(loss, u)));
  return {
    values: {
      result,
      efficiency: round(eff * 100, 4), ratio: round(eff, 6),
      output: qty(out, u), input: qty(inp, u), losses: qty(loss, u), lossShare: round((1 - eff) * 100, 4),
      outputSi: k === 1 ? null : pmScaled(out * k, kindOf === 'power' ? 'W' : 'J'),
      rows,
    },
    assumptions: [
      'Efficiency = useful output / input, with both in the same unit, so it can never be above 100%.',
      'In a chain of stages the efficiencies multiply: each stage passes on its share of what it receives.',
    ],
  };
}

// ---- 5. Momentum -------------------------------------------------------------------------

export const PM_P_UNITS = { kgms: [1, 'kg m/s'], lbfts: [SN_LB * SN_FT, 'lb ft/s'] };
export const PM_MOM_MAX = { mass: 1e9, speed: 1e5, momentum: 1e14 };

export function pmMomentum({ mode = 'single', find = 'p', mass, mUnit = 'kg', velocity, vUnit = 'ms', momentum, pUnit = 'kgms', m1, v1, m2, v2, kind = 'inelastic' }) {
  const [mk, mu] = pick(PM_M_UNITS, mUnit, 'mUnit');
  const [vk, vu] = pick(PM_SPEED, vUnit, 'vUnit');
  const [pk, pu] = pick(PM_P_UNITS, pUnit, 'pUnit');
  const sp = (v, field) => need(v, field, { min: -PM_MOM_MAX.speed, max: PM_MOM_MAX.speed });
  const rows = [];
  const none = { v1After: null, v2After: null, keBefore: null, keAfter: null, keLost: null };
  if (mode === 'single') {
    let m; let v; let p; let result;
    if (find === 'p') {
      m = pos(mass, 'mass', PM_MOM_MAX.mass) * mk; v = sp(velocity, 'velocity') * vk; p = m * v; result = qty(p / pk, pu);
      rows.push(step('Mass in kg and velocity in m/s', `m = ${pmNum(m)} kg, v = ${pmNum(v)} m/s`));
      rows.push(step('Multiply', `p = m x v = ${pmNum(m)} x ${pmNum(v)} = ${pmNum(p)} kg m/s`, qty(p, 'kg m/s')));
    } else if (find === 'm') {
      p = need(momentum, 'momentum', { min: -PM_MOM_MAX.momentum, max: PM_MOM_MAX.momentum }) * pk; v = sp(velocity, 'velocity') * vk;
      if (v === 0) throw new EngineInputError('division_by_zero', 'velocity');
      m = p / v;
      if (!(m > 0)) throw new EngineInputError('negative_value', 'momentum');
      result = qty(m / mk, mu);
      rows.push(step('Momentum in kg m/s and velocity in m/s', `p = ${pmNum(p)} kg m/s, v = ${pmNum(v)} m/s`));
      rows.push(step('Divide', `m = p / v = ${pmNum(p)} / ${pmNum(v)} = ${pmNum(m)} kg`, qty(m / mk, mu)));
    } else if (find === 'v') {
      p = need(momentum, 'momentum', { min: -PM_MOM_MAX.momentum, max: PM_MOM_MAX.momentum }) * pk; m = pos(mass, 'mass', PM_MOM_MAX.mass) * mk;
      v = p / m; result = qty(v / vk, vu);
      rows.push(step('Momentum in kg m/s and mass in kg', `p = ${pmNum(p)} kg m/s, m = ${pmNum(m)} kg`));
      rows.push(step('Divide', `v = p / m = ${pmNum(p)} / ${pmNum(m)} = ${pmNum(v)} m/s`, qty(v / vk, vu)));
    } else throw new EngineInputError('invalid_option', 'find');
    const ke = 0.5 * m * v * v;
    rows.push(step('Kinetic energy', `E = p² / 2m = ${pmNum(p * p)} / ${pmNum(2 * m)} = ${pmNum(ke)} J`, pmScaled(ke, 'J')));
    return {
      values: {
        result, momentum: qty(p, 'kg m/s'), momentumUs: qty(p / PM_P_UNITS.lbfts[0], 'lb ft/s'),
        mass: qty(m / mk, mu), velocity: qty(v / vk, vu), energy: pmScaled(ke, 'J'), ...none, rows,
      },
      assumptions: [
        'Momentum p = m x v points the same way as the velocity: a negative velocity gives a negative momentum.',
        'Speeds far below the speed of light, so the classical formula holds.',
      ],
    };
  }
  if (mode !== 'collision') throw new EngineInputError('invalid_option', 'mode');
  const A = pos(m1, 'm1', PM_MOM_MAX.mass) * mk; const B = pos(m2, 'm2', PM_MOM_MAX.mass) * mk;
  const u1 = sp(v1, 'v1') * vk; const u2 = sp(v2, 'v2') * vk;
  const P = A * u1 + B * u2; let w1; let w2;
  rows.push(step('Total momentum before', `p = m1 x v1 + m2 x v2 = ${pmNum(A)} x ${pmNum(u1)} + ${pmNum(B)} x ${pmNum(u2)} = ${pmNum(P)} kg m/s`, qty(P, 'kg m/s')));
  if (kind === 'inelastic') {
    w1 = P / (A + B); w2 = w1;
    rows.push(step('They move together', `v = p / (m1 + m2) = ${pmNum(P)} / ${pmNum(A + B)} = ${pmNum(w1)} m/s`, qty(w1 / vk, vu)));
  } else if (kind === 'elastic') {
    w1 = ((A - B) * u1 + 2 * B * u2) / (A + B); w2 = ((B - A) * u2 + 2 * A * u1) / (A + B);
    rows.push(step('Velocity of object 1 after', `v1' = ((m1 - m2) x v1 + 2 x m2 x v2) / (m1 + m2) = ${pmNum(w1)} m/s`, qty(w1 / vk, vu)));
    rows.push(step('Velocity of object 2 after', `v2' = ((m2 - m1) x v2 + 2 x m1 x v1) / (m1 + m2) = ${pmNum(w2)} m/s`, qty(w2 / vk, vu)));
  } else throw new EngineInputError('invalid_option', 'kind');
  const keB = 0.5 * A * u1 * u1 + 0.5 * B * u2 * u2; const keA = 0.5 * A * w1 * w1 + 0.5 * B * w2 * w2;
  const lost = keB > 0 ? Math.max(0, ((keB - keA) / keB) * 100) : 0;
  rows.push(step('Kinetic energy before and after', `${pmNum(keB)} J before, ${pmNum(keA)} J after`, pmScaled(keA, 'J')));
  return {
    values: {
      result: qty(w1 / vk, vu), momentum: qty(P, 'kg m/s'), momentumUs: qty(P / PM_P_UNITS.lbfts[0], 'lb ft/s'),
      mass: null, velocity: null, energy: null,
      v1After: qty(w1 / vk, vu), v2After: qty(w2 / vk, vu), keBefore: pmScaled(keB, 'J'), keAfter: pmScaled(keA, 'J'), keLost: round(lost, 2),
      rows,
    },
    assumptions: [
      'A head on collision along one line; the total momentum is the same before and after.',
      'Perfectly inelastic: the objects stick together. Elastic: no kinetic energy is lost. Real collisions lie in between.',
    ],
  };
}

// ---- 6. Centripetal force ------------------------------------------------------------------

export const PM_CF_MAX = { mass: 1e9, radius: 1e7, speed: 1e5, rpm: 1e6, period: 1e7 };
const CF_R = lenUnits(['m', 'cm', 'km', 'ft', 'in', 'mi']);

export function pmCentripetal({ mass, mUnit = 'kg', radius, rUnit = 'm', given = 'speed', speed, vUnit = 'kmh', rpm, period }) {
  const [mk] = pick(PM_M_UNITS, mUnit, 'mUnit');
  const [rk, ru] = pick(CF_R, rUnit, 'rUnit');
  const m = pos(mass, 'mass', PM_CF_MAX.mass) * mk; const r = pos(radius, 'radius', PM_CF_MAX.radius) * rk;
  let v; const rows = [step('Mass and radius in SI units', `m = ${pmNum(m)} kg, r = ${pmNum(radius)} ${ru} = ${pmNum(r)} m`)];
  if (given === 'speed') {
    const [vk, vu] = pick(PM_SPEED, vUnit, 'vUnit');
    const x = pos(speed, 'speed', PM_CF_MAX.speed); v = x * vk;
    rows.push(step('Speed in m/s', `v = ${pmNum(x)} ${vu} = ${pmNum(v)} m/s`, qty(v, 'm/s')));
  } else if (given === 'rpm') {
    const n = pos(rpm, 'rpm', PM_CF_MAX.rpm); const w = (n * 2 * Math.PI) / 60; v = w * r;
    rows.push(step('Angular velocity', `ω = ${pmNum(n)} x 2π / 60 = ${pmNum(w)} rad/s`, qty(w, 'rad/s')));
    rows.push(step('Speed', `v = ω x r = ${pmNum(w)} x ${pmNum(r)} = ${pmNum(v)} m/s`, qty(v, 'm/s')));
  } else if (given === 'period') {
    const T = pos(period, 'period', PM_CF_MAX.period); v = (2 * Math.PI * r) / T;
    rows.push(step('Speed', `v = 2π x r / T = 2π x ${pmNum(r)} / ${pmNum(T)} = ${pmNum(v)} m/s`, qty(v, 'm/s')));
  } else throw new EngineInputError('invalid_option', 'given');
  const a = (v * v) / r; const F = m * a; const w = v / r;
  rows.push(step('Centripetal acceleration', `a = v² / r = ${pmNum(v)}² / ${pmNum(r)} = ${pmNum(a)} m/s²`, qty(a, 'm/s²')));
  rows.push(step('Centripetal force', `F = m x a = ${pmNum(m)} x ${pmNum(a)} = ${pmNum(F)} N`, pmScaled(F, 'N')));
  return {
    values: {
      result: pmScaled(F, 'N'),
      lbf: qty(F / SN_LBF, 'lbf'), kgf: qty(F / SN_G0, 'kgf'),
      accel: qty(a, 'm/s²'), accelG: qty(a / SN_G0, 'g'),
      speed: qty(v, 'm/s'), speedKmh: qty(v * 3.6, 'km/h'), speedMph: qty(v / PH_MPH, 'mph'),
      omega: qty(w, 'rad/s'), rpm: qty((w * 60) / (2 * Math.PI), 'rpm'), period: qty((2 * Math.PI) / w, 's'),
      // A tyre cannot grip beyond about μ = 2, so the road figures are hidden
      // for faster turns (a ball on a string, a centrifuge).
      friction: a / SN_G0 <= 2 ? round(a / SN_G0, 3) : null,
      bank: a / SN_G0 <= 2 ? qty((Math.atan(a / SN_G0) * 180) / Math.PI, '°') : null,
      rows,
    },
    assumptions: [
      'Uniform circular motion: constant speed on a circle of fixed radius, F = m x v² / r.',
      'The friction and banking figures assume a flat or banked road on Earth (g = 9.80665 m/s²) with no other forces.',
    ],
  };
}

// ---- 7. Angular acceleration --------------------------------------------------------------

export const PM_TQ_UNITS = { nm: [1, 'N m'], lbfft: [SN_LBF * SN_FT, 'lbf ft'], lbfin: [SN_LBF * SN_IN, 'lbf in'] };
export const PM_I_UNITS = { kgm2: [1, 'kg m²'], kgcm2: [1e-4, 'kg cm²'], lbft2: [SN_LB * SN_FT * SN_FT, 'lb ft²'], lbin2: [SN_LB * SN_IN * SN_IN, 'lb in²'] };
export const PM_AT_UNITS = { ms2: [1, 'm/s²'], fts2: [SN_FT, 'ft/s²'], g: [SN_G0, 'g'] };
export const PM_AA_MAX = { rate: 1e6, time: 1e5, torque: 1e7, inertia: 1e9, at: 1e6, radius: 1e4 };
const AA_R = lenUnits(['m', 'cm', 'mm', 'in', 'ft']);

export function pmAngularAccel({ mode = 'change', w1, w2, wUnit = 'rpm', time, torque, tqUnit = 'nm', inertia, iUnit = 'kgm2', at, atUnit = 'ms2', radius, rUnit = 'm' }) {
  const [rk, ru] = pick(AA_R, rUnit, 'rUnit');
  const r = pos(radius, 'radius', PM_AA_MAX.radius) * rk;
  let alpha; let turned = null; let timeToStop = null; const rows = [];
  if (mode === 'change') {
    const [wk, wu] = pick(PM_RATE, wUnit, 'wUnit');
    const a = need(w1, 'w1', { min: -PM_AA_MAX.rate, max: PM_AA_MAX.rate }) * wk;
    const b = need(w2, 'w2', { min: -PM_AA_MAX.rate, max: PM_AA_MAX.rate }) * wk;
    const t = pos(time, 'time', PM_AA_MAX.time);
    alpha = (b - a) / t;
    rows.push(step('Angular velocities in rad/s', `ω1 = ${pmNum(w1)} ${wu} = ${pmNum(a)} rad/s, ω2 = ${pmNum(w2)} ${wu} = ${pmNum(b)} rad/s`));
    rows.push(step('Change over the time', `α = (ω2 - ω1) / t = (${pmNum(b)} - ${pmNum(a)}) / ${pmNum(t)} = ${pmNum(alpha)} rad/s²`, qty(alpha, 'rad/s²')));
    const th = ((a + b) / 2) * t; turned = qty(th / (2 * Math.PI), 'rev');
    rows.push(step('Angle turned meanwhile', `θ = (ω1 + ω2) / 2 x t = ${pmNum(th)} rad = ${pmNum(th / (2 * Math.PI))} rev`, turned));
  } else if (mode === 'torque') {
    const [tk, tu] = pick(PM_TQ_UNITS, tqUnit, 'tqUnit');
    const [ik, iu] = pick(PM_I_UNITS, iUnit, 'iUnit');
    const T = need(torque, 'torque', { min: -PM_AA_MAX.torque, max: PM_AA_MAX.torque }) * tk;
    const I = pos(inertia, 'inertia', PM_AA_MAX.inertia) * ik;
    alpha = T / I;
    rows.push(step('Torque and moment of inertia in SI units', `τ = ${pmNum(torque)} ${tu} = ${pmNum(T)} N m, I = ${pmNum(inertia)} ${iu} = ${pmNum(I)} kg m²`));
    rows.push(step('Divide the torque by the moment of inertia', `α = τ / I = ${pmNum(T)} / ${pmNum(I)} = ${pmNum(alpha)} rad/s²`, qty(alpha, 'rad/s²')));
  } else if (mode === 'tangential') {
    const [ak, au] = pick(PM_AT_UNITS, atUnit, 'atUnit');
    const A = need(at, 'at', { min: -PM_AA_MAX.at, max: PM_AA_MAX.at }) * ak;
    alpha = A / r;
    rows.push(step('Tangential acceleration in m/s²', `a = ${pmNum(at)} ${au} = ${pmNum(A)} m/s²`));
    rows.push(step('Divide by the radius', `α = a / r = ${pmNum(A)} / ${pmNum(r)} = ${pmNum(alpha)} rad/s²`, qty(alpha, 'rad/s²')));
  } else throw new EngineInputError('invalid_option', 'mode');
  if (mode !== 'tangential') rows.push(step('Tangential acceleration at the radius', `a = α x r = ${pmNum(alpha)} x ${pmNum(r)} = ${pmNum(alpha * r)} m/s²`, qty(alpha * r, 'm/s²')));
  if (mode === 'change') {
    const b = w2 * PM_RATE[wUnit][0];
    if (alpha < 0 && b > 0) timeToStop = qty(-b / alpha, 's');
  }
  return {
    values: {
      result: qty(alpha, 'rad/s²'),
      degs2: qty((alpha * 180) / Math.PI, '°/s²'), rpmPerS: qty((alpha * 60) / (2 * Math.PI), 'rpm per s'), revs2: qty(alpha / (2 * Math.PI), 'rev/s²'),
      tangential: qty(alpha * r, 'm/s²'), radius: qty(radius, ru),
      turned, timeToStop,
      rows,
    },
    assumptions: [
      'The angular acceleration is taken as constant over the time, so the result is the average.',
      'A negative angular acceleration slows the rotation down (or speeds it up in the other direction).',
    ],
  };
}

// ---- 8. Braking distance -----------------------------------------------------------------

// Friction coefficients for a car tyre: round textbook values chosen to
// illustrate the physics, not measured for any vehicle or road.
export const PM_SURFACES = { dry: 0.7, wet: 0.4, snow: 0.2, ice: 0.1 };
export const PM_BRAKE_MAX = { speed: 300, reaction: 5, mu: 1.5, grade: 20 };
const BRAKE_TABLE = { kmh: [30, 50, 70, 90, 110, 130], mph: [20, 30, 40, 50, 60, 70, 80] };

export function pmBraking({ speed, vUnit = 'kmh', reaction = 1.5, surface = 'dry', mu, grade = 0 }) {
  if (vUnit !== 'kmh' && vUnit !== 'mph') throw new EngineInputError('invalid_option', 'vUnit');
  const [vk, vu] = PM_SPEED[vUnit];
  const us = vUnit === 'mph';
  const dk = us ? SN_FT : 1; const du = us ? 'ft' : 'm';
  const x = pos(speed, 'speed', PM_BRAKE_MAX.speed);
  const tr = nonNeg(reaction, 'reaction', PM_BRAKE_MAX.reaction);
  const f = surface === 'custom' ? need(mu, 'mu', { min: 0.05, max: PM_BRAKE_MAX.mu }) : pick(PM_SURFACES, surface, 'surface');
  const G = need(grade, 'grade', { min: -PM_BRAKE_MAX.grade, max: PM_BRAKE_MAX.grade });
  const th = Math.atan(G / 100);
  const a = SN_G0 * (f * Math.cos(th) + Math.sin(th));
  if (!(a > 0)) throw new EngineInputError('below_min', 'grade');
  const dist = (s) => { const v = s * vk; return { react: v * tr, brake: (v * v) / (2 * a) }; };
  const v = x * vk; const { react, brake } = dist(x); const total = react + brake;
  const speeds = [...new Set([...BRAKE_TABLE[vUnit], x])].sort((p, q) => p - q);
  return {
    values: {
      result: qty(total / dk, du),
      reactionDist: qty(react / dk, du), brakingDist: qty(brake / dk, du),
      metres: qty(total, 'm'), feet: qty(total / SN_FT, 'ft'),
      decel: qty(a, 'm/s²'), decelG: qty(a / SN_G0, 'g'),
      stopTime: qty(tr + v / a, 's'), ms: qty(v, 'm/s'), mu: f,
      rows: speeds.map((s) => { const d = dist(s); return { speed: qty(s, vu), react: qty(d.react / dk, du), brake: qty(d.brake / dk, du), total: qty((d.react + d.brake) / dk, du) }; }),
    },
    assumptions: [
      'Reaction distance = speed x reaction time; braking distance = v² / (2 x μ x g), adjusted for the slope.',
      'Constant deceleration with the wheels at the friction limit; no brake fade, ABS behaviour or load transfer.',
    ],
  };
}

// ---- 9. Engine displacement ----------------------------------------------------------------

export const PM_ENGINE_UNITS = { mm: [0.1, 'mm'], cm: [1, 'cm'], in: [2.54, 'in'] };
export const PM_ENGINE_MAX = { size: 1000, cylinders: 24, chamber: 10000 };

export function pmDisplacement({ bore, stroke, unit = 'mm', cylinders = 4, chamber = 0 }) {
  const [k, u] = pick(PM_ENGINE_UNITS, unit, 'unit');
  const b = pos(bore, 'bore', PM_ENGINE_MAX.size) * k; const s = pos(stroke, 'stroke', PM_ENGINE_MAX.size) * k;
  const n = need(cylinders, 'cylinders', { min: 1, max: PM_ENGINE_MAX.cylinders });
  if (!Number.isInteger(n)) throw new EngineInputError('not_an_integer', 'cylinders');
  const c = nonNeg(chamber, 'chamber', PM_ENGINE_MAX.chamber);
  const area = (Math.PI / 4) * b * b; const one = area * s; const total = one * n;
  const ratio = b / s;
  const rows = [
    step('Bore and stroke in centimetres', `bore = ${pmNum(bore)} ${u} = ${pmNum(b)} cm, stroke = ${pmNum(stroke)} ${u} = ${pmNum(s)} cm`),
    step('Piston area', `A = π / 4 x bore² = π / 4 x ${pmNum(b)}² = ${pmNum(area)} cm²`, qty(area, 'cm²')),
    step('Swept volume of one cylinder', `V1 = A x stroke = ${pmNum(area)} x ${pmNum(s)} = ${pmNum(one)} cm³`, qty(one, 'cc')),
    step('All cylinders', `V = V1 x ${n} = ${pmNum(total)} cm³ = ${pmNum(total / 1000)} L`, qty(total, 'cc')),
    step('In cubic inches', `${pmNum(total)} / 16.387064 = ${pmNum(total / 16.387064)} in³`, qty(total / 16.387064, 'in³')),
  ];
  let cr = null;
  if (c > 0) { cr = (one + c) / c; rows.push(step('Compression ratio', `(V1 + chamber) / chamber = (${pmNum(one)} + ${pmNum(c)}) / ${pmNum(c)} = ${pmNum(cr)} : 1`, qty(cr, ': 1'))); }
  return {
    values: {
      result: qty(total, 'cc'),
      litres: qty(total / 1000, 'L'), cubicInches: qty(total / 16.387064, 'in³'),
      perCylinder: qty(one, 'cc'), ratio: round(ratio, 3),
      shape: Math.abs(ratio - 1) < 0.005 ? 'square' : ratio > 1 ? 'oversquare' : 'undersquare',
      compression: cr === null ? null : qty(cr, ': 1'),
      pistonArea: qty(area, 'cm²'),
      rows,
    },
    assumptions: [
      'Swept volume = π / 4 x bore² x stroke x number of cylinders (1 cc = 1 cm³; 1 in³ = 16.387064 cm³).',
      'The compression ratio is the geometric one: swept plus clearance volume over clearance volume.',
    ],
  };
}

// ---- 10. Escape velocity --------------------------------------------------------------------

export const PM_ESC_MAX = { mass: 1e31, radius: 1e9, altitude: 1e9 };
const ESC_MASS = { kg: [1, 'kg'], earth: [PM_MASS.earth, 'Earth masses'], jupiter: [PM_MASS.jupiter, 'Jupiter masses'], sun: [PM_MASS.sun, 'solar masses'] };
const ESC_R = { km: [1000, 'km'], mi: [PH_MILE, 'mi'], earth: [PM_BODY.earth.r, 'Earth radii'] };
const ESC_H = { km: [1000, 'km'], mi: [PH_MILE, 'mi'] };
const V_EARTH = Math.sqrt((2 * PM_BODY.earth.gm) / PM_BODY.earth.r);

export function pmEscape({ body = 'earth', mass, mUnit = 'earth', radius, rUnit = 'km', altitude = 0, hUnit = 'km' }) {
  const [hk, hu] = pick(ESC_H, hUnit, 'hUnit');
  const h = nonNeg(altitude, 'altitude', PM_ESC_MAX.altitude) * hk;
  let GM; let R;
  if (body === 'custom') {
    const [mk] = pick(ESC_MASS, mUnit, 'mUnit');
    const [rk] = pick(ESC_R, rUnit, 'rUnit');
    GM = PM_G * pos(mass, 'mass', PM_ESC_MAX.mass) * mk; R = pos(radius, 'radius', PM_ESC_MAX.radius) * rk;
  } else {
    const b = pick(PM_BODY, body, 'body'); GM = b.gm; R = b.r;
  }
  const r = R + h; const v = Math.sqrt((2 * GM) / r);
  const rows = [
    step(body === 'custom' ? 'GM from the mass' : 'GM of the body', body === 'custom' ? `GM = G x M = ${pmNum(PM_G)} x ${pmNum(GM / PM_G)} = ${pmNum(GM)} m³/s²` : `GM = ${pmNum(GM)} m³/s² (M = GM / G = ${pmNum(GM / PM_G)} kg)`),
    step('Distance from the centre', `r = R + h = ${pmNum(R / 1000)} km + ${pmNum(h / 1000)} km = ${pmNum(r / 1000)} km`, qty(r / 1000, 'km')),
    step('Square of the escape velocity', `v² = 2 x GM / r = 2 x ${pmNum(GM)} / ${pmNum(r)} = ${pmNum(v * v)} m²/s²`),
    step('Escape velocity', `v = √${pmNum(v * v)} = ${pmNum(v)} m/s = ${pmNum(v / 1000)} km/s`, qty(v / 1000, 'km/s')),
    step('Circular orbit speed at the same distance', `v / √2 = ${pmNum(v / Math.SQRT2)} m/s`, qty(v / Math.SQRT2 / 1000, 'km/s')),
  ];
  return {
    values: {
      result: qty(v / 1000, 'km/s'),
      ms: qty(v, 'm/s'), kmh: qty(v * 3.6, 'km/h'), mph: qty(v / PH_MPH, 'mph'), mis: qty(v / PH_MILE, 'mi/s'),
      orbit: qty(v / Math.SQRT2 / 1000, 'km/s'), gravity: qty(GM / (r * r), 'm/s²'),
      massSci: `${pmNum(GM / PM_G)} kg`, gm: `${pmNum(GM)} m³/s²`,
      distance: qty(r / hk, hu), vsEarth: round(v / V_EARTH, 4),
      lightShare: v / SN_C >= 0.01 ? round((v / SN_C) * 100, 2) : null,
      rows,
    },
    assumptions: [
      'Newtonian escape velocity v = √(2GM / r) from a body that is a sphere, without air drag or rotation.',
      'G = 6.67430 x 10^-11 m³/(kg s²) (CODATA 2018); named bodies use their equatorial radius.',
    ],
  };
}

// ---- 11. Lever -----------------------------------------------------------------------------

export const PM_LEVER_MAX = { force: 1e7, arm: 1e4 };
const LEVER_D = lenUnits(['m', 'cm', 'ft', 'in']);

export function pmLever({ find = 'effort', leverClass = 'first', load, effort, fUnit = 'kgf', loadArm, effortArm, dUnit = 'm' }) {
  const [fk, fu] = pick(PM_F_UNITS, fUnit, 'fUnit');
  const [dk, du] = pick(LEVER_D, dUnit, 'dUnit');
  if (!['first', 'second', 'third'].includes(leverClass)) throw new EngineInputError('invalid_option', 'leverClass');
  let FL; let FE; let dL; let dE; let result; const rows = [];
  if (find === 'effort') {
    FL = pos(load, 'load', PM_LEVER_MAX.force); dL = pos(loadArm, 'loadArm', PM_LEVER_MAX.arm); dE = pos(effortArm, 'effortArm', PM_LEVER_MAX.arm);
    FE = (FL * dL) / dE; result = qty(FE, fu);
    rows.push(step('Moment of the load', `${pmNum(FL)} ${fu} x ${pmNum(dL)} ${du} = ${pmNum(FL * dL)} ${fu} ${du}`));
    rows.push(step('Effort that balances it', `effort = ${pmNum(FL * dL)} / ${pmNum(dE)} = ${pmNum(FE)} ${fu}`, qty(FE, fu)));
  } else if (find === 'load') {
    FE = pos(effort, 'effort', PM_LEVER_MAX.force); dL = pos(loadArm, 'loadArm', PM_LEVER_MAX.arm); dE = pos(effortArm, 'effortArm', PM_LEVER_MAX.arm);
    FL = (FE * dE) / dL; result = qty(FL, fu);
    rows.push(step('Moment of the effort', `${pmNum(FE)} ${fu} x ${pmNum(dE)} ${du} = ${pmNum(FE * dE)} ${fu} ${du}`));
    rows.push(step('Load it can balance', `load = ${pmNum(FE * dE)} / ${pmNum(dL)} = ${pmNum(FL)} ${fu}`, qty(FL, fu)));
  } else if (find === 'effortArm') {
    FL = pos(load, 'load', PM_LEVER_MAX.force); FE = pos(effort, 'effort', PM_LEVER_MAX.force); dL = pos(loadArm, 'loadArm', PM_LEVER_MAX.arm);
    dE = (FL * dL) / FE; result = qty(dE, du);
    rows.push(step('Moment of the load', `${pmNum(FL)} ${fu} x ${pmNum(dL)} ${du} = ${pmNum(FL * dL)} ${fu} ${du}`));
    rows.push(step('Effort arm needed', `effort arm = ${pmNum(FL * dL)} / ${pmNum(FE)} = ${pmNum(dE)} ${du}`, qty(dE, du)));
  } else if (find === 'loadArm') {
    FL = pos(load, 'load', PM_LEVER_MAX.force); FE = pos(effort, 'effort', PM_LEVER_MAX.force); dE = pos(effortArm, 'effortArm', PM_LEVER_MAX.arm);
    dL = (FE * dE) / FL; result = qty(dL, du);
    rows.push(step('Moment of the effort', `${pmNum(FE)} ${fu} x ${pmNum(dE)} ${du} = ${pmNum(FE * dE)} ${fu} ${du}`));
    rows.push(step('Load arm that balances it', `load arm = ${pmNum(FE * dE)} / ${pmNum(FL)} = ${pmNum(dL)} ${du}`, qty(dL, du)));
  } else throw new EngineInputError('invalid_option', 'find');
  // Second class: the load sits between the fulcrum and the effort, so the
  // effort arm is the longer one; third class: the other way round.
  if ((leverClass === 'second' && dE <= dL) || (leverClass === 'third' && dE >= dL)) throw new EngineInputError('invalid_option', 'leverClass');
  const ma = dE / dL;
  const reaction = leverClass === 'first' ? FE + FL : leverClass === 'second' ? FL - FE : FE - FL;
  const bar = leverClass === 'first' ? dE + dL : Math.max(dE, dL);
  rows.push(step('Mechanical advantage', `MA = effort arm / load arm = ${pmNum(dE)} / ${pmNum(dL)} = ${pmNum(ma)}`, qty(ma, '')));
  rows.push(step('Force on the fulcrum', leverClass === 'first' ? `effort + load = ${pmNum(reaction)} ${fu}` : leverClass === 'second' ? `load - effort = ${pmNum(reaction)} ${fu}` : `effort - load = ${pmNum(reaction)} ${fu}`, qty(reaction, fu)));
  return {
    values: {
      result,
      effort: qty(FE, fu), load: qty(FL, fu), effortN: pmScaled(FE * fk, 'N'), loadN: pmScaled(FL * fk, 'N'),
      advantage: round(ma, 4), effortArm: qty(dE, du), loadArm: qty(dL, du),
      fulcrum: qty(reaction, fu), barLength: qty(bar, du), moment: qty(FL * fk * dL * dk, 'N m'),
      rows,
    },
    assumptions: [
      'The law of the lever: load x load arm = effort x effort arm, each arm measured from the fulcrum at right angles to the force.',
      'A rigid, weightless bar in balance, with forces at right angles to it and no friction at the fulcrum.',
    ],
  };
}

// ---- 12. Terminal velocity --------------------------------------------------------------------

// Drag coefficients of simple shapes: the usual textbook table (Hoerner,
// Fluid-Dynamic Drag; NASA Glenn for the flat plate). They hold for a range of
// Reynolds numbers and are typical, not exact, values.
export const PM_CD = { sphere: 0.47, halfSphere: 0.42, cone: 0.5, cube: 1.05, longCylinder: 0.82, shortCylinder: 1.15, flatPlate: 1.28, streamlined: 0.04 };
export const PM_TV_MAX = { mass: 1e6, area: 1e4, diameter: 1e4, cd: 5, altitude: 20000 };
const TV_M = { kg: [1, 'kg'], g: [1e-3, 'g'], lb: [SN_LB, 'lb'] };
const TV_A = { m2: [1, 'm²'], cm2: [1e-4, 'cm²'], ft2: [SN_FT * SN_FT, 'ft²'], in2: [SN_IN * SN_IN, 'in²'] };
const TV_D = lenUnits(['cm', 'mm', 'm', 'in', 'ft']);
const TV_H = { m: [1, 'm'], ft: [SN_FT, 'ft'] };

// Air density of the International Standard Atmosphere (ISO 2533, US Standard
// Atmosphere 1976) up to 20 km: troposphere with a lapse rate of 6.5 K/km,
// then the isothermal layer at 216.65 K. The layers are defined in
// geopotential height, so the geometric altitude z is converted first.
export function pmIsaDensity(z) {
  const h = (6356766 * z) / (6356766 + z);
  const R = 287.05287; const T0 = 288.15; const L = 0.0065; const rho0 = 1.225;
  const ex = SN_G0 / (R * L);
  if (h <= 11000) return rho0 * (1 - (L * h) / T0) ** (ex - 1);
  const rho11 = rho0 * (1 - (L * 11000) / T0) ** (ex - 1);
  return rho11 * Math.exp((-SN_G0 * (h - 11000)) / (R * 216.65));
}

export function pmTerminal({ mass, mUnit = 'kg', sizeBy = 'diameter', area, aUnit = 'm2', diameter, dUnit = 'cm', shape = 'sphere', cd, altitude = 0, hUnit = 'm' }) {
  const [mk] = pick(TV_M, mUnit, 'mUnit');
  const [hk] = pick(TV_H, hUnit, 'hUnit');
  const m = pos(mass, 'mass', PM_TV_MAX.mass) * mk;
  let A;
  if (sizeBy === 'area') { const [ak] = pick(TV_A, aUnit, 'aUnit'); A = pos(area, 'area', PM_TV_MAX.area) * ak; }
  else if (sizeBy === 'diameter') { const [dk] = pick(TV_D, dUnit, 'dUnit'); const d = pos(diameter, 'diameter', PM_TV_MAX.diameter) * dk; A = (Math.PI / 4) * d * d; }
  else throw new EngineInputError('invalid_option', 'sizeBy');
  const C = shape === 'custom' ? pos(cd, 'cd', PM_TV_MAX.cd) : pick(PM_CD, shape, 'shape');
  const h = nonNeg(altitude, 'altitude', PM_TV_MAX.altitude) * hk;
  const rho = pmIsaDensity(h); const g = SN_G0;
  const vt = Math.sqrt((2 * m * g) / (rho * A * C));
  const tau = vt / g;
  const t90 = tau * Math.atanh(0.9); const d90 = ((vt * vt) / g) * Math.log(Math.cosh(Math.atanh(0.9)));
  const us = mUnit === 'lb' || (sizeBy === 'area' ? aUnit === 'ft2' || aUnit === 'in2' : dUnit === 'in' || dUnit === 'ft');
  const sk = us ? PH_MPH : 1 / 3.6; const su = us ? 'mph' : 'km/h';
  const lk = us ? SN_FT : 1; const lu = us ? 'ft' : 'm';
  const t99 = tau * Math.atanh(0.99);
  const times = phSteps(round(t99, 1) || 0.1);
  return {
    values: {
      result: qty(vt / sk, su),
      ms: qty(vt, 'm/s'), kmh: qty(vt * 3.6, 'km/h'), mph: qty(vt / PH_MPH, 'mph'),
      t90: qty(t90, 's'), d90: qty(d90 / lk, lu),
      density: round(rho, 4), area: qty(A, 'm²'), cd: C, dragArea: qty(C * A, 'm²'), weight: qty(m * g, 'N'),
      rows: times.map((t) => {
        const v = vt * Math.tanh(t / tau); const d = ((vt * vt) / g) * Math.log(Math.cosh(t / tau));
        return { t: qty(t, 's'), speed: qty(v / sk, su), share: round((v / vt) * 100, 1), fallen: qty(d / lk, lu) };
      }),
    },
    assumptions: [
      'Drag grows with the square of the speed: F = 1/2 x ρ x Cd x A x v², and terminal velocity is where it equals the weight.',
      'Falling from rest in still air of the International Standard Atmosphere at that altitude; buoyancy is ignored.',
    ],
  };
}

// ---- 13. Thermal expansion --------------------------------------------------------------------

// Typical coefficients near room temperature, per kelvin: linear α for solids
// and volumetric β for liquids. Real values depend on the alloy, grade and
// temperature. Water is not given a constant: its expansion changes sign at
// 4 °C, so its volume follows from Kell's density formula instead.
export const PM_SOLIDS = { steel: 12e-6, stainless: 17.3e-6, aluminium: 23.1e-6, copper: 16.5e-6, brass: 19e-6, glass: 9e-6, borosilicate: 3.3e-6, concrete: 12e-6, invar: 1.2e-6, pvc: 52e-6 };
export const PM_LIQUIDS = { ethanol: 1.1e-3, petrol: 9.5e-4, mercury: 1.82e-4 };

// Density of air free water at 1 atm, kg/m³, 0 to 100 °C (G. S. Kell, J. Chem.
// Eng. Data 20 (1975) 97).
export function pmWaterDensity(t) {
  return (999.83952 + 16.945176 * t - 7.9870401e-3 * t ** 2 - 46.170461e-6 * t ** 3 + 105.56302e-9 * t ** 4 - 280.54253e-12 * t ** 5) / (1 + 16.879850e-3 * t);
}
export const PM_TE_MAX = { size: 1e6, temp: 1500, coef: 10000 };
const TE_L = lenUnits(['m', 'mm', 'cm', 'in', 'ft']);
const TE_V = { l: [1, 'L'], ml: [1e-3, 'mL'], m3: [1000, 'm³'], gal: [SN_GAL * 1000, 'US gal'], ft3: [SN_FT3 * 1000, 'ft³'], in3: [SN_IN3 * 1000, 'in³'] };
const ZERO = { c: -273.15, f: -459.67, k: 0 };

export function pmThermal({ mode = 'linear', material = 'steel', coef, coefUnit = 'perC', length, area, lUnit = 'm', volume, vUnit = 'l', t1, t2, tUnit = 'c' }) {
  if (!Object.prototype.hasOwnProperty.call(ZERO, tUnit)) throw new EngineInputError('invalid_option', 'tUnit');
  const T1 = need(t1, 't1', { max: PM_TE_MAX.temp }); const T2 = need(t2, 't2', { max: PM_TE_MAX.temp });
  if (T1 < ZERO[tUnit]) throw new EngineInputError('below_absolute_zero', 't1');
  if (T2 < ZERO[tUnit]) throw new EngineInputError('below_absolute_zero', 't2');
  const dT = (T2 - T1) * (tUnit === 'f' ? 5 / 9 : 1); // kelvin
  const tu = { c: '°C', f: '°F', k: 'K' }[tUnit];
  const toC = (t) => (tUnit === 'c' ? t : tUnit === 'k' ? t - 273.15 : ((t - 32) * 5) / 9);
  let c = null; let liquid = false; const water = material === 'water';
  if (material === 'custom') {
    const per = pick({ perC: 1, perF: 9 / 5 }, coefUnit, 'coefUnit');
    c = need(coef, 'coef', { min: -PM_TE_MAX.coef, max: PM_TE_MAX.coef }) * 1e-6 * per;
  } else if (Object.prototype.hasOwnProperty.call(PM_SOLIDS, material)) c = PM_SOLIDS[material];
  else if (Object.prototype.hasOwnProperty.call(PM_LIQUIDS, material)) { c = PM_LIQUIDS[material]; liquid = true; }
  else if (water) liquid = true;
  else throw new EngineInputError('invalid_option', 'material');
  if (liquid && mode !== 'volume') throw new EngineInputError('invalid_option', 'material');
  let k; let u; let x0; let mult;
  if (mode === 'linear') { [k, u] = pick(TE_L, lUnit, 'lUnit'); x0 = pos(length, 'length', PM_TE_MAX.size); mult = 1; }
  else if (mode === 'area') { [k, u] = pick(TE_L, lUnit, 'lUnit'); u = `${u}²`; x0 = pos(area, 'area', PM_TE_MAX.size); mult = 2; }
  else if (mode === 'volume') { [k, u] = pick(TE_V, vUnit, 'vUnit'); x0 = pos(volume, 'volume', PM_TE_MAX.size); mult = material === 'custom' || liquid ? 1 : 3; }
  else throw new EngineInputError('invalid_option', 'mode');
  const sym = mode === 'linear' ? 'L' : mode === 'area' ? 'A' : 'V';
  const rows = [step('Temperature change', `ΔT = ${pmNum(T2)} ${tu} - ${pmNum(T1)} ${tu} = ${pmNum(dT)} K${tUnit === 'f' ? ` (${pmNum(T2 - T1)} °F x 5/9)` : ''}`, qty(dT, 'K'))];
  let dx; let coefUsed;
  if (water) {
    const c1 = toC(T1); const c2 = toC(T2);
    if (c1 < 0 || c2 < 0) throw new EngineInputError('below_min', c1 < 0 ? 't1' : 't2');
    if (c1 > 100 || c2 > 100) throw new EngineInputError('above_max', c1 > 100 ? 't1' : 't2');
    const r1 = pmWaterDensity(c1); const r2 = pmWaterDensity(c2);
    dx = x0 * (r1 / r2 - 1); coefUsed = dT === 0 ? null : dx / (x0 * dT);
    rows.push(step('Water density at each temperature', `ρ1 = ${pmNum(r1, 7)} kg/m³, ρ2 = ${pmNum(r2, 7)} kg/m³`));
    rows.push(step('Change in volume', `ΔV = V0 x (ρ1 / ρ2 - 1) = ${pmNum(x0)} x ${pmNum(r1 / r2 - 1)} = ${pmNum(dx)} ${u}`, qty(dx, u)));
  } else {
    coefUsed = c * mult; // per kelvin, for this mode
    dx = coefUsed * x0 * dT;
    const coefName = mode === 'linear' ? 'α' : mode === 'area' ? '2α' : liquid || material === 'custom' ? 'β' : '3α';
    rows.push(step('Coefficient used', `${coefName} = ${pmNum(coefUsed * 1e6)} x 10^-6 per K`, qty(coefUsed * 1e6, 'x 10^-6 /K')));
    rows.push(step('Change in size', `Δ${sym} = ${coefName} x ${sym}0 x ΔT = ${pmNum(coefUsed)} x ${pmNum(x0)} x ${pmNum(dT)} = ${pmNum(dx)} ${u}`, qty(dx, u)));
  }
  const x1 = x0 + dx;
  rows.push(step('New size', `${sym} = ${sym}0 + Δ${sym} = ${pmNum(x0, 9)} + ${pmNum(dx)} = ${pmNum(x1, 9)} ${u}`, qty(x1, u)));
  const lin = mode === 'linear';
  return {
    values: {
      result: qty(dx, u),
      final: qty(x1, u), percent: round((dx / x0) * 100, 4),
      finalFine: mode === 'linear' ? qty(x1 * k * 1000, 'mm') : mode === 'area' ? qty(x1 * k * k * 1e6, 'mm²') : qty(x1 * k * 1000, 'mL'),
      mm: lin ? qty(dx * k * 1000, 'mm') : null, inches: lin ? qty((dx * k) / SN_IN, 'in') : null,
      litres: mode === 'volume' && vUnit !== 'l' ? qty(dx * k, 'L') : null,
      dT: qty(dT, 'K'), dTf: qty(dT * 1.8, '°F'), coef: coefUsed === null ? null : qty(coefUsed * 1e6, 'x 10^-6 /K'),
      rows,
    },
    assumptions: [
      'Linear expansion ΔL = α x L0 x ΔT; area 2α and volume 3α for a solid that expands equally in all directions; liquids use their own β.',
      'The coefficient is taken as constant over the temperature range; water instead follows its measured density at each temperature.',
    ],
  };
}

export const ENGINES = {
  EVERYDAY: {
    pmGravForce, pmPendulum, pmAngularVelocity, pmEfficiency, pmMomentum, pmCentripetal, pmAngularAccel,
    pmBraking, pmDisplacement, pmEscape, pmLever, pmTerminal, pmThermal,
  },
};
