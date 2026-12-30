// Family j4eng: tool definitions (owned by its builder).
// Engineering, science and sport formulas: machining, threads, tapers, true
// position, pipe offsets, roll length, vertical curves, turbo airflow, power
// to weight, wind correction, water properties, statistical power, Wilks and
// DOTS, WHIP and triathlon times. Ids use the QM prefix, batch 34. HOLD until
// the owner approves them. Cutting data, driver and race figures are the
// reader's inputs. No research figures here (this repository is public).

import { schemaField as f } from '../../core.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const show = (field, ...values) => ({ showWhen: { field, in: values } });
const common = {
  status: 'HOLD', researchDecision: 'DISCOVERY_2026_12_19_J_MEASURED', riskClass: 'low', batch: 34, engineId: 'EVERYDAY',
  family: 'j4eng', category: 'everyday', sourceIds: [], sources: [], cta: 'work', cta2: 'areas',
};
const SPORT = { ...common, cta: 'walkingTour', cta2: 'pulse' };
const q = (path, label) => ({ path, format: 'qty', label });
const int = (path, label) => ({ path, format: 'int', label });
const term = (path, label) => ({ path, format: 'term', label });
const hm = (path, label) => ({ path, format: 'minutesHM', label });
const TEMP_UNIT = f('tempUnit', 'select', { label: 'Temperature unit', default: 'C', options: opts([['C', 'degrees Celsius (°C)'], ['F', 'degrees Fahrenheit (°F)']]) });
const TEMP_C = (def) => f('tempC', 'number', { label: 'Water temperature', suffix: '°C', default: def, min: 0, max: 100, ...show('tempUnit', 'C') });
const TEMP_F = (def) => f('tempF', 'number', { label: 'Water temperature', suffix: '°F', default: def, min: 32, max: 212, ...show('tempUnit', 'F') });
// Turbo sizing: peak torque and a mid point below the target rpm, in hp or kW.
const TURBO_POINTS_US = [{ rpm: 4500, power: 290 }, { rpm: 6000, power: 370 }];
const TURBO_POINTS_METRIC = [{ rpm: 4500, power: 215 }, { rpm: 6000, power: 275 }];

// ---- Sources --------------------------------------------------------------------
const NIST = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors (1 in = 25.4 mm, 1 lb = 0.45359237 kg, 1 hp = 745.69987 W, 1 metric horsepower = 735.49875 W)', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };
const SANDVIK = { name: 'Sandvik Coromant: Milling formulas and definitions (spindle speed n = vc x 1000 / (π Dc), table feed vf = fz x n x zc)', url: 'https://www.sandvik.coromant.com/en-us/knowledge/machining-formulas-definitions/milling-formulas-definitions' };
const ISO68 = { name: 'ISO 68-1, ISO general purpose screw threads: basic profile, metric screw threads (H = 0.866025 P); the same 60° profile as ASME B1.1 Unified threads', url: 'https://www.iso.org/search.html?q=ISO%2068-1' };
const ISO1119 = { name: 'ISO 1119, Geometrical product specifications: series of conical tapers and taper angles (taper C = (D - d) / L)', url: 'https://www.iso.org/search.html?q=ISO%201119' };
const ASME = { name: 'ASME Y14.5-2018, Dimensioning and Tolerancing (position tolerance with a cylindrical zone, bonus tolerance at maximum material condition)', url: 'https://www.asme.org/codes-standards/find-codes-standards/y14-5-dimensioning-tolerancing' };
const TRIG = { name: 'OpenStax, Algebra and Trigonometry 2e, 7.2 Right Triangle Trigonometry', url: 'https://openstax.org/books/algebra-and-trigonometry-2e/pages/7-2-right-triangle-trigonometry' };
const CALTRANS = { name: 'Caltrans Highway Design Manual, chapter 200, index 204.4: vertical curves (equal tangent parabolic curves, K = L / A), accessed 19 December 2026', url: 'https://dot.ca.gov/-/media/dot-media/programs/design/documents/chp0200-a11y.pdf' };
const ATM = { name: 'U.S. Standard Atmosphere 1976 (NOAA, NASA, USAF): gas constant of dry air R = 8.314462618 / 0.0289644 = 287.058 J/(kg K)', url: 'https://ntrs.nasa.gov/citations/19770009539' };
const FAA = { name: 'FAA Pilot\'s Handbook of Aeronautical Knowledge, chapter 16: Navigation (wind triangle, wind correction angle and groundspeed), accessed 19 December 2026', url: 'https://www.faa.gov/regulationspolicies/handbooksmanuals/aviation/phak/chapter-16-navigation' };
const TANAKA = { name: 'Tanaka, Girard, Davis, Peuto and Bignell (2001), Recommended table for the density of water between 0 °C and 40 °C, Metrologia 38: 301 to 309 (CIPM formula)', url: 'https://doi.org/10.1088/0026-1394/38/4/3' };
const KELL = { name: 'Kell (1975), Density, thermal expansivity and compressibility of liquid water from 0 to 150 °C, Journal of Chemical and Engineering Data 20: 97 to 105', url: 'https://doi.org/10.1021/je60064a005' };
const KESTIN = { name: 'Kestin, Sokolov and Wakeham (1978), Viscosity of liquid water in the range -8 °C to 150 °C, Journal of Physical and Chemical Reference Data 7: 941 to 948 (the correlation used in ISO/TR 3666)', url: 'https://doi.org/10.1063/1.555581' };
const USGS = { name: 'US Geological Survey Water Science School: Hardness of water (0 to 60 mg/L soft, 61 to 120 moderately hard, 121 to 180 hard, more than 180 very hard, as calcium carbonate), accessed 19 December 2026', url: 'https://www.usgs.gov/special-topics/water-science-school/science/hardness-water' };
const CIAAW = { name: 'IUPAC CIAAW: standard atomic weights (Ca 40.078, Mg 24.305, C 12.011, O 15.999)', url: 'https://www.ciaaw.org/atomic-weights.htm' };
const OS_BIO = { name: 'OpenStax, Biology 2e, 30.5 Transport of Water and Solutes in Plants (water potential Ψ = Ψs + Ψp), accessed 19 December 2026', url: 'https://openstax.org/books/biology-2e/pages/30-5-transport-of-water-and-solutes-in-plants' };
const OS_CHEM = { name: 'OpenStax, Chemistry 2e, 11.4 Colligative Properties (osmotic pressure Π = iMRT), accessed 19 December 2026', url: 'https://openstax.org/books/chemistry-2e/pages/11-4-colligative-properties' };
const NIST_R = { name: 'NIST CODATA: molar gas constant R = 8.314462618 J/(mol K), accessed 19 December 2026', url: 'https://physics.nist.gov/cgi-bin/cuu/Value?r' };
const NIST_SS = { name: 'NIST/SEMATECH e-Handbook of Statistical Methods, 7.2.2.2 Sample sizes required (normal approximation for the t test), accessed 19 December 2026', url: 'https://www.itl.nist.gov/div898/handbook/prc/section2/prc222.htm' };
const GUENTHER = { name: 'Guenther (1981), Sample size formulas for normal theory t tests, The American Statistician 35(4): 243 to 244', url: 'https://doi.org/10.1080/00031305.1981.10479363' };
const OPL_WILKS = { name: 'OpenPowerlifting: Wilks coefficients (men and women polynomials and body weight limits), accessed 19 December 2026', url: 'https://gitlab.com/openpowerlifting/opl-data/-/raw/main/crates/coefficients/src/wilks.rs' };
const OPL_DOTS = { name: 'OpenPowerlifting: DOTS coefficients (men and women polynomials and body weight limits), accessed 19 December 2026', url: 'https://gitlab.com/openpowerlifting/opl-data/-/raw/main/crates/coefficients/src/dots.rs' };
const MLB_WHIP = { name: 'MLB glossary: Walks and hits per inning pitched (WHIP), accessed 19 December 2026', url: 'https://www.mlb.com/glossary/standard-stats/walks-and-hits-per-inning-pitched' };
const TRI = { name: 'World Triathlon competition rules (sprint 750 m, 20 km, 5 km; standard 1.5 km, 40 km, 10 km)', url: 'https://triathlon.org/documents?category=competition_rules' };

export function TOOLS() {
  return [
    // ---- 1. Spindle speed ---------------------------------------------------------------------
    {
      ...common, id: 'QM001', slug: 'spindle-speed-calculator', fn: 'ecSpindle', sources: [SANDVIK, NIST],
      name: 'Spindle Speed Calculator', line: 'RPM and feed rate for milling, drilling and turning',
      title: 'Spindle Speed Calculator: RPM and Feed Rate | LIVDAR',
      description: 'Work out the spindle speed in RPM from the cutting speed and tool or part diameter, and the feed rate from the feed per tooth and the number of teeth or flutes.',
      h1: 'Spindle speed and feed rate calculator',
      intro: 'Take the cutting speed and feed per tooth from the tool maker\'s data for your material. For turning, enter the workpiece diameter and 1 tooth with the feed per revolution.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'metric', options: opts([['metric', 'Millimetres and metres per minute'], ['us', 'Inches and surface feet per minute (SFM)']]), presets: { metric: { diameter: 10, speed: 100, feed: 0.05 }, us: { diameter: 0.5, speed: 300, feed: 0.002 } } }),
        f('diameter', 'number', { label: 'Tool or workpiece diameter (mm or in)', default: 10, min: 0.01, max: 2000 }),
        f('speed', 'number', { label: 'Cutting speed (m/min or SFM)', default: 100, min: 1, max: 5000 }),
        f('teeth', 'integer', { label: 'Teeth or flutes', default: 4, min: 1, max: 100 }),
        f('feed', 'number', { label: 'Feed per tooth (mm or in)', default: 0.05, min: 0, max: 10, step: 0.001 }),
      ],
      output: {
        headline: q('rpm', 'Spindle speed'),
        stats: [q('feedRate', 'Feed rate'), q('perRev', 'Feed per revolution'), q('speedOther', 'Cutting speed in the other unit'), q('feedOther', 'Feed rate in the other unit')],
      },
      answer: 'Spindle speed n = 1,000 x vc / (π x D) in metric. A 10 mm end mill at 100 m/min turns 100,000 / (π x 10) = 3,183 rpm; with 4 flutes at 0.05 mm per tooth the table feed is 3,183 x 4 x 0.05 = 637 mm/min. In inches, rpm = 12 x SFM / (π x D): a 1/2 in cutter at 300 SFM runs at 2,292 rpm and 18.3 in/min.',
      method: [
        'Metric: n = vc x 1,000 / (π D), with vc in m/min and D in mm; inch: n = SFM x 12 / (π D), with D in inches.',
        'Feed rate vf = n x number of teeth x feed per tooth (Sandvik Coromant milling formulas).',
      ],
      limits: [
        'Cutting data depend on the tool coating, the material, the depth of cut and the coolant: start from the maker\'s values.',
        'Small tools can ask for more rpm than the machine has: then lower the feed rate in the same ratio.',
      ],
      examples: [
        { id: 'endmill', title: '10 mm end mill at 100 m/min, 4 flutes', input: { unit: 'metric', diameter: 10, speed: 100, teeth: 4, feed: 0.05 } },
        { id: 'inch', title: '1/2 in cutter at 300 SFM, 4 flutes', input: { unit: 'us', diameter: 0.5, speed: 300, teeth: 4, feed: 0.002 } },
        { id: 'lathe', title: 'Turning a 50 mm bar at 180 m/min', input: { unit: 'metric', diameter: 50, speed: 180, teeth: 1, feed: 0.2 } },
      ],
      related: ['rpm-converter', 'thread-pitch-calculator', 'taper-calculator'],
    },
    // ---- 2. Thread pitch ----------------------------------------------------------------------
    {
      ...common, id: 'QM002', slug: 'thread-pitch-calculator', fn: 'ecThread', sources: [ISO68, NIST],
      name: 'Thread Pitch Calculator', line: 'Pitch, TPI, pitch diameter and tap drill size',
      title: 'Thread Pitch Calculator: Pitch Diameter and Tap Drill | LIVDAR',
      description: 'Find the pitch diameter, minor diameters, thread depth and tap drill size of a metric or inch thread from its size and pitch or threads per inch.',
      h1: 'Thread pitch calculator',
      intro: 'Choose metric (diameter and pitch in mm, as in M10 x 1.5) or inch (diameter in inches and threads per inch, as in 1/2-13). The tap drill follows from the thread engagement you want.',
      inputs: [
        f('system', 'select', { label: 'Thread', default: 'metric', options: opts([['metric', 'Metric: pitch in mm'], ['tpi', 'Inch: threads per inch']]), presets: { metric: { diameter: 10, pitch: 1.5 }, tpi: { diameter: 0.5, pitch: 13 } } }),
        f('diameter', 'number', { label: 'Major (nominal) diameter (mm or in)', default: 10, min: 0.05, max: 300 }),
        f('pitch', 'number', { label: 'Pitch in mm, or threads per inch', default: 1.5, min: 0.1, max: 100, crossCheck: true }),
        f('engagement', 'number', { label: 'Thread engagement for the tap drill', suffix: '%', default: 75, min: 50, max: 100 }),
        f('starts', 'integer', { label: 'Number of starts', default: 1, min: 1, max: 8 }),
      ],
      output: {
        headline: q('drill', 'Tap drill diameter'),
        stats: [q('pitchDiameter', 'Pitch diameter'), q('minorInternal', 'Minor diameter of the nut'), q('minorExternal', 'Minor diameter of the bolt'), q('depth', 'Thread depth of the bolt'), q('height', 'Fundamental triangle height H'), q('lead', 'Lead per turn'), q('other', 'Pitch in the other system')],
      },
      answer: 'All 60° threads share one profile with H = 0.866 x pitch. For M10 x 1.5, H = 1.299 mm; the pitch diameter is 10 - 0.6495 x 1.5 = 9.026 mm and the nut\'s minor diameter 10 - 1.0825 x 1.5 = 8.376 mm. A 75% thread takes a 10 - 0.974 x 1.5 = 8.54 mm drill, so use 8.5 mm. A pitch of 1.5 mm is 16.93 threads per inch.',
      method: [
        'H = √3 / 2 x P; pitch diameter = d - 3/4 H; internal minor diameter = d - 5/4 H; external minor diameter = d - 17/12 H (ISO 68-1, ASME B1.1).',
        'Tap drill = d - 3/2 H x engagement, about d - 1.299 P x engagement; TPI = 25.4 / pitch in mm; lead = pitch x starts.',
      ],
      limits: [
        'Basic sizes: tolerance classes such as 6g and 6H make real parts slightly smaller or larger.',
        'Pick the nearest standard drill and check the tap maker\'s chart; hard materials often use a lower engagement.',
      ],
      examples: [
        { id: 'm10', title: 'M10 x 1.5', input: { system: 'metric', diameter: 10, pitch: 1.5, engagement: 75, starts: 1 } },
        { id: 'unc', title: '1/2-13 UNC', input: { system: 'tpi', diameter: 0.5, pitch: 13, engagement: 75, starts: 1 } },
        { id: 'fine', title: 'M8 x 1 fine thread, 65%', input: { system: 'metric', diameter: 8, pitch: 1, engagement: 65, starts: 1 } },
      ],
      related: ['spindle-speed-calculator', 'taper-calculator', 'inch-fraction-calculator'],
    },
    // ---- 3. Taper -------------------------------------------------------------------------------
    {
      ...common, id: 'QM003', slug: 'taper-calculator', fn: 'ecTaper', sources: [ISO1119, TRIG],
      name: 'Taper Calculator', line: 'Taper ratio, angle and taper per foot from two diameters',
      title: 'Taper Calculator: Taper Angle, Ratio and Per Foot | LIVDAR',
      description: 'Work out a taper from its large and small diameters and its length: the included and half angle for the lathe, the taper ratio 1:x and the taper per foot or per 100 mm.',
      h1: 'Taper calculator',
      intro: 'Measure both diameters and the length between them along the axis. The half angle is the angle to set on the compound rest or the taper attachment.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'mm', options: opts([['mm', 'millimetres'], ['in', 'inches']]), presets: { mm: { large: 20, small: 15, length: 50 }, in: { large: 1, small: 0.75, length: 4 } } }),
        f('large', 'number', { label: 'Large diameter D', default: 20, exclusiveMin: 0, max: 10000 }),
        f('small', 'number', { label: 'Small diameter d', default: 15, min: 0, max: 10000, crossCheck: true }),
        f('length', 'number', { label: 'Length of the taper', default: 50, exclusiveMin: 0, max: 100000 }),
      ],
      output: {
        headline: q('included', 'Included angle'),
        stats: [q('half', 'Half angle (lathe setting)'), q('ratio', 'Taper ratio 1:x'), q('perUnit', 'Taper per foot or per 100 mm'), q('percent', 'Taper as a percentage'), q('taper', 'Taper (D - d) / L')],
      },
      answer: 'Taper C = (D - d) / L. A shaft going from 20 mm to 15 mm over 50 mm has C = 5 / 50 = 0.1, a 1:10 taper. The half angle is atan(0.1 / 2) = 2.862°, so the included angle is 5.725°. In inches, 1 in to 0.75 in over 4 in is 0.0625 per inch, 0.75 in per foot, with a half angle of 1.790°.',
      method: [
        'Taper C = (D - d) / L and the ratio 1:x with x = L / (D - d) (ISO 1119).',
        'Half angle = atan(C / 2); included angle = 2 x half angle; taper per foot = C x 12 in.',
      ],
      limits: [
        'Standard tapers such as Morse or the 7/24 machine taper have set sizes: check the table for the one you need.',
        'Measure the diameters at exact distances along the axis; small errors change the angle a lot on short tapers.',
      ],
      examples: [
        { id: 'shaft', title: '20 to 15 mm over 50 mm', input: { unit: 'mm', large: 20, small: 15, length: 50 } },
        { id: 'inch', title: '1 in to 0.75 in over 4 in', input: { unit: 'in', large: 1, small: 0.75, length: 4 } },
        { id: 'point', title: 'Cone to a point: 30 mm over 60 mm', input: { unit: 'mm', large: 30, small: 0, length: 60 } },
      ],
      related: ['thread-pitch-calculator', 'true-position-calculator', 'angle-of-elevation-calculator'],
    },
    // ---- 4. True position ---------------------------------------------------------------------
    {
      ...common, id: 'QM004', slug: 'true-position-calculator', fn: 'ecTruePosition', sources: [ASME],
      name: 'True Position Calculator', line: 'GD&T position from X and Y deviations, with bonus at MMC',
      title: 'True Position Calculator: GD&T Position and Bonus | LIVDAR',
      description: 'Calculate the true position of a hole or pin from its X and Y deviations, add the bonus tolerance at maximum material condition and check the result.',
      h1: 'True position calculator (GD&T)',
      intro: 'Enter how far the measured centre is from the basic (true) location in X and Y and the position tolerance from the drawing. If the drawing calls MMC, add the feature\'s MMC size and its actual size.',
      terms: { pass: 'Within tolerance', fail: 'Out of tolerance' },
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'mm', options: opts([['mm', 'millimetres'], ['in', 'inches']]), presets: { mm: { dx: 0.03, dy: 0.04, tolerance: 0.1, mmc: 10, actual: 10.05 }, in: { dx: 0.001, dy: 0.002, tolerance: 0.005, mmc: 0.5, actual: 0.502 } } }),
        f('dx', 'number', { label: 'X deviation from the true position', default: 0.03, min: -1000, max: 1000, step: 0.001 }),
        f('dy', 'number', { label: 'Y deviation from the true position', default: 0.04, min: -1000, max: 1000, step: 0.001 }),
        f('tolerance', 'number', { label: 'Position tolerance (diameter)', default: 0.1, min: 0, max: 1000, step: 0.001 }),
        f('feature', 'select', { label: 'Material condition', default: 'rfs', options: opts([['rfs', 'Regardless of feature size (no bonus)'], ['hole', 'Hole at MMC'], ['pin', 'Pin or shaft at MMC']]) }),
        f('mmc', 'number', { label: 'Size at MMC (smallest hole, largest pin)', default: 10, exclusiveMin: 0, max: 10000, ...show('feature', 'hole', 'pin') }),
        f('actual', 'number', { label: 'Actual measured size', default: 10.05, exclusiveMin: 0, max: 10000, crossCheck: true, ...show('feature', 'hole', 'pin') }),
      ],
      output: {
        headline: q('position', 'True position (diameter)'),
        stats: [term('verdict', 'Result'), q('allowed', 'Tolerance allowed'), q('bonus', 'Bonus tolerance'), q('margin', 'Margin left'), q('radial', 'Radial offset')],
      },
      answer: 'Position is twice the distance from the measured centre to the true one: 2 x √(dx² + dy²). With dx = 0.03 mm and dy = 0.04 mm the offset is 0.05 mm, so the position is 0.10 mm, just inside a 0.1 mm tolerance. A hole at MMC 10.00 mm measuring 10.05 mm earns 0.05 mm of bonus, so 0.15 mm is allowed.',
      method: [
        'True position = 2 √(dx² + dy²), the diameter of the cylindrical zone the axis sits in (ASME Y14.5).',
        'Bonus at MMC: hole = actual size - MMC size; pin = MMC size - actual size; tolerance allowed = position tolerance + bonus.',
      ],
      limits: [
        'For one axis only (a slot or a width), position is 2 x the single deviation; set the other deviation to 0.',
        'Datum shift and LMC are not calculated; a feature outside its size limits fails whatever its position.',
      ],
      examples: [
        { id: 'rfs', title: 'dx 0.03, dy 0.04, tolerance 0.1 mm', input: { unit: 'mm', dx: 0.03, dy: 0.04, tolerance: 0.1, feature: 'rfs' } },
        { id: 'hole', title: 'Hole at MMC with bonus', input: { unit: 'mm', dx: 0.06, dy: 0.03, tolerance: 0.1, feature: 'hole', mmc: 10, actual: 10.05 } },
        { id: 'pin', title: 'Inch pin at MMC', input: { unit: 'in', dx: 0.002, dy: 0.002, tolerance: 0.005, feature: 'pin', mmc: 0.5, actual: 0.498 } },
      ],
      related: ['taper-calculator', 'pythagorean-theorem-calculator', 'thread-pitch-calculator'],
    },
    // ---- 5. Rolling offset ------------------------------------------------------------------
    {
      ...common, id: 'QM005', slug: 'rolling-offset-calculator', fn: 'ecRollingOffset', sources: [TRIG], cta: 'move', cta2: 'work',
      name: 'Rolling Offset Calculator', line: 'Pipe travel and run for a rolling offset',
      title: 'Rolling Offset Calculator: Pipe Travel and Run | LIVDAR',
      description: 'Work out the travel of a pipe rolling offset from the rise, the roll and the fitting angle: the true offset, the centre to centre travel and the run.',
      h1: 'Rolling offset calculator',
      intro: 'A rolling offset moves a pipe up (the rise) and sideways (the roll) at the same time. Measure both between the pipe centre lines and choose the angle of your fittings.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'in', options: opts([['in', 'inches'], ['mm', 'millimetres']]), presets: { in: { rise: 12, roll: 16 }, mm: { rise: 300, roll: 400 } } }),
        f('rise', 'number', { label: 'Rise (vertical offset)', default: 12, min: 0, max: 100000, crossCheck: true }),
        f('roll', 'number', { label: 'Roll (horizontal offset)', default: 16, min: 0, max: 100000 }),
        f('angle', 'select', { label: 'Fitting angle', default: '45', options: opts([['45', '45°'], ['60', '60°'], ['22.5', '22.5°'], ['11.25', '11.25°']]) }),
      ],
      output: {
        headline: q('travel', 'Travel (centre to centre)'),
        stats: [q('trueOffset', 'True offset'), q('run', 'Run (setback)'), { path: 'multiplier', format: 'num3', label: 'Travel multiplier' }, q('rollAngle', 'Angle of the offset plane')],
      },
      answer: 'First find the true offset, the hypotenuse of rise and roll: √(12² + 16²) = 20 in. With 45° fittings the travel is 20 / sin 45° = 20 x 1.414 = 28.28 in centre to centre and the run along the pipe is 20 / tan 45° = 20 in. With 60° fittings the travel is 23.09 in and the run 11.55 in.',
      method: [
        'True offset = √(rise² + roll²) (Pythagoras).',
        'Travel = true offset / sin(fitting angle); run = true offset / tan(fitting angle); multipliers 1.414 at 45°, 1.155 at 60°, 2.613 at 22.5°, 5.126 at 11.25°.',
      ],
      limits: [
        'Centre line lengths: take off the fitting allowance (take out) at both ends to get the cut length.',
        'Both fittings must have the same angle.',
      ],
      examples: [
        { id: 'fortyfive', title: 'Rise 12 in, roll 16 in, 45° fittings', input: { unit: 'in', rise: 12, roll: 16, angle: '45' } },
        { id: 'sixty', title: 'Same offset with 60° fittings', input: { unit: 'in', rise: 12, roll: 16, angle: '60' } },
        { id: 'metric', title: 'Rise 300 mm, roll 400 mm, 22.5°', input: { unit: 'mm', rise: 300, roll: 400, angle: '22.5' } },
      ],
      related: ['pythagorean-theorem-calculator', 'pipe-volume-calculator', 'roll-length-calculator'],
    },
    // ---- 6. Roll length ---------------------------------------------------------------------
    {
      ...common, id: 'QM006', slug: 'roll-length-calculator', fn: 'ecRollLength', sources: [NIST],
      name: 'Roll Length Calculator', line: 'Length of material on a roll from its diameters',
      title: 'Roll Length Calculator: Length on a Roll of Material | LIVDAR',
      description: 'Find how much paper, film, tape, fabric or cable is on a roll from its outside and core diameters and the material thickness, or the roll diameter for a given length.',
      h1: 'Roll length calculator',
      intro: 'Measure the outside diameter of the roll, the core diameter and the thickness of one layer. In millimetres the length comes out in metres; in inches, in feet.',
      inputs: [
        f('mode', 'select', { label: 'Find', default: 'length', options: opts([['length', 'The length on the roll'], ['diameter', 'The roll diameter for a length']]) }),
        f('unit', 'select', { label: 'Units', default: 'mm', options: opts([['mm', 'millimetres (length in m)'], ['in', 'inches (length in ft)']]), presets: { mm: { outer: 200, core: 76, thickness: 0.1, length: 100 }, in: { outer: 8, core: 3, thickness: 0.004, length: 300 } } }),
        f('outer', 'number', { label: 'Outside diameter of the roll', default: 200, min: 0.1, max: 10000, ...show('mode', 'length') }),
        f('core', 'number', { label: 'Core diameter', default: 76, min: 0, max: 10000, crossCheck: true }),
        f('thickness', 'number', { label: 'Material thickness', default: 0.1, min: 0.0001, max: 100, step: 0.001 }),
        f('length', 'number', { label: 'Length of material (m or ft)', default: 100, min: 0.01, max: 10000000, ...show('mode', 'diameter') }),
      ],
      output: {
        headline: q('length', 'Length on the roll'),
        stats: [q('diameter', 'Roll diameter'), q('wraps', 'Number of wraps'), q('lengthOther', 'Length in the other unit')],
      },
      answer: 'The side of a roll is a ring whose area equals length x thickness, so L = π (D² - d²) / (4 t). A 200 mm roll on a 76 mm core of 0.1 mm film holds π x (200² - 76²) / 0.4 = 268,795 mm, about 268.8 m, in 620 wraps. The other way, 100 m of the same film makes a roll 136 mm across.',
      method: [
        'Length L = π (D² - d²) / (4 t); diameter for a length D = √(d² + 4 L t / π); wraps = (D - d) / (2 t).',
        '1 in = 25.4 mm and 1 ft = 0.3048 m exactly (NIST SP 811).',
      ],
      limits: [
        'Air between layers and a loose wind make the real length a little shorter; measure the thickness with a micrometer over a few layers.',
        'Squashed or oval rolls need the average diameter.',
      ],
      examples: [
        { id: 'film', title: '200 mm roll of 0.1 mm film on a 76 mm core', input: { mode: 'length', unit: 'mm', outer: 200, core: 76, thickness: 0.1 } },
        { id: 'paper', title: '8 in roll of 0.004 in paper on a 3 in core', input: { mode: 'length', unit: 'in', outer: 8, core: 3, thickness: 0.004 } },
        { id: 'size', title: 'Roll size for 100 m of 0.1 mm film', input: { mode: 'diameter', unit: 'mm', core: 76, thickness: 0.1, length: 100 } },
      ],
      related: ['tube-calculator', 'length-converter', 'rolling-offset-calculator'],
    },
    // ---- 7. Vertical curve ---------------------------------------------------------------------
    {
      ...common, id: 'QM007', slug: 'vertical-curve-calculator', fn: 'ecVerticalCurve', sources: [CALTRANS], cta: 'move', cta2: 'areas',
      name: 'Vertical Curve Calculator', line: 'Elevations along a crest or sag road curve',
      title: 'Vertical Curve Calculator: Crest and Sag Elevations | LIVDAR',
      description: 'Calculate an equal tangent vertical curve for a road: PVC and PVT stations and elevations, the high or low point, the K value and the elevation at every station.',
      h1: 'Vertical curve calculator',
      intro: 'Enter the grades in and out in percent (negative for downhill), the curve length and the station and elevation of the PVI, where the two grades meet. Stations and elevations use one length unit.',
      terms: { crest: 'Crest curve', sag: 'Sag curve', straight: 'No curve (equal grades)' },
      inputs: [
        f('unit', 'select', { label: 'Length unit', default: 'ft', options: opts([['ft', 'feet'], ['m', 'metres']]) }),
        f('g1', 'number', { label: 'Grade in, g1', suffix: '%', default: 3, min: -30, max: 30, step: 0.01 }),
        f('g2', 'number', { label: 'Grade out, g2', suffix: '%', default: -2, min: -30, max: 30, step: 0.01 }),
        f('length', 'number', { label: 'Curve length L', default: 400, exclusiveMin: 0, max: 100000 }),
        f('pviStation', 'number', { label: 'PVI station', default: 1000, min: 0, max: 100000000 }),
        f('pviElevation', 'number', { label: 'PVI elevation', default: 100, min: -1000, max: 100000 }),
        f('interval', 'number', { label: 'Station interval for the table', default: 50, exclusiveMin: 0, max: 100000, crossCheck: true }),
      ],
      output: {
        headline: q('curveAtPvi', 'Curve elevation under the PVI'),
        stats: [term('shape', 'Curve type'), q('pvcStation', 'PVC station'), q('pvcElevation', 'PVC elevation'), q('pvtStation', 'PVT station'), q('pvtElevation', 'PVT elevation'), q('turnStation', 'High or low point station'), q('turnElevation', 'High or low point elevation'), q('k', 'K value (L / A)'), q('a', 'Grade change A')],
        table: { path: 'rows', columns: [{ path: 'station', label: 'Station', format: 'num2' }, { path: 'elevation', label: 'Elevation', format: 'num3' }, { path: 'grade', label: 'Grade (%)', format: 'num2' }] },
        chart: { label: 'Road profile through the curve', path: 'profile', kind: 'line', x: { path: 'station', label: 'Station', format: 'num2' }, y: { zero: false }, series: [{ path: 'road', label: 'Road profile', format: 'num2' }, { path: 'grades', label: 'Grade lines to the PVI', format: 'num2' }], marks: [{ path: 'pvcStation', label: 'PVC', format: 'num2' }, { path: 'pviAt', label: 'PVI', format: 'num2' }, { path: 'pvtStation', label: 'PVT', format: 'num2' }, { path: 'highAt', label: 'High point', format: 'num2', axis: 'y' }, { path: 'lowAt', label: 'Low point', format: 'num2', axis: 'y' }] },
      },
      answer: 'The curve is a parabola: y = PVC elevation + g1 x / 100 + A x² / (200 L). Going from +3% to -2% over 400 ft around a PVI at station 1000 and elevation 100, the PVC is at 800 (elevation 94) and the PVT at 1200 (96). The curve passes 2.5 ft under the PVI at 97.5, peaks at station 1040, elevation 97.6, and K = 400 / 5 = 80.',
      method: [
        'A = g2 - g1; PVC = PVI - L / 2 at elevation PVI elevation - g1 L / 200; elevation x along the curve = PVC elevation + g1 x / 100 + A x² / (200 L).',
        'High or low point at x = -g1 L / A when it falls inside the curve; K = L / |A| (Caltrans Highway Design Manual, index 204.4).',
        'The chart draws the road profile from a quarter of the curve length before the PVC to a quarter after the PVT, the two grade lines meeting at the PVI, dashed lines at the PVC, PVI and PVT stations and one at the elevation of the high or low point.',
      ],
      limits: [
        'Equal tangent curves only; the K value needed for sight distance comes from your design standard and design speed.',
        'The table lists at most 1,000 stations.',
      ],
      examples: [
        { id: 'crest', title: 'Crest: +3% to -2% over 400 ft', input: { unit: 'ft', g1: 3, g2: -2, length: 400, pviStation: 1000, pviElevation: 100, interval: 50 } },
        { id: 'sag', title: 'Sag: -4% to +2% over 300 m', input: { unit: 'm', g1: -4, g2: 2, length: 300, pviStation: 2500, pviElevation: 250, interval: 20 } },
        { id: 'same', title: 'Both grades rising: +1% to +4%', input: { unit: 'm', g1: 1, g2: 4, length: 200, pviStation: 500, pviElevation: 80, interval: 25 } },
      ],
      related: ['grade-percentage-calculator', 'rolling-offset-calculator', 'angle-of-elevation-calculator'],
    },
    // ---- 8. Turbo sizing ---------------------------------------------------------------------
    {
      ...common, id: 'QM008', slug: 'turbo-size-calculator', fn: 'ecTurbo', sources: [ATM, NIST], cta: 'move', cta2: 'work',
      name: 'Turbo Size Calculator', line: 'Airflow and pressure ratio to read a compressor map',
      title: 'Turbo Size Calculator: Airflow and Pressure Ratio | LIVDAR',
      description: 'Estimate the airflow and compressor pressure ratio an engine needs for a power target, to choose a turbo on its compressor map, from AFR, BSFC, displacement, rpm and VE.',
      h1: 'Turbo size calculator',
      intro: 'Enter the power you want, the air fuel ratio and brake specific fuel consumption you expect, the engine size and rpm, the volumetric efficiency, the intake air temperature and the pressure losses before and after the compressor.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'us', options: opts([['us', 'hp, lb/hp/h, °F and psi'], ['metric', 'kW, g/kWh, °C and kPa']]), presets: { us: { power: 400, bsfc: 0.55, temp: 130, ambient: 14.7, lossBefore: 1, lossAfter: 2, points: TURBO_POINTS_US }, metric: { power: 300, bsfc: 335, temp: 55, ambient: 101.3, lossBefore: 7, lossAfter: 14, points: TURBO_POINTS_METRIC } } }),
        f('power', 'number', { label: 'Target power (hp or kW)', default: 400, min: 1, max: 5000 }),
        f('afr', 'number', { label: 'Air fuel ratio', default: 12, min: 5, max: 25, step: 0.1 }),
        f('bsfc', 'number', { label: 'Brake specific fuel consumption (lb/hp/h or g/kWh)', default: 0.55, min: 0.1, max: 1000, step: 0.01 }),
        f('displacement', 'number', { label: 'Engine displacement', suffix: 'L', default: 2, min: 0.05, max: 30, step: 0.1 }),
        f('rpm', 'number', { label: 'Engine speed', suffix: 'rpm', default: 7200, min: 500, max: 20000 }),
        f('ve', 'number', { label: 'Volumetric efficiency', suffix: '%', default: 92, min: 10, max: 150 }),
        f('temp', 'number', { label: 'Intake manifold air temperature (°F or °C)', default: 130, min: -50, max: 300 }),
        f('ambient', 'number', { label: 'Ambient pressure (psi or kPa)', default: 14.7, min: 5, max: 200 }),
        f('lossBefore', 'number', { label: 'Pressure loss before the compressor (filter)', default: 1, min: 0, max: 100, crossCheck: true }),
        f('lossAfter', 'number', { label: 'Pressure loss after the compressor (intercooler, pipes)', default: 2, min: 0, max: 100 }),
        f('points', 'list', {
          label: 'Other rpm points, such as peak torque (up to 8)', minItems: 0, maxItems: 8, default: TURBO_POINTS_US, advanced: true,
          item: [
            f('rpm', 'number', { label: 'Engine speed (rpm)', default: 5000, min: 500, max: 20000 }),
            f('power', 'number', { label: 'Power at that speed (hp or kW)', default: 300, min: 1, max: 5000 }),
          ],
        }),
      ],
      output: {
        headline: q('pr', 'Compressor pressure ratio'),
        stats: [q('airflow', 'Airflow'), q('airflowSI', 'Airflow in kg/s'), q('map', 'Manifold pressure needed'), q('boost', 'Boost (gauge)'), q('outlet', 'Compressor outlet pressure'), q('inlet', 'Compressor inlet pressure'), q('fuel', 'Fuel flow')],
        table: { path: 'rows', columns: [{ path: 'rpm', label: 'Engine speed (rpm)', format: 'int' }, { path: 'power', label: 'Power', format: 'qty' }, { path: 'airflow', label: 'Airflow', format: 'qty' }, { path: 'boost', label: 'Boost (gauge)', format: 'qty' }, { path: 'pr', label: 'Pressure ratio', format: 'qty' }] },
      },
      answer: 'Airflow = power x AFR x BSFC: 400 hp at 12:1 and 0.55 lb/hp/h needs 400 x 12 x 0.55 / 60 = 44 lb/min. A 2.0 L engine at 7,200 rpm and 92% VE with 130 °F intake air needs about 41.1 psia in the manifold to pass that air. With 2 psi lost after the compressor and 1 psi before it, the pressure ratio is 43.1 / 13.7 = 3.15.',
      method: [
        'Fuel flow = power x BSFC; air mass flow = fuel flow x AFR.',
        'Manifold pressure = air flow x R x T / (VE x rpm / 2 x displacement), a four stroke engine filling once every two turns, with R = 287.058 J/(kg K) for air.',
        'Pressure ratio = (manifold pressure + loss after) / (ambient - loss before).',
        'The table repeats the calculation at each rpm point with the power the engine makes there, using the same AFR, BSFC, VE, temperature and losses.',
      ],
      limits: [
        'AFR, BSFC and VE are estimates: use figures for your fuel and engine; ethanol and diesel differ a lot.',
        'Plot each row of the table on the compressor map, from peak torque to peak power, and keep the points inside the efficient islands and away from surge; VE changes with rpm, so the points are estimates.',
      ],
      examples: [
        { id: 'us', title: '400 hp from a 2.0 L engine at 7,200 rpm', input: { unit: 'us', power: 400, afr: 12, bsfc: 0.55, displacement: 2, rpm: 7200, ve: 92, temp: 130, ambient: 14.7, lossBefore: 1, lossAfter: 2, points: TURBO_POINTS_US } },
        { id: 'metric', title: '300 kW from a 2.0 L engine, metric', input: { unit: 'metric', power: 300, afr: 12, bsfc: 335, displacement: 2, rpm: 7200, ve: 92, temp: 55, ambient: 101.3, lossBefore: 7, lossAfter: 14, points: TURBO_POINTS_METRIC } },
        { id: 'diesel', title: '250 hp diesel, 3.0 L at 4,000 rpm, AFR 20', input: { unit: 'us', power: 250, afr: 20, bsfc: 0.38, displacement: 3, rpm: 4000, ve: 95, temp: 120, ambient: 14.7, lossBefore: 0.5, lossAfter: 1.5, points: [{ rpm: 2000, power: 150 }, { rpm: 3000, power: 210 }] } },
      ],
      related: ['engine-horsepower-calculator', 'power-to-weight-ratio-calculator', 'horsepower-calculator'],
    },
    // ---- 9. Power to weight -------------------------------------------------------------------
    {
      ...common, id: 'QM009', slug: 'power-to-weight-ratio-calculator', fn: 'ecPowerWeight', sources: [NIST], cta: 'move', cta2: 'work',
      name: 'Power to Weight Ratio Calculator', line: 'W/kg, hp per tonne and weight per horsepower',
      title: 'Power to Weight Ratio Calculator: W/kg and hp/t | LIVDAR',
      description: 'Work out the power to weight ratio of a car, motorbike or cyclist in W/kg, hp per tonne and kW per tonne, and weight per horsepower in kg or lb, from any power unit.',
      h1: 'Power to weight ratio calculator',
      intro: 'Enter the power in hp, kW, metric horsepower (PS) or watts and the weight in kg or lb. Cyclists usually quote W/kg, car makers hp per tonne or kg per hp.',
      inputs: [
        f('power', 'number', { label: 'Power', default: 300, exclusiveMin: 0, max: 10000000 }),
        f('pUnit', 'select', { label: 'Power unit', default: 'hp', options: opts([['hp', 'horsepower (hp)'], ['kW', 'kilowatts (kW)'], ['PS', 'metric horsepower (PS)'], ['W', 'watts (W)']]) }),
        f('weight', 'number', { label: 'Weight', default: 1500, exclusiveMin: 0, max: 10000000 }),
        f('wUnit', 'select', { label: 'Weight unit', default: 'kg', options: opts([['kg', 'kilograms (kg)'], ['lb', 'pounds (lb)']]) }),
      ],
      output: {
        headline: q('wPerKg', 'Power to weight'),
        stats: [q('hpPerTonne', 'Horsepower per tonne'), q('kwPerTonne', 'Kilowatts per tonne'), q('psPerTonne', 'PS per tonne'), q('kgPerHp', 'Kilograms per horsepower'), q('lbPerHp', 'Pounds per horsepower'), q('watts', 'Power in watts')],
      },
      answer: 'Divide power by weight. A 1,500 kg car with 300 hp (223.7 kW) has 223,710 W / 1,500 kg = 149.1 W/kg, which is 200 hp per tonne, 5 kg per hp or 11.0 lb per hp. A 75 kg cyclist holding 250 W makes 3.33 W/kg.',
      method: [
        'Ratio = power / mass; 1 hp = 745.70 W (550 ft lbf/s), 1 PS = 735.50 W, 1 lb = 0.45359237 kg (NIST SP 811).',
        'W/kg equals kW per tonne; weight per horsepower is the inverse ratio.',
      ],
      limits: [
        'Compare like with like: kerb weight or weight with the driver, engine power or power at the wheels.',
        'Acceleration also depends on gearing, traction and drag.',
      ],
      examples: [
        { id: 'car', title: '300 hp car weighing 1,500 kg', input: { power: 300, pUnit: 'hp', weight: 1500, wUnit: 'kg' } },
        { id: 'cyclist', title: '75 kg cyclist at 250 W', input: { power: 250, pUnit: 'W', weight: 75, wUnit: 'kg' } },
        { id: 'bike', title: '150 PS motorbike, 450 lb', input: { power: 150, pUnit: 'PS', weight: 450, wUnit: 'lb' } },
      ],
      related: ['horsepower-calculator', 'zero-to-sixty-calculator', 'cycling-power-calculator'],
    },
    // ---- 10. Wind correction angle ------------------------------------------------------------
    {
      ...common, id: 'QM010', slug: 'wind-correction-angle-calculator', fn: 'ecWindCorrection', sources: [FAA], cta: 'move', cta2: 'pulse',
      name: 'Wind Correction Angle Calculator', line: 'Heading and groundspeed from the wind triangle',
      title: 'Wind Correction Angle Calculator: Heading and GS | LIVDAR',
      description: 'Solve the wind triangle for a flight: the wind correction angle, the heading to fly and the groundspeed, from the course, airspeed and the wind.',
      h1: 'Wind correction angle calculator',
      intro: 'Enter your course and true airspeed and the forecast wind (the direction it blows from and its speed). Use true or magnetic directions for both, not a mix.',
      terms: { left: 'From the left', right: 'From the right', none: 'No crosswind' },
      inputs: [
        f('course', 'number', { label: 'Course', suffix: '°', default: 90, min: 0, max: 360 }),
        f('tas', 'number', { label: 'True airspeed', suffix: 'kt', default: 120, min: 1, max: 5000 }),
        f('windDir', 'number', { label: 'Wind from', suffix: '°', default: 45, min: 0, max: 360 }),
        f('windSpeed', 'number', { label: 'Wind speed', suffix: 'kt', default: 20, min: 0, max: 1000, crossCheck: true }),
      ],
      output: {
        headline: q('heading', 'Heading to fly'),
        stats: [q('wca', 'Wind correction angle'), q('groundspeed', 'Groundspeed'), q('headwind', 'Headwind component (negative is tailwind)'), q('crosswind', 'Crosswind component'), term('side', 'Crosswind'), q('timeFactor', 'Time factor (TAS / GS)')],
      },
      answer: 'The wind correction angle is asin(wind speed x sin(wind angle) / TAS). On a course of 090° at 120 kt with wind from 045° at 20 kt, the wind is 45° to the left: WCA = asin(20 x sin(-45°) / 120) = -6.8°, so fly heading 083°. The groundspeed is 120 x cos 6.8° - 20 x cos 45° = 105 kt.',
      method: [
        'WCA = asin(W sin(WD - TC) / TAS); heading = TC + WCA (FAA Pilot\'s Handbook of Aeronautical Knowledge, chapter 16).',
        'Groundspeed = TAS cos(WCA) - W cos(WD - TC); headwind = W cos(WD - TC); crosswind = W sin(WD - TC).',
      ],
      limits: [
        'Use the wind at your cruising altitude; winds change en route, so check them in flight.',
        'Not for navigation on its own: confirm with your flight computer or planning software.',
      ],
      examples: [
        { id: 'left', title: 'Course 090°, 120 kt, wind 045° at 20 kt', input: { course: 90, tas: 120, windDir: 45, windSpeed: 20 } },
        { id: 'head', title: 'Straight headwind: course 270°, wind 270° at 25 kt', input: { course: 270, tas: 100, windDir: 270, windSpeed: 25 } },
        { id: 'cross', title: 'Course 360°, wind 090° at 15 kt', input: { course: 360, tas: 140, windDir: 90, windSpeed: 15 } },
      ],
      related: ['speed-distance-time-calculator', 'triangle-calculator', 'dew-point-calculator'],
    },
    // ---- 11. Water density ----------------------------------------------------------------------
    {
      ...common, id: 'QM011', slug: 'water-density-calculator', fn: 'ecWaterDensity', sources: [TANAKA, KELL], cta: 'work', cta2: 'pulse',
      name: 'Water Density Calculator', line: 'Density of water at any temperature from 0 to 100 °C',
      title: 'Water Density Calculator: Density by Temperature | LIVDAR',
      description: 'Find the density of pure water at a temperature from 0 to 100 °C (32 to 212 °F) in kg/m³, g/cm³, lb/ft³ and lb per US gallon, from the international reference formulas.',
      h1: 'Water density calculator',
      intro: 'Enter the water temperature. Water is densest near 4 °C and gets lighter as it warms, by about 4% up to the boiling point.',
      inputs: [TEMP_UNIT, TEMP_C(20), TEMP_F(68)],
      output: {
        headline: q('density', 'Density'),
        stats: [q('gcm3', 'In g/cm³'), q('lbft3', 'In lb/ft³'), q('lbgal', 'In lb per US gallon'), q('specificVolume', 'Specific volume'), q('tempC', 'Temperature')],
      },
      answer: 'Pure water at 20 °C has a density of 998.21 kg/m³, or 0.99821 g/cm³, 62.32 lb/ft³ and 8.33 lb per US gallon. It peaks at 999.97 kg/m³ near 4 °C, drops to 992.2 kg/m³ at 40 °C and to 958.4 kg/m³ at 100 °C, so a litre of boiling water weighs about 42 g less than one at 4 °C.',
      method: [
        'From 0 to 40 °C, the CIPM formula of Tanaka et al. (2001): ρ = 999.97495 x (1 - (t - 3.983035)² (t + 301.797) / (522528.9 (t + 69.34881))).',
        'From 40 to 100 °C, Kell\'s (1975) correlation; 1 lb/ft³ = 16.0185 kg/m³ and 1 US gal = 3.785411784 L.',
      ],
      limits: [
        'Pure, air free water at 1 atmosphere; tap water is a little denser and sea water about 2.5% denser.',
        'Kell\'s formula uses the 1968 temperature scale; the difference is below 0.01 kg/m³.',
      ],
      examples: [
        { id: 'room', title: 'Water at 20 °C', input: { tempUnit: 'C', tempC: 20 } },
        { id: 'max', title: 'Water at 4 °C, near its densest', input: { tempUnit: 'C', tempC: 4 } },
        { id: 'boil', title: 'Water at 212 °F', input: { tempUnit: 'F', tempF: 212 } },
      ],
      related: ['water-viscosity-calculator', 'density-calculator', 'gallons-to-pounds'],
    },
    // ---- 12. Water viscosity -------------------------------------------------------------------
    {
      ...common, id: 'QM012', slug: 'water-viscosity-calculator', fn: 'ecWaterViscosity', sources: [KESTIN, TANAKA], cta: 'work', cta2: 'pulse',
      name: 'Water Viscosity Calculator', line: 'Dynamic and kinematic viscosity of water by temperature',
      title: 'Water Viscosity Calculator: Dynamic and Kinematic | LIVDAR',
      description: 'Find the dynamic viscosity of water in mPa·s and centipoise and its kinematic viscosity in mm²/s (cSt) at any temperature from 0 to 100 °C.',
      h1: 'Water viscosity calculator',
      intro: 'Enter the water temperature. Warm water flows much more easily: its viscosity at 80 °C is just over a quarter of that at 10 °C.',
      inputs: [TEMP_UNIT, TEMP_C(20), TEMP_F(68)],
      output: {
        headline: q('dynamic', 'Dynamic viscosity'),
        stats: [q('kinematic', 'Kinematic viscosity'), q('pas', 'In Pa·s'), q('centipoise', 'In centipoise'), q('density', 'Density used'), q('tempC', 'Temperature')],
      },
      answer: 'At 20 °C water has a dynamic viscosity of 1.0016 mPa·s (1.0016 cP); dividing by its density of 998.2 kg/m³ gives a kinematic viscosity of 1.0034 mm²/s. At 40 °C the viscosity falls to 0.6527 mPa·s and at 100 °C to 0.282 mPa·s.',
      method: [
        'μ = 1.0016 x 10^((1.2378 d - 0.001303 d² + 0.00000306 d³ + 0.0000000255 d⁴) / (96 + t)) mPa·s with d = 20 - t (Kestin, Sokolov and Wakeham 1978; ISO/TR 3666).',
        'Kinematic viscosity ν = μ / ρ, with the density from the CIPM formula (Kell above 40 °C); 1 mPa·s = 1 cP and 1 mm²/s = 1 cSt.',
      ],
      limits: [
        'Pure water at atmospheric pressure; dissolved salts and sugar raise the viscosity.',
        'Below 0 °C (supercooled) and above 100 °C under pressure are outside this tool.',
      ],
      examples: [
        { id: 'room', title: 'Water at 20 °C', input: { tempUnit: 'C', tempC: 20 } },
        { id: 'warm', title: 'Water at 40 °C', input: { tempUnit: 'C', tempC: 40 } },
        { id: 'cold', title: 'Water at 50 °F', input: { tempUnit: 'F', tempF: 50 } },
      ],
      related: ['water-density-calculator', 'water-hardness-calculator', 'density-calculator'],
    },
    // ---- 13. Water hardness -------------------------------------------------------------------
    {
      ...common, id: 'QM013', slug: 'water-hardness-calculator', fn: 'ecWaterHardness', sources: [USGS, CIAAW], cta: 'move', cta2: 'stay',
      name: 'Water Hardness Calculator', line: 'Convert hardness units and classify your water',
      title: 'Water Hardness Calculator: mg/L, gpg, °dH and °fH | LIVDAR',
      description: 'Convert water hardness between mg/L as CaCO3, grains per gallon, German, French and English degrees and mmol/L, or work it out from calcium and magnesium.',
      h1: 'Water hardness calculator',
      intro: 'Enter the hardness from your water report or test strip in any unit, or the calcium and magnesium levels in mg/L from a lab report. Water suppliers often publish the hardness of their area.',
      terms: { soft: 'Soft', moderate: 'Moderately hard', hard: 'Hard', veryHard: 'Very hard' },
      inputs: [
        f('mode', 'select', { label: 'I have', default: 'convert', options: opts([['convert', 'A hardness value'], ['ions', 'Calcium and magnesium in mg/L']]) }),
        f('value', 'number', { label: 'Hardness', default: 150, min: 0, max: 100000, ...show('mode', 'convert') }),
        f('unit', 'select', { label: 'Unit', default: 'mgL', options: opts([['mgL', 'mg/L or ppm as CaCO3'], ['gpg', 'grains per US gallon (gpg)'], ['dH', 'German degrees (°dH)'], ['fH', 'French degrees (°fH)'], ['eH', 'English (Clark) degrees (°e)'], ['mmol', 'mmol/L']]), ...show('mode', 'convert') }),
        f('calcium', 'number', { label: 'Calcium (Ca)', suffix: 'mg/L', default: 40, min: 0, max: 100000, ...show('mode', 'ions') }),
        f('magnesium', 'number', { label: 'Magnesium (Mg)', suffix: 'mg/L', default: 10, min: 0, max: 100000, ...show('mode', 'ions') }),
      ],
      output: {
        headline: q('mgL', 'Hardness as CaCO3'),
        stats: [term('cls', 'Class (USGS)'), q('gpg', 'Grains per gallon'), q('dH', 'German degrees'), q('fH', 'French degrees'), q('eH', 'English degrees'), q('mmol', 'Millimoles per litre')],
      },
      answer: 'Hardness is usually given as the equivalent amount of calcium carbonate. Water with 150 mg/L as CaCO3 is 150 / 17.12 = 8.76 grains per gallon, 8.40 °dH, 15 °fH or 1.50 mmol/L, and counts as hard (121 to 180 mg/L). From a lab report with 40 mg/L of calcium and 10 mg/L of magnesium: 2.497 x 40 + 4.118 x 10 = 141 mg/L.',
      method: [
        'One unit as mg/L CaCO3: 1 gpg = 17.118, 1 °dH = 17.848 (10 mg/L CaO), 1 °fH = 10, 1 °e = 14.254, 1 mmol/L = 100.086.',
        'From ions: hardness = 2.497 Ca + 4.118 Mg, the ratio of the molar mass of CaCO3 to that of Ca and Mg (IUPAC atomic weights). Classes: USGS.',
      ],
      limits: [
        'Total hardness only: it does not show alkalinity, iron or other minerals.',
        'Test strips give ranges, not exact values.',
      ],
      examples: [
        { id: 'mgl', title: '150 mg/L as CaCO3', input: { mode: 'convert', value: 150, unit: 'mgL' } },
        { id: 'gpg', title: '10 grains per gallon', input: { mode: 'convert', value: 10, unit: 'gpg' } },
        { id: 'ions', title: 'Calcium 40 mg/L and magnesium 10 mg/L', input: { mode: 'ions', calcium: 40, magnesium: 10 } },
      ],
      related: ['water-density-calculator', 'pool-salt-calculator', 'concentration-calculator'],
    },
    // ---- 14. Water potential -------------------------------------------------------------------
    {
      ...common, id: 'QM014', slug: 'water-potential-calculator', fn: 'ecWaterPotential', sources: [OS_BIO, OS_CHEM, NIST_R], cta: 'work', cta2: 'pulse',
      name: 'Water Potential Calculator', line: 'Solute potential and water potential from Ψs = -iCRT',
      title: 'Water Potential Calculator: Solute Potential Ψs | LIVDAR',
      description: 'Calculate solute potential with Ψs = -iCRT from the ionization constant, concentration and temperature, then water potential with the pressure potential.',
      h1: 'Water potential calculator',
      intro: 'Enter the ionization constant (1 for sugars, about 2 for NaCl), the molar concentration and the temperature. Add a pressure potential for turgor in a plant cell; it is 0 in an open beaker.',
      inputs: [
        f('ionization', 'number', { label: 'Ionization constant i', default: 1, min: 1, max: 10, step: 0.1 }),
        f('concentration', 'number', { label: 'Molar concentration C', suffix: 'mol/L', default: 0.1, min: 0, max: 20, step: 0.01 }),
        f('tempC', 'number', { label: 'Temperature', suffix: '°C', default: 22, min: -10, max: 100 }),
        f('pressure', 'number', { label: 'Pressure potential Ψp', suffix: 'bar', default: 0, min: -100, max: 100, step: 0.1 }),
      ],
      output: {
        headline: q('total', 'Water potential Ψ'),
        stats: [q('solute', 'Solute potential Ψs'), q('totalMPa', 'Water potential in MPa'), q('soluteKPa', 'Solute potential in kPa'), q('osmotic', 'Osmotic pressure'), q('kelvin', 'Temperature')],
      },
      answer: 'Solute potential Ψs = -iCRT with R = 0.0831 L·bar/(mol·K). A 0.1 M sucrose solution at 22 °C (295.15 K) has Ψs = -1 x 0.1 x 0.08314 x 295.15 = -2.45 bar. In an open beaker the pressure potential is 0, so the water potential is also -2.45 bar, or -0.245 MPa; water moves toward the more negative side.',
      method: [
        'Ψs = -i C R T, with R = 0.08314462618 L·bar/(mol·K) (CODATA) and T in kelvin (°C + 273.15).',
        'Water potential Ψ = Ψs + Ψp (OpenStax Biology 2e, 30.5); 1 bar = 100 kPa = 0.1 MPa; osmotic pressure Π = iCRT (OpenStax Chemistry 2e, 11.4).',
      ],
      limits: [
        'Ideal dilute solutions: at high concentrations ions pair up and the real effect is smaller.',
        'Matric potential in soil is not included.',
      ],
      examples: [
        { id: 'sucrose', title: '0.1 M sucrose at 22 °C', input: { ionization: 1, concentration: 0.1, tempC: 22, pressure: 0 } },
        { id: 'salt', title: '0.15 M NaCl at 37 °C', input: { ionization: 2, concentration: 0.15, tempC: 37, pressure: 0 } },
        { id: 'cell', title: 'Plant cell: 0.3 M at 20 °C with 4 bar turgor', input: { ionization: 1, concentration: 0.3, tempC: 20, pressure: 4 } },
      ],
      related: ['concentration-calculator', 'water-hardness-calculator', 'density-calculator'],
    },
    // ---- 15. Power analysis ------------------------------------------------------------------
    {
      ...common, id: 'QM015', slug: 'power-analysis-calculator', fn: 'ecPowerAnalysis', sources: [NIST_SS, GUENTHER], cta: 'work', cta2: 'pulse',
      name: 'Power Analysis Calculator', line: 'Sample size for a t test, or the power you have',
      title: 'Power Analysis Calculator: Sample Size for a t Test | LIVDAR',
      description: 'Find the sample size a t test needs for the effect size, significance level and power you choose, or the statistical power of a study with a given number per group.',
      h1: 'Power analysis calculator',
      intro: 'Enter the effect size d, the difference you want to detect divided by the standard deviation (0.2 small, 0.5 medium, 0.8 large by Cohen\'s convention), the significance level and the power.',
      inputs: [
        f('mode', 'select', { label: 'Find', default: 'n', options: opts([['n', 'Sample size for a power'], ['power', 'Power for a sample size']]) }),
        f('design', 'select', { label: 'Test', default: 'two', options: opts([['two', 'Two independent groups'], ['one', 'One sample or paired']]) }),
        f('tails', 'select', { label: 'Alternative', default: '2', options: opts([['2', 'Two sided'], ['1', 'One sided']]) }),
        f('alpha', 'number', { label: 'Significance level α', default: 0.05, min: 0.001, max: 0.5, step: 0.001 }),
        f('effect', 'number', { label: 'Effect size d', default: 0.5, min: 0.01, max: 5, step: 0.01 }),
        f('power', 'number', { label: 'Power (1 - β)', suffix: '%', default: 80, min: 50, max: 99.9, ...show('mode', 'n') }),
        f('n', 'integer', { label: 'Sample size per group', default: 64, min: 2, max: 10000000, ...show('mode', 'power') }),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [int('perGroup', 'Sample size per group'), int('total', 'Total sample size'), q('power', 'Power'), q('exact', 'Unrounded sample size'), q('zAlpha', 'z for α'), q('zBeta', 'z for the power')],
        table: { path: 'rows', columns: [{ path: 'n', label: 'Sample size per group', format: 'int' }, { path: 'total', label: 'Total sample size', format: 'int' }, { path: 'power', label: 'Power', format: 'qty' }] },
        chart: { label: 'Power against the sample size per group', path: 'curve', kind: 'line', x: { path: 'n', label: 'Sample size per group', format: 'int' }, y: { format: 'pct' }, series: [{ path: 'power', label: 'Power', format: 'pct' }], marks: [{ path: 'perGroup', label: 'n per group', format: 'int' }, { path: 'power', label: 'Power', format: 'pct', axis: 'y' }] },
      },
      answer: 'With the normal approximation, n per group = 2 (zα + zβ)² / d² plus Guenther\'s correction zα² / 4. To detect d = 0.5 with a two sided α of 0.05 (z = 1.960) and 80% power (z = 0.842): 2 x 2.802² / 0.25 = 62.8, plus 0.96, so 64 per group, 128 in all. A one sample or paired test needs 34.',
      method: [
        'n = k (z1-α/s + z1-β)² / d² + correction, with k = 2 per group for two samples and 1 for one sample or paired; s = 2 for two sided tests (NIST e-Handbook 7.2.2.2).',
        'Guenther (1981) correction for the t test: + z² / 4 for two samples, + z² / 2 for one sample. Power = Φ(d √((n - correction) / k) - z1-α/s).',
        'The table gives that power at sample sizes from a quarter of the answer to three times it, for the same effect size and significance level.',
        'The chart draws the same power at every whole sample size per group over that range (at most 121 of them, evenly spread), with the sample size per group and the power marked: the power asked for when finding a sample size, the power reached when finding the power.',
      ],
      limits: [
        'For t tests on roughly normal data; proportions, ANOVA and regression need their own formulas.',
        'The effect size is a judgement: use the smallest difference that matters, not the one you hope for.',
      ],
      examples: [
        { id: 'two', title: 'Two groups, d = 0.5, 80% power', input: { mode: 'n', design: 'two', tails: '2', alpha: 0.05, effect: 0.5, power: 80 } },
        { id: 'paired', title: 'Paired test, d = 0.5, 80% power', input: { mode: 'n', design: 'one', tails: '2', alpha: 0.05, effect: 0.5, power: 80 } },
        { id: 'power', title: 'Power with 30 per group for d = 0.5', input: { mode: 'power', design: 'two', tails: '2', alpha: 0.05, effect: 0.5, n: 30 } },
      ],
      related: ['sample-size-calculator', 't-test-calculator', 'percentage-calculator'],
    },
    // ---- 16. Wilks and DOTS ---------------------------------------------------------------------
    {
      ...SPORT, id: 'QM016', slug: 'wilks-calculator', fn: 'ecWilks', sources: [OPL_WILKS, OPL_DOTS],
      name: 'Wilks Calculator', line: 'Wilks and DOTS powerlifting scores',
      title: 'Wilks Calculator: Wilks and DOTS Powerlifting Score | LIVDAR',
      description: 'Calculate your Wilks score and DOTS score from body weight and the total lifted in kg or lb, to compare powerlifters of different weights, men and women.',
      h1: 'Wilks and DOTS calculator',
      intro: 'Enter your body weight and the total of your best squat, bench press and deadlift. The coefficient scales the total so lifters of different weights can be compared.',
      inputs: [
        f('sex', 'select', { label: 'Category', default: 'male', options: opts([['male', 'Men'], ['female', 'Women']]) }),
        f('unit', 'select', { label: 'Units', default: 'kg', options: opts([['kg', 'kilograms'], ['lb', 'pounds']]), presets: { kg: { bodyweight: 100, total: 600 }, lb: { bodyweight: 220, total: 1320 } } }),
        f('bodyweight', 'number', { label: 'Body weight', default: 100, min: 20, max: 700 }),
        f('total', 'number', { label: 'Total lifted (squat + bench + deadlift)', default: 600, min: 0, max: 5000 }),
      ],
      output: {
        headline: q('wilks', 'Wilks score'),
        stats: [q('dots', 'DOTS score'), q('wilksCoef', 'Wilks coefficient'), q('dotsCoef', 'DOTS coefficient'), q('ratio', 'Total as a multiple of body weight'), q('totalKg', 'Total in kg')],
      },
      answer: 'Score = total x 500 / a polynomial of body weight. A 100 kg man has a Wilks coefficient of 0.6086, so a 600 kg total scores 600 x 0.6086 = 365.2 Wilks; his DOTS coefficient is 0.6155, for 369.3 DOTS. A 60 kg woman lifting 500 kg scores 557.4 Wilks and 554.3 DOTS.',
      method: [
        'Wilks = total x 500 / (a + b x + c x² + d x³ + e x⁴ + f x⁵), x = body weight in kg, with the men\'s and women\'s coefficients of the original formula.',
        'DOTS = total x 500 / (a + b x + c x² + d x³ + e x⁴); body weight is held within each formula\'s range (OpenPowerlifting coefficients).',
      ],
      limits: [
        'Federations use different formulas (IPF uses GL points), and the 2020 Wilks update gives other numbers.',
        'Scores compare raw totals best when lifters use the same equipment.',
      ],
      examples: [
        { id: 'men', title: '100 kg man, 600 kg total', input: { sex: 'male', unit: 'kg', bodyweight: 100, total: 600 } },
        { id: 'women', title: '60 kg woman, 500 kg total', input: { sex: 'female', unit: 'kg', bodyweight: 60, total: 500 } },
        { id: 'lb', title: '181 lb lifter, 1,300 lb total', input: { sex: 'male', unit: 'lb', bodyweight: 181, total: 1300 } },
      ],
      related: ['power-to-weight-ratio-calculator', 'whip-calculator', 'triathlon-calculator'],
    },
    // ---- 17. WHIP ---------------------------------------------------------------------------------
    {
      ...SPORT, id: 'QM017', slug: 'whip-calculator', fn: 'ecWhip', sources: [MLB_WHIP],
      name: 'WHIP Calculator', line: 'Walks plus hits per inning pitched, with H/9, BB/9 and K/9',
      title: 'WHIP Calculator: Walks and Hits per Inning Pitched | LIVDAR',
      description: 'Calculate a pitcher\'s WHIP from walks, hits and innings pitched, plus hits, walks and strikeouts per nine innings and the strikeout to walk ratio.',
      h1: 'WHIP calculator',
      intro: 'Enter the walks and hits allowed and the innings pitched. A box score writes 180.1 for 180 and one third innings: enter 180 and 1 extra out.',
      inputs: [
        f('walks', 'integer', { label: 'Walks (BB)', default: 45, min: 0, max: 100000 }),
        f('hits', 'integer', { label: 'Hits allowed (H)', default: 160, min: 0, max: 100000 }),
        f('innings', 'integer', { label: 'Full innings pitched', default: 180, min: 0, max: 100000, crossCheck: true }),
        f('outs', 'select', { label: 'Extra outs', default: '1', options: opts([['0', '0 (.0)'], ['1', '1 (.1, one third)'], ['2', '2 (.2, two thirds)']]) }),
        f('strikeouts', 'integer', { label: 'Strikeouts (K)', default: 200, min: 0, max: 100000 }),
      ],
      output: {
        headline: q('whip', 'WHIP'),
        stats: [q('ip', 'Innings pitched'), q('h9', 'Hits per nine (H/9)'), q('bb9', 'Walks per nine (BB/9)'), q('k9', 'Strikeouts per nine (K/9)'), q('kbb', 'Strikeouts per walk (K/BB)'), int('baserunners', 'Walks plus hits')],
      },
      answer: 'WHIP = (walks + hits) / innings pitched. A pitcher who allowed 45 walks and 160 hits in 180 1/3 innings has (45 + 160) / 180.333 = 1.137 WHIP. Per nine innings that is 7.99 hits and 2.25 walks, and with 200 strikeouts, 9.98 K/9 and a 4.44 strikeout to walk ratio.',
      method: [
        'WHIP = (BB + H) / IP, with each out one third of an inning (MLB glossary).',
        'H/9 = 9 H / IP, BB/9 = 9 BB / IP, K/9 = 9 K / IP, K/BB = K / BB.',
      ],
      limits: [
        'Hit batters, errors and intentional walks are treated as in the official scoring: hit batters do not count.',
        'Over a few innings WHIP swings widely; compare full seasons.',
      ],
      examples: [
        { id: 'season', title: '45 BB and 160 H in 180 1/3 innings', input: { walks: 45, hits: 160, innings: 180, outs: '1', strikeouts: 200 } },
        { id: 'reliever', title: 'Reliever: 20 BB, 50 H in 65 2/3 innings', input: { walks: 20, hits: 50, innings: 65, outs: '2', strikeouts: 80 } },
        { id: 'game', title: 'One game: 2 BB, 5 H in 7 innings', input: { walks: 2, hits: 5, innings: 7, outs: '0', strikeouts: 9 } },
      ],
      related: ['batting-average-calculator', 'wilks-calculator', 'triathlon-calculator'],
    },
    // ---- 18. Triathlon ------------------------------------------------------------------------
    {
      ...SPORT, id: 'QM018', slug: 'triathlon-calculator', fn: 'ecTriathlon', sources: [TRI],
      name: 'Triathlon Calculator', line: 'Finish time from swim, bike and run paces',
      title: 'Triathlon Calculator: Finish Time from Your Paces | LIVDAR',
      description: 'Predict a triathlon finish time from your swim pace per 100 m, bike speed and run pace per km, with transitions, for sprint, Olympic, 70.3 and full distance races.',
      h1: 'Triathlon time calculator',
      intro: 'Choose a race distance or enter your own, then your expected swim pace, average bike speed, run pace and transition times.',
      inputs: [
        f('race', 'select', { label: 'Race', default: 'olympic', options: opts([['sprint', 'Sprint: 750 m, 20 km, 5 km'], ['olympic', 'Olympic: 1.5 km, 40 km, 10 km'], ['half', '70.3: 1.9 km, 90 km, 21.1 km'], ['full', 'Full: 3.8 km, 180 km, 42.2 km'], ['custom', 'My own distances']]), presets: { sprint: { swim: 750, bike: 20, run: 5 }, olympic: { swim: 1500, bike: 40, run: 10 }, half: { swim: 1931, bike: 90.123, run: 21.0975 }, full: { swim: 3862, bike: 180.246, run: 42.195 } } }),
        f('swim', 'number', { label: 'Swim distance', suffix: 'm', default: 1500, min: 100, max: 20000 }),
        f('bike', 'number', { label: 'Bike distance', suffix: 'km', default: 40, min: 1, max: 1000 }),
        f('run', 'number', { label: 'Run distance', suffix: 'km', default: 10, min: 1, max: 200 }),
        f('swimMin', 'number', { label: 'Swim pace per 100 m: minutes', default: 2, min: 0, max: 20 }),
        f('swimSec', 'number', { label: 'Swim pace per 100 m: seconds', default: 0, min: 0, max: 59 }),
        f('bikeSpeed', 'number', { label: 'Bike average speed', suffix: 'km/h', default: 30, min: 5, max: 80 }),
        f('runMin', 'number', { label: 'Run pace per km: minutes', default: 5, min: 0, max: 30 }),
        f('runSec', 'number', { label: 'Run pace per km: seconds', default: 30, min: 0, max: 59 }),
        f('t1', 'number', { label: 'Transition 1 (swim to bike)', suffix: 'min', default: 2, min: 0, max: 60 }),
        f('t2', 'number', { label: 'Transition 2 (bike to run)', suffix: 'min', default: 1, min: 0, max: 60 }),
      ],
      output: {
        headline: hm('total', 'Finish time'),
        stats: [hm('swim', 'Swim'), hm('bike', 'Bike'), hm('run', 'Run'), hm('transitions', 'Transitions'), hm('afterSwim', 'Out of T1'), hm('afterBike', 'Out of T2'), q('runSpeed', 'Run speed'), q('bikeShare', 'Share of the time on the bike')],
      },
      answer: 'Add the three legs and the transitions. In an Olympic race, 1,500 m at 2:00 per 100 m is 30 minutes, 40 km at 30 km/h is 80 minutes and 10 km at 5:30 per km is 55 minutes; with 2 minutes in T1 and 1 in T2 the finish time is 168 minutes, 2 h 48 min. The bike takes almost half of it.',
      method: [
        'Swim time = distance / 100 x pace per 100 m; bike time = distance / speed; run time = distance x pace per km.',
        'Finish = swim + T1 + bike + T2 + run; 70.3 and full distances are 1.2, 56 and 13.1 miles and 2.4, 112 and 26.2 miles.',
      ],
      limits: [
        'Real courses vary: currents, hills, heat and wind change the legs, and race day paces usually fall off late.',
        'Wetsuit and drafting rules depend on the race.',
        'Each leg is rounded to the minute on its own, so the legs can add up to a minute more or less than the total, which comes from the exact times.',
      ],
      examples: [
        { id: 'olympic', title: 'Olympic distance', input: { race: 'olympic', swim: 1500, bike: 40, run: 10, swimMin: 2, swimSec: 0, bikeSpeed: 30, runMin: 5, runSec: 30, t1: 2, t2: 1 } },
        { id: 'sprint', title: 'Sprint at an easy pace', input: { race: 'sprint', swim: 750, bike: 20, run: 5, swimMin: 2, swimSec: 30, bikeSpeed: 25, runMin: 6, runSec: 30, t1: 3, t2: 2 } },
        { id: 'half', title: '70.3 race', input: { race: 'half', swim: 1931, bike: 90.123, run: 21.0975, swimMin: 2, swimSec: 0, bikeSpeed: 32, runMin: 5, runSec: 15, t1: 5, t2: 3 } },
      ],
      related: ['pace-calculator', 'speed-distance-time-calculator', 'cycling-power-calculator'],
    },
  ];
}

export const ART = {
  'spindle-speed-calculator': ['setting the spindle speed of a mill', 'a clay milling machine spindle with an end mill above a metal block'],
  'thread-pitch-calculator': ['measuring a screw thread', 'a clay bolt and nut beside a thread pitch gauge'],
  'taper-calculator': ['turning a taper on a lathe', 'a clay lathe holding a cone shaped shaft and a protractor'],
  'true-position-calculator': ['checking the position of a hole', 'a clay machined plate with a drilled hole and crosshairs at its true position'],
  'rolling-offset-calculator': ['a pipe rolling offset', 'clay pipes joined with two 45 degree elbows climbing and turning sideways'],
  'roll-length-calculator': ['material wound on a roll', 'a clay roll of paper on a core with a loose end unrolled beside a ruler'],
  'vertical-curve-calculator': ['a road over a hill crest', 'a clay road rising over a smooth hill with survey stakes along it'],
  'turbo-size-calculator': ['choosing a turbocharger', 'a clay turbocharger with its snail shaped housing beside an engine block'],
  'power-to-weight-ratio-calculator': ['power and weight of a car', 'a clay sports car on a scale with a small engine beside it'],
  'wind-correction-angle-calculator': ['flying against a crosswind', 'a clay light aircraft angled into the wind with a wind sock and a compass rose'],
  'water-density-calculator': ['density of water', 'a clay beaker of water with a thermometer and a hydrometer floating in it'],
  'water-viscosity-calculator': ['how easily water flows', 'clay beakers pouring water at different speeds beside a thermometer'],
  'water-hardness-calculator': ['testing hard water', 'a clay tap with a glass of water and a test strip, limescale on a kettle'],
  'water-potential-calculator': ['water moving into a plant cell', 'a clay plant cell beside a beaker with arrows showing water flowing in'],
  'power-analysis-calculator': ['planning a study size', 'two clay groups of small figures with bell curves above them'],
  'wilks-calculator': ['a powerlifting meet', 'a clay loaded barbell on a platform beside a scoreboard'],
  'whip-calculator': ['a baseball pitcher', 'a clay pitcher on the mound with a baseball and a glove'],
  'triathlon-calculator': ['a triathlon race', 'a clay swimmer, a road bike and running shoes in a row'],
};
