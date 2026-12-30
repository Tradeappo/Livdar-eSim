// Family j3home: tool definitions (owned by its builder).
// Home, garden and workshop estimates: epoxy resin, fabric, fire glass,
// French drain gravel, glass weight, hexagon quilts, ice and water shield,
// mortar, miter and crown molding angles, picture frames, log weight,
// pallet loads, heat loss and furnace size, mixed air temperature, lighting
// and generator size. HOLD until the owner approves them. No research
// figures here (this repository is public).

import { schemaField as f } from '../../core.js';
import { BP_WOOD } from '../buildphys/engines.js';
import { J3H_APPLIANCES } from './appliances.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const show = (field, ...values) => ({ showWhen: { field, in: values } });
const common = { status: 'HOLD', researchDecision: 'ROUND_J_2026_12_19_MEASURED', riskClass: 'low', batch: 33, engineId: 'EVERYDAY', family: 'j3home', category: 'everyday', sourceIds: [], sources: [], cta: 'areas', cta2: 'move' };
const steps = { path: 'rows', columns: [{ path: 'step', label: 'Step', format: 'text' }, { path: 'working', label: 'Working', format: 'text' }] };
const q = (path, label) => ({ path, format: 'qty', label });
const int = (path, label) => ({ path, format: 'int', label });
const text = (path, label) => ({ path, format: 'text', label });
const term = (path, label) => ({ path, format: 'term', label });
const ACC = 'accessed 19 December 2026';
const UNIT = (def = 'metric') => f('unit', 'select', { label: 'Units', default: def, options: opts([['imperial', 'Inches and feet'], ['metric', 'Metric']]) });

const IS10067 = { name: 'IS 10067:1982, Material constants in building works, Table 1: material constants in mortars (Bureau of Indian Standards), read 27 December 2026', url: 'https://law.resource.org/pub/in/bis/S03/is.10067.1982.pdf' };
const FM5428 = { name: 'US Army FM 5-428, Concrete and Masonry, paragraph 7-10: weights per cubic foot of portland cement (94 lb), hydrated lime (50 lb) and damp, loose mortar sand (85 lb), read 27 December 2026', url: 'https://www.constructionknowledge.net/public_domain_documents/Div_4_Masonry/Masonry_Army_FM%205-428.pdf' };
const OS_VOL = { name: `OpenStax, Prealgebra 2e, 9.6 Solve Geometry Applications: Volume and Surface Area (${ACC})`, url: 'https://openstax.org/books/prealgebra-2e/pages/9-6-solve-geometry-applications-volume-and-surface-area' };
const OS_RECT = { name: `OpenStax, Prealgebra 2e, 9.4 Use Properties of Rectangles, Triangles, and Trapezoids (${ACC})`, url: 'https://openstax.org/books/prealgebra-2e/pages/9-4-use-properties-of-rectangles-triangles-and-trapezoids' };
const NIST = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors (inch, foot, yard, pound, US gallon, fluid ounce, BTU)', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };
const EN572 = { name: 'EN 572-1 Glass in building, basic soda lime silicate glass products: density 2,500 kg/m³', url: 'https://standards.cencenelec.eu/' };
const SODA_LIME = { name: `Soda lime glass: density at 20 °C about 2.52 g/cm³ (${ACC})`, url: 'https://en.wikipedia.org/wiki/Soda%E2%80%93lime_glass' };
const MATHWORLD_HEX = { name: `Wolfram MathWorld: Hexagon (area of a regular hexagon, 3 sqrt(3) / 2 x side²) (${ACC})`, url: 'https://mathworld.wolfram.com/Hexagon.html' };
const IRC_R905 = { name: 'International Residential Code, R905.1.2 Ice barriers: from the lowest edges of roof surfaces to a point at least 24 inches inside the exterior wall line', url: 'https://codes.iccsafe.org/content/IRC2021P2/chapter-9-roof-assemblies' };
const CROWN = { name: `Crown molding: miter angle = atan(sin(spring angle) / tan(wall angle / 2)), bevel angle = asin(cos(spring angle) x cos(wall angle / 2)) (${ACC})`, url: 'https://en.wikipedia.org/wiki/Crown_molding' };
const MITER = { name: `Miter joint: each piece is cut at half the corner angle (${ACC})`, url: 'https://en.wikipedia.org/wiki/Miter_joint' };
const WOOD_HB = { name: `USDA Forest Products Laboratory, Wood Handbook: Wood as an Engineering Material (density and specific gravity) (${ACC})`, url: 'https://www.fs.usda.gov/research/treesearch/62200' };
const PSU_WOOD = { name: `Penn State Extension: Calculating the Green Weight of Wood Species (green specific gravity by species) (${ACC})`, url: 'https://extension.psu.edu/calculating-the-green-weight-of-wood-species' };
const FS_SCALING = { name: `USDA Forest Service, timber measurement: log scaling in cubic feet (Smalian's end area formula of the National Cubic Scaling Handbook) (${ACC})`, url: 'https://www.fs.usda.gov/forestmanagement/products/measurement/scaling/index.shtml' };
const EUR_PALLET = { name: `EUR pallet: 1,200 x 800 x 144 mm (${ACC})`, url: 'https://en.wikipedia.org/wiki/EUR-pallet' };
const ISO6780 = { name: 'ISO 6780:2003 Flat pallets for intercontinental materials handling: principal dimensions (1,200 x 800, 1,200 x 1,000, 1,219 x 1,016, 1,165 x 1,165, 1,100 x 1,100 and 1,067 x 1,067 mm)', url: 'https://www.iso.org/standard/38463.html' };
const ISO13789 = { name: 'ISO 13789:2017 Thermal performance of buildings, transmission and ventilation heat transfer coefficients (ventilation: ρc of air = 1,200 J/(m³ K))', url: 'https://www.iso.org/standard/65000.html' };
const OS_COND = { name: `OpenStax, College Physics 2e, 14.5 Conduction (heat flow through a wall in proportion to area and temperature difference) (${ACC})`, url: 'https://openstax.org/books/college-physics-2e/pages/14-5-conduction' };
const OS_HEAT = { name: `OpenStax, College Physics 2e, 14.2 Temperature Change and Heat Capacity (Q = m c ΔT; heat lost by one body is gained by the other) (${ACC})`, url: 'https://openstax.org/books/college-physics-2e/pages/14-2-temperature-change-and-heat-capacity' };
const LUMEN = { name: `Lumen method: lamps = illuminance x area / (lamp lumens x utilisation factor x light loss factor) (${ACC})`, url: 'https://en.wikipedia.org/wiki/Lumen_method' };
const EU244 = { name: `Commission Regulation (EC) No 244/2009, Annex II, table of rated lamp lumens: 806 lm for the 60 W equivalent (${ACC})`, url: 'https://www.legislation.gov.uk/eur/2009/244/annex/II/2019-09-01' };
const OS_POWER_E = { name: `OpenStax, College Physics 2e, 20.4 Electric Power and Energy (${ACC})`, url: 'https://openstax.org/books/college-physics-2e/pages/20-4-electric-power-and-energy' };
const EWEB_GEN = { name: 'EWEB (Eugene Water & Electric Board), Generator Sizing Considerations: typical running watts and additional starting watts of household appliances, accessed 27 December 2026', url: 'https://www.eweb.org/documents/emergency-preparedness/generator-sizing-considerations.pdf' };
const INRUSH = { name: `Inrush current: motors and compressors draw several times their running current when starting (${ACC})`, url: 'https://en.wikipedia.org/wiki/Inrush_current' };

const SPECIES = opts(Object.entries(BP_WOOD).map(([k, v]) => [k, v[2]]));
const HEAT_PARTS = [
  { name: 'Walls', area: 100, u: 0.35 },
  { name: 'Windows and doors', area: 15, u: 2 },
  { name: 'Roof', area: 70, u: 0.25 },
  { name: 'Floor', area: 70, u: 0.25 },
];
const GEN_LOADS = [
  { name: 'Refrigerator', running: 700, starting: 2200, qty: 1 },
  { name: 'Sump pump', running: 1050, starting: 2150, qty: 1 },
  { name: 'Lights', running: 300, starting: 300, qty: 1 },
  { name: 'Television', running: 150, starting: 150, qty: 1 },
];

export function TOOLS() {
  return [
    {
      ...common, id: 'QG001', slug: 'epoxy-calculator', fn: 'j3hEpoxy', sources: [OS_VOL, NIST],
      name: 'Epoxy Calculator', line: 'Resin for a table top, river table or coating',
      title: 'Epoxy Calculator: How Much Resin for a Table or Pour | LIVDAR',
      description: 'Work out how much epoxy resin a table top, river table or round pour needs from its size and depth, with extra for waste and the split between parts A and B.',
      h1: 'Epoxy resin calculator',
      intro: 'Enter the size of the area to pour, rectangular or round, the depth of each layer and the number of layers. The calculator gives the resin volume in litres or gallons, plus your extra, and splits it into the two parts at the mix ratio on the kit.',
      inputs: [
        UNIT('metric'),
        f('shape', 'select', { label: 'Shape', default: 'rect', options: opts([['rect', 'Rectangle'], ['round', 'Circle']]) }),
        f('length', 'number', { label: 'Length (cm or in)', default: 120, min: 0.1, max: 10000, ...show('shape', 'rect') }),
        f('width', 'number', { label: 'Width (cm or in)', default: 60, min: 0.1, max: 10000, ...show('shape', 'rect') }),
        f('diameter', 'number', { label: 'Diameter (cm or in)', default: 60, min: 0.1, max: 10000, ...show('shape', 'round') }),
        f('depth', 'number', { label: 'Depth of each layer (mm or in)', default: 3, min: 0.01, max: 1000, step: 0.01 }),
        f('layers', 'integer', { label: 'Layers', default: 1, min: 1, max: 100 }),
        f('waste', 'number', { label: 'Extra for spills and edges', default: 10, min: 0, max: 100, suffix: '%' }),
        f('ratioA', 'number', { label: 'Mix ratio: part A (resin)', default: 1, min: 0.01, max: 100, step: 0.01 }),
        f('ratioB', 'number', { label: 'Mix ratio: part B (hardener)', default: 1, min: 0.01, max: 100, step: 0.01, hint: 'By volume, as printed on the kit' }),
      ],
      output: {
        headline: q('total', 'Epoxy to mix'),
        stats: [q('litres', 'In litres'), q('gallons', 'In US gallons'), q('floz', 'In US fluid ounces'), q('partA', 'Part A'), q('partB', 'Part B'), q('net', 'Without the extra'), q('area', 'Area')],
        table: steps,
      },
      answer: 'Resin volume is area x depth x layers. A 120 x 60 cm table top coated 3 mm deep holds 1.2 m x 0.6 m x 0.003 m = 0.00216 m³, which is 2.16 litres; with 10% extra for drips and the edges you mix 2.376 litres, so 1.188 litres each of resin and hardener at 1:1.',
      method: [
        'Volume = length x width (or π x diameter² / 4) x depth x layers; 1 m³ = 1,000 L; 1 US gallon = 3.785411784 L (NIST).',
        'Extra is added as a percentage; parts A and B are the total split in the kit\'s volume ratio.',
      ],
      limits: [
        'Deep pours must be done in layers no thicker than the product allows, or the resin overheats.',
        'A ratio given by weight differs from the volume ratio; follow the kit.',
      ],
      examples: [
        { id: 'table', title: '120 x 60 cm table, 3 mm', input: { unit: 'metric', shape: 'rect', length: 120, width: 60, depth: 3, layers: 1, waste: 10, ratioA: 1, ratioB: 1 } },
        { id: 'river', title: 'River 72 x 8 in, 1 in deep, 2:1', input: { unit: 'imperial', shape: 'rect', length: 72, width: 8, depth: 1, layers: 2, waste: 10, ratioA: 2, ratioB: 1 } },
        { id: 'round', title: 'Round 50 cm, 2 mm, two coats', input: { unit: 'metric', shape: 'round', diameter: 50, depth: 2, layers: 2, waste: 15, ratioA: 1, ratioB: 1 } },
      ],
      related: ['cylinder-volume-calculator', 'volume-converter', 'deck-stain-calculator', 'glass-weight-calculator'],
    },
    {
      ...common, id: 'QG002', slug: 'fabric-calculator', fn: 'j3hFabric', sources: [OS_RECT, NIST],
      name: 'Fabric Calculator', line: 'Yardage for a number of cut pieces',
      title: 'Fabric Calculator: Yardage for Cut Pieces | LIVDAR',
      description: 'Find how many yards or metres of fabric to buy for a number of rectangular pieces, from the bolt width and piece size, with turning allowed and extra.',
      h1: 'Fabric yardage calculator',
      intro: 'Enter the usable width of the fabric, the size of each piece and how many you need. The calculator lays the pieces in rows across the width, tries them turned as well, and gives the length to buy with your extra for shrinkage and straightening.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'in', options: opts([['in', 'Inches'], ['cm', 'Centimetres']]) }),
        f('fabricWidth', 'number', { label: 'Usable fabric width', default: 44, min: 1, max: 500, hint: 'Width without the selvedges' }),
        f('pieceWidth', 'number', { label: 'Piece width (across the fabric)', default: 10, min: 0.1, max: 1000, step: 0.1, crossCheck: true }),
        f('pieceLength', 'number', { label: 'Piece length (along the fabric)', default: 12, min: 0.1, max: 1000, step: 0.1 }),
        f('pieces', 'integer', { label: 'Number of pieces', default: 20, min: 1, max: 10000 }),
        f('rotate', 'select', { label: 'Pieces may be turned', default: 'yes', options: opts([['yes', 'Yes'], ['no', 'No (directional print or nap)']]) }),
        f('extra', 'number', { label: 'Extra for shrinkage and straightening', default: 10, min: 0, max: 100, suffix: '%' }),
      ],
      output: {
        headline: q('headline', 'Fabric to buy'),
        stats: [q('yards', 'In yards'), q('metres', 'In metres'), int('perRow', 'Pieces across the width'), int('rowCount', 'Rows'), text('layout', 'Piece layout'), q('net', 'Length without extra'), q('use', 'Fabric used by pieces')],
        table: steps,
      },
      answer: 'Fit as many pieces across the width as you can, then count rows. On 44 inch fabric, 10 inch wide pieces fit 4 across, so 20 pieces need 5 rows of 12 inches: 60 inches. With 10% extra that is 66 inches, or 1.83 yards. Turned the other way only 3 fit across and 7 rows need 70 inches, so the first layout wins.',
      method: [
        'Pieces per row = floor(width / piece width); rows = ceil(pieces / per row); length = rows x piece length; with turning, the shorter layout is kept.',
        'Length to buy = length x (1 + extra). 1 yard = 36 inches = 0.9144 m (NIST).',
      ],
      limits: [
        'Pattern pieces that are not rectangles nest differently; use their bounding boxes here.',
        'Prints that must match across seams need more.',
      ],
      examples: [
        { id: 'squares', title: '20 pieces of 10 x 12 in', input: { unit: 'in', fabricWidth: 44, pieceWidth: 10, pieceLength: 12, pieces: 20, rotate: 'yes', extra: 10 } },
        { id: 'napkins', title: '8 napkins 50 cm square', input: { unit: 'cm', fabricWidth: 140, pieceWidth: 50, pieceLength: 50, pieces: 8, rotate: 'yes', extra: 5 } },
        { id: 'nap', title: 'Velvet panels, no turning', input: { unit: 'in', fabricWidth: 54, pieceWidth: 20, pieceLength: 30, pieces: 6, rotate: 'no', extra: 10 } },
      ],
      related: ['meters-to-yards', 'inches-to-yards', 'hexagon-quilt-calculator'],
    },
    {
      ...common, id: 'QG003', slug: 'fire-glass-calculator', fn: 'j3hFireGlass', sources: [EN572, SODA_LIME, OS_VOL],
      name: 'Fire Glass Calculator', line: 'Pounds and bags of fire glass for a fire pit',
      title: 'Fire Glass Calculator: Pounds for a Fire Pit | LIVDAR',
      description: 'Estimate how much fire glass a round or square fire pit or fireplace needs from its size and fill depth, in pounds or kilograms and in bags of your size.',
      h1: 'Fire glass calculator',
      intro: 'Enter the inside size of the pit or pan and how deep you will fill it. The calculator works out the volume, the weight from the density of glass and the air between the pieces, and how many bags to buy.',
      inputs: [
        UNIT('imperial'),
        f('shape', 'select', { label: 'Shape', default: 'round', options: opts([['round', 'Round'], ['rect', 'Square or rectangular']]) }),
        f('diameter', 'number', { label: 'Inside diameter (in or cm)', default: 36, min: 0.1, max: 10000, ...show('shape', 'round') }),
        f('length', 'number', { label: 'Inside length (in or cm)', default: 36, min: 0.1, max: 10000, ...show('shape', 'rect') }),
        f('width', 'number', { label: 'Inside width (in or cm)', default: 24, min: 0.1, max: 10000, ...show('shape', 'rect') }),
        f('depth', 'number', { label: 'Fill depth (in or cm)', default: 4, min: 0.1, max: 1000, step: 0.1, hint: 'Cover the burner by about an inch' }),
        f('voids', 'number', { label: 'Air between the pieces', default: 40, min: 0, max: 90, suffix: '%', hint: 'Loose pieces leave roughly a third to a half air; weigh a known volume of your glass for a better figure' }),
        f('bag', 'number', { label: 'Bag size (lb or kg)', default: 10, min: 0.1, max: 1000 }),
      ],
      output: {
        headline: q('headline', 'Fire glass'),
        stats: [int('bags', 'Bags'), q('kg', 'In kilograms'), q('lb', 'In pounds'), q('volume', 'Volume to fill'), q('litres', 'Volume in litres'), q('density', 'Fill density')],
        table: steps,
      },
      answer: 'Weight is volume x fill density. A 36 inch round pit filled 4 inches deep holds π x 18² x 4 = 4,072 cubic inches, or 2.36 cubic feet. Glass is 2,500 kg/m³; with 40% air between the pieces the fill weighs 1,500 kg/m³, so the pit takes about 100 kg, which is 221 lb or 23 bags of 10 lb.',
      method: [
        'Volume = area x depth, with area = π x diameter² / 4 or length x width.',
        'Fill density = 2,500 kg/m³ (soda lime glass, EN 572-1) x (1 - air share); weight = volume x fill density; bags rounded up.',
      ],
      limits: [
        'The air share depends on the size and shape of the pieces; flat drops and large chunks differ.',
        'Fill only as deep as the burner maker allows.',
      ],
      examples: [
        { id: 'round', title: '36 in round, 4 in deep', input: { unit: 'imperial', shape: 'round', diameter: 36, depth: 4, voids: 40, bag: 10 } },
        { id: 'table', title: '48 x 14 in fire table, 2 in', input: { unit: 'imperial', shape: 'rect', length: 48, width: 14, depth: 2, voids: 40, bag: 10 } },
        { id: 'metric', title: '80 cm round, 8 cm, 5 kg bags', input: { unit: 'metric', shape: 'round', diameter: 80, depth: 8, voids: 45, bag: 5 } },
      ],
      related: ['cylinder-volume-calculator', 'gravel-calculator', 'glass-weight-calculator'],
    },
    {
      ...common, id: 'QG004', slug: 'french-drain-calculator', fn: 'j3hFrenchDrain', sources: [OS_VOL, NIST],
      name: 'French Drain Calculator', line: 'Gravel, pipe and fabric for a French drain',
      title: 'French Drain Calculator: Gravel, Pipe and Fabric | LIVDAR',
      description: 'Work out the gravel for a French drain trench, less the perforated pipe, in cubic yards, cubic metres and tons, plus the filter fabric and pipe length.',
      h1: 'French drain calculator',
      intro: 'Enter the length, width and depth of the trench, the pipe diameter and the density of your gravel. The calculator gives the gravel volume and weight, the length of pipe and how much filter fabric wraps the trench.',
      inputs: [
        UNIT('imperial'),
        f('length', 'number', { label: 'Trench length (ft or m)', default: 50, min: 0.1, max: 10000 }),
        f('width', 'number', { label: 'Trench width (in or cm)', default: 12, min: 0.1, max: 1000 }),
        f('depth', 'number', { label: 'Trench depth (in or cm)', default: 18, min: 0.1, max: 1000 }),
        f('pipe', 'number', { label: 'Pipe diameter (in or cm)', default: 4, min: 0, max: 100, crossCheck: true, hint: '0 for a drain without a pipe' }),
        f('density', 'number', { label: 'Gravel density', default: 1.6, min: 0.5, max: 3, step: 0.01, suffix: 't/m³', hint: 'Ask your supplier; loose washed stone is often 1.4 to 1.7' }),
        f('overlap', 'number', { label: 'Fabric overlap at the top (in or cm)', default: 12, min: 0, max: 1000 }),
      ],
      output: {
        headline: q('headline', 'Gravel'),
        stats: [q('m3', 'In cubic metres'), q('ft3', 'In cubic feet'), q('tonnes', 'Weight in tonnes'), q('tons', 'Weight in US tons'), q('pipeLength', 'Perforated pipe'), q('fabricWidth', 'Fabric width'), q('fabric', 'Fabric area')],
        table: steps,
      },
      answer: 'Gravel fills the trench less the pipe. A trench 50 ft long, 12 inches wide and 18 inches deep is 75 cubic feet; a 4 inch pipe takes π x (2 / 12)² x 50 = 4.36 cubic feet, leaving 70.64 cubic feet, or 2.62 cubic yards. At 1.6 t/m³ that is 3.2 tonnes of stone, and the fabric is 6 ft wide.',
      method: [
        'Gravel = length x width x depth - length x π x (pipe diameter / 2)²; weight = volume x density.',
        'Fabric width = 2 x depth + 2 x width + overlap: it lines the bottom and sides and folds over the top. 1 yd³ = 0.764555 m³ (NIST).',
      ],
      limits: [
        'Bedding under the pipe and the fall of the trench are not modelled.',
        'Order a little more stone than the calculation; deliveries are measured loose.',
      ],
      examples: [
        { id: 'yard', title: '50 ft, 12 x 18 in, 4 in pipe', input: { unit: 'imperial', length: 50, width: 12, depth: 18, pipe: 4, density: 1.6, overlap: 12 } },
        { id: 'metric', title: '20 m, 30 x 50 cm, 10 cm pipe', input: { unit: 'metric', length: 20, width: 30, depth: 50, pipe: 10, density: 1.6, overlap: 30 } },
        { id: 'nopipe', title: '30 ft soakaway trench without pipe', input: { unit: 'imperial', length: 30, width: 8, depth: 12, pipe: 0, density: 1.5, overlap: 6 } },
      ],
      related: ['gravel-calculator', 'pipe-volume-calculator', 'cubic-feet-to-cubic-yards'],
    },
    {
      ...common, id: 'QG005', slug: 'glass-weight-calculator', fn: 'j3hGlassWeight', sources: [EN572, SODA_LIME, NIST],
      name: 'Glass Weight Calculator', line: 'Weight of a glass pane, table top or shelf',
      title: 'Glass Weight Calculator: Pane and Table Top Weight | LIVDAR',
      description: 'Find the weight of flat glass from its length, width and thickness, for one pane or many, in kg or lb, with the weight per square metre or square foot.',
      h1: 'Glass weight calculator',
      intro: 'Enter the size and thickness of the pane, in millimetres or inches, and how many there are. The calculator gives the weight from the density of soda lime glass, which you can change for other glass.',
      inputs: [
        UNIT('metric'),
        f('length', 'number', { label: 'Length (mm or in)', default: 1000, min: 0.1, max: 100000 }),
        f('width', 'number', { label: 'Width (mm or in)', default: 2000, min: 0.1, max: 100000 }),
        f('thickness', 'number', { label: 'Thickness (mm or in)', default: 6, min: 0.01, max: 1000, step: 0.01 }),
        f('panes', 'integer', { label: 'Number of panes', default: 1, min: 1, max: 10000 }),
        f('density', 'number', { label: 'Glass density', default: 2500, min: 1000, max: 8000, suffix: 'kg/m³', hint: '2,500 for float and toughened glass' }),
      ],
      output: {
        headline: q('headline', 'Weight'),
        stats: [q('kg', 'In kilograms'), q('lb', 'In pounds'), q('each', 'Each pane'), q('area', 'Glass area'), q('perArea', 'Weight per area')],
        table: steps,
      },
      answer: 'Glass weighs its volume times 2,500 kg/m³, which is 2.5 kg per square metre for every millimetre of thickness. A 1,000 x 2,000 mm pane that is 6 mm thick is 2 m² x 0.006 m = 0.012 m³, so it weighs 0.012 x 2,500 = 30 kg, or 66 lb: a two person lift.',
      method: [
        'Weight = length x width x thickness x density, with density 2,500 kg/m³ for soda lime glass (EN 572-1).',
        '1 inch = 25.4 mm and 1 lb = 0.45359237 kg (NIST).',
      ],
      limits: [
        'Laminated glass adds its interlayer; leaded crystal and borosilicate have other densities.',
        'Frames, edging and fittings are not included.',
      ],
      examples: [
        { id: 'pane', title: '1,000 x 2,000 x 6 mm', input: { unit: 'metric', length: 1000, width: 2000, thickness: 6, panes: 1, density: 2500 } },
        { id: 'table', title: '60 x 36 in table top, 1/2 in', input: { unit: 'imperial', length: 60, width: 36, thickness: 0.5, panes: 1, density: 2500 } },
        { id: 'shelves', title: 'Four 800 x 300 x 8 mm shelves', input: { unit: 'metric', length: 800, width: 300, thickness: 8, panes: 4, density: 2500 } },
      ],
      related: ['metal-weight-calculator', 'density-calculator', 'fire-glass-calculator', 'epoxy-calculator'],
    },
    {
      ...common, id: 'QG006', slug: 'hexagon-quilt-calculator', fn: 'j3hHexQuilt', sources: [MATHWORLD_HEX, NIST],
      name: 'Hexagon Quilt Calculator', line: 'Hexagons and fabric for a hexagon quilt top',
      title: 'Hexagon Quilt Calculator: Hexagons and Yardage | LIVDAR',
      description: 'Count the hexagons needed to cover a quilt top from its size and the hexagon side length, with the cut size including seam allowance and the fabric to buy.',
      h1: 'Hexagon quilt calculator',
      intro: 'Enter the finished quilt width and length and the side length of a finished hexagon. The calculator counts the hexagons in offset rows, gives the cut size with your seam allowance and the length of fabric they take.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'in', options: opts([['in', 'Inches'], ['cm', 'Centimetres']]) }),
        f('width', 'number', { label: 'Quilt width', default: 60, min: 1, max: 1000 }),
        f('height', 'number', { label: 'Quilt length', default: 72, min: 1, max: 1000 }),
        f('side', 'number', { label: 'Finished hexagon side', default: 2, min: 0.1, max: 100, step: 0.05, crossCheck: true }),
        f('seam', 'number', { label: 'Seam allowance', default: 0.25, min: 0, max: 10, step: 0.05 }),
        f('fabricWidth', 'number', { label: 'Usable fabric width', default: 42, min: 1, max: 500 }),
        f('waste', 'number', { label: 'Extra for cutting waste', default: 10, min: 0, max: 100, suffix: '%' }),
      ],
      output: {
        headline: int('count', 'Hexagons'),
        stats: [int('rowCount', 'Rows'), int('rowA', 'Hexagons in a row'), int('rowB', 'Hexagons in an offset row'), q('cutSide', 'Cut side with seam allowance'), q('cutArea', 'Fabric per hexagon'), q('fabric', 'Fabric for all hexagons'), q('across', 'Finished width flat to flat')],
        table: steps,
      },
      answer: 'Pointy top hexagons of side s are sqrt(3) x s wide and each row adds 1.5 x s. For a 60 x 72 inch quilt with 2 inch sides, each hexagon is 3.46 inches wide, so 18 fit in every row, and ceil(70 / 3) + 1 = 25 rows are needed: 450 hexagons. Cut with a 1/4 inch seam allowance, they take about 4.5 yards of 42 inch fabric.',
      method: [
        'Width across flats = sqrt(3) x s; rows = ceil((length - s) / 1.5 s) + 1; per row = ceil(width / sqrt(3) s), offset rows ceil(width / sqrt(3) s + 0.5).',
        'Cut side = s + 2 x seam / sqrt(3); area = 3 sqrt(3) / 2 x cut side² (regular hexagon); fabric length = total area x (1 + extra) / fabric width.',
      ],
      limits: [
        'Edge hexagons are counted whole and trimmed; half hexagons for straight edges save some fabric.',
        'English paper piecing uses the same counts; papers are cut at the finished size.',
      ],
      examples: [
        { id: 'throw', title: '60 x 72 in, 2 in sides', input: { unit: 'in', width: 60, height: 72, side: 2, seam: 0.25, fabricWidth: 42, waste: 10 } },
        { id: 'baby', title: '36 x 48 in, 3 in sides', input: { unit: 'in', width: 36, height: 48, side: 3, seam: 0.25, fabricWidth: 42, waste: 10 } },
        { id: 'metric', title: '150 x 200 cm, 5 cm sides', input: { unit: 'cm', width: 150, height: 200, side: 5, seam: 0.75, fabricWidth: 110, waste: 10 } },
      ],
      related: ['fabric-calculator', 'square-footage-calculator', 'rectangle-calculator'],
    },
    {
      ...common, id: 'QG007', slug: 'ice-and-water-shield-calculator', fn: 'j3hIceWater', sources: [IRC_R905, OS_RECT],
      name: 'Ice and Water Shield Calculator', line: 'Rolls of ice barrier membrane for the eaves',
      title: 'Ice and Water Shield Calculator: Rolls for the Eaves | LIVDAR',
      description: 'Work out how far up the roof slope an ice barrier must run to reach past the wall line, how many courses that takes and how many rolls of membrane to buy.',
      h1: 'Ice and water shield calculator',
      intro: 'Enter the length of the eaves, the roof pitch, the overhang, the wall thickness and how far inside the wall the membrane must reach under your code. The calculator turns that into a distance up the slope, courses of membrane and rolls.',
      inputs: [
        UNIT('imperial'),
        f('eave', 'number', { label: 'Total eave length (ft or m)', default: 80, min: 0.1, max: 10000 }),
        f('pitch', 'number', { label: 'Roof pitch (rise per 12 of run)', default: 6, min: 0, max: 24, step: 0.5 }),
        f('overhang', 'number', { label: 'Overhang, eave edge to the wall (in or cm, level)', default: 12, min: 0, max: 1000 }),
        f('wall', 'number', { label: 'Wall thickness (in or cm)', default: 6, min: 0, max: 1000 }),
        f('inside', 'number', { label: 'Distance inside the wall line (in or cm)', default: 24, min: 0, max: 1000, hint: 'The IRC asks for at least 24 inches where ice dams are a risk; follow your local code' }),
        f('rollWidth', 'number', { label: 'Roll width (in or cm)', default: 36, min: 1, max: 1000 }),
        f('rollLength', 'number', { label: 'Roll length (ft or m)', default: 66.7, min: 0.1, max: 1000, step: 0.1 }),
        f('lap', 'number', { label: 'Overlap between courses (in or cm)', default: 4, min: 0, max: 1000, crossCheck: true }),
      ],
      output: {
        headline: int('rolls', 'Rolls'),
        stats: [int('courses', 'Courses up the slope'), q('slope', 'Distance up the slope'), q('horizontal', 'Level distance covered'), q('factor', 'Slope factor'), q('run', 'Membrane length'), q('area', 'Membrane area')],
        table: steps,
      },
      answer: 'The membrane must reach a level distance of overhang + wall + the distance inside the wall, measured up the slope. With a 12 inch overhang, 6 inch walls and 24 inches inside, that is 42 inches level; on a 6/12 roof the slope factor is sqrt(1 + 0.5²) = 1.118, so 46.96 inches up the slope. That takes 2 courses of 36 inch membrane, 160 ft for 80 ft of eaves, which is 3 rolls of 66.7 ft.',
      method: [
        'Distance up the slope = (overhang + wall + distance inside) x sqrt(1 + (pitch / 12)²) (Pythagoras).',
        'Courses = 1 + ceil((slope - roll width) / (roll width - overlap)); rolls = ceil(courses x eave length / roll length).',
      ],
      limits: [
        'Valleys, rakes, chimneys and end laps need more; add them separately.',
        'Code requirements vary; the distance inside the wall line is yours to set.',
      ],
      examples: [
        { id: 'house', title: '80 ft eaves, 6/12, 24 in inside', input: { unit: 'imperial', eave: 80, pitch: 6, overhang: 12, wall: 6, inside: 24, rollWidth: 36, rollLength: 66.7, lap: 4 } },
        { id: 'steep', title: '120 ft eaves, 10/12, 24 in inside', input: { unit: 'imperial', eave: 120, pitch: 10, overhang: 18, wall: 8, inside: 24, rollWidth: 36, rollLength: 66.7, lap: 4 } },
        { id: 'metric', title: '25 m eaves, 30 cm overhang', input: { unit: 'metric', eave: 25, pitch: 5, overhang: 30, wall: 30, inside: 60, rollWidth: 100, rollLength: 20, lap: 10 } },
      ],
      related: ['roofing-calculator', 'roof-pitch-calculator', 'right-triangle-calculator'],
    },
    {
      ...common, id: 'QG008', slug: 'mortar-calculator', fn: 'j3hMortar', sources: [OS_VOL, NIST, IS10067, FM5428], sourceIds: ['bisIs10067', 'usArmyFm5428'],
      name: 'Mortar Calculator', line: 'Mortar and bricks for a wall',
      title: 'Mortar Calculator: Mortar and Bricks for a Wall | LIVDAR',
      description: 'Work out the bricks per square metre or square foot and the wet mortar a wall needs from the brick size and joint thickness, with your extra for waste.',
      h1: 'Mortar and brick calculator',
      intro: 'Enter the length, height and depth of one brick or block, the joint thickness and the wall area. The calculator gives the units per square metre or square foot, the mortar in each joint and the total wet mortar for the wall, and the cement, sand and lime to buy for the mix you pick.',
      inputs: [
        { ...UNIT('metric'), presets: { metric: { bag: '25kg' }, imperial: { bag: '94lb' } } },
        f('length', 'number', { label: 'Brick length (mm or in)', default: 215, min: 0.1, max: 2000, step: 0.1 }),
        f('height', 'number', { label: 'Brick height (mm or in)', default: 65, min: 0.1, max: 2000, step: 0.1 }),
        f('depth', 'number', { label: 'Brick depth, the wall thickness (mm or in)', default: 102.5, min: 0.1, max: 2000, step: 0.1 }),
        f('joint', 'number', { label: 'Joint thickness (mm or in)', default: 10, min: 0, max: 100, step: 0.05 }),
        f('area', 'number', { label: 'Wall area (m² or ft²)', default: 10, min: 0.01, max: 100000 }),
        f('waste', 'number', { label: 'Extra for waste', default: 10, min: 0, max: 100, suffix: '%' }),
        f('mix', 'select', { label: 'Mix by volume', default: '1:4', options: opts([['1:3', '1:3 cement and sand'], ['1:4', '1:4 cement and sand'], ['1:5', '1:5 cement and sand'], ['1:6', '1:6 cement and sand'], ['1:7', '1:7 cement and sand'], ['1:8', '1:8 cement and sand'], ['1:1:6', '1:1:6 cement, lime and sand'], ['1:2:9', '1:2:9 cement, lime and sand']]) }),
        f('bag', 'select', { label: 'Cement bag size', default: '25kg', options: opts([['25kg', '25 kg'], ['40kg', '40 kg'], ['50kg', '50 kg'], ['94lb', '94 lb']]), advanced: true }),
      ],
      output: {
        headline: q('headline', 'Wet mortar'),
        stats: [int('units', 'Bricks with extra'), q('perArea', 'Bricks per area'), q('m3', 'In cubic metres'), q('ft3', 'In cubic feet'), q('perUnit', 'Mortar per brick'), q('per1000', 'Mortar per 1,000 bricks'), q('perM2V', 'Mortar per m² of wall'), q('cementMass', 'Cement by weight'), int('cementBags', 'Cement bags'), q('cementVol', 'Cement by volume'), q('sandVol', 'Sand by volume'), q('sandMass', 'Sand by weight (damp, loose)'), q('limeVol', 'Lime by volume'), q('limeMass', 'Lime by weight'), q('dryFactor', 'Dry volume per volume of wet mortar')],
        table: steps,
      },
      answer: 'Each brick and its half joints fill (length + joint) x (height + joint) of wall. A 215 x 65 mm brick with 10 mm joints covers 225 x 75 mm, so a square metre takes 59.26 bricks. Each brick\'s share of mortar is 225 x 75 x 102.5 - 215 x 65 x 102.5 = 297 cm³, which is 17.6 litres per square metre, or 0.194 m³ for 10 m² with 10% extra.',
      method: [
        'Units per area = 1 / ((L + j) x (H + j)); mortar per unit = (L + j)(H + j) x W - L x H x W (volume of a box).',
        'Total = area x units per area x mortar per unit x (1 + extra); 1 ft = 0.3048 m (NIST).',
        'Dry materials per m³ of wet mortar, waste excluded (IS 10067:1982, Table 1): sand 0.90 m³ for 1:3, 0.96 for 1:4, 0.99 for 1:5 and 1:6, 1.01 for 1:7 and 1:8, and 0.96 for 1:1:6 and 1:2:9 with 0.16 and 0.21 m³ of slaked lime; cement volume = sand volume / sand parts. The dry volume is thus 1.14 to 1.28 times the wet volume.',
        'Weights per cubic foot from US Army FM 5-428: portland cement 94 lb (1,506 kg/m³), damp loose sand 85 lb (1,362 kg/m³), hydrated lime 50 lb (801 kg/m³).',
      ],
      limits: [
        'Frogged or cored bricks and filled collar joints take more mortar.',
        'The dry materials follow the IS 10067 constants, measured with fine sand; coarse sand takes up to 2% less. A premixed mortar bag states its own yield on the bag.',
      ],
      examples: [
        { id: 'uk', title: '215 x 65 mm brick, 10 m²', input: { unit: 'metric', length: 215, height: 65, depth: 102.5, joint: 10, area: 10, waste: 10 } },
        { id: 'us', title: 'Modular brick, 3/8 in joints, 100 ft²', input: { unit: 'imperial', length: 7.625, height: 2.25, depth: 3.625, joint: 0.375, area: 100, waste: 10 } },
        { id: 'block', title: '440 x 215 x 100 mm blocks, 20 m²', input: { unit: 'metric', length: 440, height: 215, depth: 100, joint: 10, area: 20, waste: 10 } },
      ],
      related: ['concrete-block-calculator', 'concrete-calculator', 'retaining-wall-calculator'],
    },
    {
      ...common, id: 'QG009', slug: 'miter-angle-calculator', fn: 'j3hMiter', sources: [MITER, CROWN],
      name: 'Miter Angle Calculator', line: 'Saw settings for corners, polygons and crown molding',
      title: 'Miter Angle Calculator: Corners and Crown Molding | LIVDAR',
      description: 'Find the miter saw setting for any corner angle or a frame with any number of sides, and the miter and bevel for crown molding cut flat from spring and wall angles.',
      h1: 'Miter angle calculator',
      intro: 'Choose a corner of any angle, a shape with equal sides, or crown molding cut lying flat on the saw. The calculator gives the miter saw setting measured from a square cut, and for crown molding the bevel as well.',
      inputs: [
        f('mode', 'select', { label: 'I am cutting', default: 'corner', options: opts([['corner', 'A corner of any angle'], ['polygon', 'A frame with equal sides'], ['crown', 'Crown molding, lying flat']]) }),
        f('angle', 'number', { label: 'Corner angle', default: 90, min: 1, max: 179, step: 0.5, suffix: '°', ...show('mode', 'corner') }),
        f('sides', 'integer', { label: 'Number of sides', default: 6, min: 3, max: 100, ...show('mode', 'polygon') }),
        f('spring', 'number', { label: 'Spring angle of the molding', default: 38, min: 1, max: 89, step: 0.5, suffix: '°', hint: 'Usually 38° or 45°', ...show('mode', 'crown') }),
        f('wall', 'number', { label: 'Wall corner angle', default: 90, min: 1, max: 179, step: 0.5, suffix: '°', ...show('mode', 'crown') }),
      ],
      output: {
        headline: q('miter', 'Miter saw setting'),
        stats: [q('bevel', 'Bevel (crown molding)'), q('cut', 'Angle on the piece'), q('corner', 'Corner angle')],
        table: steps,
      },
      answer: 'Two pieces meeting in a corner are each cut at half of it: on a saw that reads 0° for a square cut, the setting is 90 - corner / 2, so 45° for a right angle and 30° for each joint of a six sided frame. Crown molding with a 38° spring angle in a 90° corner, cut flat, needs a 31.62° miter and a 33.86° bevel.',
      method: [
        'Corner: miter = 90 - corner / 2. Shape with n equal sides: miter = 180 / n.',
        'Crown molding flat on the saw: miter = atan(sin(spring) / tan(wall / 2)), bevel = asin(cos(spring) x cos(wall / 2)).',
      ],
      limits: [
        'Walls are rarely exactly square; measure the corner and test on scrap.',
        'Saws that read the angle from the fence instead show 90 minus the setting given.',
      ],
      examples: [
        { id: 'square', title: '90° corner', input: { mode: 'corner', angle: 90 } },
        { id: 'hex', title: 'Six sided frame', input: { mode: 'polygon', sides: 6 } },
        { id: 'crown', title: 'Crown, 38° spring, 90° wall', input: { mode: 'crown', spring: 38, wall: 90 } },
      ],
      related: ['angle-converter', 'triangle-calculator', 'picture-frame-calculator'],
    },
    {
      ...common, id: 'QG010', slug: 'picture-frame-calculator', fn: 'j3hFrame', sources: [OS_RECT],
      name: 'Picture Frame Calculator', line: 'Mat window, frame size and moulding length',
      title: 'Picture Frame Calculator: Mat, Frame and Moulding | LIVDAR',
      description: 'Work out the mat window, the mat and glass size, the outside size of the frame and the moulding length to buy from the artwork size, border and moulding width.',
      h1: 'Picture frame calculator',
      intro: 'Enter the size of the artwork, how much the mat overlaps it, the mat border, the moulding width and its rabbet. The calculator gives every size you need to cut and the moulding to buy with your waste allowance.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'in', options: opts([['in', 'Inches'], ['cm', 'Centimetres']]) }),
        f('artW', 'number', { label: 'Artwork width', default: 8, min: 0.1, max: 1000, step: 0.125 }),
        f('artH', 'number', { label: 'Artwork height', default: 10, min: 0.1, max: 1000, step: 0.125 }),
        f('overlap', 'number', { label: 'Mat overlap on each side', default: 0.25, min: 0, max: 100, step: 0.0625, crossCheck: true }),
        f('border', 'number', { label: 'Mat border width', default: 2.25, min: 0, max: 100, step: 0.125 }),
        f('moulding', 'number', { label: 'Moulding width', default: 1.25, min: 0.01, max: 100, step: 0.125 }),
        f('rabbet', 'number', { label: 'Rabbet width (lip that holds the glass)', default: 0.25, min: 0, max: 100, step: 0.0625, crossCheck: true }),
        f('waste', 'number', { label: 'Waste allowance on the moulding', default: 10, min: 0, max: 100, suffix: '%' }),
      ],
      output: {
        headline: text('outside', 'Outside size of the frame'),
        stats: [text('window', 'Mat window'), text('mat', 'Mat and glass size'), q('moulding', 'Moulding to buy'), q('mouldingLong', 'Moulding in feet or metres')],
        table: steps,
      },
      answer: 'Work outwards from the art. An 8 x 10 inch print with a 1/4 inch overlap has a 7.5 x 9.5 inch mat window; a 2.25 inch border makes the mat and glass 12 x 14 inches. Moulding 1.25 inches wide with a 1/4 inch rabbet adds an inch each side, so the frame is 14 x 16 inches outside and needs 60 inches of moulding, 66 with 10% waste.',
      method: [
        'Window = art - 2 x overlap; mat = window + 2 x border; outside = mat + 2 x (moulding width - rabbet). With no mat (border 0) the glass is the size of the art and the overlap is not used.',
        'Moulding = perimeter of the outside size, 2 x (width + height), plus the waste allowance.',
      ],
      limits: [
        'Add about 1/8 inch (3 mm) of play to the mat and glass so they drop in.',
        'Patterned moulding that must match at the corners needs more waste.',
      ],
      examples: [
        { id: 'print', title: '8 x 10 in print', input: { unit: 'in', artW: 8, artH: 10, overlap: 0.25, border: 2.25, moulding: 1.25, rabbet: 0.25, waste: 10 } },
        { id: 'poster', title: '50 x 70 cm poster, no mat', input: { unit: 'cm', artW: 50, artH: 70, overlap: 0.5, border: 0, moulding: 3, rabbet: 0.6, waste: 10 } },
        { id: 'a4', title: 'A4 with a 5 cm mat', input: { unit: 'cm', artW: 21, artH: 29.7, overlap: 0.5, border: 5, moulding: 2, rabbet: 0.5, waste: 15 } },
      ],
      related: ['rectangle-calculator', 'miter-angle-calculator', 'inch-fraction-calculator'],
    },
    {
      ...common, id: 'QG011', slug: 'log-weight-calculator', fn: 'j3hLog', sources: [FS_SCALING, WOOD_HB, PSU_WOOD],
      name: 'Log Weight Calculator', line: 'Green weight of a log by species',
      title: 'Log Weight Calculator: Green Log Weight by Species | LIVDAR',
      description: 'Estimate the weight of green logs from the two end diameters and the length, the species and the moisture content, using the Smalian volume formula.',
      h1: 'Log weight calculator',
      intro: 'Measure the diameter at both ends inside the bark and the length of the log, then pick the species and the moisture content. The calculator gives the volume and the green weight, for one log or a load.',
      inputs: [
        UNIT('imperial'),
        f('d1', 'number', { label: 'Small end diameter (in or cm)', default: 12, min: 0.1, max: 1000, step: 0.1 }),
        f('d2', 'number', { label: 'Large end diameter (in or cm)', default: 14, min: 0.1, max: 1000, step: 0.1 }),
        f('length', 'number', { label: 'Length (ft or m)', default: 10, min: 0.1, max: 100, step: 0.1 }),
        f('species', 'select', { label: 'Species', default: 'redOak', options: SPECIES }),
        f('mc', 'number', { label: 'Moisture content (dry basis)', default: 60, min: 30, max: 250, suffix: '%', hint: 'Freshly cut hardwoods are often 60 to 90%, softwood sapwood well over 100%' }),
        f('count', 'integer', { label: 'Number of logs', default: 1, min: 1, max: 10000 }),
      ],
      output: {
        headline: q('headline', 'Weight'),
        stats: [q('kg', 'In kilograms'), q('lb', 'In pounds'), q('volume', 'Volume'), q('density', 'Green density'), text('species', 'Species'), q('g', 'Specific gravity (green)')],
        table: steps,
      },
      answer: 'Smalian\'s formula takes the average of the two end areas times the length. A 10 ft red oak log 12 and 14 inches across has end areas of 0.785 and 1.069 square feet, so it holds 10 x 0.927 = 9.27 cubic feet. With a green specific gravity of 0.56 at 60% moisture the wood weighs 896 kg/m³, so the log weighs about 235 kg, or 519 lb.',
      method: [
        'Volume = length x (A1 + A2) / 2 with A = π x d² / 4 (Smalian end area formula).',
        'Density = 1,000 kg/m³ x green specific gravity x (1 + moisture content), from the Wood Handbook; weight = volume x density.',
      ],
      limits: [
        'Bark, branches and swelling at the butt are not counted; real logs vary along their length.',
        'Moisture content varies widely by species, season and sapwood share; weigh a sample for accuracy.',
      ],
      examples: [
        { id: 'oak', title: 'Red oak, 12 and 14 in, 10 ft', input: { unit: 'imperial', d1: 12, d2: 14, length: 10, species: 'redOak', mc: 60, count: 1 } },
        { id: 'pine', title: 'Five loblolly pine logs, 16 ft', input: { unit: 'imperial', d1: 10, d2: 12, length: 16, species: 'loblolly', mc: 100, count: 5 } },
        { id: 'metric', title: 'Beech, 40 and 45 cm, 4 m', input: { unit: 'metric', d1: 40, d2: 45, length: 4, species: 'beech', mc: 70, count: 1 } },
      ],
      related: ['lumber-weight-calculator', 'board-foot-calculator', 'cylinder-volume-calculator'],
    },
    {
      ...common, id: 'QG012', slug: 'pallet-calculator', fn: 'j3hPallet', sources: [ISO6780, EUR_PALLET],
      name: 'Pallet Calculator', line: 'How many boxes fit on a pallet',
      title: 'Pallet Calculator: Boxes per Pallet and Layer | LIVDAR',
      description: 'Find how many boxes fit on a EUR, North American or other pallet, per layer and in total, within your height and weight limits, with the load weight and height.',
      h1: 'Pallet load calculator',
      intro: 'Pick a standard pallet or enter your own, then the box size and weight and the limits for total height and load. The calculator tries both box orientations, stacks layers up to the height limit and stops at the weight limit.',
      inputs: [
        UNIT('metric'),
        f('pallet', 'select', { label: 'Pallet', default: 'eur', options: opts([['eur', 'EUR 1,200 x 800 mm'], ['eur2', '1,200 x 1,000 mm'], ['na', '48 x 40 in (1,219 x 1,016 mm)'], ['aus', '1,165 x 1,165 mm'], ['asia', '1,100 x 1,100 mm'], ['sq42', '42 x 42 in (1,067 x 1,067 mm)'], ['custom', 'Custom size']]) }),
        f('palletL', 'number', { label: 'Pallet length (mm or in)', default: 1200, min: 1, max: 10000, ...show('pallet', 'custom') }),
        f('palletW', 'number', { label: 'Pallet width (mm or in)', default: 800, min: 1, max: 10000, ...show('pallet', 'custom') }),
        f('deck', 'number', { label: 'Pallet height (mm or in)', default: 144, min: 0, max: 1000, crossCheck: true }),
        f('maxHeight', 'number', { label: 'Maximum height with the pallet (mm or in)', default: 1650, min: 1, max: 10000, crossCheck: true }),
        f('boxL', 'number', { label: 'Box length (mm or in)', default: 400, min: 1, max: 10000, crossCheck: true }),
        f('boxW', 'number', { label: 'Box width (mm or in)', default: 300, min: 1, max: 10000, crossCheck: true }),
        f('boxH', 'number', { label: 'Box height (mm or in)', default: 250, min: 1, max: 10000, crossCheck: true }),
        f('boxWeight', 'number', { label: 'Box weight (kg or lb)', default: 12, min: 0.01, max: 10000 }),
        f('maxLoad', 'number', { label: 'Maximum load (kg or lb)', default: 1000, min: 0.01, max: 100000 }),
      ],
      output: {
        headline: int('boxes', 'Boxes per pallet'),
        stats: [int('perLayer', 'Boxes per layer'), int('layers', 'Layers that fit'), term('limit', 'Limited by'), q('load', 'Load weight'), q('height', 'Height with the pallet'), q('areaUse', 'Pallet area used'), text('footprint', 'Pallet size')],
        table: steps,
        figure: {
          label: 'One layer seen from above', ratio: [4, 3],
          words: {
            toScale: 'Drawn to scale, pallet length from left to right', perLayer: 'Boxes per layer', alongLength: 'Along the pallet length', acrossWidth: 'Across the pallet width',
            palletLength: 'Pallet length', palletWidth: 'Pallet width',
          },
        },
      },
      terms: { space: 'Space (height or footprint)', weight: 'Weight limit' },
      answer: 'Try the boxes both ways round and keep the better layer. On a 1,200 x 800 mm EUR pallet, 400 x 300 mm boxes fit 3 x 2 = 6 one way and 4 x 2 = 8 the other, so 8 per layer. With a 1,650 mm height limit and a 144 mm pallet, floor(1,506 / 250) = 6 layers fit: 48 boxes of 12 kg, 576 kg in all.',
      method: [
        'Per layer = max(floor(PL / BL) x floor(PW / BW), floor(PL / BW) x floor(PW / BL)); layers = floor((height limit - pallet height) / box height).',
        'Boxes = min(per layer x layers, floor(load limit / box weight)). Pallet sizes from ISO 6780.',
      ],
      limits: [
        'Mixed orientation patterns, such as pinwheel layers, can fit more than a single orientation.',
        'Check the pallet\'s own rated load and the carrier\'s height limit.',
      ],
      examples: [
        { id: 'eur', title: 'EUR pallet, 400 x 300 x 250 mm boxes', input: { unit: 'metric', pallet: 'eur', deck: 144, maxHeight: 1650, boxL: 400, boxW: 300, boxH: 250, boxWeight: 12, maxLoad: 1000 } },
        { id: 'na', title: '48 x 40 in, 12 x 10 x 10 in boxes', input: { unit: 'imperial', pallet: 'na', deck: 6, maxHeight: 60, boxL: 12, boxW: 10, boxH: 10, boxWeight: 20, maxLoad: 2500 } },
        { id: 'heavy', title: 'Heavy boxes limited by weight', input: { unit: 'metric', pallet: 'eur2', deck: 144, maxHeight: 1800, boxL: 300, boxW: 200, boxH: 200, boxWeight: 25, maxLoad: 1000 } },
      ],
      related: ['moving-volume-calculator', 'pack-weight-calculator', 'square-footage-calculator'],
    },
    {
      ...common, id: 'QG013', slug: 'heat-loss-calculator', fn: 'j3hHeatLoss', sources: [ISO13789, OS_COND, NIST],
      name: 'Heat Loss Calculator', line: 'Design heat loss of a room or house, and furnace size',
      title: 'Heat Loss Calculator: Room Heat Loss and Furnace Size | LIVDAR',
      description: 'Add up the heat lost through walls, windows, roof and floor and by air leakage at your design temperatures, in watts or BTU/h, and the furnace size it needs.',
      h1: 'Heat loss and furnace size calculator',
      intro: 'List each part of the building envelope with its area and U value, then the heated volume, the air changes per hour, the design inside and outside temperatures and the efficiency of the heater. The calculator gives the design heat loss and the heater input to cover it.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'metric', options: opts([['metric', 'Metric: m², W/m²K, m³, °C'], ['imperial', 'US: ft², BTU/h ft² °F, ft³, °F']]) }),
        f('elements', 'list', {
          label: 'Walls, windows, roof and floor (1 to 30)', minItems: 1, maxItems: 30, default: HEAT_PARTS,
          item: [
            f('name', 'text', { label: 'Part', default: 'Wall', maxLength: 40 }),
            f('area', 'number', { label: 'Area', default: 10, min: 0, max: 100000 }),
            f('u', 'number', { label: 'U value', default: 0.3, min: 0, max: 10, step: 0.01 }),
          ],
        }),
        f('volume', 'number', { label: 'Heated volume', default: 200, min: 0, max: 1000000 }),
        f('ach', 'number', { label: 'Air changes per hour', default: 0.5, min: 0, max: 50, step: 0.05, hint: 'From a blower door test if you have one' }),
        f('inside', 'number', { label: 'Inside design temperature', default: 21, min: -50, max: 150, crossCheck: true }),
        f('outside', 'number', { label: 'Outside design temperature', default: -5, min: -60, max: 150, hint: 'The local winter design temperature' }),
        f('efficiency', 'number', { label: 'Heater efficiency (AFUE)', default: 95, min: 10, max: 100, suffix: '%' }),
      ],
      output: {
        headline: q('loss', 'Design heat loss'),
        stats: [q('watts', 'In watts'), q('btu', 'In BTU/h'), q('furnace', 'Heater input needed'), q('furnaceBtu', 'Heater input in BTU/h'), q('fabric', 'Through the walls, roof and floor'), q('vent', 'By air leakage'), q('hlc', 'Heat loss coefficient')],
        table: { path: 'rows', columns: [{ path: 'part', label: 'Part', format: 'text' }, { path: 'working', label: 'U x area', format: 'text' }, { path: 'ua', label: 'UA', format: 'qty' }] },
      },
      answer: 'Heat loss is (sum of U x A + ventilation) x temperature difference. Walls, windows, roof and floor adding up to 100 W/K, plus 0.5 air changes of 200 m³ at 1,200 / 3,600 W per m³ K = 33.3 W/K, lose 133.3 x (21 - (-5)) = 3,467 W, or 11,829 BTU/h. A 95% efficient furnace needs an input of 3,649 W.',
      method: [
        'Transmission = Σ U x A; ventilation = ρc / 3,600 x n x V with ρc = 1,200 J/(m³ K) (ISO 13789); loss = (transmission + ventilation) x (Ti - To).',
        'Heater input = loss / efficiency. US units are converted with 1 BTU = 1,055.056 J (NIST) and ΔT in °F x 5 / 9.',
      ],
      limits: [
        'A design load, not annual energy; thermal bridges, ground losses and solar gains are left out.',
        'Size real equipment with a full room by room method (such as Manual J or EN 12831).',
      ],
      examples: [
        { id: 'house', title: 'House, 21 °C inside, -5 °C outside', input: { unit: 'metric', elements: HEAT_PARTS, volume: 200, ach: 0.5, inside: 21, outside: -5, efficiency: 95 } },
        { id: 'us', title: 'US room in °F', input: { unit: 'imperial', elements: [{ name: 'Walls', area: 320, u: 0.07 }, { name: 'Windows', area: 40, u: 0.3 }, { name: 'Ceiling', area: 200, u: 0.03 }], volume: 1600, ach: 0.5, inside: 70, outside: 10, efficiency: 80 } },
      ],
      related: ['btu-calculator', 'heating-cost-calculator', 'mixed-air-temperature-calculator'],
    },
    {
      ...common, id: 'QG014', slug: 'mixed-air-temperature-calculator', fn: 'j3hMixedAir', sources: [OS_HEAT],
      name: 'Mixed Air Temperature Calculator', line: 'Temperature of return and outdoor air mixed',
      title: 'Mixed Air Temperature Calculator (HVAC) | LIVDAR',
      description: 'Work out the temperature of two air streams once mixed, such as return air and outdoor air in an air handler, from their flows and temperatures, in °F or °C.',
      h1: 'Mixed air temperature calculator',
      intro: 'Enter the flow and temperature of each air stream, in the same flow unit, such as cfm, L/s or m³/h. The calculator gives the mixed temperature as a flow weighted average and the share of the second stream.',
      inputs: [
        f('scale', 'select', { label: 'Temperature scale', default: 'F', options: opts([['F', '°F'], ['C', '°C']]) }),
        f('flow1', 'number', { label: 'Stream 1 flow (return air)', default: 1600, min: 0, max: 10000000 }),
        f('temp1', 'number', { label: 'Stream 1 temperature', default: 75, min: -100, max: 200, step: 0.1 }),
        f('flow2', 'number', { label: 'Stream 2 flow (outdoor air)', default: 400, min: 0, max: 10000000 }),
        f('temp2', 'number', { label: 'Stream 2 temperature', default: 20, min: -100, max: 200, step: 0.1 }),
      ],
      output: {
        headline: q('mixed', 'Mixed air temperature'),
        stats: [q('other', 'In the other scale'), q('share2', 'Share of stream 2'), q('total', 'Total flow')],
        table: steps,
      },
      answer: 'Mixed air is the flow weighted average of the two streams. 1,600 cfm of return air at 75 °F mixed with 400 cfm of outdoor air at 20 °F gives (1,600 x 75 + 400 x 20) / 2,000 = 64 °F, with outdoor air making up 20% of the supply. The same rule works in °C with any flow unit.',
      method: [
        'T mix = (Q1 x T1 + Q2 x T2) / (Q1 + Q2), a sensible heat balance in which the heat lost by one stream is gained by the other.',
        'Outdoor air share = Q2 / (Q1 + Q2).',
      ],
      limits: [
        'Treats both streams as dry air of nearly the same density; large temperature differences or humid air shift the result slightly.',
        'Moisture and enthalpy of the mix need a psychrometric calculation.',
      ],
      examples: [
        { id: 'winter', title: '1,600 cfm at 75 °F with 400 cfm at 20 °F', input: { scale: 'F', flow1: 1600, temp1: 75, flow2: 400, temp2: 20 } },
        { id: 'summer', title: 'Metric summer mix', input: { scale: 'C', flow1: 900, temp1: 24, flow2: 300, temp2: 32 } },
        { id: 'half', title: 'Half and half', input: { scale: 'C', flow1: 500, temp1: 20, flow2: 500, temp2: 0 } },
      ],
      related: ['heat-loss-calculator', 'specific-heat-calculator', 'feels-like-temperature-calculator'],
    },
    {
      ...common, id: 'QG015', slug: 'lighting-calculator', fn: 'j3hLighting', sources: [LUMEN, EU244],
      name: 'Lighting Calculator', line: 'Lumens and lamps a room needs',
      title: 'Lighting Calculator: Lumens and Bulbs for a Room | LIVDAR',
      description: 'Work out the lumens a room needs for a target light level in lux or foot-candles, and how many lamps of your lumen rating, with the lumen method.',
      h1: 'Room lighting calculator',
      intro: 'Enter the room size, the light level you want on the work surface, the utilisation and maintenance factors and the lumens of the lamps you plan to use. The calculator gives the total lumens, the number of lamps and the level they will give.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'metric', options: opts([['metric', 'Metres and lux'], ['imperial', 'Feet and foot-candles']]) }),
        f('length', 'number', { label: 'Room length', default: 5, min: 0.1, max: 10000, step: 0.1 }),
        f('width', 'number', { label: 'Room width', default: 4, min: 0.1, max: 10000, step: 0.1 }),
        f('target', 'number', { label: 'Light level wanted (lux or foot-candles)', default: 300, min: 0.1, max: 10000, hint: 'Living rooms are often lit to 100 to 300 lux, kitchens and desks 300 to 500' }),
        f('uf', 'number', { label: 'Utilisation factor', default: 0.5, min: 0.05, max: 1, step: 0.01, hint: 'Share of lamp light reaching the work surface; lower in dark or tall rooms' }),
        f('mf', 'number', { label: 'Maintenance factor', default: 0.8, min: 0.1, max: 1, step: 0.01, hint: 'Allows for dirt and lamp ageing' }),
        f('lamp', 'number', { label: 'Lumens per lamp', default: 806, min: 1, max: 1000000, suffix: 'lm', hint: '806 lm is the 60 W equivalent' }),
      ],
      output: {
        headline: int('lamps', 'Lamps'),
        stats: [q('lumens', 'Lumens needed'), q('achieved', 'Level with that many lamps'), q('lux', 'In lux'), q('area', 'Floor area'), q('perArea', 'Lumens per area')],
        table: steps,
      },
      answer: 'The lumen method divides the light needed on the floor by the share that gets there. A 5 x 4 m room lit to 300 lux needs 300 x 20 = 6,000 lumens on the work plane; with a utilisation factor of 0.5 and a maintenance factor of 0.8 the lamps must give 15,000 lm, which is 19 lamps of 806 lm, for about 306 lux.',
      method: [
        'Lumens = illuminance x area / (utilisation factor x maintenance factor); lamps = ceil(lumens / lamp lumens) (lumen method).',
        '1 lux = 1 lm/m²; 1 foot-candle = 1 lm/ft². 806 lm is the 60 W equivalent in EU Regulation 244/2009.',
      ],
      limits: [
        'Gives an average level; the layout of the fittings decides how even it is.',
        'Utilisation factors come from fitting photometric tables for a given room shape and surface colours.',
      ],
      examples: [
        { id: 'living', title: '5 x 4 m room at 300 lux', input: { unit: 'metric', length: 5, width: 4, target: 300, uf: 0.5, mf: 0.8, lamp: 806 } },
        { id: 'garage', title: '24 x 24 ft garage at 50 fc', input: { unit: 'imperial', length: 24, width: 24, target: 50, uf: 0.6, mf: 0.8, lamp: 4000 } },
        { id: 'office', title: '6 x 5 m office at 500 lux', input: { unit: 'metric', length: 6, width: 5, target: 500, uf: 0.6, mf: 0.8, lamp: 3600 } },
      ],
      related: ['lumens-to-watts-calculator', 'light-units-converter', 'square-footage-calculator'],
    },
    {
      ...common, id: 'QG016', slug: 'generator-wattage-calculator', fn: 'j3hGenerator', sources: [OS_POWER_E, INRUSH, EWEB_GEN], sourceIds: ['ewebGenerator'],
      name: 'Generator Wattage Calculator', line: 'Generator size for running and starting watts',
      title: 'Generator Wattage Calculator: Running and Starting Watts | LIVDAR',
      description: 'Size a generator from the running and starting watts of the appliances you will run, with the largest starting surge on top of the running load and a reserve.',
      h1: 'Generator wattage calculator',
      intro: 'List the appliances you want to run at the same time with their running watts and starting watts, from the plate on each one or its manual, or add typical figures from the list below. The calculator adds the running load, puts the largest starting surge on top and adds your reserve.',
      widgets: [{
        kind: 'presetPicker', field: 'appliances', maxItems: 40,
        presets: J3H_APPLIANCES.map(([value, running, extra]) => ({ value, running, starting: running + extra })),
        labels: {
          title: 'Add a typical appliance', choose: 'Appliance', add: 'Add to the list',
          hint: 'Typical running watts and starting watts from a utility\'s generator sizing guide; the plate on your own appliance is more exact.',
          led15: 'LED bulb, 15 W', bulb60: 'Light bulb, 60 W', bulb75: 'Light bulb, 75 W',
          microwave625: 'Microwave oven, 625 W', microwave1000: 'Microwave oven, 1,000 W', toasterOven: 'Toaster oven', toaster: 'Toaster',
          fridge: 'Refrigerator or freezer', coffee: 'Coffee maker', tv: 'Colour TV', radio: 'Radio',
          phone: 'Phone charger', laptop: 'Laptop', computer: 'Computer with monitor',
          sump13: 'Sump pump, 1/3 hp', sump12: 'Sump pump, 1/2 hp', well13: 'Well pump, 1/3 hp',
          waterHeater: 'Electric water heater', spaceHeater: 'Space heater', furnaceFan: 'Furnace fan, 1/3 hp', windowAc: 'Window air conditioner, 12,000 BTU',
        },
      }],
      inputs: [
        f('appliances', 'list', {
          label: 'Appliances (1 to 40)', minItems: 1, maxItems: 40, default: GEN_LOADS,
          item: [
            f('name', 'text', { label: 'Appliance', default: 'Appliance', maxLength: 40 }),
            f('running', 'number', { label: 'Running watts', default: 500, min: 0, max: 100000 }),
            f('starting', 'number', { label: 'Starting watts', default: 500, min: 0, max: 300000, hint: 'Same as running for lights and electronics' }),
            f('qty', 'integer', { label: 'How many', default: 1, min: 0, max: 1000 }),
          ],
        }),
        f('margin', 'number', { label: 'Reserve', default: 20, min: 0, max: 200, suffix: '%' }),
      ],
      output: {
        headline: q('recommended', 'Generator size with reserve'),
        stats: [q('running', 'Running load'), q('peak', 'Peak when the largest motor starts'), q('extra', 'Largest starting surge'), text('biggest', 'Appliance with that surge'), q('runningKw', 'Running load with reserve')],
        table: { path: 'rows', columns: [{ path: 'item', label: 'Appliance', format: 'text' }, { path: 'qty', label: 'How many', format: 'int' }, { path: 'running', label: 'Running watts (each)', format: 'qty' }, { path: 'starting', label: 'Starting watts (each)', format: 'qty' }] },
      },
      answer: 'A generator must carry everything running plus the surge of the motor that starts last. A refrigerator (700 W running, 2,200 W starting), a sump pump (1,050 / 2,150 W), 300 W of lights and a 150 W television run at 2,200 W; the refrigerator adds the largest surge, 1,500 W, for a peak of 3,700 W. With a 20% reserve, look for about 4,440 W.',
      method: [
        'Running load = Σ running watts x quantity; peak = running load + the largest (starting - running) of any one appliance.',
        'Size = peak x (1 + reserve). Watts = volts x amps for resistive loads (P = IV).',
        'Typical appliances: running watts and additional starting watts from EWEB\'s generator sizing guide; a row\'s starting watts are running + additional (a 12,000 BTU window air conditioner: 3,250 + 3,950 = 7,200 W).',
      ],
      limits: [
        'Assumes motors start one at a time; two starting together need both surges.',
        'Use the watts on the appliance plate; typical figures vary widely between models.',
      ],
      examples: [
        { id: 'home', title: 'Refrigerator, sump pump, lights, TV', input: { appliances: GEN_LOADS, margin: 20 } },
        { id: 'camp', title: 'Camping: kettle and lights', input: { appliances: [{ name: 'Kettle', running: 1200, starting: 1200, qty: 1 }, { name: 'Lights', running: 60, starting: 60, qty: 2 }], margin: 10 } },
      ],
      related: ['watt-hour-calculator', 'power-bank-wh-calculator', 'heat-loss-calculator'],
    },
  ];
}

export const ART = {
  'epoxy-calculator': ['Pouring a resin table', 'a clay wooden table top with a glossy resin river and two mixing cups'],
  'fabric-calculator': ['Cutting pieces from a bolt', 'a clay bolt of fabric unrolled with rectangles marked in rows and a tape measure'],
  'fire-glass-calculator': ['Filling a fire pit', 'a clay round fire pit filled with shiny blue glass pieces and small flames'],
  'french-drain-calculator': ['A gravel drain in the garden', 'a clay trench with a perforated pipe wrapped in fabric and gravel around it'],
  'glass-weight-calculator': ['Lifting a pane of glass', 'a clay pane of glass leaning on a small scale with a ruler beside it'],
  'hexagon-quilt-calculator': ['A hexagon quilt', 'a clay quilt top made of colourful hexagons in offset rows'],
  'ice-and-water-shield-calculator': ['Protecting the eaves', 'a clay roof edge with a dark membrane rolled up from the gutter past the wall'],
  'mortar-calculator': ['Laying bricks', 'a clay brick wall with mortar joints and a trowel'],
  'miter-angle-calculator': ['Cutting a corner', 'a clay miter saw with two pieces of molding meeting at a corner'],
  'picture-frame-calculator': ['Framing a picture', 'a clay picture frame with a mat around a small landscape print'],
  'log-weight-calculator': ['A log on a scale', 'a clay log with its two cut ends showing rings beside a tape measure'],
  'pallet-calculator': ['Loading a pallet', 'a clay wooden pallet stacked with neat layers of cardboard boxes'],
  'heat-loss-calculator': ['Heat leaving a house', 'a clay house with small arrows of warmth leaving through walls and windows'],
  'mixed-air-temperature-calculator': ['Two air streams mixing', 'two clay ducts, one warm and one cold, joining into one'],
  'lighting-calculator': ['Lighting a room', 'a clay room with ceiling lamps shining down on a table'],
  'generator-wattage-calculator': ['Sizing a generator', 'a clay portable generator with cables to a fridge, a lamp and a pump'],
};
