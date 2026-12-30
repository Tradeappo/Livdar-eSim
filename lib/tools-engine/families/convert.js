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
//   compound (optional)           'stonePounds' or 'feetInches' (COMPOUND below): the
//                                 value as whole units and the rest (10 st 10 lb), and
//                                 a field for the rest when the value is in the larger unit
//   nearby (optional)             'scaled': nearby rows a step apart that grows with the
//                                 value (scaledStep in engines/units.js)
//
// The factor line is computed from the unit table, so a page can never state
// a factor that differs from what the engine uses.

import { schemaField as f, EngineInputError } from '../core.js';
import { UNIT_TABLES, convertUnits, PAIR_ONLY_UNITS, nearbyValues, scaledStep, stonePounds, feetInches } from '../engines/units.js';
import { CONVERT_ART } from './convert-specs/art.js';

const NIST = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };
const LABEL = { length: 'Length', distance: 'Distance', mass: 'Weight', volume: 'Volume', area: 'Area', speed: 'Speed', pressure: 'Pressure', time: 'Time', power: 'Power', torque: 'Torque', force: 'Force', temperature: 'Temperature', angularSpeed: 'Rotational speed', frequency: 'Frequency', current: 'Current', charge: 'Charge', voltage: 'Voltage', illuminance: 'Illuminance', dataRate: 'Data rate' };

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
    // Rows 10 degrees apart as a rule, none below absolute zero (see nearbyValues).
    const toTarget = (v) => TEMPERATURE[to][3](from[2](v));
    values.nearby = nearbyValues(input.value, 10, toTarget, round(from[3](0), 12)).map((v) => ({
      from: { n: v, u: from[1] }, to: { n: toTarget(v), u: TEMPERATURE[to][1] },
    }));
    return { values };
  };
}

// Whole units and the rest in the smaller unit, the way heights (5 ft 10.9 in)
// and body weights (10 st 10 lb) are written in the US, the UK and Ireland: a
// stat after the larger unit, and a field for the rest, shown while the value
// is in the larger unit, so 10 st and 10 lb are entered as they are said.
export const COMPOUND = {
  stonePounds: {
    path: 'stonePounds', dim: 'mass', unit: 'st', rest: 'lb', per: 14, field: 'plusLb', label: 'and pounds', stat: 'Stone and pounds', show: (v) => stonePounds(v.kg.n),
    method: 'Stone and pounds: whole stones, then the remaining pounds to one decimal (150 lb = 10 st 10 lb); stone and pounds entered together count as stone + pounds / 14.',
  },
  feetInches: {
    path: 'feetInches', dim: 'length', unit: 'ft', rest: 'in', per: 12, field: 'plusIn', label: 'and inches', stat: 'Feet and inches', show: (v) => feetInches(v.m.n),
    method: 'Feet and inches: whole feet, then the remaining inches to one decimal (180 cm = 5 ft 10.9 in); feet and inches entered together count as feet + inches / 12.',
  },
};
const compoundField = (c) => f(c.field, 'number', { label: c.label, suffix: c.rest, default: 0, required: false, min: 0, max: 1e12, showWhen: { field: 'from', in: [c.unit] } });
// The value with the rest added, when it is in the larger unit.
const withRest = (input, c) => (c && input.from === c.unit && input[c.field] > 0 ? { ...input, value: input.value + input[c.field] / c.per } : input);
// Stats with the compound one right after the stat of its larger unit.
const withCompoundStat = (stats, c) => (c ? stats.flatMap((s) => (s.path === c.unit ? [s, { path: c.path, format: 'unitPair', label: c.stat }] : [s])) : stats);
const compoundValues = (values, c) => (c ? { ...values, [c.path]: c.show(values) } : values);
function compoundOf(spec) {
  if (!spec.compound) return null;
  const c = COMPOUND[spec.compound];
  if (!c || c.dim !== spec.dim) throw new Error(`${spec.slug}: compound ${spec.compound} does not fit ${spec.dim}`);
  return c;
}

// The engine of one pair: the pair in the headline, both ways; any other unit
// converts to the pair's second unit. opts: { compound, nearby } of the spec.
export function pairEngine(dim, a, b, opts = {}) {
  if (dim === 'temperature') return temperatureEngine(a, b);
  const c = compoundOf({ ...opts, dim });
  return (raw) => {
    if (!(raw.value >= 0)) throw new EngineInputError('negative_value', 'value');
    if (!UNIT_TABLES[dim].units[raw.from]) throw new EngineInputError('unknown_unit', 'from');
    const input = withRest(raw, c);
    // Converting from the second unit goes back to the first, unless the
    // page sets `back` (a hidden field a localized page can default, e.g.
    // kW back to PS rather than hp on German pages).
    const back = input.back && UNIT_TABLES[dim].units[input.back] && input.back !== b ? input.back : a;
    const to = input.from === b ? back : b;
    const step = opts.nearby === 'scaled' ? scaledStep(input.value) : undefined;
    return { values: compoundValues(convertUnits({ ...input, to }, dim, { step }), c) };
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
  const c = compoundOf(spec);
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
      f('from', 'select', { label: 'From', default: a, options: codes.map((u) => ({ value: u, label: optionLabel(dim, u) })) }),
      // Unit shown when converting from b: the first entry of spec.back by
      // default; hidden, set only by a localized page's defaults.
      ...(spec.back ? [f('back', 'select', { label: `${spec.B} back to`, default: spec.back[0], hidden: true, options: spec.back.map((u) => ({ value: u, label: optionLabel(dim, u) })) })] : []),
      ...(c ? [compoundField(c)] : []),
    ],
    output: {
      headline: qty('headline', 'Converted'),
      stats: withCompoundStat([b, a, ...(spec.also || [])].map((u) => qty(u, nameOf(dim, u))), c),
      table: { path: 'nearby', columns: [{ path: 'from', label: 'Entered', format: 'qty' }, { path: 'to', label: 'Converted', format: 'qty' }] },
    },
    answer: spec.answer,
    method: [factorLine(dim, a, b), ...(spec.method || []), ...(c ? [c.method] : []), dim === 'temperature'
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
//   line, intro (optional)  replace the generated line and intro (units that are not metric or US)
//   basis, sources (optional)  replace the NIST basis sentence and add sources, for units
//                           that SP 811 does not define (bits and bytes)
//   sourceIds (optional)    registered sources (sources.js) besides NIST
//   compound (optional)     as for a pair
export function hubEngine(dim, opts = {}) {
  const c = compoundOf({ ...opts, dim });
  return (raw) => {
    const t = UNIT_TABLES[dim].units;
    if (!(raw.value >= 0)) throw new EngineInputError('negative_value', 'value');
    if (!t[raw.from]) throw new EngineInputError('unknown_unit', 'from');
    if (!t[raw.to]) throw new EngineInputError('unknown_unit', 'to');
    return { values: compoundValues(convertUnits(withRest(raw, c), dim), c) };
  };
}

export function buildHubTool(spec) {
  const { dim, units } = spec;
  const opts = units.map((u) => ({ value: u, label: optionLabel(dim, u) }));
  const t = UNIT_TABLES[dim].units;
  const c = compoundOf(spec);
  return {
    status: 'HOLD', researchDecision: 'MEASURED_CONVERT_FAMILY', riskClass: 'low', batch: 'convert',
    id: spec.id, category: spec.cat, family: 'units', slug: spec.slug, fn: fnName(spec), engineId: 'UNITS',
    sourceIds: ['nistUnits', ...(spec.sourceIds || [])], sources: [NIST, ...(spec.sources || [])],
    name: `${spec.A} converter`, line: spec.line || `Any ${lc(spec.A)} unit to any other, metric and US`,
    title: spec.title, description: spec.description,
    h1: `${spec.A} unit converter`,
    intro: spec.intro || `Enter a ${lc(spec.A)}, then choose the unit it is in and the unit you need.`,
    inputs: [
      f('value', 'number', { label: LABEL[dim], default: spec.value, min: 0, max: 1e12 }),
      f('from', 'select', { label: 'From', default: spec.from, options: opts }),
      ...(c ? [compoundField(c)] : []),
      f('to', 'select', { label: 'To', default: spec.to, options: opts }),
    ],
    output: {
      headline: { path: 'headline', format: 'qty', label: 'Converted' },
      stats: withCompoundStat(units.map((u) => ({ path: u, format: 'qty', label: nameOf(dim, u) })), c),
      table: { path: 'nearby', columns: [{ path: 'from', label: 'Entered', format: 'qty' }, { path: 'to', label: 'Converted', format: 'qty' }] },
    },
    answer: spec.answer,
    method: [
      `Every unit is defined by an exact factor to the ${nameOf(dim, UNIT_TABLES[dim].base).toLowerCase()}: ${units.filter((c) => c !== UNIT_TABLES[dim].base).map((c) => `1 ${symbolOf(dim, c)} = ${fmt(t[c][2] / t[UNIT_TABLES[dim].base][2])} ${symbolOf(dim, UNIT_TABLES[dim].base)}`).join('; ')}.`,
      spec.basis || 'A value is converted to that base unit and then to the unit you chose; factors come from the exact definitions listed by NIST (SP 811, Appendix B), and only the display is rounded.',
      ...(spec.method || []),
      ...(c ? [c.method] : []),
    ],
    limits: spec.limits,
    examples: spec.examples.map(([id, tt, value, from, to]) => ({ id, title: tt, input: { value, from, to } })),
    cta: spec.cta, cta2: spec.cta2, related: spec.related,
    art: CONVERT_ART[spec.slug],
  };
}


// Universal converter: one value, the unit it is in (any kind), and every
// unit of the same kind at once. The headline is the usual counterpart in the
// other system (metric to US and back), so the most wanted answer comes first.
const UNIVERSAL_DIMS = ['length', 'mass', 'volume', 'area', 'temperature', 'speed', 'pressure', 'power'];
// Units that only pair converters and hubs use (PAIR_ONLY_UNITS) are not
// listed here. The length table holds the mile and the nautical mile.
const universalTable = (dim) => Object.fromEntries(Object.entries(UNIT_TABLES[dim].units).filter(([c]) => !PAIR_ONLY_UNITS.has(`${dim}.${c}`)));
const COUNTERPART = {
  'length.m': 'ft', 'length.cm': 'in', 'length.mm': 'in', 'length.km': 'mi', 'length.in': 'cm', 'length.ft': 'm', 'length.yd': 'm', 'length.mi': 'km', 'length.nmi': 'km', 'length.mil': 'mm',
  'mass.kg': 'lb', 'mass.g': 'oz', 'mass.dag': 'oz', 'mass.lb': 'kg', 'mass.oz': 'g', 'mass.st': 'kg', 'mass.t': 'tonUs', 'mass.tonUs': 't', 'mass.tonUk': 't',
  'volume.l': 'galUs', 'volume.ml': 'flozUs', 'volume.cl': 'flozUs', 'volume.hl': 'galUs', 'volume.cm3': 'ml', 'volume.m3': 'ft3', 'volume.galUs': 'l', 'volume.galUk': 'l', 'volume.qtUs': 'l', 'volume.pintUs': 'ml', 'volume.cupUs': 'ml', 'volume.flozUs': 'ml', 'volume.tbspUs': 'ml', 'volume.tspUs': 'ml', 'volume.ft3': 'm3', 'volume.yd3': 'm3', 'volume.in3': 'cm3',
  'area.m2': 'ft2', 'area.ft2': 'm2', 'area.yd2': 'm2', 'area.ha': 'acre', 'area.acre': 'ha', 'area.km2': 'mi2', 'area.mi2': 'km2',
  'temperature.c': 'f', 'temperature.f': 'c', 'temperature.k': 'c',
  'speed.kmh': 'mph', 'speed.mph': 'kmh', 'speed.ms': 'kmh', 'speed.kn': 'kmh',
  'pressure.bar': 'psi', 'pressure.psi': 'bar', 'pressure.kpa': 'psi', 'pressure.atm': 'bar', 'pressure.mpa': 'psi',
  'power.kw': 'hp', 'power.hp': 'kw', 'power.ps': 'kw', 'power.w': 'hp',
};
const universalOptions = () => UNIVERSAL_DIMS.flatMap((dim) => {
  const codes = dim === 'temperature' ? Object.keys(TEMPERATURE) : Object.keys(universalTable(dim));
  return codes.map((c) => {
    const [name, sym] = dim === 'temperature' ? TEMPERATURE[c] : universalTable(dim)[c];
    return { value: `${dim}.${c}`, label: `${LABEL[dim]}: ${name.replace(/ \([^)]*\)$/, '')} (${sym})` };
  });
});

export function universalEngine() {
  return (input) => {
    const [dim, code] = String(input.from || '').split('.');
    if (!UNIVERSAL_DIMS.includes(dim)) throw new EngineInputError('unknown_unit', 'from');
    const v = input.value;
    if (dim === 'temperature') {
      if (!TEMPERATURE[code]) throw new EngineInputError('unknown_unit', 'from');
      const k = TEMPERATURE[code][2](v);
      if (k < -1e-9) throw new EngineInputError('below_absolute_zero', 'value');
      const rows = Object.entries(TEMPERATURE).map(([c, [name, sym, , fromK]]) => ({ code: c, unit: name, value: { n: fromK(k), u: sym } }));
      const target = rows.find((r) => r.code === COUNTERPART[input.from]);
      return { values: { headline: target.value, kind: LABEL[dim], all: rows } };
    }
    const t = universalTable(dim);
    if (!t[code]) throw new EngineInputError('unknown_unit', 'from');
    if (!(v >= 0)) throw new EngineInputError('negative_value', 'value');
    const base = v * t[code][2];
    const rows = Object.entries(t).map(([c, [name, sym, factor]]) => ({ code: c, unit: name, value: { n: base / factor, u: sym } }));
    const target = rows.find((r) => r.code === COUNTERPART[input.from]) || rows.find((r) => r.code !== code);
    return { values: { headline: target.value, kind: LABEL[dim], all: rows } };
  };
}

export function buildUniversalTool(spec) {
  return {
    status: 'HOLD', researchDecision: 'MEASURED_CONVERT_FAMILY', riskClass: 'low', batch: 'convert',
    id: spec.id, category: spec.cat, family: 'units', slug: spec.slug, fn: fnName(spec), engineId: 'UNITS',
    sourceIds: ['nistUnits'], sources: [NIST],
    name: spec.name, line: spec.line, title: spec.title, description: spec.description,
    h1: spec.h1, intro: spec.intro,
    inputs: [
      f('value', 'number', { label: 'Value', default: spec.value, min: -1000, max: 1e12 }),
      f('from', 'select', { label: 'Unit it is in', default: spec.from, options: universalOptions() }),
    ],
    output: {
      headline: { path: 'headline', format: 'qty', label: 'Converted' },
      stats: [{ path: 'kind', label: 'Kind of unit', format: 'text' }],
      table: { path: 'all', columns: [{ path: 'unit', label: 'Unit', format: 'text' }, { path: 'value', label: 'Value', format: 'qty' }] },
    },
    answer: spec.answer, method: spec.method, limits: spec.limits,
    examples: spec.examples.map(([id, tt, value, from]) => ({ id, title: tt, input: { value, from } })),
    cta: spec.cta, cta2: spec.cta2, related: spec.related,
    art: CONVERT_ART[spec.slug],
  };
}

const build = (spec) => (spec.universal ? buildUniversalTool(spec) : spec.hub ? buildHubTool(spec) : buildConvertTool(spec));
const engineOf = (spec) => (spec.universal ? universalEngine() : spec.hub ? hubEngine(spec.dim, spec) : pairEngine(spec.dim, spec.a, spec.b, spec));
export const convertTools = (specs) => specs.map(build);
export const convertFunctions = (specs) => Object.fromEntries(specs.map((s) => [fnName(s), engineOf(s)]));
export { build as buildFamilyTool, engineOf as familyEngine };
