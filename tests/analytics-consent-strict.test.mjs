// Google Consent Mode must be granted only by a real boolean true. The consent cookie
// is parsed by readConsent() and can be hand-edited, so a truthy non-boolean such as
// "true", 1 or "yes" must leave analytics and ad storage denied.
import test from 'node:test';
import assert from 'node:assert/strict';
import { consentUpdateFrom, CONSENT_COOKIE, CONSENT_VERSION, readConsent } from '../lib/analytics.js';

const AD_KEYS = ['ad_storage', 'ad_user_data', 'ad_personalization', 'personalization_storage'];

function assertMarketing(update, expected) {
  for (const k of AD_KEYS) assert.equal(update[k], expected, k);
}

test('boolean choices map to granted/denied', () => {
  const all = consentUpdateFrom({ statistics: true, marketing: true });
  assert.equal(all.analytics_storage, 'granted');
  assertMarketing(all, 'granted');

  const none = consentUpdateFrom({ statistics: false, marketing: false });
  assert.equal(none.analytics_storage, 'denied');
  assertMarketing(none, 'denied');

  const statsOnly = consentUpdateFrom({ statistics: true, marketing: false });
  assert.equal(statsOnly.analytics_storage, 'granted');
  assertMarketing(statsOnly, 'denied');

  const marketingOnly = consentUpdateFrom({ statistics: false, marketing: true });
  assert.equal(marketingOnly.analytics_storage, 'denied');
  assertMarketing(marketingOnly, 'granted');

  for (const u of [all, none, statsOnly, marketingOnly]) {
    assert.equal(u.functionality_storage, 'granted');
    assert.equal(u.security_storage, 'granted');
  }
});

test('truthy non-boolean values never grant consent', () => {
  for (const v of ['true', 1, 'yes', {}, [1]]) {
    const u = consentUpdateFrom({ statistics: v, marketing: v });
    assert.equal(u.analytics_storage, 'denied', 'statistics ' + JSON.stringify(v));
    assertMarketing(u, 'denied');
  }
});

test('missing choice is denied', () => {
  for (const c of [null, undefined, {}]) {
    const u = consentUpdateFrom(c);
    assert.equal(u.analytics_storage, 'denied');
    assertMarketing(u, 'denied');
  }
});

test('a hand-edited cookie with string/number values does not grant via readConsent', () => {
  const prev = globalThis.document;
  try {
    for (const v of ['true', 1, 'yes']) {
      globalThis.document = {
        cookie: CONSENT_COOKIE + '=' + encodeURIComponent(JSON.stringify({ v: CONSENT_VERSION, statistics: v, marketing: v })),
      };
      const stored = readConsent();
      assert.ok(stored, 'cookie still parses (version check unchanged)');
      const u = consentUpdateFrom(stored);
      assert.equal(u.analytics_storage, 'denied');
      assertMarketing(u, 'denied');
    }
    // A legitimate cookie as writeConsent stores it still grants.
    globalThis.document = {
      cookie: CONSENT_COOKIE + '=' + encodeURIComponent(JSON.stringify({ v: CONSENT_VERSION, statistics: true, marketing: false, ts: 1 })),
    };
    const u = consentUpdateFrom(readConsent());
    assert.equal(u.analytics_storage, 'granted');
    assertMarketing(u, 'denied');
  } finally {
    if (prev === undefined) delete globalThis.document;
    else globalThis.document = prev;
  }
});
