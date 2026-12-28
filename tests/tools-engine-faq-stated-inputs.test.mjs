// A question's answer stands alone: search engines show it without the page,
// so every figure it quotes must come back for a reader who enters only what
// the answer states and keeps the page's defaults for the rest (the English
// page for lib/tools-engine/faq-tools.js, the localized page for
// faq-tools-l10n.js). This file checks every answer of both files:
// - stated inputs: a figure of a worked example's result that the default
//   result does not show needs every input of that example that differs from
//   the page's default, stated in the answer (numbers as figures in the page's
//   format, a choice by the words of its option, a zero or empty value by a
//   word such as no, without or none, or by 0); the engine then reruns what
//   the reader would enter and must show the figure again;
// - calculations: an answer that states all the inputs of a calculation
//   quotes what the engine gives for them (CALCULATIONS);
// - currency: English pages show the visitor's own currency, so the English
//   answers of a tool without a fixed currency write bare amounts, and a
//   localized answer writes only its market's currency;
// - clock: a figure that depends on the reader's date, time or zone comes
//   with the date it applies to;
// - no answer points at "the example" or at an example by its place.
// Integers 0 to 12 and 100 are free, as in the page-figures test.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TOOL_FAQ } from '../lib/tools-engine/faq-tools.js';
import { TOOL_FAQ_L10N } from '../lib/tools-engine/faq-tools-l10n.js';
import { engineToolBySlug, ENGINE_TOOLKIT_REVIEWED } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults, outputFor } from '../lib/tools-engine/run.js';
import { formatValue, pick } from '../lib/tools-engine/format.js';
import { exampleResults } from '../lib/tools-engine/examples.js';
import { placeIndex, searchPlaces } from '../lib/tools-engine/places.js';
import { localizeTool } from '../lib/tools-engine/i18n/client.js';
import { languageOf } from '../lib/tools-engine/i18n/locales.js';

const places = placeIndex(JSON.parse(readFileSync(new URL('../public/toolkit/data/places.json', import.meta.url), 'utf8')));

// Numbers as the page-figures test reads them.
const NUM = /(?<![\p{L}\p{N}_.])(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)/gu;
const EU_NUM = /(?<![\p{L}\p{N}_.,])(\d{1,3}(?:[. \u00a0\u202f]\d{3})+(?:,\d+)?|\d+(?:,\d+)?)/gu;
const CJK = new Set(['ja', 'ko']);
const isEn = (lang) => !lang || lang === 'en';
const norm = (s) => {
  const x = s.replace(/,/g, '');
  return x.includes('.') ? x.replace(/0+$/, '').replace(/\.$/, '').replace(/^0+(?=\d)/, '') : x.replace(/^0+(?=\d)/, '');
};
const figuresIn = (text, lang) => (isEn(lang) || CJK.has(lang)
  ? [...String(text).matchAll(NUM)].map((m) => norm(m[1]))
  : [...String(text).matchAll(EU_NUM)].map((m) => norm(m[1].replace(/[. \u00a0\u202f]/g, '').replace(',', '.'))));
// Each figure with the number of decimals it is written with (150,000.00: 2).
const figuresWithDecimals = (text, lang) => (isEn(lang) || CJK.has(lang)
  ? [...String(text).matchAll(NUM)].map((m) => ({ n: norm(m[1]), dec: (m[1].split('.')[1] || '').length }))
  : [...String(text).matchAll(EU_NUM)].map((m) => ({ n: norm(m[1].replace(/[. \u00a0\u202f]/g, '').replace(',', '.')), dec: (m[1].split(',')[1] || '').length })));
// The figures an answer quotes from a result: a clock time (20:27, 3:59:59) as one
// figure, so that its minutes are not read as another figure, then the numbers.
const quotedFigures = (text, lang) => {
  const times = [];
  const rest = String(text).replace(/(?<![\d:.,])(\d{1,2}):(\d{2}(?::\d{2})?)(?![\d:])/g, (m, h, mm) => { times.push({ n: `${Number(h)}:${mm}`, dec: 0 }); return ' '; });
  return [...times, ...figuresWithDecimals(rest, lang)];
};
const quoted = (text, lang) => quotedFigures(text, lang).map((x) => x.n);
// For a stated input also a number glued to a letter (W37, M12, 7h45).
const statedFigures = (text, lang) => {
  const out = new Set(figuresIn(text, lang));
  for (const m of String(text).matchAll(/(?<=\p{L})(\d+(?:[.,]\d+)?)/gu)) out.add(norm(isEn(lang) || CJK.has(lang) ? m[1] : m[1].replace(',', '.')));
  return out;
};
const FREE = new Set([...Array(13).keys()].map(String).concat('100'));
const flat = (x) => (typeof x === 'string' ? [x] : typeof x === 'number' ? [String(x)] : Array.isArray(x) ? x.flatMap(flat) : x && typeof x === 'object' ? Object.values(x).flatMap(flat) : []);

function pageDefaults(tool, lang) {
  const d = resolveDefaults(tool, { today: ENGINE_TOOLKIT_REVIEWED, localZone: 'UTC' });
  const money = tool.inputs.find((f) => f.picker === 'currency');
  const L = isEn(lang) ? null : languageOf(lang);
  if (money) {
    const want = tool.productCurrency || (L && L.market ? L.currency : null);
    if (want && money.options.some((o) => o.value === want)) d[money.name] = want;
  }
  return d;
}
const resolvePlace = (v) => (typeof v !== 'string' ? v : places.get(v.toUpperCase()) || searchPlaces(places, v, { limit: 1, kinds: ['city'] })[0] || null);
const run = (tool, raw) => runTool(tool, raw, tool.needsPlaces ? { places } : undefined);

// Every figure the result shows: headline, stats, table, lines.
function outputTexts(tool, r, lang) {
  if (!r.ok) return [];
  const o = outputFor(tool.output || {}, r.input);
  const fv = (spec, v) => formatValue(spec.format, spec.format === 'term' ? (tool.terms?.[v] ?? v) : v, { currency: r.input?.currency || 'EUR', locale: isEn(lang) ? undefined : lang });
  const texts = [];
  if (o.headline) texts.push(fv(o.headline, pick(r.values, o.headline.path)));
  for (const s of o.stats || []) texts.push(fv(s, pick(r.values, s.path)));
  if (o.lines) texts.push((pick(r.values, o.lines.path) || []).map((x) => (typeof x === 'string' ? x : JSON.stringify(x))));
  if (o.table) texts.push((pick(r.values, o.table.path) || []).map((row) => o.table.columns.map((c) => (c.format ? fv(c, row[c.path]) : String(row[c.path] ?? '')))));
  return flat(texts);
}

// What a worked example shows of a result: its headline, else its first table rows.
function slotTexts(tool, r, lang) {
  if (!r.ok) return [];
  const o = outputFor(tool.output || {}, r.input);
  const fv = (spec, v) => formatValue(spec.format, spec.format === 'term' ? (tool.terms?.[v] ?? v) : v, { currency: r.input?.currency || 'EUR', locale: isEn(lang) ? undefined : lang });
  if (o.headline) return [fv(o.headline, pick(r.values, o.headline.path))];
  if (o.table) return flat((pick(r.values, o.table.path) || []).slice(0, 3).map((row) => o.table.columns.map((c) => (c.format ? fv(c, row[c.path]) : String(row[c.path] ?? '')))));
  return [];
}

// The figures of the page's rules: its method, limits and terms, its labels,
// hints, limits and options, and the assumptions under the default result.
function ruleFigures(tool, lang, r) {
  const o = tool.output || {};
  const labels = [o.headline?.label, (o.stats || []).map((x) => x.label), (o.table?.columns || []).map((x) => x.label)];
  return new Set(flat([tool.method, tool.limits, tool.terms || {}, labels, r.ok ? r.assumptions || [] : [],
    (tool.inputs || []).map((f) => [f.label, f.hint, f.suffix, f.min, f.max, (f.options || []).map((x) => x.label)])]).flatMap((x) => [...figuresIn(x, lang), ...quoted(x, lang)]));
}

// ---- Is an input value stated in the answer? ----
const STOP = new Set(('the and for per with from that this your each total amount value number rate type into over than when which what like used only also other more less '
  + 'day days year years month months week weeks person people their them they there these those enter entered choose some any all one two not are its has have can').split(' '));
// Words that name the same option in other words (a man, Men, Male; eine Frau, Frauen).
const SYN = new Map(Object.entries({
  MALE: 'man men male males boy boys mann mannes männer männlich homme hommes hombre hombres homem homens uomo uomini maschio mężczyzna mężczyzny mężczyzn mężczyźni pria laki',
  FEMALE: 'woman women female females girl girls frau frauen weiblich femme femmes mujer mujeres mulher mulheres donna donne femmina kobieta kobiety kobiet wanita perempuan',
}).flatMap(([k, ws]) => ws.split(' ').map((w) => [w, k])));
const tokens = (s) => String(s).toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean).map((w) => SYN.get(w) || w);
const stemsOf = (label) => [...new Set(tokens(label).filter((w) => (w.length >= 3 || w === w.toUpperCase()) && !STOP.has(w) && !/^\d/.test(w)).map((w) => (SYN.has(w) || w === 'MALE' || w === 'FEMALE' ? w : w.slice(0, 4))))];
const hasStem = (toks, stem) => toks.some((t) => t === stem || t.startsWith(stem) || (t.length >= 3 && stem.startsWith(t)));
const NEG = {
  en: ['no', 'not', 'without', 'none', 'zero', 'nothing', '0', 'nil'],
  de: ['kein', 'keine', 'keinen', 'keiner', 'keinem', 'keines', 'ohne', 'null', 'nicht', 'nichts', '0'],
  fr: ['sans', 'aucun', 'aucune', 'pas', 'zéro', 'rien', 'nul', 'nulle', '0'],
  es: ['sin', 'ningún', 'ninguna', 'ninguno', 'no', 'cero', 'nada', '0'],
  it: ['senza', 'nessun', 'nessuna', 'nessuno', 'non', 'zero', 'niente', 'nulla', '0'],
  pt: ['sem', 'nenhum', 'nenhuma', 'não', 'zero', 'nada', '0'],
  pl: ['bez', 'brak', 'żadnych', 'żadnej', 'żadnego', 'nie', 'zero', '0'],
  id: ['tanpa', 'tidak', 'tak', 'nol', '0', 'bukan'],
  ja: ['なし', '無し', 'ない', 'ゼロ', '0', 'せず', '不要'],
  ko: ['없이', '없는', '없음', '0', '않'],
};
// Small counts in words (one child, zwei Personen); zero only by zeroStated, next to the field's words.
const WORDS = {
  en: ['', 'one|a single|single', 'two|both', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'],
  de: ['', 'ein|eine|einen|einem|einer|eines', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf'],
  fr: ['', 'un|une|seul|seule', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze'],
  es: ['', 'un|una|uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce'],
  it: ['', 'un|una|uno', 'due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'otto', 'nove', 'dieci', 'undici', 'dodici'],
  pt: ['', 'um|uma', 'dois|duas', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze'],
  pl: ['', 'jeden|jedna|jedno|jednej|jednego|jednym', 'dwa|dwie|dwóch|dwoje', 'trzy|trzech', 'cztery|czterech', 'pięć', 'sześć', 'siedem', 'osiem', 'dziewięć', 'dziesięć', 'jedenaście', 'dwanaście'],
  id: ['', 'satu|seorang|sebuah', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas', 'dua belas'],
};
const FRACTIONS = { 0.5: ['1/2', '½', 'half', 'halb', 'demi', 'mezz', 'medio', 'meia', 'meio', 'pół', 'setengah', '半'], 0.25: ['1/4', '¼', 'quarter'], 0.75: ['3/4', '¾', 'three quarters'], 0.125: ['1/8', '⅛'], 0.375: ['3/8'], 0.625: ['5/8'] };
const monthNames = (lang, style) => [...Array(12).keys()].map((m) => new Intl.DateTimeFormat(lang || 'en', { month: style, timeZone: 'UTC' }).format(Date.UTC(2027, m, 15)).toLowerCase().replace(/\.$/, ''));

function zeroStated(field, answer, lang) {
  const label = String(field.label || '');
  if (CJK.has(lang)) {
    const lab = label.replace(/[（(].*?[)）]/g, '').trim();
    return NEG[lang].some((n) => answer.includes(n)) && lab.length >= 2 && [...Array(lab.length - 1).keys()].some((i) => answer.includes(lab.slice(i, i + 2)));
  }
  const toks = tokens(answer);
  const stems = stemsOf(label);
  const neg = new Set(NEG[lang] || NEG.en);
  for (let i = 0; i < toks.length; i++) {
    if (!neg.has(toks[i])) continue;
    const win = toks.slice(Math.max(0, i - 6), i + 7);
    if (!stems.length || stems.some((s) => hasStem(win, s))) return true;
  }
  return false;
}
function numberStated(field, v, answer, lang, ctx = {}) {
  if (v === 0) return zeroStated(field, answer, lang) || statedFigures(answer, lang).has('0');
  if (statedFigures(answer, lang).has(norm(String(Math.abs(v))))) return true;
  const a = answer.toLowerCase();
  if (FRACTIONS[v] && FRACTIONS[v].some((x) => a.includes(x))) return true;
  // A US coin by its name (8 quarters and 6 dimes).
  if (isEn(lang) && ({ 0.1: /\bdimes?\b/, 0.05: /\bnickels?\b/, 0.01: /\bpenn(?:y|ies)\b/ })[v]?.test(a)) return true;
  if (Number.isInteger(v) && v >= 1 && v <= 12 && WORDS[lang || 'en']?.[v] && new RegExp(`(?<!\\p{L})(${WORDS[lang || 'en'][v]})(?!\\p{L})`, 'iu').test(answer)) return true;
  // One of something: "a mile", "a coulomb", "a red LED", "an hour".
  if (v === 1 && isEn(lang)) {
    const toks = tokens(answer);
    const stems = [...stemsOf(field.label), ...stemsOf(field.suffix), ...(ctx.unitStems || [])];
    for (let i = 0; i < toks.length; i++) if (['a', 'an', 'one', 'single', 'per', 'each'].includes(toks[i]) && stems.some((s) => hasStem(toks.slice(i + 1, i + 4), s))) return true;
  }
  if (/month/i.test(field.name) && Number.isInteger(v) && v >= 1 && v <= 12) {
    if (a.includes(monthNames(lang, 'long')[v - 1]) || a.includes(monthNames(lang, 'short')[v - 1])) return true;
  }
  return false;
}
const UNIT_ALIAS = { inches: ['in', 'inch'], inch: ['in'], feet: ['ft', 'foot'], foot: ['ft'], metres: ['m', 'metre', 'meter', 'meters'], metre: ['m'], centimetres: ['cm'], millimetres: ['mm'], kilometres: ['km'], hectares: ['ha', 'hectare'], acres: ['ac', 'acre'], miles: ['mi', 'mile'], yards: ['yd', 'yard'], pounds: ['lb', 'lbs', 'pound'], kilograms: ['kg'], grams: ['g'], tonnes: ['t', 'tonne'], litres: ['l', 'litre', 'liter', 'liters'], gallons: ['gal', 'gallon'], ounces: ['oz'], moles: ['mol'], fluid: ['fl'], calach: ['cal', 'cale', 'cali', 'cala'] };
const FAMILY = {
  metric: ['mm', 'cm', 'm', 'km', 'm²', 'm³', 'cm²', 'cm³', 'kg', 'g', 't', 'l', 'ml', '°c', 'ha', 'km/h', 'm/s', 'n', 'kn', 'n·m', 'kpa', 'mpa', 'bar', 'kg/m³', 'litres', 'metres', 'hectares', 'tonnes'],
  imperial: ['in', 'ft', 'yd', 'mi', 'ft²', 'ft³', 'yd²', 'yd³', 'lb', 'lbs', 'oz', 'gal', '°f', 'ac', 'mph', 'ft/s', 'lbf', 'psi', 'inches', 'feet', 'yards', 'miles', 'pounds', 'gallons', 'acres'],
};
FAMILY.us = FAMILY.imperial;
function unitTokens(opt) {
  const label = String(opt.label).toLowerCase();
  const toks = new Set();
  for (const m of label.matchAll(/\(([^)]*)\)/g)) for (const x of m[1].split(/,|\band\b|\bor\b/)) if (x.trim() && x.trim().length <= 12) toks.add(x.trim().replace(/^(?:weight|section|length) in /, ''));
  const words = label.replace(/\(.*?\)/g, ' ').split(/[\s,:]+/).filter(Boolean);
  for (const w of words) if (UNIT_ALIAS[w]) UNIT_ALIAS[w].forEach((x) => toks.add(x));
  if (/fluid ounces/.test(label)) { toks.add('fl oz'); toks.add('fl. oz'); }
  if (/us fluid ounces/.test(label)) toks.add('us fl oz');
  const fam = FAMILY[words[0]] || FAMILY[String(opt.value).toLowerCase()];
  if (fam) fam.forEach((x) => toks.add(x));
  for (const w of words) if (/[/²³°·]/.test(w)) toks.add(w);
  return [...toks].filter(Boolean);
}
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const unitAfterFigure = (opt, answer) => unitTokens(opt).some((t) => new RegExp(`\\d(?:[\\d.,]*\\d)?(?:\\s|\\u00a0|\\u202f)?${esc(t)}(?![\\p{L}\\p{N}])`, 'u').test(answer.toLowerCase()));
// A select value is stated by the words of its option label that the default
// option's label does not share (at least half of them), by its unit after a
// figure (48 in, 35 psi), or by the figures its label holds (16 x 8 in).
function optionStated(field, v, answer, lang, d) {
  const opt = (field.options || []).find((o) => o.value === v);
  if (!opt) return false;
  const a = answer.toLowerCase();
  if (field.picker === 'currency') {
    const names = [v];
    try { names.push(new Intl.DisplayNames([lang || 'en'], { type: 'currency' }).of(v)); } catch { /* none */ }
    const sym = { USD: '$', GBP: '£', JPY: '¥', EUR: '€', KRW: '₩', INR: '₹', PLN: 'zł', BRL: 'R$' }[v];
    if (sym) names.push(sym);
    return names.some((n) => n && a.includes(n.toLowerCase()));
  }
  const label = String(opt.label);
  const bare = label.toLowerCase().replace(/\s*\(.*?\)\s*/g, ' ').trim();
  if (bare && a.includes(bare)) return true;
  if (unitAfterFigure(opt, answer)) return true;
  const labelFigs = figuresIn(label.replace(/\(.*?\)/g, ' '), lang);
  if (labelFigs.length && labelFigs.every((n) => statedFigures(answer, lang).has(n))) return true;
  if (CJK.has(lang)) return false;
  const defOpt = (field.options || []).find((o) => o.value === d[field.name]);
  const defStems = new Set(defOpt && defOpt !== opt ? stemsOf(defOpt.label) : []);
  let stems = stemsOf(label).filter((s) => !defStems.has(s));
  if (!stems.length) stems = stemsOf(label);
  if (!stems.length) {
    // per month, per year: also "a month", "each month", "monthly".
    const m = bare.match(/^per (\p{L}+)$/u);
    return m ? new RegExp(`(?<!\\p{L})(per|a|an|each|every) ${m[1]}(?!\\p{L})|${m[1]}ly`, 'iu').test(answer) : false;
  }
  const toks = tokens(answer);
  if (stems.filter((s) => hasStem(toks, s)).length * 2 >= stems.length) return true;
  // A long label names its option first (Cellulose, loose fill (about R-3.5 ...)).
  const head = stemsOf(label.split(/[,:(]/)[0]).filter((s) => !defStems.has(s));
  return head.length > 0 && head.every((s) => hasStem(toks, s));
}
// A date is stated as one: its day next to its month (16 December, Dec 16,
// 12月16日, 16.12.), with its year anywhere in the answer.
function dateStated(v, answer, lang) {
  const [y, m, d] = String(v).split('-').map(Number);
  if (answer.includes(String(v)) || datesIn(answer, lang).includes(String(v))) return true;
  if (!statedFigures(answer, lang).has(String(y))) return false;
  const names = [...monthsOf(lang)].filter(([, i]) => i === m).map(([n]) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const a = answer.toLowerCase();
  return new RegExp(`(?<!\\d)0?${d}\\.?\\s+(?:de\\s+)?(?:${names})(?!\\p{L})|(?<!\\p{L})(?:${names})\\.?\\s+0?${d}(?!\\d)`, 'u').test(a)
    || answer.includes(`${m}月${d}日`) || new RegExp(`${m}월\\s?${d}일`).test(answer)
    || new RegExp(`(?<!\\d)0?${d}[./]0?${m}[./]${y}`).test(answer) || new RegExp(`(?<!\\d)0?${m}/0?${d}/${y}`).test(answer);
}
const timeStated = (v, answer) => { const [h, m] = String(v).slice(11, 16).split(':'); return new RegExp(`(?<!\\d)0?${Number(h)}[:.h]${m}(?!\\d)`).test(answer) || (new RegExp(`(?<!\\d)${Number(h) % 12 || 12}(?::${m})?\\s?(?:am|pm|a\\.m\\.|p\\.m\\.)`, 'i').test(answer) && (m === '00' || answer.includes(`:${m}`))); };
function stated(field, v, answer, lang, d, ctx) {
  if (!field) return true;
  if (field.type === 'select') return optionStated(field, v, answer, lang, d);
  if (field.type === 'boolean') return v ? stemsOf(field.label).filter((s) => hasStem(tokens(answer), s)).length * 2 >= Math.max(1, stemsOf(field.label).length) : zeroStated(field, answer, lang);
  if (typeof v === 'number') return numberStated(field, v, answer, lang, ctx);
  if (field.type === 'date') return dateStated(v, answer, lang);
  if (field.type === 'datetime-local') return dateStated(String(v).slice(0, 10), answer, lang) && timeStated(v, answer);
  if (field.type === 'zone') return answer.includes(String(v).split('/').pop().replace(/_/g, ' '));
  if (field.type === 'place') {
    const p = resolvePlace(v);
    if (!p) return false;
    const names = [p.name, p.iata, p.name.replace(/\s*(International\s+)?Airport$/i, ''), ...String(p.municipality || '').split('/').map((x) => x.trim())].filter((x) => x && x.length >= 3);
    return names.some((n) => answer.includes(n));
  }
  if (typeof v === 'string') {
    if (v === '') return zeroStated(field, answer, lang);
    if (answer.toLowerCase().includes(v.toLowerCase())) return true;
    // An expression written out: minus 2a times (a² minus 3a plus 7) for -2a, a^2 - 3a + 7.
    const canon = (x) => x.toLowerCase().replace(/\bminus\s*/g, '-').replace(/\bplus\s*/g, '+').replace(/\^2/g, '²').replace(/\^3/g, '³').replace(/\s+/g, '');
    if (isEn(lang) && /[a-z]/i.test(v) && canon(answer).includes(canon(v))) return true;
    // Numbers typed in a text box (a list, a fraction, a time such as 1h20): every number stated.
    if (/^[\s\d.,;:+\-/*x×^()%hms]+$/i.test(v)) { const nums = v.match(/\d+(?:\.\d+)?/g) || []; return nums.length > 0 && nums.every((n) => numberStated(field, Number(n), answer, lang, ctx)); }
    return false;
  }
  return false;
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// A list input as the reader fills it from the answer: each cell of the
// example's rows as stated, else the default row's cell, else the item default.
function readerList(field, exRows, defRows, answer, lang) {
  let all = true;
  const rows = exRows.map((row, i) => {
    if (!row || typeof row !== 'object') return row;
    const def = Array.isArray(defRows) && defRows[i] && typeof defRows[i] === 'object' ? defRows[i] : null;
    const out = {};
    for (const [k, v] of Object.entries(row)) {
      const item = (field.item || []).find((x) => x.name === k);
      let ok;
      if (typeof v === 'number') ok = numberStated(item || field, v, answer, lang);
      else if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) ok = dateStated(v, answer, lang);
      else if (item && item.type === 'select') ok = optionStated(item, v, answer, lang, { [item.name]: item.default });
      else ok = true; // a label: free text, no effect on the result
      if (def && same(def[k], v)) ok = true;
      if (!ok) all = false;
      out[k] = ok ? v : def ? def[k] : (item && item.default !== undefined ? item.default : typeof v === 'number' ? 0 : v);
    }
    return out;
  });
  return { rows, all };
}

const cache = new Map();
function context(slug, lang) {
  const key = `${lang}|${slug}`;
  if (cache.has(key)) return cache.get(key);
  const base = engineToolBySlug(slug);
  const tool = isEn(lang) ? base : localizeTool(base, lang);
  const d = pageDefaults(tool, lang);
  const r = run(tool, d);
  const exr = exampleResults(tool, tool.needsPlaces ? places : null);
  const dres = new Set(outputTexts(tool, r, lang).flatMap((t) => quoted(t, lang)));
  const rules = ruleFigures(tool, lang, r);
  const values = new Set(tool.inputs.flatMap((f) => flat([d[f.name]]).flatMap((x) => [...figuresIn(x, lang), ...quoted(x, lang)])));
  for (const f of tool.inputs) if (typeof d[f.name] === 'number') values.add(norm(String(d[f.name])));
  const examples = (tool.examples || []).map((ex, i) => {
    const raw = { ...d };
    for (const [k, v] of Object.entries(ex.input)) raw[k] = tool.inputs.find((f) => f.name === k)?.type === 'place' ? resolvePlace(v) : v;
    const nonDefault = Object.keys(ex.input).filter((k) => {
      const f = tool.inputs.find((x) => x.name === k);
      if (f?.type === 'place') return (raw[k]?.iata || raw[k]?.name) !== (resolvePlace(d[k])?.iata || resolvePlace(d[k])?.name);
      return !same(raw[k], d[k]);
    });
    const inputFigs = new Set(nonDefault.flatMap((k) => (typeof raw[k] === 'number' ? [norm(String(raw[k]))] : [])).concat(figuresIn(exr[i].inputText, lang), quoted(exr[i].inputText, lang)));
    // A figure of its result that the default result does not show. One that the
    // page's rules also hold (a constant such as 273.15, a limit) is not the
    // example's; one that is an input elsewhere on the page (a default value,
    // another example's input) is the example's only when the answer writes it
    // with the decimals the result shows (minus 150,000.00, not 150,000 of debt).
    const others = new Set(exr.flatMap((x, k) => (k === i ? [] : [x.title, x.inputText])).concat(exr[i].title).flatMap((x) => [...figuresIn(x, lang), ...quoted(x, lang)]));
    const fig = exr[i].ok ? quotedFigures(exr[i].resultText, lang).filter((x) => !FREE.has(x.n) && !dres.has(x.n) && !inputFigs.has(x.n) && !rules.has(x.n)) : [];
    const resultFigs = [...new Set(fig.filter((x) => !values.has(x.n) && !others.has(x.n)).map((x) => x.n))];
    const softFigs = new Map(fig.filter((x) => (values.has(x.n) || others.has(x.n)) && x.dec > 0).map((x) => [x.n, x.dec]));
    // The unit words of the example's selects, for "a mile" (one of that unit).
    const unitStems = tool.inputs.filter((f) => f.type === 'select').flatMap((f) => stemsOf((f.options || []).find((o) => o.value === raw[f.name])?.label || ''));
    return { i, id: ex.id, raw, nonDefault, resultFigs, softFigs, title: exr[i].title, resultText: exr[i].resultText, unitStems };
  });
  const c = { tool, d, r, examples };
  cache.set(key, c);
  return c;
}

// The problems of one answer: each figure it quotes from a worked example's
// result (not shown by the page otherwise) that a reader entering only the
// inputs the answer states, the page's defaults for the rest, does not get.
function check(slug, lang, q, a) {
  const c = context(slug, lang);
  const text = `${q} ${a}`;
  const problems = [];
  const written = quotedFigures(text, lang);
  for (const f of new Set(written.map((x) => x.n))) {
    const cands = c.examples.filter((e) => e.resultFigs.includes(f) || (e.softFigs.has(f) && written.some((x) => x.n === f && x.dec === e.softFigs.get(f))));
    if (!cands.length) continue;
    let best = null;
    for (const e of cands) {
      const raw = { ...c.d };
      const missing = [];
      // A stated select fills its presets, as on the page (presets.js): the
      // fields that still hold the default option's preset value.
      const preset = {};
      for (const k of e.nonDefault) {
        const field = c.tool.inputs.find((x) => x.name === k);
        if (field?.type !== 'select' || !field.presets || !stated(field, e.raw[k], text, lang, c.d, e)) continue;
        for (const [p, v] of Object.entries(field.presets[e.raw[k]] || {})) {
          const from = field.presets[c.d[k]]?.[p];
          if (raw[p] === undefined || from === undefined || same(raw[p], from)) { raw[p] = v; preset[p] = v; }
        }
      }
      for (const k of e.nonDefault) {
        if (k in preset && same(preset[k], e.raw[k])) continue;
        const field = c.tool.inputs.find((x) => x.name === k);
        if (field?.type === 'list' && Array.isArray(e.raw[k])) {
          const rl = readerList(field, e.raw[k], c.d[k], text, lang);
          raw[k] = rl.rows;
          if (!rl.all) missing.push(k);
          continue;
        }
        if (stated(field, e.raw[k], text, lang, c.d, e)) raw[k] = e.raw[k];
        else {
          missing.push(k);
          // A time stated without its date: the reader types it on the page's date.
          if (field?.type === 'datetime-local' && typeof c.d[k] === 'string' && timeStated(e.raw[k], text)) raw[k] = c.d[k].slice(0, 11) + String(e.raw[k]).slice(11, 16);
        }
      }
      // The figure must come back where the example shows it (its headline), not
      // as another quantity that happens to read the same.
      const shows = (input) => new Set(slotTexts(c.tool, run(c.tool, input), lang).flatMap((t) => quoted(t, lang))).has(f);
      const rr = run(c.tool, raw);
      if (shows(raw)) { best = null; break; }
      if (!best || missing.length < best.missing.length) best = { e, missing, got: rr.ok ? slotTexts(c.tool, rr, lang).slice(0, 3).join('; ') : `error ${rr.errorCode} (${rr.field || ''})` };
    }
    if (best) problems.push({ figure: f, example: best.e.i, title: best.e.title, missing: best.missing.map((k) => `${k}=${JSON.stringify(best.e.raw[k])}`), got: best.got });
  }
  return problems;
}
// ---- Results that depend on the reader's clock ----
// A tool that fills in the reader's date, time or zone shows, for the inputs
// it does not set, the result for that clock; worked examples are worked on
// the review date in UTC. A figure that reads otherwise on another clock may
// only be quoted with the date (time, zone) it applies to.
const OTHER_CLOCKS = [
  { today: '2027-03-17', nowTime: '15:30', nowExact: '15:37', localZone: 'America/Sao_Paulo' },
  { today: '2027-07-09', nowTime: '06:15', nowExact: '06:22', localZone: 'Asia/Tokyo' },
];
const DATE_FREE = new Set(['0', '1']);
const dynamicDefault = (f) => typeof f.default === 'string' && f.default.startsWith('@') && f.default !== '@seed';
const datedCache = new Map();
function dated(slug, lang) {
  const key = `${lang}|${slug}`;
  if (datedCache.has(key)) return datedCache.get(key);
  const c = context(slug, lang);
  let out = null;
  const dyn = c.tool.inputs.filter(dynamicDefault).map((f) => f.name);
  if (dyn.length) {
    const t = c.tool;
    const exr = exampleResults(t, t.needsPlaces ? places : null);
    const fixed = new Set(flat([t.slug, t.name, t.title, t.description, t.h1, t.intro, t.answer, t.method, t.limits, t.terms || {},
      t.inputs.map((f) => [f.label, f.hint, f.suffix, f.min, f.max, (f.options || []).map((x) => x.label)]),
      exr.map((e) => [e.title, e.inputText])]).flatMap((x) => figuresIn(x, lang)));
    const overlays = [{}, ...(t.examples || []).map((ex) => Object.fromEntries(Object.entries(ex.input).map(([k, v]) => [k, t.inputs.find((f) => f.name === k)?.type === 'place' ? resolvePlace(v) : v])))];
    const scenarios = overlays.map((ov) => {
      const open = dyn.filter((k) => !(k in ov));
      const raw = { ...c.d, ...ov };
      const A = outputTexts(t, run(t, raw), lang);
      const clocks = OTHER_CLOCKS.map((clock) => {
        const r = resolveDefaults(t, clock);
        const dB = { ...raw, ...Object.fromEntries(open.map((k) => [k, r[k]])) };
        return { dB, B: outputTexts(t, run(t, dB), lang), changed: open.filter((k) => !same(dB[k], raw[k])) };
      });
      // The figures of each slot that read otherwise on another clock.
      const moving = A.map((text, k) => new Set(figuresIn(text, lang).filter((f) => !DATE_FREE.has(f) && !fixed.has(f)
        && clocks.some((x) => !(x.B.length === A.length ? figuresIn(x.B[k] || '', lang) : x.B.flatMap((y) => figuresIn(y, lang))).includes(f)))));
      return { raw, A, clocks, moving };
    });
    out = { c, scenarios };
  }
  datedCache.set(key, out);
  return out;
}
// The dates an answer writes (24 December 2026, 24. Dezember 2026, 2027年1月7日, 2026-12-24).
function monthsOf(lang) {
  monthsOf.cache ||= new Map();
  const monthIndex = monthsOf.cache;
  if (monthIndex.has(lang)) return monthIndex.get(lang);
  const m = new Map();
  const loc = lang === 'pt' ? 'pt-BR' : lang || 'en';
  for (let i = 0; i < 12; i++) {
    const dt = Date.UTC(2027, i, 15);
    for (const opts of [{ month: 'long' }, { month: 'short' }, { day: 'numeric', month: 'long' }, { day: 'numeric', month: 'short' }]) {
      const part = new Intl.DateTimeFormat(loc, { ...opts, timeZone: 'UTC' }).formatToParts(dt).find((x) => x.type === 'month');
      if (part) m.set(part.value.toLowerCase().replace(/\.$/, ''), i + 1);
    }
    m.set(new Intl.DateTimeFormat('en', { month: 'long', timeZone: 'UTC' }).format(dt).toLowerCase(), i + 1);
  }
  monthIndex.set(lang, m);
  return m;
}
function datesIn(text, lang) {
  const out = new Set();
  const pad = (n) => String(n).padStart(2, '0');
  const add = (y, mo, d) => { if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31) out.add(`${y}-${pad(mo)}-${pad(d)}`); };
  for (const x of text.matchAll(/(\d{4})-(\d{2})-(\d{2})/g)) add(x[1], Number(x[2]), Number(x[3]));
  for (const x of text.matchAll(/(\d{4})\s?[年년]\s?(\d{1,2})\s?[月월]\s?(\d{1,2})\s?[日일]/g)) add(x[1], Number(x[2]), Number(x[3]));
  const months = monthsOf(lang);
  const names = [...months.keys()].sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  for (const x of text.toLowerCase().matchAll(new RegExp(`(\\d{1,2})\\.?\\s+(?:de\\s+)?(${names})\\.?,?\\s+(?:de\\s+)?(\\d{4})`, 'gu'))) add(x[3], months.get(x[2]), Number(x[1]));
  for (const x of text.toLowerCase().matchAll(new RegExp(`(${names})\\.?\\s+(\\d{1,2}),?\\s+(\\d{4})`, 'gu'))) add(x[3], months.get(x[1]), Number(x[2]));
  return [...out];
}
function checkDated(slug, lang, q, a) {
  const z = dated(slug, lang);
  if (!z) return [];
  const text = `${q} ${a}`;
  const t = z.c.tool;
  const dates = datesIn(text, lang);
  const months = monthsNamed(text, lang);
  const problems = [];
  for (const f of new Set(figuresIn(text, lang))) {
    const shown = z.scenarios.filter((s) => s.A.some((x) => figuresIn(x, lang).includes(f)));
    if (!shown.length) continue;
    // Steady in a result that shows it: nothing to state.
    if (shown.some((s) => !s.moving.some((m) => m.has(f)))) continue;
    let fail = null;
    for (const s of shown) {
      const slots = s.moving.map((m, k) => (m.has(f) ? k : -1)).filter((k) => k >= 0);
      const back = (input) => { const got = outputTexts(t, run(t, input), lang); return slots.some((k) => figuresIn(got[k] || '', lang).includes(f)) || (got.length !== s.A.length && got.some((g) => figuresIn(g, lang).includes(f))); };
      const anywhere = (input) => outputTexts(t, run(t, input), lang).some((g) => figuresIn(g, lang).includes(f));
      const bad = s.clocks.find((x) => {
        if (back(x.dB) || !x.changed.length) return false;
        const raw = { ...x.dB };
        const missing = [];
        for (const k of x.changed) {
          const field = t.inputs.find((y) => y.name === k);
          if (stated(field, s.raw[k], text, lang, z.c.d, {})) raw[k] = s.raw[k];
          else {
            missing.push(k);
            if (field?.type === 'datetime-local' && timeStated(s.raw[k], text)) raw[k] = String(x.dB[k]).slice(0, 11) + String(s.raw[k]).slice(11, 16);
          }
        }
        if (back(raw)) return false;
        // Or a date the answer writes (or a month it names), typed in the one date field it leaves unstated.
        const open = missing.filter((k) => ['date', 'datetime-local'].includes(t.inputs.find((y) => y.name === k)?.type));
        if (open.length === 1) {
          const k = open[0];
          const typed = (day) => (t.inputs.find((y) => y.name === k).type === 'date' ? day : `${day}T${String(raw[k]).slice(11, 16)}`);
          const tries = [...dates, ...months.flatMap((m) => ['2026', '2027'].map((y) => `${y}-${String(m).padStart(2, '0')}-15`))];
          if (tries.some((day) => anywhere({ ...raw, [k]: typed(day) }))) return false;
        }
        x.missing = missing;
        return true;
      });
      if (!bad) { fail = null; break; }
      fail ||= { figure: f, example: s === z.scenarios[0] ? 'the default result' : 'a worked example', missing: bad.missing.map((k) => `${k}=${JSON.stringify(s.raw[k])}`), got: outputTexts(t, run(t, bad.dB), lang).slice(0, 4).join('; ') };
    }
    if (fail) problems.push(fail);
  }
  return problems;
}
// Months an answer names in full (in June, im Juni, en juin); English needs the capital.
function monthsNamed(text, lang) {
  const loc = lang === 'pt' ? 'pt-BR' : lang || 'en';
  const out = [];
  for (let i = 0; i < 12; i++) {
    const name = new Intl.DateTimeFormat(loc, { month: 'long', timeZone: 'UTC' }).format(Date.UTC(2027, i, 15));
    const re = isEn(lang) ? new RegExp(`(?<!\\p{L})${name}(?!\\p{L})`, 'u') : new RegExp(`(?<!\\p{L})${name.toLowerCase()}(?!\\p{L})`, 'u');
    if (re.test(isEn(lang) ? text : text.toLowerCase()) || (CJK.has(lang) && new RegExp(`(?<!\\d)${i + 1}[月월]`).test(text))) out.push(i + 1);
  }
  return out;
}

// ---- The answers ----
const LISTS = [
  ...Object.entries(TOOL_FAQ).map(([slug, list]) => ['en', slug, list]),
  ...Object.entries(TOOL_FAQ_L10N).flatMap(([lang, by]) => Object.entries(by).map(([slug, list]) => [lang, slug, list])),
];
const ANSWERS = LISTS.flatMap(([lang, slug, list]) => list.map(({ q, a }, i) => ({ lang, slug, i, q, a, key: `${lang}|${slug}|${i}` })));
const answerAt = (key) => ANSWERS.find((x) => x.key === key);
const describe = (problems) => problems.map((p) => `${p.figure} from ${p.example}${p.title ? ` "${p.title}"` : ''} needs ${p.missing.join(', ') || 'another input'} (the reader gets ${p.got})`).join('; ');

// Answers the stated-inputs check flags although a reader does get the figure.
const EXCEPTIONS = {
  'en|bowl-segment-calculator|0': 'the 30° a segment covers at the centre reads as a 30 board width; 8 segments alone give 22.5°',
  'en|day-of-the-year-calculator|0': 'the 13 days left after 18 December 2026 read as the 13 of 13 September 2027, the date the day 256 example leads with',
  'en|binary-to-text-converter|1': 'E2 82 AC are the bytes of the euro sign the answer names; the worked example encodes the longer text Price: 5 €',
  'en|flight-delay-compensation-calculator|0': '400 is the EU261 amount for middle distances, quoted as the rule, not as the Madrid to Berlin result',
  'pl|us-to-uk-gallons|0': '0,8327 is the factor the answer gives as the rule; the tool shows it for 1 US gallon',
};

// Six answers as they first read, each without an input of the example it
// quoted: the check must keep flagging answers like them.
const FIRST_DRAFTS = [
  ['international-school-cost-calculator', 'What costs are there besides tuition?',
    'The calculator has lines for registration and application, a capital levy or development fee, books, devices and uniform, the school bus, trips and activities, and lunches, each per child. One child with 24,000 of tuition, lunch and no school bus comes to €32,670.00.'],
  ['rental-property-cash-flow-calculator', 'Can a rental property have a negative cash flow?',
    'Yes, when the running costs and the mortgage come to more than the rent collected. A 250,000 condo bought with 20% down at 6.5%, rented at 2,100 with a 350 HOA fee a month, shows minus 24.14 a month. The page also gives the break even rent, the rent at which the cash flow reaches zero.'],
  ['relocation-budget-calculator', 'How many months of living costs should I budget for?',
    'At least three to six months of the monthly costs, before you have an income locally. The tool plans for 1 to 60 months: one person budgeting for 6 months with no shipping, as in the second example, needs €12,903.00.'],
  ['camping-trip-budget-calculator', 'Is camping cheaper per person in a bigger group?',
    'Partly. Shared costs such as the pitch and the fuel are split across the group, so they get cheaper per person as the group grows, while food per person per day and activities per person stay the same for each camper. Two campers on a week with 7 nights come to €649.00 in all.'],
  ['retirement-savings-calculator', 'How much can I build if I start saving at 50?',
    'Starting at 50 with 150,000 saved and adding 1,200 a month at a 5% yearly return, the estimate at 67 is 724,356.23. It assumes a constant return and contributions at the end of each month, so it is a projection on your own figures, not a promised result.'],
  ['livret-a-calculator', 'When does a deposit start earning, and when does a withdrawal stop?',
    'A deposit made from the 1st to the 15th earns from the 16th; one made from the 16th earns from the 1st of the next month. A withdrawal stops earning at the end of the previous fortnight: 10,000 at an example 2% with 3,000 withdrawn on 10 May earns 160.00 for the year.'],
];

test('stated inputs: an answer that quotes a worked example states the inputs a reader needs', () => {
  const flagged = ANSWERS.map((x) => ({ ...x, problems: check(x.slug, x.lang, x.q, x.a) })).filter((x) => x.problems.length);
  const unexpected = flagged.filter((x) => !EXCEPTIONS[x.key]);
  console.log(`stated inputs: ${ANSWERS.length} answers, ${flagged.length} flagged, ${flagged.length - unexpected.length} of them known exceptions`);
  assert.deepEqual(unexpected.map((x) => `${x.key}: ${describe(x.problems)}`), []);
  assert.deepEqual(Object.keys(EXCEPTIONS).filter((k) => !flagged.some((x) => x.key === k)), [], 'exceptions the check no longer flags');
  for (const [slug, q, a] of FIRST_DRAFTS) assert.ok(check(slug, 'en', q, a).length, `${slug}: the first draft is no longer flagged`);
});

// Answers that state every input of a calculation: those inputs, which the
// engine runs with the page's defaults for the rest. The answer must state
// each of them and quote the headline the engine gives; every other figure it
// quotes is one of the inputs, in that result or among the page's own figures.
const CALCULATIONS = {
  'en|international-school-cost-calculator|2': { people: 1, tuition: 24000, registration: 1500, levy: 2000, books: 600, transport: 0, trips: 400, lunch: 1200 },
  'en|rental-property-cash-flow-calculator|0': { price: 300000, downPct: 25, ratePct: 7, years: 30, rent: 2600, vacancyPct: 5, taxYear: 3600, insYear: 1500, maintPct: 8, mgmtPct: 8, hoa: 0 },
  'en|rental-property-cash-flow-calculator|2': { price: 250000, downPct: 20, ratePct: 6.5, rent: 2100, hoa: 350, taxYear: 3000, insYear: 600, maintPct: 5, mgmtPct: 0 },
  'en|angular-acceleration-calculator|3': { w1: 0, w2: 3000, wUnit: 'rpm', time: 5, radius: 0.1, rUnit: 'm' },
  'en|bayes-theorem-calculator|0': { prior: 20, pBA: 40, pBnotA: 5 },
  'en|relocation-budget-calculator|1': { people: 1, months: 6, visa: 150, flights: 300, shipping: 0, deposit: 1600, setup: 800, temporary: 600, rent: 800, utilities: 120, food: 250, transport: 50, insurance: 60, other: 100, reservePct: 10 },
  'en|camping-trip-budget-calculator|2': { people: 2, days: 8, nights: 7, pitch: 25, food: 15, fuel: 120, gear: 0, activities: 20, firewood: 15, reservePct: 10 },
  'en|retirement-savings-calculator|2': { age: 50, savings: 150000, monthly: 1200, growthPct: 0, returnPct: 5 },
  'pt|retirement-savings-calculator|2': { age: 50, savings: 150000, monthly: 1200, growthPct: 0, returnPct: 5 },
  'en|livret-a-calculator|1': { opening: 10000, monthly: 0, moveType: 'withdrawal', moveAmount: 3000, moveMonth: 5 },
  'fr|livret-a-calculator|1': { opening: 10000, monthly: 0, moveType: 'withdrawal', moveAmount: 3000, moveMonth: 5 },
};

test('calculations: an answer that states all the inputs quotes what the engine gives', () => {
  for (const [key, input] of Object.entries(CALCULATIONS)) {
    const x = answerAt(key);
    assert.ok(x, `${key}: no such answer`);
    const text = `${x.q} ${x.a}`;
    const c = context(x.slug, x.lang);
    for (const [name, v] of Object.entries(input)) {
      const field = c.tool.inputs.find((f) => f.name === name);
      assert.ok(field, `${key}: no input ${name}`);
      assert.ok(stated(field, v, text, x.lang, c.d, {}), `${key}: ${name} = ${JSON.stringify(v)} is not stated`);
    }
    const raw = { ...c.d, ...input };
    const r = run(c.tool, raw);
    assert.ok(r.ok, `${key}: ${r.errorCode}`);
    const result = outputTexts(c.tool, r, x.lang);
    assert.ok(quoted(result[0], x.lang).some((f) => quoted(text, x.lang).includes(f)), `${key}: the answer does not quote ${result[0]}`);
    const t = c.tool;
    const own = new Set([...result, ...outputTexts(t, c.r, x.lang), ...flat(Object.values(raw)), t.intro, t.answer, t.method, t.limits, t.description]
      .flatMap((y) => quoted(y, x.lang)).concat([...ruleFigures(t, x.lang, c.r)]));
    assert.deepEqual(quoted(text, x.lang).filter((f) => !FREE.has(f) && !own.has(f)), [], `${key}: figures neither stated nor given`);
  }
});

// Currency marks, in the words a page writes them.
const MARKS = {
  EUR: /€|\bEUR\b|\beuros?\b/iu,
  USD: /US\$|(?<![A-Z])\$|\bUSD\b|\bdollars?\b|\bdólar(?:es)?\b|\bdolar\b|ドル|달러/iu,
  GBP: /£|\bGBP\b|\bpounds sterling\b|ポンド|파운드/iu,
  JPY: /¥|\d\s?円|\bJPY\b|\byen(?:es)?\b|\bjenów\b/iu,
  PLN: /zł|\bPLN\b/u,
  BRL: /R\$|\bBRL\b/u,
  IDR: /\bRp\s?\d|\bIDR\b/u,
  KRW: /₩|\bKRW\b|\d\s?원/u,
  INR: /₹|\bINR\b/u,
  CHF: /\bCHF\b/u,
};
// English answers whose point is a currency of their own.
const OWN_CURRENCY = {
  'money-change-calculator': 'each answer names the currency whose notes and coins it lists',
  'money-counter': 'each answer names the currency whose notes and coins it lists',
  'train-delay-compensation-calculator|2': 'the EU rule sets its 4 EUR minimum in euros',
};

test('currency: amounts follow the currency the reader chooses, or the page\'s market currency', () => {
  const problems = [];
  let tools = 0;
  for (const x of ANSWERS) {
    const tool = engineToolBySlug(x.slug);
    if (!tool.inputs.some((f) => f.picker === 'currency')) continue;
    if (x.i === 0 && x.lang === 'en') tools++;
    const text = `${x.q} ${x.a}`;
    if (x.lang === 'en') {
      if (tool.productCurrency || OWN_CURRENCY[x.slug] || OWN_CURRENCY[`${x.slug}|${x.i}`]) continue;
      const found = Object.keys(MARKS).filter((cur) => MARKS[cur].test(text));
      if (found.length) problems.push(`${x.key}: ${found.join(', ')}`);
    } else {
      const want = tool.productCurrency || languageOf(x.lang).currency;
      const found = Object.keys(MARKS).filter((cur) => cur !== want && MARKS[cur].test(text));
      if (found.length) problems.push(`${x.key}: ${found.join(', ')} on a ${want} page`);
    }
  }
  assert.ok(tools > 150, `currency tools found: ${tools}`);
  assert.deepEqual(problems, []);
});

// Three answers as they first read, each quoting a figure of the review date.
const FIRST_DATED = [
  ['prorated-rent-calculator', 'What is the difference between the actual days and the 30 day month methods?',
    'The actual method divides the rent by the real number of days in that month, the 30 day month method always divides by 30, and the yearly method uses rent x 12 / 365. For 16 days of a 31 day month at 1,200, they give 619.35, 640.00 and 631.23.'],
  ['total-travel-time-calculator', 'How is the arrival time worked out across time zones?',
    'The total is added to the departure instant and shown on the destination\'s clock, with its own daylight saving time. Leaving at 09:00 UTC with a 16 h 00 min journey to Singapore, you arrive at 09:00 Thu 17 Dec 2026 (UTC+08:00).'],
  ['japanese-era-converter', 'What is 1990 in the Japanese era?',
    'Heisei 2, written 平成2年. The tool also shows the zodiac animal (eto), the Horse (午) for 1990, and the age reached on the birthday in the current year: 36 at the default date.'],
];

test('clock: a figure that depends on the reader\'s date, time or zone comes with its date', () => {
  const flagged = ANSWERS.map((x) => ({ ...x, problems: checkDated(x.slug, x.lang, x.q, x.a) })).filter((x) => x.problems.length);
  assert.deepEqual(flagged.map((x) => `${x.key}: ${describe(x.problems)}`), []);
  for (const [slug, q, a] of FIRST_DATED) assert.ok(checkDated(slug, 'en', q, a).length, `${slug}: the first draft is no longer flagged`);
  assert.equal(ENGINE_TOOLKIT_REVIEWED, '2026-12-16', 'the worked examples moved to another date: review the dated answers');
});

test('no answer points at "the example" or at an example by its place', () => {
  const POINTER = /\b(?:first|second|third|fourth|fifth|last|other) (?:worked )?example\b|\b(?:in|from|of|as in|to) the example\b|\bthe example(?:'s|s)?\b|(?:ersten?|zweiten?|dritten?|vierten?|im|dem|aus dem) Beispiel|Das Beispiel\b|(?:premier|deuxième|troisième|quatrième|dans l.|de l.) ?exemple\b|(?:primer|segundo|tercer|cuarto|en el|del) ejemplo\b|(?:primo|secondo|terzo|quarto|nell.|dell.) ?esempio\b|(?:primeiro|segundo|terceiro|quarto|no|do) exemplo\b|(?:pierwsz|drug|trzec|czwart)\S* przykład|w przykładzie|contoh (?:pertama|kedua|ketiga|keempat)|dalam contoh|(?:最初|[1-4１-４]番目|二番目|三番目)の例|例では|(?:첫|두|세|네) 번째 예|예시에서|예에서/iu;
  assert.deepEqual(ANSWERS.filter((x) => POINTER.test(`${x.q} ${x.a}`)).map((x) => `${x.key}: ${`${x.q} ${x.a}`.match(POINTER)[0]}`), []);
});
