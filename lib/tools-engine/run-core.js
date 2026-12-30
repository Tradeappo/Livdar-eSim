// The engine-independent part of running a tool (see ./run.js): validation,
// transforms and result shaping. It imports no engine registry, so the browser
// can use it without downloading every engine.

import { validate, EngineInputError, numberFormatOf } from './core.js';
import { toLitresPer100km, LITRES_PER_US_GALLON, LITRES_PER_UK_GALLON } from './engines/money.js';
import { clearedField } from './cleared.js';
import { effectiveState, offForm } from './shown.js';

const WEEKENDS = { 'sat-sun': [6, 0], 'fri-sat': [5, 6], sun: [0], fri: [5] };

const BASIS = {
  once: () => 1,
  person: (v) => v.people ?? 1,
  day: (v) => v.days ?? 1,
  personDay: (v) => (v.people ?? 1) * (v.days ?? 1),
  night: (v) => v.nights ?? v.days ?? 1,
  personNight: (v) => (v.people ?? 1) * (v.nights ?? v.days ?? 1),
  month: (v) => v.months ?? 1,
  personMonth: (v) => (v.people ?? 1) * (v.months ?? 1),
};

export const TRANSFORMS = {
  presetLines: (v, tool) => ({
    items: tool.budgetLines.map(([name, label, per]) => ({ label, quantity: BASIS[per](v), price: v[name] })),
    reservePct: v.reservePct ?? 0,
    people: v.people ?? 1,
    days: v.days ?? 0,
  }),
  // The road trip budget: the preset lines, and what the fuel line needs when
  // it is worked out from the distance (roadTripBudget in engines/plan.js).
  roadTripLines: (v, tool) => ({
    ...TRANSFORMS.presetLines(v, tool),
    fuelAt: tool.budgetLines.findIndex(([name]) => name === 'fuel'),
    fuelFrom: v.fuelFrom, distance: v.distance, economy: v.economy, economyUnit: v.economyUnit, fuelPrice: v.fuelPrice,
  }),
  homeOptions: (v) => ({ options: v.homes.map((h) => ({ label: h.label, cost: h.rent + h.commuteCost * v.daysPerMonth, minutes: h.commuteMinutes * v.daysPerMonth })), valuePerHour: v.valuePerHour, travellers: 1 }),
  matrix: (v) => ({ weights: [v.w1, v.w2, v.w3, v.w4, v.w5], options: v.options.map((o) => ({ label: o.label, scores: [o.s1, o.s2, o.s3, o.s4, o.s5] })) }),
  roadLegs: (v) => ({ legs: v.legs.map((l) => ({ label: l.label, km: l.km })), speed: v.speed, maxHours: v.maxHours, unit: v.unit, economy: v.economy, economyUnit: v.economyUnit, fuelPrice: v.fuelPrice }),
  checklistAnswers: (v, tool) => ({ answers: v, sections: tool.checklist }),
  // Tools that read a dated data snapshot carried by their definition (family opendata).
  snapshot: (v, tool) => ({ ...v, snapshot: tool.snapshot }),
  // The tank and the reserve are in the gallon of the mpg chosen, else in litres.
  economyToL100: (v) => {
    const gallon = v.unit === 'mpg_us' ? 'us' : v.unit === 'mpg_uk' ? 'uk' : null;
    if (!gallon) return { litres: v.litres, reserveLitres: v.reserveLitres, l100km: toLitresPer100km(v.economy, v.unit) };
    const per = gallon === 'us' ? LITRES_PER_US_GALLON : LITRES_PER_UK_GALLON;
    const [tank, reserve] = gallon === 'us' ? [v.usGallons, v.reserveUsGallons] : [v.ukGallons, v.reserveUkGallons];
    return { litres: tank * per, reserveLitres: reserve * per, l100km: toLitresPer100km(v.economy, v.unit), gallon };
  },
  businessDays: (v) => ({ start: v.start, end: v.end, weekend: WEEKENDS[v.weekend], holidays: (v.holidays || []).map((h) => h.date) }),
  studyLines: (v) => ({
    items: [
      { label: 'Tuition', quantity: 1, price: v.tuition },
      { label: 'Rent', quantity: v.months, price: v.rent },
      { label: 'Food and living', quantity: v.months, price: v.living },
      { label: 'Insurance', quantity: v.months, price: v.insurance },
      { label: 'Flights and travel', quantity: 1, price: v.travel },
    ],
    reservePct: v.reservePct,
    people: 1,
    grants: v.grants,
    months: v.months,
  }),
  medicalLines: (v) => ({
    items: [
      { label: 'Treatment quote', quantity: 1, price: v.quote },
      { label: 'Flights', quantity: 1, price: v.flights },
      { label: 'Accommodation', quantity: v.nights, price: v.hotel },
      { label: 'Local transport', quantity: 1, price: v.localTransport },
      { label: 'Companion', quantity: 1, price: v.companion },
    ],
    reservePct: v.reservePct,
    people: 1,
  }),
};

// Post-processing that belongs to a preset rather than to the engine.
const AFTER = {
  studyLines: (r, input) => {
    const total = Math.round((r.values.total - input.grants) * 100) / 100;
    return { ...r, values: { ...r.values, grants: input.grants, total, perMonth: Math.round((total / input.months) * 100) / 100 } };
  },
};

// Run a tool with its engine function already resolved: the browser resolves
// it through lib/tools-engine/engine-client.js, everything else through the
// full registry (runTool in ./run.js).
// A localized page can rewrite words the engine writes into its text values
// (`valueText`: [pattern, replacement] pairs from the language pack), for
// example the reading of a Japanese era name in Korean.
function rewriteText(v, pairs) {
  if (typeof v === 'string') return pairs.reduce((s, [a, b]) => s.replace(new RegExp(a, 'g'), b), v);
  if (Array.isArray(v)) return v.map((x) => rewriteText(x, pairs));
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, rewriteText(x, pairs)]));
  return v;
}

// An input off the form in this state (its showWhen does not hold) changes
// nothing there (tests/tools-engine-field-visibility.test.mjs), and the reader
// can neither see nor correct it. So a value it kept from another mode, emptied
// or out of range, must not stop the result: it is read as its default, and an
// input with no default that may be left empty (`required: false`) is read as
// left empty. A valid value is left as it is, so no result changes, only errors
// go away. A default from the browser (@today) is pinned to the stand-in day of
// form-state.js: the input is off the form, so the day changes nothing the
// reader sees. Nothing can stand in for an input that has neither a default
// nor `required: false`, so no such input may be off the form
// (tests/tools-engine-off-form-inputs.test.mjs).
const OFF_FORM_DAY = '2026-01-01';
function onFormOnly(inputs, raw, opts) {
  if (!raw || typeof raw !== 'object' || !inputs.some((f) => f.showWhen)) return raw;
  const eff = effectiveState(inputs, raw);
  let out = raw;
  for (const f of inputs) {
    if (!offForm(f, eff) || (f.default === undefined && f.required !== false)) continue;
    try {
      validate([f], { [f.name]: raw[f.name] }, opts);
    } catch (e) {
      if (!(e instanceof EngineInputError)) throw e;
      const d = typeof f.default === 'string' && f.default.startsWith('@') ? resolveDefaults({ inputs: [f] }, { today: OFF_FORM_DAY })[f.name] : f.default;
      if (out === raw) out = { ...raw };
      out[f.name] = d;
    }
  }
  return out;
}

// `ctx.lang`, the language of the page the form is on, says how typed numbers
// are read ("55,000" is 55000 on an English page, "1,5" is 1.5 on a German
// one: numberFormatOf in ./core.js). The page decides, not the browser.
export function runWith(fn, tool, raw, ctx) {
  try {
    const opts = { numberFormat: numberFormatOf(ctx && ctx.lang) };
    const clean = validate(tool.inputs, onFormOnly(tool.inputs, raw, opts), opts);
    const input = tool.transform ? TRANSFORMS[tool.transform](clean, tool) : clean;
    let r = fn(input, ctx);
    r = { values: r.values ?? r, units: r.units || {}, assumptions: r.assumptions || [], warnings: r.warnings || [] };
    if (tool.transform && AFTER[tool.transform]) r = AFTER[tool.transform](r, input);
    if (tool.valueText) r = { ...r, values: rewriteText(r.values, tool.valueText) };
    return { ok: true, ...r, input: clean, formulaVersion: tool.formulaVersion || '1' };
  } catch (e) {
    if (e instanceof EngineInputError) return { ok: false, errorCode: e.code, field: e.field, values: null, warnings: [], assumptions: [] };
    throw e;
  }
}

// Resolve the dynamic defaults ('@today', '@now', '@local', '@today+30')
// for a given clock and zone. Pure, so the server and the tests can pass a
// fixed date and the browser passes its own.
export function resolveDefaults(tool, { today, nowTime = '09:00', nowExact, localZone = 'UTC', seed = '0'.repeat(64) }) {
  const out = {};
  const addDays = (iso, n) => new Date(Date.parse(iso + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10);
  for (const f of tool.inputs) {
    let d = f.default;
    if (typeof d === 'string' && d.startsWith('@')) {
      if (d === '@today') d = today;
      else if (d.startsWith('@today+')) d = addDays(today, Number(d.slice(7)));
      else if (d === '@now') d = `${today}T${nowTime}`;
      // A clock (world clock) wants the minute, not the hour.
      else if (d === '@nowExact') d = `${today}T${nowExact || nowTime}`;
      else if (d.startsWith('@now+')) d = `${addDays(today, Number(d.slice(5)))}T${nowTime}`;
      else if (d === '@local') d = localZone;
      // A random tool's seed: 64 hex characters from the browser's crypto
      // generator; tests and the server render pass a fixed one.
      else if (d === '@seed') d = seed;
    }
    out[f.name] = d;
  }
  return out;
}

// A tool whose answer depends on what the reader asks for names it in
// `output.headlineBy` ({ field, stats: { <option>: <stat path> } }): for that
// option the stat leads, and the headline it replaces takes its place among
// the stats (the speed asked for, not the time typed in). The tool, its
// worked examples and a localized page read the same output.
export function outputFor(output, input) {
  const by = output && output.headlineBy;
  const path = by && input ? by.stats[input[by.field]] : undefined;
  const i = path && output.headline ? (output.stats || []).findIndex((s) => s.path === path) : -1;
  if (i < 0) return output;
  const stats = [...output.stats];
  stats[i] = output.headline;
  return { ...output, headline: output.stats[i], stats };
}

// What the form shows for a state: the result, an error, or null while the
// place index is still loading (EngineTool and the server render share it).
// `lang` is the page language (how typed numbers are read, see runWith).
export function resultFor(fn, tool, state, places, lang) {
  if (!state) return null;
  // Before the place index arrives, the default places carry their own
  // coordinates: a tool that needs no search shows its result at once.
  if (tool.needsPlaces && !places) {
    const r = runWith(fn, tool, state, { places: null, lang });
    return r.ok ? r : null;
  }
  // An emptied field asks to be filled in rather than fall back to its default.
  const cleared = clearedField(tool, state);
  if (cleared) return { ok: false, errorCode: 'required', field: cleared };
  return runWith(fn, tool, state, { places, lang });
}
