// Central localization, second generator: the translation memory.
//
// Every user-visible English string of a tool definition (name, title, labels,
// options, result labels, answer, method, limits, examples, terms) is looked
// up in one memory per language (../tm/<lang>.js), keyed by the English text.
// A string shared by many tools ("Step", "metres (m)", "Interest rate") is
// translated once for all of them. A page exists only when every string of the
// tool is in the memory and the result passes the same checks as a hand-written
// page; otherwise the tool is reported with what is missing and no page is made.
//
// Tools whose engine writes English into the result (an output of format
// 'text', or a headline or stat in a format that is not localized, see
// ../format.js) are left to hand-written packs, unless the tool is listed in
// RESULT_TEXT (eligible.js): then its texts are memory entries too, by template
// (../result-text.js), and the browser translates each result with them. The assumption texts the engine writes on the
// default run are listed in ../tm/runtime.js (generated) and must be in the
// memory or the pack too; the memory then also answers translateAssumption.
//
// Like every localized page, a generated page is HOLD until the owner approves
// it (approvals.js); approve.mjs leaves generated pages out unless asked.

import { LOCALIZED_FORMATS } from '../format.js';
import { NEUTRAL_TEXT, MARKET_DEFAULTS, FAQ_SKIP, RESULT_TEXT, RESULT_RUNS } from './eligible.js';
import { HOME_PLACES } from '../home-places.js';
import { LANGUAGES } from '../locales.js';
import { ENGINE_FAQ } from '../../faq.js';

const has = (s) => typeof s === 'string' && s.trim() !== '';
const pathKey = (p) => (Array.isArray(p) ? p.join(',') : p);

// The English strings of a tool, in a fixed order (shared with the export
// script, so the memory files list exactly what a page needs).
export function toolStrings(tool) {
  const s = [tool.name, tool.line, tool.title, tool.description, tool.h1, tool.intro, tool.answer, ...(tool.method || []), ...(tool.limits || [])];
  for (const f of tool.inputs || []) {
    s.push(f.label, f.hint, f.placeholder, f.suffix);
    if (f.options && f.geo !== 'country') for (const o of f.options) s.push(o.label);
    for (const i of f.item || []) { s.push(i.label); for (const o of i.options || []) s.push(o.label); }
  }
  const o = tool.output || {};
  if (o.headline) s.push(o.headline.label);
  for (const x of o.stats || []) s.push(x.label);
  for (const c of o.table?.columns || []) s.push(c.label);
  if (o.chart) s.push(o.chart.label, o.chart.x.label, ...o.chart.series.map((x) => x.label), ...(o.chart.marks || []).map((m) => m.label), o.chart.fit?.label);
  for (const tb of o.tables || []) { s.push(tb.label); for (const c of tb.columns) s.push(c.label); }
  for (const e of tool.examples || []) s.push(e.title);
  if (o.figure) s.push(o.figure.label, ...Object.values(o.figure.words || {}));
  if (o.picker) s.push(o.picker.label);
  for (const v of Object.values(tool.terms || {})) s.push(v);
  for (const w of tool.widgets || []) for (const v of Object.values(w.labels || {})) s.push(v);
  return [...new Set(s.filter(has))];
}

// A result in format 'text' is English unless the tool lists it as carrying no
// words (NEUTRAL_TEXT in eligible.js: size codes, clock times, UTC offsets).
export function writesEnglishText(tool, neutral = NEUTRAL_TEXT[tool.slug] || []) {
  const o = tool.output || {};
  const translated = RESULT_TEXT.includes(tool.slug);
  const free = (x, key) => x.format === 'text' && !translated && !neutral.includes(key);
  if ([o.headline, ...(o.stats || [])].some((x) => x && free(x, pathKey(x.path)))) return true;
  if ((o.table?.columns || []).some((c) => free(c, `table.${c.path}`))) return true;
  return [o.headline, ...(o.stats || [])].some((x) => x && !LOCALIZED_FORMATS.includes(x.format));
}

// The English questions of a tool (lib/tools-engine/faq.js), as memory keys.
// Optional: a memory page carries its questions only when every question and
// answer is in the memory.
export const faqStrings = (tool) => (ENGINE_FAQ[tool.slug] || []).flatMap((f) => [f.q, f.a]);

// The inputs a memory page is checked with beyond its defaults and examples:
// every choice of its select inputs (all combinations up to 32, else one input
// at a time), so text the engine writes for another choice is in the memory
// too. Currency and country lists are left out: they change no wording.
export function choiceRuns(tool, defaults) {
  const sel = (tool.inputs || []).filter((f) => f.options && f.name !== 'currency' && f.geo !== 'country');
  if (!sel.length) return [];
  const total = sel.reduce((n, f) => n * f.options.length, 1);
  if (total <= 32) {
    return sel.reduce((acc, f) => acc.flatMap((a) => f.options.map((o) => ({ ...a, [f.name]: o.value }))), [{ ...defaults }]);
  }
  return sel.flatMap((f) => f.options.map((o) => ({ ...defaults, [f.name]: o.value })));
}

// The inputs the texts of a RESULT_TEXT tool are collected and checked with:
// each run above, again with every number input at other values (zero, negative,
// a fraction, large, tiny) and with the tool's own RESULT_RUNS.
const NUMBERS = [0, 1, 2, -7, 2.5, 8, 90, 49, 1000000, 0.00001];
export function resultRuns(tool, defaults, runs) {
  if (!RESULT_TEXT.includes(tool.slug)) return [];
  const nums = (tool.inputs || []).filter((f) => f.type === 'number' || f.type === 'integer');
  const own = RESULT_RUNS[tool.slug] || [];
  return [
    ...runs.flatMap((r) => nums.flatMap((f) => NUMBERS.map((v) => ({ ...r, [f.name]: v })))),
    ...runs.flatMap((r) => own.map((o) => ({ ...r, ...o }))),
    ...own.map((o) => ({ ...defaults, ...o })),
  ];
}

// Every value of an output in format 'text': [where, value].
export function textValues(tool, values) {
  const o = tool.output || {};
  const get = (p) => (Array.isArray(p) ? null : String(p).split('.').reduce((a, k) => a?.[k], values));
  const out = [];
  for (const x of [o.headline, ...(o.stats || [])]) if (x && x.format === 'text') out.push([`text.${x.path}`, get(x.path)]);
  const rows = o.table ? get(o.table.path) : null;
  for (const c of o.table?.columns || []) if (c.format === 'text' && Array.isArray(rows)) for (const row of rows) out.push([`text.table.${c.path}`, row?.[c.path]]);
  return out;
}

// The same limits as a hand-written page (tests/tools-engine-i18n.test.mjs).
function pageProblem(e, tool, lang) {
  if (!e.title.endsWith('| LIVDAR') || e.title.length > 75) return 'title';
  if (e.description.length < (['ja', 'ko'].includes(lang) ? 35 : 70) || e.description.length > 175) return 'description';
  if (!/^[a-z0-9\u00c0-\u024f\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af-]+$/.test(e.slug)) return 'slug';
  if (e.method.length !== (tool.method || []).length || e.limits.length !== (tool.limits || []).length) return 'lists';
  return null;
}

// tm: { slugs: { enSlug: localSlug }, strings: { english: translated,
// 'enSlug::english': translated for that tool only } }.
// runtime: the assumption texts of the default run (../tm/runtime.js);
// known(text): true when the pack already translates an assumption.
// Returns { entry } or { missing: [english strings], reason }.
// lang: the page language (description limits of tests/tools-engine-i18n.test.mjs).
export function tmEntry(tool, tm, runtime = [], known = () => false, lang = 'de') {
  if (!tm) return { reason: 'no_memory' };
  if (writesEnglishText(tool)) return { reason: 'english_text_output' };
  const slug = tm.slugs?.[tool.slug];
  const missing = [...toolStrings(tool), ...runtime.filter((a) => !known(a))].filter((x) => !has(tm.strings?.[x]));
  if (!slug || missing.length) return { reason: slug ? 'strings' : 'slug', missing };
  // A key "<enSlug>::<English>" translates that string for one tool only, when
  // the same English word means something else elsewhere ("Length" of a booking).
  const tr = (x) => (has(x) ? (tm.strings[`${tool.slug}::${x}`] ?? tm.strings[x]) : x);
  const map = (list, key, val) => Object.fromEntries(list.filter((x) => has(val(x))).map((x) => [key(x), tr(val(x))]));
  const inputs = tool.inputs || [];
  const o = tool.output || {};
  const e = {
    auto: 'tm', slug,
    ...(RESULT_TEXT.includes(tool.slug) ? { resultText: true } : {}),
    name: tr(tool.name), line: tr(tool.line), title: tr(tool.title), description: tr(tool.description), h1: tr(tool.h1), intro: tr(tool.intro),
    labels: map(inputs, (f) => f.name, (f) => f.label),
    hints: map(inputs, (f) => f.name, (f) => f.hint),
    placeholders: map(inputs, (f) => f.name, (f) => f.placeholder),
    suffixes: map(inputs, (f) => f.name, (f) => f.suffix),
    options: Object.fromEntries(inputs.filter((f) => f.options && f.geo !== 'country').map((f) => [f.name, map(f.options, (x) => x.value, (x) => x.label)])),
    items: Object.fromEntries(inputs.filter((f) => f.item).map((f) => [f.name, map(f.item, (i) => i.name, (i) => i.label)])),
    itemOptions: Object.fromEntries(inputs.filter((f) => f.item).map((f) => [f.name, Object.fromEntries(f.item.filter((i) => i.options).map((i) => [i.name, map(i.options, (x) => x.value, (x) => x.label)]))])),
    out: map([o.headline, ...(o.stats || [])].filter(Boolean), (x) => pathKey(x.path), (x) => x.label),
    cols: map([...(o.table?.columns || []), ...(o.tables || []).flatMap((tb) => tb.columns)], (c) => c.path, (c) => c.label),
    ...(o.tables ? { tableLabels: map(o.tables, (tb) => tb.path, (tb) => tb.label) } : {}),
    ...(o.chart ? { chart: {
      label: tr(o.chart.label), x: tr(o.chart.x.label),
      series: map(o.chart.series, (x) => x.path, (x) => x.label),
      ...(o.chart.marks ? { marks: map(o.chart.marks, (m) => m.path, (m) => m.label) } : {}),
      ...(o.chart.fit ? { fit: tr(o.chart.fit.label) } : {}),
    } } : {}),
    answer: tr(tool.answer), method: (tool.method || []).map(tr), limits: (tool.limits || []).map(tr),
    examples: map(tool.examples || [], (x) => x.id, (x) => x.title),
    ...(o.figure ? { figure: { label: tr(o.figure.label), ...(o.figure.words ? { words: Object.fromEntries(Object.entries(o.figure.words).map(([k, v]) => [k, tr(v)])) } : {}) } } : {}),
    ...(o.picker ? { picker: { label: tr(o.picker.label) } } : {}),
    ...(tool.terms ? { terms: Object.fromEntries(Object.entries(tool.terms).map(([k, v]) => [k, tr(v)])) } : {}),
    ...(tool.widgets ? { widgets: Object.fromEntries(tool.widgets.map((w) => [w.kind, Object.fromEntries(Object.entries(w.labels || {}).map(([k, v]) => [k, tr(v)]))])) } : {}),
  };
  // Market defaults: a place opens on the home city or airport of the language
  // (home-places.js), a unit switch on metric, then the pair's own defaults
  // (eligible.js). The currency follows the market in localizeTool.
  const home = HOME_PLACES[lang] || {};
  const placeDefaults = Object.fromEntries(inputs.filter((f) => f.type === 'place' && f.default && home[f.default.kind]).map((f) => [f.name, home[f.default.kind]]));
  // A unit switch with a metric preset opens on it in a metric market.
  const metric = LANGUAGES[lang]?.units === 'metric'
    ? Object.assign({}, ...inputs.filter((f) => f.presets?.metric && f.default !== 'metric' && f.options?.some((o) => o.value === 'metric')).map((f) => ({ [f.name]: 'metric', ...f.presets.metric })))
    : {};
  const defaults = { ...placeDefaults, ...metric, ...(MARKET_DEFAULTS[`${lang}:${tool.slug}`] || {}) };
  if (Object.keys(defaults).length) e.defaults = defaults;
  const faq = ENGINE_FAQ[tool.slug] || [];
  if (faq.length && !FAQ_SKIP[`${lang}:${tool.slug}`] && faqStrings(tool).every((x) => has(tm.strings?.[x]))) e.faq = faq.map((f) => ({ q: tr(f.q), a: tr(f.a) }));
  const problem = pageProblem(e, tool, lang);
  return problem ? { reason: problem } : { entry: e };
}
