// December 2026: the motorway vignette checker counts the annual vignettes of
// Austria, Switzerland and Hungary by the dates they are valid, when the first
// day on vignette roads is given. Expected values are worked out by hand from
// the official pages read on 27 December 2026, quoted next to each test; the
// results without a first day were recorded before the change.
//   ASFINAG (help.asfinag.at): "Jahres-Vignette: Gilt 14 Monate vom 1. Dezember des
//     Vorjahres bis einschließlich 31. Jänner des Folgejahres. Beispiel: Die
//     Jahres-Vignette 2026 gilt von 01.12.2025 bis 31.01.2027."
//   FOCBS (bazg.admin.ch): "From 1 December of the year prior to that shown on the
//     vignette through to 31 January of the year following that on the vignette
//     (14 months)."; "Switzerland does not have a short-stay vignette."
//   Nemzeti Útdíjfizetési Szolgáltató (nemzetiutdij.hu): "annual : valid from the time
//     of purchase (from the first day of the current year in case of pre-purchase)
//     until midnight on 31 January of the year following the reference year;"
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { isShown } from '../lib/tools-engine/form-state.js';
import { exampleResults } from '../lib/tools-engine/examples.js';
import { FIELD_VISIBILITY } from '../lib/tools-engine/field-visibility.js';
import { MESSAGES } from '../lib/tools-engine/format.js';
import { MESSAGES_L10N } from '../lib/tools-engine/i18n/ui.js';
import { LOCALE_PACKS } from '../lib/tools-engine/i18n/client.js';
import { dfVignette, dfVignettePeriod, dfVignetteSureDays, DF_VIGNETTES, DF_VIGNETTE_PERIODS } from '../lib/tools-engine/families/datafacts/engines.js';

const SLUG = 'motorway-vignette-checker';
const tool = engineToolBySlug(SLUG);
const COUNTRIES = ['at', 'ch', 'cz', 'si', 'hu', 'sk'];
const VEHICLES = ['car', 'moto'];
const iso = (day) => new Date(day * 86400000).toISOString().slice(0, 10);
const runRaw = (input) => runTool(tool, { ...resolveDefaults(tool, { today: '2027-01-02', localZone: 'UTC' }), ...input });
const run = (input) => {
  const r = runRaw(input);
  assert.equal(r.ok, true, `${JSON.stringify(input)}: ${r.errorCode} ${r.field}`);
  return r;
};
const plan = (r) => r.values.plan.map((p) => `${p.pass}x${p.count}${p.from ? ` ${p.from} to ${p.to}` : ''}`);

test('vignette periods: the annual vignette of each year, as the official pages give it', () => {
  const period = (country, year) => { const p = dfVignettePeriod(country, year); return `${iso(p.from)} to ${iso(p.to)}`; };
  // The ASFINAG example: the 2026 vignette is valid from 1 December 2025 to 31 January 2027.
  assert.equal(period('at', 2026), '2025-12-01 to 2027-01-31');
  assert.equal(period('at', 2027), '2026-12-01 to 2028-01-31');
  assert.equal(period('ch', 2028), '2027-12-01 to 2029-01-31');
  assert.equal(period('hu', 2027), '2027-01-01 to 2028-01-31');
  assert.deepEqual(Object.keys(DF_VIGNETTE_PERIODS), ['at', 'ch', 'hu']);
  // One vignette is sure to cover 63 days in Austria and Switzerland: from 30 November, the day before the next
  // vignette starts, to 31 January (1 + 31 + 31 days). In Hungary 32: from 31 December to 31 January (1 + 31).
  assert.deepEqual(['at', 'ch', 'hu'].map(dfVignetteSureDays), [63, 63, 32]);
});

test('vignettes: the reviewer example, 30 November 2027 to 1 February 2028 in Switzerland, needs two vignettes', () => {
  // 1 day in November, 31 in December, 31 in January and 1 in February: 64 days. The 2027 vignette ends on
  // 31 January 2028 and the 2028 vignette starts on 1 December 2027, so neither holds both ends: CHF 80.
  for (const vehicle of VEHICLES) {
    const r = run({ country: 'ch', vehicle, days: 64, firstDay: '2027-11-30' });
    assert.equal(r.values.total, 80, vehicle);
    assert.equal(r.values.passes, 2);
    assert.deepEqual(plan(r), ['yChx1 2026-12-01 to 2028-01-31', 'yChx1 2027-12-01 to 2029-01-31']);
    // No single vignette covers the trip, so the single pass and the saving are left out.
    assert.equal(r.values.singlePass, null);
    assert.equal(r.values.saving, null);
    assert.deepEqual(r.warnings, []);
    assert.ok(r.assumptions.some((a) => /1 December of the year before its year to 31 January of the year after/.test(a)));
    assert.ok(r.assumptions.some((a) => /2028 or later are priced at the 2027 rates/.test(a)));
  }
  // Without the first day the result stays one vignette, with the warning.
  const r = run({ country: 'ch', days: 64 });
  assert.equal(r.values.total, 40);
  assert.deepEqual(r.warnings, ['vignette_period_dec_jan']);
  // The worked example on the page shows the same.
  const ex = exampleResults(tool, null).find((e) => e.id === 'ch-two-years');
  assert.equal(ex.ok, true);
  assert.equal(ex.resultText, 'Cheapest cost for the trip (local currency): 80');
  assert.match(ex.inputText, /First day on vignette roads \(optional\): Tue 30 Nov 2027/);
});

test('vignettes: a trip inside one period needs one annual vignette', () => {
  // 30 November 2027 to 31 January 2028 is 63 days and 1 December 2027 to 31 January 2028 is 62: both inside the
  // 2027 Swiss vignette. Where two vignettes would do, the earlier year is chosen: its price is published.
  for (const [firstDay, days] of [['2027-11-30', 63], ['2027-12-01', 62], ['2027-02-01', 365]]) {
    const r = run({ country: 'ch', days, firstDay });
    assert.equal(r.values.total, 40, firstDay);
    assert.deepEqual(plan(r), ['yChx1 2026-12-01 to 2028-01-31'], firstDay);
    assert.equal(r.values.singlePass, 'yCh');
  }
  // Austria, 365 days from 1 February 2027 (to 31 January 2028) or from 15 January 2027 (to 14 January 2028):
  // the 2027 vignette, EUR 108.90, as without the first day.
  for (const firstDay of ['2027-02-01', '2027-01-15']) {
    const r = run({ country: 'at', days: 365, firstDay });
    assert.equal(r.values.total, 108.9, firstDay);
    assert.deepEqual(plan(r), ['yx1 2026-12-01 to 2028-01-31']);
    assert.deepEqual([r.values.singlePass, r.values.single, r.values.wait], ['y', 108.9, 'atWait']);
    assert.ok(!r.assumptions.some((a) => /2028 or later/.test(a)), 'the 2027 vignette has its 2027 price');
  }
  // From 1 December 2027 the 2028 vignette (1 December 2027 to 31 January 2029) holds 365 days, to 29 November 2028.
  const dec = run({ country: 'at', days: 365, firstDay: '2027-12-01' });
  assert.equal(dec.values.total, 108.9);
  assert.deepEqual(plan(dec), ['yx1 2027-12-01 to 2029-01-31']);
  // Hungary, 365 days from 1 February 2027, to 31 January 2028: the 2027 vignette, HUF 62,560.
  const hu = run({ country: 'hu', days: 365, firstDay: '2027-02-01' });
  assert.equal(hu.values.total, 62560);
  assert.deepEqual(plan(hu), ['yx1 2027-01-01 to 2028-01-31']);
  // A shorter trip inside one period: the short passes stay cheapest, as without the first day.
  const at100 = run({ country: 'at', days: 100, firstDay: '2027-03-01' });
  const at100plain = run({ country: 'at', days: 100 });
  assert.deepEqual([at100.values.total, plan(at100), at100.values.singlePass, at100.values.saving], [65.2, ['m2x2'], 'y', 43.7]);
  assert.deepEqual([at100plain.values.total, plan(at100plain)], [65.2, ['m2x2']]);
});

test('vignettes: a long trip in Austria where the cheapest mix changes', () => {
  // 365 days from 1 March 2027 end on 28 February 2028 (2028 is a leap year). The 2027 vignette covers the days
  // to 31 January 2028; the 28 days of February 2028 cost one 2 month vignette (32.60, against 39.00 for three
  // 10 day ones): 108.90 + 32.60 = 141.50, where the 365 day count gave 108.90.
  const car = run({ country: 'at', days: 365, firstDay: '2027-03-01' });
  assert.equal(car.values.total, 141.5);
  assert.deepEqual(plan(car), ['yx1 2026-12-01 to 2028-01-31', 'm2x1']);
  assert.deepEqual([car.values.singlePass, car.values.saving], [null, null]);
  assert.equal(run({ country: 'at', days: 365 }).values.total, 108.9);
  // Motorcycle: 43.50 + 13.00 = 56.50.
  assert.equal(run({ country: 'at', vehicle: 'moto', days: 365, firstDay: '2027-03-01' }).values.total, 56.5);
  // 200 days from 1 November 2027 end on 18 May 2028 (30 + 31 + 31 + 29 + 31 + 30 + 18). The 2027 vignette ends on
  // 31 January and the 2028 one leaves November 2027 uncovered (108.90 + 32.60 = 141.50). A 2 month vignette runs
  // to the same date two months later (ASFINAG: "Gültigkeitsbeginn 10.11.2026 -> letzter Gültigkeitstag
  // 10.01.2027"): 1 November 2027 to 1 January 2028 (62 days), 2 January to 2 March 2028 (61), 3 March to 3 May
  // 2028 (62), then 4 to 18 May (15 days) with two 10 day vignettes: 3 x 32.60 + 2 x 13.00 = 123.80, where the 365
  // day count gave one annual vignette at 108.90.
  const late = run({ country: 'at', days: 200, firstDay: '2027-11-01' });
  assert.equal(late.values.total, 123.8);
  assert.deepEqual(plan(late), ['m2x3', 'd10x2']);
  assert.equal(run({ country: 'at', days: 200 }).values.total, 108.9);
  // Hungary: 365 days from 31 December 2027 (to 29 December 2028) take a day vignette for 31 December and the 2028
  // vignette (1 January 2028 to 31 January 2029): 5,630 + 62,560 = 68,190.
  const hu = run({ country: 'hu', days: 365, firstDay: '2027-12-31' });
  assert.equal(hu.values.total, 68190);
  assert.deepEqual(plan(hu), ['yx1 2028-01-01 to 2029-01-31', 'd1x1']);
  // 365 days from 1 March 2027 in Hungary: the 2027 vignette and one month for February 2028 (28 days):
  // 62,560 + 11,320 = 73,880.
  assert.equal(run({ country: 'hu', days: 365, firstDay: '2027-03-01' }).values.total, 73880);
});

// Days a pass of calendar months lasts from a day (counted from 1 January 1970), worked out here from the date
// itself: to the same day number `months` months later, or to the last day of that month, both days included.
const monthsLength = (day, months) => {
  const [y, m, d] = new Date(day * 86400000).toISOString().slice(0, 10).split('-').map(Number);
  const k = m - 1 + months, yy = y + Math.floor(k / 12), mo = k % 12;
  const leap = yy % 4 === 0 && (yy % 100 !== 0 || yy % 400 === 0);
  const length = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mo];
  return Date.UTC(yy, mo, Math.min(d, length)) / 86400000 - day + 1;
};

test('vignettes: a 2 month pass in Austria and a monthly pass in Hungary run to the same date', () => {
  // ASFINAG, read on 27 December 2026: "Gilt zwei Monate ab dem gewählten Gültigkeitsbeginn. Beispiel:
  // Gültigkeitsbeginn 10.11.2026 -> letzter Gültigkeitstag 10.01.2027". The shortest such window is 60 days
  // (1 January to 1 March, or 31 December to the end of February).
  const at = (days, firstDay) => { const r = run({ country: 'at', days, firstDay }); return [r.values.total, plan(r)]; };
  assert.deepEqual(at(60), [32.6, ['m2x1']]);
  assert.deepEqual(at(62, '2027-11-10'), [32.6, ['m2x1']]);
  assert.deepEqual(at(63, '2027-11-10'), [42.4, ['m2x1', 'd1x1']]);
  assert.equal(run({ country: 'at', days: 62, firstDay: '2027-11-10' }).values.singlePass, 'm2');
  // nemzetiutdij.hu, read on 27 December 2026: "monthly : valid from the starting day until the 24th hour of the
  // same day (by number) in the following month/until midnight on the last day of the month". The shortest such
  // window is 29 days (31 January to 28 February, or 1 February to 1 March).
  const hu = (days, firstDay) => { const r = run({ country: 'hu', days, firstDay }); return [r.values.total, plan(r)]; };
  assert.deepEqual(hu(29), [11320, ['m1x1']]);
  assert.deepEqual(hu(32, '2027-03-15'), [11320, ['m1x1']]);
  assert.deepEqual(hu(33, '2027-03-15'), [16950, ['m1x1', 'd1x1']]);
  assert.deepEqual(hu(29, '2027-01-31'), [11320, ['m1x1']]);
  assert.deepEqual(hu(30, '2027-01-31'), [16950, ['m1x1', 'd1x1']]);
  assert.deepEqual(hu(30, '2028-01-31'), [11320, ['m1x1']], '2028 is a leap year: to 29 February');
  // 365 days from 1 December 2027: one month to 1 January 2028, then the 2028 vignette from 1 January 2028 to
  // 31 January 2029: 11,320 + 62,560 = 73,880.
  assert.deepEqual(hu(365, '2027-12-01'), [73880, ['yx1 2028-01-01 to 2029-01-31', 'm1x1']]);
  const dated = run({ country: 'hu', days: 32, firstDay: '2027-03-15' });
  assert.ok(dated.assumptions.some((a) => /same date one or two months later/.test(a)));
  assert.ok(tool.method.some((m) => /Hungarian month 29 days/.test(m) && /Austrian two months 60 days/.test(m)));
});

test('vignettes: with a first day the cheapest cover equals a forward search, for 400 trips', () => {
  // The forward search covers the first day not yet covered, either with a short pass that starts on it or with
  // an annual vignette whose period holds it, and keeps the cheapest way on. It shares no code with the engine
  // but the periods.
  const forward = (country, vehicle, days, firstDay) => {
    const list = DF_VIGNETTES[country][vehicle];
    const yearly = list.find((p) => p.id === DF_VIGNETTE_PERIODS[country].pass);
    const start = Date.parse(`${firstDay}T00:00:00Z`) / 86400000;
    const memo = new Map();
    const best = (i) => {
      if (i >= days) return 0;
      if (!memo.has(i)) {
        let b = Infinity;
        for (const p of list) if (p !== yearly) b = Math.min(b, Math.round(p.price * 100) + best(i + (p.months ? monthsLength(start + i, p.months) : p.days)));
        const y = new Date((start + i) * 86400000).getUTCFullYear();
        for (const year of [y - 1, y, y + 1].filter((x) => x >= 2027)) {
          const w = dfVignettePeriod(country, year);
          if (w.from <= start + i && start + i <= w.to) b = Math.min(b, Math.round(yearly.price * 100) + best(w.to - start + 1));
        }
        memo.set(i, b);
      }
      return memo.get(i);
    };
    return best(0) / 100;
  };
  let seed = 7;
  const next = (k) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % k; };
  for (let k = 0; k < 400; k += 1) {
    const country = ['at', 'ch', 'hu'][next(3)];
    const vehicle = VEHICLES[next(2)];
    const days = 1 + next(365);
    const firstDay = iso(Date.parse('2027-01-01T00:00:00Z') / 86400000 + next(730));
    const r = run({ country, vehicle, days, firstDay });
    const label = `${country} ${vehicle} ${days} from ${firstDay}`;
    assert.equal(r.values.total, forward(country, vehicle, days, firstDay), label);
    assert.equal(Math.round(r.values.plan.reduce((s, p) => s + p.subtotal * 100, 0)), Math.round(r.values.total * 100), label);
  }
});

// Recorded with the tool before the change (no first day input then): total, passes, cheapest single pass and its
// price, annual price, saving, waiting period and plan; a hyphen stands for an empty value. Five rows were updated
// on 28 December 2026, when the Austrian 2 month pass became at least 60 days (was 59) and the Hungarian monthly
// pass at least 29 (was 28): at car 60, at moto 60, hu car 59, hu moto 59 and hu moto 200.
const BEFORE = {
  'at car 1': '9.8 1 d1 9.8 108.9 - - d1x1',
  'at car 7': '13 1 d10 13 108.9 - - d10x1',
  'at car 25': '32.6 1 m2 32.6 108.9 - atWait m2x1',
  'at car 59': '32.6 1 m2 32.6 108.9 - atWait m2x1',
  'at car 60': '32.6 1 m2 32.6 108.9 - atWait m2x1',
  'at car 64': '45.6 2 y 108.9 108.9 63.3 atWait m2x1+d10x1',
  'at car 100': '65.2 2 y 108.9 108.9 43.7 atWait m2x2',
  'at car 200': '108.9 1 y 108.9 108.9 - atWait yx1',
  'at car 365': '108.9 1 y 108.9 108.9 - atWait yx1',
  'at moto 1': '3.9 1 d1 3.9 43.5 - - d1x1',
  'at moto 7': '5.2 1 d10 5.2 43.5 - - d10x1',
  'at moto 25': '13 1 m2 13 43.5 - atWait m2x1',
  'at moto 59': '13 1 m2 13 43.5 - atWait m2x1',
  'at moto 60': '13 1 m2 13 43.5 - atWait m2x1',
  'at moto 64': '18.2 2 y 43.5 43.5 25.3 atWait m2x1+d10x1',
  'at moto 100': '26 2 y 43.5 43.5 17.5 atWait m2x2',
  'at moto 200': '43.5 1 y 43.5 43.5 - atWait yx1',
  'at moto 365': '43.5 1 y 43.5 43.5 - atWait yx1',
  'ch car 1': '40 1 yCh 40 40 - - yChx1',
  'ch car 7': '40 1 yCh 40 40 - - yChx1',
  'ch car 25': '40 1 yCh 40 40 - - yChx1',
  'ch car 59': '40 1 yCh 40 40 - - yChx1',
  'ch car 60': '40 1 yCh 40 40 - - yChx1',
  'ch car 64': '40 1 yCh 40 40 - - yChx1',
  'ch car 100': '40 1 yCh 40 40 - - yChx1',
  'ch car 200': '40 1 yCh 40 40 - - yChx1',
  'ch car 365': '40 1 yCh 40 40 - - yChx1',
  'ch moto 1': '40 1 yCh 40 40 - - yChx1',
  'ch moto 7': '40 1 yCh 40 40 - - yChx1',
  'ch moto 25': '40 1 yCh 40 40 - - yChx1',
  'ch moto 59': '40 1 yCh 40 40 - - yChx1',
  'ch moto 60': '40 1 yCh 40 40 - - yChx1',
  'ch moto 64': '40 1 yCh 40 40 - - yChx1',
  'ch moto 100': '40 1 yCh 40 40 - - yChx1',
  'ch moto 200': '40 1 yCh 40 40 - - yChx1',
  'ch moto 365': '40 1 yCh 40 40 - - yChx1',
  'cz car 1': '230 1 d1 230 2570 - - d1x1',
  'cz car 7': '300 1 d10 300 2570 - - d10x1',
  'cz car 25': '480 1 d30 480 2570 - - d30x1',
  'cz car 59': '960 2 y 2570 2570 1610 - d30x2',
  'cz car 60': '960 2 y 2570 2570 1610 - d30x2',
  'cz car 64': '1260 3 y 2570 2570 1310 - d30x2+d10x1',
  'cz car 100': '1740 4 y 2570 2570 830 - d30x3+d10x1',
  'cz car 200': '2570 1 y 2570 2570 - - yx1',
  'cz car 365': '2570 1 y 2570 2570 - - yx1',
  'cz moto 1': '0 0 - - - - - -',
  'cz moto 7': '0 0 - - - - - -',
  'cz moto 25': '0 0 - - - - - -',
  'cz moto 59': '0 0 - - - - - -',
  'cz moto 60': '0 0 - - - - - -',
  'cz moto 64': '0 0 - - - - - -',
  'cz moto 100': '0 0 - - - - - -',
  'cz moto 200': '0 0 - - - - - -',
  'cz moto 365': '0 0 - - - - - -',
  'si car 1': '16 1 w7 16 117.5 - - w7x1',
  'si car 7': '16 1 w7 16 117.5 - - w7x1',
  'si car 25': '32 1 m1 32 117.5 - - m1x1',
  'si car 59': '80 3 y 117.5 117.5 37.5 - m1x2+w7x1',
  'si car 60': '80 3 y 117.5 117.5 37.5 - m1x2+w7x1',
  'si car 64': '96 3 y 117.5 117.5 21.5 - m1x3',
  'si car 100': '117.5 1 y 117.5 117.5 - - yx1',
  'si car 200': '117.5 1 y 117.5 117.5 - - yx1',
  'si car 365': '117.5 1 y 117.5 117.5 - - yx1',
  'si moto 1': '8 1 w7 8 58.7 - - w7x1',
  'si moto 7': '8 1 w7 8 58.7 - - w7x1',
  'si moto 25': '32 1 m6 32 58.7 - - m6x1',
  'si moto 59': '32 1 m6 32 58.7 - - m6x1',
  'si moto 60': '32 1 m6 32 58.7 - - m6x1',
  'si moto 64': '32 1 m6 32 58.7 - - m6x1',
  'si moto 100': '32 1 m6 32 58.7 - - m6x1',
  'si moto 200': '56 4 y 58.7 58.7 2.7 - m6x1+w7x3',
  'si moto 365': '58.7 1 y 58.7 58.7 - - yx1',
  'hu car 1': '5630 1 d1 5630 62560 - - d1x1',
  'hu car 7': '6990 1 d10 6990 62560 - - d10x1',
  'hu car 25': '11320 1 m1 11320 62560 - - m1x1',
  'hu car 59': '28270 3 y 62560 62560 34290 - m1x2+d1x1',
  'hu car 60': '29630 3 y 62560 62560 32930 - m1x2+d10x1',
  'hu car 64': '29630 3 y 62560 62560 32930 - m1x2+d10x1',
  'hu car 100': '45280 4 y 62560 62560 17280 - m1x4',
  'hu car 200': '62560 1 y 62560 62560 - - yx1',
  'hu car 365': '62560 1 y 62560 62560 - - yx1',
  'hu moto 1': '2810 1 d1 2810 62560 - - d1x1',
  'hu moto 7': '3490 1 d10 3490 62560 - - d10x1',
  'hu moto 25': '5660 1 m1 5660 62560 - - m1x1',
  'hu moto 59': '14130 3 y 62560 62560 48430 - m1x2+d1x1',
  'hu moto 60': '14810 3 y 62560 62560 47750 - m1x2+d10x1',
  'hu moto 64': '14810 3 y 62560 62560 47750 - m1x2+d10x1',
  'hu moto 100': '22640 4 y 62560 62560 39920 - m1x4',
  'hu moto 200': '39620 7 y 62560 62560 22940 - m1x7',
  'hu moto 365': '62560 1 y 62560 62560 - - yx1',
  'sk car 1': '8.1 1 d1 8.1 90 - - d1x1',
  'sk car 7': '10.8 1 d10 10.8 90 - - d10x1',
  'sk car 25': '17.1 1 d30 17.1 90 - - d30x1',
  'sk car 59': '34.2 2 y 90 90 55.8 - d30x2',
  'sk car 60': '34.2 2 y 90 90 55.8 - d30x2',
  'sk car 64': '45 3 y 90 90 45 - d30x2+d10x1',
  'sk car 100': '62.1 4 y 90 90 27.9 - d30x3+d10x1',
  'sk car 200': '90 1 y 90 90 - - yx1',
  'sk car 365': '90 1 y 90 90 - - yx1',
  'sk moto 1': '0 0 - - - - - -',
  'sk moto 7': '0 0 - - - - - -',
  'sk moto 25': '0 0 - - - - - -',
  'sk moto 59': '0 0 - - - - - -',
  'sk moto 60': '0 0 - - - - - -',
  'sk moto 64': '0 0 - - - - - -',
  'sk moto 100': '0 0 - - - - - -',
  'sk moto 200': '0 0 - - - - - -',
  'sk moto 365': '0 0 - - - - - -',
};
const ASSUMED = ['Passes are counted by the shortest time they can last; a yearly pass is valid for the calendar period the operator sets.', 'Prices are those of the official operator; resellers may add fees.'];
const EXEMPT = ['Motorcycles do not need a vignette in this country; the vignette covers two-track vehicles.'];
const KEYS = ['cur', 'shop', 'total', 'needed', 'passes', 'single', 'singlePass', 'annual', 'saving', 'plan', 'wait'];
const compact = (v) => [v.total, v.passes, v.singlePass, v.single, v.annual, v.saving, v.wait, v.plan.map((p) => `${p.pass}x${p.count}`).join('+') || null].map((x) => (x === null ? '-' : x)).join(' ');

test('vignettes: without a first day every result stays as before, for every country and vehicle', () => {
  for (const [key, want] of Object.entries(BEFORE)) {
    const [country, vehicle, days] = key.split(' ');
    const plain = run({ country, vehicle, days: Number(days) });
    assert.equal(compact(plain.values), want, key);
    assert.deepEqual(Object.keys(plain.values), KEYS, key);
    assert.deepEqual(plain.assumptions, plain.values.needed === 'no' ? EXEMPT : ASSUMED, key);
    for (const row of plain.values.plan) assert.deepEqual(Object.keys(row), ['pass', 'count', 'price', 'subtotal'], key);
    // An empty first day, however the form sends it, changes nothing.
    for (const firstDay of ['', null, undefined]) assert.deepEqual(run({ country, vehicle, days: Number(days), firstDay }), plain, `${key} ${firstDay}`);
  }
  // Every value and assumption of the 156 results recorded before the change (13 trip lengths), as one digest.
  // Updated on 28 December 2026 for the calendar month passes (2 months at least 60 days in Austria, a month at
  // least 29 days in Hungary); exactly eight results changed, each to a cheaper or equal cover: at car 60 and at
  // moto 60 (one 2 month pass), hu car 30 and hu moto 30 (a month and a day), hu car 59 and hu moto 59 (two months
  // and a day), hu moto 200 (seven months) and hu moto 300 (ten months and a 10 day pass).
  const all = [];
  for (const country of COUNTRIES) for (const vehicle of VEHICLES) for (const days of [1, 7, 10, 25, 30, 45, 59, 60, 64, 100, 200, 300, 365]) {
    const r = run({ country, vehicle, days });
    all.push([`${country} ${vehicle} ${days}`, r.values, r.assumptions]);
  }
  assert.equal(createHash('sha256').update(JSON.stringify(all)).digest('hex'), '2fdd25975ca5a1dfc4f1a8772893399c05f86d1a5f2d7b40bc24489076a9c7b5');
});

test('vignettes: without a first day, a warning names the period once one annual vignette may not cover the trip', () => {
  const warn = (country, vehicle, days) => run({ country, vehicle, days }).warnings;
  for (const vehicle of VEHICLES) {
    for (const country of ['at', 'ch']) {
      assert.deepEqual(warn(country, vehicle, 63), [], `${country} ${vehicle} 63`);
      assert.deepEqual(warn(country, vehicle, 64), ['vignette_period_dec_jan'], `${country} ${vehicle} 64`);
      assert.deepEqual(warn(country, vehicle, 365), ['vignette_period_dec_jan']);
    }
    assert.deepEqual(warn('hu', vehicle, 32), [], `hu ${vehicle} 32`);
    assert.deepEqual(warn('hu', vehicle, 33), ['vignette_period_jan_jan'], `hu ${vehicle} 33`);
    assert.deepEqual(warn('hu', vehicle, 365), ['vignette_period_jan_jan']);
    // Czechia, Slovakia and Slovenia count the yearly vignette from the day the buyer picks: no warning.
    for (const country of ['cz', 'si', 'sk']) for (const days of [1, 64, 365]) assert.deepEqual(warn(country, vehicle, days), [], `${country} ${vehicle} ${days}`);
  }
  // Every recorded result: the warning appears exactly from 64 days (Austria, Switzerland) or 33 days (Hungary).
  for (const key of Object.keys(BEFORE)) {
    const [country, vehicle, days] = key.split(' ');
    const d = Number(days);
    const want = ['at', 'ch'].includes(country) && d >= 64 ? ['vignette_period_dec_jan'] : country === 'hu' && d >= 33 ? ['vignette_period_jan_jan'] : [];
    assert.deepEqual(warn(country, vehicle, d), want, key);
  }
  // With the first day the periods are counted, so there is nothing to warn about.
  assert.deepEqual(run({ country: 'at', days: 365, firstDay: '2027-03-01' }).warnings, []);
  assert.deepEqual(run({ country: 'hu', days: 365, firstDay: '2027-03-01' }).warnings, []);
  // The messages name the period and the day counts worked out above, in every pack language.
  assert.match(MESSAGES.vignette_period_dec_jan, /1 December of the year before its year to 31 January of the year after/);
  assert.match(MESSAGES.vignette_period_dec_jan, /only 63 days, so a trip of 64 days or more/);
  assert.match(MESSAGES.vignette_period_jan_jan, /1 January of its year, or from the day you buy it, to 31 January of the next year/);
  assert.match(MESSAGES.vignette_period_jan_jan, /only 32 days, so a trip of 33 days or more/);
  const DASHES = /[\u2010-\u2015\u2212\uFE58\uFE63\uFF0D]/;
  for (const code of ['vignette_period_dec_jan', 'vignette_period_jan_jan', 'vignette_first_day_too_early']) {
    for (const lang of Object.keys(LOCALE_PACKS)) {
      const m = MESSAGES_L10N[lang][code];
      assert.ok(m && m !== MESSAGES[code] && !DASHES.test(m), `${lang} ${code}`);
      const counts = { vignette_period_dec_jan: ['63', '64'], vignette_period_jan_jan: ['32', '33'], vignette_first_day_too_early: ['2027'] }[code];
      for (const n of counts) assert.ok(m.includes(n), `${lang} ${code} ${n}`);
    }
  }
});

test('vignettes: the first day is asked only where the annual vignette runs for fixed dates', () => {
  const field = tool.inputs.find((f) => f.name === 'firstDay');
  // Optional, under More options, empty by default: no date stands in for it.
  assert.deepEqual([field.type, field.required, field.advanced, field.default], ['date', false, true, undefined]);
  assert.equal(resolveDefaults(tool, { today: '2027-01-02', localZone: 'UTC' }).firstDay, undefined);
  assert.deepEqual(FIELD_VISIBILITY[SLUG].firstDay, ['country', 'at', 'ch', 'hu']);
  const days = [7, 64, 365];
  const dates = ['2027-01-15', '2027-03-01', '2027-11-30', '2028-06-01', '2026-06-01', '2020-01-01'];
  for (const country of COUNTRIES) {
    for (const vehicle of VEHICLES) {
      const state = { ...resolveDefaults(tool, { today: '2027-01-02', localZone: 'UTC' }), country, vehicle };
      const shownHere = isShown(field, state);
      assert.equal(shownHere, ['at', 'ch', 'hu'].includes(country), `${country} ${vehicle}`);
      // What the reader sees: the result or the error, the warnings and the assumptions.
      const seen = (input) => { const r = runRaw(input); return JSON.stringify([r.ok, r.errorCode, r.values, r.warnings, r.assumptions]); };
      const changes = days.some((d) => dates.some((firstDay) => seen({ country, vehicle, days: d, firstDay }) !== seen({ country, vehicle, days: d })));
      // Hidden, it changes nothing (even a date before 2027); shown, it matters.
      assert.equal(changes, shownHere, `${country} ${vehicle}`);
    }
  }
  // The date columns of the plan show only when a row has a date, that is with a first day.
  const cols = tool.output.table.columns.filter((c) => c.path === 'from' || c.path === 'to');
  assert.deepEqual(cols.map((c) => [c.path, c.format, c.hideEmpty]), [['from', 'isoDate', true], ['to', 'isoDate', true]]);
  // The worked examples list no input their own mode hides.
  for (const ex of tool.examples) if ('firstDay' in ex.input) assert.ok(['at', 'ch', 'hu'].includes(ex.input.country), ex.id);
});

test('vignettes: a first day before 1 January 2027 is refused where the prices of 2027 would not apply', () => {
  for (const country of ['at', 'ch', 'hu']) {
    const r = runRaw({ country, days: 7, firstDay: '2026-12-31' });
    assert.deepEqual([r.ok, r.errorCode, r.field], [false, 'vignette_first_day_too_early', 'firstDay'], country);
    assert.equal(run({ country, days: 7, firstDay: '2027-01-01' }).ok, true);
  }
  assert.match(MESSAGES.vignette_first_day_too_early, /from 1 January 2027/);
  // Called directly, the engine checks the date itself.
  assert.throws(() => dfVignette({ country: 'at', vehicle: 'car', days: 7, firstDay: '2027-02-30' }), (e) => e.code === 'invalid_date' && e.field === 'firstDay');
  assert.equal(dfVignette({ country: 'cz', vehicle: 'car', days: 7, firstDay: '2027-02-30' }).values.total, 300);
});
