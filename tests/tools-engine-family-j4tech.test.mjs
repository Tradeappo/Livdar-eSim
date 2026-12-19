// Family j4tech: values checked by hand against the cited references
// (NIST binary prefixes, SNIA DDF RAID levels, ITU-T E.800 availability,
// SI prefixes, Unicode case mapping and text segmentation, Brysbaert 2019
// reading rates, Small 1972 closed box, the Helmholtz resonator with the
// Levine and Schwinger end correction, Sabine and Eyring reverberation).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ENGINES, J4T_C, J4T_TB_TIB, J4T_END } from '../lib/tools-engine/families/j4tech/engines.js';
import { TOOLS, ART } from '../lib/tools-engine/families/j4tech/tools.js';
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
const currency = (o = {}) => ({ name: 'currency', type: 'select', label: 'Currency', default: 'USD', options: [{ value: 'USD', label: 'USD' }], ...o });

test('j4tech: twelve HOLD tools, batch 34, ids QL001 to QL012, art for each', () => {
  const tools = TOOLS(currency);
  assert.equal(tools.length, 12);
  assert.deepEqual(tools.map((t) => t.id), Array.from({ length: 12 }, (_, i) => `QL${String(i + 1).padStart(3, '0')}`));
  for (const t of tools) {
    assert.equal(t.status, 'HOLD');
    assert.equal(t.batch, 34);
    assert.ok(RAW[t.fn], `${t.slug} engine`);
    assert.ok(ART[t.slug], `${t.slug} art`);
    assert.deepEqual(checkTool(engineToolBySlug(t.slug)).failed, [], t.slug);
  }
  const money = tools.filter((t) => t.simulation).map((t) => t.slug);
  assert.deepEqual(money, ['streaming-royalties-calculator']);
});

test('speed of sound at 20 °C is 343.2 m/s; 1 TB = 0.9095 TiB', () => {
  near(J4T_C, 343.2, 1e-3);
  near(J4T_TB_TIB, 1e12 / 1099511627776);
});

test('RAID: 4 x 4 TB RAID 5 = 12 TB; 6 x 8 TB RAID 6 = 32 TB; 5 drives RAID 10 = 2 pairs and a spare', () => {
  const r5 = E.tcRaid({ level: '5', drives: 4, size: 4 });
  near(r5.usable, 12); near(r5.usableTiB, 12 * J4T_TB_TIB); near(r5.efficiency, 75); assert.equal(r5.tolerance, 1);
  const r6 = E.tcRaid({ level: '6', drives: 6, size: 8 });
  near(r6.usable, 32); assert.equal(r6.tolerance, 2);
  const r10 = E.tcRaid({ level: '10', drives: 5, size: 2 });
  near(r10.usable, 4); assert.equal(r10.spare, 1); assert.equal(r10.best, 2);
  near(E.tcRaid({ level: '1', drives: 3, size: 2 }).usable, 2);
  near(E.tcRaid({ level: '0', drives: 3, size: 2 }).usable, 6);
  assert.deepEqual(code(RAW.tcRaid, { level: '6', drives: 3, size: 8 }), ['below_min', 'drives']);
});

test('uptime: 99.9% allows 8.76 h a year, 43.8 min a month, 86.4 s a day', () => {
  const v = E.tcUptime({ mode: 'availability', availability: 99.9 });
  near(v.perYear, 8.76, 1e-9); assert.equal(v.perYear.u, 'h');
  near(v.perMonth, 43.8, 1e-9); near(v.perDay, 86.4, 1e-9); near(v.nines, 3, 1e-9);
  const d = E.tcUptime({ mode: 'downtime', downtime: 30, dUnit: 'min', period: 'month' });
  near(d.availability, (1 - 1800 / (365 * 86400 / 12)) * 100);
  assert.equal(E.tcUptime({ mode: 'availability', availability: 100 }).nines, null);
  assert.deepEqual(code(RAW.tcUptime, { mode: 'downtime', downtime: 2, dUnit: 'h', period: 'day', availability: 99 }), null);
  assert.deepEqual(code(RAW.tcUptime, { mode: 'downtime', downtime: 25, dUnit: 'h', period: 'day' }), ['above_max', 'downtime']);
});

test('video size: (10 Mbps + 192 kbps) x 3,600 s / 8 = 4.5864 GB; 4.7 GB in 90 min = 6.963 Mbps', () => {
  const v = E.tcVideoSize({ mode: 'size', video: 10, audio: 192, minutes: 60, sizeUnit: 'GB' });
  near(v.result, 4.5864); assert.equal(v.result.u, 'GB'); near(v.sizeBinary, 4.5864e9 / 2 ** 30);
  const b = E.tcVideoSize({ mode: 'bitrate', audio: 128, minutes: 90, size: 4.7, sizeUnit: 'GB' });
  near(b.totalBitrate, (4.7e9 * 8) / 5400 / 1e6); near(b.videoBitrate, (4.7e9 * 8) / 5400 / 1e6 - 0.128);
  near(E.tcVideoSize({ mode: 'duration', video: 8, audio: 0, size: 32, sizeUnit: 'GB' }).duration, 32e9 * 8 / 8e6 / 60);
  assert.deepEqual(code(RAW.tcVideoSize, { mode: 'bitrate', audio: 1536, minutes: 100000, size: 0.001, sizeUnit: 'MB' }), ['above_max', 'audio']);
});

test('streaming bitrate: 10 Mbps x 75% = 7,500 kbps, minus 160 audio = 7,340 kbps; 0.059 bits per pixel at 1080p60', () => {
  const v = E.tcStreamBitrate({ upload: 10, share: 75, audio: 160, format: '1080p60' });
  near(v.video, 7340); near(v.bpp, 7340000 / (1920 * 1080 * 60)); near(v.perHour, 3.375);
  near(E.tcStreamBitrate({ upload: 5, share: 70, audio: 128, format: '720p30' }).video, 3372);
  assert.deepEqual(code(RAW.tcStreamBitrate, { upload: 0.5, share: 10, audio: 160, format: '720p30' }), ['below_min', 'upload']);
});

test('time lapse: 20 s at 30 fps = 600 frames, over 2 h = every 12 s, 360x', () => {
  const v = E.tcTimeLapse({ mode: 'interval', event: 2, clip: 20, fps: '30', frameMb: 25 });
  assert.equal(v.frames, 600); near(v.interval, 12); near(v.speed, 360); near(v.storage, 15);
  const c = E.tcTimeLapse({ mode: 'clip', event: 2, interval: 5, fps: '24', frameMb: 25 });
  assert.equal(c.frames, 1440); near(c.clip, 60);
  const e = E.tcTimeLapse({ mode: 'event', clip: 10, interval: 30, fps: '25', frameMb: 8 });
  assert.equal(e.frames, 250); near(e.event, 7500 / 3600);
});

test('reverse text: graphemes stay whole, words and upside down', () => {
  assert.equal(E.tcReverseText({ mode: 'chars', text: 'Hello, world!' }).result, '!dlrow ,olleH');
  assert.equal(E.tcReverseText({ mode: 'chars', text: 'ab👋🏽' }).result, '👋🏽ba');
  assert.equal(E.tcReverseText({ mode: 'words', text: 'one two  three' }).result, 'three two one');
  assert.equal(E.tcReverseText({ mode: 'eachWord', text: 'Hello world' }).result, 'olleH dlrow');
  assert.equal(E.tcReverseText({ mode: 'upside', text: 'Hello World?' }).result, '¿plɹoM ollǝH');
  assert.equal(E.tcReverseText({ mode: 'chars', text: 'Never odd or even' }).palindrome, 'yes');
  assert.deepEqual(code(RAW.tcReverseText, { mode: 'chars', text: '   ' }), ['required', 'text']);
});

test('case converter: sentence, title (short words stay low), acronyms kept unless the text is in capitals', () => {
  assert.equal(E.tcCase({ mode: 'sentence', text: 'THE QUICK BROWN FOX. it jumps! i think so.' }).result, 'The quick brown fox. It jumps! I think so.');
  assert.equal(E.tcCase({ mode: 'sentence', text: 'the report from NASA is late.', keepAcronyms: true }).result, 'The report from NASA is late.');
  assert.equal(E.tcCase({ mode: 'sentence', text: 'the report from NASA is late.', keepAcronyms: false }).result, 'The report from nasa is late.');
  assert.equal(E.tcCase({ mode: 'title', text: 'the lord of the rings: the return of the king' }).result, 'The Lord of the Rings: The Return of the King');
  assert.equal(E.tcCase({ mode: 'upper', text: 'straße' }).result, 'STRASSE');
  assert.equal(E.tcCase({ mode: 'capital', text: 'hello wORLD', keepAcronyms: false }).result, 'Hello World');
});

test('words per minute: 2,000 / 238 = 8.40 min; 600 words in 2:30 = 240 wpm; typing 1,500 chars, 6 errors in 5 min = 58.8 net', () => {
  near(E.tcWpm({ mode: 'time', words: 2000, wpm: 238 }).minutes, 2000 / 238);
  near(E.tcWpm({ mode: 'speed', words: 600, minutes: 2, seconds: 30 }).result, 240);
  near(E.tcWpm({ mode: 'words', wpm: 183, minutes: 5, seconds: 0 }).result, 915);
  const t = E.tcWpm({ mode: 'typing', chars: 1500, errors: 6, minutes: 5, seconds: 0 });
  near(t.gross, 60); near(t.net, 58.8); near(t.accuracy, 99.6);
  assert.deepEqual(code(RAW.tcWpm, { mode: 'speed', words: 600, minutes: 0, seconds: 0 }), ['below_min', 'minutes']);
  assert.deepEqual(code(RAW.tcWpm, { mode: 'typing', chars: 5, errors: 6, minutes: 1, seconds: 0 }), ['above_max', 'errors']);
});

test('sealed box: 31.4 x 46.4 x 26.4 cm = 38.46 L; Qtc = Qts √(α + 1)', () => {
  const v = E.tcSpeakerBox({ unit: 'cm', width: 35, height: 50, depth: 30, thickness: 1.8, displacement: 1.5, vas: 40, qts: 0.38, fs: 32 });
  near(v.gross, (31.4 * 46.4 * 26.4) / 1000); near(v.net, (31.4 * 46.4 * 26.4) / 1000 - 1.5);
  const s = Math.sqrt(40 / v.net.n + 1);
  near(v.qtc, 0.38 * s); near(v.fc, 32 * s);
  const x = 1 / (2 * (0.38 * s) ** 2) - 1;
  near(v.f3, 32 * s * Math.sqrt(x + Math.sqrt(x * x + 1)));
  // Qtc = 0.707 gives f3 = fc (Butterworth).
  const b = E.tcSpeakerBox({ unit: 'cm', width: 50, height: 50, depth: 50, thickness: 0, displacement: 0, vas: 125, qts: Math.SQRT1_2 / Math.sqrt(2), fs: 30 });
  near(b.qtc, Math.SQRT1_2); near(b.f3, b.fc.n);
  assert.deepEqual(code(RAW.tcSpeakerBox, { unit: 'cm', width: 3, height: 50, depth: 30, thickness: 1.8, displacement: 0, vas: 40, qts: 0.38, fs: 32 }), ['above_max', 'thickness']);
});

test('port length: Lv = c² S / (4π² Fb² V) less the end correction', () => {
  const v = E.tcPortLength({ unit: 'cm', volume: 50, tuning: 35, diameter: 7.5, ports: 1, ends: 'one' });
  const S = Math.PI * 0.0375 ** 2;
  const lv = (J4T_C ** 2 * S) / (4 * Math.PI ** 2 * 35 ** 2 * 0.05);
  near(v.effective, lv * 100); near(v.length, (lv - J4T_END.one * 0.0375) * 100);
  near(J4T_END.one, 8 / (3 * Math.PI) + 0.6133);
  assert.deepEqual(code(RAW.tcPortLength, { unit: 'cm', volume: 2000, tuning: 200, diameter: 50, ports: 1, ends: 'none' }), ['above_max', 'tuning']);
});

test('reverberation: 0.161 V / A = 0.596 s for 90 m³ and 24.3 m²; Eyring 0.537 s', () => {
  const v = E.tcReverb({ unit: 'm', length: 6, width: 5, height: 3, floor: 0.1, ceiling: 0.6, walls: 0.05, target: 0.5 });
  const K = (24 * Math.LN10) / J4T_C;
  near(v.absorption, 24.3); near(v.sabine, (K * 90) / 24.3); near(v.eyring, (K * 90) / (-126 * Math.log(1 - 24.3 / 126)));
  near(v.extra, (K * 90) / 0.5 - 24.3);
  const f = E.tcReverb({ unit: 'ft', length: 20, width: 16, height: 10, floor: 0.3, ceiling: 0.7, walls: 0.2, target: 0.3 });
  assert.equal(f.volume.u, 'ft³'); near(f.volume, 3200);
});

test('royalties: 250,000 / 1,000 x 4 = 1,000 paid, 80% = 800; 312,500 streams for 1,000', () => {
  const v = E.tcRoyalties({ streams: 250000, per1000: 4, share: 80, split: 100, target: 1000 });
  near(v.gross, 1000); near(v.yours, 800); near(v.perStream, 0.0032); assert.equal(v.needed, 312500);
  const z = E.tcRoyalties({ streams: 0, per1000: 0, share: 0, split: 0, target: 0 });
  assert.equal(z.yours, 0); assert.equal(z.needed, null);
});

test('j4tech: edges stay finite and never throw anything but input errors', () => {
  for (const t of TOOLS(currency)) {
    const base = Object.fromEntries(t.inputs.map((f) => [f.name, f.default]));
    RAW[t.fn](base);
    for (const f of t.inputs.filter((x) => x.type === 'number' || x.type === 'integer')) {
      for (const v of [f.min, f.max, 1e12]) {
        if (typeof v !== 'number') continue;
        try {
          const out = RAW[t.fn]({ ...base, [f.name]: v }).values;
          for (const x of Object.values(out)) { const n = x && typeof x === 'object' && 'n' in x ? x.n : x; if (typeof n === 'number') assert.ok(Number.isFinite(n), `${t.slug} ${f.name}=${v}`); }
        } catch (e) { assert.ok(e.code, `${t.slug} ${f.name}=${v}: ${e.message}`); }
      }
    }
  }
});
