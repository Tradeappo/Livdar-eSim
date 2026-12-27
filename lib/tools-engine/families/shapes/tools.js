// Family shapes: tool definitions (owned by its builder).
// Area and perimeter of common shapes, rectangles, regular polygons, cuboids,
// cubes, triangular prisms, hemispheres, rhombuses, the distance between
// points, where two lines cross, latitude and longitude formats, great-circle
// bearings and map and model scales, each with the formulas and the working.
// HOLD until the owner approves them. No research figures here (this
// repository is public).

import { schemaField as f } from '../../core.js';
import { SH_LEN_MAX, SH_VALUE_MAX, SH_COORD_MAX } from './engines.js';

const NIST = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };
const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const common = {
  status: 'HOLD', researchDecision: 'RECONCILIATION_2026_12_19_VALIDATED', riskClass: 'low', batch: 25,
  engineId: 'EVERYDAY', family: 'shapes', category: 'everyday', cta: 'move', cta2: 'areas',
};
const SHAPE = { ...common, sourceIds: ['nistUnits'], sources: [NIST] };
const PLAIN = { ...common, sourceIds: [], sources: [] };

const UNITS = opts([['mm', 'millimetres (mm)'], ['cm', 'centimetres (cm)'], ['m', 'metres (m)'], ['in', 'inches (in)'], ['ft', 'feet (ft)']]);
const unitField = (presets) => f('unit', 'select', { label: 'Unit of length', default: 'cm', options: UNITS, presets });
// The same preset in every unit, except millimetres (x 10, areas x 100).
const presetsFor = (base, areaKeys = []) => Object.fromEntries(UNITS.map(({ value }) => [value, value === 'mm'
  ? Object.fromEntries(Object.entries(base).map(([k, v]) => [k, areaKeys.includes(k) ? v * 100 : v * 10]))
  : { ...base }]));
const len = (name, label, def, o = {}) => f(name, 'number', { label, default: def, exclusiveMin: 0, max: SH_LEN_MAX, ...o });
const big = (name, label, def, o = {}) => f(name, 'number', { label, default: def, exclusiveMin: 0, max: SH_VALUE_MAX, ...o });
const coordField = (name, label, def) => f(name, 'number', { label, default: def, min: -SH_COORD_MAX, max: SH_COORD_MAX });
const working = { path: 'rows', columns: [{ path: 'step', label: 'Step', format: 'text' }, { path: 'working', label: 'Working', format: 'text' }, { path: 'value', label: 'Result', format: 'qty' }] };

const AREA_SHAPES = opts([
  ['rectangle', 'Rectangle (a = length, b = width)'], ['square', 'Square (a = side)'],
  ['triangle', 'Triangle from base and height (a = base, h)'], ['triangle3', 'Triangle from 3 sides (a, b, c)'],
  ['circle', 'Circle (a = radius)'], ['ellipse', 'Ellipse (a and b = semi axes)'], ['sector', 'Circle sector (a = radius, angle)'],
  ['trapezoid', 'Trapezoid (a and b = parallel sides, h)'], ['parallelogram', 'Parallelogram (a = base, h)'],
  ['rhombus', 'Rhombus from its diagonals (a and b)'], ['polygon', 'Regular polygon (n sides of length a)'],
  ['quad', 'Any quadrilateral (sides a, b, c, d and angles A and C)'],
]);
const PERIM_SHAPES = opts([
  ['rectangle', 'Rectangle (a = length, b = width)'], ['square', 'Square (a = side)'], ['triangle3', 'Triangle (sides a, b, c)'],
  ['circle', 'Circle (a = radius)'], ['ellipse', 'Ellipse (a and b = semi axes)'], ['sector', 'Circle sector (a = radius, angle)'],
  ['trapezoid', 'Trapezoid (a and b parallel, c and d legs)'], ['parallelogram', 'Parallelogram (sides a and b)'],
  ['rhombus', 'Rhombus from its diagonals (a and b)'], ['polygon', 'Regular polygon (n sides of length a)'],
  ['quad', 'Any quadrilateral (sides a, b, c, d)'],
]);

export function TOOLS() {
  return [
    {
      ...SHAPE, id: 'SH001', slug: 'area-calculator', fn: 'shArea',
      name: 'Area Calculator', line: 'Area of 12 shapes with the formula',
      title: 'Area Calculator for 12 Shapes with Formulas | LIVDAR',
      description: 'Area of a rectangle, triangle, circle, ellipse, sector, trapezoid, rhombus, regular polygon or any quadrilateral, with the formula, the working and m² and ft².',
      h1: 'Area calculator',
      intro: 'Pick a shape, then fill in the measurements it names in brackets (fields it does not use are ignored). All lengths are in one unit; the area comes out in that unit squared, and in m² and ft².',
      inputs: [
        f('shape', 'select', { label: 'Shape', default: 'rectangle', options: AREA_SHAPES }),
        unitField(presetsFor({ a: 8, b: 5, c: 6, d: 5, h: 4 })),
        len('a', 'a (length, side, base, radius or first diagonal)', 8),
        len('b', 'b (width, second side, second semi axis or diagonal)', 5),
        len('c', 'c (third side)', 6, { crossCheck: true, hint: 'Triangle from 3 sides and any quadrilateral only' }),
        len('d', 'd (fourth side)', 5, { crossCheck: true, hint: 'Any quadrilateral only' }),
        len('h', 'h (height, at right angles to the base)', 4, { hint: 'Triangle from base and height, trapezoid and parallelogram' }),
        f('n', 'integer', { label: 'n (number of sides of a regular polygon)', default: 6, min: 3, max: 100 }),
        f('angle', 'number', { label: 'Angle in degrees (sector angle, or angle A of a quadrilateral)', default: 90, exclusiveMin: 0, max: 360, crossCheck: true, suffix: '°' }),
        f('angle2', 'number', { label: 'Angle C in degrees (quadrilateral: the angle opposite A)', default: 90, exclusiveMin: 0, max: 179.99, crossCheck: true, suffix: '°' }),
      ],
      output: {
        headline: { path: 'area', format: 'qty', label: 'Area' },
        stats: [
          { path: 'formula', format: 'text', label: 'Formula used' },
          { path: 'areaM2', format: 'qty', label: 'In square metres' }, { path: 'areaFt2', format: 'qty', label: 'In square feet' },
        ],
        table: working,
        figure: {
          label: 'The shape and its measurements', ratio: [4, 3],
          words: { toScale: 'Drawn to scale', slant: 'Base and height to scale; the slant is only an example and does not change the area', fromA: 'Drawn to scale from the four sides and angle A' },
        },
      },
      answer: 'Each shape has its own formula. A rectangle 8 cm by 5 cm has an area of 8 x 5 = 40 cm². A triangle with sides of 3, 4 and 5 cm has a half perimeter s = 6, so by Heron\'s formula its area is √(6 x 3 x 2 x 1) = 6 cm². A regular hexagon with 5 cm sides covers 6 x 5² / (4 x tan 30°) = 64.95 cm².',
      method: [
        'Rectangle l x w; square s²; triangle base x height / 2, or from 3 sides with Heron\'s formula √(s(s - a)(s - b)(s - c)), s = (a + b + c) / 2.',
        'Circle πr²; ellipse πab with a and b the semi axes; sector θ / 360 x πr²; trapezoid (a + b) / 2 x h; parallelogram base x height; rhombus p x q / 2 from the diagonals.',
        'Regular polygon n x s² / (4 x tan(180° / n)). Any convex quadrilateral (Bretschneider): √((s - a)(s - b)(s - c)(s - d) - abcd x cos²((A + C) / 2)), with s the half perimeter and A and C two opposite angles.',
        'Square metres and square feet use 1 in = 2.54 cm and 1 ft = 0.3048 m exactly.',
      ],
      limits: [
        'Ideal flat shapes. For a real room or plot, split it into simple shapes and add them up, or use the square footage calculator.',
        'For a quadrilateral, four sides and one angle already fix the shape; if your two angles do not fit the sides, the tool says so because the result is then only as good as the measurements.',
        'Lengths up to 1,000,000 in the chosen unit; results are rounded for display.',
      ],
      examples: [
        { id: 'triangle-sides', title: 'Triangle with sides 3, 4 and 5 cm', input: { shape: 'triangle3', unit: 'cm', a: 3, b: 4, c: 5 } },
        { id: 'hexagon', title: 'Regular hexagon with 5 cm sides', input: { shape: 'polygon', unit: 'cm', a: 5, n: 6 } },
        { id: 'plot', title: 'A four sided plot: 8, 7, 5 and 6 m, angles 90° and 111.8°', input: { shape: 'quad', unit: 'm', a: 8, b: 7, c: 5, d: 6, angle: 90, angle2: 111.8 } },
      ],
      related: ['perimeter-calculator', 'square-footage-calculator', 'circle-calculator', 'triangle-calculator'],
    },
    {
      ...SHAPE, id: 'SH002', slug: 'perimeter-calculator', fn: 'shPerimeter',
      name: 'Perimeter Calculator', line: 'Perimeter of 11 shapes with the formula',
      title: 'Perimeter Calculator: Rectangle, Circle, Ellipse and More | LIVDAR',
      description: 'Perimeter of a rectangle, triangle, circle, ellipse, sector, trapezoid, rhombus, regular polygon or any quadrilateral, with the formula and the working.',
      h1: 'Perimeter calculator',
      intro: 'Pick a shape and enter the measurements it names in brackets; fields it does not use are ignored. The perimeter is the distance all the way round, in the unit you pick, also given in metres and feet.',
      inputs: [
        f('shape', 'select', { label: 'Shape', default: 'rectangle', options: PERIM_SHAPES }),
        unitField(presetsFor({ a: 8, b: 5, c: 6, d: 5 })),
        len('a', 'a (length, side, radius or first diagonal)', 8),
        len('b', 'b (width, second side, semi axis or diagonal)', 5),
        len('c', 'c (third side or first leg)', 6, { crossCheck: true }),
        len('d', 'd (fourth side or second leg)', 5, { crossCheck: true }),
        f('n', 'integer', { label: 'n (number of sides of a regular polygon)', default: 6, min: 3, max: 100 }),
        f('angle', 'number', { label: 'Sector angle in degrees', default: 90, exclusiveMin: 0, max: 360, suffix: '°' }),
      ],
      output: {
        headline: { path: 'perimeter', format: 'qty', label: 'Perimeter' },
        stats: [
          { path: 'formula', format: 'text', label: 'Formula used' },
          { path: 'perimeterM', format: 'qty', label: 'In metres' }, { path: 'perimeterFt', format: 'qty', label: 'In feet' },
        ],
        table: working,
        figure: {
          label: 'The shape and its measurements', ratio: [4, 3],
          words: { toScale: 'Drawn to scale', angle: 'Sides to scale; the angle is only an example and does not change the perimeter', oneShape: 'Sides to scale; four sides do not fix the angles, so this is one possible shape' },
        },
      },
      answer: 'Add up the sides, or use the shape\'s formula. A rectangle 8 cm by 5 cm has a perimeter of 2 x (8 + 5) = 26 cm. A circle of radius 10 cm has a circumference of 2π x 10 = 62.83 cm. An ellipse with semi axes of 10 and 5 cm has no exact elementary formula; Ramanujan\'s approximation gives about 48.44 cm.',
      method: [
        'Rectangle 2(l + w); square 4s; triangle and any quadrilateral: the sum of the sides; parallelogram 2(a + b); regular polygon n x s.',
        'Circle 2πr; sector 2r + θ / 360 x 2πr (two radii and the arc); rhombus 4 x √((p / 2)² + (q / 2)²) from the diagonals p and q.',
        'Ellipse (Ramanujan\'s second approximation): P ≈ π(a + b)(1 + 3h / (10 + √(4 - 3h))) with h = (a - b)² / (a + b)².',
        'A trapezoid needs all four sides; they must fit together, so the two legs and the difference of the parallel sides must form a triangle (the tool also gives the height that results).',
      ],
      limits: [
        'The ellipse result is an approximation, very close for ordinary ellipses; every other result is exact up to rounding.',
        'Sides must be able to close the shape: the longest side of a triangle or a quadrilateral must be shorter than the others together.',
        'Lengths up to 1,000,000 in the chosen unit.',
      ],
      examples: [
        { id: 'ellipse', title: 'Ellipse with semi axes of 10 and 5 cm', input: { shape: 'ellipse', unit: 'cm', a: 10, b: 5 } },
        { id: 'trapezoid', title: 'Trapezoid 8 and 5 cm with legs of 6 and 5 cm', input: { shape: 'trapezoid', unit: 'cm', a: 8, b: 5, c: 6, d: 5 } },
        { id: 'sector', title: 'Quarter circle of radius 10 cm', input: { shape: 'sector', unit: 'cm', a: 10, angle: 90 } },
      ],
      related: ['area-calculator', 'fence-calculator', 'circle-calculator', 'rectangle-calculator'],
    },
    {
      ...SHAPE, id: 'SH003', slug: 'rectangle-calculator', fn: 'shRectangle',
      name: 'Rectangle Calculator', line: 'Sides, area, perimeter and diagonal from any two',
      title: 'Rectangle Calculator: Area, Perimeter, Diagonal | LIVDAR',
      description: 'Give any two of length, width, area, perimeter and diagonal and get all the others, with the working, the side ratio and a golden rectangle check.',
      h1: 'Rectangle calculator',
      intro: 'Choose the two measurements you know and enter them; the other fields are ignored. Lengths are in the unit you pick, the area in that unit squared.',
      inputs: [
        f('given', 'select', {
          label: 'I know the', default: 'lw', options: opts([
            ['lw', 'Length and width'], ['la', 'Length and area'], ['lp', 'Length and perimeter'], ['ld', 'Length and diagonal'],
            ['wa', 'Width and area'], ['wp', 'Width and perimeter'], ['wd', 'Width and diagonal'],
            ['ap', 'Area and perimeter'], ['ad', 'Area and diagonal'], ['pd', 'Perimeter and diagonal'],
          ]),
        }),
        unitField(presetsFor({ length: 8, width: 6, area: 48, perimeter: 28, diagonal: 10 }, ['area'])),
        len('length', 'Length', 8),
        len('width', 'Width', 6),
        big('area', 'Area (in the unit squared)', 48, { crossCheck: true }),
        len('perimeter', 'Perimeter', 28, { max: 4 * SH_LEN_MAX, crossCheck: true }),
        len('diagonal', 'Diagonal', 10, { max: 2 * SH_LEN_MAX, crossCheck: true }),
      ],
      output: {
        headline: { path: 'area', format: 'qty', label: 'Area' },
        stats: [
          { path: 'length', format: 'qty', label: 'Length' }, { path: 'width', format: 'qty', label: 'Width' },
          { path: 'perimeter', format: 'qty', label: 'Perimeter' }, { path: 'diagonal', format: 'qty', label: 'Diagonal' },
          { path: 'angle', format: 'qty', label: 'Angle between the diagonal and the length' },
          { path: 'ratio', format: 'text', label: 'Ratio of the sides' }, { path: 'golden', format: 'text', label: 'Golden rectangle?' },
          { path: 'goldenShort', format: 'qty', label: 'Short side of a golden rectangle with this long side' },
          { path: 'areaM2', format: 'qty', label: 'Area in square metres' }, { path: 'areaFt2', format: 'qty', label: 'Area in square feet' },
        ],
        table: working,
      },
      answer: 'Two measurements fix a rectangle. With an area of 48 cm² and a perimeter of 28 cm the sides are the two roots of x² - 14x + 48 = 0, 8 cm and 6 cm, so the diagonal is √(8² + 6²) = 10 cm. The sides are in the ratio 1.333 : 1, so it is not golden; a golden rectangle 8 cm long would be 8 / 1.618 = 4.94 cm wide.',
      method: [
        'Area = l x w; perimeter = 2(l + w); diagonal = √(l² + w²).',
        'From one side and the area, perimeter or diagonal: w = A / l, w = P / 2 - l, w = √(d² - l²).',
        'From area and perimeter, the sides are P / 4 ± √(P² / 16 - A); from area and diagonal, (√(d² + 2A) ± √(d² - 2A)) / 2; from perimeter and diagonal, (P / 2 ± √(2d² - P² / 4)) / 2.',
        'Golden ratio φ = (1 + √5) / 2 ≈ 1.618; a ratio within 1% of φ is reported as golden.',
      ],
      limits: [
        'Not every pair fits a rectangle: the perimeter must be more than twice a given side, the diagonal longer than a given side, and P² ≥ 16A for an area and a perimeter. The tool says which value to change.',
        'When the sides are worked out from area, perimeter or diagonal, the longer one is called the length.',
      ],
      examples: [
        { id: 'area-perimeter', title: 'Area 48 cm² and perimeter 28 cm', input: { given: 'ap', unit: 'cm', area: 48, perimeter: 28 } },
        { id: 'length-diagonal', title: 'A 12 ft wall with a 15 ft diagonal', input: { given: 'ld', unit: 'ft', length: 12, diagonal: 15 } },
        { id: 'golden', title: 'Is 161.8 x 100 mm a golden rectangle?', input: { given: 'lw', unit: 'mm', length: 161.8, width: 100 } },
      ],
      related: ['area-calculator', 'perimeter-calculator', 'square-footage-calculator', 'aspect-ratio-calculator'],
    },
    {
      ...SHAPE, id: 'SH004', slug: 'regular-polygon-calculator', fn: 'shPolygon',
      name: 'Regular Polygon Calculator', line: 'Pentagon, hexagon, octagon and any n-gon',
      title: 'Regular Polygon Calculator: Hexagon, Octagon, n Sides | LIVDAR',
      description: 'For a regular polygon with 3 to 100 sides, get the side, apothem, circumradius, area, perimeter and angles from any one of them, with the working.',
      h1: 'Regular polygon calculator',
      intro: 'Enter the number of sides (5 for a pentagon, 6 for a hexagon, 8 for an octagon), choose the measurement you know and enter it. Lengths are in the unit you pick; an area is in that unit squared.',
      inputs: [
        f('n', 'integer', { label: 'Number of sides n', default: 6, min: 3, max: 100 }),
        f('known', 'select', { label: 'I know the', default: 'side', options: opts([['side', 'Side length'], ['apothem', 'Apothem (centre to the middle of a side)'], ['radius', 'Circumradius (centre to a corner)'], ['area', 'Area'], ['perimeter', 'Perimeter']]) }),
        unitField({ mm: { value: 50 }, cm: { value: 5 }, m: { value: 1 }, in: { value: 2 }, ft: { value: 1 } }),
        big('value', 'Value (a length, or an area in square units)', 5),
      ],
      output: {
        headline: { path: 'area', format: 'qty', label: 'Area' },
        stats: [
          { path: 'name', format: 'text', label: 'Shape' }, { path: 'side', format: 'qty', label: 'Side' },
          { path: 'apothem', format: 'qty', label: 'Apothem (inradius)' }, { path: 'radius', format: 'qty', label: 'Circumradius' },
          { path: 'perimeter', format: 'qty', label: 'Perimeter' }, { path: 'interior', format: 'qty', label: 'Each interior angle' },
          { path: 'exterior', format: 'qty', label: 'Each exterior angle' }, { path: 'angleSum', format: 'qty', label: 'Sum of the interior angles' },
          { path: 'diagonals', format: 'int', label: 'Number of diagonals' },
        ],
        table: working,
      },
      answer: 'A regular hexagon with 5 cm sides has an apothem of 5 / (2 x tan 30°) = 4.33 cm, a circumradius of 5 cm, a perimeter of 30 cm and an area of 30 x 4.33 / 2 = 64.95 cm². Each interior angle is (6 - 2) x 180° / 6 = 120° and each exterior angle 360° / 6 = 60°.',
      method: [
        'Apothem a = s / (2 tan(180° / n)); circumradius R = s / (2 sin(180° / n)); perimeter P = n x s; area = P x a / 2 = n s² / (4 tan(180° / n)).',
        'Back to the side: s = 2a tan(180° / n), s = 2R sin(180° / n), s = √(4A tan(180° / n) / n), s = P / n.',
        'Interior angle (n - 2) x 180° / n; exterior and central angle 360° / n; sum of the interior angles (n - 2) x 180°; diagonals n(n - 3) / 2.',
      ],
      limits: [
        'Regular polygons only: all sides and angles equal. For an irregular shape, split it into triangles.',
        'From 3 to 100 sides; with many sides the polygon gets close to a circle of radius R.',
      ],
      examples: [
        { id: 'hexagon', title: 'Hexagon with 5 cm sides', input: { n: 6, known: 'side', unit: 'cm', value: 5 } },
        { id: 'octagon-area', title: 'Octagon with an area of 100 m²', input: { n: 8, known: 'area', unit: 'm', value: 100 } },
        { id: 'pentagon-radius', title: 'Pentagon in a circle of radius 10 cm', input: { n: 5, known: 'radius', unit: 'cm', value: 10 } },
      ],
      related: ['area-calculator', 'perimeter-calculator', 'circle-calculator'],
    },
    {
      ...SHAPE, id: 'SH005', slug: 'cuboid-calculator', fn: 'shCuboid',
      name: 'Cuboid Calculator', line: 'Volume, surface area and diagonal of a box',
      title: 'Cuboid Calculator: Volume, Surface Area, Diagonal | LIVDAR',
      description: 'Volume, surface area and space diagonal of a cuboid (rectangular prism or box) from length, width and height, in cubic units, litres and US gallons.',
      h1: 'Cuboid (rectangular prism) calculator',
      intro: 'Enter the length, width and height in one unit. The volume comes out in that unit cubed and in litres, US gallons, m³ and ft³; areas in that unit squared.',
      inputs: [
        unitField({ mm: { length: 300, width: 200, height: 100 }, cm: { length: 30, width: 20, height: 10 }, m: { length: 4, width: 3, height: 2.5 }, in: { length: 24, width: 18, height: 12 }, ft: { length: 4, width: 3, height: 2 } }),
        len('length', 'Length', 30),
        len('width', 'Width', 20),
        len('height', 'Height', 10),
      ],
      output: {
        headline: { path: 'volume', format: 'qty', label: 'Volume' },
        stats: [
          { path: 'litres', format: 'qty', label: 'Litres' }, { path: 'usGal', format: 'qty', label: 'US gallons' },
          { path: 'm3', format: 'qty', label: 'Cubic metres' }, { path: 'ft3', format: 'qty', label: 'Cubic feet' },
          { path: 'surface', format: 'qty', label: 'Total surface area' }, { path: 'lateral', format: 'qty', label: 'Side surface (no top or bottom)' },
          { path: 'diagonal', format: 'qty', label: 'Space diagonal' },
          { path: 'faceLW', format: 'qty', label: 'Diagonal of the length x width face' }, { path: 'faceLH', format: 'qty', label: 'Diagonal of the length x height face' },
          { path: 'faceWH', format: 'qty', label: 'Diagonal of the width x height face' },
        ],
        table: working,
      },
      answer: 'A box 30 x 20 x 10 cm holds 30 x 20 x 10 = 6,000 cm³, which is 6 litres or 1.59 US gallons. Its surface area is 2 x (600 + 300 + 200) = 2,200 cm², and the space diagonal, the longest straight line that fits inside, is √(30² + 20² + 10²) = 37.42 cm.',
      method: [
        'Volume V = l x w x h; surface area S = 2(lw + lh + wh); side surface 2h(l + w).',
        'Space diagonal √(l² + w² + h²); face diagonals √(l² + w²), √(l² + h²), √(w² + h²).',
        '1 litre = 1,000 cm³ = 0.001 m³; 1 US gallon = 3.785411784 L; 1 ft = 0.3048 m exactly.',
      ],
      limits: [
        'A box with square corners. For a container, measure the inside to get what it holds; for shipping, the outside.',
        'Each length up to 1,000,000 in the chosen unit.',
      ],
      examples: [
        { id: 'box', title: 'Box 30 x 20 x 10 cm', input: { unit: 'cm', length: 30, width: 20, height: 10 } },
        { id: 'room', title: 'Room 4 x 3 m, 2.5 m high', input: { unit: 'm', length: 4, width: 3, height: 2.5 } },
        { id: 'parcel', title: 'Parcel 24 x 18 x 12 in', input: { unit: 'in', length: 24, width: 18, height: 12 } },
      ],
      related: ['cube-calculator', 'cubic-meter-calculator', 'tank-volume-calculator', 'moving-volume-calculator'],
    },
    {
      ...SHAPE, id: 'SH006', slug: 'cube-calculator', fn: 'shCube',
      name: 'Cube Calculator', line: 'Edge, diagonals, volume and surface of a cube',
      title: 'Cube Calculator: Volume, Surface Area, Diagonals | LIVDAR',
      description: 'Enter a cube\'s edge, face diagonal, space diagonal, volume or surface area and get all the others, with litres, US gallons and the working.',
      h1: 'Cube calculator',
      intro: 'Choose the measurement you know and enter it. Lengths are in the unit you pick, a volume in that unit cubed and an area in that unit squared.',
      inputs: [
        f('known', 'select', { label: 'I know the', default: 'edge', options: opts([['edge', 'Edge length'], ['face', 'Face diagonal'], ['space', 'Space diagonal'], ['volume', 'Volume'], ['surface', 'Surface area']]) }),
        unitField({ mm: { value: 50 }, cm: { value: 5 }, m: { value: 1 }, in: { value: 2 }, ft: { value: 1 } }),
        big('value', 'Value (a length, a volume or an area in that unit)', 5),
      ],
      output: {
        headline: { path: 'volume', format: 'qty', label: 'Volume' },
        stats: [
          { path: 'edge', format: 'qty', label: 'Edge' }, { path: 'surface', format: 'qty', label: 'Surface area' },
          { path: 'faceArea', format: 'qty', label: 'Area of one face' }, { path: 'face', format: 'qty', label: 'Face diagonal' },
          { path: 'space', format: 'qty', label: 'Space diagonal' }, { path: 'litres', format: 'qty', label: 'Litres' },
          { path: 'usGal', format: 'qty', label: 'US gallons' }, { path: 'inR', format: 'qty', label: 'Radius of the sphere that fits inside' },
          { path: 'outR', format: 'qty', label: 'Radius of the sphere through the corners' },
        ],
        table: working,
      },
      answer: 'A cube with 5 cm edges has a volume of 5³ = 125 cm³ (0.125 L), a surface area of 6 x 5² = 150 cm², a face diagonal of 5 x √2 = 7.07 cm and a space diagonal of 5 x √3 = 8.66 cm. Going back, a volume of 1,000 cm³ (1 litre) means an edge of ∛1000 = 10 cm.',
      method: [
        'Volume a³; surface area 6a²; face diagonal a√2; space diagonal a√3.',
        'Back to the edge: a = d / √2, a = D / √3, a = ∛V, a = √(S / 6).',
        'Sphere inside: radius a / 2; sphere through the corners: radius a√3 / 2. 1 L = 1,000 cm³; 1 US gallon = 3.785411784 L.',
      ],
      limits: ['A perfect cube. For a box with unequal sides use the cuboid calculator.', 'Values up to 1,000,000,000,000 in the chosen unit.'],
      examples: [
        { id: 'edge', title: 'Edge 5 cm', input: { known: 'edge', unit: 'cm', value: 5 } },
        { id: 'litre', title: 'A cube that holds 1 litre (1,000 cm³)', input: { known: 'volume', unit: 'cm', value: 1000 } },
        { id: 'surface', title: 'Surface area 54 ft²', input: { known: 'surface', unit: 'ft', value: 54 } },
      ],
      related: ['cuboid-calculator', 'cubic-meter-calculator', 'volume-converter'],
    },
    {
      ...SHAPE, id: 'SH007', slug: 'triangular-prism-calculator', fn: 'shTriPrism',
      name: 'Triangular Prism Calculator', line: 'Volume and surface area of a triangular prism',
      title: 'Triangular Prism Calculator: Volume and Surface Area | LIVDAR',
      description: 'Volume and surface area of a triangular prism from its triangle (three sides, or base and height) and its length, with litres, US gallons and the working.',
      h1: 'Triangular prism calculator',
      intro: 'Describe the triangle at the end by its three sides, or by its base and height (taken as isosceles, like a tent or a roof), then enter the length of the prism. All lengths in one unit.',
      inputs: [
        f('given', 'select', { label: 'The triangle is given by', default: 'sss', options: opts([['sss', 'Its three sides a, b, c'], ['bh', 'Its base and height (isosceles)']]) }),
        unitField(presetsFor({ a: 3, b: 4, c: 5, base: 6, height: 4, length: 10 })),
        len('a', 'Side a', 3, { crossCheck: true }),
        len('b', 'Side b', 4, { crossCheck: true }),
        len('c', 'Side c', 5, { crossCheck: true }),
        len('base', 'Base of the triangle', 6),
        len('height', 'Height of the triangle', 4),
        len('length', 'Length of the prism', 10),
      ],
      output: {
        headline: { path: 'volume', format: 'qty', label: 'Volume' },
        stats: [
          { path: 'surface', format: 'qty', label: 'Total surface area' }, { path: 'lateral', format: 'qty', label: 'Area of the three side faces' },
          { path: 'triangle', format: 'qty', label: 'Area of one triangular end' }, { path: 'trianglePerimeter', format: 'qty', label: 'Perimeter of the triangle' },
          { path: 'sides', format: 'text', label: 'Sides of the triangle' },
          { path: 'litres', format: 'qty', label: 'Litres' }, { path: 'usGal', format: 'qty', label: 'US gallons' },
        ],
        table: working,
      },
      answer: 'A prism whose ends are triangles with sides of 3, 4 and 5 cm and which is 10 cm long has a triangle area of 6 cm² (Heron), a volume of 6 x 10 = 60 cm³ and a surface area of 2 x 6 + (3 + 4 + 5) x 10 = 132 cm². With a base of 6 cm and a height of 4 cm (an isosceles triangle with 5 cm sides) the volume is 12 x 10 = 120 cm³.',
      method: [
        'Volume = triangle area x length. Surface area = 2 x triangle area + triangle perimeter x length.',
        'Triangle area from 3 sides by Heron\'s formula √(s(s - a)(s - b)(s - c)), s = (a + b + c) / 2; from base and height, b x h / 2.',
        'With base and height the two sloping sides are √((b / 2)² + h²) each (isosceles triangle).',
      ],
      limits: [
        'A right prism with straight sides; the three sides must form a triangle (the longest shorter than the other two together).',
        'Base and height mode assumes the top of the triangle sits above the middle of the base; the volume does not depend on it, but the surface area does.',
      ],
      examples: [
        { id: 'sides', title: 'Triangle 3, 4, 5 cm, 10 cm long', input: { given: 'sss', unit: 'cm', a: 3, b: 4, c: 5, length: 10 } },
        { id: 'tent', title: 'Tent: base 2 m, height 1.5 m, 3 m long', input: { given: 'bh', unit: 'm', base: 2, height: 1.5, length: 3 } },
      ],
      related: ['cuboid-calculator', 'triangle-calculator', 'area-calculator', 'roof-pitch-calculator'],
    },
    {
      ...SHAPE, id: 'SH008', slug: 'hemisphere-calculator', fn: 'shHemisphere',
      name: 'Hemisphere Calculator', line: 'Volume and surface area of a half sphere',
      title: 'Hemisphere Calculator: Volume and Surface Area | LIVDAR',
      description: 'Volume, curved and total surface area of a hemisphere from its radius or diameter, in cubic units and litres, or the radius back from a volume or a surface.',
      h1: 'Hemisphere calculator',
      intro: 'Choose which measurement you know and enter it: a radius or diameter in the unit you pick, a volume in that unit cubed, or a total surface in that unit squared.',
      inputs: [
        f('known', 'select', { label: 'I know the', default: 'r', options: opts([['r', 'Radius'], ['d', 'Diameter'], ['V', 'Volume'], ['S', 'Total surface area (curved plus base)']]) }),
        unitField({ mm: { value: 100 }, cm: { value: 10 }, m: { value: 1 }, in: { value: 4 }, ft: { value: 1 } }),
        big('value', 'Value', 10),
      ],
      output: {
        headline: { path: 'volume', format: 'qty', label: 'Volume' },
        stats: [
          { path: 'radius', format: 'qty', label: 'Radius' }, { path: 'diameter', format: 'qty', label: 'Diameter' },
          { path: 'curved', format: 'qty', label: 'Curved surface' }, { path: 'flat', format: 'qty', label: 'Flat base' },
          { path: 'total', format: 'qty', label: 'Total surface' }, { path: 'litres', format: 'qty', label: 'Litres' },
          { path: 'usGal', format: 'qty', label: 'US gallons' },
        ],
        table: working,
      },
      answer: 'A hemisphere of radius 10 cm holds 2/3 x π x 10³ = 2,094.4 cm³, about 2.09 litres. Its curved surface is 2π x 10² = 628.32 cm² and its flat base π x 10² = 314.16 cm², 942.48 cm² in all. Going back, a bowl that holds 1 litre (1,000 cm³) has an inside radius of ∛(3 x 1000 / 2π) = 7.82 cm.',
      method: [
        'Volume V = 2/3 πr³ (half a sphere); curved surface 2πr²; flat base πr²; total surface 3πr².',
        'Back to the radius: r = ∛(3V / 2π), or r = √(S / 3π) from the total surface.',
        '1 L = 1,000 cm³; 1 US gallon = 3.785411784 L.',
      ],
      limits: ['An exact half of a sphere. A real bowl or dome is often shallower; measure its depth and use the spherical cap formula if it is less than the radius.', 'Values up to 1,000,000,000,000 in the chosen unit.'],
      examples: [
        { id: 'radius', title: 'Radius 10 cm', input: { known: 'r', unit: 'cm', value: 10 } },
        { id: 'bowl', title: 'A bowl that holds 1 litre', input: { known: 'V', unit: 'cm', value: 1000 } },
        { id: 'dome', title: 'Dome 6 m across', input: { known: 'd', unit: 'm', value: 6 } },
      ],
      related: ['sphere-volume-calculator', 'cylinder-volume-calculator', 'cone-volume-calculator'],
    },
    {
      ...SHAPE, id: 'SH009', slug: 'rhombus-calculator', fn: 'shRhombus',
      name: 'Rhombus Calculator', line: 'Area, side, angles, height and diagonals',
      title: 'Rhombus Calculator: Area, Side, Angles and Diagonals | LIVDAR',
      description: 'From two diagonals, or a side with an angle, height, diagonal or area, get every measure of a rhombus: area, side, perimeter, height, both diagonals and angles.',
      h1: 'Rhombus calculator',
      intro: 'Choose the pair you know and enter it; the other fields are ignored. Lengths are in the unit you pick, the area in that unit squared, angles in degrees.',
      inputs: [
        f('given', 'select', { label: 'I know the', default: 'pq', options: opts([['pq', 'Two diagonals p and q'], ['sangle', 'Side and an angle'], ['sh', 'Side and height'], ['sp', 'Side and one diagonal p'], ['sarea', 'Side and area']]) }),
        unitField(presetsFor({ side: 5, p: 6, q: 8, height: 4.8, area: 24 }, ['area'])),
        len('p', 'Diagonal p', 6, { crossCheck: true }),
        len('q', 'Diagonal q', 8),
        len('side', 'Side', 5),
        f('angle', 'number', { label: 'Angle between two sides', default: 60, exclusiveMin: 0, max: 179.99, suffix: '°' }),
        len('height', 'Height (distance between opposite sides)', 4.8, { crossCheck: true }),
        big('area', 'Area (in the unit squared)', 24, { crossCheck: true }),
      ],
      output: {
        headline: { path: 'area', format: 'qty', label: 'Area' },
        stats: [
          { path: 'side', format: 'qty', label: 'Side' }, { path: 'perimeter', format: 'qty', label: 'Perimeter' },
          { path: 'height', format: 'qty', label: 'Height' }, { path: 'long', format: 'qty', label: 'Long diagonal' },
          { path: 'short', format: 'qty', label: 'Short diagonal' }, { path: 'acute', format: 'qty', label: 'Acute angle' },
          { path: 'obtuse', format: 'qty', label: 'Obtuse angle' }, { path: 'inradius', format: 'qty', label: 'Radius of the circle inside' },
        ],
        table: working,
      },
      answer: 'A rhombus with diagonals of 6 and 8 cm has an area of 6 x 8 / 2 = 24 cm². The diagonals cross at right angles and halve each other, so each side is √(3² + 4²) = 5 cm, the perimeter 20 cm and the height 24 / 5 = 4.8 cm. Its angles are 2 x atan(3 / 4) = 73.74° and 106.26°.',
      method: [
        'With side s and acute angle α: area s² sin α, height s sin α, long diagonal 2s cos(α / 2), short diagonal 2s sin(α / 2), perimeter 4s.',
        'From the diagonals: s = √((p / 2)² + (q / 2)²), area p x q / 2, α = 2 atan(short / long).',
        'From side and height α = asin(h / s); from side and area α = asin(A / s²); from side and one diagonal the other is 2√(s² - (p / 2)²).',
      ],
      limits: [
        'The height cannot be more than the side, the area not more than s² (a square) and a diagonal must be shorter than twice the side.',
        'An angle and its supplement (60° and 120°) describe the same rhombus.',
      ],
      examples: [
        { id: 'diagonals', title: 'Diagonals 6 and 8 cm', input: { given: 'pq', unit: 'cm', p: 6, q: 8 } },
        { id: 'side-angle', title: 'Side 10 in with a 60° angle', input: { given: 'sangle', unit: 'in', side: 10, angle: 60 } },
        { id: 'side-height', title: 'Side 5 m, height 4 m', input: { given: 'sh', unit: 'm', side: 5, height: 4 } },
      ],
      related: ['parallelogram-area-calculator', 'area-calculator', 'perimeter-calculator'],
    },
    {
      ...PLAIN, id: 'SH010', slug: 'distance-between-points-calculator', fn: 'shDistance',
      name: 'Distance Between Points Calculator', line: 'Distance formula in 2D and 3D',
      title: 'Distance Between Two Points Calculator (2D and 3D) | LIVDAR',
      description: 'Distance between two points in 2D or 3D with the distance formula, the exact root, the midpoint, the slope and the equation of the line through them.',
      h1: 'Distance between two points',
      intro: 'Enter the coordinates of both points; choose 3D to add z. The distance is in the same unit as the coordinates.',
      inputs: [
        f('dims', 'select', { label: 'Dimensions', default: '2d', options: opts([['2d', '2D (x, y)'], ['3d', '3D (x, y, z)']]) }),
        coordField('x1', 'x₁', 1), coordField('y1', 'y₁', 2), coordField('z1', 'z₁ (3D only)', 3),
        coordField('x2', 'x₂', 4), coordField('y2', 'y₂', 6), coordField('z2', 'z₂ (3D only)', 15),
      ],
      output: {
        headline: { path: 'distance', format: 'qty', label: 'Distance' },
        stats: [
          { path: 'exact', format: 'text', label: 'Exact value' }, { path: 'squared', format: 'qty', label: 'Distance squared' },
          { path: 'midpoint', format: 'text', label: 'Midpoint' }, { path: 'dx', format: 'qty', label: 'Δx' }, { path: 'dy', format: 'qty', label: 'Δy' },
          { path: 'dz', format: 'qty', label: 'Δz' }, { path: 'slope', format: 'text', label: 'Slope' },
          { path: 'equation', format: 'text', label: 'Line through the points' }, { path: 'standard', format: 'text', label: 'Standard form Ax + By = C' },
          { path: 'angle', format: 'qty', label: 'Angle of the line from the x axis' },
        ],
        table: working,
      },
      answer: 'Use d = √((x₂ - x₁)² + (y₂ - y₁)²). From (1, 2) to (4, 6), Δx = 3 and Δy = 4, so d = √(9 + 16) = 5. The midpoint is (2.5, 4), the slope 4/3 and the line y = 1.3333x + 0.6667, or 4x - 3y = -2. In 3D, from (1, 2, 3) to (4, 6, 15) the distance is √(9 + 16 + 144) = 13.',
      method: [
        'Distance d = √(Δx² + Δy²) in 2D and √(Δx² + Δy² + Δz²) in 3D (Pythagoras).',
        'Midpoint: the average of each coordinate. Slope m = Δy / Δx, intercept b = y₁ - m x₁; vertical when Δx = 0.',
        'With whole number coordinates the root is simplified (√50 = 5√2). In 3D the line is written as a starting point plus t times the direction.',
      ],
      limits: [
        'Straight line distance on a flat plane or in space. For places on the Earth, use latitude and longitude in the bearing calculator.',
        'Coordinates from -1,000,000,000 to 1,000,000,000.',
      ],
      examples: [
        { id: 'plane', title: 'From (1, 2) to (4, 6)', input: { dims: '2d', x1: 1, y1: 2, x2: 4, y2: 6 } },
        { id: 'space', title: 'From (1, 2, 3) to (4, 6, 15) in 3D', input: { dims: '3d', x1: 1, y1: 2, z1: 3, x2: 4, y2: 6, z2: 15 } },
        { id: 'surd', title: 'From (0, 0) to (5, 5)', input: { dims: '2d', x1: 0, y1: 0, x2: 5, y2: 5 } },
      ],
      related: ['midpoint-calculator', 'slope-calculator', 'line-intersection-calculator', 'pythagorean-theorem-calculator'],
    },
    {
      ...PLAIN, id: 'SH011', slug: 'line-intersection-calculator', fn: 'shLines',
      name: 'Line Intersection Calculator', line: 'Where two lines cross, and at what angle',
      title: 'Line Intersection Calculator: Point and Angle | LIVDAR',
      description: 'Where two lines cross, typed as y = mx + b, ax + by = c or two points each: the point, exact fractions, the angle between them, or parallel and identical.',
      h1: 'Intersection of two lines',
      intro: 'Type each line as y = 2x + 1, 3x - 2y = 4, x = 5 (vertical) or as two points it passes through, (1, 2) (3, 5). Fractions such as 1/2x or x/2 are fine.',
      inputs: [
        f('line1', 'text', { label: 'Line 1', default: 'y = 2x + 1', maxLength: 60, hint: 'y = mx + b, ax + by = c, or two points (x1, y1) (x2, y2)' }),
        f('line2', 'text', { label: 'Line 2', default: 'y = -x + 4', maxLength: 60, hint: 'For example 3x + 2y = 7 or (0, 0) (4, 2)' }),
      ],
      output: {
        headline: { path: 'point', format: 'text', label: 'Intersection point' },
        stats: [
          { path: 'relation', format: 'text', label: 'The lines' }, { path: 'exact', format: 'text', label: 'Exact point' },
          { path: 'x', format: 'qty', label: 'x' }, { path: 'y', format: 'qty', label: 'y' },
          { path: 'angle', format: 'qty', label: 'Angle between the lines' },
          { path: 'eq1', format: 'text', label: 'Line 1 as y = mx + b' }, { path: 'eq2', format: 'text', label: 'Line 2 as y = mx + b' },
          { path: 'slope1', format: 'text', label: 'Slope of line 1' }, { path: 'slope2', format: 'text', label: 'Slope of line 2' },
        ],
        chart: { label: 'The two lines', path: 'points', kind: 'line', x: { path: 'x', label: 'x', format: 'num2' }, y: { zero: false }, series: [{ path: 'y1', label: 'Line 1', format: 'num2' }, { path: 'y2', label: 'Line 2', format: 'num2' }], marks: [{ path: 'crossX', label: 'Lines cross at x', format: 'num2' }, { path: 'vertical1', label: 'Line 1 (vertical) at x', format: 'num2' }, { path: 'vertical2', label: 'Line 2 (vertical) at x', format: 'num2' }] },
        table: working,
      },
      answer: 'Solve the two equations together. y = 2x + 1 and y = -x + 4 meet where 2x + 1 = -x + 4, so x = 1 and y = 3: the point (1, 3). With slopes 2 and -1 the angle between them is atan(|(-1 - 2) / (1 + 2 x (-1))|) = atan 3 = 71.57°. Lines with the same slope never meet, unless they are the same line.',
      method: [
        'Each line is written as A x + B y = C (two points (x₁, y₁) and (x₂, y₂) give A = y₂ - y₁, B = x₁ - x₂).',
        'Cramer\'s rule: det = A₁B₂ - A₂B₁; x = (C₁B₂ - C₂B₁) / det and y = (A₁C₂ - A₂C₁) / det.',
        'det = 0 means parallel lines, or the same line when one equation is a multiple of the other. The acute angle between the lines is atan(|det| / |A₁A₂ + B₁B₂|); 90° when A₁A₂ + B₁B₂ = 0.',
        'The chart draws both lines around the point where they cross, marked by a dashed line, or around x = 0 when they are parallel. A vertical line is drawn as a dashed line at its x; two vertical lines are not drawn.',
      ],
      limits: [
        'Straight, endless lines in the x, y plane. Two segments may not reach the point where their lines cross.',
        'Write the equations without brackets around terms; numbers up to 1,000,000,000.',
      ],
      examples: [
        { id: 'slopes', title: 'y = 2x + 1 and y = -x + 4', input: { line1: 'y = 2x + 1', line2: 'y = -x + 4' } },
        { id: 'points-standard', title: 'Through (0, 0) and (4, 2), and 3x + 2y = 7', input: { line1: '(0, 0) (4, 2)', line2: '3x + 2y = 7' } },
        { id: 'parallel', title: 'y = 2x + 1 and 4x - 2y = 6 (parallel)', input: { line1: 'y = 2x + 1', line2: '4x - 2y = 6' } },
      ],
      related: ['slope-calculator', 'distance-between-points-calculator', 'midpoint-calculator'],
    },
    {
      ...PLAIN, id: 'SH012', slug: 'coordinate-converter', fn: 'shCoordinates',
      name: 'Coordinate Converter', line: 'Decimal degrees, DMS and decimal minutes',
      title: 'Coordinate Converter: Decimal Degrees to DMS and Back | LIVDAR',
      description: 'Convert latitude and longitude between decimal degrees, degrees minutes seconds and degrees decimal minutes, both ways, with N, S, E and W and range checks.',
      h1: 'Latitude and longitude converter',
      intro: 'Type a latitude and a longitude in any format: 48.8566 or -33.8688, 48°51\'24"N, 48 51 24 N, or 48°51.4\'N. The tool reads the format and gives all three.',
      inputs: [
        f('lat', 'text', { label: 'Latitude', default: '48.8566', maxLength: 40, hint: 'From 90 S to 90 N, for example 48.8566, 40°41\'21"N or 33 52.13 S' }),
        f('lon', 'text', { label: 'Longitude', default: '2.3522', maxLength: 40, hint: 'From 180 W to 180 E, for example 2.3522, 74°2\'40"W or 151 12.56 E' }),
      ],
      output: {
        headline: { path: 'dms', format: 'text', label: 'Degrees, minutes and seconds' },
        stats: [
          { path: 'decimal', format: 'text', label: 'Decimal degrees (latitude, longitude)' }, { path: 'ddm', format: 'text', label: 'Degrees and decimal minutes' },
          { path: 'latDd', format: 'text', label: 'Latitude, decimal' }, { path: 'lonDd', format: 'text', label: 'Longitude, decimal' },
          { path: 'latDms', format: 'text', label: 'Latitude, DMS' }, { path: 'lonDms', format: 'text', label: 'Longitude, DMS' },
          { path: 'latDdm', format: 'text', label: 'Latitude, decimal minutes' }, { path: 'lonDdm', format: 'text', label: 'Longitude, decimal minutes' },
          { path: 'read', format: 'text', label: 'Formats read (latitude / longitude)' },
        ],
        table: { path: 'rows', columns: [{ path: 'step', label: 'Step', format: 'text' }, { path: 'working', label: 'Working', format: 'text' }] },
      },
      answer: 'Multiply the decimal part by 60 to get minutes, and the decimal part of the minutes by 60 to get seconds. 48.8566° N gives 0.8566 x 60 = 51.396 minutes and 0.396 x 60 = 23.76 seconds: 48°51\'23.76"N, or 48°51.396\'N. Back the other way, 40°41\'21"N is 40 + 41 / 60 + 21 / 3600 = 40.689167°.',
      method: [
        'Decimal degrees = degrees + minutes / 60 + seconds / 3600; south latitudes and west longitudes are negative.',
        'Minutes = decimal part x 60; seconds = decimal part of the minutes x 60. Rounding carries over (59.996 seconds becomes the next minute).',
        'A latitude must be within 90° of the equator and a longitude within 180° of Greenwich; minutes and seconds must be below 60.',
      ],
      limits: [
        'Converts the way a position is written, not between map datums: coordinates from GPS and web maps use WGS 84.',
        'A hemisphere letter and a minus sign together are refused, because they would contradict each other.',
      ],
      examples: [
        { id: 'decimal', title: 'Paris: 48.8566, 2.3522', input: { lat: '48.8566', lon: '2.3522' } },
        { id: 'dms', title: 'Statue of Liberty: 40°41\'21"N, 74°2\'40"W', input: { lat: '40°41\'21"N', lon: '74°2\'40"W' } },
        { id: 'ddm', title: 'Sydney: 33°52.13\'S, 151 12.56 E', input: { lat: '33°52.13\'S', lon: '151 12.56 E' } },
      ],
      related: ['bearing-calculator', 'flight-distance-calculator', 'sunrise-sunset-calculator'],
    },
    {
      ...PLAIN, id: 'SH013', slug: 'bearing-calculator', fn: 'shBearing',
      name: 'Bearing Calculator', line: 'Great-circle bearing and distance between two points',
      title: 'Bearing Calculator: Azimuth and Distance Between Points | LIVDAR',
      description: 'Initial and final great-circle bearing (azimuth) between two latitude and longitude points, with the compass point, back bearing, distance and midpoint.',
      h1: 'Bearing between two points',
      intro: 'Enter the start and end points in decimal degrees (north and east positive, south and west negative). Use the coordinate converter first if you have degrees, minutes and seconds.',
      inputs: [
        f('lat1', 'number', { label: 'Start latitude', default: 51.5074, min: -90, max: 90, suffix: '°' }),
        f('lon1', 'number', { label: 'Start longitude', default: -0.1278, min: -180, max: 180, suffix: '°' }),
        f('lat2', 'number', { label: 'End latitude', default: 40.7128, min: -90, max: 90, suffix: '°' }),
        f('lon2', 'number', { label: 'End longitude', default: -74.006, min: -180, max: 180, suffix: '°' }),
      ],
      output: {
        headline: { path: 'initial', format: 'qty', label: 'Initial bearing from true north' },
        stats: [
          { path: 'compass', format: 'text', label: 'Compass point (16 winds)' }, { path: 'final', format: 'qty', label: 'Final bearing on arrival' },
          { path: 'finalCompass', format: 'text', label: 'Final compass point' }, { path: 'back', format: 'qty', label: 'Back bearing (initial + 180°)' },
          { path: 'reverse', format: 'qty', label: 'Bearing from the end point back to the start' },
          { path: 'km', format: 'qty', label: 'Great-circle distance' }, { path: 'miles', format: 'qty', label: 'In miles' },
          { path: 'nmi', format: 'qty', label: 'In nautical miles' }, { path: 'midpoint', format: 'text', label: 'Halfway point (latitude, longitude)' },
        ],
        table: working,
      },
      answer: 'From London (51.5074, -0.1278) to New York (40.7128, -74.006) the initial great-circle bearing is 288.33°, west-northwest (WNW), over 5,570.23 km (3,461.18 mi). A great circle bends on a flat map, so you arrive heading 231.21° (SW). The back bearing of 288.33° is 288.33 - 180 = 108.33°.',
      method: [
        'Haversine distance: a = sin²(Δφ / 2) + cos φ₁ cos φ₂ sin²(Δλ / 2), c = 2 atan2(√a, √(1 - a)), d = R x c with R = 6371.0088 km.',
        'Initial bearing (forward azimuth) θ = atan2(sin Δλ cos φ₂, cos φ₁ sin φ₂ - sin φ₁ cos φ₂ cos Δλ), turned into 0° to 360° clockwise from north.',
        'Final bearing = the bearing from the end back to the start + 180°. Compass points are 22.5° wide, centred on N, NNE, NE and so on.',
      ],
      limits: [
        'A sphere, not the slightly flattened Earth: distances can be off by up to about 0.5%. Use a geodesic survey tool where that matters.',
        'Bearings are from true north. A compass points to magnetic north, which differs by the local magnetic declination.',
      ],
      examples: [
        { id: 'london-new-york', title: 'London to New York', input: { lat1: 51.5074, lon1: -0.1278, lat2: 40.7128, lon2: -74.006 } },
        { id: 'sydney-auckland', title: 'Sydney to Auckland', input: { lat1: -33.8688, lon1: 151.2093, lat2: -36.8485, lon2: 174.7633 } },
        { id: 'paris-tokyo', title: 'Paris to Tokyo', input: { lat1: 48.8566, lon1: 2.3522, lat2: 35.6762, lon2: 139.6503 } },
      ],
      related: ['flight-distance-calculator', 'coordinate-converter', 'distance-between-points-calculator'],
    },
    {
      ...SHAPE, id: 'SH014', slug: 'scale-calculator', fn: 'shScale',
      name: 'Scale Calculator', line: 'Map and model scale 1:n both ways',
      title: 'Scale Calculator for Maps, Plans and Models (1:n) | LIVDAR',
      description: 'Real size from a map, plan or model length, scaled size from a real length, or the scale from two lengths, with a table of common scales from 1:25 to 1:50,000.',
      h1: 'Map and model scale calculator',
      intro: 'A scale 1:n means 1 unit on the map, plan or model stands for n units in reality. Choose what you want to find; the lengths can be in different units.',
      inputs: [
        f('mode', 'select', { label: 'I want', default: 'real', options: opts([['real', 'The real size of a scaled length'], ['scaled', 'The scaled size of a real length'], ['scale', 'The scale from both lengths']]) }),
        f('scale', 'number', { label: 'Scale 1 : n (enter n)', default: 25000, exclusiveMin: 0, max: 1e7, hint: 'For example 25000 for a 1:25,000 map or 87 for H0 models' }),
        len('scaled', 'Length on the map, plan or model', 4),
        f('scaledUnit', 'select', { label: 'Unit of the scaled length', default: 'cm', options: UNITS, presets: { mm: { scaled: 40 }, cm: { scaled: 4 }, m: { scaled: 0.04 }, in: { scaled: 1.5 }, ft: { scaled: 0.125 } } }),
        f('real', 'number', { label: 'Real length', default: 1000, exclusiveMin: 0, max: 1e9, crossCheck: true }),
        f('realUnit', 'select', {
          label: 'Unit of the real length', default: 'm',
          options: opts([['mm', 'millimetres (mm)'], ['cm', 'centimetres (cm)'], ['m', 'metres (m)'], ['km', 'kilometres (km)'], ['in', 'inches (in)'], ['ft', 'feet (ft)'], ['yd', 'yards (yd)'], ['mi', 'miles (mi)']]),
          presets: { mm: { real: 1000000 }, cm: { real: 100000 }, m: { real: 1000 }, km: { real: 1 }, in: { real: 39370 }, ft: { real: 3280 }, yd: { real: 1094 }, mi: { real: 0.6 } },
        }),
      ],
      output: {
        headline: { path: 'headline', format: 'text', label: 'Result' },
        stats: [
          { path: 'scale', format: 'text', label: 'Scale' }, { path: 'real', format: 'qty', label: 'Real length' },
          { path: 'realReadable', format: 'qty', label: 'Real length, readable' }, { path: 'scaled', format: 'qty', label: 'Scaled length' },
          { path: 'perCm', format: 'qty', label: '1 cm on the map or model stands for' }, { path: 'perIn', format: 'qty', label: '1 inch on the map or model stands for' },
        ],
        table: {
          path: 'rows', columns: [
            { path: 'scale', label: 'Scale', format: 'text' }, { path: 'use', label: 'Typical use', format: 'text' },
            { path: 'perCm', label: '1 cm stands for', format: 'qty' }, { path: 'realOf', label: 'Your scaled length in reality', format: 'qty' },
            { path: 'scaledOf', label: 'Your real length at this scale', format: 'qty' },
          ],
        },
      },
      answer: 'Multiply by n to go from the map to reality and divide by n to go back. On a 1:25,000 map, 4 cm stands for 4 x 25,000 = 100,000 cm, which is 1,000 m or 1 km, so 1 cm is 250 m. A real 17.4 m railway coach at 1:87 (H0) is 17.4 / 87 = 0.2 m, a 20 cm model. 2.5 in on a plan for 100 ft in reality is 1:480.',
      method: [
        'Real length = scaled length x n; scaled length = real length / n.',
        'Scale from two lengths: n = real length / scaled length, with both in the same unit first (the tool converts them).',
        'A result below 1 means an enlargement and is written n:1. Inches, feet, yards and miles use the exact factors 1 in = 2.54 cm and 1 mi = 1,609.344 m.',
      ],
      limits: [
        'A map scale holds only near the centre of a map of a large area, because the round Earth is drawn flat; for city and hiking maps the difference is negligible.',
        'The typical uses in the table are common conventions, not rules: always read the scale printed on your map, plan or model.',
      ],
      examples: [
        { id: 'map', title: '4 cm on a 1:25,000 map', input: { mode: 'real', scale: 25000, scaled: 4, scaledUnit: 'cm' } },
        { id: 'model', title: 'A 17.4 m coach as an H0 model (1:87)', input: { mode: 'scaled', scale: 87, real: 17.4, realUnit: 'm', scaledUnit: 'cm' } },
        { id: 'find-scale', title: 'The scale of a plan: 2.5 in for 100 ft', input: { mode: 'scale', scaled: 2.5, scaledUnit: 'in', real: 100, realUnit: 'ft' } },
      ],
      related: ['ratio-calculator', 'unit-converter', 'walking-time-calculator', 'hiking-time-calculator'],
    },
  ];
}

export const ART = {
  'area-calculator': ['shapes and the space they cover', 'a rectangle, a triangle, a circle and a hexagon cut from coloured clay lying on a grid board, a small ruler'],
  'perimeter-calculator': ['measuring all the way round a shape', 'a clay garden plot with a string running round its edge, a tape measure reel and small fence posts at the corners'],
  'rectangle-calculator': ['a rectangle and its diagonal', 'a clay picture frame with a taut string from corner to corner and a carpenter square beside it'],
  'regular-polygon-calculator': ['regular polygons with equal sides', 'a clay hexagon tile, an octagon stop sign shape without text and a pentagon, set on a round table'],
  'cuboid-calculator': ['the volume of a box', 'an open cardboard box made of clay with a measuring tape along its edge and a water jug beside it'],
  'cube-calculator': ['a cube and its diagonals', 'a translucent clay cube with a thin rod running from one corner to the opposite corner, small dice nearby'],
  'triangular-prism-calculator': ['a triangular prism', 'a small clay camping tent and a triangular chocolate bar shaped prism on a wooden table'],
  'hemisphere-calculator': ['half a sphere', 'a clay mixing bowl, a dome shaped cake cover and a measuring jug of water'],
  'rhombus-calculator': ['a rhombus and its diagonals', 'a clay kite shaped tile with crossing strings for the diagonals and a protractor'],
  'distance-between-points-calculator': ['the straight line between two points', 'two clay pins on a grid board joined by a taut string, with a ruler alongside'],
  'line-intersection-calculator': ['two lines crossing', 'two clay rods crossing on a grid board with a small marker bead where they meet'],
  'coordinate-converter': ['latitude and longitude on a globe', 'a clay globe with lines of latitude and longitude and a small location pin'],
  'bearing-calculator': ['direction across the globe', 'a clay compass beside a globe with a curved string between two pins'],
  'scale-calculator': ['maps and scale models', 'a folded clay map, a small model train carriage and a ruler side by side'],
};
