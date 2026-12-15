// Worked examples for the tool pages.
//
// Every number in an example is computed here, at build time, by the same
// function the interactive tool runs. An example cannot drift away from what
// the tool would answer, and no example figure is typed by hand.

import { assess } from './calc/schengen.js';
import { planYear } from './calc/long-weekends.js';
import { overlap, parseHm, formatHm } from './calc/time-zones.js';
import { packingList, countItems } from './calc/packing.js';
import { findDestinations, applyTravelAdvice, MONTHS } from './calc/weather-finder.js';
import { tripCost } from './calc/fuel.js';
import { splitTrip } from './calc/expense-split.js';
import { splitRent } from './calc/rent-split.js';
import { compare } from './calc/commute.js';
import { movingChecklist } from './calc/moving-checklist.js';
import { formatDate } from './dates.js';
import { formatMoney, formatNumber, toMinor, fromMinor } from './money.js';
import holidays from './data/holidays.json' with { type: 'json' };
import climate from './data/climate.json' with { type: 'json' };
import advice from './data/travel-advice.json' with { type: 'json' };
// Worked examples are static text with no room for a notice, so they use only
// countries with no official warning at all.
const SAFE_CITIES = applyTravelAdvice(climate.cities, advice).cities.filter((c) => !c.advice);
import fuelPrices from './data/fuel-prices.json' with { type: 'json' };

const eur = (n) => formatMoney(n, 'EUR');
const usd = (n) => formatMoney(n, 'USD');

function breakText(b) {
  return `${formatDate(b.start)} to ${formatDate(b.end)}: ${b.length} days off for ${b.leave} day${b.leave === 1 ? '' : 's'} of leave`;
}

const BUILDERS = {
  'schengen-a': () => {
    const trips = [{ entry: '2026-01-10', exit: '2026-02-08' }, { entry: '2026-03-20', exit: '2026-04-28' }];
    const r = assess(trips, '2026-06-01');
    return {
      title: 'Two trips, planning a third',
      input: 'Stays from 10 Jan to 8 Feb 2026 and from 20 Mar to 28 Apr 2026; next entry planned on 1 Jun 2026.',
      result: `The 180-day period ending ${formatDate('2026-06-01')} runs from ${formatDate(r.window.from)}. It contains ${r.usedOnRef} counted days, so ${r.remainingOnRef} remain. Entering on 1 June, the longest stay is ${r.maxStayFromRef} days, until ${formatDate(r.lastPermittedDay)}.`,
    };
  },
  'schengen-b': () => {
    const trips = [{ entry: '2026-02-01', exit: '2026-05-05' }];
    const r = assess(trips, '2026-05-05');
    return {
      title: 'One long stay',
      input: 'One stay from 1 Feb to 5 May 2026.',
      result: r.firstOverstay
        ? `That is ${r.totalDays} days in a row. The 90-day limit is first exceeded on ${formatDate(r.firstOverstay)}, and ${r.overstays.length} days of the stay are over the limit.`
        : `That is ${r.totalDays} days in a row and within the limit.`,
    };
  },
  'bridge-de': () => {
    const de = holidays.countries.DE;
    const r = planYear({ holidays: [...de.years[2026], ...de.years[2027]], year: 2027, leaveBudget: 10, maxLeavePerBreak: 4 });
    const top = r.plan.breaks.slice(0, 4).map(breakText);
    return {
      title: 'Germany, 2027, ten days of leave',
      input: 'Nationwide public holidays only (no state holidays), Monday to Friday working week, ten days of leave, at most four per break.',
      result: `${r.workdayHolidayCount} of the ${r.holidayCount} nationwide holidays fall on a working day. The plan uses ${r.plan.leaveUsed} days of leave for ${r.plan.daysOff} days off in ${r.plan.breaks.length} breaks, including ${top.join('; ')}.`,
    };
  },
  'bridge-us': () => {
    const us = holidays.countries.US;
    const r = planYear({ holidays: us.years[2027], year: 2027, leaveBudget: 0, maxLeavePerBreak: 0 });
    return {
      title: 'United States, 2027, no leave',
      input: 'Federal holidays as observed, no leave taken.',
      result: `There are ${r.free.length} three-day or longer weekends with no leave, the first ${formatDate(r.free[0].start)} to ${formatDate(r.free[0].end)}.`,
    };
  },
  'tz-london-ny': () => {
    const people = [
      { label: 'London', tz: 'Europe/London', start: parseHm('09:00'), end: parseHm('17:00') },
      { label: 'New York', tz: 'America/New_York', start: parseHm('09:00'), end: parseHm('17:00') },
    ];
    const june = overlap(people, '2027-06-15');
    const march = overlap(people, '2027-03-22');
    const span = (r) => r.slots.map((s) => `${formatHm(s.local[0].start.minutes)} to ${formatHm(s.local[0].end.minutes)} London time`).join(', ');
    return {
      title: 'London and New York, 09:00 to 17:00',
      input: 'Both offices work 09:00 to 17:00 local time.',
      result: `On ${formatDate('2027-06-15')} they share ${june.minutes / 60} hours (${span(june)}). On ${formatDate('2027-03-22')}, after the United States has moved its clocks forward and before the United Kingdom has, they share ${march.minutes / 60} hours (${span(march)}).`,
    };
  },
  'tz-three': () => {
    const people = [
      { label: 'Berlin', tz: 'Europe/Berlin', start: parseHm('09:00'), end: parseHm('18:00') },
      { label: 'Bengaluru', tz: 'Asia/Kolkata', start: parseHm('10:00'), end: parseHm('19:00') },
      { label: 'Sao Paulo', tz: 'America/Sao_Paulo', start: parseHm('08:00'), end: parseHm('17:00') },
    ];
    const r = overlap(people, '2027-02-10');
    const s = r.slots[0];
    return {
      title: 'Berlin, Bengaluru and Sao Paulo',
      input: 'Berlin 09:00 to 18:00, Bengaluru 10:00 to 19:00, Sao Paulo 08:00 to 17:00, on 10 Feb 2027.',
      result: s
        ? `They share ${formatNumber(r.minutes / 60, 1)} hour${r.minutes === 60 ? '' : 's'}: ${s.local.map((l) => `${formatHm(l.start.minutes)} to ${formatHm(l.end.minutes)} in ${l.label}`).join(', ')}.`
        : 'They share no working hours on that day; one of them would have to start earlier or finish later.',
    };
  },
  'pack-city': () => {
    const g = packingList({ days: 5, climate: 'mild', type: 'city', laundry: false, international: true, carryOnOnly: true });
    const under = g.flatMap((x) => x.items).find((i) => i.name === 'Underwear');
    return { title: 'Five days in a city, cabin bag only', input: '5 days, mild weather, city trip, abroad, no laundry, cabin bag only.', result: `${g.reduce((n, x) => n + x.items.length, 0)} different items (${countItems(g)} pieces in all), including ${under.qty} sets of underwear and a liquids bag reminder.` };
  },
  'pack-beach': () => {
    const g = packingList({ days: 14, climate: 'hot', type: 'beach', laundry: true, international: true });
    const tops = g.flatMap((x) => x.items).find((i) => i.name === 'T-shirts or light tops');
    return { title: 'Two weeks at the beach with laundry', input: '14 days, hot weather, beach trip, abroad, laundry available.', result: `Clothes are packed for a wash every 7 days, so ${tops.qty} tops rather than 14, plus swimwear, sun protection and a travel wash.` };
  },
  'weather-jan': () => {
    const r = findDestinations(SAFE_CITIES, { month: 0, min: 22, max: 30, maxRain: 60, continent: 'all', limit: 5 });
    return { title: `Warm and fairly dry in ${MONTHS[0]}`, input: 'January, mean 22 to 30 degrees C, at most 60 mm of rain in the month.', result: `${r.perfect} of ${r.considered} cities with no official travel warning match fully. The top five: ${r.results.map((x) => `${x.city.name} (${formatNumber(x.t, 1)} C, ${x.p} mm)`).join(', ')}.` };
  },
  'weather-jul': () => {
    const r = findDestinations(SAFE_CITIES, { month: 6, min: 16, max: 22, maxRain: 80, continent: 'EU', limit: 5 });
    return { title: `A cool European summer in ${MONTHS[6]}`, input: 'July, Europe only, mean 16 to 22 degrees C, at most 80 mm of rain.', result: `${r.perfect} European cities match fully. The top five: ${r.results.map((x) => `${x.city.name} (${formatNumber(x.t, 1)} C)`).join(', ')}.` };
  },
  'fuel-eu': () => {
    const price = fuelPrices.countries.FR.petrol95;
    const r = tripCost({ distance: 465, consumption: 6.5, price, roundTrip: true, people: 3, extras: 0 });
    return { title: 'Paris to Lyon and back, three people', input: `465 km each way, 6.5 L/100 km, petrol at the French average of ${eur(price)} per litre (Oil Bulletin, ${formatDate(fuelPrices.asOf)}).`, result: `${formatNumber(r.quantity, 1)} litres for ${formatNumber(r.km)} km, ${eur(r.total)} in fuel, ${eur(r.perPerson)} each.` };
  },
  'fuel-us': () => {
    const r = tripCost({ distance: 380, distanceUnit: 'mi', consumption: 30, consumptionUnit: 'mpg-us', price: 3.4, priceUnit: 'per-us-gal', roundTrip: false, people: 2, extras: 12 });
    return { title: 'A US road trip in miles and gallons', input: '380 miles, 30 mpg (US), USD 3.40 per gallon, USD 12 of tolls, two people.', result: `${formatNumber(r.quantity / 3.785411784, 1)} US gallons, ${usd(r.total)} in total, ${usd(r.perPerson)} each.` };
  },
  'split-4': () => {
    const people = ['Ana', 'Ben', 'Chloe', 'Dan'];
    const ex = [
      { payer: 0, amount: toMinor(480, 'EUR'), shares: [0, 1, 2, 3] },
      { payer: 1, amount: toMinor(96, 'EUR'), shares: [0, 1, 2, 3] },
      { payer: 2, amount: toMinor(60, 'EUR'), shares: [1, 2] },
    ];
    const r = splitTrip(people, ex);
    return { title: 'Four friends, three expenses', input: 'Ana paid EUR 480 for the flat (all four), Ben EUR 96 for dinner (all four), Chloe EUR 60 for a boat trip (Ben and Chloe).', result: `${r.transfers.length} payments settle it: ${r.transfers.map((t) => `${people[t.from]} pays ${people[t.to]} ${eur(fromMinor(t.amount, 'EUR'))}`).join('; ')}.` };
  },
  'rent-3': () => {
    const r = splitRent({ rent: toMinor(2100, 'EUR'), method: 'area', totalArea: 90, rooms: [{ name: 'Room 1', area: 16, people: 1, extra: toMinor(60, 'EUR') }, { name: 'Room 2', area: 12, people: 1, extra: 0 }, { name: 'Room 3', area: 10, people: 2, extra: 0 }] });
    return { title: 'A 90 m2 flat, three rooms, four people', input: 'Rent EUR 2,100; rooms of 16 m2 (private bathroom, EUR 60 premium), 12 m2 and 10 m2 (a couple).', result: `${r.rooms.map((x) => `${x.name}: ${eur(fromMinor(x.total, 'EUR'))}${x.people > 1 ? ` (${eur(fromMinor(x.perPerson[0], 'EUR'))} each)` : ''}`).join('; ')}. Total ${eur(fromMinor(r.sum, 'EUR'))}.` };
  },
  'commute-ab': () => {
    const a = { mode: 'transit', oneWayKm: 6, oneWayMinutes: 25, daysPerWeek: 5, weeksPerYear: 46, passPerMonth: 86 };
    const b = { mode: 'car', oneWayKm: 28, oneWayMinutes: 40, daysPerWeek: 5, weeksPerYear: 46, consumption: 6.5, fuelPrice: 1.8, parkingPerDay: 4 };
    const r = compare(a, b);
    return { title: 'A central flat or one further out', input: 'A: 6 km by public transport, 25 minutes, monthly pass EUR 86. B: 28 km by car, 40 minutes, 6.5 L/100 km at EUR 1.80, EUR 4 parking a day. Five days a week, 46 weeks.', result: `A costs ${eur(r.a.yearCost)} and ${formatNumber(r.a.hours)} hours a year; B costs ${eur(r.b.yearCost)} and ${formatNumber(r.b.hours)} hours. B is ${eur(r.costDifference)} and ${formatNumber(r.hoursDifference)} hours a year more.` };
  },
  'move-intl': () => {
    const r = movingChecklist({ moveDate: '2027-04-01', today: '2027-01-15', international: true, from: 'rent', method: 'movers', children: true, pets: false, car: false });
    const first = r.tasks[0];
    return { title: 'A family moving abroad', input: 'Moving on 1 Apr 2027, international, renting now, using movers, with children; checked on 15 Jan 2027.', result: `${r.tasks.length} dated tasks. ${r.overdue} are already overdue, starting with "${first.text}" (due ${formatDate(first.due)}).` };
  },
};

export function examplesFor(tool) {
  return (tool.examples || []).map((id) => {
    const build = BUILDERS[id];
    if (!build) throw new Error('missing example ' + id);
    return { id, ...build() };
  });
}
