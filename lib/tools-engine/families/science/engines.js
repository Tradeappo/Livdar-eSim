// Family science: engine functions (owned by its builder).
//
// School and workshop physics and chemistry: molar mass from a formula, the
// ideal gas law, density, kinetic energy, wavelength and frequency, Ohm's law,
// watt-hours and battery capacity, force and weight, one-rep max estimates,
// half-life decay, the speed of sound and an energy unit converter.
// Pure functions; every input is checked here. Constants are the exact SI
// values (CODATA 2018, SI Brochure 9th edition) and exact NIST SP 811 unit
// factors; atomic weights are the IUPAC 2021 abridged standard atomic weights.

import { EngineInputError, round } from '../../core.js';

// ---- Shared helpers ----------------------------------------------------------

const need = (v, field, { min = -Infinity, max = Infinity, exclusiveMin = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new EngineInputError('required', field);
  if (exclusiveMin ? v <= min : v < min) throw new EngineInputError('below_min', field);
  if (v > max) throw new EngineInputError('above_max', field);
  return v;
};
const pos = (v, field, max) => need(v, field, { min: 0, exclusiveMin: true, max });
const given = (v) => v !== undefined && v !== null && !(typeof v === 'string' && v.trim() === '');
const pick = (table, key, field) => {
  if (!Object.prototype.hasOwnProperty.call(table, key)) throw new EngineInputError('invalid_option', field);
  return table[key];
};

// Six significant digits: enough for every display, none that are noise.
export const snSig = (x, digits = 6) => (x === 0 || !Number.isFinite(x) ? x : Number(x.toPrecision(digits)));
// A result to be shown, to six significant digits, except below 100,000 when
// the last digit kept is a 5: the value may then lie halfway for the rounding
// on the page and be rounded up twice (163.1546 to 163.155, shown as 163.16),
// so it keeps 12 digits and the page rounds it once (163.15).
export const snOut = (x) => {
  const v = snSig(x);
  return Math.abs(x) < 1e5 && /5(e|$)/.test(String(v)) ? snSig(x, 12) : v;
};

// SI prefixes (BIPM SI Brochure, 9th edition, Table 7) from yotta to femto.
const PREFIXES = [[1e24, 'Y'], [1e21, 'Z'], [1e18, 'E'], [1e15, 'P'], [1e12, 'T'], [1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p'], [1e-15, 'f']];
// A value in an SI unit, shown with the prefix that keeps it between 1 and 1,000.
export function snScaled(x, unit) {
  const a = Math.abs(x);
  if (a === 0) return { n: 0, u: unit };
  let [p, s] = PREFIXES.find(([k]) => a >= k * (1 - 1e-12)) || PREFIXES[PREFIXES.length - 1];
  let n = snSig(x / p);
  if (Math.abs(n) >= 1000 && p < PREFIXES[0][0]) { const i = PREFIXES.findIndex(([k]) => k === p) - 1; [p, s] = PREFIXES[i]; n = snSig(x / p); }
  return { n: snOut(x / p), u: s + unit };
}

const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻' };
const nf = (opts) => new Intl.NumberFormat('en-GB', opts);
// Scientific notation as text, for numbers too large or too small to read.
export function snSci(x, digits = 4) {
  if (x === 0) return '0';
  let e = Math.floor(Math.log10(Math.abs(x)));
  let m = Number((x / 10 ** e).toPrecision(digits));
  if (Math.abs(m) >= 10) { m /= 10; e += 1; }
  const exp = String(e).split('').map((c) => SUP[c]).join('');
  return `${nf({ maximumFractionDigits: digits - 1 }).format(m)} × 10${exp}`;
}
// Plain digits when readable, scientific notation otherwise.
export function snNumText(x) {
  const a = Math.abs(x);
  if (a === 0) return '0';
  if (a >= 1e-4 && a < 1e12) return nf({ maximumSignificantDigits: 6 }).format(x);
  return snSci(x, 5);
}

// Exact constants (SI 2019, CODATA 2018).
export const SN_C = 299792458; // speed of light in vacuum, m/s
export const SN_H = 6.62607015e-34; // Planck constant, J s
export const SN_E = 1.602176634e-19; // elementary charge, C (1 eV in J)
export const SN_NA = 6.02214076e23; // Avogadro constant, 1/mol
export const SN_K = 1.380649e-23; // Boltzmann constant, J/K
export const SN_R = 8.314462618; // molar gas constant N_A x k, J/(mol K), to 10 digits
export const SN_G0 = 9.80665; // standard acceleration of gravity, m/s² (exact)

// Exact unit factors (NIST SP 811).
export const SN_LB = 0.45359237; // kg
export const SN_LBF = 4.4482216152605; // N
export const SN_FT = 0.3048; // m
export const SN_IN = 0.0254; // m
export const SN_FT3 = 0.028316846592; // m³
export const SN_IN3 = 0.000016387064; // m³
export const SN_GAL = 0.003785411784; // m³, US gallon
export const SN_PSI = SN_LBF / (SN_IN * SN_IN); // Pa
export const SN_ATM = 101325; // Pa
export const SN_CAL = 4.184; // J, thermochemical calorie
export const SN_BTU = 1055.05585262; // J, International Table Btu
export const SN_FTLBF = SN_FT * SN_LBF; // J

// Temperatures.
const ZERO_C = 273.15;
export function snToKelvin(v, unit, field) {
  const k = unit === 'k' ? v : unit === 'c' ? v + ZERO_C : unit === 'f' ? (v - 32) * (5 / 9) + ZERO_C : null;
  if (k === null) throw new EngineInputError('invalid_option', `${field}Unit`);
  if (!(k > 0)) throw new EngineInputError('below_absolute_zero', field);
  return k;
}
const kToC = (k) => k - ZERO_C;
const kToF = (k) => (k - ZERO_C) * 1.8 + 32;

// ---- 1. Molar mass of a chemical formula ---------------------------------------

// IUPAC 2021 abridged standard atomic weights (5 significant figures; Ar, Pb
// and the interval elements use their conventional abridged values). Elements
// with no stable isotope have no standard atomic weight: the mass number of a
// long lived isotope is used for them (marked noStandard).
export const SN_ELEMENTS = {
  H: [1.008, 'hydrogen'], He: [4.0026, 'helium'], Li: [6.94, 'lithium'], Be: [9.0122, 'beryllium'], B: [10.81, 'boron'],
  C: [12.011, 'carbon'], N: [14.007, 'nitrogen'], O: [15.999, 'oxygen'], F: [18.998, 'fluorine'], Ne: [20.18, 'neon'],
  Na: [22.99, 'sodium'], Mg: [24.305, 'magnesium'], Al: [26.982, 'aluminium'], Si: [28.085, 'silicon'], P: [30.974, 'phosphorus'],
  S: [32.06, 'sulfur'], Cl: [35.45, 'chlorine'], Ar: [39.95, 'argon'], K: [39.098, 'potassium'], Ca: [40.078, 'calcium'],
  Sc: [44.956, 'scandium'], Ti: [47.867, 'titanium'], V: [50.942, 'vanadium'], Cr: [51.996, 'chromium'], Mn: [54.938, 'manganese'],
  Fe: [55.845, 'iron'], Co: [58.933, 'cobalt'], Ni: [58.693, 'nickel'], Cu: [63.546, 'copper'], Zn: [65.38, 'zinc'],
  Ga: [69.723, 'gallium'], Ge: [72.63, 'germanium'], As: [74.922, 'arsenic'], Se: [78.971, 'selenium'], Br: [79.904, 'bromine'],
  Kr: [83.798, 'krypton'], Rb: [85.468, 'rubidium'], Sr: [87.62, 'strontium'], Y: [88.906, 'yttrium'], Zr: [91.224, 'zirconium'],
  Nb: [92.906, 'niobium'], Mo: [95.95, 'molybdenum'], Tc: [97, 'technetium', true], Ru: [101.07, 'ruthenium'], Rh: [102.91, 'rhodium'],
  Pd: [106.42, 'palladium'], Ag: [107.87, 'silver'], Cd: [112.41, 'cadmium'], In: [114.82, 'indium'], Sn: [118.71, 'tin'],
  Sb: [121.76, 'antimony'], Te: [127.6, 'tellurium'], I: [126.9, 'iodine'], Xe: [131.29, 'xenon'], Cs: [132.91, 'caesium'],
  Ba: [137.33, 'barium'], La: [138.91, 'lanthanum'], Ce: [140.12, 'cerium'], Pr: [140.91, 'praseodymium'], Nd: [144.24, 'neodymium'],
  Pm: [145, 'promethium', true], Sm: [150.36, 'samarium'], Eu: [151.96, 'europium'], Gd: [157.25, 'gadolinium'], Tb: [158.93, 'terbium'],
  Dy: [162.5, 'dysprosium'], Ho: [164.93, 'holmium'], Er: [167.26, 'erbium'], Tm: [168.93, 'thulium'], Yb: [173.05, 'ytterbium'],
  Lu: [174.97, 'lutetium'], Hf: [178.49, 'hafnium'], Ta: [180.95, 'tantalum'], W: [183.84, 'tungsten'], Re: [186.21, 'rhenium'],
  Os: [190.23, 'osmium'], Ir: [192.22, 'iridium'], Pt: [195.08, 'platinum'], Au: [196.97, 'gold'], Hg: [200.59, 'mercury'],
  Tl: [204.38, 'thallium'], Pb: [207.2, 'lead'], Bi: [208.98, 'bismuth'], Po: [209, 'polonium', true], At: [210, 'astatine', true],
  Rn: [222, 'radon', true], Fr: [223, 'francium', true], Ra: [226, 'radium', true], Ac: [227, 'actinium', true], Th: [232.04, 'thorium'],
  Pa: [231.04, 'protactinium'], U: [238.03, 'uranium'], Np: [237, 'neptunium', true], Pu: [244, 'plutonium', true],
};
export const SN_FORMULA_MAX = 80;
const MAX_COUNT = 9999;

function addTo(map, sym, n) { map.set(sym, (map.get(sym) || 0) + n); }

// Parses Ca(OH)2, K4[Fe(CN)6] or CuSO4*5H2O (hydrate dot written as *, · or .)
// into element counts in order of first appearance.
export function snParseFormula(src) {
  const s = String(src ?? '').replace(/\s+/g, '');
  if (!s) throw new EngineInputError('required', 'formula');
  if (s.length > SN_FORMULA_MAX) throw new EngineInputError('too_long', 'formula');
  const bad = () => new EngineInputError('invalid_formula', 'formula');
  const total = new Map();
  for (const part of s.split(/[*·•.]/)) {
    if (!part) throw bad();
    let i = 0;
    const num = () => {
      const m = /^\d+/.exec(part.slice(i));
      if (!m) return 1;
      i += m[0].length;
      const n = Number(m[0]);
      if (n < 1 || n > MAX_COUNT) throw bad();
      return n;
    };
    const coef = num();
    const seq = (closer) => {
      const map = new Map();
      while (i < part.length) {
        const c = part[i];
        if (c === '(' || c === '[') {
          i += 1;
          const inner = seq(c === '(' ? ')' : ']');
          if (inner.size === 0) throw bad();
          const n = num();
          for (const [k, v] of inner) addTo(map, k, v * n);
        } else if (c === ')' || c === ']') {
          if (c !== closer) throw bad();
          i += 1;
          return map;
        } else if (/[A-Z]/.test(c)) {
          let sym = c;
          i += 1;
          if (i < part.length && /[a-z]/.test(part[i])) { sym += part[i]; i += 1; }
          if (!SN_ELEMENTS[sym]) throw new EngineInputError('unknown_element', 'formula');
          addTo(map, sym, num());
        } else throw bad();
      }
      if (closer) throw bad();
      return map;
    };
    const counts = seq(null);
    if (counts.size === 0) throw bad();
    for (const [k, v] of counts) addTo(total, k, v * coef);
  }
  return total;
}

export const SN_AMOUNT_UNITS = { g: 1, mg: 1e-3, kg: 1000, mol: null, mmol: null };

export function snMolarMass({ formula, amount, amountUnit = 'g' }) {
  const counts = snParseFormula(formula);
  if (!Object.prototype.hasOwnProperty.call(SN_AMOUNT_UNITS, amountUnit)) throw new EngineInputError('invalid_option', 'amountUnit');
  let M = 0;
  let atoms = 0;
  let noStandard = false;
  for (const [sym, n] of counts) { M += SN_ELEMENTS[sym][0] * n; atoms += n; if (SN_ELEMENTS[sym][2]) noStandard = true; }
  const rows = [...counts].map(([sym, n]) => {
    const [w, name, ns] = SN_ELEMENTS[sym];
    return { symbol: sym, name: ns ? `${name} (no standard weight)` : name, count: n, weight: w, mass: round(w * n, 4), share: round(((w * n) / M) * 100, 2) };
  });
  let grams = null;
  let moles = null;
  if (given(amount)) {
    const a = pos(amount, 'amount', 1e9);
    if (amountUnit === 'mol' || amountUnit === 'mmol') { moles = amountUnit === 'mol' ? a : a / 1000; grams = moles * M; } else { grams = a * SN_AMOUNT_UNITS[amountUnit]; moles = grams / M; }
  }
  return {
    values: {
      molarMass: { n: round(M, 3), u: 'g/mol' },
      kgPerMol: { n: snSig(M / 1000), u: 'kg/mol' },
      daltons: { n: round(M, 3), u: 'Da' },
      atoms, elements: counts.size,
      grams: grams === null ? null : { n: snSig(grams), u: 'g' },
      moles: moles === null ? null : { n: snSig(moles), u: 'mol' },
      particles: moles === null ? null : snSci(moles * SN_NA, 4),
      noStandard,
      rows,
    },
    assumptions: [
      'Atomic weights are the IUPAC 2021 abridged standard atomic weights.',
      'The formula is read as written: counts after a symbol or a closing bracket multiply it, and a leading number multiplies a hydrate part.',
    ],
  };
}

// ---- 2. Ideal gas law ------------------------------------------------------------

export const SN_P_UNITS = { kpa: [1000, 'kPa'], pa: [1, 'Pa'], bar: [1e5, 'bar'], atm: [SN_ATM, 'atm'], psi: [SN_PSI, 'psi'] };
export const SN_V_UNITS = { l: [1e-3, 'L'], ml: [1e-6, 'mL'], m3: [1, 'm³'], ft3: [SN_FT3, 'ft³'] };
const T_LABEL = { k: 'K', c: '°C', f: '°F' };
const fromKelvin = (k, unit) => (unit === 'k' ? k : unit === 'c' ? kToC(k) : kToF(k));

export function snIdealGas({ solve = 'v', pressure, pUnit = 'kpa', volume, vUnit = 'l', moles, temperature, tUnit = 'c', molarMass }) {
  const [pk, pu] = pick(SN_P_UNITS, pUnit, 'pUnit');
  const [vk, vu] = pick(SN_V_UNITS, vUnit, 'vUnit');
  if (!T_LABEL[tUnit]) throw new EngineInputError('invalid_option', 'tUnit');
  if (!['p', 'v', 'n', 't'].includes(solve)) throw new EngineInputError('invalid_option', 'solve');
  let p = solve === 'p' ? null : pos(pressure, 'pressure', 1e9) * pk; // Pa
  let v = solve === 'v' ? null : pos(volume, 'volume', 1e9) * vk; // m³
  let n = solve === 'n' ? null : pos(moles, 'moles', 1e9); // mol
  let t = solve === 't' ? null : snToKelvin(need(temperature, 'temperature', { min: -500, max: 1e5 }), tUnit, 'temperature'); // K
  if (solve === 'p') p = (n * SN_R * t) / v;
  else if (solve === 'v') v = (n * SN_R * t) / p;
  else if (solve === 'n') n = (p * v) / (SN_R * t);
  else t = (p * v) / (n * SN_R);
  const M = given(molarMass) ? pos(molarMass, 'molarMass', 1e6) : null;
  const head = {
    p: { n: snSig(p / pk), u: pu },
    v: { n: snSig(v / vk), u: vu },
    n: { n: snSig(n), u: 'mol' },
    t: { n: round(fromKelvin(t, tUnit), 2), u: T_LABEL[tUnit] },
  }[solve];
  const row = (what, value, si) => ({ what, value, si, solved: what === solve ? 'solved' : 'given' });
  return {
    values: {
      result: head,
      kpa: { n: snSig(p / 1000), u: 'kPa' }, atm: { n: snSig(p / SN_ATM), u: 'atm' }, psi: { n: snSig(p / SN_PSI), u: 'psi' },
      litres: { n: snSig(v * 1000), u: 'L' }, m3: { n: snSig(v), u: 'm³' },
      mol: { n: snSig(n), u: 'mol' },
      kelvin: { n: round(t, 2), u: 'K' }, celsius: { n: round(kToC(t), 2), u: '°C' },
      mass: M === null ? null : { n: snSig(n * M), u: 'g' },
      density: M === null ? null : { n: snSig((p * M) / (SN_R * t) / 1000), u: 'kg/m³' },
      molarVolume: { n: snSig((v / n) * 1000), u: 'L/mol' },
      rows: [
        row('p', { n: snSig(p / pk), u: pu }, { n: snSig(p), u: 'Pa' }),
        row('v', { n: snSig(v / vk), u: vu }, { n: snSig(v), u: 'm³' }),
        row('n', { n: snSig(n), u: 'mol' }, { n: snSig(n), u: 'mol' }),
        row('t', { n: round(fromKelvin(t, tUnit), 2), u: T_LABEL[tUnit] }, { n: round(t, 2), u: 'K' }),
      ],
    },
    assumptions: [
      'The gas is treated as ideal: PV = nRT with R = 8.314462618 J/(mol K).',
      'Pressure is absolute pressure, not gauge pressure.',
    ],
  };
}

// ---- 3. Density, mass and volume -----------------------------------------------

export const SN_MASS_UNITS = { g: [1e-3, 'g'], kg: [1, 'kg'], lb: [SN_LB, 'lb'], oz: [SN_LB / 16, 'oz'] };
export const SN_VOL_UNITS = { cm3: [1e-6, 'cm³'], l: [1e-3, 'L'], m3: [1, 'm³'], in3: [SN_IN3, 'in³'], ft3: [SN_FT3, 'ft³'], gal: [SN_GAL, 'US gal'] };
export const SN_DENS_UNITS = { gcm3: [1000, 'g/cm³'], kgm3: [1, 'kg/m³'], lbft3: [SN_LB / SN_FT3, 'lb/ft³'], lbin3: [SN_LB / SN_IN3, 'lb/in³'], lbgal: [SN_LB / SN_GAL, 'lb/US gal'] };
export const SN_WATER = 1000; // kg/m³, the round reference value for water

export function snDensity({ solve = 'density', mass, massUnit = 'g', volume, volUnit = 'cm3', density, densUnit = 'gcm3' }) {
  const [mk, mu] = pick(SN_MASS_UNITS, massUnit, 'massUnit');
  const [vk, vu] = pick(SN_VOL_UNITS, volUnit, 'volUnit');
  const [dk, du] = pick(SN_DENS_UNITS, densUnit, 'densUnit');
  let m; let v; let d;
  if (solve === 'density') { m = pos(mass, 'mass', 1e9) * mk; v = pos(volume, 'volume', 1e9) * vk; d = m / v; }
  else if (solve === 'mass') { d = pos(density, 'density', 1e6) * dk; v = pos(volume, 'volume', 1e9) * vk; m = d * v; }
  else if (solve === 'volume') { d = pos(density, 'density', 1e6) * dk; m = pos(mass, 'mass', 1e9) * mk; v = m / d; }
  else throw new EngineInputError('invalid_option', 'solve');
  const sg = d / SN_WATER;
  const result = { density: { n: snSig(d / dk), u: du }, mass: { n: snSig(m / mk), u: mu }, volume: { n: snSig(v / vk), u: vu } }[solve];
  return {
    values: {
      result,
      kgm3: { n: snSig(d), u: 'kg/m³' }, gcm3: { n: snSig(d / 1000), u: 'g/cm³' }, lbft3: { n: snSig(d / (SN_LB / SN_FT3)), u: 'lb/ft³' },
      kg: { n: snSig(m), u: 'kg' }, lb: { n: snSig(m / SN_LB), u: 'lb' },
      litres: { n: snSig(v * 1000), u: 'L' }, ft3: { n: snSig(v / SN_FT3), u: 'ft³' },
      sg: round(sg, 4),
      water: Math.abs(sg - 1) < 1e-9 ? 'same' : sg < 1 ? 'floats' : 'sinks',
      rows: Object.entries(SN_DENS_UNITS).map(([key, [k, u]]) => ({ unit: key, value: { n: snSig(d / k), u } })),
    },
    assumptions: [
      'Density is mass divided by volume, at the temperature at which both were measured.',
      'The comparison with water uses 1,000 kg/m³; water is slightly less dense at room temperature.',
    ],
  };
}

// ---- 4. Kinetic energy --------------------------------------------------------------

export const SN_E_UNITS = { j: [1, 'J'], kj: [1e3, 'kJ'], wh: [3600, 'Wh'], kwh: [3.6e6, 'kWh'], cal: [SN_CAL, 'cal'], kcal: [SN_CAL * 1000, 'kcal'] };
export const SN_KE_MASS = { kg: [1, 'kg'], lb: [SN_LB, 'lb'], t: [1000, 't'] };
export const SN_SPEED_UNITS = { ms: [1, 'm/s'], kmh: [1 / 3.6, 'km/h'], mph: [1609.344 / 3600, 'mph'], fts: [SN_FT, 'ft/s'], kn: [1852 / 3600, 'kn'] };

export function snKineticEnergy({ solve = 'energy', energy, eUnit = 'kj', mass, mUnit = 'kg', speed, vUnit = 'kmh' }) {
  const [ek, eu] = pick(SN_E_UNITS, eUnit, 'eUnit');
  const [mk, mu] = pick(SN_KE_MASS, mUnit, 'mUnit');
  const [vk, vu] = pick(SN_SPEED_UNITS, vUnit, 'vUnit');
  let E; let m; let v;
  if (solve === 'energy') { m = pos(mass, 'mass', 1e9) * mk; v = pos(speed, 'speed', 1e6) * vk; E = 0.5 * m * v * v; }
  else if (solve === 'mass') { E = pos(energy, 'energy', 1e12) * ek; v = pos(speed, 'speed', 1e6) * vk; m = (2 * E) / (v * v); }
  else if (solve === 'speed') { E = pos(energy, 'energy', 1e12) * ek; m = pos(mass, 'mass', 1e9) * mk; v = Math.sqrt((2 * E) / m); }
  else throw new EngineInputError('invalid_option', 'solve');
  const result = { energy: { n: snSig(E / ek), u: eu }, mass: { n: snSig(m / mk), u: mu }, speed: { n: snSig(v / vk), u: vu } }[solve];
  return {
    values: {
      result,
      joules: snScaled(E, 'J'), kwh: { n: snSig(E / 3.6e6), u: 'kWh' }, kcal: { n: snSig(E / (SN_CAL * 1000)), u: 'kcal' },
      kg: { n: snSig(m), u: 'kg' }, ms: { n: snSig(v), u: 'm/s' }, kmh: { n: snSig(v * 3.6), u: 'km/h' }, mph: { n: snSig(v / (1609.344 / 3600)), u: 'mph' },
      momentum: { n: snSig(m * v), u: 'kg m/s' },
      dropHeight: { n: snSig((v * v) / (2 * SN_G0)), u: 'm' },
      rows: [0.5, 1, 1.5, 2, 3].map((x) => ({ factor: `${x} x`, speed: { n: snSig((v * x) / vk), u: vu }, energy: snScaled(E * x * x, 'J'), ratio: round(x * x, 2) })),
    },
    assumptions: [
      'Kinetic energy of a moving body that does not rotate: KE = 1/2 m v².',
      'Speeds far below the speed of light, so the classical formula applies.',
    ],
  };
}

// ---- 5. Wavelength, frequency and photon energy ------------------------------------

export const SN_WAVE_UNITS = {
  nm: ['wavelength', 1e-9, 'nm'], um: ['wavelength', 1e-6, 'µm'], mm: ['wavelength', 1e-3, 'mm'], cm: ['wavelength', 1e-2, 'cm'], m: ['wavelength', 1, 'm'], km: ['wavelength', 1e3, 'km'],
  hz: ['frequency', 1, 'Hz'], khz: ['frequency', 1e3, 'kHz'], mhz: ['frequency', 1e6, 'MHz'], ghz: ['frequency', 1e9, 'GHz'], thz: ['frequency', 1e12, 'THz'],
  ev: ['energy', SN_E, 'eV'],
};
// Speed of sound in dry air at 20 °C (ideal gas formula of the speed of sound
// calculator) and the commonly quoted value for fresh water at 20 °C.
export const SN_SOUND_WATER = 1482;

// Conventional band limits by vacuum wavelength (sources differ slightly).
function lightBand(lambda) {
  if (lambda < 1e-11) return 'gamma';
  if (lambda < 1e-8) return 'xray';
  if (lambda < 380e-9) return 'uv';
  if (lambda <= 750e-9) return 'visible';
  if (lambda <= 1e-3) return 'infrared';
  if (lambda <= 1) return 'microwave';
  return 'radio';
}
function soundBand(f) {
  if (f < 20) return 'infrasound';
  if (f <= 20000) return 'audible';
  return 'ultrasound';
}

export function snWave({ medium = 'light', value, unit = 'nm', speed }) {
  const [kind, k] = pick(SN_WAVE_UNITS, unit, 'unit');
  let c;
  if (medium === 'light') c = SN_C;
  else if (medium === 'air') c = snSoundInAir(293.15);
  else if (medium === 'water') c = SN_SOUND_WATER;
  else if (medium === 'custom') c = pos(speed, 'speed', 1e9);
  else throw new EngineInputError('invalid_option', 'medium');
  const x = pos(value, 'value', 1e12) * k;
  if (kind === 'energy' && medium !== 'light') throw new EngineInputError('invalid_option', 'unit');
  let lambda; let f;
  if (kind === 'wavelength') { lambda = x; f = c / lambda; }
  else if (kind === 'frequency') { f = x; lambda = c / f; }
  else { f = x / SN_H; lambda = c / f; }
  const light = medium === 'light';
  const eJ = SN_H * f;
  return {
    values: {
      result: kind === 'wavelength' ? snScaled(f, 'Hz') : snScaled(lambda, 'm'),
      wavelength: snScaled(lambda, 'm'),
      frequency: snScaled(f, 'Hz'),
      period: snScaled(1 / f, 's'),
      speed: { n: round(c, 2), u: 'm/s' },
      photonEv: light ? snScaled(eJ / SN_E, 'eV') : null,
      photonJ: light ? `${snSci(eJ, 4)} J` : null,
      kjPerMol: light ? { n: snSig((eJ * SN_NA) / 1000), u: 'kJ/mol' } : null,
      wavenumber: { n: snSig(1 / (lambda * 100)), u: 'cm⁻¹' },
      band: light ? lightBand(lambda) : medium === 'custom' ? null : soundBand(f),
      rows: [
        { what: 'wavelength', value: snScaled(lambda, 'm') },
        { what: 'frequency', value: snScaled(f, 'Hz') },
        { what: 'period', value: snScaled(1 / f, 's') },
        ...(light ? [{ what: 'photonEv', value: snScaled(eJ / SN_E, 'eV') }] : []),
      ],
    },
    assumptions: [
      'Wavelength x frequency = wave speed; light uses the speed of light in vacuum.',
      'Photon energy = Planck constant x frequency, with the exact SI values of h and e.',
    ],
  };
}

// ---- 6. Ohm's law ---------------------------------------------------------------------

export const SN_VOLT_UNITS = { v: 1, mv: 1e-3, kv: 1e3 };
export const SN_AMP_UNITS = { a: 1, ma: 1e-3 };
export const SN_OHM_UNITS = { ohm: 1, kohm: 1e3, mohm: 1e6 };
export const SN_WATT_UNITS = { w: 1, mw: 1e-3, kw: 1e3 };
const OHM_PAIRS = ['vr', 'vi', 'ir', 'vp', 'ip', 'rp'];
const GIVEN = 'Entered';

export function snOhmsLaw({ known = 'vr', voltage, voltUnit = 'v', current, ampUnit = 'a', resistance, ohmUnit = 'ohm', power, wattUnit = 'w' }) {
  if (!OHM_PAIRS.includes(known)) throw new EngineInputError('invalid_option', 'known');
  const has = (c) => known.includes(c);
  const V = has('v') ? pos(voltage, 'voltage', 1e9) * pick(SN_VOLT_UNITS, voltUnit, 'voltUnit') : null;
  const I = has('i') ? pos(current, 'current', 1e9) * pick(SN_AMP_UNITS, ampUnit, 'ampUnit') : null;
  const R = has('r') ? pos(resistance, 'resistance', 1e9) * pick(SN_OHM_UNITS, ohmUnit, 'ohmUnit') : null;
  const P = has('p') ? pos(power, 'power', 1e9) * pick(SN_WATT_UNITS, wattUnit, 'wattUnit') : null;
  let v; let i; let r; let p;
  switch (known) {
    case 'vr': v = V; r = R; i = v / r; p = (v * v) / r; break;
    case 'vi': v = V; i = I; r = v / i; p = v * i; break;
    case 'ir': i = I; r = R; v = i * r; p = i * i * r; break;
    case 'vp': v = V; p = P; i = p / v; r = (v * v) / p; break;
    case 'ip': i = I; p = P; v = p / i; r = p / (i * i); break;
    default: r = R; p = P; i = Math.sqrt(p / r); v = Math.sqrt(p * r);
  }
  const FORMULA = {
    v: { vi: GIVEN, vr: GIVEN, vp: GIVEN, ir: 'V = I x R', ip: 'V = P / I', rp: 'V = √(P x R)' },
    i: { vi: GIVEN, ir: GIVEN, ip: GIVEN, vr: 'I = V / R', vp: 'I = P / V', rp: 'I = √(P / R)' },
    r: { vr: GIVEN, ir: GIVEN, rp: GIVEN, vi: 'R = V / I', vp: 'R = V² / P', ip: 'R = P / I²' },
    p: { vp: GIVEN, ip: GIVEN, rp: GIVEN, vi: 'P = V x I', vr: 'P = V² / R', ir: 'P = I² x R' },
  };
  const V_ = snScaled(v, 'V'); const I_ = snScaled(i, 'A'); const R_ = snScaled(r, 'Ω'); const P_ = snScaled(p, 'W');
  return {
    values: {
      result: { vr: I_, vi: R_, ir: V_, vp: I_, ip: V_, rp: I_ }[known],
      voltage: V_, current: I_, resistance: R_, power: P_,
      wattHoursPerHour: { n: snSig(p), u: 'Wh' },
      rows: [
        { what: 'v', value: V_, how: FORMULA.v[known] },
        { what: 'i', value: I_, how: FORMULA.i[known] },
        { what: 'r', value: R_, how: FORMULA.r[known] },
        { what: 'p', value: P_, how: FORMULA.p[known] },
      ],
    },
    assumptions: [
      'A resistive load in a direct current circuit: V = I x R and P = V x I.',
      'For alternating current the values are RMS values and the load is assumed purely resistive.',
    ],
  };
}

// ---- 7. Watt-hours, mAh and battery runtime -----------------------------------------

export function snWattHours({ mode = 'energy', power, hours, mah, wh, volts, efficiency = 100, price }) {
  if (!['energy', 'toWh', 'toMah', 'runtime'].includes(mode)) throw new EngineInputError('invalid_option', 'mode');
  const V = pos(volts, 'volts', 1000);
  let energyWh; let runtimeH = null; let headline;
  if (mode === 'energy') {
    const W = pos(power, 'power', 1e6);
    const h = pos(hours, 'hours', 1e5);
    energyWh = W * h;
    headline = energyWh >= 1000 ? { n: snSig(energyWh / 1000), u: 'kWh' } : { n: snSig(energyWh), u: 'Wh' };
  } else if (mode === 'toWh') {
    energyWh = (pos(mah, 'mah', 1e7) * V) / 1000;
    headline = { n: snSig(energyWh), u: 'Wh' };
  } else if (mode === 'toMah') {
    energyWh = pos(wh, 'wh', 1e7);
    headline = { n: snSig((energyWh * 1000) / V), u: 'mAh' };
  } else {
    energyWh = pos(wh, 'wh', 1e7);
    const W = pos(power, 'power', 1e6);
    const eff = need(efficiency, 'efficiency', { min: 1, max: 100 }) / 100;
    runtimeH = (energyWh * eff) / W;
    headline = { n: snSig(runtimeH), u: 'h' };
  }
  const cost = given(price) ? round((energyWh / 1000) * need(price, 'price', { min: 0, max: 1e5 }), 4) : null;
  return {
    values: {
      result: headline,
      wh: { n: snSig(energyWh), u: 'Wh' },
      kwh: { n: snSig(energyWh / 1000), u: 'kWh' },
      mah: mode === 'energy' ? null : { n: snSig((energyWh * 1000) / V), u: 'mAh' },
      ah: mode === 'energy' ? null : { n: snSig(energyWh / V), u: 'Ah' },
      joules: snScaled(energyWh * 3600, 'J'),
      runtime: runtimeH === null ? null : Math.round(runtimeH * 60),
      cost,
      rows: [3.7, 5, 12, 24, 48].map((x) => ({ volts: { n: x, u: 'V' }, mah: { n: snSig((energyWh * 1000) / x), u: 'mAh' } })),
    },
    assumptions: [
      'Wh = W x h, Wh = mAh x V / 1,000 and runtime = Wh x efficiency / W.',
      'The battery voltage is taken as constant at its nominal value.',
    ],
  };
}

// ---- 8. Force, weight and g-force -------------------------------------------------------

export const SN_F_UNITS = { n: [1, 'N'], kn: [1000, 'kN'], lbf: [SN_LBF, 'lbf'], kgf: [SN_G0, 'kgf'] };
export const SN_A_UNITS = { ms2: [1, 'm/s²'], fts2: [SN_FT, 'ft/s²'], g: [SN_G0, 'g'], kmhs: [1 / 3.6, 'km/h per s'] };
export const SN_F_MASS = { kg: [1, 'kg'], g: [1e-3, 'g'], lb: [SN_LB, 'lb'], t: [1000, 't'] };
// Surface gravity in m/s²: Earth is the standard value g0 (exact, CGPM 1901);
// the others are the NASA Planetary Fact Sheet values (one decimal).
export const SN_BODIES = { earth: SN_G0, moon: 1.6, mercury: 3.7, venus: 8.9, mars: 3.7, jupiter: 23.1, saturn: 9, uranus: 8.7, neptune: 11, pluto: 0.6 };

export function snForce({ mode = 'force', force, fUnit = 'n', mass, mUnit = 'kg', accel, aUnit = 'ms2', body = 'earth' }) {
  const [fk, fu] = pick(SN_F_UNITS, fUnit, 'fUnit');
  const [mk, mu] = pick(SN_F_MASS, mUnit, 'mUnit');
  const [ak, au] = pick(SN_A_UNITS, aUnit, 'aUnit');
  const gb = pick(SN_BODIES, body, 'body');
  let F = null; let m = null; let a = null; let result;
  if (mode === 'force') { m = pos(mass, 'mass', 1e9) * mk; a = pos(accel, 'accel', 1e6) * ak; F = m * a; result = { n: snSig(F / fk), u: fu }; }
  else if (mode === 'mass') { F = pos(force, 'force', 1e10) * fk; a = pos(accel, 'accel', 1e6) * ak; m = F / a; result = { n: snSig(m / mk), u: mu }; }
  else if (mode === 'accel') { F = pos(force, 'force', 1e10) * fk; m = pos(mass, 'mass', 1e9) * mk; a = F / m; result = { n: snSig(a / ak), u: au }; }
  else if (mode === 'weight') { m = pos(mass, 'mass', 1e9) * mk; a = gb; F = m * a; result = { n: snSig(F / fk), u: fu }; }
  else if (mode === 'gforce') { a = pos(accel, 'accel', 1e6) * ak; result = { n: snSig(a / SN_G0), u: 'g' }; }
  else throw new EngineInputError('invalid_option', 'mode');
  return {
    values: {
      result,
      newtons: F === null ? null : snScaled(F, 'N'),
      lbf: F === null ? null : { n: snSig(F / SN_LBF), u: 'lbf' },
      kgf: F === null ? null : { n: snSig(F / SN_G0), u: 'kgf' },
      kg: m === null ? null : { n: snSig(m), u: 'kg' },
      ms2: { n: snSig(a), u: 'm/s²' },
      gforce: { n: snSig(a / SN_G0), u: 'g' },
      rows: Object.entries(SN_BODIES).map(([b, g]) => ({
        body: b, gravity: { n: g, u: 'm/s²' }, ratio: round(g / SN_G0, 3),
        newtons: m === null ? null : { n: snSig(m * g), u: 'N' },
        lbf: m === null ? null : { n: snSig((m * g) / SN_LBF), u: 'lbf' },
        scale: m === null ? null : { n: snSig((m * g) / SN_G0), u: 'kg' },
      })),
    },
    assumptions: [
      'Newton\'s second law F = m x a for a constant mass; weight = mass x the surface gravity of the body.',
      'A bathroom scale reading is the weight divided by standard gravity, 9.80665 m/s².',
    ],
  };
}

// ---- 9. One-rep max ---------------------------------------------------------------------

export const SN_1RM_MAX_REPS = 15;
const snEpley = (w, r) => (r === 1 ? w : w * (1 + r / 30));
const snBrzycki = (w, r) => (w * 36) / (37 - r);
const snLombardi = (w, r) => w * r ** 0.1;

export function snOneRepMax({ weight, unit = 'kg', reps, roundTo = '0' }) {
  if (!['kg', 'lb'].includes(unit)) throw new EngineInputError('invalid_option', 'unit');
  const step = pick({ 0: 0, 0.5: 0.5, 1: 1, 2.5: 2.5, 5: 5 }, roundTo, 'roundTo');
  const w = pos(weight, 'weight', 2000);
  const r = need(reps, 'reps', { min: 1, max: SN_1RM_MAX_REPS });
  if (!Number.isInteger(r)) throw new EngineInputError('not_an_integer', 'reps');
  const e = snEpley(w, r); const b = snBrzycki(w, r); const l = snLombardi(w, r);
  const avg = (e + b + l) / 3;
  const load = (x) => (step ? Math.round(round(x / step, 9)) * step : round(x, 1));
  return {
    values: {
      oneRm: { n: round(avg, 1), u: unit },
      epley: { n: round(e, 1), u: unit }, brzycki: { n: round(b, 1), u: unit }, lombardi: { n: round(l, 1), u: unit },
      spread: { n: round(Math.max(e, b, l) - Math.min(e, b, l), 1), u: unit },
      rows: [100, 95, 90, 85, 80, 75, 70, 65, 60, 55, 50].map((pct) => ({
        pct, load: { n: load((avg * pct) / 100), u: unit },
        reps: pct === 100 ? 1 : Math.round(round(30 * (100 / pct - 1), 9)),
      })),
    },
    assumptions: [
      'Three published prediction formulas (Epley, Brzycki, Lombardi) are averaged.',
      'Repetitions to percentages follow the Epley formula solved for the repetitions.',
    ],
  };
}

// ---- 10. Half-life and exponential decay ------------------------------------------------

export const SN_TIME_UNITS = { s: 's', min: 'min', h: 'h', d: 'days', y: 'years' };

export function snHalfLife({ solve = 'remaining', initial, remaining, elapsed, halfLife, timeUnit = 'y' }) {
  const tu = pick(SN_TIME_UNITS, timeUnit, 'timeUnit');
  let N0 = null; let N = null; let t = null; let T = null;
  if (solve === 'remaining') { N0 = pos(initial, 'initial', 1e15); t = need(elapsed, 'elapsed', { min: 0, max: 1e12 }); T = pos(halfLife, 'halfLife', 1e12); N = N0 * 0.5 ** (t / T); }
  else if (solve === 'initial') { N = pos(remaining, 'remaining', 1e15); t = need(elapsed, 'elapsed', { min: 0, max: 1e12 }); T = pos(halfLife, 'halfLife', 1e12); N0 = N * 2 ** (t / T); if (!Number.isFinite(N0) || N0 > 1e300) throw new EngineInputError('above_max', 'elapsed'); }
  else if (solve === 'time') {
    N0 = pos(initial, 'initial', 1e15); N = pos(remaining, 'remaining', 1e15); T = pos(halfLife, 'halfLife', 1e12);
    if (N > N0) throw new EngineInputError('above_max', 'remaining');
    t = (T * Math.log(N0 / N)) / Math.LN2;
  } else if (solve === 'halfLife') {
    N0 = pos(initial, 'initial', 1e15); N = pos(remaining, 'remaining', 1e15); t = pos(elapsed, 'elapsed', 1e12);
    if (N >= N0) throw new EngineInputError('above_max', 'remaining');
    T = (t * Math.LN2) / Math.log(N0 / N);
  } else throw new EngineInputError('invalid_option', 'solve');
  const result = { remaining: { n: snSig(N), u: '' }, initial: { n: snSig(N0), u: '' }, time: { n: snSig(t), u: tu }, halfLife: { n: snSig(T), u: tu } }[solve];
  return {
    values: {
      result,
      fraction: snSig((N / N0) * 100),
      decayed: snSig((1 - N / N0) * 100),
      halfLives: snSig(t / T),
      lambda: { n: snSig(Math.LN2 / T), u: `per ${tu === 'days' ? 'day' : tu === 'years' ? 'year' : tu}` },
      meanLife: { n: snSig(T / Math.LN2), u: tu },
      rows: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((k) => ({ k, time: { n: snSig(k * T), u: tu }, left: { n: snSig(N0 * 0.5 ** k), u: '' }, pct: round(100 * 0.5 ** k, 4) })),
    },
    assumptions: [
      'Exponential decay: N = N0 x (1/2)^(t / T), with a constant half-life T.',
      'The quantity can be in any unit (grams, atoms, becquerels, percent); the result is in the same unit.',
    ],
  };
}

// ---- 11. Speed of sound and lightning distance -------------------------------------------

// Dry air as an ideal gas: c = √(γ R T / M), γ = 1.4, M = 28.9644 g/mol (US
// Standard Atmosphere 1976).
export const SN_AIR_GAMMA = 1.4;
export const SN_AIR_M = 0.0289644; // kg/mol
export function snSoundInAir(kelvin) { return Math.sqrt((SN_AIR_GAMMA * SN_R * kelvin) / SN_AIR_M); }
// Commonly quoted reference values (m/s): fresh water at 20 °C and
// longitudinal waves in mild steel (both vary with the material and temperature).
export const SN_SOUND_REF = { water: 1482, steel: 5960 };

export function snSpeedOfSound({ temperature, tUnit = 'c', delay }) {
  if (!['c', 'f'].includes(tUnit)) throw new EngineInputError('invalid_option', 'tUnit');
  const tk = snToKelvin(need(temperature, 'temperature', { min: -100, max: 200 }), tUnit, 'temperature');
  const c = snSoundInAir(tk);
  let km = null;
  if (given(delay)) km = (need(delay, 'delay', { min: 0, max: 300 }) * c) / 1000;
  const row = (what, v) => ({ what, ms: { n: round(v, 1), u: 'm/s' }, fts: { n: round(v / SN_FT, 1), u: 'ft/s' }, perKm: { n: round(1000 / v, 4), u: 's' } });
  return {
    values: {
      ms: { n: round(c, 2), u: 'm/s' },
      kmh: { n: round(c * 3.6, 1), u: 'km/h' },
      mph: { n: round(c / (1609.344 / 3600), 1), u: 'mph' },
      fts: { n: round(c / SN_FT, 1), u: 'ft/s' },
      mach1: { n: round(c / (1852 / 3600), 1), u: 'kn' },
      secPerKm: { n: round(1000 / c, 3), u: 's' },
      secPerMile: { n: round(1609.344 / c, 3), u: 's' },
      distanceKm: km === null ? null : { n: round(km, 2), u: 'km' },
      distanceMi: km === null ? null : { n: round((km * 1000) / 1609.344, 2), u: 'mi' },
      rows: [row('air', c), ...Object.entries(SN_SOUND_REF).map(([k, v]) => row(k, v))],
    },
    assumptions: [
      'Dry air treated as an ideal gas; humidity raises the speed slightly.',
      'Light from the flash arrives practically at once, so the thunder delay times the speed of sound gives the distance.',
    ],
  };
}

// ---- 12. Energy unit converter ------------------------------------------------------------

export const SN_ENERGY = {
  j: [1, 'J'], kj: [1e3, 'kJ'], mj: [1e6, 'MJ'], cal: [SN_CAL, 'cal'], kcal: [SN_CAL * 1000, 'kcal'],
  wh: [3600, 'Wh'], kwh: [3.6e6, 'kWh'], btu: [SN_BTU, 'BTU'], ev: [SN_E, 'eV'], ftlb: [SN_FTLBF, 'ft lbf'],
};
// The usual counterpart of each unit for the headline.
export const SN_ENERGY_PAIR = { j: 'cal', kj: 'kcal', mj: 'kwh', cal: 'j', kcal: 'kj', wh: 'kj', kwh: 'mj', btu: 'kwh', ev: 'j', ftlb: 'j' };

export function snEnergyConvert({ value, from = 'kwh' }) {
  const [k] = pick(SN_ENERGY, from, 'from');
  const x = need(value, 'value', { min: 0, max: 1e15 });
  const J = x * k;
  const to = SN_ENERGY_PAIR[from];
  const tu = SN_ENERGY[to][1];
  const conv = (u) => J / SN_ENERGY[u][0];
  return {
    values: {
      result: `${snNumText(conv(to))} ${tu}`,
      joules: `${snNumText(J)} J`,
      kwh: `${snNumText(conv('kwh'))} kWh`,
      kcal: `${snNumText(conv('kcal'))} kcal`,
      btu: `${snNumText(conv('btu'))} BTU`,
      rows: Object.entries(SN_ENERGY).map(([u, [, label]]) => ({ unit: u, value: `${snNumText(conv(u))} ${label}`, perOne: `${snNumText(SN_ENERGY[u][0])} J` })),
    },
    assumptions: [
      'Every unit is converted through the joule with its exact defining factor.',
      'The calorie is the thermochemical calorie (4.184 J); a food Calorie is one kcal.',
    ],
  };
}

export const ENGINES = {
  EVERYDAY: {
    snMolarMass, snIdealGas, snDensity, snKineticEnergy, snWave, snOhmsLaw,
    snWattHours, snForce, snOneRepMax, snHalfLife, snSpeedOfSound, snEnergyConvert,
  },
};
