// The translation packs and the functions that apply them. Pages use it on the
// server (at build time); the browser never loads it: a tool island gets
// browser.js and the strings of its own language (clientL10n), so its bundle
// does not grow with the number of tools or languages. Since the translation
// memory (auto/tm.js) it reads the English tool definitions.

import { TOOL_LOCALES, UI, MESSAGES_L10N } from './ui.js';
import { localSource } from './sources.js';
import * as de from './de.js';
import * as es from './es.js';
import * as pl from './pl.js';
import * as pt from './pt.js';
import { ja, id, ko } from './asia.js';
import * as fr from './fr.js';
import * as it from './it.js';
import { FAMILY_PACKS, FAMILY_ASSUMPTIONS } from './families/index.js';
import { FUEL_L10N } from './toolkit-fuel.js';
import { autoPacks, tmAssumptions } from './auto/index.js';
// Server side only (the browser gets browser.js and its own language's
// strings): the translation memory needs the English tool definitions.
import { PAGE_TOOLS } from '../tools.js';

export { TOOL_LOCALES, UI };
// Family translations (i18n/families) join each pack's tools.
const withFamilies = (lang, pack) => ({
  ...pack,
  tools: { ...pack.tools, ...(FAMILY_PACKS[lang] || {}) },
  assumptions: { ...(FAMILY_ASSUMPTIONS[lang] || {}), ...pack.assumptions },
});
const HAND = Object.fromEntries(Object.entries({ de, es, pl, pt, ja, id, ko, fr, it }).map(([l, p]) => [l, withFamilies(l, p)]));
// Generated entries (i18n/auto) join under the hand-written ones; see
// auto/index.js for the rules. AUTO_SKIPPED lists what was not generated.
const RESERVED = Object.fromEntries(Object.entries(FUEL_L10N).map(([l, t]) => [l, [t.slug]]));
// An assumption text the hand-written pack already translates (exactly or by
// a pattern) needs no memory entry.
const knownIn = (p) => (text) => Boolean(p.assumptions[text]) || (p.patterns || []).some(([re]) => re.test(text));
const AUTO = autoPacks(Object.fromEntries(Object.entries(HAND).map(([l, p]) => [l, p.tools])), RESERVED, PAGE_TOOLS,
  Object.fromEntries(Object.entries(HAND).map(([l, p]) => [l, knownIn(p)])));
export const AUTO_SKIPPED = AUTO.skipped;
// Tools the translation memory cannot localize yet, per language, with the reason.
export const TM_PENDING = AUTO.pending;
export const LOCALE_PACKS = Object.fromEntries(Object.entries(HAND).map(([l, p]) => [l, {
  ...p, tools: { ...p.tools, ...(AUTO.packs[l] || {}) }, assumptions: { ...tmAssumptions(l), ...p.assumptions },
}]));

// A figure's words (output.figure, ../figure.js) from the pack key `figure`:
// { label, words: { <key>: text } }. `label` is the caption; `words` are the
// words the drawing writes (its labels and its note: "Drawn to scale"), by the
// keys of output.figure.words. Numbers in the drawing use the page's format.
function localFigure(o, t, fx) {
  const c = o.figure;
  const w = t.figure || {};
  return {
    ...c,
    label: fx(w.label ?? c.label),
    ...(c.words ? { words: Object.fromEntries(Object.entries(c.words).map(([k, v]) => [k, fx(w.words?.[k] ?? v)])) } : {}),
  };
}

// A sound's button (output.tones, ../tones.js) from the pack key `tones`:
// { label, stop }, its words while silent and while playing.
function localTones(o, t, fx) {
  const w = t.tones || {};
  return { ...o.tones, label: fx(w.label ?? o.tones.label), stop: fx(w.stop ?? o.tones.stop) };
}

// Translates an English tool definition into the page's language. Fields the
// pack does not translate stay as they are (numbers, units, codes).
export function localizeTool(tool, lang) {
  const pack = LOCALE_PACKS[lang];
  const t = pack && pack.tools[tool.slug];
  if (!t) return tool;
  const L = TOOL_LOCALES[lang];
  // French puts a narrow no-break space before a colon inside a label too.
  const fx = (x) => (lang === 'fr' && typeof x === 'string' ? x.replace(/ :(?=\s)/g, '\u202f:') : x);
  const inputs = tool.inputs.map((f) => {
    const g = { ...f, label: fx(t.labels?.[f.name] ?? f.label) };
    if (t.placeholders?.[f.name]) g.placeholder = t.placeholders[f.name];
    if (t.hints?.[f.name]) g.hint = t.hints[f.name];
    if (t.suffixes?.[f.name]) g.suffix = t.suffixes[f.name];
    // Labels that follow a mode (lib/tools-engine/mode-labels.js): the pack gives the label of each option.
    if (f.modeLabels && t.modeLabels?.[f.name]) g.modeLabels = Object.fromEntries(Object.entries(f.modeLabels).map(([k, v]) => [k, k === 'field' ? v : { ...v, label: fx(t.modeLabels[f.name][k] ?? v.label) }]));
    // A market default (for example the usual repayment system of the country).
    if (t.defaults && f.name in t.defaults) g.default = t.defaults[f.name];
    if (f.options && t.options?.[f.name]) g.options = f.options.map((o) => ({ ...o, label: t.options[f.name][o.value] ?? o.label }));
    // The market currency, unless the tool is for a product issued in one
    // currency only (tool.productCurrency, see initialCurrency in currencies.js).
    if (f.name === 'currency' && !tool.productCurrency && f.options?.some((o) => o.value === L.currency)) g.default = L.currency;
    // Country lists: names in the page language from Intl, sorted for that language.
    if (f.geo === 'country' && f.options) {
      const dn = new Intl.DisplayNames([L.intl], { type: 'region' });
      g.options = f.options.map((o) => ({ ...o, label: dn.of(o.value) || o.label })).sort((a, b) => a.label.localeCompare(b.label, L.intl));
    }
    if (f.item) {
      g.item = f.item.map((i) => {
        const h = { ...i, label: fx(t.items?.[f.name]?.[i.name] ?? i.label) };
        if (t.itemSuffixes?.[f.name]?.[i.name]) h.suffix = t.itemSuffixes[f.name][i.name];
        const io = t.itemOptions?.[f.name]?.[i.name];
        if (i.options && io) h.options = i.options.map((o) => ({ ...o, label: io[o.value] ?? o.label }));
        return h;
      });
    }
    return g;
  });
  const lab = (s) => ({ ...s, label: fx(t.out?.[Array.isArray(s.path) ? s.path.join(',') : s.path] ?? s.label) });
  const o = tool.output;
  const output = {
    ...o,
    ...(o.headline ? { headline: lab(o.headline) } : {}),
    ...(o.stats ? { stats: o.stats.map(lab) } : {}),
    ...(o.bars && t.bars ? { bars: { ...o.bars, label: t.bars } } : {}),
    ...(o.chart ? { chart: localChart(o, t, fx) } : {}),
    ...(o.table ? { table: { ...o.table, ...(t.tableEmpty ? { empty: t.tableEmpty } : {}), columns: o.table.columns.map((c) => ({ ...c, label: t.cols?.[c.path] ?? c.label })) } } : {}),
    // More tables after the first: captions by table path, columns by path.
    ...(o.tables ? { tables: o.tables.map((tb) => ({ ...tb, label: t.tableLabels?.[tb.path] ?? tb.label, columns: tb.columns.map((c) => ({ ...c, label: t.cols?.[c.path] ?? c.label })) })) } : {}),
    ...(o.figure ? { figure: localFigure(o, t, fx) } : {}),
    ...(o.tones ? { tones: localTones(o, t, fx) } : {}),
    // A colour picker in the result (output.picker): its label, pack key `picker: { label }`.
    ...(o.picker ? { picker: { ...o.picker, label: fx(t.picker?.label ?? o.picker.label) } } : {}),
  };
  // A market headline: `headline: '<stat path>'` makes that stat the headline
  // (kilometres on a page about kilometres) and moves the English headline to
  // its place among the stats.
  const swap = t.headline && output.headline && output.stats ? output.stats.findIndex((x) => x.path === t.headline) : -1;
  if (swap > -1) {
    const stats = [...output.stats];
    [output.headline, stats[swap]] = [stats[swap], output.headline];
    output.stats = stats;
  }
  return {
    ...tool,
    lang,
    enSlug: tool.slug,
    slug: t.slug,
    ...(t.resultText ? { resultText: true } : {}),
    name: t.name, line: t.line, title: t.title, description: t.description, h1: t.h1, intro: t.intro,
    answer: t.answer, method: t.method, limits: t.limits,
    inputs, output,
    ...(tool.terms ? { terms: { ...tool.terms, ...(t.terms || {}) } } : {}),
    ...(t.valueText ? { valueText: t.valueText } : {}),
    // The labels of a tool's own control (components/toolkit/engine/widgets.jsx).
    ...(tool.widgets ? { widgets: tool.widgets.map((w) => ({ ...w, labels: { ...w.labels, ...(t.widgets?.[w.kind] || {}) } })) } : {}),
    // A market example (`exampleInputs`): amounts of the page's currency
    // (a yen loan, not a euro one relabelled), the country's VAT rate, its
    // usual hours. Inputs it does not name keep the English example's values.
    // Source titles with their descriptive part in the page's language (./sources.js).
    ...(tool.sources ? { sources: tool.sources.map((src) => localSource(lang, src)) } : {}),
    examples: (tool.examples || []).map((e) => ({
      ...e,
      title: t.examples?.[e.id] ?? e.title,
      ...(t.exampleInputs?.[e.id] ? { input: { ...e.input, ...t.exampleInputs[e.id] } } : {}),
    })),
  };
}

// A chart's words (output.chart, ../chart.js) from the pack key `chart`:
// { label, x, series: { <path>: name }, marks: { <path>: name }, fit }. The x
// axis or a series that is also a column of the table the chart draws (same
// rows) takes that column's name from `cols` unless `chart` names it.
function chartCol(o, t, path) {
  return o.table && o.chart && o.chart.path === o.table.path ? t.cols?.[path] : undefined;
}
function localChart(o, t, fx) {
  const c = o.chart;
  const w = t.chart || {};
  return {
    ...c,
    label: fx(w.label ?? c.label),
    x: { ...c.x, label: fx(w.x ?? chartCol(o, t, c.x.path) ?? c.x.label) },
    series: c.series.map((s) => ({ ...s, label: fx(w.series?.[s.path] ?? chartCol(o, t, s.path) ?? s.label) })),
    ...(c.marks ? { marks: c.marks.map((m) => ({ ...m, label: fx(w.marks?.[m.path] ?? m.label) })) } : {}),
    ...(c.fit ? { fit: { ...c.fit, label: fx(w.fit ?? c.fit.label) } } : {}),
  };
}

// Questions of a memory page (auto/tm.js); hand-written ones live in
// ../faq-l10n.js and win. Kept out of localizeTool so the tool island does not
// receive them.
export const memoryFaq = (lang, enSlug) => LOCALE_PACKS[lang]?.tools[enSlug]?.faq || [];

export function translateAssumption(lang, text) {
  const pack = LOCALE_PACKS[lang];
  if (!pack) return text;
  if (pack.assumptions[text]) return pack.assumptions[text];
  for (const [re, fn] of pack.patterns || []) {
    const m = text.match(re);
    if (m) return fn(m);
  }
  return text;
}

export const messageFor = (lang, code, english) => (MESSAGES_L10N[lang] && MESSAGES_L10N[lang][code]) || english;

// The strings a localized engine tool needs in the browser, for its own
// language only: fixed assumption texts, error and warning messages and the
// interface words. Functions become templates with {n} so the result can be
// passed from the server page to the client component. See browser.js.
// enSlug: the page's tool. The memory texts of other tools are then left out,
// so a page does not grow with the memory.
export function clientL10n(lang, enSlug) {
  const pack = LOCALE_PACKS[lang];
  if (!pack || !UI[lang]) return null;
  const ui = Object.fromEntries(Object.entries(UI[lang]).map(([k, v]) => [k, typeof v === 'function' ? v('{n}') : v]));
  const assumptions = enSlug ? { ...tmAssumptions(lang, enSlug), ...HAND[lang].assumptions } : pack.assumptions;
  return { lang, assumptions, messages: MESSAGES_L10N[lang] || {}, ui };
}
