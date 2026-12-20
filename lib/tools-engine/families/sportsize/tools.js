// Family sportsize: tool definitions (owned by its builder).
//
// Sport sizing and fitness estimates: VO2 max from four published field
// tests, ski length from height and level, and bike frame or kids wheel size.
// Ids use the SZ prefix. The ski offsets and the bike frame factors are
// editable rules of thumb; every page says they differ between brands. No
// medical advice and no fitness ranking. No research figure is repeated here
// (this repository is public). HOLD until the owner approves them.

import { schemaField as f } from '../../core.js';
import { SZ_VO2_LIMITS as V, SZ_SKI_LIMITS as S } from './engines.js';

const NIST = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };
const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const when = (field, ...values) => ({ showWhen: { field, in: values } });
const base = (t) => ({
  category: 'everyday', family: 'sportsize', engineId: 'EVERYDAY', status: 'HOLD',
  researchDecision: 'RECONCILIATION_2026_12_19_VALIDATED', riskClass: 'low', batch: 30,
  sourceIds: ['nistUnits'], sources: [NIST], ...t,
});
const steps = { path: 'rows', columns: [{ path: 'step', label: 'Step', format: 'text' }, { path: 'working', label: 'Working', format: 'text' }, { path: 'value', label: 'Result', format: 'qty' }] };

const ALPINE = ['allMountain', 'carving', 'freeride', 'park', 'touring'];
const ADULT_TYPES = ['road', 'mountain', 'hybrid'];

export function TOOLS() {
  return [
    base({
      id: 'SZ001', slug: 'vo2-max-calculator', fn: 'szVo2Max',
      name: 'VO2 Max Calculator', line: 'Estimated VO2 max from a run, a walk or your heart rate',
      title: 'VO2 Max Calculator: Cooper, Rockport and Heart Rate | LIVDAR',
      description: 'Estimate your VO2 max in ml/kg/min from the Cooper 12 minute run, a 1.5 mile run, the Rockport 1 mile walk or your resting and maximum heart rate, with the working shown.',
      h1: 'VO2 max calculator',
      intro: 'VO2 max is the most oxygen your body can use during hard exercise, in millilitres per kilogram of body weight per minute. Pick a method: the heart rate ratio needs no test, the others use the result of a timed run or walk. Every method gives an estimate, not a lab measurement.',
      terms: {
        hr: 'Heart rate ratio (Uth Sorensen)', cooper: 'Cooper 12 minute run', run15: '1.5 mile run', rockport: 'Rockport 1 mile walk',
        tanaka: 'Estimated from age (Tanaka)', entered: 'Entered by you',
      },
      inputs: [
        f('method', 'select', { label: 'Method', default: 'hr', options: opts([['hr', 'Heart rate ratio: resting and maximum heart rate'], ['cooper', 'Cooper test: distance run in 12 minutes'], ['run15', '1.5 mile run: time taken'], ['rockport', 'Rockport test: time and heart rate after a brisk 1 mile walk']]) }),
        f('unit', 'select', {
          label: 'Units', default: 'metric', options: opts([['metric', 'Metric: metres and kilograms'], ['imperial', 'Imperial: miles and pounds']]),
          presets: { metric: { distance: 2400, weight: 70 }, imperial: { distance: 1.5, weight: 154 } },
          ...when('method', 'cooper', 'rockport'),
        }),
        f('hrRest', 'integer', { label: 'Resting heart rate', suffix: 'bpm', default: 60, min: V.hrRest[0], max: V.hrRest[1], hint: 'Count for a full minute, sitting quietly, ideally just after waking.', ...when('method', 'hr') }),
        f('hrMax', 'integer', { label: 'Maximum heart rate (optional)', suffix: 'bpm', default: 0, min: 0, max: V.hrMax[1], crossCheck: true, hint: 'Leave at 0 to estimate it from your age with 208 - 0.7 x age (Tanaka).', ...when('method', 'hr') }),
        f('age', 'integer', { label: 'Age', suffix: 'years', default: 35, min: V.age[0], max: V.age[1], ...when('method', 'hr', 'rockport') }),
        f('distance', 'number', { label: 'Distance covered in 12 minutes (m or mi)', default: 2400, min: V.distMi[0], max: V.distM[1], step: 0.01, crossCheck: true, hint: 'Metres with metric units (1,000 to 5,000), miles with imperial units (0.6 to 3.1).', ...when('method', 'cooper') }),
        f('runMinutes', 'integer', { label: 'Time for 1.5 miles (2.41 km): minutes', suffix: 'min', default: 12, min: V.runMin[0], max: V.runMin[1], ...when('method', 'run15') }),
        f('runSeconds', 'number', { label: 'and seconds', suffix: 's', default: 0, min: V.sec[0], max: V.sec[1], ...when('method', 'run15') }),
        f('weight', 'number', { label: 'Body weight (kg or lb)', default: 70, min: V.kg[0], max: V.lb[1], step: 0.1, crossCheck: true, hint: 'Kilograms with metric units (30 to 250), pounds with imperial units (66 to 550).', ...when('method', 'rockport') }),
        f('sex', 'select', { label: 'Sex', default: 'male', options: opts([['male', 'Male'], ['female', 'Female']]), hint: 'The Rockport equation was fitted with sex as a term.', ...when('method', 'rockport') }),
        f('walkMinutes', 'integer', { label: 'Time to walk 1 mile (1.61 km): minutes', suffix: 'min', default: 15, min: V.walkMin[0], max: V.walkMin[1], crossCheck: true, ...when('method', 'rockport') }),
        f('walkSeconds', 'number', { label: 'and seconds', suffix: 's', default: 0, min: V.sec[0], max: V.sec[1], ...when('method', 'rockport') }),
        f('hrEnd', 'integer', { label: 'Heart rate at the end of the walk', suffix: 'bpm', default: 120, min: V.hrWalk[0], max: V.hrWalk[1], ...when('method', 'rockport') }),
      ],
      output: {
        headline: { path: 'vo2', format: 'num1', label: 'Estimated VO2 max (ml/kg/min)' },
        stats: [
          { path: 'method', format: 'term', label: 'Method used' },
          { path: 'formula', format: 'text', label: 'Formula' },
          { path: 'hrMax', format: 'num1', label: 'Maximum heart rate used (bpm)' },
          { path: 'hrMaxSource', format: 'term', label: 'Maximum heart rate source' },
          { path: 'distanceM', format: 'int', label: 'Distance used (m)' },
          { path: 'timeMin', format: 'num2', label: 'Time used (min)' },
          { path: 'mets', format: 'num1', label: 'Same in METs (VO2 max / 3.5)' },
          { path: 'absolute', format: 'num2', label: 'Absolute VO2 max (L/min)' },
        ],
        table: steps,
      },
      answer: 'With a resting heart rate of 60 bpm and an estimated maximum of 208 - 0.7 x 35 = 183.5 bpm at age 35, the heart rate ratio method gives 15.3 x 183.5 / 60 = 46.8 ml/kg/min. Running 2,400 m in the Cooper 12 minute test gives (2,400 - 504.9) / 44.73 = 42.4, and 1.5 miles in 12:00 gives 483 / 12 + 3.5 = 43.8.',
      method: [
        'Heart rate ratio (Uth N, Sorensen H, Overgaard K, Pedersen PK 2004, Eur J Appl Physiol 91:111 to 115): VO2 max = 15.3 x HRmax / HRrest. HRmax is the value you enter, or 208 - 0.7 x age (Tanaka H, Monahan KD, Seals DR 2001, J Am Coll Cardiol 37:153 to 156) when you leave it at 0; the page shows which one was used.',
        'Cooper 12 minute run (Cooper KH 1968, JAMA 203:201 to 204): VO2 max = (distance in metres - 504.9) / 44.73. A distance in miles is converted at 1 mile = 1,609.344 m.',
        '1.5 mile run: VO2 max = 483 / time in minutes + 3.5, a widely used field equation for the 1.5 mile (2.41 km) run test.',
        'Rockport 1 mile walk (Kline GM et al. 1987, Med Sci Sports Exerc 19:253 to 259): VO2 max = 132.853 - 0.0769 x weight in lb - 0.3877 x age + 6.315 x sex (1 male, 0 female) - 3.2649 x time in minutes - 0.1565 x heart rate at the end. A weight in kg is converted at 1 lb = 0.45359237 kg.',
        'METs = VO2 max / 3.5, since 1 MET is taken as 3.5 ml/kg/min. Absolute VO2 max in L/min = ml/kg/min x weight in kg / 1,000, shown when the method uses your weight.',
      ],
      limits: [
        'These are estimates from field test equations, not a laboratory measurement: for one person they can be several ml/kg/min off, and two methods rarely agree exactly. Use one method over time to follow your own trend.',
        'This is not medical advice and makes no judgement about health. The page gives no fitness rating by age or sex. Medicines that change the heart rate (such as beta blockers) make the heart rate methods unreliable.',
        'The tests assume a maximal effort on a flat course (Cooper, 1.5 mile run) or a steady brisk walk (Rockport). A maximal test is hard exercise: if you have a heart condition, have been inactive or feel unwell, ask a doctor first and stop if you feel chest pain, dizziness or unusual breathlessness.',
      ],
      examples: [
        { id: 'hr', title: 'Resting 60 bpm, age 35, maximum estimated', input: { method: 'hr', hrRest: 60, hrMax: 0, age: 35 } },
        { id: 'cooper', title: 'Cooper test: 2,400 m in 12 minutes', input: { method: 'cooper', unit: 'metric', distance: 2400 } },
        { id: 'rockport', title: 'Rockport walk: 154 lb, age 45, woman, 14:30, 130 bpm', input: { method: 'rockport', unit: 'imperial', weight: 154, age: 45, sex: 'female', walkMinutes: 14, walkSeconds: 30, hrEnd: 130 } },
      ],
      cta: 'pulse', cta2: 'walkingTour',
      related: ['pace-calculator', 'walking-time-calculator', 'cycling-power-calculator'],
    }),
    base({
      id: 'SZ002', slug: 'ski-size-calculator', fn: 'szSkiSize', category: 'travel',
      name: 'Ski Size Calculator', line: 'Ski length from height, level and ski type',
      title: 'Ski Size Calculator: Ski Length by Height and Level | LIVDAR',
      description: 'Find a ski length range in cm from your height, level and ski type, for adults and children, plus classic and skate cross-country ski lengths, with editable rules.',
      h1: 'Ski size calculator',
      intro: 'Enter your height, pick the kind of ski and your level. Alpine ski length is read against your body: beginners stand the ski between chin and nose, intermediates between nose and forehead, advanced skiers from forehead to above the head. These are shop rules of thumb, so the offsets are editable.',
      terms: {
        adultBeginner: 'Adult beginner (chin to nose)', adultIntermediate: 'Adult intermediate (nose to forehead)', adultAdvanced: 'Adult advanced or expert (forehead to above head)',
        childBeginner: 'Child beginner (chest to chin)', childIntermediate: 'Child intermediate (chin to nose)', childAdvanced: 'Child advanced (nose to forehead)',
        xcClassic: 'Cross-country classic (height + 20 to 30 cm)', xcSkate: 'Cross-country skate (height + 10 to 15 cm)',
      },
      inputs: [
        f('skiType', 'select', {
          label: 'Ski type', default: 'allMountain',
          options: opts([['allMountain', 'All-mountain'], ['carving', 'Carving or piste'], ['freeride', 'Freeride or powder'], ['park', 'Park and freestyle'], ['touring', 'Touring (skinning uphill)'], ['xcClassic', 'Cross-country, classic'], ['xcSkate', 'Cross-country, skate']]),
          presets: {
            allMountain: { typeAdj: 0 }, carving: { typeAdj: -5 }, freeride: { typeAdj: 5 }, park: { typeAdj: -5 }, touring: { typeAdj: -5 },
            xcClassic: { xcLow: 20, xcHigh: 30 }, xcSkate: { xcLow: 10, xcHigh: 15 },
          },
        }),
        f('skier', 'select', {
          label: 'Skier and level', default: 'adultIntermediate',
          options: opts([
            ['adultBeginner', 'Adult, beginner'], ['adultIntermediate', 'Adult, intermediate'], ['adultAdvanced', 'Adult, advanced or expert'],
            ['childBeginner', 'Child, beginner'], ['childIntermediate', 'Child, intermediate'], ['childAdvanced', 'Child, advanced'],
          ]),
          presets: {
            adultBeginner: { offLow: -20, offHigh: -12 }, adultIntermediate: { offLow: -12, offHigh: -5 }, adultAdvanced: { offLow: -5, offHigh: 5 },
            childBeginner: { offLow: -30, offHigh: -20 }, childIntermediate: { offLow: -20, offHigh: -12 }, childAdvanced: { offLow: -12, offHigh: -5 },
          },
          ...when('skiType', ...ALPINE),
        }),
        f('unit', 'select', {
          label: 'Height in', default: 'cm', options: opts([['cm', 'Centimetres (weight in kg)'], ['ftin', 'Feet and inches (weight in lb)']]),
          presets: { cm: { heightCm: 175, weight: 0 }, ftin: { heightFt: 5, heightIn: 9, weight: 0 } },
        }),
        f('heightCm', 'number', { label: 'Height', suffix: 'cm', default: 175, min: S.heightCm[0], max: S.heightCm[1], ...when('unit', 'cm') }),
        f('heightFt', 'integer', { label: 'Height: feet', suffix: 'ft', default: 5, min: 2, max: 7, crossCheck: true, ...when('unit', 'ftin') }),
        f('heightIn', 'number', { label: 'and inches', suffix: 'in', default: 9, min: 0, max: 11.9, crossCheck: true, ...when('unit', 'ftin') }),
        f('weight', 'number', { label: 'Weight (optional, kg or lb)', default: 0, min: 0, max: S.weightLb[1], crossCheck: true, hint: 'Leave at 0 to get the middle of the range. With a weight, lighter adults go toward the short end and heavier adults toward the long end.', ...when('skiType', ...ALPINE) }),
        f('offLow', 'number', { label: 'Shortest ski, relative to height', suffix: 'cm', default: -12, min: S.offset[0], max: S.offset[1], advanced: true, hint: 'Rule of thumb for the level picked above; edit it to follow a maker\'s chart.', ...when('skiType', ...ALPINE) }),
        f('offHigh', 'number', { label: 'Longest ski, relative to height', suffix: 'cm', default: -5, min: S.offset[0], max: S.offset[1], advanced: true, ...when('skiType', ...ALPINE) }),
        f('typeAdj', 'number', { label: 'Adjustment for the ski type', suffix: 'cm', default: 0, min: S.typeAdj[0], max: S.typeAdj[1], advanced: true, hint: 'Rule of thumb: carving, park and touring skis 5 cm shorter, freeride skis 5 cm longer.', ...when('skiType', ...ALPINE) }),
        f('xcLow', 'number', { label: 'Shortest ski, above height', suffix: 'cm', default: 20, min: S.xc[0], max: S.xc[1], advanced: true, ...when('skiType', 'xcClassic', 'xcSkate') }),
        f('xcHigh', 'number', { label: 'Longest ski, above height', suffix: 'cm', default: 30, min: S.xc[0], max: S.xc[1], advanced: true, ...when('skiType', 'xcClassic', 'xcSkate') }),
      ],
      output: {
        headline: { path: 'length', format: 'qty', label: 'Suggested ski length' },
        stats: [
          { path: 'shortest', format: 'qty', label: 'Shortest in the range' },
          { path: 'longest', format: 'qty', label: 'Longest in the range' },
          { path: 'lengthIn', format: 'num1', label: 'Suggested length in inches' },
          { path: 'heightCm', format: 'num1', label: 'Height used (cm)' },
          { path: 'typeAdj', format: 'int', label: 'Ski type adjustment (cm)' },
          { path: 'leanPct', format: 'pctInt', label: 'Position in the range by weight (0% short end)' },
        ],
        table: { path: 'table', columns: [{ path: 'level', label: 'Skier and ski', format: 'term' }, { path: 'from', label: 'From (cm)', format: 'int' }, { path: 'to', label: 'To (cm)', format: 'int' }, { path: 'mid', label: 'Middle (cm)', format: 'int' }] },
      },
      answer: 'For an intermediate adult 175 cm tall on all-mountain skis, the nose to forehead rule (height minus 12 to minus 5 cm) gives 163 to 170 cm, so about 167 cm. A beginner of the same height would take 155 to 163 cm, an advanced skier 170 to 180 cm, and classic cross-country skis would be 195 to 205 cm.',
      method: [
        'Alpine ski length = height + offset. Default offsets, common shop rules of thumb: adult beginner -20 to -12 cm (chin to nose), intermediate -12 to -5 cm (nose to forehead), advanced or expert -5 to +5 cm (forehead to above the head). Children one step shorter: beginner -30 to -20 cm (chest to chin), intermediate -20 to -12 cm, advanced -12 to -5 cm.',
        'Ski type adjustment, also a rule of thumb: carving or piste, park and touring skis -5 cm (quicker turns, lighter for skinning), freeride or powder skis +5 cm (more float), all-mountain 0. All offsets are editable under More options.',
        'Cross-country, by the common rules of thumb: classic skis height + 20 to 30 cm, skate skis height + 10 to 15 cm.',
        'Suggested length: the middle of the range. With a weight, for adults from 140 cm, the length moves toward the short end at or below 0.9 times a reference weight of height in cm minus 100 (in kg) and toward the long end at or above 1.1 times it; this placing is a LIVDAR convention, not a maker\'s rule.',
        'Feet and inches are converted at 1 in = 2.54 cm, pounds at 1 lb = 0.45359237 kg. Lengths are rounded to whole centimetres.',
      ],
      limits: [
        'These are manufacturer and shop rules of thumb, not a standard: charts differ between brands and models, and rocker, sidecut and stiffness change how long a ski feels. Skis come in steps of about 5 to 7 cm, so pick the nearest model length.',
        'Cross-country skis, especially classic skis, are matched to weight on the maker\'s chart (camber); use height only as a starting point. Children\'s cross-country skis are often sized shorter.',
        'Ask a ski shop or rental for a final check, and have bindings set by a trained technician.',
      ],
      examples: [
        { id: 'intermediate', title: 'Adult intermediate, 175 cm, all-mountain', input: { skiType: 'allMountain', skier: 'adultIntermediate', unit: 'cm', heightCm: 175, weight: 0, offLow: -12, offHigh: -5, typeAdj: 0 } },
        { id: 'child', title: 'Child beginner, 4 ft 2 in, carving', input: { skiType: 'carving', skier: 'childBeginner', unit: 'ftin', heightFt: 4, heightIn: 2, weight: 0, offLow: -30, offHigh: -20, typeAdj: -5 } },
        { id: 'skate', title: 'Skate cross-country skis, 182 cm', input: { skiType: 'xcSkate', unit: 'cm', heightCm: 182, xcLow: 10, xcHigh: 15 } },
      ],
      cta: 'stay', cta2: 'pulse',
      related: ['ski-trip-budget-calculator', 'shoe-size-converter', 'cm-to-feet'],
    }),
    base({
      id: 'SZ003', slug: 'bike-size-calculator', fn: 'szBikeSize',
      name: 'Bike Size Calculator', line: 'Frame size from inseam, kids wheel size from height',
      title: 'Bike Size Calculator: Frame Size by Inseam and Height | LIVDAR',
      description: 'Find your bike frame size in cm and inches from your inseam or height for road, mountain and hybrid bikes, the usual letter size (XS to XL) and kids wheel sizes.',
      h1: 'Bike size calculator',
      intro: 'Pick the type of bike, then enter your inseam: stand against a wall in socks, put a book between your legs as high as it goes and measure from its top edge to the floor. Without an inseam the tool estimates it from height. For kids bikes, the wheel size comes from the child\'s height.',
      terms: {
        xxs: 'XXS (below XS)', xs: 'XS', s: 'S', m: 'M', l: 'L', xl: 'XL', xxl: 'XXL (above XL)',
        w12: '12 in wheel', w14: '14 in wheel', w16: '16 in wheel', w20: '20 in wheel', w24: '24 in wheel', w26: '26 in wheel or adult XS',
        pick: 'Your size', alt: 'Also fits',
        measured: 'Measured', estimated: 'Estimated from height',
      },
      inputs: [
        f('bikeType', 'select', {
          label: 'Type of bike', default: 'road',
          options: opts([['road', 'Road or gravel bike'], ['mountain', 'Mountain bike'], ['hybrid', 'Hybrid, city or trekking bike'], ['kids', 'Kids bike (wheel size)']]),
          presets: { road: { factor: 0.665 }, mountain: { factor: 0.574 }, hybrid: { factor: 0.685 }, kids: {} },
        }),
        f('unit', 'select', { label: 'Units', default: 'cm', options: opts([['cm', 'Centimetres'], ['in', 'Inches']]), presets: { cm: { height: 175, inseam: 81 }, in: { height: 69, inseam: 32 } } }),
        f('height', 'number', { label: 'Height (cm or in)', default: 175, min: 32, max: 220, step: 0.1, crossCheck: true, hint: 'Centimetres 80 to 220, inches 32 to 86.' }),
        f('inseam', 'number', { label: 'Inseam (cm or in)', default: 81, min: 0, max: 110, step: 0.1, crossCheck: true, hint: 'Leave at 0 to estimate it from height. Centimetres 35 to 110, inches 14 to 43.', ...when('bikeType', ...ADULT_TYPES) }),
        f('factor', 'number', { label: 'Frame factor (frame size / inseam)', default: 0.665, min: 0.4, max: 0.8, step: 0.001, advanced: true, hint: 'Rule of thumb: road 0.665, mountain 0.574 (0.226 in per cm), hybrid 0.685.', ...when('bikeType', ...ADULT_TYPES) }),
        f('inseamRatio', 'number', { label: 'Inseam as a share of height, when estimated', default: 0.45, min: 0.4, max: 0.5, step: 0.01, advanced: true, ...when('bikeType', ...ADULT_TYPES) }),
      ],
      output: {
        headline: { path: 'size', format: 'qty', label: 'Frame size (wheel size for kids bikes)' },
        stats: [
          { path: 'letter', format: 'term', label: 'Usual letter size' },
          { path: 'alsoLetter', format: 'term', label: 'Close to the next letter size' },
          { path: 'frameCm', format: 'num1', label: 'Frame size in cm' },
          { path: 'frameIn', format: 'num1', label: 'Frame size in inches' },
          { path: 'alsoWheel', format: 'qty', label: 'Also fits this wheel size' },
          { path: 'inseamCm', format: 'num1', label: 'Inseam used (cm)' },
          { path: 'inseamSource', format: 'term', label: 'Inseam' },
          { path: 'mtbAltIn', format: 'num1', label: 'Other mountain bike rule: inseam in x 0.66 - 4 (in)' },
          { path: 'saddleCm', format: 'num1', label: 'Starting saddle height, inseam x 0.883 (cm)' },
        ],
        table: { path: 'table', columns: [{ path: 'label', label: 'Size', format: 'term' }, { path: 'from', label: 'From', format: 'qty' }, { path: 'to', label: 'To', format: 'qty' }, { path: 'fits', label: 'For you', format: 'term' }] },
      },
      answer: 'With an 81 cm inseam, a road bike frame of 81 x 0.665 = 53.9 cm (21.2 in) fits, which is a size S on the usual chart and close to M. The same inseam gives a mountain bike of 81 x 0.226 = 18.3 in (size M) and a hybrid of 81 x 0.685 = 55.5 cm. A child 120 cm tall usually rides a 20 in wheel bike.',
      method: [
        'Road or gravel: frame size (seat tube, cm) = inseam in cm x 0.665. Mountain: frame size in inches = inseam in cm x 0.226 (a factor of 0.574 in the same unit); the other common rule, inseam in inches x 0.66 - 4, is shown for comparison. Hybrid, city or trekking: frame size in cm = inseam in cm x 0.685. These factors are rules of thumb and are editable.',
        'Without an inseam: inseam = height x 0.45, a rough convention (editable); a measured inseam is better.',
        'Letter sizes, a typical chart that differs between brands: road and hybrid frames XS 47 to 50 cm, S 51 to 53, M 54 to 55, L 56 to 58, XL 59 to 61; mountain frames XS 13 to 14 in, S 15 to 16, M 17 to 18, L 19 to 20, XL 21 to 22. Within 1 cm (0.5 in) of a band edge, the next size is shown too.',
        'Kids bikes by rider height, a typical chart: 12 in wheel 85 to 100 cm, 14 in 95 to 110 cm, 16 in 105 to 120 cm, 20 in 115 to 135 cm, 24 in 130 to 150 cm, 26 in or an adult XS frame from 145 cm. Where two ranges overlap, the larger wheel is picked from its lower bound and the smaller is shown as also fitting.',
        'Starting saddle height from the centre of the crank axle to the top of the saddle = inseam x 0.883, a well-known rule of thumb. 1 in = 2.54 cm exactly.',
      ],
      limits: [
        'Frame size conventions differ between brands: some measure the seat tube centre to top, others centre to centre, and many now use only letter sizes or reach and stack. Check the maker\'s size chart and, if you can, test ride.',
        'The rule gives a starting point: arm and torso length, flexibility and riding style also matter, and a bike fit adjusts saddle, stem and bars. A child should be able to put the balls of both feet on the ground and reach the brakes.',
      ],
      examples: [
        { id: 'road', title: 'Road bike, 81 cm inseam', input: { bikeType: 'road', unit: 'cm', height: 175, inseam: 81, factor: 0.665 } },
        { id: 'mtb', title: 'Mountain bike, 5 ft 10 in (70 in) tall, 32 in inseam', input: { bikeType: 'mountain', unit: 'in', height: 70, inseam: 32, factor: 0.574 } },
        { id: 'kids', title: 'Kids bike, child 120 cm tall', input: { bikeType: 'kids', unit: 'cm', height: 120 } },
      ],
      cta: 'stay', cta2: 'pulse',
      related: ['bike-gear-ratio-calculator', 'cycling-time-calculator', 'bike-commute-savings-calculator'],
    }),
  ];
}

export const ART = {
  'vo2-max-calculator': ['oxygen uptake during running', 'a pair of running shoes, a stopwatch with a blank face, a running track lane and a small heart shape'],
  'ski-size-calculator': ['choosing ski length against body height', 'a pair of skis standing upright next to a simple figure, ski poles and a snowy mountain'],
  'bike-size-calculator': ['matching a bicycle frame to the rider', 'a bicycle frame, a tape measure, a small kids bike with stabilisers and a helmet'],
};
