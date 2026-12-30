// Translation audit of the localized engine tool pages: every string a reader
// sees on a localized page (labels, placeholders, hints, units, options, list
// columns, result labels, table columns, chart words, examples, the page text, the
// assumptions and warnings the engine returns, and every error message) is
// checked for a translation. Server and scripts only (imports the registry).
//
// A string may stay as in English only when it carries no words: a code, a
// unit symbol, a number. KEEP lists the few intentional exceptions.

import { ENGINE_TOOLS } from '../tools.js';
import { runTool, resolveDefaults } from '../run.js';
import { MESSAGES } from '../format.js';
import { ENGINE_TOOLKIT_REVIEWED } from '../tools.js';
import { LOCALE_PACKS, localizeTool, translateAssumption, memoryFaq } from './client.js';
import { choiceRuns, resultRuns, textValues } from './auto/tm.js';
import { neutralText } from './auto/eligible.js';
import { translateResultText, formulaText } from './result-text.js';
import { ENGINE_FAQ } from '../faq.js';
import { MESSAGES_L10N, UI } from './ui.js';

// Words that are the same in the target language or are names.
const KEEP = new Set(['No', 'Bonus', 'Status', 'Stress', 'Name', 'Hotel', 'Total', 'Normal', 'Start', 'Taxi', 'Budget', 'Leasing', 'Saldo', 'Pulse', 'LIVDAR', 'IATA', 'GPA', 'Plan', 'Code', 'Sofa', 'Inflation', 'Factor',
  // Unit names that are the same word in most languages (scales and pressure units).
  'Celsius', 'Fahrenheit', 'Kelvin', 'Celsius (°C)', 'Fahrenheit (°F)', 'Kelvin (K)', 'Bar', 'bar', 'psi', 'kPa', '32 psi', 'Stone (st)', 'Torr', 'Torr (Torr)',
  // Words spelled the same in French (distance, volume and the unit names it borrows).
  'Distance', 'Volume', 'Miles', 'Miles (mi)', 'Yards (yd)', 'Yards', 'Litres', 'Litres (L)', 'Millilitres (mL)', 'Millilitres', 'millilitres',
  // Unit names spelled as in English in French, Spanish, Portuguese, Italian,
  // German or Indonesian (generated converter pages, i18n/auto).
  'Acres', 'Acres (acre)', 'Hectares', 'Hectares (ha)', 'Bar (bar)', 'Tonnes (t)', 'Kilopascals', 'Kilopascals (kPa)', 'Newtons', 'Newtons (N)',
  'Force', 'Torque', 'Watts', 'Watts (W)', 'Kilowatts', 'Kilowatts (kW)', 'Kilonewtons', 'Kilonewtons (kN)', 'Megapascals', 'Megapascals (MPa)',
  'Stone', 'Mils (mil)', 'Hectolitres', 'Hectolitres (hl)',
  // Same word in German (translation memory pages), unit symbols, and the names of
  // the prayers, of a school of law and of an organisation, which stay as they are.
  'Reserve', 'Transport', 'Element', 'yd³', 'm³', 'mm',
  'Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha', 'Imsak', 'Eid al-Fitr', 'Hanafi', 'Muslim World League (Fajr 18, Isha 17)',
  // Data units: the same word in Spanish, French, Polish and others.
  'Bit', 'Bits', 'Bytes', 'Byte (B)', 'bits (bit)', 'bytes (B)', 'Decimal (1000)', ...['kilo kB', 'mega MB', 'giga GB', 'tera TB', 'kibi KiB', 'mebi MiB', 'gibi GiB', 'tebi TiB'].flatMap((x) => {
    const [p, u] = x.split(' ');
    return [`${p}bytes (${u})`, `${p[0].toUpperCase()}${p.slice(1)}byte (${u})`];
  }),
  // Planet names and technical symbols spelled the same.
  'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Pluto', 'US (ft, ft/s, mph)',
  'Maghrib (iftar)', 'Kemenag, Indonesia (20, 18, ihtiyat 2 min)',
  // The letter of north on a drawing, N in German, Spanish, Polish and Portuguese too.
  'N']);

// No letters, or only unit symbols, codes and abbreviations. {currency} is the
// symbol of the currency chosen (lib/tools-engine/mode-labels.js), not a word.
const UNIT_WORD = /^(m²|ft²|yd²|cm²|in²|km²|km|kmh|km\/h|mph|mi|nmi|min|h|L|l|kWh|kW|kg|lb|m|m3|ft3|V|W|mAh|mpg|x|USD|EUR|GBP|IATA|US|UK|CO2|CO₂|ft|in|cm|g|oz|F|C|K|\d+)$/;
export function wordless(s) {
  const words = String(s).replace(/\{currency\}/g, ' ').replace(/[()/%.,:+\-·°0-9]/g, ' ').split(/\s+/).filter(Boolean);
  return words.every((w) => UNIT_WORD.test(w) || /^[A-Z]{2,4}$/.test(w));
}

const same = (a, b) => a != null && b != null && String(a).trim() === String(b).trim();
// Words spelled the same in one language only (translation memory pages): kept
// per language so that, say, an untranslated German "Date" is still caught.
const KEEP_LANG = {
  de: ['Senior', 'Radius', 'Radius r', 'Radius 10 cm', 'Hypotenuse c'],
  it: ['Area', 'Area A', 'Volume V', 'Watt', 'US fl oz', 'In m/s', 'In km/h', 'In mph'],
  fr: ['miles', 'miles (mi)', 'yards', 'yards (yd)', 'litres (L)', 'Minutes', 'Volume V', 'Angle A', 'Angle B', 'Angle C', 'Angle α', 'Angle β', 'Centilitres', 'Centilitres (cl)', 'Parking', 'Date', 'Type', 'Rectangle', 'Triangle', 'Gains', 'Tonnes', 'France'],
  es: ['Markup', 'Markup (%)', 'Extra'],
  pl: ['Limit', 'Metal', 'Yin', 'Yang', 'System', 'Senior', 'Minimum'],
  ja: ['US fl oz'],
  pt: ['Markup', 'Markup (%)', 'Item', 'Extra', 'TR (Taxa Referencial)', 'Volume V'],
  id: ['Per', 'Tip', 'Per km', 'Wind chill', 'Margin', 'Markup', 'Margin (%)', 'Markup (%)', 'Area',
    ...Array.from({ length: 10 }, (_, i) => `Area ${i + 1}`), 'Markup = margin / (1 - margin); margin = markup / (1 + markup).'],
};
const keptIn = (lang, en) => KEEP.has(en) || (KEEP_LANG[lang] || []).includes(en);
const needsIn = (lang) => (en, local) => same(en, local) && !wordless(en) && !formulaText(en) && !keptIn(lang, String(en).trim());

export function auditLanguage(lang, { places = null } = {}) {
  const needs = needsIn(lang);
  const pack = LOCALE_PACKS[lang];
  const gaps = [];
  const add = (slug, where, en) => gaps.push({ lang, slug, where, en: String(en) });
  for (const enSlug of Object.keys(pack.tools)) {
    const base = ENGINE_TOOLS.find((t) => t.slug === enSlug);
    if (!base) { add(enSlug, 'tool', 'missing in registry'); continue; }
    const t = localizeTool(base, lang);
    for (const k of ['name', 'line', 'title', 'description', 'h1', 'intro', 'answer']) if (!t[k] || needs(base[k], t[k])) add(enSlug, k, base[k]);
    for (const k of ['method', 'limits']) {
      if (!Array.isArray(t[k]) || t[k].length !== base[k].length) add(enSlug, k, `${base[k].length} items`);
      else base[k].forEach((s, i) => { if (needs(s, t[k][i])) add(enSlug, `${k}[${i}]`, s); });
    }
    base.inputs.forEach((f, i) => {
      const g = t.inputs[i];
      if (needs(f.label, g.label)) add(enSlug, `label.${f.name}`, f.label);
      for (const k of ['placeholder', 'hint', 'suffix']) if (f[k] && needs(f[k], g[k])) add(enSlug, `${k}.${f.name}`, f[k]);
      if (f.options && f.geo !== 'country' && f.name !== 'currency') {
        f.options.forEach((o, j) => { if (needs(o.label, g.options[j]?.label)) add(enSlug, `option.${f.name}.${o.value}`, o.label); });
      }
      (f.item || []).forEach((it, j) => {
        const h = g.item[j];
        if (needs(it.label, h.label)) add(enSlug, `item.${f.name}.${it.name}`, it.label);
        if (it.suffix && needs(it.suffix, h.suffix)) add(enSlug, `itemSuffix.${f.name}.${it.name}`, it.suffix);
        (it.options || []).forEach((o, k) => { if (needs(o.label, h.options[k]?.label)) add(enSlug, `itemOption.${f.name}.${it.name}.${o.value}`, o.label); });
      });
    });
    const o = base.output, p = t.output;
    if (o.headline && needs(o.headline.label, p.headline.label)) add(enSlug, 'out.headline', o.headline.label);
    (o.stats || []).forEach((s, i) => { if (needs(s.label, p.stats[i].label)) add(enSlug, `out.${s.path}`, s.label); });
    (o.table?.columns || []).forEach((c, i) => { if (needs(c.label, p.table.columns[i].label)) add(enSlug, `col.${c.path}`, c.label); });
    if (o.table?.empty && needs(o.table.empty, p.table.empty)) add(enSlug, 'table.empty', o.table.empty);
    if (o.chart) {
      if (needs(o.chart.label, p.chart.label)) add(enSlug, 'chart.label', o.chart.label);
      if (needs(o.chart.x.label, p.chart.x.label)) add(enSlug, 'chart.x', o.chart.x.label);
      o.chart.series.forEach((s, i) => { if (needs(s.label, p.chart.series[i].label)) add(enSlug, `chart.series.${s.path}`, s.label); });
      (o.chart.marks || []).forEach((m, i) => { if (needs(m.label, p.chart.marks[i].label)) add(enSlug, `chart.mark.${m.path}`, m.label); });
      if (o.chart.fit && needs(o.chart.fit.label, p.chart.fit.label)) add(enSlug, 'chart.fit', o.chart.fit.label);
    }
    (o.tables || []).forEach((tb, j) => {
      if (needs(tb.label, p.tables[j].label)) add(enSlug, `tableLabel.${tb.path}`, tb.label);
      tb.columns.forEach((c, i) => { if (needs(c.label, p.tables[j].columns[i].label)) add(enSlug, `col.${c.path}`, c.label); });
    });
    (base.examples || []).forEach((e, i) => { if (needs(e.title, t.examples[i].title)) add(enSlug, `example.${e.id}`, e.title); });
    (base.widgets || []).forEach((w, j) => { for (const [k, v] of Object.entries(w.labels || {})) if (needs(v, t.widgets[j].labels[k])) add(enSlug, `widget.${w.kind}.${k}`, v); });
    // A figure (output.figure): its caption and the words its drawing writes.
    if (o.figure) {
      if (needs(o.figure.label, p.figure.label)) add(enSlug, 'figure.label', o.figure.label);
      for (const [k, v] of Object.entries(o.figure.words || {})) if (needs(v, p.figure.words?.[k])) add(enSlug, `figure.word.${k}`, v);
    }
    // A sound (output.tones): the words of its button.
    if (o.tones) for (const k of ['label', 'stop']) if (needs(o.tones[k], p.tones?.[k])) add(enSlug, `tones.${k}`, o.tones[k]);
    // A colour picker (output.picker): its label.
    if (o.picker && needs(o.picker.label, p.picker?.label)) add(enSlug, 'picker.label', o.picker.label);
    // Generated pages (i18n/auto): the words of term results and the questions too.
    const generated = Boolean(pack.tools[enSlug].auto);
    if (generated) {
      for (const [k, v] of Object.entries(base.terms || {})) if (needs(v, t.terms?.[k])) add(enSlug, `term.${k}`, v);
      const faq = memoryFaq(lang, enSlug);
      (faq.length ? ENGINE_FAQ[enSlug] || [] : []).forEach((f, i) => {
        if (needs(f.q, faq[i]?.q)) add(enSlug, `faq[${i}].q`, f.q);
        if (needs(f.a, faq[i]?.a)) add(enSlug, `faq[${i}].a`, f.a);
      });
    }

    // What the engine says at run time, for the defaults and every example.
    if (base.needsPlaces && !places) continue;
    const defaults = resolveDefaults(base, { today: ENGINE_TOOLKIT_REVIEWED, localZone: 'UTC' });
    // The examples as the page shows them, with their market inputs (exampleInputs).
    const runs = [defaults, ...(t.examples || []).map((e) => ({ ...defaults, ...resolveInput(base, e.input, places) })),
      // A generated page is also run with every choice of its select inputs.
      ...(generated ? choiceRuns(base, defaults) : [])];
    if (generated) runs.push(...resultRuns(base, defaults, runs));
    for (const raw of runs) {
      let r;
      try { r = runTool(base, raw, { places }); } catch { continue; }
      if (!r.ok) continue;
      // A result in format 'text' on a generated page is translated by the
      // memory (RESULT_TEXT) or carries no words.
      if (generated) for (const [where, v] of textValues(base, r.values)) if (v != null && (t.resultText ? translateResultText(pack.assumptions, lang, v) === null : !neutralText(v))) add(enSlug, where, v);
      for (const a of r.assumptions) if (needs(a, translateAssumption(lang, a))) add(enSlug, 'assumption', a);
      for (const w of r.warnings) {
        const code = typeof w === 'string' ? w : w.code;
        if (code && !MESSAGES_L10N[lang]?.[code]) add(enSlug, 'warning', code);
      }
    }
  }
  for (const code of Object.keys(MESSAGES)) if (!MESSAGES_L10N[lang]?.[code]) add('*', 'message', code);
  return dedupe(gaps);
}

function resolveInput(tool, input, places) {
  const out = {};
  for (const [k, v] of Object.entries(input)) {
    const f = tool.inputs.find((x) => x.name === k);
    out[k] = f?.type === 'place' && typeof v === 'string' && places ? places.get(v.toUpperCase()) || v : v;
  }
  return out;
}

function dedupe(gaps) {
  const seen = new Set();
  return gaps.filter((g) => { const k = `${g.lang}|${g.slug}|${g.where}|${g.en}`; if (seen.has(k)) return false; seen.add(k); return true; });
}

export const UI_KEYS = Object.keys(UI.de);

// The place index the pages use (public/toolkit/data/places.json).
export async function loadPlaces(root = process.cwd()) {
  const { readFileSync } = await import('node:fs');
  const { placeIndex } = await import('../places.js');
  return placeIndex(JSON.parse(readFileSync(`${root}/public/toolkit/data/places.json`, 'utf8')));
}
export function auditAll(opts) {
  return Object.keys(LOCALE_PACKS).flatMap((lang) => auditLanguage(lang, opts));
}
