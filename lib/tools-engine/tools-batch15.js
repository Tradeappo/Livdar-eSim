// Batch 15 of the Universal Tools Engine registry (2026-12-18): a validated
// opportunity of discovery round B that was never built, the square footage
// and floor area calculator. Ids continue the K prefix. The measured evidence
// is in the private seo-data repository; no figure is repeated here (this
// repository is public). HOLD until the owner approves it.

import { schemaField as f } from './core.js';
import { AREA_ROWS } from './engines/batch15.js';

const NIST = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };
const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const rowKeys = Array.from({ length: AREA_ROWS }, (_, i) => `r${i + 1}`);

export function batch15Tools(currency) {
  return [
    {
      id: 'K0023', category: 'relocation', family: 'home', slug: 'square-footage-calculator', fn: 'floorArea',
      status: 'HOLD', researchDecision: 'DISCOVERY_2026_12_17_B_VALIDATED', riskClass: 'low', batch: 15,
      engineId: 'EVERYDAY', sourceIds: ['nistUnits'], sources: [NIST],
      name: 'Square Footage Calculator', line: 'Floor area of rooms in ft² and m², with cost',
      title: 'Square Footage Calculator: Room and Floor Area in ft² and m² | LIVDAR',
      description: 'Add up the floor area of rooms from length and width, with triangles, circles and cut outs, in ft², m² and yd², plus a flooring or rent cost.',
      h1: 'Square footage calculator',
      intro: 'Measure each room or part of a room and add a row for it. Split an L shaped room into two rectangles.',
      terms: {
        ...Object.fromEntries(rowKeys.map((k, i) => [k, `Area ${i + 1}`])),
        rect: 'Rectangle', tri: 'Triangle', circle: 'Circle', cut: 'Cut out (subtract)',
      },
      inputs: [
        f('unit', 'select', { label: 'Measured in', default: 'ft', options: opts([['ft', 'feet'], ['m', 'metres'], ['in', 'inches'], ['yd', 'yards'], ['cm', 'centimetres']]) }),
        f('areas', 'list', {
          label: 'Areas', minItems: 1, maxItems: AREA_ROWS,
          default: [{ label: 'r1', shape: 'rect', a: 12, b: 10 }, { label: 'r2', shape: 'rect', a: 8, b: 6 }],
          item: [
            f('label', 'select', { label: 'Area', options: opts(rowKeys.map((k, i) => [k, `Area ${i + 1}`])) }),
            f('shape', 'select', { label: 'Shape', options: opts([['rect', 'Rectangle'], ['tri', 'Triangle'], ['circle', 'Circle'], ['cut', 'Cut out (subtract)']]) }),
            f('a', 'number', { label: 'Length, base or diameter', exclusiveMin: 0, max: 1e7 }),
            f('b', 'number', { label: 'Width or height', required: false, exclusiveMin: 0, max: 1e7 }),
          ],
        }),
        f('wastePct', 'number', { label: 'Extra for cuts and waste', suffix: '%', default: 0, min: 0, max: 50, advanced: true }),
        f('price', 'number', { label: 'Price per square unit (flooring, paint, rent)', default: 0, min: 0, max: 1e9, advanced: true }),
        f('priceBasis', 'select', { label: 'Price is per', default: 'sqft', advanced: true, options: opts([['sqft', 'square foot (ft²)'], ['sqm', 'square metre (m²)']]) }),
        currency(),
      ],
      output: {
        headline: { path: 'total', format: 'qty', label: 'Total area' },
        stats: [
          { path: 'ft2', format: 'num2', label: 'Square feet (ft²)' }, { path: 'm2', format: 'num2', label: 'Square metres (m²)' },
          { path: 'yd2', format: 'num2', label: 'Square yards (yd²)' }, { path: 'withWaste', format: 'qty', label: 'With the extra for waste' },
          { path: 'cost', format: 'money', label: 'Cost' },
        ],
        table: { path: 'rows', columns: [{ path: 'label', label: 'Area', format: 'term' }, { path: 'shape', label: 'Shape', format: 'term' }, { path: 'area', label: 'Size', format: 'qty' }, { path: 'm2', label: 'm²', format: 'num2' }, { path: 'ft2', label: 'ft²', format: 'num2' }] },
      },
      answer: 'Square footage is length times width in feet: a room 12 ft by 10 ft is 120 ft², and with an 8 by 6 ft hallway the total is 168 ft², or 15.61 m². Split an L shaped room into rectangles and add them; a triangle is base times height divided by 2 and a circle is 3.1416 times the diameter squared divided by 4. One square metre is 10.764 ft², one square foot 0.0929 m².',
      method: [
        'Rectangle = length x width; triangle = base x height / 2; circle = π x diameter² / 4; a cut out is a rectangle subtracted from the total.',
        'Square metres = square units x (metres per unit)², with 1 ft = 0.3048 m, 1 in = 0.0254 m and 1 yd = 0.9144 m exactly; 1 ft² = 0.09290304 m² and 1 yd² = 9 ft².',
        'With waste = total x (1 + extra %). Cost = price per ft² or m² x the area with waste, in that unit.',
      ],
      limits: [
        'Measure wall to wall at floor level. A listing\'s living area can follow other rules (for example the German Wohnflächenverordnung leaves out floor under 1 m of headroom, counts floor between 1 and 2 m at half and balconies usually at a quarter, at most a half), so it can differ from the floor area measured here.',
        'Flooring is sold by the box or the roll: add 5 to 10% for straight layouts and 15% or more for diagonal or herringbone layouts, and round up to whole boxes.',
      ],
      examples: [
        { id: 'two-rooms', title: 'A 12 x 10 ft room and an 8 x 6 ft hallway', input: { unit: 'ft', areas: [{ label: 'r1', shape: 'rect', a: 12, b: 10 }, { label: 'r2', shape: 'rect', a: 8, b: 6 }] } },
        { id: 'l-shape', title: 'L shaped flat in metres, with a cut out and a flooring price', input: { unit: 'm', areas: [{ label: 'r1', shape: 'rect', a: 6, b: 4 }, { label: 'r2', shape: 'rect', a: 3, b: 2.5 }, { label: 'r3', shape: 'cut', a: 1, b: 0.8 }], wastePct: 10, price: 30, priceBasis: 'sqm' } },
        { id: 'round', title: 'A round patio 10 ft across', input: { unit: 'ft', areas: [{ label: 'r1', shape: 'circle', a: 10 }] } },
      ],
      cta: 'move', cta2: 'areas', related: ['square-feet-to-square-meters', 'tile-calculator', 'paint-calculator', 'moving-volume-calculator'],
    },
  ];
}
