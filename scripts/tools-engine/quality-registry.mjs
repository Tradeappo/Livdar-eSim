// Central quality registry of the engine tools: one row per tool page, one
// column per automated check, so every tool is judged on the same list and a
// new tool is checked the moment it is added. A check that only a person can
// make (visual review on desktop and mobile, a domain review) is a column too,
// filled from its own record, never assumed.
//
// Automated checks per tool:
//   gate          quality gate (metadata, engine, content, sources, CTA, links, risk, defaults run)
//   edges         every numeric input at its minimum, maximum, zero, below the minimum, above the
//                 maximum, empty and as text, in a state where it is on the form: no exception, no
//                 NaN or Infinity in a result, every out-of-range value refused with a known error
//                 code (an input off the form is read as its default, lib/tools-engine/run-core.js)
//   messages      every error code the tool can return has a message in English and in each
//                 language the tool is localized into
//   duplicates    title, description and H1 unique across all pages; short answer not a near copy
//                 of another tool's (word 3-gram overlap below 0.6)
//   depth         answer of 35 words or more, a method, limits, a worked example
//   links         links to and from another candidate (lib/tools-engine/related.js)
//   cta           two different LIVDAR sections (from the gate)
//
// node scripts/tools-engine/quality-registry.mjs          writes docs/seo-microtools/QUALITY_REGISTRY.csv and .md
// node scripts/tools-engine/quality-registry.mjs --check  fails if the files are stale or a candidate fails a check

import { faqFor } from '../../lib/tools-engine/faq.js';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { PAGE_TOOLS } from '../../lib/tools-engine/tools.js';
import { runGate } from '../../lib/tools-engine/quality-gate.js';
import { runTool, resolveDefaults } from '../../lib/tools-engine/run.js';
import { whenHolds } from '../../lib/tools-engine/shown.js';
import { placeIndex } from '../../lib/tools-engine/places.js';
import { MESSAGES } from '../../lib/tools-engine/format.js';
import { relatedSlugs, RELATED_SHOWN } from '../../lib/tools-engine/related.js';
import { LOCALIZED_PAGES } from '../../lib/tools-engine/i18n/index.js';
import { MESSAGES_L10N } from '../../lib/tools-engine/i18n/ui.js';

const root = new URL('../../', import.meta.url);
const places = placeIndex(JSON.parse(readFileSync(new URL('public/toolkit/data/places.json', root), 'utf8')));
const TODAY = '2026-12-16';
const ctx = { places };
const gate = Object.fromEntries(runGate({ places, today: TODAY }).map((g) => [g.slug, g]));

const finite = (v) => {
  if (typeof v === 'number') return Number.isFinite(v);
  if (Array.isArray(v)) return v.every(finite);
  if (v && typeof v === 'object') return Object.values(v).every(finite);
  return true;
};

// A state where the input is on the form: the defaults, or the defaults with
// the inputs its showWhen reads set to each of their values (one, then two).
const choices = (c) => (c.type === 'boolean' ? [true, false] : (c.options || []).map((o) => o.value));
const controlsOf = (w) => [...new Set([].concat(w || []).flatMap((x) => (x.any ? x.any.flatMap((g) => controlsOf(g)) : [x.field])))];
function onFormState(tool, f, base) {
  const on = (st) => !f.showWhen || whenHolds(f.showWhen, st);
  if (on(base)) return base;
  const controls = controlsOf(f.showWhen).map((n) => tool.inputs.find((i) => i.name === n)).filter(Boolean);
  const singles = controls.flatMap((c) => choices(c).map((v) => ({ ...base, [c.name]: v, ...(c.presets?.[v] || {}) })));
  const pairs = controls.length > 1 ? singles.flatMap((st) => controls.flatMap((c) => choices(c).map((v) => ({ ...st, [c.name]: v })))) : [];
  return [...singles, ...pairs].find(on) || null;
}

function edges(tool) {
  const base = resolveDefaults(tool, { today: TODAY, localZone: 'Europe/Berlin' });
  const problems = [];
  const codes = new Set();
  const run = (raw, label, expect) => {
    let r;
    try { r = runTool(tool, raw, ctx); } catch (e) { problems.push(`${label}: exception ${e.message}`); return; }
    if (r.ok) {
      if (!finite(r.values)) problems.push(`${label}: non-finite result`);
      if (expect === 'refuse') problems.push(`${label}: accepted`);
    } else {
      codes.add(r.errorCode);
      if (!r.errorCode) problems.push(`${label}: error without a code`);
    }
  };
  run(base, 'defaults', 'any');
  for (const f of tool.inputs) {
    if (f.type !== 'number' && f.type !== 'integer') continue;
    const min = f.min ?? f.exclusiveMin;
    const st = onFormState(tool, f, base);
    if (!st) { problems.push(`${f.name}: on the form in no state tried`); continue; }
    const at = (v, label, expect) => run({ ...st, [f.name]: v }, `${f.name}=${label}`, expect);
    if (f.min !== undefined) at(f.min, 'min', 'any');
    if (f.max !== undefined) at(f.max, 'max', 'any');
    if (min === undefined || min <= 0) at(0, '0', f.exclusiveMin === 0 ? 'refuse' : 'any');
    if (min !== undefined) at(min - 1, 'below min', 'refuse');
    if (f.max !== undefined) at(f.max + Math.max(1, Math.abs(f.max) * 1e-9), 'above max', 'refuse'); // relative step: max + 1 equals max for very large limits
    at('', 'empty', f.optional ? 'any' : 'any');
    at('abc', 'text', 'refuse');
    at(1e12, 'huge', 'any');
  }
  return { problems, codes };
}

const words = (s) => (s || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(Boolean);
const grams = (s) => { const w = words(s); const g = new Set(); for (let i = 0; i + 2 < w.length; i++) g.add(w.slice(i, i + 3).join(' ')); return g; };
const overlap = (a, b) => { if (!a.size || !b.size) return 0; let n = 0; for (const x of a) if (b.has(x)) n++; return n / Math.min(a.size, b.size); };

const pages = PAGE_TOOLS;
const cand = pages.filter((t) => t.status !== 'BLOCKED');
const set = new Set(cand.map((t) => t.slug));
const inbound = new Map(cand.map((t) => [t.slug, 0]));
for (const t of cand) for (const s of relatedSlugs(t).filter((x) => set.has(x)).slice(0, RELATED_SHOWN)) inbound.set(s, inbound.get(s) + 1);
const count = (k) => { const m = new Map(); for (const t of pages) m.set(t[k], (m.get(t[k]) || 0) + 1); return m; };
const titles = count('title'); const descs = count('description'); const h1s = count('h1');
const ag = new Map(pages.map((t) => [t.slug, grams(t.answer)]));

const rows = cand.map((t) => {
  const g = gate[t.slug];
  const gateFail = g.failed.filter((f) => f !== 'risk.reviewed');
  const e = edges(t);
  const langs = LOCALIZED_PAGES.filter((p) => p.enSlug === t.slug).map((p) => p.lang);
  const missingMsg = [];
  for (const c of e.codes) {
    if (!MESSAGES[c]) missingMsg.push(`en:${c}`);
    for (const l of langs) if (MESSAGES_L10N[l] && !MESSAGES_L10N[l][c]) missingMsg.push(`${l}:${c}`);
  }
  const dup = [];
  if (titles.get(t.title) > 1) dup.push('title');
  if (descs.get(t.description) > 1) dup.push('description');
  if (h1s.get(t.h1) > 1) dup.push('h1');
  let near = '', best = 0;
  for (const o of pages) if (o.slug !== t.slug) { const x = overlap(ag.get(t.slug), ag.get(o.slug)); if (x > best) { best = x; near = o.slug; } }
  if (best >= 0.6) dup.push(`answer like ${near}`);
  const thin = [];
  if (words(t.answer).length < 35) thin.push(`answer ${words(t.answer).length} words`);
  if (!(t.method || []).length) thin.push('no method');
  if (!(t.limits || []).length) thin.push('no limits');
  if (!(t.examples || []).length) thin.push('no example');
  const links = relatedSlugs(t).filter((x) => set.has(x)).slice(0, RELATED_SHOWN).length > 0 && inbound.get(t.slug) > 0;
  const cta = !g.failed.includes('cta.valid');
  const pass = (ok) => (ok ? 'pass' : 'FAIL');
  const auto = gateFail.length === 0 && !e.problems.length && !missingMsg.length && !dup.length && !thin.length && links && cta;
  return {
    id: t.id, slug: t.slug, status: t.status, risk: t.riskClass,
    gate: gateFail.length ? 'FAIL: ' + gateFail.join(' ') : 'pass',
    edges: e.problems.length ? 'FAIL: ' + e.problems.slice(0, 3).join('; ') : 'pass',
    messages: missingMsg.length ? 'FAIL: ' + missingMsg.join(' ') : 'pass',
    duplicates: dup.length ? 'FAIL: ' + dup.join(' ') : 'pass',
    depth: thin.length ? 'FAIL: ' + thin.join(', ') : 'pass',
    links: pass(links), cta: pass(cta),
    faq: faqFor(t.slug).length ? `${faqFor(t.slug).length} questions (${['en', ...langs.filter((l) => faqFor(t.slug, l).length).sort()].join(' ')})` : 'none yet',
    languages: ['en', ...langs.sort()].join(' '),
    domain_review: t.riskClass === 'low' ? 'not needed' : t.domainReview === true ? `recorded on ${t.domainReviewedOn || 'an earlier date'} (lib/tools-engine/domain-reviews.js)` : t.technicalReview ? `REQUIRED: technical source review in ${t.technicalReview}, qualified legal review pending` : 'REQUIRED, not recorded',
    visual_review: 'automated ui-audit on preview by the validation session (TEST_RESULTS.md); owner review pending',
    automated: auto ? 'pass' : 'FAIL',
  };
});

const cols = Object.keys(rows[0]);
const esc = (v) => { v = String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
const csv = [cols.join(','), ...rows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n') + '\n';
const failing = rows.filter((r) => r.automated !== 'pass');
const n = (k) => rows.filter((r) => r[k] === 'pass').length;
const md = [
  '# Quality registry of the engine tools', '',
  'Generated by `node scripts/tools-engine/quality-registry.mjs`; the test suite runs it with `--check`, so a tool that breaks a check fails the build. One row per candidate tool in QUALITY_REGISTRY.csv. ' + rows.length + ' candidates (BLOCKED medical tools are left out).', '',
  '| Check | Passing |', '|---|---|',
  ...['gate', 'edges', 'messages', 'duplicates', 'depth', 'links', 'cta'].map((k) => `| ${k} | ${n(k)} of ${rows.length} |`),
  `| all automated checks | ${rows.length - failing.length} of ${rows.length} |`, '',
  '`faq` counts the questions shown in the Questions fold (and given as FAQPage data) and the languages they exist in; a tool without them is not failed, the fold is simply absent. What the checks cover is described at the top of the script. Checks a person makes are columns of their own: `domain_review` (7 regulated tools wait for it) and `visual_review` (the automated desktop and mobile audit runs on the preview in the validation session; an owner review is still pending). Passing every automated check does not make a tool finished.', '',
  ...(failing.length ? ['## Failing', '', ...failing.map((r) => `- ${r.slug}: ` + cols.filter((c) => String(r[c]).startsWith('FAIL')).map((c) => `${c} ${r[c]}`).join('; ')), ''] : []),
].join('\n');

const files = { 'docs/seo-microtools/QUALITY_REGISTRY.csv': csv, 'docs/seo-microtools/QUALITY_REGISTRY.md': md };
if (process.argv.includes('--check')) {
  const stale = Object.entries(files).filter(([p, c]) => !existsSync(new URL(p, root)) || readFileSync(new URL(p, root), 'utf8') !== c).map(([p]) => p);
  if (stale.length) { console.error('stale: ' + stale.join(', ')); process.exit(1); }
  if (failing.length) { console.error(failing.map((r) => r.slug).join(', ')); process.exit(1); }
  console.log('quality registry up to date, all candidates pass');
} else {
  for (const [p, c] of Object.entries(files)) writeFileSync(new URL(p, root), c);
  console.log(md);
}
