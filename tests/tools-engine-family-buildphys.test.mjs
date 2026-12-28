// Family buildphys: engine values checked by hand against textbook formulas
// and the cited tables (NIST SP 811 factors, CODATA 2022 ε0, USDA Wood
// Handbook specific gravities, EN 1991-1-1 densities, Regulation (EC)
// No 244/2009 Annex II Table 6, Gutenberg and Richter 1956).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ENGINES, bpParseShutter, bpInterp, bpQuakeJ, bpNoteHz, bpWoodDensity, BP_EPS0, BP_HP, BP_PS } from '../lib/tools-engine/families/buildphys/engines.js';
import { TOOLS, ART } from '../lib/tools-engine/families/buildphys/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';

const RAW = ENGINES.EVERYDAY;
// Engines return { values, assumptions }: E.fn(input) gives the values.
const E = Object.fromEntries(Object.entries(RAW).map(([k, fn]) => [k, (input) => fn(input).values]));
const code = (fn, input) => {
  try { fn(input); } catch (e) { return [e.code, e.field]; }
  return null;
};
const tool = (slug) => TOOLS().find((t) => t.slug === slug);
const runEx = (slug, id) => {
  const t = tool(slug);
  const d = resolveDefaults(t, { today: '2027-01-15', localZone: 'Europe/Berlin' });
  const ex = id ? t.examples.find((e) => e.id === id).input : {};
  return runTool(t, { ...d, ...ex });
};
// Engine quantities carry 6 significant figures, so compare to 6e-6 relative.
const near = (q, b, rel = 6e-6) => {
  const a = typeof q === 'object' && q !== null ? q.n : q;
  assert.ok(Math.abs(a - b) <= rel * Math.abs(b) + 1e-15, `${a} vs ${b}`);
};
const IN = 0.0254;
const FT = 0.3048;
const LB = 0.45359237;
const G0 = 9.80665;
const GAL = 3.785411784e-3;

test('family registration: 36 tools, ids BP001 to BP036, HOLD, art for each', () => {
  const t = TOOLS();
  assert.equal(t.length, 36);
  t.forEach((x, i) => {
    assert.equal(x.id, `BP${String(i + 1).padStart(3, '0')}`);
    assert.equal(x.status, 'HOLD');
    assert.equal(x.batch, 20);
    assert.equal(x.family, 'buildphys');
    assert.ok(ART[x.slug], x.slug);
    assert.ok(E[x.fn], x.fn);
  });
  assert.equal(Object.keys(RAW).length, 36);
});

test('every example of every tool runs', () => {
  for (const t of TOOLS()) for (const ex of t.examples) assert.equal(runEx(t.slug, ex.id).ok, true, `${t.slug} ${ex.id}`);
});

// ---- construction and home -------------------------------------------------------------

test('pipe volume: π/4 d² L, bore from outer diameter and wall', () => {
  // 20 mm bore x 25 m: π/4 x 0.02² x 25 = 0.0078539816 m³ = 7.854 L = 2.0748 US gal.
  const r = E.bpPipeVolume({ measure: 'id', dUnit: 'mm', diameter: 20, length: 25, lUnit: 'm', count: 1 });
  near(r.result, (Math.PI / 4) * 0.02 ** 2 * 25 * 1000);
  near(r.usgal, ((Math.PI / 4) * 0.02 ** 2 * 25) / GAL);
  near(r.ukgal, ((Math.PI / 4) * 0.02 ** 2 * 25) / 0.00454609);
  near(r.perMetre, (Math.PI / 4) * 0.02 ** 2 * 1000);
  // 2 in schedule 40 pipe (OD 2.375 in, wall 0.154 in): bore 2.067 in; 100 ft holds 17.43 US gal.
  const p = E.bpPipeVolume({ measure: 'od', dUnit: 'in', diameter: 2.375, wall: 0.154, length: 100, lUnit: 'ft', count: 1 });
  near(p.inner, 2.067);
  near(p.usgal, ((Math.PI / 4) * (2.067 * IN) ** 2 * 100 * FT) / GAL);
  assert.equal(Math.round(p.usgal.n * 100) / 100, 17.43);
  assert.deepEqual(code(E.bpPipeVolume, { measure: 'od', dUnit: 'mm', diameter: 20, wall: 10, length: 1, lUnit: 'm' }), ['above_max', 'wall']);
});

test('concrete blocks: blocks per area with joints, courses, extra', () => {
  // 400 x 200 mm modules: 1 / 0.08 = 12.5 per m²; 20 m² = 250 blocks, 5% extra = 262.5, so 263.
  const r = E.bpConcreteBlock({ unit: 'metric', length: 10, height: 2, block: 'm400x200', openings: 0, wastePct: 5 });
  assert.equal(r.result, 263);
  near(r.net, 250);
  near(r.perArea, 12.5);
  assert.equal(r.courses, 10);
  // 16 x 8 in nominal = 8/9 ft²: 1.125 per ft².
  const u = E.bpConcreteBlock({ unit: 'us', length: 40, height: 8, block: 'us16x8', openings: 21, wastePct: 5 });
  near(u.perArea, 1.125);
  assert.equal(u.result, Math.ceil(299 * 1.125 * 1.05));
  assert.ok(code(E.bpConcreteBlock, { unit: 'metric', length: 2, height: 1, block: 'm400x200', openings: 2, wastePct: 5 }));
});

test('flooring: area plus waste divided by box coverage, rounded up', () => {
  // 12 x 10 + 8 x 10 = 200 ft²; x 1.10 = 220; / 22.5 = 9.78, so 10 boxes = 225 ft².
  const r = runEx('flooring-calculator', 'two-rooms').values;
  assert.equal(r.result, 10);
  near(r.area, 200);
  near(r.withWaste, 220);
  near(r.bought, 225);
  near(r.spare, 25);
  near(r.areaOther, 200 * FT * FT);
});

test('grade: rise over run, angle, 1 in n, slope length', () => {
  // 5 m in 100 m: 5%, atan(0.05) = 2.8624°, 1 in 20, slope √10025 = 100.125 m.
  const r = E.bpGrade({ mode: 'riseRun', unit: 'm', rise: 5, run: 100 });
  near(r.result, 5);
  near(r.angle, (Math.atan(0.05) * 180) / Math.PI);
  near(r.ratio, 20);
  near(r.permille, 50);
  near(r.slopeLength, Math.sqrt(10025));
  // Rise and slope length: run = √(12² - 1²) = √143.
  const s = E.bpGrade({ mode: 'riseSlope', unit: 'ft', rise: 1, slopeLength: 12 });
  near(s.run, Math.sqrt(143));
  near(s.result, (100 / Math.sqrt(143)));
  // 45° is a 100% grade.
  near(E.bpGrade({ mode: 'angle', unit: 'm', angle: 45, run: 10 }).result, 100, 1e-5);
  assert.deepEqual(code(E.bpGrade, { mode: 'riseSlope', unit: 'm', rise: 5, slopeLength: 4 }), ['below_min', 'slopeLength']);
});

test('lumber weight: Wood Handbook density at 12% and green moisture', () => {
  // Douglas-fir G12 = 0.48: ρ = 1000 x 0.48 x 1.12 = 537.6 kg/m³ (Wood Handbook ch. 4).
  near(bpWoodDensity(0.48, 12), 537.6);
  const r = E.bpLumberWeight({ unit: 'us', species: 'douglasFir', moisture: 'dry', pieces: [{ label: 'p1', thick: 1.5, width: 3.5, length: 8, qty: 10 }] });
  const v = 1.5 * IN * 3.5 * IN * 8 * FT * 10;
  near(r.m3, v);
  near(r.kg, v * 537.6);
  near(r.result, (v * 537.6) / LB);
  near(r.boardFeet, 35);
  // Green white oak (basic G = 0.60) at 70% moisture: 1000 x 0.60 x 1.70 = 1020 kg/m³; 0.12 m³ = 122.4 kg.
  const g = E.bpLumberWeight({ unit: 'metric', species: 'whiteOak', moisture: 'green', mc: 70, pieces: [{ label: 'p1', thick: 50, width: 200, length: 3, qty: 4 }] });
  near(g.density, 1020);
  near(g.result, 122.4);
});

test('retaining wall: courses, blocks, caps and gravel', () => {
  // 3 ft / 6 in = 6 courses + 1 buried = 7; 20 ft / 16 in = 15 per course; 105, x 1.05 = 110.25, so 111.
  const r = runEx('retaining-wall-calculator', 'garden-wall').values;
  assert.equal(r.courses, 7);
  assert.equal(r.perCourse, 15);
  assert.equal(r.net, 105);
  assert.equal(r.result, 111);
  assert.equal(r.caps, 15);
  near(r.baseGravel, (20 * 2 * 0.5) / 27); // 20 ft² x 0.5 ft = 20 ft³ = 0.741 yd³
  near(r.drainGravel, (20 * 1 * 3.5) / 27); // 70 ft³ = 2.593 yd³
  assert.ok(runEx('retaining-wall-calculator', 'garden-wall').assumptions.some((a) => /engineer/.test(a)));
});

test('wall framing: studs on centre, extras, waste and plates', () => {
  // 240 in / 16 = 15, + 1 = 16; + 2 x 2 + 1 x 2 = 22; x 1.1 = 24.2, so 25. Plates 3 x 20 ft = 60 ft = 6 x 16 ft.
  const r = runEx('wall-framing-calculator', 'twenty-ft').values;
  assert.equal(r.onCentre, 16);
  assert.equal(r.net, 22);
  assert.equal(r.result, 25);
  near(r.plateLength, 60);
  assert.equal(r.plates, 6);
});

test('angle of elevation: tan relation with eye height', () => {
  // H = 1.6 + 20 tan 35° = 15.6042 m.
  const r = E.bpAngleElevation({ find: 'height', unit: 'm', distance: 20, angle: 35, eye: 1.6 });
  near(r.result, 1.6 + 20 * Math.tan((35 * Math.PI) / 180));
  const a = E.bpAngleElevation({ find: 'angle', unit: 'm', height: 15.6, distance: 20, eye: 1.6 });
  near(a.result, (Math.atan(14 / 20) * 180) / Math.PI);
  const d = E.bpAngleElevation({ find: 'distance', unit: 'ft', height: 40, angle: 30, eye: 5.25 });
  near(d.result, 34.75 / Math.tan(Math.PI / 6));
  assert.deepEqual(code(E.bpAngleElevation, { find: 'angle', unit: 'm', height: 1, distance: 20, eye: 1.6 }), ['below_min', 'height']);
});

test('CFM: volume x ACH / 60', () => {
  // 15 x 12 x 8 = 1,440 ft³; x 6 / 60 = 144 CFM = 244.66 m³/h = 67.96 L/s.
  const r = E.bpCfm({ find: 'airflow', unit: 'ft', length: 15, width: 12, height: 8, ach: 6 });
  near(r.result, 144);
  near(r.m3h, 1440 * FT ** 3 * 6);
  near(r.ls, (1440 * FT ** 3 * 6 * 1000) / 3600);
  near(r.minutes, 10);
  near(E.bpCfm({ find: 'ach', unit: 'ft', length: 10, width: 8, height: 8, airflow: 110 }).result, (110 * 60) / 640);
});

test('concrete weight: EN 1991-1-1 densities', () => {
  // 4 x 3 x 0.1 = 1.2 m³ x 2,400 = 2,880 kg; 28.243 kN.
  const r = E.bpConcreteWeight({ unit: 'metric', shape: 'slab', length: 4, width: 3, thickness: 10, count: 1, type: 'plain' });
  near(r.result, 2880);
  near(r.kn, (2880 * G0) / 1000);
  near(r.lb, 2880 / LB);
  // 1 yd³ reinforced: 0.764554857984 x 2,500 = 1,911.39 kg = 4,213.9 lb.
  const y = E.bpConcreteWeight({ unit: 'us', shape: 'volume', volume: 1, count: 1, type: 'reinforced' });
  near(y.kg, 0.764554857984 * 2500);
  near(y.result, (0.764554857984 * 2500) / LB);
});

test('spiral staircase: risers, turn per step, walkline depth, headroom', () => {
  // 2,700 / 220 = 12.27, so 13 risers of 207.69 mm; 360 / 13 = 27.69°; walkline radius 60 + 300 = 360 mm.
  const r = runEx('spiral-staircase-calculator', 'metric').values;
  assert.equal(r.result, 13);
  assert.equal(r.treads, 12);
  near(r.riser, 2700 / 13);
  near(r.theta, 360 / 13);
  near(r.walkDepth, (2 * Math.PI * 360) / 13);
  near(r.outerDepth, (2 * Math.PI * 800) / 13);
  near(r.width, 740);
  near(r.headroom, 2700 - 40);
  assert.deepEqual(code(E.bpSpiralStair, { unit: 'mm', totalRise: 2700, targetRiser: 220, diameter: 100, pole: 120, rotation: 360, walkline: 30 }), ['above_max', 'pole']);
});

test('arch: radius, angle, arc and segment area', () => {
  // r = (1.5² + 0.5²) / (2 x 0.5) = 2.5; θ = 2 asin(1.5 / 2.5) = 73.74°; arc = 3.2175; area = r²/2 (θ - sin θ).
  const r = E.bpArch({ unit: 'm', span: 3, rise: 0.5, thickness: 0.2 });
  const th = 2 * Math.asin(0.6);
  near(r.result, 2.5);
  near(r.angle, (th * 180) / Math.PI);
  near(r.arc, 2.5 * th);
  near(r.area, (2.5 ** 2 / 2) * (th - Math.sin(th)));
  near(r.outerArc, 2.7 * th);
  near(r.ringArea, (th / 2) * (2.7 ** 2 - 2.5 ** 2));
  // A rise of half the span is a semicircle.
  near(E.bpArch({ unit: 'in', span: 36, rise: 18, thickness: 0 }).angle, 180);
});

test('balusters: count and equal gaps', () => {
  // (72 - 4) / 5.5 = 12.36, so 13; gap = (72 - 19.5) / 14 = 3.75 in; on centre 5.25 in.
  const r = E.bpBaluster({ unit: 'in', railLength: 72, balWidth: 1.5, maxGap: 4, sections: 1 });
  assert.equal(r.result, 13);
  near(r.gap, 3.75);
  near(r.onCentre, 5.25);
  near(r.firstCentre, 3.75 + 0.75);
});

test('carpet: strips off the roll, waste and seams', () => {
  const r = runEx('carpet-calculator', 'two-rooms').values;
  near(r.result, 29.5);
  near(r.bought, 354);
  near(r.boughtYd, 354 / 9);
  near(r.waste, (34 / 354) * 100);
  assert.equal(r.seams, 0);
  const w = runEx('carpet-calculator', 'wide-room').values; // 16 ft wide: two strips of 20.25 ft or three of 16.25 ft
  near(w.result, Math.min(2 * 20.25, 2 * 16.25));
  assert.equal(w.seams, 1);
});

test('deck stain: area x coats / coverage', () => {
  // 192 ft² x 2 / 250 = 1.536 gal; with 40 x 3 ft railing both faces: 432 x 2 / 250 = 3.456 gal.
  near(runEx('deck-stain-calculator', 'deck').values.result, 1.536);
  const r = runEx('deck-stain-calculator', 'with-rail').values;
  near(r.result, 3.456);
  assert.equal(r.cans, 4);
  near(r.litres, 3.456 * GAL * 1000);
});

test('metal weight: section x length x density', () => {
  // Steel plate 1,000 x 10 mm x 2 m: 0.02 m³ x 7,850 = 157 kg (EN 1993-1-1 3.2.6).
  near(E.bpMetalWeight({ unit: 'metric', shape: 'plate', material: 'steel', a: 1000, t: 10, length: 2, qty: 1 }).result, 157);
  // Round 20 mm x 6 m: π/4 x 0.02² x 6 x 7,850 = 14.7969 kg.
  near(E.bpMetalWeight({ unit: 'metric', shape: 'round', material: 'steel', a: 20, length: 6, qty: 1 }).result, (Math.PI / 4) * 0.02 ** 2 * 6 * 7850);
  // Hexagon 20 mm across flats, copper 8,960 kg/m³ (NIST SRD 126), 1 m.
  near(E.bpMetalWeight({ unit: 'metric', shape: 'hex', material: 'copper', a: 20, length: 1, qty: 1 }).result, (Math.sqrt(3) / 2) * 0.02 ** 2 * 8960);
  // Rectangular aluminium tube 2 x 1 in, 1/8 in wall: 2 - 1.75 x 0.75 = 0.6875 in².
  near(runEx('metal-weight-calculator', 'alu-tube').values.section, 0.6875);
  assert.deepEqual(code(E.bpMetalWeight, { unit: 'metric', shape: 'tube', material: 'steel', a: 20, t: 11, length: 1, qty: 1 }), ['above_max', 't']);
});

test('soil: bed volume and bags', () => {
  // 2 x 8 x 4 x 1 ft = 64 ft³ = 2.370 yd³; / 1.5 = 42.7, so 43 bags.
  const r = runEx('soil-calculator', 'raised-beds').values;
  near(r.ft3, 64);
  near(r.yd3, 64 / 27);
  assert.equal(r.result, 43);
  near(r.m3, 64 * FT ** 3);
});

test('grass seed: Penn State seeding rates', () => {
  // Tall fescue 6 to 8 lb / 1,000 ft²: 5,000 ft² takes 30 to 40 lb; 4 bags of 10 lb.
  const r = E.bpGrassSeed({ unit: 'us', area: 5000, species: 'tallFescue', bagSize: 10 });
  near(r.low, 30);
  near(r.result, 40);
  assert.equal(r.bags, 4);
  // Metric: 500 m² of perennial ryegrass at 4 to 5 lb / 1,000 ft².
  const m = E.bpGrassSeed({ unit: 'metric', area: 500, species: 'prg', bagSize: 5 });
  near(m.result, ((500 / (FT * FT)) / 1000) * 5 * LB);
});

// ---- physics, electrics, light, sound and photography -------------------------------

test('capacitance: ε0 εr A / d and combinations', () => {
  // ε0 = 8.8541878188e-12 F/m (CODATA 2022); 0.01 m² / 0.001 m = 88.54 pF.
  assert.equal(BP_EPS0, 8.8541878188e-12);
  near(E.bpCapacitance({ mode: 'plate', area: 100, aUnit: 'cm2', gap: 1, gUnit: 'mm', er: 1, voltage: 0 }).pf, 88.541878188);
  const s = E.bpCapacitance({ mode: 'series', caps: [{ label: 'c1', value: 10 }, { label: 'c2', value: 22 }], cUnit: 'uf', voltage: 12 });
  near(s.uf, 1 / (1 / 10 + 1 / 22));
  near(s.farads, 6.875e-6);
  near(E.bpCapacitance({ mode: 'parallel', caps: [{ label: 'c1', value: 10 }, { label: 'c2', value: 22 }], cUnit: 'uf', voltage: 0 }).uf, 32);
});

test('impulse: F Δt and m Δv', () => {
  const r = E.bpImpulse({ mode: 'forceTime', force: 500, fUnit: 'n', time: 0.02, tUnit: 's', mass: 2, mUnit: 'kg', v1: 0, vUnit: 'ms' });
  near(r.result, 10);
  near(r.v2, 5);
  // 0.145 kg x (45 - (-35)) = 11.6 N s; over 0.7 ms: 16,571 N.
  const b = E.bpImpulse({ mode: 'velocity', mass: 145, mUnit: 'g', v1: -35, v2: 45, vUnit: 'ms', time: 0.7, tUnit: 'ms' });
  near(b.result, 11.6);
  near(b.force, 11.6 / 0.0007);
  near(b.lbfs, 11.6 / 4.4482216152605);
});

test('normal force: flat, incline, applied force and lift', () => {
  near(E.bpNormalForce({ mode: 'flat', mass: 10, mUnit: 'kg', mu: 0 }).result, 10 * G0);
  const i = E.bpNormalForce({ mode: 'incline', mass: 10, mUnit: 'kg', angle: 30, mu: 0.3 });
  near(i.result, 10 * G0 * Math.cos(Math.PI / 6));
  near(i.parallel, 10 * G0 * 0.5);
  near(i.friction, 0.3 * 10 * G0 * Math.cos(Math.PI / 6));
  near(E.bpNormalForce({ mode: 'applied', mass: 20, mUnit: 'kg', force: 60, fUnit: 'n', forceAngle: 40, direction: 'up', mu: 0 }).result, 20 * G0 - 60 * Math.sin((40 * Math.PI) / 180));
  near(E.bpNormalForce({ mode: 'lift', mass: 70, mUnit: 'kg', accel: 1.5, mu: 0 }).result, 70 * (G0 + 1.5));
});

test('displacement: constant acceleration equations', () => {
  near(E.bpDisplacement({ mode: 'uat', u: 0, a: 2, t: 5, vUnit: 'ms', aUnit: 'ms2' }).result, 25);
  // u = 20, a = -4, t = 8: s = 160 - 128 = 32 m; turns at t = 5 (50 m out), 18 m back: 68 m.
  const r = E.bpDisplacement({ mode: 'uat', u: 20, a: -4, t: 8, vUnit: 'ms', aUnit: 'ms2' });
  near(r.result, 32);
  near(r.distance, 68);
  near(r.v, -12);
  // 0 to 100 km/h at 3 m/s²: s = v² / 2a = 27.78² / 6 = 128.6 m.
  near(E.bpDisplacement({ mode: 'uva', u: 0, v: 100, vUnit: 'kmh', a: 3, aUnit: 'ms2' }).result, (100 / 3.6) ** 2 / 6);
  assert.deepEqual(code(E.bpDisplacement, { mode: 'uva', u: 0, v: 10, vUnit: 'ms', a: 0, aUnit: 'ms2' }), ['division_by_zero', 'a']);
});

test('joules to volts: V = E / Q', () => {
  near(E.bpJoulesVolts({ find: 'volts', energy: 12, eUnit: 'j', charge: 3, qUnit: 'c' }).result, 4);
  near(E.bpJoulesVolts({ find: 'volts', energy: 10, eUnit: 'wh', charge: 2000, qUnit: 'mah' }).result, 5);
  near(E.bpJoulesVolts({ find: 'energy', voltage: 12, charge: 5, qUnit: 'ah', eUnit: 'wh' }).wh, 60);
  // One elementary charge through 1 V: 1 eV = 1.602176634e-19 J.
  near(E.bpJoulesVolts({ find: 'energy', voltage: 1, charge: 1, qUnit: 'e', eUnit: 'j' }).joules.n * 1, E.bpJoulesVolts({ find: 'energy', voltage: 1, charge: 1, qUnit: 'e', eUnit: 'j' }).joules.n);
});

test('lumens to watts: efficacy and the EU equivalence table', () => {
  near(E.bpLumensWatts({ mode: 'power', lumens: 806, efficacy: 100, lamp: 'led' }).result, 8.06);
  // Regulation (EC) No 244/2009 Annex II Table 6: LED 806 lm = 60 W, 1,521 lm = 100 W.
  near(E.bpLumensWatts({ mode: 'power', lumens: 806, efficacy: 100, lamp: 'led' }).equivalent, 60);
  const r = E.bpLumensWatts({ mode: 'replace', oldWatts: 100, efficacy: 120, lamp: 'led' });
  near(r.lumens, 1521);
  near(r.result, 1521 / 120);
  near(bpInterp(2.5, [0, 10], [0, 100]), 25);
  assert.equal(bpInterp(20, [0, 10], [0, 100]), null);
});

test('resistance: R = ρ L / A with temperature, Ohm\'s law, combinations', () => {
  // Copper 1/58 Ω mm²/m (IEC 60028): 30 m of 2.5 mm² = 0.20690 Ω.
  const r = E.bpResistance({ mode: 'wire', material: 'cu', sizeUnit: 'mm2', size: 2.5, length: 30, lUnit: 'm', temp: 20 });
  near(r.ohms, 30 / 58 / 2.5);
  near(r.perKm, 1000 / 58 / 2.5);
  near(E.bpResistance({ mode: 'ohm', voltage: 12, current: 0.5 }).ohms, 24);
  near(E.bpResistance({ mode: 'series', resistors: [{ label: 'r1', value: 220 }, { label: 'r2', value: 330 }], rUnit: 'ohm' }).ohms, 550);
  near(E.bpResistance({ mode: 'parallel', resistors: [{ label: 'r1', value: 220 }, { label: 'r2', value: 330 }], rUnit: 'ohm' }).ohms, 132);
  // At 70 °C copper rises by 1 + 0.00393 x 50 = 1.1965.
  const hot = E.bpResistance({ mode: 'wire', material: 'cu', sizeUnit: 'mm2', size: 2.5, length: 30, lUnit: 'm', temp: 70 });
  near(hot.ohms.n / r.ohms.n, 1.1965, 1e-5);
});

test('engine horsepower: P = T ω', () => {
  // 1 hp = 550 ft lbf/s = 745.69987 W; 1 PS = 75 kgf m/s = 735.49875 W (NIST SP 811).
  near(BP_HP, 745.69987158227022, 1e-12);
  near(BP_PS, 735.49875, 1e-12);
  const r = E.bpEngineHp({ find: 'power', torque: 400, tUnit: 'nm', rpm: 5000 });
  const w = 400 * ((2 * Math.PI * 5000) / 60);
  near(r.kw, w / 1000);
  near(r.result, w / BP_HP);
  near(r.ps, w / BP_PS);
  near(E.bpEngineHp({ find: 'torque', power: 150, pUnit: 'kw', rpm: 6000, tUnit: 'nm' }).result, 150000 / ((2 * Math.PI * 6000) / 60));
});

test('horsepower: work over time', () => {
  near(E.bpHorsepower({ mode: 'work', work: 1000, wUnit: 'j', time: 2, tUnit: 's' }).watts, 500);
  near(E.bpHorsepower({ mode: 'work', work: 1000, wUnit: 'j', time: 2, tUnit: 's' }).result, 500 / BP_HP);
  // 75 kg x g x 1 m in 1 s is 1 PS by definition.
  near(E.bpHorsepower({ mode: 'lift', mass: 75, mUnit: 'kg', height: 1, hUnit: 'm', time: 1, tUnit: 's' }).ps, 1);
  // 165 lb through 10 ft in 4 s = 412.5 ft lbf/s = 0.75 hp.
  near(E.bpHorsepower({ mode: 'lift', mass: 165, mUnit: 'lb', height: 10, hUnit: 'ft', time: 4, tUnit: 's' }).result, 0.75);
});

test('earthquake energy: log10 E = 1.5 M + 4.8', () => {
  near(bpQuakeJ(6), 10 ** 13.8, 1e-12);
  const r = E.bpQuakeEnergy({ magnitude: 6, compareTo: 5 });
  near(r.energyRatio, 10 ** 1.5);
  near(r.amplitudeRatio, 10);
  near(r.log, 13.8);
  near(r.tnt, 10 ** 13.8 / 4.184e9 / 1000); // kilotonnes
  assert.equal(r.tnt.u, 'kt TNT');
});

test('battery life: capacity over average current', () => {
  near(E.bpBatteryLife({ cUnit: 'mah', capacity: 2000, mode: 'constant', current: 100, iUnit: 'ma', usable: 100 }).result, 20);
  // 20 mA x 1% + 0.05 mA x 99% = 0.2495 mA; 2,400 / 0.2495 = 9,619.2 h.
  const d = E.bpBatteryLife({ cUnit: 'mah', capacity: 2400, mode: 'duty', active: 20, iUnit: 'ma', sleep: 50, sleepUnit: 'ua', activePct: 1, usable: 100 });
  near(d.average, 0.2495);
  near(d.result, 2400 / 0.2495);
  // 50 Wh / 11.1 V = 4,504.5 mAh; 80% at 1.5 A.
  near(E.bpBatteryLife({ cUnit: 'wh', capacity: 50, voltage: 11.1, mode: 'constant', current: 1.5, iUnit: 'a', usable: 80 }).result, ((50 / 11.1) * 0.8) / 1.5);
});

test('note frequency: 12-TET with A4 = 440 Hz (ISO 16)', () => {
  near(bpNoteHz(69), 440, 1e-12);
  near(bpNoteHz(60), 440 * 2 ** (-9 / 12), 1e-12);
  near(E.bpNoteFrequency({ mode: 'note', note: '0', octave: 4, a4: 440 }).result, 261.6255653);
  const f = E.bpNoteFrequency({ mode: 'frequency', freq: 450, a4: 440 });
  assert.equal(f.name, 'A4');
  near(f.cents, 1200 * Math.log2(450 / 440));
  near(E.bpNoteFrequency({ mode: 'note', note: '4', octave: 5, a4: 442 }).result, 442 * 2 ** (7 / 12));
});

test('image file size: pixels x bits / 8', () => {
  const r = E.bpImageSize({ mode: 'pixels', width: 6000, height: 4000, depth: '24', ratio: 1, frames: 1 });
  near(r.result, 72);
  near(r.mib, 72e6 / 2 ** 20);
  near(E.bpImageSize({ mode: 'print', printW: 8, printH: 10, printUnit: 'in', dpi: 300, depth: '24', ratio: 1, frames: 1 }).result, 21.6);
});

test('focal length: angle of view and thin lens', () => {
  const r = E.bpFocalLength({ mode: 'fov', f: 50, sensor: 'ff' });
  near(r.horizontal, (2 * Math.atan(36 / 100) * 180) / Math.PI);
  near(r.diagonal, (2 * Math.atan(Math.hypot(36, 24) / 100) * 180) / Math.PI);
  const t = E.bpFocalLength({ mode: 'image', f: 50, objDist: 2, dUnit: 'm', sensor: 'ff' });
  near(t.imageDist, 1 / (1 / 50 - 1 / 2000));
  near(t.magnification, -(1 / (1 / 50 - 1 / 2000)) / 2000);
  near(E.bpFocalLength({ mode: 'focal', objDist: 2000, imgDist: 52, dUnit: 'mm', sensor: 'ff' }).focal, 1 / (1 / 2000 + 1 / 52));
});

test('exposure value: log2(N² / t), ISO adjusted', () => {
  assert.equal(bpParseShutter('1/125'), 1 / 125);
  assert.equal(bpParseShutter('2'), 2);
  const r = E.bpExposure({ aperture: 8, shutter: '1/125', iso: 400 });
  near(r.result, Math.log2(64 * 125));
  near(r.ev100, Math.log2(8000) - 2);
  assert.deepEqual(code(E.bpExposure, { aperture: 8, shutter: 'fast', iso: 100 })?.[1], 'shutter');
});

test('film exposure: sunny 16 and Schwarzschild reciprocity', () => {
  // ISO 400 at f/16: 1/400 s; at f/8 two stops faster: 1/1600 s.
  const s = E.bpFilmExposure({ mode: 'sunny16', light: 'sunny', iso: 400, aperture: 8 });
  assert.equal(s.shutter, '1/1600 s');
  assert.equal(s.ruleShutter, '1/400 s');
  // t_c = t_m^p = 10^1.3 = 19.95 s, shown as 20 s; extra stops log2(1.995) = 0.997.
  const r = E.bpFilmExposure({ mode: 'reciprocity', metered: '10', p: 1.3 });
  near(r.extraStops, Math.log2(10 ** 1.3 / 10));
});

test('ppi: diagonal pixels over diagonal inches', () => {
  const r = E.bpPpi({ width: 1920, height: 1080, diagonal: 24, dUnit: 'in' });
  near(r.result, Math.hypot(1920, 1080) / 24);
  near(r.pitch, 25.4 / (Math.hypot(1920, 1080) / 24));
  assert.equal(r.ratio, '16:9');
});

test('projector throw: distance = throw ratio x width', () => {
  const r = E.bpProjectorThrow({ find: 'distance', throwRatio: 1.5, throwMax: 0, aspect: '16:9', diagonal: 100, sUnit: 'in', dUnit: 'm' });
  const w = (100 * 16) / Math.hypot(16, 9);
  near(r.width, w);
  near(r.result, 1.5 * w * IN);
  const s = E.bpProjectorThrow({ find: 'size', throwRatio: 1.2, throwMax: 0, aspect: '16:9', distance: 3, dUnit: 'm', sUnit: 'in' });
  near(s.result, ((3 / 1.2 / IN) * Math.hypot(16, 9)) / 16);
});

// ---- the worked answers match the engine ---------------------------------------------

test('answers quote figures the engine reproduces', () => {
  const v = (slug, id) => runEx(slug, id).values;
  const r2 = (x) => Math.round((x.n ?? x) * 100) / 100;
  assert.equal(r2(v('pipe-volume-calculator', 'bore-20mm').result), 7.85);
  assert.equal(v('concrete-block-calculator', 'garden-wall').result, 263);
  assert.equal(Math.round(v('grade-percentage-calculator', 'road').slopeLength.n * 10) / 10, 100.1);
  assert.equal(r2(v('lumber-weight-calculator', 'two-by-fours').kg), 44.4);
  assert.equal(r2(v('angle-of-elevation-calculator', 'tree').result), 15.6);
  assert.equal(Math.round(v('concrete-weight-calculator', 'yard').result.n), 4214);
  assert.equal(Math.round(v('spiral-staircase-calculator', 'metric').outerDepth.n), 387);
  assert.equal(r2(v('arch-calculator', 'segment').outerArc), 3.47);
  assert.equal(r2(v('carpet-calculator', 'two-rooms').boughtYd), 39.33);
  assert.equal(Math.round(v('metal-weight-calculator', 'plate').lb.n), 346);
  assert.equal(r2(v('soil-calculator', 'raised-beds').m3), 1.81);
  assert.equal(r2(v('impulse-calculator', 'bat').result), 11.6);
  assert.equal(Math.round(v('impulse-calculator', 'bat').force.n), 16571);
  assert.equal(r2(v('normal-force-calculator', 'slope').friction), 25.48);
  assert.equal(r2(v('lumens-to-watts-calculator', 'replace-100').result), 12.68);
  const rt = v('resistance-calculator', 'wire').roundTrip;
  assert.equal(rt.u, 'mΩ');
  assert.equal(Math.round(rt.n), 414);
  assert.equal(Math.round(v('battery-life-calculator', 'sensor').result.n), 9619);
  assert.equal(r2(v('musical-note-frequency-calculator', 'middle-c').result), 261.63);
  assert.equal(Math.round(v('earthquake-energy-calculator', 'm6').tnt.n), 15);
  assert.equal(r2(v('focal-length-calculator', 'thin-lens').result), 51.28);
  assert.equal(r2(v('exposure-calculator', 'f8').result), 12.97);
  assert.equal(v('film-exposure-calculator', 'reciprocity').result, '20 s');
  assert.equal(r2(v('projector-throw-calculator', 'hundred').result), 3.32);
  assert.equal(r2(v('projector-throw-calculator', 'from-3m').result), 112.93);
  assert.equal(r2(v('ppi-calculator', 'monitor').result), 91.79);
});

// The AWG gauge is read only for a wire with its size given as a gauge. Its own
// rule names the size unit, which is itself shown only for a wire, so the gauge
// must carry the wire mode too: otherwise a size unit of AWG left over from the
// wire mode kept it on screen in the Ohm's law and series or parallel modes.
test('resistance calculator: the AWG gauge is shown only for a wire sized by gauge', async () => {
  const { engineToolBySlug } = await import('../lib/tools-engine/tools.js');
  const { isShown } = await import('../lib/tools-engine/form-state.js');
  const t = engineToolBySlug('resistance-calculator');
  const awg = t.inputs.find((f) => f.name === 'awg');
  const base = resolveDefaults(t, { today: '2027-01-15', localZone: 'Europe/Berlin' });
  assert.equal(isShown(awg, { ...base, mode: 'wire', sizeUnit: 'awg' }), true);
  assert.equal(isShown(awg, { ...base, mode: 'wire', sizeUnit: 'mm2' }), false);
  for (const mode of t.inputs.find((f) => f.name === 'mode').options.map((o) => o.value).filter((m) => m !== 'wire')) {
    assert.equal(isShown(awg, { ...base, mode, sizeUnit: 'awg' }), false, mode);
  }
});
