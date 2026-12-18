// Family home_volume: engine values checked by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hvCubicVolume, hvTankVolume, hvSegmentArea, hvBtu, hvInchFraction, hvFractionOf } from '../lib/tools-engine/families/home_volume/engines.js';
import { TOOLS } from '../lib/tools-engine/families/home_volume/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';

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

// ---- cubic metres -------------------------------------------------------------

test('cubic: 20 boxes of 60 x 40 x 40 cm and 2 crates of 120 x 80 x 100 cm', () => {
  const { values: v } = hvCubicVolume({ unit: 'cm', items: [{ label: 'i1', length: 60, width: 40, height: 40, qty: 20 }, { label: 'i2', length: 120, width: 80, height: 100, qty: 2 }] });
  assert.deepEqual(v.total, { n: 3.84, u: 'm³' });
  assert.deepEqual(v.ft3, { n: 135.61, u: 'ft³' }); // 3.84 / 0.028316846592 = 135.6083
  assert.equal(v.litres, 3840);
  assert.deepEqual(v.yd3, { n: 5.023, u: 'yd³' }); // 3.84 / 0.764554857984 = 5.0225
  assert.equal(v.count, 22);
  assert.equal(v.container20, 11.57); // 3.84 / 33.2 = 11.566%
  assert.equal(v.container40, 5.67); // 3.84 / 67.7 = 5.672%
  assert.equal(v.containers20, 1);
  assert.deepEqual(v.rows[0], { label: 'i1', qty: 20, each: { n: 0.096, u: 'm³' }, m3: { n: 1.92, u: 'm³' }, ft3: { n: 67.8, u: 'ft³' } });
});

test('cubic: 25 boxes of 18 x 18 x 16 in are exactly 75 ft³', () => {
  const { values: v } = hvCubicVolume({ unit: 'in', items: [{ length: 18, width: 18, height: 16, qty: 25 }] });
  assert.deepEqual(v.ft3, { n: 75, u: 'ft³' }); // 5184 in³ = 3 ft³ each
  assert.deepEqual(v.total, { n: 2.1238, u: 'm³' }); // 75 x 0.028316846592 = 2.12376
  assert.deepEqual(v.yd3, { n: 2.778, u: 'yd³' }); // 75 / 27
  assert.equal(v.rows[0].label, 'i1');
});

test('cubic: feet and metres; more than one container', () => {
  assert.deepEqual(hvCubicVolume({ unit: 'ft', items: [{ length: 3, width: 3, height: 3, qty: 1 }] }).values.yd3, { n: 1, u: 'yd³' });
  const v = hvCubicVolume({ unit: 'm', items: [{ length: 1.2, width: 0.8, height: 1.5, qty: 10 }] }).values;
  assert.deepEqual(v.total, { n: 14.4, u: 'm³' });
  assert.equal(v.container20, 43.37); // 14.4 / 33.2
  const big = hvCubicVolume({ unit: 'm', items: [{ length: 10, width: 4, height: 1, qty: 1 }] }).values; // 40 m³
  assert.equal(big.containers20, 2);
  assert.equal(big.containers40, 1);
  // exactly one container's volume needs one container, not two
  assert.equal(hvCubicVolume({ unit: 'm', items: [{ length: 33.2, width: 1, height: 1, qty: 1 }] }).values.containers20, 1);
});

test('cubic: bad input codes', () => {
  const box = { length: 1, width: 1, height: 1, qty: 1 };
  assert.deepEqual(code(hvCubicVolume, { unit: 'yd', items: [box] }), ['invalid_option', 'unit']);
  assert.deepEqual(code(hvCubicVolume, { unit: 'cm', items: [] }), ['too_few_items', 'items']);
  assert.deepEqual(code(hvCubicVolume, { unit: 'cm', items: Array(11).fill(box) }), ['too_many_items', 'items']);
  assert.deepEqual(code(hvCubicVolume, { unit: 'cm', items: [{ ...box, width: 0 }] }), ['below_min', 'items.0.width']);
  assert.deepEqual(code(hvCubicVolume, { unit: 'cm', items: [box, { ...box, qty: 0 }] }), ['below_min', 'items.1.qty']);
  assert.deepEqual(code(hvCubicVolume, { unit: 'cm', items: [{ ...box, qty: 1.5 }] }), ['not_an_integer', 'items.0.qty']);
  assert.deepEqual(code(hvCubicVolume, { unit: 'cm', items: [{ ...box, height: undefined }] }), ['required', 'items.0.height']);
});

// ---- tank volume -------------------------------------------------------------

test('tank: upright cylinder 100 cm across, 150 cm high', () => {
  const { values: v } = hvTankVolume({ shape: 'vcyl', unit: 'cm', diameter: 100, height: 150 });
  assert.equal(v.litres, 1178.1); // π x 0.25 x 1.5 = 1.178097 m³
  assert.deepEqual(v.usGal, { n: 311.2, u: 'US gal' });
  assert.deepEqual(v.ukGal, { n: 259.1, u: 'UK gal' });
  assert.deepEqual(v.m3, { n: 1.1781, u: 'm³' });
  assert.equal(v.filledLitres, null);
  assert.equal(v.filledPct, null);
  assert.equal(v.rows.length, 1);
});

test('tank: lying cylinder, circular segment at a quarter of the depth', () => {
  // r = 0.5, h = 0.25: 0.25 x acos(0.5) - 0.25 x √0.1875 = 0.261799 - 0.108253 = 0.153546 m²
  assert.equal(Math.round(hvSegmentArea(0.5, 0.25) * 1e6) / 1e6, 0.153546);
  assert.equal(Math.round(hvSegmentArea(0.5, 0.5) * 1e9) / 1e9, Math.round((Math.PI / 8) * 1e9) / 1e9); // half full
  assert.equal(hvSegmentArea(0.5, 0), 0);
  const { values: v } = hvTankVolume({ shape: 'hcyl', unit: 'm', diameter: 1, length: 2, fill: 0.25 });
  assert.equal(v.litres, 1570.8);
  assert.equal(v.filledLitres, 307.1); // 0.153546 x 2
  assert.equal(v.filledPct, 19.6);
  assert.equal(v.emptyLitres, 1263.7);
  assert.deepEqual(v.rows.map((r) => r.what), ['capacity', 'filled', 'empty']);
  assert.equal(hvTankVolume({ shape: 'hcyl', unit: 'm', diameter: 1, length: 2, fill: 0.5 }).values.filledPct, 50);
  assert.equal(hvTankVolume({ shape: 'hcyl', unit: 'm', diameter: 1, length: 2, fill: 1 }).values.filledPct, 100);
});

test('tank: sphere and rectangular box', () => {
  const s = hvTankVolume({ shape: 'sphere', unit: 'm', diameter: 2, fill: 1 }).values;
  assert.equal(s.litres, 4188.8); // 4/3 π
  assert.equal(s.filledLitres, 2094.4);
  assert.equal(s.filledPct, 50);
  const q = hvTankVolume({ shape: 'sphere', unit: 'm', diameter: 2, fill: 0.5 }).values; // π x 0.25 x 2.5 / 3
  assert.equal(q.filledLitres, 654.5);
  const b = hvTankVolume({ shape: 'rect', unit: 'ft', length: 4, width: 2, height: 2, fill: 1.5 }).values;
  assert.deepEqual(b.ft3, { n: 16, u: 'ft³' });
  assert.equal(b.litres, 453.1); // 16 x 28.316846592
  assert.equal(b.filledLitres, 339.8); // 12 ft³
  assert.deepEqual(b.usGal, { n: 119.7, u: 'US gal' });
  assert.equal(b.filledPct, 75);
  const inch = hvTankVolume({ shape: 'vcyl', unit: 'in', diameter: 24, height: 36 }).values; // π x 144 x 36 in³ = 16286.0 in³ / 231
  assert.deepEqual(inch.usGal, { n: 70.5, u: 'US gal' });
});

test('tank: bad input codes', () => {
  assert.deepEqual(code(hvTankVolume, { shape: 'cone', unit: 'cm', diameter: 1, height: 1 }), ['invalid_option', 'shape']);
  assert.deepEqual(code(hvTankVolume, { shape: 'vcyl', unit: 'yd', diameter: 1, height: 1 }), ['invalid_option', 'unit']);
  assert.deepEqual(code(hvTankVolume, { shape: 'vcyl', unit: 'cm', height: 1 }), ['required', 'diameter']);
  assert.deepEqual(code(hvTankVolume, { shape: 'rect', unit: 'cm', length: 1, width: 0, height: 1 }), ['below_min', 'width']);
  assert.deepEqual(code(hvTankVolume, { shape: 'vcyl', unit: 'cm', diameter: 100, height: 150, fill: 151 }), ['above_max', 'fill']);
  assert.deepEqual(code(hvTankVolume, { shape: 'hcyl', unit: 'cm', diameter: 100, length: 200, fill: 101 }), ['above_max', 'fill']);
  assert.deepEqual(code(hvTankVolume, { shape: 'sphere', unit: 'cm', diameter: 100, fill: -1 }), ['below_min', 'fill']);
});

// ---- BTU -------------------------------------------------------------------------

test('btu: 180 ft² room at 8 ft is in the 150 to 250 ft² band, 6,000 Btu/h', () => {
  const { values: v, assumptions } = hvBtu({ unit: 'ft', length: 15, width: 12, ceiling: 8 });
  assert.deepEqual(v.btu, { n: 6000, u: 'Btu/h' });
  assert.deepEqual(v.kw, { n: 1.76, u: 'kW' }); // 6000 x 0.29307107 = 1758.4 W
  assert.equal(v.tons, 0.5);
  assert.deepEqual(v.nearest, { n: 6000, u: 'Btu/h' });
  assert.equal(v.sqft, 180);
  assert.equal(v.m2, 16.7);
  assert.equal(v.band, '150 to 250 ft²');
  assert.equal(assumptions.length, 1);
});

test('btu: chart bands at their edges', () => {
  const at = (sqft) => hvBtu({ unit: 'ft', length: 1, width: 1, area: sqft, ceiling: 8 }).values.chart.n;
  assert.deepEqual([50, 150, 151, 250, 300, 301, 350, 400, 450, 550, 700, 1000, 1200, 1400, 1500, 2000, 2500].map(at),
    [5000, 5000, 6000, 6000, 7000, 8000, 8000, 9000, 10000, 12000, 14000, 18000, 21000, 23000, 24000, 30000, 34000]);
  assert.equal(hvBtu({ unit: 'ft', length: 1, width: 1, area: 2500 }).values.band, '2,000 to 2,500 ft²');
  const small = hvBtu({ unit: 'ft', length: 8, width: 8 });
  assert.equal(small.values.band, 'up to 150 ft²');
  assert.equal(small.assumptions.length, 2); // below the chart
});

test('btu: sunny kitchen and living room for 4 people', () => {
  const { values: v } = hvBtu({ unit: 'ft', length: 20, width: 25, ceiling: 8, sun: 'sunny', occupants: 4, kitchen: true });
  // 12,000 x 1.1 + 2 x 600 + 4,000
  assert.deepEqual(v.btu, { n: 18400, u: 'Btu/h' });
  assert.deepEqual(v.chart, { n: 12000, u: 'Btu/h' });
  assert.equal(v.peopleAdd, 1200);
  assert.equal(v.kitchenAdd, 4000);
  assert.deepEqual(v.nearest, { n: 18000, u: 'Btu/h' });
  assert.deepEqual(v.kw, { n: 5.39, u: 'kW' });
});

test('btu: metric room, ceiling height, insulation, area field and tie', () => {
  // 20 m² = 215.28 ft² -> 6,000; 2.5 m = 8.2021 ft -> x 1.025262; x 1.1 x 0.9 = 6090.06
  const m = hvBtu({ unit: 'm', length: 5, width: 4, ceiling: 2.5, insulation: 'poor', sun: 'shaded', occupants: 2 }).values;
  assert.deepEqual(m.btu, { n: 6090, u: 'Btu/h' });
  assert.deepEqual(m.nearest, { n: 6000, u: 'Btu/h' });
  assert.deepEqual(hvBtu({ unit: 'm', length: 5, width: 4, ceiling: 2.5 }).values.btu, { n: 6152, u: 'Btu/h' });
  const a = hvBtu({ unit: 'ft', length: 1, width: 1, area: 500, ceiling: 10, insulation: 'good' }).values; // 12,000 x 1.25 x 0.9
  assert.deepEqual(a.btu, { n: 13500, u: 'Btu/h' });
  assert.deepEqual(a.nearest, { n: 14000, u: 'Btu/h' });
  const tie = hvBtu({ unit: 'ft', length: 15, width: 20, ceiling: 8 }).values; // 300 ft²: 7,000, 1,000 from 6,000 and 8,000
  assert.deepEqual(tie.btu, { n: 7000, u: 'Btu/h' });
  assert.deepEqual(tie.nearest, { n: 8000, u: 'Btu/h' });
  const big = hvBtu({ unit: 'ft', length: 1, width: 1, area: 2500, sun: 'sunny', kitchen: true }); // 34,000 x 1.1 + 4,000 = 41,400
  assert.deepEqual(big.values.btu, { n: 41400, u: 'Btu/h' });
  assert.equal(big.values.nearest, null);
  assert.equal(big.assumptions.length, 3);
});

test('btu: bad input codes', () => {
  assert.deepEqual(code(hvBtu, { unit: 'yd', length: 1, width: 1 }), ['invalid_option', 'unit']);
  assert.deepEqual(code(hvBtu, { unit: 'ft', length: 10, width: 10, sun: 'cloudy' }), ['invalid_option', 'sun']);
  assert.deepEqual(code(hvBtu, { unit: 'ft', length: 10, width: 10, insulation: 'none' }), ['invalid_option', 'insulation']);
  assert.deepEqual(code(hvBtu, { unit: 'ft', length: 0, width: 10 }), ['below_min', 'length']);
  assert.deepEqual(code(hvBtu, { unit: 'ft', length: 50, width: 51 }), ['above_max', 'length']); // 2,550 ft²: above the chart
  assert.deepEqual(code(hvBtu, { unit: 'm', length: 1, width: 1, area: 233 }), ['above_max', 'area']); // 2,508 ft²
  assert.equal(hvBtu({ unit: 'm', length: 1, width: 1, area: 232 }).values.chart.n, 34000);
  assert.deepEqual(code(hvBtu, { unit: 'm', length: 4, width: 4, ceiling: 8 }), ['above_max', 'ceiling']);
  assert.deepEqual(code(hvBtu, { unit: 'ft', length: 4, width: 4, ceiling: 5 }), ['below_min', 'ceiling']);
  assert.deepEqual(code(hvBtu, { unit: 'ft', length: 4, width: 4, occupants: 0 }), ['below_min', 'occupants']);
});

// ---- inches to fraction -----------------------------------------------------------

test('fraction: 3.6875 in is 3 11/16 in', () => {
  const { values: v } = hvInchFraction({ value: 3.6875, unit: 'in', precision: '16' });
  assert.equal(v.fraction, '3 11/16 in');
  assert.equal(v.decimal, '3.6875 in');
  assert.equal(v.error, '0 in');
  assert.deepEqual(v.mm, { n: 93.663, u: 'mm' }); // 93.6625
  assert.deepEqual(v.rows.map((r) => r.fraction), ['3 1/2 in', '3 3/4 in', '3 3/4 in', '3 11/16 in', '3 11/16 in', '3 11/16 in']);
  assert.equal(v.rows[1].error, '+0.0625 in');
  assert.equal(v.rows[1].errorMm, '+1.588 mm');
  assert.equal(v.rows[0].error, '-0.1875 in');
});

test('fraction: millimetres, lowest terms, whole inches and zero', () => {
  const mm = hvInchFraction({ value: 100, unit: 'mm', precision: '16' }).values; // 3.937008 in, 62.99 sixteenths
  assert.equal(mm.fraction, '3 15/16 in');
  assert.equal(mm.inches, '3.937008 in');
  assert.equal(mm.error, '+0.00049 in');
  assert.equal(mm.errorMm, '+0.012 mm');
  assert.deepEqual(mm.fractionMm, { n: 100.012, u: 'mm' });
  assert.equal(hvInchFraction({ value: 2.3, precision: '8' }).values.fraction, '2 1/4 in'); // 18.4 eighths
  assert.equal(hvInchFraction({ value: 0.75, precision: '64' }).values.fraction, '3/4 in'); // 48/64
  assert.equal(hvInchFraction({ value: 3.99, precision: '16' }).values.fraction, '4 in');
  assert.equal(hvInchFraction({ value: 0, precision: '16' }).values.fraction, '0 in');
  assert.equal(hvInchFraction({ value: 0.03125, precision: '16' }).values.fraction, '1/16 in'); // halfway goes up
  assert.deepEqual(hvFractionOf(5.5, 2), { text: '5 1/2 in', value: 5.5, num: 1, den: 2, whole: 5 });
});

test('fraction: bad input codes', () => {
  assert.deepEqual(code(hvInchFraction, { value: 1, unit: 'cm' }), ['invalid_option', 'unit']);
  assert.deepEqual(code(hvInchFraction, { value: 1, precision: '10' }), ['invalid_option', 'precision']);
  assert.deepEqual(code(hvInchFraction, { value: -1 }), ['below_min', 'value']);
  assert.deepEqual(code(hvInchFraction, { value: 10001 }), ['above_max', 'value']);
  assert.equal(hvInchFraction({ value: 10000, unit: 'mm' }).values.fraction, '393 11/16 in'); // 393.7008 in, 6,299.2 sixteenths
  assert.deepEqual(code(hvInchFraction, {}), ['required', 'value']);
});

// ---- the pages reproduce their answers -------------------------------------------

test('tools: defaults and examples reproduce the numbers in the answers', () => {
  const c = runEx('cubic-meter-calculator');
  assert.deepEqual([c.values.total.n, c.values.ft3.n, c.values.litres, c.values.container20], [3.84, 135.61, 3840, 11.57]);
  const t = runEx('tank-volume-calculator');
  assert.deepEqual([t.values.litres, t.values.usGal.n, t.values.ukGal.n, t.values.filledLitres], [1178.1, 311.2, 259.1, null]);
  const h = runEx('tank-volume-calculator', 'lying-part-full');
  assert.deepEqual([h.values.litres, h.values.filledLitres, h.values.filledPct], [1570.8, 307.1, 19.6]);
  const b = runEx('btu-calculator');
  assert.deepEqual([b.values.btu.n, b.values.kw.n, b.values.sqft], [6000, 1.76, 180]);
  const k = runEx('btu-calculator', 'kitchen-living');
  assert.deepEqual([k.values.btu.n, k.values.nearest.n], [18400, 18000]);
  const f = runEx('inches-to-fraction-calculator');
  assert.equal(f.values.fraction, '3 11/16 in');
  assert.equal(runEx('inches-to-fraction-calculator', 'millimetres').values.fraction, '3 15/16 in');
  // unit presets of the cubic meter tool: m gives the same volume as cm
  const cm = tool('cubic-meter-calculator');
  const unitField = cm.inputs.find((x) => x.name === 'unit');
  assert.deepEqual(unitField.presets.cm.items, cm.inputs.find((x) => x.name === 'items').default);
  const inM = runTool(cm, { ...resolveDefaults(cm, {}), unit: 'm', ...unitField.presets.m });
  assert.deepEqual(inM.values.total, { n: 3.84, u: 'm³' });
  const inIn = runTool(cm, { ...resolveDefaults(cm, {}), unit: 'in', ...unitField.presets.in }); // 20 x 3.5556 ft³ + 2 x 35.5556 ft³
  assert.deepEqual(inIn.values.ft3, { n: 142.22, u: 'ft³' });
  const inFt = runTool(cm, { ...resolveDefaults(cm, {}), unit: 'ft', ...unitField.presets.ft }); // 20 x 4.5 + 2 x 30
  assert.deepEqual(inFt.values.ft3, { n: 150, u: 'ft³' });
  // a blank optional field reaches the engine as missing, not as zero
  const blank = runTool(tool('tank-volume-calculator'), { ...resolveDefaults(tool('tank-volume-calculator'), {}), fill: '' });
  assert.equal(blank.ok, true);
  assert.equal(blank.values.filledLitres, null);
});
