// Batch 4 of the Universal Tools Engine registry: the remaining distinct
// microtools of the research inventory (airport facts, journeys, checkers,
// generators and rules with an official source), the modes they cover, and the
// triage of every candidate that is not a tool of its own (reused, blocked or
// rejected, with the reason). All new pages are HOLD; rule-based tools are
// riskClass 'regulated' and need a recorded domain review before approval.

import { schemaField as f } from './core.js';
import { COUNTRY_OPTIONS } from './engines/country.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const names = (prefix, n) => Array.from({ length: n }, (_, i) => `${prefix} ${String.fromCharCode(65 + i)}`).map((x) => ({ value: x, label: x }));
const base = (o) => ({ status: 'HOLD', researchDecision: 'UNVALIDATED_CANDIDATE_IMPLEMENTED', riskClass: 'low', sourceIds: [], sources: [], batch: 4, ...o });
const LHR = { kind: 'airport', iata: 'LHR', name: 'London Heathrow Airport', country: 'GB', lat: 51.47075, lon: -0.45991 };
const EUR_LEX_261 = { name: 'Regulation (EC) No 261/2004, Articles 5 to 8 (EUR-Lex)', url: 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32004R0261' };
const UK_261 = { name: 'UK Regulation 261/2004, Article 7 (legislation.gov.uk)', url: 'https://www.legislation.gov.uk/eur/2004/261/article/7' };
// Article 5(1)(c) (cancellation notice): the EU and UK texts, the 2027 amendment and the CAA's guidance, read on 27 December 2026.
const UK_261_ART5 = { name: 'UK Regulation 261/2004, Article 5 (legislation.gov.uk)', url: 'https://www.legislation.gov.uk/eur/2004/261/article/5' };
const EU_2026_2202 = { name: 'Regulation (EU) 2026/2202, amending Regulation (EC) No 261/2004 from 23 October 2027 (EUR-Lex)', url: 'https://eur-lex.europa.eu/eli/reg/2026/2202/oj/eng' };
const CAA_CANCEL = { name: 'UK Civil Aviation Authority: cancellations', url: 'https://www.caa.co.uk/air-passengers/travel-problems-and-rights/flight-delays-and-cancellations/cancellations/' };
const YE_AIR = { name: 'Your Europe: air passenger rights', url: 'https://europa.eu/youreurope/citizens/travel/passenger-rights/air/index_en.htm' };
const SBC = { name: 'Schengen Borders Code, Regulation (EU) 2016/399, Article 6 (EUR-Lex; consolidated text of 10 July 2024 read on 20 December 2026)', url: 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32016R0399' };
const YE_CARRY = { name: 'Your Europe: alcohol, tobacco and cash allowances', url: 'https://europa.eu/youreurope/citizens/travel/carry/alcohol-tobacco-cash/index_en.htm' };
const CASH_EU = { name: 'Regulation (EU) 2018/1672, Article 3 (EUR-Lex)', url: 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32018R1672' };
// The 2020 guidance page now redirects here (GOV.UK, page updated 31 October 2024, read on 21 December 2026).
const CASH_UK = { name: 'GOV.UK: Take cash in and out of the UK', url: 'https://www.gov.uk/take-cash-in-out-uk' };
const CASH_US = { name: '31 CFR 1010.340 (eCFR)', url: 'https://www.ecfr.gov/current/title-31/subtitle-B/chapter-X/part-1010/subpart-C/section-1010.340' };
const CAA_DELAYS = { name: 'UK Civil Aviation Authority: delays', url: 'https://www.caa.co.uk/air-passengers/travel-problems-and-rights/flight-delays-and-cancellations/delays/' };
const FCDO_ISSUE = (country, slug) => ({ name: `GOV.UK foreign travel advice: ${country}, entry requirements (a passport issued less than 10 years before you arrive), read on 27 December 2026. Open Government Licence v3.0`, url: `https://www.gov.uk/foreign-travel-advice/${slug}/entry-requirements` });
const SCHENGEN_HANDBOOK = { name: 'Practical Handbook for Border Guards (Schengen Handbook), section 3.1 (Council document 14348/22 ADD 1)', url: 'https://data.consilium.europa.eu/doc/document/ST-14348-2022-ADD-1/en/pdf' };
const EF_VO = { name: 'Germany: Einreise-Freimengen-Verordnung, section 2', url: 'https://www.gesetze-im-internet.de/ef-vo_2008/__2.html' };
const AT_GOODS = { name: 'Austria: oesterreich.gv.at, importing other goods', url: 'https://www.oesterreich.gv.at/themen/eu_und_international/einfuhr-von-waren-nach-oesterreich-und-zoll/1/Seite.2960303.html' };
const FR_GOODS = { name: 'France: douane.gouv.fr, allowances in value and quantity', url: 'https://www.douane.gouv.fr/fiche/franchises-douanieres-et-fiscales-en-valeur-et-en-quantites' };
const MONTREAL = { name: 'Montreal Convention 1999, Articles 17, 31 and 35 (EUR-Lex, OJ L 194, 18.7.2001)', url: 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:22001A0718(01)' };

const ACCESS_SECTIONS = [
  { title: 'Before you book', items: [['Ask for the exact door widths of the room and bathroom'], ['Ask whether the shower is roll-in or has a step', 'wheelchair'], ['Ask for the bed height', 'wheelchair'], ['Ask for a room near the lift'], ['Ask whether there is step-free access from the entrance'], ['Ask for a visual fire alarm and vibrating alert', 'hearing'], ['Ask whether staff can describe the room layout on arrival', 'vision'], ['Ask whether service animals are welcome', 'serviceAnimal']] },
  { title: 'Flights', items: [['Request assistance at least 48 hours before the flight'], ['Give the wheelchair type, size and weight to the airline', 'wheelchair'], ['Ask for the battery type and how to disconnect it', 'powerChair'], ['Take a note of how to fold or dismantle the chair', 'wheelchair'], ['Ask to keep the chair until the aircraft door', 'wheelchair'], ['Check the airline\'s rules for service animals and their documents', 'serviceAnimal']] },
  { title: 'Medication and equipment', items: [['Carry medication in hand luggage with a copy of the prescription', 'medication'], ['Pack chargers and a plug adapter for powered equipment', 'powerChair'], ['Take spare parts for the chair, such as an inner tube', 'wheelchair'], ['Note the nearest repair shop for mobility equipment', 'wheelchair']] },
  { title: 'At the destination', items: [['Check step-free routes on public transport'], ['Book an accessible taxi in advance', 'wheelchair'], ['Save the local emergency number'], ['Check opening hours and accessible entrances of the places you plan to visit']] },
];

const BABY_SECTIONS = [
  { title: 'Documents', items: [['Passport or ID for the child'], ['Letter of consent if one parent travels alone', 'oneParent'], ['Birth certificate copy', 'oneParent']] },
  { title: 'On the plane', items: [['Infant seat belt or approved car seat, if the airline allows it', 'flying'], ['Milk or formula for the journey and a little extra'], ['Something to suck on take-off and landing', 'flying'], ['Change of clothes for the child and for you'], ['Nappies for the journey plus three'], ['Wipes and changing mat']] },
  { title: 'Stroller', items: [['Check the airline\'s stroller rules: gate check or hold', 'stroller'], ['Bag to protect the stroller', 'stroller'], ['Note the folded size of the stroller', 'stroller']] },
  { title: 'At the destination', items: [['Car seat, or book a car with one', 'driving'], ['Travel cot or confirm one at the accommodation', 'sleeping'], ['Sun hat and child sunscreen', 'sunny'], ['Children\'s medicine and thermometer'], ['Familiar toy or blanket']] },
];

export function batch4Tools(currency) {
  return [
    base({
      id: 'T0005', slug: 'airport-information-lookup', category: 'travel', family: 'flights', engineId: 'GEO', fn: 'airportInfo', needsPlaces: true, modes: ['T0006', 'T0007'],
      name: 'Airport Information', line: 'Elevation, runways, time zone',
      title: 'Airport Information Lookup: Elevation, Runways, Time Zone | LIVDAR',
      description: 'Look up any airport with a scheduled service: its elevation, longest runway, number of runways and its time zone and UTC offset on a date.',
      h1: 'Airport information lookup', intro: 'Pick an airport by name, city or code.',
      inputs: [
        f('airport', 'place', { label: 'Airport', placeholder: 'Airport name or code', kinds: ['airport'], default: LHR }),
        f('date', 'date', { label: 'Date for the UTC offset', default: '@today', advanced: true }),
      ],
      output: { headline: { path: 'elevationM', format: 'mElev', label: 'Elevation' }, stats: [{ path: 'elevationFt', format: 'ftInt', label: 'Elevation in feet' }, { path: 'longestM', format: 'mInt', label: 'Longest runway' }, { path: 'runways', format: 'int', label: 'Open runways' }, { path: 'surface', format: 'text', label: 'Surface' }, { path: 'zone', format: 'text', label: 'Time zone' }, { path: 'offset', format: 'text', label: 'UTC offset' }] },
      answer: 'An airport\'s elevation is the height of its highest landing area above sea level, published in feet. High airports such as La Paz or Denver need longer runways because thinner air reduces engine thrust and lift.',
      method: ['Elevation and runways come from the OurAirports open dataset; the longest open runway and the count of open runways are shown.', 'The time zone is the airport\'s own IANA zone, taken from the nearest town in its own country and checked by hand near zone boundaries; the offset is for the date you choose.'],
      limits: ['Not for navigation or flight planning; use official aeronautical publications.', 'Airports without a scheduled service and an IATA code are not listed.'],
      sourceIds: ['ourairports', 'geonames', 'iana-tz'], sources: [{ name: 'OurAirports, open data (public domain)', url: 'https://ourairports.com/data/' }, { name: 'GeoNames geographical database (CC BY 4.0)', url: 'https://www.geonames.org/' }, { name: 'IANA Time Zone Database', url: 'https://www.iana.org/time-zones' }],
      examples: [{ id: 'lpb', title: 'La Paz El Alto', input: { airport: 'LPB', date: '2027-01-15' } }, { id: 'den', title: 'Denver', input: { airport: 'DEN', date: '2027-01-15' } }],
      cta: 'move', related: ['accessible-travel-checklist', 'nearest-airport-finder', 'flight-distance-calculator', 'time-zone-converter'],
    }),
    base({
      id: 'T0020', slug: 'total-travel-time-calculator', category: 'travel', family: 'flights', engineId: 'TIME', fn: 'journeyTime',
      name: 'Total Travel Time', line: 'Legs, layovers and arrival',
      title: 'Total Travel Time Calculator: Flights and Layovers | LIVDAR',
      description: 'Add up a journey with several flights and layovers: total time, time in the air and waiting, and the arrival on the destination\'s clock.',
      h1: 'Total travel time calculator', intro: 'Enter the departure and each leg with the layover after it.',
      inputs: [
        f('departure', 'datetime-local', { label: 'Departure (local time)', default: '@now' }),
        f('from', 'zone', { label: 'Departure time zone', default: '@local' }),
        f('to', 'zone', { label: 'Arrival time zone', default: 'Asia/Singapore' }),
        f('legs', 'list', { label: 'Legs', minItems: 1, maxItems: 6, default: [{ flightMinutes: 420, connectionMinutes: 150 }, { flightMinutes: 390, connectionMinutes: 0 }], item: [f('flightMinutes', 'number', { label: 'Flight, min', min: 0, max: 1500 }), f('connectionMinutes', 'number', { label: 'Layover after, min', min: 0, max: 2880, default: 0 })] }),
        f('fold', 'select', { label: 'If the departure time happens twice', default: 'earlier', options: opts([['earlier', 'First time'], ['later', 'Second time']]), advanced: true }),
      ],
      output: { headline: { path: 'total', format: 'minutesHM', label: 'Total travel time' }, stats: [{ path: 'arrival', format: 'wall', label: 'Arrival' }, { path: 'flying', format: 'minutesHM', label: 'In the air' }, { path: 'waiting', format: 'minutesHM', label: 'Layovers' }] },
      answer: 'The total time of a journey with connections is every flight plus every layover between them. The arrival time is that total added to the departure, read on the destination\'s clock with its own daylight saving time.',
      method: ['Total = sum of flight times + sum of layovers before the last leg.', 'Arrival = departure instant + total, shown in the arrival time zone.'],
      limits: ['Use the scheduled block times from your booking; delays are not predicted.'],
      examples: [{ id: '2legs', title: 'Two legs via a hub', input: { departure: '2027-03-15T21:30', from: 'Europe/London', to: 'Asia/Singapore', legs: [{ flightMinutes: 420, connectionMinutes: 150 }, { flightMinutes: 390, connectionMinutes: 0 }] } }],
      cta: 'move', related: ['layover-calculator', 'flight-arrival-time-calculator', 'time-zone-converter'],
    }),
    base({
      id: 'T0065', slug: 'road-trip-planner', category: 'transport', family: 'driving', engineId: 'DURATION', fn: 'roadTripPlan', transform: 'roadLegs',
      name: 'Road Trip Planner', line: 'Split a drive into days',
      title: 'Road Trip Planner: Split the Drive into Days | LIVDAR',
      description: 'Split a road trip into driving days: enter each leg\'s distance, your average speed and the most you want to drive a day.',
      h1: 'Road trip planner', intro: 'Enter the legs in order, with the distance of each.',
      inputs: [
        f('legs', 'list', { label: 'Legs', minItems: 1, maxItems: 10, default: [{ label: 'Stop A', km: 420 }, { label: 'Stop B', km: 310 }, { label: 'Stop C', km: 560 }], item: [f('label', 'select', { label: 'To', options: names('Stop', 10) }), f('km', 'number', { label: 'Distance', min: 0, max: 5000 })] }),
        f('unit', 'select', { label: 'Distances in', default: 'km', options: opts([['km', 'km'], ['mi', 'miles']]) }),
        f('speed', 'number', { label: 'Average speed', suffix: 'km/h or mph', default: 80, min: 5, max: 150 }),
        f('maxHours', 'number', { label: 'Most driving a day', suffix: 'hours', default: 6, min: 0.5, max: 16 }),
        f('economy', 'number', { label: 'Fuel economy (0 to leave fuel out)', default: 0, min: 0, max: 1000, step: 0.1, advanced: true }),
        f('economyUnit', 'select', { label: 'Fuel economy unit', default: 'l100km', options: opts([['l100km', 'L/100 km'], ['kml', 'km/L'], ['mpg_us', 'mpg (US)'], ['mpg_uk', 'mpg (UK)']]), advanced: true }),
        f('fuelPrice', 'number', { label: 'Fuel price (per litre, or per US gallon with mpg US)', default: 0, min: 0, max: 1000, step: 0.01, advanced: true }),
        currency(),
      ],
      output: { headline: { path: 'days', format: 'days', label: 'Driving days' }, stats: [{ path: 'totalKm', format: 'int', label: 'Total distance' }, { path: 'hours', format: 'decimalHours', label: 'Driving time' }, { path: 'fuelQty', format: 'qty', label: 'Fuel needed' }, { path: 'fuelCost', format: 'money', label: 'Fuel cost' }], table: { path: 'rows', columns: [{ path: 'day', label: 'Day' }, { path: 'km', label: 'Distance', format: 'int' }, { path: 'hours', label: 'Hours', format: 'num1' }, { path: 'reach', label: 'You reach' }] } },
      answer: 'Divide the trip into days by the driving you are comfortable with: at 80 km/h on average and 6 hours a day, each day covers about 480 km. A leg longer than a day\'s drive needs an overnight stop on the way.',
      method: ['Each day takes up to maximum hours x average speed; a leg that does not fit carries over to the next day.', 'Fuel, when you enter your fuel economy: litres = km x L/100 km / 100, cost = litres x price; mpg (US) = 235.215 / L/100 km, mpg (UK) = 282.481 / L/100 km, km/L = 100 / L/100 km, from 1 mile = 1.609344 km, 1 US gallon = 3.785411784 L and 1 UK gallon = 4.54609 L (NIST).'],
      sourceIds: ['nistUnits'], sources: [{ name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors (mile, US gallon, UK gallon)', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' }],
      limits: ['Distances are yours: use a route planner for the road distance. Breaks are not included in driving time.'],
      examples: [{ id: '3legs', title: 'Three legs, 6 hours a day', input: { legs: [{ label: 'Stop A', km: 420 }, { label: 'Stop B', km: 310 }, { label: 'Stop C', km: 560 }], unit: 'km', speed: 80, maxHours: 6 } }, { id: 'fuel', title: 'The same trip at 6.5 L/100 km and 1.75 a litre', input: { legs: [{ label: 'Stop A', km: 420 }, { label: 'Stop B', km: 310 }, { label: 'Stop C', km: 560 }], unit: 'km', speed: 80, maxHours: 6, economy: 6.5, economyUnit: 'l100km', fuelPrice: 1.75 } }],
      cta: 'move', related: ['emergency-contact-card-generator', 'driving-time-calculator', 'road-trip-budget-calculator', 'road-trip-fuel-cost-calculator'],
    }),
    base({
      id: 'T0078', slug: 'bike-commute-savings-calculator', category: 'transport', family: 'mobility', engineId: 'MOBILITY_COST', fn: 'bikeSavings',
      name: 'Bike Commute Savings', line: 'Savings and payback of a bike',
      title: 'Bike Commute Savings Calculator: Payback of a Bike | LIVDAR',
      description: 'How much cycling to work saves a year against your current commute, and how many months until the bike has paid for itself.',
      h1: 'Bike commute savings calculator', intro: 'Enter what a day of commuting costs you now in fares, fuel or parking, the days a week you would cycle and the weeks a year, then the bike\'s price and a year of upkeep. The tool shows the yearly saving and how long the bike takes to pay for itself.',
      inputs: [
        f('costPerDay', 'number', { label: 'Current commute cost per day', default: 6, min: 0 }),
        f('daysPerWeek', 'number', { label: 'Days you would cycle a week', default: 3, min: 0, max: 7 }),
        f('weeksPerYear', 'number', { label: 'Weeks a year', default: 44, min: 0, max: 52 }),
        f('bikePrice', 'number', { label: 'Bike and gear', default: 900, min: 0 }),
        f('upkeepYear', 'number', { label: 'Upkeep a year', default: 120, min: 0, advanced: true }),
        currency(),
      ],
      terms: { never: 'Never at these figures: the upkeep is at least what the commute saves' },
      output: {
        headline: { path: 'paybackMonths', format: 'monthsDec', label: 'Pays for itself in', ifNull: 'noPayback' }, stats: [{ path: 'saved', format: 'money', label: 'Commute saved a year' }, { path: 'netYear', format: 'money', label: 'Net saving a year' }],
        chart: { label: 'Net saving since buying the bike', path: 'running', kind: 'line', x: { path: 'month', label: 'Months after buying the bike', format: 'int' }, series: [{ path: 'net', label: 'Net saving', format: 'moneySigned' }], marks: [{ path: 'paybackMonths', label: 'Pays for itself', format: 'monthsDec' }] },
      },
      answer: 'A bike pays for itself when the fares or fuel you stop paying cover its price. Multiply the daily commute cost by the days you would cycle, take off a year of upkeep, and divide the bike\'s price by that saving.',
      method: ['Saved = cost per day x days a week x weeks; net = saved - upkeep; payback = bike price / net x 12 months.', 'Weeks per year leaves out holidays and the weeks of bad weather when you would not cycle.', 'The chart shows the net saving after each year, net x years - bike price, until twice the payback time; it crosses zero when the bike has paid for itself.'],
      limits: ['Weather and season change how often you cycle; enter a realistic number of days.'],
      examples: [{ id: '3d', title: '3 days a week instead of 6 a day', input: { costPerDay: 6, daysPerWeek: 3, weeksPerYear: 44, bikePrice: 900, upkeepYear: 120 } }, { id: 'ebike', title: 'An e-bike 4 days a week instead of 9 a day', input: { costPerDay: 9, daysPerWeek: 4, weeksPerYear: 46, bikePrice: 2500, upkeepYear: 200 } }],
      cta: 'move', related: ['cycling-time-calculator', 'commute-cost-calculator'],
    }),
    base({
      id: 'T0122', slug: 'vat-refund-calculator', category: 'travel', family: 'trip-money', engineId: 'BUDGET', fn: 'vatRefund',
      name: 'VAT Refund', line: 'Tax-free shopping refund',
      title: 'VAT Refund Calculator: Tax-Free Shopping Abroad | LIVDAR',
      description: 'Estimate the VAT refund on tax-free shopping abroad: the VAT inside the price at the country\'s rate, minus the refund operator\'s fees.',
      h1: 'VAT refund calculator', intro: 'Enter the price you paid including VAT, the VAT rate where you bought it and the refund operator\'s fees, as a percentage of the VAT and as a fixed fee per form. The result is the VAT in the price, the fees and what you get back.',
      inputs: [
        f('price', 'number', { label: 'Price paid, VAT included', default: 500, min: 0 }),
        f('vatPct', 'number', { label: 'VAT rate', suffix: '%', default: 20, min: 0, max: 30 }),
        f('feePct', 'number', { label: 'Operator fee', suffix: '% of the VAT', default: 25, min: 0, max: 100 }),
        f('fixedFee', 'number', { label: 'Fixed fee', default: 0, min: 0, advanced: true }),
        currency(),
      ],
      output: { headline: { path: 'refund', format: 'money', label: 'Estimated refund' }, stats: [{ path: 'vat', format: 'money', label: 'VAT in the price' }, { path: 'fees', format: 'money', label: 'Fees' }, { path: 'effectivePct', format: 'pct', label: 'Refund as % of price' }] },
      answer: 'The VAT inside a price is price x rate / (100 + rate): at 20%, one sixth of what you paid. Refund operators keep part of it as a fee, so a 20% VAT rate typically returns 10 to 15% of the price.',
      method: ['VAT = price x rate / (100 + rate). Refund = VAT - (VAT x fee % + fixed fee).', 'VAT as a share of the price = rate / (100 + rate): at 20% VAT that is 16.7% of the price, at 19% it is 16.0%.'],
      limits: ['Eligibility, minimum purchase amounts and export validation deadlines are set by each country and are not checked.'],
      examples: [{ id: '500', title: '500 at 20% VAT', input: { price: 500, vatPct: 20, feePct: 25, fixedFee: 0 } }, { id: '1200', title: '1,200 at 19% VAT with a fixed fee', input: { price: 1200, vatPct: 19, feePct: 15, fixedFee: 3 } }],
      cta: 'pulse', related: ['currency-exchange-cost-calculator', 'travel-budget-pace-calculator'],
    }),
    base({
      id: 'T0183', slug: 'travel-expense-report-calculator', category: 'work', family: 'pay', engineId: 'BUDGET', fn: 'expenseReport', modes: ['T0356'],
      name: 'Travel Expense Report', line: 'Totals by category and policy',
      title: 'Travel Expense Report Calculator with Policy Limits | LIVDAR',
      description: 'Total a business trip\'s expenses by category in your currency, and check them against your company\'s limits per night, per day and per trip.',
      h1: 'Travel expense report calculator', intro: 'Enter each expense with its category and exchange rate, and your policy limits.',
      inputs: [
        f('items', 'list', { label: 'Expenses', minItems: 1, maxItems: 30, default: [{ category: 'Lodging', amount: 480, rate: 1 }, { category: 'Meals', amount: 135, rate: 1 }, { category: 'Transport', amount: 220, rate: 1 }], item: [f('category', 'select', { label: 'Category', options: opts([['Lodging', 'Lodging'], ['Meals', 'Meals'], ['Transport', 'Transport'], ['Other', 'Other']]) }), f('amount', 'number', { label: 'Amount', min: 0 }), f('rate', 'number', { label: 'Rate to your currency', exclusiveMin: 0, default: 1 })] }),
        f('nights', 'integer', { label: 'Nights', default: 3, min: 0, max: 365 }),
        f('days', 'integer', { label: 'Days', default: 4, min: 0, max: 366 }),
        f('capLodging', 'number', { label: 'Lodging limit per night', default: 170, min: 0, advanced: true }),
        f('capMeals', 'number', { label: 'Meals limit per day', default: 40, min: 0, advanced: true }),
        f('capTransport', 'number', { label: 'Transport limit per trip', default: 0, min: 0, advanced: true }),
        f('capOther', 'number', { label: 'Other limit per trip', default: 0, min: 0, advanced: true }),
        currency(),
      ],
      output: { headline: { path: 'total', format: 'money', label: 'Total expenses' }, stats: [{ path: 'over', format: 'money', label: 'Above policy' }, { path: 'claimable', format: 'money', label: 'Within policy' }], table: { path: 'rows', columns: [{ path: 'category', label: 'Category' }, { path: 'total', label: 'Total', format: 'money' }, { path: 'cap', label: 'Limit', format: 'money' }, { path: 'over', label: 'Over', format: 'money' }] } },
      answer: 'An expense report converts every receipt into your currency, adds them up by category and compares each category with your policy: lodging per night, meals per day and transport per trip. Limits set to zero are not checked.',
      method: ['Each expense x its rate, summed by category. Limits: lodging x nights, meals x days, transport and other per trip.'],
      limits: ['Your company\'s policy decides what is claimable; tax-free allowances are not applied. Amounts stay in your browser.'],
      examples: [{ id: '3n', title: 'A 3-night trip', input: { items: [{ category: 'Lodging', amount: 480, rate: 1 }, { category: 'Meals', amount: 135, rate: 1 }, { category: 'Transport', amount: 220, rate: 1 }], nights: 3, days: 4, capLodging: 170, capMeals: 40 } }],
      cta: 'work', related: ['per-diem-calculator', 'conference-trip-budget-calculator', 'trip-expense-splitter'],
    }),
    base({
      id: 'T0136', slug: 'bill-split-by-income-calculator', category: 'relocation', family: 'home', engineId: 'HOUSING', fn: 'incomeSplit',
      name: 'Split by Income', line: 'Fair shares of rent and bills',
      title: 'Split Rent and Bills by Income Calculator | LIVDAR',
      description: 'Split rent or shared bills fairly in proportion to each person\'s income, to the cent, for couples and shared homes.',
      h1: 'Split rent and bills by income', intro: 'Enter the amount to share, such as the rent or a monthly bill, and each person\'s income on the same basis, for example monthly net pay. Each person pays the share of the bill that matches their share of the total income.',
      inputs: [
        f('total', 'number', { label: 'Amount to split', default: 1800, min: 0 }),
        f('people', 'list', { label: 'People', minItems: 2, maxItems: 6, default: [{ label: 'Person A', income: 3200 }, { label: 'Person B', income: 2400 }], item: [f('label', 'select', { label: 'Person', options: names('Person', 6) }), f('income', 'number', { label: 'Income', min: 0 })] }),
        currency(),
      ],
      output: { table: { path: 'rows', columns: [{ path: 'label', label: 'Person' }, { path: 'pct', label: 'Share', format: 'pct' }, { path: 'amount', label: 'Pays', format: 'money' }] } },
      answer: 'Splitting by income means each person pays the same share of the bill as their share of the household income. With incomes of 3,200 and 2,400, the shares are 57% and 43%. On a rent of 1,500 that is about 857 and 643.',
      method: ['Share = income / total income; payment = share x amount, in cents, with the rounding on the last person.', 'Use the same basis for every income, all net or all gross and all monthly or all yearly, or the shares will be wrong.'],
      limits: ['Use the same basis for everyone, all net or all gross income. For splitting by room size, use the rent split calculator.'],
      examples: [{ id: '2', title: 'Two incomes', input: { total: 1800, people: [{ label: 'Person A', income: 3200 }, { label: 'Person B', income: 2400 }] } }, { id: '3', title: 'Three housemates, a rent of 2,400', input: { total: 2400, people: [{ label: 'Person A', income: 4000 }, { label: 'Person B', income: 2500 }, { label: 'Person C', income: 1500 }] } }],
      cta: 'areas', related: ['rent-split-calculator', 'trip-expense-splitter'],
    }),
    base({
      id: 'T0333', slug: 'itinerary-overlap-checker', category: 'travel', family: 'trip-money', engineId: 'CALENDAR', fn: 'overlapCheck',
      name: 'Itinerary Overlap Checker', line: 'Clashes and gaps in bookings',
      title: 'Itinerary Checker: Find Overlapping Bookings and Gaps | LIVDAR',
      description: 'Check a trip\'s bookings for clashes: overlapping flights, stays or tours, and the gaps between them, from start and end times you enter.',
      h1: 'Itinerary overlap checker', intro: 'Enter each booking with its start and end, in local time.',
      inputs: [
        f('bookings', 'list', { label: 'Bookings', minItems: 2, maxItems: 15, default: [{ label: 'Booking A', start: '2027-05-10T14:00', end: '2027-05-13T11:00' }, { label: 'Booking B', start: '2027-05-13T10:30', end: '2027-05-13T13:00' }, { label: 'Booking C', start: '2027-05-13T15:00', end: '2027-05-16T11:00' }], item: [f('label', 'select', { label: 'Booking', options: names('Booking', 15) }), f('start', 'datetime-local', { label: 'Starts' }), f('end', 'datetime-local', { label: 'Ends' })] }),
      ],
      output: { headline: { path: 'overlaps', format: 'int', label: 'Overlaps found' }, table: { path: 'rows', columns: [{ path: 'kind', label: 'Type' }, { path: 'pair', label: 'Bookings' }, { path: 'minutes', label: 'Length', format: 'minutesHM' }] } },
      answer: 'Two bookings clash when the second starts before the first ends. Sorting bookings by start time and comparing each with the ones after it finds every clash, and the time between one end and the next start shows the gaps.',
      method: ['Bookings are sorted by start; any later booking starting before an earlier one ends is an overlap. Gaps are measured between consecutive bookings.'],
      limits: ['Enter all times on the same clock, or convert them first with the time zone converter.'],
      examples: [{ id: '3', title: 'A stay, a tour and a second stay', input: { bookings: [{ label: 'Booking A', start: '2027-05-10T14:00', end: '2027-05-13T11:00' }, { label: 'Booking B', start: '2027-05-13T10:30', end: '2027-05-13T13:00' }, { label: 'Booking C', start: '2027-05-13T15:00', end: '2027-05-16T11:00' }] } }],
      cta: 'stay', related: ['layover-calculator', 'date-calculator'],
    }),
    base({
      id: 'T0227', slug: 'emergency-contact-card-generator', category: 'travel', family: 'trip-money', engineId: 'CHECKLIST_GEN', fn: 'emergencyCard',
      name: 'Emergency Card', line: 'A card to print or save',
      title: 'Travel Emergency Contact Card Generator | LIVDAR',
      description: 'Make a travel emergency card with your contacts, insurer, allergies and where you are staying, to print or save. Nothing leaves your browser.',
      h1: 'Emergency contact card generator', intro: 'Fill in what you want on the card; leave the rest empty.',
      inputs: [
        ...[['name', 'Your name'], ['nationality', 'Nationality'], ['bloodType', 'Blood type'], ['allergies', 'Allergies'], ['medication', 'Medication'], ['contactName', 'Emergency contact name'], ['contactPhone', 'Emergency contact phone'], ['insurer', 'Travel insurer'], ['policy', 'Policy number'], ['insurerPhone', 'Insurer assistance line'], ['hotel', 'Where you are staying'], ['embassy', 'Your embassy or consulate'], ['localNumber', 'Local emergency number']].map(([n, l]) => f(n, 'text', { label: l, required: false, maxLength: 80 })),
      ],
      output: { headline: { path: 'filled', format: 'int', label: 'Lines on the card' }, table: { path: 'rows', columns: [{ path: 'label', label: 'Item' }, { path: 'value', label: 'Details' }] } },
      answer: 'An emergency card keeps the facts a stranger or doctor needs in one place: who to call, your insurer\'s assistance line and policy number, allergies and medication, and where you are staying. Keep a copy in your wallet and one on your phone.',
      method: ['The card lists the lines you fill in, in a fixed order; 112 is added as the emergency number if you enter none.'],
      limits: ['What you type stays in this page and is not stored or sent anywhere. 112 works across the EU and in many other countries; check the local number.'],
      examples: [{ id: 'basic', title: 'A basic card', input: { name: 'Alex Example', contactName: 'Sam Example', contactPhone: '+44 20 7946 0000', insurer: 'Your insurer', localNumber: '112' } }],
      cta: 'pulse', related: ['packing-list-generator', 'accessible-travel-checklist'],
    }),
    base({
      id: 'T0289', slug: 'accessible-travel-checklist', category: 'travel', family: 'trip-money', engineId: 'CHECKLIST_GEN', fn: 'checklist', transform: 'checklistAnswers', checklist: ACCESS_SECTIONS, modes: ['T0290'],
      name: 'Accessible Travel Checklist', line: 'Questions and steps to plan',
      title: 'Accessible Travel Checklist: Room, Flight, Equipment | LIVDAR',
      description: 'A checklist for accessible travel, tailored to wheelchair, hearing or vision needs, medication and service animals: what to ask and arrange.',
      h1: 'Accessible travel checklist', intro: 'Tick what applies to you to tailor the list.',
      inputs: [
        f('wheelchair', 'boolean', { label: 'I travel with a wheelchair', default: true }),
        f('powerChair', 'boolean', { label: 'It is a powered wheelchair or scooter', default: false }),
        f('hearing', 'boolean', { label: 'Hearing needs', default: false }),
        f('vision', 'boolean', { label: 'Vision needs', default: false }),
        f('medication', 'boolean', { label: 'I carry medication', default: true }),
        f('serviceAnimal', 'boolean', { label: 'I travel with a service animal', default: false }),
      ],
      output: { headline: { path: 'count', format: 'int', label: 'Items on your list' }, table: { path: 'rows', columns: [{ path: 'section', label: 'When' }, { path: 'item', label: 'To do' }] } },
      answer: 'Accessible travel goes well when the details are confirmed in writing before you book: door widths, shower type and bed height at the hotel, assistance requested at least 48 hours before the flight, and the wheelchair\'s size, weight and battery type given to the airline.',
      method: ['The list combines general steps with those for the needs you tick.'],
      limits: ['A planning aid, not advice on health or legal rights; airlines and hotels set their own procedures.'],
      examples: [{ id: 'chair', title: 'Wheelchair user with medication', input: { wheelchair: true, powerChair: false, medication: true } }],
      cta: 'stay', related: ['packing-list-generator', 'emergency-contact-card-generator'],
    }),
    base({
      id: 'T0276', slug: 'baby-travel-checklist', category: 'travel', family: 'trip-money', engineId: 'CHECKLIST_GEN', fn: 'checklist', transform: 'checklistAnswers', checklist: BABY_SECTIONS,
      name: 'Baby Travel Checklist', line: 'Documents, plane, stroller',
      title: 'Travelling with a Baby Checklist: Plane, Stroller, Car | LIVDAR',
      description: 'A checklist for travelling with a baby or toddler: documents, what to have on the plane, the stroller, car seat and sleeping at the destination.',
      h1: 'Baby travel checklist', intro: 'Tick what applies to your trip.',
      inputs: [
        f('flying', 'boolean', { label: 'We are flying', default: true }),
        f('stroller', 'boolean', { label: 'We take a stroller', default: true }),
        f('driving', 'boolean', { label: 'We will drive or take taxis', default: false }),
        f('sleeping', 'boolean', { label: 'The child needs a cot', default: true }),
        f('sunny', 'boolean', { label: 'Sunny destination', default: false }),
        f('oneParent', 'boolean', { label: 'One parent travels alone with the child', default: false }),
      ],
      output: { headline: { path: 'count', format: 'int', label: 'Items on your list' }, table: { path: 'rows', columns: [{ path: 'section', label: 'Area' }, { path: 'item', label: 'To do or pack' }] } },
      answer: 'Travelling with a baby is easier with documents sorted first (the child\'s own passport, and a consent letter when one parent travels alone), feeds and changes planned for delays, and the stroller and car seat checked against the airline\'s and destination\'s rules.',
      method: ['The list combines the items for every trip with those for the options you tick.'],
      limits: ['Document rules for children differ by country and airline; check them for your trip.'],
      examples: [{ id: 'fly', title: 'Flying with a stroller', input: { flying: true, stroller: true, sleeping: true } }],
      cta: 'stay', related: ['packing-list-generator', 'flight-cost-calculator'],
    }),
    // ---- Rules with an official source (regulated) ------------------------------
    base({
      id: 'T0025', slug: 'flight-delay-compensation-calculator', category: 'travel', family: 'flights', engineId: 'RULES_CITED', fn: 'flightCompensation', needsPlaces: true, riskClass: 'regulated', modes: ['T0026'],
      name: 'Flight Delay Compensation', line: 'EU261 and UK261 amounts',
      title: 'Flight Delay Compensation Calculator: EU261 and UK261 | LIVDAR',
      description: 'Check the compensation EU261 or UK261 sets for a delayed or cancelled flight or denied boarding: 250 to 600 euros by distance, and when it halves.',
      h1: 'Flight delay compensation calculator', intro: 'Pick the airports, the rules that apply and what happened.',
      inputs: [
        f('origin', 'place', { label: 'From', placeholder: 'Airport', default: { kind: 'airport', iata: 'FRA', name: 'Frankfurt Main Airport', country: 'DE', lat: 50.02671, lon: 8.55835 } }),
        f('destination', 'place', { label: 'To', placeholder: 'Airport', default: { kind: 'airport', iata: 'JFK', name: 'John F. Kennedy International Airport', country: 'US', lat: 40.63945, lon: -73.77932 } }),
        f('regime', 'select', { label: 'Rules', default: 'eu', options: opts([['eu', 'EU261 (EU flights and EU airlines)'], ['uk', 'UK261 (UK flights and UK airlines)']]) }),
        f('problem', 'select', { label: 'What happened', default: 'delay', options: opts([['delay', 'Arrived late'], ['cancelled', 'Cancelled'], ['denied', 'Denied boarding']]) }),
        f('delayHours', 'number', { label: 'Hours late at the final destination', default: 5, min: 0, max: 96 }),
        f('notice', 'select', { label: 'How long before departure you were told of the cancellation', default: 'under7', options: opts([['under7', 'Less than 7 days'], ['days7to14', '7 days to under 2 weeks'], ['over14', '2 weeks (14 days) or more']]) }),
        f('rerouteOffered', 'boolean', { label: 'The airline offered you another flight', default: false, advanced: true }),
        f('rerouteEarlyHours', 'number', { label: 'If rerouted: hours earlier than planned on departure', default: 0, min: 0, max: 96, advanced: true }),
        f('rerouteDelayHours', 'number', { label: 'If rerouted: hours later than planned on arrival', default: 0, min: 0, max: 96, advanced: true }),
        f('intraEu', 'boolean', { label: 'Both airports are in the EU', default: false, advanced: true }),
        f('flightDate', 'date', { label: 'Flight date', default: '@today', advanced: true }),
      ],
      output: { headline: { path: 'dueText', format: 'text', label: 'Compensation per passenger' }, stats: [{ path: 'band', format: 'text', label: 'Distance band' }, { path: 'km', format: 'km', label: 'Great-circle distance' }, { path: 'amountText', format: 'text', label: 'Full amount' }] },
      answer: 'Under EU261, and UK261 for UK flights, a passenger who arrives 3 hours or more late, or whose flight is cancelled at short notice or who is denied boarding, is due a fixed sum by distance: 250, 400 or 600 euros (220, 350 or 520 pounds under UK261), halved when a reroute arrives within 2, 3 or 4 hours of the original time, or on flights over 3,500 km when the delay is 3 hours or more but under 4. After a cancellation nothing is due if you were told at least 2 weeks before departure, or later and offered a replacement flight within the time limits of Article 5(1)(c).',
      method: ['Distance = great-circle distance between the airports. Bands: up to 1,500 km; 1,500 to 3,500 km (and all intra-EU flights over 1,500 km under EU261); over 3,500 km.', 'Delays under 3 hours at arrival give no compensation. A reroute arriving within 2, 3 or 4 hours (by band) of the planned time halves it (Article 7(2)), unless the notice rules in the next point rule it out; after a cancellation or denied boarding, a reroute arriving on time counts too when you tick that one was offered.', 'A cancellation gives no compensation if you were told at least 2 weeks before departure; or at least 7 days but less than 2 weeks before, and offered a reroute leaving no more than 2 hours early and arriving less than 4 hours late; or less than 7 days before, and offered a reroute leaving no more than 1 hour early and arriving less than 2 hours late (Article 5(1)(c), the same words in UK261). A reroute counts as offered when you tick it or enter its times.', 'On flights over 3,500 km (not within the EU), an arrival 3 hours or more but under 4 hours late is halved as well; the full amount applies from 4 hours (Court of Justice, C-402/07 Sturgeon, paragraph 63, kept in UK law). The Civil Aviation Authority gives 260 pounds for 3 to 4 hours and 520 pounds for more than 4 hours; at exactly 4 hours some airlines offer half, and the result says so.', 'EU flights from 23 October 2027 (Regulation (EU) 2026/2202): compensation only for a delay of more than 3 hours, and the 50% reduction only over 3,500 km and not within the EU, for a later reroute or a delay arriving no more than 4 hours late; a cancellation gives none if you were told at least 14 calendar days before the departure date, or less than 14 days before with a reroute leaving no more than 1 hour early and arriving less than 2 hours late (Article 5(5)). UK261 is unchanged.'],
      limits: ['No compensation is due for extraordinary circumstances (such as weather or air traffic control); this tool cannot assess them. Not legal advice.', 'For a cancellation, the airline must prove whether and when it told you (Article 5(4); for EU flights from 23 October 2027, Article 5(5)); the tool takes your answer as given, and 2 weeks or more means 14 days or more before the scheduled departure. For EU flights from 23 October 2027, the reductions of 50% or 25% for a reroute you took that left more than 1 but less than 3 hours early (Article 7(3)) are not applied; a reroute leaving up to 1 hour early is read as neither a later reroute (Article 7(2)) nor an earlier one (Article 7(3)), so the full amount is shown.', 'Scope: departures from the EU or UK, and arrivals there on EU or UK airlines.'],
      sourceIds: ['eu261', 'ourairports'], sources: [EUR_LEX_261, UK_261, UK_261_ART5, EU_2026_2202, YE_AIR, CAA_DELAYS, CAA_CANCEL],
      examples: [{ id: 'lhr-jfk', title: 'London to New York, 5 hours late, UK261', input: { origin: 'LHR', destination: 'JFK', regime: 'uk', problem: 'delay', delayHours: 5 } }, { id: 'mad-ber', title: 'Madrid to Berlin cancelled, EU261', input: { origin: 'MAD', destination: 'BER', regime: 'eu', problem: 'cancelled', delayHours: 0, rerouteDelayHours: 5, intraEu: true } }],
      cta: 'move', related: ['flight-distance-calculator', 'baggage-claim-deadline-calculator'],
    }),
    base({
      id: 'T0203', slug: 'passport-validity-checker', category: 'travel', family: 'flights', engineId: 'RULES_CITED', fn: 'passportValidity', riskClass: 'regulated', modes: ['T0204'],
      name: 'Passport Validity Checker', line: 'Valid long enough for the trip',
      title: 'Passport Validity Checker: Schengen 3 Months, 6 Months | LIVDAR',
      description: 'Check if your passport is valid long enough for a trip: the Schengen rule of 3 months after leaving and issued within 10 years, or a 6 month rule.',
      h1: 'Passport validity checker', intro: 'Enter your passport dates and when you leave the country you visit.',
      inputs: [
        f('rule', 'select', { label: 'Rule', default: 'schengen', options: opts([['schengen', 'Schengen area (non-EU citizens)'], ['custom', 'Valid for a number of months after you leave']]) }),
        f('issued', 'date', { label: 'Passport issued', default: '2019-03-01' }),
        f('expiry', 'date', { label: 'Passport expires', default: '2029-03-01' }),
        f('departure', 'date', { label: 'You leave the country or area on', default: '@today+30' }),
        f('entry', 'date', { label: 'You enter the country or area on (empty: the day you leave)', required: false, advanced: true }),
        f('extraMonths', 'integer', { label: 'Months required after you leave', default: 6, min: 0, max: 24, advanced: true }),
      ],
      output: { headline: { path: 'ok', format: 'passFail', label: 'Result' }, stats: [{ path: 'needed', format: 'isoDate', label: 'Must be valid until at least' }, { path: 'marginDays', format: 'int', label: 'Days to spare' }, { path: 'issuedOk', format: 'issuedOk', label: 'Issued within 10 years' }] },
      answer: 'For the Schengen area, a non-EU traveller\'s passport must be valid for at least 3 months after the day they plan to leave, and have been issued within the previous 10 years. Other countries set their own rule, some of them 6 months of validity on arrival or departure: check the official site of the destination.',
      method: ['Schengen: expiry on or after departure + 3 months, and issue date no more than 10 years before the day you enter (Article 6(1)(a) of the Schengen Borders Code; the Schengen Handbook checks the 10 years on the day of entry). Without an entry date the day you leave is used, which is stricter.', 'Other rules: expiry on or after departure + the months you enter.'],
      limits: ['The months rule checks the expiry date only. Some destinations also want a passport issued less than 10 years before the day you arrive, for example Bosnia and Herzegovina, Montenegro and Cyprus (FCDO travel advice, read on 27 December 2026).', 'Entry rules for your nationality and destination decide; check the destination\'s official site or your airline. Not legal advice.'],
      sourceIds: ['schengenCode'], sources: [SBC, SCHENGEN_HANDBOOK, FCDO_ISSUE('Bosnia and Herzegovina', 'bosnia-and-herzegovina'), FCDO_ISSUE('Montenegro', 'montenegro'), FCDO_ISSUE('Cyprus', 'cyprus')],
      examples: [{ id: 'old', title: 'An older passport for a Schengen trip', input: { rule: 'schengen', issued: '2016-05-01', expiry: '2027-06-30', departure: '2027-04-20' } }],
      cta: 'move', related: ['schengen-calculator', 'days-between-dates-calculator'],
    }),
    base({
      id: 'T0223', slug: 'eu-duty-free-allowance-checker', category: 'travel', family: 'trip-money', engineId: 'RULES_CITED', fn: 'dutyFree', riskClass: 'regulated',
      name: 'EU Duty-Free Allowance', line: 'Alcohol, tobacco and goods',
      title: 'EU Duty-Free Allowance Checker: Alcohol, Tobacco, Goods | LIVDAR',
      description: 'Check what you bring into the EU from outside against the duty-free allowances: goods value, cigarettes and tobacco, wine, beer and spirits.',
      h1: 'EU duty-free allowance checker', intro: 'Enter how you arrive, where, and what you are bringing.',
      inputs: [
        f('mode', 'select', { label: 'Arriving by', default: 'air', options: opts([['air', 'Air'], ['sea', 'Sea'], ['land', 'Land']]) }),
        f('country', 'select', { label: 'EU country of arrival', default: 'DE', options: opts([['AT', 'Austria'], ['BE', 'Belgium'], ['BG', 'Bulgaria'], ['HR', 'Croatia'], ['CY', 'Cyprus'], ['CZ', 'Czechia'], ['DK', 'Denmark'], ['EE', 'Estonia'], ['FI', 'Finland'], ['FR', 'France'], ['DE', 'Germany'], ['GR', 'Greece'], ['HU', 'Hungary'], ['IE', 'Ireland'], ['IT', 'Italy'], ['LV', 'Latvia'], ['LT', 'Lithuania'], ['LU', 'Luxembourg'], ['MT', 'Malta'], ['NL', 'Netherlands'], ['PL', 'Poland'], ['PT', 'Portugal'], ['RO', 'Romania'], ['SK', 'Slovakia'], ['SI', 'Slovenia'], ['ES', 'Spain'], ['SE', 'Sweden']]) }),
        f('age', 'integer', { label: 'Your age', default: 30, min: 0, max: 120 }),
        f('goodsValue', 'number', { label: 'Value of other goods, EUR', default: 250, min: 0 }),
        f('cigarettes', 'integer', { label: 'Cigarettes', default: 0, min: 0, max: 10000 }),
        f('cigarillos', 'integer', { label: 'Cigarillos', default: 0, min: 0, max: 10000, advanced: true }),
        f('cigars', 'integer', { label: 'Cigars', default: 0, min: 0, max: 10000, advanced: true }),
        f('tobaccoG', 'number', { label: 'Tobacco, grams', default: 0, min: 0, max: 100000, advanced: true }),
        f('wine', 'number', { label: 'Still wine, litres', default: 0, min: 0, max: 1000 }),
        f('beer', 'number', { label: 'Beer, litres', default: 0, min: 0, max: 1000 }),
        f('spirits', 'number', { label: 'Spirits over 22%, litres', default: 0, min: 0, max: 1000 }),
        f('fortified', 'number', { label: 'Fortified or sparkling wine, litres', default: 0, min: 0, max: 1000, advanced: true }),
      ],
      output: { headline: { path: 'ok', format: 'withinOver', label: 'Overall' }, stats: [{ path: 'valueLimit', format: 'int', label: 'Goods limit, EUR' }], table: { path: 'rows', columns: [{ path: 'item', label: 'Item' }, { path: 'qty', label: 'You bring' }, { path: 'limit', label: 'Allowance' }, { path: 'status', label: '' }] } },
      answer: 'Arriving in the EU from outside, you can bring goods worth up to 430 euros by air or sea or 300 euros by land without duty, 200 cigarettes (40 in some countries), 4 litres of still wine, 16 litres of beer and 1 litre of spirits, from age 17 for tobacco and alcohol.',
      method: ['Limits as published on Your Europe. Tobacco limits are alternatives, so the shares of each limit are added and must not pass 100%; the same for spirits and fortified or sparkling wine.', 'The lower tobacco limits apply to land and sea arrivals in Bulgaria, Croatia, Greece, Hungary, Latvia, Lithuania, Poland and Slovakia, and to all arrivals in Estonia and Romania.'],
      limits: ['Member States may set a lower goods limit for travellers under 15, of at least 150 euros: Germany sets 175 euros, Austria and France 150. For the other countries the tool uses 150, the lowest limit allowed, which was not checked country by country; some may allow more. Each Member State chooses the higher or lower tobacco limits (Directive 2007/74/EC, Article 8); the lists above follow Your Europe, so check the country of arrival. Goods carried by one traveller cannot be pooled. Not legal advice; customs decide.'],
      sourceIds: ['euAllowances'], sources: [YE_CARRY, EF_VO, AT_GOODS, FR_GOODS],
      examples: [{ id: 'air', title: 'By air with wine and cigarettes', input: { mode: 'air', country: 'DE', age: 30, goodsValue: 400, cigarettes: 200, wine: 4, beer: 0, spirits: 1 } }],
      cta: 'move', related: ['cash-declaration-checker', 'vat-refund-calculator'],
    }),
    base({
      id: 'T0224', slug: 'cash-declaration-checker', category: 'travel', family: 'trip-money', engineId: 'RULES_CITED', fn: 'cashDeclaration', riskClass: 'regulated',
      name: 'Cash Declaration Checker', line: 'EU, UK and US thresholds',
      title: 'Cash Declaration Checker: EU, UK and US 10,000 Limits | LIVDAR',
      description: 'Check whether you must declare the cash you carry when entering or leaving the EU, Great Britain or the United States, in any currency.',
      h1: 'Cash declaration checker', intro: 'Enter the cash you carry and the exchange rate to the rule\'s currency.',
      inputs: [
        f('regime', 'select', { label: 'Crossing', default: 'eu', options: opts([['eu', 'Into or out of the EU'], ['uk', 'Between Great Britain and outside the UK'], ['us', 'Into or out of the United States']]) }),
        f('amount', 'number', { label: 'Cash and similar instruments you carry', default: 8000, min: 0 }),
        f('rate', 'number', { label: 'Exchange rate to EUR, GBP or USD', default: 1, exclusiveMin: 0, hint: '1 if already in that currency' }),
      ],
      output: { headline: { path: 'must', format: 'declare', label: 'Declaration' }, stats: [{ path: 'value', format: 'num2', label: 'Value in the rule\'s currency' }, { path: 'rule', format: 'text', label: 'Threshold' }] },
      answer: 'You must declare cash of 10,000 euros or more when entering or leaving the EU, 10,000 pounds or more between Great Britain and a country outside the UK, and more than 10,000 US dollars entering or leaving the United States. Carrying it is legal; not declaring it is not.',
      method: ['Value = amount x rate. EU and UK: declare at 10,000 or more; US: declare above 10,000.'],
      limits: ['Cash includes notes and coins and, under these rules, bearer instruments such as traveller\'s cheques; travelling together may count as one amount. Northern Ireland follows a different rule (10,000 euros or more with non-EU countries and on arrival from Great Britain). Not legal advice.'],
      sourceIds: ['cashRules'], sources: [CASH_EU, CASH_UK, CASH_US],
      examples: [{ id: 'eu', title: '10,000 euros into the EU', input: { regime: 'eu', amount: 10000, rate: 1 } }, { id: 'us', title: '10,000 dollars into the US', input: { regime: 'us', amount: 10000, rate: 1 } }],
      cta: 'move', related: ['eu-duty-free-allowance-checker', 'currency-exchange-cost-calculator'],
    }),
    base({
      id: 'T0332', slug: 'baggage-claim-deadline-calculator', category: 'travel', family: 'flights', engineId: 'RULES_CITED', fn: 'baggageClaim', riskClass: 'regulated', modes: ['T0331'],
      name: 'Baggage Claim Deadlines', line: 'Damaged, delayed or lost bags',
      title: 'Lost or Damaged Baggage Claim Deadline Calculator | LIVDAR',
      description: 'Find the deadlines to claim for damaged, delayed or lost checked baggage under the Montreal Convention: 7 days, 21 days and 2 years.',
      h1: 'Baggage claim deadline calculator', intro: 'Enter the date you got your bag back, or should have, and what happened.',
      inputs: [
        f('problem', 'select', { label: 'What happened', default: 'delayed', options: opts([['damaged', 'Damaged'], ['delayed', 'Delayed'], ['lost', 'Lost']]) }),
        f('received', 'date', { label: 'Date you got the bag, or the flight arrived', default: '@today' }),
        f('arrived', 'date', { label: 'Date the flight arrived, if earlier (empty: the same day)', required: false, advanced: true }),
      ],
      output: { headline: { path: 'complaintBy', format: 'isoDateOrNone', label: 'Written complaint by' }, stats: [{ path: 'lostFrom', format: 'isoDateOrNone', label: 'Can be treated as lost from' }, { path: 'actionBy', format: 'isoDate', label: 'Legal action by' }] },
      answer: 'Under the Montreal Convention, complain to the airline in writing within 7 days of receiving a damaged bag and within 21 days of receiving a delayed one. A bag not delivered 21 days after it should have arrived can be treated as lost. Court action must start within 2 years of arrival.',
      method: ['Damaged: receipt + 7 days (Article 31(2)). Delayed: the date the bag is placed at your disposal + 21 days (Article 31(2)). Lost: from 21 days after it should have arrived (Article 17(3)). Action: 2 years from the day the flight arrived, not the day the bag came back (Article 35(1)).'],
      limits: ['File a report at the airport before leaving if you can; airlines may set earlier internal steps. Courts count limitation periods by local law. Not legal advice.', 'A delayed bag that was delivered is not treated as lost; the 21 days to treat a bag as lost count from the day it should have arrived, so enter the flight\'s arrival date for a lost bag.'],
      sourceIds: ['montreal1999'], sources: [MONTREAL],
      examples: [{ id: 'delayed', title: 'Delayed bag delivered on 3 March', input: { problem: 'delayed', received: '2027-03-03' } }],
      cta: 'move', related: ['flight-delay-compensation-calculator', 'baggage-size-calculator'],
    }),
    // ---- Country facts (Wikidata snapshot, CC0) ---------------------------------
    base({
      id: 'T0064', slug: 'driving-side-by-country', category: 'travel', family: 'driving', engineId: 'COUNTRY_FACTS', fn: 'drivingSide',
      name: 'Driving Side by Country', line: 'Left or right, and the switch',
      title: 'Which Side of the Road Do They Drive On? By Country | LIVDAR',
      description: 'Check which side of the road a country drives on, whether it is the other side from home, and where the steering wheel usually sits.',
      h1: 'Which side of the road do they drive on?', intro: 'Pick your home country and the country you are driving in.',
      inputs: [
        f('home', 'select', { label: 'Home country', default: 'GB', options: COUNTRY_OPTIONS, geo: 'country' }),
        f('destination', 'select', { label: 'Driving in', default: 'FR', options: COUNTRY_OPTIONS, geo: 'country', geoPrimary: true }),
      ],
      output: { headline: { path: 'sideText', format: 'text', label: 'Drive on the' }, stats: [{ path: 'changeText', format: 'text', label: 'A switch from home' }, { path: 'wheel', format: 'text', label: 'Steering wheel' }, { path: 'homeSide', format: 'text', label: 'Side at home' }] },
      answer: 'Most countries drive on the right. About a third of the world\'s population drives on the left, including the United Kingdom, Ireland, Japan, India, Australia, South Africa and Indonesia. Cars there usually have the steering wheel on the right.',
      method: ['The side of the road comes from Wikidata (driving side, P1622), current statements only, for every country with an ISO code.', 'The steering wheel is usually on the side nearest the middle of the road.'],
      limits: ['Some territories and border roads differ from their country; follow the road signs. Rental and local rules for foreign drivers are not covered.'],
      sourceIds: ['wikidata'], sources: [{ name: 'Wikidata, driving side (P1622), CC0', url: 'https://www.wikidata.org/wiki/Property:P1622' }],
      examples: [{ id: 'gb-fr', title: 'From the UK to France', input: { home: 'GB', destination: 'FR' } }, { id: 'us-jp', title: 'From the US to Japan', input: { home: 'US', destination: 'JP' } }],
      cta: 'move', cta2: 'stay', related: ['driving-time-calculator', 'car-rental-cost-calculator', 'road-trip-planner'],
    }),
    base({
      id: 'T0328', slug: 'travel-adapter-checker', category: 'travel', family: 'trip-money', engineId: 'COUNTRY_FACTS', fn: 'travelAdapter',
      name: 'Travel Adapter Checker', line: 'Plug types and voltage',
      title: 'Travel Adapter Checker: Plug Types and Voltage by Country | LIVDAR',
      description: 'Check if you need a travel adapter: the plug types and mains voltage of the country you visit, and which of your plugs fit its sockets.',
      h1: 'Do I need a travel adapter?', intro: 'Pick the country your devices come from and the country you visit.',
      inputs: [
        f('home', 'select', { label: 'Your devices are from', default: 'US', options: COUNTRY_OPTIONS, geo: 'country' }),
        f('destination', 'select', { label: 'Visiting', default: 'GB', options: COUNTRY_OPTIONS, geo: 'country', geoPrimary: true }),
      ],
      output: { headline: { path: 'verdict', format: 'text', label: 'Adapter' }, stats: [{ path: 'plugsDest', format: 'text', label: 'Sockets there' }, { path: 'voltsDest', format: 'text', label: 'Mains voltage there' }, { path: 'voltage', format: 'text', label: 'Voltage' }], table: { path: 'rows', columns: [{ path: 'plug', label: 'Your plug' }, { path: 'fits', label: 'Fits sockets' }, { path: 'status', label: 'Result' }] } },
      answer: 'You need a travel adapter when your plug type is not used in the country you visit. A Europlug (type C) fits most round-pin sockets in Europe; the US and Japan use types A and B; the UK, Ireland, Malta and Gulf states use type G. Check the voltage too: most phone and laptop chargers accept 100 to 240 V.',
      method: ['Plug types (IEC letters A to N) and mains voltage come from Wikidata (P2853, P2884), current statements only.', 'A plug fits a socket of the same letter. A Europlug (C) also fits E, F, H, J, K, L and N sockets; an A plug fits a B socket; the hybrid E/F plug fits both E and F sockets.', 'The voltage differs when one country is at 100 to 127 V and the other at 220 to 240 V.'],
      limits: ['An adapter changes the plug shape, not the voltage. Hotels may have other sockets. Some countries list a second, older voltage; they are being checked against the national standard.'],
      sourceIds: ['wikidata'], sources: [{ name: 'Wikidata, electrical plug type (P2853) and mains voltage (P2884), CC0', url: 'https://www.wikidata.org/wiki/Property:P2853' }],
      examples: [{ id: 'us-gb', title: 'US devices in the UK', input: { home: 'US', destination: 'GB' } }, { id: 'de-it', title: 'German devices in Italy', input: { home: 'DE', destination: 'IT' } }],
      cta: 'move', cta2: 'stay', related: ['travel-data-usage-calculator', 'power-bank-wh-calculator', 'pack-weight-calculator', 'driving-side-by-country'],
    }),
  ];
}

const mode = (batch) => ([id, parent, name, note]) => ({ id, slug: null, status: 'MODE', parent, researchDecision: 'MODE_IN_PARENT_NO_SEPARATE_URL', batch, name, note });

export const BATCH4_MODES = [
  ['T0006', 'T0005', 'Airport local time', 'Time zone and UTC offset in the airport information lookup; times with the time zone converter.'],
  ['T0007', 'T0005', 'Airport runway length lookup', 'Longest runway in the airport information lookup.'],
  ['T0026', 'T0025', 'Flight refund deadline', 'Refunds are due within seven days (EU261 Article 8), noted in the compensation calculator.'],
  ['T0204', 'T0203', 'Visa expiry countdown', 'Validity dates against a departure date, as in the passport validity checker.'],
  ['T0290', 'T0289', 'Wheelchair baggage dimension checklist', 'The wheelchair section of the accessible travel checklist.'],
  ['T0331', 'T0332', 'Trip cancellation checklist', 'Claim steps and deadlines; cancellation rights in the compensation calculator.'],
  ['T0356', 'T0183', 'Corporate travel policy checker', 'Policy limits per category in the travel expense report calculator.'],
  ['T0029', 'T0021', 'Baggage fee comparison', 'Bag fees per passenger from each airline compared in the flight cost calculator.'],
  ['T0032', 'T0280', 'Airline pet carrier fit', 'Pet crate size against the airline\'s limit.'],
  ['T0055', 'T0066', 'Vignette break-even calculator', 'A vignette against tolls per trip is the pass break-even calculation, with prices you enter.'],
  ['T0061', 'T0088', 'Vehicle ferry cost', 'A ferry crossing as an option in the travel mode comparison.'],
  ['T0068', 'T0066', 'Metro fare estimator', 'Single fares against day tickets in the pass break-even calculator; fares are entered by the reader.'],
  ['T0073', 'T0013', 'Last departure buffer', 'Working back from the last train or ferry with the when to leave calculator.'],
  ['T0081', 'T0080', 'Ride-share fare comparison', 'Each app\'s base, per km and per minute rates in the taxi fare calculator.'],
  ['T0140', 'T0138', 'Property closing costs', 'Buying and selling costs in percent in the rent vs buy calculator.'],
  ['T0163', 'T0126', 'Expat healthcare budget', 'The health insurance line of the relocation budget; no medical assessment.'],
  ['T0188', 'T0216', 'Tax residency day counter', 'Days counted in the days abroad calculator; residency rules are not applied.'],
  ['T0215', 'T0216', 'Tax residence day tracker', 'Days counted in the days abroad calculator; residency rules are not applied.'],
  ['T0217', 'T0216', 'Citizenship residence day tracker', 'Absences counted in the days abroad calculator; the limit is the reader\'s.'],
  ['T0205', 'T0203', 'Visa stay allowance calculator', 'The 90/180 day rule is the Schengen calculator; validity in the passport checker.'],
  ['T0206', 'T0302', 'Visa application timeline', 'Working back from the travel date with processing times in the date calculator.'],
  ['T0353', 'T0133', 'Luxury travel concierge budget', 'Concierge and planner quotes in the quote comparison calculator.'],
  ['T0184', 'T0354', 'Business trip ROI estimate', 'The cost side comes from the conference trip budget; the value side is the reader\'s estimate.'],
].map(mode(4));

// Health logistics candidates: modes of the medical planners, which stay
// BLOCKED until an independent domain review (owner decision).
export const HEALTH_MODES = [
  ['T0232', 'Dental trip budget'], ['T0234', 'Procedure quote comparison by line item'], ['T0235', 'Medical companion budget'], ['T0236', 'Multiple appointment trip cost'],
  ['T0237', 'Follow-up visit budget'], ['T0238', 'Travel cancellation financial exposure'], ['T0239', 'Medical travel contingency reserve'], ['T0240', 'Treatment payment schedule'],
  ['T0241', 'Medical quote currency comparison'], ['T0242', 'Medical trip accommodation budget'], ['T0243', 'Medical transport budget'], ['T0244', 'Accessible medical transport checklist'],
  ['T0248', 'Medical records translation budget'], ['T0251', 'Medical appointment calendar'], ['T0254', 'Dental treatment multi-visit logistics'], ['T0255', 'Wellness retreat budget'], ['T0257', 'Rehabilitation travel logistics budget'],
].map(([id, name]) => ({ id, slug: null, status: 'MODE', parent: ['T0234', 'T0241'].includes(id) ? 'T0253' : 'T0231', researchDecision: 'FUNCTIONAL_SPEC_ONLY', batch: 4, name, note: 'Logistics and cost only, inside the medical travel planners, which stay blocked until an independent domain review.' }));

// Candidates that are not a tool of their own: served by an existing tool,
// blocked (reason and what unblocks it), or rejected (justification).
const R = (owner) => ({ status: 'EXISTING', owner });
const B = (reason, unblock) => ({ status: 'BLOCKED', reason, unblock });
const X = (reason) => ({ status: 'REJECTED', reason });
const RULES = B('Needs verified, maintained rules per country (visa, tax, entry, health); Atlas lists these sources as not built.', 'A licensed or official source per country with a refresh owner, and a domain review.');
const LIVE = B('Needs live prices, schedules or availability from a provider.', 'An approved data provider (owner decision; may have a cost).');
export const TRIAGE = {
  T0033: B('No current, licensed route dataset is available free of charge.', 'An approved route data provider.'),
  T0034: LIVE, T0035: B('No open dataset of terminal layouts and transfer times.', 'Airport-published data per airport.'),
  T0044: R('/en/toolkit/trip-expense-splitter/'),
  T0054: B('Toll tariffs per road and vehicle class are not in an open, maintained dataset.', 'Per-country operator data with a refresh owner.'),
  T0063: RULES,
  T0083: RULES, T0084: RULES, T0085: B('Needs accessible routing data per transit network.', 'Operator GTFS with accessibility fields.'),
  T0086: B('Needs a licensed rail station dataset.', 'An open station dataset with a compatible licence.'), T0087: B('Needs station and hotel data.', 'Station data plus an approved accommodation provider.'),
  T0091: R('/en/tools/travel-budget-calculator/'), T0109: R('/en/tools/travel-budget-calculator/'), T0110: R('/en/tools/travel-budget-calculator/'), T0111: R('/en/tools/travel-budget-calculator/'), T0112: R('/en/tools/travel-budget-calculator/'), T0113: R('/en/tools/travel-budget-calculator/'), T0115: R('/en/tools/travel-budget-calculator/'),
  T0123: R('/en/toolkit/trip-expense-splitter/'), T0137: R('/en/tools/how-much-rent-can-i-afford/'), T0149: R('LIVDAR Areas (/#areas)'), T0151: R('/en/tools/cost-of-living-comparison/'), T0152: R('/en/tools/cost-of-living-comparison/'), T0161: R('/en/toolkit/moving-checklist-generator/'), T0176: R('/en/toolkit/time-zone-overlap-calculator/'),
  T0187: RULES, T0189: RULES, T0190: RULES, T0195: RULES,
  T0192: R('/en/toolkit/commute-cost-calculator/'), T0193: R('/en/toolkit/commute-cost-calculator/'), T0263: R('/en/toolkit/commute-cost-calculator/'),
  T0207: RULES, T0208: RULES, T0209: RULES, T0210: RULES, T0211: RULES, T0212: RULES, T0213: RULES, T0214: RULES, T0218: RULES, T0219: RULES, T0220: RULES, T0221: RULES, T0222: RULES,
  T0225: B('Advisories are issued by each government and change daily; linking them needs a maintained source list.', 'An owner-approved list of official advisory sources.'), T0226: B('No maintained embassy directory with a compatible licence.', 'Official directories per country with a refresh owner.'),
  T0229: RULES, T0230: RULES,
  T0245: B('Health documents: independent domain review required.', 'Domain review (owner decision).'), T0246: B('Clinic accreditation: independent domain review required.', 'Domain review and an official accreditation register.'), T0247: B('Health content: independent domain review required.', 'Domain review.'), T0249: B('Insurance coverage interpretation: domain review required.', 'Domain review.'), T0250: RULES, T0252: B('Reimbursement rules differ per health system.', 'Official sources and a domain review.'),
  T0258: B('Needs verified healthcare prices per destination.', 'A licensed price source and a domain review.'), T0259: B('Verified clinic listings need an accreditation source.', 'An official register and a domain review.'), T0260: B('Procedure price benchmarks need verified data.', 'A licensed price source and a domain review.'),
  T0268: RULES, T0269: RULES, T0271: RULES,
  T0278: B('School holiday calendars per region are not in an open, maintained dataset.', 'Official calendars per region with a refresh owner.'),
  T0282: LIVE, T0283: RULES, T0284: RULES, T0285: LIVE, T0286: B('No open dataset of dog-friendly beaches.', 'Municipal open data with a refresh owner.'), T0287: LIVE, T0288: B('Needs step-free routing data.', 'Operator accessibility data.'), T0291: B('Needs verified accessibility data for attractions.', 'An accessibility data source.'),
  T0294: R('/en/toolkit/where-to-go-by-weather/'), T0295: R('/en/toolkit/where-to-go-by-weather/'), T0296: R('/en/toolkit/where-to-go-by-weather/'), T0308: R('/en/toolkit/where-to-go-by-weather/'),
  T0304: R('/en/toolkit/long-weekend-planner/'), T0306: R('/en/toolkit/long-weekend-planner/'),
  T0307: B('Needs school holiday calendars per region.', 'Official calendars per region.'),
  T0309: X('Editorial suggestions, not a calculation or a check; better served by city content in LIVDAR Pulse.'),
  T0310: B('Festival dates need a maintained events source.', 'An approved events data provider.'), T0311: B('Season dates per resort change yearly.', 'Resort-published dates with a refresh owner.'),
  T0312: B('Aurora visibility needs the live geomagnetic forecast.', 'NOAA SWPC live data integration (no cost, but a live service; owner decision).'),
  T0313: B('Wildlife seasons need a verified source per species and region.', 'A scientific or official source.'), T0314: LIVE,
  T0334: X('Content generation from personal trip data; no calculation and a privacy risk.'),
  T0345: R('/en/toolkit/packing-list-generator/'),
};
