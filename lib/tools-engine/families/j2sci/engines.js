// Family j2sci: engine functions (owned by its builder, round J group j2).
//
// Air and altitude (density altitude, pressure at altitude, crosswind,
// absolute humidity), lab formulas (Arrhenius activation energy, Beer-Lambert
// law, PCR annealing temperature, angle of impact), computing (bit shifts,
// chmod), probability and dates (birthday problem, BC to AD, Easter), kitchen
// (alcohol by volume, brine, bacon cure, baker's percentage, coffee ratio),
// audiobook speed and sports (bowling average, ERA, dunk, BPM). Pure
// functions; every input is checked here. The small helpers at the top are
// shared with the j2build and j2money families.

import { EngineInputError, round } from '../../core.js';
import { gsParseNumbers } from '../geomstats/engines.js';

export const j2err = (code, field) => new EngineInputError(code, field);
export const j2need = (v, field, { min = -Infinity, max = Infinity, exclusiveMin, int = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw j2err('required', field);
  if (int && !Number.isInteger(v)) throw j2err('not_an_integer', field);
  if (exclusiveMin !== undefined ? v <= exclusiveMin : v < min) throw j2err('below_min', field);
  if (v > max) throw j2err('above_max', field);
  return v;
};
export const j2pick = (v, options, field) => {
  if (!options.includes(v)) throw j2err('invalid_option', field);
  return v;
};
export const j2qty = (n, u) => {
  const x = Object.is(n, -0) ? 0 : n;
  return u ? { n: x, u } : { n: x };
};
const grp = (s) => String(s).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
// Number text for the working: up to dp decimals, thousands separators.
export const j2num = (x, dp = 2) => {
  const r = round(x, dp);
  const [i, d] = String(Math.abs(r)).split('.');
  return `${r < 0 ? '-' : ''}${grp(i)}${d ? `.${d}` : ''}`;
};

const err = j2err;
const need = j2need;
const pick = j2pick;
const qty = j2qty;
const num = j2num;
const DEG = Math.PI / 180;

// ---- Shared atmosphere constants (U.S. Standard Atmosphere, 1976) -----------------
export const ISA = { T0: 288.15, P0: 1013.25, L: 0.0065, g: 9.80665, R: 8.31432 / 0.0289644 };
const ISA_N = ISA.g / (ISA.R * ISA.L); // 5.25588
const FT = 0.3048; // m per ft (exact)
const INHG = 33.8638866667; // hPa per inHg (NIST SP 811)
const toC = (t, u) => (u === 'f' ? (t - 32) * 5 / 9 : t);
const fromC = (c, u) => (u === 'f' ? c * 9 / 5 + 32 : c);
// Saturation vapour pressure over water, hPa (Alduchov and Eskridge 1996).
export const j2SatVp = (tc) => 6.1094 * Math.exp((17.625 * tc) / (tc + 243.04));
const dewFromVp = (e) => { const x = Math.log(e / 6.1094); return (243.04 * x) / (17.625 - x); };

// ---- 1. Density altitude -----------------------------------------------------------

export function qfDensityAltitude({ elevation, elevUnit = 'ft', altUnit = 'inHg', altInHg, altHpa, tempUnit = 'c', tempC, tempF, humidity = 'dry', dewC, dewF }) {
  pick(elevUnit, ['ft', 'm'], 'elevUnit'); pick(altUnit, ['inHg', 'hPa'], 'altUnit'); pick(tempUnit, ['c', 'f'], 'tempUnit'); pick(humidity, ['dry', 'dewC', 'dewF'], 'humidity');
  need(elevation, 'elevation', { min: -1500, max: 15000 });
  const hm = elevUnit === 'ft' ? elevation * FT : elevation;
  const qnh = altUnit === 'inHg' ? need(altInHg, 'altInHg', { min: 27.5, max: 31.5 }) * INHG : need(altHpa, 'altHpa', { min: 930, max: 1070 });
  const tc = tempUnit === 'c' ? need(tempC, 'tempC', { min: -50, max: 55 }) : toC(need(tempF, 'tempF', { min: -58, max: 131 }), 'f');
  const p = qnh * Math.pow(1 - (ISA.L * hm) / ISA.T0, ISA_N);
  const paM = (ISA.T0 / ISA.L) * (1 - Math.pow(p / ISA.P0, 1 / ISA_N));
  let e = 0;
  if (humidity !== 'dry') {
    const td = humidity === 'dewC' ? need(dewC, 'dewC', { min: -50, max: 55 }) : toC(need(dewF, 'dewF', { min: -58, max: 131 }), 'f');
    if (td > tc + 1e-9) throw err('above_max', humidity);
    e = j2SatVp(td);
  }
  const tk = tc + 273.15;
  const tv = tk / (1 - (e / p) * (1 - 0.622));
  const rho = (p * 100) / (ISA.R * tv);
  const rho0 = (ISA.P0 * 100) / (ISA.R * ISA.T0);
  const daM = (ISA.T0 / ISA.L) * (1 - Math.pow(rho / rho0, 1 / (ISA_N - 1)));
  const isaC = 15 - 6.5 * (paM / 1000);
  const ruleFt = paM / FT + 120 * (tc - isaC);
  const u = elevUnit;
  const inU = (m) => (u === 'ft' ? m / FT : m);
  return {
    values: {
      headline: qty(inU(daM), u), daFt: qty(daM / FT, 'ft'), daM: qty(daM, 'm'),
      paFt: qty(paM / FT, 'ft'), paM: qty(paM, 'm'), aboveField: qty(inU(daM - hm), u),
      stationHpa: qty(p, 'hPa'), stationInHg: qty(p / INHG, 'inHg'), vapour: qty(e, 'hPa'),
      density: qty(rho, 'kg/m³'), densityPct: (rho / rho0) * 100, isaTemp: qty(fromC(isaC, tempUnit), tempUnit === 'f' ? '°F' : '°C'),
      deviation: qty(tc - isaC, '°C'), ruleFt: qty(ruleFt, 'ft'),
    },
    assumptions: ['Air pressure falls with height as in the standard atmosphere (U.S. Standard Atmosphere 1976); the altimeter setting is the sea level pressure that reads field elevation.'],
  };
}

// ---- 2. Air pressure at altitude ----------------------------------------------------

export function qfAirPressure({ unit = 'm', altM, altFt, seaLevel = 1013.25, seaTemp = 15 }) {
  pick(unit, ['m', 'ft'], 'unit');
  const h = unit === 'm' ? need(altM, 'altM', { min: -500, max: 20000 }) : need(altFt, 'altFt', { min: -1600, max: 65000 }) * FT;
  need(seaLevel, 'seaLevel', { min: 870, max: 1085 });
  need(seaTemp, 'seaTemp', { min: -40, max: 50 });
  const T0 = seaTemp + 273.15;
  let p; let t;
  if (h <= 11000) {
    t = T0 - ISA.L * h;
    p = seaLevel * Math.pow(t / T0, ISA_N);
  } else {
    const t11 = T0 - ISA.L * 11000;
    const p11 = seaLevel * Math.pow(t11 / T0, ISA_N);
    t = t11;
    p = p11 * Math.exp((-ISA.g * (h - 11000)) / (ISA.R * t11));
  }
  const rho = (p * 100) / (ISA.R * t);
  const rows = [0, 500, 1000, 1500, 2000, 3000, 4000, 5000, 8848].map((m) => {
    const tt = T0 - ISA.L * Math.min(m, 11000);
    return { alt: qty(unit === 'ft' ? m / FT : m, unit), p: qty(seaLevel * Math.pow(tt / T0, ISA_N), 'hPa') };
  });
  return {
    values: {
      headline: qty(p, 'hPa'), kpa: qty(p / 10, 'kPa'), psi: qty(p / 68.9475729318, 'psi'), inhg: qty(p / INHG, 'inHg'),
      mmhg: qty(p / 1.33322387415, 'mmHg'), atm: qty(p / 1013.25, 'atm'), pct: (p / seaLevel) * 100,
      temp: qty(t - 273.15, '°C'), density: qty(rho, 'kg/m³'), metres: qty(h, 'm'), rows,
    },
    assumptions: ['Temperature falls 6.5 °C per km up to 11 km and stays constant from 11 to 20 km, as in the standard atmosphere; real weather moves the pressure by a few percent.'],
  };
}

// ---- 3. Crosswind --------------------------------------------------------------------

export function qfCrosswind({ runway, windDir, windSpeed, gust = 0, speedUnit = 'kt' }) {
  need(runway, 'runway', { min: 1, max: 36, int: true });
  need(windDir, 'windDir', { min: 0, max: 360 });
  need(windSpeed, 'windSpeed', { min: 0, max: 250 });
  need(gust, 'gust', { min: 0, max: 300 });
  const u = { kt: 'kt', kmh: 'km/h', mph: 'mph', ms: 'm/s' }[pick(speedUnit, ['kt', 'kmh', 'mph', 'ms'], 'speedUnit')];
  const heading = runway * 10;
  let ang = ((windDir - heading) % 360 + 540) % 360 - 180;
  if (Object.is(ang, -0)) ang = 0;
  const s = Math.sin(ang * DEG); const c = Math.cos(ang * DEG);
  const clean = (x) => (Math.abs(x) < 1e-9 ? 0 : x);
  const cross = clean(windSpeed * s); const head = clean(windSpeed * c);
  const g = Math.max(gust, windSpeed);
  return {
    values: {
      headline: qty(Math.abs(cross), u), side: cross > 0 ? 'right' : cross < 0 ? 'left' : 'none',
      headwind: qty(head, u), along: head > 0 ? 'head' : head < 0 ? 'tail' : 'none',
      angle: qty(Math.abs(ang), '°'), heading: qty(heading, '°'), gustCross: qty(Math.abs(clean(g * s)), u),
      rows: [0, 10, 20, 30, 45, 60, 90].map((a) => ({ angle: qty(a, '°'), cross: qty(windSpeed * Math.sin(a * DEG), u), head: qty(clean(windSpeed * Math.cos(a * DEG)), u) })),
    },
    assumptions: ['Runway heading = runway number x 10°; the wind direction must use the same north (magnetic or true) as the runway.'],
  };
}

// ---- 4. Absolute humidity -------------------------------------------------------------

const RV = 461.52; // J/(kg K), specific gas constant of water vapour (R / 0.01801528 kg/mol)
export function qfAbsoluteHumidity({ tempUnit = 'c', tempC, tempF, rh, pressure = 1013.25 }) {
  pick(tempUnit, ['c', 'f'], 'tempUnit');
  const tc = tempUnit === 'c' ? need(tempC, 'tempC', { min: -40, max: 60 }) : toC(need(tempF, 'tempF', { min: -40, max: 140 }), 'f');
  need(rh, 'rh', { exclusiveMin: 0, max: 100 });
  need(pressure, 'pressure', { min: 300, max: 1100 });
  const es = j2SatVp(tc);
  const e = (rh / 100) * es;
  const tk = tc + 273.15;
  const ah = ((e * 100) / (RV * tk)) * 1000;
  const ahMax = ((es * 100) / (RV * tk)) * 1000;
  return {
    values: {
      headline: qty(ah, 'g/m³'), grains: qty(ah * (0.028316846592 / 0.06479891), 'gr/ft³'), saturation: qty(ahMax, 'g/m³'),
      vp: qty(e, 'hPa'), svp: qty(es, 'hPa'), mixing: qty((622 * e) / (pressure - e), 'g/kg'), specific: qty((622 * e) / (pressure - 0.378 * e), 'g/kg'),
      dew: qty(fromC(dewFromVp(e), tempUnit), tempUnit === 'f' ? '°F' : '°C'),
    },
    assumptions: ['Water vapour treated as an ideal gas; saturation over liquid water (Magnus form of Alduchov and Eskridge 1996).'],
  };
}

// ---- 5. Activation energy (Arrhenius) ----------------------------------------------------

export const J2_R = 8.314462618; // J/(mol K), CODATA (exact since 2019)
export function qfActivationEnergy({ find = 'ea', tempUnit = 'c', t1, t2, t1k, t2k, k1, k2, ea }) {
  pick(find, ['ea', 'k2'], 'find'); pick(tempUnit, ['c', 'k'], 'tempUnit');
  need(k1, 'k1', { exclusiveMin: 0, max: 1e15 });
  let T1; let T2;
  if (tempUnit === 'c') { need(t1, 't1', { min: -200, max: 2000 }); need(t2, 't2', { min: -200, max: 2000 }); T1 = t1 + 273.15; T2 = t2 + 273.15; } else { need(t1k, 't1k', { exclusiveMin: 0, max: 2300 }); need(t2k, 't2k', { exclusiveMin: 0, max: 2300 }); T1 = t1k; T2 = t2k; }
  const inv = 1 / T1 - 1 / T2;
  const tf = tempUnit === 'c' ? 't2' : 't2k';
  if (Math.abs(inv) < 1e-12) throw err('division_by_zero', tf);
  let Ea; let K2;
  if (find === 'ea') {
    need(k2, 'k2', { exclusiveMin: 0, max: 1e15 });
    K2 = k2;
    Ea = (J2_R * Math.log(k2 / k1)) / inv;
  } else {
    need(ea, 'ea', { min: -1000, max: 1000 });
    Ea = ea * 1000;
    const x = (-Ea / J2_R) * (1 / T2 - 1 / T1);
    if (x > 700) throw err('above_max', 'ea');
    K2 = k1 * Math.exp(x);
  }
  const lnA = Math.log(k1) + Ea / (J2_R * T1);
  return {
    values: {
      headline: find === 'ea' ? qty(Ea / 1000, 'kJ/mol') : qty(K2, ''), eaKj: qty(Ea / 1000, 'kJ/mol'), eaKcal: qty(Ea / 4184, 'kcal/mol'), eaEv: qty(Ea / 96485.33212, 'eV'),
      k2: qty(K2, ''), ratio: qty(K2 / k1, ''), lnA: qty(lnA, ''), T1: qty(T1, 'K'), T2: qty(T2, 'K'),
      per10: qty(Math.exp((Ea / J2_R) * (1 / T1 - 1 / (T1 + 10))), ''),
    },
    assumptions: ['The Arrhenius equation k = A e^(-Ea/RT) with A and Ea constant between the two temperatures; k1 and k2 in the same unit.'],
  };
}

// ---- 6. Beer-Lambert law -----------------------------------------------------------------

export function qfBeerLambert({ find = 'a', a, epsilon, l, c }) {
  pick(find, ['a', 'c', 'epsilon', 'l'], 'find');
  const pos = (v, f, max) => need(v, f, { exclusiveMin: 0, max });
  let A = a; let E = epsilon; let L = l; let C = c;
  if (find !== 'a') need(a, 'a', { min: 0, max: 10 });
  if (find !== 'epsilon') pos(epsilon, 'epsilon', 1e7);
  if (find !== 'l') pos(l, 'l', 1000);
  if (find !== 'c') pos(c, 'c', 1e4);
  if (find === 'a') A = E * L * C;
  else if (find === 'c') C = A / (E * L);
  else if (find === 'epsilon') E = A / (L * C);
  else L = A / (E * C);
  const T = Math.pow(10, -A);
  const head = { a: qty(A, ''), c: qty(C, 'mol/L'), epsilon: qty(E, 'L/(mol·cm)'), l: qty(L, 'cm') }[find];
  return {
    values: {
      headline: head, a: qty(A, ''), tPct: T * 100, t: qty(T, ''), c: qty(C, 'mol/L'), mmol: qty(C * 1000, 'mmol/L'), umol: qty(C * 1e6, 'µmol/L'),
      epsilon: qty(E, 'L/(mol·cm)'), l: qty(L, 'cm'),
    },
    assumptions: ['A = ε l c holds for a dilute, clear solution of one absorbing species at one wavelength; the absorbance is measured against a blank.'],
  };
}

// ---- 7. PCR annealing temperature ---------------------------------------------------------

export function j2Primer(seq, field) {
  if (typeof seq !== 'string') throw err('invalid_text', field);
  const s = seq.toUpperCase().replace(/[\s5'3'-]/g, '');
  if (!/^[ACGT]+$/.test(s)) throw err('invalid_text', field);
  if (s.length < 8) throw err('below_min', field);
  if (s.length > 60) throw err('too_long', field);
  const gc = (s.match(/[GC]/g) || []).length;
  const at = s.length - gc;
  const tm = s.length < 14 ? 2 * at + 4 * gc : 64.9 + (41 * (gc - 16.4)) / s.length;
  return { seq: s, n: s.length, gc, gcPct: (gc / s.length) * 100, tm, rule: s.length < 14 ? 'wallace' : 'gc' };
}
export function qfAnnealing({ forward, reverse, productLength, productGc, saltMm = 50 }) {
  const f = j2Primer(forward, 'forward'); const r = j2Primer(reverse, 'reverse');
  need(productLength, 'productLength', { min: 50, max: 20000, int: true });
  need(productGc, 'productGc', { min: 10, max: 90 });
  need(saltMm, 'saltMm', { min: 1, max: 1000 });
  const tmProduct = 81.5 + 16.6 * Math.log10(saltMm / 1000) + 0.41 * productGc - 675 / productLength;
  const low = Math.min(f.tm, r.tm);
  const ta = 0.3 * low + 0.7 * tmProduct - 14.9;
  return {
    values: {
      headline: qty(ta, '°C'), tmF: qty(f.tm, '°C'), tmR: qty(r.tm, '°C'), gcF: f.gcPct, gcR: r.gcPct, nF: f.n, nR: r.n,
      diff: qty(Math.abs(f.tm - r.tm), '°C'), tmProduct: qty(tmProduct, '°C'), lower: qty(low, '°C'),
      ruleF: f.rule, ruleR: r.rule,
    },
    assumptions: ['Primer Tm from the basic formulas used by OligoCalc (Wallace rule under 14 bases); optimal annealing temperature from Rychlik, Spencer and Rhoads (1990).'],
  };
}

// ---- 8. Angle of impact -----------------------------------------------------------------

export function qfAngleOfImpact({ width, length }) {
  need(width, 'width', { exclusiveMin: 0, max: 1000 });
  need(length, 'length', { exclusiveMin: 0, max: 1000 });
  if (width > length) throw err('above_max', 'width');
  const ratio = width / length;
  const ang = Math.asin(ratio) / DEG;
  return {
    values: {
      headline: qty(ang, '°'), ratio: qty(ratio, ''), elongation: qty(length / width, ''), fromVertical: qty(90 - ang, '°'),
      rows: [10, 20, 30, 45, 60, 75, 90].map((d) => ({ angle: qty(d, '°'), ratio: qty(Math.sin(d * DEG), '') })),
    },
    assumptions: ['sin α = width / length of the elliptical part of the stain, measured without the tail; α is the angle between the path of the drop and the surface.'],
  };
}

// ---- 9. Bit shift ------------------------------------------------------------------------

export function j2ParseInt(text, field) {
  if (typeof text !== 'string') throw err('invalid_text', field);
  const t = text.trim().replace(/[_\s]/g, '').toLowerCase();
  let m;
  let v;
  if ((m = /^(-)?0x([0-9a-f]+)$/.exec(t))) v = BigInt(`0x${m[2]}`) * (m[1] ? -1n : 1n);
  else if ((m = /^(-)?0b([01]+)$/.exec(t))) v = BigInt(`0b${m[2]}`) * (m[1] ? -1n : 1n);
  else if ((m = /^(-)?0o([0-7]+)$/.exec(t))) v = BigInt(`0o${m[2]}`) * (m[1] ? -1n : 1n);
  else if (/^-?\d+$/.test(t)) v = BigInt(t);
  else throw err('invalid_number_base', field);
  return v;
}
const bin = (x, w) => x.toString(2).padStart(w, '0').replace(/(.{4})(?=.)/g, '$1 ');
const hex = (x, w) => `0x${x.toString(16).toUpperCase().padStart(w / 4, '0')}`;
export function qfBitShift({ value, width = '8', op = 'left', count }) {
  const w = Number(pick(width, ['8', '16', '32'], 'width'));
  pick(op, ['left', 'right', 'arith', 'rotl', 'rotr'], 'op');
  need(count, 'count', { min: 0, max: 31, int: true });
  const v = j2ParseInt(value, 'value');
  const W = BigInt(w);
  const mod = 1n << W; const mask = mod - 1n;
  if (v >= mod) throw err('above_max', 'value');
  if (v < -(mod >> 1n)) throw err('below_min', 'value');
  const x = ((v % mod) + mod) % mod;
  const n = BigInt(count);
  const sign = (x >> (W - 1n)) & 1n;
  let y;
  if (op === 'left') y = n >= W ? 0n : (x << n) & mask;
  else if (op === 'right') y = n >= W ? 0n : x >> n;
  else if (op === 'arith') {
    if (n >= W) y = sign ? mask : 0n;
    else y = ((x >> n) | (sign ? (mask << (W - n)) & mask : 0n)) & mask;
  } else {
    const k = n % W;
    y = op === 'rotl' ? ((x << k) | (x >> ((W - k) % W))) & mask : ((x >> k) | (x << ((W - k) % W))) & mask;
  }
  const signed = (z) => Number(z >= mod >> 1n ? z - mod : z);
  const ones = (z) => z.toString(2).split('').filter((c) => c === '1').length;
  return {
    values: {
      headline: Number(y), resultBin: bin(y, w), resultHex: hex(y, w), resultSigned: signed(y),
      inputUnsigned: Number(x), inputSigned: signed(x), inputBin: bin(x, w), inputHex: hex(x, w),
      bitsSet: ones(y), lost: op === 'left' || op === 'right' || op === 'arith' ? ones(op === 'left' ? (n >= W ? x : x >> (W - n)) : x & ((1n << (n >= W ? W : n)) - 1n)) : 0,
    },
    assumptions: [`A ${w} bit register: bits shifted out are dropped; a logical shift fills with 0, an arithmetic right shift copies the sign bit, a rotation moves bits round to the other end.`],
  };
}

// ---- 10. chmod -----------------------------------------------------------------------------

const CLASSES = ['owner', 'group', 'others'];
const SPECIAL = [[4, 'setuid', 0, 's'], [2, 'setgid', 1, 's'], [1, 'sticky', 2, 't']];
export function qfChmod({ from = 'octal', octal = '', symbolic = '' }) {
  pick(from, ['octal', 'symbolic'], 'from');
  let special = 0; const digits = [0, 0, 0];
  if (from === 'octal') {
    const t = String(octal).trim();
    if (!/^[0-7]{3,4}$/.test(t)) throw err('invalid_number_base', 'octal');
    const d = t.padStart(4, '0').split('').map(Number);
    [special] = d; digits[0] = d[1]; digits[1] = d[2]; digits[2] = d[3];
  } else {
    let t = String(symbolic).trim();
    if (t.length === 10 && /^[-dlbcps]/.test(t)) t = t.slice(1);
    if (!/^[r-][w-][xsS-][r-][w-][xsS-][r-][w-][xtT-]$/.test(t)) throw err('invalid_text', 'symbolic');
    for (let i = 0; i < 3; i++) {
      const [r, wr, x] = t.slice(i * 3, i * 3 + 3);
      digits[i] = (r === 'r' ? 4 : 0) + (wr === 'w' ? 2 : 0) + (/[xst]/.test(x) ? 1 : 0);
      if (/[sStT]/.test(x)) special += SPECIAL[i][0];
    }
  }
  const sym = digits.map((d, i) => {
    const sp = SPECIAL[i];
    const has = (special & sp[0]) !== 0;
    const x = d & 1 ? (has ? sp[3] : 'x') : has ? sp[3].toUpperCase() : '-';
    return `${d & 4 ? 'r' : '-'}${d & 2 ? 'w' : '-'}${x}`;
  }).join('');
  const oct = `${special ? special : ''}${digits.join('')}`;
  const words = (d) => [d & 4 ? 'read' : '', d & 2 ? 'write' : '', d & 1 ? 'execute' : ''].filter(Boolean).join(', ') || 'none';
  return {
    values: {
      headline: oct, octal4: `${special}${digits.join('')}`, symbolic: sym, listing: `-${sym}`, command: `chmod ${oct} file`,
      owner: digits[0], group: digits[1], others: digits[2], special,
      specials: SPECIAL.filter((s) => special & s[0]).map((s) => s[1]).join(', ') || 'none',
      rows: CLASSES.map((c, i) => ({ who: c, digit: digits[i], perms: sym.slice(i * 3, i * 3 + 3), meaning: words(digits[i]) })),
    },
    assumptions: ['Read = 4, write = 2, execute = 1 for each of owner, group and others; an optional first digit adds setuid (4), setgid (2) and the sticky bit (1).'],
  };
}

// ---- 11. Birthday problem ----------------------------------------------------------------

const noMatch = (n, d) => {
  if (n > d) return 0;
  let s = 0;
  for (let i = 1; i < n; i++) s += Math.log1p(-i / d);
  return Math.exp(s);
};
export function qfBirthday({ find = 'prob', people, days = 365, targetPct = 50 }) {
  pick(find, ['prob', 'people'], 'find');
  need(days, 'days', { min: 2, max: 1000000, int: true });
  let n;
  if (find === 'prob') n = need(people, 'people', { min: 2, max: 100000, int: true });
  else {
    need(targetPct, 'targetPct', { min: 1, max: 99.99 });
    n = 2;
    while (n <= days && (1 - noMatch(n, days)) * 100 < targetPct) n++;
  }
  const p = 1 - noMatch(n, days);
  let n50 = 2;
  while (n50 <= days && 1 - noMatch(n50, days) < 0.5) n50++;
  const rows = [5, 10, 15, 20, 23, 30, 40, 50, 60, 70].map((k) => ({ people: k, pct: (1 - noMatch(k, days)) * 100 }));
  return {
    values: {
      headline: find === 'prob' ? p * 100 : n, pct: p * 100, nonePct: (1 - p) * 100, people: n,
      pairs: (n * (n - 1)) / 2, approx: (1 - Math.exp(-(n * (n - 1)) / (2 * days))) * 100, n50, rows,
    },
    assumptions: ['Every day of the year is equally likely and birthdays are independent; 29 February and twins are left out.'],
  };
}

// ---- 12. BC to AD ------------------------------------------------------------------------

const astro = (y, era) => (era === 'bc' ? 1 - y : y);
const iso = (a) => (a < 0 ? `-${String(-a).padStart(4, '0')}` : String(a).padStart(4, '0'));
const label = (a) => (a <= 0 ? `${1 - a} BC` : `AD ${a}`);
export function qfBcToAd({ fromYear, fromEra = 'bc', toYear, toEra = 'ad' }) {
  pick(fromEra, ['bc', 'ad'], 'fromEra'); pick(toEra, ['bc', 'ad'], 'toEra');
  need(fromYear, 'fromYear', { min: 1, max: 20000, int: true });
  need(toYear, 'toYear', { min: 1, max: 20000, int: true });
  const a1 = astro(fromYear, fromEra); const a2 = astro(toYear, toEra);
  const diff = a2 - a1;
  const s1 = fromEra === 'bc' ? -fromYear : fromYear; const s2 = toEra === 'bc' ? -toYear : toYear;
  const naive = Math.abs(s2 - s1);
  return {
    values: {
      headline: qty(Math.abs(diff), Math.abs(diff) === 1 ? 'year' : 'years'), signed: diff, direction: diff > 0 ? 'later' : diff < 0 ? 'earlier' : 'same',
      astroFrom: a1, astroTo: a2, isoFrom: iso(a1), isoTo: iso(a2), from: label(a1), to: label(a2),
      naive, correction: naive - Math.abs(diff), century1: Math.ceil((a1 <= 0 ? 1 - a1 : a1) / 100), century2: Math.ceil((a2 <= 0 ? 1 - a2 : a2) / 100),
    },
    assumptions: ['There is no year 0: 1 BC is followed by AD 1. In astronomical and ISO 8601 numbering 1 BC is year 0 and 2 BC is year -1, so the difference is a plain subtraction.'],
  };
}

// ---- 13. Easter ---------------------------------------------------------------------------

const idiv = (a, b) => Math.trunc(a / b);
// Gregorian Easter, algorithm of J.-M. Oudin (1940) as given by the U.S. Naval Observatory.
export function j2EasterWestern(y) {
  const c = idiv(y, 100);
  const n = y - 19 * idiv(y, 19);
  const k = idiv(c - 17, 25);
  let i = c - idiv(c, 4) - idiv(c - k, 3) + 19 * n + 15;
  i -= 30 * idiv(i, 30);
  i -= idiv(i, 28) * (1 - idiv(i, 28) * idiv(29, i + 1) * idiv(21 - n, 11));
  let j = y + idiv(y, 4) + i + 2 - c + idiv(c, 4);
  j -= 7 * idiv(j, 7);
  const l = i - j;
  const m = 3 + idiv(l + 40, 44);
  const d = l + 28 - 31 * idiv(m, 4);
  return [m, d];
}
// Julian computus (the method of the Eastern churches), returned as a Gregorian date.
export function j2EasterJulian(y) {
  const a = y % 4; const b = y % 7; const c = y % 19;
  const d = (19 * c + 15) % 30;
  const e = (2 * a + 4 * b - d + 34) % 7;
  const m = idiv(d + e + 114, 31);
  const day = ((d + e + 114) % 31) + 1;
  const shift = idiv(y, 100) - idiv(y, 400) - 2;
  return new Date(Date.UTC(y, m - 1, day + shift));
}
const isoDay = (dt) => dt.toISOString().slice(0, 10);
const plus = (dt, n) => new Date(dt.getTime() + n * 86400000);
export function qfEaster({ year }) {
  need(year, 'year', { min: 1583, max: 4099, int: true });
  const [m, d] = j2EasterWestern(year);
  const e = new Date(Date.UTC(year, m - 1, d));
  const o = j2EasterJulian(year);
  const rows = [0, 1, 2, 3, 4, 5].map((k) => { const [mm, dd] = j2EasterWestern(year + k); return { year: year + k, western: isoDay(new Date(Date.UTC(year + k, mm - 1, dd))), orthodox: isoDay(j2EasterJulian(year + k)) }; }).filter((r) => r.year <= 4099);
  return {
    values: {
      headline: isoDay(e), orthodox: isoDay(o), gap: Math.round((o - e) / 86400000),
      ashWednesday: isoDay(plus(e, -46)), palmSunday: isoDay(plus(e, -7)), goodFriday: isoDay(plus(e, -2)), easterMonday: isoDay(plus(e, 1)),
      ascension: isoDay(plus(e, 39)), pentecost: isoDay(plus(e, 49)), rows,
    },
    assumptions: ['Western Easter by the Gregorian rules; Orthodox Easter by the Julian tables, shown as a Gregorian calendar date.'],
  };
}

// ---- 14. Alcohol by volume ------------------------------------------------------------------

const ABV_EMPTY = { simple: null, hall: null, abv: null, proof: null, attenuation: null, points: null, water: null, total: null, pure: null, pureG: null };
export function qfAbv({ mode = 'brew', og, fg, v1, a1, v2, a2, v3, a3, volume, fromAbv, toAbv }) {
  pick(mode, ['brew', 'mix', 'dilute'], 'mode');
  if (mode === 'brew') {
    need(og, 'og', { min: 1, max: 1.2 }); need(fg, 'fg', { min: 0.98, max: 1.1 });
    if (fg > og) throw err('above_max', 'fg');
    const simple = (og - fg) * 131.25;
    const hall = ((76.08 * (og - fg)) / (1.775 - og)) * (fg / 0.794);
    const att = og > 1 ? ((og - fg) / (og - 1)) * 100 : 0;
    return {
      values: { ...ABV_EMPTY, headline: simple, simple, hall, abv: simple, proof: simple * 2, attenuation: att, points: (og - fg) * 1000 },
      assumptions: ['ABV from the drop in gravity during fermentation: (OG - FG) x 131.25, and the Hall (1995) formula for comparison.'],
    };
  }
  if (mode === 'mix') {
    const parts = [[v1, a1, 'v1', 'a1'], [v2, a2, 'v2', 'a2'], [v3, a3, 'v3', 'a3']];
    let vol = 0; let alc = 0;
    for (const [v, a, fv, fa] of parts) { need(v, fv, { min: 0, max: 1e6 }); need(a, fa, { min: 0, max: 100 }); vol += v; alc += (v * a) / 100; }
    if (vol <= 0) throw err('division_by_zero', 'v1');
    const abv = (alc / vol) * 100;
    return {
      values: { ...ABV_EMPTY, headline: abv, abv, proof: abv * 2, total: qty(vol, 'mL'), pure: qty(alc, 'mL'), pureG: qty(alc * 0.78924, 'g') },
      assumptions: ['Volumes simply added: mixing alcohol and water shrinks the total by up to a few percent, so the real ABV is slightly higher.'],
    };
  }
  need(volume, 'volume', { exclusiveMin: 0, max: 1e6 });
  need(fromAbv, 'fromAbv', { exclusiveMin: 0, max: 100 });
  need(toAbv, 'toAbv', { exclusiveMin: 0, max: 100 });
  if (toAbv > fromAbv) throw err('above_max', 'toAbv');
  const water = volume * (fromAbv / toAbv - 1);
  const pure = (volume * fromAbv) / 100;
  return {
    values: { ...ABV_EMPTY, headline: water, water: qty(water, 'mL'), total: qty(volume + water, 'mL'), abv: toAbv, proof: toAbv * 2, pure: qty(pure, 'mL'), pureG: qty(pure * 0.78924, 'g') },
    assumptions: ['Water to add = volume x (starting ABV / target ABV - 1), with volumes simply added; add a little less, then measure, because the mix shrinks slightly.'],
  };
}

// ---- 15. Brine ---------------------------------------------------------------------------------

export const J2_MASS = { kg: 1000, lb: 453.59237, l: 1000, usgal: 3785.411784 };
export function qfBrine({ basis = 'water', water, waterUnit = 'l', pct, meat, meatUnit = 'kg' }) {
  pick(basis, ['water', 'equilibrium'], 'basis'); pick(waterUnit, ['l', 'kg', 'usgal', 'lb'], 'waterUnit'); pick(meatUnit, ['kg', 'lb'], 'meatUnit');
  need(water, 'water', { exclusiveMin: 0, max: 10000 });
  need(pct, 'pct', { exclusiveMin: 0, max: 26 });
  const wg = water * J2_MASS[waterUnit];
  let salt; let meatG = 0;
  if (basis === 'water') salt = (wg * pct) / (100 - pct);
  else { need(meat, 'meat', { min: 0, max: 10000 }); meatG = meat * J2_MASS[meatUnit]; salt = ((wg + meatG) * pct) / 100; }
  return {
    values: {
      headline: qty(salt, 'g'), oz: qty(salt / 28.349523125, 'oz'), lb: qty(salt / 453.59237, 'lb'), perLitre: qty((salt / wg) * 1000, 'g/L'),
      brine: qty(wg + salt, 'g'), shareOfWater: (salt / wg) * 100, waterG: qty(wg, 'g'), meatG: qty(meatG, 'g'),
    },
    assumptions: [waterUnit === 'l' || waterUnit === 'usgal' ? 'Water weighed at 1 kg per litre (1 g per mL); salt weighed, not measured by spoon, because grain sizes differ.' : 'Salt weighed, not measured by spoon, because grain sizes differ.'],
  };
}

// ---- 16. Bacon cure ------------------------------------------------------------------------------

export function qfBaconCure({ weight, unit = 'kg', saltPct, nitritePpm, curePct, sugarPct }) {
  pick(unit, ['kg', 'lb'], 'unit');
  need(weight, 'weight', { exclusiveMin: 0, max: 500 });
  need(saltPct, 'saltPct', { min: 0, max: 5 });
  need(nitritePpm, 'nitritePpm', { min: 0, max: 200 });
  need(curePct, 'curePct', { exclusiveMin: 0, max: 100 });
  need(sugarPct, 'sugarPct', { min: 0, max: 5 });
  const g = weight * J2_MASS[unit];
  const nitrite = (g * nitritePpm) / 1e6;
  const cure = nitrite / (curePct / 100);
  const saltTotal = (g * saltPct) / 100;
  const saltInCure = cure * (1 - curePct / 100);
  const addSalt = Math.max(0, saltTotal - saltInCure);
  const warnings = nitritePpm > 120 ? ['In the US, ingoing sodium nitrite is capped at 120 ppm for pumped or immersion cured bacon and 200 ppm for dry cured bacon (9 CFR 424.22).'] : [];
  return {
    values: {
      headline: qty(cure, 'g'), cure: qty(cure, 'g'), curePerKg: qty((cure / g) * 1000, 'g/kg'), nitrite: qty(nitrite * 1000, 'mg'),
      salt: qty(addSalt, 'g'), saltTotal: qty(saltTotal, 'g'), saltInCure: qty(saltInCure, 'g'), sugar: qty((g * sugarPct) / 100, 'g'), meatG: qty(g, 'g'),
    },
    assumptions: ['Equilibrium dry cure: amounts are a share of the meat weight; the curing salt is assumed to be salt plus the stated share of sodium nitrite.', ...warnings],
  };
}

// ---- 17. Baker's percentage ----------------------------------------------------------------------

const BAKE = [['water', 'Water'], ['salt', 'Salt'], ['yeast', 'Yeast'], ['other', 'Other']];
export function qfBakers({ mode = 'weights', flour, water, salt, yeast, other, dough, waterPct, saltPct, yeastPct, otherPct }) {
  pick(mode, ['weights', 'recipe'], 'mode');
  let F; let w;
  if (mode === 'weights') {
    need(flour, 'flour', { exclusiveMin: 0, max: 1e6 });
    F = flour;
    w = { water: need(water, 'water', { min: 0, max: 1e6 }), salt: need(salt, 'salt', { min: 0, max: 1e6 }), yeast: need(yeast, 'yeast', { min: 0, max: 1e6 }), other: need(other, 'other', { min: 0, max: 1e6 }) };
  } else {
    need(dough, 'dough', { exclusiveMin: 0, max: 1e6 });
    const p = { water: need(waterPct, 'waterPct', { min: 0, max: 300 }), salt: need(saltPct, 'saltPct', { min: 0, max: 100 }), yeast: need(yeastPct, 'yeastPct', { min: 0, max: 100 }), other: need(otherPct, 'otherPct', { min: 0, max: 300 }) };
    const total = 100 + p.water + p.salt + p.yeast + p.other;
    F = dough / (total / 100);
    w = Object.fromEntries(Object.entries(p).map(([k, v]) => [k, (F * v) / 100]));
  }
  const total = F + w.water + w.salt + w.yeast + w.other;
  const pctOf = (x) => (x / F) * 100;
  return {
    values: {
      headline: mode === 'weights' ? qty(pctOf(w.water), '%') : qty(F, 'g'), hydration: pctOf(w.water), flour: qty(F, 'g'), total: qty(total, 'g'), totalPct: (total / F) * 100,
      water: qty(w.water, 'g'), salt: qty(w.salt, 'g'), yeast: qty(w.yeast, 'g'), other: qty(w.other, 'g'),
      rows: [{ item: 'Flour', grams: qty(F, 'g'), pct: 100 }, ...BAKE.map(([k, lab]) => ({ item: lab, grams: qty(w[k], 'g'), pct: pctOf(w[k]) }))],
    },
    assumptions: ['Every ingredient is a percentage of the flour weight, so the flour is always 100%; weigh everything in the same unit.'],
  };
}

// ---- 18. Coffee ratio ---------------------------------------------------------------------------

const LIQ = { ml: 1, floz: 29.5735295625, cup: 236.5882365 };
export function qfCoffeeRatio({ find = 'coffee', water, waterUnit = 'ml', coffee, ratio }) {
  pick(find, ['coffee', 'water'], 'find'); pick(waterUnit, ['ml', 'floz', 'cup'], 'waterUnit');
  need(ratio, 'ratio', { min: 1, max: 30 });
  let ml; let g;
  if (find === 'coffee') { need(water, 'water', { exclusiveMin: 0, max: 100000 }); ml = water * LIQ[waterUnit]; g = ml / ratio; } else { need(coffee, 'coffee', { exclusiveMin: 0, max: 10000 }); g = coffee; ml = g * ratio; }
  return {
    values: {
      headline: find === 'coffee' ? qty(g, 'g') : qty(ml, 'mL'), coffee: qty(g, 'g'), coffeeOz: qty(g / 28.349523125, 'oz'),
      water: qty(ml, 'mL'), waterOz: qty(ml / LIQ.floz, 'fl oz'), cups: qty(ml / LIQ.cup, 'cups'), strength: qty(1000 / ratio, 'g/L'),
      rows: [12, 14, 15, 16, 17, 18].map((r) => ({ ratio: r, coffee: qty(ml / r, 'g') })),
    },
    assumptions: ['1 mL of water weighs about 1 g; the ratio is grams of water per gram of ground coffee, before brewing.'],
  };
}

// ---- 19. Audiobook speed ---------------------------------------------------------------------------

export function qfAudiobook({ hours, minutes, speed, perDay }) {
  need(hours, 'hours', { min: 0, max: 500, int: true });
  need(minutes, 'minutes', { min: 0, max: 59, int: true });
  need(speed, 'speed', { min: 0.25, max: 4 });
  need(perDay, 'perDay', { min: 1, max: 1440 });
  const total = hours * 60 + minutes;
  if (total <= 0) throw err('below_min', 'minutes');
  const listen = total / speed;
  return {
    values: {
      headline: listen, saved: total - listen, original: total, days: Math.ceil(listen / perDay), weeks: Math.ceil(listen / perDay / 7),
      rows: [0.75, 1, 1.25, 1.5, 1.75, 2, 2.5, 3].map((s) => ({ speed: qty(s, 'x'), time: total / s, days: Math.ceil(total / s / perDay) })),
    },
    assumptions: ['Listening time = running time / playback speed; pauses, rewinds and skipped chapters are not counted.'],
  };
}

// ---- 20. Bowling average -----------------------------------------------------------------------------

export function qfBowling({ mode = 'scores', scores, totalPins, games, basis, pct }) {
  pick(mode, ['scores', 'totals'], 'mode');
  need(basis, 'basis', { min: 0, max: 300 });
  need(pct, 'pct', { min: 0, max: 100 });
  let total; let n; let hi = null; let lo = null;
  if (mode === 'scores') {
    const xs = gsParseNumbers(scores, 'scores', 1);
    for (const x of xs) { if (!Number.isInteger(x)) throw err('not_an_integer', 'scores'); if (x < 0) throw err('below_min', 'scores'); if (x > 300) throw err('above_max', 'scores'); }
    total = xs.reduce((s, x) => s + x, 0); n = xs.length; hi = Math.max(...xs); lo = Math.min(...xs);
  } else {
    need(games, 'games', { min: 1, max: 10000, int: true });
    need(totalPins, 'totalPins', { min: 0, max: 3000000, int: true });
    if (totalPins > games * 300) throw err('above_max', 'totalPins');
    total = totalPins; n = games;
  }
  const avg = Math.floor(total / n);
  const hcp = Math.max(0, Math.floor(((basis - avg) * pct) / 100));
  return {
    values: { headline: avg, exact: total / n, handicap: hcp, games: n, total, high: hi ?? avg, low: lo ?? avg, series3: avg * 3 + hcp * 3 },
    assumptions: ['Average = total pins / games with the fraction dropped; handicap = (basis - average) x percentage, rounded down and never below 0, as in most league rules.'],
  };
}

// ---- 21. Earned run average ---------------------------------------------------------------------------

export function qfEra({ earnedRuns, innings, outs = '0', gameInnings = '9', hits, walks }) {
  pick(outs, ['0', '1', '2'], 'outs'); pick(gameInnings, ['9', '7', '6'], 'gameInnings');
  need(earnedRuns, 'earnedRuns', { min: 0, max: 10000, int: true });
  need(innings, 'innings', { min: 0, max: 10000, int: true });
  need(hits, 'hits', { min: 0, max: 100000, int: true });
  need(walks, 'walks', { min: 0, max: 100000, int: true });
  const ip = innings + Number(outs) / 3;
  if (ip <= 0) throw err('division_by_zero', 'innings');
  const gi = Number(gameInnings);
  const era = (gi * earnedRuns) / ip;
  return {
    values: { headline: era, era, whip: (hits + walks) / ip, ip: qty(ip, ''), outsTotal: innings * 3 + Number(outs), perInning: earnedRuns / ip, era9: (9 * earnedRuns) / ip },
    assumptions: ['Innings pitched are counted in outs: 6.1 means 6 and 1/3 innings and 6.2 means 6 and 2/3.'],
  };
}

// ---- 22. Dunk -----------------------------------------------------------------------------------------

export function qfDunk({ unit = 'in', reach, rim, clearance }) {
  pick(unit, ['in', 'cm'], 'unit');
  need(reach, 'reach', { min: 30, max: 400 });
  need(rim, 'rim', { min: 36, max: 400 });
  need(clearance, 'clearance', { min: 0, max: 40 });
  const jump = rim + clearance - reach;
  const toIn = unit === 'cm' ? 1 / 2.54 : 1;
  const ftin = (x) => { const t = Math.round(Math.abs(x) * toIn); return `${x < 0 ? '-' : ''}${Math.floor(t / 12)} ft ${t % 12} in`; };
  return {
    values: {
      headline: qty(Math.max(0, jump), unit), needIn: qty(Math.max(0, jump) * toIn, 'in'), needCm: qty((Math.max(0, jump) * toIn) * 2.54, 'cm'),
      already: jump <= 0 ? 'yes' : 'no', touchRim: qty(Math.max(0, rim - reach), unit), peak: qty(rim + clearance, unit), reachFt: ftin(reach), rimFt: ftin(rim),
    },
    assumptions: ['Vertical jump needed = rim height + the height your hand must reach above the rim - standing reach; a running jump usually adds height over a standing one.'],
  };
}

// ---- 23. BPM ------------------------------------------------------------------------------------------

const NOTES = [['Whole note', 4], ['Half note', 2], ['Quarter note', 1], ['Eighth note', 0.5], ['Sixteenth note', 0.25], ['Thirty-second note', 0.125]];
export function qfBpm({ mode = 'count', beats, seconds, bpm }) {
  pick(mode, ['count', 'delay'], 'mode');
  let tempo;
  if (mode === 'count') { need(beats, 'beats', { min: 1, max: 10000, int: true }); need(seconds, 'seconds', { exclusiveMin: 0, max: 3600 }); tempo = (beats * 60) / seconds; } else tempo = need(bpm, 'bpm', { min: 1, max: 2000 });
  const q = 60000 / tempo;
  return {
    values: {
      headline: mode === 'count' ? qty(tempo, 'BPM') : qty(q, 'ms'), bpm: qty(tempo, 'BPM'), quarter: qty(q, 'ms'), eighth: qty(q / 2, 'ms'), sixteenth: qty(q / 4, 'ms'),
      bar: qty((q * 4) / 1000, 's'), hz: qty(tempo / 60, 'Hz'),
      rows: NOTES.map(([name, beatsPer]) => ({ note: name, straight: qty(q * beatsPer, 'ms'), dotted: qty(q * beatsPer * 1.5, 'ms'), triplet: qty((q * beatsPer * 2) / 3, 'ms') })),
    },
    assumptions: ['One beat is a quarter note; a dotted note lasts 1.5 times as long and a triplet note 2/3 as long.'],
  };
}

export const ENGINES = {
  EVERYDAY: {
    qfDensityAltitude, qfAirPressure, qfCrosswind, qfAbsoluteHumidity, qfActivationEnergy, qfBeerLambert, qfAnnealing, qfAngleOfImpact,
    qfBitShift, qfChmod, qfBirthday, qfBcToAd, qfEaster, qfAbv, qfBrine, qfBaconCure, qfBakers, qfCoffeeRatio, qfAudiobook, qfBowling, qfEra, qfDunk, qfBpm,
  },
};
