// Family home_materials: tool definitions (owned by its builder).
//
// Building materials for a new or newly fixed up home: concrete, gravel,
// mulch, roofing and stairs, in metric and US units. Ids use the HM prefix.
// No research figure is repeated here (this repository is public). HOLD until
// the owner approves them.

import { schemaField as f } from '../../core.js';
import { MONEY_MAX } from '../money-max.js';

const NIST = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };
const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const base = (t) => ({
  category: 'everyday', family: 'home', engineId: 'EVERYDAY', status: 'HOLD',
  researchDecision: 'DISCOVERY_2026_12_18_E_COMPETITOR_PAGES', riskClass: 'low', batch: 16,
  sourceIds: ['nistUnits'], sources: [NIST], cta: 'move', cta2: 'areas', ...t,
});
const UNITS = (big, small, presets) => f('unit', 'select', { label: 'Units', default: 'us', presets, options: opts([['us', `US: ${big} in feet, ${small} in inches`], ['metric', `Metric: ${big} in metres, ${small} in centimetres`]]) });
const WASTE = (def, label) => f('wastePct', 'number', { label, suffix: '%', default: def, min: 0, max: 50 });
const PRICE = (label) => f('price', 'number', { label, default: 0, min: 0, max: MONEY_MAX, advanced: true });
const AREA_FIELDS = [
  f('areaMode', 'select', { label: 'I know', default: 'dims', options: opts([['dims', 'Length and width'], ['area', 'The area']]) }),
  f('length', 'number', { label: 'Length (ft or m)', default: 12, exclusiveMin: 0, max: 10000 }),
  f('width', 'number', { label: 'Width (ft or m)', default: 10, exclusiveMin: 0, max: 10000 }),
  f('area', 'number', { label: 'Or the area (ft² or m²)', default: 120, exclusiveMin: 0, max: 1e6 }),
];

export function TOOLS(currency) {
  return [
    base({
      id: 'HM001', slug: 'concrete-calculator', fn: 'hmConcrete',
      name: 'Concrete Calculator', line: 'Cubic yards, m³ and bags of concrete',
      title: 'Concrete Calculator: Cubic Yards, m³ and Bags Needed | LIVDAR',
      description: 'Work out the concrete for a slab, footing, round column or tube in cubic yards, cubic feet and m³, and the bags of 40, 60, 80 lb or 25 kg premix to buy.',
      h1: 'Concrete calculator',
      intro: 'Pick the shape, enter its size and how many you pour. A post hole is a round column.',
      terms: { b80: '80 lb bag', b60: '60 lb bag', b40: '40 lb bag', b25: '25 kg bag' },
      inputs: [
        UNITS('lengths', 'thickness and diameters', {
          us: { length: 10, width: 10, thickness: 4, diameter: 12, height: 4, inner: 8, priceBasis: 'yd3' },
          metric: { length: 3, width: 3, thickness: 10, diameter: 30, height: 1.2, inner: 20, priceBasis: 'm3' },
        }),
        f('shape', 'select', { label: 'Shape', default: 'slab', options: opts([['slab', 'Slab, footing or wall (rectangle)'], ['column', 'Round column, post hole or tube form'], ['ring', 'Hollow tube (ring between two diameters)']]) }),
        f('length', 'number', { label: 'Rectangle: length (ft or m)', default: 10, exclusiveMin: 0, max: 1000 }),
        f('width', 'number', { label: 'Rectangle: width (ft or m)', default: 10, exclusiveMin: 0, max: 1000 }),
        f('thickness', 'number', { label: 'Rectangle: thickness or depth (in or cm)', default: 4, exclusiveMin: 0, max: 200 }),
        f('diameter', 'number', { label: 'Round: diameter (in or cm)', default: 12, exclusiveMin: 0, max: 200 }),
        f('height', 'number', { label: 'Round: height or hole depth (ft or m)', default: 4, exclusiveMin: 0, max: 100 }),
        f('inner', 'number', { label: 'Hollow tube: inner diameter, smaller than the diameter (in or cm)', default: 8, exclusiveMin: 0, max: 200, crossCheck: true }),
        f('quantity', 'integer', { label: 'How many', default: 1, min: 1, max: 10000 }),
        WASTE(10, 'Extra for spillage and waste'),
        PRICE('Price of concrete (optional)'),
        f('priceBasis', 'select', { label: 'Price is per', default: 'yd3', advanced: true, options: opts([['yd3', 'cubic yard (ready mix)'], ['m3', 'cubic metre (ready mix)'], ['b80', '80 lb bag'], ['b60', '60 lb bag'], ['b40', '40 lb bag'], ['b25', '25 kg bag']]) }),
        currency(),
      ],
      output: {
        headline: { path: 'order', format: 'qty', label: 'Concrete to order' },
        stats: [
          { path: 'yd3', format: 'num2', label: 'Cubic yards (yd³)' }, { path: 'm3', format: 'num2', label: 'Cubic metres (m³)' },
          { path: 'ft3', format: 'num1', label: 'Cubic feet (ft³)' }, { path: 'net', format: 'qty', label: 'Net volume, without the extra' },
          { path: 'bags80', format: 'int', label: '80 lb bags' }, { path: 'bags60', format: 'int', label: '60 lb bags' },
          { path: 'bags40', format: 'int', label: '40 lb bags' }, { path: 'bags25', format: 'int', label: '25 kg bags' },
          { path: 'cost', format: 'money', label: 'Cost' },
        ],
        table: { path: 'bags', columns: [{ path: 'bag', label: 'Premix bag', format: 'term' }, { path: 'yieldFt3', label: 'Yield (ft³)', format: 'num3' }, { path: 'yieldL', label: 'Yield (litres)', format: 'num1' }, { path: 'bags', label: 'Bags to buy', format: 'int' }] },
      },
      answer: 'A 10 x 10 ft slab 4 in thick holds 33.3 ft³ of concrete, or 1.23 cubic yards (0.94 m³). With 10% extra for spillage and an uneven base, order 1.36 yd³ (1.04 m³). In premix that is 62 bags of 80 lb (about 0.60 ft³ each), 82 bags of 60 lb or 123 bags of 40 lb; at about 0.012 m³ a bag, 87 bags of 25 kg.',
      method: [
        'Rectangle: volume = length x width x thickness. Round column or post hole: π x diameter² / 4 x height. Hollow tube: π x (outer diameter² minus inner diameter²) / 4 x height. Multiplied by how many you pour.',
        'Concrete to order = volume x (1 + extra %). A 5 to 10% extra is the usual rule of thumb; the default 10% is that convention, not a measured figure.',
        'Bags = volume to order / yield of one bag, rounded up. Typical yields printed on premix bags: 40 lb about 0.30 ft³, 60 lb about 0.45 ft³, 80 lb about 0.60 ft³, 25 kg about 0.012 m³ (12 litres).',
        '1 ft = 0.3048 m and 1 in = 2.54 cm exactly; 1 yd³ = 27 ft³ = 0.7646 m³.',
      ],
      limits: [
        'Bag yields are typical values: brands and mixes differ, so check the yield printed on the bag you buy.',
        'The result is a volume, not a mix design: strength, reinforcement, the base, frost depth and curing are for the product sheet or a builder. Ready mix suppliers often have a minimum load.',
      ],
      examples: [
        { id: 'slab', title: 'A 10 x 10 ft patio slab, 4 in thick', input: { unit: 'us', shape: 'slab', length: 10, width: 10, thickness: 4, quantity: 1, wastePct: 10 } },
        { id: 'metric', title: 'A 4 x 3 m base, 10 cm thick, ready mix at 120 a m³', input: { unit: 'metric', shape: 'slab', length: 4, width: 3, thickness: 10, quantity: 1, wastePct: 10, price: 120, priceBasis: 'm3' } },
        { id: 'posts', title: 'Six post holes 10 in across and 4 ft deep, 80 lb bags', input: { unit: 'us', shape: 'column', diameter: 10, height: 4, quantity: 6, wastePct: 10, price: 6.5, priceBasis: 'b80' } },
      ],
      related: ['gravel-calculator', 'square-footage-calculator', 'tile-calculator', 'stair-calculator'],
    }),
    base({
      id: 'HM002', slug: 'gravel-calculator', fn: 'hmGravel',
      name: 'Gravel Calculator', line: 'Gravel, stone, sand or soil by volume and weight',
      title: 'Gravel Calculator: Cubic Yards, m³, Tons and Tonnes | LIVDAR',
      description: 'Work out how much gravel, crushed stone, pea gravel, sand or topsoil you need for an area and depth, in yd³ and m³, and its weight in US tons and tonnes.',
      h1: 'Gravel calculator',
      intro: 'Enter the length and width of the area, or its area, then the depth and the material.',
      terms: { gravel: 'Gravel', crushed: 'Crushed stone', pea: 'Pea gravel', sand: 'Sand', topsoil: 'Topsoil' },
      inputs: [
        UNITS('length and width', 'depth', {
          us: { length: 12, width: 10, area: 120, depth: 3, priceBasis: 'ton' },
          metric: { length: 4, width: 3, area: 12, depth: 5, priceBasis: 'tonne' },
        }),
        ...AREA_FIELDS,
        f('depth', 'number', { label: 'Depth (in or cm)', default: 3, exclusiveMin: 0, max: 100 }),
        f('material', 'select', { label: 'Material (typical density)', default: 'gravel', options: opts([['gravel', 'Gravel, about 1.65 t/m³'], ['crushed', 'Crushed stone, about 1.6 t/m³'], ['pea', 'Pea gravel, about 1.5 t/m³'], ['sand', 'Sand, about 1.55 t/m³'], ['topsoil', 'Topsoil, about 1.25 t/m³']]) }),
        WASTE(10, 'Extra for compaction and spreading'),
        f('density', 'number', { label: 'Supplier\'s density (0 = typical)', suffix: 't/m³', default: 0, min: 0, max: 5, advanced: true }),
        PRICE('Price of the material (optional)'),
        f('priceBasis', 'select', { label: 'Price is per', default: 'ton', advanced: true, options: opts([['ton', 'US ton (2,000 lb)'], ['tonne', 'tonne (1,000 kg)'], ['yd3', 'cubic yard'], ['m3', 'cubic metre']]) }),
        currency(),
      ],
      output: {
        headline: { path: 'volume', format: 'qty', label: 'Material to order' },
        stats: [
          { path: 'yd3', format: 'num2', label: 'Cubic yards (yd³)' }, { path: 'm3', format: 'num2', label: 'Cubic metres (m³)' },
          { path: 'usTons', format: 'num2', label: 'Weight in US tons' }, { path: 'tonnes', format: 'num2', label: 'Weight in tonnes' },
          { path: 'ft3', format: 'num1', label: 'Cubic feet (ft³)' }, { path: 'area', format: 'qty', label: 'Area covered' },
          { path: 'cost', format: 'money', label: 'Cost' },
        ],
        table: { path: 'materials', columns: [{ path: 'material', label: 'Material', format: 'term' }, { path: 'density', label: 'Typical t/m³', format: 'num2' }, { path: 'lbYd3', label: 'Typical lb per yd³', format: 'int' }, { path: 'usTons', label: 'US tons for this volume', format: 'num2' }, { path: 'tonnes', label: 'Tonnes for this volume', format: 'num2' }] },
      },
      answer: 'Volume = area x depth. A 12 x 10 ft area 3 in deep needs 30 ft³ of gravel, or 33 ft³ (1.22 cubic yards, 0.93 m³) with 10% extra for compaction. At a typical 1.65 t/m³ for loose gravel that weighs about 1.54 tonnes, or 1.7 US tons. Sand, stone and soil weigh differently: ask the supplier for the density of their material.',
      method: [
        'Volume = length x width x depth (or area x depth) x (1 + extra %). The 10% default is a common allowance for compaction, settling and spreading, not a measured figure.',
        'Weight = volume x bulk density. Typical loose, dry densities used here: gravel 1.65, crushed stone 1.6, pea gravel 1.5, sand 1.55 and topsoil 1.25 tonnes per m³.',
        '1 yd³ = 27 ft³ = 0.7646 m³; 1 US ton = 2,000 lb = 0.9072 tonnes; 1 t/m³ is about 1,686 lb per yd³.',
      ],
      limits: [
        'Densities are typical values: wet, compacted or differently graded material can weigh 10 to 20% more or less, so enter the supplier\'s figure when you have it.',
        'A driveway or a base under paving needs the layer depths of its own design (sub base, base and top layer); enter each layer separately.',
      ],
      examples: [
        { id: 'path', title: 'A 12 x 10 ft gravel area, 3 in deep', input: { unit: 'us', areaMode: 'dims', length: 12, width: 10, depth: 3, material: 'gravel', wastePct: 10 } },
        { id: 'metric', title: '40 m² of crushed stone 10 cm deep, at 45 a tonne', input: { unit: 'metric', areaMode: 'area', area: 40, depth: 10, material: 'crushed', wastePct: 10, price: 45, priceBasis: 'tonne' } },
        { id: 'sand', title: 'An 8 x 6 ft sandbox, 12 in of sand', input: { unit: 'us', areaMode: 'dims', length: 8, width: 6, depth: 12, material: 'sand', wastePct: 5, price: 40, priceBasis: 'ton' } },
      ],
      related: ['mulch-calculator', 'concrete-calculator', 'square-footage-calculator', 'moving-volume-calculator'],
    }),
    base({
      id: 'HM003', slug: 'mulch-calculator', fn: 'hmMulch',
      name: 'Mulch Calculator', line: 'Bags or cubic yards of mulch for a garden bed',
      title: 'Mulch Calculator: How Many Bags or Cubic Yards | LIVDAR',
      description: 'Work out how much mulch a garden bed needs from its size and depth: cubic yards, m³ and the number of 2 ft³, 3 ft³, 50 litre or 70 litre bags.',
      h1: 'Mulch calculator',
      intro: 'Enter the length and width of the bed, or its area, the depth of mulch and the bag size you buy.',
      inputs: [
        UNITS('length and width', 'depth', {
          us: { length: 20, width: 10, area: 200, depth: 3, bag: '2ft3' },
          metric: { length: 6, width: 3, area: 18, depth: 7.5, bag: '50l' },
        }),
        ...AREA_FIELDS.map((x) => (x.name === 'length' ? { ...x, default: 20 } : x.name === 'area' ? { ...x, default: 200 } : x)),
        f('depth', 'number', { label: 'Depth (in or cm): 3 in or 7.5 cm is usual', default: 3, exclusiveMin: 0, max: 24 }),
        f('bag', 'select', { label: 'Bag size', default: '2ft3', options: opts([['2ft3', '2 ft³ (56.6 litres)'], ['3ft3', '3 ft³ (85 litres)'], ['50l', '50 litres (1.77 ft³)'], ['70l', '70 litres (2.47 ft³)']]) }),
        WASTE(5, 'Extra for settling'),
        PRICE('Price of mulch (optional)'),
        f('priceBasis', 'select', { label: 'Price is per', default: 'bag', advanced: true, options: opts([['bag', 'bag'], ['yd3', 'cubic yard (bulk)'], ['m3', 'cubic metre (bulk)']]) }),
        currency(),
      ],
      output: {
        headline: { path: 'bags', format: 'int', label: 'Bags of mulch' },
        stats: [
          { path: 'volume', format: 'qty', label: 'Mulch needed' }, { path: 'yd3', format: 'num2', label: 'Cubic yards (yd³)' },
          { path: 'm3', format: 'num2', label: 'Cubic metres (m³)' }, { path: 'ft3', format: 'num1', label: 'Cubic feet (ft³)' },
          { path: 'litres', format: 'litres', label: 'Litres' }, { path: 'cost', format: 'money', label: 'Cost' },
        ],
        table: { path: 'depths', columns: [{ path: 'depth', label: 'Depth', format: 'qty' }, { path: 'yd3', label: 'yd³', format: 'num2' }, { path: 'm3', label: 'm³', format: 'num2' }, { path: 'bags', label: 'Bags of the size chosen', format: 'int' }] },
      },
      answer: 'A garden bed of 20 x 10 ft (200 ft²) under 3 in of mulch needs 50 ft³; with 5% extra for settling that is 52.5 ft³, or 1.94 cubic yards (1.49 m³). In 2 ft³ bags that is 27 bags, or 18 bags of 3 ft³. At 2 in deep the same bed takes 18 bags of 2 ft³, at 4 in deep 35 bags.',
      method: [
        'Volume = area x depth x (1 + extra %). The 5% default allows for settling and uneven ground; it is a convention, not a measured figure.',
        'Bags = volume / bag size, rounded up. 2 ft³ = 56.6 litres, 3 ft³ = 85 litres; 1 yd³ = 27 ft³ = 0.7646 m³.',
        'The table repeats the count at 2, 3 and 4 in (5, 7.5 and 10 cm in metric), the depths most often advised for mulch.',
      ],
      limits: [
        'The usual advice is 2 to 3 in (5 to 7.5 cm) for fine mulch and up to 4 in for coarse bark; keep mulch a few inches away from stems and trunks.',
        'Bulk mulch is sold by the cubic yard or m³ and bags by volume: check the volume printed on the bag, it can differ from the sizes listed here.',
      ],
      examples: [
        { id: 'bed', title: 'A 20 x 10 ft bed, 3 in deep, 2 ft³ bags', input: { unit: 'us', areaMode: 'dims', length: 20, width: 10, depth: 3, bag: '2ft3', wastePct: 5 } },
        { id: 'metric', title: '15 m² of beds, 7.5 cm deep, 50 litre bags at 6 each', input: { unit: 'metric', areaMode: 'area', area: 15, depth: 7.5, bag: '50l', wastePct: 5, price: 6, priceBasis: 'bag' } },
        { id: 'bulk', title: '600 ft² at 3 in, bulk at 35 a cubic yard', input: { unit: 'us', areaMode: 'area', area: 600, depth: 3, bag: '3ft3', wastePct: 5, price: 35, priceBasis: 'yd3' } },
      ],
      related: ['gravel-calculator', 'square-footage-calculator', 'paint-calculator'],
    }),
    base({
      id: 'HM004', slug: 'roofing-calculator', fn: 'hmRoofing',
      name: 'Roofing Calculator', line: 'Roof area, squares and shingle bundles from the pitch',
      title: 'Roofing Calculator: Roof Area, Squares and Bundles | LIVDAR',
      description: 'Estimate the area of a gable or hip roof from the footprint, overhang and pitch, in ft² and m², with roofing squares and bundles of asphalt shingles to buy.',
      h1: 'Roofing calculator',
      intro: 'Enter the length and width of the house, the overhang of the eaves and the pitch of the roof.',
      inputs: [
        f('unit', 'select', {
          label: 'Units', default: 'us', options: opts([['us', 'US: feet'], ['metric', 'Metric: metres']]),
          presets: { us: { length: 40, width: 30, overhang: 1, priceBasis: 'square' }, metric: { length: 12, width: 9, overhang: 0.5, priceBasis: 'm2' } },
        }),
        f('length', 'number', { label: 'Footprint length (ft or m)', default: 40, exclusiveMin: 0, max: 1000 }),
        f('width', 'number', { label: 'Footprint width (ft or m)', default: 30, exclusiveMin: 0, max: 1000 }),
        f('overhang', 'number', { label: 'Overhang on each side (ft or m)', default: 1, min: 0, max: 3 }),
        f('pitch', 'select', { label: 'Roof pitch (rise per 12 of run)', default: '6', options: opts([['0', 'Flat (0/12)'], ...Array.from({ length: 12 }, (_, i) => [String(i + 1), `${i + 1}/12`]), ['angle', 'Enter an angle instead']]) }),
        f('angle', 'number', { label: 'Roof angle, if entered', suffix: 'degrees', default: 30, min: 0, max: 75 }),
        WASTE(10, 'Extra for cuts and waste'),
        f('bundlesPerSquare', 'number', { label: 'Bundles per square (100 ft²)', default: 3, min: 1, max: 10, advanced: true }),
        PRICE('Price of roofing (optional)'),
        f('priceBasis', 'select', { label: 'Price is per', default: 'square', advanced: true, options: opts([['square', 'square (100 ft²)'], ['m2', 'square metre'], ['bundle', 'bundle']]) }),
        currency(),
      ],
      output: {
        headline: { path: 'area', format: 'qty', label: 'Roof area' },
        stats: [
          { path: 'ft2', format: 'num1', label: 'Square feet (ft²)' }, { path: 'm2', format: 'num2', label: 'Square metres (m²)' },
          { path: 'squares', format: 'num2', label: 'Roofing squares, with the extra' }, { path: 'bundles', format: 'int', label: 'Shingle bundles' },
          { path: 'withWaste', format: 'qty', label: 'Area with the extra' }, { path: 'plan', format: 'qty', label: 'Footprint with the overhang' },
          { path: 'factor', format: 'num3', label: 'Pitch factor' }, { path: 'angle', format: 'num1', label: 'Roof angle (degrees)' },
          { path: 'cost', format: 'money', label: 'Cost' },
        ],
        table: { path: 'pitches', columns: [{ path: 'pitch', label: 'Pitch', format: 'text' }, { path: 'angle', label: 'Angle (°)', format: 'num1' }, { path: 'factor', label: 'Factor', format: 'num3' }, { path: 'ft2', label: 'Roof ft²', format: 'int' }, { path: 'm2', label: 'Roof m²', format: 'num1' }, { path: 'squares', label: 'Squares with extra', format: 'num2' }] },
      },
      answer: 'Roof area = footprint with the overhang x the pitch factor. A 40 x 30 ft house with a 1 ft overhang covers 42 x 32 = 1,344 ft²; at a 6/12 pitch the factor is 1.118, so the roof is 1,502.6 ft² (139.6 m²). With 10% extra that is 16.53 squares, or 50 bundles of asphalt shingles at 3 bundles a square.',
      method: [
        'Footprint = (length + 2 x overhang) x (width + 2 x overhang). Pitch factor = √(1 + (rise / 12)²), or 1 / cos(angle) when you enter an angle.',
        'Roof area = footprint x pitch factor. This holds for a simple gable or hip roof whose planes all share one pitch.',
        'Squares = roof area in ft² x (1 + extra %) / 100. Bundles = squares x bundles per square, rounded up; 3 bundles a square is typical for asphalt shingles. The 10% extra is a common allowance for a gable roof; hips and valleys often need 15%.',
      ],
      limits: [
        'Dormers, valleys, different pitches on one roof and very complex shapes are not modelled: add them as separate areas or ask the roofer for a measured take off.',
        'Ridge caps, starter strips, underlayment and flashing are sold separately; bundle coverage varies by product, so check the label.',
      ],
      examples: [
        { id: 'gable', title: 'A 40 x 30 ft house, 1 ft overhang, 6/12 pitch', input: { unit: 'us', length: 40, width: 30, overhang: 1, pitch: '6', wastePct: 10 } },
        { id: 'metric', title: 'A 12 x 9 m house, 0.5 m overhang, 35°, at 40 a m²', input: { unit: 'metric', length: 12, width: 9, overhang: 0.5, pitch: 'angle', angle: 35, wastePct: 10, price: 40, priceBasis: 'm2' } },
        { id: 'steep', title: 'A 28 x 24 ft cottage, 10/12 pitch, bundles at 35', input: { unit: 'us', length: 28, width: 24, overhang: 1.5, pitch: '10', wastePct: 15, price: 35, priceBasis: 'bundle' } },
      ],
      related: ['square-footage-calculator', 'paint-calculator', 'concrete-calculator'],
    }),
    base({
      id: 'HM005', slug: 'stair-calculator', fn: 'hmStairs',
      name: 'Stair Calculator', line: 'Risers, treads, run and angle of a flight of stairs',
      title: 'Stair Calculator: Risers, Treads, Run and Stringer | LIVDAR',
      description: 'Work out the number of steps, the exact riser height, the treads, total run, angle and stringer length of a straight stair from the floor to floor height.',
      h1: 'Stair calculator',
      intro: 'Measure the height from finished floor to finished floor, then enter the riser height you aim for and the tread depth.',
      terms: { ok: 'Comfortable: 2R + T in the range', short: 'Short stride: 2R + T below the range', long: 'Long stride: 2R + T above the range' },
      inputs: [
        f('unit', 'select', {
          label: 'Units', default: 'us', options: opts([['us', 'US: inches'], ['metric', 'Metric: centimetres']]),
          presets: { us: { totalRise: 108, targetRiser: 7, tread: 11 }, metric: { totalRise: 270, targetRiser: 18, tread: 28 } },
        }),
        f('totalRise', 'number', { label: 'Total rise, floor to floor (in or cm)', default: 108, exclusiveMin: 0, max: 500, crossCheck: true }),
        f('targetRiser', 'number', { label: 'Target riser height (7 in or 18 cm is usual)', default: 7, min: 4, max: 25 }),
        f('tread', 'number', { label: 'Tread depth (in or cm)', default: 11, min: 6, max: 60 }),
      ],
      output: {
        headline: { path: 'risers', format: 'int', label: 'Risers (steps up)' },
        stats: [
          { path: 'riser', format: 'qty', label: 'Riser height' }, { path: 'riserAlt', format: 'qty', label: 'Riser height, other unit' },
          { path: 'treads', format: 'int', label: 'Treads' }, { path: 'run', format: 'qty', label: 'Total run' },
          { path: 'runAlt', format: 'qty', label: 'Total run, other unit' }, { path: 'angle', format: 'num1', label: 'Stair angle (degrees)' },
          { path: 'stringer', format: 'qty', label: 'Stringer length' }, { path: 'stride', format: 'qty', label: '2R + T (stride)' },
          { path: 'comfort', format: 'term', label: 'Comfort check' },
        ],
        table: { path: 'options', columns: [{ path: 'risers', label: 'Risers', format: 'int' }, { path: 'riser', label: 'Riser', format: 'qty' }, { path: 'run', label: 'Total run', format: 'qty' }, { path: 'angle', label: 'Angle (°)', format: 'num1' }, { path: 'stride', label: '2R + T', format: 'qty' }, { path: 'comfort', label: 'Comfort', format: 'term' }] },
      },
      answer: 'Divide the floor to floor height by the riser you aim for and round up. A 108 in rise with a 7 in target gives 108 / 7 = 15.4, so 16 risers of exactly 6.75 in and 15 treads. With 11 in treads the run is 165 in (13.75 ft), the angle 31.5° and the stringer about 197 in. 2 x 6.75 + 11 = 24.5 in, inside the comfortable 24 to 25 in.',
      method: [
        'Risers = total rise / target riser, rounded up; riser height = total rise / risers, so every step is the same.',
        'Treads = risers minus 1 (the upper floor is the last step). Total run = treads x tread depth. Angle = arctan(riser / tread).',
        'Stringer length = √(total rise² + total run²), the straight line of the flight.',
        'Comfort uses the 2R + T rule (Blondel): twice the riser plus the tread should be about 24 to 25 in, or 60 to 65 cm, the length of a normal stride.',
      ],
      limits: [
        'Building codes set limits for risers, treads, headroom and handrails, and they vary by country and region (many US codes cap risers at 7.75 in); this tool has no per country code tables, so check the rules that apply to your home.',
        'Measure from finished floor to finished floor, including the floor coverings. Landings, winders and the nosing overhang are not modelled, and the stringer board must be cut longer than the line shown.',
      ],
      examples: [
        { id: 'us', title: 'A 108 in floor to floor height, 7 in target, 11 in treads', input: { unit: 'us', totalRise: 108, targetRiser: 7, tread: 11 } },
        { id: 'metric', title: 'A 270 cm floor to floor height, 18 cm target, 27 cm treads', input: { unit: 'metric', totalRise: 270, targetRiser: 18, tread: 27 } },
        { id: 'deck', title: 'Deck stairs: 40 in rise, 7.5 in target, 10 in treads', input: { unit: 'us', totalRise: 40, targetRiser: 7.5, tread: 10 } },
      ],
      related: ['square-footage-calculator', 'tile-calculator', 'concrete-calculator', 'roofing-calculator'],
    }),
  ];
}

export const ART = {
  'concrete-calculator': ['Pouring a small concrete slab at a new home', 'a wheelbarrow of grey concrete, a wooden form frame, a trowel and a stack of premix bags without labels'],
  'gravel-calculator': ['Spreading gravel on a garden path', 'a heap of grey gravel, a shovel, a rake and a garden path edged with stones'],
  'mulch-calculator': ['Mulching a garden bed', 'a garden bed with brown bark mulch, a few small plants, a plain bag of mulch and a hand rake'],
  'roofing-calculator': ['Measuring a pitched roof', 'a small house with a gable roof, a stack of shingles, a ladder and a tape measure'],
  'stair-calculator': ['Planning a staircase', 'a simple wooden staircase, a carpenter\'s square, a pencil and a folding rule'],
};
