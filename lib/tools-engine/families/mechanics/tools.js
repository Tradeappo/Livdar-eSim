// Family mechanics: tool definitions (owned by its builder).
//
// Classical mechanics: gravitation, pendulums, rotation, efficiency, momentum,
// centripetal force, braking distance, engine displacement, escape velocity,
// levers, terminal velocity and thermal expansion. Ids use the PM prefix.
// HOLD until the owner approves them. No research figures here (this
// repository is public).

import { schemaField as f } from '../../core.js';
import {
  PM_GF_MAX, PM_PEND_MAX, PM_AV_MAX, PM_EFF_MAX, PM_MOM_MAX, PM_CF_MAX, PM_AA_MAX, PM_BRAKE_MAX,
  PM_ENGINE_MAX, PM_ESC_MAX, PM_LEVER_MAX, PM_TV_MAX, PM_TE_MAX,
} from './engines.js';

const NIST = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };
const NIST_G = { name: 'NIST CODATA recommended values: Newtonian constant of gravitation G', url: 'https://physics.nist.gov/cgi-bin/cuu/Value?bg' };
const IAU_2015 = { name: 'IAU 2015 Resolution B3 on recommended nominal conversion constants for selected solar and planetary properties', url: 'https://www.iau.org/Iau/Publications/List-of-Resolutions' };
const IAU_2012 = { name: 'IAU 2012 Resolution B2 on the re-definition of the astronomical unit of length', url: 'https://www.iau.org/Iau/Publications/List-of-Resolutions' };
const NASA_MOON = { name: 'NASA Goddard Space Flight Center: Moon Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html' };
const NASA_MARS = { name: 'NASA Goddard Space Flight Center: Mars Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html' };
const NASA_DRAG = { name: 'NASA Glenn Research Center: Shape Effects on Drag', url: 'https://www.grc.nasa.gov/www/k-12/rocket/shaped.html' };
const US_ATMOS = { name: 'U.S. Standard Atmosphere, 1976 (NOAA, NASA, USAF), NASA Technical Reports Server', url: 'https://ntrs.nasa.gov/citations/19770009539' };
const KELL = { name: 'G. S. Kell (1975), Density, thermal expansivity and compressibility of liquid water from 0 to 150 °C, J. Chem. Eng. Data 20, 97', url: 'https://doi.org/10.1021/je60064a005' };

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const common = { status: 'HOLD', researchDecision: 'RECONCILIATION_2026_12_19_VALIDATED', riskClass: 'low', batch: 26, engineId: 'EVERYDAY', category: 'everyday', family: 'mechanics', cta: 'work', cta2: 'areas', sourceIds: ['nistUnits'] };
const q = (path, label) => ({ path, format: 'qty', label });
const t = (path, label) => ({ path, format: 'text', label });
const steps = { path: 'rows', columns: [{ path: 'step', label: 'Step', format: 'text' }, { path: 'working', label: 'Working', format: 'text' }, { path: 'value', label: 'Result', format: 'qty' }] };
const when = (field, ...values) => ({ showWhen: { field, in: values } });

const SPEEDS = opts([['kmh', 'km/h'], ['mph', 'mph'], ['ms', 'm/s'], ['fts', 'ft/s'], ['kn', 'knots']]);
const MASSES = opts([['kg', 'kilograms (kg)'], ['g', 'grams (g)'], ['t', 'tonnes (t)'], ['lb', 'pounds (lb)']]);
const RATES = opts([['rpm', 'revolutions per minute (rpm)'], ['hz', 'revolutions per second (Hz)'], ['rads', 'radians per second (rad/s)'], ['degs', 'degrees per second (°/s)']]);

export function TOOLS() {
  return [
    // ---- 1. Gravitational force -------------------------------------------------------
    {
      ...common, id: 'PM001', slug: 'gravitational-force-calculator', fn: 'pmGravForce',
      sources: [NIST_G, IAU_2015, IAU_2012, NASA_MOON, NIST],
      name: 'Gravitational Force Calculator', line: 'Newton\'s law F = G m1 m2 / r²',
      title: 'Gravitational Force Calculator: F = G m1 m2 / r² | LIVDAR',
      description: 'The gravitational pull between two masses by Newton\'s law, F = G m1 m2 / r², solved for force, distance or mass, with steps and ready examples such as Earth and Moon.',
      h1: 'Gravitational force calculator',
      intro: 'Enter two masses and the distance between their centres, or pick a ready-made pair such as the Earth and the Moon. You can also solve for the distance or the second mass from a known force.',
      inputs: [
        f('pair', 'select', { label: 'Bodies', default: 'custom', options: opts([['custom', 'My own masses and distance'], ['people', 'Two people of 70 kg, 1 m apart'], ['personEarth', 'A 70 kg person on the Earth\'s surface'], ['earthMoon', 'Earth and Moon (384,400 km apart)'], ['earthSun', 'Earth and Sun (1 astronomical unit apart)']]) }),
        f('find', 'select', { label: 'Find', default: 'force', options: opts([['force', 'Gravitational force'], ['distance', 'Distance for a given force'], ['m2', 'Second mass for a given force']]), ...when('pair', 'custom') }),
        f('m1', 'number', { label: 'Mass 1', default: 70, exclusiveMin: 0, max: PM_GF_MAX.mass, hint: 'Large numbers can be typed as 5.97e24.', ...when('pair', 'custom') }),
        f('m1Unit', 'select', { label: 'Unit of mass 1', default: 'kg', options: [...MASSES, ...opts([['earth', 'Earth masses'], ['sun', 'solar masses']])], presets: { kg: { m1: 70 }, g: { m1: 70000 }, t: { m1: 0.07 }, lb: { m1: 154 }, earth: { m1: 1 }, sun: { m1: 1 } }, ...when('pair', 'custom') }),
        f('m2', 'number', { label: 'Mass 2', default: 70, exclusiveMin: 0, max: PM_GF_MAX.mass, ...when('pair', 'custom') }),
        f('m2Unit', 'select', { label: 'Unit of mass 2', default: 'kg', options: [...MASSES, ...opts([['earth', 'Earth masses'], ['sun', 'solar masses']])], presets: { kg: { m2: 70 }, g: { m2: 70000 }, t: { m2: 0.07 }, lb: { m2: 154 }, earth: { m2: 1 }, sun: { m2: 1 } }, ...when('pair', 'custom') }),
        f('distance', 'number', { label: 'Distance between the centres', default: 1, exclusiveMin: 0, max: PM_GF_MAX.distance, ...when('pair', 'custom') }),
        f('dUnit', 'select', { label: 'Distance unit', default: 'm', options: opts([['m', 'metres (m)'], ['cm', 'centimetres (cm)'], ['km', 'kilometres (km)'], ['ft', 'feet (ft)'], ['mi', 'miles (mi)'], ['au', 'astronomical units (au)']]), presets: { m: { distance: 1 }, cm: { distance: 100 }, km: { distance: 1 }, ft: { distance: 3.3 }, mi: { distance: 1 }, au: { distance: 1 } }, ...when('pair', 'custom') }),
        f('force', 'number', { label: 'Known force', default: 0.000001, exclusiveMin: 0, max: PM_GF_MAX.force, hint: 'Small forces can be typed as 1e-6.', ...when('pair', 'custom') }),
        f('fUnit', 'select', { label: 'Force unit', default: 'n', options: opts([['n', 'newtons (N)'], ['lbf', 'pounds force (lbf)']]), presets: { n: { force: 0.000001 }, lbf: { force: 0.0000002 } }, ...when('pair', 'custom') }),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [
          t('resultSci', 'Result in scientific notation'), q('newtons', 'Gravitational force'), q('lbf', 'Force in pounds force'),
          q('weightOf', 'Same force as the weight of'), q('accel1', 'Acceleration of body 1 towards body 2'), q('accel2', 'Acceleration of body 2 towards body 1'),
          q('distance', 'Distance between the centres'), q('readableDistance', 'Same distance in a more readable unit'), t('m1', 'Mass 1'), t('m2', 'Mass 2'),
        ],
        table: steps,
      },
      answer: 'Newton\'s law of gravitation is F = G x m1 x m2 / r². Two people of 70 kg standing 1 m apart attract each other with 6.6743 x 10^-11 x 70 x 70 / 1² = 3.27 x 10^-7 N, about 0.33 micronewtons, the weight of 33 micrograms. The Earth and the Moon, 384,400 km apart, pull on each other with about 1.98 x 10^20 N.',
      method: [
        'Force: F = G x m1 x m2 / r², with the masses in kilograms and r in metres between the centres. Solved the other ways: r = √(G x m1 x m2 / F) and m2 = F x r² / (G x m1).',
        'G = 6.67430 x 10^-11 m³/(kg s²), the CODATA 2018 value published by NIST.',
        'Each body accelerates towards the other at G x (other mass) / r², whatever its own mass, which is why the Earth barely moves while a dropped stone falls.',
        'Ready-made pairs: Earth mass 5.9722 x 10^24 kg and Sun mass 1.9884 x 10^30 kg, from the IAU 2015 nominal GM values divided by G; Moon mass 7.3458 x 10^22 kg (NASA); Earth equatorial radius 6,378.1 km; mean Earth to Moon distance 384,400 km (NASA Moon Fact Sheet); 1 au = 149,597,870,700 m exactly (IAU 2012).',
        'Units (NIST SP 811): 1 lb = 0.45359237 kg, 1 ft = 0.3048 m, 1 mile = 1,609.344 m, 1 lbf = 4.4482216 N.',
        'When the distance in the chosen unit is 1,000,000 or more, or below 0.001, it is also given in metres, kilometres, astronomical units or light-years (1 light-year = 9,460,730,472,580,800 m, IAU).',
      ],
      limits: [
        'The formula treats each body as a point or a uniform sphere, measured centre to centre. For irregular shapes close together, or a point inside a body, it does not apply directly.',
        'Newtonian gravity is excellent for everyday and solar system sums; near black holes or neutron stars general relativity is needed. The ready-made pairs use mean distances, which vary along the orbits.',
      ],
      examples: [
        { id: 'two-people', title: 'Two people of 70 kg, 1 m apart', input: { pair: 'custom', find: 'force', m1: 70, m1Unit: 'kg', m2: 70, m2Unit: 'kg', distance: 1, dUnit: 'm' } },
        { id: 'earth-moon', title: 'Earth and Moon', input: { pair: 'earthMoon' } },
        { id: 'distance', title: 'How far apart are two 1,000 kg masses that pull with 1 micronewton?', input: { pair: 'custom', find: 'distance', m1: 1000, m1Unit: 'kg', m2: 1000, m2Unit: 'kg', force: 0.000001, fUnit: 'n', dUnit: 'm' } },
      ],
      related: ['force-calculator', 'escape-velocity-calculator', 'kg-to-newtons', 'free-fall-calculator'],
    },
    // ---- 2. Pendulum ------------------------------------------------------------------------
    {
      ...common, id: 'PM002', slug: 'pendulum-calculator', fn: 'pmPendulum',
      sources: [NIST, NASA_MOON, NASA_MARS, IAU_2015],
      name: 'Pendulum Calculator', line: 'Period, length or g of a simple pendulum',
      title: 'Pendulum Calculator: Period, Length and Frequency | LIVDAR',
      description: 'Period and frequency of a simple pendulum from its length, the length for a wanted period, or g from a measured swing, with the exact correction for wide swings.',
      h1: 'Pendulum calculator',
      intro: 'Choose what to find. The period is the time of one full oscillation, there and back; a clock pendulum ticks once per swing, half a period. The amplitude is the angle from the vertical at the end of a swing.',
      inputs: [
        f('find', 'select', { label: 'Find', default: 'period', options: opts([['period', 'Period from the length'], ['length', 'Length for a wanted period'], ['gravity', 'Gravity g from a measured period']]) }),
        f('length', 'number', { label: 'Length (pivot to centre of the bob)', default: 1, exclusiveMin: 0, max: PM_PEND_MAX.length, ...when('find', 'period', 'gravity') }),
        f('lUnit', 'select', { label: 'Length unit', default: 'm', options: opts([['m', 'metres (m)'], ['cm', 'centimetres (cm)'], ['ft', 'feet (ft)'], ['in', 'inches (in)']]), presets: { m: { length: 1 }, cm: { length: 100 }, ft: { length: 3.3 }, in: { length: 39 } } }),
        f('period', 'number', { label: 'Period (one full oscillation)', suffix: 's', default: 2, exclusiveMin: 0, max: PM_PEND_MAX.period, ...when('find', 'length', 'gravity') }),
        f('amplitude', 'number', { label: 'Amplitude (angle from vertical)', suffix: '°', default: 5, min: 0, max: PM_PEND_MAX.amplitude }),
        f('body', 'select', { label: 'Where', default: 'earth', options: opts([['earth', 'Earth (standard gravity)'], ['moon', 'Moon'], ['mars', 'Mars'], ['jupiter', 'Jupiter'], ['custom', 'My own value of g']]), ...when('find', 'period', 'length') }),
        f('gravity', 'number', { label: 'Gravity g', suffix: 'm/s²', default: 9.81, exclusiveMin: 0, max: PM_PEND_MAX.gravity, ...when('body', 'custom') }),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [
          q('period', 'Period'), q('swing', 'One swing, side to side'), q('frequency', 'Frequency'), q('perMinute', 'Full oscillations per minute'),
          q('smallPeriod', 'Period for very small swings'), { path: 'correction', format: 'pct', label: 'Longer because of the amplitude' },
          q('length', 'Length'), q('metres', 'Length in metres'), q('feet', 'Length in feet'), q('g', 'Gravity g'), q('vmax', 'Speed at the bottom of the swing'),
        ],
        table: steps,
      },
      answer: 'A simple pendulum 1 m long on Earth has a period of T = 2π x √(1 / 9.80665) = 2.006 s for small swings, so each swing from one side to the other takes about 1 s. At an amplitude of 5° the period is 2.007 s; at 90° it is 18% longer, 2.368 s. A pendulum with a period of exactly 2 s, swinging 5°, is 0.993 m long.',
      method: [
        'Small swings: T0 = 2π x √(L / g). The frequency is 1 / T and one swing, side to side, takes T / 2.',
        'Any amplitude θ: T = T0 / agm(1, cos(θ / 2)), where agm is the arithmetic geometric mean. This is the exact solution, not a series: at 5° it adds 0.05%, at 30° 1.7% and at 90° 18%.',
        'Length from a period: L = g x (T0 / 2π)². Gravity from a measured period: g = 4π² x L / T0², the classic school measurement of g.',
        'g on Earth is the standard 9.80665 m/s²; on the Moon 1.62, Mars 3.71 and Jupiter 24.79 m/s², from GM / R² with the NASA and IAU values. Speed at the bottom: v = √(2 g L (1 - cos θ)).',
      ],
      limits: [
        'A simple pendulum has all its mass in a small bob on a light rod or string. A real clock pendulum, a swinging bar or a playground swing is a physical pendulum: its effective length is from the pivot to the centre of oscillation, a little below the centre of mass.',
        'Air drag and friction at the pivot make the swing die away slowly and lengthen the period very slightly; local g on Earth varies from about 9.78 to 9.83 m/s² with latitude and height.',
      ],
      examples: [
        { id: 'one-metre', title: 'A 1 m pendulum swinging 5° on Earth', input: { find: 'period', length: 1, lUnit: 'm', amplitude: 5, body: 'earth' } },
        { id: 'seconds-pendulum', title: 'Length of a pendulum with a 2 s period', input: { find: 'length', period: 2, lUnit: 'm', amplitude: 5, body: 'earth' } },
        { id: 'measure-g', title: 'Measure g: 50 cm pendulum, period 1.42 s', input: { find: 'gravity', length: 50, lUnit: 'cm', period: 1.42, amplitude: 5 } },
      ],
      related: ['free-fall-calculator', 'angular-velocity-calculator', 'potential-energy-calculator', 'acceleration-calculator'],
    },
    // ---- 3. Angular velocity ----------------------------------------------------------------
    {
      ...common, id: 'PM003', slug: 'angular-velocity-calculator', fn: 'pmAngularVelocity',
      sources: [NIST],
      name: 'Angular Velocity Calculator', line: 'ω in rad/s, rpm, °/s and Hz',
      title: 'Angular Velocity Calculator: rpm to rad/s and v = ωr | LIVDAR',
      description: 'Angular velocity from rpm, from an angle turned in a time, or from the speed at a radius, in rad/s, rpm, degrees per second and hertz, with rim speed and steps.',
      h1: 'Angular velocity calculator',
      intro: 'Pick what you know: a rotation rate, an angle turned in a given time, or the speed of a point at a known radius. The radius also gives the speed and the centripetal acceleration at the rim.',
      inputs: [
        f('mode', 'select', { label: 'Work it out from', default: 'rpm', options: opts([['rpm', 'A rotation rate (rpm, Hz, rad/s)'], ['angle', 'An angle turned in a time'], ['linear', 'The speed at a radius (v = ω r)']]) }),
        f('rate', 'number', { label: 'Rotation rate', default: 1200, exclusiveMin: 0, max: PM_AV_MAX.rate, ...when('mode', 'rpm') }),
        f('rateUnit', 'select', { label: 'Rate unit', default: 'rpm', options: RATES, presets: { rpm: { rate: 1200 }, hz: { rate: 20 }, rads: { rate: 125.7 }, degs: { rate: 7200 } }, ...when('mode', 'rpm') }),
        f('angle', 'number', { label: 'Angle turned', default: 90, exclusiveMin: 0, max: PM_AV_MAX.angle, ...when('mode', 'angle') }),
        f('angleUnit', 'select', { label: 'Angle unit', default: 'deg', options: opts([['deg', 'degrees (°)'], ['rad', 'radians (rad)'], ['rev', 'revolutions']]), presets: { deg: { angle: 90 }, rad: { angle: 1.57 }, rev: { angle: 0.25 } }, ...when('mode', 'angle') }),
        f('time', 'number', { label: 'Time taken', default: 2, exclusiveMin: 0, max: PM_AV_MAX.time, ...when('mode', 'angle') }),
        f('tUnit', 'select', { label: 'Time unit', default: 's', options: opts([['s', 'seconds (s)'], ['min', 'minutes (min)'], ['h', 'hours (h)']]), presets: { s: { time: 2 }, min: { time: 1 }, h: { time: 1 } }, ...when('mode', 'angle') }),
        f('speed', 'number', { label: 'Speed at the radius', default: 100, exclusiveMin: 0, max: PM_AV_MAX.speed, ...when('mode', 'linear') }),
        f('vUnit', 'select', { label: 'Speed unit', default: 'kmh', options: SPEEDS, presets: { kmh: { speed: 100 }, mph: { speed: 60 }, ms: { speed: 27.8 }, fts: { speed: 91 }, kn: { speed: 54 } }, ...when('mode', 'linear') }),
        f('radius', 'number', { label: 'Radius', default: 25, exclusiveMin: 0, max: PM_AV_MAX.radius }),
        f('rUnit', 'select', { label: 'Radius unit', default: 'cm', options: opts([['cm', 'centimetres (cm)'], ['mm', 'millimetres (mm)'], ['m', 'metres (m)'], ['in', 'inches (in)'], ['ft', 'feet (ft)']]), presets: { cm: { radius: 25 }, mm: { radius: 250 }, m: { radius: 0.25 }, in: { radius: 10 }, ft: { radius: 0.8 } } }),
      ],
      output: {
        headline: q('result', 'Angular velocity ω'),
        stats: [
          q('rpm', 'Revolutions per minute'), q('degs', 'Degrees per second'), q('hz', 'Revolutions per second'), q('period', 'Time for one revolution'),
          q('speed', 'Speed at the radius'), q('speedKmh', 'Speed at the radius in km/h'), q('speedMph', 'Speed at the radius in mph'),
          q('accel', 'Centripetal acceleration at the radius'), q('accelG', 'Centripetal acceleration in g'),
        ],
        table: steps,
      },
      answer: 'A drum spinning at 1,200 rpm turns at ω = 1,200 x 2π / 60 = 125.7 rad/s, or 20 revolutions per second. At a radius of 25 cm its rim moves at v = ω x r = 31.4 m/s (113 km/h), and anything on the rim feels a centripetal acceleration of ω² x r = 3,948 m/s², about 403 g.',
      method: [
        'ω in rad/s: from rpm, ω = rpm x 2π / 60; from revolutions per second (Hz), ω = 2π x f; from degrees per second, ω = °/s x π / 180.',
        'From an angle turned in a time: ω = θ / t, with θ in radians (1 revolution = 2π rad = 360°).',
        'From the speed at a radius: ω = v / r. Back the other way, the rim speed is v = ω x r and the centripetal acceleration ω² x r = v² / r.',
        'Units (NIST SP 811): 1 km/h = 1/3.6 m/s, 1 mph = 0.44704 m/s, 1 in = 2.54 cm, 1 ft = 0.3048 m; g = 9.80665 m/s².',
      ],
      limits: [
        'The result is the average angular velocity over the time; it equals the instantaneous value only when the rotation is steady.',
        'A rolling wheel turns at v / r only without slip, and r is the rolling radius, a little less than the unloaded tyre radius.',
      ],
      examples: [
        { id: 'drum', title: 'A drum at 1,200 rpm, 25 cm radius', input: { mode: 'rpm', rate: 1200, rateUnit: 'rpm', radius: 25, rUnit: 'cm' } },
        { id: 'wheel', title: 'A car wheel of 31.5 cm radius at 100 km/h', input: { mode: 'linear', speed: 100, vUnit: 'kmh', radius: 31.5, rUnit: 'cm' } },
        { id: 'clock', title: 'A minute hand: one revolution in 60 minutes', input: { mode: 'angle', angle: 1, angleUnit: 'rev', time: 60, tUnit: 'min', radius: 10, rUnit: 'cm' } },
      ],
      related: ['angular-acceleration-calculator', 'centripetal-force-calculator', 'bike-gear-ratio-calculator', 'circle-calculator'],
    },
    // ---- 4. Efficiency ------------------------------------------------------------------------
    {
      ...common, id: 'PM004', slug: 'efficiency-calculator', fn: 'pmEfficiency',
      sources: [NIST],
      name: 'Efficiency Calculator', line: 'Output over input, losses and chains of stages',
      title: 'Efficiency Calculator: Output / Input, Losses, Stages | LIVDAR',
      description: 'Energy or power efficiency as useful output over input, the output or input for a given efficiency, and the overall efficiency of several stages in a row, with losses.',
      h1: 'Efficiency calculator',
      intro: 'Enter output and input in the same unit, power (W, kW, hp) or energy (J, kWh, Btu). For a machine in several stages, such as a motor, a gearbox and a pump, add each stage\'s efficiency.',
      inputs: [
        f('mode', 'select', { label: 'Find', default: 'ratio', options: opts([['ratio', 'Efficiency from output and input'], ['output', 'Useful output from input and efficiency'], ['input', 'Input needed for an output'], ['chain', 'Overall efficiency of several stages']]) }),
        f('output', 'number', { label: 'Useful output', default: 7.5, min: 0, max: PM_EFF_MAX.amount, crossCheck: true, hint: 'Cannot be more than the input.', ...when('mode', 'ratio', 'input') }),
        f('input', 'number', { label: 'Input', default: 10, exclusiveMin: 0, max: PM_EFF_MAX.amount, ...when('mode', 'ratio', 'output', 'chain') }),
        f('efficiency', 'number', { label: 'Efficiency', suffix: '%', default: 85, exclusiveMin: 0, max: 100, ...when('mode', 'output', 'input') }),
        f('unit', 'select', {
          label: 'Unit (same for output and input)', default: 'kw',
          options: opts([['w', 'watts (W)'], ['kw', 'kilowatts (kW)'], ['hp', 'horsepower (hp)'], ['btuh', 'Btu per hour'], ['j', 'joules (J)'], ['kj', 'kilojoules (kJ)'], ['kwh', 'kilowatt hours (kWh)'], ['btu', 'British thermal units (Btu)'], ['kcal', 'kilocalories (kcal)']]),
          presets: { w: { output: 750, input: 1000 }, kw: { output: 7.5, input: 10 }, hp: { output: 10, input: 13.4 }, btuh: { output: 25600, input: 34100 }, j: { output: 750, input: 1000 }, kj: { output: 7.5, input: 10 }, kwh: { output: 7.5, input: 10 }, btu: { output: 7500, input: 10000 }, kcal: { output: 750, input: 1000 } },
        }),
        f('stages', 'list', {
          label: 'Efficiency of each stage', minItems: 1, maxItems: PM_EFF_MAX.stages,
          default: [{ label: 's1', eff: 95 }, { label: 's2', eff: 90 }, { label: 's3', eff: 80 }],
          item: [
            f('label', 'select', { label: 'Stage', options: opts(Array.from({ length: PM_EFF_MAX.stages }, (_, i) => [`s${i + 1}`, `Stage ${i + 1}`])) }),
            f('eff', 'number', { label: 'Efficiency (%)', exclusiveMin: 0, max: 100 }),
          ],
          ...when('mode', 'chain'),
        }),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [
          { path: 'efficiency', format: 'pct', label: 'Efficiency' }, { path: 'ratio', format: 'num3', label: 'Efficiency as a decimal' },
          q('output', 'Useful output'), q('input', 'Input'), q('losses', 'Losses'), { path: 'lossShare', format: 'pct', label: 'Share lost' },
          q('outputSi', 'Useful output in SI units'),
        ],
        table: steps,
      },
      answer: 'Efficiency is useful output divided by input. A motor that takes 10 kW of electrical power and delivers 7.5 kW of mechanical power is 7.5 / 10 = 75% efficient and loses 2.5 kW, mostly as heat. Stages in a row multiply: 95% x 90% x 80% = 68.4% overall, so 10 kW in gives 6.84 kW out.',
      method: [
        'Efficiency η = useful output / input, both in the same unit; x 100 for a percentage. Losses = input - output.',
        'Output from input: output = input x η. Input needed: input = output / η.',
        'Several stages in a row: η = η1 x η2 x η3 ..., each stage passing on its share of what it receives.',
        'Units (NIST SP 811): 1 hp (mechanical) = 745.69987 W, 1 Btu (International Table) = 1,055.0559 J, 1 kWh = 3.6 MJ, 1 kcal = 4,184 J.',
      ],
      limits: [
        'Efficiency is never above 100% for a conversion of energy; a heat pump\'s coefficient of performance above 1 is a different ratio, because it moves heat rather than converting it.',
        'A rated efficiency holds at one operating point. Motors, engines and pumps are usually less efficient at part load, so measured values over a real duty cycle are lower.',
      ],
      examples: [
        { id: 'motor', title: 'A motor: 10 kW in, 7.5 kW out', input: { mode: 'ratio', output: 7.5, input: 10, unit: 'kw' } },
        { id: 'chain', title: 'Motor 95%, gearbox 90%, pump 80%', input: { mode: 'chain', input: 10, unit: 'kw', stages: [{ label: 's1', eff: 95 }, { label: 's2', eff: 90 }, { label: 's3', eff: 80 }] } },
        { id: 'input-needed', title: 'Input needed for 100 hp at 85%', input: { mode: 'input', output: 100, efficiency: 85, unit: 'hp' } },
      ],
      related: ['hp-to-kw', 'energy-converter', 'watt-hour-calculator', 'potential-energy-calculator'],
    },
    // ---- 5. Momentum ---------------------------------------------------------------------------
    {
      ...common, id: 'PM005', slug: 'momentum-calculator', fn: 'pmMomentum',
      sources: [NIST],
      name: 'Momentum Calculator', line: 'p = m v, and collisions that conserve it',
      title: 'Momentum Calculator: p = mv and Collisions | LIVDAR',
      description: 'Momentum p = m v solved for momentum, mass or velocity, plus head on collisions: velocities after a sticking (inelastic) or bouncing (elastic) impact and energy lost.',
      h1: 'Momentum calculator',
      intro: 'Find one of momentum, mass and velocity, or switch to a collision of two objects along a line. Velocities carry a sign: use a negative value for an object moving the other way.',
      inputs: [
        f('mode', 'select', { label: 'Calculation', default: 'single', options: opts([['single', 'Momentum of one object (p = m v)'], ['collision', 'Collision of two objects']]) }),
        f('find', 'select', { label: 'Find', default: 'p', options: opts([['p', 'Momentum'], ['m', 'Mass'], ['v', 'Velocity']]), ...when('mode', 'single') }),
        f('mass', 'number', { label: 'Mass', default: 1500, exclusiveMin: 0, max: PM_MOM_MAX.mass, ...when('mode', 'single') }),
        f('velocity', 'number', { label: 'Velocity', default: 20, min: -PM_MOM_MAX.speed, max: PM_MOM_MAX.speed, ...when('mode', 'single') }),
        f('momentum', 'number', { label: 'Momentum', default: 30000, min: -PM_MOM_MAX.momentum, max: PM_MOM_MAX.momentum, ...when('mode', 'single') }),
        f('pUnit', 'select', { label: 'Momentum unit', default: 'kgms', options: opts([['kgms', 'kilogram metres per second (kg m/s, N s)'], ['lbfts', 'pound feet per second (lb ft/s)']]), presets: { kgms: { momentum: 30000 }, lbfts: { momentum: 217000 } }, ...when('mode', 'single') }),
        f('m1', 'number', { label: 'Mass of object 1', default: 1500, exclusiveMin: 0, max: PM_MOM_MAX.mass, ...when('mode', 'collision') }),
        f('v1', 'number', { label: 'Velocity of object 1 before', default: 20, min: -PM_MOM_MAX.speed, max: PM_MOM_MAX.speed, ...when('mode', 'collision') }),
        f('m2', 'number', { label: 'Mass of object 2', default: 1000, exclusiveMin: 0, max: PM_MOM_MAX.mass, ...when('mode', 'collision') }),
        f('v2', 'number', { label: 'Velocity of object 2 before', default: 0, min: -PM_MOM_MAX.speed, max: PM_MOM_MAX.speed, ...when('mode', 'collision') }),
        f('kind', 'select', { label: 'Kind of collision', default: 'inelastic', options: opts([['inelastic', 'Perfectly inelastic (they stick together)'], ['elastic', 'Elastic (they bounce, no energy lost)']]), ...when('mode', 'collision') }),
        f('mUnit', 'select', { label: 'Mass unit', default: 'kg', options: MASSES, presets: { kg: { mass: 1500, m1: 1500, m2: 1000 }, g: { mass: 150, m1: 150, m2: 100 }, t: { mass: 1.5, m1: 1.5, m2: 1 }, lb: { mass: 3300, m1: 3300, m2: 2200 } } }),
        f('vUnit', 'select', { label: 'Velocity unit', default: 'ms', options: SPEEDS, presets: { kmh: { velocity: 72, v1: 72, v2: 0 }, mph: { velocity: 45, v1: 45, v2: 0 }, ms: { velocity: 20, v1: 20, v2: 0 }, fts: { velocity: 66, v1: 66, v2: 0 }, kn: { velocity: 39, v1: 39, v2: 0 } } }),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [
          q('momentum', 'Momentum (total)'), q('momentumUs', 'Momentum in lb ft/s'), q('mass', 'Mass'), q('velocity', 'Velocity'), q('energy', 'Kinetic energy'),
          q('v1After', 'Velocity of object 1 after'), q('v2After', 'Velocity of object 2 after'), q('keBefore', 'Kinetic energy before'), q('keAfter', 'Kinetic energy after'),
          { path: 'keLost', format: 'pct', label: 'Kinetic energy lost' },
        ],
        table: steps,
      },
      answer: 'Momentum is mass times velocity. A 1,500 kg car at 20 m/s (72 km/h) carries p = 1,500 x 20 = 30,000 kg m/s. If it runs into a stationary 1,000 kg car and the two lock together, momentum is conserved: they move off at 30,000 / 2,500 = 12 m/s, and 40% of the kinetic energy turns into deformation and heat.',
      method: [
        'One object: p = m x v, m = p / v and v = p / m, with m in kg and v in m/s giving kg m/s (the same as newton seconds). Kinetic energy E = p² / (2m) = 1/2 m v².',
        'Collision along a line: the total momentum m1 v1 + m2 v2 is the same before and after.',
        'Perfectly inelastic (stick together): v = (m1 v1 + m2 v2) / (m1 + m2). Elastic (bounce, kinetic energy kept): v1\' = ((m1 - m2) v1 + 2 m2 v2) / (m1 + m2) and v2\' = ((m2 - m1) v2 + 2 m1 v1) / (m1 + m2).',
        'Units (NIST SP 811): 1 lb = 0.45359237 kg, 1 ft = 0.3048 m, 1 lb ft/s = 0.138255 kg m/s, 1 mph = 0.44704 m/s, 1 km/h = 1/3.6 m/s.',
      ],
      limits: [
        'Real collisions lie between the two cases; a coefficient of restitution between 0 and 1 describes them. Friction, braking and glancing (two dimensional) impacts are not modelled.',
        'This is a physics calculation, not a crash reconstruction or an assessment of injury risk.',
      ],
      examples: [
        { id: 'car', title: 'A 1,500 kg car at 20 m/s', input: { mode: 'single', find: 'p', mass: 1500, mUnit: 'kg', velocity: 20, vUnit: 'ms' } },
        { id: 'crash', title: '1,500 kg at 20 m/s hits a stationary 1,000 kg car, they stick', input: { mode: 'collision', kind: 'inelastic', m1: 1500, v1: 20, m2: 1000, v2: 0, mUnit: 'kg', vUnit: 'ms' } },
        { id: 'billiards', title: 'Billiard balls: 170 g at 2 m/s hits an equal ball at rest', input: { mode: 'collision', kind: 'elastic', m1: 170, v1: 2, m2: 170, v2: 0, mUnit: 'g', vUnit: 'ms' } },
      ],
      related: ['kinetic-energy-calculator', 'force-calculator', 'acceleration-calculator', 'braking-distance-calculator'],
    },
    // ---- 6. Centripetal force -----------------------------------------------------------------
    {
      ...common, id: 'PM006', slug: 'centripetal-force-calculator', fn: 'pmCentripetal',
      sources: [NIST],
      name: 'Centripetal Force Calculator', line: 'F = m v² / r, from speed, rpm or period',
      title: 'Centripetal Force Calculator: F = mv² / r | LIVDAR',
      description: 'Centripetal force and acceleration on a circle from speed, rpm or period, with g-force, the friction a flat curve needs and the bank angle that needs none.',
      h1: 'Centripetal force calculator',
      intro: 'Enter the mass, the radius of the circle and how fast the object goes round. For a car on a curve, the extra results show the friction the tyres must supply and the bank angle that would need none.',
      inputs: [
        f('mass', 'number', { label: 'Mass', default: 1500, exclusiveMin: 0, max: PM_CF_MAX.mass }),
        f('mUnit', 'select', { label: 'Mass unit', default: 'kg', options: MASSES, presets: { kg: { mass: 1500 }, g: { mass: 500 }, t: { mass: 1.5 }, lb: { mass: 3300 } } }),
        f('radius', 'number', { label: 'Radius of the circle', default: 50, exclusiveMin: 0, max: PM_CF_MAX.radius }),
        f('rUnit', 'select', { label: 'Radius unit', default: 'm', options: opts([['m', 'metres (m)'], ['cm', 'centimetres (cm)'], ['km', 'kilometres (km)'], ['ft', 'feet (ft)'], ['in', 'inches (in)'], ['mi', 'miles (mi)']]), presets: { m: { radius: 50 }, cm: { radius: 50 }, km: { radius: 0.05 }, ft: { radius: 165 }, in: { radius: 20 }, mi: { radius: 0.03 } } }),
        f('given', 'select', { label: 'How fast it goes round', default: 'speed', options: opts([['speed', 'Speed along the circle'], ['rpm', 'Revolutions per minute'], ['period', 'Time for one turn']]) }),
        f('speed', 'number', { label: 'Speed', default: 50, exclusiveMin: 0, max: PM_CF_MAX.speed, ...when('given', 'speed') }),
        f('vUnit', 'select', { label: 'Speed unit', default: 'kmh', options: SPEEDS, presets: { kmh: { speed: 50 }, mph: { speed: 30 }, ms: { speed: 13.9 }, fts: { speed: 46 }, kn: { speed: 27 } }, ...when('given', 'speed') }),
        f('rpm', 'number', { label: 'Revolutions per minute', suffix: 'rpm', default: 30, exclusiveMin: 0, max: PM_CF_MAX.rpm, ...when('given', 'rpm') }),
        f('period', 'number', { label: 'Time for one turn', suffix: 's', default: 2, exclusiveMin: 0, max: PM_CF_MAX.period, ...when('given', 'period') }),
      ],
      output: {
        headline: q('result', 'Centripetal force'),
        stats: [
          q('lbf', 'Force in pounds force'), q('kgf', 'Force in kilograms force'), q('accel', 'Centripetal acceleration'), q('accelG', 'Acceleration in g'),
          q('speed', 'Speed'), q('speedKmh', 'Speed in km/h'), q('speedMph', 'Speed in mph'),
          q('omega', 'Angular velocity'), q('rpm', 'Revolutions per minute'), q('period', 'Time for one turn'),
          { path: 'friction', format: 'num3', label: 'Friction coefficient needed on a flat road' }, q('bank', 'Bank angle that needs no friction'),
        ],
        table: steps,
      },
      answer: 'A 1,500 kg car taking a curve of 50 m radius at 50 km/h (13.89 m/s) needs a centripetal force of F = m x v² / r = 1,500 x 13.89² / 50 = 5,787 N. That is an acceleration of 3.86 m/s² (0.39 g), so the tyres must grip with a friction coefficient of at least 0.39, or the road must be banked at 21.5° to need no friction at all.',
      method: [
        'Centripetal acceleration a = v² / r = ω² x r, pointing to the centre of the circle; force F = m x a = m x v² / r.',
        'From rpm: ω = rpm x 2π / 60 and v = ω x r. From the time for one turn T: v = 2π x r / T.',
        'On a flat curve, friction supplies the force, so the coefficient needed is μ = a / g. On a curve banked at angle θ with no friction, tan θ = v² / (r g). g = 9.80665 m/s².',
        'Units (NIST SP 811): 1 lb = 0.45359237 kg, 1 ft = 0.3048 m, 1 lbf = 4.4482216 N, 1 kgf = 9.80665 N, 1 mph = 0.44704 m/s.',
      ],
      limits: [
        'The motion is taken as uniform: constant speed on a circle of fixed radius. Speeding up or braking in the curve adds a tangential force not included here.',
        'The friction and bank figures are physics minimums for a point mass; real tyre grip varies with the road, the weather and the load, so they are not safe cornering speeds.',
      ],
      examples: [
        { id: 'car-curve', title: 'A 1,500 kg car at 50 km/h on a 50 m radius curve', input: { mass: 1500, mUnit: 'kg', radius: 50, rUnit: 'm', given: 'speed', speed: 50, vUnit: 'kmh' } },
        { id: 'ball-string', title: 'A 200 g ball on a 1 m string at 2 turns per second', input: { mass: 200, mUnit: 'g', radius: 1, rUnit: 'm', given: 'rpm', rpm: 120 } },
        { id: 'roundabout', title: 'A 3,300 lb car at 20 mph round a 100 ft radius', input: { mass: 3300, mUnit: 'lb', radius: 100, rUnit: 'ft', given: 'speed', speed: 20, vUnit: 'mph' } },
      ],
      related: ['angular-velocity-calculator', 'force-calculator', 'acceleration-calculator', 'kg-to-newtons'],
    },
    // ---- 7. Angular acceleration --------------------------------------------------------------
    {
      ...common, id: 'PM007', slug: 'angular-acceleration-calculator', fn: 'pmAngularAccel',
      sources: [NIST],
      name: 'Angular Acceleration Calculator', line: 'α from a change of rpm, torque or tangential acceleration',
      title: 'Angular Acceleration Calculator: α = Δω / t, τ / I | LIVDAR',
      description: 'Angular acceleration from a change of rotation speed over time, from torque and moment of inertia, or from tangential acceleration, in rad/s², °/s² and rpm per second.',
      h1: 'Angular acceleration calculator',
      intro: 'Choose what you know. From a speed change you also get the number of turns made meanwhile; from torque and moment of inertia you get Newton\'s second law for rotation. The radius gives the acceleration of a point at that distance.',
      inputs: [
        f('mode', 'select', { label: 'Work it out from', default: 'change', options: opts([['change', 'Start and end rotation speed and time'], ['torque', 'Torque and moment of inertia (α = τ / I)'], ['tangential', 'Tangential acceleration at a radius']]) }),
        f('w1', 'number', { label: 'Start rotation speed ω1', default: 0, min: -PM_AA_MAX.rate, max: PM_AA_MAX.rate, ...when('mode', 'change') }),
        f('w2', 'number', { label: 'End rotation speed ω2', default: 3000, min: -PM_AA_MAX.rate, max: PM_AA_MAX.rate, ...when('mode', 'change') }),
        f('wUnit', 'select', { label: 'Rotation speed unit', default: 'rpm', options: RATES, presets: { rpm: { w1: 0, w2: 3000 }, hz: { w1: 0, w2: 50 }, rads: { w1: 0, w2: 314 }, degs: { w1: 0, w2: 18000 } }, ...when('mode', 'change') }),
        f('time', 'number', { label: 'Time', suffix: 's', default: 5, exclusiveMin: 0, max: PM_AA_MAX.time, ...when('mode', 'change') }),
        f('torque', 'number', { label: 'Torque τ', default: 10, min: -PM_AA_MAX.torque, max: PM_AA_MAX.torque, ...when('mode', 'torque') }),
        f('tqUnit', 'select', { label: 'Torque unit', default: 'nm', options: opts([['nm', 'newton metres (N m)'], ['lbfft', 'pound force feet (lbf ft)'], ['lbfin', 'pound force inches (lbf in)']]), presets: { nm: { torque: 10 }, lbfft: { torque: 7.4 }, lbfin: { torque: 89 } }, ...when('mode', 'torque') }),
        f('inertia', 'number', { label: 'Moment of inertia I', default: 0.5, exclusiveMin: 0, max: PM_AA_MAX.inertia, ...when('mode', 'torque') }),
        f('iUnit', 'select', { label: 'Moment of inertia unit', default: 'kgm2', options: opts([['kgm2', 'kg m²'], ['kgcm2', 'kg cm²'], ['lbft2', 'lb ft²'], ['lbin2', 'lb in²']]), presets: { kgm2: { inertia: 0.5 }, kgcm2: { inertia: 5000 }, lbft2: { inertia: 12 }, lbin2: { inertia: 1700 } }, ...when('mode', 'torque') }),
        f('at', 'number', { label: 'Tangential acceleration', default: 2, min: -PM_AA_MAX.at, max: PM_AA_MAX.at, ...when('mode', 'tangential') }),
        f('atUnit', 'select', { label: 'Acceleration unit', default: 'ms2', options: opts([['ms2', 'm/s²'], ['fts2', 'ft/s²'], ['g', 'g (9.80665 m/s²)']]), presets: { ms2: { at: 2 }, fts2: { at: 6.6 }, g: { at: 0.2 } }, ...when('mode', 'tangential') }),
        f('radius', 'number', { label: 'Radius', default: 0.1, exclusiveMin: 0, max: PM_AA_MAX.radius }),
        f('rUnit', 'select', { label: 'Radius unit', default: 'm', options: opts([['m', 'metres (m)'], ['cm', 'centimetres (cm)'], ['mm', 'millimetres (mm)'], ['in', 'inches (in)'], ['ft', 'feet (ft)']]), presets: { m: { radius: 0.1 }, cm: { radius: 10 }, mm: { radius: 100 }, in: { radius: 4 }, ft: { radius: 0.33 } } }),
      ],
      output: {
        headline: q('result', 'Angular acceleration α'),
        stats: [
          q('degs2', 'In degrees per second squared'), q('rpmPerS', 'In rpm gained per second'), q('revs2', 'In revolutions per second squared'),
          q('tangential', 'Tangential acceleration at the radius'), q('turned', 'Turns made during the change'), q('timeToStop', 'Time to stop at this rate, from the end speed'),
        ],
        table: steps,
      },
      answer: 'A motor that goes from 0 to 3,000 rpm in 5 s has an angular acceleration of α = (314.16 - 0) / 5 = 62.8 rad/s², which is 600 rpm gained every second. Meanwhile it makes 125 turns, and a point 10 cm from the axis speeds up at α x r = 6.28 m/s².',
      method: [
        'From a change of rotation speed: α = (ω2 - ω1) / t with ω in rad/s (rpm x 2π / 60). The angle turned meanwhile is θ = (ω1 + ω2) / 2 x t.',
        'From torque: α = τ / I, Newton\'s second law for rotation, with τ in N m and the moment of inertia I in kg m². For a solid disc I = 1/2 m r²; for a thin ring I = m r².',
        'From tangential acceleration: α = a / r. The other way round, a point at radius r has a tangential acceleration a = α x r.',
        'Units (NIST SP 811): 1 lbf ft = 1.3558179 N m, 1 lbf in = 0.1129848 N m, 1 lb ft² = 0.0421401 kg m², 1 lb in² = 0.000292640 kg m².',
      ],
      limits: [
        'The angular acceleration is the average over the time; motors and engines usually accelerate faster at first and slower near their top speed.',
        'With torque, use the net torque: the driving torque minus friction and load torques. The moment of inertia must include everything that turns with the shaft.',
      ],
      examples: [
        { id: 'motor', title: 'A motor from 0 to 3,000 rpm in 5 s', input: { mode: 'change', w1: 0, w2: 3000, wUnit: 'rpm', time: 5, radius: 0.1, rUnit: 'm' } },
        { id: 'flywheel', title: '10 N m on a flywheel of 0.5 kg m²', input: { mode: 'torque', torque: 10, tqUnit: 'nm', inertia: 0.5, iUnit: 'kgm2', radius: 0.3, rUnit: 'm' } },
        { id: 'braking-wheel', title: 'A wheel slowing from 600 to 200 rpm in 4 s', input: { mode: 'change', w1: 600, w2: 200, wUnit: 'rpm', time: 4, radius: 12, rUnit: 'in' } },
      ],
      related: ['angular-velocity-calculator', 'acceleration-calculator', 'foot-pounds-to-newton-meters', 'centripetal-force-calculator'],
    },
    // ---- 8. Braking distance -----------------------------------------------------------------
    {
      ...common, id: 'PM008', slug: 'braking-distance-calculator', fn: 'pmBraking', cta: 'pulse', cta2: 'stay',
      sources: [NIST],
      name: 'Braking Distance Calculator', line: 'Reaction distance plus v² / (2 μ g)',
      title: 'Braking Distance Calculator: Reaction + v² / (2μg) | LIVDAR',
      description: 'Stopping distance from speed as the physics of reaction distance plus braking distance v² / (2 μ g), on a chosen road surface and slope, in metres or feet.',
      h1: 'Braking distance calculator',
      intro: 'A physics estimate of how far a vehicle travels while the driver reacts and then while it brakes. It is not a road safety rule, a legal stopping distance or a guide to safe following distances.',
      inputs: [
        f('speed', 'number', { label: 'Speed', default: 100, exclusiveMin: 0, max: PM_BRAKE_MAX.speed }),
        f('vUnit', 'select', { label: 'Speed unit', default: 'kmh', options: opts([['kmh', 'km/h (distances in metres)'], ['mph', 'mph (distances in feet)']]), presets: { kmh: { speed: 100 }, mph: { speed: 60 } } }),
        f('reaction', 'number', { label: 'Reaction time', suffix: 's', default: 1.5, min: 0, max: PM_BRAKE_MAX.reaction, hint: 'Time from seeing the hazard to the brakes acting.' }),
        f('surface', 'select', { label: 'Road surface (illustrative friction)', default: 'dry', options: opts([['dry', 'Dry asphalt (μ 0.7)'], ['wet', 'Wet asphalt (μ 0.4)'], ['snow', 'Packed snow (μ 0.2)'], ['ice', 'Ice (μ 0.1)'], ['custom', 'My own friction coefficient']]) }),
        f('mu', 'number', { label: 'Friction coefficient μ', default: 0.7, min: 0.05, max: PM_BRAKE_MAX.mu, ...when('surface', 'custom') }),
        f('grade', 'number', { label: 'Slope (uphill positive, downhill negative)', suffix: '%', default: 0, min: -PM_BRAKE_MAX.grade, max: PM_BRAKE_MAX.grade }),
      ],
      output: {
        headline: q('result', 'Total stopping distance'),
        stats: [
          q('reactionDist', 'Reaction distance'), q('brakingDist', 'Braking distance'), q('metres', 'Stopping distance in metres'), q('feet', 'Stopping distance in feet'),
          q('decel', 'Deceleration while braking'), q('decelG', 'Deceleration in g'), q('stopTime', 'Time from hazard to standstill'), q('ms', 'Speed in m/s'),
        ],
        table: { path: 'rows', columns: [{ path: 'speed', label: 'Speed', format: 'qty' }, { path: 'react', label: 'Reaction distance', format: 'qty' }, { path: 'brake', label: 'Braking distance', format: 'qty' }, { path: 'total', label: 'Stopping distance', format: 'qty' }] },
      },
      answer: 'At 100 km/h (27.78 m/s) with a reaction time of 1.5 s, a car covers 41.7 m before the brakes act. Braking on dry asphalt with μ = 0.7 then takes v² / (2 μ g) = 27.78² / (2 x 0.7 x 9.80665) = 56.2 m, for a total of 97.9 m. Twice the speed means four times the braking distance.',
      method: [
        'Reaction distance = v x t_r: the vehicle keeps its speed while the driver perceives the hazard and moves to the brake.',
        'Braking distance = v² / (2 a) with a constant deceleration a = μ x g on level ground. On a slope of G% (angle θ = arctan(G / 100)), a = g x (μ cos θ + sin θ): uphill helps, downhill hurts.',
        'The surface options are round textbook friction values chosen to illustrate the physics (dry 0.7, wet 0.4, packed snow 0.2, ice 0.1); they are a convention, not measurements of any road or tyre. Reaction times used in road design guides are longer than the 1.5 s default, for example 2.5 s in the AASHTO Green Book.',
        'g = 9.80665 m/s²; 1 km/h = 1/3.6 m/s, 1 mph = 0.44704 m/s, 1 ft = 0.3048 m (NIST SP 811).',
      ],
      limits: [
        'This is the textbook physics of a vehicle braking at a constant rate, not a road safety rule. Real stopping distances depend on the driver, the tyres, the brakes, ABS, the load and the road, and can be much longer.',
        'Do not use the result to choose a speed or a following distance; follow the speed limits, the road conditions and the guidance of your local road authority.',
      ],
      examples: [
        { id: 'dry-100', title: '100 km/h on dry asphalt, 1.5 s reaction', input: { speed: 100, vUnit: 'kmh', reaction: 1.5, surface: 'dry', grade: 0 } },
        { id: 'wet-60mph', title: '60 mph on a wet road', input: { speed: 60, vUnit: 'mph', reaction: 1.5, surface: 'wet', grade: 0 } },
        { id: 'snow-downhill', title: '50 km/h on packed snow, 5% downhill', input: { speed: 50, vUnit: 'kmh', reaction: 1.5, surface: 'snow', grade: -5 } },
      ],
      related: ['speed-distance-time-calculator', 'acceleration-calculator', 'kph-to-mph', 'kinetic-energy-calculator'],
    },
    // ---- 9. Engine displacement ---------------------------------------------------------------
    {
      ...common, id: 'PM009', slug: 'engine-displacement-calculator', fn: 'pmDisplacement', cta: 'pulse', cta2: 'areas',
      sources: [NIST],
      name: 'Engine Displacement Calculator', line: 'cc, litres and cubic inches from bore and stroke',
      title: 'Engine Displacement Calculator: cc, Litres, Cubic Inches | LIVDAR',
      description: 'Engine displacement from bore, stroke and cylinders in cc, litres and cubic inches, with the bore to stroke ratio and the compression ratio from chamber volume.',
      h1: 'Engine displacement calculator',
      intro: 'Enter the bore (cylinder diameter) and the stroke (piston travel) in millimetres or inches, and the number of cylinders. Add the combustion chamber volume in cc to get the compression ratio, or leave it at 0.',
      terms: {
        square: 'Square (bore equals stroke)',
        oversquare: 'Oversquare (bore larger than stroke)',
        undersquare: 'Undersquare (stroke longer than bore)',
      },
      inputs: [
        f('bore', 'number', { label: 'Bore (cylinder diameter)', default: 86, exclusiveMin: 0, max: PM_ENGINE_MAX.size }),
        f('stroke', 'number', { label: 'Stroke (piston travel)', default: 86, exclusiveMin: 0, max: PM_ENGINE_MAX.size }),
        f('unit', 'select', { label: 'Unit of bore and stroke', default: 'mm', options: opts([['mm', 'millimetres (mm)'], ['cm', 'centimetres (cm)'], ['in', 'inches (in)']]), presets: { mm: { bore: 86, stroke: 86 }, cm: { bore: 8.6, stroke: 8.6 }, in: { bore: 3.39, stroke: 3.39 } } }),
        f('cylinders', 'integer', { label: 'Number of cylinders', default: 4, min: 1, max: PM_ENGINE_MAX.cylinders }),
        f('chamber', 'number', { label: 'Clearance volume per cylinder (0 if unknown)', suffix: 'cc', default: 0, min: 0, max: PM_ENGINE_MAX.chamber, hint: 'Combustion chamber, head gasket and piston volume above the piston at top dead centre.' }),
      ],
      output: {
        headline: q('result', 'Displacement'),
        stats: [
          q('litres', 'In litres'), q('cubicInches', 'In cubic inches'), q('perCylinder', 'Per cylinder'),
          { path: 'ratio', format: 'num3', label: 'Bore to stroke ratio' }, { path: 'shape', format: 'term', label: 'Engine shape' },
          q('compression', 'Compression ratio'), q('pistonArea', 'Piston area'),
        ],
        table: steps,
      },
      answer: 'Engine displacement is π / 4 x bore² x stroke x cylinders. Four cylinders of 86 mm bore and 86 mm stroke give π / 4 x 8.6² x 8.6 = 499.6 cc each, 1,998 cc in all: a 2.0 litre engine, or 121.9 cubic inches. A V8 with a 4.00 in bore and a 3.48 in stroke displaces 349.8 cubic inches, 5.7 litres.',
      method: [
        'Piston area A = π / 4 x bore². Swept volume of one cylinder V1 = A x stroke; displacement = V1 x number of cylinders.',
        'With bore and stroke in centimetres the volume is in cm³, the same as cc; 1 litre = 1,000 cc and 1 cubic inch = 16.387064 cc exactly (1 in = 2.54 cm, NIST SP 811).',
        'Compression ratio = (V1 + Vc) / Vc, where Vc is the clearance volume left above the piston at top dead centre (chamber, gasket and piston dish or dome).',
        'Bore to stroke ratio: above 1 the engine is oversquare (usually revs higher), below 1 undersquare (usually more torque low down).',
      ],
      limits: [
        'Makers quote displacement rounded and sometimes from nominal rather than measured dimensions, so a few cc of difference from the brochure figure is normal.',
        'Rotary (Wankel) engines and two strokes with ports are not described by this formula in the same way, and the compression ratio here is the static, geometric one, not the effective ratio after valve timing.',
      ],
      examples: [
        { id: 'two-litre', title: 'Four cylinders, 86 x 86 mm, 50 cc chamber', input: { bore: 86, stroke: 86, unit: 'mm', cylinders: 4, chamber: 50 } },
        { id: 'v8-350', title: 'V8, 4.00 in bore, 3.48 in stroke', input: { bore: 4, stroke: 3.48, unit: 'in', cylinders: 8, chamber: 0 } },
        { id: 'single', title: 'A single cylinder of 100 x 63.5 mm', input: { bore: 100, stroke: 63.5, unit: 'mm', cylinders: 1, chamber: 0 } },
      ],
      related: ['cubic-centimeters-to-liters', 'cubic-inches-to-gallons', 'hp-to-kw', 'tire-size-calculator'],
    },
    // ---- 10. Escape velocity -------------------------------------------------------------------
    {
      ...common, id: 'PM010', slug: 'escape-velocity-calculator', fn: 'pmEscape',
      sources: [IAU_2015, NASA_MOON, NASA_MARS, NIST_G, NIST],
      name: 'Escape Velocity Calculator', line: 'v = √(2GM / r) for planets, the Sun or any body',
      title: 'Escape Velocity Calculator: Earth, Moon, Mars, Sun | LIVDAR',
      description: 'Escape velocity v = √(2GM / r) from the Earth, Moon, Mars, Jupiter, the Sun or any mass and radius, at the surface or a height above it, with orbit speed.',
      h1: 'Escape velocity calculator',
      intro: 'Pick a body or enter your own mass and radius. Add a height to get the escape velocity from an orbit or a mountain top; the circular orbit speed at the same distance is shown too.',
      inputs: [
        f('body', 'select', { label: 'Body', default: 'earth', options: opts([['earth', 'Earth'], ['moon', 'Moon'], ['mars', 'Mars'], ['jupiter', 'Jupiter'], ['sun', 'Sun'], ['custom', 'My own mass and radius']]) }),
        f('mass', 'number', { label: 'Mass', default: 1, exclusiveMin: 0, max: PM_ESC_MAX.mass, hint: 'Large numbers can be typed as 5.97e24.', ...when('body', 'custom') }),
        f('mUnit', 'select', { label: 'Mass unit', default: 'earth', options: opts([['earth', 'Earth masses'], ['kg', 'kilograms (kg)'], ['jupiter', 'Jupiter masses'], ['sun', 'solar masses']]), presets: { earth: { mass: 1 }, kg: { mass: 5.97e24 }, jupiter: { mass: 1 }, sun: { mass: 1 } }, ...when('body', 'custom') }),
        f('radius', 'number', { label: 'Radius', default: 6378.1, exclusiveMin: 0, max: PM_ESC_MAX.radius, ...when('body', 'custom') }),
        f('rUnit', 'select', { label: 'Radius unit', default: 'km', options: opts([['km', 'kilometres (km)'], ['mi', 'miles (mi)'], ['earth', 'Earth radii']]), presets: { km: { radius: 6378.1 }, mi: { radius: 3963.2 }, earth: { radius: 1 } }, ...when('body', 'custom') }),
        f('altitude', 'number', { label: 'Height above the surface', default: 0, min: 0, max: PM_ESC_MAX.altitude }),
        f('hUnit', 'select', { label: 'Height unit', default: 'km', options: opts([['km', 'kilometres (km)'], ['mi', 'miles (mi)']]), presets: { km: { altitude: 0 }, mi: { altitude: 0 } } }),
      ],
      output: {
        headline: q('result', 'Escape velocity'),
        stats: [
          q('ms', 'In metres per second'), q('kmh', 'In km/h'), q('mph', 'In mph'), q('mis', 'In miles per second'),
          q('orbit', 'Circular orbit speed at that distance'), q('gravity', 'Gravity at that distance'), q('distance', 'Distance from the centre'),
          t('massSci', 'Mass'), t('gm', 'GM (standard gravitational parameter)'), { path: 'vsEarth', format: 'num2', label: 'Times the escape velocity from the Earth\'s surface' },
          { path: 'lightShare', format: 'pct', label: 'Share of the speed of light' },
        ],
        table: steps,
      },
      answer: 'Escape velocity is √(2GM / r). From the Earth\'s surface (GM = 3.986004 x 10^14 m³/s², r = 6,378.1 km) it is √(2 x 3.986004 x 10^14 / 6,378,100) = 11.18 km/s, about 40,250 km/h. The Moon needs 2.38 km/s, Mars 5.02 km/s, Jupiter 59.5 km/s and the surface of the Sun 617.7 km/s.',
      method: [
        'v = √(2 x G x M / r), where r is the distance from the centre: the radius plus any height. G x M (written GM) is known far more precisely than G or M on their own, so named bodies use GM directly.',
        'Earth: GM = 3.986004 x 10^14 m³/s², equatorial radius 6,378.1 km. Jupiter: 1.2668653 x 10^17 m³/s², 71,492 km. Sun: 1.3271244 x 10^20 m³/s², 695,700 km. All IAU 2015 nominal values (Resolution B3).',
        'Moon: GM = 4.9028 x 10^12 m³/s², equatorial radius 1,738.1 km (NASA Moon Fact Sheet). Mars: 4.2828 x 10^13 m³/s², 3,396.2 km (NASA Mars Fact Sheet).',
        'Your own body: GM = G x M with G = 6.67430 x 10^-11 m³/(kg s²) (CODATA 2018). The speed of a circular orbit at the same distance is √(GM / r), the escape velocity divided by √2.',
      ],
      limits: [
        'This is the speed needed to coast away with no further thrust, ignoring air drag, the body\'s rotation and the pull of other bodies (escaping the Earth is not escaping the Sun). Rockets reach space by burning for minutes, not by being thrown at this speed.',
        'Newtonian gravity: when the result approaches the speed of light, as for neutron stars and black holes, general relativity is needed and this formula no longer applies.',
      ],
      examples: [
        { id: 'earth', title: 'From the Earth\'s surface', input: { body: 'earth', altitude: 0, hUnit: 'km' } },
        { id: 'orbit-400', title: 'From a 400 km orbit around the Earth', input: { body: 'earth', altitude: 400, hUnit: 'km' } },
        { id: 'custom', title: 'A planet of 5 Earth masses and 1.6 Earth radii', input: { body: 'custom', mass: 5, mUnit: 'earth', radius: 1.6, rUnit: 'earth', altitude: 0, hUnit: 'km' } },
      ],
      related: ['gravitational-force-calculator', 'free-fall-calculator', 'kinetic-energy-calculator', 'force-calculator'],
    },
    // ---- 11. Lever -------------------------------------------------------------------------------
    {
      ...common, id: 'PM011', slug: 'lever-calculator', fn: 'pmLever',
      sources: [NIST],
      name: 'Lever Calculator', line: 'Effort, load and arms by the law of the lever',
      title: 'Lever Calculator: Effort, Load and Mechanical Advantage | LIVDAR',
      description: 'Balance a lever: effort, load, effort arm or load arm from the other three, for first, second and third class levers, with mechanical advantage and fulcrum force.',
      h1: 'Lever calculator',
      intro: 'Arms are measured from the fulcrum (pivot) to where each force acts. A crowbar or seesaw is a first class lever, a wheelbarrow second class and tweezers or a forearm third class.',
      inputs: [
        f('find', 'select', { label: 'Find', default: 'effort', options: opts([['effort', 'Effort needed'], ['load', 'Load that can be lifted'], ['effortArm', 'Effort arm needed'], ['loadArm', 'Load arm']]) }),
        f('leverClass', 'select', { label: 'Lever class', default: 'first', options: opts([['first', 'First class: fulcrum between load and effort'], ['second', 'Second class: load between fulcrum and effort'], ['third', 'Third class: effort between fulcrum and load']]) }),
        f('load', 'number', { label: 'Load (force to overcome)', default: 100, exclusiveMin: 0, max: PM_LEVER_MAX.force }),
        f('effort', 'number', { label: 'Effort (force applied)', default: 20, exclusiveMin: 0, max: PM_LEVER_MAX.force }),
        f('fUnit', 'select', { label: 'Force unit', default: 'kgf', options: opts([['kgf', 'kilograms of weight (kgf)'], ['n', 'newtons (N)'], ['lbf', 'pounds of weight (lbf)'], ['kn', 'kilonewtons (kN)']]), presets: { kgf: { load: 100, effort: 20 }, n: { load: 1000, effort: 200 }, lbf: { load: 220, effort: 45 }, kn: { load: 1, effort: 0.2 } } }),
        f('loadArm', 'number', { label: 'Load arm (fulcrum to load)', default: 0.25, exclusiveMin: 0, max: PM_LEVER_MAX.arm }),
        f('effortArm', 'number', { label: 'Effort arm (fulcrum to effort)', default: 1.5, exclusiveMin: 0, max: PM_LEVER_MAX.arm }),
        f('dUnit', 'select', { label: 'Length unit', default: 'm', options: opts([['m', 'metres (m)'], ['cm', 'centimetres (cm)'], ['ft', 'feet (ft)'], ['in', 'inches (in)']]), presets: { m: { loadArm: 0.25, effortArm: 1.5 }, cm: { loadArm: 25, effortArm: 150 }, ft: { loadArm: 0.8, effortArm: 5 }, in: { loadArm: 10, effortArm: 60 } } }),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [
          q('effort', 'Effort'), q('load', 'Load'), q('effortN', 'Effort in newtons'), q('loadN', 'Load in newtons'),
          { path: 'advantage', format: 'num2', label: 'Mechanical advantage' }, q('effortArm', 'Effort arm'), q('loadArm', 'Load arm'),
          q('fulcrum', 'Force on the fulcrum'), q('barLength', 'Shortest bar length'), q('moment', 'Moment (torque) about the fulcrum'),
        ],
        table: steps,
      },
      answer: 'On a balanced lever, load x load arm = effort x effort arm. To lift 100 kg with a bar whose fulcrum is 0.25 m from the load and 1.5 m from your hands, you push with 100 x 0.25 / 1.5 = 16.7 kg of force (163 N). The mechanical advantage is 1.5 / 0.25 = 6, and your hands move 6 times as far as the load.',
      method: [
        'Law of the lever (balance of moments): F_load x d_load = F_effort x d_effort. Effort = load x d_load / d_effort; the other three unknowns follow the same way.',
        'Mechanical advantage MA = d_effort / d_load = load / effort. Work is conserved: the effort moves MA times as far as the load.',
        'Force on the fulcrum: effort + load for a first class lever, load - effort for a second class and effort - load for a third class lever.',
        'A kilogram of weight (kgf) is 9.80665 N and a pound of weight (lbf) 4.4482216 N (NIST SP 811), so 100 kg on Earth weighs 980.7 N.',
      ],
      limits: [
        'An ideal lever: rigid, weightless, with forces at right angles to the bar and no friction. A heavy bar adds its own weight at its centre, and forces at an angle act only with their perpendicular part.',
        'The result is the force to hold the load in balance; to start it moving you need slightly more. Check that the bar, the fulcrum and the ground can take the forces safely.',
      ],
      examples: [
        { id: 'crowbar', title: 'Lift 100 kg: load arm 0.25 m, effort arm 1.5 m', input: { find: 'effort', leverClass: 'first', load: 100, fUnit: 'kgf', loadArm: 0.25, effortArm: 1.5, dUnit: 'm' } },
        { id: 'wheelbarrow', title: 'Wheelbarrow: 220 lb load 1 ft from the wheel, handles at 5 ft', input: { find: 'effort', leverClass: 'second', load: 220, fUnit: 'lbf', loadArm: 1, effortArm: 5, dUnit: 'ft' } },
        { id: 'seesaw', title: 'Seesaw: where must a 20 kg child sit to balance 30 kg at 1.5 m?', input: { find: 'effortArm', leverClass: 'first', load: 30, effort: 20, fUnit: 'kgf', loadArm: 1.5, dUnit: 'm' } },
      ],
      related: ['force-calculator', 'kg-to-newtons', 'foot-pounds-to-newton-meters', 'pounds-to-newtons'],
    },
    // ---- 12. Terminal velocity -------------------------------------------------------------------
    {
      ...common, id: 'PM012', slug: 'terminal-velocity-calculator', fn: 'pmTerminal',
      sources: [NASA_DRAG, US_ATMOS, NIST],
      name: 'Terminal Velocity Calculator', line: 'Top falling speed with air drag',
      title: 'Terminal Velocity Calculator: Falling Speed With Drag | LIVDAR',
      description: 'Terminal velocity of a falling object from its mass, size and shape in air at altitudes to 20 km, with the time and distance to reach it and its speed by second.',
      h1: 'Terminal velocity calculator',
      intro: 'Enter the mass, the size seen from below (a diameter, or the frontal area) and the shape, which sets the drag coefficient Cd. The table shows how the speed builds up from rest.',
      inputs: [
        f('mass', 'number', { label: 'Mass', default: 0.145, exclusiveMin: 0, max: PM_TV_MAX.mass }),
        f('mUnit', 'select', { label: 'Mass unit', default: 'kg', options: opts([['kg', 'kilograms (kg)'], ['g', 'grams (g)'], ['lb', 'pounds (lb)']]), presets: { kg: { mass: 0.145 }, g: { mass: 145 }, lb: { mass: 0.32 } } }),
        f('sizeBy', 'select', { label: 'Size given as', default: 'diameter', options: opts([['diameter', 'Diameter (round cross section)'], ['area', 'Frontal area']]) }),
        f('diameter', 'number', { label: 'Diameter', default: 7.4, exclusiveMin: 0, max: PM_TV_MAX.diameter, ...when('sizeBy', 'diameter') }),
        f('dUnit', 'select', { label: 'Diameter unit', default: 'cm', options: opts([['cm', 'centimetres (cm)'], ['mm', 'millimetres (mm)'], ['m', 'metres (m)'], ['in', 'inches (in)'], ['ft', 'feet (ft)']]), presets: { cm: { diameter: 7.4 }, mm: { diameter: 74 }, m: { diameter: 0.074 }, in: { diameter: 2.9 }, ft: { diameter: 0.24 } }, ...when('sizeBy', 'diameter') }),
        f('area', 'number', { label: 'Frontal area', default: 0.5, exclusiveMin: 0, max: PM_TV_MAX.area, ...when('sizeBy', 'area') }),
        f('aUnit', 'select', { label: 'Area unit', default: 'm2', options: opts([['m2', 'square metres (m²)'], ['cm2', 'square centimetres (cm²)'], ['ft2', 'square feet (ft²)'], ['in2', 'square inches (in²)']]), presets: { m2: { area: 0.5 }, cm2: { area: 5000 }, ft2: { area: 5.4 }, in2: { area: 775 } }, ...when('sizeBy', 'area') }),
        f('shape', 'select', { label: 'Shape (typical drag coefficient)', default: 'sphere', options: opts([['sphere', 'Sphere (Cd 0.47)'], ['halfSphere', 'Half sphere, round side first (Cd 0.42)'], ['cone', 'Cone, point first (Cd 0.5)'], ['cube', 'Cube, face first (Cd 1.05)'], ['longCylinder', 'Long cylinder, side on (Cd 0.82)'], ['shortCylinder', 'Short cylinder, end first (Cd 1.15)'], ['flatPlate', 'Flat plate, face on (Cd 1.28)'], ['streamlined', 'Streamlined body (Cd 0.04)'], ['custom', 'My own drag coefficient']]) }),
        f('cd', 'number', { label: 'Drag coefficient Cd', default: 1, exclusiveMin: 0, max: PM_TV_MAX.cd, ...when('shape', 'custom') }),
        f('altitude', 'number', { label: 'Altitude', default: 0, min: 0, max: PM_TV_MAX.altitude }),
        f('hUnit', 'select', { label: 'Altitude unit', default: 'm', options: opts([['m', 'metres (m)'], ['ft', 'feet (ft)']]), presets: { m: { altitude: 0 }, ft: { altitude: 0 } } }),
      ],
      output: {
        headline: q('result', 'Terminal velocity'),
        stats: [
          q('ms', 'In m/s'), q('kmh', 'In km/h'), q('mph', 'In mph'), q('t90', 'Time to reach 90% of it'), q('d90', 'Distance fallen by then'),
          { path: 'density', format: 'num3', label: 'Air density used (kg/m³)' }, q('area', 'Frontal area'), { path: 'cd', format: 'num2', label: 'Drag coefficient Cd' }, q('dragArea', 'Drag area Cd x A'), q('weight', 'Weight (equals the drag at terminal velocity)'),
        ],
        table: { path: 'rows', columns: [{ path: 't', label: 'Time from release', format: 'qty' }, { path: 'speed', label: 'Speed', format: 'qty' }, { path: 'share', label: 'Share of terminal velocity', format: 'pct' }, { path: 'fallen', label: 'Distance fallen', format: 'qty' }] },
      },
      answer: 'Terminal velocity is √(2 m g / (ρ A Cd)). A baseball of 0.145 kg and 7.4 cm diameter (A = 0.0043 m², Cd 0.47 for a sphere) in sea level air (ρ = 1.225 kg/m³) reaches √(2 x 0.145 x 9.80665 / (1.225 x 0.0043 x 0.47)) = 33.9 m/s, or 122 km/h. It gets to 90% of that after 5.1 s and about 97 m of fall.',
      method: [
        'At terminal velocity the drag 1/2 x ρ x Cd x A x v² equals the weight m x g, so v_t = √(2 m g / (ρ A Cd)). A round cross section of diameter d has A = π d² / 4.',
        'Air density ρ from the standard atmosphere (U.S. Standard Atmosphere 1976, the same as the ICAO standard below 20 km): 1.225 kg/m³ at sea level, falling with altitude as ρ = 1.225 x (1 - 0.0065 h / 288.15)^4.2559 up to 11 km, then exponentially at 216.65 K.',
        'Falling from rest with this drag: v(t) = v_t x tanh(g t / v_t) and the distance d(t) = (v_t² / g) x ln cosh(g t / v_t). 90% of v_t is reached at t = 1.472 x v_t / g.',
        'Drag coefficients are the usual textbook values for simple shapes (sphere 0.47, cube 1.05, flat plate 1.28 as in NASA Glenn\'s table); they are typical values for a range of Reynolds numbers, not exact constants.',
      ],
      limits: [
        'Cd changes with speed and surface: a sphere\'s drag drops sharply above a critical speed, and very small or slow objects (dust, small raindrops) follow a different, linear drag law. Treat results as estimates within about 10 to 20%.',
        'Buoyancy, wind and tumbling are ignored, and the air density is the standard one, not the day\'s weather. A person\'s Cd and area depend strongly on body position, so a skydiver figure is only a rough illustration.',
      ],
      examples: [
        { id: 'baseball', title: 'A baseball: 145 g, 7.4 cm', input: { mass: 145, mUnit: 'g', sizeBy: 'diameter', diameter: 7.4, dUnit: 'cm', shape: 'sphere', altitude: 0 } },
        { id: 'skydiver', title: 'A skydiver of 80 kg, about 0.5 m² and Cd 1.0 (rough assumptions)', input: { mass: 80, mUnit: 'kg', sizeBy: 'area', area: 0.5, aUnit: 'm2', shape: 'custom', cd: 1, altitude: 3000, hUnit: 'm' } },
        { id: 'table-tennis', title: 'A table tennis ball: 2.7 g, 40 mm', input: { mass: 2.7, mUnit: 'g', sizeBy: 'diameter', diameter: 40, dUnit: 'mm', shape: 'sphere', altitude: 0 } },
      ],
      related: ['free-fall-calculator', 'kinetic-energy-calculator', 'density-calculator', 'kph-to-mph'],
    },
    // ---- 13. Thermal expansion ---------------------------------------------------------------------
    {
      ...common, id: 'PM013', slug: 'thermal-expansion-calculator', fn: 'pmThermal',
      sources: [KELL, NIST],
      name: 'Thermal Expansion Calculator', line: 'ΔL = α L ΔT and volume expansion',
      title: 'Thermal Expansion Calculator: Linear and Volume | LIVDAR',
      description: 'How much a length, area or volume grows with temperature: ΔL = α L ΔT for metals, glass and concrete, and volume expansion of water, petrol and other liquids.',
      h1: 'Thermal expansion calculator',
      intro: 'Pick linear, area or volume expansion and a material, or enter your own coefficient. A temperature drop gives a negative change: the part shrinks. Liquids can only be calculated by volume.',
      inputs: [
        f('mode', 'select', { label: 'Expansion of', default: 'linear', options: opts([['linear', 'Length (linear)'], ['area', 'Area'], ['volume', 'Volume']]) }),
        f('material', 'select', {
          label: 'Material (typical coefficient, x 10^-6 per °C)', default: 'steel',
          options: opts([
            ['steel', 'Carbon steel (α 12)'], ['stainless', 'Stainless steel, austenitic (α 17.3)'], ['aluminium', 'Aluminium (α 23.1)'], ['copper', 'Copper (α 16.5)'], ['brass', 'Brass (α 19)'],
            ['glass', 'Soda lime glass (α 9)'], ['borosilicate', 'Borosilicate glass (α 3.3)'], ['concrete', 'Concrete (α 12)'], ['invar', 'Invar (α 1.2)'], ['pvc', 'PVC, rigid (α 52)'],
            ['water', 'Water, from its density (volume only, 0 to 100 °C)'], ['ethanol', 'Ethanol (β 1,100, volume only)'], ['petrol', 'Petrol or gasoline (β 950, volume only)'], ['mercury', 'Mercury (β 182, volume only)'],
            ['custom', 'My own coefficient'],
          ]),
        }),
        f('coef', 'number', { label: 'Coefficient (α for length and area, β for volume), x 10^-6', default: 12, min: -PM_TE_MAX.coef, max: PM_TE_MAX.coef, ...when('material', 'custom') }),
        f('coefUnit', 'select', { label: 'Coefficient per', default: 'perC', options: opts([['perC', 'per °C (or per K)'], ['perF', 'per °F']]), ...when('material', 'custom') }),
        f('length', 'number', { label: 'Original length', default: 10, exclusiveMin: 0, max: PM_TE_MAX.size, ...when('mode', 'linear') }),
        f('area', 'number', { label: 'Original area (in the length unit squared)', default: 1, exclusiveMin: 0, max: PM_TE_MAX.size, ...when('mode', 'area') }),
        f('lUnit', 'select', { label: 'Length unit', default: 'm', options: opts([['m', 'metres (m)'], ['mm', 'millimetres (mm)'], ['cm', 'centimetres (cm)'], ['in', 'inches (in)'], ['ft', 'feet (ft)']]), presets: { m: { length: 10, area: 1 }, mm: { length: 1000, area: 10000 }, cm: { length: 100, area: 10000 }, in: { length: 400, area: 1550 }, ft: { length: 33, area: 10.8 } }, ...when('mode', 'linear', 'area') }),
        f('volume', 'number', { label: 'Original volume', default: 50, exclusiveMin: 0, max: PM_TE_MAX.size, ...when('mode', 'volume') }),
        f('vUnit', 'select', { label: 'Volume unit', default: 'l', options: opts([['l', 'litres (L)'], ['ml', 'millilitres (mL)'], ['m3', 'cubic metres (m³)'], ['gal', 'US gallons'], ['ft3', 'cubic feet (ft³)'], ['in3', 'cubic inches (in³)']]), presets: { l: { volume: 50 }, ml: { volume: 500 }, m3: { volume: 0.05 }, gal: { volume: 13 }, ft3: { volume: 1.8 }, in3: { volume: 3000 } }, ...when('mode', 'volume') }),
        f('t1', 'number', { label: 'Start temperature', default: 20, max: PM_TE_MAX.temp }),
        f('t2', 'number', { label: 'End temperature', default: 60, max: PM_TE_MAX.temp }),
        f('tUnit', 'select', { label: 'Temperature unit', default: 'c', options: opts([['c', 'degrees Celsius (°C)'], ['f', 'degrees Fahrenheit (°F)'], ['k', 'kelvin (K)']]), presets: { c: { t1: 20, t2: 60 }, f: { t1: 68, t2: 140 }, k: { t1: 293.15, t2: 333.15 } } }),
      ],
      output: {
        headline: q('result', 'Change in size'),
        stats: [
          q('final', 'New size'), q('finalFine', 'New size in mm, mm² or mL'), { path: 'percent', format: 'pct', label: 'Change in percent' }, q('mm', 'Change in millimetres'), q('inches', 'Change in inches'), q('litres', 'Change in litres'),
          q('dT', 'Temperature change'), q('dTf', 'Temperature change in °F'), q('coef', 'Coefficient used'),
        ],
        table: steps,
      },
      answer: 'Linear thermal expansion is ΔL = α x L0 x ΔT. A 10 m steel rail (α about 12 x 10^-6 per °C) warming from 20 °C to 60 °C grows by 12 x 10^-6 x 10 x 40 = 0.0048 m, or 4.8 mm. Water expands far more: 200 L heated from 15 °C to 60 °C gains about 3.2 L, 1.6% of its volume.',
      method: [
        'Length: ΔL = α x L0 x ΔT. Area: ΔA = 2α x A0 x ΔT. Volume of a solid: ΔV = 3α x V0 x ΔT, for a material that expands equally in every direction. Liquids: ΔV = β x V0 x ΔT with their own volume coefficient β.',
        'A temperature difference of 1 °C equals 1 K and 1.8 °F; a coefficient per °F is 1.8 times smaller than the same coefficient per °C.',
        'Coefficients offered are typical values near room temperature from engineering handbooks (x 10^-6 per °C): carbon steel 12, stainless steel 17.3, aluminium 23.1, copper 16.5, brass 19, soda lime glass 9, borosilicate glass 3.3, concrete 12, Invar 1.2, rigid PVC 52; liquids β: ethanol 1,100, petrol 950, mercury 182.',
        'Water is computed from its density at the two temperatures (Kell 1975, 0 to 100 °C at 1 atm), because its expansion changes strongly with temperature and reverses below 4 °C: ΔV = V0 x (ρ1 / ρ2 - 1).',
      ],
      limits: [
        'Coefficients vary with the exact alloy, grade, moisture (concrete, wood) and temperature; the presets are typical values, not specifications. For engineering design use the figure from the material\'s datasheet or standard.',
        'The linear formula holds for moderate temperature changes. Parts that are restrained cannot expand freely and build up stress instead; water near freezing and any change of phase (melting, boiling) are outside this model.',
      ],
      examples: [
        { id: 'steel-rail', title: 'A 10 m steel rail from 20 °C to 60 °C', input: { mode: 'linear', material: 'steel', length: 10, lUnit: 'm', t1: 20, t2: 60, tUnit: 'c' } },
        { id: 'hot-water', title: '200 L of water heated from 15 °C to 60 °C', input: { mode: 'volume', material: 'water', volume: 200, vUnit: 'l', t1: 15, t2: 60, tUnit: 'c' } },
        { id: 'aluminium-ft', title: 'A 20 ft aluminium gutter from 32 °F to 120 °F', input: { mode: 'linear', material: 'aluminium', length: 20, lUnit: 'ft', t1: 32, t2: 120, tUnit: 'f' } },
      ],
      related: ['celsius-to-fahrenheit', 'celsius-to-kelvin', 'density-calculator', 'liters-to-gallons'],
    },
  ];
}

export const ART = {
  'gravitational-force-calculator': ['the pull of gravity between two masses', 'two spheres of different sizes joined by curved arrows, a small moon orbiting a planet, a measuring tape between them'],
  'pendulum-calculator': ['how long a pendulum swing takes', 'a pendulum with a round brass bob on a thin rod, a dotted arc of its swing, a stopwatch beside it'],
  'angular-velocity-calculator': ['how fast something spins', 'a spinning wheel with curved motion arrows, a dial gauge, a small vinyl record player'],
  'efficiency-calculator': ['useful output against energy lost', 'an electric motor with a gearbox and a pump, wavy heat lines rising, two arrows of different widths'],
  'momentum-calculator': ['moving objects colliding', 'two toy cars about to bump on a track, two billiard balls, motion streaks'],
  'centripetal-force-calculator': ['the force that keeps things on a curve', 'a small car on a banked circular track, a ball on a string swinging in a circle, a curved arrow to the centre'],
  'angular-acceleration-calculator': ['a rotation speeding up', 'a flywheel with spiral motion lines, an electric drill, a speed dial with a rising needle'],
  'braking-distance-calculator': ['the distance a car needs to stop', 'a car braking on a road with long tyre marks, distance markers along the road, a stopwatch'],
  'engine-displacement-calculator': ['cylinder volume of an engine', 'an engine block cut open showing pistons in cylinders, a calliper measuring a bore, a small measuring jug'],
  'escape-velocity-calculator': ['the speed to leave a planet behind', 'a rocket climbing away from a stylised planet with a dashed escape path, a small moon and stars'],
  'lever-calculator': ['lifting a heavy load with a lever', 'a long bar on a triangular fulcrum lifting a heavy stone block, a seesaw, a wheelbarrow'],
  'terminal-velocity-calculator': ['the top speed of a falling object', 'a baseball and a feather falling with air flow lines, a small parachute, a speed gauge'],
  'thermal-expansion-calculator': ['materials growing when heated', 'a railway track with an expansion gap, a thermometer, a metal bar with arrows on both ends, a kettle'],
};
