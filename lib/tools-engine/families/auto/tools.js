// Family auto: tool definitions (owned by its builder).
// Tire size comparison and fuel economy from a fill up, for road trips and
// for anyone running a car in a new country. Every entry is HOLD until the
// owner approves it. No research figure is repeated here (public repository).

import { schemaField as f } from '../../core.js';

const NIST = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };
const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const base = (o) => ({
  status: 'HOLD', researchDecision: 'DISCOVERY_2026_12_18_E_COMPETITOR_PAGES', riskClass: 'low', batch: 16,
  engineId: 'EVERYDAY', category: 'travel', family: 'auto', sourceIds: [], sources: [],
  ...o,
});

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
      batch: 20, researchDecision: 'DISCOVERY_2026_12_18_E_COMPETITOR_PAGES',
      id: 'AU004', slug: 'kw-to-hp', fn: 'auKwToHp',
      sourceIds: ['nistUnits'], sources: [NIST],
      name: 'kW to HP Converter', line: 'Engine power in kW, PS, hp and watts, both ways',
      title: 'kW to HP Converter: kW, PS (CV) and Horsepower | LIVDAR',
      description: 'Convert engine power from kW to hp and PS, and hp or PS back to kW. Read the kW on European car papers as metric (PS, CV) or mechanical horsepower.',
      h1: 'kW to hp converter',
      intro: 'Enter a power and pick its unit: kW as on European registration papers, PS (also written CV or ch) as in European adverts and brochures, or hp as in US and UK specifications.',
      inputs: [
        f('value', 'number', { label: 'Power', default: 100, min: 0, max: 1e6 }),
        f('from', 'select', {
          label: 'From', default: 'kw',
          presets: { kw: { value: 100 }, ps: { value: 150 }, hp: { value: 300 }, w: { value: 750 } },
          options: opts([['kw', 'Kilowatts (kW)'], ['ps', 'Metric horsepower (PS, CV, ch)'], ['hp', 'Mechanical horsepower (hp, bhp)'], ['w', 'Watts (W)']]),
        }),
      ],
      output: {
        headline: { path: 'headline', format: 'qty', label: 'Converted' },
        stats: [
          { path: 'kw', format: 'qty', label: 'Kilowatts' },
          { path: 'ps', format: 'qty', label: 'Metric horsepower (PS, CV, ch)' },
          { path: 'hp', format: 'qty', label: 'Mechanical horsepower (hp, bhp)' },
          { path: 'w', format: 'qty', label: 'Watts' },
          { path: 'psOverHpPct', format: 'pct', label: 'A PS figure is larger than the hp figure by' },
        ],
        table: { path: 'nearby', columns: [{ path: 'from', label: 'Entered', format: 'qty' }, { path: 'to', label: 'Converted', format: 'qty' }] },
      },
      answer: 'Car papers in Europe, such as the registration certificate, give engine power in kW. To convert kW to mechanical horsepower (hp) divide by 0.74570, and to metric horsepower (PS, CV) divide by 0.73550: a 100 kW engine is 134.10 hp or 135.96 PS. PS and hp differ by about 1.4%, so a 150 PS car is 110.32 kW or 147.95 hp. To go from hp to kW multiply by 0.74570: 300 hp is 223.71 kW.',
      method: [
        '1 kW = 1,000 W. 1 PS (metric horsepower, 75 kilogram-force metres per second) = 735.49875 W. 1 hp (mechanical horsepower, 550 foot pounds-force per second) = 745.69987 W.',
        'hp = kW x 1,000 / 745.69987; PS = kW x 1,000 / 735.49875; kW = hp x 0.74570 or PS x 0.73550.',
        'PS to hp: hp = PS x 735.49875 / 745.69987 = PS x 0.98632, so the PS number of an engine is about 1.39% higher than its hp number.',
        'Factors are exact by definition, as listed by NIST; the result is rounded for display only.',
      ],
      limits: [
        'This converts numbers only. The rated power of an engine is measured under a maker\'s chosen test standard (DIN, SAE, ECE and others), which differ in conditions and in what is fitted to the engine, so two cars with the same figure may not have the same power at the wheels.',
        'bhp in the US and the UK is mechanical horsepower measured at the engine; wheel horsepower on a dynamometer is lower. Electric and boiler horsepower are other units and are not covered.',
      ],
      examples: [
        { id: 'kw', title: '100 kW from a European registration certificate', input: { value: 100, from: 'kw' } },
        { id: 'ps', title: 'A 150 PS car', input: { value: 150, from: 'ps' } },
        { id: 'hp', title: '300 hp to kW', input: { value: 300, from: 'hp' } },
      ],
      cta: 'move', cta2: 'stay', related: ['tire-size-calculator', 'kph-to-mph', 'fuel-economy-calculator', 'car-rental-cost-calculator'],
    }),
  ];
}

export const ART = {
  'tire-size-calculator': ['two car tires of different sizes side by side', 'two clay car tires on alloy wheels, one slightly taller than the other, a tape measure and a small toy car'],
  'fuel-economy-calculator': ['measuring fuel economy after a fill up', 'a clay fuel pump nozzle, a small car, a road winding into hills and a fuel gauge with a needle'],
  'ethanol-vs-gasoline-calculator': ['choosing between ethanol and gasoline at the pump', 'a clay fuel pump with two nozzles, one green and one orange, a small flex fuel car, a stalk of sugar cane and a balance scale'],
  'kw-to-hp': ['engine power in kilowatts and horsepower', 'a clay car engine with a small horse figure beside it, a spark plug, a car key and a folded vehicle document without text'],
};
