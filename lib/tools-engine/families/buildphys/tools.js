// Family buildphys: tool definitions (owned by its builder).
//
// Building and home quantities (pipes, blocks, flooring, grades, lumber and
// metal weights, retaining walls, wall framing, ventilation, concrete weight,
// spiral stairs, arches, balusters, carpet, deck stain, soil and grass seed)
// and everyday physics, electrics, light, sound and photography. Ids use the
// BP prefix. HOLD until the owner approves them. No research figures here
// (this repository is public).

import { schemaField as f } from '../../core.js';
import { BP_WOOD, BP_METALS, BP_NOTES } from './engines.js';
import { PH_AWG } from '../physics/engines.js';

const NIST = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };
const CODATA = { name: 'NIST CODATA 2022 recommended values: vacuum electric permittivity ε0', url: 'https://physics.nist.gov/cgi-bin/cuu/Value?ep0' };
const WOOD_HB = { name: 'USDA Forest Products Laboratory: Wood Handbook, Wood as an Engineering Material (FPL-GTR-282), chapters 4 and 5', url: 'https://www.fpl.fs.usda.gov/documnts/fplgtr/fplgtr282/front_matter_fpl_gtr282.pdf' };
const PS20 = { name: 'NIST Voluntary Product Standard PS 20-20, American Softwood Lumber Standard, Table 3: nominal and minimum dressed sizes', url: 'https://www.nist.gov/document/doc-ps-20-20-american-softwood-lumber-standard' };
const PSU_WOOD = { name: 'Penn State Extension: Calculating the Green Weight of Wood Species (Table 1, specific gravity green and at 12%)', url: 'https://extension.psu.edu/calculating-the-green-weight-of-wood-species' };
const PSU_SEED = { name: 'Penn State Extension: Turfgrass Seed and Seed Mixtures (seeding rates)', url: 'https://extension.psu.edu/turfgrass-seed-and-seed-mixtures' };
const EC1 = { name: 'EN 1991-1-1 (Eurocode 1), Annex A: densities of construction materials (Table A.1 concrete, Table A.4 metals)', url: 'https://eurocodes.jrc.ec.europa.eu/EN-Eurocodes/eurocode-1-actions-structures' };
const EC_METALS = { name: 'EN 1993-1-1 (Eurocode 3) 3.2.6: steel 7,850 kg/m³; EN 1999-1-1 (Eurocode 9) 3.2.5: aluminium 2,700 kg/m³; EN 10088-1: stainless steels', url: 'https://eurocodes.jrc.ec.europa.eu/EN-Eurocodes' };
const NIST_XRAY = { name: 'NIST Standard Reference Database 126, X-Ray Mass Attenuation Coefficients, Table 1: element densities', url: 'https://physics.nist.gov/PhysRefData/XrayMassCoef/tab1.html' };
const EU244 = { name: 'Commission Regulation (EC) No 244/2009, Annex II, Table 6: lumens and equivalent incandescent lamp power', url: 'https://eur-lex.europa.eu/eli/reg/2009/244/oj' };
const IEC_WIRE = { name: 'IEC webstore: IEC 60028 (copper resistance standard) and IEC 60889 (aluminium wire); NBS Handbook 100 copper wire tables', url: 'https://webstore.iec.ch/' };
const USGS_QUAKE = { name: 'USGS Earthquake Hazards Program: earthquake magnitude, energy release and shaking intensity', url: 'https://www.usgs.gov/programs/earthquake-hazards/earthquake-magnitude-energy-release-and-shaking-intensity' };
const GR1956 = { name: 'B. Gutenberg and C. F. Richter (1956): Magnitude and energy of earthquakes, Annali di Geofisica 9, 1 to 15', url: 'https://www.annalsofgeophysics.eu/index.php/annals/article/view/5649' };
const ISO16 = { name: 'ISO 16:1975 Acoustics: standard tuning frequency (standard musical pitch, A = 440 Hz)', url: 'https://www.iso.org/standard/3601.html' };
const IEC_PREFIX = { name: 'IEC 80000-13: quantities and units used in information science and technology (decimal and binary prefixes)', url: 'https://webstore.iec.ch/' };
const SCHWARZSCHILD = { name: 'K. Schwarzschild (1900): On the deviations from the law of reciprocity for bromide of silver gelatine, Astrophysical Journal 11, 89', url: 'https://ui.adsabs.harvard.edu/abs/1900ApJ....11...89S' };

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const common = { status: 'HOLD', researchDecision: 'RECONCILIATION_2026_12_19_VALIDATED', riskClass: 'low', batch: 20, engineId: 'EVERYDAY', family: 'buildphys', category: 'everyday', cta: 'work', cta2: 'areas' };
const q = (path, label) => ({ path, format: 'qty', label });
const t = (path, label) => ({ path, format: 'text', label });
const i = (path, label) => ({ path, format: 'int', label });
const show = (field, ...values) => ({ showWhen: { field, in: values } });
const rowKeys = (prefix, label, n) => opts(Array.from({ length: n }, (_, k) => [`${prefix}${k + 1}`, `${label} ${k + 1}`]));

const LEN4 = opts([['m', 'metres (m)'], ['ft', 'feet (ft)'], ['cm', 'centimetres (cm)'], ['in', 'inches (in)']]);
const MASS = opts([['kg', 'kilograms (kg)'], ['g', 'grams (g)'], ['lb', 'pounds (lb)']]);
const FORCE = opts([['n', 'newtons (N)'], ['kn', 'kilonewtons (kN)'], ['lbf', 'pounds force (lbf)']]);
const SPEED = opts([['ms', 'm/s'], ['kmh', 'km/h'], ['mph', 'mph'], ['fts', 'ft/s']]);
const WOOD_OPTIONS = opts(Object.entries(BP_WOOD).map(([k, v]) => [k, v[2]]));
const METAL_OPTIONS = opts([...Object.entries(BP_METALS).map(([k, v]) => [k, v[1]]), ['custom', 'Other (enter the density)']]);
const NOTE_OPTIONS = opts(BP_NOTES.map((n, k) => [String(k), n]));
const AWG_OPTIONS = opts(Object.keys(PH_AWG).map((k) => [k, `${k} AWG`]));

export function TOOLS() {
  return [
    // ---- 1. Pipe volume ------------------------------------------------------------------
    {
      ...common, id: 'BP001', slug: 'pipe-volume-calculator', fn: 'bpPipeVolume',
      sourceIds: ['nistUnits', 'usgsWaterDensity'], sources: [NIST],
      name: 'Pipe Volume Calculator', line: 'Litres and gallons a pipe holds, and the water weight',
      title: 'Pipe Volume Calculator: Litres, Gallons, Water Weight | LIVDAR',
      description: 'How much water a pipe holds from its inner diameter (or outer diameter and wall) and length, in litres, US and UK gallons and m³, per metre or foot, with the weight.',
      h1: 'Pipe volume calculator',
      intro: 'Enter the bore (inner diameter), or the outside diameter and the wall thickness, and the length of the run. Use the number of runs for several equal pipes.',
      inputs: [
        f('measure', 'select', { label: 'I know the', default: 'id', options: opts([['id', 'Inner diameter (bore)'], ['od', 'Outer diameter and wall thickness']]) }),
        f('diameter', 'number', { label: 'Diameter', default: 20, exclusiveMin: 0, max: 100000 }),
        f('wall', 'number', { label: 'Wall thickness', default: 2, min: 0, max: 100000, crossCheck: true, ...show('measure', 'od') }),
        f('dUnit', 'select', { label: 'Diameter unit', default: 'mm', options: opts([['mm', 'millimetres (mm)'], ['cm', 'centimetres (cm)'], ['in', 'inches (in)']]), presets: { mm: { diameter: 20, wall: 2 }, cm: { diameter: 2, wall: 0.2 }, in: { diameter: 0.75, wall: 0.1 } } }),
        f('length', 'number', { label: 'Length of the run', default: 25, exclusiveMin: 0, max: 1000000 }),
        f('lUnit', 'select', { label: 'Length unit', default: 'm', options: opts([['m', 'metres (m)'], ['ft', 'feet (ft)']]), presets: { m: { length: 25 }, ft: { length: 80 } } }),
        f('count', 'integer', { label: 'Number of equal runs', default: 1, min: 1, max: 10000 }),
      ],
      output: {
        headline: q('result', 'Volume of water in the pipe'),
        stats: [q('usgal', 'In US gallons'), q('ukgal', 'In UK gallons'), q('m3', 'In cubic metres'), q('perMetre', 'Per metre of pipe'), q('perFoot', 'Per foot of pipe'), q('waterKg', 'Weight of the water'), q('waterLb', 'Weight of the water in pounds'), q('inner', 'Inner diameter'), q('area', 'Bore area')],
        table: { path: 'rows', label: 'Water in a single pipe of each length', columns: [{ path: 'length', label: 'Length of a single pipe', format: 'qty' }, { path: 'litres', label: 'Litres in it', format: 'qty' }, { path: 'usgal', label: 'US gallons in it', format: 'qty' }] },
      },
      answer: 'A pipe holds π/4 x inner diameter² x length. A pipe with a 20 mm bore and 25 m long holds π/4 x 0.02² x 25 = 0.00785 m³, or 7.85 litres (2.07 US gallons), and that water weighs about 7.85 kg. Each metre of it holds 0.314 L.',
      method: [
        'Bore = inner diameter, or outer diameter - 2 x wall thickness. Volume = π/4 x bore² x length x number of runs. The table is for a single pipe, whatever the number of runs.',
        '1 litre = 0.001 m³; 1 US gallon = 3.785411784 L and 1 UK gallon = 4.54609 L (exact, NIST SP 811). Water weighs 1 kg per litre at 4 °C (0.998 kg at room temperature, USGS).',
      ],
      limits: [
        'Only the straight pipe is counted: add fittings, valves, radiators, tanks or a boiler separately.',
        'Nominal pipe sizes are not the bore: use the actual inner diameter, or the outer diameter and the wall of the pipe you have.',
      ],
      examples: [
        { id: 'bore-20mm', title: '25 m of pipe with a 20 mm bore', input: { measure: 'id', diameter: 20, dUnit: 'mm', length: 25, lUnit: 'm', count: 1 } },
        { id: 'outer-wall', title: '100 ft of 2.375 in pipe with a 0.154 in wall', input: { measure: 'od', diameter: 2.375, wall: 0.154, dUnit: 'in', length: 100, lUnit: 'ft', count: 1 } },
        { id: 'four-runs', title: 'Four runs of 15 mm bore, 12 m each', input: { measure: 'id', diameter: 15, dUnit: 'mm', length: 12, lUnit: 'm', count: 4 } },
      ],
      related: ['cylinder-volume-calculator', 'tank-volume-calculator', 'pool-volume-calculator', 'liters-to-gallons'],
    },
    // ---- 2. Concrete blocks -------------------------------------------------------------
    {
      ...common, id: 'BP002', slug: 'concrete-block-calculator', fn: 'bpConcreteBlock',
      sourceIds: ['nistUnits'], sources: [NIST],
      name: 'Concrete Block Calculator', line: 'Blocks for a wall, per m² or ft², with openings',
      title: 'Concrete Block Calculator: Blocks for a Wall | LIVDAR',
      description: 'How many concrete blocks a wall needs from its length and height, for 16 x 8 in, 400 x 200 mm or 440 x 215 mm blocks, with openings, courses and extra for cuts.',
      h1: 'Concrete block calculator',
      intro: 'Enter the wall length and height, the block size and any openings (doors, windows) to take off. The extra allowance covers cut blocks and breakage.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'metric', options: opts([['metric', 'Metric (m, m²)'], ['us', 'US (ft, ft²)']]), presets: { metric: { length: 10, height: 2, openings: 0, block: 'm400x200' }, us: { length: 40, height: 8, openings: 0, block: 'us16x8' } } }),
        f('length', 'number', { label: 'Wall length (m or ft)', default: 10, exclusiveMin: 0, max: 10000 }),
        f('height', 'number', { label: 'Wall height (m or ft)', default: 2, exclusiveMin: 0, max: 100 }),
        f('block', 'select', { label: 'Block size', default: 'm400x200', options: opts([['m400x200', '400 x 200 mm (390 x 190 mm block)'], ['m450x225', '450 x 225 mm (440 x 215 mm block)'], ['us16x8', '16 x 8 in nominal (15 5/8 x 7 5/8 in block)']]) }),
        f('openings', 'number', { label: 'Openings to take off (m² or ft²)', default: 0, min: 0, max: 100000, crossCheck: true }),
        f('wastePct', 'number', { label: 'Extra for cuts and breakage', suffix: '%', default: 5, min: 0, max: 100 }),
      ],
      output: {
        headline: i('result', 'Blocks to buy'),
        stats: [{ path: 'net', format: 'num1', label: 'Blocks without the extra' }, q('perArea', 'Blocks per unit of area'), q('area', 'Wall area to build'), i('courses', 'Courses (rows)'), q('perCourse', 'Blocks per course'), t('block', 'Block size with joints')],
        table: { path: 'rows', columns: [{ path: 'waste', label: 'Extra (%)', format: 'int' }, { path: 'blocks', label: 'Blocks to buy', format: 'int' }] },
      },
      answer: '400 x 200 mm blocks (390 x 190 mm with 10 mm joints) lay 1 / (0.4 x 0.2) = 12.5 per m². A wall 10 m long and 2 m high is 20 m², so it takes 250 blocks, or 263 with 5% extra for cuts and breakage, in 10 courses of 25 blocks.',
      method: [
        'Blocks per area = 1 / (length x height of one block with its joint): 12.5 per m² for 400 x 200 mm, 9.88 per m² for 450 x 225 mm and 1.125 per ft² for 16 x 8 in nominal.',
        'Blocks = (wall area - openings) x blocks per area, then the extra allowance, rounded up to whole blocks. Courses = wall height / block height with joint, rounded up.',
      ],
      limits: [
        'Corners, piers, lintels and bond beams can need special blocks: count those separately.',
        'Mortar, grout, reinforcement and footings are not included, and the wall is not checked for strength.',
      ],
      examples: [
        { id: 'garden-wall', title: 'Wall 10 m long and 2 m high', input: { unit: 'metric', length: 10, height: 2, block: 'm400x200', openings: 0, wastePct: 5 } },
        { id: 'us-wall', title: '40 x 8 ft wall with a 21 ft² door, 16 x 8 in blocks', input: { unit: 'us', length: 40, height: 8, block: 'us16x8', openings: 21, wastePct: 5 } },
        { id: 'uk-block', title: '6 m x 2.4 m wall in 440 x 215 mm blocks', input: { unit: 'metric', length: 6, height: 2.4, block: 'm450x225', openings: 0, wastePct: 5 } },
      ],
      related: ['concrete-calculator', 'paver-calculator', 'retaining-wall-calculator', 'concrete-weight-calculator'],
    },
    // ---- 3. Flooring --------------------------------------------------------------------
    {
      ...common, id: 'BP003', slug: 'flooring-calculator', fn: 'bpFlooring',
      sourceIds: ['nistUnits'], sources: [NIST],
      name: 'Flooring Calculator', line: 'Boxes of laminate, vinyl or wood flooring for your rooms',
      title: 'Flooring Calculator: Boxes of Laminate, Vinyl or Wood | LIVDAR',
      description: 'How many boxes of laminate, vinyl plank or wood flooring to buy: add up your rooms, add a cutting allowance and divide by the coverage printed on the box.',
      h1: 'Flooring calculator',
      intro: 'Add each room as length x width, set the extra for cuts (more for diagonal or herringbone patterns) and enter the coverage of one box from the label.',
      inputs: [
        f('unit', 'select', {
          label: 'Units', default: 'ft', options: opts([['ft', 'Feet (ft, ft²)'], ['m', 'Metres (m, m²)']]),
          presets: { ft: { rooms: [{ label: 'r1', length: 12, width: 10 }, { label: 'r2', length: 8, width: 10 }], perBox: 22.5 }, m: { rooms: [{ label: 'r1', length: 4, width: 3 }, { label: 'r2', length: 2.5, width: 3 }], perBox: 2.2 } },
        }),
        f('rooms', 'list', {
          label: 'Rooms (length and width)', minItems: 1, maxItems: 10,
          default: [{ label: 'r1', length: 12, width: 10 }, { label: 'r2', length: 8, width: 10 }],
          item: [
            f('label', 'select', { label: 'Room', options: rowKeys('r', 'Room', 10) }),
            f('length', 'number', { label: 'Length', exclusiveMin: 0, max: 1000 }),
            f('width', 'number', { label: 'Width', exclusiveMin: 0, max: 1000 }),
          ],
        }),
        f('wastePct', 'number', { label: 'Extra for cuts', suffix: '%', default: 10, min: 0, max: 100, hint: 'Straight lay often 5 to 10%; diagonal and herringbone patterns need more.' }),
        f('perBox', 'number', { label: 'Coverage of one box (ft² or m²)', default: 22.5, exclusiveMin: 0, max: 1000 }),
      ],
      output: {
        headline: i('result', 'Boxes to buy'),
        stats: [q('area', 'Floor area'), q('areaOther', 'Floor area in the other unit'), q('withWaste', 'Area with the extra'), q('bought', 'Area the boxes cover'), q('spare', 'Left over after laying')],
        table: { path: 'rows', columns: [{ path: 'label', label: 'Room', format: 'text' }, { path: 'area', label: 'Area', format: 'qty' }, { path: 'share', label: 'Share', format: 'pct' }] },
      },
      answer: 'Add up the room areas, add the cutting allowance and divide by the coverage of one box, rounding up. Rooms of 12 x 10 ft and 8 x 10 ft make 200 ft²; with 10% extra that is 220 ft², and at 22.5 ft² a box you need 10 boxes (225 ft²), leaving 25 ft² over.',
      method: [
        'Floor area = the sum of length x width for each room. Area to buy = floor area x (1 + extra %).',
        'Boxes = area to buy / coverage of one box, rounded up to whole boxes; 1 ft = 0.3048 m (NIST SP 811).',
      ],
      limits: [
        'Rooms are treated as rectangles: split an L shaped room into two rectangles, and take out large fixed units yourself.',
        'Underlayment, trims, transition strips and skirting are not counted. Buy boxes from one batch so the colour matches.',
      ],
      examples: [
        { id: 'two-rooms', title: 'Two rooms of 12 x 10 ft and 8 x 10 ft', input: { unit: 'ft', rooms: [{ label: 'r1', length: 12, width: 10 }, { label: 'r2', length: 8, width: 10 }], wastePct: 10, perBox: 22.5 } },
        { id: 'metric', title: 'Rooms of 4 x 3 m and 2.5 x 3 m, 2.2 m² boxes', input: { unit: 'm', rooms: [{ label: 'r1', length: 4, width: 3 }, { label: 'r2', length: 2.5, width: 3 }], wastePct: 10, perBox: 2.2 } },
        { id: 'herringbone', title: 'One room of 5 x 4 m in herringbone, 15% extra', input: { unit: 'm', rooms: [{ label: 'r1', length: 5, width: 4 }], wastePct: 15, perBox: 1.8 } },
      ],
      related: ['square-footage-calculator', 'tile-calculator', 'carpet-calculator', 'plywood-calculator'],
    },
    // ---- 4. Grade percentage ------------------------------------------------------------
    {
      ...common, id: 'BP004', slug: 'grade-percentage-calculator', fn: 'bpGrade',
      sourceIds: [], sources: [],
      name: 'Grade Percentage Calculator', line: 'Slope grade in %, degrees and 1 in n for roads and ramps',
      title: 'Grade Percentage Calculator: Slope %, Degrees, 1 in n | LIVDAR',
      description: 'Turn a rise and a run, or a rise and the slope length, into a grade in percent, the angle in degrees, a 1 in n ratio and per mille, or work back from a grade.',
      h1: 'Grade percentage calculator (slope grade)',
      intro: 'Grade is rise over horizontal run. If you measured along the slope (a tape on a ramp, a distance on a road), choose rise and slope length; the horizontal run is worked out for you.',
      inputs: [
        f('mode', 'select', { label: 'I know the', default: 'riseRun', options: opts([['riseRun', 'Rise and horizontal run'], ['riseSlope', 'Rise and length along the slope'], ['percent', 'Grade in % and the run'], ['angle', 'Angle in degrees and the run']]) }),
        f('rise', 'number', { label: 'Rise (height gained)', default: 5, min: -1000000, max: 1000000, hint: 'A negative rise is downhill.', ...show('mode', 'riseRun', 'riseSlope') }),
        f('run', 'number', { label: 'Horizontal run', default: 100, exclusiveMin: 0, max: 1000000, ...show('mode', 'riseRun', 'percent', 'angle') }),
        f('slopeLength', 'number', { label: 'Length along the slope', default: 100.2, exclusiveMin: 0, max: 1000000, crossCheck: true, ...show('mode', 'riseSlope') }),
        f('percent', 'number', { label: 'Grade', suffix: '%', default: 5, min: -1000, max: 1000, ...show('mode', 'percent') }),
        f('angle', 'number', { label: 'Angle', suffix: '°', default: 3, min: -89, max: 89, ...show('mode', 'angle') }),
        f('unit', 'select', { label: 'Length unit', default: 'm', options: LEN4 }),
      ],
      output: {
        headline: q('result', 'Grade'),
        stats: [q('angle', 'Angle'), q('ratio', 'Ratio 1 in n'), q('permille', 'Per mille'), q('pitch', 'Pitch (rise per 12 run)'), q('rise', 'Rise'), q('run', 'Horizontal run'), q('slopeLength', 'Length along the slope'), q('per100', 'Rise per 100 of run')],
        table: { path: 'rows', columns: [{ path: 'grade', label: 'Grade', format: 'qty' }, { path: 'angle', label: 'Angle', format: 'qty' }, { path: 'ratio', label: '1 in n', format: 'qty' }, { path: 'rise', label: 'Rise over your run', format: 'qty' }] },
      },
      answer: 'Grade is rise over horizontal run, as a percentage. A road that climbs 5 m over 100 m of horizontal distance has a 5% grade: an angle of arctan(0.05) = 2.86°, a ratio of 1 in 20 and a slope length of √(5² + 100²) = 100.1 m. A 100% grade is 45°, not a vertical wall.',
      method: [
        'Grade = rise / run x 100%; angle = arctan(rise / run); ratio 1 in n with n = run / rise; per mille = grade x 10.',
        'From the length along the slope L: run = √(L² - rise²). From a grade or an angle: rise = run x grade / 100 = run x tan(angle).',
      ],
      limits: [
        'The grade is the average over the stretch you measured; the steepest part of a road or path can be much steeper.',
        'Limits for ramps, roads and drains are set by local rules: compare the result with the rule that applies to you.',
      ],
      examples: [
        { id: 'road', title: 'Road climbing 5 m in 100 m', input: { mode: 'riseRun', rise: 5, run: 100, unit: 'm' } },
        { id: 'ramp', title: 'Ramp rising 1 ft over 12 ft measured along it', input: { mode: 'riseSlope', rise: 1, slopeLength: 12, unit: 'ft' } },
        { id: 'eight-percent', title: 'Rise of an 8% grade over 300 ft', input: { mode: 'percent', percent: 8, run: 300, unit: 'ft' } },
      ],
      related: ['slope-calculator', 'roof-pitch-calculator', 'angle-of-elevation-calculator', 'right-triangle-calculator'],
    },
    // ---- 5. Lumber weight ---------------------------------------------------------------
    {
      ...common, id: 'BP005', slug: 'lumber-weight-calculator', fn: 'bpLumberWeight',
      sourceIds: ['nistUnits'], sources: [WOOD_HB, PSU_WOOD, PS20, NIST],
      name: 'Lumber Weight Calculator', line: 'Weight of boards and beams by wood species',
      title: 'Lumber Weight Calculator by Wood Species | LIVDAR',
      description: 'Weight of lumber, boards or beams from their sizes and the wood species, dry (12% moisture) or green, with density from USDA Wood Handbook specific gravity values.',
      h1: 'Lumber weight calculator',
      intro: 'Pick the species and whether the wood is dry or freshly sawn, then list the pieces with their actual sizes: a US 2 x 4 is 1.5 x 3.5 in.',
      inputs: [
        f('unit', 'select', {
          label: 'Units', default: 'us', options: opts([['us', 'US (inches, length in feet)'], ['metric', 'Metric (mm, length in metres)']]),
          presets: { us: { pieces: [{ label: 'p1', thick: 1.5, width: 3.5, length: 8, qty: 10 }] }, metric: { pieces: [{ label: 'p1', thick: 45, width: 95, length: 2.4, qty: 10 }] } },
        }),
        f('species', 'select', { label: 'Wood species', default: 'douglasFir', options: WOOD_OPTIONS }),
        f('moisture', 'select', { label: 'Moisture', default: 'dry', options: opts([['dry', 'Dry (12%, kiln dried or seasoned)'], ['green', 'Green (freshly sawn)']]) }),
        f('mc', 'number', { label: 'Moisture content of the green wood', suffix: '%', default: 60, min: 30, max: 250, hint: 'Weigh a sample, or ask the mill: green wood ranges widely.', ...show('moisture', 'green') }),
        f('pieces', 'list', {
          label: 'Pieces (thickness, width, length, quantity)', minItems: 1, maxItems: 10,
          default: [{ label: 'p1', thick: 1.5, width: 3.5, length: 8, qty: 10 }],
          item: [
            f('label', 'select', { label: 'Size', options: rowKeys('p', 'Size', 10) }),
            f('thick', 'number', { label: 'Thickness (in or mm)', exclusiveMin: 0, max: 1000 }),
            f('width', 'number', { label: 'Width (in or mm)', exclusiveMin: 0, max: 2000 }),
            f('length', 'number', { label: 'Length (ft or m)', exclusiveMin: 0, max: 100 }),
            f('qty', 'integer', { label: 'Quantity', min: 1, max: 100000 }),
          ],
        }),
      ],
      output: {
        headline: q('result', 'Total weight'),
        stats: [q('kg', 'In kilograms'), q('lb', 'In pounds'), q('m3', 'Volume'), q('ft3', 'Volume in ft³'), q('boardFeet', 'Board feet'), q('boardFeetNominal', 'Board feet (nominal sizes)'), q('density', 'Density used'), q('densityLb', 'Density in lb/ft³'), t('species', 'Species')],
        table: { path: 'rows', columns: [{ path: 'label', label: 'Size', format: 'text' }, { path: 'n', label: 'Pieces', format: 'int' }, { path: 'each', label: 'Each', format: 'qty' }, { path: 'total', label: 'All', format: 'qty' }] },
      },
      answer: 'Weight is volume times density, and dry wood density is 1,000 kg/m³ x specific gravity x 1.12 at 12% moisture. Coast Douglas-fir, with a specific gravity of 0.48, comes to 537.6 kg/m³ (33.6 lb/ft³). Ten 2 x 4s of 8 ft (1.5 x 3.5 in actual) are 0.0826 m³, so they weigh 44.4 kg, or 97.9 lb.',
      method: [
        'Density at a moisture content M: ρ = 1,000 kg/m³ x G x (1 + M / 100) (USDA Wood Handbook), with G the specific gravity based on the volume at that moisture content.',
        'Dry: G at 12% and M = 12. Green: the basic (green volume) G and the moisture content you enter. Specific gravities: Wood Handbook values as tabulated by Penn State Extension.',
        'Volume = thickness x width x length x quantity; 1 in = 25.4 mm, 1 ft = 0.3048 m, 1 lb = 0.45359237 kg (NIST SP 811).',
        'Board feet are the volume in ft³ x 12, from the sizes entered. Board feet (nominal sizes), the figure the trade prices by in US units: nominal thickness x nominal width in inches x length in feet x quantity / 12, each dressed size read as its nominal size from PS 20-20, Table 3 (1 1/2 in is a 2, 3 1/2 in a 4, 7 1/4 in an 8); a size not in that table counts as entered. Ten 2 x 4s of 8 ft are 35 board feet as dressed and 53.3 nominal.',
      ],
      limits: [
        'Specific gravity varies from tree to tree by 10% or more, and treated lumber carries preservative and often extra water, so real loads can weigh more.',
        'Use actual dressed sizes; nominal sizes overstate the volume.',
      ],
      examples: [
        { id: 'two-by-fours', title: 'Ten Douglas-fir 2 x 4s, 8 ft, dry', input: { unit: 'us', species: 'douglasFir', moisture: 'dry', pieces: [{ label: 'p1', thick: 1.5, width: 3.5, length: 8, qty: 10 }] } },
        { id: 'green-oak', title: 'Four green white oak boards 50 x 200 mm, 3 m, 70% moisture', input: { unit: 'metric', species: 'whiteOak', moisture: 'green', mc: 70, pieces: [{ label: 'p1', thick: 50, width: 200, length: 3, qty: 4 }] } },
        { id: 'mixed', title: 'Southern pine deck framing: 2 x 8s and 2 x 6s', input: { unit: 'us', species: 'loblolly', moisture: 'dry', pieces: [{ label: 'p1', thick: 1.5, width: 7.25, length: 12, qty: 8 }, { label: 'p2', thick: 1.5, width: 5.5, length: 10, qty: 12 }] } },
      ],
      related: ['log-weight-calculator', 'board-foot-calculator', 'cord-wood-calculator', 'density-calculator', 'deck-calculator', 'metal-weight-calculator'],
    },
    // ---- 6. Retaining wall ---------------------------------------------------------------
    {
      ...common, id: 'BP006', slug: 'retaining-wall-calculator', fn: 'bpRetainingWall',
      sourceIds: ['nistUnits'], sources: [NIST],
      name: 'Retaining Wall Calculator', line: 'Blocks, caps and gravel for a block retaining wall',
      title: 'Retaining Wall Calculator: Blocks, Caps and Gravel | LIVDAR',
      description: 'Blocks, cap blocks, base gravel and drainage gravel for a segmental block retaining wall, from its length, height and the block size. Materials only, not a design.',
      h1: 'Retaining wall calculator (materials)',
      intro: 'Enter the wall length, the exposed height and the block face size and depth from the maker. The buried course, base and drainage widths follow the block maker\'s guide.',
      inputs: [
        f('unit', 'select', {
          label: 'Units', default: 'us', options: opts([['us', 'US (wall in ft, blocks in inches)'], ['metric', 'Metric (wall in m, blocks in mm)']]),
          presets: { us: { length: 20, height: 3, blockL: 16, blockH: 6, blockD: 12, baseWidth: 2, baseDepth: 6, drainWidth: 1 }, metric: { length: 6, height: 0.9, blockL: 400, blockH: 150, blockD: 300, baseWidth: 0.6, baseDepth: 150, drainWidth: 0.3 } },
        }),
        f('length', 'number', { label: 'Wall length (ft or m)', default: 20, exclusiveMin: 0, max: 1000 }),
        f('height', 'number', { label: 'Exposed wall height (ft or m)', default: 3, exclusiveMin: 0, max: 20 }),
        f('blockL', 'number', { label: 'Block face length (in or mm)', default: 16, exclusiveMin: 0, max: 1000 }),
        f('blockH', 'number', { label: 'Block height (in or mm)', default: 6, exclusiveMin: 0, max: 1000 }),
        f('blockD', 'number', { label: 'Block depth (in or mm)', default: 12, exclusiveMin: 0, max: 1000 }),
        f('buried', 'integer', { label: 'Courses buried below ground', default: 1, min: 0, max: 10 }),
        f('caps', 'boolean', { label: 'Cap blocks on top', default: true }),
        f('baseWidth', 'number', { label: 'Base trench width (ft or m)', default: 2, min: 0, max: 100 }),
        f('baseDepth', 'number', { label: 'Base gravel depth (in or mm)', default: 6, min: 0, max: 1000 }),
        f('drainWidth', 'number', { label: 'Drainage gravel width behind the wall (ft or m)', default: 1, min: 0, max: 100 }),
        f('wastePct', 'number', { label: 'Extra blocks for cuts', suffix: '%', default: 5, min: 0, max: 100 }),
      ],
      output: {
        headline: i('result', 'Wall blocks to buy'),
        stats: [i('net', 'Blocks without the extra'), i('courses', 'Courses, buried ones included'), i('perCourse', 'Blocks per course'), i('caps', 'Cap blocks'), q('baseGravel', 'Base gravel'), q('drainGravel', 'Drainage gravel'), q('totalGravel', 'Gravel in all'), q('gravelOther', 'Gravel in the other unit'), q('wallFace', 'Wall face, buried courses included')],
      },
      answer: 'Courses = wall height / block height, rounded up, plus the buried course; blocks per course = length / block length. A wall 20 ft long and 3 ft high in 16 x 6 in blocks needs 6 courses above ground plus 1 buried, 7 courses of 15 blocks: 105 blocks, 111 with 5% extra, and 15 caps. A base 2 ft wide and 6 in deep takes 0.74 yd³ of gravel, and a 1 ft drainage zone behind the 3.5 ft of blocks 2.59 yd³.',
      method: [
        'Courses = exposed height / block height rounded up, plus the buried courses. Blocks per course = wall length / block length rounded up. Caps = wall length / block length rounded up.',
        'Base gravel = length x trench width x base depth; drainage gravel = length x drainage width x (courses x block height). 1 yd³ = 27 ft³ (NIST SP 811).',
      ],
      limits: [
        'Materials only, not a structural design: a wall over your local height limit, or one holding up a slope, a driveway or a building, needs an engineer and may need a permit.',
        'Follow the block maker\'s guide for setback, buried depth, geogrid, drain pipe and compaction; this tool counts straight walls without curves, steps or corners.',
      ],
      examples: [
        { id: 'garden-wall', title: 'Wall 20 ft long and 3 ft high, 16 x 6 in blocks', input: { unit: 'us', length: 20, height: 3, blockL: 16, blockH: 6, blockD: 12, buried: 1, caps: true, baseWidth: 2, baseDepth: 6, drainWidth: 1, wastePct: 5 } },
        { id: 'metric', title: 'Wall 6 m long and 0.9 m high, 400 x 150 mm blocks', input: { unit: 'metric', length: 6, height: 0.9, blockL: 400, blockH: 150, blockD: 300, buried: 1, caps: true, baseWidth: 0.6, baseDepth: 150, drainWidth: 0.3, wastePct: 5 } },
        { id: 'low-edge', title: 'Low bed edge, 30 ft by 1 ft, no caps', input: { unit: 'us', length: 30, height: 1, blockL: 12, blockH: 4, blockD: 7, buried: 1, caps: false, baseWidth: 1.5, baseDepth: 6, drainWidth: 0.5, wastePct: 5 } },
      ],
      related: ['gravel-calculator', 'concrete-block-calculator', 'paver-calculator', 'fence-calculator'],
    },
    // ---- 7. Wall framing ---------------------------------------------------------------
    {
      ...common, id: 'BP007', slug: 'wall-framing-calculator', fn: 'bpWallFraming',
      sourceIds: ['nistUnits'], sources: [NIST],
      name: 'Wall Framing Calculator', line: 'Studs and plates for a framed wall',
      title: 'Wall Framing Calculator: Studs and Plates | LIVDAR',
      description: 'Count the studs and plates for a framed wall from its length and stud spacing, with extra studs for corners and openings, and plate pieces cut from stock lengths.',
      h1: 'Wall framing calculator (studs and plates)',
      intro: 'Enter the wall length and the stud spacing (on centre). Set how many extra studs each corner and each door or window opening takes in your framing method.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'us', options: opts([['us', 'US (wall in ft, spacing in inches)'], ['metric', 'Metric (wall in m, spacing in mm)']]), presets: { us: { length: 20, spacing: 16, stock: '16ft' }, metric: { length: 6, spacing: 400, stock: '4.8m' } } }),
        f('length', 'number', { label: 'Wall length (ft or m)', default: 20, exclusiveMin: 0, max: 1000 }),
        f('spacing', 'number', { label: 'Stud spacing on centre (in or mm)', default: 16, exclusiveMin: 0, max: 2000, hint: 'Often 16 or 24 in, or 400 or 600 mm.' }),
        f('corners', 'integer', { label: 'Corners and wall junctions', default: 2, min: 0, max: 100 }),
        f('perCorner', 'integer', { label: 'Extra studs per corner', default: 2, min: 0, max: 20 }),
        f('openings', 'integer', { label: 'Doors and windows', default: 1, min: 0, max: 100 }),
        f('perOpening', 'integer', { label: 'Extra studs per opening', default: 2, min: 0, max: 20, hint: 'Jack and king studs beside the opening, less the on centre studs the opening removes.' }),
        f('topPlates', 'integer', { label: 'Top plates', default: 2, min: 0, max: 5 }),
        f('bottomPlates', 'integer', { label: 'Bottom plates', default: 1, min: 0, max: 5 }),
        f('stock', 'select', { label: 'Plate stock length', default: '16ft', options: opts([['8ft', '8 ft'], ['10ft', '10 ft'], ['12ft', '12 ft'], ['16ft', '16 ft'], ['2.4m', '2.4 m'], ['3.0m', '3.0 m'], ['3.6m', '3.6 m'], ['4.8m', '4.8 m'], ['6.0m', '6.0 m']]) }),
        f('wastePct', 'number', { label: 'Extra studs for waste', suffix: '%', default: 10, min: 0, max: 100 }),
      ],
      output: {
        headline: i('result', 'Studs to buy'),
        stats: [i('onCentre', 'Studs on centre'), i('extraStuds', 'Extra studs for corners and openings'), i('net', 'Studs without the waste'), q('plateLength', 'Plate length in all'), i('plates', 'Plate pieces'), i('perRow', 'Pieces per plate row'), t('stock', 'Plate stock length'), i('total', 'Studs and plate pieces')],
      },
      answer: 'Studs on centre = wall length / spacing + 1. A 20 ft wall at 16 in centres takes 240 / 16 + 1 = 16 studs; 2 extra for each of 2 corners and 2 for one opening make 22, or 25 with 10% for waste. Two top plates and one bottom plate are 60 ft of plate: 6 pieces of 16 ft.',
      method: [
        'Studs on centre = wall length / spacing, rounded down, + 1 for the end. Extra studs = corners x studs per corner + openings x studs per opening. Studs to buy = (on centre + extra) x (1 + waste %), rounded up.',
        'Plate length = (top plates + bottom plates) x wall length; pieces per row = wall length / stock length, rounded up.',
      ],
      limits: [
        'Headers, sills, cripple studs, blocking and sheathing are not counted; framing rules for spacing, corners and openings depend on your building code and design.',
        'Stud length is not checked: buy studs to suit the wall height.',
      ],
      examples: [
        { id: 'twenty-ft', title: '20 ft wall at 16 in centres, 2 corners, 1 opening', input: { unit: 'us', length: 20, spacing: 16, corners: 2, perCorner: 2, openings: 1, perOpening: 2, topPlates: 2, bottomPlates: 1, stock: '16ft', wastePct: 10 } },
        { id: 'metric', title: '6 m wall at 400 mm centres', input: { unit: 'metric', length: 6, spacing: 400, corners: 2, perCorner: 2, openings: 1, perOpening: 2, topPlates: 2, bottomPlates: 1, stock: '4.8m', wastePct: 10 } },
        { id: 'wide-spacing', title: '32 ft wall at 24 in centres, 2 windows', input: { unit: 'us', length: 32, spacing: 24, corners: 2, perCorner: 2, openings: 2, perOpening: 2, topPlates: 2, bottomPlates: 1, stock: '16ft', wastePct: 10 } },
      ],
      related: ['board-foot-calculator', 'drywall-calculator', 'plywood-calculator', 'lumber-weight-calculator'],
    },
    // ---- 8. Angle of elevation ---------------------------------------------------------
    {
      ...common, id: 'BP008', slug: 'angle-of-elevation-calculator', fn: 'bpAngleElevation',
      sourceIds: [], sources: [],
      name: 'Angle of Elevation Calculator', line: 'Angle, height or distance to the top of an object',
      title: 'Angle of Elevation Calculator: Height of a Tree | LIVDAR',
      description: 'Find the angle of elevation to the top of a tree, building or hill, its height from the angle and your distance, or the distance, allowing for your eye height.',
      h1: 'Angle of elevation calculator',
      intro: 'Stand on level ground, measure your distance to the base and sight the top. Enter your eye height so the triangle starts at your eye, not at the ground.',
      inputs: [
        f('find', 'select', { label: 'Find', default: 'height', options: opts([['height', 'Height of the object'], ['angle', 'Angle of elevation'], ['distance', 'Distance to the object']]) }),
        f('height', 'number', { label: 'Height of the object', default: 15.6, exclusiveMin: 0, max: 1000000, crossCheck: true, ...show('find', 'angle', 'distance') }),
        f('distance', 'number', { label: 'Horizontal distance to the object', default: 20, exclusiveMin: 0, max: 1000000, ...show('find', 'height', 'angle') }),
        f('angle', 'number', { label: 'Angle of elevation', suffix: '°', default: 35, exclusiveMin: 0, max: 89.9, ...show('find', 'height', 'distance') }),
        f('eye', 'number', { label: 'Your eye height above the ground', default: 1.6, min: 0, max: 1000000 }),
        f('unit', 'select', { label: 'Length unit', default: 'm', options: opts([['m', 'metres (m)'], ['ft', 'feet (ft)']]), presets: { m: { height: 15.6, distance: 20, eye: 1.6 }, ft: { height: 51, distance: 65, eye: 5.25 } } }),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [q('angle', 'Angle of elevation'), q('height', 'Height of the object'), q('distance', 'Horizontal distance'), q('rise', 'Height above your eye'), q('sight', 'Line of sight to the top'), q('grade', 'Same slope as a grade')],
        table: { path: 'rows', columns: [{ path: 'angle', label: 'Angle', format: 'qty' }, { path: 'height', label: 'Height at your distance', format: 'qty' }] },
      },
      answer: 'The angle of elevation satisfies tan(angle) = (height - eye height) / distance. Standing 20 m from a tree, sighting its top at 35° with your eye 1.6 m above the ground, the tree is 1.6 + 20 x tan 35° = 1.6 + 14.00 = 15.60 m tall. Looking up at a 15.6 m top from 20 m gives 34.99°.',
      method: [
        'Angle = arctan((H - e) / D); height H = e + D x tan(angle); distance D = (H - e) / tan(angle), with e the eye height.',
        'The line of sight is √((H - e)² + D²). The angle of depression from the top down to your eye is the same angle.',
      ],
      limits: [
        'The ground between you and the object is taken as level, and the top as straight above the base you measured to.',
        'A small error in the angle makes a large error near 90°: stand at a distance about equal to the height for the best result.',
      ],
      examples: [
        { id: 'tree', title: 'Tree top at 35° from 20 m away', input: { find: 'height', distance: 20, angle: 35, eye: 1.6, unit: 'm' } },
        { id: 'angle', title: 'Angle to a 15.6 m top from 20 m', input: { find: 'angle', height: 15.6, distance: 20, eye: 1.6, unit: 'm' } },
        { id: 'flagpole', title: 'How far from a 40 ft flagpole to see its top at 30°?', input: { find: 'distance', height: 40, angle: 30, eye: 5.25, unit: 'ft' } },
      ],
      related: ['right-triangle-calculator', 'trig-calculator', 'grade-percentage-calculator', 'bearing-calculator'],
    },
    // ---- 9. CFM --------------------------------------------------------------------
    {
      ...common, id: 'BP009', slug: 'cfm-calculator', fn: 'bpCfm',
      sourceIds: ['nistUnits'], sources: [NIST],
      name: 'CFM Calculator', line: 'Room airflow from air changes per hour',
      title: 'CFM Calculator: Airflow from Air Changes per Hour | LIVDAR',
      description: 'Airflow a room needs in CFM, m³/h and L/s for a number of air changes per hour, or the air changes a fan gives, from the room length, width and ceiling height.',
      h1: 'CFM calculator (air changes per hour)',
      intro: 'Enter the room size and the air changes per hour (ACH) you want, or the fan airflow to see how many air changes it gives.',
      inputs: [
        f('find', 'select', { label: 'Find', default: 'airflow', options: opts([['airflow', 'Airflow for an ACH'], ['ach', 'ACH from a fan airflow']]) }),
        f('unit', 'select', { label: 'Units', default: 'ft', options: opts([['ft', 'Feet (room in ft, airflow in CFM)'], ['m', 'Metres (room in m, airflow in m³/h)']]), presets: { ft: { length: 15, width: 12, height: 8, airflow: 144 }, m: { length: 4.5, width: 3.6, height: 2.4, airflow: 240 } } }),
        f('length', 'number', { label: 'Room length', default: 15, exclusiveMin: 0, max: 1000 }),
        f('width', 'number', { label: 'Room width', default: 12, exclusiveMin: 0, max: 1000 }),
        f('height', 'number', { label: 'Ceiling height', default: 8, exclusiveMin: 0, max: 1000 }),
        f('ach', 'number', { label: 'Air changes per hour (ACH)', default: 6, exclusiveMin: 0, max: 1000, ...show('find', 'airflow') }),
        f('airflow', 'number', { label: 'Fan airflow (CFM or m³/h)', default: 144, exclusiveMin: 0, max: 10000000, ...show('find', 'ach') }),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [q('cfm', 'Airflow in CFM'), q('m3h', 'Airflow in m³/h'), q('ls', 'Airflow in L/s'), q('ach', 'Air changes per hour'), q('volume', 'Room volume'), q('minutes', 'Minutes per air change')],
        table: { path: 'rows', columns: [{ path: 'ach', label: 'Air changes', format: 'qty' }, { path: 'cfm', label: 'CFM', format: 'qty' }, { path: 'm3h', label: 'm³/h', format: 'qty' }] },
      },
      answer: 'Airflow in CFM = room volume in ft³ x air changes per hour / 60. A 15 x 12 ft room with an 8 ft ceiling holds 1,440 ft³, so 6 air changes an hour need 1,440 x 6 / 60 = 144 CFM, which is 244.7 m³/h or 68.0 L/s: one air change every 10 minutes.',
      method: [
        'Volume = length x width x height. CFM = volume (ft³) x ACH / 60; m³/h = volume (m³) x ACH; L/s = m³/h / 3.6.',
        'ACH from a fan = airflow per hour / volume. 1 ft³ = 0.028316846592 m³ (NIST SP 811).',
      ],
      limits: [
        'The air changes you need depend on the room use and on your ventilation code or standard: enter the figure that applies.',
        'The fan rating is at zero pressure; ducts, filters and grilles reduce the real airflow. Duct sizing is not covered.',
      ],
      examples: [
        { id: 'bedroom', title: '15 x 12 ft room, 8 ft ceiling, 6 ACH', input: { find: 'airflow', unit: 'ft', length: 15, width: 12, height: 8, ach: 6 } },
        { id: 'metric', title: '4.5 x 3.6 m room, 2.4 m ceiling, 4 ACH', input: { find: 'airflow', unit: 'm', length: 4.5, width: 3.6, height: 2.4, ach: 4 } },
        { id: 'fan', title: 'Air changes from a 110 CFM fan in a 10 x 8 x 8 ft room', input: { find: 'ach', unit: 'ft', length: 10, width: 8, height: 8, airflow: 110 } },
      ],
      related: ['btu-calculator', 'cubic-meter-calculator', 'heating-cost-calculator', 'square-footage-calculator'],
    },
    // ---- 10. Concrete weight -----------------------------------------------------------
    {
      ...common, id: 'BP010', slug: 'concrete-weight-calculator', fn: 'bpConcreteWeight',
      sourceIds: ['nistUnits'], sources: [EC1, NIST],
      name: 'Concrete Weight Calculator', line: 'Weight of a slab, column or volume of concrete',
      title: 'Concrete Weight Calculator: kg, Tonnes, Pounds | LIVDAR',
      description: 'Weight of concrete for a slab, a round column or a known volume, plain or reinforced, hardened or fresh, in kg, tonnes, pounds and US tons, from Eurocode densities.',
      h1: 'Concrete weight calculator',
      intro: 'Pick the shape and enter its size, or enter the volume straight away. Choose plain or reinforced concrete, or enter the density of your mix.',
      inputs: [
        f('unit', 'select', {
          label: 'Units', default: 'metric', options: opts([['metric', 'Metric (m, cm, m³, kg/m³)'], ['us', 'US (ft, in, yd³, lb/ft³)']]),
          presets: { metric: { length: 4, width: 3, thickness: 10, diameter: 30, height: 3, volume: 1.2, density: 2400 }, us: { length: 12, width: 10, thickness: 4, diameter: 12, height: 10, volume: 1.5, density: 150 } },
        }),
        f('shape', 'select', { label: 'Shape', default: 'slab', options: opts([['slab', 'Slab or rectangular block'], ['column', 'Round column'], ['volume', 'A volume I know']]) }),
        f('length', 'number', { label: 'Length (m or ft)', default: 4, exclusiveMin: 0, max: 1000, ...show('shape', 'slab') }),
        f('width', 'number', { label: 'Width (m or ft)', default: 3, exclusiveMin: 0, max: 1000, ...show('shape', 'slab') }),
        f('thickness', 'number', { label: 'Thickness (cm or in)', default: 10, exclusiveMin: 0, max: 1000, ...show('shape', 'slab') }),
        f('diameter', 'number', { label: 'Diameter (cm or in)', default: 30, exclusiveMin: 0, max: 1000, ...show('shape', 'column') }),
        f('height', 'number', { label: 'Height (m or ft)', default: 3, exclusiveMin: 0, max: 1000, ...show('shape', 'column') }),
        f('volume', 'number', { label: 'Volume (m³ or yd³)', default: 1.2, exclusiveMin: 0, max: 1000000, ...show('shape', 'volume') }),
        f('count', 'integer', { label: 'How many', default: 1, min: 1, max: 10000 }),
        f('type', 'select', { label: 'Concrete', default: 'plain', options: opts([['plain', 'Plain, hardened (2,400 kg/m³)'], ['reinforced', 'Reinforced, hardened (2,500 kg/m³)'], ['freshPlain', 'Plain, fresh (2,500 kg/m³)'], ['freshReinforced', 'Reinforced, fresh (2,600 kg/m³)'], ['custom', 'Other (enter the density)']]) }),
        f('density', 'number', { label: 'Density (kg/m³ or lb/ft³)', default: 2400, exclusiveMin: 0, max: 5000, ...show('type', 'custom') }),
      ],
      output: {
        headline: q('result', 'Weight'),
        stats: [q('kg', 'In kilograms'), q('tonnes', 'In tonnes'), q('lb', 'In pounds'), q('shortTons', 'In US tons'), q('kn', 'Load (weight force)'), q('m3', 'Volume'), q('yd3', 'Volume in yd³'), q('density', 'Density used'), q('densityLb', 'Density in lb/ft³')],
        table: { path: 'rows', columns: [{ path: 'label', label: 'Concrete', format: 'text' }, { path: 'density', label: 'Density', format: 'qty' }, { path: 'weight', label: 'Weight', format: 'qty' }] },
      },
      answer: 'Weight = volume x density. A plain concrete slab 4 m x 3 m x 10 cm is 1.2 m³; at 2,400 kg/m³ it weighs 2,880 kg (2.88 t or 6,349 lb), a load of 28.2 kN. One cubic yard of reinforced concrete at 2,500 kg/m³ weighs 1,911 kg, or 4,214 lb.',
      method: [
        'Volume: slab = length x width x thickness; column = π/4 x diameter² x height; times how many.',
        'Density of normal-weight concrete (EN 1991-1-1, Table A.1): 24 kN/m³ plain, 25 kN/m³ reinforced, 1 kN/m³ more while fresh, used as 2,400, 2,500 and 2,600 kg/m³.',
        'Load in kN = mass x 9.80665 m/s² / 1,000. 1 yd³ = 0.764554857984 m³ and 1 lb = 0.45359237 kg (NIST SP 811).',
      ],
      limits: [
        'Lightweight and heavyweight concretes, and mixes with a lot of steel, differ: enter the density from the mix design for those.',
        'This is the dead weight only, not a check that a floor, trailer or crane can carry it.',
      ],
      examples: [
        { id: 'slab', title: 'Plain slab 4 x 3 m, 10 cm thick', input: { unit: 'metric', shape: 'slab', length: 4, width: 3, thickness: 10, count: 1, type: 'plain' } },
        { id: 'yard', title: 'One cubic yard of reinforced concrete', input: { unit: 'us', shape: 'volume', volume: 1, count: 1, type: 'reinforced' } },
        { id: 'columns', title: 'Four round columns 12 in across and 10 ft tall', input: { unit: 'us', shape: 'column', diameter: 12, height: 10, count: 4, type: 'reinforced' } },
      ],
      related: ['concrete-calculator', 'concrete-block-calculator', 'density-calculator', 'kg-to-lbs'],
    },
    // ---- 11. Spiral staircase ----------------------------------------------------------
    {
      ...common, id: 'BP011', slug: 'spiral-staircase-calculator', fn: 'bpSpiralStair',
      sourceIds: ['nistUnits'], sources: [NIST],
      name: 'Spiral Staircase Calculator', line: 'Risers, tread angle, walkline depth and headroom',
      title: 'Spiral Staircase Calculator: Treads and Headroom | LIVDAR',
      description: 'Plan a spiral staircase: number of risers and treads, riser height, the turn of each step, tread depth on the walkline and at the edge, clear width and headroom.',
      h1: 'Spiral staircase calculator',
      intro: 'Enter the floor to floor height, the tallest riser you want, the stair diameter, the centre pole and how far the stair turns from the bottom step to the landing.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'mm', options: opts([['mm', 'Millimetres (mm)'], ['in', 'Inches (in)']]), presets: { mm: { totalRise: 2700, targetRiser: 220, diameter: 1600, pole: 120, walkline: 300, treadThick: 40 }, in: { totalRise: 108, targetRiser: 9.5, diameter: 60, pole: 4, walkline: 12, treadThick: 1.5 } } }),
        f('totalRise', 'number', { label: 'Floor to floor height', default: 2700, exclusiveMin: 0, max: 100000 }),
        f('targetRiser', 'number', { label: 'Tallest riser you want', default: 220, exclusiveMin: 0, max: 1000 }),
        f('diameter', 'number', { label: 'Stair diameter', default: 1600, exclusiveMin: 0, max: 100000 }),
        f('pole', 'number', { label: 'Centre pole diameter', default: 120, min: 0, max: 100000, crossCheck: true }),
        f('rotation', 'number', { label: 'Turn from the bottom step to the landing', suffix: '°', default: 360, min: 90, max: 1080 }),
        f('walkline', 'number', { label: 'Walkline distance from the pole', default: 300, min: 0, max: 100000, hint: 'Where the tread depth is measured: often 300 mm or 12 in from the narrow end.' }),
        f('treadThick', 'number', { label: 'Tread thickness', default: 40, min: 0, max: 1000 }),
      ],
      output: {
        headline: i('result', 'Risers'),
        stats: [i('treads', 'Treads (the landing is the last step)'), q('riser', 'Riser height'), q('riserOther', 'Riser height in the other unit'), q('theta', 'Turn per step'), q('walkDepth', 'Tread depth on the walkline'), q('outerDepth', 'Tread depth at the outer edge'), q('width', 'Clear width (pole to edge)'), q('headroom', 'Headroom under the tread one turn above'), q('perTurn', 'Steps per full turn')],
        table: { path: 'rows', columns: [{ path: 'risers', label: 'Risers', format: 'int' }, { path: 'riser', label: 'Riser height', format: 'qty' }, { path: 'theta', label: 'Turn per step', format: 'qty' }, { path: 'walk', label: 'Walkline depth', format: 'qty' }, { path: 'headroom', label: 'Headroom', format: 'qty' }] },
      },
      answer: 'A floor to floor height of 2,700 mm with risers of at most 220 mm needs 13 risers of 207.7 mm, so 12 treads and the landing. Turning 360°, each step turns 27.7°. On a 1,600 mm stair with a 120 mm pole, the tread is 174 mm deep on the walkline 300 mm from the pole and 387 mm at the outer edge, and the headroom under a 40 mm tread one turn above is 2,660 mm.',
      method: [
        'Risers = total rise / tallest riser, rounded up; riser height = total rise / risers; treads = risers - 1 (the landing is the last step).',
        'Turn per step = total turn / risers. Tread depth at radius r = 2π r x turn per step / 360°, with the walkline radius = pole radius + walkline distance.',
        'Headroom = riser height x steps per full turn (360° / turn per step) - tread thickness; clear width = (diameter - pole) / 2.',
      ],
      limits: [
        'Building rules set the minimum clear width, tread depth on the walkline, maximum riser and headroom for spiral stairs, and may limit where they are allowed: check the rules that apply to you.',
        'Handrails, balusters, the landing size and the floor opening are not designed here.',
      ],
      examples: [
        { id: 'metric', title: '2,700 mm rise, 1,600 mm stair, one full turn', input: { unit: 'mm', totalRise: 2700, targetRiser: 220, diameter: 1600, pole: 120, rotation: 360, walkline: 300, treadThick: 40 } },
        { id: 'us', title: '108 in rise, 5 ft stair, risers up to 9.5 in', input: { unit: 'in', totalRise: 108, targetRiser: 9.5, diameter: 60, pole: 4, rotation: 360, walkline: 12, treadThick: 1.5 } },
        { id: 'tighter', title: 'Same metric stair turning 270°', input: { unit: 'mm', totalRise: 2700, targetRiser: 220, diameter: 1600, pole: 120, rotation: 270, walkline: 300, treadThick: 40 } },
      ],
      related: ['stair-calculator', 'circle-calculator', 'baluster-calculator', 'arch-calculator'],
    },
    // ---- 12. Arch ------------------------------------------------------------------
    {
      ...common, id: 'BP012', slug: 'arch-calculator', fn: 'bpArch',
      sourceIds: [], sources: [],
      name: 'Arch Calculator', line: 'Radius, arc length and area of a circular arch',
      title: 'Arch Calculator: Radius, Arc Length, Area | LIVDAR',
      description: 'Radius, central angle, arc length and area of a circular segment arch from its span and rise, the outer arc of the arch ring, and heights along the span for a template.',
      h1: 'Arch calculator (circular segment arch)',
      intro: 'Enter the span (the width of the opening) and the rise (the height of the crown above the springing line). Add the ring depth to get the outer arc and the ring area.',
      inputs: [
        f('span', 'number', { label: 'Span (opening width)', default: 3, exclusiveMin: 0, max: 100000 }),
        f('rise', 'number', { label: 'Rise (crown height above the springing line)', default: 0.5, exclusiveMin: 0, max: 100000 }),
        f('thickness', 'number', { label: 'Arch ring depth (optional)', default: 0.2, min: 0, max: 100000 }),
        f('unit', 'select', { label: 'Unit', default: 'm', options: opts([['m', 'metres (m)'], ['cm', 'centimetres (cm)'], ['mm', 'millimetres (mm)'], ['ft', 'feet (ft)'], ['in', 'inches (in)']]) }),
      ],
      output: {
        headline: q('result', 'Radius'),
        stats: [q('angle', 'Central angle'), q('arc', 'Arc length (inner)'), q('area', 'Area under the arch'), q('diameter', 'Diameter of the circle'), q('centre', 'Centre below the springing line'), q('outerArc', 'Outer arc length'), q('ringArea', 'Area of the arch ring'), t('shape', 'Shape')],
        table: { path: 'rows', columns: [{ path: 'x', label: 'Distance from the left springing', format: 'qty' }, { path: 'y', label: 'Height of the arch', format: 'qty' }] },
      },
      answer: 'For a circular arch, radius = (span² / 4 + rise²) / (2 x rise). An opening 3 m wide with a 0.5 m rise has a radius of (2.25 + 0.25) / 1 = 2.5 m and a central angle of 73.74°, so the arc is 2.5 x 1.287 = 3.22 m long and the area under it 1.02 m². With a 0.2 m deep ring, the outer arc is 3.47 m.',
      method: [
        'Radius r = (s² / 4 + h²) / (2h) for span s and rise h; the centre lies r - h below the springing line.',
        'Central angle θ = 2 x atan2(s / 2, r - h); arc = r x θ; area under the arch = r² / 2 x (θ - sin θ); ring area = θ / 2 x ((r + t)² - r²).',
        'Template heights: y(x) = √(r² - (x - s / 2)²) - (r - h) at a distance x from the left springing point.',
      ],
      limits: [
        'For a circular arch only: elliptical, parabolic, pointed (Gothic) and basket handle arches have other shapes.',
        'Geometry only: the arch is not checked for loads, thrust or the support it needs while it is built.',
      ],
      examples: [
        { id: 'segment', title: '3 m span, 0.5 m rise, 0.2 m ring', input: { span: 3, rise: 0.5, thickness: 0.2, unit: 'm' } },
        { id: 'half-circle', title: 'Semicircular arch over a 36 in door', input: { span: 36, rise: 18, thickness: 4, unit: 'in' } },
        { id: 'flat', title: 'Shallow window head: 120 cm span, 10 cm rise', input: { span: 120, rise: 10, thickness: 0, unit: 'cm' } },
      ],
      related: ['circle-calculator', 'area-calculator', 'concrete-block-calculator', 'spiral-staircase-calculator'],
    },
    // ---- 13. Balusters -----------------------------------------------------------------
    {
      ...common, id: 'BP013', slug: 'baluster-calculator', fn: 'bpBaluster',
      sourceIds: [], sources: [],
      name: 'Baluster Calculator', line: 'Number of balusters and equal spacing for a railing',
      title: 'Baluster Calculator: How Many and the Spacing | LIVDAR',
      description: 'How many balusters a railing section needs so no gap exceeds your limit, the equal gap between them, the on centre spacing and where each one goes along the rail.',
      h1: 'Baluster calculator (spindle spacing)',
      intro: 'Enter the clear length between posts, the baluster width and the largest gap your rules allow. The balusters are spread out with equal gaps, including at each post.',
      inputs: [
        f('railLength', 'number', { label: 'Clear length between posts', default: 72, exclusiveMin: 0, max: 100000 }),
        f('balWidth', 'number', { label: 'Baluster width', default: 1.5, exclusiveMin: 0, max: 1000 }),
        f('maxGap', 'number', { label: 'Largest gap allowed', default: 4, exclusiveMin: 0, max: 1000, hint: 'Use the limit in your local building rules.' }),
        f('sections', 'integer', { label: 'Equal sections', default: 1, min: 1, max: 100 }),
        f('unit', 'select', { label: 'Unit', default: 'in', options: opts([['in', 'inches (in)'], ['cm', 'centimetres (cm)'], ['mm', 'millimetres (mm)']]), presets: { in: { railLength: 72, balWidth: 1.5, maxGap: 4 }, cm: { railLength: 180, balWidth: 4, maxGap: 10 }, mm: { railLength: 1800, balWidth: 40, maxGap: 100 } } }),
      ],
      output: {
        headline: i('result', 'Balusters in all'),
        stats: [i('perSection', 'Balusters per section'), q('gap', 'Equal gap'), q('onCentre', 'On centre spacing'), q('firstCentre', 'Centre of the first baluster from the post'), q('maxGap', 'Largest gap allowed')],
        table: { path: 'rows', columns: [{ path: 'n', label: 'Baluster', format: 'int' }, { path: 'from', label: 'Edge from the post', format: 'qty' }, { path: 'centre', label: 'Centre from the post', format: 'qty' }] },
      },
      answer: 'Balusters = (rail length - gap) / (baluster width + gap), rounded up. A 72 in section with 1.5 in balusters and gaps of at most 4 in needs (72 - 4) / 5.5 = 12.4, so 13 balusters. The equal gap is then (72 - 13 x 1.5) / 14 = 3.75 in, which puts them at 5.25 in centres.',
      method: [
        'n = (L - g) / (w + g), rounded up, for clear length L, baluster width w and largest gap g.',
        'Equal gap = (L - n x w) / (n + 1); on centre spacing = gap + w; the k-th baluster starts k x gap + (k - 1) x w from the post.',
      ],
      limits: [
        'Railings on stairs are measured along the rake; balusters cut at an angle can leave a triangle at the bottom that has its own rule.',
        'Rail height, strength and the gap limit are set by local building rules: enter the limit that applies.',
      ],
      examples: [
        { id: 'six-ft', title: '72 in section, 1.5 in balusters, 4 in gaps', input: { railLength: 72, balWidth: 1.5, maxGap: 4, sections: 1, unit: 'in' } },
        { id: 'metric', title: '1,800 mm section, 40 mm balusters, 100 mm gaps', input: { railLength: 1800, balWidth: 40, maxGap: 100, sections: 1, unit: 'mm' } },
        { id: 'deck', title: 'Eight 6 ft sections of 2 in balusters', input: { railLength: 70.5, balWidth: 2, maxGap: 4, sections: 8, unit: 'in' } },
      ],
      related: ['deck-calculator', 'fence-calculator', 'stair-calculator', 'deck-stain-calculator'],
    },
    // ---- 14. Carpet ------------------------------------------------------------------
    {
      ...common, id: 'BP014', slug: 'carpet-calculator', fn: 'bpCarpet',
      sourceIds: ['nistUnits'], sources: [NIST],
      name: 'Carpet Calculator', line: 'Length of carpet to buy off the roll, room by room',
      title: 'Carpet Calculator: Roll Length, ft², yd² and m² | LIVDAR',
      description: 'How much carpet to buy off a 12 ft, 15 ft, 4 m or 5 m roll: strips per room, the length to cut, the area bought in ft², yd² or m², the seams and the offcut.',
      h1: 'Carpet calculator',
      intro: 'Add each room as length x width and pick the roll width. Each room is covered with strips laid whichever way uses less carpet, with a trim allowance on every cut.',
      inputs: [
        f('unit', 'select', {
          label: 'Units', default: 'ft', options: opts([['ft', 'Feet (ft, ft², yd²)'], ['m', 'Metres (m, m²)']]),
          presets: { ft: { rooms: [{ label: 'r1', length: 15, width: 12 }, { label: 'r2', length: 10, width: 14 }], roll: '12ft', trim: 0.25 }, m: { rooms: [{ label: 'r1', length: 4.5, width: 3.6 }, { label: 'r2', length: 3, width: 4.2 }], roll: '4m', trim: 0.1 } },
        }),
        f('rooms', 'list', {
          label: 'Rooms (length and width)', minItems: 1, maxItems: 10,
          default: [{ label: 'r1', length: 15, width: 12 }, { label: 'r2', length: 10, width: 14 }],
          item: [
            f('label', 'select', { label: 'Room', options: rowKeys('r', 'Room', 10) }),
            f('length', 'number', { label: 'Length', exclusiveMin: 0, max: 1000 }),
            f('width', 'number', { label: 'Width', exclusiveMin: 0, max: 1000 }),
          ],
        }),
        f('roll', 'select', { label: 'Roll width', default: '12ft', options: opts([['12ft', '12 ft'], ['15ft', '15 ft'], ['4m', '4 m'], ['5m', '5 m']]) }),
        f('trim', 'number', { label: 'Trim allowance per cut (ft or m)', default: 0.25, min: 0, max: 10 }),
      ],
      output: {
        headline: q('result', 'Length off the roll'),
        stats: [q('bought', 'Carpet bought'), q('boughtYd', 'Carpet bought in the other unit'), q('area', 'Floor area'), q('waste', 'Offcut share'), i('seams', 'Seams'), q('rollWidth', 'Roll width')],
        table: { path: 'rows', columns: [{ path: 'label', label: 'Room', format: 'text' }, { path: 'strips', label: 'Strips', format: 'int' }, { path: 'cut', label: 'Cut length', format: 'qty' }, { path: 'linear', label: 'Length off the roll', format: 'qty' }, { path: 'area', label: 'Floor area', format: 'qty' }] },
      },
      answer: 'Carpet comes off a roll of fixed width, so you buy length. With a 12 ft roll and 3 in of trim, a 15 x 12 ft room takes one strip of 15.25 ft, and a 10 x 14 ft room one strip of 14.25 ft laid across it: 29.5 ft of roll, or 354 ft² (39.33 yd²) for 320 ft² of floor, a 9.6% offcut.',
      method: [
        'For each room, strips = room width / roll width, rounded up, each cut to the room length + trim; the same is tried the other way round and the shorter total is used.',
        'Carpet bought = total length off the roll x roll width; offcut share = (bought - floor area) / bought. 1 yd² = 9 ft², 1 ft = 0.3048 m (NIST SP 811).',
      ],
      limits: [
        'Pattern repeat and pile direction can force all strips the same way and add length; ask the supplier for patterned carpet.',
        'Offcuts from one room are not reused in another, and stairs, underlay and gripper are not counted.',
      ],
      examples: [
        { id: 'two-rooms', title: 'Rooms of 15 x 12 ft and 10 x 14 ft, 12 ft roll', input: { unit: 'ft', rooms: [{ label: 'r1', length: 15, width: 12 }, { label: 'r2', length: 10, width: 14 }], roll: '12ft', trim: 0.25 } },
        { id: 'metric', title: 'Rooms of 4.5 x 3.6 m and 3 x 4.2 m, 4 m roll', input: { unit: 'm', rooms: [{ label: 'r1', length: 4.5, width: 3.6 }, { label: 'r2', length: 3, width: 4.2 }], roll: '4m', trim: 0.1 } },
        { id: 'wide-room', title: 'Living room of 20 x 16 ft on a 12 ft roll', input: { unit: 'ft', rooms: [{ label: 'r1', length: 20, width: 16 }], roll: '12ft', trim: 0.25 } },
      ],
      related: ['flooring-calculator', 'square-footage-calculator', 'tile-calculator', 'square-feet-to-square-meters'],
    },
    // ---- 15. Deck stain ---------------------------------------------------------------
    {
      ...common, id: 'BP015', slug: 'deck-stain-calculator', fn: 'bpDeckStain',
      sourceIds: ['nistUnits'], sources: [NIST],
      name: 'Deck Stain Calculator', line: 'Gallons or litres of stain for a deck and railing',
      title: 'Deck Stain Calculator: Gallons or Litres to Buy | LIVDAR',
      description: 'How much deck stain or oil to buy for the deck boards and railings: the area, the coats and the coverage on the can give the gallons or litres and the cans.',
      h1: 'Deck stain calculator',
      intro: 'Enter the deck size, any railing length and height, the number of coats and the coverage printed on the can for your wood. Rough or weathered wood soaks up more.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'us', options: opts([['us', 'US (ft, ft² per US gallon)'], ['metric', 'Metric (m, m² per litre)']]), presets: { us: { length: 16, width: 12, railLength: 0, railHeight: 3, coverage: 250, can: 'gal1' }, metric: { length: 5, width: 4, railLength: 0, railHeight: 0.9, coverage: 6, can: 'l25' } } }),
        f('length', 'number', { label: 'Deck length (ft or m)', default: 16, exclusiveMin: 0, max: 1000 }),
        f('width', 'number', { label: 'Deck width (ft or m)', default: 12, exclusiveMin: 0, max: 1000 }),
        f('railLength', 'number', { label: 'Railing length (ft or m)', default: 0, min: 0, max: 10000 }),
        f('railHeight', 'number', { label: 'Railing height (ft or m)', default: 3, min: 0, max: 10 }),
        f('coats', 'integer', { label: 'Coats', default: 2, min: 1, max: 5 }),
        f('coverage', 'number', { label: 'Coverage on the can (ft² per gallon or m² per litre)', default: 250, exclusiveMin: 0, max: 2000 }),
        f('can', 'select', { label: 'Can size', default: 'gal1', options: opts([['gal1', '1 US gallon'], ['gal5', '5 US gallons'], ['l1', '1 litre'], ['l25', '2.5 litres'], ['l5', '5 litres'], ['l10', '10 litres']]) }),
      ],
      output: {
        headline: q('result', 'Stain needed'),
        stats: [i('cans', 'Cans to buy'), t('can', 'Can size'), q('litres', 'In litres'), q('usgal', 'In US gallons'), q('deck', 'Deck area'), q('rail', 'Railing area (both faces)'), q('area', 'Area to stain'), q('areaOther', 'Area in the other unit'), q('coated', 'Area times coats')],
        table: { path: 'rows', columns: [{ path: 'coats', label: 'Coats', format: 'int' }, { path: 'amount', label: 'Stain', format: 'qty' }, { path: 'cans', label: 'Cans', format: 'int' }] },
      },
      answer: 'Stain = area x coats / coverage. A 16 x 12 ft deck is 192 ft²; two coats at 250 ft² per gallon take 192 x 2 / 250 = 1.54 US gallons, so 2 one gallon cans. Adding 40 ft of 3 ft railing, counted on both faces (240 ft²), raises it to 3.46 gallons: 4 cans.',
      method: [
        'Area = deck length x width + railing length x height x 2 (both faces). Stain = area x coats / coverage per gallon or litre.',
        'Cans = stain / can size, rounded up; 1 US gallon = 3.785411784 L (NIST SP 811).',
      ],
      limits: [
        'Coverage varies with the wood, its age and the product: use the figure on the can, and test a small area first.',
        'Railings are counted as solid panels, which is generous for open balusters; stairs, joists and fascia are not included.',
      ],
      examples: [
        { id: 'deck', title: '16 x 12 ft deck, two coats', input: { unit: 'us', length: 16, width: 12, railLength: 0, railHeight: 3, coats: 2, coverage: 250, can: 'gal1' } },
        { id: 'with-rail', title: 'Same deck with 40 ft of 3 ft railing', input: { unit: 'us', length: 16, width: 12, railLength: 40, railHeight: 3, coats: 2, coverage: 250, can: 'gal1' } },
        { id: 'metric', title: '5 x 4 m deck, 2 coats at 6 m² per litre', input: { unit: 'metric', length: 5, width: 4, railLength: 0, railHeight: 0.9, coats: 2, coverage: 6, can: 'l25' } },
      ],
      related: ['deck-calculator', 'paint-calculator', 'baluster-calculator', 'fence-calculator'],
    },
    // ---- 16. Metal weight ----------------------------------------------------------------
    {
      ...common, id: 'BP016', slug: 'metal-weight-calculator', fn: 'bpMetalWeight',
      sourceIds: ['nistUnits'], sources: [EC_METALS, EC1, NIST_XRAY, NIST],
      name: 'Metal Weight Calculator', line: 'Weight of plate, bar and tube in steel, aluminium and more',
      title: 'Metal Weight Calculator: Plate, Bar and Tube | LIVDAR',
      description: 'Weight of metal plate, round, square or hex bar and round or rectangular tube in steel, stainless, aluminium, copper, brass and more, per piece and per metre or ft.',
      h1: 'Metal weight calculator',
      intro: 'Pick the shape and the metal, then enter the section sizes and the length. Choose Other to use the density from your supplier\'s data sheet.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'metric', options: opts([['metric', 'Metric (section in mm, length in m, kg)'], ['us', 'US (section in inches, length in ft, lb)']]), presets: { metric: { a: 1000, b: 50, t: 10, length: 2, density: 7850 }, us: { a: 40, b: 2, t: 0.375, length: 6, density: 490 } } }),
        f('shape', 'select', { label: 'Shape', default: 'plate', options: opts([['plate', 'Plate, sheet or flat bar'], ['round', 'Round bar'], ['square', 'Square bar'], ['hex', 'Hexagon bar'], ['tube', 'Round tube or pipe'], ['rectTube', 'Rectangular or square tube']]) }),
        f('material', 'select', { label: 'Metal', default: 'steel', options: METAL_OPTIONS }),
        f('density', 'number', { label: 'Density (kg/m³ or lb/ft³)', default: 7850, exclusiveMin: 0, max: 30000, ...show('material', 'custom') }),
        f('a', 'number', { label: 'Width, diameter, side, across flats or outside size', default: 1000, exclusiveMin: 0, max: 100000 }),
        f('b', 'number', { label: 'Height of the rectangular tube', default: 50, exclusiveMin: 0, max: 100000, ...show('shape', 'rectTube') }),
        f('t', 'number', { label: 'Thickness or wall', default: 10, exclusiveMin: 0, max: 100000, crossCheck: true, ...show('shape', 'plate', 'tube', 'rectTube') }),
        f('length', 'number', { label: 'Length (m or ft)', default: 2, exclusiveMin: 0, max: 1000 }),
        f('qty', 'integer', { label: 'Pieces', default: 1, min: 1, max: 100000 }),
      ],
      output: {
        headline: q('result', 'Total weight'),
        stats: [q('kg', 'In kilograms'), q('lb', 'In pounds'), q('each', 'Each piece'), q('perLength', 'Per metre or foot'), q('section', 'Cross section area'), q('volume', 'Volume'), q('density', 'Density used'), q('densityLb', 'Density in lb/ft³')],
        table: { path: 'rows', columns: [{ path: 'label', label: 'Metal', format: 'text' }, { path: 'density', label: 'Density', format: 'qty' }, { path: 'weight', label: 'Same pieces would weigh', format: 'qty' }] },
      },
      answer: 'Weight = cross section x length x density. A steel plate 1,000 mm wide, 10 mm thick and 2 m long is 0.02 m³; at 7,850 kg/m³ it weighs 157 kg (346 lb), or 78.5 kg per metre. A round steel bar 20 mm across and 6 m long weighs π/4 x 0.02² x 6 x 7,850 = 14.8 kg.',
      method: [
        'Sections: plate = width x thickness; round = π/4 x d²; square = a²; hexagon = √3 / 2 x (across flats)²; round tube = π/4 x (D² - (D - 2t)²); rectangular tube = a x b - (a - 2t)(b - 2t).',
        'Densities: steel 7,850 kg/m³ (EN 1993-1-1), stainless 1.4301 and 1.4401 7,900 and 8,000 (EN 10088-1), aluminium 2,700 (EN 1999-1-1), pure metals from NIST (copper 8,960, lead 11,350); brass and cast iron from the middle of the EN 1991-1-1 Table A.4 ranges.',
      ],
      limits: [
        'Alloys vary: a specific brass, bronze, aluminium or cast iron grade can differ by a few percent, so use the supplier\'s density when it matters.',
        'Tubes are taken with sharp corners, angles, channels and beams are not covered, and rolling tolerances are ignored.',
      ],
      examples: [
        { id: 'plate', title: 'Steel plate 1,000 x 10 mm, 2 m long', input: { unit: 'metric', shape: 'plate', material: 'steel', a: 1000, t: 10, length: 2, qty: 1 } },
        { id: 'round-bar', title: 'Round steel bar 20 mm, 6 m', input: { unit: 'metric', shape: 'round', material: 'steel', a: 20, length: 6, qty: 1 } },
        { id: 'alu-tube', title: 'Ten aluminium tubes 2 x 1 in, 1/8 in wall, 8 ft', input: { unit: 'us', shape: 'rectTube', material: 'aluminium', a: 2, b: 1, t: 0.125, length: 8, qty: 10 } },
      ],
      related: ['density-calculator', 'lumber-weight-calculator', 'gold-value-calculator', 'kg-to-lbs'],
    },
    // ---- 17. Soil -------------------------------------------------------------------
    {
      ...common, id: 'BP017', slug: 'soil-calculator', fn: 'bpSoil',
      sourceIds: ['nistUnits'], sources: [NIST],
      name: 'Soil Calculator', line: 'Bags of soil or compost for raised beds and planters',
      title: 'Soil Calculator: Bags for Raised Beds and Pots | LIVDAR',
      description: 'How much soil, compost or potting mix to fill raised beds, planters and pots, in ft³, yd³, litres and m³, and how many bags of 1, 1.5, 2 ft³ or 20 to 70 litres.',
      h1: 'Soil calculator for beds and planters',
      intro: 'Pick a rectangular bed or a round pot, enter its size and soil depth and how many you have. Add an allowance if the mix will settle after watering.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'us', options: opts([['us', 'US (beds in ft, pots and depth in inches)'], ['metric', 'Metric (beds in m, pots and depth in cm)']]), presets: { us: { length: 8, width: 4, diameter: 18, depth: 12, bag: '1.5ft3' }, metric: { length: 2.4, width: 1.2, diameter: 45, depth: 30, bag: '50l' } } }),
        f('shape', 'select', { label: 'Shape', default: 'rect', options: opts([['rect', 'Rectangular bed or box'], ['round', 'Round pot or planter']]) }),
        f('length', 'number', { label: 'Bed length (ft or m)', default: 8, exclusiveMin: 0, max: 1000, ...show('shape', 'rect') }),
        f('width', 'number', { label: 'Bed width (ft or m)', default: 4, exclusiveMin: 0, max: 1000, ...show('shape', 'rect') }),
        f('diameter', 'number', { label: 'Pot diameter (in or cm)', default: 18, exclusiveMin: 0, max: 10000, ...show('shape', 'round') }),
        f('depth', 'number', { label: 'Soil depth (in or cm)', default: 12, exclusiveMin: 0, max: 10000 }),
        f('count', 'integer', { label: 'How many', default: 2, min: 1, max: 1000 }),
        f('bag', 'select', { label: 'Bag size', default: '1.5ft3', options: opts([['1ft3', '1 ft³'], ['1.5ft3', '1.5 ft³'], ['2ft3', '2 ft³'], ['20l', '20 litres'], ['40l', '40 litres'], ['50l', '50 litres'], ['70l', '70 litres']]) }),
        f('extraPct', 'number', { label: 'Extra for settling', suffix: '%', default: 0, min: 0, max: 100 }),
      ],
      output: {
        headline: i('result', 'Bags to buy'),
        stats: [t('bag', 'Bag size'), q('ft3', 'Soil in ft³'), q('yd3', 'Soil in yd³'), q('litres', 'Soil in litres'), q('m3', 'Soil in m³'), q('each', 'Soil for one bed or pot')],
        table: { path: 'rows', columns: [{ path: 'label', label: 'Bag size', format: 'text' }, { path: 'bags', label: 'Bags', format: 'int' }] },
      },
      answer: 'Soil = length x width x depth for each bed. Two raised beds of 8 x 4 ft filled 12 in deep hold 2 x 32 = 64 ft³, which is 2.37 yd³ or 1.81 m³, and takes 43 bags of 1.5 ft³. For larger jobs compare the bags with a bulk delivery priced by the cubic yard or m³.',
      method: [
        'Rectangular bed: length x width x depth; round pot: π/4 x diameter² x depth; times how many, plus the settling allowance.',
        'Bags = volume / bag volume, rounded up. 1 ft³ = 28.3168 L, 1 yd³ = 27 ft³ (NIST SP 811).',
      ],
      limits: [
        'Bags are sold by loose volume; a mix that is pressed down or settles after watering fills less, so add an allowance if you want the bed full.',
        'Tapered pots hold less than a straight one of the same top diameter.',
      ],
      examples: [
        { id: 'raised-beds', title: 'Two raised beds 8 x 4 ft, 12 in deep', input: { unit: 'us', shape: 'rect', length: 8, width: 4, depth: 12, count: 2, bag: '1.5ft3', extraPct: 0 } },
        { id: 'pots', title: 'Six pots 45 cm across, 35 cm deep, 50 L bags', input: { unit: 'metric', shape: 'round', diameter: 45, depth: 35, count: 6, bag: '50l', extraPct: 10 } },
        { id: 'metric-bed', title: 'One bed 2.4 x 1.2 m, 30 cm deep, 70 L bags', input: { unit: 'metric', shape: 'rect', length: 2.4, width: 1.2, depth: 30, count: 1, bag: '70l', extraPct: 0 } },
      ],
      related: ['mulch-calculator', 'gravel-calculator', 'cubic-feet-to-cubic-yards', 'grass-seed-calculator'],
    },
    // ---- 18. Grass seed -----------------------------------------------------------------
    {
      ...common, id: 'BP018', slug: 'grass-seed-calculator', fn: 'bpGrassSeed',
      sourceIds: ['nistUnits'], sources: [PSU_SEED, NIST],
      name: 'Grass Seed Calculator', line: 'Pounds or kilograms of seed for a new lawn',
      title: 'Grass Seed Calculator: Seed for a New Lawn | LIVDAR',
      description: 'How much grass seed a new lawn needs, from its area and the seeding rate of the species (extension service rates for bluegrass, ryegrass and fescues), and the bags.',
      h1: 'Grass seed calculator',
      intro: 'Enter the lawn area and pick the grass. The rates are for a new lawn sown with one species; for a mix, or a rate on your seed bag, choose your own rate.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'us', options: opts([['us', 'US (ft², lb)'], ['metric', 'Metric (m², kg)']]), presets: { us: { area: 5000, bagSize: 10, rate: 7 }, metric: { area: 500, bagSize: 5, rate: 35 } } }),
        f('area', 'number', { label: 'Lawn area (ft² or m²)', default: 5000, exclusiveMin: 0, max: 100000000 }),
        f('species', 'select', { label: 'Grass', default: 'tallFescue', options: opts([['tallFescue', 'Tall fescue, turf type (6 to 8 lb)'], ['kbg', 'Kentucky bluegrass (2 to 3 lb)'], ['prg', 'Perennial ryegrass, turf type (4 to 5 lb)'], ['fineFescue', 'Fine fescues (4 to 5 lb)'], ['roughBlue', 'Rough bluegrass, shade (2 to 3 lb)'], ['annualRye', 'Annual ryegrass, temporary cover (4 to 5 lb)'], ['custom', 'My own rate']]) }),
        f('rate', 'number', { label: 'Seeding rate (lb per 1,000 ft² or g/m²)', default: 7, exclusiveMin: 0, max: 100, ...show('species', 'custom') }),
        f('bagSize', 'number', { label: 'Bag size (lb or kg)', default: 10, exclusiveMin: 0, max: 1000 }),
      ],
      output: {
        headline: q('result', 'Seed at the top of the range'),
        stats: [q('low', 'Seed at the bottom of the range'), q('mid', 'Middle of the range'), i('bags', 'Bags at the top of the range'), t('rateRange', 'Seeding rate'), t('rateGm2', 'Seeding rate in g/m²'), t('species', 'Grass')],
        table: { path: 'rows', columns: [{ path: 'label', label: 'Grass', format: 'text' }, { path: 'low', label: 'Low rate', format: 'qty' }, { path: 'high', label: 'High rate', format: 'qty' }] },
      },
      answer: 'Seed = area / 1,000 ft² x seeding rate. Penn State Extension gives 6 to 8 lb per 1,000 ft² for turf-type tall fescue, so a new lawn of 5,000 ft² takes 30 to 40 lb: four 10 lb bags at the top of the range. Kentucky bluegrass, at 2 to 3 lb, would need 10 to 15 lb.',
      method: [
        'Seed = area in thousands of ft² x rate in lb per 1,000 ft². Metric areas are converted with 1 ft = 0.3048 m and the result with 1 lb = 0.45359237 kg (NIST SP 811); 1 lb per 1,000 ft² = 4.88 g/m².',
        'Rates for a new lawn of one species (Penn State Extension, Turfgrass Seed and Seed Mixtures): Kentucky bluegrass 2 to 3, perennial ryegrass 4 to 5, turf-type tall fescue 6 to 8, fine fescues 4 to 5, rough bluegrass 2 to 3, annual ryegrass 4 to 5 lb.',
      ],
      limits: [
        'The rates are cool season grasses from a Pennsylvania extension source; warm season grasses, local conditions and seed quality change the right rate, so follow the seed label or your local extension service.',
        'A mixture uses the rate of each species times its share of the mix, and overseeding an existing lawn usually needs less.',
      ],
      examples: [
        { id: 'tall-fescue', title: 'New tall fescue lawn of 5,000 ft²', input: { unit: 'us', area: 5000, species: 'tallFescue', bagSize: 10 } },
        { id: 'bluegrass', title: 'Kentucky bluegrass on 2,500 ft²', input: { unit: 'us', area: 2500, species: 'kbg', bagSize: 5 } },
        { id: 'metric', title: 'Perennial ryegrass on 500 m², 5 kg bags', input: { unit: 'metric', area: 500, species: 'prg', bagSize: 5 } },
      ],
      related: ['sod-calculator', 'square-footage-calculator', 'soil-calculator', 'mulch-calculator'],
    },
    // ---- 19. Capacitance -----------------------------------------------------------------
    {
      ...common, id: 'BP019', slug: 'capacitance-calculator', fn: 'bpCapacitance',
      sourceIds: ['nistUnits'], sources: [CODATA, NIST],
      name: 'Capacitance Calculator', line: 'Parallel plate capacitance and capacitors in series or parallel',
      title: 'Capacitance Calculator: Plates, Series, Parallel | LIVDAR',
      description: 'Capacitance of a parallel plate capacitor from plate area, gap and dielectric constant, or the total of capacitors in series or parallel, with the charge and energy.',
      h1: 'Capacitance calculator',
      intro: 'Pick parallel plates to work out C = ε0 εr A / d, or add up capacitors in series or in parallel. Enter a voltage to see the charge and the stored energy.',
      inputs: [
        f('mode', 'select', { label: 'Calculate', default: 'plate', options: opts([['plate', 'Parallel plate capacitor'], ['series', 'Capacitors in series'], ['parallel', 'Capacitors in parallel']]) }),
        f('area', 'number', { label: 'Plate area (overlap)', default: 100, exclusiveMin: 0, max: 1000000, ...show('mode', 'plate') }),
        f('aUnit', 'select', { label: 'Area unit', default: 'cm2', options: opts([['cm2', 'cm²'], ['mm2', 'mm²'], ['m2', 'm²'], ['in2', 'in²']]), ...show('mode', 'plate') }),
        f('gap', 'number', { label: 'Gap between the plates', default: 1, exclusiveMin: 0, max: 1000000, ...show('mode', 'plate') }),
        f('gUnit', 'select', { label: 'Gap unit', default: 'mm', options: opts([['mm', 'mm'], ['um', 'µm'], ['cm', 'cm'], ['in', 'in']]), ...show('mode', 'plate') }),
        f('er', 'number', { label: 'Relative permittivity εr of the dielectric', default: 1, min: 1, max: 100000, hint: '1 for vacuum, about 1.0006 for dry air; take other materials from the data sheet.', ...show('mode', 'plate') }),
        f('caps', 'list', {
          label: 'Capacitors', minItems: 1, maxItems: 10, ...show('mode', 'series', 'parallel'),
          default: [{ label: 'c1', value: 10 }, { label: 'c2', value: 22 }],
          item: [f('label', 'select', { label: 'Capacitor', options: rowKeys('c', 'C', 10) }), f('value', 'number', { label: 'Capacitance', exclusiveMin: 0, max: 1000000 })],
        }),
        f('cUnit', 'select', { label: 'Capacitor unit', default: 'uf', options: opts([['pf', 'pF'], ['nf', 'nF'], ['uf', 'µF'], ['mf', 'mF'], ['f', 'F']]), ...show('mode', 'series', 'parallel') }),
        f('voltage', 'number', { label: 'Voltage (optional, for charge and energy)', suffix: 'V', default: 0, min: 0, max: 1000000 }),
      ],
      output: {
        headline: q('result', 'Capacitance'),
        stats: [q('pf', 'In picofarads'), q('uf', 'In microfarads'), q('farads', 'In farads'), q('charge', 'Charge at that voltage'), q('energy', 'Energy stored at that voltage')],
        table: { path: 'rows', columns: [{ path: 'label', label: 'Case', format: 'text' }, { path: 'value', label: 'Capacitance', format: 'qty' }] },
      },
      answer: 'A parallel plate capacitor has C = ε0 εr A / d. Plates of 100 cm² (0.01 m²) 1 mm apart in vacuum give 8.854 x 10^-12 x 0.01 / 0.001 = 88.5 pF, and dry air gives almost the same. In series, 10 µF and 22 µF give 1 / (1/10 + 1/22) = 6.875 µF; in parallel they add up to 32 µF.',
      method: [
        'Parallel plates: C = ε0 x εr x A / d, with ε0 = 8.8541878188 x 10^-12 F/m (CODATA 2022).',
        'Parallel: C = C1 + C2 + ...; series: 1/C = 1/C1 + 1/C2 + ... . With a voltage V: charge Q = C V and energy E = 1/2 C V².',
      ],
      limits: [
        'The plate formula ignores the fringing field at the edges, so it is accurate only when the plates are large next to the gap.',
        'Real capacitors have tolerances, and their permittivity can change with temperature, frequency and voltage.',
      ],
      examples: [
        { id: 'plates', title: '100 cm² plates 1 mm apart in vacuum', input: { mode: 'plate', area: 100, aUnit: 'cm2', gap: 1, gUnit: 'mm', er: 1, voltage: 0 } },
        { id: 'series', title: '10 µF and 22 µF in series at 12 V', input: { mode: 'series', caps: [{ label: 'c1', value: 10 }, { label: 'c2', value: 22 }], cUnit: 'uf', voltage: 12 } },
        { id: 'parallel', title: 'Three 100 nF capacitors in parallel', input: { mode: 'parallel', caps: [{ label: 'c1', value: 100 }, { label: 'c2', value: 100 }, { label: 'c3', value: 100 }], cUnit: 'nf', voltage: 5 } },
      ],
      related: ['ohms-law-calculator', 'resistance-calculator', 'resistor-color-code-calculator', 'joules-to-volts-calculator'],
    },
    // ---- 20. Impulse -------------------------------------------------------------------
    {
      ...common, id: 'BP020', slug: 'impulse-calculator', fn: 'bpImpulse',
      sourceIds: ['nistUnits'], sources: [NIST],
      name: 'Impulse Calculator', line: 'Impulse J = F Δt = m Δv, and the average force',
      title: 'Impulse Calculator: J = F Δt = m Δv | LIVDAR',
      description: 'Impulse from a force and its time, or from a mass and its change of velocity, with the momentum change, the speed change and the average force during the contact.',
      h1: 'Impulse calculator',
      intro: 'Choose force and time, or mass and the velocities before and after. Velocities have a direction: a ball that bounces back has a negative speed on one side.',
      inputs: [
        f('mode', 'select', { label: 'I know the', default: 'forceTime', options: opts([['forceTime', 'Force and the time it acts'], ['velocity', 'Mass and velocities before and after']]) }),
        f('force', 'number', { label: 'Average force', default: 500, min: -1000000000, max: 1000000000, ...show('mode', 'forceTime') }),
        f('fUnit', 'select', { label: 'Force unit', default: 'n', options: FORCE, ...show('mode', 'forceTime') }),
        f('time', 'number', { label: 'Contact time', default: 0.02, exclusiveMin: 0, max: 1000000 }),
        f('tUnit', 'select', { label: 'Time unit', default: 's', options: opts([['s', 'seconds (s)'], ['ms', 'milliseconds (ms)']]), presets: { s: { time: 0.02 }, ms: { time: 20 } } }),
        f('mass', 'number', { label: 'Mass', default: 2, exclusiveMin: 0, max: 1000000000 }),
        f('mUnit', 'select', { label: 'Mass unit', default: 'kg', options: MASS, presets: { kg: { mass: 2 }, g: { mass: 145 }, lb: { mass: 4.4 } } }),
        f('v1', 'number', { label: 'Velocity before', default: 0, min: -100000, max: 100000 }),
        f('v2', 'number', { label: 'Velocity after', default: 5, min: -100000, max: 100000, ...show('mode', 'velocity') }),
        f('vUnit', 'select', { label: 'Velocity unit', default: 'ms', options: SPEED }),
      ],
      output: {
        headline: q('result', 'Impulse'),
        stats: [q('lbfs', 'In lbf s'), q('momentum', 'Change of momentum'), q('force', 'Average force'), q('forceLbf', 'Average force in lbf'), q('dv', 'Change of velocity'), q('v2', 'Velocity after the push')],
      },
      answer: 'Impulse is force times time, and it equals the change in momentum. A 500 N push for 0.02 s gives 10 N s, which speeds a 2 kg cart up by 10 / 2 = 5 m/s. A 0.145 kg ball hit from -35 m/s back at 45 m/s takes 0.145 x 80 = 11.6 N s; over 0.7 ms that is an average force of 16,571 N.',
      method: [
        'J = F x Δt; J = Δp = m x (v2 - v1) (impulse-momentum theorem). Average force F = J / Δt; change of velocity Δv = J / m.',
        'Units: 1 N s = 1 kg m/s; 1 lbf = 4.4482216152605 N; 1 mph = 0.44704 m/s (NIST SP 811).',
      ],
      limits: [
        'The force is the average over the contact time: the peak force in a real impact is higher.',
        'Velocities are along one line, with a sign for the direction; other forces during the contact, such as friction or gravity, are not added.',
      ],
      examples: [
        { id: 'push', title: '500 N for 0.02 s on a 2 kg cart', input: { mode: 'forceTime', force: 500, fUnit: 'n', time: 0.02, tUnit: 's', mass: 2, mUnit: 'kg', v1: 0, vUnit: 'ms' } },
        { id: 'bat', title: 'Ball of 145 g hit from -35 to 45 m/s in 0.7 ms', input: { mode: 'velocity', mass: 145, mUnit: 'g', v1: -35, v2: 45, vUnit: 'ms', time: 0.7, tUnit: 'ms' } },
        { id: 'car', title: '1,500 kg car stopping from 50 km/h in 0.1 s', input: { mode: 'velocity', mass: 1500, mUnit: 'kg', v1: 50, v2: 0, vUnit: 'kmh', time: 0.1, tUnit: 's' } },
      ],
      related: ['force-calculator', 'kinetic-energy-calculator', 'acceleration-calculator', 'normal-force-calculator'],
    },
    // ---- 21. Normal force --------------------------------------------------------------
    {
      ...common, id: 'BP021', slug: 'normal-force-calculator', fn: 'bpNormalForce',
      sourceIds: ['nistUnits'], sources: [NIST],
      name: 'Normal Force Calculator', line: 'Normal force on flat ground, a slope, with a push or in a lift',
      title: 'Normal Force Calculator: Flat, Incline, Lift | LIVDAR',
      description: 'Normal force on an object resting on flat ground, on an incline, with a force pushing or pulling at an angle, or in an accelerating lift, and the friction it allows.',
      h1: 'Normal force calculator',
      intro: 'Pick the situation and enter the mass. The normal force is how hard the surface pushes back; friction can be at most μ times it.',
      inputs: [
        f('mode', 'select', { label: 'Situation', default: 'incline', options: opts([['flat', 'Resting on flat ground'], ['incline', 'On an incline'], ['applied', 'Flat, with a force at an angle'], ['lift', 'In a lift that accelerates']]) }),
        f('mass', 'number', { label: 'Mass', default: 10, exclusiveMin: 0, max: 1000000000 }),
        f('mUnit', 'select', { label: 'Mass unit', default: 'kg', options: MASS, presets: { kg: { mass: 10 }, g: { mass: 500 }, lb: { mass: 22 } } }),
        f('angle', 'number', { label: 'Incline angle', suffix: '°', default: 30, min: 0, max: 90, ...show('mode', 'incline') }),
        f('force', 'number', { label: 'Applied force', default: 50, min: 0, max: 1000000000, ...show('mode', 'applied') }),
        f('fUnit', 'select', { label: 'Force unit', default: 'n', options: FORCE, ...show('mode', 'applied') }),
        f('forceAngle', 'number', { label: 'Angle of the force to the ground', suffix: '°', default: 30, min: 0, max: 90, ...show('mode', 'applied') }),
        f('direction', 'select', { label: 'The force', default: 'down', options: opts([['down', 'Pushes down into the surface'], ['up', 'Pulls up away from the surface']]), ...show('mode', 'applied') }),
        f('accel', 'number', { label: 'Upward acceleration of the lift', suffix: 'm/s²', default: 2, min: -9.80665, max: 1000, hint: 'Negative while slowing on the way up or speeding up on the way down.', ...show('mode', 'lift') }),
        f('mu', 'number', { label: 'Coefficient of friction μ (optional)', default: 0.3, min: 0, max: 10 }),
      ],
      output: {
        headline: q('result', 'Normal force'),
        stats: [q('normalLbf', 'In pounds force'), q('normalKgf', 'In kilograms force'), q('weight', 'Weight m g'), q('ratio', 'Normal force over weight'), q('parallel', 'Force along the surface'), q('friction', 'Most friction the surface can give'), t('lifted', 'Lifted off the surface')],
      },
      answer: 'On flat ground the normal force equals the weight, m g. A 10 kg box on a 30° slope is pressed into it with 10 x 9.80665 x cos 30° = 84.93 N, while 49.03 N pulls it down the slope. With μ = 0.3 friction can give at most 25.48 N, less than 49.03 N, so friction alone cannot hold it.',
      method: [
        'Flat: N = m g. Incline: N = m g cos θ, and m g sin θ acts along the slope. A force F at an angle φ to the ground: N = m g + F sin φ when it pushes down, m g - F sin φ when it pulls up.',
        'Lift: N = m (g + a), with a positive upwards. g = 9.80665 m/s² (standard gravity). Maximum friction = μ N.',
      ],
      limits: [
        'Uses standard gravity and a rigid, flat surface; the coefficient of friction depends on both surfaces and is best measured.',
        'When a pull is larger than the weight, the object leaves the surface and the normal force is zero.',
      ],
      examples: [
        { id: 'slope', title: '10 kg box on a 30° slope', input: { mode: 'incline', mass: 10, mUnit: 'kg', angle: 30, mu: 0.3 } },
        { id: 'pull', title: 'Pulling a 20 kg sled with 60 N at 40°', input: { mode: 'applied', mass: 20, mUnit: 'kg', force: 60, fUnit: 'n', forceAngle: 40, direction: 'up', mu: 0.1 } },
        { id: 'lift', title: '70 kg person in a lift accelerating up at 1.5 m/s²', input: { mode: 'lift', mass: 70, mUnit: 'kg', accel: 1.5, mu: 0 } },
      ],
      related: ['force-calculator', 'impulse-calculator', 'potential-energy-calculator', 'grade-percentage-calculator'],
    },
    // ---- 22. Displacement --------------------------------------------------------------
    {
      ...common, id: 'BP022', slug: 'displacement-calculator', fn: 'bpDisplacement',
      sourceIds: ['nistUnits'], sources: [NIST],
      name: 'Displacement Calculator', line: 'Displacement under constant acceleration (s = ut + 1/2 at²)',
      title: 'Displacement Calculator: s = ut + 1/2 at² | LIVDAR',
      description: 'Displacement under constant acceleration from start velocity, acceleration and time, from both velocities and time, or from both velocities and acceleration.',
      h1: 'Displacement calculator (kinematics)',
      intro: 'Pick the three things you know. Velocities and acceleration carry a sign: braking is a negative acceleration. The table follows the motion second by second.',
      inputs: [
        f('mode', 'select', { label: 'I know', default: 'uat', options: opts([['uat', 'Start velocity, acceleration and time'], ['uvt', 'Start and end velocity and time'], ['uva', 'Start and end velocity and acceleration']]) }),
        f('u', 'number', { label: 'Start velocity u', default: 0, min: -100000, max: 100000 }),
        f('v', 'number', { label: 'End velocity v', default: 10, min: -100000, max: 100000, ...show('mode', 'uvt', 'uva') }),
        f('vUnit', 'select', { label: 'Velocity unit', default: 'ms', options: SPEED, presets: { ms: { u: 0, v: 10 }, kmh: { u: 0, v: 36 }, mph: { u: 0, v: 22 }, fts: { u: 0, v: 33 } } }),
        f('a', 'number', { label: 'Acceleration a', default: 2, min: -10000, max: 10000, crossCheck: true, ...show('mode', 'uat', 'uva') }),
        f('aUnit', 'select', { label: 'Acceleration unit', default: 'ms2', options: opts([['ms2', 'm/s²'], ['fts2', 'ft/s²'], ['g', 'g (9.80665 m/s²)']]), presets: { ms2: { a: 2 }, fts2: { a: 6.5 }, g: { a: 0.2 } } }),
        f('t', 'number', { label: 'Time', suffix: 's', default: 5, exclusiveMin: 0, max: 100000, ...show('mode', 'uat', 'uvt') }),
      ],
      output: {
        headline: q('result', 'Displacement'),
        stats: [q('feet', 'In feet'), q('distance', 'Distance travelled'), q('v', 'End velocity'), q('avg', 'Average velocity'), q('a', 'Acceleration'), q('t', 'Time')],
        table: { path: 'rows', columns: [{ path: 't', label: 'Time', format: 'qty' }, { path: 's', label: 'Displacement', format: 'qty' }, { path: 'v', label: 'Velocity', format: 'qty' }] },
      },
      answer: 'With constant acceleration, s = u t + 1/2 a t². Starting from rest at 2 m/s² for 5 s covers 1/2 x 2 x 5² = 25 m and ends at 10 m/s. Thrown up at 20 m/s with a = -4 m/s² for 8 s, the displacement is 20 x 8 - 1/2 x 4 x 8² = 32 m, but the distance travelled is 68 m, because it turns round after 5 s.',
      method: [
        's = u t + 1/2 a t² and v = u + a t; s = (u + v) / 2 x t; s = (v² - u²) / (2a) with t = (v - u) / a.',
        'If the velocity changes sign during the time, the distance travelled adds the way out and the way back. 1 km/h = 1/3.6 m/s, 1 mph = 0.44704 m/s, 1 ft = 0.3048 m (NIST SP 811).',
      ],
      limits: [
        'Valid only for constant acceleration along a straight line; air drag and changing forces need a step by step model.',
        'From two velocities and an acceleration, the acceleration must point the way the velocity changes, or the end velocity is never reached.',
      ],
      examples: [
        { id: 'from-rest', title: 'From rest at 2 m/s² for 5 s', input: { mode: 'uat', u: 0, a: 2, aUnit: 'ms2', t: 5, vUnit: 'ms' } },
        { id: 'turns-back', title: '20 m/s with -4 m/s² for 8 s', input: { mode: 'uat', u: 20, a: -4, aUnit: 'ms2', t: 8, vUnit: 'ms' } },
        { id: 'car', title: '0 to 100 km/h at 3 m/s²', input: { mode: 'uva', u: 0, v: 100, vUnit: 'kmh', a: 3, aUnit: 'ms2' } },
      ],
      related: ['acceleration-calculator', 'average-velocity-calculator', 'free-fall-calculator', 'speed-distance-time-calculator'],
    },
    // ---- 23. Joules to volts -------------------------------------------------------------
    {
      ...common, id: 'BP023', slug: 'joules-to-volts-calculator', fn: 'bpJoulesVolts',
      sourceIds: ['nistUnits'], sources: [NIST],
      name: 'Joules to Volts Calculator', line: 'Voltage from energy and charge, V = E / Q',
      title: 'Joules to Volts Calculator: V = E / Q | LIVDAR',
      description: 'Voltage from energy and charge (V = E / Q), or the energy or the charge from the other two, with joules, watt-hours, electronvolts, coulombs and milliamp-hours.',
      h1: 'Joules to volts calculator',
      intro: 'Joules and volts measure different things, so the charge links them: one volt is one joule per coulomb. Enter any two of energy, charge and voltage.',
      inputs: [
        f('find', 'select', { label: 'Find', default: 'volts', options: opts([['volts', 'Voltage'], ['energy', 'Energy'], ['charge', 'Charge']]) }),
        f('energy', 'number', { label: 'Energy', default: 12, exclusiveMin: 0, max: 1e15, ...show('find', 'volts', 'charge') }),
        f('eUnit', 'select', { label: 'Energy unit', default: 'j', options: opts([['j', 'joules (J)'], ['kj', 'kilojoules (kJ)'], ['wh', 'watt-hours (Wh)'], ['ev', 'electronvolts (eV)']]) }),
        f('charge', 'number', { label: 'Charge', default: 3, exclusiveMin: 0, max: 1e15, ...show('find', 'volts', 'energy') }),
        f('qUnit', 'select', { label: 'Charge unit', default: 'c', options: opts([['c', 'coulombs (C)'], ['mc', 'millicoulombs (mC)'], ['uc', 'microcoulombs (µC)'], ['ah', 'amp-hours (Ah)'], ['mah', 'milliamp-hours (mAh)'], ['e', 'elementary charges (e)']]) }),
        f('voltage', 'number', { label: 'Voltage', suffix: 'V', default: 4, exclusiveMin: 0, max: 1e9, ...show('find', 'energy', 'charge') }),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [q('volts', 'Voltage'), q('joules', 'Energy'), q('wh', 'Energy in Wh'), q('ev', 'Energy in eV'), q('coulombs', 'Charge'), q('mah', 'Charge in mAh')],
      },
      answer: 'Voltage is energy per unit of charge: V = E / Q. Moving 3 C of charge with 12 J of energy means 12 / 3 = 4 V. A battery that delivers 10 Wh (36,000 J) while passing 2,000 mAh (7,200 C) has an average voltage of 36,000 / 7,200 = 5 V.',
      method: [
        'V = E / Q, E = V x Q and Q = E / V, with E in joules, Q in coulombs and V in volts.',
        '1 Wh = 3,600 J; 1 mAh = 3.6 C; one elementary charge e = 1.602176634 x 10^-19 C exactly (SI), so an electron moved through 1 V gains 1 eV.',
      ],
      limits: [
        'The voltage found is the average over the charge moved; a battery\'s voltage falls as it empties, and losses as heat are not separated out.',
        'Joules alone cannot be turned into volts: the charge (or the current and time) is always needed.',
      ],
      examples: [
        { id: 'basic', title: '12 J moving 3 C', input: { find: 'volts', energy: 12, eUnit: 'j', charge: 3, qUnit: 'c' } },
        { id: 'battery', title: '10 Wh over 2,000 mAh', input: { find: 'volts', energy: 10, eUnit: 'wh', charge: 2000, qUnit: 'mah' } },
        { id: 'energy', title: 'Energy of 5 Ah at 12 V', input: { find: 'energy', voltage: 12, charge: 5, qUnit: 'ah', eUnit: 'wh' } },
      ],
      related: ['ohms-law-calculator', 'watt-hour-calculator', 'energy-converter', 'battery-life-calculator'],
    },
    // ---- 24. Lumens to watts ------------------------------------------------------------
    {
      ...common, id: 'BP024', slug: 'lumens-to-watts-calculator', fn: 'bpLumensWatts',
      sourceIds: [], sources: [EU244],
      name: 'Lumens to Watts Calculator', line: 'Lamp power from lumens and efficacy, and the old bulb it replaces',
      title: 'Lumens to Watts Calculator: LED and Old Bulbs | LIVDAR',
      description: 'Watts a lamp draws for its lumens at your luminous efficacy, lumens from watts, and the equivalent incandescent bulb from the EU table for LED, CFL and halogen.',
      h1: 'Lumens to watts calculator',
      intro: 'Lumens measure light and watts measure power, so the efficacy (lumens per watt, printed on the box as lumens and watts) links them. Edit it to match your lamp.',
      inputs: [
        f('mode', 'select', { label: 'Find', default: 'power', options: opts([['power', 'Watts for a number of lumens'], ['lumens', 'Lumens from watts'], ['replace', 'Lumens and watts to replace an old bulb']]) }),
        f('lumens', 'number', { label: 'Light output', suffix: 'lm', default: 806, exclusiveMin: 0, max: 1000000, ...show('mode', 'power') }),
        f('watts', 'number', { label: 'Power', suffix: 'W', default: 8, exclusiveMin: 0, max: 100000, ...show('mode', 'lumens') }),
        f('oldWatts', 'number', { label: 'Old incandescent bulb', suffix: 'W', default: 60, min: 15, max: 200, ...show('mode', 'replace') }),
        f('efficacy', 'number', { label: 'Luminous efficacy of the lamp', suffix: 'lm/W', default: 100, exclusiveMin: 0, max: 300, hint: 'Lumens divided by watts, from the box or the product sheet.' }),
        f('lamp', 'select', { label: 'Lamp type (for the equivalence table)', default: 'led', options: opts([['led', 'LED and other lamps'], ['cfl', 'Compact fluorescent (CFL)'], ['halogen', 'Halogen']]) }),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [q('watts', 'Power'), q('lumens', 'Light output'), q('efficacy', 'Efficacy used'), q('equivalent', 'Equivalent incandescent bulb'), t('equivalentNote', 'About the equivalent'), q('kwh1000', 'Energy per 1,000 hours')],
        table: { path: 'rows', columns: [{ path: 'old', label: 'Incandescent bulb', format: 'qty' }, { path: 'lumens', label: 'Lumens to match', format: 'qty' }, { path: 'watts', label: 'Watts at your efficacy', format: 'qty' }] },
      },
      answer: 'Watts = lumens / efficacy. An 806 lm LED lamp rated 100 lm/W draws 806 / 100 = 8.06 W. Under the EU lamp rules an LED lamp of 806 lm may be called equal to a 60 W incandescent bulb, and one of 1,521 lm equal to 100 W: at 120 lm/W that takes 12.7 W.',
      method: [
        'W = lm / (lm/W) and lm = W x (lm/W); energy per 1,000 hours in kWh = watts.',
        'Equivalent incandescent power: Regulation (EC) No 244/2009, Annex II, Table 6 (for LED: 136 lm = 15 W, 249 = 25 W, 470 = 40 W, 806 = 60 W, 1,055 = 75 W, 1,521 = 100 W, 2,452 = 150 W, 3,452 = 200 W; CFL and halogen columns as listed), with linear interpolation between rows.',
      ],
      limits: [
        'Efficacy differs from lamp to lamp and is lower for warm white, high colour rendering and dimmable lamps: use the figures of your lamp.',
        'Lumens are the total light output; a reflector or a lampshade changes how bright a surface looks. The equivalence table covers 15 to 200 W.',
      ],
      examples: [
        { id: 'led-806', title: '806 lm LED at 100 lm/W', input: { mode: 'power', lumens: 806, efficacy: 100, lamp: 'led' } },
        { id: 'replace-100', title: 'Replace a 100 W bulb with a 120 lm/W LED', input: { mode: 'replace', oldWatts: 100, efficacy: 120, lamp: 'led' } },
        { id: 'halogen', title: 'Light from a 42 W halogen lamp at 15 lm/W', input: { mode: 'lumens', watts: 42, efficacy: 15, lamp: 'halogen' } },
      ],
      related: ['electricity-cost-calculator', 'watt-hour-calculator', 'ohms-law-calculator', 'lumber-weight-calculator'],
    },
    // ---- 25. Resistance ------------------------------------------------------------------
    {
      ...common, id: 'BP025', slug: 'resistance-calculator', fn: 'bpResistance',
      sourceIds: ['nistUnits'], sources: [IEC_WIRE, NIST],
      name: 'Resistance Calculator', line: 'Wire resistance from resistivity, Ohm\'s law, series and parallel',
      title: 'Resistance Calculator: Wire, Ohm\'s Law, Series | LIVDAR',
      description: 'Resistance of a copper or aluminium wire from its length, size and temperature (R = ρL/A), from voltage and current, or of resistors in series or in parallel.',
      h1: 'Resistance calculator',
      intro: 'Pick a wire to use R = ρ L / A with the temperature, voltage and current for Ohm\'s law, or a list of resistors in series or in parallel.',
      inputs: [
        f('mode', 'select', { label: 'Calculate', default: 'wire', options: opts([['wire', 'Resistance of a wire'], ['ohm', 'Ohm\'s law: voltage and current'], ['series', 'Resistors in series'], ['parallel', 'Resistors in parallel']]) }),
        f('material', 'select', { label: 'Conductor', default: 'cu', options: opts([['cu', 'Copper (annealed)'], ['al', 'Aluminium (hard drawn)'], ['custom', 'Other (enter ρ and α)']]), ...show('mode', 'wire') }),
        f('rho', 'number', { label: 'Resistivity at 20 °C', suffix: 'Ω mm²/m', default: 0.0172, exclusiveMin: 0, max: 1000000, ...show('material', 'custom') }),
        f('alpha', 'number', { label: 'Temperature coefficient α', suffix: 'per °C', default: 0.0039, min: -0.1, max: 0.1, ...show('material', 'custom') }),
        f('sizeUnit', 'select', { label: 'Wire size given as', default: 'mm2', options: opts([['mm2', 'Cross section in mm²'], ['awg', 'AWG gauge'], ['dia', 'Diameter in mm']]), ...show('mode', 'wire') }),
        f('size', 'number', { label: 'Cross section', suffix: 'mm²', default: 2.5, exclusiveMin: 0, max: 1000, ...show('sizeUnit', 'mm2') }),
        f('awg', 'select', { label: 'AWG gauge', default: '12', options: AWG_OPTIONS, ...show('sizeUnit', 'awg') }),
        f('diameter', 'number', { label: 'Diameter', suffix: 'mm', default: 1.78, exclusiveMin: 0, max: 1000, ...show('sizeUnit', 'dia') }),
        f('length', 'number', { label: 'Wire length', default: 30, exclusiveMin: 0, max: 100000, ...show('mode', 'wire') }),
        f('lUnit', 'select', { label: 'Length unit', default: 'm', options: opts([['m', 'metres (m)'], ['ft', 'feet (ft)']]), presets: { m: { length: 30 }, ft: { length: 100 } }, ...show('mode', 'wire') }),
        f('temp', 'number', { label: 'Conductor temperature', suffix: '°C', default: 20, min: -50, max: 250, ...show('mode', 'wire') }),
        f('voltage', 'number', { label: 'Voltage', suffix: 'V', default: 12, exclusiveMin: 0, max: 1000000, ...show('mode', 'ohm') }),
        f('current', 'number', { label: 'Current', suffix: 'A', default: 0.5, exclusiveMin: 0, max: 100000, ...show('mode', 'ohm') }),
        f('resistors', 'list', {
          label: 'Resistors', minItems: 1, maxItems: 10, ...show('mode', 'series', 'parallel'),
          default: [{ label: 'r1', value: 220 }, { label: 'r2', value: 330 }],
          item: [f('label', 'select', { label: 'Resistor', options: rowKeys('r', 'R', 10) }), f('value', 'number', { label: 'Resistance', exclusiveMin: 0, max: 1000000000 })],
        }),
        f('rUnit', 'select', { label: 'Resistor unit', default: 'ohm', options: opts([['ohm', 'Ω'], ['kohm', 'kΩ'], ['mohm', 'MΩ']]), ...show('mode', 'series', 'parallel') }),
      ],
      output: {
        headline: q('result', 'Resistance'),
        stats: [q('ohms', 'In ohms'), q('conductance', 'Conductance'), q('roundTrip', 'Out and back (two conductors)'), q('perKm', 'Per kilometre'), q('area', 'Cross section'), q('rhoT', 'Resistivity at that temperature'), q('power', 'Power at that voltage and current')],
        table: { path: 'rows', columns: [{ path: 'label', label: 'Case', format: 'text' }, { path: 'value', label: 'Resistance', format: 'qty' }] },
      },
      answer: 'A wire has R = ρ L / A. Copper at 20 °C has ρ = 1/58 Ω mm²/m, so 30 m of 2.5 mm² wire is 0.017241 x 30 / 2.5 = 0.207 Ω, and the out and back loop of a 30 m run 0.414 Ω. By Ohm\'s law, 12 V driving 0.5 A means 12 / 0.5 = 24 Ω; 220 Ω and 330 Ω make 550 Ω in series and 132 Ω in parallel.',
      method: [
        'Wire: R = ρ(T) x L / A with ρ(T) = ρ20 x (1 + α (T - 20 °C)); copper 1/58 Ω mm²/m and α = 0.00393 per °C (IEC 60028), aluminium 0.028264 Ω mm²/m and α = 0.00403 per °C (IEC 60889). AWG diameter = 0.127 mm x 92^((36 - n) / 39).',
        'Ohm\'s law: R = V / I. Series: R = R1 + R2 + ...; parallel: 1/R = 1/R1 + 1/R2 + ...',
      ],
      limits: [
        'Direct current resistance of solid conductors: stranding, skin effect at high frequency and joints add to it.',
        'The temperature formula is linear and good over normal operating temperatures; it is not a cable sizing or safety check.',
      ],
      examples: [
        { id: 'wire', title: '30 m of 2.5 mm² copper at 20 °C', input: { mode: 'wire', material: 'cu', sizeUnit: 'mm2', size: 2.5, length: 30, lUnit: 'm', temp: 20 } },
        { id: 'ohm', title: '12 V driving 0.5 A', input: { mode: 'ohm', voltage: 12, current: 0.5 } },
        { id: 'parallel', title: '220 Ω and 330 Ω in parallel', input: { mode: 'parallel', resistors: [{ label: 'r1', value: 220 }, { label: 'r2', value: 330 }], rUnit: 'ohm' } },
      ],
      related: ['ohms-law-calculator', 'voltage-drop-calculator', 'resistor-color-code-calculator', 'capacitance-calculator'],
    },
    // ---- 26. Engine horsepower ------------------------------------------------------------
    {
      ...common, id: 'BP026', slug: 'engine-horsepower-calculator', fn: 'bpEngineHp',
      sourceIds: ['nistUnits'], sources: [NIST],
      name: 'Engine Horsepower Calculator', line: 'Horsepower and kW from torque and rpm, or torque from power',
      title: 'Engine Horsepower Calculator: Torque and RPM | LIVDAR',
      description: 'Engine power in hp, kW and PS from torque in N m, lb ft or kgf m and the engine speed in rpm, or the torque from the power, with the power at other speeds.',
      h1: 'Engine horsepower calculator (torque and rpm)',
      intro: 'Enter the torque and the rpm at which it is measured to get the power at that speed, or the power and rpm to get the torque.',
      inputs: [
        f('find', 'select', { label: 'Find', default: 'power', options: opts([['power', 'Power from torque'], ['torque', 'Torque from power']]) }),
        f('torque', 'number', { label: 'Torque', default: 400, exclusiveMin: 0, max: 1000000, ...show('find', 'power') }),
        f('tUnit', 'select', { label: 'Torque unit', default: 'nm', options: opts([['nm', 'newton metres (N m)'], ['lbft', 'pound feet (lb ft)'], ['kgfm', 'kilogram force metres (kgf m)']]), presets: { nm: { torque: 400 }, lbft: { torque: 295 }, kgfm: { torque: 40.8 } } }),
        f('rpm', 'number', { label: 'Engine speed', suffix: 'rpm', default: 5000, exclusiveMin: 0, max: 100000 }),
        f('power', 'number', { label: 'Power', default: 280, exclusiveMin: 0, max: 1000000, ...show('find', 'torque') }),
        f('pUnit', 'select', { label: 'Power unit', default: 'hp', options: opts([['hp', 'horsepower (hp)'], ['kw', 'kilowatts (kW)'], ['ps', 'metric horsepower (PS)']]), presets: { hp: { power: 280 }, kw: { power: 209 }, ps: { power: 285 } }, ...show('find', 'torque') }),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [q('hp', 'Horsepower'), q('kw', 'Kilowatts'), q('ps', 'Metric horsepower'), q('nm', 'Torque in N m'), q('lbft', 'Torque in lb ft'), q('radps', 'Angular speed')],
        table: { path: 'rows', columns: [{ path: 'rpm', label: 'Engine speed', format: 'qty' }, { path: 'hp', label: 'Power at the same torque', format: 'qty' }, { path: 'kw', label: 'In kW', format: 'qty' }] },
      },
      answer: 'Power = torque x 2π x rpm / 60. 400 N m at 5,000 rpm is 400 x 523.6 = 209,440 W: 209.4 kW, 280.9 hp or 284.8 PS. In US units hp = lb ft x rpm / 5,252, which is why the torque and horsepower curves of an engine cross at 5,252 rpm: 300 lb ft there is about 300 hp.',
      method: [
        'P (W) = T (N m) x ω, with ω = 2π x rpm / 60 rad/s; T = P / ω.',
        '1 hp = 550 ft lbf/s = 745.69987 W; 1 PS = 75 kgf m/s = 735.49875 W; 1 lb ft = 1.3558179 N m (NIST SP 811).',
      ],
      limits: [
        'The power is at the speed you enter: an engine\'s torque changes with rpm, so the table only shows what the same torque would give.',
        'Brake (crank) and wheel figures differ by the drivetrain losses; published ratings also follow different test standards.',
      ],
      examples: [
        { id: 'nm', title: '400 N m at 5,000 rpm', input: { find: 'power', torque: 400, tUnit: 'nm', rpm: 5000 } },
        { id: 'crossover', title: '300 lb ft at 5,252 rpm', input: { find: 'power', torque: 300, tUnit: 'lbft', rpm: 5252 } },
        { id: 'torque', title: 'Torque of 150 kW at 6,000 rpm', input: { find: 'torque', power: 150, pUnit: 'kw', rpm: 6000, tUnit: 'nm' } },
      ],
      related: ['horsepower-calculator', 'hp-to-kw', 'foot-pounds-to-newton-meters', 'bike-gear-ratio-calculator'],
    },
    // ---- 27. Horsepower (work and time) ---------------------------------------------------
    {
      ...common, id: 'BP027', slug: 'horsepower-calculator', fn: 'bpHorsepower',
      sourceIds: ['nistUnits'], sources: [NIST],
      name: 'Horsepower Calculator', line: 'Power from work and time, in hp, PS and watts',
      title: 'Horsepower Calculator: Work and Time to hp | LIVDAR',
      description: 'Power in mechanical horsepower, metric horsepower (PS) and watts from the work done and the time taken, or from lifting a mass through a height in a given time.',
      h1: 'Horsepower calculator (work and time)',
      intro: 'Enter the work and the time, or the mass, the height it is lifted and the time it takes. For an engine with torque and rpm, use the engine horsepower calculator.',
      inputs: [
        f('mode', 'select', { label: 'I know the', default: 'work', options: opts([['work', 'Work done and the time'], ['lift', 'Mass lifted, height and time']]) }),
        f('work', 'number', { label: 'Work', default: 1000, exclusiveMin: 0, max: 1e12, ...show('mode', 'work') }),
        f('wUnit', 'select', { label: 'Work unit', default: 'j', options: opts([['j', 'joules (J)'], ['kj', 'kilojoules (kJ)'], ['ftlbf', 'foot-pounds (ft lbf)'], ['kwh', 'kilowatt-hours (kWh)'], ['kcal', 'kilocalories (kcal)']]), ...show('mode', 'work') }),
        f('mass', 'number', { label: 'Mass', default: 75, exclusiveMin: 0, max: 10000000, ...show('mode', 'lift') }),
        f('mUnit', 'select', { label: 'Mass unit', default: 'kg', options: MASS, presets: { kg: { mass: 75 }, g: { mass: 500 }, lb: { mass: 165 } }, ...show('mode', 'lift') }),
        f('height', 'number', { label: 'Height', default: 1, exclusiveMin: 0, max: 100000, ...show('mode', 'lift') }),
        f('hUnit', 'select', { label: 'Height unit', default: 'm', options: opts([['m', 'metres (m)'], ['ft', 'feet (ft)']]), presets: { m: { height: 1 }, ft: { height: 3.3 } }, ...show('mode', 'lift') }),
        f('time', 'number', { label: 'Time', default: 2, exclusiveMin: 0, max: 10000000 }),
        f('tUnit', 'select', { label: 'Time unit', default: 's', options: opts([['s', 'seconds'], ['min', 'minutes'], ['h', 'hours']]) }),
      ],
      output: {
        headline: q('result', 'Horsepower'),
        stats: [q('ps', 'Metric horsepower (PS)'), q('ehp', 'Electrical horsepower'), q('watts', 'Power in watts'), q('ftlbfs', 'In ft lbf per second'), q('work', 'Work'), q('time', 'Time')],
      },
      answer: 'Horsepower measures power: work divided by time. 1,000 J of work in 2 s is 500 W, or 0.671 mechanical horsepower (745.7 W each). Lifting 75 kg by 1 m in 1 s takes 75 x 9.80665 x 1 = 735.5 J every second: exactly 1 metric horsepower (PS), or 0.986 hp.',
      method: [
        'P = W / t. Lifting: W = m x g x h with g = 9.80665 m/s².',
        'Mechanical horsepower = 550 ft lbf/s = 745.69987 W; metric horsepower = 75 kgf m/s = 735.49875 W; electrical horsepower = 746 W (NIST SP 811).',
      ],
      limits: [
        'This is the average power over the time; the peak can be higher. Friction and the efficiency of a machine are not included, so a motor needs more input power.',
        'The lift counts only the gain in height energy, not speeding the load up.',
      ],
      examples: [
        { id: 'work', title: '1,000 J of work in 2 seconds', input: { mode: 'work', work: 1000, wUnit: 'j', time: 2, tUnit: 's' } },
        { id: 'lift', title: '75 kg lifted 1 m in 1 s', input: { mode: 'lift', mass: 75, mUnit: 'kg', height: 1, hUnit: 'm', time: 1, tUnit: 's' } },
        { id: 'stairs', title: '165 lb person climbing 10 ft of stairs in 4 s', input: { mode: 'lift', mass: 165, mUnit: 'lb', height: 10, hUnit: 'ft', time: 4, tUnit: 's' } },
      ],
      related: ['engine-horsepower-calculator', 'hp-to-kw', 'potential-energy-calculator', 'energy-converter'],
    },
    // ---- 28. Earthquake energy ------------------------------------------------------------
    {
      ...common, id: 'BP028', slug: 'earthquake-energy-calculator', fn: 'bpQuakeEnergy',
      sourceIds: [], sources: [GR1956, USGS_QUAKE],
      name: 'Earthquake Energy Calculator', line: 'Energy released by an earthquake from its magnitude',
      title: 'Earthquake Energy Calculator: Magnitude to Joules | LIVDAR',
      description: 'Energy released by an earthquake of a given magnitude in joules and tonnes of TNT, using the Gutenberg-Richter energy relation, and how two magnitudes compare.',
      h1: 'Earthquake energy calculator',
      intro: 'Enter a magnitude to see the energy it releases, and a second magnitude to compare: each step of one is about 31.6 times the energy.',
      inputs: [
        f('magnitude', 'number', { label: 'Magnitude', default: 6, min: 0, max: 10 }),
        f('compareTo', 'number', { label: 'Compare with magnitude', default: 5, min: 0, max: 10 }),
      ],
      output: {
        headline: q('result', 'Energy released'),
        stats: [q('tnt', 'TNT equivalent'), q('kwh', 'In kilowatt-hours'), q('log', 'log10 of the energy in joules'), q('energyRatio', 'Energy compared with the other magnitude'), q('amplitudeRatio', 'Wave amplitude compared'), q('other', 'Energy of the other magnitude')],
        table: { path: 'rows', columns: [{ path: 'm', label: 'Magnitude', format: 'qty' }, { path: 'energy', label: 'Energy', format: 'qty' }, { path: 'tnt', label: 'TNT equivalent', format: 'qty' }, { path: 'vs', label: 'Compared with yours', format: 'qty' }] },
      },
      answer: 'The Gutenberg-Richter relation gives log10 E = 1.5 M + 4.8, with E in joules. A magnitude 6 earthquake releases 10^13.8 = 6.3 x 10^13 J, about 15 kilotonnes of TNT. Each step of magnitude multiplies the energy by 10^1.5 = 31.6, so magnitude 6 releases 31.6 times as much as magnitude 5 and 1,000 times as much as magnitude 4.',
      method: [
        'E = 10^(1.5 M + 4.8) joules (Gutenberg and Richter, 1956; 11.8 with E in ergs). Energy ratio of two magnitudes = 10^(1.5 ΔM); wave amplitude ratio = 10^ΔM.',
        'TNT equivalent with 1 tonne of TNT = 4.184 x 10^9 J (NIST SP 811 convention).',
      ],
      limits: [
        'The relation is an estimate of the radiated seismic energy; magnitude scales (local, surface wave, moment) differ, and the same magnitude can release somewhat different energy.',
        'Energy is not shaking: the damage at a place depends on distance, depth, ground and buildings.',
      ],
      examples: [
        { id: 'm6', title: 'Magnitude 6 compared with 5', input: { magnitude: 6, compareTo: 5 } },
        { id: 'm9', title: 'Magnitude 9 compared with 7', input: { magnitude: 9, compareTo: 7 } },
        { id: 'small', title: 'Magnitude 3 compared with 4', input: { magnitude: 3, compareTo: 4 } },
      ],
      related: ['energy-converter', 'log-calculator', 'scientific-notation-converter', 'kinetic-energy-calculator'],
    },
    // ---- 29. Battery life ---------------------------------------------------------------
    {
      ...common, id: 'BP029', slug: 'battery-life-calculator', fn: 'bpBatteryLife',
      sourceIds: [], sources: [],
      name: 'Battery Life Calculator', line: 'Hours a battery lasts at a steady or sleeping load',
      title: 'Battery Life Calculator: mAh, Current, Duty Cycle | LIVDAR',
      description: 'How long a battery lasts from its capacity in mAh, Ah or Wh and the current drawn, steady or switching between active and sleep (duty cycle), in hours, days, years.',
      h1: 'Battery life calculator',
      intro: 'Enter the battery capacity and the current. For a device that wakes up now and then, use the duty cycle: active current, sleep current and the share of time it is active.',
      inputs: [
        f('capacity', 'number', { label: 'Battery capacity', default: 2000, exclusiveMin: 0, max: 10000000 }),
        f('cUnit', 'select', { label: 'Capacity unit', default: 'mah', options: opts([['mah', 'milliamp-hours (mAh)'], ['ah', 'amp-hours (Ah)'], ['wh', 'watt-hours (Wh)']]), presets: { mah: { capacity: 2000 }, ah: { capacity: 2 }, wh: { capacity: 7.4 } } }),
        f('voltage', 'number', { label: 'Battery voltage', suffix: 'V', default: 3.7, exclusiveMin: 0, max: 1000, ...show('cUnit', 'wh') }),
        f('mode', 'select', { label: 'Load', default: 'constant', options: opts([['constant', 'Steady current'], ['duty', 'Active and sleep (duty cycle)']]) }),
        f('current', 'number', { label: 'Current drawn', default: 100, exclusiveMin: 0, max: 1000000, ...show('mode', 'constant') }),
        f('active', 'number', { label: 'Active current', default: 20, exclusiveMin: 0, max: 1000000, ...show('mode', 'duty') }),
        f('iUnit', 'select', { label: 'Current unit', default: 'ma', options: opts([['ma', 'milliamps (mA)'], ['a', 'amps (A)'], ['ua', 'microamps (µA)']]), presets: { ma: { current: 100, active: 20 }, a: { current: 0.1, active: 0.02 }, ua: { current: 100000, active: 20000 } } }),
        f('sleep', 'number', { label: 'Sleep current', default: 50, min: 0, max: 1000000, ...show('mode', 'duty') }),
        f('sleepUnit', 'select', { label: 'Sleep current unit', default: 'ua', options: opts([['ua', 'microamps (µA)'], ['ma', 'milliamps (mA)']]), ...show('mode', 'duty') }),
        f('activePct', 'number', { label: 'Share of time active', suffix: '%', default: 1, min: 0, max: 100, ...show('mode', 'duty') }),
        f('usable', 'number', { label: 'Usable share of the capacity', suffix: '%', default: 100, exclusiveMin: 0, max: 100, hint: 'Cold, high drain and old cells deliver less than the rated capacity.' }),
      ],
      output: {
        headline: q('result', 'Battery life'),
        stats: [q('days', 'In days'), q('weeks', 'In weeks'), q('years', 'In years'), q('average', 'Average current'), q('usableMah', 'Capacity used'), q('cRate', 'Discharge rate')],
        table: { path: 'rows', columns: [{ path: 'usable', label: 'Usable capacity (%)', format: 'int' }, { path: 'hours', label: 'Hours', format: 'qty' }, { path: 'days', label: 'Days', format: 'qty' }] },
      },
      answer: 'Battery life = capacity / average current. A 2,000 mAh battery feeding a steady 100 mA lasts 2,000 / 100 = 20 hours. A sensor drawing 20 mA for 1% of the time and 50 µA the rest averages 0.2 + 0.0495 = 0.2495 mA, so a 2,400 mAh battery lasts 9,619 hours, about 401 days.',
      method: [
        'Hours = capacity (mAh) x usable share / average current (mA). Duty cycle: average = active x share active + sleep x (1 - share active).',
        'From watt-hours: mAh = Wh / V x 1,000. Days = hours / 24; a year is 365.25 days.',
      ],
      limits: [
        'Rated capacity is measured at a low, steady current and room temperature; high currents, cold and ageing reduce it, so set a lower usable share for a safer estimate.',
        'Self-discharge over long periods and voltage cut-off of the device are not modelled.',
      ],
      examples: [
        { id: 'steady', title: '2,000 mAh at a steady 100 mA', input: { capacity: 2000, cUnit: 'mah', mode: 'constant', current: 100, iUnit: 'ma', usable: 100 } },
        { id: 'sensor', title: '2,400 mAh sensor: 20 mA for 1%, 50 µA asleep', input: { capacity: 2400, cUnit: 'mah', mode: 'duty', active: 20, iUnit: 'ma', sleep: 50, sleepUnit: 'ua', activePct: 1, usable: 100 } },
        { id: 'wh', title: '50 Wh pack at 11.1 V feeding 1.5 A, 80% usable', input: { capacity: 50, cUnit: 'wh', voltage: 11.1, mode: 'constant', current: 1.5, iUnit: 'a', usable: 80 } },
      ],
      related: ['watt-hour-calculator', 'power-bank-wh-calculator', 'joules-to-volts-calculator', 'ohms-law-calculator'],
    },
    // ---- 30. Musical note frequency -------------------------------------------------------
    {
      ...common, id: 'BP030', slug: 'musical-note-frequency-calculator', fn: 'bpNoteFrequency',
      sourceIds: [], sources: [ISO16],
      name: 'Musical Note Frequency Calculator', line: 'Frequency of any note, or the note of a frequency',
      title: 'Note Frequency Calculator: Hz of Any Note | LIVDAR',
      description: 'Frequency of any musical note in equal temperament with A4 = 440 Hz or your own tuning, or the nearest note to a frequency and how many cents sharp or flat it is.',
      h1: 'Musical note frequency calculator',
      intro: 'Pick a note and octave to get its frequency, or enter a frequency to find the nearest note. Change A4 for another tuning, such as 442 Hz or 432 Hz.',
      inputs: [
        f('mode', 'select', { label: 'Find', default: 'note', options: opts([['note', 'Frequency of a note'], ['frequency', 'Note of a frequency']]) }),
        f('note', 'select', { label: 'Note', default: '0', options: NOTE_OPTIONS, ...show('mode', 'note') }),
        f('octave', 'integer', { label: 'Octave (middle C is C4)', default: 4, min: -1, max: 9, ...show('mode', 'note') }),
        f('freq', 'number', { label: 'Frequency', suffix: 'Hz', default: 450, min: 8, max: 20000, ...show('mode', 'frequency') }),
        f('a4', 'number', { label: 'Tuning: A4 =', suffix: 'Hz', default: 440, min: 380, max: 480 }),
      ],
      output: {
        headline: q('result', 'Frequency of the note'),
        stats: [t('name', 'Note'), i('midi', 'MIDI note number'), q('frequency', 'Frequency entered or worked out'), q('cents', 'Off the note by'), q('period', 'Period of one cycle'), q('octaveUp', 'One octave up'), q('octaveDown', 'One octave down')],
        table: { path: 'rows', columns: [{ path: 'note', label: 'Note', format: 'text' }, { path: 'hz', label: 'Frequency', format: 'qty' }, { path: 'midi', label: 'MIDI', format: 'int' }] },
      },
      answer: 'In equal temperament f = 440 x 2^((n - 69) / 12), with n the MIDI note number. Middle C (C4, n = 60) is 440 x 2^(-9/12) = 261.63 Hz, and A5 is 880 Hz. A string sounding 450 Hz is nearest to A4 and 1,200 x log2(450 / 440) = 38.9 cents sharp.',
      method: [
        'n = 12 x (octave + 1) + semitone (C = 0 to B = 11); f = A4 x 2^((n - 69) / 12). From a frequency: n = 69 + 12 log2(f / A4), rounded to the nearest note; cents off = 100 x (exact n - nearest n).',
        'A4 = 440 Hz is the standard tuning pitch (ISO 16). An octave doubles the frequency; a semitone is a factor of 2^(1/12), or 100 cents.',
      ],
      limits: [
        'Twelve-tone equal temperament only: just intonation, other temperaments and stretched piano tuning give slightly different frequencies.',
        'Real instruments sound overtones too; the frequency here is the fundamental.',
      ],
      examples: [
        { id: 'middle-c', title: 'Middle C (C4) at A4 = 440 Hz', input: { mode: 'note', note: '0', octave: 4, a4: 440 } },
        { id: 'tuner', title: 'Which note is 450 Hz?', input: { mode: 'frequency', freq: 450, a4: 440 } },
        { id: 'a442', title: 'E5 with an orchestra tuned to A4 = 442 Hz', input: { mode: 'note', note: '4', octave: 5, a4: 442 } },
      ],
      related: ['wavelength-frequency-calculator', 'speed-of-sound-calculator', 'log-calculator', 'exponent-calculator'],
    },
    // ---- 31. Image file size -------------------------------------------------------------
    {
      ...common, id: 'BP031', slug: 'image-file-size-calculator', fn: 'bpImageSize',
      sourceIds: [], sources: [IEC_PREFIX],
      name: 'Image File Size Calculator', line: 'Uncompressed image size from pixels or print size and bit depth',
      title: 'Image File Size Calculator: MB from Pixels | LIVDAR',
      description: 'Uncompressed size of an image from its width and height in pixels, or its print size and dpi, and the bit depth, in MB and MiB, with a compression ratio and frames.',
      h1: 'Image file size calculator',
      intro: 'Enter the pixel size, or the print size and resolution, and the bit depth. Add a compression ratio for a compressed format, and frames for a sequence.',
      inputs: [
        f('mode', 'select', { label: 'Image size from', default: 'pixels', options: opts([['pixels', 'Width and height in pixels'], ['print', 'Print size and dpi']]) }),
        f('width', 'integer', { label: 'Width', suffix: 'px', default: 6000, min: 1, max: 1000000, ...show('mode', 'pixels') }),
        f('height', 'integer', { label: 'Height', suffix: 'px', default: 4000, min: 1, max: 1000000, ...show('mode', 'pixels') }),
        f('printW', 'number', { label: 'Print width', default: 8, exclusiveMin: 0, max: 10000, ...show('mode', 'print') }),
        f('printH', 'number', { label: 'Print height', default: 10, exclusiveMin: 0, max: 10000, ...show('mode', 'print') }),
        f('printUnit', 'select', { label: 'Print unit', default: 'in', options: opts([['in', 'inches'], ['cm', 'centimetres']]), presets: { in: { printW: 8, printH: 10 }, cm: { printW: 20, printH: 25 } }, ...show('mode', 'print') }),
        f('dpi', 'number', { label: 'Resolution', suffix: 'dpi', default: 300, exclusiveMin: 0, max: 10000, ...show('mode', 'print') }),
        f('depth', 'select', { label: 'Bit depth', default: '24', options: opts([['24', '24 bit colour (8 bits per RGB channel)'], ['48', '48 bit colour (16 bits per channel)'], ['32', '32 bit (RGB and alpha)'], ['64', '64 bit (16 bit RGB and alpha)'], ['8', '8 bit greyscale or indexed'], ['16', '16 bit greyscale'], ['1', '1 bit black and white']]) }),
        f('ratio', 'number', { label: 'Compression ratio (1 = none)', default: 1, min: 1, max: 1000 }),
        f('frames', 'integer', { label: 'Frames or images', default: 1, min: 1, max: 100000 }),
      ],
      output: {
        headline: q('result', 'File size'),
        stats: [q('mib', 'In MiB'), q('kb', 'In kB'), q('gb', 'In GB'), q('bytes', 'In bytes'), q('megapixels', 'Megapixels'), t('pixels', 'Pixel size'), q('raw', 'Uncompressed size of one frame')],
        table: { path: 'rows', columns: [{ path: 'depth', label: 'Bit depth', format: 'text' }, { path: 'mb', label: 'Size', format: 'qty' }] },
      },
      answer: 'Uncompressed size = width x height x bits per pixel / 8. A 6,000 x 4,000 photo (24 MP) in 24 bit colour is 6,000 x 4,000 x 3 = 72,000,000 bytes: 72 MB, or 68.7 MiB. An 8 x 10 in print at 300 dpi is 2,400 x 3,000 pixels, 21.6 MB uncompressed; a JPEG file of it is usually far smaller.',
      method: [
        'Bytes = width x height x bit depth / 8 / compression ratio x frames. From a print: pixels = inches x dpi (1 in = 2.54 cm).',
        'MB = 10^6 bytes and MiB = 2^20 bytes; kB = 1,000 and KiB = 1,024 bytes (IEC 80000-13).',
      ],
      limits: [
        'Compressed formats (JPEG, PNG, HEIF, video) vary with the content: the ratio is your estimate, not a property of the format.',
        'File headers, metadata, colour profiles and previews add a little to the size.',
      ],
      examples: [
        { id: 'photo', title: '24 MP photo, 6,000 x 4,000, 24 bit', input: { mode: 'pixels', width: 6000, height: 4000, depth: '24', ratio: 1, frames: 1 } },
        { id: 'print', title: '8 x 10 in print at 300 dpi', input: { mode: 'print', printW: 8, printH: 10, printUnit: 'in', dpi: 300, depth: '24', ratio: 1, frames: 1 } },
        { id: 'video', title: 'One minute of 4K at 30 frames per second, 16 bit, raw', input: { mode: 'pixels', width: 3840, height: 2160, depth: '48', ratio: 1, frames: 1800 } },
      ],
      related: ['data-size-converter', 'download-time-calculator', 'aspect-ratio-calculator', 'ppi-calculator'],
    },
    // ---- 32. Focal length -------------------------------------------------------------
    {
      ...common, id: 'BP032', slug: 'focal-length-calculator', fn: 'bpFocalLength',
      sourceIds: [], sources: [],
      name: 'Focal Length Calculator', line: 'Angle of view, thin lens equation and crop factor',
      title: 'Focal Length Calculator: Angle of View, Thin Lens | LIVDAR',
      description: 'Angle of view of a lens on full frame, APS-C, Four Thirds or your own sensor, its crop factor and full frame equivalent, and the thin lens equation 1/f = 1/do + 1/di.',
      h1: 'Focal length calculator',
      intro: 'Pick angle of view to see what a lens covers on your sensor, image distance to use the thin lens equation, or focal length from the two distances.',
      inputs: [
        f('mode', 'select', { label: 'Find', default: 'fov', options: opts([['fov', 'Angle of view and crop factor'], ['image', 'Image distance from focal length'], ['focal', 'Focal length from both distances']]) }),
        f('f', 'number', { label: 'Focal length', suffix: 'mm', default: 50, exclusiveMin: 0, max: 100000, ...show('mode', 'fov', 'image') }),
        f('objDist', 'number', { label: 'Object distance', default: 2000, exclusiveMin: 0, max: 10000000, crossCheck: true, ...show('mode', 'image', 'focal') }),
        f('imgDist', 'number', { label: 'Image distance', default: 52, exclusiveMin: 0, max: 10000000, ...show('mode', 'focal') }),
        f('dUnit', 'select', { label: 'Distance unit', default: 'mm', options: opts([['mm', 'millimetres'], ['cm', 'centimetres'], ['m', 'metres']]), presets: { mm: { objDist: 2000, imgDist: 52 }, cm: { objDist: 200, imgDist: 5.2 }, m: { objDist: 2, imgDist: 0.052 } }, ...show('mode', 'image', 'focal') }),
        f('sensor', 'select', { label: 'Sensor', default: 'ff', options: opts([['ff', 'Full frame (36 x 24 mm)'], ['apsc', 'APS-C (23.5 x 15.6 mm; sizes vary by maker)'], ['m43', 'Four Thirds (17.3 x 13 mm)'], ['custom', 'My sensor size']]) }),
        f('sw', 'number', { label: 'Sensor width', suffix: 'mm', default: 36, exclusiveMin: 0, max: 1000, ...show('sensor', 'custom') }),
        f('sh', 'number', { label: 'Sensor height', suffix: 'mm', default: 24, exclusiveMin: 0, max: 1000, ...show('sensor', 'custom') }),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [q('horizontal', 'Horizontal angle of view'), q('vertical', 'Vertical angle of view'), q('diagonal', 'Diagonal angle of view'), q('crop', 'Crop factor'), q('equivalent', 'Full frame equivalent focal length'), q('focal', 'Focal length'), q('imageDist', 'Image distance'), q('magnification', 'Magnification'), t('image', 'Image')],
        table: { path: 'rows', columns: [{ path: 'f', label: 'Focal length', format: 'qty' }, { path: 'h', label: 'Horizontal angle', format: 'qty' }, { path: 'd', label: 'Diagonal angle', format: 'qty' }, { path: 'eq', label: 'Full frame equivalent', format: 'qty' }] },
      },
      answer: 'A lens covers an angle of view of 2 x arctan(sensor size / (2 x focal length)). A 50 mm lens on full frame (36 x 24 mm) sees 39.6° across, 27.0° vertically and 46.8° on the diagonal. Focused on something 2 m away, the thin lens equation 1/f = 1/do + 1/di puts the image 1 / (1/50 - 1/2,000) = 51.28 mm behind the lens.',
      method: [
        'Angle of view = 2 x arctan(d / (2f)) for the sensor width, height or diagonal d, with the lens focused at infinity.',
        'Crop factor = 43.27 mm (full frame diagonal) / sensor diagonal; equivalent focal length = f x crop factor.',
        'Thin lens: 1/f = 1/do + 1/di; magnification m = -di / do; a negative image distance means a virtual image.',
      ],
      limits: [
        'Real lenses are thick and some distort: angles near infinity focus and at short distances (focus breathing) differ a little from the formula.',
        'APS-C sizes differ between makers; enter your sensor size for an exact crop factor.',
      ],
      examples: [
        { id: 'fifty', title: '50 mm lens on full frame', input: { mode: 'fov', f: 50, sensor: 'ff' } },
        { id: 'thin-lens', title: '50 mm lens focused at 2 m', input: { mode: 'image', f: 50, objDist: 2, dUnit: 'm', sensor: 'ff' } },
        { id: 'm43', title: '25 mm lens on Four Thirds', input: { mode: 'fov', f: 25, sensor: 'm43' } },
      ],
      related: ['exposure-calculator', 'aspect-ratio-calculator', 'trig-calculator', 'projector-throw-calculator'],
    },
    // ---- 33. Exposure value -------------------------------------------------------------
    {
      ...common, id: 'BP033', slug: 'exposure-calculator', fn: 'bpExposure',
      sourceIds: [], sources: [],
      name: 'Exposure Calculator', line: 'Exposure value (EV) from aperture, shutter and ISO',
      title: 'Exposure Calculator: EV from Aperture and Shutter | LIVDAR',
      description: 'Exposure value (EV) of an aperture and shutter speed, the light level they suit at your ISO stated at ISO 100, and every equivalent aperture and shutter pair.',
      h1: 'Exposure value calculator (EV)',
      intro: 'Enter the f-number, the shutter speed (1/125 or 2 for two seconds) and the ISO. The table lists the apertures and speeds that give the same exposure.',
      inputs: [
        f('aperture', 'number', { label: 'Aperture f-number', default: 8, min: 0.5, max: 128 }),
        f('shutter', 'text', { label: 'Shutter speed in seconds', default: '1/125', maxLength: 20, hint: 'For example 1/250, 0.5 or 30' }),
        f('iso', 'number', { label: 'ISO', default: 400, min: 1, max: 1000000 }),
      ],
      output: {
        headline: q('result', 'Exposure value of the settings'),
        stats: [q('ev100', 'Light level these settings suit, at ISO 100'), q('stopsFrom100', 'ISO in stops above 100'), t('aperture', 'Aperture'), t('shutter', 'Shutter speed'), t('nearest', 'Nearest standard speed')],
        table: { path: 'rows', columns: [{ path: 'a', label: 'Aperture', format: 'text' }, { path: 'b', label: 'Same exposure at', format: 'text' }, { path: 'c', label: 'Nearest standard speed', format: 'text' }] },
      },
      answer: 'Exposure value EV = log2(N² / t). f/8 at 1/125 s is log2(64 x 125) = log2(8,000) = 12.97, about EV 13. At ISO 400 those settings suit a scene of EV 10.97 measured at ISO 100, two stops darker, because each doubling of ISO is one stop. f/5.6 at 1/250 s and f/11 at 1/60 s give the same exposure.',
      method: [
        'EV = log2(N² / t), with N the f-number and t the shutter time in seconds; one EV step is one stop, double or half the light.',
        'Scene light level at ISO 100: EV100 = EV - log2(ISO / 100). Equal exposure at another aperture: t = N² / 2^EV, with the nearest standard speed from 30 s to 1/8,000 s.',
      ],
      limits: [
        'Marked f-numbers are rounded (f/5.6 is really 5.66), and real shutters vary a little, so a meter or a test shot is the final check.',
        'Film needs extra time for very long exposures (reciprocity failure); use the film exposure calculator for that.',
      ],
      examples: [
        { id: 'f8', title: 'f/8 at 1/125 s, ISO 400', input: { aperture: 8, shutter: '1/125', iso: 400 } },
        { id: 'sunny', title: 'f/16 at 1/100 s, ISO 100 (sunny day)', input: { aperture: 16, shutter: '1/100', iso: 100 } },
        { id: 'night', title: 'f/2.8 for 15 s at ISO 1600 (night sky)', input: { aperture: 2.8, shutter: '15', iso: 1600 } },
      ],
      related: ['film-exposure-calculator', 'focal-length-calculator', 'golden-hour-calculator', 'log-calculator'],
    },
    // ---- 34. Film exposure ----------------------------------------------------------------
    {
      ...common, id: 'BP034', slug: 'film-exposure-calculator', fn: 'bpFilmExposure',
      sourceIds: [], sources: [SCHWARZSCHILD],
      name: 'Film Exposure Calculator', line: 'Sunny 16 settings and reciprocity correction for film',
      title: 'Film Exposure Calculator: Sunny 16, Reciprocity | LIVDAR',
      description: 'Shutter speed by the sunny 16 rule for your film speed, light and aperture, and long exposure reciprocity correction with Schwarzschild\'s law t = t_m^p for your film.',
      h1: 'Film exposure calculator (sunny 16 and reciprocity)',
      intro: 'Use sunny 16 to expose without a meter: pick the light, the film ISO and the aperture you want. For long exposures, correct the metered time for reciprocity failure.',
      inputs: [
        f('mode', 'select', { label: 'Calculate', default: 'sunny16', options: opts([['sunny16', 'Sunny 16 exposure'], ['reciprocity', 'Reciprocity correction for a long exposure']]) }),
        f('light', 'select', { label: 'Light', default: 'sunny', options: opts([['snow', 'Snow or sand in bright sun (f/22)'], ['sunny', 'Bright sun, distinct shadows (f/16)'], ['slight', 'Hazy sun, soft shadows (f/11)'], ['overcast', 'Overcast, barely visible shadows (f/8)'], ['heavy', 'Heavy overcast, no shadows (f/5.6)'], ['shade', 'Open shade or sunset (f/4)']]), ...show('mode', 'sunny16') }),
        f('iso', 'number', { label: 'Film speed (ISO)', default: 400, min: 1, max: 100000, ...show('mode', 'sunny16') }),
        f('aperture', 'number', { label: 'Aperture you want to use (f-number)', default: 8, min: 0.5, max: 128, ...show('mode', 'sunny16') }),
        f('metered', 'text', { label: 'Metered time in seconds', default: '10', maxLength: 20, hint: 'For example 4, 30 or 1/2', ...show('mode', 'reciprocity') }),
        f('p', 'number', { label: 'Schwarzschild exponent p of your film', default: 1.3, min: 1, max: 3, hint: 'From the film data sheet or your own tests; 1 means no correction.', ...show('mode', 'reciprocity') }),
      ],
      output: {
        headline: t('result', 'Shutter time to use'),
        stats: [t('shutter', 'Exact time'), t('nearest', 'Nearest standard speed'), t('ruleAperture', 'Rule aperture for this light'), t('ruleShutter', 'Rule shutter speed (1/ISO)'), q('ev100', 'Light level of the rule, at ISO 100'), t('light', 'Light'), t('corrected', 'Corrected time'), q('extraStops', 'Extra exposure')],
        table: { path: 'rows', columns: [{ path: 'a', label: 'Aperture or metered time', format: 'text' }, { path: 'b', label: 'Time to use', format: 'text' }, { path: 'c', label: 'Nearest standard speed or extra exposure', format: 'text' }] },
      },
      answer: 'Sunny 16: in bright sun, use f/16 at 1/ISO seconds. With ISO 400 film that is f/16 at 1/400 s, or f/8 at 1/1600 s (two stops more light through the lens, two stops less time), and 1/2000 s is the nearest standard speed. For long exposures, Schwarzschild\'s law t_c = t_m^p corrects reciprocity failure: a metered 10 s with p = 1.3 becomes 20 s.',
      method: [
        'Sunny 16: shutter 1/ISO at f/16 in bright sun; snow and sand f/22, hazy sun f/11, overcast f/8, heavy overcast f/5.6, open shade f/4. At another aperture N: t = (1/ISO) x (N / N_rule)².',
        'Reciprocity: t_c = t_m^p for a metered time t_m over 1 s (Schwarzschild, 1900); extra exposure in stops = log2(t_c / t_m).',
      ],
      limits: [
        'Sunny 16 is a rule of thumb for front lit subjects in daylight; backlight, deep shade and indoor light need a meter.',
        'p differs from film to film and makers often publish a table instead: use the film data sheet where you have one, and bracket long exposures.',
      ],
      examples: [
        { id: 'sunny-400', title: 'ISO 400 film in bright sun at f/8', input: { mode: 'sunny16', light: 'sunny', iso: 400, aperture: 8 } },
        { id: 'overcast', title: 'ISO 100 film on an overcast day at f/5.6', input: { mode: 'sunny16', light: 'overcast', iso: 100, aperture: 5.6 } },
        { id: 'reciprocity', title: 'Metered 10 s, film exponent 1.3', input: { mode: 'reciprocity', metered: '10', p: 1.3 } },
      ],
      related: ['exposure-calculator', 'golden-hour-calculator', 'sunrise-sunset-calculator', 'focal-length-calculator'],
    },
    // ---- 35. PPI ----------------------------------------------------------------------
    {
      ...common, id: 'BP035', slug: 'ppi-calculator', fn: 'bpPpi',
      sourceIds: [], sources: [],
      name: 'PPI Calculator', line: 'Pixel density of a screen from resolution and diagonal',
      title: 'PPI Calculator: Pixels per Inch of a Screen | LIVDAR',
      description: 'Pixels per inch of a monitor, phone or TV from its resolution and diagonal, with the dot pitch, pixels per cm, the physical width and height and the aspect ratio.',
      h1: 'PPI calculator (pixel density)',
      intro: 'Enter the screen resolution and its diagonal. The table shows the pixel density common resolutions would have on a screen of the same size.',
      inputs: [
        f('width', 'integer', { label: 'Horizontal resolution', suffix: 'px', default: 1920, min: 1, max: 100000 }),
        f('height', 'integer', { label: 'Vertical resolution', suffix: 'px', default: 1080, min: 1, max: 100000 }),
        f('diagonal', 'number', { label: 'Screen diagonal', default: 24, exclusiveMin: 0, max: 10000 }),
        f('dUnit', 'select', { label: 'Diagonal unit', default: 'in', options: opts([['in', 'inches'], ['cm', 'centimetres']]), presets: { in: { diagonal: 24 }, cm: { diagonal: 61 } } }),
      ],
      output: {
        headline: q('result', 'Pixel density'),
        stats: [q('ppcm', 'Pixels per centimetre'), q('pitch', 'Dot pitch'), q('widthIn', 'Screen width'), q('heightIn', 'Screen height'), q('widthCm', 'Screen width in cm'), q('heightCm', 'Screen height in cm'), t('ratio', 'Aspect ratio'), q('megapixels', 'Megapixels'), q('diagonalCm', 'Diagonal in cm')],
        table: { path: 'rows', columns: [{ path: 'label', label: 'Resolution', format: 'text' }, { path: 'ppi', label: 'PPI at your diagonal', format: 'qty' }] },
      },
      answer: 'PPI = √(width² + height²) / diagonal. A 24 in Full HD monitor (1920 x 1080) has √(1920² + 1080²) = 2,202.9 pixels along its diagonal, so 2,202.9 / 24 = 91.8 ppi and a dot pitch of 25.4 / 91.8 = 0.277 mm. At the same size, 4K (3840 x 2160) is 183.6 ppi.',
      method: [
        'Diagonal in pixels = √(w² + h²); PPI = diagonal in pixels / diagonal in inches (1 in = 2.54 cm).',
        'Dot pitch = 25.4 mm / PPI; width = diagonal x w / √(w² + h²) and height likewise; the aspect ratio is w : h reduced by their greatest common divisor.',
      ],
      limits: [
        'Square pixels and the visible diagonal are assumed; curved and notched screens and rounded corners change the area a little.',
        'Whether pixels are visible also depends on your viewing distance and eyesight.',
      ],
      examples: [
        { id: 'monitor', title: '24 in Full HD monitor', input: { width: 1920, height: 1080, diagonal: 24, dUnit: 'in' } },
        { id: 'laptop', title: '14 in laptop at 2880 x 1800', input: { width: 2880, height: 1800, diagonal: 14, dUnit: 'in' } },
        { id: 'tv', title: '65 in 4K television', input: { width: 3840, height: 2160, diagonal: 65, dUnit: 'in' } },
      ],
      related: ['aspect-ratio-calculator', 'image-file-size-calculator', 'projector-throw-calculator', 'cm-to-inches', 'pixels-to-inches'],
    },
    // ---- 36. Projector throw --------------------------------------------------------------
    {
      ...common, id: 'BP036', slug: 'projector-throw-calculator', fn: 'bpProjectorThrow',
      sourceIds: ['nistUnits'], sources: [NIST],
      name: 'Projector Throw Calculator', line: 'Throw distance for a screen size, or screen size from a distance',
      title: 'Projector Throw Calculator: Distance and Screen | LIVDAR',
      description: 'How far a projector must stand from the screen for a picture size, from its throw ratio and the aspect ratio, or the picture size you get from a given distance.',
      h1: 'Projector throw distance calculator',
      intro: 'Enter the throw ratio from the projector\'s specifications (for a zoom lens, its two limits) and the screen diagonal, or the distance you have, to get the other.',
      inputs: [
        f('find', 'select', { label: 'Find', default: 'distance', options: opts([['distance', 'Throw distance for a screen size'], ['size', 'Screen size from a distance']]) }),
        f('throwRatio', 'number', { label: 'Throw ratio (distance / width)', default: 1.5, exclusiveMin: 0, max: 20, hint: 'For a zoom lens, the shortest throw ratio.' }),
        f('throwMax', 'number', { label: 'Longest throw ratio of a zoom lens (optional)', default: 0, min: 0, max: 20 }),
        f('aspect', 'select', { label: 'Picture aspect ratio', default: '16:9', options: opts([['16:9', '16:9'], ['16:10', '16:10'], ['4:3', '4:3'], ['2.39:1', '2.39:1 (cinema scope)'], ['1:1', '1:1']]) }),
        f('diagonal', 'number', { label: 'Screen diagonal', default: 100, exclusiveMin: 0, max: 10000, ...show('find', 'distance') }),
        f('sUnit', 'select', { label: 'Screen unit', default: 'in', options: opts([['in', 'inches'], ['cm', 'centimetres']]), presets: { in: { diagonal: 100 }, cm: { diagonal: 254 } } }),
        f('distance', 'number', { label: 'Throw distance (lens to screen)', default: 3, exclusiveMin: 0, max: 1000, ...show('find', 'size') }),
        f('dUnit', 'select', { label: 'Distance unit', default: 'm', options: opts([['m', 'metres'], ['ft', 'feet']]), presets: { m: { distance: 3 }, ft: { distance: 10 } } }),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [q('distance', 'Throw distance'), q('distanceOther', 'Distance in the other unit'), q('maxDistance', 'Farthest distance with the zoom'), q('diagonal', 'Screen diagonal'), q('minSize', 'Smallest picture with the zoom'), q('width', 'Picture width'), q('height', 'Picture height')],
        table: { path: 'rows', columns: [{ path: 'diag', label: 'Screen diagonal', format: 'qty' }, { path: 'distance', label: 'Throw distance', format: 'qty' }] },
      },
      answer: 'Throw distance = throw ratio x picture width. A 100 in 16:9 picture is 100 x 16 / √(16² + 9²) = 87.2 in (2.21 m) wide, so a projector with a throw ratio of 1.5 must stand 1.5 x 2.214 = 3.32 m (10.9 ft) from the screen. From 3 m, a throw ratio of 1.2 fills a 112.9 in screen.',
      method: [
        'Width = diagonal x a / √(a² + 1) and height = width / a, for the aspect ratio a (16:9 = 1.778).',
        'Distance = throw ratio x width; from a distance, width = distance / throw ratio. 1 in = 2.54 cm, 1 ft = 0.3048 m (NIST SP 811).',
      ],
      limits: [
        'Distances are from the lens to the screen; check where your maker measures from, and allow for the mount.',
        'Lens shift, keystone correction and digital zoom change the picture size and are not included.',
      ],
      examples: [
        { id: 'hundred', title: '100 in 16:9 screen, throw ratio 1.5', input: { find: 'distance', throwRatio: 1.5, throwMax: 0, aspect: '16:9', diagonal: 100, sUnit: 'in', dUnit: 'm' } },
        { id: 'from-3m', title: 'Picture from 3 m with a 1.2 throw ratio', input: { find: 'size', throwRatio: 1.2, throwMax: 0, aspect: '16:9', distance: 3, dUnit: 'm', sUnit: 'in' } },
        { id: 'zoom', title: '120 in screen, zoom lens 1.3 to 2.1', input: { find: 'distance', throwRatio: 1.3, throwMax: 2.1, aspect: '16:9', diagonal: 120, sUnit: 'in', dUnit: 'ft' } },
      ],
      related: ['aspect-ratio-calculator', 'ppi-calculator', 'focal-length-calculator', 'length-converter'],
    },
  ];
}

export const ART = {
  'pipe-volume-calculator': ['how much water a pipe holds', 'a cut-away copper pipe filled with water, a measuring jug and a tape measure along its length'],
  'concrete-block-calculator': ['counting blocks for a wall', 'a half built wall of grey concrete blocks with a trowel and a stack of blocks beside it'],
  'flooring-calculator': ['boxes of flooring for rooms', 'a floor plan of two rooms with laminate planks being laid and a few boxes of planks'],
  'grade-percentage-calculator': ['the steepness of a road or ramp', 'a road climbing a hill with a triangle showing rise and run and a grade sign'],
  'lumber-weight-calculator': ['how heavy a stack of lumber is', 'a stack of boards on a scale with wood grain end cuts of different species'],
  'retaining-wall-calculator': ['blocks and gravel for a garden retaining wall', 'a stepped garden with a block retaining wall, gravel behind it and cap blocks on top'],
  'wall-framing-calculator': ['studs and plates of a framed wall', 'a timber wall frame with evenly spaced studs, top and bottom plates and a window opening'],
  'angle-of-elevation-calculator': ['measuring a tree by its angle', 'a person looking up at a tall tree with a dashed line of sight and an angle arc'],
  'cfm-calculator': ['air changes in a room', 'a room with a ceiling fan and an extractor vent with airflow arrows circulating'],
  'concrete-weight-calculator': ['how much a concrete slab weighs', 'a concrete slab on a large scale with a reinforcement mesh and a cement mixer'],
  'spiral-staircase-calculator': ['planning a spiral staircase', 'a spiral staircase around a central pole seen from above and from the side'],
  'arch-calculator': ['the curve of a circular arch', 'a brick arch over a doorway with its circle centre and radius line drawn in'],
  'baluster-calculator': ['spacing balusters on a railing', 'a deck railing between two posts with evenly spaced balusters and a ruler'],
  'carpet-calculator': ['carpet off the roll for rooms', 'a carpet roll being unrolled across a room plan with a cutting knife'],
  'deck-stain-calculator': ['staining a wooden deck', 'a wooden deck half stained with a brush, a roller tray and a can of stain'],
  'metal-weight-calculator': ['the weight of metal bars and plates', 'steel plates, round bars and square tubes stacked next to a hanging scale'],
  'soil-calculator': ['filling raised beds and pots with soil', 'a wooden raised bed and round planters with bags of soil and a garden shovel'],
  'grass-seed-calculator': ['seed for a new lawn', 'a hand spreader scattering grass seed on fresh soil with a bag of seed beside it'],
  'capacitance-calculator': ['how much charge a capacitor stores', 'two parallel metal plates with a gap and field lines, beside small electronic capacitors'],
  'impulse-calculator': ['force over a short time changes momentum', 'a bat striking a baseball with motion lines and a short timer'],
  'normal-force-calculator': ['how hard a surface pushes back', 'a box resting on a tilted ramp with arrows for weight, normal force and friction'],
  'displacement-calculator': ['how far something moves while it speeds up', 'a cart on a straight track with distance markers and a speed arrow growing longer'],
  'joules-to-volts-calculator': ['energy per charge is voltage', 'a battery, a voltmeter and charges flowing along a wire with small energy sparks'],
  'lumens-to-watts-calculator': ['light output against power used', 'an old incandescent bulb next to an LED bulb with light rays and a small power meter'],
  'resistance-calculator': ['the resistance of a wire', 'a coil of copper wire, an ohmmeter and resistors arranged in series and in parallel'],
  'engine-horsepower-calculator': ['engine power from torque and speed', 'a car engine on a test stand with a rev counter and a torque wrench'],
  'horsepower-calculator': ['power as work done over time', 'a horse lifting a weight with a pulley next to a stopwatch'],
  'earthquake-energy-calculator': ['the energy of earthquakes', 'a seismograph drawing jagged waves next to a cracked ground cross section'],
  'battery-life-calculator': ['how long a battery lasts', 'a battery with a level indicator connected to a small sensor and a calendar'],
  'musical-note-frequency-calculator': ['the pitch of musical notes', 'a piano keyboard with sound waves rising from the keys and a tuning fork'],
  'image-file-size-calculator': ['the size of an image file', 'a photo made of visible pixels with a stack of memory cards and a progress bar'],
  'focal-length-calculator': ['what a lens sees', 'a camera lens with light rays converging on a sensor and an angle of view cone'],
  'exposure-calculator': ['balancing aperture and shutter speed', 'a camera lens aperture blades, a shutter dial and a light meter'],
  'film-exposure-calculator': ['exposing film without a meter', 'a vintage film camera on a tripod in sunlight with a roll of film and the sun'],
  'ppi-calculator': ['how sharp a screen is', 'a monitor with a magnified corner showing a grid of pixels and a measuring diagonal'],
  'projector-throw-calculator': ['placing a projector for a screen', 'a projector on a table casting a beam onto a wall screen with a distance line'],
};
