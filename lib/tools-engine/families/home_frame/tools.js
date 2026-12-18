// Family home_frame: tool definitions (owned by its builder).
//
// Framing and cladding a home: lumber in board feet, roof pitch and rafter
// length, drywall and siding, in metric and US units. Ids use the HF prefix.
// No research figure is repeated here (this repository is public). HOLD until
// the owner approves them.

import { schemaField as f } from '../../core.js';
import { BF_ROWS, WALL_ROWS } from './engines.js';
import { MONEY_MAX } from '../money-max.js';

const NIST = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };
const USG_COMPOUND = { name: 'USG Sheetrock Brand All Purpose Joint Compound, submittal sheet J1969: coverage', url: 'https://www.usg.com/content/dam/USG_Marketing_Communications/united_states/product_promotional_materials/finished_assets/sheetrock-all-purpose-joint-compound-submittal-J1969.pdf' };
const USG_TAPE = { name: 'USG Joint Tapes for Industrial Construction (MH1178): tape coverage', url: 'https://www.usg.com/content/dam/USG_Marketing_Communications/united_states/product_promotional_materials/finished_assets/joint-tapes-industrial-construction-data-MH1178.pdf' };
const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const base = (t) => ({
  category: 'everyday', family: 'home', engineId: 'EVERYDAY', status: 'HOLD',
  researchDecision: 'DISCOVERY_2026_12_18_F_MEASURED', riskClass: 'low', batch: 17,
  sourceIds: ['nistUnits'], sources: [NIST], cta: 'move', cta2: 'areas', ...t,
});
const WASTE = (def, label) => f('wastePct', 'number', { label, suffix: '%', default: def, min: 0, max: 50 });
const PRICE = (label, max = MONEY_MAX) => f('price', 'number', { label, default: 0, min: 0, max, advanced: true });

const BF_US = [
  { label: 'r1', thickness: 2, width: 4, length: 8, qty: 10 },
  { label: 'r2', thickness: 2, width: 6, length: 12, qty: 4 },
];
const BF_METRIC = [
  { label: 'r1', thickness: 45, width: 95, length: 2.4, qty: 10 },
  { label: 'r2', thickness: 45, width: 145, length: 3.6, qty: 4 },
];
const WALLS_US = [
  { label: 'w1', width: 40, height: 9, qty: 2 },
  { label: 'w2', width: 30, height: 9, qty: 2 },
];
const WALLS_METRIC = [
  { label: 'w1', width: 12, height: 2.7, qty: 2 },
  { label: 'w2', width: 9, height: 2.7, qty: 2 },
];

export function TOOLS(currency) {
  return [
    base({
      id: 'HF001', slug: 'board-foot-calculator', fn: 'hfBoardFeet',
      name: 'Board Foot Calculator', line: 'Board feet and m³ of lumber, with the cost',
      title: 'Board Foot Calculator: Lumber Board Feet, m³ and Cost | LIVDAR',
      description: 'Add up the board feet of lumber or hardwood from thickness, width, length and quantity, in inches and feet or millimetres and metres, with m³ and the cost.',
      h1: 'Board foot calculator',
      intro: 'Add a row for each size of board and how many you need. A board foot is 1 in thick, 12 in wide and 1 ft long.',
      terms: Object.fromEntries(BF_ROWS.map((k, i) => [k, `Piece ${i + 1}`])),
      inputs: [
        f('unit', 'select', {
          label: 'Units', default: 'us', options: opts([['us', 'US: thickness and width in inches, length in feet'], ['metric', 'Metric: thickness and width in mm, length in metres']]),
          presets: { us: { pieces: BF_US, sizes: 'nominal', priceBasis: 'bf' }, metric: { pieces: BF_METRIC, sizes: 'actual', priceBasis: 'm3' } },
        }),
        f('sizes', 'select', { label: 'Sizes entered are', default: 'nominal', options: opts([['nominal', 'Nominal softwood sizes, as sold (2 x 4)'], ['actual', 'Actual or rough sizes (hardwood, measured boards)']]) }),
        f('pieces', 'list', {
          label: 'Boards', minItems: 1, maxItems: BF_ROWS.length,
          default: BF_US,
          item: [
            f('label', 'select', { label: 'Piece', options: opts(BF_ROWS.map((k, i) => [k, `Piece ${i + 1}`])) }),
            f('thickness', 'number', { label: 'Thickness (in or mm)', exclusiveMin: 0, max: 600 }),
            f('width', 'number', { label: 'Width (in or mm)', exclusiveMin: 0, max: 2000 }),
            f('length', 'number', { label: 'Length (ft or m)', exclusiveMin: 0, max: 100 }),
            f('qty', 'integer', { label: 'How many', min: 1, max: 10000, default: 1 }),
          ],
        }),
        WASTE(0, 'Extra for defects and offcuts (15 to 30% is common for hardwood)'),
        PRICE('Price of the lumber (optional)'),
        f('priceBasis', 'select', { label: 'Price is per', default: 'bf', advanced: true, options: opts([['bf', 'board foot'], ['m3', 'cubic metre'], ['lf', 'linear foot of board'], ['lm', 'linear metre of board']]) }),
        currency(),
      ],
      output: {
        headline: { path: 'bf', format: 'qty', label: 'Board feet' },
        stats: [
          { path: 'withWaste', format: 'qty', label: 'Board feet to buy, with the extra' },
          { path: 'm3', format: 'num3', label: 'Cubic metres (m³)' }, { path: 'ft3', format: 'num2', label: 'Cubic feet (ft³)' },
          { path: 'linear', format: 'qty', label: 'Total length of boards' }, { path: 'pieces', format: 'int', label: 'Pieces' },
          { path: 'dressedBf', format: 'num2', label: 'Real wood at dressed sizes (board feet)' },
          { path: 'cost', format: 'money', label: 'Cost' },
        ],
        table: { path: 'rows', columns: [{ path: 'label', label: 'Piece', format: 'term' }, { path: 'size', label: 'Size', format: 'text' }, { path: 'qty', label: 'How many', format: 'int' }, { path: 'bfEach', label: 'Board feet each', format: 'num2' }, { path: 'bf', label: 'Board feet', format: 'num2' }, { path: 'dressed', label: 'Dressed size', format: 'text' }] },
      },
      answer: 'Board feet = thickness in inches x width in inches x length in feet / 12. One 2 x 4 that is 8 ft long is 2 x 4 x 8 / 12 = 5.33 board feet, so ten of them are 53.33; four 2 x 6 boards 12 ft long add 48, for 101.33 board feet (0.239 m³). Lumber is priced on the nominal size: a 2 x 4 really measures about 1.5 x 3.5 in, so the same boards hold only 68 board feet of wood.',
      method: [
        'Board feet of one piece = thickness (in) x width (in) x length (ft) / 12, times how many. One board foot is 144 in³, or 0.00236 m³.',
        'Metric: volume (m³) = thickness (mm) / 1,000 x width (mm) / 1,000 x length (m); board feet = m³ / 0.00236 (424 board feet in one m³).',
        'Dressed sizes follow the softwood convention: 1 in nominal boards are 3/4 in thick, 2 to 7 in lose 1/2 in and 8 in or wider lose 3/4 in (a 2 x 4 is 1.5 x 3.5 in, a 2 x 10 is 1.5 x 9.25 in).',
        'To buy = board feet x (1 + extra %). The extra is a rule of thumb for knots, splits and offcuts, not a measured figure. Cost = price x board feet, m³ or linear feet to buy.',
      ],
      limits: [
        'Hardwood is usually sold by the board foot on its rough thickness in quarters (4/4 is 1 in, 8/4 is 2 in), before planing; softwood framing lumber is mostly sold by the piece or the linear foot, priced on nominal sizes. Check how your yard counts before comparing prices.',
        'Dressed sizes vary a little with the mill, the grade and the moisture content, and timbers 5 in and thicker are dressed differently: measure the boards when the real volume matters.',
      ],
      examples: [
        { id: 'framing', title: 'Ten 2 x 4 x 8 and four 2 x 6 x 12 studs', input: { unit: 'us', sizes: 'nominal', pieces: BF_US, wastePct: 0 } },
        { id: 'hardwood', title: 'Oak for a table: 4/4 and 8/4 boards, 20% extra, 9 a board foot', input: { unit: 'us', sizes: 'actual', pieces: [{ label: 'r1', thickness: 1, width: 6, length: 8, qty: 6 }, { label: 'r2', thickness: 2, width: 8, length: 6, qty: 2 }], wastePct: 20, price: 9, priceBasis: 'bf' } },
        { id: 'metric', title: 'Twelve 47 x 150 mm joists 3 m long, at 450 a m³', input: { unit: 'metric', sizes: 'actual', pieces: [{ label: 'r1', thickness: 47, width: 150, length: 3, qty: 12 }], wastePct: 0, price: 450, priceBasis: 'm3' } },
      ],
      related: ['stair-calculator', 'roof-pitch-calculator', 'drywall-calculator', 'square-footage-calculator'],
    }),
    base({
      id: 'HF002', slug: 'roof-pitch-calculator', fn: 'hfRoofPitch',
      name: 'Roof Pitch Calculator', line: 'Roof pitch, angle, slope and rafter length',
      title: 'Roof Pitch Calculator: Pitch, Angle and Rafter Length | LIVDAR',
      description: 'Turn rise and run, an angle or an x/12 pitch into the roof pitch, angle in degrees, slope % and pitch factor, then the rafter length from the span and overhang.',
      h1: 'Roof pitch calculator',
      intro: 'Enter the rise and run, the angle or the pitch, then the width of the building for the rafter length. To count shingles or roofing squares, use the roofing calculator.',
      inputs: [
        f('unit', 'select', {
          label: 'Units', default: 'us', options: opts([['us', 'US: span in feet, ridge board in inches'], ['metric', 'Metric: span in metres, ridge board in centimetres']]),
          presets: { us: { rise: 6, run: 12, span: 24, overhang: 1, ridge: 0 }, metric: { rise: 50, run: 100, span: 7.2, overhang: 0.4, ridge: 0 } },
        }),
        f('mode', 'select', { label: 'I know', default: 'riseRun', options: opts([['riseRun', 'The rise and the run'], ['angle', 'The angle in degrees'], ['pitch', 'The pitch as x/12']]) }),
        f('rise', 'number', { label: 'Rise (any unit)', default: 6, min: 0, max: 10000, crossCheck: true }),
        f('run', 'number', { label: 'Run, in the same unit as the rise', default: 12, exclusiveMin: 0, max: 10000 }),
        f('angle', 'number', { label: 'Roof angle', suffix: 'degrees', default: 30, min: 0, max: 75 }),
        f('pitch', 'number', { label: 'Pitch: inches of rise per 12 in of run', suffix: '/12', default: 6, min: 0, max: 36 }),
        f('roof', 'select', { label: 'Roof type', default: 'gable', options: opts([['gable', 'Gable: rafters from both walls to a ridge'], ['shed', 'Shed (lean to): one slope across the whole span']]) }),
        f('span', 'number', { label: 'Span: building width, wall to wall (ft or m)', default: 24, exclusiveMin: 0, max: 200 }),
        f('overhang', 'number', { label: 'Overhang past each wall, measured level (ft or m)', default: 1, min: 0, max: 4 }),
        f('ridge', 'number', { label: 'Ridge board thickness to deduct (in or cm, 0 = none)', default: 0, min: 0, max: 30, advanced: true, crossCheck: true }),
      ],
      output: {
        headline: { path: 'pitch', format: 'text', label: 'Roof pitch' },
        stats: [
          { path: 'angle', format: 'num1', label: 'Angle (degrees)' }, { path: 'slope', format: 'pct', label: 'Slope (rise / run)' },
          { path: 'factor', format: 'num3', label: 'Pitch factor (slope length per unit of run)' },
          { path: 'rafter', format: 'qty', label: 'Rafter length, with the overhang' }, { path: 'rafterAlt', format: 'qty', label: 'Rafter length, other unit' },
          { path: 'toWall', format: 'qty', label: 'Rafter from ridge to wall line' }, { path: 'tail', format: 'qty', label: 'Overhang along the slope, at each end' },
          { path: 'run', format: 'qty', label: 'Rafter run (level)' }, { path: 'rise', format: 'qty', label: 'Roof rise over the run' },
        ],
        table: { path: 'pitches', columns: [{ path: 'pitch', label: 'Pitch', format: 'text' }, { path: 'angle', label: 'Angle (°)', format: 'num1' }, { path: 'slope', label: 'Slope', format: 'pct' }, { path: 'factor', label: 'Factor', format: 'num3' }, { path: 'rafter', label: 'Rafter for this span', format: 'qty' }] },
      },
      answer: 'Pitch = rise / run x 12. A roof that rises 6 in for every 12 in of run has a 6/12 pitch: an angle of 26.6°, a slope of 50% and a pitch factor of 1.118. On a gable 24 ft wide each rafter runs 12 ft, so it is 12 x 1.118 = 13.42 ft from the ridge to the wall line; with a 1 ft overhang the rafter is 14.53 ft (4.43 m) long.',
      method: [
        'Pitch (x/12) = 12 x rise / run. Angle = arctan(rise / run); from an angle, pitch = 12 x tan(angle). Slope % = rise / run x 100.',
        'Pitch factor = √(1 + (pitch / 12)²) = 1 / cos(angle): the length along the slope for each unit of level run.',
        'Rafter run: half the span for a gable, less half the ridge board thickness when you enter one; the whole span for a shed roof. Rafter length = (run + overhang) x pitch factor for a gable, and (run + 2 x overhang) x pitch factor for a shed roof, whose rafters overhang both walls; the overhang is measured level, from the wall to the end of the tail.',
        'The table repeats the angle, the slope, the factor and the rafter length for the common pitches from 1/12 to 12/12.',
      ],
      limits: [
        'This is the line length of a common rafter along its top edge. Plumb and seat cuts, the birdsmouth, the fascia and the heel height change the board to cut, so buy the next standard length up. Hip and valley rafters run on the diagonal and are longer.',
        'The roofing calculator is a different tool: it counts roof area, squares and shingle bundles. Building codes and roofing products set minimum pitches (many shingles need at least 2/12 to 4/12): check the product sheet and the rules that apply to your home.',
      ],
      examples: [
        { id: 'six', title: 'A 6 in rise per 12 in, on a 24 ft gable with a 1 ft overhang', input: { unit: 'us', mode: 'riseRun', rise: 6, run: 12, roof: 'gable', span: 24, overhang: 1, ridge: 0 } },
        { id: 'angle', title: 'A 35° roof on an 8 m gable, 0.5 m overhang, 4.5 cm ridge board', input: { unit: 'metric', mode: 'angle', angle: 35, roof: 'gable', span: 8, overhang: 0.5, ridge: 4.5 } },
        { id: 'shed', title: 'A 3/12 shed roof 10 ft across, 1 ft overhang at each wall', input: { unit: 'us', mode: 'pitch', pitch: 3, roof: 'shed', span: 10, overhang: 1, ridge: 0 } },
      ],
      related: ['roofing-calculator', 'stair-calculator', 'siding-calculator', 'board-foot-calculator'],
    }),
    base({
      id: 'HF003', slug: 'drywall-calculator', fn: 'hfDrywall',
      sources: [NIST, USG_COMPOUND, USG_TAPE],
      name: 'Drywall Calculator', line: 'Drywall sheets, joint compound, tape and screws for a room',
      title: 'Drywall Calculator: Sheets, Mud, Tape and Screws | LIVDAR',
      description: 'Work out the drywall or plasterboard sheets for a room from its size, doors and windows, in 4 x 8 ft or 1.2 x 2.4 m sheets, with compound, tape and screws.',
      h1: 'Drywall calculator',
      intro: 'Enter the size of the room and its ceiling height, the doors and windows, and the sheet size you buy.',
      inputs: [
        f('unit', 'select', {
          label: 'Units', default: 'us', options: opts([['us', 'US: feet, ft², pounds'], ['metric', 'Metric: metres, m², kilograms']]),
          presets: {
            us: { length: 12, width: 12, height: 8, doorArea: 20, windowArea: 15, sheet: '4x8', compoundRate: 0.01, bucket: 4.5, tapeRate: 0.37, screwRate: 1 },
            metric: { length: 4, width: 3.5, height: 2.5, doorArea: 1.9, windowArea: 1.4, sheet: '1.2x2.4', compoundRate: 0.378, bucket: 17, tapeRate: 1.21, screwRate: 11 },
          },
        }),
        f('length', 'number', { label: 'Room length (ft or m)', default: 12, exclusiveMin: 0, max: 100 }),
        f('width', 'number', { label: 'Room width (ft or m)', default: 12, exclusiveMin: 0, max: 100 }),
        f('height', 'number', { label: 'Ceiling height (ft or m)', default: 8, exclusiveMin: 0, max: 20 }),
        f('ceiling', 'boolean', { label: 'Board the ceiling too', default: true }),
        f('doors', 'integer', { label: 'Doors', default: 1, min: 0, max: 20, crossCheck: true }),
        f('doorArea', 'number', { label: 'Area of one door (20 ft² = 36 x 80 in; 1.9 m² = 0.9 x 2.1 m)', default: 20, min: 0, max: 200, crossCheck: true }),
        f('windows', 'integer', { label: 'Windows', default: 2, min: 0, max: 50, crossCheck: true }),
        f('windowArea', 'number', { label: 'Area of one window (15 ft² = 3 x 5 ft; 1.4 m²)', default: 15, min: 0, max: 200, crossCheck: true }),
        f('sheet', 'select', { label: 'Sheet size', default: '4x8', options: opts([['4x8', '4 x 8 ft (32 ft²)'], ['4x10', '4 x 10 ft (40 ft²)'], ['4x12', '4 x 12 ft (48 ft²)'], ['1.2x2.4', '1.2 x 2.4 m (2.88 m²)'], ['1.2x2.6', '1.2 x 2.6 m (3.12 m²)'], ['1.2x3.0', '1.2 x 3.0 m (3.6 m²)']]) }),
        WASTE(10, 'Extra for offcuts (10% is the usual rule of thumb)'),
        f('compoundRate', 'number', { label: 'Ready mixed joint compound per ft² or m² of board (USG all purpose: 0.01 gal/ft², 0.378 L/m²)', suffix: 'gal or L', default: 0.01, min: 0, max: 1, advanced: true }),
        f('bucket', 'number', { label: 'Compound in one pail or bucket (gal or L; a 4.5 gal pail is 17 L)', default: 4.5, exclusiveMin: 0, max: 100, advanced: true }),
        f('tapeRate', 'number', { label: 'Joint tape per ft² or m² of board (USG: 0.37 ft/ft², 1.21 m/m²)', default: 0.37, min: 0, max: 3, advanced: true }),
        f('screwRate', 'number', { label: 'Screws per ft² or m² of board (rule of thumb: 1 per ft², 11 per m²)', default: 1, min: 0, max: 15, advanced: true }),
        PRICE('Price per sheet (optional)'),
        currency(),
      ],
      output: {
        headline: { path: 'sheets', format: 'int', label: 'Drywall sheets' },
        stats: [
          { path: 'area', format: 'qty', label: 'Board area to cover' }, { path: 'areaAlt', format: 'qty', label: 'Board area, other unit' },
          { path: 'walls', format: 'qty', label: 'Walls, less the openings' }, { path: 'ceiling', format: 'qty', label: 'Ceiling' },
          { path: 'openings', format: 'qty', label: 'Doors and windows left out' }, { path: 'sheetsNoWaste', format: 'int', label: 'Sheets without the extra' },
          { path: 'compound', format: 'qty', label: 'Joint compound' }, { path: 'buckets', format: 'int', label: 'Pails or buckets of compound' },
          { path: 'tape', format: 'qty', label: 'Joint tape' }, { path: 'screws', format: 'int', label: 'Drywall screws' },
          { path: 'cost', format: 'money', label: 'Cost of the sheets' },
        ],
      },
      answer: 'A 12 x 12 ft room with an 8 ft ceiling has 384 ft² of wall; less one door (20 ft²) and two windows (15 ft² each) that is 334 ft², and the ceiling adds 144 ft², for 478 ft² of board. With 10% extra that is 525.8 ft², or 17 sheets of 4 x 8 ft (32 ft² each). At USG\'s published coverage that needs about 4.8 gal of ready mixed all purpose compound (two 4.5 gal pails) and 177 ft of tape; a rule of thumb of 1 screw per ft² adds 478 screws.',
      method: [
        'Walls = 2 x (length + width) x ceiling height, less doors x door area and windows x window area. Ceiling = length x width.',
        'Sheets = board area x (1 + extra %) / sheet area, rounded up. 4 x 8 ft = 32 ft² (2.97 m²); 1.2 x 2.4 m = 2.88 m² (31 ft²). The 10% extra is a common rule of thumb for offcuts, not a measured figure.',
        'Joint compound = board area x rate, and pails = compound / the volume of one pail, rounded up. The default is the coverage USG publishes for its ready mixed all purpose compound: about 10 gal per 1,000 ft² (37.8 L per 100 m²) of board. Other compounds, such as lightweight, setting powder or other brands, have their own coverage.',
        'Tape = board area x 0.37 ft per ft², from USG\'s published coverage of about 370 ft per 1,000 ft² (121.4 m per 100 m²). Screws = board area x about 1 per ft² (32 to a 4 x 8 sheet), a rule of thumb. You can change all three rates.',
      ],
      limits: [
        'Compound use varies widely with the finish level, the product (ready mixed, lightweight or setting powder) and the hand that applies it, so treat the figure as a starting point; tape and screw counts depend on the layout and the stud or joist spacing. Check the coverage on the product and adjust the rates under More options.',
        'Rooms are treated as boxes: sloped ceilings, bulkheads, stairwells and alcoves are not modelled, and corner bead, primer and moisture resistant board for wet rooms are extra. Codes may require fire rated board in places such as an attached garage.',
      ],
      examples: [
        { id: 'room', title: 'A 12 x 12 ft bedroom, 8 ft ceiling, one door and two windows', input: { unit: 'us', length: 12, width: 12, height: 8, ceiling: true, doors: 1, doorArea: 20, windows: 2, windowArea: 15, sheet: '4x8', wastePct: 10 } },
        { id: 'metric', title: 'A 4 x 3.5 m room 2.5 m high, 1.2 x 2.4 m boards at 9 each', input: { unit: 'metric', length: 4, width: 3.5, height: 2.5, ceiling: true, doors: 1, doorArea: 1.9, windows: 1, windowArea: 1.4, sheet: '1.2x2.4', wastePct: 10, compoundRate: 0.378, bucket: 17, tapeRate: 1.21, screwRate: 11, price: 9 } },
        { id: 'walls', title: 'Walls only of a 16 x 14 ft room, 9 ft high, 4 x 12 sheets at 18', input: { unit: 'us', length: 16, width: 14, height: 9, ceiling: false, doors: 2, doorArea: 20, windows: 3, windowArea: 15, sheet: '4x12', wastePct: 10, price: 18 } },
      ],
      related: ['paint-calculator', 'wallpaper-calculator', 'square-footage-calculator', 'board-foot-calculator'],
    }),
    base({
      id: 'HF004', slug: 'siding-calculator', fn: 'hfSiding',
      name: 'Siding Calculator', line: 'Siding area, squares, boards or panels and boxes',
      title: 'Siding Calculator: Squares, Panels and Boxes of Siding | LIVDAR',
      description: 'Estimate the siding for a house from its walls and gables, less doors and windows: net area, squares, the length and number of boards or panels, boxes and cost.',
      h1: 'Siding calculator',
      intro: 'Add a row for each wall size, then the gable triangles and the doors and windows to leave out.',
      terms: { ...Object.fromEntries(WALL_ROWS.map((k, i) => [k, `Wall ${i + 1}`])), gables: 'Gables', openings: 'Openings (subtracted)' },
      inputs: [
        f('unit', 'select', {
          label: 'Units', default: 'us', options: opts([['us', 'US: feet and ft²'], ['metric', 'Metric: metres and m²']]),
          presets: {
            us: { walls: WALLS_US, gableBase: 30, gableHeight: 7.5, windowArea: 15, doorArea: 20, otherArea: 0, exposure: 'in7', boardLength: 12, boxCoverage: 200, priceBasis: 'square' },
            metric: { walls: WALLS_METRIC, gableBase: 9, gableHeight: 2.25, windowArea: 1.4, doorArea: 1.9, otherArea: 0, exposure: 'mm180', boardLength: 3.6, boxCoverage: 18.6, priceBasis: 'm2' },
          },
        }),
        f('walls', 'list', {
          label: 'Walls', minItems: 1, maxItems: WALL_ROWS.length,
          default: WALLS_US,
          item: [
            f('label', 'select', { label: 'Wall', options: opts(WALL_ROWS.map((k, i) => [k, `Wall ${i + 1}`])) }),
            f('width', 'number', { label: 'Width (ft or m)', exclusiveMin: 0, max: 500 }),
            f('height', 'number', { label: 'Height to the eaves (ft or m)', exclusiveMin: 0, max: 100 }),
            f('qty', 'integer', { label: 'How many', min: 1, max: 100, default: 1 }),
          ],
        }),
        f('gables', 'integer', { label: 'Gable triangles', default: 2, min: 0, max: 20 }),
        f('gableBase', 'number', { label: 'Gable base (ft or m)', default: 30, min: 0, max: 200, crossCheck: true }),
        f('gableHeight', 'number', { label: 'Gable height, eaves to peak (ft or m)', default: 7.5, min: 0, max: 100, crossCheck: true }),
        f('windows', 'integer', { label: 'Windows', default: 10, min: 0, max: 100, crossCheck: true }),
        f('windowArea', 'number', { label: 'Area of one window (ft² or m²)', default: 15, min: 0, max: 500, crossCheck: true }),
        f('doors', 'integer', { label: 'Doors', default: 2, min: 0, max: 20, crossCheck: true }),
        f('doorArea', 'number', { label: 'Area of one door (ft² or m²)', default: 20, min: 0, max: 500, crossCheck: true }),
        f('otherArea', 'number', { label: 'Other openings, such as a garage door (ft² or m²)', default: 0, min: 0, max: 10000, crossCheck: true }),
        f('exposure', 'select', { label: 'Exposure: visible face of one course', default: 'in7', options: opts([['in4', '4 in (102 mm)'], ['in5', '5 in (127 mm)'], ['in6', '6 in (152 mm)'], ['in7', '7 in (178 mm), fiber cement lap'], ['in8', '8 in (203 mm), double 4 vinyl panel'], ['in10', '10 in (254 mm), double 5 vinyl panel'], ['mm100', '100 mm'], ['mm125', '125 mm'], ['mm150', '150 mm'], ['mm180', '180 mm'], ['mm200', '200 mm'], ['mm250', '250 mm']]) }),
        f('boardLength', 'number', { label: 'Length of one board or panel (ft or m)', default: 12, exclusiveMin: 0, max: 30 }),
        f('boxCoverage', 'number', { label: 'Coverage of one box (ft² or m²; vinyl is often 2 squares = 200 ft²; 0 = no boxes)', default: 200, min: 0, max: 1000, advanced: true }),
        WASTE(10, 'Extra for cuts and waste'),
        PRICE('Price of siding (optional)'),
        f('priceBasis', 'select', { label: 'Price is per', default: 'square', advanced: true, options: opts([['square', 'square (100 ft²)'], ['m2', 'square metre'], ['box', 'box'], ['piece', 'board or panel']]) }),
        currency(),
      ],
      output: {
        headline: { path: 'order', format: 'qty', label: 'Siding to order' },
        stats: [
          { path: 'squares', format: 'num2', label: 'Squares (100 ft²), with the extra' }, { path: 'ft2', format: 'num1', label: 'Square feet, with the extra' },
          { path: 'm2', format: 'num2', label: 'Square metres, with the extra' }, { path: 'net', format: 'qty', label: 'Net wall area' },
          { path: 'gross', format: 'qty', label: 'Walls and gables before openings' }, { path: 'gableArea', format: 'qty', label: 'Gables' },
          { path: 'openings', format: 'qty', label: 'Openings left out' }, { path: 'linear', format: 'qty', label: 'Length of siding at this exposure' },
          { path: 'pieces', format: 'int', label: 'Boards or panels' }, { path: 'boxes', format: 'int', label: 'Boxes' },
          { path: 'cost', format: 'money', label: 'Cost' },
        ],
        table: { path: 'rows', columns: [{ path: 'label', label: 'Part', format: 'term' }, { path: 'size', label: 'Size', format: 'text' }, { path: 'qty', label: 'How many', format: 'int' }, { path: 'area', label: 'Area', format: 'qty' }] },
      },
      answer: 'A house with two 40 x 9 ft walls, two 30 x 9 ft walls and two gables 30 ft wide and 7.5 ft high has 1,485 ft² of wall. Less ten 15 ft² windows and two 20 ft² doors, 1,295 ft² is left; with 10% extra order 1,424.5 ft², or 14.25 squares. At a 7 in exposure that is 2,442 ft of lap siding, 204 boards 12 ft long, or 8 boxes of vinyl at 2 squares a box.',
      method: [
        'Wall area = width x height x how many for each row; gable area = base x height / 2 x number of gables. Net area = walls + gables, less windows x window area, doors x door area and other openings.',
        'To order = net area x (1 + extra %); squares = ft² to order / 100. The 10% extra is a common rule of thumb for cuts at corners, openings and gable rakes, not a measured figure.',
        'Length of siding = area to order / exposure (the visible face of one course); boards or panels = length / length of one board, rounded up. Boxes = area to order / coverage of one box, rounded up; 2 squares a box is typical for vinyl but varies by product.',
      ],
      limits: [
        'Trim is not included: corner posts, J channel, starter strip, soffit, fascia and house wrap are sold by the piece or the roll. Coverage per box and the exposure differ by product, so check the label of the siding you buy.',
        'Walls are rectangles and gables triangles: dormers, bays and stepped walls are best added as extra rows. Measure the gable height from the eaves line to the peak, or work it out with the roof pitch calculator.',
      ],
      examples: [
        { id: 'house', title: 'A 40 x 30 ft house, 9 ft walls, two gables, 7 in exposure', input: { unit: 'us', walls: WALLS_US, gables: 2, gableBase: 30, gableHeight: 7.5, windows: 10, windowArea: 15, doors: 2, doorArea: 20, otherArea: 0, exposure: 'in7', boardLength: 12, wastePct: 10 } },
        { id: 'metric', title: 'A 12 x 9 m house, 2.7 m walls, 180 mm exposure, at 25 a m²', input: { unit: 'metric', walls: WALLS_METRIC, gables: 2, gableBase: 9, gableHeight: 2.25, windows: 10, windowArea: 1.4, doors: 2, doorArea: 1.9, otherArea: 0, exposure: 'mm180', boardLength: 3.6, boxCoverage: 18.6, wastePct: 10, price: 25, priceBasis: 'm2' } },
        { id: 'garage', title: 'A 24 x 22 ft garage in vinyl, with a 16 x 7 ft door, at 120 a box', input: { unit: 'us', walls: [{ label: 'w1', width: 24, height: 8, qty: 2 }, { label: 'w2', width: 22, height: 8, qty: 2 }], gables: 2, gableBase: 22, gableHeight: 5.5, windows: 2, windowArea: 12, doors: 1, doorArea: 20, otherArea: 112, exposure: 'in8', boardLength: 12.5, boxCoverage: 200, wastePct: 10, price: 120, priceBasis: 'box' } },
      ],
      related: ['roofing-calculator', 'roof-pitch-calculator', 'paint-calculator', 'square-footage-calculator'],
    }),
  ];
}

export const ART = {
  'board-foot-calculator': ['Measuring lumber for a home project', 'a stack of wooden boards of different sizes, a tape measure, a carpenter\'s pencil and a combination square'],
  'roof-pitch-calculator': ['Measuring the pitch of a roof', 'a gable roof frame with rafters, a speed square, a level and a folding rule'],
  'drywall-calculator': ['Hanging drywall in a new room', 'stacked plain drywall sheets, a bucket of joint compound, a taping knife, a roll of tape and a screw gun'],
  'siding-calculator': ['Putting siding on a house', 'a small house with horizontal lap siding, a ladder, a stack of siding boards and a tape measure'],
};
