// Labelled figures for engine tools (output.figure, lib/tools-engine/figure.js)
// and the tools that draw one. Expected values are worked out independently
// of the engines: by hand from the formulas named in each test, or from the
// result's own numbers where the figure must agree with them.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { figureModel, figure, figLabel, sideLabels, cornerLabels, FIG_W, STYLES, textWidth } from '../lib/tools-engine/figure.js';
import { PAGE_TOOLS } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { formatValue } from '../lib/tools-engine/format.js';
import { LOCALIZED_FORMATS } from '../lib/tools-engine/i18n/format.js';
import { LOCALE_PACKS, localizeTool } from '../lib/tools-engine/i18n/index.js';
import { PH_BAND_HEX } from '../lib/tools-engine/families/physics/engines.js';
import { toneSchedule, TONE_DELAY_MS } from '../lib/tools-engine/tones.js';
import { placeIndex, searchPlaces } from '../lib/tools-engine/places.js';

const fmtIn = (locale) => (format, v) => formatValue(format, v, { currency: 'EUR', locale });
const en = fmtIn(undefined);
// Every number of an SVG path.
const nums = (d) => (d.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
// The x and y coordinates of the absolute points of a path made of M and L commands.
const points = (d) => [...d.matchAll(/[ML](-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g)].map((m) => [Number(m[1]), Number(m[2])]);

const SPEC = { label: 'A square', ratio: [4, 3], words: { side: 'Side', toScale: 'Drawn to scale' } };
const square = () => figure({
  shapes: [{ type: 'polygon', points: [[0, 0], [10, 0], [10, 10], [0, 10]], style: 'outline' }],
  labels: [figLabel([5, 0], 's', null, { word: 'side', value: { n: 10, u: 'cm' }, format: 'qty' })],
  note: 'toScale',
});

test('figure model: null without a spec, data or shapes', () => {
  assert.equal(figureModel(null, square(), en), null);
  assert.equal(figureModel(SPEC, null, en), null);
  assert.equal(figureModel(SPEC, { labels: [] }, en), null);
  assert.equal(figureModel(SPEC, { shapes: [] }, en), null);
});

test('figure model: deterministic, finite, inside its box, scaled the same in x and y', () => {
  const a = figureModel(SPEC, square(), en);
  const b = figureModel(SPEC, square(), en);
  assert.deepEqual(a, b);
  assert.equal(a.w, FIG_W);
  assert.equal(a.h, FIG_W * 3 / 4);
  const ps = points(a.shapes[0].d);
  assert.equal(ps.length, 4);
  for (const [x, y] of ps) {
    assert.ok(Number.isFinite(x) && Number.isFinite(y));
    assert.ok(x >= 0 && x <= a.w && y >= 0 && y <= a.h, `${x} ${y}`);
  }
  // A square stays a square: equal sides on screen (to a tenth of a unit).
  const xs = ps.map((p) => p[0]); const ys = ps.map((p) => p[1]);
  assert.ok(Math.abs((Math.max(...xs) - Math.min(...xs)) - (Math.max(...ys) - Math.min(...ys))) <= 0.2);
  // y up in the engine: the point (0, 10) is drawn above (0, 0).
  assert.ok(ps[3][1] < ps[0][1]);
  // The label below the bottom side, its text from the words and the value.
  assert.equal(a.labels.length, 1);
  assert.equal(a.labels[0].text, 'Side: 10 cm');
  assert.equal(a.labels[0].dir, 's');
  assert.equal(a.caption, 'A square');
  assert.equal(a.note, 'Drawn to scale');
  assert.equal(a.aria, 'A square. Drawn to scale. Side: 10 cm');
});

test('figure model: numbers in the page format, words and punctuation of the page language', () => {
  const data = figure({
    shapes: [{ type: 'line', from: [0, 0], to: [12.5, 0] }],
    labels: [
      figLabel([6.25, 0], 's', 'a', { value: { n: 12.5, u: 'cm' }, format: 'qty' }),
      figLabel([0, 0], 'n', null, { word: 'side', value: 1234.5, format: 'num1' }),
    ],
  });
  const de = figureModel({ ...SPEC, words: { side: 'Seite' } }, data, fmtIn('de'), 'de');
  assert.deepEqual(de.labels.map((l) => l.text), ['a = 12,5 cm', 'Seite: 1.234,5']);
  const fr = figureModel({ ...SPEC, words: { side: 'Côté' } }, data, fmtIn('fr'), 'fr');
  assert.match(fr.labels[1].text, /^Côté\u202f: 1\u202f234,5$/);
  const ja = figureModel({ ...SPEC, label: '正方形', words: { side: '辺' } }, data, fmtIn('ja'), 'ja');
  assert.equal(ja.aria, '正方形。a = 12.5 cm、辺：1,234.5');
});

test('figure model: colours only from app/toolkit.css; a fill must be six hex digits', () => {
  const css = fs.readFileSync(new URL('../app/toolkit.css', import.meta.url), 'utf8').toLowerCase();
  for (const st of Object.values(STYLES)) for (const c of [st.stroke, st.fill].filter(Boolean)) assert.ok(css.includes(c), c);
  const data = (fill) => figure({ shapes: [{ type: 'rect', at: [0, 0], w: 4, h: 2, style: 'swatch', fill }] });
  assert.equal(figureModel(SPEC, data('#1E90FF'), en).shapes[0].fill, '#1E90FF');
  for (const bad of ['red', '#12345', '#1234567', 'url(#x)', '#12345g', '" onload="x']) assert.equal(figureModel(SPEC, data(bad), en).shapes[0].fill, 'none', bad);
});

test('figure model: a label that would cover a line or another label takes a free place', () => {
  // A label asked for at the middle of a horizontal line, to the east: its box
  // would sit on the line, so it moves above or below it.
  const data = figure({
    shapes: [{ type: 'line', from: [0, 0], to: [10, 0] }, { type: 'line', from: [5, -5], to: [5, 5] }],
    labels: [figLabel([3, 0], 'e', 'x')],
  });
  const m = figureModel(SPEC, data, en);
  assert.notEqual(m.labels[0].dir, 'e');
  // A fixed label keeps its place.
  const fixed = figureModel(SPEC, figure({ ...data, labels: [figLabel([3, 0], 'e', 'x', { fixed: true })] }), en);
  assert.equal(fixed.labels[0].dir, 'e');
  // A label may cover the line it sits on (on), and an optional label that can
  // only sit over another one is left out of the drawing but not of the text alternative.
  const lineWith = (on) => figure({ shapes: [{ type: 'line', from: [0, 0], to: [10, 0] }], labels: [{ at: [5, 0], alts: [[5, 3]], dir: 'c', text: 'x', value: 1, format: 'num0', on }] });
  const tops = [lineWith(undefined), lineWith([[0, 0], [10, 0]])].map((d) => figureModel(SPEC, d, en).labels[0].top);
  assert.ok(tops[0] < tops[1], 'without on the label leaves the line; with on it stays on it');
  const crowd = figure({
    shapes: [{ type: 'rect', at: [0, 0], w: 1, h: 1 }],
    labels: [{ at: [0.5, 0.5], dir: 'c', text: 'first', fixed: true }, { at: [0.5, 0.5], dir: 'c', text: 'y', value: 2, format: 'num0', optional: true }],
  });
  const cm = figureModel(SPEC, crowd, en);
  assert.deepEqual(cm.labels.map((l) => l.text), ['first']);
  assert.match(cm.aria, /y = 2/);
});

test('figure model: a label beside a slanted side sits straight out from it, clear of the line', () => {
  // A side at 60° from (0, 0) to (5, 8.66); its outward normal (-0.866, 0.5) puts the label up
  // and to the left: the middle of the label lies on the normal through the anchor, and its
  // nearest corner (lower right) is the gap away from the side.
  const side = [[0, 0], [5, 5 * Math.sqrt(3)]];
  const data = figure({ shapes: [{ type: 'line', from: side[0], to: side[1] }], labels: [{ at: [2.5, 2.5 * Math.sqrt(3)], dir: [-Math.sqrt(3) / 2, 0.5], gap: 5, text: 'a', value: 10, format: 'num0' }] });
  const m = figureModel(SPEC, data, en);
  const l = m.labels[0];
  assert.equal(l.dir, 'c');
  // Offset (px, y down) along the normal: [-0.866, -0.5] times (gap + w/2 x 0.866 + h/2 x 0.5).
  assert.ok(l.dx < 0 && l.dy < 0);
  near(l.dy / l.dx, 0.5 / (Math.sqrt(3) / 2), 1e-2);
});

test('figure model: a narrow angle marked beside puts its label next to its arc, outside the angle', () => {
  // A 20° angle at (10, 0) between the level line to (0, 0) and the slope up to (0, 3.64);
  // beside the level side, the label sits under that side (y down positive), left of the corner.
  const data = figure({ shapes: [
    { type: 'line', from: [10, 0], to: [0, 0], style: 'guide' },
    { type: 'line', from: [10, 0], to: [0, 10 * Math.tan(20 * Math.PI / 180)] },
    { type: 'angle', at: [10, 0], from: [0, 0], to: [0, 10 * Math.tan(20 * Math.PI / 180)], near: true, beside: 'from', label: { value: 20, format: 'num0', style: 'small' } },
  ] });
  const m = figureModel(SPEC, data, en);
  const l = m.labels[0];
  assert.equal(l.dir, 'c');
  assert.ok(l.dx < 0, 'left of the corner');
  assert.ok(l.dy > 0, 'below the level side');
});

test('figure model: a count of a value reads "4 × 300 mm", both numbers in the page format', () => {
  const data = figure({ shapes: [{ type: 'line', from: [0, 0], to: [10, 0] }], labels: [{ at: [5, 0], dir: 'n', count: 1200, value: { n: 1500, u: 'mm' }, format: 'qty' }] });
  assert.equal(figureModel(SPEC, data, en).labels[0].text, '1,200 × 1,500 mm');
  assert.equal(figureModel(SPEC, data, fmtIn('de'), 'de').labels[0].text, '1.200 × 1.500 mm');
});

test('figure model: a label that prefers the inside does not shrink the drawing to clear a dashed line', () => {
  // The label's first place runs over the dashed line; the next free place sticks out on the
  // left. Kept inside, it stays over the dashed line and the axis keeps its length.
  const data = (inside) => figure({
    shapes: [{ type: 'line', from: [0, 0], to: [100, 0], style: 'thin' }, { type: 'line', from: [14, 0], to: [14, 40], style: 'dashed' }],
    labels: [
      { at: [0, 0], dir: 's', fixed: true, text: 'zero' }, { at: [100, 0], dir: 's', fixed: true, text: 'hundred' },
      { at: [10, 20], dir: 'ne', gap: 3, text: 'A rather long label here', ...(inside ? { inside: true } : {}) },
    ],
  });
  const span = (m) => m.labels.find((l) => l.text === 'hundred').left - m.labels.find((l) => l.text === 'zero').left;
  const kept = figureModel(SPEC, data(true), en); const free = figureModel(SPEC, data(false), en);
  assert.equal(kept.labels[2].dir, 'ne');
  assert.notEqual(free.labels[2].dir, 'ne');
  assert.ok(span(kept) > span(free) * 1.2);
});

test('figure model: soft areas have no outline and a label can be blue', () => {
  const data = figure({
    shapes: [{ type: 'polygon', points: [[0, 0], [4, 0], [0, 3]], style: 'tint' }, { type: 'polygon', points: [[0, 0], [-4, 0], [0, 3]], style: 'tint2' }],
    labels: [{ at: [0, 3], dir: 'n', text: 'Blue', style: 'blue' }],
  });
  const m = figureModel(SPEC, data, en);
  assert.deepEqual(m.shapes.slice(0, 2).map((x) => [x.stroke, x.fill, x.opacity]), [['none', '#3b5bdb', 0.12], ['none', '#087953', 0.14]]);
  assert.equal(m.labels[0].style, 'blue');
});

test('figure model: a symbol before a value, never a word', () => {
  const data = figure({
    shapes: [{ type: 'line', from: [0, 0], to: [10, 0] }],
    labels: [
      { at: [0, 0], dir: 'n', word: 'side', join: 'line', prefix: '× ', value: { n: 1000 }, format: 'qty' },
      { at: [10, 0], dir: 'n', prefix: '±', value: 0.05, format: 'pctSig' },
      { at: [5, 0], dir: 's', prefix: 'about ', value: 3, format: 'int' },
    ],
  });
  assert.deepEqual(figureModel(SPEC, data, en).labels.map((l) => l.text), ['Side\n× 1,000', '±0.05%', '3']);
  assert.equal(figureModel(SPEC, data, fmtIn('de'), 'de').labels[0].text, 'Side\n× 1.000');
});

test('tones: a sequence of tones and silences as start and end times', () => {
  // 100 ms units: a tone of 2 units, a silence of 1, a tone of 1: tones at 0 to 0.2 s and
  // 0.3 to 0.4 s, 0.4 s in all; entries that are not numbers or are 0 are skipped.
  const s = toneSchedule({ unitMs: 100, seq: [2, -1, 'x', 0, 1] });
  assert.equal(s.tones.length, 2);
  near(s.tones[0][0], 0); near(s.tones[0][1], 0.2); near(s.tones[1][0], 0.3); near(s.tones[1][1], 0.4); near(s.total, 0.4);
  assert.deepEqual(toneSchedule({ unitMs: -5, seq: [1] }), { tones: [], total: 0 });
  assert.deepEqual(toneSchedule(undefined), { tones: [], total: 0 });
  // The button's words are translated through the pack key `tones`.
  const src = fs.readFileSync(new URL('../lib/tools-engine/i18n/client.js', import.meta.url), 'utf8');
  assert.match(src, /pack key `tones`/);
});

test('tones: the press paints first and the audio is set up after it, within the gesture', () => {
  // Opening the audio device can hold the page; the press must paint before it (INP).
  // Safari and Firefox keep a press as the reader's gesture for timers under one second.
  assert.ok(TONE_DELAY_MS > 0 && TONE_DELAY_MS < 1000);
  const jsx = fs.readFileSync(new URL('../components/toolkit/engine/EngineTool.jsx', import.meta.url), 'utf8');
  const player = jsx.slice(jsx.indexOf('function TonePlayer'), jsx.indexOf('function ResultView'));
  const play = player.slice(player.indexOf('const play = '));
  assert.match(play, /setPlaying\(true\);\s*timer\.current = setTimeout\(start, TONE_DELAY_MS\)/);
  assert.doesNotMatch(play.slice(0, play.indexOf('};')), /new AC\(/);
  // Stop, a new result and leaving the page cancel a sound that has not started yet.
  assert.match(player.slice(player.indexOf('const stop = '), player.indexOf('useEffect(')), /clearTimeout\(timer\.current\)/);
  // No Web Audio API, no button (never a button that does nothing).
  assert.match(player, /if \(!tones\.length \|\| !canPlay\) return null;/);
});

test('figure model: white and black sample text for a colour swatch', () => {
  // On a swatch, sample text is pure white or pure black with no halo, the colours a contrast
  // ratio with white or black is worked out for.
  const d = figure({ shapes: [{ type: 'rect', at: [0, 0], w: 20, h: 10, style: 'swatch', fill: '#808080' }],
    labels: [{ at: [10, 7], dir: 'c', text: 'a', style: 'white' }, { at: [10, 3], dir: 'c', text: 'b', style: 'black' }] });
  assert.deepEqual(figureModel(SPEC, d, en).labels.map((l) => l.style), ['white', 'black']);
  const css = fs.readFileSync(new URL('../app/toolkit.css', import.meta.url), 'utf8');
  assert.match(css, /\.tk-engine-figure-label\.is-white \{ color: #ffffff; text-shadow: none; \}/);
  assert.match(css, /\.tk-engine-figure-label\.is-black \{ color: #000000; text-shadow: none; \}/);
});

test("figure model: a short dimension's label moves past its end when its middle is taken", () => {
  // A 4 mm dimension right after a 40 mm one in a drawing 300 wide: their labels, "40 mm" and
  // "4 mm", would overlap over the middles, so the short one sits in line past its far end.
  const mm = (n) => ({ value: { n, u: 'mm' }, format: 'qty' });
  const d = figure({ shapes: [{ type: 'rect', at: [0, -60], w: 300, h: 60, style: 'outline' },
    { type: 'dim', from: [0, 0], to: [40, 0], offset: 12, label: mm(40) },
    { type: 'dim', from: [40, 0], to: [44, 0], offset: 12, label: mm(4) }] });
  const m = figureModel(SPEC, d, en);
  const long = m.labels.find((l) => l.text === '40 mm'); const short = m.labels.find((l) => l.text === '4 mm');
  assert.equal(long.dir, 'n'); assert.equal(short.dir, 'c');
  const end = Math.max(...points(m.shapes[2].d).map((p) => p[0]));
  assert.ok((short.left * m.w) / 100 + short.dx > end + 10);
  // On its own, a dimension keeps its label over its middle.
  const alone = figureModel(SPEC, figure({ shapes: [{ type: 'dim', from: [0, 0], to: [44, 0], offset: 12, label: mm(44) }] }), en);
  assert.equal(alone.labels[0].dir, 'n');
});

test('figure model: a small drawing keeps its size when it has a largest scale', () => {
  const cell = (maxScale) => figure({ shapes: [{ type: 'rect', at: [0, 0], w: 20, h: 18, style: 'muted' }], maxScale });
  const width = (m) => { const xs = points(m.shapes[0].d).map((p) => p[0]); return Math.max(...xs) - Math.min(...xs); };
  near(width(figureModel(SPEC, cell(1.5), en)), 30);
  assert.ok(width(figureModel(SPEC, cell(), en)) > 200);
});

test('figure model: a label with a leader gets a thin line from the point it names', () => {
  const data = figure({ shapes: [{ type: 'line', from: [0, 0], to: [10, 0] }], labels: [{ at: [5, -3], dir: 's', text: 'x', value: 1, format: 'num0', leader: [5, 0], fixed: true }] });
  const m = figureModel(SPEC, data, en);
  assert.equal(m.shapes.length, 2);
  assert.equal(m.shapes[0].stroke, STYLES.guide.stroke);
  assert.match(m.shapes[0].d, /^M[\d.]+ [\d.]+L[\d.]+ [\d.]+$/);
});

test('figure model: a reflex angle is marked the long way round', () => {
  // The corner (0, 0) between rays to (1, 0) and (0, 1): 90° one way, 270° the other.
  const arc = (reflex) => figureModel(SPEC, figure({ shapes: [{ type: 'angle', at: [0, 0], from: [1, 0], to: [0, 1], reflex, style: 'thin' }] }), en).shapes[0].d;
  assert.match(arc(false), /A[\d.]+ [\d.]+ 0 0 0 /);
  assert.match(arc(true), /A[\d.]+ [\d.]+ 0 1 0 /);
});

test('figure model: helpers push side labels outwards and corner names away from the centre', () => {
  const tri = [[0, 0], [4, 0], [0, 3]];
  const sides = sideLabels(tri, [{ text: 'a' }, { text: 'b' }, { text: 'c' }]);
  // Anticlockwise triangle: the bottom side's label points down, the left side's left.
  assert.deepEqual(sides[0].dir, [0, -1]);
  assert.deepEqual(sides[2].dir, [-1, 0]);
  assert.deepEqual(sides[0].at, [2, 0]);
  const corners = cornerLabels(tri, ['A', 'B', 'C']);
  assert.ok(corners[0].dir[0] < 0 && corners[0].dir[1] < 0);
  assert.ok(textWidth('8888') > textWidth('iiii'));
});

test('figure words: localizeTool translates the caption and words from the pack key figure', () => {
  const slug = Object.keys(LOCALE_PACKS.de.tools).find((s) => !LOCALE_PACKS.de.tools[s].auto && PAGE_TOOLS.some((t) => t.slug === s));
  const base = { ...PAGE_TOOLS.find((t) => t.slug === slug) };
  base.output = { ...base.output, figure: { label: 'The shape', ratio: [4, 3], words: { side: 'Side', toScale: 'Drawn to scale' } } };
  const entry = LOCALE_PACKS.de.tools[slug];
  entry.figure = { label: 'Die Form', words: { side: 'Seite' } };
  try {
    const t = localizeTool(base, 'de');
    assert.equal(t.output.figure.label, 'Die Form');
    assert.equal(t.output.figure.words.side, 'Seite');
    // A word the pack does not name stays in English (the completeness test
    // in tools-engine-i18n.test.mjs requires all of them for a published page).
    assert.equal(t.output.figure.words.toScale, 'Drawn to scale');
    assert.deepEqual(t.output.figure.ratio, [4, 3]);
  } finally {
    delete entry.figure;
  }
});

// Every tool with a figure: on its defaults and on each worked example the
// figure is plain data, each word it writes is one of output.figure.words
// (so a localized page can translate it), each number has a localized format,
// and the model draws it inside its box with a text alternative.
const FIGURE_TOOLS = PAGE_TOOLS.filter((t) => t.output?.figure);
// A tool with a place input runs with the place index, and its worked examples
// name places by airport code or city, as the page resolves them (examples.js).
const PLACES = placeIndex(JSON.parse(fs.readFileSync(new URL('../public/toolkit/data/places.json', import.meta.url), 'utf8')));
const placeOf = (v) => (typeof v === 'string' ? PLACES.get(v.toUpperCase()) || searchPlaces(PLACES, v, { limit: 1, kinds: ['city'] })[0] || null : v);
function runs(tool) {
  const d = resolveDefaults(tool, { today: '2026-12-27', localZone: 'UTC' });
  const input = (e) => Object.fromEntries(Object.entries(e.input).map(([k, v]) => [k, tool.inputs.find((f) => f.name === k)?.type === 'place' ? placeOf(v) : v]));
  return [d, ...(tool.examples || []).map((e) => ({ ...d, ...input(e) }))].map((raw) => runTool(tool, raw, { places: PLACES }));
}
test('every figure: plain data, declared words, localized formats, drawn inside its box', () => {
  for (const tool of FIGURE_TOOLS) {
    const words = tool.output.figure.words || {};
    assert.ok(tool.output.figure.label, `${tool.slug} caption`);
    for (const r of runs(tool)) {
      assert.equal(r.ok, true, `${tool.slug} ${r.errorCode}`);
      const data = r.values[tool.output.figure.path || 'figure'];
      if (data == null) continue;
      assert.deepEqual(JSON.parse(JSON.stringify(data)), data, `${tool.slug} plain data`);
      const items = [...(data.labels || []), ...(data.aria || []), ...data.shapes.map((s) => s.label).filter(Boolean)];
      for (const l of items) {
        if (l.word != null) assert.ok(words[l.word], `${tool.slug} word ${l.word}`);
        if (l.value != null) assert.ok(LOCALIZED_FORMATS.includes(l.format || 'num2'), `${tool.slug} format ${l.format}`);
        if (l.text != null) assert.ok(!/[a-z]{3,}/i.test(l.text) || /^[A-Za-z]$/.test(l.text), `${tool.slug} text "${l.text}" should be a word key`);
      }
      if (data.note) assert.ok(words[data.note], `${tool.slug} note ${data.note}`);
      const m = figureModel(tool.output.figure, data, (f, v) => formatValue(f, f === 'term' ? (tool.terms?.[v] ?? v) : v, { currency: 'EUR' }), 'en');
      assert.ok(m, `${tool.slug} model`);
      for (const s of m.shapes) for (const n of nums(s.d)) assert.ok(Number.isFinite(n), `${tool.slug} path`);
      for (const p of m.shapes.flatMap((s) => points(s.d))) assert.ok(p[0] >= -1 && p[0] <= m.w + 1 && p[1] >= -1 && p[1] <= m.h + 1, `${tool.slug} point ${p} outside ${m.w}x${m.h}`);
      assert.ok(m.aria.startsWith(tool.output.figure.label), `${tool.slug} aria`);
    }
  }
});

// ---- The tools ------------------------------------------------------------------------------------------

const tool = (slug) => PAGE_TOOLS.find((t) => t.slug === slug);
const run = (slug, input = {}) => {
  const t = tool(slug);
  const r = runTool(t, { ...resolveDefaults(t, { today: '2026-12-27', localZone: 'UTC' }), ...input });
  assert.equal(r.ok, true, `${slug} ${r.errorCode}`);
  return r;
};
const shape = (fig, type, style) => fig.shapes.find((s) => s.type === type && (!style || s.style === style));
const labelOf = (fig, text) => [...fig.labels, ...fig.shapes.map((s) => s.label).filter(Boolean)].find((l) => l.text === text || l.word === text);
const near = (a, b, eps = 1e-3) => assert.ok(Math.abs(a - b) <= eps, `${a} vs ${b}`);
const nearPt = (p, q, eps = 1e-3) => { near(p[0], q[0], eps); near(p[1], q[1], eps); };
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const near2 = (p, q, eps = 1e-3) => Math.abs(p[0] - q[0]) <= eps && Math.abs(p[1] - q[1]) <= eps;

test('triangle-calculator: the solved triangle to scale, sides and angles labelled', () => {
  const r = run('triangle-calculator');
  const f = r.values.figure;
  // SSS 5, 6, 7 cm: cos A = (6² + 7² - 5²) / (2 x 6 x 7) = 60 / 84, so C = (6 cos A, 6 sin A)
  // = (4.285714, 4.199125) with A at the origin and B at (7, 0).
  const [A, B, C] = shape(f, 'polygon').points;
  nearPt(A, [0, 0]); nearPt(B, [7, 0]); nearPt(C, [4.285714, 4.199125]);
  near(dist(B, C), 5); near(dist(A, C), 6);
  assert.deepEqual(labelOf(f, 'a').value, { n: 5, u: 'cm' });
  assert.deepEqual(labelOf(f, 'c').value, { n: 7, u: 'cm' });
  // Angles from the law of cosines, by hand: A = 44.4153°, B = 57.1217°, C = 78.4630°.
  near(labelOf(f, 'A').value.n, 44.4153, 1e-4); near(labelOf(f, 'B').value.n, 57.1217, 1e-4); near(labelOf(f, 'C').value.n, 78.463, 1e-4);
  assert.equal(f.note, 'toScale');
  // A right angle is drawn as a square: 3, 4, 5 has its right angle at C.
  const right = run('triangle-calculator', { a: 3, b: 4, c: 5 }).values.figure;
  assert.deepEqual(right.shapes.filter((s) => s.type === 'angle').map((s) => Boolean(s.right)), [false, false, true]);
  // SAS 8, 11 m and 40°: c² = 64 + 121 - 176 cos 40° = 50.1777, c = 7.0836 m.
  const sas = run('triangle-calculator', { given: 'sas', unit: 'm', a: 8, b: 11, C: 40 }).values.figure;
  near(shape(sas, 'polygon').points[1][0], 7.0836, 1e-4);
});

test('right-triangle-calculator: legs a and b at the right angle, α opposite a', () => {
  const f = run('right-triangle-calculator').values.figure;
  const [R, P, Q] = shape(f, 'polygon').points;
  // Legs 3 and 4: b along x from the right angle, a up y; the hypotenuse is 5.
  nearPt(R, [0, 0]); nearPt(P, [4, 0]); nearPt(Q, [0, 3]); near(dist(P, Q), 5);
  const angles = f.shapes.filter((s) => s.type === 'angle');
  assert.equal(angles[0].right, true);
  // α sits at P, where b meets the hypotenuse: atan(3 / 4) = 36.8699°.
  nearPt(angles[1].at, P); near(angles[1].label.value.n, 36.8699, 1e-4); assert.equal(angles[1].label.text, 'α');
  nearPt(angles[2].at, Q); near(angles[2].label.value.n, 53.1301, 1e-4);
  // Hypotenuse 10 cm at 30°: a = 10 sin 30° = 5, b = 10 cos 30° = 8.6603.
  const h = shape(run('right-triangle-calculator', { given: 'cA', c: 10, angle: 30 }).values.figure, 'polygon').points;
  nearPt(h[1], [8.6603, 0], 1e-4); nearPt(h[2], [0, 5], 1e-4);
});

test('quadrilateral-calculator: the solved shape to scale, diagonals dashed, the circle when cyclic', () => {
  const f = run('quadrilateral-calculator').values.figure;
  const [A, B, C, D] = shape(f, 'polygon').points;
  // a = 5 along x; D at 7 cm and 70°: (7 cos 70°, 7 sin 70°) = (2.394141, 6.577848). Angle B by
  // the law of cosines in triangles ABD and CBD is 102.78344°, so C = B + 6 (cos 77.21656°,
  // sin 77.21656°) = (6.327600, 5.851280), 4 cm from D; diagonal AC = 8.618352.
  nearPt(A, [0, 0]); nearPt(B, [5, 0]); nearPt(D, [2.394141, 6.577848]); nearPt(C, [6.3276, 5.85128]);
  near(dist(C, D), 4); near(dist(A, C), 8.618352);
  assert.equal(f.shapes.filter((s) => s.type === 'line' && s.style === 'dashed').length, 2);
  assert.equal(labelOf(f, 'BD').value.n, 7.0752);
  assert.equal(f.shapes.some((s) => s.type === 'circle'), false);
  // Cyclic: R = √((ab + cd)(ac + bd)(ad + bc)) / (4 x area) = √(58 x 62 x 59) / (4 x √840)
  // = 3.973161; every corner lies on that circle.
  const c = run('quadrilateral-calculator', { mode: 'cyclic' }).values.figure;
  const circle = shape(c, 'circle');
  near(circle.r, 3.973161, 1e-4);
  for (const p of shape(c, 'polygon').points) near(dist(p, circle.at), circle.r, 1e-3);
  // A dart: a = 4, b = 1, c = 2.5, d = 5 and A = 20° has B = 232.05°, drawn the other way round.
  const dart = run('quadrilateral-calculator', { a: 4, b: 1, c: 2.5, d: 5, angle: 20 }).values.figure;
  assert.deepEqual(dart.shapes.filter((s) => s.type === 'angle').map((s) => Boolean(s.reflex)), [false, true, false, false]);
  // A square has four right angles, drawn as squares.
  const sq = run('quadrilateral-calculator', { a: 4, b: 4, c: 4, d: 4, angle: 90 }).values.figure;
  assert.deepEqual(sq.shapes.filter((s) => s.type === 'angle').map((s) => s.right), [true, true, true, true]);
});

test('area-calculator: each shape drawn with its fields labelled, to scale where the values fix it', () => {
  const rect = run('area-calculator').values.figure;
  assert.deepEqual(shape(rect, 'polygon').points, [[0, 0], [8, 0], [8, 5], [0, 5]]);
  assert.deepEqual([labelOf(rect, 'a').value, labelOf(rect, 'b').value], [{ n: 8, u: 'cm' }, { n: 5, u: 'cm' }]);
  assert.equal(rect.note, 'toScale');
  // Sides 3, 4 and 5 with a along the base: the top corner is 5 from the start of a and 4
  // from its end, x = (3² + 5² - 4²) / (2 x 3) = 3, y = √(5² - 3²) = 4.
  assert.deepEqual(shape(run('area-calculator', { shape: 'triangle3', a: 3, b: 4, c: 5 }).values.figure, 'polygon').points, [[0, 0], [3, 0], [3, 4]]);
  // Base and height fix only the area: the slant is an example, and the note says so.
  for (const s of ['triangle', 'trapezoid', 'parallelogram']) {
    const f = run('area-calculator', { shape: s }).values.figure;
    assert.equal(f.note, 'slant', s);
    const ht = f.shapes.find((x) => x.type === 'line' && x.style === 'dashed');
    near(Math.abs(ht.from[1] - ht.to[1]), 4);
    assert.deepEqual(labelOf(f, 'h').value, { n: 4, u: 'cm' });
  }
  // A regular hexagon with 5 cm sides has a circumradius of 5 / (2 sin 30°) = 5; its bottom
  // side runs from (-2.5, -4.330127) to (2.5, -4.330127).
  const hex = run('area-calculator', { shape: 'polygon', a: 5, n: 6 }).values.figure;
  const hp = shape(hex, 'polygon').points;
  assert.equal(hp.length, 6);
  nearPt(hp[0], [-2.5, -4.330127]); nearPt(hp[1], [2.5, -4.330127]);
  for (const p of hp) near(Math.hypot(p[0], p[1]), 5);
  assert.equal(labelOf(hex, 'n').value, 6);
  // A quarter circle: the centre, the arc from (8, 0) to (0, 8), a right angle at the centre.
  const sec = run('area-calculator', { shape: 'sector' }).values.figure;
  const sp = shape(sec, 'polygon').points;
  assert.deepEqual([sp[0], sp[1], sp[sp.length - 1]], [[0, 0], [8, 0], [0, 8]]);
  assert.equal(shape(sec, 'angle').right, true);
  // The four sided plot: D = (0, 6), B = (8, 0), BD = 10, so cos C = (7² + 5² - 10²) / (2 x 7 x 5)
  // = -0.371429 and C = 111.8037°, which fits the 111.8° given: drawn to scale.
  const plot = run('area-calculator', { shape: 'quad', unit: 'm', a: 8, b: 7, c: 5, d: 6, angle: 90, angle2: 111.8 }).values.figure;
  const [, B, C, D] = shape(plot, 'polygon').points;
  nearPt(B, [8, 0]); nearPt(D, [0, 6]); near(dist(B, C), 7); near(dist(C, D), 5);
  assert.equal(plot.note, 'toScale');
  // The default quadrilateral's angles do not fit its sides (the page warns): drawn from angle A.
  assert.equal(run('area-calculator', { shape: 'quad' }).values.figure.note, 'fromA');
});

test('perimeter-calculator: each shape drawn with its fields labelled; the trapezoid legs c and d', () => {
  assert.deepEqual(shape(run('perimeter-calculator').values.figure, 'polygon').points, [[0, 0], [8, 0], [8, 5], [0, 5]]);
  // Trapezoid 8 and 5 with legs 6 (c, left) and 5 (d, right): the top starts at u = (5² - 6² - 3²)
  // / (2 x -3) = 3.333333 and H = √(6² - u²) = 4.988877, the height the page gives from Heron's
  // formula, 2 x √(7 x 4 x 1 x 2) / 3.
  const trap = run('perimeter-calculator', { shape: 'trapezoid', a: 8, b: 5, c: 6, d: 5 }).values.figure;
  const [p0, p1, p2, p3] = shape(trap, 'polygon').points;
  nearPt(p0, [0, 0]); nearPt(p1, [8, 0]); nearPt(p3, [3.333333, 4.988877]); nearPt(p2, [8.333333, 4.988877]);
  near(dist(p0, p3), 6); near(dist(p1, p2), 5);
  assert.equal(trap.note, 'toScale');
  // Sides alone leave the angle of a parallelogram open: an example at 70°, and the note says so.
  const para = run('perimeter-calculator', { shape: 'parallelogram' }).values.figure;
  nearPt(shape(para, 'polygon').points[3], [5 * Math.cos(70 * Math.PI / 180), 5 * Math.sin(70 * Math.PI / 180)]);
  assert.equal(para.note, 'angle');
  // Four sides 8, 5, 6 and 5: drawn with its corners on one circle, cos A = (8² + 5² - 5² - 6²)
  // / (2 x (8 x 5 + 5 x 6)) = 0.2, so D = (1, 4.898979); C lies on the circle through A, B and D.
  const quad = run('perimeter-calculator', { shape: 'quad' }).values.figure;
  const [A, B, C, D] = shape(quad, 'polygon').points;
  nearPt(D, [1, 4.898979]); near(dist(B, C), 5); near(dist(C, D), 6);
  const cy = (D[0] ** 2 + D[1] ** 2 - 8 * D[0]) / (2 * D[1]);
  near(dist(C, [4, cy]), dist(A, [4, cy]));
  assert.equal(quad.note, 'oneShape');
});

test('bolt-circle-calculator: the holes to scale, numbered as in the table, start angle and direction', () => {
  const f = run('bolt-circle-calculator').values.figure;
  const holes = f.shapes.filter((s) => s.type === 'circle' && s.style !== 'dashed');
  // Six holes on a 100 mm circle, 60° apart from +X: hole 2 at (50 cos 60°, 50 sin 60°) = (25, 43.30127).
  assert.equal(holes.length, 6);
  nearPt(holes[0].at, [50, 0]); nearPt(holes[1].at, [25, 43.30127]);
  assert.equal(holes[0].style, 'highlight');
  assert.deepEqual(f.labels.filter((l) => /^\d+$/.test(l.text)).map((l) => l.text), ['1', '2', '3', '4', '5', '6']);
  assert.equal(f.shapes.some((s) => s.type === 'angle'), false, 'a start of 0° needs no angle mark');
  assert.ok(f.shapes.some((s) => s.type === 'arrow'));
  // 5 holes on 4.5 in from 90°: hole 1 at (0, 2.25), hole 2 at 162°: (-2.139877, 0.695288).
  const w = run('bolt-circle-calculator', { unit: 'in', diameter: 4.5, holes: 5, start: 90 }).values.figure;
  const wh = w.shapes.filter((s) => s.type === 'circle' && s.style !== 'dashed');
  nearPt(wh[0].at, [0, 2.25]); nearPt(wh[1].at, [-2.139877, 0.695288]);
  assert.deepEqual(shape(w, 'angle').label.value, { n: 90, u: '°' });
  // Many holes: about 12 numbers (every third of 36), still starting with 1.
  const many = run('bolt-circle-calculator', { holes: 36 }).values.figure.labels.filter((l) => /^\d+$/.test(l.text)).map((l) => l.text);
  assert.equal(many.length, 12); assert.equal(many[0], '1'); assert.equal(many[1], '4');
});

test('roof-truss-calculator: chords, webs, rise and overhang to scale, labelled', () => {
  const f = run('roof-truss-calculator').values.figure;
  // 24 ft at 6 in 12: rise 12 x 6 / 12 = 6, so the peak is at (12, 6); a 1 ft level overhang
  // drops 0.5 ft, so the top chords run from (-1, -0.5) and (25, -0.5) to the peak.
  assert.deepEqual(shape(f, 'polyline').points, [[-1, -0.5], [12, 6], [25, -0.5]]);
  const webs = f.shapes.filter((s) => s.type === 'line' && s.style === 'blue');
  // Fink webs from the third points (8, 0) and (16, 0) to the middle of each top chord, (6, 3)
  // and (18, 3), and to the peak: √(2² + 3²) = 3.6056 and √(4² + 6²) = 7.2111.
  assert.deepEqual(webs.map((w) => [w.from, w.to]), [[[8, 0], [6, 3]], [[8, 0], [12, 6]], [[16, 0], [18, 3]], [[16, 0], [12, 6]]]);
  near(dist(...[webs[0].from, webs[0].to]), 3.605551); near(dist(webs[1].from, webs[1].to), 7.211103);
  assert.equal(labelOf(f, 'short').value.n.toFixed(4), '3.6056');
  near(labelOf(f, 'top').value.n, 13 * Math.sqrt(1.25));
  assert.ok(labelOf(f, 'short').leader && labelOf(f, 'overhang').leader, 'small parts are labelled through a leader');
  // King post, 8 m at 4 in 12: the post at mid span, 4 x 4 / 12 = 1.3333 m high.
  const k = run('roof-truss-calculator', { type: 'kingpost', unit: 'm', span: 8, pitch: 4, overhang: 0.4, buildingLength: 12, spacing: 0.6 }).values.figure;
  const post = k.shapes.filter((s) => s.type === 'line' && s.style === 'blue');
  assert.equal(post.length, 1);
  nearPt(post[0].from, [4, 0]); nearPt(post[0].to, [4, 1.3333]);
});

test('roof-truss-calculator: a truss too low to hold the rise label gets it above the peak', () => {
  // 24 ft at 6 in 12: rise 6 ft, a quarter of the span, so the label sits on the centre line.
  const tall = run('roof-truss-calculator').values.figure;
  assert.ok(Array.isArray(labelOf(tall, 'rise').on) && !labelOf(tall, 'rise').leader);
  // 8 m at 4 in 12: rise 1.333 m, a sixth of the span; the king post label is above the peak
  // (higher than 1.333 m), with a leader from the post.
  const low = run('roof-truss-calculator', { type: 'kingpost', unit: 'm', span: 8, pitch: 4, overhang: 0.4, buildingLength: 12, spacing: 0.6 }).values.figure;
  const post = labelOf(low, 'post');
  assert.ok(post.leader && post.at[1] > 1.3333);
  nearPt(post.leader, [4, 0.8]);
});

test('gambrel-roof-calculator: the profile to scale with the break points, both angles and the rafters', () => {
  const f = run('gambrel-roof-calculator').values.figure;
  // Half circle layout, 24 ft: r = 12, the break points at 45° on the circle, (12 - 12 cos 45°,
  // 12 sin 45°) = (3.5147, 8.4853) and (20.4853, 8.4853), the ridge at (12, 12).
  const pts = shape(f, 'polyline').points;
  [[0, 0], [3.5147, 8.4853], [12, 12], [20.4853, 8.4853], [24, 0]].forEach((p, i) => nearPt(pts[i], p));
  for (const p of pts) near(dist(p, [12, 0]), 12);
  // Rafters are chords 2 r sin 22.5° = 9.1844 ft.
  near(labelOf(f, 'lower').value.n, 24 * Math.sin(Math.PI / 8));
  near(labelOf(f, 'upper').value.n, 24 * Math.sin(Math.PI / 8));
  assert.ok(labelOf(f, 'breakPoint'));
  const [lowA, upA] = f.shapes.filter((s) => s.type === 'angle');
  near(lowA.label.value.n, 67.5); near(upA.label.value.n, 22.5);
  nearPt(upA.at, [20.4853, 8.4853]); assert.equal(upA.beside, 'from');
  // Own layout, 30 ft, 60° and 30°, 5 ft lower run: break point (5, 5 tan 60°) = (5, 8.6603),
  // ridge (15, 8.6603 + 10 tan 30°) = (15, 14.4338).
  const g = run('gambrel-roof-calculator', { layout: 'custom', unit: 'ft', span: 30, length: 40, lowerAngle: 60, upperAngle: 30, breakRun: 5 }).values.figure;
  const q = shape(g, 'polyline').points;
  nearPt(q[1], [5, 8.6603]); nearPt(q[2], [15, 14.4338]); nearPt(q[3], [25, 8.6603]);
  near(labelOf(g, 'height').value.n, 14.4338);
});

test('birdsmouth-cut-calculator: the notch on the plate to scale, with seat, heel and height above plate', () => {
  const f = run('birdsmouth-cut-calculator').values.figure;
  // 6 in 12, 7.25 in rafter, 3.5 in seat: the seat cut from the corner (0, 0) to (3.5, 0), the
  // heel cut down to (0, -3.5 x 6 / 12) = (0, -1.75); the bottom edge through both ends.
  const poly = shape(f, 'polygon', 'body').points;
  const iP = poly.findIndex((p) => near2(p, [0, -1.75]));
  assert.ok(iP >= 0);
  nearPt(poly[iP + 1], [0, 0]); nearPt(poly[iP + 2], [3.5, 0]);
  // Height above plate: the top edge, 7.25 / cos 26.565° = 8.105674 above the bottom edge on a
  // plumb line, crosses x = 0 at 8.105674 - 1.75 = 6.355674.
  const hap = f.shapes.find((s) => s.type === 'line' && s.style === 'dashed' && s.to[0] === 0);
  nearPt(hap.to, [0, 6.355674]);
  near(labelOf(f, 'hap').value.n, 6.355674);
  // Notch depth square to the rafter: 3.5 sin 26.565° = 1.565248, to the foot (0.7, -1.4).
  const nd = f.shapes.find((s) => s.type === 'line' && s.style === 'dashed' && s.to[0] !== 0);
  nearPt(nd.to, [0.7, -1.4]); near(dist([0, 0], nd.to), 1.565248);
  near(labelOf(f, 'heel').value.n, 1.75); near(labelOf(f, 'seat').value.n, 3.5);
  near(shape(f, 'angle').label.value.n, Math.atan(0.5) * 180 / Math.PI);
});

test('recessed-lighting-calculator: the ceiling plan to scale with the grid, spacings and wall offsets', () => {
  const f = run('recessed-lighting-calculator').values.figure;
  // 5 x 4 m at 300 lx with 800 lm lights: 6,000 lm / 800 = 7.5, so 8 lights, laid out 3 x 3;
  // spacings 5 / 3 = 1.6667 m and 4 / 3 = 1.3333 m, half of each from the walls.
  const lights = shape(f, 'dots').points;
  assert.equal(lights.length, 9);
  const xs = [...new Set(lights.map((p) => p[0]))].sort((a, b) => a - b);
  const ys = [...new Set(lights.map((p) => p[1]))].sort((a, b) => a - b);
  [0.8333, 2.5, 4.1667].forEach((x, i) => near(xs[i], x));
  [0.6667, 2, 3.3333].forEach((y, i) => near(ys[i], y));
  const room = shape(f, 'rect');
  assert.deepEqual([room.at, room.w, room.h], [[0, 0], 5, 4]);
  const dims = f.shapes.filter((s) => s.type === 'dim');
  assert.deepEqual(dims.map((d) => d.label.word), ['spacing', 'spacing', 'wall', 'wall']);
  near(dims[0].label.value.n, 5 / 3); near(dims[1].label.value.n, 4 / 3);
  near(dims[2].label.value.n, 5 / 6); near(dims[3].label.value.n, 4 / 6);
  nearPt(dims[2].from, [4.1667, 4]); nearPt(dims[2].to, [5, 4]);
  // One light in a small room: no spacings, the light in the middle, half the room from each wall.
  const one = run('recessed-lighting-calculator', { length: 2, width: 1.5, target: 100, lumens: 800 }).values.figure;
  assert.deepEqual(shape(one, 'dots').points, [[1, 0.75]]);
  assert.equal(one.shapes.filter((s) => s.type === 'dim').length, 2);
});

test('pallet-calculator: one layer from above, the boxes along each side and the way they face', () => {
  const f = run('pallet-calculator').values.figure;
  // EUR 1,200 x 800 mm with 400 x 300 mm boxes: 3 x 2 = 6 one way, 1,200 / 300 = 4 by
  // 800 / 400 = 2, so 8, the other way: the 300 mm side runs along the pallet length.
  const g = shape(f, 'grid');
  assert.deepEqual([g.at, g.w, g.h, g.nx, g.ny], [[0, 0], 300, 400, 4, 2]);
  const [along, across] = f.labels;
  assert.deepEqual([along.count, along.value.n, across.count, across.value.n], [4, 300, 2, 400]);
  const m = figureModel(tool('pallet-calculator').output.figure, f, en);
  assert.deepEqual(m.labels.slice(0, 2).map((l) => l.text), ['4 × 300 mm', '2 × 400 mm']);
  assert.match(m.aria, /Boxes per layer: 8/);
  // A count of a value of four digits takes the page's number format.
  const one = run('pallet-calculator', { boxL: 1000, boxW: 700 }).values.figure;
  assert.equal(figureModel(tool('pallet-calculator').output.figure, one, fmtIn('de'), 'de').labels[0].text, '1 × 1.000 mm');
  // 350 x 270 mm boxes: 4 x 2 = 8 with the 270 mm side along the length, centred with
  // (1,200 - 4 x 270) / 2 = 60 mm and (800 - 2 x 350) / 2 = 50 mm to spare at each edge.
  const gap = shape(run('pallet-calculator', { boxL: 350, boxW: 270 }).values.figure, 'grid');
  assert.deepEqual([gap.at, gap.nx, gap.ny, gap.w, gap.h], [[60, 50], 4, 2, 270, 350]);
});

test('quartile-calculator: a box plot with the fences and outliers, to scale', () => {
  // Inclusive quartiles of the 11 default numbers sit at positions 1 + 10p = 3.5, 6 and 8.5:
  // (15 + 36) / 2 = 25.5, 40 and (42 + 43) / 2 = 42.5; IQR 17, fences 25.5 - 25.5 = 0 and
  // 42.5 + 25.5 = 68, so every number is inside and the whiskers run to 6 and 49.
  const f = run('quartile-calculator').values.figure;
  const box = shape(f, 'rect');
  near(box.at[0], 25.5); near(box.w, 17);
  const ym = box.at[1] + box.h / 2;
  const lines = f.shapes.filter((s) => s.type === 'line');
  const has = (from, to, style) => lines.some((l) => near2(l.from, from) && near2(l.to, to) && (!style || l.style === style));
  assert.ok(has([6, ym], [25.5, ym], 'outline') && has([42.5, ym], [49, ym], 'outline'));
  assert.deepEqual(lines.filter((l) => l.style === 'dashed').map((l) => l.from[0]), [0, 68]);
  assert.ok(!f.shapes.some((s) => s.type === 'dots'));
  const m = figureModel(tool('quartile-calculator').output.figure, f, en);
  for (const t of ['Q1 25.5', 'Q2 40', 'Q3 42.5', 'Lower fence 0', 'Upper fence 68']) assert.ok(m.labels.some((l) => l.text === t), t);
  assert.match(m.aria, /Q1 = 25\.5.*Q2 = 40.*Q3 = 42\.5.*Lower fence: 0.*Upper fence: 68.*Lower whisker end: 6.*Upper whisker end: 49.*No outliers/);
  // 1 to 6 and 50: positions 2.5, 4 and 5.5 give 2.5, 4 and 5.5, IQR 3, fences -2 and 10,
  // outer fences -6.5 and 14.5, so 50 is far out (a larger dot) and the whiskers stop at 1 and 6.
  const o = run('quartile-calculator', { numbers: '1, 2, 3, 4, 5, 6, 50' }).values.figure;
  const dots = o.shapes.filter((s) => s.type === 'dots');
  assert.equal(dots.length, 1); assert.equal(dots[0].size, 4.5); near(dots[0].points[0][0], 50);
  assert.deepEqual(o.shapes.filter((l) => l.style === 'dashed').map((l) => l.from[0]), [-2, 10]);
  assert.match(figureModel(tool('quartile-calculator').output.figure, o, en).aria, /Outliers: 1/);
});

test('figure model: labels that prefer the inside keep the drawing larger', () => {
  // A tight box far from a large outlier: with the labels kept inside the box, the axis
  // ticks stand further apart than when the same labels may take places outside it.
  const spec = tool('quartile-calculator').output.figure;
  const f = run('quartile-calculator', { numbers: '-1200, -1150, -1100, -1000, -990, -980, 2500', method: 'exc' }).values.figure;
  const loose = { ...f, labels: f.labels.map(({ inside, ...l }) => l) };
  const gap = (m) => { const a = m.labels.find((l) => l.text === '0'); const b = m.labels.find((l) => l.text === '1,000'); return b.left - a.left; };
  assert.ok(gap(figureModel(spec, f, en)) > gap(figureModel(spec, loose, en)) * 1.1);
});

test('consumer-surplus-calculator: demand and supply with both surpluses shaded', () => {
  // Demand from 100 through 40 at 600 sold, supply from 10: consumer surplus ½ x 600 x 60 = 18,000
  // and producer surplus ½ x 600 x 30 = 9,000. Quantity runs to 750 (a quarter past 600) over 3
  // units and price to 112 over 3 units, so each shaded triangle, scaled back, has those areas.
  const f = run('consumer-surplus-calculator').values.figure;
  const [cs, ps] = f.shapes.filter((s) => s.type === 'polygon');
  const area = (pts) => Math.abs(pts.reduce((a, p, i) => { const q = pts[(i + 1) % pts.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  const back = (3 / 750) * (3 / 112);
  assert.deepEqual([cs.style, ps.style], ['tint', 'tint2']);
  // (the points are kept to four decimals, so the areas come back within a tenth of a per cent)
  assert.ok(Math.abs(area(cs.points) / back / 18000 - 1) < 1e-3 && Math.abs(area(ps.points) / back / 9000 - 1) < 1e-3);
  nearPt(cs.points[2], [2.4, 3 * 40 / 112]);
  // Both lines run on to 750: demand at 100 - 60 x 750 / 600 = 25, supply at 10 + 30 x 1.25 = 47.5.
  const demand = f.shapes.find((s) => s.type === 'line' && s.style === 'blue');
  const supply = f.shapes.find((s) => s.type === 'line' && s.style === 'accent');
  nearPt(demand.to, [3, 3 * 25 / 112]); nearPt(supply.to, [3, 3 * 47.5 / 112]);
  const m = figureModel(tool('consumer-surplus-calculator').output.figure, f, en);
  assert.ok(m.labels.some((l) => l.text === 'Consumer surplus: €18,000.00' && l.style === 'blue'));
  assert.ok(m.labels.some((l) => l.text === 'Producer surplus: €9,000.00' && l.style === 'accent'));
  assert.match(m.aria, /Consumer surplus: €18,000\.00.*Producer surplus: €9,000\.00/);
  // One buyer has no market to draw.
  assert.equal(run('consumer-surplus-calculator', { mode: 'buyer' }).values.figure ?? null, null);
});

test('resistor-color-code-calculator: the resistor with its bands in their colours', () => {
  // Yellow, violet, red, gold: 47 x 100 = 4.7 kΩ ±5%. Four bands in reading order, each in the
  // CSS named colour of its name (CSS Color 4: yellow #ffff00, violet #ee82ee, red #ff0000,
  // gold #ffd700), the tolerance band 1.5 times as wide as the others (IEC 60062, 3.1), the first
  // band nearer its end than the last band to the other end.
  const f = run('resistor-color-code-calculator').values.figure;
  const [body, ...bands] = f.shapes.filter((s) => s.type === 'rect');
  assert.deepEqual(bands.map((b) => b.fill), ['#ffff00', '#ee82ee', '#ff0000', '#ffd700']);
  assert.deepEqual(bands.map((b) => b.w), [7, 7, 7, 10.5]);
  const last = bands[3];
  assert.ok(bands[0].at[0] - body.at[0] < body.at[0] + body.w - (last.at[0] + last.w));
  // A wider gap before the tolerance band than between the others.
  assert.ok(last.at[0] - (bands[2].at[0] + 7) > bands[1].at[0] - (bands[0].at[0] + 7));
  const m = figureModel(tool('resistor-color-code-calculator').output.figure, f, en);
  assert.deepEqual(m.labels.map((l) => l.text), ['Yellow\n4', 'Violet\n7', 'Red\n× 100', 'Gold\n±5%']);
  assert.match(m.aria, /Resistance: 4\.7 kΩ.*Yellow 4.*Violet 7.*Red × 100.*Gold ±5%/);
  // Six bands: red, red, black, brown, brown, brown is 220 x 10 = 2.2 kΩ ±1%, 100 ppm/K.
  const six = run('resistor-color-code-calculator', { bands: '6', b1: 'red', b2: 'red', b3: 'black', mult: 'brown', tol: 'brown', tcr: 'brown' }).values.figure;
  assert.deepEqual(figureModel(tool('resistor-color-code-calculator').output.figure, six, en).labels.map((l) => l.text),
    ['Red\n2', 'Red\n2', 'Black\n0', 'Brown\n× 10', 'Brown\n±1%', 'Brown\n100 ppm/K']);
  // Every colour the code uses has a fill of six hex digits.
  for (const c of ['black', 'brown', 'red', 'orange', 'yellow', 'green', 'blue', 'violet', 'grey', 'white', 'gold', 'silver', 'pink']) assert.match(PH_BAND_HEX[c], /^#[0-9a-f]{6}$/);
});

test("pascals-triangle-generator: the rows drawn as a triangle, C(n, k) and the two above it marked", () => {
  // 8 rows, C(7, 3) = 35 = C(6, 2) + C(6, 3) = 15 + 20 (6 x 5 / 2 = 15, 6 x 5 x 4 / 6 = 20).
  const f = run('pascals-triangle-generator').values.figure;
  const muted = f.shapes.filter((s) => s.style === 'muted');
  assert.equal(muted.length, 36); // 1 + 2 + ... + 8 cells
  const centre = (s) => [s.at[0] + s.w / 2, s.at[1] + s.h / 2];
  const lit = f.shapes.find((s) => s.style === 'highlight');
  const blue = f.shapes.filter((s) => s.style === 'fill');
  const valueAt = (p) => f.labels.find((l) => near2(l.at, p)).value;
  assert.equal(valueAt(centre(lit)), 35);
  assert.deepEqual(blue.map((s) => valueAt(centre(s))), [15, 20]);
  // Each entry sits midway between the two above it, one row lower.
  const [a, b] = blue.map(centre); const c = centre(lit);
  near(c[0], (a[0] + b[0]) / 2); assert.ok(c[1] < a[1]);
  assert.match(figureModel(tool('pascals-triangle-generator').output.figure, f, en).aria, /Rows drawn: 8.*C\(7, 3\) = 35.*C\(6, 2\) = 15.*C\(6, 3\) = 20/);
  // 30 rows asked: row 10 holds C(10, 5) = 252, too wide for the drawing, so 10 rows are drawn
  // (55 cells) and the note says the rest are in the table; C(52, 5) is not among them.
  const big = run('pascals-triangle-generator', { rows: 30, n: 52, k: 5 }).values.figure;
  assert.equal(big.shapes.filter((s) => s.style === 'muted').length, 55);
  assert.equal(big.note, 'somePlain');
  assert.ok(!big.shapes.some((s) => s.style === 'highlight'));
  // An edge entry has no two entries above it to mark.
  const edge = run('pascals-triangle-generator', { rows: 5, n: 4, k: 0 }).values.figure;
  assert.equal(edge.shapes.filter((s) => s.style === 'fill').length, 0);
});

test('bond-order-calculator: the molecular orbitals filled, unpaired electrons marked', () => {
  // O₂, 16 electrons, filled from 15 electrons on in the order σ1s, σ*1s, σ2s, σ*2s, σ2p, π2p,
  // π*2p, σ*2p: 2 + 2 + 2 + 2 + 2 + 4 = 14, and the last 2 go one to each π*2p orbital (Hund's
  // rule), both up and unpaired. So 16 arrows, 2 of them red, in the π*2p level (the 7th).
  const t = tool('bond-order-calculator');
  const f = run('bond-order-calculator').values.figure;
  const arrows = f.shapes.filter((s) => s.type === 'arrow');
  assert.equal(arrows.length, 16);
  const red = arrows.filter((s) => s.style === 'alert');
  assert.equal(red.length, 2);
  const names = f.labels.filter((l) => l.text).sort((p, q) => p.at[1] - q.at[1]).map((l) => l.text);
  assert.deepEqual(names, ['σ1s', 'σ*1s', 'σ2s', 'σ*2s', 'σ2p', 'π2p', 'π*2p', 'σ*2p']);
  const piStar = f.labels.find((l) => l.text === 'π*2p').at[1];
  for (const r of red) { assert.ok(r.to[1] > r.from[1]); near((r.from[1] + r.to[1]) / 2, piStar); }
  assert.equal(f.shapes.filter((s) => s.type === 'line').length, 10); // 6 σ levels and 2 π pairs
  const m = figureModel(t.output.figure, f, en);
  assert.ok(m.labels.some((l) => l.text === 'Unpaired: 2'));
  assert.match(m.aria, /Bond order: 2.*Bonding electrons: 10.*Antibonding electrons: 6.*Unpaired electrons: 2/);
  // N₂, 14 electrons, in the order with π2p below σ2p: every electron paired, nothing red.
  const n2 = run('bond-order-calculator', { electrons: 14 }).values.figure;
  const lowNames = n2.labels.filter((l) => l.text).sort((p, q) => p.at[1] - q.at[1]).map((l) => l.text);
  assert.deepEqual(lowNames.slice(4, 6), ['π2p', 'σ2p']);
  assert.equal(n2.shapes.filter((s) => s.type === 'arrow' && s.style === 'alert').length, 0);
  // O₂⁻, 17 electrons: three in π*2p, one pair and one unpaired.
  const o2m = run('bond-order-calculator', { electrons: 17 }).values.figure;
  assert.equal(o2m.shapes.filter((s) => s.type === 'arrow' && s.style === 'alert').length, 1);
  // From bonding counts there are no orbitals to draw.
  assert.equal(run('bond-order-calculator', { mode: 'counts' }).values.figure, undefined);
});

test('wheel-offset-calculator: the two wheels in cross-section against the hub face', () => {
  // 8 in ET45 to 9 in ET35: half widths 8 x 25.4 / 2 = 101.6 and 9 x 25.4 / 2 = 114.3 mm.
  // Inside edges 101.6 + 45 = 146.6 and 114.3 + 35 = 149.3 mm from the hub face (2.7 mm inwards),
  // outside edges 101.6 - 45 = 56.6 and 114.3 - 35 = 79.3 mm (22.7 mm outwards).
  const t = tool('wheel-offset-calculator');
  const f = run('wheel-offset-calculator').values.figure;
  const [cur, nu] = f.shapes.filter((s) => s.type === 'rect');
  near(cur.at[0], -146.6); near(cur.w, 203.2); near(nu.at[0], -149.3); near(nu.w, 228.6);
  assert.ok(cur.at[1] > nu.at[1]); // the current wheel above the new one
  const hub = f.shapes.find((s) => s.style === 'accent');
  assert.equal(hub.from[0], 0); assert.equal(hub.to[0], 0);
  const centres = f.shapes.filter((s) => s.style === 'dashed').map((s) => s.from[0]);
  assert.deepEqual(centres, [-45, -35]); // each rim centreline its offset inboard of the hub face
  const dims = f.shapes.filter((s) => s.type === 'dim').map((s) => s.label.value.n);
  assert.deepEqual(dims, [146.6, 56.6, 149.3, 79.3]);
  const m = figureModel(t.output.figure, f, en);
  const texts = m.labels.map((l) => l.text);
  for (const x of ['Inwards\n2.7 mm', 'Outwards\n22.7 mm', 'Hub face', 'Current', 'New', 'ET 45', 'ET 35']) assert.ok(texts.includes(x), x);
  assert.match(m.aria, /Current: inside edge from the hub face: 146\.6 mm.*Inside edge towards the suspension: 2\.7 mm.*Outside edge outwards: 22\.7 mm/);
  // Same width, ET40 to ET30: both edges move 10 mm outwards, the inside one away from the suspension.
  const same = figureModel(t.output.figure, run('wheel-offset-calculator', { width1: 7.5, offset1: 40, width2: 7.5, offset2: 30 }).values.figure, en);
  assert.equal(same.labels.filter((l) => l.text === 'Outwards\n10 mm').length, 2);
  // No change at all.
  const eq = figureModel(t.output.figure, run('wheel-offset-calculator', { width1: 8, offset1: 45, width2: 8, offset2: 45 }).values.figure, en);
  assert.equal(eq.labels.filter((l) => l.text === 'Unchanged').length, 2);
});

test('hex-color-converter: a swatch of the colour with white and black text on it', () => {
  // #1E90FF: channels 30, 144, 255 linearised ((c / 255 + 0.055) / 1.055)^2.4 = 0.012963, 0.27889, 1,
  // so L = 0.2126 x 0.012963 + 0.7152 x 0.27889 + 0.0722 = 0.27442; with white 1.05 / 0.32442 = 3.2366,
  // with black 0.32442 / 0.05 = 6.488, both cut to two decimals.
  const t = tool('hex-color-converter');
  const f = run('hex-color-converter').values.figure;
  assert.equal(f.shapes[0].fill, '#1E90FF');
  const m = figureModel(t.output.figure, f, en);
  assert.equal(m.shapes[0].fill, '#1E90FF');
  const by = (text) => m.labels.find((l) => l.text === text);
  assert.equal(by('White text').style, 'white'); assert.equal(by('Black text').style, 'black');
  assert.ok(by('3.23:1') && by('6.48:1'));
  assert.ok(by('White text').top < by('Black text').top); // white above black, each beside its ratio
  near(by('White text').top, by('3.23:1').top); near(by('Black text').top, by('6.48:1').top);
  assert.match(m.aria, /Colour: #1E90FF.*White text: 3\.23:1.*Black text: 6\.48:1/);
  // The fill is built from the parsed channels, never from the text typed: rgb(255, 99, 71) is #FF6347.
  const tomato = run('hex-color-converter', { color: ' rgb(255, 99, 71) ' }).values.figure;
  assert.equal(tomato.shapes[0].fill, '#FF6347');
});

test('morse-code-translator: the code as tones to play at the chosen speed', () => {
  // SOS at 20 wpm: a dot lasts 1,200 / 20 = 60 ms. S = dot, gap, dot, gap, dot (1 -1 1 -1 1), a
  // letter gap of 3, O = three dashes of 3 with gaps of 1, a letter gap, S again: 27 units, the
  // length the page gives, 27 x 60 ms = 1.62 s.
  const r = run('morse-code-translator');
  const tones = r.values.tones;
  assert.equal(tones.unitMs, 60);
  assert.deepEqual(tones.seq, [1, -1, 1, -1, 1, -3, 3, -1, 3, -1, 3, -3, 1, -1, 1, -1, 1]);
  assert.equal(tones.seq.reduce((a, n) => a + Math.abs(n), 0), r.values.units);
  const sch = toneSchedule(tones);
  assert.equal(sch.tones.length, 9);
  near(sch.total, 1.62);
  // The first dash starts after S (5 units) and a letter gap (3): at 8 x 60 ms = 0.48 s, for 0.18 s.
  near(sch.tones[0][1], 0.06); near(sch.tones[1][0], 0.12); near(sch.tones[3][0], 0.48); near(sch.tones[3][1], 0.66);
  // Words are 7 units apart: "Hello world" at 15 wpm (80 ms a dot) holds one silence of 7.
  const hw = run('morse-code-translator', { text: 'Hello world', wpm: 15 });
  assert.equal(hw.values.tones.unitMs, 80);
  assert.equal(hw.values.tones.seq.filter((n) => n === -7).length, 1);
  assert.equal(hw.values.tones.seq.reduce((a, n) => a + Math.abs(n), 0), hw.values.units);
  // Decoding plays the code that was read: ".... .. / - .... . .-. ." (HI THERE).
  const de = run('morse-code-translator', { mode: 'decode', text: '.... .. / - .... . .-. .' });
  assert.equal(de.values.tones.seq.reduce((a, n) => a + Math.abs(n), 0), de.values.units);
  // The button's words are in the tool definition, to be translated with the tool.
  assert.deepEqual(tool('morse-code-translator').output.tones, { path: 'tones', label: 'Play the code', stop: 'Stop' });
});
