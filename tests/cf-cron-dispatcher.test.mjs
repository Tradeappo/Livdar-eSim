import test from 'node:test';
import assert from 'node:assert/strict';
import { matches, dueJobs, parseField } from '../cloudflare/cron-dispatcher/src/index.js';

const at = (iso) => new Date(iso);

test('cron fields parse ranges, lists and steps', () => {
  assert.deepEqual([...parseField('1,4,7', 0, 23)], [1, 4, 7]);
  assert.deepEqual([...parseField('*/20', 0, 59)], [0, 20, 40]);
  assert.deepEqual([...parseField('5/30', 0, 59)], [5, 35]);
  assert.deepEqual([...parseField('1-3', 1, 31)], [1, 2, 3]);
  assert.throws(() => parseField('61', 0, 59));
});

test('schedules used by the portfolio match the right minutes (UTC)', () => {
  assert.ok(matches('17 * * * *', at('2026-12-17T09:17:00Z')));
  assert.ok(!matches('17 * * * *', at('2026-12-17T09:18:00Z')));
  assert.ok(matches('0 8 * * *', at('2026-12-17T08:00:00Z')));
  assert.ok(!matches('0 8 * * *', at('2026-12-17T20:00:00Z')));
  assert.ok(matches('11 1,4,7,10,13,16,19,22 * * *', at('2026-12-17T22:11:00Z')));
  assert.ok(!matches('11 1,4,7,10,13,16,19,22 * * *', at('2026-12-17T23:11:00Z')));
});

test('day-of-month and day-of-week: either matches when both are restricted', () => {
  // 2026-12-17 is a Thursday (4).
  assert.ok(matches('0 0 1 * 4', at('2026-12-17T00:00:00Z')));
  assert.ok(matches('0 0 17 * 1', at('2026-12-17T00:00:00Z')));
  assert.ok(!matches('0 0 * * 1', at('2026-12-17T00:00:00Z')));
  assert.ok(matches('0 0 * * 7', at('2026-12-20T00:00:00Z')));
});

test('invalid schedules are skipped, not thrown', () => {
  const jobs = [{ name: 'a', schedule: 'bad' }, { name: 'b', schedule: '* * * * *' }];
  assert.deepEqual(dueJobs(jobs, at('2026-12-17T10:00:00Z')).map((j) => j.name), ['b']);
});
