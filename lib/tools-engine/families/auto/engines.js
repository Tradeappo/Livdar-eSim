// Family auto: engine functions (owned by its builder).
// Tyre size comparison and fuel economy measured from a fill up. Pure
// functions; inputs are validated here. Conversions are exact by definition:
// 1 in = 25.4 mm, 1 mile = 1.609344 km, 1 US gallon = 3.785411784 L,
// 1 UK gallon = 4.54609 L.

import { EngineInputError, round } from '../../core.js';

const need = (v, field, { min = 0, max = Infinity, exclusiveMin = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new EngineInputError('required', field);
  if (exclusiveMin ? v <= min : v < min) throw new EngineInputError('below_min', field);
  if (v > max) throw new EngineInputError('above_max', field);
  return v;
};

const MM_PER_IN = 25.4;
const KM_PER_MI = 1.609344;
const L_PER_USGAL = 3.785411784;
const L_PER_UKGAL = 4.54609;

// ---- Tyre size --------------------------------------------------------------

// Limits of the metric (ISO) tyre code as sold for cars, SUVs and light trucks.
export const TIRE_LIMITS = { width: [105, 405], aspect: [20, 95], rim: [10, 26] };
// Diameter change above which a tyre swap is commonly flagged (a guideline,
// not a legal rule).
export const TIRE_GUIDE_PCT = 3;

const tireLabel = (w, a, r) => `${w}/${a}R${r}`;

function tireGeometry(width, aspect, rim, side) {
  need(width, `${side}Width`, { min: TIRE_LIMITS.width[0], max: TIRE_LIMITS.width[1] });
  need(aspect, `${side}Aspect`, { min: TIRE_LIMITS.aspect[0], max: TIRE_LIMITS.aspect[1] });
  need(rim, `${side}Rim`, { min: TIRE_LIMITS.rim[0], max: TIRE_LIMITS.rim[1] });
  const sidewall = (width * aspect) / 100;
  const diameter = rim * MM_PER_IN + 2 * sidewall;
  const circumference = Math.PI * diameter;
  return { sidewall, diameter, circumference, revsKm: 1e6 / circumference, revsMile: (KM_PER_MI * 1e6) / circumference };
}

export function auTireSize({ origWidth, origAspect, origRim, newWidth, newAspect, newRim }) {
  const a = tireGeometry(origWidth, origAspect, origRim, 'orig');
  const b = tireGeometry(newWidth, newAspect, newRim, 'new');
  const ratio = b.diameter / a.diameter;
  const diffPct = (ratio - 1) * 100;
  const row = (t, w, asp, r) => ({
    tire: tireLabel(w, asp, r),
    diameterMm: round(t.diameter, 1), diameterIn: round(t.diameter / MM_PER_IN, 2),
    sidewallMm: round(t.sidewall, 1), circumferenceMm: round(t.circumference, 1),
    revsKm: round(t.revsKm, 1), revsMile: round(t.revsMile, 1),
  });
  return {
    values: {
      diffPct: round(diffPct, 2),
      // Judged on the shown one decimal value, so a headline of +3.0% always reads as within 3%.
      verdict: Math.abs(round(diffPct, 1)) > TIRE_GUIDE_PCT ? 'over' : 'within',
      diffMm: round(b.diameter - a.diameter, 1),
      actualAt60Mph: round(60 * ratio, 1),
      actualAt100Kmh: round(100 * ratio, 1),
      origDiameterMm: round(a.diameter, 1),
      newDiameterMm: round(b.diameter, 1),
      origSidewallMm: round(a.sidewall, 1),
      newSidewallMm: round(b.sidewall, 1),
      origRevsKm: round(a.revsKm, 1),
      newRevsKm: round(b.revsKm, 1),
      rows: [row(a, origWidth, origAspect, origRim), row(b, newWidth, newAspect, newRim)],
    },
    assumptions: [
      'Diameters are the nominal sizes from the tyre code; a tyre on a car is slightly smaller under load and grows a little with wear and speed.',
      'The speedometer is assumed to be calibrated for the original tyre.',
    ],
  };
}

// ---- Fuel economy from a fill up --------------------------------------------

// How the distance and the fuel are entered: [km per distance unit, litres per fuel unit].
export const ECONOMY_UNITS = { mi_usgal: [KM_PER_MI, L_PER_USGAL], mi_ukgal: [KM_PER_MI, L_PER_UKGAL], km_l: [1, 1] };
const PRICE_UNITS = { l: 1, usgal: L_PER_USGAL, ukgal: L_PER_UKGAL };

export function auFuelEconomy({ units = 'mi_usgal', distance, fuel, price = 0, priceUnit = 'same' }) {
  if (!ECONOMY_UNITS[units]) throw new EngineInputError('invalid_option', 'units');
  if (priceUnit !== 'same' && !PRICE_UNITS[priceUnit]) throw new EngineInputError('invalid_option', 'priceUnit');
  need(distance, 'distance', { exclusiveMin: true, max: 1e6 });
  need(fuel, 'fuel', { exclusiveMin: true, max: 1e5 });
  need(price, 'price', { max: 1e6 });
  const [kmPer, lPer] = ECONOMY_UNITS[units];
  const km = distance * kmPer;
  const litres = fuel * lPer;
  const miles = km / KM_PER_MI;
  const l100 = (litres / km) * 100;
  const mpgUs = miles / (litres / L_PER_USGAL);
  const mpgUk = miles / (litres / L_PER_UKGAL);
  const kml = km / litres;
  // Price per litre, from the price per unit the reader entered.
  const perLitre = price > 0 ? price / (priceUnit === 'same' ? lPer : PRICE_UNITS[priceUnit]) : 0;
  const cost = perLitre > 0 ? perLitre * litres : null;
  const headline = units === 'km_l' ? { n: round(l100, 2), u: 'L/100 km' } : units === 'mi_ukgal' ? { n: round(mpgUk, 2), u: 'mpg (UK)' } : { n: round(mpgUs, 2), u: 'mpg (US)' };
  const assumptions = ['Fill the tank to the brim both times: the fuel used is what the second fill puts back in.'];
  if (cost !== null) assumptions.push('The fuel price is applied to all the fuel used on this distance.');
  return {
    values: {
      economy: headline,
      // The figure the headline already shows is left out of the stats.
      mpgUs: units === 'mi_usgal' ? null : round(mpgUs, 2),
      mpgUk: units === 'mi_ukgal' ? null : round(mpgUk, 2),
      l100: units === 'km_l' ? null : round(l100, 2),
      kml: round(kml, 2),
      km: round(km, 1), miles: round(miles, 1), litres: round(litres, 2),
      cost: cost === null ? null : round(cost, 2),
      costPerMile: cost === null ? null : round(cost / miles, 4),
      costPerKm: cost === null ? null : round(cost / km, 4),
    },
    assumptions,
  };
}

// ---- Ethanol or gasoline for a flex fuel car --------------------------------

// Widely used rule of thumb: ethanol pays off up to 70% of the gasoline price,
// because a litre of ethanol gives roughly 70% of the distance of a litre of
// the gasoline sold at the pump. A convention, not a law; the reader can move
// it within this range.
export const ETHANOL_RULE_PCT = 70;
export const ETHANOL_THRESHOLD_RANGE = [60, 80];
export const ETHANOL_MAX_KML = 50;

const ethanolVerdict = (a, b) => (a < b ? 'ethanol' : a > b ? 'gasoline' : 'same');

export function auEthanolVsGasoline({ ethanolPrice, gasolinePrice, thresholdPct = ETHANOL_RULE_PCT, ethanolKml = 0, gasolineKml = 0, monthlyKm = 0 }) {
  need(ethanolPrice, 'ethanolPrice', { exclusiveMin: true, max: 1e6 });
  need(gasolinePrice, 'gasolinePrice', { exclusiveMin: true, max: 1e6 });
  need(thresholdPct, 'thresholdPct', { min: ETHANOL_THRESHOLD_RANGE[0], max: ETHANOL_THRESHOLD_RANGE[1] });
  need(ethanolKml, 'ethanolKml', { max: ETHANOL_MAX_KML });
  need(gasolineKml, 'gasolineKml', { max: ETHANOL_MAX_KML });
  need(monthlyKm, 'monthlyKm', { max: 1e5 });
  // Judged on the shown two decimal ratio, so a ratio shown as 70.00% is the threshold.
  const ratioPct = round((ethanolPrice / gasolinePrice) * 100, 2);
  const ruleVerdict = ethanolVerdict(ratioPct, thresholdPct);
  const measured = ethanolKml > 0 && gasolineKml > 0;
  const assumptions = [];
  if (!measured) {
    assumptions.push('Compared by the price ratio alone: a litre of ethanol is assumed to take the car as far as the threshold share of a litre of gasoline.');
    if (ethanolKml > 0 || gasolineKml > 0) assumptions.push('Only one consumption was entered: enter both to compare your own costs per km.');
    return {
      values: {
        cheaper: ruleVerdict, basis: 'rule', ratioPct,
        breakEvenPrice: round((gasolinePrice * thresholdPct) / 100, 2),
        carSharePct: null, ruleVerdict: null,
        ethanolPer100: null, gasolinePer100: null, savingPer100: null, monthlySaving: null,
      },
      assumptions,
    };
  }
  const e100 = (ethanolPrice / ethanolKml) * 100;
  const g100 = (gasolinePrice / gasolineKml) * 100;
  // Judged on the shown costs per 100 km, so equal figures read as the same.
  const ethanolPer100 = round(e100);
  const gasolinePer100 = round(g100);
  const cheaper = ethanolVerdict(ethanolPer100, gasolinePer100);
  assumptions.push('Compared by your measured km per litre on each fuel, at the prices entered.');
  return {
    values: {
      cheaper, basis: 'measured', ratioPct,
      breakEvenPrice: round((gasolinePrice * ethanolKml) / gasolineKml, 2),
      carSharePct: round((ethanolKml / gasolineKml) * 100, 2),
      ruleVerdict,
      ethanolPer100, gasolinePer100,
      savingPer100: round(Math.abs(gasolinePer100 - ethanolPer100)),
      monthlySaving: monthlyKm > 0 ? (cheaper === 'same' ? 0 : round((Math.abs(g100 - e100) * monthlyKm) / 100)) : null,
    },
    assumptions,
  };
}

// ---- Engine power: kW, PS, hp and W -----------------------------------------

// Watts in one unit. Exact by definition: 1 PS (metric horsepower, 75 kgf m/s) =
// 735.49875 W; 1 hp (mechanical horsepower, 550 ft lbf/s, the US
// and UK bhp) = 745.69987158227022 W.
export const POWER_UNITS = {
  kw: ['kW', 1000],
  ps: ['PS', 735.49875],
  hp: ['hp', 745.69987158227022],
  w: ['W', 1],
};
export const POWER_MAX = 1e6;
// The unit the headline shows for each entered unit, and the step of the nearby table.
const POWER_TO = { kw: 'hp', ps: 'kw', hp: 'kw', w: 'hp' };
const POWER_STEP = { kw: 10, ps: 10, hp: 10, w: 100 };
const pw = (watts, unit) => round(watts / POWER_UNITS[unit][1], 4);

export function auKwToHp({ value, from = 'kw' }) {
  if (!POWER_UNITS[from]) throw new EngineInputError('invalid_option', 'from');
  need(value, 'value', { max: POWER_MAX });
  const watts = value * POWER_UNITS[from][1];
  const to = POWER_TO[from];
  const q = (w, unit) => ({ n: pw(w, unit), u: POWER_UNITS[unit][0] });
  const step = POWER_STEP[from];
  const nearby = [-2, -1, 0, 1, 2].map((k) => value + k * step).filter((v) => v >= 0).map((v) => ({
    from: { n: v, u: POWER_UNITS[from][0] },
    to: q(v * POWER_UNITS[from][1], to),
  }));
  return {
    values: {
      headline: q(watts, to),
      kw: q(watts, 'kw'), ps: q(watts, 'ps'), hp: q(watts, 'hp'), w: q(watts, 'w'),
      // How much larger the PS figure is than the hp figure for the same engine.
      psOverHpPct: round((POWER_UNITS.hp[1] / POWER_UNITS.ps[1] - 1) * 100, 2),
      nearby,
    },
    assumptions: [
      'Factors are exact by definition: 1 PS = 735.49875 W and 1 hp (mechanical) = 745.69987 W.',
      'The figure entered is converted as it is: the test standard behind a rated power is not changed.',
    ],
  };
}

export const ENGINES = { EVERYDAY: { auTireSize, auFuelEconomy, auEthanolVsGasoline, auKwToHp } };
