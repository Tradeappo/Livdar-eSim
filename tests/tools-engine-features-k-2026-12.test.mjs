// December 2026 (package K): three regulated tools after a legal check of
// their display rules, and the end date of the statutory notice. Every
// expected value below is worked out by hand from the official text named
// next to it (weekdays from a calendar, day counts written out), not taken
// from the engine.
import test from 'node:test';
import assert from 'node:assert/strict';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { isShown } from '../lib/tools-engine/form-state.js';
import { ENGINE_SOURCES } from '../lib/tools-engine/sources.js';

const run = (slug, input = {}) => {
  const t = engineToolBySlug(slug);
  const r = runTool(t, { ...resolveDefaults(t, { today: '2026-12-27', localZone: 'UTC' }), ...input });
  assert.equal(r.ok, true, `${slug}: ${r.errorCode} ${r.field}`);
  return r.values;
};
const shown = (slug, name, input = {}) => {
  const t = engineToolBySlug(slug);
  const state = { ...resolveDefaults(t, { today: '2026-12-27', localZone: 'UTC' }), ...input };
  return isShown(t.inputs.find((f) => f.name === name), state);
};

// ---- notice-period-calculator ----------------------------------------------------------------------------------
// GOV.UK, read on 27 December 2026: "Your notice period usually runs from the start of the day after you
// handed your notice in" (Handing in your notice); "the date of your dismissal is the date at the end of your
// notice period", with one week given on 21 September 2026 ending on 28 September 2026 (Dismissal: your
// rights). So the last day is the day notice is given plus 7 days for each week, on the same weekday.
test('notice period: the last day of employment, from the day after notice is given', () => {
  const end = (start, given, by = 'employer') => run('notice-period-calculator', { start, given, by }).end;
  // The GOV.UK example: 11 full months of service, 1 week, Monday 21 to Monday 28 September 2026.
  assert.equal(end('2025-10-07', '2026-09-21'), '2026-09-28');
  // Default: 7 weeks = 49 days from Monday 11 January 2027. 11 + 49 = 60; 60 minus 31 (January) = 29;
  // February 2027 has 28 days, so 1 March 2027, a Monday.
  assert.equal(end('2019-02-01', '2027-01-11'), '2027-03-01');
  // Leap year: 4 full years from 15 January 2024 to Tuesday 1 February 2028, so 4 weeks = 28 days:
  // 1 + 28 = 29 February 2028, a Tuesday. The same notice a year earlier, given on Monday 1 February 2027
  // (3 full years, 3 weeks = 21 days), ends on Monday 22 February 2027.
  assert.equal(end('2024-01-15', '2028-02-01'), '2028-02-29');
  assert.equal(end('2024-01-15', '2027-02-01'), '2027-02-22');
  // Across 29 February: 2 full years from 5 January 2026, 2 weeks from Saturday 19 February 2028:
  // 19 + 14 = 33; 33 minus 29 = Saturday 4 March 2028. In 2027 the same dates end on Friday 5 March,
  // because February 2027 has 28 days (33 minus 28 = 5).
  assert.equal(end('2026-01-05', '2028-02-19'), '2028-03-04');
  assert.equal(end('2025-01-06', '2027-02-19'), '2027-03-05');
  // The 15th: an employee resigns on Friday 15 January 2027 and owes 1 week, so Friday 22 January 2027.
  assert.equal(end('2020-03-02', '2027-01-15', 'employee'), '2027-01-22');
  // A month end: 16 full years from 3 May 2010, notice on Sunday 31 January 2027 is capped at 12 weeks
  // = 84 days: 28 (to 28 February) + 31 (to 31 March) = 59, plus 25 = Sunday 25 April 2027.
  assert.equal(end('2010-05-03', '2027-01-31'), '2027-04-25');
  // Across the year end: 3 full years from 1 September 2024, 3 weeks from Wednesday 15 December 2027:
  // 15 + 21 = 36; 36 minus 31 = Wednesday 5 January 2028.
  assert.equal(end('2024-09-01', '2027-12-15'), '2028-01-05');
  // Under one month there is no statutory minimum, so no end date.
  assert.equal(end('2026-12-01', '2026-12-22'), null);
});

test('notice period: defaults and examples keep their figures; the page says how the end date is counted', () => {
  const d = run('notice-period-calculator');
  assert.deepEqual([d.weeks, d.days, d.years, d.service, d.rule, d.end], [7, 49, 7, [7, 11, 11], 'perYear', '2027-03-01']);
  const t = engineToolBySlug('notice-period-calculator');
  const ex = Object.fromEntries(t.examples.map((e) => [e.id, run('notice-period-calculator', e.input)]));
  assert.deepEqual([ex.fifteen.weeks, ex.fifteen.end], [12, '2027-04-05']); // 11 January + 84 days: 20 + 28 + 31 + 5
  assert.deepEqual([ex.resign.weeks, ex.resign.end], [1, '2027-01-18']);
  assert.equal(t.output.stats.find((s) => s.path === 'end').format, 'isoDateOrNone');
  assert.ok(t.sourceIds.includes('govUkNoticeEnd') && ENGINE_SOURCES.govUkNoticeEnd.commercialReuse);
  assert.ok(t.sources.some((s) => /read on 27 December 2026/.test(s.name) && /gov\.uk\/dismissal/.test(s.url)));
  assert.ok(t.method.some((m) => /day after the notice is given/.test(m)));
  assert.ok(!t.limits.some((l) => /No end date/.test(l)));
});

// ---- inheritance-share-calculator ------------------------------------------------------------------------------
// BGB, read on 27 December 2026 on gesetze-im-internet.de: § 1924 (4) "Kinder erben zu gleichen Teilen."; § 1924 (3)
// the descendants of a child who died take that child's place; § 1925 (2) "Leben zur Zeit des Erbfalls die Eltern,
// so erben sie allein und zu gleichen Teilen."; § 1925 (3) the part of a parent who died goes to that parent's
// descendants, "Sind Abkömmlinge nicht vorhanden, so erbt der überlebende Teil allein."; § 1931 (2) "Sind weder
// Verwandte der ersten oder der zweiten Ordnung noch Großeltern vorhanden, so erhält der überlebende Ehegatte die
// ganze Erbschaft." The spouse's own share (§ 1931 (1), (3), (4) and § 1371 (1)) is unchanged; the relatives share
// what is left.
test('inheritance: each child and each parent, from §§ 1924 and 1925 BGB', () => {
  const inh = (o) => run('inheritance-share-calculator', { law: 'de', will: false, regime: 'zugewinn', relatives: 'children', children: 2, ...o });
  // Zugewinngemeinschaft: the spouse takes 1/4 + 1/4 = 1/2; 1/2 is left for the children.
  assert.deepEqual([inh({}).spousePct, inh({}).eachChildPct, inh({}).split], [50, 25, 'c1924']); // 1/2 / 2 = 1/4
  assert.equal(inh({ children: 1 }).eachChildPct, 50); // 1/2 / 1
  assert.equal(inh({ children: 3 }).eachChildPct, 16.6667); // 1/2 / 3 = 1/6 = 16.666...%
  // Gütertrennung with one or two children: § 1931 (4) already gives each child the spouse's share (childPct).
  const t2 = inh({ regime: 'trennung' });
  assert.deepEqual([t2.spousePct, t2.childPct, t2.eachChildPct], [33.3333, 33.3333, null]);
  // Gütertrennung with three or four children: the spouse takes 1/4, the children share 3/4.
  assert.deepEqual([inh({ regime: 'trennung', children: 3 }).spousePct, inh({ regime: 'trennung', children: 3 }).eachChildPct], [25, 25]); // 3/4 / 3
  assert.equal(inh({ regime: 'trennung', children: 4 }).eachChildPct, 18.75); // 3/4 / 4 = 3/16
  // Parents next to a spouse in the Zugewinngemeinschaft: the spouse takes 1/2 + 1/4 = 3/4, 1/4 is left.
  const p = (parentsAlive, o = {}) => inh({ relatives: 'parents', parentsAlive, ...o });
  assert.deepEqual([p('both').spousePct, p('both').parentPct, p('both').split], [75, 12.5, 'p1925_2']); // 1/8 each
  assert.deepEqual([p('one').parentPct, p('one').parentDescPct, p('one').split], [25, null, 'p1925_3alone']); // all of 1/4
  assert.deepEqual([p('oneDesc').parentPct, p('oneDesc').parentDescPct], [12.5, 12.5]); // 1/8 and 1/8 together
  assert.deepEqual([p('none').parentPct, p('none').split], [null, 'notSplit']);
  // Gütertrennung next to parents: the spouse takes 1/2, each parent 1/4.
  assert.deepEqual([p('both', { regime: 'trennung' }).spousePct, p('both', { regime: 'trennung' }).parentPct], [50, 25]);
  // No spouse: the relatives share the whole estate (pack case 7: three children, 1/3 each).
  const n3 = inh({ regime: 'none', children: 3 });
  assert.deepEqual([n3.verdict, n3.spousePct, n3.eachChildPct], ['noSpouse', null, 33.3333]);
  assert.equal(p('both', { regime: 'none' }).parentPct, 50);
  assert.equal(p('one', { regime: 'none' }).parentPct, 100);
  assert.equal(inh({ regime: 'none', relatives: 'none' }).verdict, 'noRelatives');
  // The shares add up to the whole estate.
  for (const o of [{}, { children: 3 }, { regime: 'trennung', children: 5 }, { regime: 'none', children: 7 }]) {
    const r = inh(o);
    const n = o.children || 2;
    assert.ok(Math.abs((r.spousePct || 0) + n * r.eachChildPct - 100) < 0.001 * n, JSON.stringify(o));
  }
});

test('inheritance: the spouse alone takes the whole estate (§ 1931 (2) BGB); the stops stay', () => {
  const inh = (o) => run('inheritance-share-calculator', { law: 'de', will: false, regime: 'zugewinn', relatives: 'none', children: 2, ...o });
  for (const regime of ['zugewinn', 'trennung']) {
    const r = inh({ regime });
    assert.deepEqual([r.verdict, r.spousePct, r.basePct, r.zugewinnPct, r.groupPct, r.spouse, r.rule], ['ok', 100, 100, 0, 0, 'whole', 'whole1931_2'], regime);
  }
  // Gütergemeinschaft, another law, a will: still out of scope.
  assert.equal(inh({ regime: 'gemeinschaft' }).verdict, 'gemeinschaft');
  assert.equal(inh({ law: 'other' }).verdict, 'otherLaw');
  assert.equal(inh({ will: true }).verdict, 'will');
});

test('inheritance: defaults and examples keep every figure; the form asks what the split needs', () => {
  const t = engineToolBySlug('inheritance-share-calculator');
  const keep = (r) => [r.spousePct, r.verdict, r.spouse, r.basePct, r.zugewinnPct, r.groupPct, r.childPct, r.rule];
  const ex = Object.fromEntries(t.examples.map((e) => [e.id, run('inheritance-share-calculator', e.input)]));
  assert.deepEqual(keep(run('inheritance-share-calculator')), [50, 'ok', 'f1_2', 25, 25, 50, null, 'q1931ChildrenZugewinn']);
  assert.deepEqual(keep(ex.zugewinn), [50, 'ok', 'f1_2', 25, 25, 50, null, 'q1931ChildrenZugewinn']);
  assert.deepEqual(keep(ex.trennung), [33.3333, 'ok', 'f1_3', 33.3333, 0, 66.6667, 33.3333, 'equal1931_4']);
  assert.deepEqual(keep(ex.parents), [75, 'ok', 'f3_4', 50, 25, 25, null, 'h1931ParentsZugewinn']);
  // The parents example: both parents alive, as its title says, 1/8 each.
  assert.equal(ex.parents.parentPct, 12.5);
  // The parents' question is on the form, not under More options: its default (both alive) decides the split.
  const field = t.inputs.find((f) => f.name === 'parentsAlive');
  assert.ok(!field.advanced);
  assert.equal(field.default, 'both');
  assert.equal(shown('inheritance-share-calculator', 'parentsAlive', { relatives: 'parents' }), true);
  assert.equal(shown('inheritance-share-calculator', 'parentsAlive', { relatives: 'children' }), false);
  // The number of children counts in every regime where children inherit (the regime part of the old rule is gone).
  for (const regime of ['zugewinn', 'trennung', 'none']) assert.equal(shown('inheritance-share-calculator', 'children', { regime }), true, regime);
  // Where the tool stops before it reads them (another law, Gütergemeinschaft), the relatives, the number of children
  // and the parents stay hidden: the parts of the old rules that package K found valid (Regulation 650/2012, Art. 23).
  for (const name of ['relatives', 'children', 'parentsAlive']) {
    const state = { relatives: name === 'parentsAlive' ? 'parents' : 'children' };
    assert.equal(shown('inheritance-share-calculator', name, { ...state, regime: 'none' }), true, `${name} no spouse`);
    assert.equal(shown('inheritance-share-calculator', name, { ...state, law: 'other' }), false, `${name} other law`);
    assert.equal(shown('inheritance-share-calculator', name, { ...state, law: 'unsure' }), false, `${name} law unsure`);
    assert.equal(shown('inheritance-share-calculator', name, { ...state, regime: 'gemeinschaft' }), false, `${name} Gütergemeinschaft`);
    // With a will the tool stops before the regime and the relatives (ruInheritance checks the will first).
    assert.equal(shown('inheritance-share-calculator', name, { ...state, will: true }), false, `${name} will`);
    assert.equal(shown('inheritance-share-calculator', name, { ...state, will: false }), true, `${name} no will`);
  }
  assert.equal(shown('inheritance-share-calculator', 'regime', { will: true }), false);
  assert.equal(shown('inheritance-share-calculator', 'regime', {}), true);
  assert.equal(run('inheritance-share-calculator', { will: true, regime: 'gemeinschaft' }).verdict, 'will');
  assert.ok(t.sourceIds.includes('bgbRelativesShares') && ENGINE_SOURCES.bgbRelativesShares.commercialReuse);
  assert.ok(t.sources.some((s) => /§ 1924 BGB/.test(s.name) && /read on 27 December 2026/.test(s.name)));
  assert.ok(t.sources.some((s) => /§ 1925 BGB/.test(s.name) && /read on 27 December 2026/.test(s.name)));
  // § 1926 BGB (third order) and the EU Succession Regulation (Articles 21 to 23), read on 27 December 2026.
  assert.ok(t.sources.some((s) => /§ 1926 BGB/.test(s.name) && /read on 27 December 2026/.test(s.name)));
  assert.ok(t.sources.some((s) => /650\/2012/.test(s.name) && /21, 22, 23/.test(s.name) && /read on 27 December 2026/.test(s.name)));
  assert.ok(!JSON.stringify(t).includes('not read for this tool') && !t.limits.some((l) => /Regulation was not read/.test(l)));
  assert.match(t.terms.notSplit, /§ 1926/);
  assert.match(t.terms.gemeinschaft, /§ 1482 BGB/);
  assert.ok(!t.method.some((m) => /not read and is not computed/.test(m)));
});

// ---- motorway-vignette-checker ---------------------------------------------------------------------------------
// FOCBS, read on 27 December 2026: the Swiss vignette is valid "From 1 December of the year prior to that shown on
// the vignette through to 31 January of the year following that on the vignette (14 months)", and there is no
// short-stay vignette. A trip from 30 November 2027 to 1 February 2028 (64 days) needs the 2027 and the 2028
// vignettes, so the trip length can matter in Switzerland: the display rule that hid it is gone. Motorcycles need no
// vignette in Czechia (SFDI) or Slovakia (NDS); the same vignette covers cars and motorcycles in Switzerland, so the
// vehicle stays hidden there.
test('vignettes: the trip length is asked again in Switzerland, hidden only for a motorcycle in Czechia or Slovakia; the vehicle stays hidden for Switzerland', () => {
  // Package K found the Swiss part of the days rule wrong and removed the rule whole; its other part was right: a
  // motorcycle needs no vignette in Czechia or Slovakia (SFDI and NDS price lists), so there the trip length changes
  // nothing, and that part of the rule is back.
  for (const country of ['at', 'ch', 'cz', 'si', 'hu', 'sk']) {
    for (const vehicle of ['car', 'moto']) {
      const exempt = vehicle === 'moto' && (country === 'cz' || country === 'sk');
      assert.equal(shown('motorway-vignette-checker', 'days', { country, vehicle }), !exempt, `${country} ${vehicle}`);
    }
  }
  for (const country of ['cz', 'sk']) {
    const moto = (days) => JSON.stringify(run('motorway-vignette-checker', { country, vehicle: 'moto', days }));
    assert.equal(moto(3), moto(200), country);
  }
  assert.equal(shown('motorway-vignette-checker', 'vehicle', { country: 'ch' }), false);
  assert.equal(shown('motorway-vignette-checker', 'vehicle', { country: 'cz' }), true);
  // Without a first day, one Swiss vignette at CHF 40 for a car or a motorcycle; the fixed validity period
  // (1 December to 31 January of the year after) counts when a first day is given (package V, 85672aa4).
  const ch = (vehicle, days) => run('motorway-vignette-checker', { country: 'ch', vehicle, days });
  assert.deepEqual([ch('car', 7).total, ch('moto', 7).total, ch('car', 120).total], [40, 40, 40]);
});

// ---- pet-travel-document-checklist ------------------------------------------------------------------------------
// GOV.UK, read on 27 December 2026: "You do not need to treat your dog for tapeworm if you’re coming directly to Great
// Britain from Finland, Ireland, Northern Ireland, Malta or Norway"; the documents are the same for a dog, a cat or a
// ferret, and from Northern Ireland none is needed. So the species stays hidden for those origins.
test('pet travel: the species stays hidden for Finland, Ireland, Malta, Norway and Northern Ireland, and changes nothing there', () => {
  for (const from of ['euFim', 'norway', 'ni']) {
    assert.equal(shown('pet-travel-document-checklist', 'species', { from }), false, from);
    const [dog, cat, ferret] = ['dog', 'cat', 'ferret'].map((species) => JSON.stringify(run('pet-travel-document-checklist', { from, species })));
    assert.equal(dog, cat, from);
    assert.equal(dog, ferret, from);
  }
  for (const from of ['eu', 'listed', 'unlisted', 'ciom']) assert.equal(shown('pet-travel-document-checklist', 'species', { from }), true, from);
});
