import { currencySymbol } from './format.js';
import { toNumber, numberFormatOf } from './core.js';
import { unitNameAgreeing } from './i18n/symbols.js';

// Labels that follow a mode. An input may declare
//   modeLabels: { field: 'mode', <option value>: { label, suffix }, ... }
// and is then drawn with the label (and suffix) of the option the select named
// by `field` holds, so a field says what it means in every question: the
// percentage calculator's A is "Percent (A)" in "What is A% of B?" and
// "Part (A)" in "A is what percent of B?". The value is never touched: only
// the words around it change. An option without an entry keeps the field's
// own label. A localized page gives its words in its pack (`modeLabels`,
// lib/tools-engine/i18n/client.js).
//
// A suffix may also name the currency chosen: `{currency}` becomes its symbol
// as the results write it in the page's language, from the same formatter
// (currencySymbol in format.js): "US$/kWh" for US dollars in English, "￥/kWh"
// for yen in Japanese, "zł/kWh" for złoty in Polish.
//
// On a localized page a unit written as a word agrees with the number typed
// in the field (UNIT_NAMES in i18n/symbols.js): "1 US-Gallone", "10 US-Gallonen".
export function labelInState(field, state, locale) {
  if (!state) return field;
  let out = field;
  const m = field.modeLabels;
  const hit = m && m[state[m.field]];
  if (hit) out = { ...field, label: hit.label ?? field.label, ...(hit.suffix !== undefined ? { suffix: hit.suffix } : {}) };
  if (typeof out.suffix === 'string' && out.suffix.includes('{currency}')) out = { ...out, suffix: out.suffix.replace('{currency}', currencySymbol(state.currency, locale)) };
  if (locale && locale !== 'en' && typeof out.suffix === 'string') {
    // An empty field names the unit in the plural, as the page writes it.
    const word = unitNameAgreeing(locale, out.suffix, toNumber(state[field.name], numberFormatOf(locale)));
    if (word !== out.suffix) out = { ...out, suffix: word };
  }
  return out;
}
