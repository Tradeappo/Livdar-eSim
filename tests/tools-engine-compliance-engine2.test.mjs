// Regressions for calculation and display defects found by the compliance
// audit of the tools (December 2026), one test per defect: wrong inputs or
// constants, swapped values, outputs that did not match their label or the
// method text, double rounding, and pairs or plurals shown wrongly.
import test from 'node:test';
import assert from 'node:assert/strict';
import { formatValue, pick } from '../lib/tools-engine/format.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults, outputFor } from '../lib/tools-engine/run.js';
import { nearbyValues, convertUnits } from '../lib/tools-engine/engines/units.js';
import { J4T_C } from '../lib/tools-engine/families/j4tech/engines.js';
import { J4E_R_AIR } from '../lib/tools-engine/families/j4eng/engines.js';

const tool = (slug) => engineToolBySlug(slug);
const exInput = (slug, id) => tool(slug).examples.find((e) => e.id === id).input;
const run = (slug, input = {}) => {
  const t = tool(slug);
  const r = runTool(t, { ...resolveDefaults(t, { today: '2026-12-26', localZone: 'Europe/Bucharest' }), ...input });
  assert.ok(r.ok, `${slug}: ${r.errorCode} ${r.field}`);
  return r;
};
const runEx = (slug, id) => run(slug, exInput(slug, id));
const show = (t, format, v) => (v == null ? null : formatValue(format, format === 'term' ? (t.terms?.[v] ?? v) : v));
// A headline or stat as the page shows it in English, by its path.
const shown = (slug, input, path) => {
  const t = tool(slug);
  const spec = [t.output.headline, ...(t.output.stats || [])].find((s) => s && s.path === path);
  assert.ok(spec, `${slug}: no output ${path}`);
  return show(t, spec.format, pick(run(slug, input).values, path));
};
// A table cell as shown.
const cell = (slug, input, i, path) => {
  const t = tool(slug);
  const col = t.output.table.columns.find((c) => c.path === path);
  return show(t, col.format, pick(run(slug, input).values, t.output.table.path)[i][path]);
};
const methodText = (slug) => tool(slug).method.join(' ');

test('pallet: the North American pallet is exactly 48 x 40 in', () => {
  const v = runEx('pallet-calculator', 'na').values;
  assert.equal(v.footprint, '48 x 40 in');
  assert.deepEqual([v.perLayer, v.layers, v.boxes], [16, 5, 80]); // 4 x 4 boxes of 12 x 10 in
});

test('picture frame: a poster with no mat is glazed at the size of the art', () => {
  const poster = exInput('picture-frame-calculator', 'poster');
  assert.equal(shown('picture-frame-calculator', poster, 'mat'), '50 x 70 cm');
  assert.equal(shown('picture-frame-calculator', poster, 'outside'), '54.8 x 74.8 cm'); // 50 + 2 x (3 - 0.6)
  assert.equal(shown('picture-frame-calculator', poster, 'moulding'), '285.12 cm'); // 2 x (54.8 + 74.8) x 1.1
  assert.equal(shown('picture-frame-calculator', poster, 'window'), null);
  assert.match(methodText('picture-frame-calculator'), /With no mat \(border 0\) the glass is the size of the art/);
});

test('frost dates: the 10% risk row has the short season, the 90% row the long one', () => {
  const rows = run('frost-date-calculator').values.rows;
  assert.deepEqual(rows.map((r) => [r.risk, r.seasonDays]), [['p10', 217], ['p50', 236], ['p90', 257]]);
  // NCEI computes the lengths year by year, so they differ a little from the
  // span between the two dates of the row (211, 235 and 267 days), not by the
  // 46 to 50 days of the swapped values.
  for (const r of rows) {
    const days = (Date.parse(r.firstFall) - Date.parse(r.lastSpring)) / 864e5;
    assert.ok(Math.abs(days - r.seasonDays) <= 10, `${r.risk}: ${days} days between the dates, season ${r.seasonDays}`);
  }
});

test('speed, distance, time: the headline is the value asked for', () => {
  const t = tool('speed-distance-time-calculator');
  const speed = exInput('speed-distance-time-calculator', 'speed');
  assert.equal(outputFor(t.output, speed).headline.path, 'speed');
  assert.equal(shown('speed-distance-time-calculator', speed, 'speed'), '66.67 mph');
  assert.equal(outputFor(t.output, { ...speed, mode: 'distance' }).headline.path, 'distance');
  assert.equal(outputFor(t.output, { ...speed, mode: 'time' }).headline.path, 'minutes');
  // Rounded once: 987.639 km/h for 1 h 15 min is 1,234.54875 km.
  assert.equal(shown('speed-distance-time-calculator', { mode: 'distance', unit: 'km', speed: 987.639, hours: 1, minutes: 15 }, 'distance'), '1,234.5 km');
});

test('french drain: no pipe, no pipe length', () => {
  assert.equal(runEx('french-drain-calculator', 'nopipe').values.pipeLength, null);
  assert.equal(shown('french-drain-calculator', exInput('french-drain-calculator', 'yard'), 'pipeLength'), '50 ft');
});

test('generator: the table gives the watts of one appliance, as its labels say', () => {
  const t = tool('generator-wattage-calculator');
  assert.deepEqual(t.output.table.columns.slice(2).map((c) => c.label), ['Running watts (each)', 'Starting watts (each)']);
  const rows = run('generator-wattage-calculator', { ...exInput('generator-wattage-calculator', 'home') }).values.rows;
  assert.deepEqual([rows[0].running.n, rows[0].starting.n], [700, 2200]); // one refrigerator
  const two = run('generator-wattage-calculator', { items: [{ item: 'fridge', qty: 2 }] });
  assert.equal(two.values.rows[0].running.n, rows[0].running.n);
});

test('temperature converters refuse values below absolute zero', () => {
  for (const slug of ['celsius-to-fahrenheit', 'celsius-to-kelvin', 'fahrenheit-to-kelvin']) {
    const t = tool(slug);
    const base = resolveDefaults(t, { today: '2026-12-26', localZone: 'UTC' });
    for (const [value, from] of [[-273.16, 'c'], [-459.7, 'f'], [-0.01, 'k']]) {
      const r = runTool(t, { ...base, value, from });
      assert.equal(r.ok, false, `${slug} ${value} ${from}`);
      assert.match(r.errorCode, /below_absolute_zero|below_min/);
    }
    assert.equal(runTool(t, { ...base, value: 0, from: 'k' }).ok, true);
  }
});

test('moon phase: 1 January 2027 is a waning crescent', () => {
  const v = run('moon-phase', { date: '2027-01-01' }).values;
  assert.equal(v.phase, 'waningCrescent');
  assert.equal(v.nextNew, '2027-01-07');
});

test('sightseeing planner: clock times round to the minute like the day length', () => {
  // 09:30 + 340.5 min = 15:10:30, shown as 15:11 with a day length of 5 h 41 min.
  const input = exInput('sightseeing-day-planner', '3stops');
  assert.equal(shown('sightseeing-day-planner', input, 'finish'), '15:11');
  assert.equal(shown('sightseeing-day-planner', input, 'total'), '5 h 41 min');
});

test('daylight saving dates: the table starts with the changes still ahead', () => {
  const v = run('daylight-saving-time-dates', { zone: 'Europe/Bucharest', from: '2026-12-26' }).values;
  assert.equal(v.nextDate, '2027-03-28');
  assert.equal(v.changes[0].date, '2027-03-28');
  assert.ok(v.changes.every((c) => c.date >= '2026-12-26'));
  assert.equal(run('daylight-saving-time-dates', { zone: 'Europe/Berlin', from: '2027-03-28' }).values.changes[0].date, '2027-03-28');
});

test('corn yield: the method gives the factor the engine uses', () => {
  assert.match(methodText('corn-yield-calculator'), /bu\/ac x 0\.06277 = t\/ha/);
  assert.equal(Math.round(((56 * 0.45359237) / 1000 / 0.40468564224) * 1e5) / 1e5, 0.06277);
});

test('double rounding: each result is rounded once, for the page', () => {
  const cases = [
    ['shower-cost-calculator', 'default', 'kwh', '2.6 kWh'],
    ['roof-snow-load-calculator', 'school', 'loadOther', '1.82 kN/m²'],
    ['flow-rate-calculator', 'pipe-50mm', 'area', '19.63 cm²'],
    ['voltage-divider-calculator', 'nine-volt', 'current', '612.24 µA'],
    ['percent-yield-calculator', 'aspirin', 'lossPct', '14.13%'],
    ['specific-heat-calculator', 'kettle', 'btu', '317.4 BTU'],
    ['line-intersection-calculator', 'points-standard', 'angle', '82.87 °'],
    ['aquarium-volume-calculator', 'hex-marine', 'result', '128.6 L'],
  ];
  for (const [slug, id, path, want] of cases) {
    const input = id === 'default' ? {} : exInput(slug, id);
    assert.equal(shown(slug, input, path), want, slug);
  }
  assert.equal(cell('musical-note-frequency-calculator', {}, 2, 'hz'), '293.66 Hz'); // D4 = 293.6648 Hz
  assert.equal(cell('potential-energy-calculator', exInput('potential-energy-calculator', 'height-for-1kj'), 1, 'energy'), '163.15 J');
});

test('pairs carry: 63.5 kg is 10 st 0 lb, 1.828 m is 6 ft 0 in, 4 lb 0 oz of fish', () => {
  const kg = run('kg-to-stone', { value: 63.5, from: 'kg' }).values;
  assert.equal(kg.stonePounds, '10 st 0 lb');
  assert.equal(run('feet-to-meters', { value: 1.828, from: 'm' }).values.feetInches, '6 ft 0 in'); // 71.97 in
  assert.equal(run('cm-to-inches', { value: 182.8, from: 'cm' }).values.feetInches, '6 ft 0 in');
  const fish = run('fish-weight-calculator', { unit: 'in', length: 20, girth: 12.648, divisor: 800 }).values;
  assert.equal(fish.lbOz, '4 lb 0 oz'); // 3.9993 lb
  // The large part is grouped, in English and in other languages; decimals are not.
  assert.equal(formatValue('unitPair', '1000 ft 0 in'), '1,000 ft 0 in');
  assert.equal(formatValue('unitPair', '1000 ft 0 in', { locale: 'de' }), '1.000 ft 0 in');
  assert.equal(formatValue('unitPair', '5 ft 8.9 in'), '5 ft 8.9 in');
  assert.equal(formatValue('unitPair', '5 ft 8.9 in', { locale: 'de' }), '5 ft 8,9 in');
});

test('engine hours: the speed table follows the unit chosen', () => {
  const kmh = runEx('engine-hours-to-miles-converter', 'boat').values.table;
  assert.ok(kmh.every((r) => r.speed.u === 'km/h'));
  assert.deepEqual(kmh.map((r) => r.speed.n), [15, 30, 40, 50, 55, 65, 80]);
  assert.ok(Math.abs(kmh[0].miles.n - (500 * 15) / 1.609344) < 1e-6);
  assert.ok(runEx('engine-hours-to-miles-converter', 'car').values.table.every((r) => r.speed.u === 'mph'));
});

test('alcohol by volume: diluting shows the alcohol by weight too', () => {
  assert.equal(shown('alcohol-by-volume-calculator', exInput('alcohol-by-volume-calculator', 'dilute'), 'pureG'), '331.48 g'); // 420 mL x 0.78924
});

test('grams to cups: 48 teaspoons to the cup, and 2 tablespoons are 0.13 cup', () => {
  const butter = runEx('grams-to-cups-converter', 'butter').values;
  assert.equal(butter.usCups, 0.13);
  const water = run('grams-to-cups-converter', { ingredient: 'water', amount: 2, unit: 'usCup' }).values;
  assert.deepEqual([water.tbsp, water.tsp], [32, 96]);
  assert.match(methodText('grams-to-cups-converter'), /48 teaspoons/);
  assert.match(methodText('grams-to-cups-converter'), /teaspoon = 4\.93 ml/);
});

test('pet travel cost: the per head lines say per pet', () => {
  const labels = tool('pet-travel-cost-calculator').inputs.map((i) => i.label);
  assert.ok(labels.includes('Travel crate, per pet'));
  assert.ok(!labels.some((l) => /per person/.test(l)));
});

test('pet travel checklist: no treatment hours where no treatment applies', () => {
  const cat = runEx('pet-travel-document-checklist', 'vaccine30').values;
  assert.deepEqual([cat.hours, cat.window], [null, null]);
  assert.equal(run('pet-travel-document-checklist').values.hours, null);
  assert.equal(typeof runEx('pet-travel-document-checklist', 'eu').values.hours, 'number');
});

test('density altitude: the method gives the gas constant and density the engine uses', () => {
  assert.match(methodText('density-altitude-calculator'), /R = 8\.31432 \/ 0\.0289644 = 287\.053 J\/\(kg K\)/);
  assert.equal(Math.round((8.31432 / 0.0289644) * 1000) / 1000, 287.053);
  assert.equal(Math.round((101325 / ((8.31432 / 0.0289644) * 288.15)) * 1000) / 1000, 1.225);
});

test('nearby values: every row reads as it converts, without repeats', () => {
  const qty = (n) => formatValue('qty', { n, u: '' }).replace(/,/g, '');
  const rowsOf = (slug, input) => run(slug, input).values.nearby;
  const nm = rowsOf('nanometers-to-meters', exInput('nanometers-to-meters', 'm'));
  assert.deepEqual(nm.map((r) => [qty(r.from.n), qty(r.to.n)]), [['0', '0'], ['0.000001', '1000'], ['0.000002', '2000'], ['0.000003', '3000']]);
  const quarter = rowsOf('feet-to-miles', exInput('feet-to-miles', 'quarter'));
  assert.deepEqual(quarter.map((r) => r.from.n), [0.05, 0.15, 0.25, 0.35, 0.45]);
  const km = rowsOf('feet-to-km', {}).map((r) => qty(r.to.n));
  assert.equal(new Set(km).size, km.length, km.join(' '));
  // Tiny, ordinary and huge values in several units: each row other than the
  // value entered is exact as shown, and no two rows show the same.
  for (const [value, from, to, dim] of [[0.000001, 'm', 'in', 'length'], [0.25, 'mi', 'km', 'distance'], [10000, 'ft', 'km', 'length'],
    [5.000001, 'm', 'ft', 'length'], [999.99, 'kg', 'lb', 'mass'], [123456.789, 'ft', 'm', 'length'], [1e9, 'km', 'mi', 'distance'], [7.5e-7, 'm', 'in', 'length']]) {
    const rows = convertUnits({ value, from, to }, dim).nearby;
    assert.ok(rows.some((r) => r.from.n === value));
    for (const r of rows) if (r.from.n !== value) assert.equal(Number(qty(r.from.n)), r.from.n, `${value} ${from}: row ${r.from.n}`);
    for (let i = 1; i < rows.length; i++) {
      assert.ok(rows[i].from.n > rows[i - 1].from.n);
      assert.notEqual(qty(rows[i].to.n), qty(rows[i - 1].to.n), `${value} ${from}: rows ${i - 1} and ${i}`);
    }
  }
  // Temperatures: no row below absolute zero, and the value entered is kept.
  const f = run('celsius-to-fahrenheit', { value: -459.67, from: 'f' }).values.nearby;
  assert.equal(f[0].from.n, -459.67);
  assert.ok(f.every((r) => r.from.n >= -459.67));
  assert.deepEqual(nearbyValues(0, 5, (v) => v), [0, 5, 10]);
});

test('port length and reverberation: the texts give the speed of sound used', () => {
  assert.equal(Math.round(J4T_C * 100) / 100, 343.24);
  assert.match(methodText('port-length-calculator'), /c = 343\.24 m\/s/);
  assert.match(methodText('reverberation-time-calculator'), /c = 343\.24 m\/s/);
  assert.match(methodText('reverberation-time-calculator'), /24 ln\(10\) \/ 343\.24 = 0\.16100/);
  assert.equal(Math.round(((24 * Math.LN10) / J4T_C) * 1e5) / 1e5, 0.161);
  assert.ok(run('port-length-calculator').assumptions.some((a) => a.includes('(343.24 m/s)')));
});

test('wind correction: a wind across the course has no headwind', () => {
  const cross = exInput('wind-correction-angle-calculator', 'cross');
  assert.equal(run('wind-correction-angle-calculator', cross).values.headwind.n, 0);
  assert.equal(shown('wind-correction-angle-calculator', cross, 'headwind'), '0 kt');
  assert.equal(shown('wind-correction-angle-calculator', cross, 'crosswind'), '15 kt');
});

test('money counter: the US penny is on the list, as the method and the count say', () => {
  const t = tool('money-counter');
  assert.ok(!/US penny[^.]*show as not on the current list/.test(t.limits.join(' ')));
  assert.match(t.limits.join(' '), /The US penny, no longer struck for circulation since 2025, is still in circulation and stays on the US list/);
  assert.match(methodText('money-counter'), /coins 0\.01, 0\.05, 0\.10, 0\.25, 0\.50, 1\)/);
  const jar = runEx('money-counter', 'coin-jar').values;
  const penny = jar.rows.find((r) => r.value === 0.01);
  assert.deepEqual([penny.kind, penny.status], ['coin', 'current']);
});

test('earth curvature: with refraction the bulge is labelled as the apparent one', () => {
  const t = tool('earth-curvature-calculator');
  const label = (path) => t.output.stats.find((s) => s.path === path).label;
  assert.equal(label('bulgeRefr'), 'Apparent bulge at mid distance (with refraction)');
  const refr = runEx('earth-curvature-calculator', 'island-20km').values;
  assert.equal(refr.bulge, null);
  assert.equal(formatValue('qty', refr.bulgeRefr), '6.83 m');
  const geo = runEx('earth-curvature-calculator', 'drop-10km').values;
  assert.equal(geo.bulgeRefr, null);
  assert.equal(formatValue('qty', geo.bulge), '1.96 m');
});

test('three phase: the working shows the step of the mode', () => {
  const steps = (input) => run('three-phase-current-calculator', input).values.rows.map((r) => r.step);
  const power = steps(exInput('three-phase-current-calculator', 'power-32a'));
  assert.ok(power.includes('apparentI') && power.includes('currentIn'));
  assert.ok(!power.includes('apparent') && !power.includes('current'));
  assert.equal(tool('three-phase-current-calculator').terms.apparentI, 'Apparent power S = √3 x V x I');
  assert.ok(steps(exInput('three-phase-current-calculator', 'heater-10kw')).includes('apparent'));
  assert.ok(steps({ find: 'current', pUnit: 'kva', power: 12 }).includes('apparentKva'));
});

test('board and batten siding: the strip left open at the end is stated', () => {
  const v = runEx('board-and-batten-calculator', 'siding').values;
  assert.deepEqual([v.boards, v.lastBoard, v.endGap], [31, { n: 7.25, u: 'in' }, { n: 0.25, u: 'in' }]);
  assert.equal(31 * 7.25 + 30 * 0.5 + v.endGap.n, 240); // the 20 ft wall
  assert.equal(run('board-and-batten-calculator', { ...exInput('board-and-batten-calculator', 'siding'), wallWidth: 10 }).values.endGap, null);
  assert.match(methodText('board-and-batten-calculator'), /leaving 0\.25 in/);
});

test('plurals: a unit word after 1 is singular', () => {
  assert.equal(formatValue('qty', { n: 1, u: 'days' }), '1 day');
  assert.equal(formatValue('qty', { n: 0.99999, u: 'cords' }), '1 cord');
  assert.equal(formatValue('qty', { n: -1, u: 'years' }), '-1 year');
  assert.equal(formatValue('qty', { n: 1.5, u: 'days' }), '1.5 days');
  assert.equal(formatValue('qty', { n: 2, u: 'stères' }), '2 stères');
  assert.equal(formatValue('qty', { n: 1, u: 'million light-years' }), '1 million light-years');
  assert.equal(formatValue('qty', { n: 1, u: 'ms' }), '1 ms');
  assert.equal(formatValue('cents', 1), '1 cent');
  assert.equal(formatValue('monthsDec', 1), '1 month');
  assert.equal(shown('cord-wood-calculator', {}, 'headline'), '1 cord');
  assert.equal(shown('time-dilation-calculator', exInput('time-dilation-calculator', 'earth-surface'), 'result'), '1 day');
  assert.equal(runEx('millionaire-calculator', 'young').values.verdict, 'Reached in 36 years and 1 month');
});

test('turbo size and rolling offset: the texts give the values used', () => {
  assert.equal(Math.round(J4E_R_AIR * 1000) / 1000, 287.058);
  assert.match(methodText('turbo-size-calculator'), /R = 287\.058 J\/\(kg K\)/);
  assert.ok(run('turbo-size-calculator').assumptions.some((a) => a.includes('R = 287.058 J/(kg K)')));
  assert.equal(shown('rolling-offset-calculator', exInput('rolling-offset-calculator', 'fortyfive'), 'multiplier'), '1.414');
  assert.equal(shown('rolling-offset-calculator', exInput('rolling-offset-calculator', 'sixty'), 'multiplier'), '1.155');
  assert.match(methodText('rolling-offset-calculator'), /multipliers 1\.414 at 45°, 1\.155 at 60°/);
});
