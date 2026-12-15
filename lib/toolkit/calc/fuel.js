// Road trip fuel cost.
//
//   fuel used (litres) = distance (km) x consumption (L/100 km) / 100
//   fuel cost          = fuel used x price per litre
//
// Miles and miles per gallon are converted to the metric figures first, with
// the exact definitions: 1 mile = 1.609344 km, 1 US gallon = 3.785411784 L,
// 1 imperial gallon = 4.54609 L. Electric cars use kWh/100 km and a price per
// kWh in place of litres.

export const KM_PER_MILE = 1.609344;
export const L_PER_US_GAL = 3.785411784;
export const L_PER_UK_GAL = 4.54609;

export function toLitresPer100Km(value, unit) {
  if (!(value > 0)) return null;
  switch (unit) {
    case 'l100km': return value;
    case 'kmpl': return 100 / value;
    case 'mpg-us': return (100 * L_PER_US_GAL) / (value * KM_PER_MILE);
    case 'mpg-uk': return (100 * L_PER_UK_GAL) / (value * KM_PER_MILE);
    case 'kwh100km': return value; // energy, same arithmetic
    case 'kwh100mi': return value / KM_PER_MILE;
    default: return null;
  }
}

export function toKm(distance, unit) {
  return unit === 'mi' ? distance * KM_PER_MILE : distance;
}

// Price per litre (or per kWh) from a price per gallon when needed.
export function pricePerLitre(price, unit) {
  if (unit === 'per-us-gal') return price / L_PER_US_GAL;
  if (unit === 'per-uk-gal') return price / L_PER_UK_GAL;
  return price;
}

export function tripCost({ distance, distanceUnit = 'km', consumption, consumptionUnit = 'l100km', price, priceUnit = 'per-l', roundTrip = false, people = 1, extras = 0 }) {
  const km = toKm(distance, distanceUnit) * (roundTrip ? 2 : 1);
  const per100 = toLitresPer100Km(consumption, consumptionUnit);
  const unitPrice = pricePerLitre(price, priceUnit);
  if (!(km >= 0) || per100 === null || !(unitPrice >= 0) || !(people >= 1)) return null;
  const quantity = (km * per100) / 100;
  const fuel = quantity * unitPrice;
  const total = fuel + Math.max(0, extras || 0);
  return {
    km,
    quantity, // litres, or kWh for an electric car
    fuelCost: fuel,
    extras: Math.max(0, extras || 0),
    total,
    perPerson: total / people,
    per100km: (per100 * unitPrice),
    perKm: km > 0 ? total / km : 0,
  };
}
