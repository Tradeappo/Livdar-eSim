// The cookie and privacy policies corrected on 28 December 2026 (en, de, ro):
// the contact address the privacy page gives is the one Cloudflare Email
// Routing delivers, every cookie the site and the app set is named, and the
// pages pass the legal gate that would otherwise unpublish them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { IDENTITY, legalContent, legalProblems } from '../lib/content/index.js';

const LOCALES = ['en', 'de', 'ro'];

test('the privacy pages give hello@livdar.com and no longer the old address', () => {
  assert.equal(IDENTITY.contactEmail, 'hello@livdar.com');
  for (const locale of LOCALES) {
    const text = JSON.stringify(legalContent(locale, 'privacy'));
    assert.ok(text.includes('hello@livdar.com'), locale);
    assert.ok(!text.includes('livdarlive@gmail.com'), locale);
  }
});

test('the cookie pages name the three necessary cookies', () => {
  for (const locale of LOCALES) {
    const text = JSON.stringify(legalContent(locale, 'cookies'));
    for (const name of ['livdar_consent', 'livdar_session', 'livdar_media']) assert.ok(text.includes(name), `${locale} ${name}`);
  }
});

test('all six pages pass the legal gate', () => {
  for (const locale of LOCALES) for (const kind of ['privacy', 'cookies']) assert.deepEqual(legalProblems(locale, kind), [], `${locale} ${kind}`);
});

test('the privacy pages name Panoramax, whose street photos the app page /local loads directly', () => {
  for (const locale of LOCALES) assert.ok(JSON.stringify(legalContent(locale, 'privacy')).includes('Panoramax'), locale);
});
