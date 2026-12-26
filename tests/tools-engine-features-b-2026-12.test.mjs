// Features added to existing tools in December 2026 (batch b): new ways to
// enter or read a result, kept additive. Default inputs and worked examples
// keep their results; each test checks the new feature against values worked
// out by hand, as noted next to them, and checks that every localized page of
// the tool translates the new strings.
import test from 'node:test';
import assert from 'node:assert/strict';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { LOCALE_PACKS } from '../lib/tools-engine/i18n/client.js';

const run = (slug, input = {}) => {
  const t = engineToolBySlug(slug);
  return runTool(t, { ...resolveDefaults(t, { today: '2026-12-27', localZone: 'UTC' }), ...input });
};
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} vs ${b}`);
const entries = (slug) => Object.entries(LOCALE_PACKS).map(([lang, p]) => [lang, p.tools?.[slug]]).filter(([, e]) => e);

test('pounds-to-stone: stone and pounds as a result and as an entry', () => {
  // 150 lb = 10 x 14 + 10 lb, so 10 st 10 lb; the decimal stays 150 / 14 = 10.714 st.
  let r = run('pounds-to-stone');
  assert.ok(r.ok);
  near(r.values.headline.n, 150 / 14);
  assert.equal(r.values.stonePounds, '10 st 10 lb');
  // 10 st and 10 lb entered together: 10 x 14 + 10 = 150 lb = 150 x 0.45359237 = 68.0388555 kg.
  r = run('pounds-to-stone', { value: 10, from: 'st', plusLb: 10 });
  near(r.values.headline.n, 150);
  assert.equal(r.values.headline.u, 'lb');
  near(r.values.kg.n, 68.0388555);
  // 9.5 st = 133 lb = 9 x 14 + 7, so 9 st 7 lb.
  assert.equal(run('pounds-to-stone', { value: 9.5, from: 'st' }).values.stonePounds, '9 st 7 lb');
  // The pounds field only counts with stone: with pounds chosen it changes nothing.
  assert.deepEqual(run('pounds-to-stone', { value: 150, from: 'lb', plusLb: 10 }).values, run('pounds-to-stone').values);
  const tool = engineToolBySlug('pounds-to-stone');
  assert.deepEqual(tool.inputs.find((i) => i.name === 'plusLb').showWhen, { field: 'from', in: ['st'] });
  assert.ok(!tool.limits.join(' ').includes('multiply the part after the point'));
  // Every localized page names the new field, the new stat and the method line.
  const langs = entries('pounds-to-stone');
  assert.equal(langs.length, 9);
  for (const [lang, e] of langs) {
    assert.ok(e.labels?.plusLb, `${lang} label`);
    assert.ok(e.out?.stonePounds, `${lang} stat`);
    assert.equal(e.method.length, tool.method.length, `${lang} method`);
    assert.ok(e.method.some((m) => m.includes('10 st 10 lb')), `${lang} method line`);
  }
});

test('feet-to-cm: feet and inches as a result and as an entry', () => {
  // 180 cm / 2.54 = 70.866 in = 5 x 12 + 10.866, so 5 ft 10.9 in.
  assert.equal(run('feet-to-cm', { value: 180, from: 'cm' }).values.feetInches, '5 ft 10.9 in');
  // The default 6 ft = 72 in exactly: 6 ft 0 in, and still 182.88 cm.
  const d = run('feet-to-cm');
  near(d.values.headline.n, 182.88);
  assert.equal(d.values.feetInches, '6 ft 0 in');
  // 5 ft 10 in entered together: (5 x 12 + 10) x 2.54 = 177.8 cm.
  const r = run('feet-to-cm', { value: 5, from: 'ft', plusIn: 10 });
  near(r.values.headline.n, 177.8);
  near(r.values.in.n, 70);
  // The inches field only counts with feet chosen.
  assert.deepEqual(run('feet-to-cm', { value: 180, from: 'cm', plusIn: 10 }).values, run('feet-to-cm', { value: 180, from: 'cm' }).values);
  const tool = engineToolBySlug('feet-to-cm');
  assert.deepEqual(tool.inputs.find((i) => i.name === 'plusIn').showWhen, { field: 'from', in: ['ft'] });
  assert.ok(!tool.limits.join(' ').includes('convert the inches separately'));
  const langs = entries('feet-to-cm');
  assert.equal(langs.length, 9);
  for (const [lang, e] of langs) {
    assert.ok(e.labels?.plusIn && e.out?.feetInches, lang);
    assert.equal(e.method.length, tool.method.length, `${lang} method`);
  }
});
