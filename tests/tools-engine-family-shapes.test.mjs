// Family shapes: engine values checked by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  shArea, shPerimeter, shRectangle, shPolygon, shCuboid, shCube, shTriPrism, shHemisphere,
  shRhombus, shDistance, shLines, shCoordinates, shBearing, shScale,
  shHeron, shEllipsePerimeter, shSurd, shParseLine, shParseCoord, shCompass, shPolygonName,
} from '../lib/tools-engine/families/shapes/engines.js';
import { TOOLS } from '../lib/tools-engine/families/shapes/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';

const code = (fn, input) => {
  try { fn(input); } catch (e) { return [e.code, e.field]; }
  return null;
};
const near = (x, y, eps = 1e-6) => assert.ok(Math.abs(x - y) <= eps, `${x} vs ${y}`);
const tool = (slug) => TOOLS().find((t) => t.slug === slug);
const runEx = (slug, id) => {
  const t = tool(slug);
  const d = resolveDefaults(t, { today: '2027-01-15', localZone: 'Europe/Berlin' });
  const ex = id ? t.examples.find((e) => e.id === id).input : {};
  return runTool(t, { ...d, ...ex });
};

// ---- helpers ---------------------------------------------------------------------

test('helpers: Heron, Ramanujan, surds, compass points, polygon names', () => {
  near(shHeron(3, 4, 5), 6, 1e-12);
  near(shHeron(5, 5, 6), 12, 1e-12); // isosceles: base 6, height 4
  near(shEllipsePerimeter(5, 5), 10 * Math.PI, 1e-12); // a circle
  near(shEllipsePerimeter(10, 5), 48.44224110, 1e-7); // exact value 48.442241102738...
  assert.deepEqual(shSurd(50), [5, 2]);
  assert.deepEqual(shSurd(169), [13, 1]);
  assert.deepEqual(shSurd(72), [6, 2]);
  assert.equal(shCompass(0), 'N');
  assert.equal(shCompass(11.24), 'N');
  assert.equal(shCompass(11.26), 'NNE');
  assert.equal(shCompass(288.33), 'WNW');
  assert.equal(shCompass(359), 'N');
  assert.equal(shPolygonName(6), 'hexagon');
  assert.equal(shPolygonName(13), '13-gon');
});

// ---- 1. area ----------------------------------------------------------------------

test('area: rectangle 8 x 5 cm = 40 cm² = 0.004 m²', () => {
  const v = shArea({ shape: 'rectangle', unit: 'cm', a: 8, b: 5 }).values;
  assert.deepEqual(v.area, { n: 40, u: 'cm²' });
  assert.deepEqual(v.areaM2, { n: 0.004, u: 'm²' });
  assert.deepEqual(v.areaFt2, { n: 0.043056, u: 'ft²' }); // 0.004 / 0.09290304
  assert.equal(v.formula, 'A = length x width');
});

test('area: every shape by hand', () => {
  const A = (input) => shArea({ unit: 'cm', ...input }).values.area.n;
  assert.equal(A({ shape: 'square', a: 7 }), 49);
  assert.equal(A({ shape: 'triangle', a: 10, h: 4 }), 20);
  assert.equal(A({ shape: 'triangle3', a: 3, b: 4, c: 5 }), 6);
  assert.equal(A({ shape: 'triangle3', a: 13, b: 14, c: 15 }), 84);
  assert.equal(A({ shape: 'circle', a: 10 }), 314.159265);
  assert.equal(A({ shape: 'ellipse', a: 4, b: 2 }), 25.132741); // 8π
  assert.equal(A({ shape: 'sector', a: 10, angle: 90 }), 78.539816); // 25π
  assert.equal(A({ shape: 'trapezoid', a: 8, b: 5, h: 4 }), 26);
  assert.equal(A({ shape: 'parallelogram', a: 8, h: 4 }), 32);
  assert.equal(A({ shape: 'rhombus', a: 6, b: 8 }), 24);
  assert.equal(A({ shape: 'polygon', a: 5, n: 6 }), 64.951905); // 6 x 25 / (4 tan 30°) = 37.5√3
  assert.equal(A({ shape: 'polygon', a: 2, n: 4 }), 4); // a square
  // Bretschneider: an 8 x 6 right angle corner and a 6, 8 right triangle on the 10 diagonal: 24 + 24.
  assert.equal(A({ shape: 'quad', a: 8, b: 6, c: 8, d: 6, angle: 90, angle2: 90 }), 48);
  // A rectangle 5 x 3 as a quadrilateral.
  assert.equal(A({ shape: 'quad', a: 5, b: 3, c: 5, d: 3, angle: 90, angle2: 90 }), 15);
});

test('area: Bretschneider example and the consistency note', () => {
  const r = shArea({ shape: 'quad', unit: 'm', a: 8, b: 7, c: 5, d: 6, angle: 90, angle2: 111.8 });
  // 24 (right triangle 8, 6) + 7 x 5 / 2 x sin 111.8037° = 40.2483; with C = 111.8 the formula gives 40.24833.
  assert.deepEqual(r.values.area, { n: 40.24833, u: 'm²' });
  assert.deepEqual(r.values.rows[3].value, { n: 10, u: 'm' });
  assert.equal(r.assumptions.length, 2); // diagonals agree within 1%
  const bad = shArea({ shape: 'quad', unit: 'm', a: 8, b: 5, c: 6, d: 5, angle: 90, angle2: 90 });
  assert.equal(bad.assumptions.length, 3);
  assert.match(bad.assumptions[1], /do not quite fit/);
  // Two right angles: cos² 90° is 0, and the working shows 0, not the rounding noise of cos 90°.
  assert.equal(bad.values.rows[1].value.n, 0);
  assert.equal(bad.values.rows[2].working, '√(4 x 7 x 6 x 7 - 8 x 5 x 6 x 5 x 0)');
  assert.doesNotMatch(bad.values.rows[2].working, /10\^/);
});

test('area: bad input', () => {
  assert.deepEqual(code(shArea, { shape: 'triangle3', unit: 'cm', a: 1, b: 2, c: 3 }), ['above_max', 'c']);
  assert.deepEqual(code(shArea, { shape: 'quad', unit: 'cm', a: 10, b: 1, c: 1, d: 1, angle: 90, angle2: 90 }), ['above_max', 'a']);
  assert.deepEqual(code(shArea, { shape: 'quad', unit: 'cm', a: 3, b: 1, c: 1, d: 2.9, angle: 1, angle2: 1 }), ['above_max', 'angle2']);
  assert.deepEqual(code(shArea, { shape: 'sector', unit: 'cm', a: 1, angle: 361 }), ['above_max', 'angle']);
  assert.deepEqual(code(shArea, { shape: 'polygon', unit: 'cm', a: 1, n: 2 }), ['below_min', 'n']);
  assert.deepEqual(code(shArea, { shape: 'polygon', unit: 'cm', a: 1, n: 5.5 }), ['not_an_integer', 'n']);
  assert.deepEqual(code(shArea, { shape: 'rectangle', unit: 'cm', a: 0, b: 1 }), ['below_min', 'a']);
  assert.deepEqual(code(shArea, { shape: 'blob', unit: 'cm', a: 1 }), ['invalid_option', 'shape']);
  assert.deepEqual(code(shArea, { shape: 'square', unit: 'yd', a: 1 }), ['invalid_option', 'unit']);
});

// ---- 2. perimeter --------------------------------------------------------------------

test('perimeter: every shape by hand', () => {
  const P = (input) => shPerimeter({ unit: 'cm', ...input }).values.perimeter.n;
  assert.equal(P({ shape: 'rectangle', a: 8, b: 5 }), 26);
  assert.equal(P({ shape: 'square', a: 7 }), 28);
  assert.equal(P({ shape: 'triangle3', a: 3, b: 4, c: 5 }), 12);
  assert.equal(P({ shape: 'circle', a: 10 }), 62.831853);
  assert.equal(P({ shape: 'ellipse', a: 10, b: 5 }), 48.442241);
  assert.equal(P({ shape: 'sector', a: 10, angle: 90 }), 35.707963); // 20 + 5π
  assert.equal(P({ shape: 'trapezoid', a: 8, b: 5, c: 6, d: 5 }), 24);
  assert.equal(P({ shape: 'parallelogram', a: 8, b: 5 }), 26);
  assert.equal(P({ shape: 'rhombus', a: 6, b: 8 }), 20);
  assert.equal(P({ shape: 'polygon', a: 5, n: 8 }), 40);
  assert.equal(P({ shape: 'quad', a: 8, b: 7, c: 5, d: 6 }), 26);
});

test('perimeter: trapezoid height, unit conversions, bad input', () => {
  // Legs 5 and 5 over a difference of 6: the height is 4.
  const v = shPerimeter({ shape: 'trapezoid', unit: 'in', a: 10, b: 4, c: 5, d: 5 }).values;
  assert.deepEqual(v.rows[1].value, { n: 4, u: 'in' });
  assert.deepEqual(v.perimeter, { n: 24, u: 'in' });
  assert.deepEqual(v.perimeterM, { n: 0.6096, u: 'm' });
  assert.deepEqual(v.perimeterFt, { n: 2, u: 'ft' });
  assert.deepEqual(code(shPerimeter, { shape: 'trapezoid', unit: 'cm', a: 8, b: 5, c: 10, d: 2 }), ['above_max', 'd']);
  assert.deepEqual(code(shPerimeter, { shape: 'trapezoid', unit: 'cm', a: 5, b: 5, c: 3, d: 4 }), ['above_max', 'd']);
  assert.deepEqual(code(shPerimeter, { shape: 'quad', unit: 'cm', a: 1, b: 1, c: 1, d: 3 }), ['above_max', 'd']);
  assert.deepEqual(code(shPerimeter, { shape: 'triangle3', unit: 'cm', a: 5, b: 1, c: 1 }), ['above_max', 'a']);
  assert.deepEqual(code(shPerimeter, { shape: 'triangle', unit: 'cm', a: 5 }), ['invalid_option', 'shape']);
});

// ---- 3. rectangle ---------------------------------------------------------------------

test('rectangle: every pair gives the 8 x 6 rectangle', () => {
  const all = { length: 8, width: 6, area: 48, perimeter: 28, diagonal: 10 };
  for (const given of ['lw', 'la', 'lp', 'ld', 'wa', 'wp', 'wd', 'ap', 'ad', 'pd']) {
    const v = shRectangle({ given, unit: 'cm', ...all }).values;
    assert.deepEqual([v.length.n, v.width.n, v.area.n, v.perimeter.n, v.diagonal.n], [8, 6, 48, 28, 10], given);
  }
  const v = shRectangle({ given: 'lw', unit: 'cm', length: 8, width: 6 }).values;
  assert.equal(v.ratio, '1.3333 : 1');
  assert.match(v.golden, /^No/);
  assert.deepEqual(v.goldenShort, { n: 4.944272, u: 'cm' }); // 8 / 1.6180340
  assert.deepEqual(v.angle, { n: 36.8699, u: '°' }); // atan(6 / 8)
});

test('rectangle: golden and square checks, feet example', () => {
  assert.match(shRectangle({ given: 'lw', unit: 'mm', length: 161.8, width: 100 }).values.golden, /^Yes/);
  assert.match(shRectangle({ given: 'lw', unit: 'mm', length: 100, width: 100 }).values.golden, /^A square/);
  const v = shRectangle({ given: 'ld', unit: 'ft', length: 12, diagonal: 15 }).values;
  assert.deepEqual(v.width, { n: 9, u: 'ft' });
  assert.deepEqual(v.area, { n: 108, u: 'ft²' });
  assert.deepEqual(v.areaM2, { n: 10.033528, u: 'm²' }); // 108 x 0.09290304
});

test('rectangle: impossible pairs', () => {
  assert.deepEqual(code(shRectangle, { given: 'lp', unit: 'cm', length: 8, perimeter: 16 }), ['below_min', 'perimeter']);
  assert.deepEqual(code(shRectangle, { given: 'ld', unit: 'cm', length: 8, diagonal: 8 }), ['below_min', 'diagonal']);
  assert.deepEqual(code(shRectangle, { given: 'ap', unit: 'cm', area: 50, perimeter: 28 }), ['below_min', 'perimeter']); // 28² / 16 = 49
  assert.deepEqual(code(shRectangle, { given: 'ad', unit: 'cm', area: 51, diagonal: 10 }), ['below_min', 'diagonal']);
  assert.deepEqual(code(shRectangle, { given: 'pd', unit: 'cm', perimeter: 20, diagonal: 10 }), ['below_min', 'perimeter']);
  assert.deepEqual(code(shRectangle, { given: 'pd', unit: 'cm', perimeter: 30, diagonal: 10 }), ['above_max', 'perimeter']); // > 2√2 x 10
  // A square from its perimeter and diagonal: 4 x 10 and 10√2.
  const sq = shRectangle({ given: 'pd', unit: 'cm', perimeter: 40, diagonal: 10 * Math.SQRT2 }).values;
  assert.deepEqual([sq.length.n, sq.width.n], [10, 10]);
});

// ---- 4. regular polygon ------------------------------------------------------------------

test('polygon: hexagon with 5 cm sides', () => {
  const v = shPolygon({ n: 6, known: 'side', unit: 'cm', value: 5 }).values;
  assert.equal(v.name, 'hexagon');
  assert.deepEqual(v.area, { n: 64.951905, u: 'cm²' });
  assert.deepEqual(v.apothem, { n: 4.330127, u: 'cm' }); // 2.5√3
  assert.deepEqual(v.radius, { n: 5, u: 'cm' });
  assert.deepEqual(v.perimeter, { n: 30, u: 'cm' });
  assert.deepEqual(v.interior, { n: 120, u: '°' });
  assert.deepEqual(v.exterior, { n: 60, u: '°' });
  assert.deepEqual(v.angleSum, { n: 720, u: '°' });
  assert.equal(v.diagonals, 9);
});

test('polygon: back from apothem, radius, area and perimeter', () => {
  const side = (known, value, n = 6) => shPolygon({ n, known, unit: 'cm', value }).values.side.n;
  assert.equal(side('apothem', 2.5 * Math.sqrt(3)), 5);
  assert.equal(side('radius', 5), 5);
  assert.equal(side('area', 37.5 * Math.sqrt(3)), 5);
  assert.equal(side('perimeter', 30), 5);
  assert.equal(side('area', 16, 4), 4); // square of area 16
  assert.equal(side('radius', 10, 5), 11.755705); // 20 sin 36°
  const oct = shPolygon({ n: 8, known: 'area', unit: 'm', value: 100 }).values;
  assert.deepEqual(oct.side, { n: 4.550899, u: 'm' }); // √(100 / (2(1 + √2)))
  assert.deepEqual(oct.interior, { n: 135, u: '°' });
  assert.deepEqual(code(shPolygon, { n: 101, known: 'side', unit: 'cm', value: 1 }), ['above_max', 'n']);
  assert.deepEqual(code(shPolygon, { n: 6, known: 'diameter', unit: 'cm', value: 1 }), ['invalid_option', 'known']);
  assert.deepEqual(code(shPolygon, { n: 6, known: 'side', unit: 'cm', value: -1 }), ['below_min', 'value']);
});

// ---- 5. cuboid -------------------------------------------------------------------------------

test('cuboid: 30 x 20 x 10 cm box', () => {
  const v = shCuboid({ unit: 'cm', length: 30, width: 20, height: 10 }).values;
  assert.deepEqual(v.volume, { n: 6000, u: 'cm³' });
  assert.deepEqual(v.litres, { n: 6, u: 'L' });
  assert.deepEqual(v.usGal, { n: 1.585032, u: 'US gal' }); // 6 / 3.785411784
  assert.deepEqual(v.m3, { n: 0.006, u: 'm³' });
  assert.deepEqual(v.surface, { n: 2200, u: 'cm²' });
  assert.deepEqual(v.lateral, { n: 1000, u: 'cm²' });
  assert.deepEqual(v.diagonal, { n: 37.416574, u: 'cm' }); // √1400
  assert.deepEqual(v.faceLW, { n: 36.055513, u: 'cm' }); // √1300
});

test('cuboid: a room in metres and a parcel in inches', () => {
  const room = shCuboid({ unit: 'm', length: 4, width: 3, height: 2.5 }).values;
  assert.deepEqual(room.volume, { n: 30, u: 'm³' });
  assert.deepEqual(room.surface, { n: 59, u: 'm²' });
  assert.deepEqual(room.litres, { n: 30000, u: 'L' });
  assert.deepEqual(room.ft3, { n: 1059.440002, u: 'ft³' }); // 30 / 0.3048³
  const box = shCuboid({ unit: 'in', length: 24, width: 18, height: 12 }).values;
  assert.deepEqual(box.volume, { n: 5184, u: 'in³' });
  assert.deepEqual(box.litres, { n: 84.95054, u: 'L' }); // 5184 x 0.016387064
  assert.deepEqual(box.usGal, { n: 22.441558, u: 'US gal' }); // 5184 / 231
  assert.deepEqual(code(shCuboid, { unit: 'cm', length: 1, width: 1, height: 0 }), ['below_min', 'height']);
  assert.deepEqual(code(shCuboid, { unit: 'cm', length: 1e7, width: 1, height: 1 }), ['above_max', 'length']);
});

// ---- 6. cube -----------------------------------------------------------------------------------

test('cube: edge 5 cm and back from every measure', () => {
  const v = shCube({ known: 'edge', unit: 'cm', value: 5 }).values;
  assert.deepEqual(v.volume, { n: 125, u: 'cm³' });
  assert.deepEqual(v.surface, { n: 150, u: 'cm²' });
  assert.deepEqual(v.face, { n: 7.071068, u: 'cm' });
  assert.deepEqual(v.space, { n: 8.660254, u: 'cm' });
  assert.deepEqual(v.litres, { n: 0.125, u: 'L' });
  assert.deepEqual(v.inR, { n: 2.5, u: 'cm' });
  assert.deepEqual(v.outR, { n: 4.330127, u: 'cm' });
  const edge = (known, value) => shCube({ known, unit: 'cm', value }).values.edge.n;
  assert.equal(edge('face', 5 * Math.SQRT2), 5);
  assert.equal(edge('space', 5 * Math.sqrt(3)), 5);
  assert.equal(edge('volume', 1000), 10);
  assert.equal(edge('surface', 150), 5);
  assert.deepEqual(shCube({ known: 'surface', unit: 'ft', value: 54 }).values.volume, { n: 27, u: 'ft³' });
  assert.deepEqual(code(shCube, { known: 'edge', unit: 'cm', value: 0 }), ['below_min', 'value']);
});

// ---- 7. triangular prism --------------------------------------------------------------------------

test('triangular prism: 3, 4, 5 triangle and the isosceles tent', () => {
  const v = shTriPrism({ given: 'sss', unit: 'cm', a: 3, b: 4, c: 5, length: 10 }).values;
  assert.deepEqual(v.triangle, { n: 6, u: 'cm²' });
  assert.deepEqual(v.volume, { n: 60, u: 'cm³' });
  assert.deepEqual(v.lateral, { n: 120, u: 'cm²' });
  assert.deepEqual(v.surface, { n: 132, u: 'cm²' });
  assert.deepEqual(v.litres, { n: 0.06, u: 'L' });
  const bh = shTriPrism({ given: 'bh', unit: 'cm', base: 6, height: 4, length: 10 }).values;
  assert.equal(bh.sides, '6, 5, 5 cm');
  assert.deepEqual([bh.triangle.n, bh.volume.n, bh.lateral.n, bh.surface.n], [12, 120, 160, 184]);
  const tent = shTriPrism({ given: 'bh', unit: 'm', base: 2, height: 1.5, length: 3 }).values;
  assert.deepEqual(tent.volume, { n: 4.5, u: 'm³' });
  assert.deepEqual(tent.surface, { n: 19.816654, u: 'm²' }); // 3 + (2 + 2√3.25) x 3
  assert.deepEqual(code(shTriPrism, { given: 'sss', unit: 'cm', a: 2, b: 2, c: 4, length: 1 }), ['above_max', 'c']);
  assert.deepEqual(code(shTriPrism, { given: 'sss', unit: 'cm', a: 3, b: 4, c: 5, length: 0 }), ['below_min', 'length']);
});

// ---- 8. hemisphere ----------------------------------------------------------------------------------

test('hemisphere: radius 10 cm, and back from volume, diameter and surface', () => {
  const v = shHemisphere({ known: 'r', unit: 'cm', value: 10 }).values;
  assert.deepEqual(v.volume, { n: 2094.395102, u: 'cm³' }); // 2000π / 3
  assert.deepEqual(v.curved, { n: 628.318531, u: 'cm²' });
  assert.deepEqual(v.flat, { n: 314.159265, u: 'cm²' });
  assert.deepEqual(v.total, { n: 942.477796, u: 'cm²' });
  assert.deepEqual(v.litres, { n: 2.094395, u: 'L' });
  assert.deepEqual(shHemisphere({ known: 'V', unit: 'cm', value: 1000 }).values.radius, { n: 7.815926, u: 'cm' }); // ∛(1500 / π)
  assert.deepEqual(shHemisphere({ known: 'd', unit: 'm', value: 6 }).values.volume, { n: 56.548668, u: 'm³' }); // 18π
  assert.deepEqual(shHemisphere({ known: 'S', unit: 'cm', value: 300 * Math.PI }).values.radius, { n: 10, u: 'cm' });
  assert.deepEqual(code(shHemisphere, { known: 'A', unit: 'cm', value: 1 }), ['invalid_option', 'known']);
});

// ---- 9. rhombus ------------------------------------------------------------------------------------------

test('rhombus: the 6 and 8 diagonals from every pair', () => {
  const ref = shRhombus({ given: 'pq', unit: 'cm', p: 6, q: 8 }).values;
  assert.deepEqual(ref.area, { n: 24, u: 'cm²' });
  assert.deepEqual(ref.side, { n: 5, u: 'cm' });
  assert.deepEqual(ref.perimeter, { n: 20, u: 'cm' });
  assert.deepEqual(ref.height, { n: 4.8, u: 'cm' });
  assert.deepEqual(ref.long, { n: 8, u: 'cm' });
  assert.deepEqual(ref.short, { n: 6, u: 'cm' });
  assert.deepEqual(ref.acute, { n: 73.7398, u: '°' });
  assert.deepEqual(ref.obtuse, { n: 106.2602, u: '°' });
  assert.deepEqual(ref.inradius, { n: 2.4, u: 'cm' });
  const same = (input) => {
    const v = shRhombus({ unit: 'cm', ...input }).values;
    assert.deepEqual([v.area.n, v.side.n, v.long.n, v.short.n], [24, 5, 8, 6], input.given);
  };
  same({ given: 'sh', side: 5, height: 4.8 });
  same({ given: 'sp', side: 5, p: 6 });
  same({ given: 'sp', side: 5, p: 8 });
  same({ given: 'sarea', side: 5, area: 24 });
  same({ given: 'sangle', side: 5, angle: 2 * Math.atan(3 / 4) * 180 / Math.PI });
  same({ given: 'sangle', side: 5, angle: 180 - 2 * Math.atan(3 / 4) * 180 / Math.PI });
});

test('rhombus: side and angle in inches, bad pairs', () => {
  const v = shRhombus({ given: 'sangle', unit: 'in', side: 10, angle: 60 }).values;
  assert.deepEqual(v.area, { n: 86.60254, u: 'in²' }); // 50√3
  assert.deepEqual(v.long, { n: 17.320508, u: 'in' });
  assert.deepEqual(v.short, { n: 10, u: 'in' });
  assert.deepEqual(shRhombus({ given: 'sh', unit: 'm', side: 5, height: 4 }).values.acute, { n: 53.1301, u: '°' });
  assert.deepEqual(code(shRhombus, { given: 'sh', unit: 'cm', side: 5, height: 6 }), ['above_max', 'height']);
  assert.deepEqual(code(shRhombus, { given: 'sp', unit: 'cm', side: 5, p: 10 }), ['above_max', 'p']);
  assert.deepEqual(code(shRhombus, { given: 'sarea', unit: 'cm', side: 5, area: 26 }), ['above_max', 'area']);
  assert.deepEqual(code(shRhombus, { given: 'sangle', unit: 'cm', side: 5, angle: 180 }), ['above_max', 'angle']);
});

// ---- 10. distance between points ----------------------------------------------------------------------

test('distance: 2D 3-4-5, 3D 3-4-12-13 and a simplified root', () => {
  const v = shDistance({ dims: '2d', x1: 1, y1: 2, x2: 4, y2: 6 }).values;
  assert.deepEqual(v.distance, { n: 5 });
  assert.equal(v.exact, '5');
  assert.equal(v.midpoint, '(2.5, 4)');
  assert.equal(v.slope, '4/3 = 1.333333');
  assert.equal(v.equation, 'y = 1.3333x + 0.6667');
  assert.equal(v.standard, '4x - 3y = -2');
  assert.deepEqual(v.angle, { n: 53.1301, u: '°' });
  assert.equal(v.dz, null);
  const s = shDistance({ dims: '3d', x1: 1, y1: 2, z1: 3, x2: 4, y2: 6, z2: 15 }).values;
  assert.deepEqual(s.distance, { n: 13 });
  assert.equal(s.midpoint, '(2.5, 4, 9)');
  assert.equal(s.equation, '(x, y, z) = (1, 2, 3) + t x (3, 4, 12)');
  assert.equal(s.slope, null);
  const r = shDistance({ dims: '2d', x1: 0, y1: 0, x2: 5, y2: 5 }).values;
  assert.equal(r.exact, '5√2');
  assert.deepEqual(r.distance, { n: 7.071068 });
  assert.equal(r.equation, 'y = x');
  assert.equal(r.standard, 'x - y = 0');
});

test('distance: vertical, horizontal, same point, negative, bad input', () => {
  const v = shDistance({ dims: '2d', x1: 2, y1: -1, x2: 2, y2: 7 }).values;
  assert.equal(v.equation, 'x = 2');
  assert.equal(v.slope, 'undefined (vertical line)');
  assert.deepEqual(v.distance, { n: 8 });
  assert.equal(shDistance({ dims: '2d', x1: -3, y1: 4, x2: 5, y2: 4 }).values.equation, 'y = 4');
  assert.equal(shDistance({ dims: '2d', x1: -1, y1: -1, x2: 2, y2: -7 }).values.slope, '-2');
  const same = shDistance({ dims: '2d', x1: 1, y1: 1, x2: 1, y2: 1 }).values;
  assert.deepEqual(same.distance, { n: 0 });
  assert.equal(same.equation, 'One point: no line');
  assert.deepEqual(code(shDistance, { dims: '4d', x1: 0, y1: 0, x2: 1, y2: 1 }), ['invalid_option', 'dims']);
  assert.deepEqual(code(shDistance, { dims: '2d', x1: 2e9, y1: 0, x2: 1, y2: 1 }), ['above_max', 'x1']);
});

// ---- 11. line intersection ------------------------------------------------------------------------------

test('lines: parser reads slope, standard, vertical, fractions and points', () => {
  assert.deepEqual(shParseLine('y = 2x + 1', 'l'), { A: -2, B: 1, C: 1, points: null });
  assert.deepEqual(shParseLine('3x - 2y = 4', 'l'), { A: 3, B: -2, C: 4, points: null });
  assert.deepEqual(shParseLine('x = 5', 'l'), { A: 1, B: 0, C: 5, points: null });
  assert.deepEqual(shParseLine('Y = X/2 - 1', 'l'), { A: -0.5, B: 1, C: -1, points: null });
  assert.deepEqual(shParseLine('y = 1/2x', 'l'), { A: -0.5, B: 1, C: 0, points: null });
  assert.deepEqual(shParseLine('2y = 6 - 4x', 'l'), { A: 4, B: 2, C: 6, points: null });
  assert.deepEqual(shParseLine('y \u2212 3 = 0', 'l'), { A: 0, B: 1, C: 3, points: null });
  assert.deepEqual(shParseLine('(0, 0) (4, 2)', 'l'), { A: 1, B: -2, C: 0, points: [[0, 0], [4, 2]] });
  assert.deepEqual(shParseLine('(1,5; 2) and (3,5; 4)', 'l').points, [[1.5, 2], [3.5, 4]]);
  for (const bad of ['y = 2x +', 'y == 2', 'hello', 'y = 2(x + 1)', '0 = 4', '(1, 2)', '(1, 2) (3)', 'x^2 = 1']) {
    assert.deepEqual(code((t) => shParseLine(t, 'line1'), bad), ['invalid_equation', 'line1'], bad);
  }
  assert.deepEqual(code((t) => shParseLine(t, 'line1'), '(1, 1) (1, 1)'), ['division_by_zero', 'line1']);
  assert.deepEqual(code((t) => shParseLine(t, 'line1'), ''), ['required', 'line1']);
});

test('lines: crossing, exact fractions, perpendicular, parallel and identical', () => {
  const v = shLines({ line1: 'y = 2x + 1', line2: 'y = -x + 4' }).values;
  assert.equal(v.point, '(1, 3)');
  assert.deepEqual([v.x.n, v.y.n], [1, 3]);
  assert.deepEqual(v.angle, { n: 71.565051, u: '°' }); // atan 3
  assert.equal(v.exact, null);
  const p = shLines({ line1: '(0, 0) (4, 2)', line2: '3x + 2y = 7' }).values;
  assert.equal(p.point, '(1.75, 0.875)');
  assert.equal(p.exact, '(7/4, 7/8)');
  assert.equal(p.eq1, 'y = 0.5x');
  assert.equal(p.eq2, 'y = -1.5x + 3.5');
  assert.match(shLines({ line1: 'y = 2x', line2: 'x + 2y = 5' }).values.relation, /^Perpendicular/);
  const par = shLines({ line1: 'y = 2x + 1', line2: '4x - 2y = 6' }).values;
  assert.match(par.relation, /^Parallel/);
  assert.equal(par.x, null);
  assert.deepEqual(par.rows[3].value, { n: 1.788854 }); // |1 - (-3)| / √5
  const same = shLines({ line1: 'y = 2x + 1', line2: '4x - 2y = -2' }).values;
  assert.match(same.relation, /^Identical/);
  const vert = shLines({ line1: 'x = 3', line2: 'y = x/2 - 1' }).values;
  assert.equal(vert.point, '(3, 0.5)');
  assert.equal(vert.slope1, 'undefined (vertical)');
});

// ---- 12. coordinates -----------------------------------------------------------------------------------------

test('coordinates: decimal to DMS and decimal minutes', () => {
  const v = shCoordinates({ lat: '48.8566', lon: '2.3522' }).values;
  assert.equal(v.latDms, '48°51\'23.76"N'); // 0.8566 x 60 = 51.396; 0.396 x 60 = 23.76
  assert.equal(v.lonDms, '2°21\'7.92"E');
  assert.equal(v.latDdm, '48°51.3960\'N');
  assert.equal(v.decimal, '48.856600, 2.352200');
  assert.equal(v.read, 'decimal degrees / decimal degrees');
});

test('coordinates: DMS and DDM back to decimal, signs and letters', () => {
  const v = shCoordinates({ lat: '40°41\'21"N', lon: '74°2\'40"W' }).values;
  assert.equal(v.decimal, '40.689167, -74.044444'); // 40 + 41/60 + 21/3600; -(74 + 2/60 + 40/3600)
  assert.equal(v.lonDdm, '74°2.6667\'W');
  const s = shCoordinates({ lat: '33°52.13\'S', lon: '151 12.56 E' }).values;
  assert.equal(s.decimal, '-33.868833, 151.209333');
  assert.equal(s.latDms, '33°52\'7.80"S');
  assert.equal(shParseCoord('S 33 52 7.8', 'lat', 'lat').dd.toFixed(6), '-33.868833');
  assert.equal(shParseCoord('-0.5', 'lon', 'lon').dd, -0.5);
  assert.equal(shParseCoord('12,5', 'lon', 'lon').dd, 12.5);
  // Rounding carries: 59.999 seconds shows as the next minute.
  assert.equal(shCoordinates({ lat: '10 0 59.999', lon: '0' }).values.latDms, '10°1\'0.00"N');
});

test('coordinates: invalid values', () => {
  const bad = (lat, lon = '0') => code(shCoordinates, { lat, lon });
  assert.deepEqual(bad('91'), ['invalid_coordinate', 'lat']);
  assert.deepEqual(bad('48 61 0 N'), ['invalid_coordinate', 'lat']);
  assert.deepEqual(bad('48 51 60 N'), ['invalid_coordinate', 'lat']);
  assert.deepEqual(bad('48 E'), ['invalid_coordinate', 'lat']);
  assert.deepEqual(bad('-48 N'), ['invalid_coordinate', 'lat']);
  assert.deepEqual(bad('48.5 30'), ['invalid_coordinate', 'lat']);
  assert.deepEqual(bad('1 2 3 4'), ['invalid_coordinate', 'lat']);
  assert.deepEqual(bad('0', '181'), ['invalid_coordinate', 'lon']);
  assert.deepEqual(bad('0', '10 N'), ['invalid_coordinate', 'lon']);
  assert.deepEqual(bad('', '0'), ['required', 'lat']);
});

// ---- 13. bearing -----------------------------------------------------------------------------------------------

test('bearing: London to New York', () => {
  const v = shBearing({ lat1: 51.5074, lon1: -0.1278, lat2: 40.7128, lon2: -74.006 }).values;
  assert.deepEqual(v.initial, { n: 288.33, u: '°' });
  assert.equal(v.compass, 'WNW');
  assert.deepEqual(v.final, { n: 231.21, u: '°' });
  assert.equal(v.finalCompass, 'SW');
  assert.deepEqual(v.back, { n: 108.33, u: '°' });
  assert.deepEqual(v.reverse, { n: 51.21, u: '°' });
  assert.deepEqual(v.km, { n: 5570.23, u: 'km' });
  assert.deepEqual(v.miles, { n: 3461.18, u: 'mi' });
});

test('bearing: cardinal directions along the equator and a meridian, bad input', () => {
  const east = shBearing({ lat1: 0, lon1: 0, lat2: 0, lon2: 90 }).values;
  assert.deepEqual([east.initial.n, east.final.n, east.compass], [90, 90, 'E']);
  assert.deepEqual(east.km, { n: 10007.557, u: 'km' }); // π / 2 x 6371.0088
  assert.equal(east.midpoint, '0, 45');
  const north = shBearing({ lat1: 10, lon1: 20, lat2: 30, lon2: 20 }).values;
  assert.deepEqual([north.initial.n, north.final.n, north.back.n], [0, 0, 180]);
  const south = shBearing({ lat1: 10, lon1: 20, lat2: -30, lon2: 20 }).values;
  assert.equal(south.compass, 'S');
  assert.deepEqual(code(shBearing, { lat1: 1, lon1: 2, lat2: 1, lon2: 2 }), ['same_place', 'lat2']);
  assert.deepEqual(code(shBearing, { lat1: 0, lon1: 180, lat2: 0, lon2: -180 }), ['same_place', 'lat2']);
  assert.deepEqual(code(shBearing, { lat1: 91, lon1: 0, lat2: 0, lon2: 0 }), ['above_max', 'lat1']);
  assert.deepEqual(code(shBearing, { lat1: 0, lon1: -181, lat2: 0, lon2: 0 }), ['below_min', 'lon1']);
  assert.equal(shBearing({ lat1: 90, lon1: 0, lat2: 0, lon2: 0 }).assumptions.length, 2);
});

// ---- 14. scale ---------------------------------------------------------------------------------------------------

test('scale: map, model and scale from two lengths', () => {
  const m = shScale({ mode: 'real', scale: 25000, scaled: 4, scaledUnit: 'cm', real: 1, realUnit: 'm' }).values;
  assert.equal(m.headline, '1,000 m');
  assert.deepEqual(m.realReadable, { n: 1, u: 'km' });
  assert.deepEqual(m.perCm, { n: 250, u: 'm' });
  assert.equal(m.scale, '1:25,000');
  const model = shScale({ mode: 'scaled', scale: 87, scaled: 1, scaledUnit: 'cm', real: 17.4, realUnit: 'm' }).values;
  assert.equal(model.headline, '20 cm');
  assert.equal(shScale({ mode: 'scale', scale: 1, scaled: 2.5, scaledUnit: 'in', real: 100, realUnit: 'ft' }).values.headline, '1:480');
  assert.equal(shScale({ mode: 'scale', scale: 1, scaled: 10, scaledUnit: 'cm', real: 1, realUnit: 'cm' }).values.headline, '10:1');
  assert.equal(shScale({ mode: 'real', scale: 63360, scaled: 1, scaledUnit: 'in', real: 1, realUnit: 'mi' }).values.headline, '1 mi');
});

test('scale: the common scales table and bad input', () => {
  const v = shScale({ mode: 'real', scale: 25000, scaled: 4, scaledUnit: 'cm', real: 1, realUnit: 'm' }).values;
  assert.equal(v.rows.length, 7);
  assert.deepEqual(v.rows.map((r) => r.scale), ['1:25', '1:50', '1:87', '1:100', '1:1,000', '1:25,000', '1:50,000']);
  assert.deepEqual(v.rows[2].perCm, { n: 87, u: 'cm' });
  assert.deepEqual(v.rows[6].realOf, { n: 2, u: 'km' }); // 4 cm at 1:50,000
  assert.deepEqual(v.rows[3].scaledOf, { n: 10, u: 'm' }); // 1 km at 1:100
  assert.deepEqual(code(shScale, { mode: 'real', scale: 0, scaled: 1, scaledUnit: 'cm' }), ['below_min', 'scale']);
  assert.deepEqual(code(shScale, { mode: 'real', scale: 1, scaled: 1, scaledUnit: 'pc' }), ['invalid_option', 'scaledUnit']);
  assert.deepEqual(code(shScale, { mode: 'scale', scaled: 1, scaledUnit: 'mm', real: 1e9, realUnit: 'mi' }), ['above_max', 'real']);
  assert.deepEqual(code(shScale, { mode: 'zoom', scale: 1, scaled: 1 }), ['invalid_option', 'mode']);
});

// ---- tools: answers reproduce the engine ----------------------------------------------------------------------

test('tools: defaults and the worked numbers in each answer', () => {
  assert.equal(TOOLS().length, 14);
  assert.deepEqual(runEx('area-calculator').values.area, { n: 40, u: 'cm²' });
  assert.deepEqual(runEx('area-calculator', 'hexagon').values.area, { n: 64.951905, u: 'cm²' });
  assert.deepEqual(runEx('perimeter-calculator').values.perimeter, { n: 26, u: 'cm' });
  assert.deepEqual(runEx('perimeter-calculator', 'ellipse').values.perimeter, { n: 48.442241, u: 'cm' });
  assert.deepEqual(runEx('rectangle-calculator', 'area-perimeter').values.goldenShort, { n: 4.944272, u: 'cm' });
  assert.deepEqual(runEx('regular-polygon-calculator').values.apothem, { n: 4.330127, u: 'cm' });
  assert.deepEqual(runEx('cuboid-calculator').values.usGal, { n: 1.585032, u: 'US gal' });
  assert.deepEqual(runEx('cube-calculator', 'litre').values.edge, { n: 10, u: 'cm' });
  assert.deepEqual(runEx('triangular-prism-calculator').values.surface, { n: 132, u: 'cm²' });
  assert.deepEqual(runEx('hemisphere-calculator', 'bowl').values.radius, { n: 7.815926, u: 'cm' });
  assert.deepEqual(runEx('rhombus-calculator').values.acute, { n: 73.7398, u: '°' });
  assert.equal(runEx('distance-between-points-calculator').values.standard, '4x - 3y = -2');
  assert.equal(runEx('line-intersection-calculator').values.point, '(1, 3)');
  assert.equal(runEx('coordinate-converter').values.latDms, '48°51\'23.76"N');
  assert.equal(runEx('coordinate-converter', 'dms').values.latDd, '40.689167');
  assert.deepEqual(runEx('bearing-calculator').values.miles, { n: 3461.18, u: 'mi' });
  assert.equal(runEx('scale-calculator').values.headline, '1,000 m');
  assert.equal(runEx('scale-calculator', 'model').values.headline, '20 cm');
  assert.equal(runEx('scale-calculator', 'find-scale').values.headline, '1:480');
  // An equation the parser cannot read is an input error, not a crash.
  const r = runTool(tool('line-intersection-calculator'), { line1: 'y = 2x', line2: 'nonsense' });
  assert.deepEqual([r.ok, r.errorCode, r.field], [false, 'invalid_equation', 'line2']);
});
