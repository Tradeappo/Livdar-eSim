// December 2026 (package K): three regulated tools after a legal check of
// their display rules, and the end date of the statutory notice. Every
// expected value below is worked out by hand from the official text named
// next to it (weekdays from a calendar, day counts written out), not taken
// from the engine.
import test from 'node:test';
import assert from 'node:assert/strict';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { isShown } from '../lib/tools-engine/form-state.js';
import { ENGINE_SOURCES } from '../lib/tools-engine/sources.js';

const run = (slug, input = {}) => {
  const t = engineToolBySlug(slug);
  const r = runTool(t, { ...resolveDefaults(t, { today: '2026-12-27', localZone: 'UTC' }), ...input });
  assert.equal(r.ok, true, `${slug}: ${r.errorCode} ${r.field}`);
  return r.values;
};
const shown = (slug, name, input = {}) => {
  const t = engineToolBySlug(slug);
  const state = { ...resolveDefaults(t, { today: '2026-12-27', localZone: 'UTC' }), ...input };
  return isShown(t.inputs.find((f) => f.name === name), state);
};

// ---- notice-period-calculator ----------------------------------------------------------------------------------
// GOV.UK, read on 27 December 2026: "Your notice period usually runs from the start of the day after you
// handed your notice in" (Handing in your notice); "the date of your dismissal is the date at the end of your
// notice period", with one week given on 21 September 2026 ending on 28 September 2026 (Dismissal: your
// rights). So the last day is the day notice is given plus 7 days for each week, on the same weekday.
test('notice period: the last day of employment, from the day after notice is given', () => {
  const end = (start, given, by = 'employer') => run('notice-period-calculator', { start, given, by }).end;
  // The GOV.UK example: 11 full months of service, 1 week, Monday 21 to Monday 28 September 2026.
  assert.equal(end('2025-10-07', '2026-09-21'), '2026-09-28');
  // Default: 7 weeks = 49 days from Monday 11 January 2027. 11 + 49 = 60; 60 minus 31 (January) = 29;
  // February 2027 has 28 days, so 1 March 2027, a Monday.
  assert.equal(end('2019-02-01', '2027-01-11'), '2027-03-01');
  // Leap year: 4 full years from 15 January 2024 to Tuesday 1 February 2028, so 4 weeks = 28 days:
  // 1 + 28 = 29 February 2028, a Tuesday. The same notice a year earlier, given on Monday 1 February 2027
  // (3 full years, 3 weeks = 21 days), ends on Monday 22 February 2027.
  assert.equal(end('2024-01-15', '2028-02-01'), '2028-02-29');
  assert.equal(end('2024-01-15', '2027-02-01'), '2027-02-22');
  // Across 29 February: 2 full years from 5 January 2026, 2 weeks from Saturday 19 February 2028:
  // 19 + 14 = 33; 33 minus 29 = Saturday 4 March 2028. In 2027 the same dates end on Friday 5 March,
  // because February 2027 has 28 days (33 minus 28 = 5).
  assert.equal(end('2026-01-05', '2028-02-19'), '2028-03-04');
  assert.equal(end('2025-01-06', '2027-02-19'), '2027-03-05');
  // The 15th: an employee resigns on Friday 15 January 2027 and owes 1 week, so Friday 22 January 2027.
  assert.equal(end('2020-03-02', '2027-01-15', 'employee'), '2027-01-22');
  // A month end: 16 full years from 3 May 2010, notice on Sunday 31 January 2027 is capped at 12 weeks
  // = 84 days: 28 (to 28 February) + 31 (to 31 March) = 59, plus 25 = Sunday 25 April 2027.
  assert.equal(end('2010-05-03', '2027-01-31'), '2027-04-25');
  // Across the year end: 3 full years from 1 September 2024, 3 weeks from Wednesday 15 December 2027:
  // 15 + 21 = 36; 36 minus 31 = Wednesday 5 January 2028.
  assert.equal(end('2024-09-01', '2027-12-15'), '2028-01-05');
  // Under one month there is no statutory minimum, so no end date.
  assert.equal(end('2026-12-01', '2026-12-22'), null);
});

test('notice period: defaults and examples keep their figures; the page says how the end date is counted', () => {
  const d = run('notice-period-calculator');
  assert.deepEqual([d.weeks, d.days, d.years, d.service, d.rule, d.end], [7, 49, 7, [7, 11, 10], 'perYear', '2027-03-01']);
  const t = engineToolBySlug('notice-period-calculator');
  const ex = Object.fromEntries(t.examples.map((e) => [e.id, run('notice-period-calculator', e.input)]));
  assert.deepEqual([ex.fifteen.weeks, ex.fifteen.end], [12, '2027-04-05']); // 11 January + 84 days: 20 + 28 + 31 + 5
  assert.deepEqual([ex.resign.weeks, ex.resign.end], [1, '2027-01-18']);
  assert.equal(t.output.stats.find((s) => s.path === 'end').format, 'isoDateOrNone');
  assert.ok(t.sourceIds.includes('govUkNoticeEnd') && ENGINE_SOURCES.govUkNoticeEnd.commercialReuse);
  assert.ok(t.sources.some((s) => /read on 27 December 2026/.test(s.name) && /gov\.uk\/dismissal/.test(s.url)));
  assert.ok(t.method.some((m) => /day after the notice is given/.test(m)));
  assert.ok(!t.limits.some((l) => /No end date/.test(l)));
});
