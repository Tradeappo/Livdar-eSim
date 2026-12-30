// The cells of a list input (rows of fields) use the input type of their field, as
// the same field does outside a list: a name or a note is a text field, a booking's
// start and end are date and time fields, a count opens the numeric keypad. Before,
// every cell that was not a select or a date was drawn as a decimal number field, so
// a phone opened a number pad for a name or an ISO date and time.
// The list also takes the whole width of a two-column form, and no row of the form
// or of a list card is left half empty before a whole-row item: the field or cell
// alone in that row takes the whole row too (lib/tools-engine/form-layout.js). On a
// phone a select, text or date cell takes the whole row of its card, because half
// a row (about 138 px at 390 px) cut "pieces (eggs, onions)", "Windows and doors"
// or a date.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ENGINE_TOOLS, engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { staticState, isShown } from '../lib/tools-engine/form-state.js';
import { aloneBefore, afterLoneField, rowSpans, takesWholeRow, labelWidth, SELECT_HALF_TEXT, WHOLE_ROW_CELLS } from '../lib/tools-engine/form-layout.js';

const src = readFileSync(new URL('../components/toolkit/engine/EngineTool.jsx', import.meta.url), 'utf8');
const list = src.slice(src.indexOf('function ListInput('), src.indexOf('const KEYPAD = ['));
const css = readFileSync(new URL('../app/toolkit.css', import.meta.url), 'utf8');
const ui = readFileSync(new URL('../components/toolkit/ui.jsx', import.meta.url), 'utf8');

test('every item type used in a list has its own branch in ListInput', () => {
  const types = new Set();
  for (const t of ENGINE_TOOLS) for (const f of t.inputs || []) if (f.type === 'list') for (const i of f.item || []) types.add(i.type);
  const handled = new Set(['select', 'date', 'text', 'datetime-local', 'time', 'number', 'integer']);
  for (const ty of types) assert.ok(handled.has(ty), `list item type ${ty} has no branch in ListInput`);
  assert.match(list, /i\.type === 'select'/);
  assert.match(list, /i\.type === 'date'/);
  assert.match(list, /i\.type === 'text'/);
  assert.match(list, /i\.type === 'datetime-local' \|\| i\.type === 'time'/);
});

test('text and date-time cells are text and date-time inputs, numbers keep their keypad', () => {
  assert.match(list, /type="text" autoComplete="off" maxLength=\{i\.maxLength \|\| 80\}/);
  assert.match(list, /type=\{i\.type\}/);
  assert.match(list, /inputMode=\{i\.type === 'integer' \? 'numeric' : 'decimal'\}/);
  // A date-time cell refuses a bad value with the date-time message, as outside a list.
  assert.match(list, /t\.msg\(i\.type === 'time' \? 'invalid_time' : 'invalid_datetime'\)/);
});

test('the seven tools whose lists hold a text or date-time cell', () => {
  const slugs = ENGINE_TOOLS.filter((t) => t.slug && (t.inputs || []).some((f) => f.type === 'list' && (f.item || []).some((i) => ['text', 'datetime-local', 'time'].includes(i.type)))).map((t) => t.slug).sort();
  assert.deepEqual(slugs, ['adding-machine', 'generator-wattage-calculator', 'heat-loss-calculator', 'itinerary-overlap-checker', 'pert-calculator', 'portfolio-beta-calculator', 'time-card-calculator']);
});

test('a list takes the whole width of the form, a date-time cell the whole row of its card', () => {
  assert.match(css, /\.tk-inputs > \.tk-grid-2 > \.tk-list \{ grid-column: 1 \/ -1; \}/);
  // The cells that take the whole row are named by form-layout.js, a date and time
  // cell at every width, so the time shows (before, a :has() rule did this alone).
  assert.equal(WHOLE_ROW_CELLS['datetime-local'], 'all');
  assert.match(css, /\.tk-engine-row \.tk-keep-2 > \.tk-span \{ grid-column: 1 \/ -1; \}/);
});

// Two-column placement in order, as the grid does it: a whole-row item starts a
// row of its own. True when a half-width item sits alone in its row right before
// a whole-row item, the right half of that row left empty.
function halfEmptyRowBeforeWhole(whole) {
  const rows = [];
  let cur = [];
  whole.forEach((w, k) => {
    if (w) { if (cur.length) rows.push(cur); rows.push([k]); cur = []; } else { cur.push(k); if (cur.length === 2) { rows.push(cur); cur = []; } }
  });
  if (cur.length) rows.push(cur);
  return rows.some((r, i) => r.length === 1 && !whole[r[0]] && rows[i + 1] && whole[rows[i + 1][0]]);
}

test('form layout: the field or cell left alone before a whole-row item takes the row too', () => {
  const f = (s) => s.split(' ').map((x, k) => ({ name: `${x}${k}`, type: x === 'L' ? 'list' : x }));
  const lists = (s) => [...afterLoneField(f(s))];
  assert.deepEqual(lists('select L'), ['L1']);
  assert.deepEqual(lists('select number L'), []);
  assert.deepEqual(lists('L number'), []);
  // Two lists: each counts the fields since the previous one.
  assert.deepEqual(lists('number L number L'), ['L1', 'L3']);
  assert.deepEqual(lists('number number number L number number L'), ['L3']);
  assert.deepEqual(lists('L L'), []);
  assert.deepEqual([...aloneBefore([false, true, false, false, true, false, true])], [0, 5]);
  // Counted on the fields shown: in the capacitance calculator the mode select is
  // alone before the list only in the modes that hide the plate fields.
  const cap = engineToolBySlug('capacitance-calculator');
  const shownIn = (mode) => cap.inputs.filter((x) => !x.advanced && isShown(x, { ...staticState(cap), mode }));
  assert.deepEqual([...afterLoneField(shownIn('plate'))], []);
  // Its mode select now takes the whole row itself ("Parallel plate capacitor" needs more
  // than half the form at 1024 px), so nothing is left alone before the list.
  assert.equal(takesWholeRow(cap.inputs.find((x) => x.name === 'mode')), true);
  assert.deepEqual([...afterLoneField(shownIn('series'))], []);
  const spans = (s) => rowSpans(s.split(' ').map((type) => ({ type }))).join(',');
  // recipe scaler: the amount between two selects takes the row on a phone, so no row is half empty.
  assert.equal(spans('select number select'), 'phone,phone,phone');
  assert.equal(spans('select number text'), 'phone,phone,phone');
  assert.equal(spans('number number select'), ',,phone');
  assert.equal(spans('number number number select number number select'), ',,phone,phone,,,phone');
  // itinerary overlap checker: the booking select before its start takes the row at every width.
  assert.equal(spans('select datetime-local datetime-local'), 'all,all,all');
  // Alone before a date and time cell only where the selects are half width.
  assert.equal(spans('select number number datetime-local'), 'phone,,wide,all');
  assert.equal(spans('date date'), 'phone,phone');
  assert.equal(spans('text number number'), 'phone,,');
  assert.equal(spans('number number'), ',');
  // A select cell with an option longer than half a list row at 1024 px (about 143 px) takes the
  // whole row at every width: de/quadratmeter-rechner "Aussparung (abziehen)" (178 px measured).
  const cell = (...labels) => ({ type: 'select', options: labels.map((label, k) => ({ value: `v${k}`, label })) });
  // The name cell before it would be alone in its row from 560 px, so it takes the row too.
  assert.deepEqual(rowSpans([{ type: 'text' }, cell('Fläche', 'Aussparung (abziehen)'), { type: 'number' }, { type: 'number' }]), ['all', 'all', '', '']);
  assert.deepEqual(rowSpans([{ type: 'number' }, cell('Fläche', 'Aussparung (abziehen)')]), ['all', 'all']);
  assert.deepEqual(rowSpans([cell('g', 'kg'), { type: 'number' }]), ['phone', '']);
});

test('form layout: a select with an option longer than half the form takes the whole row', () => {
  // Estimates against widths measured in Chromium at the page font (W's scan, cssfix/afterB.json).
  assert.ok(Math.abs(labelWidth('Displacement (distance) and time') - 256) < 256 * 0.08);
  assert.ok(Math.abs(labelWidth('kilowatts (kW)') - 109) < 109 * 0.1);
  assert.ok(Math.abs(labelWidth('数値（自分の評価基準）') - 176) < 176 * 0.08);
  const sel = (...labels) => ({ type: 'select', options: labels.map((label, k) => ({ value: `v${k}`, label })) });
  // average velocity at 1280 px: the default "Displacement (distance) and time" (256 px) was cut at 202 px.
  assert.equal(takesWholeRow(sel('Displacement (distance) and time', 'Several legs of a trip')), true);
  assert.equal(takesWholeRow(sel('kilowatts (kW)', 'watts (W)')), false);
  assert.equal(takesWholeRow(sel('Tempo from counted beats')), true);
  assert.equal(takesWholeRow({ type: 'select' }), false);
  assert.equal(takesWholeRow({ type: 'select', picker: 'currency', options: [] }), false);
  assert.equal(takesWholeRow({ type: 'zone' }), true);
  assert.equal(takesWholeRow({ type: 'list' }), true);
  assert.equal(takesWholeRow({ type: 'number' }), false);
  assert.ok(SELECT_HALF_TEXT < 178);
  // A field alone before a long select is widened too; two half-width fields stay paired.
  const f = (...xs) => xs.map((x, k) => (x === 'S' ? { name: `S${k}`, ...sel('Displacement (distance) and time') } : { name: `${x}${k}`, type: x === 'L' ? 'list' : x }));
  assert.deepEqual([...afterLoneField(f('number', 'S'))], ['S1']);
  assert.deepEqual([...afterLoneField(f('number', 'number', 'S'))], []);
  assert.deepEqual([...afterLoneField(f('S', 'number', 'L'))], ['L2']);
});

test('form layout: no tool leaves a row half empty before a whole-row item, in any mode', () => {
  let tools = 0;
  let states = 0;
  for (const tool of ENGINE_TOOLS.filter((t) => (t.inputs || []).some((x) => !x.advanced && takesWholeRow(x)))) {
    tools++;
    // Every state a reader reaches by changing one select that shows or hides fields.
    const base = staticState(tool);
    const controllers = new Set();
    const walk = (w) => { if (!w) return; if (Array.isArray(w)) w.forEach(walk); else if (w.any) w.any.forEach(walk); else controllers.add(w.field); };
    tool.inputs.forEach((x) => walk(x.showWhen));
    const variants = [base];
    for (const name of controllers) {
      const field = tool.inputs.find((x) => x.name === name);
      if (field && field.type === 'select') for (const o of field.options) variants.push({ ...base, [name]: o.value });
    }
    for (const state of variants) {
      states++;
      const basic = tool.inputs.filter((x) => !x.advanced && isShown(x, state));
      const marked = afterLoneField(basic);
      const whole = basic.map((x, k) => takesWholeRow(x) || (k + 1 < basic.length && marked.has(basic[k + 1].name)));
      assert.ok(!halfEmptyRowBeforeWhole(whole), `${tool.slug} ${JSON.stringify(basic.map((x) => x.name))}`);
      for (const l of basic.filter((x) => x.type === 'list')) {
        const s = rowSpans(l.item);
        assert.ok(!halfEmptyRowBeforeWhole(s.map((v) => v === 'all' || v === 'phone')), `${tool.slug} ${l.name} on a phone`);
        assert.ok(!halfEmptyRowBeforeWhole(s.map((v) => v === 'all' || v === 'wide')), `${tool.slug} ${l.name} from 560 px`);
      }
    }
  }
  assert.ok(tools >= 300 && states > tools, `${tools} tools, ${states} states`);
});

test('form layout: EngineTool marks the list and the cells, the CSS widens them, nothing moves', () => {
  // Counted on the inputs shown in this state, so a field hidden by showWhen does not count.
  assert.match(src, /import \{ afterLoneField, isLongText, rowSpans, takesWholeRow \} from '\.\.\/\.\.\/\.\.\/lib\/tools-engine\/form-layout\.js';/);
  // Each shown input takes the label of the mode chosen (modeLabels, lib/tools-engine/mode-labels.js).
  assert.match(src, /const basic = tool\.inputs\.filter\(\(f\) => !f\.advanced && shown\(f\)\)\.map\(\(f\) => labelInState\(f, state, t\.lang\)\);/);
  assert.match(src, /const afterLone = afterLoneField\(basic\);/);
  // A select with a long option, or a time zone, is marked too: tk-wide, and tk-after-lone after a field alone.
  assert.match(src, /<Input key=\{f\.name\} [^>]*wide=\{!f\.advanced && takesWholeRow\(f\)\} afterLone=\{afterLone\.has\(f\.name\)\} \/>/);
  assert.match(src, /const rowClass = \[wide && 'tk-wide', afterLone && 'tk-after-lone'\]\.filter\(Boolean\)\.join\(' '\) \|\| undefined;/);
  assert.match(src, /<Select \{\.\.\.common\} value=\{value\} options=\{field\.options\} onChange=\{onChange\} className=\{rowClass\} \/>/);
  assert.match(src, /<ZoneInput [^>]*className=\{rowClass\} \/>/);
  assert.match(css, /\.tk-inputs > \.tk-grid-2 > \.tk-wide \{ grid-column: 1 \/ -1; \}/);
  assert.match(src, /<ListInput [^>]*afterLone=\{afterLone\.has\(f\.name\)\} \/>/);
  assert.match(src, /<div className="tk-grid-2" key=\{formKey\}>\{basic\.map\(render\)\}<\/div>/);
  assert.match(list, /<fieldset className=\{`tk-list\$\{field\.wide \? ' tk-list-wide' : ''\}\$\{afterLone \? ' tk-after-lone' : ''\}`\}>/);
  assert.match(src, /const SPAN_CLASS = \{ all: 'tk-span', phone: 'tk-span-sm', wide: 'tk-span-lg' \};/);
  assert.match(list, /const spans = rowSpans\(field\.item\);/);
  // Every kind of cell carries its class: select, date, text, date-time, number.
  for (const cell of ['<Select key=\{i\.name\} className=\{cls\}', '<DateInput key=\{i\.name\} className=\{cls\}', '<NumberInput key=\{i\.name\} className=\{cls\}']) assert.match(list, new RegExp(cell));
  assert.equal((list.match(/<Field key=\{i\.name\} className=\{cls\}/g) || []).length, 2);
  assert.match(ui, /export function Field\(\{ label, hint, error, children, id: given, className \}\)/);
  assert.match(ui, /<div className=\{'tk-field' \+ \(className \? ' ' \+ className : ''\) \+ \(error \? ' has-error' : ''\)\}>/);
  for (const c of ['NumberInput', 'DateInput', 'Select']) assert.match(ui, new RegExp(`export function ${c}\\(\\{[^}]*className \\}\\) \\{\\n(  const chosen = [^\\n]*\\n)?  return \\(\\n    <Field label=\\{label\\} hint=\\{hint\\} error=\\{error\\} className=\\{className\\}>`));
  assert.match(css, /\.tk-inputs > \.tk-grid-2 > :has\(\+ \.tk-after-lone\) \{ grid-column: 1 \/ -1; \}/);
  assert.match(css, /@media \(max-width: 559px\) \{ \.tk-engine-row \.tk-keep-2 > \.tk-span-sm \{ grid-column: 1 \/ -1; \} \}/);
  assert.match(css, /@media \(min-width: 560px\) \{ \.tk-engine-row \.tk-keep-2 > \.tk-span-lg \{ grid-column: 1 \/ -1; \} \}/);
  // Widened, never moved: the order on screen stays the focus order (WCAG 2.4.3).
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.doesNotMatch(rules, /(^|[\s;{])order\s*:/m);
  assert.doesNotMatch(rules, /grid-auto-flow:[^;}]*dense/);
});

// Review of b7ff0c44: the lumber weight units were shortened to "US (inches,
// length in feet)" on the word that the cells name the units, but its cells said
// only "Thickness", "Width" and "Length". A row mixes two units (inches or mm
// across, feet or metres along), so each dimension cell names them, with the
// words of the board foot calculator's cells.
test('the lumber weight cells name their units, as the board foot cells do', () => {
  const cells = (slug) => Object.fromEntries(engineToolBySlug(slug).inputs.find((f) => f.name === 'pieces').item.map((i) => [i.name, i.label]));
  const lumber = cells('lumber-weight-calculator');
  const board = cells('board-foot-calculator');
  assert.deepEqual([lumber.thick, lumber.width, lumber.length], [board.thickness, board.width, board.length]);
  assert.deepEqual([lumber.thick, lumber.width, lumber.length], ['Thickness (in or mm)', 'Width (in or mm)', 'Length (ft or m)']);
});

test('an error on a whole list is named in a notice, as a cell error is', () => {
  // The engine names the list itself when two rows or a row as a whole are wrong
  // (a booking that ends before it starts), so no cell can show the message.
  const tool = engineToolBySlug('itinerary-overlap-checker');
  const d = resolveDefaults(tool, { today: '2026-12-27' });
  const rows = d.bookings.map((b, i) => (i === 0 ? { ...b, start: b.end, end: b.start } : b));
  const r = runTool(tool, { ...d, bookings: rows });
  assert.equal(r.ok, false);
  assert.equal(r.field, 'bookings');
  assert.equal(r.errorCode, 'end_before_start');
  // Before, such an error left the form with no message: the result just went away.
  assert.match(src, /const wholeListError = errorField && errorField\.type === 'list' && shown\(errorField\) \? t\.msg\(result\.errorCode\) \|\| t\.checkValues : '';/);
  assert.match(src, /const listError = result && !result\.ok && String\(result\.field\)\.includes\('\.'\) \? t\.msg\(result\.errorCode\) : wholeListError;/);
  assert.match(src, /\{listError \|\| otherError \? <Notice tone="bad">\{listError \|\| otherError\}<\/Notice> : null\}/);
});
