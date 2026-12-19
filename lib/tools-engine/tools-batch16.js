// Batch 16 of the Universal Tools Engine registry (2026-12-19): language
// learning hours, meeting cost, commute time value, EV trip charging cost and
// US gallons to pounds. Ids continue the K prefix. Every entry is HOLD until
// the owner approves it. No research figure is repeated here (this
// repository is public).
//
// The reader enters every pay, price and tariff; the only outside facts are
// the cited public figures in `sourceIds` (FSI class hours, water and fuel
// densities, exact unit factors).

import { schemaField as f } from './core.js';
import { FSI_LANGUAGES } from './engines/batch16.js';
import { MONEY_MAX } from './families/money-max.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const FSI = { name: 'US Department of State, Foreign Service Institute: Foreign Language Training (FSI\'s Experience with Language Learning)', url: 'https://www.state.gov/foreign-language-training/' };
const NIST = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };
const USGS = { name: 'USGS Water Science School: water density', url: 'https://www.usgs.gov/special-topics/water-science-school/science/water-density' };
const GREET = { name: 'Argonne National Laboratory GREET model 1.8d.1 fuel specifications, as tabulated in Lower and Higher Heating Values of Fuels (US DOE Hydrogen Analysis Resource Center)', url: 'https://h2tools.org/hyarc/calculator-tools/lower-and-higher-heating-values-fuels' };

const base = (o) => ({ status: 'HOLD', researchDecision: 'UNVALIDATED_CANDIDATE_IMPLEMENTED', riskClass: 'low', batch: 16, sourceIds: [], sources: [], ...o });

const languageOptions = Object.entries(FSI_LANGUAGES).map(([value, l]) => ({ value, label: l.name })).sort((a, b) => a.label.localeCompare(b.label, 'en'));

export function batch16Tools(currency) {
  return [
    base({
      id: 'K0025', category: 'relocation', family: 'education', slug: 'language-learning-hours-calculator', engineId: 'EVERYDAY', fn: 'languageHours',
      sourceIds: ['fsiLanguage'], sources: [FSI],
      name: 'Language Learning Hours', line: 'How long a language takes, from the FSI estimates',
      title: 'How Long to Learn a Language? FSI Hours Calculator | LIVDAR',
      description: 'How many hours it takes to learn a language, from the US Foreign Service Institute estimates, and how many weeks and months that is at your hours a week.',
      h1: 'Language learning hours calculator',
      intro: 'Pick the language you want to learn and the hours you can study each week.',
      terms: { c1: 'Category I: languages closer to English', c2: 'Category II', c3: 'Category III: hard languages', c4: 'Category IV: super-hard languages' },
      inputs: [
        f('language', 'select', { label: 'Language', default: 'spanish', options: languageOptions }),
        f('hoursPerWeek', 'number', { label: 'Hours of study a week', suffix: 'h', default: 10, exclusiveMin: 0, max: 168 }),
      ],
      output: {
        headline: { path: 'hours', format: 'int', label: 'Class hours (FSI estimate)' },
        stats: [
          { path: 'category', format: 'term', label: 'FSI category' }, { path: 'weeks', format: 'num1', label: 'Weeks at your pace' },
          { path: 'months', format: 'num1', label: 'Months at your pace' }, { path: 'years', format: 'num1', label: 'Years at your pace' },
          { path: 'fsiWeeks', format: 'int', label: 'Weeks in FSI full time classes' },
        ],
        table: { path: 'table', columns: [{ path: 'category', label: 'Category', format: 'term' }, { path: 'hours', label: 'Class hours', format: 'int' }, { path: 'weeks', label: 'Weeks at your pace', format: 'num1' }, { path: 'months', label: 'Months at your pace', format: 'num1' }] },
      },
      answer: 'The US Foreign Service Institute estimates that a native English speaker in full time classes needs about 600 class hours (24 weeks) to reach professional working proficiency in Spanish, Italian or Portuguese, 750 for French, 900 for German, 1,100 for Russian or Polish and 2,200 for Japanese, Korean, Arabic or Chinese. At 10 hours a week, 600 hours is 60 weeks, about 14 months, and 2,200 hours is 220 weeks, about 4.2 years.',
      method: [
        'Class hours = the FSI weeks for the language x 25 class hours a week: the FSI page gives 24 weeks as 600 class hours, 36 weeks as 900, 44 weeks as 1,100 and 88 weeks as 2,200. French is listed at 30 weeks (750 hours), the other Category I languages at 24.',
        'Weeks at your pace = class hours / your hours a week; months = weeks / (52 / 12); years = weeks / 52.',
      ],
      limits: [
        'The FSI timelines are averages it observed for native English speakers in intensive, full time classes with teachers, aiming at professional working proficiency (ILR Speaking 3 and Reading 3). Aptitude, the languages you already know and how you study change the time a lot: the result is an estimate, not a promise.',
        'An hour of app practice or casual listening is not the same as an hour of class. The FSI list is not exhaustive, so a language missing here has no estimate in this tool.',
      ],
      examples: [
        { id: 'spanish', title: 'Spanish at 10 hours a week', input: { language: 'spanish', hoursPerWeek: 10 } },
        { id: 'german', title: 'German at 5 hours a week', input: { language: 'german', hoursPerWeek: 5 } },
        { id: 'japanese', title: 'Japanese at 15 hours a week', input: { language: 'japanese', hoursPerWeek: 15 } },
      ],
      cta: 'move', cta2: 'areas', related: ['study-abroad-budget-calculator', 'relocation-budget-calculator', 'days-between-dates-calculator'],
    }),
    base({
      id: 'K0026', category: 'work', family: 'pay', slug: 'meeting-cost-calculator', engineId: 'COMPENSATION', fn: 'meetingCost',
      name: 'Meeting Cost', line: 'What a meeting costs in pay and hours',
      title: 'Meeting Cost Calculator: Cost per Meeting and per Year | LIVDAR',
      description: 'Work out what a meeting costs from the people in the room, their hourly pay or salary and its length: per meeting, per week, per year and in person hours.',
      h1: 'Meeting cost calculator',
      intro: 'Enter who attends, what they are paid on average and how long and how often you meet.',
      inputs: [
        f('attendees', 'integer', { label: 'People in the meeting', default: 6, min: 1, max: 100000 }),
        f('pay', 'number', { label: 'Average pay per person', default: 50, min: 0, max: MONEY_MAX }),
        f('payPer', 'select', { label: 'Pay is per', default: 'hour', options: opts([['hour', 'hour'], ['year', 'year (annual salary)']]) }),
        f('minutes', 'number', { label: 'Length of the meeting', suffix: 'min', default: 60, exclusiveMin: 0, max: 1440 }),
        f('perWeek', 'number', { label: 'Meetings a week', default: 1, min: 0, max: 100 }),
        f('weeksPerYear', 'number', { label: 'Weeks a year', default: 46, min: 0, max: 53, advanced: true }),
        f('hoursPerYear', 'number', { label: 'Paid hours a year (for an annual salary)', suffix: 'h', default: 2080, exclusiveMin: 0, max: 8784, advanced: true }),
        f('overheadPct', 'number', { label: 'Employer costs on top of pay', suffix: '%', default: 0, min: 0, max: 500, advanced: true }),
        currency(),
      ],
      output: {
        headline: { path: 'perMeeting', format: 'money', label: 'Cost of one meeting' },
        stats: [
          { path: 'perWeek', format: 'money', label: 'Per week' }, { path: 'perYear', format: 'money', label: 'Per year' },
          { path: 'personHours', format: 'num2', label: 'Person hours per meeting' }, { path: 'personHoursYear', format: 'num1', label: 'Person hours a year' },
          { path: 'perMinute', format: 'money', label: 'Cost per minute' }, { path: 'hourlyPerPerson', format: 'money', label: 'Hourly cost per person' },
        ],
      },
      answer: 'A meeting costs the number of people times their hourly cost times its length. Six people paid 50 an hour in a one hour meeting cost 300, and the same meeting every week for 46 weeks costs 13,800 a year and takes 276 person hours. For annual salaries, divide by the paid hours a year (2,080 for 40 hours over 52 weeks) and add employer costs if you want the full cost to the business.',
      method: [
        'Hourly cost = pay per hour, or annual pay / paid hours a year; with employer costs, hourly cost x (1 + employer costs %).',
        'Cost of one meeting = people x hourly cost x minutes / 60; per week = that x meetings a week; per year = per week x weeks a year.',
        'Person hours = people x minutes / 60 per meeting.',
      ],
      limits: [
        'Pay only: preparation, travel to the room, the time it takes to get back into other work and the value of the decisions made are not counted.',
        'Use an average for the room, or run it once per pay level and add the results. Employer costs (social charges, pension, benefits) differ by country and contract: enter your own figure.',
      ],
      examples: [
        { id: 'weekly', title: 'Six people at 50 an hour, one hour a week', input: { attendees: 6, pay: 50, payPer: 'hour', minutes: 60, perWeek: 1, weeksPerYear: 46 } },
        { id: 'standup', title: 'Daily 30 minute stand up of 8, salaries of 70,000, 25% employer costs', input: { attendees: 8, pay: 70000, payPer: 'year', minutes: 30, perWeek: 5, weeksPerYear: 46, hoursPerYear: 2080, overheadPct: 25 } },
      ],
      cta: 'work', cta2: 'areas', related: ['salary-converter', 'work-hours-calculator', 'time-zone-overlap-calculator', 'commute-time-value-calculator'],
    }),
    base({
      id: 'K0027', category: 'transport', family: 'mobility', slug: 'commute-time-value-calculator', engineId: 'MOBILITY_COST', fn: 'commuteTimeValue',
      name: 'Commute Time Value', line: 'Hours a year on the way to work, and what they are worth',
      title: 'Commute Time Value Calculator: Hours and Cost a Year | LIVDAR',
      description: 'How many hours a year your commute takes, how many working days that is, what that time is worth at your hourly value and the full yearly cost with fares or fuel.',
      h1: 'Commute time value calculator',
      intro: 'Enter your one way commute, how often you travel and what an hour of your time is worth to you.',
      inputs: [
        f('minutesOneWay', 'number', { label: 'Commute one way', suffix: 'min', default: 30, min: 0, max: 600 }),
        f('daysPerWeek', 'number', { label: 'Commuting days a week', default: 5, min: 0, max: 7 }),
        f('weeksPerYear', 'number', { label: 'Commuting weeks a year', default: 46, min: 0, max: 53 }),
        f('valuePerHour', 'number', { label: 'Value of an hour of your time (or your hourly pay)', default: 20, min: 0, max: MONEY_MAX }),
        f('costPerDay', 'number', { label: 'Fares, fuel and parking per day (optional)', default: 0, min: 0, max: MONEY_MAX, advanced: true }),
        currency(),
      ],
      output: {
        headline: { path: 'hoursYear', format: 'num1', label: 'Hours a year commuting' },
        stats: [
          { path: 'workdays', format: 'num1', label: 'Working days of 8 hours' }, { path: 'timeValue', format: 'money', label: 'Value of that time a year' },
          { path: 'directYear', format: 'money', label: 'Direct cost a year' }, { path: 'totalYear', format: 'money', label: 'Total cost a year' },
          { path: 'perDay', format: 'money', label: 'Total per commuting day' }, { path: 'minutesDay', format: 'minutesHM', label: 'Time a day, both ways' },
        ],
      },
      answer: 'A 30 minute commute each way, 5 days a week for 46 weeks, takes 230 hours a year, almost 29 working days of 8 hours. If an hour of your time is worth 20, that time is worth 4,600 a year; add what the journey itself costs each day, such as fares, fuel and parking, to see the full yearly cost of the commute.',
      method: [
        'Commuting days = days a week x weeks a year; hours a year = minutes one way x 2 x commuting days / 60.',
        'Working days = hours / 8. Value of the time = hours x value of an hour; direct cost = cost per day x commuting days; total = both added.',
      ],
      limits: [
        'The value of an hour is yours to choose: your hourly pay is a common starting point, but time spent reading on a train is not the same as time spent driving in traffic.',
        'Leave, holidays and home office days change the weeks and days: enter the ones you actually travel. Wear on a car and the cost of the car itself are not included unless you add them to the cost per day.',
      ],
      examples: [
        { id: '30min', title: '30 minutes each way, 5 days, 46 weeks', input: { minutesOneWay: 30, daysPerWeek: 5, weeksPerYear: 46, valuePerHour: 20, costPerDay: 0 } },
        { id: 'hybrid', title: '45 minutes each way, 3 office days, 8 a day in fares', input: { minutesOneWay: 45, daysPerWeek: 3, weeksPerYear: 46, valuePerHour: 25, costPerDay: 8 } },
      ],
      cta: 'areas', cta2: 'move', related: ['commute-cost-calculator', 'rent-vs-commute-calculator', 'bike-commute-savings-calculator', 'salary-converter'],
    }),
    base({
      id: 'K0028', category: 'transport', family: 'driving', slug: 'ev-trip-charging-cost-calculator', engineId: 'MOBILITY_COST', fn: 'evTripCost',
      name: 'EV Trip Charging Cost', line: 'Charging cost of a trip, home and fast charging',
      title: 'EV Trip Charging Cost Calculator: Home and Fast Charging | LIVDAR',
      description: 'What a trip in an electric car costs to charge: the energy it needs, charging losses, the split between home and fast charging and the cost per 100 km or miles.',
      h1: 'EV trip charging cost calculator',
      intro: 'Enter the trip, your car\'s consumption and your prices. The prices filled in are examples only: replace them with your tariff and the price shown at the charger.',
      inputs: [
        f('distance', 'number', { label: 'Trip distance', default: 400, exclusiveMin: 0, max: 100000 }),
        f('unit', 'select', { label: 'Distance in', default: 'km', options: opts([['km', 'km'], ['mi', 'miles']]) }),
        f('kwhPer100km', 'number', { label: 'Consumption', suffix: 'kWh/100 km', default: 17, exclusiveMin: 0, max: 100 }),
        f('homePrice', 'number', { label: 'Home electricity price per kWh (example)', default: 0.25, min: 0, max: MONEY_MAX }),
        f('fastPrice', 'number', { label: 'Fast charger price per kWh (example)', default: 0.6, min: 0, max: MONEY_MAX }),
        f('fastSharePct', 'number', { label: 'Share charged at fast chargers', suffix: '%', default: 50, min: 0, max: 100 }),
        f('lossPct', 'number', { label: 'Charging losses (assumption)', suffix: '%', default: 10, min: 0, max: 50, advanced: true }),
        currency(),
      ],
      output: {
        headline: { path: 'total', format: 'money', label: 'Charging cost of the trip' },
        stats: [
          { path: 'used', format: 'kwh', label: 'Energy the car uses' }, { path: 'drawn', format: 'kwh', label: 'Energy from the chargers' },
          { path: 'homeCost', format: 'money', label: 'Home charging' }, { path: 'fastCost', format: 'money', label: 'Fast charging' },
          { path: 'per100km', format: 'money', label: 'Cost per 100 km' }, { path: 'per100mi', format: 'money', label: 'Cost per 100 miles' },
        ],
      },
      answer: 'A 400 km trip at 17 kWh per 100 km uses 68 kWh from the battery; with 10% charging losses the chargers supply about 75.6 kWh. Charging half at home at 0.25 per kWh and half at a fast charger at 0.60 per kWh costs about 32.11, or 8.03 per 100 km. These prices are examples only: enter your own tariff and the price shown at the charger.',
      method: [
        'Distance in miles is converted at 1 mile = 1.609344 km. Energy used = km x kWh/100 km / 100.',
        'Energy from the chargers = energy used / (1 - charging losses %). The fast charging share of it is billed at the fast charger price, the rest at the home price; cost per 100 km = cost / km x 100.',
        'Charging losses of 10% are an assumption, not a measured figure for your car: change them under More options.',
      ],
      limits: [
        'Consumption rises with motorway speed, cold, heating, load and hills: use your car\'s own trip average. In mi/kWh, kWh/100 km = 62.137 / (mi/kWh).',
        'Charging networks may add session fees, minute fees or a subscription, and home tariffs can change by time of day: enter the price per kWh you actually pay. The energy already in the battery at the start is counted at the prices entered.',
      ],
      examples: [
        { id: 'road-trip', title: '400 km, half at home and half at fast chargers', input: { distance: 400, unit: 'km', kwhPer100km: 17, homePrice: 0.25, fastPrice: 0.6, fastSharePct: 50, lossPct: 10 } },
        { id: 'miles', title: '300 miles, all at fast chargers', input: { distance: 300, unit: 'mi', kwhPer100km: 19, homePrice: 0.17, fastPrice: 0.48, fastSharePct: 100, lossPct: 10 } },
      ],
      cta: 'move', cta2: 'stay', related: ['ev-range-calculator', 'ev-charging-time-calculator', 'ev-vs-petrol-cost-calculator', 'road-trip-fuel-cost-calculator'],
    }),
    base({
      id: 'K0029', category: 'everyday', family: 'units', slug: 'gallons-to-pounds', engineId: 'UNITS', fn: 'gallonsPounds',
      sourceIds: ['nistUnits', 'usgsWaterDensity', 'greetFuelDensity'], sources: [USGS, GREET, NIST],
      name: 'Gallons to Pounds', line: 'Weight of a US gallon of water, gasoline or diesel',
      title: 'Gallons to Pounds Converter: Water, Gasoline, Diesel | LIVDAR',
      description: 'Convert US gallons to pounds and pounds to gallons for water, gasoline, diesel, ethanol and biodiesel, with litres and kilograms and the density used.',
      h1: 'Gallons to pounds converter',
      intro: 'Pick the liquid and enter an amount in gallons; switch the unit to pounds to convert the other way.',
      terms: { water4: 'Water at 4 °C (39 °F)', water21: 'Water at 21 °C (70 °F)', gasoline: 'Gasoline (conventional)', diesel: 'Diesel (low sulfur)', ethanol: 'Ethanol', biodiesel: 'Biodiesel (B100)' },
      inputs: [
        f('value', 'number', { label: 'Amount', default: 1, min: 0, max: 1e9 }),
        f('from', 'select', { label: 'From', default: 'gal', options: opts([['gal', 'US gallons (gal)'], ['lb', 'Pounds (lb)'], ['l', 'Litres (L)'], ['kg', 'Kilograms (kg)']]) }),
        f('liquid', 'select', { label: 'Liquid', default: 'water4', options: opts([['water4', 'Water at 4 °C (39 °F)'], ['water21', 'Water at 21 °C (70 °F)'], ['gasoline', 'Gasoline (conventional)'], ['diesel', 'Diesel (low sulfur)'], ['ethanol', 'Ethanol'], ['biodiesel', 'Biodiesel (B100)']]) }),
      ],
      output: {
        headline: { path: 'headline', format: 'qty', label: 'Converted' },
        stats: [
          { path: 'lb', format: 'qty', label: 'Pounds' }, { path: 'gal', format: 'qty', label: 'US gallons' },
          { path: 'kg', format: 'qty', label: 'Kilograms' }, { path: 'l', format: 'qty', label: 'Litres' },
          { path: 'lbPerGal', format: 'num3', label: 'Pounds per US gallon' }, { path: 'kgPerL', format: 'num3', label: 'Kilograms per litre' },
        ],
        table: { path: 'liquids', columns: [{ path: 'liquid', label: 'Liquid', format: 'term' }, { path: 'lbPerGal', label: 'lb per US gal', format: 'num3' }, { path: 'kgPerL', label: 'kg per L', format: 'num3' }, { path: 'weight', label: 'Weight of the same volume', format: 'qty' }] },
      },
      answer: 'A US gallon of water weighs about 8.345 lb (3.785 kg) at 4 °C, where water is densest, and about 8.33 lb at room temperature. Gasoline is lighter, about 6.2 lb per gallon, and low sulfur diesel about 7.1 lb. To go from pounds to gallons, divide the weight by the pounds per gallon of the liquid: 100 lb of water is about 11.98 gallons.',
      method: [
        'Pounds = gallons x 3.785411784 L x density in kg/L / 0.45359237 kg; gallons = pounds x 0.45359237 / density / 3.785411784. Both factors are exact by definition (NIST).',
        'Densities: water 1.00000 g/cm³ at 4 °C and 0.99802 g/cm³ at 21 °C (USGS); conventional gasoline 2,819 g, low sulfur diesel 3,206 g, ethanol 2,988 g and biodiesel 3,361 g per US gallon (Argonne GREET model).',
      ],
      limits: [
        'Density changes with temperature, and for fuels with the season, the grade and the blend (E10 gasoline, B5 or B20 diesel), so a real gallon can weigh a little more or less. Liquids are sold by volume at the pump; the weight here is for planning loads and shipping.',
        'A US gallon is 3.785 L; the UK (imperial) gallon of 4.546 L is about 20% larger, so a UK gallon of water weighs about 10 lb.',
      ],
      examples: [
        { id: 'water', title: '1 gallon of water', input: { value: 1, from: 'gal', liquid: 'water4' } },
        { id: 'gasoline', title: '15 gallons of gasoline (a car tank)', input: { value: 15, from: 'gal', liquid: 'gasoline' } },
        { id: 'diesel-lb', title: '500 lb of diesel in gallons', input: { value: 500, from: 'lb', liquid: 'diesel' } },
      ],
      cta: 'move', cta2: 'pulse', related: ['liters-to-gallons', 'kg-to-lbs', 'gallons-to-quarts', 'fuel-range-calculator'],
    }),
  ];
}
