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
// as the results write it ("US$/kWh" for a price per kWh in US dollars).
export function labelInState(field, state) {
  if (!state) return field;
  let out = field;
  const m = field.modeLabels;
  const hit = m && m[state[m.field]];
  if (hit) out = { ...field, label: hit.label ?? field.label, ...(hit.suffix !== undefined ? { suffix: hit.suffix } : {}) };
  if (typeof out.suffix === 'string' && out.suffix.includes('{currency}')) out = { ...out, suffix: out.suffix.replace('{currency}', moneySymbol(state.currency)) };
  return out;
}

// The symbol of a currency as the results write it (money() in format.js, en-GB): US$, €, £, CA$.
export function moneySymbol(code) {
  if (!code) return '';
  try {
    const part = new Intl.NumberFormat('en-GB', { style: 'currency', currency: code }).formatToParts(0).find((p) => p.type === 'currency');
    return part ? part.value : code;
  } catch { return code; }
}
