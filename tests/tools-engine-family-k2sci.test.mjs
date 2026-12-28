// Family k2sci: values checked by hand against the cited references (SI
// definition of c, IAU astronomical unit, GRS 80 mean radius, NIST SP 811
// factors, EIA heat content, NFPA 291 flow formula, IAPWS-IF97 verification
// values, GIA reference weight, ASTM E11 sieves, EN 1011-2 and Ito Bessyo
// formulas, the ISO 273 table).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ENGINES, k2sSaturationPressure, K2S_SIEVES, K2S_ISO273, K2S_LY } from '../lib/tools-engine/families/k2sci/engines.js';
import { TOOLS, ART } from '../lib/tools-engine/families/k2sci/tools.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { checkTool } from '../lib/tools-engine/quality-gate.js';
import { exampleResults } from '../lib/tools-engine/examples.js';
import { readFileSync } from 'node:fs';
import { placeIndex } from '../lib/tools-engine/places.js';

const RAW = ENGINES.EVERYDAY;
const E = Object.fromEntries(Object.entries(RAW).map(([k, fn]) => [k, (input) => fn(input).values]));
const code = (fn, input) => {
  try { fn(input); } catch (e) { return [e.code, e.field]; }
  return null;
};
const near = (q, b, tol = 1e-6) => {
  const a = typeof q === 'object' && q !== null ? q.n : q;
  assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} vs ${b}`);
};
const finite = (v) => {
  for (const x of Object.values(v)) {
    const n = typeof x === 'object' && x !== null && 'n' in x ? x.n : x;
    if (typeof n === 'number') assert.ok(Number.isFinite(n), JSON.stringify(v));
  }
};

// The antipode calculator searches the place index, as on its page.
const places = placeIndex(JSON.parse(readFileSync(new URL('../public/toolkit/data/places.json', import.meta.url), 'utf8')));

test('k2sci: thirteen HOLD tools, batch 36, ids QS001 to QS013, art for each, gate passes', () => {
  const tools = TOOLS();
  assert.equal(tools.length, 13);
  assert.deepEqual(tools.map((t) => t.id), Array.from({ length: 13 }, (_, i) => `QS${String(i + 1).padStart(3, '0')}`));
  for (const t of tools) {
    assert.equal(t.status, 'HOLD');
    assert.equal(t.batch, 36);
    assert.equal(t.family, 'k2sci');
    assert.ok(RAW[t.fn], `${t.slug} engine`);
    assert.ok(ART[t.slug], `${t.slug} art`);
    assert.deepEqual(checkTool(engineToolBySlug(t.slug), t.needsPlaces ? { places } : {}).failed, [], t.slug);
  }
});

test('speed of light: 1 au = 499.005 s; Moon 384,400 km = 1.2822 s; fibre n 1.47', () => {
  const v = E.ksLight({ mode: 'time', distance: 1, dUnit: 'au', n: 1 });
  near(v.seconds, 149597870700 / 299792458); near(v.headline, 149597870700 / 299792458 / 60); assert.equal(v.headline.u, 'min');
  near(E.ksLight({ mode: 'time', distance: 384400, dUnit: 'km', n: 1 }).seconds, 384400000 / 299792458);
  const f = E.ksLight({ mode: 'time', distance: 1000, dUnit: 'km', n: 1.47 });
  near(f.seconds, (1e6 * 1.47) / 299792458); assert.equal(f.headline.u, 'ms'); near(f.speed, 299792.458 / 1.47);
  const y = E.ksLight({ mode: 'distance', time: 1, tUnit: 'yr', n: 1 });
  near(y.lightYears, 1); near(y.km, K2S_LY / 1000); near(K2S_LY, 9460730472580800);
});

test('antipode: Madrid 40.4168, -3.7038 → -40.4168, 176.2962; poles; 20,015.1 km', () => {
  const v = E.ksAntipode({ lat: 40.4168, lon: -3.7038 });
  near(v.latitude, -40.4168); near(v.longitude, 176.2962); assert.equal(v.latDms, '40° 25′ 0.5″ S'); assert.equal(v.lonDms, '176° 17′ 46.3″ E');
  near(v.distance, Math.PI * 6371.0088);
  const b = E.ksAntipode({ lat: 39.9042, lon: 116.4074 });
  near(b.latitude, -39.9042); near(b.longitude, -63.5926); assert.match(b.lonDms, /W$/);
  const p = E.ksAntipode({ lat: 90, lon: 0 });
  near(p.latitude, -90); near(p.longitude, 0);
  near(E.ksAntipode({ lat: 0, lon: 180 }).longitude, 0);
  assert.deepEqual(code(RAW.ksAntipode, { lat: 91, lon: 0 }), ['above_max', 'lat']);
});

test('doubling time: 1e5 → 8e5 in 72 h = 24 h; 1,000 → 64,000 in 120 min = 20 min', () => {
  const v = E.ksDoubling({ n0: 100000, n: 800000, time: 72, tUnit: 'h' });
  near(v.doubling, 24); near(v.generations, 3); near(v.rate, Math.log(8) / 72); near(v.perDay, 1); near(v.fold, 8);
  const b = E.ksDoubling({ n0: 1000, n: 64000, time: 120, tUnit: 'min' });
  near(b.doubling, 20); near(b.generations, 6); near(b.perDay, 72);
  near(E.ksDoubling({ n0: 2e5, n: 1.2e6, time: 48, tUnit: 'h' }).doubling, (48 * Math.LN2) / Math.log(6));
  assert.deepEqual(code(RAW.ksDoubling, { n0: 10, n: 10, time: 1, tUnit: 'h' }), ['below_min', 'n']);
});

test('countersink: 90°, 10 on 5.5 mm = 2.25 mm deep, tip 5 mm; 82°, 0.5 on 0.25 in = 0.1438 in', () => {
  const v = E.ksCountersink({ unit: 'mm', angle: 90, diameter: 10, hole: 5.5 });
  near(v.depth, 2.25); near(v.fromTip, 5); near(v.other, 2.25 / 25.4); near(v.wall, Math.hypot(2.25, 2.25));
  const i = E.ksCountersink({ unit: 'in', angle: 82, diameter: 0.5, hole: 0.25 });
  near(i.depth, 0.125 / Math.tan((41 * Math.PI) / 180)); near(i.depth, 0.1438, 1e-3);
  near(E.ksCountersink({ unit: 'mm', angle: 120, diameter: 8, hole: 0 }).depth, 4 / Math.tan(Math.PI / 3));
  assert.deepEqual(code(RAW.ksCountersink, { unit: 'mm', angle: 90, diameter: 5, hole: 5 }), ['above_max', 'hole']);
});

test('natural gas: 1 ccf at 1,037 Btu/ft³ = 1.037 therm = 30.39 kWh; m³ with a correction factor; kWh back', () => {
  const v = E.ksNatGas({ value: 1, from: 'ccf', hvUnit: 'btuft3', hv: 1037, correction: 1 });
  near(v.therm, 1.037); near(v.mmbtu, 0.1037); near(v.kwh, (103700 * 1055.05585262) / 3.6e6); near(v.ft3, 100); near(v.m3, 2.8316846592);
  near(v.btuPerFt3, 1037); near((1037 * 1055.05585262) / 0.028316846592 / 1e6, 38.64, 1e-3);
  const m = E.ksNatGas({ value: 120, from: 'm3', hvUnit: 'mjm3', hv: 39.5, correction: 1.02264 });
  near(m.kwh, (120 * 1.02264 * 39.5) / 3.6); near(m.m3, 120);
  const k = E.ksNatGas({ value: 1000, from: 'kwh', hvUnit: 'btuft3', hv: 1037, correction: 1 });
  near(k.ft3, (3.6e9 / 1055.05585262) / 1037); near(k.kwh, 1000);
  near(E.ksNatGas({ value: 1, from: 'therm', hvUnit: 'btuft3', hv: 1000, correction: 1 }).ccf, 1);
});

test('PSI to GPM (NFPA 291): 2.5 in, c 0.9, 20 psi = 750.4 gpm; 1/2 in at 50 psi = 51.15 gpm; inverse', () => {
  const v = E.ksPsiGpm({ mode: 'flow', pUnit: 'psi', pressure: 20, dUnit: 'in', diameter: 2.5, cd: 0.9 });
  near(v.gpm, 29.83 * 0.9 * 6.25 * Math.sqrt(20)); near(v.lpm, v.gpm.n * 3.785411784);
  near(E.ksPsiGpm({ mode: 'flow', pUnit: 'psi', pressure: 50, dUnit: 'in', diameter: 0.5, cd: 0.97 }).gpm, 51.15, 1e-3);
  const p = E.ksPsiGpm({ mode: 'pressure', flow: 1000, dUnit: 'in', diameter: 2.5, cd: 0.9 });
  near(p.psi, (1000 / (29.83 * 0.9 * 6.25)) ** 2);
  near(E.ksPsiGpm({ mode: 'flow', pUnit: 'bar', pressure: 1, dUnit: 'mm', diameter: 25.4, cd: 1 }).gpm, 29.83 * Math.sqrt(100 / 6.894757293168));
});

test('the answer leads: pressure for a flow, gas volume from kWh, diameter from carats (audit of 28 December 2026)', () => {
  // Asked for the pressure, the page used to lead with the flow typed in.
  const need = exampleResults(engineToolBySlug('psi-to-gpm-calculator')).find((e) => e.id === 'need');
  assert.equal(need.resultText, 'Pressure in psi: 35.52 psi');
  // Converting 1,000 kWh back to gas, it led with the 1,000 kWh typed in.
  const back = exampleResults(engineToolBySlug('natural-gas-converter')).find((e) => e.id === 'kwh');
  assert.equal(back.resultText, 'Cubic feet: 3,290.4 ft³');
  // Other modes keep their headline.
  assert.match(exampleResults(engineToolBySlug('psi-to-gpm-calculator')).find((e) => e.id === 'hydrant').resultText, /^Flow: 750.4 gpm$/);
  assert.match(exampleResults(engineToolBySlug('natural-gas-converter')).find((e) => e.id === 'ccf').resultText, /^Energy in kWh: 30.39 kWh$/);
  // Diameter from a carat weight: the diameter leads (8.23 mm for 2 ct), not the 2 ct typed in.
  const ex = exampleResults(engineToolBySlug('diamond-carat-calculator'));
  assert.equal(ex.find((e) => e.id === 'size').resultText, 'Diameter: 8.23 mm');
  assert.equal(ex.find((e) => e.id === 'one').resultText, 'Carat weight: 1.03 ct');
});

test('vapour pressure (IAPWS-IF97 verification): 300 K 3.536589 kPa, 500 K 2.638898 MPa, 600 K 12.34431 MPa', () => {
  near(k2sSaturationPressure(300), 0.353658941e-2, 1e-8);
  near(k2sSaturationPressure(500), 0.263889776e1, 1e-8);
  near(k2sSaturationPressure(600), 0.123443146e2, 1e-8);
  const v = E.ksVaporPressure({ tUnit: 'C', temp: 20, rh: 50 });
  near(v.kpa, 2.3392, 1e-4); near(v.actual, v.kpa.n / 2); near(v.mmHg, v.kpa.n / 0.133322387415);
  near(E.ksVaporPressure({ tUnit: 'C', temp: 100 }).kpa, 101.418, 1e-5);
  near(E.ksVaporPressure({ tUnit: 'F', temp: 86 }).kpa, E.ksVaporPressure({ tUnit: 'C', temp: 30 }).kpa.n);
  near(E.ksVaporPressure({ tUnit: 'K', temp: 313.15 }).kpa, 7.3849, 1e-4);
  assert.deepEqual(code(RAW.ksVaporPressure, { tUnit: 'C', temp: -5 }), ['below_min', 'temp']);
  assert.deepEqual(code(RAW.ksVaporPressure, { tUnit: 'C', temp: 380 }), ['above_max', 'temp']);
});

test('capacitor: 1,000 µF at 50 V = 1.25 J, 0.05 C; 100 F at 2.7 V = 364.5 J, 314.5 J to 1 V', () => {
  const v = E.ksCapEnergy({ c: 1000, cUnit: 'uF', v: 50, vMin: 0 });
  near(v.energy, 1.25); near(v.charge, 0.05); near(v.wh, 1.25 / 3600); near(v.usablePct, 100);
  const s = E.ksCapEnergy({ c: 100, cUnit: 'F', v: 2.7, vMin: 1 });
  near(s.energy, 364.5); near(s.usable, 314.5); near(s.wh, 364.5 / 3600); near(s.mah, 270 / 3.6);
  near(E.ksCapEnergy({ c: 10, cUnit: 'nF', v: 100 }).energy, 5e-5);
  assert.deepEqual(code(RAW.ksCapEnergy, { c: 1, cUnit: 'F', v: 2, vMin: 2 }), ['above_max', 'vMin']);
});

test('diamond: 6.5² x 4.0 x 0.0061 = 1.0309 ct; GIA reference 6.5³ x 0.003592 = 0.9865 ct; 1 ct = 6.53 mm', () => {
  const v = E.ksDiamond({ mode: 'size', diameter: 6.5, depth: 4 });
  near(v.carat, 1.0309); near(v.grams, 0.20618); near(v.reference, 0.986453); near(v.depthPct, (4 / 6.5) * 100); assert.equal(v.points, 103);
  near(E.ksDiamond({ mode: 'size', diameter: 5.2, depth: 3.2 }).carat, 5.2 ** 2 * 3.2 * 0.0061);
  const c = E.ksDiamond({ mode: 'carat', carat: 1 });
  near(c.diameter, (1 / 0.003592) ** (1 / 3)); near(c.diameter, 6.53, 1e-3); assert.equal(c.depthPct, null);
  near(E.ksDiamond({ mode: 'carat', carat: 2 }).diameter, (2 / 0.003592) ** (1 / 3));
});

test('diamond fancy shapes: International Gem Society factors x the SG of diamond, 3.515', () => {
  // Hand values from the IGS formulas: length x width x depth x SG x factor (mm).
  const sg = 3.515;
  const cases = { pear: 0.0018, heart: 0.0021, marquise: 0.0017, triangle: 0.0018, rectStep: 0.0025, rectCutCorners: 0.0026 };
  for (const [shape, k] of Object.entries(cases)) {
    const v = E.ksDiamond({ mode: 'size', shape, length: 9, width: 6, depth: 3.6 });
    near(v.carat, 9 * 6 * 3.6 * sg * k, 1e-9); near(v.grams, 9 * 6 * 3.6 * sg * k * 0.2, 1e-9);
    assert.equal(v.points, Math.round(9 * 6 * 3.6 * sg * k * 100)); near(v.lw, 1.5);
    assert.equal(v.diameter, null); assert.equal(v.reference, null);
  }
  // The rectangular cushion squares the average of length and width.
  near(E.ksDiamond({ mode: 'size', shape: 'rectCushion', length: 7, width: 6, depth: 4.3 }).carat, 6.5 ** 2 * 4.3 * sg * 0.0022, 1e-9);
  // The worked answer: a pear 9 x 6 x 3.6 mm is 1.23 ct.
  near(E.ksDiamond({ mode: 'size', shape: 'pear', length: 9, width: 6, depth: 3.6 }).carat, 1.23, 0.005);
  // The round brilliant keeps its own formula; ovals and square shapes are not offered.
  near(E.ksDiamond({ mode: 'size', shape: 'round', diameter: 6.5, depth: 4 }).carat, 1.0309);
  assert.deepEqual(code(RAW.ksDiamond, { mode: 'size', shape: 'oval', length: 8, width: 6, depth: 3.7 }), ['invalid_option', 'shape']);
  assert.deepEqual(code(RAW.ksDiamond, { mode: 'size', shape: 'pear', length: 0.1, width: 6, depth: 3.6 }), ['below_min', 'length']);
  const t = TOOLS().find((x) => x.slug === 'diamond-carat-calculator');
  assert.deepEqual(t.inputs.find((f) => f.name === 'shape').options.map((o) => o.value), ['round', 'pear', 'heart', 'marquise', 'triangle', 'rectStep', 'rectCutCorners', 'rectCushion']);
  assert.ok(t.sources.some((x) => x.url === 'https://www.gemsociety.org/article/estimating-gem-weight/'));
  assert.match(t.answer, /9 x 6 x 3\.6 x 3\.515 x 0\.0018 = 1\.23 ct/);
});

test('mesh to micron: No. 200 = 75 µm, No. 4 = 4,750 µm; 100 µm is nearest No. 140 and held by No. 170', () => {
  assert.equal(K2S_SIEVES.length, 32);
  const v = E.ksMesh({ mode: 'mesh', mesh: '200' });
  near(v.micron, 75); near(v.mm, 0.075); assert.equal(v.coarser, 170); assert.equal(v.finer, 230); assert.equal(v.table.length, 32);
  const c = E.ksMesh({ mode: 'mesh', mesh: '4' });
  near(c.micron, 4750); assert.equal(c.coarser, null);
  const p = E.ksMesh({ mode: 'micron', micron: 100 });
  assert.equal(p.mesh, 140); assert.equal(p.stops, 170);
  assert.equal(E.ksMesh({ mode: 'mesh', mesh: '635' }).finer, null);
  assert.deepEqual(code(RAW.ksMesh, { mode: 'mesh', mesh: '9' }), ['invalid_option', 'mesh']);
  // Every step is about the fourth root of two.
  for (let i = 1; i < K2S_SIEVES.length; i += 1) assert.ok(K2S_SIEVES[i - 1][1] / K2S_SIEVES[i][1] > 1.1);
});

test('carbon equivalent: 0.20 C, 1.0 Mn, 0.1 Cr, 0.05 Mo, 0.1 Ni, 0.1 Cu = 0.41; Pcm 0.2733; CET 0.3175', () => {
  const v = E.ksCarbonEq({ c: 0.2, mn: 1, si: 0.25, cr: 0.1, mo: 0.05, v: 0, ni: 0.1, cu: 0.1, b: 0 });
  near(v.ce, 0.41); near(v.pcm, 0.2 + 0.25 / 30 + 1.2 / 20 + 0.1 / 60 + 0.05 / 15); near(v.cet, 0.2 + 1.05 / 10 + 0.2 / 20 + 0.1 / 40);
  const p = E.ksCarbonEq({ c: 0.45, mn: 0.75, si: 0.2, cr: 0, mo: 0, v: 0, ni: 0, cu: 0, b: 0 });
  near(p.ce, 0.575); near(p.alloy, 0.125);
  near(E.ksCarbonEq({ c: 0.1, mn: 0, b: 0.002 }).pcm, 0.11);
});

test('clearance holes (ISO 273): M8 8.4 / 9 / 10; M3 3.2 / 3.4 / 3.6; M36 37 / 39 / 42', () => {
  const v = E.ksClearance({ size: '8', fit: 'medium' });
  near(v.hole, 9); near(v.fine, 8.4); near(v.coarse, 10); near(v.play, 1); near(v.perSide, 0.5);
  near(E.ksClearance({ size: '3', fit: 'fine' }).hole, 3.2);
  near(E.ksClearance({ size: '20', fit: 'coarse' }).hole, 24);
  near(E.ksClearance({ size: '1.6', fit: 'coarse' }).hole, 2);
  assert.deepEqual(K2S_ISO273[36], [37, 39, 42]);
  assert.deepEqual(code(RAW.ksClearance, { size: '9', fit: 'medium' }), ['invalid_option', 'size']);
});

test('container: 5.9 x 2.35 x 2.39 m with 0.6 x 0.4 x 0.4 boxes = 9 x 5 x 5 = 225; weight limit 133', () => {
  const v = E.ksContainer({ unit: 'm', cl: 5.9, cw: 2.35, ch: 2.39, payload: 20000, bl: 0.6, bw: 0.4, bh: 0.4, boxWeight: 15, upright: 'yes' });
  assert.equal(v.boxes, 225); assert.equal(v.perLayer, 45); assert.equal(v.layers, 5); assert.equal(v.limit, 'space'); near(v.weight, 3375);
  near(v.fill, (225 * 0.096 / (5.9 * 2.35 * 2.39)) * 100);
  const h = E.ksContainer({ unit: 'm', cl: 5.9, cw: 2.35, ch: 2.39, payload: 20000, bl: 0.5, bw: 0.5, bh: 0.5, boxWeight: 150, upright: 'no' });
  assert.equal(h.bySpace, 11 * 4 * 4); assert.equal(h.byWeight, 133); assert.equal(h.boxes, 133); assert.equal(h.limit, 'weight');
  // A tall box laid on its side fits only when turning is allowed.
  const up = E.ksContainer({ unit: 'm', cl: 3, cw: 2, ch: 1, payload: 1000, bl: 1, bw: 1, bh: 1.5, boxWeight: 0, upright: 'yes' });
  assert.equal(up.boxes, 0); finite(up);
  assert.equal(E.ksContainer({ unit: 'm', cl: 3, cw: 2, ch: 1, payload: 1000, bl: 1, bw: 1, bh: 1.5, boxWeight: 0, upright: 'no' }).boxes, 4);
});
