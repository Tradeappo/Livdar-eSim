// More COMPENSATION, HOUSING, MOBILITY_COST, BUDGET and COMPARE functions
// (batch 2). Arithmetic on what the reader enters; no prices, rates or rules
// are supplied by the engine except where a public definition is cited.

import { EngineInputError, round, sumCents } from '../core.js';
import { KM_PER_MILE, LITRES_PER_UK_GALLON } from './money.js';

const hm = (hours) => { const t = Math.round(hours * 60); return { h: Math.floor(t / 60), m: t % 60, minutes: t }; };

// ---- MOBILITY_COST / DURATION --------------------------------------------

// Driving time from a distance and an average speed, with rest breaks.
export function drivingTime({ distance, unit, speed, breakEveryHours, breakMinutes }) {
  const km = unit === 'mi' ? distance * KM_PER_MILE : distance;
  const kmh = unit === 'mi' ? speed * KM_PER_MILE : speed;
  const driving = km / kmh;
  const breaks = breakEveryHours > 0 ? Math.max(0, Math.ceil(driving / breakEveryHours) - 1) : 0;
  const total = driving + (breaks * breakMinutes) / 60;
  return { values: { km: round(km, 1), driving: hm(driving), breaks, total: hm(total) }, assumptions: ['An average speed over the whole drive, including towns and traffic; a route planner gives the road distance.'] };
}

// Full running cost of a car per km (or mile) and per year. In miles the
// fuel use is mpg: with US gallons the fuel price is per US gallon, with UK
// gallons it stays per litre (4.54609 L to the gallon).
export function carCostPerKm({ unit = 'km', kmPerYear, l100km, fuelPrice, milesPerYear, mpg, fuelPriceGallon, maintenanceYear, insuranceYear, taxYear, depreciationYear, parkingYear }) {
  if (!['km', 'miUs', 'miUk'].includes(unit)) throw new EngineInputError('invalid_option', 'unit');
  const inMiles = unit !== 'km';
  if (inMiles) {
    if (!(milesPerYear > 0)) throw new EngineInputError('below_min', 'milesPerYear');
    if (!(mpg > 0)) throw new EngineInputError('below_min', 'mpg');
  } else if (kmPerYear <= 0) throw new EngineInputError('below_min', 'kmPerYear');
  const km = inMiles ? milesPerYear * KM_PER_MILE : kmPerYear;
  const gallons = inMiles ? milesPerYear / mpg : 0;
  const fuelYear = !inMiles ? (kmPerYear * l100km * fuelPrice) / 100 : unit === 'miUs' ? gallons * fuelPriceGallon : gallons * LITRES_PER_UK_GALLON * fuelPrice;
  const fixed = sumCents([maintenanceYear, insuranceYear, taxYear, depreciationYear, parkingYear]);
  const total = sumCents([round(fuelYear), fixed]);
  return {
    values: {
      fuelYear: round(fuelYear), fixedYear: fixed, totalYear: total, perKm: round(total / km, 4), perMonth: round(total / 12),
      fuelPerKm: inMiles ? null : round(fuelYear / km, 4),
      perMile: inMiles ? round(total / milesPerYear, 4) : null,
      fuelPerMile: inMiles ? round(fuelYear / milesPerYear, 4) : null,
    },
  };
}

// Car rental total: daily rate, cover and extras, one-off fees and fuel; the
// deposit is held, not spent, and shown apart.
export function carRental({ days, dailyRate, coverPerDay, extrasPerDay, oneOffFees, fuel, deposit }) {
  const daily = (dailyRate + coverPerDay + extrasPerDay) * days;
  const total = sumCents([round(daily), oneOffFees, fuel]);
  return { values: { total, perDay: round(total / days), rentalAndCover: round(daily), deposit, cashNeeded: sumCents([total, deposit]) } };
}

// Parking between two times at an hourly rate with an optional daily cap.
export function parkingCost({ start, end, hourlyRate, dailyCap, rounding }) {
  const ms = Date.parse(end + ':00Z') - Date.parse(start + ':00Z');
  if (ms <= 0) throw new EngineInputError('end_before_start', 'end');
  const minutes = ms / 60000;
  const days = Math.floor(minutes / 1440);
  const restMin = minutes - days * 1440;
  const hoursFor = (min) => (rounding === 'started' ? Math.ceil(min / 60) : min / 60);
  const cap = dailyCap > 0 ? dailyCap : Infinity;
  const fullDays = days * Math.min(24 * hourlyRate, cap);
  const rest = Math.min(hoursFor(restMin) * hourlyRate, cap);
  return { values: { duration: hm(minutes / 60), cost: round(fullDays + rest), days }, assumptions: ['Clock time as entered; a change of daylight saving time during the stay is not applied.', dailyCap > 0 ? 'Each 24 hours is charged at most the daily cap.' : 'No daily cap.'] };
}

// Energy added and time to charge an EV between two states of charge.
export function evCharging({ batteryKwh, fromPct, toPct, chargerKw, lossPct, tariff }) {
  if (toPct <= fromPct) throw new EngineInputError('end_before_start', 'toPct');
  const stored = (batteryKwh * (toPct - fromPct)) / 100;
  const drawn = stored / (1 - lossPct / 100);
  const hours = drawn / chargerKw;
  return { values: { stored: round(stored, 1), drawn: round(drawn, 1), time: hm(hours), cost: round(drawn * tariff) }, warnings: toPct > 80 ? ['charging_taper'] : [], assumptions: ['Constant charging power. Fast chargers slow down well before 100%, so real times above 80% are longer.'] };
}

// Range of an EV from its battery, charge and consumption, keeping a reserve.
export function evRange({ batteryKwh, socPct, kwhPer100km, reservePct }) {
  if (reservePct >= socPct) throw new EngineInputError('reserve_above_fuel', 'reservePct');
  const usable = (batteryKwh * (socPct - reservePct)) / 100;
  const km = (usable / kwhPer100km) * 100;
  return { values: { km: round(km, 0), miles: round(km / KM_PER_MILE, 0), usable: round(usable, 1) }, assumptions: ['Consumption is your average; cold weather, speed and climbs raise it.'] };
}

// Taxi fare from a tariff the reader enters.
export function taxiFare({ base, perKm, perMinute, km, minutes, surchargePct, minimumFare, tipPct }) {
  const meter = base + perKm * km + perMinute * minutes;
  const withSurcharge = meter * (1 + surchargePct / 100);
  const fare = Math.max(withSurcharge, minimumFare);
  const tip = (fare * tipPct) / 100;
  const minApplied = minimumFare > withSurcharge;
  return {
    values: {
      fare: round(fare), tip: round(tip), total: round(fare + tip), perKm: km > 0 ? round((fare + tip) / km) : null,
      // What the meter is made of, so a reader sees which part of the tariff drives the fare.
      flagFall: round(base), distanceCharge: round(perKm * km), timeCharge: round(perMinute * minutes), surcharge: round(withSurcharge - meter),
    },
    assumptions: minApplied ? ['The minimum fare is higher than the meter, so the minimum fare is charged.'] : [],
  };
}

// ---- BUDGET / HOUSING ----------------------------------------------------

// Hotel stay: nightly rate, percentage taxes, per-night and one-off fees.
export function hotelCost({ nights, rate, taxPct, perNightFee, oneOffFees, rooms, guests }) {
  const roomNights = nights * rooms;
  const base = rate * roomNights;
  const tax = (base * taxPct) / 100;
  const fees = perNightFee * roomNights + oneOffFees;
  const total = round(base + tax + fees);
  return { values: { total, base: round(base), tax: round(tax), fees: round(fees), perNight: round(total / nights), perGuestNight: round(total / nights / guests) } };
}

// A pass against paying per use (rail pass, day ticket, museum pass).
export function passBreakEven({ passPrice, singlePrice, uses }) {
  if (singlePrice <= 0) throw new EngineInputError('below_min', 'singlePrice');
  const single = singlePrice * uses;
  const breakEvenUses = Math.ceil(passPrice / singlePrice - 1e-9);
  return { values: { passPrice, singleTotal: round(single), saving: round(single - passPrice), breakEvenUses, better: passPrice < single ? 'pass' : passPrice > single ? 'single' : 'equal' } };
}

// Mortgage: fixed-rate annuity payment.
export function mortgage({ price, downPayment, ratePct, years, schedule = 'annuity', extra = 0 }) {
  const principal = price - downPayment;
  if (principal <= 0) throw new EngineInputError('above_max', 'downPayment');
  if (!(extra >= 0)) throw new EngineInputError('below_min', 'extra');
  const n = years * 12;
  const r = ratePct / 100 / 12;
  let first, last, totalInterest;
  if (schedule === 'decreasing') {
    // Equal capital part each month, interest on what is still owed: the
    // payment falls every month (raty malejace, SAC, cuota decreciente).
    const capital = principal / n;
    first = capital + principal * r;
    last = capital + capital * r;
    totalInterest = principal * r * (n + 1) / 2;
  } else {
    first = r === 0 ? principal / n : (principal * r) / (1 - (1 + r) ** -n);
    last = first;
    totalInterest = first * n - principal;
  }
  const totalPaid = principal + totalInterest;
  // The repayment schedule month by month, summed by year: each month the
  // interest is the balance x r, the regular payment repays first - interest
  // (equal payments) or loan / n (equal capital), and an extra payment repays
  // more principal until nothing is owed.
  const run = (more) => {
    let balance = principal; let month = 0; let interest = 0; let yP = 0; let yI = 0;
    const yearly = [];
    while (balance > 0.005 && month < n) {
      const i = balance * r;
      const due = schedule === 'decreasing' ? principal / n : first - i;
      // The last month clears what is left, so float drift never shows.
      const paid = month === n - 1 ? balance : Math.min(due + more, balance);
      balance -= paid; interest += i; yP += paid; yI += i; month += 1;
      if (month % 12 === 0 || balance <= 0.005) {
        yearly.push({ year: Math.ceil(month / 12), principal: round(yP), interest: round(yI), balance: round(Math.max(balance, 0)) });
        yP = 0; yI = 0;
      }
    }
    return { months: month, interest, yearly };
  };
  const plan = run(0);
  const withExtra = extra > 0 ? run(extra) : null;
  const shown = withExtra || plan;
  // The balance at the end of each year from the start (year 0), with and
  // without the extra payment; the line with it ends when the loan is repaid.
  const balances = [{ year: 0, balance: round(principal), baseBalance: withExtra ? round(principal) : null }];
  plan.yearly.forEach((y, k) => balances.push({ year: y.year, balance: withExtra ? (withExtra.yearly[k]?.balance ?? null) : y.balance, baseBalance: withExtra ? y.balance : null }));
  const assumptions = ['A fixed rate for the whole term, paid monthly; fees, insurance and taxes are not included.'];
  if (schedule === 'decreasing') assumptions.push('Decreasing payments: the same share of the loan is repaid each month, so the first payment is the highest.');
  if (withExtra) assumptions.push('The extra payment is paid every month on top of the regular payment and repays principal only, so the loan is repaid sooner.');
  // Initial repayment rate as German lenders quote it (anfaenglicher
  // Tilgungssatz): the year's payments as a share of the loan, less the
  // nominal interest rate. For equal capital it is simply 12 / n.
  const initialRepaymentPct = schedule === 'decreasing' ? 1200 / n : (first * 12 / principal) * 100 - ratePct;
  const extraInterest = withExtra ? round(withExtra.interest) : null;
  const saved = withExtra ? n - withExtra.months : 0;
  return {
    values: {
      principal: round(principal), monthly: round(first), lastMonthly: round(last), initialRepaymentPct: round(initialRepaymentPct, 2), totalInterest: round(totalInterest), totalPaid: round(totalPaid), ltvPct: round((principal / price) * 100, 1),
      // With an extra payment: the interest then, what it saves (the
      // difference of the two totals as shown) and how much sooner the loan is repaid.
      extraInterest,
      interestSaved: withExtra ? round(round(totalInterest) - extraInterest) : null,
      timeSaved: withExtra ? [Math.floor(saved / 12), saved % 12, 0] : null,
      yearly: shown.yearly,
      balances,
    },
    assumptions,
  };
}

// Rental yield of a property.
export function rentalYield({ price, monthlyRent, annualCosts, vacancyPct }) {
  if (price <= 0) throw new EngineInputError('below_min', 'price');
  const gross = monthlyRent * 12;
  const collected = gross * (1 - vacancyPct / 100);
  const net = collected - annualCosts;
  return { values: { grossPct: round((gross / price) * 100, 2), netPct: round((net / price) * 100, 2), netIncome: round(net), grossIncome: round(gross) } };
}

// ---- COMPENSATION ---------------------------------------------------------

// Day and hourly rate a freelancer needs for a target income.
export function freelanceRate({ targetIncome, annualCosts, billableDays, hoursPerDay }) {
  const needed = targetIncome + annualCosts;
  const day = needed / billableDays;
  return { values: { needed: round(needed), dayRate: round(day), hourlyRate: round(day / hoursPerDay), monthly: round(needed / 12) }, assumptions: ['Before income tax and social contributions, which depend on your country and status.'] };
}

// Share vesting with a cliff, then monthly.
export function vesting({ shares, years, cliffMonths, monthsElapsed }) {
  const total = years * 12;
  if (cliffMonths > total) throw new EngineInputError('above_max', 'cliffMonths');
  const m = Math.min(monthsElapsed, total);
  const at = (k) => (k < cliffMonths ? 0 : Math.floor((shares * k) / total));
  const vested = at(m);
  // The timeline for the chart: the shares vested over the months of the
  // schedule, a level line that steps up at each month where more vest.
  const timeline = [{ month: 0, vested: 0 }];
  for (let k = 1; k <= total; k++) {
    const before = at(k - 1);
    const now = at(k);
    if (now !== before || k === total) {
      timeline.push({ month: k, vested: before });
      if (now !== before) timeline.push({ month: k, vested: now });
    }
  }
  return { values: { vested, unvested: shares - vested, pct: round((vested / shares) * 100, 1), perMonth: round(shares / total, 2), monthsLeft: total - m, timeline, cliff: cliffMonths > 0 ? cliffMonths : null, now: monthsElapsed } };
}

// Pro-rated bonus by days employed in the bonus period.
export function bonusProration({ bonus, periodStart, periodEnd, start, end }) {
  const d = (s) => Date.parse(s + 'T00:00:00Z') / 86400000;
  const pStart = d(periodStart), pEnd = d(periodEnd);
  if (pEnd < pStart) throw new EngineInputError('end_before_start', 'periodEnd');
  const a = Math.max(pStart, d(start)), b = Math.min(pEnd, d(end));
  const worked = Math.max(0, b - a + 1);
  const period = pEnd - pStart + 1;
  return { values: { prorated: round((bonus * worked) / period), worked, period, pct: round((worked / period) * 100, 1) } };
}

// Leave accrued over the months worked, and the balance.
export function leaveAccrual({ daysPerYear, monthsWorked, taken, carried }) {
  const accrued = (daysPerYear * monthsWorked) / 12;
  return { values: { accrued: round(accrued, 2), balance: round(accrued + carried - taken, 2), perMonth: round(daysPerYear / 12, 2) } };
}

// ---- Retirement and savings ------------------------------------------------

// How long savings last with monthly spending, income and a real return.
export function retirementRunway({ savings, monthlySpend, monthlyIncome, realReturnPct }) {
  const net = monthlySpend - monthlyIncome;
  if (net <= 0) return { values: { months: null, years: null, lasts: 'indefinitely' }, assumptions: ['Income covers spending, so the savings are not drawn down.'] };
  const r = realReturnPct / 100 / 12;
  let months;
  if (r === 0) months = savings / net;
  else if (savings * r >= net) months = null;
  else months = -Math.log(1 - (savings * r) / net) / Math.log(1 + r);
  if (months === null) return { values: { months: null, years: null, lasts: 'indefinitely' }, assumptions: ['The return covers the withdrawals, so the savings do not run out.'] };
  // The balance at the end of each year until it runs out (every few years on
  // a very long runway, at most about 60 points), then zero when it does.
  const left = (k) => (r === 0 ? savings - net * k : savings * (1 + r) ** k - (net * ((1 + r) ** k - 1)) / r);
  const step = Math.max(1, Math.ceil(months / 12 / 60));
  const drawdown = [];
  for (let y = 0; y * 12 < months; y += step) drawdown.push({ year: y, balance: round(Math.max(0, left(12 * y)), 2) });
  drawdown.push({ year: round(months / 12, 2), balance: 0 });
  return { values: { months: Math.floor(months), years: round(months / 12, 1), lasts: 'until', drawdown }, assumptions: ['A steady real (after inflation) return and steady spending; markets do not move in straight lines.'] };
}

// FIRE: target from spending and a withdrawal rate, and years to reach it.
export function fireTarget({ annualSpend, withdrawalPct, savings, annualContribution, realReturnPct }) {
  const target = annualSpend / (withdrawalPct / 100);
  const r = realReturnPct / 100;
  let years = 0, v = savings;
  // The savings and the money put in at the end of each year, for the chart.
  const path = [{ year: 0, savings: round(savings, 2), paidIn: round(savings, 2) }];
  while (v < target && years < 100) { v = v * (1 + r) + annualContribution; years += 1; path.push({ year: years, savings: round(v, 2), paidIn: round(savings + annualContribution * years, 2) }); }
  const step = Math.ceil((path.length - 1) / 60) || 1;
  const growth = path.filter((p, i) => i % step === 0 || i === path.length - 1);
  return { values: { target: round(target), years: v >= target ? years : null, gap: round(Math.max(0, target - savings)), growth, goal: round(target) }, assumptions: [`Target = yearly spending divided by a ${withdrawalPct}% withdrawal rate, a rule of thumb rather than a guarantee.`, 'Contributions are added once a year after growth.'] };
}

// ---- Money abroad ----------------------------------------------------------

// What an exchange costs against the mid-market rate.
export function fxMarkup({ amount, midRate, offeredRate, fee }) {
  if (midRate <= 0 || offeredRate <= 0) throw new EngineInputError('below_min', midRate <= 0 ? 'midRate' : 'offeredRate');
  const received = (amount - fee) * offeredRate;
  const atMid = amount * midRate;
  const costInTarget = atMid - received;
  return { values: { received: round(received), atMid: round(atMid), cost: round(costInTarget / midRate), markupPct: round(((midRate - offeredRate) / midRate) * 100, 2), totalCostPct: round((costInTarget / atMid) * 100, 2) } };
}

// Compare money transfer offers: each with a fee and a rate.
export function transferCompare({ amount, offers }) {
  const rows = offers.map((o) => ({ label: o.label, received: round((amount - o.fee) * o.rate) }));
  const best = Math.max(...rows.map((r) => r.received));
  return { values: { rows: rows.map((r) => ({ ...r, belowBest: round(best - r.received) })), best: rows.find((r) => r.received === best).label } };
}

// ---- Travel gear -----------------------------------------------------------

// Power bank watt-hours, and where they fall against the airline thresholds.
export function powerBank({ mah, volts }) {
  const wh = (mah * volts) / 1000;
  const band = wh <= 100 ? 'up_to_100' : wh <= 160 ? '100_to_160' : 'over_160';
  return { values: { wh: round(wh, 1), band } };
}

// Bag dimensions against a size limit the reader enters.
export function bagSize({ length, width, height, unit, linearLimit, maxLength, maxWidth, maxHeight }) {
  const linear = length + width + height;
  const dims = [length, width, height].sort((a, b) => b - a);
  const lim = [maxLength, maxWidth, maxHeight].filter((x) => x > 0).sort((a, b) => b - a);
  const boxOk = lim.length === 3 ? dims.every((d, i) => d <= lim[i]) : null;
  const linearOk = linearLimit > 0 ? linear <= linearLimit : null;
  return { values: { linear: round(linear, 1), unit, linearOk, boxOk, other: round(unit === 'cm' ? linear / 2.54 : linear * 2.54, 1) } };
}
