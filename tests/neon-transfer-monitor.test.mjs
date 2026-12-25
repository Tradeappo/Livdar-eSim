import test from 'node:test';
import assert from 'node:assert/strict';
import { assessProject, summarize, publicLine } from '../scripts/finops/neon-transfer-monitor.mjs';

const period = { consumption_period_start: '2030-03-01T00:00:00Z', consumption_period_end: '2030-04-01T00:00:00Z' };
const at = (day) => Date.parse(`2030-03-${String(day).padStart(2, '0')}T00:00:00Z`);

test('levels: used share and straight-line projection over the billing period', () => {
  const p = (bytes, day) => assessProject({ id: 'p', name: 'n', data_transfer_bytes: bytes, ...period }, { now: at(day) });
  assert.equal(p(0.5e9, 16).level, 'OK');                 // 10 % at mid-month, projects about 20 %
  assert.equal(p(2.2e9, 16).level, 'WARN');                // 44 % at mid-month projects past 80 %
  assert.equal(p(1.5e9, 4).level, 'ALERT');                // 30 % on day 4 projects past 100 %
  assert.equal(p(4.1e9, 30).level, 'ALERT');               // 82 % used
  assert.equal(p(4.8e9, 30).level, 'CRIT');                // 96 % used: suspension close
  assert.equal(p(5.4e9, 18).level, 'CRIT');                // over the cap
  assert.equal(p(0, 1).level, 'OK');
  assert.equal(p(1, 1).resetAt, '2030-04-01T00:00:00.000Z');
});

test('summary and public line carry levels and counts only, never names, ids or bytes', () => {
  const rows = [
    assessProject({ id: 'secret-id-1', name: 'secret-name', data_transfer_bytes: 4.9e9, ...period }, { now: at(20) }),
    assessProject({ id: 'secret-id-2', name: 'other-name', data_transfer_bytes: 1e6, ...period }, { now: at(20) }),
  ];
  const s = summarize(rows);
  assert.equal(s.worst, 'CRIT');
  assert.equal(s.alert, true);
  const line = publicLine(s);
  assert.equal(line, 'neon-transfer: 2 projects; OK 1, WARN 0, ALERT 0, CRIT 1; worst CRIT');
  assert.ok(!/secret|other-name|4\.9|490/.test(line));
  assert.equal(summarize([]).alert, false);
});

test('compute: CU-hours are checked with the same levels and the worse of the two limits wins', () => {
  const p = (cuHours, day, bytes = 0) => assessProject({ id: 'p', name: 'n', data_transfer_bytes: bytes, compute_time_seconds: cuHours * 3600, ...period }, { now: typeof day === 'number' ? at(day) : Date.parse(day) });
  // A job polling every 2 minutes keeps a 0.25 CU compute awake: about 6 CU-hours every 24 h.
  const poller = p(65.7, '2030-03-18T08:38:00Z'); // 65.7 CU-hours after 17.4 days
  assert.equal(poller.computeLevel, 'ALERT');           // projects past 100 CU-hours
  assert.equal(poller.transferLevel, 'OK');
  assert.equal(poller.level, 'ALERT');
  assert.ok(poller.computeLimitAt > '2030-03-25' && poller.computeLimitAt < '2030-03-31', poller.computeLimitAt);
  assert.equal(p(3.6, 18).level, 'OK');                  // a scale-to-zero app
  assert.equal(p(96, 30).computeLevel, 'CRIT');
  assert.equal(p(1, 18, 4.9e9).level, 'CRIT');           // transfer alone still decides
  assert.equal(p(1, 18).computeLimitAt, null);           // not reached this period
});
