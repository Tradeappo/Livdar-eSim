// Batch 14 engines: children's clothing size (EN 13402 body height sizing)
// and an emergency fund target. Pure functions; inputs are validated here.

import { EngineInputError, round } from '../core.js';
import { MONEY_MAX } from '../families/money-max.js';

const need = (v, field, { min = 0, max = Infinity, exclusiveMin = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new EngineInputError('required', field);
  if (exclusiveMin ? v <= min : v < min) throw new EngineInputError('below_min', field);
  if (v > max) throw new EngineInputError('above_max', field);
  return v;
};

// ---- Children's clothing size -------------------------------------------------

// EU children's sizes (EN 13402) are the child's height in cm, in 6 cm steps
// from 50 to 176. The age column is the usual orientation printed with these
// sizes, not a growth standard: children of one age differ by several sizes.
// The engine returns the key a<size>; the tool's terms name it in each language.
export const KIDS_SIZES = [
  [50, 'Newborn'], [56, '0 to 2 months'], [62, '2 to 4 months'], [68, '4 to 6 months'], [74, '6 to 9 months'],
  [80, '9 to 12 months'], [86, '12 to 18 months'], [92, '18 to 24 months'], [98, '2 to 3 years'], [104, '3 to 4 years'],
  [110, '4 to 5 years'], [116, '5 to 6 years'], [122, '6 to 7 years'], [128, '7 to 8 years'], [134, '8 to 9 years'],
  [140, '9 to 10 years'], [146, '10 to 11 years'], [152, '11 to 12 years'], [158, '12 to 13 years'], [164, '13 to 14 years'],
  [170, '14 to 15 years'], [176, '15 to 16 years'],
];

export function kidsClothingSize({ unit = 'cm', height, room = 'none' }) {
  if (!['cm', 'in'].includes(unit)) throw new EngineInputError('invalid_option', 'unit');
  if (!['none', 'one'].includes(room)) throw new EngineInputError('invalid_option', 'room');
  need(height, 'height', { min: unit === 'cm' ? 40 : 16, max: unit === 'cm' ? 180 : 71 });
  const cm = unit === 'cm' ? height : height * 2.54;
  if (cm > 176) throw new EngineInputError('above_max', 'height');
  // A size fits up to its own height (98 fits about 93 to 98 cm).
  let i = KIDS_SIZES.findIndex(([s]) => s >= cm - 1e-9);
  const fits = KIDS_SIZES[i][0];
  if (room === 'one' && i < KIDS_SIZES.length - 1) i += 1;
  const [size] = KIDS_SIZES[i];
  const age = 'a' + size;
  const table = KIDS_SIZES.map(([s]) => ({ size: s, from: s === 50 ? null : s - 5, to: s, age: 'a' + s }));
  return {
    values: { size: String(size), age, fits: String(fits), from: size === 50 ? null : size - 5, to: size, cm: round(cm, 1), inches: round(cm / 2.54, 1), table },
    assumptions: ['EU children\'s sizes (EN 13402) are the child\'s height in cm, in 6 cm steps: size 98 fits children up to 98 cm tall. Ages are the usual orientation only; brands and countries label differently (the UK by age, the US with sizes such as 3T).'],
  };
}

// ---- Emergency fund --------------------------------------------------------------

export function emergencyFund({ expenses, months = 6, saved = 0, monthlySaving = 0, currency }) {
  need(expenses, 'expenses', { min: 0, exclusiveMin: true, max: MONEY_MAX });
  need(months, 'months', { min: 1, max: 24 });
  need(saved, 'saved', { min: 0, max: MONEY_MAX });
  need(monthlySaving, 'monthlySaving', { min: 0, max: MONEY_MAX });
  const target = expenses * months;
  const gap = Math.max(target - saved, 0);
  const monthsToGoal = gap === 0 ? 0 : monthlySaving > 0 ? Math.ceil(gap / monthlySaving - 1e-9) : null;
  const covered = saved / expenses;
  const steps = [3, 6, 9, 12].map((m) => ({ months: m, amount: round(expenses * m, 2), gap: round(Math.max(expenses * m - saved, 0), 2) }));
  return {
    values: { target: round(target, 2), gap: round(gap, 2), monthsToGoal, covered: round(covered, 1), coveredPct: round(Math.min(saved / target, 1) * 100, 1), currency, steps },
    assumptions: ['Target = essential monthly costs x the months of cover. Essential costs are what you must pay if your income stops: housing, food, utilities, transport, insurance and minimum debt payments.'],
  };
}
