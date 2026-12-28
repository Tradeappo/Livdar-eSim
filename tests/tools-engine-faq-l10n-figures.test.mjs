// The localized questions that translate the hand-written English lists
// (lib/tools-engine/faq-l10n.js), and those English lists (faq.js): every
// figure an answer quotes is on its own page, read the way that page writes
// numbers, and an answer that quotes a worked example states the inputs the
// reader must enter to see it.
//
// 1. Figures: every figure of a localized answer is on the localized page (its
//    texts, inputs, default result or worked examples, as the page-figures test
//    requires of faq-tools-l10n.js), or comes from a calculation the answer
//    states in full: STATED lists those answers with the inputs the engine
//    needs, and the test runs the engine with the page's defaults plus those
//    inputs. EXCEPT lists the few figures that are neither, each with a reason.
// 2. Stated inputs: when an answer quotes a figure that only a worked example's
//    result holds (not the page's texts, inputs or default result), it states
//    every input of that example that differs from the page's defaults.
// 3. House style: no dash variants, no brand name, a full answer that is not
//    the English text, the English count, numbers in the page's format, and
//    no word left over from another market (a cent on a yen page).
// A clock time counts as one figure as well as its hours and minutes, so a
// time from another page's defaults does not pass on its parts. The tables
// STATED, EXCEPT and SI_EXCEPT must each still be needed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ENGINE_FAQ, FAQ_L10N, faqProblems } from '../lib/tools-engine/faq.js';
import { TOOL_FAQ } from '../lib/tools-engine/faq-tools.js';
import { TOOL_FAQ_L10N } from '../lib/tools-engine/faq-tools-l10n.js';
import { engineToolBySlug, ENGINE_TOOLKIT_REVIEWED } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults, outputFor } from '../lib/tools-engine/run.js';
import { formatValue, pick } from '../lib/tools-engine/format.js';
import { exampleResults } from '../lib/tools-engine/examples.js';
import { placeIndex, searchPlaces } from '../lib/tools-engine/places.js';
import { PLACE_L10N } from '../lib/tools-engine/i18n/place-names.js';
import { localizeTool, translateAssumption } from '../lib/tools-engine/i18n/client.js';
import { languageOf } from '../lib/tools-engine/i18n/locales.js';

const places = placeIndex(JSON.parse(readFileSync(new URL('../public/toolkit/data/places.json', import.meta.url), 'utf8')));
const CTX = { today: ENGINE_TOOLKIT_REVIEWED, localZone: 'UTC' };
const FREE = new Set([...Array(13).keys()].map(String).concat('100'));
const DASHES = /[\u2010-\u2015\u2212]/;

// Numbers as each page writes them. English, Japanese and Korean group with a
// comma and use a decimal point; the other languages use a decimal comma and
// group with a dot or a space. A number written straight after Japanese or
// Korean text (13,334日, 満1,904週) is read whole, and an amount in the
// market's large units is read as its value: 3,600万円 is 36,000,000 yen,
// 2,500만 원 25,000,000 won and Rp240 juta 240,000,000 rupiah (Rp before a
// number is read like a currency sign).
const norm = (s) => {
  const x = s.replace(/,/g, '');
  return x.includes('.') ? x.replace(/0+$/, '').replace(/\.$/, '').replace(/^0+(?=\d)/, '') : x.replace(/^0+(?=\d)/, '');
};
const EN_NUM = /(?<![\p{L}\p{N}_.])(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)/gu;
const CJK_NUM = /(?<![\p{Script=Latin}\p{N}_.])(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)(万|億|만|억)?/gu;
const EU_NUM = /(?<![\p{L}\p{N}_.,])(\d{1,3}(?:[. \u00a0\u202f]\d{3})+(?:,\d+)?|\d+(?:,\d+)?)(?:\s(juta|miliar|ribu)(?!\p{L}))?/gu;
const CJK = new Set(['ja', 'ko']);
const UNIT = { 万: 1e4, 만: 1e4, 億: 1e8, 억: 1e8, ribu: 1e3, juta: 1e6, miliar: 1e9 };
const scaled = (n, unit) => (unit && UNIT[unit] ? norm(String(Math.round(Number(n) * UNIT[unit] * 1e6) / 1e6)) : n);
// A clock time (16:24, 3:59:59) is also one figure, so that a time is checked
// whole and not only as its hours and minutes.
// A UTC offset (UTC+01:00) is no clock time.
const TIME = /(?<![\d:.,+-])(\d{1,2}):(\d{2})(?::(\d{2}))?(?![\d:])/g;
const timesOf = (s) => [...s.matchAll(TIME)].map((m) => [Number(m[1]), m[2], m[3]].filter((x) => x !== undefined).join(':'));
function figuresOf(text, lang) {
  const s = String(text ?? '').replace(/\bRp(?=\d)/g, 'Rp ');
  const times = timesOf(s);
  if (lang === 'en') return [...times, ...[...s.matchAll(EN_NUM)].map((m) => norm(m[1]))];
  if (CJK.has(lang)) return [...times, ...[...s.matchAll(CJK_NUM)].map((m) => scaled(norm(m[1]), m[2]))];
  return [...times, ...[...s.matchAll(EU_NUM)].map((m) => scaled(norm(m[1].replace(/[. \u00a0\u202f]/g, '').replace(',', '.')), lang === 'id' ? m[2] : undefined))];
}
const flat = (x) => (typeof x === 'string' ? [x] : typeof x === 'number' ? [String(x)] : Array.isArray(x) ? x.flatMap(flat) : x && typeof x === 'object' ? Object.values(x).flatMap(flat) : []);

// The page a list is shown on: the English tool or its localized version, with
// its defaults (the market currency on a localized page).
function pageOf(base, lang) {
  const tool = lang === 'en' ? base : localizeTool(base, lang);
  const d = resolveDefaults(tool, CTX);
  if (lang !== 'en') {
    const money = tool.inputs.find((f) => f.picker === 'currency');
    const L = languageOf(lang);
    const want = money && (tool.productCurrency || (L && L.market ? L.currency : null));
    if (want && money.options.some((o) => o.value === want)) d[money.name] = want;
  }
  return { base, tool, lang, defaults: d };
}

const resolvePlace = (v) => (typeof v !== 'string' ? v : places.get(v.toUpperCase()) || searchPlaces(places, v, { limit: 1, kinds: ['city'] })[0] || null);

// Everything a run of the tool shows: headline, stats, lines, table, assumptions.
function resultTexts(page, raw) {
  const { tool, lang } = page;
  const r = runTool(tool, raw, { places });
  if (!r.ok) return { ok: false, errorCode: r.errorCode, texts: [] };
  const o = outputFor(tool.output, r.input);
  const opts = { currency: r.input.currency || 'EUR', ...(lang === 'en' ? {} : { locale: lang }) };
  const fv = (spec, v) => formatValue(spec.format, spec.format === 'term' ? (tool.terms?.[v] ?? v) : v, opts);
  const texts = [];
  for (const s of [o.headline, ...(o.stats || [])].filter(Boolean)) texts.push(s.label, fv(s, pick(r.values, s.path)));
  if (o.lines) texts.push((pick(r.values, o.lines.path) || []).map((x) => (typeof x === 'string' ? x : JSON.stringify(x))));
  if (o.table) texts.push((pick(r.values, o.table.path) || []).map((row) => o.table.columns.map((c) => (c.format ? fv(c, row[c.path]) : String(row[c.path] ?? '')))));
  texts.push((r.assumptions || []).map((a) => (lang === 'en' ? a : translateAssumption(lang, a))));
  return { ok: true, texts: flat(texts) };
}

// The page's own figures without its examples: texts, inputs, default result.
function ownFigures(page) {
  const { tool, lang, defaults: d } = page;
  const raw = new Set();
  const texts = [tool.slug, tool.name, tool.title, tool.description, tool.h1, tool.intro, tool.answer, tool.method, tool.limits,
    [tool, engineToolBySlug(tool.enSlug || tool.slug)].map((t) => (t.sources || []).map((s) => (typeof s === 'string' ? s : s.name || s.title || ''))),
    (tool.inputs || []).map((f) => {
      for (const v of [f.min, f.max, typeof d[f.name] === 'object' ? null : d[f.name]]) if (typeof v === 'number') raw.add(norm(String(Math.abs(v))));
      if (Array.isArray(d[f.name])) for (const row of d[f.name]) for (const v of (row && typeof row === 'object' ? Object.values(row) : [row])) if (typeof v === 'number') raw.add(norm(String(v)));
      return [f.label, f.hint, f.suffix, typeof d[f.name] === 'string' ? d[f.name] : d[f.name]?.name, (f.options || []).map((x) => x.label),
        (f.item || []).map((i) => [i.label, i.suffix, (i.options || []).map((x) => x.label)]),
        Array.isArray(d[f.name]) ? d[f.name].flatMap((row) => (row && typeof row === 'object' ? Object.values(row) : [row])).filter((v) => typeof v === 'string') : []];
    }),
    tool.terms || {}, resultTexts(page, d).texts];
  return new Set([...raw, ...flat(texts).flatMap((t) => figuresOf(t, lang))]);
}

// The worked examples as the page prints them: title, inputs, headline result.
const printedFigures = (page, parts = ['title', 'inputText', 'resultText']) => new Set(exampleResults(page.tool, page.tool.needsPlaces ? places : null)
  .filter((e) => e.ok).flatMap((e) => parts.map((k) => e[k])).flatMap((t) => figuresOf(t, page.lang)));

const samePlace = (a, b) => Boolean(a?.kind && b?.kind && (a.iata || a.name) === (b.iata || b.name) && a.country === b.country);

// The figures of input values as a reader types them: numbers, the parts of a
// date or a time, the numbers of list rows.
function inputFigures(page, raw, keys) {
  const out = new Set();
  for (const k of keys) {
    const v = raw[k];
    const f = page.tool.inputs.find((x) => x.name === k);
    if (typeof v === 'number') out.add(norm(String(Math.abs(v))));
    else if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}/.test(v)) [...v.split(/[-T:]/).map(norm), ...timesOf(v.replace(/^[\d-]+T?/, ''))].forEach((x) => out.add(x));
    else if (typeof v === 'string' && /^\d{1,2}:\d{2}$/.test(v)) [...v.split(':').map(norm), ...timesOf(v)].forEach((x) => out.add(x));
    else if (Array.isArray(v)) for (const row of v) for (const x of (row && typeof row === 'object' ? Object.values(row) : [row])) if (typeof x === 'number') out.add(norm(String(Math.abs(x))));
    if (f?.type === 'select') for (const x of figuresOf(f.options.find((o) => o.value === v)?.label ?? '', page.lang)) out.add(x);
  }
  return out;
}

// Each worked example: the inputs it sets apart from the page's defaults and
// the figures its result computes (stats and table too, which the page shows
// once a reader enters those inputs), less the figures that only repeat its inputs.
function examplesOf(page) {
  const { tool, lang, defaults } = page;
  return (tool.examples || []).map((ex) => {
    const raw = { ...defaults };
    for (const [k, v] of Object.entries(ex.input)) raw[k] = tool.inputs.find((f) => f.name === k)?.type === 'place' ? resolvePlace(v) : v;
    const changed = Object.keys(ex.input).filter((k) => JSON.stringify(raw[k]) !== JSON.stringify(defaults[k]) && !samePlace(raw[k], defaults[k]));
    const res = resultTexts(page, raw);
    const echo = inputFigures(page, raw, Object.keys(ex.input));
    return { id: ex.id, raw, changed, ok: res.ok, figures: new Set(res.texts.flatMap((t) => figuresOf(t, lang)).filter((x) => !echo.has(x))) };
  });
}

// Words that say an input is zero, empty or off, by language.
const NONE = {
  en: /\b(no|not|without|none|zero|nothing)\b/i,
  de: /\b(ohne|kein\w*|null|nichts)\b/i,
  es: /\b(sin|ningun\w*|ninguna|cero|nada|no)\b/i,
  fr: /\b(sans|aucun\w*|zéro|rien|pas)\b/i,
  it: /\b(senza|nessun\w*|zero|niente|non)\b/i,
  pl: /(?<!\p{L})(bez|zero|żadn\w*|brak\w*|nie)(?!\p{L})/iu,
  pt: /\b(sem|nenhum\w*|zero|nada|não)\b/i,
  id: /\b(tanpa|nol|tidak|bukan)\b/i,
  ja: /(なし|無し|ない|ゼロ|せず|しない|含めない)/,
  ko: /(없이|없는|없음|않|제외|0)/,
};
const words = (s) => String(s).toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) || [];
const stem = (w) => w.slice(0, Math.max(4, w.length - 2));
const SIGN_WORDS = {
  '-': ['minus', 'menos', 'moins', 'meno', 'kurang', 'マイナス', '引く', '빼기'],
  '+': ['plus', 'más', 'mais', 'più', 'tambah', 'ditambah', '足す', '더하기'],
};
function labelStated(label, defaultLabel, text, lang) {
  const t = text.toLowerCase();
  if (CJK.has(lang)) {
    // Pairs of characters of the label's words, not all kana (足す, 増減, 빼기),
    // that the default option's label does not have.
    const pairs = (x) => String(x ?? '').split(/[^\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}ー]+/u)
      .flatMap((w) => [...w].slice(0, -1).map((c, k) => c + w[k + 1])).filter((pp) => !/^\p{Script=Hiragana}+$/u.test(pp));
    const other = new Set(pairs(defaultLabel));
    const own = pairs(label);
    const want = own.filter((pp) => !other.has(pp));
    return !(want.length ? want : own).length || (want.length ? want : own).some((pp) => text.includes(pp));
  }
  const own = words(label), other = new Set(words(defaultLabel ?? ''));
  const distinct = own.filter((w) => !other.has(w));
  const want = distinct.length ? distinct : own;
  // A unit symbol in brackets (Kelvin (K), Stone (st)) counts when the answer
  // writes it; a minus or plus sign when it writes the word (minus, menos, plus).
  const symbols = [...String(label).matchAll(/\(([^()]{1,4})\)/g)].flatMap((m) => SIGN_WORDS[m[1]] || [m[1]]);
  // A shortened word counts too (kilo for Kilogramos, Mann for Männlich).
  const plain = (x) => x.normalize('NFD').replace(/\p{M}/gu, '');
  const said = words(text).filter((w) => w.length >= 4).map(plain);
  return !want.length || want.some((w) => t.includes(stem(w)) || said.some((x) => plain(w).startsWith(x)))
    || symbols.some((x) => new RegExp(`(?<![\\p{L}])${x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}])`, 'u').test(text));
}
// Zone cities that place-names.js does not list.
const ZONE_CITY = { Seoul: { ko: '서울', ja: 'ソウル' } };
const placeNames = (p) => {
  if (!p || typeof p !== 'object') return [String(p)];
  return [p.iata, p.name, p.municipality, ...Object.values(PLACE_L10N[p.name] || {}), ...Object.values(PLACE_L10N[p.municipality] || {})].filter(Boolean);
};

// Small whole numbers a sentence writes as words (twelve joists, zwölf Balken).
const NUMBER_WORDS = {
  en: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'],
  de: ['null', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf'],
  es: ['cero', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce'],
  fr: ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze'],
  it: ['zero', 'un', 'due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'otto', 'nove', 'dieci', 'undici', 'dodici'],
  pl: ['zero', 'jed', 'dw', 'trz', 'czter', 'pię', 'sześ', 'siedem', 'osiem', 'dziewię', 'dziesię', 'jedenaś', 'dwunast'],
  pt: ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze'],
  id: ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas', 'dua belas'],
  ja: [], ko: [],
};
const saysNumber = (text, lang, n) => Number.isInteger(n) && n >= 1 && n <= 12 && (NUMBER_WORDS[lang] || []).length > 0
  && new RegExp(`(?<!\\p{L})${NUMBER_WORDS[lang][n]}`, 'iu').test(text);

// A currency named in the answer: its code, its sign or its name.
const CURRENCY_WORDS = {
  USD: ['$', 'dollar', 'dólar', 'dolar', 'ドル', '달러'], EUR: ['€', 'euro', 'ユーロ', '유로'], GBP: ['£', 'pound', 'Pfund', 'libra', 'livre', 'sterlin', 'funt', 'ポンド', '파운드'],
  JPY: ['¥', '円', 'yen', 'jen', 'ien', '엔'], KRW: ['₩', '원', 'won'], PLN: ['zł', 'złot'], BRL: ['R$', 'real', 'reais'], IDR: ['Rp', 'rupiah'], INR: ['₹', 'rupee', 'rupia', 'roupie'],
};
const currencyStated = (code, text) => [code, ...(CURRENCY_WORDS[code] || [])].some((w) => text.toLowerCase().includes(w.toLowerCase()));

// Words that name an option whose label lists places (US 7 for USA und Kanada).
const OPTION_WORDS = {
  'ring-size-converter': { us: ['US', 'EE. UU.', 'amerykańsk', 'american', 'améric'] },
  // Going to bed at 23:00 states the bedtime mode.
  'sleep-cycle-calculator': { sleepAt: ['bed', 'Bett', 'acuest', 'spać', 'deita', 'coucher', '잠자리'] },
  // An official consumer price index is named by its statistics office.
  'inflation-calculator': { deVpi: ['Destatis'], esIpc: ['INE'], plCpi: ['GUS'], frIpc: ['Insee'], brCpi: ['IPC do Brasil'], idCpi: ['IHK Indonesia'] },
};
const escapeRe = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// The length units a select option's label names, as symbols.
const UNIT_WORDS = { ft: 'ft', feet: 'ft', foot: 'ft', in: 'in', inch: 'in', inches: 'in', m: 'm', metre: 'm', metres: 'm', meter: 'm', meters: 'm', cm: 'cm', mm: 'mm' };
const unitsOf = (label) => [...new Set(String(label ?? '').toLowerCase().split(/[^a-z]+/).map((w) => UNIT_WORDS[w]).filter(Boolean))];
// A month and year (January 2027) names every day of that month.
const monthOf = (iso, lang) => new Intl.DateTimeFormat(lang, { month: 'long', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));
const namesMonth = (iso, lang, text) => {
  const m = monthOf(iso, lang).toLowerCase();
  return text.toLowerCase().includes(/^\p{L}/u.test(m) && m.length > 5 ? m.slice(0, 5) : m);
};

// Is input `name` = v stated in the answer text (in the page's language)?
function stated(page, name, v, text) {
  const { tool, lang, defaults } = page;
  const f = tool.inputs.find((x) => x.name === name);
  const figs = new Set(figuresOf(text, lang));
  if (!f) return true;
  if (f.picker === 'currency') return currencyStated(v, text);
  if (f.type === 'number' || f.type === 'integer') {
    if (Number(v) === 0) return NONE[lang].test(text) || figs.has('0');
    return figs.has(norm(String(Math.abs(Number(v))))) || saysNumber(text, lang, Math.abs(Number(v)));
  }
  if (f.type === 'select') {
    const label = f.options.find((o) => o.value === v)?.label ?? String(v);
    const dl = f.options.find((o) => o.value === defaults[name])?.label;
    // A unit option is also stated by its symbol (6 x 4 m for Metres), or by
    // the symbols of the units its label names after a number (10 x 8 ft and
    // 12 x 12 in for Room in ft, tile in inches).
    const symbol = (/^[a-z]{1,3}2?$/.test(String(v)) && new RegExp(`(?<![\\p{L}])${v}(?![\\p{L}])`, 'u').test(text))
      || ((units) => units.length > 0 && units.every((u) => new RegExp(`\\d\\s?${u}(?![\\p{L}²³])`, 'u').test(text)))(unitsOf(label).filter((u) => !unitsOf(dl).includes(u)));
    const named = (OPTION_WORDS[page.base.slug]?.[v] || []).some((w) => new RegExp(`(?<!\\p{L})${escapeRe(w)}`, 'iu').test(text));
    return labelStated(label, dl, text, lang) || symbol || named || figuresOf(label, lang).some((n) => !FREE.has(n) && figs.has(n));
  }
  if (f.type === 'boolean') return v ? labelStated(f.label, '', text, lang) : NONE[lang].test(text);
  if (f.type === 'date') {
    const [y, mo, d] = String(v).split('-').map(Number);
    const last = new Date(Date.UTC(y, mo, 0)).getUTCDate();
    return figs.has(String(y)) && (figs.has(String(d)) || ((d === 1 || d === last) && namesMonth(v, lang, text)));
  }
  if (f.type === 'datetime-local') { const [y, , d, h] = String(v).split(/[-T:]/).map(Number); return figs.has(String(y)) && figs.has(String(d)) && figs.has(String(h)); }
  if (f.type === 'time') return String(v).split(':').map((x) => norm(x)).every((x) => figs.has(x));
  // A place name may be inflected (w Lizbonie for Lizbona).
  if (f.type === 'place') return placeNames(v).some((n) => text.includes(n) || (n.length >= 5 && text.includes(n.slice(0, -1))));
  if (f.type === 'zone') { const city = String(v).split('/').pop().replace(/_/g, ' '); return [city, ...Object.values(PLACE_L10N[city] || ZONE_CITY[city] || {})].some((n) => text.includes(n)); }
  if (f.type === 'list') return (Array.isArray(v) ? v : []).flatMap((row) => (row && typeof row === 'object' ? Object.values(row) : [row])).filter((x) => typeof x === 'number').every((x) => figs.has(norm(String(Math.abs(x)))) || saysNumber(text, lang, Math.abs(x)));
  if (f.type === 'text') return text.includes(String(v)) || (/^\d+(\.\d+)?$/.test(String(v)) && figs.has(norm(String(v))));
  return true;
}

// Answers that state a full calculation whose figures are not on the page:
// [language, list of languages or '*' for every list of the tool (English too), slug, answer index,
// input overrides (one set per calculation)]. The test runs the engine with the
// page's defaults plus each set, checks that the answer states those inputs,
// and accepts the figures of the result. A set with $error is one the answer
// says the tool refuses: the run must fail with that error.
const STATED = [
  // Unit conversions the answers spell out (37 °C is 98,6 °F), in every language of the list.
  ['*', 'celsius-to-fahrenheit', 2, [{ value: 37, from: 'c' }, { value: 38, from: 'c' }]],
  ['*', 'celsius-to-fahrenheit', 3, [{ value: -40, from: 'c' }, { value: 0, from: 'k' }]],
  ['*', 'kg-to-lbs', 0, [{ value: 23, from: 'kg' }, { value: 70, from: 'kg' }]],
  ['*', 'kg-to-lbs', 1, [{ value: 1, from: 'kg' }]],
  [['de', 'es', 'fr', 'it', 'pl', 'pt'], 'kg-to-lbs', 3, [{ value: 1, from: 'st' }, { value: 11, from: 'st' }, { value: 70, from: 'kg' }]],
  ['*', 'km-to-miles', 1, [{ value: 5, from: 'km' }, { value: 10, from: 'km' }]],
  ['*', 'km-to-miles', 2, [{ value: 1, from: 'mi' }, { value: 26.2, from: 'mi' }]],
  ['*', 'cm-to-inches', 0, [{ value: 55, from: 'cm' }, { value: 1, from: 'cm' }]],
  ['*', 'cm-to-inches', 1, [{ value: 12, from: 'in' }]],
  ['*', 'cm-to-inches', 2, [{ value: 175, from: 'cm' }, { value: 180, from: 'cm' }]],
  // Dates, durations and percentages the answers work out from inputs they give.
  ['*', 'age-calculator', 1, [{ birth: '1990-06-15', at: '2026-12-17' }]],
  ['*', 'age-calculator', 2, [{ birth: '2000-02-29', at: '2027-02-28' }]],
  ['*', 'week-number', 0, [{ date: '2026-12-19' }]],
  ['*', 'date-calculator', 2, [{ start: '2027-01-29', amount: 10, unit: 'business' }]],
  ['*', 'time-calculator', 1, [{ a: '2:45', b: '7:50' }]],
  [['en', 'de', 'es', 'it', 'pl'], 'time-calculator', 2, [{ a: '8', op: 'subtract', b: '1h 15m' }]],
  ['fr', 'time-calculator', 2, [{ a: '8', op: 'subtract', b: '1 h 15 min' }]],
  ['pt', 'time-calculator', 2, [{ a: '8', op: 'subtract', b: '1h 15min' }]],
  ['*', 'percentage-calculator', 1, [{ mode: 'change', a: 80, b: 100 }, { mode: 'change', a: 100, b: 80 }]],
  ['*', 'percentage-calculator', 3, [{ mode: 'add', a: 50, b: 100 }, { mode: 'subtract', a: 50, b: 150 }]],
  // Interest: the same deposit with another compounding, or the page's own example.
  ['*', 'compound-interest-calculator', 1, [{ compounding: 'yearly' }]],
  [['en', 'de', 'es', 'fr', 'it', 'pl', 'pt', 'ja', 'ko'], 'compound-interest-calculator', 2, [{ compounding: 'yearly' }, { compounding: 'daily' }]],
  ['id', 'compound-interest-calculator', 0, [{ monthly: 200000 }]],
  ['id', 'compound-interest-calculator', 2, [{ monthly: 200000, compounding: 'yearly' }, { monthly: 200000, compounding: 'daily' }]],
  // Inflation: the page's example rate on the French page, today's value, deflation.
  ['fr', 'inflation-calculator', 0, [{ ratePct: 3 }]],
  [['en', 'de', 'es', 'pl', 'pt'], 'inflation-calculator', 1, [{ direction: 'today' }]],
  ['*', 'inflation-calculator', 2, [{ ratePct: -2 }]],
  // Past prices by an official index (consolidated branch): the answer names the index and the two years.
  ['de', 'inflation-calculator', 3, [{ mode: 'past', index: 'deVpi', fromYear: 2002, toYear: 2025 }]],
  ['es', 'inflation-calculator', 3, [{ mode: 'past', index: 'esIpc', fromYear: 2002, toYear: 2025 }]],
  ['pl', 'inflation-calculator', 3, [{ mode: 'past', index: 'plCpi', fromYear: 1995, toYear: 2025 }]],
  ['fr', 'inflation-calculator', 3, [{ mode: 'past', index: 'frIpc', fromYear: 2002, toYear: 2025 }]],
  ['pt', 'inflation-calculator', 3, [{ mode: 'past', index: 'brCpi', fromYear: 2005, toYear: 2025 }]],
  ['id', 'inflation-calculator', 3, [{ mode: 'past', index: 'idCpi', fromYear: 2000, toYear: 2025, amount: 1000000 }]],
  // Loans: an extra monthly payment, a 0 % loan, and the page's car loan example
  // where the market's defaults differ.
  [['en', 'de', 'es', 'pl', 'pt', 'fr', 'it'], 'loan-calculator', 1, [{ extraMonthly: 100 }]],
  [['en', 'de', 'es', 'pl', 'pt', 'fr', 'it'], 'loan-calculator', 3, [{ ratePct: 0 }]],
  ['ja', 'loan-calculator', 0, [{ ratePct: 7 }]],
  ['ja', 'loan-calculator', 1, [{ ratePct: 7, extraMonthly: 10000 }]],
  ['ja', 'loan-calculator', 3, [{ ratePct: 0 }]],
  ['ko', 'loan-calculator', 0, [{ amount: 25000000, ratePct: 7 }]],
  ['ko', 'loan-calculator', 1, [{ amount: 25000000, ratePct: 7, extraMonthly: 100000 }]],
  ['ko', 'loan-calculator', 3, [{ amount: 25000000, ratePct: 0 }]],
  ['id', 'loan-calculator', 0, [{ amount: 200000000, ratePct: 7, years: 5 }]],
  ['id', 'loan-calculator', 1, [{ amount: 200000000, ratePct: 7, years: 5, extraMonthly: 1000000 }]],
  ['id', 'loan-calculator', 3, [{ amount: 200000000, ratePct: 0, years: 5 }]],
  // Rents, bills, shared trips and pay: the other amounts the answers state.
  [['en', 'de'], 'rent-increase-calculator', 1, [{ mode: 'amount', newRent: 1260 }]],
  [['en', 'de', 'pt'], 'electricity-cost-calculator', 0, [{ kwh: 250, fixedFee: 0.4 }]],
  [['en', 'de', 'pt'], 'electricity-cost-calculator', 1, [{ kwh: 250, fixedFee: 0.4 }]],
  ['pl', 'electricity-cost-calculator', 0, [{ kwh: 250, fixedFee: 1 }]],
  ['pl', 'electricity-cost-calculator', 1, [{ kwh: 250, fixedFee: 1 }]],
  [['en', 'de', 'es'], 'carpool-cost-calculator', 1, [{ tolls: 9, parking: 6 }]],
  [['en', 'pl', 'pt'], 'overtime-calculator', 2, [{ multiplier: 2 }]],
  [['ja', 'fr'], 'overtime-calculator', 2, [{ multiplier: 1.5 }]],
  ['id', 'overtime-calculator', 0, [{ rate: 20000 }]],
  ['id', 'overtime-calculator', 2, [{ rate: 20000 }, { rate: 20000, multiplier: 2 }]],
  ['*', 'leave-accrual-calculator', 1, [{ carried: 3 }]],
  [['en', 'de', 'pt', 'fr', 'it'], 'simple-interest-calculator', 2, [{ principal: 2500, ratePct: 3.5, years: 1, months: 6 }]],
  ['ja', 'simple-interest-calculator', 2, [{ principal: 250000, ratePct: 3.5, years: 1, months: 6 }]],
  [['en', 'de', 'pt', 'fr', 'it'], 'roi-calculator', 2, [{ returned: 8000, years: 2 }]],
  // Times, paces and speeds.
  ['*', 'work-hours-calculator', 2, [{ end: '17:15' }]],
  ['*', 'sleep-cycle-calculator', 2, [{ cycleMin: 100 }]],
  ['*', 'sleep-cycle-calculator', 1, [{ mode: 'sleepAt', time: '23:00' }]],
  ['*', 'pace-calculator', 3, [{ time: '1:05:00' }]],
  ['*', 'time-calculator', 3, [{ a: '1:30', op: 'subtract', b: '2:00' }]],
  ['fr', 'work-hours-calculator', 1, [{ start: '22:00', end: '06:00' }]],
  // The marathon in miles: entering 26,2188 miles gives the same pace as 42,195 km.
  ['*', 'pace-calculator', 2, [{ distance: 42.195, time: '3:59:59' }, { distance: 26.2188, unit: 'mi', time: '3:59:59' }]],
  [['en', 'de', 'fr'], 'speed-distance-time-calculator', 1, [{ mode: 'speed', unit: 'mi', distance: 300, hours: 4, minutes: 30 }]],
  [['en', 'de', 'fr'], 'speed-distance-time-calculator', 2, [{ mode: 'distance', speed: 120, hours: 2, minutes: 15 }]],
  [['en', 'de', 'pl', 'pt'], 'flight-distance-calculator', 0, [{ origin: 'JFK', destination: 'LHR' }]],
  [['en', 'de', 'pl'], 'flight-distance-calculator', 2, [{ origin: 'JFK', destination: 'LHR' }]],
  // Calendars and dates.
  [['en', 'de'], 'business-days-calculator', 0, [{ start: '2027-01-01', end: '2027-01-31' }, { start: '2027-01-01', end: '2027-01-31', holidays: [{ date: '2027-01-01' }] }]],
  ['id', 'business-days-calculator', 0, [{ start: '2027-01-01', end: '2027-01-31', holidays: [{ date: '2027-01-01' }, { date: '2027-01-05' }] }]],
  ['de', 'retirement-age-calculator', 2, [{ country: 'pl', birth: '1970-09-01' }, { country: 'pl', birth: '1970-09-01', sex: 'male' }]],
  ['pl', 'retirement-age-calculator', 0, [{ country: 'us', birth: '1962-05-10' }, { country: 'us', birth: '1955-05-10' }, { country: 'us', birth: '1959-05-10' }]],
  ['pl', 'retirement-age-calculator', 1, [{ country: 'de', birth: '1962-05-10' }]],
  ['id', 'prayer-times-calculator', 0, [{ place: 'London', date: '2027-03-01', method: 'mwl' }, { place: 'London', date: '2027-03-01', method: 'isna' }]],
  ['en', 'prayer-times-calculator', 3, [{ place: 'Istanbul', date: '2027-03-01' }, { place: 'Istanbul', date: '2027-03-01', asr: 'hanafi' }]],
  // The Indonesian page defaults to Kemenag; the answer names the Muslim World League method, as the page's Istanbul example uses.
  ['id', 'prayer-times-calculator', 3, [{ place: 'Istanbul', date: '2027-03-01', method: 'mwl' }, { place: 'Istanbul', date: '2027-03-01', method: 'mwl', asr: 'hanafi' }]],
  // Sizes, grades and conversions.
  [['en', 'de', 'it'], 'shoe-size-converter', 2, [{ system: 'footCm', size: 24.5 }]],
  ['*', 'ring-size-converter', 0, [{ system: 'us', size: '7' }]],
  ['*', 'ring-size-converter', 1, [{ system: 'diameter', size: '17.3' }]],
  [['en', 'de'], 'german-grade-points-converter', 2, [{ mode: 'abitur', points: 822 }, { mode: 'abitur', points: 823 }]],
  [['en', 'pl'], 'dew-point-calculator', 2, [{ mode: 'rh', unit: 'f', temperature: 85, dew: 70 }]],
  // Building: wallpaper with a repeat, joists and boards on a metric deck.
  ['*', 'wallpaper-calculator', 1, [{ height: 2.7, repeatCm: 64 }]],
  ['fr', 'deck-calculator', 1, [{ joistSpacing: 30 }]],
  ['fr', 'deck-calculator', 3, [{ length: 6, width: 4.2 }]],
  // Floor areas: the page's two rooms in metres and the L shaped flat.
  [['de', 'es', 'pl', 'pt', 'it'], 'square-footage-calculator', 0, [{ areas: [{ label: 'r1', shape: 'rect', a: 4, b: 3 }, { label: 'r2', shape: 'rect', a: 2.5, b: 1.8 }] }]],
  [['de', 'es', 'pl', 'pt', 'it'], 'square-footage-calculator', 1, [{ areas: [{ label: 'r1', shape: 'rect', a: 6, b: 4 }, { label: 'r2', shape: 'rect', a: 3, b: 2.5 }, { label: 'r3', shape: 'cut', a: 1, b: 0.8 }] }]],
  // Paint: the 12 x 12 ft room, another coverage, one coat.
  ['*', 'paint-calculator', 1, [{ unit: 'ft', length: 12, width: 12, height: 8, windows: 2 }]],
  ['*', 'paint-calculator', 2, [{ coverage: 8 }]],
  ['*', 'paint-calculator', 3, [{ coats: 1 }]],
  // Time zones: New York to Tokyo (Seoul on the Korean page) on the dates the answers give.
  [['en', 'de', 'ja'], 'time-zone-converter', 0, [{ datetime: '2027-01-15T09:00', from: 'America/New_York', to: 'Asia/Tokyo' }]],
  ['ko', 'time-zone-converter', 0, [{ datetime: '2027-01-15T09:00', from: 'America/New_York', to: 'Asia/Seoul' }]],
  [['en', 'de', 'ja'], 'time-zone-converter', 1, [{ datetime: '2027-11-07T01:30', from: 'America/New_York', to: 'Asia/Tokyo' }, { datetime: '2027-11-07T01:30', from: 'America/New_York', to: 'Asia/Tokyo', fold: 'later' }]],
  ['ko', 'time-zone-converter', 1, [{ datetime: '2027-11-07T01:30', from: 'America/New_York', to: 'Asia/Seoul' }, { datetime: '2027-11-07T01:30', from: 'America/New_York', to: 'Asia/Seoul', fold: 'later' }]],
  ['*', 'time-zone-converter', 2, [{ datetime: '2027-03-14T02:30', from: 'America/New_York', $error: 'nonexistent_local_time' }]],
  // Sunrise and sunset for the places and dates the answers name.
  ['*', 'sunrise-sunset-calculator', 0, [{ place: 'London', date: '2027-06-21' }]],
  ['*', 'sunrise-sunset-calculator', 1, [{ place: 'London', date: '2026-12-21' }]],
  ['*', 'sunrise-sunset-calculator', 2, [{ place: 'Lisbon', date: '2026-12-21' }]],
  // Deposits: a nominal rate compounded daily, and the broken 25.000 deposit.
  ['*', 'cd-calculator', 1, [{ rateType: 'apr' }]],
  [['en', 'es', 'pl'], 'cd-calculator', 3, [{ deposit: 25000, rateType: 'apr', ratePct: 4, compounding: 'monthly', earlyMonths: 2, penaltyMonths: 6 }]],
  ['ja', 'cd-calculator', 3, [{ deposit: 2500000, rateType: 'apr', ratePct: 4, compounding: 'monthly', earlyMonths: 2, penaltyMonths: 6 }]],
  ['id', 'cd-calculator', 3, [{ deposit: 25000000, rateType: 'apr', ratePct: 4, compounding: 'monthly', earlyMonths: 2, penaltyMonths: 6 }]],
  // Pay: 48 paid weeks instead of 52, and the Polish page's 35 zł example.
  [['en', 'de', 'es', 'pt', 'ja', 'fr'], 'salary-converter', 2, [{ paidWeeks: 48 }]],
  ['pl', 'salary-converter', 1, [{ amount: 35 }]],
  ['pl', 'salary-converter', 2, [{ amount: 35, paidWeeks: 48 }]],
  // Grade averages with equal credits.
  ['ja', 'gpa-calculator', 3, [{ items: [{ grade: 3.7, weight: 5 }, { grade: 3.3, weight: 5 }, { grade: 4, weight: 5 }] }]],
  // Mortgages: the other repayment schedule on the same loan.
  [['en', 'de', 'es', 'pl', 'ja', 'id', 'fr', 'it'], 'mortgage-calculator', 1, [{ schedule: 'decreasing' }]],
  ['pt', 'mortgage-calculator', 1, [{ schedule: 'annuity' }]],
  ['pt', 'mortgage-calculator', 2, [{ schedule: 'annuity' }]],
  // Tax taken out of the page's 1.100 yen example.
  [['en', 'de', 'es', 'pl', 'pt', 'id'], 'sales-tax-vat-calculator', 1, [{ mode: 'remove', amount: 1100, ratePct: 10 }]],
  // Savings plans on the German page: a 1 % TER, a yearly step-up without costs, end-of-month investing.
  ['de', 'sip-calculator', 1, [{ costPct: 1 }]],
  ['de', 'sip-calculator', 2, [{ stepUpPct: 2, costPct: 0 }]],
  ['de', 'sip-calculator', 3, [{ timing: 'end' }]],
  [['de', 'fr'], 'grams-to-ounces', 1, [{ value: 1, from: 'oz' }, { value: 4, from: 'oz' }]],
  [['de', 'es', 'fr', 'it', 'pl'], 'grams-to-ounces', 2, [{ value: 1, from: 'kg' }]],
];

// Figures that are neither on the page nor in a stated calculation:
// [language or '*', slug, answer index, figure, reason].
const EXCEPT = [
  ['*', 'celsius-to-fahrenheit', 2, '1.8', '9/5 written as a decimal: the size of one degree Celsius in degrees Fahrenheit'],
  [['es', 'it', 'pl'], 'grams-to-ounces', 0, '28.3495', 'the exact 28,349523125 g of the answer to four decimals, the factor it tells the reader to use'],
  [['es', 'it', 'pl'], 'grams-to-ounces', 1, '28.3495', 'the exact 28,349523125 g of the answer to four decimals, the divisor it tells the reader to use'],
  [['de', 'fr'], 'square-feet-to-square-meters', 0, '10.764', '1 / 0,09290304, the exact definition the answer states, to three decimals'],
  // The page converts mpg but shows no L/100 km figure, so the answer's own conversion is checked here.
  [['de', 'pt'], 'fuel-range-calculator', 1, '235.21', 'litres per 100 km times US mpg (100 x 3,785411784 / 1,609344), the constant the answer divides by'],
  [['de', 'pt'], 'fuel-range-calculator', 1, '30', 'the US mpg the answer converts with that constant'],
  [['de', 'pt'], 'fuel-range-calculator', 1, '7.84', '235,21 / 30, the conversion the answer works out'],
  [['de', 'es', 'pl', 'pt'], 'baggage-size-calculator', 1, '62', 'the same 158 cm limit in inches (158 / 2,54 = 62,2), as the English answer gives it'],
  [['de', 'fr'], 'speed-distance-time-calculator', 1, '4.5', '4 h 30 min in hours, the hours plus minutes divided by 60 that the answer describes'],
  [['de', 'fr'], 'speed-distance-time-calculator', 2, '2.25', '2 h 15 min in hours, the time the answer multiplies by'],
  [['de', 'fr'], 'speed-distance-time-calculator', 2, '167.77', 'the 270 km of the answer in miles (270 / 1,609344)'],
  ['id', 'prayer-times-calculator', 2, '29', 'the rows of the Ramadan table, 8 February to 8 March 2027, the day before the Idulfitri date it prints'],
];

// Figures that the stated-inputs check reads as a worked example's result but
// that the answer gets otherwise: [language or '*', slug, answer index, figure, reason].
const SI_EXCEPT = [
  ['en', 'board-foot-calculator', 3, '40', 'a quantity the answer posits (oak boards of 40 board feet); its 48 is that plus the stated 20%'],
  ['en', 'chinese-zodiac-calculator', 1, '2025', 'the zodiac year before 2026 that the answer names, not an example figure'],
  ['en', 'closing-cost-calculator', 2, '11065.07', 'the answer names the page\'s worked example (300,000 home, 5% down, 3,000 credit), whose inputs the page prints'],
  ['en', 'closing-cost-calculator', 2, '23065.07', 'the cash to close of that worked example, which the answer builds from its stated parts'],
  ['en', 'net-worth-calculator', 2, '29500', 'the renter\'s total debts, which the answer states'],
  ['en', 'net-worth-calculator', 2, '31000', 'the renter\'s total assets, which the answer states'],
  ['en', 'net-worth-calculator', 2, '95.2', '29,500 / 31,000 from the totals the answer states'],
];

const appliesTo = (entry, lang, slug, i) => (entry[0] === '*' || entry[0] === lang || (Array.isArray(entry[0]) && entry[0].includes(lang))) && entry[1] === slug && entry[2] === i;

// The faq-l10n.js lists (faq-tools-l10n.js lists, merged into FAQ_L10N, have
// their own test) and the hand-written English lists of faq.js.
const L10N_LISTS = Object.entries(FAQ_L10N).flatMap(([lang, bySlug]) => Object.entries(bySlug)
  .filter(([slug, list]) => TOOL_FAQ_L10N[lang]?.[slug] !== list).map(([slug, list]) => ({ lang, slug, list })));
const EN_LISTS = Object.entries(ENGINE_FAQ).filter(([slug, list]) => TOOL_FAQ[slug] !== list).map(([slug, list]) => ({ lang: 'en', slug, list }));

const pages = new Map();
function pageInfo(lang, slug) {
  const key = `${lang} ${slug}`;
  if (!pages.has(key)) {
    const page = pageOf(engineToolBySlug(slug), lang);
    pages.set(key, { page, own: ownFigures(page), printed: printedFigures(page), printedInputs: printedFigures(page, ['inputText']), examples: examplesOf(page) });
  }
  return pages.get(key);
}

// The figures the stated calculations of one answer give: each set of inputs
// is run on the page's defaults and must be stated in the answer.
const statedProblems = [];
const usedStated = new Set();
function statedFigures(lang, slug, i, text) {
  const out = new Map();
  const { page } = pageInfo(lang, slug);
  STATED.forEach((entry, n) => {
    if (!appliesTo(entry, lang, slug, i)) return;
    for (const { $error, ...over } of entry[3]) {
      const raw = { ...page.defaults };
      for (const [k, v] of Object.entries(over)) raw[k] = page.tool.inputs.find((f) => f.name === k)?.type === 'place' ? resolvePlace(v) : v;
      const res = resultTexts(page, raw);
      // $error: the answer says the tool refuses these inputs, with that error.
      if (res.ok === Boolean($error) || (!res.ok && res.errorCode !== $error)) { statedProblems.push(`${lang} ${slug} #${i}: stated calculation ${JSON.stringify(over)} ${res.ok ? 'runs' : `fails: ${res.errorCode}`}`); continue; }
      for (const [k, v] of Object.entries(over)) if (!stated(page, k, raw[k], text)) statedProblems.push(`${lang} ${slug} #${i}: stated calculation does not state ${k} = ${JSON.stringify(v)}`);
      for (const x of [...res.texts.flatMap((t) => figuresOf(t, lang)), ...inputFigures(page, raw, Object.keys(over))]) out.set(x, n);
    }
  });
  return out;
}
const calcOf = new Map();
for (const { lang, slug, list } of [...EN_LISTS, ...L10N_LISTS]) list.forEach(({ q, a }, i) => calcOf.set(`${lang} ${slug} ${i}`, statedFigures(lang, slug, i, `${q} ${a}`)));

const answerProblems = [];
const usedExcept = new Set();
const usedSiExcept = new Set();
for (const { lang, slug, list } of L10N_LISTS) {
  const { own, printed } = pageInfo(lang, slug);
  list.forEach(({ q, a }, i) => {
    const text = `${q} ${a}`;
    const calc = calcOf.get(`${lang} ${slug} ${i}`);
    const extra = [...new Set(figuresOf(text, lang))].filter((x) => !FREE.has(x) && !own.has(x) && !printed.has(x));
    const left = [];
    for (const x of extra) {
      if (calc.has(x)) { usedStated.add(calc.get(x)); continue; }
      const ex = EXCEPT.findIndex((e) => appliesTo(e, lang, slug, i) && e[3] === x);
      if (ex > -1) { usedExcept.add(ex); continue; }
      left.push(x);
    }
    if (left.length) answerProblems.push(`${lang} ${slug} #${i}: not on the page: ${left.join(', ')}`);
  });
}

test('faq-l10n.js: every figure is on the localized page or in a stated calculation', (t) => {
  const answers = L10N_LISTS.reduce((n, l) => n + l.list.length, 0);
  t.diagnostic(`${L10N_LISTS.length} lists, ${answers} answers, ${answerProblems.length} flagged`);
  assert.equal(answerProblems.length, 0, '\n' + answerProblems.join('\n'));
});

test('every stated calculation runs and its inputs are stated in the answer', () => {
  assert.equal(statedProblems.length, 0, '\n' + statedProblems.join('\n'));
});


// An answer that quotes what only a worked example shows states that example's
// inputs where they differ from the page's defaults.
function statedInputsProblems({ lang, slug, list }) {
  const { page, own, printedInputs, examples } = pageInfo(lang, slug);
  const out = [];
  list.forEach(({ q, a }, i) => {
    const text = `${q} ${a}`;
    for (const x of new Set(figuresOf(text, lang))) {
      // A figure the page prints as an example's input is no result.
      if (FREE.has(x) || own.has(x) || printedInputs.has(x)) continue;
      const calc = calcOf.get(`${lang} ${slug} ${i}`);
      if (calc.has(x)) { usedStated.add(calc.get(x)); continue; }
      const ex = SI_EXCEPT.findIndex((e) => appliesTo(e, lang, slug, i) && e[3] === x);
      if (ex > -1) { usedSiExcept.add(ex); continue; }
      const from = examples.filter((e) => e.ok && e.figures.has(x));
      if (!from.length) continue;
      // What a reader sees who enters only the inputs the answer states.
      const seen = from.map((e) => {
        const given = e.changed.filter((k) => stated(page, k, e.raw[k], text));
        const raw = { ...page.defaults, ...Object.fromEntries(given.map((k) => [k, e.raw[k]])) };
        const figs = new Set([...resultTexts(page, raw).texts.flatMap((t) => figuresOf(t, lang)), ...inputFigures(page, raw, given)]);
        return { id: e.id, ok: figs.has(x), miss: e.changed.filter((k) => !given.includes(k)) };
      });
      if (seen.some((m) => m.ok)) continue;
      out.push(`${lang} ${slug} #${i}: quotes ${x} from example ${seen.map((m) => `[${m.id}] without ${m.miss.join(', ')}`).join(' or ')}`);
    }
  });
  return out;
}

const siProblems = [...EN_LISTS, ...L10N_LISTS].flatMap(statedInputsProblems);

test('faq.js and faq-l10n.js: an answer that quotes a worked example states its inputs', (t) => {
  t.diagnostic(`${EN_LISTS.length} English and ${L10N_LISTS.length} localized lists, ${siProblems.length} flagged`);
  assert.equal(siProblems.length, 0, '\n' + siProblems.join('\n'));
});

test('the stated calculations and the exceptions are all still needed', () => {
  const idle = [
    ...STATED.map((e, n) => (usedStated.has(n) ? null : `STATED ${JSON.stringify(e.slice(0, 3))} adds no figure`)),
    ...EXCEPT.map((e, n) => (usedExcept.has(n) ? null : `EXCEPT ${JSON.stringify(e.slice(0, 4))} is not needed`)),
    ...SI_EXCEPT.map((e, n) => (usedSiExcept.has(n) ? null : `SI_EXCEPT ${JSON.stringify(e.slice(0, 4))} is not needed`)),
  ].filter(Boolean);
  assert.equal(idle.length, 0, '\n' + idle.join('\n'));
});

// A dot between digits in a page that writes a decimal comma: a thousands group
// of three digits (1.234 in de, es, it, pt, id) or a date (15.03.2027) only.
const DOT_GROUPS = new Set(['de', 'es', 'it', 'pt', 'id']);
function numberFormatProblem(text, lang) {
  if (lang === 'en' || CJK.has(lang)) return null;
  for (const m of text.matchAll(/\d+(?:\.\d+)+/g)) {
    const parts = m[0].split('.');
    const date = /^\d{1,2}\.\d{1,2}(?:\.\d{2,4})?$/.test(m[0]) && (lang === 'de' || lang === 'pl');
    if (date) continue;
    if (DOT_GROUPS.has(lang) && parts.slice(1).every((p) => p.length === 3)) continue;
    return m[0];
  }
  return null;
}

test('faq-l10n.js: house style, English count, the page\'s number format', () => {
  const bad = [];
  for (const { lang, slug, list } of L10N_LISTS) {
    assert.ok(engineToolBySlug(slug), `unknown tool ${slug}`);
    assert.equal(list.length, ENGINE_FAQ[slug].length, `${lang} ${slug}: English count`);
    assert.deepEqual(faqProblems(list), [], `${lang} ${slug}`);
    list.forEach(({ q, a }, i) => {
      const id = `${lang} ${slug} #${i}`;
      if (DASHES.test(q + a)) bad.push(`${id}: dash`);
      if (/LIVDAR/.test(q + a)) bad.push(`${id}: brand name`);
      if (q === ENGINE_FAQ[slug][i].q || a === ENGINE_FAQ[slug][i].a) bad.push(`${id}: English text`);
      if (CJK.has(lang)) { if (a.length < 40 || a.length > 320) bad.push(`${id}: ${a.length} characters`); }
      else { const n = a.split(/\s+/).filter(Boolean).length; if (n < 15 || n > 90) bad.push(`${id}: ${n} words`); }
      const dot = numberFormatProblem(q + ' ' + a, lang);
      if (dot) bad.push(`${id}: number not in the page's format: ${dot}`);
    });
  }
  assert.equal(bad.length, 0, '\n' + bad.join('\n'));
});

// Words that belong to another market: a cent on a yen or won page, the German
// term for a mortgage's repayment rate in another language.
const FOREIGN = [
  [['ja'], /(?<!パー)セント/u, 'a cent on a yen page'],
  [['ko'], /(?<!퍼)센트/u, 'a cent on a won page'],
  [['es', 'pl', 'pt', 'ja', 'id', 'fr', 'it', 'ko'], /Tilgung/iu, 'the German loan term'],
];

test('faq-l10n.js: no word left over from another market', () => {
  const bad = [];
  for (const { lang, slug, list } of L10N_LISTS) {
    list.forEach(({ q, a }, i) => {
      for (const [langs, re, why] of FOREIGN) if (langs.includes(lang) && re.test(`${q} ${a}`)) bad.push(`${lang} ${slug} #${i}: ${why}`);
    });
  }
  assert.equal(bad.length, 0, '\n' + bad.join('\n'));
});
