// Records the owner's approval of engine tools, after checking each one.
// Dry run by default: it prints what would go live and changes nothing.
//
//   node scripts/tools-engine/approve.mjs --slugs a,b,c            dry run
//   node scripts/tools-engine/approve.mjs --slugs a,b --write       record
//   node scripts/tools-engine/approve.mjs --slugs a --write --with-localizations
//   node scripts/tools-engine/approve.mjs --slugs a --write --with-localizations --include-generated
//   node scripts/tools-engine/approve.mjs --list                    ready tools
//
// Approval is the owner's decision; run --write only on their explicit
// approval. A tool is refused when it is BLOCKED, when it is regulated and
// has no recorded domain review, or when the automated quality gate fails.
// A missing illustration is reported, not refused: whether a tool goes live
// without one is also the owner's call.
// Writes lib/tools-engine/approvals.js and, with --with-localizations, the
// APPROVED_LOCALIZATIONS list of lib/tools-engine/i18n/edge-paths.js. The
// status change alone routes the page in production, indexes it and adds it
// to the hub and the sitemap. Localized pages built by the generator
// (i18n/auto) are left out unless --include-generated is given: the owner
// approves generated text explicitly, never as a side effect. Generated
// converter pages also need --include-unmeasured: a pair whose local need was
// measured has a hand-written page (i18n/families/convert-local.js), so the
// generated ones left are those nobody was seen searching for, or whose
// question a published page of the language already answers.

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { PAGE_TOOLS, engineToolBySlug } from '../../lib/tools-engine/tools.js';
import { runGate } from '../../lib/tools-engine/quality-gate.js';
import { placeIndex } from '../../lib/tools-engine/places.js';
import { LOCALIZED_PAGES, localizedPath } from '../../lib/tools-engine/i18n/index.js';
import { APPROVED_LOCALIZATIONS } from '../../lib/tools-engine/i18n/edge-paths.js';

const root = new URL('../../', import.meta.url);
const arg = (k) => { const i = process.argv.indexOf(k); return i > -1 ? process.argv[i + 1] : null; };
const has = (k) => process.argv.includes(k);
const today = arg('--date') || new Date().toISOString().slice(0, 10);
if (!/^\d{4}-\d{2}-\d{2}$/.test(today)) { console.error('--date must be YYYY-MM-DD'); process.exit(1); }

const places = placeIndex(JSON.parse(readFileSync(new URL('public/toolkit/data/places.json', root), 'utf8')));
const gate = Object.fromEntries(runGate({ places, today }).map((g) => [g.slug, g]));

function check(slug) {
  const t = engineToolBySlug(slug);
  if (!t || !t.slug) return { slug, ok: false, why: ['not an engine tool page'] };
  const why = [];
  // An APPROVED tool can still have its localized pages approved (--with-localizations); its own line is kept as is.
  const localOnly = t.status === 'APPROVED' && has('--with-localizations');
  if (t.status === 'APPROVED' && !localOnly) why.push('already APPROVED (add --with-localizations to approve its localized pages)');
  if (t.status === 'BLOCKED') why.push(`BLOCKED: ${t.blocked || 'no reason given'}`);
  if (t.riskClass !== 'low' && t.domainReview !== true) why.push('regulated: needs a recorded domain review');
  const failed = (gate[slug]?.failed || []).filter((f) => f !== 'risk.reviewed');
  if (failed.length) why.push(`quality gate: ${failed.join(', ')}`);
  const art = existsSync(new URL(`public/toolkit/art/${slug}.webp`, root));
  const local = LOCALIZED_PAGES.filter((p) => p.kind === 'engine' && p.enSlug === slug && (!p.generated || (has('--include-generated') && (p.generated !== 'convert' || has('--include-unmeasured')))));
  return { slug, t, ok: why.length === 0, why, art, local, localOnly };
}

if (has('--list')) {
  const ready = PAGE_TOOLS.filter((t) => t.status === 'HOLD').map((t) => check(t.slug)).filter((c) => c.ok);
  console.log(`${ready.length} HOLD tools pass every automated check and can be approved by the owner:`);
  for (const c of ready) console.log(`  ${c.slug}${c.art ? '' : ' (no illustration)'}${c.local.length ? ` +${c.local.length} localized` : ''}`);
  process.exit(0);
}

const slugs = (arg('--slugs') || '').split(',').map((s) => s.trim()).filter(Boolean);
if (!slugs.length) { console.error('Give --slugs a,b,c or --list.'); process.exit(1); }
const results = slugs.map(check);
for (const c of results) {
  if (!c.ok) { console.log(`REFUSED ${c.slug}: ${c.why.join('; ')}`); continue; }
  console.log(c.localOnly ? `OK      ${c.slug} is APPROVED already: its localized pages only` : `OK      ${c.slug} -> /en/toolkit/${c.slug}/ (indexed, hub, sitemap)${c.art ? '' : '; no illustration'}`);
  if (has('--with-localizations')) for (const p of c.local) console.log(`          ${localizedPath(p.lang, p.slug)}`);
}
const ok = results.filter((c) => c.ok);
if (!has('--write')) { console.log(`\nDry run: ${ok.length} of ${results.length} would be approved on ${today}. Add --write to record.`); process.exit(results.length === ok.length ? 0 : 2); }
if (!ok.length) process.exit(2);

const afile = new URL('lib/tools-engine/approvals.js', root);
const asrc = readFileSync(afile, 'utf8');
const current = {};
for (const m of asrc.matchAll(/'([a-z0-9-]+)': '(\d{4}-\d{2}-\d{2})'/g)) current[m[1]] = m[2];
for (const c of ok) if (!c.localOnly) current[c.slug] = today;
const body = 'export const APPROVALS = {\n' + Object.keys(current).sort().map((k) => `  '${k}': '${current[k]}',`).join('\n') + '\n};';
writeFileSync(afile, asrc.replace(/export const APPROVALS = \{[\s\S]*?\};/, body));

if (has('--with-localizations')) {
  const efile = new URL('lib/tools-engine/i18n/edge-paths.js', root);
  const esrc = readFileSync(efile, 'utf8');
  const keys = new Set(APPROVED_LOCALIZATIONS);
  for (const c of ok) for (const p of c.local) keys.add(`${p.lang}:${p.enSlug}`);
  const list = `export const APPROVED_LOCALIZATIONS = [${[...keys].sort().map((k) => `'${k}'`).join(', ')}];`;
  writeFileSync(efile, esrc.replace(/export const APPROVED_LOCALIZATIONS = \[[^\]]*\];/, list));
}
console.log(`\nRecorded ${ok.length} approval(s) on ${today}. Regenerate the docs (readiness, quality registry) and run the full checks before the publishing push.`);
