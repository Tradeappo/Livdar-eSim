// Family science: engine values checked by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  snMolarMass, snParseFormula, snIdealGas, snDensity, snKineticEnergy, snWave, snOhmsLaw, snWattHours,
  snForce, snOneRepMax, snHalfLife, snSpeedOfSound, snSoundInAir, snEnergyConvert, snScaled, snSci, snNumText, SN_PSI,
} from '../lib/tools-engine/families/science/engines.js';
import { TOOLS } from '../lib/tools-engine/families/science/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';

const code = (fn, input) => {
  try { fn(input); } catch (e) { return [e.code, e.field]; }
  return null;
};
const cur = (o = {}) => ({ name: 'currency', type: 'select', label: 'Currency', default: 'USD', options: [{ value: 'USD', label: 'USD' }], ...o });
const tool = (slug) => TOOLS(cur).find((t) => t.slug === slug);
const runEx = (slug, id) => {
  const t = tool(slug);
  const d = resolveDefaults(t, { today: '2027-01-15', localZone: 'Europe/Berlin' });
  const ex = id ? t.examples.find((e) => e.id === id).input : {};
  return runTool(t, { ...d, ...ex });
};

// ---- helpers --------------------------------------------------------------------

test('helpers: SI prefixes and scientific notation', () => {
  assert.deepEqual(snScaled(0.00012, 'm'), { n: 120, u: 'µm' });
  assert.deepEqual(snScaled(4500, 'N'), { n: 4.5, u: 'kN' });
  assert.deepEqual(snScaled(999.9996, 'W'), { n: 1, u: 'kW' }); // rounds up to the next prefix
  assert.deepEqual(snScaled(0, 'J'), { n: 0, u: 'J' });
  assert.equal(snSci(6.02214076e23), '6.022 × 10²³');
  assert.equal(snSci(1.602176634e-19, 5), '1.6022 × 10⁻¹⁹');
  assert.equal(snNumText(3412.14163), '3,412.14');
  assert.equal(snNumText(2.2469e25), '2.2469 × 10²⁵');
  assert.equal(Math.round(SN_PSI * 1e6) / 1e6, 6894.757293); // 4.4482216152605 / 0.0254²
});

// ---- 1. molar mass ------------------------------------------------------------------

test('molar mass: Ca(OH)2 = 40.078 + 2 x 15.999 + 2 x 1.008 = 74.092 g/mol; 10 g = 0.134967 mol', () => {
  const v = snMolarMass({ formula: 'Ca(OH)2', amount: 10, amountUnit: 'g' }).values;
  assert.deepEqual(v.molarMass, { n: 74.092, u: 'g/mol' });
  assert.equal(v.atoms, 5);
  assert.equal(v.elements, 3);
  assert.deepEqual(v.moles, { n: 0.134967, u: 'mol' }); // 10 / 74.092
  assert.equal(v.particles, '8.128 × 10²²'); // 0.1349673 x 6.02214076e23
  assert.deepEqual(v.rows[0], { symbol: 'Ca', name: 'calcium', count: 1, weight: 40.078, mass: 40.078, share: 54.09 });
  assert.deepEqual(v.rows.map((r) => r.symbol), ['Ca', 'O', 'H']);
  assert.equal(v.rows[1].mass, 31.998);
});

test('molar mass: hydrates with *, · or . and nested brackets', () => {
  for (const f of ['CuSO4*5H2O', 'CuSO4·5H2O', 'CuSO4.5H2O', ' CuSO4 * 5H2O ']) {
    assert.deepEqual(snMolarMass({ formula: f }).values.molarMass, { n: 249.677, u: 'g/mol' }); // 159.602 + 5 x 18.015
  }
  const cs = snMolarMass({ formula: 'CuSO4*5H2O', amount: 1, amountUnit: 'mol' }).values;
  assert.deepEqual(cs.rows.find((r) => r.symbol === 'O').count, 9);
  assert.deepEqual(cs.rows.find((r) => r.symbol === 'H').count, 10);
  assert.deepEqual(cs.grams, { n: 249.677, u: 'g' });
  // K4[Fe(CN)6]: 4 x 39.098 + 55.845 + 6 x (12.011 + 14.007) = 368.345
  assert.deepEqual(snMolarMass({ formula: 'K4[Fe(CN)6]' }).values.molarMass, { n: 368.345, u: 'g/mol' });
  // Al2(SO4)3: 2 x 26.982 + 3 x 32.06 + 12 x 15.999 = 342.132
  assert.deepEqual(snMolarMass({ formula: 'Al2(SO4)3' }).values.molarMass, { n: 342.132, u: 'g/mol' });
  assert.deepEqual([...snParseFormula('Mg(OH)2')], [['Mg', 1], ['O', 2], ['H', 2]]);
});

test('molar mass: glucose, sodium chloride, mmol and kg, elements without a standard weight', () => {
  const g = snMolarMass({ formula: 'C6H12O6', amount: 500, amountUnit: 'mg' }).values;
  assert.deepEqual(g.molarMass, { n: 180.156, u: 'g/mol' }); // 72.066 + 12.096 + 95.994
  assert.deepEqual(g.grams, { n: 0.5, u: 'g' });
  assert.deepEqual(g.moles, { n: 0.00277537, u: 'mol' });
  assert.deepEqual(snMolarMass({ formula: 'NaCl', amount: 2, amountUnit: 'mol' }).values.grams, { n: 116.88, u: 'g' }); // 2 x 58.44
  assert.deepEqual(snMolarMass({ formula: 'NaCl', amount: 500, amountUnit: 'mmol' }).values.grams, { n: 29.22, u: 'g' });
  assert.deepEqual(snMolarMass({ formula: 'H2O', amount: 1, amountUnit: 'kg' }).values.moles, { n: 55.5093, u: 'mol' }); // 1000 / 18.015
  const tc = snMolarMass({ formula: 'TcO2' }).values;
  assert.equal(tc.noStandard, true);
  assert.equal(tc.rows[0].name, 'technetium (no standard weight)');
  assert.equal(snMolarMass({ formula: 'H2O' }).values.grams, null);
});

test('molar mass: bad formulas and inputs', () => {
  assert.deepEqual(code(snMolarMass, { formula: 'Xy2' }), ['unknown_element', 'formula']);
  assert.deepEqual(code(snMolarMass, { formula: 'ca(OH)2' }), ['invalid_formula', 'formula']);
  assert.deepEqual(code(snMolarMass, { formula: 'Ca(OH2' }), ['invalid_formula', 'formula']);
  assert.deepEqual(code(snMolarMass, { formula: 'H2O)' }), ['invalid_formula', 'formula']);
  assert.deepEqual(code(snMolarMass, { formula: 'Ca(OH]2' }), ['invalid_formula', 'formula']);
  assert.deepEqual(code(snMolarMass, { formula: '()2' }), ['invalid_formula', 'formula']);
  assert.deepEqual(code(snMolarMass, { formula: 'H0' }), ['invalid_formula', 'formula']);
  assert.deepEqual(code(snMolarMass, { formula: 'NaCl*' }), ['invalid_formula', 'formula']);
  assert.deepEqual(code(snMolarMass, { formula: 'H2O+' }), ['invalid_formula', 'formula']);
  assert.deepEqual(code(snMolarMass, { formula: '' }), ['required', 'formula']);
  assert.deepEqual(code(snMolarMass, { formula: 'H'.repeat(81) }), ['too_long', 'formula']);
  assert.deepEqual(code(snMolarMass, { formula: 'H2O', amount: 1, amountUnit: 'lb' }), ['invalid_option', 'amountUnit']);
  assert.deepEqual(code(snMolarMass, { formula: 'H2O', amount: 0 }), ['below_min', 'amount']);
});

// ---- 2. ideal gas law -----------------------------------------------------------------

test('ideal gas: 1 mol at 0 °C and 101.325 kPa takes 22.414 L', () => {
  const v = snIdealGas({ solve: 'v', pressure: 101.325, pUnit: 'kpa', moles: 1, temperature: 0, tUnit: 'c', vUnit: 'l' }).values;
  assert.deepEqual(v.result, { n: 22.414, u: 'L' }); // 8.314462618 x 273.15 / 101325 = 0.0224140 m³
  assert.deepEqual(v.atm, { n: 1, u: 'atm' });
  assert.deepEqual(v.psi, { n: 14.6959, u: 'psi' });
  assert.deepEqual(v.kelvin, { n: 273.15, u: 'K' });
  assert.equal(v.mass, null);
  assert.deepEqual(v.rows.map((r) => r.solved), ['given', 'solved', 'given', 'given']);
  // 25 °C: 24.465 L; the same in °F and K
  assert.deepEqual(snIdealGas({ solve: 'v', pressure: 1, pUnit: 'atm', moles: 1, temperature: 25, tUnit: 'c', vUnit: 'l' }).values.result, { n: 24.4654, u: 'L' });
  assert.deepEqual(snIdealGas({ solve: 'v', pressure: 1, pUnit: 'atm', moles: 1, temperature: 77, tUnit: 'f', vUnit: 'l' }).values.result, { n: 24.4654, u: 'L' });
  assert.deepEqual(snIdealGas({ solve: 'v', pressure: 1, pUnit: 'atm', moles: 1, temperature: 298.15, tUnit: 'k', vUnit: 'ml' }).values.result, { n: 24465.4, u: 'mL' });
});

test('ideal gas: moles, mass and density of air in a 2 L bottle at 20 °C', () => {
  const v = snIdealGas({ solve: 'n', pressure: 101.325, pUnit: 'kpa', volume: 2, vUnit: 'l', temperature: 20, tUnit: 'c', molarMass: 28.9644 }).values;
  assert.deepEqual(v.result, { n: 0.0831424, u: 'mol' }); // 202.65 / (8.314462618 x 293.15)
  assert.deepEqual(v.mass, { n: 2.40817, u: 'g' });
  assert.deepEqual(v.density, { n: 1.20408, u: 'kg/m³' }); // PM / RT
});

test('ideal gas: pressure and temperature', () => {
  const p = snIdealGas({ solve: 'p', pUnit: 'bar', volume: 10, vUnit: 'l', moles: 2, temperature: 25, tUnit: 'c' }).values;
  assert.deepEqual(p.result, { n: 4.95791, u: 'bar' }); // 2 x 8.314462618 x 298.15 / 0.01 = 495,791 Pa
  assert.deepEqual(p.kpa, { n: 495.791, u: 'kPa' });
  const t = snIdealGas({ solve: 't', pressure: 1, pUnit: 'atm', volume: 30, vUnit: 'l', moles: 1.2, tUnit: 'k' }).values;
  assert.deepEqual(t.result, { n: 304.66, u: 'K' }); // 3039.75 / (1.2 x 8.314462618) = 304.665
  assert.deepEqual(t.celsius, { n: 31.51, u: '°C' });
  const psi = snIdealGas({ solve: 'p', pUnit: 'psi', volume: 1, vUnit: 'ft3', moles: 1, temperature: 68, tUnit: 'f' }).values;
  assert.deepEqual(psi.result, { n: 12.4842, u: 'psi' }); // 8.314462618 x 293.15 / 0.028316846592 = 86,075.7 Pa / 6894.757
});

test('ideal gas: bad input codes', () => {
  const base = { solve: 'v', pressure: 100, pUnit: 'kpa', moles: 1, temperature: 20, tUnit: 'c', vUnit: 'l' };
  assert.deepEqual(code(snIdealGas, { ...base, temperature: -300 }), ['below_absolute_zero', 'temperature']);
  assert.deepEqual(code(snIdealGas, { ...base, temperature: -10, tUnit: 'k' }), ['below_absolute_zero', 'temperature']);
  assert.deepEqual(code(snIdealGas, { ...base, solve: 'x' }), ['invalid_option', 'solve']);
  assert.deepEqual(code(snIdealGas, { ...base, pUnit: 'mmhg' }), ['invalid_option', 'pUnit']);
  assert.deepEqual(code(snIdealGas, { ...base, tUnit: 'r' }), ['invalid_option', 'tUnit']);
  assert.deepEqual(code(snIdealGas, { ...base, pressure: 0 }), ['below_min', 'pressure']);
  assert.deepEqual(code(snIdealGas, { ...base, moles: 2e9 }), ['above_max', 'moles']);
  assert.deepEqual(code(snIdealGas, { ...base, molarMass: 0 }), ['below_min', 'molarMass']);
  assert.equal(code(snIdealGas, { ...base, volume: undefined }), null); // the solved field is ignored
});

// ---- 3. density ---------------------------------------------------------------------

test('density: 270 g in 100 cm³ = 2.7 g/cm³, and the other two directions', () => {
  const v = snDensity({ solve: 'density', mass: 270, massUnit: 'g', volume: 100, volUnit: 'cm3', densUnit: 'gcm3' }).values;
  assert.deepEqual(v.result, { n: 2.7, u: 'g/cm³' });
  assert.deepEqual(v.kgm3, { n: 2700, u: 'kg/m³' });
  assert.deepEqual(v.lbft3, { n: 168.555, u: 'lb/ft³' }); // 2700 / 16.0184634
  assert.equal(v.sg, 2.7);
  assert.equal(v.water, 'sinks');
  assert.deepEqual(v.rows.find((r) => r.unit === 'lbgal').value, { n: 22.5326, u: 'lb/US gal' });
  assert.deepEqual(snDensity({ solve: 'mass', density: 0.91, densUnit: 'gcm3', volume: 2, volUnit: 'l', massUnit: 'kg' }).values.result, { n: 1.82, u: 'kg' });
  assert.deepEqual(snDensity({ solve: 'volume', mass: 1, massUnit: 'kg', density: 19.3, densUnit: 'gcm3', volUnit: 'cm3' }).values.result, { n: 51.8135, u: 'cm³' });
  // 1 g/cm³ is 62.428 lb/ft³ and floats level with water
  const w = snDensity({ solve: 'density', mass: 1, massUnit: 'kg', volume: 1, volUnit: 'l', densUnit: 'lbft3' }).values;
  assert.deepEqual(w.result, { n: 62.428, u: 'lb/ft³' });
  assert.equal(w.water, 'same');
  assert.equal(snDensity({ solve: 'density', mass: 1, massUnit: 'lb', volume: 1, volUnit: 'gal', densUnit: 'kgm3' }).values.water, 'floats'); // 119.8 kg/m³
});

test('density: bad input codes', () => {
  const base = { solve: 'density', mass: 1, massUnit: 'kg', volume: 1, volUnit: 'l', densUnit: 'gcm3' };
  assert.deepEqual(code(snDensity, { ...base, solve: 'weight' }), ['invalid_option', 'solve']);
  assert.deepEqual(code(snDensity, { ...base, massUnit: 'st' }), ['invalid_option', 'massUnit']);
  assert.deepEqual(code(snDensity, { ...base, volume: 0 }), ['below_min', 'volume']);
  assert.deepEqual(code(snDensity, { ...base, solve: 'mass', density: 2e6 }), ['above_max', 'density']);
});

// ---- 4. kinetic energy ----------------------------------------------------------------

test('kinetic energy: 1,500 kg at 100 km/h = 578.704 kJ', () => {
  const v = snKineticEnergy({ solve: 'energy', mass: 1500, mUnit: 'kg', speed: 100, vUnit: 'kmh', eUnit: 'kj' }).values;
  assert.deepEqual(v.result, { n: 578.704, u: 'kJ' }); // 0.5 x 1500 x (100 / 3.6)²
  assert.deepEqual(v.kwh, { n: 0.160751, u: 'kWh' });
  assert.deepEqual(v.kcal, { n: 138.314, u: 'kcal' });
  assert.deepEqual(v.momentum, { n: 41666.7, u: 'kg m/s' });
  assert.deepEqual(v.dropHeight, { n: 39.3409, u: 'm' }); // v² / 2g
  assert.deepEqual(v.rows.map((r) => r.ratio), [0.25, 1, 2.25, 4, 9]);
  assert.deepEqual(v.rows[3].energy, { n: 2.31481, u: 'MJ' });
});

test('kinetic energy: truck in kWh, ball speed and mass', () => {
  assert.deepEqual(snKineticEnergy({ solve: 'energy', mass: 40, mUnit: 't', speed: 80, vUnit: 'kmh', eUnit: 'kwh' }).values.result, { n: 2.74348, u: 'kWh' }); // 9,876,543 J
  const b = snKineticEnergy({ solve: 'speed', energy: 140, eUnit: 'j', mass: 0.145, mUnit: 'kg', vUnit: 'mph' }).values;
  assert.deepEqual(b.ms, { n: 43.9435, u: 'm/s' }); // √(280 / 0.145)
  assert.deepEqual(b.result, { n: 98.2989, u: 'mph' });
  assert.deepEqual(snKineticEnergy({ solve: 'mass', energy: 1000, eUnit: 'j', speed: 10, vUnit: 'ms', mUnit: 'kg' }).values.result, { n: 20, u: 'kg' });
  assert.deepEqual(snKineticEnergy({ solve: 'mass', energy: 1, eUnit: 'kcal', speed: 1, vUnit: 'ms', mUnit: 'lb' }).values.result, { n: 18448.3, u: 'lb' }); // 8368 kg
  assert.deepEqual(code(snKineticEnergy, { solve: 'energy', mass: 1, speed: 0 }), ['below_min', 'speed']);
  assert.deepEqual(code(snKineticEnergy, { solve: 'energy', mass: 1, speed: 1, vUnit: 'c' }), ['invalid_option', 'vUnit']);
  assert.deepEqual(code(snKineticEnergy, { solve: 'power', mass: 1, speed: 1 }), ['invalid_option', 'solve']);
});

// ---- 5. wavelength and frequency --------------------------------------------------------

test('wave: green light at 550 nm', () => {
  const v = snWave({ medium: 'light', value: 550, unit: 'nm' }).values;
  assert.deepEqual(v.result, { n: 545.077, u: 'THz' }); // 299792458 / 550e-9
  assert.deepEqual(v.photonEv, { n: 2.25426, u: 'eV' }); // 1239.842 / 550
  assert.equal(v.photonJ, '3.612 × 10⁻¹⁹ J');
  assert.deepEqual(v.kjPerMol, { n: 217.503, u: 'kJ/mol' });
  assert.deepEqual(v.period, { n: 1.8346, u: 'fs' });
  assert.deepEqual(v.speed, { n: 299792458, u: 'm/s' });
  assert.equal(v.band, 'visible');
});

test('wave: radio, Wi-Fi, photon energy in, sound and a custom speed', () => {
  const w = snWave({ medium: 'light', value: 2.4, unit: 'ghz' }).values;
  assert.deepEqual(w.result, { n: 124.914, u: 'mm' });
  assert.equal(w.band, 'microwave');
  assert.equal(snWave({ medium: 'light', value: 100, unit: 'mhz' }).values.band, 'radio');
  assert.deepEqual(snWave({ medium: 'light', value: 2, unit: 'ev' }).values.result, { n: 619.921, u: 'nm' }); // 1239.842 / 2
  assert.equal(snWave({ medium: 'light', value: 10, unit: 'um' }).values.band, 'infrared');
  assert.equal(snWave({ medium: 'light', value: 300, unit: 'nm' }).values.band, 'uv');
  const s = snWave({ medium: 'air', value: 440, unit: 'hz' }).values;
  assert.deepEqual(s.result, { n: 780.084, u: 'mm' }); // 343.237 / 440
  assert.equal(s.band, 'audible');
  assert.equal(s.photonEv, null);
  assert.equal(snWave({ medium: 'water', value: 40, unit: 'khz' }).values.band, 'ultrasound');
  assert.deepEqual(snWave({ medium: 'water', value: 1482, unit: 'hz' }).values.result, { n: 1, u: 'm' });
  assert.deepEqual(snWave({ medium: 'custom', speed: 1500, value: 3, unit: 'm' }).values.result, { n: 500, u: 'Hz' });
  assert.deepEqual(code(snWave, { medium: 'air', value: 2, unit: 'ev' }), ['invalid_option', 'unit']);
  assert.deepEqual(code(snWave, { medium: 'custom', value: 2, unit: 'm' }), ['required', 'speed']);
  assert.deepEqual(code(snWave, { medium: 'vacuum', value: 2, unit: 'm' }), ['invalid_option', 'medium']);
  assert.deepEqual(code(snWave, { medium: 'light', value: 0, unit: 'nm' }), ['below_min', 'value']);
});

// ---- 6. Ohm's law ----------------------------------------------------------------------

test('ohm: every pair of known values', () => {
  const vr = snOhmsLaw({ known: 'vr', voltage: 12, resistance: 6 }).values;
  assert.deepEqual([vr.result, vr.current, vr.power], [{ n: 2, u: 'A' }, { n: 2, u: 'A' }, { n: 24, u: 'W' }]);
  assert.equal(vr.rows[1].how, 'I = V / R');
  const vp = snOhmsLaw({ known: 'vp', voltage: 230, power: 60 }).values;
  assert.deepEqual(vp.current, { n: 260.87, u: 'mA' }); // 60 / 230
  assert.deepEqual(vp.resistance, { n: 881.667, u: 'Ω' }); // 230² / 60
  const vi = snOhmsLaw({ known: 'vi', voltage: 3, current: 20, ampUnit: 'ma' }).values;
  assert.deepEqual([vi.result, vi.power], [{ n: 150, u: 'Ω' }, { n: 60, u: 'mW' }]);
  const ir = snOhmsLaw({ known: 'ir', current: 0.5, resistance: 220 }).values;
  assert.deepEqual([ir.voltage, ir.power], [{ n: 110, u: 'V' }, { n: 55, u: 'W' }]);
  const ip = snOhmsLaw({ known: 'ip', current: 2, power: 100 }).values;
  assert.deepEqual([ip.voltage, ip.resistance], [{ n: 50, u: 'V' }, { n: 25, u: 'Ω' }]);
  const rp = snOhmsLaw({ known: 'rp', resistance: 100, power: 1 }).values;
  assert.deepEqual([rp.current, rp.voltage], [{ n: 100, u: 'mA' }, { n: 10, u: 'V' }]);
  const k = snOhmsLaw({ known: 'vr', voltage: 11, voltUnit: 'kv', resistance: 1, ohmUnit: 'mohm' }).values;
  assert.deepEqual([k.current, k.power], [{ n: 11, u: 'mA' }, { n: 121, u: 'W' }]);
});

test('ohm: bad input codes', () => {
  assert.deepEqual(code(snOhmsLaw, { known: 'vv', voltage: 1, resistance: 1 }), ['invalid_option', 'known']);
  assert.deepEqual(code(snOhmsLaw, { known: 'vr', voltage: 0, resistance: 1 }), ['below_min', 'voltage']);
  assert.deepEqual(code(snOhmsLaw, { known: 'vr', voltage: 1, resistance: 1, ohmUnit: 'gohm' }), ['invalid_option', 'ohmUnit']);
  assert.equal(code(snOhmsLaw, { known: 'vr', voltage: 1, resistance: 1, current: -5 }), null); // unused fields are ignored
});

// ---- 7. watt-hours ----------------------------------------------------------------------

test('watt-hours: energy, mAh both ways, runtime and cost', () => {
  const e = snWattHours({ mode: 'energy', power: 60, hours: 5, volts: 3.7 }).values;
  assert.deepEqual(e.result, { n: 300, u: 'Wh' });
  assert.deepEqual(e.kwh, { n: 0.3, u: 'kWh' });
  assert.deepEqual(e.joules, { n: 1.08, u: 'MJ' });
  assert.equal(e.mah, null);
  assert.equal(e.cost, null);
  assert.deepEqual(e.rows[1], { volts: { n: 5, u: 'V' }, mah: { n: 60000, u: 'mAh' } });
  const h = snWattHours({ mode: 'energy', power: 2000, hours: 3, volts: 3.7, price: 0.3 }).values;
  assert.deepEqual(h.result, { n: 6, u: 'kWh' });
  assert.equal(h.cost, 1.8);
  assert.deepEqual(snWattHours({ mode: 'toWh', mah: 20000, volts: 3.7 }).values.result, { n: 74, u: 'Wh' });
  assert.deepEqual(snWattHours({ mode: 'toMah', wh: 100, volts: 3.7 }).values.result, { n: 27027, u: 'mAh' });
  const r = snWattHours({ mode: 'runtime', wh: 74, power: 10, efficiency: 85, volts: 3.7 }).values;
  assert.deepEqual(r.result, { n: 6.29, u: 'h' }); // 74 x 0.85 / 10
  assert.equal(r.runtime, 377);
  assert.equal(snWattHours({ mode: 'runtime', wh: 74, power: 10, volts: 3.7 }).values.runtime, 444); // 7 h 24 min
});

test('watt-hours: bad input codes', () => {
  assert.deepEqual(code(snWattHours, { mode: 'cost', volts: 3.7 }), ['invalid_option', 'mode']);
  assert.deepEqual(code(snWattHours, { mode: 'runtime', wh: 1, power: 1, efficiency: 0, volts: 3.7 }), ['below_min', 'efficiency']);
  assert.deepEqual(code(snWattHours, { mode: 'toWh', mah: 1, volts: 0 }), ['below_min', 'volts']);
  assert.deepEqual(code(snWattHours, { mode: 'energy', power: 1, hours: 1, volts: 3.7, price: -1 }), ['below_min', 'price']);
});

// ---- 8. force ----------------------------------------------------------------------------

test('force: F = m a, mass, acceleration, weight and g-force', () => {
  const v = snForce({ mode: 'force', mass: 1500, accel: 3 }).values;
  assert.deepEqual(v.result, { n: 4500, u: 'N' });
  assert.deepEqual(v.newtons, { n: 4.5, u: 'kN' });
  assert.deepEqual(v.lbf, { n: 1011.64, u: 'lbf' }); // 4500 / 4.4482216
  assert.deepEqual(v.gforce, { n: 0.305915, u: 'g' });
  assert.deepEqual(snForce({ mode: 'mass', force: 1000, accel: 2 }).values.result, { n: 500, u: 'kg' });
  // 10 lbf on 1 lb accelerates at exactly 10 g
  assert.deepEqual(snForce({ mode: 'accel', force: 10, fUnit: 'lbf', mass: 1, mUnit: 'lb', aUnit: 'g' }).values.result, { n: 10, u: 'g' });
  const m = snForce({ mode: 'weight', mass: 70, body: 'moon' }).values;
  assert.deepEqual(m.result, { n: 112, u: 'N' });
  assert.deepEqual(m.kgf, { n: 11.4208, u: 'kgf' });
  assert.deepEqual(m.rows[0].newtons, { n: 686.465, u: 'N' }); // 70 x 9.80665
  assert.deepEqual(m.rows.find((r) => r.body === 'mars').scale, { n: 26.4106, u: 'kg' });
  const g = snForce({ mode: 'gforce', accel: 25, aUnit: 'kmhs' }).values;
  assert.deepEqual(g.result, { n: 0.708136, u: 'g' }); // 6.9444 / 9.80665
  assert.equal(g.newtons, null);
  assert.equal(g.rows[0].newtons, null);
});

test('force: Pluto uses the NASA Planetary Fact Sheet gravity, 0.6 m/s2', () => {
  // The fact sheet lists Pluto at 0.6 m/s2 (0.62 on the Pluto sheet), after the
  // New Horizons mass and diameter; 0.7 was the older value.
  const p = snForce({ mode: 'weight', mass: 70, body: 'pluto' }).values;
  assert.deepEqual(p.result, { n: 42, u: 'N' });
  assert.deepEqual(p.rows.find((r) => r.body === 'pluto').gravity, { n: 0.6, u: 'm/s²' });
});

test('force: bad input codes', () => {
  assert.deepEqual(code(snForce, { mode: 'torque', mass: 1, accel: 1 }), ['invalid_option', 'mode']);
  assert.deepEqual(code(snForce, { mode: 'weight', mass: 1, body: 'sun' }), ['invalid_option', 'body']);
  assert.deepEqual(code(snForce, { mode: 'force', mass: 0, accel: 1 }), ['below_min', 'mass']);
  assert.deepEqual(code(snForce, { mode: 'mass', force: 2e10, accel: 1 }), ['above_max', 'force']);
});

// ---- 9. one-rep max -----------------------------------------------------------------------

test('one-rep max: 100 kg x 5 by Epley, Brzycki and Lombardi', () => {
  const v = snOneRepMax({ weight: 100, unit: 'kg', reps: 5, roundTo: '0' }).values;
  assert.deepEqual(v.epley, { n: 116.7, u: 'kg' }); // 100 x (1 + 5/30)
  assert.deepEqual(v.brzycki, { n: 112.5, u: 'kg' }); // 100 x 36 / 32
  assert.deepEqual(v.lombardi, { n: 117.5, u: 'kg' }); // 100 x 5^0.1 = 117.46
  assert.deepEqual(v.oneRm, { n: 115.5, u: 'kg' }); // average 115.54
  assert.deepEqual(v.spread, { n: 5, u: 'kg' });
  assert.deepEqual(v.rows[4], { pct: 80, load: { n: 92.4, u: 'kg' }, reps: 8 }); // 30 x (1/0.8 - 1) = 7.5
  assert.deepEqual(v.rows.map((r) => r.reps), [1, 2, 3, 5, 8, 10, 13, 16, 20, 25, 30]);
});

test('one-rep max: pounds with plate rounding, a single rep, bad input codes', () => {
  const v = snOneRepMax({ weight: 225, unit: 'lb', reps: 8, roundTo: '5' }).values;
  assert.deepEqual(v.oneRm, { n: 280.4, u: 'lb' }); // (285 + 279.31 + 277.01) / 3
  assert.deepEqual(v.rows[0].load, { n: 280, u: 'lb' });
  assert.deepEqual(v.rows[4].load, { n: 225, u: 'lb' }); // 224.35 to the nearest 5
  assert.deepEqual(snOneRepMax({ weight: 60, unit: 'kg', reps: 10, roundTo: '2.5' }).values.rows[0].load, { n: 77.5, u: 'kg' }); // 78.5
  assert.deepEqual(snOneRepMax({ weight: 140, unit: 'kg', reps: 1 }).values.oneRm, { n: 140, u: 'kg' });
  assert.deepEqual(code(snOneRepMax, { weight: 100, reps: 16 }), ['above_max', 'reps']);
  assert.deepEqual(code(snOneRepMax, { weight: 100, reps: 2.5 }), ['not_an_integer', 'reps']);
  assert.deepEqual(code(snOneRepMax, { weight: 0, reps: 5 }), ['below_min', 'weight']);
  assert.deepEqual(code(snOneRepMax, { weight: 100, reps: 5, roundTo: '3' }), ['invalid_option', 'roundTo']);
  assert.deepEqual(code(snOneRepMax, { weight: 100, reps: 5, unit: 'st' }), ['invalid_option', 'unit']);
});

// ---- 10. half-life --------------------------------------------------------------------------

test('half-life: remaining, time, half-life and starting amount', () => {
  const v = snHalfLife({ solve: 'remaining', initial: 100, elapsed: 25, halfLife: 10, timeUnit: 'y' }).values;
  assert.deepEqual(v.result, { n: 17.6777, u: '' }); // 100 x 0.5^2.5
  assert.equal(v.halfLives, 2.5);
  assert.deepEqual(v.lambda, { n: 0.0693147, u: 'per year' });
  assert.deepEqual(v.meanLife, { n: 14.427, u: 'years' });
  assert.deepEqual(v.rows[2], { k: 3, time: { n: 30, u: 'years' }, left: { n: 12.5, u: '' }, pct: 12.5 });
  assert.deepEqual(snHalfLife({ solve: 'time', initial: 100, remaining: 25, halfLife: 5730, timeUnit: 'y' }).values.result, { n: 11460, u: 'years' });
  const h = snHalfLife({ solve: 'halfLife', initial: 800, remaining: 100, elapsed: 24, timeUnit: 'h' }).values;
  assert.deepEqual(h.result, { n: 8, u: 'h' });
  assert.deepEqual(h.lambda.u, 'per h');
  assert.deepEqual(snHalfLife({ solve: 'initial', remaining: 25, elapsed: 20, halfLife: 10, timeUnit: 'd' }).values.result, { n: 100, u: '' });
  assert.deepEqual(snHalfLife({ solve: 'time', initial: 50, remaining: 50, halfLife: 3, timeUnit: 's' }).values.result, { n: 0, u: 's' });
});

test('half-life: bad input codes', () => {
  assert.deepEqual(code(snHalfLife, { solve: 'time', initial: 10, remaining: 20, halfLife: 1 }), ['above_max', 'remaining']);
  assert.deepEqual(code(snHalfLife, { solve: 'halfLife', initial: 10, remaining: 10, elapsed: 1 }), ['above_max', 'remaining']);
  assert.deepEqual(code(snHalfLife, { solve: 'remaining', initial: 10, elapsed: 1, halfLife: 0 }), ['below_min', 'halfLife']);
  assert.deepEqual(code(snHalfLife, { solve: 'initial', remaining: 1, elapsed: 1e12, halfLife: 1 }), ['above_max', 'elapsed']);
  assert.deepEqual(code(snHalfLife, { solve: 'remaining', initial: 10, elapsed: 1, halfLife: 1, timeUnit: 'week' }), ['invalid_option', 'timeUnit']);
  assert.deepEqual(code(snHalfLife, { solve: 'decay', initial: 10, elapsed: 1, halfLife: 1 }), ['invalid_option', 'solve']);
});

// ---- 11. speed of sound -------------------------------------------------------------------

test('speed of sound: 331.3 m/s at 0 °C, 343.2 m/s at 20 °C, lightning distance', () => {
  assert.equal(Math.round(snSoundInAir(273.15) * 100) / 100, 331.32); // √(1.4 x 8.314462618 x 273.15 / 0.0289644)
  const v = snSpeedOfSound({ temperature: 20, tUnit: 'c', delay: 3 }).values;
  assert.deepEqual(v.ms, { n: 343.24, u: 'm/s' });
  assert.deepEqual(v.kmh, { n: 1235.7, u: 'km/h' });
  assert.deepEqual(v.mph, { n: 767.8, u: 'mph' });
  assert.deepEqual(v.secPerKm, { n: 2.913, u: 's' });
  assert.deepEqual(v.distanceKm, { n: 1.03, u: 'km' }); // 3 x 343.24
  assert.deepEqual(v.distanceMi, { n: 0.64, u: 'mi' });
  assert.deepEqual(v.rows.map((r) => r.what), ['air', 'water', 'steel']);
  assert.deepEqual(snSpeedOfSound({ temperature: 68, tUnit: 'f' }).values.ms, { n: 343.24, u: 'm/s' });
  assert.equal(snSpeedOfSound({ temperature: 68, tUnit: 'f' }).values.distanceKm, null);
  assert.deepEqual(snSpeedOfSound({ temperature: 14, tUnit: 'f', delay: 10 }).values.distanceKm, { n: 3.25, u: 'km' }); // -10 °C: 325.2 m/s
  assert.deepEqual(code(snSpeedOfSound, { temperature: -101, tUnit: 'c' }), ['below_min', 'temperature']);
  assert.deepEqual(code(snSpeedOfSound, { temperature: 20, tUnit: 'k' }), ['invalid_option', 'tUnit']);
  assert.deepEqual(code(snSpeedOfSound, { temperature: 20, tUnit: 'c', delay: 301 }), ['above_max', 'delay']);
});

// ---- 12. energy converter -------------------------------------------------------------------

test('energy: 1 kWh, food Calories, BTU and electronvolts', () => {
  const v = snEnergyConvert({ value: 1, from: 'kwh' }).values;
  assert.equal(v.result, '3.6 MJ');
  assert.equal(v.joules, '3,600,000 J');
  assert.equal(v.kcal, '860.421 kcal'); // 3.6e6 / 4184
  assert.equal(v.btu, '3,412.14 BTU'); // 3.6e6 / 1055.05585262
  assert.equal(v.rows.find((r) => r.unit === 'ev').value, '2.2469 × 10²⁵ eV');
  assert.equal(v.rows.find((r) => r.unit === 'ftlb').perOne, '1.35582 J');
  assert.equal(snEnergyConvert({ value: 2000, from: 'kcal' }).values.result, '8,368 kJ');
  assert.equal(snEnergyConvert({ value: 12000, from: 'btu' }).values.result, '3.51685 kWh');
  assert.equal(snEnergyConvert({ value: 1, from: 'ev' }).values.result, '1.6022 × 10⁻¹⁹ J');
  assert.equal(snEnergyConvert({ value: 0, from: 'j' }).values.result, '0 cal');
  assert.deepEqual(code(snEnergyConvert, { value: 1, from: 'therm' }), ['invalid_option', 'from']);
  assert.deepEqual(code(snEnergyConvert, { value: -1, from: 'j' }), ['below_min', 'value']);
});

// ---- pages: defaults and examples reproduce the answers ------------------------------------------

test('pages: the worked numbers in the answers come out of the defaults and examples', () => {
  assert.deepEqual(runEx('molecular-weight-calculator').values.molarMass, { n: 74.092, u: 'g/mol' });
  assert.deepEqual(runEx('molecular-weight-calculator', 'copper-sulfate').values.molarMass, { n: 249.677, u: 'g/mol' });
  assert.deepEqual(runEx('ideal-gas-law-calculator').values.result, { n: 22.414, u: 'L' });
  assert.deepEqual(runEx('density-calculator').values.lbft3, { n: 168.555, u: 'lb/ft³' });
  assert.deepEqual(runEx('kinetic-energy-calculator').values.result, { n: 578.704, u: 'kJ' });
  assert.deepEqual(runEx('wavelength-frequency-calculator').values.result, { n: 545.077, u: 'THz' });
  assert.deepEqual(runEx('ohms-law-calculator', 'lamp').values.resistance, { n: 881.667, u: 'Ω' });
  assert.deepEqual(runEx('watt-hour-calculator').values.result, { n: 300, u: 'Wh' });
  assert.equal(runEx('watt-hour-calculator', 'heater').values.cost, 1.8);
  assert.deepEqual(runEx('force-calculator', 'moon-weight').values.kgf, { n: 11.4208, u: 'kgf' });
  assert.deepEqual(runEx('one-rep-max-calculator').values.oneRm, { n: 115.5, u: 'kg' });
  assert.deepEqual(runEx('half-life-calculator', 'carbon-14').values.result, { n: 11460, u: 'years' });
  assert.deepEqual(runEx('speed-of-sound-calculator').values.distanceKm, { n: 1.03, u: 'km' });
  assert.equal(runEx('energy-converter', 'btu').values.result, '3.51685 kWh');
  // the form rejects a formula the engine cannot read with the engine's code
  const bad = runTool(tool('molecular-weight-calculator'), { formula: 'Qq', amount: 1, amountUnit: 'g' });
  assert.deepEqual([bad.ok, bad.errorCode, bad.field], [false, 'unknown_element', 'formula']);
});
