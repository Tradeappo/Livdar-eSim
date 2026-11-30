import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { retireLot, assertLotId, lotCandidates } from '../scripts/atlas/registry.mjs';

// Synthetic lot and registry: nothing here reads or writes data/atlas/registry.json.
const lot = { id: 'lot-test', families: ['city-month'], locales: ['en'], cities: [111], airports: [] };
const entry = (state, lotId) => ({ state, lot: lotId, history: [{ state, on: '2026-01-01' }] });

test('retireLot retires the approved and published pages the lot owns', () => {
  const reg = { entries: {
    'city-month:en:111:01': entry('published', 'lot-test'),
    'city-month:en:111:02': entry('approved', 'lot-test'),
    'city-month:en:111:03': entry('retired', 'lot-test'),
    'city-month:en:111:04': entry('published', 'lot-other'),
    'city-month:en:222:01': entry('published', 'lot-test'),
  } };
  const retired = retireLot(reg, lot);
  assert.deepEqual(retired.sort(), ['city-month:en:111:01', 'city-month:en:111:02']);
  assert.equal(reg.entries['city-month:en:111:01'].state, 'retired');
  assert.equal(reg.entries['city-month:en:111:01'].history.at(-1).state, 'retired');
  assert.equal(reg.entries['city-month:en:111:02'].state, 'retired');
  // another lot's page and pages outside the lot are untouched
  assert.equal(reg.entries['city-month:en:111:04'].state, 'published');
  assert.equal(reg.entries['city-month:en:222:01'].state, 'published');
  // already retired: no new history row
  assert.equal(reg.entries['city-month:en:111:03'].history.length, 1);
});

test('retireLot is idempotent and tolerates missing entries', () => {
  const reg = { entries: { 'city-month:en:111:05': entry('published', 'lot-test') } };
  assert.equal(retireLot(reg, lot).length, 1);
  assert.equal(retireLot(reg, lot).length, 0);
  assert.equal(lotCandidates(lot).length, 12);
});

test('lot ids are validated before any file is touched', () => {
  for (const ok of ['lot-001', 'lot_7', 'A1']) assert.equal(assertLotId(ok), ok);
  for (const bad of ['', ' lot-001', 'lot-001 ', '../registry', 'lot/001', 'lot.001', '-lot', 'lot 001', undefined, 'a'.repeat(65)]) {
    assert.throws(() => assertLotId(bad), /invalid lot id/);
  }
});

test('registry CLI refuses an invalid lot id for retire-lot and publish-lot', () => {
  for (const cmd of ['retire-lot', 'publish-lot']) {
    assert.throws(() => execFileSync(process.execPath, ['scripts/atlas/registry.mjs', cmd, '../registry'], { stdio: 'pipe' }), /invalid lot id/);
  }
});
