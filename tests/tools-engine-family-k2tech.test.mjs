// Family k2tech: values checked by hand against the cited references
// (Garfield's impact factor definition, short scale and Indian number names,
// JEDEC DDR timing, CD audio rates and NIST binary prefixes, the six sigma
// convention, RFC 791 and RFC 4291 address forms, ITU-R M.1677-1 Morse code).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ENGINES, k2tNormInv, k2tParseIp, K2T_MORSE } from '../lib/tools-engine/families/k2tech/engines.js';
import { TOOLS, ART } from '../lib/tools-engine/families/k2tech/tools.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { checkTool } from '../lib/tools-engine/quality-gate.js';

const RAW = ENGINES.EVERYDAY;
const E = Object.fromEntries(Object.entries(RAW).map(([k, fn]) => [k, (input) => fn(input).values]));
const code = (fn, input) => {
  try { fn(input); } catch (e) { return [e.code, e.field]; }
  return null;
};
const near = (q, b, tol = 1e-6) => {
  const a = typeof q === 'object' && q !== null ? q.n : q;
  assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} vs ${b}`);
};
const finite = (v) => {
  for (const x of Object.values(v)) {
    const n = typeof x === 'object' && x !== null && 'n' in x ? x.n : x;
    if (typeof n === 'number') assert.ok(Number.isFinite(n), JSON.stringify(v));
  }
};

test('k2tech: ten HOLD tools, batch 36, ids QT001 to QT010, art for each, gate passes', () => {
  const tools = TOOLS();
  assert.equal(tools.length, 10);
  assert.deepEqual(tools.map((t) => t.id), Array.from({ length: 10 }, (_, i) => `QT${String(i + 1).padStart(3, '0')}`));
  for (const t of tools) {
    assert.equal(t.status, 'HOLD');
    assert.equal(t.batch, 36);
    assert.equal(t.family, 'k2tech');
    assert.ok(RAW[t.fn], `${t.slug} engine`);
    assert.ok(ART[t.slug], `${t.slug} art`);
    assert.deepEqual(checkTool(engineToolBySlug(t.slug)).failed, [], t.slug);
  }
});

test('impact factor: (1,200 + 1,050) / (300 + 290) = 3.814; 5 year 610 / 280', () => {
  const v = E.ktImpactFactor({ cites1: 1200, cites2: 1050, items1: 300, items2: 290, cites5: 0, items5: 0 });
  near(v.jif, 2250 / 590); assert.equal(v.cites, 2250); assert.equal(v.items, 590); near(v.perItem1, 4); assert.equal(v.five, null);
  const f = E.ktImpactFactor({ cites1: 140, cites2: 95, items1: 60, items2: 55, cites5: 610, items5: 280 });
  near(f.jif, 235 / 115); near(f.five, 610 / 280);
  assert.deepEqual(code(RAW.ktImpactFactor, { cites1: 1, cites2: 1, items1: 0, items2: 0 }), ['below_min', 'items1']);
});

test('million converter: 2.5 crore = 25 million = 2,50,00,000; 1.5 billion = 150 crore; 75 lakh = 7.5 million', () => {
  const v = E.ktMillion({ value: 2.5, from: 'crore' });
  near(v.million, 25); near(v.lakh, 250); assert.equal(v.intl, '25,000,000'); assert.equal(v.indian, '2,50,00,000'); assert.equal(v.digits, 8);
  const b = E.ktMillion({ value: 1500000000, from: 'one' });
  near(b.billion, 1.5); near(b.crore, 150); assert.equal(b.indian, '1,50,00,00,000');
  near(E.ktMillion({ value: 75, from: 'lakh' }).million, 7.5);
  const n = E.ktMillion({ value: -1234.5, from: 'one' });
  assert.equal(n.intl, '-1,234.5'); assert.equal(n.indian, '-1,234.5'); assert.equal(E.ktMillion({ value: 0.5, from: 'one' }).digits, 0);
});

test('RAM latency: CL x 2,000 / MT/s; DDR4-3200 CL16 = DDR5-6000 CL30 = 10 ns; DDR5-5600 CL40 = 14.29 ns', () => {
  const v = E.ktRamLatency({ rate: 3200, cl: 16, trcd: 18, trp: 18, rate2: 6000, cl2: 30 });
  near(v.latency, 10); near(v.latency2, 10); near(v.diff, 0); near(v.clock, 1600); near(v.trcdNs, 11.25); near(v.firstWord, 21.25); near(v.bandwidth, 25.6);
  const d = E.ktRamLatency({ rate: 5600, cl: 40, trcd: 40, trp: 40, rate2: 6400, cl2: 32 });
  near(d.latency, 80000 / 5600); near(d.latency2, 10); near(d.diff, 10 - 80000 / 5600);
});

test('audio size: CD 1,411.2 kbit/s, 4 min = 42.336 MB; 320 kbit/s MP3 4 min = 9.6 MB; 96/24 hour', () => {
  const v = E.ktAudioSize({ mode: 'pcm', sampleRate: 44100, bitDepth: '16', channels: 2, hours: 0, minutes: 4, seconds: 0 });
  near(v.kbps, 1411.2); near(v.mb, 42.336); near(v.mib, 42336000 / 1048576); near(v.perMinute, 10.584);
  near(E.ktAudioSize({ mode: 'bitrate', bitrate: 320, hours: 0, minutes: 4, seconds: 0 }).mb, 9.6);
  near(E.ktAudioSize({ mode: 'pcm', sampleRate: 96000, bitDepth: '24', channels: 2, hours: 1, minutes: 0, seconds: 0 }).gb, 2.0736);
  assert.deepEqual(code(RAW.ktAudioSize, { mode: 'bitrate', bitrate: 128, hours: 0, minutes: 0, seconds: 0 }), ['below_min', 'minutes']);
  assert.deepEqual(code(RAW.ktAudioSize, { mode: 'pcm', sampleRate: 44100, bitDepth: '12', channels: 2, minutes: 1 }), ['invalid_option', 'bitDepth']);
});

test('DPMO: 25 / (500 x 10) = 5,000 DPMO, sigma 2.5758 + 1.5 = 4.076; 3.4 DPMO = 6 sigma', () => {
  near(k2tNormInv(0.975), 1.959963985, 1e-8); near(k2tNormInv(0.5), 0, 1e-9); near(k2tNormInv(0.01), -2.326347874, 1e-8);
  const v = E.ktDpmo({ defects: 25, units: 500, opportunities: 10, shift: 1.5 });
  near(v.dpmo, 5000); near(v.dpu, 0.05); near(v.yieldPct, 99.5); near(v.z, 2.575829304, 1e-8); near(v.sigma, 4.075829304, 1e-8);
  near(E.ktDpmo({ defects: 34, units: 1000000, opportunities: 10, shift: 1.5 }).sigma, 6, 1e-4);
  const zero = E.ktDpmo({ defects: 0, units: 100, opportunities: 1, shift: 1.5 });
  near(zero.dpmo, 0); finite(zero);
  assert.deepEqual(code(RAW.ktDpmo, { defects: 11, units: 10, opportunities: 1 }), ['above_max', 'defects']);
});

test('IP converter: 192.168.1.10 = 3,232,235,786 = 0xC0A8010A; every input form reads the same address', () => {
  const v = E.ktIpConvert({ address: '192.168.1.10' });
  assert.equal(v.decimal, '3232235786'); assert.equal(v.hex, '0xC0A8010A'); assert.equal(v.binary, '11000000.10101000.00000001.00001010');
  assert.equal(v.mapped, '::ffff:192.168.1.10'); assert.equal(v.reverse, '10.1.168.192.in-addr.arpa'); assert.equal(v.scope, 'private');
  assert.equal(k2tParseIp('3232235786'), 3232235786); assert.equal(k2tParseIp('0xc0a8010a'), 3232235786);
  assert.equal(k2tParseIp('11000000101010000000000100001010'), 3232235786);
  assert.equal(E.ktIpConvert({ address: '134744072' }).dotted, '8.8.8.8'); assert.equal(E.ktIpConvert({ address: '8.8.8.8' }).scope, 'public');
  assert.equal(E.ktIpConvert({ address: '0x7F000001' }).scope, 'loopback');
  assert.equal(E.ktIpConvert({ address: '255.255.255.255' }).decimal, '4294967295');
  assert.deepEqual(code(RAW.ktIpConvert, { address: '256.1.1.1' }), ['invalid_ip_address', 'address']);
  assert.deepEqual(code(RAW.ktIpConvert, { address: '4294967296' }), ['invalid_ip_address', 'address']);
});

test('Morse: SOS = ... --- ..., 27 units, 1.62 s at 20 wpm; PARIS = 43 units + 7 word gap = 50; decode', () => {
  assert.equal(Object.keys(K2T_MORSE).length, 49);
  const v = E.ktMorse({ mode: 'encode', text: 'SOS', wpm: 20 });
  assert.equal(v.result, '... --- ...'); assert.equal(v.units, 27); near(v.dotMs, 60); near(v.duration, 1.62);
  assert.equal(E.ktMorse({ mode: 'encode', text: 'PARIS', wpm: 20 }).units, 43);
  const h = E.ktMorse({ mode: 'encode', text: 'Hello world', wpm: 15 });
  assert.equal(h.result, '.... . .-.. .-.. --- / .-- --- .-. .-.. -..'); near(h.dotMs, 80);
  const d = E.ktMorse({ mode: 'decode', text: '.... .. / - .... . .-. .', wpm: 20 });
  assert.equal(d.result, 'HI THERE'); assert.equal(d.characters, 7);
  const u = E.ktMorse({ mode: 'encode', text: 'A#B', wpm: 20 });
  assert.equal(u.result, '.- -...'); assert.equal(u.unknown, 1);
  assert.equal(E.ktMorse({ mode: 'decode', text: '...---... .-', wpm: 20 }).result, '?A');
  assert.deepEqual(code(RAW.ktMorse, { mode: 'encode', text: '###', wpm: 20 }), ['invalid_text', 'text']);
});

test('resolution scale: 1920 x 1080 at 75% = 1440 x 810, 56.25%; 3840 wide to 1280 = 33.3%, 11.1%', () => {
  const v = E.ktResScale({ width: 1920, height: 1080, mode: 'scale', scale: 75 });
  assert.equal(v.resolution, '1440 x 810'); near(v.pixelShare, 56.25); assert.equal(v.pixels, 1166400); near(v.saving, 43.75);
  const t = E.ktResScale({ width: 3840, height: 2160, mode: 'target', target: 1280 });
  assert.equal(t.resolution, '1280 x 720'); near(t.scale, 100 / 3); near(t.pixelShare, 100 / 9);
  assert.equal(E.ktResScale({ width: 2560, height: 1440, mode: 'scale', scale: 67 }).resolution, '1715 x 965');
});

test('field of view: 50 mm full frame = 39.60° x 26.99°, diagonal 46.79°; 7.2 x 4.8 m at 10 m', () => {
  const v = E.ktFov({ sensor: 'ff', focal: 50, unit: 'm', distance: 10 });
  near(v.horizontal, (2 * Math.atan(0.36) * 180) / Math.PI); near(v.vertical, (2 * Math.atan(0.24) * 180) / Math.PI);
  near(v.diagonal, 46.793, 1e-4); near(v.fieldWidth, 7.2); near(v.fieldHeight, 4.8); near(v.crop, 1); near(v.equivalent, 50);
  const m = E.ktFov({ sensor: 'm43', focal: 12, unit: 'ft', distance: 15 });
  near(m.fieldWidth, (17.3 * 15) / 12); near(m.crop, Math.hypot(36, 24) / Math.hypot(17.3, 13)); near(m.equivalent, 12 * m.crop.n);
  near(E.ktFov({ sensor: 'custom', sw: 6.17, sh: 4.55, focal: 4.4, unit: 'm', distance: 5 }).fieldWidth, (6.17 * 5) / 4.4);
});

test('duty cycle: 2 ms in 5 ms = 40%, 200 Hz, 2 V average and 3.162 V RMS at 5 V; frequency and on/off modes', () => {
  const v = E.ktDutyCycle({ mode: 'period', tUnit: 'ms', on: 2, period: 5, vHigh: 5, vLow: 0 });
  near(v.duty, 40); near(v.frequency, 200); near(v.offTime, 3); near(v.vAvg, 2); near(v.vRms, Math.sqrt(0.4) * 5);
  const f = E.ktDutyCycle({ mode: 'frequency', tUnit: 'us', on: 25, frequency: 10000, vHigh: 12, vLow: 0 });
  near(f.duty, 25); near(f.period, 100); assert.equal(f.period.u, 'µs'); near(f.vAvg, 3);
  const o = E.ktDutyCycle({ mode: 'onoff', tUnit: 's', on: 1, off: 3, vHigh: 10, vLow: 2 });
  near(o.duty, 25); near(o.frequency, 0.25); near(o.vAvg, 4); near(o.vRms, Math.sqrt(0.25 * 100 + 0.75 * 4));
  assert.deepEqual(code(RAW.ktDutyCycle, { mode: 'period', tUnit: 'ms', on: 6, period: 5, vHigh: 5 }), ['above_max', 'on']);
});
