// Family j4home: tool definitions (owned by its builder).
// Home, craft, kitchen and party measurements: pizza and taco quantities,
// sourdough, priming sugar, plant spacing, quilts, tablecloths, rugs,
// wainscoting, recessed lighting, TV height and distance, shoelaces. Ids use
// the QK prefix, batch 34. HOLD until the owner approves them. Amounts per
// person, prices and material values are the reader's inputs. No research
// figures here (this repository is public).

import { schemaField as f } from '../../core.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const show = (field, ...values) => ({ showWhen: { field, in: values } });
const common = {
  status: 'HOLD', researchDecision: 'DISCOVERY_2026_12_19_J_MEASURED', riskClass: 'low', batch: 34, engineId: 'EVERYDAY',
  family: 'j4home', category: 'everyday', sourceIds: [], sources: [], cta: 'move', cta2: 'areas',
};
const KITCHEN = { ...common, cta: 'stay', cta2: 'work' };
const q = (path, label) => ({ path, format: 'qty', label });
const int = (path, label) => ({ path, format: 'int', label });
const term = (path, label) => ({ path, format: 'term', label });

// ---- Sources --------------------------------------------------------------------
const NIST = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors (1 in = 2.54 cm, 1 ft = 0.3048 m, 1 oz = 28.349523125 g, 1 lb = 0.45359237 kg, 1 US gal = 3.785411784 L), accessed 19 December 2026', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };
const KAB = { name: 'King Arthur Baking: Baker\'s percentage (every ingredient as a percentage of the total flour weight), accessed 19 December 2026', url: 'https://www.kingarthurbaking.com/pro/reference/bakers-percentage' };
const HTB = { name: 'John Palmer, How to Brew, chapter 11: Priming and bottling (volumes of CO2 and priming with corn sugar or table sugar), accessed 19 December 2026', url: 'https://howtobrew.com/section-1/chapter-11/' };
const NIST_CO2 = { name: 'NIST Chemistry WebBook, carbon dioxide: Henry\'s law data (k°H = 0.034 mol/(kg bar), d(ln kH)/d(1/T) = 2400 K, compiled by R. Sander), accessed 19 December 2026', url: 'https://webbook.nist.gov/cgi/cbook.cgi?ID=C124389&Mask=10' };
const CIAAW = { name: 'IUPAC CIAAW: standard atomic weights (C 12.011, H 1.008, O 15.999), accessed 19 December 2026', url: 'https://www.ciaaw.org/atomic-weights.htm' };
const SI = { name: 'BIPM: The International System of Units (SI Brochure): the lux is one lumen per square metre', url: 'https://www.bipm.org/en/publications/si-brochure' };
const SMPTE = { name: 'SMPTE EG 18-1994, Design of Effective Cine Theaters (a picture filling at least 30° of the horizontal field of view), accessed 19 December 2026', url: 'https://doi.org/10.5594/SMPTE.EG18.1994' };
const LACE = { name: 'Ian Fieggen, Ian\'s Shoelace Site: shoelace length formulas (P pairs, H and V spacing, L length of each end; criss cross, straight bar and straight European lacing), accessed 19 December 2026', url: 'https://www.fieggen.com/shoelace/lengthformulas.htm' };

export function TOOLS() {
  return [
    // ---- 1. Pizza party -----------------------------------------------------------------
    {
      ...KITCHEN, id: 'QK001', slug: 'pizza-party-calculator', fn: 'hkPizzaParty', sources: [],
      name: 'Pizza Party Calculator', line: 'How many pizzas to order for a group',
      title: 'Pizza Party Calculator: How Many Pizzas to Order | LIVDAR',
      description: 'Work out how many pizzas to order from the number of guests, slices each and slices per pizza, with a safety margin, leftovers and the pizza area per person.',
      h1: 'Pizza party calculator',
      intro: 'Enter the number of people, how many slices each will eat and how many slices your pizzeria cuts. Add a margin for big appetites; the diameter shows how much pizza each person gets.',
      inputs: [
        f('people', 'integer', { label: 'People', default: 12, min: 1, max: 10000 }),
        f('slices', 'number', { label: 'Slices per person', default: 3, min: 0.5, max: 20, step: 0.5 }),
        f('perPizza', 'integer', { label: 'Slices in one pizza', default: 8, min: 2, max: 24, hint: 'Ask the pizzeria: it depends on the size and the shop.' }),
        f('extraPct', 'number', { label: 'Extra for big appetites', suffix: '%', default: 0, min: 0, max: 100 }),
        f('unit', 'select', { label: 'Diameter unit', default: 'in', options: opts([['in', 'inches (in)'], ['cm', 'centimetres (cm)']]), presets: { in: { diameter: 14 }, cm: { diameter: 35 } } }),
        f('diameter', 'number', { label: 'Pizza diameter', default: 14, min: 5, max: 100 }),
      ],
      output: {
        headline: int('pizzas', 'Pizzas to order'),
        stats: [q('slicesWanted', 'Slices needed'), int('slicesOrdered', 'Slices ordered'), q('leftover', 'Slices left over'), q('perPerson', 'Slices per person ordered'), q('areaEach', 'Area of one pizza'), q('areaPerPerson', 'Pizza area per person')],
      },
      answer: 'Multiply the people by the slices each, add any margin, and divide by the slices in one pizza, rounding up. Twelve people eating 3 slices each need 36 slices; at 8 slices a pizza that is 4.5, so order 5 pizzas, which leaves 4 slices over. A 14 in pizza has π x 7² = 153.9 in², so five give each person about 64 in².',
      method: [
        'Pizzas = people x slices per person x (1 + margin) / slices per pizza, rounded up to a whole pizza.',
        'Area of a round pizza = π x (diameter / 2)²: a 16 in pizza has 1.31 times the area of a 14 in one, so compare sizes by area, not by diameter.',
      ],
      limits: [
        'Slices per pizza and appetite vary by shop and by guest; children and a buffet with other food need fewer slices.',
        'Square and rectangular pizzas are not covered by the area figures.',
      ],
      examples: [
        { id: 'dozen', title: '12 people, 3 slices each, 8 slice pizzas', input: { people: 12, slices: 3, perPizza: 8, extraPct: 0, unit: 'in', diameter: 14 } },
        { id: 'class', title: '30 people, 2.5 slices each, 10% extra, 35 cm pizzas', input: { people: 30, slices: 2.5, perPizza: 8, extraPct: 10, unit: 'cm', diameter: 35 } },
      ],
      related: ['taco-bar-calculator', 'sourdough-calculator', 'recipe-scaler'],
    },
    // ---- 2. Taco bar ----------------------------------------------------------------------
    {
      ...KITCHEN, id: 'QK002', slug: 'taco-bar-calculator', fn: 'hkTacoBar', sources: [NIST],
      name: 'Taco Bar Calculator', line: 'Tortillas, meat, cheese and toppings for a crowd',
      title: 'Taco Bar Calculator: Tortillas, Meat and Toppings | LIVDAR',
      description: 'Plan a taco bar: tortillas and packs, cooked and raw meat, cheese and toppings for your guest count, from the amounts per taco you choose and the cooking loss.',
      h1: 'Taco bar calculator',
      intro: 'Enter the guests, the tacos each will eat and how much filling goes in one taco. The raw meat to buy follows from the share of weight the meat loses in cooking; check your recipe or the pack.',
      inputs: [
        f('guests', 'integer', { label: 'Guests', default: 20, min: 1, max: 10000 }),
        f('tacos', 'number', { label: 'Tacos per guest', default: 3, min: 1, max: 10, step: 0.5 }),
        f('extraPct', 'number', { label: 'Extra', suffix: '%', default: 10, min: 0, max: 50 }),
        f('unit', 'select', { label: 'Units', default: 'us', options: opts([['us', 'Ounces and pounds'], ['metric', 'Grams and kilograms']]), presets: { us: { meat: 2, cheese: 0.5, toppings: 0.5 }, metric: { meat: 55, cheese: 15, toppings: 15 } } }),
        f('meat', 'number', { label: 'Cooked meat or filling per taco (oz or g)', default: 2, min: 0, max: 500 }),
        f('cheese', 'number', { label: 'Cheese per taco (oz or g)', default: 0.5, min: 0, max: 500 }),
        f('toppings', 'number', { label: 'Lettuce, salsa and other toppings per taco (oz or g)', default: 0.5, min: 0, max: 500 }),
        f('lossPct', 'number', { label: 'Weight the meat loses in cooking', suffix: '%', default: 25, min: 0, max: 60 }),
        f('packSize', 'integer', { label: 'Tortillas in one pack', default: 10, min: 1, max: 100 }),
      ],
      output: {
        headline: int('tortillas', 'Tortillas'),
        stats: [int('packs', 'Packs of tortillas'), q('cookedMeat', 'Cooked meat or filling'), q('rawMeat', 'Raw meat to buy'), q('cheese', 'Cheese'), q('toppings', 'Toppings'), q('perGuest', 'Tacos per guest with the extra')],
      },
      answer: 'Count the tacos first: 20 guests eating 3 tacos each with 10% extra need 66 tortillas, or 7 packs of 10. At 2 oz of cooked meat per taco that is 132 oz, or 8.25 lb cooked; if the meat loses a quarter of its weight in the pan, buy 8.25 / 0.75 = 11 lb raw. Half an ounce of cheese per taco adds up to about 2.06 lb.',
      method: [
        'Tortillas = guests x tacos per guest x (1 + extra), rounded up; packs = tortillas / pack size, rounded up.',
        'Each filling = amount per taco x tortillas; 16 oz = 1 lb and 1 oz = 28.349523125 g (NIST SP 811).',
        'Raw meat = cooked meat / (1 - cooking loss), because the loss is a share of the raw weight.',
      ],
      limits: [
        'The amounts per taco and the cooking loss are your choices; fat content and cooking method change the loss.',
        'Side dishes such as rice and beans are not counted.',
      ],
      examples: [
        { id: 'party', title: '20 guests, 3 tacos each, ounces', input: { guests: 20, tacos: 3, extraPct: 10, unit: 'us', meat: 2, cheese: 0.5, toppings: 0.5, lossPct: 25, packSize: 10 } },
        { id: 'metric', title: '20 guests in grams', input: { guests: 20, tacos: 3, extraPct: 10, unit: 'metric', meat: 55, cheese: 15, toppings: 15, lossPct: 25, packSize: 10 } },
      ],
      related: ['pizza-party-calculator', 'cooked-rice-calculator', 'recipe-scaler'],
    },
    // ---- 3. Sourdough -----------------------------------------------------------------------
    {
      ...KITCHEN, id: 'QK003', slug: 'sourdough-calculator', fn: 'hkSourdough', sources: [KAB],
      name: 'Sourdough Calculator', line: 'Flour, water, starter and salt from baker\'s percentages',
      title: 'Sourdough Calculator: Hydration, Starter and Salt | LIVDAR',
      description: 'Scale a sourdough recipe by baker\'s percentages: flour, water, starter and salt for a dough weight or a flour weight, counting the flour and water in the starter.',
      h1: 'Sourdough calculator',
      intro: 'Choose whether you start from the weight of dough you want or from the flour. Hydration, starter and salt are percentages of the total flour, including the flour inside the starter.',
      inputs: [
        f('basis', 'select', { label: 'Start from', default: 'dough', options: opts([['dough', 'The dough weight I want'], ['flour', 'The total flour']]) }),
        f('dough', 'number', { label: 'Dough weight', suffix: 'g', default: 900, min: 100, max: 20000, ...show('basis', 'dough') }),
        f('flour', 'number', { label: 'Total flour', suffix: 'g', default: 500, min: 50, max: 10000, ...show('basis', 'flour') }),
        f('hydration', 'number', { label: 'Hydration (water / flour)', suffix: '%', default: 75, min: 50, max: 120 }),
        f('starterPct', 'number', { label: 'Starter (of the total flour)', suffix: '%', default: 20, min: 0, max: 100, crossCheck: true }),
        f('starterHydration', 'number', { label: 'Starter hydration', suffix: '%', default: 100, min: 50, max: 200, hint: '100% means equal weights of flour and water.' }),
        f('saltPct', 'number', { label: 'Salt', suffix: '%', default: 2, min: 0, max: 5, step: 0.1 }),
      ],
      output: {
        headline: q('addFlour', 'Flour to add'),
        stats: [q('addWater', 'Water to add'), q('starter', 'Starter'), q('salt', 'Salt'), q('totalFlour', 'Total flour, starter included'), q('totalWater', 'Total water, starter included'), q('totalDough', 'Dough weight'), q('prefermented', 'Share of the flour from the starter')],
      },
      answer: 'Baker\'s percentages compare every ingredient with the total flour. For 900 g of dough at 75% hydration and 2% salt, the total flour is 900 / (1 + 0.75 + 0.02) = 508.5 g. A 20% starter at 100% hydration weighs 101.7 g and brings 50.8 g of flour and 50.8 g of water, so you add 457.6 g of flour, 330.5 g of water and 10.2 g of salt.',
      method: [
        'Total flour = dough weight / (1 + hydration + salt), or the flour you enter; water = flour x hydration; salt = flour x salt %.',
        'Starter = flour x starter %; its flour = starter / (1 + starter hydration) and the rest is water (King Arthur Baking, baker\'s percentage).',
        'Flour to add = total flour - starter flour; water to add = total water - starter water.',
      ],
      limits: [
        'Extra ingredients such as seeds, oil or milk are not counted in the hydration.',
        'Flours absorb water differently: adjust the hydration to the flour you use.',
      ],
      examples: [
        { id: 'loaf', title: '900 g loaf, 75% hydration, 20% starter', input: { basis: 'dough', dough: 900, hydration: 75, starterPct: 20, starterHydration: 100, saltPct: 2 } },
        { id: 'kilo', title: '1 kg of flour, 70% hydration, 15% starter', input: { basis: 'flour', flour: 1000, hydration: 70, starterPct: 15, starterHydration: 100, saltPct: 2 } },
        { id: 'stiff', title: 'Stiff starter at 50% hydration', input: { basis: 'dough', dough: 1000, hydration: 72, starterPct: 25, starterHydration: 50, saltPct: 2 } },
      ],
      related: ['priming-sugar-calculator', 'pizza-party-calculator', 'recipe-scaler'],
    },
    // ---- 4. Priming sugar ------------------------------------------------------------------------
    {
      ...KITCHEN, id: 'QK004', slug: 'priming-sugar-calculator', fn: 'hkPrimingSugar', sources: [HTB, NIST_CO2, CIAAW, NIST],
      name: 'Priming Sugar Calculator', line: 'Sugar for bottle carbonation from volume, temperature and CO2',
      title: 'Priming Sugar Calculator for Bottling Beer | LIVDAR',
      description: 'How much table sugar, corn sugar or glucose to prime a batch of beer for the CO2 level you want, allowing for the CO2 the beer still holds at its temperature.',
      h1: 'Priming sugar calculator',
      intro: 'Enter the volume you bottle, the warmest temperature the beer reached after fermentation and the carbonation you want in volumes of CO2. Beer that stayed cool still holds more CO2, so it needs less sugar.',
      terms: { sucrose: 'Table sugar (sucrose)', dextrose: 'Corn sugar (dextrose monohydrate)', glucose: 'Glucose, anhydrous' },
      inputs: [
        f('volume', 'number', { label: 'Beer to bottle', default: 20, min: 0.5, max: 1000 }),
        f('volUnit', 'select', { label: 'Volume unit', default: 'L', options: opts([['L', 'litres (L)'], ['gal', 'US gallons']]), presets: { L: { volume: 20 }, gal: { volume: 5 } } }),
        f('tempUnit', 'select', { label: 'Temperature unit', default: 'C', options: opts([['C', 'degrees Celsius (°C)'], ['F', 'degrees Fahrenheit (°F)']]) }),
        f('tempC', 'number', { label: 'Warmest beer temperature after fermentation', suffix: '°C', default: 20, min: 0, max: 30, ...show('tempUnit', 'C') }),
        f('tempF', 'number', { label: 'Warmest beer temperature after fermentation', suffix: '°F', default: 68, min: 32, max: 86, ...show('tempUnit', 'F') }),
        f('target', 'number', { label: 'Carbonation wanted', suffix: 'volumes of CO2', default: 2.4, min: 1, max: 4.5, step: 0.1, crossCheck: true }),
        f('sugar', 'select', { label: 'Sugar', default: 'sucrose', options: opts([['sucrose', 'Table sugar (sucrose)'], ['dextrose', 'Corn sugar (dextrose monohydrate)'], ['glucose', 'Glucose, anhydrous']]) }),
      ],
      output: {
        headline: q('grams', 'Sugar to add'),
        stats: [q('ounces', 'In ounces'), q('perLitre', 'Per litre'), q('residual', 'CO2 already in the beer'), q('toAdd', 'CO2 the sugar must make'), q('sucrose', 'As table sugar'), q('dextrose', 'As corn sugar'), q('glucose', 'As anhydrous glucose')],
      },
      answer: 'At 20 °C beer still holds about 0.89 volumes of CO2, so reaching 2.4 volumes means making 1.51 volumes more. One volume is 1 L of CO2 per litre, or 1 / 22.414 mol; sucrose gives 4 mol of CO2 per 342.3 g, so each litre needs 5.78 g and a 20 L batch takes about 116 g of table sugar, or 134 g of corn sugar.',
      method: [
        'CO2 still in the beer: Henry\'s law, kH = 0.034 x exp(2400 x (1/T - 1/298.15)) mol/(kg bar) (NIST WebBook), at 1.01325 bar, times 22.414 L/mol.',
        'CO2 to make (mol/L) = (target - residual) / 22.414. Sucrose ferments to 4 CO2 per molecule, glucose to 2 (with 2 ethanol each).',
        'Sugar (g) = mol of CO2 / CO2 per molecule x molar mass (sucrose 342.297, glucose 180.156, dextrose monohydrate 198.171 g/mol from IUPAC atomic weights) x litres.',
      ],
      limits: [
        'Beer is treated as water at 1 atm; dissolved alcohol and sugars shift CO2 solubility slightly, so allow a small margin.',
        'Use bottles rated for the pressure: very high carbonation needs heavy bottles. Honey and malt extract vary and are not covered.',
      ],
      examples: [
        { id: 'ale', title: '20 L of ale at 20 °C to 2.4 volumes, table sugar', input: { volume: 20, volUnit: 'L', tempUnit: 'C', tempC: 20, target: 2.4, sugar: 'sucrose' } },
        { id: 'gallons', title: '5 US gallons at 65 °F to 2.5 volumes, corn sugar', input: { volume: 5, volUnit: 'gal', tempUnit: 'F', tempF: 65, target: 2.5, sugar: 'dextrose' } },
        { id: 'wheat', title: '10 L of wheat beer at 18 °C to 3.3 volumes', input: { volume: 10, volUnit: 'L', tempUnit: 'C', tempC: 18, target: 3.3, sugar: 'sucrose' } },
      ],
      related: ['sourdough-calculator', 'mixing-ratio-calculator', 'gallons-to-pounds'],
    },
    // ---- 5. Plant spacing -------------------------------------------------------------------------
    {
      ...common, id: 'QK005', slug: 'plant-spacing-calculator', fn: 'hkPlantSpacing', sources: [NIST],
      name: 'Plant Spacing Calculator', line: 'How many plants fit a bed, in a grid, offset or in rows',
      title: 'Plant Spacing Calculator: Plants per Bed and per Area | LIVDAR',
      description: 'Find how many plants a bed holds at your spacing on a square grid, an offset triangular grid or in rows, with plants per square foot or square metre.',
      h1: 'Plant spacing calculator',
      intro: 'Enter the bed size and the spacing between plants from the seed packet or plant label. Offset (triangular) planting fits about 15% more plants than a square grid at the same spacing.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'us', options: opts([['us', 'Bed in feet, spacing in inches'], ['metric', 'Bed in metres, spacing in centimetres']]), presets: { us: { length: 10, width: 4, spacing: 12, rowSpacing: 18 }, metric: { length: 3, width: 1.2, spacing: 30, rowSpacing: 45 } } }),
        f('length', 'number', { label: 'Bed length', default: 10, min: 0.1, max: 1000 }),
        f('width', 'number', { label: 'Bed width', default: 4, min: 0.1, max: 1000 }),
        f('spacing', 'number', { label: 'Spacing between plants', default: 12, min: 1, max: 500 }),
        f('rowSpacing', 'number', { label: 'Spacing between rows (for row planting)', default: 18, min: 1, max: 500 }),
      ],
      output: {
        headline: int('square', 'Plants on a square grid'),
        stats: [int('triangle', 'Plants offset (triangular grid)'), int('rows', 'Plants in rows'), q('area', 'Bed area'), q('squareDensity', 'Plants per area, square grid'), q('triangleDensity', 'Plants per area, offset'), q('rowsDensity', 'Plants per area, rows')],
      },
      answer: 'Divide the bed area by the area each plant takes. A 10 x 4 ft bed is 40 ft², or 5,760 in². At 12 in spacing on a square grid each plant takes 144 in², so 40 plants fit; offset rows take 144 x √3 / 2 = 124.7 in² each, so 47 fit. In rows 18 in apart, each plant takes 12 x 18 = 216 in², so 27 fit.',
      method: [
        'Square grid: area per plant = s²; offset (equilateral triangles): s² x √3 / 2, about 0.866 s²; rows: in-row spacing x row spacing.',
        'Plants = bed area / area per plant, rounded up; 1 ft = 12 in and 1 m = 100 cm.',
      ],
      limits: [
        'A count from the area: at the edges of a small bed the real count can be a few plants lower.',
        'The spacing itself comes from the seed packet or a local extension service for your variety.',
      ],
      examples: [
        { id: 'bed', title: '10 x 4 ft bed at 12 in', input: { unit: 'us', length: 10, width: 4, spacing: 12, rowSpacing: 18 } },
        { id: 'metric', title: '3 x 1.2 m bed at 30 cm', input: { unit: 'metric', length: 3, width: 1.2, spacing: 30, rowSpacing: 45 } },
        { id: 'groundcover', title: '20 x 10 ft groundcover at 8 in', input: { unit: 'us', length: 20, width: 10, spacing: 8, rowSpacing: 8 } },
      ],
      related: ['grass-seed-calculator', 'mulch-calculator', 'soil-calculator'],
    },
    // ---- 6. Quilt -------------------------------------------------------------------------------------
    {
      ...common, id: 'QK006', slug: 'quilt-calculator', fn: 'hkQuilt', sources: [NIST],
      name: 'Quilt Calculator', line: 'Finished quilt size and the backing fabric to buy',
      title: 'Quilt Calculator: Quilt Size and Backing Fabric | LIVDAR',
      description: 'Work out the finished size of a quilt from blocks, sashing and borders, then the backing and batting size and how many yards or metres of backing fabric to buy.',
      h1: 'Quilt calculator',
      intro: 'Enter the blocks across and down, the finished block size, the sashing between blocks and the border. The backing is pieced from full width fabric with the overhang you want on every side.',
      terms: { vertical: 'Panels joined with vertical seams', horizontal: 'Panels joined with horizontal seams', none: 'One piece, no seam' },
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'in', options: opts([['in', 'inches and yards'], ['cm', 'centimetres and metres']]), presets: { in: { block: 12, sashing: 2, border: 4, overhang: 4, fabricWidth: 42 }, cm: { block: 30, sashing: 5, border: 10, overhang: 10, fabricWidth: 107 } } }),
        f('across', 'integer', { label: 'Blocks across', default: 5, min: 1, max: 50 }),
        f('down', 'integer', { label: 'Blocks down', default: 6, min: 1, max: 50 }),
        f('block', 'number', { label: 'Finished block size', default: 12, min: 1, max: 200 }),
        f('sashing', 'number', { label: 'Sashing between blocks (finished width)', default: 2, min: 0, max: 50 }),
        f('border', 'number', { label: 'Border (finished width)', default: 4, min: 0, max: 100 }),
        f('overhang', 'number', { label: 'Extra backing on each side', default: 4, min: 0, max: 50 }),
        f('fabricWidth', 'number', { label: 'Usable width of the backing fabric', default: 42, min: 20, max: 300 }),
      ],
      output: {
        headline: q('buy', 'Backing fabric to buy'),
        stats: [q('width', 'Finished quilt width'), q('length', 'Finished quilt length'), q('backingWidth', 'Backing and batting width'), q('backingLength', 'Backing and batting length'), int('panels', 'Backing panels'), term('seams', 'How the panels join'), q('perimeter', 'Perimeter, for the binding')],
      },
      answer: 'Width = blocks x block size + sashing between blocks + two borders. Five 12 in blocks with 2 in sashing and a 4 in border make 60 + 8 + 8 = 76 in, and six blocks down make 90 in. With 4 in of extra backing all round the backing is 84 x 98 in; two 42 in panels 98 in long use 196 in, or 5.44 yd, so buy 5 1/2 yd.',
      method: [
        'Finished size = blocks x block + (blocks - 1) x sashing + 2 x border, across and down.',
        'Backing = quilt + 2 x overhang each way; panels = backing width / fabric width rounded up (or the length, whichever uses less fabric); fabric = panels x panel length.',
        'Fabric is rounded up to the next 1/8 yd (36 in = 1 yd) or the next 10 cm.',
      ],
      limits: [
        'Seam allowances of the blocks are inside the finished sizes; cut sizes are larger.',
        'Fabric shrinks when washed and selvedges are trimmed: measure the usable width of your bolt.',
      ],
      examples: [
        { id: 'throw', title: '5 x 6 blocks of 12 in, sashing 2 in, border 4 in', input: { unit: 'in', across: 5, down: 6, block: 12, sashing: 2, border: 4, overhang: 4, fabricWidth: 42 } },
        { id: 'metric', title: '5 x 6 blocks of 30 cm', input: { unit: 'cm', across: 5, down: 6, block: 30, sashing: 5, border: 10, overhang: 10, fabricWidth: 107 } },
        { id: 'queen', title: '7 x 8 blocks of 12 in, no sashing, 6 in border', input: { unit: 'in', across: 7, down: 8, block: 12, sashing: 0, border: 6, overhang: 4, fabricWidth: 42 } },
      ],
      related: ['quilt-binding-calculator', 'tablecloth-size-calculator', 'inches-to-yards'],
    },
    // ---- 7. Quilt binding -----------------------------------------------------------------------------
    {
      ...common, id: 'QK007', slug: 'quilt-binding-calculator', fn: 'hkQuiltBinding', sources: [NIST],
      name: 'Quilt Binding Calculator', line: 'Binding strips and fabric for the edge of a quilt',
      title: 'Quilt Binding Calculator: Strips and Fabric Needed | LIVDAR',
      description: 'Find how many binding strips to cut and how much fabric to buy for a quilt: from its size, the strip width and the fabric width, with extra for corners and joins.',
      h1: 'Quilt binding calculator',
      intro: 'Enter the finished quilt size, the width you cut your binding strips (2 1/2 in is common for double fold binding) and the usable width of the fabric.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'in', options: opts([['in', 'inches and yards'], ['cm', 'centimetres and metres']]), presets: { in: { width: 76, length: 90, stripWidth: 2.5, fabricWidth: 42, extra: 10 }, cm: { width: 190, length: 225, stripWidth: 6.5, fabricWidth: 107, extra: 25 } } }),
        f('width', 'number', { label: 'Quilt width', default: 76, min: 1, max: 1000 }),
        f('length', 'number', { label: 'Quilt length', default: 90, min: 1, max: 1000 }),
        f('stripWidth', 'number', { label: 'Strip width (cut)', default: 2.5, min: 0.5, max: 20 }),
        f('fabricWidth', 'number', { label: 'Usable fabric width', default: 42, min: 20, max: 300 }),
        f('extra', 'number', { label: 'Extra for corners and joins', default: 10, min: 0, max: 200 }),
      ],
      output: {
        headline: int('strips', 'Strips to cut'),
        stats: [q('buy', 'Fabric to buy'), q('fabric', 'Fabric used'), q('perimeter', 'Quilt perimeter'), q('needed', 'Binding length needed'), q('joined', 'Length of the joined strips'), q('spare', 'Spare length')],
      },
      answer: 'Binding has to go round the quilt once, plus a little for the corners and the joins. A 76 x 90 in quilt has a perimeter of 2 x (76 + 90) = 332 in; with 10 in extra that is 342 in. Strips cut across 42 in fabric give 42 in each, so you need 9 strips; at 2 1/2 in wide they take 22.5 in of fabric, or 5/8 yd.',
      method: [
        'Binding length = 2 x (width + length) + extra; strips = binding length / usable fabric width, rounded up.',
        'Fabric = strips x strip width, rounded up to the next 1/8 yd (36 in) or 10 cm.',
      ],
      limits: [
        'Straight grain strips cut selvedge to selvedge; bias binding for curved edges takes more fabric.',
        'Diagonal joining seams use some length: keep the extra at least as long as a few strip widths.',
      ],
      examples: [
        { id: 'throw', title: '76 x 90 in quilt, 2 1/2 in strips', input: { unit: 'in', width: 76, length: 90, stripWidth: 2.5, fabricWidth: 42, extra: 10 } },
        { id: 'metric', title: '190 x 225 cm quilt, 6.5 cm strips', input: { unit: 'cm', width: 190, length: 225, stripWidth: 6.5, fabricWidth: 107, extra: 25 } },
        { id: 'baby', title: '36 x 46 in baby quilt, 2 1/4 in strips', input: { unit: 'in', width: 36, length: 46, stripWidth: 2.25, fabricWidth: 42, extra: 10 } },
      ],
      related: ['quilt-calculator', 'tablecloth-size-calculator', 'inches-to-yards'],
    },
    // ---- 8. Tablecloth size -------------------------------------------------------------------------
    {
      ...common, id: 'QK008', slug: 'tablecloth-size-calculator', fn: 'hkTablecloth', sources: [NIST],
      name: 'Tablecloth Size Calculator', line: 'Cloth size for a rectangular, oval or round table',
      title: 'Tablecloth Size Calculator: Rectangular, Oval and Round | LIVDAR',
      description: 'Find the tablecloth size for any table: add the drop you want on every side to the table length and width, or to the diameter of a round table, in inches or cm.',
      h1: 'Tablecloth size calculator',
      intro: 'Measure the table top and choose how far the cloth should hang over each edge (the drop). Casual cloths hang a short way; a cloth that reaches the floor drops by the table height.',
      terms: {},
      inputs: [
        f('shape', 'select', { label: 'Table shape', default: 'rect', options: opts([['rect', 'Rectangular or square'], ['oval', 'Oval'], ['round', 'Round']]) }),
        f('unit', 'select', { label: 'Units', default: 'in', options: opts([['in', 'inches'], ['cm', 'centimetres']]), presets: { in: { length: 72, width: 36, diameter: 48, drop: 8 }, cm: { length: 180, width: 90, diameter: 120, drop: 20 } } }),
        f('length', 'number', { label: 'Table length', default: 72, min: 10, max: 600, ...show('shape', 'rect', 'oval') }),
        f('width', 'number', { label: 'Table width', default: 36, min: 10, max: 600, ...show('shape', 'rect', 'oval') }),
        f('diameter', 'number', { label: 'Table diameter', default: 48, min: 10, max: 600, ...show('shape', 'round') }),
        f('drop', 'number', { label: 'Drop on each side', default: 8, min: 0, max: 100 }),
      ],
      output: {
        headline: q('clothLength', 'Tablecloth length (diameter if round)'),
        stats: [q('clothWidth', 'Tablecloth width'), q('otherLength', 'Length in the other unit'), q('otherWidth', 'Width in the other unit'), q('area', 'Cloth area')],
      },
      answer: 'Add the drop twice to each side of the table. A 72 x 36 in table with an 8 in drop needs a cloth of 72 + 16 = 88 in by 36 + 16 = 52 in, or about 224 x 132 cm. A round table 48 in across with a 10 in drop takes a round cloth of 48 + 20 = 68 in. For a cloth to the floor, use the table height as the drop.',
      method: [
        'Cloth length = table length + 2 x drop; cloth width = table width + 2 x drop; round: cloth diameter = table diameter + 2 x drop.',
        '1 in = 2.54 cm exactly (NIST SP 811).',
      ],
      limits: [
        'Shop sizes come in steps: pick the nearest size that is not shorter, or accept a slightly longer drop.',
        'A rectangular cloth on a round table hangs unevenly; the result assumes a cloth of the same shape as the table.',
      ],
      examples: [
        { id: 'dining', title: '72 x 36 in table, 8 in drop', input: { shape: 'rect', unit: 'in', length: 72, width: 36, drop: 8 } },
        { id: 'round', title: 'Round table 48 in across, 10 in drop', input: { shape: 'round', unit: 'in', diameter: 48, drop: 10 } },
        { id: 'floor', title: '180 x 90 cm table to the floor (76 cm drop)', input: { shape: 'rect', unit: 'cm', length: 180, width: 90, drop: 76 } },
      ],
      related: ['rug-size-calculator', 'quilt-calculator', 'cm-to-inches'],
    },
    // ---- 9. Rug size --------------------------------------------------------------------------------
    {
      ...common, id: 'QK009', slug: 'rug-size-calculator', fn: 'hkRugSize', sources: [NIST],
      name: 'Rug Size Calculator', line: 'Rug size for a room or under a dining table',
      title: 'Rug Size Calculator: For a Room or a Dining Table | LIVDAR',
      description: 'Work out the rug size for a room, leaving an even strip of floor along the walls, or for a dining table, reaching far enough that chairs stay on the rug.',
      h1: 'Rug size calculator',
      intro: 'For a room, enter its size and the bare floor you want between the rug and the walls. For a dining table, enter the table size and how far the rug should reach beyond it for the chairs.',
      inputs: [
        f('mode', 'select', { label: 'Rug for', default: 'room', options: opts([['room', 'A room (floor left along the walls)'], ['table', 'A dining table (room for the chairs)']]) }),
        f('unit', 'select', { label: 'Units', default: 'ft', options: opts([['ft', 'feet (ft)'], ['m', 'metres (m)']]), presets: { ft: { length: 14, width: 12, border: 1.5, chairSpace: 2 }, m: { length: 4.2, width: 3.6, border: 0.45, chairSpace: 0.6 } } }),
        f('length', 'number', { label: 'Room or table length', default: 14, min: 0.5, max: 100 }),
        f('width', 'number', { label: 'Room or table width', default: 12, min: 0.5, max: 100 }),
        f('border', 'number', { label: 'Floor left between the rug and each wall', default: 1.5, min: 0, max: 10, crossCheck: true, ...show('mode', 'room') }),
        f('chairSpace', 'number', { label: 'Rug beyond each table edge', default: 2, min: 0, max: 10, ...show('mode', 'table') }),
      ],
      output: {
        headline: q('rugLength', 'Rug length'),
        stats: [q('rugWidth', 'Rug width'), q('otherLength', 'Length in the other unit'), q('otherWidth', 'Width in the other unit'), q('area', 'Rug area'), q('share', 'Share of the room it covers')],
      },
      answer: 'In a room, take the bare border off both sides: a 14 x 12 ft room with 1.5 ft of floor along each wall takes an 11 x 9 ft rug, about 3.35 x 2.74 m, covering 59% of the floor. Under a dining table, add the chair space to both sides instead: a 6 x 3.5 ft table with 2 ft each way needs a 10 x 7.5 ft rug.',
      method: [
        'Room: rug = (room length - 2 x border) by (room width - 2 x border).',
        'Dining table: rug = (table length + 2 x reach) by (table width + 2 x reach), so a pulled out chair keeps its back legs on the rug.',
        '1 ft = 0.3048 m exactly (NIST SP 811).',
      ],
      limits: [
        'The border and the reach are your choice; rugs are sold in set sizes, so pick the nearest one.',
        'Doors that swing over the rug need enough clearance above its pile.',
      ],
      examples: [
        { id: 'living', title: '14 x 12 ft room, 1.5 ft border', input: { mode: 'room', unit: 'ft', length: 14, width: 12, border: 1.5 } },
        { id: 'dining', title: '6 x 3.5 ft table, 2 ft for the chairs', input: { mode: 'table', unit: 'ft', length: 6, width: 3.5, chairSpace: 2 } },
        { id: 'metric', title: '4.2 x 3.6 m room, 45 cm border', input: { mode: 'room', unit: 'm', length: 4.2, width: 3.6, border: 0.45 } },
      ],
      related: ['tablecloth-size-calculator', 'carpet-calculator', 'square-footage-calculator'],
    },
    // ---- 10. Wainscoting ------------------------------------------------------------------------------
    {
      ...common, id: 'QK010', slug: 'wainscoting-calculator', fn: 'hkWainscoting', sources: [NIST],
      name: 'Wainscoting Calculator', line: 'Even panel layout, stiles and rails for a wall',
      title: 'Wainscoting Calculator: Panel Spacing and Layout | LIVDAR',
      description: 'Lay out wainscoting panels evenly along a wall: the number of panels closest to your target width, their exact width, the stiles, the rail length and the area.',
      h1: 'Wainscoting calculator',
      intro: 'Enter the wall length, the height of the wainscoting, the width of the vertical stiles and the panel width you would like. The tool finds the even layout closest to that width.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'in', options: opts([['in', 'inches (area in ft²)'], ['cm', 'centimetres (area in m²)']]), presets: { in: { wall: 144, height: 36, stile: 3.5, panel: 24 }, cm: { wall: 366, height: 91, stile: 9, panel: 60 } } }),
        f('wall', 'number', { label: 'Wall length', default: 144, min: 10, max: 10000 }),
        f('height', 'number', { label: 'Wainscoting height', default: 36, min: 5, max: 500 }),
        f('stile', 'number', { label: 'Stile width (vertical boards)', default: 3.5, min: 0, max: 50, crossCheck: true }),
        f('panel', 'number', { label: 'Panel width you would like', default: 24, min: 1, max: 500 }),
      ],
      output: {
        headline: int('panels', 'Panels'),
        stats: [q('panelWidth', 'Exact panel width'), int('stiles', 'Stiles'), q('centres', 'Stile centre to centre'), q('area', 'Wainscoting area'), q('rails', 'Top and bottom rail length'), q('stileLength', 'Total stile length')],
      },
      answer: 'With a stile at each end and between panels, n panels leave wall - (n + 1) x stile for the panels. On a 144 in wall with 3.5 in stiles and a target of 24 in, (144 - 3.5) / (24 + 3.5) = 5.1, so use 5 panels; each is (144 - 6 x 3.5) / 5 = 24.6 in wide and the stiles sit 28.1 in apart. At 36 in high the wainscoting covers 36 ft².',
      method: [
        'Panels n = round((wall - stile) / (target panel + stile)), at least 1.',
        'Exact panel width = (wall - (n + 1) x stile) / n; stile spacing centre to centre = panel width + stile.',
        'Area = wall x height; rails = 2 x wall; 1 ft = 12 in, 1 m = 100 cm.',
      ],
      limits: [
        'Outlets, windows and doors interrupt the layout: lay out each wall section between openings separately.',
        'Corners where two walls meet may need a wider end stile.',
      ],
      examples: [
        { id: 'wall', title: '12 ft wall, 3.5 in stiles, 24 in panels', input: { unit: 'in', wall: 144, height: 36, stile: 3.5, panel: 24 } },
        { id: 'metric', title: '3.66 m wall, 9 cm stiles, 60 cm panels', input: { unit: 'cm', wall: 366, height: 91, stile: 9, panel: 60 } },
        { id: 'hall', title: '20 ft hallway, 5 in stiles, 30 in panels', input: { unit: 'in', wall: 240, height: 32, stile: 5, panel: 30 } },
      ],
      related: ['wallpaper-calculator', 'recessed-lighting-calculator', 'baluster-calculator'],
    },
    // ---- 11. Recessed lighting ------------------------------------------------------------------------
    {
      ...common, id: 'QK011', slug: 'recessed-lighting-calculator', fn: 'hkRecessedLighting', sources: [SI, NIST],
      name: 'Recessed Lighting Calculator', line: 'How many downlights and how far apart',
      title: 'Recessed Lighting Calculator: Number and Spacing | LIVDAR',
      description: 'Plan recessed lights with the lumen method: how many downlights a room needs for the light level you want, and an even grid layout with the spacing between them.',
      h1: 'Recessed lighting calculator',
      intro: 'Enter the room size, the light level you want on the floor or work surface (lux, or foot candles in feet) and the lumens of one downlight from its box. The share of light that reaches the surface is under 100% in real rooms.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'metric', options: opts([['metric', 'Metres and lux'], ['us', 'Feet and foot candles']]), presets: { metric: { length: 5, width: 4, target: 300 }, us: { length: 16, width: 13, target: 30 } } }),
        f('length', 'number', { label: 'Room length', default: 5, min: 0.5, max: 200 }),
        f('width', 'number', { label: 'Room width', default: 4, min: 0.5, max: 200 }),
        f('target', 'number', { label: 'Light level you want (lux or foot candles)', default: 300, min: 1, max: 2000 }),
        f('lumens', 'number', { label: 'Lumens of one light', suffix: 'lm', default: 800, min: 50, max: 20000, crossCheck: true }),
        f('utilisation', 'number', { label: 'Share of the light that reaches the surface', suffix: '%', default: 100, min: 10, max: 100 }),
      ],
      output: {
        headline: int('fixtures', 'Lights needed'),
        stats: [int('gridFixtures', 'Lights in an even grid'), int('rows', 'Rows'), int('cols', 'Lights per row'), q('spacingLength', 'Spacing along the length'), q('spacingWidth', 'Spacing across the width'), q('wallLength', 'From the end walls'), q('wallWidth', 'From the side walls'), q('lumensNeeded', 'Lumens needed'), q('achieved', 'Light level with the grid')],
        figure: {
          label: 'The lights on the ceiling plan', ratio: [4, 3],
          words: {
            toScale: 'Drawn to scale, room length from left to right', spacing: 'Spacing', wall: 'To the wall', lights: 'Lights', rows: 'Rows', perRow: 'Lights per row',
            spacingL: 'Spacing along the length', spacingW: 'Spacing across the width', wallL: 'From the end walls', wallW: 'From the side walls',
          },
        },
      },
      answer: 'A lux is one lumen per square metre. A 5 x 4 m room is 20 m², so 300 lux takes 20 x 300 = 6,000 lm; with 800 lm downlights that is 7.5, so at least 8 lights. The most even grid is 3 rows of 3, spaced 1.67 m along the room and 1.33 m across, half a spacing from the walls, giving about 360 lux.',
      method: [
        'Lumens needed = area x illuminance / share that reaches the surface (1 lx = 1 lm/m² in the SI; 1 fc = 1 lm/ft²).',
        'Lights = lumens needed / lumens per light, rounded up; the grid is the rows x columns layout of at least that many lights whose two spacings are closest.',
        'Lights sit half a spacing from each wall, so the spacing is room length / lights along it.',
      ],
      limits: [
        'Dark walls, high ceilings and narrow beams send less light to the floor: lower the share to allow for them.',
        'The light level to aim for depends on the room and the task; follow a lighting guide or your local code.',
      ],
      examples: [
        { id: 'kitchen', title: '5 x 4 m kitchen, 300 lux, 800 lm lights', input: { unit: 'metric', length: 5, width: 4, target: 300, lumens: 800, utilisation: 100 } },
        { id: 'living', title: '16 x 13 ft room, 30 fc, 800 lm lights', input: { unit: 'us', length: 16, width: 13, target: 30, lumens: 800, utilisation: 100 } },
        { id: 'losses', title: 'Same kitchen, 70% reaching the counters', input: { unit: 'metric', length: 5, width: 4, target: 300, lumens: 800, utilisation: 70 } },
      ],
      related: ['lumens-to-watts-calculator', 'wainscoting-calculator', 'square-footage-calculator'],
    },
    // ---- 12. TV mounting height ------------------------------------------------------------------------
    {
      ...common, id: 'QK012', slug: 'tv-mounting-height-calculator', fn: 'hkTvMountHeight', sources: [NIST],
      name: 'TV Mounting Height Calculator', line: 'Where to hang a TV so the picture is at eye level',
      title: 'TV Mounting Height Calculator: Centre at Eye Level | LIVDAR',
      description: 'Work out how high to mount a TV: the picture centre at seated eye height, with the bottom and top edges of the screen from its diagonal and aspect ratio.',
      h1: 'TV mounting height calculator',
      intro: 'Enter the screen size (the diagonal in inches, as sold) and the eye height of a seated viewer, measured from the floor. The middle of the picture goes at that height.',
      inputs: [
        f('diagonal', 'number', { label: 'Screen size (diagonal)', suffix: 'in', default: 55, min: 10, max: 120 }),
        f('aspect', 'select', { label: 'Aspect ratio', default: '16:9', options: opts([['16:9', '16:9 (almost every TV)'], ['21:9', '21:9 ultrawide'], ['4:3', '4:3']]) }),
        f('unit', 'select', { label: 'Height unit', default: 'in', options: opts([['in', 'inches'], ['cm', 'centimetres']]), presets: { in: { eyeHeight: 42 }, cm: { eyeHeight: 107 } } }),
        f('eyeHeight', 'number', { label: 'Seated eye height from the floor', default: 42, min: 20, max: 250, crossCheck: true }),
      ],
      output: {
        headline: q('centre', 'Height of the picture centre'),
        stats: [q('bottom', 'Bottom edge of the picture'), q('top', 'Top edge of the picture'), q('screenHeight', 'Picture height'), q('screenWidth', 'Picture width'), q('centreOther', 'Centre in the other unit')],
      },
      answer: 'A 16:9 screen is 9 / √(16² + 9²) = 0.49 of its diagonal tall. A 55 in TV has a picture 26.96 in high and 47.94 in wide; with its centre at a seated eye height of 42 in, the bottom edge is 42 - 13.48 = 28.52 in from the floor and the top edge 55.48 in. In centimetres, a 65 in TV centred at 107 cm runs from 66.5 to 147.5 cm.',
      method: [
        'Picture height = diagonal x h / √(w² + h²) and width = diagonal x w / √(w² + h²) for an aspect ratio w:h.',
        'Bottom edge = centre - height / 2; top edge = centre + height / 2. 1 in = 2.54 cm (NIST SP 811).',
      ],
      limits: [
        'The bezel and the stand add a little to the outside of the picture; mount brackets by the holes on the back, not by the picture.',
        'Above a fireplace or for a bed, the eye height is different: measure it where you sit or lie.',
      ],
      examples: [
        { id: 'living', title: '55 in TV, eye height 42 in', input: { diagonal: 55, aspect: '16:9', unit: 'in', eyeHeight: 42 } },
        { id: 'metric', title: '65 in TV, eye height 107 cm', input: { diagonal: 65, aspect: '16:9', unit: 'cm', eyeHeight: 107 } },
        { id: 'big', title: '85 in TV, eye height 40 in', input: { diagonal: 85, aspect: '16:9', unit: 'in', eyeHeight: 40 } },
      ],
      related: ['tv-viewing-distance-calculator', 'projector-throw-calculator', 'ppi-calculator'],
    },
    // ---- 13. TV viewing distance -------------------------------------------------------------------------
    {
      ...common, id: 'QK013', slug: 'tv-viewing-distance-calculator', fn: 'hkTvDistance', sources: [SMPTE, NIST],
      name: 'TV Size and Viewing Distance Calculator', line: 'Best seat distance for a TV, or the TV size for your sofa',
      title: 'TV Size to Viewing Distance Calculator | LIVDAR',
      description: 'Find the viewing distance for a TV size, or the TV size for your seat: by the 30° SMPTE angle, a 40° cinema angle and the distance where 20/20 vision stops seeing pixels.',
      h1: 'TV size and viewing distance calculator',
      intro: 'Choose whether you know the screen size or the distance from your seat to the wall. The resolution sets how close you can sit before single pixels become visible.',
      inputs: [
        f('mode', 'select', { label: 'I know', default: 'distance', options: opts([['distance', 'The TV size: find the distance'], ['size', 'The distance: find the TV size']]) }),
        f('diagonal', 'number', { label: 'Screen size (diagonal)', suffix: 'in', default: 65, min: 10, max: 150, ...show('mode', 'distance') }),
        f('dUnit', 'select', { label: 'Distance unit', default: 'ft', options: opts([['ft', 'feet'], ['m', 'metres']]), presets: { ft: { distance: 9 }, m: { distance: 2.7 } } }),
        f('distance', 'number', { label: 'Seat to screen distance', default: 9, min: 1, max: 50, ...show('mode', 'size') }),
        f('aspect', 'select', { label: 'Aspect ratio', default: '16:9', options: opts([['16:9', '16:9'], ['21:9', '21:9 ultrawide'], ['4:3', '4:3']]) }),
        f('resolution', 'select', { label: 'Resolution', default: '2160', options: opts([['1080', 'Full HD (1080 lines)'], ['2160', '4K UHD (2160 lines)'], ['4320', '8K (4320 lines)']]) }),
      ],
      output: {
        headline: q('smpte', 'At a 30° viewing angle (SMPTE)'),
        stats: [q('thx', 'At a 40° viewing angle (cinema feel)'), q('pixel', 'Pixel limit for 20/20 vision'), q('width', 'Picture width'), q('widthCm', 'Picture width in cm'), q('height', 'Picture height')],
      },
      answer: 'Distance depends on the picture width: for a picture filling 30° of your view, distance = width / (2 x tan 15°) = 1.87 x width. A 65 in 16:9 TV is 56.65 in wide, so sit about 8.8 ft away; at 40° it is 6.5 ft. On 4K each pixel is 0.0148 in wide, which 20/20 vision resolves only closer than 4.2 ft. From 9 ft, a 30° picture means a 66 in TV.',
      method: [
        'Picture width = diagonal x w / √(w² + h²). Distance for an angle θ = width / (2 x tan(θ / 2)); SMPTE EG 18 asks for a picture of at least 30°; 40° feels closer to a cinema.',
        'Pixel limit: 20/20 (6/6) vision resolves about 1 arcminute, so pixels blend beyond pixel width / tan(1/60°), about 3,438 pixel widths.',
        'From a distance, the diagonal for each angle is the same formula solved for the width.',
      ],
      limits: [
        'Comfort is personal: sharp eyes and good content allow a closer seat, poor sources a farther one.',
        'Measure from your eyes, not from the sofa back, to the screen.',
      ],
      examples: [
        { id: 'size65', title: 'Where to sit for a 65 in 4K TV', input: { mode: 'distance', diagonal: 65, aspect: '16:9', resolution: '2160' } },
        { id: 'sofa9', title: 'TV size for a sofa 9 ft away', input: { mode: 'size', dUnit: 'ft', distance: 9, aspect: '16:9', resolution: '2160' } },
        { id: 'metres', title: 'TV size for 2.7 m, Full HD', input: { mode: 'size', dUnit: 'm', distance: 2.7, aspect: '16:9', resolution: '1080' } },
      ],
      related: ['tv-mounting-height-calculator', 'projector-throw-calculator', 'ppi-calculator'],
    },
    // ---- 14. Shoelace length -------------------------------------------------------------------------------
    {
      ...common, id: 'QK014', slug: 'shoelace-length-calculator', fn: 'hkShoelace', sources: [LACE, NIST], cta: 'stay', cta2: 'walkingTour',
      name: 'Shoelace Length Calculator', line: 'Lace length from eyelets, spacing and lacing style',
      title: 'Shoelace Length Calculator: By Eyelets and Lacing | LIVDAR',
      description: 'Work out the shoelace length a shoe needs from its pairs of eyelets, their spacing and the lacing style, criss cross, straight bar or straight European, with ends to tie.',
      h1: 'Shoelace length calculator',
      intro: 'Count the pairs of eyelets, then measure with the shoe on and tied: the gap across between eyelet centres and the gap between rows. The ends are measured from the middle of the knot.',
      terms: {},
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'mm', options: opts([['mm', 'millimetres'], ['in', 'inches']]), presets: { mm: { h: 40, v: 20, end: 250 }, in: { h: 1.6, v: 0.8, end: 10 } } }),
        f('pairs', 'integer', { label: 'Pairs of eyelets', default: 6, min: 2, max: 12 }),
        f('h', 'number', { label: 'Gap across, between eyelet centres', default: 40, min: 0.2, max: 200 }),
        f('v', 'number', { label: 'Gap between rows of eyelets', default: 20, min: 0.1, max: 100 }),
        f('end', 'number', { label: 'Length of each end for the bow', default: 250, min: 0, max: 600 }),
        f('method', 'select', { label: 'Lacing', default: 'criss', options: opts([['criss', 'Criss cross'], ['bar', 'Straight bar'], ['european', 'Straight European']]) }),
      ],
      output: {
        headline: q('length', 'Shoelace length'),
        stats: [q('other', 'In the other unit'), q('criss', 'Criss cross lacing'), q('bar', 'Straight bar lacing'), q('european', 'Straight European lacing'), q('throughEyelets', 'Length inside the eyelets')],
      },
      answer: 'Criss cross lacing uses (H + √(H² + V²) x (P - 1) + L) x 2. With 6 pairs of eyelets 40 mm apart across and 20 mm apart down, each diagonal is √(40² + 20²) = 44.7 mm, so with 250 mm ends the lace is (40 + 44.7 x 5 + 250) x 2 = 1,027 mm, about 40.4 in. Straight bar lacing takes 940 mm and straight European 1,056 mm.',
      method: [
        'Criss cross: (H + √(H² + V²) x (P - 1) + L) x 2. Straight bar: (H x INT((P + 1) / 2) + V x (P - 1) + L) x 2 (Ian\'s Shoelace Site).',
        'Straight European: H x P + (√(H² + V²) + L) x 2 + √(H² + (2V)²) x (P - 2).',
        'P pairs of eyelets, H gap across, V gap down, L each end from the knot middle; about 250 mm (10 in) per end ties a usual bow.',
      ],
      limits: [
        'Laces are sold in set lengths: choose the nearest one that is not shorter.',
        'Thick laces and eyelets far from the edge add a little length.',
      ],
      examples: [
        { id: 'sneaker', title: '6 pairs, 40 x 20 mm, criss cross', input: { unit: 'mm', pairs: 6, h: 40, v: 20, end: 250, method: 'criss' } },
        { id: 'boot', title: '8 pairs in inches, straight bar', input: { unit: 'in', pairs: 8, h: 1.6, v: 0.8, end: 10, method: 'bar' } },
        { id: 'dress', title: '5 pairs, 30 x 15 mm, straight European', input: { unit: 'mm', pairs: 5, h: 30, v: 15, end: 200, method: 'european' } },
      ],
      related: ['shoe-size-converter', 'cm-to-inches', 'tablecloth-size-calculator'],
    },
  ];
}

export const ART = {
  'pizza-party-calculator': ['ordering pizzas for a group', 'clay pizzas in open boxes on a long table with a stack of plates'],
  'taco-bar-calculator': ['a taco bar for a crowd', 'clay bowls of filling, cheese and salsa beside a stack of tortillas'],
  'sourdough-calculator': ['mixing a sourdough loaf', 'a clay bowl of dough, a jar of bubbly starter and a kitchen scale'],
  'priming-sugar-calculator': ['priming beer before bottling', 'a clay bottling bucket, a row of brown bottles and a small bowl of sugar'],
  'plant-spacing-calculator': ['spacing plants in a garden bed', 'a raised clay bed with seedlings in an offset grid and a measuring stick'],
  'quilt-calculator': ['planning a patchwork quilt', 'a clay patchwork quilt of square blocks with sashing and a border, a folded backing fabric'],
  'quilt-binding-calculator': ['binding the edge of a quilt', 'clay fabric strips joined end to end beside the corner of a quilt'],
  'tablecloth-size-calculator': ['choosing a tablecloth', 'a clay dining table with a cloth hanging evenly over every edge'],
  'rug-size-calculator': ['sizing a rug for a room', 'a clay living room floor with a rug leaving an even strip of floor along the walls'],
  'wainscoting-calculator': ['laying out wainscoting panels', 'a clay wall with evenly spaced raised panels, stiles and a top rail'],
  'recessed-lighting-calculator': ['placing recessed ceiling lights', 'a clay ceiling seen from below with a neat grid of round downlights'],
  'tv-mounting-height-calculator': ['hanging a TV at eye level', 'a clay wall mounted TV above a low console with a sofa facing it'],
  'tv-viewing-distance-calculator': ['how far to sit from a TV', 'a clay sofa facing a TV with a dotted line on the floor between them'],
  'shoelace-length-calculator': ['measuring a shoelace', 'a clay sneaker with criss cross laces and a loose lace beside a ruler'],
};
