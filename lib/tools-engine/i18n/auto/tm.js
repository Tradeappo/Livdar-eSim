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
// ../format.js) are left to hand-written packs: the memory cannot reach text
// computed in the browser. The assumption texts the engine writes on the
// default run are listed in ../tm/runtime.js (generated) and must be in the
// memory or the pack too; the memory then also answers translateAssumption.
//
// Like every localized page, a generated page is HOLD until the owner approves
// it (approvals.js); approve.mjs leaves generated pages out unless asked.

import { LOCALIZED_FORMATS } from '../format.js';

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
  for (const e of tool.examples || []) s.push(e.title);
  for (const v of Object.values(tool.terms || {})) s.push(v);
  return [...new Set(s.filter(has))];
}

export function writesEnglishText(tool) {
  const o = tool.output || {};
  if ([o.headline, ...(o.stats || []), ...(o.table?.columns || [])].some((x) => x && x.format === 'text')) return true;
  return [o.headline, ...(o.stats || [])].some((x) => x && !LOCALIZED_FORMATS.includes(x.format));
}

// The same limits as a hand-written page (tests/tools-engine-i18n.test.mjs).
function pageProblem(e, tool) {
  if (!e.title.endsWith('| LIVDAR') || e.title.length > 75) return 'title';
  if (e.description.length < 50 || e.description.length > 175) return 'description';
  if (!/^[a-z0-9\u00c0-\u024f\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af-]+$/.test(e.slug)) return 'slug';
  if (e.method.length !== (tool.method || []).length || e.limits.length !== (tool.limits || []).length) return 'lists';
  return null;
}

// tm: { slugs: { enSlug: localSlug }, strings: { english: translated,
// 'enSlug::english': translated for that tool only } }.
// runtime: the assumption texts of the default run (../tm/runtime.js);
// known(text): true when the pack already translates an assumption.
// Returns { entry } or { missing: [english strings], reason }.
export function tmEntry(tool, tm, runtime = [], known = () => false) {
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
    name: tr(tool.name), line: tr(tool.line), title: tr(tool.title), description: tr(tool.description), h1: tr(tool.h1), intro: tr(tool.intro),
    labels: map(inputs, (f) => f.name, (f) => f.label),
    hints: map(inputs, (f) => f.name, (f) => f.hint),
    placeholders: map(inputs, (f) => f.name, (f) => f.placeholder),
    suffixes: map(inputs, (f) => f.name, (f) => f.suffix),
    options: Object.fromEntries(inputs.filter((f) => f.options && f.geo !== 'country').map((f) => [f.name, map(f.options, (x) => x.value, (x) => x.label)])),
    items: Object.fromEntries(inputs.filter((f) => f.item).map((f) => [f.name, map(f.item, (i) => i.name, (i) => i.label)])),
    itemOptions: Object.fromEntries(inputs.filter((f) => f.item).map((f) => [f.name, Object.fromEntries(f.item.filter((i) => i.options).map((i) => [i.name, map(i.options, (x) => x.value, (x) => x.label)]))])),
    out: map([o.headline, ...(o.stats || [])].filter(Boolean), (x) => pathKey(x.path), (x) => x.label),
    cols: map(o.table?.columns || [], (c) => c.path, (c) => c.label),
    answer: tr(tool.answer), method: (tool.method || []).map(tr), limits: (tool.limits || []).map(tr),
    examples: map(tool.examples || [], (x) => x.id, (x) => x.title),
    ...(tool.terms ? { terms: Object.fromEntries(Object.entries(tool.terms).map(([k, v]) => [k, tr(v)])) } : {}),
  };
  const problem = pageProblem(e, tool);
  return problem ? { reason: problem } : { entry: e };
}
