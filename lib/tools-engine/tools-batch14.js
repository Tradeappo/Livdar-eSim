// Batch 14 of the Universal Tools Engine registry: the last Round C
// candidates that need no external data (2026-12-18). Ids continue the K
// prefix. The measured evidence is in the private seo-data repository; no
// figure is repeated here (this repository is public). Every entry is HOLD
// until the owner approves it.

import { schemaField as f } from './core.js';
import { KIDS_SIZES } from './engines/batch14.js';
import { MONEY_MAX } from './families/money-max.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const base = (o) => ({
  status: 'HOLD', researchDecision: 'DISCOVERY_2026_12_18_C_MEASURED', riskClass: 'low', batch: 14,
  engineId: 'EVERYDAY', sourceIds: [], sources: [],
  ...o,
});

export function batch14Tools(currency) {
  return [
    base({
      id: 'K0021', category: 'everyday', family: 'shopping', slug: 'kids-clothing-size-chart', fn: 'kidsClothingSize',
      name: 'Kids Clothing Size Chart', line: 'EU children\'s size from height, with the usual age',
      title: 'Kids Clothing Size Chart by Height and Age (EU sizes) | LIVDAR',
      description: 'Find a child\'s EU clothing size from their height in cm or inches, from size 50 for newborns to 176, with the usual age for each size and an option for growing room.',
      h1: 'Kids clothing size chart',
      intro: 'Measure your child\'s height without shoes and enter it.',
      terms: Object.fromEntries(KIDS_SIZES.map(([s, a]) => ['a' + s, a])),
      inputs: [
        f('unit', 'select', { label: 'Height in', default: 'cm', options: opts([['cm', 'centimetres'], ['in', 'inches']]) }),
        f('height', 'number', { label: 'Child\'s height', default: 95, min: 16, max: 180 }),
        f('room', 'select', { label: 'Growing room', default: 'none', options: opts([['none', 'Exact size'], ['one', 'One size up']]) }),
      ],
      output: {
        headline: { path: 'size', format: 'text', label: 'EU size' },
        stats: [{ path: 'age', format: 'term', label: 'Usual age for this size' }, { path: 'fits', format: 'text', label: 'Size that fits now' }, { path: 'cm', format: 'num1', label: 'Height (cm)' }, { path: 'inches', format: 'num1', label: 'Height (inches)' }],
        table: { path: 'table', columns: [{ path: 'size', label: 'Size', format: 'int' }, { path: 'to', label: 'Height up to (cm)', format: 'int' }, { path: 'age', label: 'Usual age', format: 'term' }] },
      },
      answer: 'European children\'s clothes are sized by height: the size is the child\'s height in centimetres, in steps of 6 cm. A child 95 cm tall wears size 98, which fits up to 98 cm and is usually worn at about 2 to 3 years; size 116 is usually 5 to 6 years and 140 about 9 to 10 years. Between two sizes, or for a growing child, take the next size up.',
      method: ['Size = the smallest EU size (50, 56, 62 ... 176, every 6 cm) at or above the child\'s height (EN 13402 labels children\'s clothes by body height).', 'Inches are converted at 2.54 cm. Growing room moves one size up.'],
      limits: ['The usual age is an orientation only: children of the same age can differ by several sizes, so measure.', 'The UK labels children\'s clothes by age and the US uses sizes such as 2T, 3T and 4T; these do not map exactly to EU sizes and vary by brand.'],
      examples: [{ id: 'cm95', title: 'A child 95 cm tall', input: { unit: 'cm', height: 95, room: 'none' } }, { id: 'in48', title: '48 inches, with growing room', input: { unit: 'in', height: 48, room: 'one' } }],
      cta: 'move', cta2: 'pulse', related: ['shoe-size-converter', 'glove-size-chart', 'hat-size-calculator'],
    }),
    base({
      id: 'K0022', category: 'finance', family: 'money', slug: 'emergency-fund-calculator', fn: 'emergencyFund', simulation: true,
      name: 'Emergency Fund Calculator', line: 'How much to keep for 3 to 12 months of essential costs',
      title: 'Emergency Fund Calculator: How Much Should You Save? | LIVDAR',
      description: 'Work out your emergency fund target from your essential monthly costs and the months of cover you want, how far your savings go and how long it takes to reach it.',
      h1: 'Emergency fund calculator',
      intro: 'Enter what you must pay each month if your income stops, and the months you want covered.',
      inputs: [
        f('expenses', 'number', { label: 'Essential costs a month', default: 2000, min: 1, max: MONEY_MAX }),
        f('months', 'integer', { label: 'Months of cover', default: 6, min: 1, max: 24 }),
        f('saved', 'number', { label: 'Already saved', default: 3000, min: 0, max: MONEY_MAX }),
        f('monthlySaving', 'number', { label: 'You can save a month', default: 300, min: 0, max: MONEY_MAX }),
        currency(),
      ],
      output: {
        headline: { path: 'target', format: 'money', label: 'Emergency fund target' },
        stats: [{ path: 'gap', format: 'money', label: 'Still to save' }, { path: 'monthsToGoal', format: 'int', label: 'Months to reach it' }, { path: 'covered', format: 'num1', label: 'Months your savings cover now' }, { path: 'coveredPct', format: 'pct', label: 'Of the target saved' }],
        table: { path: 'steps', columns: [{ path: 'months', label: 'Months of cover', format: 'int' }, { path: 'amount', label: 'Target', format: 'money' }, { path: 'gap', label: 'Still to save', format: 'money' }] },
      },
      answer: 'An emergency fund is usually 3 to 6 months of essential costs: rent or mortgage, food, utilities, transport, insurance and minimum debt payments. With essential costs of 2,000 a month, 6 months is 12,000; with 3,000 saved and 300 put aside each month, the gap of 9,000 takes 30 months. Self employed people, single earners and anyone moving abroad often aim for 6 to 12 months.',
      method: ['Target = essential monthly costs x months of cover.', 'Still to save = target minus what is saved; months to reach it = that gap / the monthly saving, rounded up.'],
      limits: ['Count only essential costs, not your full spending; add a buffer for known large bills.', 'Keep the fund easy to reach and safe from market swings; this is a planning aid, not financial advice.'],
      examples: [{ id: 'six-months', title: '2,000 a month, 6 months of cover', input: { expenses: 2000, months: 6, saved: 3000, monthlySaving: 300 } }, { id: 'move-abroad', title: 'Moving abroad: 12 months of cover', input: { expenses: 1500, months: 12, saved: 5000, monthlySaving: 500 } }],
      cta: 'move', cta2: 'work', related: ['savings-goal-calculator', 'net-worth-calculator', 'relocation-budget-calculator'],
    }),
  ];
}
