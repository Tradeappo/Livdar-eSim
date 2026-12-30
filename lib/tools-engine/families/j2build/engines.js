// Family j2build: engine functions (owned by its builder, round J group j2).
//
// Home, building and workshop geometry and mechanics: pool shock dose, pool
// table room size, roof truss, gambrel roof, birdsmouth cut, water heating
// time and cost, beam deflection, bending stress, bolt torque, bolt circle,
// firewood cords, balloon arch, segmented bowl, circle skirt, cross stitch
// fabric, clay shrinkage, carburetor size, roller chain length, curtain size,
// depth of field and battery charge time. Pure functions; every input is
// checked here.

import { j2err as err, j2need as need, j2pick as pick, j2qty as qty } from '../j2sci/engines.js';
import { figure } from '../../figure.js';

const DEG = Math.PI / 180;
const IN = 25.4; // mm per inch (exact)
const FT = 0.3048; // m per ft (exact)
const L_PER_USGAL = 3.785411784;

// ---- 1. Pool shock -------------------------------------------------------------------

export const QE_POOL_UNITS = { usgal: L_PER_USGAL, l: 1, m3: 1000 };
export function qePoolShock({ volume, unit = 'usgal', current, target, product = 'calhypo', strength }) {
  pick(unit, Object.keys(QE_POOL_UNITS), 'unit');
  pick(product, ['calhypo', 'dichlor', 'lithium', 'liquid'], 'product');
  need(volume, 'volume', { exclusiveMin: 0, max: 1e8 });
  need(current, 'current', { min: 0, max: 100 });
  need(target, 'target', { min: 0, max: 100 });
  need(strength, 'strength', { exclusiveMin: 0, max: 100 });
  if (target <= current) throw err('below_min', 'target');
  const litres = volume * QE_POOL_UNITS[unit];
  const rise = target - current;
  const chlorineG = (rise * litres) / 1000; // 1 ppm = 1 mg/L
  const liquid = product === 'liquid';
  const amount = chlorineG / (strength / 100); // grams of product, or mL of liquid (trade % = g per 100 mL)
  return {
    values: {
      headline: liquid ? qty(amount / 1000, 'L') : qty(amount / 1000, 'kg'),
      grams: liquid ? null : qty(amount, 'g'), pounds: liquid ? null : qty(amount / 453.59237, 'lb'), ounces: liquid ? null : qty(amount / 28.349523125, 'oz'),
      litres: liquid ? qty(amount / 1000, 'L') : null, gallons: liquid ? qty(amount / 1000 / L_PER_USGAL, 'US gal') : null, floz: liquid ? qty(amount / 29.5735295625, 'fl oz') : null,
      chlorine: qty(chlorineG, 'g'), rise: qty(rise, 'ppm'), poolLitres: qty(litres, 'L'), perTenThousand: qty((amount / litres) * 10000, liquid ? 'mL per 10,000 L' : 'g per 10,000 L'),
    },
    assumptions: [liquid ? 'Liquid strength as trade percent: grams of available chlorine per 100 mL.' : 'Strength as the percentage of available chlorine by weight, from the label.', 'The whole dose stays in the water: sunlight, swimmers and organic matter use some chlorine up, so test after shocking.'],
  };
}

// ---- 2. Pool table room size -----------------------------------------------------------

export function qePoolTableRoom({ length, width, cue, roomLength, roomWidth }) {
  need(length, 'length', { min: 20, max: 200 });
  need(width, 'width', { min: 10, max: 100 });
  need(cue, 'cue', { min: 30, max: 70 });
  need(roomLength, 'roomLength', { exclusiveMin: 0, max: 100 });
  need(roomWidth, 'roomWidth', { exclusiveMin: 0, max: 100 });
  if (width > length) throw err('above_max', 'width');
  const rl = length + 2 * cue; const rw = width + 2 * cue;
  const haveL = roomLength * 12; const haveW = roomWidth * 12;
  const maxCue = Math.max(0, Math.min((haveL - length) / 2, (haveW - width) / 2));
  return {
    values: {
      headline: qty(rl / 12, 'ft'), roomLengthIn: qty(rl, 'in'), roomWidthIn: qty(rw, 'in'), roomLengthFt: qty(rl / 12, 'ft'), roomWidthFt: qty(rw / 12, 'ft'),
      roomLengthM: qty((rl * IN) / 1000, 'm'), roomWidthM: qty((rw * IN) / 1000, 'm'), area: qty((rl * rw) / 144, 'ft²'), areaM: qty(((rl * IN) / 1000) * ((rw * IN) / 1000), 'm²'),
      fits: haveL >= rl && haveW >= rw ? 'yes' : 'no', maxCue: qty(maxCue, 'in'),
      rows: [48, 52, 57, 58].map((c) => ({ cue: qty(c, 'in'), length: qty((length + 2 * c) / 12, 'ft'), width: qty((width + 2 * c) / 12, 'ft') })),
    },
    assumptions: ['Room = playing surface + one cue length on every side, so a full stroke fits from each rail; furniture and doors need extra space.'],
  };
}

// ---- 3. Roof truss -------------------------------------------------------------------------

export function qeRoofTruss({ type = 'fink', unit = 'ft', span, pitch, overhang, buildingLength, spacing }) {
  pick(type, ['fink', 'kingpost'], 'type'); pick(unit, ['ft', 'm'], 'unit');
  need(span, 'span', { exclusiveMin: 0, max: 200 });
  need(pitch, 'pitch', { exclusiveMin: 0, max: 24 });
  need(overhang, 'overhang', { min: 0, max: 10 });
  need(buildingLength, 'buildingLength', { exclusiveMin: 0, max: 2000 });
  need(spacing, 'spacing', { exclusiveMin: 0, max: 20 });
  if (spacing > buildingLength) throw err('above_max', 'spacing');
  const half = span / 2;
  const slope = pitch / 12;
  const rise = half * slope;
  const factor = Math.sqrt(1 + slope * slope);
  const top = (half + overhang) * factor;
  const angle = Math.atan(slope) / DEG;
  let webs; let webTotal;
  if (type === 'fink') {
    const a = Math.hypot(span / 3 - span / 4, rise / 2); // third point to the middle of the top chord
    const b = Math.hypot(half - span / 3, rise); // third point to the peak
    webs = { short: a, long: b, post: null };
    webTotal = 2 * a + 2 * b;
  } else {
    webs = { short: null, long: null, post: rise };
    webTotal = rise;
  }
  const count = Math.floor(buildingLength / spacing + 1e-9) + 1;
  const perTruss = 2 * top + span + webTotal;
  return {
    values: {
      headline: qty(top, unit), rise: qty(rise, unit), topChord: qty(top, unit), bottomChord: qty(span, unit), angle: qty(angle, '°'), pitchFactor: factor,
      webShort: webs.short === null ? null : qty(webs.short, unit), webLong: webs.long === null ? null : qty(webs.long, unit), kingPost: webs.post === null ? null : qty(webs.post, unit),
      perTruss: qty(perTruss, unit), total: qty(perTruss * count, unit), count,
      figure: qeTrussFigure(type, span, rise, overhang, slope, { top, short: webs.short, long: webs.long }, unit),
    },
    assumptions: ['Centre line lengths of a symmetric truss; cut lengths depend on the lumber depth, the heel and the connector plates set by the truss designer.'],
  };
}

// The truss (output.figure), centre lines to scale: the bottom chord from wall
// to wall, the top chords from the overhang ends to the peak, the webs (Fink:
// from the bottom chord third points to the middle of each top chord and to
// the peak; king post: the post at mid span) and the rise on the centre line,
// each labelled with its length. Parts too small to carry a label (a web, the
// level overhang) are labelled below or above the truss, at the end of a thin
// leader line, and so is the rise of a truss too low to hold its label.
// Every label stays within the width of the truss.
function qeTrussFigure(type, span, rise, overhang, slope, len, unit) {
  const half = span / 2;
  const v = (x) => ({ value: qty(x, unit), format: 'qty' });
  const eaveL = [-overhang, -overhang * slope]; const eaveR = [span + overhang, -overhang * slope];
  const peak = [half, rise];
  const mid = (P, Q, t = 0.5) => [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t];
  const fink = type === 'fink';
  const webs = fink
    ? [[[span / 3, 0], [span / 4, rise / 2]], [[span / 3, 0], peak], [[2 * span / 3, 0], [3 * span / 4, rise / 2]], [[2 * span / 3, 0], peak]]
    : [[[half, 0], peak]];
  const roomy = rise / span >= 0.24;
  const low = -Math.max(0.3 * rise, 0.05 * span) - overhang * slope;
  const high = rise + Math.max(0.25 * rise, 0.04 * span);
  const lead = (target, word, x, places, dir) => ({ at: places[0], alts: places.slice(1), dir, gap: 2, join: 'line', leader: target, word, ...v(x) });
  const chip = (P, Q, ts, word, x) => ({ at: mid(P, Q, ts[0]), alts: ts.slice(1).map((t) => mid(P, Q, t)), on: [P, Q], dir: 'c', style: 'chip', join: 'line', word, ...v(x) });
  const shapes = [
    { type: 'polygon', points: [[0, 0], [span, 0], peak], style: 'muted' },
    ...webs.map(([P, Q]) => ({ type: 'line', from: P, to: Q, style: 'blue' })),
    { type: 'polyline', points: [eaveL, peak, eaveR], style: 'outline' },
    { type: 'line', from: [0, 0], to: [span, 0], style: 'outline' },
    ...(fink ? [{ type: 'line', from: [half, 0], to: peak, style: 'dashed' }] : []),
  ];
  const labels = [
    { at: mid(eaveL, peak, 0.5), alts: [0.6, 0.4, 0.7].map((t) => mid(eaveL, peak, t)), dir: 'nw', gap: 3, join: 'line', word: 'top', ...v(len.top) },
    { at: [0.5 * span, 0], alts: [[0.4 * span, 0], [0.6 * span, 0]], dir: 's', gap: 5, join: 'line', word: 'bottom', ...v(span) },
    ...(overhang > 0 ? [lead(mid([span, -overhang * slope], eaveR), 'overhang', overhang, [0.92, 0.86, 0.98].map((k) => [k * span, low]), 's')] : []),
    // The rise (the king post) on the centre line when the truss is tall
    // enough to hold it, else above the peak through a leader.
    roomy ? chip([half, 0], peak, [0.45, 0.35, 0.55], fink ? 'rise' : 'post', rise)
      : lead(mid([half, 0], peak, 0.6), fink ? 'rise' : 'post', rise, [[half, high], [0.42 * span, high], [0.58 * span, high]], 'n'),
    ...(fink
      ? [
        lead(mid(...webs[0]), 'short', len.short, [0.14, 0.2, 0.08, 0.26].map((k) => [k * span, low]), 's'),
        lead(mid(...webs[3]), 'long', len.long, [0.72, 0.8, 0.64].map((k) => [k * span, high]), 'n'),
      ]
      : []),
  ];
  return figure({
    shapes, labels, note: 'toScale',
    aria: [
      { word: 'top', ...v(len.top) }, { word: 'bottom', ...v(span) }, { word: 'rise', ...v(rise) },
      ...(fink ? [{ word: 'short', ...v(len.short) }, { word: 'long', ...v(len.long) }] : [{ word: 'post', ...v(rise) }]),
      { word: 'overhang', ...v(overhang) },
    ],
  });
}

// ---- 4. Gambrel roof ---------------------------------------------------------------------------

export function qeGambrel({ layout = 'semicircle', unit = 'ft', span, length, lowerAngle, upperAngle, breakRun }) {
  pick(layout, ['semicircle', 'custom'], 'layout'); pick(unit, ['ft', 'm'], 'unit');
  need(span, 'span', { exclusiveMin: 0, max: 200 });
  need(length, 'length', { exclusiveMin: 0, max: 2000 });
  const r = span / 2;
  let a; let b; let d;
  if (layout === 'semicircle') { a = 67.5; b = 22.5; d = r - r * Math.cos(45 * DEG); } else {
    need(lowerAngle, 'lowerAngle', { exclusiveMin: 0, max: 89 });
    need(upperAngle, 'upperAngle', { exclusiveMin: 0, max: 89 });
    need(breakRun, 'breakRun', { exclusiveMin: 0, max: 100 });
    if (upperAngle >= lowerAngle) throw err('above_max', 'upperAngle');
    if (breakRun >= r) throw err('above_max', 'breakRun');
    a = lowerAngle; b = upperAngle; d = breakRun;
  }
  const lowerRise = d * Math.tan(a * DEG);
  const upperRun = r - d;
  const upperRise = upperRun * Math.tan(b * DEG);
  const lower = d / Math.cos(a * DEG);
  const upper = upperRun / Math.cos(b * DEG);
  const height = lowerRise + upperRise;
  // Gable end: two trapezoids and the triangle on top, symmetric about the ridge.
  const gable = 2 * (d * lowerRise / 2 + upperRun * lowerRise + (upperRun * upperRise) / 2);
  const toPitch = (deg) => 12 * Math.tan(deg * DEG);
  return {
    values: {
      headline: qty(height, unit), lowerRafter: qty(lower, unit), upperRafter: qty(upper, unit), lowerRise: qty(lowerRise, unit), upperRise: qty(upperRise, unit), breakRun: qty(d, unit), upperRun: qty(upperRun, unit),
      lowerAngle: qty(a, '°'), upperAngle: qty(b, '°'), lowerPitch: qty(toPitch(a), 'in 12'), upperPitch: qty(toPitch(b), 'in 12'),
      roofArea: qty(2 * (lower + upper) * length, unit + '²'), gableArea: qty(gable, unit + '²'),
      figure: qeGambrelFigure(layout, span, d, lowerRise, height, a, b, lower, upper, unit),
    },
    assumptions: ['Roof lines from the top of the wall to the ridge, without overhang or rafter depth.'],
  };
}

// The gambrel profile (output.figure), roof lines to scale: from the wall
// tops over the break points to the ridge, the gable end shaded, the half
// circle of the classic layout, the lower slope angle at the wall top and the
// upper slope angle at the break point (both from the level), the rafter
// lengths and the height of the ridge above the walls.
function qeGambrelFigure(layout, span, d, lowerRise, height, a, b, lower, upper, unit) {
  const r = span / 2;
  const v = (x) => ({ value: qty(x, unit), format: 'qty' });
  const deg = (x) => ({ value: qty(x, '°'), format: 'qty', style: 'small' });
  const W1 = [0, 0]; const B1 = [d, lowerRise]; const R = [r, height]; const B2 = [span - d, lowerRise]; const W2 = [span, 0];
  const mid = (P, Q, t = 0.5) => [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t];
  const level = r - d;
  return figure({
    shapes: [
      ...(layout === 'semicircle' ? [{ type: 'arc', at: [r, 0], r, from: 0, to: 180, style: 'guide' }] : []),
      { type: 'polygon', points: [W1, B1, R, B2, W2], style: 'muted' },
      { type: 'line', from: W1, to: W2, style: 'dashed' },
      { type: 'line', from: [r, 0], to: R, style: 'guide' },
      { type: 'line', from: B2, to: [B2[0] - level, B2[1]], style: 'guide' },
      { type: 'polyline', points: [W1, B1, R, B2, W2], style: 'outline' },
      { type: 'dots', points: [B1, B2], size: 3.5, style: 'solid' },
      { type: 'angle', at: W1, from: [span, 0], to: B1, style: 'thin', label: deg(a) },
      { type: 'angle', at: B2, from: [B2[0] - level, B2[1]], to: R, style: 'thin', near: true, beside: 'from', label: deg(b) },
    ],
    labels: [
      { at: B1, dir: 'w', gap: 6, word: 'breakPoint', style: 'muted' },
      { ...sideLabelAt(W1, B1, 'lower', lower, v), alts: [mid(W1, B1, 0.35), mid(W1, B1, 0.65)] },
      { ...sideLabelAt(R, B2, 'upper', upper, v), alts: [mid(R, B2, 0.35), mid(R, B2, 0.65)] },
      { at: mid([r, 0], R, 0.4), alts: [0.3, 0.22, 0.55, 0.15].map((t) => mid([r, 0], R, t)), on: [[r, 0], R], dir: 'c', style: 'chip', join: 'line', word: 'height', ...v(height) },
    ],
    note: 'toScale',
    aria: [
      { word: 'height', ...v(height) }, { word: 'lower', ...v(lower) }, { word: 'upper', ...v(upper) },
      { word: 'lowerAngle', value: qty(a, '°'), format: 'qty' }, { word: 'upperAngle', value: qty(b, '°'), format: 'qty' },
    ],
  });
}
// A two line label beside segment P to Q, on its left (the outside of a roof drawn left to right).
function sideLabelAt(P, Q, word, x, v) {
  const n = [-(Q[1] - P[1]), Q[0] - P[0]];
  return { at: [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2], dir: n, gap: 5, join: 'line', word, ...v(x) };
}

// ---- 5. Birdsmouth cut ---------------------------------------------------------------------------

export function qeBirdsmouth({ unit = 'in', pitch, depth, seat }) {
  pick(unit, ['in', 'mm'], 'unit');
  need(pitch, 'pitch', { exclusiveMin: 0, max: 24 });
  need(depth, 'depth', { exclusiveMin: 0, max: 1000 });
  need(seat, 'seat', { exclusiveMin: 0, max: 1000 });
  const th = Math.atan(pitch / 12);
  const plumb = seat * Math.tan(th);
  const notch = seat * Math.sin(th);
  if (notch >= depth) throw err('above_max', 'seat');
  const hap = depth / Math.cos(th) - plumb;
  return {
    values: {
      headline: qty(plumb, unit), seat: qty(seat, unit), notch: qty(notch, unit), share: (notch / depth) * 100, remaining: qty(depth - notch, unit),
      hap: qty(hap, unit), plumbDepth: qty(depth / Math.cos(th), unit), angle: qty(th / DEG, '°'), plumbAngle: qty(90 - th / DEG, '°'),
      figure: qeBirdsmouthFigure(th, depth, seat, plumb, notch, hap, unit),
    },
    assumptions: ['The seat cut is level and bears on the full plate width you enter; the plumb (heel) cut is vertical.'],
  };
}

// The notch (output.figure), to scale: a piece of the rafter, cut square at
// both ends, sitting on the wall plate (drawn as wide as the seat). The
// corner of the notch is the origin: the seat (level) cut runs from it along
// the plate top to the bottom edge of the rafter, the heel (plumb) cut down
// the outer face of the plate; the height above plate runs up the line of
// that face to the top edge, the notch depth square to the rafter from the
// corner to the bottom edge. The roof angle is marked where the seat cut
// meets the bottom edge. The cuts and the notch depth are labelled below the
// plate through thin leaders; the height above plate on its own line when
// the rafter is deep enough to hold the label there, else above the rafter.
function qeBirdsmouthFigure(th, depth, seat, plumb, notch, hap, unit) {
  const v = (x) => ({ value: qty(x, unit), format: 'qty' });
  const c = Math.cos(th); const sn = Math.sin(th);
  const Q = [seat, 0]; const C = [0, 0]; const P = [0, -plumb];
  const bottom = (t) => [seat + t * c, t * sn];
  const top = (t) => [seat + t * c - depth * sn, t * sn + depth * c];
  const tL = -seat / c - 0.3 * seat; const tR = 1.6 * seat;
  const T = [0, hap]; // the top edge above the outer face of the plate
  const F = [seat * sn * sn, -seat * sn * c]; // the foot of the notch depth on the bottom edge
  const plateH = Math.max(1.6 * plumb, 0.45 * seat);
  const mid = (A, B, k = 0.5) => [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k];
  const low = Math.min(-plateH, bottom(tL)[1]) - 0.25 * seat;
  const row = (ks) => ks.map((k) => [k * seat, low]);
  const lead = (target, word, x, places) => ({ at: places[0], alts: places.slice(1), dir: 's', gap: 2, join: 'line', leader: target, word, ...v(x) });
  const width = bottom(tR)[0] - top(tL)[0];
  const height = top(tR)[1] - low;
  const roomy = hap >= 0.3 * Math.max(width, (4 / 3) * height);
  return figure({
    shapes: [
      { type: 'rect', at: [0, -plateH], w: seat, h: plateH, style: 'muted' },
      { type: 'polygon', points: [bottom(tL), P, C, Q, bottom(tR), top(tR), top(tL)], style: 'body' },
      { type: 'line', from: P, to: C, style: 'accent' },
      { type: 'line', from: C, to: Q, style: 'accent' },
      { type: 'line', from: C, to: T, style: 'dashed' },
      { type: 'line', from: C, to: F, style: 'dashed' },
      { type: 'line', from: Q, to: [1.9 * seat, 0], style: 'guide' },
      { type: 'angle', at: Q, from: [1.9 * seat, 0], to: bottom(tR), style: 'thin', near: true, beside: 'from', label: { value: qty(th / DEG, '°'), format: 'qty', style: 'small' } },
      { type: 'dim', from: bottom(tR), to: top(tR), offset: -10, label: { word: 'depth', join: 'line', ...v(depth) } },
    ],
    labels: [
      roomy
        ? { at: mid(C, T, 0.55), alts: [0.45, 0.65].map((k) => mid(C, T, k)), on: [C, T], dir: 'c', style: 'chip', join: 'line', word: 'hap', ...v(hap) }
        : { at: [-0.4 * seat, hap + 0.15 * depth], alts: [[-0.8 * seat, hap + 0.15 * depth], [0, hap + 0.3 * depth]], dir: 'n', gap: 2, join: 'line', leader: mid(C, T, 0.6), word: 'hap', ...v(hap) },
      lead(mid(P, C), 'heel', plumb, row([-0.7, -1, -0.4, -1.3])),
      lead(mid(C, Q), 'seat', seat, row([0.5, 0.75, 0.25, 1])),
      lead(mid(C, F, 0.6), 'notch', notch, row([1.7, 2, 1.4, 2.3])),
    ],
    note: 'toScale',
    aria: [
      { word: 'heel', ...v(plumb) }, { word: 'seat', ...v(seat) }, { word: 'hap', ...v(hap) }, { word: 'notch', ...v(notch) },
      { word: 'depth', ...v(depth) }, { word: 'angle', value: qty(th / DEG, '°'), format: 'qty' },
    ],
  });
}

// ---- 6. Water heating ------------------------------------------------------------------------------

export const QE_WATER_C = 4.186; // kJ/(kg K), liquid water near 20 °C
export function qeWaterHeating({ volume, unit = 'l', tempUnit = 'c', startC, targetC, startF, targetF, power, efficiency, price }) {
  pick(unit, ['l', 'usgal'], 'unit'); pick(tempUnit, ['c', 'f'], 'tempUnit');
  need(volume, 'volume', { exclusiveMin: 0, max: 100000 });
  need(power, 'power', { exclusiveMin: 0, max: 10000 });
  need(efficiency, 'efficiency', { exclusiveMin: 0, max: 100 });
  need(price, 'price', { min: 0, max: 1e6 });
  let dt;
  if (tempUnit === 'c') { need(startC, 'startC', { min: 0, max: 100 }); need(targetC, 'targetC', { min: 0, max: 100 }); if (targetC <= startC) throw err('below_min', 'targetC'); dt = targetC - startC; } else { need(startF, 'startF', { min: 32, max: 212 }); need(targetF, 'targetF', { min: 32, max: 212 }); if (targetF <= startF) throw err('below_min', 'targetF'); dt = ((targetF - startF) * 5) / 9; }
  const kg = volume * (unit === 'usgal' ? L_PER_USGAL : 1);
  const kj = kg * QE_WATER_C * dt;
  const kwh = kj / 3600;
  const drawn = kwh / (efficiency / 100);
  const hours = drawn / power;
  return {
    values: {
      headline: hours * 60, kwh: qty(kwh, 'kWh'), drawn: qty(drawn, 'kWh'), mj: qty(kj / 1000, 'MJ'), btu: qty(kj / 1.05505585262, 'BTU'), cost: drawn * price,
      hours: qty(hours, 'h'), rise: qty(dt, '°C'), kg: qty(kg, 'kg'), perDegree: qty((kg * QE_WATER_C) / 3600 / (efficiency / 100), 'kWh per °C'),
    },
    assumptions: ['1 L of water taken as 1 kg with a specific heat of 4.186 kJ/(kg K); heat lost from the tank while it heats is not counted.'],
  };
}

// ---- 7. Beam deflection -----------------------------------------------------------------------------

export const QE_CASES = {
  ssUdl: { d: (w, L, EI) => (5 * w * L ** 4) / (384 * EI), m: (w, L) => (w * L * L) / 8, r: (w, L) => (w * L) / 2 },
  ssPoint: { d: (P, L, EI) => (P * L ** 3) / (48 * EI), m: (P, L) => (P * L) / 4, r: (P) => P / 2 },
  cantUdl: { d: (w, L, EI) => (w * L ** 4) / (8 * EI), m: (w, L) => (w * L * L) / 2, r: (w, L) => w * L },
  cantPoint: { d: (P, L, EI) => (P * L ** 3) / (3 * EI), m: (P, L) => P * L, r: (P) => P },
};
// Second moment of area (mm⁴) and extreme fibre distance (mm) of a section.
export function qeSection({ section, b, h, d, dOuter, dInner, inertia, c }) {
  pick(section, ['rect', 'round', 'tube', 'custom'], 'section');
  if (section === 'rect') { need(b, 'b', { exclusiveMin: 0, max: 5000 }); need(h, 'h', { exclusiveMin: 0, max: 5000 }); return { I: (b * h ** 3) / 12, c: h / 2, A: b * h }; }
  if (section === 'round') { need(d, 'd', { exclusiveMin: 0, max: 5000 }); return { I: (Math.PI * d ** 4) / 64, c: d / 2, A: (Math.PI * d * d) / 4 }; }
  if (section === 'tube') {
    need(dOuter, 'dOuter', { exclusiveMin: 0, max: 5000 }); need(dInner, 'dInner', { min: 0, max: 5000 });
    if (dInner >= dOuter) throw err('above_max', 'dInner');
    return { I: (Math.PI * (dOuter ** 4 - dInner ** 4)) / 64, c: dOuter / 2, A: (Math.PI * (dOuter ** 2 - dInner ** 2)) / 4 };
  }
  need(inertia, 'inertia', { exclusiveMin: 0, max: 1e9 }); need(c, 'c', { exclusiveMin: 0, max: 5000 });
  return { I: inertia * 1e4, c, A: null };
}
export function qeBeamDeflection({ support = 'ssUdl', span, load, material = 'steel', e, section = 'rect', b, h, d, dOuter, dInner, inertia, c }) {
  pick(support, Object.keys(QE_CASES), 'support'); pick(material, ['steel', 'aluminium', 'custom'], 'material');
  need(span, 'span', { exclusiveMin: 0, max: 100 });
  need(load, 'load', { min: 0, max: 1e5 });
  need(e, 'e', { exclusiveMin: 0, max: 1000 });
  const s = qeSection({ section, b, h, d, dOuter, dInner, inertia, c });
  const L = span * 1000; // mm
  const point = support === 'ssPoint' || support === 'cantPoint';
  const w = point ? load * 1000 : load; // N, or N/mm (kN/m = N/mm)
  const E = e * 1000; // N/mm² (MPa)
  const cs = QE_CASES[support];
  const defl = cs.d(w, L, E * s.I);
  const M = cs.m(w, L); // N mm
  const stress = (M * s.c) / s.I;
  return {
    values: {
      headline: qty(defl, 'mm'), ratio: defl > 0 ? L / defl : null, moment: qty(M / 1e6, 'kN·m'), stress: qty(stress, 'MPa'), reaction: qty(cs.r(w, L) / 1000, 'kN'),
      inertia: qty(s.I / 1e4, 'cm⁴'), modulus: qty(s.I / s.c / 1000, 'cm³'), deflIn: qty(defl / IN, 'in'), e: qty(e, 'GPa'),
    },
    assumptions: ['Linear elastic beam of one material and constant section, small deflections, the beam’s own weight not included unless you add it to the load.'],
  };
}

// ---- 8. Bending stress -----------------------------------------------------------------------------

export function qeBendingStress({ moment, section = 'rect', b, h, d, dOuter, dInner, inertia, c, allowable }) {
  need(moment, 'moment', { min: 0, max: 1e6 });
  need(allowable, 'allowable', { min: 0, max: 5000 });
  const s = qeSection({ section, b, h, d, dOuter, dInner, inertia, c });
  const M = moment * 1e6; // N mm
  const stress = (M * s.c) / s.I;
  const S = s.I / s.c;
  return {
    values: {
      headline: qty(stress, 'MPa'), psi: qty(stress * 145.0377377, 'psi'), modulus: qty(S / 1000, 'cm³'), inertia: qty(s.I / 1e4, 'cm⁴'), c: qty(s.c, 'mm'),
      use: allowable > 0 ? (stress / allowable) * 100 : null, area: s.A === null ? null : qty(s.A, 'mm²'),
    },
    assumptions: ['Flexure formula σ = M c / I for a straight, linear elastic member bent about its main axis; shear and buckling are not checked.'],
  };
}

// ---- 9. Bolt torque -------------------------------------------------------------------------------

export function qeBoltTorque({ unit = 'metric', mode = 'proof', diameterMm, pitch, diameterIn, tpi, k, preloadKn, preloadLbf, proofMpa, proofKsi, pctProof }) {
  pick(unit, ['metric', 'imperial'], 'unit'); pick(mode, ['proof', 'preload'], 'mode');
  need(k, 'k', { min: 0.05, max: 0.5 });
  let dm; let As; let F; // mm, mm², N
  if (unit === 'metric') {
    dm = need(diameterMm, 'diameterMm', { min: 1, max: 100 });
    need(pitch, 'pitch', { min: 0.2, max: 6 });
    if (pitch >= diameterMm / 2) throw err('above_max', 'pitch');
    As = (Math.PI / 4) * (dm - 0.9382 * pitch) ** 2; // ISO 898-1
  } else {
    need(diameterIn, 'diameterIn', { min: 0.05, max: 4 });
    dm = diameterIn * IN;
    need(tpi, 'tpi', { min: 4, max: 80 });
    if (1 / tpi >= diameterIn / 2) throw err('below_min', 'tpi');
    As = (Math.PI / 4) * (diameterIn - 0.9743 / tpi) ** 2 * IN * IN; // ASME B1.1
  }
  if (mode === 'proof') {
    need(pctProof, 'pctProof', { exclusiveMin: 0, max: 100 });
    const proof = unit === 'metric' ? need(proofMpa, 'proofMpa', { exclusiveMin: 0, max: 2000 }) : need(proofKsi, 'proofKsi', { exclusiveMin: 0, max: 300 }) * 6.894757293168;
    F = (pctProof / 100) * proof * As;
  } else {
    F = unit === 'metric' ? need(preloadKn, 'preloadKn', { exclusiveMin: 0, max: 10000 }) * 1000 : need(preloadLbf, 'preloadLbf', { exclusiveMin: 0, max: 2e6 }) * 4.4482216152605;
  }
  const T = (k * F * dm) / 1000; // N m
  return {
    values: {
      headline: unit === 'metric' ? qty(T, 'N·m') : qty(T / 1.3558179483314, 'lbf·ft'), nm: qty(T, 'N·m'), lbfFt: qty(T / 1.3558179483314, 'lbf·ft'), lbfIn: qty((T / 1.3558179483314) * 12, 'lbf·in'),
      preloadKn: qty(F / 1000, 'kN'), preloadLbf: qty(F / 4.4482216152605, 'lbf'), area: qty(As, 'mm²'), areaIn: qty(As / (IN * IN), 'in²'), stress: qty(F / As, 'MPa'),
    },
    assumptions: ['Short form torque equation T = K F d: the nut factor K lumps thread and under head friction, so the clamp force from a torque can scatter by 25% or more.'],
  };
}

// ---- 10. Bolt circle ---------------------------------------------------------------------------------

export function qeBoltCircle({ unit = 'mm', diameter, holes, start, cx, cy }) {
  pick(unit, ['mm', 'in'], 'unit');
  need(diameter, 'diameter', { exclusiveMin: 0, max: 1e5 });
  need(holes, 'holes', { min: 2, max: 360, int: true });
  need(start, 'start', { min: -360, max: 360 });
  need(cx, 'cx', { min: -1e5, max: 1e5 }); need(cy, 'cy', { min: -1e5, max: 1e5 });
  const r = diameter / 2;
  const step = 360 / holes;
  const clean = (x) => (Math.abs(x) < 1e-9 ? 0 : x);
  const rows = Array.from({ length: holes }, (_, i) => {
    const a = start + i * step;
    return { hole: i + 1, angle: qty(((a % 360) + 360) % 360, '°'), x: qty(clean(cx + r * Math.cos(a * DEG)), unit), y: qty(clean(cy + r * Math.sin(a * DEG)), unit) };
  });
  return {
    values: { headline: qty(diameter * Math.sin(Math.PI / holes), unit), step: qty(step, '°'), radius: qty(r, unit), x1: rows[0].x, y1: rows[0].y, circumference: qty(Math.PI * diameter, unit), holes, rows, figure: qeBoltFigure(r, holes, start, step, unit) },
    assumptions: ['Holes spaced evenly; angles measured anticlockwise from the +X axis, as on most CNC and CAD drawings.'],
  };
}

// The hole pattern (output.figure), centred on the bolt circle: the X and Y
// axes through the centre, the holes at their angles to scale (the marker
// size is only a marker) and numbered as in the table (all of them up to 24,
// else about 12), the start angle from +X to the radius of hole 1 and an
// arrow from hole 1 towards hole 2 for the direction.
function qeBoltFigure(r, holes, start, step, unit) {
  const pt = (deg, rad) => [rad * Math.cos(deg * DEG), rad * Math.sin(deg * DEG)];
  const mark = Math.min(0.09 * r, 0.4 * r * Math.sin(Math.PI / holes));
  const every = holes <= 24 ? 1 : Math.ceil(holes / 12);
  const holeAt = Array.from({ length: holes }, (_, i) => start + i * step);
  // The arrow starts at hole 1, or at +X when hole 1 lies just clockwise of it (the start angle is there).
  const a0 = (start < 0 && start > -180 ? 0 : start) + 0.2 * Math.min(step, 60); const a1 = a0 + Math.max(30, Math.min(0.6 * step, 45));
  const tip = pt(a1, 0.62 * r);
  const norm = ((start % 360) + 360) % 360;
  return figure({
    shapes: [
      { type: 'line', from: [-1.45 * r, 0], to: [1.45 * r, 0], style: 'guide' },
      { type: 'line', from: [0, -1.45 * r], to: [0, 1.45 * r], style: 'guide' },
      { type: 'circle', at: [0, 0], r, style: 'dashed' },
      ...holeAt.map((a, i) => ({ type: 'circle', at: pt(a, r), r: mark, style: i === 0 ? 'highlight' : 'paper' })),
      ...(norm === 0 ? [] : [
        { type: 'line', from: [0, 0], to: pt(start, r - mark), style: 'thin' },
        { type: 'angle', at: [0, 0], from: [r, 0], to: pt(start, r), r: 22, reflex: Math.abs(start) > 180, near: true, style: 'thin', label: { value: qty(start, '°'), format: 'qty', style: 'small' } },
      ]),
      { type: 'arc', at: [0, 0], r: 0.62 * r, from: a0, to: a1, style: 'accent' },
      { type: 'arrow', from: pt(a1 - 0.5, 0.62 * r), to: tip, style: 'accent' },
    ],
    labels: [
      { at: [1.45 * r, 0], dir: 'e', gap: 4, text: '+X', style: 'muted', fixed: true, aria: false },
      { at: [0, 1.45 * r], dir: 'n', gap: 4, text: '+Y', style: 'muted', fixed: true, aria: false },
      ...holeAt.map((a, i) => (i % every === 0 ? { at: pt(a, r + mark), dir: [Math.cos(a * DEG), Math.sin(a * DEG)], gap: 4, text: String(i + 1), style: i === 0 ? 'accent' : 'strong', aria: false } : null)),
    ],
    note: 'positions',
    aria: [
      { word: 'diameter', value: qty(2 * r, unit), format: 'qty' }, { word: 'holes', value: holes, format: 'int' },
      { word: 'first', value: qty(start, '°'), format: 'qty' }, { word: 'step', value: qty(step, '°'), format: 'qty' },
    ],
  });
}

// ---- 11. Cord wood ------------------------------------------------------------------------------------

export function qeCordWood({ unit = 'ft', length, height, depthIn, depthCm, price }) {
  pick(unit, ['ft', 'm'], 'unit');
  need(length, 'length', { exclusiveMin: 0, max: 1000 });
  need(height, 'height', { exclusiveMin: 0, max: 100 });
  need(price, 'price', { min: 0, max: 1e6 });
  const toFt = unit === 'ft' ? 1 : 1 / FT;
  const depth = unit === 'ft' ? need(depthIn, 'depthIn', { exclusiveMin: 0, max: 120 }) / 12 : need(depthCm, 'depthCm', { exclusiveMin: 0, max: 300 }) / 100;
  const ft3 = length * height * depth * toFt ** 3;
  const m3 = ft3 * FT ** 3;
  const cords = ft3 / 128;
  const faceCords = (length * height * toFt * toFt) / 32;
  return {
    values: { headline: qty(cords, 'cords'), ft3: qty(ft3, 'ft³'), m3: qty(m3, 'm³'), steres: qty(m3, 'stères'), faceCords: qty(faceCords, 'face cords'), value: cords * price, depthIn: qty(depth * toFt * 12, 'in') },
    assumptions: ['A cord is 128 cubic feet of wood ranked and well stowed (NIST Handbook 130); a face cord is a 4 ft by 8 ft face of any piece length.'],
  };
}

// ---- 12. Balloon arch -------------------------------------------------------------------------------------

export function qeBalloonArch({ shape = 'arch', unit = 'ft', width, height, length, pitch, perCluster, extraPct }) {
  pick(shape, ['arch', 'garland'], 'shape'); pick(unit, ['ft', 'm'], 'unit');
  need(pitch, 'pitch', { exclusiveMin: 0, max: 10 });
  need(perCluster, 'perCluster', { min: 1, max: 12, int: true });
  need(extraPct, 'extraPct', { min: 0, max: 100 });
  let len;
  if (shape === 'arch') {
    need(width, 'width', { exclusiveMin: 0, max: 200 }); need(height, 'height', { exclusiveMin: 0, max: 200 });
    const a = height; const b = width / 2;
    len = (Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b)))) / 2; // half the Ramanujan ellipse perimeter
  } else len = need(length, 'length', { exclusiveMin: 0, max: 2000 });
  const clusters = Math.ceil(len / pitch - 1e-9);
  const balloons = clusters * perCluster;
  return {
    values: { headline: Math.ceil(balloons * (1 + extraPct / 100)), balloons, clusters, length: qty(len, unit), perUnit: qty(balloons / len, `per ${unit}`), extra: Math.ceil(balloons * (1 + extraPct / 100)) - balloons },
    assumptions: ['An arch is taken as half an ellipse from its width and height (Ramanujan’s perimeter formula); clusters sit one pitch apart along the frame.'],
  };
}

// ---- 13. Segmented bowl ---------------------------------------------------------------------------------

export function qeBowlSegment({ unit = 'in', diameter, segments, width, kerf }) {
  pick(unit, ['in', 'mm'], 'unit');
  need(diameter, 'diameter', { exclusiveMin: 0, max: 5000 });
  need(segments, 'segments', { min: 3, max: 72, int: true });
  need(width, 'width', { exclusiveMin: 0, max: 1000 });
  need(kerf, 'kerf', { min: 0, max: 50 });
  const R = diameter / 2;
  if (width >= R) throw err('above_max', 'width');
  const t = Math.tan(Math.PI / segments);
  const outer = 2 * R * t;
  const inner = 2 * (R - width) * t;
  const strip = segments * ((outer + inner) / 2 + kerf);
  return {
    values: { headline: qty(180 / segments, '°'), outer: qty(outer, unit), inner: qty(inner, unit), included: qty(360 / segments, '°'), strip: qty(strip, unit), ringOuter: qty(diameter, unit), ringInner: qty(diameter - 2 * width, unit) },
    assumptions: ['The ring is a regular polygon whose flat sides touch the diameter you enter; turn the round shape from it. Cut segments from a strip, flipping the board between cuts.'],
  };
}

// ---- 14. Circle skirt ------------------------------------------------------------------------------------

const SKIRT = { full: 1, three: 0.75, half: 0.5, quarter: 0.25 };
// Cutting layouts: the pieces a skirt can be cut in, each with the rectangle
// that holds it (R = outer radius, s = seam allowance on the cut edges).
const SKIRT_LAYOUTS = {
  full: [['one', 1, (R) => [2 * R, 2 * R]], ['halves', 2, (R, s) => [2 * R, R + s]], ['quarters', 4, (R, s) => [R + s, R + s]]],
  three: [['one', 1, (R) => [2 * R, 2 * R]], ['threeQuarters', 3, (R, s) => [R + s, R + s]]],
  half: [['one', 1, (R) => [2 * R, R]], ['twoQuarters', 2, (R, s) => [R + s, R + s]]],
  quarter: [['one', 1, (R) => [R, R]]],
};
// Fabric length for n pieces of a x b on fabric W wide, side by side across
// the width and in rows along it, in the better of the two orientations.
function skirtLength(n, [a, b], W) {
  const rows = (across, along) => {
    const perRow = Math.floor(W / across + 1e-9);
    return perRow < 1 ? Infinity : Math.ceil(n / perRow) * along;
  };
  return Math.min(rows(a, b), rows(b, a));
}
export function qeCircleSkirt({ unit = 'in', type = 'full', waist, length, seam, hem, fabric = unit === 'in' ? 45 : 115 }) {
  pick(unit, ['in', 'cm'], 'unit'); pick(type, Object.keys(SKIRT), 'type');
  need(waist, 'waist', { exclusiveMin: 0, max: 400 });
  need(length, 'length', { exclusiveMin: 0, max: 400 });
  need(seam, 'seam', { min: 0, max: 10 }); need(hem, 'hem', { min: 0, max: 20 });
  need(fabric, 'fabric', { min: 10, max: 400 });
  const k = SKIRT[type];
  const r = waist / (2 * Math.PI * k);
  const cutR = Math.max(0, r - seam);
  const outer = r + length + hem;
  const span = type === 'quarter' ? [outer, outer] : type === 'half' ? [2 * outer, outer] : [2 * outer, 2 * outer];
  const rows = SKIRT_LAYOUTS[type].map(([key, n, box]) => {
    const len = skirtLength(n, box(outer, seam), fabric);
    return { layout: key, pieces: n, fits: Number.isFinite(len) ? 'fits' : 'tooWide', length: Number.isFinite(len) ? qty(len, unit) : null };
  });
  // The layout that needs the least fabric; on a tie, the one with fewer seams.
  const best = rows.filter((x) => x.length).sort((x, y) => x.length.n - y.length.n || x.pieces - y.pieces)[0] || null;
  const buy = best ? best.length.n : null;
  return {
    values: {
      headline: qty(r, unit), cutRadius: qty(cutR, unit), outer: qty(outer, unit), hemLength: qty(2 * Math.PI * k * (r + length), unit), fabricW: qty(span[0], unit), fabricL: qty(span[1], unit),
      layout: best ? best.layout : 'none', pieces: best ? best.pieces : null,
      buy: buy === null ? null : qty(buy, unit), buyLong: buy === null ? null : unit === 'in' ? qty(buy / 36, 'yd') : qty(buy / 100, 'm'),
      rows,
    },
    assumptions: ['Waist radius = waist / (2π x share of the circle); the seam allowance is taken off the waist radius and the hem allowance added at the hem. The fabric size is for one piece without seams.'],
  };
}

// ---- 15. Cross stitch --------------------------------------------------------------------------------------

export function qeCrossStitch({ stitchesW, stitchesH, count, over = '1', margin, unit = 'in' }) {
  pick(over, ['1', '2'], 'over'); pick(unit, ['in', 'cm'], 'unit');
  need(stitchesW, 'stitchesW', { min: 1, max: 10000, int: true });
  need(stitchesH, 'stitchesH', { min: 1, max: 10000, int: true });
  need(count, 'count', { min: 6, max: 60 });
  need(margin, 'margin', { min: 0, max: 50 });
  const spi = count / Number(over);
  const w = stitchesW / spi; const h = stitchesH / spi;
  const m = unit === 'in' ? margin : margin / 2.54;
  return {
    values: {
      headline: unit === 'in' ? qty(w, 'in') : qty(w * 2.54, 'cm'), designW: qty(w, 'in'), designH: unit === 'in' ? qty(h, 'in') : qty(h * 2.54, 'cm'), designWcm: qty(w * 2.54, 'cm'), designHcm: qty(h * 2.54, 'cm'),
      fabricW: qty(w + 2 * m, 'in'), fabricH: qty(h + 2 * m, 'in'), fabricWcm: qty((w + 2 * m) * 2.54, 'cm'), fabricHcm: qty((h + 2 * m) * 2.54, 'cm'), spi: qty(spi, 'stitches per in'), total: stitchesW * stitchesH,
    },
    assumptions: ['Design size = stitches / stitches per inch; evenweave or linen stitched over two threads gives half the thread count in stitches per inch.'],
  };
}

// ---- 16. Clay shrinkage ----------------------------------------------------------------------------------

export function qeClayShrinkage({ mode = 'measure', unit = 'cm', wet, fired, target, shrink }) {
  pick(mode, ['measure', 'size'], 'mode'); pick(unit, ['cm', 'in'], 'unit');
  let s; let w; let fz;
  if (mode === 'measure') {
    need(wet, 'wet', { exclusiveMin: 0, max: 10000 }); need(fired, 'fired', { exclusiveMin: 0, max: 10000 });
    if (fired > wet) throw err('above_max', 'fired');
    s = ((wet - fired) / wet) * 100; w = wet; fz = fired;
  } else {
    need(target, 'target', { exclusiveMin: 0, max: 10000 }); need(shrink, 'shrink', { min: 0, max: 50 });
    s = shrink; fz = target; w = target / (1 - s / 100);
  }
  const lin = s / 100;
  return {
    values: { headline: mode === 'measure' ? qty(s, '%') : qty(w, unit), shrink: s, makeSize: qty(w, unit), firedSize: qty(fz, unit), volume: (1 - (1 - lin) ** 3) * 100, scale: 1 / (1 - lin), ruler: qty(100 / (1 - lin), unit) },
    assumptions: ['Linear shrinkage = (wet length - fired length) / wet length; volume shrinkage assumes the same shrinkage in every direction.'],
  };
}

// ---- 17. Carburetor size ----------------------------------------------------------------------------------

export function qeCarbSize({ unit = 'ci', displacement, rpm, ve }) {
  pick(unit, ['ci', 'l'], 'unit');
  need(displacement, 'displacement', { exclusiveMin: 0, max: 1000 });
  need(rpm, 'rpm', { min: 500, max: 20000 });
  need(ve, 've', { exclusiveMin: 0, max: 130 });
  const ci = unit === 'ci' ? displacement : (displacement * 1000) / 16.387064;
  const cfm = (ci * rpm * (ve / 100)) / 3456;
  return {
    values: { headline: qty(cfm, 'CFM'), cfm100: qty((ci * rpm) / 3456, 'CFM'), m3h: qty(cfm * 1.6990108, 'm³/h'), ci: qty(ci, 'in³'), litres: qty((ci * 16.387064) / 1000, 'L') },
    assumptions: ['A four stroke engine fills each cylinder once every two turns: air flow = displacement x rpm / 2 x volumetric efficiency, with 1 ft³ = 1,728 in³.'],
  };
}

// ---- 18. Roller chain length --------------------------------------------------------------------------------

export function qeChainLength({ pitch = '0.5', unit = 'in', centre, teeth1, teeth2 }) {
  pick(pitch, ['0.25', '0.375', '0.5', '0.625', '0.75', '1'], 'pitch'); pick(unit, ['in', 'mm'], 'unit');
  need(centre, 'centre', { exclusiveMin: 0, max: 5000 });
  need(teeth1, 'teeth1', { min: 6, max: 150, int: true });
  need(teeth2, 'teeth2', { min: 6, max: 150, int: true });
  const p = Number(pitch);
  const C = (unit === 'in' ? centre : centre / IN) / p; // centre distance in pitches
  const r1 = (p / 2) / Math.sin(Math.PI / teeth1); const r2 = (p / 2) / Math.sin(Math.PI / teeth2);
  if (C * p <= r1 + r2) throw err('below_min', 'centre');
  const links = 2 * C + (teeth1 + teeth2) / 2 + (teeth1 - teeth2) ** 2 / (4 * Math.PI * Math.PI * C);
  const even = 2 * Math.ceil(links / 2 - 1e-9);
  return {
    values: { headline: even, links: qty(links, 'links'), lengthIn: qty(even * p, 'in'), lengthMm: qty(even * p * IN, 'mm'), pitchMm: qty(p * IN, 'mm'), centrePitches: qty(C, 'pitches') },
    assumptions: ['Standard chain length formula L/p = 2C/p + (N1 + N2)/2 + (N1 - N2)² / (4π² C/p), rounded up to an even number of links so that inner and outer links alternate.'],
  };
}

// ---- 19. Curtain size -------------------------------------------------------------------------------------

export function qeCurtainSize({ unit = 'in', windowWidth, extension, fullness, panelWidth, rodHeight, clearance }) {
  pick(unit, ['in', 'cm'], 'unit');
  need(windowWidth, 'windowWidth', { exclusiveMin: 0, max: 2000 });
  need(extension, 'extension', { min: 0, max: 200 });
  need(fullness, 'fullness', { min: 1, max: 4 });
  need(panelWidth, 'panelWidth', { exclusiveMin: 0, max: 1000 });
  need(rodHeight, 'rodHeight', { exclusiveMin: 0, max: 2000 });
  need(clearance, 'clearance', { min: -50, max: 100 });
  const rod = windowWidth + 2 * extension;
  const fabric = rod * fullness;
  const panels = Math.max(2, 2 * Math.ceil(fabric / panelWidth / 2 - 1e-9));
  const len = rodHeight - clearance;
  if (len <= 0) throw err('above_max', 'clearance');
  return {
    values: { headline: panels, rod: qty(rod, unit), fabric: qty(fabric, unit), length: qty(len, unit), perSide: panels / 2, actual: qty((panels * panelWidth) / rod, 'x'), totalFabric: qty(panels * panelWidth, unit) },
    assumptions: ['Panels are rounded up to a pair, one side each; the fullness is the total curtain width divided by the rod width.'],
  };
}

// ---- 20. Depth of field ------------------------------------------------------------------------------------

export const QE_SENSORS = { ff: [36, 24], apsc: [23.5, 15.6], apscCanon: [22.3, 14.9], m43: [17.3, 13], one: [13.2, 8.8] };
export function qeDepthOfField({ focal, aperture, unit = 'm', distance, sensor = 'ff', coc }) {
  pick(unit, ['m', 'ft'], 'unit'); pick(sensor, [...Object.keys(QE_SENSORS), 'custom'], 'sensor');
  need(focal, 'focal', { min: 1, max: 2000 });
  need(aperture, 'aperture', { min: 0.7, max: 128 });
  need(distance, 'distance', { exclusiveMin: 0, max: 10000 });
  let c;
  if (sensor === 'custom') c = need(coc, 'coc', { min: 0.001, max: 0.5 });
  else { const [w, hh] = QE_SENSORS[sensor]; c = Math.hypot(w, hh) / 1500; }
  const s = distance * (unit === 'm' ? 1000 : FT * 1000); // mm
  if (s <= focal) throw err('below_min', 'distance');
  const H = (focal * focal) / (aperture * c) + focal;
  const near = (s * (H - focal)) / (H + s - 2 * focal);
  const far = s < H ? (s * (H - focal)) / (H - s) : null;
  const out = (mm) => qty(unit === 'm' ? mm / 1000 : mm / 1000 / FT, unit);
  return {
    values: {
      headline: out(near), far: far === null ? null : out(far), total: far === null ? null : out(far - near), toInfinity: far === null ? 'yes' : 'no',
      hyperfocal: out(H), front: out(s - near), behind: far === null ? null : out(far - s), coc: qty(c, 'mm'), nearHyper: out(H / 2),
    },
    assumptions: ['Thin lens depth of field with the circle of confusion = sensor diagonal / 1500, judged on a print of about 8 x 10 in seen at reading distance.'],
  };
}

// ---- 21. Battery charge time -------------------------------------------------------------------------------

export function qeBatteryCharge({ capUnit = 'ah', capacity, voltage, chargeUnit = 'a', charger, fromPct, toPct, efficiency }) {
  pick(capUnit, ['mah', 'ah', 'wh'], 'capUnit'); pick(chargeUnit, ['a', 'w'], 'chargeUnit');
  need(capacity, 'capacity', { exclusiveMin: 0, max: 1e7 });
  need(voltage, 'voltage', { exclusiveMin: 0, max: 1000 });
  need(charger, 'charger', { exclusiveMin: 0, max: 100000 });
  need(fromPct, 'fromPct', { min: 0, max: 100 });
  need(toPct, 'toPct', { min: 0, max: 100 });
  need(efficiency, 'efficiency', { exclusiveMin: 0, max: 100 });
  if (toPct <= fromPct) throw err('below_min', 'toPct');
  const ah = capUnit === 'mah' ? capacity / 1000 : capUnit === 'ah' ? capacity : capacity / voltage;
  const wh = ah * voltage;
  const needAh = (ah * (toPct - fromPct)) / 100;
  const amps = chargeUnit === 'a' ? charger : charger / voltage;
  const hours = needAh / (amps * (efficiency / 100));
  return {
    values: {
      headline: hours * 60, hours: qty(hours, 'h'), added: qty(needAh, 'Ah'), addedWh: qty(needAh * voltage, 'Wh'), drawnWh: qty((needAh * voltage) / (efficiency / 100), 'Wh'),
      cRate: qty(amps / ah, 'C'), capacityWh: qty(wh, 'Wh'), capacityAh: qty(ah, 'Ah'), current: qty(amps, 'A'),
    },
    assumptions: ['Constant current all the way; most chargers slow down near full (the constant voltage stage), so the last 10 to 20% takes longer than shown.'],
  };
}

export const ENGINES = {
  EVERYDAY: {
    qePoolShock, qePoolTableRoom, qeRoofTruss, qeGambrel, qeBirdsmouth, qeWaterHeating, qeBeamDeflection, qeBendingStress, qeBoltTorque, qeBoltCircle,
    qeCordWood, qeBalloonArch, qeBowlSegment, qeCircleSkirt, qeCrossStitch, qeClayShrinkage, qeCarbSize, qeChainLength, qeCurtainSize, qeDepthOfField, qeBatteryCharge,
  },
};
