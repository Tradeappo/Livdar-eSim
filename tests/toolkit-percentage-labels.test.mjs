// Percentage calculator: the two fields were labelled "A" and "B" in every
// question, and their roles swap ("B plus A%" takes the percent first), so a
// reader typed 80 + 15% backwards. Each field now says what it means in the
// question chosen, with a % sign on the percent, in every language.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool } from '../lib/tools-engine/run.js';
import { labelInState } from '../lib/tools-engine/mode-labels.js';
import { localizeTool, LOCALIZED_PAGES } from '../lib/tools-engine/i18n/index.js';

const tool = engineToolBySlug('percentage-calculator');
const MODES = tool.inputs.find((f) => f.name === 'mode').options.map((o) => o.value);
const drawn = (t, mode) => Object.fromEntries(t.inputs.filter((f) => f.name !== 'mode').map((f) => { const g = labelInState(f, { mode }); return [f.name, [g.label, g.suffix || '']]; }));

test('percentage: each field is named by its role in the question chosen', () => {
  assert.deepEqual(drawn(tool, 'of'), { a: ['Percent (A)', '%'], b: ['Of the number (B)', ''] });
  assert.deepEqual(drawn(tool, 'whatPct'), { a: ['Part (A)', ''], b: ['Whole (B)', ''] });
  assert.deepEqual(drawn(tool, 'whole'), { a: ['Part (A)', ''], b: ['Percent (B)', '%'] });
  assert.deepEqual(drawn(tool, 'change'), { a: ['From (A)', ''], b: ['To (B)', ''] });
  assert.deepEqual(drawn(tool, 'add'), { a: ['Percent to add (A)', '%'], b: ['Starting number (B)', ''] });
  assert.deepEqual(drawn(tool, 'subtract'), { a: ['Percent to take off (A)', '%'], b: ['Starting number (B)', ''] });
  // The % sign sits on the field that holds the percent, and only there.
  for (const mode of MODES) {
    const d = drawn(tool, mode);
    const pct = Object.values(d).filter(([l, s]) => s === '%').length;
    assert.equal(pct, ['whatPct', 'change'].includes(mode) ? 0 : 1, mode);
  }
});

test('percentage: the labels change nothing in the answer', () => {
  const r = runTool(tool, { mode: 'add', a: 15, b: 80 }, {});
  assert.equal(r.values.headline.n, 92);
  assert.equal(labelInState(tool.inputs[1], { mode: 'add' }).default, 15);
  // A field without modeLabels, or a state without the mode, keeps its own label.
  assert.equal(labelInState({ name: 'x', label: 'X' }, { mode: 'add' }).label, 'X');
  assert.equal(labelInState(tool.inputs[1], null).label, 'A');
});

test('percentage: every localized page has its own word for each field in each question', () => {
  const pages = LOCALIZED_PAGES.filter((p) => p.enSlug === 'percentage-calculator');
  assert.ok(pages.length >= 9, String(pages.length));
  for (const p of pages) {
    const t = localizeTool(tool, p.lang);
    for (const mode of MODES) {
      const d = drawn(t, mode);
      const en = drawn(tool, mode);
      for (const k of ['a', 'b']) {
        assert.notEqual(d[k][0], en[k][0], `${p.lang} ${mode} ${k} is still English`);
        assert.match(d[k][0], k === 'a' ? /A/ : /B/, `${p.lang} ${mode} ${k} names its letter`);
        assert.equal(d[k][1], en[k][1], `${p.lang} ${mode} ${k} suffix`);
      }
    }
  }
});

test('percentage: the form draws the labels of the mode it is in', () => {
  const src = readFileSync(new URL('../components/toolkit/engine/EngineTool.jsx', import.meta.url), 'utf8');
  assert.match(src, /filter\(\(f\) => !f\.advanced && shown\(f\)\)\.map\(\(f\) => labelInState\(f, state, t\.lang\)\)/);
});
