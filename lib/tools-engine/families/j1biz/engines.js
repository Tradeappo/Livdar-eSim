// Family j1biz: engine functions (owned by its builder).
//
// Business operations, marketing, workforce and economics: Net Promoter Score,
// TRIR and DART safety rates, full time equivalents, man hours, labor cost,
// billable hours, burn rate, customer acquisition cost, cost per acquisition,
// cost of goods sold, days payable outstanding, insurance loss ratio,
// consumer surplus, comparative advantage, and the bond order of a molecule.
// Pure functions on the reader's figures; every input is checked here.

import { EngineInputError, round } from '../../core.js';
import { figure } from '../../figure.js';

const err = (code, field) => new EngineInputError(code, field);
const need = (v, field, { min = -Infinity, max = Infinity, exclusiveMin, int = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw err('required', field);
  if (int && !Number.isInteger(v)) throw err('not_an_integer', field);
  if (exclusiveMin !== undefined ? v <= exclusiveMin : v < min) throw err('below_min', field);
  if (v > max) throw err('above_max', field);
  return v;
};
const pick = (v, options, field) => {
  if (!options.includes(v)) throw err('invalid_option', field);
  return v;
};
const list = (v, field, max) => {
  if (!Array.isArray(v) || !v.length) throw err('invalid_list', field);
  if (v.length > max) throw err('too_many_items', field);
  return v;
};
const m2 = (x) => round(x, 2);
const r4 = (x) => round(x, 4);

export const QC_MONEY_MAX = 1e12;
export const QC_COUNT_MAX = 1e9;
const MONEY = { min: 0, max: QC_MONEY_MAX };
const POS = { exclusiveMin: 0, max: QC_MONEY_MAX };
const COUNT = { min: 0, max: QC_COUNT_MAX, int: true };

// ---- Net Promoter Score ----------------------------------------------------------------------

export function qcNps({ promoters, passives, detractors, targetNps }) {
  need(promoters, 'promoters', COUNT);
  need(passives, 'passives', COUNT);
  need(detractors, 'detractors', COUNT);
  need(targetNps, 'targetNps', { min: -100, max: 99 });
  const n = promoters + passives + detractors;
  if (n === 0) throw err('division_by_zero', 'promoters');
  const pP = (promoters / n) * 100; const pD = (detractors / n) * 100;
  const nps = pP - pD;
  const t = targetNps / 100;
  const extra = nps >= targetNps ? 0 : Math.ceil(((t * n - promoters + detractors) / (1 - t)) - 1e-9);
  return {
    values: {
      nps: m2(nps),
      promotersPct: m2(pP),
      passivesPct: m2((passives / n) * 100),
      detractorsPct: m2(pD),
      responses: n,
      extraPromoters: Math.max(0, extra),
    },
    assumptions: ['Answers 9 or 10 are promoters, 7 or 8 passives and 0 to 6 detractors; NPS = % promoters - % detractors, from -100 to 100.'],
  };
}

// ---- TRIR --------------------------------------------------------------------------------------

export const QC_OSHA_HOURS = 200000;

export function qcTrir({ recordable, dart, lostTime, hours }) {
  need(recordable, 'recordable', COUNT);
  need(dart, 'dart', COUNT);
  need(lostTime, 'lostTime', COUNT);
  need(hours, 'hours', { exclusiveMin: 0, max: 1e12 });
  const k = QC_OSHA_HOURS / hours;
  return {
    values: {
      trir: m2(recordable * k),
      dartRate: m2(dart * k),
      ltir: m2(lostTime * k),
      employees: m2(hours / 2000),
      perMillion: m2((recordable / hours) * 1e6),
    },
    assumptions: ['Rate = number of cases x 200,000 / hours worked by all employees in the period; 200,000 hours is 100 full time workers at 40 hours a week for 50 weeks.'],
  };
}

// ---- Full time equivalent ----------------------------------------------------------------------

export function qcFte({ groups, fullTime }) {
  list(groups, 'groups', 20);
  need(fullTime, 'fullTime', { exclusiveMin: 0, max: 168 });
  let people = 0; let hours = 0;
  const rows = groups.map((g, i) => {
    const p = need(g.people, `groups.${i}.people`, { min: 0, max: 1e6, int: true });
    const h = need(g.hours, `groups.${i}.hours`, { min: 0, max: 168 });
    people += p; hours += p * h;
    return { group: i + 1, people: p, hours: h, totalHours: m2(p * h), fte: m2((p * h) / fullTime) };
  });
  return {
    values: {
      fte: m2(hours / fullTime),
      headcount: people,
      hours: m2(hours),
      perPerson: people > 0 ? m2(hours / fullTime / people) : null,
      gap: m2(people - hours / fullTime),
      rows,
    },
    assumptions: ['FTE = total hours worked a week by everyone / the hours of one full time employee a week, the definition your organisation uses.'],
  };
}

// ---- Man hours ----------------------------------------------------------------------------------

export function qcManHours({ find = 'total', workers, hoursPerDay, days, totalHours, rate }) {
  pick(find, ['total', 'days', 'workers'], 'find');
  need(workers, 'workers', { exclusiveMin: 0, max: 1e6 });
  need(hoursPerDay, 'hoursPerDay', { exclusiveMin: 0, max: 24 });
  need(days, 'days', { exclusiveMin: 0, max: 1e5 });
  need(totalHours, 'totalHours', { exclusiveMin: 0, max: 1e12 });
  need(rate, 'rate', MONEY);
  let W = workers; let D = days; let T;
  if (find === 'total') T = W * hoursPerDay * D;
  else if (find === 'days') { T = totalHours; D = T / (W * hoursPerDay); } else { T = totalHours; W = T / (hoursPerDay * D); }
  return {
    values: {
      headline: m2(find === 'total' ? T : find === 'days' ? D : W),
      total: m2(T),
      days: m2(D),
      wholeDays: Math.ceil(D - 1e-9),
      workers: m2(W),
      wholeWorkers: Math.ceil(W - 1e-9),
      cost: m2(T * rate),
    },
    assumptions: ['Man hours = workers x hours a day x days, assuming everyone works the same hours at the same pace.'],
  };
}

// ---- Labor cost -----------------------------------------------------------------------------------

export function qcLaborCost({ employees, wage, hoursWeek, weeks, burdenPct, overhead, revenue }) {
  need(employees, 'employees', { min: 1, max: 1e6, int: true });
  need(wage, 'wage', { min: 0, max: 1e6 });
  need(hoursWeek, 'hoursWeek', { exclusiveMin: 0, max: 168 });
  need(weeks, 'weeks', { exclusiveMin: 0, max: 53 });
  need(burdenPct, 'burdenPct', { min: 0, max: 200 });
  need(overhead, 'overhead', MONEY);
  need(revenue, 'revenue', MONEY);
  const hours = employees * hoursWeek * weeks;
  const wages = wage * hours;
  const burden = (wages * burdenPct) / 100;
  const total = wages + burden + overhead;
  return {
    values: {
      total: m2(total),
      wages: m2(wages),
      burden: m2(burden),
      perHour: m2(total / hours),
      perEmployee: m2(total / employees),
      hours: m2(hours),
      laborPct: revenue > 0 ? m2((total / revenue) * 100) : null,
    },
    assumptions: ['Labor cost = wages (wage x hours) + the employer costs on top (taxes and benefits, as a share of wages) + any overhead you assign to the staff.'],
  };
}

// ---- Billable hours -----------------------------------------------------------------------------------

export function qcBillableHours({ available, billable, rate, weeks, targetPct }) {
  need(available, 'available', { exclusiveMin: 0, max: 168 });
  need(billable, 'billable', { min: 0, max: 168 });
  if (billable > available) throw err('above_max', 'billable');
  need(rate, 'rate', MONEY);
  need(weeks, 'weeks', { min: 1, max: 53 });
  need(targetPct, 'targetPct', { min: 0, max: 100 });
  const targetHours = (available * targetPct) / 100;
  return {
    values: {
      utilizationPct: m2((billable / available) * 100),
      weekly: m2(billable * rate),
      yearly: m2(billable * rate * weeks),
      yearlyHours: m2(billable * weeks),
      nonBillable: m2(available - billable),
      targetHours: m2(targetHours),
      targetYearly: m2(targetHours * rate * weeks),
      effectiveRate: m2((billable * rate) / available),
    },
    assumptions: ['Utilization = billable hours / available hours x 100; revenue = billable hours x hourly rate x working weeks.'],
  };
}

// ---- Burn rate --------------------------------------------------------------------------------------------

export function qcBurnRate({ mode = 'flows', cash, revenue, expenses, startCash, endCash, months }) {
  pick(mode, ['flows', 'balances'], 'mode');
  need(cash, 'cash', MONEY);
  need(revenue, 'revenue', MONEY);
  need(expenses, 'expenses', MONEY);
  need(startCash, 'startCash', MONEY);
  need(endCash, 'endCash', MONEY);
  need(months, 'months', { min: 1, max: 120, int: true });
  let net; let gross = null; let left;
  if (mode === 'flows') { gross = expenses; net = expenses - revenue; left = cash; } else { net = (startCash - endCash) / months; left = endCash; }
  const runway = net > 0 ? left / net : null;
  return {
    values: {
      net: m2(net),
      gross: gross === null ? null : m2(gross),
      runway: runway === null ? null : round(runway, 1),
      cash: m2(left),
      yearly: m2(net * 12),
      status: net > 0 ? `Cash lasts about ${Math.floor(runway)} ${Math.floor(runway) === 1 ? 'month' : 'months'} at this burn` : 'Not burning cash: income covers spending',
    },
    assumptions: ['Net burn = cash spent - cash received in a month (or the fall in cash divided by the months); runway = cash / net burn, if the burn stays the same.'],
  };
}

// ---- Customer acquisition cost ---------------------------------------------------------------------------------

export function qcCac({ marketing, sales, other, customers, arpa, marginPct, churnPct }) {
  need(marketing, 'marketing', MONEY);
  need(sales, 'sales', MONEY);
  need(other, 'other', MONEY);
  need(customers, 'customers', { min: 1, max: QC_COUNT_MAX, int: true });
  need(arpa, 'arpa', MONEY);
  need(marginPct, 'marginPct', { min: 0, max: 100 });
  need(churnPct, 'churnPct', { min: 0, max: 100 });
  const spend = marketing + sales + other;
  const cac = spend / customers;
  const profit = (arpa * marginPct) / 100;
  const ltv = churnPct > 0 ? profit / (churnPct / 100) : null;
  return {
    values: {
      cac: m2(cac),
      spend: m2(spend),
      payback: profit > 0 ? round(cac / profit, 1) : null,
      monthlyProfit: m2(profit),
      ltv: ltv === null ? null : m2(ltv),
      ltvCac: ltv !== null && cac > 0 ? m2(ltv / cac) : null,
      lifetime: churnPct > 0 ? round(100 / churnPct, 1) : null,
    },
    assumptions: ['CAC = sales and marketing spending in a period / new customers won in it; customer lifetime value = monthly gross profit per customer / monthly churn, without discounting.'],
  };
}

// ---- Cost per acquisition ----------------------------------------------------------------------------------------

export function qcCpa({ mode = 'spend', spend, conversions, costPerClick, convRatePct, value }) {
  pick(mode, ['spend', 'cpc'], 'mode');
  need(spend, 'spend', MONEY);
  need(conversions, 'conversions', { min: 1, max: QC_COUNT_MAX, int: true });
  need(costPerClick, 'costPerClick', { min: 0, max: 1e6 });
  need(convRatePct, 'convRatePct', { exclusiveMin: 0, max: 100 });
  need(value, 'value', MONEY);
  let cpa; let conv;
  if (mode === 'spend') { cpa = spend / conversions; conv = conversions; } else { cpa = costPerClick / (convRatePct / 100); conv = cpa > 0 ? spend / cpa : null; }
  return {
    values: {
      cpa: m2(cpa),
      conversions: conv === null ? null : m2(conv),
      clicks: mode === 'cpc' && costPerClick > 0 ? m2(spend / costPerClick) : null,
      roas: cpa > 0 ? m2(value / cpa) : null,
      profitPer: m2(value - cpa),
      verdict: value > cpa ? 'Each conversion earns more than it costs' : value < cpa ? 'Each conversion costs more than it earns' : 'Break even: a conversion costs what it earns',
    },
    assumptions: ['CPA = ad spend / conversions, or cost per click / conversion rate; return on ad spend = value per conversion / CPA.'],
  };
}

// ---- COGS ------------------------------------------------------------------------------------------------------------

export function qcCogs({ beginning, purchases, freight, returns, ending, revenue }) {
  need(beginning, 'beginning', MONEY);
  need(purchases, 'purchases', MONEY);
  need(freight, 'freight', MONEY);
  need(returns, 'returns', MONEY);
  need(ending, 'ending', MONEY);
  need(revenue, 'revenue', MONEY);
  const available = beginning + purchases + freight - returns;
  if (ending > available) throw err('above_max', 'ending');
  const cogs = available - ending;
  return {
    values: {
      cogs: m2(cogs),
      available: m2(available),
      gross: m2(revenue - cogs),
      marginPct: revenue > 0 ? m2(((revenue - cogs) / revenue) * 100) : null,
      cogsPct: revenue > 0 ? m2((cogs / revenue) * 100) : null,
      turnover: (beginning + ending) > 0 ? m2(cogs / ((beginning + ending) / 2)) : null,
    },
    assumptions: ['Periodic inventory method: COGS = beginning inventory + net purchases (with freight in, less returns) - ending inventory.'],
  };
}

// ---- Days payable outstanding ----------------------------------------------------------------------------------------

export function qcDpo({ apStart, apEnd, cogs, days, receivables, revenue, inventory }) {
  need(apStart, 'apStart', MONEY);
  need(apEnd, 'apEnd', MONEY);
  need(cogs, 'cogs', POS);
  need(days, 'days', { min: 1, max: 366, int: true });
  need(receivables, 'receivables', MONEY);
  need(revenue, 'revenue', MONEY);
  need(inventory, 'inventory', MONEY);
  const ap = (apStart + apEnd) / 2;
  const dpo = (ap / cogs) * days;
  const dio = (inventory / cogs) * days;
  const dso = revenue > 0 ? (receivables / revenue) * days : null;
  return {
    values: {
      dpo: m2(dpo),
      avgPayables: m2(ap),
      turnover: ap > 0 ? m2(cogs / ap) : null,
      dio: m2(dio),
      dso: dso === null ? null : m2(dso),
      ccc: dso === null ? null : m2(dio + dso - dpo),
    },
    assumptions: ['DPO = average accounts payable / cost of goods sold x days in the period; DIO and DSO likewise from inventory and receivables; cash conversion cycle = DIO + DSO - DPO.'],
  };
}

// ---- Loss ratio ----------------------------------------------------------------------------------------------------------

export function qcLossRatio({ losses, lae, premiums, expenses }) {
  need(losses, 'losses', MONEY);
  need(lae, 'lae', MONEY);
  need(premiums, 'premiums', POS);
  need(expenses, 'expenses', MONEY);
  const lr = ((losses + lae) / premiums) * 100;
  const er = (expenses / premiums) * 100;
  return {
    values: {
      lossPct: m2(lr),
      expensePct: m2(er),
      combinedPct: m2(lr + er),
      result: m2(premiums - losses - lae - expenses),
      pureLossPct: m2((losses / premiums) * 100),
      verdict: lr + er < 100 ? 'Below 100%: an underwriting profit' : lr + er > 100 ? 'Above 100%: an underwriting loss' : 'Exactly 100%: break even on underwriting',
    },
    assumptions: ['Loss ratio = (losses incurred + loss adjustment expenses) / earned premiums; expense ratio = underwriting expenses / premiums; combined ratio = the sum.'],
  };
}

// ---- Consumer surplus ----------------------------------------------------------------------------------------------------------

// The market as a chart (output.figure): price up, quantity across, each axis
// to its own scale (so the chart is schematic in its proportions), the
// demand line (blue) from the highest price down through the market price at
// the quantity sold, the supply line (green) from the lowest price up through
// the same point, both on to a quarter beyond it (or to the edge), named at
// their ends, and the two surplus triangles shaded in the same colours:
// consumer surplus between the demand line and the price, producer surplus
// between the price and the supply line. Their names and amounts stand under
// the chart in those colours. No chart when nothing is sold or every price is zero.
function qcSurplusFigure(maxP, P, Q, minP, cs, ps) {
  if (!(Q > 0) || !(maxP > 0)) return null;
  const qEnd = 1.25 * Q; const pTop = 1.12 * maxP;
  const X = (q) => (3 * q) / qEnd; const Y = (p) => (3 * p) / pTop;
  const E = [X(Q), Y(P)];
  const qd = maxP > P ? Math.min(qEnd, (Q * maxP) / (maxP - P)) : qEnd;
  const qs = P > minP ? Math.min(qEnd, (Q * (pTop - minP)) / (P - minP)) : qEnd;
  const dEnd = [X(qd), Y(maxP - ((maxP - P) * qd) / Q)];
  const sEnd = [X(qs), Y(minP + ((P - minP) * qs) / Q)];
  const money = (v) => ({ value: v, format: 'money' });
  const tick = (p, opt) => ({ at: [0, Y(p)], dir: 'w', gap: 5, fixed: true, aria: false, ...money(p), ...opt });
  return figure({
    shapes: [
      ...(maxP > P ? [{ type: 'polygon', points: [[0, Y(maxP)], [0, Y(P)], E], style: 'tint' }] : []),
      ...(P > minP ? [{ type: 'polygon', points: [[0, Y(P)], [0, Y(minP)], E], style: 'tint2' }] : []),
      { type: 'arrow', from: [0, 0], to: [0, 3.25], style: 'thin' },
      { type: 'arrow', from: [0, 0], to: [4.3, 0], style: 'thin' },
      { type: 'line', from: [0, Y(P)], to: E, style: 'dashed' },
      { type: 'line', from: E, to: [E[0], 0], style: 'dashed' },
      { type: 'line', from: [0, Y(maxP)], to: dEnd, style: 'blue' },
      { type: 'line', from: [0, Y(minP)], to: sEnd, style: 'accent' },
      { type: 'dots', points: [E], size: 3.5, style: 'solid' },
    ],
    labels: [
      tick(P), tick(maxP, { optional: true }), ...(minP > 0 && minP < P ? [tick(minP, { optional: true })] : []),
      { at: [E[0], 0], dir: 's', gap: 4, fixed: true, aria: false, value: Q, format: 'num2' },
      { at: [0, 3.25], dir: 'e', gap: 6, word: 'price', style: 'muted', aria: false },
      { at: [4.3, 0], dir: 'sw', gap: 6, word: 'quantity', style: 'muted', aria: false },
      { at: sEnd, dir: 'e', gap: 5, inside: true, word: 'supply', style: 'accent', aria: false },
      { at: dEnd, dir: 'e', gap: 5, inside: true, word: 'demand', style: 'blue', aria: false },
      { at: [1.9, 0], dir: 's', gap: 24, fixed: true, word: 'cs', join: 'colon', style: 'blue', ...money(cs) },
      { at: [1.9, 0], dir: 's', gap: 43, fixed: true, word: 'ps', join: 'colon', style: 'accent', ...money(ps) },
    ],
    note: 'schematic',
    aria: [
      { word: 'cs', ...money(cs) }, { word: 'ps', ...money(ps) },
      { word: 'price', ...money(P) }, { word: 'quantity', value: Q, format: 'num2' },
      { word: 'maxPrice', ...money(maxP) }, { word: 'minPrice', ...money(minP) },
    ],
  });
}

export function qcConsumerSurplus({ mode = 'market', maxPrice, price, quantity, minPrice, wtp, paid, units }) {
  pick(mode, ['market', 'buyer'], 'mode');
  need(maxPrice, 'maxPrice', MONEY);
  need(price, 'price', MONEY);
  need(quantity, 'quantity', { min: 0, max: 1e12 });
  need(minPrice, 'minPrice', MONEY);
  need(wtp, 'wtp', MONEY);
  need(paid, 'paid', MONEY);
  need(units, 'units', { min: 0, max: 1e12 });
  if (mode === 'market') {
    if (price > maxPrice) throw err('above_max', 'price');
    if (minPrice > price) throw err('above_max', 'minPrice');
    const cs = 0.5 * quantity * (maxPrice - price);
    const ps = 0.5 * quantity * (price - minPrice);
    return {
      values: { cs: m2(cs), ps: m2(ps), total: m2(cs + ps), spending: m2(price * quantity), figure: qcSurplusFigure(maxPrice, price, quantity, minPrice, m2(cs), m2(ps)) },
      assumptions: ['Straight line demand and supply: consumer surplus is the triangle between the demand curve and the price, producer surplus the triangle between the price and the supply curve.'],
    };
  }
  const cs = (wtp - paid) * units;
  return {
    values: { cs: m2(cs), ps: null, total: null, spending: m2(paid * units) },
    assumptions: ['Consumer surplus of a buyer = (most they would pay - price paid) x units; a negative result means the price was above what the buyer would pay.'],
  };
}

// ---- Comparative advantage ----------------------------------------------------------------------------------------------------

export function qcComparativeAdvantage({ a1, a2, b1, b2 }) {
  need(a1, 'a1', { exclusiveMin: 0, max: 1e12 });
  need(a2, 'a2', { exclusiveMin: 0, max: 1e12 });
  need(b1, 'b1', { exclusiveMin: 0, max: 1e12 });
  need(b2, 'b2', { exclusiveMin: 0, max: 1e12 });
  // Opportunity cost of one unit of good 1 in units of good 2, and the reverse.
  const oa1 = a2 / a1; const ob1 = b2 / b1;
  const oa2 = a1 / a2; const ob2 = b1 / b2;
  const tie = Math.abs(oa1 - ob1) < 1e-12;
  const abs = (x, y) => (x > y ? 'A' : y > x ? 'B' : 'neither');
  const lo = Math.min(oa1, ob1); const hi = Math.max(oa1, ob1);
  return {
    values: {
      oppA1: r4(oa1), oppB1: r4(ob1), oppA2: r4(oa2), oppB2: r4(ob2),
      comp1: tie ? 'Neither: the opportunity costs are equal' : oa1 < ob1 ? 'Producer A' : 'Producer B',
      comp2: tie ? 'Neither: the opportunity costs are equal' : oa2 < ob2 ? 'Producer A' : 'Producer B',
      abs1: abs(a1, b1) === 'neither' ? 'Neither' : `Producer ${abs(a1, b1)}`,
      abs2: abs(a2, b2) === 'neither' ? 'Neither' : `Producer ${abs(a2, b2)}`,
      terms: tie ? 'No gain from trade: both give up the same' : `1 unit of good 1 for between ${r4(lo)} and ${r4(hi)} units of good 2`,
    },
    assumptions: ['Output per unit of time (or of resources) is constant; the producer who gives up less of the other good has the comparative advantage, and both gain from trade at terms between their opportunity costs.'],
  };
}

// ---- Bond order --------------------------------------------------------------------------------------------------------------

// Molecular orbitals of a diatomic molecule of the first two periods, in filling
// order, with their capacity and whether they are bonding. For up to 14
// electrons (to N2) the π2p pair lies below σ2p (s-p mixing); from 15 (O2 on)
// σ2p lies below π2p (OpenStax Chemistry 2e, 8.4).
const MO_LOW = [['σ1s', 2, true], ['σ*1s', 2, false], ['σ2s', 2, true], ['σ*2s', 2, false], ['π2p', 4, true], ['σ2p', 2, true], ['π*2p', 4, false], ['σ*2p', 2, false]];
const MO_HIGH = [['σ1s', 2, true], ['σ*1s', 2, false], ['σ2s', 2, true], ['σ*2s', 2, false], ['σ2p', 2, true], ['π2p', 4, true], ['π*2p', 4, false], ['σ*2p', 2, false]];
const SUP = { 1: '¹', 2: '²', 3: '³', 4: '⁴' };

// The orbitals filled (output.figure), schematic: each molecular orbital as a
// level in the order the tool fills them, the lowest at the bottom, the two π
// orbitals of a level side by side; each electron as an arrow, up for the
// first in an orbital and down for its partner, the π orbitals taking one
// each before either takes a second (Hund's rule); unpaired electrons in red,
// with their count beside their level.
function qcMoFigure(order, electrons, bo, b, a, unpaired) {
  const shapes = []; const labels = [];
  let left = electrons;
  order.forEach(([name, cap], i) => {
    const y = i * 14 + (i >= 2 ? 8 : 0);
    const k = Math.max(0, Math.min(cap, left)); left -= k;
    const slots = cap === 4 ? [-16, 16] : [0];
    // In the π pair: left up, right up, left down, right down.
    const per = cap === 4 ? [(k >= 1) + (k >= 3), (k >= 2) + (k >= 4)] : [k];
    slots.forEach((cx, j) => {
      shapes.push({ type: 'line', from: [cx - 12, y], to: [cx + 12, y], style: 'outline' });
      if (per[j] >= 1) shapes.push({ type: 'arrow', from: [cx - 4, y - 5.5], to: [cx - 4, y + 5.5], style: per[j] === 1 ? 'alert' : 'outline' });
      if (per[j] === 2) shapes.push({ type: 'arrow', from: [cx + 4, y + 5.5], to: [cx + 4, y - 5.5], style: 'outline' });
    });
    labels.push({ at: [-28, y], dir: 'w', gap: 5, fixed: true, text: name, aria: false });
    const lone = per.filter((n) => n === 1).length;
    if (lone) labels.push({ at: [28, y], dir: 'e', gap: 5, fixed: true, word: 'unpaired', join: 'colon', value: lone, format: 'int', style: 'alert', aria: false });
  });
  return figure({
    shapes, labels, note: 'schematic',
    aria: [
      { word: 'bondOrder', value: bo, format: 'num1' }, { word: 'bonding', value: b, format: 'int' },
      { word: 'antibonding', value: a, format: 'int' }, { word: 'unpairedAll', value: unpaired, format: 'int' },
    ],
  });
}

export function qcBondOrder({ mode = 'electrons', electrons, bonding, antibonding }) {
  pick(mode, ['electrons', 'counts'], 'mode');
  need(electrons, 'electrons', { min: 1, max: 20, int: true });
  need(bonding, 'bonding', { min: 0, max: 100, int: true });
  need(antibonding, 'antibonding', { min: 0, max: 100, int: true });
  let b = bonding; let a = antibonding; let config = null; let unpaired = null; let order = null;
  if (mode === 'electrons') {
    b = 0; a = 0; unpaired = 0;
    let left = electrons;
    const parts = [];
    order = electrons <= 14 ? MO_LOW : MO_HIGH;
    for (const [name, cap, bond] of order) {
      if (left <= 0) break;
      const k = Math.min(cap, left);
      left -= k;
      if (bond) b += k; else a += k;
      parts.push(`(${name})${SUP[k]}`);
      // Hund's rule: a degenerate π pair holds up to 2 unpaired electrons.
      unpaired += cap === 4 ? (k <= 2 ? k : 4 - k) : k % 2;
    }
    config = parts.join(' ');
  }
  const bo = (b - a) / 2;
  return {
    values: {
      bondOrder: bo,
      bonding: b,
      antibonding: a,
      unpaired,
      magnetism: unpaired === null ? null : unpaired > 0 ? 'Paramagnetic (unpaired electrons)' : 'Diamagnetic (all electrons paired)',
      config,
      bond: bo <= 0 ? 'No stable bond expected' : bo === 1 ? 'Single bond' : bo === 2 ? 'Double bond' : bo === 3 ? 'Triple bond' : `Bond order ${bo}`,
      ...(order ? { figure: qcMoFigure(order, electrons, bo, b, a, unpaired) } : {}),
    },
    assumptions: ['Bond order = (electrons in bonding orbitals - electrons in antibonding orbitals) / 2, from molecular orbital theory.'],
  };
}

export const ENGINES = {
  EVERYDAY: {
    qcNps, qcTrir, qcFte, qcManHours, qcLaborCost, qcBillableHours, qcBurnRate, qcCac, qcCpa, qcCogs, qcDpo, qcLossRatio,
    qcConsumerSurplus, qcComparativeAdvantage, qcBondOrder,
  },
};
