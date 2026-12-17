// Engine group WEATHER_INDEX: how warm or cold the air feels, from the
// temperature, the relative humidity and the wind, with the formulas the US
// National Weather Service publishes.
//
// Heat index: the NWS procedure (Rothfusz regression, NWS SR 90-23, with the
// simple formula below about 80 °F and the two published adjustments), as
// given on https://www.wpc.ncep.noaa.gov/html/heatindex_equation.shtml.
// Wind chill: the NWS and Environment Canada index of 2001, defined for air at
// or below 50 °F (10 °C) and wind at or above 3 mph (4.8 km/h).
// Dew point: the Magnus formula with the coefficients of Alduchov and Eskridge
// (1996): a = 17.625, b = 243.04 °C.
//
// Pure functions; no forecast and no data: the reader enters the conditions.

import { EngineInputError } from '../core.js';

const toF = (c) => c * 9 / 5 + 32;
const toC = (f) => (f - 32) * 5 / 9;
const r1 = (x) => Math.round(x * 10) / 10;

// NWS heat index in °F, from air temperature in °F and relative humidity in %.
export function heatIndexF(T, RH) {
  const simple = 0.5 * (T + 61 + (T - 68) * 1.2 + RH * 0.094);
  if ((simple + T) / 2 < 80) return (simple + T) / 2;
  let hi = -42.379 + 2.04901523 * T + 10.14333127 * RH - 0.22475541 * T * RH - 0.00683783 * T * T
    - 0.05481717 * RH * RH + 0.00122874 * T * T * RH + 0.00085282 * T * RH * RH - 0.00000199 * T * T * RH * RH;
  if (RH < 13 && T >= 80 && T <= 112) hi -= ((13 - RH) / 4) * Math.sqrt((17 - Math.abs(T - 95)) / 17);
  else if (RH > 85 && T >= 80 && T <= 87) hi += ((RH - 85) / 10) * ((87 - T) / 5);
  return hi;
}

// NWS wind chill in °F, from °F and mph; null outside its definition.
export function windChillF(T, V) {
  if (T > 50 || V < 3) return null;
  const v = V ** 0.16;
  return 35.74 + 0.6215 * T - 35.75 * v + 0.4275 * T * v;
}

// Dew point in °C (Magnus, Alduchov and Eskridge 1996).
export function dewPointC(Tc, RH) {
  const a = 17.625; const b = 243.04;
  const g = Math.log(RH / 100) + (a * Tc) / (b + Tc);
  return (b * g) / (a - g);
}

const band = (c) => (c < 0 ? 'freezing' : c < 10 ? 'cold' : c < 18 ? 'cool' : c < 25 ? 'mild' : c < 32 ? 'warm' : 'hot');

export function feelsLike({ temperature, unit, humidity, wind }) {
  if (wind < 0) throw new EngineInputError('negative_value', 'wind');
  const f = unit === 'f';
  const Tf = f ? temperature : toF(temperature);
  const Tc = f ? toC(temperature) : temperature;
  const mph = f ? wind : wind / 1.609344;
  if (Tf < -100) throw new EngineInputError('below_min', 'temperature');
  if (Tf > 140) throw new EngineInputError('above_max', 'temperature');
  const wc = windChillF(Tf, mph);
  // The NWS heat index is meant for warm air; below 80 °F it adds little.
  const hiF = Tf >= 80 ? heatIndexF(Tf, humidity) : null;
  const feelsF = wc != null ? wc : hiF != null ? hiF : Tf;
  const show = (xF) => (xF == null ? null : { n: r1(f ? xF : toC(xF)), u: f ? '°F' : '°C' });
  const other = (xF) => ({ n: r1(f ? toC(xF) : xF), u: f ? '°C' : '°F' });
  const dpC = dewPointC(Tc, humidity);
  const assumptions = [];
  if (wc != null) assumptions.push('Wind chill applies: air at or below 10 °C (50 °F) with wind of at least 4.8 km/h (3 mph).');
  else if (hiF != null) assumptions.push('Heat index applies: air at or above 27 °C (80 °F); it assumes shade and a light breeze, and full sun can add up to about 8 °C (15 °F).');
  else assumptions.push('Neither index applies to these conditions, so it feels about like the air temperature.');
  return {
    values: {
      feels: show(feelsF), feelsOther: other(feelsF), feel: band(toC(feelsF)),
      heatIndex: show(hiF), windChill: show(wc),
      dewPoint: { n: r1(f ? toF(dpC) : dpC), u: f ? '°F' : '°C' },
      basis: wc != null ? 'windChill' : hiF != null ? 'heatIndex' : 'air',
    },
    assumptions,
  };
}
