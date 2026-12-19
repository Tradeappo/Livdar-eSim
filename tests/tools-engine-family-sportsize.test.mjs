// Family sportsize: engine values checked by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { szVo2Max, szSkiSize, szBikeSize } from '../lib/tools-engine/families/sportsize/engines.js';
import { TOOLS } from '../lib/tools-engine/families/sportsize/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';

const code = (c, field) => (e) => e.code === c && e.field === field;
const tools = TOOLS(() => ({ name: 'currency', type: 'select', label: 'Currency', default: 'USD', options: [{ value: 'USD', label: 'USD' }] }));
const bySlug = (slug) => tools.find((x) => x.slug === slug);

test('vo2 max: heart rate ratio with the Tanaka estimate and with an entered maximum', () => {
  // 208 - 0.7 x 35 = 183.5; 15.3 x 183.5 / 60 = 46.7925; / 3.5 = 13.37 METs
  const v = szVo2Max({ method: 'hr', hrRest: 60, hrMax: 0, age: 35 }).values;
  assert.deepEqual([v.vo2, v.hrMax, v.hrMaxSource, v.mets], [46.8, 183.5, 'tanaka', 13.4]);
  assert.equal(v.rows[0].working, '208 - 0.7 x 35 = 183.5 bpm');
  assert.deepEqual(v.rows.at(-1).value, { n: 46.79, u: 'ml/kg/min' });
  assert.deepEqual([v.distanceM, v.timeMin, v.absolute], [null, null, null]);
  // 15.3 x 190 / 50 = 58.14
  const e = szVo2Max({ method: 'hr', hrRest: 50, hrMax: 190 }).values;
  assert.deepEqual([e.vo2, e.hrMaxSource, e.rows.length], [58.1, 'entered', 3]);
  assert.throws(() => szVo2Max({ method: 'hr', hrRest: 100, hrMax: 100 }), code('below_min', 'hrMax'));
  assert.throws(() => szVo2Max({ method: 'hr', hrRest: 60, hrMax: 50 }), code('below_min', 'hrMax'));
  assert.throws(() => szVo2Max({ method: 'hr', hrRest: 29 }), code('below_min', 'hrRest'));
  assert.throws(() => szVo2Max({ method: 'hr', hrRest: 60, hrMax: 0, age: 91 }), code('above_max', 'age'));
  assert.throws(() => szVo2Max({ method: 'step' }), code('invalid_option', 'method'));
});

test('vo2 max: Cooper 12 minute run in metres and miles', () => {
  // (2,400 - 504.9) / 44.73 = 1,895.1 / 44.73 = 42.368
  const v = szVo2Max({ method: 'cooper', unit: 'metric', distance: 2400 }).values;
  assert.deepEqual([v.vo2, v.distanceM, v.mets], [42.4, 2400, 12.1]);
  // 1.5 mi = 2,414.016 m; 1,909.116 / 44.73 = 42.681
  const i = szVo2Max({ method: 'cooper', unit: 'imperial', distance: 1.5 }).values;
  assert.deepEqual([i.vo2, i.distanceM], [42.7, 2414]);
  assert.equal(i.rows[0].working, '1.5 mi x 1,609.344 = 2414 m');
  assert.throws(() => szVo2Max({ method: 'cooper', unit: 'metric', distance: 999 }), code('below_min', 'distance'));
  assert.throws(() => szVo2Max({ method: 'cooper', unit: 'imperial', distance: 3.2 }), code('above_max', 'distance'));
  assert.throws(() => szVo2Max({ method: 'cooper', unit: 'metric' }), code('required', 'distance'));
});

test('vo2 max: 1.5 mile run time', () => {
  // 483 / 12 + 3.5 = 43.75; 483 / 10.5 + 3.5 = 49.5
  assert.equal(szVo2Max({ method: 'run15', runMinutes: 12, runSeconds: 0 }).values.vo2, 43.8);
  const v = szVo2Max({ method: 'run15', runMinutes: 10, runSeconds: 30 }).values;
  assert.deepEqual([v.vo2, v.timeMin], [49.5, 10.5]);
  assert.throws(() => szVo2Max({ method: 'run15', runMinutes: 4 }), code('below_min', 'runMinutes'));
  assert.throws(() => szVo2Max({ method: 'run15', runMinutes: 12, runSeconds: 60 }), code('above_max', 'runSeconds'));
});

test('vo2 max: Rockport 1 mile walk', () => {
  // 70 kg = 154.3236 lb: 132.853 - 11.8675 - 13.5695 + 6.315 - 48.9735 - 18.78 = 45.9775; x 70 / 1,000 = 3.218 L/min
  const v = szVo2Max({ method: 'rockport', unit: 'metric', weight: 70, age: 35, sex: 'male', walkMinutes: 15, walkSeconds: 0, hrEnd: 120 }).values;
  assert.deepEqual([v.vo2, v.absolute, v.timeMin], [46, 3.22, 15]);
  assert.equal(v.rows.length, 8);
  // 154 lb, 45, female, 14:30, 130: 132.853 - 11.8426 - 17.4465 - 47.3411 - 20.345 = 35.878; x 69.853 kg / 1,000 = 2.506
  const w = szVo2Max({ method: 'rockport', unit: 'imperial', weight: 154, age: 45, sex: 'female', walkMinutes: 14, walkSeconds: 30, hrEnd: 130 }).values;
  assert.deepEqual([w.vo2, w.absolute, w.timeMin, w.mets], [35.9, 2.51, 14.5, 10.3]);
  // 550 lb, 90, female, 25 min, 220 bpm: the equation falls below zero
  assert.throws(() => szVo2Max({ method: 'rockport', unit: 'imperial', weight: 550, age: 90, sex: 'female', walkMinutes: 25, walkSeconds: 0, hrEnd: 220 }), code('above_max', 'walkMinutes'));
  assert.throws(() => szVo2Max({ method: 'rockport', unit: 'metric', weight: 251 }), code('above_max', 'weight'));
  assert.throws(() => szVo2Max({ method: 'rockport', unit: 'imperial', weight: 60 }), code('below_min', 'weight'));
  assert.throws(() => szVo2Max({ method: 'rockport', unit: 'metric', weight: 70, sex: 'x' }), code('invalid_option', 'sex'));
});

test('ski size: adult intermediate, weight placing, ski types and units', () => {
  // 175 - 12 = 163 to 175 - 5 = 170, middle 166.5 -> 167 cm = 65.7 in
  const v = szSkiSize({ skiType: 'allMountain', skier: 'adultIntermediate', unit: 'cm', heightCm: 175 }).values;
  assert.deepEqual([v.length.n, v.shortest.n, v.longest.n, v.lengthIn, v.typeAdj, v.leanPct], [167, 163, 170, 65.7, 0, null]);
  assert.deepEqual(v.table, [
    { level: 'adultBeginner', from: 155, to: 163, mid: 159 },
    { level: 'adultIntermediate', from: 163, to: 170, mid: 167 },
    { level: 'adultAdvanced', from: 170, to: 180, mid: 175 },
    { level: 'xcClassic', from: 195, to: 205, mid: 200 },
    { level: 'xcSkate', from: 185, to: 190, mid: 188 },
  ]);
  // Reference weight 175 - 100 = 75 kg: 85 kg (1.13) long end, 60 kg (0.8) short end, 78.75 kg (1.05) three quarters
  const at = (weight) => szSkiSize({ unit: 'cm', heightCm: 175, weight }).values;
  assert.deepEqual([at(85).length.n, at(85).leanPct], [170, 100]);
  assert.deepEqual([at(60).length.n, at(60).leanPct], [163, 0]);
  assert.deepEqual([at(78.75).length.n, at(78.75).leanPct], [168, 75]);
  // Freeride advanced, 180 cm: -5 + 5 to +5 + 5 = 180 to 190
  const fr = szSkiSize({ skiType: 'freeride', skier: 'adultAdvanced', unit: 'cm', heightCm: 180, offLow: -5, offHigh: 5, typeAdj: 5 }).values;
  assert.deepEqual([fr.shortest.n, fr.longest.n, fr.length.n], [180, 190, 185]);
  // Offsets typed the wrong way round give the same range
  assert.deepEqual(szSkiSize({ unit: 'cm', heightCm: 175, offLow: -5, offHigh: -12 }).values.shortest, { n: 163, u: 'cm' });
  // 5 ft 9 in = 69 in = 175.26 cm: 163.26 to 170.26, middle 166.76
  const ft = szSkiSize({ unit: 'ftin', heightFt: 5, heightIn: 9 }).values;
  assert.deepEqual([ft.heightCm, ft.shortest.n, ft.longest.n, ft.length.n], [175.3, 163, 170, 167]);
  // 165 lb = 74.84 kg, reference 75.26: ratio 0.9944, placed at 47.2%: 163.26 + 0.472 x 7 = 166.56
  const lb = szSkiSize({ unit: 'ftin', heightFt: 5, heightIn: 9, weight: 165 }).values;
  assert.deepEqual([lb.length.n, lb.leanPct], [167, 47]);
});

test('ski size: children and cross-country', () => {
  // 4 ft 2 in = 127 cm: chest to chin -30 to -20, carving -5: 92 to 102
  const c = szSkiSize({ skiType: 'carving', skier: 'childBeginner', unit: 'ftin', heightFt: 4, heightIn: 2, offLow: -30, offHigh: -20, typeAdj: -5, weight: 60 }).values;
  assert.deepEqual([c.shortest.n, c.longest.n, c.length.n, c.leanPct], [92, 102, 97, null], 'weight does not place children');
  assert.deepEqual(c.table.slice(0, 3).map((r) => [r.level, r.from, r.to]), [['childBeginner', 92, 102], ['childIntermediate', 102, 110], ['childAdvanced', 110, 117]]);
  // Classic: 175 + 20 to 30; skate 182 + 10 to 15 = 192 to 197, middle 194.5
  const cl = szSkiSize({ skiType: 'xcClassic', unit: 'cm', heightCm: 175 }).values;
  assert.deepEqual([cl.shortest.n, cl.longest.n, cl.length.n, cl.typeAdj], [195, 205, 200, null]);
  const sk = szSkiSize({ skiType: 'xcSkate', unit: 'cm', heightCm: 182, xcLow: 10, xcHigh: 15 }).values;
  assert.deepEqual([sk.shortest.n, sk.longest.n, sk.length.n], [192, 197, 195]);
});

test('ski size: bad input', () => {
  assert.throws(() => szSkiSize({ unit: 'cm', heightCm: 79 }), code('below_min', 'heightCm'));
  assert.throws(() => szSkiSize({ unit: 'ftin', heightFt: 7, heightIn: 11.9 }), code('above_max', 'heightFt'));
  assert.throws(() => szSkiSize({ unit: 'cm', heightCm: 175, weight: 10 }), code('below_min', 'weight'));
  assert.throws(() => szSkiSize({ unit: 'cm', heightCm: 175, weight: 201 }), code('above_max', 'weight'));
  assert.throws(() => szSkiSize({ unit: 'cm', heightCm: 175, offLow: -51 }), code('below_min', 'offLow'));
  assert.throws(() => szSkiSize({ skiType: 'mogul', unit: 'cm', heightCm: 175 }), code('invalid_option', 'skiType'));
  assert.throws(() => szSkiSize({ skier: 'teen', unit: 'cm', heightCm: 175 }), code('invalid_option', 'skier'));
});

test('bike size: road, hybrid and mountain frames from inseam', () => {
  // 81 x 0.665 = 53.865 cm = 21.21 in: S (51 to 53.9), within 1 cm of M; saddle 81 x 0.883 = 71.52
  const r = szBikeSize({ bikeType: 'road', unit: 'cm', height: 175, inseam: 81, factor: 0.665 }).values;
  assert.deepEqual(r.size, { n: 53.9, u: 'cm' });
  assert.deepEqual([r.frameIn, r.letter, r.alsoLetter, r.saddleCm, r.inseamSource, r.mtbAltIn], [21.2, 's', 'm', 71.5, 'measured', null]);
  assert.deepEqual(r.table.map((x) => x.fits), [null, null, 'pick', 'alt', null, null, null]);
  // 81 x 0.685 = 55.485: M, 0.5 cm from L
  const h = szBikeSize({ bikeType: 'hybrid', unit: 'cm', height: 175, inseam: 81, factor: 0.685 }).values;
  assert.deepEqual([h.size.n, h.letter, h.alsoLetter], [55.5, 'm', 'l']);
  // 81 x 0.574 = 46.494 cm = 18.30 in: M; other rule 31.89 x 0.66 - 4 = 17.05
  const m = szBikeSize({ bikeType: 'mountain', unit: 'cm', height: 175, inseam: 81, factor: 0.574 }).values;
  assert.deepEqual(m.size, { n: 18.3, u: 'in' });
  assert.deepEqual([m.frameCm, m.letter, m.alsoLetter, m.mtbAltIn], [46.5, 'm', null, 17]);
  // 32 in = 81.28 cm x 0.574 = 46.655 cm = 18.37 in; 32 x 0.66 - 4 = 17.12
  const mi = szBikeSize({ bikeType: 'mountain', unit: 'in', height: 70, inseam: 32, factor: 0.574 }).values;
  assert.deepEqual([mi.size.n, mi.inseamCm, mi.mtbAltIn, mi.saddleCm, mi.heightCm], [18.4, 81.3, 17.1, 71.8, 177.8]);
  assert.deepEqual(mi.table[3].from, { n: 17, u: 'in' });
});

test('bike size: inseam from height, letter extremes and bad input', () => {
  // 180 x 0.45 = 81 cm, as above
  const e = szBikeSize({ bikeType: 'road', unit: 'cm', height: 180, inseam: 0, factor: 0.665 });
  assert.deepEqual([e.values.size.n, e.values.inseamSource, e.values.inseamCm], [53.9, 'estimated', 81]);
  assert.equal(e.assumptions.length, 2);
  // 60 x 0.665 = 39.9: below XS; 100 x 0.665 = 66.5: above XL
  assert.deepEqual([szBikeSize({ unit: 'cm', height: 160, inseam: 60 }).values.letter, szBikeSize({ unit: 'cm', height: 200, inseam: 100 }).values.letter], ['xxs', 'xxl']);
  assert.throws(() => szBikeSize({ unit: 'cm', height: 175, inseam: 30 }), code('below_min', 'inseam'));
  assert.throws(() => szBikeSize({ unit: 'in', height: 70, inseam: 44 }), code('above_max', 'inseam'));
  assert.throws(() => szBikeSize({ unit: 'cm', height: 221 }), code('above_max', 'height'));
  assert.throws(() => szBikeSize({ unit: 'in', height: 31 }), code('below_min', 'height'));
  assert.throws(() => szBikeSize({ unit: 'cm', height: 175, inseam: 81, factor: 0.9 }), code('above_max', 'factor'));
  assert.throws(() => szBikeSize({ bikeType: 'bmx', unit: 'cm', height: 175 }), code('invalid_option', 'bikeType'));
});

test('bike size: kids wheel sizes by height', () => {
  const at = (height, unit = 'cm') => szBikeSize({ bikeType: 'kids', unit, height });
  const k = at(120).values;
  assert.deepEqual([k.size, k.alsoWheel, k.letter, k.frameCm], [{ n: 20, u: 'in' }, { n: 16, u: 'in' }, null, null]);
  assert.deepEqual(k.table.map((x) => x.fits), [null, null, 'alt', 'pick', null, null]);
  assert.deepEqual([at(100).values.size.n, at(100).values.alsoWheel.n], [14, 12]);
  assert.deepEqual([at(150).values.size.n, at(150).values.alsoWheel.n], [26, 24]);
  const tiny = at(82);
  assert.deepEqual([tiny.values.size.n, tiny.values.alsoWheel], [12, null]);
  assert.equal(tiny.assumptions.length, 2, 'balance bike note');
  // 47.2 in = 119.89 cm; the chart is shown in inches: 85 cm = 33.5 in
  const i = at(47.2, 'in').values;
  assert.deepEqual([i.size.n, i.alsoWheel.n, i.table[0].from], [20, 16, { n: 33.5, u: 'in' }]);
});

test('tools: defaults and examples run through the form', () => {
  const d = (t) => resolveDefaults(t, {});
  const vo2 = bySlug('vo2-max-calculator');
  assert.equal(runTool(vo2, d(vo2)).values.vo2, 46.8);
  const ski = bySlug('ski-size-calculator');
  assert.deepEqual(runTool(ski, d(ski)).values.length, { n: 167, u: 'cm' });
  const bike = bySlug('bike-size-calculator');
  assert.deepEqual(runTool(bike, d(bike)).values.size, { n: 53.9, u: 'cm' });
  const ex = (t, id) => runTool(t, { ...d(t), ...t.examples.find((e) => e.id === id).input }).values;
  assert.equal(ex(vo2, 'cooper').vo2, 42.4);
  assert.equal(ex(vo2, 'rockport').vo2, 35.9);
  assert.deepEqual(ex(ski, 'child').length, { n: 97, u: 'cm' });
  assert.deepEqual(ex(ski, 'skate').length, { n: 195, u: 'cm' });
  assert.deepEqual(ex(bike, 'mtb').size, { n: 18.4, u: 'in' });
  assert.deepEqual(ex(bike, 'kids').size, { n: 20, u: 'in' });
  for (const t of tools) assert.equal(t.batch, 29);
});
