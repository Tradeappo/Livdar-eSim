import test from 'node:test';
import assert from 'node:assert/strict';
import { ENGINE_FAQ, FAQ_L10N, faqFor, faqProblems } from '../lib/tools-engine/faq.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { checkTool } from '../lib/tools-engine/quality-gate.js';
import { LOCALE_PACKS } from '../lib/tools-engine/i18n/index.js';

const DASHES = /[\u2010-\u2015\u2212]/;

test('every FAQ belongs to an engine tool and passes the FAQ rules', () => {
  for (const [slug, list] of Object.entries(ENGINE_FAQ)) {
    assert.ok(engineToolBySlug(slug), `unknown tool ${slug}`);
    assert.deepEqual(faqProblems(list), [], slug);
    for (const { q, a } of list) assert.ok(!DASHES.test(q + a), `dash in ${slug}`);
  }
});

test('the gate reports a broken FAQ and accepts a tool without one', () => {
  assert.deepEqual(faqProblems([]), []);
  assert.ok(faqProblems([{ q: 'One', a: 'short' }]).length >= 2);
  const t = engineToolBySlug('nearest-airport-finder');
  assert.ok(checkTool(t).checks.find((c) => c.id === 'content.faq').pass);
});

test('a localized page never falls back to English questions', () => {
  for (const lang of Object.keys(LOCALE_PACKS)) {
    for (const slug of Object.keys(ENGINE_FAQ)) {
      const own = FAQ_L10N[lang]?.[slug] || [];
      assert.deepEqual(faqFor(slug, lang), own);
      if (own.length) assert.deepEqual(faqProblems(own), [], `${lang} ${slug}`);
    }
  }
  assert.equal(faqFor('nearest-airport-finder', 'en').length, ENGINE_FAQ['nearest-airport-finder'].length);
});

test('localized questions exist only for localized pages and match the English count', async () => {
  const { LOCALIZED_PAGES } = await import('../lib/tools-engine/i18n/index.js');
  for (const [lang, bySlug] of Object.entries(FAQ_L10N)) {
    for (const [slug, list] of Object.entries(bySlug)) {
      assert.ok(LOCALIZED_PAGES.some((p) => p.lang === lang && p.enSlug === slug), `${lang} ${slug} has no page`);
      assert.equal(list.length, ENGINE_FAQ[slug].length, `${lang} ${slug}`);
      for (const { q, a } of list) assert.ok(!DASHES.test(q + a), `dash in ${lang} ${slug}`);
    }
  }
});

// The figures quoted in these answers come from the engine: each case runs the
// tool and checks that the answer carries the engine's own result.
test('worked figures in the FAQ answers match the engine', async () => {
  const { runTool } = await import('../lib/tools-engine/run.js');
  const run = (slug, input) => {
    const t = engineToolBySlug(slug);
    const r = runTool(t, { ...Object.fromEntries(t.inputs.map((i) => [i.name, i.default])), ...input });
    assert.ok(r.ok, `${slug} ${r.errorCode}`);
    return r.values;
  };
  const n = (v, d = 2) => v.toLocaleString('en-US', { maximumFractionDigits: d });
  const has = (slug, i, ...parts) => { for (const p of parts) assert.ok(ENGINE_FAQ[slug][i].a.includes(p), `${slug} #${i}: ${p}`); };
  const tz = (datetime, fold = 'earlier') => run('time-zone-converter', { datetime, from: 'America/New_York', to: 'Asia/Tokyo', fold }).to.time;
  has('time-zone-converter', 0, tz('2027-01-15T09:00'), tz('2027-03-15T09:00'));
  has('time-zone-converter', 1, tz('2027-11-07T01:30'), tz('2027-11-07T01:30', 'later'));
  const t = engineToolBySlug('time-zone-converter');
  assert.equal(runTool(t, { datetime: '2027-03-14T02:30', from: 'America/New_York', to: 'Asia/Tokyo', fold: 'earlier' }).errorCode, 'nonexistent_local_time');
  let v = run('work-hours-calculator', { start: '09:00', end: '17:30', breakMinutes: 30, days: 5 });
  has('work-hours-calculator', 0, `${v.hours} hours`, `${v.weeklyHours} hours`);
  v = run('work-hours-calculator', { start: '22:00', end: '06:00', breakMinutes: 0 });
  has('work-hours-calculator', 1, `${v.hours} hours`);
  has('work-hours-calculator', 2, `${run('work-hours-calculator', { start: '09:00', end: '17:15', breakMinutes: 30 }).hours} decimal`);
  v = run('salary-converter', { amount: 25, period: 'hour', hoursPerWeek: 40, paidWeeks: 52 });
  has('salary-converter', 0, n(v.hoursPerYear), n(v.annual));
  has('salary-converter', 1, n(v.monthly), n(v.weekly));
  has('salary-converter', 2, n(run('salary-converter', { amount: 25, period: 'hour', hoursPerWeek: 40, paidWeeks: 48 }).annual));
  v = run('pay-raise-calculator', { current: 45000, mode: 'percent', change: 5 });
  has('pay-raise-calculator', 0, n(v.next), n(v.difference));
  v = run('pay-raise-calculator', { current: 45000, mode: 'amount', change: 49500 });
  has('pay-raise-calculator', 1, n(v.difference), `${v.percent}%`);
  v = run('overtime-calculator', { rate: 20, regularHours: 40, overtimeHours: 5, multiplier: 1.5 });
  has('overtime-calculator', 0, `pay ${v.overtime}`, `total is ${v.total}`);
  has('overtime-calculator', 2, `${v.overtimeRate} for each`, `it is ${run('overtime-calculator', { multiplier: 2 }).overtimeRate}`);
  v = run('move-in-cost-calculator', { rent: 1200, depositMonths: 2, advanceMonths: 1, fees: 0 });
  has('move-in-cost-calculator', 0, n(v.total));
  has('move-in-cost-calculator', 1, n(v.deposit), `${n(v.nonRefundable)} is spent`);
  v = run('carpool-cost-calculator', { distanceKm: 120, l100km: 6.5, fuelPrice: 1.75, people: 3, tolls: 0, parking: 0 });
  has('carpool-cost-calculator', 0, String(v.fuel), String(v.perPerson));
  has('carpool-cost-calculator', 2, v.savingPerPerson.toFixed(2));
  v = run('carpool-cost-calculator', { distanceKm: 120, l100km: 6.5, fuelPrice: 1.75, people: 3, tolls: 9, parking: 6 });
  has('carpool-cost-calculator', 1, String(v.total), String(v.perPerson));
  v = run('electricity-cost-calculator', { kwh: 250, tariff: 0.28, days: 30, fixedFee: 0.4 });
  has('electricity-cost-calculator', 0, v.energy.toFixed(2), v.total.toFixed(2));
  has('electricity-cost-calculator', 1, `${v.perKwh} per kWh`);
  v = run('study-abroad-budget-calculator', {});
  has('study-abroad-budget-calculator', 0, n(v.total), n(v.perMonth));
  const g = run('study-abroad-budget-calculator', { grants: 2000 });
  has('study-abroad-budget-calculator', 1, n(g.total), n(g.reserve));
  v = run('points-value-calculator', { cashPrice: 450, awardFees: 80, points: 30000 });
  has('points-value-calculator', 0, `${v.centsPerPoint} cents`);
  has('points-value-calculator', 1, String(v.saved));
  v = run('cruise-drink-package-calculator', { packagePerDay: 70, days: 7, unitPrice: 12, unitsPerDay: 5 });
  has('cruise-drink-package-calculator', 0, `costs ${v.packageTotal}`, `drink ${v.payAsYouGo}`, `costs ${-v.difference} more`);
  has('cruise-drink-package-calculator', 1, `at ${v.breakEvenUnitsPerDay} when`, `at ${run('cruise-drink-package-calculator', { unitPrice: 10 }).breakEvenUnitsPerDay} drinks`);
  const w = run('gpa-calculator', { items: [{ grade: 3.7, weight: 6 }, { grade: 3.3, weight: 4 }, { grade: 4, weight: 5 }] }).average;
  const eq = run('gpa-calculator', { items: [{ grade: 3.7, weight: 5 }, { grade: 3.3, weight: 5 }, { grade: 4, weight: 5 }] }).average;
  has('gpa-calculator', 0, `= ${w}`);
  has('gpa-calculator', 3, String(eq), String(w));
});

// The questions of the tools that wait for approval (written 2026-12-19): each
// figure quoted in an answer is derived again from the engine, as above.
test('worked figures in the FAQ answers of the waiting tools match the engine', async () => {
  const { runTool } = await import('../lib/tools-engine/run.js');
  const run = (slug, input = {}, ctx) => {
    const t = engineToolBySlug(slug);
    const r = runTool(t, { ...Object.fromEntries(t.inputs.map((i) => [i.name, i.default])), ...input }, ctx);
    assert.ok(r.ok, `${slug} ${r.errorCode}`);
    return r.values;
  };
  const n = (v, d = 2) => v.toLocaleString('en-US', { maximumFractionDigits: d });
  const has = (slug, i, ...parts) => { for (const p of parts) assert.ok(ENGINE_FAQ[slug][i].a.includes(String(p)), `${slug} #${i}: ${p}`); };
  for (const part of ['part1', 'part2', 'part3']) {
    const checks = (await import(`./helpers/faq-figures/${part}.mjs`)).default;
    checks({ run, has, n, runTool, engineToolBySlug });
  }
});
