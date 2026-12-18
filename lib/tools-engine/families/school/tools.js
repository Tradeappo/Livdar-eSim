// Family school: tool definitions (owned by its builder).
// Grades for students at home and abroad: a weighted grade average with the US
// letter grade, the score needed on a final exam, and the formula based
// equivalent between German grades and a US GPA (modified Bavarian formula).
// HOLD until the owner approves them.

import { schemaField as f } from '../../core.js';
import { SC_MAX_ITEMS } from './engines.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const base = (o) => ({
  category: 'everyday', family: 'education', engineId: 'EVERYDAY', status: 'HOLD',
  researchDecision: 'DISCOVERY_2026_12_18_E_COMPETITOR_PAGES', riskClass: 'low', batch: 16,
  sourceIds: [], sources: [],
  ...o,
});

const ITEM_LABELS = [
  ['homework', 'Homework'], ['quiz', 'Quizzes'], ['test', 'Tests'], ['midterm', 'Midterm'], ['final', 'Final exam'],
  ['project', 'Project'], ['essay', 'Essay or paper'], ['lab', 'Lab'], ['participation', 'Participation'], ['other', 'Other'],
];
const LETTER_TERMS = {
  A: 'A (90% and above)', B: 'B (80% to under 90%)', C: 'C (70% to under 80%)', D: 'D (60% to under 70%)', F: 'F (under 60%)',
};
const item = (label, score, weight) => ({ label, score, weight });

export function TOOLS() {
  return [
    base({
      id: 'SC001', slug: 'grade-calculator', fn: 'scWeightedGrade',
      name: 'Grade Calculator', line: 'Weighted average of assignments and its letter grade',
      title: 'Grade Calculator: Weighted Average and Letter Grade | LIVDAR',
      description: 'Work out your weighted course grade from the scores and weights of assignments, tests and exams, with the US letter grade and what each part adds.',
      h1: 'Grade calculator',
      intro: 'Add a row for each assignment or grade category with your score and its weight in the course.',
      terms: {
        ...Object.fromEntries(ITEM_LABELS),
        ...LETTER_TERMS,
        complete: 'They add up to 100%',
        rescaled: 'They do not add up to 100%: divided by their total',
      },
      inputs: [
        f('items', 'list', {
          label: 'Assignments or categories', minItems: 1, maxItems: SC_MAX_ITEMS,
          default: [item('homework', 92, 20), item('quiz', 85, 20), item('midterm', 78, 25), item('final', 88, 35)],
          item: [
            f('label', 'select', { label: 'Assignment or category', options: opts(ITEM_LABELS) }),
            f('score', 'number', { label: 'Score', suffix: '%', min: 0, max: 150, step: 0.1 }),
            f('weight', 'number', { label: 'Weight', suffix: '%', min: 0, max: 100, step: 0.1 }),
          ],
        }),
      ],
      output: {
        headline: { path: 'average', format: 'pct', label: 'Weighted grade' },
        stats: [
          { path: 'letter', format: 'term', label: 'Letter grade (US 10 point scale)' },
          { path: 'toNext', format: 'num2', label: 'Percentage points to the next letter' },
          { path: 'weightsTotal', format: 'pct', label: 'Weights entered' },
          { path: 'weights', format: 'term', label: 'Weights' },
        ],
        table: { path: 'rows', columns: [
          { path: 'label', label: 'Assignment or category', format: 'term' }, { path: 'score', label: 'Score', format: 'pct' },
          { path: 'weight', label: 'Weight entered', format: 'pct' }, { path: 'share', label: 'Share of the grade', format: 'pct' },
          { path: 'points', label: 'Points it adds', format: 'num2' },
        ] },
      },
      answer: 'A weighted grade multiplies each score by its weight and divides by the total weight. Homework at 92% (weight 20%), quizzes at 85% (20%), a midterm at 78% (25%) and a final at 88% (35%) give 18.4 + 17 + 19.5 + 30.8 = 85.7%, a B on the common US scale (A from 90%, B from 80%, C from 70%, D from 60%, F below 60%), 4.3 points short of an A.',
      method: [
        'Weighted grade = sum(score x weight) / sum(weights). When the weights add up to 100% this is the plain sum of score x weight / 100; otherwise each weight is divided by their total, so weights of 1, 1 and 2 or points per category work too.',
        'Share of the grade = weight / sum(weights); points it adds = score x share.',
        'Letter grade on the common US 10 point scale: A 90% and above, B 80%, C 70%, D 60%, F under 60%. Points to the next letter = the next cutoff minus the weighted grade.',
      ],
      limits: [
        'Schools set their own scales: many add plus and minus grades (for example B+ from 87%), some use 93% for an A, and grading outside the US works differently. Check your syllabus.',
        'Each score is a percentage of its part. If a category is graded in points, enter the points earned divided by the points possible; dropped scores and curves are not applied.',
      ],
      examples: [
        { id: 'syllabus', title: 'Homework, quizzes, midterm and final', input: { items: [item('homework', 92, 20), item('quiz', 85, 20), item('midterm', 78, 25), item('final', 88, 35)] } },
        { id: 'partial', title: 'Mid term: only 70% of the weight graded so far', input: { items: [item('homework', 95, 10), item('test', 82, 40), item('project', 90, 20)] } },
        { id: 'equal', title: 'Three tests that count the same', input: { items: [item('test', 94, 1), item('test', 88, 1), item('test', 97, 1)] } },
      ],
      cta: 'work', cta2: 'areas', related: ['final-grade-calculator', 'gpa-calculator', 'german-grade-to-gpa-converter', 'study-abroad-budget-calculator'],
    }),
    base({
      id: 'SC002', slug: 'final-grade-calculator', fn: 'scFinalGrade',
      name: 'Final Grade Calculator', line: 'What you need on the final to reach your target grade',
      title: 'Final Grade Calculator: What Do I Need on My Final? | LIVDAR',
      description: 'Find the score you need on the final exam to reach a target course grade, from your current grade and the weight of the final, for every letter grade.',
      h1: 'Final grade calculator',
      intro: 'Enter your grade so far, how much the final counts and the course grade you want.',
      terms: {
        ...LETTER_TERMS,
        possible: 'Reachable',
        impossible: 'Not reachable: more than 100% needed',
        secured: 'Already secured: any score on the final reaches it',
      },
      inputs: [
        f('current', 'number', { label: 'Current grade', suffix: '%', default: 84, min: 0, max: 150, step: 0.1 }),
        f('finalWeight', 'number', { label: 'The final counts for', suffix: '% of the course grade', default: 25, exclusiveMin: 0, max: 100, step: 0.1 }),
        f('target', 'number', { label: 'Course grade you want', suffix: '%', default: 85, min: 0, max: 150, step: 0.1 }),
      ],
      output: {
        headline: { path: 'needed', format: 'pct', label: 'Score needed on the final' },
        stats: [
          { path: 'status', format: 'term', label: 'Target' },
          { path: 'withPerfect', format: 'pct', label: 'Course grade with 100% on the final' },
          { path: 'withZero', format: 'pct', label: 'Course grade with 0% on the final' },
        ],
        table: { path: 'table', columns: [
          { path: 'target', label: 'Course grade', format: 'pctInt' }, { path: 'letter', label: 'Letter', format: 'term' },
          { path: 'needed', label: 'Needed on the final', format: 'pct' }, { path: 'status', label: 'Target', format: 'term' },
        ] },
      },
      answer: 'Score needed on the final = (target - current grade x (1 - final weight)) / final weight. With 84% so far, a final worth 25% and a target of 85%: (85 - 84 x 0.75) / 0.25 = (85 - 63) / 0.25 = 88% on the final. A result above 100% cannot be reached without extra credit; when even 0% on the final reaches the target, it is already secured and 0% is shown.',
      method: [
        'Course grade = current grade x (1 - w) + final score x w, with w the weight of the final as a fraction (25% = 0.25).',
        'Solved for the final: needed = (target - current x (1 - w)) / w. The course grade with 100% on the final is current x (1 - w) + 100 x w; with 0% it is current x (1 - w).',
        'The table repeats the calculation for 90%, 80%, 70% and 60%, the lowest grades for an A, B, C and D on the common US 10 point scale.',
      ],
      limits: [
        'The current grade must already be the weighted grade of everything except the final; the grade calculator works it out. Assignments still to come before the final are not included.',
        'Some courses require a minimum score on the final to pass, drop the lowest score or curve the exam. Those rules are not applied: check your syllabus.',
      ],
      examples: [
        { id: 'b-plus', title: '84% now, final worth 25%, aiming for 85%', input: { current: 84, finalWeight: 25, target: 85 } },
        { id: 'out-of-reach', title: '72% now, final worth 20%, aiming for an A', input: { current: 72, finalWeight: 20, target: 90 } },
        { id: 'secured', title: '95% now, final worth 15%, need 80% to keep a scholarship', input: { current: 95, finalWeight: 15, target: 80 } },
      ],
      cta: 'work', cta2: 'areas', related: ['grade-calculator', 'gpa-calculator', 'german-grade-to-gpa-converter'],
    }),
    base({
      id: 'SC003', slug: 'german-grade-to-gpa-converter', fn: 'scGermanGpa',
      name: 'German Grade to GPA Converter', line: 'German grades to a US GPA and back, by the modified Bavarian formula',
      title: 'German Grade to GPA Converter: Bavarian Formula | LIVDAR',
      description: 'Convert a German grade (1.0 to 5.0) into a US GPA equivalent on the 4.0 scale, or a GPA into a German grade, with the modified Bavarian formula.',
      h1: 'German grade to GPA converter',
      intro: 'Pick the direction, then enter the German grade or the GPA. Other grading scales are under More options.',
      terms: {
        veryGood: 'Sehr gut (very good, 1.0 to 1.5)',
        good: 'Gut (good, 1.6 to 2.5)',
        satisfactory: 'Befriedigend (satisfactory, 2.6 to 3.5)',
        sufficient: 'Ausreichend (sufficient, 3.6 to 4.0)',
        fail: 'Nicht ausreichend (fail, above 4.0)',
        passed: 'Pass',
        failed: 'Fail',
      },
      inputs: [
        f('mode', 'select', { label: 'Convert', default: 'toGpa', options: opts([['toGpa', 'German grade to US GPA'], ['toGerman', 'US GPA to German grade']]) }),
        f('german', 'number', { label: 'German grade (1.0 best, 4.0 lowest pass)', default: 2.3, min: 1, max: 5, step: 0.1 }),
        f('gpa', 'number', { label: 'US GPA', default: 3.5, min: 0, max: 100, step: 0.01, crossCheck: true }),
        f('best', 'number', { label: 'Best grade on the other scale (Nmax)', default: 4, exclusiveMin: 0, max: 100, step: 0.1, advanced: true, crossCheck: true }),
        f('pass', 'number', { label: 'Lowest passing grade on the other scale (Nmin)', default: 1, min: 0, max: 100, step: 0.1, advanced: true, crossCheck: true }),
      ],
      output: {
        headline: { path: 'result', format: 'num2', label: 'Converted grade' },
        stats: [
          { path: 'german', format: 'num2', label: 'German grade entered' },
          { path: 'gpa', format: 'num2', label: 'US GPA entered' },
          { path: 'band', format: 'term', label: 'German grade band' },
          { path: 'status', format: 'term', label: 'Pass or fail' },
        ],
        table: { path: 'table', columns: [
          { path: 'german', label: 'German grade', format: 'num1f' }, { path: 'gpa', label: 'GPA equivalent', format: 'num2' },
          { path: 'band', label: 'Band', format: 'term' },
        ] },
      },
      answer: 'German universities convert foreign grades with the modified Bavarian formula: German grade = 1 + 3 x (Nmax - Nd) / (Nmax - Nmin). On the US 4.0 scale (Nmax 4.0, lowest pass Nmin 1.0) this is German grade = 5 - GPA, so in reverse GPA = 5 - German grade: a German 2.3 is a 2.7 GPA and a 3.5 GPA is a German 1.5. German grades above 4.0 are a fail and give 0. This is the formula based equivalent only.',
      method: [
        'Modified Bavarian formula: German grade = 1 + 3 x (Nmax - Nd) / (Nmax - Nmin), with Nmax the best grade of the other scale, Nmin its lowest passing grade and Nd the grade to convert.',
        'German to GPA inverts it: Nd = Nmax - (German grade - 1) x (Nmax - Nmin) / 3. With Nmax 4.0 and Nmin 1.0: GPA = 5 - German grade. A German grade above 4.0 is a fail and gives 0.',
        'A grade below Nmin has no passing German equivalent and is shown as 5.0 (fail). Bands: 1.0 to 1.5 sehr gut, 1.6 to 2.5 gut, 2.6 to 3.5 befriedigend, 3.6 to 4.0 ausreichend.',
      ],
      limits: [
        'This is the formula based equivalent only. Universities, admission offices and credential evaluators (WES and others) use their own methods and tables, and an official conversion can differ from this result.',
        'The formula assumes the grades between the best and the lowest pass are spread evenly. Some universities in Germany use other formulas or round the result in their own way; ask the one you apply to.',
      ],
      examples: [
        { id: 'german-23', title: 'German 2.3 to a US GPA', input: { mode: 'toGpa', german: 2.3 } },
        { id: 'gpa-35', title: 'US GPA 3.5 to a German grade', input: { mode: 'toGerman', gpa: 3.5 } },
        { id: 'scale-43', title: 'GPA 3.9 on a 4.3 scale to a German grade', input: { mode: 'toGerman', gpa: 3.9, best: 4.3, pass: 1 } },
      ],
      cta: 'work', cta2: 'areas', related: ['german-grade-points-converter', 'gpa-calculator', 'study-abroad-budget-calculator', 'grade-calculator'],
    }),
  ];
}

export const ART = {
  'grade-calculator': ['a weighted course grade built from assignments', 'a stack of graded papers, a small balance scale with notebooks of different sizes on each pan, a pencil and an apple on a desk'],
  'final-grade-calculator': ['the final exam that decides the course grade', 'an exam booklet on a desk with a pencil, a small hourglass, a stack of textbooks and a target with an arrow in the bullseye'],
  'german-grade-to-gpa-converter': ['converting German university grades for study abroad', 'two university diplomas with ribbons joined by a curved arrow, a graduation cap, a small globe and a suitcase'],
};
