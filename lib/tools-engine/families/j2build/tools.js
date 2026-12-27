// Family j2build: tool definitions (owned by its builder, round J group j2).
// Pool, roof framing, structural beams and bolts, firewood, crafts, engine,
// chain, curtains, photography and battery calculators. Ids use the QE
// prefix. Every formula is a standard definition cited in the tool's sources;
// every price, strength or product figure is the reader's input. HOLD until
// the owner approves them. No research figures here (this repository is
// public).

import { schemaField as f } from '../../core.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const when = (field, ...values) => ({ showWhen: { field, in: values } });
const BASE = { status: 'HOLD', researchDecision: 'DISCOVERY_2026_12_19_J_MEASURED', riskClass: 'low', batch: 32, engineId: 'EVERYDAY', family: 'j2build', category: 'everyday', sourceIds: [], cta: 'move', cta2: 'work' };
const HOME = { ...BASE, cta: 'move', cta2: 'areas' };
const CRAFT = { ...BASE, cta: 'stay', cta2: 'work' };
const q = (path, label) => ({ path, format: 'qty', label });
const pct = (path, label) => ({ path, format: 'pct', label });
const n2 = (path, label) => ({ path, format: 'num2', label });
const n3 = (path, label) => ({ path, format: 'num3', label });
const int = (path, label) => ({ path, format: 'int', label });
const term = (path, label) => ({ path, format: 'term', label });
const money = (path, label) => ({ path, format: 'money', label });
const YES_NO = { yes: 'Yes', no: 'No' };

const CDC_MAHC = { name: 'CDC Model Aquatic Health Code (MAHC): free chlorine levels and water quality for pools', url: 'https://www.cdc.gov/model-aquatic-health-code/' };
const NIST_SI = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };
const WPA = { name: 'World Pool-Billiard Association: equipment specifications (playing surface of a 9 ft table 100 x 50 in)', url: 'https://wpapool.com/equipment-specifications/' };
const TPI = { name: 'Truss Plate Institute: national design standard for metal plate connected wood truss construction (ANSI/TPI 1)', url: 'https://www.tpinst.org/' };
const AWC_DA6 = { name: 'American Wood Council, Design Aid No. 6: Beam design formulas with shear and moment diagrams', url: 'https://awc.org/wp-content/uploads/2021/12/AWC-DA6-BeamFormulas-0710.pdf' };
const EUROCODE = { name: 'European Commission JRC: the EN Eurocodes (EN 1993 steel: E = 210 GPa; EN 1999 aluminium: E = 70 GPa)', url: 'https://eurocodes.jrc.ec.europa.eu/EN-Eurocodes' };
const NIST_WATER = { name: 'NIST Chemistry WebBook: thermophysical properties of fluid systems (water)', url: 'https://webbook.nist.gov/chemistry/fluid/' };
const ISO898 = { name: 'ISO 898-1: Mechanical properties of fasteners, bolts, screws and studs (tensile stress area As = π/4 (d - 0.9382 P)²)', url: 'https://www.iso.org/standard/60266.html' };
const ASME_B11 = { name: 'ASME B1.1: Unified inch screw threads (tensile stress area As = 0.7854 (D - 0.9743 / n)²)', url: 'https://www.asme.org/codes-standards/find-codes-standards/b1-1-unified-inch-screw-threads-un-unr-thread-form' };
const SHIGLEY = { name: 'Budynas and Nisbett, Shigley’s Mechanical Engineering Design (bolt torque T = K F d; roller chain length)', url: 'https://www.mheducation.com/highered/mhp/product/shigley-s-mechanical-engineering-design.html' };
const NIST_HB130 = { name: 'NIST Handbook 130, Uniform Laws and Regulations: a cord is 128 cubic feet of wood ranked and well stowed', url: 'https://www.nist.gov/pml/owm/nist-handbook-130-current-edition' };
const MW_ELLIPSE = { name: 'Weisstein, Ellipse, MathWorld (Ramanujan’s approximation of the perimeter)', url: 'https://mathworld.wolfram.com/Ellipse.html' };
const MW_POLY = { name: 'Weisstein, Regular Polygon, MathWorld (side = 2 r tan(π/n) for the inscribed circle radius r)', url: 'https://mathworld.wolfram.com/RegularPolygon.html' };
const HEYWOOD = { name: 'Heywood, Internal Combustion Engine Fundamentals (volumetric efficiency and engine air flow)', url: 'https://www.mheducation.com/highered/mhp/product/internal-combustion-engine-fundamentals-2e.html' };
const ASME_B29 = { name: 'ASME B29.1: Precision power transmission roller chains, attachments and sprockets (chain pitches)', url: 'https://www.asme.org/codes-standards/find-codes-standards/b29-1-precision-power-transmission-roller-chains-attachments-sprockets' };
const RAY = { name: 'Ray, Applied Photographic Optics (Focal Press): depth of field, hyperfocal distance and circle of confusion', url: 'https://www.routledge.com/Applied-Photographic-Optics/Ray/p/book/9780240515403' };

export function TOOLS(currency) {
  return [
    // ---- QE001 Pool shock -------------------------------------------------------------
    {
      ...HOME, id: 'QE001', slug: 'pool-shock-calculator', fn: 'qePoolShock', sources: [CDC_MAHC, NIST_SI],
      name: 'Pool Shock Calculator', line: 'How much shock to raise free chlorine to your target',
      title: 'Pool Shock Calculator: How Much Shock for Your Pool | LIVDAR',
      description: 'Work out how much cal hypo, dichlor, lithium hypo or liquid chlorine raises your pool’s free chlorine from its test reading to the level you want.',
      h1: 'Pool shock calculator',
      intro: 'Enter the pool volume, your free chlorine test reading and the level you want to reach. Pick the product and type the available chlorine percentage from its label.',
      inputs: [
        f('unit', 'select', { label: 'Volume unit', default: 'usgal', options: opts([['usgal', 'US gallons'], ['l', 'litres'], ['m3', 'cubic metres (m³)']]), presets: { usgal: { volume: 10000 }, l: { volume: 40000 }, m3: { volume: 40 } } }),
        f('volume', 'number', { label: 'Pool volume', default: 10000, min: 1, max: 10000000 }),
        f('current', 'number', { label: 'Free chlorine now', suffix: 'ppm', default: 1, min: 0, max: 100, step: 0.1 }),
        f('target', 'number', { label: 'Target free chlorine', suffix: 'ppm', default: 10, min: 0, max: 100, step: 0.1, crossCheck: true, hint: 'Above the reading now' }),
        f('product', 'select', { label: 'Product', default: 'calhypo', options: opts([['calhypo', 'Calcium hypochlorite (cal hypo)'], ['dichlor', 'Sodium dichlor'], ['lithium', 'Lithium hypochlorite'], ['liquid', 'Liquid chlorine (sodium hypochlorite)']]), presets: { calhypo: { strength: 65 }, dichlor: { strength: 56 }, lithium: { strength: 35 }, liquid: { strength: 12.5 } } }),
        f('strength', 'number', { label: 'Available chlorine on the label', suffix: '%', default: 65, min: 1, max: 100, step: 0.1 }),
      ],
      output: {
        headline: q('headline', 'Shock to add'),
        stats: [q('grams', 'In grams'), q('pounds', 'In pounds'), q('ounces', 'In ounces'), q('litres', 'Liquid in litres'), q('gallons', 'Liquid in US gallons'), q('floz', 'Liquid in fluid ounces'),
          q('chlorine', 'Available chlorine added'), q('rise', 'Rise in free chlorine'), q('poolLitres', 'Pool volume in litres'), q('perTenThousand', 'Dose per 10,000 L')],
      },
      answer: 'One ppm is one milligram of chlorine per litre. A 10,000 US gallon pool holds 37,854 L; raising free chlorine from 1 to 10 ppm needs 9 x 37,854 / 1,000 = 340.7 g of available chlorine. Cal hypo at 65% gives that in 340.7 / 0.65 = 524 g, about 1.16 lb.',
      method: [
        'Chlorine needed (g) = rise in ppm x pool litres / 1,000, since 1 ppm = 1 mg/L.',
        'Product = chlorine / (available chlorine % / 100); for liquid chlorine the trade percent is grams per 100 mL, so the answer is in mL.',
      ],
      limits: [
        'Sunlight, swimmers and organic matter use chlorine up, and cyanuric acid changes the level you need: retest after the pump has run.',
        'Follow the product label and add chemicals to water, never water to chemicals; never mix different chlorine products.',
      ],
      examples: [
        { id: 'calhypo', title: '10,000 gal from 1 to 10 ppm with 65% cal hypo', input: { unit: 'usgal', volume: 10000, current: 1, target: 10, product: 'calhypo', strength: 65 } },
        { id: 'liquid', title: '40 m³ from 0 to 5 ppm with 12.5% liquid', input: { unit: 'm3', volume: 40, current: 0, target: 5, product: 'liquid', strength: 12.5 } },
      ],
      related: ['pool-volume-calculator', 'pool-salt-calculator', 'water-heating-calculator'],
    },
    // ---- QE002 Pool table room size ---------------------------------------------------
    {
      ...HOME, id: 'QE002', slug: 'pool-table-room-size-calculator', fn: 'qePoolTableRoom', sources: [WPA],
      name: 'Pool Table Room Size Calculator', line: 'Room needed for a pool table and your cue length',
      title: 'Pool Table Room Size Calculator: Room for a Full Stroke | LIVDAR',
      description: 'Find the minimum room length and width for a 7, 8 or 9 foot pool table with your cue length, and check whether the table fits in your room.',
      h1: 'Pool table room size calculator',
      intro: 'Pick the table size or type its playing surface, enter your cue length and your room size in feet. The room must leave one cue length past every rail.',
      terms: YES_NO,
      inputs: [
        f('table', 'select', { label: 'Table', default: '9', options: opts([['9', '9 ft (100 x 50 in playing surface)'], ['8', '8 ft (88 x 44 in)'], ['7', '7 ft (78 x 39 in)'], ['custom', 'Other size']]), presets: { 9: { length: 100, width: 50 }, 8: { length: 88, width: 44 }, 7: { length: 78, width: 39 }, custom: { length: 100, width: 50 } } }),
        f('length', 'number', { label: 'Playing surface length', suffix: 'in', default: 100, min: 20, max: 200 }),
        f('width', 'number', { label: 'Playing surface width', suffix: 'in', default: 50, min: 10, max: 100, crossCheck: true }),
        f('cue', 'number', { label: 'Cue length', suffix: 'in', default: 58, min: 30, max: 70, hint: 'A standard cue is 57 to 58 in' }),
        f('roomLength', 'number', { label: 'Your room length', suffix: 'ft', default: 20, min: 1, max: 100 }),
        f('roomWidth', 'number', { label: 'Your room width', suffix: 'ft', default: 15, min: 1, max: 100 }),
      ],
      output: {
        headline: q('headline', 'Minimum room length'),
        stats: [q('roomWidthFt', 'Minimum room width'), q('roomLengthIn', 'Room length in inches'), q('roomWidthIn', 'Room width in inches'), q('roomLengthM', 'Room length in metres'), q('roomWidthM', 'Room width in metres'),
          q('area', 'Floor area'), q('areaM', 'Floor area in m²'), term('fits', 'Fits your room with this cue'), q('maxCue', 'Longest cue your room allows')],
        table: { path: 'rows', columns: [{ path: 'cue', label: 'Cue', format: 'qty' }, { path: 'length', label: 'Room length', format: 'qty' }, { path: 'width', label: 'Room width', format: 'qty' }] },
      },
      answer: 'Add one cue length to each side of the playing surface. A 9 ft table plays on 100 x 50 in; with a 58 in cue the room must be 100 + 2 x 58 = 216 in (18 ft) long and 50 + 2 x 58 = 166 in (13.83 ft) wide. A 20 x 15 ft room fits it, and allows cues up to 65 in.',
      method: [
        'Room length = playing length + 2 x cue length; room width = playing width + 2 x cue length.',
        'Longest cue = the smaller of (room length - playing length) / 2 and (room width - playing width) / 2. Playing surface sizes from the WPA equipment specifications.',
      ],
      limits: [
        'Measured to the walls: furniture, doors, radiators and columns take space; a shorter cue (48 or 52 in) helps in tight spots.',
        'Table sizes differ a little by maker: measure the playing surface inside the cushions when you can.',
      ],
      examples: [
        { id: 'nine', title: '9 ft table, 58 in cue, 20 x 15 ft room', input: { table: '9', length: 100, width: 50, cue: 58, roomLength: 20, roomWidth: 15 } },
        { id: 'seven', title: '7 ft table, 57 in cue, 16 x 12 ft room', input: { table: '7', length: 78, width: 39, cue: 57, roomLength: 16, roomWidth: 12 } },
      ],
      related: ['area-calculator', 'rectangle-calculator', 'feet-to-inches'],
    },
    // ---- QE003 Roof truss -------------------------------------------------------------
    {
      ...HOME, id: 'QE003', slug: 'roof-truss-calculator', fn: 'qeRoofTruss', sources: [TPI],
      name: 'Roof Truss Calculator', line: 'Chord and web lengths and truss count for a gable roof',
      title: 'Roof Truss Calculator: Chords, Webs and Number of Trusses | LIVDAR',
      description: 'Get the top chord, bottom chord and web lengths of a Fink or king post truss from span, pitch and overhang, and how many trusses a building needs.',
      h1: 'Roof truss calculator',
      intro: 'Enter the span (wall to wall), the roof pitch as rise in 12, the overhang, the building length and the truss spacing. Lengths are centre line lengths.',
      inputs: [
        f('type', 'select', { label: 'Truss type', default: 'fink', options: opts([['fink', 'Fink (W) truss'], ['kingpost', 'King post truss']]) }),
        f('unit', 'select', { label: 'Unit', default: 'ft', options: opts([['ft', 'feet'], ['m', 'metres']]), presets: { ft: { span: 24, overhang: 1, buildingLength: 40, spacing: 2 }, m: { span: 8, overhang: 0.4, buildingLength: 12, spacing: 0.6 } } }),
        f('span', 'number', { label: 'Span', default: 24, min: 1, max: 200 }),
        f('pitch', 'number', { label: 'Roof pitch', suffix: 'in 12', default: 6, min: 0.5, max: 24, step: 0.5 }),
        f('overhang', 'number', { label: 'Overhang (level)', default: 1, min: 0, max: 10, step: 0.1 }),
        f('buildingLength', 'number', { label: 'Building length', default: 40, min: 1, max: 2000 }),
        f('spacing', 'number', { label: 'Truss spacing', default: 2, min: 0.1, max: 20, step: 0.1, crossCheck: true, hint: 'Usually 2 ft (24 in) or 0.6 m' }),
      ],
      output: {
        headline: q('headline', 'Top chord (each side)'),
        stats: [q('bottomChord', 'Bottom chord'), q('rise', 'Rise at the peak'), q('angle', 'Roof angle'), n3('pitchFactor', 'Pitch factor'), q('webShort', 'Short web (each)'), q('webLong', 'Long web (each)'), q('kingPost', 'King post'),
          q('perTruss', 'Member length in one truss'), int('count', 'Trusses needed'), q('total', 'Member length for all trusses')],
        figure: {
          label: 'The truss', ratio: [4, 3],
          words: { toScale: 'Centre lines drawn to scale', top: 'Top chord', bottom: 'Bottom chord', rise: 'Rise', overhang: 'Overhang', short: 'Short web', long: 'Long web', post: 'King post' },
        },
      },
      answer: 'Rise = half the span x pitch / 12, and each top chord is the run plus overhang times the pitch factor. A 24 ft span at 6 in 12 rises 6 ft; with a 1 ft overhang each top chord is 13 x 1.118 = 14.53 ft. A Fink truss has two 3.61 ft and two 7.21 ft webs, and a 40 ft building at 2 ft spacing needs 21 trusses.',
      method: [
        'Rise = span / 2 x pitch / 12; pitch factor = √(1 + (pitch / 12)²); top chord = (span / 2 + overhang) x pitch factor.',
        'Fink webs run from the bottom chord third points to the top chord midpoints and to the peak; king post = rise. Trusses = building length / spacing + 1, rounded down then plus one.',
      ],
      limits: [
        'Geometry only: lumber sizes, plates, loads and bracing come from a truss designer under ANSI/TPI 1 and your building code.',
        'Cut lengths differ from centre line lengths by the member depth and the heel height.',
      ],
      examples: [
        { id: 'fink', title: '24 ft Fink truss at 6 in 12, 40 ft building', input: { type: 'fink', unit: 'ft', span: 24, pitch: 6, overhang: 1, buildingLength: 40, spacing: 2 } },
        { id: 'king', title: '8 m king post truss at 4 in 12', input: { type: 'kingpost', unit: 'm', span: 8, pitch: 4, overhang: 0.4, buildingLength: 12, spacing: 0.6 } },
      ],
      related: ['roof-pitch-calculator', 'roofing-calculator', 'gambrel-roof-calculator'],
    },
    // ---- QE004 Gambrel roof -----------------------------------------------------------
    {
      ...HOME, id: 'QE004', slug: 'gambrel-roof-calculator', fn: 'qeGambrel', sources: [MW_POLY],
      name: 'Gambrel Roof Calculator', line: 'Barn roof rafters, angles, height and areas',
      title: 'Gambrel Roof Calculator: Barn Rafters, Angles and Height | LIVDAR',
      description: 'Lay out a gambrel (barn) roof from its span: lower and upper rafter lengths, angles and pitches, ridge height, roof area and the gable end area.',
      h1: 'Gambrel roof calculator',
      intro: 'Enter the span and the building length. The classic layout fits the rafters inside a half circle; pick your own angles and break point for any other gambrel.',
      inputs: [
        f('layout', 'select', { label: 'Layout', default: 'semicircle', options: opts([['semicircle', 'Classic half circle layout (67.5° and 22.5°)'], ['custom', 'My own angles and break point']]) }),
        f('unit', 'select', { label: 'Unit', default: 'ft', options: opts([['ft', 'feet'], ['m', 'metres']]), presets: { ft: { span: 24, length: 30, breakRun: 4 }, m: { span: 8, length: 10, breakRun: 1.3 } } }),
        f('span', 'number', { label: 'Span (wall to wall)', default: 24, min: 1, max: 200 }),
        f('length', 'number', { label: 'Building length', default: 30, min: 1, max: 2000 }),
        f('lowerAngle', 'number', { label: 'Lower slope angle', suffix: '°', default: 60, min: 1, max: 89, ...when('layout', 'custom') }),
        f('upperAngle', 'number', { label: 'Upper slope angle', suffix: '°', default: 30, min: 1, max: 89, crossCheck: true, hint: 'Flatter than the lower slope', ...when('layout', 'custom') }),
        f('breakRun', 'number', { label: 'Level run of the lower slope', default: 4, min: 0.1, max: 100, step: 0.1, crossCheck: true, ...when('layout', 'custom') }),
      ],
      output: {
        headline: q('headline', 'Roof height above the walls'),
        stats: [q('lowerRafter', 'Lower rafter'), q('upperRafter', 'Upper rafter'), q('lowerAngle', 'Lower slope angle'), q('upperAngle', 'Upper slope angle'), q('lowerPitch', 'Lower pitch'), q('upperPitch', 'Upper pitch'),
          q('lowerRise', 'Rise of the lower slope'), q('upperRise', 'Rise of the upper slope'), q('breakRun', 'Run of the lower slope'), q('upperRun', 'Run of the upper slope'), q('roofArea', 'Roof area, both sides'), q('gableArea', 'Area of one gable end')],
        figure: {
          label: 'The gambrel profile', ratio: [4, 3],
          words: { toScale: 'Roof lines drawn to scale', lower: 'Lower rafter', upper: 'Upper rafter', breakPoint: 'Break point', height: 'Height', lowerAngle: 'Lower slope angle', upperAngle: 'Upper slope angle' },
        },
      },
      answer: 'In the classic layout the four rafters are equal chords of a half circle with the span as its diameter. For a 24 ft span the radius is 12 ft, so the ridge is 12 ft above the walls; each rafter is 2 x 12 x sin 22.5° = 9.18 ft, the lower at 67.5° (29 in 12) and the upper at 22.5° (5 in 12).',
      method: [
        'Half circle layout: break point at 45° on a circle of radius span / 2, so the lower run is r - r cos 45° and each rafter is a chord 2 r sin 22.5° (chord of a regular octagon).',
        'Own layout: lower rise = run x tan(lower angle); upper rise = (span / 2 - run) x tan(upper angle); rafter = run / cos(angle). Pitch = 12 x tan(angle).',
      ],
      limits: [
        'Roof lines only: rafter depth, overhang, ridge board and gusset plates change the cut lengths.',
        'Snow and wind loads decide the rafter size; check with your building code.',
      ],
      examples: [
        { id: 'classic', title: '24 ft barn, half circle layout', input: { layout: 'semicircle', unit: 'ft', span: 24, length: 30 } },
        { id: 'custom', title: '30 ft span, 60° and 30°, 5 ft lower run', input: { layout: 'custom', unit: 'ft', span: 30, length: 40, lowerAngle: 60, upperAngle: 30, breakRun: 5 } },
      ],
      related: ['roof-truss-calculator', 'roof-pitch-calculator', 'regular-polygon-calculator'],
    },
    // ---- QE005 Birdsmouth cut ---------------------------------------------------------
    {
      ...HOME, id: 'QE005', slug: 'birdsmouth-cut-calculator', fn: 'qeBirdsmouth', sources: [AWC_DA6],
      name: 'Birdsmouth Cut Calculator', line: 'Seat and heel cut of a rafter notch',
      title: 'Birdsmouth Cut Calculator: Seat Cut, Heel Cut and Depth | LIVDAR',
      description: 'Lay out a rafter birdsmouth: heel (plumb) cut height, notch depth and the share of rafter depth it removes, and the height above plate, from pitch and seat.',
      h1: 'Birdsmouth cut calculator',
      intro: 'Enter the roof pitch as rise in 12, the rafter depth and the seat length (usually the wall plate width). The notch depth is measured square to the rafter edge.',
      inputs: [
        f('unit', 'select', { label: 'Unit', default: 'in', options: opts([['in', 'inches'], ['mm', 'millimetres']]), presets: { in: { depth: 7.25, seat: 3.5 }, mm: { depth: 195, seat: 89 } } }),
        f('pitch', 'number', { label: 'Roof pitch', suffix: 'in 12', default: 6, min: 0.5, max: 24, step: 0.5 }),
        f('depth', 'number', { label: 'Rafter depth', default: 7.25, min: 1, max: 1000, step: 0.25, hint: 'A 2x8 is 7.25 in deep' }),
        f('seat', 'number', { label: 'Seat cut length', default: 3.5, min: 0.5, max: 1000, step: 0.25, crossCheck: true, hint: 'A 2x4 wall plate is 3.5 in wide' }),
      ],
      output: {
        headline: q('headline', 'Heel (plumb) cut height'),
        stats: [q('seat', 'Seat (level) cut'), q('notch', 'Notch depth square to the rafter'), pct('share', 'Share of the rafter depth removed'), q('remaining', 'Rafter depth left above the notch'), q('hap', 'Height above plate (HAP)'),
          q('plumbDepth', 'Plumb depth of the rafter'), q('angle', 'Roof angle (seat cut angle)'), q('plumbAngle', 'Plumb cut angle from the rafter edge')],
        figure: {
          label: 'The birdsmouth on the wall plate', ratio: [4, 3],
          words: { toScale: 'Rafter and cuts drawn to scale; the plate is as wide as the seat', heel: 'Heel cut', seat: 'Seat cut', hap: 'HAP', notch: 'Notch depth', depth: 'Rafter depth', angle: 'Roof angle' },
        },
      },
      answer: 'Heel cut height = seat length x pitch / 12. At 6 in 12 a 3.5 in seat gives a 1.75 in plumb cut. The notch is 3.5 x sin 26.57° = 1.57 in deep square to the rafter, 21.6% of a 7.25 in 2x8, and the height above plate is 7.25 x 1.118 - 1.75 = 6.36 in.',
      method: [
        'Heel cut = seat x tan(angle), with angle = atan(pitch / 12); notch depth square to the rafter = seat x sin(angle).',
        'Height above plate = rafter depth / cos(angle) - heel cut; it sets where the line of the top edge runs above the wall.',
      ],
      limits: [
        'Building codes limit how deep a rafter may be notched at its bearing: check the share against your code and the rafter span tables.',
        'Assumes a straight rafter of full stated depth bearing on a level plate.',
      ],
      examples: [
        { id: 'twoByEight', title: '2x8 on a 2x4 plate at 6 in 12', input: { unit: 'in', pitch: 6, depth: 7.25, seat: 3.5 } },
        { id: 'metric', title: '195 mm rafter, 89 mm seat at 9 in 12', input: { unit: 'mm', pitch: 9, depth: 195, seat: 89 } },
      ],
      related: ['roof-pitch-calculator', 'roof-truss-calculator', 'right-triangle-calculator'],
    },
    // ---- QE006 Water heating ----------------------------------------------------------
    {
      ...HOME, id: 'QE006', slug: 'water-heating-calculator', fn: 'qeWaterHeating', sources: [NIST_WATER, NIST_SI],
      name: 'Water Heating Calculator', line: 'Time, energy and cost to heat water',
      title: 'Water Heating Calculator: Time, kWh and Cost to Heat Water | LIVDAR',
      description: 'Find how long a heater of any power takes to heat a tank or kettle of water, the energy in kWh and the cost at your electricity price.',
      h1: 'Water heating calculator',
      intro: 'Enter the volume of water, its starting and target temperatures, the heater power, its efficiency and your price per kWh.',
      inputs: [
        f('unit', 'select', { label: 'Volume unit', default: 'l', options: opts([['l', 'litres'], ['usgal', 'US gallons']]), presets: { l: { volume: 50 }, usgal: { volume: 40 } } }),
        f('volume', 'number', { label: 'Water volume', default: 50, min: 0.1, max: 100000 }),
        f('tempUnit', 'select', { label: 'Temperature unit', default: 'c', options: opts([['c', 'Celsius (°C)'], ['f', 'Fahrenheit (°F)']]) }),
        f('startC', 'number', { label: 'Starting temperature', suffix: '°C', default: 15, min: 0, max: 100, ...when('tempUnit', 'c') }),
        f('targetC', 'number', { label: 'Target temperature', suffix: '°C', default: 60, min: 0, max: 100, crossCheck: true, ...when('tempUnit', 'c') }),
        f('startF', 'number', { label: 'Starting temperature', suffix: '°F', default: 50, min: 32, max: 212, ...when('tempUnit', 'f') }),
        f('targetF', 'number', { label: 'Target temperature', suffix: '°F', default: 120, min: 32, max: 212, crossCheck: true, ...when('tempUnit', 'f') }),
        f('power', 'number', { label: 'Heater power', suffix: 'kW', default: 2, min: 0.01, max: 10000, step: 0.1 }),
        f('efficiency', 'number', { label: 'Heater efficiency', suffix: '%', default: 95, min: 1, max: 100 }),
        f('price', 'number', { label: 'Electricity price per kWh', default: 0.3, min: 0, max: 1000, step: 0.01 }),
        currency(),
      ],
      output: {
        headline: { path: 'headline', format: 'minutesHM', label: 'Heating time' },
        stats: [q('kwh', 'Energy into the water'), q('drawn', 'Energy drawn by the heater'), money('cost', 'Cost of one heat up'), q('hours', 'Heating time in hours'), q('rise', 'Temperature rise'),
          q('mj', 'Energy in MJ'), q('btu', 'Energy in BTU'), q('kg', 'Mass of water'), q('perDegree', 'Energy per degree of rise')],
      },
      answer: 'Energy = mass x specific heat x temperature rise. Heating 50 L from 15 to 60 °C takes 50 x 4.186 x 45 = 9,418.5 kJ, 2.62 kWh. A 2 kW heater at 95% draws 2.75 kWh and needs 2.75 / 2 = 1.38 h, about 1 h 23 min, costing 0.83 at 0.30 per kWh.',
      method: [
        'Q (kJ) = m (kg) x 4.186 x ΔT (K), with 1 L of water taken as 1 kg; kWh = kJ / 3,600.',
        'Energy drawn = Q / efficiency; time = energy drawn / power; cost = energy drawn x price.',
      ],
      limits: [
        'Heat lost through the tank walls and pipes while heating is not counted, so a real heat up takes a little longer.',
        'Water density and specific heat change slightly with temperature; the error is about 1 to 2% between 0 and 100 °C.',
      ],
      examples: [
        { id: 'tank', title: '50 L from 15 to 60 °C with 2 kW', input: { unit: 'l', volume: 50, tempUnit: 'c', startC: 15, targetC: 60, power: 2, efficiency: 95, price: 0.3 } },
        { id: 'gallons', title: '40 US gal from 50 to 120 °F with 4.5 kW', input: { unit: 'usgal', volume: 40, tempUnit: 'f', startF: 50, targetF: 120, power: 4.5, efficiency: 98, price: 0.17 } },
      ],
      related: ['specific-heat-calculator', 'electricity-cost-calculator', 'heating-cost-calculator'],
    },
    // ---- QE007 Beam deflection --------------------------------------------------------
    {
      ...BASE, id: 'QE007', slug: 'beam-deflection-calculator', fn: 'qeBeamDeflection', sources: [AWC_DA6, EUROCODE],
      name: 'Beam Deflection Calculator', line: 'Deflection, moment and stress of a simple beam',
      title: 'Beam Deflection Calculator: Simply Supported and Cantilever | LIVDAR',
      description: 'Find the maximum deflection, span to deflection ratio, bending moment and stress of a simply supported or cantilever beam under a uniform or point load.',
      h1: 'Beam deflection calculator',
      intro: 'Pick the support and load case, enter the span and load, the material stiffness and the cross section. Loads are in kN per metre for a uniform load and kN for a point load.',
      inputs: [
        f('support', 'select', { label: 'Case', default: 'ssUdl', options: opts([['ssUdl', 'Simply supported, uniform load'], ['ssPoint', 'Simply supported, point load at mid span'], ['cantUdl', 'Cantilever, uniform load'], ['cantPoint', 'Cantilever, point load at the free end']]), presets: { ssUdl: { load: 5 }, ssPoint: { load: 10 }, cantUdl: { load: 2 }, cantPoint: { load: 2 } } }),
        f('span', 'number', { label: 'Span', suffix: 'm', default: 4, min: 0.01, max: 100, step: 0.01 }),
        f('load', 'number', { label: 'Load (kN/m uniform, kN point)', default: 5, min: 0, max: 100000, step: 0.1 }),
        f('material', 'select', { label: 'Material', default: 'steel', options: opts([['steel', 'Structural steel (210 GPa)'], ['aluminium', 'Aluminium alloy (70 GPa)'], ['custom', 'Other: enter E']]), presets: { steel: { e: 210 }, aluminium: { e: 70 }, custom: { e: 11 } } }),
        f('e', 'number', { label: 'Elastic modulus E', suffix: 'GPa', default: 210, min: 0.1, max: 1000, step: 0.1 }),
        f('section', 'select', { label: 'Cross section', default: 'rect', options: opts([['rect', 'Solid rectangle'], ['round', 'Solid round bar'], ['tube', 'Round tube'], ['custom', 'Other: enter I and c']]) }),
        f('b', 'number', { label: 'Width b', suffix: 'mm', default: 100, min: 1, max: 5000, ...when('section', 'rect') }),
        f('h', 'number', { label: 'Depth h', suffix: 'mm', default: 200, min: 1, max: 5000, ...when('section', 'rect') }),
        f('d', 'number', { label: 'Diameter', suffix: 'mm', default: 50, min: 1, max: 5000, ...when('section', 'round') }),
        f('dOuter', 'number', { label: 'Outside diameter', suffix: 'mm', default: 60, min: 1, max: 5000, ...when('section', 'tube') }),
        f('dInner', 'number', { label: 'Inside diameter', suffix: 'mm', default: 50, min: 0, max: 5000, crossCheck: true, ...when('section', 'tube') }),
        f('inertia', 'number', { label: 'Second moment of area I', suffix: 'cm⁴', default: 1000, min: 0.001, max: 1000000000, ...when('section', 'custom') }),
        f('c', 'number', { label: 'Distance to the extreme fibre c', suffix: 'mm', default: 100, min: 0.1, max: 5000, ...when('section', 'custom') }),
      ],
      output: {
        headline: q('headline', 'Maximum deflection'),
        stats: [n2('ratio', 'Span / deflection'), q('moment', 'Maximum bending moment'), q('stress', 'Maximum bending stress'), q('reaction', 'Largest support reaction'), q('inertia', 'Second moment of area'), q('modulus', 'Section modulus'), q('deflIn', 'Deflection in inches'), q('e', 'Elastic modulus')],
      },
      answer: 'A simply supported beam under a uniform load deflects 5 w L⁴ / (384 E I). A 4 m steel beam (E = 210 GPa) of solid 100 x 200 mm section has I = 100 x 200³ / 12 = 66.7 x 10⁶ mm⁴; under 5 kN/m it deflects 5 x 5 x 4,000⁴ / (384 x 210,000 x 66.7 x 10⁶) = 1.19 mm, span / 3,360, with a 10 kN·m moment and 15 MPa stress.',
      method: [
        'Deflection: 5wL⁴/384EI (simply supported, uniform), PL³/48EI (mid span point), wL⁴/8EI (cantilever, uniform), PL³/3EI (cantilever, end point), from AWC Design Aid 6.',
        'Moment: wL²/8, PL/4, wL²/2, PL; stress = M c / I. Rectangle I = b h³ / 12; round I = π d⁴ / 64; tube I = π (D⁴ - d⁴) / 64.',
      ],
      limits: [
        'For estimates and teaching: a real design checks code load combinations, shear, buckling and connections; ask a structural engineer.',
        'The beam’s own weight is not included unless you add it to the load.',
      ],
      examples: [
        { id: 'steel', title: 'Steel 100 x 200 mm, 4 m, 5 kN/m', input: { support: 'ssUdl', span: 4, load: 5, material: 'steel', e: 210, section: 'rect', b: 100, h: 200 } },
        { id: 'tube', title: 'Aluminium tube 60/50 mm cantilever, 1.5 m, 0.2 kN at the end', input: { support: 'cantPoint', span: 1.5, load: 0.2, material: 'aluminium', e: 70, section: 'tube', dOuter: 60, dInner: 50 } },
      ],
      related: ['bending-stress-calculator', 'lumber-weight-calculator', 'metal-weight-calculator'],
    },
    // ---- QE008 Bending stress ---------------------------------------------------------
    {
      ...BASE, id: 'QE008', slug: 'bending-stress-calculator', fn: 'qeBendingStress', sources: [AWC_DA6, SHIGLEY],
      name: 'Bending Stress Calculator', line: 'Flexure stress σ = M c / I for common sections',
      title: 'Bending Stress Calculator: σ = Mc/I for Beams and Bars | LIVDAR',
      description: 'Find the maximum bending stress in a beam from the bending moment and its section (rectangle, round bar, tube or your own I and c), with the section modulus.',
      h1: 'Bending stress calculator',
      intro: 'Enter the bending moment in kN·m and pick the cross section. Add an allowable stress to see how much of it the beam uses.',
      inputs: [
        f('moment', 'number', { label: 'Bending moment', suffix: 'kN·m', default: 10, min: 0, max: 1000000, step: 0.1 }),
        f('section', 'select', { label: 'Cross section', default: 'rect', options: opts([['rect', 'Solid rectangle'], ['round', 'Solid round bar'], ['tube', 'Round tube'], ['custom', 'Other: enter I and c']]), presets: { rect: { moment: 10 }, round: { moment: 1 }, tube: { moment: 1 }, custom: { moment: 10 } } }),
        f('b', 'number', { label: 'Width b', suffix: 'mm', default: 100, min: 1, max: 5000, ...when('section', 'rect') }),
        f('h', 'number', { label: 'Depth h', suffix: 'mm', default: 200, min: 1, max: 5000, ...when('section', 'rect') }),
        f('d', 'number', { label: 'Diameter', suffix: 'mm', default: 50, min: 1, max: 5000, ...when('section', 'round') }),
        f('dOuter', 'number', { label: 'Outside diameter', suffix: 'mm', default: 60, min: 1, max: 5000, ...when('section', 'tube') }),
        f('dInner', 'number', { label: 'Inside diameter', suffix: 'mm', default: 50, min: 0, max: 5000, crossCheck: true, ...when('section', 'tube') }),
        f('inertia', 'number', { label: 'Second moment of area I', suffix: 'cm⁴', default: 1000, min: 0.001, max: 1000000000, ...when('section', 'custom') }),
        f('c', 'number', { label: 'Distance to the extreme fibre c', suffix: 'mm', default: 100, min: 0.1, max: 5000, ...when('section', 'custom') }),
        f('allowable', 'number', { label: 'Allowable stress (0 to skip)', suffix: 'MPa', default: 165, min: 0, max: 5000 }),
      ],
      output: {
        headline: q('headline', 'Maximum bending stress'),
        stats: [q('psi', 'Stress in psi'), pct('use', 'Share of the allowable stress'), q('modulus', 'Section modulus S = I / c'), q('inertia', 'Second moment of area'), q('c', 'Distance to the extreme fibre'), q('area', 'Cross section area')],
      },
      answer: 'Bending stress σ = M c / I = M / S. A solid 100 x 200 mm section has I = 66.67 x 10⁶ mm⁴ and c = 100 mm, so S = 666.7 cm³; a 10 kN·m moment gives 10 x 10⁶ x 100 / 66.67 x 10⁶ = 15 MPa (2,176 psi), 9.1% of a 165 MPa allowable stress.',
      method: [
        'σ = M c / I, with c the distance from the neutral axis to the outer fibre (h / 2 or d / 2).',
        'Rectangle I = b h³ / 12; round bar I = π d⁴ / 64; tube I = π (D⁴ - d⁴) / 64; 1 MPa = 145.04 psi.',
      ],
      limits: [
        'Elastic bending of a straight member only: shear, torsion, buckling and stress concentrations at holes and notches are not included.',
        'Take the allowable stress from your design code and material grade.',
      ],
      examples: [
        { id: 'rect', title: '10 kN·m on a 100 x 200 mm section', input: { moment: 10, section: 'rect', b: 100, h: 200, allowable: 165 } },
        { id: 'bar', title: '1 kN·m on a 50 mm round bar', input: { moment: 1, section: 'round', d: 50, allowable: 165 } },
      ],
      related: ['beam-deflection-calculator', 'pressure-calculator', 'metal-weight-calculator'],
    },
    // ---- QE009 Bolt torque ------------------------------------------------------------
    {
      ...BASE, id: 'QE009', slug: 'bolt-torque-calculator', fn: 'qeBoltTorque', sources: [SHIGLEY, ISO898, ASME_B11],
      name: 'Bolt Torque Calculator', line: 'Tightening torque from bolt size, preload and nut factor',
      title: 'Bolt Torque Calculator: Tightening Torque from Preload | LIVDAR',
      description: 'Estimate the tightening torque of a metric or inch bolt from its size, thread and the preload you want (or a share of proof load), with T = K F d.',
      h1: 'Bolt torque calculator',
      intro: 'Pick metric or inch, enter the bolt diameter and thread, then the clamp load you want or the proof strength of its grade and the share of it to use. K = 0.2 suits dry steel.',
      inputs: [
        f('unit', 'select', { label: 'Bolt', default: 'metric', options: opts([['metric', 'Metric (mm)'], ['imperial', 'Inch (UNC or UNF)']]) }),
        f('diameterMm', 'number', { label: 'Nominal diameter', suffix: 'mm', default: 10, min: 1, max: 100, ...when('unit', 'metric') }),
        f('pitch', 'number', { label: 'Thread pitch', suffix: 'mm', default: 1.5, min: 0.2, max: 6, step: 0.05, crossCheck: true, hint: 'M10 coarse is 1.5 mm', ...when('unit', 'metric') }),
        f('diameterIn', 'number', { label: 'Nominal diameter', suffix: 'in', default: 0.5, min: 0.05, max: 4, step: 0.0625, ...when('unit', 'imperial') }),
        f('tpi', 'number', { label: 'Threads per inch', default: 13, min: 4, max: 80, crossCheck: true, hint: '1/2-13 UNC', ...when('unit', 'imperial') }),
        f('k', 'number', { label: 'Nut factor K', default: 0.2, min: 0.05, max: 0.5, step: 0.01, hint: 'About 0.2 dry steel, lower when lubricated' }),
        f('mode', 'select', { label: 'Clamp load from', default: 'proof', options: opts([['proof', 'A share of the proof load'], ['preload', 'A preload I enter']]) }),
        f('proofMpa', 'number', { label: 'Proof strength of the grade', suffix: 'MPa', default: 580, min: 1, max: 2000, hint: 'From ISO 898-1 for your property class', ...when('mode', 'proof') }),
        f('proofKsi', 'number', { label: 'Proof strength of the grade (inch bolts)', suffix: 'ksi', default: 85, min: 1, max: 300, hint: 'From SAE J429 or ASTM for your grade' , ...when('mode', 'proof') }),
        f('pctProof', 'number', { label: 'Share of proof load', suffix: '%', default: 75, min: 1, max: 100, ...when('mode', 'proof') }),
        f('preloadKn', 'number', { label: 'Preload (metric)', suffix: 'kN', default: 25, min: 0.01, max: 10000, ...when('mode', 'preload') }),
        f('preloadLbf', 'number', { label: 'Preload (inch)', suffix: 'lbf', default: 9000, min: 1, max: 2000000, ...when('mode', 'preload') }),
      ],
      output: {
        headline: q('headline', 'Tightening torque'),
        stats: [q('nm', 'Torque in N·m'), q('lbfFt', 'Torque in lbf·ft'), q('lbfIn', 'Torque in lbf·in'), q('preloadKn', 'Clamp load (preload)'), q('preloadLbf', 'Clamp load in lbf'), q('area', 'Tensile stress area'), q('areaIn', 'Tensile stress area in in²'), q('stress', 'Stress in the bolt')],
      },
      answer: 'Torque T = K x F x d. An M10 x 1.5 bolt has a stress area of π/4 x (10 - 0.9382 x 1.5)² = 58.0 mm²; at 75% of a 580 MPa proof strength the preload is 25.2 kN, and with K = 0.2 the torque is 0.2 x 25,226 x 0.010 = 50.5 N·m. A 1/2-13 bolt at 75% of 85 ksi needs about 75 lbf·ft.',
      method: [
        'Stress area: metric As = π/4 (d - 0.9382 P)² (ISO 898-1); inch As = π/4 (D - 0.9743 / n)² (ASME B1.1).',
        'Preload = share x proof strength x As, or your figure; torque T = K F d, the short form torque relation in Shigley.',
      ],
      limits: [
        'The nut factor varies with plating, lubricant and thread condition: use the maker’s torque value or a tested K where one exists.',
        'Proof strengths are your input from the grade standard; do not exceed them, and follow the torque the maker of the joint or engine specifies.',
      ],
      examples: [
        { id: 'm10', title: 'M10 x 1.5 class 8.8 at 75% of proof', input: { unit: 'metric', diameterMm: 10, pitch: 1.5, k: 0.2, mode: 'proof', proofMpa: 580, pctProof: 75 } },
        { id: 'half', title: '1/2-13 Grade 5 at 75% of proof', input: { unit: 'imperial', diameterIn: 0.5, tpi: 13, k: 0.2, mode: 'proof', proofKsi: 85, pctProof: 75 } },
        { id: 'preload', title: 'M12 x 1.75 for a 30 kN preload, oiled (K 0.15)', input: { unit: 'metric', diameterMm: 12, pitch: 1.75, k: 0.15, mode: 'preload', preloadKn: 30 } },
      ],
      related: ['bolt-circle-calculator', 'pressure-calculator', 'metal-weight-calculator'],
    },
    // ---- QE010 Bolt circle ------------------------------------------------------------
    {
      ...BASE, id: 'QE010', slug: 'bolt-circle-calculator', fn: 'qeBoltCircle', sources: [MW_POLY],
      name: 'Bolt Circle Calculator', line: 'Hole coordinates on a bolt circle',
      title: 'Bolt Circle Calculator: Hole Coordinates and Spacing | LIVDAR',
      description: 'Get the X and Y coordinates of every hole on a bolt circle from its diameter, number of holes, start angle and centre, with the straight distance between holes.',
      h1: 'Bolt circle calculator',
      intro: 'Enter the bolt circle diameter, how many holes, the angle of the first hole and the centre point. Angles run anticlockwise from the +X axis.',
      inputs: [
        f('unit', 'select', { label: 'Unit', default: 'mm', options: opts([['mm', 'millimetres'], ['in', 'inches']]), presets: { mm: { diameter: 100 }, in: { diameter: 4.5 } } }),
        f('diameter', 'number', { label: 'Bolt circle diameter', default: 100, min: 0.01, max: 100000 }),
        f('holes', 'integer', { label: 'Number of holes', default: 6, min: 2, max: 360 }),
        f('start', 'number', { label: 'Angle of the first hole', suffix: '°', default: 0, min: -360, max: 360 }),
        f('cx', 'number', { label: 'Centre X', default: 0, min: -100000, max: 100000 }),
        f('cy', 'number', { label: 'Centre Y', default: 0, min: -100000, max: 100000 }),
      ],
      output: {
        headline: q('headline', 'Distance between neighbouring holes'),
        stats: [q('step', 'Angle between holes'), q('radius', 'Radius'), q('x1', 'First hole X'), q('y1', 'First hole Y'), q('circumference', 'Circumference'), int('holes', 'Holes')],
        table: { path: 'rows', columns: [{ path: 'hole', label: 'Hole', format: 'int' }, { path: 'angle', label: 'Angle', format: 'qty' }, { path: 'x', label: 'X', format: 'qty' }, { path: 'y', label: 'Y', format: 'qty' }] },
        figure: {
          label: 'The hole pattern', ratio: [4, 3],
          words: { positions: 'Hole positions to scale, numbered anticlockwise as in the table', diameter: 'Bolt circle diameter', holes: 'Holes', first: 'Angle of the first hole', step: 'Angle between holes' },
        },
      },
      answer: 'Hole k sits at angle start + (k - 1) x 360 / n, at X = cx + r cos(angle) and Y = cy + r sin(angle). Six holes on a 100 mm circle are 60° apart: the first at (50, 0), the second at (25, 43.30). The straight distance between neighbours is D sin(180° / n) = 100 x 0.5 = 50 mm.',
      method: [
        'Angle of hole k = start + (k - 1) x 360° / n; X = cx + (D / 2) cos(angle), Y = cy + (D / 2) sin(angle).',
        'Chord between neighbouring holes = D sin(180° / n), the side of a regular polygon.',
      ],
      limits: [
        'Holes evenly spaced only; check the angle direction your machine or drawing uses (clockwise or anticlockwise).',
      ],
      examples: [
        { id: 'six', title: '6 holes on a 100 mm circle', input: { unit: 'mm', diameter: 100, holes: 6, start: 0, cx: 0, cy: 0 } },
        { id: 'wheel', title: '5 holes on 4.5 in, first at 90°', input: { unit: 'in', diameter: 4.5, holes: 5, start: 90, cx: 0, cy: 0 } },
      ],
      related: ['circle-calculator', 'regular-polygon-calculator', 'bolt-torque-calculator'],
    },
    // ---- QE011 Cord wood --------------------------------------------------------------
    {
      ...HOME, id: 'QE011', slug: 'cord-wood-calculator', fn: 'qeCordWood', sources: [NIST_HB130, NIST_SI],
      name: 'Cord Wood Calculator', line: 'Cords, face cords and cubic metres of a firewood stack',
      title: 'Cord Wood Calculator: Cords and Face Cords in a Stack | LIVDAR',
      description: 'Measure a firewood stack and get its volume in cords, face cords, cubic feet, cubic metres and steres, and its value at your price per cord.',
      h1: 'Cord wood calculator',
      intro: 'Measure the length and height of the stack and the length of the pieces (the stack depth). Enter your price per full cord to value it.',
      inputs: [
        f('unit', 'select', { label: 'Unit', default: 'ft', options: opts([['ft', 'feet and inches'], ['m', 'metres and centimetres']]), presets: { ft: { length: 8, height: 4 }, m: { length: 2.4, height: 1.2 } } }),
        f('length', 'number', { label: 'Stack length (ft or m)', default: 8, min: 0.1, max: 1000, step: 0.1 }),
        f('height', 'number', { label: 'Stack height (ft or m)', default: 4, min: 0.1, max: 100, step: 0.1 }),
        f('depthIn', 'number', { label: 'Piece length (stack depth)', suffix: 'in', default: 48, min: 1, max: 120, ...when('unit', 'ft') }),
        f('depthCm', 'number', { label: 'Piece length (stack depth)', suffix: 'cm', default: 120, min: 1, max: 300, ...when('unit', 'm') }),
        f('price', 'number', { label: 'Price per full cord (0 to skip)', default: 250, min: 0, max: 1000000 }),
        currency(),
      ],
      output: {
        headline: q('headline', 'Full cords'),
        stats: [q('faceCords', 'Face cords (4 x 8 ft faces)'), q('ft3', 'Volume in cubic feet'), q('m3', 'Volume in cubic metres'), q('steres', 'Steres (stacked m³)'), money('value', 'Value at your price'), q('depthIn', 'Piece length')],
      },
      answer: 'A cord is 128 cubic feet of stacked wood, 4 x 4 x 8 ft. A stack 8 ft long and 4 ft high of 16 in pieces holds 8 x 4 x 1.333 = 42.7 ft³, one third of a cord, and is one face cord. At 250 a cord it is worth 83.33.',
      method: [
        'Volume = length x height x piece length; cords = cubic feet / 128 (NIST Handbook 130).',
        'Face cords = length x height / 32 ft², whatever the piece length; 1 ft³ = 0.0283168 m³ (NIST SP 811), and a stere is 1 m³ of stacked wood.',
      ],
      limits: [
        'Stacked volume includes the air between pieces: loose thrown wood takes more space than the same wood stacked.',
        'Sellers use “face cord”, “rick” and “run” differently: ask for the piece length and the stack size.',
      ],
      examples: [
        { id: 'cord', title: 'Full cord, 8 x 4 ft of 48 in pieces', input: { unit: 'ft', length: 8, height: 4, depthIn: 48, price: 250 } },
        { id: 'face', title: 'Face cord, 8 x 4 ft of 16 in pieces', input: { unit: 'ft', length: 8, height: 4, depthIn: 16, price: 250 } },
        { id: 'metric', title: '2 x 1 m of 50 cm pieces', input: { unit: 'm', length: 2, height: 1, depthCm: 50, price: 0 } },
      ],
      related: ['board-foot-calculator', 'volume-converter', 'lumber-weight-calculator'],
    },
    // ---- QE012 Balloon arch -----------------------------------------------------------
    {
      ...CRAFT, id: 'QE012', slug: 'balloon-arch-calculator', fn: 'qeBalloonArch', sources: [MW_ELLIPSE],
      name: 'Balloon Arch Calculator', line: 'Balloons for an arch or garland of any size',
      title: 'Balloon Arch Calculator: How Many Balloons for an Arch | LIVDAR',
      description: 'Count the balloons for a balloon arch from its width and height, or for a garland from its length, at your cluster spacing and balloons per cluster.',
      h1: 'Balloon arch calculator',
      intro: 'Enter the arch width and height (or the garland length), how far apart the clusters sit along the frame, how many balloons make a cluster and a spare share.',
      inputs: [
        f('shape', 'select', { label: 'Shape', default: 'arch', options: opts([['arch', 'Arch'], ['garland', 'Straight or free garland']]) }),
        f('unit', 'select', { label: 'Unit', default: 'ft', options: opts([['ft', 'feet'], ['m', 'metres']]), presets: { ft: { width: 10, height: 8, length: 15, pitch: 0.75 }, m: { width: 3, height: 2.4, length: 5, pitch: 0.25 } } }),
        f('width', 'number', { label: 'Arch width at the base', default: 10, min: 0.1, max: 200, step: 0.1, ...when('shape', 'arch') }),
        f('height', 'number', { label: 'Arch height', default: 8, min: 0.1, max: 200, step: 0.1, ...when('shape', 'arch') }),
        f('length', 'number', { label: 'Garland length', default: 15, min: 0.1, max: 2000, step: 0.1, ...when('shape', 'garland') }),
        f('pitch', 'number', { label: 'Cluster spacing along the frame', default: 0.75, min: 0.01, max: 10, step: 0.01 }),
        f('perCluster', 'integer', { label: 'Balloons per cluster', default: 4, min: 1, max: 12 }),
        f('extraPct', 'number', { label: 'Spare balloons', suffix: '%', default: 10, min: 0, max: 100 }),
      ],
      output: {
        headline: int('headline', 'Balloons to buy'),
        stats: [int('balloons', 'Balloons on the frame'), int('extra', 'Spares'), int('clusters', 'Clusters'), q('length', 'Length of the arch or garland'), q('perUnit', 'Balloons per unit of length')],
      },
      answer: 'An arch is about half an ellipse. A 10 ft wide, 8 ft high arch is half the perimeter of an ellipse with semi axes 8 and 5 ft: π x (3 x 13 - √(29 x 23)) / 2 = 20.7 ft. Clusters every 0.75 ft make 28 clusters; at 4 balloons each that is 112, and 124 with 10% spare.',
      method: [
        'Arch length = half of Ramanujan’s ellipse perimeter π [3(a + b) - √((3a + b)(a + 3b))], with a = height and b = width / 2.',
        'Clusters = length / spacing, rounded up; balloons = clusters x balloons per cluster, plus the spare share rounded up.',
      ],
      limits: [
        'Spacing depends on balloon size and how tightly you pack: test a short run of the frame first.',
        'Organic garlands with mixed sizes use more balloons than a tight cluster column.',
      ],
      examples: [
        { id: 'arch', title: 'Arch 10 ft wide, 8 ft high', input: { shape: 'arch', unit: 'ft', width: 10, height: 8, pitch: 0.75, perCluster: 4, extraPct: 10 } },
        { id: 'garland', title: 'Garland 15 ft long', input: { shape: 'garland', unit: 'ft', length: 15, pitch: 0.75, perCluster: 4, extraPct: 10 } },
      ],
      related: ['ellipse-calculator', 'arch-calculator', 'circle-skirt-calculator'],
    },
    // ---- QE013 Segmented bowl ---------------------------------------------------------
    {
      ...CRAFT, id: 'QE013', slug: 'bowl-segment-calculator', fn: 'qeBowlSegment', sources: [MW_POLY],
      name: 'Segmented Bowl Calculator', line: 'Miter angle and segment lengths for a turned ring',
      title: 'Segmented Bowl Calculator: Miter Angle and Segment Size | LIVDAR',
      description: 'Plan a segmented woodturning ring: miter angle, outside and inside segment lengths for any number of segments, and the strip length to cut them from.',
      h1: 'Segmented bowl calculator',
      intro: 'Enter the outside diameter of the ring, the number of segments, the board width (the ring’s radial width) and your saw kerf.',
      inputs: [
        f('unit', 'select', { label: 'Unit', default: 'in', options: opts([['in', 'inches'], ['mm', 'millimetres']]), presets: { in: { diameter: 10, width: 1.5, kerf: 0.125 }, mm: { diameter: 250, width: 38, kerf: 3 } } }),
        f('diameter', 'number', { label: 'Outside diameter of the ring', default: 10, min: 0.1, max: 5000, step: 0.1 }),
        f('segments', 'integer', { label: 'Segments in the ring', default: 12, min: 3, max: 72 }),
        f('width', 'number', { label: 'Board width (ring width)', default: 1.5, min: 0.01, max: 1000, step: 0.01, crossCheck: true }),
        f('kerf', 'number', { label: 'Saw kerf', default: 0.125, min: 0, max: 50, step: 0.001 }),
      ],
      output: {
        headline: q('headline', 'Miter angle (each end)'),
        stats: [q('outer', 'Outside length of a segment'), q('inner', 'Inside length of a segment'), q('included', 'Angle at the centre per segment'), q('strip', 'Strip length to cut all segments'), q('ringOuter', 'Outside diameter'), q('ringInner', 'Inside diameter')],
      },
      answer: 'The miter angle is 180° / segments. A 12 segment ring needs 15° cuts. For a 10 in outside diameter the long side of each segment is 2 x 5 x tan 15° = 2.68 in; with a 1.5 in board the short side is 2 x 3.5 x tan 15° = 1.88 in. With a 1/8 in kerf the strip is 28.8 in long.',
      method: [
        'Miter angle = 180° / n; outside length = 2 R tan(180° / n), inside length = 2 (R - w) tan(180° / n), where R = diameter / 2 and w the board width.',
        'Strip length = n x (average segment length + kerf), cutting with the board flipped between cuts.',
      ],
      limits: [
        'The flat sides touch the diameter you enter; leave extra width to turn away to a true circle.',
        'A tiny angle error is multiplied by twice the number of joints: test on scrap first.',
      ],
      examples: [
        { id: 'twelve', title: '12 segments, 10 in ring, 1.5 in board', input: { unit: 'in', diameter: 10, segments: 12, width: 1.5, kerf: 0.125 } },
        { id: 'eight', title: '8 segments, 200 mm ring, 30 mm board', input: { unit: 'mm', diameter: 200, segments: 8, width: 30, kerf: 3 } },
      ],
      related: ['regular-polygon-calculator', 'circle-calculator', 'board-foot-calculator'],
    },
    // ---- QE014 Circle skirt -----------------------------------------------------------
    {
      ...CRAFT, id: 'QE014', slug: 'circle-skirt-calculator', fn: 'qeCircleSkirt', sources: [],
      name: 'Circle Skirt Calculator', line: 'Waist radius and fabric for full, half and quarter circle skirts',
      title: 'Circle Skirt Calculator: Waist Radius and Fabric Size | LIVDAR',
      description: 'Draft a full, three quarter, half or quarter circle skirt: the waist radius to cut, the hem radius, the hem length and the fabric size for one piece.',
      h1: 'Circle skirt calculator',
      intro: 'Enter your waist measurement, the finished skirt length, your seam allowance and hem allowance, and pick how much of a circle the skirt is.',
      inputs: [
        f('unit', 'select', { label: 'Unit', default: 'in', options: opts([['in', 'inches'], ['cm', 'centimetres']]), presets: { in: { waist: 28, length: 24, seam: 0.625, hem: 1, fabric: 45 }, cm: { waist: 70, length: 60, seam: 1.5, hem: 2.5, fabric: 115 } } }),
        f('type', 'select', { label: 'Skirt', default: 'full', options: opts([['full', 'Full circle'], ['three', 'Three quarter circle'], ['half', 'Half circle'], ['quarter', 'Quarter circle']]) }),
        f('waist', 'number', { label: 'Waist measurement', default: 28, min: 1, max: 400, step: 0.1 }),
        f('length', 'number', { label: 'Finished skirt length', default: 24, min: 1, max: 400, step: 0.1 }),
        f('seam', 'number', { label: 'Waist seam allowance', default: 0.625, min: 0, max: 10, step: 0.125 }),
        f('hem', 'number', { label: 'Hem allowance', default: 1, min: 0, max: 20, step: 0.125 }),
        f('fabric', 'number', { label: 'Fabric width', default: 45, min: 10, max: 400, step: 0.5, hint: 'Usable width between the selvedges, often 45 or 60 in (115 or 150 cm)' }),
      ],
      output: {
        headline: q('headline', 'Waist radius'),
        stats: [q('cutRadius', 'Waist cutting radius (with seam allowance)'), q('outer', 'Outer cutting radius (with hem)'), q('hemLength', 'Hem circumference'), q('fabricW', 'Fabric width needed (one piece)'), q('fabricL', 'Fabric length needed (one piece)'), term('layout', 'Cutting layout for your fabric'), q('buyLong', 'Fabric to buy'), q('buy', 'Fabric length in your unit')],
        table: { path: 'rows', columns: [{ path: 'layout', label: 'Layout', format: 'term' }, { path: 'pieces', label: 'Pieces', format: 'int' }, { path: 'fits', label: 'On your fabric', format: 'term' }, { path: 'length', label: 'Fabric length', format: 'qty' }] },
      },
      terms: { one: 'One piece', halves: 'Two half circles', quarters: 'Four quarter circles', threeQuarters: 'Three quarter circles', twoQuarters: 'Two quarter circles', none: 'Wider fabric needed', fits: 'Fits', tooWide: 'Too wide' },
      answer: 'Waist radius = waist / (2π x share of the circle). For a full circle with a 28 in waist the radius is 28 / 6.283 = 4.46 in; cut it at 4.46 - 0.625 = 3.83 in for the seam. A 24 in skirt with a 1 in hem needs an outer radius of 29.46 in, so one piece takes a 58.9 in square of fabric. On 45 in fabric cut two halves instead: about 3.3 yards.',
      method: [
        'Waist radius r = waist / (2π k), with k = 1, 3/4, 1/2 or 1/4 of a circle; cut the waist at r - seam allowance.',
        'Outer radius = r + length + hem; hem circumference = 2π k (r + length). Fabric: 2R square for a full or three quarter circle, 2R x R for a half, R x R for a quarter.',
        'Layouts: a half circle piece needs 2R x (R + seam), a quarter circle piece (R + seam) x (R + seam), with the seam allowance on the cut edges. Pieces go side by side across the fabric width and in rows along it, turned whichever way needs less length; the shortest layout is shown, the one with fewer pieces on a tie.',
      ],
      limits: [
        'When the fabric is narrower than a full circle needs, the table shows two halves or four quarters, with the fabric length for each.',
        'Bias stretch makes the hem drop unevenly: let the skirt hang a day before hemming.',
        'The lengths do not nest the curved pieces into each other, which can save a little fabric, and do not allow for matching a print or a one way nap.',
      ],
      examples: [
        { id: 'full', title: 'Full circle, 28 in waist, 24 in long', input: { unit: 'in', type: 'full', waist: 28, length: 24, seam: 0.625, hem: 1, fabric: 45 } },
        { id: 'half', title: 'Half circle, 70 cm waist, 60 cm long', input: { unit: 'cm', type: 'half', waist: 70, length: 60, seam: 1.5, hem: 2.5, fabric: 115 } },
      ],
      related: ['circle-calculator', 'circle-sector-calculator', 'cross-stitch-calculator'],
    },
    // ---- QE015 Cross stitch -----------------------------------------------------------
    {
      ...CRAFT, id: 'QE015', slug: 'cross-stitch-calculator', fn: 'qeCrossStitch', sources: [],
      name: 'Cross Stitch Calculator', line: 'Finished design size and fabric to cut',
      title: 'Cross Stitch Calculator: Design Size and Fabric to Cut | LIVDAR',
      description: 'Find the finished size of a cross stitch pattern on any Aida or evenweave count, stitched over one or two threads, and the fabric to cut with your margin.',
      h1: 'Cross stitch calculator',
      intro: 'Enter the pattern size in stitches, the fabric count, whether you stitch over one or two threads, and the margin to leave on each side for framing.',
      inputs: [
        f('stitchesW', 'integer', { label: 'Pattern width in stitches', default: 140, min: 1, max: 10000 }),
        f('stitchesH', 'integer', { label: 'Pattern height in stitches', default: 100, min: 1, max: 10000 }),
        f('count', 'number', { label: 'Fabric count (threads or holes per inch)', default: 14, min: 6, max: 60 }),
        f('over', 'select', { label: 'Stitch over', default: '1', options: opts([['1', 'One thread (Aida)'], ['2', 'Two threads (evenweave or linen)']]) }),
        f('unit', 'select', { label: 'Margin unit', default: 'in', options: opts([['in', 'inches'], ['cm', 'centimetres']]), presets: { in: { margin: 3 }, cm: { margin: 7.5 } } }),
        f('margin', 'number', { label: 'Margin on each side', default: 3, min: 0, max: 50, step: 0.25 }),
      ],
      output: {
        headline: q('headline', 'Design width'),
        stats: [q('designH', 'Design height'), q('designWcm', 'Design width in cm'), q('designHcm', 'Design height in cm'), q('fabricW', 'Fabric width to cut in inches'), q('fabricH', 'Fabric height to cut in inches'), q('fabricWcm', 'Fabric width in cm'), q('fabricHcm', 'Fabric height in cm'), q('spi', 'Stitches per inch'), int('total', 'Stitches in the full grid')],
      },
      answer: 'Design size = stitches / stitches per inch. A 140 x 100 stitch pattern on 14 count Aida is 140 / 14 = 10 in by 100 / 14 = 7.14 in. With a 3 in margin all round, cut the fabric 16 x 13.14 in. On 28 count linen over two threads it stitches at 14 per inch, so the size is the same.',
      method: [
        'Stitches per inch = fabric count / threads stitched over; design size = stitches / stitches per inch; 1 in = 2.54 cm.',
        'Fabric to cut = design size + 2 x margin.',
      ],
      limits: [
        'Aida and evenweave counts vary a little between makers; measure your fabric over 1 in or 10 cm to be sure.',
      ],
      examples: [
        { id: 'aida', title: '140 x 100 stitches on 14 count Aida', input: { stitchesW: 140, stitchesH: 100, count: 14, over: '1', unit: 'in', margin: 3 } },
        { id: 'linen', title: '200 x 150 on 32 count linen over two', input: { stitchesW: 200, stitchesH: 150, count: 32, over: '2', unit: 'cm', margin: 7.5 } },
      ],
      related: ['ppi-calculator', 'aspect-ratio-calculator', 'circle-skirt-calculator'],
    },
    // ---- QE016 Clay shrinkage ---------------------------------------------------------
    {
      ...CRAFT, id: 'QE016', slug: 'clay-shrinkage-calculator', fn: 'qeClayShrinkage', sources: [],
      name: 'Clay Shrinkage Calculator', line: 'Shrinkage from a test tile, or the size to make',
      title: 'Clay Shrinkage Calculator: Shrinkage Rate and Size to Make | LIVDAR',
      description: 'Work out a clay body’s linear and volume shrinkage from a test tile, or how big to make a piece so it fires to the size you want.',
      h1: 'Clay shrinkage calculator',
      intro: 'Measure a line on a test tile wet and again after firing, or enter the fired size you want and the shrinkage of your clay body.',
      inputs: [
        f('mode', 'select', { label: 'I want', default: 'measure', options: opts([['measure', 'My shrinkage from a test tile'], ['size', 'The size to make for a fired size']]) }),
        f('unit', 'select', { label: 'Unit', default: 'cm', options: opts([['cm', 'centimetres'], ['in', 'inches']]), presets: { cm: { wet: 10, fired: 8.8, target: 20 }, in: { wet: 4, fired: 3.52, target: 8 } } }),
        f('wet', 'number', { label: 'Length when wet (plastic)', default: 10, min: 0.01, max: 10000, step: 0.01, ...when('mode', 'measure') }),
        f('fired', 'number', { label: 'Length after firing', default: 8.8, min: 0.01, max: 10000, step: 0.01, crossCheck: true, ...when('mode', 'measure') }),
        f('target', 'number', { label: 'Fired size you want', default: 20, min: 0.01, max: 10000, step: 0.01, ...when('mode', 'size') }),
        f('shrink', 'number', { label: 'Total shrinkage of the clay', suffix: '%', default: 12, min: 0, max: 50, step: 0.1, ...when('mode', 'size') }),
      ],
      output: {
        headline: q('headline', 'Result'),
        stats: [pct('shrink', 'Linear shrinkage'), q('makeSize', 'Size to make (wet)'), q('firedSize', 'Fired size'), pct('volume', 'Volume shrinkage'), n3('scale', 'Scale factor, wet / fired'), q('ruler', 'Wet length for 100 fired units')],
      },
      answer: 'Shrinkage = (wet - fired) / wet. A 10 cm line that fires to 8.8 cm shrank 12%. To fire a 20 cm plate in that clay, make it 20 / (1 - 0.12) = 22.73 cm wide. In volume the piece loses 1 - 0.88³ = 31.9%.',
      method: [
        'Linear shrinkage = (wet length - fired length) / wet length x 100.',
        'Size to make = fired size / (1 - shrinkage); volume shrinkage = 1 - (1 - shrinkage)³, if it shrinks alike in every direction.',
      ],
      limits: [
        'Shrinkage depends on the clay body, the peak temperature and how it is formed: test tiles fired in your own kiln are the reliable figure.',
        'Thrown and pressed pieces can shrink more in one direction than another.',
      ],
      examples: [
        { id: 'tile', title: 'Test tile 10 cm wet, 8.8 cm fired', input: { mode: 'measure', unit: 'cm', wet: 10, fired: 8.8 } },
        { id: 'plate', title: 'Fired plate of 20 cm at 12%', input: { mode: 'size', unit: 'cm', target: 20, shrink: 12 } },
      ],
      related: ['percent-difference-calculator', 'percentage-calculator', 'bowl-segment-calculator'],
    },
    // ---- QE017 Carburetor size --------------------------------------------------------
    {
      ...BASE, id: 'QE017', slug: 'carburetor-size-calculator', fn: 'qeCarbSize', sources: [HEYWOOD, NIST_SI],
      name: 'Carburetor Size Calculator', line: 'Engine air flow in CFM for choosing a carburetor',
      title: 'Carburetor Size Calculator: Engine CFM from Size and RPM | LIVDAR',
      description: 'Find the air flow (CFM) of a four stroke engine from its displacement, maximum rpm and volumetric efficiency, to choose a carburetor of the right size.',
      h1: 'Carburetor size calculator',
      intro: 'Enter the engine displacement in cubic inches or litres, the highest rpm you use and the volumetric efficiency (about 80 to 85% for a street engine).',
      inputs: [
        f('unit', 'select', { label: 'Displacement unit', default: 'ci', options: opts([['ci', 'cubic inches'], ['l', 'litres']]), presets: { ci: { displacement: 350 }, l: { displacement: 5 } } }),
        f('displacement', 'number', { label: 'Displacement', default: 350, min: 0.01, max: 1000, step: 0.1 }),
        f('rpm', 'number', { label: 'Maximum rpm', default: 6000, min: 500, max: 20000, step: 100 }),
        f('ve', 'number', { label: 'Volumetric efficiency', suffix: '%', default: 85, min: 1, max: 130, hint: 'Stock street engine about 80%, race engine 95 to 110%' }),
      ],
      output: {
        headline: q('headline', 'Air flow at maximum rpm'),
        stats: [q('cfm100', 'Air flow at 100% efficiency'), q('m3h', 'Air flow in m³/h'), q('ci', 'Displacement in cubic inches'), q('litres', 'Displacement in litres')],
      },
      answer: 'CFM = displacement (in³) x rpm x volumetric efficiency / 3,456. A 350 in³ engine at 6,000 rpm and 85% flows 350 x 6,000 x 0.85 / 3,456 = 516 CFM, so a carburetor near 500 to 550 CFM suits it. At 100% it would be 608 CFM.',
      method: [
        'A four stroke engine draws its displacement once every two turns: air flow = displacement x rpm / 2 x volumetric efficiency (Heywood).',
        'Divide by 1,728 in³ per ft³: the constant 3,456 = 2 x 1,728. 1 L = 61.024 in³ (NIST SP 811).',
      ],
      limits: [
        'Carburetor ratings are measured at a set pressure drop (often 1.5 inHg for four barrels): makers’ charts may suggest a little more or less.',
        'Two stroke engines and forced induction need other methods.',
      ],
      examples: [
        { id: 'smallBlock', title: '350 in³ at 6,000 rpm, 85%', input: { unit: 'ci', displacement: 350, rpm: 6000, ve: 85 } },
        { id: 'fiveLitre', title: '5.0 L at 5,500 rpm, 80%', input: { unit: 'l', displacement: 5, rpm: 5500, ve: 80 } },
      ],
      related: ['engine-displacement-calculator', 'cfm-calculator', 'engine-horsepower-calculator'],
    },
    // ---- QE018 Roller chain length ----------------------------------------------------
    {
      ...BASE, id: 'QE018', slug: 'chain-length-calculator', fn: 'qeChainLength', sources: [SHIGLEY, ASME_B29],
      name: 'Chain Length Calculator', line: 'Roller chain links from sprockets and centre distance',
      title: 'Chain Length Calculator: Roller Chain Links and Length | LIVDAR',
      description: 'Find how many links a roller chain needs from the chain pitch, the two sprocket tooth counts and the centre distance, rounded to an even number of links.',
      h1: 'Chain length calculator',
      intro: 'Pick the chain size, enter the teeth on both sprockets and the distance between the shaft centres.',
      inputs: [
        f('pitch', 'select', { label: 'Chain size (pitch)', default: '0.5', options: opts([['0.25', '#25 (1/4 in pitch)'], ['0.375', '#35 (3/8 in)'], ['0.5', '#40, #41 or #420 (1/2 in)'], ['0.625', '#50 (5/8 in)'], ['0.75', '#60 (3/4 in)'], ['1', '#80 (1 in)']]) }),
        f('teeth1', 'integer', { label: 'Teeth on the small sprocket', default: 15, min: 6, max: 150 }),
        f('teeth2', 'integer', { label: 'Teeth on the large sprocket', default: 45, min: 6, max: 150 }),
        f('unit', 'select', { label: 'Centre distance unit', default: 'in', options: opts([['in', 'inches'], ['mm', 'millimetres']]), presets: { in: { centre: 12 }, mm: { centre: 300 } } }),
        f('centre', 'number', { label: 'Centre distance', default: 12, min: 0.1, max: 5000, step: 0.01, crossCheck: true }),
      ],
      output: {
        headline: int('headline', 'Links (even number)'),
        stats: [q('links', 'Exact length in links'), q('lengthIn', 'Chain length'), q('lengthMm', 'Chain length in mm'), q('pitchMm', 'Pitch in mm'), q('centrePitches', 'Centre distance in pitches')],
      },
      answer: 'Links = 2C/p + (N1 + N2)/2 + (N2 - N1)² / (4π² C/p). For #40 chain (1/2 in) on 15 and 45 teeth with 12 in centres, C/p = 24, so 48 + 30 + 900 / 947.5 = 78.95 links; round up to 80 even links, 40 in of chain.',
      method: [
        'Length in pitches L/p = 2C/p + (N1 + N2)/2 + (N2 - N1)² / (4π² C/p), the standard chain length formula (Shigley).',
        'Rounded up to an even number so inner and outer links alternate; an odd count needs an offset link. Pitches follow ASME B29.1.',
      ],
      limits: [
        'Leave adjustment for tension and wear: chains stretch, and the centre distance usually moves to suit the whole link count.',
      ],
      examples: [
        { id: 'forty', title: '#40 chain, 15 and 45 teeth, 12 in centres', input: { pitch: '0.5', teeth1: 15, teeth2: 45, unit: 'in', centre: 12 } },
        { id: 'bike', title: '1/2 in chain, 16 and 44 teeth, 420 mm', input: { pitch: '0.5', teeth1: 16, teeth2: 44, unit: 'mm', centre: 420 } },
      ],
      related: ['bike-gear-ratio-calculator', 'rpm-converter', 'bolt-circle-calculator'],
    },
    // ---- QE019 Curtain size -----------------------------------------------------------
    {
      ...HOME, id: 'QE019', slug: 'curtain-size-calculator', fn: 'qeCurtainSize', sources: [],
      name: 'Curtain Size Calculator', line: 'Rod width, panels and drop for a window',
      title: 'Curtain Size Calculator: Rod Width, Panels and Length | LIVDAR',
      description: 'Find the curtain rod width, how many ready made panels you need for your fullness and the curtain length from the rod to the floor.',
      h1: 'Curtain size calculator',
      intro: 'Enter the window width, how far the rod runs past each side, the fullness you want (2x is common), the width of one panel, and the rod height and floor gap.',
      inputs: [
        f('unit', 'select', { label: 'Unit', default: 'in', options: opts([['in', 'inches'], ['cm', 'centimetres']]), presets: { in: { windowWidth: 60, extension: 6, panelWidth: 54, rodHeight: 84, clearance: 0.5 }, cm: { windowWidth: 150, extension: 15, panelWidth: 140, rodHeight: 220, clearance: 1 } } }),
        f('windowWidth', 'number', { label: 'Window width (frame to frame)', default: 60, min: 1, max: 2000 }),
        f('extension', 'number', { label: 'Rod past each side of the window', default: 6, min: 0, max: 200 }),
        f('fullness', 'number', { label: 'Fullness', suffix: 'x', default: 2, min: 1, max: 4, step: 0.1, hint: '1.5x flat, 2x standard, 2.5 to 3x full' }),
        f('panelWidth', 'number', { label: 'Width of one panel', default: 54, min: 1, max: 1000 }),
        f('rodHeight', 'number', { label: 'Rod height above the floor', default: 84, min: 1, max: 2000 }),
        f('clearance', 'number', { label: 'Gap above the floor (negative to puddle)', default: 0.5, min: -50, max: 100, step: 0.5, crossCheck: true }),
      ],
      output: {
        headline: int('headline', 'Panels to buy'),
        stats: [q('rod', 'Rod width'), q('fabric', 'Curtain width needed'), q('length', 'Curtain length'), int('perSide', 'Panels per side'), q('totalFabric', 'Width of all panels'), q('actual', 'Fullness you get')],
      },
      answer: 'Rod width = window + both extensions; curtain width = rod x fullness. A 60 in window with 6 in each side needs a 72 in rod and 72 x 2 = 144 in of curtain; with 54 in panels that is 2.67, so buy 4 panels (2 a side), giving 3x fullness. A rod at 84 in with a 0.5 in gap takes 83.5 in panels.',
      method: [
        'Rod = window width + 2 x extension; curtain width = rod x fullness; panels = curtain width / panel width, rounded up to an even number.',
        'Length = rod height - gap above the floor (a negative gap lets the curtain puddle).',
      ],
      limits: [
        'Ring and hook styles change where the length is measured from: check whether panel lengths are given from the top of the rod or from the ring.',
      ],
      examples: [
        { id: 'standard', title: '60 in window, 2x fullness, 54 in panels', input: { unit: 'in', windowWidth: 60, extension: 6, fullness: 2, panelWidth: 54, rodHeight: 84, clearance: 0.5 } },
        { id: 'metric', title: '150 cm window, 2.5x, 140 cm panels', input: { unit: 'cm', windowWidth: 150, extension: 15, fullness: 2.5, panelWidth: 140, rodHeight: 220, clearance: 1 } },
      ],
      related: ['wallpaper-calculator', 'paint-calculator', 'area-calculator'],
    },
    // ---- QE020 Depth of field ---------------------------------------------------------
    {
      ...CRAFT, id: 'QE020', slug: 'depth-of-field-calculator', fn: 'qeDepthOfField', sources: [RAY],
      name: 'Depth of Field Calculator', line: 'Near and far limits of sharp focus, and hyperfocal distance',
      title: 'Depth of Field Calculator: Near, Far and Hyperfocal | LIVDAR',
      description: 'Find the near and far limits of acceptable sharpness, the total depth of field and the hyperfocal distance for any lens, aperture, distance and sensor.',
      h1: 'Depth of field calculator',
      intro: 'Enter the focal length, the f number and the focus distance, and pick the sensor size. The circle of confusion follows from the sensor, or enter your own.',
      terms: YES_NO,
      inputs: [
        f('focal', 'number', { label: 'Focal length', suffix: 'mm', default: 50, min: 1, max: 2000 }),
        f('aperture', 'number', { label: 'Aperture (f number)', default: 8, min: 0.7, max: 128, step: 0.1 }),
        f('unit', 'select', { label: 'Distance unit', default: 'm', options: opts([['m', 'metres'], ['ft', 'feet']]), presets: { m: { distance: 3 }, ft: { distance: 10 } } }),
        f('distance', 'number', { label: 'Focus distance', default: 3, min: 0.3, max: 10000, step: 0.1, crossCheck: true }),
        f('sensor', 'select', { label: 'Sensor', default: 'ff', options: opts([['ff', 'Full frame (36 x 24 mm)'], ['apsc', 'APS-C (23.5 x 15.6 mm)'], ['apscCanon', 'APS-C Canon (22.3 x 14.9 mm)'], ['m43', 'Micro Four Thirds (17.3 x 13 mm)'], ['one', '1 inch (13.2 x 8.8 mm)'], ['custom', 'My own circle of confusion']]) }),
        f('coc', 'number', { label: 'Circle of confusion', suffix: 'mm', default: 0.03, min: 0.001, max: 0.5, step: 0.001, ...when('sensor', 'custom') }),
      ],
      output: {
        headline: q('headline', 'Near limit of sharpness'),
        stats: [q('far', 'Far limit (empty when sharp to infinity)'), q('total', 'Total depth of field'), term('toInfinity', 'Sharp to infinity'), q('hyperfocal', 'Hyperfocal distance'), q('nearHyper', 'Near limit when focused at the hyperfocal'),
          q('front', 'Sharp zone in front of the subject'), q('behind', 'Sharp zone behind the subject'), q('coc', 'Circle of confusion')],
      },
      answer: 'Hyperfocal distance H = f² / (N c) + f. A 50 mm lens at f/8 on full frame (c = 0.0288 mm) has H = 10.88 m. Focused at 3 m the sharp zone runs from 3 x 10.83 / (10.88 + 3 - 0.1) = 2.36 m to 3 x 10.83 / (10.88 - 3) = 4.12 m, 1.76 m deep.',
      method: [
        'H = f² / (N c) + f; near = s (H - f) / (H + s - 2f); far = s (H - f) / (H - s), or infinity when s ≥ H (Ray, Applied Photographic Optics).',
        'Circle of confusion = sensor diagonal / 1,500, the usual print based standard.',
      ],
      limits: [
        'Depth of field is a judgement of acceptable blur: large prints, cropping and pixel peeping need a smaller circle of confusion.',
        'Thin lens model: macro distances and some zoom lenses differ from it.',
      ],
      examples: [
        { id: 'portrait', title: '50 mm f/8 at 3 m, full frame', input: { focal: 50, aperture: 8, unit: 'm', distance: 3, sensor: 'ff' } },
        { id: 'landscape', title: '24 mm f/11 at 5 m, APS-C', input: { focal: 24, aperture: 11, unit: 'm', distance: 5, sensor: 'apsc' } },
      ],
      related: ['focal-length-calculator', 'exposure-calculator', 'aspect-ratio-calculator'],
    },
    // ---- QE021 Battery charge time ----------------------------------------------------
    {
      ...BASE, id: 'QE021', slug: 'battery-charge-time-calculator', fn: 'qeBatteryCharge', sources: [NIST_SI],
      name: 'Battery Charge Time Calculator', line: 'Charging time from capacity, charger and state of charge',
      title: 'Battery Charge Time Calculator: How Long to Charge | LIVDAR',
      description: 'Estimate how long a battery takes to charge from its capacity in mAh, Ah or Wh, the charger current or power, the charge level now and the level you want.',
      h1: 'Battery charge time calculator',
      intro: 'Enter the battery capacity and voltage, the charger output in amps or watts, the charge level now and the level you want, and the charging efficiency.',
      inputs: [
        f('capUnit', 'select', { label: 'Capacity unit', default: 'ah', options: opts([['mah', 'mAh'], ['ah', 'Ah'], ['wh', 'Wh']]), presets: { mah: { capacity: 5000, voltage: 3.85 }, ah: { capacity: 100, voltage: 12 }, wh: { capacity: 500, voltage: 36 } } }),
        f('capacity', 'number', { label: 'Battery capacity', default: 100, min: 0.01, max: 10000000 }),
        f('voltage', 'number', { label: 'Battery voltage', suffix: 'V', default: 12, min: 0.1, max: 1000, step: 0.01 }),
        f('chargeUnit', 'select', { label: 'Charger output in', default: 'a', options: opts([['a', 'amps (A)'], ['w', 'watts (W)']]), presets: { a: { charger: 10 }, w: { charger: 20 } } }),
        f('charger', 'number', { label: 'Charger output', default: 10, min: 0.01, max: 100000, step: 0.1 }),
        f('fromPct', 'number', { label: 'Charge level now', suffix: '%', default: 20, min: 0, max: 100 }),
        f('toPct', 'number', { label: 'Charge level wanted', suffix: '%', default: 100, min: 0, max: 100, crossCheck: true }),
        f('efficiency', 'number', { label: 'Charging efficiency', suffix: '%', default: 85, min: 1, max: 100, hint: 'Lead acid about 80 to 85%, lithium about 90 to 95%' }),
      ],
      output: {
        headline: { path: 'headline', format: 'minutesHM', label: 'Charging time' },
        stats: [q('hours', 'Charging time in hours'), q('added', 'Charge added'), q('addedWh', 'Energy added'), q('drawnWh', 'Energy drawn from the charger'), q('current', 'Charging current'), q('cRate', 'Charge rate'), q('capacityAh', 'Capacity in Ah'), q('capacityWh', 'Capacity in Wh')],
      },
      answer: 'Time = charge needed / (current x efficiency). Taking a 100 Ah 12 V battery from 20 to 100% adds 80 Ah; a 10 A charger at 85% efficiency puts in 8.5 Ah an hour, so it takes 80 / 8.5 = 9.41 h, about 9 h 25 min. A 5,000 mAh phone on 20 W at 90% takes about 1 h 4 min.',
      method: [
        'Charge needed (Ah) = capacity x (target % - level now %) / 100; Wh = Ah x V; a charger in watts gives amps = W / V.',
        'Time = Ah needed / (A x efficiency); C rate = charging current / capacity in Ah.',
      ],
      limits: [
        'Chargers slow down in the final constant voltage stage, so the last 10 to 20% takes longer than this steady rate.',
        'Use the charger and charge rate the battery maker allows; temperature also limits charging speed.',
      ],
      examples: [
        { id: 'leisure', title: '100 Ah 12 V from 20 to 100% at 10 A', input: { capUnit: 'ah', capacity: 100, voltage: 12, chargeUnit: 'a', charger: 10, fromPct: 20, toPct: 100, efficiency: 85 } },
        { id: 'phone', title: '5,000 mAh phone on a 20 W charger', input: { capUnit: 'mah', capacity: 5000, voltage: 3.85, chargeUnit: 'w', charger: 20, fromPct: 0, toPct: 100, efficiency: 90 } },
      ],
      related: ['battery-life-calculator', 'watt-hour-calculator', 'ev-charging-time-calculator'],
    },
  ];
}

export const ART = {
  'pool-shock-calculator': ['shocking a pool', 'a clay swimming pool with a small clay bucket of white granules and a clay test kit'],
  'pool-table-room-size-calculator': ['space around a pool table', 'a clay pool table in a clay room with a clay cue drawn back near the wall'],
  'roof-truss-calculator': ['a W shaped roof truss', 'a clay wooden roof truss with W webs on two clay walls'],
  'gambrel-roof-calculator': ['a barn roof', 'a red clay barn with a gambrel roof and a white clay trim'],
  'birdsmouth-cut-calculator': ['a rafter notched over a wall plate', 'a clay rafter with a small triangular notch sitting on a clay wall plate'],
  'water-heating-calculator': ['heating a tank of water', 'a clay water heater tank with a clay thermometer and small clay steam swirls'],
  'beam-deflection-calculator': ['a loaded beam bending', 'a clay beam on two clay supports sagging slightly under clay weights'],
  'bending-stress-calculator': ['stress in a bent bar', 'a clay bar bent by two clay arrows with coloured clay bands at top and bottom'],
  'bolt-torque-calculator': ['tightening a bolt', 'a clay torque wrench on a clay hex bolt through two clay plates'],
  'bolt-circle-calculator': ['holes on a circle', 'a clay flange with six evenly spaced holes and a clay compass'],
  'cord-wood-calculator': ['a stack of firewood', 'a neat clay stack of split firewood logs with a clay tape measure'],
  'balloon-arch-calculator': ['a balloon arch', 'a clay arch of round clay balloons in soft colours over a clay doorway'],
  'bowl-segment-calculator': ['a segmented wooden bowl', 'a clay wooden bowl made of wedge shaped segments beside a clay mitre saw'],
  'circle-skirt-calculator': ['a circle skirt pattern', 'a clay circle of fabric with a small waist hole on a clay cutting mat with scissors'],
  'cross-stitch-calculator': ['cross stitch on a hoop', 'a clay embroidery hoop with a clay cross stitch heart and a clay needle'],
  'clay-shrinkage-calculator': ['clay shrinking in the kiln', 'two clay test tiles, one wet and one smaller fired, with a clay ruler'],
  'carburetor-size-calculator': ['air into an engine', 'a clay four barrel carburetor on a clay engine block with air swirls'],
  'chain-length-calculator': ['a chain on two sprockets', 'a clay roller chain wrapped around a small and a large clay sprocket'],
  'curtain-size-calculator': ['curtains on a rod', 'a clay window with a clay rod and two gathered clay curtain panels'],
  'depth-of-field-calculator': ['a sharp zone in a photo', 'a clay camera on a clay tripod pointing at three clay figures at different distances'],
  'battery-charge-time-calculator': ['charging a battery', 'a clay battery with a clay charging cable and a clay gauge filling up'],
};
