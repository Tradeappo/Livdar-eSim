// Result formatting for localized engine tool pages. Same formats as
// ../format.js, in the reader's language and number conventions. English never
// comes here: ../format.js keeps its en-GB output byte for byte.

import { symbolIn, unitWordIn, unitNameIn } from './symbols.js';
import { TOOL_LOCALES, WORDS } from './words.js';
import { unsignedZero, signOf, compactText } from '../zero.js';

const cache = new Map();
const nfOf = (intl, d, min = 0) => {
  const k = `${intl}|${d}|${min}`;
  if (!cache.has(k)) { const f = new Intl.NumberFormat(intl, { minimumFractionDigits: min, maximumFractionDigits: d }); cache.set(k, { format: (x) => unsignedZero(f, x) }); }
  return cache.get(k);
};

// Every format a localized tool may use. The tests check that each localized
// tool's outputs stay inside this list.
export const LOCALIZED_FORMATS = ['money', 'money4', 'moneySigned', 'pctSigned', 'pct', 'pctSig', 'pctInt', 'km', 'km1', 'km2', 'mi', 'nmi', 'deg', 'duration', 'minutesHM',
  'days', 'months', 'weeksDays', 'monthsDays', 'wall', 'offsetDiff', 'dayShift', 'num1', 'num1f', 'num2', 'num2f', 'num3', 'int', 'litres', 'l100', 'm3', 'ft3', 'cents', 'kwh', 'kwhInt', 'text', 'qty', 'qtyNamed', 'qty12', 'tempFeel', 'unitPair', 'decimalHours', 'isoDate', 'isoDateOrNone', 'clock', 'yesNo', 'ymd', 'ymdAge', 'era', 'term', 'numText', 'year', 'hijriYmd', 'moneyCompact', 'numCompact'];

// The week has no SI symbol: "wk" is English. The SI symbols (s, min, h, d)
// and the other unit symbols stay as they are in every language.
const WEEK_SYMBOL = { de: 'Wo.', es: 'sem.', fr: 'sem.', it: 'sett.', pl: 'tyg.', pt: 'sem.', ja: '週', id: 'mgg', ko: '주' };
const localSymbol = (u, locale, n) => (u === 'wk' && WEEK_SYMBOL[locale]) || (n !== undefined && unitWordIn(locale, u, n)) || symbolIn(locale, u);

// A value of the qty shape { n } is shown as its number (engines that reuse q() for a plain number).
const num = (v) => (v !== null && typeof v === 'object' && 'n' in v ? v.n : v);
// A number the engine wrote as text in en-US style (12,345.6), alone or inside
// an expression: only a point or comma between two digits is a separator, and
// it becomes the reader's own (12.345,6 in German).
// The space between a number and % follows the language (5,12 % in German and
// French, 5,12% in Italian, Polish, Portuguese, Indonesian), as Intl writes it.
const pctSpaces = new Map();
function pctSpace(intl) {
  if (!pctSpaces.has(intl)) {
    const parts = new Intl.NumberFormat(intl, { style: 'percent' }).formatToParts(0.5);
    const i = parts.findIndex((x) => x.type === 'percentSign');
    pctSpaces.set(intl, i > 0 && parts[i - 1].type === 'literal' ? parts[i - 1].value : '');
  }
  return pctSpaces.get(intl);
}
// Korean writes the weekday of a date in brackets: 2027년 2월 7일 (일).
function dateText(intl, locale, date, month) {
  // Brazil writes the first day of a month as an ordinal: 1º de fevereiro.
  if (locale === 'pt') return new Intl.DateTimeFormat(intl, { weekday: 'short', day: 'numeric', month, year: 'numeric', timeZone: 'UTC' }).format(date).replace(/(^|\s)1 de /, '$11º de ');
  if (locale !== 'ko') return new Intl.DateTimeFormat(intl, { weekday: 'short', day: 'numeric', month, year: 'numeric', timeZone: 'UTC' }).format(date);
  const day = new Intl.DateTimeFormat(intl, { day: 'numeric', month, year: 'numeric', timeZone: 'UTC' }).format(date);
  return `${day} (${new Intl.DateTimeFormat(intl, { weekday: 'short', timeZone: 'UTC' }).format(date)})`;
}
const separators = new Map();
function localNumText(text, intl) {
  if (!separators.has(intl)) {
    const parts = new Intl.NumberFormat(intl, { useGrouping: true }).formatToParts(12345.6);
    separators.set(intl, { group: parts.find((p) => p.type === 'group')?.value ?? ',', decimal: parts.find((p) => p.type === 'decimal')?.value ?? '.' });
  }
  const { group, decimal } = separators.get(intl);
  if (group === ',' && decimal === '.') return text;
  return text.replace(/(\d)([.,])(?=\d)/g, (m, d, c) => d + (c === '.' ? decimal : group));
}
// A Japanese era label from the engine, "平成2年 (Heisei 2)": Japanese keeps the
// kanji alone (平成2年), Korean reads the era in hangul (헤이세이 2년, 레이와 원년),
// the other languages keep both.
const KO_ERA = { Reiwa: '레이와', Heisei: '헤이세이', Showa: '쇼와', Taisho: '다이쇼', Meiji: '메이지' };
function eraText(s, locale) {
  if (locale === 'ja') return s.replace(/ \((?:Reiwa|Heisei|Showa|Taisho|Meiji) \d+\)/g, '');
  if (locale === 'ko') return s.replace(/\S+?(元|\d+)年 \((Reiwa|Heisei|Showa|Taisho|Meiji) \d+\)/g, (m, n, en) => `${KO_ERA[en]} ${n === '元' ? '원' : n}년`);
  return s;
}
// The formatter of an amount in a language; formatLocalized's money() and
// currencySymbolLocalized() share it, so a field unit names the currency as the
// result writes it (￥ in Japanese, zł in Polish).
const moneyFormatIn = (intl, currency, digits) => new Intl.NumberFormat(intl, { style: 'currency', currency, minimumFractionDigits: digits, maximumFractionDigits: digits });
const minorOf = (currency) => { try { return new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits; } catch { return 2; } };
export function currencySymbolLocalized(currency, locale) {
  const L = TOOL_LOCALES[locale];
  if (!L) return currency;
  try {
    return moneyFormatIn(L.intl, currency, minorOf(currency)).formatToParts(0).find((p) => p.type === 'currency')?.value || currency;
  } catch { return currency; }
}
export function formatLocalized(format, v, { currency = 'EUR', locale }) {
  const L = TOOL_LOCALES[locale];
  const W = WORDS[locale];
  const intl = L.intl;
  const nf = (d, min = 0) => nfOf(intl, d, min);
  const pr = new Intl.PluralRules(intl);
  const sp = W.tight ? '' : ' ';
  const ps = pctSpace(intl);
  // CLDR puts 0 in 'one' in Portuguese, but Brazil writes "0 dias".
  const unit = (n, word) => `${nf(0).format(n)}${sp}${word[n === 0 && locale === 'pt' ? 'other' : pr.select(n)] || word.other}`;
  const sign = (n) => (n > 0 ? '+' : n < 0 ? '-' : '');
  // Amounts use the currency's own minor units (no decimals for JPY or KRW).
  const minor = minorOf(currency);
  const money = (x, digits = minor) => {
    try {
      return unsignedZero(moneyFormatIn(intl, currency, digits), x);
    } catch {
      return `${nf(digits, digits).format(x)} ${currency}`;
    }
  };
  const hm = (total) => {
    const t = Math.round(Math.abs(total));
    const h = Math.floor(t / 60), m = t % 60;
    const body = h ? `${h}${sp}${W.h}${sp ? ' ' : ''}${String(m).padStart(2, '0')}${sp}${W.min}` : `${m}${sp}${W.min}`;
    return (total < 0 && t > 0 ? '-' : '') + body;
  };
  switch (format) {
    case 'money': return money(v);
    case 'money4': return money(v, minor === 0 ? 2 : 4);
    case 'moneySigned': { const body = money(Math.abs(v)); return signOf(v, body) + body; }
    case 'moneyCompact': try { return compactText(intl, num(v), { style: 'currency', currency }); } catch { return money(num(v)); }
    case 'numCompact': return compactText(intl, num(v));
    case 'pctSigned': { const body = nf(1, 1).format(Math.abs(v)); return `${signOf(v, body)}${body}${ps}%`; }
    case 'pct': return `${nf(2).format(v)}${ps}%`;
    case 'pctInt': return `${nf(0).format(v)}${ps}%`;
    case 'year': return String(Math.trunc(v));
    case 'km': return `${nf(0).format(v)} km`;
    case 'km1': return `${nf(1, 1).format(v)} km`;
    case 'km2': return `${nf(2).format(v)} km`;
    case 'mi': return `${nf(0).format(v)} mi`;
    case 'nmi': return `${nf(0).format(v)} NM`;
    case 'deg': return `${nf(0).format(v)}°`;
    case 'kwh': return `${nf(1).format(v)} kWh`;
    case 'kwhInt': return `${nf(0).format(v)} kWh`;
    case 'litres': return `${nf(1).format(v)} ${symbolIn(locale, 'L')}`;
    case 'l100': return `${nf(2).format(v)} ${symbolIn(locale, 'L')}/100 km`;
    case 'm3': return `${nf(2).format(v)} m³`;
    case 'ft3': return `${nf(0).format(v)} ft³`;
    case 'num1': return nf(1).format(num(v));
    case 'num1f': return nf(1, 1).format(num(v));
    case 'num2': return nf(2).format(num(v));
    case 'num2f': return nf(2, 2).format(num(v));
    case 'num3': return nf(3, 2).format(num(v));
    case 'int': return nf(0).format(num(v));
    case 'cents': return `${nf(2).format(v)} ${W.cents}`;
    case 'days': return unit(v, W.day);
    case 'months': return unit(v, W.month);
    case 'duration': return hm(v.minutes ?? v.h * 60 + v.m);
    case 'minutesHM': return hm(v);
    // The list separator of 'ymd': none in Japanese (4週2日), a space in Korean.
    case 'weeksDays': return `${unit(v[0], W.week)}${W.listSep ?? (W.tight ? '' : ', ')}${unit(v[1], W.day)}`;
    case 'monthsDays': return `${unit(v[0], W.month)}${W.listSep ?? (W.tight ? '' : ', ')}${unit(v[1], W.day)}`;
    case 'ymd':
    // An age counts its years with the age word where the language has one (35歳, 35세).
    case 'ymdAge': { const p = [[v[0], format === 'ymdAge' && W.ageYear ? W.ageYear : W.year], [v[1], W.month], [v[2], W.day]].filter((x) => x[0]); return p.length ? p.map((x) => unit(...x)).join(W.listSep ?? (W.tight ? '' : ', ')) : unit(0, W.day); }
    case 'term': return String(v);
    case 'offsetDiff': { if (v === 0) return W.sameTime; const body = hm(Math.abs(v)).replace(new RegExp(`${sp}00${sp}${W.min.replace('.', '\\.')}$`), ''); return `${signOf(v, body)}${body}`; }
    case 'dayShift': return v === 0 ? W.sameDay : v === 1 ? W.nextDay : v === -1 ? W.prevDay : `${sign(v)}${Math.abs(v)}${sp}${W.daysShift}`;
    case 'wall': {
      const [y, mo, d] = v.date.split('-').map(Number);
      return `${dateText(intl, locale, new Date(Date.UTC(y, mo - 1, d)), 'short')} ${v.time} (${v.offset})`;
    }
    case 'text': return String(v);
    case 'era': return eraText(String(v), locale);
    case 'numText': return localNumText(String(v), intl);
    // 7 Rajab 1448 H in Indonesian; a language without Hijri month names keeps the year-month-day.
    case 'hijriYmd': { const [y, m, d] = String(v).split('-').map(Number); return W.hijriMonths?.[m - 1] ? `${d} ${W.hijriMonths[m - 1]} ${y} ${W.hijriEra}` : String(v); }
    case 'qty': {
      // Same significant digits as the English 'qty'; the unit symbol stays.
      const a = Math.abs(v.n);
      // A percent sign follows the language's own spacing ("25 %" in German, "25%" in Korean).
      const withUnit = (t) => (!v.u ? t : v.u === '%' ? `${t}${ps}%` : `${t} ${localSymbol(v.u, locale, v.n)}`);
      if (a > 0 && a < 0.01) return withUnit(new Intl.NumberFormat(intl, { maximumSignificantDigits: 4, maximumFractionDigits: 20 }).format(v.n));
      const d = a === 0 ? 0 : a >= 1000 ? 1 : a >= 1 ? 2 : a >= 0.01 ? 4 : 6;
      return withUnit(nf(d).format(v.n));
    }
    // A quantity whose unit the page names in its own words (UNIT_NAMES in
    // ./symbols.js), in the form that agrees with the number: "1 US-Gallone".
    case 'qtyNamed': {
      const t = formatLocalized('qty', { n: v.n }, { currency, locale });
      return v.u ? `${t} ${unitNameIn(locale, v.u, v.n) || localSymbol(v.u, locale, v.n)}` : t;
    }
    // Same digits as the English 'qty12': up to 12 significant, "x 10^k" from 10^15 up and below 10^-6.
    case 'qty12': {
      const f = new Intl.NumberFormat(intl, { maximumSignificantDigits: 12 });
      const r = Number.isFinite(v.n) ? Number(v.n.toPrecision(12)) : v.n;
      const a = Math.abs(r);
      const [m, e] = Number.isFinite(r) ? r.toExponential(11).split('e') : [];
      const t = Number.isFinite(r) && (a >= 1e15 || (a > 0 && a < 1e-6)) ? `${f.format(Number(m))} x 10^${Number(e)}` : unsignedZero(f, r);
      return v.u ? `${t} ${localSymbol(v.u, locale, r)}` : t;
    }
    // Same significant digits as the English 'pctSig' (a rare probability).
    case 'pctSig': { const t = formatLocalized('qty', { n: num(v) }, { currency, locale }); return `${t}${ps}%`; }
    case 'tempFeel': return (W.tempFeel && W.tempFeel[v]) || String(v);
    // "5 ft 8.9 in": the unit symbols stay; each number is written in the language's
    // own format (1.000 ft 0 in, 5 ft 7,5 in).
    case 'unitPair': return String(v).replace(/\d+(?:\.\d+)?/g, (m) => { const f = (m.split('.')[1] || '').length; return nf(f, f).format(Number(m)); }).replace(/(\d) wk\b/g, `$1 ${localSymbol('wk', locale)}`);
    case 'decimalHours': return `${nf(2).format(v)}${W.tight ? '' : ' '}${W.h}`;
    case 'isoDate': {
      const [y, mo, d] = v.split('-').map(Number);
      return dateText(intl, locale, new Date(Date.UTC(y, mo - 1, d)), 'long');
    }
    case 'clock': return v ? v.time : W.none;
    case 'isoDateOrNone': return v ? formatLocalized('isoDate', v, { locale }) : W.none;
    case 'yesNo': return v ? W.fits : W.tooBig;
    default: return typeof v === 'number' ? nf(2).format(v) : String(v);
  }
}
