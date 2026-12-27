// World maps for the figures of this family: the antipode (ksAntipode) and
// the flight route (ksRouteMap, the engine of the flight distance tool).
// Longitude is drawn across and latitude up, in degrees, at the same scale (an
// equirectangular projection), with the land of Natural Earth 1:110m (public
// domain, see lib/tools-engine/data/world-land-110m.js).
//
// Only this family's engines import this file, so the browser loads the land
// in this family's engine chunk, on the pages that draw a world map, and never
// in the shared bundle of every tool page (lib/tools-engine/engine-client.js).

import { WORLD_LAND_110M } from '../../data/world-land-110m.js';
import { figure, figLabel } from '../../figure.js';

const RAD = Math.PI / 180;

// The land rings in degrees: the module keeps them in tenths of a degree.
let land = null;
export function landRings() {
  if (!land) land = WORLD_LAND_110M.map((r) => r.map((v) => v / 10));
  return land;
}

// A unit vector from latitude and longitude in degrees, and back.
const unitVector = (lat, lon) => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)];
const latLon = ([x, y, z]) => [Math.atan2(z, Math.hypot(x, y)) / RAD, Math.atan2(y, x) / RAD];

// Points [lat, lon] along the great circle from a to b ({ lat, lon }), at most
// `step` degrees of arc apart, by spherical linear interpolation of the unit
// vectors A and B: P(t) = (sin((1 - t) d) A + sin(t d) B) / sin d, where d is
// the angle between them (atan2 of |A x B| and A . B, exact for short and
// long routes alike). Null for one place twice, or for a place and its exact
// antipode, which every great circle through both joins.
export function greatCircle(a, b, step = 1) {
  const A = unitVector(a.lat, a.lon); const B = unitVector(b.lat, b.lon);
  const cross = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]];
  const d = Math.atan2(Math.hypot(...cross), A[0] * B[0] + A[1] * B[1] + A[2] * B[2]);
  if (d < 1e-9 || Math.PI - d < 1e-9) return null;
  const n = Math.max(2, Math.ceil(d / RAD / step));
  const out = [[a.lat, a.lon]];
  for (let i = 1; i < n; i++) {
    const k1 = Math.sin(((n - i) / n) * d) / Math.sin(d); const k2 = Math.sin((i / n) * d) / Math.sin(d);
    out.push(latLon([k1 * A[0] + k2 * B[0], k1 * A[1] + k2 * B[1], k1 * A[2] + k2 * B[2]]));
  }
  out.push([b.lat, b.lon]);
  return out;
}

// The lines of a route on the map, as [lon, lat] points: a step of more than
// 180° of longitude between two points crosses the 180th meridian, so the line
// ends on that edge at the latitude interpolated between the two points and
// goes on from the other edge.
export function mapLines(path) {
  const lines = [[]];
  let prev = null;
  for (const [lat, raw] of path) {
    // A point on the 180th meridian keeps the side of the point before it.
    const lon = prev && Math.abs(Math.abs(raw) - 180) < 1e-9 ? (prev[1] < 0 ? -180 : 180) : raw;
    if (prev && Math.abs(lon - prev[1]) > 180) {
      const edge = prev[1] > 0 ? 180 : -180;
      const t = (edge - prev[1]) / (lon + 2 * edge - prev[1]);
      const latX = prev[0] + t * (lat - prev[0]);
      lines[lines.length - 1].push([edge, latX]);
      lines.push([[-edge, latX]]);
    }
    lines[lines.length - 1].push([lon, lat]);
    prev = [lat, lon];
  }
  return lines.filter((l) => l.length >= 2);
}

// A world map: its frame (-180° to 180° across, -90° to 90° up), the land, the
// equator, then the routes (lines of [lon, lat]) and the dots, with labels.
export function worldMap({ lines = [], dots = [], labels = [], aria, note }) {
  return figure({
    shapes: [
      { type: 'rect', at: [-180, -90], w: 360, h: 180, style: 'guide' },
      { type: 'rings', rings: landRings(), style: 'tint2' },
      { type: 'line', from: [-180, 0], to: [180, 0], style: 'guide' },
      ...lines.map((points) => ({ type: 'polyline', points, style: 'blue' })),
      ...dots,
    ],
    labels,
    aria,
    note,
  });
}

// A point of the map with its label (a name from the data, or a word): above
// the dot, or below it near the top edge, so the map keeps its full size.
export const mapDot = (lon, lat, style) => ({ type: 'dots', points: [[lon, lat]], size: 4, style });
export const mapLabel = (lon, lat, opts) => figLabel([lon, lat], lat > 60 ? 's' : 'n', null, { gap: 7, inside: true, ...opts });
