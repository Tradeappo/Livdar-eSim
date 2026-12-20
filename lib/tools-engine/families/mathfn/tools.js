// Family mathfn: tool definitions (owned by its builder).
// Functions and transformations that show their working: average rate of
// change, coterminal angles, parabolas, point slope form, the law of sines
// with the ambiguous case, absolute value equations, FOIL, hyperbolic
// functions, quaternions, rotations and trig identities. HOLD until the owner
// approves them. No research figures here (this repository is public).

import { schemaField as f } from '../../core.js';
import { XA_QUADRANT_TERMS } from './engines.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const common = { status: 'HOLD', researchDecision: 'RECONCILIATION_2026_12_19_VALIDATED', riskClass: 'low', batch: 26, engineId: 'EVERYDAY', family: 'mathfn', category: 'everyday', sourceIds: [], sources: [], cta: 'work', cta2: 'areas' };
const steps = { path: 'rows', columns: [{ path: 'step', label: 'Step', format: 'text' }, { path: 'working', label: 'Working', format: 'text' }] };
const COEF = { min: -1e6, max: 1e6 };
const num = (name, label, def, extra = {}) => f(name, 'number', { label, default: def, ...COEF, ...extra });
const ANGLE_UNITS = opts([['deg', 'Degrees (°)'], ['rad', 'Radians']]);

export function TOOLS() {
  return [
    {
      ...common, id: 'XA001', slug: 'average-rate-of-change-calculator', fn: 'xaAvgRate',
      name: 'Average Rate of Change Calculator', line: 'Slope of the secant line between two points',
      title: 'Average Rate of Change Calculator: Function or Points | LIVDAR',
      description: 'Find the average rate of change of a polynomial f(x) over [a, b] or between two points, as an exact fraction, with the secant line and every step.',
      h1: 'Average rate of change calculator',
      intro: 'Type a polynomial as its coefficients, highest power first (1, 0, -4 is x² - 4), and the interval from a to b, or pick two points. The average rate of change is (f(b) - f(a)) / (b - a).',
      terms: {},
      inputs: [
        f('mode', 'select', { label: 'From', default: 'poly', options: opts([['poly', 'A polynomial f(x) on an interval [a, b]'], ['points', 'Two points (x1, y1) and (x2, y2)']]) }),
        f('coeffs', 'text', { label: 'Coefficients of f(x), highest power first', default: '1, 0, 0', maxLength: 120, hint: 'For example 1, 0, 0 for x², 1, 0, -2, 0 for x³ - 2x or 3, -5 for 3x - 5 (up to degree 10)' }),
        num('x1', 'Start a (or x1)', 1),
        num('x2', 'End b (or x2)', 3, { crossCheck: true }),
        f('y1', 'number', { label: 'y1 (two points only)', default: 2, min: -1e12, max: 1e12 }),
        f('y2', 'number', { label: 'y2 (two points only)', default: 10, min: -1e12, max: 1e12 }),
      ],
      output: {
        headline: { path: 'rate', format: 'qty', label: 'Average rate of change' },
        stats: [
          { path: 'exact', format: 'text', label: 'Exact value' }, { path: 'polynomial', format: 'text', label: 'f(x)' },
          { path: 'fa', format: 'qty', label: 'Value at the start, f(a) or y1' }, { path: 'fb', format: 'qty', label: 'Value at the end, f(b) or y2' },
          { path: 'dy', format: 'qty', label: 'Change in y (Δy)' }, { path: 'dx', format: 'qty', label: 'Change in x (Δx)' },
          { path: 'secant', format: 'text', label: 'Secant line' }, { path: 'angle', format: 'qty', label: 'Angle of the secant to the x axis' },
          { path: 'percent', format: 'pct', label: 'Percent change from the start value' },
        ],
        table: steps,
      },
      answer: 'The average rate of change of f on [a, b] is (f(b) - f(a)) / (b - a), the slope of the line through the two end points. For f(x) = x² from 1 to 3 it is (9 - 1) / (3 - 1) = 4, and the secant line is y = 4x - 3. Between the points (2010, 150) and (2020, 210) it is 60 / 10 = 6 per year.',
      method: [
        'Average rate of change = Δy / Δx = (f(b) - f(a)) / (b - a); with two points it is (y2 - y1) / (x2 - x1).',
        'f(a) and f(b) are worked out by Horner\'s method with exact fractions, so the result is exact for whole and decimal inputs.',
        'The secant line through (a, f(a)) and (b, f(b)) is y = mx + c with m the rate and c = f(a) - m x a.',
      ],
      limits: [
        'Polynomials up to degree 10, typed as coefficients; for other functions (sin, e^x) work out f(a) and f(b) and use two points.',
        'The average rate says nothing about how the function behaves between a and b; the instantaneous rate (the derivative) can be very different.',
      ],
      examples: [
        { id: 'square', title: 'f(x) = x² from 1 to 3', input: { mode: 'poly', coeffs: '1, 0, 0', x1: 1, x2: 3 } },
        { id: 'cubic', title: 'f(x) = x³ - 2x from 0 to 2', input: { mode: 'poly', coeffs: '1, 0, -2, 0', x1: 0, x2: 2 } },
        { id: 'points', title: 'From (2010, 150) to (2020, 210)', input: { mode: 'points', x1: 2010, y1: 150, x2: 2020, y2: 210 } },
      ],
      related: ['slope-calculator', 'percentage-calculator', 'quadratic-equation-solver', 'point-slope-form-calculator'],
    },
    {
      ...common, id: 'XA002', slug: 'coterminal-angle-calculator', fn: 'xaCoterminal',
      name: 'Coterminal Angle Calculator', line: 'Positive and negative coterminal angles',
      title: 'Coterminal Angle Calculator: Degrees and Radians | LIVDAR',
      description: 'List positive and negative coterminal angles in degrees or radians, find the angle from 0° to 360°, the reference angle and quadrant, or check two angles.',
      h1: 'Coterminal angle calculator',
      intro: 'Coterminal angles end on the same side: they differ by whole turns of 360° (2π). Type an angle such as -45, 765 or 7pi/4, choose the unit, and optionally a second angle to check.',
      terms: { ...XA_QUADRANT_TERMS, yes: 'Yes, they are coterminal', no: 'No, they are not coterminal' },
      inputs: [
        f('angle', 'text', { label: 'Angle', default: '-45', maxLength: 60, hint: 'For example -45, 765, pi/3 or 7pi/4' }),
        f('unit', 'select', { label: 'Angle unit', default: 'deg', options: ANGLE_UNITS, presets: { deg: { angle: '-45' }, rad: { angle: '-pi/4' } } }),
        f('count', 'integer', { label: 'How many on each side', default: 3, min: 1, max: 10 }),
        f('compare', 'text', { label: 'Second angle to compare (optional)', required: false, default: '', maxLength: 60, hint: 'Leave empty, or type an angle in the same unit' }),
      ],
      output: {
        headline: { path: 'principal', format: 'qty', label: 'Coterminal angle from 0 to one full turn' },
        stats: [
          { path: 'pi', format: 'text', label: 'In terms of π (radians)' }, { path: 'other', format: 'qty', label: 'In the other unit' },
          { path: 'negative', format: 'qty', label: 'Largest negative coterminal angle' }, { path: 'turns', format: 'int', label: 'Whole turns added (negative: removed)' },
          { path: 'reference', format: 'qty', label: 'Reference angle' }, { path: 'quadrant', format: 'term', label: 'Terminal side' },
          { path: 'compare', format: 'term', label: 'Second angle' }, { path: 'compareNote', format: 'text', label: 'Difference' },
        ],
        table: { path: 'table', columns: [{ path: 'k', label: 'Turns k', format: 'int' }, { path: 'degrees', label: 'Degrees', format: 'qty' }, { path: 'radians', label: 'Radians', format: 'qty' }, { path: 'pi', label: 'In terms of π', format: 'text' }] },
      },
      answer: 'Add or subtract 360° (2π radians) as many times as you like. -45° is coterminal with 315°, 675° and -405°; the angle between 0° and 360° is -45° + 360° = 315°, in quadrant IV, with a reference angle of 45°. 765° - 2 x 360° = 45°, so 765° and 45° are coterminal.',
      method: [
        'Coterminal angles: θ + 360°k in degrees or θ + 2πk in radians, for any whole number k.',
        'The angle from 0° to 360° is θ mod 360°; the largest negative one is that angle minus 360°.',
        'Two angles are coterminal when their difference divided by 360° is a whole number. The reference angle is the acute angle between the terminal side and the x axis.',
      ],
      limits: [
        'Angles up to one billion degrees either way; radians can be typed with pi, such as 7pi/4.',
        'Forms in terms of π are shown for multiples of π/12 and similar simple fractions; other angles are given as decimals.',
      ],
      examples: [
        { id: 'negative', title: 'Coterminal angles of -45°', input: { angle: '-45', unit: 'deg', count: 3 } },
        { id: 'large', title: 'Is 765° coterminal with 45°?', input: { angle: '765', unit: 'deg', count: 2, compare: '45' } },
        { id: 'radians', title: 'Coterminal angles of 11π/3', input: { angle: '11pi/3', unit: 'rad', count: 3 } },
      ],
      related: ['trig-calculator', 'trig-identities-calculator', 'rotation-calculator'],
    },
    {
      ...common, id: 'XA003', slug: 'parabola-calculator', fn: 'xaParabola',
      name: 'Parabola Calculator', line: 'Vertex, focus, directrix, axis and intercepts',
      title: 'Parabola Calculator: Vertex, Focus, Directrix | LIVDAR',
      description: 'Enter a parabola in standard form y = ax² + bx + c or vertex form y = a(x - h)² + k to get the vertex, focus, directrix, axis, intercepts and both forms.',
      h1: 'Parabola calculator',
      intro: 'Choose the form you have and type its numbers. The tool works with exact fractions, so a focus at 3/4 is shown as 0.75, and a root such as 2 ± √3 is shown exactly as well as in decimals.',
      terms: { up: 'Upward (a > 0)', down: 'Downward (a < 0)', minimum: 'Minimum value', maximum: 'Maximum value' },
      inputs: [
        f('form', 'select', { label: 'Form', default: 'standard', options: opts([['standard', 'Standard form y = ax² + bx + c'], ['vertex', 'Vertex form y = a(x - h)² + k']]) }),
        num('a', 'a (not zero)', 1),
        num('b', 'b (standard form)', -4),
        num('c', 'c (standard form)', 3),
        num('h', 'h, the vertex x (vertex form)', 2),
        num('k', 'k, the vertex y (vertex form)', -1),
      ],
      output: {
        headline: { path: 'vertex', format: 'text', label: 'Vertex (h, k)' },
        stats: [
          { path: 'focus', format: 'text', label: 'Focus' }, { path: 'directrix', format: 'text', label: 'Directrix' },
          { path: 'axis', format: 'text', label: 'Axis of symmetry' }, { path: 'opens', format: 'term', label: 'Opens' },
          { path: 'extremeKind', format: 'term', label: 'The vertex is the' }, { path: 'extreme', format: 'qty', label: 'Value at the vertex' },
          { path: 'roots', format: 'text', label: 'x intercepts' }, { path: 'yIntercept', format: 'qty', label: 'y intercept' },
          { path: 'focal', format: 'qty', label: 'Focal length |p| (vertex to focus)' }, { path: 'latus', format: 'qty', label: 'Latus rectum length' },
          { path: 'discriminant', format: 'qty', label: 'Discriminant b² - 4ac' },
          { path: 'standard', format: 'text', label: 'Standard form' }, { path: 'vertexForm', format: 'text', label: 'Vertex form' }, { path: 'factored', format: 'text', label: 'Factored form' },
        ],
        table: steps,
      },
      answer: 'For y = x² - 4x + 3 the vertex is at h = -b / (2a) = 2 and k = 3 - 16 / 4 = -1, so (2, -1). With p = 1 / (4a) = 0.25 the focus is (2, -0.75) and the directrix y = -1.25. The axis is x = 2, the parabola opens upward and crosses the x axis at x = 1 and x = 3.',
      method: [
        'Vertex: h = -b / (2a), k = c - b² / (4a); vertex form y = a(x - h)² + k, and back: b = -2ah, c = ah² + k.',
        'p = 1 / (4a): the focus is (h, k + p), the directrix y = k - p and the axis x = h. The latus rectum, the chord through the focus, is |1 / a| long.',
        'x intercepts from the discriminant D = b² - 4ac: two when D > 0, one when D = 0, none when D < 0, at x = (-b ± √D) / (2a).',
      ],
      limits: [
        'Vertical parabolas only (y as a function of x). For a sideways parabola x = ay² + by + c swap the roles of x and y in the results.',
        'Coefficients up to one million, read exactly; irrational intercepts are shown exactly as h ± r√n and to 7 significant digits.',
      ],
      examples: [
        { id: 'standard', title: 'y = x² - 4x + 3', input: { form: 'standard', a: 1, b: -4, c: 3 } },
        { id: 'vertex', title: 'y = -2(x + 1)² + 8', input: { form: 'vertex', a: -2, h: -1, k: 8 } },
        { id: 'irrational', title: 'y = 0.5x² - 2x + 1', input: { form: 'standard', a: 0.5, b: -2, c: 1 } },
      ],
      related: ['quadratic-equation-solver', 'completing-the-square-calculator', 'cubic-equation-solver'],
    },
    {
      ...common, id: 'XA004', slug: 'point-slope-form-calculator', fn: 'xaPointSlope',
      name: 'Point Slope Form Calculator', line: 'Point slope, slope intercept and standard form',
      title: 'Point Slope Form Calculator: All Three Line Forms | LIVDAR',
      description: 'Write the line through a point with a given slope, or through two points, in point slope form, slope intercept form and standard form Ax + By = C, with steps.',
      h1: 'Point slope form calculator',
      intro: 'Give one point and the slope (a fraction such as 2/3 is fine) or two points. The line is written as y - y1 = m(x - x1), as y = mx + b and as Ax + By = C with whole numbers.',
      terms: {},
      inputs: [
        f('given', 'select', { label: 'I know', default: 'pointSlope', options: opts([['pointSlope', 'A point and the slope'], ['twoPoints', 'Two points']]) }),
        num('x1', 'Point: x1', 1),
        num('y1', 'Point: y1', 2),
        f('slope', 'text', { label: 'Slope m (point and slope)', default: '2/3', maxLength: 30, hint: 'For example 3, -1/2, 0.75 or 1 1/2' }),
        num('x2', 'Second point: x2 (two points)', 4, { crossCheck: true }),
        num('y2', 'Second point: y2 (two points)', 4, { crossCheck: true }),
      ],
      output: {
        headline: { path: 'pointSlope', format: 'text', label: 'Point slope form' },
        stats: [
          { path: 'slopeIntercept', format: 'text', label: 'Slope intercept form' }, { path: 'standard', format: 'text', label: 'Standard form' },
          { path: 'general', format: 'text', label: 'General form' }, { path: 'slopeExact', format: 'text', label: 'Slope m' },
          { path: 'slope', format: 'qty', label: 'Slope as a decimal' }, { path: 'yIntercept', format: 'qty', label: 'y intercept b' },
          { path: 'xIntercept', format: 'qty', label: 'x intercept' }, { path: 'angle', format: 'qty', label: 'Angle to the x axis' },
        ],
        table: steps,
      },
      answer: 'Point slope form is y - y1 = m(x - x1). Through (1, 2) with slope 2/3 it is y - 2 = (2/3)(x - 1). Solving for y gives y = (2/3)x + 4/3, and multiplying by 3 gives the standard form 2x - 3y = -4. Through (1, 2) and (4, 4) the slope is (4 - 2) / (4 - 1) = 2/3, the same line.',
      method: [
        'Slope from two points: m = (y2 - y1) / (x2 - x1); point slope form y - y1 = m(x - x1).',
        'Slope intercept form: b = y1 - m x1, so y = mx + b; the x intercept is -b / m.',
        'Standard form Ax + By = C: multiply by the least common denominator, move the x term to the left, make A not negative and divide by the common factor.',
      ],
      limits: [
        'A vertical line (x1 = x2) has no slope: it is written x = x1 only. Two equal points do not fix a line.',
        'Coordinates up to one million; fractions and decimals are kept exact.',
      ],
      examples: [
        { id: 'point-slope', title: 'Through (1, 2) with slope 2/3', input: { given: 'pointSlope', x1: 1, y1: 2, slope: '2/3' } },
        { id: 'two-points', title: 'Through (-2, 5) and (3, -5)', input: { given: 'twoPoints', x1: -2, y1: 5, x2: 3, y2: -5 } },
        { id: 'negative-point', title: 'Through (-3, -1) with slope -1/2', input: { given: 'pointSlope', x1: -3, y1: -1, slope: '-1/2' } },
      ],
      related: ['slope-calculator', 'line-intersection-calculator', 'midpoint-calculator', 'average-rate-of-change-calculator'],
    },
    {
      ...common, id: 'XA005', slug: 'law-of-sines-calculator', fn: 'xaLawOfSines',
      name: 'Law of Sines Calculator', line: 'SSA ambiguous case with both triangles',
      title: 'Law of Sines Calculator: Ambiguous SSA Case | LIVDAR',
      description: 'Solve a triangle with the law of sines from two sides and a non included angle (SSA, with both solutions when there are two), or from two angles and a side.',
      h1: 'Law of sines calculator',
      intro: 'Side a is opposite angle A, b opposite B and c opposite C. With two sides and an angle that is not between them (SSA) there can be two triangles, one or none: the tool shows which and solves each.',
      terms: { two: 'Two triangles (ambiguous case)', one: 'One triangle', none: 'No triangle' },
      inputs: [
        f('given', 'select', { label: 'I know', default: 'ssa', options: opts([['ssa', 'Sides a and b and angle A opposite a (SSA)'], ['aas', 'Angles A and B and side a (AAS)'], ['asa', 'Angles A and B and the side c between them (ASA)']]) }),
        f('a', 'number', { label: 'Side a (SSA, AAS)', default: 6, exclusiveMin: 0, max: 1e6 }),
        f('b', 'number', { label: 'Side b (SSA)', default: 8, exclusiveMin: 0, max: 1e6 }),
        f('c', 'number', { label: 'Side c (ASA)', default: 10, exclusiveMin: 0, max: 1e6 }),
        f('A', 'number', { label: 'Angle A in degrees', default: 40, exclusiveMin: 0, max: 179.99, suffix: '°', crossCheck: true }),
        f('B', 'number', { label: 'Angle B in degrees (AAS, ASA)', default: 60, exclusiveMin: 0, max: 179.99, suffix: '°', crossCheck: true }),
      ],
      output: {
        headline: { path: 'count', format: 'term', label: 'Solutions' },
        stats: [
          { path: 'a', format: 'qty', label: 'Side a' }, { path: 'b', format: 'qty', label: 'Side b' }, { path: 'c', format: 'qty', label: 'Side c' },
          { path: 'A', format: 'qty', label: 'Angle A' }, { path: 'B', format: 'qty', label: 'Angle B' }, { path: 'C', format: 'qty', label: 'Angle C' },
          { path: 'area', format: 'qty', label: 'Area' }, { path: 'perimeter', format: 'qty', label: 'Perimeter' },
          { path: 'B2', format: 'qty', label: 'Second triangle: angle B' }, { path: 'C2', format: 'qty', label: 'Second triangle: angle C' },
          { path: 'c2', format: 'qty', label: 'Second triangle: side c' }, { path: 'area2', format: 'qty', label: 'Second triangle: area' },
          { path: 'height', format: 'qty', label: 'Height h = b sin A' }, { path: 'ratio', format: 'qty', label: 'a / sin A (the diameter of the circumcircle)' },
        ],
        table: steps,
      },
      answer: 'By the law of sines a / sin A = b / sin B = c / sin C. With a = 6, b = 8 and A = 40°, sin B = 8 sin 40° / 6 = 0.857, so B = 58.99° or B = 121.01°: two triangles, with c = 9.22 or c = 3.04. Side a lies between the height b sin A = 5.14 and b = 8, which is what makes the case ambiguous.',
      method: [
        'Law of sines: a / sin A = b / sin B = c / sin C = 2R, where R is the radius of the circumscribed circle.',
        'SSA with A acute: h = b sin A. a < h: no triangle; a = h: one right triangle; h < a < b: two triangles, B and 180° - B; a ≥ b: one triangle. With A not acute: one triangle when a > b, else none.',
        'C = 180° - A - B, c = a sin C / sin A, area = ab sin C / 2.',
      ],
      limits: [
        'Angles in degrees. All lengths in the same unit; the results are in that unit (areas in its square).',
        'For three sides or two sides with the angle between them use the law of cosines (the triangle calculator). Results are rounded for display.',
      ],
      examples: [
        { id: 'ambiguous', title: 'a = 6, b = 8, A = 40° (two triangles)', input: { given: 'ssa', a: 6, b: 8, A: 40 } },
        { id: 'none', title: 'a = 3, b = 8, A = 40° (no triangle)', input: { given: 'ssa', a: 3, b: 8, A: 40 } },
        { id: 'aas', title: 'A = 35°, B = 75°, a = 12', input: { given: 'aas', a: 12, A: 35, B: 75 } },
      ],
      related: ['triangle-calculator', 'right-triangle-calculator', 'trig-calculator', 'law-of-cosines-calculator'],
    },
    {
      ...common, id: 'XA006', slug: 'absolute-value-calculator', fn: 'xaAbsolute',
      name: 'Absolute Value Calculator', line: 'Values, equations and inequalities',
      title: 'Absolute Value Calculator: Equations and Inequalities | LIVDAR',
      description: 'Find the absolute value of a number or expression, or solve |ax + b| = c and the inequalities <, ≤, > and ≥, with interval notation and every step.',
      h1: 'Absolute value calculator',
      intro: 'Pick what you want. For a value, type a number or an expression such as 3 - 10. To solve, enter a, b and c of |ax + b| = c (or <, ≤, >, ≥): the answer comes as exact fractions and in interval notation.',
      terms: { two: 'Two solutions', between: 'An interval between two points', outside: 'Everything outside an interval', point: 'One solution', notPoint: 'Every number but one', all: 'All real numbers', none: 'No solution' },
      inputs: [
        f('mode', 'select', { label: 'Find', default: 'solve', options: opts([['solve', 'Solve |ax + b| = c or an inequality'], ['value', 'The absolute value of a number']]) }),
        f('expr', 'text', { label: 'Number or expression (value)', default: '-7.5', maxLength: 100, hint: 'For example -7.5, 3 - 10 or -2^3' }),
        num('a', 'a (solve)', 2),
        num('b', 'b (solve)', -3),
        f('relation', 'select', { label: 'Relation (solve)', default: 'eq', options: opts([['eq', '= equal to'], ['lt', '< less than'], ['le', '≤ less than or equal to'], ['gt', '> greater than'], ['ge', '≥ greater than or equal to']]) }),
        num('c', 'c (solve)', 5),
      ],
      output: {
        headline: { path: 'result', format: 'text', label: 'Answer' },
        stats: [
          { path: 'equation', format: 'text', label: 'Solved' }, { path: 'interval', format: 'text', label: 'Interval notation' },
          { path: 'kind', format: 'term', label: 'Type of answer' }, { path: 'x1', format: 'qty', label: 'Left boundary point' }, { path: 'x2', format: 'qty', label: 'Right boundary point' },
          { path: 'check', format: 'text', label: 'Check at the boundary points' }, { path: 'absValue', format: 'qty', label: 'Absolute value' }, { path: 'opposite', format: 'qty', label: 'The opposite number' },
        ],
        table: steps,
      },
      answer: '|2x - 3| = 5 splits into 2x - 3 = 5 or 2x - 3 = -5, so x = 4 or x = -1. The inequality |2x - 3| < 5 means -5 < 2x - 3 < 5, so -1 < x < 4, the interval (-1, 4); |2x - 3| > 5 holds outside it, x < -1 or x > 4. The absolute value of -7.5 is 7.5, its distance from zero.',
      method: [
        '|x| = x when x ≥ 0 and -x when x < 0: the distance from x to zero on the number line.',
        '|ax + b| = c with c > 0: ax + b = c or ax + b = -c. With c = 0 there is one solution; with c < 0 there is none.',
        '|ax + b| < c means -c < ax + b < c (between the boundary points); |ax + b| > c means ax + b < -c or ax + b > c (outside them). ≤ and ≥ include the boundary points.',
      ],
      limits: [
        'One absolute value of a linear expression ax + b; equations such as |x - 1| = |2x + 3| or with x outside the bars are not solved here.',
        'Coefficients up to one million, read exactly, so the boundary points are exact fractions.',
      ],
      examples: [
        { id: 'equation', title: '|2x - 3| = 5', input: { mode: 'solve', a: 2, b: -3, relation: 'eq', c: 5 } },
        { id: 'less-than', title: '|2x - 3| < 5', input: { mode: 'solve', a: 2, b: -3, relation: 'lt', c: 5 } },
        { id: 'greater-equal', title: '|x + 1| ≥ 2', input: { mode: 'solve', a: 1, b: 1, relation: 'ge', c: 2 } },
      ],
      related: ['scientific-calculator', 'quadratic-equation-solver', 'fraction-calculator'],
    },
    {
      ...common, id: 'XA007', slug: 'foil-calculator', fn: 'xaFoil',
      name: 'FOIL Calculator', line: 'Expand (ax + b)(cx + d) term by term',
      title: 'FOIL Calculator: Expand Binomials Step by Step | LIVDAR',
      description: 'Multiply two binomials (ax + b)(cx + d) or square one with the FOIL method: the First, Outer, Inner and Last terms, the combined result and a check.',
      h1: 'FOIL method calculator',
      intro: 'FOIL stands for First, Outer, Inner, Last: the four products you add when you multiply two binomials. Enter a, b, c and d of (ax + b)(cx + d), or choose a square (ax + b)².',
      terms: { general: 'General product', perfectSquare: 'Perfect square: (p + q)² = p² + 2pq + q²', differenceOfSquares: 'Difference of squares: (p + q)(p - q) = p² - q²' },
      inputs: [
        f('mode', 'select', { label: 'Expand', default: 'product', options: opts([['product', 'Two binomials (ax + b)(cx + d)'], ['square', 'A binomial squared (ax + b)²']]) }),
        num('a', 'a (first binomial)', 2),
        num('b', 'b (first binomial)', 5),
        num('c', 'c (second binomial)', 3),
        num('d', 'd (second binomial)', -4),
      ],
      output: {
        headline: { path: 'expanded', format: 'text', label: 'Expanded' },
        stats: [
          { path: 'product', format: 'text', label: 'Product' }, { path: 'first', format: 'text', label: 'First' }, { path: 'outer', format: 'text', label: 'Outer' },
          { path: 'inner', format: 'text', label: 'Inner' }, { path: 'last', format: 'text', label: 'Last' }, { path: 'pattern', format: 'term', label: 'Pattern' },
          { path: 'x2', format: 'qty', label: 'Coefficient of x²' }, { path: 'x1', format: 'qty', label: 'Coefficient of x' }, { path: 'x0', format: 'qty', label: 'Constant term' },
          { path: 'zeros', format: 'text', label: 'Zeros (where the product is 0)' }, { path: 'check', format: 'text', label: 'Check' },
        ],
        table: steps,
      },
      answer: '(2x + 5)(3x - 4): First (2x)(3x) = 6x², Outer (2x)(-4) = -8x, Inner (5)(3x) = 15x, Last (5)(-4) = -20. Adding and combining -8x + 15x = 7x gives 6x² + 7x - 20. A square follows the same steps: (2x + 5)² = 4x² + 20x + 25.',
      method: [
        '(ax + b)(cx + d) = ac x² + ad x + bc x + bd: First (ac), Outer (ad), Inner (bc), Last (bd).',
        'The outer and inner terms are like terms and combine into (ad + bc)x.',
        'Special products: (p + q)² = p² + 2pq + q² and (p + q)(p - q) = p² - q². The check puts x = 2 into both sides.',
      ],
      limits: [
        'Two binomials of first degree in one variable x. For longer polynomials multiply every term by every term in the same way.',
        'Coefficients up to one million; fractions and decimals are kept exact.',
      ],
      examples: [
        { id: 'product', title: '(2x + 5)(3x - 4)', input: { mode: 'product', a: 2, b: 5, c: 3, d: -4 } },
        { id: 'square', title: '(2x + 5)²', input: { mode: 'square', a: 2, b: 5 } },
        { id: 'difference', title: '(x + 7)(x - 7)', input: { mode: 'product', a: 1, b: 7, c: 1, d: -7 } },
      ],
      related: ['quadratic-equation-solver', 'completing-the-square-calculator', 'parabola-calculator'],
    },
    {
      ...common, id: 'XA008', slug: 'hyperbolic-functions-calculator', fn: 'xaHyperbolic',
      name: 'Hyperbolic Functions Calculator', line: 'sinh, cosh, tanh and their inverses',
      title: 'Hyperbolic Functions Calculator: sinh, cosh, tanh | LIVDAR',
      description: 'Find sinh, cosh, tanh, csch, sech and coth of a number with their exponential definitions, or invert a value with arsinh, arcosh and artanh in log form.',
      h1: 'Hyperbolic functions calculator',
      intro: 'Hyperbolic functions are built from eˣ and e⁻ˣ, and take a plain number, not an angle. Enter x to see all six, or pick a function and a value to find its inverse.',
      terms: {},
      inputs: [
        f('mode', 'select', { label: 'Find', default: 'functions', options: opts([['functions', 'The functions of x'], ['inverse', 'x from a value (inverse function)']]) }),
        f('fn', 'select', { label: 'Function', default: 'sinh', options: opts([['sinh', 'sinh (inverse: arsinh)'], ['cosh', 'cosh (inverse: arcosh)'], ['tanh', 'tanh (inverse: artanh)'], ['csch', 'csch (inverse: arcsch)'], ['sech', 'sech (inverse: arsech)'], ['coth', 'coth (inverse: arcoth)']]) }),
        f('x', 'number', { label: 'x', default: 1, min: -700, max: 700 }),
        f('value', 'number', { label: 'Value (for the inverse)', default: 2, min: -1e12, max: 1e12, crossCheck: true, hint: 'arcosh needs 1 or more, artanh a value between -1 and 1' }),
      ],
      output: {
        headline: { path: 'result', format: 'text', label: 'Result' },
        stats: [
          { path: 'value', format: 'qty', label: 'Value' },
          { path: 'sinh', format: 'qty', label: 'sinh x' }, { path: 'cosh', format: 'qty', label: 'cosh x' }, { path: 'tanh', format: 'qty', label: 'tanh x' },
          { path: 'csch', format: 'qty', label: 'csch x = 1 / sinh x' }, { path: 'sech', format: 'qty', label: 'sech x = 1 / cosh x' }, { path: 'coth', format: 'qty', label: 'coth x = 1 / tanh x' },
          { path: 'exp', format: 'qty', label: 'eˣ' }, { path: 'identity', format: 'text', label: 'Identity check' },
          { path: 'logForm', format: 'text', label: 'Logarithm form' }, { path: 'check', format: 'text', label: 'Check' }, { path: 'other', format: 'text', label: 'Note' },
        ],
        table: { path: 'rows', columns: [{ path: 'fn', label: 'Function', format: 'text' }, { path: 'formula', label: 'Definition', format: 'text' }, { path: 'value', label: 'Value', format: 'text' }] },
      },
      answer: 'sinh x = (eˣ - e⁻ˣ) / 2 and cosh x = (eˣ + e⁻ˣ) / 2. At x = 1, sinh 1 = (2.718282 - 0.367879) / 2 = 1.175201 and cosh 1 = 1.543081, so tanh 1 = 0.761594, and cosh² - sinh² = 1. Going back, arsinh(2) = ln(2 + √5) = 1.443635.',
      method: [
        'sinh x = (eˣ - e⁻ˣ) / 2, cosh x = (eˣ + e⁻ˣ) / 2, tanh x = sinh x / cosh x; csch, sech and coth are the reciprocals.',
        'arsinh x = ln(x + √(x² + 1)); arcosh x = ln(x + √(x² - 1)) for x ≥ 1; artanh x = ½ ln((1 + x) / (1 - x)) for |x| < 1.',
        'Identities: cosh² x - sinh² x = 1, sinh is odd and cosh is even.',
      ],
      limits: [
        'x from -700 to 700, beyond which cosh x is too large for double precision. Values are shown to 10 significant digits.',
        'csch and coth have no value at x = 0; inverses outside their domain (artanh(2), arcosh(0.5)) are refused rather than given as complex numbers.',
      ],
      examples: [
        { id: 'at-one', title: 'All six at x = 1', input: { mode: 'functions', fn: 'sinh', x: 1 } },
        { id: 'arsinh', title: 'arsinh(2)', input: { mode: 'inverse', fn: 'sinh', value: 2 } },
        { id: 'artanh', title: 'artanh(0.5)', input: { mode: 'inverse', fn: 'tanh', value: 0.5 } },
      ],
      related: ['trig-calculator', 'log-calculator', 'exponent-calculator', 'scientific-calculator'],
    },
    {
      ...common, id: 'XA009', slug: 'quaternion-calculator', fn: 'xaQuaternion',
      name: 'Quaternion Calculator', line: 'Multiply, invert and rotate vectors',
      title: 'Quaternion Calculator: Multiply, Inverse, Rotation | LIVDAR',
      description: 'Add, subtract, multiply or divide quaternions, find the conjugate, norm, inverse and unit quaternion, or rotate a 3D vector about an axis, with the working.',
      h1: 'Quaternion calculator',
      intro: 'Type a quaternion w + xi + yj + zk as four numbers, w first: 1, 2, 3, 4. Pick the operation. To rotate a vector, give the vector, the axis and the angle, or use q1 as the rotation.',
      terms: {},
      inputs: [
        f('op', 'select', { label: 'Operation', default: 'multiply', options: opts([
          ['multiply', 'Multiply q1 q2 (Hamilton product)'], ['add', 'Add q1 + q2'], ['subtract', 'Subtract q1 - q2'], ['divide', 'Divide q1 q2⁻¹'],
          ['conjugate', 'Conjugate of q1'], ['norm', 'Norm (length) of q1'], ['inverse', 'Inverse of q1'], ['normalize', 'Unit quaternion of q1'],
          ['rotate', 'Rotate a vector about an axis by an angle'], ['rotateQ', 'Rotate a vector with q1'],
        ]) }),
        f('q1', 'text', { label: 'q1 as w, x, y, z', default: '1, 2, 3, 4', maxLength: 80 }),
        f('q2', 'text', { label: 'q2 as w, x, y, z (two quaternions)', default: '5, 6, 7, 8', maxLength: 80, showWhen: { field: 'op', in: ['multiply', 'add', 'subtract', 'divide'] } }),
        f('vector', 'text', { label: 'Vector x, y, z (rotations)', default: '1, 0, 0', maxLength: 80, showWhen: { field: 'op', in: ['rotate', 'rotateQ'] } }),
        f('axis', 'text', { label: 'Rotation axis x, y, z (rotate about an axis)', default: '0, 0, 1', maxLength: 80, showWhen: { field: 'op', in: ['rotate'] } }),
        f('angle', 'number', { label: 'Rotation angle in degrees (rotate about an axis)', default: 90, min: -360, max: 360, suffix: '°', showWhen: { field: 'op', in: ['rotate'] } }),
      ],
      output: {
        headline: { path: 'result', format: 'text', label: 'Result' },
        stats: [
          { path: 'w', format: 'qty', label: 'w (real part)' }, { path: 'x', format: 'qty', label: 'x (i part)' }, { path: 'y', format: 'qty', label: 'y (j part)' }, { path: 'z', format: 'qty', label: 'z (k part)' },
          { path: 'norm', format: 'qty', label: 'Norm of the result' }, { path: 'reverse', format: 'text', label: 'In the other order, q2 q1' },
          { path: 'rotated', format: 'text', label: 'Rotated vector' }, { path: 'angle', format: 'qty', label: 'Rotation angle' }, { path: 'axisOut', format: 'text', label: 'Unit axis' },
          { path: 'matrix', format: 'text', label: 'Rotation matrix (rows)' },
        ],
        table: steps,
      },
      answer: 'Quaternions multiply with i² = j² = k² = ijk = -1, so the order matters: (1 + 2i + 3j + 4k)(5 + 6i + 7j + 8k) = -60 + 12i + 30j + 24k, but the other order gives -60 + 20i + 14j + 32k. To rotate (1, 0, 0) by 90° about the z axis, q = cos 45° + sin 45° k and q p q* = (0, 1, 0).',
      method: [
        'Hamilton product: w = w1w2 - x1x2 - y1y2 - z1z2, x = w1x2 + x1w2 + y1z2 - z1y2, y = w1y2 - x1z2 + y1w2 + z1x2, z = w1z2 + x1y2 - y1x2 + z1w2.',
        'Conjugate q* = w - xi - yj - zk; norm |q| = √(w² + x² + y² + z²); inverse q⁻¹ = q* / |q|²; division q1 / q2 is taken as q1 q2⁻¹.',
        'Rotation by θ about the unit axis n: q = cos(θ/2) + sin(θ/2)(nx i + ny j + nz k), and the vector v becomes q v q*, with v written as 0 + vx i + vy j + vz k.',
      ],
      limits: [
        'Numbers up to one trillion; results are shown to 10 significant digits and tiny rounding remainders are shown as 0.',
        'Rotations follow the right hand rule (counterclockwise looking down the axis). Some graphics libraries store quaternions as x, y, z, w: enter w first here.',
      ],
      examples: [
        { id: 'multiply', title: '(1 + 2i + 3j + 4k)(5 + 6i + 7j + 8k)', input: { op: 'multiply', q1: '1, 2, 3, 4', q2: '5, 6, 7, 8' } },
        { id: 'inverse', title: 'Inverse of 1 + 2i + 3j + 4k', input: { op: 'inverse', q1: '1, 2, 3, 4' } },
        { id: 'rotate', title: 'Rotate (1, 0, 0) by 90° about the z axis', input: { op: 'rotate', vector: '1, 0, 0', axis: '0, 0, 1', angle: 90 } },
      ],
      related: ['matrix-calculator', 'rotation-calculator', 'trig-calculator'],
    },
    {
      ...common, id: 'XA010', slug: 'rotation-calculator', fn: 'xaRotation',
      name: 'Rotation Calculator', line: 'Rotate a point about the origin or a centre',
      title: 'Rotation Calculator: Rotate a Point by Any Angle | LIVDAR',
      description: 'Rotate a point about the origin or any centre by an angle in degrees or radians, clockwise or counterclockwise, with the rotation rule, the matrix and the working.',
      h1: 'Rotation calculator',
      intro: 'Enter the point, the angle and the direction. The centre is the origin unless you change it. Angles can be typed as 90, -30 or, in radians, pi/2.',
      terms: {},
      inputs: [
        f('x', 'number', { label: 'Point: x', default: 3, min: -1e9, max: 1e9 }),
        f('y', 'number', { label: 'Point: y', default: 1, min: -1e9, max: 1e9 }),
        f('angle', 'text', { label: 'Angle', default: '90', maxLength: 60, hint: 'For example 90, 45, -30 or pi/2' }),
        f('unit', 'select', { label: 'Angle unit', default: 'deg', options: ANGLE_UNITS, presets: { deg: { angle: '90' }, rad: { angle: 'pi/2' } } }),
        f('direction', 'select', { label: 'Direction', default: 'ccw', options: opts([['ccw', 'Counterclockwise (positive)'], ['cw', 'Clockwise']]) }),
        f('cx', 'number', { label: 'Centre: x', default: 0, min: -1e9, max: 1e9 }),
        f('cy', 'number', { label: 'Centre: y', default: 0, min: -1e9, max: 1e9 }),
      ],
      output: {
        headline: { path: 'image', format: 'text', label: 'Rotated point' },
        stats: [
          { path: 'nx', format: 'qty', label: 'New x' }, { path: 'ny', format: 'qty', label: 'New y' }, { path: 'rule', format: 'text', label: 'Rotation rule' },
          { path: 'signed', format: 'qty', label: 'Signed angle (counterclockwise positive)' }, { path: 'radius', format: 'qty', label: 'Distance from the centre' },
          { path: 'before', format: 'qty', label: 'Direction from the centre before' }, { path: 'after', format: 'qty', label: 'Direction from the centre after' },
          { path: 'matrix', format: 'text', label: 'Rotation matrix (rows)' },
        ],
        table: steps,
      },
      answer: 'Rotating (x, y) by θ counterclockwise about the origin gives (x cos θ - y sin θ, x sin θ + y cos θ). For (3, 1) and 90°, cos θ = 0 and sin θ = 1, so the image is (-1, 3), the rule (x, y) → (-y, x). About another centre, subtract the centre first and add it back after: (3, 1) turned 90° about (1, 1) lands on (1, 3).',
      method: [
        'x\' = cx + (x - cx) cos θ - (y - cy) sin θ and y\' = cy + (x - cx) sin θ + (y - cy) cos θ, with θ positive counterclockwise.',
        'Clockwise rotation uses -θ. About the origin: 90° gives (-y, x), 180° gives (-x, -y) and 270° gives (y, -x).',
        'The rotation matrix is [cos θ, -sin θ] [sin θ, cos θ]; the distance to the centre does not change.',
      ],
      limits: [
        'Points in the plane; for a 3D rotation about an axis use the quaternion calculator.',
        'Results are rounded to 10 significant digits; sin and cos are exact at multiples of 30° and 45°.',
      ],
      examples: [
        { id: 'quarter-turn', title: '(3, 1) by 90° counterclockwise', input: { x: 3, y: 1, angle: '90', unit: 'deg', direction: 'ccw', cx: 0, cy: 0 } },
        { id: 'about-centre', title: '(5, 2) by 45° clockwise about (1, 1)', input: { x: 5, y: 2, angle: '45', unit: 'deg', direction: 'cw', cx: 1, cy: 1 } },
        { id: 'radians', title: '(2, 0) by π/3 radians', input: { x: 2, y: 0, angle: 'pi/3', unit: 'rad', direction: 'ccw', cx: 0, cy: 0 } },
      ],
      related: ['coterminal-angle-calculator', 'quaternion-calculator', 'distance-between-points-calculator', 'trig-calculator'],
    },
    {
      ...common, id: 'XA011', slug: 'trig-identities-calculator', fn: 'xaTrigIdentities',
      name: 'Trig Identities Calculator', line: 'Check identities with numbers for your angles',
      title: 'Trig Identities Calculator: Verify with Numbers | LIVDAR',
      description: 'Evaluate the Pythagorean, double angle, half angle, sum and difference identities for your angles A and B and see both sides agree, number by number.',
      h1: 'Trigonometric identities calculator',
      intro: 'Enter two angles A and B in degrees or radians (pi/6 is fine). Each identity is worked out twice, once directly and once from sin and cos of A and B, so you can see that both sides match.',
      terms: {},
      inputs: [
        f('A', 'text', { label: 'Angle A', default: '30', maxLength: 60, hint: 'For example 30, 135 or pi/6' }),
        f('B', 'text', { label: 'Angle B (sum and difference)', default: '45', maxLength: 60 }),
        f('unit', 'select', { label: 'Angle unit', default: 'deg', options: ANGLE_UNITS, presets: { deg: { A: '30', B: '45' }, rad: { A: 'pi/6', B: 'pi/4' } } }),
      ],
      output: {
        headline: { path: 'verified', format: 'int', label: 'Identities verified' },
        stats: [
          { path: 'checked', format: 'int', label: 'Identities evaluated' }, { path: 'angles', format: 'text', label: 'Angles' },
          { path: 'sinA', format: 'qty', label: 'sin A' }, { path: 'cosA', format: 'qty', label: 'cos A' }, { path: 'tanA', format: 'qty', label: 'tan A' },
          { path: 'sin2A', format: 'qty', label: 'sin 2A' }, { path: 'cos2A', format: 'qty', label: 'cos 2A' },
          { path: 'sinHalf', format: 'qty', label: 'sin(A/2)' }, { path: 'cosHalf', format: 'qty', label: 'cos(A/2)' },
          { path: 'sinSum', format: 'qty', label: 'sin(A + B)' }, { path: 'cosSum', format: 'qty', label: 'cos(A + B)' },
          { path: 'sinDiff', format: 'qty', label: 'sin(A - B)' }, { path: 'cosDiff', format: 'qty', label: 'cos(A - B)' },
        ],
        table: { path: 'rows', columns: [{ path: 'group', label: 'Group', format: 'text' }, { path: 'identity', label: 'Identity', format: 'text' }, { path: 'left', label: 'Left side', format: 'text' }, { path: 'right', label: 'Right side', format: 'text' }, { path: 'holds', label: 'Result', format: 'text' }] },
      },
      answer: 'With A = 30° and B = 45°: sin²30° + cos²30° = 0.25 + 0.75 = 1; sin 60° = 2 sin 30° cos 30° = 2 x 0.5 x 0.866025 = 0.866025; sin 75° = sin 30° cos 45° + cos 30° sin 45° = 0.353553 + 0.612372 = 0.965926; and sin 15° = √((1 - cos 30°) / 2) = 0.258819.',
      method: [
        'Pythagorean: sin²A + cos²A = 1, 1 + tan²A = sec²A, 1 + cot²A = csc²A. Double angle: sin 2A = 2 sin A cos A, cos 2A = cos²A - sin²A = 2cos²A - 1 = 1 - 2sin²A, tan 2A = 2 tan A / (1 - tan²A).',
        'Half angle: sin(A/2) = ±√((1 - cos A) / 2), cos(A/2) = ±√((1 + cos A) / 2), tan(A/2) = (1 - cos A) / sin A. Sum and difference: sin(A ± B) = sin A cos B ± cos A sin B, cos(A ± B) = cos A cos B ∓ sin A sin B, tan(A ± B) = (tan A ± tan B) / (1 ∓ tan A tan B).',
        'The left side is evaluated directly at its angle (2A, A/2, A + B), the right side from sin A, cos A, sin B and cos B; they must agree to 9 significant digits.',
      ],
      limits: [
        'Numerical checks for the angles you give, not symbolic proofs; an identity is true for every angle where both sides are defined.',
        'Rows with tan, sec, csc or cot are skipped where the function is undefined, for example tan 90°. Values are shown to 10 significant digits.',
      ],
      examples: [
        { id: 'thirty-fortyfive', title: 'A = 30°, B = 45°', input: { A: '30', B: '45', unit: 'deg' } },
        { id: 'obtuse', title: 'A = 135°, B = 60°', input: { A: '135', B: '60', unit: 'deg' } },
        { id: 'radians', title: 'A = π/3, B = π/4 in radians', input: { A: 'pi/3', B: 'pi/4', unit: 'rad' } },
      ],
      related: ['trig-calculator', 'coterminal-angle-calculator', 'right-triangle-calculator', 'law-of-sines-calculator'],
    },
  ];
}

export const ART = {
  'average-rate-of-change-calculator': ['A curve with a straight secant line joining two points on it', 'a smooth clay curve on a board, two round clay beads on the curve joined by a straight clay rod, a small ruler'],
  'coterminal-angle-calculator': ['An angle that wraps around a circle more than once and ends on the same side', 'a clay protractor disc, a clay arrow pointing from the centre, a spiral ribbon winding twice around the disc'],
  'parabola-calculator': ['A parabola with its focus point and directrix line', 'a clay U shaped arch, a small glowing clay bead inside the arch, a flat clay bar beneath it, a dotted clay axis'],
  'point-slope-form-calculator': ['A straight line through a point with a marked slope', 'a clay grid board, a straight clay rod across it, a round clay pin on the rod, a small clay step triangle under the rod'],
  'law-of-sines-calculator': ['Two different triangles sharing one side and one angle', 'two clay triangles in different colours sharing a base and a corner, a swinging clay stick showing two positions'],
  'absolute-value-calculator': ['Distances from zero on a number line', 'a clay number line strip, a central clay peg, two clay markers at equal distances on both sides, two matching clay arcs'],
  'foil-calculator': ['Two binomials multiplied term by term into four parts', 'two clay bars of two blocks each, four curved clay arrows linking the blocks, a clay tray with four tiles'],
  'hyperbolic-functions-calculator': ['A hanging chain curve and a hyperbola', 'a clay chain hanging between two clay posts in a smooth curve, two clay hyperbola arcs on a board'],
  'quaternion-calculator': ['A 3D object rotated about an axis', 'a clay cube on a clay rod axis, three coloured clay axis arrows, a curved clay arrow around the rod showing the turn'],
  'rotation-calculator': ['A point turned about a centre on a grid', 'a clay grid board, a clay pin at the centre, a clay arm from the pin to a bead, a faded second bead after a quarter turn, a curved clay arrow'],
  'trig-identities-calculator': ['A unit circle with a right triangle and matching values', 'a clay unit circle ring, a clay right triangle inside it, a clay balance scale with two equal pans'],
};
