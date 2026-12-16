// The Romanian privacy page must state the same consent facts as the English one:
// what the analytics cookies are for, and how consent is withdrawn (delete the
// livdar_consent cookie, the banner asks again: see components/ConsentBanner.jsx).
// Romanian copy must use diacritics in "consimțământ".
import test from 'node:test';
import assert from 'node:assert/strict';
import { legal as ro } from '../lib/content/ro/legal.js';
import { CONSENT_COOKIE } from '../lib/analytics.js';

const analiza = ro.privacy.sections.analiza.body.join(' ');

test('RO analytics section explains the purpose of the analytics cookies', () => {
  assert.match(analiza, /pentru a recunoaște o sesiune/);
});

test('RO analytics section describes withdrawal via the consent cookie and banner', () => {
  assert.ok(analiza.includes(CONSENT_COOKIE), 'mentions ' + CONSENT_COOKIE);
  assert.match(analiza, /retrage oricând ștergând cookie-ul livdar_consent/);
  assert.match(analiza, /răspunzând din nou la banner/);
  assert.match(analiza, /articolului 6 alineatul 1 litera a/);
});

test('RO legal copy has no "consimtamant" without diacritics', () => {
  const all = JSON.stringify(ro);
  assert.doesNotMatch(all, /consimtam/i);
  assert.doesNotMatch(all, /urmatoarea/);
});
