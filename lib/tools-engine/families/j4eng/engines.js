// Family j4eng: engine functions (owned by its builder).
//
// Engineering, science and sport formulas: spindle speed and feed, thread
// pitch, tapers, true position, pipe rolling offsets, roll length, vertical
// road curves, turbocharger airflow, power to weight, wind correction,
// density, viscosity, hardness and water potential, statistical power,
// Wilks and DOTS scores, WHIP and triathlon times. Pure functions; every
// input is checked here. Constants are SI definitions or cited standards;
// anything that varies is the reader's input.

import { EngineInputError, round } from '../../core.js';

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
const qty = (n, u) => (u ? { n: Object.is(n, -0) ? 0 : n, u } : { n: Object.is(n, -0) ? 0 : n });
const ceil = (x) => Math.ceil(x - 1e-9);
const RAD = Math.PI / 180;
const norm360 = (a) => ((a % 360) + 360) % 360;

export const J4E_IN_MM = 25.4;
export const J4E_FT_M = 0.3048;
export const J4E_LB_KG = 0.45359237;
export const J4E_HP_W = 745.69987158227022; // mechanical horsepower, 550 ft lbf/s (NIST SP 811)
export const J4E_PS_W = 735.49875; // metric horsepower, 75 kgf m/s (NIST SP 811)
export const J4E_PSI_KPA = 6.894757293168361;
export const J4E_R_AIR = 8.314462618 / 0.0289644; // J/(kg K), US Standard Atmosphere 1976
export const J4E_R_BAR = 0.08314462618; // L bar/(mol K), CODATA molar gas constant

// ---- 1. Spindle speed and feed ------------------------------------------------------------

export function ecSpindle({ unit = 'metric', diameter, speed, teeth, feed }) {
  pick(unit, ['metric', 'us'], 'unit');
  need(diameter, 'diameter', { min: 0.01, max: 2000 });
  need(speed, 'speed', { min: 1, max: 5000 });
  need(teeth, 'teeth', { min: 1, max: 100, int: true });
  need(feed, 'feed', { min: 0, max: 10 });
  const metric = unit === 'metric';
  const rpm = metric ? (1000 * speed) / (Math.PI * diameter) : (12 * speed) / (Math.PI * diameter);
  const perRev = feed * teeth;
  const rate = rpm * perRev;
  const lu = metric ? 'mm' : 'in';
  return {
    values: {
      rpm: qty(rpm, 'rpm'), feedRate: qty(rate, `${lu}/min`), perRev: qty(perRev, `${lu}/rev`),
      speedOther: metric ? qty(speed / J4E_FT_M, 'ft/min') : qty(speed * J4E_FT_M, 'm/min'),
      feedOther: metric ? qty(rate / J4E_IN_MM, 'in/min') : qty(rate * J4E_IN_MM, 'mm/min'),
    },
    assumptions: ['The cutting speed and feed per tooth come from the tool maker\'s data for your tool and material; the machine\'s top speed and power still limit them.'],
  };
}

// ---- 2. Thread pitch ---------------------------------------------------------------------------

export const J4E_H = Math.sqrt(3) / 2; // fundamental triangle height of a 60° thread, H = 0.866025 P (ISO 68-1)

export function ecThread({ system = 'metric', diameter, pitch, engagement = 75, starts = 1 }) {
  pick(system, ['metric', 'tpi'], 'system');
  need(diameter, 'diameter', { min: 0.05, max: 300 });
  need(pitch, 'pitch', { min: 0.1, max: 100 });
  need(engagement, 'engagement', { min: 50, max: 100 });
  need(starts, 'starts', { min: 1, max: 8, int: true });
  const P = system === 'metric' ? pitch : 1 / pitch;
  const d = diameter;
  const H = J4E_H * P;
  const d3 = d - 2 * (17 / 24) * H; // external minor diameter, h3 = 17/24 H = 0.61343 P
  if (d3 <= 0) throw err('above_max', 'pitch');
  const u = system === 'metric' ? 'mm' : 'in';
  return {
    values: {
      drill: qty(d - 2 * (3 / 4) * H * (engagement / 100), u), pitchDiameter: qty(d - 2 * (3 / 8) * H, u),
      minorInternal: qty(d - 2 * (5 / 8) * H, u), minorExternal: qty(d3, u), height: qty(H, u), depth: qty((17 / 24) * H, u),
      lead: qty(P * starts, u), other: system === 'metric' ? qty(J4E_IN_MM / P, 'TPI') : qty(P * J4E_IN_MM, 'mm'),
    },
    assumptions: ['Basic 60° profile of ISO metric and Unified threads (ISO 68-1, ASME B1.1); real threads are cut slightly smaller within the tolerance class.'],
  };
}

// ---- 3. Taper -------------------------------------------------------------------------------------

export function ecTaper({ unit = 'mm', large, small, length }) {
  pick(unit, ['mm', 'in'], 'unit');
  need(large, 'large', { exclusiveMin: 0, max: 10000 });
  need(small, 'small', { min: 0, max: 10000 });
  need(length, 'length', { exclusiveMin: 0, max: 100000 });
  if (small > large) throw err('above_max', 'small');
  const k = (large - small) / length;
  const half = Math.atan(k / 2) / RAD;
  return {
    values: {
      included: qty(2 * half, '°'), half: qty(half, '°'), ratio: k > 0 ? qty(1 / k) : null, taper: qty(k),
      perUnit: unit === 'in' ? qty(k * 12, 'in/ft') : qty(k * 100, 'mm/100 mm'), percent: qty(k * 100, '%'),
    },
    assumptions: ['A straight cone between the two diameters; the half angle is the setting for the compound rest or the taper attachment.'],
  };
}

// ---- 4. True position ----------------------------------------------------------------------------

export function ecTruePosition({ unit = 'mm', dx, dy, tolerance, feature = 'rfs', mmc, actual }) {
  pick(unit, ['mm', 'in'], 'unit');
  pick(feature, ['rfs', 'hole', 'pin'], 'feature');
  need(dx, 'dx', { min: -1000, max: 1000 });
  need(dy, 'dy', { min: -1000, max: 1000 });
  need(tolerance, 'tolerance', { min: 0, max: 1000 });
  let bonus = 0;
  if (feature !== 'rfs') {
    need(mmc, 'mmc', { exclusiveMin: 0, max: 10000 });
    need(actual, 'actual', { exclusiveMin: 0, max: 10000 });
    bonus = feature === 'hole' ? actual - mmc : mmc - actual;
    if (bonus < 0) throw err(feature === 'hole' ? 'below_min' : 'above_max', 'actual');
  }
  const position = 2 * Math.hypot(dx, dy);
  const allowed = tolerance + bonus;
  return {
    values: {
      position: qty(position, unit), radial: qty(position / 2, unit), allowed: qty(allowed, unit), bonus: qty(bonus, unit),
      margin: qty(allowed - position, unit), verdict: position <= allowed + 1e-12 ? 'pass' : 'fail',
    },
    assumptions: ['Cylindrical tolerance zone: position = 2 √(dx² + dy²) from the measured offsets to the basic location (ASME Y14.5); bonus at MMC applies only when the drawing calls MMC.'],
  };
}

// ---- 5. Rolling offset --------------------------------------------------------------------------

export function ecRollingOffset({ unit = 'in', rise, roll, angle = '45' }) {
  pick(unit, ['in', 'mm'], 'unit');
  pick(angle, ['11.25', '22.5', '45', '60'], 'angle');
  need(rise, 'rise', { min: 0, max: 100000 });
  need(roll, 'roll', { min: 0, max: 100000 });
  const tru = Math.hypot(rise, roll);
  if (tru === 0) throw err('below_min', 'rise');
  const a = Number(angle) * RAD;
  return {
    values: {
      travel: qty(tru / Math.sin(a), unit), trueOffset: qty(tru, unit), run: qty(tru / Math.tan(a), unit),
      multiplier: qty(1 / Math.sin(a)), rollAngle: qty(Math.atan2(rise, roll) / RAD, '°'),
    },
    assumptions: ['Centre line measurements; subtract the fitting take off of both fittings from the travel to get the pipe cut length.'],
  };
}

// ---- 6. Roll length -------------------------------------------------------------------------------

export function ecRollLength({ mode = 'length', unit = 'mm', outer, core, thickness, length }) {
  pick(mode, ['length', 'diameter'], 'mode');
  pick(unit, ['mm', 'in'], 'unit');
  need(core, 'core', { min: 0, max: 10000 });
  need(thickness, 'thickness', { min: 0.0001, max: 100 });
  const longU = unit === 'mm' ? 'm' : 'ft';
  const toLong = unit === 'mm' ? 1000 : 12;
  let D, L;
  if (mode === 'length') {
    D = need(outer, 'outer', { min: 0.1, max: 10000 });
    if (core >= D) throw err('above_max', 'core');
    L = (Math.PI * (D * D - core * core)) / (4 * thickness);
  } else {
    L = need(length, 'length', { min: 0.01, max: 1e7 }) * toLong;
    D = Math.sqrt(core * core + (4 * L * thickness) / Math.PI);
  }
  return {
    values: {
      length: qty(L / toLong, longU), diameter: qty(D, unit), wraps: qty((D - core) / (2 * thickness)),
      lengthOther: unit === 'mm' ? qty(L / J4E_IN_MM / 12, 'ft') : qty((L * J4E_IN_MM) / 1000, 'm'),
    },
    assumptions: ['Material wound tightly with a constant thickness; air between the layers makes the real length a little shorter.'],
  };
}

// ---- 7. Vertical curve -----------------------------------------------------------------------------

export function ecVerticalCurve({ unit = 'ft', g1, g2, length, pviStation, pviElevation, interval }) {
  pick(unit, ['ft', 'm'], 'unit');
  need(g1, 'g1', { min: -30, max: 30 });
  need(g2, 'g2', { min: -30, max: 30 });
  need(length, 'length', { exclusiveMin: 0, max: 100000 });
  need(pviStation, 'pviStation', { min: 0, max: 1e8 });
  need(pviElevation, 'pviElevation', { min: -1000, max: 100000 });
  need(interval, 'interval', { exclusiveMin: 0, max: 100000 });
  if (length / interval > 1000) throw err('below_min', 'interval');
  const A = g2 - g1;
  const pvc = pviStation - length / 2;
  const ePvc = pviElevation - (g1 / 100) * (length / 2);
  const elev = (x) => ePvc + (g1 / 100) * x + (A / (200 * length)) * x * x;
  const xt = A !== 0 ? (-g1 * length) / A : null;
  const turning = xt !== null && xt > 0 && xt < length;
  const rows = [];
  const first = Math.ceil((pvc + 1e-9) / interval) * interval;
  const push = (s) => rows.push({ station: s, elevation: elev(s - pvc), grade: g1 + (A * (s - pvc)) / length });
  push(pvc);
  for (let s = first; s < pvc + length - 1e-9; s += interval) if (s > pvc + 1e-9) push(s);
  push(pvc + length);
  // The chart: the road profile from L / 4 before the PVC to L / 4 after the
  // PVT (grade in, curve, grade out) and the two grade lines from the PVC to
  // the PVI and on to the PVT, at 151 stations plus the PVC, PVI, PVT and the
  // high or low point; values to about six digits of the range drawn.
  const pvt = pvc + length, ePvt = elev(length);
  const road = (st) => (st <= pvc ? ePvc + (g1 / 100) * (st - pvc) : st >= pvt ? ePvt + (g2 / 100) * (st - pvt) : elev(st - pvc));
  const gradeLine = (st) => pviElevation + ((st <= pviStation ? g1 : g2) / 100) * (st - pviStation);
  const places = (scale) => Math.min(12, Math.max(0, 5 - Math.floor(Math.log10(scale))));
  const rs = (v) => round(v, places(1.5 * length)) + 0;
  const stations = [...new Set([...Array.from({ length: 151 }, (_, i) => pvc - length / 4 + (1.5 * length * i) / 150), pvc, pviStation, pvt, ...(turning ? [pvc + xt] : [])].map(rs))].sort((s1, s2) => s1 - s2);
  const heights = stations.flatMap((st) => [road(st), gradeLine(st)]);
  const re = (v) => round(v, places(Math.max(...heights) - Math.min(...heights) || 1)) + 0;
  const profile = stations.map((st) => ({ station: st, road: re(road(st)), grades: st >= rs(pvc) && st <= rs(pvt) ? re(gradeLine(st)) : null }));
  return {
    values: {
      profile, pviAt: pviStation,
      highAt: turning && A < 0 ? elev(xt) : null, lowAt: turning && A > 0 ? elev(xt) : null,
      curveAtPvi: qty(elev(length / 2), unit), pvcStation: qty(pvc, unit), pvcElevation: qty(ePvc, unit),
      pvtStation: qty(pvc + length, unit), pvtElevation: qty(elev(length), unit),
      turnStation: turning ? qty(pvc + xt, unit) : null, turnElevation: turning ? qty(elev(xt), unit) : null,
      k: A !== 0 ? qty(length / Math.abs(A)) : null, a: qty(A, '%'), offset: qty((A * length) / 800, unit),
      shape: A < 0 ? 'crest' : A > 0 ? 'sag' : 'straight', rows,
    },
    assumptions: ['Equal tangent parabolic curve centred on the PVI, as in highway design manuals; stations and elevations in one length unit.'],
  };
}

// ---- 8. Turbo airflow and pressure ratio --------------------------------------------------------

export function ecTurbo({ unit = 'us', power, afr, bsfc, displacement, rpm, ve, temp, ambient, lossBefore, lossAfter, points = [] }) {
  pick(unit, ['us', 'metric'], 'unit');
  need(power, 'power', { min: 1, max: 5000 });
  need(afr, 'afr', { min: 5, max: 25 });
  need(bsfc, 'bsfc', { min: 0.1, max: 1000 });
  need(displacement, 'displacement', { min: 0.05, max: 30 });
  need(rpm, 'rpm', { min: 500, max: 20000 });
  need(ve, 've', { min: 10, max: 150 });
  need(temp, 'temp', { min: -50, max: 300 });
  need(ambient, 'ambient', { min: 5, max: 200 });
  need(lossBefore, 'lossBefore', { min: 0, max: 100 });
  need(lossAfter, 'lossAfter', { min: 0, max: 100 });
  if (lossBefore >= ambient) throw err('above_max', 'lossBefore');
  if (!Array.isArray(points)) throw err('invalid_list', 'points');
  if (points.length > 8) throw err('too_many_items', 'points');
  points.forEach((x, i) => { need(x.rpm, `points.${i}.rpm`, { min: 500, max: 20000 }); need(x.power, `points.${i}.power`, { min: 1, max: 5000 }); });
  const us = unit === 'us';
  // SI: kW, g/kWh, °C, kPa.
  const bsfcSI = us ? (bsfc * J4E_LB_KG * 1000) / (J4E_HP_W / 1000) : bsfc; // g/kWh
  const TK = us ? (temp - 32) / 1.8 + 273.15 : temp + 273.15;
  const kPa = (p) => (us ? p * J4E_PSI_KPA : p);
  const vd = displacement / 1000; // m³
  const p1 = kPa(ambient) - kPa(lossBefore);
  // One operating point: the power (hp or kW) the engine makes at an rpm.
  const at = (pw, n) => {
    const kW = us ? (pw * J4E_HP_W) / 1000 : pw;
    const fuel = (kW * bsfcSI) / 3600 / 1000; // kg/s
    const air = fuel * afr; // kg/s
    const map = (air * J4E_R_AIR * TK) / ((ve / 100) * (n / 120) * vd) / 1000;
    const p2 = map + kPa(lossAfter);
    return { fuel, air, map, p2, pr: p2 / p1 };
  };
  const { fuel, air, map, p2, pr } = at(power, rpm);
  const lbMin = (air / J4E_LB_KG) * 60;
  const outP = (k) => (us ? qty(k / J4E_PSI_KPA, 'psi') : qty(k, 'kPa'));
  const rows = [...points.map((x) => [x.rpm, x.power]), [rpm, power]].sort((a, b) => a[0] - b[0]).map(([n, pw]) => {
    const o = at(pw, n);
    return { rpm: n, power: qty(pw, us ? 'hp' : 'kW'), airflow: us ? qty((o.air / J4E_LB_KG) * 60, 'lb/min') : qty(o.air, 'kg/s'), boost: outP(o.map - kPa(ambient)), pr: qty(o.pr) };
  });
  return {
    values: {
      pr: qty(pr), airflow: qty(lbMin, 'lb/min'), airflowSI: qty(air, 'kg/s'), map: us ? qty(map / J4E_PSI_KPA, 'psia') : qty(map, 'kPa abs'),
      boost: outP(map - kPa(ambient)), outlet: us ? qty(p2 / J4E_PSI_KPA, 'psia') : qty(p2, 'kPa abs'), inlet: us ? qty(p1 / J4E_PSI_KPA, 'psia') : qty(p1, 'kPa abs'),
      fuel: qty(fuel * 3600, 'kg/h'), rows,
    },
    assumptions: ['Four stroke engine (one intake stroke every two turns); air as an ideal gas with R = 287.058 J/(kg K). Read the compressor map at this airflow and pressure ratio.'],
  };
}

// ---- 9. Power to weight ----------------------------------------------------------------------------

export function ecPowerWeight({ power, pUnit = 'hp', weight, wUnit = 'kg' }) {
  pick(pUnit, ['hp', 'kW', 'PS', 'W'], 'pUnit');
  pick(wUnit, ['kg', 'lb'], 'wUnit');
  need(power, 'power', { exclusiveMin: 0, max: 1e7 });
  need(weight, 'weight', { exclusiveMin: 0, max: 1e7 });
  const W = power * { hp: J4E_HP_W, kW: 1000, PS: J4E_PS_W, W: 1 }[pUnit];
  const kg = wUnit === 'kg' ? weight : weight * J4E_LB_KG;
  const hp = W / J4E_HP_W;
  return {
    values: {
      wPerKg: qty(W / kg, 'W/kg'), hpPerTonne: qty(hp / (kg / 1000), 'hp/t'), kwPerTonne: qty(W / kg, 'kW/t'),
      kgPerHp: qty(kg / hp, 'kg/hp'), lbPerHp: qty(kg / J4E_LB_KG / hp, 'lb/hp'), psPerTonne: qty(W / J4E_PS_W / (kg / 1000), 'PS/t'),
      watts: qty(W, 'W'), kg: qty(kg, 'kg'),
    },
    assumptions: ['Use the same kind of figures for each comparison: kerb weight or race weight, and engine or wheel power.'],
  };
}

// ---- 10. Wind correction angle ------------------------------------------------------------------

export function ecWindCorrection({ course, tas, windDir, windSpeed }) {
  need(course, 'course', { min: 0, max: 360 });
  need(tas, 'tas', { min: 1, max: 5000 });
  need(windDir, 'windDir', { min: 0, max: 360 });
  need(windSpeed, 'windSpeed', { min: 0, max: 1000 });
  const rel = (windDir - course) * RAD;
  // Wind components to a billionth of a knot: a wind at 90° to the course has
  // no headwind, not the -0.0000000000000028 kt left by cos(270°) in floating point.
  const part = (x) => Math.round(x * 1e9) / 1e9;
  const cross = part(windSpeed * Math.sin(rel));
  const head = part(windSpeed * Math.cos(rel));
  if (Math.abs(cross) > tas) throw err('above_max', 'windSpeed');
  const wca = Math.asin(cross / tas);
  const gs = tas * Math.cos(wca) - head;
  if (gs <= 0) throw err('above_max', 'windSpeed');
  return {
    values: {
      heading: qty(norm360(course + wca / RAD), '°'), wca: qty(wca / RAD, '°'), groundspeed: qty(gs, 'kt'),
      headwind: qty(head, 'kt'), crosswind: qty(Math.abs(cross), 'kt'), side: cross > 1e-9 ? 'right' : cross < -1e-9 ? 'left' : 'none',
      timeFactor: qty(tas / gs),
    },
    assumptions: ['Wind direction is where the wind blows from, as in forecasts, in the same reference (true or magnetic) as the course; speeds in one unit (knots shown).'],
  };
}

// ---- 11 and 12. Water density and viscosity -----------------------------------------------------

const tempOf = ({ tempUnit = 'C', tempC, tempF }) => {
  pick(tempUnit, ['C', 'F'], 'tempUnit');
  if (tempUnit === 'C') return need(tempC, 'tempC', { min: 0, max: 100 });
  return (need(tempF, 'tempF', { min: 32, max: 212 }) - 32) / 1.8;
};

// Tanaka et al. (2001) for 0 to 40 °C; Kell (1975) for 40 to 100 °C. kg/m³.
export function j4eWaterDensity(t) {
  if (t <= 40) {
    const [a1, a2, a3, a4, a5] = [-3.983035, 301.797, 522528.9, 69.34881, 999.97495];
    return a5 * (1 - ((t + a1) ** 2 * (t + a2)) / (a3 * (t + a4)));
  }
  return (999.83952 + 16.945176 * t - 7.9870401e-3 * t ** 2 - 46.170461e-6 * t ** 3 + 105.56302e-9 * t ** 4 - 280.54253e-12 * t ** 5) / (1 + 16.87985e-3 * t);
}

// Kestin, Sokolov and Wakeham (1978), as in ISO/TR 3666. mPa s.
export function j4eWaterViscosity(t) {
  const d = 20 - t;
  return 1.0016 * 10 ** ((1.2378 * d - 1.303e-3 * d * d + 3.06e-6 * d ** 3 + 2.55e-8 * d ** 4) / (96 + t));
}

export function ecWaterDensity(input) {
  const t = tempOf(input);
  const rho = j4eWaterDensity(t);
  return {
    values: {
      density: qty(rho, 'kg/m³'), gcm3: qty(rho / 1000, 'g/cm³'), lbft3: qty((rho * J4E_FT_M ** 3) / J4E_LB_KG, 'lb/ft³'),
      lbgal: qty((rho * 3.785411784e-3) / J4E_LB_KG, 'lb/US gal'), specificVolume: qty(1e6 / rho, 'cm³/kg'), tempC: qty(t, '°C'),
    },
    assumptions: ['Pure, air free water at standard atmospheric pressure; dissolved salts make water denser (sea water is about 1,025 kg/m³).'],
  };
}

export function ecWaterViscosity(input) {
  const t = tempOf(input);
  const mu = j4eWaterViscosity(t);
  const rho = j4eWaterDensity(t);
  return {
    values: {
      dynamic: qty(mu, 'mPa·s'), kinematic: qty((mu / rho) * 1000, 'mm²/s'), pas: qty(mu / 1000, 'Pa·s'), centipoise: qty(mu, 'cP'),
      density: qty(rho, 'kg/m³'), tempC: qty(t, '°C'),
    },
    assumptions: ['Pure water at atmospheric pressure; 1 mPa·s = 1 cP and 1 mm²/s = 1 cSt.'],
  };
}

// ---- 13. Water hardness ---------------------------------------------------------------------------

// mg/L as CaCO3 for one unit of each scale (molar mass of CaCO3 100.086 g/mol, CaO 56.077).
export const J4E_HARD = { mgL: 1, gpg: 17.1181, dH: 17.848, fH: 10, eH: 14.2538, mmol: 100.086 };

export function ecWaterHardness({ mode = 'convert', value, unit = 'mgL', calcium, magnesium }) {
  pick(mode, ['convert', 'ions'], 'mode');
  let mgL;
  if (mode === 'convert') {
    need(value, 'value', { min: 0, max: 100000 });
    pick(unit, Object.keys(J4E_HARD), 'unit');
    mgL = value * J4E_HARD[unit];
  } else {
    need(calcium, 'calcium', { min: 0, max: 100000 });
    need(magnesium, 'magnesium', { min: 0, max: 100000 });
    mgL = 2.4973 * calcium + 4.1179 * magnesium;
  }
  const cls = mgL <= 60 ? 'soft' : mgL <= 120 ? 'moderate' : mgL <= 180 ? 'hard' : 'veryHard';
  return {
    values: {
      mgL: qty(mgL, 'mg/L CaCO3'), gpg: qty(mgL / J4E_HARD.gpg, 'gpg'), dH: qty(mgL / J4E_HARD.dH, '°dH'), fH: qty(mgL / J4E_HARD.fH, '°fH'),
      eH: qty(mgL / J4E_HARD.eH, '°e'), mmol: qty(mgL / J4E_HARD.mmol, 'mmol/L'), cls,
    },
    assumptions: ['Total hardness expressed as calcium carbonate; ppm equals mg/L in dilute water. Classes follow the US Geological Survey.'],
  };
}

// ---- 14. Water potential ---------------------------------------------------------------------------

export function ecWaterPotential({ ionization, concentration, tempC, pressure }) {
  need(ionization, 'ionization', { min: 1, max: 10 });
  need(concentration, 'concentration', { min: 0, max: 20 });
  need(tempC, 'tempC', { min: -10, max: 100 });
  need(pressure, 'pressure', { min: -100, max: 100 });
  const T = tempC + 273.15;
  const solute = -ionization * concentration * J4E_R_BAR * T;
  const total = solute + pressure;
  return {
    values: {
      total: qty(total, 'bar'), solute: qty(solute, 'bar'), totalMPa: qty(total / 10, 'MPa'), soluteKPa: qty(solute * 100, 'kPa'),
      osmotic: qty(-solute / 1.01325, 'atm'), kelvin: qty(T, 'K'),
    },
    assumptions: ['Van \'t Hoff relation for dilute solutions; strong solutions and incomplete ionisation give a smaller real effect.'],
  };
}

// ---- 15. Statistical power and sample size ------------------------------------------------------

// Standard normal CDF from the complementary error function (Numerical Recipes erfcc,
// relative error below 1.2e-7).
const erfc = (x) => {
  const z = Math.abs(x);
  const t = 1 / (1 + 0.5 * z);
  const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
  return x >= 0 ? r : 2 - r;
};
export const j4ePhi = (x) => 0.5 * erfc(-x / Math.SQRT2);
// Inverse normal CDF: Acklam's rational approximation (relative error below 1.15e-9).
export function j4eProbit(p) {
  const a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.38357751867269e2, -3.066479806614716e1, 2.506628277459239];
  const b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1];
  const c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416];
  const pl = 0.02425;
  let x;
  if (p < pl) { const q = Math.sqrt(-2 * Math.log(p)); x = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  else if (p <= 1 - pl) { const q = p - 0.5, r = q * q; x = (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1); }
  else { const q = Math.sqrt(-2 * Math.log(1 - p)); x = -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  return x;
}

export function ecPowerAnalysis({ mode = 'n', design = 'two', tails = '2', alpha, power, effect, n }) {
  pick(mode, ['n', 'power'], 'mode');
  pick(design, ['two', 'one'], 'design');
  pick(tails, ['1', '2'], 'tails');
  need(alpha, 'alpha', { min: 0.001, max: 0.5 });
  need(effect, 'effect', { min: 0.01, max: 5 });
  const k = design === 'two' ? 2 : 1;
  const zA = j4eProbit(1 - alpha / Number(tails));
  const corr = design === 'two' ? (zA * zA) / 4 : (zA * zA) / 2;
  // Power at a sample size per group, and a table of it around the answer.
  const powerAt = (m) => j4ePhi(effect * Math.sqrt(Math.max(m - corr, 0) / k) - zA) * 100;
  const table = (centre) => [...new Set([0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3].map((x) => Math.max(2, Math.round(centre * x))))]
    .map((m) => ({ n: m, total: m * (design === 'two' ? 2 : 1), power: qty(powerAt(m), '%') }));
  // The chart: the same power at every whole sample size over the table's
  // range (at most 121 of them, evenly spread), the answer among them.
  const curve = (centre) => {
    const lo = Math.max(2, Math.round(centre * 0.25));
    const hi = Math.max(lo + 2, Math.round(centre * 3));
    const ns = hi - lo <= 120 ? Array.from({ length: hi - lo + 1 }, (_, i) => lo + i) : Array.from({ length: 121 }, (_, i) => Math.round(lo + ((hi - lo) * i) / 120));
    return [...new Set([...ns, centre])].sort((x, y) => x - y).map((m) => ({ n: m, power: round(powerAt(m), 4) }));
  };
  if (mode === 'n') {
    need(power, 'power', { min: 50, max: 99.9 });
    const zB = j4eProbit(power / 100);
    const raw = (k * (zA + zB) ** 2) / effect ** 2 + corr;
    const per = Math.max(2, ceil(raw));
    return {
      values: {
        result: qty(per), perGroup: per, total: per * (design === 'two' ? 2 : 1), exact: qty(raw), zAlpha: qty(zA), zBeta: qty(zB), power: qty(power, '%'), rows: table(per), curve: curve(per),
      },
      assumptions: ['Normal approximation with Guenther\'s (1981) correction for the t test; the effect size d is the difference in means divided by the standard deviation.'],
    };
  }
  need(n, 'n', { min: 2, max: 1e7, int: true });
  const eff = Math.max(n - corr, 0);
  const zB = effect * Math.sqrt(eff / k) - zA;
  const pw = j4ePhi(zB) * 100;
  return {
    values: {
      result: qty(pw, '%'), perGroup: n, total: n * (design === 'two' ? 2 : 1), exact: qty(n), zAlpha: qty(zA), zBeta: qty(zB), power: qty(pw, '%'), rows: table(n), curve: curve(n),
    },
    assumptions: ['Power from the same normal approximation with Guenther\'s correction; for a two sided test the small chance of a result in the wrong direction is left out.'],
  };
}

// ---- 16. Wilks and DOTS -----------------------------------------------------------------------------

const poly = (cs, x) => cs.reduce((s, c, i) => s + c * x ** i, 0);
export const J4E_WILKS = {
  male: { c: [-216.0475144, 16.2606339, -0.002388645, -0.00113732, 7.01863e-6, -1.291e-8], lo: 40, hi: 201.9 },
  female: { c: [594.31747775582, -27.23842536447, 0.82112226871, -0.00930733913, 0.00004731582, -0.00000009054], lo: 26.51, hi: 154.53 },
};
export const J4E_DOTS = {
  male: { c: [-307.75076, 24.0900756, -0.1918759221, 0.0007391293, -0.000001093], lo: 40, hi: 210 },
  female: { c: [-57.96288, 13.6175032, -0.1126655495, 0.0005158568, -0.0000010706], lo: 40, hi: 150 },
};
const coef = (t, bw) => 500 / poly(t.c, Math.min(Math.max(bw, t.lo), t.hi));

export function ecWilks({ sex = 'male', unit = 'kg', bodyweight, total }) {
  pick(sex, ['male', 'female'], 'sex');
  pick(unit, ['kg', 'lb'], 'unit');
  need(bodyweight, 'bodyweight', { min: 20, max: 700 });
  need(total, 'total', { min: 0, max: 5000 });
  const bw = unit === 'kg' ? bodyweight : bodyweight * J4E_LB_KG;
  const tot = unit === 'kg' ? total : total * J4E_LB_KG;
  const cw = coef(J4E_WILKS[sex], bw);
  const cd = coef(J4E_DOTS[sex], bw);
  return {
    values: {
      wilks: qty(tot * cw), dots: qty(tot * cd), wilksCoef: qty(cw), dotsCoef: qty(cd), ratio: qty(tot / bw, 'x'),
      totalKg: qty(tot, 'kg'), bodyweightKg: qty(bw, 'kg'),
    },
    assumptions: ['Body weight is held inside the range each formula was fitted on (Wilks 40 to 201.9 kg for men, 26.51 to 154.53 kg for women; DOTS 40 to 210 and 40 to 150 kg).'],
  };
}

// ---- 17. WHIP -------------------------------------------------------------------------------------

export function ecWhip({ walks, hits, innings, outs = '0', strikeouts = 0 }) {
  need(walks, 'walks', { min: 0, max: 100000, int: true });
  need(hits, 'hits', { min: 0, max: 100000, int: true });
  need(innings, 'innings', { min: 0, max: 100000, int: true });
  pick(outs, ['0', '1', '2'], 'outs');
  need(strikeouts, 'strikeouts', { min: 0, max: 100000, int: true });
  const ip = innings + Number(outs) / 3;
  if (ip <= 0) throw err('below_min', 'innings');
  return {
    values: {
      whip: qty((walks + hits) / ip), ip: qty(ip), h9: qty((9 * hits) / ip), bb9: qty((9 * walks) / ip), k9: qty((9 * strikeouts) / ip),
      kbb: walks > 0 ? qty(strikeouts / walks) : null, baserunners: walks + hits,
    },
    assumptions: ['Innings pitched count each out as one third of an inning (180.1 in a box score is 180 1/3 innings). Hit batters and errors are not part of WHIP.'],
  };
}

// ---- 18. Triathlon ------------------------------------------------------------------------------------

export function ecTriathlon({ swim, bike, run, swimMin, swimSec, bikeSpeed, runMin, runSec, t1, t2 }) {
  need(swim, 'swim', { min: 100, max: 20000 });
  need(bike, 'bike', { min: 1, max: 1000 });
  need(run, 'run', { min: 1, max: 200 });
  need(swimMin, 'swimMin', { min: 0, max: 20 });
  need(swimSec, 'swimSec', { min: 0, max: 59 });
  need(bikeSpeed, 'bikeSpeed', { min: 5, max: 80 });
  need(runMin, 'runMin', { min: 0, max: 30 });
  need(runSec, 'runSec', { min: 0, max: 59 });
  need(t1, 't1', { min: 0, max: 60 });
  need(t2, 't2', { min: 0, max: 60 });
  const swimPace = swimMin + swimSec / 60; // min per 100 m
  const runPace = runMin + runSec / 60; // min per km
  const swimT = (swim / 100) * swimPace;
  const bikeT = (bike / bikeSpeed) * 60;
  const runT = run * runPace;
  const total = swimT + t1 + bikeT + t2 + runT;
  return {
    values: {
      total, swim: swimT, bike: bikeT, run: runT, transitions: t1 + t2,
      afterSwim: swimT + t1, afterBike: swimT + t1 + bikeT + t2,
      runSpeed: runPace > 0 ? qty(60 / runPace, 'km/h') : null, bikeShare: qty((bikeT / total) * 100, '%'),
    },
    assumptions: ['Steady paces from start to finish; hills, wind, water temperature and drafting rules change real splits.'],
  };
}

export const ENGINES = {
  EVERYDAY: {
    ecSpindle, ecThread, ecTaper, ecTruePosition, ecRollingOffset, ecRollLength, ecVerticalCurve, ecTurbo, ecPowerWeight,
    ecWindCorrection, ecWaterDensity, ecWaterViscosity, ecWaterHardness, ecWaterPotential, ecPowerAnalysis, ecWilks, ecWhip, ecTriathlon,
  },
};
