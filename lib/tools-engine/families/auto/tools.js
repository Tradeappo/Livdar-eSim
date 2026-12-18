// Family auto: tool definitions (owned by its builder).
// Tire size comparison and fuel economy from a fill up, for road trips and
// for anyone running a car in a new country. Every entry is HOLD until the
// owner approves it. No research figure is repeated here (public repository).

import { schemaField as f } from '../../core.js';
import { BIKE_WHEELS, BIKE_LIMITS, bikeWheelCircumference } from './engines.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const base = (o) => ({
  status: 'HOLD', researchDecision: 'DISCOVERY_2026_12_18_E_COMPETITOR_PAGES', riskClass: 'low', batch: 16,
  engineId: 'EVERYDAY', category: 'travel', family: 'auto', sourceIds: [], sources: [],
  ...o,
});

// Bike wheel presets: the circumference field follows the wheel picked (whole
// mm, shown for reference; the engine uses the exact value).
const BIKE_PRESETS = Object.fromEntries(Object.keys(BIKE_WHEELS).map((k) => [k, { circumference: Math.round(bikeWheelCircumference(k)) }]));
const BIKE_SOURCE = { name: 'Sheldon Brown: Tire Sizing Systems (ISO 5775 bead seat diameters of 622, 584 and 559 mm)', url: 'https://www.sheldonbrown.com/tire-sizing.html' };

// Hints on the first tire only: the second set of fields reads the same way.
const tireFields = (side, label, w, a, r) => {
  const hint = (text) => (side === 'orig' ? { hint: text } : {});
  return [
    f(`${side}Width`, 'number', { label: `${label}: width`, suffix: 'mm', default: w, min: 105, max: 405, ...hint('The first number of the size, for example 225 in 225/45R17.') }),
    f(`${side}Aspect`, 'number', { label: `${label}: aspect ratio`, suffix: '%', default: a, min: 20, max: 95, ...hint('The sidewall height as a percentage of the width: 45 in 225/45R17.') }),
    f(`${side}Rim`, 'number', { label: `${label}: rim diameter`, suffix: 'inches', default: r, min: 10, max: 26, ...hint('The number after the R: 17 in 225/45R17.') }),
  ];
};

export function TOOLS(currency) {
  return [
    base({
      id: 'AU001', slug: 'tire-size-calculator', fn: 'auTireSize',
      name: 'Tire Size Calculator', line: 'Compare two tire sizes: diameter, revolutions and speedometer',
      title: 'Tire Size Calculator: Compare Two Tire Sizes | LIVDAR',
      description: 'Compare two metric tire (tyre) sizes such as 225/45R17 and 235/40R18: diameter, sidewall, circumference, revolutions per km and mile, and speedometer error.',
      h1: 'Tire size calculator',
      intro: 'Enter the size printed on the sidewall of your current tire, then the size you are thinking of fitting.',
      terms: {
        within: 'Within 3% of the original diameter',
        over: 'More than 3% from the original diameter: check with the vehicle maker or a tire fitter',
      },
      inputs: [
        ...tireFields('orig', 'Current tire', 225, 45, 17),
        ...tireFields('new', 'New tire', 235, 40, 18),
      ],
      output: {
        headline: { path: 'diffPct', format: 'pctSigned', label: 'Diameter difference' },
        stats: [
          { path: 'verdict', format: 'term', label: 'Against the 3% guideline' },
          { path: 'actualAt60Mph', format: 'num1', label: 'Real speed (mph) when the speedometer shows 60 mph' },
          { path: 'actualAt100Kmh', format: 'num1', label: 'Real speed (km/h) when the speedometer shows 100 km/h' },
          { path: 'diffMm', format: 'num1', label: 'Diameter difference (mm)' },
          { path: 'origDiameterMm', format: 'num1', label: 'Current tire diameter (mm)' },
          { path: 'newDiameterMm', format: 'num1', label: 'New tire diameter (mm)' },
        ],
        table: {
          path: 'rows',
          columns: [
            { path: 'tire', label: 'Tire', format: 'text' },
            { path: 'diameterMm', label: 'Diameter (mm)', format: 'num1' },
            { path: 'diameterIn', label: 'Diameter (in)', format: 'num2' },
            { path: 'sidewallMm', label: 'Sidewall (mm)', format: 'num1' },
            { path: 'circumferenceMm', label: 'Circumference (mm)', format: 'num1' },
            { path: 'revsKm', label: 'Revolutions per km', format: 'num1' },
            { path: 'revsMile', label: 'Revolutions per mile', format: 'num1' },
          ],
        },
      },
      answer: 'A metric tire size such as 225/45R17 gives the width in mm, the sidewall height as a percentage of that width and the rim diameter in inches. Its diameter is 17 x 25.4 + 2 x 225 x 0.45 = 634.3 mm. A 235/40R18 is 645.2 mm, 1.7% larger, so when the speedometer shows 60 mph you really drive about 61 mph, and at 100 km/h shown about 101.7 km/h. A change of more than about 3% is commonly flagged by tire fitters.',
      method: [
        'Sidewall height = width x aspect ratio / 100; diameter = rim diameter x 25.4 mm + 2 x sidewall height.',
        'Circumference = pi x diameter; revolutions per km = 1,000,000 mm / circumference, per mile = 1,609,344 mm / circumference.',
        'Difference = new diameter / current diameter - 1. With the speedometer calibrated for the current tire, real speed = shown speed x new diameter / current diameter.',
        'The 3% limit is a commonly cited guideline among tire fitters, not a legal rule or a maker\'s specification.',
      ],
      limits: [
        'Sizes are nominal: real tires of the same size differ slightly between brands, sit a little lower under load and lose diameter as the tread wears.',
        'Many speedometers already read a little high by design, so the real error depends on the car. The load index, speed rating, wheel width, offset and clearance must also suit the car: check the vehicle maker\'s approved sizes and local rules before fitting.',
        'Only metric sizes are covered (width/aspect R rim); flotation sizes such as 33x12.50R15 are not.',
      ],
      examples: [
        { id: 'plus-one', title: '225/45R17 to 235/40R18', input: { origWidth: 225, origAspect: 45, origRim: 17, newWidth: 235, newAspect: 40, newRim: 18 } },
        { id: 'too-big', title: '205/55R16 to 225/50R17', input: { origWidth: 205, origAspect: 55, origRim: 16, newWidth: 225, newAspect: 50, newRim: 17 } },
        { id: 'suv', title: 'SUV: 265/70R17 to 285/70R17', input: { origWidth: 265, origAspect: 70, origRim: 17, newWidth: 285, newAspect: 70, newRim: 17 } },
      ],
      cta: 'pulse', cta2: 'stay', related: ['fuel-economy-calculator', 'kph-to-mph', 'car-cost-per-km-calculator', 'driving-time-calculator'],
    }),
    base({
      id: 'AU002', slug: 'fuel-economy-calculator', fn: 'auFuelEconomy',
      name: 'Fuel Economy Calculator', line: 'Your real MPG and L/100 km from a fill up',
      title: 'MPG Calculator: Measure Your Fuel Economy | LIVDAR',
      description: 'Work out your real fuel economy from the distance driven and the fuel used: MPG (US and UK), L/100 km and km/L, with the fuel cost per mile and per km.',
      h1: 'MPG and fuel economy calculator',
      intro: 'Fill the tank, reset the trip meter, drive, then fill up again. Enter the distance on the trip meter and the fuel the second fill took.',
      inputs: [
        f('units', 'select', {
          label: 'Units', default: 'mi_usgal',
          presets: {
            mi_usgal: { distance: 300, fuel: 10, price: 3.5, priceUnit: 'same' },
            mi_ukgal: { distance: 410, fuel: 9.5, price: 1.45, priceUnit: 'l' },
            km_l: { distance: 620, fuel: 41.5, price: 1.75, priceUnit: 'same' },
          },
          options: opts([['mi_usgal', 'Miles and US gallons'], ['mi_ukgal', 'Miles and UK (imperial) gallons'], ['km_l', 'Kilometres and litres']]),
        }),
        f('distance', 'number', { label: 'Distance driven', suffix: 'miles or km', default: 300, exclusiveMin: 0, max: 1e6 }),
        f('fuel', 'number', { label: 'Fuel used', suffix: 'gallons or litres', default: 10, exclusiveMin: 0, max: 1e5 }),
        f('price', 'number', { label: 'Fuel price (optional)', default: 3.5, min: 0, max: 1e6, hint: 'Leave at 0 to skip the cost.' }),
        f('priceUnit', 'select', { label: 'Price is per', default: 'same', advanced: true, options: opts([['same', 'the fuel unit above'], ['l', 'litre'], ['usgal', 'US gallon'], ['ukgal', 'UK gallon']]) }),
        currency(),
      ],
      output: {
        headline: { path: 'economy', format: 'qty', label: 'Your fuel economy' },
        stats: [
          { path: 'mpgUs', format: 'num1', label: 'MPG (US)' },
          { path: 'mpgUk', format: 'num1', label: 'MPG (UK)' },
          { path: 'l100', format: 'l100', label: 'Litres per 100 km' },
          { path: 'kml', format: 'num2', label: 'km per litre' },
          { path: 'costPerMile', format: 'money4', label: 'Fuel cost per mile' },
          { path: 'costPerKm', format: 'money4', label: 'Fuel cost per km' },
          { path: 'cost', format: 'money', label: 'Cost of the fuel used' },
        ],
      },
      answer: 'Fuel economy is the distance driven divided by the fuel used. 300 miles on 10 US gallons is 30 mpg (US), which is 36.03 mpg in UK gallons, 7.84 L/100 km or 12.75 km/L. At 3.50 a gallon the fuel costs 35, or about 0.12 per mile and 0.07 per km. This tool measures your own economy from a fill up; to estimate a trip from an economy you already know, use the road trip fuel cost calculator.',
      method: [
        'Fill to full, note the trip meter at the next fill, and divide the distance by the fuel that fill took.',
        'MPG = miles / gallons; L/100 km = litres / km x 100; km/L = km / litres. 1 mile = 1.609344 km, 1 US gallon = 3.785411784 L and 1 UK gallon = 4.54609 L, so a UK mpg figure is about 20% higher than the US one for the same car.',
        'Cost = price per litre x litres used; cost per mile and per km = cost / distance.',
      ],
      limits: [
        'One tank is one sample: pumps stop at slightly different levels, so average over several fills for a reliable figure.',
        'Economy changes with speed, load, weather, air conditioning and town or motorway driving. The trip meter can be off by a few percent, and with larger tires it reads short.',
        'The cost covers fuel only, not servicing, insurance or the value the car loses.',
      ],
      examples: [
        { id: 'us', title: '300 miles on 10 US gallons', input: { units: 'mi_usgal', distance: 300, fuel: 10, price: 3.5, priceUnit: 'same' } },
        { id: 'metric', title: '620 km on 41.5 litres', input: { units: 'km_l', distance: 620, fuel: 41.5, price: 1.75, priceUnit: 'same' } },
        { id: 'uk', title: 'UK: 410 miles, 9.5 gallons, priced per litre', input: { units: 'mi_ukgal', distance: 410, fuel: 9.5, price: 1.45, priceUnit: 'l' } },
      ],
      cta: 'pulse', cta2: 'stay', related: ['fuel-range-calculator', 'car-cost-per-km-calculator', 'ev-range-calculator', 'tire-size-calculator'],
    }),
    base({
      batch: 19, researchDecision: 'DISCOVERY_2026_12_18_G_GLOBAL_SUGGESTIONS', category: 'everyday',
      id: 'AU003', slug: 'ethanol-vs-gasoline-calculator', fn: 'auEthanolVsGasoline',
      name: 'Ethanol vs Gasoline Calculator', line: 'Which fuel is cheaper per km in a flex fuel car',
      title: 'Ethanol vs Gasoline Calculator: Which Fuel Is Cheaper | LIVDAR',
      description: 'Ethanol or gasoline for a flex fuel car? Check the price ratio against the 70% rule of thumb or your own km per litre, with the cost per 100 km and the saving.',
      h1: 'Ethanol or gasoline calculator for flex fuel cars',
      intro: 'Enter the pump prices of ethanol and gasoline per litre. Add the km per litre your car does on each fuel for an answer based on your own car rather than the rule of thumb.',
      terms: {
        ethanol: 'Ethanol is cheaper per km', gasoline: 'Gasoline is cheaper per km', same: 'Both cost the same per km',
        rule: 'The price ratio and the rule of thumb', measured: 'Your measured km per litre',
      },
      inputs: [
        f('ethanolPrice', 'number', { label: 'Ethanol price', suffix: 'per litre', default: 4, exclusiveMin: 0, max: 1e6, step: 0.01 }),
        f('gasolinePrice', 'number', { label: 'Gasoline price', suffix: 'per litre', default: 6, exclusiveMin: 0, max: 1e6, step: 0.01 }),
        f('ethanolKml', 'number', { label: 'Your car on ethanol (optional)', suffix: 'km per litre', default: 0, min: 0, max: 50, step: 0.1, hint: 'Measured over a few tanks. Leave both at 0 to use the rule of thumb.' }),
        f('gasolineKml', 'number', { label: 'Your car on gasoline (optional)', suffix: 'km per litre', default: 0, min: 0, max: 50, step: 0.1 }),
        f('monthlyKm', 'number', { label: 'Distance per month (optional)', suffix: 'km', default: 1000, min: 0, max: 1e5, hint: 'Gives the monthly saving when both consumptions are entered.' }),
        f('thresholdPct', 'number', { label: 'Rule of thumb threshold', suffix: '% of the gasoline price', default: 70, min: 60, max: 80, step: 0.5, advanced: true, hint: 'Ethanol pays off up to this share of the gasoline price. 70% is the widely used figure.' }),
        currency(),
      ],
      output: {
        headline: { path: 'cheaper', format: 'term', label: 'Cheaper fuel' },
        stats: [
          { path: 'ratioPct', format: 'pct', label: 'Ethanol price as a share of the gasoline price' },
          { path: 'breakEvenPrice', format: 'money', label: 'Break-even ethanol price per litre' },
          { path: 'basis', format: 'term', label: 'Compared by' },
          { path: 'carSharePct', format: 'pct', label: 'Your car\'s break-even share (ethanol km/l / gasoline km/l)' },
          { path: 'ruleVerdict', format: 'term', label: 'By the rule of thumb alone' },
          { path: 'ethanolPer100', format: 'money', label: 'Ethanol cost per 100 km' },
          { path: 'gasolinePer100', format: 'money', label: 'Gasoline cost per 100 km' },
          { path: 'savingPer100', format: 'money', label: 'Saving per 100 km with the cheaper fuel' },
          { path: 'monthlySaving', format: 'money', label: 'Saving per month with the cheaper fuel' },
        ],
      },
      answer: 'A litre of ethanol takes a car less far than a litre of gasoline, so a widely used rule of thumb says ethanol pays off when it costs at most 70% of the gasoline price. At 4.00 for ethanol and 6.00 for gasoline, ethanol costs 66.67% of gasoline, so it is cheaper per km; the break-even ethanol price is 6.00 x 0.70 = 4.20. With a measured 8 km per litre on ethanol and 11.5 on gasoline, ethanol costs 50.00 per 100 km against 52.17, a saving of 21.74 on 1,000 km a month.',
      method: [
        'Price ratio = ethanol price / gasoline price x 100.',
        'Rule of thumb: ethanol is cheaper per km below the threshold (70% by default), gasoline above it, and both cost the same at exactly the threshold. Break-even ethanol price = gasoline price x threshold / 100.',
        'The 70% reflects the lower energy in a litre of ethanol: roughly 70% of the distance a litre of the gasoline sold at the pump gives. It is a rule of thumb, not a law or a car maker\'s figure, and it can be changed under More options.',
        'With both consumptions entered: cost per 100 km = price per litre / km per litre x 100 for each fuel, and the lower cost wins. Your car\'s break-even share = ethanol km per litre / gasoline km per litre x 100; break-even ethanol price = gasoline price x that share.',
        'Saving per 100 km = the difference between the two costs; saving per month = that difference x km per month / 100.',
      ],
      limits: [
        'The real share differs from car to car and with the engine, the blend sold as gasoline (often already mixed with some ethanol), the driving and the weather. Your own km per litre on each fuel, measured over a few tanks, gives a better answer than the rule of thumb.',
        'Litres and kilometres only. Prices per another unit, such as the US gallon, give the same price ratio and verdict when both prices use the same unit, but the consumption must be entered in km per litre.',
        'Fuel cost only: range between fill ups, cold starts and maintenance are not counted. Prices are the ones you enter; no market data is used. Only for flex fuel cars: do not fill a car with ethanol unless its maker allows it.',
      ],
      examples: [
        { id: 'rule', title: 'Ethanol 4.00 and gasoline 6.00 a litre', input: { ethanolPrice: 4, gasolinePrice: 6, ethanolKml: 0, gasolineKml: 0, monthlyKm: 1000, thresholdPct: 70 } },
        { id: 'measured', title: 'Measured: 8 km/l on ethanol, 11.5 km/l on gasoline', input: { ethanolPrice: 4, gasolinePrice: 6, ethanolKml: 8, gasolineKml: 11.5, monthlyKm: 1000, thresholdPct: 70 } },
        { id: 'car', title: 'Above 70%, yet cheaper in a car at 75%', input: { ethanolPrice: 4.4, gasolinePrice: 6, ethanolKml: 9, gasolineKml: 12, monthlyKm: 1500, thresholdPct: 70 } },
      ],
      cta: 'pulse', cta2: 'stay', related: ['fuel-economy-calculator', 'car-cost-per-km-calculator', 'ev-vs-petrol-cost-calculator', 'fuel-range-calculator'],
    }),
    base({
      batch: 22, researchDecision: 'DISCOVERY_2026_12_18_H_OWNER_BRIEF',
      id: 'AU004', slug: 'bike-gear-ratio-calculator', fn: 'auBikeGear', sources: [BIKE_SOURCE],
      name: 'Bike Gear Ratio Calculator', line: 'Gear ratio, gear inches, development and speed at your cadence',
      title: 'Bike Gear Ratio Calculator: Gear Inches and Speed | LIVDAR',
      description: 'Work out a bike gear ratio from chainring and cog teeth, with gear inches, metres per crank turn and your speed in km/h and mph at a cadence, for common wheel sizes.',
      h1: 'Bike gear ratio and speed calculator',
      intro: 'Enter the teeth on the chainring and on the rear cog, pick the wheel and tyre size and the cadence you pedal at. The table repeats the result for common cog sizes, so you can see the whole cassette at once.',
      inputs: [
        f('chainring', 'integer', { label: 'Chainring teeth (front)', default: 50, min: BIKE_LIMITS.chainring[0], max: BIKE_LIMITS.chainring[1] }),
        f('cog', 'integer', { label: 'Cog teeth (rear)', default: 15, min: BIKE_LIMITS.cog[0], max: BIKE_LIMITS.cog[1] }),
        f('wheel', 'select', {
          label: 'Wheel and tyre', default: '700x25c', presets: BIKE_PRESETS,
          options: opts([['700x25c', '700x25c road (622 mm rim)'], ['700x28c', '700x28c road or gravel (622 mm rim)'], ['29x2.2', '29 x 2.2 mountain bike (622 mm rim)'], ['27.5x2.2', '27.5 x 2.2 mountain bike (584 mm rim)'], ['26x2.1', '26 x 2.1 mountain bike (559 mm rim)'], ['custom', 'Custom circumference']]),
        }),
        f('circumference', 'number', { label: 'Wheel circumference', suffix: 'mm', default: 2111, min: BIKE_LIMITS.circumference[0], max: BIKE_LIMITS.circumference[1], hint: 'Used with Custom: one full turn of the wheel, measured rolling with you on the bike. Shows the preset for the other wheels.' }),
        f('cadence', 'number', { label: 'Cadence', suffix: 'rpm', default: 90, min: BIKE_LIMITS.cadence[0], max: BIKE_LIMITS.cadence[1], hint: 'Crank turns a minute' }),
      ],
      output: {
        headline: { path: 'ratio', format: 'num2', label: 'Gear ratio' },
        stats: [
          { path: 'speedKmh', format: 'num1', label: 'Speed at your cadence (km/h)' },
          { path: 'speedMph', format: 'num1', label: 'Speed at your cadence (mph)' },
          { path: 'gearInches', format: 'num1', label: 'Gear inches' },
          { path: 'developmentM', format: 'num2', label: 'Development (metres per crank turn)' },
          { path: 'wheelDiameterMm', format: 'num1', label: 'Wheel diameter with the tyre (mm)' },
          { path: 'circumferenceMm', format: 'num1', label: 'Wheel circumference (mm)' },
        ],
        table: {
          path: 'rows',
          columns: [
            { path: 'cog', label: 'Cog', format: 'int' },
            { path: 'ratio', label: 'Ratio', format: 'num2' },
            { path: 'gearInches', label: 'Gear inches', format: 'num1' },
            { path: 'developmentM', label: 'Metres per turn', format: 'num2' },
            { path: 'speedKmh', label: 'km/h', format: 'num1' },
            { path: 'speedMph', label: 'mph', format: 'num1' },
          ],
        },
      },
      answer: 'The gear ratio is the chainring teeth divided by the cog teeth. A 50 tooth chainring with a 15 tooth cog gives 3.33. On a 700x25c wheel (622 mm bead seat plus 2 x 25 mm of tyre, 672 mm across and 2,111.2 mm around) that is 88.2 gear inches and 7.04 m per crank turn, or 38.0 km/h (23.6 mph) at 90 rpm. A 32 x 50 climbing gear on a 29 x 2.2 wheel moves 1.48 m per turn: 6.2 km/h at 70 rpm.',
      method: [
        'Gear ratio = chainring teeth / cog teeth.',
        'Wheel diameter = ISO 5775 bead seat diameter + 2 x tyre width, taking the tyre height as equal to its width (622 mm for 700C and 29 inch rims, 584 mm for 27.5 inch, 559 mm for 26 inch; inch widths x 25.4 mm). Circumference = pi x diameter. With Custom, the circumference you enter is used and the diameter = circumference / pi.',
        'Gear inches = gear ratio x wheel diameter in inches (mm / 25.4). Development = gear ratio x circumference, in metres per crank turn.',
        'Speed in km/h = development x cadence x 60 / 1000; in mph = km/h / 1.609344.',
      ],
      limits: [
        'The tyre size is nominal: a real tyre on its rim, inflated and loaded with a rider, is usually a little smaller, and the same size differs between brands. For the best figure, measure one wheel turn and use Custom.',
        'Speed at a steady cadence with no slip; wind, gradient and your power decide whether you can hold that cadence. Internal gear hubs and two speed cranks add their own ratio, which is not included.',
      ],
      examples: [
        { id: 'road', title: 'Road bike: 50 x 15 at 90 rpm', input: { chainring: 50, cog: 15, wheel: '700x25c', circumference: 2111, cadence: 90 } },
        { id: 'mtb', title: 'Mountain bike climbing gear: 32 x 50 at 70 rpm', input: { chainring: 32, cog: 50, wheel: '29x2.2', circumference: 2305, cadence: 70 } },
        { id: 'commute', title: 'Commuter: 44 x 16 on 700x28c at 80 rpm', input: { chainring: 44, cog: 16, wheel: '700x28c', circumference: 2130, cadence: 80 } },
        { id: 'custom', title: 'Measured wheel of 2,100 mm: 46 x 17 at 85 rpm', input: { chainring: 46, cog: 17, wheel: 'custom', circumference: 2100, cadence: 85 } },
      ],
      cta: 'pulse', cta2: 'stay', related: ['bike-commute-savings-calculator', 'cycling-time-calculator', 'kph-to-mph', 'pace-calculator'],
    }),
  ];
}

export const ART = {
  'tire-size-calculator': ['two car tires of different sizes side by side', 'two clay car tires on alloy wheels, one slightly taller than the other, a tape measure and a small toy car'],
  'fuel-economy-calculator': ['measuring fuel economy after a fill up', 'a clay fuel pump nozzle, a small car, a road winding into hills and a fuel gauge with a needle'],
  'bike-gear-ratio-calculator': ['the gears of a bicycle and how far one pedal turn goes', 'a clay road bike chainring and rear cassette linked by a chain, a wheel with a tape measure around it and a small speedometer'],
  'ethanol-vs-gasoline-calculator': ['choosing between ethanol and gasoline at the pump', 'a clay fuel pump with two nozzles, one green and one orange, a small flex fuel car, a stalk of sugar cane and a balance scale'],
};
