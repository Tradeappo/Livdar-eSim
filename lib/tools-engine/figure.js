// The figure output of an engine tool (output.figure): a labelled drawing that
// is not a chart (a solved triangle, a truss, a hole pattern, a box plot).
// Pure and deterministic (no randomness, no window, no measuring), so the
// server render and the browser draw the same SVG.
// components/toolkit/engine/EngineTool.jsx (FigureView) renders the model.
//
// output.figure = {
//   label: 'The triangle to scale',   the caption
//   path: 'figure',                   optional (default 'figure'): the drawing in the result values
//   ratio: [4, 3],                    width to height of the box, fixed per tool, so the page never moves
//   words: { energy: 'Energy' },      optional: the words the drawing writes (labels, notes), by key;
//                                     a localized page translates them with the pack key
//                                     figure: { label, words: { <key>: text } }
//   wide: true,                       optional: a drawing that would be drawn smaller than one px
//                                     per unit (data.minScale, default 1) keeps that scale and grows
//                                     wider (and taller) than the box; the page shows it in a box of
//                                     its own that scrolls sideways (words.scroll, if given, is added
//                                     to the note), brought to data.focus when there is one
// }
//
// The engine puts the drawing in its values as plain data (null: no figure):
// values.figure = {
//   shapes: [...],      in the engine's own units, x to the right and y up
//   labels: [...],      anchored to points of the drawing
//   note: 'toScale',    optional: a key of words, shown under the caption ("Drawn to scale")
//   aria: [...],        optional: label-like items that give the key numbers to the text
//                       alternative, read in order as given (default: the text of every
//                       label not marked aria: false, each text once)
//   maxScale: 2,        optional: the most px per unit, so that a small drawing (one row
//                       of a table of cells) is not blown up to fill the box
//   minScale: 1,        optional, wide figures only: the least px per unit
//   focus: [x, y],      optional, wide figures only: the point the scrolling box shows first
// }
//
// Shapes (style: a name in STYLES, default 'outline'):
//   { type: 'polygon', points: [[x, y], ...] }       closed
//   { type: 'polyline', points }                     open
//   { type: 'line', from: [x, y], to: [x, y] }
//   { type: 'circle', at: [x, y], r }                r in the engine's units
//   { type: 'arc', at, r, from: 0, to: 90 }          degrees from +x, anticlockwise from `from` to `to`
//   { type: 'rect', at: [x, y], w, h }               at: the lower left corner
//   { type: 'grid', at, w, h, nx, ny }               nx by ny cells of w by h, one path (a pallet layer)
//   { type: 'dots', points, size: 4 }                round dots of a fixed size (px): holes, lights
//                                                    (avoid: true, labels keep clear of these dots
//                                                    as of a line, all but the dot a label names,
//                                                    and an optional label is left out over one)
//   { type: 'rings', rings: [[x0, y0, x1, y1, ...], ...] }
//                                                    closed rings drawn as one path (the land of a
//                                                    map), each a flat list of its points' x and y;
//                                                    filled with the nonzero rule, so a ring wound
//                                                    the other way round is a hole (a lake)
//   { type: 'arrow', from, to }                      a line with a head at `to`
//   { type: 'angle', at, from: [x, y], to: [x, y], right: false, reflex: false, near: false, r: px, beside, label }
//                                                    the arc (a square when right) of the angle at
//                                                    `at` between the rays to `from` and to `to`;
//                                                    its label sits on the bisector inside the angle,
//                                                    or outside when it does not fit there
//                                                    (reflex: the angle above 180°, the other way round)
//                                                    (near: the label stays on the angle's own side)
//                                                    (beside: 'from' or 'to', the label may sit beside
//                                                    the arc, just outside the angle along that side)
//   { type: 'dim', from, to, offset: 16, label }     a dimension line beside the segment, `offset` px
//                                                    to the left of the direction from -> to (negative:
//                                                    to the right), with extension lines and arrowheads;
//                                                    its label sits beyond it, or in line with it past
//                                                    one of its ends when that place is taken
//   style 'tint' or 'tint2'                          a soft blue or green area with no outline, under
//                                                    the lines drawn after it (a surplus, a region);
//                                                    labels may sit on it
//   fill: '#1e90ff'                                  polygon, rect, circle: a colour of six hex digits that
//                                                    the engine validated (a resistor band, a colour
//                                                    swatch); every other colour is from app/toolkit.css
//
// Labels:
//   { at: [x, y], dir: 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w' | 'nw' | 'c' or [dx, dy],
//     gap: 6,                     px between the point and the label (compass directions)
//     offset: [dx, dy],           'c' only: px from the point to the middle of the label (y up)
//     text: 'a' | word: 'key',    the name: a symbol or a number as is, or a key of words
//     name: 'JFK',                or a name from the data, written as it is (an airport code, a
//                                 place): not a word to translate; with a value "JFK: 5,540 km"
//     value: 5, format: 'qty',    a value, formatted in the page's language and number format
//     count: 4,                   with a value: that many of it, "4 × 300 mm" (the count as 'int')
//     prefix: '× ',               with a value: a symbol (no letters or digits) written before it
//                                 as given, "× 100", "±5%"
//     join: 'eq' | 'colon' | 'space' | 'line',   name and value: "a = 5 cm" (the default with
//                                 text), "Rise: 1.33 m" (the default with word or name), or two lines
//     style: 'strong' | 'muted' | 'accent' | 'blue' | 'alert' | 'small' | 'chip' (small, on a white
//                                 ground, to sit on its own line, like the length of a diagonal)
//                                 | 'white' | 'black' (sample text on a colour swatch, pure white
//                                 or black with no halo, as a contrast ratio is worked out for),
//     alts: [[x, y], ...],        other points the label may sit at when the first is taken
//     on: [[x, y], [x, y]],       the line the label sits on, which it may cover
//     optional: true,             left out of the drawing when it can only sit over another label
//                                 (or over a dot marked avoid that it does not name)
//     inside: true,               prefers places inside the box: a place that sticks out of it
//                                 (and so makes the whole drawing smaller) counts as covering a
//                                 line for every 20 px it sticks out
//     leader: [x, y],             a thin line from this point to wherever the label sits (at or
//                                 one of its alts), for a part too small to carry its own label
//     fixed: true,                the direction is kept as given (otherwise a label that would
//                                 cover a line of the drawing or another label turns to the next
//                                 free direction)
//     aria: false }               left out of the text alternative
//
// The drawing is scaled uniformly (one scale for x and y, so a drawing to scale
// stays to scale) to the largest size at which the shapes and the labels fit
// the box, then centred. The box is W x H units; at the narrowest page (a
// 390 px phone) one unit is about one pixel, so the label sizes below (px)
// hold there and leave more room on a wider page.

// Width of the drawing box in SVG units; the height follows the ratio.
export const FIG_W = 280;
const PAD = 4;
const FONT = 13;
const FONT_SMALL = 11.5;
const LINE = 1.3;
const ANGLE_R = 16;
const MAX_ITEMS = 2000;

// Colours of app/toolkit.css only: ink, muted, the line greys, the bars' blue,
// the accent green and its soft tint, the error red, the tile grey, white.
export const STYLES = {
  outline: { stroke: '#101827', width: 2 },
  thin: { stroke: '#536174', width: 1.25 },
  guide: { stroke: '#c3cad5', width: 1 },
  dashed: { stroke: '#536174', width: 1.5, dash: '6 4' },
  fill: { stroke: '#3b5bdb', width: 2, fill: '#3b5bdb', opacity: 0.12 },
  fill2: { stroke: '#087953', width: 2, fill: '#087953', opacity: 0.14 },
  tint: { fill: '#3b5bdb', opacity: 0.12 },
  tint2: { fill: '#087953', opacity: 0.14 },
  highlight: { stroke: '#087953', width: 2.5, fill: '#e8f5ef' },
  accent: { stroke: '#087953', width: 2.5 },
  blue: { stroke: '#3b5bdb', width: 2.5 },
  alert: { stroke: '#a42626', width: 2 },
  muted: { stroke: '#c3cad5', width: 1, fill: '#f0f3f5' },
  paper: { stroke: '#536174', width: 1.25, fill: '#ffffff' },
  body: { stroke: '#536174', width: 1.25, fill: '#deedfc' },
  solid: { fill: '#101827' },
  solidAccent: { fill: '#087953' },
  solidAlert: { fill: '#a42626' },
  swatch: { stroke: '#536174', width: 1 },
};
// Shapes whose lines a label should not cover.
const KEY = new Set(['outline', 'thin', 'dashed', 'fill', 'fill2', 'highlight', 'accent', 'blue', 'alert', 'paper', 'body', 'swatch']);
const LABEL_STYLES = new Set(['strong', 'muted', 'accent', 'blue', 'alert', 'small', 'chip', 'white', 'black']);
const HEX = /^#[0-9a-f]{6}$/i;

const DIRS = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'];

const PUNCT_DEFAULT = { stop: '. ', colon: ': ', comma: ', ' };
const PUNCT = {
  ja: { stop: '。', colon: '：', comma: '、' },
  // French puts a narrow no-break space before a colon.
  fr: { ...PUNCT_DEFAULT, colon: '\u202f: ' },
};

const finite = (v) => typeof v === 'number' && Number.isFinite(v);
// A prefix is a symbol or two and a space, never words: "× ", "±", "≈ ".
const PREFIX = /^[^\p{L}\p{N}]{1,3}$/u;
const isPt = (p) => Array.isArray(p) && p.length === 2 && finite(p[0]) && finite(p[1]);
// The well formed rings of a 'rings' shape: flat lists of at least three points.
const rings = (s) => (Array.isArray(s.rings) ? s.rings : []).filter((r) => Array.isArray(r) && r.length >= 6 && r.length % 2 === 0 && r.every(finite));
// Coordinates to a tenth of a unit: short, and the same text on the server and in the browser.
const at = (v) => Math.round(v * 10) / 10;
const pctOf = (v, total) => Math.round((v / total) * 10000) / 100;

// The width of a text in px at a font size, estimated from its characters
// (no measuring): wide for CJK, narrow for i, l, punctuation and spaces.
export function textWidth(s, size = FONT) {
  let w = 0;
  for (const ch of String(s)) {
    const c = ch.codePointAt(0);
    if ((c >= 0x2e80 && c <= 0x9fff) || (c >= 0xac00 && c <= 0xd7af) || (c >= 0xff00 && c <= 0xffef)) w += 1.0;
    else if (/[0-9]/.test(ch)) w += 0.6;
    else if (/[iljtfrI.,:;'|!()\[\] ]/.test(ch) || c === 0x202f || c === 0xa0) w += 0.32;
    else if (/[MWmw@%]/.test(ch)) w += 0.9;
    else if (/[A-Z]/.test(ch)) w += 0.68;
    else w += 0.6;
  }
  // A little more than Inter needs, for the fallback fonts.
  return w * size * 1.04;
}

// The text of a label: its name and its formatted value.
function labelText(l, words, fmt, P) {
  const name = l.word != null ? (words[l.word] ?? '') : l.text != null ? String(l.text) : l.name != null ? String(l.name) : '';
  const hasValue = l.value !== undefined && l.value !== null;
  // count: a whole number of the value, "4 × 300 mm" (boxes along a side);
  // prefix: a symbol written before the value as given, "× 100", "±5%".
  const times = finite(l.count) && hasValue ? `${fmt('int', l.count)} × ` : '';
  const pre = hasValue && typeof l.prefix === 'string' && PREFIX.test(l.prefix) ? l.prefix : '';
  const val = hasValue ? pre + times + fmt(l.format || 'num2', l.value) : '';
  if (!name) return val;
  if (!hasValue) return name;
  const join = l.join || (l.word != null || (l.text == null && l.name != null) ? 'colon' : 'eq');
  if (join === 'line') return `${name}\n${val}`;
  if (join === 'colon') return `${name}${P.colon}${val}`;
  if (join === 'space') return `${name} ${val}`;
  return `${name} = ${val}`;
}

// The box of a label relative to its anchor (px, y down): [left, right, top, bottom].
function boxOf(l) {
  const { w, h } = l;
  if (l.dir === 'c') {
    const [ox, oy] = l.offset;
    return [ox - w / 2, ox + w / 2, oy - h / 2, oy + h / 2];
  }
  const g = l.gap;
  const d = g * 0.7071;
  switch (l.dir) {
    case 'n': return [-w / 2, w / 2, -g - h, -g];
    case 's': return [-w / 2, w / 2, g, g + h];
    case 'e': return [g, g + w, -h / 2, h / 2];
    case 'w': return [-g - w, -g, -h / 2, h / 2];
    case 'ne': return [d, d + w, -d - h, -d];
    case 'nw': return [-d - w, -d, -d - h, -d];
    case 'se': return [d, d + w, d, d + h];
    default: return [-d - w, -d, d, d + h]; // sw
  }
}

// The compass direction nearest to a vector given with y up.
function compass(v) {
  const a = Math.atan2(v[1], v[0]); // y up, anticlockwise from +x
  const i = ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8; // 0 = e, 2 = n
  return ['e', 'ne', 'n', 'nw', 'w', 'sw', 's', 'se'][i];
}

const unit = (dx, dy) => { const n = Math.hypot(dx, dy) || 1; return [dx / n, dy / n]; };
const deg = (r) => (r * 180) / Math.PI;
const rad = (d) => (d * Math.PI) / 180;

// The angle of the ray from a to b, degrees in [0, 360), y up.
function rayAngle(a, b) { return ((deg(Math.atan2(b[1] - a[1], b[0] - a[0])) % 360) + 360) % 360; }

// The interior angle at v between the rays to p and q: start, sweep (anticlockwise, <= 180), bisector.
// A reflex angle (above 180°, the corner of a concave shape) goes the other way round.
function angleSpan(v, p, q, reflex = false) {
  const a1 = rayAngle(v, p); const a2 = rayAngle(v, q);
  let start = a1; let sweep = (((a2 - a1) % 360) + 360) % 360;
  if (sweep > 180) { start = a2; sweep = 360 - sweep; }
  if (reflex) { start += sweep; sweep = 360 - sweep; }
  const mid = rad(start + sweep / 2);
  return { start, sweep, bis: [Math.cos(mid), Math.sin(mid)] };
}

// Points along an arc (engine units) for the extent of the drawing.
function arcPoints(c, r, from, to) {
  const sweep = ((((to - from) % 360) + 360) % 360) || 360;
  const n = Math.max(2, Math.ceil(sweep / 10));
  const out = [];
  for (let i = 0; i <= n; i++) { const a = rad(from + (sweep * i) / n); out.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]); }
  return out;
}

// The model of a figure for a result: null when there is nothing to draw.
// fmt(format, value) formats a value in the page's language and currency.
export function figureModel(figure, data, fmt, lang) {
  if (!figure || !data || typeof data !== 'object' || !Array.isArray(data.shapes)) return null;
  const P = PUNCT[lang] || PUNCT_DEFAULT;
  const words = figure.words || {};
  const [rw, rh] = Array.isArray(figure.ratio) && figure.ratio[0] > 0 && figure.ratio[1] > 0 ? figure.ratio : [4, 3];
  let W = FIG_W; let H = at((FIG_W * rh) / rw);

  // Shapes and labels that are well formed; anything else is left out.
  const shapes = data.shapes.filter((s) => s && typeof s === 'object' && STYLES[s.style || 'outline']).slice(0, MAX_ITEMS);
  const rawLabels = [...(Array.isArray(data.labels) ? data.labels : [])];
  for (const s of shapes) if ((s.type === 'dim' || s.type === 'angle') && s.label) rawLabels.push({ ...s.label, owner: s });
  const labels = rawLabels.filter((l) => l && isPt(l.owner ? (l.owner.type === 'dim' ? l.owner.from : l.owner.at) : l.at)).slice(0, MAX_ITEMS).map((l) => {
    const text = labelText(l, words, fmt, P);
    const size = l.style === 'small' || l.style === 'chip' ? FONT_SMALL : FONT;
    const lines = text.split('\n');
    const w = Math.max(...lines.map((x) => textWidth(x, size))) + 6;
    const h = lines.length * size * LINE + 2;
    return { src: l, text, w, h, style: LABEL_STYLES.has(l.style) ? l.style : '', aria: l.aria !== false };
  }).filter((l) => l.text);

  // Extent items: an anchor in engine units and a box around it in px.
  const items = [];
  const pt = (p, e = 2) => { if (isPt(p)) items.push({ x: p[0], y: p[1], l: -e, r: e, t: -e, b: e }); };
  for (const s of shapes) {
    switch (s.type) {
      case 'polygon': case 'polyline': (s.points || []).forEach((p) => pt(p)); break;
      case 'line': case 'arrow': pt(s.from, s.type === 'arrow' ? 7 : 2); pt(s.to, s.type === 'arrow' ? 7 : 2); break;
      case 'circle': if (isPt(s.at) && finite(s.r)) { pt([s.at[0] - s.r, s.at[1]]); pt([s.at[0] + s.r, s.at[1]]); pt([s.at[0], s.at[1] - s.r]); pt([s.at[0], s.at[1] + s.r]); } break;
      case 'arc': if (isPt(s.at) && finite(s.r) && finite(s.from) && finite(s.to)) arcPoints(s.at, s.r, s.from, s.to).forEach((p) => pt(p)); break;
      case 'rect': case 'grid': if (isPt(s.at) && finite(s.w) && finite(s.h)) {
        const ww = s.type === 'grid' ? s.w * (s.nx || 1) : s.w; const hh = s.type === 'grid' ? s.h * (s.ny || 1) : s.h;
        pt(s.at); pt([s.at[0] + ww, s.at[1] + hh]);
      } break;
      case 'dots': (s.points || []).forEach((p) => pt(p, (s.size || 4) + 1)); break;
      case 'rings': { // the corners of the box round every ring
        const xs = []; const ys = [];
        for (const r of rings(s)) for (let i = 0; i < r.length; i += 2) { xs.push(r[i]); ys.push(r[i + 1]); }
        if (xs.length) { pt([Math.min(...xs), Math.min(...ys)]); pt([Math.max(...xs), Math.max(...ys)]); }
        break;
      }
      case 'angle': pt(s.at, (s.r || ANGLE_R) + 2); break;
      case 'dim': if (isPt(s.from) && isPt(s.to)) {
        const [nx, ny] = dimNormal(s);
        const o = s.offset ?? 16;
        for (const p of [s.from, s.to]) {
          const ex = nx * o; const ey = -ny * o; // screen, y down
          items.push({ x: p[0], y: p[1], l: Math.min(0, ex) - 5, r: Math.max(0, ex) + 5, t: Math.min(0, ey) - 5, b: Math.max(0, ey) + 5 });
        }
      } break;
      default: break;
    }
  }
  if (!items.length) return null;

  // Placement of each label (its anchor and its direction).
  for (const l of labels) placeLabel(l);
  let fit = fitBox(items, labels, W, H, data.maxScale);
  // A wide figure that would be drawn smaller than its least scale keeps that
  // scale: its box grows to the drawing's own size (and is never shorter).
  const least = figure.wide ? (finite(data.minScale) && data.minScale > 0 ? data.minScale : 1) : 0;
  const H0 = H;
  let wide = false;
  const widen = () => { [W, H] = wideBox(items, labels, least, H0); fit = fitBox(items, labels, W, H, least); wide = true; };
  if (fit.s < least) widen();
  // Labels that would cover a line of the drawing or another label take
  // their next free place; the drawing is fitted again after each round.
  for (let round = 0; round < 3; round++) {
    if (!chooseLabels(labels, shapes, fit, round === 0, W, H) && round > 0) break;
    fit = fitBox(items, labels, W, H, wide ? least : data.maxScale);
  }
  if (least && fit.s < least - 1e-9) widen();
  const { s, tx, ty } = fit;
  const X = (p) => s * p[0] + tx;
  const Y = (p) => -s * p[1] + ty;

  const out = shapes.map((sh) => shapePath(sh, X, Y, s)).filter(Boolean);
  // An optional label that can only sit over another label is left out of
  // the drawing (its words stay in the text alternative, its value in the results).
  const kept = [];
  const dots = avoidDots(shapes, X, Y);
  for (const l of [...labels.filter((x) => !x.src.optional), ...labels.filter((x) => x.src.optional)]) {
    const box = screenBox(l, X, Y);
    if (l.src.optional && (kept.some((k) => boxesMeet(k.box, box)) || dotsUnder(dots, box, X(l.anchor), Y(l.anchor)))) continue;
    kept.push({ l, box });
  }
  const shown = labels.filter((l) => kept.some((k) => k.l === l));
  // Leader lines, under everything else: from the point a label names to the place it took.
  const leaders = shown.filter((l) => isPt(l.src.leader))
    .map((l) => shapePath({ type: 'line', from: l.src.leader, to: l.anchor, style: 'guide' }, X, Y, s)).filter(Boolean);
  out.unshift(...leaders);
  const placed = shown.map((l) => {
    const ax = X(l.anchor); const ay = Y(l.anchor);
    return {
      text: l.text, dir: l.dir, style: l.style,
      left: pctOf(ax, W), top: pctOf(ay, H),
      ...(l.dir === 'c' ? { dx: at(l.offset[0]), dy: at(l.offset[1]) } : { gap: at(l.gap) }),
    };
  });

  const caption = figure.label || '';
  const note = data.note ? words[data.note] || '' : '';
  const ariaItems = Array.isArray(data.aria)
    ? data.aria.map((a) => labelText(a, words, fmt, P)).filter(Boolean)
    : labels.filter((l) => l.aria).map((l) => l.text.replace(/\n/g, ' '));
  // An engine's own list (data.aria) is read as given, repeats included (two
  // bands of the same colour on a resistor); the texts of the labels once each.
  const aria = [caption, note, (Array.isArray(data.aria) ? ariaItems : [...new Set(ariaItems)]).join(P.comma)].filter(Boolean).join(P.stop);
  if (!wide) return { w: W, h: H, shapes: out, labels: placed, caption, note, aria };
  // A wide figure: the point to show first (as a share of the width, in %) and
  // the words that say the drawing scrolls.
  const scroll = words.scroll || '';
  return {
    w: W, h: H, shapes: out, labels: placed, caption, note: [note, scroll].filter(Boolean).join(P.stop), aria, wide: true,
    focus: isPt(data.focus) ? pctOf(X(data.focus), W) : 50,
  };
}

// The box of a wide figure: the drawing's own size at scale s (px, with the
// padding round it), never shorter than the box its ratio gives.
function wideBox(items, labels, s, H0) {
  let x0 = Infinity; let x1 = -Infinity; let y0 = Infinity; let y1 = -Infinity;
  const add = (x, y, l, r, t, b) => {
    x0 = Math.min(x0, s * x + l); x1 = Math.max(x1, s * x + r);
    y0 = Math.min(y0, -s * y + t); y1 = Math.max(y1, -s * y + b);
  };
  for (const it of items) add(it.x, it.y, it.l, it.r, it.t, it.b);
  for (const l of labels) { const [bl, br, bt, bb] = boxOf(l); add(l.anchor[0], l.anchor[1], bl, br, bt, bb); }
  return [Math.ceil(x1 - x0 + 2 * PAD) + 1, Math.max(H0, Math.ceil(y1 - y0 + 2 * PAD) + 1)];
}

// The unit normal (engine units, y up) to the left of a dimension's direction.
function dimNormal(s) {
  const [ux, uy] = unit(s.to[0] - s.from[0], s.to[1] - s.from[1]);
  return [-uy, ux];
}

// The anchor of a label and the places it may take, in order of preference:
// l.cands, each { dir, gap } or { dir: 'c', offset } (px, y down).
function placeLabel(l) {
  const src = l.src;
  const owner = src.owner;
  if (owner && owner.type === 'dim') {
    const [nx, ny] = dimNormal(owner);
    const o = owner.offset ?? 16;
    const sign = o < 0 ? -1 : 1;
    l.anchor = [(owner.from[0] + owner.to[0]) / 2, (owner.from[1] + owner.to[1]) / 2];
    l.dims = { o, nx, ny };
    // Past the arrowheads, which reach about 4 px to each side of the line;
    // when that place is taken (a short dimension next to a longer one), in
    // line with the dimension past its far end, or its near end, clear of the
    // extension line there.
    const [ux, uy] = unit(owner.to[0] - owner.from[0], owner.to[1] - owner.from[1]);
    const t = (l.w / 2) * Math.abs(ux) + (l.h / 2) * Math.abs(uy) + 7;
    const past = (end, k) => ({ dir: 'c', anchor: end, offset: [nx * o + k * ux * t, -(ny * o + k * uy * t)] });
    l.cands = [{ dir: compass([nx * sign, ny * sign]), gap: Math.abs(o) + 6 }, past(owner.to, 1), past(owner.from, -1)];
  } else if (owner && owner.type === 'angle') {
    // Inside the angle on its bisector, far enough that the label clears both
    // sides and short of the sides' far ends (reach: the shorter side, engine
    // units); else beside the arc or outside, opposite the bisector.
    const { sweep, bis } = angleSpan(owner.at, owner.from, owner.to, owner.reflex);
    const R = owner.r || ANGLE_R;
    const rho = 0.5 * Math.hypot(l.w, l.h) * 0.8;
    const half = rad(sweep / 2);
    // The nearest point on the bisector (px, up to 72) where the label's box
    // clears the arc and both sides, taken as rays from the corner.
    const rays = [owner.from, owner.to].map((p) => unit(p[0] - owner.at[0], -(p[1] - owner.at[1])));
    let inside = Infinity;
    for (let t = R + 3; t <= 72; t += 1) {
      const cx = bis[0] * t; const cy = -bis[1] * t;
      const box = [cx - l.w / 2 - 1, cx + l.w / 2 + 1, cy - l.h / 2 - 1, cy + l.h / 2 + 1];
      if (Math.hypot(Math.max(box[0], 0, -box[1]), Math.max(box[2], 0, -box[3])) < R + 3) continue;
      if (rays.some(([ux, uy]) => segHitsBox([0, 0, ux * 400, uy * 400], box))) continue;
      inside = t;
      break;
    }
    const reach = Math.min(Math.hypot(owner.from[0] - owner.at[0], owner.from[1] - owner.at[1]), Math.hypot(owner.to[0] - owner.at[0], owner.to[1] - owner.at[1]));
    const out = DIRS.indexOf(compass([-bis[0], -bis[1]]));
    l.anchor = owner.at;
    const ins = [
      ...(inside <= 72 ? [{ dir: 'c', offset: [bis[0] * inside, -bis[1] * inside], reach, need: (inside + rho) * Math.cos(half) }] : []),
      { dir: compass(bis), gap: R + 3, reach, need: R + 3 + l.h },
    ];
    const outs = [...[0, 1, -1, 2, -2].map((k) => ({ dir: DIRS[(out + k + 8) % 8], gap: 5 })), { dir: DIRS[out], gap: 5 + l.h }];
    // Beside the arc, just outside the angle along one of its sides (beside:
    // 'from' or 'to'), for a narrow angle whose inside is far from its corner.
    const side = owner.beside === 'from' ? owner.from : owner.beside === 'to' ? owner.to : null;
    const beside = [];
    if (side) {
      const [ux, uy] = unit(side[0] - owner.at[0], -(side[1] - owner.at[1]));
      const other = owner.beside === 'from' ? owner.to : owner.from;
      const [vx, vy] = unit(other[0] - owner.at[0], -(other[1] - owner.at[1]));
      let [nx, ny] = [-uy, ux];
      if (nx * vx + ny * vy > 0) { nx = -nx; ny = -ny; }
      const along = (l.w / 2) * Math.abs(ux) + (l.h / 2) * Math.abs(uy);
      const across = (l.w / 2) * Math.abs(nx) + (l.h / 2) * Math.abs(ny);
      const t = R + along; const o = 3 + across;
      // Its middle, not its far end, has to stay on the side (it sits beside it, not on it).
      beside.push({ dir: 'c', offset: [ux * t + nx * o, uy * t + ny * o], reach, need: t });
    }
    // A wide angle (110° to 180°) has little room inside near its corner; an
    // angle marked near keeps its label on its own side (an angle at the
    // centre of a circle, where the other side means another angle).
    l.cands = [...beside, ...(owner.near ? ins : sweep >= 110 && sweep <= 180 ? [...outs, ...ins] : [...ins, ...outs])];
  } else {
    l.anchor = src.at;
    if (src.dir === 'c' || src.dir === undefined) {
      const o = isPt(src.offset) ? src.offset : [0, 0];
      const anchors = [src.at, ...(Array.isArray(src.alts) ? src.alts.filter(isPt) : [])];
      l.cands = anchors.map((a) => ({ dir: 'c', offset: [o[0], -o[1]], anchor: a }));
    } else {
      // The asked direction first, at the anchor and then at the other points
      // the engine allows (alts: further along a side), then the next directions.
      const dir = Array.isArray(src.dir) ? compass(src.dir) : DIRS.includes(src.dir) ? src.dir : 'n';
      const gap = finite(src.gap) ? src.gap : 6;
      const i = DIRS.indexOf(dir);
      const anchors = [src.at, ...(Array.isArray(src.alts) ? src.alts.filter(isPt) : [])];
      // A direction given as a vector (the outward normal of a side) first
      // puts the label straight out along it, its nearest corner `gap` px
      // from the point, so that it clears a slanted side; then the compass.
      // When every place near is taken, the same places further out.
      const exact = (g) => {
        if (!Array.isArray(src.dir)) return [];
        const [nx, ny] = unit(src.dir[0], -src.dir[1]);
        const t = g + (l.w / 2) * Math.abs(nx) + (l.h / 2) * Math.abs(ny);
        return Number.isFinite(t) ? anchors.map((a) => ({ dir: 'c', offset: [nx * t, ny * t], anchor: a })) : [];
      };
      const around = (g, from) => [0, 1, -1, 2, -2, 3, -3, 4].flatMap((k) => from.map((a) => ({ dir: DIRS[(i + k + 8) % 8], gap: g, anchor: a })));
      l.cands = src.fixed ? [{ dir, gap }] : [...exact(gap), ...around(gap, anchors), ...exact(gap + 16), ...around(gap + 16, anchors.slice(0, 1))];
    }
  }
  l.base = l.anchor;
  setPlace(l, 0);
}
function setPlace(l, i) {
  const c = l.cands[i];
  l.pick = i;
  l.dir = c.dir;
  l.gap = c.gap ?? 0;
  l.offset = c.offset || [0, 0];
  l.anchor = c.anchor || l.base;
}

// The largest uniform scale at which every item and label fits the box, and
// the translation that centres the drawing.
function fitBox(items, labels, W, H, maxScale) {
  const all = [...items];
  for (const l of labels) {
    const [bl, br, bt, bb] = boxOf(l);
    all.push({ x: l.anchor[0], y: l.anchor[1], l: bl, r: br, t: bt, b: bb });
  }
  // Screen x = s * x + tx + offset; screen y = -s * y + ty + offset.
  const spanAt = (s, axis) => {
    let lo = Infinity; let hi = -Infinity;
    for (const it of all) {
      const c = axis === 'x' ? s * it.x : -s * it.y;
      const a = c + (axis === 'x' ? it.l : it.t);
      const b = c + (axis === 'x' ? it.r : it.b);
      if (a < lo) lo = a;
      if (b > hi) hi = b;
    }
    return [lo, hi];
  };
  const best = (axis, room) => {
    const xs = all.map((it) => (axis === 'x' ? it.x : it.y));
    const span = Math.max(...xs) - Math.min(...xs);
    if (!(span > 0)) return Infinity;
    const fits = (s) => { const [lo, hi] = spanAt(s, axis); return hi - lo <= room; };
    let hiS = room / span;
    if (fits(hiS)) return hiS;
    let loS = 0;
    for (let i = 0; i < 48; i++) { const m = (loS + hiS) / 2; if (fits(m)) loS = m; else hiS = m; }
    return loS;
  };
  const sx = best('x', W - 2 * PAD);
  const sy = best('y', H - 2 * PAD);
  let s = Math.min(sx, sy);
  if (finite(maxScale) && maxScale > 0) s = Math.min(s, maxScale);
  if (!Number.isFinite(s)) s = 1;
  // A drawing whose labels leave no room at all is still drawn, small.
  if (!(s > 0)) {
    const xs = all.map((it) => it.x); const ys = all.map((it) => it.y);
    const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) || 1;
    s = (0.3 * Math.min(W, H)) / span;
  }
  const [x0, x1] = spanAt(s, 'x');
  const [y0, y1] = spanAt(s, 'y');
  return { s, tx: (W - (x0 + x1)) / 2, ty: (H - (y0 + y1)) / 2 };
}

// The line segments of the shapes a label should not cover, in screen units.
// Each segment carries its weight: a solid line counts twice, a thin or
// dashed one (a diagonal, a guide that matters) once.
function keySegments(shapes, X, Y, s) {
  const segs = [];
  let wt = 2;
  const add = (a, b) => segs.push([X(a), Y(a), X(b), Y(b), wt]);
  for (const sh of shapes) {
    if (!KEY.has(sh.style || 'outline')) continue;
    wt = sh.style === 'dashed' || sh.style === 'thin' ? 1 : 2;
    const pts = sh.points || [];
    switch (sh.type) {
      case 'polygon': pts.forEach((p, i) => { if (isPt(p) && isPt(pts[(i + 1) % pts.length])) add(p, pts[(i + 1) % pts.length]); }); break;
      case 'polyline': pts.forEach((p, i) => { if (i && isPt(p) && isPt(pts[i - 1])) add(pts[i - 1], p); }); break;
      case 'line': case 'arrow': if (isPt(sh.from) && isPt(sh.to)) add(sh.from, sh.to); break;
      case 'rect': if (isPt(sh.at)) {
        const [x, y] = sh.at; const c = [[x, y], [x + sh.w, y], [x + sh.w, y + sh.h], [x, y + sh.h]];
        c.forEach((p, i) => add(p, c[(i + 1) % 4]));
      } break;
      case 'circle': if (isPt(sh.at)) { const c = arcPoints(sh.at, sh.r, 0, 360); c.forEach((p, i) => { if (i) add(c[i - 1], p); }); } break;
      case 'arc': if (isPt(sh.at)) { const c = arcPoints(sh.at, sh.r, sh.from, sh.to); c.forEach((p, i) => { if (i) add(c[i - 1], p); }); } break;
      case 'rings': for (const r of rings(sh)) for (let i = 2; i < r.length; i += 2) add([r[i - 2], r[i - 1]], [r[i], r[i + 1]]); break;
      case 'dim': if (isPt(sh.from) && isPt(sh.to)) {
        const [nx, ny] = dimNormal(sh); const o = sh.offset ?? 16;
        segs.push([X(sh.from) + nx * o, Y(sh.from) - ny * o, X(sh.to) + nx * o, Y(sh.to) - ny * o, wt]);
      } break;
      default: break;
    }
  }
  return segs;
}

// Whether a segment crosses a box [x0, x1, y0, y1] (Liang and Barsky clipping).
function segHitsBox([ax, ay, bx, by], [x0, x1, y0, y1]) {
  let t0 = 0; let t1 = 1;
  const dx = bx - ax; const dy = by - ay;
  const clip = (p, q) => {
    if (p === 0) return q >= 0;
    const r = q / p;
    if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; }
    return true;
  };
  return clip(-dx, ax - x0) && clip(dx, x1 - ax) && clip(-dy, ay - y0) && clip(dy, y1 - ay) && t0 <= t1;
}

function screenBox(l, X, Y) {
  const [bl, br, bt, bb] = boxOf(l);
  const ax = X(l.anchor); const ay = Y(l.anchor);
  return [ax + bl + 1.5, ax + br - 1.5, ay + bt + 1.5, ay + bb - 1.5];
}
const boxesMeet = (a, b) => a[0] < b[1] + 2 && b[0] < a[1] + 2 && a[2] < b[3] + 2 && b[2] < a[3] + 2;
// The dots marked avoid (the places on a map), each a screen box [x0, x1, y0, y1]
// with its centre, and how many of them a label's box covers, all but the dot
// at the label's own anchor (the one it names).
function avoidDots(shapes, X, Y) {
  const dots = [];
  for (const sh of shapes) {
    if (sh.type !== 'dots' || !sh.avoid) continue;
    const r = (sh.size || 4) + 1;
    for (const p of (sh.points || []).filter(isPt)) dots.push([X(p) - r, X(p) + r, Y(p) - r, Y(p) + r, X(p), Y(p)]);
  }
  return dots;
}
const dotsUnder = (dots, box, ax, ay) => dots.filter((d) => (Math.abs(d[4] - ax) > 0.5 || Math.abs(d[5] - ay) > 0.5)
  && d[0] < box[1] && box[0] < d[1] && d[2] < box[3] && box[2] < d[3]).length;

// Picks for each label the first of its places that covers no line of the
// drawing and no other label, or else the place that covers the fewest (a
// solid line counts 2, a thin or dashed one 1, a label 6). The first round places the labels
// one by one, each avoiding those before it (labels with one place first,
// then the labels of angles, then the rest); a later round moves a label
// away from any other. True when any label moved.
function chooseLabels(labels, shapes, { s, tx, ty }, first, W, H) {
  const X = (p) => s * p[0] + tx;
  const Y = (p) => -s * p[1] + ty;
  const segs = keySegments(shapes, X, Y, s);
  // A dot marked avoid under a label counts as a solid line.
  const dots = avoidDots(shapes, X, Y);
  // The line a label belongs to (a dimension's, or the one it sits on: on) is not in its way.
  const ownLine = (l) => {
    if (l.dims) {
      const { o, nx, ny } = l.dims; const f = l.src.owner.from; const t = l.src.owner.to;
      return [X(f) + nx * o, Y(f) - ny * o, X(t) + nx * o, Y(t) - ny * o];
    }
    const on = l.src.on;
    return Array.isArray(on) && isPt(on[0]) && isPt(on[1]) ? [X(on[0]), Y(on[0]), X(on[1]), Y(on[1])] : null;
  };
  const same = (g, m) => m && ((Math.abs(g[0] - m[0]) + Math.abs(g[1] - m[1]) + Math.abs(g[2] - m[2]) + Math.abs(g[3] - m[3]) < 0.5)
    || (Math.abs(g[0] - m[2]) + Math.abs(g[1] - m[3]) + Math.abs(g[2] - m[0]) + Math.abs(g[3] - m[1]) < 0.5));
  const cost = (l, box, others) => {
    const mine = ownLine(l);
    const cand = l.cands[l.pick];
    let c = cand.reach !== undefined && cand.need > 0.9 * s * cand.reach ? 4 : 0;
    // A line must keep clear of the text by its half width and a pixel or two.
    const near = [box[0] - 2.5, box[1] + 2.5, box[2] - 2.5, box[3] + 2.5];
    for (const g of segs) if (!same(g, mine) && segHitsBox(g, near)) c += g[4];
    if (dots.length) c += 2 * dotsUnder(dots, box, X(l.anchor), Y(l.anchor));
    for (const b of others) if (boxesMeet(b, box)) c += 6;
    if (l.src.inside) c += (Math.max(0, -box[0]) + Math.max(0, box[1] - W) + Math.max(0, -box[2]) + Math.max(0, box[3] - H)) / 20;
    // A leader line should not run through another label.
    if (isPt(l.src.leader)) {
      const ld = [X(l.src.leader), Y(l.src.leader), X(l.anchor), Y(l.anchor)];
      for (const b of others) if (segHitsBox(ld, b)) c += 3;
    }
    return c;
  };
  const rank = (l) => (l.cands.length === 1 ? 0 : l.src.owner?.type === 'angle' ? 1 : 2);
  const order = [0, 1, 2].flatMap((r) => labels.filter((l) => rank(l) === r));
  const boxes = new Map(labels.map((l) => [l, screenBox(l, X, Y)]));
  const done = [];
  let moved = false;
  for (const l of order) {
    const others = first ? done : labels.filter((o) => o !== l).map((o) => boxes.get(o));
    const was = l.pick;
    let best = -1; let bestCost = Infinity;
    for (let i = 0; i < l.cands.length; i++) {
      setPlace(l, i);
      const c = cost(l, screenBox(l, X, Y), others);
      if (c < bestCost) { best = i; bestCost = c; }
      if (c === 0) break;
    }
    setPlace(l, best);
    if (best !== was) moved = true;
    const box = screenBox(l, X, Y);
    boxes.set(l, box);
    done.push(box);
  }
  return moved;
}

// One shape as an SVG path with its paint.
function shapePath(sh, X, Y, s) {
  const st = STYLES[sh.style || 'outline'];
  const fill = HEX.test(sh.fill || '') && ['polygon', 'rect', 'circle'].includes(sh.type) ? sh.fill : st.fill;
  const p = (q) => `${at(X(q))} ${at(Y(q))}`;
  let d = '';
  let filled = Boolean(fill);
  switch (sh.type) {
    case 'polygon': {
      const pts = (sh.points || []).filter(isPt);
      if (pts.length < 2) return null;
      d = `M${pts.map(p).join('L')}Z`;
      break;
    }
    case 'polyline': {
      const pts = (sh.points || []).filter(isPt);
      if (pts.length < 2) return null;
      d = `M${pts.map(p).join('L')}`;
      filled = false;
      break;
    }
    case 'line':
      if (!isPt(sh.from) || !isPt(sh.to)) return null;
      d = `M${p(sh.from)}L${p(sh.to)}`;
      filled = false;
      break;
    case 'arrow': {
      if (!isPt(sh.from) || !isPt(sh.to)) return null;
      const bx = X(sh.to); const by = Y(sh.to);
      const [ux, uy] = unit(bx - X(sh.from), by - Y(sh.from));
      const head = (a) => { const c = Math.cos(a); const n = Math.sin(a); return `${at(bx - 7 * (ux * c - uy * n))} ${at(by - 7 * (uy * c + ux * n))}`; };
      d = `M${p(sh.from)}L${at(bx)} ${at(by)}M${head(0.45)}L${at(bx)} ${at(by)}L${head(-0.45)}`;
      filled = false;
      break;
    }
    case 'circle': {
      if (!isPt(sh.at) || !finite(sh.r)) return null;
      const r = at(s * sh.r); const cx = at(X(sh.at)); const cy = at(Y(sh.at));
      d = `M${at(cx - r)} ${cy}a${r} ${r} 0 1 0 ${at(2 * r)} 0a${r} ${r} 0 1 0 ${at(-2 * r)} 0Z`;
      break;
    }
    case 'arc': {
      if (!isPt(sh.at) || !finite(sh.r) || !finite(sh.from) || !finite(sh.to)) return null;
      const sweep = ((((sh.to - sh.from) % 360) + 360) % 360) || 360;
      const r = at(s * sh.r);
      const a = (t) => [sh.at[0] + sh.r * Math.cos(rad(t)), sh.at[1] + sh.r * Math.sin(rad(t))];
      if (sweep >= 359.99) {
        d = `M${p(a(0))}A${r} ${r} 0 1 0 ${p(a(180))}A${r} ${r} 0 1 0 ${p(a(0))}`;
      } else {
        d = `M${p(a(sh.from))}A${r} ${r} 0 ${sweep > 180 ? 1 : 0} 0 ${p(a(sh.from + sweep))}`;
      }
      filled = false;
      break;
    }
    case 'rect':
      if (!isPt(sh.at) || !finite(sh.w) || !finite(sh.h)) return null;
      d = `M${p(sh.at)}L${p([sh.at[0] + sh.w, sh.at[1]])}L${p([sh.at[0] + sh.w, sh.at[1] + sh.h])}L${p([sh.at[0], sh.at[1] + sh.h])}Z`;
      break;
    case 'grid': {
      if (!isPt(sh.at) || !finite(sh.w) || !finite(sh.h)) return null;
      // The outline (which takes the fill) and the inner lines between the cells.
      const nx = Math.max(1, Math.min(500, Math.floor(sh.nx || 1))); const ny = Math.max(1, Math.min(500, Math.floor(sh.ny || 1)));
      const [x0, y0] = sh.at; const x1 = x0 + nx * sh.w; const y1 = y0 + ny * sh.h;
      d = `M${p([x0, y0])}L${p([x1, y0])}L${p([x1, y1])}L${p([x0, y1])}Z`;
      for (let i = 1; i < nx; i++) d += `M${p([x0 + i * sh.w, y0])}L${p([x0 + i * sh.w, y1])}`;
      for (let j = 1; j < ny; j++) d += `M${p([x0, y0 + j * sh.h])}L${p([x1, y0 + j * sh.h])}`;
      break;
    }
    case 'rings': {
      // A point that rounds to the one before it is left out, and so is a
      // last point back on the first: Z closes the ring.
      for (const r of rings(sh)) {
        const qs = [];
        for (let i = 0; i < r.length; i += 2) {
          const q = p([r[i], r[i + 1]]);
          if (q !== qs[qs.length - 1]) qs.push(q);
        }
        if (qs.length > 1 && qs[qs.length - 1] === qs[0]) qs.pop();
        if (qs.length >= 3) d += `M${qs.join('L')}Z`;
      }
      if (!d) return null;
      break;
    }
    case 'dots': {
      const r = sh.size || 4;
      d = (sh.points || []).filter(isPt).map((q) => `M${at(X(q) - r)} ${at(Y(q))}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`).join('');
      if (!d) return null;
      break;
    }
    case 'angle': {
      if (!isPt(sh.at) || !isPt(sh.from) || !isPt(sh.to)) return null;
      const R = sh.r || ANGLE_R;
      const { start, sweep } = angleSpan(sh.at, sh.from, sh.to, sh.reflex);
      const vx = X(sh.at); const vy = Y(sh.at);
      const sp = (t, rr) => `${at(vx + rr * Math.cos(rad(t)))} ${at(vy - rr * Math.sin(rad(t)))}`;
      if (sh.right) {
        const q = R * 0.7;
        const u1 = rad(start); const u2 = rad(start + sweep);
        const c1 = [vx + q * Math.cos(u1), vy - q * Math.sin(u1)];
        const c2 = [vx + q * Math.cos(u2), vy - q * Math.sin(u2)];
        d = `M${at(c1[0])} ${at(c1[1])}L${at(c1[0] + c2[0] - vx)} ${at(c1[1] + c2[1] - vy)}L${at(c2[0])} ${at(c2[1])}`;
      } else {
        d = `M${sp(start, R)}A${R} ${R} 0 ${sweep > 180 ? 1 : 0} 0 ${sp(start + sweep, R)}`;
      }
      filled = false;
      break;
    }
    case 'dim': {
      if (!isPt(sh.from) || !isPt(sh.to)) return null;
      const [nx, ny] = dimNormal(sh);
      const o = sh.offset ?? 16;
      const sx = nx; const sy = -ny; // screen normal
      const f = [X(sh.from), Y(sh.from)]; const t = [X(sh.to), Y(sh.to)];
      const sign = o < 0 ? -1 : 1;
      const ext = (q) => `M${at(q[0] + sx * 3 * sign)} ${at(q[1] + sy * 3 * sign)}L${at(q[0] + sx * (o + 4 * sign))} ${at(q[1] + sy * (o + 4 * sign))}`;
      const a = [f[0] + sx * o, f[1] + sy * o]; const b = [t[0] + sx * o, t[1] + sy * o];
      const [ux, uy] = unit(b[0] - a[0], b[1] - a[1]);
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const hd = Math.min(6, len / 3);
      const head = (q, dirn) => {
        const c = Math.cos(0.45); const n = Math.sin(0.45);
        const hx = ux * dirn; const hy = uy * dirn;
        return `M${at(q[0] + hd * (hx * c - hy * n))} ${at(q[1] + hd * (hy * c + hx * n))}L${at(q[0])} ${at(q[1])}L${at(q[0] + hd * (hx * c + hy * n))} ${at(q[1] + hd * (hy * c - hx * n))}`;
      };
      d = `${ext(f)}${ext(t)}M${at(a[0])} ${at(a[1])}L${at(b[0])} ${at(b[1])}${head(a, 1)}${head(b, -1)}`;
      filled = false;
      break;
    }
    default: return null;
  }
  return {
    d,
    stroke: st.stroke || 'none',
    width: st.width || 0,
    fill: filled && fill ? fill : 'none',
    ...(filled && fill && st.opacity && fill === st.fill ? { opacity: st.opacity } : {}),
    ...(st.dash ? { dash: st.dash } : {}),
  };
}

// ---- Helpers for the engines: plain data in the shape the model reads. ----

const r4 = (v) => { const x = Math.round(v * 10000) / 10000; return x === 0 ? 0 : x; };
const P2 = (p) => [r4(p[0]), r4(p[1])];

// A label; `opts` adds word, value, format, join, style, gap, fixed, aria.
export function figLabel(p, dir, text, opts = {}) {
  return { at: P2(p), dir, ...(text != null ? { text: String(text) } : {}), ...opts };
}

// The labels of a polygon's sides at their midpoints, each pushed outwards.
export function sideLabels(points, items) {
  const n = points.length;
  let area2 = 0;
  for (let i = 0; i < n; i++) { const a = points[i]; const b = points[(i + 1) % n]; area2 += a[0] * b[1] - b[0] * a[1]; }
  const ccw = area2 > 0;
  return items.map((it, i) => {
    if (!it) return null;
    const a = points[i]; const b = points[(i + 1) % n];
    const [ux, uy] = unit(b[0] - a[0], b[1] - a[1]);
    const out = ccw ? [uy, -ux] : [-uy, ux];
    const along = (t) => P2([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    return { at: along(0.5), alts: [along(0.3), along(0.7)], dir: [r4(out[0]), r4(out[1])], gap: 5, ...it };
  }).filter(Boolean);
}

// The names of a polygon's corners, each pushed away from the centroid.
export function cornerLabels(points, names, opts = {}) {
  const cx = points.reduce((s, p) => s + p[0], 0) / points.length;
  const cy = points.reduce((s, p) => s + p[1], 0) / points.length;
  return points.map((p, i) => (names[i] == null ? null : { at: P2(p), dir: [r4(p[0] - cx), r4(p[1] - cy)], gap: 4, text: String(names[i]), style: 'strong', aria: false, ...opts })).filter(Boolean);
}

// The figure data with rounded points (engine units, y up).
export function figure({ shapes, labels = [], note, aria, maxScale, minScale, focus }) {
  const round = (s) => {
    const o = { ...s };
    for (const k of ['from', 'to', 'at']) if (isPt(o[k])) o[k] = P2(o[k]);
    if (Array.isArray(o.points)) o.points = o.points.map(P2);
    if (Array.isArray(o.rings)) o.rings = o.rings.map((r) => (Array.isArray(r) ? r.map((v) => (finite(v) ? r4(v) : v)) : r));
    for (const k of ['r', 'w', 'h']) if (finite(o[k])) o[k] = r4(o[k]);
    return o;
  };
  const roundLabel = (l) => ({
    ...l,
    ...(isPt(l.at) ? { at: P2(l.at) } : {}),
    ...(Array.isArray(l.alts) ? { alts: l.alts.filter(isPt).map(P2) } : {}),
    ...(isPt(l.dir) ? { dir: P2(l.dir) } : {}),
    ...(Array.isArray(l.on) && l.on.every(isPt) ? { on: l.on.map(P2) } : {}),
    ...(isPt(l.leader) ? { leader: P2(l.leader) } : {}),
  });
  return {
    shapes: shapes.filter(Boolean).map(round), labels: labels.filter(Boolean).map(roundLabel), ...(note ? { note } : {}), ...(aria ? { aria } : {}), ...(finite(maxScale) ? { maxScale } : {}),
    ...(finite(minScale) ? { minScale } : {}), ...(isPt(focus) ? { focus: P2(focus) } : {}),
  };
}
