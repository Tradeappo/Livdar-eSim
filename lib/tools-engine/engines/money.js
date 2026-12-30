// COMPENSATION, HOUSING, MOBILITY_COST, BUDGET and COMPARE engines.
//
// All of them are arithmetic on values the reader enters: prices, rates,
// allowances, multipliers. None of them supplies a tax rate, a statutory
// entitlement, a price or a provider quote, and none of them claims to. Gross
// pay stays gross. Deposits stay separate from spending. Currency is whatever
// the reader enters, and is never converted silently.

import { EngineInputError, round, sumCents } from '../core.js';

// ---- COMPENSATION --------------------------------------------------------

// Engine: convert gross pay between annual, monthly, weekly, daily and hourly.
export function payConversion({ amount, period, hoursPerWeek, paidWeeks, daysPerWeek }) {
  const hoursPerYear = hoursPerWeek * paidWeeks;
  if (hoursPerYear <= 0) throw new EngineInputError('below_min', 'hoursPerWeek');
  const perYear = { year: 1, month: 12, week: paidWeeks, day: paidWeeks * daysPerWeek, hour: hoursPerYear }[period];
  if (!perYear) throw new EngineInputError('below_min', period === 'day' ? 'daysPerWeek' : 'paidWeeks');
  const annual = amount * perYear;
  return {
    values: { annual: round(annual), monthly: round(annual / 12), weekly: round(annual / paidWeeks), daily: daysPerWeek > 0 ? round(annual / (paidWeeks * daysPerWeek)) : null, hourly: round(annual / hoursPerYear), hoursPerYear: round(hoursPerYear, 1) },
    assumptions: ['Gross pay before tax and deductions. The hours and paid weeks are yours, not a legal default.'],
  };
}

// Engine: a raise as a percentage or as a new amount. The form gives the new
// amount in its own field (newPay); `change` still carries it for a caller
// that passes one figure for both modes.
export function payRaise({ current, mode, change, newPay }) {
  if (mode === 'percent') {
    if (change < -100) throw new EngineInputError('below_min', 'change');
    const next = current * (1 + change / 100);
    return { values: { current: round(current), next: round(next), difference: round(next - current), percent: round(change, 2) } };
  }
  if (current <= 0) throw new EngineInputError('below_min', 'current');
  const next = newPay ?? change;
  return { values: { current: round(current), next: round(next), difference: round(next - current), percent: round(((next - current) / current) * 100, 2) } };
}

// Engine: overtime pay with the reader's multiplier.
export function overtimePay({ rate, regularHours, overtimeHours, multiplier }) {
  const regular = rate * regularHours;
  const overtime = rate * overtimeHours * multiplier;
  return { values: { regular: round(regular), overtime: round(overtime), total: round(regular + overtime), overtimeRate: round(rate * multiplier) }, assumptions: ['The multiplier is the one in your contract or law; 1.5 is only a common example.'] };
}

// ---- HOUSING -------------------------------------------------------------

// Engine: rent increase, monthly and yearly effect. The new rent comes in its
// own field (newRent), or in `change` from a caller that passes one figure.
export function rentIncrease({ rent, mode, change, newRent }) {
  const next = mode === 'percent' ? rent * (1 + change / 100) : newRent ?? change;
  if (mode === 'percent' && change < -100) throw new EngineInputError('below_min', 'change');
  const pct = rent > 0 ? ((next - rent) / rent) * 100 : null;
  return { values: { current: round(rent), next: round(next), monthlyDifference: round(next - rent), yearlyDifference: round((next - rent) * 12), percent: pct === null ? null : round(pct, 2) } };
}

// Engine: cash needed to move in. The deposit is refundable and kept apart.
export function moveInCash({ rent, depositMonths, advanceMonths, fees }) {
  const deposit = rent * depositMonths;
  const advance = rent * advanceMonths;
  const total = sumCents([deposit, advance, fees]);
  return { values: { deposit: round(deposit), advance: round(advance), fees: round(fees), total, nonRefundable: sumCents([advance, fees]) }, assumptions: ['The deposit is refundable under your lease; advance rent and fees are spent.', 'Legal caps on deposits differ by country and are not applied here.'] };
}

// ---- MOBILITY_COST -------------------------------------------------------

export const LITRES_PER_US_GALLON = 3.785411784;
export const LITRES_PER_UK_GALLON = 4.54609;
export const KM_PER_MILE = 1.609344;

// Fuel economy in any common unit to L/100 km and back.
export function toLitresPer100km(value, unit) {
  if (!(value > 0)) throw new EngineInputError('below_min', 'economy');
  switch (unit) {
    case 'l100km': return value;
    case 'kml': return 100 / value;
    case 'mpg_us': return (100 * LITRES_PER_US_GALLON) / (value * KM_PER_MILE);
    case 'mpg_uk': return (100 * LITRES_PER_UK_GALLON) / (value * KM_PER_MILE);
    default: throw new EngineInputError('invalid_option', 'unit');
  }
}

export function fromLitresPer100km(l100, unit) {
  switch (unit) {
    case 'l100km': return l100;
    case 'kml': return 100 / l100;
    case 'mpg_us': return (100 * LITRES_PER_US_GALLON) / (l100 * KM_PER_MILE);
    case 'mpg_uk': return (100 * LITRES_PER_UK_GALLON) / (l100 * KM_PER_MILE);
    default: throw new EngineInputError('invalid_option', 'unit');
  }
}

// Engine: fuel economy conversion.
export function fuelEconomy({ value, unit }) {
  const l = toLitresPer100km(value, unit);
  return { values: { l100km: round(l, 2), kml: round(100 / l, 2), mpgUs: round(fromLitresPer100km(l, 'mpg_us'), 1), mpgUk: round(fromLitresPer100km(l, 'mpg_uk'), 1) } };
}

// Engine: electric against petrol or diesel for one trip, energy at the
// reader's tariff and fuel at the reader's price.
// The verdict compares the amounts as shown (to the cent), so it never says one is cheaper by 0.00.
export function evVsFuel({ distanceKm, kwhPer100km, tariff, chargingLossPct, l100km, fuelPrice }) {
  const kwh = (distanceKm * kwhPer100km) / 100 / (1 - chargingLossPct / 100);
  const evCost = kwh * tariff;
  const litres = (distanceKm * l100km) / 100;
  const fuelCost = litres * fuelPrice;
  return { values: { kwh: round(kwh, 1), evCost: round(evCost), litres: round(litres, 1), fuelCost: round(fuelCost), difference: round(fuelCost - evCost), saving: round(Math.abs(fuelCost - evCost)), cheaper: round(evCost) < round(fuelCost) ? 'ev' : round(evCost) > round(fuelCost) ? 'fuel' : 'equal' }, assumptions: ['Charging loss is energy drawn from the grid that does not reach the battery.', 'Maintenance, tolls and purchase price are not included.'] };
}

// Engine: range on the fuel in the tank, keeping a reserve.
// The tank and reserve come in litres; `gallon` ('us' or 'uk') says the reader
// gave them in that gallon, and the usable fuel is shown in it. With less fuel
// than the reserve (the fuel light is on), the range uses all of it and says so.
export function fuelRange({ litres, l100km, reserveLitres, gallon = null }) {
  const warnings = [];
  let usable = litres - reserveLitres;
  if (usable < 0) { usable = litres; warnings.push('reserve_above_tank'); }
  const km = (usable * 100) / l100km;
  const per = gallon === 'us' ? LITRES_PER_US_GALLON : gallon === 'uk' ? LITRES_PER_UK_GALLON : null;
  return {
    values: { km: round(km, 0), miles: round(km / KM_PER_MILE, 0), usableLitres: per ? null : round(usable, 1), usableGallons: per ? { n: round(usable / per, 1), u: gallon === 'us' ? 'US gal' : 'UK gal' } : null, l100km: round(l100km, 2) },
    warnings,
  };
}

// Engine: one car shared against everyone driving alone.
export function carpool({ distanceKm, l100km, fuelPrice, tolls, parking, people }) {
  const fuel = (distanceKm * l100km * fuelPrice) / 100;
  const total = fuel + tolls + parking;
  const perPerson = total / people;
  return { values: { fuel: round(fuel), total: round(total), perPerson: round(perPerson), savingPerPerson: round(total - perPerson), soloTotal: round(total * people) }, assumptions: ['"Alone" means each person drives the same trip in a similar car and pays the same tolls and parking.'] };
}

// Engine: mileage reimbursement at the reader's rate.
export function mileage({ distance, rate, trips }) {
  return { values: { total: round(distance * rate * trips), distance: round(distance * trips, 1) }, assumptions: ['The rate per km or mile is the one your employer or tax authority sets; none is assumed.'] };
}

// Engine: electricity cost for an appliance or a home. In appliance mode the
// kWh come from the power and the running time: W x hours a day x days / 1,000.
export function electricityCost({ mode = 'kwh', kwh, watts, hoursPerDay, tariff, fixedFee, days }) {
  if (mode !== 'kwh' && mode !== 'appliance') throw new EngineInputError('invalid_option', 'mode');
  if (mode === 'appliance') {
    if (!(watts >= 0)) throw new EngineInputError('below_min', 'watts');
    if (!(hoursPerDay >= 0)) throw new EngineInputError('below_min', 'hoursPerDay');
    if (hoursPerDay > 24) throw new EngineInputError('above_max', 'hoursPerDay');
  }
  const used = mode === 'appliance' ? (watts * hoursPerDay * days) / 1000 : kwh;
  const energy = used * tariff;
  const fixed = fixedFee * days;
  return { values: { energy: round(energy), fixed: round(fixed), total: round(energy + fixed), perKwh: used > 0 ? round((energy + fixed) / used, 4) : null, kwhUsed: mode === 'appliance' ? round(used, 3) : null } };
}

// ---- BUDGET --------------------------------------------------------------

// Engine: a line-item budget with a reserve. Quantities times the reader's
// prices; the reserve is a percentage on top. Used by the trip, per diem,
// study abroad and medical trip modes.
export function lineBudget({ items, reservePct, people }) {
  const lines = items.map((it) => ({ label: it.label, amount: round(it.quantity * it.price) }));
  const base = sumCents(lines.map((l) => l.amount));
  const reserve = round((base * reservePct) / 100);
  const total = sumCents([base, reserve]);
  return { values: { lines, base, reserve, total, perPerson: people > 0 ? round(total / people) : null } };
}

// Engine: tip and split a bill.
export function tipSplit({ bill, tipPct, people, roundUp }) {
  const tip = (bill * tipPct) / 100;
  const total = bill + tip;
  let each = total / people;
  if (roundUp) each = Math.ceil(each);
  return { values: { tip: round(tip), total: round(total), each: round(each), collected: round(each * people) } };
}

// Engine: per diem allowance over a trip, with partial first and last days.
export function perDiem({ days, rate, partialFactor, partialDays }) {
  if (partialDays > days) throw new EngineInputError('above_max', 'partialDays');
  const full = days - partialDays;
  const total = rate * full + rate * partialFactor * partialDays;
  return { values: { total: round(total), fullDays: full, partialDays }, assumptions: ['The daily rate and the partial-day factor are the ones your employer or tax authority sets.'] };
}

// ---- COMPARE -------------------------------------------------------------

// Engine: value of a loyalty point redemption.
export function pointsValue({ cashPrice, awardFees, points }) {
  const value = (cashPrice - awardFees) / points;
  return { values: { perPoint: round(value, 4), centsPerPoint: round(value * 100, 2), perThousand: round(value * 1000, 2), saved: round(cashPrice - awardFees) }, warnings: value < 0 ? ['fees_above_cash_price'] : [] };
}

// Letter grades on the 4.0 scale, as Indiana University Indianapolis publishes
// its official grading system (A+ to F); schools differ (source gpaLetterScale).
export const GPA_LETTER_POINTS = { 'A+': 4, A: 4, 'A-': 3.7, 'B+': 3.3, B: 3, 'B-': 2.7, 'C+': 2.3, C: 2, 'C-': 1.7, 'D+': 1.3, D: 1, 'D-': 0.7, F: 0 };

// Engine: weighted average of grades with credit weights, on the reader's
// scale or from letter grades; with a previous GPA and its credits, the
// cumulative GPA as well.
export function weightedAverage({ scale = 'points', items, letterItems, prevGpa = 0, prevCredits = 0 }) {
  if (scale !== 'points' && scale !== 'letter') throw new EngineInputError('invalid_option', 'scale');
  const letter = scale === 'letter';
  const rows = letter ? letterItems.map((it, i) => {
    if (!(it.letter in GPA_LETTER_POINTS)) throw new EngineInputError('invalid_option', `letterItems.${i}.letter`);
    return { grade: GPA_LETTER_POINTS[it.letter], weight: it.weight };
  }) : items;
  const w = rows.reduce((a, it) => a + it.weight, 0);
  if (w <= 0) throw new EngineInputError('below_min', letter ? 'letterItems' : 'items');
  const sum = rows.reduce((a, it) => a + it.grade * it.weight, 0);
  const cumulative = prevCredits > 0 ? (sum + prevGpa * prevCredits) / (w + prevCredits) : null;
  return {
    values: { average: round(sum / w, 3), totalWeight: round(w, 2), cumulative: cumulative === null ? null : round(cumulative, 3) },
    assumptions: [letter ? 'Letter grades on the 4.0 scale: A+ and A 4.0, A- 3.7, B+ 3.3, B 3.0, B- 2.7, C+ 2.3, C 2.0, C- 1.7, D+ 1.3, D 1.0, D- 0.7, F 0. Your school may use another scale.' : 'The grade scale is yours; no conversion between national systems is made.'],
  };
}

// Engine: package price against paying item by item.
// The verdict compares the totals as shown (to the cent), so it never says one is cheaper by 0.00.
export function breakEven({ packagePerDay, days, unitPrice, unitsPerDay }) {
  const pkg = packagePerDay * days;
  const payAsYouGo = unitPrice * unitsPerDay * days;
  const breakEvenUnits = unitPrice > 0 ? packagePerDay / unitPrice : null;
  return { values: { packageTotal: round(pkg), payAsYouGo: round(payAsYouGo), difference: round(payAsYouGo - pkg), saving: round(Math.abs(payAsYouGo - pkg)), breakEvenUnitsPerDay: breakEvenUnits === null ? null : round(breakEvenUnits, 2), better: round(pkg) < round(payAsYouGo) ? 'package' : round(pkg) > round(payAsYouGo) ? 'pay-as-you-go' : 'equal' } };
}

// Engine: compare up to five quotes the reader enters, normalising each to one
// currency at a rate the reader gives (1 when it is already in that currency).
export function compareQuotes({ quotes }) {
  const rows = quotes.map((q) => ({ label: q.label, total: round((q.price + q.travel + q.stay) * q.rate) }));
  const sorted = [...rows].sort((a, b) => a.total - b.total);
  const low = sorted[0].total;
  return { values: { rows: rows.map((r) => ({ ...r, aboveLowest: round(r.total - low) })), lowest: sorted[0].label }, assumptions: ['Only the quotes you enter are compared. Nothing about the provider, the treatment or the outcome is assessed.'] };
}
