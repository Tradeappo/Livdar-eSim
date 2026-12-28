// Labels that follow a mode. An input may declare
//   modeLabels: { field: 'mode', <option value>: { label, suffix }, ... }
// and is then drawn with the label (and suffix) of the option the select named
// by `field` holds, so a field says what it means in every question: the
// percentage calculator's A is "Percent (A)" in "What is A% of B?" and
// "Part (A)" in "A is what percent of B?". The value is never touched: only
// the words around it change. An option without an entry keeps the field's
// own label. A localized page gives its words in its pack (`modeLabels`,
// lib/tools-engine/i18n/client.js).
export function labelInState(field, state) {
  const m = field.modeLabels;
  if (!m || !state) return field;
  const hit = m[state[m.field]];
  if (!hit) return field;
  return { ...field, label: hit.label ?? field.label, ...(hit.suffix !== undefined ? { suffix: hit.suffix } : {}) };
}
