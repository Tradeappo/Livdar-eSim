// Family health: engine values checked by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  hlBmi, hlBmiCategory, hlBmr, hlTdee, hlBodyFat, hlAceCategory, hlIdealWeight, hlDueDate, hlPregnancyWeek,
  hlOvulation, hlHeartRate, hlWater, hlCaloriesBurned, hlBodySurface, hlFeetInches, HL_ACTIVITIES,
} from '../lib/tools-engine/families/health/engines.js';
import { TOOLS } from '../lib/tools-engine/families/health/tools.js';
import { runTool } from '../lib/tools-engine/run.js';

const code = (c, field) => (e) => e.code === c && e.field === field;
const tool = (slug) => TOOLS().find((t) => t.slug === slug);

test('health tools: BLOCKED (owner rule for medical tools), riskClass health, no domain review recorded, general information limits', () => {
  const tools = TOOLS();
  assert.equal(tools.length, 12);
  for (const t of tools) {
    assert.equal(t.status, 'BLOCKED', t.slug);
    assert.match(t.blocked, /qualified health professional/, t.slug);
    assert.equal(t.riskClass, 'health', t.slug);
    assert.notEqual(t.domainReview, true, t.slug);
    assert.match(t.limits[0], /not medical advice/);
    assert.match(t.limits[0], /not for diagnosis, pregnancy care, eating disorders or treatment decisions/);
    assert.ok(t.limits.some((l) => /doctor|midwife/.test(l)), `${t.slug}: when to see a doctor`);
  }
});

// ---- BMI ----

test('bmi: metric and US, WHO category, range for the height', () => {
  // 70 / 1.7² = 24.22; 18.5 x 2.89 = 53.47; 24.9 x 2.89 = 71.96
  const v = hlBmi({ units: 'metric', height: 170, weight: 70 }).values;
  assert.deepEqual([v.bmi, v.category, v.healthyMin, v.healthyMax, v.bmiPrime], [24.2, 'normal', { n: 53.5, u: 'kg' }, { n: 72, u: 'kg' }, 0.97]);
  assert.equal(v.height, '170 cm (5 ft 6.9 in)');
  // 703 x 154 / 67² = 24.12
  const u = hlBmi({ units: 'us', height: 67, weight: 154 }).values;
  assert.deepEqual([u.bmi, u.category, u.height], [24.1, 'normal', '5 ft 7 in (170.2 cm)']);
  assert.equal(u.healthyMin.u, 'lb');
  assert.equal(hlBmi({ units: 'metric', height: 185, weight: 95 }).values.bmi, 27.8);
  assert.deepEqual(v.table.map((r) => r.category), ['under', 'normal', 'pre', 'ob1', 'ob2', 'ob3']);
  assert.deepEqual([v.table[0].weightFrom, v.table[5].weightTo, v.table[2].bmiTo], [null, null, 29.9]);
});

test('bmi: WHO cut-off points on the rounded value', () => {
  assert.deepEqual([18.4, 18.5, 24.9, 25, 29.9, 30, 34.9, 35, 39.9, 40, 55].map(hlBmiCategory),
    ['under', 'normal', 'normal', 'pre', 'pre', 'ob1', 'ob1', 'ob2', 'ob2', 'ob3', 'ob3']);
  assert.equal(hlFeetInches(182.88), '6 ft 0 in');
});

test('bmi: bad input', () => {
  assert.throws(() => hlBmi({ units: 'metric', height: 80, weight: 70 }), code('below_min', 'height'));
  assert.throws(() => hlBmi({ units: 'us', height: 120, weight: 150 }), code('above_max', 'height'));
  assert.throws(() => hlBmi({ units: 'metric', height: 170, weight: 400 }), code('above_max', 'weight'));
  assert.throws(() => hlBmi({ units: 'stone', height: 170, weight: 70 }), code('invalid_option', 'units'));
  assert.throws(() => hlBmi({ units: 'metric', weight: 70 }), code('required', 'height'));
});

// ---- BMR and TDEE ----

test('bmr: Mifflin-St Jeor and Harris-Benedict revised', () => {
  // 650 + 1031.25 - 175 - 161 = 1345.25; 447.593 + 601.055 + 511.17 - 151.55 = 1408.27
  const w = hlBmr({ units: 'metric', sex: 'female', age: 35, height: 165, weight: 65 }).values;
  // kJ from the unrounded 1,345.25 kcal: 1,345.25 x 4.184 = 5,628.53 (not 1,345 x 4.184 = 5,627.48)
  assert.deepEqual([w.mifflin, w.harris, w.difference, w.mifflinKj, w.perHour], [1345, 1408, 63, 5629, 56]);
  // 800 + 1125 - 200 + 5 = 1730; 88.362 + 1071.76 + 863.82 - 227.08 = 1796.86
  const m = hlBmr({ units: 'metric', sex: 'male', age: 40, height: 180, weight: 80 }).values;
  assert.deepEqual([m.mifflin, m.harris], [1730, 1797]);
  assert.throws(() => hlBmr({ units: 'metric', sex: 'male', age: 17, height: 180, weight: 80 }), code('below_min', 'age'));
  assert.throws(() => hlBmr({ units: 'metric', sex: 'x', age: 40, height: 180, weight: 80 }), code('invalid_option', 'sex'));
});

test('tdee: BMR x FAO/WHO/UNU PAL', () => {
  const v = hlTdee({ units: 'metric', sex: 'female', age: 35, height: 165, weight: 65, activity: 'p153' }).values;
  // 1345.25 x 1.53 = 2058.2; x 1.76 = 2367.6
  // kJ from the unrounded energy (2,058.2 kcal x 4.184), as the BMR tool converts.
  assert.deepEqual([v.tdee, v.bmr, v.pal, v.activityKcal, v.tdeeKj], [2058, 1345, 1.53, 713, 8612]);
  assert.deepEqual(v.table.map((r) => r.kcal), [1883, 2058, 2368, 2691, 3027, 3229]);
  assert.equal(hlTdee({ units: 'metric', sex: 'female', age: 35, height: 165, weight: 65, activity: 'custom', palCustom: 2 }).values.tdee, 2691);
  assert.throws(() => hlTdee({ units: 'metric', sex: 'female', age: 35, height: 165, weight: 65, activity: 'custom', palCustom: 3 }), code('above_max', 'palCustom'));
  assert.throws(() => hlTdee({ units: 'metric', sex: 'female', age: 35, height: 165, weight: 65, activity: 'p300' }), code('invalid_option', 'activity'));
});

// ---- Body fat ----

test('body fat: US Navy equations, ACE category', () => {
  // women: 163.205 x log10(140 / 2.54) - 97.684 x log10(165 / 2.54) - 78.387 = 28.74
  const w = hlBodyFat({ units: 'metric', sex: 'female', height: 165, neck: 33, waist: 75, hip: 98, weight: 65 }).values;
  assert.deepEqual([w.pct, w.category, w.fatMass, w.leanMass], [28.7, 'average', { n: 18.7, u: 'kg' }, { n: 46.3, u: 'kg' }]);
  // men: 86.010 x log10(19) - 70.041 x log10(70) + 36.76 = 17.51
  const m = hlBodyFat({ units: 'us', sex: 'male', height: 70, neck: 15, waist: 34, hip: 0, weight: 180 }).values;
  assert.deepEqual([m.pct, m.category, m.fatMass, m.leanMass], [17.5, 'fitness', { n: 31.5, u: 'lb' }, { n: 148.5, u: 'lb' }]);
  assert.deepEqual(m.table[1], { category: 'athletes', from: 6, to: 13 });
  assert.deepEqual([['male', 1.5], ['male', 5.9], ['male', 25], ['female', 13.9], ['female', 31.9], ['female', 32]].map(([s, p]) => hlAceCategory(s, p)),
    ['below', 'essential', 'obese', 'essential', 'average', 'obese']);
  assert.throws(() => hlBodyFat({ units: 'metric', sex: 'male', height: 178, neck: 45, waist: 45, hip: 0, weight: 80 }), code('below_min', 'waist'));
  assert.throws(() => hlBodyFat({ units: 'us', sex: 'female', height: 65, neck: 13, waist: 90, hip: 38, weight: 140 }), code('above_max', 'waist'));
});

// ---- Ideal weight ----

test('ideal weight: Devine, Robinson, Miller, Hamwi', () => {
  // 165 cm = 64.96 in, 4.96 in over 5 ft: Devine 45.5 + 2.3 x 4.96 = 56.9
  const w = hlIdealWeight({ units: 'metric', sex: 'female', height: 165 }).values;
  assert.deepEqual([w.devine.n, w.robinson.n, w.miller.n, w.hamwi.n, w.average.n, w.bmiMin.n, w.bmiMax.n], [56.9, 57.4, 59.8, 56.6, 57.7, 50.4, 67.8]);
  // 70 in man: Devine 50 + 23 = 73 kg = 160.9 lb; Hamwi 106 + 60 = 166 lb
  const m = hlIdealWeight({ units: 'us', sex: 'male', height: 70 }).values;
  assert.deepEqual([m.devine, m.hamwi, m.robinson.n, m.miller.n], [{ n: 160.9, u: 'lb' }, { n: 166, u: 'lb' }, 156.5, 155]);
  // exactly 5 ft: the base values
  const five = hlIdealWeight({ units: 'us', sex: 'male', height: 60 }).values;
  assert.deepEqual([five.hamwi.n, five.devine.n], [106, 110.2]);
  assert.throws(() => hlIdealWeight({ units: 'metric', sex: 'female', height: 150 }), code('below_min', 'height'));
  assert.throws(() => hlIdealWeight({ units: 'us', sex: 'female', height: 59 }), code('below_min', 'height'));
});

// ---- Pregnancy dating ----

test('due date: Naegele, cycle length, conception and IVF', () => {
  const v = hlDueDate({ method: 'lmp', start: '2026-10-01', cycle: 28, onDate: '2026-12-19' }).values;
  // 1 Oct 2026 + 280 days = 8 Jul 2027; 79 days on 19 Dec = 11 weeks 2 days
  assert.deepEqual([v.dueDate, v.conception, v.gestationalAge, v.trimester, v.daysToDue], ['2027-07-08', '2026-10-15', [11, 2], 'first', 201]);
  assert.deepEqual(v.table.find((r) => r.milestone === 'second'), { milestone: 'second', ga: [14, 0], date: '2027-01-07' });
  assert.deepEqual(v.table.find((r) => r.milestone === 'third'), { milestone: 'third', ga: [28, 0], date: '2027-04-15' });
  assert.equal(hlDueDate({ method: 'lmp', start: '2026-10-01', cycle: 32, onDate: '2026-12-19' }).values.dueDate, '2027-07-12');
  assert.equal(hlDueDate({ method: 'conception', start: '2026-10-15', onDate: '2026-12-19' }).values.dueDate, '2027-07-08');
  // day 5 transfer + 261, day 3 + 263
  const ivf = hlDueDate({ method: 'ivf5', start: '2026-11-20', onDate: '2026-12-19' }).values;
  assert.deepEqual([ivf.dueDate, ivf.lmpEquivalent, ivf.gestationalAge], ['2027-08-08', '2026-11-01', [6, 6]]);
  assert.equal(hlDueDate({ method: 'ivf3', start: '2026-11-20', onDate: '2026-12-19' }).values.dueDate, '2027-08-10');
  // date checked before the pregnancy: weeks hidden, due date still shown
  const early = hlDueDate({ method: 'lmp', start: '2026-10-01', onDate: '2026-09-01' }).values;
  assert.deepEqual([early.gestationalAge, early.trimester, early.daysToDue, early.dueDate], [null, null, null, '2027-07-08']);
  assert.throws(() => hlDueDate({ method: 'lmp', start: '2026-10-01', cycle: 19, onDate: '2026-12-19' }), code('below_min', 'cycle'));
  assert.throws(() => hlDueDate({ method: 'scan', start: '2026-10-01', onDate: '2026-12-19' }), code('invalid_option', 'method'));
  assert.throws(() => hlDueDate({ method: 'lmp', start: '2026-02-30', onDate: '2026-12-19' }), code('invalid_date', 'start'));
});

test('pregnancy week: from a due date or the last period', () => {
  // due 7 Jul 2027: start 30 Sep 2026; 80 days on 19 Dec = 11 weeks 3 days, week 12
  const v = hlPregnancyWeek({ mode: 'due', dueDate: '2027-07-07', onDate: '2026-12-19' }).values;
  assert.deepEqual([v.gestationalAge, v.weekOf, v.trimester, v.daysToDue, v.pctOf40, v.weekStart, v.weekEnd], [[11, 3], 12, 'first', 200, 28.6, '2026-12-16', '2026-12-22']);
  // 1 Aug to 19 Dec 2026 = 140 days = 20 weeks 0 days
  const l = hlPregnancyWeek({ mode: 'lmp', lmp: '2026-08-01', onDate: '2026-12-19' }).values;
  assert.deepEqual([l.gestationalAge, l.weekOf, l.trimester, l.dueDate], [[20, 0], 21, 'second', '2027-05-08']);
  assert.equal(hlPregnancyWeek({ mode: 'lmp', lmp: '2026-01-01', onDate: '2026-07-16' }).values.trimester, 'third');
  // past the due date: no days left
  assert.equal(hlPregnancyWeek({ mode: 'due', dueDate: '2026-12-10', onDate: '2026-12-19' }).values.daysToDue, null);
  assert.throws(() => hlPregnancyWeek({ mode: 'lmp', lmp: '2027-01-01', onDate: '2026-12-19' }), code('below_min', 'onDate'));
  assert.throws(() => hlPregnancyWeek({ mode: 'lmp', lmp: '2025-12-01', onDate: '2026-12-19' }), code('above_max', 'onDate'));
});

test('ovulation: next period minus the luteal phase, six day window, three cycles', () => {
  const v = hlOvulation({ lmp: '2027-01-04', cycle: 28, luteal: 14 }).values;
  assert.deepEqual([v.ovulation, v.fertileStart, v.fertileEnd, v.nextPeriod, v.cycleDay], ['2027-01-18', '2027-01-13', '2027-01-18', '2027-02-01', 15]);
  assert.deepEqual(v.table.map((r) => r.ovulation), ['2027-01-18', '2027-02-15', '2027-03-15']);
  assert.equal(v.table[2].nextPeriod, '2027-03-29');
  const long = hlOvulation({ lmp: '2027-01-04', cycle: 32, luteal: 14 }).values;
  assert.deepEqual([long.ovulation, long.fertileStart, long.nextPeriod], ['2027-01-22', '2027-01-17', '2027-02-05']);
  assert.equal(hlOvulation({ lmp: '2027-01-04', cycle: 28, luteal: 12 }).values.ovulation, '2027-01-20');
  assert.throws(() => hlOvulation({ lmp: '2027-01-04', cycle: 21, luteal: 16 }), code('above_max', 'luteal'));
  assert.throws(() => hlOvulation({ lmp: '2027-01-04', cycle: 50, luteal: 14 }), code('above_max', 'cycle'));
});

// ---- Heart rate ----

test('heart rate: Tanaka, Karvonen and the ACSM ranges', () => {
  // 208 - 0.7 x 50 = 173; reserve 173 - 70 = 103; 70 + 0.40 x 103 = 111.2, 70 + 0.59 x 103 = 130.8
  const v = hlHeartRate({ age: 50, resting: 70, measuredMax: 0 }).values;
  assert.deepEqual([v.max, v.tanaka, v.fox, v.reserve], [173, 173, 170, 103]);
  assert.deepEqual([v.moderateMax, v.vigorousMax, v.moderateHrr, v.vigorousHrr], ['111 to 131 bpm', '133 to 164 bpm', '111 to 131 bpm', '132 to 162 bpm']);
  assert.deepEqual(v.table[0], { zone: 'z1', pct: '50 to 60%', fromMax: 87, toMax: 104, fromHrr: 122, toHrr: 132 });
  assert.deepEqual(v.table[4], { zone: 'z5', pct: '90 to 100%', fromMax: 156, toMax: 173, fromHrr: 163, toHrr: 173 });
  const m = hlHeartRate({ age: 40, resting: 60, measuredMax: 186 }).values;
  assert.deepEqual([m.max, m.tanaka, m.reserve], [186, 180, 126]);
  assert.throws(() => hlHeartRate({ age: 40, resting: 60, measuredMax: 70 }), code('below_min', 'measuredMax'));
  assert.throws(() => hlHeartRate({ age: 95, resting: 60 }), code('above_max', 'age'));
});

// ---- Water ----

test('water: EFSA and NASEM adequate intakes, drinks share, exercise', () => {
  const w = hlWater({ sex: 'female', reference: 'efsa', exerciseMin: 0, sweat: 'moderate' }).values;
  assert.deepEqual([w.total, w.drinks, w.food, w.exercise, w.glasses, w.flOz, w.cups, w.other], [2, 1.6, 0.4, 0, 6.4, 54, 6.8, 2.7]);
  const m = hlWater({ sex: 'male', reference: 'efsa', exerciseMin: 60, sweat: 'moderate' }).values;
  assert.deepEqual([m.total, m.drinks, m.exercise, m.glasses, m.other], [3.5, 3, 1, 12, 4.7]); // other: NASEM 3.7 + the same 1 L
  const n = hlWater({ sex: 'male', reference: 'nasem', exerciseMin: 30, sweat: 'light' }).values;
  // 3.7 + 0.25; drinks 2.96 + 0.25
  assert.deepEqual([n.total, n.drinks, n.other], [3.95, 3.21, 2.75]);
  assert.throws(() => hlWater({ sex: 'female', reference: 'who' }), code('invalid_option', 'reference'));
  assert.throws(() => hlWater({ sex: 'female', exerciseMin: 601 }), code('above_max', 'exerciseMin'));
});

// ---- Calories burned ----

test('calories burned: MET x kg x hours, 2024 Compendium codes', () => {
  const v = hlCaloriesBurned({ units: 'metric', weight: 70, activity: 'walk35', minutes: 30 }).values;
  // 4.8 x 70 x 0.5 = 168; net 3.8 x 35 = 133; 168 x 4.184 = 702.9
  assert.deepEqual([v.kcal, v.net, v.kj, v.perHour, v.met, v.code], [168, 133, 703, 336, 4.8, '17200']);
  assert.equal(v.table.length, Object.keys(HL_ACTIVITIES).length);
  // 180 lb = 81.65 kg; 9.3 x 81.65 x 0.75 = 569.5
  const r = hlCaloriesBurned({ units: 'us', weight: 180, activity: 'run6', minutes: 45 }).values;
  assert.deepEqual([r.kcal, r.net, r.perHour, r.code], [569, 508, 759, '12050']);
  assert.deepEqual(HL_ACTIVITIES.yoga, ['02150', 2.3]);
  assert.throws(() => hlCaloriesBurned({ units: 'metric', weight: 70, activity: 'flying', minutes: 30 }), code('invalid_option', 'activity'));
  assert.throws(() => hlCaloriesBurned({ units: 'metric', weight: 70, activity: 'yoga', minutes: 0 }), code('below_min', 'minutes'));
});

// ---- Body surface area ----

test('body surface area: Mosteller, Du Bois, Haycock', () => {
  // √(170 x 70 / 3600) = 1.818
  const v = hlBodySurface({ units: 'metric', height: 170, weight: 70 }).values;
  assert.deepEqual([v.mosteller, v.dubois, v.haycock, v.ft2], [{ n: 1.82, u: 'm²' }, { n: 1.81, u: 'm²' }, { n: 1.83, u: 'm²' }, { n: 19.6, u: 'ft²' }]);
  // 72 in = 182.88 cm, 200 lb = 90.72 kg: √(182.88 x 90.72 / 3600) = 2.147
  assert.equal(hlBodySurface({ units: 'us', height: 72, weight: 200 }).values.mosteller.n, 2.15);
});

test('runTool: defaults and the worked answers reproduce', () => {
  const r = runTool(tool('bmi-calculator'), {});
  assert.equal(r.ok, true);
  assert.equal(r.values.bmi, 24.2);
  assert.equal(runTool(tool('tdee-calculator'), {}).values.tdee, 2058);
  assert.equal(runTool(tool('calories-burned-calculator'), {}).values.kcal, 168);
  assert.equal(runTool(tool('water-intake-calculator'), {}).values.total, 2);
  const bad = runTool(tool('bmi-calculator'), { units: 'metric', height: 60, weight: 70 });
  assert.deepEqual([bad.ok, bad.errorCode, bad.field], [false, 'below_min', 'height']);
});
