// Family home_volume: tool definitions (owned by its builder).
// Cubic metres of your own boxes, tank capacity, room air conditioner size by
// rule of thumb and decimal inches to tape measure fractions. HOLD until the
// owner approves them. No research figures here (this repository is public).

import { schemaField as f } from '../../core.js';
import { HV_ROWS } from './engines.js';

const NIST = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };
const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const rowKeys = Array.from({ length: HV_ROWS }, (_, i) => `i${i + 1}`);
const LENGTH_UNITS = opts([['cm', 'centimetres (cm)'], ['m', 'metres (m)'], ['in', 'inches (in)'], ['ft', 'feet (ft)']]);
// Default boxes and crates per unit (unit presets; same rows, labels and quantities).
const boxRows = (a, b) => [{ label: 'i1', length: a[0], width: a[1], height: a[2], qty: 20 }, { label: 'i2', length: b[0], width: b[1], height: b[2], qty: 2 }];
const BOX_ROWS = {
  cm: boxRows([60, 40, 40], [120, 80, 100]),
  m: boxRows([0.6, 0.4, 0.4], [1.2, 0.8, 1]),
  in: boxRows([24, 16, 16], [48, 32, 40]),
  ft: boxRows([2, 1.5, 1.5], [4, 2.5, 3]),
};
const common = { status: 'HOLD', researchDecision: 'DISCOVERY_2026_12_18_E_COMPETITOR_PAGES', riskClass: 'low', batch: 16, engineId: 'EVERYDAY', family: 'home_volume' };

export function TOOLS() {
  return [
    {
      ...common, id: 'HV001', category: 'relocation', slug: 'cubic-meter-calculator', fn: 'hvCubicVolume',
      sourceIds: ['nistUnits'], sources: [NIST],
      name: 'Cubic Meter Calculator', line: 'Volume of boxes in m³, ft³ and litres',
      title: 'Cubic Meter and Cubic Feet Calculator for Boxes | LIVDAR',
      description: 'Work out the volume of boxes or items from length, width and height in cm, m, inches or feet: total in m³, ft³, litres and yd³, and how full a container is.',
      h1: 'Cubic meter calculator (cubic feet too)',
      intro: 'Measure your own boxes, crates or items and add a row for each size. To estimate a whole household by type of furniture instead, use the moving volume calculator.',
      terms: Object.fromEntries(rowKeys.map((k, i) => [k, `Item ${i + 1}`])),
      inputs: [
        f('unit', 'select', { label: 'Measured in', default: 'cm', options: LENGTH_UNITS, presets: Object.fromEntries(Object.entries(BOX_ROWS).map(([u, rows]) => [u, { items: rows }])) }),
        f('items', 'list', {
          label: 'Boxes or items', minItems: 1, maxItems: HV_ROWS,
          default: BOX_ROWS.cm,
          item: [
            f('label', 'select', { label: 'Item', options: opts(rowKeys.map((k, i) => [k, `Item ${i + 1}`])) }),
            f('length', 'number', { label: 'Length', exclusiveMin: 0, max: 1e4 }),
            f('width', 'number', { label: 'Width', exclusiveMin: 0, max: 1e4 }),
            f('height', 'number', { label: 'Height', exclusiveMin: 0, max: 1e4 }),
            f('qty', 'integer', { label: 'How many', min: 1, max: 10000, default: 1 }),
          ],
        }),
      ],
      output: {
        headline: { path: 'total', format: 'qty', label: 'Total volume' },
        stats: [
          { path: 'ft3', format: 'qty', label: 'Cubic feet' }, { path: 'litres', format: 'litres', label: 'Litres' },
          { path: 'yd3', format: 'qty', label: 'Cubic yards' }, { path: 'count', format: 'int', label: 'Boxes or items' },
          { path: 'container20', format: 'pct', label: 'Of a 20 ft container (33.2 m³ typical)' }, { path: 'container40', format: 'pct', label: 'Of a 40 ft container (67.7 m³ typical)' },
          { path: 'containers20', format: 'int', label: '20 ft containers by volume' },
        ],
        table: { path: 'rows', columns: [{ path: 'label', label: 'Item', format: 'term' }, { path: 'qty', label: 'How many', format: 'int' }, { path: 'each', label: 'Each', format: 'qty' }, { path: 'm3', label: 'Total m³', format: 'qty' }, { path: 'ft3', label: 'Total ft³', format: 'qty' }] },
      },
      answer: 'Multiply length x width x height in metres, then by the number of boxes. 20 boxes of 60 x 40 x 40 cm are 20 x 0.096 = 1.92 m³; with two crates of 120 x 80 x 100 cm (1.92 m³) the total is 3.84 m³, which is 135.61 ft³ or 3,840 litres and 11.57% of a 20 ft container. One cubic metre is 35.31 ft³.',
      method: [
        'Volume of each row = length x width x height x how many, converted to metres first (1 cm = 0.01 m, 1 in = 0.0254 m, 1 ft = 0.3048 m exactly).',
        '1 m³ = 1,000 litres = 35.3147 ft³ = 1.30795 yd³; 1 ft³ = 0.0283168 m³.',
        'Container share = total m³ / internal volume, with the commonly quoted typical internal volumes of 33.2 m³ for a 20 ft and 67.7 m³ for a 40 ft standard container. Containers by volume = the total divided by 33.2, rounded up.',
      ],
      limits: [
        'Container internal volumes vary by maker and model, and boxes never fill every gap: the volume you can really load is lower than the internal volume, so treat the share as a minimum.',
        'Measure the outer size of each box, handles and bulges included. Round or irregular items count as the box around them. Freight is often priced on volume weight, which this tool does not work out.',
      ],
      examples: [
        { id: 'boxes-crates', title: '20 boxes and 2 crates in centimetres', input: { unit: 'cm', items: [{ label: 'i1', length: 60, width: 40, height: 40, qty: 20 }, { label: 'i2', length: 120, width: 80, height: 100, qty: 2 }] } },
        { id: 'moving-boxes-inches', title: '25 medium moving boxes of 18 x 18 x 16 in', input: { unit: 'in', items: [{ label: 'i1', length: 18, width: 18, height: 16, qty: 25 }] } },
        { id: 'pallets-metres', title: '10 pallets of 1.2 x 0.8 x 1.5 m', input: { unit: 'm', items: [{ label: 'i1', length: 1.2, width: 0.8, height: 1.5, qty: 10 }] } },
      ],
      cta: 'move', cta2: 'stay', related: ['moving-volume-calculator', 'square-footage-calculator', 'tank-volume-calculator'],
    },
    {
      ...common, id: 'HV002', category: 'everyday', slug: 'tank-volume-calculator', fn: 'hvTankVolume',
      sourceIds: ['nistUnits'], sources: [NIST],
      name: 'Tank Volume Calculator', line: 'Capacity and filled volume of a tank',
      title: 'Tank Volume Calculator: Litres and Gallons | LIVDAR',
      description: 'Capacity of a cylindrical, rectangular or spherical tank in litres, US and UK gallons and m³, and how much is in it at a given liquid depth.',
      h1: 'Tank volume calculator',
      intro: 'Pick the shape, then enter the inside dimensions it needs: diameter and height for an upright cylinder, diameter and length for a horizontal one, length, width and height for a box, diameter for a sphere. Add the liquid depth to see how much is in it.',
      terms: { capacity: 'Full capacity', filled: 'Liquid in the tank', empty: 'Space left' },
      inputs: [
        f('shape', 'select', { label: 'Tank shape', default: 'vcyl', options: opts([['vcyl', 'Vertical cylinder (upright)'], ['hcyl', 'Horizontal cylinder (lying)'], ['rect', 'Rectangular (box)'], ['sphere', 'Sphere']]) }),
        f('unit', 'select', {
          label: 'Measured in', default: 'cm', options: LENGTH_UNITS,
          presets: { cm: { diameter: 100, height: 150, length: 200, width: 100 }, m: { diameter: 1, height: 1.5, length: 2, width: 1 }, in: { diameter: 40, height: 60, length: 80, width: 40 }, ft: { diameter: 3, height: 5, length: 6, width: 3 } },
        }),
        f('diameter', 'number', { label: 'Diameter (cylinder or sphere)', default: 100, required: false, exclusiveMin: 0, max: 1e4 }),
        f('height', 'number', { label: 'Height (upright cylinder or box)', default: 150, required: false, exclusiveMin: 0, max: 1e4 }),
        f('length', 'number', { label: 'Length (lying cylinder or box)', default: 200, required: false, exclusiveMin: 0, max: 1e4 }),
        f('width', 'number', { label: 'Width (box)', default: 100, required: false, exclusiveMin: 0, max: 1e4 }),
        f('fill', 'number', { label: 'Liquid depth (optional)', required: false, min: 0, max: 1e4, crossCheck: true }),
      ],
      output: {
        headline: { path: 'litres', format: 'litres', label: 'Full capacity' },
        stats: [
          { path: 'usGal', format: 'qty', label: 'US gallons' }, { path: 'ukGal', format: 'qty', label: 'UK gallons' },
          { path: 'm3', format: 'qty', label: 'Cubic metres' }, { path: 'ft3', format: 'qty', label: 'Cubic feet' },
          { path: 'filledLitres', format: 'litres', label: 'Liquid in the tank' }, { path: 'filledUsGal', format: 'qty', label: 'Liquid in US gallons' },
          { path: 'filledPct', format: 'pct', label: 'Share of the capacity' }, { path: 'emptyLitres', format: 'litres', label: 'Space left' },
        ],
        table: { path: 'rows', columns: [{ path: 'what', label: 'Volume', format: 'term' }, { path: 'litres', label: 'Litres', format: 'num1' }, { path: 'usGal', label: 'US gallons', format: 'num1' }, { path: 'ukGal', label: 'UK gallons', format: 'num1' }, { path: 'm3', label: 'm³', format: 'num3' }] },
      },
      answer: 'An upright cylindrical tank holds π x diameter² / 4 x height: 100 cm across and 150 cm high is π x 1² / 4 x 1.5 = 1.18 m³, or 1,178.1 litres, 311.2 US gallons and 259.1 UK gallons. A lying tank 1 m across and 2 m long holds 1,570.8 litres, but at a depth of 25 cm it holds only 307.1 litres (19.6%), not a quarter.',
      method: [
        'Upright cylinder = π x d² / 4 x height; rectangular = length x width x height; sphere = π x d³ / 6.',
        'Lying cylinder = π x d² / 4 x length. Liquid at depth h fills a circular segment: area = r² x arccos((r - h) / r) - (r - h) x √(2rh - h²), with r = d / 2, times the length.',
        'Sphere filled to depth h = π x h² x (3r - h) / 3. Upright cylinder and box filled to depth h = the base area x h.',
        '1 m³ = 1,000 litres; 1 US gallon = 3.785411784 litres; 1 UK gallon = 4.54609 litres (exact definitions).',
      ],
      limits: [
        'Use the inside dimensions. Real tanks have domed or dished ends, wall thickness, fittings and a gap left at the top, so the usable capacity is lower than the ideal shape.',
        'The liquid depth is read on a tank standing level; a sloping tank or a tank with a sloping floor holds a different amount at the same reading. For a tank on which a lot depends, use the maker\'s calibration chart.',
      ],
      examples: [
        { id: 'upright', title: 'Upright tank 100 cm across and 150 cm high', input: { shape: 'vcyl', unit: 'cm', diameter: 100, height: 150 } },
        { id: 'lying-part-full', title: 'Lying tank 1 x 2 m, liquid 0.25 m deep', input: { shape: 'hcyl', unit: 'm', diameter: 1, length: 2, fill: 0.25 } },
        { id: 'box-feet', title: 'Box tank 4 x 2 x 2 ft, filled to 18 in', input: { shape: 'rect', unit: 'ft', length: 4, width: 2, height: 2, fill: 1.5 } },
      ],
      cta: 'move', cta2: 'areas', related: ['cubic-meter-calculator', 'square-footage-calculator', 'inches-to-mm'],
    },
    {
      ...common, id: 'HV003', category: 'everyday', slug: 'btu-calculator', fn: 'hvBtu',
      sourceIds: ['nistUnits'], sources: [NIST],
      name: 'BTU Calculator', line: 'Air conditioner size for a room',
      title: 'BTU Calculator: What Size Air Conditioner for a Room | LIVDAR',
      description: 'Estimate the cooling a room needs in Btu/h and kW from its floor area, ceiling height, sun, insulation, people and kitchen, with the nearest common AC size.',
      h1: 'BTU calculator for an air conditioner',
      intro: 'Enter the room length and width, or its floor area, in feet or metres. The sizing chart covers one room or open space from 100 to 2,500 ft² (9.3 to 232 m²); for a whole home ask for a professional load calculation.',
      terms: {},
      inputs: [
        f('unit', 'select', {
          label: 'Measured in', default: 'ft', options: opts([['ft', 'feet (ft, ft²)'], ['m', 'metres (m, m²)']]),
          presets: { ft: { length: 15, width: 12, ceiling: 8 }, m: { length: 5, width: 4, ceiling: 2.5 } },
        }),
        f('length', 'number', { label: 'Room length', default: 15, exclusiveMin: 0, max: 500, crossCheck: true }),
        f('width', 'number', { label: 'Room width', default: 12, exclusiveMin: 0, max: 500, crossCheck: true }),
        f('area', 'number', { label: 'Floor area (optional, replaces length x width)', required: false, exclusiveMin: 0, max: 2500, crossCheck: true }),
        f('ceiling', 'number', { label: 'Ceiling height', default: 8, min: 1.8, max: 20, crossCheck: true }),
        f('sun', 'select', { label: 'Sun on the room', default: 'normal', options: opts([['shaded', 'Heavily shaded (minus 10%)'], ['normal', 'Average'], ['sunny', 'Very sunny (plus 10%)']]) }),
        f('insulation', 'select', { label: 'Insulation', default: 'average', options: opts([['good', 'Good (minus 10%)'], ['average', 'Average'], ['poor', 'Poor (plus 10%)']]) }),
        f('occupants', 'integer', { label: 'People who usually use the room', default: 2, min: 1, max: 50 }),
        f('kitchen', 'boolean', { label: 'The room is a kitchen', default: false }),
      ],
      output: {
        headline: { path: 'btu', format: 'qty', label: 'Cooling capacity' },
        stats: [
          { path: 'kw', format: 'qty', label: 'In kilowatts' }, { path: 'nearest', format: 'qty', label: 'Nearest common AC size' },
          { path: 'tons', format: 'num2', label: 'Tons of cooling' }, { path: 'sqft', format: 'num1', label: 'Floor area, ft²' },
          { path: 'm2', format: 'num1', label: 'Floor area, m²' }, { path: 'band', format: 'text', label: 'Chart band' },
          { path: 'chart', format: 'qty', label: 'Chart capacity before adjustments' },
        ],
      },
      answer: 'The ENERGY STAR sizing chart gives 6,000 Btu/h for a room of 150 to 250 ft², so a 15 x 12 ft room of 180 ft² under an 8 ft ceiling needs about 6,000 Btu/h (1.76 kW). A very sunny 500 ft² kitchen and living room used by 4 people needs 12,000 x 1.1 + 2 x 600 + 4,000 = 18,400 Btu/h, so the nearest common size is 18,000 Btu/h.',
      method: [
        'Chart capacity for the floor area, based on the ENERGY STAR room air conditioner sizing chart: up to 150 ft² 5,000 Btu/h; 150 to 250: 6,000; 250 to 300: 7,000; 300 to 350: 8,000; 350 to 400: 9,000; 400 to 450: 10,000; 450 to 550: 12,000; 550 to 700: 14,000; 700 to 1,000: 18,000; 1,000 to 1,200: 21,000; 1,200 to 1,400: 23,000; 1,400 to 1,500: 24,000; 1,500 to 2,000: 30,000; 2,000 to 2,500: 34,000. Square metres are converted first (1 ft = 0.3048 m).',
        'The chart adjustments: x 0.9 for a heavily shaded room, x 1.1 for a very sunny one, plus 600 Btu/h for each person above two and plus 4,000 Btu/h for a kitchen.',
        'Conventions of this tool, not part of the chart: the capacity is scaled by ceiling height / 8 ft (2.44 m), and multiplied by 0.9 for good and 1.1 for poor insulation.',
        'kW = Btu/h x 0.29307107 / 1,000; one ton of cooling = 12,000 Btu/h. Nearest common AC size: the closest of 5,000, 6,000, 8,000, 10,000, 12,000, 14,000, 18,000, 24,000, 30,000 and 36,000 Btu/h; a tie goes to the larger size.',
      ],
      limits: [
        'A sizing chart, not a load calculation: climate, windows, air leaks, floors above and below and appliances all change the real need. Above 2,500 ft² (232 m²), and for central air or a heat pump for a whole home, a professional load calculation (Manual J in the US) is needed.',
        'It sizes cooling. A heater depends on how cold it gets outside and on the heat loss of the building, so use this figure only as a first guide for heating.',
        'An oversized air conditioner cools in short bursts and removes less humidity; an undersized one runs all the time on hot days.',
      ],
      examples: [
        { id: 'bedroom', title: 'A 15 x 12 ft bedroom', input: { unit: 'ft', length: 15, width: 12, ceiling: 8, sun: 'normal', insulation: 'average', occupants: 2, kitchen: false } },
        { id: 'kitchen-living', title: 'Sunny 20 x 25 ft kitchen and living room, 4 people', input: { unit: 'ft', length: 20, width: 25, ceiling: 8, sun: 'sunny', insulation: 'average', occupants: 4, kitchen: true } },
        { id: 'metric-room', title: 'Shaded 5 x 4 m room, 2.5 m ceiling, poor insulation', input: { unit: 'm', length: 5, width: 4, ceiling: 2.5, sun: 'shaded', insulation: 'poor', occupants: 2, kitchen: false } },
      ],
      cta: 'move', cta2: 'areas', related: ['electricity-cost-calculator', 'heating-cost-calculator', 'square-footage-calculator'],
    },
    {
      ...common, id: 'HV004', category: 'everyday', slug: 'inches-to-fraction-calculator', fn: 'hvInchFraction',
      sourceIds: ['nistUnits'], sources: [NIST],
      name: 'Inches to Fraction Calculator', line: 'Decimal inches to the nearest tape mark',
      title: 'Inches to Fraction Calculator: Decimal to 1/16 Inch | LIVDAR',
      description: 'Turn decimal inches or millimetres into the nearest tape measure fraction, such as 3.6875 to 3 11/16 in, with the rounding error and every precision.',
      h1: 'Inches to fraction calculator',
      intro: 'Enter a decimal inch value or millimetres and pick the finest mark on your tape or ruler: 1/16 inch on most tape measures.',
      terms: {},
      inputs: [
        f('value', 'number', { label: 'Length', default: 3.6875, min: 0, max: 10000 }),
        f('unit', 'select', { label: 'Entered in', default: 'in', options: opts([['in', 'decimal inches'], ['mm', 'millimetres']]), presets: { in: { value: 3.6875 }, mm: { value: 100 } } }),
        f('precision', 'select', { label: 'Round to the nearest', default: '16', options: opts([['2', '1/2 inch'], ['4', '1/4 inch'], ['8', '1/8 inch'], ['16', '1/16 inch'], ['32', '1/32 inch'], ['64', '1/64 inch']]) }),
      ],
      output: {
        headline: { path: 'fraction', format: 'text', label: 'Nearest fraction' },
        stats: [
          { path: 'decimal', format: 'text', label: 'The fraction as a decimal' }, { path: 'error', format: 'text', label: 'Rounding error' },
          { path: 'errorMm', format: 'text', label: 'Rounding error in mm' }, { path: 'inches', format: 'text', label: 'Your value in inches' },
          { path: 'mm', format: 'qty', label: 'Your value in mm' }, { path: 'fractionMm', format: 'qty', label: 'The fraction in mm' },
        ],
        table: { path: 'rows', columns: [{ path: 'precision', label: 'Precision', format: 'text' }, { path: 'fraction', label: 'Fraction', format: 'text' }, { path: 'decimal', label: 'Decimal', format: 'text' }, { path: 'error', label: 'Error', format: 'text' }, { path: 'errorMm', label: 'Error in mm', format: 'text' }] },
      },
      answer: 'Multiply the decimal part by 16 and round: 0.6875 x 16 = 11, so 3.6875 in is 3 11/16 in, or 93.66 mm. To the nearest 1/8 inch it is 3 3/4 in, +0.0625 in or +1.588 mm long. 100 mm is 3.937008 in, which is 3 15/16 in to the nearest 1/16 inch, +0.012 mm off.',
      method: [
        'Inches = millimetres / 25.4 (exact). Marks = inches x the denominator, rounded to the nearest whole number (halfway values go up).',
        'Whole inches = marks divided by the denominator, rounded down; the remainder over the denominator is reduced to lowest terms by their greatest common divisor (12/16 becomes 3/4).',
        'Rounding error = the fraction minus your value: a plus sign means the mark is longer than the value, a minus sign shorter.',
      ],
      limits: [
        'The result is only as fine as the precision you pick: at 1/16 inch the error is at most 1/32 inch (0.79 mm). Pick 1/32 or 1/64 for machining and fine woodwork.',
        'It converts one length. Feet and inches, such as 5 ft 7 in, are not split here; use the length converters for those.',
      ],
      examples: [
        { id: 'sixteenths', title: '3.6875 in to the nearest 1/16 inch', input: { value: 3.6875, unit: 'in', precision: '16' } },
        { id: 'millimetres', title: '100 mm to the nearest 1/16 inch', input: { value: 100, unit: 'mm', precision: '16' } },
        { id: 'eighths', title: '2.3 in to the nearest 1/8 inch', input: { value: 2.3, unit: 'in', precision: '8' } },
      ],
      cta: 'move', cta2: 'areas', related: ['inches-to-mm', 'square-footage-calculator', 'cubic-meter-calculator', 'inch-fraction-calculator'],
    },
  ];
}

export const ART = {
  'cubic-meter-calculator': ['Cubic metres of boxes', 'stacked cardboard boxes of different sizes beside an open shipping container and a tape measure'],
  'tank-volume-calculator': ['Tank volume', 'a round water tank lying on its side, half full, with a dipstick resting against it'],
  'btu-calculator': ['Air conditioner size', 'a wall mounted air conditioner above a small room with a sun shining through a window'],
  'inches-to-fraction-calculator': ['Inches to fractions', 'a yellow tape measure pulled out over a wooden plank with a pencil mark'],
};
