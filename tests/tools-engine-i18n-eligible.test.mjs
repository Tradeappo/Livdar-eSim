// Central localization of eligible pages (lib/tools-engine/i18n/auto/eligible.js,
// docs/seo-microtools/LOCALIZATION_PIPELINE.md): the translation memory builds
// a page only for a listed pair, every listed pair has a complete page, every
// string is translated, slugs are unique per language, the hreflang cluster is
// valid, and nothing generated is approved.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PAGE_TOOLS, engineToolBySlug } from '../lib/tools-engine/tools.js';
import { ELIGIBLE, MARKET_DEFAULTS, NEUTRAL_TEXT, FAQ_SKIP, EXTRA_RUNTIME, isEligible, eligiblePairs, neutralText } from '../lib/tools-engine/i18n/auto/eligible.js';
import { writesEnglishText } from '../lib/tools-engine/i18n/auto/tm.js';
import { auditLanguage, loadPlaces } from '../lib/tools-engine/i18n/audit.js';
import { LOCALE_PACKS, LOCALIZED_PAGES, APPROVED_LOCALIZATIONS, localizeTool, toolAlternates, routedLocalizedPages, localizedRobots, localizedPath, memoryFaq, translateAssumption } from '../lib/tools-engine/i18n/index.js';
import { TM_PENDING } from '../lib/tools-engine/i18n/client.js';
import { APPROVED_LOCALIZED_SLUGS } from '../lib/tools-engine/i18n/edge-paths.js';
import { HOME_PLACES } from '../lib/tools-engine/i18n/home-places.js';
import { ENGINE_FAQ, faqProblems } from '../lib/tools-engine/faq.js';

const MEMORY = LOCALIZED_PAGES.filter((p) => p.generated === 'tm');
const key = (p) => `${p.lang}:${p.enSlug}`;
const WAVE3A = new Set([...fs.readFileSync(new URL('../docs/seo-microtools/WAVE3_CANDIDATE.md', import.meta.url), 'utf8').matchAll(/\/en\/toolkit\/([a-z0-9-]+)\//g)].map((m) => m[1]));
const PROD = { VERCEL_ENV: 'production' };
const PREVIEW = { VERCEL_ENV: 'preview' };
const DASH = /[\u2010-\u2015\u2212]/;

test('eligible: no memory page for a tool or language that is not listed', () => {
  assert.ok(MEMORY.length > 0);
  for (const p of MEMORY) assert.ok(isEligible(p.lang, p.enSlug), `${key(p)} is not eligible`);
  // Every engine tool and language: the memory never builds an unlisted page.
  for (const [lang, pack] of Object.entries(LOCALE_PACKS)) {
    for (const [enSlug, t] of Object.entries(pack.tools)) if (t.auto === 'tm') assert.ok(ELIGIBLE[lang]?.[enSlug], `${lang}:${enSlug}`);
  }
});

test('eligible: every listed pair has a complete page (hand-written or memory) and fits the rule', () => {
  assert.deepEqual(TM_PENDING, []);
  const pairs = eligiblePairs();
  assert.ok(pairs.length >= 10);
  for (const { lang, enSlug, scope } of pairs) {
    const tool = engineToolBySlug(enSlug);
    assert.ok(tool, enSlug);
    assert.ok(LOCALE_PACKS[lang]?.tools[enSlug], `${lang}:${enSlug} has no page`);
    // (a) live in English or a member of a planned wave.
    assert.ok(['live', 'wave3a', 'wave4', 'wave5', 'batch40'].includes(scope), `${lang}:${enSlug} scope ${scope}`);
    if (scope === 'live') assert.equal(tool.status, 'APPROVED', `${enSlug} is not live`);
    if (scope === 'wave3a') assert.ok(WAVE3A.has(enSlug), `${enSlug} is not in WAVE3_CANDIDATE.md`);
    if (scope === 'batch40') assert.equal(tool.batch, 40, `${enSlug} is not a batch 40 tool`);
    // (c) never a health, regulated, gambling or BLOCKED tool.
    assert.notEqual(tool.status, 'BLOCKED', enSlug);
    assert.ok(!['health', 'regulated'].includes(tool.riskClass), `${enSlug} riskClass ${tool.riskClass}`);
    assert.notEqual(enSlug, 'odds-calculator');
  }
});

test('eligible: every string of a generated page is translated (audit 0), questions included', async () => {
  const places = await loadPlaces();
  for (const lang of Object.keys(ELIGIBLE)) {
    const gaps = auditLanguage(lang, { places }).filter((g) => isEligible(lang, g.slug));
    assert.deepEqual(gaps, [], lang);
  }
  for (const p of MEMORY) {
    const en = ENGINE_FAQ[p.enSlug] || [];
    const faq = memoryFaq(p.lang, p.enSlug);
    if (!en.length || FAQ_SKIP[key(p)]) { assert.deepEqual(faq, [], key(p)); continue; }
    assert.equal(faq.length, en.length, `${key(p)} questions`);
    assert.deepEqual(faqProblems(faq), [], key(p));
    faq.forEach((f, i) => { assert.notEqual(f.q, en[i].q, key(p)); assert.notEqual(f.a, en[i].a, key(p)); });
  }
  // Texts the automatic runs do not reach are translated too.
  for (const [slug, list] of Object.entries(EXTRA_RUNTIME)) {
    for (const lang of Object.keys(ELIGIBLE).filter((l) => isEligible(l, slug))) {
      for (const a of list) assert.notEqual(translateAssumption(lang, a), a, `${lang}:${slug} ${a}`);
    }
  }
});

test('eligible: unique localized slug per language, never an English slug, no dash variant', () => {
  const english = new Set(PAGE_TOOLS.map((t) => t.slug));
  for (const lang of new Set(LOCALIZED_PAGES.map((p) => p.lang))) {
    const slugs = LOCALIZED_PAGES.filter((p) => p.lang === lang).map((p) => p.slug);
    assert.equal(new Set(slugs).size, slugs.length, lang);
  }
  for (const p of MEMORY) {
    assert.match(p.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/, key(p));
    assert.ok(!english.has(p.slug), `${key(p)} uses an English slug`);
    const t = localizeTool(engineToolBySlug(p.enSlug), p.lang);
    for (const s of [t.name, t.title, t.description, t.h1, t.intro, t.answer, ...t.method, ...t.limits]) assert.ok(!DASH.test(s), `${key(p)} dash: ${s}`);
  }
});

test('eligible: hreflang cluster on previews, nothing indexable or alternate on production', () => {
  for (const p of MEMORY) {
    const enPath = `/en/toolkit/${p.enSlug}/`;
    const alt = toolAlternates(p.enSlug, enPath, PREVIEW);
    assert.equal(alt[0][0], 'en', key(p));
    assert.equal(alt[0][1], enPath);
    const langs = alt.map(([l]) => l);
    assert.equal(new Set(langs).size, langs.length, `${key(p)} duplicate language`);
    assert.ok(alt.some(([l, path]) => l === p.lang && path === localizedPath(p.lang, p.slug)), `${key(p)} missing from its cluster`);
    // Each member of the cluster is a page of the same English tool.
    for (const [l, path] of alt.slice(1)) assert.ok(LOCALIZED_PAGES.some((x) => x.enSlug === p.enSlug && x.lang === l && localizedPath(l, x.slug) === path), `${key(p)} ${l}`);
    // Generated pages are never approved: not routed, not indexable, not an alternate on production.
    assert.ok(!APPROVED_LOCALIZATIONS.includes(key(p)), key(p));
    assert.ok(!APPROVED_LOCALIZED_SLUGS.includes(`${p.lang}:${p.slug}`), key(p));
    assert.ok(!routedLocalizedPages(PROD).some((x) => x.lang === p.lang && x.slug === p.slug), key(p));
    assert.deepEqual(localizedRobots(p, PROD), { index: false, follow: true });
    const prodAlt = toolAlternates(p.enSlug, enPath, PROD) || [];
    assert.ok(!prodAlt.some(([l]) => l === p.lang), `${key(p)} alternate on production`);
  }
});

test('eligible: market defaults and language neutral results', () => {
  for (const [k, d] of Object.entries(MARKET_DEFAULTS)) {
    const [lang, slug] = k.split(':');
    assert.ok(isEligible(lang, slug), k);
    const t = localizeTool(engineToolBySlug(slug), lang);
    for (const [name, v] of Object.entries(d)) {
      const f = t.inputs.find((x) => x.name === name);
      assert.ok(f, `${k} ${name}`);
      if (f.options) assert.ok(f.options.some((o) => o.value === v), `${k} ${name}=${v}`);
      assert.deepEqual(f.default, v, `${k} ${name}`);
    }
  }
  // A place input opens on the reader's home city; money on the market currency.
  for (const p of MEMORY) {
    const t = localizeTool(engineToolBySlug(p.enSlug), p.lang);
    for (const f of t.inputs.filter((x) => x.type === 'place' && x.default?.kind)) assert.deepEqual(f.default, HOME_PLACES[p.lang][f.default.kind], key(p));
  }
  // A text result is allowed only where the registry says it carries no words.
  for (const [slug, paths] of Object.entries(NEUTRAL_TEXT)) {
    const tool = engineToolBySlug(slug);
    assert.ok(writesEnglishText(tool, []), `${slug} needs no entry`);
    assert.ok(!writesEnglishText(tool), slug);
    const o = tool.output;
    const known = [...[o.headline, ...(o.stats || [])].filter(Boolean).map((x) => x.path), ...(o.table?.columns || []).map((c) => `table.${c.path}`)];
    for (const p of paths) assert.ok(known.includes(p), `${slug} ${p}`);
  }
  assert.ok(neutralText('US 8 = UK 12 = EU 38') && neutralText('UTC+09:00') && neutralText('XXL') && neutralText('22:30'));
  assert.ok(!neutralText('Go to bed') && !neutralText('Size 8'));
});

test('a label shared by two tools keeps the meaning of its own tool', () => {
  const page = (lang, slug) => LOCALE_PACKS[lang].tools[slug];
  // "Base b" is a side of a trapezoid and the base of a logarithm.
  for (const lang of ['es', 'pt', 'pl', 'ja']) {
    assert.doesNotMatch(page(lang, 'log-calculator').labels.base, /\(|（/, lang);
    assert.match(Object.values(page(lang, 'trapezoid-area-calculator').out).join('|'), /\(|（/, lang);
  }
  assert.doesNotMatch(JSON.stringify(page('fr', 'sphere-volume-calculator').out), /boîte/);
});
