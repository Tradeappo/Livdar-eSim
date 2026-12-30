// Two kinds of field take the whole row of the form (form-layout.js, takesWholeRow):
// - a date and time field, which needs about 257 px, more than half the form has from 1024 px
//   (230 px): the time was cut in the parking cost calculator and in five more travel tools;
// - a text field for long content (more than 300 characters allowed: a list of numbers, a paragraph),
//   drawn as a text area of several lines instead of one line that scrolls sideways: the character
//   counter took 5,000 characters on one line, a phone showed a few words of a 58 number list.
// A text area's value has no line break, as a one-line field's: a line break typed or pasted becomes
// a space (Chromium pastes "12\n15\n18" into a one-line field as "12 15 18"), so every engine reads
// the same text as before.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { PAGE_TOOLS, engineToolBySlug } from '../lib/tools-engine/tools.js';
import { isLongText, LONG_TEXT, TEXT_HALF_ROOM, takesWholeRow } from '../lib/tools-engine/form-layout.js';

const ROOT = new URL('../', import.meta.url).pathname;
const src = readFileSync(new URL('../components/toolkit/engine/EngineTool.jsx', import.meta.url), 'utf8');
const css = readFileSync(new URL('../app/toolkit.css', import.meta.url), 'utf8');

test('long text and date and time fields take the whole row; short text fields do not', () => {
  assert.equal(LONG_TEXT, 300);
  assert.equal(isLongText({ type: 'text', maxLength: 5000 }), true);
  assert.equal(isLongText({ type: 'text', maxLength: 300 }), false);
  assert.equal(isLongText({ type: 'text' }), false);
  assert.equal(isLongText({ type: 'text', maxLength: 4000, keypad: true }), false);
  assert.equal(isLongText({ type: 'number', maxLength: 4000 }), false);
  assert.equal(takesWholeRow({ type: 'datetime-local' }), true);
  assert.equal(takesWholeRow({ type: 'time' }), false);
  assert.equal(takesWholeRow({ type: 'date' }), false);
  assert.equal(takesWholeRow(engineToolBySlug('character-counter').inputs.find((f) => f.name === 'text')), true);
  assert.equal(takesWholeRow(engineToolBySlug('parking-cost-calculator').inputs.find((f) => f.name === 'start')), true);
  // Every long text field of a page tool, counted: lists of numbers and paragraphs.
  const long = PAGE_TOOLS.flatMap((t) => t.inputs.filter(isLongText).map((f) => `${t.slug}.${f.name}`));
  assert.ok(long.length >= 40, `${long.length} long text fields`);
  for (const s of ['character-counter.text', 'sentence-case-converter.text', 'mean-median-mode-calculator.numbers', 't-test-calculator.list1', 'random-name-picker.items']) assert.ok(long.includes(s), s);
  // A name, an expression or a short code stays on one line.
  for (const s of ['number-base-converter.value', 'absolute-value-calculator.expr', 'gcf-lcm-calculator.numbers']) assert.ok(!long.includes(s), s);
});

test('EngineTool draws long text as a text area whose value has no line break', () => {
  assert.match(src, /import \{ afterLoneField, isLongText, rowSpans, takesWholeRow \} from '\.\.\/\.\.\/\.\.\/lib\/tools-engine\/form-layout\.js';/);
  const text = src.slice(src.indexOf("    case 'text':"), src.indexOf("    case 'select':"));
  assert.match(text, /if \(isLongText\(field\)\) \{/);
  assert.match(text, /<textarea id=\{id\} className="tk-dt tk-text-long" rows=\{field\.maxLength >= 2000 \? 4 : 3\} autoComplete="off" maxLength=\{field\.maxLength\}/);
  assert.match(text, /onKeyDown=\{\(e\) => \{ if \(e\.key === 'Enter' && !e\.nativeEvent\.isComposing\) e\.preventDefault\(\); \}\}/);
  assert.match(text, /onChange=\{\(e\) => onChange\(e\.target\.value\.replace\(\/\\r\\n\|\\r\|\\n\/g, ' '\)\)\}/);
  // The one-line field, the date and time field and the text area carry the row classes.
  assert.equal((text.match(/<Field label=\{field\.label\} error=\{error\} className=\{rowClass\}>/g) || []).length, 2);
  const dt = src.slice(src.indexOf("    case 'datetime-local':"), src.indexOf("    case 'text':"));
  assert.match(dt, /<Field label=\{field\.label\} error=\{error\} className=\{rowClass\}>/);
  // The replacement keeps the text an engine reads, as Chromium's paste into a one-line field does.
  const flat = (v) => v.replace(/\r\n|\r|\n/g, ' ');
  assert.equal(flat('12\n15\r\n18\r21'), '12 15 18 21');
});

test('the text area is styled as the other fields, with its own focus and error states', () => {
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.match(rules, /\.tk \.tk-dt\.tk-text-long \{ display: block; height: auto; padding: 11px 12px; font-weight: 500; line-height: 1\.45; resize: vertical; outline: none; \}/);
  assert.match(rules, /\.tk \.tk-dt\.tk-text-long:focus \{ background-color: #ffffff; border-color: var\(--brand\); box-shadow: 0 0 0 3px rgba\(8, 121, 83, 0\.14\); \}/);
  assert.match(rules, /\.tk \.has-error \.tk-dt\.tk-text-long \{ border-color: var\(--bad\); background-color: #fef2f2; \}/);
});

test('an airport field and a text field whose default fills a half field take the whole row', () => {
  const field = (slug, name) => engineToolBySlug(slug).inputs.find((f) => f.name === name);
  // "JFK · John F. Kennedy International Airport (US)" needs 367 px; half the form has about 200 px from 1024 px.
  for (const slug of ['flight-distance-calculator', 'flight-delay-compensation-calculator', 'flight-emissions-calculator']) {
    for (const name of ['origin', 'destination']) assert.equal(takesWholeRow(field(slug, name)), true, `${slug}.${name}`);
  }
  assert.equal(takesWholeRow(field('airport-information-lookup', 'airport')), true);
  assert.equal(TEXT_HALF_ROOM, 160);
  // A primer of 24 bases (264 px in Chromium) and a row of keypad digits (292 px) run past a half field.
  assert.equal(takesWholeRow(field('annealing-temperature-calculator', 'forward')), true);
  assert.equal(takesWholeRow(field('annealing-temperature-calculator', 'reverse')), true);
  assert.equal(takesWholeRow(field('t9-text-converter', 'digits')), true);
  // Short defaults stay at half width: a word, a short list, a 3 x 3 matrix.
  assert.equal(takesWholeRow(field('t9-text-converter', 'text')), false);
  assert.equal(takesWholeRow(field('gcf-lcm-calculator', 'numbers')), false);
  assert.equal(takesWholeRow(field('matrix-calculator', 'a')), false);
  assert.equal(takesWholeRow({ type: 'text', keypad: true, default: '1234567890 1234567890 1234567890' }), false);
  // The airport field passes the row classes to its wrapper, as the other fields do.
  assert.match(src, /function PlaceInput\(\{ field, value, onChange, error, places, placesError, t, className \}\) \{/);
  assert.match(src, /<Field label=\{field\.label\} error=\{\(noMatch \? t\.msg\('no_place_found'\) : ''\) \|\| error \|\| geoError \|\| \(placesError \? t\.msg\('data_unavailable'\) : ''\)\} className=\{className\}>/);
  assert.match(src, /<PlaceInput field=\{field\} value=\{value\} onChange=\{onChange\} error=\{error\} places=\{ctx\.places\} placesError=\{ctx\.placesError\} t=\{t\} className=\{rowClass\} \/>/);
});

// Server render, as the page sends it. Runs when the dev dependencies are installed.
let renderTool = null;
try {
  const req = createRequire(ROOT + 'package.json');
  const esbuild = req('esbuild');
  const out = esbuild.buildSync({
    stdin: { contents: "export { default as EngineTool } from './components/toolkit/engine/EngineTool.jsx';", resolveDir: ROOT, loader: 'jsx' },
    bundle: true, platform: 'node', format: 'cjs', jsx: 'automatic', packages: 'external', loader: { '.jsx': 'jsx', '.js': 'jsx' }, write: false, logLevel: 'silent',
  });
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', out.outputFiles[0].text)(mod, mod.exports, req);
  const { renderToString } = req('react-dom/server');
  const { createElement } = req('react');
  renderTool = (props) => renderToString(createElement(mod.exports.EngineTool, props));
} catch (err) {
  renderTool = null;
  console.log('# EngineTool render check skipped (dev dependencies not installed): ' + err.message);
}

test('the place chosen is drawn over its field and wraps; the field shows its own text while the reader types', () => {
  const place = src.slice(src.indexOf('function PlaceInput('), src.indexOf('function ', src.indexOf('function PlaceInput(') + 10));
  assert.match(place, /const \[focused, setFocused\] = useState\(false\);\n  const drawn = !focused && q !== '';/);
  assert.match(place, /<div className=\{drawn \? 'tk-place-field is-drawn' : 'tk-place-field'\}>/);
  assert.match(place, /onFocus=\{\(e\) => \{ e\.target\.select\(\); setOpen\(true\); setFocused\(true\); \}\}/);
  assert.match(place, /onBlur=\{\(\) => \{ setFocused\(false\); setTimeout\(\(\) => setOpen\(false\), 150\); \}\}/);
  assert.match(place, /\{drawn \? <span className="tk-place-text" aria-hidden="true">\{q\}<\/span> : null\}/);
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.match(rules, /\.tk-place-field \{ display: grid; min-width: 0; \}/);
  assert.match(rules, /\.tk-place-field > input, \.tk-place-field > \.tk-place-text \{ grid-area: 1 \/ 1; \}/);
  assert.match(rules, /\.tk \.tk-place-field\.is-drawn > input \{ height: auto; min-height: 48px; color: transparent; -webkit-text-fill-color: transparent; \}/);
  assert.match(rules, /^\.tk-place-text \{ align-self: center; min-width: 0; padding: 12px 15px; font-size: 1rem; font-weight: 500; line-height: 1\.3; color: var\(--ink\); overflow-wrap: anywhere; pointer-events: none; \}/m);
  assert.match(rules, /@media \(forced-colors: active\) \{\s*\.tk \.tk-place-field\.is-drawn > input \{ color: CanvasText; -webkit-text-fill-color: CanvasText; \}\s*\.tk-place-text \{ display: none; \}\s*\}/);
});

test('the drawn place field keeps the keyboard picker of Wave 13c: arrows, Enter, Escape and the active option', () => {
  const place = src.slice(src.indexOf('function PlaceInput('), src.indexOf('function ', src.indexOf('function PlaceInput(') + 10));
  const field = place.slice(place.indexOf("<div className={drawn ? 'tk-place-field is-drawn' : 'tk-place-field'}>"), place.indexOf('</div>', place.indexOf("<div className={drawn ? 'tk-place-field is-drawn'")));
  assert.ok(field.length > 0, 'the field wrapper');
  // The one input inside the wrapper is the combobox, with the keyboard handler and the active option.
  assert.equal((field.match(/<input/g) || []).length, 1);
  assert.match(field, /role="combobox"/);
  assert.match(field, /aria-activedescendant=\{current >= 0 \? optionId\(current\) : undefined\}/);
  assert.match(field, /onKeyDown=\{onKey\}/);
  // Text that finds nothing also lets the chosen place go (placeQuery in lib/tools-engine/places.js).
  assert.match(field, /onChange=\{\(e\) => \{ setQ\(e\.target\.value\); setOpen\(true\); setActive\(0\); release\(e\.target\.value\); \}\}/);
  // The list stays outside the wrapper, placed under the field by .tk-place.
  assert.ok(place.indexOf('<ul className="tk-place-list"') > place.indexOf("<div className={drawn ? 'tk-place-field is-drawn'"));
  assert.match(css, /^\.tk-place \{[^}]*position: relative;/m);
});

test('the server renders the text area and the date and time field on the whole row', { skip: !renderTool && 'dev dependencies not installed' }, () => {
  const cc = engineToolBySlug('character-counter');
  const a = renderTool({ slug: cc.slug, def: JSON.parse(JSON.stringify(cc)), initial: null });
  assert.match(a, /<div class="tk-field tk-wide"><label for="[^"]+">[^<]+<\/label><textarea [^>]*class="tk-dt tk-text-long" rows="4" autoComplete="off" maxLength="5000"/);
  const pk = engineToolBySlug('parking-cost-calculator');
  const b = renderTool({ slug: pk.slug, def: JSON.parse(JSON.stringify(pk)), initial: null });
  assert.equal((b.match(/<div class="tk-field tk-wide"><label for="[^"]+">[^<]+<\/label><input [^>]*class="tk-dt" type="datetime-local"/g) || []).length, 2);
  // The airports of the flight distance calculator: whole row, the place drawn over the field.
  const fd = engineToolBySlug('flight-distance-calculator');
  const c = renderTool({ slug: fd.slug, def: JSON.parse(JSON.stringify(fd)), initial: null });
  const jfk = 'JFK · John F. Kennedy International Airport (US)';
  assert.ok(c.includes(`<div class="tk-place-field is-drawn"><input id=`), 'drawn place field');
  assert.ok(c.includes(`value="${jfk}"/><span class="tk-place-text" aria-hidden="true">${jfk}</span></div>`), 'the label over the field');
  assert.equal((c.match(/<div class="tk-field tk-wide"><label for="[^"]+">[^<]+<\/label><div class="tk-place">/g) || []).length, 2);
});
