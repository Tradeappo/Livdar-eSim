// Family school: engine functions (owned by its builder).
// Weighted grade average, the score needed on a final exam, and the German
// grade to US GPA equivalent by the modified Bavarian formula. Pure functions;
// inputs are validated here.

import { EngineInputError, round } from '../../core.js';

const need = (v, field, { min = 0, max = Infinity, exclusiveMin = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new EngineInputError('required', field);
  if (exclusiveMin ? v <= min : v < min) throw new EngineInputError('below_min', field);
  if (v > max) throw new EngineInputError('above_max', field);
  return v;
};

export const SC_MAX_ITEMS = 12;
export const SC_ITEM_LABELS = ['homework', 'quiz', 'test', 'midterm', 'final', 'project', 'essay', 'lab', 'participation', 'other'];
// The common US 10 point letter scale: lowest percentage of each letter.
export const SC_LETTERS = [['A', 90], ['B', 80], ['C', 70], ['D', 60], ['F', 0]];
const letterOf = (pct) => SC_LETTERS.find(([, min]) => pct >= min)[0];

// ---- Weighted grade calculator ------------------------------------------------

export function scWeightedGrade({ items }) {
  if (!Array.isArray(items) || items.length === 0) throw new EngineInputError('too_few_items', 'items');
  if (items.length > SC_MAX_ITEMS) throw new EngineInputError('too_many_items', 'items');
  const clean = items.map((r, i) => {
    const label = r.label || 'other';
    if (!SC_ITEM_LABELS.includes(label)) throw new EngineInputError('invalid_option', `items.${i}.label`);
    return { label, score: need(r.score, `items.${i}.score`, { max: 150 }), weight: need(r.weight, `items.${i}.weight`, { max: 100 }) };
  });
  const wsum = clean.reduce((a, r) => a + r.weight, 0);
  if (wsum <= 0) throw new EngineInputError('below_min', 'items');
  const avg = clean.reduce((a, r) => a + r.score * r.weight, 0) / wsum;
  const average = round(avg, 2);
  const letter = letterOf(average);
  const nextIdx = SC_LETTERS.findIndex(([l]) => l === letter) - 1;
  const complete = Math.abs(wsum - 100) < 1e-9;
  const assumptions = ['Letter grades on the common US 10 point scale: A from 90%, B from 80%, C from 70%, D from 60%, F below 60%.'];
  if (!complete) assumptions.push('The weights do not add up to 100%, so each one is divided by their total.');
  return {
    values: {
      average,
      letter,
      weightsTotal: round(wsum, 2),
      weights: complete ? 'complete' : 'rescaled',
      toNext: nextIdx >= 0 ? round(SC_LETTERS[nextIdx][1] - average, 2) : null,
      rows: clean.map((r) => ({
        label: r.label, score: r.score, weight: r.weight,
        share: round((r.weight / wsum) * 100, 2),
        points: round((r.score * r.weight) / wsum, 2),
      })),
    },
    assumptions,
  };
}

// ---- Final grade calculator -----------------------------------------------------

export const SC_FINAL_TARGETS = [90, 80, 70, 60];

const neededOnFinal = (current, w, target) => (target - current * (1 - w)) / w;
const finalStatus = (needed) => (needed > 100 ? 'impossible' : needed <= 0 ? 'secured' : 'possible');
// A target already secured needs 0 on the final, never a negative score.
const shownNeeded = (needed) => (needed <= 0 ? 0 : needed);

export function scFinalGrade({ current, finalWeight, target }) {
  need(current, 'current', { max: 150 });
  need(finalWeight, 'finalWeight', { exclusiveMin: true, max: 100 });
  need(target, 'target', { max: 150 });
  const w = finalWeight / 100;
  const needed = round(neededOnFinal(current, w, target), 2);
  return {
    values: {
      needed: shownNeeded(needed),
      status: finalStatus(needed),
      withPerfect: round(current * (1 - w) + 100 * w, 2),
      withZero: round(current * (1 - w), 2),
      table: SC_FINAL_TARGETS.map((t) => {
        const n = round(neededOnFinal(current, w, t), 2);
        return { target: t, letter: letterOf(t), needed: shownNeeded(n), status: finalStatus(n) };
      }),
    },
    assumptions: [
      'The current grade counts for the rest of the course and the final exam for its weight: course grade = current x (1 - weight) + final x weight.',
      'A final score above 100% is only possible with extra credit.',
    ],
  };
}

// ---- German grade to US GPA (modified Bavarian formula) -------------------------

// German grade = 1 + 3 x (Nmax - Nd) / (Nmax - Nmin), inverted for Nd.
export const SC_GERMAN_STEPS = [1.0, 1.3, 1.7, 2.0, 2.3, 2.7, 3.0, 3.3, 3.7, 4.0, 5.0];
// Usual German grade bands (sehr gut to nicht ausreichend).
const bandOf = (g) => (g <= 1.5 ? 'veryGood' : g <= 2.5 ? 'good' : g <= 3.5 ? 'satisfactory' : g <= 4.0 ? 'sufficient' : 'fail');
const toGpa = (g, best, pass) => (g > 4 ? 0 : best - ((g - 1) * (best - pass)) / 3);
const toGerman = (n, best, pass) => (n < pass ? 5 : 1 + (3 * (best - n)) / (best - pass));

export function scGermanGpa({ mode = 'toGpa', german, gpa, best = 4, pass = 1 }) {
  if (!['toGpa', 'toGerman'].includes(mode)) throw new EngineInputError('invalid_option', 'mode');
  need(best, 'best', { exclusiveMin: true, max: 100 });
  need(pass, 'pass', { max: 100 });
  if (pass >= best) throw new EngineInputError('above_max', 'pass');
  let g, n;
  if (mode === 'toGpa') {
    g = need(german, 'german', { min: 1, max: 5 });
    n = toGpa(g, best, pass);
  } else {
    n = need(gpa, 'gpa', { max: best });
    g = toGerman(n, best, pass);
  }
  const passed = g <= 4;
  const assumptions = ['Formula based equivalent with the modified Bavarian formula; universities and credential evaluators use their own methods.'];
  if (!passed) assumptions.push('German grades above 4.0 are a fail; a US grade below the lowest passing grade has no passing German equivalent.');
  return {
    values: {
      result: round(mode === 'toGpa' ? n : g, 2),
      // the side already in the headline is not repeated as a stat
      german: mode === 'toGpa' ? round(g, 2) : null,
      gpa: mode === 'toGpa' ? null : round(n, 2),
      band: bandOf(round(g, 2)),
      status: passed ? 'passed' : 'failed',
      table: SC_GERMAN_STEPS.map((s) => ({ german: s, gpa: round(toGpa(s, best, pass), 2), band: bandOf(s) })),
    },
    assumptions,
  };
}

export const ENGINES = { EVERYDAY: { scWeightedGrade, scFinalGrade, scGermanGpa } };
