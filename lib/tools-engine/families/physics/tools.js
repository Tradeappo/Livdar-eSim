// Family physics: tool definitions (owned by its builder).
//
// Everyday physics and electrics: potential energy, free fall, average
// velocity, acceleration, voltage drop, resistor colour codes, mixing ratios,
// pool salt and aquarium volume. Ids use the PH prefix. HOLD until the owner
// approves them. No research figures here (this repository is public).

import { schemaField as f } from '../../core.js';
import { PH_PE_MAX, PH_FALL_MAX, PH_AV_MAX, PH_ACC_MAX, PH_VD_MAX, PH_AWG, PH_MIX_MAX, PH_SALT_MAX, PH_AQ_MAX } from './engines.js';

const NIST = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };
const NASA_PLANETS = { name: 'NASA Goddard Space Flight Center: Planetary Fact Sheet (metric)', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/' };
const NBS_COPPER = { name: 'NBS Handbook 100: Copper Wire Tables (annealed copper standard, AWG diameters)', url: 'https://nvlpubs.nist.gov/nistpubs/Legacy/hb/nbshandbook100.pdf' };
const W3C_COLOUR = { name: 'W3C: CSS Color Module Level 4, named colours (the band colours in the drawing)', url: 'https://www.w3.org/TR/css-color-4/#named-colors' };
const IEC_STORE = { name: 'IEC webstore: IEC 60028 (copper resistance standard), IEC 60889 (aluminium wire), IEC 60062 (colour code) and IEC 60063 (preferred number series)', url: 'https://webstore.iec.ch/' };

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const common = { status: 'HOLD', researchDecision: 'RECONCILIATION_2026_12_19_VALIDATED', riskClass: 'low', batch: 25, engineId: 'EVERYDAY', category: 'everyday', family: 'physics', cta: 'work', cta2: 'areas' };
const q = (path, label) => ({ path, format: 'qty', label });
const t = (path, label) => ({ path, format: 'text', label });

const BODIES = opts([['earth', 'Earth (standard gravity)'], ['moon', 'Moon'], ['mercury', 'Mercury'], ['venus', 'Venus'], ['mars', 'Mars'], ['jupiter', 'Jupiter'], ['saturn', 'Saturn'], ['uranus', 'Uranus'], ['neptune', 'Neptune'], ['pluto', 'Pluto']]);
const SPEEDS = opts([['kmh', 'km/h'], ['mph', 'mph'], ['ms', 'm/s'], ['fts', 'ft/s'], ['kn', 'knots']]);
const DIGITS = opts([['black', 'Black (0)'], ['brown', 'Brown (1)'], ['red', 'Red (2)'], ['orange', 'Orange (3)'], ['yellow', 'Yellow (4)'], ['green', 'Green (5)'], ['blue', 'Blue (6)'], ['violet', 'Violet (7)'], ['grey', 'Grey (8)'], ['white', 'White (9)']]);
const AWG_OPTIONS = opts(Object.keys(PH_AWG).map((k) => [k, `${k} AWG`]));
const LEG_KEYS = Array.from({ length: PH_AV_MAX.legs }, (_, i) => `l${i + 1}`);

export function TOOLS() {
  return [
    // ---- 1. Potential energy ------------------------------------------------------
    {
      ...common, id: 'PH001', slug: 'potential-energy-calculator', fn: 'phPotentialEnergy',
      sourceIds: ['nistUnits'], sources: [NIST, NASA_PLANETS],
      name: 'Potential Energy Calculator', line: 'PE = mgh and spring energy 1/2 kx²',
      title: 'Potential Energy Calculator: PE = mgh and 1/2 kx² | LIVDAR',
      description: 'Gravitational potential energy E = mgh solved for energy, mass, height or g, on Earth or another planet, and the elastic energy of a spring, 1/2 kx².',
      h1: 'Potential energy calculator (mgh and springs)',
      intro: 'Pick gravity or a spring, then what to find, and enter the values it needs. The table shows the same lift on other planets, or the spring at other stretches.',
      inputs: [
        f('mode', 'select', { label: 'Kind of energy', default: 'gravity', options: opts([['gravity', 'Gravitational (mass lifted to a height)'], ['elastic', 'Elastic (spring stretched or compressed)']]) }),
        f('find', 'select', { label: 'Find (gravitational)', default: 'energy', options: opts([['energy', 'Potential energy'], ['mass', 'Mass'], ['height', 'Height'], ['gravity', 'Gravity g']]) }),
        f('energy', 'number', { label: 'Energy', default: 490, exclusiveMin: 0, max: PH_PE_MAX.energy }),
        f('eUnit', 'select', {
          label: 'Energy unit', default: 'j', options: opts([['j', 'joules (J)'], ['kj', 'kilojoules (kJ)'], ['wh', 'watt-hours (Wh)'], ['kcal', 'kilocalories (kcal)'], ['ftlbf', 'foot-pounds (ft lbf)']]),
          presets: { j: { energy: 490 }, kj: { energy: 0.49 }, wh: { energy: 0.136 }, kcal: { energy: 0.117 }, ftlbf: { energy: 362 } },
        }),
        f('mass', 'number', { label: 'Mass', default: 10, exclusiveMin: 0, max: PH_PE_MAX.mass }),
        f('mUnit', 'select', { label: 'Mass unit', default: 'kg', options: opts([['kg', 'kilograms (kg)'], ['g', 'grams (g)'], ['lb', 'pounds (lb)']]), presets: { kg: { mass: 10 }, g: { mass: 500 }, lb: { mass: 22 } } }),
        f('height', 'number', { label: 'Height', default: 5, exclusiveMin: 0, max: PH_PE_MAX.height }),
        f('hUnit', 'select', { label: 'Height unit', default: 'm', options: opts([['m', 'metres (m)'], ['cm', 'centimetres (cm)'], ['ft', 'feet (ft)'], ['in', 'inches (in)']]), presets: { m: { height: 5 }, cm: { height: 150 }, ft: { height: 16 }, in: { height: 60 } } }),
        f('body', 'select', { label: 'Where', default: 'earth', options: BODIES }),
        f('findSpring', 'select', { label: 'Find (spring)', default: 'energy', options: opts([['energy', 'Elastic energy'], ['k', 'Spring constant k'], ['x', 'Stretch or compression x']]) }),
        f('k', 'number', { label: 'Spring constant k', default: 200, exclusiveMin: 0, max: PH_PE_MAX.k }),
        f('kUnit', 'select', { label: 'Spring constant unit', default: 'nm', options: opts([['nm', 'newtons per metre (N/m)'], ['nmm', 'newtons per millimetre (N/mm)'], ['lbfin', 'pounds force per inch (lbf/in)']]), presets: { nm: { k: 200 }, nmm: { k: 0.2 }, lbfin: { k: 1.14 } } }),
        f('x', 'number', { label: 'Stretch or compression x', default: 10, exclusiveMin: 0, max: PH_PE_MAX.x }),
        f('xUnit', 'select', { label: 'Stretch unit', default: 'cm', options: opts([['cm', 'centimetres (cm)'], ['mm', 'millimetres (mm)'], ['m', 'metres (m)'], ['in', 'inches (in)']]), presets: { cm: { x: 10 }, mm: { x: 100 }, m: { x: 0.1 }, in: { x: 4 } } }),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [
          q('joules', 'Energy'), q('kcal', 'Energy in kcal'), q('ftlbf', 'Energy in ft lbf'), q('kwh', 'Energy in kWh'),
          q('kg', 'Mass'), q('metres', 'Height'), q('feet', 'Height in feet'), q('g', 'Gravity g'),
          q('speed', 'Speed after falling that height'), q('speedKmh', 'Same speed in km/h'),
          q('springForce', 'Spring force at that stretch'), q('kNm', 'Spring constant'), q('stretchM', 'Stretch in metres'),
        ],
        table: { path: 'rows', columns: [{ path: 'label', label: 'Case', format: 'text' }, { path: 'input', label: 'Gravity or stretch', format: 'qty' }, { path: 'energy', label: 'Potential energy', format: 'qty' }] },
      },
      answer: 'Gravitational potential energy is mass x g x height. Lifting 10 kg by 5 m on Earth stores 10 x 9.80665 x 5 = 490.3 J; the same lift on the Moon (g = 1.6 m/s²) stores 80 J. A spring with k = 200 N/m stretched by 10 cm stores 1/2 x 200 x 0.1² = 1 J, and twice the stretch stores four times as much.',
      method: [
        'Gravitational: E = m x g x h, with m in kilograms, h in metres and g in m/s², gives joules. Solved the other ways: m = E / (g h), h = E / (m g) and g = E / (m h).',
        'g on Earth is the standard gravity 9.80665 m/s² (exact by definition). Other bodies use the surface gravity of the NASA Planetary Fact Sheet: Moon 1.6, Mercury 3.7, Venus 8.9, Mars 3.7, Jupiter 23.1, Saturn 9.0, Uranus 8.7, Neptune 11.0 and Pluto 0.6 m/s².',
        'Elastic: E = 1/2 x k x x², so k = 2E / x² and x = √(2E / k). The force at that stretch is F = k x (Hooke\'s law).',
        'Speed after falling the height (no air): v = √(2 g h). Units (NIST SP 811): 1 lb = 0.45359237 kg, 1 ft = 0.3048 m, 1 in = 0.0254 m, 1 ft lbf = 1.3558179 J, 1 lbf/in = 175.12685 N/m, 1 Wh = 3,600 J, 1 kcal = 4,184 J.',
      ],
      limits: [
        'Potential energy is measured from the height you choose as zero, so only differences in height matter. g is treated as constant, which holds for heights small next to the size of the planet.',
        'Real springs follow Hooke\'s law only within their elastic range; beyond it they bend for good and store less than the formula says. Friction and losses when the energy is released are not counted.',
      ],
      examples: [
        { id: 'lift-10kg', title: '10 kg lifted 5 m on Earth', input: { mode: 'gravity', find: 'energy', mass: 10, mUnit: 'kg', height: 5, hUnit: 'm', body: 'earth', eUnit: 'j' } },
        { id: 'height-for-1kj', title: 'How high must 70 kg climb to gain 1 kJ?', input: { mode: 'gravity', find: 'height', energy: 1, eUnit: 'kj', mass: 70, mUnit: 'kg', hUnit: 'm', body: 'earth' } },
        { id: 'spring', title: 'Spring of 200 N/m stretched 10 cm', input: { mode: 'elastic', findSpring: 'energy', k: 200, kUnit: 'nm', x: 10, xUnit: 'cm', eUnit: 'j' } },
      ],
      related: ['kinetic-energy-calculator', 'force-calculator', 'energy-converter', 'free-fall-calculator'],
    },
    // ---- 2. Free fall ---------------------------------------------------------------
    {
      ...common, id: 'PH002', slug: 'free-fall-calculator', fn: 'phFreeFall',
      sourceIds: ['nistUnits'], sources: [NIST, NASA_PLANETS],
      name: 'Free Fall Calculator', line: 'Fall time, impact speed and distance',
      title: 'Free Fall Calculator: Time, Impact Speed, Distance | LIVDAR',
      description: 'How long a fall takes and how fast it ends, from a height or a time, in metres or feet, on Earth or another planet, with distance and speed for each second.',
      h1: 'Free fall calculator',
      intro: 'Enter a height to get the fall time and impact speed, or a time to get the distance fallen. The calculation ignores air resistance, so it is the upper limit for a real fall.',
      inputs: [
        f('given', 'select', { label: 'I know the', default: 'height', options: opts([['height', 'Height of the fall'], ['time', 'Time of the fall']]) }),
        f('height', 'number', { label: 'Height', default: 20, exclusiveMin: 0, max: PH_FALL_MAX.height }),
        f('time', 'number', { label: 'Time', suffix: 's', default: 3, exclusiveMin: 0, max: PH_FALL_MAX.time }),
        f('units', 'select', { label: 'Units', default: 'metric', options: opts([['metric', 'Metric (m, m/s, km/h)'], ['us', 'US (ft, ft/s, mph)']]), presets: { metric: { height: 20 }, us: { height: 65 } } }),
        f('body', 'select', { label: 'Where', default: 'earth', options: BODIES }),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [q('time', 'Fall time'), q('distance', 'Distance fallen'), q('speed', 'Impact speed'), q('speedRoad', 'Impact speed (road units)'), q('average', 'Average speed'), q('g', 'Gravity used')],
        table: { path: 'rows', columns: [{ path: 't', label: 'Time', format: 'qty' }, { path: 'fallen', label: 'Distance fallen', format: 'qty' }, { path: 'speed', label: 'Speed', format: 'qty' }, { path: 'speedRoad', label: 'Speed (road units)', format: 'qty' }] },
      },
      answer: 'Without air resistance, a fall from 20 m on Earth takes √(2 x 20 / 9.80665) = 2.02 s and ends at 9.80665 x 2.02 = 19.8 m/s, or 71.3 km/h. After 1 s an object has fallen 4.9 m, after 2 s 19.6 m and after 3 s 44.1 m: the distance grows with the square of the time.',
      method: [
        'From a height h: time t = √(2h / g) and impact speed v = g x t = √(2 g h).',
        'From a time t: distance h = 1/2 x g x t² and speed v = g x t. The average speed is h / t, half the final speed.',
        'g on Earth is the standard gravity 9.80665 m/s² (exact); other bodies use the NASA Planetary Fact Sheet surface gravity. Units: 1 ft = 0.3048 m, 1 mph = 0.44704 m/s, 1 km/h = 1/3.6 m/s (NIST SP 811).',
      ],
      limits: [
        'Air resistance is ignored. A small dense object is close to these figures for the first second or two; light, flat or large objects, and any long fall, end much slower because drag limits the speed.',
        'The object starts from rest and gravity is taken as constant. This is a physics estimate, not a safety assessment of a fall.',
      ],
      examples: [
        { id: 'twenty-metres', title: 'A stone dropped from 20 m', input: { given: 'height', height: 20, units: 'metric', body: 'earth' } },
        { id: 'three-seconds', title: 'Distance fallen in 3 seconds', input: { given: 'time', time: 3, units: 'metric', body: 'earth' } },
        { id: 'moon-65ft', title: 'A drop of 65 ft on the Moon', input: { given: 'height', height: 65, units: 'us', body: 'moon' } },
      ],
      related: ['potential-energy-calculator', 'kinetic-energy-calculator', 'acceleration-calculator', 'speed-distance-time-calculator'],
    },
    // ---- 3. Average velocity ------------------------------------------------------------
    {
      ...common, id: 'PH003', slug: 'average-velocity-calculator', fn: 'phAverageVelocity',
      sourceIds: ['nistUnits'], sources: [NIST],
      name: 'Average Velocity Calculator', line: 'Average speed of a trip, a motion or several legs',
      title: 'Average Velocity Calculator: Trips, Legs and (u + v) / 2 | LIVDAR',
      description: 'Average velocity from displacement and time, from a start and end speed under constant acceleration, or over several legs weighted by time, in km/h, mph or m/s.',
      h1: 'Average velocity calculator',
      intro: 'Choose how you know the motion. For a trip in several legs, enter each leg\'s distance and time: the average is the total distance over the total time, not the mean of the leg speeds.',
      inputs: [
        f('mode', 'select', { label: 'Work it out from', default: 'displacement', options: opts([['displacement', 'Displacement (distance) and time'], ['accel', 'Start and end velocity (constant acceleration)'], ['legs', 'Several legs of a trip']]) }),
        f('distance', 'number', { label: 'Displacement (distance)', default: 150, min: -PH_AV_MAX.distance, max: PH_AV_MAX.distance, hint: 'A negative value means a displacement backwards.' }),
        f('dUnit', 'select', {
          label: 'Distance unit', default: 'km', options: opts([['km', 'kilometres (km)'], ['mi', 'miles (mi)'], ['m', 'metres (m)'], ['ft', 'feet (ft)']]),
          presets: {
            km: { distance: 150, time: 2, tUnit: 'h', legs: [{ label: 'l1', distance: 120, time: 1.5 }, { label: 'l2', distance: 30, time: 0.5 }] },
            mi: { distance: 93, time: 2, tUnit: 'h', legs: [{ label: 'l1', distance: 75, time: 1.5 }, { label: 'l2', distance: 18, time: 0.5 }] },
            m: { distance: 400, time: 50, tUnit: 's', legs: [{ label: 'l1', distance: 200, time: 20 }, { label: 'l2', distance: 200, time: 30 }] },
            ft: { distance: 1300, time: 50, tUnit: 's', legs: [{ label: 'l1', distance: 650, time: 20 }, { label: 'l2', distance: 650, time: 30 }] },
          },
        }),
        f('time', 'number', { label: 'Time', default: 2, exclusiveMin: 0, max: PH_AV_MAX.time }),
        f('tUnit', 'select', { label: 'Time unit', default: 'h', options: opts([['h', 'hours (h)'], ['min', 'minutes (min)'], ['s', 'seconds (s)']]) }),
        f('u', 'number', { label: 'Start velocity u', default: 0, min: -PH_AV_MAX.speed, max: PH_AV_MAX.speed }),
        f('v', 'number', { label: 'End velocity v', default: 100, min: -PH_AV_MAX.speed, max: PH_AV_MAX.speed }),
        f('vUnit', 'select', { label: 'Speed unit', default: 'kmh', options: SPEEDS, presets: { kmh: { u: 0, v: 100 }, mph: { u: 0, v: 60 }, ms: { u: 0, v: 27.8 }, fts: { u: 0, v: 90 }, kn: { u: 0, v: 54 } } }),
        f('legs', 'list', {
          label: 'Legs of the trip (distance and time in the units above)', minItems: 1, maxItems: PH_AV_MAX.legs,
          default: [{ label: 'l1', distance: 120, time: 1.5 }, { label: 'l2', distance: 30, time: 0.5 }],
          item: [
            f('label', 'select', { label: 'Leg', options: opts(LEG_KEYS.map((k, i) => [k, `Leg ${i + 1}`])) }),
            f('distance', 'number', { label: 'Distance', min: -PH_AV_MAX.distance, max: PH_AV_MAX.distance }),
            f('time', 'number', { label: 'Time', exclusiveMin: 0, max: PH_AV_MAX.time }),
          ],
        }),
      ],
      output: {
        headline: q('result', 'Average velocity'),
        stats: [q('ms', 'In m/s'), q('kmh', 'In km/h'), q('mph', 'In mph'), q('distance', 'Total displacement'), q('time', 'Total time'), q('mean', 'Plain mean of the leg speeds (not the average)'), q('accel', 'Acceleration')],
        table: { path: 'rows', columns: [{ path: 'label', label: 'Part', format: 'text' }, { path: 'distance', label: 'Distance', format: 'qty' }, { path: 'time', label: 'Time', format: 'qty' }, { path: 'speed', label: 'Velocity', format: 'qty' }, { path: 'share', label: 'Share of the time', format: 'pct' }] },
      },
      answer: 'Average velocity is the total displacement divided by the total time. A trip of 120 km in 1.5 h and then 30 km in 0.5 h covers 150 km in 2 h, so it averages 150 / 2 = 75 km/h, not the 70 km/h you get by averaging the two leg speeds of 80 and 60 km/h. Speeding up evenly from 0 to 100 km/h averages (0 + 100) / 2 = 50 km/h.',
      method: [
        'Displacement and time: v_avg = d / t. Displacement has a direction, so a negative value gives a negative velocity.',
        'Start and end velocity under constant acceleration: v_avg = (u + v) / 2. The distance covered is v_avg x t and the acceleration (v - u) / t.',
        'Several legs: v_avg = (d1 + d2 + ...) / (t1 + t2 + ...). This weights each leg by its time; the plain mean of the leg speeds is shown only to compare.',
        'Units (exact, NIST SP 811): 1 km/h = 1/3.6 m/s, 1 mph = 0.44704 m/s, 1 knot = 1,852/3,600 m/s, 1 ft = 0.3048 m, 1 mile = 1,609.344 m.',
      ],
      limits: [
        'The (u + v) / 2 shortcut holds only for constant acceleration; for any other motion use the distance and the time.',
        'For a trip with a change of direction, displacement (start to finish in a straight line) is smaller than the distance travelled: enter the distance travelled to get the average speed instead.',
      ],
      examples: [
        { id: 'trip', title: '150 km in 2 hours', input: { mode: 'displacement', distance: 150, dUnit: 'km', time: 2, tUnit: 'h', vUnit: 'kmh' } },
        { id: 'two-legs', title: 'Two legs: 120 km in 1.5 h, then 30 km in 0.5 h', input: { mode: 'legs', dUnit: 'km', tUnit: 'h', vUnit: 'kmh', legs: [{ label: 'l1', distance: 120, time: 1.5 }, { label: 'l2', distance: 30, time: 0.5 }] } },
        { id: 'zero-to-60', title: '0 to 60 mph in 8 seconds', input: { mode: 'accel', u: 0, v: 60, vUnit: 'mph', time: 8, tUnit: 's', dUnit: 'ft' } },
      ],
      related: ['speed-distance-time-calculator', 'acceleration-calculator', 'pace-calculator', 'kph-to-mph'],
    },
    // ---- 4. Acceleration ------------------------------------------------------------------
    {
      ...common, id: 'PH004', slug: 'acceleration-calculator', fn: 'phAcceleration',
      sourceIds: ['nistUnits'], sources: [NIST],
      name: 'Acceleration Calculator', line: 'a = (v - u) / t, from distance, or a 0 to 60 time',
      title: 'Acceleration Calculator: a = (v - u) / t and 0 to 60 | LIVDAR',
      description: 'Acceleration from a change of speed and time, from distance and time, or from a 0 to 60 mph or 0 to 100 km/h time, in m/s², ft/s² and g-force.',
      h1: 'Acceleration calculator',
      intro: 'Pick what you know. For a car, enter its 0 to 100 km/h or 0 to 60 mph time to get the average acceleration in g and the equivalent time for the other benchmark.',
      inputs: [
        f('mode', 'select', { label: 'Work it out from', default: 'velocity', options: opts([['velocity', 'Start speed, end speed and time'], ['distance', 'Distance, time and start speed'], ['sprint', 'A 0 to 100 km/h or 0 to 60 mph time']]) }),
        f('u', 'number', { label: 'Start speed u', default: 0, min: 0, max: PH_ACC_MAX.speed }),
        f('v', 'number', { label: 'End speed v', default: 100, min: 0, max: PH_ACC_MAX.speed }),
        f('vUnit', 'select', { label: 'Speed unit', default: 'kmh', options: SPEEDS, presets: { kmh: { u: 0, v: 100 }, mph: { u: 0, v: 60 }, ms: { u: 0, v: 27.8 }, fts: { u: 0, v: 90 }, kn: { u: 0, v: 54 } } }),
        f('time', 'number', { label: 'Time', suffix: 's', default: 6.5, exclusiveMin: 0, max: PH_ACC_MAX.time }),
        f('distance', 'number', { label: 'Distance covered', default: 100, exclusiveMin: 0, max: PH_ACC_MAX.distance }),
        f('dUnit', 'select', { label: 'Distance unit', default: 'm', options: opts([['m', 'metres (m)'], ['ft', 'feet (ft)']]), presets: { m: { distance: 100 }, ft: { distance: 330 } } }),
        f('bench', 'select', { label: 'Benchmark (0 to ... time)', default: 'kmh100', options: opts([['kmh100', '0 to 100 km/h'], ['mph60', '0 to 60 mph']]) }),
      ],
      output: {
        headline: q('result', 'Average acceleration'),
        stats: [q('g', 'In g (standard gravity)'), q('fts2', 'In ft/s²'), q('kmhs', 'Speed gained per second (km/h)'), q('mphs', 'Speed gained per second (mph)'), q('final', 'End speed'), q('distance', 'Distance covered'), q('time', 'Time'), t('otherLabel', 'Other benchmark'), q('otherTime', 'Time for the other benchmark at the same acceleration')],
        table: { path: 'rows', columns: [{ path: 't', label: 'Time', format: 'qty' }, { path: 'speed', label: 'Speed', format: 'qty' }, { path: 'distance', label: 'Distance covered', format: 'qty' }] },
      },
      answer: 'Acceleration is the change in speed divided by the time. A car that goes from 0 to 100 km/h (27.78 m/s) in 6.5 s averages 27.78 / 6.5 = 4.27 m/s², or 0.44 g, and covers about 90 m on the way. At the same acceleration it would reach 60 mph (26.82 m/s) in 6.28 s.',
      method: [
        'From speeds: a = (v - u) / t, with speeds in m/s and time in seconds, gives m/s². A negative result means slowing down.',
        'From distance: d = u t + 1/2 a t², so a = 2 (d - u t) / t², and the end speed is v = u + a t.',
        'A 0 to 100 km/h time t gives a = 27.78 / t; a 0 to 60 mph time gives a = 26.8224 / t. The other benchmark takes its speed / a seconds.',
        'g-force = a / 9.80665 m/s² (standard gravity, exact). Units (exact, NIST SP 811): 1 km/h = 1/3.6 m/s, 1 mph = 0.44704 m/s, 1 ft = 0.3048 m.',
      ],
      limits: [
        'The result is the average over the time. Real cars accelerate harder at low speed and less near the top of the range, so the peak g is higher and the table is a straight line approximation.',
        'From distance and time, a negative end speed means the object would have stopped and turned back: check the inputs. Published 0 to 60 mph times often leave out the first foot of rollout, so they are not exactly comparable with 0 to 100 km/h times.',
      ],
      examples: [
        { id: 'car-0-100', title: 'A car doing 0 to 100 km/h in 6.5 s', input: { mode: 'sprint', bench: 'kmh100', time: 6.5, vUnit: 'kmh', dUnit: 'm' } },
        { id: 'braking', title: 'Braking from 60 mph to 0 in 3 s', input: { mode: 'velocity', u: 60, v: 0, vUnit: 'mph', time: 3, dUnit: 'ft' } },
        { id: 'sprint-100m', title: '100 m from a standing start in 10 s', input: { mode: 'distance', u: 0, distance: 100, dUnit: 'm', time: 10, vUnit: 'ms' } },
      ],
      related: ['force-calculator', 'average-velocity-calculator', 'kinetic-energy-calculator', 'speed-distance-time-calculator', 'zero-to-sixty-calculator'],
    },
    // ---- 5. Voltage drop ----------------------------------------------------------------------
    {
      ...common, id: 'PH005', slug: 'voltage-drop-calculator', fn: 'phVoltageDrop',
      sourceIds: ['nistUnits'], sources: [NBS_COPPER, IEC_STORE, NIST],
      name: 'Voltage Drop Calculator', line: 'Volts and percent lost in a cable run',
      title: 'Voltage Drop Calculator: Copper or Aluminium, mm² or AWG | LIVDAR',
      description: 'Estimate the voltage drop of a cable run: single or three phase, copper or aluminium, mm² or AWG, with the drop in volts and percent, power lost and end voltage.',
      h1: 'Voltage drop calculator',
      intro: 'Enter the conductor, the one way length of the run, the current and the supply voltage. The table compares the same run with other standard sizes. This is an estimate, not a cable sizing design.',
      inputs: [
        f('phase', 'select', { label: 'Circuit', default: 'single', options: opts([['single', 'Single phase AC or DC (out and back)'], ['three', 'Three phase AC (line to line voltage)']]) }),
        f('material', 'select', { label: 'Conductor', default: 'cu', options: opts([['cu', 'Copper'], ['al', 'Aluminium']]) }),
        f('sizeUnit', 'select', {
          label: 'Conductor size in', default: 'mm2', options: opts([['mm2', 'square millimetres (mm²)'], ['awg', 'American Wire Gauge (AWG)']]),
          presets: { mm2: { voltage: 230, current: 16, length: 30, lUnit: 'm' }, awg: { voltage: 120, current: 15, length: 100, lUnit: 'ft' } },
        }),
        f('size', 'number', { label: 'Cross section (mm²)', default: 2.5, exclusiveMin: 0, max: PH_VD_MAX.size }),
        f('awg', 'select', { label: 'Gauge (AWG)', default: '12', options: AWG_OPTIONS }),
        f('length', 'number', { label: 'Length of the run, one way', default: 30, exclusiveMin: 0, max: PH_VD_MAX.length }),
        f('lUnit', 'select', { label: 'Length unit', default: 'm', options: opts([['m', 'metres (m)'], ['ft', 'feet (ft)']]), presets: { m: { length: 30 }, ft: { length: 100 } } }),
        f('current', 'number', { label: 'Current', suffix: 'A', default: 16, exclusiveMin: 0, max: PH_VD_MAX.current }),
        f('voltage', 'number', { label: 'Supply voltage', suffix: 'V', default: 230, exclusiveMin: 0, max: PH_VD_MAX.voltage }),
        f('temp', 'number', { label: 'Conductor temperature', suffix: '°C', default: 20, min: PH_VD_MAX.tempMin, max: PH_VD_MAX.tempMax, advanced: true, hint: 'Resistance rises about 0.4% per °C; 20 °C is the reference.' }),
      ],
      output: {
        headline: { path: 'result', format: 'pct', label: 'Voltage drop' },
        stats: [q('drop', 'Drop in volts'), q('end', 'Voltage at the far end'), q('loss', 'Power lost in the cable'), t('sizeText', 'Conductor'), q('area', 'Cross section'), q('ohmKm', 'Resistance per km of conductor'), q('circuitOhm', 'Resistance of the circuit path')],
        table: { path: 'rows', columns: [{ path: 'size', label: 'Size', format: 'text' }, { path: 'area', label: 'Area (mm²)', format: 'num2' }, { path: 'ohmKm', label: 'Ω per km', format: 'num3' }, { path: 'drop', label: 'Drop', format: 'qty' }, { path: 'pct', label: 'Drop (%)', format: 'pct' }, { path: 'end', label: 'End voltage', format: 'qty' }] },
      },
      answer: 'A 30 m run of 2.5 mm² copper carrying 16 A on a 230 V single phase circuit drops 2 x 30 x 16 x (0.017241 / 2.5) = 6.62 V, which is 2.88% of the supply, leaving 223.4 V at the far end and turning 106 W into heat in the cable. In 4 mm² the same run drops 4.14 V (1.80%).',
      method: [
        'Resistance per metre of conductor R = ρ / A, with ρ the resistivity in ohm mm²/m and A the cross section in mm².',
        'Single phase (and DC): drop = 2 x L x I x R, for the current going out and coming back. Three phase, balanced load: drop = √3 x L x I x R, line to line. L is the one way length.',
        'Resistivity at 20 °C: annealed copper 1/58 = 0.017241 ohm mm²/m (International Annealed Copper Standard, IEC 60028 and NBS Handbook 100); aluminium 0.028264 ohm mm²/m (IEC 60889). At another temperature ρ = ρ20 x (1 + α (T - 20)), with α = 0.00393 per °C for copper and 0.00403 for aluminium.',
        'AWG area: diameter d = 0.127 mm x 92^((36 - n) / 39), with 1/0 as n = 0, 2/0 as -1 and so on; area = π/4 x d². Drop % = drop / supply voltage x 100; power lost = 2 I² L R single phase or 3 I² L R three phase.',
      ],
      limits: [
        'An estimate, not a cable sizing design: it does not check current carrying capacity, installation method, grouping, protective devices, fault loop impedance or short circuit ratings. Local wiring rules and a qualified electrician decide the cable, and no claim of compliance with any code or standard is made.',
        'Resistance only, at the conductor temperature you enter (20 °C by default): a cable under load runs warmer and its resistance is higher. For large conductors on AC the reactance and the power factor add to the drop, and the maximum resistances that cable standards give for stranded conductors are slightly higher than the solid values used here.',
      ],
      examples: [
        { id: 'uk-eu-radial', title: '2.5 mm² copper, 30 m, 16 A at 230 V', input: { phase: 'single', material: 'cu', sizeUnit: 'mm2', size: 2.5, length: 30, lUnit: 'm', current: 16, voltage: 230 } },
        { id: 'us-branch', title: '12 AWG copper, 100 ft, 15 A at 120 V', input: { phase: 'single', material: 'cu', sizeUnit: 'awg', awg: '12', length: 100, lUnit: 'ft', current: 15, voltage: 120 } },
        { id: 'three-phase-al', title: '16 mm² aluminium, 80 m, 40 A, three phase 400 V', input: { phase: 'three', material: 'al', sizeUnit: 'mm2', size: 16, length: 80, lUnit: 'm', current: 40, voltage: 400 } },
      ],
      related: ['ohms-law-calculator', 'watt-hour-calculator', 'electricity-cost-calculator', 'resistor-color-code-calculator'],
    },
    // ---- 6. Resistor colour code -------------------------------------------------------------
    {
      ...common, id: 'PH006', slug: 'resistor-color-code-calculator', fn: 'phResistorColor',
      sourceIds: ['w3cCssColor4'], sources: [IEC_STORE, W3C_COLOUR],
      name: 'Resistor Color Code Calculator', line: '4, 5 and 6 band colour codes both ways',
      title: 'Resistor Color Code Calculator: 4, 5 and 6 Bands | LIVDAR',
      description: 'Read a 4, 5 or 6 band resistor colour code as ohms, tolerance and temperature coefficient, or find the bands for a value, with the nearest E12, E24 and E96 values.',
      h1: 'Resistor colour code calculator',
      intro: 'Pick the number of bands and the colours from left to right, starting at the end away from the tolerance band. Or switch to value to bands and type a resistance.',
      inputs: [
        f('mode', 'select', { label: 'Direction', default: 'decode', options: opts([['decode', 'Colours to value'], ['encode', 'Value to colours']]) }),
        f('bands', 'select', { label: 'Number of bands', default: '4', options: opts([['4', '4 bands (2 digits)'], ['5', '5 bands (3 digits)'], ['6', '6 bands (3 digits and temperature coefficient)']]) }),
        f('b1', 'select', { label: 'Band 1: first digit', default: 'yellow', options: DIGITS }),
        f('b2', 'select', { label: 'Band 2: second digit', default: 'violet', options: DIGITS }),
        f('b3', 'select', { label: 'Band 3: third digit (5 and 6 bands)', default: 'black', options: DIGITS }),
        f('mult', 'select', { label: 'Multiplier band', default: 'red', options: opts([['pink', 'Pink (x 0.001)'], ['silver', 'Silver (x 0.01)'], ['gold', 'Gold (x 0.1)'], ['black', 'Black (x 1)'], ['brown', 'Brown (x 10)'], ['red', 'Red (x 100)'], ['orange', 'Orange (x 1k)'], ['yellow', 'Yellow (x 10k)'], ['green', 'Green (x 100k)'], ['blue', 'Blue (x 1M)'], ['violet', 'Violet (x 10M)'], ['grey', 'Grey (x 100M)'], ['white', 'White (x 1G)']]) }),
        f('tol', 'select', { label: 'Tolerance band', default: 'gold', options: opts([['brown', 'Brown (±1%)'], ['red', 'Red (±2%)'], ['green', 'Green (±0.5%)'], ['blue', 'Blue (±0.25%)'], ['violet', 'Violet (±0.1%)'], ['orange', 'Orange (±0.05%)'], ['yellow', 'Yellow (±0.02%)'], ['grey', 'Grey (±0.01%)'], ['gold', 'Gold (±5%)'], ['silver', 'Silver (±10%)'], ['none', 'No band (±20%, 4 band codes only)']]) }),
        f('tcr', 'select', { label: 'Temperature coefficient band (6 bands)', default: 'brown', options: opts([['black', 'Black (250 ppm/K)'], ['brown', 'Brown (100 ppm/K)'], ['red', 'Red (50 ppm/K)'], ['orange', 'Orange (15 ppm/K)'], ['yellow', 'Yellow (25 ppm/K)'], ['green', 'Green (20 ppm/K)'], ['blue', 'Blue (10 ppm/K)'], ['violet', 'Violet (5 ppm/K)'], ['grey', 'Grey (1 ppm/K)']]) }),
        f('value', 'number', { label: 'Resistance (value to colours)', default: 4.7, exclusiveMin: 0, max: 1000 }),
        f('vUnit', 'select', { label: 'Resistance unit', default: 'k', options: opts([['ohm', 'ohms (Ω)'], ['k', 'kilohms (kΩ)'], ['M', 'megohms (MΩ)']]), presets: { ohm: { value: 470 }, k: { value: 4.7 }, M: { value: 1 } } }),
      ],
      output: {
        headline: q('result', 'Resistance'),
        stats: [t('colours', 'Colour bands'), t('exact', 'Value shown exactly by the bands'), t('tolerance', 'Tolerance'), { path: 'min', format: 'qty12', label: 'Lowest value within tolerance' }, { path: 'max', format: 'qty12', label: 'Highest value within tolerance' }, t('tcr', 'Temperature coefficient'), t('series', 'Standard series containing it'), q('e12', 'Nearest E12 value'), q('e24', 'Nearest E24 value'), q('e96', 'Nearest E96 value')],
        table: { path: 'rows', columns: [{ path: 'band', label: 'Band', format: 'text' }, { path: 'colour', label: 'Colour', format: 'text' }, { path: 'meaning', label: 'Meaning', format: 'text' }] },
        figure: {
          label: 'The bands on the resistor', ratio: [16, 9],
          words: {
            schematic: 'Schematic, read from the left; the tolerance band is the wider one', resistance: 'Resistance',
            black: 'Black', brown: 'Brown', red: 'Red', orange: 'Orange', yellow: 'Yellow', green: 'Green', blue: 'Blue',
            violet: 'Violet', grey: 'Grey', white: 'White', gold: 'Gold', silver: 'Silver', pink: 'Pink',
          },
        },
      },
      answer: 'Yellow, violet, red, gold reads 4, 7 and a multiplier of 100: 47 x 100 = 4,700 Ω, or 4.7 kΩ, within ±5%, so anything from 4.465 to 4.935 kΩ is in tolerance. On a 5 band resistor, red, yellow, white, orange, brown is 249 x 1,000 = 249 kΩ ±1%, an E96 value.',
      method: [
        'Digit colours (IEC 60062): black 0, brown 1, red 2, orange 3, yellow 4, green 5, blue 6, violet 7, grey 8, white 9. A 4 band code has two digit bands, 5 and 6 band codes have three.',
        'The multiplier band is a power of ten: black x 1, brown x 10, red x 100 up to white x 10⁹; gold x 0.1, silver x 0.01 and pink x 0.001. Resistance = the digits read as a number x the multiplier.',
        'Tolerance: brown ±1%, red ±2%, green ±0.5%, blue ±0.25%, violet ±0.1%, orange ±0.05%, yellow ±0.02%, grey ±0.01%, gold ±5%, silver ±10%, no band ±20%. Temperature coefficient (6th band): black 250, brown 100, red 50, orange 15, yellow 25, green 20, blue 10, violet 5 and grey 1 ppm/K.',
        'Value to colours rounds the value to the digits the code can carry (2 or 3) and picks the multiplier. Nearest standard values come from the IEC 60063 series E12, E24 and E96, compared by ratio.',
      ],
      limits: [
        'Colours are easy to misread under poor light, and brown, red and orange or grey and white look alike on some parts: measure with a meter when in doubt. Some makers and military codes use other schemes.',
        'The tolerance is the maker\'s limit at delivery; the value also drifts with temperature by the coefficient shown and with age.',
      ],
      examples: [
        { id: 'four-band-4k7', title: 'Yellow, violet, red, gold', input: { mode: 'decode', bands: '4', b1: 'yellow', b2: 'violet', mult: 'red', tol: 'gold' } },
        { id: 'six-band', title: 'Red, red, black, brown, brown, brown (6 bands)', input: { mode: 'decode', bands: '6', b1: 'red', b2: 'red', b3: 'black', mult: 'brown', tol: 'brown', tcr: 'brown' } },
        { id: 'encode-249k', title: 'Bands for 249 kΩ, 5 band, ±1%', input: { mode: 'encode', bands: '5', value: 249, vUnit: 'k', tol: 'brown' } },
      ],
      related: ['ohms-law-calculator', 'voltage-drop-calculator', 'watt-hour-calculator'],
    },
    // ---- 7. Mixing ratio ---------------------------------------------------------------------
    {
      ...common, id: 'PH007', slug: 'mixing-ratio-calculator', fn: 'phMixingRatio',
      sourceIds: ['nistUnits'], sources: [NIST],
      name: 'Mixing Ratio Calculator', line: 'Two-part mixes: fuel and oil, epoxy, dilution',
      title: 'Mixing Ratio Calculator: 50:1 Fuel, Epoxy, Dilution | LIVDAR',
      description: 'How much of each part for a two-part mix such as 50:1 two-stroke fuel, 2:1 epoxy or a concentrate dilution, from the total or one part, in litres, ml, fl oz or gallons.',
      h1: 'Mixing ratio calculator',
      intro: 'Enter the ratio as written on the label, in the order it is written, and the amount you want to make or already have of one part. For 50:1 two-stroke fuel, enter 1 part oil to 50 parts petrol.',
      inputs: [
        f('ratioType', 'select', { label: 'Ratio written as', default: 'parts', options: opts([['parts', 'Parts to parts (a:b, as 1:50 or 2:1)'], ['inTotal', 'Parts in the total (1 in 10)'], ['percent', 'Percent of the first part in the mix']]) }),
        f('a', 'number', { label: 'First part (a)', default: 1, exclusiveMin: 0, max: PH_MIX_MAX.part, hint: 'Oil for 2-stroke fuel, the concentrate for a dilution.' }),
        f('b', 'number', { label: 'Second part (b)', default: 50, exclusiveMin: 0, max: PH_MIX_MAX.part, crossCheck: true, hint: 'In parts in the total, b is the whole mix and must be larger than a.' }),
        f('pct', 'number', { label: 'First part as percent of the mix', suffix: '%', default: 2, exclusiveMin: 0, max: 99.9 }),
        f('find', 'select', { label: 'I know', default: 'total', options: opts([['total', 'The total amount to make'], ['fromA', 'The amount of the first part'], ['fromB', 'The amount of the second part']]) }),
        f('amount', 'number', { label: 'Amount', default: 5, exclusiveMin: 0, max: PH_MIX_MAX.amount }),
        f('unit', 'select', { label: 'Unit', default: 'l', options: opts([['l', 'litres (L)'], ['ml', 'millilitres (ml)'], ['gal', 'US gallons'], ['floz', 'US fluid ounces']]), presets: { l: { amount: 5 }, ml: { amount: 500 }, gal: { amount: 1 }, floz: { amount: 128 } } }),
      ],
      output: {
        headline: q('result', 'First part'),
        stats: [q('partB', 'Second part'), q('total', 'Total mix'), t('ratio', 'Ratio'), { path: 'share', format: 'pct', label: 'First part share of the mix' }, q('perLitre', 'First part per litre of the second'), q('perGallon', 'First part per US gallon of the second'), q('aMl', 'First part in ml'), q('aFloz', 'First part in US fl oz'), q('bL', 'Second part in litres'), q('bGal', 'Second part in US gallons')],
        table: { path: 'rows', columns: [{ path: 'total', label: 'Total mix', format: 'qty' }, { path: 'a', label: 'First part', format: 'qty' }, { path: 'b', label: 'Second part', format: 'qty' }] },
      },
      answer: 'At 1:50, the first part is 1 of 51 parts. For 5 L of two-stroke fuel that is 5 / 51 = 0.098 L, or 98 ml of oil, with 4.90 L of petrol; that is 20 ml of oil per litre of petrol, or 2.56 fl oz per US gallon. For 300 ml of 2:1 epoxy, mix 200 ml of resin with 100 ml of hardener.',
      method: [
        'Parts to parts a:b: the first part is a / (a + b) of the mix and the second b / (a + b). Parts in the total (a in b): the first part is a / b. Percent p: the first part is p / 100.',
        'From the total T: first part = share x T, second part = T - first part. From one part, the total is that part / its share, and the other part is the difference.',
        'First part per unit of the second = a / b: 1:50 is 1,000 / 50 = 20 ml per litre, or 128 / 50 = 2.56 fl oz per US gallon. Units (NIST SP 811): 1 US gallon = 3.785411784 L = 128 US fl oz, so 1 US fl oz = 29.5735 ml.',
      ],
      limits: [
        'Volumes are assumed to add up; some liquids shrink a little when mixed. Epoxies and other resins state whether their ratio is by volume or by weight, and the two differ unless both parts have the same density: follow the maker\'s instructions.',
        'Check the engine or product manual for the ratio itself. A 1:10 dilution can mean 1 part in 10 or 1 part with 10 parts of water, which is why the ratio type is a choice here.',
      ],
      examples: [
        { id: 'two-stroke-5l', title: '5 L of 50:1 two-stroke fuel', input: { ratioType: 'parts', a: 1, b: 50, find: 'total', amount: 5, unit: 'l' } },
        { id: 'two-stroke-gallon', title: '1 US gallon of 40:1 fuel', input: { ratioType: 'parts', a: 1, b: 40, find: 'total', amount: 1, unit: 'gal' } },
        { id: 'epoxy', title: '2:1 epoxy with 200 ml of resin', input: { ratioType: 'parts', a: 2, b: 1, find: 'fromA', amount: 200, unit: 'ml' } },
      ],
      related: ['ratio-calculator', 'percentage-calculator', 'liters-to-gallons', 'ml-to-oz'],
    },
    // ---- 8. Pool salt ------------------------------------------------------------------------
    {
      ...common, id: 'PH008', slug: 'pool-salt-calculator', fn: 'phPoolSalt',
      sourceIds: ['nistUnits'], sources: [NIST],
      name: 'Pool Salt Calculator', line: 'Salt to add to a saltwater pool, in bags',
      title: 'Pool Salt Calculator: kg, lb and Bags to Reach Target ppm | LIVDAR',
      description: 'How much salt a saltwater pool needs to go from the current to the target ppm, from the volume in litres, m³ or US gallons, in kg or lb and in 20 kg or 40 lb bags.',
      h1: 'Pool salt calculator',
      intro: 'Enter the pool volume, the salt level a test strip or meter shows and the level your chlorinator asks for. The table shows the level after each bag, so you can add the salt in steps.',
      inputs: [
        f('volume', 'number', { label: 'Pool volume', default: 50, exclusiveMin: 0, max: PH_SALT_MAX.volume }),
        f('vUnit', 'select', {
          label: 'Volume unit', default: 'm3', options: opts([['m3', 'cubic metres (m³)'], ['l', 'litres (L)'], ['usgal', 'US gallons']]),
          presets: { m3: { volume: 50, massUnit: 'kg', bag: '20kg' }, l: { volume: 50000, massUnit: 'kg', bag: '20kg' }, usgal: { volume: 15000, massUnit: 'lb', bag: '40lb' } },
        }),
        f('current', 'number', { label: 'Current salt level', suffix: 'ppm', default: 1500, min: 0, max: PH_SALT_MAX.ppm }),
        f('target', 'number', { label: 'Target salt level', suffix: 'ppm', default: 3200, min: 0, max: PH_SALT_MAX.ppm, hint: 'Use the range in your chlorinator\'s manual.' }),
        f('massUnit', 'select', { label: 'Show salt in', default: 'kg', options: opts([['kg', 'kilograms (kg)'], ['lb', 'pounds (lb)']]) }),
        f('bag', 'select', { label: 'Bag size', default: '20kg', options: opts([['20kg', '20 kg'], ['25kg', '25 kg'], ['40lb', '40 lb'], ['50lb', '50 lb']]) }),
      ],
      output: {
        headline: q('result', 'Salt to add'),
        stats: [{ path: 'bags', format: 'num2', label: 'Bags (exact)' }, { path: 'bagsWhole', format: 'int', label: 'Whole bags to buy' }, t('bagLabel', 'Bag size'), { path: 'ppmWholeBags', format: 'int', label: 'Level if every whole bag goes in (ppm)' }, q('inPool', 'Salt already in the water'), q('litres', 'Pool volume in litres'), { path: 'drainPct', format: 'pct', label: 'Share of the water to replace to lower the level' }, q('drain', 'Water to drain and refill')],
        table: { path: 'rows', columns: [{ path: 'bags', label: 'Bags added', format: 'int' }, { path: 'salt', label: 'Salt added', format: 'qty' }, { path: 'ppm', label: 'Level after (ppm)', format: 'int' }] },
      },
      answer: 'Salt to add = (target ppm - current ppm) x litres / 1,000,000 kg. Raising a 50 m³ (50,000 L) pool from 1,500 to 3,200 ppm takes 1,700 x 50,000 / 1,000,000 = 85 kg of salt: 4.25 bags of 20 kg. Add four bags, let the pump mix the water, test, then add the rest if needed.',
      method: [
        'The salt level in ppm is taken as milligrams of salt per litre of water, so salt in kg = (target - current) x volume in litres / 1,000,000. Each bag raises the level by its mass in mg / the volume in litres.',
        'To lower the level, replace a share of the water with fresh water: share = 1 - target / current, assuming the refill water has no salt.',
        'Units (NIST SP 811): 1 m³ = 1,000 L, 1 US gallon = 3.785411784 L, 1 lb = 0.45359237 kg, so a 40 lb bag is 18.14 kg.',
      ],
      limits: [
        'Follow the chlorinator maker\'s range and the pool builder\'s advice; this tool does not know them. Add the salt in steps, run the pump to dissolve and mix it, and test again before adding more, because test strips and meters have their own error.',
        'The result is only as good as the volume and the reading: a volume estimate off by 10% gives a dose off by 10%. Use pool salt meant for chlorinators. Splash out, rain and backwashing change the level over time.',
      ],
      examples: [
        { id: 'metric-50m3', title: '50 m³ pool from 1,500 to 3,200 ppm', input: { volume: 50, vUnit: 'm3', current: 1500, target: 3200, massUnit: 'kg', bag: '20kg' } },
        { id: 'us-15000', title: '15,000 gallon pool from 0 to 3,200 ppm (new fill)', input: { volume: 15000, vUnit: 'usgal', current: 0, target: 3200, massUnit: 'lb', bag: '40lb' } },
        { id: 'too-salty', title: 'Lower 40 m³ from 4,500 to 3,500 ppm', input: { volume: 40, vUnit: 'm3', current: 4500, target: 3500, massUnit: 'kg', bag: '20kg' } },
      ],
      related: ['pool-volume-calculator', 'mixing-ratio-calculator', 'liters-to-gallons'],
    },
    // ---- 9. Aquarium volume ---------------------------------------------------------------------
    {
      ...common, id: 'PH009', slug: 'aquarium-volume-calculator', fn: 'phAquariumVolume',
      sourceIds: ['nistUnits'], sources: [NIST],
      name: 'Aquarium Volume Calculator', line: 'Litres and gallons of a fish tank',
      title: 'Aquarium Volume Calculator: Litres, Gallons, Water Weight | LIVDAR',
      description: 'Volume of a rectangular, cylinder, bow front, hexagonal or corner aquarium in litres and gallons, at your water level, after the substrate, with the weight of the water.',
      h1: 'Aquarium volume calculator',
      intro: 'Pick the shape and enter its inside measurements in cm or inches. Add the gap from the water to the rim and the substrate depth for the real water volume.',
      inputs: [
        f('shape', 'select', { label: 'Tank shape', default: 'rect', options: opts([['rect', 'Rectangular'], ['bow', 'Bow front'], ['cylinder', 'Cylinder'], ['hex', 'Hexagonal (regular)'], ['corner', 'Corner (quarter circle front)']]) }),
        f('unit', 'select', {
          label: 'Measured in', default: 'cm', options: opts([['cm', 'centimetres (cm)'], ['in', 'inches (in)']]),
          presets: {
            cm: { length: 100, width: 40, centre: 50, diameter: 50, side: 30, radius: 60, height: 50, gap: 2, substrate: 5 },
            in: { length: 48, width: 13, centre: 17, diameter: 20, side: 12, radius: 24, height: 21, gap: 1, substrate: 2 },
          },
        }),
        f('length', 'number', { label: 'Length (rectangular, bow front)', default: 100, exclusiveMin: 0, max: PH_AQ_MAX }),
        f('width', 'number', { label: 'Width front to back (rectangular; bow front at the ends)', default: 40, exclusiveMin: 0, max: PH_AQ_MAX }),
        f('centre', 'number', { label: 'Depth at the centre of the bow (bow front)', default: 50, exclusiveMin: 0, max: PH_AQ_MAX, crossCheck: true }),
        f('diameter', 'number', { label: 'Diameter (cylinder)', default: 50, exclusiveMin: 0, max: PH_AQ_MAX }),
        f('side', 'number', { label: 'Width of one side panel (hexagonal)', default: 30, exclusiveMin: 0, max: PH_AQ_MAX }),
        f('radius', 'number', { label: 'Length of each back side (corner)', default: 60, exclusiveMin: 0, max: PH_AQ_MAX }),
        f('height', 'number', { label: 'Height', default: 50, exclusiveMin: 0, max: PH_AQ_MAX }),
        f('gap', 'number', { label: 'Gap from the water to the rim', default: 2, min: 0, max: PH_AQ_MAX, crossCheck: true }),
        f('substrate', 'number', { label: 'Substrate depth (gravel or sand)', default: 5, min: 0, max: PH_AQ_MAX, crossCheck: true }),
        f('water', 'select', { label: 'Water', default: 'fresh', options: opts([['fresh', 'Fresh water'], ['marine', 'Marine (salt) water']]) }),
      ],
      output: {
        headline: q('result', 'Water volume'),
        stats: [q('netL', 'Water in litres'), q('netGal', 'Water in US gallons'), q('grossL', 'Gross volume in litres'), q('grossGal', 'Gross volume in US gallons'), q('filledL', 'To the water level, before substrate'), q('weightKg', 'Weight of the water'), q('weightLb', 'Weight of the water in lb'), q('perDepth', 'Water per unit of depth'), q('footprint', 'Base area')],
        table: { path: 'rows', columns: [{ path: 'label', label: 'Volume', format: 'text' }, { path: 'litres', label: 'Litres', format: 'qty' }, { path: 'usGal', label: 'US gallons', format: 'qty' }, { path: 'ukGal', label: 'UK gallons', format: 'qty' }, { path: 'kg', label: 'Water weight', format: 'qty' }, { path: 'lb', label: 'Water weight (lb)', format: 'qty' }] },
      },
      answer: 'A tank 100 x 40 x 50 cm holds 100 x 40 x 50 / 1,000 = 200 L to the rim. Filled to 2 cm below the rim it holds 192 L, and with 5 cm of gravel about 172 L of water (45.4 US gallons), weighing about 172 kg. A 48 x 13 x 21 inch tank is 13,104 cubic inches, or 56.7 US gallons gross.',
      method: [
        'Every shape has straight sides, so volume = base area x height. Rectangle: length x width. Cylinder: π/4 x diameter². Regular hexagon with side s: 3√3/2 x s². Corner tank with a quarter circle front and back sides r: π/4 x r².',
        'Bow front: the rectangle length x end depth plus a circular segment with the length as its chord and the extra depth at the centre as its height. A real bow is not always a circular arc, so this is an approximation.',
        'Water volume uses the height minus the gap to the rim; the net volume also takes off the substrate depth over the whole base. Litres = cm³ / 1,000; 1 cubic inch = 16.387064 cm³, 1 US gallon = 3.785411784 L and 1 UK gallon = 4.54609 L (exact, NIST SP 811).',
        'Weight: fresh water is taken as 1 kg per litre, and marine water as 1.025 kg per litre, the specific gravity commonly targeted for reef tanks (both conventions).',
      ],
      limits: [
        'Enter inside measurements: outside measurements include the glass, which for a large tank can add several litres. Rocks, wood, plants, equipment and the water held between substrate grains change the real volume, so dose medicines and salts on a measured or conservative figure.',
        'The weight is the water only; add the tank, the substrate, rocks and the stand, and check that the floor and the stand can carry the total.',
      ],
      examples: [
        { id: 'rect-200l', title: 'Rectangular 100 x 40 x 50 cm with 5 cm of gravel', input: { shape: 'rect', unit: 'cm', length: 100, width: 40, height: 50, gap: 2, substrate: 5 } },
        { id: 'bow-48in', title: 'Bow front 48 in long, 13 in at the ends, 17 in at the centre, 21 in high', input: { shape: 'bow', unit: 'in', length: 48, width: 13, centre: 17, height: 21, gap: 1, substrate: 2 } },
        { id: 'hex-marine', title: 'Hexagonal marine tank, 30 cm sides, 60 cm high', input: { shape: 'hex', unit: 'cm', side: 30, height: 60, gap: 2, substrate: 3, water: 'marine' } },
      ],
      related: ['tank-volume-calculator', 'pool-volume-calculator', 'liters-to-gallons', 'us-to-uk-gallons'],
    },
  ];
}

export const ART = {
  'potential-energy-calculator': ['energy stored by lifting and by springs', 'a weight raised on a rope above a small platform, a coiled spring, a stylised planet and moon'],
  'free-fall-calculator': ['how fast and how long things fall', 'a ball falling past a tall measuring pole with motion trails, a stopwatch, a small stylised moon'],
  'average-velocity-calculator': ['average speed over a trip in legs', 'a winding road split into two coloured sections, a small car, a stopwatch and a flag at the finish'],
  'acceleration-calculator': ['how quickly speed builds up', 'a sports car leaving a start line with motion streaks, a speedometer dial, a stopwatch'],
  'voltage-drop-calculator': ['voltage lost along a long cable', 'a long coiled copper cable between a plug socket and a distant light bulb, a cable cross section'],
  'resistor-color-code-calculator': ['reading resistor colour bands', 'a large resistor with coloured stripes, a small circuit board, a pair of tweezers'],
  'mixing-ratio-calculator': ['mixing two liquids in the right ratio', 'a fuel can and a small oil bottle, two measuring jugs, a mixing cup with a stir stick'],
  'pool-salt-calculator': ['adding salt to a saltwater pool', 'a backyard pool, two sacks of pool salt, a salt chlorinator cell, a test strip'],
  'aquarium-volume-calculator': ['how much water an aquarium holds', 'a glass fish tank with gravel, plants and a few fish, a measuring jug, a tape measure'],
};
