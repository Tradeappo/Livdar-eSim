// Family health: tool definitions (owned by its builder).
// General information calculators on published, named formulas. riskClass
// 'health': every tool is BLOCKED (owner rule for medical tools) and needs a domain review by a qualified
// health professional before any publication. No diagnosis, dosing, child
// growth, alcohol or weight loss targets.

import { schemaField as f } from '../../core.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));

const GENERAL = 'General information only, not medical advice. It is not for diagnosis, pregnancy care, eating disorders or treatment decisions.';
const EATING = 'If thoughts about food, weight or your body feel hard to control, talk to a doctor or an eating disorder service rather than using calculators like this one.';

const base = (t) => ({
  // BLOCKED by the owner's standing rule for medical tools (2026-12-19
  // integration): never approvable until a recorded review by a qualified
  // health professional and an explicit owner decision lift it.
  category: 'everyday', family: 'health', engineId: 'EVERYDAY', status: 'BLOCKED',
  blocked: 'Health: medical tools stay blocked under the owner\'s standing rule; needs a recorded review by a qualified health professional and an explicit owner decision.',
  researchDecision: 'RECONCILIATION_2026_12_19_VALIDATED', riskClass: 'health', batch: 24,
  sourceIds: [], sources: [],
  ...t,
});

const units = (metric, us) => f('units', 'select', {
  label: 'Units', default: 'metric', presets: { metric, us },
  options: opts([['metric', 'Metric (cm, kg)'], ['us', 'US (inches, pounds)']]),
});
const sex = (def = 'female') => f('sex', 'select', { label: 'Sex', default: def, options: opts([['female', 'Female'], ['male', 'Male']]), hint: 'The published equations use biological sex.' });
const height = (def = 170, min = 36) => f('height', 'number', { label: 'Height', suffix: 'cm or in', default: def, min, max: 250, step: 0.1, crossCheck: true, hint: 'In US units enter inches: 5 ft 7 in = 67 in.' });
const weight = (def = 70) => f('weight', 'number', { label: 'Weight', suffix: 'kg or lb', default: def, min: 20, max: 660, step: 0.1, crossCheck: true });
const age = (def = 35, min = 18, max = 100) => f('age', 'integer', { label: 'Age', suffix: 'years', default: def, min, max });

const BMI_TERMS = {
  under: 'Underweight (below 18.5)', normal: 'Normal weight (18.5 to 24.9)', pre: 'Pre-obesity (25.0 to 29.9)',
  ob1: 'Obesity class I (30.0 to 34.9)', ob2: 'Obesity class II (35.0 to 39.9)', ob3: 'Obesity class III (40 and above)',
};
const ACE_TERMS = { below: 'Below essential fat', essential: 'Essential fat', athletes: 'Athletes', fitness: 'Fitness', average: 'Average', obese: 'Obese (ACE term)' };
const PAL_TERMS = {
  p140: 'Sedentary or light, lower end (1.40)', p153: 'Sedentary or light activity (1.53)', p176: 'Active or moderately active (1.76)',
  p200: 'Vigorous, lower end (2.00)', p225: 'Vigorous or vigorously active (2.25)', p240: 'Vigorous, upper end (2.40)',
};
const ACTIVITY_TERMS = {
  walk25: 'Walking, 2.5 mph (4 km/h), level', walk3: 'Walking, 2.8 to 3.4 mph (4.5 to 5.5 km/h), moderate', walk35: 'Walking, 3.5 to 3.9 mph (5.6 to 6.3 km/h), brisk', walk4: 'Walking, 4.0 to 4.4 mph (6.4 to 7.0 km/h), very brisk',
  dog: 'Walking the dog', hike: 'Hiking, cross country', stairs: 'Stair climbing, general',
  jog: 'Jogging, self-selected pace', run5: 'Running, 5 mph (8 km/h, 12 min/mile)', run6: 'Running, 6 mph (9.7 km/h, 10 min/mile)', run75: 'Running, 7.5 mph (12 km/h, 8 min/mile)',
  bike10: 'Cycling, 10 to 11.9 mph (16 to 19 km/h), leisure', bike12: 'Cycling, 12 to 13.9 mph (19 to 22 km/h), moderate', bikeStat: 'Stationary bike, general',
  swimSlow: 'Swimming laps, freestyle, slow', swimLeisure: 'Swimming, leisurely, not laps',
  elliptical: 'Elliptical trainer, moderate', rower: 'Rowing machine, moderate (under 100 W)', weights: 'Weight training, 8 to 15 reps, several exercises', aerobic: 'Aerobics class, general',
  rope: 'Skipping rope, general', yoga: 'Yoga, Hatha', dance: 'Ballroom dancing, recreational',
  tennis: 'Tennis, general, moderate', soccer: 'Football (soccer), casual', basketball: 'Basketball, general', golf: 'Golf, walking and carrying clubs',
  garden: 'Gardening, general, moderate', cleaning: 'House cleaning, general, moderate',
};
const MILESTONE_TERMS = {
  conception: 'Conception (estimated)', firstEnd: 'Last day of the first trimester', second: 'Second trimester starts', third: 'Third trimester starts',
  earlyTerm: 'Early term (37 weeks)', fullTerm: 'Full term (39 weeks)', due: 'Due date (40 weeks)', lateTerm: 'Late term (41 weeks)', postTerm: 'Post term (42 weeks)',
};
const TRIMESTER_TERMS = { first: 'First trimester', second: 'Second trimester', third: 'Third trimester' };

export function TOOLS() {
  return [
    base({
      id: 'HL001', slug: 'bmi-calculator', fn: 'hlBmi',
      name: 'BMI Calculator', line: 'Body mass index with the WHO adult category',
      title: 'BMI Calculator: Body Mass Index for Adults, kg or lb | LIVDAR',
      description: 'Work out your body mass index in metric or US units, see the WHO adult category and the weight range for BMI 18.5 to 24.9 at your height.',
      h1: 'BMI calculator for adults',
      intro: 'Enter your height and weight. The result is a screening number for adults, not a diagnosis.',
      terms: { ...BMI_TERMS },
      inputs: [units({ height: 170, weight: 70 }, { height: 67, weight: 154 }), height(170), weight(70)],
      output: {
        headline: { path: 'bmi', format: 'num1', label: 'Your BMI' },
        stats: [
          { path: 'category', format: 'term', label: 'WHO adult category' },
          { path: 'healthyMin', format: 'qty', label: 'Weight at BMI 18.5 for your height' },
          { path: 'healthyMax', format: 'qty', label: 'Weight at BMI 24.9 for your height' },
          { path: 'bmiPrime', format: 'num2', label: 'BMI Prime (BMI / 25)' },
          { path: 'height', format: 'text', label: 'Height used' },
        ],
        table: { path: 'table', columns: [
          { path: 'category', label: 'WHO category', format: 'term' }, { path: 'bmiFrom', label: 'BMI from', format: 'num1' }, { path: 'bmiTo', label: 'BMI to', format: 'num1' },
          { path: 'weightFrom', label: 'Weight from', format: 'qty' }, { path: 'weightTo', label: 'Weight to', format: 'qty' },
        ] },
      },
      answer: 'BMI is your weight in kilograms divided by the square of your height in metres. At 170 cm and 70 kg it is 70 / 1.7² = 24.2, in the WHO normal range of 18.5 to 24.9; at that height the range is about 53.5 to 72 kg. In US units, 5 ft 7 in (67 in) and 154 lb give a BMI of 24.1. BMI is a screening figure for adults only.',
      method: [
        'BMI = weight in kg / (height in m)². US units are converted first: 1 in = 2.54 cm and 1 lb = 0.45359237 kg, so the result equals 703 x lb / in².',
        'Categories: World Health Organization adult classification (WHO Technical Report Series 894, 2000): below 18.5 underweight, 18.5 to 24.9 normal, 25.0 to 29.9 pre-obesity, 30.0 to 34.9 obesity class I, 35.0 to 39.9 class II, 40 and above class III. The BMI is rounded to one decimal before it is classified.',
        'The weight range for your height is 18.5 x height² to 24.9 x height². BMI Prime is BMI / 25.',
      ],
      limits: [
        GENERAL,
        'Adults from 18 only. Not for children or teenagers (they need age and sex percentiles), pregnancy or breastfeeding, athletes and very muscular people, or older adults who have lost muscle. BMI does not measure body fat or where it sits.',
        'WHO notes that some populations, including many Asian populations, have higher health risks at lower BMI values; national guidance can use other cut-off points.',
        'See a doctor about your weight if your BMI is below 18.5 or 30 and above, if your weight changes without you trying, or if you have any symptoms that worry you. ' + EATING,
      ],
      examples: [
        { id: 'metric', title: '170 cm and 70 kg', input: { units: 'metric', height: 170, weight: 70 } },
        { id: 'us', title: '5 ft 7 in (67 in) and 154 lb', input: { units: 'us', height: 67, weight: 154 } },
        { id: 'tall', title: '185 cm and 95 kg', input: { units: 'metric', height: 185, weight: 95 } },
      ],
      cta: 'walkingTour', cta2: 'areas', related: ['ideal-weight-calculator', 'body-fat-calculator', 'kg-to-lbs', 'cm-to-feet'],
    }),

    base({
      id: 'HL002', slug: 'bmr-calculator', fn: 'hlBmr',
      name: 'BMR Calculator', line: 'Basal metabolic rate, two published equations',
      title: 'BMR Calculator: Mifflin-St Jeor and Harris-Benedict | LIVDAR',
      description: 'Estimate your basal metabolic rate with the Mifflin-St Jeor equation and the revised Harris-Benedict equation side by side, in kcal and kJ a day.',
      h1: 'BMR calculator: basal metabolic rate',
      intro: 'Enter your sex, age, height and weight to compare two published equations for the energy your body uses at rest.',
      terms: { mifflin: 'Mifflin-St Jeor (1990)', harris: 'Harris-Benedict revised (1984)' },
      inputs: [units({ height: 165, weight: 65 }, { height: 65, weight: 143 }), sex(), age(35), height(165), weight(65)],
      output: {
        headline: { path: 'mifflin', format: 'int', label: 'BMR, Mifflin-St Jeor (kcal a day)' },
        stats: [
          { path: 'harris', format: 'int', label: 'BMR, Harris-Benedict revised (kcal a day)' },
          { path: 'difference', format: 'int', label: 'Difference between the two (kcal)' },
          { path: 'mifflinKj', format: 'int', label: 'Mifflin-St Jeor in kJ a day' },
          { path: 'perHour', format: 'num1', label: 'Mifflin-St Jeor per hour (kcal)' },
        ],
        table: { path: 'table', columns: [{ path: 'equation', label: 'Equation', format: 'term' }, { path: 'kcal', label: 'kcal a day', format: 'int' }, { path: 'kj', label: 'kJ a day', format: 'int' }] },
      },
      answer: 'For a 35 year old woman of 165 cm and 65 kg, the Mifflin-St Jeor equation gives 10 x 65 + 6.25 x 165 - 5 x 35 - 161 = 1,345 kcal a day (5,629 kJ). The revised Harris-Benedict equation gives 1,408 kcal, 63 kcal more. Both are estimates of the energy used at complete rest; studies have generally found Mifflin-St Jeor closer to measured values.',
      method: [
        'Mifflin-St Jeor (Mifflin MD, St Jeor ST et al. 1990, Am J Clin Nutr 51:241 to 247): men 10 x weight in kg + 6.25 x height in cm - 5 x age + 5; women the same with - 161 instead of + 5.',
        'Harris-Benedict revised by Roza AM and Shizgal HM (1984, Am J Clin Nutr 40:168 to 182): men 88.362 + 13.397 x kg + 4.799 x cm - 5.677 x age; women 447.593 + 9.247 x kg + 3.098 x cm - 4.330 x age.',
        'Results are rounded to whole kcal; 1 kcal = 4.184 kJ. US units are converted first (1 in = 2.54 cm, 1 lb = 0.45359237 kg).',
      ],
      limits: [
        GENERAL,
        'Both equations come from groups of healthy adults (Mifflin-St Jeor from people aged 19 to 78): for one person the measured value can differ by 10% or more. They do not fit children, pregnancy, illness, very muscular bodies or very low or high body weight well.',
        'BMR is not the calories you need in a day: daily needs add activity on top (see the TDEE calculator). ' + EATING,
        'See a doctor or a registered dietitian for nutrition advice, especially with a medical condition, unexplained weight change or tiredness.',
      ],
      examples: [
        { id: 'woman', title: 'Woman, 35, 165 cm, 65 kg', input: { units: 'metric', sex: 'female', age: 35, height: 165, weight: 65 } },
        { id: 'man', title: 'Man, 40, 180 cm, 80 kg', input: { units: 'metric', sex: 'male', age: 40, height: 180, weight: 80 } },
        { id: 'us', title: 'Man, 55, 70 in, 190 lb', input: { units: 'us', sex: 'male', age: 55, height: 70, weight: 190 } },
      ],
      cta: 'walkingTour', cta2: 'areas', related: ['tdee-calculator', 'bmi-calculator', 'calories-burned-calculator'],
    }),

    base({
      id: 'HL003', slug: 'tdee-calculator', fn: 'hlTdee',
      name: 'TDEE Calculator', line: 'Maintenance calories from BMR and activity level',
      title: 'TDEE Calculator: Daily Energy Needs to Maintain Weight | LIVDAR',
      description: 'Estimate your total daily energy expenditure: basal metabolic rate (Mifflin-St Jeor) times a FAO/WHO/UNU physical activity level, in kcal and kJ.',
      h1: 'TDEE calculator: maintenance calories',
      intro: 'Enter your details and pick the activity level closest to a usual day. The result estimates the energy that keeps your weight stable.',
      terms: { ...PAL_TERMS },
      inputs: [
        units({ height: 165, weight: 65 }, { height: 65, weight: 143 }), sex(), age(35), height(165), weight(65),
        f('activity', 'select', { label: 'Usual activity level (PAL)', default: 'p153', options: opts([
          ['p140', 'Mostly sitting, little walking (1.40)'], ['p153', 'Desk job, some walking or light exercise (1.53)'],
          ['p176', 'On your feet at work or about an hour of exercise a day (1.76)'], ['p200', 'Physical work or long daily training, lower end (2.00)'],
          ['p225', 'Heavy physical work or hard daily training (2.25)'], ['p240', 'Very heavy work or training, upper end (2.40)'], ['custom', 'My own PAL value'],
        ]) }),
        f('palCustom', 'number', { label: 'Own PAL value', default: 1.6, min: 1, max: 2.5, step: 0.01, advanced: true, hint: 'Used only with "My own PAL value".' }),
      ],
      output: {
        headline: { path: 'tdee', format: 'int', label: 'Maintenance energy (kcal a day)' },
        stats: [
          { path: 'tdeeKj', format: 'int', label: 'In kJ a day' },
          { path: 'bmr', format: 'int', label: 'BMR, Mifflin-St Jeor (kcal a day)' },
          { path: 'pal', format: 'num2', label: 'Activity level used (PAL)' },
          { path: 'activityKcal', format: 'int', label: 'Activity and digestion on top of BMR (kcal)' },
        ],
        table: { path: 'table', columns: [{ path: 'level', label: 'FAO/WHO/UNU activity level', format: 'term' }, { path: 'pal', label: 'PAL', format: 'num2' }, { path: 'kcal', label: 'kcal a day', format: 'int' }] },
      },
      answer: 'TDEE is your basal metabolic rate multiplied by your physical activity level (PAL). A 35 year old woman of 165 cm and 65 kg has a Mifflin-St Jeor BMR of 1,345 kcal; with a desk job and some walking (PAL 1.53) her maintenance energy is 1,345 x 1.53 = 2,058 kcal a day (8,612 kJ). At PAL 1.76 it would be 2,368 kcal.',
      method: [
        'TDEE = BMR x PAL. BMR from the Mifflin-St Jeor equation (Mifflin MD, St Jeor ST et al. 1990, Am J Clin Nutr): 10 x kg + 6.25 x cm - 5 x age, + 5 for men or - 161 for women.',
        'Activity levels from the FAO/WHO/UNU expert consultation, Human energy requirements (FAO Food and Nutrition Technical Report Series 1, 2004, tables 5.1 and 5.3): sedentary or light activity 1.40 to 1.69 (example 1.53), active or moderately active 1.70 to 1.99 (example 1.76), vigorous 2.00 to 2.40 (example 2.25). The report notes that PAL values above 2.40 are hard to keep up for long.',
        'The other common scale (1.2, 1.375, 1.55, 1.725, 1.9) is a convention without one published source, so this tool uses the FAO/WHO/UNU levels. The report pairs them with the Schofield BMR equations; using Mifflin-St Jeor here is an approximation.',
        'For scale only: 500 kcal a day is 3,500 kcal a week. This tool does not set calorie targets: changing what you eat is a decision for you with a doctor or a registered dietitian.',
      ],
      limits: [
        GENERAL,
        'An estimate from group averages: real needs can differ by several hundred kcal a day. Weight that stays stable over a few weeks is the better guide to your own maintenance level.',
        'Not for children, pregnancy or breastfeeding, illness or recovery, or competitive athletes, whose needs are assessed differently. ' + EATING,
        'See a doctor before a large change in diet or activity, and if your weight, appetite or energy change without a clear reason.',
      ],
      examples: [
        { id: 'desk', title: 'Woman, 35, desk job (PAL 1.53)', input: { units: 'metric', sex: 'female', age: 35, height: 165, weight: 65, activity: 'p153' } },
        { id: 'active', title: 'Man, 30, active (PAL 1.76)', input: { units: 'metric', sex: 'male', age: 30, height: 180, weight: 78, activity: 'p176' } },
        { id: 'us', title: 'Woman, 50, 64 in, 150 lb, own PAL 1.6', input: { units: 'us', sex: 'female', age: 50, height: 64, weight: 150, activity: 'custom', palCustom: 1.6 } },
      ],
      cta: 'walkingTour', cta2: 'areas', related: ['bmr-calculator', 'calories-burned-calculator', 'bmi-calculator'],
    }),

    base({
      id: 'HL004', slug: 'body-fat-calculator', fn: 'hlBodyFat',
      name: 'Body Fat Calculator', line: 'US Navy tape measure method',
      title: 'Body Fat Calculator: US Navy Tape Measure Method | LIVDAR',
      description: 'Estimate your body fat percentage from height, neck, waist and hip measurements with the US Navy method, in cm or inches, with the ACE category.',
      h1: 'Body fat calculator (US Navy method)',
      intro: 'Measure with a soft tape: neck below the larynx, waist at the navel for men or at the narrowest point for women, hips at the widest point.',
      terms: { ...ACE_TERMS },
      inputs: [
        units({ height: 165, neck: 33, waist: 75, hip: 98, weight: 65 }, { height: 65, neck: 13, waist: 29.5, hip: 38.5, weight: 143 }),
        sex(), height(165),
        f('neck', 'number', { label: 'Neck', suffix: 'cm or in', default: 33, min: 8, max: 70, step: 0.1, crossCheck: true }),
        f('waist', 'number', { label: 'Waist', suffix: 'cm or in', default: 75, min: 16, max: 200, step: 0.1, crossCheck: true, hint: 'Men: at the navel. Women: at the narrowest point.' }),
        f('hip', 'number', { label: 'Hips (women only)', suffix: 'cm or in', default: 98, min: 16, max: 200, step: 0.1, crossCheck: true }),
        weight(65),
      ],
      output: {
        headline: { path: 'pct', format: 'pct', label: 'Estimated body fat' },
        stats: [
          { path: 'category', format: 'term', label: 'ACE category' },
          { path: 'fatMass', format: 'qty', label: 'Fat mass' },
          { path: 'leanMass', format: 'qty', label: 'Lean mass' },
        ],
        table: { path: 'table', columns: [{ path: 'category', label: 'ACE category', format: 'term' }, { path: 'from', label: 'From %', format: 'int' }, { path: 'to', label: 'To %', format: 'int' }] },
      },
      answer: 'The US Navy method estimates body fat from tape measurements. A woman of 165 cm with a 33 cm neck, 75 cm waist and 98 cm hips gets 163.205 x log10(waist + hips - neck) - 97.684 x log10(height) - 78.387 = 28.7% (measures in inches), in the ACE average band of 25 to 31%. A man of 70 in with a 15 in neck and a 34 in waist gets 17.5%.',
      method: [
        'US Navy circumference equations (Hodgdon JA, Beckett MB 1984, Naval Health Research Center reports 84-11 for men and 84-29 for women), in the inch form used by the US Department of Defense, log base 10:',
        'Men: % fat = 86.010 x log10(waist - neck) - 70.041 x log10(height) + 36.76. Women: % fat = 163.205 x log10(waist + hips - neck) - 97.684 x log10(height) - 78.387. Centimetres are divided by 2.54 first.',
        'Categories from the American Council on Exercise (ACE) chart: women essential fat 10 to 13%, athletes 14 to 20%, fitness 21 to 24%, average 25 to 31%, obese 32% and above; men 2 to 5%, 6 to 13%, 14 to 17%, 18 to 24%, 25% and above.',
        'Fat mass = weight x body fat %; lean mass = weight - fat mass.',
      ],
      limits: [
        GENERAL,
        'An estimate with a typical error of several percentage points against laboratory methods; a tape held a little tight or loose moves the result. Measure two or three times and use the average.',
        'Developed on adult military personnel; not for children, pregnancy, or people with fluid retention or a large difference between body shape and the study groups.',
        'See a doctor if your waist size or weight changes without a clear reason. ' + EATING,
      ],
      examples: [
        { id: 'woman', title: 'Woman: 165 cm, neck 33, waist 75, hips 98 cm', input: { units: 'metric', sex: 'female', height: 165, neck: 33, waist: 75, hip: 98, weight: 65 } },
        { id: 'man-us', title: 'Man: 70 in, neck 15 in, waist 34 in, 180 lb', input: { units: 'us', sex: 'male', height: 70, neck: 15, waist: 34, hip: 38, weight: 180 } },
        { id: 'man', title: 'Man: 178 cm, neck 38, waist 90 cm, 80 kg', input: { units: 'metric', sex: 'male', height: 178, neck: 38, waist: 90, hip: 98, weight: 80 } },
      ],
      cta: 'walkingTour', cta2: 'areas', related: ['bmi-calculator', 'ideal-weight-calculator', 'cm-to-inches'],
    }),

    base({
      id: 'HL005', slug: 'ideal-weight-calculator', fn: 'hlIdealWeight',
      name: 'Ideal Weight Calculator', line: 'Devine, Robinson, Miller, Hamwi and the BMI range',
      title: 'Ideal Weight Calculator: Devine, Robinson, Miller, Hamwi | LIVDAR',
      description: 'See the weight four published ideal body weight formulas give for your height and sex, next to the weight range for BMI 18.5 to 24.9.',
      h1: 'Ideal weight calculator',
      intro: 'Enter your sex and height. The formulas were made for clinical and dosing use; the BMI range is the broader WHO reference.',
      terms: { devine: 'Devine (1974)', robinson: 'Robinson (1983)', miller: 'Miller (1983)', hamwi: 'Hamwi (1964)' },
      inputs: [units({ height: 165 }, { height: 65 }), sex(), height(165, 60)],
      output: {
        headline: { path: 'average', format: 'qty', label: 'Average of the four formulas' },
        stats: [
          { path: 'devine', format: 'qty', label: 'Devine (1974)' },
          { path: 'robinson', format: 'qty', label: 'Robinson (1983)' },
          { path: 'miller', format: 'qty', label: 'Miller (1983)' },
          { path: 'hamwi', format: 'qty', label: 'Hamwi (1964)' },
          { path: 'bmiMin', format: 'qty', label: 'Weight at BMI 18.5' },
          { path: 'bmiMax', format: 'qty', label: 'Weight at BMI 24.9' },
          { path: 'height', format: 'text', label: 'Height used' },
        ],
        table: { path: 'table', columns: [{ path: 'formula', label: 'Formula', format: 'term' }, { path: 'weight', label: 'Weight', format: 'qty' }, { path: 'bmi', label: 'BMI at that weight', format: 'num1' }] },
      },
      answer: 'Ideal body weight formulas add a fixed weight per inch above 5 feet. For a woman of 165 cm (5 ft 5 in) Devine gives 45.5 + 2.3 x 4.96 = 56.9 kg, Robinson 57.4 kg, Miller 59.8 kg and Hamwi 56.6 kg, an average of 57.7 kg; the BMI 18.5 to 24.9 range at that height is 50.4 to 67.8 kg. For a man of 70 in the formulas average 159.6 lb.',
      method: [
        'Devine BJ (1974, Drug Intelligence and Clinical Pharmacy 8:650 to 655): men 50 kg + 2.3 kg per inch over 5 ft; women 45.5 kg + 2.3 kg per inch.',
        'Robinson JD et al. (1983, Am J Hosp Pharm 40:1016 to 1019): men 52 kg + 1.9 kg per inch; women 49 kg + 1.7 kg per inch. Miller DR et al. (1983, Am J Hosp Pharm 40:1622): men 56.2 kg + 1.41 kg per inch; women 53.1 kg + 1.36 kg per inch.',
        'Hamwi GJ (1964, in Diabetes Mellitus: Diagnosis and Treatment, American Diabetes Association): men 106 lb + 6 lb per inch over 5 ft; women 100 lb + 5 lb per inch, converted at 1 lb = 0.45359237 kg.',
        'BMI range: 18.5 x height in m² to 24.9 x height in m² (WHO adult classification).',
      ],
      limits: [
        GENERAL,
        'The formulas were made for drug dosing and old insurance tables, not as health targets. They ignore age, frame size and muscle, and they are only defined from 5 ft (152.4 cm), so shorter heights are not calculated.',
        'Adults only; not for children, pregnancy or athletes. A healthy weight for you is a question for your doctor. ' + EATING,
      ],
      examples: [
        { id: 'woman', title: 'Woman, 165 cm', input: { units: 'metric', sex: 'female', height: 165 } },
        { id: 'man-us', title: 'Man, 5 ft 10 in (70 in)', input: { units: 'us', sex: 'male', height: 70 } },
        { id: 'man', title: 'Man, 185 cm', input: { units: 'metric', sex: 'male', height: 185 } },
      ],
      cta: 'walkingTour', cta2: 'areas', related: ['bmi-calculator', 'body-fat-calculator', 'kg-to-stone', 'cm-to-feet'],
    }),

    base({
      id: 'HL006', slug: 'due-date-calculator', fn: 'hlDueDate',
      name: 'Due Date Calculator', line: 'Estimated due date, weeks pregnant and trimesters',
      title: 'Due Date Calculator: From Last Period, Conception or IVF | LIVDAR',
      description: 'Estimate a due date from the first day of the last period (with cycle length), the conception date or an IVF transfer, with weeks pregnant and trimester dates.',
      h1: 'Pregnancy due date calculator',
      intro: 'Pick what you know and enter the date. Your midwife or doctor confirms the due date, usually with an early ultrasound scan.',
      terms: { ...MILESTONE_TERMS, ...TRIMESTER_TERMS },
      inputs: [
        f('method', 'select', { label: 'Count from', default: 'lmp', options: opts([
          ['lmp', 'First day of the last period'], ['conception', 'Conception date'], ['ivf3', 'IVF transfer, day 3 embryo'], ['ivf5', 'IVF transfer, day 5 embryo (blastocyst)'],
        ]) }),
        f('start', 'date', { label: 'Date', default: '@today', hint: 'The first day of the last period, the conception date or the transfer date.' }),
        f('cycle', 'integer', { label: 'Usual cycle length (last period only)', suffix: 'days', default: 28, min: 20, max: 45 }),
        f('onDate', 'date', { label: 'Weeks pregnant on', default: '@today', advanced: true }),
      ],
      output: {
        headline: { path: 'dueDate', format: 'isoDate', label: 'Estimated due date' },
        stats: [
          { path: 'gestationalAge', format: 'weeksDays', label: 'Weeks pregnant on the date chosen' },
          { path: 'trimester', format: 'term', label: 'Trimester' },
          { path: 'daysToDue', format: 'days', label: 'Days to the due date' },
          { path: 'conception', format: 'isoDate', label: 'Estimated conception' },
          { path: 'lmpEquivalent', format: 'isoDate', label: 'Pregnancy counted from' },
        ],
        table: { path: 'table', columns: [{ path: 'milestone', label: 'Milestone', format: 'term' }, { path: 'ga', label: 'Weeks pregnant', format: 'weeksDays' }, { path: 'date', label: 'Date', format: 'isoDate' }] },
      },
      answer: 'The due date is 280 days (40 weeks) after the first day of the last menstrual period, a rule known as Naegele\'s rule. A last period starting on 1 October 2026 gives a due date of 8 July 2027; on 19 December 2026 that pregnancy is 11 weeks and 2 days. From a conception date add 266 days; from an IVF transfer add 263 days for a day 3 embryo or 261 days for a day 5 embryo.',
      method: [
        'Naegele\'s rule: due date = first day of the last menstrual period + 280 days, as used by ACOG and the NHS. For a usual cycle other than 28 days the date moves by the cycle length minus 28 days (a common convention, as ovulation moves with the cycle).',
        'From conception: + 266 days. From IVF (ACOG Committee Opinion 700, Methods for estimating the due date, 2017): transfer date + 263 days for a day 3 embryo, + 261 days for a day 5 embryo.',
        'Weeks pregnant count from the due date minus 280 days. Trimesters as ACOG counts them: first up to 13 weeks 6 days, second 14 weeks 0 days to 27 weeks 6 days, third from 28 weeks 0 days (the NHS counts weeks 1 to 12, 13 to 27 and 28 to 40). Term labels from ACOG Committee Opinion 579 (2013): early term 37 weeks, full term 39 weeks, late term 41 weeks, post term 42 weeks.',
      ],
      limits: [
        GENERAL,
        'An estimate: few babies arrive on the due date itself, and most are born within about two weeks either side of it. An early ultrasound scan dates a pregnancy more accurately, and your midwife or doctor may change the date after it.',
        'Contact a midwife or doctor as soon as you know you are pregnant, and at once for bleeding, severe pain, fluid loss, reduced baby movements or any symptom that worries you. This tool gives no pregnancy care advice.',
      ],
      examples: [
        { id: 'lmp', title: 'Last period 1 October 2026', input: { method: 'lmp', start: '2026-10-01', cycle: 28, onDate: '2026-12-19' } },
        { id: 'long-cycle', title: 'Last period 1 October 2026, 32 day cycle', input: { method: 'lmp', start: '2026-10-01', cycle: 32, onDate: '2026-12-19' } },
        { id: 'ivf5', title: 'Day 5 IVF transfer on 20 November 2026', input: { method: 'ivf5', start: '2026-11-20', onDate: '2026-12-19' } },
      ],
      cta: 'areas', cta2: 'move', related: ['pregnancy-week-calculator', 'ovulation-calculator', 'date-calculator', 'days-between-dates-calculator'],
    }),

    base({
      id: 'HL007', slug: 'ovulation-calculator', fn: 'hlOvulation',
      name: 'Ovulation Calculator', line: 'Estimated ovulation and fertile window, 3 cycles',
      title: 'Ovulation Calculator: Fertile Window for the Next 3 Cycles | LIVDAR',
      description: 'Estimate ovulation and the six day fertile window for your next three cycles from the first day of your last period and your usual cycle length.',
      h1: 'Ovulation and fertile window calculator',
      intro: 'Enter the first day of your last period and your usual cycle length. This is a calendar estimate for planning, never a method of contraception.',
      inputs: [
        f('lmp', 'date', { label: 'First day of your last period', default: '@today' }),
        f('cycle', 'integer', { label: 'Usual cycle length', suffix: 'days', default: 28, min: 20, max: 45, hint: 'From the first day of one period to the day before the next.' }),
        f('luteal', 'integer', { label: 'Luteal phase', suffix: 'days', default: 14, min: 10, max: 16, advanced: true, crossCheck: true, hint: 'Days from ovulation to the next period; 14 unless you know yours.' }),
      ],
      output: {
        headline: { path: 'ovulation', format: 'isoDate', label: 'Estimated ovulation' },
        stats: [
          { path: 'fertileStart', format: 'isoDate', label: 'Fertile window starts' },
          { path: 'fertileEnd', format: 'isoDate', label: 'Fertile window ends' },
          { path: 'nextPeriod', format: 'isoDate', label: 'Next period expected' },
          { path: 'cycleDay', format: 'int', label: 'Cycle day of ovulation (day 1 = first day of the period)' },
        ],
        table: { path: 'table', columns: [
          { path: 'cycle', label: 'Cycle', format: 'int' }, { path: 'periodStart', label: 'Period starts', format: 'isoDate' }, { path: 'fertileStart', label: 'Fertile from', format: 'isoDate' },
          { path: 'ovulation', label: 'Ovulation', format: 'isoDate' }, { path: 'nextPeriod', label: 'Next period', format: 'isoDate' },
        ] },
      },
      answer: 'Ovulation usually happens about 14 days before the next period, so it is estimated as the next period start minus 14 days. With a last period on 4 January 2027 and a 28 day cycle, the next period is due on 1 February, ovulation is estimated on 18 January and the fertile window runs from 13 to 18 January. With a 32 day cycle each date moves 4 days later.',
      method: [
        'Next period = first day of the last period + cycle length. Estimated ovulation = next period - luteal phase (14 days by default; NHS guidance puts ovulation about 10 to 16 days before the next period).',
        'Fertile window = the 5 days before ovulation and the day of ovulation, the six days in which intercourse led to pregnancy in the study by Wilcox AJ, Weinberg CR and Baird DD (1995, N Engl J Med 333:1517 to 1521).',
        'The same cycle length is repeated for the next three cycles.',
      ],
      limits: [
        GENERAL,
        'NOT contraception. A calendar estimate cannot tell when ovulation actually happens: it varies from cycle to cycle, even in regular cycles, and sperm can survive up to 5 days. Do not use this tool to avoid pregnancy.',
        'Ovulation tests, temperature charts and cervical mucus changes give more information about a cycle than a calendar. Irregular cycles make the estimate unreliable.',
        'See a doctor if your periods are irregular, very painful or heavy, stop for three months or more, or if you have tried to conceive for a year (six months from age 35) without success.',
      ],
      examples: [
        { id: 'regular', title: 'Last period 4 January 2027, 28 day cycle', input: { lmp: '2027-01-04', cycle: 28, luteal: 14 } },
        { id: 'long', title: 'Last period 4 January 2027, 32 day cycle', input: { lmp: '2027-01-04', cycle: 32, luteal: 14 } },
        { id: 'short', title: 'Last period 10 January 2027, 25 day cycle', input: { lmp: '2027-01-10', cycle: 25, luteal: 14 } },
      ],
      cta: 'areas', cta2: 'move', related: ['due-date-calculator', 'pregnancy-week-calculator', 'date-calculator'],
    }),

    base({
      id: 'HL008', slug: 'pregnancy-week-calculator', fn: 'hlPregnancyWeek',
      name: 'Pregnancy Week Calculator', line: 'How many weeks pregnant am I?',
      title: 'How Many Weeks Pregnant Am I? Pregnancy Week Calculator | LIVDAR',
      description: 'Find how many weeks and days pregnant you are today or on any date, from your due date or the first day of your last period, with the trimester.',
      h1: 'How many weeks pregnant am I?',
      intro: 'Enter your due date, or switch to the first day of your last period. Today is filled in as the date to check.',
      terms: { ...TRIMESTER_TERMS },
      inputs: [
        f('mode', 'select', { label: 'I know', default: 'due', options: opts([['due', 'My due date'], ['lmp', 'The first day of my last period']]) }),
        f('dueDate', 'date', { label: 'Due date', default: '@today+200' }),
        f('lmp', 'date', { label: 'First day of the last period', default: '@today' }),
        f('onDate', 'date', { label: 'Weeks pregnant on', default: '@today' }),
      ],
      output: {
        headline: { path: 'gestationalAge', format: 'weeksDays', label: 'Weeks pregnant' },
        stats: [
          { path: 'weekOf', format: 'int', label: 'Pregnancy week you are in' },
          { path: 'trimester', format: 'term', label: 'Trimester' },
          { path: 'daysToDue', format: 'days', label: 'Days to the due date' },
          { path: 'pctOf40', format: 'pct', label: 'Share of 40 weeks' },
          { path: 'weekStart', format: 'isoDate', label: 'This pregnancy week runs from' },
          { path: 'weekEnd', format: 'isoDate', label: 'to' },
          { path: 'dueDate', format: 'isoDate', label: 'Due date' },
        ],
      },
      answer: 'Pregnancy weeks count from the first day of the last period, which is the due date minus 280 days. With a due date of 7 July 2027, on 19 December 2026 you are 11 weeks and 3 days pregnant: in week 12, in the first trimester, with 200 days to go. 11 weeks and 3 days means 11 full weeks have passed.',
      method: [
        'Weeks pregnant = (date checked - first day of the last period) in days, written as full weeks and days. From a due date, the start is the due date - 280 days (Naegele\'s rule, as used by ACOG and the NHS).',
        'The pregnancy week you are in is the full weeks + 1: at 11 weeks 3 days you are in week 12.',
        'Trimesters as ACOG counts them: first up to 13 weeks 6 days, second from 14 weeks 0 days, third from 28 weeks 0 days. The NHS counts weeks 1 to 12, 13 to 27 and 28 to 40.',
      ],
      limits: [
        GENERAL,
        'Uses your due date as given. If an ultrasound scan changed your due date, enter the new one: weeks counted from the last period then differ from the scan dates.',
        'Dates after 44 weeks or before the start of the pregnancy are not counted. Contact a midwife or doctor at once for bleeding, severe pain, fluid loss, reduced baby movements or any symptom that worries you.',
      ],
      examples: [
        { id: 'due', title: 'Due 7 July 2027, checked on 19 December 2026', input: { mode: 'due', dueDate: '2027-07-07', onDate: '2026-12-19' } },
        { id: 'lmp', title: 'Last period 1 August 2026, checked on 19 December 2026', input: { mode: 'lmp', lmp: '2026-08-01', onDate: '2026-12-19' } },
      ],
      cta: 'areas', cta2: 'move', related: ['due-date-calculator', 'ovulation-calculator', 'week-number', 'days-between-dates-calculator'],
    }),

    base({
      id: 'HL009', slug: 'target-heart-rate-calculator', fn: 'hlHeartRate',
      name: 'Target Heart Rate Calculator', line: 'Heart rate zones by maximum and by reserve',
      title: 'Target Heart Rate Calculator: Zones by Age and Resting HR | LIVDAR',
      description: 'Estimate your maximum heart rate (Tanaka) and training zones by percentage of maximum and by the Karvonen heart rate reserve method with your resting rate.',
      h1: 'Target heart rate calculator',
      intro: 'Enter your age and your resting heart rate, counted for a full minute after waking. A measured maximum can replace the estimate.',
      terms: { z1: 'Zone 1, very light', z2: 'Zone 2, light', z3: 'Zone 3, moderate', z4: 'Zone 4, hard', z5: 'Zone 5, maximum' },
      inputs: [
        age(35, 18, 90),
        f('resting', 'integer', { label: 'Resting heart rate', suffix: 'beats per minute', default: 65, min: 30, max: 120 }),
        f('measuredMax', 'integer', { label: 'Measured maximum heart rate (optional)', suffix: 'bpm', default: 0, min: 0, max: 230, advanced: true, crossCheck: true, hint: 'Leave at 0 to use the Tanaka estimate.' }),
      ],
      output: {
        headline: { path: 'max', format: 'int', label: 'Maximum heart rate used (bpm)' },
        stats: [
          { path: 'moderateMax', format: 'text', label: 'Moderate intensity, 64 to 76% of maximum' },
          { path: 'vigorousMax', format: 'text', label: 'Vigorous intensity, 77 to 95% of maximum' },
          { path: 'moderateHrr', format: 'text', label: 'Moderate intensity, Karvonen 40 to 59% of reserve' },
          { path: 'vigorousHrr', format: 'text', label: 'Vigorous intensity, Karvonen 60 to 89% of reserve' },
          { path: 'tanaka', format: 'int', label: 'Tanaka estimate, 208 - 0.7 x age' },
          { path: 'fox', format: 'int', label: 'Older rule, 220 - age (for comparison)' },
          { path: 'reserve', format: 'int', label: 'Heart rate reserve (bpm)' },
        ],
        table: { path: 'table', columns: [
          { path: 'zone', label: 'Zone', format: 'term' }, { path: 'pct', label: 'Share', format: 'text' },
          { path: 'fromMax', label: 'From (% of max)', format: 'int' }, { path: 'toMax', label: 'To (% of max)', format: 'int' },
          { path: 'fromHrr', label: 'From (Karvonen)', format: 'int' }, { path: 'toHrr', label: 'To (Karvonen)', format: 'int' },
        ] },
      },
      answer: 'At 50 the Tanaka formula estimates a maximum heart rate of 208 - 0.7 x 50 = 173 bpm (the older 220 - age rule gives 170). With a resting rate of 70 the heart rate reserve is 103 bpm, and the Karvonen moderate range (40 to 59% of reserve) is 111 to 131 bpm; by percentage of maximum, moderate intensity (64 to 76%) is 111 to 131 bpm too.',
      method: [
        'Maximum heart rate (HRmax) = 208 - 0.7 x age (Tanaka H, Monahan KD, Seals DR 2001, J Am Coll Cardiol 37:153 to 156), rounded to whole beats; 220 - age is shown for comparison only. A measured maximum replaces the estimate.',
        'Karvonen method (Karvonen MJ et al. 1957, Ann Med Exp Biol Fenn): target = resting rate + share x (HRmax - resting rate).',
        'Intensity ranges from the American College of Sports Medicine position stand (Garber CE et al. 2011, Med Sci Sports Exerc 43:1334 to 1359): moderate 64 to 76% of HRmax or 40 to 59% of reserve; vigorous 77 to 95% of HRmax or 60 to 89% of reserve. The five zones in 10 point steps from 50% are a common training convention.',
      ],
      limits: [
        GENERAL,
        'An age formula has a spread of about 10 bpm either way for one person. Beta blockers and some other medicines lower the heart rate, so the zones do not apply to people who take them.',
        'Talk to a doctor before starting hard exercise if you have a heart condition, high blood pressure, diabetes, chest pain, dizziness or breathlessness, or have been inactive for a long time. Stop and get medical help for chest pain, fainting or a racing heart that does not settle.',
      ],
      examples: [
        { id: 'age50', title: 'Age 50, resting 70 bpm', input: { age: 50, resting: 70, measuredMax: 0 } },
        { id: 'age30', title: 'Age 30, resting 58 bpm', input: { age: 30, resting: 58, measuredMax: 0 } },
        { id: 'measured', title: 'Age 40, resting 60, measured maximum 186', input: { age: 40, resting: 60, measuredMax: 186 } },
      ],
      cta: 'walkingTour', cta2: 'pulse', related: ['calories-burned-calculator', 'pace-calculator', 'walking-time-calculator'],
    }),

    base({
      id: 'HL010', slug: 'water-intake-calculator', fn: 'hlWater',
      name: 'Water Intake Calculator', line: 'Daily water from EFSA and US reference values',
      title: 'Water Intake Calculator: How Much Water a Day? | LIVDAR',
      description: 'See the daily total water reference for adults from EFSA (2.0 L women, 2.5 L men) and the US NASEM, the share from drinks and extra water for exercise.',
      h1: 'How much water should I drink a day?',
      intro: 'Pick the reference values and add any exercise. Total water includes the water in food, which gives about a fifth of it.',
      inputs: [
        sex(),
        f('reference', 'select', { label: 'Reference values', default: 'efsa', options: opts([['efsa', 'EFSA, European Food Safety Authority (2010)'], ['nasem', 'US National Academies (NASEM, 2004)']]) }),
        f('exerciseMin', 'integer', { label: 'Exercise today', suffix: 'minutes', default: 0, min: 0, max: 600 }),
        f('sweat', 'select', { label: 'Sweating during exercise', default: 'moderate', options: opts([
          ['light', 'Light: cool weather, easy pace (0.5 L an hour)'], ['moderate', 'Moderate (1.0 L an hour)'], ['heavy', 'Heavy: hot weather or hard effort (1.5 L an hour)'],
        ]) }),
      ],
      output: {
        headline: { path: 'total', format: 'litres', label: 'Total water a day, drinks and food' },
        stats: [
          { path: 'drinks', format: 'litres', label: 'From drinks (about 80%, plus exercise)' },
          { path: 'glasses', format: 'num1', label: 'Glasses of 250 mL from drinks' },
          { path: 'cups', format: 'num1', label: 'US cups of 8 fl oz from drinks' },
          { path: 'flOz', format: 'int', label: 'US fluid ounces from drinks' },
          { path: 'food', format: 'litres', label: 'From food (about 20%)' },
          { path: 'exercise', format: 'litres', label: 'Extra for exercise' },
          { path: 'other', format: 'litres', label: 'Total water under the other reference, same exercise' },
        ],
      },
      answer: 'EFSA sets an adequate intake of total water of 2.0 litres a day for adult women and 2.5 litres for men, from drinks and food. About 80% comes from drinks, so a woman needs about 1.6 litres of drinks, 6.4 glasses of 250 mL. The US NASEM values are higher: 2.7 L for women and 3.7 L for men. A man exercising for an hour with moderate sweating adds about 1 litre: 3.5 L in total, 3.0 L from drinks.',
      method: [
        'EFSA Panel on Dietetic Products, Nutrition and Allergies (2010), Scientific Opinion on Dietary Reference Values for water, EFSA Journal 8(3):1459: adequate intake of total water 2.0 L a day for women and 2.5 L for men, adults including older adults, in moderate temperatures and activity.',
        'Institute of Medicine (now NASEM) 2004, Dietary Reference Intakes for Water, Potassium, Sodium, Chloride, and Sulfate: adequate intake of total water 2.7 L for women and 3.7 L for men aged 19 and over, about 80% of it from drinks.',
        'Drinks = total x 0.8; food = total x 0.2 (EFSA gives 20 to 30% from food). Exercise extra = sweat rate x hours, added to drinks. The sweat rates offered are general guidance within the 0.4 to 1.8 L an hour range reported by the ACSM position stand on exercise and fluid replacement (Sawka MN et al. 2007, Med Sci Sports Exerc 39:377 to 390).',
        'A glass is 250 mL; a US cup is 8 US fl oz (236.6 mL); 1 US fl oz = 29.5735 mL.',
      ],
      limits: [
        GENERAL,
        'Reference values for healthy adults in moderate conditions, not a personal prescription: needs rise in heat, at altitude, with fever, vomiting or diarrhoea, and in pregnancy or breastfeeding. Thirst and pale yellow urine are practical guides for most healthy people.',
        'People with heart, kidney or liver disease, or told to limit fluids, should follow their doctor\'s advice. Drinking very large amounts quickly can be dangerous. See a doctor for persistent thirst, very dark urine, dizziness or confusion.',
      ],
      examples: [
        { id: 'woman', title: 'Woman, EFSA, no exercise', input: { sex: 'female', reference: 'efsa', exerciseMin: 0, sweat: 'moderate' } },
        { id: 'man-run', title: 'Man, EFSA, 60 minutes of exercise', input: { sex: 'male', reference: 'efsa', exerciseMin: 60, sweat: 'moderate' } },
        { id: 'nasem-hot', title: 'Woman, NASEM, 45 minutes in the heat', input: { sex: 'female', reference: 'nasem', exerciseMin: 45, sweat: 'heavy' } },
      ],
      cta: 'walkingTour', cta2: 'pulse', related: ['feels-like-temperature-calculator', 'hiking-time-calculator', 'calories-burned-calculator'],
    }),

    base({
      id: 'HL011', slug: 'calories-burned-calculator', fn: 'hlCaloriesBurned',
      name: 'Calories Burned Calculator', line: 'Energy used by 29 activities, MET method',
      title: 'Calories Burned Calculator: Walking, Running and More | LIVDAR',
      description: 'Estimate the calories burned by walking, running, cycling, swimming and 25 other activities from your weight and the time, with 2024 Compendium MET values.',
      h1: 'Calories burned calculator',
      intro: 'Pick an activity, enter your weight and the minutes. The table compares every activity for the same weight and time.',
      terms: { ...ACTIVITY_TERMS },
      inputs: [
        units({ weight: 70 }, { weight: 154 }), weight(70),
        f('activity', 'select', { label: 'Activity', default: 'walk35', options: opts(Object.entries(ACTIVITY_TERMS)) }),
        f('minutes', 'number', { label: 'Time', suffix: 'minutes', default: 30, min: 1, max: 600 }),
      ],
      output: {
        headline: { path: 'kcal', format: 'int', label: 'Energy used (kcal)' },
        stats: [
          { path: 'net', format: 'int', label: 'Above resting (kcal)' },
          { path: 'kj', format: 'int', label: 'Energy used (kJ)' },
          { path: 'perHour', format: 'int', label: 'kcal per hour at this weight' },
          { path: 'met', format: 'num1', label: 'MET value' },
          { path: 'code', format: 'text', label: '2024 Compendium code' },
        ],
        table: { path: 'table', columns: [{ path: 'activity', label: 'Activity', format: 'term' }, { path: 'code', label: 'Code', format: 'text' }, { path: 'met', label: 'MET', format: 'num1' }, { path: 'kcal', label: 'kcal', format: 'int' }] },
      },
      answer: 'Calories burned = MET x weight in kg x hours. Brisk walking at 3.5 to 3.9 mph is 4.8 MET (Compendium code 17200), so 30 minutes at 70 kg uses 4.8 x 70 x 0.5 = 168 kcal. Running at 6 mph (9.3 MET) for 45 minutes at 180 lb (81.6 kg) uses about 569 kcal, of which about 508 kcal is above resting.',
      method: [
        'Energy (kcal) = MET x body weight in kg x time in hours, taking 1 MET as about 1 kcal per kg per hour (resting energy use; the Compendium defines 1 MET as 3.5 mL of oxygen per kg per minute).',
        'MET values and activity codes: 2024 Adult Compendium of Physical Activities (Herrmann SD, Willis EA, Ainsworth BE et al. 2024, J Sport Health Sci 13:6 to 12; pacompendium.com), adults aged 19 to 59.',
        'Above resting = (MET - 1) x kg x hours, the energy the activity adds to what you would use sitting still. 1 kcal = 4.184 kJ; 1 lb = 0.45359237 kg.',
      ],
      limits: [
        GENERAL,
        'Estimates for an average adult: fitness, body composition, technique, terrain, wind and heat change the real figure by a wide margin. Fitness trackers estimate differently. Adults over 60 have their own Compendium with other values.',
        'Not a guide for eating or for "earning" food. ' + EATING,
        'Talk to a doctor before starting hard exercise with a heart, lung or joint condition or after a long inactive period, and stop for chest pain, dizziness or unusual breathlessness.',
      ],
      examples: [
        { id: 'walk', title: '30 minutes brisk walking at 70 kg', input: { units: 'metric', weight: 70, activity: 'walk35', minutes: 30 } },
        { id: 'run-us', title: '45 minutes running at 6 mph, 180 lb', input: { units: 'us', weight: 180, activity: 'run6', minutes: 45 } },
        { id: 'swim', title: '60 minutes slow freestyle laps at 65 kg', input: { units: 'metric', weight: 65, activity: 'swimSlow', minutes: 60 } },
      ],
      cta: 'walkingTour', cta2: 'pulse', related: ['tdee-calculator', 'steps-to-miles-converter', 'pace-calculator', 'walking-time-calculator'],
    }),

    base({
      id: 'HL012', slug: 'body-surface-area-calculator', fn: 'hlBodySurface',
      name: 'Body Surface Area Calculator', line: 'BSA by Mosteller, Du Bois and Haycock',
      title: 'Body Surface Area Calculator: Mosteller, Du Bois, Haycock | LIVDAR',
      description: 'Work out body surface area in square metres from height and weight with the Mosteller, Du Bois and Haycock formulas, in metric or US units.',
      h1: 'Body surface area (BSA) calculator',
      intro: 'Enter height and weight. Three published formulas are shown side by side for information.',
      inputs: [units({ height: 170, weight: 70 }, { height: 67, weight: 154 }), height(170), weight(70)],
      output: {
        headline: { path: 'mosteller', format: 'qty', label: 'Body surface area, Mosteller' },
        stats: [
          { path: 'dubois', format: 'qty', label: 'Du Bois and Du Bois' },
          { path: 'haycock', format: 'qty', label: 'Haycock' },
          { path: 'ft2', format: 'qty', label: 'Mosteller in square feet' },
          { path: 'height', format: 'text', label: 'Height used' },
        ],
      },
      answer: 'The Mosteller formula gives body surface area as the square root of height in cm x weight in kg / 3600. At 170 cm and 70 kg that is √(170 x 70 / 3600) = 1.82 m² (19.6 ft²). The Du Bois formula gives 1.81 m² and the Haycock formula 1.83 m², so the three agree closely for an average adult.',
      method: [
        'Mosteller RD (1987, N Engl J Med 317:1098): BSA = √(height in cm x weight in kg / 3600).',
        'Du Bois D, Du Bois EF (1916, Arch Intern Med 17:863 to 871): BSA = 0.007184 x weight^0.425 x height^0.725.',
        'Haycock GB, Schwartz GJ, Wisotsky DH (1978, J Pediatr 93:62 to 66): BSA = 0.024265 x weight^0.5378 x height^0.3964 (weight in kg, height in cm). Results in m², rounded to 2 decimals; 1 ft² = 0.09290304 m².',
      ],
      limits: [
        GENERAL,
        'For information only. Never use this result to work out a medicine dose: doses based on body surface area are set and checked by the prescribing doctor and the pharmacist with clinical measurements.',
        'The formulas differ most for very small, very tall or very heavy bodies. Ask your doctor or pharmacist about any figure used in your care.',
      ],
      examples: [
        { id: 'metric', title: '170 cm and 70 kg', input: { units: 'metric', height: 170, weight: 70 } },
        { id: 'us', title: '72 in and 200 lb', input: { units: 'us', height: 72, weight: 200 } },
      ],
      cta: 'walkingTour', cta2: 'areas', related: ['bmi-calculator', 'cm-to-feet', 'kg-to-lbs'],
    }),
  ];
}

export const ART = {
  'bmi-calculator': ['height and weight measured together', 'a simple bathroom scale, a wall height measure with blank marks and a soft tape measure'],
  'bmr-calculator': ['the energy the body uses at rest', 'a person shaped figure resting on a sofa with a small glowing ember inside, a pillow and a cup of tea'],
  'tdee-calculator': ['daily energy from rest and activity', 'a bowl of food, a pair of trainers, a desk chair and a small gauge with a blank dial'],
  'body-fat-calculator': ['measuring body shape with a tape', 'a coiled soft tape measure, a notebook with blank lines and a small mirror'],
  'ideal-weight-calculator': ['comparing reference weights', 'a balance scale with four small blank weights, a height measure and a ruler'],
  'due-date-calculator': ['counting the weeks to a due date', 'a desk calendar with blank pages, a small baby rattle, a pacifier and a ribbon'],
  'ovulation-calculator': ['planning dates across a monthly cycle', 'a round calendar wheel with blank segments, a small flower and a pencil'],
  'pregnancy-week-calculator': ['weeks of a pregnancy on a calendar', 'a row of small blank calendar cards, a knitted baby sock and a little heart shaped cushion'],
  'target-heart-rate-calculator': ['heart rate zones during exercise', 'a heart shape, a sports watch with a blank face, running shoes and a water bottle'],
  'water-intake-calculator': ['daily water from drinks and food', 'a glass of water, a reusable bottle, a slice of cucumber and an orange'],
  'calories-burned-calculator': ['energy used by different activities', 'running shoes, a bicycle helmet, swimming goggles, a yoga mat and a small flame'],
  'body-surface-area-calculator': ['the outer surface of a body', 'a simple wooden artist mannequin standing on a block beside a soft tape measure'],
};
