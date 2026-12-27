// The cells of a list input (rows of fields) use the input type of their field, as
// the same field does outside a list: a name or a note is a text field, a booking's
// start and end are date and time fields, a count opens the numeric keypad. Before,
// every cell that was not a select or a date was drawn as a decimal number field, so
// a phone opened a number pad for a name or an ISO date and time.
// The list also takes the whole width of a two-column form.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ENGINE_TOOLS, engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';

const src = readFileSync(new URL('../components/toolkit/engine/EngineTool.jsx', import.meta.url), 'utf8');
const list = src.slice(src.indexOf('function ListInput('), src.indexOf('const KEYPAD = ['));
const css = readFileSync(new URL('../app/toolkit.css', import.meta.url), 'utf8');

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

test('the six approved tools whose lists hold a text or date-time cell', () => {
  const slugs = ENGINE_TOOLS.filter((t) => t.slug && (t.inputs || []).some((f) => f.type === 'list' && (f.item || []).some((i) => ['text', 'datetime-local', 'time'].includes(i.type)))).map((t) => t.slug).sort();
  assert.deepEqual(slugs, ['adding-machine', 'generator-wattage-calculator', 'heat-loss-calculator', 'itinerary-overlap-checker', 'pert-calculator', 'portfolio-beta-calculator']);
});

test('a list takes the whole width of the form, a date-time cell the whole row of its card', () => {
  assert.match(css, /\.tk-inputs > \.tk-grid-2 > \.tk-list \{ grid-column: 1 \/ -1; \}/);
  assert.match(css, /\.tk-engine-row \.tk-keep-2 > \.tk-field:has\(> input\[type="datetime-local"\]\) \{ grid-column: 1 \/ -1; \}/);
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
