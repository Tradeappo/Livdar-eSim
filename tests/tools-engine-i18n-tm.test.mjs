// Translation memory (lib/tools-engine/i18n/auto/tm.js): a page only when every
// string of the tool is in the memory, the same checks as a hand-written page,
// never for a tool whose engine writes English text, never approved by default.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PAGE_TOOLS } from '../lib/tools-engine/tools.js';
import { tmEntry, toolStrings, writesEnglishText } from '../lib/tools-engine/i18n/auto/tm.js';
import { LOCALE_PACKS, TM_PENDING, localizeTool } from '../lib/tools-engine/i18n/client.js';
import { LOCALIZED_PAGES } from '../lib/tools-engine/i18n/index.js';

const tool = PAGE_TOOLS.find((t) => t.status === 'APPROVED' && !writesEnglishText(t) && t.inputs.some((f) => f.options));
const fake = (t) => ({ slugs: { [t.slug]: 'werkzeug-test' }, strings: Object.fromEntries(toolStrings(t).map((s) => [s, s === t.title ? 'Werkzeug Test | LIVDAR' : `DE ${s}`])) });

test('tm: a full memory makes a page with every string translated', () => {
  const { entry } = tmEntry(tool, fake(tool));
  assert.ok(entry, 'entry');
  assert.equal(entry.auto, 'tm');
  assert.equal(entry.slug, 'werkzeug-test');
  const pack = { ...LOCALE_PACKS.de, tools: { [tool.slug]: entry } };
  const saved = LOCALE_PACKS.de.tools[tool.slug];
  LOCALE_PACKS.de.tools[tool.slug] = entry;
  try {
    const t = localizeTool(tool, 'de');
    assert.ok(t.inputs.every((f) => !f.label || f.label.startsWith('DE ')), 'labels');
    for (const f of t.inputs.filter((x) => x.options && x.geo !== 'country')) assert.ok(f.options.every((o) => o.label.startsWith('DE ')), f.name);
    assert.ok([t.output.headline, ...(t.output.stats || [])].filter(Boolean).every((s) => s.label.startsWith('DE ')), 'out');
    assert.ok(pack.tools[tool.slug]);
  } finally {
    if (saved) LOCALE_PACKS.de.tools[tool.slug] = saved; else delete LOCALE_PACKS.de.tools[tool.slug];
  }
});

test('tm: one missing string, no slug or a bad title means no page', () => {
  const m = fake(tool);
  delete m.strings[tool.intro];
  assert.deepEqual(tmEntry(tool, m), { reason: 'strings', missing: [tool.intro] });
  assert.equal(tmEntry(tool, { ...fake(tool), slugs: {} }).reason, 'slug');
  const t2 = fake(tool); t2.strings[tool.title] = 'Werkzeug';
  assert.equal(tmEntry(tool, t2).reason, 'title');
});

test('tm: a "<slug>::<English>" key overrides a shared string for that tool only', () => {
  const label = tool.inputs.find((f) => f.label).label;
  const m = fake(tool);
  m.strings[`${tool.slug}::${label}`] = 'Nur hier';
  m.strings[`other-tool::${tool.intro}`] = 'Nicht hier';
  const { entry } = tmEntry(tool, m);
  assert.ok(Object.values(entry.labels).includes('Nur hier'));
  assert.equal(entry.intro, `DE ${tool.intro}`);
});

test('tm: tools whose engine writes English text are left to hand-written packs', () => {
  const t = PAGE_TOOLS.find(writesEnglishText);
  assert.ok(t);
  assert.equal(tmEntry(t, { slugs: { [t.slug]: 'x' }, strings: {} }).reason, 'english_text_output');
});

test('tm: memory pages are marked generated, unique per language and listed in pending otherwise', () => {
  for (const [lang, pack] of Object.entries(LOCALE_PACKS)) {
    const slugs = Object.values(pack.tools).map((t) => t.slug);
    assert.equal(new Set(slugs).size, slugs.length, lang);
  }
  // A memory page is listed as generated, so approve.mjs leaves it out unless asked.
  for (const p of LOCALIZED_PAGES.filter((x) => x.generated === 'tm')) assert.ok(LOCALE_PACKS[p.lang].tools[p.enSlug].auto === 'tm');
  assert.ok(TM_PENDING.every((p) => p.lang && p.enSlug && p.reason));
  assert.ok(!PAGE_TOOLS.filter((t) => t.status === 'BLOCKED').some((t) => TM_PENDING.find((p) => p.enSlug === t.slug)), 'BLOCKED never localized');
});
