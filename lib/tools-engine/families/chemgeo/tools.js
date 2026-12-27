// Family chemgeo: tool definitions (owned by its builder).
// Chemistry of solutions (concentration, percent yield, molality, boiling
// point, mole fraction) and geometry the shapes and geomstats families do not
// cover (annulus, capsule, stadium, tube, frustum, quadrilateral solver,
// cycloid), each with the formulas and the working. HOLD until the owner
// approves them. No research figures here (this repository is public).

import { schemaField as f } from '../../core.js';
import { CG_LEN_MAX, CG_AMOUNT_MAX, CG_MOLAR_MIN, CG_MOLAR_MAX, CG_DENSITY_MIN, CG_DENSITY_MAX, CG_COMPONENTS_MAX } from './engines.js';

const NIST = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };
const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const common = {
  status: 'HOLD', researchDecision: 'RECONCILIATION_2026_12_19_VALIDATED', riskClass: 'low', batch: 26,
  engineId: 'EVERYDAY', family: 'chemgeo', category: 'everyday', sourceIds: ['nistUnits'], sources: [NIST],
};
const CHEM = { ...common, cta: 'work', cta2: 'areas' };
const GEO = { ...common, cta: 'move', cta2: 'areas' };

const UNITS = opts([['mm', 'millimetres (mm)'], ['cm', 'centimetres (cm)'], ['m', 'metres (m)'], ['in', 'inches (in)'], ['ft', 'feet (ft)']]);
const unitField = (presets, def = 'cm') => f('unit', 'select', { label: 'Unit of length', default: def, options: UNITS, presets });
const len = (name, label, def, o = {}) => f(name, 'number', { label, default: def, exclusiveMin: 0, max: CG_LEN_MAX, ...o });
const amount = (name, label, def, o = {}) => f(name, 'number', { label, default: def, exclusiveMin: 0, max: CG_AMOUNT_MAX, ...o });
const molarField = (name, label, def, o = {}) => f(name, 'number', { label, default: def, min: CG_MOLAR_MIN, max: CG_MOLAR_MAX, suffix: 'g/mol', ...o });
const densityField = (o = {}) => f('density', 'number', { label: 'Density of the solution', default: 1, min: 0.5, max: 3, step: 0.001, suffix: 'g/mL', ...o });
const MEASURE = f('measure', 'select', { label: 'I know the', default: 'r', options: opts([['r', 'Radius'], ['d', 'Diameter']]) });
const working = { path: 'rows', columns: [{ path: 'what', label: 'Step', format: 'term' }, { path: 'working', label: 'Working', format: 'text' }, { path: 'value', label: 'Result', format: 'qty' }] };
const s = (path, label, format = 'qty') => ({ path, format, label });

const MASS_UNITS = opts([['mg', 'milligrams (mg)'], ['g', 'grams (g)'], ['kg', 'kilograms (kg)'], ['oz', 'ounces (oz)'], ['lb', 'pounds (lb)']]);
const VOL_UNITS = opts([['mL', 'millilitres (mL)'], ['L', 'litres (L)'], ['floz', 'US fluid ounces (fl oz)'], ['gal', 'US gallons (gal)']]);
const FROM_UNITS = opts([
  ['molL', 'Molarity (mol/L)'], ['mmolL', 'Millimoles per litre (mmol/L)'], ['gL', 'Grams per litre (g/L)'], ['mgL', 'Milligrams per litre (mg/L)'],
  ['pctWV', 'Percent weight by volume (% w/v)'], ['pctWW', 'Percent by mass (% w/w)'], ['ppm', 'Parts per million by mass (ppm)'], ['pctVV', 'Percent by volume (% v/v)'],
]);
const SOLVENTS = opts([
  ['water', 'Water (Kb 0.512, boils at 100 °C)'], ['ethanol', 'Ethanol (Kb 1.22, boils at 78.4 °C)'], ['benzene', 'Benzene (Kb 2.53, boils at 80.1 °C)'],
  ['chloroform', 'Chloroform (Kb 3.63, boils at 61.2 °C)'], ['aceticAcid', 'Acetic acid (Kb 3.07, boils at 118 °C)'], ['cyclohexane', 'Cyclohexane (Kb 2.79, boils at 80.7 °C)'],
  ['custom', 'Other solvent (enter Kb and boiling point)'],
]);
const PRESSURE_UNITS = opts([['kPa', 'kilopascals (kPa)'], ['hPa', 'hectopascals or millibar (hPa)'], ['atm', 'atmospheres (atm)'], ['bar', 'bar'], ['mmHg', 'mmHg (torr)'], ['psi', 'psi (absolute)'], ['inHg', 'inches of mercury (inHg)']]);
const MATERIALS = opts([
  ['steel', 'Carbon steel (7,850 kg/m³)'], ['stainless', 'Stainless steel (8,000 kg/m³)'], ['aluminium', 'Aluminium (2,700 kg/m³)'],
  ['copper', 'Copper (8,960 kg/m³)'], ['brass', 'Brass (8,500 kg/m³)'], ['castIron', 'Cast iron (7,200 kg/m³)'], ['titanium', 'Titanium (4,510 kg/m³)'],
  ['pvc', 'Rigid PVC (1,400 kg/m³)'], ['hdpe', 'HDPE (950 kg/m³)'], ['glass', 'Glass (2,500 kg/m³)'], ['custom', 'Other material (enter the density)'],
]);
const COMP_KEYS = Array.from({ length: CG_COMPONENTS_MAX }, (_, i) => `c${i + 1}`);
const compRows = (list) => list.map(([amountValue, molarMass], i) => ({ label: COMP_KEYS[i], amount: amountValue, molarMass }));
const MF_MASS = compRows([[46.07, 46.07], [54.05, 18.015]]);
const MF_MOL = compRows([[1, 46.07], [3, 18.015]]);

export function TOOLS() {
  return [
    // ---- 1. Concentration -------------------------------------------------------------
    {
      ...CHEM, id: 'CG001', slug: 'concentration-calculator', fn: 'cgConcentration',
      name: 'Concentration Calculator', line: 'g/L, molarity, % w/v, % w/w, % v/v and ppm',
      title: 'Solution Concentration Calculator: g/L, Molarity, %, ppm | LIVDAR',
      description: 'Concentration of a solution in g/L, mg/L, molarity, % w/v, % w/w, % v/v, ppm and molality, from the amounts you mixed or by converting one value.',
      h1: 'Solution concentration calculator',
      intro: 'Enter how much solute is in how much solution, or convert a concentration you already have. Every common expression comes out at once, with the working. To find a molar mass from a formula, use the molecular weight calculator first.',
      terms: {
        soluteG: 'Solute in grams', solutionMl: 'Solution in mL', solutionG: 'Mass of the solution', moles: 'Moles of solute', basis: 'Solute in 1 L of solution',
        gL: 'Grams per litre', pctWV: 'Percent w/v', pctWW: 'Percent w/w', molL: 'Molarity', pctVV: 'Percent v/v',
      },
      inputs: [
        f('mode', 'select', { label: 'I know', default: 'mass', options: opts([['mass', 'The solute mass and the solution volume'], ['volume', 'The volume of a liquid solute and the solution volume'], ['convert', 'One concentration, to convert into the others']]) }),
        amount('soluteMass', 'Mass of solute', 5, { crossCheck: true, hint: 'First option' }),
        f('massUnit', 'select', { label: 'Mass unit', default: 'g', options: MASS_UNITS, presets: { mg: { soluteMass: 5000 }, g: { soluteMass: 5 }, kg: { soluteMass: 0.005 }, oz: { soluteMass: 0.2 }, lb: { soluteMass: 0.01 } } }),
        amount('soluteVolume', 'Volume of the liquid solute', 12.5, { crossCheck: true, hint: 'Second option, in the volume unit below' }),
        amount('solutionVolume', 'Final volume of the solution', 250, { crossCheck: true }),
        f('volUnit', 'select', { label: 'Volume unit', default: 'mL', options: VOL_UNITS, presets: { mL: { solutionVolume: 250, soluteVolume: 12.5 }, L: { solutionVolume: 1, soluteVolume: 0.05 }, floz: { solutionVolume: 8, soluteVolume: 0.4 }, gal: { solutionVolume: 1, soluteVolume: 0.05 } } }),
        amount('value', 'Concentration to convert', 0.5, { crossCheck: true, hint: 'Third option' }),
        f('fromUnit', 'select', { label: 'Its unit', default: 'molL', options: FROM_UNITS }),
        molarField('molarMass', 'Molar mass of the solute', 58.44, { hint: '58.44 for table salt (NaCl)' }),
        densityField({ hint: 'About 1 for dilute solutions in water' }),
        f('soluteDensity', 'number', { label: 'Density of the liquid solute', default: 0.789, exclusiveMin: 0, max: 25, step: 0.001, suffix: 'g/mL', hint: 'For % v/v only; 0.789 for ethanol' }),
      ],
      output: {
        headline: s('gL', 'Mass concentration'),
        stats: [
          s('molL', 'Molarity'), s('pctWV', 'Percent weight by volume'), s('pctWW', 'Percent by mass'), s('ppm', 'Parts per million by mass'),
          s('mgL', 'Milligrams per litre'), s('mmolL', 'Millimoles per litre'), s('molality', 'Molality'), s('pctVV', 'Percent by volume'),
          s('moles', 'Moles of solute'), s('soluteG', 'Solute in grams'), s('solutionG', 'Mass of the solution'),
        ],
        table: working,
      },
      answer: 'Divide the amount of solute by the amount of solution. 5 g of salt in 250 mL of solution is 5 / 0.25 = 20 g/L, which is 2% w/v (grams per 100 mL). With a molar mass of 58.44 g/mol that is 5 / 58.44 = 0.08556 mol in 0.25 L, a molarity of 0.3422 mol/L; at a density of 1 g/mL it is also 2% w/w or 20,000 ppm by mass.',
      method: [
        'Mass concentration = solute mass / solution volume (g/L); % w/v = grams of solute per 100 mL of solution.',
        'Molarity = (solute mass / molar mass) / solution volume in litres; mmol/L = molarity x 1,000.',
        'Mass of the solution = volume x density; % w/w = solute mass / solution mass x 100; ppm = solute mass / solution mass x 1,000,000.',
        'Molality = moles of solute / kilograms of solvent, with solvent = solution mass - solute mass; % v/v = solute volume / solution volume x 100, the solute mass being its volume x its density.',
        'Units (exact, NIST SP 811): 1 oz = 28.349523125 g, 1 lb = 453.59237 g, 1 US fl oz = 29.5735295625 mL, 1 US gallon = 3.785411784 L.',
      ],
      limits: [
        'The solution volume is the final volume after mixing. Volumes of liquids do not simply add up (50 mL of ethanol and 50 mL of water make less than 100 mL), so measure the final volume.',
        'Results per mass of solution need its density; 1 g/mL is right only for dilute solutions in water.',
        'This tool describes a solution; to dilute a stock solution to a new concentration, use C1 x V1 = C2 x V2 with any one of these units.',
      ],
      examples: [
        { id: 'salt', title: '5 g of salt in 250 mL', input: { mode: 'mass', soluteMass: 5, massUnit: 'g', solutionVolume: 250, volUnit: 'mL', molarMass: 58.44, density: 1 } },
        { id: 'ethanol', title: '40 mL of ethanol made up to 100 mL', input: { mode: 'volume', soluteVolume: 40, solutionVolume: 100, volUnit: 'mL', soluteDensity: 0.789, molarMass: 46.07, density: 0.95 } },
        { id: 'saline', title: 'Convert 0.9% w/v saline to molarity and mg/L', input: { mode: 'convert', value: 0.9, fromUnit: 'pctWV', molarMass: 58.44, density: 1.005 } },
      ],
      related: ['molecular-weight-calculator', 'molality-calculator', 'density-calculator', 'percentage-calculator'],
    },
    // ---- 2. Percent yield -------------------------------------------------------------
    {
      ...CHEM, id: 'CG002', slug: 'percent-yield-calculator', fn: 'cgPercentYield',
      name: 'Percent Yield Calculator', line: 'Percent yield and theoretical yield of a reaction',
      title: 'Percent Yield Calculator with Theoretical Yield | LIVDAR',
      description: 'Percent yield from the actual and theoretical yield, or work out the theoretical yield from the limiting reactant, the coefficients and the molar masses.',
      h1: 'Percent yield calculator',
      intro: 'If you know the theoretical yield, enter it with what you actually got. If not, enter the mass and molar mass of the limiting reactant, the coefficients from the balanced equation and the molar mass of the product, and the tool works it out.',
      terms: { reactantMol: 'Moles of limiting reactant', productMol: 'Moles of product expected', theoretical: 'Theoretical yield', pct: 'Percent yield' },
      inputs: [
        f('mode', 'select', { label: 'I know', default: 'direct', options: opts([['direct', 'The actual and the theoretical yield'], ['stoich', 'The limiting reactant (work out the theoretical yield)']]) }),
        f('actual', 'number', { label: 'Actual yield (what you got)', default: 8.5, min: 0, max: CG_AMOUNT_MAX }),
        amount('theoretical', 'Theoretical yield', 10, { hint: 'First option' }),
        f('massUnit', 'select', { label: 'Mass unit', default: 'g', options: MASS_UNITS, presets: { mg: { actual: 8500, theoretical: 10000, reactantMass: 10000 }, g: { actual: 8.5, theoretical: 10, reactantMass: 10 }, kg: { actual: 8.5, theoretical: 10, reactantMass: 10 }, oz: { actual: 8.5, theoretical: 10, reactantMass: 10 }, lb: { actual: 8.5, theoretical: 10, reactantMass: 10 } } }),
        amount('reactantMass', 'Mass of the limiting reactant', 10, { hint: 'Second option' }),
        molarField('reactantMolar', 'Molar mass of the limiting reactant', 138.12, { hint: 'Second option' }),
        f('reactantCoef', 'number', { label: 'Its coefficient in the balanced equation', default: 1, exclusiveMin: 0, max: 1000, hint: 'Second option' }),
        f('productCoef', 'number', { label: 'Coefficient of the product', default: 1, exclusiveMin: 0, max: 1000, hint: 'Second option' }),
        molarField('productMolar', 'Molar mass of the product', 180.16, { hint: 'Second option' }),
      ],
      output: {
        headline: s('pct', 'Percent yield', 'pct'),
        stats: [
          s('theoretical', 'Theoretical yield'), s('actual', 'Actual yield'), s('loss', 'Shortfall (theoretical - actual)'), s('lossPct', 'Share lost', 'pct'),
          s('reactantMol', 'Moles of limiting reactant'), s('productMol', 'Moles of product expected'), s('actualMol', 'Moles of product obtained'),
        ],
        table: working,
      },
      answer: 'Percent yield = actual yield / theoretical yield x 100. 8.5 g obtained out of a theoretical 10 g is an 85% yield. Making aspirin from 10 g of salicylic acid (138.12 g/mol, 1 to 1) gives 10 / 138.12 = 0.0724 mol, so a theoretical 0.0724 x 180.16 = 13.04 g; getting 11.2 g is a yield of 85.87%.',
      method: [
        'Percent yield = actual yield / theoretical yield x 100, both in the same unit.',
        'Theoretical yield from the limiting reactant: moles of reactant = mass / molar mass; moles of product = moles of reactant x product coefficient / reactant coefficient; theoretical yield = moles of product x molar mass of the product.',
        'Masses in other units are turned into grams first (1 oz = 28.349523125 g, 1 lb = 453.59237 g, exact).',
      ],
      limits: [
        'The reactant you enter must be the limiting one. If you are unsure, divide the moles of each reactant by its coefficient: the smallest result is the limiting reactant.',
        'A yield above 100% is shown as it is: it usually means a wet or impure product or a wrong theoretical yield, not a better reaction.',
      ],
      examples: [
        { id: 'simple', title: '8.5 g obtained, 10 g expected', input: { mode: 'direct', actual: 8.5, theoretical: 10, massUnit: 'g' } },
        { id: 'aspirin', title: 'Aspirin from 10 g of salicylic acid, 11.2 g obtained', input: { mode: 'stoich', actual: 11.2, reactantMass: 10, reactantMolar: 138.12, reactantCoef: 1, productCoef: 1, productMolar: 180.16, massUnit: 'g' } },
        { id: 'water', title: 'Water from 4 g of hydrogen (2 H2 + O2 to 2 H2O), 30 g obtained', input: { mode: 'stoich', actual: 30, reactantMass: 4, reactantMolar: 2.016, reactantCoef: 2, productCoef: 2, productMolar: 18.015, massUnit: 'g' } },
      ],
      related: ['molecular-weight-calculator', 'percent-error-calculator', 'concentration-calculator', 'percentage-calculator'],
    },
    // ---- 3. Molality ----------------------------------------------------------------------
    {
      ...CHEM, id: 'CG003', slug: 'molality-calculator', fn: 'cgMolality',
      name: 'Molality Calculator', line: 'Moles of solute per kilogram of solvent',
      title: 'Molality Calculator: mol/kg from Masses or Molarity | LIVDAR',
      description: 'Molality of a solution from the solute and solvent masses, or converted from molarity with the solution density, with the mass percent and mole fraction.',
      h1: 'Molality calculator',
      intro: 'Enter the mass of solute, its molar mass and the mass of solvent, or convert a molarity you already have using the density of the solution. Water is the default solvent (18.015 g/mol) for the mole fraction.',
      terms: { moles: 'Moles of solute', solventKg: 'Solvent in kilograms', solutionG: 'Mass of 1 L of solution', soluteG: 'Solute in 1 L', solventG: 'Solvent in 1 L', molality: 'Molality', moleFraction: 'Mole fraction of solute' },
      inputs: [
        f('mode', 'select', { label: 'I know', default: 'masses', options: opts([['masses', 'The solute and solvent masses'], ['molarity', 'The molarity and the solution density']]) }),
        amount('soluteMass', 'Mass of solute', 29.22, { suffix: 'g', hint: 'First option' }),
        amount('solventMass', 'Mass of solvent', 500, { hint: 'First option' }),
        f('solventUnit', 'select', { label: 'Solvent mass unit', default: 'g', options: opts([['g', 'grams (g)'], ['kg', 'kilograms (kg)']]), presets: { g: { solventMass: 500 }, kg: { solventMass: 0.5 } } }),
        molarField('molarMass', 'Molar mass of the solute', 58.44, { hint: '58.44 for table salt (NaCl)' }),
        f('molarity', 'number', { label: 'Molarity', default: 1, exclusiveMin: 0, max: 100, suffix: 'mol/L', crossCheck: true, hint: 'Second option' }),
        densityField({ hint: 'Second option; also used for the molarity in the first' }),
        f('solventMolar', 'number', { label: 'Molar mass of the solvent', default: 18.015, min: CG_MOLAR_MIN, max: 1000, suffix: 'g/mol', hint: '18.015 for water' }),
      ],
      output: {
        headline: s('molality', 'Molality'),
        stats: [s('moles', 'Moles of solute'), s('solventKg', 'Solvent'), s('soluteG', 'Solute'), s('massPct', 'Percent by mass', 'pct'), s('moleFraction', 'Mole fraction of solute'), s('molarity', 'Molarity')],
        table: working,
      },
      answer: 'Molality = moles of solute / kilograms of solvent. 29.22 g of salt (58.44 g/mol) is 0.5 mol; dissolved in 500 g of water that is 0.5 / 0.5 = 1 mol/kg. A 1 mol/L salt solution with a density of 1.04 g/mL holds 1,040 - 58.44 = 981.56 g of water per litre, so its molality is 1 / 0.98156 = 1.0188 mol/kg.',
      method: [
        'Molality m = n / m_solvent, with n = solute mass / molar mass and the solvent in kilograms.',
        'From molarity c: one litre of solution weighs 1,000 x density grams and holds c x molar mass grams of solute, so m = c / ((1,000 x density - c x molar mass) / 1,000).',
        'Mole fraction of solute = n / (n + solvent mass / solvent molar mass); percent by mass = solute / (solute + solvent) x 100.',
      ],
      limits: [
        'The molarity shown with the masses uses the solution density you enter; leave 1 g/mL only for dilute solutions in water.',
        'For a solute that splits into ions, molality counts formula units; multiply by the van \'t Hoff factor for the number of particles (the boiling point calculator does this).',
      ],
      examples: [
        { id: 'salt', title: '29.22 g of salt in 500 g of water', input: { mode: 'masses', soluteMass: 29.22, solventMass: 500, solventUnit: 'g', molarMass: 58.44 } },
        { id: 'sugar', title: '342.3 g of sugar in 2 kg of water', input: { mode: 'masses', soluteMass: 342.3, solventMass: 2, solventUnit: 'kg', molarMass: 342.3, density: 1.06 } },
        { id: 'from-molarity', title: '1 mol/L salt solution, density 1.04 g/mL', input: { mode: 'molarity', molarity: 1, density: 1.04, molarMass: 58.44 } },
      ],
      related: ['concentration-calculator', 'boiling-point-calculator', 'mole-fraction-calculator', 'molecular-weight-calculator'],
    },
    // ---- 4. Boiling point -----------------------------------------------------------------
    {
      ...CHEM, cta: 'stay', cta2: 'areas', id: 'CG004', slug: 'boiling-point-calculator', fn: 'cgBoilingPoint',
      name: 'Boiling Point Calculator', line: 'Boiling point of a solution, or of water at altitude',
      title: 'Boiling Point Calculator: Elevation, Altitude, Pressure | LIVDAR',
      description: 'Boiling point elevation of a solution (ΔT = i x Kb x m), or the boiling point of water at an altitude or a pressure with the Antoine equation.',
      h1: 'Boiling point calculator',
      intro: 'Pick what you want: how much a dissolved substance raises the boiling point of a solvent, or the temperature at which pure water boils high up in the mountains or inside a pressure cooker.',
      terms: { molality: 'Molality', deltaT: 'Boiling point elevation', bp: 'Boiling point', pressure: 'Air pressure', mmHg: 'Pressure in mmHg', antoine: 'Antoine equation', delta: 'Change from sea level' },
      inputs: [
        f('mode', 'select', { label: 'Work out', default: 'masses', options: opts([['masses', 'A solution, from the solute and solvent masses'], ['molality', 'A solution, from its molality'], ['altitude', 'Water at an altitude'], ['pressure', 'Water at a pressure']]) }),
        f('solvent', 'select', { label: 'Solvent', default: 'water', options: SOLVENTS }),
        amount('soluteMass', 'Mass of solute', 58.44, { suffix: 'g', hint: 'Solution from masses' }),
        molarField('molarMass', 'Molar mass of the solute', 58.44, { hint: 'Solution from masses' }),
        amount('solventMass', 'Mass of solvent', 1000, { suffix: 'g', hint: 'Solution from masses' }),
        f('molality', 'number', { label: 'Molality', default: 1, min: 0, max: 50, suffix: 'mol/kg', hint: 'Solution from molality' }),
        f('vantHoff', 'number', { label: 'Van \'t Hoff factor i', default: 2, min: 1, max: 10, step: 0.1, hint: '1 for sugar, 2 for table salt, 3 for calcium chloride' }),
        f('customKb', 'number', { label: 'Kb of the other solvent', default: 0.512, exclusiveMin: 0, max: 100, suffix: '°C kg/mol', hint: 'Other solvent only' }),
        f('customBp', 'number', { label: 'Normal boiling point of the other solvent', default: 100, min: -100, max: 400, hint: 'Other solvent only, in the temperature unit below' }),
        f('altitude', 'number', { label: 'Altitude above sea level', default: 1600, min: -500, max: 36000, crossCheck: true, hint: 'Water at an altitude; up to 11,000 m or 36,000 ft' }),
        f('altUnit', 'select', { label: 'Altitude unit', default: 'm', options: opts([['m', 'metres (m)'], ['ft', 'feet (ft)']]), presets: { m: { altitude: 1600 }, ft: { altitude: 5280 } } }),
        f('pressure', 'number', { label: 'Absolute pressure', default: 200, exclusiveMin: 0, max: 50000, crossCheck: true, hint: 'Water at a pressure; 1 to 5,000 kPa' }),
        f('pUnit', 'select', { label: 'Pressure unit', default: 'kPa', options: PRESSURE_UNITS, presets: { kPa: { pressure: 200 }, hPa: { pressure: 2000 }, atm: { pressure: 2 }, bar: { pressure: 2 }, mmHg: { pressure: 1500 }, psi: { pressure: 29 }, inHg: { pressure: 59 } } }),
        f('tUnit', 'select', { label: 'Temperature unit', default: 'C', options: opts([['C', 'Celsius (°C)'], ['F', 'Fahrenheit (°F)']]), presets: { C: { customBp: 100 }, F: { customBp: 212 } } }),
      ],
      output: {
        headline: s('bp', 'Boiling point'),
        stats: [
          s('delta', 'Change in boiling point'), s('bpC', 'In Celsius'), s('bpF', 'In Fahrenheit'), s('molality', 'Molality'), s('kb', 'Kb used'),
          s('pressureKPa', 'Pressure'), s('pressureAtm', 'Pressure in atmospheres'), s('pressurePsi', 'Pressure in psi'),
        ],
        table: working,
      },
      answer: 'A solute raises the boiling point by ΔT = i x Kb x m. 58.44 g of table salt in 1 kg of water is 1 mol/kg; with i = 2 and Kb = 0.512 °C kg/mol the water boils 2 x 0.512 x 1 = 1.024 °C higher, at 101.02 °C. At 1,600 m the air pressure is about 83.5 kPa, so pure water boils at about 94.7 °C, 5.3 °C lower than at sea level.',
      method: [
        'Boiling point elevation: ΔT = i x Kb x m, with m the molality (moles of solute per kg of solvent) and i the van \'t Hoff factor; the solution boils at the normal boiling point of the solvent + ΔT.',
        'Water at a pressure P (Antoine equation): T = B / (A - log10 P) - C, with P in mmHg and T in °C. Constants for water as widely tabulated: A = 8.07131, B = 1730.63, C = 233.426 (fitted for 1 to 100 °C) and A = 8.14019, B = 1810.94, C = 244.485 (99 to 374 °C); the tool switches where the two lines meet, at 1,014.92 mmHg (135.3 kPa).',
        'Pressure at an altitude h in metres (International Standard Atmosphere, troposphere): P = 101.325 x (1 - 2.25577 x 10^-5 x h)^5.25588 kPa.',
        'Units: 1 atm = 101.325 kPa = 760 mmHg; 1 psi = 6.894757 kPa; 1 inHg = 3.386389 kPa; 1 ft = 0.3048 m; °F = °C x 1.8 + 32.',
      ],
      limits: [
        'Kb values and boiling points of the preset solvents are typical textbook values; tables differ in the last digit. ΔT = i x Kb x m holds for dilute solutions of a solute that does not evaporate.',
        'Altitude uses the standard atmosphere; real air pressure changes with the weather by a few kPa, which moves the boiling point of water by up to about 1 °C. Pressure must be absolute: add about 101 kPa (14.7 psi) to a gauge reading.',
        'Water results are for pure water; compared with the IAPWS-IF97 steam tables they are within about 0.1 °C from 1 to 200 kPa and within 0.7 °C up to 5,000 kPa.',
      ],
      examples: [
        { id: 'salt-water', title: '58.44 g of salt in 1 kg of water', input: { mode: 'masses', solvent: 'water', soluteMass: 58.44, molarMass: 58.44, solventMass: 1000, vantHoff: 2, tUnit: 'C' } },
        { id: 'denver', title: 'Water at 5,280 ft (Denver)', input: { mode: 'altitude', altitude: 5280, altUnit: 'ft', tUnit: 'F' } },
        { id: 'cooker', title: 'Pressure cooker at 15 psi gauge (29.7 psi absolute)', input: { mode: 'pressure', pressure: 29.7, pUnit: 'psi', tUnit: 'C' } },
      ],
      related: ['molality-calculator', 'ideal-gas-law-calculator', 'concentration-calculator', 'unit-converter'],
    },
    // ---- 5. Mole fraction -----------------------------------------------------------------
    {
      ...CHEM, id: 'CG005', slug: 'mole-fraction-calculator', fn: 'cgMoleFraction',
      name: 'Mole Fraction Calculator', line: 'Mole fraction, mole percent and partial pressure',
      title: 'Mole Fraction Calculator with Partial Pressures | LIVDAR',
      description: 'Mole fraction and mole percent of each component of a mixture from masses or moles, with the mass percent, the mean molar mass and partial pressures.',
      h1: 'Mole fraction calculator',
      intro: 'Add a row for each component with its mass in grams (or its amount in moles) and its molar mass. For a gas mixture, enter the total pressure to get the partial pressure of each gas.',
      terms: Object.fromEntries(COMP_KEYS.map((k, i) => [k, `Component ${i + 1}`])),
      inputs: [
        f('basis', 'select', { label: 'Amounts are', default: 'mass', options: opts([['mass', 'Masses in grams'], ['mol', 'Amounts in moles']]), presets: { mass: { components: MF_MASS }, mol: { components: MF_MOL } } }),
        f('components', 'list', {
          label: 'Components of the mixture', minItems: 1, maxItems: CG_COMPONENTS_MAX,
          default: MF_MASS,
          item: [
            f('label', 'select', { label: 'Component', options: opts(COMP_KEYS.map((k, i) => [k, `Component ${i + 1}`])) }),
            f('amount', 'number', { label: 'Mass (g) or moles', min: 0, max: CG_AMOUNT_MAX }),
            f('molarMass', 'number', { label: 'Molar mass (g/mol)', min: CG_MOLAR_MIN, max: CG_MOLAR_MAX }),
          ],
        }),
        f('pressure', 'number', { label: 'Total pressure (for partial pressures, any unit)', default: 101.325, min: 0, max: 1e6, hint: '101.325 kPa = 1 atm' }),
      ],
      output: {
        headline: s('x1', 'Mole fraction of component 1'),
        stats: [
          s('x1Pct', 'Mole percent of component 1', 'pct'), s('partial1', 'Partial pressure of component 1'), s('totalMoles', 'Total moles'),
          s('totalMass', 'Total mass'), s('meanMolar', 'Mean molar mass of the mixture'), s('count', 'Components', 'int'),
        ],
        table: { path: 'rows', columns: [{ path: 'label', label: 'Component', format: 'term' }, { path: 'moles', label: 'Moles', format: 'qty' }, { path: 'x', label: 'Mole fraction', format: 'qty' }, { path: 'molePct', label: 'Mole %', format: 'pct' }, { path: 'massPct', label: 'Mass %', format: 'pct' }, { path: 'partial', label: 'Partial pressure', format: 'qty' }] },
      },
      answer: 'The mole fraction of a component is its moles divided by the total moles. 46.07 g of ethanol (46.07 g/mol) is 1 mol and 54.05 g of water (18.015 g/mol) is 3.0003 mol, so ethanol has a mole fraction of 1 / 4.0003 = 0.25, or 25 mol%, even though it is 46% of the mass.',
      method: [
        'Moles of each component n_i = mass / molar mass (or the moles you entered); mole fraction x_i = n_i / (n_1 + n_2 + ...); mole percent = x_i x 100. The mole fractions add up to 1.',
        'Mass percent = mass_i / total mass x 100, with mass_i = n_i x molar mass when you enter moles.',
        'Mean molar mass of the mixture = total mass / total moles. Partial pressure (Dalton\'s law) p_i = x_i x total pressure.',
      ],
      limits: [
        'Up to 8 components. Partial pressures assume an ideal gas mixture; at high pressure real gases deviate.',
        'Components are numbered in the order you enter them; the headline is the first row.',
      ],
      examples: [
        { id: 'ethanol-water', title: '46.07 g of ethanol and 54.05 g of water', input: { basis: 'mass', components: MF_MASS } },
        { id: 'air', title: 'Dry air by moles at 101.325 kPa', input: { basis: 'mol', pressure: 101.325, components: compRows([[78.08, 28.014], [20.95, 31.998], [0.93, 39.948], [0.04, 44.009]]) } },
        { id: 'nitrox', title: 'Diving gas: 32 mol of oxygen and 68 mol of nitrogen at 4 bar', input: { basis: 'mol', pressure: 4, components: compRows([[32, 31.998], [68, 28.014]]) } },
      ],
      related: ['molality-calculator', 'ideal-gas-law-calculator', 'molecular-weight-calculator', 'concentration-calculator'],
    },
    // ---- 6. Annulus -----------------------------------------------------------------------
    {
      ...GEO, id: 'CG006', slug: 'annulus-calculator', fn: 'cgAnnulus',
      name: 'Annulus Calculator', line: 'Area and edges of a ring or ring sector',
      title: 'Annulus Calculator: Ring Area, Width and Circumference | LIVDAR',
      description: 'Area of an annulus (a ring between two circles) from the radii, diameters or ring width, with both circumferences, and the area of a ring sector.',
      h1: 'Annulus (ring) area calculator',
      intro: 'An annulus is the flat ring between two circles with the same centre, like a washer, a round path around a pond or the cross section of a pipe. Enter the outer and inner sizes, or the outer radius and the ring width. For part of a ring, set an angle below 360°.',
      terms: { R: 'Outer radius R', r: 'Inner radius r', area: 'Area', check: 'Check: mean circumference x width', outerArc: 'Outer edge', innerArc: 'Inner edge' },
      inputs: [
        unitField({ mm: { outer: 100, inner: 60 }, cm: { outer: 10, inner: 6 }, m: { outer: 1, inner: 0.6 }, in: { outer: 4, inner: 2.5 }, ft: { outer: 3, inner: 2 } }),
        f('dims', 'select', { label: 'I know', default: 'radius', options: opts([['radius', 'The outer and inner radius'], ['diameter', 'The outer and inner diameter'], ['width', 'The outer radius and the ring width']]) }),
        len('outer', 'Outer radius or diameter', 10),
        f('inner', 'number', { label: 'Inner radius or diameter, or the ring width', default: 6, min: 0, max: CG_LEN_MAX, crossCheck: true }),
        f('angle', 'number', { label: 'Angle of the ring (360 for a full ring)', default: 360, exclusiveMin: 0, max: 360, suffix: '°' }),
      ],
      output: {
        headline: s('area', 'Area of the ring'),
        stats: [
          s('areaM2', 'In square metres'), s('areaFt2', 'In square feet'), s('outerArc', 'Outer circumference or arc'), s('innerArc', 'Inner circumference or arc'),
          s('width', 'Ring width'), s('meanD', 'Mean diameter'), s('perimeter', 'Total edge length'), s('hole', 'Area of the hole'), s('disc', 'Area of the full disc'),
          s('share', 'Ring share of the disc', 'pct'),
        ],
        table: working,
      },
      answer: 'Area = π x (R² - r²). A ring with an outer radius of 10 cm and an inner radius of 6 cm has an area of π x (100 - 36) = 64π = 201.06 cm², the same as its mean circumference 2π x 8 = 50.27 cm times its width of 4 cm. The outer edge is 62.83 cm and the inner edge 37.70 cm long.',
      method: [
        'Area A = π(R² - r²) = π(R + r)(R - r): the mean circumference times the width.',
        'Ring sector of angle θ: A = θ / 360 x π(R² - r²); arcs θ / 360 x 2πR and θ / 360 x 2πr; its edge adds the two cut edges, 2(R - r).',
        'From diameters, R = D / 2 and r = d / 2; from the width w, r = R - w.',
      ],
      limits: [
        'The two circles must share one centre; for an off centre hole, subtract the hole area from the disc yourself.',
        'Lengths up to 1,000,000 in the chosen unit; areas are also shown in m² and ft².',
      ],
      examples: [
        { id: 'ring', title: 'Outer radius 10 cm, inner radius 6 cm', input: { unit: 'cm', dims: 'radius', outer: 10, inner: 6, angle: 360 } },
        { id: 'washer', title: 'Washer 20 mm across with a 10.5 mm hole', input: { unit: 'mm', dims: 'diameter', outer: 20, inner: 10.5, angle: 360 } },
        { id: 'path', title: 'A 1.2 m path around a round pond, outer radius 5 m, half way round', input: { unit: 'm', dims: 'width', outer: 5, inner: 1.2, angle: 180 } },
      ],
      related: ['circle-calculator', 'area-calculator', 'tube-calculator', 'circle-sector-calculator'],
    },
    // ---- 7. Capsule -----------------------------------------------------------------------
    {
      ...GEO, id: 'CG007', slug: 'capsule-calculator', fn: 'cgCapsule',
      name: 'Capsule Calculator', line: 'Volume and surface of a capsule shape',
      title: 'Capsule Volume and Surface Area Calculator | LIVDAR',
      description: 'Volume and surface area of a capsule (a cylinder with a half sphere at each end) from its radius or diameter and length, in litres and US gallons too.',
      h1: 'Capsule volume and surface area calculator',
      intro: 'A capsule, also called a spherocylinder, is a cylinder closed by a half sphere at each end, like a pill, a gas tank with round ends or a submarine hull. Enter the radius or diameter and either the straight middle part or the total length.',
      terms: { r: 'Radius r', a: 'Straight length a', cyl: 'Cylinder part', ends: 'Two half spheres', V: 'Volume V', S: 'Surface area' },
      inputs: [
        unitField({ mm: { size: 50, length: 200 }, cm: { size: 5, length: 20 }, m: { size: 0.5, length: 2 }, in: { size: 2, length: 8 }, ft: { size: 1, length: 4 } }),
        MEASURE,
        len('size', 'Radius or diameter', 5),
        f('lengthKind', 'select', { label: 'The length is', default: 'straight', options: opts([['straight', 'The straight middle part only'], ['total', 'The total length, end to end']]) }),
        f('length', 'number', { label: 'Length', default: 20, min: 0, max: CG_LEN_MAX, crossCheck: true }),
      ],
      output: {
        headline: s('V', 'Volume'),
        stats: [
          s('litres', 'Litres'), s('usGal', 'US gallons'), s('S', 'Surface area'), s('total', 'Total length'), s('straight', 'Straight part'),
          s('d', 'Diameter'), s('circ', 'Circumference'), s('cyl', 'Volume of the cylinder part'), s('ends', 'Volume of the two ends'),
        ],
        table: working,
      },
      answer: 'V = πr²a + 4/3 πr³. A capsule of radius 5 cm with a 20 cm straight middle holds π x 25 x 20 = 1,570.80 cm³ in the cylinder plus 4/3 x π x 125 = 523.60 cm³ in the two ends: 2,094.40 cm³, or 2.09 litres. Its surface is 2π x 5 x 20 + 4π x 25 = 942.48 cm² and it is 30 cm long overall.',
      method: [
        'Volume V = πr²a + (4/3)πr³, with a the straight length; the two half spheres make one whole sphere.',
        'Surface area S = 2πra + 4πr². Total length = a + 2r, so from the total length L, a = L - 2r.',
        '1 litre = 1,000 cm³; 1 US gallon = 3.785411784 litres; 1 in = 2.54 cm (exact).',
      ],
      limits: [
        'Real tanks often have flatter dished or elliptical ends, which hold less than half spheres; use this as an upper estimate for them.',
        'For a container, measure the inside; wall thickness is not included.',
      ],
      examples: [
        { id: 'capsule', title: 'Radius 5 cm, straight part 20 cm', input: { unit: 'cm', measure: 'r', size: 5, lengthKind: 'straight', length: 20 } },
        { id: 'tank', title: 'Tank 1 m across and 3 m long end to end', input: { unit: 'm', measure: 'd', size: 1, lengthKind: 'total', length: 3 } },
        { id: 'pill', title: 'Pill 7 mm across and 21 mm long', input: { unit: 'mm', measure: 'd', size: 7, lengthKind: 'total', length: 21 } },
      ],
      related: ['cylinder-volume-calculator', 'sphere-volume-calculator', 'tank-volume-calculator', 'stadium-shape-calculator'],
    },
    // ---- 8. Stadium -----------------------------------------------------------------------
    {
      ...GEO, id: 'CG008', slug: 'stadium-shape-calculator', fn: 'cgStadium',
      name: 'Stadium Shape Calculator', line: 'Area and perimeter of a rounded rectangle track shape',
      title: 'Stadium Shape Calculator: Area and Perimeter | LIVDAR',
      description: 'Area and perimeter of a stadium shape (a rectangle with half circles on two ends, like a running track or an oval table) from its radius and length.',
      h1: 'Stadium shape (obround) calculator',
      intro: 'A stadium, also called an obround or discorectangle, is a rectangle with a half circle on each short side: the shape of a running track, a racetrack, a pill seen from above or an oval table. Enter the radius of the round ends (or the width) and the straight length or the total length.',
      terms: { r: 'Radius r', a: 'Straight length a', rect: 'Rectangle part', endsArea: 'Two half circles', area: 'Area', perimeter: 'Perimeter' },
      inputs: [
        unitField({ mm: { size: 450, length: 1000 }, cm: { size: 45, length: 100 }, m: { size: 36.5, length: 84.39 }, in: { size: 18, length: 40 }, ft: { size: 120, length: 277 } }, 'm'),
        f('measure', 'select', { label: 'I know the', default: 'r', options: opts([['r', 'Radius of the round ends'], ['d', 'Width (diameter of the round ends)']]) }),
        len('size', 'Radius or width', 36.5),
        f('lengthKind', 'select', { label: 'The length is', default: 'straight', options: opts([['straight', 'The straight sides only'], ['total', 'The total length, end to end']]) }),
        f('length', 'number', { label: 'Length', default: 84.39, min: 0, max: CG_LEN_MAX, crossCheck: true }),
      ],
      output: {
        headline: s('area', 'Area'),
        stats: [
          s('perimeter', 'Perimeter'), s('areaM2', 'In square metres'), s('areaFt2', 'In square feet'), s('total', 'Total length'), s('width', 'Width'),
          s('straight', 'Straight sides'), s('curved', 'Both curved ends together'), s('rect', 'Rectangle part'), s('ends', 'Two half circles'),
        ],
        table: working,
      },
      answer: 'Area = 2ra + πr² and perimeter = 2a + 2πr. The inside edge of a standard running track, with 84.39 m straights and 36.5 m bends, is 2 x 84.39 + 2π x 36.5 = 398.12 m round and encloses 10,345.86 m². The running line 0.3 m further out, at a radius of 36.8 m, measures 400.00 m.',
      method: [
        'Area A = 2ra + πr²: the rectangle 2r by a plus one whole circle made of the two ends.',
        'Perimeter P = 2a + 2πr: the two straight sides plus one whole circumference.',
        'From the width W, r = W / 2; from the total length L, a = L - 2r.',
      ],
      limits: [
        'The ends must be exact half circles as wide as the rectangle. Ovals drawn with several radii, such as some race tracks, need their own sums.',
        'Lengths up to 1,000,000 in the chosen unit.',
      ],
      examples: [
        { id: 'track', title: 'Running track inside edge: 84.39 m straights, 36.5 m bends', input: { unit: 'm', measure: 'r', size: 36.5, lengthKind: 'straight', length: 84.39 } },
        { id: 'table', title: 'Oval table 90 cm wide and 180 cm long', input: { unit: 'cm', measure: 'd', size: 90, lengthKind: 'total', length: 180 } },
        { id: 'rug', title: 'Rug 3 ft wide and 5 ft long', input: { unit: 'ft', measure: 'd', size: 3, lengthKind: 'total', length: 5 } },
      ],
      related: ['area-calculator', 'perimeter-calculator', 'circle-calculator', 'ellipse-calculator'],
    },
    // ---- 9. Tube --------------------------------------------------------------------------
    {
      ...GEO, id: 'CG009', slug: 'tube-calculator', fn: 'cgTube',
      name: 'Tube and Pipe Weight Calculator', line: 'Weight, volume and surface of a hollow tube',
      title: 'Tube Calculator: Pipe Weight, Volume and Surface | LIVDAR',
      description: 'Weight of a round tube or pipe in steel, aluminium, copper, PVC and more, from its outside diameter, wall and length, with volume, capacity and surface.',
      h1: 'Tube and pipe weight calculator',
      intro: 'Enter the outside diameter, the wall thickness (or the inside diameter) and the length, then pick the material. You get the weight, the weight per metre and per foot, the material volume, what the tube holds and its surfaces.',
      terms: { id: 'Inside diameter', wall: 'Wall thickness', section: 'Cross section of the wall', volume: 'Volume of material', weight: 'Weight', perM: 'Weight per metre' },
      inputs: [
        f('sizeUnit', 'select', { label: 'Diameter and wall unit', default: 'mm', options: opts([['mm', 'millimetres (mm)'], ['cm', 'centimetres (cm)'], ['in', 'inches (in)']]), presets: { mm: { od: 48.3, inner: 3.2 }, cm: { od: 4.83, inner: 0.32 }, in: { od: 1.9, inner: 0.145 } } }),
        len('od', 'Outside diameter', 48.3),
        f('wallKind', 'select', { label: 'I know the', default: 'wall', options: opts([['wall', 'Wall thickness'], ['id', 'Inside diameter']]) }),
        f('inner', 'number', { label: 'Wall thickness or inside diameter', default: 3.2, exclusiveMin: 0, max: CG_LEN_MAX, crossCheck: true }),
        len('length', 'Length of the tube', 6),
        f('lengthUnit', 'select', { label: 'Length unit', default: 'm', options: UNITS, presets: { mm: { length: 6000 }, cm: { length: 600 }, m: { length: 6 }, in: { length: 240 }, ft: { length: 20 } } }),
        f('material', 'select', { label: 'Material', default: 'steel', options: MATERIALS }),
        f('density', 'number', { label: 'Density of the other material', default: 7850, min: CG_DENSITY_MIN, max: CG_DENSITY_MAX, suffix: 'kg/m³', hint: 'Other material only' }),
      ],
      output: {
        headline: s('kg', 'Weight'),
        stats: [
          s('lb', 'Weight in pounds'), s('perM', 'Weight per metre'), s('perFt', 'Weight per foot'), s('volume', 'Volume of material'), s('section', 'Cross section of the wall'),
          s('id', 'Inside diameter'), s('wall', 'Wall thickness'), s('capacity', 'Capacity (inside volume)'), s('capacityGal', 'Capacity in US gallons'),
          s('outerS', 'Outside surface'), s('innerS', 'Inside surface'), s('totalS', 'Total surface with both ends'), s('density', 'Density used'),
        ],
        table: working,
      },
      answer: 'Weight = π / 4 x (D² - d²) x length x density. A steel tube 48.3 mm across with a 3.2 mm wall has an inside diameter of 41.9 mm and a wall cross section of π / 4 x (48.3² - 41.9²) = 453.39 mm². At 7,850 kg/m³ that is 3.56 kg per metre, so a 6 m length weighs 21.35 kg (47.08 lb).',
      method: [
        'Inside diameter d = D - 2t from the outside diameter D and the wall t (or t = (D - d) / 2).',
        'Wall cross section A = π / 4 x (D² - d²); volume of material = A x length; weight = volume x density; weight per metre = A (in m²) x density.',
        'Capacity = π / 4 x d² x length; outside surface = πDL; inside surface = πdL.',
        'Units (exact, NIST SP 811): 1 in = 25.4 mm; 1 ft = 0.3048 m; 1 lb = 0.45359237 kg; 1 US gallon = 3.785411784 L.',
      ],
      limits: [
        'Densities are typical values for each material; alloys, grades and plastics differ by a few percent, and galvanising, paint or lining add weight. For a supplier\'s exact figure, enter its density as another material.',
        'Nominal pipe sizes are not actual diameters: use the real outside diameter and wall from the pipe schedule or the product sheet.',
      ],
      examples: [
        { id: 'scaffold', title: 'Steel tube 48.3 x 3.2 mm, 6 m long', input: { sizeUnit: 'mm', od: 48.3, wallKind: 'wall', inner: 3.2, lengthUnit: 'm', length: 6, material: 'steel' } },
        { id: 'pipe-in', title: 'Steel pipe 1.9 in OD, 0.145 in wall, 21 ft long', input: { sizeUnit: 'in', od: 1.9, wallKind: 'wall', inner: 0.145, lengthUnit: 'ft', length: 21, material: 'steel' } },
        { id: 'copper', title: 'Copper pipe 22 mm OD, 20 mm ID, 3 m long', input: { sizeUnit: 'mm', od: 22, wallKind: 'id', inner: 20, lengthUnit: 'm', length: 3, material: 'copper' } },
      ],
      related: ['cylinder-volume-calculator', 'annulus-calculator', 'density-calculator', 'tank-volume-calculator', 'torus-calculator'],
    },
    // ---- 10. Frustum ----------------------------------------------------------------------
    {
      ...GEO, id: 'CG010', slug: 'frustum-calculator', fn: 'cgFrustum',
      name: 'Frustum Calculator', line: 'Volume and surface of a cut cone or pyramid',
      title: 'Frustum Calculator: Cone and Pyramid Frustum Volume | LIVDAR',
      description: 'Volume, slant height and surface area of a frustum of a cone or of a square or rectangular pyramid, such as a bucket, a lampshade, a planter or a hopper.',
      h1: 'Frustum calculator (truncated cone or pyramid)',
      intro: 'A frustum is a cone or pyramid with its top cut off parallel to the base: a bucket, a flower pot, a lampshade or a hopper. Enter the bottom and top sizes and the height straight up between them.',
      terms: { R: 'Bottom radius R', r: 'Top radius r', V: 'Volume V', slant: 'Slant height', slant2: 'Slant height of the end faces', lateral: 'Side surface', total: 'Total surface' },
      inputs: [
        unitField({ mm: { bottom: 100, top: 60, bottomWidth: 80, topWidth: 40, height: 80 }, cm: { bottom: 10, top: 6, bottomWidth: 8, topWidth: 4, height: 8 }, m: { bottom: 1, top: 0.6, bottomWidth: 0.8, topWidth: 0.4, height: 0.8 }, in: { bottom: 4, top: 2.5, bottomWidth: 3, topWidth: 1.5, height: 3 }, ft: { bottom: 3, top: 2, bottomWidth: 2, topWidth: 1, height: 2 } }),
        f('shape', 'select', { label: 'Shape', default: 'cone', options: opts([['cone', 'Cone frustum (round)'], ['square', 'Square pyramid frustum'], ['rect', 'Rectangular frustum (hopper or tray)']]) }),
        f('measure', 'select', { label: 'For a cone, I know the', default: 'r', options: opts([['r', 'Radii'], ['d', 'Diameters']]) }),
        len('bottom', 'Bottom: radius, diameter or length', 10),
        f('top', 'number', { label: 'Top: radius, diameter or length', default: 6, min: 0, max: CG_LEN_MAX }),
        len('bottomWidth', 'Bottom width', 8, { hint: 'Rectangular frustum only' }),
        f('topWidth', 'number', { label: 'Top width', default: 4, min: 0, max: CG_LEN_MAX, hint: 'Rectangular frustum only' }),
        len('height', 'Height (straight up, not along the side)', 8),
      ],
      output: {
        headline: s('V', 'Volume'),
        stats: [
          s('litres', 'Litres'), s('usGal', 'US gallons'), s('slant', 'Slant height'), s('slant2', 'Slant height of the end faces'), s('edge', 'Length of a side edge'),
          s('lateral', 'Side surface'), s('total', 'Total surface'), s('bottomArea', 'Bottom area'), s('topArea', 'Top area'), s('apex', 'Height of the whole cone or pyramid'),
        ],
        table: working,
      },
      answer: 'A cone frustum holds V = πh / 3 x (R² + Rr + r²). With a bottom radius of 10 cm, a top radius of 6 cm and a height of 8 cm that is π x 8 / 3 x (100 + 60 + 36) = 1,642.01 cm³ (1.64 litres). Its slant height is √(8² + 4²) = 8.94 cm, its side surface π x (10 + 6) x 8.94 = 449.59 cm², and the whole cone it was cut from would be 20 cm tall.',
      method: [
        'Cone frustum: V = πh / 3 x (R² + Rr + r²); slant s = √(h² + (R - r)²); side surface π(R + r)s.',
        'Square pyramid frustum with sides a and b: V = h / 3 x (a² + ab + b²); face height s = √(h² + ((a - b) / 2)²); side surface 2(a + b)s.',
        'Rectangular frustum, bottom a1 x b1 and top a2 x b2 (prismoidal formula): V = h / 6 x (a1b1 + a2b2 + (a1 + a2)(b1 + b2)); each pair of faces is a trapezoid with its own slant height.',
        'Height of the whole cone or pyramid = h x larger size / (larger size - smaller size). 1 litre = 1,000 cm³; 1 US gallon = 3.785411784 L.',
      ],
      limits: [
        'The top must be centred above the bottom and parallel to it (a right frustum). A top size of 0 gives the full cone or pyramid.',
        'For a container, use the inside sizes to get what it holds; the rim, the wall and a rounded bottom are not included.',
      ],
      examples: [
        { id: 'cone', title: 'Cone frustum: radii 10 and 6 cm, 8 cm high', input: { unit: 'cm', shape: 'cone', measure: 'r', bottom: 10, top: 6, height: 8 } },
        { id: 'bucket', title: 'Bucket 30 cm across the top, 25 cm at the bottom, 35 cm high', input: { unit: 'cm', shape: 'cone', measure: 'd', bottom: 25, top: 30, height: 35 } },
        { id: 'hopper', title: 'Hopper 2 x 1.5 m at the top, 0.4 x 0.3 m at the bottom, 1.2 m high', input: { unit: 'm', shape: 'rect', bottom: 0.4, bottomWidth: 0.3, top: 2, topWidth: 1.5, height: 1.2 } },
      ],
      related: ['cone-volume-calculator', 'cylinder-volume-calculator', 'cuboid-calculator', 'tank-volume-calculator'],
    },
    // ---- 11. Quadrilateral ------------------------------------------------------------------
    {
      ...GEO, id: 'CG011', slug: 'quadrilateral-calculator', fn: 'cgQuadrilateral',
      name: 'Quadrilateral Calculator', line: 'Solve any four sided shape from its sides and an angle',
      title: 'Quadrilateral Calculator: Angles, Diagonals and Area | LIVDAR',
      description: 'Solve a quadrilateral from four sides and one angle, or as a cyclic quadrilateral: all four angles, both diagonals, the area and the largest possible area.',
      h1: 'Quadrilateral calculator',
      intro: 'Four sides alone do not fix a quadrilateral: it can fold like a hinge. Add one angle and the shape is fixed; or choose cyclic (all corners on one circle), which gives the largest area those sides can enclose. Sides go round in order: a = AB, b = BC, c = CD, d = DA, with angle A between d and a.',
      terms: { s: 'Half perimeter s', p: 'Diagonal BD', q: 'Diagonal AC', A: 'Angle A', B: 'Angle B', C: 'Angle C', D: 'Angle D', area: 'Area', bret: 'Check: Bretschneider\'s formula', R: 'Circumradius', convex: 'Convex', concave: 'Concave (one angle above 180°)' },
      inputs: [
        unitField({ mm: { a: 50, b: 60, c: 40, d: 70 }, cm: { a: 5, b: 6, c: 4, d: 7 }, m: { a: 5, b: 6, c: 4, d: 7 }, in: { a: 5, b: 6, c: 4, d: 7 }, ft: { a: 5, b: 6, c: 4, d: 7 } }),
        f('mode', 'select', { label: 'I know', default: 'angle', options: opts([['angle', 'Four sides and angle A'], ['cyclic', 'Four sides, corners on one circle (cyclic)']]) }),
        len('a', 'Side a (AB)', 5, { crossCheck: true }),
        len('b', 'Side b (BC)', 6, { crossCheck: true }),
        len('c', 'Side c (CD)', 4, { crossCheck: true }),
        len('d', 'Side d (DA)', 7, { crossCheck: true }),
        f('angle', 'number', { label: 'Angle A, between sides d and a', default: 70, exclusiveMin: 0, max: 179.99, suffix: '°', crossCheck: true, hint: 'Four sides and angle A only' }),
      ],
      output: {
        headline: s('area', 'Area'),
        stats: [
          s('perimeter', 'Perimeter'), s('A', 'Angle A'), s('B', 'Angle B'), s('C', 'Angle C'), s('D', 'Angle D'), s('p', 'Diagonal BD'), s('q', 'Diagonal AC'),
          s('kind', 'Shape', 'term'), s('maxArea', 'Largest area with these sides (cyclic)'), s('R', 'Radius of the circle through the corners'),
          s('areaM2', 'In square metres'), s('areaFt2', 'In square feet'),
        ],
        table: working,
        figure: { label: 'The solved quadrilateral', ratio: [4, 3], words: { toScale: 'Drawn to scale' } },
      },
      answer: 'Split the shape along diagonal BD. With sides 5, 6, 4 and 7 cm and angle A = 70°, BD = √(5² + 7² - 2 x 5 x 7 x cos 70°) = 7.08 cm; the law of cosines then gives C = 87.68°, B = 102.78° and D = 99.53°, and the area ½ x 5 x 7 x sin 70° + ½ x 6 x 4 x sin 87.68° = 28.43 cm². As a cyclic quadrilateral the same sides enclose the most: 28.98 cm².',
      method: [
        'Diagonal BD = √(a² + d² - 2ad cos A). Triangle BCD has sides b, c and BD, so cos C = (b² + c² - BD²) / (2bc); angles B and D are the sums of the angles the diagonal makes in both triangles, and A + B + C + D = 360°.',
        'Area = ½ ad sin A + ½ bc sin C, checked with Bretschneider\'s formula √((s - a)(s - b)(s - c)(s - d) - abcd cos²((A + C) / 2)), s being half the perimeter. Diagonal AC = √(a² + b² - 2ab cos B).',
        'Cyclic quadrilateral: area = √((s - a)(s - b)(s - c)(s - d)) (Brahmagupta); cos A = (a² + d² - b² - c²) / (2(ad + bc)); C = 180° - A; diagonals √((ab + cd)(ac + bd) / (ad + bc)) and √((ac + bd)(ad + bc) / (ab + cd)); circumradius √((ab + cd)(ac + bd)(ad + bc)) / (4 x area).',
      ],
      limits: [
        'Each side must be shorter than the other three together, and angle A must allow side b and c to close the shape; the tool says which value does not fit.',
        'Of the two shapes that four sides and one angle can make, the tool takes the one with C on the far side of diagonal BD (the usual drawing). It may be concave; the result says so.',
        'For the area of a quadrilateral from two opposite angles, use the area calculator; this tool solves the whole shape.',
      ],
      examples: [
        { id: 'general', title: 'Sides 5, 6, 4 and 7 cm, angle A 70°', input: { unit: 'cm', mode: 'angle', a: 5, b: 6, c: 4, d: 7, angle: 70 } },
        { id: 'cyclic', title: 'The same sides on one circle', input: { unit: 'cm', mode: 'cyclic', a: 5, b: 6, c: 4, d: 7 } },
        { id: 'plot', title: 'Plot of land 30, 42, 28 and 36 m with a 95° corner', input: { unit: 'm', mode: 'angle', a: 30, b: 42, c: 28, d: 36, angle: 95 } },
      ],
      related: ['area-calculator', 'triangle-calculator', 'rhombus-calculator', 'trig-calculator'],
    },
    // ---- 12. Cycloid --------------------------------------------------------------------------
    {
      ...GEO, id: 'CG012', slug: 'cycloid-calculator', fn: 'cgCycloid',
      name: 'Cycloid Calculator', line: 'Arc length, area and points of a cycloid',
      title: 'Cycloid Calculator: Arc Length, Area and Points | LIVDAR',
      description: 'Length, area and height of a cycloid, the curve traced by a point on a rolling wheel, with the position of the point at any angle and a table of points.',
      h1: 'Cycloid calculator',
      intro: 'A cycloid is the path of a point on the rim of a wheel rolling along a straight line, such as a bicycle valve. Enter the wheel radius or diameter, how many turns (arches) and an angle of turn to locate the point.',
      terms: {},
      inputs: [
        unitField({ mm: { size: 100 }, cm: { size: 10 }, m: { size: 0.35 }, in: { size: 13 }, ft: { size: 1 } }),
        MEASURE,
        len('size', 'Radius or diameter of the rolling circle', 10),
        f('arches', 'integer', { label: 'Number of arches (turns of the wheel)', default: 1, min: 1, max: 1000 }),
        f('angle', 'number', { label: 'Angle the wheel has turned', default: 90, min: 0, max: 360, suffix: '°' }),
      ],
      output: {
        headline: s('length', 'Length of the curve'),
        stats: [
          s('arch', 'Length of one arch'), s('area', 'Area under the curve'), s('archArea', 'Area under one arch'), s('base', 'Distance rolled'), s('height', 'Height of an arch'),
          s('ratio', 'Arch length / distance rolled', 'num3'), s('x', 'Point: distance along'), s('y', 'Point: height'), s('s', 'Point: path travelled so far'),
          s('curvature', 'Radius of curvature at the point'),
        ],
        table: { path: 'rows', columns: [{ path: 'theta', label: 'Angle turned', format: 'qty' }, { path: 'x', label: 'x', format: 'qty' }, { path: 'y', label: 'y', format: 'qty' }, { path: 's', label: 'Path length', format: 'qty' }] },
        // The first arch, the rolling circle and the point to scale (cgCycloidFigure).
        figure: { label: 'The arch traced by the point P', ratio: [2, 1], words: { toScale: 'Drawn to scale', first: 'Drawn to scale: the first arch' } },
        chart: { label: 'The arches and the path of the point so far', path: 'curve', kind: 'line', x: { path: 'x', label: 'Distance along', format: 'num2' }, series: [{ path: 'y', label: 'Cycloid', format: 'num2' }, { path: 'path', label: 'Path of the point so far', format: 'num2' }, { path: 'stem', label: 'Point at the angle turned', format: 'num2' }] },
      },
      answer: 'One arch of a cycloid is 8r long and 2r high, encloses 3πr² and spans 2πr. For a circle of radius 10 cm, one arch is 80 cm long over a base of 62.83 cm, with 942.48 cm² under it. After a quarter turn (90°) the point is at x = 10 x (π/2 - 1) = 5.71 cm, y = 10 cm, having travelled 11.72 cm.',
      method: [
        'Point after turning θ (in radians): x = r(θ - sin θ), y = r(1 - cos θ).',
        'Path length to θ: s = 4r(1 - cos(θ / 2)); one full arch (θ = 2π) is 8r. Area under one arch 3πr²; width of an arch 2πr; height 2r.',
        'Radius of curvature at θ: 4r sin(θ / 2), zero at the cusps where the point touches the ground. The ratio of arch length to base is 4 / π.',
        'The chart draws the arches rolled, up to 10, the path of the point in the first arch from the start to the angle turned, and a line from the ground up to the point.',
        'The drawing shows the first arch to scale, the rolling circle after turning θ with its centre at x = rθ, y = r, the point P on its rim at x = r(θ - sin θ), y = r(1 - cos θ), and the path of P so far; θ is marked at the centre, from the radius down to the ground round to the radius to P.',
      ],
      limits: [
        'An ideal cycloid: the circle rolls on a flat line without slipping. A point inside or outside the rim traces a different curve (a trochoid).',
        'The point position and its path length are within one arch; the totals multiply by the number of arches.',
      ],
      examples: [
        { id: 'circle', title: 'Radius 10 cm, a quarter turn', input: { unit: 'cm', measure: 'r', size: 10, arches: 1, angle: 90 } },
        { id: 'bike', title: 'Bike wheel 0.7 m across, valve after 10 turns', input: { unit: 'm', measure: 'd', size: 0.7, arches: 10, angle: 180 } },
        { id: 'inches', title: 'Wheel radius 13 in, 120° of turn', input: { unit: 'in', measure: 'r', size: 13, arches: 1, angle: 120 } },
      ],
      related: ['circle-calculator', 'trig-calculator', 'annulus-calculator'],
    },
  ];
}

export const ART = {
  'concentration-calculator': ['how strong a solution is', 'a clay measuring flask of coloured liquid, a small pile of salt crystals on a spoon and a balance scale'],
  'percent-yield-calculator': ['what a reaction really makes compared with the maximum', 'a clay beaker pouring crystals onto a scale next to a slightly fuller ghost beaker outline and a small flask'],
  'molality-calculator': ['solute dissolved in a kilogram of solvent', 'a clay balance with a jug of water on one pan and a small heap of sugar cubes on the other'],
  'boiling-point-calculator': ['water boiling at sea level and in the mountains', 'a clay pot of bubbling water on a camping stove in front of snowy mountain peaks, a thermometer beside it'],
  'mole-fraction-calculator': ['the share of each substance in a mixture', 'clay spheres in three colours mixed in a glass jar, a few of each lined up beside it'],
  'annulus-calculator': ['a flat ring between two circles', 'a clay metal washer, a round garden path around a pond and a ring shaped donut'],
  'capsule-calculator': ['a cylinder with round ends', 'a clay pill capsule, a long tank with round ends and a ruler beside them'],
  'stadium-shape-calculator': ['a rectangle with half circles on the ends', 'a clay running track seen from above with lanes and a green infield, an oval table nearby'],
  'tube-calculator': ['the weight of a hollow tube', 'clay steel pipes stacked on a workbench, a cut pipe end showing its wall, a hanging scale'],
  'frustum-calculator': ['a cone with its top cut off', 'a clay bucket, a flower pot and a lampshade lined up, a small hopper'],
  'quadrilateral-calculator': ['a four sided shape with uneven sides', 'a clay field plot with four uneven fence sides, a protractor at one corner and a string across the diagonal'],
  'cycloid-calculator': ['the curve traced by a point on a rolling wheel', 'a clay bicycle wheel rolling on a flat board with a dotted arch shaped path traced by its valve'],
};
