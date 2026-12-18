// Regression tests for the holiday entitlement domain review
// (docs/seo-microtools/HOLIDAY_ENTITLEMENT_REVIEW.md). One block per
// jurisdiction; each case names the rule and the source row it checks. A
// failing case means the engine no longer follows the reviewed rule: update
// the review before changing the expected value.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { holidayEntitlement as h } from '../lib/tools-engine/engines/batch13.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { checkTool } from '../lib/tools-engine/quality-gate.js';

const days = (input) => h(input).values.days;

test('UK: 5.6 weeks, 28 day cap, part time, part year to the half day (gov.uk)', () => {
  assert.equal(days({ country: 'uk', daysPerWeek: 5 }), 28, '5.6 x 5');
  assert.equal(days({ country: 'uk', daysPerWeek: 3 }), 16.8, 'gov.uk: 3 days a week gives 16.8');
  assert.equal(days({ country: 'uk', daysPerWeek: 4 }), 22.4, 'nidirect: 4 days a week gives 22.4');
  assert.equal(days({ country: 'uk', daysPerWeek: 6 }), 28, 'capped at 28');
  assert.equal(days({ country: 'uk', daysPerWeek: 5, months: 1 }), 2.5, 'gov.uk: 28 / 12 = 2.33, rounded up to the half day');
  assert.equal(days({ country: 'uk', daysPerWeek: 5, months: 6 }), 14);
  assert.equal(days({ country: 'uk', daysPerWeek: 3, months: 5 }), 7, '16.8 x 5 / 12 = 7.0');
  assert.equal(days({ country: 'uk', daysPerWeek: 5, contractDays: 33 }), 33, 'a contract can give more');
});

test('Germany: BUrlG 3 minimum and 5 part year (full leave from 7 months)', () => {
  assert.equal(days({ country: 'de', daysPerWeek: 6 }), 24, '24 Werktage on a 6 day week');
  assert.equal(days({ country: 'de', daysPerWeek: 5 }), 20, '20 on a 5 day week');
  assert.equal(days({ country: 'de', daysPerWeek: 3 }), 12, 'part time: 24 x 3 / 6');
  assert.equal(days({ country: 'de', daysPerWeek: 5, months: 7 }), 20, 'waiting period ends in the year: full leave');
  assert.equal(days({ country: 'de', daysPerWeek: 5, months: 11 }), 20);
  assert.equal(days({ country: 'de', daysPerWeek: 5, months: 6 }), 10, '5 (1) a: 1/12 a full month');
  assert.equal(days({ country: 'de', daysPerWeek: 5, months: 4 }), 7, '5 (2): 6.67 rounds up');
  assert.equal(days({ country: 'de', daysPerWeek: 5, months: 5 }), 8.3, 'a fraction under half a day is not rounded down');
  assert.equal(days({ country: 'de', daysPerWeek: 4, months: 3 }), 4, '16 x 3 / 12 = 4');
});

test('France: 2.5 jours ouvrables a month, 30 at most, rounded up; part time the same (service-public.gouv.fr F2258)', () => {
  assert.equal(days({ country: 'fr' }), 30);
  assert.equal(h({ country: 'fr' }).values.ouvres, 25, '30 ouvrables = 25 ouvrés');
  assert.equal(days({ country: 'fr', months: 5 }), 13, 'F2258 example: 12.5 rounds to 13');
  assert.equal(days({ country: 'fr', months: 7 }), 18);
  assert.equal(h({ country: 'fr', months: 7 }).values.ouvres, 15, 'ouvrés never below the ouvrables share');
  assert.equal(days({ country: 'fr', daysPerWeek: 3 }), 30, 'part time: same entitlement as full time');
  assert.equal(days({ country: 'fr', fullTimePct: 50 }), 30);
});

test('Spain: at least 30 calendar days (ET art. 38.1); part time the same (art. 12.4.d)', () => {
  assert.equal(days({ country: 'es' }), 30);
  assert.equal(days({ country: 'es', daysPerWeek: 3 }), 30, 'calendar days do not depend on the work pattern');
  assert.equal(days({ country: 'es', months: 6 }), 15, 'part year pro rata: practice, not in art. 38');
  assert.equal(days({ country: 'es', months: 7 }), 17.5);
  assert.equal(h({ country: 'es' }).values.workingDays, 21.4, '30 x 5 / 7, an approximation');
  assert.match(h({ country: 'es' }).assumptions[0], /about 21 working days on a five day week/, 'the note matches the 21.4 working days shown');
});

test('Poland: 20 or 26 days, part time and part year rounded up (Kodeks pracy 154, 155 1; not re-verified)', () => {
  assert.equal(days({ country: 'pl', plYears: 9 }), 20);
  assert.equal(days({ country: 'pl', plYears: 10 }), 26);
  assert.equal(days({ country: 'pl', plYears: 4, fullTimePct: 50 }), 10, 'half time of 20');
  assert.equal(days({ country: 'pl', plYears: 12, fullTimePct: 75 }), 20, '19.5 rounds up');
  assert.equal(h({ country: 'pl', plYears: 12, fullTimePct: 75 }).values.fullYear, 20, 'the full year follows the part time share');
  assert.equal(days({ country: 'pl', plYears: 4, months: 7 }), 12, '20 x 7 / 12 = 11.67 rounds up');
  assert.equal(days({ country: 'pl', plYears: 10, months: 1 }), 3, '26 / 12 = 2.17 rounds up');
});

test('the tool stays HOLD and regulated until a qualified legal review is recorded', () => {
  const t = engineToolBySlug('holiday-entitlement-calculator');
  assert.equal(t.status, 'HOLD');
  assert.equal(t.riskClass, 'regulated');
  assert.notEqual(t.domainReview, true, 'a technical source review is not a legal review');
  assert.equal(t.technicalReview, 'docs/seo-microtools/HOLIDAY_ENTITLEMENT_REVIEW.md');
  const r = checkTool(t);
  const failed = (r.checks || r).filter((c) => !c.pass).map((c) => c.id);
  assert.ok(failed.includes('risk.reviewed'), 'risk.reviewed fails until the legal review');
});
