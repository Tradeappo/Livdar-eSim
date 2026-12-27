// Family k1home: tool definitions (owned by its builder).
//
// Everyday, farm and household arithmetic: corn yield from ear counts, the
// distributive property, lawn mowing time, roof snow load, the phase shift
// of a sine wave or a signal, and the cost of a shower. Ids use the QP
// prefix, batch 35. Every formula and constant is cited in the tool's
// sources (read on 19 December 2026); prices, rates and site figures are the
// reader's inputs. HOLD until the owner approves them. No research figures
// here (this repository is public).

import { schemaField as f } from '../../core.js';

// ---- Sources (read on 19 December 2026) -----------------------------------------------------
const PURDUE = { name: 'Purdue University Agronomy (R. L. Nielsen): Estimating Corn Grain Yield Prior to Harvest, the yield component method (read on 19 December 2026)', url: 'https://www.agry.purdue.edu/ext/corn/news/timeless/YldEstMethod.html' };
const NIST811 = { name: 'NIST Special Publication 811, Guide for the Use of the International System of Units, appendix B conversion factors (read on 19 December 2026)', url: 'https://www.nist.gov/pml/special-publication-811' };
const OS_DIST = { name: 'OpenStax, Prealgebra 2e, 7.3 Distributive Property (read on 19 December 2026)', url: 'https://openstax.org/books/prealgebra-2e/pages/7-3-distributive-property' };
const OS_GCF = { name: 'OpenStax, Elementary Algebra 2e, 7.1 Greatest Common Factor and Factor by Grouping (read on 19 December 2026)', url: 'https://openstax.org/books/elementary-algebra-2e/pages/7-1-greatest-common-factor-and-factor-by-grouping' };
const ISU = { name: 'Iowa State University Extension, Ag Decision Maker: Estimating Field Capacity of Farm Machines (capacity = speed x width x field efficiency / 8.25; read on 19 December 2026)', url: 'https://store.extension.iastate.edu/Product/Estimating-Field-Capacity-of-Farm-Machines-pdf' };
const ASCE7 = { name: 'American Society of Civil Engineers: ASCE/SEI 7, Minimum Design Loads and Associated Criteria for Buildings and Other Structures (read on 19 December 2026)', url: 'https://www.asce.org/publications-and-news/asce-7' };
const FEMA957 = { name: 'FEMA P-957, Snow Load Safety Guide (roof snow, drifts and when to call a structural engineer; it refers to ASCE 7-10 for design loads and does not state the formula; read on 20 December 2026)', url: 'https://www.govinfo.gov/content/pkg/GOVPUB-HS5_100-PURL-gpo59955/pdf/GOVPUB-HS5_100-PURL-gpo59955.pdf' };
const EC1 = { name: 'European Commission JRC: Eurocode 1, Actions on structures, EN 1991-1-3 Snow loads (read on 19 December 2026)', url: 'https://eurocodes.jrc.ec.europa.eu/EN-Eurocodes/eurocode-1-actions-structures' };
const OS_SINE = { name: 'OpenStax, Algebra and Trigonometry 2e, 8.1 Graphs of the Sine and Cosine Functions (phase shift C / B; read on 19 December 2026)', url: 'https://openstax.org/books/algebra-and-trigonometry-2e/pages/8-1-graphs-of-the-sine-and-cosine-functions' };
const OS_HEAT = { name: 'OpenStax, College Physics 2e, 14.2 Temperature Change and Heat Capacity (Q = m c ΔT, c of water 4,186 J/(kg K); read on 19 December 2026)', url: 'https://openstax.org/books/college-physics-2e/pages/14-2-temperature-change-and-heat-capacity' };

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const when = (field, ...values) => ({ showWhen: { field, in: values } });
const BASE = { status: 'HOLD', researchDecision: 'DISCOVERY_2026_12_19_J_MEASURED', riskClass: 'low', batch: 35, engineId: 'EVERYDAY', sourceIds: [], category: 'everyday', family: 'k1home', cta: 'move', cta2: 'areas' };
const MONEYTOOL = { ...BASE, simulation: true };
const money = (path, label) => ({ path, format: 'money', label });
const n1 = (path, label) => ({ path, format: 'num1', label });
const n3 = (path, label) => ({ path, format: 'num3', label });
const int = (path, label) => ({ path, format: 'int', label });
const qty = (path, label) => ({ path, format: 'qty', label });
const txt = (path, label) => ({ path, format: 'text', label });
const hm = (path, label) => ({ path, format: 'minutesHM', label });

export function TOOLS(currency) {
  return [
    // ---- 1. Corn yield -----------------------------------------------------------------------
    {
      ...BASE, id: 'QP001', slug: 'corn-yield-calculator', fn: 'khCornYield', sources: [PURDUE, NIST811],
      name: 'Corn Yield Calculator', line: 'Estimate corn grain yield before harvest from ear and kernel counts',
      title: 'Corn Yield Calculator: Bushels per Acre from Ear Counts | LIVDAR',
      description: 'Estimate corn grain yield in bushels per acre and tonnes per hectare before harvest from the ears in 1/1000 acre of row, kernel rows per ear and kernels per row.',
      h1: 'Corn yield estimate calculator',
      intro: 'Count the harvestable ears in a length of row equal to 1/1000 acre (the calculator gives the length for your row spacing). On every fifth ear count the kernel rows and the kernels in one row, and enter the averages.',
      inputs: [
        f('rowSpacing', 'number', { label: 'Row spacing (inches)', default: 30, min: 10, max: 60, step: 0.5 }),
        f('ears', 'integer', { label: 'Harvestable ears in 1/1000 acre of row', default: 32, min: 1, max: 200 }),
        f('kernelRows', 'number', { label: 'Kernel rows per ear (average)', default: 16, min: 8, max: 30, step: 0.1 }),
        f('kernelsPerRow', 'number', { label: 'Kernels per row (average)', default: 34, min: 1, max: 80, step: 0.1 }),
        f('factor', 'number', { label: 'Kernels per bushel, in thousands', default: 90, min: 50, max: 130, step: 1, hint: '90 is the classic value; use 80 to 85 for large kernels and 95 to 100 after a stressful grain fill' }),
        f('acres', 'number', { label: 'Field size in acres (0 to leave out)', default: 80, min: 0, max: 1e7 }),
      ],
      output: {
        headline: qty('yieldBuAc', 'Estimated yield'),
        stats: [qty('yieldTHa', 'In tonnes per hectare'), int('totalBu', 'Bushels for the field'), int('earsPerAcre', 'Ears per acre'), n1('kernelsPerEar', 'Kernels per ear'), qty('rowLength', 'Row length for 1/1000 acre'), qty('rowLengthM', 'Row length in metres')],
      },
      answer: 'Multiply the ears in 1/1000 acre by the kernel rows and the kernels per row, then divide by the kernels per bushel in thousands. With 30 inch rows, 1/1000 acre is 17.42 ft of row; 32 ears with 16 rows of 34 kernels give 32 x 16 x 34 / 90 = 193.4 bushels an acre, about 12.14 t/ha, and 15,474 bushels on 80 acres.',
      method: [
        'Yield (bu/ac) = ears in 1/1000 acre x kernel rows per ear x kernels per row / kernels per bushel in thousands (yield component method, Purdue).',
        'Row length for 1/1000 acre = 43,560 ft² / 1,000 / row spacing in feet; 1 bushel of shelled corn = 56 lb = 25.401 kg and 1 acre = 0.404686 ha, so bu/ac x 0.06277 = t/ha.',
      ],
      limits: [
        'Kernel weight is unknown before harvest; the factor of 90 can overstate yield after drought or early frost by 10 to 20% or more.',
        'Count several spots across the field: one sample can miss gaps, lodging and uneven stands.',
      ],
      examples: [
        { id: 'thirty', title: '30 inch rows: 32 ears, 16 x 34 kernels', input: { rowSpacing: 30, ears: 32, kernelRows: 16, kernelsPerRow: 34, factor: 90, acres: 80 } },
        { id: 'twenty', title: '20 inch rows, large kernels: factor 80', input: { rowSpacing: 20, ears: 28, kernelRows: 18, kernelsPerRow: 30, factor: 80, acres: 0 } },
        { id: 'drought', title: 'Drought stressed: 25 ears, 14 x 22 kernels', input: { rowSpacing: 30, ears: 25, kernelRows: 14, kernelsPerRow: 22, factor: 90, acres: 40 } },
      ],
      related: ['acres-to-hectares', 'price-per-acre-calculator', 'square-feet-to-acres', 'lawn-mowing-calculator'],
    },
    // ---- 2. Distributive property ------------------------------------------------------------
    {
      ...BASE, id: 'QP002', slug: 'distributive-property-calculator', fn: 'khDistributive', sources: [OS_DIST, OS_GCF], cta: 'work', cta2: 'areas',
      name: 'Distributive Property Calculator', line: 'Expand a(b + c) term by term, or factor out the greatest common factor',
      title: 'Distributive Property Calculator: Expand and Factor | LIVDAR',
      description: 'Use the distributive property to expand a term times an expression in brackets, step by step, or run it backwards to factor out the greatest common factor.',
      h1: 'Distributive property calculator',
      intro: 'To expand, enter the term outside the brackets and the expression inside, such as 4 and 3x + 5. To factor, enter a sum of terms such as 12x^2 + 18x. Write powers with ^ or ², and use one letter per variable.',
      inputs: [
        f('mode', 'select', { label: 'Do', default: 'expand', options: opts([['expand', 'Expand a(b + c)'], ['factor', 'Factor out the greatest common factor']]) }),
        f('outside', 'text', { label: 'Term outside the brackets', default: '4', maxLength: 40, ...when('mode', 'expand'), hint: 'A number or one term, such as -2a or 3xy' }),
        f('inside', 'text', { label: 'Expression inside the brackets', default: '3x + 5', maxLength: 200, ...when('mode', 'expand') }),
        f('expression', 'text', { label: 'Expression to factor', default: '12x^2 + 18x', maxLength: 200, ...when('mode', 'factor') }),
      ],
      output: {
        headline: txt('result', 'Result'),
        stats: [txt('original', 'Expression'), txt('steps', 'Steps'), int('terms', 'Terms'), n3('value', 'Value (numbers only)')],
      },
      answer: 'Multiply the term outside the brackets by every term inside: a(b + c) = ab + ac. So 4(3x + 5) = 4 x 3x + 4 x 5 = 12x + 20, and -2a(a² - 3a + 7) = -2a³ + 6a² - 14a, since the minus sign multiplies every term too. Read backwards it factors: 12x² + 18x = 6x(2x + 3).',
      method: [
        'Expanding: a(b + c + ...) = ab + ac + ...; coefficients multiply and the exponents of the same variable add (x times x² is x³).',
        'Factoring: the greatest common factor is the greatest common divisor of the coefficients times the lowest power of each variable that appears in every term; divide each term by it.',
      ],
      limits: [
        'One term outside the brackets and no nested brackets; to multiply two brackets use the FOIL method.',
        'Factoring needs whole number coefficients; like terms are not combined.',
      ],
      examples: [
        { id: 'expand', title: '4(3x + 5)', input: { mode: 'expand', outside: '4', inside: '3x + 5' } },
        { id: 'negative', title: '-2a(a² - 3a + 7)', input: { mode: 'expand', outside: '-2a', inside: 'a^2 - 3a + 7' } },
        { id: 'factor', title: 'Factor 12x² + 18x', input: { mode: 'factor', expression: '12x^2 + 18x' } },
      ],
      related: ['foil-calculator', 'gcf-lcm-calculator', 'factor-calculator', 'expanded-form-calculator'],
    },
    // ---- 3. Lawn mowing time -----------------------------------------------------------------
    {
      ...MONEYTOOL, id: 'QP003', slug: 'lawn-mowing-calculator', fn: 'khLawnMowing', sources: [ISU],
      name: 'Lawn Mowing Calculator', line: 'Mowing time for a lawn from deck width and speed, and a price at your hourly rate',
      title: 'Lawn Mowing Calculator: Mowing Time and Price | LIVDAR',
      description: 'Work out how long a lawn takes to mow from its area, the mower deck width, the walking or driving speed and the efficiency, and what the job costs at an hourly rate.',
      h1: 'Lawn mowing time and price calculator',
      intro: 'Enter the lawn area, the cutting width of the mower and the usual speed. The efficiency covers overlap between passes, turns and trimming; 70 to 80% suits an open lawn, 50 to 60% one with many beds and trees.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'ft', options: opts([['ft', 'Square feet, inches, mph'], ['m', 'Square metres, cm, km/h']]), presets: { ft: { area: 10000, width: 42, speed: 3.5 }, m: { area: 930, width: 107, speed: 5.6 } } }),
        f('area', 'number', { label: 'Lawn area (ft² or m²)', default: 10000, exclusiveMin: 0, max: 1e8 }),
        f('width', 'number', { label: 'Cutting width (inches or cm)', default: 42, min: 10, max: 600 }),
        f('speed', 'number', { label: 'Mowing speed (mph or km/h)', default: 3.5, exclusiveMin: 0, max: 25, step: 0.1, hint: 'Walking about 2.5 to 3 mph; riding and zero turn mowers 4 to 8 mph' }),
        f('efficiency', 'number', { label: 'Field efficiency', suffix: '%', default: 75, min: 10, max: 100 }),
        f('setup', 'number', { label: 'Setup, trimming and clean up (minutes)', default: 10, min: 0, max: 600 }),
        f('rate', 'number', { label: 'Hourly rate (0 to leave out)', default: 50, min: 0, max: 1e6, step: 0.01 }),
        currency(),
      ],
      output: {
        headline: hm('totalMinutes', 'Total time'),
        stats: [hm('mowMinutes', 'Mowing only'), qty('capacity', 'Effective capacity'), qty('areaPerHour', 'Area mown an hour'), money('price', 'Price at your hourly rate'), money('pricePerArea', 'Price per 1,000 ft² (or per 100 m²)')],
      },
      answer: 'Divide the area by speed x cutting width x efficiency. A 42 inch deck at 3.5 mph and 75% efficiency cuts 3.5 x 5,280 x 3.5 x 0.75 = 48,510 ft² an hour, 1.11 acres. A 10,000 ft² lawn takes 12.4 minutes of mowing, 22.4 minutes with 10 minutes of setup, which is 18.64 at 50 an hour.',
      method: [
        'Area an hour = speed x cutting width x field efficiency; in acres an hour, mph x width in feet x efficiency / 8.25 (Iowa State Extension).',
        'Time = area / area an hour + setup time; price = time in hours x hourly rate.',
      ],
      limits: [
        'Slopes, wet or long grass and bagging clippings slow the work; lower the speed or the efficiency.',
        'Edging and trimming around many beds can take longer than the mowing itself; put it in the setup time.',
      ],
      examples: [
        { id: 'walk', title: '10,000 ft² with a 42 inch rider at 3.5 mph', input: { unit: 'ft', area: 10000, width: 42, speed: 3.5, efficiency: 75, setup: 10, rate: 50 } },
        { id: 'metric', title: '930 m² with a 107 cm deck at 5.6 km/h', input: { unit: 'm', area: 930, width: 107, speed: 5.6, efficiency: 75, setup: 10, rate: 50 } },
        { id: 'acre', title: 'One acre with a 60 inch zero turn at 6 mph', input: { unit: 'ft', area: 43560, width: 60, speed: 6, efficiency: 80, setup: 15, rate: 60 } },
      ],
      related: ['grass-seed-calculator', 'square-feet-to-acres', 'corn-yield-calculator'],
    },
    // ---- 4. Roof snow load -------------------------------------------------------------------
    {
      ...BASE, riskClass: 'regulated', id: 'QP004', slug: 'roof-snow-load-calculator', fn: 'khSnowLoad', sources: [ASCE7, FEMA957, EC1],
      name: 'Roof Snow Load Calculator', line: 'Balanced roof snow load from the ground snow load, by ASCE 7-16 or Eurocode EN 1991-1-3',
      title: 'Roof Snow Load Calculator: ASCE 7 and Eurocode | LIVDAR',
      description: 'Estimate the balanced snow load on a roof from the ground snow load, exposure, thermal and importance factors and the roof slope, by ASCE 7-16 or EN 1991-1-3.',
      h1: 'Roof snow load calculator',
      intro: 'Look up the ground snow load for your site from the building department or the national snow map; it is an input here, not a figure the calculator knows. Pick the standard, describe the roof and enter its slope and plan area.',
      inputs: [
        f('standard', 'select', { label: 'Standard', default: 'asce', options: opts([['asce', 'ASCE 7-16 (United States, psf)'], ['en', 'Eurocode EN 1991-1-3 (kN/m²)']]) }),
        f('pg', 'number', { label: 'Ground snow load pg (psf)', default: 30, min: 0, max: 1000, ...when('standard', 'asce') }),
        f('ceAsce', 'select', { label: 'Exposure factor Ce', default: '1.0', options: opts([['0.7', '0.7: above the tree line, windswept'], ['0.8', '0.8: open terrain, fully exposed'], ['0.9', '0.9: fully exposed, or open terrain partly exposed'], ['1.0', '1.0: partly exposed (most suburban roofs)'], ['1.1', '1.1: open terrain, sheltered'], ['1.2', '1.2: sheltered by trees or taller buildings']]), ...when('standard', 'asce') }),
        f('ctAsce', 'select', { label: 'Thermal factor Ct', default: '1.0', options: opts([['0.85', '0.85: heated greenhouse'], ['1.0', '1.0: heated building'], ['1.1', '1.1: kept just above freezing, or a cold ventilated roof'], ['1.2', '1.2: unheated building']]), ...when('standard', 'asce') }),
        f('riskCat', 'select', { label: 'Risk category (importance factor Is)', default: 'II', options: opts([['I', 'I: low risk such as farm buildings (0.8)'], ['II', 'II: most buildings (1.0)'], ['III', 'III: large assemblies, schools (1.1)'], ['IV', 'IV: essential facilities (1.2)']]), ...when('standard', 'asce') }),
        f('surface', 'select', { label: 'Roof surface', default: 'other', options: opts([['other', 'Shingles and other surfaces'], ['slippery', 'Unobstructed slippery (metal, slate, glass)']]), ...when('standard', 'asce') }),
        f('sk', 'number', { label: 'Characteristic ground snow load sk (kN/m²)', default: 1.5, min: 0, max: 50, step: 0.05, ...when('standard', 'en') }),
        f('ceEn', 'select', { label: 'Exposure coefficient Ce', default: '1.0', options: opts([['0.8', '0.8: windswept'], ['1.0', '1.0: normal'], ['1.2', '1.2: sheltered']]), ...when('standard', 'en') }),
        f('slope', 'number', { label: 'Roof slope (degrees)', default: 20, min: 0, max: 90, step: 0.5, hint: 'A 4 in 12 pitch is 18.4 degrees, 6 in 12 is 26.6, 12 in 12 is 45' }),
        f('area', 'number', { label: 'Roof plan area (ft² for ASCE, m² for Eurocode; 0 to leave out)', default: 1000, min: 0, max: 1e7 }),
      ],
      output: {
        headline: qty('load', 'Roof snow load'),
        stats: [qty('loadOther', 'In the other unit'), qty('flat', 'Flat roof snow load'), n3('factor', 'Slope factor (Cs or μ1)'), qty('minimum', 'Minimum for low slope roofs'), qty('total', 'Total load on the plan area'), qty('totalMass', 'As a mass of snow'), txt('governs', 'Note')],
      },
      answer: 'Under ASCE 7-16 multiply the ground snow load by 0.7 and the exposure, thermal and importance factors, then by the slope factor. A heated house in partly exposed terrain with pg = 30 psf has a flat roof load of 0.7 x 1.0 x 1.0 x 1.0 x 30 = 21 psf; on a 20° shingle roof Cs is 1, so 21 psf, 21,000 lb on 1,000 ft².',
      method: [
        'ASCE 7-16: pf = 0.7 Ce Ct Is pg, ps = Cs pf, with Cs = 1 up to 30° (warm roof, other surfaces) and falling in a straight line to 0 at 70°; roofs under 15° have a minimum of Is pg (pg up to 20 psf) or 20 Is.',
        'EN 1991-1-3: s = μ1 Ce Ct sk with Ct = 1.0; μ1 = 0.8 up to 30°, 0.8 (60 - α) / 30 up to 60° and 0 above. 1 psf = 0.04788 kN/m².',
      ],
      limits: [
        'Balanced load only: drifts against walls and parapets, sliding snow, rain on snow and unbalanced loads can be much higher. Design and permits need a licensed engineer and the local code.',
        'ASCE 7-22 replaced the importance factor and the snow maps; national annexes change Eurocode values. Use the edition your jurisdiction has adopted.',
      ],
      examples: [
        { id: 'house', title: 'ASCE: pg 30 psf, 20° shingle roof, 1,000 ft²', input: { standard: 'asce', pg: 30, ceAsce: '1.0', ctAsce: '1.0', riskCat: 'II', surface: 'other', slope: 20, area: 1000 } },
        { id: 'school', title: 'ASCE: pg 50 psf, low slope school roof', input: { standard: 'asce', pg: 50, ceAsce: '0.9', ctAsce: '1.1', riskCat: 'III', surface: 'other', slope: 3, area: 5000 } },
        { id: 'eurocode', title: 'Eurocode: sk 1.5 kN/m², 35° roof, 100 m²', input: { standard: 'en', sk: 1.5, ceEn: '1.0', slope: 35, area: 100 } },
      ],
      related: ['roof-pitch-calculator', 'roofing-calculator', 'roof-truss-calculator'],
    },
    // ---- 5. Phase shift ----------------------------------------------------------------------
    {
      ...BASE, id: 'QP005', slug: 'phase-shift-calculator', fn: 'khPhaseShift', sources: [OS_SINE], cta: 'work', cta2: 'areas',
      name: 'Phase Shift Calculator', line: 'Phase shift, period and amplitude of y = A sin(Bx - C) + D, or of a delayed signal',
      title: 'Phase Shift Calculator: Sine, Cosine and Signals | LIVDAR',
      description: 'Find the phase shift, period, amplitude and midline of y = A sin(Bx - C) + D or a cosine, or the phase shift in degrees of a signal from its frequency and time delay.',
      h1: 'Phase shift calculator',
      intro: 'For a function, write it as y = A sin(Bx - C) + D (or cos) and enter A, B, C and D. If your equation reads sin(Bx + C), enter C with a minus sign. For a signal, enter its frequency and the time delay.',
      inputs: [
        f('mode', 'select', { label: 'Find the phase shift of', default: 'function', options: opts([['function', 'A function y = A sin(Bx - C) + D'], ['signal', 'A signal delayed in time']]) }),
        f('fn', 'select', { label: 'Function', default: 'sin', options: opts([['sin', 'sine'], ['cos', 'cosine']]), ...when('mode', 'function') }),
        f('angleUnit', 'select', { label: 'Angles in', default: 'deg', options: opts([['deg', 'degrees'], ['rad', 'radians']]), ...when('mode', 'function') }),
        f('amplitude', 'number', { label: 'A (amplitude factor)', default: 3, min: -1e6, max: 1e6, ...when('mode', 'function') }),
        f('b', 'number', { label: 'B (frequency factor, not 0)', default: 2, min: -1e6, max: 1e6, ...when('mode', 'function') }),
        f('c', 'number', { label: 'C', default: 90, min: -1e9, max: 1e9, ...when('mode', 'function') }),
        f('d', 'number', { label: 'D (vertical shift)', default: 1, min: -1e9, max: 1e9, ...when('mode', 'function') }),
        f('frequency', 'number', { label: 'Frequency (Hz)', default: 60, exclusiveMin: 0, max: 1e12, ...when('mode', 'signal') }),
        f('delay', 'number', { label: 'Time delay (ms)', default: 4, min: 0, max: 1e9, ...when('mode', 'signal') }),
      ],
      output: {
        headline: qty('shift', 'Phase shift'),
        stats: [txt('direction', 'Direction'), qty('shiftOther', 'In the other angle unit'), qty('period', 'Period'), n3('amplitude', 'Amplitude'), n3('midline', 'Midline y = D'), n3('maximum', 'Maximum'), n3('minimum', 'Minimum'), n3('cycles', 'Shift in cycles'), qty('wrapped', 'Shift within one cycle')],
        chart: { label: 'The curve with and without the phase shift', path: 'curve', kind: 'line', x: { path: 'x', label: 'x', format: 'num2' }, y: { zero: false }, series: [{ path: 'shifted', label: 'With the phase shift', format: 'num2' }, { path: 'plain', label: 'Without it (C = 0)', format: 'num2' }, { path: 'mid', label: 'Midline (y = D)', format: 'num2' }], marks: [{ path: 'shiftDrawn', label: 'Phase shift', format: 'qty' }] },
      },
      answer: 'The phase shift of y = A sin(Bx - C) + D is C / B: positive moves the graph right, negative left. For y = 3 sin(2x - 90°) + 1 it is 90° / 2 = 45° to the right, the period is 360° / 2 = 180°, the amplitude 3 and the graph runs between -2 and 4. A 60 Hz signal delayed 4 ms is shifted 360 x 60 x 0.004 = 86.4°.',
      method: [
        'For y = A sin(Bx - C) + D or y = A cos(Bx - C) + D: phase shift = C / B, period = 360° / |B| (2π / |B| in radians), amplitude = |A|, midline y = D.',
        'For a signal: phase shift in degrees = 360 x frequency x time delay; in radians, 2π x frequency x time delay.',
        'For a function, the chart draws the curve with the shift and without it (C = 0) from the smaller of 0 and the shift to one period after the larger, the midline y = D as a dotted line across, and the shift as a dashed line at x = C / B, where the shifted curve starts the cycle that the curve without it starts at x = 0. A shift of more than three periods is drawn by its part within one cycle, which gives the same graph.',
      ],
      limits: [
        'Some books write sin(Bx + C), where the shift is -C / B; enter C with the opposite sign.',
        'Shifts that differ by a whole period give the same graph, so a delay can only be read from a phase within one cycle.',
      ],
      examples: [
        { id: 'degrees', title: 'y = 3 sin(2x - 90°) + 1', input: { mode: 'function', fn: 'sin', angleUnit: 'deg', amplitude: 3, b: 2, c: 90, d: 1 } },
        { id: 'radians', title: 'y = -2 cos(0.5x + 1) in radians', input: { mode: 'function', fn: 'cos', angleUnit: 'rad', amplitude: -2, b: 0.5, c: -1, d: 0 } },
        { id: 'signal', title: '60 Hz signal delayed by 4 ms', input: { mode: 'signal', frequency: 60, delay: 4 } },
      ],
      related: ['trig-calculator', 'wavelength-frequency-calculator', 'frequency-converter', 'trig-identities-calculator'],
    },
    // ---- 6. Shower cost ----------------------------------------------------------------------
    {
      ...MONEYTOOL, id: 'QP006', slug: 'shower-cost-calculator', fn: 'khShowerCost', sources: [OS_HEAT, NIST811],
      name: 'Shower Cost Calculator', line: 'Cost of a shower: the energy to heat the water plus the water itself',
      title: 'Shower Cost Calculator: Energy and Water per Shower | LIVDAR',
      description: 'Work out what a shower costs from the flow rate, minutes, water temperatures, heater efficiency and your energy and water prices, per shower, per day and per year.',
      h1: 'Shower cost calculator',
      intro: 'Enter the flow of the shower head (time how long it takes to fill a bucket), the minutes per shower, the cold inlet and shower temperatures and your prices. For gas heating enter the gas price per kWh; a heat pump can be above 100% efficient.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'metric', options: opts([['metric', 'Litres, °C, price per m³'], ['us', 'Gallons, °F, price per 1,000 gal']]), presets: { metric: { flow: 9, inlet: 10, target: 38, waterPrice: 4 }, us: { flow: 2.4, inlet: 50, target: 100, waterPrice: 12 } } }),
        f('flow', 'number', { label: 'Flow rate (L/min or gal/min)', default: 9, exclusiveMin: 0, max: 50, step: 0.1 }),
        f('minutes', 'number', { label: 'Minutes per shower', default: 8, exclusiveMin: 0, max: 120 }),
        f('showers', 'number', { label: 'Showers a day', default: 2, min: 0, max: 50 }),
        f('inlet', 'number', { label: 'Cold water temperature (°C or °F)', default: 10, min: 0, max: 130, crossCheck: true }),
        f('target', 'number', { label: 'Shower temperature (°C or °F)', default: 38, min: 0, max: 130, crossCheck: true }),
        f('efficiency', 'number', { label: 'Water heater efficiency', suffix: '%', default: 90, min: 30, max: 500, hint: 'Electric about 95 to 100%, gas 60 to 95%, heat pump 200 to 400%' }),
        f('energyPrice', 'number', { label: 'Energy price per kWh', default: 0.3, min: 0, max: 1000, step: 0.001 }),
        f('waterPrice', 'number', { label: 'Water and sewer price (per m³ or per 1,000 gal)', default: 4, min: 0, max: 1e6, step: 0.01 }),
        currency(),
      ],
      output: {
        headline: money('perShower', 'Cost per shower'),
        stats: [qty('volume', 'Water per shower'), qty('kwh', 'Energy per shower'), money('energyCost', 'Energy cost'), money('waterCost', 'Water cost'), money('perDay', 'Cost a day'), money('perYear', 'Cost a year'), qty('kwhYear', 'Energy a year'), qty('volumeYear', 'Water a year')],
      },
      answer: 'Multiply the litres by 4.186 kJ per litre per degree and the temperature rise, divide by 3,600 for kWh and by the heater efficiency. An 8 minute shower at 9 L/min uses 72 L; heating it from 10 to 38 °C takes 2.34 kWh, 2.60 kWh at 90% efficiency. At 0.30 a kWh and 4 a m³ it costs 1.07, and two a day 780.65 a year.',
      method: [
        'Energy (kWh) = litres x 4.186 kJ/(kg K) x (shower temperature - inlet temperature) / 3,600 / efficiency, with 1 kg of water per litre (Q = m c ΔT).',
        'Water cost = volume x water price; 1 US gallon = 3.785411784 L and a temperature rise of 1 °F = 5/9 K (NIST SP 811).',
      ],
      limits: [
        'Heat lost in the pipes and the standing loss of a storage tank add to the energy; the result is the minimum.',
        'Water prices often include a fixed charge and separate sewer rates; enter the price per unit you actually pay.',
      ],
      examples: [
        { id: 'metric', title: '8 minutes at 9 L/min, 10 to 38 °C', input: { unit: 'metric', flow: 9, minutes: 8, showers: 2, inlet: 10, target: 38, efficiency: 90, energyPrice: 0.3, waterPrice: 4 } },
        { id: 'us', title: '10 minutes at 2.4 gpm, 50 to 100 °F', input: { unit: 'us', flow: 2.4, minutes: 10, showers: 1, inlet: 50, target: 100, efficiency: 90, energyPrice: 0.17, waterPrice: 12 } },
        { id: 'heatpump', title: 'Heat pump at 300%, low flow head 6 L/min', input: { unit: 'metric', flow: 6, minutes: 8, showers: 2, inlet: 10, target: 38, efficiency: 300, energyPrice: 0.3, waterPrice: 4 } },
      ],
      related: ['water-heating-calculator', 'electricity-cost-calculator', 'water-density-calculator'],
    },
  ];
}

export const ART = {
  'corn-yield-calculator': ['estimating a corn harvest', 'a clay ear of corn with neat rows of clay kernels beside a small clay measuring tape'],
  'distributive-property-calculator': ['multiplying into brackets', 'a clay number outside clay brackets with small clay arrows to each term inside'],
  'lawn-mowing-calculator': ['mowing a lawn', 'a clay lawn mower on a striped clay lawn with a small clay stopwatch'],
  'roof-snow-load-calculator': ['snow weighing on a roof', 'a clay house with a thick clay layer of snow on its pitched roof'],
  'phase-shift-calculator': ['two waves out of step', 'two clay wave ribbons of the same shape, one slid along beside the other'],
  'shower-cost-calculator': ['the cost of a hot shower', 'a clay shower head with clay water drops falling onto a few clay coins'],
};
