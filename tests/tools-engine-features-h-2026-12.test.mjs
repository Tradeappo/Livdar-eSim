// The world maps, the airports drawing and the cycloid drawing of four tools
// (output.figure): the antipode and the flight route on a world map of the
// Natural Earth land, the nearest airports by distance and direction, and the
// cycloid with its rolling circle. Expected values are worked out
// independently of the engines, each test says how: by hand from the formula
// it names, with its own haversine, bearing and vector arithmetic, or from the
// result's own numbers where the drawing must agree with them.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { figureModel, figure, figLabel } from '../lib/tools-engine/figure.js';
import { PAGE_TOOLS } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { formatValue } from '../lib/tools-engine/format.js';
import { placeIndex, searchPlaces } from '../lib/tools-engine/places.js';
import { WORLD_LAND_110M } from '../lib/tools-engine/data/world-land-110m.js';
import { greatCircle, mapLines } from '../lib/tools-engine/families/k2sci/world-map.js';
import { ringStep } from '../lib/tools-engine/engines/geo.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const en = (format, v) => formatValue(format, v, { currency: 'EUR' });
const PLACES = placeIndex(JSON.parse(fs.readFileSync(path.join(ROOT, 'public/toolkit/data/places.json'), 'utf8')));
const placeOf = (v) => (typeof v === 'string' ? PLACES.get(v.toUpperCase()) || searchPlaces(PLACES, v, { limit: 1, kinds: ['city'] })[0] || null : v);
const tool = (slug) => PAGE_TOOLS.find((t) => t.slug === slug);
const defaults = (t) => resolveDefaults(t, { today: '2026-12-27', localZone: 'UTC' });
// A run of a tool on its defaults and the input given (places by code or name).
function run(slug, input = {}) {
  const t = tool(slug);
  const own = Object.fromEntries(Object.entries(input).map(([k, v]) => [k, t.inputs.find((f) => f.name === k)?.type === 'place' ? placeOf(v) : v]));
  const r = runTool(t, { ...defaults(t), ...own }, { places: PLACES });
  assert.equal(r.ok, true, `${slug} ${r.errorCode}`);
  return r;
}
const model = (slug, r) => figureModel(tool(slug).output.figure, r.values.figure, en, 'en');
// The centre and radius of each circle drawn as two arcs (dots and circles):
// "M{x - r} {y}a{r} {r} 0 1 0 {2r} 0a...".
const circlesOf = (d) => [...d.matchAll(/M(-?[\d.]+) (-?[\d.]+)a([\d.]+) /g)].map((m) => ({ x: Number(m[1]) + Number(m[3]), y: Number(m[2]), r: Number(m[3]) }));
const pointsOf = (d) => [...d.matchAll(/[ML](-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g)].map((m) => [Number(m[1]), Number(m[2])]);
const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what}: ${a} vs ${b}`);

// Independent spherical arithmetic (not the engines' code).
const RAD = Math.PI / 180;
const R_EARTH = 6371.0088; // IUGG mean radius, km
const haversine = (a, b) => {
  const h = Math.sin(((b.lat - a.lat) * RAD) / 2) ** 2 + Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.sin(((b.lon - a.lon) * RAD) / 2) ** 2;
  return 2 * R_EARTH * Math.asin(Math.sqrt(h));
};
const bearing = (a, b) => {
  const y = Math.sin((b.lon - a.lon) * RAD) * Math.cos(b.lat * RAD);
  const x = Math.cos(a.lat * RAD) * Math.sin(b.lat * RAD) - Math.sin(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.cos((b.lon - a.lon) * RAD);
  return ((Math.atan2(y, x) / RAD) + 360) % 360;
};
const vec = (lat, lon) => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)];
const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
const arcDeg = (u, v) => Math.atan2(Math.hypot(...cross(u, v)), dot(u, v)) / RAD;

// ---- The land outline ---------------------------------------------------------------------------

test('land: Natural Earth 1:110m land in a module of at most 30 KB, in tenths of a degree', () => {
  const file = path.join(ROOT, 'lib/tools-engine/data/world-land-110m.js');
  const bytes = fs.statSync(file).size;
  assert.ok(bytes <= 30 * 1024, `${bytes} bytes`);
  // The rings and points the module was built with (header of the module).
  assert.equal(WORLD_LAND_110M.length, 126);
  assert.equal(WORLD_LAND_110M.reduce((n, r) => n + r.length / 2, 0), 2928);
  for (const r of WORLD_LAND_110M) {
    assert.ok(r.length >= 6 && r.length % 2 === 0);
    for (let i = 0; i < r.length; i += 2) {
      assert.ok(Number.isInteger(r[i]) && r[i] >= -1800 && r[i] <= 1800, `x ${r[i]}`);
      assert.ok(Number.isInteger(r[i + 1]) && r[i + 1] >= -900 && r[i + 1] <= 900, `y ${r[i + 1]}`);
    }
  }
  // Outer rings anticlockwise, one hole the other way round (the Caspian Sea):
  // by the shoelace formula on the points as they are.
  const area2 = (r) => { let s = 0; for (let i = 0; i < r.length; i += 2) { const j = (i + 2) % r.length; s += r[i] * r[j + 1] - r[j] * r[i + 1]; } return s; };
  assert.equal(WORLD_LAND_110M.filter((r) => area2(r) < 0).length, 1);
  // Land where there is land, sea where there is sea, with the nonzero rule
  // the drawing fills by: the winding number of the rings round a point.
  const winding = (x, y) => {
    let w = 0;
    for (const r of WORLD_LAND_110M) {
      for (let i = 0; i < r.length; i += 2) {
        const j = (i + 2) % r.length;
        const [x1, y1, x2, y2] = [r[i], r[i + 1], r[j], r[j + 1]];
        const side = (x2 - x1) * (y - y1) - (x - x1) * (y2 - y1);
        if (y1 <= y && y2 > y && side > 0) w++;
        else if (y1 > y && y2 <= y && side < 0) w--;
      }
    }
    return w;
  };
  const land = (lon, lat) => winding(lon * 10, lat * 10) !== 0;
  assert.equal(land(-3.7, 40.4), true, 'Madrid');
  assert.equal(land(20, 5), true, 'central Africa');
  assert.equal(land(-60, -10), true, 'Amazon');
  assert.equal(land(135, -25), true, 'central Australia');
  assert.equal(land(-150, 0), false, 'Pacific');
  assert.equal(land(-30, 30), false, 'Atlantic');
  assert.equal(land(50.5, 42), false, 'Caspian Sea, a hole in the land');
});

// Static imports only (dynamic import() is a separate chunk, as the family engines are).
function staticImports(file) {
  const src = fs.readFileSync(file, 'utf8');
  const specs = [...src.matchAll(/(?:^|\n)\s*(?:import|export)\s[^;]*?from\s*['"]([^'"]+)['"]/g), ...src.matchAll(/(?:^|\n)\s*import\s*['"]([^'"]+)['"]/g)].map((m) => m[1]);
  return specs.filter((s) => s.startsWith('.')).map((s) => {
    const base = path.resolve(path.dirname(file), s);
    return [base, `${base}.js`, `${base}.jsx`, path.join(base, 'index.js')].find((c) => fs.existsSync(c) && fs.statSync(c).isFile());
  }).filter(Boolean);
}
function reaches(from, target) {
  const seen = new Set([from]); const queue = [from];
  while (queue.length) {
    const f = queue.shift();
    if (f === target) return true;
    for (const d of staticImports(f)) if (!seen.has(d)) { seen.add(d); queue.push(d); }
  }
  return false;
}

test('land: loaded only with the family engines that draw a world map, never by every tool page', () => {
  const land = path.join(ROOT, 'lib/tools-engine/data/world-land-110m.js');
  const at = (p) => path.join(ROOT, p);
  assert.equal(reaches(at('lib/tools-engine/families/k2sci/engines.js'), land), true);
  for (const p of ['components/toolkit/engine/EngineTool.jsx', 'lib/tools-engine/figure.js', 'lib/tools-engine/engine-client.js', 'lib/tools-engine/engines/core-functions.js']) {
    assert.equal(reaches(at(p), land), false, p);
  }
  // The two tools with a world map run engines of that family (loaded on demand).
  const loaders = fs.readFileSync(at('lib/tools-engine/families/engine-loaders.js'), 'utf8');
  assert.match(loaders, /'EVERYDAY\.ksAntipode': 'k2sci'/);
  assert.match(loaders, /'GEO\.ksRouteMap': 'k2sci'/);
  assert.equal(tool('flight-distance-calculator').fn, 'ksRouteMap');
});

// ---- The shared figure additions --------------------------------------------------------------------

test('figure: closed rings, names from the data, dots that labels keep clear of', () => {
  const SPEC = { label: 'A map', ratio: [2, 1], words: { here: 'Here' } };
  // Two rings: a square and a triangle; a point that repeats the one before
  // it and a last point back on the first are left out (Z closes the ring).
  const data = figure({
    shapes: [{ type: 'rings', rings: [[0, 0, 10, 0, 10, 0, 10, 10, 0, 10, 0, 0], [20, 0, 30, 0, 25, 8]], style: 'tint2' }],
    labels: [figLabel([25, 8], 'n', null, { name: 'JFK', value: { n: 5540, u: 'km' }, format: 'qty' })],
  });
  const m = figureModel(SPEC, data, en, 'en');
  const d = m.shapes[0].d;
  assert.equal((d.match(/M/g) || []).length, 2);
  assert.equal((d.match(/Z/g) || []).length, 2);
  assert.equal(pointsOf(d).length, 4 + 3);
  // A name is written as it is, with its value after a colon.
  assert.equal(m.labels[0].text, 'JFK: 5,540 km');
  // A label beside a row of dots marked avoid moves off the dot next to its own.
  const row = (avoid) => figureModel({ label: 'Dots', ratio: [2, 1] }, figure({
    shapes: [{ type: 'dots', points: [[0, 0], [0, 1.2]], size: 4, style: 'solid', ...(avoid ? { avoid: true } : {}) }, { type: 'line', from: [-10, -5], to: [10, -5], style: 'guide' }],
    labels: [figLabel([0, 0], 'n', 'A', { gap: 2 })],
  }), en, 'en');
  assert.equal(row(false).labels[0].dir, 'n');
  assert.notEqual(row(true).labels[0].dir, 'n');
  // An optional label that can only sit over such a dot is left out: here a
  // grid of dots 10 px apart round the one it names (the line sets the scale).
  const grid = [];
  for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) grid.push([i, j]);
  const crowded = figure({
    shapes: [{ type: 'dots', points: grid, size: 4, style: 'solid', avoid: true }, { type: 'line', from: [-14, -7], to: [14, 7], style: 'guide' }],
    labels: [figLabel([0, 0], 'n', 'A', { gap: 1, optional: true })],
  });
  assert.equal(figureModel({ label: 'Dots', ratio: [2, 1] }, crowded, en, 'en').labels.length, 0);
});

// ---- Antipode calculator ------------------------------------------------------------------------

test('antipode calculator: the place and its antipode half the map apart, mirrored across the equator', () => {
  // By hand: Madrid (40.4168, -3.7038) has its antipode at latitude -40.4168
  // and longitude -3.7038 + 180 = 176.2962.
  const r = run('antipode-calculator');
  const dots = r.values.figure.shapes.filter((s) => s.type === 'dots');
  assert.deepEqual(dots.map((s) => s.points[0]), [[-3.7038, 40.4168], [176.2962, -40.4168]]);
  // On screen the frame is the world, 360° across and 180° up, at one scale.
  const m = model('antipode-calculator', r);
  const frame = pointsOf(m.shapes[0].d);
  const x0 = Math.min(...frame.map((p) => p[0])); const x1 = Math.max(...frame.map((p) => p[0]));
  const y0 = Math.min(...frame.map((p) => p[1])); const y1 = Math.max(...frame.map((p) => p[1]));
  near((x1 - x0) / (y1 - y0), 2, 0.01, 'frame 2:1');
  const onScreen = ([lon, lat]) => [x0 + ((lon + 180) / 360) * (x1 - x0), y0 + ((90 - lat) / 180) * (y1 - y0)];
  const drawn = m.shapes.flatMap((s) => circlesOf(s.d)).filter((c) => c.r === 4);
  assert.equal(drawn.length, 2);
  for (const [i, p] of [[-3.7038, 40.4168], [176.2962, -40.4168]].entries()) {
    const [x, y] = onScreen(p);
    near(drawn[i].x, x, 0.15, 'dot x'); near(drawn[i].y, y, 0.15, 'dot y');
  }
  near(drawn[1].x - drawn[0].x, (x1 - x0) / 2, 0.2, 'half the map apart');
  near((drawn[0].y + drawn[1].y) / 2, (y0 + y1) / 2, 0.2, 'mirrored across the equator');
  // A place from the list is named by itself; the text alternative gives both points.
  const sh = run('antipode-calculator', { from: 'place', place: 'Shanghai' });
  const place = placeOf('Shanghai');
  assert.deepEqual(sh.values.figure.shapes.filter((s) => s.type === 'dots')[1].points[0], [Math.round((place.lon - 180) * 1e4) / 1e4, -place.lat]);
  assert.match(model('antipode-calculator', sh).aria, /Shanghai: 31° 13′/);
});

// ---- Flight distance calculator -----------------------------------------------------------------------

test('flight distance calculator: the route along the great circle, cut at the 180th meridian', () => {
  const jfk = placeOf('JFK'); const lhr = placeOf('LHR');
  const r = run('flight-distance-calculator', { origin: 'JFK', destination: 'LHR' });
  const lines = r.values.figure.shapes.filter((s) => s.type === 'polyline').map((s) => s.points);
  assert.equal(lines.length, 1);
  const route = lines[0];
  assert.deepEqual(route[0], [jfk.lon, jfk.lat].map((v) => Math.round(v * 1e4) / 1e4));
  assert.deepEqual(route[route.length - 1], [lhr.lon, lhr.lat].map((v) => Math.round(v * 1e4) / 1e4));
  // Every point on the plane of the great circle (its unit vector at right
  // angles to A x B), at most a degree of arc apart, adding up to the distance.
  const A = vec(jfk.lat, jfk.lon); const B = vec(lhr.lat, lhr.lon);
  const N = cross(A, B); const n = Math.hypot(...N); const U = N.map((c) => c / n);
  let total = 0;
  route.forEach(([lon, lat], i) => {
    assert.ok(Math.abs(dot(vec(lat, lon), U)) < 2e-6, `point ${i} off the great circle`);
    if (i) { const step = arcDeg(vec(route[i - 1][1], route[i - 1][0]), vec(lat, lon)); total += step; assert.ok(step <= 1.0001, `step ${step}`); }
  });
  near(total * RAD * R_EARTH, haversine(jfk, lhr), 0.5, 'length of the route, km');
  // The midpoint by the textbook formula: Bx = cos φ2 cos Δλ, By = cos φ2 sin Δλ,
  // φm = atan2(sin φ1 + sin φ2, √((cos φ1 + Bx)² + By²)), λm = λ1 + atan2(By, cos φ1 + Bx).
  const [p1, p2, dl] = [jfk.lat * RAD, lhr.lat * RAD, (lhr.lon - jfk.lon) * RAD];
  const Bx = Math.cos(p2) * Math.cos(dl); const By = Math.cos(p2) * Math.sin(dl);
  const latM = Math.atan2(Math.sin(p1) + Math.sin(p2), Math.sqrt((Math.cos(p1) + Bx) ** 2 + By ** 2)) / RAD;
  const lonM = jfk.lon + Math.atan2(By, Math.cos(p1) + Bx) / RAD;
  const half = greatCircle(jfk, lhr, arcDeg(A, B) / 2 + 1e-9);
  assert.equal(half.length, 3);
  near(half[1][0], latM, 1e-9, 'midpoint latitude'); near(half[1][1], lonM, 1e-9, 'midpoint longitude');

  // Tokyo Narita to San Francisco crosses the 180th meridian: the route leaves
  // the right edge and comes back on the left, at the same latitude. Where a
  // great circle meets the longitude λ: its points satisfy P · N = 0, so
  // tan φ = -(Nx cos λ + Ny sin λ) / Nz, and at λ = 180° tan φ = Nx / Nz.
  const nrt = placeOf('NRT'); const sfo = placeOf('SFO');
  const pac = run('flight-distance-calculator', { origin: 'NRT', destination: 'SFO' });
  const parts = pac.values.figure.shapes.filter((s) => s.type === 'polyline').map((s) => s.points);
  assert.equal(parts.length, 2);
  const end = parts[0][parts[0].length - 1]; const start = parts[1][0];
  assert.equal(end[0], 180); assert.equal(start[0], -180);
  assert.equal(end[1], start[1]);
  const Np = cross(vec(nrt.lat, nrt.lon), vec(sfo.lat, sfo.lon));
  near(end[1], Math.atan(Np[0] / Np[2]) / RAD, 0.05, 'latitude at the 180th meridian');
  // Eastwards all the way (to a ten thousandth of a degree, as the drawing keeps them).
  assert.ok(parts[0].every(([lon]) => lon >= nrt.lon - 1e-4 && lon <= 180) && parts[1].every(([lon]) => lon >= -180 && lon <= sfo.lon + 1e-4));
  // mapLines on its own: a path across the meridian at 179° and -179° is cut halfway.
  assert.deepEqual(mapLines([[10, 179], [20, -179]]), [[[179, 10], [180, 15]], [[-180, 15], [-179, 20]]]);
  // The same place twice is one dot and no line; the text alternative gives the distance.
  const same = run('flight-distance-calculator', { origin: 'JFK', destination: 'JFK' });
  assert.equal(same.values.figure.shapes.filter((s) => s.type === 'polyline').length, 0);
  assert.match(model('flight-distance-calculator', r).aria, /From: JFK, To: LHR, Great-circle distance: 5,540 km$/);
});

// ---- Nearest airport finder -------------------------------------------------------------------------

test('nearest airport finder: each airport at its true distance and bearing from the centre, north up', () => {
  // By hand for Barcelona Airport (BCN) from Barcelona (41.389, 2.159): the
  // haversine distance on a sphere of 6371.0088 km and the initial bearing
  // atan2(sin Δλ cos φ2, cos φ1 sin φ2 - sin φ1 cos φ2 cos Δλ), then the
  // azimuthal equidistant position x = d sin θ, y = d cos θ.
  const r = run('nearest-airport-finder');
  const place = defaults(tool('nearest-airport-finder')).place;
  const bcn = PLACES.airports.find((a) => a.iata === 'BCN');
  const d = haversine(place, bcn); const th = bearing(place, bcn);
  near(d, 12.2, 0.05, 'distance km'); near(th, 213, 0.5, 'bearing');
  const fig = r.values.figure;
  const airports = fig.shapes.find((s) => s.type === 'dots' && s.style === 'solid');
  assert.equal(airports.points.length, 5);
  near(airports.points[0][0], d * Math.sin(th * RAD), 1e-3, 'x');
  near(airports.points[0][1], d * Math.cos(th * RAD), 1e-3, 'y');
  // Every airport at its own distance from the centre (the table's distance).
  r.values.airports.forEach((a, i) => near(Math.hypot(...airports.points[i]), a.km, 0.051, a.iata));
  // Rings at round distances: 1, 2 or 5 times a power of ten, at most four rings.
  assert.deepEqual(fig.shapes.filter((s) => s.type === 'circle').map((s) => s.r), [50, 100, 150]);
  assert.equal(ringStep(140.3), 50); assert.equal(ringStep(268.2), 100); assert.equal(ringStep(46.6), 20);
  assert.equal(ringStep(0.4), 1); assert.equal(ringStep(3700), 1000);
  // North up: the arrow points up from the outer ring, and N sits above it.
  const m = model('nearest-airport-finder', r);
  const north = m.labels.find((l) => l.text === 'N');
  const centre = m.shapes.flatMap((s) => circlesOf(s.d)).find((c) => c.r === 4);
  assert.ok(north.top / 100 * m.h < centre.y - 40);
  near(north.left / 100 * m.w, centre.x, 0.2, 'N above the centre');
  // The codes, the note and the text alternative with each distance and bearing.
  assert.deepEqual(m.labels.filter((l) => /^[A-Z]{3}$/.test(l.text)).map((l) => l.text).sort(), ['BCN', 'GRO', 'ILD', 'LEU', 'REU']);
  assert.match(m.aria, /exact; distances between airports are not to scale\. Centre: Barcelona, BCN: 12\.2 km \(213°\), GRO: 76\.1 km/);
  // From an airport the airport itself is the centre, not a dot of its own.
  const fromBcn = run('nearest-airport-finder', { place: 'BCN' });
  assert.equal(fromBcn.values.figure.shapes.find((s) => s.type === 'dots' && s.style === 'solid').points.length, 4);
});

// ---- Cycloid calculator --------------------------------------------------------------------------------

test('cycloid calculator: the point on the rolling circle at 0, 90 and 180 degrees', () => {
  // By hand, in units of the radius: the centre at (θ, 1), the point at
  // (θ - sin θ, 1 - cos θ): (0, 0) at 0°, (π/2 - 1, 1) at 90°, (π, 2) at 180°;
  // the results give the same point times r = 10 cm.
  for (const [angle, ux, uy] of [[0, 0, 0], [90, Math.PI / 2 - 1, 1], [180, Math.PI, 2]]) {
    const r = run('cycloid-calculator', { angle });
    const fig = r.values.figure;
    const [P] = fig.shapes.find((s) => s.type === 'dots' && s.style === 'solidAccent').points;
    const [C] = fig.shapes.find((s) => s.type === 'dots' && s.style === 'solid').points;
    near(P[0], ux, 1e-4, `x at ${angle}`); near(P[1], uy, 1e-4, `y at ${angle}`);
    near(C[0], angle * RAD, 1e-4, `centre at ${angle}`); assert.equal(C[1], 1);
    near(r.values.x.n, 10 * ux, 1e-5, 'result x'); near(r.values.y.n, 10 * uy, 1e-5, 'result y');
    // On screen the point is on the drawn circle (one scale for x and y).
    const m = model('cycloid-calculator', r);
    const circles = m.shapes.flatMap((s) => circlesOf(s.d));
    const wheel = circles.reduce((a, b) => (b.r > a.r ? b : a));
    const dotP = circles.find((c) => c.r === 4);
    near(Math.hypot(dotP.x - wheel.x, dotP.y - wheel.y), wheel.r, 0.25, `P on the circle at ${angle}`);
    // The angle is marked from the radius down to the ground, but not at 0°.
    assert.equal(fig.shapes.some((s) => s.type === 'angle'), angle > 0);
  }
  assert.equal(run('cycloid-calculator', { angle: 270 }).values.figure.shapes.find((s) => s.type === 'angle').reflex, true);
  // The arch is 2πr wide under it, and with more than one arch the note says the first is drawn.
  const one = model('cycloid-calculator', run('cycloid-calculator'));
  assert.ok(one.labels.some((l) => l.text === '2πr = 62.83 cm'));
  assert.equal(one.note, 'Drawn to scale');
  assert.match(one.aria, /r = 10 cm, θ = 90 °, x = 5\.71 cm, y = 10 cm, s = 11\.72 cm, 2πr = 62\.83 cm, 2r = 20 cm$/);
  assert.equal(model('cycloid-calculator', run('cycloid-calculator', { arches: 4 })).note, 'Drawn to scale: the first arch');
});

// ---- The results are unchanged -----------------------------------------------------------------------

test('the four tools: default results and worked examples are unchanged by the drawings', () => {
  // Antipode: latitude changes sign, longitude moves by 180° (examples by hand).
  const anti = run('antipode-calculator');
  assert.equal(anti.values.latDms, '40° 25′ 0.5″ S'); assert.equal(anti.values.lonDms, '176° 17′ 46.3″ E');
  for (const [lat, lon, alat, alon] of [[40.4168, -3.7038, -40.4168, 176.2962], [39.9042, 116.4074, -39.9042, -63.5926], [90, 0, -90, 0]]) {
    const v = run('antipode-calculator', { lat, lon }).values;
    near(v.latitude.n, alat, 1e-9, 'latitude'); near(v.longitude.n, alon, 1e-9, 'longitude');
  }
  // Flight distance: haversine on 6371.0088 km; time at 800 km/h plus 30 minutes.
  for (const [o, dst, km, mi, nmi, deg, h, min] of [['JFK', 'LHR', 5540, 3442, 2991, 51, 7, 25], ['LAX', 'SYD', null, null, null, null, null, null]]) {
    const v = run('flight-distance-calculator', { origin: o, destination: dst }).values;
    const d = haversine(placeOf(o), placeOf(dst));
    assert.equal(v.km, Math.round(d)); assert.equal(v.miles, Math.round(d / 1.609344)); assert.equal(v.nauticalMiles, Math.round(d / 1.852));
    assert.equal(v.bearing, Math.round(bearing(placeOf(o), placeOf(dst))));
    assert.equal(v.duration.minutes, Math.round((d / 800 + 0.5) * 60));
    if (km !== null) assert.deepEqual([v.km, v.miles, v.nauticalMiles, v.bearing, v.duration.h, v.duration.m], [km, mi, nmi, deg, h, min]);
  }
  // Nearest airports: the five nearest to Barcelona, by the haversine distance.
  const rows = run('nearest-airport-finder').values.airports;
  assert.deepEqual(rows.map((a) => [a.iata, a.km]), [['BCN', 12.2], ['GRO', 76.1], ['REU', 87], ['LEU', 122.5], ['ILD', 140.3]]);
  const place = defaults(tool('nearest-airport-finder')).place;
  for (const a of rows) near(a.km, haversine(place, PLACES.airports.find((x) => x.iata === a.iata)), 0.051, a.iata);
  // Cycloid: arch 8r, area 3πr², base 2πr, height 2r, x = r(θ - sin θ),
  // y = r(1 - cos θ), s = 4r(1 - cos(θ / 2)), radius of curvature 4r sin(θ / 2).
  const cases = [[{}, 10, 1, 90], [{ unit: 'm', measure: 'd', size: 0.7, arches: 10, angle: 180 }, 0.35, 10, 180], [{ unit: 'in', measure: 'r', size: 13, arches: 1, angle: 120 }, 13, 1, 120]];
  for (const [input, rr, n, deg] of cases) {
    const v = run('cycloid-calculator', input).values;
    const t = deg * RAD;
    const want = { length: n * 8 * rr, arch: 8 * rr, area: n * 3 * Math.PI * rr * rr, base: n * 2 * Math.PI * rr, height: 2 * rr, x: rr * (t - Math.sin(t)), y: rr * (1 - Math.cos(t)), s: 4 * rr * (1 - Math.cos(t / 2)), curvature: 4 * rr * Math.sin(t / 2) };
    for (const [k, w] of Object.entries(want)) near(v[k].n, w, 1e-6 * Math.max(1, w), `cycloid ${k}`);
  }
  // The table, the chart and the stats of the cycloid are still there beside the drawing.
  const cy = tool('cycloid-calculator').output;
  assert.ok(cy.chart && cy.table && cy.figure);
});
