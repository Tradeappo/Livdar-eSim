// Family k2home: values checked by hand against the cited references
// (NIST SP 811 conversion factors, the field capacity formula of ASABE EP496,
// Archery 360 draw length, The Popcorn Board yield, C. D. H. Williams' egg
// formula, the U.S. Standard Atmosphere and the Antoine equation for water).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ENGINES, K2H_EGG_KAPPA_MIN, k2hBoilingPoint, K2H_GALFT2_LM2 } from '../lib/tools-engine/families/k2home/engines.js';
import { TOOLS, ART } from '../lib/tools-engine/families/k2home/tools.js';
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

test('k2home: fifteen HOLD tools, batch 36, ids QR001 to QR015, art for each, gate passes', () => {
  const tools = TOOLS(() => ({ name: 'currency', type: 'select', default: 'EUR', options: [] }));
  assert.equal(tools.length, 15);
  assert.deepEqual(tools.map((t) => t.id), Array.from({ length: 15 }, (_, i) => `QR${String(i + 1).padStart(3, '0')}`));
  for (const t of tools) {
    assert.equal(t.status, 'HOLD');
    assert.equal(t.batch, 36);
    assert.equal(t.family, 'k2home');
    assert.ok(RAW[t.fn], `${t.slug} engine`);
    assert.ok(ART[t.slug], `${t.slug} art`);
    assert.deepEqual(checkTool(engineToolBySlug(t.slug)).failed, [], t.slug);
  }
});

test('acres per hour: 6 mph x 30 ft / 8.25 = 21.82 ac/h, 80% = 17.45; metric 10 km/h x 9 m / 10 = 9 ha/h', () => {
  const v = E.khAcresPerHour({ unit: 'us', speed: 6, width: 30, efficiency: 80, area: 160 });
  near(v.theoretical, 180 / 8.25); near(v.rate, 144 / 8.25); near(v.hours, 160 / (144 / 8.25));
  near(v.other, (144 / 8.25) * 0.40468564224); assert.equal(v.rate.u, 'ac/h');
  const m = E.khAcresPerHour({ unit: 'metric', speed: 10, width: 9, efficiency: 70, area: 65 });
  near(m.theoretical, 9); near(m.rate, 6.3); near(m.hours, 65 / 6.3); assert.equal(m.rate.u, 'ha/h');
  near(E.khAcresPerHour({ unit: 'us', speed: 5.5, width: 40, efficiency: 78, area: 0 }).rate, (5.5 * 40 * 0.78) / 8.25);
  assert.deepEqual(code(RAW.khAcresPerHour, { unit: 'us', speed: 0, width: 30, efficiency: 80, area: 1 }), ['below_min', 'speed']);
});

test('pond: 10 x 8 x 2 ft = 160 ft³ = 1,196.9 gal; liner 16 x 14 ft; round 2.5 m pond', () => {
  const v = E.khPond({ unit: 'ft', shape: 'rect', length: 10, width: 8, depth: 2, overlap: 1, turnover: 2 });
  near(v.cubic, 160); near(v.volume, (160 * 1728) / 231); near(v.linerLength, 16); near(v.linerWidth, 14); near(v.linerArea, 224);
  near(v.pump, (160 * 1728) / 231 / 2); near(v.other, ((160 * 1728) / 231) * 3.785411784);
  const r = E.khPond({ unit: 'm', shape: 'round', length: 2.5, depth: 0.6, overlap: 0.3, turnover: 1 });
  near(r.cubic, Math.PI * 1.25 ** 2 * 0.6); near(r.volume, Math.PI * 1.25 ** 2 * 600); near(r.linerLength, 4.3); near(r.linerWidth, 4.3);
  const o = E.khPond({ unit: 'm', shape: 'oval', length: 4, width: 2, depth: 1, overlap: 0, turnover: 2 });
  near(o.surface, Math.PI * 2); finite(o);
});

test('draw length: span / 2.5; 70 in = 28 in; 73 in = 29.2 in, 29 to the half inch; 185 cm = 74 cm', () => {
  const v = E.khDrawLength({ unit: 'in', span: 70 });
  near(v.draw, 28); near(v.other, 71.12); near(v.halfInch, 28);
  near(E.khDrawLength({ unit: 'in', span: 73 }).halfInch, 29);
  near(E.khDrawLength({ unit: 'in', span: 74 }).halfInch, 29.5);
  const c = E.khDrawLength({ unit: 'cm', span: 185 });
  near(c.draw, 74); near(c.other, 74 / 2.54); assert.equal(c.draw.u, 'cm');
  assert.deepEqual(code(RAW.khDrawLength, { unit: 'in', span: 20 }), ['below_min', 'span']);
});

test('cake pricing: (18 + 4 + 3 x 15) x 1.1 = 73.70, x 1.3 = 95.81, 4.79 a serving', () => {
  const v = E.khCakePrice({ ingredients: 18, packaging: 4, hours: 3, rate: 15, overheadPct: 10, markupPct: 30, servings: 20 });
  near(v.labour, 45); near(v.overhead, 6.7); near(v.cost, 73.7); near(v.price, 95.81); near(v.perServing, 4.7905); near(v.profit, 22.11);
  near(v.margin, (22.11 / 95.81) * 100);
  const z = E.khCakePrice({ ingredients: 0, packaging: 0, hours: 0, rate: 0, overheadPct: 0, markupPct: 0, servings: 1 });
  near(z.price, 0); near(z.margin, 0); finite(z);
});

test('toilet paper: 4 x 20 = 80 sheets a day; 12 x 250 lasts 37.5 days; 30 days need 10 rolls', () => {
  const v = E.khToiletPaper({ people: 4, perDay: 20, sheetsPerRoll: 250, rolls: 12, days: 30 });
  near(v.daily, 80); near(v.lasts, 37.5); assert.equal(v.rollsNeeded, 10); assert.equal(v.shortfall, 0); near(v.perWeek, 2.24);
  const w = E.khToiletPaper({ people: 2, perDay: 25, sheetsPerRoll: 400, rolls: 6, days: 90 });
  assert.equal(w.rollsNeeded, 12); assert.equal(w.shortfall, 6); near(w.lasts, 48);
  // Exactly whole: 2 x 25 x 8 = 400 sheets is one roll, not two.
  assert.equal(E.khToiletPaper({ people: 2, perDay: 25, sheetsPerRoll: 400, rolls: 0, days: 8 }).rollsNeeded, 1);
});

test('popcorn: 10 x 4 cups / 32 = 1.25 cups = 20 tbsp, 5 batches; metric 44 L / 32 = 1,375 ml', () => {
  const v = E.khPopcorn({ unit: 'us', people: 10, perPerson: 4, extraPct: 0, ratio: 32 });
  near(v.kernels, 1.25); near(v.tbsp, 20); near(v.popped, 40); near(v.poppedQuarts, 10); assert.equal(v.batches, 5);
  near(v.other, 1.25 * 236.5882365);
  const m = E.khPopcorn({ unit: 'metric', people: 40, perPerson: 1, extraPct: 10, ratio: 32 });
  near(m.kernels, 1375); near(m.popped, 44); assert.equal(m.batches, Math.ceil(1375 / (236.5882365 / 4)));
});

test('reel capacity: 200 yd x (0.30 / 0.25)² = 288 yd = 263.35 m; 150 m of 0.35 to 0.18 mm', () => {
  const v = E.khReelCapacity({ lenUnit: 'yd', diaUnit: 'mm', rated: 200, ratedDia: 0.3, newDia: 0.25 });
  near(v.capacity, 288); near(v.other, 288 * 0.9144); near(v.ratio, 1.44); near(v.change, 44);
  const b = E.khReelCapacity({ lenUnit: 'm', diaUnit: 'mm', rated: 150, ratedDia: 0.35, newDia: 0.18 });
  near(b.capacity, 150 * (0.35 / 0.18) ** 2); near(b.other, (150 * (0.35 / 0.18) ** 2) / 0.9144);
  near(E.khReelCapacity({ lenUnit: 'yd', diaUnit: 'in', rated: 100, ratedDia: 0.01, newDia: 0.01 }).capacity, 100);
});

test('round pen: 60 ft with 12 ft panels needs 16 (12 / sin(π/16) = 61.5 ft); 15 would be 57.7 ft', () => {
  const v = E.khRoundPen({ unit: 'ft', mode: 'diameter', diameter: 60, panelLength: 12 });
  assert.equal(v.panels, 16); near(v.across, 12 / Math.sin(Math.PI / 16)); near(v.flats, 12 / Math.tan(Math.PI / 16));
  near(v.area, (16 * 144) / (4 * Math.tan(Math.PI / 16))); near(v.perimeter, 192);
  assert.ok(12 / Math.sin(Math.PI / 15) < 60);
  const p = E.khRoundPen({ unit: 'ft', mode: 'panels', panels: 20, panelLength: 10 });
  assert.equal(p.panels, 20); near(p.across, 10 / Math.sin(Math.PI / 20)); near(p.areaOther, p.area.n / 43560);
  // A panel longer than the diameter: three panels already reach it.
  assert.equal(E.khRoundPen({ unit: 'm', mode: 'diameter', diameter: 3, panelLength: 5 }).panels, 3);
});

test('sealant: 1/4 x 1/4 in x 50 ft = 37.5 in³ = 20.78 fl oz, +10% = 3 tubes of 10.1; 6 mm fillet 15 m', () => {
  const v = E.khSealant({ unit: 'in', profile: 'rect', width: 0.25, depth: 0.25, length: 50, cartridge: 10.1, wastePct: 10 });
  near(v.net, 37.5 / 1.8046875); near(v.volume, (37.5 / 1.8046875) * 1.1); assert.equal(v.cartridges, 3);
  near(v.perCartridge, (10.1 * 1.8046875) / 0.0625 / 12);
  const m = E.khSealant({ unit: 'mm', profile: 'triangle', width: 6, depth: 6, length: 15, cartridge: 300, wastePct: 10 });
  near(m.net, 270); near(m.volume, 297); assert.equal(m.cartridges, 1); near(m.perCartridge, 300 / 18);
  assert.equal(E.khSealant({ unit: 'mm', profile: 'rect', width: 10, depth: 10, length: 6, cartridge: 300, wastePct: 0 }).cartridges, 2);
});

test('bbq: 20 + 10 x 50% = 25 portions; 8 oz = 12.5 lb cooked, / 0.6 = 20.83 lb raw, 38 buns', () => {
  const v = E.khBbq({ unit: 'us', adults: 20, children: 10, childPct: 50, meat: 8, yieldPct: 60, sides: 6, buns: 1.5 });
  near(v.eaters, 25); near(v.cooked, 12.5); near(v.raw, 12.5 / 0.6); near(v.sides, 9.375); assert.equal(v.buns, 38); near(v.rawPer, 8 / 0.6);
  const m = E.khBbq({ unit: 'metric', adults: 40, children: 0, childPct: 50, meat: 200, yieldPct: 75, sides: 150, buns: 2 });
  near(m.cooked, 8); near(m.raw, 8 / 0.75); assert.equal(m.raw.u, 'kg'); assert.equal(m.buns, 80);
  assert.deepEqual(code(RAW.khBbq, { unit: 'us', adults: 0, children: 0, childPct: 50, meat: 8, yieldPct: 60, sides: 6, buns: 1 }), ['below_min', 'adults']);
});

test('diapers: 8 x 30 = 240, 6 packs of 44 at 24.99 = 149.94; 0.568 each', () => {
  const v = E.khDiaper({ perDay: 8, days: 30, packSize: 44, packPrice: 24.99 });
  assert.equal(v.count, 240); assert.equal(v.packs, 6); near(v.spend, 149.94); near(v.perDiaper, 24.99 / 44);
  near(v.perDay, (8 * 24.99) / 44); near(v.perMonth, ((8 * 24.99) / 44) * 30.4375); assert.equal(v.spare, 24);
  const y = E.khDiaper({ perDay: 6, days: 365, packSize: 120, packPrice: 39.99 });
  assert.equal(y.count, 2190); assert.equal(y.packs, 19);
  near(E.khDiaper({ perDay: 1, days: 1, packSize: 1, packPrice: 0 }).spend, 0);
});

test('bean bag: cylinder 90 x 100 cm = 636.2 L, 80% = 508.9 L, six 100 L bags; 24 in cube', () => {
  const v = E.khBeanBag({ unit: 'cm', shape: 'cylinder', diameter: 90, height: 100, fillPct: 80, bagUnit: 'L', bagSize: 100 });
  near(v.shell, (Math.PI * 8100 * 100) / 4000); near(v.fill, (Math.PI * 8100 * 100 * 0.8) / 4000); assert.equal(v.bags, 6);
  near(v.fillFt3, v.fill.n / 28.316846592);
  const c = E.khBeanBag({ unit: 'in', shape: 'box', length: 24, width: 24, height: 24, fillPct: 90, bagUnit: 'ft3', bagSize: 3 });
  near(c.shellFt3, 8); near(c.fillFt3, 7.2); assert.equal(c.bags, 3);
  near(E.khBeanBag({ unit: 'cm', shape: 'sphere', diameter: 100, fillPct: 100, bagUnit: 'L', bagSize: 1000 }).fill, (Math.PI * 1e6) / 6000);
});

test('egg: 0.451 min/g^(2/3); 57 g from 4 °C to 63 °C = 4.53 min; altitude lowers the boil and adds time', () => {
  near(K2H_EGG_KAPPA_MIN, 0.451, 1e-3);
  const v = E.khEggBoil({ mass: 57, startTemp: 4, yolk: 63, altUnit: 'm', altitude: 0 });
  near(v.time, K2H_EGG_KAPPA_MIN * 57 ** (2 / 3) * Math.log((0.76 * 96) / 37)); near(v.time, 4.53, 5e-3); near(v.water, 100); near(v.extra, 0);
  // Williams: size 6 (47 g) about 4 minutes, size 2 (67 g) about 5 minutes from the fridge.
  near(E.khEggBoil({ mass: 47, startTemp: 4, yolk: 63, altUnit: 'm', altitude: 0 }).time, 4, 0.01);
  near(E.khEggBoil({ mass: 67, startTemp: 4, yolk: 63, altUnit: 'm', altitude: 0 }).time, 5.05, 0.01);
  near(k2hBoilingPoint(0), 100, 1e-3);
  const hi = E.khEggBoil({ mass: 57, startTemp: 4, yolk: 63, altUnit: 'm', altitude: 2000 });
  assert.ok(hi.water.n > 93 && hi.water.n < 94, String(hi.water.n)); assert.ok(hi.extra.n > 0);
  near(E.khEggBoil({ mass: 57, startTemp: 4, yolk: 63, altUnit: 'ft', altitude: 6561.68 }).water, hi.water.n, 1e-5);
  assert.deepEqual(code(RAW.khEggBoil, { mass: 57, startTemp: 4, yolk: 85, altUnit: 'm', altitude: 5000 }), ['above_max', 'yolk']);
});

test('coverage: 350 ft²/gal = 0.002857 gal/ft² = 0.1164 L/m² = 4.58 mils; 1,200 ft² = 3.43 gal', () => {
  near(K2H_GALFT2_LM2, 40.74583, 1e-6);
  const v = E.khCoverage({ rateUnit: 'ft2gal', rate: 350, areaUnit: 'ft2', area: 1200 });
  near(v.galft2, 1 / 350); near(v.lm2, K2H_GALFT2_LM2 / 350); near(v.depthMm, K2H_GALFT2_LM2 / 350); near(v.mils, (231 / 144 / 350) * 1000);
  near(v.gallons, 1200 / 350); near(v.litres, (1200 / 350) * 3.785411784);
  const s = E.khCoverage({ rateUnit: 'lm2', rate: 0.2, areaUnit: 'm2', area: 110 });
  near(s.litres, 22); near(s.m2l, 5);
  near(E.khCoverage({ rateUnit: 'galft2', rate: 1, areaUnit: 'ft2', area: 1 }).depthIn, 231 / 144);
  near(E.khCoverage({ rateUnit: 'm2l', rate: 10, areaUnit: 'm2', area: 50 }).litres, 5);
});

test('HST: two at a time = finished + seam (2 + √2), rounded to 1/8 in: 3 in → 3 7/8; eight at a time 7.75', () => {
  const v = E.khHst({ unit: 'in', method: 'two', finished: 3, seam: 0.25, count: 24, trim: 0 });
  near(v.exact, 3 + 0.25 * (2 + Math.SQRT2)); near(v.square, 3.875); assert.equal(v.pairs, 12); assert.equal(v.made, 24); near(v.unfinished, 3.5);
  const e = E.khHst({ unit: 'in', method: 'eight', finished: 2, seam: 0.25, count: 40, trim: 0.25 });
  near(e.square, 2 * 2.875 + 0.25); assert.equal(e.pairs, 5); assert.equal(e.spare, 0);
  const c = E.khHst({ unit: 'cm', method: 'two', finished: 8, seam: 0.75, count: 16, trim: 0 });
  near(c.exact, 8 + 0.75 * (2 + Math.SQRT2)); near(c.square, 10.75); assert.equal(c.pairs, 8);
  assert.equal(E.khHst({ unit: 'in', method: 'two', finished: 3, seam: 0.25, count: 25, trim: 0 }).spare, 1);
});
