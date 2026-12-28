// Batch 4 engine functions: airport facts, journeys, road trips, checkers,
// generators and travel rules with a cited official source. Pure functions;
// rules are constants with their source next to them.

import { EngineInputError, round } from '../core.js';
import { wallParts, formatOffset, arrivalTime } from './time.js';
import { distanceAll } from './geo.js';
import { zoneFor } from './sun.js';
import { toLitresPer100km, LITRES_PER_US_GALLON, KM_PER_MILE } from './money.js';

const DAY = 86400000;
const dayIdx = (iso) => Math.round(Date.parse(iso + 'T00:00:00Z') / DAY);
const isoOf = (i) => new Date(i * DAY).toISOString().slice(0, 10);
const FT = 0.3048;
const SURFACES = { ASP: 'Asphalt', ASPH: 'Asphalt', CON: 'Concrete', CONC: 'Concrete', PEM: 'Paved', BIT: 'Bitumen', GRE: 'Grass', GRS: 'Grass', GRV: 'Gravel', GVL: 'Gravel', TURF: 'Turf', DIRT: 'Dirt', WATER: 'Water' };

// ---- Airport facts -----------------------------------------------------------

export function airportInfo({ airport: picked, date }, ctx) {
  if (picked.kind !== 'airport') throw new EngineInputError('invalid_place', 'airport');
  // A saved or default selection may carry only the code: read the facts from the index.
  const airport = { ...(ctx?.places?.byIata?.get(picked.iata) || {}), ...Object.fromEntries(Object.entries(picked).filter(([, v]) => v !== undefined)) };
  if (airport.elevationFt === undefined) throw new EngineInputError('data_unavailable', 'airport');
  const zone = zoneFor(airport, ctx);
  const noon = wallParts(Date.parse(date + 'T12:00:00Z'), zone);
  const surf = (airport.surface || '').split(/[-/ ]/)[0];
  return { values: { elevationFt: airport.elevationFt, elevationM: airport.elevationFt === null ? null : round(airport.elevationFt * FT, 0), longestFt: airport.longestRunwayFt, longestM: airport.longestRunwayFt ? round(airport.longestRunwayFt * FT, 0) : null, runways: airport.runways, surface: SURFACES[surf] || (surf ? surf : null), zone, offset: formatOffset(noon.offsetMinutes) }, assumptions: ['Elevation and runways from OurAirports; the time zone is the airport\'s own, from the nearest town in its own country.'] };
}

// Total door-to-door time for a journey of several legs, and the arrival on
// the destination's clock.
export function journeyTime({ departure, from, to, legs, fold }) {
  const flying = legs.reduce((a, l) => a + l.flightMinutes, 0);
  const waiting = legs.slice(0, -1).reduce((a, l) => a + l.connectionMinutes, 0);
  const total = flying + waiting;
  const a = arrivalTime({ departure, from, to, hours: Math.floor(total / 60), minutes: total % 60, fold });
  return { values: { total, flying, waiting, arrival: a.values.arrival, dayShift: a.values.dayShift, legs: legs.length }, warnings: a.warnings };
}

// A road trip split into driving days by a daily limit.
// Optional fuel for the whole trip: litres = km x L/100 km / 100 (1 mile =
// 1.609344 km, 1 US gallon = 3.785411784 L, NIST SP 811); the price is per
// litre, or per US gallon with mpg (US). 0 for the economy leaves fuel out.
function tripFuel(km, economy, economyUnit, fuelPrice) {
  if (!(economy > 0)) return { fuelQty: null, fuelCost: null };
  const litres = (km * toLitresPer100km(economy, economyUnit)) / 100;
  const us = economyUnit === 'mpg_us';
  return {
    fuelQty: us ? { n: round(litres / LITRES_PER_US_GALLON, 1), u: 'US gal' } : { n: round(litres, 1), u: 'L' },
    fuelCost: fuelPrice > 0 ? round(litres * (us ? fuelPrice / LITRES_PER_US_GALLON : fuelPrice)) : null,
  };
}

export function roadTripPlan({ legs, speed, maxHours, unit = 'km', economy = 0, economyUnit = 'l100km', fuelPrice = 0 }) {
  // Each day covers at most maxHours x speed. More than a year of driving days
  // is not a road trip plan: the legs are too long for the pace entered.
  if (!(speed > 0)) throw new EngineInputError('below_min', 'speed');
  if (!(maxHours > 0)) throw new EngineInputError('below_min', 'maxHours');
  if (legs.reduce((a, l) => a + l.km, 0) / (maxHours * speed) > 366) throw new EngineInputError('above_max', 'legs');
  const days = [];
  let day = { n: 1, km: 0, stops: [] };
  for (const leg of legs) {
    let left = leg.km;
    while (left > 0) {
      const room = maxHours * speed - day.km;
      if (room <= 0.001) { days.push(day); day = { n: day.n + 1, km: 0, stops: [] }; continue; }
      const take = Math.min(left, room);
      day.km += take; left -= take;
      if (left <= 0.001) day.stops.push(leg.label);
    }
  }
  if (day.km > 0) days.push(day);
  const totalKm = legs.reduce((a, l) => a + l.km, 0);
  return { values: { days: days.length, totalKm: round(totalKm, 0), hours: round(totalKm / speed, 1), rows: days.map((d) => ({ day: `Day ${d.n}`, km: round(d.km, 0), hours: round(d.km / speed, 1), reach: d.stops.join(', ') || 'On the road' })), ...tripFuel(unit === 'mi' ? totalKm * KM_PER_MILE : totalKm, economy, economyUnit, fuelPrice) } };
}

// ---- Money ---------------------------------------------------------------------

export function bikeSavings({ costPerDay, daysPerWeek, weeksPerYear, bikePrice, upkeepYear }) {
  const saved = costPerDay * daysPerWeek * weeksPerYear;
  const net = saved - upkeepYear;
  // For the chart: the net saving at the end of each year, starting from the
  // bike's price, until twice the payback time (at least a year, at most 60).
  const payback = net > 0 ? (bikePrice / net) * 12 : null;
  const span = payback === null ? 0 : Math.min(60, Math.max(1, Math.ceil((2 * payback) / 12)));
  const running = payback === null ? undefined : Array.from({ length: span + 1 }, (_, y) => ({ month: 12 * y, net: round(net * y - bikePrice, 2) }));
  return { values: { saved: round(saved), netYear: round(net), paybackMonths: net > 0 ? round((bikePrice / net) * 12, 1) : null, noPayback: net > 0 ? null : 'never', running } };
}

// VAT refund on a purchase: the VAT inside a price and what reaches you after
// the refund operator's fees.
export function vatRefund({ price, vatPct, feePct, fixedFee }) {
  const vat = (price * vatPct) / (100 + vatPct);
  const fee = (vat * feePct) / 100 + fixedFee;
  const refund = Math.max(0, vat - fee);
  return { values: { vat: round(vat), refund: round(refund), fees: round(Math.min(fee, vat)), netPrice: round(price - refund), effectivePct: price > 0 ? round((refund / price) * 100, 2) : 0 } };
}

const CATS = ['Lodging', 'Meals', 'Transport', 'Other'];
export function expenseReport({ items, capLodging, capMeals, capTransport, capOther, nights, days }) {
  const totals = Object.fromEntries(CATS.map((c) => [c, 0]));
  for (const it of items) totals[it.category] += it.amount * it.rate;
  const caps = { Lodging: capLodging * nights, Meals: capMeals * days, Transport: capTransport, Other: capOther };
  const rows = CATS.map((c) => ({ category: c, total: round(totals[c]), cap: caps[c] > 0 ? round(caps[c]) : null, over: caps[c] > 0 ? round(Math.max(0, totals[c] - caps[c])) : 0 }));
  const total = round(rows.reduce((a, r) => a + r.total, 0));
  const over = round(rows.reduce((a, r) => a + r.over, 0));
  return { values: { rows, total, over, claimable: round(total - over) }, warnings: over > 0 ? ['over_policy'] : [] };
}

export function incomeSplit({ total, people }) {
  const sum = people.reduce((a, p) => a + p.income, 0);
  if (sum <= 0) throw new EngineInputError('below_min', 'people');
  let cents = Math.round(total * 100), given = 0;
  const rows = people.map((p, i) => {
    const c = i === people.length - 1 ? cents - given : Math.round((cents * p.income) / sum);
    given += c;
    return { label: p.label, pct: round((p.income / sum) * 100, 1), amount: c / 100 };
  });
  return { values: { rows } };
}

// ---- Planning checks -------------------------------------------------------------

export function overlapCheck({ bookings }) {
  const b = bookings.map((x) => ({ ...x, s: Date.parse(x.start + ':00Z'), e: Date.parse(x.end + ':00Z') }));
  for (const x of b) if (x.e <= x.s) throw new EngineInputError('end_before_start', 'bookings');
  const sorted = [...b].sort((x, y) => x.s - y.s);
  const rows = [];
  for (let i = 0; i < sorted.length; i++) for (let j = i + 1; j < sorted.length; j++) {
    const a = sorted[i], c = sorted[j];
    if (c.s < a.e) rows.push({ pair: `${a.label} and ${c.label}`, kind: 'Overlap', minutes: Math.round((Math.min(a.e, c.e) - c.s) / 60000) });
  }
  // A gap is free time: from the latest end so far, so a long booking that
  // covers the shorter ones inside it leaves no gap between them.
  let last = sorted[0];
  for (let i = 1; i < sorted.length; i++) {
    const gap = (sorted[i].s - last.e) / 60000;
    if (gap > 0) rows.push({ pair: `${last.label} to ${sorted[i].label}`, kind: 'Gap', minutes: Math.round(gap) });
    if (sorted[i].e > last.e) last = sorted[i];
  }
  const overlaps = rows.filter((r) => r.kind === 'Overlap').length;
  return { values: { overlaps, rows, verdict: overlaps ? 'conflicts' : 'clear' }, warnings: overlaps ? ['bookings_overlap'] : [] };
}

// A printable emergency card from the reader's own entries (kept in the page).
export function emergencyCard(v) {
  const order = [['name', 'Name'], ['nationality', 'Nationality'], ['bloodType', 'Blood type'], ['allergies', 'Allergies'], ['medication', 'Medication'], ['contactName', 'Emergency contact'], ['contactPhone', 'Contact phone'], ['insurer', 'Travel insurer'], ['policy', 'Policy number'], ['insurerPhone', 'Insurer assistance line'], ['hotel', 'Where I am staying'], ['embassy', 'Embassy or consulate']];
  const rows = order.filter(([k]) => v[k]).map(([k, label]) => ({ label, value: v[k] }));
  rows.push({ label: 'Local emergency number', value: v.localNumber || '112 (EU and many countries)' });
  return { values: { rows, filled: rows.length } };
}

// A checklist from declarative sections and the reader's answers.
export function checklist({ answers, sections }) {
  const rows = [];
  for (const s of sections) for (const [item, when] of s.items) if (!when || answers[when]) rows.push({ section: s.title, item });
  return { values: { rows, count: rows.length } };
}

// ---- Rules with an official source ---------------------------------------------------
// EU Regulation (EC) No 261/2004, Article 7; UK Regulation 261/2004 as retained.
// Regulation (EU) 2026/2202 amends the EU text from 23 October 2027: compensation
// for a delay only when it EXCEEDS 3 hours (Art 6(4)), and the 50% reduction only
// for the over 3,500 km band with arrival no more than 4 hours late, after a
// reroute (Art 7(2)(a)) or a delayed arrival (Art 7(2)(b)).
// Delays before that date: CJEU C-402/07 Sturgeon, para. 63, applies the 50%
// reduction of Art 7(2)(c) to an arrival delay of 3 hours or more on a flight of
// band (c) "less than four hours" late, so exactly 4 hours gives the full
// amount; the literal "does not exceed ... four hours" of Art 7(2)(c) is
// written for a reroute. UK261: the same case law, kept as assimilated law;
// the CAA bands (260 GBP from 3 to 4 hours, 520 GBP for more than 4) are
// unclear at exactly 4 hours. A note says airlines may offer half there.
export const EU261_AMENDED_FROM = '2027-10-23';
export const EU261 = {
  eu: { currency: 'EUR', bands: [250, 400, 600] },
  uk: { currency: 'GBP', bands: [220, 350, 520] },
};
// A cancellation, Article 5(1)(c) (the UK retained text has the same words; both
// read on 27 December 2026): no compensation if the passengers are informed
// (i) "at least two weeks before the scheduled time of departure"; (ii) "between
// two weeks and seven days before" and offered re-routing allowing them "to
// depart no more than two hours before the scheduled time of departure and to
// reach their final destination less than four hours after the scheduled time
// of arrival"; (iii) "less than seven days before", no more than one hour before
// and less than two hours after. EU flights from 23 October 2027 (new Article
// 5(5), Regulation (EU) 2026/2202): at least 14 calendar days before the date of
// departure on the ticket, or less than 14 days before with a reroute leaving no
// more than one hour early and arriving less than two hours late. The airline
// must prove when it told the passengers (Article 5(4); new Article 5(5)). Per
// notice choice:
// [hours the reroute may leave early, at most; hours it must arrive late, less than].
export const EU261_NOTICE_REROUTE = { days7to14: [2, 4], under7: [1, 2], amended: [1, 2] };
const EU261_NOTICES = ['over14', 'days7to14', 'under7'];

export function flightCompensation({ origin, destination, regime, intraEu, problem, delayHours, rerouteDelayHours, flightDate, notice = 'under7', rerouteOffered = false, rerouteEarlyHours = 0 }) {
  const km = distanceAll(origin, destination).km;
  const band = km <= 1500 ? 0 : km <= 3500 || (regime === 'eu' && intraEu) ? 1 : 2;
  const amount = EU261[regime].bands[band];
  const amended = regime === 'eu' && !!flightDate && flightDate >= EU261_AMENDED_FROM;
  let due = amount, reason = 'eligible';
  if (problem === 'delay' && (amended ? delayHours <= 3 : delayHours < 3)) { due = 0; reason = 'delay_under_3h'; }
  // A cancellation: a reroute counts as offered when the passenger says so or
  // enters its times (an arrival later, or a departure earlier, than planned).
  // The default notice (less than 7 days) is the answer the tool gave before it
  // asked, except that a reroute within (iii) now rules compensation out.
  let excused = null;
  const offered = !!rerouteOffered || rerouteDelayHours > 0 || rerouteEarlyHours > 0;
  if (problem === 'cancelled') {
    if (!EU261_NOTICES.includes(notice)) throw new EngineInputError('invalid_option', 'notice');
    if (notice === 'over14') excused = amended ? 'cancellation_notice_amended' : 'cancellation_notice_over14';
    else {
      const [early, late] = EU261_NOTICE_REROUTE[amended ? 'amended' : notice];
      if (offered && rerouteEarlyHours <= early && rerouteDelayHours < late) excused = amended ? 'cancellation_reroute_amended' : `cancellation_reroute_${notice}`;
    }
    if (excused) { due = 0; reason = excused; }
  }
  let reduced = false;
  if ((problem === 'cancelled' && !excused) || problem === 'denied') {
    const limit = amended ? (band === 2 ? 4 : 0) : band === 0 ? 2 : band === 1 ? 3 : 4;
    // Article 7(2): offered a reroute arriving no more than 2, 3 or 4 hours late.
    // From 23 October 2027 the reduction is for rerouting "at a later time" (new
    // Article 7(2)(a)); a reroute leaving earlier falls under new Article 7(3)
    // (50% or 25% if taken), not modelled: the full amount, with the note.
    // Denied boarding: a reroute counts when the passenger says one was offered
    // or enters a later arrival, so one arriving on time (0 hours late) halves
    // the amount too, as Article 7(2) allows ("does not exceed ... by two hours").
    const rerouted = problem === 'cancelled' ? offered && !(amended && rerouteEarlyHours > 0) : !!rerouteOffered || rerouteDelayHours > 0;
    if (limit > 0 && rerouted && rerouteDelayHours <= limit) { due = amount / 2; reduced = true; }
  }
  // Arrival delay on a band (c) flight: under 4 hours (Sturgeon, para. 63), or
  // from 23 October 2027 no more than 4 hours (amended Art 7(2)(b)).
  if (problem === 'delay' && due > 0 && band === 2 && (amended ? delayHours <= 4 : delayHours < 4)) { due = amount / 2; reduced = true; }
  const cur = EU261[regime].currency;
  // Exact-hour boundaries (pre-2027 EU and UK), one note per rule set: UK 3 hours
  // is settled by UK Art 6(3) ("three hours or more") but the CAA writes "more
  // than three hours"; at 4 hours see the note above.
  const boundary = problem !== 'delay' || amended ? null
    : regime === 'uk' && delayHours === 3 ? 'delay_exact_boundary_uk_3h'
      : band === 2 && delayHours === 4 ? `delay_exact_boundary_${regime}_4h` : null;
  return { values: { km: round(km, 0), amount, due, dueText: `${cur} ${due}`, amountText: `${cur} ${amount}`, currency: cur, band: ['Up to 1,500 km', regime === 'eu' && intraEu && km > 3500 ? 'Within the EU, over 1,500 km' : '1,500 to 3,500 km', 'Over 3,500 km'][band], reduced, reason, amended }, warnings: [...(excused ? [excused] : []), ...(reduced ? ['compensation_halved'] : []), ...(boundary ? [boundary] : []), ...(due > 0 ? ['extraordinary_circumstances'] : []), ...(amended ? ['eu261_amended_2027'] : [])] };
}

// Schengen Borders Code (Regulation (EU) 2016/399), Article 6(1)(a)(i)-(ii).
// The 10 years are counted to the day of entry: Schengen Handbook, Commission
// Recommendation C(2022) 7591, Annex, section 3.1(a) ("must be fulfilled at the
// day of entry"). Without an entry date the departure date is used (stricter).
export function passportValidity({ issued, expiry, departure, entry, extraMonths, rule }) {
  const addMonths = (iso, n) => { const [y, m, d] = iso.split('-').map(Number); const t = new Date(Date.UTC(y, m - 1 + n, 1)); const last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate(); return isoOf(Math.round(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), Math.min(d, last)) / DAY)); };
  const entered = entry || departure;
  if (dayIdx(entered) > dayIdx(departure)) throw new EngineInputError('end_before_start', 'departure');
  const months = rule === 'schengen' ? 3 : extraMonths;
  const needed = addMonths(departure, months);
  const validOk = dayIdx(expiry) >= dayIdx(needed);
  let issuedOk = null;
  if (rule === 'schengen') issuedOk = dayIdx(issued) >= dayIdx(addMonths(entered, -120)) ? true : false;
  const ok = validOk && issuedOk !== false;
  return { values: { ok, needed, marginDays: dayIdx(expiry) - dayIdx(needed), issuedOk, validOk }, warnings: ok ? [] : ['passport_not_valid_enough'] };
}

// Montreal Convention 1999: Article 31(2) complaint deadlines, Article 17(3)
// baggage treated as lost, Article 35(1) two-year limit for an action, counted
// from the arrival at the destination (not from the day the bag came back).
// `arrived` is the flight's arrival; empty means the same day as `received`.
export function baggageClaim({ received, arrived, problem }) {
  const r = dayIdx(received);
  const arrival = arrived || received;
  const a = dayIdx(arrival);
  if (problem !== 'lost' && a > r) throw new EngineInputError('end_before_start', 'received');
  const out = { complaintBy: null, lostFrom: null, actionBy: null };
  if (problem === 'damaged') out.complaintBy = isoOf(r + 7);
  // A delayed bag was delivered, so it is not treated as lost (Art 17(3)).
  if (problem === 'delayed') out.complaintBy = isoOf(r + 21);
  if (problem === 'lost') out.lostFrom = isoOf(a + 21);
  const [y, m, d] = arrival.split('-').map(Number);
  out.actionBy = isoOf(Math.round(Date.UTC(y + 2, m - 1, Math.min(d, new Date(Date.UTC(y + 2, m, 0)).getUTCDate())) / DAY));
  return { values: out };
}

// EU duty-free allowances for travellers arriving from outside the EU
// (Your Europe, travel: alcohol, tobacco and cash). Tobacco and alcohol only
// from age 17. Under 15 the goods limit is a national choice of at least 150
// EUR (Directive 2007/74/EC, Art 7(2)); under15ByCountry holds the values read
// in national official texts, other countries use the 150 EUR floor:
// DE 175 (Einreise-Freimengen-Verordnung § 2(1) Nr. 5 c), AT 150
// (oesterreich.gv.at, Einfuhr von Waren), FR 150 (douane.gouv.fr and
// service-public.gouv.fr F828), all read 2026-12-18.
export const EU_ALLOWANCE = {
  value: { airSea: 430, land: 300, under15: 150 },
  under15ByCountry: { DE: 175, AT: 150, FR: 150 },
  tobacco: { high: { cigarettes: 200, cigarillos: 100, cigars: 50, tobaccoG: 250 }, low: { cigarettes: 40, cigarillos: 20, cigars: 10, tobaccoG: 50 } },
  alcohol: { wine: 4, beer: 16, spirits: 1, fortified: 2 },
  lowTobaccoLandSea: ['BG', 'HR', 'GR', 'HU', 'LV', 'LT', 'PL', 'SK'],
  lowTobaccoAll: ['EE', 'RO'],
};

export function dutyFree({ mode, age, country, goodsValue, cigarettes, cigarillos, cigars, tobaccoG, wine, beer, spirits, fortified }) {
  const A = EU_ALLOWANCE;
  const low = A.lowTobaccoAll.includes(country) || (mode === 'land' || mode === 'sea') && A.lowTobaccoLandSea.includes(country);
  const valueLimit = age < 15 ? (A.under15ByCountry[country] ?? A.value.under15) : mode === 'land' ? A.value.land : A.value.airSea;
  const rows = [];
  const add = (item, qty, limit, unit) => rows.push({ item, qty: `${qty} ${unit}`, limit: `${limit} ${unit}`, ok: qty <= limit });
  add('Other goods (value)', goodsValue, valueLimit, 'EUR');
  if (age >= 17) {
    const t = low ? A.tobacco.low : A.tobacco.high;
    // The tobacco limits are alternatives: shares of each limit must add to 100% or less.
    const share = cigarettes / t.cigarettes + cigarillos / t.cigarillos + cigars / t.cigars + tobaccoG / t.tobaccoG;
    rows.push({ item: 'Tobacco (combined share)', qty: `${Math.round(share * 100)}%`, limit: '100%', ok: share <= 1 + 1e-9 });
    add('Still wine', wine, A.alcohol.wine, 'L');
    add('Beer', beer, A.alcohol.beer, 'L');
    const aShare = spirits / A.alcohol.spirits + fortified / A.alcohol.fortified;
    rows.push({ item: 'Spirits or fortified and sparkling wine (combined share)', qty: `${Math.round(aShare * 100)}%`, limit: '100%', ok: aShare <= 1 + 1e-9 });
  } else if (cigarettes + cigarillos + cigars + tobaccoG + wine + beer + spirits + fortified > 0) {
    rows.push({ item: 'Tobacco and alcohol', qty: 'Any', limit: 'None under 17', ok: false });
  }
  const ok = rows.every((r) => r.ok);
  return { values: { ok, rows: rows.map((r) => ({ ...r, status: r.ok ? 'Within' : 'Over' })), valueLimit, lowTobacco: low }, warnings: ok ? [] : ['over_allowance'] };
}

// Cash declaration thresholds: EU Regulation (EU) 2018/1672 Art. 3 (EUR 10,000
// or more, entering or leaving the EU); UK, gov.uk (GBP 10,000 or more between
// Great Britain and outside the UK); US 31 CFR 1010.340 (more than USD 10,000).
export const CASH_RULES = {
  eu: { currency: 'EUR', limit: 10000, inclusive: true },
  uk: { currency: 'GBP', limit: 10000, inclusive: true },
  us: { currency: 'USD', limit: 10000, inclusive: false },
};

export function cashDeclaration({ regime, amount, rate }) {
  const r = CASH_RULES[regime];
  const value = amount * rate;
  const must = r.inclusive ? value >= r.limit : value > r.limit;
  return { values: { must, value: round(value), limit: r.limit, currency: r.currency, rule: r.inclusive ? `${r.limit.toLocaleString('en-GB')} ${r.currency} or more` : `more than ${r.limit.toLocaleString('en-GB')} ${r.currency}` } };
}
