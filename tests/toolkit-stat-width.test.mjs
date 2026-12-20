// Result tiles: a value with a long run without a space takes the whole row
// (lib/toolkit/stat-width.js, found by the visual sweep at 390 px).
import test from 'node:test';
import assert from 'node:assert/strict';
import { wideValue } from '../lib/toolkit/stat-width.js';

test('long unbroken values get the whole row, short and spaced ones do not', () => {
  assert.equal(wideValue('US$120,000,000.00'), true);
  assert.equal(wideValue('11000000.10101000.00000001.00001010'), true);
  assert.equal(wideValue('10,800,000,000,000,000 pC'), true);
  assert.equal(wideValue('€1,234.56'), false);
  assert.equal(wideValue('10:00 Sun 20 Dec 2026 (UTC+00:00)'), false);
  assert.equal(wideValue('Counts as passed (5 points or more)'), false);
  assert.equal(wideValue(1234567890123), true);
  assert.equal(wideValue(null), false);
});
