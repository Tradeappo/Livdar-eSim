// Family home_outdoor: engine values checked by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hoAsphalt, hoPoolVolume, hoDeck, hoPaver, hoFence, hoSod } from '../lib/tools-engine/families/home_outdoor/engines.js';
import { TOOLS } from '../lib/tools-engine/families/home_outdoor/tools.js';
import { runTool } from '../lib/tools-engine/run.js';

const code = (c, field) => (e) => e.code === c && e.field === field;
const tools = TOOLS(() => ({ name: 'currency', type: 'select', label: 'Currency', default: 'USD', options: [{ value: 'USD', label: 'USD' }] }));
const defaults = (t) => Object.fromEntries(t.inputs.map((x) => [x.name, x.default]));
const bySlug = (slug) => tools.find((x) => x.slug === slug);

test('asphalt: 40 x 12 ft driveway, 3 in, 145 lb/ft³, 5% extra', () => {
  // 480 ft² x 0.25 ft = 120 ft³ x 1.05 = 126 ft³ = 4.667 yd³ = 3.568 m³; x 145 = 18,270 lb = 9.135 US tons = 8.287 t
  const v = hoAsphalt({ unit: 'us', areaMode: 'dims', length: 40, width: 12, thickness: 3, density: 145, wastePct: 5 }).values;
  assert.deepEqual(v.weight, { n: 9.14, u: 'US tons' });
  assert.deepEqual([v.usTons, v.tonnes, v.lb], [null, 8.29, 18270], 'US tons are the headline: not repeated');
  assert.deepEqual(v.volume, { n: 4.67, u: 'yd³' });
  assert.deepEqual([v.ft3, v.m3, v.yd3], [126, 3.57, null]);
  assert.deepEqual(v.area, { n: 480, u: 'ft²' });
  assert.equal(v.density, 2.323, '145 lb/ft³ = 2,322.7 kg/m³');
  assert.equal(v.cost, null, 'no price, no cost');
  // 2 in: 80 ft³ x 1.05 = 84 ft³ x 145 = 12,180 lb = 6.09 US tons
  assert.deepEqual(v.thicknesses.map((x) => [x.thickness.n, x.usTons]), [[2, 6.09], [3, 9.14], [4, 12.18], [6, 18.27]]);
});

test('asphalt: metric with price per tonne, US overlay priced per ft²', () => {
  // 48 m² x 0.075 m x 1.05 = 3.78 m³ x 2.32 = 8.7696 t x 90 = 789.26
  const v = hoAsphalt({ unit: 'metric', areaMode: 'dims', length: 12, width: 4, thickness: 7.5, density: 2.32, wastePct: 5, price: 90, priceBasis: 'tonne' }).values;
  assert.deepEqual(v.weight, { n: 8.77, u: 't' });
  assert.deepEqual([v.tonnes, v.usTons, v.m3, v.yd3, v.cost], [null, 9.67, null, 4.94, 789.26]);
  assert.deepEqual(v.volume, { n: 3.78, u: 'm³' });
  // price per area uses the paved area, not the extra: 1,000 ft² x 3.5
  const o = hoAsphalt({ unit: 'us', areaMode: 'area', area: 1000, thickness: 2, density: 145, wastePct: 5, price: 3.5, priceBasis: 'ft2' });
  assert.equal(o.values.cost, 3500);
  assert.equal(o.assumptions.length, 3, 'the area price is explained');
  // 1 m² x 0.10 m at 2.32 t/m³ = 0.232 t = 0.25574 US tons x 100
  assert.equal(hoAsphalt({ unit: 'metric', areaMode: 'area', area: 1, thickness: 10, density: 2.32, wastePct: 0, price: 100, priceBasis: 'ton' }).values.cost, 25.57);
  assert.equal(hoAsphalt({ unit: 'us', areaMode: 'area', area: 100, thickness: 3, wastePct: 0 }).values.lb, 3625, 'typical density by default: 25 ft³ x 145');
});

test('asphalt: bad input names the field', () => {
  assert.throws(() => hoAsphalt({ unit: 'us', areaMode: 'dims', length: 40, width: 12 }), code('required', 'thickness'));
  assert.throws(() => hoAsphalt({ unit: 'us', areaMode: 'dims', length: 40, width: 12, thickness: 31 }), code('above_max', 'thickness'));
  assert.throws(() => hoAsphalt({ unit: 'us', areaMode: 'dims', length: 40, width: 12, thickness: 3, density: 0 }), code('below_min', 'density'));
  assert.throws(() => hoAsphalt({ unit: 'metric', areaMode: 'dims', length: 12, width: 4, thickness: 7.5, density: 145 }), code('above_max', 'density'), 'lb/ft³ typed with metric units');
  assert.throws(() => hoAsphalt({ unit: 'us', areaMode: 'dims', length: 40, width: 12, thickness: 3, density: 201 }), code('above_max', 'density'));
  assert.equal(hoAsphalt({ unit: 'metric', areaMode: 'area', area: 1, thickness: 10, density: 5, wastePct: 0 }).values.weight.n, 0.5, 'metric bound 5 t/m³ accepted');
  assert.throws(() => hoAsphalt({ unit: 'us', areaMode: 'dims', length: 40, width: 12, thickness: 3, priceBasis: 'yd3' }), code('invalid_option', 'priceBasis'));
  assert.throws(() => hoAsphalt({ unit: 'mm', areaMode: 'dims', length: 40, width: 12, thickness: 3 }), code('invalid_option', 'unit'));
  assert.throws(() => hoAsphalt({ unit: 'us', areaMode: 'area', thickness: 3 }), code('required', 'area'));
  assert.throws(() => hoAsphalt({ unit: 'us', areaMode: 'dims', length: 40, width: 12, thickness: 3, wastePct: 60 }), code('above_max', 'wastePct'));
});

test('pool: 32 x 16 ft rectangle, 3.5 to 8 ft', () => {
  // average 5.75 ft; 512 ft² x 5.75 = 2,944 ft³ = 83,364.8 L = 22,022.6 US gal = 18,337.6 imperial gal
  const v = hoPoolVolume({ unit: 'us', shape: 'rect', length: 32, width: 16, shallow: 3.5, deep: 8 }).values;
  assert.deepEqual(v.volume, { n: 22023, u: 'US gal' });
  assert.deepEqual([v.usGal, v.litres, v.m3, v.impGal, v.ft3], [null, 83365, 83.36, 18338, 2944]);
  assert.deepEqual(v.surface, { n: 512, u: 'ft²' });
  assert.deepEqual(v.avgDepth, { n: 5.75, u: 'ft' });
  // 6 in layer: 512 x 0.5 = 256 ft³ = 1,915.0 US gal
  assert.deepEqual(v.layers.map((x) => [x.layer.n, x.usGal]), [[1, 319], [3, 958], [6, 1915], [12, 3830]]);
});

test('pool: round, oval, kidney and metric', () => {
  // round 24 ft: π/4 x 576 x 4 = 1,809.56 ft³ = 13,536.4 US gal; the length is ignored
  const r = hoPoolVolume({ unit: 'us', shape: 'round', width: 24, shallow: 4, deep: 4 });
  assert.deepEqual(r.values.volume, { n: 13536, u: 'US gal' });
  assert.deepEqual(r.values.surface, { n: 452.4, u: 'ft²' });
  // oval 30 x 15 ft, 5 ft: π/4 x 450 x 5 = 1,767.15 ft³ = 13,219.2 US gal
  const o = hoPoolVolume({ unit: 'us', shape: 'oval', length: 30, width: 15, shallow: 4, deep: 6 });
  assert.equal(o.values.ft3, 1767.1);
  assert.equal(o.assumptions.length, 3);
  // kidney 9 x 4.5 m: 0.75 x 40.5 = 30.375 m² x 1.5 m = 45.5625 m³
  const k = hoPoolVolume({ unit: 'metric', shape: 'kidney', length: 9, width: 4.5, shallow: 1.1, deep: 1.9 }).values;
  assert.deepEqual(k.volume, { n: 45563, u: 'L' });
  assert.deepEqual([k.litres, k.m3, k.usGal, k.impGal], [null, 45.56, 12036, 10022]);
  // metric 8 x 4 m, 1.2 to 1.8: 48 m³ exactly; 10 cm layer = 3.2 m³
  const m = hoPoolVolume({ unit: 'metric', shape: 'rect', length: 8, width: 4, shallow: 1.2, deep: 1.8 }).values;
  assert.deepEqual(m.volume, { n: 48000, u: 'L' });
  assert.deepEqual(m.layers.map((x) => [x.layer.n, x.litres]), [[1, 320], [5, 1600], [10, 3200], [20, 6400]]);
});

test('pool: bad input names the field', () => {
  assert.throws(() => hoPoolVolume({ unit: 'us', shape: 'rect', width: 16, shallow: 3, deep: 8 }), code('required', 'length'));
  assert.throws(() => hoPoolVolume({ unit: 'us', shape: 'hexagon', length: 32, width: 16, shallow: 3, deep: 8 }), code('invalid_option', 'shape'));
  assert.throws(() => hoPoolVolume({ unit: 'us', shape: 'rect', length: 32, width: 16, shallow: 0, deep: 8 }), code('below_min', 'shallow'));
  assert.throws(() => hoPoolVolume({ unit: 'us', shape: 'rect', length: 32, width: 16, shallow: 3, deep: 16 }), code('above_max', 'deep'));
  assert.throws(() => hoPoolVolume({ unit: 'us', shape: 'round', width: 201, shallow: 3, deep: 3 }), code('above_max', 'width'));
});

test('deck: 16 x 12 ft, 5.5 in boards, 1/8 in gap, 16 ft boards, 16 in joists', () => {
  // rows = (144 + 0.125) / 5.625 = 25.6 -> 26; 1 board a row; 26 x 1.1 = 28.6 -> 29 boards = 464 ft
  // joists = 192 / 16 + 1 = 13 of 12 ft; screws = 26 x 13 x 2 = 676
  const v = hoDeck({ unit: 'us', length: 16, width: 12, boardWidth: 5.5, gap: 0.125, boardLength: '16ft', joistSpacing: 16, wastePct: 10 }).values;
  assert.equal(v.boards, 29);
  assert.deepEqual([v.rows, v.perRow, v.joists, v.screws], [26, 1, 13, 676]);
  assert.deepEqual(v.linear, { n: 464, u: 'ft' });
  assert.deepEqual(v.net, { n: 416, u: 'ft' });
  assert.deepEqual(v.joistLength, { n: 12, u: 'ft' });
  assert.deepEqual(v.joistTotal, { n: 156, u: 'ft' });
  assert.deepEqual(v.area, { n: 192, u: 'ft²' });
  assert.equal(v.cost, null);
  // 10 ft boards: 2 a row, 52 x 1.1 = 57.2 -> 58, offcut 1 minus 16/20 = 20%
  assert.deepEqual(v.lengths.map((x) => [x.board, x.perRow, x.boards, x.offcut]), [['8ft', 2, 58, 0], ['10ft', 2, 58, 20], ['12ft', 2, 58, 33.3], ['16ft', 1, 29, 0]]);
});

test('deck: metric with a price per board, US with a price per foot', () => {
  // rows = (360 + 0.5) / 14.5 = 24.9 -> 25; 25 x 1.1 = 27.5 -> 28 boards x 12 = 336; joists 480 / 40 + 1 = 13
  const m = hoDeck({ unit: 'metric', length: 4.8, width: 3.6, boardWidth: 14, gap: 0.5, boardLength: '4.8m', joistSpacing: 40, wastePct: 10, price: 12, priceBasis: 'board' }).values;
  assert.deepEqual([m.boards, m.rows, m.joists, m.screws, m.cost], [28, 25, 13, 650, 336]);
  assert.deepEqual(m.linear, { n: 134.4, u: 'm' });
  assert.deepEqual(m.lengths.map((x) => x.board), ['2.4m', '3.0m', '3.6m', '4.8m']);
  // rows = (168 + 0.25) / 5.75 = 29.3 -> 30; 2 boards of 12 ft a row; 60 x 1.1 = 66 boards = 792 ft x 2.5 = 1,980
  const u = hoDeck({ unit: 'us', length: 20, width: 14, boardWidth: 5.5, gap: 0.25, boardLength: '12ft', joistSpacing: 16, wastePct: 10, price: 2.5, priceBasis: 'ft' }).values;
  assert.deepEqual([u.boards, u.rows, u.perRow, u.joists, u.screws, u.cost], [66, 30, 2, 16, 960, 1980]);
  // a 3.0 m board on a US deck: mixed units allowed; 16 ft = 4.877 m -> 2 boards a row
  assert.equal(hoDeck({ unit: 'us', length: 16, width: 12, boardWidth: 5.5, gap: 0.125, boardLength: '3.0m', joistSpacing: 16, wastePct: 0 }).values.boards, 52);
});

test('deck: bad input names the field', () => {
  assert.throws(() => hoDeck({ unit: 'us', length: 16, width: 12, boardWidth: 5.5, boardLength: '14ft', joistSpacing: 16 }), code('invalid_option', 'boardLength'));
  assert.throws(() => hoDeck({ unit: 'us', length: 16, width: 12, boardWidth: 0.5, joistSpacing: 16 }), code('below_min', 'boardWidth'));
  assert.throws(() => hoDeck({ unit: 'us', length: 16, width: 12, boardWidth: 5.5, gap: 3, joistSpacing: 16 }), code('above_max', 'gap'));
  assert.throws(() => hoDeck({ unit: 'us', length: 16, width: 12, boardWidth: 5.5, joistSpacing: 4 }), code('below_min', 'joistSpacing'));
  assert.throws(() => hoDeck({ unit: 'us', width: 12, boardWidth: 5.5, joistSpacing: 16 }), code('required', 'length'));
  assert.throws(() => hoDeck({ unit: 'us', length: 16, width: 12, boardWidth: 5.5, joistSpacing: 16, priceBasis: 'yd' }), code('invalid_option', 'priceBasis'));
});

test('paver: 12 x 10 ft patio, 4 x 8 in pavers, 4 in base, 1 in sand', () => {
  // 132 ft² x 144 / (8.125 x 4.125) = 567.1 -> 568; base 40 ft³ x 1.1 = 44 ft³ = 1.63 yd³ = 1.2459 m³ x 1.6 = 1.9935 t = 2.2 US tons
  const v = hoPaver({ unit: 'us', areaMode: 'dims', length: 12, width: 10, paverLength: 8, paverWidth: 4, joint: 0.125, wastePct: 10, baseDepth: 4, sandDepth: 1 }).values;
  assert.equal(v.pavers, 568);
  assert.equal(v.perArea, 4.3);
  assert.deepEqual(v.base, { n: 1.63, u: 'yd³' });
  assert.deepEqual(v.baseWeight, { n: 2.2, u: 'US tons' });
  // sand 10 ft³ x 1.1 = 11 ft³ = 0.4074 yd³ = 0.31149 m³ x 1.55 = 0.4828 t = 0.53 US tons
  assert.deepEqual(v.sand, { n: 0.41, u: 'yd³' });
  assert.deepEqual(v.sandWeight, { n: 0.53, u: 'US tons' });
  assert.equal(v.cost, null);
  assert.deepEqual(v.sizes.map((x) => [x.size, x.pavers]), [['4 x 8 in', 568], ['6 x 6 in', 507], ['6 x 9 in', 341], ['12 x 12 in', 130], ['16 x 16 in', 74], ['24 x 24 in', 33]]);
});

test('paver: metric price per m², no base, price per paver', () => {
  // 13.2 m² / (0.203 x 0.103) = 631.3 -> 632; 13.2 x 25 = 330; base 12 x 0.10 x 1.1 = 1.32 m³ x 1.6 = 2.112 t
  const m = hoPaver({ unit: 'metric', areaMode: 'dims', length: 4, width: 3, paverLength: 20, paverWidth: 10, joint: 0.3, wastePct: 10, baseDepth: 10, sandDepth: 3, price: 25, priceBasis: 'm2' }).values;
  assert.deepEqual([m.pavers, m.cost, m.perArea], [632, 330, 47.83]);
  assert.deepEqual(m.base, { n: 1.32, u: 'm³' });
  assert.deepEqual(m.baseWeight, { n: 2.11, u: 't' });
  assert.deepEqual(m.sand, { n: 0.4, u: 'm³' });
  // 210 ft² x 144 / (12.25 x 12.25) = 201.5 -> 202 x 3.2 = 646.4; no base: hidden
  const s = hoPaver({ unit: 'us', areaMode: 'area', area: 200, paverLength: 12, paverWidth: 12, joint: 0.25, wastePct: 5, baseDepth: 0, sandDepth: 1, price: 3.2, priceBasis: 'paver' }).values;
  assert.deepEqual([s.pavers, s.cost, s.base, s.baseWeight], [202, 646.4, null, null]);
  // no joint, 1 ft² slabs on 100 ft²: exactly 100
  assert.equal(hoPaver({ unit: 'us', areaMode: 'area', area: 100, paverLength: 12, paverWidth: 12, joint: 0, wastePct: 0 }).values.pavers, 100);
});

test('paver: bad input names the field', () => {
  assert.throws(() => hoPaver({ unit: 'us', areaMode: 'area', area: 100, paverWidth: 4 }), code('required', 'paverLength'));
  assert.throws(() => hoPaver({ unit: 'us', areaMode: 'area', area: 100, paverLength: 8, paverWidth: 49 }), code('above_max', 'paverWidth'));
  assert.throws(() => hoPaver({ unit: 'metric', areaMode: 'area', area: 10, paverLength: 121, paverWidth: 60 }), code('above_max', 'paverLength'));
  // large metric slabs: 80 x 80 cm, no joint, 6.4 m² = 10 slabs; 60 x 90 cm on 5.4 m² = 10 slabs
  assert.equal(hoPaver({ unit: 'metric', areaMode: 'area', area: 6.4, paverLength: 80, paverWidth: 80, joint: 0, wastePct: 0 }).values.pavers, 10);
  assert.equal(hoPaver({ unit: 'metric', areaMode: 'area', area: 5.4, paverLength: 90, paverWidth: 60, joint: 0, wastePct: 0 }).values.pavers, 10);
  assert.throws(() => hoPaver({ unit: 'us', areaMode: 'area', area: 100, paverLength: 8, paverWidth: 4, joint: -1 }), code('below_min', 'joint'));
  assert.throws(() => hoPaver({ unit: 'us', areaMode: 'area', area: 100, paverLength: 8, paverWidth: 4, baseDepth: 25 }), code('above_max', 'baseDepth'));
  assert.throws(() => hoPaver({ unit: 'us', areaMode: 'area', area: 100, paverLength: 8, paverWidth: 4, sandDepth: 7 }), code('above_max', 'sandDepth'));
  assert.throws(() => hoPaver({ unit: 'us', areaMode: 'area', area: 100, paverLength: 8, paverWidth: 4, priceBasis: 'pallet' }), code('invalid_option', 'priceBasis'));
});

test('fence: 100 ft picket fence, one 4 ft gate, 8 ft spacing', () => {
  // 96 ft / 8 = 12 sections; 13 + 1 = 14 posts; 24 rails; (1,152 + 2.5) / 6 = 192.4 -> 193 x 1.05 = 202.65 -> 203
  // hole π/4 x (10/12)² x 2.5 = 1.3635 ft³ x 14 = 19.09 ft³; / 0.6 = 31.8 -> 32; 0.54055 m³ / 0.012 = 45.05 -> 46
  const v = hoFence({ unit: 'us', fenceLength: 100, style: 'pickets', postSpacing: 8, gates: 1, gateWidth: 4, railsPerSection: 2, picketWidth: 3.5, picketGap: 2.5, holeDiameter: 10, holeDepth: 30, wastePct: 5 }).values;
  assert.deepEqual([v.posts, v.sections, v.rails, v.pickets, v.panels], [14, 12, 24, 203, null]);
  assert.deepEqual(v.run, { n: 96, u: 'ft' });
  assert.deepEqual(v.railLength, { n: 192, u: 'ft' });
  assert.deepEqual(v.concrete, { n: 19.09, u: 'ft³' });
  assert.deepEqual([v.perPost80, v.perPost25, v.bags80, v.bags25], [2.27, null, 32, 46], 'US: bags per post in 80 lb bags');
  assert.deepEqual(v.spacings.map((x) => [x.spacing.n, x.sections, x.posts, x.bags80]), [[6, 16, 18, 41], [8, 12, 14, 32], [10, 10, 12, 28]]);
});

test('fence: panels, metric and no gates', () => {
  // 150 minus 8 = 142 ft / 8 = 17.75 -> 18 panels; 19 + 2 = 21 posts; π/4 x 1 x 3 = 2.356 ft³ x 21 = 49.48 -> 83 bags
  const p = hoFence({ unit: 'us', fenceLength: 150, style: 'panels', panelWidth: 8, gates: 2, gateWidth: 4, holeDiameter: 12, holeDepth: 36 }).values;
  assert.deepEqual([p.posts, p.panels, p.rails, p.railLength, p.pickets, p.bags80], [21, 18, null, null, null, 83]);
  // 30 minus 1.2 = 28.8 m / 1.8 = 16 panels exactly; 18 posts; π/4 x 0.0625 x 0.75 = 0.036816 m³ x 18 = 0.6627 -> 56 bags of 25 kg
  const m = hoFence({ unit: 'metric', fenceLength: 30, style: 'panels', panelWidth: 1.8, gates: 1, gateWidth: 1.2, holeDiameter: 25, holeDepth: 75 }).values;
  assert.deepEqual([m.posts, m.panels, m.bags25, m.bags80], [18, 16, 56, 40]);
  assert.deepEqual([m.perPost80, m.perPost25], [null, 3.07], 'metric: 0.036816 / 0.012 = 3.07 bags of 25 kg per post');
  assert.deepEqual(m.concrete, { n: 0.663, u: 'm³' });
  assert.deepEqual(m.run, { n: 28.8, u: 'm' });
  // no gate: 64 ft / 8 = 8 sections, 9 posts; the gate width is ignored
  const n = hoFence({ unit: 'us', fenceLength: 64, style: 'panels', panelWidth: 8, gates: 0, gateWidth: 0, holeDiameter: 10, holeDepth: 30 }).values;
  assert.deepEqual([n.posts, n.panels], [9, 8]);
});

test('fence: bad input names the field', () => {
  const ok = { unit: 'us', fenceLength: 100, style: 'pickets', postSpacing: 8, gates: 1, gateWidth: 4, railsPerSection: 2, picketWidth: 3.5, picketGap: 2.5, holeDiameter: 10, holeDepth: 30 };
  assert.throws(() => hoFence({ ...ok, gates: 25 }), code('above_max', 'gates'));
  assert.throws(() => hoFence({ ...ok, gates: 1.5 }), code('required', 'gates'));
  assert.throws(() => hoFence({ ...ok, gates: 5, gateWidth: 20 }), code('above_max', 'gateWidth'), 'gates longer than the fence');
  assert.throws(() => hoFence({ ...ok, gateWidth: 0 }), code('below_min', 'gateWidth'));
  assert.throws(() => hoFence({ ...ok, railsPerSection: 0 }), code('below_min', 'railsPerSection'));
  assert.throws(() => hoFence({ ...ok, style: 'wire' }), code('invalid_option', 'style'));
  assert.throws(() => hoFence({ ...ok, holeDiameter: 3 }), code('below_min', 'holeDiameter'));
  assert.throws(() => hoFence({ ...ok, postSpacing: 11 }), code('above_max', 'postSpacing'));
  assert.throws(() => hoFence({ ...ok, style: 'panels' }), code('required', 'panelWidth'));
});

test('sod: 30 x 20 ft lawn, US rolls', () => {
  // 600 ft² x 1.05 = 630 ft² / 10 = 63 rolls; / 450 = 1.4 pallets
  const v = hoSod({ unit: 'us', areaMode: 'dims', length: 30, width: 20, roll: 'us10', wastePct: 5 }).values;
  assert.deepEqual([v.rolls, v.pallets, v.fullPallets, v.cost], [63, 1.4, 2, null]);
  assert.deepEqual(v.order, { n: 630, u: 'ft²' });
  assert.deepEqual(v.area, { n: 600, u: 'ft²' });
  assert.deepEqual(v.rollSize, { n: 10, u: 'ft²' });
  assert.deepEqual(v.palletSize, { n: 450, u: 'ft²' });
  assert.deepEqual(v.waste.map((x) => [x.pct, x.rolls, x.pallets]), [[0, 60, 1.33], [5, 63, 1.4], [10, 66, 1.47], [15, 69, 1.53]]);
});

test('sod: metric rolls, own sizes and the price bases', () => {
  // 50 m² x 1.05 = 52.5 -> 53 rolls x 4 = 212
  const m = hoSod({ unit: 'metric', areaMode: 'area', area: 50, roll: 'eu1', wastePct: 5, price: 4, priceBasis: 'roll' }).values;
  assert.deepEqual([m.rolls, m.pallets, m.fullPallets, m.cost], [53, 1.05, 2, 212]);
  // 1,575 ft² / 16 = 98.4 -> 99 rolls; / 500 = 3.15 pallets; x 0.45 = 708.75
  const c = hoSod({ unit: 'us', areaMode: 'area', area: 1500, roll: 'custom', rollArea: 16, palletArea: 500, wastePct: 5, price: 0.45, priceBasis: 'ft2' });
  assert.deepEqual([c.values.rolls, c.values.pallets, c.values.cost], [99, 3.15, 708.75]);
  assert.equal(c.assumptions.length, 2, 'own sizes: no typical size note');
  // per pallet charges whole pallets: 4 x 300
  assert.equal(hoSod({ unit: 'us', areaMode: 'area', area: 1500, roll: 'custom', rollArea: 16, palletArea: 500, wastePct: 5, price: 300, priceBasis: 'pallet' }).values.cost, 1200);
  // a US roll in metric units: 10 ft² = 0.929 m²; 10 m² / 0.92903 = 10.76 -> 11 rolls
  const x = hoSod({ unit: 'metric', areaMode: 'area', area: 10, roll: 'us10', wastePct: 0, price: 2, priceBasis: 'm2' }).values;
  assert.deepEqual([x.rolls, x.cost], [11, 20]);
  assert.deepEqual(x.rollSize, { n: 0.93, u: 'm²' });
});

test('sod: bad input names the field', () => {
  assert.throws(() => hoSod({ unit: 'us', areaMode: 'area', area: 100, roll: 'big' }), code('invalid_option', 'roll'));
  assert.throws(() => hoSod({ unit: 'us', areaMode: 'area', area: 100, roll: 'custom', palletArea: 450 }), code('required', 'rollArea'));
  assert.throws(() => hoSod({ unit: 'us', areaMode: 'area', area: 100, roll: 'custom', rollArea: 0.05, palletArea: 450 }), code('below_min', 'rollArea'));
  assert.throws(() => hoSod({ unit: 'us', areaMode: 'area', area: 100, roll: 'custom', rollArea: 10, palletArea: 6000 }), code('above_max', 'palletArea'));
  assert.throws(() => hoSod({ unit: 'us', areaMode: 'area', area: 0 }), code('below_min', 'area'));
  assert.throws(() => hoSod({ unit: 'us', areaMode: 'area', area: 100, priceBasis: 'yd2' }), code('invalid_option', 'priceBasis'));
});

test('tool answers match the engine on the first example', () => {
  assert.deepEqual(tools.map((t) => t.id), ['HO001', 'HO002', 'HO003', 'HO004', 'HO005', 'HO006', 'HO007', 'HO008']);
  const run = (slug) => {
    const t = bySlug(slug);
    return runTool(t, { ...defaults(t), ...t.examples[0].input }).values;
  };
  assert.deepEqual(run('asphalt-calculator').weight, { n: 9.14, u: 'US tons' });
  assert.equal(run('pool-volume-calculator').litres, 83365);
  assert.equal(run('deck-calculator').screws, 676);
  assert.equal(run('paver-calculator').pavers, 568);
  assert.equal(run('fence-calculator').bags80, 32);
  assert.equal(run('sod-calculator').rolls, 63);
});

test('unit presets: metric defaults are realistic and compute', () => {
  const metric = (slug) => {
    const t = bySlug(slug);
    return runTool(t, { ...defaults(t), ...t.inputs.find((x) => x.name === 'unit').presets.metric, unit: 'metric' }).values;
  };
  // 48 m² x 0.075 m x 1.05 = 3.78 m³ x 2.32 = 8.77 t
  assert.deepEqual(metric('asphalt-calculator').weight, { n: 8.77, u: 't' });
  // 8 x 4 m x 1.5 m = 48 m³
  assert.deepEqual(metric('pool-volume-calculator').volume, { n: 48000, u: 'L' });
  // 4.8 x 3.6 m deck: 25 rows of one 4.8 m board, 28 with 10% extra
  assert.equal(metric('deck-calculator').boards, 28);
  // 13.2 m² of 20 x 10 cm pavers with 3 mm joints: 632
  assert.equal(metric('paver-calculator').pavers, 632);
  // 28.8 m / 2.4 = 12 sections, 14 posts
  assert.equal(metric('fence-calculator').posts, 14);
  // 40 m² x 1.05 = 42 rolls of 1 m²
  assert.equal(metric('sod-calculator').rolls, 42);
});

// ---- Land area: square feet to acres, acres to hectares ----------------------------
import { hoLandArea } from '../lib/tools-engine/families/home_outdoor/engines.js';

test('land area: a 10,000 sq ft lot in acres', () => {
  // 10,000 / 43,560 = 0.22956841 ac; x 0.09290304 = 929.0304 m²; / 9 = 1,111.1111 yd²; side 100 ft = 30.48 m.
  const v = hoLandArea({ value: 10000, from: 'ft2', to: 'acre' }).values;
  assert.deepEqual(v.headline, { n: 0.22956841, u: 'ac' });
  assert.deepEqual([v.acre.n, v.ft2.n, v.m2.n, v.ha.n, v.yd2.n, v.km2.n, v.mi2.n], [0.22956841, 10000, 929.0304, 0.09290304, 1111.1111, 0.0009290304, 0.00035870064]);
  assert.deepEqual([v.sideFt, v.sideM], [100, 30.5]);
  // Lot table: a quarter acre is 10,890 ft², a half acre 21,780 ft² and one acre 43,560 ft² = 4,840 yd² = 4,046.8564 m².
  assert.deepEqual(v.lots.map((r) => r.acres), [0.125, 0.25, 0.5, 0.75, 1, 2, 5]);
  assert.deepEqual(v.lots[1], { acres: 0.25, ft2: 10890, yd2: 1210, m2: 1011.7141, ha: 0.10117141 });
  assert.deepEqual(v.lots[2], { acres: 0.5, ft2: 21780, yd2: 2420, m2: 2023.4282, ha: 0.20234282 });
  assert.deepEqual(v.lots[4], { acres: 1, ft2: 43560, yd2: 4840, m2: 4046.8564, ha: 0.40468564 });
});

test('land area: acres to hectares and back, farm sizes', () => {
  // 10 ac x 0.40468564224 = 4.0468564 ha; 10 ac = 1/64 mi² = 0.015625; side sqrt(435,600) = 660 ft.
  const v = hoLandArea({ value: 10, from: 'acre', to: 'ha' }).values;
  assert.deepEqual(v.headline, { n: 4.0468564, u: 'ha' });
  assert.deepEqual([v.ft2.n, v.m2.n, v.km2.n, v.mi2.n, v.sideFt, v.sideM], [435600, 40468.564, 0.040468564, 0.015625, 660, 201.2]);
  // 50 ha / 0.40468564224 = 123.55269 ac.
  assert.deepEqual(hoLandArea({ value: 50, from: 'ha', to: 'acre' }).values.headline, { n: 123.55269, u: 'ac' });
  // A quarter section: 160 ac = 64.749703 ha; a section of 640 ac is exactly 1 mi² = 258.99881 ha.
  assert.deepEqual(hoLandArea({ value: 160, from: 'acre', to: 'ha' }).values.headline, { n: 64.749703, u: 'ha' });
  const sec = hoLandArea({ value: 1, from: 'mi2', to: 'acre' }).values;
  assert.deepEqual([sec.headline, sec.ha.n, sec.ft2.n], [{ n: 640, u: 'ac' }, 258.99881, 27878400]);
  assert.deepEqual(v.farms.map((r) => [r.acres, r.ha]), [[1, 0.40468564], [5, 2.0234282], [10, 4.0468564], [20, 8.0937128], [40, 16.187426], [80, 32.374851], [160, 64.749703], [320, 129.49941], [640, 258.99881]]);
  // 1 ha = 2.4710538 ac; 4,840 yd² = 1 ac; 1 km² = 100 ha; the same unit both sides is the value itself.
  assert.equal(hoLandArea({ value: 1, from: 'ha', to: 'acre' }).values.headline.n, 2.4710538);
  assert.equal(hoLandArea({ value: 4840, from: 'yd2', to: 'acre' }).values.headline.n, 1);
  assert.equal(hoLandArea({ value: 1, from: 'km2', to: 'ha' }).values.headline.n, 100);
  assert.deepEqual(hoLandArea({ value: 7, from: 'm2', to: 'm2' }).values.headline, { n: 7, u: 'm²' });
  const zero = hoLandArea({ value: 0, from: 'acre', to: 'ha' }).values;
  assert.deepEqual([zero.headline.n, zero.sideFt, zero.sideM], [0, 0, 0]);
});

test('land area: bad input names the field', () => {
  assert.throws(() => hoLandArea({ value: 1, from: 'rood', to: 'acre' }), code('invalid_option', 'from'));
  assert.throws(() => hoLandArea({ value: 1, from: 'acre', to: 'morgen' }), code('invalid_option', 'to'));
  assert.throws(() => hoLandArea({ value: -1, from: 'acre', to: 'ha' }), code('below_min', 'value'));
  assert.throws(() => hoLandArea({ value: 1e12 + 1, from: 'm2', to: 'ha' }), code('above_max', 'value'));
  assert.throws(() => hoLandArea({ value: 'ten', from: 'acre', to: 'ha' }), code('required', 'value'));
});

test('land area: the two tools share one engine with their own defaults, and the answers match it', () => {
  const sq = bySlug('square-feet-to-acres');
  const ac = bySlug('acres-to-hectares');
  assert.deepEqual([defaults(sq).from, defaults(sq).to, defaults(sq).value], ['ft2', 'acre', 10000]);
  assert.deepEqual([defaults(ac).from, defaults(ac).to, defaults(ac).value], ['acre', 'ha', 10]);
  const a = runTool(sq, defaults(sq)).values;
  assert.match(sq.answer, /0\.2296 acres, or 929\.03 m²/);
  assert.deepEqual([a.headline.n.toFixed(4), a.m2.n.toFixed(2), a.sideFt], ['0.2296', '929.03', 100]);
  assert.match(sq.answer, /quarter acre is 10,890 sq ft, a half acre 21,780 sq ft and one acre 43,560 sq ft \(4,046\.86 m², 4,840 sq yd\)/);
  const b = runTool(ac, defaults(ac)).values;
  assert.match(ac.answer, /10 acre plot is 4\.05 ha \(40,468\.56 m²\)/);
  assert.deepEqual([b.headline.n.toFixed(2), b.m2.n.toFixed(2), b.farms[6].ha.toFixed(2)], ['4.05', '40468.56', '64.75']);
  const c = runTool(ac, { ...defaults(ac), from: 'ha', to: 'acre' }).values;
  assert.match(ac.answer, /10 ha farm is 24\.71 acres/);
  assert.equal(c.headline.n.toFixed(2), '24.71');
});
