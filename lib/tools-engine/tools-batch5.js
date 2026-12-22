// Batch 5 of the Universal Tools Engine registry: tools found by the discovery
// pass of 2026-12-17, outside the 358 candidates of the first research. Ids use
// the D prefix (discovery) so they never collide with the T research ids.
//
// Evidence: DataForSEO Google Ads volume and Labs keyword difficulty measured on
// 2026-12-17 (US), stored in the private seo-data repository
// (data-research/2026-12-17-master-microtools/discovery-2026-12-17/). The
// figures are not repeated here: this repository is public.
//
// The family is metric and US or imperial conversion: what a traveller or a
// newcomer meets on a forecast, a road sign, a luggage scale, a fuel pump or a
// tyre sticker. One page per dimension, both directions on the same page, so
// "km to miles" and "miles to km" never compete with each other.
//
// Every entry is HOLD (preview only, noindex, not in the sitemap, not routed in
// production) until the owner approves it.

import { schemaField as f } from './core.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const NIST = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };
const base = (o) => ({
  status: 'HOLD', researchDecision: 'DISCOVERY_2026_12_17_MEASURED', riskClass: 'low', batch: 5,
  family: 'units', engineId: 'UNITS', sourceIds: ['nistUnits'], sources: [NIST],
  ...o,
});
const nearbyTable = (fromLabel, toLabel) => ({ path: 'nearby', columns: [{ path: 'from', label: fromLabel, format: 'qty' }, { path: 'to', label: toLabel, format: 'qty' }] });
const qty = (path, label) => ({ path, format: 'qty', label });
const EXACT = 'Factors are exact by definition (international yard and pound, 1959; US and imperial gallons), as listed by NIST; the result is rounded for display only.';

export function batch5Tools() {
  return [
    base({
      id: 'D0001', category: 'travel', slug: 'celsius-to-fahrenheit', fn: 'temperatureConvert',
      name: 'Celsius to Fahrenheit', line: '°C, °F and kelvin, both ways',
      title: 'Celsius to Fahrenheit Converter (and °F to °C) | LIVDAR',
      description: 'Convert Celsius to Fahrenheit and Fahrenheit to Celsius instantly, with kelvin, nearby values and what the temperature feels like on a trip.',
      h1: 'Celsius to Fahrenheit converter',
      intro: 'Enter a temperature and pick its scale.',
      inputs: [
        f('value', 'number', { label: 'Temperature', default: 20, min: -459.67, max: 10000 }),
        f('from', 'select', { label: 'From', default: 'c', options: opts([['c', 'Celsius (°C)'], ['f', 'Fahrenheit (°F)'], ['k', 'Kelvin (K)']]) }),
      ],
      output: { headline: qty('headline', 'Converted'), stats: [qty('c', 'Celsius'), qty('f', 'Fahrenheit'), qty('k', 'Kelvin'), { path: 'feel', format: 'tempFeel', label: 'On a trip' }], table: nearbyTable('Entered', 'Converted') },
      answer: 'To convert Celsius to Fahrenheit, multiply by 9/5 and add 32: 20 °C is 68 °F. To go back, subtract 32 and multiply by 5/9: 86 °F is 30 °C. A quick estimate is double the Celsius figure and add 30, which is close between 0 and 30 °C.',
      method: ['°F = °C x 9/5 + 32; °C = (°F - 32) x 5/9; K = °C + 273.15.', 'The "on a trip" label is a plain band of the air temperature in °C (below 0, 0 to 10, 10 to 18, 18 to 25, 25 to 32, above 32), not a forecast or a comfort index.'],
      limits: ['Air temperature alone; wind and humidity change how it feels.', 'Kelvin is an absolute scale: nothing goes below 0 K (-273.15 °C).'],
      examples: [{ id: 'room', title: '20 °C', input: { value: 20, from: 'c' } }, { id: 'hot', title: '95 °F', input: { value: 95, from: 'f' } }, { id: 'fever', title: '38 °C', input: { value: 38, from: 'c' } }, { id: 'f180', title: '180 °F', input: { value: 180, from: 'f' } }, { id: 'oven250', title: '250 °C', input: { value: 250, from: 'c' } }, { id: 'oven350f', title: '350 °F', input: { value: 350, from: 'f' } }],
      cta: 'pulse', cta2: 'stay', related: ['where-to-go-by-weather', 'packing-list-generator', 'km-to-miles'],
    }),
    base({
      id: 'D0002', category: 'transport', slug: 'km-to-miles', fn: 'distanceConvert',
      name: 'Km to Miles', line: 'Kilometres, miles and nautical miles',
      title: 'Km to Miles Converter (and Miles to Km) | LIVDAR',
      description: 'Convert kilometres to miles and miles to kilometres, with nautical miles and metres. Read road signs, running routes and flight distances abroad.',
      h1: 'Km to miles converter',
      intro: 'Enter a distance and pick its unit.',
      inputs: [
        f('value', 'number', { label: 'Distance', default: 100, min: 0, max: 100000000 }),
        f('from', 'select', { label: 'From', default: 'km', options: opts([['km', 'Kilometres (km)'], ['mi', 'Miles (mi)'], ['nmi', 'Nautical miles (nmi)'], ['m', 'Metres (m)'], ['ft', 'Feet (ft)'], ['yd', 'Yards (yd)']]) }),
      ],
      output: { headline: qty('headline', 'Converted'), stats: [qty('km', 'Kilometres'), qty('mi', 'Miles'), qty('nmi', 'Nautical miles'), qty('m', 'Metres'), qty('ft', 'Feet'), qty('yd', 'Yards')], table: nearbyTable('Entered', 'Converted') },
      answer: 'One mile is exactly 1.609344 kilometres, so to turn km into miles divide by 1.609344 (or multiply by about 0.6214): 100 km is 62.14 miles. To turn miles into km multiply by 1.609344: 26.2 miles is 42.16 km. A nautical mile, used at sea and in the air, is exactly 1.852 km.',
      method: ['miles = km / 1.609344; km = miles x 1.609344; nautical miles = km / 1.852.', EXACT],
      limits: ['A straight conversion: it does not turn a map distance into a road distance; use the driving time calculator for a route.'],
      examples: [{ id: '100', title: '100 km', input: { value: 100, from: 'km' } }, { id: 'marathon', title: '26.2 miles', input: { value: 26.2, from: 'mi' } }],
      cta: 'move', cta2: 'pulse', related: ['kph-to-mph', 'flight-distance-calculator', 'driving-time-calculator', 'road-trip-fuel-cost-calculator'],
    }),
    base({
      id: 'D0003', category: 'relocation', slug: 'cm-to-inches', fn: 'lengthConvert',
      name: 'Cm to Inches', line: 'cm, inches, feet and height',
      title: 'Cm to Inches and Feet to Meters Converter | LIVDAR',
      description: 'Convert centimetres to inches, inches to cm, feet to metres and a height to feet and inches. For luggage sizes, furniture, rooms and forms abroad.',
      h1: 'Cm to inches converter',
      intro: 'Enter a length and pick its unit. Heights are shown in feet and inches too.',
      inputs: [
        f('value', 'number', { label: 'Length', default: 175, min: 0, max: 100000000 }),
        f('from', 'select', { label: 'From', default: 'cm', options: opts([['cm', 'Centimetres (cm)'], ['in', 'Inches (in)'], ['m', 'Metres (m)'], ['ft', 'Feet (ft)'], ['mm', 'Millimetres (mm)'], ['yd', 'Yards (yd)']]) }),
      ],
      output: { headline: qty('headline', 'Converted'), stats: [{ path: 'feetInches', format: 'unitPair', label: 'Feet and inches' }, qty('cm', 'Centimetres'), qty('in', 'Inches'), qty('m', 'Metres'), qty('ft', 'Feet')], table: nearbyTable('Entered', 'Converted') },
      answer: 'An inch is exactly 2.54 cm, so divide centimetres by 2.54 to get inches: 55 cm is 21.65 in. A foot is exactly 0.3048 m, so multiply feet by 0.3048 to get metres: 6 ft is 1.83 m. A height of 175 cm is 5 ft 8.9 in.',
      method: ['in = cm / 2.54; cm = in x 2.54; m = ft x 0.3048; 1 ft = 12 in.', 'Feet and inches: whole feet, then the remaining inches to one decimal.', EXACT],
      limits: ['Clothing and shoe sizes are not lengths: brands size differently, so no size conversion is made here.'],
      examples: [{ id: 'height', title: '175 cm', input: { value: 175, from: 'cm' } }, { id: 'cabin', title: '55 cm cabin bag', input: { value: 55, from: 'cm' } }, { id: 'ft', title: '6 feet', input: { value: 6, from: 'ft' } }],
      cta: 'move', cta2: 'areas', related: ['baggage-size-calculator', 'moving-volume-calculator', 'kg-to-lbs'],
    }),
    base({
      id: 'D0004', category: 'travel', slug: 'kg-to-lbs', fn: 'massConvert',
      name: 'Kg to Lbs', line: 'Kilograms, pounds, stone, ounces',
      title: 'Kg to Lbs Converter (and Lbs to Kg, Stone) | LIVDAR',
      description: 'Convert kilograms to pounds and pounds to kilograms, with stone, ounces and grams. Check a 23 kg baggage allowance or a weight on a UK form.',
      h1: 'Kg to lbs converter',
      intro: 'Enter a weight and pick its unit.',
      inputs: [
        f('value', 'number', { label: 'Weight', default: 23, min: 0, max: 100000000 }),
        f('from', 'select', { label: 'From', default: 'kg', options: opts([['kg', 'Kilograms (kg)'], ['lb', 'Pounds (lb)'], ['st', 'Stone (st)'], ['oz', 'Ounces (oz)'], ['g', 'Grams (g)']]) }),
      ],
      output: { headline: qty('headline', 'Converted'), stats: [{ path: 'stonePounds', format: 'unitPair', label: 'Stone and pounds' }, qty('kg', 'Kilograms'), qty('lb', 'Pounds'), qty('oz', 'Ounces')], table: nearbyTable('Entered', 'Converted') },
      answer: 'A pound is exactly 0.45359237 kg, so divide kilograms by 0.45359237 (or multiply by about 2.2046) to get pounds: 23 kg, a common checked bag allowance, is 50.71 lb. To turn pounds into kilograms multiply by 0.45359237: 50 lb is 22.68 kg. A stone is 14 lb.',
      method: ['lb = kg / 0.45359237; kg = lb x 0.45359237; 1 st = 14 lb; 1 lb = 16 oz.', EXACT],
      limits: ['Airlines set their own allowances and round them differently (23 kg and 50 lb are not the same limit); check your booking.'],
      examples: [{ id: 'bag', title: '23 kg bag', input: { value: 23, from: 'kg' } }, { id: 'lb', title: '50 lb', input: { value: 50, from: 'lb' } }, { id: 'st', title: '11 stone', input: { value: 11, from: 'st' } }, { id: 'kg55', title: '55 kg', input: { value: 55, from: 'kg' } }],
      cta: 'move', cta2: 'stay', related: ['baggage-size-calculator', 'pack-weight-calculator', 'cm-to-inches'],
    }),
    base({
      id: 'D0005', category: 'transport', slug: 'liters-to-gallons', fn: 'volumeConvert',
      name: 'Liters to Gallons', line: 'Litres, US and imperial gallons',
      title: 'Liters to Gallons Converter: US and UK Gallons | LIVDAR',
      description: 'Convert litres to US or imperial gallons and gallons to litres, with fluid ounces. Compare a fuel tank, a fuel price or a drink size abroad.',
      h1: 'Liters to gallons converter',
      intro: 'Enter a volume and pick its unit.',
      inputs: [
        f('value', 'number', { label: 'Volume', default: 50, min: 0, max: 100000000 }),
        f('from', 'select', { label: 'From', default: 'l', options: opts([['l', 'Litres (L)'], ['galUs', 'US gallons'], ['galUk', 'Imperial (UK) gallons'], ['ml', 'Millilitres (mL)'], ['flozUs', 'US fluid ounces'], ['qtUs', 'US quarts']]) }),
      ],
      output: { headline: qty('headline', 'Converted'), stats: [qty('l', 'Litres'), qty('galUs', 'US gallons'), qty('galUk', 'Imperial gallons'), qty('flozUs', 'US fluid ounces'), qty('qtUs', 'US quarts')], table: nearbyTable('Entered', 'Converted') },
      answer: 'A US gallon is exactly 3.785411784 litres and an imperial (UK) gallon is exactly 4.54609 litres, so the two differ by about 20%. A 50 litre fuel tank holds 13.21 US gallons or 11 imperial gallons. To compare fuel prices, multiply a price per litre by 3.785 for the US gallon price.',
      method: ['US gal = L / 3.785411784; UK gal = L / 4.54609; US fl oz = mL / 29.5735295625.', EXACT],
      limits: ['US and imperial gallons are different units: check which one a price or a tank size uses.'],
      examples: [{ id: 'tank', title: '50 L tank', input: { value: 50, from: 'l' } }, { id: 'us', title: '10 US gallons', input: { value: 10, from: 'galUs' } }],
      cta: 'move', cta2: 'pulse', related: ['road-trip-fuel-cost-calculator', 'fuel-range-calculator', 'km-to-miles', 'barrels-to-liters'],
    }),
    base({
      id: 'D0006', category: 'transport', slug: 'kph-to-mph', fn: 'speedConvert',
      name: 'Km/h to Mph', line: 'Speed limits both ways',
      title: 'Km/h to Mph Converter (and Mph to Km/h) | LIVDAR',
      description: 'Convert km/h to mph and mph to km/h, with metres per second and knots. Read speed limits and car speedometers when you drive abroad.',
      h1: 'Km/h to mph converter',
      intro: 'Enter a speed and pick its unit.',
      inputs: [
        f('value', 'number', { label: 'Speed', default: 130, min: 0, max: 100000 }),
        f('from', 'select', { label: 'From', default: 'kmh', options: opts([['kmh', 'Kilometres per hour (km/h)'], ['mph', 'Miles per hour (mph)'], ['ms', 'Metres per second (m/s)'], ['kn', 'Knots (kn)']]) }),
      ],
      output: { headline: qty('headline', 'Converted'), stats: [qty('kmh', 'km/h'), qty('mph', 'mph'), qty('ms', 'm/s'), qty('kn', 'Knots')], table: nearbyTable('Entered', 'Converted') },
      answer: 'To convert km/h to mph divide by 1.609344: a 130 km/h motorway limit is 80.78 mph, and 50 km/h in town is 31.07 mph. To convert mph to km/h multiply by 1.609344: 70 mph is 112.65 km/h. One knot is exactly 1.852 km/h.',
      method: ['mph = km/h / 1.609344; km/h = mph x 1.609344; m/s = km/h / 3.6; knots = km/h / 1.852.', EXACT],
      limits: ['Speed limits are set by each country and road; this converts numbers, it does not state a limit.'],
      examples: [{ id: '130', title: '130 km/h', input: { value: 130, from: 'kmh' } }, { id: '70', title: '70 mph', input: { value: 70, from: 'mph' } }],
      cta: 'move', cta2: 'stay', related: ['km-to-miles', 'driving-side-by-country', 'car-rental-cost-calculator'],
    }),
    base({
      id: 'D0007', category: 'transport', slug: 'psi-to-bar', fn: 'pressureConvert',
      name: 'PSI to Bar', line: 'Tyre pressure in psi, bar, kPa',
      title: 'PSI to Bar Converter for Tyre Pressure | LIVDAR',
      description: 'Convert tyre pressure from psi to bar and bar to psi, with kPa. Set the pressure on a rental car or at a foreign petrol station pump.',
      h1: 'PSI to bar converter',
      intro: 'Enter a pressure and pick its unit, as printed on the door sticker or the pump.',
      inputs: [
        f('value', 'number', { label: 'Pressure', default: 32, min: 0, max: 100000 }),
        f('from', 'select', { label: 'From', default: 'psi', options: opts([['psi', 'Pounds per square inch (psi)'], ['bar', 'Bar'], ['kpa', 'Kilopascals (kPa)'], ['atm', 'Standard atmospheres (atm)']]) }),
      ],
      output: { headline: qty('headline', 'Converted'), stats: [qty('psi', 'psi'), qty('bar', 'bar'), qty('kpa', 'kPa')], table: nearbyTable('Entered', 'Converted') },
      answer: 'One psi is 6.894757 kPa and one bar is exactly 100 kPa, so 1 bar is 14.5038 psi. A typical car tyre at 32 psi is 2.21 bar, and 2.5 bar is 36.26 psi. Tyre gauges show pressure above the air around you, so no atmosphere is added.',
      method: ['psi to kPa: x 6.894757293168 (pound-force per square inch, from the exact pound and inch and standard gravity); bar = kPa / 100.', EXACT],
      limits: ['Use the pressure on the car\'s door or manual for its load; this converts the number only.'],
      examples: [{ id: '32', title: '32 psi', input: { value: 32, from: 'psi' } }, { id: '2.5', title: '2.5 bar', input: { value: 2.5, from: 'bar' } }],
      cta: 'move', cta2: 'stay', related: ['car-rental-cost-calculator', 'kph-to-mph', 'liters-to-gallons'],
    }),
  ];
}
