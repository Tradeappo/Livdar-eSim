// Batch 3 engine functions: structured budgets, schedules, comparisons,
// day counting and travel gear. Pure arithmetic on the reader's inputs; local
// date-times are wall-clock values ('YYYY-MM-DDTHH:MM') handled in UTC so a
// daylight saving change cannot move them.

import { EngineInputError, round, sumCents } from '../core.js';
import { lineBudget, toLitresPer100km, LITRES_PER_US_GALLON, KM_PER_MILE } from './money.js';

const MIN = 60000;
const DAY = 86400000;
const wall = (s) => Date.parse(s.length === 10 ? s + 'T00:00:00Z' : s + ':00Z');
const isoLocal = (t) => new Date(t).toISOString().slice(0, 16);
const isoDate = (t) => new Date(t).toISOString().slice(0, 10);
const hm = (minutes) => { const t = Math.round(minutes); return { h: Math.floor(Math.abs(t) / 60) * Math.sign(t || 1), m: Math.abs(t) % 60, minutes: t }; };

// ---- BUDGET ----------------------------------------------------------------

// A budget from preset lines, each priced per trip, person, day, night,
// person per day, month or child. The lines and their basis come from the
// tool's declaration (tools-batch3.js), the prices from the reader.
export function presetBudget({ items, reservePct, people, days }) {
  const r = lineBudget({ items, reservePct, people });
  return { values: { ...r.values, perDay: days > 0 ? round(r.values.total / days) : null, perPersonDay: days > 0 && people > 0 ? round(r.values.total / days / people) : null } };
}

// A road trip budget whose fuel line can come from the distance, the fuel
// economy and the price: litres = km x L/100 km / 100, with 1 mile =
// 1.609344 km and 1 US gallon = 3.785411784 L (NIST SP 811). With mpg (US)
// the distance is in miles and the price per US gallon; with mpg (UK) the
// distance is in miles and the price per litre, as at UK pumps.
export function roadTripBudget({ items, reservePct, people, days, fuelAt = 0, fuelFrom = 'total', distance, economy, economyUnit = 'l100km', fuelPrice }) {
  if (fuelFrom !== 'distance') return { values: { ...presetBudget({ items, reservePct, people, days }).values, fuelQty: null, fuelCost: null } };
  const l100 = toLitresPer100km(economy, economyUnit);
  const miles = economyUnit === 'mpg_us' || economyUnit === 'mpg_uk';
  const litres = ((miles ? distance * KM_PER_MILE : distance) * l100) / 100;
  const us = economyUnit === 'mpg_us';
  const cost = litres * (us ? fuelPrice / LITRES_PER_US_GALLON : fuelPrice);
  const r = presetBudget({ items: items.map((x, i) => (i === fuelAt ? { ...x, price: round(cost) } : x)), reservePct, people, days });
  return { values: { ...r.values, fuelQty: us ? { n: round(litres / LITRES_PER_US_GALLON, 1), u: 'US gal' } : { n: round(litres, 1), u: 'L' }, fuelCost: round(cost) } };
}

// Monthly saving needed to reach a target, with an optional return.
export function savingsGoal({ target, current, months, returnPct }) {
  if (months < 1) throw new EngineInputError('below_min', 'months');
  const r = returnPct / 100 / 12;
  const grown = current * (1 + r) ** months;
  const gap = target - grown;
  if (gap <= 0) return { values: { monthly: 0, gap: 0, reached: 'already', totalSaved: 0, growth: round(grown - current) } };
  const monthly = r === 0 ? gap / months : (gap * r) / ((1 + r) ** months - 1);
  const totalSaved = monthly * months;
  return { values: { monthly: round(monthly), gap: round(target - current), reached: 'plan', totalSaved: round(totalSaved), growth: round(target - current - totalSaved) } };
}

// Spending pace against a trip or monthly budget.
export function budgetPace({ budget, spent, daysElapsed, totalDays }) {
  if (daysElapsed < 1) throw new EngineInputError('below_min', 'daysElapsed');
  if (daysElapsed > totalDays) throw new EngineInputError('above_max', 'daysElapsed');
  const perDay = spent / daysElapsed;
  const projected = perDay * totalDays;
  const left = totalDays - daysElapsed;
  return { values: { perDay: round(perDay), projected: round(projected), overUnder: round(projected - budget), allowancePerDay: left > 0 ? round((budget - spent) / left) : null, plannedPerDay: round(budget / totalDays) }, warnings: projected > budget ? ['over_budget_pace'] : [] };
}

// Heating cost from the heat needed, the system's efficiency and the price.
export function heatingCost({ demandKwh, efficiencyPct, price, standing, compare = [] }) {
  if (efficiencyPct <= 0) throw new EngineInputError('below_min', 'efficiencyPct');
  const bought = demandKwh / (efficiencyPct / 100);
  const cost = bought * price + standing;
  // Other systems on the same heat demand, side by side with the one above.
  const row = (system, eff, p, st) => {
    const b = demandKwh / (eff / 100); const c = b * p + st;
    // Differences from the costs in cents, so a system that costs the same shows 0, never -0.
    return { system, efficiencyPct: eff, bought: round(b, 0), cost: round(c), perKwhHeat: demandKwh > 0 ? round(c / demandKwh, 4) : null, diff: round(round(c) - round(cost)) };
  };
  const rows = compare.length ? [row('main', efficiencyPct, price, standing), ...compare.map((x) => row(x.system, x.efficiencyPct, x.price, x.standing))] : [];
  const best = rows.length ? rows.reduce((m, x) => (x.cost < m.cost ? x : m)) : null;
  return {
    values: {
      bought: round(bought, 0), cost: round(cost), perKwhHeat: demandKwh > 0 ? round(cost / demandKwh, 4) : null,
      cheapest: best ? best.system : null, saving: best ? round(round(cost) - best.cost) : null, rows,
    },
  };
}

// ---- TIME ------------------------------------------------------------------

// When to leave for a departure, working back from it.
export function leaveBy({ departure, beforeDeparture, travelMinutes, bufferMinutes }) {
  const dep = wall(departure);
  const arrive = dep - beforeDeparture * MIN;
  const leave = arrive - (travelMinutes + bufferMinutes) * MIN;
  return { values: { leave: isoLocal(leave), arrive: isoLocal(arrive), total: hm((dep - leave) / MIN) }, assumptions: ['Clock times as entered, in the local time of the airport or port.'] };
}

// Time between an arrival and the next departure, against a minimum
// connection time. Both times are local clock times at the same airport.
export function layover({ arrival, departure, minConnection }) {
  const gap = (wall(departure) - wall(arrival)) / MIN;
  if (gap <= 0) throw new EngineInputError('end_before_start', 'departure');
  const slack = gap - minConnection;
  const warnings = slack < 0 ? ['connection_too_short'] : gap >= 360 ? ['long_layover'] : [];
  if (isoDate(wall(arrival)) !== isoDate(wall(departure))) warnings.push('overnight_connection');
  return { values: { layover: hm(gap), slack: hm(slack) }, warnings };
}

// A day of visits: start time, stops with visit time and the walk to the next.
export function dayPlan({ start, stops, walkSpeed, breakPct }) {
  let t = wall(`2000-01-01T${start}`);
  const day0 = t;
  // Clock times round to the nearest minute, as the day length does, so the
  // start plus the day length reads the finish (15:10:30 is 15:11 and 5 h 41 min).
  const minute = (x) => day0 + Math.round((x - day0) / MIN + 1e-9) * MIN;
  const clock = (x) => isoLocal(minute(x)).slice(11);
  const rows = stops.map((s, i) => {
    const arrive = t;
    t += s.visitMinutes * (1 + breakPct / 100) * MIN;
    const leave = t;
    const walk = i < stops.length - 1 ? (s.walkKm / walkSpeed) * 60 : 0;
    t += walk * MIN;
    return { label: s.label, arrive: clock(arrive), leave: clock(leave), walk: Math.round(walk) };
  });
  const end = minute(t);
  const total = (end - day0) / MIN;
  const walkMin = rows.reduce((a, r) => a + r.walk, 0);
  return { values: { rows, total: hm(total), walking: hm(walkMin), finish: isoLocal(end).slice(11), nextDay: total >= 1440 || isoDate(end) !== '2000-01-01' }, warnings: isoDate(end) !== '2000-01-01' ? ['past_midnight'] : [] };
}

// ---- CALENDAR --------------------------------------------------------------

// Days outside a country from a list of trips, with the most in any rolling
// window and a threshold the reader enters.
export function daysAbroad({ trips, counting, windowDays, threshold }) {
  const days = new Set();
  for (const tr of trips) {
    const a = wall(tr.out) / DAY, b = wall(tr.back) / DAY;
    if (b < a) throw new EngineInputError('end_before_start', 'trips');
    const from = counting === 'whole' ? a + 1 : a;
    const to = counting === 'whole' ? b - 1 : b;
    for (let d = from; d <= to; d++) days.add(d);
  }
  const sorted = [...days].sort((x, y) => x - y);
  let maxWin = 0, j = 0, winEnd = null;
  for (let i = 0; i < sorted.length; i++) {
    while (sorted[i] - sorted[j] >= windowDays) j++;
    if (i - j + 1 > maxWin) { maxWin = i - j + 1; winEnd = sorted[i]; }
  }
  const values = { total: sorted.length, maxInWindow: maxWin, windowEnd: winEnd === null ? null : isoDate(winEnd * DAY), over: threshold > 0 ? maxWin > threshold : null, margin: threshold > 0 ? threshold - maxWin : null };
  return { values, warnings: values.over ? ['threshold_exceeded'] : [], assumptions: [counting === 'whole' ? 'Only whole days away count: the days you leave and return are not counted, as UK settlement guidance does.' : 'Every calendar day you are away counts, including the days you leave and return.', 'The threshold and the window are the ones you enter; rules for your status may differ.'] };
}

// A payment plan: a deposit, then equal instalments at an interval.
export function paymentPlan({ total, deposit, installments, start, interval }) {
  if (deposit > total) throw new EngineInputError('above_max', 'deposit');
  const rest = Math.round((total - deposit) * 100);
  const each = Math.floor(rest / installments);
  const [y, m, d] = start.split('-').map(Number);
  const rows = [];
  if (deposit > 0) rows.push({ label: 'Deposit', date: start, amount: round(deposit) });
  for (let i = 0; i < installments; i++) {
    let t;
    if (interval === 'month') {
      const first = new Date(Date.UTC(y, m - 1 + i + (deposit > 0 ? 1 : 0), 1));
      const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
      t = Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), Math.min(d, last));
    } else {
      const step = interval === 'week' ? 7 : interval === 'fortnight' ? 14 : 91;
      t = Date.UTC(y, m - 1, d) + (i + (deposit > 0 ? 1 : 0)) * step * DAY;
      if (interval === 'quarter') { const q = new Date(Date.UTC(y, m - 1 + 3 * (i + (deposit > 0 ? 1 : 0)), 1)); const last = new Date(Date.UTC(q.getUTCFullYear(), q.getUTCMonth() + 1, 0)).getUTCDate(); t = Date.UTC(q.getUTCFullYear(), q.getUTCMonth(), Math.min(d, last)); }
    }
    const cents = i === installments - 1 ? rest - each * (installments - 1) : each;
    rows.push({ label: `Instalment ${i + 1}`, date: isoDate(t), amount: cents / 100 });
  }
  return { values: { rows, each: each / 100, last: rows[rows.length - 1].amount, finalDate: rows[rows.length - 1].date, total: round(total) } };
}

// ---- COMPARE ---------------------------------------------------------------

// Options compared on money plus time valued at the reader's rate.
export function generalizedCost({ options, valuePerHour, travellers }) {
  const rows = options.map((o) => {
    const money = o.cost * travellers;
    const time = (o.minutes / 60) * valuePerHour * travellers;
    return { label: o.label, money: round(money), minutes: o.minutes, timeCost: round(time), total: round(money + time) };
  });
  const best = rows.reduce((a, b) => (b.total < a.total ? b : a));
  const cheapest = rows.reduce((a, b) => (b.money < a.money ? b : a));
  const fastest = rows.reduce((a, b) => (b.minutes < a.minutes ? b : a));
  return { values: { rows: rows.map((r) => ({ ...r, aboveBest: round(r.total - best.total) })), best: best.label, cheapest: cheapest.label, fastest: fastest.label } };
}

// Places to stay compared on the total for the stay.
export function stayCompare({ nights, guests, options }) {
  const rows = options.map((o) => {
    const total = o.nightly * nights + o.oneOff + o.perNightFees * nights + o.mealsPerPersonDay * guests * nights;
    return { label: o.label, total: round(total), perNight: round(total / nights), perGuestNight: round(total / nights / guests) };
  });
  const low = Math.min(...rows.map((r) => r.total));
  return { values: { rows: rows.map((r) => ({ ...r, aboveLowest: round(r.total - low) })), lowest: rows.find((r) => r.total === low).label } };
}

// Flexible against non-refundable rate: the chance of cancelling at which
// paying for flexibility breaks even.
export function refundableBreakEven({ refundable, nonRefundable, cancelFee }) {
  if (refundable < nonRefundable) return { values: { premium: round(refundable - nonRefundable), breakEvenPct: 0, verdict: 'flexible_cheaper' } };
  if (cancelFee >= refundable) throw new EngineInputError('above_max', 'cancelFee');
  const p = (refundable - nonRefundable) / (refundable - cancelFee);
  return { values: { premium: round(refundable - nonRefundable), premiumPct: nonRefundable > 0 ? round(((refundable - nonRefundable) / nonRefundable) * 100, 1) : null, breakEvenPct: round(p * 100, 1), verdict: 'depends' }, assumptions: ['Expected cost of the flexible rate = (1 - chance of cancelling) x its price + chance x cancellation fee; the non-refundable rate is paid either way.'] };
}

// Weighted decision matrix: options scored 0 to 10 on five criteria.
export function decisionMatrix({ weights, options }) {
  const w = weights.reduce((a, b) => a + b, 0);
  if (w <= 0) throw new EngineInputError('below_min', 'w1');
  const rows = options.map((o) => ({ label: o.label, score: round(o.scores.reduce((a, s, i) => a + s * weights[i], 0) / w, 2) }));
  const ranked = [...rows].sort((a, b) => b.score - a.score);
  return { values: { rows: ranked.map((r, i) => ({ ...r, rank: i + 1 })), best: ranked[0].label } };
}

// ---- COMPENSATION ------------------------------------------------------------

// Value of money over time at a steady inflation rate, or (mode 'past')
// between two years by an official yearly price index.
export function inflation({ amount, ratePct, years, direction, mode, index, fromYear, toYear, snapshot }) {
  if (mode === 'past') return pastPrices({ amount, index, fromYear, toYear, snapshot });
  const f = (1 + ratePct / 100) ** years;
  const result = direction === 'future' ? amount * f : amount / f;
  return { values: { result: round(result), factor: round(f, 4), change: round(result - amount), cumulativePct: round((f - 1) * 100, 1) }, assumptions: ['One steady yearly rate; real price indices move year by year. For past years, choose Past prices under Calculate with.'] };
}

// Past prices: an amount of one year in the money of another, by the yearly
// average index of a statistics office (lib/tools-engine/data/cpi-annual.js,
// carried by the tool as its snapshot so the data loads only on its pages).
// Amount in the To year = amount x I(To) / I(From), in either direction; a
// year the office has not published is an error, never an extrapolation.
// A 'yoy' series (previous year = 100) is chained from its first year.
function pastPrices({ amount, index, fromYear, toYear, snapshot }) {
  const s = snapshot?.series?.[index];
  if (!s) throw new EngineInputError('invalid_option', 'index');
  for (const [field, y] of [['fromYear', fromYear], ['toYear', toYear]]) {
    if (y < s.first) throw new EngineInputError('index_year_before_start', field);
    if (y > s.last) throw new EngineInputError('index_year_not_published', field);
  }
  let level = (y) => s.values[y - s.first];
  if (s.kind === 'yoy') {
    const chain = [1];
    for (const v of s.values) chain.push(chain[chain.length - 1] * (v / 100));
    level = (y) => chain[y - s.first];
  }
  const ratio = level(toYear) / level(fromYear);
  const span = toYear - fromYear;
  // The index as shown: as published (to `digits` significant digits for a
  // series rebased with more digits than it was measured to, as the World
  // Bank's), or a chain that is 100 in the From year. The ratio uses the
  // values as stored.
  const shown = (y) => ({ n: s.kind === 'yoy' ? round((100 * level(y)) / level(fromYear), 3) : s.digits ? Number(level(y).toPrecision(s.digits)) : level(y) });
  const rows = [];
  for (let y = Math.min(fromYear, toYear); y <= Math.max(fromYear, toYear); y++) rows.push({ year: y, index: shown(y) });
  const assumptions = ['Official yearly average index of the statistics office; your own inflation depends on what you buy.'];
  if (s.kind === 'yoy') assumptions.push('GUS publishes each year against the year before; the tool chains those yearly indices.');
  // Amounts are taken in the currency of the index's country as it is today.
  if (s.currency === 'EUR' && Math.min(fromYear, toYear) < 2002) assumptions.push('Prices before 2002 were in national currencies: enter them converted to euros at the fixed rate.');
  if (s.currency === 'PLN' && Math.min(fromYear, toYear) < 1995) assumptions.push('Prices before 1995 were in old złoty: enter them divided by 10,000, the rate of the denomination of 1 January 1995.');
  // Before that, the currency reform in force from 30 October 1950 (Dz.U. 1950
  // nr 50 poz. 459, art. 9 ust. 1 and art. 12) converted sums at 100 old złoty
  // to 3 złoty. The index of 1950 is one yearly average with no step at the
  // reform (GUS: 107.5, 1949 = 100), so the reform changes only the unit of the
  // amount: the note shows whenever 1949 or 1950 is one of the two years.
  if (s.currency === 'PLN' && Math.min(fromYear, toYear) <= 1950) assumptions.push('Prices before 30 October 1950 were in złoty from before the currency reform that took effect that day, which converted prices and wages at 100 złoty to 3 złoty: with the denomination of 1995, enter them multiplied by 3 and divided by 1,000,000; a 1950 amount from 30 October on is only divided by 10,000.');
  return {
    values: {
      result: null,
      pastResult: round(amount * ratio),
      pastChangePct: round((ratio - 1) * 100, 1),
      pastAvgPct: span === 0 ? null : round((ratio ** (1 / span) - 1) * 100, 2),
      fromIndex: shown(fromYear),
      toIndex: shown(toYear),
      indexUsed: index,
      currency: s.currency,
      rows,
    },
    assumptions,
  };
}

// Job offers compared on yearly value, adjusted for a cost of living index.
export function jobOffers({ offers }) {
  const rows = offers.map((o) => {
    const yearly = o.base + o.bonus + o.equity + o.benefits;
    const adjusted = (yearly * 100) / o.costIndex;
    return { label: o.label, yearly: round(yearly), firstYear: round(yearly + o.relocation), adjusted: round(adjusted) };
  });
  const best = rows.reduce((a, b) => (b.adjusted > a.adjusted ? b : a));
  return { values: { rows: rows.map((r) => ({ ...r, belowBest: round(best.adjusted - r.adjusted) })), best: best.label }, assumptions: ['Cost index: 100 for the place you compare against; a city 25% dearer is 125. Taxes are not applied.'] };
}

// Employer's cost of an employee against a contractor for the same work.
export function contractorVsEmployee({ salary, oncostPct, benefits, overheads, dayRate, days }) {
  const employee = salary * (1 + oncostPct / 100) + benefits + overheads;
  const contractor = dayRate * days;
  return { values: { employee: round(employee), contractor: round(contractor), difference: round(contractor - employee), equivalentDayRate: round(employee / days) } };
}

// ---- Gear and moving -----------------------------------------------------------

// Volume of a move from item dimensions.
// Load volumes U-Haul publishes for the vans and trucks of its US fleet, in
// cubic feet, smallest first (read 27 December 2026; sources.js uhaulFleet),
// and the exact cubic foot (NIST SP 811).
export const MOVING_VEHICLES_FT3 = [['pickup', 76], ['van', 246], ['truck10', 402], ['truck15', 764], ['truck20', 1016], ['truck26', 1682], ['truck29', 2057]];
export const M3_PER_FT3 = 0.028316846592;

export function movingVolume({ items, unit, packingPct }) {
  const f = unit === 'in' ? 2.54 : 1;
  let cm3 = 0, count = 0;
  for (const it of items) { cm3 += it.length * f * it.width * f * it.height * f * it.qty; count += it.qty; }
  const m3 = (cm3 / 1e6) * (1 + packingPct / 100);
  // Each listed vehicle: how full the move makes it and how many loads it takes;
  // the suggestion is the smallest one the volume fits in.
  const vehicles = MOVING_VEHICLES_FT3.map(([vehicle, ft3]) => {
    const cap = ft3 * M3_PER_FT3;
    return { vehicle, m3: round(cap, 2), fill: round((m3 / cap) * 100, 0), loads: m3 > 0 ? Math.ceil(m3 / cap - 1e-9) : 0 };
  });
  const fit = vehicles.find((v, i) => m3 <= MOVING_VEHICLES_FT3[i][1] * M3_PER_FT3);
  return {
    values: { m3: round(m3, 2), ft3: round(m3 * 35.3147, 1), items: count, container20: round((m3 / 33.2) * 100, 0), vehicle: fit ? fit.vehicle : 'none', vehicleFill: fit ? fit.fill : null, vehicles },
    assumptions: ['A 20 ft container holds about 33 cubic metres inside; in practice around 25 to 28 can be loaded.'],
  };
}

// Pet travel container size from the animal's measurements (IATA formula).
export function petCrate({ a, b, c, d, unit }) {
  const length = a + b / 2;
  const width = c * 2;
  const height = d;
  const u = (x) => `${round(x, 1)} ${unit}`;
  return { values: { length: round(length, 1), width: round(width, 1), height: round(height, 1), linear: round(length + width + height, 1), unit, lengthText: u(length), widthText: u(width), heightText: u(height) } };
}

// Pack weight from an item list: base, worn and consumables.
export function packWeight({ items }) {
  const sum = (k) => items.filter((i) => i.kind === k).reduce((a, i) => a + i.grams * i.qty, 0);
  const base = sum('base'), worn = sum('worn'), cons = sum('consumable');
  return { values: { baseKg: round(base / 1000, 2), wornKg: round(worn / 1000, 2), consumableKg: round(cons / 1000, 2), packKg: round((base + cons) / 1000, 2), baseLb: round(base / 453.59237, 1) } };
}

// Mobile data a trip uses, from hours of each activity and per-hour rates.
export function dataUsage({ days, maps, social, browsing, music, videoSd, videoHd, calls, mapsMb, socialMb, browsingMb, musicMb, videoSdMb, videoHdMb, callsMb }) {
  const perDayMb = maps * mapsMb + social * socialMb + browsing * browsingMb + music * musicMb + videoSd * videoSdMb + videoHd * videoHdMb + calls * callsMb;
  const totalGb = (perDayMb * days) / 1000;
  return { values: { totalGb: round(totalGb, 1), perDayGb: round(perDayMb / 1000, 2), withMarginGb: round(totalGb * 1.2, 1) }, assumptions: ['Per-hour rates are typical figures you can change under More options; apps and video quality settings change them a lot.', 'The 20% margin covers background updates and photo backups.'] };
}

// Renting against buying over a horizon, on the reader's assumptions.
export function rentVsBuy({ price, downPayment, ratePct, termYears, horizonYears, buyCostsPct, sellCostsPct, maintenancePct, appreciationPct, rent, rentIncreasePct, investReturnPct }) {
  const loan = price - downPayment;
  if (loan < 0) throw new EngineInputError('above_max', 'downPayment');
  if (horizonYears > termYears) throw new EngineInputError('above_max', 'horizonYears');
  const r = ratePct / 100 / 12, n = termYears * 12, k = horizonYears * 12;
  const pay = loan === 0 ? 0 : r === 0 ? loan / n : (loan * r) / (1 - (1 + r) ** -n);
  const balance = loan === 0 ? 0 : r === 0 ? loan - pay * k : loan * (1 + r) ** k - pay * (((1 + r) ** k - 1) / r);
  const buyCosts = (price * buyCostsPct) / 100;
  let maintenance = 0, rentTotal = 0;
  for (let y = 0; y < horizonYears; y++) {
    maintenance += (price * (1 + appreciationPct / 100) ** y * maintenancePct) / 100;
    rentTotal += rent * 12 * (1 + rentIncreasePct / 100) ** y;
  }
  const value = price * (1 + appreciationPct / 100) ** horizonYears;
  const equity = value * (1 - sellCostsPct / 100) - balance;
  const buyNet = downPayment + buyCosts + pay * k + maintenance - equity;
  const upfront = downPayment + buyCosts;
  const investGain = upfront * ((1 + investReturnPct / 100) ** horizonYears - 1);
  const rentNet = rentTotal - investGain;
  // The same two sums for every year of the mortgage term, as if you sold or
  // moved out at the end of that year (year 0: selling straight away).
  const owedAfter = (m) => (loan === 0 ? 0 : r === 0 ? loan - pay * m : loan * (1 + r) ** m - pay * (((1 + r) ** m - 1) / r));
  const rows = [];
  let upkeep = 0, rentSum = 0, breakEvenYear = null;
  for (let t = 1; t <= termYears; t++) {
    upkeep += (price * (1 + appreciationPct / 100) ** (t - 1) * maintenancePct) / 100;
    rentSum += rent * 12 * (1 + rentIncreasePct / 100) ** (t - 1);
    const left = price * (1 + appreciationPct / 100) ** t * (1 - sellCostsPct / 100) - owedAfter(t * 12);
    const buyT = downPayment + buyCosts + pay * t * 12 + upkeep - left;
    const rentT = rentSum - upfront * ((1 + investReturnPct / 100) ** t - 1);
    if (breakEvenYear === null && buyT <= rentT) breakEvenYear = t;
    rows.push({ year: t, buyNet: round(buyT), rentNet: round(rentT) });
  }
  const start = { year: 0, buyNet: round(buyCosts + (price * sellCostsPct) / 100), rentNet: 0 };
  return { values: { buyNet: round(buyNet), rentNet: round(rentNet), difference: round(rentNet - buyNet), better: buyNet < rentNet ? 'buy' : buyNet > rentNet ? 'rent' : 'equal', monthly: round(pay), equity: round(equity), rentTotal: round(rentTotal), breakEvenYear, breakEvenNote: breakEvenYear === null ? 'never' : null, horizon: horizonYears, start, rows }, assumptions: ['Steady rates of price growth, rent increase and investment return, as you enter them. Taxes, tax reliefs and insurance are not included.', 'The renter is assumed to invest the deposit and buying costs instead; differences in monthly outgoings are not invested.'] };
}

// Flight emissions per passenger from great-circle distance and the UK
// government's 2026 conversion factors (international, to/from non-UK),
// which already include the 8% uplift for indirect routes.
export const AIR_FACTORS_2026 = {
  average: { rf: 0.14253, noRf: 0.0842 },
  economy: { rf: 0.10916, noRf: 0.06449 },
  premium: { rf: 0.17465, noRf: 0.10318 },
  business: { rf: 0.31656, noRf: 0.18701 },
  first: { rf: 0.43663, noRf: 0.25794 },
};

export { sumCents };
