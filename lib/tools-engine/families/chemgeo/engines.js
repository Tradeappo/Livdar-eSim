// Family chemgeo: engine functions (owned by its builder).
//
// Chemistry of solutions (concentration in every common expression, percent
// yield, molality, boiling point of a solution and of water at altitude or
// under pressure, mole fractions) and solid and plane geometry that the shapes
// and geomstats families do not cover (annulus, capsule, stadium, tube,
// frustum, quadrilateral solver, cycloid). Pure functions; every input is
// checked here. Unit factors are exact by definition (NIST SP 811): 1 in =
// 2.54 cm, 1 ft = 0.3048 m, 1 US gallon = 3.785411784 L, 1 US fluid ounce =
// 29.5735295625 mL, 1 oz = 28.349523125 g, 1 lb = 453.59237 g.

import { EngineInputError, round } from '../../core.js';
import { figure, figLabel, sideLabels } from '../../figure.js';

const err = (code, field) => new EngineInputError(code, field);
const need = (v, field, { min = -Infinity, max = Infinity, exclusiveMin = false, int = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw err('required', field);
  if (int && !Number.isInteger(v)) throw err('not_an_integer', field);
  if (exclusiveMin ? v <= min : v < min) throw err('below_min', field);
  if (v > max) throw err('above_max', field);
  return v;
};
const oneOf = (v, list, field) => {
  if (!list.includes(v)) throw err('invalid_option', field);
  return v;
};

export const CG_LEN_MAX = 1e6;
export const CG_AMOUNT_MAX = 1e9;
export const CG_MOLAR_MIN = 1;
export const CG_MOLAR_MAX = 1e6;
const pos = (v, field, max = CG_LEN_MAX) => need(v, field, { min: 0, exclusiveMin: true, max });
const nonNeg = (v, field, max = CG_LEN_MAX) => need(v, field, { min: 0, max });
const molar = (v, field) => need(v, field, { min: CG_MOLAR_MIN, max: CG_MOLAR_MAX });
const DEG = Math.PI / 180;
const US_GAL = 3.785411784; // litres
const LB = 453.59237; // grams

// ---- Text and quantities ------------------------------------------------------------

// Plain number for the working: up to `d` decimals, never "-0".
export function cgNum(x, d = 4) {
  if (x !== 0 && Math.abs(x) < 1e-4) return x.toExponential(3).replace('e', ' x 10^');
  const r = round(x, d);
  return String(Object.is(r, -0) ? 0 : r);
}
const w = (x, d = 4) => { const t = cgNum(x, d); return t.startsWith('-') ? `(${t})` : t; };
const clean = (x) => (Object.is(x, -0) ? 0 : x);
const q = (x, u, d = 6) => (u ? { n: clean(round(x, d)), u } : { n: clean(round(x, d)) });
const row = (what, working, value) => ({ what, working, value });

// Metres per unit of length.
export const CG_LEN = { mm: 0.001, cm: 0.01, m: 1, in: 0.0254, ft: 0.3048 };
const unitOf = (unit, field = 'unit') => {
  if (!CG_LEN[unit]) throw err('invalid_option', field);
  return { k: CG_LEN[unit], l: unit, a: `${unit}²`, v: `${unit}³` };
};
const m2 = (area, U) => area * U.k * U.k;
const ft2 = (area, U) => m2(area, U) / (0.3048 * 0.3048);
const litresOf = (vol, U) => vol * U.k ** 3 * 1000;

// ================================ Chemistry ================================

// Grams per mass unit and millilitres per volume unit.
export const CG_MASS = { mg: 0.001, g: 1, kg: 1000, oz: 28.349523125, lb: LB };
export const CG_VOL = { mL: 1, L: 1000, floz: 29.5735295625, gal: 3785.411784 };
const VOL_LABEL = { mL: 'mL', L: 'L', floz: 'US fl oz', gal: 'US gal' };

// ---- 1. Concentration of a solution ---------------------------------------------------

export const CG_CONC_MODES = ['mass', 'volume', 'convert'];
export const CG_CONC_FROM = ['gL', 'mgL', 'pctWV', 'pctWW', 'ppm', 'molL', 'mmolL', 'pctVV'];
const CONC_UNIT = { gL: 'g/L', mgL: 'mg/L', pctWV: '% w/v', pctWW: '% w/w', ppm: 'ppm', molL: 'mol/L', mmolL: 'mmol/L', pctVV: '% v/v' };

export function cgConcentration({
  mode = 'mass', soluteMass, massUnit = 'g', soluteVolume, solutionVolume, volUnit = 'mL',
  value, fromUnit = 'molL', density = 1, soluteDensity = 1, molarMass,
}) {
  oneOf(mode, CG_CONC_MODES, 'mode');
  const rho = need(density, 'density', { min: 0.5, max: 3 });
  const M = molar(molarMass, 'molarMass');
  const rows = [];
  let ms; // solute, g
  let V; // solution, mL
  let Vs = null; // solute volume, mL (liquids only)
  let soluteField;
  if (mode === 'convert') {
    oneOf(fromUnit, CG_CONC_FROM, 'fromUnit');
    const x = pos(value, 'value', CG_AMOUNT_MAX);
    soluteField = 'value';
    V = 1000;
    const per = (g) => row('basis', `1 L of solution, ${w(x)} ${CONC_UNIT[fromUnit]}`, q(g, 'g'));
    switch (fromUnit) {
      case 'gL': ms = x; break;
      case 'mgL': ms = x / 1000; break;
      case 'pctWV': ms = x * 10; break;
      case 'pctWW': ms = (x / 100) * 1000 * rho; break;
      case 'ppm': ms = (x / 1e6) * 1000 * rho; break;
      case 'molL': ms = x * M; break;
      case 'mmolL': ms = (x / 1000) * M; break;
      default: {
        if (x > 100) throw err('above_max', 'value');
        const sd = need(soluteDensity, 'soluteDensity', { min: 0, exclusiveMin: true, max: 25 });
        Vs = x * 10; ms = Vs * sd;
      }
    }
    rows.push(per(ms));
  } else {
    oneOf(volUnit, Object.keys(CG_VOL), 'volUnit');
    V = pos(solutionVolume, 'solutionVolume', CG_AMOUNT_MAX) * CG_VOL[volUnit];
    if (mode === 'mass') {
      oneOf(massUnit, Object.keys(CG_MASS), 'massUnit');
      ms = pos(soluteMass, 'soluteMass', CG_AMOUNT_MAX) * CG_MASS[massUnit];
      soluteField = 'soluteMass';
      if (massUnit !== 'g') rows.push(row('soluteG', `${w(soluteMass)} ${massUnit} x ${w(CG_MASS[massUnit], 6)}`, q(ms, 'g')));
    } else {
      const sd = need(soluteDensity, 'soluteDensity', { min: 0, exclusiveMin: true, max: 25 });
      Vs = pos(soluteVolume, 'soluteVolume', CG_AMOUNT_MAX) * CG_VOL[volUnit];
      soluteField = 'soluteVolume';
      if (Vs > V) throw err('above_max', 'soluteVolume');
      ms = Vs * sd;
      rows.push(row('soluteG', `${w(Vs)} mL x ${w(sd)} g/mL`, q(ms, 'g')));
    }
    if (volUnit !== 'mL') rows.push(row('solutionMl', `${w(solutionVolume)} ${VOL_LABEL[volUnit]} x ${w(CG_VOL[volUnit], 6)}`, q(V, 'mL')));
  }
  const Msol = V * rho; // g of solution
  if (ms > Msol * (1 + 1e-12)) throw err('above_max', soluteField);
  const n = ms / M;
  const gL = ms / (V / 1000);
  const wv = (ms / V) * 100;
  const ww = (ms / Msol) * 100;
  const ppm = (ms / Msol) * 1e6;
  const molL = n / (V / 1000);
  const solvent = Msol - ms;
  const molality = solvent > 0 ? n / (solvent / 1000) : null;
  const vv = Vs === null ? null : (Vs / V) * 100;
  rows.push(
    row('solutionG', `${w(V)} mL x ${w(rho)} g/mL`, q(Msol, 'g')),
    row('moles', `${w(ms)} g / ${w(M)} g/mol`, q(n, 'mol')),
    row('gL', `${w(ms)} g / ${w(V / 1000, 6)} L`, q(gL, 'g/L')),
    row('pctWV', `${w(ms)} g / ${w(V)} mL x 100`, q(wv, '% w/v')),
    row('pctWW', `${w(ms)} g / ${w(Msol)} g x 100`, q(ww, '% w/w')),
    row('molL', `${w(n, 6)} mol / ${w(V / 1000, 6)} L`, q(molL, 'mol/L')),
  );
  if (vv !== null) rows.push(row('pctVV', `${w(Vs)} mL / ${w(V)} mL x 100`, q(vv, '% v/v')));
  const assumptions = ['Solution volume means the final volume of the whole solution, not the volume of solvent added.'];
  assumptions.push('Results per mass of solution (% w/w, ppm and molality) use the solution density you entered; 1 g/mL suits dilute solutions in water only.');
  assumptions.push('ppm here is by mass (mg per kg of solution); for dilute solutions in water it is close to mg/L.');
  return {
    values: {
      gL: q(gL, 'g/L'), mgL: q(gL * 1000, 'mg/L'), pctWV: q(wv, '% w/v'), pctWW: q(ww, '% w/w'), ppm: q(ppm, 'ppm'),
      molL: q(molL, 'mol/L'), mmolL: q(molL * 1000, 'mmol/L'), molality: molality === null ? null : q(molality, 'mol/kg'),
      pctVV: vv === null ? null : q(vv, '% v/v'),
      soluteG: q(ms, 'g'), moles: q(n, 'mol'), solutionG: q(Msol, 'g'),
      rows,
    },
    assumptions,
  };
}

// ---- 2. Percent yield -----------------------------------------------------------------

export function cgPercentYield({
  mode = 'direct', massUnit = 'g', actual, theoretical, reactantMass, reactantMolar, reactantCoef = 1, productCoef = 1, productMolar,
}) {
  oneOf(mode, ['direct', 'stoich'], 'mode');
  oneOf(massUnit, Object.keys(CG_MASS), 'massUnit');
  const k = CG_MASS[massUnit];
  const act = nonNeg(actual, 'actual', CG_AMOUNT_MAX);
  const rows = [];
  let theo; let nR = null; let nP = null; let nAct = null;
  if (mode === 'direct') {
    theo = pos(theoretical, 'theoretical', CG_AMOUNT_MAX);
  } else {
    const mR = pos(reactantMass, 'reactantMass', CG_AMOUNT_MAX);
    const MR = molar(reactantMolar, 'reactantMolar');
    const cR = pos(reactantCoef, 'reactantCoef', 1000);
    const cP = pos(productCoef, 'productCoef', 1000);
    const MP = molar(productMolar, 'productMolar');
    nR = (mR * k) / MR;
    nP = (nR * cP) / cR;
    theo = (nP * MP) / k;
    nAct = (act * k) / MP;
    rows.push(
      row('reactantMol', `${w(mR * k)} g / ${w(MR)} g/mol`, q(nR, 'mol')),
      row('productMol', `${w(nR, 6)} mol x ${w(cP)} / ${w(cR)}`, q(nP, 'mol')),
      row('theoretical', `${w(nP, 6)} mol x ${w(MP)} g/mol${massUnit === 'g' ? '' : ` / ${w(k, 6)}`}`, q(theo, massUnit)),
    );
  }
  const pct = (act / theo) * 100;
  rows.push(row('pct', `${w(act)} / ${w(theo)} x 100`, q(pct, '%')));
  const assumptions = ['The reactant you enter is the limiting reactant: the one that runs out first. Check it against the others with their moles and coefficients.'];
  if (pct > 100) assumptions.push('A yield above 100% usually means the product is still wet or impure, or the theoretical yield is wrong.');
  return {
    values: {
      // Six decimals like the other values, so the page rounds each once
      // (a share lost of 14.134991% shows as 14.13%, not 14.135 then 14.14).
      pct: round(pct, 6), theoretical: q(theo, massUnit), actual: q(act, massUnit), loss: q(theo - act, massUnit),
      lossPct: round(100 - pct, 6),
      reactantMol: nR === null ? null : q(nR, 'mol'), productMol: nP === null ? null : q(nP, 'mol'), actualMol: nAct === null ? null : q(nAct, 'mol'),
      rows,
    },
    assumptions,
  };
}

// ---- 3. Molality ------------------------------------------------------------------------

export function cgMolality({ mode = 'masses', soluteMass, solventMass, solventUnit = 'g', molarMass, molarity, density = 1, solventMolar = 18.015 }) {
  oneOf(mode, ['masses', 'molarity'], 'mode');
  const M = molar(molarMass, 'molarMass');
  const rho = need(density, 'density', { min: 0.5, max: 3 });
  const Ms = need(solventMolar, 'solventMolar', { min: CG_MOLAR_MIN, max: 1000 });
  const rows = [];
  let ms; let msolv; let n; let molL;
  if (mode === 'masses') {
    oneOf(solventUnit, ['g', 'kg'], 'solventUnit');
    ms = pos(soluteMass, 'soluteMass', CG_AMOUNT_MAX);
    msolv = pos(solventMass, 'solventMass', CG_AMOUNT_MAX) * CG_MASS[solventUnit];
    n = ms / M;
    molL = n / ((ms + msolv) / rho / 1000);
    rows.push(row('moles', `${w(ms)} g / ${w(M)} g/mol`, q(n, 'mol')));
    if (solventUnit === 'g') rows.push(row('solventKg', `${w(msolv)} g / 1000`, q(msolv / 1000, 'kg')));
  } else {
    molL = pos(molarity, 'molarity', 100);
    n = molL;
    ms = n * M;
    const total = 1000 * rho;
    msolv = total - ms;
    if (!(msolv > 0)) throw err('above_max', 'molarity');
    rows.push(
      row('solutionG', `1000 mL x ${w(rho)} g/mL`, q(total, 'g')),
      row('soluteG', `${w(n)} mol x ${w(M)} g/mol`, q(ms, 'g')),
      row('solventG', `${w(total)} g - ${w(ms)} g`, q(msolv, 'g')),
    );
  }
  const m = n / (msolv / 1000);
  const nSolv = msolv / Ms;
  const x = n / (n + nSolv);
  rows.push(
    row('molality', `${w(n, 6)} mol / ${w(msolv / 1000, 6)} kg`, q(m, 'mol/kg')),
    row('moleFraction', `${w(n, 6)} / (${w(n, 6)} + ${w(msolv)} / ${w(Ms)})`, q(x)),
  );
  return {
    values: {
      molality: q(m, 'mol/kg'), moles: q(n, 'mol'), soluteG: q(ms, 'g'), solventKg: q(msolv / 1000, 'kg'),
      massPct: round((ms / (ms + msolv)) * 100, 4), moleFraction: q(x), molarity: q(molL, 'mol/L'),
      rows,
    },
    assumptions: [
      'Molality counts the solute per kilogram of solvent, not of solution, so it does not change with temperature.',
      mode === 'masses'
        ? 'The molarity shown uses the solution density you entered; the default of 1 g/mL suits dilute water solutions only.'
        : 'Converting from molarity needs the density of the solution itself; measure it or take it from a table for your concentration.',
    ],
  };
}

// ---- 4. Boiling point ----------------------------------------------------------------------

// Typical textbook ebullioscopic constants (°C kg/mol) and normal boiling points (°C).
export const CG_SOLVENTS = {
  water: [0.512, 100], ethanol: [1.22, 78.4], benzene: [2.53, 80.1], chloroform: [3.63, 61.2],
  aceticAcid: [3.07, 118], cyclohexane: [2.79, 80.7],
};
// kPa per pressure unit (1 atm = 101.325 kPa = 760 mmHg; 1 psi = 6.894757293168 kPa; 1 inHg = 3.386389 kPa).
export const CG_PRESSURE = { kPa: 1, hPa: 0.1, atm: 101.325, bar: 100, mmHg: 101.325 / 760, psi: 6.894757293168, inHg: 3.386389 };
// Antoine constants for water, log10(P / mmHg) = A - B / (C + T / °C): the widely
// tabulated pair for 1 to 100 °C and 99 to 374 °C. The two lines cross at 1014.92
// mmHg, so switching there keeps the result continuous.
export const CG_ANTOINE = { low: [8.07131, 1730.63, 233.426], high: [8.14019, 1810.94, 244.485] };
export const CG_ANTOINE_SWITCH = 1014.92; // mmHg
export const CG_P_MIN = 1; // kPa
export const CG_P_MAX = 5000; // kPa
export const CG_ALT_MIN = -500; // m
export const CG_ALT_MAX = 11000; // m

export function cgWaterBoilingC(kPa) {
  const mm = (kPa * 760) / 101.325;
  const [A, B, C] = mm <= CG_ANTOINE_SWITCH ? CG_ANTOINE.low : CG_ANTOINE.high;
  return B / (A - Math.log10(mm)) - C;
}
// International Standard Atmosphere, troposphere: pressure in kPa at a height in metres.
export const cgIsaPressure = (h) => 101.325 * (1 - 2.25577e-5 * h) ** 5.25588;

export const CG_BP_MODES = ['masses', 'molality', 'altitude', 'pressure'];
export function cgBoilingPoint({
  mode = 'masses', solvent = 'water', customKb, customBp, soluteMass, molarMass, solventMass, molality, vantHoff = 1,
  altitude, altUnit = 'm', pressure, pUnit = 'kPa', tUnit = 'C',
}) {
  oneOf(mode, CG_BP_MODES, 'mode');
  oneOf(tUnit, ['C', 'F'], 'tUnit');
  const toT = (c) => (tUnit === 'C' ? c : c * 1.8 + 32);
  const toD = (dc) => (tUnit === 'C' ? dc : dc * 1.8);
  const TU = tUnit === 'C' ? '°C' : '°F';
  const rows = [];
  let bp; let delta; let m = null; let kb = null; let kPa = null; let base;
  if (mode === 'masses' || mode === 'molality') {
    oneOf(solvent, [...Object.keys(CG_SOLVENTS), 'custom'], 'solvent');
    if (solvent === 'custom') {
      kb = need(customKb, 'customKb', { min: 0, exclusiveMin: true, max: 100 });
      const b = need(customBp, 'customBp', { min: -1000, max: 5000 });
      base = tUnit === 'C' ? b : (b - 32) / 1.8;
      if (base <= -273.15) throw err('below_absolute_zero', 'customBp');
    } else {
      [kb, base] = CG_SOLVENTS[solvent];
    }
    const i = need(vantHoff, 'vantHoff', { min: 1, max: 10 });
    if (mode === 'masses') {
      const ms = pos(soluteMass, 'soluteMass', CG_AMOUNT_MAX);
      const M = molar(molarMass, 'molarMass');
      const kg = pos(solventMass, 'solventMass', CG_AMOUNT_MAX) / 1000;
      m = ms / M / kg;
      rows.push(row('molality', `(${w(ms)} g / ${w(M)} g/mol) / ${w(kg, 6)} kg`, q(m, 'mol/kg')));
    } else {
      m = need(molality, 'molality', { min: 0, max: 50 });
    }
    const dC = i * kb * m;
    bp = base + dC;
    delta = dC;
    rows.push(
      row('deltaT', `${w(i)} x ${w(kb)} °C kg/mol x ${w(m, 6)} mol/kg`, q(toD(dC), TU)),
      row('bp', `${w(toT(base))} ${TU} + ${w(toD(dC))} ${TU}`, q(toT(bp), TU)),
    );
  } else {
    if (mode === 'altitude') {
      oneOf(altUnit, ['m', 'ft'], 'altUnit');
      const h = need(altitude, 'altitude') * (altUnit === 'ft' ? 0.3048 : 1);
      if (h < CG_ALT_MIN) throw err('below_min', 'altitude');
      if (h > CG_ALT_MAX) throw err('above_max', 'altitude');
      kPa = cgIsaPressure(h);
      rows.push(row('pressure', `101.325 x (1 - 2.25577 x 10^-5 x ${w(h, 1)} m)^5.25588`, q(kPa, 'kPa')));
    } else {
      oneOf(pUnit, Object.keys(CG_PRESSURE), 'pUnit');
      kPa = need(pressure, 'pressure', { min: 0, exclusiveMin: true }) * CG_PRESSURE[pUnit];
      if (kPa < CG_P_MIN) throw err('below_min', 'pressure');
      if (kPa > CG_P_MAX) throw err('above_max', 'pressure');
      if (pUnit !== 'kPa') rows.push(row('pressure', `${w(pressure)} ${pUnit} x ${w(CG_PRESSURE[pUnit], 6)}`, q(kPa, 'kPa')));
    }
    const mm = (kPa * 760) / 101.325;
    const [A, B, C] = mm <= CG_ANTOINE_SWITCH ? CG_ANTOINE.low : CG_ANTOINE.high;
    bp = cgWaterBoilingC(kPa);
    base = cgWaterBoilingC(101.325);
    delta = bp - base;
    rows.push(
      row('mmHg', `${w(kPa)} kPa x 760 / 101.325`, q(mm, 'mmHg')),
      row('antoine', `${w(B, 3)} / (${w(A, 5)} - log10(${w(mm)})) - ${w(C, 3)}`, q(toT(bp), TU)),
      row('delta', `${w(toT(bp))} ${TU} - ${w(toT(base))} ${TU}`, q(toD(delta), TU)),
    );
  }
  const assumptions = [];
  if (mode === 'masses' || mode === 'molality') {
    assumptions.push(
      'Boiling point elevation is exact only for dilute solutions of a solute that does not evaporate; strong solutions boil a little differently.',
      'The van \'t Hoff factor counts the particles per formula unit: 1 for sugar, about 2 for table salt and about 3 for calcium chloride in dilute solution; real values are a little lower.',
      'The boiling point of the pure solvent is its normal boiling point at one standard atmosphere (101.325 kPa).',
    );
  } else {
    assumptions.push('Pure water. The Antoine equation fits measured vapour pressures; compared with the IAPWS-IF97 saturation line it is within about 0.1 °C from 1 to 200 kPa and within 0.7 °C up to 5,000 kPa.');
    if (mode === 'altitude') assumptions.push('The pressure at an altitude comes from the International Standard Atmosphere; on a given day the weather moves it by a few kilopascals, which shifts the boiling point by up to about 1 °C.');
    else assumptions.push('Enter absolute pressure: a gauge reading (like a pressure cooker or tyre gauge) must have the air pressure, about 101 kPa or 14.7 psi, added first.');
  }
  return {
    values: {
      bp: q(toT(bp), TU, 4), bpC: q(bp, '°C', 4), bpF: q(bp * 1.8 + 32, '°F', 4), delta: q(toD(delta), TU, 4),
      molality: m === null ? null : q(m, 'mol/kg'), kb: kb === null ? null : q(kb, '°C kg/mol'),
      pressureKPa: kPa === null ? null : q(kPa, 'kPa', 4), pressureAtm: kPa === null ? null : q(kPa / 101.325, 'atm', 4),
      pressurePsi: kPa === null ? null : q(kPa / CG_PRESSURE.psi, 'psi', 4),
      rows,
    },
    assumptions,
  };
}

// ---- 5. Mole fraction -----------------------------------------------------------------------

export const CG_COMPONENTS_MAX = 8;
export function cgMoleFraction({ basis = 'mass', components, pressure = 101.325 }) {
  oneOf(basis, ['mass', 'mol'], 'basis');
  if (!Array.isArray(components) || components.length < 1) throw err('too_few_items', 'components');
  if (components.length > CG_COMPONENTS_MAX) throw err('too_many_items', 'components');
  const P = need(pressure, 'pressure', { min: 0, max: 1e6 });
  const items = components.map((c, i) => {
    const amount = nonNeg(c.amount, `components.${i}.amount`, CG_AMOUNT_MAX);
    const M = molar(c.molarMass, `components.${i}.molarMass`);
    const n = basis === 'mol' ? amount : amount / M;
    return { label: c.label, n, mass: n * M };
  });
  const N = items.reduce((s, it) => s + it.n, 0);
  if (!(N > 0)) throw err('below_min', 'components.0.amount');
  const mass = items.reduce((s, it) => s + it.mass, 0);
  const rows = items.map((it) => ({
    label: it.label, moles: q(it.n, 'mol'), x: q(it.n / N), molePct: round((it.n / N) * 100, 4),
    massPct: round((it.mass / mass) * 100, 4), partial: q((it.n / N) * P),
  }));
  return {
    values: {
      x1: rows[0].x, x1Pct: rows[0].molePct, partial1: rows[0].partial,
      totalMoles: q(N, 'mol'), totalMass: q(mass, 'g'), meanMolar: q(mass / N, 'g/mol'), count: items.length,
      rows,
    },
    assumptions: [
      basis === 'mass'
        ? 'Each mass is turned into moles with its own molar mass: n = mass / molar mass.'
        : 'Amounts are in moles; the molar masses are used only for the mass shares.',
      'Partial pressures follow Dalton\'s law, p = x times the total pressure, which holds for ideal gas mixtures; they are in the unit of the total pressure you entered.',
    ],
  };
}

// ================================ Geometry ================================

// ---- 6. Annulus (ring) --------------------------------------------------------------------

export function cgAnnulus({ unit = 'cm', dims = 'radius', outer, inner, angle = 360 }) {
  const U = unitOf(unit);
  oneOf(dims, ['radius', 'diameter', 'width'], 'dims');
  const o = pos(outer, 'outer');
  const R = dims === 'diameter' ? o / 2 : o;
  let r;
  if (dims === 'width') {
    const wd = pos(inner, 'inner');
    if (wd > R) throw err('above_max', 'inner');
    r = R - wd;
  } else {
    const i = nonNeg(inner, 'inner');
    r = dims === 'diameter' ? i / 2 : i;
  }
  if (r >= R) throw err('above_max', 'inner');
  const th = need(angle, 'angle', { min: 0, exclusiveMin: true, max: 360 });
  const f = th / 360;
  const area = f * Math.PI * (R * R - r * r);
  const outerArc = f * 2 * Math.PI * R;
  const innerArc = f * 2 * Math.PI * r;
  const width = R - r;
  const perimeter = th === 360 ? outerArc + innerArc : outerArc + innerArc + 2 * width;
  const disc = f * Math.PI * R * R;
  const frac = th === 360 ? '' : `${w(th)} / 360 x `;
  const rows = [];
  if (dims === 'diameter') rows.push(row('R', `${w(o)} / 2`, q(R, U.l)), row('r', `${w(inner)} / 2`, q(r, U.l)));
  if (dims === 'width') rows.push(row('r', `${w(R)} - ${w(inner)}`, q(r, U.l)));
  rows.push(
    row('area', `${frac}π x (${w(R)}² - ${w(r)}²)`, q(area, U.a)),
    row('check', `${frac}2π x ${w((R + r) / 2)} x ${w(width)}`, q(area, U.a)),
    row('outerArc', `${frac}2π x ${w(R)}`, q(outerArc, U.l)),
    row('innerArc', `${frac}2π x ${w(r)}`, q(innerArc, U.l)),
  );
  return {
    values: {
      area: q(area, U.a), areaM2: q(m2(area, U), 'm²'), areaFt2: q(ft2(area, U), 'ft²'),
      outerArc: q(outerArc, U.l), innerArc: q(innerArc, U.l), width: q(width, U.l), meanD: q(R + r, U.l),
      perimeter: q(perimeter, U.l), hole: q(f * Math.PI * r * r, U.a), disc: q(disc, U.a), share: round((area / disc) * 100, 4),
      rows,
    },
    assumptions: [
      'The two circles share one centre.',
      th === 360 ? 'A full ring; enter an angle below 360 degrees for a ring sector (part of a ring).' : 'A ring sector: the edge length adds the two straight cut edges to the two arcs.',
    ],
  };
}

// ---- 7. Capsule and 8. stadium (shared radius and length handling) ------------------------

function roundedParts(measure, size, lengthKind, length) {
  oneOf(measure, ['r', 'd'], 'measure');
  oneOf(lengthKind, ['straight', 'total'], 'lengthKind');
  const s = pos(size, 'size');
  const r = measure === 'd' ? s / 2 : s;
  const L = nonNeg(length, 'length');
  const a = lengthKind === 'total' ? L - 2 * r : L;
  if (a < -1e-12 * Math.max(1, L)) throw err('below_min', 'length');
  return { r, a: Math.max(0, a) };
}

export function cgCapsule({ unit = 'cm', measure = 'r', size, lengthKind = 'straight', length }) {
  const U = unitOf(unit);
  const { r, a } = roundedParts(measure, size, lengthKind, length);
  const cyl = Math.PI * r * r * a;
  const ends = (4 / 3) * Math.PI * r ** 3;
  const V = cyl + ends;
  const S = 2 * Math.PI * r * a + 4 * Math.PI * r * r;
  const rows = [];
  if (measure === 'd') rows.push(row('r', `${w(2 * r)} / 2`, q(r, U.l)));
  if (lengthKind === 'total') rows.push(row('a', `${w(a + 2 * r)} - 2 x ${w(r)}`, q(a, U.l)));
  rows.push(
    row('cyl', `π x ${w(r)}² x ${w(a)}`, q(cyl, U.v)),
    row('ends', `4/3 x π x ${w(r)}³`, q(ends, U.v)),
    row('V', `${w(cyl)} + ${w(ends)}`, q(V, U.v)),
    row('S', `2π x ${w(r)} x ${w(a)} + 4π x ${w(r)}²`, q(S, U.a)),
  );
  const L = litresOf(V, U);
  return {
    values: {
      V: q(V, U.v), litres: q(L, 'L'), usGal: q(L / US_GAL, 'US gal'), S: q(S, U.a), cyl: q(cyl, U.v), ends: q(ends, U.v),
      total: q(a + 2 * r, U.l), straight: q(a, U.l), d: q(2 * r, U.l), circ: q(2 * Math.PI * r, U.l),
      rows,
    },
    assumptions: [
      'A cylinder with a half sphere on each end, both of the same radius. Tanks with flatter dished ends hold less than this.',
      'For a container, enter the inside dimensions to get what it holds.',
    ],
  };
}

export function cgStadium({ unit = 'm', measure = 'r', size, lengthKind = 'straight', length }) {
  const U = unitOf(unit);
  const { r, a } = roundedParts(measure, size, lengthKind, length);
  const rect = 2 * r * a;
  const ends = Math.PI * r * r;
  const A = rect + ends;
  const P = 2 * a + 2 * Math.PI * r;
  const rows = [];
  if (measure === 'd') rows.push(row('r', `${w(2 * r)} / 2`, q(r, U.l)));
  if (lengthKind === 'total') rows.push(row('a', `${w(a + 2 * r)} - 2 x ${w(r)}`, q(a, U.l)));
  rows.push(
    row('rect', `2 x ${w(r)} x ${w(a)}`, q(rect, U.a)),
    row('endsArea', `π x ${w(r)}²`, q(ends, U.a)),
    row('area', `${w(rect)} + ${w(ends)}`, q(A, U.a)),
    row('perimeter', `2 x ${w(a)} + 2π x ${w(r)}`, q(P, U.l)),
  );
  return {
    values: {
      area: q(A, U.a), areaM2: q(m2(A, U), 'm²'), areaFt2: q(ft2(A, U), 'ft²'), perimeter: q(P, U.l),
      total: q(a + 2 * r, U.l), width: q(2 * r, U.l), straight: q(a, U.l), rect: q(rect, U.a), ends: q(ends, U.a),
      curved: q(2 * Math.PI * r, U.l),
      rows,
    },
    assumptions: ['A rectangle with a half circle on each short side, the half circles as wide as the rectangle (a discorectangle).'],
  };
}

// ---- 9. Tube (hollow cylinder) ------------------------------------------------------------

// Typical densities in kg/m³; real alloys and grades differ by a few percent.
export const CG_MATERIALS = {
  steel: 7850, stainless: 8000, aluminium: 2700, copper: 8960, brass: 8500, castIron: 7200,
  titanium: 4510, pvc: 1400, hdpe: 950, glass: 2500,
};
export const CG_DENSITY_MIN = 100;
export const CG_DENSITY_MAX = 25000;

export function cgTube({ sizeUnit = 'mm', od, wallKind = 'wall', inner, lengthUnit = 'm', length, material = 'steel', density }) {
  const S = unitOf(sizeUnit, 'sizeUnit');
  oneOf(sizeUnit, ['mm', 'cm', 'in'], 'sizeUnit');
  const Lu = unitOf(lengthUnit, 'lengthUnit');
  oneOf(wallKind, ['wall', 'id'], 'wallKind');
  oneOf(material, [...Object.keys(CG_MATERIALS), 'custom'], 'material');
  const D = pos(od, 'od');
  const t = pos(inner, 'inner');
  let id; let wall;
  if (wallKind === 'wall') {
    if (2 * t > D) throw err('above_max', 'inner');
    wall = t; id = D - 2 * t;
  } else {
    if (t >= D) throw err('above_max', 'inner');
    id = t; wall = (D - t) / 2;
  }
  const rho = material === 'custom' ? need(density, 'density', { min: CG_DENSITY_MIN, max: CG_DENSITY_MAX }) : CG_MATERIALS[material];
  const len = pos(length, 'length');
  const Dm = D * S.k, dm = id * S.k, Lm = len * Lu.k;
  const area = (Math.PI / 4) * (D * D - id * id); // size unit²
  const areaM = (Math.PI / 4) * (Dm * Dm - dm * dm); // m²
  const vol = areaM * Lm; // m³
  const kg = vol * rho;
  const perM = areaM * rho;
  const cap = (Math.PI / 4) * dm * dm * Lm * 1000; // litres
  const outerS = Math.PI * Dm * Lm, innerS = Math.PI * dm * Lm;
  const rows = [];
  if (wallKind === 'wall') rows.push(row('id', `${w(D)} - 2 x ${w(t)}`, q(id, S.l)));
  else rows.push(row('wall', `(${w(D)} - ${w(t)}) / 2`, q(wall, S.l)));
  rows.push(
    row('section', `π / 4 x (${w(D)}² - ${w(id)}²)`, q(area, S.a)),
    row('volume', `${w(areaM, 8)} m² x ${w(Lm)} m`, q(vol * 1e6, 'cm³')),
    row('weight', `${w(vol, 8)} m³ x ${w(rho)} kg/m³`, q(kg, 'kg')),
    row('perM', `${w(areaM, 8)} m² x ${w(rho)} kg/m³`, q(perM, 'kg/m')),
  );
  return {
    values: {
      kg: q(kg, 'kg', 4), lb: q((kg * 1000) / LB, 'lb', 4), perM: q(perM, 'kg/m', 4), perFt: q((perM * 0.3048 * 1000) / LB, 'lb/ft', 4),
      volume: q(vol * 1e6, 'cm³'), section: q(area, S.a), id: q(id, S.l), wall: q(wall, S.l),
      capacity: q(cap, 'L'), capacityGal: q(cap / US_GAL, 'US gal'),
      outerS: q(outerS, 'm²'), innerS: q(innerS, 'm²'), totalS: q(outerS + innerS + 2 * areaM, 'm²'), density: q(rho, 'kg/m³'),
      rows,
    },
    assumptions: [
      'A straight round tube with an even wall. Material densities are typical values; real alloys, grades and plastics differ by a few percent, and coatings or galvanising add weight.',
      'Capacity is the space inside the tube along its whole length.',
    ],
  };
}

// ---- 10. Frustum (cone or pyramid with the top cut off) ----------------------------------

export function cgFrustum({ unit = 'cm', shape = 'cone', measure = 'r', bottom, top, bottomWidth, topWidth, height }) {
  const U = unitOf(unit);
  oneOf(shape, ['cone', 'square', 'rect'], 'shape');
  const B0 = pos(bottom, 'bottom');
  const T0 = nonNeg(top, 'top');
  const h = pos(height, 'height');
  const rows = [];
  let V; let A1; let A2; let lateral; let slant; let slant2 = null; let edge = null; let apex = null;
  const apexFrom = (big, small) => (Math.abs(big - small) > 1e-12 ? (h * big) / (big - small) : null);
  if (shape === 'cone') {
    oneOf(measure, ['r', 'd'], 'measure');
    const R = measure === 'd' ? B0 / 2 : B0, r = measure === 'd' ? T0 / 2 : T0;
    A1 = Math.PI * R * R; A2 = Math.PI * r * r;
    V = ((Math.PI * h) / 3) * (R * R + R * r + r * r);
    slant = Math.hypot(h, R - r);
    lateral = Math.PI * (R + r) * slant;
    apex = apexFrom(Math.max(R, r), Math.min(R, r));
    if (measure === 'd') rows.push(row('R', `${w(B0)} / 2`, q(R, U.l)), row('r', `${w(T0)} / 2`, q(r, U.l)));
    rows.push(
      row('V', `π x ${w(h)} / 3 x (${w(R)}² + ${w(R)} x ${w(r)} + ${w(r)}²)`, q(V, U.v)),
      row('slant', `√(${w(h)}² + (${w(R)} - ${w(r)})²)`, q(slant, U.l)),
      row('lateral', `π x (${w(R)} + ${w(r)}) x ${w(slant)}`, q(lateral, U.a)),
    );
  } else if (shape === 'square') {
    const a = B0, b = T0;
    A1 = a * a; A2 = b * b;
    V = (h / 3) * (a * a + a * b + b * b);
    slant = Math.hypot(h, (a - b) / 2);
    lateral = 2 * (a + b) * slant;
    edge = Math.sqrt(h * h + 2 * ((a - b) / 2) ** 2);
    apex = apexFrom(Math.max(a, b), Math.min(a, b));
    rows.push(
      row('V', `${w(h)} / 3 x (${w(a)}² + ${w(a)} x ${w(b)} + ${w(b)}²)`, q(V, U.v)),
      row('slant', `√(${w(h)}² + ((${w(a)} - ${w(b)}) / 2)²)`, q(slant, U.l)),
      row('lateral', `4 x (${w(a)} + ${w(b)}) / 2 x ${w(slant)}`, q(lateral, U.a)),
    );
  } else {
    const a1 = B0, a2 = T0;
    const b1 = pos(bottomWidth, 'bottomWidth'), b2 = nonNeg(topWidth, 'topWidth');
    A1 = a1 * b1; A2 = a2 * b2;
    V = (h / 6) * (a1 * b1 + a2 * b2 + (a1 + a2) * (b1 + b2));
    slant = Math.hypot(h, (b1 - b2) / 2); // faces along the length
    slant2 = Math.hypot(h, (a1 - a2) / 2); // faces along the width
    lateral = (a1 + a2) * slant + (b1 + b2) * slant2;
    edge = Math.sqrt(h * h + ((a1 - a2) / 2) ** 2 + ((b1 - b2) / 2) ** 2);
    if (Math.abs(a1 * b2 - a2 * b1) <= 1e-9 * a1 * b1) apex = apexFrom(Math.max(a1, a2), Math.min(a1, a2));
    rows.push(
      row('V', `${w(h)} / 6 x (${w(a1)} x ${w(b1)} + ${w(a2)} x ${w(b2)} + (${w(a1)} + ${w(a2)}) x (${w(b1)} + ${w(b2)}))`, q(V, U.v)),
      row('slant', `√(${w(h)}² + ((${w(b1)} - ${w(b2)}) / 2)²)`, q(slant, U.l)),
      row('slant2', `√(${w(h)}² + ((${w(a1)} - ${w(a2)}) / 2)²)`, q(slant2, U.l)),
      row('lateral', `(${w(a1)} + ${w(a2)}) x ${w(slant)} + (${w(b1)} + ${w(b2)}) x ${w(slant2)}`, q(lateral, U.a)),
    );
  }
  const total = lateral + A1 + A2;
  rows.push(row('total', `${w(lateral)} + ${w(A1)} + ${w(A2)}`, q(total, U.a)));
  const L = litresOf(V, U);
  const assumptions = [shape === 'rect'
    ? 'The top rectangle sits centred above the bottom one with its sides parallel; the volume formula (the prismoidal formula) is exact for this shape even when the two rectangles are not in proportion.'
    : 'A right frustum: the top sits centred straight above the bottom and is parallel to it.'];
  if (T0 === 0) assumptions.push('A top size of zero gives the whole cone or pyramid.');
  return {
    values: {
      V: q(V, U.v), litres: q(L, 'L'), usGal: q(L / US_GAL, 'US gal'), lateral: q(lateral, U.a), total: q(total, U.a),
      bottomArea: q(A1, U.a), topArea: q(A2, U.a), slant: q(slant, U.l), slant2: slant2 === null ? null : q(slant2, U.l),
      edge: edge === null ? null : q(edge, U.l), apex: apex === null ? null : q(apex, U.l),
      rows,
    },
    assumptions,
  };
}

// ---- 11. Quadrilateral solver -----------------------------------------------------------

const acosDeg = (x) => Math.acos(Math.max(-1, Math.min(1, x))) / DEG;

export function cgBrahmagupta(a, b, c, d) {
  const s = (a + b + c + d) / 2;
  return Math.sqrt(Math.max(0, (s - a) * (s - b) * (s - c) * (s - d)));
}

export function cgQuadrilateral({ unit = 'cm', mode = 'angle', a, b, c, d, angle }) {
  const U = unitOf(unit);
  oneOf(mode, ['angle', 'cyclic'], 'mode');
  const x = pos(a, 'a'), y = pos(b, 'b'), z = pos(c, 'c'), v = pos(d, 'd');
  const s = (x + y + z + v) / 2;
  const sides = [x, y, z, v];
  const big = Math.max(...sides);
  if (big >= s) throw err('above_max', ['a', 'b', 'c', 'd'][sides.indexOf(big)]);
  const maxArea = cgBrahmagupta(x, y, z, v);
  const rows = [row('s', `(${w(x)} + ${w(y)} + ${w(z)} + ${w(v)}) / 2`, q(s, U.l))];
  let A; let B; let C; let D; let p; let qd; let area; let R = null;
  if (mode === 'angle') {
    A = need(angle, 'angle', { min: 0, exclusiveMin: true, max: 179.99 });
    p = Math.sqrt(x * x + v * v - 2 * x * v * Math.cos(A * DEG));
    if (p >= y + z - 1e-12) throw err('above_max', 'angle');
    if (p <= Math.abs(y - z) + 1e-12) throw err('below_min', 'angle');
    C = acosDeg((y * y + z * z - p * p) / (2 * y * z));
    B = acosDeg((x * x + p * p - v * v) / (2 * x * p)) + acosDeg((y * y + p * p - z * z) / (2 * y * p));
    D = 360 - A - B - C;
    area = 0.5 * x * v * Math.sin(A * DEG) + 0.5 * y * z * Math.sin(C * DEG);
    qd = Math.sqrt(Math.max(0, x * x + y * y - 2 * x * y * Math.cos(B * DEG)));
    const cos2 = Math.cos(((A + C) / 2) * DEG) ** 2;
    const bret = Math.sqrt(Math.max(0, (s - x) * (s - y) * (s - z) * (s - v) - x * y * z * v * cos2));
    rows.push(
      row('p', `√(${w(x)}² + ${w(v)}² - 2 x ${w(x)} x ${w(v)} x cos ${w(A)}°)`, q(p, U.l)),
      row('C', `arccos((${w(y)}² + ${w(z)}² - ${w(p)}²) / (2 x ${w(y)} x ${w(z)}))`, q(C, '°')),
      row('B', 'angle ABD + angle CBD (law of cosines in both triangles)', q(B, '°')),
      row('D', `360° - ${w(A)}° - ${w(B)}° - ${w(C)}°`, q(D, '°')),
      row('area', `½ x ${w(x)} x ${w(v)} x sin ${w(A)}° + ½ x ${w(y)} x ${w(z)} x sin ${w(C)}°`, q(area, U.a)),
      row('bret', `√((s - a)(s - b)(s - c)(s - d) - abcd x cos²((${w(A)}° + ${w(C)}°) / 2))`, q(bret, U.a)),
      row('q', `√(${w(x)}² + ${w(y)}² - 2 x ${w(x)} x ${w(y)} x cos ${w(B)}°)`, q(qd, U.l)),
    );
  } else {
    area = maxArea;
    A = acosDeg((x * x + v * v - y * y - z * z) / (2 * (x * v + y * z)));
    B = acosDeg((x * x + y * y - z * z - v * v) / (2 * (x * y + z * v)));
    C = 180 - A; D = 180 - B;
    p = Math.sqrt(((x * y + z * v) * (x * z + y * v)) / (x * v + y * z));
    qd = Math.sqrt(((x * z + y * v) * (x * v + y * z)) / (x * y + z * v));
    R = Math.sqrt((x * y + z * v) * (x * z + y * v) * (x * v + y * z)) / (4 * area);
    rows.push(
      row('area', `√((${w(s)} - ${w(x)})(${w(s)} - ${w(y)})(${w(s)} - ${w(z)})(${w(s)} - ${w(v)}))`, q(area, U.a)),
      row('A', `arccos((${w(x)}² + ${w(v)}² - ${w(y)}² - ${w(z)}²) / (2 x (${w(x)} x ${w(v)} + ${w(y)} x ${w(z)})))`, q(A, '°')),
      row('B', `arccos((${w(x)}² + ${w(y)}² - ${w(z)}² - ${w(v)}²) / (2 x (${w(x)} x ${w(y)} + ${w(z)} x ${w(v)})))`, q(B, '°')),
      row('p', `√((ab + cd)(ac + bd) / (ad + bc))`, q(p, U.l)),
      row('q', `√((ac + bd)(ad + bc) / (ab + cd))`, q(qd, U.l)),
      row('R', `√((ab + cd)(ac + bd)(ad + bc)) / (4 x ${w(area)})`, q(R, U.l)),
    );
  }
  const convex = B < 180 && D < 180;
  const assumptions = ['Sides a, b, c and d go round the shape in order (a = AB, b = BC, c = CD, d = DA); angle A sits between sides d and a.'];
  if (mode === 'angle') assumptions.push('Four sides and one angle fix the shape once C lies on the other side of diagonal BD from A; the tool takes that shape, which is the one you get by drawing it.');
  else assumptions.push('A cyclic quadrilateral has all four corners on one circle; of all quadrilaterals with these four sides it has the largest area.');
  if (!convex) assumptions.push('One angle is above 180 degrees, so the quadrilateral is concave (an arrowhead or dart shape).');
  return {
    values: {
      area: q(area, U.a), perimeter: q(2 * s, U.l), A: q(A, '°', 4), B: q(B, '°', 4), C: q(C, '°', 4), D: q(D, '°', 4),
      p: q(p, U.l), q: q(qd, U.l), maxArea: q(maxArea, U.a), R: R === null ? null : q(R, U.l), kind: convex ? 'convex' : 'concave',
      areaM2: q(m2(area, U), 'm²'), areaFt2: q(ft2(area, U), 'ft²'),
      rows,
      figure: cgQuadFigure(x, y, z, v, A, { A, B, C, D }, p, qd, R, U.l),
    },
    assumptions,
  };
}

// The solved quadrilateral to scale (output.figure): A at the origin, side a
// along the x axis to B, D at angle A, and C where the circles of radius b
// round B and c round D meet, on the far side of diagonal BD from A (the
// shape the tool solves). Corners carry their angles (the other way round
// for an angle above 180°), sides their lengths; the diagonals are dashed;
// a cyclic shape also shows the circle through its corners.
function cgQuadFigure(x, y, z, v, A, angles, p, qd, R, u) {
  const PA = [0, 0]; const PB = [x, 0]; const PD = [v * Math.cos(A * DEG), v * Math.sin(A * DEG)];
  const bd = [PD[0] - PB[0], PD[1] - PB[1]];
  const k = (y * y - z * z + p * p) / (2 * p);
  const h = Math.sqrt(Math.max(0, y * y - k * k));
  const M = [PB[0] + (k * bd[0]) / p, PB[1] + (k * bd[1]) / p];
  const perp = [-bd[1] / p, bd[0] / p];
  const side = (P) => Math.sign(bd[0] * (P[1] - PB[1]) - bd[1] * (P[0] - PB[0]));
  const c1 = [M[0] + h * perp[0], M[1] + h * perp[1]];
  const PC = side(c1) !== side(PA) ? c1 : [M[0] - h * perp[0], M[1] - h * perp[1]];
  const pts = [PA, PB, PC, PD];
  const len = (n) => ({ n: clean(round(n, 4)), u });
  const ang = (n) => ({ n: clean(round(n, 4)), u: '°' });
  const corner = (at, from, to, name) => ({ type: 'angle', at, from, to, right: Math.abs(angles[name] - 90) < 1e-7, reflex: angles[name] > 180, style: 'thin', label: { text: name, value: ang(angles[name]), format: 'qty' } });
  const along = (P, Q, t) => [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t];
  // A diagonal's length sits on the diagonal, on a white ground, away from where the diagonals cross.
  const diag = (P, Q, name, value) => ({ at: along(P, Q, 0.3), alts: [0.7, 0.38, 0.62, 0.22, 0.78].map((t) => along(P, Q, t)), on: [P, Q], dir: 'c', text: name, value: len(value), format: 'qty', join: 'line', style: 'chip', optional: true });
  let circle = null;
  if (R !== null) {
    // The circle through A, B and D (and so C): its centre lies on x = a / 2.
    const cx = x / 2;
    const cy = (PD[0] * PD[0] + PD[1] * PD[1] - 2 * cx * PD[0]) / (2 * PD[1]);
    circle = { type: 'circle', at: [cx, cy], r: R, style: 'guide' };
  }
  return figure({
    shapes: [
      circle,
      { type: 'polygon', points: pts, style: 'fill' },
      { type: 'line', from: PA, to: PC, style: 'dashed' },
      { type: 'line', from: PB, to: PD, style: 'dashed' },
      corner(PA, PB, PD, 'A'), corner(PB, PC, PA, 'B'), corner(PC, PD, PB, 'C'), corner(PD, PA, PC, 'D'),
    ],
    labels: [
      ...sideLabels(pts, [
        { text: 'a', value: len(x), format: 'qty' }, { text: 'b', value: len(y), format: 'qty' },
        { text: 'c', value: len(z), format: 'qty' }, { text: 'd', value: len(v), format: 'qty' },
      ]),
      diag(PB, PD, 'BD', p), diag(PA, PC, 'AC', qd),
    ],
    note: 'toScale',
    aria: [
      ...[['a', x], ['b', y], ['c', z], ['d', v]].map(([text, n]) => ({ text, value: len(n), format: 'qty' })),
      ...['A', 'B', 'C', 'D'].map((text) => ({ text, value: ang(angles[text]), format: 'qty' })),
      { text: 'BD', value: len(p), format: 'qty' }, { text: 'AC', value: len(qd), format: 'qty' },
    ],
  });
}

// ---- 12. Cycloid ----------------------------------------------------------------------------

// The cycloid to scale (output.figure), drawn in units of the radius: the
// first arch on the ground (the one the angle and the point refer to; a
// second arch would halve the scale, and the angle's mark would no longer
// fit in the circle), the rolling circle after turning θ with its centre at
// (θ, 1), the point P on its rim at (θ - sin θ, 1 - cos θ), the path P has
// traced so far, and the angle turned marked θ at the centre, from the
// radius down to the ground round to the radius to P, the way the circle
// turns. The width of the arch, 2πr, is dimensioned under it; the text
// alternative gives r, θ, the point and its path so far, and the width and
// height of an arch.
function cgCycloidFigure(r, n, th, u, P) {
  const t = th * DEG;
  const on = (deg) => { const a = deg * DEG; return [a - Math.sin(a), 1 - Math.cos(a)]; };
  const arch = [];
  for (let deg = 0; deg <= 360; deg += 7.5) arch.push(on(deg));
  const path = [];
  for (let deg = 0; deg < th; deg += 5) path.push(on(deg));
  path.push(on(th));
  const C = [t, 1]; const T = [t, 0]; const Q = on(th);
  const left = Math.min(0, t - 1); const right = Math.max(2 * Math.PI, t + 1);
  return figure({
    shapes: [
      { type: 'line', from: [left - 0.4, 0], to: [right + 0.4, 0], style: 'thin' },
      { type: 'polyline', points: arch, style: 'outline' },
      th > 0 ? { type: 'polyline', points: path, style: 'blue' } : null,
      { type: 'circle', at: C, r: 1, style: 'thin' },
      { type: 'line', from: C, to: T, style: 'guide' },
      th > 0 && th < 360 ? { type: 'line', from: C, to: Q, style: 'thin' } : null,
      th > 0 && th < 360 ? { type: 'angle', at: C, from: Q, to: T, reflex: th > 180, near: true, r: 6, style: 'thin', label: { text: 'θ' } } : null,
      { type: 'dots', points: [C], size: 2.5, style: 'solid' },
      { type: 'dots', points: [Q], size: 4, style: 'solidAccent' },
      { type: 'dim', from: [0, 0], to: [2 * Math.PI, 0], offset: -16, label: { text: '2πr', value: q(2 * Math.PI * r, u), format: 'qty' } },
    ],
    labels: [figLabel(Q, th > 0 && th < 360 ? [Q[0] - C[0], Q[1] - C[1]] : 'n', 'P', { style: 'accent', gap: 5 })],
    note: n > 1 ? 'first' : 'toScale',
    aria: [
      { text: 'r', value: q(r, u), format: 'qty' }, { text: 'θ', value: q(th, '°'), format: 'qty' },
      { text: 'x', value: q(P.x, u), format: 'qty' }, { text: 'y', value: q(P.y, u), format: 'qty' }, { text: 's', value: q(P.s, u), format: 'qty' },
      { text: '2πr', value: q(2 * Math.PI * r, u), format: 'qty' }, { text: '2r', value: q(2 * r, u), format: 'qty' },
    ],
  });
}

export function cgCycloid({ unit = 'cm', measure = 'r', size, arches = 1, angle = 90 }) {
  const U = unitOf(unit);
  oneOf(measure, ['r', 'd'], 'measure');
  const sz = pos(size, 'size');
  const r = measure === 'd' ? sz / 2 : sz;
  const n = need(arches, 'arches', { min: 1, max: 1000, int: true });
  const th = need(angle, 'angle', { min: 0, max: 360 });
  const point = (deg) => {
    const t = deg * DEG;
    return { x: r * (t - Math.sin(t)), y: r * (1 - Math.cos(t)), s: 4 * r * (1 - Math.cos(t / 2)) };
  };
  const P = point(th);
  const rows = [];
  for (let deg = 0; deg <= 360; deg += 30) {
    const p = point(deg);
    rows.push({ theta: q(deg, '°'), x: q(p.x, U.l), y: q(p.y, U.l), s: q(p.s, U.l) });
  }
  const arch = 8 * r, area = 3 * Math.PI * r * r, base = 2 * Math.PI * r;
  // The chart: the arches rolled (at most 10) along the ground, the path of
  // the point in the first arch from the start to the angle turned, and the
  // point itself as a stem from the ground up to it (two rows at its x).
  // Each arch is sampled at the same angle steps, so every cusp is a row;
  // values to about six digits of the width and of the height.
  const drawn = Math.min(n, 10), per = Math.floor(200 / drawn);
  const places = (scale) => Math.min(12, Math.max(0, 5 - Math.floor(Math.log10(scale))));
  const rx = (v) => round(v, places(base * drawn)) + 0, ry = (v) => round(v, places(2 * r)) + 0;
  const degs = [...new Set([...Array.from({ length: drawn * per + 1 }, (_, j) => round((360 * j) / per, 9)), th])].sort((d1, d2) => d1 - d2);
  const curve = degs.flatMap((deg) => {
    const p = point(deg);
    const row = { x: rx(p.x), y: ry(p.y), path: th > 0 && deg <= th ? ry(p.y) : null, stem: null };
    return deg === th && ry(p.y) > 0 ? [{ ...row, stem: 0 }, { ...row, stem: row.y }] : [row];
  });
  return {
    values: {
      curve,
      length: q(n * arch, U.l), arch: q(arch, U.l), area: q(n * area, U.a), archArea: q(area, U.a),
      base: q(n * base, U.l), height: q(2 * r, U.l), ratio: round(4 / Math.PI, 6),
      x: q(P.x, U.l), y: q(P.y, U.l), s: q(P.s, U.l), curvature: q(4 * r * Math.sin((th * DEG) / 2), U.l),
      rows,
      figure: cgCycloidFigure(r, n, th, U.l, P),
    },
    assumptions: [
      'The curve traced by a point on the rim of a circle rolling along a straight line without slipping; the angle is how far the circle has turned since the point touched the line.',
      'The point position and arc length are given within one arch.',
    ],
  };
}

export const ENGINES = {
  EVERYDAY: {
    cgConcentration, cgPercentYield, cgMolality, cgBoilingPoint, cgMoleFraction,
    cgAnnulus, cgCapsule, cgStadium, cgTube, cgFrustum, cgQuadrilateral, cgCycloid,
  },
};
