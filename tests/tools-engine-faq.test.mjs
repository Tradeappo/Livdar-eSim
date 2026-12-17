import test from 'node:test';
import assert from 'node:assert/strict';
import { ENGINE_FAQ, FAQ_L10N, faqFor, faqProblems } from '../lib/tools-engine/faq.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { checkTool } from '../lib/tools-engine/quality-gate.js';
import { LOCALE_PACKS } from '../lib/tools-engine/i18n/index.js';

const DASHES = /[\u2010-\u2015\u2212]/;

test('every FAQ belongs to an engine tool and passes the FAQ rules', () => {
  for (const [slug, list] of Object.entries(ENGINE_FAQ)) {
    assert.ok(engineToolBySlug(slug), `unknown tool ${slug}`);
    assert.deepEqual(faqProblems(list), [], slug);
    for (const { q, a } of list) assert.ok(!DASHES.test(q + a), `dash in ${slug}`);
  }
});

test('the gate reports a broken FAQ and accepts a tool without one', () => {
  assert.deepEqual(faqProblems([]), []);
  assert.ok(faqProblems([{ q: 'One', a: 'short' }]).length >= 2);
  const t = engineToolBySlug('nearest-airport-finder');
  assert.ok(checkTool(t).checks.find((c) => c.id === 'content.faq').pass);
});

test('a localized page never falls back to English questions', () => {
  for (const lang of Object.keys(LOCALE_PACKS)) {
    for (const slug of Object.keys(ENGINE_FAQ)) {
      const own = FAQ_L10N[lang]?.[slug] || [];
      assert.deepEqual(faqFor(slug, lang), own);
      if (own.length) assert.deepEqual(faqProblems(own), [], `${lang} ${slug}`);
    }
  }
  assert.equal(faqFor('nearest-airport-finder', 'en').length, ENGINE_FAQ['nearest-airport-finder'].length);
});

test('localized questions exist only for localized pages and match the English count', async () => {
  const { LOCALIZED_PAGES } = await import('../lib/tools-engine/i18n/index.js');
  for (const [lang, bySlug] of Object.entries(FAQ_L10N)) {
    for (const [slug, list] of Object.entries(bySlug)) {
      assert.ok(LOCALIZED_PAGES.some((p) => p.lang === lang && p.enSlug === slug), `${lang} ${slug} has no page`);
      assert.equal(list.length, ENGINE_FAQ[slug].length, `${lang} ${slug}`);
      for (const { q, a } of list) assert.ok(!DASHES.test(q + a), `dash in ${lang} ${slug}`);
    }
  }
});
