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

// The form's own grid (.tk-inputs > .tk-grid-2) has two columns from 560 px and
// a list takes both. The field left alone in the row before a list takes the
// whole row too, so that row is not half empty. `fields` are the inputs shown in
// this state (isShown in form-state.js), so a field hidden by showWhen does not
// count. Returns the names of the lists that follow such a field: EngineTool
// marks them (tk-after-lone) and the CSS widens the field just before each.
export function listsAfterLoneField(fields) {
  return new Set([...aloneBefore(fields.map((f) => f.type === 'list'))].map((k) => fields[k + 1].name));
}

// A list row (.tk-engine-row .tk-keep-2) keeps two columns at every width. A
// cell takes the whole row of its card:
// - a date and time cell at every width, so its time shows;
// - on a phone (below 560 px, where the form itself is one column) a select,
//   text or date cell: half a row is about 138 px at 390 px, too narrow for an
//   option such as "pieces (eggs, onions)", a name or a date;
// - a cell left alone in its row right before one of these.
// One span per item: 'all' (every width), 'phone' (below 560 px), 'wide' (560 px
// and up) or '' (half the row).
export const WHOLE_ROW_CELLS = { 'datetime-local': 'all', select: 'phone', text: 'phone', date: 'phone' };

export function rowSpans(items) {
  const own = items.map((i) => WHOLE_ROW_CELLS[i.type] || '');
  const whole = (span, at) => span === 'all' || span === at;
  const phone = aloneBefore(own.map((s) => whole(s, 'phone')));
  const wide = aloneBefore(own.map((s) => whole(s, 'wide')));
  return own.map((s, k) => {
    const p = whole(s, 'phone') || phone.has(k);
    const w = whole(s, 'wide') || wide.has(k);
    return p && w ? 'all' : p ? 'phone' : w ? 'wide' : '';
  });
}
