// Unit conversions every tool can share, with exact definitions:
//   1 mile = 1.609344 km (international mile, 1959), 1 inch = 2.54 cm,
//   1 US gallon = 3.785411784 L, 1 imperial gallon = 4.54609 L,
//   1 pound = 0.45359237 kg, 1 nautical mile = 1.852 km,
//   Fahrenheit = Celsius x 9/5 + 32.
// Fuel economy units are inverses (distance per volume against volume per
// distance) and go through L/100 km. A conversion between two kinds throws.

const LINEAR = {
  length: { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.344, nmi: 1852, ft: 0.3048, in: 0.0254, yd: 0.9144 },
  volume: { l: 1, ml: 0.001, m3: 1000, 'gal-us': 3.785411784, 'gal-uk': 4.54609, ft3: 28.316846592 },
  mass: { kg: 1, g: 0.001, t: 1000, lb: 0.45359237, oz: 0.028349523125 },
  area: { m2: 1, km2: 1e6, ha: 1e4, ft2: 0.09290304, acre: 4046.8564224 },
  speed: { kmh: 1, mph: 1.609344, ms: 3.6, kn: 1.852 },
};
const FUEL = ['l100km', 'kmpl', 'mpg-us', 'mpg-uk'];
const TEMP = ['C', 'F', 'K'];

export function kindOf(unit) {
  for (const [kind, table] of Object.entries(LINEAR)) if (unit in table) return kind;
  if (FUEL.includes(unit)) return 'fuelEconomy';
  if (TEMP.includes(unit)) return 'temperature';
  return null;
}

const toL100 = (v, u) => (u === 'l100km' ? v : u === 'kmpl' ? 100 / v : u === 'mpg-us' ? (100 * 3.785411784) / (v * 1.609344) : (100 * 4.54609) / (v * 1.609344));
const fromL100 = (v, u) => (u === 'l100km' ? v : u === 'kmpl' ? 100 / v : u === 'mpg-us' ? (100 * 3.785411784) / (v * 1.609344) : (100 * 4.54609) / (v * 1.609344));
const toC = (v, u) => (u === 'C' ? v : u === 'F' ? ((v - 32) * 5) / 9 : v - 273.15);
const fromC = (v, u) => (u === 'C' ? v : u === 'F' ? (v * 9) / 5 + 32 : v + 273.15);

export function convert(value, from, to) {
  if (from === to) return value;
  const k = kindOf(from);
  if (!k || k !== kindOf(to)) throw new Error(`cannot convert ${from} to ${to}`);
  if (k === 'fuelEconomy') return value > 0 ? fromL100(toL100(value, from), to) : NaN;
  if (k === 'temperature') return fromC(toC(value, from), to);
  return (value * LINEAR[k][from]) / LINEAR[k][to];
}

export const UNITS = { ...Object.fromEntries(Object.entries(LINEAR).map(([k, t]) => [k, Object.keys(t)])), fuelEconomy: FUEL, temperature: TEMP };
