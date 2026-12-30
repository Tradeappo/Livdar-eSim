// Family k1home: engine values checked by hand against the definitions each
// tool cites (Purdue yield component method, OpenStax prealgebra, algebra,
// trigonometry and physics, Iowa State field capacity, ASCE 7-16 and FEMA
// P-957, EN 1991-1-3, NIST SP 811). Every worked answer on the pages is
// reproduced here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { khDistributive, khSnowLoad, khPhaseShift } from '../lib/tools-engine/families/k1home/engines.js';
import { TOOLS, ART } from '../lib/tools-engine/families/k1home/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { schemaField } from '../lib/tools-engine/core.js';

const cur = () => schemaField('currency', 'select', { label: 'Currency', default: 'USD', options: [{ value: 'USD', label: 'USD' }, { value: 'EUR', label: 'EUR' }] });
const tool = (slug) => TOOLS(cur).find((t) => t.slug === slug);
const run = (slug, input = {}) => {
  const t = tool(slug);
  return runTool(t, { ...resolveDefaults(t, { today: '2026-12-19' }), ...input });
};
const ex = (slug, id) => run(slug, tool(slug).examples.find((e) => e.id === id).input);
const fails = (slug, input) => { const r = run(slug, input); assert.equal(r.ok, false, slug); return [r.errorCode, r.field]; };
const expand = (outside, inside) => khDistributive({ mode: 'expand', outside, inside }).values;
const factor = (expression) => khDistributive({ mode: 'factor', expression }).values;

test('k1home: 6 tools, ids QP001 to QP006, batch 35 on HOLD, art for each, money tools carry a currency', () => {
  const tools = TOOLS(cur);
  assert.equal(tools.length, 6);
  assert.deepEqual(tools.map((t) => t.id), Array.from({ length: 6 }, (_, i) => `QP${String(i + 1).padStart(3, '0')}`));
  for (const t of tools) {
    assert.equal(t.status, 'HOLD'); assert.equal(t.batch, 35); assert.equal(t.family, 'k1home');
    assert.ok(ART[t.slug]?.length === 2, t.slug);
    assert.ok(t.method.length >= 2 && t.method.length <= 4, `${t.slug} method`);
    assert.ok(t.limits.length >= 1 && t.limits.length <= 3, `${t.slug} limits`);
    assert.ok(t.examples.length >= 2 && t.examples.length <= 3, `${t.slug} examples`);
    assert.ok(t.title.endsWith(' | LIVDAR') && t.title.length <= 70, t.slug);
    const hasCurrency = t.inputs.some((i) => i.name === 'currency');
    const money = [t.output.headline, ...t.output.stats].some((o) => /^money/.test(o.format || ''));
    if (money) assert.ok(hasCurrency, t.slug);
    assert.equal(Boolean(t.simulation), hasCurrency, `${t.slug} simulation flag`);
    for (const e of t.examples) {
      const r = run(t.slug, e.input);
      assert.equal(r.ok, true, `${t.slug} ${e.id}`);
      for (const [k, v] of Object.entries(r.values)) if (typeof v === 'number') assert.ok(Number.isFinite(v), `${t.slug} ${e.id} ${k}`);
    }
  }
  assert.equal(tool('roof-snow-load-calculator').riskClass, 'regulated');
});

test('corn yield: ears x rows x kernels / 90 (Purdue yield component method)', () => {
  // 32 x 16 x 34 / 90 = 193.4 bu/ac; x 25.4012 kg / 0.404686 ha / 1,000 = 12.14 t/ha; 30 inch rows: 43.56 / 2.5 = 17.42 ft.
  const r = ex('corn-yield-calculator', 'thirty').values;
  assert.deepEqual(r.yieldBuAc, { n: 193.4, u: 'bu/ac' }); assert.equal(r.yieldTHa.n, 12.14); assert.equal(r.totalBu, 15474);
  assert.equal(r.rowLength.n, 17.42); assert.equal(r.rowLengthM.n, 5.31); assert.equal(r.earsPerAcre, 32000);
  // 28 x 18 x 30 / 80 = 189; 20 inch rows: 43.56 / (20 / 12) = 26.14 ft.
  const t = ex('corn-yield-calculator', 'twenty').values;
  assert.equal(t.yieldBuAc.n, 189); assert.equal(t.rowLength.n, 26.14); assert.equal(t.totalBu, null);
  assert.equal(ex('corn-yield-calculator', 'drought').values.yieldBuAc.n, 85.6); // 25 x 14 x 22 / 90
  assert.deepEqual(fails('corn-yield-calculator', { ears: 0 }), ['below_min', 'ears']);
});

test('distributive property: expand term by term and factor the GCF (OpenStax)', () => {
  assert.equal(ex('distributive-property-calculator', 'expand').values.result, '12x + 20');
  assert.equal(ex('distributive-property-calculator', 'negative').values.result, '-2a³ + 6a² - 14a');
  assert.equal(ex('distributive-property-calculator', 'factor').values.result, '6x(2x + 3)');
  // Numbers only: 7(20 + 3) = 140 + 21 = 161.
  const n = expand('7', '20 + 3');
  assert.equal(n.result, '140 + 21 = 161'); assert.equal(n.value, 161);
  assert.equal(expand('-3', '(x - 4)').result, '-3x + 12');
  assert.equal(expand('2xy', 'x² + 0.5y').result, '2x³y + xy²');
  assert.equal(factor('-4x^3 - 8x^2 + 12x').result, '-4x(x² + 2x - 3)');
  assert.equal(factor('15ab + 10b^2').result, '5b(3a + 2b)');
  assert.match(factor('3x + 5').result, /no common factor/);
  assert.deepEqual(fails('distributive-property-calculator', { inside: '3x + (5' }), ['invalid_expression', 'inside']);
  assert.deepEqual(fails('distributive-property-calculator', { outside: 'x + 1' }), ['invalid_expression', 'outside']);
  assert.deepEqual(fails('distributive-property-calculator', { mode: 'factor', expression: '1.5x + 3' }), ['invalid_expression', 'expression']);
  assert.deepEqual(fails('distributive-property-calculator', { mode: 'factor', expression: '4x' }), ['too_few_items', 'expression']);
});

test('lawn mowing: speed x width x efficiency (Iowa State field capacity)', () => {
  // 3.5 mph x 5,280 x 3.5 ft x 0.75 = 48,510 ft²/h = 1.1136 acres/h; 10,000 / 48,510 h = 12.37 min.
  const r = ex('lawn-mowing-calculator', 'walk').values;
  assert.equal(r.mowMinutes, 12.37); assert.equal(r.totalMinutes, 22.37); assert.equal(r.capacity.n, 1.1136); assert.equal(r.price, 18.64);
  // 5.6 km/h x 1.07 m x 0.75 = 4,494 m²/h = 0.4494 ha/h; 930 m² in 12.42 min.
  const m = ex('lawn-mowing-calculator', 'metric').values;
  assert.equal(m.areaPerHour.n, 4494); assert.equal(m.capacity.n, 0.4494); assert.equal(m.mowMinutes, 12.42);
  // 6 x 5,280 x 5 x 0.8 = 126,720 ft²/h; one acre in 20.63 min + 15 = 35.63 min = 35.63 at 60 an hour.
  const a = ex('lawn-mowing-calculator', 'acre').values;
  assert.equal(a.totalMinutes, 35.63); assert.equal(a.price, 35.63);
  assert.equal(run('lawn-mowing-calculator', { rate: 0 }).values.price, null);
});

test('roof snow load: ASCE 7-16 and EN 1991-1-3', () => {
  // 0.7 x 1.0 x 1.0 x 1.0 x 30 = 21 psf; Cs = 1 at 20 degrees; 21,000 lb on 1,000 ft².
  const h = ex('roof-snow-load-calculator', 'house').values;
  assert.equal(h.load.n, 21); assert.equal(h.total.n, 21000); assert.equal(h.loadOther.n, 1.005485); assert.equal(h.minimum, null);
  // 0.7 x 0.9 x 1.1 x 1.1 x 50 = 38.115 psf, above the minimum 20 x 1.1 = 22 psf.
  const s = ex('roof-snow-load-calculator', 'school').values;
  assert.equal(s.load.n, 38.115); assert.equal(s.minimum.n, 22);
  // μ1 = 0.8 x (60 - 35) / 30 = 0.6667; s = 0.6667 x 1.5 = 1.0 kN/m²; 100 kN on 100 m².
  const e = ex('roof-snow-load-calculator', 'eurocode').values;
  assert.equal(e.factor, 0.6667); assert.equal(e.load.n, 1); assert.equal(e.total.n, 100);
  const asce = (o) => khSnowLoad({ standard: 'asce', pg: 30, ceAsce: '1.0', ctAsce: '1.0', riskCat: 'II', surface: 'other', slope: 20, area: 0, ...o }).values;
  // Warm roof, other surface: Cs = (70 - 50) / (70 - 30) = 0.5 at 50 degrees; 0 at 70 degrees.
  assert.equal(asce({ slope: 50 }).factor, 0.5); assert.equal(asce({ slope: 50 }).load.n, 10.5);
  assert.equal(asce({ slope: 75 }).factor, 0);
  // Low pg, flat roof: pf = 0.7 x 15 = 10.5 but the minimum Is x pg = 15 governs.
  const low = asce({ pg: 15, slope: 2 });
  assert.equal(low.load.n, 15); assert.match(low.governs, /minimum/);
  // Unheated slippery roof (Ct 1.2): Cs = 1 up to 15 degrees.
  assert.equal(asce({ ctAsce: '1.2', surface: 'slippery', slope: 15 }).factor, 1);
  assert.equal(khSnowLoad({ standard: 'en', sk: 2, ceEn: '1.0', slope: 65, area: 0 }).values.load.n, 0);
});

test('phase shift: C / B and 360 x f x delay (OpenStax 8.1)', () => {
  // y = 3 sin(2x - 90°) + 1: 45° right, period 180°, range -2 to 4.
  const d = ex('phase-shift-calculator', 'degrees').values;
  assert.equal(d.shift.n, 45); assert.equal(d.direction, 'to the right'); assert.equal(d.period.n, 180);
  assert.equal(d.amplitude, 3); assert.equal(d.maximum, 4); assert.equal(d.minimum, -2); assert.equal(d.shiftOther.n, 0.7854);
  // y = -2 cos(0.5x + 1): C = -1, shift -2 (2 to the left), period 4π = 12.5664.
  const r = ex('phase-shift-calculator', 'radians').values;
  assert.equal(r.shift.n, -2); assert.equal(r.direction, 'to the left'); assert.equal(r.period.n, 12.5664); assert.equal(r.amplitude, 2);
  // 60 Hz, 4 ms: 0.24 cycles = 86.4° = 1.508 rad; period 16.667 ms.
  const s = ex('phase-shift-calculator', 'signal').values;
  assert.equal(s.shift.n, 86.4); assert.equal(s.shiftOther.n, 1.508); assert.equal(s.cycles, 0.24); assert.equal(s.period.n, 16.6667);
  // 50 Hz delayed 25 ms = 1.25 cycles = 450°, 90° within one cycle.
  const w = khPhaseShift({ mode: 'signal', frequency: 50, delay: 25 }).values;
  assert.equal(w.shift.n, 450); assert.equal(w.wrapped.n, 90);
  assert.deepEqual(fails('phase-shift-calculator', { b: 0 }), ['division_by_zero', 'b']);
});

test('shower cost: litres x 4.186 x ΔT / 3,600 / efficiency (OpenStax 14.2, NIST SP 811)', () => {
  // 72 L x 4.186 x 28 / 3,600 = 2.344 kWh / 0.9 = 2.6046 kWh (shown as 2.60) x 0.30 = 0.78; water 0.072 m³ x 4 = 0.29.
  const r = ex('shower-cost-calculator', 'metric').values;
  assert.equal(r.volume.n, 72); assert.equal(r.kwh.n, 2.604622); assert.equal(r.energyCost, 0.78); assert.equal(r.waterCost, 0.29);
  assert.equal(r.perShower, 1.07); assert.equal(r.perYear, 780.65);
  // 24 gal = 90.85 L, 50 °F rise = 27.78 K: 90.85 x 4.186 x 27.78 / 3,600 / 0.9 = 3.26 kWh; water 24 / 1,000 x 12 = 0.29.
  const u = ex('shower-cost-calculator', 'us').values;
  assert.equal(u.volume.n, 24); assert.equal(u.kwh.n, 3.260439); assert.equal(u.waterCost, 0.29); assert.equal(u.perShower, 0.84);
  // A heat pump at 300% and 48 L: 48 x 4.186 x 28 / 3,600 / 3 = 0.5209 kWh.
  assert.equal(ex('shower-cost-calculator', 'heatpump').values.kwh.n, 0.520924);
  assert.deepEqual(fails('shower-cost-calculator', { target: 10 }), ['below_min', 'target']);
  assert.deepEqual(fails('shower-cost-calculator', { target: 70 }), ['above_max', 'target']);
});
