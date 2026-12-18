// Family home_outdoor: tool definitions (owned by its builder).
//
// Outdoor projects at a new or newly bought home: an asphalt driveway, a pool,
// a deck, a paver patio, a fence and a new lawn, in metric and US units. Ids
// use the HO prefix. Gravel, concrete and mulch have their own tools in the
// home_materials family and are linked, not repeated. No research figure is
// repeated here (this repository is public). HOLD until the owner approves
// them.

import { schemaField as f } from '../../core.js';

const NIST = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };
const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const base = (t) => ({
  category: 'everyday', family: 'home', engineId: 'EVERYDAY', status: 'HOLD',
  researchDecision: 'DISCOVERY_2026_12_18_F_MEASURED', riskClass: 'low', batch: 17,
  sourceIds: ['nistUnits'], sources: [NIST], cta: 'move', cta2: 'areas', ...t,
});
const UNITS = (big, small, presets) => f('unit', 'select', { label: 'Units', default: 'us', presets, options: opts([['us', `US: ${big} in feet, ${small} in inches`], ['metric', `Metric: ${big} in metres, ${small} in centimetres`]]) });
const WASTE = (def, label) => f('wastePct', 'number', { label, suffix: '%', default: def, min: 0, max: 50 });
const PRICE = (label) => f('price', 'number', { label, default: 0, min: 0, max: 1e6, advanced: true });
const LAND_OPTIONS = opts([['ft2', 'Square feet (ft²)'], ['acre', 'Acres'], ['m2', 'Square metres (m²)'], ['ha', 'Hectares (ha)'], ['yd2', 'Square yards (yd²)'], ['km2', 'Square kilometres (km²)'], ['mi2', 'Square miles (mi²)']]);
const LAND_LABELS = { ft2: 'Square feet', acre: 'Acres', m2: 'Square metres', ha: 'Hectares', yd2: 'Square yards', km2: 'Square kilometres', mi2: 'Square miles' };
const LAND_STATS = (units) => units.map((u) => ({ path: u, format: 'qty', label: LAND_LABELS[u] }));
const LAND_SIDE = [{ path: 'sideFt', format: 'num1', label: 'Side of a square of this area (ft)' }, { path: 'sideM', format: 'num1', label: 'Side of a square of this area (m)' }];
const AREA_FIELDS = (l, w) => [
  f('areaMode', 'select', { label: 'I know', default: 'dims', options: opts([['dims', 'Length and width'], ['area', 'The area']]) }),
  f('length', 'number', { label: 'Length (ft or m)', default: l, exclusiveMin: 0, max: 10000 }),
  f('width', 'number', { label: 'Width (ft or m)', default: w, exclusiveMin: 0, max: 10000 }),
  f('area', 'number', { label: 'Or the area (ft² or m²)', default: l * w, exclusiveMin: 0, max: 1e6 }),
];

export function TOOLS(currency) {
  return [
    base({
      id: 'HO001', slug: 'asphalt-calculator', fn: 'hoAsphalt',
      name: 'Asphalt Calculator', line: 'Tons and tonnes of asphalt for a driveway or path',
      title: 'Asphalt Calculator: Tons, Tonnes and Cubic Yards | LIVDAR',
      description: 'Work out the asphalt for a driveway, path or parking area from its size and thickness: volume in yd³ and m³ and weight in US tons and tonnes, with an optional cost.',
      h1: 'Asphalt calculator',
      intro: 'Enter the length and width of the area to pave, or its area, then the compacted thickness. Asphalt is sold by weight, so the result is in tons and tonnes.',
      inputs: [
        UNITS('length and width', 'thickness', {
          us: { length: 40, width: 12, area: 480, thickness: 3, density: 145, priceBasis: 'ton' },
          metric: { length: 12, width: 4, area: 48, thickness: 7.5, density: 2.32, priceBasis: 'tonne' },
        }),
        ...AREA_FIELDS(40, 12),
        f('thickness', 'number', { label: 'Compacted thickness (in or cm)', default: 3, exclusiveMin: 0, max: 30 }),
        f('density', 'number', { label: 'Density, typical for compacted hot mix (lb/ft³ or t/m³)', default: 145, exclusiveMin: 0, max: 200, crossCheck: true, advanced: true }),
        WASTE(5, 'Extra for edges and waste'),
        PRICE('Price of asphalt or paving (optional)'),
        f('priceBasis', 'select', { label: 'Price is per', default: 'ton', advanced: true, options: opts([['ton', 'US ton (2,000 lb)'], ['tonne', 'tonne (1,000 kg)'], ['ft2', 'square foot paved'], ['m2', 'square metre paved']]) }),
        currency(),
      ],
      output: {
        headline: { path: 'weight', format: 'qty', label: 'Asphalt to order' },
        stats: [
          { path: 'usTons', format: 'num2', label: 'Weight in US tons' }, { path: 'tonnes', format: 'num2', label: 'Weight in tonnes' },
          { path: 'lb', format: 'int', label: 'Weight in pounds' }, { path: 'volume', format: 'qty', label: 'Compacted volume' },
          { path: 'yd3', format: 'num2', label: 'Cubic yards (yd³)' }, { path: 'm3', format: 'num2', label: 'Cubic metres (m³)' },
          { path: 'ft3', format: 'num1', label: 'Cubic feet (ft³)' }, { path: 'area', format: 'qty', label: 'Area paved' },
          { path: 'density', format: 'num3', label: 'Density used (t/m³)' }, { path: 'cost', format: 'money', label: 'Cost' },
        ],
        table: { path: 'thicknesses', columns: [{ path: 'thickness', label: 'Thickness', format: 'qty' }, { path: 'yd3', label: 'yd³', format: 'num2' }, { path: 'm3', label: 'm³', format: 'num2' }, { path: 'usTons', label: 'US tons', format: 'num2' }, { path: 'tonnes', label: 'Tonnes', format: 'num2' }] },
      },
      answer: 'A 40 x 12 ft driveway paved 3 in thick holds 120 ft³ of compacted asphalt, or 126 ft³ (4.67 yd³, 3.57 m³) with 5% extra. At a typical 145 lb/ft³ (about 2.32 t/m³) for compacted hot mix asphalt it weighs 18,270 lb: 9.14 US tons or 8.29 tonnes. At 2 in thick the same driveway takes 6.09 US tons.',
      method: [
        'Volume = length x width (or the area) x compacted thickness x (1 + extra %). The 5% default allows for edges, uneven ground and spreading losses; it is a convention, not a measured figure.',
        'Weight = volume x density. 145 lb/ft³ (about 2.32 t/m³) is a typical density of compacted hot mix asphalt; enter the figure on your supplier\'s mix sheet when you have it, in lb/ft³ with US units (up to 200) or in t/m³ with metric units (up to 5).',
        'A price per ton or tonne applies to the weight; a price per square foot or square metre applies to the paved area, without the extra.',
        '1 US ton = 2,000 lb = 0.9072 tonnes; 1 yd³ = 27 ft³ = 0.7646 m³; 1 ft = 0.3048 m and 1 in = 2.54 cm exactly.',
      ],
      limits: [
        'The density is a typical value for compacted hot mix: mixes, aggregates and compaction differ, so the supplier\'s figure is better. Loose mix in the truck takes more room than the finished layer.',
        'This is a quantity estimate only: the gravel base, drainage, edging and the thickness a driveway needs for its traffic are for a paving contractor. Plants often have a minimum order.',
      ],
      examples: [
        { id: 'driveway', title: 'A 40 x 12 ft driveway, 3 in thick', input: { unit: 'us', areaMode: 'dims', length: 40, width: 12, thickness: 3, density: 145, wastePct: 5 } },
        { id: 'metric', title: 'A 12 x 4 m drive, 7.5 cm thick, at 90 a tonne', input: { unit: 'metric', areaMode: 'dims', length: 12, width: 4, thickness: 7.5, density: 2.32, wastePct: 5, price: 90, priceBasis: 'tonne' } },
        { id: 'overlay', title: 'A 1,000 ft² overlay, 2 in thick, quoted at 3.50 a ft²', input: { unit: 'us', areaMode: 'area', area: 1000, thickness: 2, density: 145, wastePct: 5, price: 3.5, priceBasis: 'ft2' } },
      ],
      related: ['gravel-calculator', 'concrete-calculator', 'paver-calculator', 'square-footage-calculator'],
    }),
    base({
      id: 'HO002', slug: 'pool-volume-calculator', fn: 'hoPoolVolume',
      name: 'Pool Volume Calculator', line: 'Gallons and litres of water in a swimming pool',
      title: 'Pool Volume Calculator: Gallons, Litres and m³ | LIVDAR',
      description: 'Work out how much water a rectangular, round, oval or kidney pool holds from its size and shallow and deep end depths, in US gallons, litres, m³ and imperial gallons.',
      h1: 'Pool volume calculator',
      intro: 'Pick the shape of the pool, enter its length and width (the diameter for a round pool) and the water depth at the shallow and the deep end.',
      inputs: [
        f('unit', 'select', {
          label: 'Units', default: 'us', options: opts([['us', 'US: feet'], ['metric', 'Metric: metres']]),
          presets: { us: { length: 32, width: 16, shallow: 3.5, deep: 8 }, metric: { length: 8, width: 4, shallow: 1.2, deep: 1.8 } },
        }),
        f('shape', 'select', { label: 'Shape', default: 'rect', options: opts([['rect', 'Rectangle'], ['round', 'Round (enter the diameter as the width)'], ['oval', 'Oval (ellipse)'], ['kidney', 'Kidney or free form (approximation)']]) }),
        f('length', 'number', { label: 'Length (ft or m)', default: 32, exclusiveMin: 0, max: 200 }),
        f('width', 'number', { label: 'Width, or the diameter of a round pool (ft or m)', default: 16, exclusiveMin: 0, max: 200 }),
        f('shallow', 'number', { label: 'Water depth at the shallow end (ft or m)', default: 3.5, exclusiveMin: 0, max: 15 }),
        f('deep', 'number', { label: 'Water depth at the deep end (ft or m)', default: 8, exclusiveMin: 0, max: 15 }),
      ],
      output: {
        headline: { path: 'volume', format: 'qty', label: 'Water in the pool' },
        stats: [
          { path: 'usGal', format: 'int', label: 'US gallons' }, { path: 'litres', format: 'int', label: 'Litres' },
          { path: 'm3', format: 'num2', label: 'Cubic metres (m³)' }, { path: 'impGal', format: 'int', label: 'Imperial gallons' },
          { path: 'ft3', format: 'num1', label: 'Cubic feet (ft³)' }, { path: 'surface', format: 'qty', label: 'Water surface' },
          { path: 'avgDepth', format: 'qty', label: 'Average depth' },
        ],
        table: { path: 'layers', columns: [{ path: 'layer', label: 'Layer of water', format: 'qty' }, { path: 'usGal', label: 'US gallons', format: 'int' }, { path: 'litres', label: 'Litres', format: 'int' }, { path: 'm3', label: 'm³', format: 'num2' }, { path: 'impGal', label: 'Imperial gallons', format: 'int' }] },
      },
      answer: 'A 32 x 16 ft rectangular pool 3.5 ft deep at the shallow end and 8 ft at the deep end has an average depth of 5.75 ft, so it holds 32 x 16 x 5.75 = 2,944 ft³: about 22,023 US gallons, 83,365 litres (83.36 m³) or 18,338 imperial gallons. Every 6 in of water in it is about 1,915 US gallons.',
      method: [
        'Volume = water surface x average depth. Average depth = (shallow end + deep end) / 2, which holds for a floor that slopes evenly.',
        'Water surface: rectangle = length x width; round = π / 4 x diameter²; oval (an ellipse) = π / 4 x length x width; kidney = 0.75 x length x widest width. The kidney factor is a convention for an approximation, a little below the 0.785 of an ellipse because of the inward curve.',
        'The table gives the water in one layer of 1, 3, 6 and 12 in (1, 5, 10 and 20 cm in metric): what a top up or lowering the level by that much moves.',
        '1 ft³ = 28.3168 litres = 7.4805 US gallons; 1 US gallon = 3.785411784 litres; 1 imperial gallon = 4.54609 litres.',
      ],
      limits: [
        'A floor with a steep drop, a hopper or a step area holds less than an even slope: for such a pool, split it into parts and add them up. Kidney and free form pools are an approximation.',
        'Use water depths, not wall heights. Chemical doses depend on the product: follow the label with the volume shown here.',
      ],
      examples: [
        { id: 'rect', title: 'A 32 x 16 ft pool, 3.5 to 8 ft deep', input: { unit: 'us', shape: 'rect', length: 32, width: 16, shallow: 3.5, deep: 8 } },
        { id: 'round', title: 'A 24 ft round above ground pool, 4 ft of water', input: { unit: 'us', shape: 'round', length: 24, width: 24, shallow: 4, deep: 4 } },
        { id: 'kidney', title: 'A 9 x 4.5 m kidney pool, 1.1 to 1.9 m deep', input: { unit: 'metric', shape: 'kidney', length: 9, width: 4.5, shallow: 1.1, deep: 1.9 } },
      ],
      related: ['tank-volume-calculator', 'liters-to-gallons', 'cubic-meter-calculator', 'square-footage-calculator'],
    }),
    base({
      id: 'HO003', slug: 'deck-calculator', fn: 'hoDeck',
      name: 'Deck Calculator', line: 'Deck boards, joists and screws for a deck',
      title: 'Deck Calculator: Boards, Joists and Screws Needed | LIVDAR',
      description: 'Work out the deck boards, linear feet or metres of decking, joists and screws for a rectangular deck from its size, board width, gap, board length and joist spacing.',
      h1: 'Deck calculator',
      intro: 'Enter the length of the deck along the boards and its width across them, the board width and gap, the stock board length and the joist spacing.',
      terms: { '8ft': '8 ft', '10ft': '10 ft', '12ft': '12 ft', '16ft': '16 ft', '2.4m': '2.4 m', '3.0m': '3.0 m', '3.6m': '3.6 m', '4.8m': '4.8 m' },
      inputs: [
        UNITS('deck size', 'boards and spacing', {
          us: { length: 16, width: 12, boardWidth: 5.5, gap: 0.125, boardLength: '16ft', joistSpacing: 16, priceBasis: 'board' },
          metric: { length: 4.8, width: 3.6, boardWidth: 14, gap: 0.5, boardLength: '4.8m', joistSpacing: 40, priceBasis: 'board' },
        }),
        f('length', 'number', { label: 'Deck length, along the boards (ft or m)', default: 16, exclusiveMin: 0, max: 200 }),
        f('width', 'number', { label: 'Deck width, across the boards; the joists run this way (ft or m)', default: 12, exclusiveMin: 0, max: 200 }),
        f('boardWidth', 'number', { label: 'Board width, actual (in or cm): 5.5 in for a nominal 6 in board', default: 5.5, min: 1, max: 30 }),
        f('gap', 'number', { label: 'Gap between boards (in or cm)', default: 0.125, min: 0, max: 2 }),
        f('boardLength', 'select', { label: 'Board length', default: '16ft', options: opts([['8ft', '8 ft'], ['10ft', '10 ft'], ['12ft', '12 ft'], ['16ft', '16 ft'], ['2.4m', '2.4 m'], ['3.0m', '3.0 m'], ['3.6m', '3.6 m'], ['4.8m', '4.8 m']]) }),
        f('joistSpacing', 'number', { label: 'Joist spacing, centre to centre (in or cm): 16 in or 40 cm is typical', default: 16, min: 6, max: 60 }),
        WASTE(10, 'Extra for cuts and defects'),
        PRICE('Price of decking (optional)'),
        f('priceBasis', 'select', { label: 'Price is per', default: 'board', advanced: true, options: opts([['board', 'board'], ['ft', 'linear foot'], ['m', 'linear metre']]) }),
        currency(),
      ],
      output: {
        headline: { path: 'boards', format: 'int', label: 'Deck boards to buy' },
        stats: [
          { path: 'linear', format: 'qty', label: 'Length of boards bought' }, { path: 'area', format: 'qty', label: 'Deck area' },
          { path: 'rows', format: 'int', label: 'Rows of boards' }, { path: 'perRow', format: 'int', label: 'Boards per row' },
          { path: 'joists', format: 'int', label: 'Joists' }, { path: 'joistLength', format: 'qty', label: 'Length of each joist' },
          { path: 'joistTotal', format: 'qty', label: 'Joists, total length' }, { path: 'screws', format: 'int', label: 'Deck screws' },
          { path: 'net', format: 'qty', label: 'Board length laid, without the extra' }, { path: 'cost', format: 'money', label: 'Cost' },
        ],
        table: { path: 'lengths', columns: [{ path: 'board', label: 'Board length', format: 'term' }, { path: 'perRow', label: 'Boards per row', format: 'int' }, { path: 'boards', label: 'Boards to buy', format: 'int' }, { path: 'linear', label: 'Length bought', format: 'qty' }, { path: 'offcut', label: 'Offcut per row (%)', format: 'num1' }] },
      },
      answer: 'A 16 x 12 ft deck with 5.5 in boards and 1/8 in gaps needs 26 rows across the 12 ft width. With 16 ft boards that is one board a row, 26 boards, or 29 with 10% extra for cuts and defects (464 linear ft). Joists at 16 in centres along the 16 ft length: 13 joists of 12 ft. At 2 screws per board at each joist, about 676 screws.',
      method: [
        'Rows = (deck width + gap) / (board width + gap), rounded up; the last row may be ripped to width. Boards per row = deck length / board length, rounded up, so each row is cut from whole boards.',
        'Boards to buy = rows x boards per row x (1 + extra %), rounded up. The 10% default allows for cuts and defects; it is a convention, not a measured figure.',
        'Joists = deck length / joist spacing, rounded up, plus one, each as long as the deck width. Screws = rows x joists x 2, the common convention of two screws per board at every joist.',
        'The table compares the stock board lengths: a length that divides the deck evenly leaves the least offcut.',
      ],
      limits: [
        'This is a material estimate, not a structural design: joist and beam sizes, spans, posts, footings, ledger fixing and railings follow span tables and the local building code, and a deck usually needs a permit.',
        'Rim joists, blocking, beams, posts, stair stringers and fascia are not counted. Composite boards often need hidden fasteners and the gap the maker sets.',
      ],
      examples: [
        { id: 'deck', title: 'A 16 x 12 ft deck, 5.5 in boards, 16 ft lengths', input: { unit: 'us', length: 16, width: 12, boardWidth: 5.5, gap: 0.125, boardLength: '16ft', joistSpacing: 16, wastePct: 10 } },
        { id: 'metric', title: 'A 4.8 x 3.6 m deck, 14 cm boards, 4.8 m lengths at 12 each', input: { unit: 'metric', length: 4.8, width: 3.6, boardWidth: 14, gap: 0.5, boardLength: '4.8m', joistSpacing: 40, wastePct: 10, price: 12, priceBasis: 'board' } },
        { id: 'long', title: 'A 20 x 14 ft deck with 12 ft boards at 2.50 a foot', input: { unit: 'us', length: 20, width: 14, boardWidth: 5.5, gap: 0.25, boardLength: '12ft', joistSpacing: 16, wastePct: 10, price: 2.5, priceBasis: 'ft' } },
      ],
      related: ['stair-calculator', 'concrete-calculator', 'fence-calculator', 'square-footage-calculator'],
    }),
    base({
      id: 'HO004', slug: 'paver-calculator', fn: 'hoPaver',
      name: 'Paver Calculator', line: 'Pavers, gravel base and sand for a patio or path',
      title: 'Paver Calculator: Pavers, Base Gravel and Sand | LIVDAR',
      description: 'Work out how many pavers a patio, path or driveway needs from its area, the paver size and joint width, with the gravel base and the sand bedding to order.',
      h1: 'Paver calculator',
      intro: 'Enter the length and width of the area, or its area, then the paver size and the joint between pavers. Add the depth of the gravel base and the sand bed if you lay them.',
      inputs: [
        UNITS('length and width', 'pavers and layers', {
          us: { length: 12, width: 10, area: 120, paverLength: 8, paverWidth: 4, joint: 0.125, baseDepth: 4, sandDepth: 1, priceBasis: 'paver' },
          metric: { length: 4, width: 3, area: 12, paverLength: 20, paverWidth: 10, joint: 0.3, baseDepth: 10, sandDepth: 2.5, priceBasis: 'paver' },
        }),
        ...AREA_FIELDS(12, 10),
        f('paverLength', 'number', { label: 'Paver length (in or cm)', default: 8, min: 1, max: 120, crossCheck: true }),
        f('paverWidth', 'number', { label: 'Paver width (in or cm)', default: 4, min: 1, max: 120, crossCheck: true }),
        f('joint', 'number', { label: 'Joint width (in or cm)', default: 0.125, min: 0, max: 2 }),
        WASTE(10, 'Extra for cuts, breakage and compaction (pavers, base and sand)'),
        f('baseDepth', 'number', { label: 'Gravel base depth, 0 for none (in or cm)', default: 4, min: 0, max: 24 }),
        f('sandDepth', 'number', { label: 'Sand bed depth, 0 for none (in or cm): 1 in or 2.5 cm is typical', default: 1, min: 0, max: 6 }),
        PRICE('Price of pavers (optional)'),
        f('priceBasis', 'select', { label: 'Price is per', default: 'paver', advanced: true, options: opts([['paver', 'paver'], ['ft2', 'square foot'], ['m2', 'square metre']]) }),
        currency(),
      ],
      output: {
        headline: { path: 'pavers', format: 'int', label: 'Pavers to buy' },
        stats: [
          { path: 'area', format: 'qty', label: 'Area paved' }, { path: 'perArea', format: 'num2', label: 'Pavers per ft² or m²' },
          { path: 'base', format: 'qty', label: 'Gravel base' }, { path: 'baseWeight', format: 'qty', label: 'Base weight (crushed stone)' },
          { path: 'sand', format: 'qty', label: 'Bedding sand' }, { path: 'sandWeight', format: 'qty', label: 'Sand weight' },
          { path: 'cost', format: 'money', label: 'Cost of pavers' },
        ],
        table: { path: 'sizes', columns: [{ path: 'size', label: 'Paver size', format: 'text' }, { path: 'perArea', label: 'Per ft² or m²', format: 'num2' }, { path: 'pavers', label: 'Pavers for this area', format: 'int' }] },
      },
      answer: 'A 12 x 10 ft patio (120 ft²) laid with 4 x 8 in pavers and 1/8 in joints takes about 4.3 pavers per ft²: 568 pavers with 10% extra for cuts and breakage. A 4 in gravel base is 1.63 yd³, about 2.2 US tons of crushed stone, and a 1 in sand bed 0.41 yd³, about 0.53 US tons, both with the same 10% extra.',
      method: [
        'Pavers = area x (1 + extra %) / ((paver length + joint) x (paver width + joint)), rounded up. The 10% default covers cuts and breakage in a straight pattern; herringbone and curved edges often need 15%. It is a convention, not a measured figure.',
        'Base and sand = area x layer depth x (1 + extra %); the extra stands in for compaction. Weights use typical loose, dry densities: crushed stone 1.6 and sand 1.55 tonnes per m³.',
        'A price per square foot or square metre applies to the area with the extra.',
        '1 yd³ = 27 ft³ = 0.7646 m³; 1 US ton = 2,000 lb = 0.9072 tonnes; 1 ft = 0.3048 m and 1 in = 2.54 cm exactly.',
      ],
      limits: [
        'Paver sizes are often nominal: use the actual size printed on the pallet, and the coverage per pallet when the maker gives it.',
        'The base depth a patio or driveway needs depends on the soil, frost and traffic: follow the paver maker\'s guide. Edging, geotextile and joint sand are not counted.',
      ],
      examples: [
        { id: 'patio', title: 'A 12 x 10 ft patio, 4 x 8 in pavers, 4 in base, 1 in sand', input: { unit: 'us', areaMode: 'dims', length: 12, width: 10, paverLength: 8, paverWidth: 4, joint: 0.125, wastePct: 10, baseDepth: 4, sandDepth: 1 } },
        { id: 'metric', title: 'A 4 x 3 m terrace, 20 x 10 cm pavers at 25 a m²', input: { unit: 'metric', areaMode: 'dims', length: 4, width: 3, paverLength: 20, paverWidth: 10, joint: 0.3, wastePct: 10, baseDepth: 10, sandDepth: 3, price: 25, priceBasis: 'm2' } },
        { id: 'slabs', title: '200 ft² of 12 x 12 in slabs on sand only, at 3.20 a slab', input: { unit: 'us', areaMode: 'area', area: 200, paverLength: 12, paverWidth: 12, joint: 0.25, wastePct: 5, baseDepth: 0, sandDepth: 1, price: 3.2, priceBasis: 'paver' } },
      ],
      related: ['gravel-calculator', 'concrete-calculator', 'tile-calculator', 'square-footage-calculator'],
    }),
    base({
      id: 'HO005', slug: 'fence-calculator', fn: 'hoFence',
      name: 'Fence Calculator', line: 'Posts, rails, pickets or panels and concrete for a fence',
      title: 'Fence Calculator: Posts, Rails, Pickets and Concrete | LIVDAR',
      description: 'Work out the posts, rails and pickets, or the panels, for a fence with gates, and the bags of concrete to set the posts, from the fence length and post spacing.',
      h1: 'Fence calculator',
      intro: 'Enter the length of the fence line, the gates in it and how the fence is built: pickets on rails between posts, or ready made panels. Then the size of the post holes.',
      inputs: [
        UNITS('lengths', 'pickets and holes', {
          us: { fenceLength: 100, postSpacing: 8, panelWidth: 8, gateWidth: 4, picketWidth: 3.5, picketGap: 2.5, holeDiameter: 10, holeDepth: 30 },
          metric: { fenceLength: 30, postSpacing: 2.4, panelWidth: 1.8, gateWidth: 1.2, picketWidth: 9, picketGap: 6, holeDiameter: 25, holeDepth: 75 },
        }),
        f('fenceLength', 'number', { label: 'Fence length, gates included (ft or m)', default: 100, exclusiveMin: 0, max: 10000 }),
        f('style', 'select', { label: 'Fence type', default: 'pickets', options: opts([['pickets', 'Pickets on rails'], ['panels', 'Ready made panels']]) }),
        f('postSpacing', 'number', { label: 'Pickets: post spacing (ft or m): 8 ft or 2.4 m is typical', default: 8, min: 1, max: 10 }),
        f('panelWidth', 'number', { label: 'Panels: panel width (ft or m)', default: 8, min: 1, max: 10 }),
        f('gates', 'integer', { label: 'Number of gates', default: 1, min: 0, max: 20 }),
        f('gateWidth', 'number', { label: 'Width of each gate (ft or m)', default: 4, min: 0, max: 20, crossCheck: true }),
        f('railsPerSection', 'integer', { label: 'Pickets: rails per section', default: 2, min: 1, max: 5 }),
        f('picketWidth', 'number', { label: 'Pickets: picket width (in or cm)', default: 3.5, min: 1, max: 24 }),
        f('picketGap', 'number', { label: 'Pickets: gap between pickets (in or cm)', default: 2.5, min: 0, max: 12 }),
        f('holeDiameter', 'number', { label: 'Post hole diameter (in or cm)', default: 10, min: 4, max: 36 }),
        f('holeDepth', 'number', { label: 'Post hole depth (in or cm)', default: 30, min: 6, max: 120 }),
        WASTE(5, 'Extra pickets for cuts and defects'),
      ],
      output: {
        headline: { path: 'posts', format: 'int', label: 'Posts' },
        stats: [
          { path: 'sections', format: 'int', label: 'Sections between posts' }, { path: 'panels', format: 'int', label: 'Panels' },
          { path: 'rails', format: 'int', label: 'Rails (one per section per row)' }, { path: 'railLength', format: 'qty', label: 'Rails, total length' },
          { path: 'pickets', format: 'int', label: 'Pickets' }, { path: 'run', format: 'qty', label: 'Fence without the gates' },
          { path: 'concrete', format: 'qty', label: 'Concrete for the posts' }, { path: 'perPost80', format: 'num2', label: '80 lb bags per post' }, { path: 'perPost25', format: 'num2', label: '25 kg bags per post' },
          { path: 'bags80', format: 'int', label: '80 lb bags (about 0.60 ft³ each)' }, { path: 'bags25', format: 'int', label: '25 kg bags (about 12 litres each)' },
        ],
        table: { path: 'spacings', columns: [{ path: 'spacing', label: 'Post spacing or panel', format: 'qty' }, { path: 'sections', label: 'Sections', format: 'int' }, { path: 'posts', label: 'Posts', format: 'int' }, { path: 'bags80', label: '80 lb bags', format: 'int' }, { path: 'bags25', label: '25 kg bags', format: 'int' }] },
      },
      answer: 'A 100 ft fence with one 4 ft gate leaves 96 ft of fence: at 8 ft post spacing that is 12 sections and 14 posts, 13 along the line and 1 more for the gate. With 2 rails a section it takes 24 rails, and 3.5 in pickets with 2.5 in gaps need 193 pickets, 203 with 5% extra. Holes 10 in across and 30 in deep hold 1.36 ft³ each: 19.09 ft³ for 14 posts, or 32 bags of 80 lb.',
      method: [
        'Fence without the gates = fence length minus gates x gate width. Sections = that length / post spacing (or panel width), rounded up. Posts = sections + 1 + one per gate, for a straight line.',
        'Rails = sections x rails per section, each as long as the post spacing. Pickets = (length + gap) / (picket width + gap), rounded up, then x (1 + extra %); gates are left out, as they are usually bought or built whole.',
        'Concrete per post = π / 4 x hole diameter² x hole depth, the whole hole without subtracting the post. Bags use typical yields: about 0.60 ft³ for an 80 lb bag and about 0.012 m³ (12 litres) for a 25 kg bag. For other shapes or an exact volume, use the concrete calculator.',
        '1 ft = 0.3048 m and 1 in = 2.54 cm exactly; 1 ft³ = 28.3168 litres.',
      ],
      limits: [
        'Every corner and every end of a separate run needs its own post: for an L or U shaped fence, enter each straight side separately and add the results, or add one post per corner.',
        'Hole size, post depth and footing follow the fence height, the soil, frost depth and local rules, which can also cover fence height and boundaries; check them before you dig. Bag yields are typical: check the bag.',
      ],
      examples: [
        { id: 'picket', title: 'A 100 ft picket fence with one 4 ft gate', input: { unit: 'us', fenceLength: 100, style: 'pickets', postSpacing: 8, gates: 1, gateWidth: 4, railsPerSection: 2, picketWidth: 3.5, picketGap: 2.5, holeDiameter: 10, holeDepth: 30, wastePct: 5 } },
        { id: 'panels', title: 'A 150 ft privacy fence of 8 ft panels, two 4 ft gates', input: { unit: 'us', fenceLength: 150, style: 'panels', panelWidth: 8, gates: 2, gateWidth: 4, holeDiameter: 12, holeDepth: 36 } },
        { id: 'metric', title: 'A 30 m garden fence of 1.8 m panels with a 1.2 m gate', input: { unit: 'metric', fenceLength: 30, style: 'panels', panelWidth: 1.8, gates: 1, gateWidth: 1.2, holeDiameter: 25, holeDepth: 75 } },
      ],
      related: ['concrete-calculator', 'deck-calculator', 'gravel-calculator', 'square-footage-calculator'],
    }),
    base({
      id: 'HO006', slug: 'sod-calculator', fn: 'hoSod',
      name: 'Sod Calculator', line: 'Rolls and pallets of sod or turf for a new lawn',
      title: 'Sod Calculator: Rolls and Pallets of Sod or Turf | LIVDAR',
      description: 'Work out how many rolls and pallets of sod or turf a new lawn needs from its size, with typical US and UK or European roll and pallet sizes and an optional cost.',
      h1: 'Sod calculator',
      intro: 'Enter the length and width of the lawn, or its area, then the roll size your grower sells. US rolls are often 2 x 5 ft; in the UK and Europe, 1 m² rolls are common.',
      inputs: [
        f('unit', 'select', {
          label: 'Units', default: 'us', options: opts([['us', 'US: feet and ft²'], ['metric', 'Metric: metres and m²']]),
          presets: {
            us: { length: 30, width: 20, area: 600, roll: 'us10', rollArea: 10, palletArea: 450, priceBasis: 'roll' },
            metric: { length: 8, width: 5, area: 40, roll: 'eu1', rollArea: 1, palletArea: 50, priceBasis: 'roll' },
          },
        }),
        ...AREA_FIELDS(30, 20),
        f('roll', 'select', { label: 'Roll and pallet size', default: 'us10', options: opts([['us10', 'US typical: 2 x 5 ft roll (10 ft²), pallet about 450 ft²'], ['eu1', 'UK or Europe typical: 1 m² roll, pallet about 50 m²'], ['custom', 'My grower\'s sizes (enter below)']]) }),
        f('rollArea', 'number', { label: 'Own sizes: area of one roll (ft² or m²)', default: 10, min: 0.1, max: 100 }),
        f('palletArea', 'number', { label: 'Own sizes: area on one pallet (ft² or m²)', default: 450, min: 1, max: 5000 }),
        WASTE(5, 'Extra for cuts and edges'),
        PRICE('Price of sod (optional)'),
        f('priceBasis', 'select', { label: 'Price is per', default: 'roll', advanced: true, options: opts([['roll', 'roll'], ['pallet', 'pallet'], ['ft2', 'square foot'], ['m2', 'square metre']]) }),
        currency(),
      ],
      output: {
        headline: { path: 'rolls', format: 'int', label: 'Rolls of sod' },
        stats: [
          { path: 'order', format: 'qty', label: 'Area to order, with the extra' }, { path: 'area', format: 'qty', label: 'Lawn area' },
          { path: 'pallets', format: 'num2', label: 'Pallets' }, { path: 'fullPallets', format: 'int', label: 'Whole pallets' },
          { path: 'rollSize', format: 'qty', label: 'Area of one roll' }, { path: 'palletSize', format: 'qty', label: 'Area on one pallet' },
          { path: 'cost', format: 'money', label: 'Cost' },
        ],
        table: { path: 'waste', columns: [{ path: 'pct', label: 'Extra', format: 'pctInt' }, { path: 'order', label: 'Area to order', format: 'qty' }, { path: 'rolls', label: 'Rolls', format: 'int' }, { path: 'pallets', label: 'Pallets', format: 'num2' }] },
      },
      answer: 'A 30 x 20 ft lawn is 600 ft²; with 5% extra for cuts and edges, order 630 ft²: 63 rolls of the typical US size of 2 x 5 ft (10 ft²), or 1.4 pallets of about 450 ft². In the UK and Europe, where 1 m² rolls are common, 50 m² of lawn with 5% extra takes 53 rolls.',
      method: [
        'Area to order = length x width (or the area) x (1 + extra %). The 5% default covers cuts along edges and beds; curved or narrow lawns often need 10%. It is a convention, not a measured figure.',
        'Rolls = area to order / area of one roll, rounded up. Pallets = area to order / area on one pallet; a price per pallet is charged on whole pallets.',
        'Typical sizes used here: a US roll of 2 x 5 ft (10 ft²) and a pallet of about 450 ft²; a UK or European roll of 1 m² and a pallet of about 50 m² (often 40 to 60 m²). Pick your grower\'s own sizes when they differ.',
        '1 ft² = 0.0929 m²; 1 m² = 10.764 ft².',
      ],
      limits: [
        'Roll and pallet sizes differ between growers and grass types: check them before you order, and enter them as your own sizes.',
        'Sod is perishable: lay it the day it arrives. Soil preparation, topsoil and fertiliser are not counted.',
      ],
      examples: [
        { id: 'lawn', title: 'A 30 x 20 ft lawn, US rolls', input: { unit: 'us', areaMode: 'dims', length: 30, width: 20, roll: 'us10', wastePct: 5 } },
        { id: 'metric', title: '50 m² of turf in 1 m² rolls at 4 a roll', input: { unit: 'metric', areaMode: 'area', area: 50, roll: 'eu1', wastePct: 5, price: 4, priceBasis: 'roll' } },
        { id: 'custom', title: '1,500 ft² with 16 ft² rolls, 500 ft² pallets, at 0.45 a ft²', input: { unit: 'us', areaMode: 'area', area: 1500, roll: 'custom', rollArea: 16, palletArea: 500, wastePct: 5, price: 0.45, priceBasis: 'ft2' } },
      ],
      related: ['mulch-calculator', 'gravel-calculator', 'paver-calculator', 'square-footage-calculator'],
    }),
    base({
      batch: 20, researchDecision: 'DISCOVERY_2026_12_18_E_COMPETITOR_PAGES', category: 'relocation',
      id: 'HO007', slug: 'square-feet-to-acres', fn: 'hoLandArea',
      name: 'Square Feet to Acres', line: 'Lot sizes in square feet, acres, m² and hectares',
      title: 'Square Feet to Acres Converter (and Acres to Sq Ft) | LIVDAR',
      description: 'Convert square feet to acres and acres to square feet, with square metres, hectares and square yards. Read the lot size of a house or a plot for sale.',
      h1: 'Square feet to acres converter',
      intro: 'Enter the area of a lot or a plot as the listing gives it, pick its unit and the unit you want. US listings give lots in square feet or acres; elsewhere they are in square metres or hectares.',
      inputs: [
        f('value', 'number', { label: 'Area', default: 10000, min: 0, max: 1e9 }),
        f('from', 'select', {
          label: 'From', default: 'ft2', options: LAND_OPTIONS,
          presets: {
            ft2: { value: 10000, to: 'acre' }, acre: { value: 0.25, to: 'ft2' }, m2: { value: 1000, to: 'acre' }, ha: { value: 1, to: 'acre' },
            yd2: { value: 4840, to: 'acre' }, km2: { value: 1, to: 'acre' }, mi2: { value: 1, to: 'acre' },
          },
        }),
        f('to', 'select', { label: 'To', default: 'acre', options: LAND_OPTIONS }),
      ],
      output: {
        headline: { path: 'headline', format: 'qty', label: 'Converted' },
        stats: [...LAND_STATS(['acre', 'ft2', 'm2', 'ha', 'yd2']), ...LAND_SIDE],
        table: {
          path: 'lots',
          columns: [
            { path: 'acres', label: 'Acres', format: 'num3' }, { path: 'ft2', label: 'Square feet', format: 'int' },
            { path: 'yd2', label: 'Square yards', format: 'int' }, { path: 'm2', label: 'Square metres', format: 'num1' },
            { path: 'ha', label: 'Hectares', format: 'num3' },
          ],
        },
      },
      answer: 'An acre is exactly 43,560 square feet, so divide square feet by 43,560 to get acres: a 10,000 sq ft lot is 0.2296 acres, or 929.03 m², about the size of a square 100 ft on each side. A quarter acre is 10,890 sq ft, a half acre 21,780 sq ft and one acre 43,560 sq ft (4,046.86 m², 4,840 sq yd). To turn acres into square feet multiply by 43,560.',
      method: [
        'acres = square feet / 43,560; square feet = acres x 43,560; square yards = square feet / 9.',
        'm² = square feet x 0.09290304 (1 ft = 0.3048 m exactly), so 1 acre = 4,046.8564224 m²; hectares = m² / 10,000; 1 square mile = 640 acres.',
        'The side of a square plot is the square root of the area, given only to picture the size.',
        'Factors are exact by definition, as listed by NIST; the result is rounded for display only.',
      ],
      limits: [
        'The area converted is the one you enter: a listing may give the lot size rounded or measured on another basis, and only a survey or the deed fixes the boundaries. The house floor area is a different figure from the lot size.',
        'Feet here are international feet. The older US survey foot, retired by the US for new work, is longer by about 2 parts in a million, so an area differs by about 4 parts in a million: under 0.2 sq ft on an acre, negligible here.',
      ],
      examples: [
        { id: 'lot', title: 'A 10,000 sq ft lot in acres', input: { value: 10000, from: 'ft2', to: 'acre' } },
        { id: 'quarter', title: 'A quarter acre in square feet', input: { value: 0.25, from: 'acre', to: 'ft2' } },
        { id: 'half', title: 'A half acre in square metres', input: { value: 0.5, from: 'acre', to: 'm2' } },
      ],
      related: ['square-feet-to-square-meters', 'hectares-to-square-meters', 'square-footage-calculator', 'acres-to-hectares'],
    }),
    base({
      batch: 20, researchDecision: 'DISCOVERY_2026_12_18_E_COMPETITOR_PAGES', category: 'relocation',
      id: 'HO008', slug: 'acres-to-hectares', fn: 'hoLandArea',
      name: 'Acres to Hectares', line: 'Farm and land sizes in acres and hectares, both ways',
      title: 'Acres to Hectares Converter (and Hectares to Acres) | LIVDAR',
      description: 'Convert acres to hectares and hectares to acres for farm, ranch and land listings, with square metres, square kilometres and square miles.',
      h1: 'Acres to hectares converter',
      intro: 'Farms and land are listed in acres in the US, the UK and Australia, and in hectares in most other countries. Enter the size from the listing and pick its unit.',
      inputs: [
        f('value', 'number', { label: 'Land area', default: 10, min: 0, max: 1e9 }),
        f('from', 'select', {
          label: 'From', default: 'acre', options: LAND_OPTIONS,
          presets: {
            acre: { value: 10, to: 'ha' }, ha: { value: 10, to: 'acre' }, ft2: { value: 43560, to: 'ha' }, m2: { value: 10000, to: 'acre' },
            yd2: { value: 4840, to: 'ha' }, km2: { value: 1, to: 'acre' }, mi2: { value: 1, to: 'ha' },
          },
        }),
        f('to', 'select', { label: 'To', default: 'ha', options: LAND_OPTIONS }),
      ],
      output: {
        headline: { path: 'headline', format: 'qty', label: 'Converted' },
        stats: [...LAND_STATS(['ha', 'acre', 'm2', 'km2', 'mi2']), ...LAND_SIDE],
        table: {
          path: 'farms',
          columns: [
            { path: 'acres', label: 'Acres', format: 'int' }, { path: 'ha', label: 'Hectares', format: 'num2' },
            { path: 'm2', label: 'Square metres', format: 'int' },
          ],
        },
      },
      answer: 'One acre is exactly 0.40468564224 hectares, so multiply acres by 0.4047 to get hectares: a 10 acre plot is 4.05 ha (40,468.56 m²), and a 160 acre quarter section is 64.75 ha. To turn hectares into acres multiply by 2.4711: a 10 ha farm is 24.71 acres. A hectare is 10,000 m², a square 100 m by 100 m, and 640 acres make one square mile (258.999 ha).',
      method: [
        'hectares = acres x 0.40468564224; acres = hectares / 0.40468564224 = hectares x 2.4710538.',
        '1 acre = 43,560 square feet = 4,046.8564224 m² (1 ft = 0.3048 m exactly); 1 ha = 10,000 m²; 1 km² = 100 ha; 1 square mile = 640 acres = 258.9988 ha.',
        'The table lists common farm and land sizes; 160 acres is a quarter section and 640 acres a section of the US public land survey.',
        'Factors are exact by definition, as listed by NIST; the result is rounded for display only.',
      ],
      limits: [
        'The area converted is the one in the listing: land is often listed rounded, and the usable or farmed area can be smaller than the deeded area (roads, woods, water). Only a survey or the land register fixes it.',
        'Feet here are international feet. The older US survey foot, retired by the US for new work, is longer by about 2 parts in a million, so an area differs by about 4 parts in a million, which is negligible for land sizes. Old local units (the Spanish fanega, the German Morgen and others) vary by region and are not converted.',
      ],
      examples: [
        { id: 'plot', title: 'A 10 acre plot in hectares', input: { value: 10, from: 'acre', to: 'ha' } },
        { id: 'farm', title: 'A 50 ha farm in acres', input: { value: 50, from: 'ha', to: 'acre' } },
        { id: 'section', title: 'A 160 acre quarter section in hectares', input: { value: 160, from: 'acre', to: 'ha' } },
      ],
      related: ['square-feet-to-acres', 'hectares-to-square-meters', 'square-feet-to-square-meters'],
    }),
  ];
}

export const ART = {
  'asphalt-calculator': ['Paving a driveway with asphalt', 'a short driveway of fresh black asphalt, a small road roller, a rake and a wheelbarrow'],
  'pool-volume-calculator': ['Filling a backyard swimming pool', 'a rectangular swimming pool with blue water, a garden hose filling it, a ladder and a pool float'],
  'deck-calculator': ['Building a wooden deck', 'a wooden deck frame with joists, a stack of deck boards, a drill and a box of screws'],
  'paver-calculator': ['Laying a paver patio', 'a patio of rectangular pavers half laid on a sand bed, a rubber mallet, a pallet of pavers and a level'],
  'fence-calculator': ['Putting up a garden fence', 'a wooden picket fence with a gate, posts set in the ground, a post hole digger and a bag of concrete without labels'],
  'sod-calculator': ['Laying a new lawn of sod', 'rolls of green sod on a pallet, a partly laid lawn, a garden rake and a lawn roller'],
  'square-feet-to-acres': ['The lot size of a house for sale', 'a small house on a green lot marked out with stakes and string, a surveyor\'s measuring wheel and a for sale sign without text'],
  'acres-to-hectares': ['Farm land measured in acres and hectares', 'rolling farm fields in a patchwork of green and gold, a red barn, a wooden fence and a small tractor'],
};
