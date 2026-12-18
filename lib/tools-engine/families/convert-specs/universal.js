// The general unit converter (measured: "unit converter", BACKLOG_E round E).
export const UNIVERSAL_SPECS = [
  {
    id: 'V0058', slug: 'unit-converter', universal: true, cat: 'everyday',
    name: 'Unit converter', line: 'Any unit to every unit of the same kind',
    title: 'Unit Converter: length, weight, volume, temperature and more | LIVDAR',
    description: 'Convert length, weight, volume, area, temperature, speed, pressure and power: enter a value, pick its unit and see every unit of that kind at once.',
    h1: 'Unit converter',
    intro: 'Enter a value and the unit it is in; every unit of the same kind is listed, with the usual metric or US equivalent first.',
    value: 10, from: 'length.m',
    answer: 'Enter the number and its unit, and the converter lists every unit of the same kind. 10 m is 32.81 ft, 180 cm is 70.87 in (5 ft 10.9 in), 5 kg is 11.02 lb, 2 L is 0.528 US gallon, 100 km/h is 62.14 mph, 2.2 bar is 31.91 psi and 30 °C is 86 °F. Lengths, weights and volumes are exact multiples of a base unit; temperature is converted through kelvin, because its scales start at different zeros.',
    method: [
      'Every unit except temperature is defined by an exact factor to the base unit of its kind (metre, kilogram, litre, square metre, km/h, kPa, kW), as listed by NIST (SP 811, Appendix B): for example 1 in = 2.54 cm, 1 lb = 0.45359237 kg and 1 US gal = 3.785411784 L. The value is converted to the base unit and then to every other unit.',
      'Temperature is converted through kelvin: K = °C + 273.15 and °F = °C x 9/5 + 32. Values below absolute zero are refused.',
      'The headline shows the usual counterpart in the other system (metres to feet, kilograms to pounds, litres to US gallons, °C to °F and back); the table shows every unit of the same kind. Only the display is rounded.',
    ],
    limits: [
      'Gallons, pints, cups and fluid ounces are US measures unless the unit says UK; the UK gallon is about 20% larger than the US gallon.',
      'Units of different kinds cannot be converted into each other: grams to millilitres needs the density of the ingredient, which a kitchen converter handles.',
    ],
    examples: [['length', '10 metres in feet', 10, 'length.m'], ['weight', '5 kg in pounds', 5, 'mass.kg'], ['temp', '30 °C in Fahrenheit', 30, 'temperature.c']],
    cta: 'stay', cta2: 'move', related: ['length-converter', 'volume-converter', 'celsius-to-fahrenheit', 'kg-to-lbs', 'grams-to-cups-converter'],
  },
];
