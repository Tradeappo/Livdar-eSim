import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { retireLot, assertLotId, lotCandidates, checkRegistryLot } from '../scripts/atlas/registry.mjs';

const cli = (...args) => execFileSync(process.execPath, ['scripts/atlas/registry.mjs', ...args], { stdio: 'pipe' });
const registryText = () => readFileSync('data/atlas/registry.json', 'utf8');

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

test('retireLot refuses a lot without a valid string id', () => {
  const reg = { entries: { 'city-month:en:111:01': { state: 'published', history: [] } } };
  for (const bad of [{ ...lot, id: undefined }, { ...lot, id: 5 }, { ...lot, id: '../x' }, null]) {
    assert.throws(() => retireLot(reg, bad), /not a registry lot/);
  }
  // an entry with no lot field is never matched
  assert.equal(reg.entries['city-month:en:111:01'].state, 'published');
});

test('only registry lots whose id matches the file name are accepted', () => {
  assert.equal(checkRegistryLot(lot, 'lot-test'), lot);
  assert.throws(() => checkRegistryLot({ lot: 'lot-005', pages: ['/x/'] }, 'lot-005'), /not a registry lot/);
  assert.throws(() => checkRegistryLot({ ...lot, families: undefined }, 'lot-test'), /not a registry lot/);
  assert.throws(() => checkRegistryLot(lot, 'lot-other'), /lot id mismatch/);
  assert.throws(() => checkRegistryLot({ ...lot, id: undefined }, 'lot-test'), /lot id mismatch/);
});

test('registry CLI refuses cohort-format lots for approve, publish and retire', () => {
  const before = registryText();
  // lot-005 is a cohort lot ({ lot, pages }); its rollback is the R2 export path.
  for (const cmd of ['retire-lot', 'publish-lot', 'approve-lot']) {
    assert.throws(() => cli(cmd, 'lot-005'), /not a registry lot/);
  }
  assert.equal(registryText(), before, 'registry must not change');
});

test('registry CLI refuses a lot whose id does not match its file name', () => {
  const name = 'zz-test-mismatch-' + process.pid;
  const file = 'data/atlas/lots/' + name + '.json';
  const before = registryText();
  writeFileSync(file, JSON.stringify({ id: 'lot-001', families: ['city-month'], locales: ['en'], cities: [], airports: [] }));
  try {
    assert.throws(() => cli('retire-lot', name), /lot id mismatch/);
  } finally {
    rmSync(file, { force: true });
  }
  assert.equal(registryText(), before, 'registry must not change');
});
