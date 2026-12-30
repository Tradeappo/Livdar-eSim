// Batches 3 and 4: the remaining distinct microtools of the research
// inventory. Hand-checked worked examples, rule edge cases, and the triage
// that accounts for every one of the 358 candidates.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as p2 from '../lib/tools-engine/engines/plan2.js';
import { PAGE_TOOLS, ENGINE_TOOLS, REUSED_OR_HELD } from '../lib/tools-engine/tools.js';
import { TRIAGE } from '../lib/tools-engine/tools-batch4.js';
import { runGate, checkRegistry } from '../lib/tools-engine/quality-gate.js';
import { placeIndex } from '../lib/tools-engine/places.js';
import { exampleResults } from '../lib/tools-engine/examples.js';
import { routedEngineTools } from '../lib/tools-engine/routing.js';
import { ENGINE_SOURCES } from '../lib/tools-engine/sources.js';
import { heldOrRecorded, isRecordedApproval, APPROVED_TOOL_COUNT } from './helpers/approval-state.mjs';

const places = placeIndex(JSON.parse(fs.readFileSync(new URL('../public/toolkit/data/places.json', import.meta.url))));
const NEW = PAGE_TOOLS.filter((t) => t.batch === 3 || t.batch === 4);
const ex = (slug) => Object.fromEntries(exampleResults(PAGE_TOOLS.find((t) => t.slug === slug), places).map((e) => [e.title, e.ok ? e.resultText : 'ERR ' + e.errorCode]));

test('batches 3 and 4: 53 new pages, all HOLD, unique slugs, never routed in production', () => {
  assert.equal(NEW.length, 53);
  for (const t of NEW) assert.ok(heldOrRecorded(t), t.slug);
  assert.equal(new Set(PAGE_TOOLS.map((t) => t.slug)).size, PAGE_TOOLS.length);
  const prod = new Set(routedEngineTools({ VERCEL_ENV: 'production' }).map((t) => t.slug));
  for (const t of NEW) assert.ok(!prod.has(t.slug) || isRecordedApproval(t), t.slug);
  assert.deepEqual(checkRegistry(), []);
});

test('quality gate: low-risk new tools pass; regulated ones fail only on the missing domain review', () => {
  const gate = Object.fromEntries(runGate({ places }).map((r) => [r.slug, r]));
  for (const t of NEW) {
    const r = gate[t.slug];
    if (t.riskClass === 'low') assert.ok(r.passed, `${t.slug}: ${r.failed}`);
    else if (t.domainReview === true) assert.ok(r.passed, `${t.slug}: ${r.failed}`);
    else assert.deepEqual(r.failed, ['risk.reviewed'], t.slug);
    for (const id of t.sourceIds) assert.ok(ENGINE_SOURCES[id]?.commercialReuse, `${t.slug} source ${id}`);
  }
});

test('every new worked example runs', () => {
  for (const t of NEW) for (const e of exampleResults(t, places)) assert.ok(e.ok, `${t.slug} ${e.title} ${e.errorCode}`);
});

test('hand-checked worked examples (batch 3)', () => {
  assert.equal(ex('team-retreat-budget-calculator')['12 people, 2 nights'], 'Total budget: €13,090.00');
  assert.equal(ex('days-abroad-calculator')['Two trips in 2026'], 'Most in any window: 57 days');
  // 09:30 + 340.5 min = 15:10:30, rounded to the minute like the day length (5 h 41 min).
  assert.equal(ex('sightseeing-day-planner')['Three stops from 09:30'], 'You finish at: 15:11');
  assert.equal(ex('moving-volume-calculator')['A one-bedroom flat'], 'Volume: 9.12 m³');
  assert.equal(ex('inflation-calculator')['1,000 over 10 years at 3%'], 'Result: €1,343.92');
  assert.equal(ex('travel-data-usage-calculator')['10 days of light use'], 'Data to plan for: 7.5 GB');
  assert.equal(ex('pet-crate-size-calculator')['A medium dog'], 'Minimum inside length: 87.5 cm');
  assert.equal(ex('flight-emissions-calculator')['London Heathrow to New York JFK, return, economy'], 'Emissions: 1,209 kg CO2e');
});

test('hand-checked worked examples (batch 4)', () => {
  assert.equal(ex('total-travel-time-calculator')['Two legs via a hub'], 'Total travel time: 16 h 00 min');
  assert.equal(ex('road-trip-planner')['Three legs, 6 hours a day'], 'Driving days: 3 days');
  assert.equal(ex('bike-commute-savings-calculator')['3 days a week instead of 6 a day'], 'Pays for itself in: 16.1 months');
  assert.equal(ex('vat-refund-calculator')['500 at 20% VAT'], 'Estimated refund: €62.50');
  assert.equal(ex('itinerary-overlap-checker')['A stay, a tour and a second stay'], 'Overlaps found: 1');
  assert.equal(ex('airport-information-lookup')['Denver'], 'Elevation: 1,655 m');
});

test('EU261 and UK261: bands, 3 hour threshold, halving on a quick reroute', () => {
  const LHR = places.get('LHR'), JFK = places.get('JFK'), CDG = places.get('CDG'), MAD = places.get('MAD'), BER = places.get('BER');
  assert.equal(p2.flightCompensation({ origin: LHR, destination: JFK, regime: 'uk', problem: 'delay', delayHours: 4.5, rerouteDelayHours: 0, intraEu: false }).values.due, 520);
  assert.equal(p2.flightCompensation({ origin: LHR, destination: JFK, regime: 'eu', problem: 'delay', delayHours: 2.9, rerouteDelayHours: 0, intraEu: false }).values.due, 0);
  assert.equal(p2.flightCompensation({ origin: LHR, destination: CDG, regime: 'eu', problem: 'delay', delayHours: 3, rerouteDelayHours: 0, intraEu: false }).values.due, 250);
  assert.equal(p2.flightCompensation({ origin: MAD, destination: BER, regime: 'eu', problem: 'cancelled', delayHours: 0, rerouteDelayHours: 2.5, intraEu: true }).values.due, 200);
  assert.equal(p2.flightCompensation({ origin: MAD, destination: BER, regime: 'eu', problem: 'cancelled', delayHours: 0, rerouteDelayHours: 3.5, intraEu: true }).values.due, 400);
});

test('passport validity: Schengen 3 months after leaving and issued within 10 years', () => {
  const ok = p2.passportValidity({ rule: 'schengen', issued: '2018-01-10', expiry: '2027-07-20', departure: '2027-04-20', extraMonths: 6 }).values;
  assert.equal(ok.needed, '2027-07-20'); assert.equal(ok.ok, true); assert.equal(ok.marginDays, 0);
  assert.equal(p2.passportValidity({ rule: 'schengen', issued: '2017-04-19', expiry: '2028-01-01', departure: '2027-04-20', extraMonths: 0 }).values.ok, false);
  assert.equal(p2.passportValidity({ rule: 'custom', issued: '2017-04-19', expiry: '2027-10-20', departure: '2027-04-20', extraMonths: 6 }).values.ok, true);
  assert.equal(p2.passportValidity({ rule: 'schengen', issued: '2020-01-01', expiry: '2027-05-30', departure: '2027-02-28', extraMonths: 0 }).values.needed, '2027-05-28');
});

test('duty-free allowances: limits, low tobacco countries, combined shares, under 17', () => {
  const base = { mode: 'air', country: 'DE', age: 30, goodsValue: 430, cigarettes: 200, cigarillos: 0, cigars: 0, tobaccoG: 0, wine: 4, beer: 16, spirits: 1, fortified: 0 };
  assert.equal(p2.dutyFree(base).values.ok, true);
  assert.equal(p2.dutyFree({ ...base, goodsValue: 431 }).values.ok, false);
  assert.equal(p2.dutyFree({ ...base, mode: 'land', goodsValue: 300 }).values.ok, true);
  assert.equal(p2.dutyFree({ ...base, cigarettes: 100, cigars: 25 }).values.ok, true);
  assert.equal(p2.dutyFree({ ...base, spirits: 0.5, fortified: 1.2 }).values.ok, false);
  assert.equal(p2.dutyFree({ ...base, mode: 'land', goodsValue: 0, country: 'PL' }).values.ok, false);
  assert.equal(p2.dutyFree({ ...base, mode: 'air', country: 'PL' }).values.ok, true);
  assert.equal(p2.dutyFree({ ...base, country: 'RO' }).values.ok, false);
  assert.equal(p2.dutyFree({ ...base, age: 16, goodsValue: 0 }).values.ok, false);
  assert.equal(p2.dutyFree({ ...base, age: 14, goodsValue: 176, cigarettes: 0, wine: 0, beer: 0, spirits: 0 }).values.ok, false);
});

test('cash declaration: EU and UK at 10,000 or more, US above 10,000', () => {
  assert.equal(p2.cashDeclaration({ regime: 'eu', amount: 10000, rate: 1 }).values.must, true);
  assert.equal(p2.cashDeclaration({ regime: 'eu', amount: 9999.99, rate: 1 }).values.must, false);
  assert.equal(p2.cashDeclaration({ regime: 'uk', amount: 10000, rate: 1 }).values.must, true);
  assert.equal(p2.cashDeclaration({ regime: 'us', amount: 10000, rate: 1 }).values.must, false);
  assert.equal(p2.cashDeclaration({ regime: 'us', amount: 9300, rate: 1.08 }).values.must, true);
});

test('Montreal Convention baggage deadlines: 7 days, 21 days, 2 years', () => {
  assert.equal(p2.baggageClaim({ problem: 'damaged', received: '2027-03-03' }).values.complaintBy, '2027-03-10');
  const d = p2.baggageClaim({ problem: 'delayed', received: '2027-03-03' }).values;
  assert.equal(d.complaintBy, '2027-03-24'); assert.equal(d.actionBy, '2029-03-03');
  assert.equal(p2.baggageClaim({ problem: 'lost', received: '2028-02-29' }).values.actionBy, '2030-02-28');
});

test('planning engines: overlaps, income split to the cent, road trip days, checklist filter', () => {
  const o = p2.overlapCheck({ bookings: [{ label: 'A', start: '2027-01-01T10:00', end: '2027-01-01T12:00' }, { label: 'B', start: '2027-01-01T12:00', end: '2027-01-01T13:00' }] }).values;
  assert.equal(o.overlaps, 0);
  const s = p2.incomeSplit({ total: 100, people: [{ label: 'A', income: 1 }, { label: 'B', income: 1 }, { label: 'C', income: 1 }] }).values.rows;
  assert.equal(Math.round(s.reduce((a, r) => a + r.amount, 0) * 100), 10000);
  assert.equal(p2.roadTripPlan({ legs: [{ label: 'X', km: 1000 }], speed: 100, maxHours: 5 }).values.days, 2);
  const c = p2.checklist({ answers: { a: true }, sections: [{ title: 'S', items: [['one'], ['two', 'a'], ['three', 'b']] }] }).values;
  assert.deepEqual(c.rows.map((r) => r.item), ['one', 'two']);
});

test('emergency card keeps only what the reader typed, and always a local number', () => {
  const v = p2.emergencyCard({ name: 'A', allergies: undefined }).values;
  assert.deepEqual(v.rows.map((r) => r.label), ['Name', 'Local emergency number']);
});

test('triage: every one of the 358 inventory candidates is accounted for exactly once', () => {
  const owner = new Map();
  const put = (id, where) => { assert.ok(!owner.has(id), `${id} in ${owner.get(id)} and ${where}`); owner.set(id, where); };
  for (const t of ENGINE_TOOLS) put(t.id, t.slug ? 'page' : t.status);
  for (const t of ENGINE_TOOLS) for (const m of t.modes || []) if (!owner.has(m)) owner.set(m, 'mode of ' + t.id);
  for (const r of REUSED_OR_HELD) put(r.id, r.status);
  for (const [id, r] of Object.entries(TRIAGE)) { put(id, r.status); assert.ok(r.reason || r.owner, id); if (r.status === 'BLOCKED') assert.ok(r.unblock, id); }
  for (let i = 1; i <= 358; i++) { const id = 'T' + String(i).padStart(4, '0'); assert.ok(owner.has(id), `${id} not accounted for`); }
});

test('EU261 amended rules apply to EU flights from 23 October 2027', async () => {
  const p2 = await import('../lib/tools-engine/engines/plan2.js');
  const LHR = { lat: 51.47, lon: -0.4543 }, CDG = { lat: 49.0097, lon: 2.5479 }, MAD = { lat: 40.4719, lon: -3.5626 }, BER = { lat: 52.3667, lon: 13.5033 };
  const d = { origin: LHR, destination: CDG, regime: 'eu', problem: 'delay', delayHours: 3, rerouteDelayHours: 0, intraEu: false };
  assert.equal(p2.flightCompensation({ ...d, flightDate: '2027-10-22' }).values.due, 250);
  const after = p2.flightCompensation({ ...d, flightDate: '2027-10-23' });
  assert.equal(after.values.due, 0);
  assert.ok(after.warnings.includes('eu261_amended_2027'));
  assert.equal(p2.flightCompensation({ ...d, delayHours: 3.5, flightDate: '2027-10-23' }).values.due, 250);
  const c = { origin: MAD, destination: BER, regime: 'eu', problem: 'cancelled', delayHours: 0, rerouteDelayHours: 2.5, intraEu: true };
  assert.equal(p2.flightCompensation({ ...c, flightDate: '2027-01-10' }).values.due, 200);
  assert.equal(p2.flightCompensation({ ...c, flightDate: '2028-01-10' }).values.due, 400);
  assert.equal(p2.flightCompensation({ ...d, regime: 'uk', flightDate: '2028-01-10' }).values.due, 220);
});

test('domain review fixes (2026-12-18): Sturgeon reduction, entry date, flight arrival, under 15 limits', () => {
  // EU261 and UK261, band (c): an arrival 3 to under 4 hours late is halved
  // (Sturgeon, para. 63, kept in UK law; the literal Art 7(2)(c) is for a reroute).
  const LHR = places.get('LHR'), JFK = places.get('JFK'), CDG = places.get('CDG'), MAD = places.get('MAD'), BER = places.get('BER'), RUN = places.get('RUN');
  const long = { origin: CDG, destination: JFK, regime: 'eu', problem: 'delay', rerouteDelayHours: 0, intraEu: false, flightDate: '2027-03-01' };
  const half = p2.flightCompensation({ ...long, delayHours: 3.5 });
  assert.equal(half.values.due, 300); assert.equal(half.values.amount, 600); assert.equal(half.values.reduced, true);
  assert.ok(half.warnings.includes('compensation_halved'));
  assert.equal(p2.flightCompensation({ ...long, delayHours: 3 }).values.due, 300);
  assert.equal(p2.flightCompensation({ ...long, delayHours: 4 }).values.due, 600, 'exactly 4 hours: the full amount (less than four hours is halved)');
  assert.equal(p2.flightCompensation({ ...long, delayHours: 3.99 }).values.due, 300, 'just under 4 hours: halved');
  assert.equal(p2.flightCompensation({ ...long, delayHours: 2.9 }).values.due, 0);
  // Exact boundaries the texts word differently: one note per rule set.
  const notes = (x) => p2.flightCompensation(x).warnings.filter((w) => w.startsWith('delay_exact_boundary'));
  assert.deepEqual(notes({ ...long, delayHours: 4 }), ['delay_exact_boundary_eu_4h']);
  assert.deepEqual(notes({ ...long, delayHours: 3.5 }), []);
  assert.deepEqual(notes({ ...long, delayHours: 3 }), [], 'EU: three hours or more is settled');
  assert.deepEqual(notes({ ...long, delayHours: 5 }), [], 'the default delay is clear of any boundary');
  assert.deepEqual(notes({ ...long, origin: LHR, regime: 'uk', delayHours: 3 }), ['delay_exact_boundary_uk_3h']);
  assert.deepEqual(notes({ ...long, origin: LHR, regime: 'uk', delayHours: 4 }), ['delay_exact_boundary_uk_4h']);
  assert.deepEqual(notes({ ...long, delayHours: 4, flightDate: '2027-11-01' }), [], 'amended rules are explicit');
  const uk = { ...long, origin: LHR, regime: 'uk' };
  assert.equal(p2.flightCompensation({ ...uk, delayHours: 3.5 }).values.due, 260);
  assert.equal(p2.flightCompensation({ ...uk, delayHours: 4 }).values.due, 520, 'exactly 4 hours: the full amount, with the disputed note');
  assert.equal(p2.flightCompensation({ ...uk, delayHours: 4.5 }).values.due, 520);
  // Bands (a) and (b) are never halved for a delay, nor intra-EU flights over 3,500 km (band (b)).
  assert.equal(p2.flightCompensation({ ...long, destination: BER, origin: MAD, intraEu: true, delayHours: 3.5 }).values.due, 400);
  assert.equal(p2.flightCompensation({ ...long, destination: RUN, intraEu: true, delayHours: 3.5 }).values.due, 400);
  // From 23 October 2027 (amended Art. 7(2)(b)): more than 3 and no more than 4 hours.
  const amended = { ...long, flightDate: '2027-11-01' };
  assert.equal(p2.flightCompensation({ ...amended, delayHours: 3 }).values.due, 0);
  assert.equal(p2.flightCompensation({ ...amended, delayHours: 3.5 }).values.due, 300);
  assert.equal(p2.flightCompensation({ ...amended, delayHours: 4 }).values.due, 300);
  assert.equal(p2.flightCompensation({ ...amended, delayHours: 4.1 }).values.due, 600);

  // Schengen Handbook, section 3.1(a), worked example: arrival 21.11.2022 for
  // 20 days, passport issued 23.11.2012, valid until 23.03.2023: fulfilled.
  const hb = { rule: 'schengen', issued: '2012-11-23', expiry: '2023-03-23', departure: '2022-12-11', extraMonths: 6 };
  assert.equal(p2.passportValidity({ ...hb, entry: '2022-11-21' }).values.ok, true);
  assert.equal(p2.passportValidity(hb).values.ok, false, 'without an entry date the day you leave is used');
  assert.throws(() => p2.passportValidity({ ...hb, entry: '2022-12-12' }), /end_before_start/);

  // Montreal Convention: action 2 years from the flight's arrival (Art. 35(1)); a delivered bag is not lost.
  const late = p2.baggageClaim({ problem: 'delayed', received: '2027-03-10', arrived: '2027-03-03' }).values;
  assert.equal(late.complaintBy, '2027-03-31'); assert.equal(late.actionBy, '2029-03-03'); assert.equal(late.lostFrom, null);
  assert.equal(p2.baggageClaim({ problem: 'delayed', received: '2027-03-03' }).values.lostFrom, null);
  assert.equal(p2.baggageClaim({ problem: 'lost', received: '2027-03-10', arrived: '2027-03-03' }).values.lostFrom, '2027-03-24');
  assert.throws(() => p2.baggageClaim({ problem: 'damaged', received: '2027-03-01', arrived: '2027-03-03' }), /end_before_start/);

  // Under 15: Germany 175 EUR (EF-VO section 2(1) no. 5 c), Austria and France 150, others the 150 EUR floor.
  const kid = { mode: 'air', age: 14, goodsValue: 160, cigarettes: 0, cigarillos: 0, cigars: 0, tobaccoG: 0, wine: 0, beer: 0, spirits: 0, fortified: 0 };
  assert.equal(p2.dutyFree({ ...kid, country: 'DE' }).values.valueLimit, 175);
  assert.equal(p2.dutyFree({ ...kid, country: 'DE' }).values.ok, true);
  assert.equal(p2.dutyFree({ ...kid, country: 'AT' }).values.ok, false);
  assert.equal(p2.dutyFree({ ...kid, country: 'FR' }).values.valueLimit, 150);
  assert.equal(p2.dutyFree({ ...kid, country: 'IT' }).values.valueLimit, 150);
});

test('country facts: driving side and travel adapter from the Wikidata snapshot', async () => {
  const c = await import('../lib/tools-engine/engines/country.js');
  const { COUNTRIES } = await import('../lib/tools-engine/data/countries.js');
  assert.ok(Object.keys(COUNTRIES).length > 240);
  for (const [iso, [, side]] of Object.entries(COUNTRIES)) assert.ok(side === 'L' || side === 'R', iso);
  const s = c.drivingSide({ home: 'GB', destination: 'FR' }).values;
  assert.equal(s.destSide, 'Right'); assert.equal(s.homeSide, 'Left'); assert.equal(s.changes, true);
  assert.equal(c.drivingSide({ home: 'JP', destination: 'AU' }).values.changes, false);
  assert.equal(c.drivingSide({ home: 'US', destination: 'AR' }).values.destSide, 'Right');
  const a = c.travelAdapter({ home: 'US', destination: 'GB' });
  assert.equal(a.values.verdict, 'You need an adapter');
  assert.ok(a.warnings.includes('voltage_differs'));
  const b = c.travelAdapter({ home: 'DE', destination: 'IT' }).values;
  assert.equal(b.verdict, 'No adapter needed');
  assert.equal(b.voltage, 'Similar');
  assert.equal(c.travelAdapter({ home: 'US', destination: 'JP' }).values.verdict, 'No adapter needed');
  // A home country without plug data (Åland) still names the sockets abroad as plug types.
  const n = c.travelAdapter({ home: 'AX', destination: 'GB' });
  assert.equal(n.values.verdict, 'No plug data for this country');
  assert.ok(n.warnings.includes('country_no_data'));
  assert.equal(n.values.plugsDest, c.travelAdapter({ home: 'US', destination: 'GB' }).values.plugsDest);
  assert.match(n.values.plugsDest, /^Type G/);
});

test('country data review: Poland corrected to 230 V from IEC 60038, 12 countries left to check', async () => {
  const { COUNTRIES, DATA_REVIEW } = await import('../lib/tools-engine/data/countries.js');
  assert.deepEqual(COUNTRIES.PL[3], [230]);
  assert.equal(DATA_REVIEW.includes('PL'), false);
  assert.equal(DATA_REVIEW.length, 12);
});

test('itinerary overlap: a long booking covering shorter ones leaves no gap between them', async () => {
  const { overlapCheck } = await import('../lib/tools-engine/engines/plan2.js');
  const at = (h) => `2027-01-01T${String(h).padStart(2, '0')}:00`;
  const rows = overlapCheck({ bookings: [{ label: 'A', start: at(10), end: at(20) }, { label: 'B', start: at(11), end: at(12) }, { label: 'C', start: at(15), end: at(16) }, { label: 'D', start: at(21), end: at(22) }] }).values.rows;
  assert.deepEqual(rows.filter((r) => r.kind === 'Gap'), [{ pair: 'A to D', kind: 'Gap', minutes: 60 }]);
});
