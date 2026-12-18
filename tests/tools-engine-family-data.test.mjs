// Family data: exact values checked by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dsDataSize, dsDownloadTime, dsClock } from '../lib/tools-engine/families/data/engines.js';

const throwsCode = (fn, code, field) => assert.throws(fn, (e) => e.code === code && e.field === field);

test('data size: 1,500 MB', () => {
  const { values: v } = dsDataSize({ value: 1500, unit: 'MB' });
  assert.deepEqual(v.best, { n: 1.5, u: 'GB' });
  assert.equal(v.gb, null); // the headline already shows 1.5 GB
  assert.equal(v.gib.u, 'GiB');
  assert.equal(Math.round(v.gib.n * 1e6) / 1e6, 1.396984); // 1.5e9 / 1,073,741,824
  assert.deepEqual(v.binary, { n: v.gib.n, u: 'GiB' });
  assert.deepEqual(v.bytes, { n: 1.5e9, u: 'B' });
  assert.deepEqual(v.bits, { n: 1.2e10, u: 'bit' });
  assert.equal(v.rows.length, 10);
  assert.deepEqual(v.rows.find((r) => r.unit === 'TB'), { unit: 'TB', system: 'decimal', value: { n: 0.0015, u: 'TB' } });
  assert.deepEqual(v.rows.find((r) => r.unit === 'KiB'), { unit: 'KiB', system: 'binary', value: { n: 1464843.75, u: 'KiB' } });
});

test('data size: a 1 GB plan in binary units, 64 GiB in decimal', () => {
  const plan = dsDataSize({ value: 1, unit: 'GB' }).values;
  assert.equal(plan.gb, null);
  assert.equal(Math.round(plan.gib.n * 1e6) / 1e6, 0.931323);
  assert.equal(plan.binary.u, 'MiB'); // below 1 GiB, so the readable binary unit is MiB
  assert.equal(Math.round(plan.binary.n * 1000) / 1000, 953.674);
  const disk = dsDataSize({ value: 64, unit: 'GiB' }).values;
  assert.deepEqual(disk.best, { n: 64, u: 'GiB' });
  assert.equal(disk.binary, null); // binary input: the headline is the binary unit
  assert.equal(disk.gib, null);
  assert.deepEqual(disk.gb, { n: 68.719476736, u: 'GB' });
  assert.deepEqual(disk.bytes, { n: 68719476736, u: 'B' }); // 64 x 1024^3, exact
  assert.deepEqual(disk.rows.find((r) => r.unit === 'MiB').value, { n: 65536, u: 'MiB' });
});

test('data size: tiny amounts, rows below 0.000001 left out', () => {
  const bit = dsDataSize({ value: 1, unit: 'bit' }).values;
  assert.deepEqual(bit.best, { n: 1, u: 'bit' });
  assert.deepEqual(bit.bytes, { n: 0.125, u: 'B' });
  assert.equal(bit.gb, null);
  const kb = dsDataSize({ value: 1, unit: 'kB' }).values;
  assert.deepEqual(kb.best, { n: 1, u: 'kB' });
  assert.deepEqual(kb.binary, { n: 1000, u: 'B' }); // 0.977 KiB is below 1
  assert.deepEqual(kb.gb, { n: 0.000001, u: 'GB' });
  assert.equal(kb.gib, null);
  assert.deepEqual(kb.rows.map((r) => r.unit), ['bit', 'B', 'kB', 'MB', 'GB', 'KiB', 'MiB']);
  assert.deepEqual(dsDataSize({ value: 0.1 + 0.2, unit: 'GB' }).values.best, { n: 300, u: 'MB' });
});

test('data size: bad input codes', () => {
  throwsCode(() => dsDataSize({ value: 1, unit: 'PB' }), 'invalid_option', 'unit');
  throwsCode(() => dsDataSize({ value: 0, unit: 'GB' }), 'below_min', 'value');
  throwsCode(() => dsDataSize({ value: 2e12, unit: 'GB' }), 'above_max', 'value');
  throwsCode(() => dsDataSize({ value: Number.NaN, unit: 'GB' }), 'required', 'value');
});

test('download time: 5 GB at 100 Mbps with 10% overhead', () => {
  const { values: v } = dsDownloadTime({ size: 5, sizeUnit: 'GB', speed: 100, speedUnit: 'Mbps', overheadPct: 10 });
  // 40,000 megabits / 90 Mbps = 444.44 s
  assert.equal(v.time, '7 min 24 s');
  assert.equal(v.seconds, 444.4);
  assert.equal(v.minutes, 7.41);
  assert.equal(v.effectiveMbps, 90);
  assert.equal(v.effectiveMBps, 11.25);
  assert.equal(v.megabits, 40000);
  assert.deepEqual(v.table, [
    { connection: 'g3', mbps: 2, seconds: 22222.2, time: '6 h 10 min 22 s' },
    { connection: 'g4', mbps: 20, seconds: 2222.2, time: '37 min 02 s' },
    { connection: 'g5', mbps: 100, seconds: 444.4, time: '7 min 24 s' },
    { connection: 'fibre', mbps: 300, seconds: 148.1, time: '2 min 28 s' },
  ]);
});

test('download time: MB/s without overhead, binary sizes, kbps and Gbps', () => {
  const backup = dsDownloadTime({ size: 100, sizeUnit: 'GB', speed: 12.5, speedUnit: 'MBps', overheadPct: 0 }).values;
  assert.equal(backup.seconds, 8000); // 8e11 bits / 1e8 bit/s
  assert.equal(backup.time, '2 h 13 min 20 s');
  const gib = dsDownloadTime({ size: 1, sizeUnit: 'GiB', speed: 1, speedUnit: 'Gbps', overheadPct: 0 }).values;
  assert.equal(gib.time, '8.6 s'); // 8,589,934,592 bits / 1e9
  assert.equal(gib.seconds, 8.6);
  assert.equal(gib.minutes, null); // under a minute
  const tiny = dsDownloadTime({ size: 1, sizeUnit: 'kB', speed: 1, speedUnit: 'Gbps', overheadPct: 10 }).values;
  assert.equal(tiny.time, 'Under 0.1 s');
  assert.equal(tiny.seconds, null);
  assert.equal(tiny.minutes, null);
  const slow = dsDownloadTime({ size: 1, sizeUnit: 'MB', speed: 64, speedUnit: 'kbps', overheadPct: 20 }).values;
  assert.equal(slow.seconds, 156.3); // 8e6 / (64,000 x 0.8) = 156.25
  assert.equal(slow.time, '2 min 36 s');
});

test('download time: clock text', () => {
  assert.equal(dsClock(0.05), 'Under 0.1 s');
  assert.equal(dsClock(8.94), '8.9 s');
  assert.equal(dsClock(42), '42 s');
  assert.equal(dsClock(59.6), '1 min 00 s');
  assert.equal(dsClock(3600), '1 h 00 min 00 s');
  assert.equal(dsClock(200000), '2 d 07 h 33 min'); // 172,800 + 7 h + 33 min 20 s
});

test('download time: bad input codes', () => {
  const ok = { size: 5, sizeUnit: 'GB', speed: 100, speedUnit: 'Mbps', overheadPct: 10 };
  throwsCode(() => dsDownloadTime({ ...ok, sizeUnit: 'bit' }), 'invalid_option', 'sizeUnit');
  throwsCode(() => dsDownloadTime({ ...ok, speedUnit: 'bps' }), 'invalid_option', 'speedUnit');
  throwsCode(() => dsDownloadTime({ ...ok, size: 0 }), 'below_min', 'size');
  throwsCode(() => dsDownloadTime({ ...ok, speed: 0 }), 'below_min', 'speed');
  throwsCode(() => dsDownloadTime({ ...ok, overheadPct: 51 }), 'above_max', 'overheadPct');
  throwsCode(() => dsDownloadTime({ ...ok, overheadPct: -1 }), 'below_min', 'overheadPct');
});
