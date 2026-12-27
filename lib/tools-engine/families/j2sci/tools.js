// Family j2sci: tool definitions (owned by its builder, round J group j2).
// Air and altitude, lab formulas, computing, probability and calendar,
// kitchen, audiobook and sports calculators. Ids use the QF prefix. Every
// formula is a standard definition cited in the tool's sources; every price,
// rate or product strength is the reader's input. HOLD until the owner
// approves them. No research figures here (this repository is public).

import { schemaField as f } from '../../core.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const when = (field, ...values) => ({ showWhen: { field, in: values } });
const BASE = { status: 'HOLD', researchDecision: 'DISCOVERY_2026_12_19_J_MEASURED', riskClass: 'low', batch: 32, engineId: 'EVERYDAY', family: 'j2sci', category: 'everyday', sourceIds: [], cta: 'work', cta2: 'areas' };
const TRAVEL = { ...BASE, category: 'travel', cta: 'stay', cta2: 'pulse' };
const KITCHEN = { ...BASE, cta: 'stay', cta2: 'work' };
const SPORT = { ...BASE, cta: 'areas', cta2: 'pulse' };
const q = (path, label) => ({ path, format: 'qty', label });
const pct = (path, label) => ({ path, format: 'pct', label });
const n2 = (path, label) => ({ path, format: 'num2', label });
const n3 = (path, label) => ({ path, format: 'num3', label });
const int = (path, label) => ({ path, format: 'int', label });
const txt = (path, label) => ({ path, format: 'text', label });
const term = (path, label) => ({ path, format: 'term', label });
const date = (path, label) => ({ path, format: 'isoDate', label });

const USSA = { name: 'U.S. Standard Atmosphere, 1976 (NOAA, NASA and USAF): temperature lapse of 6.5 K per km, sea level 1013.25 hPa and 15 °C', url: 'https://ntrs.nasa.gov/citations/19770009539' };
const PHAK = { name: 'FAA Pilot’s Handbook of Aeronautical Knowledge (FAA-H-8083-25), chapters on aircraft performance (density altitude) and on crosswind and headwind components', url: 'https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/phak' };
const MAGNUS = { name: 'Alduchov and Eskridge (1996), Improved Magnus form approximation of saturation vapor pressure, Journal of Applied Meteorology 35: 601 to 609', url: 'https://doi.org/10.1175/1520-0450(1996)035%3C0601:IMFAOS%3E2.0.CO;2' };
const NIST_SI = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };
const CODATA_R = { name: 'NIST CODATA: molar gas constant R = 8.314462618 J/(mol K)', url: 'https://physics.nist.gov/cgi-bin/cuu/Value?r' };
const ARRHENIUS = { name: 'IUPAC Compendium of Chemical Terminology (Gold Book): Arrhenius equation', url: 'https://goldbook.iupac.org/terms/view/A00446' };
const BEER = { name: 'IUPAC Compendium of Chemical Terminology (Gold Book): Beer-Lambert law', url: 'https://goldbook.iupac.org/terms/view/B00626' };
const OLIGO = { name: 'Kibbe (2007), OligoCalc: an online oligonucleotide properties calculator, Nucleic Acids Research 35: W43 to W46 (basic and Wallace Tm formulas)', url: 'https://doi.org/10.1093/nar/gkm234' };
const RYCHLIK = { name: 'Rychlik, Spencer and Rhoads (1990), Optimization of the annealing temperature for DNA amplification in vitro, Nucleic Acids Research 18: 6409 to 6412', url: 'https://doi.org/10.1093/nar/18.21.6409' };
const OSAC_BPA = { name: 'NIST Organization of Scientific Area Committees: Bloodstain Pattern Analysis Subcommittee (standards and terminology)', url: 'https://www.nist.gov/osac/bloodstain-pattern-analysis-subcommittee' };
const ECMA = { name: 'ECMAScript Language Specification: bitwise shift operators (left shift, signed and unsigned right shift)', url: 'https://tc39.es/ecma262/' };
const POSIX = { name: 'The Open Group Base Specifications (POSIX): chmod, change the file modes', url: 'https://pubs.opengroup.org/onlinepubs/9699919799/utilities/chmod.html' };
const MW_BDAY = { name: 'Weisstein, Birthday Problem, MathWorld (Wolfram Research)', url: 'https://mathworld.wolfram.com/BirthdayProblem.html' };
const ISO8601 = { name: 'ISO 8601-1:2019 Date and time: year 0000 is 1 BC in the proleptic Gregorian calendar (astronomical year numbering)', url: 'https://www.iso.org/standard/70907.html' };
const USNO_EASTER = { name: 'U.S. Naval Observatory: The Date of Easter (Gregorian algorithm of J.-M. Oudin, and the Julian method of the Eastern churches)', url: 'https://aa.usno.navy.mil/faq/easter' };
const OIML = { name: 'OIML R 22, International alcoholometric tables (alcohol strength as a volume fraction at 20 °C)', url: 'https://www.oiml.org/en/files/pdf_r/r022-e75.pdf' };
const CFR_PROOF = { name: '27 CFR 30.11 (US): proof is twice the percent of alcohol by volume', url: 'https://www.law.cornell.edu/cfr/text/27/30.11' };
const CFR_BACON = { name: '9 CFR 424.22 (US): ingoing sodium nitrite in bacon, 120 ppm when pumped or immersion cured and up to 200 ppm when dry cured', url: 'https://www.law.cornell.edu/cfr/text/9/424.22' };
const ECFR_BACON = { name: 'eCFR: 9 CFR 424.22(b), nitrite in bacon (pumped 120 ppm ingoing, immersion cured at most 120 ppm, dry cured at most 200 ppm, on the skin free green weight of the belly), official text up to date as of 17 December 2026, read on 20 December 2026', url: 'https://www.ecfr.gov/current/title-9/chapter-III/subchapter-E/part-424/subpart-C/section-424.22' };
const KAB = { name: 'King Arthur Baking: Baker’s percentage (every ingredient as a percentage of the flour weight)', url: 'https://www.kingarthurbaking.com/pro/reference/bakers-percentage' };
const USBC = { name: 'United States Bowling Congress: playing rules (averages and handicap)', url: 'https://bowl.com/rules' };
const MLB_ERA = { name: 'MLB glossary: Earned Run Average (ERA)', url: 'https://www.mlb.com/glossary/standard-stats/earned-run-average' };
const MLB_WHIP = { name: 'MLB glossary: Walks and hits per inning pitched (WHIP)', url: 'https://www.mlb.com/glossary/standard-stats/walks-and-hits-per-inning-pitched' };
const NBA_RIM = { name: 'NBA Official Rules, Rule No. 1: the basket ring is 10 feet above the floor', url: 'https://official.nba.com/rule-no-1-court-dimensions-equipment/' };

export function TOOLS() {
  return [
    // ---- QF001 Density altitude -------------------------------------------------------
    {
      ...TRAVEL, id: 'QF001', slug: 'density-altitude-calculator', fn: 'qfDensityAltitude', sources: [USSA, PHAK, MAGNUS],
      name: 'Density Altitude Calculator', line: 'Density and pressure altitude from elevation, altimeter and temperature',
      title: 'Density Altitude Calculator: From Altimeter and Temperature | LIVDAR',
      description: 'Find density altitude and pressure altitude from field elevation, altimeter setting and air temperature, with an optional dew point for humid air.',
      h1: 'Density altitude calculator',
      intro: 'Enter the field elevation, the altimeter setting (QNH) and the outside air temperature. Add the dew point to include humidity, which lowers the air density a little more.',
      inputs: [
        f('elevUnit', 'select', { label: 'Elevation unit', default: 'ft', options: opts([['ft', 'feet (ft)'], ['m', 'metres (m)']]), presets: { ft: { elevation: 5000 }, m: { elevation: 1500 } } }),
        f('elevation', 'number', { label: 'Field elevation', default: 5000, min: -1500, max: 15000 }),
        f('altUnit', 'select', { label: 'Altimeter setting unit', default: 'inHg', options: opts([['inHg', 'inches of mercury (inHg)'], ['hPa', 'hectopascals (hPa)']]) }),
        f('altInHg', 'number', { label: 'Altimeter setting', suffix: 'inHg', default: 29.92, min: 27.5, max: 31.5, step: 0.01, ...when('altUnit', 'inHg') }),
        f('altHpa', 'number', { label: 'Altimeter setting (QNH)', suffix: 'hPa', default: 1013.25, min: 930, max: 1070, step: 0.25, ...when('altUnit', 'hPa') }),
        f('tempUnit', 'select', { label: 'Temperature unit', default: 'c', options: opts([['c', 'Celsius (°C)'], ['f', 'Fahrenheit (°F)']]) }),
        f('tempC', 'number', { label: 'Outside air temperature', suffix: '°C', default: 30, min: -50, max: 55, ...when('tempUnit', 'c') }),
        f('tempF', 'number', { label: 'Outside air temperature', suffix: '°F', default: 86, min: -58, max: 131, ...when('tempUnit', 'f') }),
        f('humidity', 'select', { label: 'Humidity', default: 'dry', options: opts([['dry', 'Dry air'], ['dewC', 'Use the dew point in °C'], ['dewF', 'Use the dew point in °F']]) }),
        f('dewC', 'number', { label: 'Dew point', suffix: '°C', default: 15, min: -50, max: 55, crossCheck: true, hint: 'Not above the air temperature', ...when('humidity', 'dewC') }),
        f('dewF', 'number', { label: 'Dew point', suffix: '°F', default: 59, min: -58, max: 131, crossCheck: true, hint: 'Not above the air temperature', ...when('humidity', 'dewF') }),
      ],
      output: {
        headline: q('headline', 'Density altitude'),
        stats: [q('daFt', 'Density altitude in feet'), q('daM', 'Density altitude in metres'), q('paFt', 'Pressure altitude in feet'), q('paM', 'Pressure altitude in metres'), q('aboveField', 'Density altitude above the field'),
          q('stationHpa', 'Station pressure'), q('stationInHg', 'Station pressure in inHg'), q('density', 'Air density'), pct('densityPct', 'Air density as a share of sea level standard'),
          q('isaTemp', 'Standard temperature at this pressure altitude'), q('deviation', 'Temperature above standard'), q('ruleFt', 'Rule of thumb: PA + 120 ft per °C above standard')],
      },
      answer: 'Density altitude is the height in the standard atmosphere where the air is as thin as the air around you. At a 5,000 ft field with the altimeter at 29.92 inHg and 30 °C, the standard temperature is about 5 °C, so the air is 25 °C warmer than standard and the density altitude is about 7,802 ft, 2,800 ft above the field. Adding a 15 °C dew point raises it to about 8,050 ft.',
      method: [
        'Station pressure p = QNH x (1 - 0.0065 h / 288.15)^5.25588; pressure altitude = (288.15 / 0.0065) x (1 - (p / 1013.25)^(1 / 5.25588)), with h in metres (U.S. Standard Atmosphere 1976).',
        'Air density ρ = p / (R Tv), with R = 8.31432 / 0.0289644 = 287.053 J/(kg K) and the virtual temperature Tv = T / (1 - (e / p)(1 - 0.622)); e is the vapour pressure at the dew point (Magnus formula, Alduchov and Eskridge 1996).',
        'Density altitude = (288.15 / 0.0065) x (1 - (ρ / ρ0)^(1 / 4.25588)), the standard atmosphere height with that density; ρ0 = 101,325 Pa / (R x 288.15 K) = 1.225 kg/m³, the standard sea level density with the same R. The FAA rule of thumb PA + 120 ft per °C above standard is shown for comparison.',
      ],
      limits: [
        'For planning and learning, not a replacement for the performance charts of your aircraft or engine maker.',
        'Uses one temperature and pressure at the field; the air above can differ from the standard lapse rate.',
      ],
      examples: [
        { id: 'hot', title: '5,000 ft field, 29.92 inHg, 30 °C', input: { elevUnit: 'ft', elevation: 5000, altUnit: 'inHg', altInHg: 29.92, tempUnit: 'c', tempC: 30, humidity: 'dry' } },
        { id: 'humid', title: 'Same field with a 15 °C dew point', input: { elevUnit: 'ft', elevation: 5000, altUnit: 'inHg', altInHg: 29.92, tempUnit: 'c', tempC: 30, humidity: 'dewC', dewC: 15 } },
        { id: 'metric', title: '1,500 m, QNH 1013.25 hPa, 30 °C', input: { elevUnit: 'm', elevation: 1500, altUnit: 'hPa', altHpa: 1013.25, tempUnit: 'c', tempC: 30, humidity: 'dry' } },
      ],
      related: ['air-pressure-at-altitude-calculator', 'crosswind-calculator', 'dew-point-calculator'],
    },
    // ---- QF002 Air pressure at altitude ------------------------------------------------
    {
      ...TRAVEL, id: 'QF002', slug: 'air-pressure-at-altitude-calculator', fn: 'qfAirPressure', sources: [USSA, NIST_SI],
      name: 'Air Pressure at Altitude Calculator', line: 'Standard air pressure, temperature and density at any height',
      title: 'Air Pressure at Altitude Calculator: hPa, psi and inHg | LIVDAR',
      description: 'Standard air pressure at a height up to 20 km in hPa, kPa, psi, inHg, mmHg and atm, with the share of sea level pressure, temperature and air density.',
      h1: 'Air pressure at altitude calculator',
      intro: 'Enter the altitude above sea level. The sea level pressure and temperature start at the standard 1013.25 hPa and 15 °C; change them to match the day.',
      inputs: [
        f('unit', 'select', { label: 'Altitude unit', default: 'm', options: opts([['m', 'metres (m)'], ['ft', 'feet (ft)']]) }),
        f('altM', 'number', { label: 'Altitude', suffix: 'm', default: 2000, min: -500, max: 20000, ...when('unit', 'm') }),
        f('altFt', 'number', { label: 'Altitude', suffix: 'ft', default: 6500, min: -1600, max: 65000, ...when('unit', 'ft') }),
        f('seaLevel', 'number', { label: 'Sea level pressure', suffix: 'hPa', default: 1013.25, min: 870, max: 1085, step: 0.25, advanced: true }),
        f('seaTemp', 'number', { label: 'Sea level temperature', suffix: '°C', default: 15, min: -40, max: 50, advanced: true }),
      ],
      output: {
        headline: q('headline', 'Air pressure'),
        stats: [q('kpa', 'In kPa'), q('psi', 'In psi'), q('inhg', 'In inHg'), q('mmhg', 'In mmHg'), q('atm', 'In standard atmospheres'), pct('pct', 'Share of sea level pressure'), q('temp', 'Standard temperature there'), q('density', 'Air density'), q('metres', 'Altitude in metres')],
        table: { path: 'rows', columns: [{ path: 'alt', label: 'Altitude', format: 'qty' }, { path: 'p', label: 'Pressure', format: 'qty' }] },
      },
      answer: 'In the standard atmosphere, pressure falls with height as p = 1013.25 x (1 - 0.0065 h / 288.15)^5.25588. At 2,000 m that is 794.95 hPa, about 78.5% of sea level pressure or 11.53 psi, with a standard temperature of 2 °C. At 1 mile (5,280 ft) it is 834.28 hPa, and at the height of Everest, 8,849 m, about 314 hPa, under a third of sea level.',
      method: [
        'Up to 11 km: T = T0 - 0.0065 h and p = p0 (T / T0)^5.25588, with the exponent g M / (R L) of the U.S. Standard Atmosphere 1976 (g = 9.80665 m/s², M = 0.0289644 kg/mol, R = 8.31432 J/(mol K), L = 0.0065 K/m).',
        'From 11 to 20 km the temperature is constant and p = p11 exp(-g M (h - 11,000) / (R T11)). Density = p / (287.05 T).',
        '1 psi = 68.9476 hPa, 1 inHg = 33.8639 hPa and 1 mmHg = 1.33322 hPa (NIST SP 811).',
      ],
      limits: [
        'A model of average air: on a real day the pressure at a height can be a few percent higher or lower.',
        'Heights up to 20 km. For oxygen and health at altitude, ask a doctor; this tool gives physics only.',
      ],
      examples: [
        { id: 'twokm', title: '2,000 m', input: { unit: 'm', altM: 2000 } },
        { id: 'mile', title: '5,280 ft (one mile high)', input: { unit: 'ft', altFt: 5280 } },
        { id: 'everest', title: '8,849 m', input: { unit: 'm', altM: 8849 } },
      ],
      related: ['density-altitude-calculator', 'boiling-point-calculator', 'pressure-calculator'],
    },
    // ---- QF003 Crosswind ----------------------------------------------------------------
    {
      ...TRAVEL, id: 'QF003', slug: 'crosswind-calculator', fn: 'qfCrosswind', sources: [PHAK],
      name: 'Crosswind Calculator', line: 'Crosswind and headwind components for a runway',
      title: 'Crosswind Calculator: Runway Crosswind and Headwind | LIVDAR',
      description: 'Split the wind into its crosswind and headwind or tailwind components for any runway, with the gust crosswind and a table from 0 to 90 degrees.',
      h1: 'Crosswind calculator',
      intro: 'Enter the runway number (27 for a heading of 270°), the wind direction it blows from and its speed. Add the gust speed if one is reported.',
      terms: { right: 'From the right', left: 'From the left', none: 'None', head: 'Headwind', tail: 'Tailwind' },
      inputs: [
        f('runway', 'integer', { label: 'Runway number', default: 27, min: 1, max: 36, hint: 'Heading divided by 10: runway 09 is 090°' }),
        f('windDir', 'number', { label: 'Wind from', suffix: '°', default: 300, min: 0, max: 360 }),
        f('windSpeed', 'number', { label: 'Wind speed', default: 20, min: 0, max: 250 }),
        f('gust', 'number', { label: 'Gusts (0 for none)', default: 28, min: 0, max: 300 }),
        f('speedUnit', 'select', { label: 'Speed unit', default: 'kt', options: opts([['kt', 'knots (kt)'], ['kmh', 'km/h'], ['mph', 'mph'], ['ms', 'm/s']]) }),
      ],
      output: {
        headline: q('headline', 'Crosswind component'),
        stats: [term('side', 'Crosswind from'), q('headwind', 'Headwind component (negative: tailwind)'), term('along', 'Along the runway'), q('gustCross', 'Crosswind in the gusts'), q('angle', 'Angle between wind and runway'), q('heading', 'Runway heading')],
        table: { path: 'rows', columns: [{ path: 'angle', label: 'Angle off the runway', format: 'qty' }, { path: 'cross', label: 'Crosswind', format: 'qty' }, { path: 'head', label: 'Headwind', format: 'qty' }] },
      },
      answer: 'Crosswind = wind speed x sin(angle) and headwind = wind speed x cos(angle), where the angle is between the wind direction and the runway heading. Runway 27 points 270°; a wind from 300° at 20 kt is 30° off, so the crosswind is 20 x 0.5 = 10 kt from the right and the headwind 20 x 0.866 = 17.3 kt. In gusts of 28 kt the crosswind reaches 14 kt.',
      method: [
        'Angle = wind direction - runway heading, brought into the range -180° to 180°; runway heading = runway number x 10°.',
        'Crosswind = V sin(angle), positive from the right; headwind = V cos(angle), negative for a tailwind (FAA Pilot’s Handbook of Aeronautical Knowledge).',
      ],
      limits: [
        'METAR and TAF winds are given from true north, while runway numbers and tower winds are magnetic: use both from the same reference.',
        'Compare the result with the demonstrated crosswind of your aircraft and your own limits; this tool does not judge if a landing is safe.',
      ],
      examples: [
        { id: 'thirty', title: 'Runway 27, wind 300° at 20 kt, gusts 28', input: { runway: 27, windDir: 300, windSpeed: 20, gust: 28, speedUnit: 'kt' } },
        { id: 'direct', title: 'Runway 09, wind 180° at 15 kt', input: { runway: 9, windDir: 180, windSpeed: 15, gust: 0, speedUnit: 'kt' } },
      ],
      related: ['wind-correction-angle-calculator', 'density-altitude-calculator', 'flight-distance-calculator', 'angle-of-elevation-calculator'],
    },
    // ---- QF004 Absolute humidity --------------------------------------------------------
    {
      ...BASE, id: 'QF004', slug: 'absolute-humidity-calculator', fn: 'qfAbsoluteHumidity', sources: [MAGNUS, NIST_SI],
      name: 'Absolute Humidity Calculator', line: 'Grams of water vapour per cubic metre from temperature and relative humidity',
      title: 'Absolute Humidity Calculator: g/m³ from Temperature and RH | LIVDAR',
      description: 'Turn temperature and relative humidity into absolute humidity in g/m³ and grains per cubic foot, with vapour pressure, mixing ratio and dew point.',
      h1: 'Absolute humidity calculator',
      intro: 'Enter the air temperature and the relative humidity. The air pressure only changes the mixing ratio and specific humidity; leave it at sea level unless you are high up.',
      inputs: [
        f('tempUnit', 'select', { label: 'Temperature unit', default: 'c', options: opts([['c', 'Celsius (°C)'], ['f', 'Fahrenheit (°F)']]) }),
        f('tempC', 'number', { label: 'Air temperature', suffix: '°C', default: 25, min: -40, max: 60, ...when('tempUnit', 'c') }),
        f('tempF', 'number', { label: 'Air temperature', suffix: '°F', default: 77, min: -40, max: 140, ...when('tempUnit', 'f') }),
        f('rh', 'number', { label: 'Relative humidity', suffix: '%', default: 50, exclusiveMin: 0, max: 100 }),
        f('pressure', 'number', { label: 'Air pressure', suffix: 'hPa', default: 1013.25, min: 300, max: 1100, advanced: true }),
      ],
      output: {
        headline: q('headline', 'Absolute humidity'),
        stats: [q('grains', 'In grains per cubic foot'), q('saturation', 'Most the air can hold at this temperature'), q('vp', 'Vapour pressure'), q('svp', 'Saturation vapour pressure'), q('mixing', 'Mixing ratio'), q('specific', 'Specific humidity'), q('dew', 'Dew point')],
      },
      answer: 'Absolute humidity is the mass of water vapour in a cubic metre of air: AH = e / (Rv T), with e the vapour pressure. At 25 °C the saturation vapour pressure is 31.62 hPa, so at 50% relative humidity e = 15.81 hPa and AH = 1,580.9 / (461.52 x 298.15) = 11.49 g/m³, half of the 22.98 g/m³ the air could hold. The dew point is 13.9 °C.',
      method: [
        'Saturation vapour pressure es = 6.1094 exp(17.625 T / (T + 243.04)) hPa, T in °C (Magnus form, Alduchov and Eskridge 1996); vapour pressure e = RH / 100 x es.',
        'Absolute humidity = e / (Rv T) with Rv = 461.52 J/(kg K) and T in kelvin; 1 g/m³ = 0.437 grains per cubic foot (NIST SP 811).',
        'Mixing ratio = 622 e / (p - e) g/kg; specific humidity = 622 e / (p - 0.378 e) g/kg; the dew point inverts the Magnus formula.',
      ],
      limits: [
        'Over liquid water; below 0 °C, air over ice saturates slightly sooner.',
        'Accuracy is that of your hygrometer: a reading off by 3 points of RH moves the result by about 6%.',
      ],
      examples: [
        { id: 'room', title: '25 °C at 50% RH', input: { tempUnit: 'c', tempC: 25, rh: 50 } },
        { id: 'humid', title: '86 °F at 80% RH', input: { tempUnit: 'f', tempF: 86, rh: 80 } },
      ],
      related: ['dew-point-calculator', 'feels-like-temperature-calculator', 'density-altitude-calculator'],
    },
    // ---- QF005 Activation energy ----------------------------------------------------------
    {
      ...BASE, id: 'QF005', slug: 'activation-energy-calculator', fn: 'qfActivationEnergy', sources: [ARRHENIUS, CODATA_R],
      name: 'Activation Energy Calculator', line: 'Arrhenius activation energy from two rate constants, or a rate at a new temperature',
      title: 'Activation Energy Calculator: Arrhenius Equation | LIVDAR',
      description: 'Find the activation energy from rate constants at two temperatures with the Arrhenius equation, or the rate constant at a new temperature from Ea.',
      h1: 'Activation energy calculator',
      intro: 'Enter two rate constants and their temperatures to find Ea, or one rate constant, its temperature and Ea to find the rate at another temperature. The rate constants only need the same unit.',
      inputs: [
        f('find', 'select', { label: 'Find', default: 'ea', options: opts([['ea', 'Activation energy from two rates'], ['k2', 'Rate constant at a second temperature']]) }),
        f('tempUnit', 'select', { label: 'Temperature unit', default: 'c', options: opts([['c', 'Celsius (°C)'], ['k', 'Kelvin (K)']]) }),
        f('t1', 'number', { label: 'Temperature 1', suffix: '°C', default: 25, min: -200, max: 2000, ...when('tempUnit', 'c') }),
        f('t1k', 'number', { label: 'Temperature 1', suffix: 'K', default: 298.15, exclusiveMin: 0, max: 2300, ...when('tempUnit', 'k') }),
        f('k1', 'number', { label: 'Rate constant at temperature 1', default: 0.002, exclusiveMin: 0, max: 1e15 }),
        f('t2', 'number', { label: 'Temperature 2', suffix: '°C', default: 35, min: -200, max: 2000, crossCheck: true, ...when('tempUnit', 'c') }),
        f('t2k', 'number', { label: 'Temperature 2', suffix: 'K', default: 308.15, exclusiveMin: 0, max: 2300, crossCheck: true, ...when('tempUnit', 'k') }),
        f('k2', 'number', { label: 'Rate constant at temperature 2', default: 0.0044, exclusiveMin: 0, max: 1e15, ...when('find', 'ea') }),
        f('ea', 'number', { label: 'Activation energy', suffix: 'kJ/mol', default: 50, min: -1000, max: 1000, crossCheck: true, ...when('find', 'k2') }),
      ],
      output: {
        headline: q('headline', 'Activation energy (or the rate constant k2)'),
        stats: [q('eaKj', 'Activation energy'), q('eaKcal', 'In kcal/mol'), q('eaEv', 'Per molecule, in electronvolts'), q('k2', 'Rate constant at temperature 2'), q('ratio', 'k2 / k1'), q('per10', 'Rate factor for 10 K warmer than T1'), q('lnA', 'ln A (pre-exponential factor, in the unit of k)'), q('T1', 'Temperature 1'), q('T2', 'Temperature 2')],
      },
      answer: 'From the Arrhenius equation, Ea = R ln(k2 / k1) / (1/T1 - 1/T2). A reaction whose rate constant goes from 0.002 at 25 °C (298.15 K) to 0.0044 at 35 °C (308.15 K) has Ea = 8.3145 x ln 2.2 / (0.0033540 - 0.0032452) = 60.2 kJ/mol, or 14.4 kcal/mol. The other way, Ea = 50 kJ/mol makes a reaction 1.91 times faster from 300 K to 310 K.',
      method: [
        'k = A exp(-Ea / (R T)) (IUPAC Gold Book), so ln(k2 / k1) = (Ea / R)(1/T1 - 1/T2) with T in kelvin (°C + 273.15).',
        'Ea = R ln(k2 / k1) / (1/T1 - 1/T2) and k2 = k1 exp(-(Ea / R)(1/T2 - 1/T1)), with R = 8.314462618 J/(mol K) (CODATA). 1 kcal = 4.184 kJ; 1 eV per molecule = 96.485 kJ/mol.',
      ],
      limits: [
        'Assumes A and Ea do not change between the two temperatures; for a wide range, fit ln k against 1/T from more points.',
        'The two temperatures must differ; k1 and k2 must be in the same unit.',
      ],
      examples: [
        { id: 'ea', title: 'k from 0.002 at 25 °C to 0.0044 at 35 °C', input: { find: 'ea', tempUnit: 'c', t1: 25, t2: 35, k1: 0.002, k2: 0.0044 } },
        { id: 'k2', title: 'Ea 50 kJ/mol, k = 1 at 300 K, rate at 310 K', input: { find: 'k2', tempUnit: 'k', t1k: 300, t2k: 310, k1: 1, ea: 50 } },
      ],
      related: ['half-life-calculator', 'ideal-gas-law-calculator', 'beer-lambert-law-calculator'],
    },
    // ---- QF006 Beer-Lambert ------------------------------------------------------------------
    {
      ...BASE, id: 'QF006', slug: 'beer-lambert-law-calculator', fn: 'qfBeerLambert', sources: [BEER],
      name: 'Beer-Lambert Law Calculator', line: 'Absorbance, concentration, molar absorptivity or path length: A = ε l c',
      title: 'Beer-Lambert Law Calculator: Absorbance and Concentration | LIVDAR',
      description: 'Solve A = ε l c for absorbance, concentration, molar absorptivity or path length, with transmittance in percent and the concentration in mmol/L and µmol/L.',
      h1: 'Beer-Lambert law calculator',
      intro: 'Pick what to find and enter the other three. The molar absorptivity ε is in L/(mol·cm), the path length in cm (1 cm for a standard cuvette) and the concentration in mol/L.',
      inputs: [
        f('find', 'select', { label: 'Find', default: 'a', options: opts([['a', 'Absorbance A'], ['c', 'Concentration c'], ['epsilon', 'Molar absorptivity ε'], ['l', 'Path length l']]) }),
        f('a', 'number', { label: 'Absorbance A', default: 0.75, min: 0, max: 10, step: 0.001, ...when('find', 'c', 'epsilon', 'l') }),
        f('epsilon', 'number', { label: 'Molar absorptivity ε', suffix: 'L/(mol·cm)', default: 5000, exclusiveMin: 0, max: 1e7, ...when('find', 'a', 'c', 'l') }),
        f('l', 'number', { label: 'Path length l', suffix: 'cm', default: 1, exclusiveMin: 0, max: 1000, ...when('find', 'a', 'c', 'epsilon') }),
        f('c', 'number', { label: 'Concentration c', suffix: 'mol/L', default: 0.0001, exclusiveMin: 0, max: 10000, step: 0.000001, ...when('find', 'a', 'epsilon', 'l') }),
      ],
      output: {
        headline: q('headline', 'Result'),
        stats: [q('a', 'Absorbance'), pct('tPct', 'Transmittance'), q('c', 'Concentration'), q('mmol', 'In mmol/L'), q('umol', 'In µmol/L'), q('epsilon', 'Molar absorptivity'), q('l', 'Path length')],
      },
      answer: 'The Beer-Lambert law says absorbance A = ε l c. A dye with ε = 5,000 L/(mol·cm) at 0.0001 mol/L in a 1 cm cuvette absorbs A = 5,000 x 1 x 0.0001 = 0.5, so 10^-0.5 = 31.6% of the light gets through. The other way, A = 0.75 with ε = 15,000 and 1 cm gives c = 0.75 / 15,000 = 0.00005 mol/L, or 50 µmol/L.',
      method: [
        'A = ε l c, with A = log10(I0 / I) and transmittance T = I / I0 = 10^-A (IUPAC Gold Book, Beer-Lambert law).',
        'Each unknown is the law rearranged: c = A / (ε l), ε = A / (l c), l = A / (ε c).',
      ],
      limits: [
        'Linear only for dilute solutions; most instruments are reliable between about A = 0.1 and 1, so dilute stronger samples.',
        'ε depends on the substance, the wavelength and the solvent: use the value for your conditions.',
      ],
      examples: [
        { id: 'absorbance', title: 'ε 5,000, 1 cm, 0.0001 mol/L', input: { find: 'a', epsilon: 5000, l: 1, c: 0.0001 } },
        { id: 'conc', title: 'A 0.75, ε 15,000, 1 cm', input: { find: 'c', a: 0.75, epsilon: 15000, l: 1 } },
      ],
      related: ['concentration-calculator', 'molarity-calculator', 'activation-energy-calculator'],
    },
    // ---- QF007 Annealing temperature ---------------------------------------------------------
    {
      ...BASE, id: 'QF007', slug: 'annealing-temperature-calculator', fn: 'qfAnnealing', sources: [OLIGO, RYCHLIK],
      name: 'Annealing Temperature Calculator', line: 'PCR annealing temperature from two primers and the product',
      title: 'Annealing Temperature Calculator: PCR Primer Tm and Ta | LIVDAR',
      description: 'Estimate the PCR annealing temperature from the forward and reverse primers and the product length and GC content, with each primer Tm and GC share.',
      h1: 'Annealing temperature calculator',
      intro: 'Paste both primer sequences (A, C, G and T, 8 to 60 bases), then the length and GC content of the PCR product. The annealing temperature follows Rychlik and colleagues (1990).',
      terms: { wallace: 'Wallace rule (under 14 bases)', gc: 'GC formula (14 bases or more)' },
      inputs: [
        f('forward', 'text', { label: 'Forward primer (5\' to 3\')', default: 'AGCGGATAACAATTTCACACAGGA', maxLength: 80 }),
        f('reverse', 'text', { label: 'Reverse primer (5\' to 3\')', default: 'GTAAAACGACGGCCAGT', maxLength: 80 }),
        f('productLength', 'integer', { label: 'Product length', suffix: 'bp', default: 500, min: 50, max: 20000 }),
        f('productGc', 'number', { label: 'GC content of the product', suffix: '%', default: 50, min: 10, max: 90 }),
        f('saltMm', 'number', { label: 'Monovalent salt (Na⁺ or K⁺)', suffix: 'mM', default: 50, min: 1, max: 1000, advanced: true }),
      ],
      output: {
        headline: q('headline', 'Optimal annealing temperature (Ta)'),
        stats: [q('tmF', 'Tm of the forward primer'), q('tmR', 'Tm of the reverse primer'), q('lower', 'Lower primer Tm'), q('diff', 'Difference between the primer Tm values'), q('tmProduct', 'Tm of the product'),
          pct('gcF', 'GC of the forward primer'), pct('gcR', 'GC of the reverse primer'), int('nF', 'Forward primer length'), int('nR', 'Reverse primer length'), term('ruleF', 'Forward Tm formula')],
      },
      answer: 'Rychlik and colleagues give the best annealing temperature as Ta = 0.3 x Tm(primer) + 0.7 x Tm(product) - 14.9, using the less stable primer. A 17 base reverse primer with 9 G or C has Tm = 64.9 + 41 x (9 - 16.4) / 17 = 47.05 °C; a 500 bp product with 50% GC in 50 mM salt has Tm = 81.5 + 16.6 log 0.05 + 0.41 x 50 - 675 / 500 = 79.05 °C, so Ta = 0.3 x 47.05 + 0.7 x 79.05 - 14.9 = 54.6 °C.',
      method: [
        'Primer Tm: under 14 bases, Wallace rule Tm = 2 (A + T) + 4 (G + C); from 14 bases, Tm = 64.9 + 41 (G + C - 16.4) / N (basic formulas of OligoCalc, Kibbe 2007).',
        'Product Tm = 81.5 + 16.6 log10[salt in mol/L] + 0.41 (%GC) - 675 / length; Ta = 0.3 Tm(primer) + 0.7 Tm(product) - 14.9 (Rychlik, Spencer and Rhoads 1990).',
      ],
      limits: [
        'A starting point for optimisation: a gradient PCR finds the best temperature for your polymerase and buffer.',
        'The basic formulas ignore nearest neighbour effects, Mg²⁺ and primer concentration; many polymerase kits have their own Tm rules.',
      ],
      examples: [
        { id: 'm13', title: 'M13 style primers, 500 bp product at 50% GC', input: { forward: 'AGCGGATAACAATTTCACACAGGA', reverse: 'GTAAAACGACGGCCAGT', productLength: 500, productGc: 50, saltMm: 50 } },
        { id: 'short', title: 'Two 12 base primers, 300 bp at 45% GC', input: { forward: 'ATGCATGCATGC', reverse: 'GGCCGGCCAATT', productLength: 300, productGc: 45, saltMm: 50 } },
      ],
      related: ['molarity-calculator', 'concentration-calculator', 'activation-energy-calculator'],
    },
    // ---- QF008 Angle of impact -----------------------------------------------------------------
    {
      ...BASE, id: 'QF008', slug: 'angle-of-impact-calculator', fn: 'qfAngleOfImpact', sources: [OSAC_BPA],
      name: 'Angle of Impact Calculator', line: 'Impact angle of a drop from the width and length of its stain',
      title: 'Angle of Impact Calculator: Stain Width and Length | LIVDAR',
      description: 'Find the angle at which a drop struck a surface from the width and length of its elliptical stain, using sin α = width / length, with a reference table.',
      h1: 'Angle of impact calculator',
      intro: 'Measure the width and the length of the elliptical part of the stain, leaving out any tail, in the same unit. A round stain means the drop fell straight down (90°).',
      inputs: [
        f('width', 'number', { label: 'Width of the stain', suffix: 'mm', default: 5, exclusiveMin: 0, max: 1000, crossCheck: true, hint: 'Not more than the length' }),
        f('length', 'number', { label: 'Length of the stain', suffix: 'mm', default: 10, exclusiveMin: 0, max: 1000 }),
      ],
      output: {
        headline: q('headline', 'Angle of impact'),
        stats: [q('ratio', 'Width / length'), q('elongation', 'Length / width'), q('fromVertical', 'Angle from the vertical')],
        table: { path: 'rows', columns: [{ path: 'angle', label: 'Impact angle', format: 'qty' }, { path: 'ratio', label: 'Width / length', format: 'qty' }] },
      },
      answer: 'The impact angle α is the angle between the path of the drop and the surface, and sin α = width / length of the stain. A stain 5 mm wide and 10 mm long gives sin α = 0.5, so the drop struck at 30°. A stain 7 mm by 9 mm gives sin α = 0.778 and an angle of 51.1°, and a round stain, width equal to length, means 90°, straight down.',
      method: [
        'α = arcsin(width / length), the relation used in bloodstain pattern analysis for the elliptical part of a stain (see the OSAC Bloodstain Pattern Analysis standards).',
        'The angle from the vertical is 90° - α.',
      ],
      limits: [
        'For learning and for drops on a smooth, flat surface; rough or absorbent surfaces distort the stain.',
        'Measurement error matters most for nearly round stains, where a small change in width moves the angle a lot.',
      ],
      examples: [
        { id: 'thirty', title: '5 mm wide, 10 mm long', input: { width: 5, length: 10 } },
        { id: 'steep', title: '7 mm wide, 9 mm long', input: { width: 7, length: 9 } },
      ],
      related: ['angle-of-elevation-calculator', 'angle-of-incidence-calculator', 'law-of-sines-calculator'],
    },
    // ---- QF009 Bit shift ------------------------------------------------------------------------
    {
      ...BASE, id: 'QF009', slug: 'bit-shift-calculator', fn: 'qfBitShift', sources: [ECMA],
      name: 'Bit Shift Calculator', line: 'Left, right, arithmetic shifts and rotations in 8, 16 or 32 bits',
      title: 'Bit Shift Calculator: Left, Right, Arithmetic and Rotate | LIVDAR',
      description: 'Shift or rotate a number left or right in an 8, 16 or 32 bit register, logical or arithmetic, and see the result in binary, hex and signed decimal.',
      h1: 'Bit shift calculator',
      intro: 'Enter a whole number in decimal, or in hex with 0x or binary with 0b. Pick the register width, the shift and how many places to move the bits.',
      inputs: [
        f('value', 'text', { label: 'Number', default: '0b1011', maxLength: 40, hint: 'For example 11, -16, 0x81 or 0b1011' }),
        f('width', 'select', { label: 'Register width', default: '8', options: opts([['8', '8 bits'], ['16', '16 bits'], ['32', '32 bits']]) }),
        f('op', 'select', { label: 'Shift', default: 'left', options: opts([['left', 'Left shift (<<)'], ['right', 'Logical right shift (>>>)'], ['arith', 'Arithmetic right shift (>>)'], ['rotl', 'Rotate left'], ['rotr', 'Rotate right']]) }),
        f('count', 'integer', { label: 'Places', default: 2, min: 0, max: 31 }),
      ],
      output: {
        headline: int('headline', 'Result, unsigned decimal'),
        stats: [txt('resultBin', 'Result in binary'), txt('resultHex', 'Result in hex'), int('resultSigned', 'Result, signed (two’s complement)'), txt('inputBin', 'Input in binary'), txt('inputHex', 'Input in hex'),
          int('inputUnsigned', 'Input, unsigned'), int('inputSigned', 'Input, signed'), int('bitsSet', 'Bits set in the result'), int('lost', 'Set bits shifted out')],
      },
      answer: 'A left shift by n moves every bit n places up and fills with zeros, which multiplies by 2^n while nothing falls off the top: 0b1011 (11) shifted left 2 in 8 bits is 0b0010 1100, or 44. A logical right shift fills with zeros, an arithmetic one copies the sign bit: -16 is 1111 0000 in 8 bits and shifted right 2 arithmetically becomes 1111 1100, which is -4.',
      method: [
        'The number is stored as a w bit pattern (two’s complement for negative numbers). Left shift: (x << n) mod 2^w. Logical right shift: floor(x / 2^n). Arithmetic right shift: the same, with the vacated top bits set to the sign bit (as the ECMAScript >> operator).',
        'Rotation moves the bits that leave one end back in at the other end: rotl(x, n) = (x << n) | (x >> (w - n)), within w bits.',
      ],
      limits: [
        'Registers of 8, 16 and 32 bits; a shift of w places or more clears the register (or fills it with the sign for an arithmetic shift).',
        'In C and C++ shifting by the width or more, or shifting negative numbers left, is not defined by the standard; this tool shows the plain bit result.',
      ],
      examples: [
        { id: 'left', title: '0b1011 << 2 in 8 bits', input: { value: '0b1011', width: '8', op: 'left', count: 2 } },
        { id: 'arith', title: '-16 >> 2 (arithmetic) in 8 bits', input: { value: '-16', width: '8', op: 'arith', count: 2 } },
        { id: 'rotate', title: 'Rotate 0x81 left by 1 in 8 bits', input: { value: '0x81', width: '8', op: 'rotl', count: 1 } },
      ],
      related: ['number-base-converter', 'chmod-calculator', 'binary-to-text-converter'],
    },
    // ---- QF010 chmod ---------------------------------------------------------------------------
    {
      ...BASE, id: 'QF010', slug: 'chmod-calculator', fn: 'qfChmod', sources: [POSIX],
      name: 'Chmod Calculator', line: 'Unix file permissions between octal (755) and rwxr-xr-x',
      title: 'Chmod Calculator: Octal and Symbolic File Permissions | LIVDAR',
      description: 'Convert Unix file permissions between octal numbers such as 755 or 4755 and the rwxr-xr-x form, with setuid, setgid, the sticky bit and the chmod command.',
      h1: 'Chmod calculator',
      intro: 'Enter the permissions as octal digits (644, 755 or 4755) or as the nine letters ls -l shows (rw-r--r--), or tick them in the grid. The table shows what owner, group and others may do.',
      widgets: [{ kind: 'chmodGrid', labels: { title: 'Tick the permissions', owner: 'Owner', group: 'Group', others: 'Others', read: 'Read', write: 'Write', execute: 'Execute', special: 'Special bits', setuid: 'Setuid', setgid: 'Setgid', sticky: 'Sticky bit' } }],
      inputs: [
        f('from', 'select', { label: 'I have', default: 'octal', options: opts([['octal', 'Octal digits (755)'], ['symbolic', 'Letters (rwxr-xr-x)']]) }),
        f('octal', 'text', { label: 'Octal permissions', default: '755', maxLength: 4, ...when('from', 'octal') }),
        f('symbolic', 'text', { label: 'Symbolic permissions', default: 'rw-r-----', maxLength: 10, ...when('from', 'symbolic') }),
      ],
      output: {
        headline: txt('headline', 'Octal permissions'),
        stats: [txt('symbolic', 'Symbolic'), txt('listing', 'As ls -l shows a file'), txt('command', 'Command'), txt('octal4', 'Four digit form'), int('owner', 'Owner digit'), int('group', 'Group digit'), int('others', 'Others digit'), txt('specials', 'Special bits')],
        table: { path: 'rows', columns: [{ path: 'who', label: 'Who', format: 'text' }, { path: 'digit', label: 'Digit', format: 'int' }, { path: 'perms', label: 'Letters', format: 'text' }, { path: 'meaning', label: 'May', format: 'text' }] },
      },
      answer: 'Each octal digit adds read (4), write (2) and execute (1) for one class: owner, group, others. 755 is 7 = 4 + 2 + 1 for the owner (rwx) and 5 = 4 + 1 for group and others (r-x), so rwxr-xr-x. rw-r----- is 6, 4 and 0, so chmod 640. A fourth leading digit sets setuid (4), setgid (2) and the sticky bit (1): 4755 shows as rwsr-xr-x.',
      method: [
        'Digit = 4 x read + 2 x write + 1 x execute, for owner, group and others in that order (POSIX chmod, absolute modes).',
        'The optional first digit: setuid 4 shows s in the owner’s execute place, setgid 2 shows s in the group’s, sticky 1 shows t in the others’; a capital S or T means the bit is set without execute.',
      ],
      limits: [
        'Plain mode bits only: access control lists and SELinux labels can grant or deny more than the mode shows.',
        'On a directory, execute means the right to enter it and read means the right to list it.',
      ],
      examples: [
        { id: 'oct', title: '755', input: { from: 'octal', octal: '755' } },
        { id: 'sym', title: 'rw-r-----', input: { from: 'symbolic', symbolic: 'rw-r-----' } },
        { id: 'setuid', title: '4755', input: { from: 'octal', octal: '4755' } },
      ],
      related: ['number-base-converter', 'bit-shift-calculator', 'ip-subnet-calculator'],
    },
    // ---- QF011 Birthday paradox ------------------------------------------------------------------
    {
      ...BASE, id: 'QF011', slug: 'birthday-paradox-calculator', fn: 'qfBirthday', sources: [MW_BDAY],
      name: 'Birthday Paradox Calculator', line: 'Chance that two people in a group share a birthday',
      title: 'Birthday Paradox Calculator: Chance of a Shared Birthday | LIVDAR',
      description: 'Work out the chance that at least two people in a group share a birthday, or how many people give a chosen chance, with a table from 5 to 70 people.',
      h1: 'Birthday paradox calculator',
      intro: 'Enter the number of people to get the chance of a shared birthday, or a target chance to get the group size. Change the number of days to use the same rule for other matches, such as PIN codes.',
      inputs: [
        f('find', 'select', { label: 'Find', default: 'prob', options: opts([['prob', 'Chance for a group size'], ['people', 'Group size for a chance']]) }),
        f('people', 'integer', { label: 'People in the group', default: 23, min: 2, max: 100000, ...when('find', 'prob') }),
        f('targetPct', 'number', { label: 'Chance you want', suffix: '%', default: 50, min: 1, max: 99.99, ...when('find', 'people') }),
        f('days', 'integer', { label: 'Possible birthdays (days)', default: 365, min: 2, max: 1000000, advanced: true }),
      ],
      output: {
        headline: n2('headline', 'Chance of a shared birthday (%), or people needed'),
        stats: [pct('pct', 'Chance at least two share a birthday'), pct('nonePct', 'Chance all birthdays differ'), int('people', 'People'), int('pairs', 'Pairs of people'), pct('approx', 'Quick approximation 1 - e^(-n(n-1)/2d)'), int('n50', 'People for a 50% chance')],
        table: { path: 'rows', columns: [{ path: 'people', label: 'People', format: 'int' }, { path: 'pct', label: 'Chance of a shared birthday', format: 'pct' }] },
      },
      answer: 'The chance that all n birthdays differ is 365/365 x 364/365 x ... x (365 - n + 1)/365, and the chance of a match is 1 minus that. With 23 people it is 50.73%, because 23 people make 253 pairs. With 50 people the chance is 97.04%, and 57 people are enough for 99%.',
      method: [
        'P(no match) = Π (1 - i / d) for i = 0 to n - 1, with d possible days; P(match) = 1 - P(no match); more people than days always gives a match (MathWorld, Birthday Problem).',
        'The products are summed as logarithms so that large groups stay exact; the quick approximation 1 - exp(-n(n - 1) / 2d) is shown for comparison.',
      ],
      limits: [
        'Real birthdays are not spread quite evenly over the year, which makes a match slightly more likely than shown.',
        'This is the chance that any two people match, not that someone shares your own birthday, which needs far more people.',
      ],
      examples: [
        { id: 'class', title: '23 people', input: { find: 'prob', people: 23, days: 365 } },
        { id: 'fifty', title: '50 people', input: { find: 'prob', people: 50, days: 365 } },
        { id: 'target', title: 'People for a 99% chance', input: { find: 'people', targetPct: 99, days: 365 } },
      ],
      related: ['probability-calculator', 'leap-year-checker', 'age-calculator'],
    },
    // ---- QF012 BC to AD ----------------------------------------------------------------------------
    {
      ...BASE, id: 'QF012', slug: 'bc-to-ad-calculator', fn: 'qfBcToAd', sources: [ISO8601],
      name: 'BC to AD Calculator', line: 'Years between a BC and an AD date, with no year zero',
      title: 'BC to AD Calculator: Years Between BC and AD Dates | LIVDAR',
      description: 'Count the years between two dates in BC (BCE) and AD (CE), allowing for the missing year zero, with astronomical and ISO 8601 year numbers.',
      h1: 'BC to AD calculator',
      intro: 'Enter the first and second year and pick BC (BCE) or AD (CE) for each. The answer allows for the fact that the calendar goes from 1 BC straight to AD 1.',
      terms: { later: 'The second year is later', earlier: 'The second year is earlier', same: 'The same year' },
      inputs: [
        f('fromYear', 'integer', { label: 'First year', default: 500, min: 1, max: 20000 }),
        f('fromEra', 'select', { label: 'First year era', default: 'bc', options: opts([['bc', 'BC (BCE)'], ['ad', 'AD (CE)']]) }),
        f('toYear', 'integer', { label: 'Second year', default: 2024, min: 1, max: 20000 }),
        f('toEra', 'select', { label: 'Second year era', default: 'ad', options: opts([['bc', 'BC (BCE)'], ['ad', 'AD (CE)']]) }),
      ],
      output: {
        headline: q('headline', 'Years between'),
        stats: [term('direction', 'Order'), int('signed', 'Second minus first, in years'), int('naive', 'Plain sum, if there were a year 0'), int('correction', 'Year 0 correction'), txt('from', 'First year'), txt('to', 'Second year'),
          { path: 'astroFrom', format: 'year', label: 'First year, astronomical numbering' }, { path: 'astroTo', format: 'year', label: 'Second year, astronomical numbering' }, txt('isoFrom', 'First year in ISO 8601'), txt('isoTo', 'Second year in ISO 8601'), int('century1', 'Century of the first year'), int('century2', 'Century of the second year')],
      },
      answer: 'Because there is no year 0, the years between a BC year and an AD year are BC + AD - 1. From 500 BC to AD 2024 is 500 + 2024 - 1 = 2,523 years, not 2,524. From 44 BC to AD 14 is 57 years. In astronomical and ISO 8601 numbering 1 BC is year 0 and 500 BC is year -499, so the difference is a plain subtraction: 2024 - (-499) = 2,523.',
      method: [
        'Astronomical year: AD y = y and y BC = 1 - y, so 1 BC = 0 and 2 BC = -1 (ISO 8601 uses the same numbering, written -0001 for 2 BC).',
        'Years between = astronomical year 2 - astronomical year 1. Both years in the same era need no correction.',
      ],
      limits: [
        'Counts whole calendar years between the year numbers; for dates within a year, add the months and days yourself.',
        'Ancient dates mix calendars (Julian, Roman consular years): the numbers follow the modern BC and AD labels only.',
      ],
      examples: [
        { id: 'today', title: '500 BC to AD 2024', input: { fromYear: 500, fromEra: 'bc', toYear: 2024, toEra: 'ad' } },
        { id: 'augustus', title: '44 BC to AD 14', input: { fromYear: 44, fromEra: 'bc', toYear: 14, toEra: 'ad' } },
        { id: 'rome', title: '753 BC to AD 476', input: { fromYear: 753, fromEra: 'bc', toYear: 476, toEra: 'ad' } },
      ],
      related: ['age-calculator', 'leap-year-checker', 'easter-date-calculator'],
    },
    // ---- QF013 Easter ---------------------------------------------------------------------------------
    {
      ...BASE, id: 'QF013', slug: 'easter-date-calculator', fn: 'qfEaster', sources: [USNO_EASTER],
      name: 'Easter Date Calculator', line: 'Western and Orthodox Easter for any year, with the movable feasts',
      title: 'Easter Date Calculator: Western and Orthodox Easter | LIVDAR',
      description: 'Find the date of Easter Sunday for any year from 1583 to 4099, Western and Orthodox, with Ash Wednesday, Good Friday, Ascension and Pentecost.',
      h1: 'Easter date calculator',
      intro: 'Enter a year. The tool gives Western Easter by the Gregorian rules, Orthodox Easter by the Julian tables shown in the Gregorian calendar, and the feasts that move with Easter.',
      inputs: [f('year', 'integer', { label: 'Year', default: 2025, min: 1583, max: 4099 })],
      output: {
        headline: date('headline', 'Easter Sunday (Western)'),
        stats: [date('orthodox', 'Orthodox Easter'), int('gap', 'Days from Western to Orthodox Easter'), date('ashWednesday', 'Ash Wednesday'), date('palmSunday', 'Palm Sunday'), date('goodFriday', 'Good Friday'), date('easterMonday', 'Easter Monday'), date('ascension', 'Ascension Day'), date('pentecost', 'Pentecost')],
        table: { path: 'rows', columns: [{ path: 'year', label: 'Year', format: 'year' }, { path: 'western', label: 'Western Easter', format: 'isoDate' }, { path: 'orthodox', label: 'Orthodox Easter', format: 'isoDate' }] },
      },
      answer: 'Easter is the first Sunday after the first ecclesiastical full moon on or after 21 March, so it falls between 22 March and 25 April. In 2025 Western and Orthodox Easter coincide on 20 April. In 2024 Western Easter was 31 March and Orthodox Easter 5 May, 35 days later; Good Friday is two days before Easter and Pentecost 49 days after.',
      method: [
        'Western Easter: the integer algorithm of J.-M. Oudin (1940) given by the U.S. Naval Observatory, from the year, its place in the 19 year lunar cycle and the century corrections.',
        'Orthodox Easter: the Julian calendar computus used by the Eastern churches, then moved into the Gregorian calendar by the 13 day difference (from 1900 to 2099).',
        'Ash Wednesday = Easter - 46 days, Palm Sunday - 7, Good Friday - 2, Easter Monday + 1, Ascension + 39 and Pentecost + 49.',
      ],
      limits: [
        'Uses the church tables, not the astronomical full moon, so in rare years it differs from an astronomical reckoning.',
        'Some Orthodox churches (Finland, for example) keep the Western date; check your own church’s calendar.',
      ],
      examples: [
        { id: 'y2025', title: '2025', input: { year: 2025 } },
        { id: 'y2024', title: '2024', input: { year: 2024 } },
        { id: 'y2027', title: '2027', input: { year: 2027 } },
      ],
      related: ['day-of-the-week-calculator', 'days-between-dates-calculator', 'bc-to-ad-calculator'],
    },
    // ---- QF014 Alcohol by volume ----------------------------------------------------------------------
    {
      ...KITCHEN, id: 'QF014', slug: 'alcohol-by-volume-calculator', fn: 'qfAbv', sources: [OIML, CFR_PROOF],
      name: 'Alcohol by Volume Calculator', line: 'ABV from gravity readings, of a mixed drink, or water to dilute a spirit',
      title: 'Alcohol by Volume Calculator: ABV, Mixing and Dilution | LIVDAR',
      description: 'Work out ABV from original and final gravity, the strength of a mixed drink, or the water to dilute a spirit to a target ABV, with US proof.',
      h1: 'Alcohol by volume calculator',
      intro: 'Pick a mode. For home brewing enter the original and final gravity from your hydrometer. To mix, enter up to three ingredients with their volumes and ABV. To dilute, enter the spirit and the strength you want.',
      inputs: [
        f('mode', 'select', { label: 'Mode', default: 'brew', options: opts([['brew', 'Beer or wine from gravity readings'], ['mix', 'Mixed drink from its ingredients'], ['dilute', 'Water to dilute a spirit']]) }),
        f('og', 'number', { label: 'Original gravity (OG)', default: 1.05, min: 1, max: 1.2, step: 0.001, ...when('mode', 'brew') }),
        f('fg', 'number', { label: 'Final gravity (FG)', default: 1.01, min: 0.98, max: 1.1, step: 0.001, crossCheck: true, ...when('mode', 'brew') }),
        f('v1', 'number', { label: 'Ingredient 1 volume', suffix: 'mL', default: 50, min: 0, max: 1e6, ...when('mode', 'mix') }),
        f('a1', 'number', { label: 'Ingredient 1 ABV', suffix: '%', default: 40, min: 0, max: 100, ...when('mode', 'mix') }),
        f('v2', 'number', { label: 'Ingredient 2 volume', suffix: 'mL', default: 150, min: 0, max: 1e6, crossCheck: true, ...when('mode', 'mix') }),
        f('a2', 'number', { label: 'Ingredient 2 ABV', suffix: '%', default: 0, min: 0, max: 100, ...when('mode', 'mix') }),
        f('v3', 'number', { label: 'Ingredient 3 volume', suffix: 'mL', default: 0, min: 0, max: 1e6, crossCheck: true, ...when('mode', 'mix') }),
        f('a3', 'number', { label: 'Ingredient 3 ABV', suffix: '%', default: 0, min: 0, max: 100, ...when('mode', 'mix') }),
        f('volume', 'number', { label: 'Spirit volume', suffix: 'mL', default: 700, exclusiveMin: 0, max: 1e6, ...when('mode', 'dilute') }),
        f('fromAbv', 'number', { label: 'Spirit ABV now', suffix: '%', default: 60, exclusiveMin: 0, max: 100, ...when('mode', 'dilute') }),
        f('toAbv', 'number', { label: 'ABV you want', suffix: '%', default: 40, exclusiveMin: 0, max: 100, crossCheck: true, ...when('mode', 'dilute') }),
      ],
      output: {
        headline: n2('headline', 'ABV in % (or mL of water to add)'),
        stats: [pct('simple', 'ABV, (OG - FG) x 131.25'), pct('hall', 'ABV, Hall formula'), pct('abv', 'ABV'), n2('proof', 'US proof'), pct('attenuation', 'Apparent attenuation'), q('water', 'Water to add'), q('total', 'Total volume'), q('pure', 'Pure alcohol'), q('pureG', 'Pure alcohol by weight')],
      },
      answer: 'For beer and wine, ABV ≈ (OG - FG) x 131.25: from 1.050 to 1.010 that is 0.040 x 131.25 = 5.25%, and the Hall formula gives 5.34%. For a drink, ABV = alcohol volume / total volume: 50 mL at 40% with 150 mL of mixer is 20 / 200 = 10%, or 20 proof. To bring 700 mL at 60% to 40%, add 700 x (60 / 40 - 1) = 350 mL of water.',
      method: [
        'ABV is the volume of ethanol per 100 volumes of the drink (OIML R 22); US proof is twice the ABV (27 CFR 30.11).',
        'From gravity: (OG - FG) x 131.25, and the Hall (1995, Zymurgy) formula 76.08 (OG - FG) / (1.775 - OG) x FG / 0.794, which reads higher for strong beers. Apparent attenuation = (OG - FG) / (OG - 1).',
        'Mix: Σ volume x ABV / Σ volume. Dilution: water = volume x (ABV now / ABV wanted - 1). Ethanol weighs 0.78924 g per mL.',
      ],
      limits: [
        'Alcohol and water shrink when mixed, by up to about 4% of the volume, so a measured ABV can differ slightly; check with a hydrometer or alcoholmeter at 20 °C.',
        'Gravity readings must be temperature corrected; a refractometer reading after fermentation needs its own correction.',
      ],
      examples: [
        { id: 'beer', title: 'OG 1.050, FG 1.010', input: { mode: 'brew', og: 1.05, fg: 1.01 } },
        { id: 'strong', title: 'OG 1.090, FG 1.016', input: { mode: 'brew', og: 1.09, fg: 1.016 } },
        { id: 'mix', title: '50 mL at 40% with 150 mL of juice', input: { mode: 'mix', v1: 50, a1: 40, v2: 150, a2: 0, v3: 0, a3: 0 } },
        { id: 'dilute', title: '700 mL at 60% down to 40%', input: { mode: 'dilute', volume: 700, fromAbv: 60, toAbv: 40 } },
      ],
      related: ['mixing-ratio-calculator', 'concentration-calculator', 'brine-calculator'],
    },
    // ---- QF015 Brine ----------------------------------------------------------------------------------
    {
      ...KITCHEN, id: 'QF015', slug: 'brine-calculator', fn: 'qfBrine', sources: [NIST_SI],
      name: 'Brine Calculator', line: 'Salt for a brine of a chosen strength, or an equilibrium brine',
      title: 'Brine Calculator: Salt for a Percentage Brine | LIVDAR',
      description: 'Work out the salt for a brine of any strength by weight, for pickles, ferments or meat, or for an equilibrium brine counting the meat or vegetables too.',
      h1: 'Brine calculator',
      intro: 'Enter the water and the strength you want. A brine percentage is the salt as a share of the finished brine. For an equilibrium brine, add the weight of the food: the salt is then a share of food plus water.',
      inputs: [
        f('basis', 'select', { label: 'Brine type', default: 'water', options: opts([['water', 'Percentage of the brine'], ['equilibrium', 'Equilibrium (food plus water)']]) }),
        f('waterUnit', 'select', { label: 'Water unit', default: 'l', options: opts([['l', 'litres (L)'], ['kg', 'kilograms (kg)'], ['usgal', 'US gallons'], ['lb', 'pounds (lb)']]), presets: { l: { water: 2 }, kg: { water: 2 }, usgal: { water: 0.5 }, lb: { water: 4 } } }),
        f('water', 'number', { label: 'Water', default: 2, exclusiveMin: 0, max: 10000 }),
        f('pct', 'number', { label: 'Strength', suffix: '% salt', default: 5, exclusiveMin: 0, max: 26, step: 0.1 }),
        f('meatUnit', 'select', { label: 'Food weight unit', default: 'kg', options: opts([['kg', 'kilograms (kg)'], ['lb', 'pounds (lb)']]), ...when('basis', 'equilibrium') }),
        f('meat', 'number', { label: 'Meat or vegetables', default: 1.5, min: 0, max: 10000, ...when('basis', 'equilibrium') }),
      ],
      output: {
        headline: q('headline', 'Salt'),
        stats: [q('oz', 'Salt in ounces'), q('lb', 'Salt in pounds'), q('perLitre', 'Salt per litre of water'), pct('shareOfWater', 'Salt as a share of the water weight'), q('brine', 'Weight of the brine'), q('waterG', 'Water in grams'), q('meatG', 'Food in grams')],
      },
      answer: 'For a brine of p% by weight, salt = water x p / (100 - p). A 5% brine from 2 L of water needs 2,000 x 5 / 95 = 105.3 g of salt, which is 52.6 g per litre. An equilibrium brine instead takes the percentage of food plus water: 1.5 kg of meat in 1 kg of water at 2% needs 2,500 x 0.02 = 50 g of salt.',
      method: [
        'Brine strength is a mass fraction: salt / (salt + water). Solving for the salt gives salt = water x p / (100 - p).',
        'Equilibrium brine: salt = (food + water) x p / 100, so that food and water end at the same salt share.',
        '1 L of water is taken as 1 kg; 1 US gallon = 3.785411784 L and 1 lb = 453.59237 g (NIST SP 811).',
      ],
      limits: [
        'Weigh the salt: a cup or spoon of flaky salt holds much less than one of fine salt.',
        'Strengths up to 26%, about where water at room temperature is saturated with table salt.',
      ],
      examples: [
        { id: 'pickles', title: '5% brine from 2 L of water', input: { basis: 'water', waterUnit: 'l', water: 2, pct: 5 } },
        { id: 'equilibrium', title: '2% equilibrium brine, 1.5 kg meat in 1 kg water', input: { basis: 'equilibrium', waterUnit: 'kg', water: 1, pct: 2, meatUnit: 'kg', meat: 1.5 } },
        { id: 'gallon', title: '6% brine from 1 US gallon', input: { basis: 'water', waterUnit: 'usgal', water: 1, pct: 6 } },
      ],
      related: ['bacon-curing-calculator', 'recipe-scaler', 'pool-salt-calculator'],
    },
    // ---- QF016 Bacon curing -----------------------------------------------------------------------------
    {
      ...KITCHEN, riskClass: 'regulated', id: 'QF016', slug: 'bacon-curing-calculator', fn: 'qfBaconCure', sources: [ECFR_BACON, CFR_BACON, NIST_SI],
      name: 'Bacon Curing Calculator', line: 'Curing salt, salt and sugar for an equilibrium dry cure',
      title: 'Bacon Curing Calculator: Cure #1, Salt and Sugar by Weight | LIVDAR',
      description: 'Weigh out curing salt (Cure #1), salt and sugar for an equilibrium dry cure of pork belly from its weight, the nitrite level and the salt share you choose.',
      h1: 'Bacon curing calculator',
      intro: 'Enter the weight of the pork belly, the salt and sugar shares you want and the ingoing nitrite level. Check the sodium nitrite share printed on your curing salt and the rules that apply to you.',
      inputs: [
        f('unit', 'select', { label: 'Weight unit', default: 'kg', options: opts([['kg', 'kilograms (kg)'], ['lb', 'pounds (lb)']]), presets: { kg: { weight: 2 }, lb: { weight: 5 } } }),
        f('weight', 'number', { label: 'Pork belly weight', default: 2, exclusiveMin: 0, max: 500 }),
        f('saltPct', 'number', { label: 'Total salt', suffix: '% of the meat', default: 2.5, min: 0, max: 5, step: 0.1 }),
        f('nitritePpm', 'number', { label: 'Ingoing sodium nitrite', suffix: 'ppm', default: 120, min: 0, max: 200, hint: 'US rules for bacon: 120 ppm pumped or immersion cured, up to 200 ppm dry cured' }),
        f('curePct', 'number', { label: 'Sodium nitrite in your curing salt', suffix: '%', default: 6.25, exclusiveMin: 0, max: 100, step: 0.01, hint: 'From the label' }),
        f('sugarPct', 'number', { label: 'Sugar', suffix: '% of the meat', default: 1, min: 0, max: 5, step: 0.1 }),
      ],
      output: {
        headline: q('headline', 'Curing salt'),
        stats: [q('curePerKg', 'Curing salt per kg of meat'), q('nitrite', 'Sodium nitrite'), q('salt', 'Plain salt to add'), q('saltTotal', 'Total salt'), q('saltInCure', 'Salt already in the curing salt'), q('sugar', 'Sugar'), q('meatG', 'Meat in grams')],
      },
      answer: 'In an equilibrium dry cure every amount is a share of the meat weight. For 2 kg of belly at 120 ppm ingoing nitrite, the cure needs 2,000 x 0.00012 = 0.24 g of sodium nitrite; a curing salt with 6.25% nitrite supplies it in 0.24 / 0.0625 = 3.84 g. At 2.5% salt the total salt is 50 g, of which 3.6 g is in the cure, so add 46.4 g of salt and 20 g of sugar at 1%.',
      method: [
        'Sodium nitrite = meat weight x ppm / 1,000,000; curing salt = nitrite / (nitrite share of the curing salt).',
        'Plain salt = meat weight x salt share - the salt part of the curing salt; sugar = meat weight x sugar share.',
        'In the US, 9 CFR 424.22 sets ingoing sodium nitrite for bacon at 120 ppm when pumped or immersion cured and up to 200 ppm when dry cured, counted on the skin free green weight of the belly; other countries set their own limits.',
      ],
      limits: [
        'Weigh the curing salt on a scale that reads to 0.1 g: a small error is a large share of a few grams.',
        'Not food safety advice for your process: follow the rules that apply where you are, keep the meat cold while it cures and never use curing salt as table salt.',
      ],
      examples: [
        { id: 'kg', title: '2 kg belly, 2.5% salt, 120 ppm', input: { unit: 'kg', weight: 2, saltPct: 2.5, nitritePpm: 120, curePct: 6.25, sugarPct: 1 } },
        { id: 'lb', title: '5 lb belly, 2.5% salt, 120 ppm', input: { unit: 'lb', weight: 5, saltPct: 2.5, nitritePpm: 120, curePct: 6.25, sugarPct: 1 } },
      ],
      related: ['brine-calculator', 'roast-cooking-time-calculator', 'recipe-scaler'],
    },
    // ---- QF017 Baker's percentage --------------------------------------------------------------------------
    {
      ...KITCHEN, id: 'QF017', slug: 'bakers-percentage-calculator', fn: 'qfBakers', sources: [KAB],
      name: 'Baker’s Percentage Calculator', line: 'Ingredients as a percentage of the flour, both ways',
      title: 'Baker’s Percentage Calculator: Hydration and Weights | LIVDAR',
      description: 'Turn a bread recipe into baker’s percentages and hydration, or a formula in percentages into gram weights for the dough weight you want to make.',
      h1: 'Baker’s percentage calculator',
      intro: 'To read a recipe, enter the weights of flour, water, salt and yeast. To make a dough from a formula, enter the percentages and the total dough weight you want.',
      inputs: [
        f('mode', 'select', { label: 'I have', default: 'weights', options: opts([['weights', 'Weights: find the percentages'], ['recipe', 'Percentages: find the weights']]) }),
        f('flour', 'number', { label: 'Flour', suffix: 'g', default: 1000, exclusiveMin: 0, max: 1e6, ...when('mode', 'weights') }),
        f('water', 'number', { label: 'Water', suffix: 'g', default: 700, min: 0, max: 1e6, ...when('mode', 'weights') }),
        f('salt', 'number', { label: 'Salt', suffix: 'g', default: 20, min: 0, max: 1e6, ...when('mode', 'weights') }),
        f('yeast', 'number', { label: 'Yeast', suffix: 'g', default: 10, min: 0, max: 1e6, ...when('mode', 'weights') }),
        f('other', 'number', { label: 'Other (butter, sugar, starter)', suffix: 'g', default: 0, min: 0, max: 1e6, ...when('mode', 'weights') }),
        f('dough', 'number', { label: 'Total dough weight', suffix: 'g', default: 1000, exclusiveMin: 0, max: 1e6, ...when('mode', 'recipe') }),
        f('waterPct', 'number', { label: 'Water', suffix: '%', default: 70, min: 0, max: 300, ...when('mode', 'recipe') }),
        f('saltPct', 'number', { label: 'Salt', suffix: '%', default: 2, min: 0, max: 100, step: 0.1, ...when('mode', 'recipe') }),
        f('yeastPct', 'number', { label: 'Yeast', suffix: '%', default: 1, min: 0, max: 100, step: 0.1, ...when('mode', 'recipe') }),
        f('otherPct', 'number', { label: 'Other', suffix: '%', default: 0, min: 0, max: 300, ...when('mode', 'recipe') }),
      ],
      output: {
        headline: q('headline', 'Hydration, or the flour for your recipe'),
        stats: [pct('hydration', 'Hydration (water / flour)'), q('flour', 'Flour'), q('water', 'Water'), q('salt', 'Salt'), q('yeast', 'Yeast'), q('other', 'Other'), q('total', 'Total dough'), pct('totalPct', 'Total of the percentages')],
        table: { path: 'rows', columns: [{ path: 'item', label: 'Ingredient', format: 'text' }, { path: 'grams', label: 'Weight', format: 'qty' }, { path: 'pct', label: 'Baker’s percentage', format: 'pct' }] },
      },
      answer: 'In baker’s percentages the flour is always 100% and every other ingredient is its weight divided by the flour weight. 1,000 g flour, 700 g water, 20 g salt and 10 g yeast is 100%, 70%, 2% and 1%: a 70% hydration dough. To make 1,000 g of that dough, divide by the total of 173%: flour = 1,000 / 1.73 = 578 g, water 404.6 g, salt 11.6 g and yeast 5.8 g.',
      method: [
        'Baker’s percentage = ingredient weight / flour weight x 100, so flour = 100% (King Arthur Baking, Baker’s percentage).',
        'From a formula: flour = dough weight / (sum of all percentages / 100); each ingredient = flour x its percentage / 100.',
      ],
      limits: [
        'With several flours, add them all into the flour; a starter’s own flour and water count only if you split them out.',
        'Weights only: convert cups and spoons to grams first, because their weights vary with the ingredient.',
      ],
      examples: [
        { id: 'weights', title: '1,000 g flour, 700 g water, 20 g salt, 10 g yeast', input: { mode: 'weights', flour: 1000, water: 700, salt: 20, yeast: 10, other: 0 } },
        { id: 'formula', title: '1,000 g of dough at 70% water, 2% salt, 1% yeast', input: { mode: 'recipe', dough: 1000, waterPct: 70, saltPct: 2, yeastPct: 1, otherPct: 0 } },
      ],
      related: ['recipe-scaler', 'coffee-ratio-calculator', 'percentage-calculator'],
    },
    // ---- QF018 Coffee ratio -----------------------------------------------------------------------------------
    {
      ...KITCHEN, id: 'QF018', slug: 'coffee-ratio-calculator', fn: 'qfCoffeeRatio', sources: [NIST_SI],
      name: 'Coffee Ratio Calculator', line: 'Grams of coffee for your water, or water for your coffee',
      title: 'Coffee Ratio Calculator: Coffee to Water for Any Brew | LIVDAR',
      description: 'Work out the grams of ground coffee for an amount of water at a ratio such as 1:16, or the water for the coffee you have, with a table of common ratios.',
      h1: 'Coffee ratio calculator',
      intro: 'Pick the ratio you like, written as 1 part coffee to N parts water by weight, and enter the water you will brew with, or the coffee you have.',
      inputs: [
        f('find', 'select', { label: 'Find', default: 'coffee', options: opts([['coffee', 'Coffee for my water'], ['water', 'Water for my coffee']]) }),
        f('waterUnit', 'select', { label: 'Water unit', default: 'ml', options: opts([['ml', 'millilitres (mL) or grams'], ['floz', 'US fluid ounces'], ['cup', 'US cups (8 fl oz)']]), presets: { ml: { water: 500 }, floz: { water: 12 }, cup: { water: 2 } }, ...when('find', 'coffee') }),
        f('water', 'number', { label: 'Water', default: 500, exclusiveMin: 0, max: 100000, ...when('find', 'coffee') }),
        f('coffee', 'number', { label: 'Ground coffee', suffix: 'g', default: 20, exclusiveMin: 0, max: 10000, ...when('find', 'water') }),
        f('ratio', 'number', { label: 'Ratio 1 :', default: 16, min: 1, max: 30, step: 0.5, hint: 'Water per gram of coffee' }),
      ],
      output: {
        headline: q('headline', 'Coffee (or water)'),
        stats: [q('coffee', 'Ground coffee'), q('coffeeOz', 'Coffee in ounces'), q('water', 'Water'), q('waterOz', 'Water in fl oz'), q('cups', 'Water in US cups'), q('strength', 'Coffee per litre of water')],
        table: { path: 'rows', columns: [{ path: 'ratio', label: 'Ratio 1 :', format: 'num1' }, { path: 'coffee', label: 'Coffee for this water', format: 'qty' }] },
      },
      answer: 'Divide the water by the ratio: 500 mL of water at 1:16 needs 500 / 16 = 31.25 g of coffee, or 62.5 g per litre. The other way, multiply: 20 g of coffee at 1:15 takes 300 mL of water. For 12 US fl oz (354.9 mL) at 1:16 weigh 22.2 g. A lower number such as 1:12 makes stronger coffee, a higher one such as 1:18 lighter coffee.',
      method: [
        'Coffee (g) = water (g) / N and water = coffee x N, for a ratio of 1 : N by weight; 1 mL of water is taken as 1 g.',
        '1 US fl oz = 29.5735 mL, 1 US cup = 236.588 mL and 1 oz = 28.3495 g (NIST SP 811).',
      ],
      limits: [
        'The ratio counts brewing water; spent grounds hold back some, so you get a little less coffee in the cup.',
        'Taste depends on the grind, the time and the water temperature as much as on the ratio.',
      ],
      examples: [
        { id: 'pour', title: '500 mL at 1:16', input: { find: 'coffee', waterUnit: 'ml', water: 500, ratio: 16 } },
        { id: 'mug', title: '12 fl oz at 1:16', input: { find: 'coffee', waterUnit: 'floz', water: 12, ratio: 16 } },
        { id: 'water', title: 'Water for 20 g at 1:15', input: { find: 'water', coffee: 20, ratio: 15 } },
      ],
      related: ['ratio-calculator', 'bakers-percentage-calculator', 'recipe-scaler'],
    },
    // ---- QF019 Audiobook speed -------------------------------------------------------------------------------
    {
      ...BASE, id: 'QF019', slug: 'audiobook-speed-calculator', fn: 'qfAudiobook', sources: [],
      name: 'Audiobook Speed Calculator', line: 'Listening time at 1.25x, 1.5x or 2x, and days to finish',
      title: 'Audiobook Speed Calculator: Listening Time at 1.5x or 2x | LIVDAR',
      description: 'See how long an audiobook takes at any playback speed, the time it saves and how many days it takes at the minutes you listen each day.',
      h1: 'Audiobook speed calculator',
      intro: 'Enter the running time of the audiobook, your playback speed and how many minutes you listen on a typical day.',
      inputs: [
        f('hours', 'integer', { label: 'Running time, hours', default: 10, min: 0, max: 500 }),
        f('minutes', 'integer', { label: 'and minutes', default: 30, min: 0, max: 59 }),
        f('speed', 'number', { label: 'Playback speed', suffix: 'x', default: 1.5, min: 0.25, max: 4, step: 0.05 }),
        f('perDay', 'number', { label: 'Listening a day', suffix: 'min', default: 45, min: 1, max: 1440 }),
      ],
      output: {
        headline: { path: 'headline', format: 'minutesHM', label: 'Listening time at your speed' },
        stats: [{ path: 'saved', format: 'minutesHM', label: 'Time saved' }, { path: 'original', format: 'minutesHM', label: 'Running time at 1x' }, int('days', 'Days to finish'), int('weeks', 'Weeks to finish')],
        table: { path: 'rows', columns: [{ path: 'speed', label: 'Speed', format: 'qty' }, { path: 'time', label: 'Listening time', format: 'minutesHM' }, { path: 'days', label: 'Days at your pace', format: 'int' }] },
      },
      answer: 'Divide the running time by the speed. A 10 h 30 min audiobook (630 minutes) at 1.5x takes 630 / 1.5 = 420 minutes, 7 h 00 min, saving 3 h 30 min. Listening 45 minutes a day you finish in 420 / 45 = 9.3, so 10 days. At 2x a 21 hour book takes 10 h 30 min.',
      method: [
        'Listening time = running time / speed; time saved = running time - listening time.',
        'Days = listening time / minutes a day, rounded up to a whole day.',
      ],
      limits: [
        'Pauses, replays and skipped parts are not counted.',
        'Very high speeds can cost understanding: many listeners find 1.25x to 2x comfortable.',
      ],
      examples: [
        { id: 'oneHalf', title: '10 h 30 min at 1.5x, 45 min a day', input: { hours: 10, minutes: 30, speed: 1.5, perDay: 45 } },
        { id: 'double', title: '21 h at 2x, 60 min a day', input: { hours: 21, minutes: 0, speed: 2, perDay: 60 } },
      ],
      related: ['time-calculator', 'bpm-calculator', 'speed-distance-time-calculator'],
    },
    // ---- QF020 Bowling average -----------------------------------------------------------------------------
    {
      ...SPORT, id: 'QF020', slug: 'bowling-average-calculator', fn: 'qfBowling', sources: [USBC],
      name: 'Bowling Average Calculator', line: 'Ten pin average and handicap from your game scores',
      title: 'Bowling Average Calculator: Average and League Handicap | LIVDAR',
      description: 'Work out your ten pin bowling average from game scores or total pins, and your league handicap from the basis score and percentage your league uses.',
      h1: 'Bowling average calculator',
      intro: 'Type your game scores separated by commas, or the total pins and games from your league sheet. Enter your league’s handicap basis and percentage.',
      inputs: [
        f('mode', 'select', { label: 'I have', default: 'scores', options: opts([['scores', 'My game scores'], ['totals', 'Total pins and games']]) }),
        f('scores', 'text', { label: 'Game scores', default: '180, 201, 165', maxLength: 600, hint: 'Separated by commas or spaces', ...when('mode', 'scores') }),
        f('totalPins', 'integer', { label: 'Total pins', default: 9450, min: 0, max: 3000000, crossCheck: true, ...when('mode', 'totals') }),
        f('games', 'integer', { label: 'Games', default: 54, min: 1, max: 10000, ...when('mode', 'totals') }),
        f('basis', 'number', { label: 'Handicap basis score', default: 220, min: 0, max: 300 }),
        f('pct', 'number', { label: 'Handicap percentage', suffix: '%', default: 90, min: 0, max: 100 }),
      ],
      output: {
        headline: int('headline', 'Bowling average'),
        stats: [n2('exact', 'Exact average'), int('handicap', 'Handicap a game'), int('games', 'Games'), int('total', 'Total pins'), int('high', 'High game'), int('low', 'Low game'), int('series3', 'Three game series with handicap, at your average')],
      },
      answer: 'Your average is total pins divided by games, with the fraction dropped: 180, 201 and 165 make 546 pins in 3 games, an average of 182. With a 90% handicap from a 220 basis, the handicap is (220 - 182) x 0.9 = 34.2, so 34 pins a game. From a league sheet, 9,450 pins in 54 games is 175; at 80% of 210 that is a 28 pin handicap.',
      method: [
        'Average = total pins / games, fractions dropped (USBC rules count averages in whole pins).',
        'Handicap = (basis - average) x percentage, dropped to a whole pin and never below 0; leagues set their own basis and percentage.',
      ],
      limits: [
        'Leagues differ on the basis, the percentage and how many games set an established average: use your league’s figures.',
        'Scores from 0 to 300 a game; a game must be a whole number of pins.',
      ],
      examples: [
        { id: 'three', title: 'Games of 180, 201 and 165', input: { mode: 'scores', scores: '180, 201, 165', basis: 220, pct: 90 } },
        { id: 'league', title: '9,450 pins in 54 games, 80% of 210', input: { mode: 'totals', totalPins: 9450, games: 54, basis: 210, pct: 80 } },
      ],
      related: ['average-calculator', 'batting-average-calculator', 'earned-run-average-calculator'],
    },
    // ---- QF021 ERA ------------------------------------------------------------------------------------------
    {
      ...SPORT, id: 'QF021', slug: 'earned-run-average-calculator', fn: 'qfEra', sources: [MLB_ERA, MLB_WHIP],
      name: 'Earned Run Average Calculator', line: 'ERA and WHIP from earned runs, innings, hits and walks',
      title: 'ERA Calculator: Earned Run Average and WHIP | LIVDAR',
      description: 'Work out a pitcher’s earned run average from earned runs and innings pitched, including partial innings, plus WHIP, for 9, 7 or 6 inning games.',
      h1: 'Earned run average (ERA) calculator',
      intro: 'Enter the earned runs and the innings pitched as whole innings plus extra outs (6.2 innings is 6 innings and 2 outs). Add hits and walks for WHIP.',
      inputs: [
        f('earnedRuns', 'integer', { label: 'Earned runs', default: 20, min: 0, max: 10000 }),
        f('innings', 'integer', { label: 'Innings pitched, whole', default: 150, min: 0, max: 10000 }),
        f('outs', 'select', { label: 'Extra outs', default: '1', options: opts([['0', '0 (.0)'], ['1', '1 out (.1)'], ['2', '2 outs (.2)']]) }),
        f('gameInnings', 'select', { label: 'Innings in a game', default: '9', options: opts([['9', '9 (MLB, college)'], ['7', '7 (high school, softball)'], ['6', '6']]) }),
        f('hits', 'integer', { label: 'Hits allowed', default: 120, min: 0, max: 100000 }),
        f('walks', 'integer', { label: 'Walks', default: 45, min: 0, max: 100000 }),
      ],
      output: {
        headline: n2('headline', 'ERA'),
        stats: [n3('whip', 'WHIP (walks plus hits per inning)'), q('ip', 'Innings pitched, as a decimal'), int('outsTotal', 'Outs recorded'), n3('perInning', 'Earned runs per inning'), n2('era9', 'ERA over 9 innings')],
      },
      answer: 'ERA = 9 x earned runs / innings pitched, where a partial inning counts in thirds. A pitcher with 20 earned runs in 150.1 innings (150 1/3) has an ERA of 9 x 20 / 150.333 = 1.20. With 120 hits and 45 walks, WHIP = 165 / 150.333 = 1.098. In a 7 inning game, 3 earned runs in 6.2 innings is 7 x 3 / 6.667 = 3.15.',
      method: [
        'ERA = innings per game x earned runs / innings pitched (MLB glossary), with innings pitched = whole innings + outs / 3.',
        'WHIP = (walks + hits) / innings pitched (MLB glossary).',
      ],
      limits: [
        'Earned runs are set by the official scorer: errors and passed balls do not count, and the tool cannot judge that for you.',
        'Innings pitched must be more than 0 for ERA to exist.',
      ],
      examples: [
        { id: 'season', title: '20 ER in 150.1 IP, 120 H, 45 BB', input: { earnedRuns: 20, innings: 150, outs: '1', gameInnings: '9', hits: 120, walks: 45 } },
        { id: 'seven', title: '3 ER in 6.2 IP, 7 inning game', input: { earnedRuns: 3, innings: 6, outs: '2', gameInnings: '7', hits: 5, walks: 2 } },
      ],
      related: ['batting-average-calculator', 'bowling-average-calculator', 'average-calculator'],
    },
    // ---- QF022 Dunk ------------------------------------------------------------------------------------------
    {
      ...SPORT, id: 'QF022', slug: 'dunk-calculator', fn: 'qfDunk', sources: [NBA_RIM],
      name: 'Dunk Calculator', line: 'Vertical jump you need to dunk, from your standing reach',
      title: 'Dunk Calculator: Vertical Jump Needed to Dunk | LIVDAR',
      description: 'Work out the vertical jump you need to dunk a basketball on a 10 foot rim from your standing reach, with the jump just to touch the rim.',
      h1: 'Dunk calculator',
      intro: 'Measure your standing reach: stand flat footed beside a wall and reach as high as you can with one hand. Enter it with the rim height and how far your hand must get above the rim.',
      terms: { yes: 'Yes, you already reach above the rim', no: 'No' },
      inputs: [
        f('unit', 'select', { label: 'Unit', default: 'in', options: opts([['in', 'inches (in)'], ['cm', 'centimetres (cm)']]), presets: { in: { reach: 96, rim: 120, clearance: 6 }, cm: { reach: 244, rim: 305, clearance: 15 } } }),
        f('reach', 'number', { label: 'Standing reach', default: 96, min: 30, max: 400 }),
        f('rim', 'number', { label: 'Rim height', default: 120, min: 36, max: 400, hint: 'Regulation: 10 ft (120 in, 305 cm)' }),
        f('clearance', 'number', { label: 'Hand above the rim to dunk', default: 6, min: 0, max: 40, hint: 'About 6 in (15 cm) for a regulation ball' }),
      ],
      output: {
        headline: q('headline', 'Vertical jump needed'),
        stats: [q('needIn', 'In inches'), q('needCm', 'In centimetres'), q('touchRim', 'Jump to touch the rim'), q('peak', 'Hand height at the top of the jump'), { path: 'reachFt', format: 'unitPair', label: 'Standing reach in feet and inches' }, { path: 'rimFt', format: 'unitPair', label: 'Rim in feet and inches' }, term('already', 'Already above the rim')],
      },
      answer: 'Vertical jump needed = rim height + clearance - standing reach. With an 8 ft (96 in) standing reach, a 10 ft (120 in) rim and 6 in of hand above the rim to push the ball down, you need a 120 + 6 - 96 = 30 in vertical jump; just touching the rim takes 24 in. In metric, a 230 cm reach needs 305 + 15 - 230 = 90 cm.',
      method: [
        'Jump = rim height + clearance above the rim - standing reach. The regulation rim is 10 ft (3.05 m) above the floor (NBA Rule No. 1).',
        'The clearance is your input: about 6 in (15 cm) gets a regulation ball over the rim, more for a two handed dunk.',
      ],
      limits: [
        'Your vertical jump is best measured with a jump test; a running take off usually adds several inches over a standing jump.',
        'Hand size and grip matter: with small hands you may need more clearance to control the ball.',
      ],
      examples: [
        { id: 'eight', title: '8 ft standing reach', input: { unit: 'in', reach: 96, rim: 120, clearance: 6 } },
        { id: 'metric', title: '230 cm standing reach', input: { unit: 'cm', reach: 230, rim: 305, clearance: 15 } },
      ],
      related: ['bowling-average-calculator', 'feet-to-inches', 'free-fall-calculator'],
    },
    // ---- QF023 BPM --------------------------------------------------------------------------------------------
    {
      ...BASE, id: 'QF023', slug: 'bpm-calculator', fn: 'qfBpm', sources: [],
      name: 'BPM Calculator', line: 'Tempo from counted beats, and note lengths in milliseconds',
      title: 'BPM Calculator: Tempo and Delay Times in ms | LIVDAR',
      description: 'Work out the tempo of a song in beats per minute from beats counted over a few seconds, or the length of every note in ms at a tempo, dotted and triplet.',
      h1: 'BPM calculator',
      intro: 'Count the beats of a song over a few seconds, or tap along with the button, to get its tempo, or enter a tempo to get the length of each note value for a delay or reverb setting.',
      widgets: [{ kind: 'tapTempo', labels: { title: 'Tap tempo', tap: 'Tap', reset: 'Reset', hint: 'Tap the button on each beat with a click, a finger or the Enter or Space key. The tempo comes from the time between the taps and fills in the fields above. A pause of more than 2 seconds starts a new count.', taps: 'Taps', tempo: 'Tempo' } }],
      inputs: [
        f('mode', 'select', { label: 'Find', default: 'count', options: opts([['count', 'Tempo from counted beats'], ['delay', 'Note lengths at a tempo']]) }),
        f('beats', 'integer', { label: 'Beats counted', default: 16, min: 1, max: 10000, ...when('mode', 'count') }),
        f('seconds', 'number', { label: 'Over how many seconds', suffix: 's', default: 8, exclusiveMin: 0, max: 3600, ...when('mode', 'count') }),
        f('bpm', 'number', { label: 'Tempo', suffix: 'BPM', default: 120, min: 1, max: 2000, ...when('mode', 'delay') }),
      ],
      output: {
        headline: q('headline', 'Tempo (or quarter note length)'),
        stats: [q('bpm', 'Tempo'), q('quarter', 'Quarter note'), q('eighth', 'Eighth note'), q('sixteenth', 'Sixteenth note'), q('bar', 'One bar of 4/4'), q('hz', 'Beats per second')],
        table: { path: 'rows', columns: [{ path: 'note', label: 'Note', format: 'text' }, { path: 'straight', label: 'Straight', format: 'qty' }, { path: 'dotted', label: 'Dotted', format: 'qty' }, { path: 'triplet', label: 'Triplet', format: 'qty' }] },
      },
      answer: 'Tempo in BPM = beats counted x 60 / seconds: 16 beats in 8 seconds is 120 BPM. At 120 BPM one beat, a quarter note, lasts 60,000 / 120 = 500 ms, an eighth note 250 ms and a sixteenth 125 ms; a bar of 4/4 lasts 2 seconds. A dotted eighth is 375 ms and an eighth note triplet about 166.7 ms.',
      method: [
        'BPM = beats x 60 / seconds. Quarter note = 60,000 / BPM milliseconds. Tapping: the beats are one fewer than the taps, over the time from the first tap to the last.',
        'Each note value halves the one before; dotted = 1.5 x, triplet = 2/3 x the straight note.',
      ],
      limits: [
        'Counting or tapping by ear over a few seconds can be off by a beat: count or tap for 15 to 30 seconds for a closer tempo.',
        'Music tempo only, not a heart rate measurement.',
      ],
      examples: [
        { id: 'count', title: '16 beats in 8 seconds', input: { mode: 'count', beats: 16, seconds: 8 } },
        { id: 'delay', title: 'Note lengths at 120 BPM', input: { mode: 'delay', bpm: 120 } },
      ],
      related: ['musical-note-frequency-calculator', 'audiobook-speed-calculator', 'time-calculator'],
    },
  ];
}

export const ART = {
  'density-altitude-calculator': ['thin hot air over an airfield', 'a small clay propeller plane on a sunny clay runway with a clay thermometer and a mountain behind'],
  'air-pressure-at-altitude-calculator': ['pressure falling with height', 'a clay mountain with a clay barometer at the foot and a smaller one near the peak'],
  'crosswind-calculator': ['wind across a runway', 'a clay runway with a number 27, a clay windsock blowing sideways and two clay arrows'],
  'absolute-humidity-calculator': ['water vapour in a cube of air', 'a clear clay cube of air with small clay water droplets inside beside a clay thermometer'],
  'activation-energy-calculator': ['an energy hill a reaction must climb', 'a clay curve with a hump and a small clay ball rolling over it beside a clay flask'],
  'beer-lambert-law-calculator': ['light dimming through a coloured liquid', 'a clay cuvette of tinted liquid with a clay light beam entering bright and leaving faint'],
  'annealing-temperature-calculator': ['DNA strands pairing in a PCR tube', 'a small clay PCR tube beside a clay double helix and a clay thermometer'],
  'angle-of-impact-calculator': ['a drop hitting a surface at an angle', 'a clay droplet falling at a slant onto a flat surface leaving an oval clay stain and a protractor'],
  'bit-shift-calculator': ['bits sliding along a register', 'a row of clay tiles marked 0 and 1 sliding left with one tile dropping off the end'],
  'chmod-calculator': ['file permissions for owner, group and others', 'a clay folder with three small clay padlocks marked r, w and x'],
  'birthday-paradox-calculator': ['a shared birthday in a group', 'a small crowd of clay figures with two of them holding matching clay birthday cakes'],
  'bc-to-ad-calculator': ['counting years across the era change', 'a clay timeline with a gap between 1 BC and AD 1 and a clay hourglass'],
  'easter-date-calculator': ['the date of Easter', 'a clay calendar page in spring with a clay egg and a crescent clay moon'],
  'alcohol-by-volume-calculator': ['the strength of a drink', 'a clay beer glass, a clay hydrometer floating in a clay jar and a small clay bottle'],
  'brine-calculator': ['salt in water for pickling', 'a clay jar of brine with clay cucumbers and a small clay salt pile on a scale'],
  'bacon-curing-calculator': ['curing a pork belly', 'a clay slab of pork belly on a board beside a small clay bowl of pink curing salt and a clay scale'],
  'bakers-percentage-calculator': ['ingredients as a share of the flour', 'a clay bowl of flour with small clay jugs of water, a clay salt pinch and a loaf of bread'],
  'coffee-ratio-calculator': ['coffee to water', 'a clay pour over coffee dripper on a clay scale with a clay kettle'],
  'audiobook-speed-calculator': ['listening faster', 'clay headphones beside a clay book with a small clay speed dial at 1.5x'],
  'bowling-average-calculator': ['a bowler’s average', 'a clay bowling ball rolling toward ten clay pins with a small clay score sheet'],
  'earned-run-average-calculator': ['a pitcher’s earned runs', 'a clay baseball on a clay pitcher’s mound with a small clay scoreboard'],
  'dunk-calculator': ['jumping to reach a basketball rim', 'a clay basketball hoop at regulation height with a clay figure reaching up and a clay ball'],
  'bpm-calculator': ['beats of a song', 'a clay metronome beside clay music notes and a clay stopwatch'],
};
