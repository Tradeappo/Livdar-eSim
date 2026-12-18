// Batch 7 of the Universal Tools Engine registry: new tools from the second
// discovery round of 2026-12-17 (round B, approved for use by the owner),
// chosen under the strategic relevance rule (docs/seo-microtools/
// PRODUCT_STANDARDS.md). Ids use the F prefix so they never collide with the
// T (research), D (discovery) and E (round B, other session) ids.
//
// The measured demand behind each one is in the private seo-data repository
// (discovery-2026-12-17b); no figure is repeated here, this repository is
// public. Every entry is HOLD (preview only, noindex) until the owner approves.

import { schemaField as f } from './core.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const qty = (path, label) => ({ path, format: 'qty', label });
const NWS_HI = { name: 'NOAA National Weather Service: the heat index equation', url: 'https://www.wpc.ncep.noaa.gov/html/heatindex_equation.shtml' };
const NWS_WC = { name: 'NOAA National Weather Service: wind chill chart and formula', url: 'https://www.weather.gov/safety/cold-wind-chill-chart' };
const NIST = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };
const base = (o) => ({ status: 'HOLD', researchDecision: 'DISCOVERY_2026_12_17B_MEASURED', riskClass: 'low', batch: 7, ...o });

export function batch7Tools(currency) {
  return [
    base({
      id: 'F0001', category: 'travel', family: 'weather', engineId: 'WEATHER_INDEX', fn: 'feelsLike', slug: 'feels-like-temperature-calculator',
      sourceIds: ['nwsHeatIndex', 'nwsWindChill'], sources: [NWS_HI, NWS_WC],
      name: 'Feels-like Temperature', line: 'Heat index, wind chill and dew point',
      title: 'Feels Like Temperature Calculator: Heat Index, Wind Chill | LIVDAR',
      description: 'Work out how warm or cold it feels from the temperature, humidity and wind: the NWS heat index, wind chill and the dew point, in °C or °F.',
      h1: 'Feels-like temperature calculator',
      intro: 'Enter the temperature, the humidity and the wind from a forecast.',
      inputs: [
        f('temperature', 'number', { label: 'Air temperature', default: 32, min: -130, max: 140 }),
        f('unit', 'select', { label: 'Unit', default: 'c', options: opts([['c', '°C and km/h'], ['f', '°F and mph']]) }),
        f('humidity', 'number', { label: 'Relative humidity', suffix: '%', default: 60, min: 1, max: 100 }),
        f('wind', 'number', { label: 'Wind speed', default: 10, min: 0, max: 400 }),
      ],
      output: {
        headline: qty('feels', 'Feels like'),
        stats: [qty('feelsOther', 'In the other scale'), { path: 'feel', format: 'tempFeel', label: 'On a trip' }, qty('heatIndex', 'Heat index'), qty('windChill', 'Wind chill'), qty('dewPoint', 'Dew point')],
      },
      answer: 'How the air feels depends on more than its temperature. In warm air, humidity slows the cooling of sweat, which the heat index measures: 32 °C at 60% humidity feels like about 37 °C. In cold air, wind carries heat away, which wind chill measures: 0 °C with a 30 km/h wind feels like about -6.5 °C. The dew point tells how muggy the air is: from about 21 °C (70 °F) most people find it oppressive.',
      method: [
        'Heat index (air at or above 27 °C, 80 °F): the NWS procedure, the Rothfusz regression with the two published adjustments for very dry and very humid air, computed in °F.',
        'Wind chill (air at or below 10 °C, 50 °F, wind of at least 4.8 km/h, 3 mph): the NWS and Environment Canada formula of 2001, 35.74 + 0.6215 T - 35.75 V^0.16 + 0.4275 T V^0.16, in °F and mph.',
        'Dew point: the Magnus formula with the coefficients of Alduchov and Eskridge (1996), a = 17.625 and b = 243.04 °C. Between the two ranges, it feels about like the air temperature.',
      ],
      limits: ['The heat index assumes shade and a light breeze; full sun can add up to about 8 °C (15 °F). It is not a health or safety assessment.', 'Wind speed is at about 10 m height, the way forecasts give it; sheltered places feel warmer.'],
      examples: [
        { id: 'humid', title: '32 °C at 60% humidity', input: { temperature: 32, unit: 'c', humidity: 60, wind: 10 } },
        { id: 'windy', title: '0 °C with a 30 km/h wind', input: { temperature: 0, unit: 'c', humidity: 70, wind: 30 } },
        { id: 'f', title: '95 °F at 50% humidity', input: { temperature: 95, unit: 'f', humidity: 50, wind: 5 } },
      ],
      cta: 'pulse', cta2: 'stay', related: ['celsius-to-fahrenheit', 'sunrise-sunset-calculator', 'where-to-go-by-weather'],
    }),
    base({
      id: 'F0002', category: 'relocation', family: 'housing', engineId: 'UNITS', fn: 'floorArea', slug: 'square-feet-to-square-meters',
      sourceIds: ['nistUnits'], sources: [NIST],
      name: 'Square Feet to Square Metres', line: 'Floor area and price per m² or ft²',
      title: 'Square Feet to Square Meters (and m² to ft²), Price per m² | LIVDAR',
      description: 'Convert a flat, house or plot size between square feet, square metres, tsubo, hectares and acres, with the rent or price per m² and per sq ft.',
      h1: 'Square feet to square metres converter',
      intro: 'Enter the floor area from a listing and, if you like, its rent or price.',
      inputs: [
        f('area', 'number', { label: 'Floor area', default: 750, exclusiveMin: 0, max: 100000000 }),
        f('unit', 'select', { label: 'Unit', default: 'ft2', options: opts([['ft2', 'Square feet (ft²)'], ['m2', 'Square metres (m²)'], ['tsubo', 'Tsubo or pyeong'], ['ha', 'Hectares (ha)'], ['acre', 'Acres']]) }),
        f('price', 'number', { label: 'Rent or price (optional)', default: 0, min: 0 }),
        currency(),
      ],
      output: {
        headline: qty('headline', 'Converted'),
        stats: [qty('m2', 'Square metres'), qty('ft2', 'Square feet'), qty('tsubo', 'Tsubo or pyeong'), qty('ha', 'Hectares'), qty('acre', 'Acres'), { path: 'perM2', format: 'money', label: 'Per m²' }, { path: 'perFt2', format: 'money4', label: 'Per ft²' }, { path: 'perTsubo', format: 'money', label: 'Per tsubo' }],
      },
      answer: 'A foot is exactly 0.3048 m, so a square foot is exactly 0.09290304 m²: multiply square feet by 0.0929 to get square metres, or divide square metres by 0.0929 to get square feet. A 750 sq ft flat is 69.68 m², and 100 m² is 1,076.39 sq ft. In Japan and Korea floor area is also given in tsubo or pyeong, about 3.3058 m² each. For land, a hectare is 10,000 m² and an acre is exactly 4,046.8564224 m², so 1 ha is about 2.471 acres.',
      method: [
        'm² = ft² x 0.09290304; ft² = m² / 0.09290304 (1 ft = 0.3048 m exactly, NIST SP 811).',
        'tsubo (pyeong) = m² / (400/121): the square of one ken, 6 shaku of 10/33 m, about 3.3058 m². ha = m² / 10,000; acre = m² / 4,046.8564224 (international acre).',
        'Price per m², per ft² and per tsubo = the rent or price you enter divided by the area in that unit.',
      ],
      limits: ['Listings measure area differently (gross or net, with or without walls, balconies and shared parts); compare like with like.', 'The price per area divides your own figure; it is not a market price.'],
      examples: [
        { id: '750', title: '750 sq ft flat', input: { area: 750, unit: 'ft2', price: 0 } },
        { id: '100', title: '100 m² with a rent of 1,500', input: { area: 100, unit: 'm2', price: 1500 } },
        { id: 'tsubo', title: '20 tsubo', input: { area: 20, unit: 'tsubo', price: 0 } },
      ],
      cta: 'move', cta2: 'areas', related: ['rent-increase-calculator', 'move-in-cost-calculator', 'cm-to-inches'],
    }),
  ];
}
