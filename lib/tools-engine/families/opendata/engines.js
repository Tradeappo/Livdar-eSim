// Family opendata: engine functions (owned by its builder).
//
// Tools that read a dated snapshot of an official open data set, captured on
// 19 December 2026 (see data.js). The snapshot is not imported here: this file
// is in the shared engine chunk of every tool page, so each tool definition
// carries the part of its snapshot it needs (tool.snapshot) and the run.js
// transform 'snapshot' hands it to the engine as input.snapshot. Only the page
// of the tool downloads its data, and nothing is fetched at runtime.
// Pure functions; every input is checked here.

import { EngineInputError, round } from '../../core.js';
import { money } from '../../format.js';
import { solarDayAt, hourAngle } from '../../engines/sun.js';
import { distanceKm } from '../../../atlas/geo.js';
import { decodeStations, decodeZips } from './frost-codec.js';

const err = (code, field) => new EngineInputError(code, field);
// Lookup tables built once per snapshot object.
const cache = new WeakMap();
const memo = (snap, build) => {
  if (!snap || typeof snap !== 'object') throw new Error('opendata: the tool carries no snapshot');
  if (!cache.has(snap)) cache.set(snap, build(snap));
  return cache.get(snap);
};
const need = (v, field, { min = -Infinity, max = Infinity } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw err('required', field);
  if (v < min) throw err('below_min', field);
  if (v > max) throw err('above_max', field);
  return v;
};
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const isoDate = (v, field) => {
  if (typeof v !== 'string' || !DATE_RE.test(v) || Number.isNaN(Date.parse(`${v}T00:00:00Z`))) throw err('invalid_date', field);
  return v;
};
const DAY = 86400000;
const dayOf = (iso) => Date.parse(`${iso}T00:00:00Z`) / DAY;
const MONTH_KEYS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
export const OD_MONTHS = MONTH_KEYS;
const monthIndex = (key, field) => {
  const i = MONTH_KEYS.indexOf(key);
  if (i < 0) throw err('invalid_option', field);
  return i;
};
const cToF = (c) => round(c * 9 / 5 + 32, 1);

// ---- 1. Selic monetary correction (BCB SGS 4390) -----------------------------------------------

export const OD_MONEY_MAX = 1e12;

// Months from the month of `start` to the month of `end`, both included.
// snapshot: { asOf, first, last, months: [['YYYY-MM', rate], ...] }
export function odSelic({ amount, start, end, snapshot: SELIC }) {
  const byMonth = memo(SELIC, (s) => new Map(s.months));
  need(amount, 'amount', { min: 0, max: OD_MONEY_MAX });
  const a = isoDate(start, 'start').slice(0, 7);
  const b = isoDate(end, 'end').slice(0, 7);
  if (a < SELIC.first) throw err('below_min', 'start');
  if (a > SELIC.last) throw err('above_max', 'start');
  if (b > SELIC.last) throw err('above_max', 'end');
  if (b < a) throw err('end_before_start', 'end');
  let factor = 1;
  let months = 0;
  const years = new Map();
  for (const [ym, rate] of SELIC.months) {
    if (ym < a || ym > b) continue;
    factor *= 1 + rate / 100;
    months += 1;
    const y = ym.slice(0, 4);
    const row = years.get(y) || { year: y, months: 0, f: 1 };
    row.months += 1;
    row.f *= 1 + rate / 100;
    years.set(y, row);
  }
  const corrected = amount * factor;
  return {
    values: {
      corrected: round(corrected, 2),
      correction: round(corrected - amount, 2),
      accumulatedPct: round((factor - 1) * 100, 4),
      factor: round(factor, 6),
      months,
      firstRate: byMonth.get(a),
      lastRate: byMonth.get(b),
      dataLast: 'dataLast',
      rows: [...years.values()].map((r) => ({ year: r.year, months: r.months, pct: round((r.f - 1) * 100, 2) })),
    },
    assumptions: [`Selic accumulated in each month, BCB SGS series 4390, from ${a} to ${b} (${months} ${months === 1 ? 'month' : 'months'}), compounded month by month. Snapshot of ${SELIC.asOf}; the last month included is ${SELIC.last}.`],
  };
}

// ---- 2. Sea temperature by month (NOAA OISST v2.1, 1991-2020) -----------------------------------

// snapshot: { asOf, cities: [{ id, cell: { lat, lon, km }, c: [12 means] }] }
export function odSeaTemperature({ city, month, snapshot: SST }) {
  const c = memo(SST, (s) => new Map(s.cities.map((x) => [x.id, x]))).get(city);
  if (!c) throw err('invalid_option', 'city');
  const m = monthIndex(month, 'month');
  const temps = c.c;
  let warm = 0, cold = 0;
  temps.forEach((t, i) => { if (t > temps[warm]) warm = i; if (t < temps[cold]) cold = i; });
  return {
    values: {
      c: { n: temps[m], u: '°C' },
      f: { n: cToF(temps[m]), u: '°F' },
      warmestMonth: MONTH_KEYS[warm], warmest: { n: temps[warm], u: '°C' },
      coldestMonth: MONTH_KEYS[cold], coldest: { n: temps[cold], u: '°C' },
      range: { n: round(temps[warm] - temps[cold], 1), u: '°C' },
      cellKm: c.cell.km,
      cell: `${c.cell.lat.toFixed(3)}, ${c.cell.lon.toFixed(3)}`,
      period: 'period',
      rows: temps.map((t, i) => ({ month: MONTH_KEYS[i], c: { n: t, u: '°C' }, f: { n: cToF(t), u: '°F' } })),
    },
    assumptions: [`1991-2020 average of the NOAA OISST v2.1 ocean cell centred at ${c.cell.lat.toFixed(3)}, ${c.cell.lon.toFixed(3)}, ${c.cell.km} km from the city centre. Snapshot of ${SST.asOf}; not today's water.`],
  };
}

// ---- 3. Frost dates, US stations (NOAA NCEI 1991-2020 normals) ----------------------------------

const PROBS = ['10', '50', '90'];
// NCEI gives a freeze date as the chance of a freeze beyond it (the 10% spring
// date is the latest), but the growing season length as the chance of a longer
// season (its 10% length is the longest). At 10% risk the dates are the late
// spring and early fall ones, so the season to count on is the 90% length.
const SEASON_AT_RISK = { 10: '90', 50: '50', 90: '10' };

// A normal date (MM-DD) placed in the planting year: a last spring freeze
// later than August belongs to the previous winter, a first fall freeze
// before July to the next one.
export function odFreezeDate(mmdd, year, season) {
  const m = Number(mmdd.slice(0, 2));
  const y = season === 'spring' ? (m >= 8 ? year - 1 : year) : (m <= 6 ? year + 1 : year);
  return `${y}-${mmdd}`;
}

// ZIP code search: the nearest station with complete data to the internal
// point of the ZIP Code Tabulation Area (US Census Bureau, 2026 Gazetteer),
// among the listed stations and those packed in snapshot.packed
// (frost-data.js), up to OD_ZIP_MAX_KM away; past OD_ZIP_FAR_KM a warning.
export const OD_ZIP_MAX_KM = 100;
export const OD_ZIP_FAR_KM = 50;
const ZIP_RE = /^(\d{5})(?:[- ]?\d{4})?$/;
const frostNetwork = (FREEZE) => memo(FREEZE.packed, (p) => ({ stations: [...FREEZE.stations, ...decodeStations(p.stations)], zips: decodeZips(p.zips) }));

// zip: text -> { zip, at: { lat, lon }, near: [{ station, km }, { station, km }] }.
export function odNearestStations(FREEZE, zip) {
  const m = ZIP_RE.exec(String(zip ?? '').trim());
  if (!m) throw err('zip_format', 'zip');
  const { stations, zips } = frostNetwork(FREEZE);
  const code = Number(m[1]);
  let lo = 0, hi = zips.codes.length - 1, i = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (zips.codes[mid] === code) { i = mid; break; }
    if (zips.codes[mid] < code) lo = mid + 1; else hi = mid - 1;
  }
  if (i < 0) throw err('zip_unknown', 'zip');
  const at = { lat: zips.lat[i] / zips.perDegree, lon: zips.lon[i] / zips.perDegree };
  let a = null, b = null;
  for (const station of stations) {
    const km = distanceKm(at, station);
    if (!a || km < a.km) { b = a; a = { station, km }; } else if (!b || km < b.km) b = { station, km };
  }
  if (a.km > OD_ZIP_MAX_KM) throw err('zip_far', 'zip');
  return { zip: m[1], at, near: [a, b] };
}

// snapshot: { asOf, stations: [{ id, station, lat, lon, elevationM, t32, t28 }], packed }
// find: 'station' (the list) or 'zip' (the nearest station to a ZIP code).
export function odFrostDates({ find = 'station', station, zip, threshold, risk, year, snapshot: FREEZE }) {
  if (!['station', 'zip'].includes(find)) throw err('invalid_option', 'find');
  const listed = memo(FREEZE, (x) => new Map(x.stations.map((y) => [y.id, y])));
  const found = find === 'zip' ? odNearestStations(FREEZE, zip) : null;
  const s = found ? found.near[0].station : listed.get(station);
  if (!s) throw err('invalid_option', 'station');
  if (!['32', '28'].includes(threshold)) throw err('invalid_option', 'threshold');
  if (!PROBS.includes(risk)) throw err('invalid_option', 'risk');
  need(year, 'year', { min: 2026, max: 2100 });
  const t = s[`t${threshold}`];
  const spring = odFreezeDate(t.lastSpring[risk], year, 'spring');
  const fall = odFreezeDate(t.firstFall[risk], year, 'fall');
  const values = {
    lastSpring: spring,
    firstFall: fall,
    frostFreeDays: dayOf(fall) - dayOf(spring) - 1,
    seasonDays: t.seasonDays[SEASON_AT_RISK[risk]],
    station: s.station,
    elevation: Math.round(s.elevationM),
    // Shown for a ZIP code search only (a null stat is not shown).
    distanceKm: found ? round(found.near[0].km, 1) : null,
    distanceMi: found ? round(found.near[0].km / 1.609344, 1) : null,
    rows: PROBS.map((p) => ({
      risk: `p${p}`,
      lastSpring: odFreezeDate(t.lastSpring[p], year, 'spring'),
      firstFall: odFreezeDate(t.firstFall[p], year, 'fall'),
      seasonDays: t.seasonDays[SEASON_AT_RISK[p]],
    })),
  };
  const normal = (asOf) => `NOAA NCEI 1991-2020 normals for station ${s.id} (${s.station}), ${threshold}F, placed in ${year}. Snapshot of ${asOf}; a climate normal, not a forecast.`;
  if (!found) return { values, assumptions: [normal(FREEZE.asOf)] };
  const [a, b] = found.near;
  return {
    values,
    warnings: a.km > OD_ZIP_FAR_KM ? ['station_far'] : [],
    assumptions: [
      `ZIP code ${found.zip}: internal point of its Census ZIP Code Tabulation Area (2026 Gazetteer), rounded to 0.1 degree: ${found.at.lat.toFixed(1)}, ${found.at.lon.toFixed(1)}.`,
      `Nearest NOAA station with complete freeze data: ${s.station} (${s.id}), ${Math.round(a.km)} km; next nearest: ${b.station.station} (${b.station.id}), ${Math.round(b.km)} km.`,
      normal(listed.has(s.id) ? FREEZE.asOf : FREEZE.packed.asOf),
    ],
  };
}

// ---- 4. School holidays by country (OpenHolidays) ----------------------------------------------

export const odRegionField = (iso) => `region${iso}`;

// snapshot: { asOf, windows, countries: { ISO: { name, regions, periods } } }
export function odSchoolHolidays(input) {
  const SCHOOL = memo(input.snapshot, (x) => x);
  const iso = input.country;
  // A country whose dates are set locally (the United Kingdom): no dates,
  // who sets them and the official lookup of each nation instead.
  const local = SCHOOL.setLocally && Object.hasOwn(SCHOOL.setLocally, iso) ? SCHOOL.setLocally[iso] : null;
  if (local) {
    return {
      values: { periods: null, calendarDays: null, firstStart: null, lastEnd: null, longestName: null, longestDays: null, status: null, setLocallyNote: 'local', rows: [], setLocally: local.nations },
      assumptions: [`${local.name}: school holiday dates are set locally, not nationally, so no dates are shown. Use the official lookup of the nation, then check the school.`],
    };
  }
  const c = Object.hasOwn(SCHOOL.countries, iso) ? SCHOOL.countries[iso] : null;
  if (!c) throw err('invalid_option', 'country');
  const w = SCHOOL.windows.find((x) => x.id === input.window);
  if (!w) throw err('invalid_option', 'window');
  const field = odRegionField(iso);
  const region = c.regions.length ? (input[field] ?? 'all') : 'all';
  if (region !== 'all' && !c.regions.some(([code]) => code === region)) throw err('invalid_option', field);
  const names = new Map(c.regions);
  const list = c.periods[w.id] || [];
  const rows = [];
  const days = new Set();
  for (const p of list) {
    let where;
    if (!p.r) where = 'Whole country';
    else if (region === 'all') {
      const whole = p.r.map((x) => names.get(x));
      const part = (p.p || []).map((x) => `parts of ${names.get(x)}`);
      where = [...whole, ...part].join(', ');
    } else if (p.r.includes(region)) where = names.get(region);
    else if ((p.p || []).includes(region)) where = `Parts of ${names.get(region)}`;
    else continue;
    if (p.g) where += ` (${p.g})`;
    const n = dayOf(p.e) - dayOf(p.s) + 1;
    for (let d = dayOf(p.s); d <= dayOf(p.e); d += 1) days.add(d);
    rows.push({ name: p.n, from: p.s, to: p.e, days: n, where });
  }
  const longest = rows.reduce((a, r) => (!a || r.days > a.days ? r : a), null);
  return {
    values: {
      periods: rows.length,
      calendarDays: days.size,
      firstStart: rows.length ? rows[0].from : null,
      lastEnd: rows.length ? rows.reduce((a, r) => (r.to > a ? r.to : a), rows[0].to) : null,
      longestName: longest ? longest.name : null,
      longestDays: longest ? longest.days : null,
      status: rows.length ? 'published' : 'none',
      rows,
      setLocally: [],
    },
    assumptions: [`OpenHolidays school holidays for ${c.name}${region === 'all' ? '' : `, ${names.get(region)}`}, periods starting from ${w.from} to ${w.to}, first and last day included. Snapshot of ${SCHOOL.asOf}.`],
  };
}

// ---- 5. Embassy finder, UK perspective (GOV.UK) -----------------------------------------------

// snapshot: { asOf, pageBase, formBase, countries: { name: [office index] }, offices }
export function odEmbassy({ country, snapshot: EMBASSIES }) {
  memo(EMBASSIES, (x) => x);
  const list = Object.hasOwn(EMBASSIES.countries, country) ? EMBASSIES.countries[country] : null;
  if (!list) throw err('invalid_option', 'country');
  const offices = list.map((i) => EMBASSIES.offices[i]);
  const main = offices[0];
  const contact = (o) => (o.form ? EMBASSIES.formBase + o.form : o.contact);
  return {
    values: {
      main: main.name,
      address: main.address || 'notListed',
      phone: main.phone || 'notListed',
      contact: contact(main) || 'notListed',
      page: EMBASSIES.pageBase + main.slug,
      updated: main.updated || null,
      offices: offices.length,
      rows: offices.map((o) => ({ name: o.name, address: o.address || '', page: EMBASSIES.pageBase + o.slug, updated: o.updated })),
    },
    assumptions: [`GOV.UK worldwide organisations covering ${country}, copied on ${EMBASSIES.asOf}. In an emergency use the live GOV.UK page or the 24/7 FCDO contact it gives.`],
  };
}

// ---- 6. Aurora viewing planner (NOAA solar equations, IGRF-14 dipole) ---------------------------

// Geomagnetic latitude in the centred dipole of the IGRF-14 model at its
// epoch: the north geomagnetic pole points along (-g11, -h11, -g10).
export function odDipolePole(g10, g11, h11) {
  const b0 = Math.hypot(g10, g11, h11);
  return { lat: Math.asin(-g10 / b0) * 180 / Math.PI, lon: Math.atan2(-h11, -g11) * 180 / Math.PI };
}
const RAD = Math.PI / 180;
export function odGeomagneticLatitude(lat, lon, pole) {
  const s = Math.sin(lat * RAD) * Math.sin(pole.lat * RAD) + Math.cos(lat * RAD) * Math.cos(pole.lat * RAD) * Math.cos((lon - pole.lon) * RAD);
  return Math.asin(Math.max(-1, Math.min(1, s))) / RAD;
}

// Hours with the sun below `alt` degrees on a date (UTC solar day).
export function odDarkHours(lat, lon, date, alt) {
  const { decl } = solarDayAt(lon, date);
  const w = hourAngle(lat, decl, alt);
  if (w === null) return 24;
  if (w === 'always') return 0;
  return 24 - (2 * w) / 15;
}

const LEVELS = { civil: -6, nautical: -12, astronomical: -18 };
// snapshot: { referenceYear, dipole: { epoch, g10, g11, h11 }, cities: [{ id, lat, lon }] }
export function odAurora({ city, lat, lon, month, darkness, snapshot: AURORA }) {
  const { cities, pole } = memo(AURORA, (s) => ({ cities: new Map(s.cities.map((c) => [c.id, c])), pole: odDipolePole(s.dipole.g10, s.dipole.g11, s.dipole.h11) }));
  let p;
  if (city === 'custom') {
    p = { lat: need(lat, 'lat', { min: -90, max: 90 }), lon: need(lon, 'lon', { min: -180, max: 180 }) };
  } else {
    p = cities.get(city);
    if (!p) throw err('invalid_option', 'city');
  }
  const m = monthIndex(month, 'month');
  const alt = LEVELS[darkness];
  if (alt === undefined) throw err('invalid_option', 'darkness');
  const year = AURORA.referenceYear;
  const day = (i) => `${year}-${String(i + 1).padStart(2, '0')}-15`;
  const rows = MONTH_KEYS.map((key, i) => ({
    month: key,
    civil: Math.round(odDarkHours(p.lat, p.lon, day(i), -6) * 60),
    nautical: Math.round(odDarkHours(p.lat, p.lon, day(i), -12) * 60),
    astronomical: Math.round(odDarkHours(p.lat, p.lon, day(i), -18) * 60),
  }));
  const chosen = rows.map((r) => r[darkness]);
  const darkMonths = chosen.filter((x) => x >= 60).length;
  const gm = odGeomagneticLatitude(p.lat, p.lon, pole);
  // The sun itself (upper limb with refraction) all day above or below the horizon.
  const sunDown = odDarkHours(p.lat, p.lon, day(m), -0.833);
  const warnings = [];
  if (sunDown === 0) warnings.push('midnight_sun');
  if (sunDown === 24) warnings.push('polar_night');
  return {
    values: {
      darkMinutes: chosen[m],
      geomagneticLat: round(gm, 1),
      darkMonths,
      season: chosen[m] === 0 ? 'noDark' : chosen[m] < 120 ? 'shortDark' : 'dark',
      level: darkness,
      rows,
    },
    warnings,
    assumptions: [`Darkness on the 15th of each month of ${year}, with the sun more than ${-alt} degrees below a flat horizon (NOAA solar equations). Geomagnetic latitude from the centred dipole of ${AURORA.dipole.epoch}. No aurora forecast is made here: use the live products linked below.`],
  };
}

// ---- 7. Currency converter ------------------------------------------------------------------------

// Decimals by ISO 4217, written here because the Intl data of browsers differ
// (HUF and IDR have 2 there, 0 in some versions).
const FX_WHOLE = new Set(['JPY', 'KRW', 'ISK']);
const SIG6 = new Intl.NumberFormat('en-GB', { maximumSignificantDigits: 6, maximumFractionDigits: 12 });
// Decimals an amount is shown with: those of the currency, or enough for four
// significant digits when it is under ten of its smallest units (1 won is not 0 yen).
const fxPlaces = (v, code) => {
  const d = FX_WHOLE.has(code) ? 0 : 2;
  return v > 0 && v < 10 ** (1 - d) ? { small: true, places: 3 - Math.floor(Math.log10(v)) } : { small: false, places: d };
};
const fxText = (v, code, { small, places } = fxPlaces(v, code)) => (small
  ? `${new Intl.NumberFormat('en-GB', { maximumFractionDigits: Math.min(places, 20) }).format(v)} ${code}`
  : money(round(v, places), code, places));
export const OD_FX_AMOUNTS = [1, 5, 10, 20, 50, 100, 500, 1000, 5000];

export function odCurrency({ amount, from, to, markupPct = 0, snapshot }) {
  if (!snapshot || !snapshot.rates) throw new Error('opendata: the tool carries no snapshot');
  need(amount, 'amount', { min: 0, max: OD_MONEY_MAX });
  need(markupPct, 'markupPct', { min: 0, max: 50 });
  const { rates, date } = snapshot;
  for (const [code, field] of [[from, 'from'], [to, 'to']]) if (typeof code !== 'string' || !Object.hasOwn(rates, code)) throw err('invalid_option', field);
  const rate = rates[to] / rates[from]; // units of `to` for one unit of `from`
  // Rounded once, with the same decimals, so the amounts shown add up.
  const shown = fxPlaces(amount * rate, to);
  const full = round(amount * rate, shown.places);
  const got = round(amount * rate * (1 - markupPct / 100), shown.places);
  return {
    values: {
      converted: fxText(full, to, shown),
      amountText: fxText(amount, from),
      rateText: `1 ${from} = ${SIG6.format(rate)} ${to}`,
      inverseText: `1 ${to} = ${SIG6.format(1 / rate)} ${from}`,
      date,
      withMarkup: markupPct > 0 ? fxText(got, to, shown) : null,
      markupCost: markupPct > 0 ? fxText(round(full - got, shown.places), to, shown) : null,
      rows: OD_FX_AMOUNTS.map((n) => ({ from: fxText(n, from), to: fxText(n * rate, to), back: fxText(n, to), backFrom: fxText(n / rate, from) })),
    },
    assumptions: [
      from === to ? 'Both currencies are the same: pick two different ones.'
        : from === 'EUR' || to === 'EUR' ? 'The rate is the ECB reference rate of the date shown.'
          : 'The rate between the two currencies is derived from their ECB reference rates against the euro.',
    ],
  };
}

export const ENGINES = {
  EVERYDAY: { odCurrency, odSelic, odSeaTemperature, odFrostDates, odSchoolHolidays, odEmbassy, odAurora },
};
