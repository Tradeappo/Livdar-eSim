// Family codes: QR payloads and sizes, GS1 check digits, EAN/UPC/EAN-8 and
// Code 128 module patterns (checked bit for bit against JsBarcode 3.11.6 and,
// for QR, by decoding with jsQR 1.4.0 during development).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cdQr, cdBarcode, cdPayload, gs1Check, encodeCode128B, encodeEan13 } from '../lib/tools-engine/families/codes/engines.js';
import { EngineInputError } from '../lib/tools-engine/core.js';

const throwsCode = (fn, code, field) => assert.throws(fn, (e) => e instanceof EngineInputError && e.code === code && (!field || e.field === field));

test('qr: version and size grow with content and level', () => {
  const a = cdQr({ kind: 'url', text: 'https://livdar.com', level: 'M' }).values;
  assert.equal(a.version, 2); assert.equal(a.modules, 25); assert.equal(a.code.matrix.length, 25);
  assert.ok(a.code.matrix.every((r) => r.length === 25 && /^[01]+$/.test(r)));
  // Finder pattern in the top left corner.
  assert.deepEqual(a.code.matrix.slice(0, 7).map((r) => r.slice(0, 7)), ['1111111', '1000001', '1011101', '1011101', '1011101', '1000001', '1111111']);
  assert.equal(cdQr({ kind: 'text', text: 'Hi', level: 'L' }).values.version, 1);
  assert.equal(cdQr({ kind: 'text', text: 'x'.repeat(1500), level: 'L' }).values.version, 28);
  throwsCode(() => cdQr({ kind: 'text', text: 'x'.repeat(1500), level: 'H' }), 'too_long', 'text');
  assert.equal(cdQr({ kind: 'text', text: 'Zażółć', level: 'M' }).values.bytes, 10);
  throwsCode(() => cdQr({ kind: 'text', text: 'a', level: 'X' }), 'invalid_option', 'level');
});

test('qr: payload formats', () => {
  assert.equal(cdPayload({ kind: 'url', text: 'livdar.com' }), 'https://livdar.com');
  assert.equal(cdPayload({ kind: 'url', text: 'mailto:a@b.c' }), 'mailto:a@b.c');
  assert.equal(cdPayload({ kind: 'wifi', ssid: 'My;Net', password: 'p:a"ss', security: 'WPA' }), 'WIFI:T:WPA;S:My\\;Net;P:p\\:a\\"ss;;');
  assert.equal(cdPayload({ kind: 'wifi', ssid: 'Cafe', security: 'nopass', hidden: true }), 'WIFI:T:nopass;S:Cafe;H:true;;');
  assert.equal(cdPayload({ kind: 'phone', text: '+40 (21) 555-0100' }), 'tel:+40215550100');
  throwsCode(() => cdPayload({ kind: 'phone', text: 'call me' }), 'not_a_number', 'text');
  throwsCode(() => cdPayload({ kind: 'wifi', ssid: 'x', password: '', security: 'WPA' }), 'required', 'password');
  // The Wi-Fi password is never echoed in the visible content line.
  assert.doesNotMatch(cdQr({ kind: 'wifi', ssid: 'Home', password: 'secret123', security: 'WPA', level: 'M' }).values.content, /secret123/);
});

test('gs1: check digits', () => {
  assert.equal(gs1Check('400638133393'), 1);
  assert.equal(gs1Check('590123412345'), 7);
  assert.equal(gs1Check('03600029145'), 2);
  assert.equal(gs1Check('9638507'), 4);
});

test('barcodes: patterns, check digit added or verified', () => {
  const e = cdBarcode({ type: 'ean13', value: '400638133393' }).values;
  assert.equal(e.headline, '4006381333931'); assert.equal(e.checkNote, 'Check digit added');
  assert.equal(e.code.bars.length, 95);
  assert.equal(e.code.bars, encodeEan13('4006381333931'));
  assert.equal(e.code.bars.slice(0, 3), '101'); assert.equal(e.code.bars.slice(45, 50), '01010');
  assert.equal(cdBarcode({ type: 'ean13', value: '4006381333931' }).values.checkNote, 'Check digit verified');
  throwsCode(() => cdBarcode({ type: 'ean13', value: '4006381333932' }), 'invalid_text', 'value');
  throwsCode(() => cdBarcode({ type: 'ean13', value: '12345' }), 'below_min', 'value');
  throwsCode(() => cdBarcode({ type: 'ean13', value: '12345678901234' }), 'above_max', 'value');
  assert.equal(cdBarcode({ type: 'upca', value: '03600029145' }).values.headline, '036000291452');
  assert.equal(cdBarcode({ type: 'ean8', value: '9638507' }).values.code.bars.length, 67);
  // JsBarcode 3.11.6 CODE128B("Hello World"), checked during development.
  const c = encodeCode128B('Hello World');
  assert.equal(c.bars.length, 11 * 13 + 13);
  assert.equal(c.bars.slice(0, 11), '11010010000');
  assert.equal(c.bars.slice(-13), '1100011101011');
  throwsCode(() => cdBarcode({ type: 'code128', value: 'Zürich' }), 'invalid_text', 'value');
});
