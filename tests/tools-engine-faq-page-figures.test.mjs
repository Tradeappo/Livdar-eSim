// Questions written from the page itself (lib/tools-engine/faq-tools.js): every
// figure a question or an answer quotes is on the tool's page, in its texts, its
// default result or its worked examples, so the questions add no figure the tool
// cannot back. Integers 0 to 12 and 100 are free (counts and ratios such as 9/5).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TOOL_FAQ } from '../lib/tools-engine/faq-tools.js';
import { ENGINE_FAQ, FAQ_L10N, faqFor, faqProblems } from '../lib/tools-engine/faq.js';
import { engineToolBySlug, ENGINE_TOOLKIT_REVIEWED } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { formatValue, pick } from '../lib/tools-engine/format.js';
import { exampleResults } from '../lib/tools-engine/examples.js';
import { placeIndex } from '../lib/tools-engine/places.js';
import { TOOL_FAQ_L10N } from '../lib/tools-engine/faq-tools-l10n.js';
import { localizeTool, translateAssumption } from '../lib/tools-engine/i18n/client.js';
import { languageOf } from '../lib/tools-engine/i18n/locales.js';

const places = placeIndex(JSON.parse(readFileSync(new URL('../public/toolkit/data/places.json', import.meta.url), 'utf8')));
const NUM = /(?<![\p{L}\p{N}_.])(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)/gu;
const norm = (s) => {
  const x = s.replace(/,/g, '');
  return x.includes('.') ? x.replace(/0+$/, '').replace(/\.$/, '').replace(/^0+(?=\d)/, '') : x.replace(/^0+(?=\d)/, '');
};
const figures = (text) => [...String(text).matchAll(NUM)].map((m) => norm(m[1]));
const FREE = new Set([...Array(13).keys()].map(String).concat('100'));
const DASHES = /[\u2010-\u2015\u2212]/;

const flat = (x) => (typeof x === 'string' ? [x] : typeof x === 'number' ? [String(x)] : Array.isArray(x) ? x.flatMap(flat) : x && typeof x === 'object' ? Object.values(x).flatMap(flat) : []);

// The page's own words and figures: its texts, inputs, default result and examples.
function pageFigures(tool) {
  const base = resolveDefaults(tool, { today: ENGINE_TOOLKIT_REVIEWED, localZone: 'UTC' });
  const r = runTool(tool, base, tool.needsPlaces ? { places } : undefined);
  const o = tool.output || {};
  const fv = (spec, v) => formatValue(spec.format, spec.format === 'term' ? (tool.terms?.[v] ?? v) : v, { currency: r.input?.currency || 'EUR' });
  const texts = [tool.slug, tool.name, tool.title, tool.description, tool.h1, tool.intro, tool.answer, tool.method, tool.limits,
    (tool.sources || []).map((s) => (typeof s === 'string' ? s : s.name || s.title || '')),
    (tool.inputs || []).map((f) => [f.label, f.hint, f.suffix, f.min, f.max, typeof base[f.name] === 'object' ? base[f.name]?.name : base[f.name], (f.options || []).map((x) => x.label),
      // The rows a list input opens with are on the page, in its fields.
      Array.isArray(base[f.name]) ? base[f.name].map((row) => (row && typeof row === 'object' ? Object.values(row).map(String) : String(row))) : []]),
    tool.terms || {}];
  if (r.ok) {
    if (o.headline) texts.push(o.headline.label, fv(o.headline, pick(r.values, o.headline.path)));
    for (const s of o.stats || []) texts.push(s.label, fv(s, pick(r.values, s.path)));
    if (o.lines) texts.push((pick(r.values, o.lines.path) || []).map((x) => (typeof x === 'string' ? x : JSON.stringify(x))));
    if (o.table) texts.push((pick(r.values, o.table.path) || []).map((row) => o.table.columns.map((c) => (c.format ? fv(c, row[c.path]) : String(row[c.path] ?? '')))));
    // Further tables (output.tables) are on the page too, under the first one.
    for (const tb of o.tables || []) texts.push((pick(r.values, tb.path) || []).map((row) => tb.columns.map((c) => (c.format ? fv(c, row[c.path]) : String(row[c.path] ?? '')))));
    texts.push(r.assumptions || []);
  }
  for (const e of exampleResults(tool, tool.needsPlaces ? places : null).filter((x) => x.ok)) texts.push(e.title, e.inputText, e.resultText);
  return new Set(flat(texts).flatMap(figures));
}

test('page questions: approved tools only, never over a hand-written entry, merged into ENGINE_FAQ', () => {
  for (const [slug, list] of Object.entries(TOOL_FAQ)) {
    const t = engineToolBySlug(slug);
    assert.ok(t, `unknown tool ${slug}`);
    // Held until 1 January 2027 for their 2027 values (Wave 13d); the 1 January release reverts this.
    if (!['motorway-vignette-checker', 'late-payment-interest-calculator'].includes(slug)) assert.equal(t.status, 'APPROVED', slug);
    assert.deepEqual(faqFor(slug), ENGINE_FAQ[slug], slug);
    assert.ok(list.length >= 3 && list.length <= 4, `${slug}: 3 or 4 questions`);
    assert.deepEqual(faqProblems(list), [], slug);
  }
});

test('page questions: house style, and every figure is on the page', () => {
  const bad = [];
  for (const [slug, list] of Object.entries(TOOL_FAQ)) {
    const allowed = pageFigures(engineToolBySlug(slug));
    list.forEach(({ q, a }, i) => {
      if (DASHES.test(q + a)) bad.push(`${slug} #${i}: dash`);
      if (/LIVDAR/.test(q + a)) bad.push(`${slug} #${i}: brand name`);
      const words = a.split(/\s+/).length;
      if (words < 15 || words > 90) bad.push(`${slug} #${i}: ${words} words`);
      const extra = [...new Set(figures(`${q} ${a}`))].filter((n) => !FREE.has(n) && !allowed.has(n));
      if (extra.length) bad.push(`${slug} #${i}: not on the page: ${extra.join(', ')}`);
    });
  }
  assert.deepEqual(bad, []);
});


// The localized questions of those tools (faq-tools-l10n.js): the same rule on
// the localized page, with numbers read the way that page writes them.

const EU_NUM = /(?<![\p{L}\p{N}_.,])(\d{1,3}(?:[. \u00a0\u202f]\d{3})+(?:,\d+)?|\d+(?:,\d+)?)/gu;
const CJK = new Set(['ja', 'ko']);
const localFigures = (text, lang) => (CJK.has(lang)
  ? figures(text)
  : [...String(text).matchAll(EU_NUM)].map((m) => norm(m[1].replace(/[. \u00a0\u202f]/g, '').replace(',', '.'))));

function localPageFigures(base, lang) {
  const tool = localizeTool(base, lang);
  const d = resolveDefaults(tool, { today: ENGINE_TOOLKIT_REVIEWED, localZone: 'UTC' });
  const money = tool.inputs.find((f) => f.picker === 'currency');
  const L = languageOf(lang);
  if (money) {
    const want = tool.productCurrency || (L && L.market ? L.currency : null);
    if (want && money.options.some((o) => o.value === want)) d[money.name] = want;
  }
  const r = runTool(tool, d, tool.needsPlaces ? { places } : undefined);
  const o = tool.output || {};
  const fv = (spec, v) => formatValue(spec.format, spec.format === 'term' ? (tool.terms?.[v] ?? v) : v, { currency: r.input?.currency || 'EUR', locale: lang });
  const raw = new Set();
  const texts = [tool.name, tool.h1, tool.intro, tool.answer, tool.method, tool.limits,
    (base.sources || []).map((s) => (typeof s === 'string' ? s : s.name || s.title || '')),
    (tool.inputs || []).map((f) => {
      for (const v of [f.min, f.max, typeof d[f.name] === 'object' ? null : d[f.name]]) if (typeof v === 'number') raw.add(norm(String(v)));
      // The rows a list input opens with: numbers as the field holds them.
      if (Array.isArray(d[f.name])) for (const row of d[f.name]) for (const v of (row && typeof row === 'object' ? Object.values(row) : [row])) if (typeof v === 'number') raw.add(norm(String(v)));
      return [f.label, f.hint, f.suffix, typeof d[f.name] === 'string' ? d[f.name] : d[f.name]?.name, (f.options || []).map((x) => x.label),
        Array.isArray(d[f.name]) ? d[f.name].flatMap((row) => (row && typeof row === 'object' ? Object.values(row) : [row])).filter((v) => typeof v === 'string') : []];
    }),
    tool.terms || {}];
  if (r.ok) {
    if (o.headline) texts.push(o.headline.label, fv(o.headline, pick(r.values, o.headline.path)));
    for (const s of o.stats || []) texts.push(s.label, fv(s, pick(r.values, s.path)));
    if (o.table) texts.push((pick(r.values, o.table.path) || []).map((row) => o.table.columns.map((c) => (c.format ? fv(c, row[c.path]) : String(row[c.path] ?? '')))));
    // Further tables (output.tables) are on the page too, under the first one.
    for (const tb of o.tables || []) texts.push((pick(r.values, tb.path) || []).map((row) => tb.columns.map((c) => (c.format ? fv(c, row[c.path]) : String(row[c.path] ?? '')))));
    texts.push((r.assumptions || []).map((a) => translateAssumption(lang, a)));
  }
  for (const e of exampleResults(tool, tool.needsPlaces ? places : null).filter((x) => x.ok)) texts.push(e.title, e.inputText, e.resultText);
  return new Set([...raw, ...flat(texts).flatMap((t) => localFigures(t, lang))]);
}

test('localized page questions: merged, same count as English, house style, every figure on the localized page', () => {
  const bad = [];
  for (const [lang, bySlug] of Object.entries(TOOL_FAQ_L10N)) {
    for (const [slug, list] of Object.entries(bySlug)) {
      const base = engineToolBySlug(slug);
      assert.ok(base, `unknown tool ${slug}`);
      assert.ok(TOOL_FAQ[slug] || ENGINE_FAQ[slug], `${lang} ${slug}: no English questions`);
      assert.deepEqual(FAQ_L10N[lang][slug], list, `${lang} ${slug} merged`);
      assert.equal(list.length, ENGINE_FAQ[slug].length, `${lang} ${slug}`);
      assert.deepEqual(faqProblems(list), [], `${lang} ${slug}`);
      const allowed = localPageFigures(base, lang);
      list.forEach(({ q, a }, i) => {
        if (DASHES.test(q + a)) bad.push(`${lang} ${slug} #${i}: dash`);
        if (/LIVDAR/.test(q + a)) bad.push(`${lang} ${slug} #${i}: brand name`);
        if (q === ENGINE_FAQ[slug][i].q || a === ENGINE_FAQ[slug][i].a) bad.push(`${lang} ${slug} #${i}: English text`);
        const extra = [...new Set(localFigures(`${q} ${a}`, lang))].filter((n) => !FREE.has(n) && !allowed.has(n));
        if (extra.length) bad.push(`${lang} ${slug} #${i}: not on the page: ${extra.join(', ')}`);
      });
    }
  }
  assert.deepEqual(bad, []);
});
