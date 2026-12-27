// World maps for the figures of this family: the antipode (ksAntipode).
// Longitude is drawn across and latitude up, in degrees, at the same scale (an
// equirectangular projection), with the land of Natural Earth 1:110m (public
// domain, see lib/tools-engine/data/world-land-110m.js).
//
// Only this family's engines import this file, so the browser loads the land
// in this family's engine chunk, on the pages that draw a world map, and never
// in the shared bundle of every tool page (lib/tools-engine/engine-client.js).

import { WORLD_LAND_110M } from '../../data/world-land-110m.js';
import { figure, figLabel } from '../../figure.js';

// The land rings in degrees: the module keeps them in tenths of a degree.
let land = null;
export function landRings() {
  if (!land) land = WORLD_LAND_110M.map((r) => r.map((v) => v / 10));
  return land;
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
