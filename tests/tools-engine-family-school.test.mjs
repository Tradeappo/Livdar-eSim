// Family school: exact values of the engine functions, checked by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scWeightedGrade, scFinalGrade, scGermanGpa } from '../lib/tools-engine/families/school/engines.js';

const item = (label, score, weight) => ({ label, score, weight });
const code = (fn, input) => {
  try { fn(input); } catch (e) { return `${e.code} ${e.field}`; }
  return 'no error';
};

test('grade calculator: weights adding up to 100%', () => {
  const r = scWeightedGrade({ items: [item('homework', 92, 20), item('quiz', 85, 20), item('midterm', 78, 25), item('final', 88, 35)] });
  // 18.4 + 17 + 19.5 + 30.8 = 85.7
  assert.equal(r.values.average, 85.7);
  assert.equal(r.values.letter, 'B');
  assert.equal(r.values.toNext, 4.3);
  assert.equal(r.values.weightsTotal, 100);
  assert.equal(r.values.weights, 'complete');
  assert.deepEqual(r.values.rows.map((x) => x.points), [18.4, 17, 19.5, 30.8]);
  assert.deepEqual(r.values.rows.map((x) => x.share), [20, 20, 25, 35]);
  assert.equal(r.assumptions.length, 1);
});

test('grade calculator: weights not adding up to 100% are rescaled', () => {
  const r = scWeightedGrade({ items: [item('homework', 95, 10), item('test', 82, 40), item('project', 90, 20)] });
  // (9.5 + 32.8 + 18) / 70 = 86.142857
  assert.equal(r.values.average, 86.14);
  assert.equal(r.values.weightsTotal, 70);
  assert.equal(r.values.weights, 'rescaled');
  assert.equal(r.values.toNext, 3.86);
  assert.deepEqual(r.values.rows.map((x) => x.share), [14.29, 57.14, 28.57]);
  assert.equal(r.assumptions.length, 2, 'the rescaling is explained');
  const eq = scWeightedGrade({ items: [item('test', 94, 1), item('test', 88, 1), item('test', 97, 1)] });
  assert.equal(eq.values.average, 93);
  assert.equal(eq.values.letter, 'A');
  assert.equal(eq.values.toNext, null, 'no letter above an A');
});

test('grade calculator: letter cutoffs on the US 10 point scale', () => {
  const g = (s) => scWeightedGrade({ items: [item('test', s, 100)] }).values;
  assert.deepEqual([90, 89.99, 80, 70, 60, 59.99, 0].map((s) => g(s).letter), ['A', 'B', 'B', 'C', 'D', 'F', 'F']);
  assert.equal(g(59.5).toNext, 0.5);
  assert.equal(g(105).letter, 'A', 'extra credit above 100%');
});

test('grade calculator: bad input codes', () => {
  assert.equal(code(scWeightedGrade, { items: [] }), 'too_few_items items');
  assert.equal(code(scWeightedGrade, { items: Array.from({ length: 13 }, () => item('test', 80, 5)) }), 'too_many_items items');
  assert.equal(code(scWeightedGrade, { items: [item('test', 80, 0), item('quiz', 70, 0)] }), 'below_min items');
  assert.equal(code(scWeightedGrade, { items: [item('test', -1, 10)] }), 'below_min items.0.score');
  assert.equal(code(scWeightedGrade, { items: [item('test', 151, 10)] }), 'above_max items.0.score');
  assert.equal(code(scWeightedGrade, { items: [item('test', 80, 10), item('test', 80, 101)] }), 'above_max items.1.weight');
  assert.equal(code(scWeightedGrade, { items: [item('exam', 80, 10)] }), 'invalid_option items.0.label');
  assert.equal(code(scWeightedGrade, { items: [{ label: 'test', weight: 10 }] }), 'required items.0.score');
});

test('final grade calculator: score needed and the three outcomes', () => {
  const r = scFinalGrade({ current: 84, finalWeight: 25, target: 85 }).values;
  // (85 - 84 x 0.75) / 0.25 = 22 / 0.25 = 88
  assert.equal(r.needed, 88);
  assert.equal(r.status, 'possible');
  assert.equal(r.withPerfect, 88);
  assert.equal(r.withZero, 63);
  assert.deepEqual(r.table.map((x) => [x.target, x.letter, x.needed, x.status]), [
    [90, 'A', 108, 'impossible'], [80, 'B', 68, 'possible'], [70, 'C', 28, 'possible'], [60, 'D', 0, 'secured'],
  ]);
  const hard = scFinalGrade({ current: 72, finalWeight: 20, target: 90 }).values;
  assert.deepEqual([hard.needed, hard.status, hard.withPerfect, hard.withZero], [162, 'impossible', 77.6, 57.6]);
  const safe = scFinalGrade({ current: 95, finalWeight: 15, target: 80 }).values;
  assert.deepEqual([safe.needed, safe.status, safe.withPerfect], [0, 'secured', 95.75], '(80 - 80.75) / 0.15 = -5: shown as 0 needed');
  // 90: 61.67 needed; 80, 70 and 60: already secured, shown as 0
  assert.deepEqual(safe.table.map((x) => [x.needed, x.status]), [[61.67, 'possible'], [0, 'secured'], [0, 'secured'], [0, 'secured']]);
  assert.equal(scFinalGrade({ current: 80, finalWeight: 100, target: 90 }).values.needed, 90, 'a final worth everything');
  assert.equal(scFinalGrade({ current: 90, finalWeight: 30, target: 90 }).values.needed, 90, 'same target as now');
  assert.equal(scFinalGrade({ current: 80, finalWeight: 30, target: 80 * 0.7 }).values.status, 'secured', 'exactly 0 needed');
  assert.equal(scFinalGrade({ current: 85, finalWeight: 30, target: 90 }).values.needed, 101.67, '(90 - 59.5) / 0.3');
});

test('final grade calculator: bad input codes', () => {
  assert.equal(code(scFinalGrade, { current: 84, finalWeight: 0, target: 85 }), 'below_min finalWeight');
  assert.equal(code(scFinalGrade, { current: 84, finalWeight: 101, target: 85 }), 'above_max finalWeight');
  assert.equal(code(scFinalGrade, { current: -1, finalWeight: 25, target: 85 }), 'below_min current');
  assert.equal(code(scFinalGrade, { current: 84, finalWeight: 25, target: 151 }), 'above_max target');
  assert.equal(code(scFinalGrade, { current: 84, finalWeight: 25 }), 'required target');
});

test('german grade to GPA: modified Bavarian formula on the 4.0 scale', () => {
  const g = (german) => scGermanGpa({ mode: 'toGpa', german }).values;
  assert.deepEqual([1, 1.3, 2.3, 3.7, 4].map((x) => g(x).result), [4, 3.7, 2.7, 1.3, 1]);
  assert.equal(g(2.3).result, 2.7);
  assert.deepEqual([g(2.3).german, g(2.3).gpa], [2.3, null], 'the headline side is not repeated');
  assert.deepEqual([g(1.5).band, g(1.6).band, g(2.5).band, g(3.5).band, g(4).band, g(4.3).band], ['veryGood', 'good', 'good', 'satisfactory', 'sufficient', 'fail']);
  const fail = g(5);
  assert.deepEqual([fail.result, fail.status, fail.band], [0, 'failed', 'fail']);
  assert.equal(g(4.1).result, 0, 'above 4.0 is a fail');
  assert.equal(scGermanGpa({ mode: 'toGpa', german: 5 }).assumptions.length, 2);
  const t = g(2).table;
  assert.equal(t.length, 11);
  assert.deepEqual(t[0], { german: 1, gpa: 4, band: 'veryGood' });
  assert.deepEqual(t[10], { german: 5, gpa: 0, band: 'fail' });
});

test('german grade to GPA: GPA to German grade and other scales', () => {
  const r = scGermanGpa({ mode: 'toGerman', gpa: 3.5 }).values;
  assert.deepEqual([r.result, r.german, r.gpa, r.band, r.status], [1.5, null, 3.5, 'veryGood', 'passed']);
  assert.equal(scGermanGpa({ mode: 'toGerman', gpa: 4 }).values.result, 1);
  assert.equal(scGermanGpa({ mode: 'toGerman', gpa: 1 }).values.result, 4);
  const low = scGermanGpa({ mode: 'toGerman', gpa: 0.7 }).values;
  assert.deepEqual([low.result, low.status], [5, 'failed'], 'below the lowest pass');
  // 1 + 3 x (4.3 - 3.9) / (4.3 - 1) = 1.3636
  assert.equal(scGermanGpa({ mode: 'toGerman', gpa: 3.9, best: 4.3, pass: 1 }).values.result, 1.36);
  // a 100 point scale passing at 50: 1 + 3 x (100 - 80) / 50 = 2.2
  assert.equal(scGermanGpa({ mode: 'toGerman', gpa: 80, best: 100, pass: 50 }).values.result, 2.2);
  assert.equal(scGermanGpa({ mode: 'toGpa', german: 2.2, best: 100, pass: 50 }).values.result, 80);
});

test('german grade to GPA: bad input codes', () => {
  assert.equal(code(scGermanGpa, { mode: 'toUk', german: 2 }), 'invalid_option mode');
  assert.equal(code(scGermanGpa, { mode: 'toGpa', german: 0.9 }), 'below_min german');
  assert.equal(code(scGermanGpa, { mode: 'toGpa', german: 5.1 }), 'above_max german');
  assert.equal(code(scGermanGpa, { mode: 'toGerman', gpa: 4.1 }), 'above_max gpa');
  assert.equal(code(scGermanGpa, { mode: 'toGerman', gpa: -0.1 }), 'below_min gpa');
  assert.equal(code(scGermanGpa, { mode: 'toGerman', gpa: 3, best: 4, pass: 4 }), 'above_max pass');
  assert.equal(code(scGermanGpa, { mode: 'toGerman', gpa: 3, best: 0 }), 'below_min best');
  assert.equal(code(scGermanGpa, { mode: 'toGpa' }), 'required german');
});
