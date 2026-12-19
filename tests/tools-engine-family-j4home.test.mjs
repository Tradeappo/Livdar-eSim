// Family j4home: values checked by hand against the cited references
// (NIST SP 811 conversion factors, King Arthur Baking baker's percentages,
// NIST WebBook Henry's law constants for CO2, IUPAC atomic weights, the SI
// definition of the lux, SMPTE EG 18 viewing angle, Ian's Shoelace Site
// length formulas).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ENGINES, j4hResidualCo2 } from '../lib/tools-engine/families/j4home/engines.js';
import { TOOLS, ART } from '../lib/tools-engine/families/j4home/tools.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { checkTool } from '../lib/tools-engine/quality-gate.js';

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

test('j4home: fourteen HOLD tools, batch 34, ids QK001 to QK014, art for each', () => {
  const tools = TOOLS();
  assert.equal(tools.length, 14);
  assert.deepEqual(tools.map((t) => t.id), Array.from({ length: 14 }, (_, i) => `QK${String(i + 1).padStart(3, '0')}`));
  for (const t of tools) {
    assert.equal(t.status, 'HOLD');
    assert.equal(t.batch, 34);
    assert.equal(t.family, 'j4home');
    assert.ok(RAW[t.fn], `${t.slug} engine`);
    assert.ok(ART[t.slug], `${t.slug} art`);
    assert.deepEqual(checkTool(engineToolBySlug(t.slug)).failed, [], t.slug);
  }
});

test('pizza party: 12 x 3 slices / 8 = 4.5, so 5 pizzas; 14 in pizza = π 7² = 153.94 in²', () => {
  const v = E.hkPizzaParty({ people: 12, slices: 3, perPizza: 8, extraPct: 0, unit: 'in', diameter: 14 });
  assert.equal(v.pizzas, 5); assert.equal(v.slicesOrdered, 40); near(v.leftover, 4);
  near(v.areaEach, Math.PI * 49); near(v.areaPerPerson, (Math.PI * 49 * 5) / 12);
  assert.equal(v.areaEach.u, 'in²');
  // 30 x 2.5 x 1.1 = 82.5 slices, 82.5 / 8 = 10.3 so 11 pizzas.
  const w = E.hkPizzaParty({ people: 30, slices: 2.5, perPizza: 8, extraPct: 10, unit: 'cm', diameter: 35 });
  assert.equal(w.pizzas, 11); near(w.slicesWanted, 82.5); assert.equal(w.areaEach.u, 'cm²');
  // Exactly whole: 16 slices need 2 pizzas, not 3.
  assert.equal(E.hkPizzaParty({ people: 8, slices: 2, perPizza: 8, extraPct: 0, unit: 'in', diameter: 12 }).pizzas, 2);
  assert.deepEqual(code(RAW.hkPizzaParty, { people: 0, slices: 2, perPizza: 8, extraPct: 0, unit: 'in', diameter: 12 }), ['below_min', 'people']);
  assert.deepEqual(code(RAW.hkPizzaParty, { people: 2, slices: 2, perPizza: 8, extraPct: 0, unit: 'ft', diameter: 12 }), ['invalid_option', 'unit']);
});

test('taco bar: 20 x 3 x 1.1 = 66 tortillas; 2 oz each = 8.25 lb cooked, / 0.75 = 11 lb raw', () => {
  const v = E.hkTacoBar({ guests: 20, tacos: 3, extraPct: 10, unit: 'us', meat: 2, cheese: 0.5, toppings: 0.5, lossPct: 25, packSize: 10 });
  assert.equal(v.tortillas, 66); assert.equal(v.packs, 7);
  near(v.cookedMeat, 8.25); near(v.rawMeat, 11); near(v.cheese, 33 / 16);
  assert.equal(v.rawMeat.u, 'lb');
  const m = E.hkTacoBar({ guests: 20, tacos: 3, extraPct: 10, unit: 'metric', meat: 55, cheese: 15, toppings: 15, lossPct: 25, packSize: 10 });
  near(m.cookedMeat, 3.63); near(m.rawMeat, 4.84); assert.equal(m.cookedMeat.u, 'kg');
  near(E.hkTacoBar({ guests: 1, tacos: 1, extraPct: 0, unit: 'us', meat: 0, cheese: 0, toppings: 0, lossPct: 0, packSize: 1 }).rawMeat, 0);
});

test('sourdough: 900 g at 75% water and 2% salt = 508.47 g flour; 20% starter at 100% hydration', () => {
  const v = E.hkSourdough({ basis: 'dough', dough: 900, hydration: 75, starterPct: 20, starterHydration: 100, saltPct: 2 });
  const F = 900 / 1.77;
  near(v.totalFlour, F); near(v.starter, 0.2 * F); near(v.addFlour, F - 0.1 * F); near(v.addWater, 0.75 * F - 0.1 * F); near(v.salt, 0.02 * F);
  near(v.totalDough, 900);
  // Flour basis: 1000 g, 70%, 15% starter at 100% = 150 g starter, add 925 g flour and 625 g water.
  const w = E.hkSourdough({ basis: 'flour', flour: 1000, hydration: 70, starterPct: 15, starterHydration: 100, saltPct: 2 });
  near(w.addFlour, 925); near(w.addWater, 625); near(w.starter, 150); near(w.totalDough, 1720);
  // A starter carrying more water than the dough allows is refused.
  assert.deepEqual(code(RAW.hkSourdough, { basis: 'flour', flour: 500, hydration: 50, starterPct: 100, starterHydration: 200, saltPct: 2 }), ['above_max', 'starterPct']);
});

test('priming sugar: residual CO2 by Henry\'s law, 4 CO2 per sucrose, 2 per glucose', () => {
  // kH(20 °C) = 0.034 exp(2400 (1/293.15 - 1/298.15)) mol/(kg bar), x 1.01325 bar x 22.414 L/mol.
  const kH = 0.034 * Math.exp(2400 * (1 / 293.15 - 1 / 298.15));
  near(j4hResidualCo2(20), kH * 1.01325 * 22.414);
  const v = E.hkPrimingSugar({ volume: 20, volUnit: 'L', tempUnit: 'C', tempC: 20, target: 2.4, sugar: 'sucrose' });
  const mol = (2.4 - kH * 1.01325 * 22.414) / 22.414;
  near(v.grams, (mol / 4) * 342.297 * 20); near(v.grams, 115.62, 1e-4);
  near(v.dextrose, (mol / 2) * 198.171 * 20);
  // 5 US gal at 65 °F to 2.5 volumes with corn sugar: about 131.5 g.
  near(E.hkPrimingSugar({ volume: 5, volUnit: 'gal', tempUnit: 'F', tempF: 65, target: 2.5, sugar: 'dextrose' }).grams, 131.51, 1e-4);
  assert.deepEqual(code(RAW.hkPrimingSugar, { volume: 20, volUnit: 'L', tempUnit: 'C', tempC: 0, target: 1, sugar: 'sucrose' }), ['below_min', 'target']);
});

test('plant spacing: 10 x 4 ft at 12 in = 40 square, 47 offset, 27 in 18 in rows', () => {
  const v = E.hkPlantSpacing({ unit: 'us', length: 10, width: 4, spacing: 12, rowSpacing: 18 });
  assert.equal(v.square, 40); assert.equal(v.triangle, 47); assert.equal(v.rows, 27);
  near(v.triangleDensity, 2 / Math.sqrt(3)); assert.equal(v.area.u, 'ft²');
  const m = E.hkPlantSpacing({ unit: 'metric', length: 3, width: 1.2, spacing: 30, rowSpacing: 45 });
  assert.equal(m.square, 40); near(m.squareDensity, 1e4 / 900);
});

test('quilt: 5 x 6 blocks of 12 in, 2 in sashing, 4 in border = 76 x 90 in; backing 5.5 yd', () => {
  const v = E.hkQuilt({ unit: 'in', across: 5, down: 6, block: 12, sashing: 2, border: 4, overhang: 4, fabricWidth: 42 });
  near(v.width, 76); near(v.length, 90); near(v.backingWidth, 84); near(v.backingLength, 98);
  assert.equal(v.panels, 2); assert.equal(v.seams, 'vertical'); near(v.fabric, 196 / 36); near(v.buy, 5.5);
  const m = E.hkQuilt({ unit: 'cm', across: 5, down: 6, block: 30, sashing: 5, border: 10, overhang: 10, fabricWidth: 107 });
  near(m.width, 190); near(m.length, 225); near(m.buy, 4.9);
});

test('quilt binding: 2 x (76 + 90) + 10 = 342 in, 9 strips of 42 in, 22.5 in = 5/8 yd', () => {
  const v = E.hkQuiltBinding({ unit: 'in', width: 76, length: 90, stripWidth: 2.5, fabricWidth: 42, extra: 10 });
  assert.equal(v.strips, 9); near(v.needed, 342); near(v.buy, 0.625);
  const m = E.hkQuiltBinding({ unit: 'cm', width: 190, length: 225, stripWidth: 6.5, fabricWidth: 107, extra: 25 });
  assert.equal(m.strips, 8); near(m.fabric, 0.52); near(m.buy, 0.6);
});

test('tablecloth: table + 2 x drop; 72 x 36 in with 8 in = 88 x 52 in = 223.52 x 132.08 cm', () => {
  const v = E.hkTablecloth({ shape: 'rect', unit: 'in', length: 72, width: 36, diameter: 48, drop: 8 });
  near(v.clothLength, 88); near(v.clothWidth, 52); near(v.otherLength, 223.52); near(v.otherWidth, 132.08);
  const r = E.hkTablecloth({ shape: 'round', unit: 'in', length: 72, width: 36, diameter: 48, drop: 10 });
  near(r.clothLength, 68); near(r.clothWidth, 68);
});

test('rug: room minus two borders, table plus two reaches', () => {
  const v = E.hkRugSize({ mode: 'room', unit: 'ft', length: 14, width: 12, border: 1.5, chairSpace: 2 });
  near(v.rugLength, 11); near(v.rugWidth, 9); near(v.share, (99 / 168) * 100); near(v.otherLength, 11 * 0.3048);
  const t = E.hkRugSize({ mode: 'table', unit: 'ft', length: 6, width: 3.5, border: 1.5, chairSpace: 2 });
  near(t.rugLength, 10); near(t.rugWidth, 7.5); assert.equal(t.share, null);
  assert.deepEqual(code(RAW.hkRugSize, { mode: 'room', unit: 'ft', length: 2, width: 2, border: 1, chairSpace: 2 }), ['above_max', 'border']);
});

test('wainscoting: 144 in wall, 3.5 in stiles, 24 in target = 5 panels of 24.6 in', () => {
  const v = E.hkWainscoting({ unit: 'in', wall: 144, height: 36, stile: 3.5, panel: 24 });
  assert.equal(v.panels, 5); assert.equal(v.stiles, 6); near(v.panelWidth, 24.6); near(v.centres, 28.1); near(v.area, 36); near(v.rails, 24);
  near(E.hkWainscoting({ unit: 'cm', wall: 366, height: 91, stile: 9, panel: 60 }).panelWidth, 62.4);
  assert.deepEqual(code(RAW.hkWainscoting, { unit: 'in', wall: 10, height: 36, stile: 5, panel: 24 }), ['above_max', 'stile']);
});

test('recessed lighting: 20 m² x 300 lx = 6,000 lm, 8 lights of 800 lm, a 3 x 3 grid at 360 lx', () => {
  const v = E.hkRecessedLighting({ unit: 'metric', length: 5, width: 4, target: 300, lumens: 800, utilisation: 100 });
  assert.equal(v.fixtures, 8); assert.equal(v.gridFixtures, 9); assert.equal(v.rows, 3); assert.equal(v.cols, 3);
  near(v.spacingLength, 5 / 3); near(v.spacingWidth, 4 / 3); near(v.wallLength, 5 / 6); near(v.achieved, 360);
  const u = E.hkRecessedLighting({ unit: 'us', length: 16, width: 13, target: 30, lumens: 800, utilisation: 100 });
  assert.equal(u.fixtures, 8); near(u.lumensNeeded, 6240); near(u.achieved, 7200 / 208);
});

test('TV mounting height: 55 in 16:9 is 26.96 in tall; centre at 42 in', () => {
  const h = (55 * 9) / Math.hypot(16, 9);
  const v = E.hkTvMountHeight({ diagonal: 55, aspect: '16:9', unit: 'in', eyeHeight: 42 });
  near(v.screenHeight, h); near(v.bottom, 42 - h / 2); near(v.top, 42 + h / 2); near(v.centreOther, 106.68);
  const c = E.hkTvMountHeight({ diagonal: 65, aspect: '16:9', unit: 'cm', eyeHeight: 107 });
  near(c.screenHeight, ((65 * 9) / Math.hypot(16, 9)) * 2.54);
  assert.deepEqual(code(RAW.hkTvMountHeight, { diagonal: 120, aspect: '16:9', unit: 'in', eyeHeight: 20 }), ['below_min', 'eyeHeight']);
});

test('TV distance: width / (2 tan 15°) for 30°, pixel limit at 1 arcminute', () => {
  const w = (65 * 16) / Math.hypot(16, 9);
  const v = E.hkTvDistance({ mode: 'distance', diagonal: 65, dUnit: 'ft', distance: 9, aspect: '16:9', resolution: '2160' });
  near(v.smpte, w / (2 * Math.tan((15 * Math.PI) / 180)) / 12);
  near(v.thx, w / (2 * Math.tan((20 * Math.PI) / 180)) / 12);
  near(v.pixel, (w / 3840 / Math.tan(Math.PI / 10800)) / 12);
  const s = E.hkTvDistance({ mode: 'size', diagonal: 65, dUnit: 'ft', distance: 9, aspect: '16:9', resolution: '2160' });
  near(s.smpte, (108 * 2 * Math.tan((15 * Math.PI) / 180) * Math.hypot(16, 9)) / 16);
});

test('shoelace: Fieggen formulas for 6 pairs, H 40 mm, V 20 mm, L 250 mm', () => {
  const d = Math.hypot(40, 20);
  const v = E.hkShoelace({ unit: 'mm', pairs: 6, h: 40, v: 20, end: 250, method: 'criss' });
  near(v.criss, (40 + d * 5 + 250) * 2); near(v.bar, (40 * 3 + 20 * 5 + 250) * 2);
  near(v.european, 40 * 6 + (d + 250) * 2 + Math.hypot(40, 40) * 4);
  near(v.length, v.criss.n);
  near(E.hkShoelace({ unit: 'in', pairs: 8, h: 1.6, v: 0.8, end: 10, method: 'bar' }).length, 44);
});

test('j4home: edges stay finite and never throw anything but input errors', () => {
  for (const t of TOOLS()) {
    const base = Object.fromEntries(t.inputs.map((f) => [f.name, f.default]));
    finite(RAW[t.fn](base).values);
    for (const f of t.inputs.filter((x) => x.type === 'number' || x.type === 'integer')) {
      for (const v of [f.min, f.max, 1e12]) {
        if (typeof v !== 'number') continue;
        try { finite(RAW[t.fn]({ ...base, [f.name]: v }).values); } catch (e) { assert.ok(e.code, `${t.slug} ${f.name}=${v}: ${e.message}`); }
      }
    }
  }
});
