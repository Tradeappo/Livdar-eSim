import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// The place picker (airports and cities) must work without a mouse: a WAI-ARIA combobox whose
// listbox options are reached with the arrow keys, taken with Enter and closed with Escape.
const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const engine = read('../components/toolkit/engine/EngineTool.jsx');
const start = engine.indexOf('function PlaceInput(');
const place = engine.slice(start, engine.indexOf('\n}\n', start));

test('the place picker can be used with the keyboard', () => {
  assert.ok(start > 0);
  for (const key of ['ArrowDown', 'ArrowUp', 'Enter', 'Escape']) assert.ok(place.includes(`e.key === '${key}'`), key);
  assert.match(place, /onKeyDown=\{onKey\}/);
  assert.match(place, /isComposing/, 'Enter while composing (Japanese, Korean input) must not pick a place');
});

test('the highlighted option is announced and shown', () => {
  assert.match(place, /aria-activedescendant=\{current >= 0 \? optionId\(current\) : undefined\}/);
  assert.match(place, /id=\{optionId\(i\)\}/);
  assert.match(place, /aria-selected=\{i === current\}/);
  assert.match(place, /className=\{i === current \? 'is-active' : undefined\}/);
  assert.match(read('../app/toolkit.css'), /\.tk-place-list li\.is-active\s*\{[^}]*background/);
});
