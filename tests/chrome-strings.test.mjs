import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chromeStrings, consentStrings, CONSENT_KEYS, ui } from '../lib/content/ui.js';

const TOOLKIT_LANGS = ['fr', 'it', 'es', 'nl', 'pl', 'pt', 'ja', 'ko', 'id', 'hu'];

test('chrome: the skip link and consent banner speak each toolkit language', () => {
  const en = ui('en');
  for (const lang of TOOLKIT_LANGS) {
    const c = consentStrings(lang);
    for (const k of CONSENT_KEYS) assert.ok(c[k], `${lang} ${k}`);
    for (const k of ['consentTitle', 'consentBody', 'consentAccept', 'consentReject', 'consentSave', 'consentFunctionalNote']) assert.notEqual(c[k], en[k], `${lang} ${k} is still English`);
    assert.notEqual(chromeStrings(lang).skipToContent, en.skipToContent, lang);
  }
});

test('chrome: site locales keep their own table', () => {
  assert.equal(chromeStrings('de').skipToContent, 'Zum Inhalt springen');
  assert.equal(chromeStrings('ro').skipToContent, 'Sari la conținut');
  for (const lang of ['en', 'de', 'ro']) {
    assert.deepEqual(consentStrings(lang), Object.fromEntries(CONSENT_KEYS.map((k) => [k, ui(lang)[k]])));
  }
  assert.equal(chromeStrings('xx').skipToContent, ui('en').skipToContent);
});
