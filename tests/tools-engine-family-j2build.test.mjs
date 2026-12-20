// Family j2build (round J, group j2): values checked by hand against the
// cited references (1 ppm = 1 mg/L; WPA table sizes; truss and gambrel
// geometry; AWC Design Aid 6 beam formulas; σ = Mc/I; ISO 898-1 and ASME B1.1
// stress areas with T = K F d from Shigley; NIST Handbook 130 cord; Ramanujan
// ellipse perimeter; regular polygon sides; roller chain length formula;
// thin lens depth of field from Ray; water at 4.186 kJ/(kg K)).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ENGINES } from '../lib/tools-engine/families/j2build/engines.js';
import { TOOLS, ART } from '../lib/tools-engine/families/j2build/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { checkTool } from '../lib/tools-engine/quality-gate.js';

const RAW = ENGINES.EVERYDAY;
const E = Object.fromEntries(Object.entries(RAW).map(([k, fn]) => [k, (input) => fn(input).values]));
const code = (fn, input) => {
  try { fn(input); } catch (e) { return [e.code, e.field]; }
  return null;
};
const tool = (slug) => engineToolBySlug(slug);
const runEx = (slug, id) => {
  const t = engineToolBySlug(slug);
  const ex = id ? t.examples.find((e) => e.id === id).input : {};
  const r = runTool(t, { ...resolveDefaults(t, {}), ...ex });
  assert.ok(r.ok, `${slug} ${id}`);
  return r.values;
};
const near = (q, b, abs = 1e-6) => {
  const a = typeof q === 'object' && q !== null ? q.n : q;
  assert.ok(Number.isFinite(a) && Math.abs(a - b) <= abs, `${a} vs ${b}`);
};

test('j2build: 21 HOLD tools, batch 32, ids QE001 to QE021, art for each, gate passes', () => {
  const tools = TOOLS(() => ({ name: 'currency', type: 'select', default: 'USD', options: [] }));
  assert.equal(tools.length, 21);
  assert.deepEqual(tools.map((t) => t.id), Array.from({ length: 21 }, (_, i) => `QE${String(i + 1).padStart(3, '0')}`));
  for (const t of tools) {
    assert.equal(t.status, 'HOLD');
    assert.equal(t.batch, 32);
    assert.equal(t.family, 'j2build');
    assert.ok(RAW[t.fn], `${t.slug} engine`);
    assert.ok(ART[t.slug], `${t.slug} art`);
    assert.deepEqual(checkTool(engineToolBySlug(t.slug)).failed, [], t.slug);
  }
  assert.ok(tool('water-heating-calculator').inputs.some((f) => f.name === 'currency'));
});

test('pool shock: 1 ppm = 1 mg/L, product = chlorine / strength', () => {
  // 10,000 US gal = 37,854.1 L; 9 ppm rise = 340.69 g of chlorine; 65% cal hypo = 524.1 g.
  const v = runEx('pool-shock-calculator', 'calhypo');
  near(v.chlorine, 340.6871, 1e-3); near(v.grams, 524.1339, 1e-3);
  // 40 m³ from 0 to 5 ppm = 200 g; 12.5% liquid (12.5 g per 100 mL) = 1.6 L.
  near(runEx('pool-shock-calculator', 'liquid').headline, 1.6, 1e-9);
  assert.deepEqual(code(RAW.qePoolShock, { volume: 1000, unit: 'l', current: 5, target: 5, product: 'calhypo', strength: 65 }), ['below_min', 'target']);
});

test('pool table room: surface + 2 cue lengths', () => {
  const v = runEx('pool-table-room-size-calculator', 'nine');
  near(v.roomLengthIn, 216, 1e-9); near(v.roomWidthIn, 166, 1e-9); near(v.maxCue, 65, 1e-9);
  assert.equal(v.fits, 'yes');
  assert.equal(runEx('pool-table-room-size-calculator', 'seven').fits, 'no'); // 153 in wide > 12 ft
});

test('roof truss: rise, pitch factor, Fink webs and truss count', () => {
  const v = runEx('roof-truss-calculator', 'fink');
  near(v.rise, 6, 1e-9); near(v.headline, 13 * Math.sqrt(1.25), 1e-9); // 14.534 ft
  near(v.webShort, Math.hypot(2, 3), 1e-9); near(v.webLong, Math.hypot(4, 6), 1e-9);
  assert.equal(v.count, 21);
  const k = runEx('roof-truss-calculator', 'king');
  near(k.kingPost, 4 / 3, 1e-9); assert.equal(k.webShort, null);
  assert.deepEqual(code(RAW.qeRoofTruss, { type: 'fink', unit: 'ft', span: 24, pitch: 6, overhang: 1, buildingLength: 10, spacing: 12 }), ['above_max', 'spacing']);
});

test('gambrel roof: half circle layout gives four equal chords', () => {
  const v = runEx('gambrel-roof-calculator', 'classic');
  near(v.headline, 12, 1e-9); near(v.lowerRafter, 24 * Math.sin(Math.PI / 8), 1e-9); near(v.upperRafter, 9.1844, 1e-4);
  near(v.gableArea, 4 * 0.5 * 144 * Math.SQRT1_2, 1e-6); // half a regular octagon, 203.65 ft²
  const c = runEx('gambrel-roof-calculator', 'custom');
  near(c.lowerRafter, 10, 1e-9); near(c.headline, 5 * Math.sqrt(3) + 10 / Math.sqrt(3), 1e-9);
  assert.deepEqual(code(RAW.qeGambrel, { layout: 'custom', unit: 'ft', span: 30, length: 40, lowerAngle: 30, upperAngle: 30, breakRun: 5 }), ['above_max', 'upperAngle']);
});

test('birdsmouth: heel = seat x pitch / 12; notch = seat sin(angle)', () => {
  const v = runEx('birdsmouth-cut-calculator', 'twoByEight');
  near(v.headline, 1.75, 1e-9); near(v.notch, 3.5 / Math.sqrt(5), 1e-9); near(v.hap, 7.25 * Math.sqrt(1.25) - 1.75, 1e-9);
  const m = runEx('birdsmouth-cut-calculator', 'metric');
  near(m.headline, 66.75, 1e-9); near(m.notch, 53.4, 1e-9); // 9 in 12: sin = 0.6
  assert.deepEqual(code(RAW.qeBirdsmouth, { unit: 'in', pitch: 12, depth: 3, seat: 5 }), ['above_max', 'seat']);
});

test('water heating: Q = m c ΔT with c = 4.186 kJ/(kg K)', () => {
  const v = runEx('water-heating-calculator', 'tank');
  near(v.kwh, (50 * 4.186 * 45) / 3600, 1e-9); // 2.616 kWh
  near(v.headline, ((50 * 4.186 * 45) / 3600 / 0.95 / 2) * 60, 1e-9); // 82.6 min
  near(v.cost, (50 * 4.186 * 45) / 3600 / 0.95 * 0.3, 1e-9);
  near(runEx('water-heating-calculator', 'gallons').headline, 93.1554, 1e-3);
  assert.deepEqual(code(RAW.qeWaterHeating, { volume: 1, unit: 'l', tempUnit: 'c', startC: 60, targetC: 20, power: 1, efficiency: 100, price: 0 }), ['below_min', 'targetC']);
});

test('beam deflection: 5wL⁴/384EI and PL³/3EI (AWC DA6)', () => {
  const v = runEx('beam-deflection-calculator', 'steel');
  near(v.headline, (5 * 5 * 4000 ** 4) / (384 * 210000 * (100 * 200 ** 3) / 12), 1e-9); // 1.19 mm
  near(v.moment, 10, 1e-9); near(v.stress, 15, 1e-9); near(v.ratio, 3360, 1e-6);
  const I = (Math.PI * (60 ** 4 - 50 ** 4)) / 64;
  near(runEx('beam-deflection-calculator', 'tube').headline, (200 * 1500 ** 3) / (3 * 70000 * I), 1e-9);
  near(E.qeBeamDeflection({ support: 'ssPoint', span: 2, load: 0, material: 'steel', e: 210, section: 'round', d: 50 }).headline, 0, 1e-12);
  assert.equal(E.qeBeamDeflection({ support: 'ssPoint', span: 2, load: 0, material: 'steel', e: 210, section: 'round', d: 50 }).ratio, null);
});

test('bending stress: σ = M c / I', () => {
  const v = runEx('bending-stress-calculator', 'rect');
  near(v.headline, 15, 1e-9); near(v.modulus, 666.6667, 1e-4); near(v.use, 15 / 165 * 100, 1e-9);
  near(runEx('bending-stress-calculator', 'bar').headline, (1e6 * 25) / ((Math.PI * 50 ** 4) / 64), 1e-9); // 81.49 MPa
  assert.deepEqual(code(RAW.qeBendingStress, { moment: 1, section: 'tube', dOuter: 50, dInner: 50, allowable: 0 }), ['above_max', 'dInner']);
});

test('bolt torque: As from ISO 898-1 and ASME B1.1, T = K F d', () => {
  const m = runEx('bolt-torque-calculator', 'm10');
  near(m.area, (Math.PI / 4) * (10 - 0.9382 * 1.5) ** 2, 1e-9); // 58.0 mm²
  near(m.headline, 50.4508, 1e-3);
  const i = runEx('bolt-torque-calculator', 'half');
  near(i.areaIn, 0.1419, 1e-4); near(i.headline, 75.3836, 1e-3);
  near(runEx('bolt-torque-calculator', 'preload').headline, 0.15 * 30000 * 0.012, 1e-9); // 54 N·m
  assert.deepEqual(code(RAW.qeBoltTorque, { unit: 'metric', mode: 'preload', diameterMm: 4, pitch: 2, k: 0.2, preloadKn: 1 }), ['above_max', 'pitch']);
});

test('bolt circle: coordinates and chord D sin(180°/n)', () => {
  const v = runEx('bolt-circle-calculator', 'six');
  near(v.headline, 50, 1e-9); near(v.rows[1].x, 25, 1e-9); near(v.rows[1].y, 25 * Math.sqrt(3), 1e-9);
  const w = runEx('bolt-circle-calculator', 'wheel');
  near(w.headline, 4.5 * Math.sin(Math.PI / 5), 1e-9); near(w.x1, 0, 1e-12); near(w.y1, 2.25, 1e-9);
});

test('cord wood: 128 ft³ a cord (NIST HB 130)', () => {
  near(runEx('cord-wood-calculator', 'cord').headline, 1, 1e-12);
  const f = runEx('cord-wood-calculator', 'face');
  near(f.headline, 1 / 3, 1e-12); near(f.faceCords, 1, 1e-12); near(f.value, 250 / 3, 1e-9);
  near(runEx('cord-wood-calculator', 'metric').m3, 1, 1e-9);
});

test('balloon arch: half Ramanujan ellipse and clusters', () => {
  const v = runEx('balloon-arch-calculator', 'arch');
  near(v.length, (Math.PI * (39 - Math.sqrt(29 * 23))) / 2, 1e-9);
  assert.equal(v.clusters, 28); assert.equal(v.balloons, 112); assert.equal(v.headline, 124);
  const g = runEx('balloon-arch-calculator', 'garland');
  assert.equal(g.clusters, 20); assert.equal(g.headline, 88);
});

test('segmented bowl: 180°/n miter and 2R tan(π/n) sides', () => {
  const v = runEx('bowl-segment-calculator', 'twelve');
  near(v.headline, 15, 1e-9); near(v.outer, 10 * Math.tan(Math.PI / 12), 1e-9); near(v.inner, 7 * Math.tan(Math.PI / 12), 1e-9);
  near(runEx('bowl-segment-calculator', 'eight').outer, 200 * Math.tan(Math.PI / 8), 1e-9);
  assert.deepEqual(code(RAW.qeBowlSegment, { unit: 'in', diameter: 10, segments: 12, width: 5, kerf: 0 }), ['above_max', 'width']);
});

test('circle skirt: waist radius = waist / (2π k)', () => {
  const v = runEx('circle-skirt-calculator', 'full');
  near(v.headline, 28 / (2 * Math.PI), 1e-9); near(v.cutRadius, 28 / (2 * Math.PI) - 0.625, 1e-9); near(v.fabricW, 2 * (28 / (2 * Math.PI) + 25), 1e-9);
  near(runEx('circle-skirt-calculator', 'half').headline, 70 / Math.PI, 1e-9);
});

test('cross stitch: stitches / (count / over)', () => {
  const v = runEx('cross-stitch-calculator', 'aida');
  near(v.headline, 10, 1e-12); near(v.designH, 100 / 14, 1e-12); near(v.fabricW, 16, 1e-12);
  const l = runEx('cross-stitch-calculator', 'linen');
  near(l.spi, 16, 1e-12); near(l.headline, (200 / 16) * 2.54, 1e-9);
});

test('clay shrinkage: (wet - fired) / wet and size = fired / (1 - s)', () => {
  const v = runEx('clay-shrinkage-calculator', 'tile');
  near(v.shrink, 12, 1e-9); near(v.volume, (1 - 0.88 ** 3) * 100, 1e-9);
  near(runEx('clay-shrinkage-calculator', 'plate').headline, 20 / 0.88, 1e-9);
  assert.deepEqual(code(RAW.qeClayShrinkage, { mode: 'measure', unit: 'cm', wet: 10, fired: 11 }), ['above_max', 'fired']);
});

test('carburetor: CFM = in³ x rpm x VE / 3,456', () => {
  near(runEx('carburetor-size-calculator', 'smallBlock').headline, (350 * 6000 * 0.85) / 3456, 1e-9); // 516.5
  near(runEx('carburetor-size-calculator', 'fiveLitre').headline, ((5000 / 16.387064) * 5500 * 0.8) / 3456, 1e-9);
});

test('roller chain: links rounded up to an even number', () => {
  const v = runEx('chain-length-calculator', 'forty');
  near(v.links, 48 + 30 + 900 / (4 * Math.PI ** 2 * 24), 1e-9); assert.equal(v.headline, 80); near(v.lengthIn, 40, 1e-12);
  assert.equal(runEx('chain-length-calculator', 'bike').headline, 98);
  assert.deepEqual(code(RAW.qeChainLength, { pitch: '0.5', unit: 'in', centre: 1, teeth1: 15, teeth2: 45 }), ['below_min', 'centre']);
});

test('curtain size: rod x fullness / panel width, in pairs', () => {
  const v = runEx('curtain-size-calculator', 'standard');
  assert.equal(v.headline, 4); near(v.rod, 72, 1e-12); near(v.length, 83.5, 1e-12); near(v.actual, 3, 1e-12);
  assert.equal(runEx('curtain-size-calculator', 'metric').headline, 4);
});

test('depth of field: hyperfocal, near and far limits (Ray)', () => {
  const c = Math.hypot(36, 24) / 1500;
  const H = 2500 / (8 * c) + 50;
  const v = runEx('depth-of-field-calculator', 'portrait');
  near(v.hyperfocal, H / 1000, 1e-9); near(v.headline, (3000 * (H - 50)) / (H + 3000 - 100) / 1000, 1e-9); near(v.far, (3000 * (H - 50)) / (H - 3000) / 1000, 1e-9);
  const l = runEx('depth-of-field-calculator', 'landscape');
  assert.equal(l.far, null); assert.equal(l.toInfinity, 'yes');
});

test('battery charge time: Ah needed / (A x efficiency)', () => {
  near(runEx('battery-charge-time-calculator', 'leisure').headline, (80 / 8.5) * 60, 1e-9); // 9 h 25 min
  near(runEx('battery-charge-time-calculator', 'phone').headline, (19.25 / 18) * 60, 1e-9); // 1 h 4 min
  assert.deepEqual(code(RAW.qeBatteryCharge, { capUnit: 'ah', capacity: 10, voltage: 12, chargeUnit: 'a', charger: 1, fromPct: 80, toPct: 50, efficiency: 90 }), ['below_min', 'toPct']);
});

test('every example and default of j2build gives finite numbers', () => {
  for (const t of TOOLS(() => ({ name: 'currency', type: 'select', default: 'USD', options: [{ value: 'USD', label: 'USD' }] }))) {
    const page = engineToolBySlug(t.slug);
    for (const ex of [{ input: {} }, ...page.examples]) {
      const r = runTool(page, { ...resolveDefaults(page, {}), ...ex.input });
      assert.ok(r.ok, t.slug);
      for (const v of Object.values(r.values)) {
        const n = typeof v === 'object' && v !== null && 'n' in v ? v.n : v;
        if (typeof n === 'number') assert.ok(Number.isFinite(n), `${t.slug} ${n}`);
      }
    }
  }
});
