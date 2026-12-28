// Family chemgeo: engine values checked by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  cgConcentration, cgPercentYield, cgMolality, cgBoilingPoint, cgMoleFraction,
  cgAnnulus, cgCapsule, cgStadium, cgTube, cgFrustum, cgQuadrilateral, cgCycloid,
  cgWaterBoilingC, cgIsaPressure, cgBrahmagupta, cgNum, CG_ANTOINE_SWITCH,
} from '../lib/tools-engine/families/chemgeo/engines.js';
import { TOOLS } from '../lib/tools-engine/families/chemgeo/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';

const code = (fn, input) => {
  try { fn(input); } catch (e) { return [e.code, e.field]; }
  return null;
};
const near = (x, y, eps = 1e-6) => assert.ok(Math.abs(x - y) <= eps, `${x} vs ${y}`);
const tool = (slug) => TOOLS().find((t) => t.slug === slug);
const runEx = (slug, id) => {
  const t = tool(slug);
  const d = resolveDefaults(t, { today: '2027-01-15', localZone: 'Europe/Berlin' });
  const ex = id ? t.examples.find((e) => e.id === id).input : {};
  return runTool(t, { ...d, ...ex });
};

test('helpers: plain numbers, Brahmagupta, standard atmosphere', () => {
  assert.equal(cgNum(3.14159265), '3.1416');
  assert.equal(cgNum(-0.00001), '-1.000 x 10^-5');
  near(cgBrahmagupta(1, 1, 1, 1), 1, 1e-12); // a unit square
  near(cgBrahmagupta(5, 6, 4, 7), Math.sqrt(840), 1e-12); // s = 11: 6 x 5 x 7 x 4
  near(cgIsaPressure(0), 101.325, 1e-12);
  near(cgIsaPressure(1600), 83.5235, 1e-3); // 101.325 x 0.96390768^5.25588
});

// ---- 1. concentration ---------------------------------------------------------------

test('concentration: 5 g of NaCl in 250 mL', () => {
  const v = cgConcentration({ mode: 'mass', soluteMass: 5, massUnit: 'g', solutionVolume: 250, volUnit: 'mL', molarMass: 58.44, density: 1 }).values;
  assert.deepEqual(v.gL, { n: 20, u: 'g/L' });
  assert.deepEqual(v.pctWV, { n: 2, u: '% w/v' });
  assert.deepEqual(v.pctWW, { n: 2, u: '% w/w' });
  assert.deepEqual(v.ppm, { n: 20000, u: 'ppm' });
  assert.deepEqual(v.molL, { n: 0.342231, u: 'mol/L' }); // 5 / 58.44 / 0.25
  assert.deepEqual(v.molality, { n: 0.349216, u: 'mol/kg' }); // 0.0855578 mol / 0.245 kg
  assert.equal(v.pctVV, null);
});

test('concentration: units, a liquid solute and conversions', () => {
  // 0.2 oz = 5.669905 g in 1 US gallon (3,785.411784 mL)
  const oz = cgConcentration({ mode: 'mass', soluteMass: 0.2, massUnit: 'oz', solutionVolume: 1, volUnit: 'gal', molarMass: 58.44, density: 1 }).values;
  near(oz.gL.n, 1.49783, 1e-6);
  // 40 mL ethanol (0.789 g/mL) made up to 100 mL, solution 0.95 g/mL
  const e = cgConcentration({ mode: 'volume', soluteVolume: 40, solutionVolume: 100, volUnit: 'mL', soluteDensity: 0.789, molarMass: 46.07, density: 0.95 }).values;
  assert.deepEqual(e.pctVV, { n: 40, u: '% v/v' });
  assert.deepEqual(e.soluteG, { n: 31.56, u: 'g' });
  assert.deepEqual(e.pctWW, { n: 33.221053, u: '% w/w' }); // 31.56 / 95
  // 0.9% w/v saline = 9 g/L
  const s = cgConcentration({ mode: 'convert', value: 0.9, fromUnit: 'pctWV', molarMass: 58.44, density: 1.005 }).values;
  assert.deepEqual(s.gL, { n: 9, u: 'g/L' });
  assert.deepEqual(s.molL, { n: 0.154004, u: 'mol/L' });
  assert.deepEqual(s.pctWW, { n: 0.895522, u: '% w/w' }); // 9 / 1005
  // 10% w/w at 1.07 g/mL: 107 g per litre
  const w = cgConcentration({ mode: 'convert', value: 10, fromUnit: 'pctWW', molarMass: 58.44, density: 1.07 }).values;
  assert.deepEqual(w.gL, { n: 107, u: 'g/L' });
  near(w.molL.n, 1.830938, 1e-6);
  // 150 mmol/L glucose (180.16) = 27.024 g/L
  near(cgConcentration({ mode: 'convert', value: 150, fromUnit: 'mmolL', molarMass: 180.16 }).values.gL.n, 27.024, 1e-9);
  // ppm by mass back to ppm
  near(cgConcentration({ mode: 'convert', value: 250, fromUnit: 'ppm', molarMass: 100, density: 1 }).values.ppm.n, 250, 1e-6);
});

test('concentration: bad input codes', () => {
  const base = { mode: 'mass', soluteMass: 5, massUnit: 'g', solutionVolume: 250, volUnit: 'mL', molarMass: 58.44, density: 1 };
  assert.deepEqual(code(cgConcentration, { ...base, soluteMass: 300 }), ['above_max', 'soluteMass']); // more than the solution weighs
  assert.deepEqual(code(cgConcentration, { ...base, mode: 'volume', soluteVolume: 300 }), ['above_max', 'soluteVolume']);
  assert.deepEqual(code(cgConcentration, { ...base, mode: 'convert', value: 120, fromUnit: 'pctVV' }), ['above_max', 'value']);
  assert.deepEqual(code(cgConcentration, { ...base, mode: 'convert', value: 120, fromUnit: 'pctWW' }), ['above_max', 'value']);
  assert.deepEqual(code(cgConcentration, { ...base, density: 0.4 }), ['below_min', 'density']);
  assert.deepEqual(code(cgConcentration, { ...base, molarMass: 0.5 }), ['below_min', 'molarMass']);
  assert.deepEqual(code(cgConcentration, { ...base, mode: 'x' }), ['invalid_option', 'mode']);
  assert.deepEqual(code(cgConcentration, { ...base, massUnit: 't' }), ['invalid_option', 'massUnit']);
  assert.deepEqual(code(cgConcentration, { ...base, solutionVolume: 0 }), ['below_min', 'solutionVolume']);
});

// ---- 2. percent yield -------------------------------------------------------------------

test('percent yield: direct and from the limiting reactant', () => {
  const d = cgPercentYield({ mode: 'direct', actual: 8.5, theoretical: 10 }).values;
  assert.equal(d.pct, 85);
  assert.deepEqual(d.loss, { n: 1.5, u: 'g' });
  assert.equal(d.reactantMol, null);
  // aspirin: 10 / 138.12 = 0.0724008 mol, x 180.16 = 13.04373 g; 11.2 / 13.04373 = 85.865%
  const a = cgPercentYield({ mode: 'stoich', actual: 11.2, reactantMass: 10, reactantMolar: 138.12, reactantCoef: 1, productCoef: 1, productMolar: 180.16 }).values;
  assert.deepEqual(a.theoretical, { n: 13.04373, u: 'g' });
  assert.equal(a.pct, 85.865009);
  assert.equal(a.lossPct, 14.134991); // shown as 14.13%, rounded once
  // 2 H2 + O2 -> 2 H2O: 4 / 2.016 = 1.984127 mol water, x 18.015 = 35.744048 g
  const h = cgPercentYield({ mode: 'stoich', actual: 30, reactantMass: 4, reactantMolar: 2.016, reactantCoef: 2, productCoef: 2, productMolar: 18.015 }).values;
  assert.deepEqual(h.theoretical, { n: 35.744048, u: 'g' });
  assert.equal(h.pct, 83.930058);
  // 1 to 2 ratio in kilograms: 1 kg of A (100 g/mol) gives 20 mol of B (50 g/mol) = 1 kg
  const k = cgPercentYield({ mode: 'stoich', massUnit: 'kg', actual: 0.9, reactantMass: 1, reactantMolar: 100, reactantCoef: 1, productCoef: 2, productMolar: 50 }).values;
  assert.deepEqual(k.theoretical, { n: 1, u: 'kg' });
  assert.equal(k.pct, 90);
  const over = cgPercentYield({ mode: 'direct', actual: 11, theoretical: 10 });
  assert.equal(over.values.pct, 110);
  assert.ok(over.assumptions.some((s) => /above 100%/.test(s)));
});

test('percent yield: bad input codes', () => {
  assert.deepEqual(code(cgPercentYield, { mode: 'direct', actual: 1, theoretical: 0 }), ['below_min', 'theoretical']);
  assert.deepEqual(code(cgPercentYield, { mode: 'direct', actual: -1, theoretical: 10 }), ['below_min', 'actual']);
  assert.deepEqual(code(cgPercentYield, { mode: 'stoich', actual: 1, reactantMass: 1, reactantMolar: 10, reactantCoef: 0, productCoef: 1, productMolar: 10 }), ['below_min', 'reactantCoef']);
  assert.deepEqual(code(cgPercentYield, { mode: 'stoich', actual: 1, reactantMass: 1, reactantMolar: 10, productMolar: 2e6 }), ['above_max', 'productMolar']);
  assert.deepEqual(code(cgPercentYield, { mode: 'direct', massUnit: 'ton', actual: 1, theoretical: 2 }), ['invalid_option', 'massUnit']);
});

// ---- 3. molality --------------------------------------------------------------------------

test('molality: masses and from molarity', () => {
  const v = cgMolality({ mode: 'masses', soluteMass: 29.22, solventMass: 500, solventUnit: 'g', molarMass: 58.44 }).values;
  assert.deepEqual(v.molality, { n: 1, u: 'mol/kg' });
  assert.deepEqual(v.moles, { n: 0.5, u: 'mol' });
  assert.equal(v.massPct, 5.5213); // 29.22 / 529.22
  assert.deepEqual(v.moleFraction, { n: 0.017696 }); // 0.5 / (0.5 + 500 / 18.015)
  assert.deepEqual(cgMolality({ mode: 'masses', soluteMass: 342.3, solventMass: 2, solventUnit: 'kg', molarMass: 342.3 }).values.molality, { n: 0.5, u: 'mol/kg' });
  // 1 mol/L, 1.04 g/mL: 1040 - 58.44 = 981.56 g of water; 1 / 0.98156 = 1.018786
  const m = cgMolality({ mode: 'molarity', molarity: 1, density: 1.04, molarMass: 58.44 }).values;
  assert.deepEqual(m.molality, { n: 1.018786, u: 'mol/kg' });
  assert.deepEqual(m.solventKg, { n: 0.98156, u: 'kg' });
  assert.deepEqual(code(cgMolality, { mode: 'molarity', molarity: 20, density: 1, molarMass: 58.44 }), ['above_max', 'molarity']);
  assert.deepEqual(code(cgMolality, { mode: 'masses', soluteMass: 1, solventMass: 0, molarMass: 58.44 }), ['below_min', 'solventMass']);
  assert.deepEqual(code(cgMolality, { mode: 'masses', soluteMass: 1, solventMass: 1, solventUnit: 'lb', molarMass: 58.44 }), ['invalid_option', 'solventUnit']);
});

// ---- 4. boiling point -----------------------------------------------------------------------

test('boiling point: elevation of a solution', () => {
  // 1 mol/kg NaCl, i = 2: 2 x 0.512 x 1 = 1.024 °C
  const v = cgBoilingPoint({ mode: 'masses', solvent: 'water', soluteMass: 58.44, molarMass: 58.44, solventMass: 1000, vantHoff: 2 }).values;
  assert.deepEqual(v.bp, { n: 101.024, u: '°C' });
  assert.deepEqual(v.delta, { n: 1.024, u: '°C' });
  assert.deepEqual(v.bpF, { n: 213.8432, u: '°F' });
  assert.equal(v.pressureKPa, null);
  // benzene, 0.5 mol/kg, i = 1: 80.1 + 1.265 = 81.365 °C = 178.457 °F
  const b = cgBoilingPoint({ mode: 'molality', solvent: 'benzene', molality: 0.5, vantHoff: 1, tUnit: 'F' }).values;
  assert.deepEqual(b.bp, { n: 178.457, u: '°F' });
  assert.deepEqual(b.delta, { n: 2.277, u: '°F' });
  // custom solvent entered in °F: 212 °F = 100 °C
  const c = cgBoilingPoint({ mode: 'molality', solvent: 'custom', customKb: 0.512, customBp: 212, molality: 1, vantHoff: 1, tUnit: 'F' }).values;
  assert.deepEqual(c.bpC, { n: 100.512, u: '°C' });
});

test('boiling point: water with the Antoine equation', () => {
  near(cgWaterBoilingC(101.325), 99.9968, 1e-4); // 1730.63 / (8.07131 - log10 760) - 233.426
  // the two constant sets meet at the switch: no jump
  const kPa = (CG_ANTOINE_SWITCH * 101.325) / 760;
  near(cgWaterBoilingC(kPa * (1 - 1e-9)), cgWaterBoilingC(kPa * (1 + 1e-9)), 1e-3);
  // close to the IAPWS-IF97 saturation temperatures (50 kPa: 81.317 °C, 200 kPa: 120.212 °C, 1 MPa: 179.886 °C)
  near(cgWaterBoilingC(50), 81.317, 0.1);
  near(cgWaterBoilingC(200), 120.212, 0.15);
  near(cgWaterBoilingC(1000), 179.886, 0.3);
  const alt = cgBoilingPoint({ mode: 'altitude', altitude: 1600, altUnit: 'm' }).values;
  assert.deepEqual(alt.bp, { n: 94.6926, u: '°C' });
  assert.deepEqual(alt.pressureKPa, { n: 83.5235, u: 'kPa' });
  assert.deepEqual(alt.delta, { n: -5.3043, u: '°C' });
  assert.equal(alt.molality, null);
  const sea = cgBoilingPoint({ mode: 'altitude', altitude: 0 }).values;
  assert.deepEqual(sea.delta, { n: 0, u: '°C' });
  // 29.7 psi absolute = 204.7743 kPa
  const p = cgBoilingPoint({ mode: 'pressure', pressure: 29.7, pUnit: 'psi' }).values;
  assert.deepEqual(p.pressureKPa, { n: 204.7743, u: 'kPa' });
  near(p.bpC.n, 121.08, 0.01);
  assert.deepEqual(cgBoilingPoint({ mode: 'pressure', pressure: 1, pUnit: 'atm' }).values.bpC, { n: 99.9968, u: '°C' });
});

test('boiling point: bad input codes', () => {
  assert.deepEqual(code(cgBoilingPoint, { mode: 'altitude', altitude: 12000, altUnit: 'm' }), ['above_max', 'altitude']);
  assert.deepEqual(code(cgBoilingPoint, { mode: 'altitude', altitude: 40000, altUnit: 'ft' }), ['above_max', 'altitude']);
  assert.deepEqual(code(cgBoilingPoint, { mode: 'altitude', altitude: -600, altUnit: 'm' }), ['below_min', 'altitude']);
  assert.deepEqual(code(cgBoilingPoint, { mode: 'pressure', pressure: 0.5, pUnit: 'kPa' }), ['below_min', 'pressure']);
  assert.deepEqual(code(cgBoilingPoint, { mode: 'pressure', pressure: 60, pUnit: 'bar' }), ['above_max', 'pressure']);
  assert.deepEqual(code(cgBoilingPoint, { mode: 'molality', solvent: 'custom', customKb: 1, customBp: -500, molality: 1 }), ['below_absolute_zero', 'customBp']);
  assert.deepEqual(code(cgBoilingPoint, { mode: 'molality', solvent: 'mercury', molality: 1 }), ['invalid_option', 'solvent']);
  assert.deepEqual(code(cgBoilingPoint, { mode: 'molality', solvent: 'water', molality: 1, vantHoff: 0.5 }), ['below_min', 'vantHoff']);
  assert.deepEqual(code(cgBoilingPoint, { mode: 'pressure', pressure: 1, pUnit: 'Pa' }), ['invalid_option', 'pUnit']);
});

// ---- 5. mole fraction -------------------------------------------------------------------------

test('mole fraction: masses, moles and partial pressures', () => {
  const v = cgMoleFraction({ basis: 'mass', components: [{ label: 'c1', amount: 46.07, molarMass: 46.07 }, { label: 'c2', amount: 54.045, molarMass: 18.015 }] }).values;
  assert.deepEqual(v.x1, { n: 0.25 }); // 1 mol / (1 + 3) mol
  assert.deepEqual(v.totalMoles, { n: 4, u: 'mol' });
  assert.equal(v.rows[1].molePct, 75);
  assert.equal(v.rows[0].massPct, 46.0171); // 46.07 / 100.115
  const air = cgMoleFraction({
    basis: 'mol', pressure: 101.325,
    components: [{ label: 'c1', amount: 78.08, molarMass: 28.014 }, { label: 'c2', amount: 20.95, molarMass: 31.998 }, { label: 'c3', amount: 0.93, molarMass: 39.948 }, { label: 'c4', amount: 0.04, molarMass: 44.009 }],
  }).values;
  assert.deepEqual(air.partial1, { n: 79.11456 }); // 0.7808 x 101.325
  assert.deepEqual(air.meanMolar, { n: 28.966032, u: 'g/mol' }); // 2896.60322 g / 100 mol
  assert.equal(air.count, 4);
  assert.deepEqual(code(cgMoleFraction, { basis: 'mol', components: [{ label: 'c1', amount: 0, molarMass: 2 }] }), ['below_min', 'components.0.amount']);
  assert.deepEqual(code(cgMoleFraction, { basis: 'mol', components: [{ label: 'c1', amount: 1, molarMass: 2 }, { label: 'c2', amount: 1, molarMass: 0 }] }), ['below_min', 'components.1.molarMass']);
  assert.deepEqual(code(cgMoleFraction, { basis: 'mol', components: Array.from({ length: 9 }, () => ({ label: 'c1', amount: 1, molarMass: 2 })) }), ['too_many_items', 'components']);
  assert.deepEqual(code(cgMoleFraction, { basis: 'kg', components: [{ label: 'c1', amount: 1, molarMass: 2 }] }), ['invalid_option', 'basis']);
});

// ---- 6. annulus -------------------------------------------------------------------------------

test('annulus: radii, diameters, width and a sector', () => {
  const v = cgAnnulus({ unit: 'cm', dims: 'radius', outer: 10, inner: 6 }).values;
  assert.deepEqual(v.area, { n: 201.06193, u: 'cm²' }); // 64π
  assert.deepEqual(v.outerArc, { n: 62.831853, u: 'cm' });
  assert.deepEqual(v.perimeter, { n: 100.530965, u: 'cm' }); // 2π(10 + 6)
  assert.equal(v.share, 64);
  assert.deepEqual(cgAnnulus({ unit: 'mm', dims: 'diameter', outer: 20, inner: 10.5 }).values.area, { n: 227.569118, u: 'mm²' }); // π(100 - 27.5625)
  // half ring, R = 5, width 1.2: ½π(25 - 14.44); edge π5 + π3.8 + 2 x 1.2
  const h = cgAnnulus({ unit: 'm', dims: 'width', outer: 5, inner: 1.2, angle: 180 }).values;
  assert.deepEqual(h.area, { n: 16.587609, u: 'm²' });
  assert.deepEqual(h.perimeter, { n: 30.046015, u: 'm' });
  assert.deepEqual(cgAnnulus({ unit: 'cm', dims: 'radius', outer: 10, inner: 0 }).values.area, { n: 314.159265, u: 'cm²' }); // a full disc
  assert.deepEqual(code(cgAnnulus, { dims: 'radius', outer: 10, inner: 10 }), ['above_max', 'inner']);
  assert.deepEqual(code(cgAnnulus, { dims: 'width', outer: 10, inner: 11 }), ['above_max', 'inner']);
  assert.deepEqual(code(cgAnnulus, { dims: 'radius', outer: 10, inner: 6, angle: 0 }), ['below_min', 'angle']);
  assert.deepEqual(code(cgAnnulus, { unit: 'yd', outer: 10, inner: 6 }), ['invalid_option', 'unit']);
});

// ---- 7. capsule and 8. stadium ------------------------------------------------------------------

test('capsule: volume and surface', () => {
  const v = cgCapsule({ unit: 'cm', measure: 'r', size: 5, lengthKind: 'straight', length: 20 }).values;
  assert.deepEqual(v.V, { n: 2094.395102, u: 'cm³' }); // 500π + 500π/3
  assert.deepEqual(v.S, { n: 942.477796, u: 'cm²' }); // 200π + 100π
  assert.deepEqual(v.total, { n: 30, u: 'cm' });
  const t = cgCapsule({ unit: 'm', measure: 'd', size: 1, lengthKind: 'total', length: 3 }).values;
  assert.deepEqual(t.litres, { n: 2094.395102, u: 'L' }); // 2π/3 m³
  assert.deepEqual(cgCapsule({ unit: 'cm', measure: 'r', size: 3, lengthKind: 'total', length: 6 }).values.V, { n: 113.097336, u: 'cm³' }); // a sphere: 36π
  assert.deepEqual(code(cgCapsule, { measure: 'r', size: 5, lengthKind: 'total', length: 8 }), ['below_min', 'length']);
  assert.deepEqual(code(cgCapsule, { measure: 'r', size: 0, length: 8 }), ['below_min', 'size']);
});

test('stadium: a running track', () => {
  const v = cgStadium({ unit: 'm', measure: 'r', size: 36.5, lengthKind: 'straight', length: 84.39 }).values;
  assert.deepEqual(v.perimeter, { n: 398.116264, u: 'm' }); // 168.78 + 73π
  assert.deepEqual(v.area, { n: 10345.856813, u: 'm²' }); // 6160.47 + 1332.25π
  assert.deepEqual(cgStadium({ unit: 'm', measure: 'r', size: 36.8, length: 84.39 }).values.perimeter, { n: 400.001219, u: 'm' });
  const t = cgStadium({ unit: 'cm', measure: 'd', size: 90, lengthKind: 'total', length: 180 }).values;
  assert.deepEqual(t.straight, { n: 90, u: 'cm' });
  assert.deepEqual(t.areaM2, { n: 1.446173, u: 'm²' }); // 8100 + 2025π cm²
  assert.deepEqual(code(cgStadium, { measure: 'd', size: 90, lengthKind: 'total', length: 80 }), ['below_min', 'length']);
  assert.deepEqual(code(cgStadium, { measure: 'x', size: 1, length: 1 }), ['invalid_option', 'measure']);
});

// ---- 9. tube --------------------------------------------------------------------------------------

test('tube: weight of steel and copper tubes', () => {
  const v = cgTube({ sizeUnit: 'mm', od: 48.3, wallKind: 'wall', inner: 3.2, lengthUnit: 'm', length: 6, material: 'steel' }).values;
  assert.deepEqual(v.id, { n: 41.9, u: 'mm' });
  assert.deepEqual(v.section, { n: 453.394652, u: 'mm²' }); // π/4 x 577.28
  assert.deepEqual(v.kg, { n: 21.3549, u: 'kg' }); // 453.394652e-6 x 6 x 7850
  assert.deepEqual(v.perM, { n: 3.5591, u: 'kg/m' });
  assert.deepEqual(v.capacity, { n: 8.273117, u: 'L' }); // π/4 x 0.0419² x 6 x 1000
  const c = cgTube({ sizeUnit: 'mm', od: 22, wallKind: 'id', inner: 20, lengthUnit: 'm', length: 3, material: 'copper' }).values;
  assert.deepEqual(c.section, { n: 65.973446, u: 'mm²' }); // 21π
  assert.deepEqual(c.kg, { n: 1.7734, u: 'kg' }); // 21π e-6 x 3 x 8960
  assert.deepEqual(c.wall, { n: 1, u: 'mm' });
  const x = cgTube({ sizeUnit: 'mm', od: 100, wallKind: 'wall', inner: 10, lengthUnit: 'm', length: 1, material: 'custom', density: 1000 }).values;
  assert.deepEqual(x.kg, { n: 2.8274, u: 'kg' }); // π/4 x (0.01 - 0.0064) x 1000
  assert.deepEqual(code(cgTube, { od: 48.3, wallKind: 'wall', inner: 25, length: 6 }), ['above_max', 'inner']);
  assert.deepEqual(code(cgTube, { od: 48.3, wallKind: 'id', inner: 48.3, length: 6 }), ['above_max', 'inner']);
  assert.deepEqual(code(cgTube, { od: 48.3, inner: 3, length: 6, material: 'custom', density: 50 }), ['below_min', 'density']);
  assert.deepEqual(code(cgTube, { sizeUnit: 'm', od: 1, inner: 0.1, length: 6 }), ['invalid_option', 'sizeUnit']);
  assert.deepEqual(code(cgTube, { od: 48.3, inner: 3, length: 6, material: 'gold' }), ['invalid_option', 'material']);
});

// ---- 10. frustum ---------------------------------------------------------------------------------

test('frustum: cone, square pyramid and rectangular hopper', () => {
  const c = cgFrustum({ unit: 'cm', shape: 'cone', measure: 'r', bottom: 10, top: 6, height: 8 }).values;
  assert.deepEqual(c.V, { n: 1642.00576, u: 'cm³' }); // 8π/3 x 196
  assert.deepEqual(c.slant, { n: 8.944272, u: 'cm' }); // √80
  assert.deepEqual(c.lateral, { n: 449.588143, u: 'cm²' }); // 16π√80
  assert.deepEqual(c.apex, { n: 20, u: 'cm' }); // 8 x 10 / 4
  assert.equal(c.edge, null);
  const sq = cgFrustum({ unit: 'cm', shape: 'square', bottom: 10, top: 6, height: 8 }).values;
  assert.deepEqual(sq.V, { n: 522.666667, u: 'cm³' }); // 8/3 x 196
  assert.deepEqual(sq.slant, { n: 8.246211, u: 'cm' }); // √68
  assert.deepEqual(sq.lateral, { n: 263.87876, u: 'cm²' }); // 32√68
  assert.deepEqual(sq.edge, { n: 8.485281, u: 'cm' }); // √72
  const r = cgFrustum({ unit: 'cm', shape: 'rect', bottom: 10, bottomWidth: 10, top: 6, topWidth: 6, height: 8 }).values;
  assert.deepEqual(r.V, sq.V); // the prismoidal formula agrees with the square case
  assert.deepEqual(r.lateral, sq.lateral);
  const h = cgFrustum({ unit: 'm', shape: 'rect', bottom: 0.4, bottomWidth: 0.3, top: 2, topWidth: 1.5, height: 1.2 }).values;
  assert.deepEqual(h.V, { n: 1.488, u: 'm³' }); // 0.2 x (0.12 + 3 + 2.4 x 1.8)
  assert.deepEqual(h.apex, { n: 1.5, u: 'm' }); // similar rectangles: 1.2 x 2 / 1.6
  const full = cgFrustum({ unit: 'cm', shape: 'cone', measure: 'r', bottom: 5, top: 0, height: 12 }).values;
  assert.deepEqual(full.V, { n: 314.159265, u: 'cm³' }); // the whole cone, 100π
  assert.deepEqual(cgFrustum({ unit: 'cm', shape: 'cone', bottom: 5, top: 5, height: 2 }).values.apex, null); // a cylinder
  assert.deepEqual(code(cgFrustum, { shape: 'cone', bottom: 10, top: -1, height: 8 }), ['below_min', 'top']);
  assert.deepEqual(code(cgFrustum, { shape: 'rect', bottom: 10, top: 6, bottomWidth: 0, topWidth: 4, height: 8 }), ['below_min', 'bottomWidth']);
  assert.deepEqual(code(cgFrustum, { shape: 'hex', bottom: 10, top: 6, height: 8 }), ['invalid_option', 'shape']);
});

// ---- 11. quadrilateral ----------------------------------------------------------------------------

test('quadrilateral: four sides and an angle', () => {
  const v = cgQuadrilateral({ unit: 'cm', mode: 'angle', a: 5, b: 6, c: 4, d: 7, angle: 70 }).values;
  assert.deepEqual(v.p, { n: 7.07521, u: 'cm' }); // √(74 - 70 cos 70°)
  assert.deepEqual(v.area, { n: 28.434802, u: 'cm²' });
  near(v.A.n + v.B.n + v.C.n + v.D.n, 360, 1e-3);
  assert.equal(v.kind, 'convex');
  assert.equal(v.R, null);
  const bret = v.rows.find((r) => r.what === 'bret').value.n;
  near(bret, v.area.n, 1e-6);
  const sq = cgQuadrilateral({ mode: 'angle', a: 1, b: 1, c: 1, d: 1, angle: 90 }).values;
  assert.deepEqual(sq.area, { n: 1, u: 'cm²' });
  assert.deepEqual(sq.p, { n: 1.414214, u: 'cm' });
  assert.deepEqual(sq.q, { n: 1.414214, u: 'cm' });
  assert.deepEqual(sq.B, { n: 90, u: '°' });
  // a dart: sides 1, 1, 4, 4 with A = 30°: B = 281.86°, area 1 + 1 = 2
  const dart = cgQuadrilateral({ mode: 'angle', a: 1, b: 1, c: 4, d: 4, angle: 30 }).values;
  assert.equal(dart.kind, 'concave');
  assert.deepEqual(dart.area, { n: 2, u: 'cm²' });
  assert.deepEqual(dart.C, { n: 30, u: '°' });
  near(dart.rows.find((r) => r.what === 'bret').value.n, 2, 1e-6);
});

test('quadrilateral: cyclic and bad input codes', () => {
  const v = cgQuadrilateral({ unit: 'cm', mode: 'cyclic', a: 5, b: 6, c: 4, d: 7 }).values;
  assert.deepEqual(v.area, { n: 28.982753, u: 'cm²' }); // √840
  near(v.p.n * v.q.n, 5 * 4 + 6 * 7, 1e-5); // Ptolemy
  near(v.A.n + v.C.n, 180, 1e-9);
  assert.deepEqual(v.R, { n: 3.973161, u: 'cm' });
  // a 3 x 4 rectangle is cyclic: diagonal 5, circumradius 2.5
  const rect = cgQuadrilateral({ mode: 'cyclic', a: 3, b: 4, c: 3, d: 4 }).values;
  assert.deepEqual(rect.area, { n: 12, u: 'cm²' });
  assert.deepEqual(rect.p, { n: 5, u: 'cm' });
  assert.deepEqual(rect.R, { n: 2.5, u: 'cm' });
  assert.deepEqual(code(cgQuadrilateral, { mode: 'cyclic', a: 20, b: 6, c: 4, d: 7 }), ['above_max', 'a']);
  assert.deepEqual(code(cgQuadrilateral, { mode: 'angle', a: 5, b: 1, c: 1, d: 5, angle: 170 }), ['above_max', 'angle']);
  assert.deepEqual(code(cgQuadrilateral, { mode: 'angle', a: 5, b: 6, c: 1, d: 5, angle: 5 }), ['below_min', 'angle']);
  assert.deepEqual(code(cgQuadrilateral, { mode: 'angle', a: 5, b: 6, c: 4, d: 7, angle: 180 }), ['above_max', 'angle']);
  assert.deepEqual(code(cgQuadrilateral, { mode: 'kite', a: 5, b: 6, c: 4, d: 7 }), ['invalid_option', 'mode']);
});

// ---- 12. cycloid ------------------------------------------------------------------------------------

test('cycloid: arch, area and points', () => {
  const v = cgCycloid({ unit: 'cm', measure: 'r', size: 10, arches: 1, angle: 90 }).values;
  assert.deepEqual(v.arch, { n: 80, u: 'cm' });
  assert.deepEqual(v.archArea, { n: 942.477796, u: 'cm²' }); // 300π
  assert.deepEqual(v.base, { n: 62.831853, u: 'cm' });
  assert.deepEqual(v.x, { n: 5.707963, u: 'cm' }); // 10(π/2 - 1)
  assert.deepEqual(v.y, { n: 10, u: 'cm' });
  assert.deepEqual(v.s, { n: 11.715729, u: 'cm' }); // 40(1 - cos 45°)
  assert.equal(v.rows.length, 13);
  assert.deepEqual(v.rows[6], { theta: { n: 180, u: '°' }, x: { n: 31.415927, u: 'cm' }, y: { n: 20, u: 'cm' }, s: { n: 40, u: 'cm' } });
  assert.deepEqual(v.rows[12].s, { n: 80, u: 'cm' });
  const bike = cgCycloid({ unit: 'm', measure: 'd', size: 0.7, arches: 10, angle: 180 }).values;
  assert.deepEqual(bike.length, { n: 28, u: 'm' });
  assert.deepEqual(bike.base, { n: 21.991149, u: 'm' }); // 10 x 0.7π
  assert.deepEqual(code(cgCycloid, { size: 10, arches: 1.5 }), ['not_an_integer', 'arches']);
  assert.deepEqual(code(cgCycloid, { size: 10, angle: 361 }), ['above_max', 'angle']);
  assert.deepEqual(code(cgCycloid, { size: 0 }), ['below_min', 'size']);
});

// ---- tools: defaults and examples run, answers match the engine ---------------------------------

test('tools: twelve tools, defaults and every example run', () => {
  const list = TOOLS();
  assert.equal(list.length, 12);
  for (const t of list) {
    assert.equal(runEx(t.slug).ok, true, `${t.slug} defaults`);
    for (const e of t.examples) assert.equal(runEx(t.slug, e.id).ok, true, `${t.slug} ${e.id}`);
  }
  assert.deepEqual(runEx('concentration-calculator').values.molL, { n: 0.342231, u: 'mol/L' });
  assert.equal(runEx('percent-yield-calculator', 'aspirin').values.pct, 85.865009);
  assert.deepEqual(runEx('molality-calculator', 'from-molarity').values.molality, { n: 1.018786, u: 'mol/kg' });
  assert.deepEqual(runEx('boiling-point-calculator').values.bp, { n: 101.024, u: '°C' });
  assert.deepEqual(runEx('stadium-shape-calculator').values.perimeter, { n: 398.116264, u: 'm' });
  assert.deepEqual(runEx('tube-calculator').values.kg, { n: 21.3549, u: 'kg' });
  assert.deepEqual(runEx('quadrilateral-calculator').values.area, { n: 28.434802, u: 'cm²' });
  assert.deepEqual(runEx('cycloid-calculator').values.length, { n: 80, u: 'cm' });
});
