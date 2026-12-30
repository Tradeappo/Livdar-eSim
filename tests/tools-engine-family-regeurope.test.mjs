// Family regeurope: every worked case of the domain review packs (read on
// 19 December 2026) and every worked answer on the pages, reproduced by the
// engines. Cases that rest on a value the official page did not confirm are
// run with that value as the reader's input, as the page does.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  reCommuterAllowance, reCompanyCar, reParentalBenefit, reElterngeldPct, reStatutoryPension, reSurvivorPension, reTradeTax,
  reTrainDelay, reDepositReturn, reStartedMonths, reAddMonths, reIdp, rePetTravel, IDP_CODES,
} from '../lib/tools-engine/families/regeurope/engines.js';
import { IDP_ROWS, IDP_SNAPSHOT } from '../lib/tools-engine/families/regeurope/idp-data.js';
import { TOOLS, ART } from '../lib/tools-engine/families/regeurope/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { ENGINE_TOOLS } from '../lib/tools-engine/tools.js';
import { schemaField } from '../lib/tools-engine/core.js';

const cur = () => schemaField('currency', 'select', { label: 'Currency', default: 'USD', options: [{ value: 'USD', label: 'USD' }, { value: 'EUR', label: 'EUR' }] });
const tool = (slug) => TOOLS(cur).find((t) => t.slug === slug);
const runEx = (slug, id) => {
  const t = tool(slug);
  const d = resolveDefaults(t, { today: '2026-12-19' });
  const ex = id ? t.examples.find((e) => e.id === id).input : {};
  const r = runTool(t, { ...d, ...ex });
  assert.equal(r.ok, true, `${slug} ${id}: ${r.errorCode} ${r.field}`);
  return r.values;
};
const SLUGS = ['commuter-allowance-calculator', 'company-car-tax-calculator', 'parental-benefit-calculator', 'statutory-pension-calculator', 'survivor-pension-calculator', 'trade-tax-calculator', 'train-delay-compensation-calculator', 'deposit-return-deadline-calculator', 'international-driving-permit-checker', 'pet-travel-document-checklist'];

test('regeurope: 10 tools, ids RE001 to RE010, batch 21, HOLD, regulated, dated sources, art for each', () => {
  const tools = TOOLS(cur);
  assert.deepEqual(tools.map((t) => t.slug), SLUGS);
  assert.deepEqual(tools.map((t) => t.id), Array.from({ length: 10 }, (_, i) => `RE${String(i + 1).padStart(3, '0')}`));
  for (const t of tools) {
    assert.equal(t.status, 'HOLD'); assert.equal(t.batch, 21); assert.equal(t.riskClass, 'regulated');
    // TOOLS() is the family's raw definition: a domain review is recorded in domain-reviews.js, never inline.
    assert.notEqual(t.domainReview, true, `${t.slug}: a domain review is recorded in domain-reviews.js, not in the family`);
    assert.ok(ART[t.slug]?.length === 2, t.slug);
    assert.ok(t.title.endsWith(' | LIVDAR') && t.title.length <= 70, `${t.slug} title`);
    assert.ok(t.description.length >= 70 && t.description.length <= 170, `${t.slug} description`);
    assert.ok(t.method.length >= 2 && t.method.length <= 4, `${t.slug} method`);
    assert.ok(t.limits.length >= 1 && t.limits.length <= 3, `${t.slug} limits`);
    assert.ok(t.examples.length >= 2 && t.examples.length <= 3, `${t.slug} examples`);
    assert.ok(t.sources.length >= 1 && t.sources.every((s) => /^https:\/\//.test(s.url)), `${t.slug} sources`);
    assert.ok(t.sources.some((s) => /read on 19 December 2026/.test(s.name)), `${t.slug}: a source carries its access date`);
    assert.ok(/19 December 2026/.test(t.intro + t.method.join(' ')), `${t.slug}: the page states the date the rule was read`);
    const money = [t.output.headline, ...t.output.stats].some((o) => /^money/.test(o.format || ''));
    assert.equal(!!t.simulation, money, `${t.slug}: money tools are simulations`);
    if (money) assert.ok(t.inputs.some((i) => i.name === 'currency'), t.slug);
  }
});

test('regeurope: German money tools are bound to EUR, the EU and multi country tools keep every currency', () => {
  const de = SLUGS.slice(0, 6);
  for (const slug of de) {
    const t = ENGINE_TOOLS.find((x) => x.slug === slug);
    assert.equal(t.productCurrency, 'EUR', slug);
    const c = t.inputs.find((x) => x.name === 'currency');
    assert.equal(c.fixed, true, slug); assert.deepEqual(c.options.map((o) => o.value), ['EUR'], slug);
  }
  for (const slug of ['train-delay-compensation-calculator', 'deposit-return-deadline-calculator']) assert.equal(ENGINE_TOOLS.find((x) => x.slug === slug).productCurrency, undefined, slug);
  // Every new page links to another tool of the family, and receives a link from one.
  const tools = TOOLS(cur);
  for (const t of tools) {
    assert.ok(t.related.some((s) => SLUGS.includes(s)), `${t.slug} links to the family`);
    assert.ok(tools.some((o) => o.related.includes(t.slug)), `${t.slug} is linked from the family`);
  }
});

// ---- 1. Commuting allowance (§ 9 EStG) --------------------------------------------------------------
test('commuter allowance: pack cases 1 to 6 (0.38 EUR per full km, 4,500 cap except by car)', () => {
  const run = (o) => reCommuterAllowance({ distanceKm: 20, days: 220, mode: 'car', lumpSum: 1230, otherCosts: 0, ...o }).values;
  assert.equal(run({}).allowance, 1672);
  assert.equal(run({ distanceKm: 10.9 }).allowance, 836);
  assert.equal(run({ distanceKm: 10.9 }).fullKm, 10);
  assert.equal(run({ distanceKm: 60 }).allowance, 5016);
  const train = run({ distanceKm: 60, mode: 'other' });
  assert.equal(train.allowance, 4500); assert.equal(train.uncapped, 5016); assert.equal(train.rule, 'capped');
  assert.equal(run({ distanceKm: 30, days: 0 }).allowance, 0);
  const flight = run({ mode: 'flight' });
  assert.equal(flight.allowance, 0); assert.equal(flight.rule, 'flight');
  assert.equal(run({ mode: 'shuttle' }).allowance, 0);
  // The lump sum is the reader's input: only the part above it lowers taxable income.
  assert.equal(run({}).aboveLumpSum, 442);
  assert.equal(run({ lumpSum: 2000 }).aboveLumpSum, 0);
  assert.equal(runEx('commuter-allowance-calculator', 'train').allowance, 4500);
  assert.equal(runEx('commuter-allowance-calculator', 'partial').allowance, 836);
  const t = tool('commuter-allowance-calculator');
  assert.match(t.answer, /1,672 EUR/); assert.match(t.answer, /4,500 EUR, not 5,016/);
  assert.match(t.inputs.find((i) => i.name === 'lumpSum').hint, /check the current value/);
});

// ---- 2. Company car (§ 6 (1) Nr. 4 EStG) --------------------------------------------------------------
test('company car: pack cases 1 to 7 (1% rule, quarter and half bases by date, commuting add-on as input)', () => {
  const run = (o) => reCompanyCar({ listPrice: 40000, drive: 'combustion', provided: '2026-03-01', co2: 0, rangeKm: 0, emog: false, commuteKm: 0, commuteRatePct: 0.03, ...o }).values;
  assert.equal(run({}).monthly, 400);
  const commute = run({ commuteKm: 20 });
  assert.equal(commute.monthly, 640); assert.equal(commute.commute, 240);
  assert.equal(run({ listPrice: 60000, drive: 'ev' }).monthly, 150);
  assert.equal(run({ listPrice: 60000, drive: 'ev' }).rule, 'nr3');
  assert.equal(run({ listPrice: 110000, drive: 'ev' }).monthly, 550);
  assert.equal(run({ listPrice: 50000, drive: 'phev', co2: 30, rangeKm: 85 }).monthly, 250);
  // 70 km of range from 2025 is not enough (80 km needed), a common error.
  const p70 = run({ listPrice: 50000, drive: 'phev', co2: 60, rangeKm: 70 });
  assert.equal(p70.monthly, 500); assert.equal(p70.rule, 'nr5No');
  const p70old = run({ listPrice: 50000, drive: 'phev', co2: 60, rangeKm: 70, provided: '2023-05-01' });
  assert.equal(p70old.monthly, 250); assert.equal(p70old.rule, 'nr4');
  // Date edges of Nr. 2, 4 and 5.
  assert.equal(run({ listPrice: 50000, drive: 'phev', co2: 60, rangeKm: 40, provided: '2021-12-31', emog: true }).rule, 'nr2');
  assert.equal(run({ listPrice: 50000, drive: 'phev', co2: 60, rangeKm: 40, provided: '2021-12-31' }).rule, 'nr2No');
  assert.equal(run({ listPrice: 50000, drive: 'phev', co2: 60, rangeKm: 60, provided: '2024-12-31' }).rule, 'nr4');
  assert.equal(run({ listPrice: 50000, drive: 'phev', co2: 60, rangeKm: 60, provided: '2025-01-01' }).rule, 'nr5No');
  assert.equal(run({ drive: 'ev', provided: '2018-06-01' }).rule, 'nr1');
  assert.equal(run({ drive: 'ev', provided: '2031-01-01' }).monthly, 400);
  assert.equal(runEx('company-car-tax-calculator', 'ev').monthly, 150);
  assert.equal(runEx('company-car-tax-calculator', 'phev').monthly, 250);
  const t = tool('company-car-tax-calculator');
  for (const s of ['400 EUR', '150 EUR', '250 EUR', '640 EUR']) assert.ok(t.answer.includes(s), s);
  assert.match(t.inputs.find((i) => i.name === 'commuteRatePct').hint, /check the current value/);
});

// ---- 3. Basiselterngeld (§ 2 BEEG) -------------------------------------------------------------------------
test('parental benefit: pack cases 1 to 7 (67%, 65% to 100%, 300 to 1,800)', () => {
  const run = (netto, steps = 'full') => reParentalBenefit({ netto, steps }).values;
  assert.deepEqual([run(2000).pct, run(2000).monthly], [65, 1300]);
  assert.deepEqual([run(3000).raw, run(3000).monthly, run(3000).limit], [1950, 1800, 'max']);
  assert.deepEqual([run(1220).pct, run(1220).monthly], [66, 805.2]);
  assert.deepEqual([run(1100).pct, run(1100).monthly], [67, 737]);
  assert.deepEqual([run(800).pct, run(800).monthly], [77, 616]);
  assert.deepEqual([run(100).pct, run(100).raw, run(100).monthly, run(100).limit], [100, 100, 300, 'min']);
  assert.equal(run(0).monthly, 300);
  // The step rounding was not confirmed: the reader chooses full or started 2 EUR steps.
  assert.equal(reElterngeldPct(1221, 'full'), 66); assert.equal(reElterngeldPct(1221, 'started'), 65.9);
  assert.equal(reElterngeldPct(999, 'full'), 67); assert.equal(reElterngeldPct(999, 'started'), 67.1);
  assert.equal(runEx('parental-benefit-calculator', 'cap').monthly, 1800);
  const t = tool('parental-benefit-calculator');
  for (const s of ['1,300 EUR', '805.20 EUR', '616 EUR']) assert.ok(t.answer.includes(s), s);
  assert.ok(t.limits.some((l) => /§ 1 \(8\) BEEG/.test(l)), 'the income limit is named as unconfirmed');
});

// ---- 4. Statutory pension (DRV) -------------------------------------------------------------------------------
test('statutory pension: pack cases 1 to 6 (points x 42.52 or 40.79, access factor as input)', () => {
  const run = (o) => reStatutoryPension({ points: 45, period: 'from2026', timing: 'regular', months: 0, earlyPct: 0.3, latePct: 0.5, ...o }).values;
  assert.equal(run({}).monthly, 1913.4);
  assert.equal(run({ points: 30 }).monthly, 1275.6);
  assert.equal(run({ period: 'to2026' }).monthly, 1835.55);
  // DRV example: a pension of 1,000 EUR becomes 1,042.40 EUR on 1 July 2026 (+4.24%).
  const raise = run({}).raisePct;
  assert.equal(raise, 4.24);
  assert.equal(Math.round(1000 * (1 + raise / 100) * 100) / 100, 1042.4);
  const early = run({ timing: 'early', months: 24 });
  assert.deepEqual([early.factor, early.monthly], [0.928, 1775.64]);
  const late = run({ timing: 'late', months: 12 });
  assert.deepEqual([late.factor, late.monthly], [1.06, 2028.2]);
  assert.equal(runEx('statutory-pension-calculator', 'early').monthly, 1775.64);
  const t = tool('statutory-pension-calculator');
  for (const s of ['1,913.40 EUR', '1,275.60 EUR', '1,775.64 EUR']) assert.ok(t.answer.includes(s), s);
});

// ---- 5. Survivor pension (DRV allowance from 1 July 2026) ----------------------------------------------------------
test('survivor pension: pack cases 1 to 5 and statutory case 7 (allowance 1,122.53 + 238.11 per child, 40% offset)', () => {
  const run = (o) => reSurvivorPension({ basis: 'points', points: 45, pension: 0, sharePct: 55, income: 2000, children: 0, ...o }).values;
  // Statutory pack case 7: large widow pension from 45 points before the offset.
  assert.equal(run({}).gross, 1052.37);
  assert.equal(run({ income: 1000 }).offset, 0);
  assert.equal(run({ income: 1000 }).state, 'noOffset');
  const base = run({});
  assert.deepEqual([base.above, base.offset, base.paid], [877.47, 350.99, 701.38]);
  const child = run({ children: 1 });
  assert.deepEqual([child.allowance, child.offset, child.paid], [1360.64, 255.74, 796.63]);
  assert.equal(run({ income: 1122.53 }).offset, 0);
  const zero = run({ income: 6000 });
  assert.deepEqual([zero.paid, zero.state], [0, 'zero']);
  assert.equal(run({ basis: 'pension', pension: 1913.4 }).paid, 701.38);
  assert.equal(runEx('survivor-pension-calculator', 'child').paid, 796.63);
  const t = tool('survivor-pension-calculator');
  for (const s of ['1,052.37 EUR', '350.99 EUR', '701.38 EUR', '796.63 EUR']) assert.ok(t.answer.includes(s), s);
  // Pack case 6 (three months after death without an offset) is not verified: named in the limits.
  assert.ok(t.limits.some((l) => /first three months/.test(l)));
});

// ---- 6. Trade tax (§ 11 GewStG, § 35 EStG) ---------------------------------------------------------------------------
test('trade tax: pack cases 1 to 6 (rounding, allowance, 3.5%, Hebesatz, § 35 credit)', () => {
  const run = (o) => reTradeTax({ profit: 60000, form: 'natural', hebesatz: 400, ...o }).values;
  const c1 = run({});
  assert.deepEqual([c1.mess, c1.tax, c1.credit, c1.net], [1242.5, 4970, 4970, 0]);
  const c2 = run({ hebesatz: 500 });
  assert.deepEqual([c2.tax, c2.credit, c2.net, c2.creditState], [6212.5, 4970, 1242.5, 'partial']);
  const c3 = run({ form: 'corp' });
  assert.deepEqual([c3.mess, c3.tax, c3.credit], [2100, 8400, 0]);
  const c4 = run({ profit: 60099 });
  assert.deepEqual([c4.rounded, c4.mess, c4.tax, c4.credit], [60000, 1242.5, 4970, 4970]);
  const c5 = run({ profit: 20000 });
  assert.deepEqual([c5.allowance, c5.tax], [20000, 0]);
  assert.equal(run({ form: 'entity' }).allowance, 5000);
  // Case 6: the minimum Hebesatz was not verified, so no warning is invented; the limits name it.
  assert.equal(run({ hebesatz: 150 }).tax, 1863.75);
  const t = tool('trade-tax-calculator');
  assert.ok(t.limits.some((l) => /§ 16 GewStG/.test(l)));
  for (const s of ['1,242.50 EUR', '4,970 EUR', '8,400 EUR']) assert.ok(t.answer.includes(s), s);
  assert.equal(runEx('trade-tax-calculator', 'gmbh').tax, 8400);
});

// ---- 7. EU rail delay compensation (Your Europe) -----------------------------------------------------------------------
test('train delay: pack cases 1 to 8 (25% from 60 minutes, 50% from 120, exclusions)', () => {
  const run = (o) => reTrainDelay({ price: 80, delay: 75, cause: 'operator', informed: false, refund: false, ...o }).values;
  assert.equal(run({}).amount, 20);
  assert.equal(run({ delay: 130 }).amount, 40);
  assert.equal(run({ delay: 59 }).amount, 0);
  assert.equal(run({ delay: 120 }).pct, 50);
  assert.equal(run({ delay: 119 }).pct, 25);
  assert.equal(run({ informed: true }).amount, 0);
  const strike = run({ price: 60, delay: 180, cause: 'strike' });
  assert.deepEqual([strike.amount, strike.reason], [30, 'strike50']);
  const storm = run({ delay: 180, cause: 'extraordinary' });
  assert.deepEqual([storm.amount, storm.reason, storm.refundRight], [0, 'extraordinary', 'refundYes']);
  assert.equal(run({ refund: true }).amount, 0);
  // Case 8: 3 EUR. Domain review 2026-12-20: Article 19(8) lets an operator set a minimum of
  // up to 4 EUR per ticket; the tool shows the amount and the limits name that minimum.
  assert.equal(run({ price: 12, delay: 70 }).amount, 3);
  const t = tool('train-delay-compensation-calculator');
  assert.ok(t.limits.some((l) => /up to 4 EUR per ticket/.test(l) && /Article 19\(8\)/.test(l)));
  assert.ok(t.limits.some((l) => /half the price/.test(l)));
  assert.ok(t.sources.some((s) => /2021\/782/.test(s.name) && /read on 20 December 2026/.test(s.name)));
  assert.ok(t.related.includes('flight-delay-compensation-calculator'));
  // The answer follows no currency (the reader picks one), like the FAQ.
  for (const s of ['A ticket of 80 that arrives 75 minutes late gives 20;', '130 minutes late, 40;']) assert.ok(t.answer.includes(s), s);
  assert.ok(!/\bEUR\b/.test(t.answer));
  // Article 19(10): the exemption option names extreme weather and unavoidable third parties, and the method
  // says that strikes, the infrastructure manager and other rail companies on the same lines do not count.
  assert.ok(t.inputs.find((i) => i.name === 'cause').options.some((o) => o.value === 'extraordinary' && /Extreme weather/.test(o.label) && /could not avoid/.test(o.label)));
  assert.ok(t.method.some((m) => /Article 19\(10\)/.test(m) && /recital 37/.test(m) && /infrastructure or station manager/.test(m)));
  assert.ok(!/severe weather/i.test(JSON.stringify(t)));
  assert.equal(runEx('train-delay-compensation-calculator', 'strike').amount, 30);
});

// ---- 8. Rental deposit deadlines ---------------------------------------------------------------------------------------------
test('deposit return: pack cases 1 to 8 (France 1 or 2 months and 10% per started month, Spain interest, England and Wales 10 days)', () => {
  const fr = (o) => reDepositReturn({ country: 'fr', furnished: 'empty', keys: '2027-01-15', match: true, rent: 800, due: 800, address: true, ...o }).values;
  assert.equal(fr({}).deadline, '2027-02-15');
  assert.equal(fr({ match: false }).deadline, '2027-03-15');
  const late = fr({ rent: 120, due: 90, paid: '2027-07-10' });
  assert.deepEqual([late.months, late.penalty, late.total], [5, 60, 150]);
  const oneDay = fr({ paid: '2027-02-16' });
  assert.deepEqual([oneDay.months, oneDay.penalty], [1, 80]);
  assert.equal(fr({ paid: '2027-02-15' }).penalty, 0);
  assert.equal(fr({ paid: '2027-02-16', address: false }).penalty, 0);
  assert.equal(fr({ furnished: 'furnished', rent: 700 }).cap, 1400);
  const es = reDepositReturn({ country: 'es', keys: '2027-03-01', rent: 900, due: 900 }).values;
  assert.deepEqual([es.cap, es.deadline, es.extraCap], [900, '2027-04-01', 1800]);
  // Domain review 2026-12-20 (LAU art. 36(5)): two months up to 5 (7) year leases, one month in temporary leases.
  assert.ok(tool('deposit-return-deadline-calculator').method.some((m) => /one month in temporary leases/.test(m)));
  assert.equal(reDepositReturn({ country: 'ew', agreed: '2027-05-03', due: 1200 }).values.deadline, '2027-05-13');
  // Case 8: Germany only as a note (§ 551 BGB not read): no German option, the limits say so.
  const t = tool('deposit-return-deadline-calculator');
  assert.deepEqual(t.inputs.find((i) => i.name === 'country').options.map((o) => o.value), ['fr', 'es', 'ew']);
  assert.ok(t.limits.some((l) => /Germany is not covered yet: § 551 BGB/.test(l)));
  assert.equal(reAddMonths('2027-01-31', 1), '2027-02-28');
  assert.equal(reStartedMonths('2027-02-15', '2027-03-15'), 1);
  assert.equal(reStartedMonths('2027-02-15', '2027-03-16'), 2);
  assert.equal(runEx('deposit-return-deadline-calculator', 'frLate').total, 150);
  assert.equal(runEx('deposit-return-deadline-calculator', 'ew').deadline, '2027-05-13');
  for (const s of ['15 February or 15 March', 'returned 5 months late becomes 150.']) assert.ok(t.answer.includes(s), s);
  assert.ok(!/\bEUR\b/.test(t.answer), 'the answer follows no currency, like the FAQ');
});

// ---- 9. International driving permit (GOV.UK table) ----------------------------------------------------------------------------
test('international driving permit: the 144 row GOV.UK snapshot and pack cases 1 to 8', () => {
  assert.equal(IDP_ROWS.length, 144); assert.equal(IDP_SNAPSHOT.rows, 144);
  assert.equal(new Set(IDP_CODES).size, 144);
  assert.ok(IDP_ROWS.every((r) => ['1926', '1949', '1968'].includes(r[2])));
  assert.equal(IDP_ROWS.filter((r) => r[4].includes('europe')).length, 31, 'EU 27 plus Switzerland, Norway, Iceland and Liechtenstein');
  const run = (o) => reIdp({ country: 'france', licence: 'gbni', stay: 14, hire: false, ...o }).values;
  assert.deepEqual([run({}).verdict, run({}).type], ['notNeeded', 't1968']);
  assert.deepEqual([run({ country: 'spain' }).verdict, run({ country: 'spain' }).type], ['notNeeded', 't1949']);
  assert.equal(run({ country: 'germany', stay: 120 }).verdict, 'notNeeded');
  assert.equal(run({ country: 'germany', stay: 200 }).verdict, 'needed');
  const iom = run({ country: 'germany', licence: 'iom' });
  assert.deepEqual([iom.verdict, iom.type], ['needed', 't1968']);
  assert.match(iom.note, /Isle of Man, you will need to get an IDP/);
  assert.deepEqual([run({ country: 'japan' }).verdict, run({ country: 'japan' }).type, run({ country: 'japan' }).validity], ['needed', 't1949', 'v12m']);
  assert.deepEqual([run({ country: 'united-states' }).verdict, run({ country: 'united-states' }).type], ['check', 't1949']);
  assert.deepEqual([run({ country: 'the-bahamas', stay: 120 }).verdict, run({ country: 'the-bahamas', stay: 120 }).type], ['needed', 't1968']);
  assert.equal(run({ country: 'the-bahamas', stay: 90 }).verdict, 'notNeeded');
  assert.equal(run({ country: 'other' }).verdict, 'notListed');
  assert.equal(run({ country: 'cyprus', stay: 31 }).verdict, 'needed');
  assert.equal(run({ country: 'botswana', hire: true }).verdict, 'needed');
  assert.equal(run({ country: 'botswana' }).verdict, 'notNeeded');
  assert.equal(run({ licence: 'paper' }).verdict, 'paper');
  assert.equal(run({ licence: 'crown' }).verdict, 'crown');
  assert.equal(runEx('international-driving-permit-checker', 'bahamas').verdict, 'needed');
  const t = tool('international-driving-permit-checker');
  assert.equal(t.inputs.find((i) => i.name === 'country').options.length, 145);
  assert.ok(!t.simulation);
});

// ---- 10. Pet travel into Great Britain (GOV.UK) --------------------------------------------------------------------------------------
test('pet travel: pack cases 1 to 7 (chip first, 21 full days, blood test and 3 months, tapeworm 24 to 120 hours)', () => {
  const base = { species: 'dog', from: 'eu', pets: 1, show: false, chip: '2027-03-01', vacc: '2027-03-01', blood: '2027-04-01', arrival: '2027-03-23', arrivalTime: '12:00' };
  const run = (o) => rePetTravel({ ...base, ...o }).values;
  const c1 = run({});
  assert.deepEqual([c1.earliest, c1.status, c1.document, c1.tape], ['2027-03-23', 'ok', 'doc_eu', 'tapeNeeded']);
  assert.equal(c1.window, '2027-03-18 12:00 to 2027-03-22 12:00');
  assert.equal(run({ arrival: '2027-03-22' }).status, 'tooEarly');
  assert.equal(run({ from: 'euFim' }).tape, 'tapeNo');
  const c3 = run({ species: 'cat', from: 'ni' });
  assert.deepEqual([c3.status, c3.document], ['noDocs', 'doc_ni']);
  const c4 = run({ from: 'unlisted', arrival: '2027-07-01' });
  assert.deepEqual([c4.earliest, c4.blood, c4.status], ['2027-07-01', 'bloodOk', 'ok']);
  assert.equal(run({ from: 'unlisted', blood: '2027-03-31', arrival: '2027-07-01' }).blood, 'bloodOk');
  assert.equal(run({ from: 'unlisted', blood: '2027-03-30', arrival: '2027-07-01' }).status, 'bloodRetake');
  const c5 = run({ chip: '2027-03-02' });
  assert.deepEqual([c5.chip, c5.status, c5.earliest], ['chipAfter', 'revaccinate', null]);
  assert.equal(run({ pets: 6 }).pets, 'balai');
  assert.equal(run({ pets: 6, show: true }).pets, 'petsOk');
  const c7 = run({ vacc: '2027-05-01', chip: '2027-05-01', arrival: '2027-06-10', arrivalTime: '10:00', tapeworm: '2027-06-04T10:00' });
  assert.deepEqual([c7.hours, c7.tape], [144, 'tapeEarly']);
  assert.equal(run({ arrivalTime: '10:00', tapeworm: '2027-03-22T10:00' }).tape, 'tapeOk');
  assert.equal(run({ arrivalTime: '10:00', tapeworm: '2027-03-22T10:01' }).tape, 'tapeLate');
  assert.equal(run({ arrivalTime: '10:00', tapeworm: '2027-03-18T10:00' }).tape, 'tapeOk');
  assert.equal(runEx('pet-travel-document-checklist', 'eu').tape, 'tapeOk');
  assert.equal(runEx('pet-travel-document-checklist', 'unlisted').earliest, '2027-07-01');
  // GOV.UK (read on 21 December 2026): the wait depends on the vaccine, at least 21 full days; 30 day vaccine on 1 October: travel from 1 November.
  assert.equal(run({ vacc: '2027-10-01', chip: '2027-10-01', arrival: '2027-11-01', vaccineDays: 30 }).earliest, '2027-11-01');
  assert.equal(run({ vacc: '2027-10-01', chip: '2027-10-01', arrival: '2027-10-31', vaccineDays: 30 }).status, 'tooEarly');
  assert.throws(() => run({ vaccineDays: 20 }), /below_min/);
  assert.equal(runEx('pet-travel-document-checklist', 'vaccine30').earliest, '2027-11-01');
  const t = tool('pet-travel-document-checklist');
  assert.match(t.answer, /at least 21 full days/);
  assert.ok(t.limits.some((l) => /minimum/.test(l)));
  assert.match(t.answer, /23 March/);
  assert.ok(!t.simulation);
});
