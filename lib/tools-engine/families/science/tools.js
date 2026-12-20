// Family science: tool definitions (owned by its builder).
//
// Physics and chemistry calculators for school, the workshop and everyday
// questions: molar mass, the ideal gas law, density, kinetic energy, waves,
// Ohm's law, watt-hours, force and weight, one-rep max, half-life, the speed
// of sound and energy units. Ids use the SN prefix. HOLD until the owner
// approves them. No research figures here (this repository is public).

import { schemaField as f } from '../../core.js';
import { SN_FORMULA_MAX, SN_1RM_MAX_REPS } from './engines.js';

const NIST = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };
const CODATA = { name: 'NIST: CODATA values of the fundamental physical constants (exact SI values)', url: 'https://physics.nist.gov/cuu/Constants/' };
const SI = { name: 'BIPM: The International System of Units (SI Brochure, 9th edition)', url: 'https://www.bipm.org/en/publications/si-brochure' };
const CIAAW = { name: 'IUPAC Commission on Isotopic Abundances and Atomic Weights (CIAAW): standard atomic weights', url: 'https://www.ciaaw.org/atomic-weights.htm' };
const NASA_PLANETS = { name: 'NASA Goddard Space Flight Center: Planetary Fact Sheet (metric)', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/' };
const STD_ATM = { name: 'NASA Technical Reports Server: U.S. Standard Atmosphere, 1976', url: 'https://ntrs.nasa.gov/citations/19770009539' };

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const common = { status: 'HOLD', researchDecision: 'RECONCILIATION_2026_12_19_VALIDATED', riskClass: 'low', batch: 24, engineId: 'EVERYDAY', category: 'everyday', family: 'science' };
const q = (path, label) => ({ path, format: 'qty', label });

export function TOOLS(currency) {
  return [
    // ---- 1. Molar mass ----------------------------------------------------------
    {
      ...common, id: 'SN001', slug: 'molecular-weight-calculator', fn: 'snMolarMass',
      sourceIds: [], sources: [CIAAW, CODATA],
      name: 'Molecular Weight Calculator', line: 'Molar mass of any chemical formula',
      title: 'Molecular Weight Calculator: Molar Mass in g/mol | LIVDAR',
      description: 'Molar mass of a chemical formula with brackets and hydrates, such as Ca(OH)2 or CuSO4*5H2O, with each element\'s share and grams to moles.',
      h1: 'Molecular weight (molar mass) calculator',
      intro: 'Type a formula with element symbols and counts. Brackets and hydrates work: write the hydrate dot as * (CuSO4*5H2O). Add an amount to convert grams and moles.',
      inputs: [
        f('formula', 'text', { label: 'Chemical formula', default: 'Ca(OH)2', maxLength: SN_FORMULA_MAX, hint: 'Symbols are case sensitive: Co is cobalt, CO is carbon monoxide. Brackets ( ) and [ ] can be nested.' }),
        f('amount', 'number', { label: 'Amount to convert (optional)', required: false, default: 10, exclusiveMin: 0, max: 1e9 }),
        f('amountUnit', 'select', {
          label: 'Amount in', default: 'g',
          options: opts([['g', 'grams (g)'], ['mg', 'milligrams (mg)'], ['kg', 'kilograms (kg)'], ['mol', 'moles (mol)'], ['mmol', 'millimoles (mmol)']]),
          presets: { g: { amount: 10 }, mg: { amount: 500 }, kg: { amount: 1 }, mol: { amount: 1 }, mmol: { amount: 100 } },
        }),
      ],
      output: {
        headline: q('molarMass', 'Molar mass'),
        stats: [
          q('grams', 'Mass'), q('moles', 'Amount of substance'),
          { path: 'particles', format: 'text', label: 'Formula units (molecules)' },
          { path: 'atoms', format: 'int', label: 'Atoms in the formula' }, { path: 'elements', format: 'int', label: 'Different elements' },
          q('kgPerMol', 'Molar mass in SI units'),
        ],
        table: { path: 'rows', columns: [{ path: 'symbol', label: 'Element', format: 'text' }, { path: 'name', label: 'Name', format: 'text' }, { path: 'count', label: 'Atoms', format: 'int' }, { path: 'weight', label: 'Atomic weight', format: 'num3' }, { path: 'mass', label: 'Mass (g/mol)', format: 'num3' }, { path: 'share', label: 'Share of the mass', format: 'pct' }] },
      },
      answer: 'Add up the atomic weights of every atom in the formula. Ca(OH)2 has 1 calcium, 2 oxygen and 2 hydrogen atoms: 40.078 + 2 x 15.999 + 2 x 1.008 = 74.092 g/mol, so 10 g of it is 10 / 74.092 = 0.135 mol. Copper sulfate pentahydrate, CuSO4*5H2O, is 249.677 g/mol, of which the five waters are 90.075.',
      method: [
        'Molar mass M = the sum of count x standard atomic weight over every element. A number after a symbol or a closing bracket multiplies it; a number in front of a hydrate part (5H2O) multiplies that whole part.',
        'Atomic weights are the IUPAC 2021 abridged standard atomic weights (CIAAW), for example H 1.008, C 12.011, N 14.007, O 15.999, Na 22.990, S 32.06, Cl 35.45 and Ca 40.078. Elements with no stable isotope (Tc, Pm, Po, At, Rn, Fr, Ra, Ac, Np, Pu) have no standard atomic weight: the mass number of a long lived isotope is used, as in most periodic tables, and the table marks them.',
        'Moles = mass / M and mass = moles x M. Formula units = moles x the Avogadro constant, 6.02214076 x 10²³ per mole (exact in the SI since 2019, CODATA 2018). The molar mass in g/mol equals the mass of one molecule in daltons.',
        'Share of an element = its count x atomic weight / M x 100.',
      ],
      limits: [
        'Abridged atomic weights are rounded to five significant figures, and natural samples vary in isotopic composition (lithium, boron, sulfur and lead most), so the last decimal of a molar mass is not exact. Isotope labelled compounds need exact isotope masses instead.',
        'Charges, isotope labels such as 13C and abbreviations such as Me, Et or Ph are not read: write every element out. Elements up to plutonium are known; a symbol outside the list is rejected.',
      ],
      examples: [
        { id: 'calcium-hydroxide', title: 'Calcium hydroxide, Ca(OH)2, 10 g', input: { formula: 'Ca(OH)2', amount: 10, amountUnit: 'g' } },
        { id: 'copper-sulfate', title: 'Copper sulfate pentahydrate, CuSO4*5H2O, 1 mol', input: { formula: 'CuSO4*5H2O', amount: 1, amountUnit: 'mol' } },
        { id: 'glucose', title: 'Glucose, C6H12O6, 500 mg', input: { formula: 'C6H12O6', amount: 500, amountUnit: 'mg' } },
      ],
      cta: 'pulse', cta2: 'work', related: ['density-calculator', 'ideal-gas-law-calculator', 'grams-to-kg', 'bond-order-calculator'],
    },
    // ---- 2. Ideal gas law -----------------------------------------------------------
    {
      ...common, id: 'SN002', slug: 'ideal-gas-law-calculator', fn: 'snIdealGas',
      sourceIds: ['nistUnits'], sources: [NIST, CODATA],
      name: 'Ideal Gas Law Calculator', line: 'Solve PV = nRT for any variable',
      title: 'Ideal Gas Law Calculator: Solve PV = nRT | LIVDAR',
      description: 'Solve PV = nRT for pressure, volume, moles or temperature, in kPa, atm, bar or psi, litres or m³ and °C, K or °F, with the mass and density of the gas.',
      h1: 'Ideal gas law calculator (PV = nRT)',
      intro: 'Pick the variable to find and enter the other three; the value in the field you are solving for is ignored. Add the molar mass of the gas to get its mass and density.',
      terms: { p: 'Pressure P', v: 'Volume V', n: 'Amount n', t: 'Temperature T', solved: 'Calculated', given: 'Entered' },
      inputs: [
        f('solve', 'select', { label: 'Find', default: 'v', options: opts([['p', 'Pressure (P)'], ['v', 'Volume (V)'], ['n', 'Amount of gas in moles (n)'], ['t', 'Temperature (T)']]) }),
        f('pressure', 'number', { label: 'Pressure P (absolute)', default: 101.325, exclusiveMin: 0, max: 1e9 }),
        f('pUnit', 'select', {
          label: 'Pressure unit', default: 'kpa', options: opts([['kpa', 'kilopascals (kPa)'], ['pa', 'pascals (Pa)'], ['bar', 'bar'], ['atm', 'atmospheres (atm)'], ['psi', 'psi']]),
          presets: { kpa: { pressure: 101.325 }, pa: { pressure: 101325 }, bar: { pressure: 1.01325 }, atm: { pressure: 1 }, psi: { pressure: 14.696 } },
        }),
        f('volume', 'number', { label: 'Volume V', default: 22.414, exclusiveMin: 0, max: 1e9 }),
        f('vUnit', 'select', {
          label: 'Volume unit', default: 'l', options: opts([['l', 'litres (L)'], ['ml', 'millilitres (mL)'], ['m3', 'cubic metres (m³)'], ['ft3', 'cubic feet (ft³)']]),
          presets: { l: { volume: 22.414 }, ml: { volume: 22414 }, m3: { volume: 0.022414 }, ft3: { volume: 0.7915 } },
        }),
        f('moles', 'number', { label: 'Amount of gas n', suffix: 'mol', default: 1, exclusiveMin: 0, max: 1e9 }),
        f('temperature', 'number', { label: 'Temperature T', default: 0, min: -459.67, max: 1e5, crossCheck: true }),
        f('tUnit', 'select', {
          label: 'Temperature unit', default: 'c', options: opts([['c', 'degrees Celsius (°C)'], ['k', 'kelvin (K)'], ['f', 'degrees Fahrenheit (°F)']]),
          presets: { c: { temperature: 0 }, k: { temperature: 273.15 }, f: { temperature: 32 } },
        }),
        f('molarMass', 'number', { label: 'Molar mass of the gas (optional)', suffix: 'g/mol', required: false, exclusiveMin: 0, max: 1e6, hint: 'Dry air 28.964, nitrogen N2 28.014, oxygen O2 31.998, carbon dioxide CO2 44.009, helium 4.0026.' }),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [
          q('kpa', 'Pressure in kPa'), q('atm', 'Pressure in atm'), q('psi', 'Pressure in psi'),
          q('litres', 'Volume in litres'), q('m3', 'Volume in m³'), q('mol', 'Amount of gas'),
          q('kelvin', 'Temperature in kelvin'), q('celsius', 'Temperature in °C'), q('molarVolume', 'Volume per mole'),
          q('mass', 'Mass of the gas'), q('density', 'Density of the gas'),
        ],
        table: { path: 'rows', columns: [{ path: 'what', label: 'Variable', format: 'term' }, { path: 'value', label: 'In your unit', format: 'qty' }, { path: 'si', label: 'In SI units', format: 'qty' }, { path: 'solved', label: 'Source', format: 'term' }] },
      },
      answer: 'Rearrange PV = nRT for the unknown. One mole of an ideal gas at 0 °C (273.15 K) and 101.325 kPa takes V = nRT / P = 1 x 8.314462618 x 273.15 / 101,325 = 0.022414 m³, which is 22.414 L. At 25 °C and the same pressure the same mole takes 24.465 L.',
      method: [
        'PV = nRT, so P = nRT / V, V = nRT / P, n = PV / (RT) and T = PV / (nR), with P in pascals, V in cubic metres, n in moles and T in kelvin.',
        'R = 8.314462618 J/(mol K): the Avogadro constant 6.02214076 x 10²³ per mole times the Boltzmann constant 1.380649 x 10⁻²³ J/K, both exact in the SI since 2019 (CODATA 2018).',
        'Units: 1 atm = 101,325 Pa, 1 bar = 100,000 Pa, 1 psi = 6,894.757 Pa (NIST SP 811); 1 L = 0.001 m³, 1 ft³ = 0.028316846592 m³; K = °C + 273.15 and K = (°F - 32) x 5/9 + 273.15.',
        'With a molar mass M: mass = n x M and density = P x M / (R x T).',
      ],
      limits: [
        'Real gases deviate from the ideal gas law at high pressure and close to condensing (steam near boiling, gases at hundreds of bar); use a real gas equation or property tables there.',
        'Enter absolute pressure. A tyre or tank gauge shows the pressure above the atmosphere, so add about 101.3 kPa (14.7 psi) to a gauge reading.',
      ],
      examples: [
        { id: 'molar-volume', title: '1 mol at 0 °C and 101.325 kPa', input: { solve: 'v', pressure: 101.325, pUnit: 'kpa', moles: 1, temperature: 0, tUnit: 'c' } },
        { id: 'air-bottle', title: 'Moles and mass of air in a 2 L bottle at 20 °C', input: { solve: 'n', pressure: 101.325, pUnit: 'kpa', volume: 2, vUnit: 'l', temperature: 20, tUnit: 'c', molarMass: 28.9644 } },
        { id: 'tank-pressure', title: 'Pressure of 2 mol in a 10 L tank at 25 °C', input: { solve: 'p', pUnit: 'bar', volume: 10, vUnit: 'l', moles: 2, temperature: 25, tUnit: 'c' } },
      ],
      cta: 'pulse', cta2: 'work', related: ['psi-to-bar', 'celsius-to-kelvin', 'bar-to-atm', 'molecular-weight-calculator'],
    },
    // ---- 3. Density -------------------------------------------------------------------
    {
      ...common, id: 'SN003', slug: 'density-calculator', fn: 'snDensity',
      sourceIds: ['nistUnits'], sources: [NIST],
      name: 'Density Calculator', line: 'Density, mass or volume from the other two',
      title: 'Density Calculator: Density, Mass and Volume | LIVDAR',
      description: 'Find density from mass and volume, or mass or volume from density, in g/cm³, kg/m³, lb/ft³ and more, and see whether the object floats in water.',
      h1: 'Density calculator',
      intro: 'Pick what to find and enter the other two values in the units you have; the field you are solving for is ignored.',
      terms: {
        floats: 'Floats in water', sinks: 'Sinks in water', same: 'Same density as water',
        gcm3: 'g/cm³ (g/mL, kg/L)', kgm3: 'kg/m³', lbft3: 'lb/ft³', lbin3: 'lb/in³', lbgal: 'lb per US gallon',
      },
      inputs: [
        f('solve', 'select', { label: 'Find', default: 'density', options: opts([['density', 'Density'], ['mass', 'Mass'], ['volume', 'Volume']]) }),
        f('mass', 'number', { label: 'Mass', default: 270, exclusiveMin: 0, max: 1e9 }),
        f('massUnit', 'select', {
          label: 'Mass unit', default: 'g', options: opts([['g', 'grams (g)'], ['kg', 'kilograms (kg)'], ['lb', 'pounds (lb)'], ['oz', 'ounces (oz)']]),
          presets: { g: { mass: 270 }, kg: { mass: 0.27 }, lb: { mass: 0.6 }, oz: { mass: 9.5 } },
        }),
        f('volume', 'number', { label: 'Volume', default: 100, exclusiveMin: 0, max: 1e9 }),
        f('volUnit', 'select', {
          label: 'Volume unit', default: 'cm3', options: opts([['cm3', 'cubic centimetres or millilitres (cm³, mL)'], ['l', 'litres (L)'], ['m3', 'cubic metres (m³)'], ['in3', 'cubic inches (in³)'], ['ft3', 'cubic feet (ft³)'], ['gal', 'US gallons']]),
          presets: { cm3: { volume: 100 }, l: { volume: 0.1 }, m3: { volume: 0.0001 }, in3: { volume: 6.1 }, ft3: { volume: 0.0035 }, gal: { volume: 0.026 } },
        }),
        f('density', 'number', { label: 'Density', default: 2.7, exclusiveMin: 0, max: 1e6 }),
        f('densUnit', 'select', {
          label: 'Density unit', default: 'gcm3', options: opts([['gcm3', 'g/cm³ (g/mL)'], ['kgm3', 'kg/m³'], ['lbft3', 'lb/ft³'], ['lbin3', 'lb/in³'], ['lbgal', 'lb per US gallon']]),
          presets: { gcm3: { density: 2.7 }, kgm3: { density: 2700 }, lbft3: { density: 168.6 }, lbin3: { density: 0.0975 }, lbgal: { density: 22.5 } },
        }),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [
          q('gcm3', 'Density in g/cm³'), q('kgm3', 'Density in kg/m³'), q('lbft3', 'Density in lb/ft³'),
          q('kg', 'Mass in kg'), q('lb', 'Mass in lb'), q('litres', 'Volume in litres'), q('ft3', 'Volume in ft³'),
          { path: 'sg', format: 'num3', label: 'Relative to water (specific gravity)' }, { path: 'water', format: 'term', label: 'In water' },
        ],
        table: { path: 'rows', columns: [{ path: 'unit', label: 'Density unit', format: 'term' }, { path: 'value', label: 'Density', format: 'qty' }] },
      },
      answer: 'Density is mass divided by volume. A 270 g block of 100 cm³ has a density of 270 / 100 = 2.7 g/cm³, which is 2,700 kg/m³ or 168.56 lb/ft³, about the density of aluminium, so it sinks in water. Turned around, mass = density x volume and volume = mass / density.',
      method: [
        'Density = mass / volume; mass = density x volume; volume = mass / density. Every value is converted to kilograms and cubic metres first.',
        'Exact factors (NIST SP 811): 1 lb = 0.45359237 kg, 1 oz = 1/16 lb, 1 in³ = 16.387064 cm³, 1 ft³ = 28.316846592 L, 1 US gallon = 3.785411784 L. So 1 g/cm³ = 1 g/mL = 1 kg/L = 1,000 kg/m³ = 62.428 lb/ft³.',
        'Relative to water = density / 1,000 kg/m³ (the specific gravity, with the round value for water). Below 1 the object floats in water, above 1 it sinks.',
      ],
      limits: [
        'Density changes with temperature, and for gases strongly with pressure. Pure water is about 998 kg/m³ at 20 °C rather than 1,000, so an object very close to 1 can float or sink depending on the water.',
        'For a hollow or porous object or a powder, the result is the bulk density of the whole volume, not the density of the material itself.',
      ],
      examples: [
        { id: 'block', title: 'A 270 g block of 100 cm³', input: { solve: 'density', mass: 270, massUnit: 'g', volume: 100, volUnit: 'cm3' } },
        { id: 'liquid-mass', title: 'Mass of 2 litres of a liquid at 0.91 g/cm³', input: { solve: 'mass', density: 0.91, densUnit: 'gcm3', volume: 2, volUnit: 'l', massUnit: 'kg' } },
        { id: 'metal-volume', title: 'Volume of 1 kg of a metal at 19.3 g/cm³', input: { solve: 'volume', mass: 1, massUnit: 'kg', density: 19.3, densUnit: 'gcm3', volUnit: 'cm3' } },
      ],
      cta: 'pulse', cta2: 'work', related: ['molecular-weight-calculator', 'grams-to-cups-converter', 'volume-converter', 'unit-converter'],
    },
    // ---- 4. Kinetic energy ------------------------------------------------------------
    {
      ...common, id: 'SN004', slug: 'kinetic-energy-calculator', fn: 'snKineticEnergy',
      sourceIds: ['nistUnits'], sources: [NIST],
      name: 'Kinetic Energy Calculator', line: 'KE = 1/2 m v², solved for any variable',
      title: 'Kinetic Energy Calculator: KE = 1/2 mv² | LIVDAR',
      description: 'Kinetic energy from mass and speed, or the mass or speed for a given energy, in J, kJ, kWh or kcal, kg or lb and km/h, mph or m/s, with momentum.',
      h1: 'Kinetic energy calculator',
      intro: 'Pick what to find and enter the other two values; the field you are solving for is ignored. The table shows how the energy grows with the square of the speed.',
      inputs: [
        f('solve', 'select', { label: 'Find', default: 'energy', options: opts([['energy', 'Kinetic energy'], ['mass', 'Mass'], ['speed', 'Speed']]) }),
        f('energy', 'number', { label: 'Kinetic energy', default: 578.7, exclusiveMin: 0, max: 1e12 }),
        f('eUnit', 'select', {
          label: 'Energy unit', default: 'kj', options: opts([['j', 'joules (J)'], ['kj', 'kilojoules (kJ)'], ['wh', 'watt-hours (Wh)'], ['kwh', 'kilowatt-hours (kWh)'], ['cal', 'calories (cal)'], ['kcal', 'kilocalories (kcal)']]),
          presets: { j: { energy: 578704 }, kj: { energy: 578.7 }, wh: { energy: 160.75 }, kwh: { energy: 0.16075 }, cal: { energy: 138313 }, kcal: { energy: 138.31 } },
        }),
        f('mass', 'number', { label: 'Mass', default: 1500, exclusiveMin: 0, max: 1e9 }),
        f('mUnit', 'select', {
          label: 'Mass unit', default: 'kg', options: opts([['kg', 'kilograms (kg)'], ['lb', 'pounds (lb)'], ['t', 'tonnes (t)']]),
          presets: { kg: { mass: 1500 }, lb: { mass: 3300 }, t: { mass: 1.5 } },
        }),
        f('speed', 'number', { label: 'Speed', default: 100, exclusiveMin: 0, max: 1e6 }),
        f('vUnit', 'select', {
          label: 'Speed unit', default: 'kmh', options: opts([['kmh', 'km/h'], ['mph', 'mph'], ['ms', 'm/s'], ['fts', 'ft/s'], ['kn', 'knots']]),
          presets: { kmh: { speed: 100 }, mph: { speed: 62 }, ms: { speed: 27.78 }, fts: { speed: 91 }, kn: { speed: 54 } },
        }),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [
          q('joules', 'Kinetic energy'), q('kwh', 'Energy in kWh'), q('kcal', 'Energy in kcal'),
          q('kg', 'Mass in kg'), q('ms', 'Speed in m/s'), q('kmh', 'Speed in km/h'), q('mph', 'Speed in mph'),
          q('momentum', 'Momentum'), q('dropHeight', 'Same energy as a fall from'),
        ],
        table: { path: 'rows', columns: [{ path: 'factor', label: 'Speed factor', format: 'text' }, { path: 'speed', label: 'Speed', format: 'qty' }, { path: 'energy', label: 'Kinetic energy', format: 'qty' }, { path: 'ratio', label: 'Energy factor', format: 'num2' }] },
      },
      answer: 'Kinetic energy is half the mass times the speed squared. A 1,500 kg car at 100 km/h (27.78 m/s) carries 0.5 x 1,500 x (100 / 3.6)² = 578,704 J, or 578.7 kJ, the same energy as a fall of 39.3 m. At 50 km/h it has a quarter of that, and at 200 km/h four times as much.',
      method: [
        'KE = 1/2 x m x v², with m in kilograms and v in metres per second, gives joules. Solved the other ways: m = 2 x KE / v² and v = √(2 x KE / m).',
        'Units (exact): 1 km/h = 1/3.6 m/s, 1 mph = 0.44704 m/s, 1 knot = 1,852/3,600 m/s, 1 ft/s = 0.3048 m/s, 1 lb = 0.45359237 kg; 1 Wh = 3,600 J, 1 kWh = 3.6 MJ, 1 cal = 4.184 J (thermochemical calorie), 1 kcal = 4,184 J.',
        'Momentum = m x v. The fall height with the same energy is v² / (2g) with g = 9.80665 m/s², ignoring air resistance.',
      ],
      limits: [
        'Only the energy of straight line motion: wheels, flywheels and spinning balls also carry rotational energy, and real braking distances and crash forces depend on much more than this one number.',
        'Classical mechanics: close to the speed of light the formula underestimates the energy, but it is accurate for anything that moves on Earth.',
      ],
      examples: [
        { id: 'car', title: 'A 1,500 kg car at 100 km/h', input: { solve: 'energy', mass: 1500, mUnit: 'kg', speed: 100, vUnit: 'kmh', eUnit: 'kj' } },
        { id: 'truck', title: 'A 40 t truck at 80 km/h, in kWh', input: { solve: 'energy', mass: 40, mUnit: 't', speed: 80, vUnit: 'kmh', eUnit: 'kwh' } },
        { id: 'ball-speed', title: 'Speed of a 0.145 kg ball carrying 140 J', input: { solve: 'speed', energy: 140, eUnit: 'j', mass: 0.145, mUnit: 'kg', vUnit: 'mph' } },
      ],
      cta: 'pulse', cta2: 'stay', related: ['speed-distance-time-calculator', 'kph-to-mph', 'force-calculator', 'energy-converter'],
    },
    // ---- 5. Wavelength and frequency --------------------------------------------------
    {
      ...common, id: 'SN005', slug: 'wavelength-frequency-calculator', fn: 'snWave',
      sourceIds: [], sources: [CODATA, SI],
      name: 'Wavelength and Frequency Calculator', line: 'Wavelength, frequency and photon energy',
      title: 'Wavelength to Frequency Calculator, with Photon Energy | LIVDAR',
      description: 'Convert wavelength to frequency and back for light, radio or sound, with the period, the band and, for light, the photon energy in eV and joules.',
      h1: 'Wavelength and frequency calculator',
      intro: 'Pick the kind of wave, then enter a wavelength, a frequency or (for light) a photon energy: the unit you choose says which one you entered.',
      terms: {
        gamma: 'Gamma rays', xray: 'X-rays', uv: 'Ultraviolet', visible: 'Visible light', infrared: 'Infrared', microwave: 'Microwaves', radio: 'Radio waves',
        infrasound: 'Infrasound (below 20 Hz)', audible: 'Audible sound (20 Hz to 20 kHz)', ultrasound: 'Ultrasound (above 20 kHz)',
        wavelength: 'Wavelength', frequency: 'Frequency', period: 'Period', photonEv: 'Photon energy',
      },
      inputs: [
        f('medium', 'select', { label: 'Wave', default: 'light', options: opts([['light', 'Light and radio waves (in vacuum)'], ['air', 'Sound in air at 20 °C'], ['water', 'Sound in fresh water at 20 °C'], ['custom', 'Another wave speed']]) }),
        f('value', 'number', { label: 'Value', default: 550, exclusiveMin: 0, max: 1e12 }),
        f('unit', 'select', {
          label: 'Unit of the value', default: 'nm',
          options: opts([
            ['nm', 'nanometres (wavelength)'], ['um', 'micrometres (wavelength)'], ['mm', 'millimetres (wavelength)'], ['cm', 'centimetres (wavelength)'], ['m', 'metres (wavelength)'], ['km', 'kilometres (wavelength)'],
            ['hz', 'hertz (frequency)'], ['khz', 'kilohertz (frequency)'], ['mhz', 'megahertz (frequency)'], ['ghz', 'gigahertz (frequency)'], ['thz', 'terahertz (frequency)'],
            ['ev', 'electronvolts (photon energy, light only)'],
          ]),
          presets: { nm: { value: 550 }, um: { value: 10 }, mm: { value: 1 }, cm: { value: 12 }, m: { value: 3 }, km: { value: 1 }, hz: { value: 440 }, khz: { value: 20 }, mhz: { value: 100 }, ghz: { value: 2.4 }, thz: { value: 500 }, ev: { value: 2 } },
        }),
        f('speed', 'number', { label: 'Wave speed (for another wave speed)', suffix: 'm/s', required: false, exclusiveMin: 0, max: 1e9 }),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [
          q('wavelength', 'Wavelength'), q('frequency', 'Frequency'), q('period', 'Period'),
          q('photonEv', 'Photon energy'), { path: 'photonJ', format: 'text', label: 'Photon energy in joules' }, q('kjPerMol', 'Energy per mole of photons'),
          q('wavenumber', 'Wavenumber'), q('speed', 'Wave speed used'), { path: 'band', format: 'term', label: 'Band' },
        ],
        table: { path: 'rows', columns: [{ path: 'what', label: 'Quantity', format: 'term' }, { path: 'value', label: 'Value', format: 'qty' }] },
      },
      answer: 'Frequency is the wave speed divided by the wavelength. Green light of 550 nm has a frequency of 299,792,458 / (550 x 10⁻⁹) = 545.08 THz, and each photon carries E = hf = 2.254 eV. A 440 Hz tone in air at 20 °C has a wavelength of 343.2 / 440 = 0.78 m.',
      method: [
        'Wavelength x frequency = wave speed, so f = v / λ and λ = v / f; the period is 1 / f and the wavenumber 1 / λ.',
        'Light: v = c = 299,792,458 m/s, exact by the definition of the metre. Photon energy E = h x f with the Planck constant h = 6.62607015 x 10⁻³⁴ J s, and 1 eV = 1.602176634 x 10⁻¹⁹ J (both exact in the SI since 2019, CODATA 2018). Per mole of photons, E x the Avogadro constant.',
        'Sound in dry air at 20 °C: 343.2 m/s, from the ideal gas formula used by the speed of sound calculator. Sound in fresh water at 20 °C: 1,482 m/s, a commonly quoted reference value.',
        'Bands use conventional limits by vacuum wavelength: gamma rays below 0.01 nm, X-rays 0.01 to 10 nm, ultraviolet 10 to 380 nm, visible 380 to 750 nm, infrared 750 nm to 1 mm, microwaves 1 mm to 1 m, radio above 1 m. For sound, audible is 20 Hz to 20 kHz.',
      ],
      limits: [
        'Wavelengths are vacuum wavelengths. In air, water or glass light travels slower, so its wavelength there is shorter by the refractive index (about 1.0003 in air and 1.33 in water); the frequency and the photon energy stay the same.',
        'Band limits are conventions and sources draw them slightly differently. The speed of sound depends on temperature: use the speed of sound calculator for other temperatures, or enter your own speed.',
      ],
      examples: [
        { id: 'green-light', title: 'Green light at 550 nm', input: { medium: 'light', value: 550, unit: 'nm' } },
        { id: 'wifi', title: '2.4 GHz Wi-Fi signal', input: { medium: 'light', value: 2.4, unit: 'ghz' } },
        { id: 'tone', title: 'A 440 Hz tone in air', input: { medium: 'air', value: 440, unit: 'hz' } },
      ],
      cta: 'pulse', cta2: 'work', related: ['speed-of-sound-calculator', 'energy-converter', 'unit-converter', 'nanometers-to-meters'],
    },
    // ---- 6. Ohm's law ---------------------------------------------------------------------
    {
      ...common, id: 'SN006', slug: 'ohms-law-calculator', fn: 'snOhmsLaw',
      sourceIds: [], sources: [SI],
      name: 'Ohm\'s Law Calculator', line: 'Voltage, current, resistance and power from any two',
      title: 'Ohm\'s Law Calculator: Volts, Amps, Ohms and Watts | LIVDAR',
      description: 'Enter any two of voltage, current, resistance and power to get the other two, in V, mV or kV, A or mA, Ω, kΩ or MΩ and W, with the formula used.',
      h1: 'Ohm\'s law calculator',
      intro: 'Pick the two values you know and enter them; the other two fields are ignored. Each result shows the formula used.',
      terms: { v: 'Voltage V', i: 'Current I', r: 'Resistance R', p: 'Power P' },
      inputs: [
        f('known', 'select', { label: 'You know', default: 'vr', options: opts([['vr', 'Voltage and resistance'], ['vi', 'Voltage and current'], ['ir', 'Current and resistance'], ['vp', 'Voltage and power'], ['ip', 'Current and power'], ['rp', 'Resistance and power']]) }),
        f('voltage', 'number', { label: 'Voltage', default: 12, exclusiveMin: 0, max: 1e9 }),
        f('voltUnit', 'select', { label: 'Voltage unit', default: 'v', options: opts([['v', 'volts (V)'], ['mv', 'millivolts (mV)'], ['kv', 'kilovolts (kV)']]), presets: { v: { voltage: 12 }, mv: { voltage: 500 }, kv: { voltage: 11 } } }),
        f('current', 'number', { label: 'Current', default: 2, exclusiveMin: 0, max: 1e9 }),
        f('ampUnit', 'select', { label: 'Current unit', default: 'a', options: opts([['a', 'amperes (A)'], ['ma', 'milliamperes (mA)']]), presets: { a: { current: 2 }, ma: { current: 20 } } }),
        f('resistance', 'number', { label: 'Resistance', default: 6, exclusiveMin: 0, max: 1e9 }),
        f('ohmUnit', 'select', { label: 'Resistance unit', default: 'ohm', options: opts([['ohm', 'ohms (Ω)'], ['kohm', 'kilohms (kΩ)'], ['mohm', 'megohms (MΩ)']]), presets: { ohm: { resistance: 6 }, kohm: { resistance: 1 }, mohm: { resistance: 1 } } }),
        f('power', 'number', { label: 'Power', default: 24, exclusiveMin: 0, max: 1e9 }),
        f('wattUnit', 'select', { label: 'Power unit', default: 'w', options: opts([['w', 'watts (W)'], ['mw', 'milliwatts (mW)'], ['kw', 'kilowatts (kW)']]), presets: { w: { power: 24 }, mw: { power: 250 }, kw: { power: 2 } } }),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [q('voltage', 'Voltage'), q('current', 'Current'), q('resistance', 'Resistance'), q('power', 'Power'), q('wattHoursPerHour', 'Energy used in one hour')],
        table: { path: 'rows', columns: [{ path: 'what', label: 'Quantity', format: 'term' }, { path: 'value', label: 'Value', format: 'qty' }, { path: 'how', label: 'How', format: 'text' }] },
      },
      answer: 'Ohm\'s law says V = I x R. A 6 Ω load on 12 V draws I = 12 / 6 = 2 A and uses P = V x I = 24 W. Any two of voltage, current, resistance and power give the other two: a 60 W lamp on 230 V draws 60 / 230 = 0.26 A and has a working resistance of 230² / 60 = 881.7 Ω.',
      method: [
        'V = I x R and P = V x I. Combined: P = I² x R = V² / R, I = √(P / R) and V = √(P x R).',
        'Units: 1 mV = 0.001 V, 1 kV = 1,000 V, 1 mA = 0.001 A, 1 kΩ = 1,000 Ω, 1 MΩ = 1,000,000 Ω, 1 mW = 0.001 W, 1 kW = 1,000 W. Energy in one hour = power x 1 h, in watt-hours.',
      ],
      limits: [
        'Exact for resistors and other ohmic loads with direct current. Lamps and heaters change resistance as they warm up, and alternating current loads with coils or capacitors (motors, power supplies) need impedance and the power factor.',
        'Not a wiring or safety guide: mains voltage can kill, and cable, fuse and breaker sizes follow your local electrical code and a qualified electrician.',
      ],
      examples: [
        { id: 'twelve-volt', title: '12 V across 6 Ω', input: { known: 'vr', voltage: 12, voltUnit: 'v', resistance: 6, ohmUnit: 'ohm' } },
        { id: 'lamp', title: 'A 60 W lamp on 230 V', input: { known: 'vp', voltage: 230, voltUnit: 'v', power: 60, wattUnit: 'w' } },
        { id: 'resistor', title: 'Resistor that drops 3 V at 20 mA', input: { known: 'vi', voltage: 3, voltUnit: 'v', current: 20, ampUnit: 'ma' } },
      ],
      cta: 'work', cta2: 'pulse', related: ['watt-hour-calculator', 'electricity-cost-calculator', 'hp-to-kw'],
    },
    // ---- 7. Watt-hours -------------------------------------------------------------------
    {
      ...common, id: 'SN007', slug: 'watt-hour-calculator', fn: 'snWattHours',
      sourceIds: [], sources: [SI],
      name: 'Watt-Hour Calculator', line: 'Wh from watts and hours, mAh to Wh and runtime',
      title: 'Watt-Hour Calculator: Wh, kWh, mAh and Battery Runtime | LIVDAR',
      description: 'Energy in Wh and kWh from power and time, mAh to Wh and back at any battery voltage, how long a battery runs a device, and the cost at your price per kWh.',
      h1: 'Watt-hour calculator',
      intro: 'Pick what to work out. Only the fields that question needs are used: power and time for energy, mAh or Wh with the battery voltage for capacity, Wh and the device power for runtime.',
      inputs: [
        f('mode', 'select', { label: 'Find', default: 'energy', options: opts([['energy', 'Energy from power and time'], ['toWh', 'mAh to Wh'], ['toMah', 'Wh to mAh'], ['runtime', 'How long a battery runs a device']]) }),
        f('power', 'number', { label: 'Power (energy and runtime)', suffix: 'W', default: 60, exclusiveMin: 0, max: 1e6 }),
        f('hours', 'number', { label: 'Time (energy)', suffix: 'h', default: 5, exclusiveMin: 0, max: 1e5 }),
        f('mah', 'number', { label: 'Capacity (mAh to Wh)', suffix: 'mAh', default: 20000, exclusiveMin: 0, max: 1e7 }),
        f('wh', 'number', { label: 'Capacity (Wh to mAh and runtime)', suffix: 'Wh', default: 74, exclusiveMin: 0, max: 1e7 }),
        f('volts', 'number', { label: 'Battery voltage', suffix: 'V', default: 3.7, exclusiveMin: 0, max: 1000, hint: 'The nominal voltage printed on the battery: 3.6 or 3.7 V for most lithium ion cells and power banks, 12 V for a car battery.' }),
        f('efficiency', 'number', { label: 'Efficiency (runtime)', suffix: '%', default: 100, min: 1, max: 100, advanced: true }),
        f('price', 'number', { label: 'Electricity price per kWh (optional)', required: false, min: 0, max: 1e5 }),
        currency(),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [
          q('wh', 'Watt-hours'), q('kwh', 'Kilowatt-hours'), q('mah', 'mAh at the battery voltage'), q('ah', 'Amp-hours at the battery voltage'),
          q('joules', 'Joules'), { path: 'runtime', format: 'minutesHM', label: 'Runtime' }, { path: 'cost', format: 'money', label: 'Cost of the energy' },
        ],
        table: { path: 'rows', columns: [{ path: 'volts', label: 'At this voltage', format: 'qty' }, { path: 'mah', label: 'The same energy in mAh', format: 'qty' }] },
      },
      answer: 'Watt-hours are watts times hours: a 60 W device running for 5 hours uses 300 Wh, or 0.3 kWh. Battery capacity converts with the voltage, Wh = mAh x V / 1,000, so a 20,000 mAh power bank at 3.7 V holds 74 Wh. Those 74 Wh run a 10 W device for 7 h 24 min at 100% efficiency.',
      method: [
        'Energy in Wh = power in W x time in h; kWh = Wh / 1,000; 1 Wh = 3,600 J.',
        'Wh = mAh x V / 1,000 and mAh = Wh x 1,000 / V, with the nominal voltage of the battery; Ah = Wh / V.',
        'Runtime in hours = Wh x efficiency / power in W. Cost = kWh x your price per kWh.',
      ],
      limits: [
        'Power banks rate mAh at the internal cell voltage (3.6 or 3.7 V), not at the 5 V of USB, and conversion losses reduce what reaches the device: set an efficiency below 100% to allow for them. For airline limits on power banks use the power bank Wh calculator.',
        'Devices rarely draw their rated power all the time, and batteries lose capacity with age and in the cold. The cost covers the energy only, not standing charges, taxes or charging losses.',
      ],
      examples: [
        { id: 'heater', title: 'A 2,000 W heater for 3 hours at 0.30 per kWh', input: { mode: 'energy', power: 2000, hours: 3, price: 0.3 } },
        { id: 'power-bank', title: 'A 20,000 mAh power bank at 3.7 V in Wh', input: { mode: 'toWh', mah: 20000, volts: 3.7 } },
        { id: 'runtime', title: 'A 74 Wh battery running a 10 W device at 85% efficiency', input: { mode: 'runtime', wh: 74, power: 10, efficiency: 85 } },
      ],
      cta: 'stay', cta2: 'pulse', related: ['power-bank-wh-calculator', 'electricity-cost-calculator', 'ohms-law-calculator', 'energy-converter'],
    },
    // ---- 8. Force --------------------------------------------------------------------------
    {
      ...common, id: 'SN008', slug: 'force-calculator', fn: 'snForce',
      sourceIds: ['nistUnits'], sources: [NIST, NASA_PLANETS],
      name: 'Force Calculator', line: 'F = m a, weight on other planets and g-force',
      title: 'Force Calculator: F = ma, Weight and g-Force | LIVDAR',
      description: 'Solve F = ma for force, mass or acceleration in N, lbf or kgf, find the weight of a mass on Earth, the Moon or Mars, or the g-force of an acceleration.',
      h1: 'Force calculator (F = ma)',
      intro: 'Pick what to work out. The fields that question does not use are ignored; the table shows the weight of the mass on each body.',
      terms: { earth: 'Earth (standard gravity)', moon: 'Moon', mercury: 'Mercury', venus: 'Venus', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune', pluto: 'Pluto' },
      inputs: [
        f('mode', 'select', { label: 'Find', default: 'force', options: opts([['force', 'Force from mass and acceleration'], ['mass', 'Mass from force and acceleration'], ['accel', 'Acceleration from force and mass'], ['weight', 'Weight of a mass on a planet or moon'], ['gforce', 'g-force of an acceleration']]) }),
        f('force', 'number', { label: 'Force', default: 4500, exclusiveMin: 0, max: 1e10 }),
        f('fUnit', 'select', {
          label: 'Force unit', default: 'n', options: opts([['n', 'newtons (N)'], ['kn', 'kilonewtons (kN)'], ['lbf', 'pounds force (lbf)'], ['kgf', 'kilograms force (kgf)']]),
          presets: { n: { force: 4500 }, kn: { force: 4.5 }, lbf: { force: 1000 }, kgf: { force: 460 } },
        }),
        f('mass', 'number', { label: 'Mass', default: 1500, exclusiveMin: 0, max: 1e9 }),
        f('mUnit', 'select', {
          label: 'Mass unit', default: 'kg', options: opts([['kg', 'kilograms (kg)'], ['g', 'grams (g)'], ['lb', 'pounds (lb)'], ['t', 'tonnes (t)']]),
          presets: { kg: { mass: 1500 }, g: { mass: 500 }, lb: { mass: 3300 }, t: { mass: 1.5 } },
        }),
        f('accel', 'number', { label: 'Acceleration', default: 3, exclusiveMin: 0, max: 1e6 }),
        f('aUnit', 'select', {
          label: 'Acceleration unit', default: 'ms2', options: opts([['ms2', 'm/s²'], ['fts2', 'ft/s²'], ['g', 'g (standard gravity)'], ['kmhs', 'km/h gained per second']]),
          presets: { ms2: { accel: 3 }, fts2: { accel: 10 }, g: { accel: 0.3 }, kmhs: { accel: 10 } },
        }),
        f('body', 'select', { label: 'Where (weight)', default: 'earth', options: opts([['earth', 'Earth'], ['moon', 'Moon'], ['mercury', 'Mercury'], ['venus', 'Venus'], ['mars', 'Mars'], ['jupiter', 'Jupiter'], ['saturn', 'Saturn'], ['uranus', 'Uranus'], ['neptune', 'Neptune'], ['pluto', 'Pluto']]) }),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [q('newtons', 'Force'), q('lbf', 'Force in lbf'), q('kgf', 'Force in kgf'), q('kg', 'Mass'), q('ms2', 'Acceleration'), q('gforce', 'Acceleration in g')],
        table: { path: 'rows', columns: [{ path: 'body', label: 'Body', format: 'term' }, { path: 'gravity', label: 'Surface gravity', format: 'qty' }, { path: 'ratio', label: 'Of standard gravity', format: 'num3' }, { path: 'newtons', label: 'Weight (N)', format: 'qty' }, { path: 'lbf', label: 'Weight (lbf)', format: 'qty' }, { path: 'scale', label: 'Scale would read', format: 'qty' }] },
      },
      answer: 'Force is mass times acceleration, F = m x a. Speeding up a 1,500 kg car at 3 m/s² takes 1,500 x 3 = 4,500 N (4.5 kN, about 1,012 lbf). Weight is the same law with gravity: 70 kg weighs 70 x 9.80665 = 686.5 N on Earth and 70 x 1.6 = 112 N on the Moon, where a bathroom scale would read 11.4 kg.',
      method: [
        'F = m x a; m = F / a; a = F / m, in newtons, kilograms and m/s².',
        'Weight = m x g. On Earth the standard gravity g = 9.80665 m/s² (exact by definition); other bodies use the surface gravity of the NASA Planetary Fact Sheet: Moon 1.6, Mercury 3.7, Venus 8.9, Mars 3.7, Jupiter 23.1, Saturn 9.0, Uranus 8.7, Neptune 11.0 and Pluto 0.7 m/s².',
        'g-force = acceleration / 9.80665 m/s². A scale shows weight / 9.80665, in kilograms. Units: 1 lbf = 4.4482216152605 N, 1 kgf = 9.80665 N, 1 ft/s² = 0.3048 m/s², 1 km/h per second = 1/3.6 m/s².',
      ],
      limits: [
        'Net force only: friction, drag, slopes and rolling resistance add to the force needed in practice.',
        'Surface gravities of other bodies are rounded fact sheet values; the gas giants have no solid surface, so their value is at the level where the pressure is 1 bar. Gravity on Earth itself varies by about 0.5% between the equator and the poles.',
      ],
      examples: [
        { id: 'car-push', title: 'A 1,500 kg car accelerating at 3 m/s²', input: { mode: 'force', mass: 1500, mUnit: 'kg', accel: 3, aUnit: 'ms2', fUnit: 'n' } },
        { id: 'moon-weight', title: 'Weight of 70 kg on the Moon', input: { mode: 'weight', mass: 70, mUnit: 'kg', body: 'moon', fUnit: 'n' } },
        { id: 'car-g', title: '0 to 100 km/h in 4 seconds (25 km/h per second)', input: { mode: 'gforce', accel: 25, aUnit: 'kmhs' } },
      ],
      cta: 'pulse', cta2: 'work', related: ['kg-to-newtons', 'pounds-to-newtons', 'kinetic-energy-calculator'],
    },
    // ---- 9. One-rep max ---------------------------------------------------------------------
    {
      ...common, id: 'SN009', slug: 'one-rep-max-calculator', fn: 'snOneRepMax',
      sourceIds: [], sources: [],
      name: 'One-Rep Max Calculator', line: 'Estimated 1RM from weight and reps',
      title: 'One-Rep Max Calculator: 1RM by Epley, Brzycki, Lombardi | LIVDAR',
      description: 'Estimate your one-rep max from the weight and reps of a set with the Epley, Brzycki and Lombardi formulas, with a percentage table in kg or lb.',
      h1: 'One-rep max (1RM) calculator',
      intro: 'Enter the weight of a set you completed with good form and how many repetitions you did. The estimate is most reliable for sets of 2 to 10 reps.',
      inputs: [
        f('weight', 'number', { label: 'Weight lifted', default: 100, exclusiveMin: 0, max: 1000 }),
        f('unit', 'select', { label: 'Unit', default: 'kg', options: opts([['kg', 'kilograms (kg)'], ['lb', 'pounds (lb)']]), presets: { kg: { weight: 100 }, lb: { weight: 225 } } }),
        f('reps', 'integer', { label: 'Repetitions completed', default: 5, min: 1, max: SN_1RM_MAX_REPS }),
        f('roundTo', 'select', { label: 'Round the table to', default: '0', options: opts([['0', 'No rounding (0.1)'], ['0.5', 'Nearest 0.5'], ['1', 'Nearest 1'], ['2.5', 'Nearest 2.5'], ['5', 'Nearest 5']]) }),
      ],
      output: {
        headline: q('oneRm', 'Estimated one-rep max'),
        stats: [q('epley', 'Epley formula'), q('brzycki', 'Brzycki formula'), q('lombardi', 'Lombardi formula'), q('spread', 'Spread between the formulas')],
        table: { path: 'rows', columns: [{ path: 'pct', label: 'Share of 1RM', format: 'pctInt' }, { path: 'load', label: 'Weight', format: 'qty' }, { path: 'reps', label: 'About this many reps', format: 'int' }] },
      },
      answer: 'Lift 100 kg for 5 reps and the Epley formula estimates a one-rep max of 100 x (1 + 5/30) = 116.7 kg; Brzycki gives 100 x 36 / (37 - 5) = 112.5 kg and Lombardi 100 x 5^0.1 = 117.5 kg. Their average, 115.5 kg, is the estimate, and 80% of it is 92.4 kg, about 8 reps by the Epley formula.',
      method: [
        'Epley (1985): 1RM = w x (1 + r / 30), and the weight itself for a single rep. Brzycki (1993): 1RM = w x 36 / (37 - r). Lombardi (1989): 1RM = w x r^0.10, with w the weight and r the repetitions.',
        'The estimate is the average of the three formulas; the spread shows how far they disagree for your set.',
        'Percentage table: weight = estimate x percentage, rounded to the step you pick; repetitions = 30 x (100 / percentage - 1), the Epley formula solved for r, rounded to a whole rep.',
      ],
      limits: [
        'An estimate from prediction formulas, not a tested maximum and not training advice. The formulas were fitted on groups of lifters, are least reliable above about 10 reps, and individual results differ with the exercise, training and fatigue.',
        'Never test or train close to a maximum without a spotter or safety bars and sound technique. If you have an injury or a health condition, ask a qualified professional first.',
      ],
      examples: [
        { id: 'bench-5', title: '100 kg for 5 reps', input: { weight: 100, unit: 'kg', reps: 5, roundTo: '0' } },
        { id: 'squat-lb', title: '225 lb for 8 reps, table to the nearest 5 lb', input: { weight: 225, unit: 'lb', reps: 8, roundTo: '5' } },
        { id: 'ten-reps', title: '60 kg for 10 reps, table to the nearest 2.5 kg', input: { weight: 60, unit: 'kg', reps: 10, roundTo: '2.5' } },
      ],
      cta: 'areas', cta2: 'pulse', related: ['pace-calculator', 'kg-to-lbs', 'percentage-calculator'],
    },
    // ---- 10. Half-life ----------------------------------------------------------------------
    {
      ...common, id: 'SN010', slug: 'half-life-calculator', fn: 'snHalfLife',
      sourceIds: [], sources: [],
      name: 'Half-Life Calculator', line: 'Amount left, time or half-life of a decay',
      title: 'Half-Life Calculator: Remaining Amount, Time, Half-Life | LIVDAR',
      description: 'Work out how much is left after a time, how long a decay takes, the half-life from two measurements or the starting amount, with the decay constant.',
      h1: 'Half-life calculator',
      intro: 'Pick what to find and enter the other values; the field you are solving for is ignored. The amount can be in any unit, and the time and the half-life share one time unit.',
      inputs: [
        f('solve', 'select', { label: 'Find', default: 'remaining', options: opts([['remaining', 'Amount left after a time'], ['time', 'Time to decay to an amount'], ['halfLife', 'Half-life from a start and an end amount'], ['initial', 'Starting amount']]) }),
        f('initial', 'number', { label: 'Starting amount N0', default: 100, exclusiveMin: 0, max: 1e15 }),
        f('remaining', 'number', { label: 'Amount left N', default: 25, exclusiveMin: 0, max: 1e15, crossCheck: true }),
        f('elapsed', 'number', { label: 'Time elapsed t', default: 25, min: 0, max: 1e12, crossCheck: true }),
        f('halfLife', 'number', { label: 'Half-life T', default: 10, exclusiveMin: 0, max: 1e12 }),
        f('timeUnit', 'select', {
          label: 'Time unit', default: 'y', options: opts([['y', 'years'], ['d', 'days'], ['h', 'hours'], ['min', 'minutes'], ['s', 'seconds']]),
          presets: { y: { elapsed: 25, halfLife: 10 }, d: { elapsed: 25, halfLife: 10 }, h: { elapsed: 25, halfLife: 10 }, min: { elapsed: 25, halfLife: 10 }, s: { elapsed: 25, halfLife: 10 } },
        }),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [
          { path: 'fraction', format: 'pct', label: 'Share left' }, { path: 'decayed', format: 'pct', label: 'Share decayed' },
          { path: 'halfLives', format: 'num2', label: 'Half-lives elapsed' }, q('lambda', 'Decay constant'), q('meanLife', 'Mean lifetime'),
        ],
        table: { path: 'rows', columns: [{ path: 'k', label: 'Half-lives', format: 'int' }, { path: 'time', label: 'Time', format: 'qty' }, { path: 'left', label: 'Amount left', format: 'qty' }, { path: 'pct', label: 'Share left', format: 'pct' }] },
      },
      answer: 'After each half-life, half of what is left remains: N = N0 x (1/2)^(t / T). From 100 units with a half-life of 10 years, after 25 years 100 x 0.5^2.5 = 17.68 units are left. With the carbon-14 half-life of 5,730 years, a sample down to 25% of its carbon-14 is 2 x 5,730 = 11,460 years old.',
      method: [
        'Amount left N = N0 x 0.5^(t / T); time t = T x ln(N0 / N) / ln 2; half-life T = t x ln 2 / ln(N0 / N); starting amount N0 = N x 2^(t / T).',
        'Decay constant λ = ln 2 / T; mean lifetime τ = T / ln 2, about 1.4427 x T.',
        'Only the ratio N / N0 matters, so the amount can be in grams, atoms, becquerels or percent. The carbon-14 example uses 5,730 years, the half-life conventionally quoted for radiocarbon dating.',
      ],
      limits: [
        'For radioactive decay and other processes with a constant half-life. Not for medication doses or drug levels in the body, which depend on the dosing schedule and on the person: ask a pharmacist or doctor.',
        'Decay is random: for a small number of atoms the real count scatters around this average. Real radiocarbon ages also need calibration against tree ring and other records.',
      ],
      examples: [
        { id: 'generic', title: '100 units, half-life 10 years, after 25 years', input: { solve: 'remaining', initial: 100, elapsed: 25, halfLife: 10, timeUnit: 'y' } },
        { id: 'carbon-14', title: 'Age of a sample with 25% of its carbon-14 left', input: { solve: 'time', initial: 100, remaining: 25, halfLife: 5730, timeUnit: 'y' } },
        { id: 'from-measurements', title: 'Half-life from 800 down to 100 in 24 hours', input: { solve: 'halfLife', initial: 800, remaining: 100, elapsed: 24, timeUnit: 'h' } },
      ],
      cta: 'pulse', cta2: 'work', related: ['percentage-calculator', 'compound-interest-calculator', 'molecular-weight-calculator'],
    },
    // ---- 11. Speed of sound --------------------------------------------------------------------
    {
      ...common, id: 'SN011', slug: 'speed-of-sound-calculator', fn: 'snSpeedOfSound',
      sourceIds: [], sources: [STD_ATM, CODATA],
      name: 'Speed of Sound Calculator', line: 'Speed of sound in air and lightning distance',
      title: 'Speed of Sound Calculator and Lightning Distance | LIVDAR',
      description: 'The speed of sound in air at any temperature in m/s, km/h, mph and ft/s, compared with water and steel, and how far away lightning struck from the thunder delay.',
      h1: 'Speed of sound calculator',
      intro: 'Enter the air temperature. To see how far away lightning struck, count the seconds from the flash to the thunder.',
      terms: { air: 'Dry air at your temperature', water: 'Fresh water at 20 °C (reference)', steel: 'Steel (reference)' },
      inputs: [
        f('temperature', 'number', { label: 'Air temperature', default: 20, min: -100, max: 200 }),
        f('tUnit', 'select', { label: 'Temperature unit', default: 'c', options: opts([['c', 'degrees Celsius (°C)'], ['f', 'degrees Fahrenheit (°F)']]), presets: { c: { temperature: 20 }, f: { temperature: 68 } } }),
        f('delay', 'number', { label: 'Seconds from flash to thunder (optional)', suffix: 's', required: false, default: 3, min: 0, max: 300 }),
      ],
      output: {
        headline: q('ms', 'Speed of sound in air'),
        stats: [
          q('kmh', 'In km/h'), q('mph', 'In mph'), q('fts', 'In ft/s'), q('mach1', 'In knots'),
          q('secPerKm', 'Time to travel 1 km'), q('secPerMile', 'Time to travel 1 mile'),
          q('distanceKm', 'Lightning distance'), q('distanceMi', 'Lightning distance in miles'),
        ],
        table: { path: 'rows', columns: [{ path: 'what', label: 'Medium', format: 'term' }, { path: 'ms', label: 'Speed (m/s)', format: 'qty' }, { path: 'fts', label: 'Speed (ft/s)', format: 'qty' }, { path: 'perKm', label: 'Time for 1 km', format: 'qty' }] },
      },
      answer: 'In dry air the speed of sound rises with temperature: c = √(γRT / M) gives 331.3 m/s at 0 °C and 343.2 m/s at 20 °C (1,236 km/h or 768 mph). Sound covers 1 km in about 2.9 s, so thunder 3 seconds after the flash means the lightning was about 1.03 km away, which is where the rule of 3 seconds per km, or 5 per mile, comes from.',
      method: [
        'Speed of sound in an ideal gas: c = √(γ x R x T / M), with γ = 1.4 for dry air, R = 8.314462618 J/(mol K) (CODATA 2018) and M = 28.9644 g/mol, the molar mass of dry air in the U.S. Standard Atmosphere 1976; T in kelvin (K = °C + 273.15, or (°F - 32) x 5/9 + 273.15).',
        'Distance to lightning = delay in seconds x c. The flash arrives almost instantly, so its travel time is ignored.',
        'Reference values for comparison: about 1,482 m/s in fresh water at 20 °C and about 5,960 m/s for longitudinal waves in mild steel, as commonly quoted in tables of physical constants (for example Kaye and Laby); both vary with the material and the temperature.',
      ],
      limits: [
        'For dry air near ground level pressure. Humid air carries sound slightly faster, by a fraction of a percent, and wind adds or subtracts its own speed along the path.',
        'The lightning distance is a rough guide, not a safety rule: if you can hear thunder you are close enough to be struck, so go indoors.',
      ],
      examples: [
        { id: 'room', title: '20 °C, thunder 3 seconds after the flash', input: { temperature: 20, tUnit: 'c', delay: 3 } },
        { id: 'cold-f', title: '14 °F, thunder after 10 seconds', input: { temperature: 14, tUnit: 'f', delay: 10 } },
        { id: 'hot', title: '35 °C, thunder after 6 seconds', input: { temperature: 35, tUnit: 'c', delay: 6 } },
      ],
      cta: 'pulse', cta2: 'stay', related: ['wavelength-frequency-calculator', 'feels-like-temperature-calculator', 'celsius-to-fahrenheit', 'mph-to-ms'],
    },
    // ---- 12. Energy converter ------------------------------------------------------------------
    {
      ...common, id: 'SN012', slug: 'energy-converter', fn: 'snEnergyConvert',
      sourceIds: ['nistUnits'], sources: [NIST, CODATA],
      name: 'Energy Converter', line: 'Joules, calories, kWh, BTU and eV',
      title: 'Energy Converter: J, kJ, cal, kcal, kWh, BTU and eV | LIVDAR',
      description: 'Convert energy between joules, kilojoules, calories, kilocalories, watt-hours, kilowatt-hours, BTU, electronvolts and foot-pounds, all at once.',
      h1: 'Energy converter',
      intro: 'Enter a value and pick its unit; every other energy unit is listed. Very large or very small results are shown in scientific notation.',
      terms: {
        j: 'Joule (J)', kj: 'Kilojoule (kJ)', mj: 'Megajoule (MJ)', cal: 'Calorie (cal, thermochemical)', kcal: 'Kilocalorie (kcal, food Calorie)',
        wh: 'Watt-hour (Wh)', kwh: 'Kilowatt-hour (kWh)', btu: 'British thermal unit (BTU)', ev: 'Electronvolt (eV)', ftlb: 'Foot-pound (ft lbf)',
      },
      inputs: [
        f('value', 'number', { label: 'Value', default: 1, min: 0, max: 1e15 }),
        f('from', 'select', {
          label: 'Unit', default: 'kwh',
          options: opts([['kwh', 'kilowatt-hours (kWh)'], ['wh', 'watt-hours (Wh)'], ['j', 'joules (J)'], ['kj', 'kilojoules (kJ)'], ['mj', 'megajoules (MJ)'], ['cal', 'calories (cal)'], ['kcal', 'kilocalories (kcal, food Calories)'], ['btu', 'British thermal units (BTU)'], ['ev', 'electronvolts (eV)'], ['ftlb', 'foot-pounds (ft lbf)']]),
          presets: { kwh: { value: 1 }, wh: { value: 100 }, j: { value: 1000 }, kj: { value: 100 }, mj: { value: 1 }, cal: { value: 1000 }, kcal: { value: 100 }, btu: { value: 1000 }, ev: { value: 1 }, ftlb: { value: 100 } },
        }),
      ],
      output: {
        headline: { path: 'result', format: 'text', label: 'Result' },
        stats: [{ path: 'joules', format: 'text', label: 'In joules' }, { path: 'kwh', format: 'text', label: 'In kWh' }, { path: 'kcal', format: 'text', label: 'In kcal' }, { path: 'btu', format: 'text', label: 'In BTU' }],
        table: { path: 'rows', columns: [{ path: 'unit', label: 'Unit', format: 'term' }, { path: 'value', label: 'Value', format: 'text' }, { path: 'perOne', label: 'One unit in joules', format: 'text' }] },
      },
      answer: 'Convert through the joule: 1 kWh = 3,600,000 J = 3.6 MJ, which is 860.42 kcal or 3,412.14 BTU. A food Calorie is 1 kcal = 4,184 J, and 1 BTU = 1,055.06 J, so 1,000 BTU = 0.293 kWh and 12,000 BTU = 3.52 kWh.',
      method: [
        'Each unit is converted to joules with its defining factor, then to every other unit: 1 kJ = 1,000 J, 1 MJ = 1,000,000 J, 1 Wh = 3,600 J, 1 kWh = 3,600,000 J.',
        'Calorie: the thermochemical calorie, 1 cal = 4.184 J exactly, so 1 kcal (a food Calorie) = 4,184 J. BTU: the International Table Btu, 1,055.05585262 J (NIST SP 811). Foot-pound: 1 ft lbf = 0.3048 m x 4.4482216152605 N = 1.3558 J.',
        'Electronvolt: 1 eV = 1.602176634 x 10⁻¹⁹ J, exact in the SI since 2019 (CODATA 2018).',
      ],
      limits: [
        'Some sources use the International Table calorie (4.1868 J) or other Btu definitions (such as the 59 °F Btu); they differ by less than 0.1%.',
        'A unit conversion only: it does not include efficiency, such as the share of a fuel\'s heat a power station turns into electricity, or the energy a body really absorbs from food.',
      ],
      examples: [
        { id: 'kwh', title: '1 kWh in every unit', input: { value: 1, from: 'kwh' } },
        { id: 'kcal', title: '2,000 kcal in kJ', input: { value: 2000, from: 'kcal' } },
        { id: 'btu', title: '12,000 BTU in kWh', input: { value: 12000, from: 'btu' } },
      ],
      cta: 'pulse', cta2: 'stay', related: ['unit-converter', 'electricity-cost-calculator', 'watt-hour-calculator', 'hp-to-kw'],
    },
  ];
}

export const ART = {
  'molecular-weight-calculator': ['adding up the atoms of a molecule to its molar mass', 'a ball and stick molecule model, a small laboratory balance with a powder dish, a glass flask and a few coloured spheres for atoms'],
  'ideal-gas-law-calculator': ['pressure, volume and temperature of a gas', 'a sealed glass cylinder with a piston and a round pressure gauge, a thermometer beside it and small balls floating inside the cylinder'],
  'density-calculator': ['mass divided by volume and whether things float', 'a measuring jug of water with a cork floating and a metal cube sunk at the bottom, a small kitchen scale and a wooden block'],
  'kinetic-energy-calculator': ['energy that grows with the square of speed', 'a small toy car rolling down a ramp with motion lines, a ball in mid air and a stopwatch'],
  'wavelength-frequency-calculator': ['waves of light and sound measured by length and frequency', 'a glass prism splitting a light beam into a rainbow fan, a wavy ribbon and a small radio antenna'],
  'ohms-law-calculator': ['voltage, current and resistance in a simple circuit', 'a battery connected by curly wires to a resistor and a small glowing light bulb, with a handheld multimeter beside them'],
  'watt-hour-calculator': ['battery capacity and how long a device runs', 'a power bank with a cable charging a phone, a laptop and a battery icon shaped block with a small clock'],
  'force-calculator': ['force, mass and acceleration, and weight on other worlds', 'a hand pushing a small cart, a spring scale with a weight hanging from it and a small moon and red planet in the background'],
  'one-rep-max-calculator': ['estimating the heaviest single lift from a set', 'a barbell with round weight plates on a rack, a pair of lifting gloves and a small notebook with tick marks'],
  'half-life-calculator': ['an amount that halves again and again over time', 'a row of glass jars each half as full as the one before, an hourglass and a small fossil shell'],
  'speed-of-sound-calculator': ['sound travelling through air and lightning distance', 'a storm cloud with a lightning bolt over small hills, a house in the distance, sound wave rings and a stopwatch'],
  'energy-converter': ['the same energy in joules, calories and kilowatt-hours', 'a light bulb, an apple, a small gas flame and a battery standing together on a balance scale'],
};
