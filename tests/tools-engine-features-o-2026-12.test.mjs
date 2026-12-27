// Features added to existing tools (December 2026, group o): results that can be
// read or used at a glance (a colour picker, every row of Pascal's triangle, a
// solved triangle, a bingo board, charts and a timeline). Each test checks the
// new output against values worked out by hand, from an official table or by a
// second method, and that the default run keeps its headline and stats.
import test from 'node:test';
import assert from 'node:assert/strict';
import { figureModel, figure, FIG_W } from '../lib/tools-engine/figure.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { formatValue } from '../lib/tools-engine/format.js';

const tool = (slug) => engineToolBySlug(slug);
const run = (slug, input = {}) => {
  const t = tool(slug);
  const r = runTool(t, { ...resolveDefaults(t, { today: '2026-12-27', localZone: 'UTC' }), ...input });
  assert.equal(r.ok, true, `${slug} ${r.errorCode}`);
  return r;
};
const near = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `${a} is not ${b} (tolerance ${tol})`);
const en = (format, v) => formatValue(format, v, { currency: 'EUR' });
// The x and y coordinates of the absolute points of a path made of M and L commands.
const points = (d) => [...d.matchAll(/[ML](-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g)].map((m) => [Number(m[1]), Number(m[2])]);
const extent = (d) => {
  const p = points(d);
  const xs = p.map((q) => q[0]); const ys = p.map((q) => q[1]);
  return { w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys), x: (Math.max(...xs) + Math.min(...xs)) / 2 };
};

// ---- A wide figure (output.figure.wide) --------------------------------------------------------------

test('figure model: a wide figure keeps one px per unit and grows its box; other figures keep theirs', () => {
  // 40 boxes of 20 units side by side: 800 units, far wider than the 280 px box.
  const row = (opts = {}) => figure({ shapes: Array.from({ length: 40 }, (_, i) => ({ type: 'rect', at: [i * 20, 0], w: 18, h: 18, style: 'muted' })), ...opts });
  const plain = figureModel({ label: 'Boxes', ratio: [4, 3] }, row(), en);
  assert.equal(plain.w, FIG_W);
  assert.equal(plain.wide, undefined);
  const spec = { label: 'Boxes', ratio: [4, 3], wide: true, words: { scroll: 'Scroll sideways' } };
  const m = figureModel(spec, row({ focus: [0, 9] }), en);
  assert.equal(m.wide, true);
  // 39 x 20 + 18 = 798 units at 1 px each, the 2 px kept round every corner,
  // the box padding (4 px a side) and one px of rounding: 798 + 4 + 8 + 1.
  assert.equal(m.w, 811);
  assert.equal(m.h, FIG_W * 3 / 4); // never shorter than the box of its ratio
  const first = extent(m.shapes[0].d);
  near(first.w, 18, 0.11); near(first.h, 18, 0.11); // one px per unit
  // The focus is the left edge of the first box (x = 0), as a share of the width.
  const left = Math.min(...points(m.shapes[0].d).map((q) => q[0]));
  near(m.focus, (left / m.w) * 100, 0.02);
  assert.equal(m.note, 'Scroll sideways');
  // A least scale of 2: twice the size.
  const two = figureModel(spec, row({ minScale: 2 }), en);
  near(extent(two.shapes[0].d).w, 36, 0.11);
  assert.equal(two.focus, 50); // no focus given: the middle
  // A wide figure that fits its box is drawn as any other figure.
  const small = figure({ shapes: [{ type: 'rect', at: [0, 0], w: 10, h: 10, style: 'muted' }] });
  assert.deepEqual(figureModel(spec, small, en), figureModel({ label: 'Boxes', ratio: [4, 3] }, small, en));
});
