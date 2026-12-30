// Worked examples for engine tool pages, computed by the same runTool() as
// the tool, so the page can never print a number the calculator would not.
// Dynamic defaults are pinned to the review date and UTC, so the examples are
// the same on every build.

import { runTool, resolveDefaults, outputFor } from './run.js';
import { searchPlaces, placeLabel } from './places.js';
import { PLACE_L10N } from './i18n/place-names.js';
import { formatValue, pick, nullHeadline } from './format.js';
import { ENGINE_TOOLKIT_REVIEWED } from './tools.js';
import { UI } from './i18n/ui.js';
import { isShown } from './form-state.js';

function resolvePlace(places, v) {
  if (typeof v !== 'string') return v;
  return places.get(v.toUpperCase()) || searchPlaces(places, v, { limit: 1, kinds: ['city'] })[0] || null;
}

function describe(field, v, ui, lang) {
  if (field.type === 'place') return v ? (lang ? localPlaceLabel(v, lang) : placeLabel(v)) : '';
  // A time zone as the picker shows it (America/New York).
  if (field.type === 'zone') return String(v).replace(/_/g, ' ');
  if (field.type === 'select') return field.options.find((o) => o.value === v)?.label ?? String(v);
  if (field.type === 'boolean') return v ? (ui ? ui.yes : 'yes') : (ui ? ui.no : 'no');
  if (field.type === 'list') {
    const word = v.length === 1 ? (ui ? ui.row : 'row') : (ui ? ui.rows : 'rows');
    const tight = (lang === 'ja' || lang === 'ko') && /^[\u3000-\u9fff\uac00-\ud7af]/.test(word);
    return `${v.length}${tight ? '' : ' '}${word}`;
  }
  // A date in the page's language (not 2027-02-01); a year without separator (2027).
  if (field.type === 'date' && /^\d{4}-\d{2}-\d{2}$/.test(String(v))) return formatValue('isoDate', v, lang ? { locale: lang } : {});
  // A date and time in the page's language too (15 Mar 2027, 09:00; 15.03.2027, 09:00).
  if (field.type === 'datetime-local' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(String(v))) {
    const [day, time] = String(v).split('T');
    if (!lang) return `${formatValue('isoDate', day)}, ${time}`;
    const [y, mo, d, h, mi] = String(v).split(/[-T:]/).map(Number);
    return new Intl.DateTimeFormat(lang === 'pt' ? 'pt-BR' : lang || 'en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'UTC' }).format(Date.UTC(y, mo - 1, d, h, mi));
  }
  const year = typeof v === 'number' && Number.isInteger(v) && Math.abs(v) < 10000 && /year/i.test(field.name);
  const n = typeof v === 'number' && lang ? new Intl.NumberFormat(lang, { maximumFractionDigits: 6, useGrouping: year ? false : 'auto' }).format(v) : v;
  // A percent suffix is spaced as the language writes % (7% in English, 7 % in German).
  // Japanese and Korean write a word unit straight after the number (5年, 5년, 100/月).
  // A suffix that names the currency chosen ("{currency}/kWh", mode-labels.js) belongs to the form, not the example text.
  const suffix = field.suffix && !field.suffix.includes('{currency}') ? field.suffix : '';
  const cjk = (lang === 'ja' || lang === 'ko') && /^[\u3000-\u9fff\uac00-\ud7af\uff00-\uffef/]/.test(suffix);
  const gap = suffix.startsWith('%') ? pctGap(lang) : cjk ? '' : ' ';
  return `${n}${suffix ? gap + suffixFor(suffix, v, lang) : ''}`;
}

// A unit suffix agrees with the number in the example text: 1 day, 1 an, 0 an,
// 3 miesiące (the input box keeps its plural label). Only the suffixes the tools
// use; any other suffix is written as it is.
const SUFFIX_FORMS = {
  en: { years: { one: 'year' }, months: { one: 'month' }, weeks: { one: 'week' }, days: { one: 'day' }, hours: { one: 'hour' }, minutes: { one: 'minute' }, nights: { one: 'night' } },
  fr: { ans: { one: 'an' }, semaines: { one: 'semaine' }, jours: { one: 'jour' }, heures: { one: 'heure' }, minutes: { one: 'minute' }, nuits: { one: 'nuit' } },
  de: { Jahre: { one: 'Jahr' }, Monate: { one: 'Monat' }, Wochen: { one: 'Woche' }, Tage: { one: 'Tag' }, Stunden: { one: 'Stunde' }, Minuten: { one: 'Minute' }, 'Nächte': { one: 'Nacht' } },
  es: { 'años': { one: 'año' }, meses: { one: 'mes' }, semanas: { one: 'semana' }, 'días': { one: 'día' }, horas: { one: 'hora' }, minutos: { one: 'minuto' }, noches: { one: 'noche' } },
  it: { anni: { one: 'anno' }, mesi: { one: 'mese' }, settimane: { one: 'settimana' }, giorni: { one: 'giorno' }, ore: { one: 'ora' }, minuti: { one: 'minuto' }, notti: { one: 'notte' } },
  pt: { anos: { one: 'ano' }, meses: { one: 'mês' }, semanas: { one: 'semana' }, dias: { one: 'dia' }, horas: { one: 'hora' }, minutos: { one: 'minuto' }, noites: { one: 'noite' } },
  pl: { lat: { one: 'rok', few: 'lata' }, 'miesięcy': { one: 'miesiąc', few: 'miesiące' }, 'miesięcy odsetek': { one: 'miesiąc odsetek', few: 'miesiące odsetek' }, 'miesiącach': { one: 'miesiącu' }, tygodni: { one: 'tydzień', few: 'tygodnie' }, dni: { one: 'dzień' }, godzin: { one: 'godzina', few: 'godziny' }, minut: { one: 'minuta', few: 'minuty' } },
};
const pluralRules = new Map();
function suffixFor(suffix, v, lang = 'en') {
  const forms = SUFFIX_FORMS[lang]?.[suffix];
  if (!forms || typeof v !== 'number' || !Number.isFinite(v)) return suffix;
  if (!pluralRules.has(lang)) pluralRules.set(lang, new Intl.PluralRules(lang));
  // Brazil writes 0 with the plural (0 anos), though CLDR counts it as one.
  const cat = v === 0 && lang === 'pt' ? 'other' : pluralRules.get(lang).select(v);
  return forms[cat] || suffix;
}

// The place as placeLabel writes it, with the city in the page's language.
function localPlaceLabel(x, lang) {
  const n = (name) => PLACE_L10N[name]?.[lang] || name;
  return x.kind === 'airport' ? `${x.iata} · ${x.name}${x.municipality ? ', ' + n(x.municipality) : ''} (${x.country})` : `${n(x.name)} (${x.country})`;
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
      // An input the form hides in the example's own mode does not apply there:
      // the example text leaves it out (isShown, the form's own rule).
      return field && isShown(field, raw) ? `${field.label}${labelColon(lang)}${describe(field, raw[k], ui, lang)}` : '';
    }).filter(Boolean).join(listJoin(lang));
    let resultText = '';
    if (r.ok) {
      const o = outputFor(tool.output, r.input);
      const opts = { currency: (o.currencyPath && pick(r.values, o.currencyPath)) || r.input.currency || 'EUR', locale: lang };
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
