// SOLAR engine: sunrise, sunset, solar noon, daylight, civil twilight and the
// golden hours for a place and a date.
//
// The sunrise equation of the NOAA / Meeus family: mean anomaly, equation of
// the centre, ecliptic longitude, solar transit and declination, then the hour
// angle at which the sun's centre is at a given altitude. Sunrise and sunset
// use -0.833 degrees (refraction and the solar disc), civil twilight -6, and
// the golden hour runs from -4 to +6 degrees. Accuracy is about a minute at
// low and middle latitudes; near the poles the sun may not rise or set at all,
// which is reported. Times are shown in the place's IANA time zone.

import { EngineInputError, round } from '../core.js';
import { wallParts, formatOffset } from './time.js';
import { checkCoord, nearest } from './geo.js';

const RAD = Math.PI / 180;
const J2000 = 2451545;
const MS_DAY = 86400000;
const toJ = (ms) => ms / MS_DAY + 2440587.5;
const fromJ = (j) => (j - 2440587.5) * MS_DAY;
const sin = (d) => Math.sin(d * RAD);
const cos = (d) => Math.cos(d * RAD);

// Transit and declination for the solar day nearest the local date.
function solarDay(date, lon, shift = 0) {
  const [y, m, d] = date.split('-').map(Number);
  const n = Math.round(toJ(Date.UTC(y, m - 1, d, 12)) - J2000 + 0.0008) + shift;
  const jStar = n - lon / 360;
  const M = (((357.5291 + 0.98560028 * jStar) % 360) + 360) % 360;
  const C = 1.9148 * sin(M) + 0.02 * sin(2 * M) + 0.0003 * sin(3 * M);
  const L = (M + C + 180 + 102.9372) % 360;
  const transit = J2000 + jStar + 0.0053 * sin(M) - 0.0069 * sin(2 * L);
  const decl = Math.asin(sin(L) * sin(23.4397)) / RAD;
  return { transit, decl };
}

// Hour angle (degrees) at which the sun's centre is at `alt` degrees.
// null: never reaches it (below all day); 'always': above it all day.
function hourAngle(lat, decl, alt) {
  const c = (sin(alt) - sin(lat) * sin(decl)) / (cos(lat) * cos(decl));
  if (c > 1) return null;
  if (c < -1) return 'always';
  return Math.acos(c) / RAD;
}

// The solar day is picked so that its noon falls on `date` on the local clock
// of `zone`: far from the zone's meridian (Kiribati, UTC+14) the solar day
// for a longitude and the calendar day on the clock differ by one.
export function solarDayAt(lon, date, zone) {
  let day = solarDay(date, lon);
  if (zone) {
    for (const shift of [-1, 1]) {
      if (wallParts(fromJ(day.transit), zone).date === date) break;
      const alt = solarDay(date, lon, shift);
      if (wallParts(fromJ(alt.transit), zone).date === date) { day = alt; break; }
    }
  }
  return day;
}

// Exported for the prayer times engine: Julian day to epoch ms and the hour
// angle at an altitude (null: never that high; 'always': never that low).
export { fromJ as julianToMs, hourAngle };

export function sunEvents(lat, lon, date, zone) {
  checkCoord(lat, lon, 'place');
  const { transit, decl } = solarDayAt(lon, date, zone);
  const at = (alt) => {
    const w = hourAngle(lat, decl, alt);
    if (w === null || w === 'always') return { state: w === null ? 'below' : 'above' };
    return { rise: fromJ(transit - w / 360), set: fromJ(transit + w / 360), hours: (2 * w) / 15 };
  };
  const noonAlt = 90 - Math.abs(lat - decl);
  return { noon: fromJ(transit), noonAltitude: noonAlt, sun: at(-0.833), civil: at(-6), goldenLow: at(-4), goldenHigh: at(6) };
}

// The zone for a place: a city and an airport carry their own (an airport
// saved before airports had one is looked up by its code); a point, such as
// the reader's location, takes the zone of the nearest city or airport.
export function zoneFor(place, ctx) {
  if (place.tz) return place.tz;
  const known = place.kind === 'airport' ? ctx?.places?.byIata?.get(place.iata)?.tz : null;
  if (known) return known;
  const cities = ctx?.places?.cities;
  if (!cities?.length) throw new EngineInputError('data_unavailable', 'place');
  const zoned = (ctx.places.airports || []).filter((a) => a.tz);
  return nearest(place, zoned.length ? [...cities, ...zoned] : cities, 1)[0].tz;
}

const wall = (t, zone) => {
  const p = wallParts(t, zone);
  return { ...p, zone, offset: formatOffset(p.offsetMinutes) };
};

// Engine: the sun's day at a place.
export function sunTimes({ place, date }, ctx) {
  const zone = zoneFor(place, ctx);
  const e = sunEvents(place.lat, place.lon, date, zone);
  const warnings = [];
  let daylightMinutes;
  if (e.sun.state === 'below') { daylightMinutes = 0; warnings.push('polar_night'); }
  else if (e.sun.state === 'above') { daylightMinutes = 1440; warnings.push('midnight_sun'); }
  else daylightMinutes = Math.round(e.sun.hours * 60);
  const values = {
    sunrise: e.sun.rise ? wall(e.sun.rise, zone) : null,
    sunset: e.sun.set ? wall(e.sun.set, zone) : null,
    noon: wall(e.noon, zone),
    daylightMinutes,
    civilDawn: e.civil.rise ? wall(e.civil.rise, zone) : null,
    civilDusk: e.civil.set ? wall(e.civil.set, zone) : null,
    goldenMorningEnd: e.goldenHigh.rise ? wall(e.goldenHigh.rise, zone) : null,
    goldenEveningStart: e.goldenHigh.set ? wall(e.goldenHigh.set, zone) : null,
    noonAltitude: round(e.noonAltitude, 1),
    zone,
  };
  return { values, warnings, assumptions: [`Times in ${zone}, from the sun's position for ${date}; accurate to about a minute away from the polar regions.`, 'Sunrise and sunset are when the top of the sun touches a flat, clear horizon; hills, buildings and weather change what you see.'] };
}

// Engine: hiking time with Naismith's rule (and Langmuir's descent terms).
export function hikingTime({ distance, unit, ascent, descent, pace, breakPct }) {
  const km = unit === 'mi' ? distance * 1.609344 : distance;
  const flat = km / pace;
  const up = ascent / 600;
  // Langmuir: gentle descents (5-12 degrees) save 10 min per 300 m; the
  // tool takes the simpler, conservative view of no saving and no penalty
  // for descent when only the total is known.
  const moving = flat + up;
  const total = moving * (1 + breakPct / 100);
  const toHM = (h) => ({ h: Math.floor(Math.round(h * 60) / 60), m: Math.round(h * 60) % 60, minutes: Math.round(h * 60) });
  return { values: { km: round(km, 2), moving: toHM(moving), total: toHM(total), climbMinutes: Math.round(up * 60), descent }, assumptions: [`Naismith's rule: ${pace} km/h on the flat plus one hour for every 600 m of climb.`, `Breaks add ${breakPct}% to the moving time.`] };
}
