import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Browser sweep b1 (28.12): after six currency lines the "Add a currency" list
// stayed enabled and a choice did nothing, and no line could be removed. The
// list now hides at six, and every line has a remove button in each language.
const src = readFileSync(new URL('../components/toolkit/CurrencyCompare.jsx', import.meta.url), 'utf8');

test('the add list hides once six currencies are shown', () => {
  assert.match(src, /const MAX_TARGETS = 6;/);
  assert.match(src, /addable\.length && targets\.length < MAX_TARGETS \?/);
  assert.doesNotMatch(src, /slice\(0, 6\)/);
});

test('every line can be removed, with a label in each of the ten languages', () => {
  assert.match(src, /className="tk-fx-remove" aria-label=\{`\$\{w\.remove\} \$\{r\.currency\}`\}/);
  assert.match(src, /const remove = \(c\) => save\(targets\.filter\(\(t\) => t !== c\)\);/);
  const langs = [...src.matchAll(/^  ([a-z]{2}): \{ ecb:/gm)].map((m) => m[1]);
  assert.equal(langs.length, 10);
  const removes = [...src.matchAll(/remove: '([^']+)'/g)].map((m) => m[1]);
  assert.equal(removes.length, 10);
  assert.equal(new Set(removes).size, 10, 'a remove label is a copy of another language');
});

test('the remove button has a touch target of at least 24 px', () => {
  const css = readFileSync(new URL('../app/toolkit.css', import.meta.url), 'utf8');
  assert.match(css, /\.tk-fx-remove \{ min-width: 24px; min-height: 24px;/);
});
