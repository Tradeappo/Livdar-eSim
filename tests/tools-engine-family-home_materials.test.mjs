// Family home_materials: engine values checked by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hmConcrete, hmGravel, hmMulch, hmRoofing, hmStairs } from '../lib/tools-engine/families/home_materials/engines.js';
import { TOOLS } from '../lib/tools-engine/families/home_materials/tools.js';
import { runTool } from '../lib/tools-engine/run.js';

const code = (c, field) => (e) => e.code === c && e.field === field;

test('concrete: 10 x 10 ft slab, 4 in, 10% extra', () => {
  // 10 x 10 x 1/3 ft = 33.33 ft³ = 1.2346 yd³; with 10%: 36.67 ft³ = 1.358 yd³ = 1.0383 m³
  const v = hmConcrete({ unit: 'us', shape: 'slab', length: 10, width: 10, thickness: 4, quantity: 1, wastePct: 10 }).values;
  assert.deepEqual(v.order, { n: 1.36, u: 'yd³' });
  assert.deepEqual(v.net, { n: 1.23, u: 'yd³' });
  assert.deepEqual([v.yd3, v.m3, v.ft3], [null, 1.04, 36.7], 'yd³ is the headline: not repeated');
  // 36.67 / 0.6 = 61.1; / 0.45 = 81.5; / 0.3 = 122.2; 1.0383 / 0.012 = 86.5
  assert.deepEqual([v.bags80, v.bags60, v.bags40, v.bags25], [62, 82, 123, 87]);
  assert.equal(v.cost, null, 'no price, no cost');
  assert.deepEqual(v.bags.map((b) => b.bag), ['b80', 'b60', 'b40', 'b25']);
  assert.equal(v.bags[3].yieldL, 12);
});

test('concrete: metric slab, exact bag count, price per m³', () => {
  // 4 x 3 x 0.10 = 1.2 m³; with 10% = 1.32 m³ = 110 bags of 0.012 m³ exactly
  const v = hmConcrete({ unit: 'metric', shape: 'slab', length: 4, width: 3, thickness: 10, quantity: 1, wastePct: 10, price: 120, priceBasis: 'm3' }).values;
  assert.deepEqual(v.order, { n: 1.32, u: 'm³' });
  assert.equal(v.bags25, 110, 'no rounding up from floating point noise');
  assert.equal(v.cost, 158.4);
  assert.deepEqual([v.m3, v.yd3], [null, 1.73], 'm³ is the headline: not repeated');
  assert.equal(hmConcrete({ unit: 'metric', shape: 'slab', length: 4, width: 3, thickness: 10, wastePct: 0, price: 100, priceBasis: 'yd3' }).values.cost, 156.95, '1.2 m³ = 1.5695 yd³');
});

test('concrete: round columns, hollow tubes and price per bag', () => {
  // π/4 x (10/12 ft)² x 4 ft = 2.1817 ft³ each; x 6 x 1.1 = 14.4 ft³; / 0.6 = 24 bags
  const v = hmConcrete({ unit: 'us', shape: 'column', diameter: 10, height: 4, quantity: 6, wastePct: 10, price: 6.5, priceBasis: 'b80' }).values;
  assert.equal(v.ft3, 14.4);
  assert.equal(v.bags80, 24);
  assert.equal(v.cost, 156, '24 bags x 6.5');
  // ring 30 cm outside, 20 cm inside, 1 m high: π/4 x (0.09 minus 0.04) = 0.03927 m³
  const r = hmConcrete({ unit: 'metric', shape: 'ring', diameter: 30, inner: 20, height: 1, quantity: 1, wastePct: 0 }).values;
  assert.deepEqual(r.order, { n: 0.04, u: 'm³' });
  assert.equal(r.ft3, 1.4);
  assert.equal(r.bags25, 4, '0.03927 / 0.012 = 3.27');
});

test('concrete: bad input names the field', () => {
  assert.throws(() => hmConcrete({ unit: 'us', shape: 'slab', length: 10, width: 10 }), code('required', 'thickness'));
  assert.throws(() => hmConcrete({ unit: 'us', shape: 'slab', length: 0, width: 10, thickness: 4 }), code('below_min', 'length'));
  assert.throws(() => hmConcrete({ unit: 'us', shape: 'ring', diameter: 10, inner: 10, height: 4 }), code('above_max', 'inner'));
  assert.throws(() => hmConcrete({ unit: 'us', shape: 'cone', diameter: 10, height: 4 }), code('invalid_option', 'shape'));
  assert.throws(() => hmConcrete({ unit: 'mm', shape: 'slab', length: 1, width: 1, thickness: 1 }), code('invalid_option', 'unit'));
  assert.throws(() => hmConcrete({ unit: 'us', shape: 'slab', length: 1, width: 1, thickness: 1, wastePct: 60 }), code('above_max', 'wastePct'));
  assert.throws(() => hmConcrete({ unit: 'us', shape: 'slab', length: 1, width: 1, thickness: 1, quantity: 0 }), code('below_min', 'quantity'));
  assert.throws(() => hmConcrete({ unit: 'us', shape: 'slab', length: 1, width: 1, thickness: 1, priceBasis: 'kg' }), code('invalid_option', 'priceBasis'));
});

test('gravel: 12 x 10 ft at 3 in, weight from the typical density', () => {
  // 120 ft² x 0.25 ft = 30 ft³; x 1.1 = 33 ft³ = 1.2222 yd³ = 0.93445 m³; x 1.65 t/m³ = 1.5418 t = 1.6996 US tons
  const v = hmGravel({ unit: 'us', areaMode: 'dims', length: 12, width: 10, depth: 3, material: 'gravel', wastePct: 10 }).values;
  assert.deepEqual(v.volume, { n: 1.22, u: 'yd³' });
  assert.deepEqual([v.ft3, v.m3, v.tonnes, v.usTons, v.yd3], [33, 0.93, 1.54, 1.7, null]);
  assert.deepEqual(v.area, { n: 120, u: 'ft²' });
  assert.equal(v.cost, null);
  assert.equal(v.materials.length, 5);
  assert.deepEqual(v.materials[1], { material: 'crushed', density: 1.6, lbYd3: 2697, tonnes: 1.5, usTons: 1.65 });
});

test('gravel: metric area, price per tonne, per US ton and supplier density', () => {
  // 40 m² x 0.10 m x 1.1 = 4.4 m³ x 1.6 = 7.04 t; x 45 = 316.8
  const v = hmGravel({ unit: 'metric', areaMode: 'area', area: 40, depth: 10, material: 'crushed', wastePct: 10, price: 45, priceBasis: 'tonne' }).values;
  assert.deepEqual(v.volume, { n: 4.4, u: 'm³' });
  assert.deepEqual([v.tonnes, v.usTons, v.yd3, v.cost, v.m3], [7.04, 7.76, 5.75, 316.8, null]);
  // 8 x 6 ft x 1 ft = 48 ft³ x 1.05 = 50.4 ft³ = 1.42717 m³ x 1.55 = 2.2121 t = 2.4385 US tons x 40 = 97.54
  const s = hmGravel({ unit: 'us', areaMode: 'dims', length: 8, width: 6, depth: 12, material: 'sand', wastePct: 5, price: 40, priceBasis: 'ton' }).values;
  assert.equal(s.cost, 97.54);
  const d = hmGravel({ unit: 'metric', areaMode: 'area', area: 10, depth: 10, material: 'gravel', density: 2, wastePct: 0 });
  assert.equal(d.values.tonnes, 2, '1 m³ at 2 t/m³');
  assert.equal(d.assumptions.length, 3, 'the custom density is explained');
  assert.equal(hmGravel({ unit: 'metric', areaMode: 'area', area: 10, depth: 10, wastePct: 0, price: 30, priceBasis: 'yd3' }).values.cost, 39.24, '1 m³ = 1.308 yd³');
});

test('gravel: bad input names the field', () => {
  assert.throws(() => hmGravel({ unit: 'us', areaMode: 'area', depth: 3 }), code('required', 'area'));
  assert.throws(() => hmGravel({ unit: 'us', areaMode: 'dims', length: 5, width: 5, depth: 0 }), code('below_min', 'depth'));
  assert.throws(() => hmGravel({ unit: 'us', areaMode: 'dims', length: 5, width: 5, depth: 3, material: 'clay' }), code('invalid_option', 'material'));
  assert.throws(() => hmGravel({ unit: 'us', areaMode: 'circle', length: 5, width: 5, depth: 3 }), code('invalid_option', 'areaMode'));
  assert.throws(() => hmGravel({ unit: 'us', areaMode: 'dims', length: 5, width: 5, depth: 3, density: 9 }), code('above_max', 'density'));
});

test('mulch: 20 x 10 ft bed at 3 in, bags and depth table', () => {
  // 200 ft² x 0.25 ft = 50 ft³ x 1.05 = 52.5 ft³ = 1.944 yd³; / 2 ft³ = 26.25 -> 27 bags
  const v = hmMulch({ unit: 'us', areaMode: 'dims', length: 20, width: 10, depth: 3, bag: '2ft3', wastePct: 5 }).values;
  assert.equal(v.bags, 27);
  assert.deepEqual(v.volume, { n: 1.94, u: 'yd³' });
  assert.deepEqual([v.ft3, v.m3, v.litres, v.yd3], [52.5, 1.49, 1486.6, null]);
  assert.deepEqual(v.depths.map((d) => [d.depth.n, d.bags]), [[2, 18], [3, 27], [4, 35]], '35 ft³ / 2 = 17.5; 70 / 2 = 35 exactly');
  assert.equal(v.cost, null);
  assert.equal(hmMulch({ unit: 'us', areaMode: 'dims', length: 20, width: 10, depth: 3, bag: '3ft3', wastePct: 5 }).values.bags, 18);
});

test('mulch: metric bags with a price, and bulk price per cubic yard', () => {
  // 15 m² x 0.075 m x 1.05 = 1.18125 m³ / 0.05 = 23.6 -> 24 bags x 6 = 144
  const v = hmMulch({ unit: 'metric', areaMode: 'area', area: 15, depth: 7.5, bag: '50l', wastePct: 5, price: 6, priceBasis: 'bag' }).values;
  assert.equal(v.bags, 24);
  assert.equal(v.cost, 144);
  assert.deepEqual([v.m3, v.yd3], [null, 1.55]);
  assert.deepEqual(v.depths.map((d) => d.depth), [{ n: 5, u: 'cm' }, { n: 7.5, u: 'cm' }, { n: 10, u: 'cm' }]);
  // 600 ft² x 0.25 ft x 1.05 = 157.5 ft³ = 5.8333 yd³ x 35 = 204.17
  const b = hmMulch({ unit: 'us', areaMode: 'area', area: 600, depth: 3, bag: '3ft3', wastePct: 5, price: 35, priceBasis: 'yd3' }).values;
  assert.equal(b.cost, 204.17);
  assert.equal(b.bags, 53);
  assert.throws(() => hmMulch({ unit: 'us', areaMode: 'area', area: 100, depth: 30 }), code('above_max', 'depth'));
  assert.throws(() => hmMulch({ unit: 'us', areaMode: 'area', area: 100, depth: 3, bag: '1ft3' }), code('invalid_option', 'bag'));
});

test('roofing: 40 x 30 ft house, 1 ft overhang, 6/12 pitch', () => {
  // 42 x 32 = 1,344 ft² x √1.25 = 1,502.66 ft²; x 1.1 = 1,652.92 ft² = 16.53 squares; x 3 = 49.6 -> 50 bundles
  const v = hmRoofing({ unit: 'us', length: 40, width: 30, overhang: 1, pitch: '6', wastePct: 10 }).values;
  assert.deepEqual(v.area, { n: 1502.6, u: 'ft²' });
  assert.deepEqual(v.plan, { n: 1344, u: 'ft²' });
  assert.deepEqual([v.m2, v.squares, v.bundles, v.factor, v.angle, v.ft2], [139.6, 16.53, 50, 1.118, 26.6, null]);
  assert.equal(v.cost, null);
  assert.equal(v.pitches.length, 13);
  assert.deepEqual(v.pitches[0], { pitch: '0/12', angle: 0, factor: 1, ft2: 1344, m2: 124.9, squares: 14.78 });
  assert.deepEqual(v.pitches[12], { pitch: '12/12', angle: 45, factor: 1.414, ft2: 1901, m2: 176.6, squares: 20.91 });
});

test('roofing: angle entry, metric price, bundle price', () => {
  // 13 x 10 = 130 m² / cos 35° = 158.70 m²; x 1.1 = 174.571 m² x 40 = 6,982.83
  const v = hmRoofing({ unit: 'metric', length: 12, width: 9, overhang: 0.5, pitch: 'angle', angle: 35, wastePct: 10, price: 40, priceBasis: 'm2' }).values;
  assert.deepEqual(v.area, { n: 158.7, u: 'm²' });
  assert.equal(v.angle, 35);
  assert.deepEqual([v.ft2, v.m2], [1708.2, null]);
  assert.equal(v.cost, 6982.83);
  assert.equal(hmRoofing({ unit: 'us', length: 10, width: 10, overhang: 0, pitch: 'angle', angle: 45, wastePct: 0 }).values.factor, 1.414, 'angle 45° = 12/12');
  // 31 x 27 = 837 ft² x 1.3017 = 1,089.5 ft² x 1.15 = 12.53 squares x 3 = 37.6 -> 38 bundles x 35 = 1,330
  const b = hmRoofing({ unit: 'us', length: 28, width: 24, overhang: 1.5, pitch: '10', wastePct: 15, price: 35, priceBasis: 'bundle' }).values;
  assert.deepEqual([b.squares, b.bundles, b.cost], [12.53, 38, 1330]);
});

test('roofing: bad input names the field', () => {
  assert.throws(() => hmRoofing({ unit: 'us', length: 40, width: 30, pitch: '13' }), code('invalid_option', 'pitch'));
  assert.throws(() => hmRoofing({ unit: 'us', length: 40, width: 30, pitch: 'angle', angle: 80 }), code('above_max', 'angle'));
  assert.throws(() => hmRoofing({ unit: 'metric', length: 40, width: 30, overhang: 5 }), code('above_max', 'overhang'));
  assert.throws(() => hmRoofing({ unit: 'us', width: 30 }), code('required', 'length'));
  assert.throws(() => hmRoofing({ unit: 'us', length: 40, width: 30, bundlesPerSquare: 0 }), code('below_min', 'bundlesPerSquare'));
});

test('stairs: 108 in rise, 7 in target, 11 in treads', () => {
  // 108 / 7 = 15.43 -> 16 risers of 6.75 in; 15 treads x 11 = 165 in; atan(6.75 / 11) = 31.5°; √(108² + 165²) = 197.2 in
  const v = hmStairs({ unit: 'us', totalRise: 108, targetRiser: 7, tread: 11 }).values;
  assert.equal(v.risers, 16);
  assert.deepEqual(v.riser, { n: 6.75, u: 'in' });
  assert.deepEqual(v.riserAlt, { n: 17.1, u: 'cm' });
  assert.equal(v.treads, 15);
  assert.deepEqual(v.run, { n: 165, u: 'in' });
  assert.deepEqual(v.runAlt, { n: 13.75, u: 'ft' });
  assert.equal(v.angle, 31.5);
  assert.deepEqual(v.stringer, { n: 197.2, u: 'in' });
  assert.deepEqual(v.stride, { n: 24.5, u: 'in' });
  assert.equal(v.comfort, 'ok');
  assert.deepEqual(v.options.map((o) => [o.risers, o.comfort]), [[15, 'long'], [16, 'ok'], [17, 'short']]);
});

test('stairs: metric, exact division and the comfort check', () => {
  // 270 / 18 = 15 exactly: 15 risers of 18 cm; 14 x 27 = 378 cm; 2 x 18 + 27 = 63 cm
  const v = hmStairs({ unit: 'metric', totalRise: 270, targetRiser: 18, tread: 27 }).values;
  assert.deepEqual([v.risers, v.treads, v.angle, v.comfort], [15, 14, 33.7, 'ok']);
  assert.deepEqual(v.riser, { n: 18, u: 'cm' });
  assert.deepEqual(v.runAlt, { n: 3.78, u: 'm' });
  assert.deepEqual(v.stringerAlt, { n: 4.65, u: 'm' });
  // deck: 40 / 7.5 = 5.33 -> 6 risers of 6.67 in; 2 x 6.67 + 10 = 23.33 in: short stride
  const d = hmStairs({ unit: 'us', totalRise: 40, targetRiser: 7.5, tread: 10 }).values;
  assert.deepEqual([d.risers, d.treads, d.comfort], [6, 5, 'short']);
  assert.deepEqual(d.stride, { n: 23.33, u: 'in' });
  assert.equal(hmStairs({ unit: 'metric', totalRise: 280, targetRiser: 20, tread: 30 }).values.comfort, 'long', '2 x 20 + 30 = 70 cm');
});

test('stairs: bad input names the field', () => {
  assert.throws(() => hmStairs({ unit: 'us', totalRise: 6, targetRiser: 7, tread: 11 }), code('below_min', 'totalRise'));
  assert.throws(() => hmStairs({ unit: 'us', totalRise: 108, targetRiser: 26, tread: 11 }), code('above_max', 'targetRiser'));
  assert.throws(() => hmStairs({ unit: 'metric', totalRise: 270, targetRiser: 18, tread: 5 }), code('below_min', 'tread'));
  assert.throws(() => hmStairs({ unit: 'us', totalRise: 520, targetRiser: 7, tread: 11 }), code('above_max', 'totalRise'));
  assert.throws(() => hmStairs({ unit: 'metric', totalRise: 270, targetRiser: 3, tread: 28 }), code('below_min', 'targetRiser'));
  assert.throws(() => hmStairs({ unit: 'us', targetRiser: 7, tread: 11 }), code('required', 'totalRise'));
});

test('tool answers match the engine on the first example', () => {
  const tools = TOOLS(() => ({ name: 'currency', type: 'select', label: 'Currency', default: 'USD', options: [{ value: 'USD', label: 'USD' }] }));
  assert.deepEqual(tools.map((t) => t.id), ['HM001', 'HM002', 'HM003', 'HM004', 'HM005']);
  const run = (slug) => {
    const t = tools.find((x) => x.slug === slug);
    const d = Object.fromEntries(t.inputs.map((x) => [x.name, x.default]));
    return runTool(t, { ...d, ...t.examples[0].input }).values;
  };
  assert.equal(run('concrete-calculator').bags80, 62);
  assert.equal(run('gravel-calculator').usTons, 1.7);
  assert.equal(run('mulch-calculator').bags, 27);
  assert.equal(run('roofing-calculator').bundles, 50);
  assert.equal(run('stair-calculator').risers, 16);
});

test('unit presets: metric defaults are realistic and compute', () => {
  const tools = TOOLS(() => ({ name: 'currency', type: 'select', label: 'Currency', default: 'USD', options: [{ value: 'USD', label: 'USD' }] }));
  const metric = (slug) => {
    const t = tools.find((x) => x.slug === slug);
    const d = Object.fromEntries(t.inputs.map((x) => [x.name, x.default]));
    return runTool(t, { ...d, ...t.inputs.find((x) => x.name === 'unit').presets.metric, unit: 'metric' }).values;
  };
  // 3 x 3 x 0.10 m = 0.9 m³ x 1.1 = 0.99 m³
  assert.deepEqual(metric('concrete-calculator').order, { n: 0.99, u: 'm³' });
  // 12 m² x 0.05 m x 1.1 = 0.66 m³ x 1.65 = 1.089 t
  const g = metric('gravel-calculator');
  assert.deepEqual([g.volume, g.tonnes], [{ n: 0.66, u: 'm³' }, 1.09]);
  // 18 m² x 0.075 m x 1.05 = 1.4175 m³ / 0.05 = 28.35, 29 bags of 50 litres
  assert.equal(metric('mulch-calculator').bags, 29);
  // 13 x 10 m x 1.118 = 145.34 m²
  assert.deepEqual(metric('roofing-calculator').area, { n: 145.34, u: 'm²' });
  // 270 / 18 = 15 risers; 2 x 18 + 28 = 64 cm
  const s = metric('stair-calculator');
  assert.deepEqual([s.risers, s.stride, s.comfort], [15, { n: 64, u: 'cm' }, 'ok']);
});
