// Converter family: reference specs (see ../convert.js for the fields).
export const SAMPLE_SPECS = [
  {
    id: 'V0001', slug: 'cups-to-quarts', cat: 'everyday', dim: 'volume', a: 'cupUs', b: 'qtUs', also: ['l', 'flozUs'],
    A: 'Cups', B: 'Quarts', value: 4,
    description: 'Convert US cups to quarts and quarts to cups for soups, stock, canning and big batch recipes, with litres and fluid ounces and a table of values.',
    answer: 'A US quart holds exactly 4 US cups, so divide cups by 4 to get quarts: 4 cups is 1 qt and 6 cups of stock is 1.5 qt. The other way, multiply quarts by 4: a 2 quart slow cooker holds 8 cups, about 1.89 litres.',
    limits: ['A UK or Australian recipe cup is 250 ml and an imperial quart 1.137 L; both are larger than the US units used here.', 'Dry ingredients measured by the cup depend on how they are packed; weigh them for baking.'],
    examples: [['c4', '4 cups', 4, 'cupUs'], ['stock', '6 cups of stock', 6, 'cupUs'], ['cooker', '2 qt slow cooker', 2, 'qtUs']],
    cta: 'stay', cta2: 'move', related: ['ml-to-quarts', 'oz-to-cups', 'liters-to-quarts'],
  },
  {
    id: 'V0002', slug: 'celsius-to-kelvin', cat: 'everyday', dim: 'temperature', a: 'c', b: 'k', also: ['f'],
    A: 'Celsius', B: 'Kelvin', value: 25,
    description: 'Convert degrees Celsius to kelvin and kelvin to Celsius for science homework, lab work, colour temperature and weather data, with Fahrenheit too.',
    answer: 'Add 273.15 to a Celsius temperature to get kelvin: 25 °C is 298.15 K, water freezes at 273.15 K and boils at 373.15 K at sea level. The other way, subtract 273.15: 300 K is 26.85 °C. A change of 1 °C is the same size as a change of 1 K.',
    limits: ['Kelvin has no negative values; the converter stops at absolute zero (0 K, -273.15 °C).', 'Colour temperature of a lamp (2700 K, 6500 K) describes its light, not how hot it is.'],
    examples: [['room', '25 °C room', 25, 'c'], ['k300', '300 K', 300, 'k'], ['freeze', '0 °C', 0, 'c']],
    cta: 'pulse', cta2: 'stay', related: ['celsius-to-fahrenheit', 'dew-point-calculator', 'time-unit-converter'],
  },
];
