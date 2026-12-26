// Converter family: hubs, any unit to any unit of one dimension (see buildHubTool in ../convert.js).
export const HUB_SPECS = [
  {
    id: 'V0056', slug: 'length-converter', hub: true, cat: 'everyday', dim: 'length', A: 'Length',
    units: ['m', 'cm', 'mm', 'km', 'in', 'ft', 'yd', 'mi', 'nmi'], from: 'ft', to: 'cm', value: 6, compound: 'feetInches',
    title: 'Length Converter (m, cm, mm, km, in, ft, yd) | LIVDAR',
    description: 'Convert any length between metric and US units: meters, centimeters, millimeters, kilometers, inches, feet and yards, with every unit at once.',
    answer: 'Pick the unit you have and the unit you need: 6 ft is 182.88 cm, 180 cm is about 5.91 ft (5 ft 10.9 in), 12 in is exactly 304.8 mm and 100 m is about 109.4 yd. Every unit is defined from the meter, with 1 in = 2.54 cm exactly, so the results are exact before rounding.',
    limits: ['Heights and furniture sizes are usually rounded at the source; a result to the millimeter does not make the original measurement that precise.', 'Distances between places are better handled by a distance or route tool, since roads are longer than the straight line.'],
    examples: [['height', '6 ft in cm', 6, 'ft', 'cm'], ['cm180', '180 cm in feet', 180, 'cm', 'ft'], ['track', '100 m in yards', 100, 'm', 'yd']],
    cta: 'move', cta2: 'areas', related: ['unit-converter', 'feet-to-meters', 'cm-to-inches', 'inches-to-mm'],
  },
  {
    id: 'V0057', slug: 'volume-converter', hub: true, cat: 'everyday', dim: 'volume', A: 'Volume',
    units: ['l', 'ml', 'cl', 'm3', 'galUs', 'galUk', 'qtUs', 'qtUk', 'pintUs', 'pintUk', 'cupUs', 'flozUs', 'flozUk', 'tbspUs', 'tspUs', 'ft3', 'in3'], from: 'l', to: 'galUs', value: 10,
    sourceIds: ['ukImperialCapacity'], sources: [{ name: 'UK Weights and Measures Act 1985, Schedule 1: the imperial gallon, quart, pint and fluid ounce', url: 'https://www.legislation.gov.uk/ukpga/1985/72/schedule/1' }],
    title: 'Volume Converter (liters, gallons, cups, fl oz, ml) | LIVDAR',
    description: 'Convert any volume between liters, milliliters, cubic meters and US or UK gallons, quarts, pints, cups, fluid ounces and spoons, all at once.',
    answer: 'Pick the unit you have and the unit you need: 2 liters is about 8.45 US cups, a 12 fl oz can is about 355 ml, a 750 ml bottle is about 25.4 US fl oz and 1 m³ is about 264.2 US gallons. A UK gallon is 4.546 L, about 20% more than the 3.785 L US gallon, so choose the right one.',
    method: ['Imperial quarts, pints and fluid ounces are 1/4, 1/8 and 1/160 of the imperial gallon of 4.54609 L, as the UK Weights and Measures Act 1985 defines them; cubic feet and inches follow from 1 in = 2.54 cm.'],
    limits: ['US and UK gallons, pints and fluid ounces differ; recipes and fuel figures from the UK use the imperial units.', 'Cups and spoons measure volume; for flour or sugar by weight, use a converter that asks for the ingredient.'],
    examples: [['l2', '2 L in cups', 2, 'l', 'cupUs'], ['can', '12 fl oz in ml', 12, 'flozUs', 'ml'], ['wine', '750 ml in fl oz', 750, 'ml', 'flozUs']],
    cta: 'stay', cta2: 'move', related: ['unit-converter', 'liters-to-gallons', 'ml-to-oz', 'grams-to-cups-converter'],
  },
];
