// Worked examples for engine tool pages, computed by the same runTool() as
// the tool, so the page can never print a number the calculator would not.
// Dynamic defaults are pinned to the review date and UTC, so the examples are
// the same on every build.

import { runTool, resolveDefaults } from './run.js';
import { searchPlaces, placeLabel } from './places.js';
import { formatValue, pick, nullHeadline } from './format.js';
import { ENGINE_TOOLKIT_REVIEWED } from './tools.js';
import { UI } from './i18n/ui.js';

function resolvePlace(places, v) {
  if (typeof v !== 'string') return v;
  return places.get(v.toUpperCase()) || searchPlaces(places, v, { limit: 1, kinds: ['city'] })[0] || null;
}

function describe(field, v, ui, lang) {
  if (field.type === 'place') return v ? placeLabel(v) : '';
  if (field.type === 'select') return field.options.find((o) => o.value === v)?.label ?? String(v);
  if (field.type === 'boolean') return v ? (ui ? ui.yes : 'yes') : (ui ? ui.no : 'no');
  if (field.type === 'list') return `${v.length} ${v.length === 1 ? (ui ? ui.row : 'row') : (ui ? ui.rows : 'rows')}`;
  // A date in the page's language (not 2027-02-01); a year without separator (2027).
  if (field.type === 'date' && /^\d{4}-\d{2}-\d{2}$/.test(String(v))) return formatValue('isoDate', v, lang ? { locale: lang } : {});
  const year = typeof v === 'number' && Number.isInteger(v) && Math.abs(v) < 10000 && /year/i.test(field.name);
  const n = typeof v === 'number' && lang ? new Intl.NumberFormat(lang, { maximumFractionDigits: 6, useGrouping: year ? false : 'auto' }).format(v) : v;
  // A percent suffix is spaced as the language writes % (7% in English, 7 % in German).
  // Japanese and Korean write a word unit straight after the number (5年, 5년, 100/月).
  const cjk = (lang === 'ja' || lang === 'ko') && /^[\u3000-\u9fff\uac00-\ud7af\uff00-\uffef/]/.test(field.suffix || '');
  const gap = field.suffix && field.suffix.startsWith('%') ? pctGap(lang) : cjk ? '' : ' ';
  return `${n}${field.suffix ? gap + field.suffix : ''}`;
}

const pctGaps = new Map();
function pctGap(lang) {
  if (!lang) return '';
  if (!pctGaps.has(lang)) {
    const parts = new Intl.NumberFormat(lang, { style: 'percent' }).formatToParts(0.5);
    const i = parts.findIndex((x) => x.type === 'percentSign');
    pctGaps.set(lang, i > 0 && parts[i - 1].type === 'literal' ? parts[i - 1].value : '');
  }
  return pctGaps.get(lang);
}

// `tool` may be a localized tool (i18n/index.js localizeTool); its `lang` then
// sets the words and the number format of the example text.
// The colon between a label and its value: French puts a narrow no-break
// space before it, Japanese uses the full-width colon without a space.
export const labelColon = (lang) => (lang === 'fr' ? '\u202f: ' : lang === 'ja' ? '：' : ': ');
// Between the items of a list in running text: French puts a narrow no-break
// space before the semicolon, Japanese uses the ideographic comma.
export const listJoin = (lang) => (lang === 'fr' ? '\u202f; ' : lang === 'ja' ? '、' : '; ');

export function exampleResults(tool, places) {
  const lang = tool.lang && tool.lang !== 'en' ? tool.lang : undefined;
  const ui = lang ? UI[lang] : null;
  const base = resolveDefaults(tool, { today: ENGINE_TOOLKIT_REVIEWED, localZone: 'UTC' });
  return (tool.examples || []).map((ex) => {
    const raw = { ...base };
    for (const [k, v] of Object.entries(ex.input)) {
      const field = tool.inputs.find((f) => f.name === k);
      raw[k] = field?.type === 'place' ? resolvePlace(places, v) : v;
    }
    const r = runTool(tool, raw, { places });
    const inputText = Object.keys(ex.input).map((k) => {
      const field = tool.inputs.find((f) => f.name === k);
      return field ? `${field.label}${labelColon(lang)}${describe(field, raw[k], ui, lang)}` : '';
    }).filter(Boolean).join(listJoin(lang));
    let resultText = '';
    if (r.ok) {
      const o = tool.output;
      const opts = { currency: r.input.currency || 'EUR', locale: lang };
      // 'term' values are keys the tool names in its own words, as on the tool.
      const fv = (format, v) => formatValue(format, format === 'term' ? (tool.terms?.[v] ?? v) : v, opts);
      if (o.headline) {
        // A headline the engine leaves empty (a P/E on a loss) reads as such, not as a blank.
        const hv = pick(r.values, o.headline.path);
        resultText = `${o.headline.label}${labelColon(lang)}${hv == null && o.headline.format !== 'isoDateOrNone' ? nullHeadline(o.headline, r.values, fv, ui ? ui.notMeaningful : 'Not meaningful') : fv(o.headline.format, hv)}`;
      }
      else if (o.table) resultText = (pick(r.values, o.table.path) || []).slice(0, 3).map((row) => o.table.columns.map((c) => (c.format ? fv(c.format, row[c.path]) : row[c.path])).join(' ')).join(listJoin(lang));
    }
    return { id: ex.id, title: ex.title, ok: r.ok, inputText, resultText, errorCode: r.ok ? null : r.errorCode };
  });
}
