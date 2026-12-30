// The option chosen in a select is drawn over the select and wraps onto a second line where the
// select is too narrow for it: on a phone a select of 306 px cut "Start and end velocity (constant
// acceleration)" (349 px) or "Metric: lengths in metres, thickness and diameters in centimetres", and
// a select cannot wrap its own text. The select stays the control: it takes the clicks, the focus and
// the keyboard, the phone opens its own list of options, and screen readers read the select (the
// drawn text is aria-hidden). In forced colours the select shows its own text again.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const ROOT = new URL('../', import.meta.url).pathname;
const ui = readFileSync(new URL('../components/toolkit/ui.jsx', import.meta.url), 'utf8');
const css = readFileSync(new URL('../app/toolkit.css', import.meta.url), 'utf8');

test('Select draws the option chosen over the select, hidden from screen readers', () => {
  const sel = ui.slice(ui.indexOf('export function Select('), ui.indexOf('export function Segmented('));
  assert.match(sel, /const chosen = options\.find\(\(o\) => String\(o\.value\) === String\(value\)\) \|\| options\[0\];/);
  assert.match(sel, /<div className="tk-select">\n\s*<select id=\{id\} name=\{name\} value=\{value\} aria-describedby=\{describedBy\} onChange=\{\(e\) => onChange\(e\.target\.value\)\}>/);
  assert.match(sel, /<span className="tk-select-text" aria-hidden="true">\{chosen \? chosen\.label : ''\}<\/span>/);
});

test('the CSS stacks the text over the select, which grows with it and keeps the clicks', () => {
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.match(rules, /\.tk-select \{ display: grid; min-width: 0; \}/);
  assert.match(rules, /\.tk-select > select, \.tk-select > \.tk-select-text \{ grid-area: 1 \/ 1; \}/);
  assert.match(rules, /\.tk \.tk-select > select \{ height: auto; min-height: 48px; color: transparent; -webkit-text-fill-color: transparent; \}/);
  // The list of options keeps its text colour (Firefox draws options in the select's colour).
  assert.match(rules, /\.tk \.tk-select > select option \{ color: var\(--ink\); -webkit-text-fill-color: var\(--ink\); \}/);
  const text = rules.match(/^\.tk-select-text \{([^}]*)\}/m)[1];
  for (const d of ['pointer-events: none', 'overflow-wrap: anywhere', 'align-self: center', 'font-size: 1rem', 'font-weight: 500', 'color: var(--ink)']) assert.ok(text.includes(d), d);
  // Placed where the select draws its own text: 1 px border and 14 px padding on the left, 36 px on the right for the arrow.
  assert.ok(text.includes('padding: 12px 37px 12px 15px'));
  assert.match(rules, /@media \(forced-colors: active\) \{\n\s*\.tk \.tk-select > select \{ color: CanvasText; -webkit-text-fill-color: CanvasText; \}\n\s*\.tk-select-text \{ display: none; \}\n\}/);
});

// Server render of Select, as the page sends it. Runs when the dev dependencies are installed.
let render = null;
try {
  const req = createRequire(ROOT + 'package.json');
  const esbuild = req('esbuild');
  const out = esbuild.buildSync({
    stdin: { contents: "export { Select } from './components/toolkit/ui.jsx';", resolveDir: ROOT, loader: 'jsx' },
    bundle: true, platform: 'node', format: 'cjs', jsx: 'automatic', packages: 'external', loader: { '.jsx': 'jsx', '.js': 'jsx' }, write: false, logLevel: 'silent',
  });
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', out.outputFiles[0].text)(mod, mod.exports, req);
  const { renderToStaticMarkup } = req('react-dom/server');
  const { createElement } = req('react');
  render = (props) => renderToStaticMarkup(createElement(mod.exports.Select, { label: 'Work it out from', onChange: () => {}, ...props }));
} catch (err) {
  render = null;
  console.log('# Select render check skipped (dev dependencies not installed): ' + err.message);
}

test('the server renders the option chosen, or the first one when the value is not an option', { skip: !render && 'dev dependencies not installed' }, () => {
  const options = [{ value: 'dt', label: 'Displacement (distance) and time' }, { value: 'accel', label: 'Start and end velocity (constant acceleration)' }];
  const a = render({ value: 'accel', options, name: 'mode' });
  assert.match(a, /<div class="tk-select"><select [^>]*name="mode"[^>]*>/);
  assert.match(a, /<span class="tk-select-text" aria-hidden="true">Start and end velocity \(constant acceleration\)<\/span><\/div>/);
  // Numbers and strings compare as the select does (a value of 2 picks the option "2").
  assert.match(render({ value: 2, options: [{ value: '1', label: 'One' }, { value: '2', label: 'Two' }] }), /aria-hidden="true">Two<\/span>/);
  assert.match(render({ value: 'none', options }), /aria-hidden="true">Displacement \(distance\) and time<\/span>/);
  assert.match(render({ value: '', options: [] }), /aria-hidden="true"><\/span>/);
});
