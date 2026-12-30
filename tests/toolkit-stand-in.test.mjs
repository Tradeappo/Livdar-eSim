// A tool whose defaults are the reader's own date, time or zone (browserDefaults)
// is rendered on the server for a stand-in (STAND_IN: 1 January 2026, 09:00, UTC)
// and stays hidden until the browser sets its own values. Those stand-in results
// were page text: a crawler without JavaScript read "ISO week number: 1" or
// "Next clock change: Not applicable" as the page's answer. They are now drawn
// by CSS from an attribute (StandIn), so the hidden box keeps its exact room and
// nothing moves when the real values arrive, but no stand-in value is page text.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ENGINE_TOOLS } from '../lib/tools-engine/tools.js';
import { STAND_IN, browserDefaults } from '../lib/tools-engine/form-state.js';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const engine = read('../components/toolkit/engine/EngineTool.jsx');
const view = engine.slice(engine.indexOf('function ResultView('), engine.indexOf('const newSeed ='));
const ui = read('../components/toolkit/ui.jsx');
const compare = read('../components/toolkit/CurrencyCompare.jsx');
const css = read('../app/toolkit.css');
const moving = read('../components/toolkit/tools/MovingChecklistTool.jsx');

test('the stand-in is still the one the server renders for', () => {
  assert.equal(STAND_IN.today, '2026-01-01');
  assert.equal(STAND_IN.localZone, 'UTC');
  const dynamic = ENGINE_TOOLS.filter((t) => t.slug && browserDefaults(t));
  assert.ok(dynamic.length >= 40, `${dynamic.length} tools default to the reader's date, time or zone`);
});

test('StandIn draws its text from an attribute and has no text of its own', () => {
  assert.match(ui, /export function StandIn\(\{ text \}\) \{\n {2}return <span className="tk-standin" data-v=\{text\} \/>;\n\}/);
  assert.match(css, /\.tk-standin::before \{ content: attr\(data-v\); \}/);
  // A stat keeps its width class from the value, so the tile has the same size.
  assert.match(ui, /export function Stat\(\{ label, value, sub, tone, big, blank = false \}\)/);
  assert.match(ui, /wideValue\(value\)/);
  assert.match(ui, /\{blank \? <StandIn text=\{value\} \/> : value\}/);
});

test('every value of a result goes through StandIn while the box waits', () => {
  assert.match(engine, /const blank = !settled \|\| \(holding && browserDefaults\(tool\)\);/);
  assert.match(engine, /<ResultView tool=\{tool\} result=\{shownResult\} t=\{t\} hidden=\{holding\} blank=\{blank\}[^>]*\/>/);
  assert.match(engine, /<CurrencyCompare [^>]*hidden=\{holding\} blank=\{blank\} \/>/);
  assert.match(view, /const show = \(text\) => \(blank \? <StandIn text=\{text\} \/> : text\);/);
  // The headline and every stat, each line amount, table cell, warning and assumption.
  assert.equal((view.match(/<Stat /g) || []).length, (view.match(/<Stat [^>]*blank=\{blank\}/g) || []).length);
  assert.match(view, /<strong>\{show\(formatValue\('money', l\.amount, opts\)\)\}<\/strong>/);
  // Table cells are drawn by ResultTable, which every table of the result gets show from.
  const table = engine.slice(engine.indexOf('function ResultTable('), engine.indexOf('function FigureView('));
  assert.match(table, /<td key=\{c\.path\}>\{show\(/);
  assert.ok((view.match(/<ResultTable /g) || []).length > 0);
  assert.equal((view.match(/<ResultTable /g) || []).length, (view.match(/<ResultTable [^>]*show=\{show\}/g) || []).length);
  assert.match(view, /<Notice key=\{w\} tone="warn">\{show\(/);
  assert.match(view, /<li key=\{a\}>\{show\(t\.asm\(a\)\)\}<\/li>/);
  assert.match(compare, /\{blank \? <StandIn text=\{formatMoney\(r\.value, r\.currency, \{ locale: localeOf\(r\.currency\) \}\)\} \/> : formatMoney\(r\.value, r\.currency, \{ locale: localeOf\(r\.currency\) \}\)\}/);
});

test('the moving checklist draws its stand-in dates too', () => {
  // Its first render is for a stand-in day 70 days before the move: the same counts and
  // statuses as the reader's, but dates in 2026 that are not theirs.
  assert.match(moving, /const STAND_IN_TODAY = '2026-01-01';/);
  assert.match(moving, /const day = \(iso\) => \(settled \? formatDate\(iso\) : <StandIn text=\{formatDate\(iso\)\} \/>\);/);
  const jsx = moving.slice(moving.indexOf('return ('));
  assert.equal((jsx.match(/formatDate\(/g) || []).length, 0, 'every date in the markup goes through day()');
  assert.equal((jsx.match(/\bday\(/g) || []).length, 3);
});
