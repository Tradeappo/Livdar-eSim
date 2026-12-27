// Which inputs of an engine form take a whole row of their two-column grid
// (components/toolkit/engine/EngineTool.jsx; the rules are in app/toolkit.css).
// A field is widened, never moved: the order on screen stays the order of the
// page, so the focus order follows what the reader sees (WCAG 2.4.3). No CSS
// `order` and no dense packing.

// In a two-column grid filled in order, the indexes of the cells left alone in
// their row right before a cell that takes the whole row (`whole[k]`): an odd
// number of cells since the start or since the previous whole-row cell.
export function aloneBefore(whole) {
  const out = new Set();
  let run = 0;
  whole.forEach((w, k) => {
    if (!w) run += 1;
    else {
      if (run % 2 === 1) out.add(k - 1);
      run = 0;
    }
  });
  return out;
}

// The width in px a label needs in a select of the form: an estimate by kind of
// character, checked against 285 option texts measured in Chromium with the
// page font (median within 2%, nine in ten within 8%). A wide East Asian
// character counts as one em.
const CJK = /[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe4f\uff00-\uff60\uffe0-\uffe6]/;
export function labelWidth(text) {
  let w = 0;
  for (const ch of String(text ?? '')) {
    w += CJK.test(ch) ? 16.5 : /[A-Z]/.test(ch) ? 11.7 : /[mw]/.test(ch) ? 13.8 : /[iljtfr.,:;'!|()[\] ]/.test(ch) ? 5.3 : /[0-9]/.test(ch) ? 9.9 : 9.2;
  }
  return w;
}

// A select at half the form's width has the least room for its text from
// 1024 px, where the result sits beside the form: about 178 px. A select with
// an option that needs more takes the whole row, so the option chosen shows
// whole at every width; a time zone select always does (zone names run long).
// Below 560 px the form is one column and every field takes the row anyway.
export const SELECT_HALF_TEXT = 172;
// A text field for long content (more than 300 characters allowed: a list of
// numbers, a paragraph) is a text area of several lines (EngineTool.jsx).
export const LONG_TEXT = 300;
export function isLongText(field) {
  return field.type === 'text' && !field.keypad && (field.maxLength || 80) > LONG_TEXT;
}
const optionLabel = (o) => (o && typeof o === 'object' ? o.label : o);
// The width of the longest option of a select, in px.
export function longestOption(field) {
  return Math.max(0, ...(field.options || []).map((o) => labelWidth(optionLabel(o))));
}
// A one-line text field at half the form's width has about 200 px for its text
// from 1024 px. When its default already needs more than 80% of that (a primer
// sequence, a row of keypad digits), what the reader types runs past the field:
// it takes the whole row.
export const TEXT_HALF_ROOM = 160;
// A date and time field needs about 257 px, more than half the form has from
// 1024 px (230 px); an airport or place shows its code, name and country (250
// to 370 px); a text area of long content reads better on the whole row: all
// take it.
export function takesWholeRow(field) {
  if (field.type === 'list' || field.type === 'zone' || field.type === 'datetime-local' || field.type === 'place' || isLongText(field)) return true;
  if (field.type === 'text') return !field.keypad && labelWidth(field.default ?? '') > TEXT_HALF_ROOM;
  if (field.type !== 'select' || field.picker) return false;
  return longestOption(field) > SELECT_HALF_TEXT;
}

// The form's own grid (.tk-inputs > .tk-grid-2) has two columns from 560 px; a
// list, a time zone, a date and time, a text area and a select with a long
// option take both. The field left
// alone in the row before one of them takes the whole row too, so that row is
// not half empty. `fields` are the inputs shown in this state (isShown in
// form-state.js), so a field hidden by showWhen does not count. Returns the
// names of the whole-row fields that follow such a field: EngineTool marks them
// (tk-after-lone) and the CSS widens the field just before each.
export function afterLoneField(fields) {
  return new Set([...aloneBefore(fields.map(takesWholeRow))].map((k) => fields[k + 1].name));
}

// A list row (.tk-engine-row .tk-keep-2) keeps two columns at every width. A
// cell takes the whole row of its card:
// - a date and time cell at every width, so its time shows;
// - on a phone (below 560 px, where the form itself is one column) a select,
//   text or date cell: half a row is about 138 px at 390 px, too narrow for an
//   option such as "pieces (eggs, onions)", a name or a date;
// - a select cell at every width when its longest option needs more than half a
//   row has from 1024 px, where the result sits beside the form (about 143 px):
//   "pieces (eggs, onions)", "Aussparung (abziehen)";
// - a cell left alone in its row right before one of these.
// One span per item: 'all' (every width), 'phone' (below 560 px), 'wide' (560 px
// and up) or '' (half the row).
export const WHOLE_ROW_CELLS = { 'datetime-local': 'all', select: 'phone', text: 'phone', date: 'phone' };
export const SELECT_CELL_HALF_TEXT = 138;

export function rowSpans(items) {
  const own = items.map((i) => (i.type === 'select' && longestOption(i) > SELECT_CELL_HALF_TEXT ? 'all' : WHOLE_ROW_CELLS[i.type] || ''));
  const whole = (span, at) => span === 'all' || span === at;
  const phone = aloneBefore(own.map((s) => whole(s, 'phone')));
  const wide = aloneBefore(own.map((s) => whole(s, 'wide')));
  return own.map((s, k) => {
    const p = whole(s, 'phone') || phone.has(k);
    const w = whole(s, 'wide') || wide.has(k);
    return p && w ? 'all' : p ? 'phone' : w ? 'wide' : '';
  });
}
