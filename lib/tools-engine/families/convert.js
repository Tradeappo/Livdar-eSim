// Converter factory: one declarative spec per measured unit pair becomes a
// complete engine tool (inputs, outputs, nearby table, method with the exact
// factor, sources, CTAs) and its engine function. Only what differs between
// pairs is written by hand: the description, the worked answer, the limits and
// the examples, so no two pages share their substance.
//
// Spec fields:
//   id, slug, cat, dim, a, b      the pair (codes of UNIT_TABLES in engines/units.js,
//                                 or of TEMPERATURE below for dim 'temperature')
//   also                          other units of the dimension shown as options and stats
//   A, B                          display names of the pair ("Cups", "Quarts")
//   title (optional)              when the generated title would exceed 70 characters
//   description, answer, limits   written per pair
//   value                         default input; examples: [id, title, value, from]
//   cta, cta2, related            LIVDAR CTAs and related tool slugs
//   method (optional)             extra method lines after the factor line
//
// The factor line is computed from the unit table, so a page can never state
// a factor that differs from what the engine uses.

import { schemaField as f, EngineInputError } from '../core.js';
import { UNIT_TABLES, convertUnits } from '../engines/units.js';
import { CONVERT_ART } from './convert-specs/art.js';

const NIST = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };
const LABEL = { length: 'Length', distance: 'Distance', mass: 'Weight', volume: 'Volume', area: 'Area', speed: 'Speed', pressure: 'Pressure', time: 'Time', power: 'Power', torque: 'Torque', force: 'Force', temperature: 'Temperature' };

// Temperature is affine, so it has its own small table: to and from kelvin.
export const TEMPERATURE = {
  c: ['Celsius', '°C', (v) => v + 273.15, (k) => k - 273.15],
  f: ['Fahrenheit', '°F', (v) => ((v - 32) * 5) / 9 + 273.15, (k) => ((k - 273.15) * 9) / 5 + 32],
  k: ['Kelvin', 'K', (v) => v, (k) => k],
};

const unitOf = (dim, code) => (dim === 'temperature' ? TEMPERATURE[code] : UNIT_TABLES[dim]?.units[code]);
const symbolOf = (dim, code) => unitOf(dim, code)[1];
const nameOf = (dim, code) => unitOf(dim, code)[0];
// "Metric horsepower (PS)" plus the symbol would read "(PS) (PS)": drop a trailing
// parenthesis from the name when it only repeats or qualifies the symbol.
const optionLabel = (dim, code) => `${nameOf(dim, code).replace(/ \([^)]*\)$/, '')} (${symbolOf(dim, code)})`;
const camel = (slug) => 'cv' + slug.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('');
export const fnName = (spec) => camel(spec.slug);

const round = (x, sig = 10) => (x === 0 ? 0 : Number(x.toPrecision(sig)));
const fmt = (x) => String(round(x)).replace(/e\+?(-?\d+)/, ' x 10^$1');

function temperatureEngine(a, b) {
  return (input) => {
    const from = TEMPERATURE[input.from];
    if (!from) throw new EngineInputError('unknown_unit', 'from');
    const k = from[2](input.value);
    if (k < -1e-9) throw new EngineInputError('below_absolute_zero', 'value');
    const to = input.from === a ? b : a;
    const values = {};
    for (const [code, [, sym, , fromK]] of Object.entries(TEMPERATURE)) values[code] = { n: fromK(k), u: sym };
    values.headline = values[to];
    values.nearby = [-20, -10, 0, 10, 20].map((d) => input.value + d).filter((v) => from[2](v) >= 0).map((v) => ({
      from: { n: v, u: from[1] }, to: { n: TEMPERATURE[to][3](from[2](v)), u: TEMPERATURE[to][1] },
    }));
    return { values };
  };
}

// The engine of one pair: the pair in the headline, both ways; any other unit
// converts to the pair's second unit.
export function pairEngine(dim, a, b) {
  if (dim === 'temperature') return temperatureEngine(a, b);
  return (input) => {
    if (!(input.value >= 0)) throw new EngineInputError('negative_value', 'value');
    if (!UNIT_TABLES[dim].units[input.from]) throw new EngineInputError('unknown_unit', 'from');
    // Converting from the second unit goes back to the first, unless the
    // page sets `back` (a hidden field a localized page can default, e.g.
    // kW back to PS rather than hp on German pages).
    const back = input.back && UNIT_TABLES[dim].units[input.back] && input.back !== b ? input.back : a;
    const to = input.from === b ? back : b;
    return { values: convertUnits({ ...input, to }, dim) };
  };
}

function factorLine(dim, a, b) {
  const sa = symbolOf(dim, a); const sb = symbolOf(dim, b);
  if (dim === 'temperature') {
    const line = { 'c-k': 'K = °C + 273.15; °C = K - 273.15.', 'f-k': 'K = (°F - 32) x 5/9 + 273.15; °F = (K - 273.15) x 9/5 + 32.', 'c-f': '°F = °C x 9/5 + 32.' };
    return line[`${a}-${b}`] || line[`${b}-${a}`];
  }
  const t = UNIT_TABLES[dim].units;
  return `1 ${sa} = ${fmt(t[a][2] / t[b][2])} ${sb}; 1 ${sb} = ${fmt(t[b][2] / t[a][2])} ${sa}.`;
}

// Lowercases a unit name for running text, keeping acronyms (US, UK, PSI)
// and the proper names Celsius and Fahrenheit as written.
const KEEP = new Set(['Celsius', 'Fahrenheit']);
const lc = (name) => name.split(' ').map((w) => (KEEP.has(w) || /.[A-Z]/.test(w) ? w : w.toLowerCase())).join(' ');
// Sentence case for headings: 'US Gallons' gives 'US gallons', 'kPa' stays.
const sc = (name) => { const s = lc(name); return /^[a-z]/.test(s) && !/^\S*[A-Z]/.test(s) ? s[0].toUpperCase() + s.slice(1) : s; };

export function buildConvertTool(spec) {
  const { dim, a, b } = spec;
  const codes = [a, b, ...(spec.also || [])];
  const sa = symbolOf(dim, a); const sb = symbolOf(dim, b);
  const qty = (path, label) => ({ path, format: 'qty', label });
  const long = `${spec.A} to ${spec.B} Converter (${sa} to ${sb}, and ${sb} to ${sa}) | LIVDAR`;
  const mid = `${spec.A} to ${spec.B} Converter (and ${spec.B} to ${spec.A}) | LIVDAR`;
  const title = spec.title || [long, mid].find((t) => t.length <= 70) || `${spec.A} to ${spec.B} Converter (${sa} to ${sb}) | LIVDAR`;
  return {
    status: 'HOLD', researchDecision: 'MEASURED_CONVERT_FAMILY', riskClass: 'low', batch: 'convert',
    id: spec.id, category: spec.cat, family: 'units', slug: spec.slug, fn: fnName(spec), engineId: 'UNITS',
    sourceIds: ['nistUnits'], sources: [NIST],
    name: `${spec.A} to ${spec.B}`,
    line: `${sc(spec.A)} to ${lc(spec.B)}, and ${lc(spec.B)} to ${lc(spec.A)}`,
    title,
    description: spec.description,
    h1: `${sc(spec.A)} to ${lc(spec.B)} converter`,
    intro: `Enter a value in ${lc(spec.A)}; switch the unit to ${lc(spec.B)} to convert the other way.`,
    inputs: [
      f('value', 'number', { label: LABEL[dim], default: spec.value, ...(dim === 'temperature' ? { min: -1000, max: 100000 } : { min: 0, max: 1e12 }) }),
      f('from', 'select', { label: 'From', default: a, options: codes.map((c) => ({ value: c, label: optionLabel(dim, c) })) }),
      // Unit shown when converting from b: the first entry of spec.back by
      // default; hidden, set only by a localized page's defaults.
      ...(spec.back ? [f('back', 'select', { label: `${spec.B} back to`, default: spec.back[0], hidden: true, options: spec.back.map((c) => ({ value: c, label: optionLabel(dim, c) })) })] : []),
    ],
    output: {
      headline: qty('headline', 'Converted'),
      stats: [b, a, ...(spec.also || [])].map((c) => qty(c, nameOf(dim, c))),
      table: { path: 'nearby', columns: [{ path: 'from', label: 'Entered', format: 'qty' }, { path: 'to', label: 'Converted', format: 'qty' }] },
    },
    answer: spec.answer,
    method: [factorLine(dim, a, b), ...(spec.method || []), dim === 'temperature'
      ? 'The kelvin scale starts at absolute zero (0 K = -273.15 °C); the formulas are exact by definition (SI, NIST SP 811); only the display is rounded.'
      : 'Factors come from the exact definitions listed by NIST (SP 811, Appendix B); only the display is rounded.'],
    limits: spec.limits,
    examples: spec.examples.map(([id, t, value, from]) => ({ id, title: t, input: { value, from } })),
    cta: spec.cta, cta2: spec.cta2, related: spec.related,
    art: CONVERT_ART[spec.slug],
  };
}

// A hub converts between any two units of one dimension: the user picks
// both units. Spec fields as for a pair, without a and b, plus:
//   units    the unit codes offered, in display order
//   from, to the default units; title is required (a list of units is long)
//   examples [id, title, value, from, to]
export function hubEngine(dim) {
  return (input) => {
    const t = UNIT_TABLES[dim].units;
    if (!(input.value >= 0)) throw new EngineInputError('negative_value', 'value');
    if (!t[input.from]) throw new EngineInputError('unknown_unit', 'from');
    if (!t[input.to]) throw new EngineInputError('unknown_unit', 'to');
    return { values: convertUnits(input, dim) };
  };
}

export function buildHubTool(spec) {
  const { dim, units } = spec;
  const opts = units.map((c) => ({ value: c, label: optionLabel(dim, c) }));
  const t = UNIT_TABLES[dim].units;
  return {
    status: 'HOLD', researchDecision: 'MEASURED_CONVERT_FAMILY', riskClass: 'low', batch: 'convert',
    id: spec.id, category: spec.cat, family: 'units', slug: spec.slug, fn: fnName(spec), engineId: 'UNITS',
    sourceIds: ['nistUnits'], sources: [NIST],
    name: `${spec.A} converter`, line: `Any ${lc(spec.A)} unit to any other, metric and US`,
    title: spec.title, description: spec.description,
    h1: `${spec.A} unit converter`,
    intro: `Enter a ${lc(spec.A)}, then choose the unit it is in and the unit you need.`,
    inputs: [
      f('value', 'number', { label: LABEL[dim], default: spec.value, min: 0, max: 1e12 }),
      f('from', 'select', { label: 'From', default: spec.from, options: opts }),
      f('to', 'select', { label: 'To', default: spec.to, options: opts }),
    ],
    output: {
      headline: { path: 'headline', format: 'qty', label: 'Converted' },
      stats: units.map((c) => ({ path: c, format: 'qty', label: nameOf(dim, c) })),
      table: { path: 'nearby', columns: [{ path: 'from', label: 'Entered', format: 'qty' }, { path: 'to', label: 'Converted', format: 'qty' }] },
    },
    answer: spec.answer,
    method: [
      `Every unit is defined by an exact factor to the ${nameOf(dim, UNIT_TABLES[dim].base).toLowerCase()}: ${units.filter((c) => c !== UNIT_TABLES[dim].base).map((c) => `1 ${symbolOf(dim, c)} = ${fmt(t[c][2] / t[UNIT_TABLES[dim].base][2])} ${symbolOf(dim, UNIT_TABLES[dim].base)}`).join('; ')}.`,
      'A value is converted to that base unit and then to the unit you chose; factors come from the exact definitions listed by NIST (SP 811, Appendix B), and only the display is rounded.',
      ...(spec.method || []),
    ],
    limits: spec.limits,
    examples: spec.examples.map(([id, tt, value, from, to]) => ({ id, title: tt, input: { value, from, to } })),
    cta: spec.cta, cta2: spec.cta2, related: spec.related,
    art: CONVERT_ART[spec.slug],
  };
}

const build = (spec) => (spec.hub ? buildHubTool(spec) : buildConvertTool(spec));
const engineOf = (spec) => (spec.hub ? hubEngine(spec.dim) : pairEngine(spec.dim, spec.a, spec.b));
export const convertTools = (specs) => specs.map(build);
export const convertFunctions = (specs) => Object.fromEntries(specs.map((s) => [fnName(s), engineOf(s)]));
export { build as buildFamilyTool, engineOf as familyEngine };
