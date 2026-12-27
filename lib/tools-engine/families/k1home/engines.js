// Family k1home: engine functions (owned by its builder).
//
// Everyday, farm and household arithmetic: the corn yield estimate from ear
// counts, the distributive property, lawn mowing time, roof snow load,
// the phase shift of a sine wave or a signal, and the cost of a shower.
// Every constant is a definition or a published standard value cited in the
// tool's sources; prices, rates and site figures are the reader's inputs.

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
const m2 = (x) => round(x, 2);
const r1 = (x) => round(x, 1);
const r3 = (x) => round(x, 3);
const r4 = (x) => round(x, 4);
// Six decimals for a value the page rounds further: rounded once there, not
// twice (2.604622 kWh shows as 2.60; three decimals, 2.605, would show 2.61).
const r6 = (x) => round(x, 6);
const q = (n, u) => ({ n, u });

// ---- Unit constants (NIST SP 811 and the definitions of the units) --------------------------
const FT2_PER_ACRE = 43560;
const M2_PER_HA = 10000;
const FT_PER_MILE = 5280;
const FT_M = 0.3048;
const KG_PER_BUSHEL_CORN = 25.40117272; // 56 lb at 0.45359237 kg/lb
const HA_PER_ACRE = 0.40468564224;
const PSF_KPA = 0.04788026; // 1 lbf/ft² in kPa
const G = 9.80665;
const L_PER_GAL = 3.785411784;
const C_WATER = 4.186; // kJ/(kg K), 1 kg per litre

// ---- 1. Corn yield (yield component method, Purdue) -----------------------------------------
export function khCornYield({ rowSpacing, ears, kernelRows, kernelsPerRow, factor, acres }) {
  need(rowSpacing, 'rowSpacing', { min: 10, max: 60 });
  need(ears, 'ears', { min: 1, max: 200, int: true });
  need(kernelRows, 'kernelRows', { min: 8, max: 30 });
  need(kernelsPerRow, 'kernelsPerRow', { min: 1, max: 80 });
  need(factor, 'factor', { min: 50, max: 130 });
  need(acres, 'acres', { min: 0, max: 1e7 });
  const kernelsPerEar = kernelRows * kernelsPerRow;
  const buAc = (ears * kernelsPerEar) / factor;
  const tHa = (buAc * KG_PER_BUSHEL_CORN) / 1000 / HA_PER_ACRE;
  const rowFt = FT2_PER_ACRE / 1000 / (rowSpacing / 12);
  return {
    values: {
      yieldBuAc: q(r1(buAc), 'bu/ac'),
      yieldTHa: q(m2(tHa), 't/ha'),
      totalBu: acres > 0 ? Math.round(buAc * acres) : null,
      earsPerAcre: ears * 1000,
      kernelsPerEar: r1(kernelsPerEar),
      rowLength: q(m2(rowFt), 'ft'),
      rowLengthM: q(m2(rowFt * FT_M), 'm'),
    },
    assumptions: ['Bushels per acre = ears in 1/1000 acre of row x kernel rows per ear x kernels per row / kernels per bushel (in thousands); 1 bushel of shelled corn = 56 lb = 25.4 kg at 15.5% moisture.'],
  };
}

// ---- 2. Distributive property ---------------------------------------------------------------
const SUPER = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };
const TO_SUPER = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'];
const MAX_TERMS = 20;

function normalise(text) {
  let s = String(text ?? '').toLowerCase();
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => '^' + [...m].map((c) => SUPER[c]).join(''));
  s = s.replace(/[\u2010-\u2015\u2212]/g, '-').replace(/[*·×]/g, '').replace(/\s+/g, '');
  return s;
}

// A monomial: coefficient c and variable exponents vars { x: 2 }.
function parseTerm(t, field) {
  const m = /^(\d+(?:\.\d+)?|\.\d+)?((?:[a-z](?:\^\d{1,2})?)*)$/.exec(t);
  if (!m || (m[1] === undefined && m[2] === '')) throw err('invalid_expression', field);
  const c = m[1] === undefined ? 1 : Number(m[1]);
  if (!Number.isFinite(c) || c > 1e9) throw err('invalid_expression', field);
  const vars = {};
  for (const v of m[2].matchAll(/([a-z])(?:\^(\d{1,2}))?/g)) vars[v[1]] = (vars[v[1]] || 0) + (v[2] === undefined ? 1 : Number(v[2]));
  for (const k of Object.keys(vars)) if (vars[k] === 0) delete vars[k];
  return { c, vars };
}

function parsePoly(text, field) {
  let s = normalise(text);
  if (s.startsWith('(') && s.endsWith(')')) s = s.slice(1, -1);
  if (!s || /[()]/.test(s)) throw err('invalid_expression', field);
  const parts = s.match(/[+-]?[^+-]+/g);
  if (!parts || parts.join('') !== s) throw err('invalid_expression', field);
  if (parts.length > MAX_TERMS) throw err('too_many_items', field);
  return parts.map((p) => {
    const sign = p[0] === '-' ? -1 : 1;
    const body = p[0] === '-' || p[0] === '+' ? p.slice(1) : p;
    if (!body) throw err('invalid_expression', field);
    const t = parseTerm(body, field);
    return { c: sign * t.c, vars: t.vars };
  });
}

const num = (x) => String(round(x, 6));
const sup = (n) => String(n).split('').map((d) => TO_SUPER[Number(d)]).join('');
const varText = (vars) => Object.keys(vars).sort().map((k) => k + (vars[k] === 1 ? '' : sup(vars[k]))).join('');
function termText(t, first) {
  const v = varText(t.vars);
  const a = Math.abs(t.c);
  const body = v ? (a === 1 ? v : num(a) + v) : num(a);
  if (first) return (t.c < 0 ? '-' : '') + body;
  return (t.c < 0 ? ' - ' : ' + ') + body;
}
const polyText = (ts) => ts.map((t, i) => termText(t, i === 0)).join('');
const single = (t) => termText(t, true);
const mul = (a, b) => {
  const vars = { ...a.vars };
  for (const [k, e] of Object.entries(b.vars)) vars[k] = (vars[k] || 0) + e;
  return { c: round(a.c * b.c, 10), vars };
};
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };

export function khDistributive({ mode, outside, inside, expression }) {
  pick(mode, ['expand', 'factor'], 'mode');
  if (mode === 'expand') {
    const outs = parsePoly(outside, 'outside');
    if (outs.length !== 1) throw err('invalid_expression', 'outside');
    const o = outs[0];
    const ins = parsePoly(inside, 'inside');
    const products = ins.map((t) => mul(o, t));
    const steps = ins.map((t, i) => `${single(o)} × ${t.c < 0 ? `(${single(t)})` : single(t)} = ${single(products[i])}`);
    const numeric = products.every((t) => Object.keys(t.vars).length === 0);
    const value = numeric ? products.reduce((a, t) => a + t.c, 0) : null;
    const result = polyText(products) + (numeric && products.length > 1 ? ` = ${num(value)}` : '');
    return {
      values: {
        result,
        original: `${single(o)}(${polyText(ins)})`,
        steps: steps.join('; '),
        terms: products.length,
        value: value === null ? null : round(value, 6),
      },
      assumptions: ['a(b + c) = ab + ac: the factor outside the brackets multiplies every term inside, and the signs multiply too.'],
    };
  }
  const ts = parsePoly(expression, 'expression');
  if (ts.length < 2) throw err('too_few_items', 'expression');
  if (ts.some((t) => !Number.isInteger(t.c))) throw err('invalid_expression', 'expression');
  let g = ts.reduce((a, t) => gcd(a, t.c), 0);
  if (g === 0) throw err('division_by_zero', 'expression');
  if (ts[0].c < 0) g = -g;
  const common = {};
  for (const k of Object.keys(ts[0].vars)) {
    const e = Math.min(...ts.map((t) => t.vars[k] || 0));
    if (e > 0) common[k] = e;
  }
  const f = { c: g, vars: common };
  const rest = ts.map((t) => {
    const vars = { ...t.vars };
    for (const [k, e] of Object.entries(common)) { vars[k] -= e; if (vars[k] === 0) delete vars[k]; }
    return { c: t.c / g, vars };
  });
  const trivial = g === 1 && Object.keys(common).length === 0;
  const fText = g === -1 && Object.keys(common).length === 0 ? '-' : single(f);
  const result = trivial ? `${polyText(ts)} (no common factor)` : `${fText}(${polyText(rest)})`;
  return {
    values: {
      result,
      original: polyText(ts),
      steps: trivial ? 'The coefficients have no common divisor above 1 and no variable is in every term' : `Greatest common factor ${single(f)}; ${ts.map((t, i) => `${single(t)} ÷ ${single(f)} = ${single(rest[i])}`).join('; ')}`,
      terms: ts.length,
      value: null,
    },
    assumptions: ['Factoring is the distributive property read backwards: ab + ac = a(b + c), with a the greatest common factor of the coefficients and the lowest power of each variable found in every term.'],
  };
}

// ---- 3. Lawn mowing time (effective field capacity, ASABE / Iowa State) ----------------------
export function khLawnMowing({ unit, area, width, speed, efficiency, setup, rate }) {
  pick(unit, ['ft', 'm'], 'unit');
  need(area, 'area', { exclusiveMin: 0, max: 1e8 });
  need(width, 'width', { min: 10, max: 600 });
  need(speed, 'speed', { exclusiveMin: 0, max: 25 });
  need(efficiency, 'efficiency', { min: 10, max: 100 });
  need(setup, 'setup', { min: 0, max: 600 });
  need(rate, 'rate', { min: 0, max: 1e6 });
  const eff = efficiency / 100;
  // Area mown an hour in the area unit of the input.
  const perHour = unit === 'ft'
    ? speed * FT_PER_MILE * (width / 12) * eff // ft²/h with mph and inches
    : speed * 1000 * (width / 100) * eff; // m²/h with km/h and cm
  const mowMinutes = (area / perHour) * 60;
  const total = mowMinutes + setup;
  const capacity = unit === 'ft' ? perHour / FT2_PER_ACRE : perHour / M2_PER_HA;
  return {
    values: {
      totalMinutes: round(total, 2),
      mowMinutes: round(mowMinutes, 2),
      capacity: q(r4(capacity), unit === 'ft' ? 'acres/h' : 'ha/h'),
      areaPerHour: q(Math.round(perHour), unit === 'ft' ? 'ft²/h' : 'm²/h'),
      price: rate > 0 ? m2((total / 60) * rate) : null,
      pricePerArea: rate > 0 ? m2(((total / 60) * rate) / (unit === 'ft' ? area / 1000 : area / 100)) : null,
    },
    assumptions: ['Effective capacity = speed x cutting width x field efficiency (in acres an hour: mph x width in feet x efficiency / 8.25); the efficiency covers overlap, turns and trimming time lost on the lawn.'],
  };
}

// ---- 4. Roof snow load (ASCE 7-16 chapter 7, EN 1991-1-3) ------------------------------------
const IS = { I: 0.8, II: 1.0, III: 1.1, IV: 1.2 };
function csAsce(slope, ct, slippery) {
  const start = ct <= 1.0 ? (slippery ? 5 : 30) : ct <= 1.1 ? (slippery ? 10 : 37.5) : (slippery ? 15 : 45);
  if (slope <= start) return 1;
  if (slope >= 70) return 0;
  return (70 - slope) / (70 - start);
}
function mu1(slope) {
  if (slope <= 30) return 0.8;
  if (slope >= 60) return 0;
  return (0.8 * (60 - slope)) / 30;
}

export function khSnowLoad({ standard, pg, ceAsce, ctAsce, riskCat, surface, sk, ceEn, slope, area }) {
  pick(standard, ['asce', 'en'], 'standard');
  need(slope, 'slope', { min: 0, max: 90 });
  need(area, 'area', { min: 0, max: 1e7 });
  if (standard === 'asce') {
    need(pg, 'pg', { min: 0, max: 1000 });
    const ce = Number(pick(ceAsce, ['0.7', '0.8', '0.9', '1.0', '1.1', '1.2'], 'ceAsce'));
    const ct = Number(pick(ctAsce, ['0.85', '1.0', '1.1', '1.2'], 'ctAsce'));
    pick(riskCat, Object.keys(IS), 'riskCat');
    pick(surface, ['slippery', 'other'], 'surface');
    const is = IS[riskCat];
    const pf = 0.7 * ce * ct * is * pg;
    const cs = csAsce(slope, ct, surface === 'slippery');
    const ps = cs * pf;
    const pm = slope < 15 ? (pg <= 20 ? is * pg : 20 * is) : null;
    const design = pm === null ? ps : Math.max(ps, pm);
    return {
      values: {
        load: q(r3(design), 'psf'),
        loadOther: q(r6(design * PSF_KPA), 'kN/m²'),
        flat: q(r3(pf), 'psf'),
        factor: r4(cs),
        minimum: pm === null ? null : q(r3(pm), 'psf'),
        total: area > 0 ? q(Math.round(design * area), 'lb') : null,
        totalMass: area > 0 ? q(Math.round(design * area * 0.45359237), 'kg') : null,
        governs: pm !== null && pm > ps ? 'The minimum roof snow load for low slope roofs governs' : 'The sloped roof snow load governs',
      },
      assumptions: ['ASCE 7-16: flat roof load pf = 0.7 Ce Ct Is pg; sloped roof load ps = Cs pf; for slopes under 15 degrees the minimum pm = Is pg (pg up to 20 psf) or 20 Is applies. Balanced load only: drifts, sliding snow and rain on snow are not included.'],
    };
  }
  need(sk, 'sk', { min: 0, max: 50 });
  const ce = Number(pick(ceEn, ['0.8', '1.0', '1.2'], 'ceEn'));
  const mu = mu1(slope);
  const s = mu * ce * 1.0 * sk;
  return {
    values: {
      load: q(r3(s), 'kN/m²'),
      loadOther: q(r6(s / PSF_KPA), 'psf'),
      flat: q(r3(0.8 * ce * sk), 'kN/m²'),
      factor: r4(mu),
      minimum: null,
      total: area > 0 ? q(r3(s * area), 'kN') : null,
      totalMass: area > 0 ? q(Math.round((s * area * 1000) / G), 'kg') : null,
      governs: 'Shape coefficient μ1 for a monopitch or duopitch roof without snow fences',
    },
    assumptions: ['EN 1991-1-3: s = μ1 Ce Ct sk with Ct = 1.0; μ1 = 0.8 up to 30 degrees, 0.8 (60 - α) / 30 up to 60 degrees and 0 above. National annexes set sk and may change the coefficients. Drifts are not included.'],
  };
}

// ---- 5. Phase shift (sinusoid y = A sin(Bx - C) + D, or a time delay) --------------------------
export function khPhaseShift({ mode, amplitude, b, c, d, fn, angleUnit, frequency, delay }) {
  pick(mode, ['function', 'signal'], 'mode');
  if (mode === 'function') {
    need(amplitude, 'amplitude', { min: -1e6, max: 1e6 });
    need(b, 'b', { min: -1e6, max: 1e6 });
    need(c, 'c', { min: -1e9, max: 1e9 });
    need(d, 'd', { min: -1e9, max: 1e9 });
    pick(fn, ['sin', 'cos'], 'fn');
    pick(angleUnit, ['deg', 'rad'], 'angleUnit');
    if (b === 0) throw err('division_by_zero', 'b');
    const u = angleUnit === 'deg' ? '°' : 'rad';
    const full = angleUnit === 'deg' ? 360 : 2 * Math.PI;
    const shift = c / b;
    const period = full / Math.abs(b);
    const dir = shift > 0 ? 'to the right' : shift < 0 ? 'to the left' : 'none';
    // The chart: the curve with the shift and without it (C = 0) at 201
    // points, from the smaller of 0 and the shift to one period after the
    // larger, and the shift itself as a segment of the midline y = D from
    // x = 0 to x = C / B: the distance the first curve is moved along. A
    // shift of more than three periods is drawn by its part within one
    // cycle, which gives the same graph.
    const far = Math.abs(shift) > 3 * period;
    const drawnShift = far ? ((shift % period) + period) % period : shift;
    const [lo, hi] = [Math.min(0, drawnShift), Math.max(0, drawnShift) + period];
    const toRad = angleUnit === 'deg' ? Math.PI / 180 : 1;
    const wave = fn === 'sin' ? Math.sin : Math.cos;
    // Rounded to about six digits of the range across and of the amplitude
    // up, so a tiny period or amplitude keeps its shape.
    const places = (scale) => Math.min(12, Math.max(0, 5 - Math.floor(Math.log10(scale))));
    const [px, py] = [places(hi - lo), places(Math.abs(amplitude) || 1)];
    const rx = (v) => round(v, px) + 0, ry = (v) => round(v, py) + 0;
    const xs = [...new Set([...Array.from({ length: 201 }, (_, i) => lo + ((hi - lo) * i) / 200), 0, drawnShift].map(rx))].sort((x1, x2) => x1 - x2);
    const [segLo, segHi] = [rx(Math.min(0, drawnShift)), rx(Math.max(0, drawnShift))];
    const curve = xs.map((xx) => ({
      x: xx,
      shifted: ry(amplitude * wave((b * xx - c) * toRad) + d),
      plain: ry(amplitude * wave(b * xx * toRad) + d),
      shiftAt: segHi > segLo && xx >= segLo && xx <= segHi ? ry(d) : null,
    }));
    return {
      values: {
        curve,
        shift: q(r4(shift), u),
        direction: dir,
        period: q(r4(period), u),
        amplitude: r4(Math.abs(amplitude)),
        midline: r4(d),
        maximum: r4(d + Math.abs(amplitude)),
        minimum: r4(d - Math.abs(amplitude)),
        cycles: r4(shift / period),
        shiftOther: angleUnit === 'deg' ? q(r4((shift * Math.PI) / 180), 'rad') : q(r4((shift * 180) / Math.PI), '°'),
        wrapped: null,
      },
      assumptions: [`For y = A ${fn}(Bx - C) + D the phase shift is C / B (positive: to the right) and the period is ${angleUnit === 'deg' ? '360°' : '2π'} / |B|.`],
    };
  }
  need(frequency, 'frequency', { exclusiveMin: 0, max: 1e12 });
  need(delay, 'delay', { min: 0, max: 1e9 });
  const cycles = frequency * (delay / 1000);
  const deg = 360 * cycles;
  const wrapped = deg % 360;
  return {
    values: {
      shift: q(r4(deg), '°'),
      direction: 'lagging (delayed)',
      period: q(r4(1000 / frequency), 'ms'),
      amplitude: null,
      midline: null,
      maximum: null,
      minimum: null,
      cycles: r4(cycles),
      shiftOther: q(r4((deg * Math.PI) / 180), 'rad'),
      wrapped: q(r4(wrapped), '°'),
    },
    assumptions: ['Phase shift = 360° x frequency x time delay; a delay of one whole period is a shift of 360°, which looks the same as no shift.'],
  };
}

// ---- 6. Shower cost (energy to heat the water, plus the water) -------------------------------
export function khShowerCost({ unit, flow, minutes, showers, inlet, target, efficiency, energyPrice, waterPrice }) {
  pick(unit, ['metric', 'us'], 'unit');
  need(flow, 'flow', { exclusiveMin: 0, max: 50 });
  need(minutes, 'minutes', { exclusiveMin: 0, max: 120 });
  need(showers, 'showers', { min: 0, max: 50 });
  need(inlet, 'inlet', { min: 0, max: 130 });
  need(target, 'target', { min: 0, max: 130 });
  need(efficiency, 'efficiency', { min: 30, max: 500 });
  need(energyPrice, 'energyPrice', { min: 0, max: 1000 });
  need(waterPrice, 'waterPrice', { min: 0, max: 1e6 });
  const us = unit === 'us';
  if (us ? inlet < 32 : false) throw err('below_min', 'inlet');
  if (us ? target > 140 : target > 60) throw err('above_max', 'target');
  if (target <= inlet) throw err('below_min', 'target');
  const volume = flow * minutes; // L or gal
  const litres = us ? volume * L_PER_GAL : volume;
  const dK = us ? ((target - inlet) * 5) / 9 : target - inlet;
  const kwh = (litres * C_WATER * dK) / 3600 / (efficiency / 100);
  const energyCost = kwh * energyPrice;
  const waterCost = us ? (volume / 1000) * waterPrice : (litres / 1000) * waterPrice;
  const per = energyCost + waterCost;
  return {
    values: {
      perShower: m2(per),
      volume: q(m2(volume), us ? 'gal' : 'L'),
      kwh: q(r6(kwh), 'kWh'),
      energyCost: m2(energyCost),
      waterCost: m2(waterCost),
      perDay: m2(per * showers),
      perYear: m2(per * showers * 365),
      kwhYear: q(Math.round(kwh * showers * 365), 'kWh'),
      volumeYear: q(Math.round(volume * showers * 365), us ? 'gal' : 'L'),
    },
    assumptions: ['Energy = litres x 4.186 kJ/(kg K) x temperature rise / 3,600 / heater efficiency, with 1 kg of water per litre; the whole shower flow is taken as heated from the cold inlet to the shower temperature.'],
  };
}

export const ENGINES = {
  EVERYDAY: { khCornYield, khDistributive, khLawnMowing, khSnowLoad, khPhaseShift, khShowerCost },
};
