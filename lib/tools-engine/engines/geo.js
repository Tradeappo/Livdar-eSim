// GEO and DURATION engines: great-circle distance, nearest airports, and
// illustrative flight and walking durations.
//
// The distance is the geodesic on a sphere of the IUGG mean Earth radius
// (Haversine), the same function the Atlas airport pages use
// (lib/atlas/geo.js), so a distance printed by a tool and by an airport page
// cannot disagree. It is the straight line over the Earth, not a flight route,
// a road or a schedule, and every result says so.

import { distanceKm as atlasDistanceKm } from '../../atlas/geo.js';
import { EngineInputError, round } from '../core.js';
import { AIR_FACTORS_2026 } from './plan.js';

export const KM_PER_MILE = 1.609344;
export const KM_PER_NAUTICAL_MILE = 1.852;

export function checkCoord(lat, lon, field = 'coordinates') {
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    throw new EngineInputError('invalid_coordinate', field);
  }
}

export function distanceKm(a, b) {
  checkCoord(a.lat, a.lon, 'origin');
  checkCoord(b.lat, b.lon, 'destination');
  return atlasDistanceKm(a, b);
}

// Initial bearing from a to b, degrees clockwise from true north.
export function initialBearing(a, b) {
  const r = Math.PI / 180;
  const p1 = a.lat * r, p2 = b.lat * r, dl = (b.lon - a.lon) * r;
  const y = Math.sin(dl) * Math.cos(p2);
  const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
  return (Math.atan2(y, x) / r + 360) % 360;
}

export function distanceAll(a, b) {
  const km = distanceKm(a, b);
  return { km, miles: km / KM_PER_MILE, nauticalMiles: km / KM_PER_NAUTICAL_MILE };
}

// Nearest k entries of a list of {lat, lon, ...} to a point, over the whole
// list (no pre-filter by box, so a remote point still gets an answer).
export function nearest(point, entries, k = 3) {
  checkCoord(point.lat, point.lon, 'point');
  if (!Number.isInteger(k) || k <= 0) throw new EngineInputError('invalid_k', 'k');
  const rows = entries.map((e) => ({ ...e, km: atlasDistanceKm(point, e) }));
  rows.sort((x, y) => x.km - y.km || String(x.iata || x.id).localeCompare(String(y.iata || y.id)));
  return rows.slice(0, k);
}

// Illustrative air time: distance over an average speed, plus a fixed buffer
// for taxi, climb and approach. 800 km/h and 30 minutes are adjustable defaults
// from the research contract, stated on the page. Not a scheduled block time.
export const DEFAULT_CRUISE_KMH = 800;
export const DEFAULT_BUFFER_MIN = 30;

export function durationHours(km, speedKmh, bufferMinutes = 0) {
  if (!Number.isFinite(km) || km < 0) throw new EngineInputError('below_min', 'distance');
  if (!Number.isFinite(speedKmh) || speedKmh <= 0) throw new EngineInputError('below_min', 'speed');
  if (!Number.isFinite(bufferMinutes) || bufferMinutes < 0) throw new EngineInputError('below_min', 'buffer');
  return km / speedKmh + bufferMinutes / 60;
}

export function hoursToHM(hours) {
  const total = Math.round(hours * 60);
  return { h: Math.floor(total / 60), m: total % 60, minutes: total };
}

// Engine: great-circle distance and illustrative air time between two places
// (airports or cities from the place index, or any coordinates).
export function placeDistance({ origin, destination, speed, buffer }) {
  const d = distanceAll(origin, destination);
  const hours = durationHours(d.km, speed, buffer);
  const warnings = [];
  if (d.km < 1) warnings.push('same_place');
  return {
    values: { km: round(d.km, 0), miles: round(d.miles, 0), nauticalMiles: round(d.nauticalMiles, 0), bearing: round(initialBearing(origin, destination), 0), duration: hoursToHM(hours) },
    units: { km: 'km', miles: 'mi', nauticalMiles: 'nmi', bearing: 'deg' },
    assumptions: ['Great-circle distance on a sphere of radius 6371.0088 km: the shortest path over the Earth, not a flight route or a road.', `Air time at ${speed} km/h plus ${buffer} minutes for taxi, climb and approach: an illustration, not a schedule.`],
    warnings,
  };
}

// Engine: nearest airports to a point or to an airport.
export function nearestAirports({ place, k }, ctx) {
  if (!ctx?.places?.airports?.length) throw new EngineInputError('data_unavailable', 'place');
  const rows = nearest(place, ctx.places.airports, k).map((a) => ({ iata: a.iata, name: a.name, country: a.country, municipality: a.municipality, km: round(a.km, 1), miles: round(a.km / KM_PER_MILE, 1) }));
  return { values: { airports: rows }, units: { km: 'km', miles: 'mi' }, assumptions: ['Straight-line distance, not road distance or travel time.', 'Airports with scheduled service and an IATA code (OurAirports, large and medium).'] };
}

// Engine: walking time for a distance at a pace.
export function walkingDuration({ distance, unit, speed }) {
  const km = unit === 'mi' ? distance * KM_PER_MILE : distance;
  const hours = durationHours(km, speed, 0);
  return { values: { km: round(km, 2), duration: hoursToHM(hours) }, units: { km: 'km' }, assumptions: [`A steady ${speed} km/h with no stops, crossings or climbs.`] };
}

// Engine: flight emissions per passenger (CO2e) between two places.
export function flightEmissions({ origin, destination, cabin, rf, trip, passengers }, ctx) {
  const factors = AIR_FACTORS_2026;
  const d = distanceAll(origin, destination);
  if (d.km < 1) throw new EngineInputError('same_place', 'destination');
  const legs = trip === 'return' ? 2 : 1;
  const f = factors[cabin][rf ? 'rf' : 'noRf'];
  const kg = d.km * legs * f * passengers;
  return { values: { kg: round(kg, 0), perPassenger: round(kg / passengers, 0), km: round(d.km * legs, 0), factor: f }, assumptions: ['Great-circle distance between the two places; the factors already include the 8% the UK method adds for indirect routes and holding.', rf ? 'Includes the uplift for non-CO2 effects at altitude (radiative forcing).' : 'Direct CO2, CH4 and N2O only, without non-CO2 effects at altitude.'] };
}
