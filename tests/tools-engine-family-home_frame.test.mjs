// Family home_frame: engine values checked by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hfBoardFeet, hfRoofPitch, hfDrywall, hfSiding, dressed } from '../lib/tools-engine/families/home_frame/engines.js';
import { TOOLS } from '../lib/tools-engine/families/home_frame/tools.js';
import { runTool } from '../lib/tools-engine/run.js';

const code = (c, field) => (e) => e.code === c && e.field === field;
const currency = () => ({ name: 'currency', type: 'select', label: 'Currency', default: 'USD', options: [{ value: 'USD', label: 'USD' }] });
const piece = (thickness, width, length, qty, label = 'r1') => ({ label, thickness, width, length, qty });

test('board feet: ten 2 x 4 x 8 and four 2 x 6 x 12, nominal', () => {
  // 2 x 4 x 8 / 12 = 5.333 bf x 10 = 53.33; 2 x 6 x 12 / 12 = 12 bf x 4 = 48; total 101.333 bf
  // x 0.002359737216 m³ = 0.23912 m³; / 12 = 8.444 ft³
  const v = hfBoardFeet({ unit: 'us', sizes: 'nominal', pieces: [piece(2, 4, 8, 10), piece(2, 6, 12, 4, 'r2')] }).values;
  assert.deepEqual(v.bf, { n: 101.33, u: 'board ft' });
  assert.deepEqual([v.m3, v.ft3, v.pieces, v.withWaste, v.cost], [0.2391, 8.44, 14, null, null]);
  assert.deepEqual(v.linear, { n: 128, u: 'ft' });
  // dressed: 1.5 x 3.5 x 8 / 12 = 3.5 x 10 = 35; 1.5 x 5.5 x 12 / 12 = 8.25 x 4 = 33
  assert.equal(v.dressedBf, 68);
  assert.deepEqual(v.rows.map((r) => [r.size, r.bfEach, r.bf, r.dressed]), [['2 x 4 in x 8 ft', 5.33, 53.33, '1.5 x 3.5 in'], ['2 x 6 in x 12 ft', 12, 48, '1.5 x 5.5 in']]);
});

test('board feet: dressed size convention', () => {
  assert.deepEqual([dressed(1, 'thickness', 1), dressed(1.25, 'thickness', 1.25), dressed(2, 'thickness', 2), dressed(4, 'width', 2)], [0.75, 1, 1.5, 3.5]);
  assert.deepEqual([dressed(8, 'width', 2), dressed(12, 'width', 2), dressed(6, 'width', 6), dressed(0.5, 'thickness', 0.5)], [7.25, 11.25, 5.5, 0.5]);
});

test('board feet: hardwood with waste and price, metric with price per m³ and per linear foot', () => {
  // 1 x 6 x 8 / 12 = 4 bf x 6 = 24; 2 x 8 x 6 / 12 = 8 x 2 = 16; 40 bf x 1.2 = 48 x 9 = 432
  const h = hfBoardFeet({ unit: 'us', sizes: 'actual', pieces: [piece(1, 6, 8, 6), piece(2, 8, 6, 2, 'r2')], wastePct: 20, price: 9, priceBasis: 'bf' }).values;
  assert.deepEqual([h.bf, h.withWaste, h.cost, h.dressedBf], [{ n: 40, u: 'board ft' }, { n: 48, u: 'board ft' }, 432, null]);
  // 0.047 x 0.15 x 3 x 12 = 0.2538 m³ x 450 = 114.21; / 0.002359737216 = 107.55 bf
  const m = hfBoardFeet({ unit: 'metric', sizes: 'actual', pieces: [piece(47, 150, 3, 12)], price: 450, priceBasis: 'm3' });
  assert.deepEqual([m.values.bf.n, m.values.m3, m.values.cost, m.values.dressedBf], [107.55, 0.2538, 114.21, null]);
  assert.deepEqual(m.values.linear, { n: 36, u: 'm' });
  assert.equal(m.values.rows[0].size, '47 x 150 mm x 3 m');
  assert.equal(m.assumptions.length, 2, 'metric sizes are explained');
  // 36 m = 118.11 ft x 2 = 236.22
  assert.equal(hfBoardFeet({ unit: 'metric', sizes: 'nominal', pieces: [piece(47, 150, 3, 12)], price: 2, priceBasis: 'lf' }).values.cost, 236.22);
  // per linear metre: 36 m x 1.1 = 39.6 m x 3 = 118.8; in US units 128 ft = 39.0144 m x 2 = 78.03
  assert.equal(hfBoardFeet({ unit: 'metric', sizes: 'actual', pieces: [piece(47, 150, 3, 12)], wastePct: 10, price: 3, priceBasis: 'lm' }).values.cost, 118.8);
  assert.equal(hfBoardFeet({ unit: 'us', pieces: [piece(2, 4, 8, 10), piece(2, 6, 12, 4, 'r2')], price: 2, priceBasis: 'lm' }).values.cost, 78.03);
});

test('board feet: bad input names the field', () => {
  assert.throws(() => hfBoardFeet({ unit: 'us', pieces: [] }), code('required', 'pieces'));
  assert.throws(() => hfBoardFeet({ unit: 'us', pieces: [piece(0, 4, 8, 1)] }), code('below_min', 'pieces.0.thickness'));
  assert.throws(() => hfBoardFeet({ unit: 'us', pieces: [piece(2, 4, 8, 1), piece(2, 4, 101, 1)] }), code('above_max', 'pieces.1.length'));
  assert.throws(() => hfBoardFeet({ unit: 'us', pieces: [piece(2, 4, 8, 1.5)] }), code('required', 'pieces.0.qty'));
  assert.throws(() => hfBoardFeet({ unit: 'us', pieces: Array.from({ length: 11 }, () => piece(2, 4, 8, 1)) }), code('above_max', 'pieces'));
  assert.throws(() => hfBoardFeet({ unit: 'us', sizes: 'rough', pieces: [piece(2, 4, 8, 1)] }), code('invalid_option', 'sizes'));
  assert.throws(() => hfBoardFeet({ unit: 'us', pieces: [piece(2, 4, 8, 1)], priceBasis: 'kg' }), code('invalid_option', 'priceBasis'));
  assert.throws(() => hfBoardFeet({ unit: 'us', pieces: [piece(2, 4, 8, 1)], wastePct: 60 }), code('above_max', 'wastePct'));
});

test('roof pitch: 6 in 12 on a 24 ft gable, 1 ft overhang', () => {
  // factor √1.25 = 1.11803; run 12 ft: 13.416 ft to the wall line; tail 1.118; rafter 13 x 1.11803 = 14.534 ft = 4.43 m
  const v = hfRoofPitch({ unit: 'us', mode: 'riseRun', rise: 6, run: 12, roof: 'gable', span: 24, overhang: 1, ridge: 0 }).values;
  assert.equal(v.pitch, '6/12');
  assert.deepEqual([v.angle, v.slope, v.factor], [26.6, 50, 1.118]);
  assert.deepEqual([v.run, v.rise, v.toWall, v.tail, v.rafter, v.rafterAlt], [{ n: 12, u: 'ft' }, { n: 6, u: 'ft' }, { n: 13.42, u: 'ft' }, { n: 1.12, u: 'ft' }, { n: 14.53, u: 'ft' }, { n: 4.43, u: 'm' }]);
  assert.equal(v.pitches.length, 12);
  assert.deepEqual(v.pitches[0], { pitch: '1/12', angle: 4.8, slope: 8.3, factor: 1.003, rafter: { n: 13.05, u: 'ft' } });
  assert.deepEqual(v.pitches[11], { pitch: '12/12', angle: 45, slope: 100, factor: 1.414, rafter: { n: 18.38, u: 'ft' } });
  // rise and run in any unit: 50 cm over 100 cm is 6/12 too
  assert.equal(hfRoofPitch({ unit: 'metric', mode: 'riseRun', rise: 50, run: 100, span: 7.2, overhang: 0.4 }).values.pitch, '6/12');
});

test('roof pitch: angle with a ridge board, pitch on a shed roof', () => {
  // 12 x tan 35° = 8.4025; run 4 minus 0.0225 = 3.9775 m; factor 1.22077; rafter 4.4775 x 1.22077 = 5.466 m
  const a = hfRoofPitch({ unit: 'metric', mode: 'angle', angle: 35, roof: 'gable', span: 8, overhang: 0.5, ridge: 4.5 }).values;
  assert.deepEqual([a.pitch, a.angle, a.slope, a.factor], ['8.4/12', 35, 70, 1.221]);
  assert.deepEqual([a.run, a.rafter, a.rafterAlt, a.tail], [{ n: 3.98, u: 'm' }, { n: 5.47, u: 'm' }, { n: 17.93, u: 'ft' }, { n: 0.61, u: 'm' }]);
  // shed 3/12, 10 ft across, 1 ft overhang at both walls: factor 1.03078; rafter (10 + 2) x 1.03078 = 12.369 ft; rise 2.5 ft
  const s = hfRoofPitch({ unit: 'us', mode: 'pitch', pitch: 3, roof: 'shed', span: 10, overhang: 1, ridge: 1.5 }).values;
  assert.deepEqual([s.pitch, s.angle, s.factor, s.rafter, s.rise, s.tail], ['3/12', 14, 1.031, { n: 12.37, u: 'ft' }, { n: 2.5, u: 'ft' }, { n: 1.03, u: 'ft' }], 'the ridge board is ignored on a shed roof');
  assert.deepEqual(s.pitches[11].rafter, { n: 16.97, u: 'ft' }, '12 x 1.41421 = 16.97');
  // no overhang: no tail; flat roof
  const f = hfRoofPitch({ unit: 'us', mode: 'pitch', pitch: 0, span: 20, overhang: 0 }).values;
  assert.deepEqual([f.pitch, f.angle, f.factor, f.tail, f.rafter], ['0/12', 0, 1, null, { n: 10, u: 'ft' }]);
});

test('roof pitch: bad input names the field', () => {
  assert.throws(() => hfRoofPitch({ unit: 'us', mode: 'riseRun', rise: 6, run: 0, span: 24 }), code('below_min', 'run'));
  assert.throws(() => hfRoofPitch({ unit: 'us', mode: 'riseRun', rise: 100, run: 12, span: 24 }), code('above_max', 'rise'));
  assert.throws(() => hfRoofPitch({ unit: 'us', mode: 'angle', angle: 76, span: 24 }), code('above_max', 'angle'));
  assert.throws(() => hfRoofPitch({ unit: 'us', mode: 'pitch', pitch: 37, span: 24 }), code('above_max', 'pitch'));
  assert.throws(() => hfRoofPitch({ unit: 'us', mode: 'slope', span: 24 }), code('invalid_option', 'mode'));
  assert.throws(() => hfRoofPitch({ unit: 'us', mode: 'pitch', pitch: 6 }), code('required', 'span'));
  assert.throws(() => hfRoofPitch({ unit: 'us', mode: 'pitch', pitch: 6, span: 0.2, ridge: 3 }), code('above_max', 'ridge'));
  assert.throws(() => hfRoofPitch({ unit: 'us', mode: 'pitch', pitch: 6, span: 24, overhang: 5 }), code('above_max', 'overhang'));
});

test('drywall: 12 x 12 ft room, 8 ft ceiling, one door and two windows', () => {
  // walls 48 x 8 = 384 minus 20 minus 30 = 334; ceiling 144; 478 ft² x 1.1 = 525.8 / 32 = 16.43 -> 17 sheets
  const v = hfDrywall({ unit: 'us', length: 12, width: 12, height: 8, ceiling: true, doors: 1, doorArea: 20, windows: 2, windowArea: 15, sheet: '4x8', wastePct: 10 }).values;
  assert.equal(v.sheets, 17);
  assert.deepEqual([v.area, v.walls, v.ceiling, v.openings], [{ n: 478, u: 'ft²' }, { n: 334, u: 'ft²' }, { n: 144, u: 'ft²' }, { n: 50, u: 'ft²' }]);
  assert.deepEqual(v.areaAlt, { n: 44.41, u: 'm²' });
  // 478 / 32 = 14.94 -> 15; compound 478 x 0.01 = 4.78 gal / 4.5 = 1.06 -> 2 pails; tape 176.86 -> 177 ft; 478 screws
  assert.deepEqual([v.sheetsNoWaste, v.compound, v.buckets, v.tape, v.screws, v.cost], [15, { n: 4.8, u: 'gal' }, 2, { n: 177, u: 'ft' }, 478, null]);
});

test('drywall: metric with price, walls only, sheet sizes', () => {
  // walls 15 x 2.5 = 37.5 minus 1.9 minus 1.4 = 34.2; ceiling 14; 48.2 m² x 1.1 = 53.02 / 2.88 = 18.4 -> 19 sheets x 9 = 171
  const m = hfDrywall({ unit: 'metric', length: 4, width: 3.5, height: 2.5, ceiling: true, doors: 1, doorArea: 1.9, windows: 1, windowArea: 1.4, sheet: '1.2x2.4', wastePct: 10, compoundRate: 0.378, bucket: 17, tapeRate: 1.21, screwRate: 11, price: 9 }).values;
  assert.deepEqual([m.sheets, m.cost, m.sheetsNoWaste], [19, 171, 17]);
  // 48.2 x 0.378 = 18.22 L / 17 = 1.07 -> 2; 48.2 x 1.21 = 58.32 -> 59 m; 48.2 x 11 = 530.2 -> 531
  assert.deepEqual([m.area, m.compound, m.buckets, m.tape, m.screws], [{ n: 48.2, u: 'm²' }, { n: 18.2, u: 'L' }, 2, { n: 59, u: 'm' }, 531]);
  // walls only: 60 x 9 = 540 minus 40 minus 45 = 455 ft² x 1.1 = 500.5 / 48 = 10.43 -> 11 x 18 = 198
  const w = hfDrywall({ unit: 'us', length: 16, width: 14, height: 9, ceiling: false, doors: 2, doorArea: 20, windows: 3, windowArea: 15, sheet: '4x12', wastePct: 10, price: 18 }).values;
  assert.deepEqual([w.sheets, w.ceiling, w.cost], [11, null, 198]);
  // a metric room in a 4 x 8 ft sheet: 2.9729 m² each; 48.2 / 2.9729 = 16.21 -> 17 with no extra
  assert.equal(hfDrywall({ unit: 'metric', length: 4, width: 3.5, height: 2.5, doors: 1, doorArea: 1.9, windows: 1, windowArea: 1.4, sheet: '4x8', wastePct: 0 }).values.sheets, 17);
  // rates at 0 hide the extras
  const z = hfDrywall({ unit: 'us', length: 10, width: 10, height: 8, compoundRate: 0, tapeRate: 0, screwRate: 0 }).values;
  assert.deepEqual([z.compound, z.buckets, z.tape, z.screws, z.openings], [null, null, null, null, null]);
});

test('drywall: bad input names the field', () => {
  assert.throws(() => hfDrywall({ unit: 'us', length: 10, width: 10, height: 8, windows: 30, windowArea: 15 }), code('above_max', 'windows'));
  assert.throws(() => hfDrywall({ unit: 'us', length: 10, width: 10, height: 8, doors: 10, doorArea: 40 }), code('above_max', 'doors'));
  // walls 320 ft²: doors alone fill them, so the doors are named even with windows entered
  assert.throws(() => hfDrywall({ unit: 'us', length: 10, width: 10, height: 8, doors: 2, doorArea: 160, windows: 2, windowArea: 15 }), code('above_max', 'doors'));
  // 310 of doors fit; the window takes the total to 325
  assert.throws(() => hfDrywall({ unit: 'us', length: 10, width: 10, height: 8, doors: 2, doorArea: 155, windows: 1, windowArea: 15 }), code('above_max', 'windows'));
  assert.throws(() => hfDrywall({ unit: 'us', length: 10, width: 10, height: 8, sheet: '4x9' }), code('invalid_option', 'sheet'));
  assert.throws(() => hfDrywall({ unit: 'us', length: 10, width: 10 }), code('required', 'height'));
  assert.throws(() => hfDrywall({ unit: 'us', length: 10, width: 10, height: 21 }), code('above_max', 'height'));
  assert.throws(() => hfDrywall({ unit: 'us', length: 10, width: 10, height: 8, bucket: 0 }), code('below_min', 'bucket'));
  assert.throws(() => hfDrywall({ unit: 'us', length: 10, width: 10, height: 8, doors: 1.5 }), code('required', 'doors'));
});

test('siding: a 40 x 30 ft house with two gables', () => {
  // walls 2 x 360 + 2 x 270 = 1,260; gables 2 x 30 x 7.5 / 2 = 225; 1,485 minus 150 minus 40 = 1,295 ft²
  // x 1.1 = 1,424.5 ft² = 14.245 squares; / (7/12 ft) = 2,442 ft; / 12 = 203.5 -> 204 boards; / 200 = 7.12 -> 8 boxes
  const v = hfSiding({ unit: 'us', walls: [{ label: 'w1', width: 40, height: 9, qty: 2 }, { label: 'w2', width: 30, height: 9, qty: 2 }], gables: 2, gableBase: 30, gableHeight: 7.5, windows: 10, windowArea: 15, doors: 2, doorArea: 20, exposure: 'in7', boardLength: 12, wastePct: 10 }).values;
  assert.deepEqual(v.order, { n: 14.25, u: 'squares' });
  assert.deepEqual([v.squares, v.ft2, v.m2], [null, 1424.5, 132.34], 'squares are the headline: not repeated');
  assert.deepEqual([v.net, v.gross, v.gableArea, v.openings], [{ n: 1295, u: 'ft²' }, { n: 1485, u: 'ft²' }, { n: 225, u: 'ft²' }, { n: 190, u: 'ft²' }]);
  assert.deepEqual([v.linear, v.pieces, v.boxes, v.cost], [{ n: 2442, u: 'ft' }, 204, 8, null]);
  assert.deepEqual(v.rows.map((r) => [r.label, r.area.n]), [['w1', 720], ['w2', 540], ['gables', 225], ['openings', 190]]);
});

test('siding: metric with price per m², garage priced per box, no gables', () => {
  // walls 64.8 + 48.6 = 113.4; gables 20.25; minus 14 minus 3.8 = 115.85 m² x 1.1 = 127.435 m² x 25 = 3,185.88
  // / 0.18 m = 707.97 m; / 3.6 = 196.7 -> 197; / 18.6 = 6.85 -> 7 boxes; 127.435 / 9.290304 = 13.72 squares
  const m = hfSiding({ unit: 'metric', walls: [{ label: 'w1', width: 12, height: 2.7, qty: 2 }, { label: 'w2', width: 9, height: 2.7, qty: 2 }], gables: 2, gableBase: 9, gableHeight: 2.25, windows: 10, windowArea: 1.4, doors: 2, doorArea: 1.9, exposure: 'mm180', boardLength: 3.6, boxCoverage: 18.6, wastePct: 10, price: 25, priceBasis: 'm2' }).values;
  assert.deepEqual([m.order, m.squares, m.m2, m.ft2], [{ n: 127.44, u: 'm²' }, 13.72, null, 1371.7]);
  assert.deepEqual([m.linear, m.pieces, m.boxes, m.cost], [{ n: 708, u: 'm' }, 197, 7, 3185.88]);
  // garage: 384 + 352 + 121 = 857 minus 24 minus 20 minus 112 = 701 ft² x 1.1 = 771.1 / 200 = 3.86 -> 4 boxes x 120 = 480
  const g = hfSiding({ unit: 'us', walls: [{ label: 'w1', width: 24, height: 8, qty: 2 }, { label: 'w2', width: 22, height: 8, qty: 2 }], gables: 2, gableBase: 22, gableHeight: 5.5, windows: 2, windowArea: 12, doors: 1, doorArea: 20, otherArea: 112, exposure: 'in8', boardLength: 12.5, boxCoverage: 200, wastePct: 10, price: 120, priceBasis: 'box' }).values;
  assert.deepEqual([g.net.n, g.boxes, g.cost, g.pieces], [701, 4, 480, 93], '771.1 ft² / (8/12 ft) = 1,156.7 ft / 12.5 = 92.5 -> 93 panels');
  assert.deepEqual(g.rows[3], { label: 'openings', size: '', qty: 4, area: { n: 156, u: 'ft²' } }, '2 windows, 1 door and the garage door');
  // one wall, no gables or openings, no boxes, price per board
  const o = hfSiding({ unit: 'us', walls: [{ label: 'w1', width: 12, height: 8, qty: 1 }], gables: 0, windows: 0, doors: 0, exposure: 'in6', boardLength: 12, boxCoverage: 0, wastePct: 0, price: 10, priceBasis: 'piece' }).values;
  // 96 ft² / 0.5 ft = 192 ft / 12 = 16 boards x 10 = 160
  assert.deepEqual([o.gableArea, o.openings, o.boxes, o.pieces, o.cost], [null, null, null, 16, 160]);
  assert.equal(o.rows.length, 1);
});

test('siding: bad input names the field', () => {
  const walls = [{ label: 'w1', width: 10, height: 8, qty: 1 }];
  assert.throws(() => hfSiding({ unit: 'us', walls: [] }), code('required', 'walls'));
  assert.throws(() => hfSiding({ unit: 'us', walls: [{ label: 'w1', width: 0, height: 8, qty: 1 }] }), code('below_min', 'walls.0.width'));
  assert.throws(() => hfSiding({ unit: 'us', walls, gables: 0, windows: 6, windowArea: 15, doors: 0 }), code('above_max', 'windows'));
  assert.throws(() => hfSiding({ unit: 'us', walls, gables: 0, otherArea: 80 }), code('above_max', 'otherArea'));
  // 80 ft² of wall: one window (15) fits, four doors (80) take it over, so the doors are named
  assert.throws(() => hfSiding({ unit: 'us', walls, gables: 0, windows: 1, windowArea: 15, doors: 4, doorArea: 20 }), code('above_max', 'doors'));
  assert.throws(() => hfSiding({ unit: 'us', walls, gables: 0, windows: 1, windowArea: 15, doors: 1, doorArea: 20, otherArea: 50 }), code('above_max', 'otherArea'));
  assert.throws(() => hfSiding({ unit: 'us', walls, gables: 1, gableBase: 0, gableHeight: 4 }), code('below_min', 'gableBase'));
  assert.throws(() => hfSiding({ unit: 'us', walls, gables: 1, gableBase: 10, gableHeight: 0 }), code('below_min', 'gableHeight'));
  // no gables: zero gable sizes are fine
  assert.equal(hfSiding({ unit: 'us', walls, gables: 0, gableBase: 0, gableHeight: 0, windows: 0, doors: 0 }).values.gableArea, null);
  assert.throws(() => hfSiding({ unit: 'us', walls, gables: 0, windows: 0, doors: 0, exposure: 'in9' }), code('invalid_option', 'exposure'));
  assert.throws(() => hfSiding({ unit: 'us', walls, gables: 0, windows: 0, doors: 0, boxCoverage: 0, price: 50, priceBasis: 'box' }), code('required', 'boxCoverage'));
  assert.throws(() => hfSiding({ unit: 'us', walls, gables: 0, windows: 0, doors: 0, boardLength: 0 }), code('below_min', 'boardLength'));
});

test('tool answers match the engine on the first example', () => {
  const tools = TOOLS(currency);
  assert.deepEqual(tools.map((t) => t.id), ['HF001', 'HF002', 'HF003', 'HF004']);
  const run = (slug) => {
    const t = tools.find((x) => x.slug === slug);
    const d = Object.fromEntries(t.inputs.map((x) => [x.name, x.default]));
    return runTool(t, { ...d, ...t.examples[0].input }).values;
  };
  const b = run('board-foot-calculator');
  assert.deepEqual([b.bf.n, b.m3, b.dressedBf], [101.33, 0.2391, 68]);
  const r = run('roof-pitch-calculator');
  assert.deepEqual([r.pitch, r.rafter.n, r.rafterAlt.n], ['6/12', 14.53, 4.43]);
  const d = run('drywall-calculator');
  assert.deepEqual([d.sheets, d.compound.n, d.buckets, d.tape.n, d.screws], [17, 4.8, 2, 177, 478]);
  const s = run('siding-calculator');
  assert.deepEqual([s.order.n, s.linear.n, s.pieces, s.boxes], [14.25, 2442, 204, 8]);
});

test('unit presets: metric defaults are realistic and compute', () => {
  const tools = TOOLS(currency);
  const metric = (slug) => {
    const t = tools.find((x) => x.slug === slug);
    const d = Object.fromEntries(t.inputs.map((x) => [x.name, x.default]));
    return runTool(t, { ...d, ...t.inputs.find((x) => x.name === 'unit').presets.metric, unit: 'metric' }).values;
  };
  // 10 x 0.045 x 0.095 x 2.4 = 0.1026 m³; 4 x 0.045 x 0.145 x 3.6 = 0.09396 m³; 0.19656 m³ = 83.3 bf
  const b = metric('board-foot-calculator');
  assert.deepEqual([b.m3, b.bf.n, b.dressedBf], [0.1966, 83.3, null]);
  // 50 / 100 = 6/12; run 3.6 m; (3.6 + 0.4) x 1.118 = 4.47 m
  const r = metric('roof-pitch-calculator');
  assert.deepEqual([r.pitch, r.rafter], ['6/12', { n: 4.47, u: 'm' }]);
  // walls 15 x 2.5 = 37.5 minus 1.9 minus 2.8 = 32.8; ceiling 14; 46.8 x 1.1 / 2.88 = 17.9 -> 18 sheets
  // compound 46.8 x 0.378 = 17.69 L, 2 buckets of 17 L
  const d = metric('drywall-calculator');
  assert.deepEqual([d.sheets, d.area, d.compound, d.buckets], [18, { n: 46.8, u: 'm²' }, { n: 17.7, u: 'L' }, 2]);
  // same house as the metric example, without the price
  const s = metric('siding-calculator');
  assert.deepEqual([s.order, s.pieces, s.cost], [{ n: 127.44, u: 'm²' }, 197, null]);
});
