// Family j3home: values checked by hand against the cited formulas (box and
// cylinder volumes; NIST SP 811 factors; EN 572-1 glass at 2,500 kg/m³;
// regular hexagon area 3 sqrt(3) / 2 s²; slope length by Pythagoras; crown
// molding miter and bevel; Smalian log volume with Wood Handbook density;
// ISO 6780 pallets; ISO 13789 ventilation ρc = 1,200 J/(m³ K); mixing heat
// balance; the lumen method; running plus largest starting watts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ENGINES } from '../lib/tools-engine/families/j3home/engines.js';
import { TOOLS, ART } from '../lib/tools-engine/families/j3home/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { checkTool } from '../lib/tools-engine/quality-gate.js';

const RAW = ENGINES.EVERYDAY;
const E = Object.fromEntries(Object.entries(RAW).map(([k, fn]) => [k, (input) => fn(input).values]));
const code = (fn, input) => {
  try { fn(input); } catch (e) { return [e.code, e.field]; }
  return null;
};
const tool = (slug) => TOOLS().find((t) => t.slug === slug);
const runEx = (slug, id) => {
  const t = tool(slug);
  const ex = id ? t.examples.find((e) => e.id === id).input : {};
  const r = runTool(t, { ...resolveDefaults(t, {}), ...ex });
  assert.ok(r.ok, `${slug} ${id} ${r.errorCode} ${r.field}`);
  return r.values;
};
const near = (q, b, rel = 1e-6) => {
  const a = typeof q === 'object' && q !== null ? q.n : q;
  assert.ok(Math.abs(a - b) <= rel * Math.abs(b) + 1e-9, `${a} vs ${b}`);
};
const finite = (v, path = '') => {
  if (typeof v === 'number') assert.ok(Number.isFinite(v), `non finite at ${path}`);
  else if (Array.isArray(v)) v.forEach((x, i) => finite(x, `${path}.${i}`));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) finite(x, `${path}.${k}`);
};
const FT = 0.3048; const IN = 0.0254; const LB = 0.45359237;

test('j3home: sixteen HOLD tools, batch 33, ids QG001 to QG016, art and gate', () => {
  const tools = TOOLS();
  assert.equal(tools.length, 16);
  assert.deepEqual(tools.map((t) => t.id), Array.from({ length: 16 }, (_, i) => `QG${String(i + 1).padStart(3, '0')}`));
  for (const t of tools) {
    assert.equal(t.status, 'HOLD');
    assert.equal(t.batch, 33);
    assert.equal(t.family, 'j3home');
    assert.equal(t.riskClass, 'low');
    assert.ok(RAW[t.fn], `${t.slug} engine`);
    assert.ok(ART[t.slug], `${t.slug} art`);
    assert.deepEqual(checkTool(engineToolBySlug(t.slug)).failed, [], t.slug);
  }
});

test('j3home: defaults and every example run with finite values', () => {
  for (const t of TOOLS()) {
    for (const e of [{ id: 'defaults', input: {} }, ...t.examples]) {
      const r = runTool(t, { ...resolveDefaults(t, {}), ...e.input });
      assert.ok(r.ok, `${t.slug} ${e.id}`);
      finite(r.values, `${t.slug}.${e.id}`);
    }
  }
});

test('epoxy: area x depth plus extra, split A:B', () => {
  const v = runEx('epoxy-calculator');
  near(v.litres, 1.2 * 0.6 * 0.003 * 1000 * 1.1); // 2.376 L
  near(v.partA, 1.188);
  const r = runEx('epoxy-calculator', 'river');
  const L = 72 * 8 * 1 * 2 * IN ** 3 * 1000 * 1.1;
  near(r.litres, L);
  near(r.partA, (L * 2) / 3 / 3.785411784);
  near(runEx('epoxy-calculator', 'round').litres, Math.PI * 0.25 ** 2 * 0.002 * 2 * 1000 * 1.15);
  assert.deepEqual(code(RAW.j3hEpoxy, { depth: 0 }), ['below_min', 'depth']);
});

test('fabric: rows across the width', () => {
  const v = runEx('fabric-calculator');
  assert.equal(v.perRow, 4);
  assert.equal(v.rowCount, 5);
  near(v.yards, (60 * 1.1) / 36); // 1.83 yd
  const n = runEx('fabric-calculator', 'nap');
  near(n.yards, (3 * 30 * 1.1) / 36); // 2 across, 3 rows of 30 in
  assert.deepEqual(code(RAW.j3hFabric, { fabricWidth: 44, pieceWidth: 50, pieceLength: 60, pieces: 2 }), ['above_max', 'pieceWidth']);
});

test('fire glass and glass weight', () => {
  const V = Math.PI * (18 * IN) ** 2 * 4 * IN;
  const v = runEx('fire-glass-calculator');
  near(v.kg, V * 2500 * 0.6);
  assert.equal(v.bags, Math.ceil((V * 1500) / LB / 10)); // 23 bags of 10 lb
  near(runEx('fire-glass-calculator', 'metric').kg, Math.PI * 0.4 ** 2 * 0.08 * 2500 * 0.55);
  near(runEx('glass-weight-calculator').kg, 30); // 1 x 2 x 0.006 x 2,500
  near(runEx('glass-weight-calculator', 'table').lb, (60 * 36 * 0.5 * IN ** 3 * 2500) / LB);
  near(runEx('glass-weight-calculator', 'shelves').kg, 4 * 0.8 * 0.3 * 0.008 * 2500);
  assert.deepEqual(code(RAW.j3hGlassWeight, { thickness: 0 }), ['below_min', 'thickness']);
});

test('French drain: trench less the pipe', () => {
  const v = runEx('french-drain-calculator');
  near(v.ft3, 75 - 50 * Math.PI * (2 / 12) ** 2); // 70.64 ft³
  near(v.yd3, (75 - 50 * Math.PI * (2 / 12) ** 2) / 27);
  near(v.fabricWidth, 6); // 2 x 1.5 + 2 x 1 + 1 ft
  const m = runEx('french-drain-calculator', 'metric');
  near(m.m3, 20 * 0.3 * 0.5 - 20 * Math.PI * 0.05 ** 2);
  assert.deepEqual(code(RAW.j3hFrenchDrain, { width: 4, depth: 12, pipe: 4 }), ['above_max', 'pipe']);
});

test('hexagon quilt: 450 hexagons of 2 in for 60 x 72 in', () => {
  const v = runEx('hexagon-quilt-calculator');
  assert.equal(v.rowCount, 25); // ceil(70 / 3) + 1
  assert.equal(v.rowA, 18); // ceil(60 / 3.464)
  assert.equal(v.count, 450);
  near(v.cutSide, 2 + 0.5 / Math.sqrt(3));
  near(v.cutArea, ((3 * Math.sqrt(3)) / 2) * (2 + 0.5 / Math.sqrt(3)) ** 2);
  const b = runEx('hexagon-quilt-calculator', 'baby');
  assert.equal(b.rowCount, Math.ceil(45 / 4.5) + 1); // 11
  assert.equal(b.count, 6 * 7 + 5 * 8);
  assert.deepEqual(code(RAW.j3hHexQuilt, { width: 10, height: 10, side: 20 }), ['above_max', 'side']);
});

test('ice and water shield: slope length, courses and rolls', () => {
  const v = runEx('ice-and-water-shield-calculator');
  near(v.slope, 42 * Math.sqrt(1.25)); // 46.96 in
  assert.equal(v.courses, 2);
  assert.equal(v.rolls, 3); // 160 ft / 66.7 ft
  const s = runEx('ice-and-water-shield-calculator', 'steep');
  near(s.slope, 50 * Math.sqrt(1 + (10 / 12) ** 2));
  assert.equal(s.rolls, Math.ceil(240 / 66.7));
  assert.deepEqual(code(RAW.j3hIceWater, { rollWidth: 36, lap: 36 }), ['above_max', 'lap']);
});

test('mortar: units per m² and mortar per unit', () => {
  const v = runEx('mortar-calculator');
  near(v.perArea, 1 / (0.225 * 0.075)); // 59.26 per m²
  near(v.perUnit, (0.225 * 0.075 * 0.1025 - 0.215 * 0.065 * 0.1025) * 1e6); // 297.25 cm³
  near(v.m3, 10 * (1 / (0.225 * 0.075)) * (0.225 * 0.075 * 0.1025 - 0.215 * 0.065 * 0.1025) * 1.1);
  const us = runEx('mortar-calculator', 'us');
  near(us.perArea, 144 / (8 * 2.625)); // per ft²
  assert.deepEqual(code(RAW.j3hMortar, { length: 0 }), ['below_min', 'length']);
});

test('miter, polygon and crown molding angles', () => {
  near(runEx('miter-angle-calculator').miter, 45);
  near(runEx('miter-angle-calculator', 'hex').miter, 30);
  const c = runEx('miter-angle-calculator', 'crown');
  near(c.miter, (Math.atan(Math.sin((38 * Math.PI) / 180)) * 180) / Math.PI); // 31.62°
  near(c.bevel, (Math.asin(Math.cos((38 * Math.PI) / 180) * Math.SQRT1_2) * 180) / Math.PI); // 33.86°
  const c45 = E.j3hMiter({ mode: 'crown', spring: 45, wall: 90 });
  near(c45.miter, 35.26438968);
  near(c45.bevel, 30);
  assert.deepEqual(code(RAW.j3hMiter, { mode: 'polygon', sides: 2 }), ['below_min', 'sides']);
});

test('picture frame sizes', () => {
  const v = runEx('picture-frame-calculator');
  assert.equal(v.outside, '14 x 16 in');
  assert.equal(v.window, '7.5 x 9.5 in');
  near(v.moulding, 66);
  const p = runEx('picture-frame-calculator', 'poster');
  near(p.outW, 50 + 2 * 2.4); // no mat: the glass holds the whole 50 x 70 cm poster
  assert.deepEqual(code(RAW.j3hFrame, { moulding: 1, rabbet: 1 }), ['above_max', 'rabbet']);
});

test('log weight: Smalian volume x green density', () => {
  const V = 10 * FT * ((Math.PI * (6 * IN) ** 2 + Math.PI * (7 * IN) ** 2) / 2);
  const v = runEx('log-weight-calculator');
  near(v.kg, V * 1000 * 0.56 * 1.6); // 235.25 kg
  near(v.volume, V / FT ** 3);
  const m = runEx('log-weight-calculator', 'metric');
  near(m.kg, 4 * ((Math.PI * 0.2 ** 2 + Math.PI * 0.225 ** 2) / 2) * 1000 * 0.56 * 1.7);
  assert.deepEqual(code(RAW.j3hLog, { mc: 10 }), ['below_min', 'mc']);
});

test('pallet: best orientation, layers and weight limit', () => {
  const v = runEx('pallet-calculator');
  assert.equal(v.perLayer, 8);
  assert.equal(v.layers, 6);
  assert.equal(v.boxes, 48);
  near(v.load, 576);
  const h = runEx('pallet-calculator', 'heavy');
  assert.equal(h.boxes, 40); // 1,000 kg / 25 kg
  assert.equal(h.limit, 'weight');
  assert.equal(runEx('pallet-calculator', 'na').perLayer, 16); // 4 x 4 on 48 x 40 in (exact inches)
  assert.deepEqual(code(RAW.j3hPallet, { boxL: 1300, boxW: 900 }), ['above_max', 'boxL']);
});

test('heat loss and furnace size', () => {
  const v = runEx('heat-loss-calculator');
  near(v.watts, (100 + (1200 / 3600) * 0.5 * 200) * 26); // 3,466.7 W
  near(v.btu, ((100 + 100 / 3) * 26 * 3600) / 1055.05585262);
  near(v.furnace, ((100 + 100 / 3) * 26) / 0.95);
  const us = runEx('heat-loss-calculator', 'us');
  const UA = 320 * 0.07 + 40 * 0.3 + 200 * 0.03; // BTU/h °F
  const vent = (1200 / 3600) * 0.5 * 1600 * FT ** 3; // W/K
  near(us.btu, UA * 60 + vent * 60 * (5 / 9) * (3600 / 1055.05585262), 1e-6);
  assert.deepEqual(code(RAW.j3hHeatLoss, { elements: [{ area: 1, u: 1 }], inside: 10, outside: 10 }), ['below_min', 'inside']);
});

test('mixed air, lighting and generator', () => {
  near(runEx('mixed-air-temperature-calculator').mixed, 64); // (1,600 x 75 + 400 x 20) / 2,000
  near(runEx('mixed-air-temperature-calculator', 'summer').mixed, (900 * 24 + 300 * 32) / 1200);
  assert.deepEqual(code(RAW.j3hMixedAir, { flow1: 0, flow2: 0 }), ['below_min', 'flow1']);
  const l = runEx('lighting-calculator');
  near(l.lumens, (300 * 20) / 0.4); // 15,000 lm
  assert.equal(l.lamps, 19);
  assert.equal(runEx('lighting-calculator', 'garage').lamps, Math.ceil((50 * 576) / 0.48 / 4000));
  const g = runEx('generator-wattage-calculator');
  near(g.running, 2200);
  near(g.peak, 3700); // + refrigerator surge of 1,500 W
  near(g.recommended, 4440);
  near(runEx('generator-wattage-calculator', 'camp').recommended, 1320 * 1.1);
});
