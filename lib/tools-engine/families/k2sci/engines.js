// Family k2sci: engine functions (owned by its builder).
//
// Science and engineering conversions and formulas: light travel time,
// antipodes, cell doubling time, countersink depth, natural gas units, flow
// from pressure through an outlet, the vapour pressure of water (IAPWS-IF97),
// capacitor energy, diamond carat weight from size, sieve mesh to micron,
// welding carbon equivalent, metric clearance holes (ISO 273) and boxes in a
// shipping container, and the world maps of the antipode and of the flight
// distance tool's route (./world-map.js, the one importer of the land
// outline). Pure functions; every input is checked here. Constants are SI
// definitions or cited standards; anything that varies (heating value,
// container size, discharge coefficient) is the reader's input.

import { EngineInputError } from '../../core.js';
import { distanceKm } from '../../../atlas/geo.js';
import { placeDistance } from '../../engines/geo.js';
import { worldMap, mapDot, mapLabel, greatCircle, mapLines } from './world-map.js';

const err = (code, field) => new EngineInputError(code, field);
const need = (v, field, { min = -Infinity, max = Infinity, exclusiveMin, int = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw err('required', field);
  if (int && !Number.isInteger(v)) throw err('not_an_integer', field);
  if (exclusiveMin !== undefined ? v <= exclusiveMin : v < min) throw err('below_min', field);
  if (v > max) throw err('above_max', field);
  return v;
};
const pick = (v, options, field) => {
  if (!options.includes(v)) throw err('invalid_option', field);
  return v;
};
const qty = (n, u) => (u ? { n: Object.is(n, -0) ? 0 : n, u } : { n: Object.is(n, -0) ? 0 : n });

// ---- 1. Speed of light --------------------------------------------------------------

// SI: c = 299,792,458 m/s exactly. IAU 2012: au = 149,597,870,700 m. IAU: light
// year = c x 365.25 days.
export const K2S_C = 299792458;
export const K2S_AU = 149597870700;
export const K2S_LY = K2S_C * 365.25 * 86400;
const DIST = { m: 1, km: 1000, mi: 1609.344, au: K2S_AU, ly: K2S_LY };
const TIME = { ms: 0.001, s: 1, min: 60, h: 3600, d: 86400, yr: 365.25 * 86400 };

const bestTime = (s) => {
  if (s < 1e-3) return qty(s * 1e6, 'µs');
  if (s < 1) return qty(s * 1000, 'ms');
  if (s < 120) return qty(s, 's');
  if (s < 7200) return qty(s / 60, 'min');
  if (s < 2 * 86400) return qty(s / 3600, 'h');
  if (s < 730 * 86400) return qty(s / 86400, 'd');
  return qty(s / TIME.yr, 'yr');
};
const bestDist = (m) => {
  if (m < 1000) return qty(m, 'm');
  if (m < 0.01 * K2S_AU) return qty(m / 1000, 'km');
  if (m < 0.1 * K2S_LY) return qty(m / K2S_AU, 'au');
  return qty(m / K2S_LY, 'ly');
};

export function ksLight({ mode = 'time', distance, dUnit = 'km', time, tUnit = 's', n = 1 }) {
  pick(mode, ['time', 'distance'], 'mode');
  need(n, 'n', { min: 1, max: 5 });
  const v = K2S_C / n;
  let metres; let seconds;
  if (mode === 'time') {
    pick(dUnit, Object.keys(DIST), 'dUnit');
    need(distance, 'distance', { exclusiveMin: 0, max: 1e12 });
    metres = distance * DIST[dUnit];
    seconds = metres / v;
  } else {
    pick(tUnit, Object.keys(TIME), 'tUnit');
    need(time, 'time', { exclusiveMin: 0, max: 1e12 });
    seconds = time * TIME[tUnit];
    metres = seconds * v;
  }
  return {
    values: {
      headline: mode === 'time' ? bestTime(seconds) : bestDist(metres),
      seconds: qty(seconds, 's'), km: qty(metres / 1000, 'km'), miles: qty(metres / 1609.344, 'mi'),
      au: qty(metres / K2S_AU, 'au'), lightYears: qty(metres / K2S_LY, 'ly'),
      speed: qty(v / 1000, 'km/s'), fraction: qty((1 / n) * 100, '%'), roundTrip: bestTime(2 * seconds),
    },
    assumptions: ['Light travels at c = 299,792,458 m/s in a vacuum and at c / n in a medium of refractive index n.'],
  };
}

// ---- 2. Antipode ------------------------------------------------------------------------

// IUGG mean Earth radius R1 = 6,371.0088 km: half a great circle is π R1.
export const K2S_R1 = 6371.0088;
const dms = (deg, pos, neg) => {
  const h = deg < 0 ? neg : pos;
  let a = Math.abs(deg);
  let d = Math.floor(a); let mm = Math.floor((a - d) * 60); let s = Math.round(((a - d) * 60 - mm) * 60 * 10) / 10;
  if (s >= 60) { s = 0; mm += 1; }
  if (mm >= 60) { mm = 0; d += 1; }
  return `${d}° ${mm}′ ${s}″ ${h}`;
};

// The listed city closest to a point: every city of the place index (GeoNames,
// 150,000 people or more), great circle distance on the same sphere
// (lib/atlas/geo.js, R = 6,371.0088 km). It says where the nearest listed city
// is, not whether the point is on land or at sea.
export function k2sNearestCity(point, cities) {
  let best = null;
  for (const c of cities) {
    const km = distanceKm(point, c);
    if (!best || km < best.km) best = { name: c.name, country: c.country, lat: c.lat, lon: c.lon, km };
  }
  return best;
}

export function ksAntipode({ lat, lon, from = 'coords', place }, ctx) {
  pick(from, ['coords', 'place'], 'from');
  // A city or airport from the place picker gives its own coordinates.
  if (from === 'place') {
    if (!place || !Number.isFinite(place.lat) || !Number.isFinite(place.lon)) throw err('invalid_place', 'place');
    ({ lat, lon } = place);
  }
  need(lat, from === 'place' ? 'place' : 'lat', { min: -90, max: 90 });
  need(lon, from === 'place' ? 'place' : 'lon', { min: -180, max: 180 });
  const alat = -lat;
  let alon = lon > 0 ? lon - 180 : lon + 180;
  if (Math.abs(lat) === 90) alon = 0;
  const tidy = (x) => Math.round(x * 1e9) / 1e9;
  const near = ctx?.places?.cities?.length ? k2sNearestCity({ lat: alat, lon: alon }, ctx.places.cities) : null;
  return {
    values: {
      latitude: qty(tidy(alat), '°'), longitude: qty(tidy(alon), '°'),
      latDms: dms(alat, 'N', 'S'), lonDms: dms(alon, 'E', 'W'),
      distance: qty(Math.PI * K2S_R1, 'km'), distanceMi: qty((Math.PI * K2S_R1) / 1.609344, 'mi'),
      nearest: near, nearestCity: near ? `${near.name} (${near.country}), ${Math.round(near.km)} km` : null,
      figure: k2sAntipodeMap(lat, lon, alat, alon, from === 'place' ? place.iata || place.name : null),
    },
    assumptions: ['The antipode is the point straight through the centre of the Earth: latitude changes sign and longitude moves by 180°. Distance on a sphere of the IUGG mean radius.'],
  };
}

// The place and its antipode on the world map (output.figure, ./world-map.js):
// the place as an ink dot with its name, or "Your point" for coordinates typed
// in, and the antipode as a green dot. The text alternative gives both points
// in degrees, minutes and seconds, as the result shows the antipode.
function k2sAntipodeMap(lat, lon, alat, alon, name) {
  const start = name ? { name } : { word: 'point' };
  return worldMap({
    dots: [mapDot(lon, lat, 'solid'), mapDot(alon, alat, 'solidAccent')],
    labels: [mapLabel(lon, lat, start), mapLabel(alon, alat, { word: 'antipode', style: 'accent' })],
    aria: [
      { ...start, value: `${dms(lat, 'N', 'S')} ${dms(lon, 'E', 'W')}`, format: 'text' },
      { word: 'antipode', value: `${dms(alat, 'N', 'S')} ${dms(alon, 'E', 'W')}`, format: 'text' },
    ],
  });
}

// ---- 3. Cell doubling time --------------------------------------------------------------

export function ksDoubling({ n0, n, time, tUnit = 'h' }) {
  need(n0, 'n0', { exclusiveMin: 0, max: 1e15 });
  need(n, 'n', { exclusiveMin: 0, max: 1e15 });
  if (n <= n0) throw err('below_min', 'n');
  need(time, 'time', { exclusiveMin: 0, max: 1e6 });
  pick(tUnit, ['min', 'h', 'd'], 'tUnit');
  const lnRatio = Math.log(n / n0);
  const td = (time * Math.LN2) / lnRatio;
  const gens = Math.log2(n / n0);
  const r = lnRatio / time;
  // Growth per time unit; beyond about e^709 per unit it is too large to show.
  const pct = Math.expm1(r) * 100;
  return {
    values: {
      doubling: qty(td, tUnit), generations: qty(gens), rate: qty(r, `1/${tUnit}`),
      ratePct: Number.isFinite(pct) ? qty(pct, '%') : null, fold: qty(n / n0), perDay: qty(tUnit === 'd' ? 1 / td : (tUnit === 'h' ? 24 : 1440) / td),
    },
    assumptions: ['Steady exponential growth between the two counts (log phase); a lag phase or a culture near confluence makes the real doubling time longer.'],
  };
}

// ---- 4. Countersink depth -----------------------------------------------------------------

export function ksCountersink({ unit = 'mm', angle, diameter, hole }) {
  pick(unit, ['mm', 'in'], 'unit');
  need(angle, 'angle', { min: 30, max: 150 });
  const lim = { exclusiveMin: 0, max: unit === 'mm' ? 200 : 8 };
  need(diameter, 'diameter', lim);
  need(hole, 'hole', { min: 0, max: lim.max });
  if (hole >= diameter) throw err('above_max', 'hole');
  const t = Math.tan(((angle / 2) * Math.PI) / 180);
  const depth = (diameter - hole) / 2 / t;
  const tip = diameter / 2 / t;
  return {
    values: {
      depth: qty(depth, unit), fromTip: qty(tip, unit), other: unit === 'mm' ? qty(depth / 25.4, 'in') : qty(depth * 25.4, 'mm'),
      wall: qty(Math.hypot(depth, (diameter - hole) / 2), unit), halfAngle: qty(angle / 2, '°'),
    },
    assumptions: ['Depth measured from the surface down the axis to where the cone meets the hole wall; a pointed cone (no hole) is the depth from the tip.'],
  };
}

// ---- 5. Natural gas converter ---------------------------------------------------------------

// Btu (IT) = 1,055.05585262 J; therm = 100,000 Btu; ft³ = 0.028316846592 m³ (NIST SP 811).
export const K2S_BTU_J = 1055.05585262;
export const K2S_FT3_M3 = 0.028316846592;
const GAS_VOL = { m3: 1, ft3: K2S_FT3_M3, ccf: 100 * K2S_FT3_M3, mcf: 1000 * K2S_FT3_M3 };
const GAS_EN = { kwh: 3.6e6, therm: 1e5 * K2S_BTU_J, mj: 1e6, mmbtu: 1e6 * K2S_BTU_J };

export function ksNatGas({ value, from = 'ccf', hvUnit = 'btuft3', hv, correction = 1 }) {
  need(value, 'value', { min: 0, max: 1e12 });
  pick(from, [...Object.keys(GAS_VOL), ...Object.keys(GAS_EN)], 'from');
  pick(hvUnit, ['btuft3', 'mjm3'], 'hvUnit');
  need(hv, 'hv', hvUnit === 'btuft3' ? { min: 500, max: 2000 } : { min: 18, max: 75 });
  need(correction, 'correction', { min: 0.8, max: 1.2 });
  const jPerM3 = hvUnit === 'btuft3' ? (hv * K2S_BTU_J) / K2S_FT3_M3 : hv * 1e6;
  const perM3 = jPerM3 * correction; // energy in one metered m³
  const joules = GAS_VOL[from] ? value * GAS_VOL[from] * perM3 : value * GAS_EN[from];
  const m3 = joules / perM3;
  return {
    values: {
      kwh: qty(joules / 3.6e6, 'kWh'), therm: qty(joules / GAS_EN.therm, 'therm'), mj: qty(joules / 1e6, 'MJ'), mmbtu: qty(joules / GAS_EN.mmbtu, 'MMBtu'),
      m3: qty(m3, 'm³'), ft3: qty(m3 / K2S_FT3_M3, 'ft³'), ccf: qty(m3 / GAS_VOL.ccf, 'ccf'), mcf: qty(m3 / GAS_VOL.mcf, 'Mcf'),
      kwhPerM3: qty(perM3 / 3.6e6, 'kWh/m³'), btuPerFt3: qty((perM3 * K2S_FT3_M3) / K2S_BTU_J, 'Btu/ft³'),
    },
    assumptions: ['Energy = metered volume x heating value x correction factor. The heating value is your input: it changes with the gas supply; your bill or supplier states it.'],
  };
}

// ---- 6. PSI to GPM ------------------------------------------------------------------------

// NFPA 291: Q = 29.83 c d² √p (US gpm, inches, psi), the flow from an open
// outlet or nozzle with discharge coefficient c.
export const K2S_NFPA = 29.83;
export const K2S_PSI_KPA = 6.894757293168;

export function ksPsiGpm({ mode = 'flow', pUnit = 'psi', pressure, flow, dUnit = 'in', diameter, cd }) {
  pick(mode, ['flow', 'pressure'], 'mode');
  pick(pUnit, ['psi', 'bar', 'kpa'], 'pUnit');
  pick(dUnit, ['in', 'mm'], 'dUnit');
  need(diameter, 'diameter', { exclusiveMin: 0, max: dUnit === 'in' ? 24 : 600 });
  need(cd, 'cd', { min: 0.5, max: 1 });
  const dIn = dUnit === 'in' ? diameter : diameter / 25.4;
  const toPsi = { psi: 1, bar: 100 / K2S_PSI_KPA, kpa: 1 / K2S_PSI_KPA };
  let psi; let gpm;
  if (mode === 'flow') {
    need(pressure, 'pressure', { exclusiveMin: 0, max: pUnit === 'psi' ? 5000 : pUnit === 'bar' ? 350 : 35000 });
    psi = pressure * toPsi[pUnit];
    gpm = K2S_NFPA * cd * dIn ** 2 * Math.sqrt(psi);
  } else {
    need(flow, 'flow', { exclusiveMin: 0, max: 100000 });
    gpm = flow;
    psi = (gpm / (K2S_NFPA * cd * dIn ** 2)) ** 2;
  }
  const lpm = gpm * 3.785411784;
  return {
    values: {
      gpm: qty(gpm, 'gpm'), lpm: qty(lpm, 'L/min'), m3h: qty((lpm * 60) / 1000, 'm³/h'), psi: qty(psi, 'psi'), bar: qty((psi * K2S_PSI_KPA) / 100, 'bar'),
      velocity: qty((gpm * 0.13368055555555555) / 60 / (cd * Math.PI * (dIn / 12) ** 2 / 4), 'ft/s'),
    },
    assumptions: ['Free discharge of water to the air through an outlet of the given diameter; the pressure is the velocity (pitot) pressure in the stream. Pipe friction upstream is not included.'],
  };
}

// ---- 7. Vapour pressure of water (IAPWS-IF97 region 4) ------------------------------------

const IF97 = [0, 0.11670521452767e4, -0.72421316703206e6, -0.17073846940092e2, 0.12020824702470e5, -0.32325550322333e7,
  0.14915108613530e2, -0.48232657361591e4, 0.40511340542057e6, -0.23855557567849, 0.65017534844798e3];
export function k2sSaturationPressure(T) {
  const nn = IF97;
  const th = T + nn[9] / (T - nn[10]);
  const A = th * th + nn[1] * th + nn[2];
  const B = nn[3] * th * th + nn[4] * th + nn[5];
  const C = nn[6] * th * th + nn[7] * th + nn[8];
  return ((2 * C) / (-B + Math.sqrt(B * B - 4 * A * C))) ** 4; // MPa
}

export function ksVaporPressure({ tUnit = 'C', temp, rh = 100 }) {
  pick(tUnit, ['C', 'F', 'K'], 'tUnit');
  const T = tUnit === 'C' ? temp + 273.15 : tUnit === 'F' ? ((temp - 32) * 5) / 9 + 273.15 : temp;
  need(temp, 'temp', {});
  if (T < 273.15 - 1e-9) throw err('below_min', 'temp');
  if (T > 647.096) throw err('above_max', 'temp');
  need(rh, 'rh', { min: 0, max: 100 });
  const kpa = k2sSaturationPressure(T) * 1000;
  return {
    values: {
      kpa: qty(kpa, 'kPa'), hpa: qty(kpa * 10, 'hPa'), mmHg: qty(kpa / 0.133322387415, 'mmHg'), psi: qty(kpa / K2S_PSI_KPA, 'psi'),
      atm: qty(kpa / 101.325, 'atm'), bar: qty(kpa / 100, 'bar'), actual: qty((kpa * rh) / 100, 'kPa'), kelvin: qty(T, 'K'),
    },
    assumptions: ['Saturation pressure over liquid water from IAPWS-IF97 (273.15 K to 647.096 K, the critical point); the actual vapour pressure is that times the relative humidity.'],
  };
}

// ---- 8. Capacitor energy -----------------------------------------------------------------

const CAP = { F: 1, mF: 1e-3, uF: 1e-6, nF: 1e-9, pF: 1e-12 };
export function ksCapEnergy({ c, cUnit = 'uF', v, vMin = 0 }) {
  pick(cUnit, Object.keys(CAP), 'cUnit');
  need(c, 'c', { exclusiveMin: 0, max: 1e6 });
  need(v, 'v', { exclusiveMin: 0, max: 1e6 });
  need(vMin, 'vMin', { min: 0, max: 1e6 });
  if (vMin >= v) throw err('above_max', 'vMin');
  const C = c * CAP[cUnit];
  const e = 0.5 * C * v * v;
  const usable = 0.5 * C * (v * v - vMin * vMin);
  return {
    values: {
      energy: qty(e, 'J'), wh: qty(e / 3600, 'Wh'), mwh: qty((e / 3600) * 1000, 'mWh'), charge: qty(C * v, 'C'), mah: qty((C * v) / 3.6, 'mAh'),
      usable: qty(usable, 'J'), usablePct: qty((usable / e) * 100, '%'), farads: qty(C, 'F'),
    },
    assumptions: ['An ideal capacitor: E = ½ C V². The energy usable down to a minimum voltage is ½ C (V² - Vmin²).'],
  };
}

// ---- 9. Diamond carat ---------------------------------------------------------------------

// Trade estimate for a round brilliant: carats = diameter² x depth x 0.0061
// (mm). GIA reference weight for a round brilliant: diameter³ x 0.003592.
// A metric carat is 200 mg.
// Fancy shapes: the International Gem Society's formulas for faceted gems
// (How to Estimate Gem Weight in a Jewelry Setting, updated 26 April 2023):
// carats = length x width x depth x SG x factor, in mm, with the specific
// gravity of diamond, 3.515 (IGS gemstone encyclopedia). The rectangular
// cushion takes the average of length and width as its diameter, squared.
// Only the shapes whose formula the source states with length and width;
// ovals and square shapes are left out (see the tool's limits).
export const KS_DIAMOND_SG = 3.515;
export const KS_FANCY = {
  pear: { factor: 0.0018, avg: false },
  heart: { factor: 0.0021, avg: false },
  marquise: { factor: 0.0017, avg: false },
  triangle: { factor: 0.0018, avg: false },
  rectStep: { factor: 0.0025, avg: false },
  rectCutCorners: { factor: 0.0026, avg: false },
  rectCushion: { factor: 0.0022, avg: true },
};

export function ksDiamond({ mode = 'size', diameter, depth, carat, shape = 'round', length, width }) {
  pick(mode, ['size', 'carat'], 'mode');
  if (mode === 'size' && shape !== 'round') {
    pick(shape, Object.keys(KS_FANCY), 'shape');
    need(length, 'length', { min: 0.5, max: 50 });
    need(width, 'width', { min: 0.5, max: 50 });
    need(depth, 'depth', { min: 0.3, max: 40 });
    const { factor, avg } = KS_FANCY[shape];
    const area = avg ? ((length + width) / 2) ** 2 : length * width;
    const ct = area * depth * KS_DIAMOND_SG * factor;
    return {
      values: {
        carat: qty(ct, 'ct'), grams: qty(ct * 0.2, 'g'), reference: null, depthPct: null,
        diameter: null, points: Math.round(ct * 100), lw: qty(Math.max(length, width) / Math.min(length, width)),
      },
      assumptions: ['Fancy shape: the International Gem Society factor for a well proportioned stone with a medium to thin girdle, times the specific gravity of diamond. Wide wings or high shoulders can add up to 10%, a thick girdle or a bulging pavilion more.'],
    };
  }
  if (mode === 'size') {
    need(diameter, 'diameter', { min: 0.5, max: 50 });
    need(depth, 'depth', { min: 0.3, max: 40 });
    const ct = diameter ** 2 * depth * 0.0061;
    const ref = diameter ** 3 * 0.003592;
    return {
      values: {
        carat: qty(ct, 'ct'), grams: qty(ct * 0.2, 'g'), reference: qty(ref, 'ct'), depthPct: qty((depth / diameter) * 100, '%'),
        diameter: qty(diameter, 'mm'), points: Math.round(ct * 100), lw: null,
      },
      assumptions: ['Round brilliant cut only. The estimate assumes a medium girdle; a thick girdle or a deep pavilion adds weight that the size does not show.'],
    };
  }
  need(carat, 'carat', { min: 0.01, max: 100 });
  const d = (carat / 0.003592) ** (1 / 3);
  return {
    values: {
      carat: qty(carat, 'ct'), grams: qty(carat * 0.2, 'g'), reference: qty(carat, 'ct'), depthPct: null,
      diameter: qty(d, 'mm'), points: Math.round(carat * 100), lw: null,
    },
    assumptions: ['Diameter of a round brilliant with GIA reference proportions; stones cut deeper look smaller for their weight.'],
  };
}

// ---- 10. Mesh to micron (ASTM E11 / ISO 565 R 40/3 series) -------------------------------

export const K2S_SIEVES = [
  [4, 4750], [5, 4000], [6, 3350], [7, 2800], [8, 2360], [10, 2000], [12, 1700], [14, 1400], [16, 1180], [18, 1000],
  [20, 850], [25, 710], [30, 600], [35, 500], [40, 425], [45, 355], [50, 300], [60, 250], [70, 212], [80, 180],
  [100, 150], [120, 125], [140, 106], [170, 90], [200, 75], [230, 63], [270, 53], [325, 45], [400, 38], [450, 32],
  [500, 25], [635, 20],
];

export function ksMesh({ mode = 'mesh', mesh, micron }) {
  pick(mode, ['mesh', 'micron'], 'mode');
  let row;
  if (mode === 'mesh') {
    const m = Number(mesh);
    row = K2S_SIEVES.find(([n]) => n === m);
    if (!row) throw err('invalid_option', 'mesh');
  } else {
    need(micron, 'micron', { min: 1, max: 10000 });
    row = K2S_SIEVES.reduce((best, r) => (Math.abs(Math.log(r[1] / micron)) < Math.abs(Math.log(best[1] / micron)) ? r : best));
  }
  const i = K2S_SIEVES.indexOf(row);
  const finer = K2S_SIEVES[i + 1]; const coarser = K2S_SIEVES[i - 1];
  // Largest sieve that still stops a particle of the given size (opening smaller than the particle).
  const stops = mode === 'micron' ? K2S_SIEVES.find(([, um]) => um < micron) : null;
  return {
    values: {
      mesh: row[0], micron: qty(row[1], 'µm'), mm: qty(row[1] / 1000, 'mm'), inch: qty(row[1] / 25400, 'in'),
      coarser: coarser ? coarser[0] : null, coarserMicron: coarser ? qty(coarser[1], 'µm') : null,
      finer: finer ? finer[0] : null, finerMicron: finer ? qty(finer[1], 'µm') : null,
      stops: stops ? stops[0] : null,
      table: K2S_SIEVES.map(([n, um]) => ({ mesh: n, micron: um, mm: um / 1000 })),
    },
    assumptions: ['US standard sieve numbers with the nominal openings of ASTM E11; a mesh number is not the count of wires per inch for every cloth.'],
  };
}

// ---- 11. Carbon equivalent ----------------------------------------------------------------

export function ksCarbonEq({ c, mn, si = 0, cr = 0, mo = 0, v = 0, ni = 0, cu = 0, b = 0 }) {
  for (const [k, val, max] of [['c', c, 2], ['mn', mn, 20], ['si', si, 5], ['cr', cr, 30], ['mo', mo, 10], ['v', v, 5], ['ni', ni, 40], ['cu', cu, 10], ['b', b, 0.1]]) need(val, k, { min: 0, max });
  const ce = c + mn / 6 + (cr + mo + v) / 5 + (ni + cu) / 15;
  const pcm = c + si / 30 + (mn + cu + cr) / 20 + ni / 60 + mo / 15 + v / 10 + 5 * b;
  const cet = c + (mn + mo) / 10 + (cr + cu) / 20 + ni / 40;
  return {
    values: { ce: qty(ce, '%'), pcm: qty(pcm, '%'), cet: qty(cet, '%'), alloy: qty(ce - c, '%') },
    assumptions: ['Element contents in percent by weight from the mill certificate. These indexes compare hardenability; the preheat also depends on thickness, hydrogen and heat input.'],
  };
}

// ---- 12. Clearance hole (ISO 273) ---------------------------------------------------------

export const K2S_ISO273 = {
  1: [1.1, 1.2, 1.3], 1.2: [1.3, 1.4, 1.5], 1.4: [1.5, 1.6, 1.8], 1.6: [1.7, 1.8, 2], 1.8: [2, 2.1, 2.2], 2: [2.2, 2.4, 2.6],
  2.5: [2.7, 2.9, 3.1], 3: [3.2, 3.4, 3.6], 3.5: [3.7, 3.9, 4.2], 4: [4.3, 4.5, 4.8], 4.5: [4.8, 5, 5.3], 5: [5.3, 5.5, 5.8],
  6: [6.4, 6.6, 7], 7: [7.4, 7.6, 8], 8: [8.4, 9, 10], 10: [10.5, 11, 12], 12: [13, 13.5, 14.5], 14: [15, 15.5, 16.5],
  16: [17, 17.5, 18.5], 18: [19, 20, 21], 20: [21, 22, 24], 22: [23, 24, 26], 24: [25, 26, 28], 27: [28, 30, 32],
  30: [31, 33, 35], 33: [34, 36, 38], 36: [37, 39, 42], 39: [40, 42, 45],
};

export function ksClearance({ size, fit = 'medium' }) {
  const d = Number(size);
  const row = K2S_ISO273[d];
  if (!row) throw err('invalid_option', 'size');
  pick(fit, ['fine', 'medium', 'coarse'], 'fit');
  const [fine, medium, coarse] = row;
  const chosen = { fine, medium, coarse }[fit];
  return {
    values: {
      hole: qty(chosen, 'mm'), fine: qty(fine, 'mm'), medium: qty(medium, 'mm'), coarse: qty(coarse, 'mm'),
      inch: qty(chosen / 25.4, 'in'), play: qty(chosen - d, 'mm'), perSide: qty((chosen - d) / 2, 'mm'),
    },
    assumptions: ['ISO 273 clearance holes for general purpose bolts and screws; holes for special uses follow the design.'],
  };
}

// ---- 13. Container loading ----------------------------------------------------------------

export function ksContainer({ unit = 'm', cl, cw, ch, payload, bl, bw, bh, boxWeight, upright = 'yes' }) {
  pick(unit, ['m', 'ft'], 'unit');
  pick(upright, ['yes', 'no'], 'upright');
  const lim = { exclusiveMin: 0, max: unit === 'm' ? 20 : 65 };
  need(cl, 'cl', lim); need(cw, 'cw', lim); need(ch, 'ch', lim);
  need(bl, 'bl', lim); need(bw, 'bw', lim); need(bh, 'bh', lim);
  need(payload, 'payload', { exclusiveMin: 0, max: 100000 });
  need(boxWeight, 'boxWeight', { min: 0, max: 100000 });
  const f = (a, b) => Math.floor(a / b + 1e-9);
  const dims = [bl, bw, bh];
  const orders = upright === 'yes' ? [[0, 1, 2], [1, 0, 2]] : [[0, 1, 2], [1, 0, 2], [0, 2, 1], [2, 0, 1], [1, 2, 0], [2, 1, 0]];
  let best = { n: 0, a: 0, b: 0, c: 0 };
  for (const [i, j, k] of orders) {
    const a = f(cl, dims[i]); const b = f(cw, dims[j]); const c = f(ch, dims[k]);
    if (a * b * c > best.n) best = { n: a * b * c, a, b, c };
  }
  const byWeight = boxWeight > 0 ? Math.floor(payload / boxWeight + 1e-9) : Infinity;
  const boxes = Math.min(best.n, byWeight);
  const vBox = bl * bw * bh; const vCont = cl * cw * ch;
  const u3 = unit === 'm' ? 'm³' : 'ft³';
  return {
    values: {
      boxes, bySpace: best.n, byWeight: Number.isFinite(byWeight) ? byWeight : null, perLayer: best.a * best.b, layers: best.c,
      along: best.a, across: best.b, limit: boxes < best.n ? 'weight' : 'space',
      weight: qty(boxes * boxWeight, 'kg'), fill: qty(((boxes * vBox) / vCont) * 100, '%'), boxVolume: qty(boxes * vBox, u3), space: qty(vCont, u3),
    },
    assumptions: ['Every box placed the same way in a simple grid; mixed orientations can sometimes fit a few more. Door clearance, pallets and dunnage are not deducted.'],
  };
}

// ---- The flight route on a world map -------------------------------------------

// The engine of the flight distance calculator (lib/tools-engine/tools.js): the
// distances, bearing and air time of placeDistance (engines/geo.js), unchanged,
// and the great circle route drawn on the world map. It sits in this family,
// next to the land of the map, so that the land loads only on the pages that
// draw a world map.
export function ksRouteMap(input, ctx) {
  const r = placeDistance(input, ctx);
  return { ...r, values: { ...r.values, figure: k2sRouteMap(input.origin, input.destination, r.values.km) } };
}

// The route (output.figure): both places as ink dots named by their airport
// code (or their name), and the great circle between them sampled every degree
// of arc (./world-map.js), cut where it crosses the 180th meridian, with a note
// on why it looks curved. One place twice is one dot; a place and its exact
// antipode have no single route, so no line and no note.
function k2sRouteMap(a, b, km) {
  const name = (p) => p.iata || p.name;
  const same = distanceKm(a, b) < 1;
  const ends = same ? [a] : [a, b];
  const path = same ? null : greatCircle(a, b);
  return worldMap({
    lines: path ? mapLines(path) : [],
    dots: ends.map((p) => mapDot(p.lon, p.lat, 'solid')),
    labels: ends.map((p) => mapLabel(p.lon, p.lat, { name: name(p), style: 'strong' })),
    aria: [
      { word: 'from', value: name(a), format: 'text' },
      { word: 'to', value: name(b), format: 'text' },
      { word: 'distance', value: km, format: 'km' },
    ],
    note: path ? 'curved' : undefined,
  });
}

export const ENGINES = {
  EVERYDAY: {
    ksLight, ksAntipode, ksDoubling, ksCountersink, ksNatGas, ksPsiGpm, ksVaporPressure, ksCapEnergy, ksDiamond, ksMesh,
    ksCarbonEq, ksClearance, ksContainer,
  },
  GEO: { ksRouteMap },
};
