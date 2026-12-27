// Family waves: tool definitions (owned by its builder).
//
// Light, sound, electricity, heat and gravity: Earth curvature, three phase
// current, wire size for a voltage drop, time dilation, E = mc², the
// Schwarzschild radius, Snell's law, Carnot efficiency, the Doppler effect,
// redshift, RLC impedance, RMS voltage and TNT equivalent. Ids use the PW
// prefix. HOLD until the owner approves them. No research figures here (this
// repository is public).

import { schemaField as f } from '../../core.js';
import { PW_CURVE_MAX, PW_3P_MAX, PW_WIRE_MAX, PW_TD_MAX, PW_ME_MAX, PW_SR_MAX, PW_MEDIA, PW_N_MAX, PW_CARNOT_MAX, PW_DOP_MAX, PW_Z_MAX, PW_RLC_MAX, PW_RMS_MAX, PW_TNT_MAX } from './engines.js';

const NIST = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };
const CODATA = { name: 'NIST: CODATA values of the fundamental physical constants', url: 'https://physics.nist.gov/cuu/Constants/' };
const NASA_PLANETS = { name: 'NASA Goddard Space Flight Center: Planetary Fact Sheet (metric)', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/' };
const NASA_SUN = { name: 'NASA Goddard Space Flight Center: Sun Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html' };
const NBS_COPPER = { name: 'NBS Handbook 100: Copper Wire Tables (annealed copper standard, AWG diameters)', url: 'https://nvlpubs.nist.gov/nistpubs/Legacy/hb/nbshandbook100.pdf' };
const IEC_STORE = { name: 'IEC webstore: IEC 60028 (copper resistance standard), IEC 60889 (aluminium wire) and IEC 60228 (conductor sizes)', url: 'https://webstore.iec.ch/' };

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const common = { status: 'HOLD', researchDecision: 'RECONCILIATION_2026_12_19_VALIDATED', riskClass: 'low', batch: 26, engineId: 'EVERYDAY', category: 'everyday', family: 'waves' };
const q = (path, label) => ({ path, format: 'qty', label });
const pct = (path, label) => ({ path, format: 'pct', label });
const n3 = (path, label) => ({ path, format: 'num3', label });
const term = (path, label) => ({ path, format: 'term', label });
const t = (path, label) => ({ path, format: 'text', label });
const steps = { path: 'rows', columns: [{ path: 'step', label: 'Step', format: 'term' }, { path: 'value', label: 'Value', format: 'qty' }] };

const MASS_UNITS = opts([['earth', 'Earth masses'], ['sun', 'solar masses'], ['jupiter', 'Jupiter masses'], ['kg', 'kilograms (kg)']]);
const MEDIA = opts([['vacuum', 'Vacuum (1)'], ['air', 'Air (1.000293)'], ['water', 'Water (1.333)'], ['ice', 'Ice (1.309)'], ['ethanol', 'Ethanol (1.361)'], ['acrylic', 'Acrylic, PMMA (1.49)'], ['crown', 'Crown glass (1.52)'], ['polycarbonate', 'Polycarbonate (1.586)'], ['flint', 'Flint glass (1.62)'], ['sapphire', 'Sapphire (1.77)'], ['diamond', 'Diamond (2.417)'], ['custom', 'Other: enter the index']]);
const mediaPresets = (field) => Object.fromEntries(Object.entries(PW_MEDIA).map(([k, n]) => [k, { [field]: n }]));

export function TOOLS() {
  return [
    // ---- 1. Earth curvature ---------------------------------------------------------
    {
      ...common, id: 'PW001', slug: 'earth-curvature-calculator', fn: 'pwEarthCurvature',
      sourceIds: ['nistUnits'], sources: [NIST],
      name: 'Earth Curvature Calculator', line: 'Drop, horizon and hidden height over a distance',
      title: 'Earth Curvature Calculator: Drop and Hidden Height | LIVDAR',
      description: 'How much of a distant ship, island or building the curve of the Earth hides from your eye height, with the drop, the horizon distance and standard refraction.',
      h1: 'Earth curvature calculator',
      intro: 'Enter the distance to the target, your eye height and, if you like, the height of the target. The result is the part hidden below your line of sight, with and without the usual bending of light in the air.',
      inputs: [
        f('units', 'select', { label: 'Units', default: 'metric', options: opts([['metric', 'Metric (km and m)'], ['us', 'US (miles and feet)']]), presets: { metric: { distance: 20, observer: 2, target: 100 }, us: { distance: 12, observer: 6, target: 330 } } }),
        f('distance', 'number', { label: 'Distance to the target (along the surface)', default: 20, exclusiveMin: 0, max: PW_CURVE_MAX.distance }),
        f('observer', 'number', { label: 'Your eye height above the surface', default: 2, min: 0, max: PW_CURVE_MAX.height, hint: 'Standing on a beach is about 1.7 m (5.6 ft).' }),
        f('target', 'number', { label: 'Height of the target (0 to skip)', default: 100, min: 0, max: PW_CURVE_MAX.height }),
        f('refraction', 'select', { label: 'Atmospheric refraction', default: 'standard', options: opts([['standard', 'Standard refraction (k = 0.13)'], ['none', 'None (pure geometry)']]) }),
      ],
      output: {
        headline: q('result', 'Hidden height of the target'),
        stats: [q('visible', 'Part of the target still visible'), pct('hiddenShare', 'Share of the target hidden'), q('horizon', 'Distance to your horizon'), q('hiddenGeo', 'Hidden height, no refraction'), q('hiddenRefr', 'Hidden height, standard refraction'), q('dropGeo', 'Drop below a level line from your feet'), q('dropRefr', 'Drop with standard refraction'), q('bulge', 'Bulge of the surface at mid distance'), q('bulgeRefr', 'Apparent bulge at mid distance (with refraction)'), q('radius', 'Earth radius used')],
        table: { path: 'rows', columns: [{ path: 'distance', label: 'Distance', format: 'qty' }, { path: 'drop', label: 'Drop', format: 'qty' }, { path: 'hiddenGeo', label: 'Hidden, no refraction', format: 'qty' }, { path: 'hiddenRefr', label: 'Hidden, standard refraction', format: 'qty' }] },
      },
      answer: 'Over 10 km the surface falls 7.85 m below a level line from your feet (about d² / 2R). Seen from 2 m above the water, the horizon is 5.05 km away, so the lowest 17.54 m of a target 20 km away is hidden; with standard refraction (k = 0.13) the hidden part shrinks to 14.53 m.',
      method: [
        'The Earth is a sphere of mean radius R = 6,371.0088 km. The drop at a distance d along the surface is R (1 - cos(d / R)), close to d² / 2R: 7.85 m at 10 km, or 8 inches times the miles squared.',
        'Your horizon lies at an arc distance R x arctan(√(h (2R + h)) / R) for an eye height h. Beyond it, a target at distance d hides the height R (1 / cos(x / R) - 1), where x = d minus the horizon distance.',
        'Refraction: air usually bends light slightly downwards, following the curve. The surveying convention k = 0.13 treats this as an Earth of radius R / (1 - k) = 7,323 km; the same formulas then give the apparent drop and hidden height.',
        'The bulge is the height of the surface above the straight line joining two points at sea level d apart, at the middle: R (1 - cos(d / 2R)), about d² / 8R; with refraction, the same formula on the larger radius gives the apparent bulge. Units: 1 mile = 1,609.344 m and 1 ft = 0.3048 m (exact).',
      ],
      limits: [
        'Refraction changes with the temperature profile of the air: over cold water it can lift distant objects far into view, and over hot ground it can hide more. k = 0.13 is a convention for average conditions, not a measurement.',
        'Waves, haze and the resolution of the eye or the camera limit what is seen in practice. Terrain, the ellipsoid shape of the Earth and the height of the target base above sea level are not included.',
      ],
      examples: [
        { id: 'island-20km', title: 'A 100 m cliff 20 km away, from 2 m', input: { units: 'metric', distance: 20, observer: 2, target: 100, refraction: 'standard' } },
        { id: 'ship-12mi', title: 'A 330 ft building 12 miles away, from 6 ft', input: { units: 'us', distance: 12, observer: 6, target: 330, refraction: 'standard' } },
        { id: 'drop-10km', title: 'Drop over 10 km at the waterline, no refraction', input: { units: 'metric', distance: 10, observer: 0, target: 0, refraction: 'none' } },
      ],
      cta: 'walkingTour', cta2: 'stay', related: ['flight-distance-calculator', 'right-triangle-calculator', 'km-to-miles', 'angle-of-incidence-calculator'],
    },
    // ---- 2. Three phase current -----------------------------------------------------------
    {
      ...common, id: 'PW002', slug: 'three-phase-current-calculator', fn: 'pwThreePhase',
      sourceIds: ['nistUnits'], sources: [NIST],
      name: 'Three Phase Current Calculator', line: 'Amps from kW, kVA or hp, and power from amps',
      title: 'Three Phase Current Calculator: kW, kVA and hp to Amps | LIVDAR',
      description: 'Line current of a balanced three phase load from kW, kVA or horsepower, voltage and power factor, or the power from a current, with kVA, kW, kvar and the working.',
      h1: 'Three phase current calculator',
      intro: 'Enter the power of the load, the voltage between two lines (400 V, 415 V, 480 V and so on) and the power factor. For a motor rated by its output, add its efficiency under More options.',
      terms: { vll: 'Line to line voltage V', apparent: 'Apparent power S = P / (PF x efficiency)', apparentKva: 'Apparent power S (the kVA entered)', apparentI: 'Apparent power S = √3 x V x I', real: 'Real power drawn P = S x PF', reactive: 'Reactive power Q = √(S² - P²)', sqrt3v: '√3 x V', current: 'Line current I = S / (√3 x V)', currentIn: 'Line current I (entered)' },
      inputs: [
        f('find', 'select', { label: 'Find', default: 'current', options: opts([['current', 'Current from power'], ['power', 'Power from current']]) }),
        f('power', 'number', { label: 'Power of the load', default: 10, exclusiveMin: 0, max: PW_3P_MAX.power }),
        f('pUnit', 'select', { label: 'Power unit', default: 'kw', options: opts([['kw', 'kilowatts (kW)'], ['w', 'watts (W)'], ['hp', 'horsepower (hp, motor output)'], ['kva', 'kilovolt-amperes (kVA, apparent power)']]), presets: { kw: { power: 10 }, w: { power: 10000 }, hp: { power: 15 }, kva: { power: 12 } } }),
        f('voltage', 'number', { label: 'Voltage', suffix: 'V', default: 400, exclusiveMin: 0, max: PW_3P_MAX.voltage }),
        f('vType', 'select', { label: 'Voltage entered is', default: 'll', options: opts([['ll', 'Line to line (between two phases)'], ['ln', 'Line to neutral (phase voltage)']]), presets: { ll: { voltage: 400 }, ln: { voltage: 230 } } }),
        f('pf', 'number', { label: 'Power factor (cos φ)', default: 0.85, exclusiveMin: 0, max: 1, step: 0.01, hint: '1 for heaters; about 0.8 to 0.9 for motors at full load.' }),
        f('eff', 'number', { label: 'Efficiency', suffix: '%', default: 100, exclusiveMin: 0, max: 100, advanced: true, hint: 'Leave 100% for a load rated by what it draws; enter the motor efficiency for a rating of shaft output.' }),
        f('current', 'number', { label: 'Line current (power from current)', suffix: 'A', default: 32, exclusiveMin: 0, max: PW_3P_MAX.current }),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [q('current', 'Current in each line'), q('apparent', 'Apparent power'), q('real', 'Real power drawn'), q('reactive', 'Reactive power'), q('output', 'Output at that efficiency'), q('vll', 'Line to line voltage'), q('vln', 'Line to neutral voltage'), q('single', 'Same load on one phase (line to neutral)')],
        table: steps,
      },
      answer: 'A 10 kW load on 400 V three phase with a power factor of 0.85 draws 10,000 / (√3 x 400 x 0.85) = 16.98 A in each line, for an apparent power of 11.76 kVA. The same load on a single 230.9 V phase would need 50.94 A, three times as much.',
      method: [
        'Balanced three phase: S = √3 x V x I, with V the line to line voltage and I the current in each line. Real power P = S x PF; reactive power Q = √(S² - P²).',
        'Current from power: I = P / (√3 x V x PF x efficiency). For a load in kVA, I = S / (√3 x V). A line to neutral voltage is turned into line to line by multiplying by √3 (230 V becomes 398.4 V).',
        'Power from current: S = √3 x V x I and P = S x PF, times the efficiency for a motor\'s output. 1 hp = 745.7 W (550 ft lbf/s, NIST SP 811).',
      ],
      limits: [
        'For a balanced load only. With an unbalanced load each line carries its own current and the neutral carries the difference.',
        'The power factor and efficiency change with the load; nameplate figures apply at full load. This is a calculation of current, not a selection of cables, breakers or protection, which depends on local electrical rules.',
      ],
      examples: [
        { id: 'heater-10kw', title: '10 kW at 400 V, power factor 0.85', input: { find: 'current', power: 10, pUnit: 'kw', voltage: 400, vType: 'll', pf: 0.85, eff: 100 } },
        { id: 'motor-15hp', title: '15 hp motor at 480 V, PF 0.88, 91% efficient', input: { find: 'current', power: 15, pUnit: 'hp', voltage: 480, vType: 'll', pf: 0.88, eff: 91 } },
        { id: 'power-32a', title: 'Power of 32 A at 400 V, PF 0.9', input: { find: 'power', current: 32, pUnit: 'kw', voltage: 400, vType: 'll', pf: 0.9, eff: 100 } },
      ],
      cta: 'work', cta2: 'areas', related: ['voltage-drop-calculator', 'wire-size-calculator', 'ohms-law-calculator', 'hp-to-kw'],
    },
    // ---- 3. Wire size by voltage drop ---------------------------------------------------------
    {
      ...common, riskClass: 'regulated', id: 'PW003', slug: 'wire-size-calculator', fn: 'pwWireSize',
      sourceIds: ['nistUnits'], sources: [NBS_COPPER, IEC_STORE, NIST],
      name: 'Wire Size Calculator', line: 'Smallest conductor for a maximum voltage drop',
      title: 'Wire Size Calculator by Voltage Drop: mm² and AWG | LIVDAR',
      description: 'The smallest copper or aluminium conductor that keeps a cable run within the voltage drop you allow, in mm² and AWG. Ampacity and local codes are not checked.',
      h1: 'Wire size calculator (by voltage drop)',
      intro: 'Enter the run, the current, the supply voltage and the largest drop you accept. The tool finds the minimum cross section for that drop only; to check a size you already have, use the voltage drop calculator.',
      terms: { ok: 'Within the limit', over: 'Above the limit' },
      inputs: [
        f('phase', 'select', { label: 'Circuit', default: 'single', options: opts([['single', 'Single phase AC or DC (out and back)'], ['three', 'Three phase AC (line to line voltage)']]) }),
        f('material', 'select', { label: 'Conductor', default: 'cu', options: opts([['cu', 'Copper'], ['al', 'Aluminium']]) }),
        f('length', 'number', { label: 'Length of the run, one way', default: 30, exclusiveMin: 0, max: PW_WIRE_MAX.length }),
        f('lUnit', 'select', { label: 'Length unit', default: 'm', options: opts([['m', 'metres (m)'], ['ft', 'feet (ft)']]), presets: { m: { length: 30, current: 16, voltage: 230, sizes: 'mm2' }, ft: { length: 100, current: 15, voltage: 120, sizes: 'awg' } } }),
        f('current', 'number', { label: 'Current', suffix: 'A', default: 16, exclusiveMin: 0, max: PW_WIRE_MAX.current }),
        f('voltage', 'number', { label: 'Supply voltage', suffix: 'V', default: 230, exclusiveMin: 0, max: PW_WIRE_MAX.voltage }),
        f('maxDrop', 'number', { label: 'Largest voltage drop you allow', suffix: '%', default: 3, exclusiveMin: 0, max: PW_WIRE_MAX.maxDrop, step: 0.5 }),
        f('sizes', 'select', { label: 'Compare sizes in', default: 'mm2', options: opts([['mm2', 'Metric sizes (mm²)'], ['awg', 'AWG and kcmil']]) }),
        f('temp', 'number', { label: 'Conductor temperature', suffix: '°C', default: 20, min: PW_WIRE_MAX.tempMin, max: PW_WIRE_MAX.tempMax, advanced: true, hint: 'Resistance rises about 0.4% per °C; 20 °C is the reference.' }),
      ],
      output: {
        headline: q('result', 'Minimum cross section for that drop'),
        stats: [q('metric', 'Next standard metric size'), pct('metricDrop', 'Drop with that metric size'), t('awg', 'Next AWG or kcmil size'), q('awgArea', 'Area of that AWG size'), pct('awgDrop', 'Drop with that AWG size'), q('kcmil', 'Minimum area in kcmil'), q('allowed', 'Voltage drop allowed')],
        table: { path: 'rows', columns: [{ path: 'size', label: 'Size', format: 'text' }, { path: 'area', label: 'Area (mm²)', format: 'num2' }, { path: 'drop', label: 'Drop', format: 'qty' }, { path: 'pct', label: 'Drop (%)', format: 'pct' }, { path: 'ok', label: 'Against your limit', format: 'term' }] },
      },
      answer: 'To keep a 30 m single phase copper run carrying 16 A at 230 V within a 3% drop (6.9 V), the conductor needs at least 2 x 30 x 16 x 0.017241 / 6.9 = 2.40 mm², so the next standard size is 2.5 mm², which drops 2.88%. A 100 ft run of 15 A at 120 V needs 4.38 mm²: 10 AWG, with a 2.50% drop.',
      method: [
        'The drop of a run is k x L x I x ρ / A, with k = 2 for single phase and DC (out and back) or √3 for three phase line to line, L the one way length, I the current, ρ the resistivity and A the cross section.',
        'Setting the drop equal to the limit gives the minimum area A = k x L x I x ρ / (limit % / 100 x V). The next standard size up is then picked: IEC 60228 metric sizes from 0.5 to 630 mm², AWG 24 to 4/0 and 250 to 1,000 kcmil.',
        'Resistivity at 20 °C: copper 1/58 = 0.017241 ohm mm²/m (IEC 60028), aluminium 0.028264 ohm mm²/m (IEC 60889); at another temperature ρ x (1 + α (T - 20)), α = 0.00393 (copper) or 0.00403 (aluminium) per °C. AWG diameter 0.127 mm x 92^((36 - n) / 39); 1 kcmil = 0.5067 mm².',
      ],
      limits: [
        'Sized by voltage drop only. It does not check the current carrying capacity (ampacity), the insulation and its temperature rating, the installation method, grouping, protective devices, fault loop impedance or short circuit ratings. Local electrical codes and a qualified electrician decide the cable; no claim of compliance with any code or standard is made.',
        'Resistance only, at the conductor temperature you enter: a loaded cable runs warmer, and for large conductors on AC the reactance adds to the drop. The 3% default is a common design figure, not a rule for your installation.',
      ],
      examples: [
        { id: 'radial-16a', title: '30 m, 16 A at 230 V, 3% limit', input: { phase: 'single', material: 'cu', length: 30, lUnit: 'm', current: 16, voltage: 230, maxDrop: 3, sizes: 'mm2' } },
        { id: 'us-branch', title: '100 ft, 15 A at 120 V, 3% limit', input: { phase: 'single', material: 'cu', length: 100, lUnit: 'ft', current: 15, voltage: 120, maxDrop: 3, sizes: 'awg' } },
        { id: 'three-phase-al', title: 'Aluminium, 80 m, 40 A, three phase 400 V, 2%', input: { phase: 'three', material: 'al', length: 80, lUnit: 'm', current: 40, voltage: 400, maxDrop: 2, sizes: 'mm2' } },
      ],
      cta: 'move', cta2: 'areas', related: ['voltage-drop-calculator', 'three-phase-current-calculator', 'ohms-law-calculator', 'electricity-cost-calculator'],
    },
    // ---- 4. Time dilation ----------------------------------------------------------------------
    {
      ...common, id: 'PW004', slug: 'time-dilation-calculator', fn: 'pwTimeDilation',
      sourceIds: [], sources: [CODATA, NASA_PLANETS, NASA_SUN],
      name: 'Time Dilation Calculator', line: 'Moving and gravity clocks: Lorentz factor and time gained',
      title: 'Time Dilation Calculator: Speed and Gravity | LIVDAR',
      description: 'How much slower a moving clock runs (special relativity) and a clock near a mass (gravity), with the Lorentz factor, the time on each clock and the difference per day.',
      h1: 'Time dilation calculator',
      intro: 'Pick speed, gravity or both. Enter the time on one clock and get the time on the other: at 0.8 times the speed of light, one year for the traveller is 1.67 years at home.',
      inputs: [
        f('mode', 'select', { label: 'Effect', default: 'velocity', options: opts([['velocity', 'Speed (special relativity)'], ['gravity', 'Gravity (general relativity)'], ['both', 'Speed and gravity together']]) }),
        f('given', 'select', { label: 'The time I know is on the', default: 'traveller', options: opts([['traveller', 'Moving or lower clock (traveller)'], ['observer', 'Observer at rest, far away']]) }),
        f('time', 'number', { label: 'Time', default: 1, exclusiveMin: 0, max: PW_TD_MAX.time }),
        f('tUnit', 'select', { label: 'Time unit', default: 'years', options: opts([['years', 'years'], ['days', 'days'], ['h', 'hours'], ['min', 'minutes'], ['s', 'seconds']]), presets: { years: { time: 1 }, days: { time: 1 }, h: { time: 1 }, min: { time: 1 }, s: { time: 1 } } }),
        f('speed', 'number', { label: 'Speed', default: 0.8, exclusiveMin: 0, max: PW_TD_MAX.speed, crossCheck: true, hint: 'Must be below the speed of light (1 c, 299,792.458 km/s).' }),
        f('sUnit', 'select', { label: 'Speed unit', default: 'c', options: opts([['c', 'fraction of the speed of light (v/c)'], ['kms', 'km/s'], ['kmh', 'km/h'], ['mph', 'mph'], ['ms', 'm/s']]), presets: { c: { speed: 0.8 }, kms: { speed: 1000 }, kmh: { speed: 28000 }, mph: { speed: 17500 }, ms: { speed: 7700 } } }),
        f('mass', 'number', { label: 'Mass of the body (gravity)', default: 1, exclusiveMin: 0, max: PW_TD_MAX.mass, crossCheck: true }),
        f('mUnit', 'select', { label: 'Mass unit', default: 'earth', options: MASS_UNITS, presets: { earth: { mass: 1 }, sun: { mass: 1 }, jupiter: { mass: 1 }, kg: { mass: 5.9722e24 } } }),
        f('radius', 'number', { label: 'Distance of the clock from the centre (gravity)', default: 6371, exclusiveMin: 0, max: PW_TD_MAX.radius, crossCheck: true, hint: 'The Earth\'s mean radius is 6,371 km; a GPS satellite orbits at about 26,560 km.' }),
        f('rUnit', 'select', { label: 'Distance unit', default: 'km', options: opts([['km', 'kilometres (km)'], ['mi', 'miles (mi)'], ['m', 'metres (m)']]), presets: { km: { radius: 6371 }, mi: { radius: 3959 }, m: { radius: 6371000 } } }),
      ],
      output: {
        headline: q('result', 'Time on the other clock'),
        stats: [q('traveller', 'Time on the moving or lower clock'), q('observer', 'Time for the observer at rest, far away'), q('difference', 'Difference between the clocks'), q('perDay', 'The slow clock loses per day'), n3('gamma', 'Lorentz factor γ'), q('speedKms', 'Speed in km/s'), q('beta', 'Speed as a fraction of c'), q('travelled', 'Distance covered in the observer\'s time'), q('rs', 'Schwarzschild radius of the mass')],
        table: { path: 'rows', columns: [{ path: 'at', label: 'Speed or distance from the centre', format: 'qty' }, { path: 'gamma', label: 'Dilation factor', format: 'num3' }, { path: 'other', label: 'Time on the other clock', format: 'qty' }, { path: 'perDay', label: 'Slow clock loses per day', format: 'qty' }] },
      },
      answer: 'At 0.8 times the speed of light the Lorentz factor is 1 / √(1 - 0.8²) = 1.667, so 1 year on the traveller\'s clock is 1.667 years for the observer at rest. At the 7.66 km/s of a low orbit the moving clock loses 28.2 µs a day, and gravity alone makes a clock on the Earth\'s surface run 60.1 µs a day slower than one far away.',
      method: [
        'Speed: the moving clock runs at √(1 - v²/c²) of the rate of a clock at rest; the Lorentz factor is γ = 1 / √(1 - v²/c²). Observer time = traveller time x γ.',
        'Gravity: a clock at rest at a distance r from the centre of a mass M runs at √(1 - rs / r) of the rate of a clock far away, with rs = 2GM / c² the Schwarzschild radius.',
        'Both: the two rates multiply. Tiny effects are worked out with log and exponential functions accurate for very small numbers, so microseconds a day are not lost to rounding.',
        'Constants: c = 299,792,458 m/s (exact) and G = 6.67430 x 10⁻¹¹ m³/(kg s²) (CODATA 2018). Masses: Earth 5.9722 x 10²⁴ kg, Jupiter 1.89813 x 10²⁷ kg, Sun 1.9885 x 10³⁰ kg (NASA fact sheets). A year is 365.25 days.',
      ],
      limits: [
        'The speed is taken as constant; the acceleration and turning around of a real round trip are not modelled. The gravity clock is compared with one far from the mass, not with a clock on the ground.',
        'A satellite clock combines both effects relative to a clock on the ground: GPS clocks gain about 38 µs a day, which needs the difference of two gravity results and the speed term. Rotation of the body is ignored.',
      ],
      examples: [
        { id: 'trip-08c', title: 'One year of travel at 0.8 c', input: { mode: 'velocity', given: 'traveller', time: 1, tUnit: 'years', speed: 0.8, sUnit: 'c' } },
        { id: 'orbit-day', title: 'One day at 7.66 km/s (low Earth orbit speed)', input: { mode: 'velocity', given: 'traveller', time: 1, tUnit: 'days', speed: 7.66, sUnit: 'kms' } },
        { id: 'earth-surface', title: 'One day on the Earth\'s surface (gravity only)', input: { mode: 'gravity', given: 'traveller', time: 1, tUnit: 'days', mass: 1, mUnit: 'earth', radius: 6371, rUnit: 'km' } },
      ],
      cta: 'pulse', cta2: 'stay', related: ['schwarzschild-radius-calculator', 'mass-energy-calculator', 'speed-distance-time-calculator', 'redshift-calculator'],
    },
    // ---- 5. Mass energy -------------------------------------------------------------------------
    {
      ...common, id: 'PW005', slug: 'mass-energy-calculator', fn: 'pwMassEnergy',
      sourceIds: ['nistUnits'], sources: [CODATA, NIST],
      name: 'Mass Energy Calculator', line: 'E = mc² both ways, in J, kWh, MeV and TNT',
      title: 'Mass Energy Calculator: E = mc² in J, kWh and TNT | LIVDAR',
      description: 'Energy equivalent of a mass by E = mc², or the mass equivalent of an energy, in joules, kWh, electronvolts and tonnes of TNT, with the working step by step.',
      h1: 'Mass energy equivalence calculator (E = mc²)',
      intro: 'Enter a mass to get its energy equivalent, or an energy to get the mass it corresponds to. Atomic masses work too: 1 u is about 931.5 MeV.',
      terms: { mass: 'Mass m', c2: 'Speed of light squared c²', energy: 'Energy E = m x c²' },
      inputs: [
        f('find', 'select', { label: 'Find', default: 'energy', options: opts([['energy', 'Energy from a mass'], ['mass', 'Mass from an energy']]) }),
        f('mass', 'number', { label: 'Mass', default: 1, exclusiveMin: 0, max: PW_ME_MAX.mass }),
        f('mUnit', 'select', { label: 'Mass unit', default: 'g', hint: 'For a mass found from an energy, the unit is picked to suit the size, except atomic mass units.', options: opts([['g', 'grams (g)'], ['kg', 'kilograms (kg)'], ['mg', 'milligrams (mg)'], ['lb', 'pounds (lb)'], ['u', 'atomic mass units (u, Da)']]), presets: { g: { mass: 1 }, kg: { mass: 1 }, mg: { mass: 1 }, lb: { mass: 1 }, u: { mass: 1 } } }),
        f('energy', 'number', { label: 'Energy', default: 1, exclusiveMin: 0, max: PW_ME_MAX.energy }),
        f('eUnit', 'select', { label: 'Energy unit', default: 'gwh', options: opts([['gwh', 'gigawatt-hours (GWh)'], ['kwh', 'kilowatt-hours (kWh)'], ['j', 'joules (J)'], ['mj', 'megajoules (MJ)'], ['mev', 'megaelectronvolts (MeV)'], ['kt', 'kilotonnes of TNT']]), presets: { kwh: { energy: 1 }, j: { energy: 1 }, mj: { energy: 1 }, gwh: { energy: 1 }, mev: { energy: 1 }, kt: { energy: 1 } } }),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [q('joules', 'Energy in joules'), t('sci', 'Energy in joules (scientific notation)'), q('kwh', 'Energy in watt-hours'), q('tnt', 'TNT equivalent'), q('ev', 'Energy in electronvolts'), q('kg', 'Mass')],
        table: steps,
      },
      answer: 'By E = mc², 1 gram of mass is equivalent to 0.001 x 299,792,458² = 8.99 x 10¹³ J: 24.97 GWh, or the energy of 21.48 kilotonnes of TNT. The other way, 1 kWh of energy corresponds to only 40.06 nanograms of mass.',
      method: [
        'E = m x c², with m in kilograms and c = 299,792,458 m/s (exact in the SI), gives joules. The reverse is m = E / c².',
        'c² = 8.98755 x 10¹⁶ m²/s², so each kilogram is worth 8.99 x 10¹⁶ J or 24.97 TWh.',
        'Units: 1 kWh = 3.6 MJ; 1 eV = 1.602176634 x 10⁻¹⁹ J (exact); 1 u = 1.66053906660 x 10⁻²⁷ kg (CODATA 2018), worth 931.494 MeV; 1 lb = 0.45359237 kg; 1 tonne of TNT = 4.184 x 10⁹ J by definition.',
      ],
      limits: [
        'The result is the full energy equivalent of the mass. Burning fuel converts about a billionth of its mass, fission about 0.1% and the fusion of hydrogen into helium about 0.7%; only matter meeting antimatter converts it all.',
        'Rest mass only: the energy of motion (kinetic energy) is not included.',
      ],
      examples: [
        { id: 'one-gram', title: 'Energy in 1 gram of mass', input: { find: 'energy', mass: 1, mUnit: 'g', eUnit: 'gwh' } },
        { id: 'one-kwh', title: 'Mass equivalent of 1 kWh', input: { find: 'mass', energy: 1, eUnit: 'kwh', mUnit: 'mg' } },
        { id: 'proton-u', title: 'One atomic mass unit in MeV', input: { find: 'energy', mass: 1, mUnit: 'u', eUnit: 'mev' } },
      ],
      cta: 'pulse', cta2: 'stay', related: ['energy-converter', 'tnt-equivalent-calculator', 'kinetic-energy-calculator', 'schwarzschild-radius-calculator'],
    },
    // ---- 6. Schwarzschild radius -------------------------------------------------------------------
    {
      ...common, id: 'PW006', slug: 'schwarzschild-radius-calculator', fn: 'pwSchwarzschild',
      sourceIds: [], sources: [CODATA, NASA_PLANETS, NASA_SUN],
      name: 'Schwarzschild Radius Calculator', line: 'Black hole radius from mass, rs = 2GM/c²',
      title: 'Schwarzschild Radius Calculator: rs = 2GM / c² | LIVDAR',
      description: 'The radius a mass must be squeezed into to become a black hole, rs = 2GM / c², for the Sun, the Earth or any mass, with the photon sphere and Hawking temperature.',
      h1: 'Schwarzschild radius calculator',
      intro: 'Enter a mass in solar masses, Earth masses or kilograms to get the radius of its event horizon, or enter a radius to get the mass. The table compares familiar masses.',
      terms: { earth: 'Earth', jupiter: 'Jupiter', sun: 'Sun', sun10: '10 solar masses', sun1m: '1 million solar masses', sun1b: '1 billion solar masses' },
      inputs: [
        f('find', 'select', { label: 'Find', default: 'radius', options: opts([['radius', 'Radius from mass'], ['mass', 'Mass from radius']]) }),
        f('mass', 'number', { label: 'Mass', default: 1, min: 1e-3, max: PW_SR_MAX.mass }),
        f('mUnit', 'select', { label: 'Mass unit', default: 'sun', options: opts([['sun', 'solar masses'], ['earth', 'Earth masses'], ['jupiter', 'Jupiter masses'], ['kg', 'kilograms (kg)']]), presets: { sun: { mass: 1 }, earth: { mass: 1 }, jupiter: { mass: 1 }, kg: { mass: 70 } } }),
        f('radius', 'number', { label: 'Radius (mass from radius)', default: 3, exclusiveMin: 0, max: PW_SR_MAX.radius }),
        f('rUnit', 'select', { label: 'Radius unit', default: 'km', options: opts([['km', 'kilometres (km)'], ['m', 'metres (m)'], ['mm', 'millimetres (mm)'], ['au', 'astronomical units (au)']]), presets: { km: { radius: 3 }, m: { radius: 3000 }, mm: { radius: 9 }, au: { radius: 1 } } }),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [q('rs', 'Schwarzschild radius'), t('sci', 'Radius in metres (scientific notation)'), q('diameter', 'Diameter of the event horizon'), q('circumference', 'Circumference of the event horizon'), q('photon', 'Photon sphere (1.5 rs)'), q('isco', 'Innermost stable orbit (3 rs)'), q('sun', 'Mass in solar masses'), q('earth', 'Mass in Earth masses'), t('kgSci', 'Mass in kilograms'), q('temperature', 'Hawking temperature')],
        table: { path: 'rows', columns: [{ path: 'body', label: 'Mass', format: 'term' }, { path: 'rs', label: 'Schwarzschild radius', format: 'qty' }, { path: 'temperature', label: 'Hawking temperature', format: 'qty' }] },
      },
      answer: 'The Schwarzschild radius is rs = 2GM / c². For the Sun, 2 x 6.6743 x 10⁻¹¹ x 1.9885 x 10³⁰ / 299,792,458² = 2.95 km; the Earth would have to fit in a radius of 8.87 mm. The radius grows in step with the mass: a million solar masses gives 2.95 million km.',
      method: [
        'rs = 2 G M / c², with G = 6.67430 x 10⁻¹¹ m³/(kg s²) (CODATA 2018) and c = 299,792,458 m/s (exact). The reverse is M = rs c² / (2G). Every solar mass adds 2.953 km.',
        'The photon sphere, where light can orbit, lies at 1.5 rs; the innermost stable circular orbit of matter at 3 rs. The circumference of the horizon is 2π rs.',
        'Hawking temperature T = ħ c³ / (8π G M kB), with ħ = h / 2π and kB = 1.380649 x 10⁻²³ J/K (exact). Masses: Sun 1.9885 x 10³⁰ kg, Earth 5.9722 x 10²⁴ kg, Jupiter 1.89813 x 10²⁷ kg (NASA fact sheets). 1 au = 149,597,870,700 m.',
      ],
      limits: [
        'For a non rotating, uncharged black hole. Real black holes spin, which shrinks the horizon (to half the radius at the maximum spin) and moves the orbits.',
        'The radius is a coordinate size in general relativity; for a planet or star it is only the size the mass would need to reach, not anything that happens to it.',
      ],
      examples: [
        { id: 'sun', title: 'A black hole of one solar mass', input: { find: 'radius', mass: 1, mUnit: 'sun' } },
        { id: 'earth', title: 'The Earth squeezed into a black hole', input: { find: 'radius', mass: 1, mUnit: 'earth' } },
        { id: 'mass-from-1au', title: 'Mass of a black hole 1 au in radius', input: { find: 'mass', radius: 1, rUnit: 'au', mUnit: 'sun' } },
      ],
      cta: 'pulse', cta2: 'stay', related: ['time-dilation-calculator', 'mass-energy-calculator', 'force-calculator', 'redshift-calculator'],
    },
    // ---- 7. Angle of incidence (Snell's law) --------------------------------------------------------
    {
      ...common, id: 'PW007', slug: 'angle-of-incidence-calculator', fn: 'pwSnell',
      sourceIds: [], sources: [CODATA],
      name: 'Angle of Incidence Calculator', line: 'Snell\'s law: refraction and critical angle',
      title: 'Angle of Incidence Calculator: Snell\'s Law | LIVDAR',
      description: 'Refraction angle from the angle of incidence by Snell\'s law, or the reverse, with the critical angle, Brewster\'s angle and the share of light reflected.',
      h1: 'Angle of incidence and refraction calculator (Snell\'s law)',
      intro: 'Choose the material the light comes from and the one it enters, then the angle from the normal. Pick Other to type any refractive index. Angles beyond the critical angle give total internal reflection.',
      terms: { refracted: 'Refracted', tir: 'Total internal reflection' },
      inputs: [
        f('find', 'select', { label: 'Find', default: 'refraction', options: opts([['refraction', 'Refraction angle from the angle of incidence'], ['incidence', 'Angle of incidence from the refraction angle']]) }),
        f('angle', 'number', { label: 'Angle from the normal', suffix: '°', default: 30, min: 0, max: 90 }),
        f('medium1', 'select', { label: 'Light comes from', default: 'air', options: MEDIA, presets: mediaPresets('n1') }),
        f('n1', 'number', { label: 'Refractive index n1 (Other)', default: PW_MEDIA.air, min: PW_N_MAX.min, max: PW_N_MAX.max, step: 0.001 }),
        f('medium2', 'select', { label: 'Light enters', default: 'water', options: MEDIA, presets: mediaPresets('n2') }),
        f('n2', 'number', { label: 'Refractive index n2 (Other)', default: PW_MEDIA.water, min: PW_N_MAX.min, max: PW_N_MAX.max, step: 0.001 }),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [q('incidence', 'Angle of incidence'), q('refraction', 'Angle of refraction'), term('state', 'What happens'), q('critical', 'Critical angle'), q('brewster', 'Brewster\'s angle'), q('deviation', 'Change of direction'), pct('reflect', 'Light reflected (unpolarised)'), pct('transmit', 'Light passing through'), q('v1', 'Speed of light in the first material'), q('v2', 'Speed of light in the second material')],
        table: { path: 'rows', columns: [{ path: 'incidence', label: 'Incidence', format: 'qty' }, { path: 'refraction', label: 'Refraction', format: 'qty' }, { path: 'reflect', label: 'Reflected', format: 'pct' }, { path: 'state', label: 'What happens', format: 'term' }] },
      },
      answer: 'Light going from air (n = 1.000293) into water (n = 1.333) at 30° from the normal bends to arcsin(1.000293 x sin 30° / 1.333) = 22.04°, and about 2.14% of it is reflected. Going the other way, from water into air, every ray beyond the critical angle of arcsin(1.000293 / 1.333) = 48.63° is totally reflected.',
      method: [
        'Snell\'s law: n1 sin θ1 = n2 sin θ2, with the angles measured from the normal. The refraction angle is θ2 = arcsin(n1 sin θ1 / n2); the reverse is θ1 = arcsin(n2 sin θ2 / n1).',
        'When n1 sin θ1 / n2 is above 1 no refracted ray exists: total internal reflection. This starts at the critical angle θc = arcsin(n2 / n1), only when the light goes into a lower index.',
        'Reflected share (Fresnel equations, unpolarised light): the mean of Rs = ((n1 cos θ1 - n2 cos θ2) / (n1 cos θ1 + n2 cos θ2))² and Rp = ((n1 cos θ2 - n2 cos θ1) / (n1 cos θ2 + n2 cos θ1))². At Brewster\'s angle, arctan(n2 / n1), Rp is zero.',
        'Speed in a material: c / n, with c = 299,792,458 m/s. The listed indices are typical values for yellow light (589 nm) at room temperature.',
      ],
      limits: [
        'Refractive indices depend on the colour of the light (dispersion), the temperature and the exact material: glasses and plastics vary by grade. For precise work use the index from the maker\'s data sheet with Other.',
        'Flat, clean surfaces and non absorbing materials are assumed. The reflectance is for unpolarised light; coatings change it.',
      ],
      examples: [
        { id: 'air-water', title: 'Air into water at 30°', input: { find: 'refraction', angle: 30, medium1: 'air', n1: PW_MEDIA.air, medium2: 'water', n2: PW_MEDIA.water } },
        { id: 'water-air-45', title: 'Water into air at 45° (just below the critical angle)', input: { find: 'refraction', angle: 45, medium1: 'water', n1: PW_MEDIA.water, medium2: 'air', n2: PW_MEDIA.air } },
        { id: 'glass-incidence', title: 'Incidence in air for a 20° ray inside crown glass', input: { find: 'incidence', angle: 20, medium1: 'air', n1: PW_MEDIA.air, medium2: 'crown', n2: PW_MEDIA.crown } },
      ],
      cta: 'pulse', cta2: 'stay', related: ['wavelength-frequency-calculator', 'right-triangle-calculator', 'earth-curvature-calculator', 'redshift-calculator'],
    },
    // ---- 8. Carnot efficiency ------------------------------------------------------------------------
    {
      ...common, id: 'PW008', slug: 'carnot-efficiency-calculator', fn: 'pwCarnot',
      sourceIds: ['nistUnits'], sources: [NIST],
      name: 'Carnot Efficiency Calculator', line: 'Maximum efficiency and COP between two temperatures',
      title: 'Carnot Efficiency Calculator: Engines and Heat Pumps | LIVDAR',
      description: 'Carnot efficiency 1 - Tc/Th of a heat engine between two temperatures in °C, °F or K, with the most work from the heat and the best COP of a fridge or heat pump.',
      h1: 'Carnot efficiency calculator',
      intro: 'Enter the hot and the cold temperature. The Carnot efficiency is the ceiling for any engine working between them; the same temperatures give the best possible COP of a refrigerator or heat pump.',
      terms: { hotK: 'Hot side in kelvin Th', coldK: 'Cold side in kelvin Tc', ratio: 'Ratio Tc / Th', eta: 'Efficiency 1 - Tc / Th', work: 'Most work from the heat input' },
      inputs: [
        f('unit', 'select', { label: 'Temperature unit', default: 'c', options: opts([['c', 'degrees Celsius (°C)'], ['f', 'degrees Fahrenheit (°F)'], ['k', 'kelvin (K)']]), presets: { c: { hot: 500, cold: 25 }, f: { hot: 932, cold: 77 }, k: { hot: 773.15, cold: 298.15 } } }),
        f('hot', 'number', { label: 'Hot side temperature', default: 500, min: -459.67, max: PW_CARNOT_MAX.temp, crossCheck: true }),
        f('cold', 'number', { label: 'Cold side temperature', default: 25, min: -459.67, max: PW_CARNOT_MAX.temp, crossCheck: true }),
        f('heat', 'number', { label: 'Heat taken in from the hot side', default: 100, exclusiveMin: 0, max: PW_CARNOT_MAX.heat, hint: 'Any energy or power unit (kJ, kWh, kW); the work and heat rejected use the same unit.' }),
      ],
      output: {
        headline: { path: 'result', format: 'pct', label: 'Carnot efficiency' },
        stats: [q('work', 'Most work from the heat input'), q('rejected', 'Heat rejected to the cold side, at least'), n3('copCooling', 'Best COP as a refrigerator (Tc / (Th - Tc))'), n3('copHeating', 'Best COP as a heat pump (Th / (Th - Tc))'), q('hotK', 'Hot side'), q('coldK', 'Cold side'), q('deltaK', 'Temperature difference')],
        table: steps,
      },
      answer: 'Between a hot side at 500 °C (773.15 K) and a cold side at 25 °C (298.15 K) the Carnot efficiency is 1 - 298.15 / 773.15 = 61.44%: no engine can turn more than 61.44 of every 100 units of heat into work. A heat pump moving heat from 0 °C to 35 °C has a Carnot COP of 308.15 / 35 = 8.80.',
      method: [
        'Carnot efficiency η = 1 - Tc / Th, with both temperatures in kelvin. Work = η x heat in; heat rejected = (1 - η) x heat in.',
        'Reversed, the same cycle is the best refrigerator or heat pump: COP cooling = Tc / (Th - Tc) and COP heating = Th / (Th - Tc) = 1 / η.',
        'Kelvin: K = °C + 273.15 and K = (°F + 459.67) x 5/9 (exact, NIST SP 811).',
      ],
      limits: [
        'An upper limit for an ideal, reversible cycle. Real engines and heat pumps lose to friction, finite temperature differences in the heat exchangers and other irreversibilities, so they stay well below it.',
        'The hot and cold temperatures are taken as fixed reservoirs; in a real machine they change through the cycle.',
      ],
      examples: [
        { id: 'engine-500c', title: 'Engine between 500 °C and 25 °C', input: { unit: 'c', hot: 500, cold: 25, heat: 100 } },
        { id: 'heat-pump', title: 'Heat pump from 0 °C outside to 35 °C water', input: { unit: 'c', hot: 35, cold: 0, heat: 100 } },
        { id: 'steam-f', title: 'Steam at 1,000 °F, cooling water at 80 °F', input: { unit: 'f', hot: 1000, cold: 80, heat: 100 } },
      ],
      cta: 'move', cta2: 'areas', related: ['ideal-gas-law-calculator', 'celsius-to-fahrenheit', 'energy-converter', 'electricity-cost-calculator'],
    },
    // ---- 9. Doppler effect ------------------------------------------------------------------------
    {
      ...common, id: 'PW009', slug: 'doppler-effect-calculator', fn: 'pwDoppler',
      sourceIds: [], sources: [],
      name: 'Doppler Effect Calculator', line: 'Pitch of a moving sound source or listener',
      title: 'Doppler Effect Calculator for Sound: Moving Source | LIVDAR',
      description: 'The frequency heard from a moving source of sound, a moving listener or both, approaching and receding, with the shift in hertz and semitones and the drop as it passes.',
      h1: 'Doppler effect calculator (sound)',
      intro: 'Enter the frequency the source gives out, the speed of sound and how source and listener move. The table shows the pitch as the source approaches and after it has passed.',
      terms: { entered: 'As entered', approach: 'Approaching each other', recede: 'Moving apart (after passing)' },
      inputs: [
        f('unit', 'select', { label: 'Speed unit', default: 'ms', options: opts([['ms', 'm/s'], ['kmh', 'km/h'], ['mph', 'mph']]), presets: { ms: { sound: 343, vs: 25, vo: 0 }, kmh: { sound: 1235, vs: 90, vo: 0 }, mph: { sound: 767, vs: 55, vo: 0 } } }),
        f('freq', 'number', { label: 'Frequency of the source', suffix: 'Hz', default: 440, exclusiveMin: 0, max: PW_DOP_MAX.freq }),
        f('sound', 'number', { label: 'Speed of sound', default: 343, exclusiveMin: 0, max: PW_DOP_MAX.sound, crossCheck: true, hint: 'About 343 m/s (1,235 km/h, 767 mph) in air at 20 °C; about 1,480 m/s in water.' }),
        f('vs', 'number', { label: 'Speed of the source', default: 25, min: 0, max: PW_DOP_MAX.speed, crossCheck: true }),
        f('sDir', 'select', { label: 'The source moves', default: 'towards', options: opts([['towards', 'Towards the listener'], ['away', 'Away from the listener']]) }),
        f('vo', 'number', { label: 'Speed of the listener', default: 0, min: 0, max: PW_DOP_MAX.speed, crossCheck: true }),
        f('oDir', 'select', { label: 'The listener moves', default: 'towards', options: opts([['towards', 'Towards the source'], ['away', 'Away from the source']]) }),
      ],
      output: {
        headline: q('result', 'Frequency heard'),
        stats: [q('shift', 'Shift'), n3('ratio', 'Ratio heard / emitted'), { path: 'semitones', format: 'num2', label: 'Shift in semitones' }, q('approach', 'Heard while approaching'), q('recede', 'Heard after passing'), { path: 'passDrop', format: 'num2', label: 'Drop in semitones as it passes' }, q('wavelength', 'Wavelength between source and listener'), q('wavelengthRest', 'Wavelength from a source at rest')],
        table: { path: 'rows', columns: [{ path: 'case', label: 'Motion', format: 'term' }, { path: 'freq', label: 'Frequency heard', format: 'qty' }, { path: 'shift', label: 'Shift', format: 'qty' }, { path: 'semitones', label: 'Semitones', format: 'num2' }] },
      },
      answer: 'A 440 Hz siren approaching at 25 m/s, with sound at 343 m/s, is heard at 440 x 343 / (343 - 25) = 474.6 Hz. Once it has passed and moves away it drops to 440 x 343 / (343 + 25) = 410.1 Hz, a fall of 2.53 semitones.',
      method: [
        'f heard = f x (c + vo) / (c - vs), with c the speed of sound, vo the listener speed (positive towards the source) and vs the source speed (positive towards the listener). Moving away changes the sign.',
        'Shift in semitones = 12 x log2(f heard / f); 12 semitones are an octave. The wavelength between them is (c - vs) / f for a source moving towards the listener.',
        'Units: 1 km/h = 1/3.6 m/s and 1 mph = 0.44704 m/s (exact).',
      ],
      limits: [
        'For motion along the line joining source and listener. A car passing at a distance changes pitch gradually, because only the part of its speed along that line counts.',
        'Still air is assumed: wind adds to or takes from the speed of sound in its direction. A source at or above the speed of sound forms a shock wave (sonic boom) and the formula no longer applies.',
      ],
      examples: [
        { id: 'siren', title: 'A 440 Hz siren approaching at 25 m/s', input: { unit: 'ms', freq: 440, sound: 343, vs: 25, sDir: 'towards', vo: 0, oDir: 'towards' } },
        { id: 'train-kmh', title: 'A 500 Hz train horn at 120 km/h moving away', input: { unit: 'kmh', freq: 500, sound: 1235, vs: 120, sDir: 'away', vo: 0, oDir: 'towards' } },
        { id: 'both-mph', title: 'Two cars at 60 mph approaching, 300 Hz horn', input: { unit: 'mph', freq: 300, sound: 767, vs: 60, sDir: 'towards', vo: 60, oDir: 'towards' } },
      ],
      cta: 'pulse', cta2: 'stay', related: ['speed-of-sound-calculator', 'wavelength-frequency-calculator', 'redshift-calculator', 'kph-to-mph'],
    },
    // ---- 10. Redshift ----------------------------------------------------------------------------
    {
      ...common, id: 'PW010', slug: 'redshift-calculator', fn: 'pwRedshift',
      sourceIds: [], sources: [CODATA],
      name: 'Redshift Calculator', line: 'z from wavelengths, velocity and Hubble distance',
      title: 'Redshift Calculator: z, Velocity and Hubble Distance | LIVDAR',
      description: 'Redshift z from an emitted and an observed wavelength, the relativistic radial velocity, or z from a velocity, with a Hubble\'s law distance for nearby galaxies.',
      h1: 'Redshift calculator',
      intro: 'Enter the rest wavelength of a spectral line and the wavelength you observe, or a redshift z, or a velocity. H0 = 70 km/s per Mpc is a round default: change it to the value you want to use.',
      terms: { red: 'Redshift (moving away)', blue: 'Blueshift (approaching)', none: 'No shift', ratio: 'Ratio 1 + z = observed / emitted', z: 'Redshift z', beta: 'Velocity v/c = ((1 + z)² - 1) / ((1 + z)² + 1)', cz: 'Low speed velocity cz', distance: 'Hubble distance cz / H0' },
      inputs: [
        f('mode', 'select', { label: 'I know', default: 'wavelengths', options: opts([['wavelengths', 'Emitted and observed wavelengths'], ['z', 'The redshift z'], ['velocity', 'The radial velocity']]) }),
        f('lUnit', 'select', { label: 'Wavelength unit', default: 'nm', options: opts([['nm', 'nanometres (nm)'], ['a', 'ångström (Å)'], ['um', 'micrometres (µm)']]), presets: { nm: { emitted: 656.28, observed: 700 }, a: { emitted: 6562.8, observed: 7000 }, um: { emitted: 0.65628, observed: 0.7 } } }),
        f('emitted', 'number', { label: 'Emitted (rest) wavelength', default: 656.28, exclusiveMin: 0, max: PW_Z_MAX.wave, hint: 'Hydrogen alpha is 656.28 nm in air.' }),
        f('observed', 'number', { label: 'Observed wavelength', default: 700, exclusiveMin: 0, max: PW_Z_MAX.wave }),
        f('z', 'number', { label: 'Redshift z', default: 0.1, exclusiveMin: -1, max: PW_Z_MAX.z }),
        f('velocity', 'number', { label: 'Radial velocity (away is positive)', suffix: 'km/s', default: 3000, min: -299792, max: 299792 }),
        f('h0', 'number', { label: 'Hubble constant H0', suffix: 'km/s/Mpc', default: 70, min: PW_Z_MAX.h0Min, max: PW_Z_MAX.h0Max, hint: 'Measurements range from about 67 to 74; 70 is a round convention.' }),
      ],
      output: {
        headline: q('result', 'Redshift z'),
        stats: [term('kind', 'Shift'), q('onePlusZ', '1 + z'), q('velocity', 'Relativistic radial velocity'), q('beta', 'Velocity as a fraction of c'), q('cz', 'Low speed approximation cz'), q('distance', 'Hubble distance (z up to 0.1)'), q('distanceLy', 'Hubble distance in light-years'), q('observed', 'Observed wavelength'), q('shift', 'Wavelength shift')],
        table: steps,
      },
      answer: 'The hydrogen alpha line, emitted at 656.28 nm and observed at 700 nm, has z = 700 / 656.28 - 1 = 0.0666. That is a relativistic velocity of 19,308 km/s (cz = 19,972 km/s) and, with H0 = 70 km/s per Mpc, a Hubble distance of about 285 Mpc, or 931 million light-years.',
      method: [
        'z = (λ observed - λ emitted) / λ emitted, so 1 + z = λ observed / λ emitted. A negative z is a blueshift.',
        'Relativistic Doppler along the line of sight: 1 + z = √((1 + β) / (1 - β)), so β = v/c = ((1 + z)² - 1) / ((1 + z)² + 1). For small z, v ≈ cz.',
        'Hubble\'s law: distance d = cz / H0 in megaparsecs, shown for z from 0 to 0.1. 1 pc = 648,000 / π au, 1 au = 149,597,870,700 m (IAU), 1 light-year = c x 365.25 days, so 1 Mpc = 3.2616 million light-years; c = 299,792.458 km/s.',
      ],
      limits: [
        'For distant galaxies the redshift comes from the expansion of space; the velocity shown is the Doppler equivalent, and real distances at higher z need a cosmological model, not the linear Hubble law.',
        'Nearby galaxies also move on their own by hundreds of km/s, so the Hubble distance is rough below about z = 0.01. The value of H0 is still debated; the result scales as 1 / H0.',
      ],
      examples: [
        { id: 'h-alpha', title: 'Hydrogen alpha observed at 700 nm', input: { mode: 'wavelengths', lUnit: 'nm', emitted: 656.28, observed: 700, h0: 70 } },
        { id: 'z-01', title: 'A galaxy at z = 0.1', input: { mode: 'z', z: 0.1, lUnit: 'nm', emitted: 656.28, h0: 70 } },
        { id: 'v-3000', title: 'Receding at 3,000 km/s', input: { mode: 'velocity', velocity: 3000, lUnit: 'nm', emitted: 656.28, h0: 70 } },
      ],
      cta: 'pulse', cta2: 'stay', related: ['wavelength-frequency-calculator', 'time-dilation-calculator', 'doppler-effect-calculator', 'schwarzschild-radius-calculator'],
    },
    // ---- 11. RLC impedance ------------------------------------------------------------------------
    {
      ...common, id: 'PW011', slug: 'rlc-impedance-calculator', fn: 'pwRlc',
      sourceIds: [], sources: [],
      name: 'RLC Impedance Calculator', line: 'Series and parallel impedance, phase and resonance',
      title: 'RLC Impedance Calculator: Series, Parallel, Resonance | LIVDAR',
      description: 'Impedance of a series or parallel RLC circuit at a frequency: magnitude, phase angle, reactances, resonant frequency, Q factor, bandwidth and the current at a voltage.',
      h1: 'RLC impedance calculator',
      intro: 'Enter the resistance, inductance, capacitance and frequency, and pick series or parallel. A value of 0 leaves that part out, so RL, RC and LC circuits work too. The table sweeps the frequency around resonance.',
      terms: { inductive: 'Inductive (current lags)', capacitive: 'Capacitive (current leads)', resistive: 'Resistive (in phase)' },
      inputs: [
        f('circuit', 'select', { label: 'Circuit', default: 'series', options: opts([['series', 'Series R, L and C'], ['parallel', 'Parallel R, L and C']]) }),
        f('r', 'number', { label: 'Resistance R (0 to leave out)', suffix: 'Ω', default: 10, min: 0, max: PW_RLC_MAX.r }),
        f('l', 'number', { label: 'Inductance L (0 to leave out)', default: 10, min: 0, max: PW_RLC_MAX.l }),
        f('lUnit', 'select', { label: 'Inductance unit', default: 'mh', options: opts([['mh', 'millihenries (mH)'], ['uh', 'microhenries (µH)'], ['h', 'henries (H)']]), presets: { mh: { l: 10 }, uh: { l: 10000 }, h: { l: 0.01 } } }),
        f('c', 'number', { label: 'Capacitance C (0 to leave out)', default: 1, min: 0, max: PW_RLC_MAX.c }),
        f('cUnit', 'select', { label: 'Capacitance unit', default: 'uf', options: opts([['uf', 'microfarads (µF)'], ['nf', 'nanofarads (nF)'], ['pf', 'picofarads (pF)']]), presets: { uf: { c: 1 }, nf: { c: 1000 }, pf: { c: 1000000 } } }),
        f('freq', 'number', { label: 'Frequency', default: 1000, exclusiveMin: 0, max: PW_RLC_MAX.freq }),
        f('fUnit', 'select', { label: 'Frequency unit', default: 'hz', options: opts([['hz', 'hertz (Hz)'], ['khz', 'kilohertz (kHz)'], ['mhz', 'megahertz (MHz)']]), presets: { hz: { freq: 1000 }, khz: { freq: 1 }, mhz: { freq: 0.001 } } }),
        f('voltage', 'number', { label: 'Voltage across the circuit (RMS)', suffix: 'V', default: 10, exclusiveMin: 0, max: PW_RLC_MAX.voltage, advanced: true }),
      ],
      output: {
        headline: q('result', 'Impedance |Z|'),
        stats: [q('phase', 'Phase angle'), term('nature', 'Behaviour'), q('resistance', 'Resistive part'), q('reactance', 'Reactive part'), q('xl', 'Inductive reactance XL'), q('xc', 'Capacitive reactance XC'), q('f0', 'Resonant frequency'), n3('q', 'Quality factor Q'), q('bandwidth', 'Bandwidth f0 / Q'), q('current', 'Current at that voltage'), n3('pf', 'Power factor'), q('power', 'Real power at that voltage')],
        table: { path: 'rows', columns: [{ path: 'freq', label: 'Frequency', format: 'qty' }, { path: 'impedance', label: 'Impedance', format: 'qty' }, { path: 'phase', label: 'Phase', format: 'qty' }] },
      },
      answer: 'A series circuit of 10 Ω, 10 mH and 1 µF at 1 kHz has XL = 2π x 1,000 x 0.01 = 62.83 Ω and XC = 1 / (2π x 1,000 x 0.000001) = 159.15 Ω, so |Z| = √(10² + (62.83 - 159.15)²) = 96.84 Ω at a phase of -84.07°: capacitive. It resonates at 1 / (2π √(LC)) = 1,591.5 Hz, where Q = 10.',
      method: [
        'Reactances at the frequency f: XL = 2π f L and XC = 1 / (2π f C).',
        'Series: Z = R + j (XL - XC), so |Z| = √(R² + (XL - XC)²) and the phase is arctan((XL - XC) / R). Parallel: the admittance Y = 1/R + j (1/XC - 1/XL) is added up and Z = 1 / Y.',
        'Resonance at f0 = 1 / (2π √(LC)), where XL = XC and the circuit is purely resistive. Q = √(L/C) / R in series and R √(C/L) in parallel; the bandwidth is f0 / Q.',
        'Current I = V / |Z|; real power = V x I x cos φ, where cos φ is the power factor.',
      ],
      limits: [
        'Ideal parts: real coils have their own resistance and capacitance, and real capacitors have losses, so measured impedance near resonance and at high frequency differs.',
        'Sinusoidal signals in steady state only; switching on and off (transients) and non sinusoidal waveforms are not covered.',
      ],
      examples: [
        { id: 'series-1k', title: 'Series 10 Ω, 10 mH, 1 µF at 1 kHz', input: { circuit: 'series', r: 10, l: 10, lUnit: 'mh', c: 1, cUnit: 'uf', freq: 1000, fUnit: 'hz', voltage: 10 } },
        { id: 'parallel-tank', title: 'Parallel 1 kΩ, 10 mH, 1 µF at 1 kHz', input: { circuit: 'parallel', r: 1000, l: 10, lUnit: 'mh', c: 1, cUnit: 'uf', freq: 1000, fUnit: 'hz', voltage: 10 } },
        { id: 'rc-filter', title: 'RC: 1 kΩ and 100 nF at 1.59 kHz', input: { circuit: 'series', r: 1000, l: 0, lUnit: 'mh', c: 100, cUnit: 'nf', freq: 1.59, fUnit: 'khz', voltage: 10 } },
      ],
      cta: 'work', cta2: 'areas', related: ['ohms-law-calculator', 'rms-voltage-calculator', 'wavelength-frequency-calculator', 'resistor-color-code-calculator'],
    },
    // ---- 12. RMS voltage -------------------------------------------------------------------------
    {
      ...common, id: 'PW012', slug: 'rms-voltage-calculator', fn: 'pwRms',
      sourceIds: [], sources: [],
      name: 'RMS Voltage Calculator', line: 'RMS, peak, peak to peak and average for sine, square and triangle',
      title: 'RMS Voltage Calculator: Peak, Peak to Peak, Average | LIVDAR',
      description: 'Convert between RMS, peak, peak to peak and average voltage for sine, square and triangle waves, with crest and form factors and the three waveforms compared.',
      h1: 'RMS voltage calculator',
      intro: 'Pick the waveform and the value you know, such as 230 V RMS mains or a 5 V peak signal. The same factors apply to currents: read V as A.',
      terms: { sine: 'Sine', square: 'Square', triangle: 'Triangle or sawtooth' },
      inputs: [
        f('wave', 'select', { label: 'Waveform', default: 'sine', options: opts([['sine', 'Sine'], ['square', 'Square (50% duty)'], ['triangle', 'Triangle or sawtooth']]) }),
        f('given', 'select', { label: 'The value I know is the', default: 'rms', options: opts([['rms', 'RMS value'], ['peak', 'Peak (amplitude)'], ['pp', 'Peak to peak'], ['avg', 'Average (rectified)']]) }),
        f('value', 'number', { label: 'Value', suffix: 'V', default: 230, exclusiveMin: 0, max: PW_RMS_MAX }),
      ],
      output: {
        headline: q('result', 'Result (peak from RMS, otherwise RMS)'),
        stats: [q('rms', 'RMS'), q('peak', 'Peak'), q('pp', 'Peak to peak'), q('avg', 'Average (rectified)'), n3('crest', 'Crest factor (peak / RMS)'), n3('form', 'Form factor (RMS / average)')],
        table: { path: 'rows', columns: [{ path: 'wave', label: 'Waveform', format: 'term' }, { path: 'rms', label: 'RMS', format: 'qty' }, { path: 'peak', label: 'Peak', format: 'qty' }, { path: 'pp', label: 'Peak to peak', format: 'qty' }, { path: 'avg', label: 'Average', format: 'qty' }] },
      },
      answer: 'A sine wave of 230 V RMS peaks at 230 x √2 = 325.27 V, swings 650.54 V peak to peak and has a rectified average of 2 x 325.27 / π = 207.07 V. A square wave\'s RMS equals its peak, and a triangle wave\'s RMS is its peak / √3: 10 V peak gives 5.77 V RMS.',
      method: [
        'Sine: RMS = peak / √2 (0.7071 x peak), average = 2 x peak / π (0.6366 x peak).',
        'Square with a 50% duty cycle: RMS = average = peak. Triangle and sawtooth: RMS = peak / √3 (0.5774 x peak), average = peak / 2.',
        'Peak to peak = 2 x peak for waves symmetric about zero. Crest factor = peak / RMS; form factor = RMS / average.',
      ],
      limits: [
        'Ideal waveforms symmetric about zero with no DC offset. Distorted mains, pulse trains with other duty cycles and offsets need a true RMS measurement.',
        'The average is the rectified average, the mean of the absolute value: the plain mean over a whole cycle of these waves is zero. Many cheap meters read the average and scale it as if the wave were a sine.',
      ],
      examples: [
        { id: 'mains-230', title: '230 V RMS mains (sine)', input: { wave: 'sine', given: 'rms', value: 230 } },
        { id: 'us-120', title: '120 V RMS mains (sine)', input: { wave: 'sine', given: 'rms', value: 120 } },
        { id: 'triangle-10', title: 'Triangle wave of 10 V peak', input: { wave: 'triangle', given: 'peak', value: 10 } },
      ],
      cta: 'work', cta2: 'areas', related: ['ohms-law-calculator', 'rlc-impedance-calculator', 'three-phase-current-calculator', 'watt-hour-calculator'],
    },
    // ---- 13. TNT equivalent -----------------------------------------------------------------------
    {
      ...common, id: 'PW013', slug: 'tnt-equivalent-calculator', fn: 'pwTnt',
      sourceIds: ['nistUnits'], sources: [NIST],
      name: 'TNT Equivalent Calculator', line: 'Energy to tonnes of TNT and back',
      title: 'TNT Equivalent Calculator: Energy to Tonnes of TNT | LIVDAR',
      description: 'Convert an energy in joules, kWh, MWh, kcal or BTU into grams, kilograms, tonnes, kilotonnes or megatonnes of TNT, and back, at 4.184 x 10⁹ J per tonne.',
      h1: 'TNT equivalent calculator',
      intro: 'Enter an energy to see it as an amount of TNT, or a TNT yield to get the energy. One tonne of TNT is 4.184 gigajoules by definition, the unit used for explosions and impacts.',
      terms: { g: 'Grams of TNT', kg: 'Kilograms of TNT', t: 'Tonnes of TNT', kt: 'Kilotonnes of TNT', mt: 'Megatonnes of TNT' },
      inputs: [
        f('direction', 'select', { label: 'Convert', default: 'toTnt', options: opts([['toTnt', 'Energy to TNT'], ['fromTnt', 'TNT to energy']]) }),
        f('energy', 'number', { label: 'Energy', default: 1000, exclusiveMin: 0, max: PW_TNT_MAX.energy }),
        f('eUnit', 'select', {
          label: 'Energy unit', default: 'kwh', options: opts([['kwh', 'kilowatt-hours (kWh)'], ['mwh', 'megawatt-hours (MWh)'], ['gwh', 'gigawatt-hours (GWh)'], ['j', 'joules (J)'], ['kj', 'kilojoules (kJ)'], ['mj', 'megajoules (MJ)'], ['gj', 'gigajoules (GJ)'], ['kcal', 'kilocalories (kcal)'], ['btu', 'British thermal units (BTU)']]),
          presets: { kwh: { energy: 1000 }, mwh: { energy: 1 }, gwh: { energy: 1 }, j: { energy: 1000000000 }, kj: { energy: 1000000 }, mj: { energy: 1000 }, gj: { energy: 1 }, kcal: { energy: 1000000 }, btu: { energy: 1000000 } },
        }),
        f('tnt', 'number', { label: 'Amount of TNT', default: 1, exclusiveMin: 0, max: PW_TNT_MAX.tnt }),
        f('tUnit', 'select', { label: 'TNT unit', default: 't', options: opts([['t', 'tonnes (t)'], ['g', 'grams (g)'], ['kg', 'kilograms (kg)'], ['kt', 'kilotonnes (kt)'], ['mt', 'megatonnes (Mt)']]), presets: { t: { tnt: 1 }, g: { tnt: 100 }, kg: { tnt: 1 }, kt: { tnt: 15 }, mt: { tnt: 1 } } }),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [q('joules', 'Energy in joules'), q('kwh', 'Energy in watt-hours'), q('tonnes', 'Tonnes of TNT'), q('kg', 'Kilograms of TNT'), q('mass', 'Mass equivalent (E = mc²)')],
        table: { path: 'rows', columns: [{ path: 'unit', label: 'Unit', format: 'term' }, { path: 'value', label: 'Amount', format: 'qty' }] },
      },
      answer: 'One tonne of TNT is 4.184 x 10⁹ J by definition, so 1,000 kWh (3.6 x 10⁹ J) equals 3.6 / 4.184 = 0.86 t, or 860.4 kg of TNT. The other way, a yield of 15 kilotonnes releases 15,000 x 4.184 x 10⁹ = 62.76 TJ, or 17.43 GWh.',
      method: [
        'Tonnes of TNT = energy in joules / 4,184,000,000. One gram of TNT is 4,184 J, which is exactly one kilocalorie; a kilotonne is 4.184 TJ and a megatonne 4.184 PJ (NIST SP 811).',
        'Energy units: 1 kWh = 3,600,000 J, 1 kcal = 4,184 J, 1 BTU = 1,055.06 J (International Table). The mass equivalent is E / c² with c = 299,792,458 m/s.',
      ],
      limits: [
        'The TNT equivalent is a conventional unit of energy. Real TNT releases about 4.1 to 4.6 MJ per kilogram depending on the measurement, so the definition is a round reference, not a chemical measurement.',
        'It compares amounts of energy only, not how fast the energy is released or its effects; a slow release of the same energy does no comparable damage.',
      ],
      examples: [
        { id: 'mwh', title: '1,000 kWh as TNT', input: { direction: 'toTnt', energy: 1000, eUnit: 'kwh' } },
        { id: 'yield-15kt', title: 'Energy of a 15 kilotonne yield', input: { direction: 'fromTnt', tnt: 15, tUnit: 'kt', eUnit: 'gwh' } },
        { id: 'food', title: 'A 2,000 kcal daily diet as TNT', input: { direction: 'toTnt', energy: 2000, eUnit: 'kcal' } },
      ],
      cta: 'pulse', cta2: 'stay', related: ['energy-converter', 'mass-energy-calculator', 'kinetic-energy-calculator', 'potential-energy-calculator'],
    },
  ];
}

export const ART = {
  'earth-curvature-calculator': ['the curve of the sea hiding the base of a distant island', 'a calm sea with a curved horizon, a small lighthouse and a distant island whose base is hidden, and a person on a beach with binoculars'],
  'three-phase-current-calculator': ['three wires carrying power to a motor', 'an electric motor connected by three coloured cables to a grey distribution box, with a clamp meter around one cable'],
  'wire-size-calculator': ['choosing a thicker cable for a long run', 'a row of copper cables of increasing thickness, a cable drum and a wire stripper on a workbench'],
  'time-dilation-calculator': ['clocks running at different rates in space', 'a small rocket with a glowing trail beside two round clocks, one stretched, and a blue planet in the background'],
  'mass-energy-calculator': ['a tiny mass holding an enormous energy', 'a small glowing cube on a balance scale opposite a large stack of batteries and a burst of light'],
  'schwarzschild-radius-calculator': ['a black hole with its event horizon', 'a black sphere surrounded by a glowing orange disc and a small star being pulled into a spiral'],
  'angle-of-incidence-calculator': ['a light beam bending as it enters water', 'a glass of water with a straw that appears bent, a beam of light hitting the surface and a protractor'],
  'carnot-efficiency-calculator': ['an engine working between hot and cold', 'a small steam engine between a red flame on one side and a blue ice block on the other, with a turning wheel'],
  'doppler-effect-calculator': ['the pitch of a siren changing as it passes', 'an ambulance on a road with sound wave rings squeezed in front and stretched behind, and a listener at the roadside'],
  'redshift-calculator': ['light from a distant galaxy stretched to red', 'a spiral galaxy, a telescope and a light spectrum band with lines shifted towards red'],
  'rlc-impedance-calculator': ['a resistor, a coil and a capacitor in a circuit', 'a breadboard with a resistor, a copper coil and a round capacitor wired together, and a small oscilloscope showing a wave'],
  'rms-voltage-calculator': ['the height and effective value of an alternating wave', 'an oscilloscope showing a smooth sine wave, a square wave and a triangle wave, with a plug and a multimeter'],
  'tnt-equivalent-calculator': ['energy measured as an amount of explosive', 'a stack of red dynamite sticks with a fuse on a balance scale opposite a lightning bolt and a battery'],
};
