// Result tiles: a value with a long run without a space takes the whole row
// (lib/toolkit/stat-width.js, found by the visual sweep at 390 px).
import test from 'node:test';
import assert from 'node:assert/strict';
import { wideValue, longestRun } from '../lib/toolkit/stat-width.js';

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

// An amount in a half-width tile wrapped inside the number ("US$90,000.0" and
// "0" on the next line, SIP and recurring deposit, 390 and 1280 px). The tile
// now sizes its value to the longest run without a space.
test('a tile sizes its value to the longest run without a space', async () => {
  const { longestRun } = await import('../lib/toolkit/stat-width.js');
  assert.equal(longestRun('US$90,000.00'), 12);
  assert.equal(longestRun('US$30,000.00'), 12);
  assert.equal(longestRun('10:00 Sun 20 Dec 2026'), 5);
  assert.equal(longestRun('€1,234.56'), 9);
  assert.equal(longestRun(1234567), 7);
  assert.equal(longestRun(null), 0);
  const { readFileSync } = await import('node:fs');
  const css = readFileSync(new URL('../app/toolkit.css', import.meta.url), 'utf8');
  const rule = css.match(/\n\.tk-stat-value \{[^}]*\}/)[0];
  // About 0.62 em a bold character: 155 / run characters of the tile width keeps the run on one line.
  assert.match(rule, /font-size: min\(1\.3rem, 14cqi, calc\(155cqi \/ var\(--tk-run, 1\)\)\)/);
  const ui = readFileSync(new URL('../components/toolkit/ui.jsx', import.meta.url), 'utf8');
  assert.match(ui, /'--tk-run': longestRun\(value\)/);
});

test('no-break spaces inside localized amounts do not count as breaks', () => {
  // fr and pl group digits with U+202F and put U+00A0 before the currency; de puts U+00A0 before it.
  assert.equal(longestRun('90\u202f000,00\u00a0$US'), 13);
  assert.equal(longestRun('90.000,00\u00a0$'), 11);
  assert.equal(longestRun('1\u00a0234,5 kWh'), 7);
  assert.equal(wideValue('90\u202f000,00\u00a0$US'), true);
  assert.equal(wideValue('US$90,000.00'), false);
});
