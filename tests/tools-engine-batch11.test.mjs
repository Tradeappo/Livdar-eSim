// Batch 11 engines: worked examples from each tool's answer text, plus the
// edges a reader can reach from the form.
import test from 'node:test';
import assert from 'node:assert/strict';
import { applyPresets } from '../lib/tools-engine/presets.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool } from '../lib/tools-engine/run.js';
import { unitPrice, simpleInterest, marginMarkup, tiles, dewPoint, speedDistanceTime, yearLength, gradePoints, aprApy, abiturGrade, cmFeet, litresOunces, poundsOunces, inchesMm, feetInchesPair, metresYards, gramsPounds, kmhKnots, knotsMph, kgStone, mlOunces, ouncesCups, tbspMl, feetMiles, feetYards, inchesMetres, metresMiles, hectaresSquareMetres, milesYards, litresQuarts, timeUnits } from '../lib/tools-engine/engines/batch11.js';

test('unit price: per kg across units, cheapest pack and saving', () => {
  const r = unitPrice({ priceA: 2.49, qtyA: 500, unitA: 'g', priceB: 4.29, qtyB: 1, unitB: 'kg', priceC: 0, qtyC: 0, unitC: 'g' }).values;
  assert.equal(r.best, 'b');
  assert.equal(r.rows[0].unitPrice, 4.98);
  assert.equal(r.rows[1].unitPrice, 4.29);
  assert.equal(r.savingPct, 13.9);
  const oz = unitPrice({ priceA: 3.99, qtyA: 16, unitA: 'oz', priceB: 6.49, qtyB: 2, unitB: 'lb' }).values;
  assert.equal(oz.best, 'b'); // 16 oz = 1 lb, so 3.99 against 3.245 per lb
  assert.throws(() => unitPrice({ priceA: 1, qtyA: 1, unitA: 'kg', priceB: 1, qtyB: 1, unitB: 'l' }), /invalid_option|unitB/);
  const pcs = unitPrice({ priceA: 3, qtyA: 6, unitA: 'pc', priceB: 5, qtyB: 10, unitB: 'pc' }).values;
  assert.equal(pcs.per, 'perPiece');
  assert.equal(pcs.rows[0].per100, null);
});

test('simple interest: I = P r t and the compounded comparison', () => {
  const r = simpleInterest({ principal: 10000, ratePct: 5, years: 3, months: 0 }).values;
  assert.equal(r.interest, 1500);
  assert.equal(r.total, 11500);
  assert.equal(r.compoundTotal, 11576.25);
  assert.equal(r.difference, 76.25);
  assert.equal(r.table.length, 3);
  assert.equal(simpleInterest({ principal: 2500, ratePct: 3.5, years: 1, months: 6 }).values.interest, 131.25);
  assert.throws(() => simpleInterest({ principal: 100, ratePct: 5, years: 0, months: 0 }));
});

test('margin and markup: both directions agree', () => {
  const m = marginMarkup({ mode: 'margin', cost: 60, value: 40 }).values;
  assert.equal(m.price, 100);
  assert.equal(m.markupPct, 66.67);
  const k = marginMarkup({ mode: 'markup', cost: 60, value: 40 }).values;
  assert.equal(k.price, 84);
  assert.equal(k.marginPct, 28.57);
  assert.equal(marginMarkup({ mode: 'price', cost: 25, value: 39.9 }).values.profit, 14.9);
  assert.throws(() => marginMarkup({ mode: 'margin', cost: 60, value: 100 }));
});

test('tiles: joint, waste and boxes, metric and imperial', () => {
  const r = tiles({ system: 'metric', length: 4, width: 3, tileL: 60, tileW: 30, jointMm: 3, wastePct: 10 }).values;
  assert.equal(r.exact, 65.7);
  assert.equal(r.tiles, 73);
  assert.equal(r.boxes, null);
  const us = tiles({ system: 'imperial', length: 10, width: 8, tileL: 12, tileW: 12, jointMm: 3, wastePct: 10, perBox: 10, boxPrice: 24.99 }).values;
  assert.equal(us.area, 80);
  assert.equal(us.boxes, Math.ceil(us.tiles / 10));
  assert.equal(us.cost, Math.round(us.boxes * 24.99 * 100) / 100);
});

test('dew point: Magnus both ways, °C and °F', () => {
  const r = dewPoint({ mode: 'dew', unit: 'c', temperature: 25, humidity: 60 }).values;
  assert.equal(r.dewPoint.n, 16.7);
  assert.equal(r.comfort, 'sticky');
  const back = dewPoint({ mode: 'rh', unit: 'c', temperature: 25, dew: 16.69 }).values;
  assert.ok(Math.abs(back.humidity - 60) < 0.2);
  const f = dewPoint({ mode: 'rh', unit: 'f', temperature: 85, dew: 70 }).values;
  assert.ok(f.humidity > 60 && f.humidity < 62);
  assert.throws(() => dewPoint({ mode: 'rh', unit: 'c', temperature: 20, dew: 25 }));
});

test('speed, distance and time', () => {
  assert.equal(speedDistanceTime({ mode: 'time', unit: 'km', distance: 450, speed: 90 }).values.minutes, 300);
  const mph = speedDistanceTime({ mode: 'speed', unit: 'mi', distance: 300, hours: 4, minutes: 30 }).values.speed;
  assert.equal(mph.u, 'mph');
  assert.ok(Math.abs(mph.n - 300 / 4.5) < 1e-9); // 66.67 mph on the page
  assert.deepEqual(speedDistanceTime({ mode: 'distance', unit: 'km', speed: 120, hours: 2, minutes: 15 }).values.distance, { n: 270, u: 'km' });
  assert.throws(() => speedDistanceTime({ mode: 'time', unit: 'km', distance: 10, speed: 0 }));
});

test('year length: leap years, ISO weeks and weekdays', () => {
  const y26 = yearLength({ year: 2026 }).values;
  assert.equal(y26.isoWeeks, 53);
  assert.deepEqual(y26.weeks, [52, 1]);
  assert.equal(y26.hours, 8760);
  const y28 = yearLength({ year: 2028 }).values;
  assert.equal(y28.days, 366);
  assert.equal(y28.leap, 'leap');
  assert.equal(yearLength({ year: 2027 }).values.weekdays, 261);
  assert.equal(yearLength({ year: 2100 }).values.days, 365);
  assert.equal(yearLength({ year: 2000 }).values.days, 366);
});

test('German grade points and the Abitur formula', () => {
  assert.equal(gradePoints({ mode: 'points', points: 11 }).values.grade, '2');
  assert.equal(gradePoints({ mode: 'points', points: 15 }).values.grade, '1+');
  assert.equal(gradePoints({ mode: 'points', points: 4 }).values.status, 'deficit');
  assert.equal(gradePoints({ mode: 'points', points: 0 }).values.grade, '6');
  assert.equal(abiturGrade(600), 2.3);
  assert.equal(abiturGrade(822), 1.1);
  assert.equal(abiturGrade(823), 1.0);
  assert.equal(abiturGrade(300), 4.0);
  assert.equal(gradePoints({ mode: 'abitur', points: 600 }).values.grade, '2.3');
  assert.throws(() => gradePoints({ mode: 'points', points: 16 }));
  assert.throws(() => gradePoints({ mode: 'abitur', points: 299 }));
});

test('German grade points: switching to the Abitur total brings a total, not an error', () => {
  // Choosing the Abitur mode used to keep 11 points, below the 300 minimum,
  // so the page showed an error first (audit of 28 December 2026).
  const t = engineToolBySlug('german-grade-points-converter');
  const s = applyPresets(t, { mode: 'points', points: '11' }, 'mode', 'abitur');
  assert.equal(s.points, '600');
  assert.equal(runTool(t, s, {}).values.grade, '2.3');
  assert.equal(applyPresets(t, s, 'mode', 'points').points, '11');
  // A total the reader typed is kept.
  assert.equal(applyPresets(t, { mode: 'points', points: '7' }, 'mode', 'abitur').points, '7');
});

test('APR and APY', () => {
  assert.equal(aprApy({ mode: 'toApy', ratePct: 5, compounding: 'monthly' }).values.apy, 5.1162);
  assert.equal(aprApy({ mode: 'toApy', ratePct: 5, compounding: 'daily' }).values.apy, 5.1267);
  assert.equal(aprApy({ mode: 'toApy', ratePct: 5, compounding: 'annual' }).values.apy, 5);
  const back = aprApy({ mode: 'toApr', ratePct: 5.1162, compounding: 'monthly' }).values;
  assert.ok(Math.abs(back.apr - 5) < 0.001);
});

test('unit pairs: cm and feet, litres and fluid ounces, pounds and ounces', () => {
  const h = cmFeet({ value: 175, from: 'cm' }).values;
  assert.equal(h.feetInches, '5 ft 8.9 in');
  assert.equal(Math.round(h.headline.n * 100) / 100, 5.74);
  assert.equal(Math.round(cmFeet({ value: 6, from: 'ft' }).values.headline.n * 100) / 100, 182.88);
  assert.equal(Math.round(litresOunces({ value: 1, from: 'l' }).values.headline.n * 100) / 100, 33.81);
  assert.equal(litresOunces({ value: 16, from: 'flozUs' }).values.headline.u, 'L');
  assert.equal(poundsOunces({ value: 2.5, from: 'lb' }).values.headline.n, 40);
  assert.equal(poundsOunces({ value: 12, from: 'oz' }).values.headline.n, 0.75);
  assert.throws(() => poundsOunces({ value: -1, from: 'lb' }));
});

test('more unit pairs: inches and mm, feet and inches, metres and yards, grams and pounds', () => {
  assert.equal(inchesMm({ value: 0.25, from: 'in' }).values.headline.n, 6.35);
  assert.equal(feetInchesPair({ value: 5.5, from: 'ft' }).values.headline.n, 66);
  assert.equal(feetInchesPair({ value: 70, from: 'in' }).values.feetInches, '5 ft 10 in');
  assert.equal(Math.round(metresYards({ value: 100, from: 'm' }).values.headline.n * 100) / 100, 109.36);
  assert.equal(gramsPounds({ value: 1, from: 'lb' }).values.headline.n, 453.59237);
});

test('speed and body weight pairs: km/h and knots, knots and mph, kg and stone', () => {
  assert.equal(Math.round(kmhKnots({ value: 100, from: 'kmh' }).values.headline.n * 100) / 100, 54);
  assert.equal(Math.round(kmhKnots({ value: 20, from: 'kn' }).values.headline.n * 1000) / 1000, 37.04);
  assert.equal(Math.round(knotsMph({ value: 64, from: 'kn' }).values.headline.n * 100) / 100, 73.65);
  assert.equal(knotsMph({ value: 40, from: 'mph' }).values.headline.u, 'kn');
  const k = kgStone({ value: 70, from: 'kg' }).values;
  assert.equal(Math.round(k.headline.n * 100) / 100, 11.02);
  assert.equal(k.stonePounds, '11 st 0.3 lb');
  assert.equal(Math.round(kgStone({ value: 11, from: 'st' }).values.headline.n * 100) / 100, 69.85);
  assert.equal(kgStone({ value: 175, from: 'lb' }).values.headline.u, 'st');
  assert.throws(() => kgStone({ value: -1, from: 'kg' }));
});

test('kitchen volume pairs: ml and fl oz, fl oz and cups, tbsp and ml', () => {
  assert.equal(Math.round(mlOunces({ value: 100, from: 'ml' }).values.headline.n * 100) / 100, 3.38);
  assert.equal(Math.round(mlOunces({ value: 12, from: 'flozUs' }).values.headline.n * 10) / 10, 354.9);
  assert.equal(ouncesCups({ value: 20, from: 'flozUs' }).values.headline.n, 2.5);
  assert.equal(Math.round(ouncesCups({ value: 0.75, from: 'cupUs' }).values.headline.n * 1e9) / 1e9, 6);
  assert.equal(Math.round(tbspMl({ value: 2, from: 'tbspUs' }).values.headline.n * 10) / 10, 29.6);
  assert.equal(Math.round(tbspMl({ value: 3, from: 'tspUs' }).values.headline.n * 1e9) / 1e9, 14.786764781);
  assert.equal(tbspMl({ value: 50, from: 'ml' }).values.headline.u, 'US tbsp');
});

test('long distance, land and quart pairs', () => {
  const r2 = (x) => Math.round(x * 100) / 100;
  assert.equal(r2(feetMiles({ value: 10000, from: 'ft' }).values.headline.n), 1.89);
  assert.equal(r2(feetMiles({ value: 0.25, from: 'mi' }).values.headline.n), 1320);
  assert.equal(r2(feetYards({ value: 12, from: 'ft' }).values.headline.n), 4);
  assert.equal(r2(inchesMetres({ value: 72, from: 'in' }).values.headline.n), 1.83);
  assert.equal(r2(metresMiles({ value: 5000, from: 'm' }).values.headline.n), 3.11);
  assert.equal(hectaresSquareMetres({ value: 1.5, from: 'ha' }).values.headline.n, 15000);
  assert.equal(hectaresSquareMetres({ value: 2500, from: 'm2' }).values.headline.n, 0.25);
  assert.equal(r2(hectaresSquareMetres({ value: 1, from: 'ha' }).values.acre.n), 2.47);
  assert.equal(r2(milesYards({ value: 0.5, from: 'mi' }).values.headline.n), 880);
  assert.equal(r2(litresQuarts({ value: 5, from: 'l' }).values.headline.n), 5.28);
  assert.throws(() => hectaresSquareMetres({ value: -1, from: 'ha' }));
});

test('time units: seconds to weeks with a breakdown', () => {
  assert.equal(timeUnits({ value: 90, from: 'min' }).values.headline.n, 1.5);
  assert.equal(timeUnits({ value: 1, from: 'd' }).values.min.n, 1440);
  assert.equal(timeUnits({ value: 1, from: 'wk' }).values.h.n, 168);
  assert.equal(timeUnits({ value: 100000, from: 's' }).values.breakdown, '1 d 3 h 46 min 40 s');
  assert.throws(() => timeUnits({ value: -5, from: 'h' }));
});
