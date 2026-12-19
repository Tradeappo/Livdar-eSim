// Family numbers: exact values checked by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  nbNumberBase, nbBinaryText, nbUnixTime, nbSubnet, nbLeapYear, nbCharCount, nbNumberWords, nbHexColor, nbAspectRatio,
  nbParseBase, nbUtf8Sequences, nbIsLeap, nbWeekday, nbIntegerWords, nbOrdinal, nbParseColor, nbLuminance, nbSimplify, nbScope, nbParseIPv4,
} from '../lib/tools-engine/families/numbers/engines.js';

const throwsCode = (fn, code, field) => assert.throws(fn, (e) => e.code === code && e.field === field);

test('number base: 255 = FF = 377 = 1111 1111, with the place value working', () => {
  const v = nbNumberBase({ value: '255', from: 10, to: 16 }).values;
  assert.equal(v.headline, 'FF');
  assert.equal(v.binary, '1111 1111');
  assert.equal(v.octal, '377');
  assert.equal(v.bits, 8);
  assert.equal(v.bytes, 1);
  assert.deepEqual(v.rows.map((r) => [r.digit, r.power, r.placeValue, r.contribution]), [['2', '10^2', '100', '200'], ['5', '10^1', '10', '50'], ['5', '10^0', '1', '5']]);
});

test('number base: binary, hex and exact long values', () => {
  assert.equal(nbNumberBase({ value: '1011 0110', from: 2, to: 10 }).values.headline, '182'); // 128 + 32 + 16 + 4 + 2
  assert.equal(nbNumberBase({ value: '0xDEADBEEF', from: 16, to: 10 }).values.headline, '3735928559');
  // 2^64, beyond floating point precision: exact.
  const big = nbNumberBase({ value: '18446744073709551616', from: 10, to: 16 }).values;
  assert.equal(big.headline, '10000000000000000');
  assert.equal(big.bits, 65);
  assert.equal(nbNumberBase({ value: '-255', from: 10, to: 2 }).values.headline, '-11111111');
  assert.equal(nbNumberBase({ value: 'zz', from: 36, to: 10 }).values.headline, '1295'); // 35 x 36 + 35
  assert.equal(nbNumberBase({ value: '0', from: 10, to: 2 }).values.bits, 1);
  // In base 16, "0b1" is the digits 0, B, 1 (= 177), not a binary prefix.
  assert.equal(nbParseBase('0b1', 16).n, 177n);
  assert.equal(nbParseBase('0b101', 2).n, 5n);
});

test('number base: bad input', () => {
  throwsCode(() => nbNumberBase({ value: '102', from: 2, to: 10 }), 'invalid_number_base', 'value');
  throwsCode(() => nbNumberBase({ value: '1'.repeat(65), from: 2, to: 10 }), 'too_long', 'value');
  throwsCode(() => nbNumberBase({ value: '-', from: 10, to: 2 }), 'invalid_number_base', 'value');
  throwsCode(() => nbNumberBase({ value: '10', from: 1, to: 2 }), 'below_min', 'from');
  throwsCode(() => nbNumberBase({ value: '10', from: 10, to: 37 }), 'above_max', 'to');
});

test('binary and text: Hi, the euro sign and decoding', () => {
  const hi = nbBinaryText({ mode: 'encode', input: 'Hi', format: 'bin' }).values;
  assert.equal(hi.headline, '01001000 01101001');
  assert.equal(hi.binary, null); // shown as the headline
  assert.equal(hi.hex, '48 69');
  assert.equal(hi.decimal, '72 105');
  const euro = nbBinaryText({ mode: 'encode', input: '€', format: 'hex' }).values;
  assert.equal(euro.headline, 'E2 82 AC');
  assert.equal(euro.bytes, 3);
  assert.equal(euro.characters, 1);
  assert.deepEqual(euro.rows[0], { char: '€', codePoint: 'U+20AC', hex: 'E2 82 AC', binary: '11100010 10000010 10101100', decimal: '226 130 172' });
  assert.equal(nbBinaryText({ mode: 'decode', input: '01001000 01101001', format: 'bin' }).values.headline, 'Hi');
  assert.equal(nbBinaryText({ mode: 'decode', input: '0100100001101001', format: 'bin' }).values.headline, 'Hi');
  assert.equal(nbBinaryText({ mode: 'decode', input: '0x48,0x69', format: 'hex' }).values.headline, 'Hi');
  assert.equal(nbBinaryText({ mode: 'decode', input: '72 105', format: 'dec' }).values.headline, 'Hi');
  const sp = nbBinaryText({ mode: 'decode', input: '20 0A', format: 'hex' }).values;
  assert.deepEqual(sp.rows.map((r) => r.char), ['space', 'control']);
});

test('binary and text: invalid UTF-8 and bad codes', () => {
  const bad = nbBinaryText({ mode: 'decode', input: '48 FF', format: 'hex' }).values;
  assert.equal(bad.utf8, 'utf8bad');
  assert.equal(bad.headline, 'H\uFFFD');
  assert.equal(bad.rows[1].char, 'invalid');
  // Overlong encoding of "/" and a lone surrogate are not valid UTF-8.
  assert.equal(nbUtf8Sequences(Uint8Array.from([0xc0, 0xaf]))[0].cp, null);
  assert.equal(nbUtf8Sequences(Uint8Array.from([0xed, 0xa0, 0x80]))[0].cp, null);
  assert.equal(nbUtf8Sequences(Uint8Array.from([0xf0, 0x9f, 0x8e, 0x89]))[0].cp, 0x1f389);
  throwsCode(() => nbBinaryText({ mode: 'decode', input: '0102', format: 'bin' }), 'invalid_number_base', 'input');
  throwsCode(() => nbBinaryText({ mode: 'decode', input: '72 256', format: 'dec' }), 'above_max', 'input');
  throwsCode(() => nbBinaryText({ mode: 'decode', input: ' , ', format: 'dec' }), 'required', 'input');
  throwsCode(() => nbBinaryText({ mode: 'encode', input: 'é'.repeat(129), format: 'bin' }), 'too_long', 'input');
  throwsCode(() => nbBinaryText({ mode: 'encode', input: 'a', format: 'oct' }), 'invalid_option', 'format');
});

test('unix time: 1767225600 and milliseconds', () => {
  const v = nbUnixTime({ mode: 'fromTimestamp', timestamp: 1767225600, unit: 's', zone: 'Europe/Berlin' }).values;
  assert.equal(v.headline, '2026-01-01T00:00:00Z');
  assert.equal(v.weekday, 'thu');
  assert.equal(v.milliseconds, '1767225600000');
  assert.equal(v.local, '2026-01-01 01:00:00 (UTC+01:00)');
  assert.equal(v.int32, 'fits');
  const f = Object.fromEntries(v.formats.map((r) => [r.format, r.value]));
  assert.equal(f.http, 'Thu, 01 Jan 2026 00:00:00 GMT');
  assert.equal(f.days, '20454'); // 1,767,225,600 / 86,400
  assert.equal(f.excel, '46023'); // 20,454 + 25,569
  const ms = nbUnixTime({ mode: 'fromTimestamp', timestamp: 1700000000123, unit: 'ms', zone: 'UTC' }).values;
  assert.equal(ms.headline, '2023-11-14T22:13:20.123Z');
  assert.equal(ms.timeUtc, '22:13:20.123');
  assert.equal(ms.seconds, '1700000000');
  const before = nbUnixTime({ mode: 'fromTimestamp', timestamp: -1, unit: 's', zone: 'UTC' }).values;
  assert.equal(before.headline, '1969-12-31T23:59:59Z');
});

test('unix time: date to timestamp, 2038 and the limits', () => {
  const v = nbUnixTime({ mode: 'toTimestamp', date: '2038-01-19', time: '03:14', seconds: 7, zone: 'UTC' }).values;
  assert.equal(v.headline, '2147483647');
  assert.equal(v.isoUtc, '2038-01-19T03:14:07Z');
  assert.equal(v.int32, 'fits');
  assert.equal(nbUnixTime({ mode: 'toTimestamp', date: '2038-01-19', time: '03:14', seconds: 8, zone: 'UTC' }).values.int32, 'overflows');
  assert.equal(nbUnixTime({ mode: 'toTimestamp', date: '1970-01-01', time: '00:00', seconds: 0 }).values.headline, '0');
  // Before 1 March 1900 the spreadsheet serial is left out.
  const old = nbUnixTime({ mode: 'toTimestamp', date: '1900-02-28', time: '00:00', seconds: 0 }).values;
  assert.ok(!old.formats.some((r) => r.format === 'excel'));
  throwsCode(() => nbUnixTime({ mode: 'fromTimestamp', timestamp: 253402300800, unit: 's' }), 'above_max', 'timestamp');
  throwsCode(() => nbUnixTime({ mode: 'fromTimestamp', timestamp: -62135596801, unit: 's' }), 'below_min', 'timestamp');
  throwsCode(() => nbUnixTime({ mode: 'fromTimestamp', timestamp: 1.5, unit: 's' }), 'not_an_integer', 'timestamp');
  throwsCode(() => nbUnixTime({ mode: 'toTimestamp', date: '2027-02-30', time: '00:00', seconds: 0 }), 'invalid_date', 'date');
  throwsCode(() => nbUnixTime({ mode: 'toTimestamp', date: '2027-02-03', time: '24:00', seconds: 0 }), 'invalid_time', 'time');
});

test('subnet: 192.168.1.10/24 split into /26', () => {
  const v = nbSubnet({ address: '192.168.1.10', prefix: '24', split: '26' }).values;
  assert.equal(v.headline, '192.168.1.0/24');
  assert.equal(v.netmask, '255.255.255.0');
  assert.equal(v.wildcard, '0.0.0.255');
  assert.equal(v.broadcast, '192.168.1.255');
  assert.equal(v.firstHost, '192.168.1.1');
  assert.equal(v.lastHost, '192.168.1.254');
  assert.equal(v.usableHosts, 254);
  assert.equal(v.totalAddresses, 256);
  assert.equal(v.scope, 'private');
  assert.equal(v.ipClass, 'C');
  assert.equal(v.addressBinary, '11000000.10101000.00000001.00001010');
  assert.equal(v.subnets, 4);
  assert.deepEqual(v.rows[1], { subnet: '192.168.1.64/26', first: '192.168.1.65', last: '192.168.1.126', broadcast: '192.168.1.127', hosts: 62 });
});

test('subnet: prefix or netmask in the address box, /31, /32 and /0', () => {
  const m = nbSubnet({ address: '10.0.0.1 255.255.255.252', prefix: '24', split: '0' }).values;
  assert.equal(m.headline, '10.0.0.0/30');
  assert.equal(m.usableHosts, 2);
  assert.equal(m.rows.length, 1);
  const c = nbSubnet({ address: '172.16.5.4/20', prefix: '24', split: '22' }).values;
  assert.equal(c.headline, '172.16.0.0/20');
  assert.equal(c.broadcast, '172.16.15.255');
  assert.equal(c.usableHosts, 4094);
  assert.equal(c.rows[3].subnet, '172.16.12.0/22');
  const p31 = nbSubnet({ address: '10.1.1.0/31', prefix: '24', split: '24' }).values;
  assert.equal(p31.broadcast, null);
  assert.equal(p31.usableHosts, 2);
  assert.equal(p31.lastHost, '10.1.1.1');
  const p32 = nbSubnet({ address: '8.8.8.8', prefix: '32', split: '32' }).values;
  assert.equal(p32.usableHosts, 1);
  assert.equal(p32.scope, 'public');
  const all = nbSubnet({ address: '1.2.3.4', prefix: '0', split: '8' }).values;
  assert.equal(all.headline, '0.0.0.0/0');
  assert.equal(all.totalAddresses, 4294967296);
  assert.equal(all.subnets, 256);
  assert.equal(all.rows.length, 64); // the table stops at 64 rows
  assert.equal(nbSubnet({ address: '192.168.1.0', prefix: '24', split: '24' }).values.role, 'network');
  assert.equal(nbSubnet({ address: '192.168.1.255', prefix: '24', split: '24' }).values.role, 'broadcastAddress');
});

test('subnet: address ranges and bad input', () => {
  assert.equal(nbScope(nbParseIPv4('100.64.1.1')), 'shared');
  assert.equal(nbScope(nbParseIPv4('172.31.255.255')), 'private');
  assert.equal(nbScope(nbParseIPv4('172.32.0.1')), 'public');
  assert.equal(nbScope(nbParseIPv4('169.254.10.1')), 'linkLocal');
  assert.equal(nbScope(nbParseIPv4('203.0.113.7')), 'documentation');
  assert.equal(nbScope(nbParseIPv4('239.1.1.1')), 'multicast');
  assert.equal(nbScope(nbParseIPv4('255.255.255.255')), 'broadcast');
  throwsCode(() => nbSubnet({ address: '256.1.1.1', prefix: '24', split: '24' }), 'above_max', 'address');
  throwsCode(() => nbSubnet({ address: '10.1.1', prefix: '24', split: '24' }), 'invalid_ip_address', 'address');
  throwsCode(() => nbSubnet({ address: '10.1.1.1/33', prefix: '24', split: '24' }), 'above_max', 'address');
  throwsCode(() => nbSubnet({ address: '10.1.1.1 255.0.255.0', prefix: '24', split: '24' }), 'invalid_ip_address', 'address');
  throwsCode(() => nbSubnet({ address: '10.1.1.1', prefix: '33', split: '24' }), 'above_max', 'prefix');
});

test('leap years: 2028, 2100, 2000 and the edges', () => {
  const v = nbLeapYear({ year: 2028 }).values;
  assert.equal(v.headline, 'leap');
  assert.equal(v.reason, 'div4');
  assert.equal(v.febDays, 29);
  assert.equal(v.feb29, 'tue');
  assert.equal(v.previous, '2024');
  assert.equal(v.next, '2032');
  assert.deepEqual(v.table.slice(0, 3), [{ year: '2028', weekday: 'tue' }, { year: '2032', weekday: 'sun' }, { year: '2036', weekday: 'fri' }]);
  const c = nbLeapYear({ year: 2100 }).values;
  assert.equal(c.headline, 'common');
  assert.equal(c.reason, 'div100');
  assert.equal(c.feb29, null);
  assert.equal(c.next, '2104');
  assert.equal(nbLeapYear({ year: 2000 }).values.reason, 'div400');
  assert.equal(nbLeapYear({ year: 2027 }).values.reason, 'notDiv4');
  assert.equal(nbLeapYear({ year: 3 }).values.previous, null);
  assert.equal(nbLeapYear({ year: 9999 }).values.next, null);
  assert.equal(nbLeapYear({ year: 9999 }).values.table.length, 0);
  assert.deepEqual([1600, 1700, 1900, 2024].map(nbIsLeap), [true, false, false, true]);
  assert.equal(nbWeekday(1970, 1, 1), 4); // a Thursday
  assert.equal(nbWeekday(1, 1, 1), 1); // proleptic Gregorian: a Monday
  throwsCode(() => nbLeapYear({ year: 0 }), 'below_min', 'year');
  throwsCode(() => nbLeapYear({ year: 10000 }), 'above_max', 'year');
});

test('character counter: the sample sentence', () => {
  const v = nbCharCount({ text: 'Pack light, check your passport and download offline maps before you fly. Safe travels!', wpm: 200 }).values;
  assert.equal(v.headline, 87);
  assert.equal(v.noSpaces, 74);
  assert.equal(v.words, 14);
  assert.equal(v.sentences, 2);
  assert.equal(v.readingTime, '4 s'); // 14 / 200 x 60 = 4.2 s
  assert.equal(v.smsEncoding, 'gsm7');
  assert.equal(v.smsSegments, 1);
  assert.deepEqual(v.limits[1], { field: 'titleTag', limit: 60, used: 87, left: -27 });
});

test('character counter: SMS encodings and segments, emoji, reading time', () => {
  // Euro and brackets are GSM-7 extension characters: two septets each.
  const e = nbCharCount({ text: 'Pay 5 € [cash]', wpm: 200 }).values;
  assert.equal(e.headline, 14);
  assert.equal(e.limits[0].used, 17);
  assert.equal(nbCharCount({ text: 'a'.repeat(160), wpm: 200 }).values.smsSegments, 1);
  assert.equal(nbCharCount({ text: 'a'.repeat(161), wpm: 200 }).values.smsSegments, 2);
  assert.equal(nbCharCount({ text: 'a'.repeat(306), wpm: 200 }).values.smsSegments, 2);
  assert.equal(nbCharCount({ text: 'a'.repeat(307), wpm: 200 }).values.smsSegments, 3);
  // 152 septets, then a two-septet character does not fit in part one.
  assert.equal(nbCharCount({ text: 'a'.repeat(152) + '€' + 'a'.repeat(7), wpm: 200 }).values.smsSegments, 2);
  const u = nbCharCount({ text: 'Landed 🎉', wpm: 200 }).values;
  assert.equal(u.headline, 8);
  assert.equal(u.utf16, 9);
  assert.equal(u.utf8, 11);
  assert.equal(u.smsEncoding, 'ucs2');
  assert.equal(u.limits[0].used, 9);
  assert.equal(nbCharCount({ text: 'ü'.repeat(70), wpm: 200 }).values.smsSegments, 1); // ü is in GSM-7
  assert.equal(nbCharCount({ text: 'ç'.repeat(71), wpm: 200 }).values.smsSegments, 2); // ç is not: UCS-2, 67 per part
  assert.equal(nbCharCount({ text: Array(300).fill('word').join(' '), wpm: 200 }).values.readingTime, '1 min 30 s');
  assert.equal(nbCharCount({ text: 'No end here', wpm: 200 }).values.sentences, 1);
  assert.equal(nbCharCount({ text: 'One. Two! Three?', wpm: 200 }).values.sentences, 3);
  throwsCode(() => nbCharCount({ text: '   ', wpm: 200 }), 'required', 'text');
  throwsCode(() => nbCharCount({ text: 'a', wpm: 10 }), 'below_min', 'wpm');
});

test('number to words: cheque, British and big numbers', () => {
  const v = nbNumberWords({ number: '1234.45', style: 'us' }).values;
  assert.equal(v.headline, 'one thousand two hundred thirty-four point four five');
  assert.equal(v.cheque, 'One thousand two hundred thirty-four and 45/100');
  assert.equal(v.ordinal, null);
  assert.equal(v.digits, '1,234.45');
  assert.deepEqual(v.groups, [{ scale: 'thousand', digits: '1', words: 'one' }, { scale: 'units', digits: '234', words: 'two hundred thirty-four' }]);
  const uk = nbNumberWords({ number: '1005', style: 'uk' }).values;
  assert.equal(uk.headline, 'one thousand and five');
  assert.equal(uk.ordinal, 'one thousand and fifth');
  assert.equal(nbNumberWords({ number: '120', style: 'uk' }).values.headline, 'one hundred and twenty');
  assert.equal(nbNumberWords({ number: '7,800,000,000', style: 'us' }).values.headline, 'seven billion eight hundred million');
  assert.equal(nbNumberWords({ number: '1000000000000000', style: 'us' }).values.headline, 'one quadrillion');
  assert.equal(nbNumberWords({ number: '-0.5', style: 'us' }).values.headline, 'minus zero point five');
  assert.equal(nbNumberWords({ number: '-0.5', style: 'us' }).values.cheque, null);
  assert.equal(nbNumberWords({ number: '0', style: 'us' }).values.ordinal, 'zeroth');
  // Cents are rounded half up and can carry into the whole amount.
  assert.equal(nbNumberWords({ number: '10.125', style: 'us' }).values.cheque, 'Ten and 13/100');
  assert.equal(nbNumberWords({ number: '99.999', style: 'us' }).values.cheque, 'One hundred and 00/100');
  assert.deepEqual(['one', 'twenty-one', 'twelve', 'forty', 'one hundred'].map(nbOrdinal), ['first', 'twenty-first', 'twelfth', 'fortieth', 'one hundredth']);
  assert.equal(nbIntegerWords(1000001n), 'one million one');
  assert.equal(nbIntegerWords(1000001n, true), 'one million and one');
  throwsCode(() => nbNumberWords({ number: '1000000000000000.5', style: 'us' }), 'above_max', 'number');
  throwsCode(() => nbNumberWords({ number: '12a', style: 'us' }), 'not_a_number', 'number');
  throwsCode(() => nbNumberWords({ number: '1.1234567', style: 'us' }), 'too_long', 'number');
});

test('colour: #1E90FF in every model, with WCAG contrast', () => {
  const v = nbHexColor({ color: '#1E90FF' }).values;
  assert.equal(v.rgb, 'rgb(30, 144, 255)');
  assert.equal(v.hsl, 'hsl(210, 100%, 56%)');
  assert.equal(v.hsb, 'hsb(210, 88%, 100%)');
  assert.equal(v.cmyk, 'cmyk(88%, 44%, 0%, 0%)');
  assert.equal(v.luminance, 0.2744);
  assert.equal(v.contrastWhite, '3.23:1');
  assert.equal(v.contrastBlack, '6.48:1');
  assert.equal(v.bestText, 'black');
  assert.deepEqual(v.checks[0], { check: 'aaNormal', required: '4.5:1', white: 'fail', black: 'pass' });
  assert.deepEqual(v.checks[1], { check: 'aaLarge', required: '3:1', white: 'pass', black: 'pass' });
});

test('colour: input forms and the extremes', () => {
  assert.deepEqual(nbParseColor('#fff'), [255, 255, 255]);
  assert.deepEqual(nbParseColor('1e90ff'), [30, 144, 255]);
  assert.deepEqual(nbParseColor('rgb(255, 99, 71)'), [255, 99, 71]);
  assert.deepEqual(nbParseColor('255 99 71'), [255, 99, 71]);
  assert.deepEqual(nbParseColor('hsl(150, 60%, 35%)'), [36, 143, 89]);
  assert.deepEqual(nbParseColor('hsb(210, 88%, 100%)'), [31, 143, 255]); // G = 255 x (1 - 0.88 x 30 / 60)
  assert.deepEqual(nbParseColor('cmyk(0%, 61%, 72%, 0%)'), [255, 99, 71]);
  assert.deepEqual(nbParseColor('0, 100, 100, 0'), [255, 0, 0]);
  assert.equal(nbHexColor({ color: '#000000' }).values.contrastWhite, '21.00:1');
  assert.equal(nbHexColor({ color: '#000' }).values.cmyk, 'cmyk(0%, 0%, 0%, 100%)');
  assert.equal(nbHexColor({ color: '#FFFFFF' }).values.contrastBlack, '21.00:1');
  assert.equal(nbLuminance([128, 128, 128]).toFixed(4), '0.2159');
  // #777777 is 4.47:1 with white: it fails AA for normal text (cut, not rounded up to 4.5).
  const grey = nbHexColor({ color: '#777' }).values;
  assert.equal(grey.contrastWhite, '4.47:1');
  assert.equal(grey.checks[0].white, 'fail');
  throwsCode(() => nbParseColor('#12345g'), 'invalid_color', 'color');
  throwsCode(() => nbParseColor('#1234'), 'invalid_color', 'color');
  throwsCode(() => nbParseColor('rgb(256, 0, 0)'), 'above_max', 'color');
  throwsCode(() => nbParseColor('rgb(1, 2)'), 'invalid_color', 'color');
  throwsCode(() => nbParseColor('hsl(10, 120%, 50%)'), 'above_max', 'color');
  throwsCode(() => nbParseColor('rgb(a, b, c)'), 'not_a_number', 'color');
});

test('aspect ratio: simplify and find', () => {
  const v = nbAspectRatio({ mode: 'simplify', width: 1920, height: 1080, ratio: '16:9' }).values;
  assert.equal(v.headline, '16:9');
  assert.equal(v.decimal, '1.778:1');
  assert.equal(v.megapixels, 2.07);
  assert.equal(v.screens.find((s) => s.name === 'fhd').match, 'same');
  assert.equal(v.screens.find((s) => s.name === 'wxga').match, 'close'); // 683:384 is within 1%
  const w = nbAspectRatio({ mode: 'simplify', width: 1366, height: 768, ratio: '16:9' }).values;
  assert.equal(w.headline, '683:384');
  assert.equal(w.nearest, '16:9');
  const uw = nbAspectRatio({ mode: 'simplify', width: 2560, height: 1080, ratio: '16:9' }).values;
  assert.equal(uw.headline, '64:27');
  assert.equal(uw.nearest, '2.39:1'); // 2.370 is nearer 2.39 than 21:9 (2.333)
  const h = nbAspectRatio({ mode: 'findHeight', width: 1280, height: 1, ratio: '16:9' }).values;
  assert.equal(h.headline, '1280 x 720');
  assert.equal(h.height, 720);
  assert.equal(h.rounded, null);
  const c = nbAspectRatio({ mode: 'findWidth', width: 1, height: 800, ratio: '2.39:1' }).values;
  assert.equal(c.headline, '1912 x 800');
  assert.equal(c.ratio, '239:100');
  const r = nbAspectRatio({ mode: 'findHeight', width: 1000, height: 1, ratio: '16/9' }).values;
  assert.equal(r.height, 562.5);
  assert.equal(r.rounded, '1000 x 563');
  assert.equal(nbAspectRatio({ mode: 'simplify', width: 1080, height: 1920, ratio: '1' }).values.orientation, 'portrait');
  assert.deepEqual(nbSimplify(2.5, 1), [5, 2]);
});

test('aspect ratio: bad input', () => {
  throwsCode(() => nbAspectRatio({ mode: 'findHeight', width: 100, height: 1, ratio: '16-9' }), 'invalid_ratio', 'ratio');
  throwsCode(() => nbAspectRatio({ mode: 'findHeight', width: 100, height: 1, ratio: '0:9' }), 'below_min', 'ratio');
  throwsCode(() => nbAspectRatio({ mode: 'simplify', width: 0, height: 1, ratio: '16:9' }), 'below_min', 'width');
  throwsCode(() => nbAspectRatio({ mode: 'zoom', width: 1, height: 1, ratio: '16:9' }), 'invalid_option', 'mode');
});
