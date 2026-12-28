// Second independent audit of approved tools (28 December 2026): small
// defects fixed one tool at a time. Each block below failed before its fix.
import test from 'node:test';
import assert from 'node:assert/strict';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool } from '../lib/tools-engine/run.js';
import { MESSAGES } from '../lib/tools-engine/format.js';
import { MESSAGES_FULL } from '../lib/tools-engine/i18n/messages.js';

const run = (slug, input, lang = 'en') => runTool(engineToolBySlug(slug), input, { lang });
const field = (slug, name) => engineToolBySlug(slug).inputs.find((i) => i.name === name);

test('bond yield: years that are not whole coupon periods get an error that says so', () => {
  const base = { price: 950, face: 1000, couponPct: 5 };
  for (const [years, freq] of [[2.3, 'annual'], [2.5, 'annual'], [2.3, 'semiannual']]) {
    const r = run('bond-yield-calculator', { ...base, years, freq });
    assert.equal(r.ok, false, `${years} ${freq}`);
    assert.equal(r.errorCode, 'whole_coupon_periods', `${years} ${freq}`);
    assert.equal(r.field, 'years');
  }
  assert.equal(run('bond-yield-calculator', { ...base, years: 2.5, freq: 'semiannual' }).ok, true);
  assert.match(MESSAGES.whole_coupon_periods, /whole number of coupon periods/);
  assert.match(field('bond-yield-calculator', 'years').hint, /whole years, or half years with semiannual coupons/);
  for (const [lang, m] of Object.entries(MESSAGES_FULL)) {
    assert.ok(m.whole_coupon_periods && m.whole_coupon_periods !== MESSAGES.whole_coupon_periods, lang);
  }
});

test('bond price: the term must be whole coupon periods, as the field and the method say', () => {
  const base = { face: 1000, couponPct: 5, ytmPct: 6 };
  // 2.6 years semiannual used to be priced silently as 5 payments (2.5 years).
  for (const [years, freq] of [[2.6, '2'], [0.25, '1'], [2.25, '2'], [0.5, '1']]) {
    const r = run('bond-price-calculator', { ...base, years, freq });
    assert.equal(r.ok, false, `${years} ${freq}`);
    assert.equal(r.errorCode, 'whole_coupon_periods', `${years} ${freq}`);
  }
  assert.equal(run('bond-price-calculator', { ...base, years: 0.25, freq: '4' }).values.payments, 1);
  assert.equal(run('bond-price-calculator', { ...base, years: 0.25, freq: '12' }).values.payments, 3);
  assert.equal(run('bond-price-calculator', { ...base, years: 2.5, freq: '2' }).values.payments, 5);
  const t = engineToolBySlug('bond-price-calculator');
  assert.equal(field('bond-price-calculator', 'years').min, 0.25);
  assert.match(field('bond-price-calculator', 'years').hint, /Whole coupon periods/);
  assert.match(t.method[0], /must be a whole number/);
});
