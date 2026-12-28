// Family k2sci: tool definitions (owned by its builder).
// Science and engineering: speed of light, antipodes, cell doubling time,
// countersink depth, natural gas units, PSI to GPM, the vapour pressure of
// water, capacitor energy, diamond carat weight, mesh to micron, carbon
// equivalent, clearance holes and container loading. Ids use the QS prefix,
// batch 36. HOLD until the owner approves them. Heating values, container
// sizes and coefficients are the reader's inputs. No research figures here
// (this repository is public).

import { schemaField as f } from '../../core.js';
import { K2S_SIEVES, K2S_ISO273 } from './engines.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const show = (field, ...values) => ({ showWhen: { field, in: values } });
const common = {
  status: 'HOLD', researchDecision: 'DISCOVERY_2026_12_19_K_MEASURED', riskClass: 'low', batch: 36, engineId: 'EVERYDAY',
  family: 'k2sci', category: 'everyday', sourceIds: [], sources: [], cta: 'work', cta2: 'areas',
};
const TRAVEL = { ...common, cta: 'pulse', cta2: 'areas' };
const q = (path, label) => ({ path, format: 'qty', label });
const int = (path, label) => ({ path, format: 'int', label });
const txt = (path, label) => ({ path, format: 'text', label });
const term = (path, label) => ({ path, format: 'term', label });

// ---- Sources --------------------------------------------------------------------
const SI = { name: 'BIPM: The International System of Units (SI Brochure): the speed of light in vacuum c = 299,792,458 m/s exactly, accessed 19 December 2026', url: 'https://www.bipm.org/en/publications/si-brochure' };
const IAU = { name: 'IAU 2012 Resolution B2: the astronomical unit is 149,597,870,700 m exactly; IAU: a light year is the distance light travels in a Julian year of 365.25 days', url: 'https://www.iau.org/Iau/Publications/List-of-Resolutions' };
const OURAIRPORTS = { name: 'OurAirports, open data (public domain)', url: 'https://ourairports.com/data/' };
const GEONAMES = { name: 'GeoNames geographical database (CC BY 4.0)', url: 'https://www.geonames.org/' };
const GRS80 = { name: 'H. Moritz (2000), Geodetic Reference System 1980, Journal of Geodesy 74: 128 to 133 (mean Earth radius R1 = 6,371,008.7714 m)', url: 'https://doi.org/10.1007/s001900050278' };
const NATURAL_EARTH = { name: 'Natural Earth: 1:110m physical vectors, land, version 5.1.2 (public domain), the land on the map', url: 'https://www.naturalearthdata.com/downloads/110m-physical-vectors/' };
const ROTH = { name: 'V. Roth (2006), Doubling Time Computing: doubling time = duration x ln(2) / ln(final count / initial count), accessed 19 December 2026', url: 'http://www.doubling-time.com/compute.php' };
const ISO15065 = { name: 'ISO 15065:2005, Countersinks for countersunk head screws with head configuration in accordance with ISO 7721 (90° countersinks)', url: 'https://www.iso.org/standard/28339.html' };
const NIST = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors (Btu (IT) = 1,055.05585262 J, therm = 10⁵ Btu, ft³ = 0.028316846592 m³, psi = 6.894757 kPa, metric carat = 200 mg), accessed 19 December 2026', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };
const EIA = { name: 'U.S. Energy Information Administration, FAQ: average heat content of natural gas delivered to consumers, about 1,037 Btu per cubic foot in 2025, accessed 19 December 2026', url: 'https://www.eia.gov/tools/faqs/faq.php?id=45&t=8' };
const NFPA291 = { name: 'NFPA 291, Recommended Practice for Water Flow Testing and Marking of Hydrants: Q = 29.83 c d² √p (gpm, inches, psi)', url: 'https://www.nfpa.org/codes-and-standards/nfpa-291-standard-development/291' };
const IF97 = { name: 'IAPWS R7-97(2012), Revised Release on the IAPWS Industrial Formulation 1997 for the Thermodynamic Properties of Water and Steam: region 4 saturation pressure equation, accessed 19 December 2026', url: 'http://www.iapws.org/relguide/IF97-Rev.html' };
const RAPAPORT = { name: 'I. Reinitz, R. Geurts and A. Gilbertson (GIA), Weighing in, Rapaport Magazine, 1 February 2010: reference weight of a round brilliant = average diameter³ x 0.003592 (mm), accessed 19 December 2026', url: 'https://rapaport.com/magazine-article/weighing-in/' };
const IGS_WEIGHT = { name: 'International Gem Society, How to Estimate Gem Weight in a Jewelry Setting (updated 26 April 2023): weight formulas of faceted gems by shape, length x width x depth x SG x factor (mm), read on 28 December 2026', url: 'https://www.gemsociety.org/article/estimating-gem-weight/' };
const IGS_DIAMOND = { name: 'International Gem Society, gemstone encyclopedia: diamond, specific gravity 3.515, read on 28 December 2026', url: 'https://www.gemsociety.org/gemstone-encyclopedia/diamond/' };
const FANCY_SHAPES = ['pear', 'heart', 'marquise', 'triangle', 'rectStep', 'rectCutCorners', 'rectCushion'];
const JB = { name: 'Jewellery Business, Zeroing in on diamond weight calculations: round brilliant weight = average diameter² x total depth x 0.0061 (mm), accessed 19 December 2026', url: 'https://www.jewellerybusiness.com/features/zeroing-in-on-diamond-weight-calculations/' };
const ASTM_E11 = { name: 'ASTM E11-24, Standard Specification for Woven Wire Test Sieve Cloth and Test Sieves, Table 1 (US standard sieve numbers and nominal openings, the ISO 565 R 40/3 series)', url: 'https://www.astm.org/e0011-24.html' };
const EN1011 = { name: 'EN 1011-2:2001, Welding: recommendations for welding of metallic materials, Part 2: Arc welding of ferritic steels, Annex C (CE = C + Mn/6 + (Cr + Mo + V)/5 + (Ni + Cu)/15 and CET = C + (Mn + Mo)/10 + (Cr + Cu)/20 + Ni/40)', url: 'https://standards.iteh.ai/catalog/standards/cen/0e536770-f9e2-41a5-a2e1-144c7e88a1f3/en-1011-2-2001' };
const ITO = { name: 'Y. Ito and K. Bessyo (1968), Weldability formula of high strength steels related to heat affected zone cracking, IIW Doc. IX-576-68 (Pcm = C + Si/30 + (Mn + Cu + Cr)/20 + Ni/60 + Mo/15 + V/10 + 5B)', url: 'https://iiwelding.org/' };
const ISO273 = { name: 'ISO 273:1979, Fasteners: Clearance holes for bolts and screws (fine, medium and coarse series), confirmed 2024; identical to IS 1821:1987', url: 'https://www.iso.org/standard/4183.html' };

const MESH_OPTIONS = K2S_SIEVES.map(([n, um]) => [String(n), `No. ${n} (${um} µm)`]);
const SIZE_OPTIONS = Object.keys(K2S_ISO273).map(Number).sort((a, b) => a - b).map((d) => [String(d), `M${d}`]);

export function TOOLS() {
  return [
    // ---- 1. Speed of light ------------------------------------------------------------
    {
      ...common, id: 'QS001', slug: 'speed-of-light-calculator', fn: 'ksLight', sources: [SI, IAU],
      name: 'Speed of Light Calculator', line: 'How long light takes to travel a distance',
      title: 'Speed of Light Calculator: Light Travel Time | LIVDAR',
      description: 'Work out how long light takes to cover a distance, or how far it goes in a time, in a vacuum, water or fibre, in km, miles, astronomical units and light years.',
      h1: 'Speed of light calculator',
      intro: 'Light in a vacuum travels exactly 299,792,458 m every second. Enter a distance to get the travel time, or a time to get the distance; set a refractive index for light in glass, water or fibre.',
      inputs: [
        f('mode', 'select', { label: 'Find', default: 'time', options: opts([['time', 'Travel time for a distance'], ['distance', 'Distance in a time']]) }),
        f('distance', 'number', { label: 'Distance', default: 1, min: 0.000001, max: 1000000000000, ...show('mode', 'time') }),
        f('dUnit', 'select', { label: 'Distance unit', default: 'au', options: opts([['km', 'kilometres'], ['mi', 'miles'], ['m', 'metres'], ['au', 'astronomical units'], ['ly', 'light years']]), ...show('mode', 'time') }),
        f('time', 'number', { label: 'Time', default: 1, min: 0.000001, max: 1000000000000, ...show('mode', 'distance') }),
        f('tUnit', 'select', { label: 'Time unit', default: 's', options: opts([['ms', 'milliseconds'], ['s', 'seconds'], ['min', 'minutes'], ['h', 'hours'], ['d', 'days'], ['yr', 'years (365.25 days)']]), ...show('mode', 'distance') }),
        f('n', 'number', { label: 'Refractive index of the medium', default: 1, min: 1, max: 5, step: 0.001, hint: '1 for a vacuum (air is 1.0003), about 1.33 for water, 1.47 for optical fibre.' }),
      ],
      output: {
        headline: q('headline', 'Result'),
        stats: [q('seconds', 'In seconds'), q('km', 'Distance in km'), q('miles', 'Distance in miles'), q('au', 'In astronomical units'), q('lightYears', 'In light years'), q('roundTrip', 'There and back'), q('speed', 'Speed of light in the medium'), q('fraction', 'Share of c')],
      },
      answer: 'Time = distance / c. Sunlight crosses 1 astronomical unit, 149,597,870,700 m, in 149,597,870,700 / 299,792,458 = 499 s, or 8.3 minutes. Light from the Moon, 384,400 km away, takes 1.28 s. In optical fibre with n = 1.47 light moves at c / 1.47 = 204,000 km/s, so 1,000 km of fibre takes 4.9 ms.',
      method: [
        'c = 299,792,458 m/s exactly (SI definition of the metre); in a medium the speed is c / n.',
        'Time = distance / speed; distance = speed x time. 1 au = 149,597,870,700 m (IAU 2012); 1 light year = c x 365.25 days = 9.4607 x 10¹⁵ m.',
      ],
      limits: [
        'Straight line travel at a constant speed; signals in networks also wait in routers and repeaters.',
      ],
      examples: [
        { id: 'sun', title: 'From the Sun to the Earth (1 au)', input: { mode: 'time', distance: 1, dUnit: 'au', n: 1 } },
        { id: 'moon', title: 'From the Moon, 384,400 km', input: { mode: 'time', distance: 384400, dUnit: 'km', n: 1 } },
        { id: 'year', title: 'One year of light travel', input: { mode: 'distance', time: 1, tUnit: 'yr', n: 1 } },
      ],
      related: ['speed-of-sound-calculator', 'wavelength-frequency-calculator', 'antipode-calculator'],
    },
    // ---- 2. Antipode ------------------------------------------------------------------------
    {
      ...TRAVEL, id: 'QS002', slug: 'antipode-calculator', fn: 'ksAntipode', sources: [GRS80, GEONAMES, OURAIRPORTS, NATURAL_EARTH], sourceIds: ['geonames', 'ourairports', 'naturalEarthLand'], needsPlaces: true,
      name: 'Antipode Calculator', line: 'The point on the opposite side of the Earth',
      title: 'Antipode Calculator: Opposite Side of the Earth | LIVDAR',
      description: 'Find the antipode of any place, the point straight through the Earth on the other side, from its latitude and longitude, in decimal degrees and degrees, minutes, seconds.',
      h1: 'Antipode calculator',
      intro: 'Enter a latitude and longitude in decimal degrees, south and west as negative numbers, or pick a city or airport. The antipode has the opposite latitude and a longitude 180° away; it is always half the way round the world.',
      inputs: [
        f('from', 'select', { label: 'Start from', default: 'coords', options: opts([['coords', 'Latitude and longitude'], ['place', 'A city or airport']]) }),
        f('lat', 'number', { label: 'Latitude (south is negative)', default: 40.4168, min: -90, max: 90, step: 0.0001, ...show('from', 'coords') }),
        f('lon', 'number', { label: 'Longitude (west is negative)', default: -3.7038, min: -180, max: 180, step: 0.0001, ...show('from', 'coords') }),
        f('place', 'place', { label: 'City or airport', placeholder: 'City or airport code', default: { kind: 'city', name: 'Madrid', country: 'ES', lat: 40.417, lon: -3.703 }, ...show('from', 'place') }),
      ],
      output: {
        headline: txt('latDms', 'Antipode latitude'),
        stats: [txt('lonDms', 'Antipode longitude'), q('latitude', 'Latitude in decimal degrees'), q('longitude', 'Longitude in decimal degrees'), q('distance', 'Distance through the surface'), q('distanceMi', 'In miles'), { path: 'nearestCity', format: 'unitPair', label: 'Nearest listed city' }],
        figure: { label: 'The place and its antipode on a world map', ratio: [2, 1], words: { point: 'Your point', antipode: 'Antipode' } },
      },
      answer: 'Change the sign of the latitude and move the longitude by 180°. Madrid at 40.4168° N, 3.7038° W has its antipode at 40.4168° S, 176.2962° E, in New Zealand. Every antipode is half a great circle away: π x 6,371.0 km = 20,015 km over the surface.',
      method: [
        'Antipode latitude = - latitude; antipode longitude = longitude + 180° for a western longitude, longitude - 180° for an eastern one.',
        'Surface distance = π x R1, with the mean Earth radius R1 = 6,371.0088 km (GRS 80, Moritz 2000).',
        'Nearest listed city: the closest of the cities of 150,000 people or more in the place list (GeoNames), by great circle distance from the antipode on the same sphere. City and airport coordinates come from GeoNames and OurAirports.',
        'The map draws longitude across and latitude up at the same scale (an equirectangular projection), so the two points always sit half the map apart, mirrored across the equator. The land is Natural Earth 1:110m (public domain), simplified to about 0.2°, which leaves out the smallest islands.',
      ],
      limits: [
        'The tool gives the point, not what is there: most land has its antipode in the ocean, and the nearest listed city can be far away.',
        'The Earth is slightly flattened, so the true surface distance varies by a few kilometres.',
      ],
      examples: [
        { id: 'madrid', title: 'Madrid', input: { lat: 40.4168, lon: -3.7038 } },
        { id: 'beijing', title: 'Beijing', input: { lat: 39.9042, lon: 116.4074 } },
        { id: 'pole', title: 'The North Pole', input: { lat: 90, lon: 0 } },
        { id: 'shanghai', title: 'Shanghai, picked from the place list', input: { from: 'place', place: 'Shanghai' } },
      ],
      related: ['flight-distance-calculator', 'time-zone-converter', 'speed-of-light-calculator'],
    },
    // ---- 3. Cell doubling time -----------------------------------------------------------------
    {
      ...common, id: 'QS003', slug: 'cell-doubling-time-calculator', fn: 'ksDoubling', sources: [ROTH],
      name: 'Cell Doubling Time Calculator', line: 'Doubling time and growth rate from two counts',
      title: 'Cell Doubling Time Calculator: Growth Rate | LIVDAR',
      description: 'Work out the doubling time of a cell culture, bacteria or any population from a starting count, a final count and the time between them, with the growth rate.',
      h1: 'Cell doubling time calculator',
      intro: 'Enter the count at the start, the count later and the time between the two counts, all during steady growth. The tool works for cells, bacteria, yeast or any quantity growing exponentially.',
      inputs: [
        f('n0', 'number', { label: 'Starting count', default: 100000, min: 0.000001, max: 1000000000000000 }),
        f('n', 'number', { label: 'Final count', default: 800000, min: 0.000001, max: 1000000000000000, crossCheck: true, hint: 'Above the starting count.' }),
        f('time', 'number', { label: 'Time between the counts', default: 72, min: 0.001, max: 1000000 }),
        f('tUnit', 'select', { label: 'Time unit', default: 'h', options: opts([['h', 'hours'], ['min', 'minutes'], ['d', 'days']]) }),
      ],
      output: {
        headline: q('doubling', 'Doubling time'),
        stats: [q('generations', 'Generations (doublings)'), q('fold', 'Fold increase'), q('rate', 'Growth rate constant'), q('ratePct', 'Growth per time unit'), q('perDay', 'Doublings per day')],
      },
      answer: 'Doubling time = t x ln 2 / ln(N / N0). Cells growing from 100,000 to 800,000 in 72 hours increased 8 fold, which is 3 doublings, so the doubling time is 72 / 3 = 24 hours. The growth rate constant is ln 8 / 72 = 0.0289 per hour.',
      method: [
        'Doubling time = t x ln(2) / ln(N / N0); generations = log2(N / N0) (Roth 2006).',
        'Growth rate constant k = ln(N / N0) / t, so N = N0 x e^(k t).',
      ],
      limits: [
        'Valid only for steady exponential growth: counts from the lag phase or a crowded culture give a longer time.',
        'Counting error matters most when the two counts are close together.',
      ],
      examples: [
        { id: 'culture', title: '100,000 to 800,000 cells in 72 h', input: { n0: 100000, n: 800000, time: 72, tUnit: 'h' } },
        { id: 'bacteria', title: 'Bacteria from 1,000 to 64,000 in 120 minutes', input: { n0: 1000, n: 64000, time: 120, tUnit: 'min' } },
      ],
      related: ['exponential-growth-calculator', 'half-life-calculator', 'dpmo-calculator'],
    },
    // ---- 4. Countersink depth -----------------------------------------------------------------
    {
      ...common, id: 'QS004', slug: 'countersink-depth-calculator', fn: 'ksCountersink', sources: [ISO15065],
      name: 'Countersink Depth Calculator', line: 'How deep to cut a countersink for a diameter',
      title: 'Countersink Depth Calculator: Depth for a Diameter | LIVDAR',
      description: 'Find how deep to cut a countersink to reach a top diameter, from the countersink angle (82°, 90°, 100° or any other) and the hole diameter, in mm or inches.',
      h1: 'Countersink depth calculator',
      intro: 'Enter the countersink angle, the diameter you want at the surface (the screw head diameter) and the hole it sits on. Metric flat head screws use 90°, inch flat heads 82°.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'mm', options: opts([['mm', 'millimetres'], ['in', 'inches']]), presets: { mm: { diameter: 10, hole: 5.5 }, in: { diameter: 0.5, hole: 0.25 } } }),
        f('angle', 'number', { label: 'Countersink angle (included)', suffix: '°', default: 90, min: 30, max: 150, hint: '90° for ISO metric screws, 82° for inch flat heads, 100° or 120° for some rivets.' }),
        f('diameter', 'number', { label: 'Diameter at the surface', default: 10, min: 0.01, max: 200, step: 0.01, crossCheck: true, hint: 'Up to 200 mm or 8 in.' }),
        f('hole', 'number', { label: 'Hole diameter (0 for none)', default: 5.5, min: 0, max: 200, step: 0.01, crossCheck: true, hint: 'Smaller than the countersink diameter.' }),
      ],
      output: {
        headline: q('depth', 'Countersink depth'),
        stats: [q('other', 'In the other unit'), q('fromTip', 'Depth from the cone tip'), q('wall', 'Length of the cone wall'), q('halfAngle', 'Half angle')],
      },
      answer: 'Depth = (D - d) / 2 / tan(angle / 2). For a 90° countersink 10 mm across on a 5.5 mm hole: (10 - 5.5) / 2 / tan 45° = 2.25 mm. Measured from the cone tip it is 10 / 2 / tan 45° = 5 mm. An 82° countersink 0.5 in across on a 0.25 in hole is 0.125 / tan 41° = 0.144 in deep.',
      method: [
        'Depth from the hole edge = (surface diameter - hole diameter) / 2 / tan(included angle / 2).',
        'Depth from the tip = surface diameter / 2 / tan(included angle / 2); ISO 15065 gives 90° countersinks for metric countersunk screws.',
      ],
      limits: [
        'Screw heads are toleranced: sink a test hole and check that the head sits flush or slightly below.',
      ],
      examples: [
        { id: 'm5', title: '90°, 10 mm on a 5.5 mm hole', input: { unit: 'mm', angle: 90, diameter: 10, hole: 5.5 } },
        { id: 'inch', title: '82°, 0.5 in on a 0.25 in hole', input: { unit: 'in', angle: 82, diameter: 0.5, hole: 0.25 } },
      ],
      related: ['clearance-hole-calculator', 'thread-pitch-calculator', 'taper-calculator'],
    },
    // ---- 5. Natural gas converter -----------------------------------------------------------------
    {
      ...common, id: 'QS005', slug: 'natural-gas-converter', fn: 'ksNatGas', sources: [NIST, EIA],
      name: 'Natural Gas Converter', line: 'Cubic metres, cubic feet, ccf, kWh, therms and MMBtu',
      title: 'Natural Gas Converter: m³, ccf, kWh and Therms | LIVDAR',
      description: 'Convert natural gas between volume (m³, cubic feet, ccf, Mcf) and energy (kWh, therms, MJ, MMBtu) with the heating value on your bill and any volume correction factor.',
      h1: 'Natural gas converter',
      intro: 'Gas meters measure volume, but you pay for energy. Enter an amount, its unit and the heating value from your bill or supplier; the default is the US average for 2025.',
      inputs: [
        f('value', 'number', { label: 'Amount', default: 1, min: 0, max: 1000000000000 }),
        f('from', 'select', { label: 'Unit', default: 'ccf', options: opts([['ccf', 'ccf (100 cubic feet)'], ['mcf', 'Mcf (1,000 cubic feet)'], ['ft3', 'cubic feet'], ['m3', 'cubic metres'], ['kwh', 'kilowatt hours'], ['therm', 'therms'], ['mj', 'megajoules'], ['mmbtu', 'MMBtu (million Btu)']]) }),
        f('hvUnit', 'select', { label: 'Heating value given as', default: 'btuft3', options: opts([['btuft3', 'Btu per cubic foot'], ['mjm3', 'MJ per cubic metre']]), presets: { btuft3: { hv: 1037 }, mjm3: { hv: 38.64 } } }),
        f('hv', 'number', { label: 'Heating value (calorific value)', default: 1037, min: 18, max: 2000, step: 0.01, hint: 'On your bill; US average 1,037 Btu/ft³ (EIA, 2025). Allowed: 500 to 2,000 Btu/ft³ or 18 to 75 MJ/m³.', crossCheck: true }),
        f('correction', 'number', { label: 'Volume correction factor', default: 1, min: 0.8, max: 1.2, step: 0.00001, hint: '1 unless your bill applies one for temperature and pressure.' }),
      ],
      output: {
        headline: q('kwh', 'Energy in kWh'),
        // From kWh the answer is the volume of gas, not the kWh typed in.
        headlineBy: { field: 'from', stats: { kwh: 'ft3' } },
        stats: [q('therm', 'Therms'), q('mj', 'Megajoules'), q('mmbtu', 'MMBtu'), q('m3', 'Cubic metres'), q('ft3', 'Cubic feet'), q('ccf', 'ccf'), q('mcf', 'Mcf'), q('kwhPerM3', 'Energy per cubic metre')],
      },
      answer: 'Energy = volume x heating value. One ccf is 100 ft³; at 1,037 Btu per cubic foot it holds 103,700 Btu, which is 1.037 therms, 109.4 MJ or 30.4 kWh. One cubic metre of the same gas holds 10.73 kWh.',
      method: [
        'Energy = metered volume x correction factor x heating value; 1 Btu (IT) = 1,055.05585262 J, 1 therm = 100,000 Btu, 1 kWh = 3.6 MJ, 1 ft³ = 0.028316846592 m³ (NIST SP 811).',
        'Default heating value: 1,037 Btu/ft³, the 2025 US average for gas delivered to consumers (EIA); 1,037 Btu/ft³ = 38.64 MJ/m³.',
      ],
      limits: [
        'Heating values differ by region and month; use the one printed on your bill for exact figures.',
        'Gross (higher) and net (lower) heating values differ by about 10%; bills usually use the gross value.',
      ],
      examples: [
        { id: 'ccf', title: '1 ccf at the US average', input: { value: 1, from: 'ccf', hvUnit: 'btuft3', hv: 1037, correction: 1 } },
        { id: 'meter', title: '120 m³ at 39.5 MJ/m³ with a correction factor', input: { value: 120, from: 'm3', hvUnit: 'mjm3', hv: 39.5, correction: 1.02264 } },
        { id: 'kwh', title: '1,000 kWh back to cubic feet', input: { value: 1000, from: 'kwh', hvUnit: 'btuft3', hv: 1037, correction: 1 } },
      ],
      related: ['energy-converter', 'heating-cost-calculator', 'btu-calculator'],
    },
    // ---- 6. PSI to GPM ----------------------------------------------------------------------------
    {
      ...common, id: 'QS006', slug: 'psi-to-gpm-calculator', fn: 'ksPsiGpm', sources: [NFPA291, NIST],
      name: 'PSI to GPM Calculator', line: 'Water flow from pressure through an outlet or nozzle',
      title: 'PSI to GPM Calculator: Flow from Pressure | LIVDAR',
      description: 'Convert water pressure in psi, bar or kPa to flow in gallons per minute through an outlet or nozzle of known diameter, or find the pressure needed for a flow.',
      h1: 'PSI to GPM calculator',
      intro: 'Flow depends on the opening as well as the pressure. Enter the outlet or nozzle diameter, its discharge coefficient and the pressure in the stream (a pitot reading) to get the flow.',
      inputs: [
        f('mode', 'select', { label: 'Find', default: 'flow', options: opts([['flow', 'Flow from pressure'], ['pressure', 'Pressure for a flow']]) }),
        f('pUnit', 'select', { label: 'Pressure unit', default: 'psi', options: opts([['psi', 'psi'], ['bar', 'bar'], ['kpa', 'kPa']]), ...show('mode', 'flow') }),
        f('pressure', 'number', { label: 'Pressure', default: 20, min: 0.01, max: 35000, crossCheck: true, hint: 'Up to 5,000 psi, 350 bar or 35,000 kPa.', ...show('mode', 'flow') }),
        f('flow', 'number', { label: 'Flow (US gpm)', default: 500, min: 0.01, max: 100000, ...show('mode', 'pressure') }),
        f('dUnit', 'select', { label: 'Diameter unit', default: 'in', options: opts([['in', 'inches'], ['mm', 'millimetres']]), presets: { in: { diameter: 2.5 }, mm: { diameter: 63.5 } } }),
        f('diameter', 'number', { label: 'Outlet or nozzle diameter', default: 2.5, min: 0.01, max: 600, step: 0.01, crossCheck: true, hint: 'Up to 24 in or 600 mm.' }),
        f('cd', 'number', { label: 'Discharge coefficient', default: 0.9, min: 0.5, max: 1, step: 0.01, hint: 'NFPA 291: about 0.9 for a smooth rounded hydrant outlet, 0.8 square edged, 0.7 projecting; about 0.97 to 0.99 for a smooth nozzle.' }),
      ],
      output: {
        headline: q('gpm', 'Flow'),
        // Asked for the pressure, the pressure leads and the flow typed in drops to the stats.
        headlineBy: { field: 'mode', stats: { pressure: 'psi' } },
        stats: [q('lpm', 'Litres per minute'), q('m3h', 'Cubic metres per hour'), q('psi', 'Pressure in psi'), q('bar', 'Pressure in bar'), q('velocity', 'Stream velocity')],
      },
      answer: 'NFPA 291 gives Q = 29.83 c d² √p. A 2.5 in hydrant outlet with c = 0.9 and a pitot reading of 20 psi flows 29.83 x 0.9 x 2.5² x √20 = 750 gpm, about 2,841 L/min. A 1/2 in nozzle (c = 0.97) at 50 psi flows 51 gpm.',
      method: [
        'Q (US gpm) = 29.83 x c x d² x √p, with d in inches and p the velocity pressure in psi (NFPA 291).',
        'For a flow, p = (Q / (29.83 c d²))²; 1 US gal = 3.785411784 L and 1 psi = 6.894757 kPa (NIST SP 811).',
      ],
      limits: [
        'The pressure is the pressure in the stream at the outlet, not the static pressure in a closed pipe; friction in hoses and pipes lowers the real flow.',
        'For water only; other liquids need their density.',
      ],
      examples: [
        { id: 'hydrant', title: '2.5 in hydrant outlet at 20 psi', input: { mode: 'flow', pUnit: 'psi', pressure: 20, dUnit: 'in', diameter: 2.5, cd: 0.9 } },
        { id: 'nozzle', title: '1/2 in nozzle at 50 psi', input: { mode: 'flow', pUnit: 'psi', pressure: 50, dUnit: 'in', diameter: 0.5, cd: 0.97 } },
        { id: 'need', title: 'Pressure for 1,000 gpm through 2.5 in', input: { mode: 'pressure', flow: 1000, dUnit: 'in', diameter: 2.5, cd: 0.9 } },
      ],
      related: ['flow-rate-calculator', 'psi-to-bar', 'pipe-volume-calculator'],
    },
    // ---- 7. Vapour pressure of water -------------------------------------------------------------
    {
      ...common, id: 'QS007', slug: 'vapor-pressure-of-water-calculator', fn: 'ksVaporPressure', sources: [IF97],
      name: 'Vapour Pressure of Water Calculator', line: 'Saturation vapour pressure at any temperature',
      title: 'Vapour Pressure of Water Calculator (IAPWS-IF97) | LIVDAR',
      description: 'Find the saturation vapour pressure of water at any temperature from 0 to 374 °C with the IAPWS-IF97 equation, in kPa, hPa, mmHg, psi and atm, and at a relative humidity.',
      h1: 'Vapour pressure of water calculator',
      intro: 'Enter a temperature in °C, °F or K. The result is the pressure of water vapour in balance with liquid water; at 100 °C it equals one standard atmosphere, which is why water boils there.',
      inputs: [
        f('tUnit', 'select', { label: 'Temperature unit', default: 'C', options: opts([['C', '°C'], ['F', '°F'], ['K', 'K']]), presets: { C: { temp: 20 }, F: { temp: 68 }, K: { temp: 293.15 } } }),
        f('temp', 'number', { label: 'Temperature', default: 20, min: 0, max: 705, step: 0.01, crossCheck: true, hint: 'From freezing (0 °C, 32 °F, 273.15 K) to the critical point (373.9 °C, 705.1 °F, 647.1 K).' }),
        f('rh', 'number', { label: 'Relative humidity (for the actual vapour pressure)', suffix: '%', default: 100, min: 0, max: 100 }),
      ],
      output: {
        headline: q('kpa', 'Saturation vapour pressure'),
        stats: [q('hpa', 'In hPa (mbar)'), q('mmHg', 'In mmHg'), q('psi', 'In psi'), q('atm', 'In atm'), q('bar', 'In bar'), q('actual', 'Actual vapour pressure at the humidity'), q('kelvin', 'Temperature in kelvin')],
      },
      answer: 'IAPWS-IF97 gives 2.339 kPa at 20 °C (17.5 mmHg), 7.385 kPa at 40 °C and 101.418 kPa at 100 °C, just above one standard atmosphere (101.325 kPa), so water boils at 99.97 °C at sea level. Air at 20 °C and 50% relative humidity holds water vapour at 1.17 kPa.',
      method: [
        'IAPWS-IF97 region 4: β = p^(1/4), θ = T + n9 / (T - n10), and p = (2C / (-B + √(B² - 4AC)))⁴ MPa with A, B and C quadratic in θ and the ten published coefficients.',
        'Actual vapour pressure = saturation pressure x relative humidity / 100.',
      ],
      limits: [
        'Over liquid water from 0 °C (273.15 K) to the critical point at 373.946 °C; below freezing the pressure over ice is lower.',
      ],
      examples: [
        { id: 'room', title: 'Room temperature, 20 °C', input: { tUnit: 'C', temp: 20, rh: 100 } },
        { id: 'boil', title: 'At 100 °C', input: { tUnit: 'C', temp: 100, rh: 100 } },
        { id: 'humid', title: '86 °F at 60% humidity', input: { tUnit: 'F', temp: 86, rh: 60 } },
      ],
      related: ['boiling-point-calculator', 'natural-gas-converter', 'psi-to-gpm-calculator'],
    },
    // ---- 8. Capacitor energy -------------------------------------------------------------------------
    {
      ...common, id: 'QS008', slug: 'capacitor-energy-calculator', fn: 'ksCapEnergy', sources: [SI],
      name: 'Capacitor Energy Calculator', line: 'Energy and charge stored in a capacitor',
      title: 'Capacitor Energy Calculator: E = ½ C V² | LIVDAR',
      description: 'Work out the energy a capacitor stores, E = ½ C V², and its charge Q = C V, in joules and watt hours, plus the energy usable down to a minimum voltage.',
      h1: 'Capacitor energy calculator',
      intro: 'Enter the capacitance and the voltage it is charged to. For supercapacitors, set the lowest voltage your circuit still works at to see the energy you can really use.',
      inputs: [
        f('c', 'number', { label: 'Capacitance', default: 1000, min: 0.000001, max: 1000000 }),
        f('cUnit', 'select', { label: 'Capacitance unit', default: 'uF', options: opts([['uF', 'µF (microfarads)'], ['nF', 'nF'], ['pF', 'pF'], ['mF', 'mF'], ['F', 'F (farads)']]) }),
        f('v', 'number', { label: 'Voltage', suffix: 'V', default: 50, min: 0.000001, max: 1000000 }),
        f('vMin', 'number', { label: 'Lowest usable voltage', suffix: 'V', default: 0, min: 0, max: 1000000, crossCheck: true, hint: 'Below the charged voltage.' }),
      ],
      output: {
        headline: q('energy', 'Stored energy'),
        stats: [q('wh', 'In watt hours'), q('mwh', 'In milliwatt hours'), q('charge', 'Charge'), q('mah', 'Charge in mAh'), q('usable', 'Energy usable to the lowest voltage'), q('usablePct', 'Share usable'), q('farads', 'Capacitance in farads')],
      },
      answer: 'E = ½ C V². A 1,000 µF capacitor charged to 50 V stores ½ x 0.001 x 50² = 1.25 J and holds a charge of 0.05 C. A 100 F supercapacitor at 2.7 V stores 364.5 J, about 0.1 Wh; if the circuit stops at 1 V, ½ x 100 x (2.7² - 1²) = 314.5 J of it can be used.',
      method: [
        'Energy E = ½ C V²; charge Q = C V (SI units: farads, volts, joules, coulombs).',
        'Energy usable between V and Vmin = ½ C (V² - Vmin²); 1 Wh = 3,600 J and 1 mAh = 3.6 C.',
      ],
      limits: [
        'An ideal capacitor: leakage, internal resistance and capacitance tolerance (often ±20%) change the real figure.',
      ],
      examples: [
        { id: 'elec', title: '1,000 µF at 50 V', input: { c: 1000, cUnit: 'uF', v: 50, vMin: 0 } },
        { id: 'super', title: '100 F supercapacitor at 2.7 V, used down to 1 V', input: { c: 100, cUnit: 'F', v: 2.7, vMin: 1 } },
      ],
      related: ['ohms-law-calculator', 'battery-life-calculator', 'duty-cycle-calculator'],
    },
    // ---- 9. Diamond carat --------------------------------------------------------------------------------
    {
      ...common, id: 'QS009', slug: 'diamond-carat-calculator', fn: 'ksDiamond', sources: [JB, RAPAPORT, IGS_WEIGHT, IGS_DIAMOND, NIST],
      name: 'Diamond Carat Calculator', line: 'Carat weight from size, or size from carats',
      title: 'Diamond Carat Calculator: Weight from mm Size | LIVDAR',
      description: 'Estimate the carat weight of a round brilliant diamond from its diameter and depth in mm, or the diameter of a round diamond of a given carat weight.',
      h1: 'Diamond carat calculator',
      intro: 'For a loose or mounted round brilliant, measure the average diameter and the total depth in millimetres; for a pear, heart, marquise, triangle, rectangle or rectangular cushion, pick the shape and measure length, width and depth. Or enter a carat weight to see the typical diameter of a round. The result is an estimate, not a weighing.',
      inputs: [
        f('mode', 'select', { label: 'Find', default: 'size', options: opts([['size', 'Carat weight from measurements'], ['carat', 'Diameter from carat weight']]) }),
        f('shape', 'select', { label: 'Shape', default: 'round', options: opts([['round', 'Round brilliant'], ['pear', 'Pear'], ['heart', 'Heart'], ['marquise', 'Marquise'], ['triangle', 'Triangle (trilliant)'], ['rectStep', 'Rectangle, step cut (such as the emerald cut)'], ['rectCutCorners', 'Rectangle with cut corners (such as the radiant)'], ['rectCushion', 'Rectangular cushion']]), ...show('mode', 'size') }),
        f('diameter', 'number', { label: 'Average diameter', suffix: 'mm', default: 6.5, min: 0.5, max: 50, step: 0.01, showWhen: [{ field: 'mode', in: ['size'] }, { field: 'shape', in: ['round'] }] }),
        f('length', 'number', { label: 'Length', suffix: 'mm', default: 9, min: 0.5, max: 50, step: 0.01, showWhen: [{ field: 'mode', in: ['size'] }, { field: 'shape', in: FANCY_SHAPES }] }),
        f('width', 'number', { label: 'Width', suffix: 'mm', default: 6, min: 0.5, max: 50, step: 0.01, showWhen: [{ field: 'mode', in: ['size'] }, { field: 'shape', in: FANCY_SHAPES }] }),
        f('depth', 'number', { label: 'Total depth', suffix: 'mm', default: 4, min: 0.3, max: 40, step: 0.01, ...show('mode', 'size') }),
        f('carat', 'number', { label: 'Carat weight', suffix: 'ct', default: 1, min: 0.01, max: 100, step: 0.01, ...show('mode', 'carat') }),
      ],
      output: {
        headline: q('carat', 'Carat weight'),
        // Asked for the size of a weight, the diameter leads, not the carats typed in.
        headlineBy: { field: 'mode', stats: { carat: 'diameter' } },
        stats: [q('diameter', 'Diameter'), q('grams', 'In grams'), int('points', 'Points (1/100 carat)'), q('reference', 'Weight at GIA reference proportions'), q('depthPct', 'Depth percentage'), q('lw', 'Length to width ratio')],
      },
      answer: 'A round brilliant weighs about diameter² x depth x 0.0061 carats. A stone 6.5 mm across and 4.0 mm deep (61.5% depth) weighs about 6.5² x 4.0 x 0.0061 = 1.03 ct, or 0.206 g. GIA\'s reference weight for that diameter is 6.5³ x 0.003592 = 0.99 ct, and 1 ct at reference proportions is 6.53 mm across. Fancy shapes use length x width x depth x 3.515 x a factor per shape: a pear 9 x 6 mm and 3.6 mm deep weighs about 9 x 6 x 3.6 x 3.515 x 0.0018 = 1.23 ct.',
      method: [
        'Round brilliant: carats = average diameter² x total depth x 0.0061, all in mm (trade formula, Jewellery Business).',
        'GIA reference weight = average diameter³ x 0.003592 (Reinitz, Geurts and Gilbertson 2010); diameter for a weight = (carats / 0.003592)^(1/3).',
        'Fancy shapes (International Gem Society formulas for faceted gems, with the specific gravity of diamond, 3.515): carats = length x width x depth x 3.515 x factor, in mm, with the factor 0.0018 for a pear or a triangle, 0.0021 for a heart, 0.0017 for a marquise, 0.0025 for a rectangular step cut and 0.0026 for a rectangle with cut corners; a rectangular cushion uses the average of length and width, squared, with 0.0022.',
        '1 metric carat = 200 mg; 1 point = 0.01 ct (NIST SP 811).',
      ],
      limits: [
        'An estimate for a well proportioned stone with a medium girdle: a thick girdle or a bulging pavilion adds weight, and in ovals, pears, marquises and hearts wide wings or high shoulders can add up to 10%. The fancy shape factors are the source\'s factors for faceted gems in general, not a diamond grading formula. Ovals and square shapes (princess, square cushion, square step cut) are left out: the source gives their formula with a diameter it defines from the diagonal, which is ambiguous for a measured stone.',
        'Not an appraisal: only a scale gives the real weight.',
      ],
      examples: [
        { id: 'one', title: '6.5 mm across, 4.0 mm deep', input: { mode: 'size', diameter: 6.5, depth: 4 } },
        { id: 'small', title: '5.2 mm across, 3.2 mm deep', input: { mode: 'size', diameter: 5.2, depth: 3.2 } },
        { id: 'size', title: 'Diameter of a 2 carat round', input: { mode: 'carat', carat: 2 } },
        { id: 'pear', title: 'Pear 9 x 6 mm, 3.6 mm deep', input: { mode: 'size', shape: 'pear', length: 9, width: 6, depth: 3.6 } },
      ],
      related: ['gold-value-calculator', 'ring-size-converter', 'mesh-to-micron-converter'],
    },
    // ---- 10. Mesh to micron -------------------------------------------------------------------------------
    {
      ...common, id: 'QS010', slug: 'mesh-to-micron-converter', fn: 'ksMesh', sources: [ASTM_E11],
      name: 'Mesh to Micron Converter', line: 'US sieve mesh numbers to openings in microns',
      title: 'Mesh to Micron Converter: Sieve Size Chart | LIVDAR',
      description: 'Convert a US standard sieve mesh number to its opening in microns, mm and inches, or find the nearest mesh for a particle size, with the full ASTM E11 sieve chart.',
      h1: 'Mesh to micron converter',
      intro: 'Pick a sieve number to see its opening, or enter a particle size in microns to find the nearest sieve and the largest sieve that will hold the particle back.',
      inputs: [
        f('mode', 'select', { label: 'Convert', default: 'mesh', options: opts([['mesh', 'Mesh number to microns'], ['micron', 'Microns to mesh number']]) }),
        f('mesh', 'select', { label: 'Sieve (mesh) number', default: '200', options: opts(MESH_OPTIONS), ...show('mode', 'mesh') }),
        f('micron', 'number', { label: 'Particle size', suffix: 'µm', default: 100, min: 1, max: 10000, ...show('mode', 'micron') }),
      ],
      output: {
        headline: q('micron', 'Sieve opening'),
        stats: [int('mesh', 'Mesh number'), q('mm', 'In millimetres'), q('inch', 'In inches'), int('coarser', 'Next coarser sieve'), q('coarserMicron', 'Its opening'), int('finer', 'Next finer sieve'), q('finerMicron', 'Its opening'), int('stops', 'Largest sieve that holds this particle')],
        table: { path: 'table', columns: [{ path: 'mesh', label: 'Mesh', format: 'int' }, { path: 'micron', label: 'Opening (µm)', format: 'int' }, { path: 'mm', label: 'Opening (mm)', format: 'num3' }] },
      },
      answer: 'A No. 200 sieve has openings of 75 µm (0.075 mm), the usual line between sand and silt; No. 100 is 150 µm and No. 325 is 45 µm. A 100 µm particle is closest to the No. 140 sieve (106 µm); it passes that sieve and is held back by No. 170 (90 µm).',
      method: [
        'US standard sieve numbers and their nominal openings from ASTM E11 Table 1, the ISO 565 R 40/3 series; each step is about the fourth root of 2 in size.',
        'For a size, the nearest sieve is the one with the closest opening on a log scale; the holding sieve is the largest opening smaller than the particle.',
      ],
      limits: [
        'Mesh counts for other cloths (Tyler, industrial or screen printing mesh) depend on the wire diameter and do not always match these openings.',
      ],
      examples: [
        { id: 'two', title: 'No. 200 sieve', input: { mode: 'mesh', mesh: '200' } },
        { id: 'size', title: '100 µm particle', input: { mode: 'micron', micron: 100 } },
        { id: 'coarse', title: 'No. 4 sieve', input: { mode: 'mesh', mesh: '4' } },
      ],
      related: ['soil-calculator', 'diamond-carat-calculator', 'length-converter'],
    },
    // ---- 11. Carbon equivalent ------------------------------------------------------------------------------
    {
      ...common, id: 'QS011', slug: 'carbon-equivalent-calculator', fn: 'ksCarbonEq', sources: [EN1011, ITO],
      name: 'Carbon Equivalent Calculator', line: 'Weldability of steel: CE (IIW), Pcm and CET',
      title: 'Carbon Equivalent Calculator: CE, Pcm and CET | LIVDAR',
      description: 'Work out the carbon equivalent of a steel for welding from its chemistry: the IIW CE, the Ito Bessyo Pcm and the CET of EN 1011-2, from the alloy contents.',
      h1: 'Carbon equivalent calculator (welding)',
      intro: 'Enter the composition in percent by weight from the mill certificate. A higher carbon equivalent means a harder heat affected zone and a greater need for preheat and low hydrogen welding.',
      inputs: [
        f('c', 'number', { label: 'Carbon (C)', suffix: '%', default: 0.2, min: 0, max: 2, step: 0.001 }),
        f('mn', 'number', { label: 'Manganese (Mn)', suffix: '%', default: 1, min: 0, max: 20, step: 0.01 }),
        f('si', 'number', { label: 'Silicon (Si)', suffix: '%', default: 0.25, min: 0, max: 5, step: 0.01 }),
        f('cr', 'number', { label: 'Chromium (Cr)', suffix: '%', default: 0.1, min: 0, max: 30, step: 0.01 }),
        f('mo', 'number', { label: 'Molybdenum (Mo)', suffix: '%', default: 0.05, min: 0, max: 10, step: 0.01 }),
        f('v', 'number', { label: 'Vanadium (V)', suffix: '%', default: 0, min: 0, max: 5, step: 0.001 }),
        f('ni', 'number', { label: 'Nickel (Ni)', suffix: '%', default: 0.1, min: 0, max: 40, step: 0.01 }),
        f('cu', 'number', { label: 'Copper (Cu)', suffix: '%', default: 0.1, min: 0, max: 10, step: 0.01 }),
        f('b', 'number', { label: 'Boron (B)', suffix: '%', default: 0, min: 0, max: 0.1, step: 0.0001 }),
      ],
      output: {
        headline: q('ce', 'Carbon equivalent CE (IIW)'),
        stats: [q('pcm', 'Pcm (Ito Bessyo)'), q('cet', 'CET (EN 1011-2)'), q('alloy', 'Alloy share of the CE')],
      },
      answer: 'CE (IIW) = C + Mn/6 + (Cr + Mo + V)/5 + (Ni + Cu)/15. A steel with 0.20% C, 1.00% Mn, 0.10% Cr, 0.05% Mo, 0.10% Ni and 0.10% Cu has CE = 0.20 + 0.167 + 0.03 + 0.013 = 0.41. With 0.25% Si its Pcm is 0.273 and its CET 0.318.',
      method: [
        'CE (IIW) = C + Mn/6 + (Cr + Mo + V)/5 + (Ni + Cu)/15 and CET = C + (Mn + Mo)/10 + (Cr + Cu)/20 + Ni/40 (EN 1011-2, Annex C).',
        'Pcm = C + Si/30 + (Mn + Cu + Cr)/20 + Ni/60 + Mo/15 + V/10 + 5B, for low carbon steels (Ito and Bessyo 1968).',
      ],
      limits: [
        'An index of hardenability, not a welding procedure: the preheat also depends on thickness, hydrogen level, heat input and restraint.',
        'CE (IIW) suits carbon and carbon manganese steels; Pcm suits low carbon (about 0.11% C or less) high strength steels.',
      ],
      examples: [
        { id: 'structural', title: 'Structural steel, 0.20% C, 1.0% Mn', input: { c: 0.2, mn: 1, si: 0.25, cr: 0.1, mo: 0.05, v: 0, ni: 0.1, cu: 0.1, b: 0 } },
        { id: 'plain', title: 'Plain carbon steel, 0.45% C, 0.75% Mn', input: { c: 0.45, mn: 0.75, si: 0.2, cr: 0, mo: 0, v: 0, ni: 0, cu: 0, b: 0 } },
      ],
      related: ['clearance-hole-calculator', 'thermal-expansion-calculator', 'density-calculator'],
    },
    // ---- 12. Clearance hole --------------------------------------------------------------------------------
    {
      ...common, id: 'QS012', slug: 'clearance-hole-calculator', fn: 'ksClearance', sources: [ISO273],
      name: 'Clearance Hole Calculator', line: 'ISO 273 clearance holes for metric bolts',
      title: 'Clearance Hole Calculator: Metric Bolts (ISO 273) | LIVDAR',
      description: 'Find the clearance hole diameter for a metric bolt or screw from M1 to M39 in the fine, medium or coarse series of ISO 273, with the play around the bolt.',
      h1: 'Clearance hole calculator',
      intro: 'Pick the thread size and the fit. Fine holes locate parts closely, medium is the usual choice, and coarse leaves room for misaligned holes and paint.',
      inputs: [
        f('size', 'select', { label: 'Thread size', default: '8', options: opts(SIZE_OPTIONS) }),
        f('fit', 'select', { label: 'Series', default: 'medium', options: opts([['fine', 'Fine (close fit)'], ['medium', 'Medium (normal fit)'], ['coarse', 'Coarse (loose fit)']]) }),
      ],
      output: {
        headline: q('hole', 'Clearance hole'),
        stats: [q('fine', 'Fine series'), q('medium', 'Medium series'), q('coarse', 'Coarse series'), q('inch', 'Chosen hole in inches'), q('play', 'Play around the bolt'), q('perSide', 'Play on each side')],
      },
      answer: 'ISO 273 gives three hole sizes for each thread. An M8 bolt takes an 8.4 mm hole in the fine series, 9 mm medium and 10 mm coarse; an M6 takes 6.4, 6.6 or 7 mm, and an M12 13, 13.5 or 14.5 mm. The medium M8 hole leaves 1 mm of play, 0.5 mm on each side.',
      method: [
        'Hole diameters from the ISO 273 table for the fine, medium and coarse series (identical to IS 1821:1987); ISO gives tolerance classes H12, H13 and H14 for information.',
        'Play = hole diameter - nominal thread diameter.',
      ],
      limits: [
        'General purpose holes; fitted bolts, countersunk screws and special joints need their own hole sizes.',
      ],
      examples: [
        { id: 'm8', title: 'M8, medium', input: { size: '8', fit: 'medium' } },
        { id: 'm3', title: 'M3, fine', input: { size: '3', fit: 'fine' } },
        { id: 'm20', title: 'M20, coarse', input: { size: '20', fit: 'coarse' } },
      ],
      related: ['thread-pitch-calculator', 'countersink-depth-calculator', 'carbon-equivalent-calculator'],
    },
    // ---- 13. Container loading -----------------------------------------------------------------------------
    {
      ...common, id: 'QS013', slug: 'container-loading-calculator', fn: 'ksContainer', sources: [],
      name: 'Container Loading Calculator', line: 'How many boxes fit in a shipping container',
      title: 'Container Loading Calculator: Boxes per Container | LIVDAR',
      description: 'Work out how many boxes of one size fit in a shipping container or truck from its inside size and payload, the best orientation and whether space or weight limits it.',
      h1: 'Container loading calculator',
      intro: 'Enter the inside length, width and height and the maximum payload from the carrier or the container data plate, then your box size and weight. Keep boxes upright if they must not be turned.',
      terms: { space: 'Space', weight: 'Weight', yes: 'Yes', no: 'No' },
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'm', options: opts([['m', 'metres and kilograms'], ['ft', 'feet and kilograms']]), presets: { m: { cl: 5.9, cw: 2.35, ch: 2.39, bl: 0.6, bw: 0.4, bh: 0.4 }, ft: { cl: 19.35, cw: 7.7, ch: 7.84, bl: 2, bw: 1.5, bh: 1.5 } } }),
        f('cl', 'number', { label: 'Inside length', default: 5.9, min: 0.1, max: 65, step: 0.001, hint: 'From your carrier: a 20 ft dry container is about 5.9 m long inside. Up to 20 m or 65 ft.', crossCheck: true }),
        f('cw', 'number', { label: 'Inside width', default: 2.35, min: 0.1, max: 65, step: 0.001, crossCheck: true, hint: 'Up to 20 m or 65 ft.' }),
        f('ch', 'number', { label: 'Inside height', default: 2.39, min: 0.1, max: 65, step: 0.001, crossCheck: true, hint: 'Up to 20 m or 65 ft.' }),
        f('payload', 'number', { label: 'Maximum payload', suffix: 'kg', default: 20000, min: 1, max: 100000 }),
        f('bl', 'number', { label: 'Box length', default: 0.6, min: 0.01, max: 65, step: 0.001, crossCheck: true, hint: 'Up to 20 m or 65 ft.' }),
        f('bw', 'number', { label: 'Box width', default: 0.4, min: 0.01, max: 65, step: 0.001, crossCheck: true, hint: 'Up to 20 m or 65 ft.' }),
        f('bh', 'number', { label: 'Box height', default: 0.4, min: 0.01, max: 65, step: 0.001, crossCheck: true, hint: 'Up to 20 m or 65 ft.' }),
        f('boxWeight', 'number', { label: 'Weight of one box', suffix: 'kg', default: 15, min: 0, max: 100000 }),
        f('upright', 'select', { label: 'Keep boxes upright', default: 'yes', options: opts([['yes', 'Yes, this side up'], ['no', 'No, any orientation']]) }),
      ],
      output: {
        headline: int('boxes', 'Boxes that fit'),
        stats: [term('limit', 'Limited by'), int('bySpace', 'Boxes by space'), int('byWeight', 'Boxes by weight'), int('perLayer', 'Boxes per layer'), int('layers', 'Layers'), int('along', 'Along the length'), int('across', 'Across the width'), q('weight', 'Cargo weight'), q('fill', 'Space used')],
      },
      answer: 'Boxes = (inside length / box length) x (width / box width) x (height / box height), each rounded down, for the best orientation. Boxes of 0.6 x 0.4 x 0.4 m in a container 5.9 x 2.35 x 2.39 m inside fit 9 x 5 x 5 = 225, using 65% of the space; at 15 kg each that is 3,375 kg, well under a 20,000 kg payload.',
      method: [
        'For each allowed orientation, boxes = floor(L / a) x floor(W / b) x floor(H / c); the best orientation wins. Upright boxes may only turn on the floor.',
        'Boxes by weight = floor(payload / box weight); the smaller count is the answer.',
      ],
      limits: [
        'One orientation for all boxes in a simple grid: mixing orientations or a load planning tool can fit more.',
        'Door openings, pallets, dunnage and axle weight limits on the road are not included.',
      ],
      examples: [
        { id: 'twenty', title: '20 ft container, 60 x 40 x 40 cm boxes', input: { unit: 'm', cl: 5.9, cw: 2.35, ch: 2.39, payload: 20000, bl: 0.6, bw: 0.4, bh: 0.4, boxWeight: 15, upright: 'yes' } },
        { id: 'heavy', title: 'Heavy boxes limited by weight', input: { unit: 'm', cl: 5.9, cw: 2.35, ch: 2.39, payload: 20000, bl: 0.5, bw: 0.5, bh: 0.5, boxWeight: 150, upright: 'no' } },
      ],
      related: ['moving-volume-calculator', 'cubic-meter-calculator', 'baggage-size-calculator'],
    },
  ];
}

export const ART = {
  'speed-of-light-calculator': ['light crossing space', 'a clay Sun and Earth with a beam of light between them and a stopwatch'],
  'antipode-calculator': ['the opposite side of the Earth', 'a clay globe with a pin on each side joined by a dotted line through the centre'],
  'cell-doubling-time-calculator': ['cells dividing in a culture', 'a clay petri dish with round cells splitting in two beside a small clock'],
  'countersink-depth-calculator': ['cutting a countersink', 'a clay drill with a cone shaped countersink bit over a wooden board with a flush screw'],
  'natural-gas-converter': ['natural gas units', 'a clay gas meter with dials beside a blue gas flame on a stove'],
  'psi-to-gpm-calculator': ['water flow from a hydrant', 'a clay fire hydrant with a strong jet of water and a pressure gauge'],
  'vapor-pressure-of-water-calculator': ['water vapour pressure', 'a clay closed flask of water with vapour above it and a pressure gauge on top'],
  'capacitor-energy-calculator': ['energy stored in a capacitor', 'clay electrolytic capacitors on a circuit board with a small lightning bolt'],
  'diamond-carat-calculator': ['measuring a diamond', 'a clay round brilliant diamond held in tweezers beside a gauge measuring its width'],
  'mesh-to-micron-converter': ['sieve mesh sizes', 'a clay stack of round test sieves with finer mesh lower down and sand grains'],
  'carbon-equivalent-calculator': ['welding steel', 'a clay welding torch joining two steel plates with sparks and a chemistry sheet'],
  'clearance-hole-calculator': ['a bolt through a clearance hole', 'a clay steel plate with drilled holes and a hex bolt passing through one'],
  'container-loading-calculator': ['loading a shipping container', 'a clay open shipping container packed with neat rows of cardboard boxes'],
};
