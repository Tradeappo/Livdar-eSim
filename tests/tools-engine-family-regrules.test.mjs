// Family regrules: every worked case of the domain review packs (read on
// 19 December 2026) and every worked answer on the pages, reproduced by the
// engines. Cases that rest on a value the official page did not confirm are
// run with that value as the reader's input, as the page does; cases whose
// rule was not read at all (the German and Polish modules) are checked to
// stay out of the result. The split among children or parents (§§ 1924 and
// 1925 BGB) was read on 27 December 2026 and is computed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ruCapitalGains, ruCarTax, ruVedFirstYear, ruMaternity, ruEwcStart, ruNotice, ruNoticeWeeks, ruSickPay, ruSspGap, ruEta,
  ruInheritance, ruBikeLeasing, ruPlusvalia, ruPlusvaliaCoef, ruFullMonths, ruYmd, PLUSVALIA_MAX_COEF,
} from '../lib/tools-engine/families/regrules/engines.js';
import { TOOLS, ART } from '../lib/tools-engine/families/regrules/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { ENGINE_TOOLS } from '../lib/tools-engine/tools.js';
import { schemaField } from '../lib/tools-engine/core.js';

const cur = () => schemaField('currency', 'select', { label: 'Currency', default: 'USD', options: [{ value: 'USD', label: 'USD' }, { value: 'EUR', label: 'EUR' }, { value: 'GBP', label: 'GBP' }] });
const tool = (slug) => TOOLS(cur).find((t) => t.slug === slug);
const runEx = (slug, id) => {
  const t = tool(slug);
  const d = resolveDefaults(t, { today: '2026-12-19' });
  const ex = id ? t.examples.find((e) => e.id === id).input : {};
  const r = runTool(t, { ...d, ...ex });
  assert.equal(r.ok, true, `${slug} ${id}: ${r.errorCode} ${r.field}`);
  return r.values;
};
const SLUGS = ['capital-gains-tax-calculator', 'car-tax-calculator', 'maternity-leave-calculator', 'notice-period-calculator', 'sick-pay-calculator', 'etias-eta-checker', 'inheritance-share-calculator', 'bike-leasing-calculator', 'plusvalia-municipal-calculator'];
const UK_MONEY = ['capital-gains-tax-calculator', 'car-tax-calculator', 'maternity-leave-calculator', 'sick-pay-calculator', 'etias-eta-checker'];
const EU_MONEY = ['bike-leasing-calculator', 'plusvalia-municipal-calculator'];

test('regrules: 9 tools, ids RU001 to RU009, batch 28, HOLD, regulated, dated sources, art for each', () => {
  const tools = TOOLS(cur);
  assert.deepEqual(tools.map((t) => t.slug), SLUGS);
  assert.deepEqual(tools.map((t) => t.id), Array.from({ length: 9 }, (_, i) => `RU${String(i + 1).padStart(3, '0')}`));
  for (const t of tools) {
    assert.equal(t.status, 'HOLD'); assert.equal(t.batch, 28); assert.equal(t.riskClass, 'regulated');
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
    assert.ok(/(19|21) December 2026/.test(t.intro + t.method.join(' ')), `${t.slug}: the page states the date the rule was read`);
    const money = [t.output.headline, ...t.output.stats].some((o) => /^money/.test(o.format || ''));
    assert.equal(!!t.simulation, money, `${t.slug}: money tools are simulations`);
    if (money) assert.ok(t.inputs.some((i) => i.name === 'currency'), t.slug);
    assert.ok(![t.output.headline, ...t.output.stats].some((o) => o.format === 'text'), `${t.slug}: localized formats only`);
  }
});

test('regrules: UK money tools are bound to GBP, German and Spanish ones to EUR; every page links into the family', () => {
  for (const [list, code] of [[UK_MONEY, 'GBP'], [EU_MONEY, 'EUR']]) {
    for (const slug of list) {
      const t = ENGINE_TOOLS.find((x) => x.slug === slug);
      assert.equal(t.productCurrency, code, slug);
      const c = t.inputs.find((x) => x.name === 'currency');
      assert.equal(c.fixed, true, slug); assert.deepEqual(c.options.map((o) => o.value), [code], slug);
    }
  }
  for (const slug of ['notice-period-calculator', 'inheritance-share-calculator']) assert.equal(ENGINE_TOOLS.find((x) => x.slug === slug).productCurrency, undefined, slug);
  const tools = TOOLS(cur);
  for (const t of tools) {
    assert.ok(t.related.some((s) => SLUGS.includes(s)), `${t.slug} links to the family`);
    assert.ok(tools.some((o) => o.related.includes(t.slug)), `${t.slug} is linked from the family`);
  }
});

// ---- 1. UK Capital Gains Tax 2026/27 ---------------------------------------------------------------------
test('capital gains tax: pack cases 1 to 7 (HMRC examples, 3,000 allowance, 18% and 24%, losses)', () => {
  const run = (o) => ruCapitalGains({ taxableIncome: 20000, gains: 12600, lossesYear: 0, lossesBf: 0, kind: 'standard', ...o }).values;
  assert.equal(run({}).tax, 1728);
  const hmrc = run({ gains: 52600 });
  assert.deepEqual([hmrc.tax, hmrc.atLower, hmrc.atHigher, hmrc.taxLower, hmrc.taxHigher], [10842, 17700, 31900, 3186, 7656]);
  assert.equal(run({ taxableIncome: 50000, gains: 13000 }).tax, 2400);
  assert.equal(run({ gains: 2500 }).tax, 0);
  const c5 = run({ taxableIncome: 30000, gains: 20000 });
  assert.deepEqual([c5.taxable, c5.atLower, c5.atHigher, c5.tax], [17000, 7700, 9300, 3618]);
  assert.equal(run({ taxableIncome: 60000, gains: 50000, kind: 'badr' }).tax, 8460);
  assert.equal(run({ taxableIncome: 0, gains: 50000, kind: 'badr' }).tax, 8460, 'BADR is 18% whatever the band');
  const c7 = run({ gains: 10000, lossesYear: 4000 });
  assert.deepEqual([c7.taxable, c7.allowanceUsed], [3000, 3000]);
  // Losses brought forward only bring the gain down to the allowance.
  const bf = run({ gains: 10000, lossesBf: 20000 });
  assert.deepEqual([bf.bfUsed, bf.bfLeft, bf.taxable, bf.tax], [7000, 13000, 0, 0]);
  assert.equal(run({ kind: 'property', taxableIncome: 30000, gains: 20000 }).tax, 3618, 'property uses the same rates');
  assert.equal(runEx('capital-gains-tax-calculator').tax, 1728);
  assert.equal(runEx('capital-gains-tax-calculator', 'hmrc').tax, 10842);
  assert.equal(runEx('capital-gains-tax-calculator', 'badr').tax, 8460);
  const t = tool('capital-gains-tax-calculator');
  for (const s of ['10,842', '3,186', '7,656', '1,728']) assert.ok(t.answer.includes(s), s);
  assert.ok(t.limits.some((l) => /2027 to 2028 figures are not published/.test(l)));
});

// ---- 2. UK vehicle tax ---------------------------------------------------------------------------------------
test('car tax: pack cases 1 to 8 (first year by CO2 and fuel, 200 standard, 640 with the supplement)', () => {
  const run = (o) => ruCarTax({ payment: 'first', fuel: 'petrol', co2: 120, listPrice: 30000, registered: '2026-06-01', method: 'year12', altThreshold: 40000, ...o }).values;
  assert.equal(run({}).amount, 455);
  assert.equal(run({ fuel: 'diesel' }).amount, 560);
  assert.equal(run({ fuel: 'rde2' }).amount, 455);
  assert.equal(run({ fuel: 'electric', co2: 0 }).amount, 10);
  assert.equal(run({ payment: 'supplement' }).amount, 200);
  assert.equal(run({ payment: 'supplement', listPrice: 45000 }).amount, 640);
  assert.equal(run({ payment: 'supplement', fuel: 'electric', listPrice: 55000, registered: '2025-06-01' }).amount, 640);
  const old = run({ payment: 'supplement', fuel: 'electric', listPrice: 55000, registered: '2024-06-01' });
  assert.deepEqual([old.amount, old.rule], [200, 'evExempt']);
  assert.equal(run({ payment: 'supplement', method: 'dd6' }).amount, 105);
  assert.equal(run({ payment: 'supplement', method: 'dd12' }).amount, 210);
  assert.equal(run({ payment: 'supplement', method: 'six' }).amount, 110);
  // Band edges of the first year table.
  assert.deepEqual([ruVedFirstYear(50, false).rate, ruVedFirstYear(51, false).rate, ruVedFirstYear(255, true).rate, ruVedFirstYear(256, false).rate], [115, 135, 5690, 5690]);
  assert.deepEqual([ruVedFirstYear(150, false).rate, ruVedFirstYear(150, true).rate], [560, 1410]);
  // Electric threshold 50,000; seventh year: no supplement; supplement with 6 months: 352 (V149, from 1 April 2026).
  assert.equal(run({ payment: 'supplement', fuel: 'electric', listPrice: 45000 }).amount, 200);
  assert.equal(run({ payment: 'later', listPrice: 45000 }).amount, 200);
  const six = run({ payment: 'supplement', listPrice: 45000, method: 'six' });
  assert.deepEqual([six.amount, six.status], [352, 'ok']);
  assert.equal(run({ registered: '2017-03-31' }).status, 'before2017');
  assert.equal(run({ payment: 'supplement', fuel: 'alternative', listPrice: 45000, altThreshold: 50000 }).amount, 200, 'the alternative fuel threshold is the reader input');
  assert.equal(runEx('car-tax-calculator', 'expensive').amount, 640);
  assert.equal(runEx('car-tax-calculator', 'ev').amount, 640);
  const t = tool('car-tax-calculator');
  for (const s of ['455', '560', '640']) assert.ok(t.answer.includes(s), s);
  assert.match(t.inputs.find((i) => i.name === 'altThreshold').hint, /check the current value/);
});

// ---- 3. UK maternity leave and SMP ----------------------------------------------------------------------------
test('maternity leave: pack cases 1 to 8 (EWC Sunday, 11 and 15 weeks, 52 weeks, SMP 90% then the rate as input)', () => {
  const base = { due: '2027-06-15', start: '2027-06-20', awe: 600, service: true, smpRate: 194.32, lel: 129 };
  const v = ruMaternity(base).values;
  assert.equal(ruEwcStart('2027-06-15'), '2027-06-13');
  assert.equal(ruEwcStart('2027-06-13'), '2027-06-13', 'a Sunday due date starts its own week');
  assert.deepEqual([v.ewc, v.earliest, v.qualifying, v.auto], ['2027-06-13', '2027-03-28', '2027-02-28', '2027-05-16']);
  assert.equal(v.smp, 9652.56); assert.deepEqual([v.high, v.low], [540, 194.32]);
  assert.equal(ruMaternity({ ...base, awe: 200 }).values.smp, 7020);
  const low = ruMaternity({ ...base, awe: 120 }).values;
  assert.deepEqual([low.eligible, low.smp], ['earnings', 0]);
  assert.equal(v.leaveEnd, '2028-06-17');
  assert.equal(v.ordinaryEnd, '2027-12-18');
  assert.equal(ruMaternity({ ...base, start: '2027-03-27' }).values.start, 'tooEarly');
  assert.equal(ruMaternity({ ...base, service: false }).values.eligible, 'service');
  assert.equal(ruMaternity({ ...base, smpRate: 200 }).values.smp, 6 * 540 + 33 * 200, 'the rate is the reader input');
  assert.equal(runEx('maternity-leave-calculator').leaveEnd, '2028-06-17');
  const t = tool('maternity-leave-calculator');
  for (const s of ['13 June', '28 March 2027', '28 February', '17 June 2028', '9,652.56']) assert.ok(t.answer.includes(s), s);
  for (const n of ['smpRate', 'lel']) assert.match(t.inputs.find((i) => i.name === n).hint, /check the current value/);
});

// ---- 4. UK statutory minimum notice ---------------------------------------------------------------------------
test('notice period: UK pack cases 1 to 5 (s.86), the end date from the day after notice and the other countries left out', () => {
  const run = (start, given, by = 'employer') => ruNotice({ start, given, by }).values;
  assert.equal(run('2026-12-01', '2026-12-22').weeks, 0);
  assert.equal(run('2026-12-01', '2026-12-22').rule, 'underMonth');
  assert.equal(run('2025-06-10', '2026-12-10').weeks, 1);
  const c3 = run('2019-02-01', '2027-01-11');
  assert.deepEqual([c3.weeks, c3.years, c3.service, c3.days], [7, 7, [7, 11, 11], 49]);
  assert.equal(run('2012-01-02', '2027-01-11').weeks, 12);
  assert.equal(run('2017-01-02', '2027-01-11', 'employee').weeks, 1);
  assert.deepEqual([ruNoticeWeeks(24, 'employer').weeks, ruNoticeWeeks(143, 'employer').weeks, ruNoticeWeeks(144, 'employer').weeks], [2, 11, 12]);
  // ERA 1996 s.211(1): the first day of work and the day notice is given both count, so a month that
  // begins with 11 January is complete on 10 February.
  assert.equal(run('2027-01-11', '2027-02-11').weeks, 1, 'one full month');
  assert.equal(run('2027-01-11', '2027-02-10').weeks, 1, 'one full month, both days counted');
  assert.equal(run('2027-01-11', '2027-02-09').weeks, 0);
  assert.throws(() => ruNotice({ start: '2027-01-11', given: '2027-01-10', by: 'employer' }));
  assert.deepEqual([ruFullMonths('2027-01-31', '2027-02-28'), ruYmd('2027-01-31', '2027-03-01')], [1, [0, 1, 1]]);
  // Each threshold is reached on the day before the anniversary (s.211(1)): one month from 1 January on
  // 31 January, 2 years from 12 January 2025 on 11 January 2027, 2 years from 1 March 2026 on 29 February 2028.
  const at = (start, given) => { const v = run(start, given); return [v.weeks, v.end]; };
  assert.deepEqual(at('2027-01-01', '2027-01-31'), [1, '2027-02-07']);
  assert.deepEqual(at('2027-01-01', '2027-01-30'), [0, null]);
  assert.deepEqual(at('2025-01-12', '2027-01-11'), [2, '2027-01-25']);
  assert.deepEqual(at('2025-01-12', '2027-01-10'), [1, '2027-01-17']);
  assert.deepEqual(at('2026-03-01', '2028-02-29'), [2, '2028-03-14']);
  assert.deepEqual(at('2026-03-01', '2028-02-28'), [1, '2028-03-06']);
  assert.deepEqual(at('2015-01-12', '2027-01-11'), [12, '2027-04-05']);
  assert.deepEqual(at('2015-01-12', '2027-01-10'), [11, '2027-03-28']);
  // With no such date in the month, the month ends on its last day: beginning with 31 January, one month
  // ends on 28 February 2027; beginning with 29 February 2024, 2 years end on 28 February 2026.
  assert.deepEqual(at('2027-01-31', '2027-02-27'), [0, null]);
  assert.deepEqual(at('2027-01-31', '2027-02-28'), [1, '2027-03-07']);
  assert.deepEqual(at('2024-02-29', '2026-02-27'), [1, '2026-03-06']);
  assert.deepEqual(at('2024-02-29', '2026-02-28'), [2, '2026-03-14']);
  // Service in years, months and days counts both days: the first day alone is one day.
  assert.deepEqual([run('2027-01-11', '2027-01-11').service, run('2027-01-01', '2027-01-31').service, run('2027-01-31', '2027-03-01').service], [[0, 0, 1], [0, 1, 0], [0, 1, 1]]);
  assert.ok(tool('notice-period-calculator').method.some((m) => /both days included/.test(m) && /s\.211\(1\)/.test(m)));
  assert.ok(tool('notice-period-calculator').sources.some((x) => /section 211/.test(x.name)));
  assert.equal(runEx('notice-period-calculator', 'fifteen').weeks, 12);
  const t = tool('notice-period-calculator');
  assert.ok(!t.simulation);
  // GOV.UK, read on 27 December 2026: the notice usually runs from the day after it is given; 1 week given on
  // 21 September 2026 ends on 28 September 2026. The page states the convention and its limits.
  assert.deepEqual([run('2025-10-07', '2026-09-21').end, c3.end, run('2026-12-01', '2026-12-22').end], ['2026-09-28', '2027-03-01', null]);
  assert.equal(t.output.stats.find((s) => s.path === 'end').format, 'isoDateOrNone');
  assert.ok(t.method.some((m) => /day after the notice is given/.test(m) && /28 September 2026/.test(m)));
  assert.ok(t.limits.some((l) => /day after it is given/.test(l)) && t.limits.some((l) => /Germany, Poland and France/.test(l)));
});

// ---- 5. UK Statutory Sick Pay ---------------------------------------------------------------------------------
test('sick pay: UK pack cases 1 to 5 (123.25 or 80%, part weeks as a reader setting, linked periods, 28 weeks)', () => {
  const run = (o) => ruSickPay({ awe: 600, qd: 5, daysOff: 10, paidWeeks: 0, part: 'prorata', start: '2027-04-20', ...o }).values;
  assert.equal(run({}).total, 246.5);
  const low = run({ awe: 120, daysOff: 5 });
  assert.deepEqual([low.weekly, low.total, low.basis], [96, 96, 'pct80']);
  assert.deepEqual([run({ daysOff: 3 }).daily, run({ daysOff: 3 }).total], [24.65, 73.95]);
  assert.equal(run({ daysOff: 3, part: 'weeks' }).total, 0, 'full weeks only when the reader chooses it');
  const linked = run({ earlierEnd: '2027-03-03' });
  assert.deepEqual([linked.linked, linked.gap], ['linked', 47]);
  assert.equal(ruSspGap('2027-03-03', '2027-04-29'), 56);
  assert.equal(run({ earlierEnd: '2027-03-03', start: '2027-04-29' }).linked, 'linked');
  assert.equal(run({ earlierEnd: '2027-03-03', start: '2027-04-30' }).linked, 'notLinked');
  const full = run({ paidWeeks: 28 });
  assert.deepEqual([full.total, full.payable, full.unpaid], [0, 0, 10]);
  assert.equal(run({ paidWeeks: 27, daysOff: 10 }).total, 123.25);
  assert.equal(runEx('sick-pay-calculator', 'linked').linked, 'linked');
  const t = tool('sick-pay-calculator');
  for (const s of ['246.50', '96 a week', '73.95']) assert.ok(t.answer.includes(s), s);
  assert.match(t.inputs.find((i) => i.name === 'part').hint, /not confirmed/);
  assert.ok(t.limits.some((l) => /Polish and German sick pay are not covered/.test(l)));
});

// ---- 6. UK ETA -------------------------------------------------------------------------------------------------
test('UK ETA: pack cases 1 to 9 (named groups, exemptions, transit, 6 months, validity; no invented nationality list, no ETIAS result)', () => {
  const base = { passport: 'other', nationality: 'usa', permission: false, irish: false, purpose: 'visit', route: 'stay', months: 0.5, travellers: 1, apply: '2027-01-11', expiry: '2031-05-01' };
  const run = (o) => ruEta({ ...base, ...o }).values;
  const us = run({});
  assert.deepEqual([us.verdict, us.cost, us.validUntil, us.validRule], ['eta', 20, '2029-01-11', 'twoYears']);
  assert.equal(run({ nationality: 'europe', months: 0.1 }).verdict, 'eta');
  assert.equal(run({ passport: 'britishIrish' }).verdict, 'britishIrish');
  assert.equal(run({ passport: 'dual', nationality: 'canada' }).verdict, 'dual');
  assert.equal(run({ nationality: 'australia', route: 'airside' }).verdict, 'airside');
  // Airside: no ETA, but GOV.UK says a Direct Airside Transit visa may be needed depending on the nationality, so a
  // visa national, or someone unsure of their group, is told to check it (review of 27 December 2026).
  for (const nationality of ['visa', 'unsure']) {
    const a = run({ nationality, route: 'airside' });
    assert.deepEqual([a.verdict, a.cost, a.validUntil, a.decision], ['airsideCheck', null, null, null], nationality);
  }
  for (const nationality of ['usa', 'canada', 'australia', 'europe']) assert.equal(run({ nationality, route: 'airside' }).verdict, 'airside', nationality);
  assert.match(tool('etias-eta-checker').terms.airsideCheck, /^No ETA airside, but you might need a Direct Airside Transit visa: check your nationality on GOV\.UK$/);
  assert.ok(tool('etias-eta-checker').sources.some((x) => x.url === 'https://www.gov.uk/transit-visa' && /read on 27 December 2026/.test(x.name)));
  assert.equal(run({ nationality: 'australia', route: 'landside' }).verdict, 'etaTransit');
  assert.equal(run({ months: 8 }).verdict, 'tooLong');
  const exp = run({ expiry: '2027-11-11' });
  assert.deepEqual([exp.validUntil, exp.validRule], ['2027-11-11', 'passport']);
  assert.equal(run({ nationality: 'visa' }).verdict, 'visa');
  assert.equal(run({ nationality: 'unsure' }).verdict, 'confirm', 'an unlisted nationality is confirmed by the reader on GOV.UK');
  assert.equal(run({ purpose: 'creative', months: 4 }).verdict, 'creativeTooLong');
  assert.equal(run({ permission: true }).verdict, 'permission');
  assert.equal(run({ travellers: 4 }).cost, 80);
  const ie = run({ irish: true });
  assert.deepEqual([ie.verdict, ie.cost, ie.validUntil, ie.validRule, ie.decision], ['irishCheck', null, null, null, null], 'an Irish resident sees no fee or validity as if an ETA applied');
  const ex = run({ passport: 'britishIrish' });
  assert.deepEqual([ex.cost, ex.validUntil, ex.decision], [null, null, null], 'no fee shown when no ETA is needed');
  assert.match(tool('etias-eta-checker').terms.irishCheck, /anywhere else you need one, at 20 per traveller/);
  assert.equal(runEx('etias-eta-checker', 'passport').validUntil, '2027-11-11');
  const t = tool('etias-eta-checker');
  assert.ok(!t.inputs.find((i) => i.name === 'nationality').options.some((o) => /^[A-Z]{2}$/.test(o.value)), 'no country list');
  assert.ok(t.limits.some((l) => /ETIAS/.test(l) && /could not be confirmed/.test(l)));
  assert.match(t.answer, /11 January 2029/);
});

// ---- 7. German statutory spouse shares -----------------------------------------------------------------------------
test('inheritance shares: pack cases 1 to 7 (spouse share verified; each child and parent from §§ 1924 and 1925)', () => {
  const run = (o) => ruInheritance({ law: 'de', will: false, regime: 'zugewinn', relatives: 'children', children: 2, ...o }).values;
  const c1 = run({});
  assert.deepEqual([c1.spousePct, c1.basePct, c1.zugewinnPct, c1.groupPct, c1.childPct, c1.spouse], [50, 25, 25, 50, null, 'f1_2']);
  const c2 = run({ regime: 'trennung', children: 1 });
  assert.deepEqual([c2.spousePct, c2.childPct], [50, 50]);
  const c3 = run({ regime: 'trennung' });
  assert.deepEqual([c3.spouse, c3.childPct, c3.rule], ['f1_3', 33.3333, 'equal1931_4']);
  const c4 = run({ regime: 'trennung', children: 3 });
  assert.deepEqual([c4.spousePct, c4.groupPct, c4.childPct], [25, 75, null]);
  const c5 = run({ relatives: 'parents' });
  assert.deepEqual([c5.spousePct, c5.spouse, c5.groupPct], [75, 'f3_4', 25]);
  assert.equal(run({ regime: 'trennung', relatives: 'parents' }).spousePct, 50);
  // Case 7 (no spouse, 3 children): § 1924 (4), read on 27 December 2026, children in equal parts, 1/3 each.
  const c7 = run({ regime: 'none', children: 3 });
  assert.deepEqual([c7.verdict, c7.spousePct, c7.eachChildPct, c7.split], ['noSpouse', null, 33.3333, 'c1924']);
  assert.equal(run({ regime: 'none' }).spousePct, null);
  // The applicable law gate comes first.
  assert.equal(run({ law: 'other' }).verdict, 'otherLaw');
  assert.equal(run({ law: 'unsure' }).spousePct, null);
  assert.equal(run({ will: true }).verdict, 'will');
  assert.equal(run({ regime: 'gemeinschaft' }).verdict, 'gemeinschaft');
  assert.equal(runEx('inheritance-share-calculator', 'parents').spousePct, 75);
  const t = tool('inheritance-share-calculator');
  assert.equal(t.inputs[0].name, 'law', 'the applicable law is the first question');
  assert.ok(!t.simulation);
  assert.match(t.answer, /1\/4 \+ 1\/4 = 1\/2/);
  // Domain review 2026-12-20: § 1931 (1) second sentence (grandparents with descendants of a grandparent) is named as not computed.
  assert.ok(t.limits.some((l) => /§ 1931 \(1\), second sentence/.test(l)));
});

// ---- 8. German company bicycle --------------------------------------------------------------------------------------
test('bike leasing: pack cases 1 to 5 (0.25% as a reader input, self-employed verified, the rest not computed)', () => {
  const run = (o) => ruBikeLeasing({ setup: 'conversion', listPrice: 4000, benefitPct: 0.25, rate: 100, insurance: 10, subsidy: 0, months: 36, buyout: 0, ...o }).values;
  const c1 = run({});
  assert.deepEqual([c1.benefit, c1.yearly, c1.leaseTotal, c1.conversion], [10, 120, 3960, 110]);
  assert.equal(run({ setup: 'additional' }).benefit, null, '§ 3 Nr. 37 not read: no benefit claimed');
  assert.equal(run({ setup: 'spedelec', listPrice: 6000 }).benefit, null);
  assert.equal(run({ setup: 'selfEmployed' }).benefit, 0);
  assert.equal(run({ listPrice: 3999 }).benefit, 9, 'a quarter of the list price is rounded down to full 100 EUR (decrees of 9 January 2020, Rdnr. 2, read on 27 December 2026)');
  assert.equal(run({ benefitPct: 0.5 }).benefit, 20, 'the rate is the reader input');
  const sub = run({ subsidy: 30, buyout: 400 });
  assert.deepEqual([sub.conversion, sub.employeeTotal, sub.withBuyout, sub.employerTotal], [80, 2880, 3280, 1080]);
  assert.equal(runEx('bike-leasing-calculator', 'self').benefit, 0);
  const t = tool('bike-leasing-calculator');
  assert.match(t.inputs.find((i) => i.name === 'benefitPct').hint, /check the current value/);
  assert.match(t.answer, /10 EUR a month/);
});

// ---- 9. Spanish plusvalía municipal ----------------------------------------------------------------------------------
test('plusvalía municipal: pack cases 1 to 9 (coefficient and rate as inputs, real gain, bonus)', () => {
  const base = { acquired: '2016-12-10', transfer: '2027-01-15', land: 50000, reduction: 0, coefSource: 'max', coefficient: 0.22, rate: 30, bonus: 0, useReal: false, purchase: 200000, sale: 220000, landShare: 40 };
  const run = (o) => ruPlusvalia({ ...base, ...o }).values;
  const c1 = run({});
  assert.deepEqual([c1.years, c1.coefficient, c1.objective, c1.tax], [10, 0.22, 11000, 3300]);
  const c2 = run({ acquired: '2022-02-10' });
  assert.deepEqual([c2.years, c2.months, c2.coefficient, c2.objective, c2.tax], [4, 11, 0.17, 8500, 2550]);
  const c3 = run({ acquired: '2026-07-10' });
  assert.deepEqual([c3.years, c3.months, c3.coefficient, c3.objective, c3.tax], [0, 6, 0.085, 4250, 1275]);
  assert.deepEqual([run({ acquired: '2002-01-01' }).coefficient, run({ acquired: '2002-01-01' }).tax], [0.3, 4500]);
  assert.equal(run({ rate: 20 }).tax, 2200);
  assert.deepEqual([run({ reduction: 15 }).objective, run({ reduction: 15 }).tax], [9350, 2805]);
  const c7 = run({ useReal: true });
  assert.deepEqual([c7.real, c7.base, c7.method, c7.tax], [8000, 8000, 'real', 2400]);
  const c8 = run({ useReal: true, sale: 190000 });
  assert.deepEqual([c8.base, c8.method, c8.tax], [0, 'noGain', 0]);
  assert.equal(run({ bonus: 95 }).tax, 165);
  // The table: 21 values, index 20 for 20 years or more.
  assert.equal(PLUSVALIA_MAX_COEF.length, 21);
  assert.deepEqual([ruPlusvaliaCoef(19, 228), ruPlusvaliaCoef(25, 300), ruPlusvaliaCoef(0, 0)], [0.2, 0.3, 0]);
  // Before 1 December 2026 the table read is not used; an own coefficient still works.
  assert.deepEqual([run({ transfer: '2026-11-30' }).status, run({ transfer: '2026-11-30' }).tax], ['beforeTable', null]);
  assert.equal(run({ transfer: '2026-11-30', coefSource: 'own', coefficient: 0.2 }).tax, 3000);
  assert.equal(runEx('plusvalia-municipal-calculator').tax, 3300);
  assert.equal(runEx('plusvalia-municipal-calculator', 'real').tax, 2400);
  assert.equal(runEx('plusvalia-municipal-calculator', 'heir').tax, 165);
  const t = tool('plusvalia-municipal-calculator');
  for (const s of ['3,300', '1,275', '2,400', '0.085']) assert.ok(t.answer.includes(s), s);
  assert.ok(t.limits.some((l) => /RDL 29\/2026/.test(l)));
  for (const n of ['rate', 'coefSource']) assert.ok(t.inputs.find((i) => i.name === n).hint, n);
});

test('notice period: the calendar month rule is cited to s.210(2), the start and end days to s.211(1)', () => {
  // Read on legislation.gov.uk on 27 December 2026: s.210(2) "a month means a calendar month, and a
  // year means a year of twelve calendar months"; s.211(1) the period "begins with the day on which the
  // employee starts work" and "ends with the day by reference to which the length ... is to be ascertained".
  const t = tool('notice-period-calculator');
  const urls = t.sources.map((s) => s.url);
  for (const n of [86, 210, 211]) assert.ok(urls.includes(`https://www.legislation.gov.uk/ukpga/1996/18/section/${n}`), `section ${n}`);
  const line = t.method.find((m) => /calendar month/.test(m));
  assert.match(line, /a month is a calendar month, s\.210\(2\)/);
  assert.match(line, /begins with the first day of work, s\.211\(1\)/);
});
