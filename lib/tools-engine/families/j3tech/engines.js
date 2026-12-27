// Family j3tech: engine functions (owned by its builder).
//
// Electronics (LED resistor, PCB trace width, pi attenuator, headphone power),
// engines and boats (fuel injector and fuel pump sizing, engine hours to
// miles, hull speed, metric and SAE wrench sizes, sheet metal K factor),
// numbers and statistics (IEEE 754 floating point, effect size, PERT,
// engagement rate), driving (miles per year) and the Maya calendar. Pure
// functions; every input is checked here as well as by the form schema.

import { EngineInputError } from '../../core.js';
import { gsNormalCdf } from '../geomstats/engines.js';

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
const z0 = (n) => (Object.is(n, -0) ? 0 : n);
const qty = (n, u) => (u ? { n: z0(n), u } : { n: z0(n) });
const fx = (x, d = 2) => new Intl.NumberFormat('en-GB', { maximumFractionDigits: d }).format(z0(x));

export const J3T_LB = 0.45359237; // kg, exact
export const J3T_IN = 0.0254; // m, exact
export const J3T_GAL = 3.785411784; // L, US gallon, exact
export const J3T_HP = 745.69987158227022; // W, mechanical horsepower (550 ft lbf/s)
export const J3T_MILE = 1.609344; // km, exact
export const J3T_KNOT = 1.852; // km/h per knot, exact
export const J3T_G0 = 9.80665; // m/s², exact

const ohms = (r) => (r >= 1e6 ? qty(r / 1e6, 'MΩ') : r >= 1000 ? qty(r / 1000, 'kΩ') : qty(r, 'Ω'));

// ---- 1. LED resistor ------------------------------------------------------------------------

// IEC 60063 preferred number series.
export const J3T_E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82];
export const J3T_E24 = [10, 11, 12, 13, 15, 16, 18, 20, 22, 24, 27, 30, 33, 36, 39, 43, 47, 51, 56, 62, 68, 75, 82, 91];
// The smallest value of the series at or above r.
export function j3tSeriesUp(r, series) {
  let dec = 10 ** (Math.floor(Math.log10(r)) - 1);
  for (let k = 0; k < 3; k++, dec *= 10) {
    for (const s of series) { const v = Math.round(s * dec * 1e9) / 1e9; if (v >= r * (1 - 1e-12)) return v; }
  }
  return series[0] * dec;
}

export function j3tLedResistor({ supply, vf, current, count = 1 }) {
  const Vs = need(supply, 'supply', { min: 0.1, max: 1000 });
  const Vf = need(vf, 'vf', { min: 0.1, max: 100 });
  const I = need(current, 'current', { min: 0.01, max: 10000 }) / 1000;
  const n = need(count, 'count', { min: 1, max: 100, int: true });
  const drop = Vs - n * Vf;
  if (drop <= 0) throw err('below_min', 'supply');
  const R = drop / I;
  const e12 = j3tSeriesUp(R, J3T_E12); const e24 = j3tSeriesUp(R, J3T_E24);
  const I12 = drop / e12;
  return {
    values: {
      r: ohms(R), e12: ohms(e12), e24: ohms(e24), current12: qty(I12 * 1000, 'mA'), power: qty(I12 * I12 * e12 * 1000, 'mW'),
      ledPower: qty(n * Vf * I12 * 1000, 'mW'), efficiency: qty(((n * Vf) / Vs) * 100, '%'),
      rows: [
        { step: 'Voltage across the resistor', working: `${fx(Vs, 3)} V - ${n} x ${fx(Vf, 3)} V = ${fx(drop, 3)} V` },
        { step: 'Resistance', working: `${fx(drop, 3)} V / ${fx(I, 5)} A = ${fx(R, 2)} Ω` },
        { step: 'Next E12 value', working: `${fx(e12, 2)} Ω gives ${fx(drop, 3)} V / ${fx(e12, 2)} Ω = ${fx(I12 * 1000, 2)} mA` },
        { step: 'Resistor power', working: `(${fx(I12, 5)} A)² x ${fx(e12, 2)} Ω = ${fx(I12 * I12 * e12 * 1000, 1)} mW` },
      ],
    },
    assumptions: ['R = (supply voltage - number of LEDs x forward voltage) / current (Ohm\'s law); the next standard value up keeps the current at or below the target.'],
  };
}

// ---- 2. PCB trace width (IPC-2221) ----------------------------------------------------------

export const J3T_IPC_K = { external: 0.048, internal: 0.024 };
export const J3T_MIL_PER_OZ = 1.378; // copper thickness of 1 oz/ft², mil
export const J3T_RHO_CU = 1 / 58e6; // Ω m, annealed copper at 20 °C (IEC 60028)

export function j3tTraceWidth({ current, rise = 10, copper = '1', layer = 'external', length = 50 }) {
  const I = need(current, 'current', { min: 0.01, max: 100 });
  const dT = need(rise, 'rise', { min: 1, max: 100 });
  const oz = Number(pick(String(copper), ['0.5', '1', '2', '3'], 'copper'));
  pick(layer, ['external', 'internal'], 'layer');
  const len = need(length, 'length', { min: 1, max: 10000 }) / 1000;
  const k = J3T_IPC_K[layer];
  const A = (I / (k * dT ** 0.44)) ** (1 / 0.725); // mil²
  const t = oz * J3T_MIL_PER_OZ; // mil
  const wMil = A / t;
  const areaM2 = A * (J3T_IN / 1000) ** 2;
  const R = (J3T_RHO_CU * len) / areaM2;
  return {
    values: {
      widthMm: qty(wMil * 0.0254, 'mm'), widthMil: qty(wMil, 'mil'), area: qty(A, 'mil²'), areaMm2: qty(areaM2 * 1e6, 'mm²'), thickness: qty(t * 25.4, 'µm'),
      resistance: qty(R * 1000, 'mΩ'), drop: qty(I * R * 1000, 'mV'), loss: qty(I * I * R * 1000, 'mW'),
      rows: [
        { step: 'Cross section', working: `(${fx(I, 3)} A / (${k} x ${fx(dT, 2)}^0.44))^(1 / 0.725) = ${fx(A, 2)} mil²` },
        { step: 'Width', working: `${fx(A, 2)} mil² / (${fx(oz, 1)} oz x 1.378 mil) = ${fx(wMil, 2)} mil = ${fx(wMil * 0.0254, 4)} mm` },
        { step: 'Resistance', working: `ρ x ${fx(len * 1000, 1)} mm / ${fx(areaM2 * 1e6, 5)} mm² = ${fx(R * 1000, 2)} mΩ` },
      ],
    },
    assumptions: ['IPC-2221 chart fit: I = k x ΔT^0.44 x A^0.725, with A in square mils and k = 0.048 for outer layers, 0.024 for inner layers.'],
  };
}

// ---- 3. Pi attenuator -----------------------------------------------------------------------

export function j3tPiAttenuator({ db, z = 50 }) {
  const A = need(db, 'db', { min: 0.1, max: 100 });
  const Z = need(z, 'z', { min: 1, max: 10000 });
  const K = 10 ** (A / 20);
  const shunt = (Z * (K + 1)) / (K - 1);
  const series = (Z * (K * K - 1)) / (2 * K);
  const tSeries = (Z * (K - 1)) / (K + 1); const tShunt = (2 * Z * K) / (K * K - 1);
  return {
    values: {
      shunt: ohms(shunt), series: ohms(series), k: qty(K), powerRatio: qty(K * K), outPct: qty(100 / K, '%'),
      teeSeries: ohms(tSeries), teeShunt: ohms(tShunt),
      rows: [
        { step: 'Voltage ratio', working: `K = 10^(${fx(A, 3)} / 20) = ${fx(K, 5)}` },
        { step: 'Shunt resistors (both)', working: `${fx(Z, 2)} x (K + 1) / (K - 1) = ${fx(shunt, 3)} Ω` },
        { step: 'Series resistor', working: `${fx(Z, 2)} x (K² - 1) / (2 K) = ${fx(series, 3)} Ω` },
      ],
    },
    assumptions: ['Symmetrical pi pad matched to the same impedance at both ports; K = 10^(dB / 20) is the voltage ratio.'],
  };
}

// ---- 4. Headphone power -----------------------------------------------------------------------

export function j3tHeadphone({ mode = 'target', impedance, sensitivity, sensUnit = 'dbmw', spl = 110, ampMw = 100 }) {
  pick(mode, ['target', 'amp'], 'mode');
  const R = need(impedance, 'impedance', { min: 1, max: 1000 });
  need(sensitivity, 'sensitivity', { min: 60, max: 150 });
  pick(sensUnit, ['dbmw', 'dbv'], 'sensUnit');
  const sMw = sensUnit === 'dbmw' ? sensitivity : sensitivity - 10 * Math.log10(1000 / R);
  const sV = sMw + 10 * Math.log10(1000 / R);
  let pMw; let L;
  if (mode === 'target') { L = need(spl, 'spl', { min: 40, max: 140 }); pMw = 10 ** ((L - sMw) / 10); } else { pMw = need(ampMw, 'ampMw', { min: 0.001, max: 100000 }); L = sMw + 10 * Math.log10(pMw); }
  const V = Math.sqrt((pMw / 1000) * R);
  return {
    values: {
      power: qty(pMw, 'mW'), spl: qty(L, 'dB SPL'), vrms: qty(V, 'V'), ma: qty((V / R) * 1000, 'mA'), sensMw: qty(sMw, 'dB/mW'), sensV: qty(sV, 'dB/V'),
      rows: [
        { step: 'Sensitivity', working: `${fx(sMw, 2)} dB/mW = ${fx(sV, 2)} dB/V at ${fx(R, 1)} Ω` },
        mode === 'target' ? { step: 'Power', working: `10^((${fx(L, 1)} - ${fx(sMw, 2)}) / 10) = ${fx(pMw, 4)} mW` } : { step: 'Loudness', working: `${fx(sMw, 2)} + 10 log10(${fx(pMw, 4)}) = ${fx(L, 2)} dB SPL` },
        { step: 'Voltage', working: `sqrt(${fx(pMw / 1000, 6)} W x ${fx(R, 1)} Ω) = ${fx(V, 4)} V rms` },
      ],
    },
    assumptions: ['SPL = sensitivity (dB/mW) + 10 log10(power in mW); P = V² / R; dB/V = dB/mW + 10 log10(1000 / R).'],
  };
}

// ---- 5 and 6. Fuel injector and fuel pump ---------------------------------------------------------

const hpOf = (power, unit) => (pick(unit, ['hp', 'kw'], 'powerUnit') === 'hp' ? power : (power * 1000) / J3T_HP);

export function j3tInjector({ power, powerUnit = 'hp', injectors = 8, bsfc = 0.5, duty = 80, density = 0.745 }) {
  const hp = hpOf(need(power, 'power', { min: 1, max: 5000 }), powerUnit);
  const n = need(injectors, 'injectors', { min: 1, max: 16, int: true });
  need(bsfc, 'bsfc', { min: 0.3, max: 1.2 });
  need(duty, 'duty', { min: 10, max: 100 });
  const rho = need(density, 'density', { min: 0.6, max: 1 });
  const total = hp * bsfc; // lb/h
  const lbhAt = (dc) => total / (n * (dc / 100));
  const ccAt = (lbh) => (lbh * J3T_LB * 1000) / 60 / rho;
  const each = lbhAt(duty);
  return {
    values: {
      lbh: qty(each, 'lb/h'), ccmin: qty(ccAt(each), 'cc/min'), gmin: qty((each * J3T_LB * 1000) / 60, 'g/min'), total: qty(total, 'lb/h'), totalL: qty((total * J3T_LB) / rho, 'L/h'), hp: qty(hp, 'hp'),
      table: [70, 75, 80, 85, 90, 100].map((dc) => ({ duty: qty(dc, '%'), lbh: qty(lbhAt(dc), 'lb/h'), ccmin: qty(ccAt(lbhAt(dc)), 'cc/min') })),
      rows: [
        { step: 'Fuel for the engine', working: `${fx(hp, 1)} hp x ${fx(bsfc, 3)} lb/hp h = ${fx(total, 2)} lb/h` },
        { step: 'Per injector', working: `${fx(total, 2)} / (${n} x ${fx(duty / 100, 2)}) = ${fx(each, 2)} lb/h` },
        { step: 'In cc/min', working: `${fx(each, 2)} lb/h x 453.59 g / 60 / ${fx(rho, 3)} g/cc = ${fx(ccAt(each), 1)} cc/min` },
      ],
    },
    assumptions: ['Injector flow = power x brake specific fuel consumption / (injectors x maximum duty cycle), at the injector\'s rated pressure.'],
  };
}

export function j3tFuelPump({ power, powerUnit = 'hp', bsfc = 0.5, density = 0.745, margin = 20 }) {
  const hp = hpOf(need(power, 'power', { min: 1, max: 5000 }), powerUnit);
  need(bsfc, 'bsfc', { min: 0.3, max: 1.2 });
  const rho = need(density, 'density', { min: 0.6, max: 1 });
  need(margin, 'margin', { min: 0, max: 200 });
  const engine = hp * bsfc;
  const lbh = engine * (1 + margin / 100);
  const lph = (lbh * J3T_LB) / rho;
  return {
    values: {
      lph: qty(lph, 'L/h'), gph: qty(lph / J3T_GAL, 'gal/h'), lbh: qty(lbh, 'lb/h'), engine: qty(engine, 'lb/h'), engineL: qty((engine * J3T_LB) / rho, 'L/h'), lpm: qty(lph / 60, 'L/min'), hp: qty(hp, 'hp'),
      rows: [
        { step: 'Engine demand', working: `${fx(hp, 1)} hp x ${fx(bsfc, 3)} lb/hp h = ${fx(engine, 2)} lb/h` },
        { step: 'With your reserve', working: `${fx(engine, 2)} x (1 + ${fx(margin, 1)}%) = ${fx(lbh, 2)} lb/h` },
        { step: 'Volume flow', working: `${fx(lbh, 2)} lb/h x 0.45359 kg / ${fx(rho, 3)} kg/L = ${fx(lph, 1)} L/h = ${fx(lph / J3T_GAL, 2)} US gal/h` },
      ],
    },
    assumptions: ['Pump flow = power x brake specific fuel consumption x (1 + reserve), turned into volume with the fuel density.'],
  };
}

// ---- 7. Engine hours to miles --------------------------------------------------------------------

export function j3tEngineHours({ mode = 'toMiles', hours = 1000, miles = 30000, speed = 30, speedUnit = 'mph' }) {
  pick(mode, ['toMiles', 'toHours'], 'mode');
  pick(speedUnit, ['mph', 'kmh'], 'speedUnit');
  const v = need(speed, 'speed', { min: 1, max: 200 });
  const mph = speedUnit === 'mph' ? v : v / J3T_MILE;
  let h; let mi;
  if (mode === 'toMiles') { h = need(hours, 'hours', { min: 0, max: 1000000 }); mi = h * mph; } else { mi = need(miles, 'miles', { min: 0, max: 10000000 }); h = mi / mph; }
  return {
    values: {
      headline: mode === 'toMiles' ? qty(mi, 'mi') : qty(h, 'h'), miles: qty(mi, 'mi'), km: qty(mi * J3T_MILE, 'km'), hours: qty(h, 'h'), mph: qty(mph, 'mph'), kmh: qty(mph * J3T_MILE, 'km/h'),
      // Other speeds in the unit the reader chose (about 10 to 50 mph in km/h).
      table: (speedUnit === 'mph' ? [10, 20, 25, 30, 35, 40, 50] : [15, 30, 40, 50, 55, 65, 80]).map((s) => {
        const sm = speedUnit === 'mph' ? s : s / J3T_MILE;
        return { speed: qty(s, speedUnit === 'mph' ? 'mph' : 'km/h'), miles: qty(mode === 'toMiles' ? h * sm : mi, 'mi'), hours: qty(mode === 'toMiles' ? h : mi / sm, 'h') };
      }),
    },
    assumptions: ['Miles = engine hours x average speed while the engine runs, idling included.'],
  };
}

// ---- 8. Hull speed ------------------------------------------------------------------------------

export const J3T_HULL = 1.34; // knots per square root of a foot of waterline
export function j3tHullSpeed({ unit = 'ft', lwl }) {
  pick(unit, ['ft', 'm'], 'unit');
  const L = need(lwl, 'lwl', { min: 1, max: 1000 });
  const ft = unit === 'ft' ? L : L / 0.3048;
  const kn = J3T_HULL * Math.sqrt(ft);
  const m = ft * 0.3048;
  const ms = (kn * J3T_KNOT) / 3.6;
  return {
    values: {
      knots: qty(kn, 'kn'), kmh: qty(kn * J3T_KNOT, 'km/h'), mph: qty((kn * J3T_KNOT) / J3T_MILE, 'mph'), ms: qty(ms, 'm/s'), lwlFt: qty(ft, 'ft'), lwlM: qty(m, 'm'), froude: qty(ms / Math.sqrt(J3T_G0 * m)),
      table: [0.8, 1, 1.1, 1.2, 1.34, 1.5, 2].map((s) => ({ ratio: qty(s), knots: qty(s * Math.sqrt(ft), 'kn'), froude: qty(((s * Math.sqrt(ft) * J3T_KNOT) / 3.6) / Math.sqrt(J3T_G0 * m)) })),
    },
    assumptions: ['Hull speed = 1.34 x sqrt(waterline length in feet) knots: the speed at which the bow wave is as long as the waterline.'],
  };
}

// ---- 9. Metric and SAE wrench sizes -----------------------------------------------------------------

export const J3T_SAE = ['1/4', '9/32', '5/16', '11/32', '3/8', '7/16', '1/2', '9/16', '19/32', '5/8', '11/16', '3/4', '13/16', '7/8', '15/16', '1', '1 1/16', '1 1/8', '1 3/16', '1 1/4', '1 5/16', '1 3/8', '1 7/16', '1 1/2'];
export const j3tSaeInches = (s) => s.split(' ').reduce((a, p) => { const [n, d] = p.split('/').map(Number); return a + (d ? n / d : n); }, 0);
export const J3T_METRIC = Array.from({ length: 33 }, (_, i) => i + 4); // 4 to 36 mm

export function j3tMetricSae({ mode = 'mm', mm = 13, sae = '1/2' }) {
  pick(mode, ['mm', 'sae'], 'mode');
  let x; // millimetres
  if (mode === 'mm') x = need(mm, 'mm', { min: 1, max: 100 }); else x = j3tSaeInches(pick(sae, J3T_SAE, 'sae')) * 25.4;
  const nearS = J3T_SAE.map((s) => ({ s, mm: j3tSaeInches(s) * 25.4 })).reduce((b, c) => (Math.abs(c.mm - x) < Math.abs(b.mm - x) ? c : b));
  const nearM = J3T_METRIC.reduce((b, c) => (Math.abs(c - x) < Math.abs(b - x) ? c : b));
  const rows = [...J3T_SAE.map((s) => ({ size: `${s} in`, mm: j3tSaeInches(s) * 25.4 })), ...J3T_METRIC.map((m) => ({ size: `${m} mm`, mm: m }))]
    .filter((r) => Math.abs(r.mm - x) <= 1.6).sort((a, b) => a.mm - b.mm)
    .map((r) => ({ size: r.size, mm: qty(r.mm, 'mm'), inches: qty(r.mm / 25.4, 'in'), diff: qty(r.mm - x, 'mm') }));
  return {
    values: {
      headline: mode === 'mm' ? qty(x / 25.4, 'in') : qty(x, 'mm'), inches: qty(x / 25.4, 'in'), mm: qty(x, 'mm'),
      nearestSae: `${nearS.s} in`, saeMm: qty(nearS.mm, 'mm'), saeDiff: qty(nearS.mm - x, 'mm'), nearestMetric: qty(nearM, 'mm'), metricDiff: qty(nearM - x, 'mm'), rows,
    },
    assumptions: ['1 inch = 25.4 mm exactly; sizes are the nominal openings across the flats.'],
  };
}

// ---- 10. Sheet metal K factor ---------------------------------------------------------------------

export function j3tKFactor({ mode = 'allowance', unit = 'mm', thickness, radius, angle = 90, k = 0.33, flange1, flange2, flat }) {
  pick(mode, ['allowance', 'kfactor'], 'mode');
  pick(unit, ['mm', 'in'], 'unit');
  const T = need(thickness, 'thickness', { exclusiveMin: 0, max: 100 });
  const R = need(radius, 'radius', { min: 0, max: 1000 });
  const A = need(angle, 'angle', { min: 1, max: 179 });
  const L1 = need(flange1, 'flange1', { exclusiveMin: 0, max: 10000 });
  const L2 = need(flange2, 'flange2', { exclusiveMin: 0, max: 10000 });
  const rad = (A * Math.PI) / 180;
  const ossb = Math.tan(rad / 2) * (R + T);
  if (L1 <= ossb) throw err('below_min', 'flange1');
  if (L2 <= ossb) throw err('below_min', 'flange2');
  let K; let BA; let BD; let F;
  if (mode === 'allowance') {
    K = need(k, 'k', { min: 0, max: 1 });
    BA = rad * (R + K * T); BD = 2 * ossb - BA; F = L1 + L2 - BD;
  } else {
    F = need(flat, 'flat', { exclusiveMin: 0, max: 20000 });
    BD = L1 + L2 - F; BA = 2 * ossb - BD; K = (BA / rad - R) / T;
    if (K < 0) throw err('above_max', 'flat');
    if (K > 1) throw err('below_min', 'flat');
  }
  const u = unit;
  return {
    values: {
      headline: mode === 'allowance' ? qty(F, u) : qty(K), k: qty(K), ba: qty(BA, u), bd: qty(BD, u), ossb: qty(ossb, u), flat: qty(F, u), neutral: qty(R + K * T, u),
      rows: [
        { step: 'Outside setback', working: `tan(${fx(A, 2)}° / 2) x (${fx(R, 3)} + ${fx(T, 3)}) = ${fx(ossb, 4)} ${u}` },
        mode === 'allowance' ? { step: 'Bend allowance', working: `π x ${fx(A, 2)} / 180 x (${fx(R, 3)} + ${fx(K, 4)} x ${fx(T, 3)}) = ${fx(BA, 4)} ${u}` } : { step: 'Bend deduction', working: `${fx(L1, 3)} + ${fx(L2, 3)} - ${fx(F, 3)} = ${fx(BD, 4)} ${u}` },
        mode === 'allowance' ? { step: 'Flat length', working: `${fx(L1, 3)} + ${fx(L2, 3)} - (2 x ${fx(ossb, 4)} - ${fx(BA, 4)}) = ${fx(F, 4)} ${u}` } : { step: 'K factor', working: `(${fx(BA, 4)} x 180 / (π x ${fx(A, 2)}) - ${fx(R, 3)}) / ${fx(T, 3)} = ${fx(K, 4)}` },
      ],
    },
    assumptions: ['Bend allowance BA = π / 180 x angle x (R + K T); outside setback = tan(angle / 2) x (R + T); bend deduction = 2 x setback - BA. Flanges are outside dimensions to the virtual sharp.'],
  };
}

// ---- 11. IEEE 754 floating point -------------------------------------------------------------------

export const J3T_FORMATS = { binary32: { p: 24, emin: -126, emax: 127, bias: 127, ebits: 8 }, binary64: { p: 53, emin: -1022, emax: 1023, bias: 1023, ebits: 11 } };
const bitLen = (n) => (n === 0n ? 0 : n.toString(2).length);
const pow2 = (e) => 1n << BigInt(e);
const pow10 = (e) => 10n ** BigInt(e);
const babs = (x) => (x < 0n ? -x : x);
// A rational n / d (d > 0) as a Number, keeping about 60 bits.
function ratNum(n, d) {
  if (n === 0n) return 0;
  const s = n < 0n ? -1 : 1; const a = babs(n);
  const shift = bitLen(a) - bitLen(d) - 60;
  const q = shift > 0 ? a / (d << BigInt(shift)) : (a << BigInt(-shift)) / d;
  return s * Number(q) * 2 ** shift;
}
// Exact decimal text of a non negative n / d where d = 2^a x 5^b.
function ratDecimal(n, d) {
  let r = d; let a = 0n; let b = 0n;
  while (r % 2n === 0n) { r /= 2n; a += 1n; }
  while (r % 5n === 0n) { r /= 5n; b += 1n; }
  const t = a > b ? a : b;
  const num = (n * 5n ** (t - b) * 2n ** (t - a)) / r;
  const s = num.toString().padStart(Number(t) + 1, '0');
  const ip = s.slice(0, s.length - Number(t)); const fp = s.slice(s.length - Number(t)).replace(/0+$/, '');
  return fp ? `${ip}.${fp}` : ip;
}
// Long exact decimals are shown as d.ddd x 10^n with the count of significant digits.
function cut(s) {
  if (s.length <= 60) return s;
  const neg = s[0] === '-'; const t = neg ? s.slice(1) : s;
  const [ip, fp = ''] = t.split('.');
  let digits; let exp;
  if (ip !== '0') { digits = ip + fp; exp = ip.length - 1; } else { const zeros = fp.match(/^0*/)[0].length; digits = fp.slice(zeros); exp = -(zeros + 1); }
  digits = digits.replace(/0+$/, '');
  const shown = digits.length > 40 ? `${digits.slice(0, 40)}...` : digits;
  return `${neg ? '-' : ''}${shown[0]}.${shown.slice(1) || '0'} x 10^${exp} (${digits.length} significant digits)`;
}

export function j3tParseDecimal(text) {
  const m = /^\s*([+-]?)(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d{1,4}))?\s*$/.exec(String(text));
  if (!m || (m[2] === '' && !m[3])) return null;
  const digits = (m[2] + (m[3] || '')).replace(/^0+/, '') || '0';
  const exp = Number(m[4] || 0) - (m[3] || '').length;
  let n = BigInt(digits); let d = 1n;
  if (exp >= 0) n *= pow10(exp); else d = pow10(-exp);
  return { neg: m[1] === '-', n, d };
}

export function j3tFloat({ value, format = 'binary32' }) {
  const F = J3T_FORMATS[pick(format, Object.keys(J3T_FORMATS), 'format')];
  const x = j3tParseDecimal(value);
  if (!x) throw err('not_a_number', 'value');
  if (x.n > x.d * pow10(400)) throw err('above_max', 'value');
  const { p, emin, emax, bias, ebits } = F;
  const fbits = p - 1;
  let m = 0n; let e = emin; let kind = 'zero';
  if (x.n !== 0n) {
    let E = bitLen(x.n) - bitLen(x.d); // floor(log2(n / d)) is E or E - 1
    if ((E >= 0 ? x.n : x.n * pow2(-E)) < (E >= 0 ? x.d * pow2(E) : x.d)) E -= 1;
    e = Math.max(E, emin);
    const sh = fbits - e; // m = round(n / d x 2^sh), ties to even
    const num = sh >= 0 ? x.n * pow2(sh) : x.n; const den = sh >= 0 ? x.d : x.d * pow2(-sh);
    m = num / den; const r = num - m * den;
    if (2n * r > den || (2n * r === den && m % 2n === 1n)) m += 1n;
    if (m === pow2(p)) { m >>= 1n; e += 1; }
    kind = e > emax ? 'infinity' : m === 0n ? 'zero' : m < pow2(fbits) ? 'subnormal' : 'normal';
  }
  let biased; let frac;
  if (kind === 'infinity') { biased = 2 ** ebits - 1; frac = 0n; } else if (kind === 'normal') { biased = e + bias; frac = m - pow2(fbits); } else { biased = 0; frac = m; }
  const bits = ((x.neg ? 1n : 0n) << BigInt(ebits + fbits)) | (BigInt(biased) << BigInt(fbits)) | frac;
  const hex = `0x${bits.toString(16).toUpperCase().padStart((1 + ebits + fbits) / 4, '0')}`;
  const bin = bits.toString(2).padStart(1 + ebits + fbits, '0');
  const sign = x.neg ? '-' : '';
  let stored = `${sign}Infinity`; let errText = 'Overflow'; let rel = 0; let digits = 0;
  if (kind !== 'infinity') {
    const k = e - fbits; // stored = m x 2^k
    const [sn, sd] = k >= 0 ? [m * pow2(k), 1n] : [m, pow2(-k)];
    stored = sign + ratDecimal(sn, sd);
    const en = sn * x.d - x.n * sd; const ed = sd * x.d; // stored - exact (magnitudes)
    errText = en === 0n ? '0' : `${(en < 0n) !== x.neg ? '-' : ''}${ratDecimal(babs(en), ed)}`;
    rel = x.n === 0n ? 0 : ratNum(babs(en), sd * x.n); // |stored - exact| / exact
    if (kind !== 'zero') {
      const v = Math.abs(Number(stored));
      for (let dg = 1; dg <= 17; dg++) { const t = Number(v.toPrecision(dg)); if ((format === 'binary32' ? Math.fround(t) : t) === v) { digits = dg; break; } }
    }
  }
  const fracBits = frac.toString(2).padStart(fbits, '0');
  return {
    values: {
      stored: cut(stored), hex, kind, sign: x.neg ? 1 : 0, biased, exponent: kind === 'normal' ? e : kind === 'subnormal' ? emin : 0,
      bits: `${bin[0]} ${bin.slice(1, 1 + ebits)} ${bin.slice(1 + ebits)}`, error: cut(errText), relError: qty(rel * 100, '%'), digits,
      significand: kind === 'normal' ? `1.${fracBits.replace(/0+$/, '') || '0'} x 2^${e}` : kind === 'subnormal' ? `0.${fracBits.replace(/0+$/, '')} x 2^${emin}` : kind === 'zero' ? '0' : 'Infinity',
    },
    assumptions: ['IEEE 754 round to nearest, ties to even: the decimal you type is rounded once, exactly, to the nearest value of the format.'],
  };
}

// ---- 12. Effect size -------------------------------------------------------------------------------

export const j3tEffectLabel = (d) => { const a = Math.abs(d); return a < 0.2 ? 'negligible' : a < 0.5 ? 'small' : a < 0.8 ? 'medium' : 'large'; };
export function j3tEffectSize({ mean1, sd1, n1, mean2, sd2, n2 }) {
  need(mean1, 'mean1', { min: -1e9, max: 1e9 }); need(mean2, 'mean2', { min: -1e9, max: 1e9 });
  const s1 = need(sd1, 'sd1', { exclusiveMin: 0, max: 1e9 }); const s2 = need(sd2, 'sd2', { exclusiveMin: 0, max: 1e9 });
  const a = need(n1, 'n1', { min: 2, max: 1e7, int: true }); const b = need(n2, 'n2', { min: 2, max: 1e7, int: true });
  const sp = Math.sqrt(((a - 1) * s1 * s1 + (b - 1) * s2 * s2) / (a + b - 2));
  const d = (mean1 - mean2) / sp;
  const J = 1 - 3 / (4 * (a + b) - 9);
  const g = d * J;
  const se = Math.sqrt((a + b) / (a * b) + (d * d) / (2 * (a + b)));
  return {
    values: {
      d: qty(d), g: qty(g), glass: qty((mean1 - mean2) / s2), pooled: qty(sp), size: j3tEffectLabel(d), lo: qty(d - 1.96 * se), hi: qty(d + 1.96 * se),
      u3: qty(gsNormalCdf(d) * 100, '%'),
      rows: [
        { step: 'Pooled standard deviation', working: `sqrt((${a - 1} x ${fx(s1, 4)}² + ${b - 1} x ${fx(s2, 4)}²) / ${a + b - 2}) = ${fx(sp, 4)}` },
        { step: 'Cohen\'s d', working: `(${fx(mean1, 4)} - ${fx(mean2, 4)}) / ${fx(sp, 4)} = ${fx(d, 4)}` },
        { step: 'Hedges\' g', working: `${fx(d, 4)} x (1 - 3 / (4 x ${a + b} - 9)) = ${fx(g, 4)}` },
      ],
    },
    assumptions: ['Cohen\'s d with the pooled standard deviation of two independent groups; Hedges\' g corrects d for small samples; benchmarks 0.2, 0.5 and 0.8 follow Cohen.'],
  };
}

// ---- 13. PERT ------------------------------------------------------------------------------------

export function j3tPert({ tasks = [], target = 12 }) {
  if (!Array.isArray(tasks) || tasks.length < 1) throw err('invalid_list', 'tasks');
  if (tasks.length > 50) throw err('too_many_items', 'tasks');
  const T = need(target, 'target', { min: 0, max: 1e6 });
  let E = 0; let V = 0;
  const rows = tasks.map((t, i) => {
    const o = need(t.optimistic, `tasks.${i}.optimistic`, { min: 0, max: 1e6 });
    const m = need(t.likely, `tasks.${i}.likely`, { min: 0, max: 1e6 });
    const p = need(t.pessimistic, `tasks.${i}.pessimistic`, { min: 0, max: 1e6 });
    if (m < o) throw err('below_min', `tasks.${i}.likely`);
    if (p < m) throw err('below_min', `tasks.${i}.pessimistic`);
    const e = (o + 4 * m + p) / 6; const sd = (p - o) / 6;
    E += e; V += sd * sd;
    return { task: t.name || `Task ${i + 1}`, expected: qty(e), sd: qty(sd), working: `(${fx(o, 2)} + 4 x ${fx(m, 2)} + ${fx(p, 2)}) / 6` };
  });
  const SD = Math.sqrt(V);
  const prob = SD > 0 ? gsNormalCdf((T - E) / SD) : T >= E ? 1 : 0;
  return {
    values: {
      expected: qty(E), sd: qty(SD), prob: qty(prob * 100, '%'), target: qty(T), p90: qty(E + 1.2815515655446004 * SD), p95: qty(E + 1.6448536269514722 * SD), z: qty(SD > 0 ? (T - E) / SD : 0), rows,
    },
    assumptions: ['Each task: expected = (O + 4M + P) / 6, standard deviation = (P - O) / 6. Tasks in a row add up, variances add, and the total is taken as normally distributed.'],
  };
}

// ---- 14. Engagement rate ----------------------------------------------------------------------------

export function j3tEngagement({ likes = 0, comments = 0, shares = 0, saves = 0, basis = 'followers', audience, posts = 1 }) {
  const parts = [[likes, 'likes'], [comments, 'comments'], [shares, 'shares'], [saves, 'saves']].map(([v, f]) => need(v, f, { min: 0, max: 1e10, int: true }));
  pick(basis, ['followers', 'reach', 'impressions'], 'basis');
  const A = need(audience, 'audience', { min: 1, max: 1e10, int: true });
  const n = need(posts, 'posts', { min: 1, max: 10000, int: true });
  const total = parts.reduce((s, v) => s + v, 0);
  const per = total / n;
  const rate = (per / A) * 100;
  return {
    values: {
      rate: qty(rate, '%'), total, perPost: qty(per), per1000: qty((per / A) * 1000), likeShare: qty(total ? (parts[0] / total) * 100 : 0, '%'),
      rows: [{ step: 'Engagement rate', working: `(${parts.map((v) => fx(v, 0)).join(' + ')}) / ${n} post${n > 1 ? 's' : ''} / ${fx(A, 0)} ${basis} x 100 = ${fx(rate, 3)}%` }],
    },
    assumptions: [`Engagement rate = interactions per post / ${basis} x 100.`],
  };
}

// ---- 15. Miles per year ---------------------------------------------------------------------------

export const J3T_YEAR = 365.2425; // days, mean Gregorian year
const dayNum = (iso) => (typeof iso === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(iso) ? Date.parse(`${iso}T00:00:00Z`) / 86400000 : NaN);

export function j3tMilesPerYear({ mode = 'odometer', unit = 'mi', start, end, startDate, endDate, oneWay = 15, days = 5, weeks = 48, extra = 50, years = 3 }) {
  pick(mode, ['odometer', 'routine'], 'mode');
  pick(unit, ['mi', 'km'], 'unit');
  need(years, 'years', { min: 1, max: 30 });
  let perYear; const rows = [];
  if (mode === 'odometer') {
    const a = need(start, 'start', { min: 0, max: 10000000 }); const b = need(end, 'end', { min: 0, max: 10000000 });
    if (b < a) throw err('below_min', 'end');
    const d0 = dayNum(startDate); const d1 = dayNum(endDate);
    if (!Number.isFinite(d0)) throw err('invalid_date', 'startDate');
    if (!Number.isFinite(d1)) throw err('invalid_date', 'endDate');
    const dd = d1 - d0;
    if (!(dd > 0)) throw err('end_before_start', 'endDate');
    perYear = ((b - a) / dd) * J3T_YEAR;
    rows.push({ step: 'Per year', working: `(${fx(b, 0)} - ${fx(a, 0)}) / ${dd} ${dd === 1 ? 'day' : 'days'} x 365.2425 = ${fx(perYear, 0)} ${unit}` });
  } else {
    need(oneWay, 'oneWay', { min: 0, max: 1000 }); need(days, 'days', { min: 0, max: 7 }); need(weeks, 'weeks', { min: 0, max: 52 }); need(extra, 'extra', { min: 0, max: 10000 });
    perYear = (oneWay * 2 * days + extra) * weeks;
    const word = (t, one, many) => `${t} ${t === '1' ? one : many}`; // 1 day, 5 days
    rows.push({ step: 'Per year', working: `(${fx(oneWay, 1)} x 2 x ${word(fx(days, 1), 'day', 'days')} + ${fx(extra, 1)}) x ${word(fx(weeks, 2), 'week', 'weeks')} = ${fx(perYear, 0)} ${unit}` });
  }
  const other = unit === 'mi' ? qty(perYear * J3T_MILE, 'km') : qty(perYear / J3T_MILE, 'mi');
  return {
    values: {
      perYear: qty(perYear, unit), other, perMonth: qty(perYear / 12, unit), perWeek: qty((perYear / J3T_YEAR) * 7, unit), perDay: qty(perYear / J3T_YEAR, unit), total: qty(perYear * years, unit), rows,
    },
    assumptions: ['A year is the mean Gregorian year of 365.2425 days; 1 mile = 1.609344 km.'],
  };
}

// ---- 16. Maya calendar --------------------------------------------------------------------------------

export const J3T_TZOLKIN = ['Imix', 'Ik\'', 'Ak\'b\'al', 'K\'an', 'Chikchan', 'Kimi', 'Manik\'', 'Lamat', 'Muluk', 'Ok', 'Chuwen', 'Eb\'', 'B\'en', 'Ix', 'Men', 'K\'ib\'', 'Kab\'an', 'Etz\'nab\'', 'Kawak', 'Ajaw'];
export const J3T_HAAB = ['Pop', 'Wo\'', 'Sip', 'Sotz\'', 'Sek', 'Xul', 'Yaxk\'in', 'Mol', 'Ch\'en', 'Yax', 'Sak\'', 'Keh', 'Mak', 'K\'ank\'in', 'Muwan', 'Pax', 'K\'ayab', 'Kumk\'u', 'Wayeb\''];
const mod = (a, n) => ((a % n) + n) % n;
// Julian Day Number of a proleptic Gregorian date.
export function j3tJdn(y, m, d) {
  const a = Math.floor((14 - m) / 12); const yy = y + 4800 - a; const mm = m + 12 * a - 3;
  return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
}

export function j3tMaya({ date, correlation = '584283' }) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(`${date}T00:00:00Z`))) throw err('invalid_date', 'date');
  const corr = Number(pick(String(correlation), ['584283', '584285'], 'correlation'));
  const [y, m, d] = date.split('-').map(Number);
  const jdn = j3tJdn(y, m, d);
  const days = jdn - corr;
  if (days < 0) throw err('invalid_date', 'date');
  const units = [144000, 7200, 360, 20, 1];
  let r = days; const lc = units.map((u) => { const q = Math.floor(r / u); r -= q * u; return q; });
  const tzolkin = `${mod(days + 3, 13) + 1} ${J3T_TZOLKIN[mod(days + 19, 20)]}`;
  const h = mod(days + 348, 365);
  const haab = `${h % 20} ${J3T_HAAB[Math.floor(h / 20)]}`;
  const names = ['B\'ak\'tun (144,000 days)', 'K\'atun (7,200 days)', 'Tun (360 days)', 'Winal (20 days)', 'K\'in (1 day)'];
  return {
    values: {
      longCount: lc.join('.'), tzolkin, haab, round: `${tzolkin} ${haab}`, lord: `G${mod(days + 8, 9) + 1}`, days, jdn, nextBaktun: 144000 - mod(days, 144000),
      rows: names.map((unit, i) => ({ unit, count: lc[i] })),
    },
    assumptions: [`Correlation constant ${corr}: the Long Count 0.0.0.0.0, 4 Ajaw 8 Kumk'u, is Julian Day ${corr}.`],
  };
}

export const ENGINES = {
  EVERYDAY: {
    j3tLedResistor, j3tTraceWidth, j3tPiAttenuator, j3tHeadphone, j3tInjector, j3tFuelPump, j3tEngineHours, j3tHullSpeed,
    j3tMetricSae, j3tKFactor, j3tFloat, j3tEffectSize, j3tPert, j3tEngagement, j3tMilesPerYear, j3tMaya,
  },
};
