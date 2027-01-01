// Quality gate for engine tools.
//
// A tool is indexable only when every check passes AND its status is APPROVED.
// HOLD and BLOCKED tools still run the gate so a preview shows what is left to
// do, but `indexable` stays false for them whatever the checks say. The gate
// never changes a status: approval is a human decision recorded in tools.js.

import { faqFor, faqProblems } from './faq.js';
import { TOOL_SLUGS } from '../toolkit/registry.js';
import { ENGINE_TOOLS, PAGE_TOOLS } from './tools.js';
import { ENGINE_GROUPS, ENGINE_FUNCTIONS } from './engines/index.js';
import { ENGINE_SOURCES } from './sources.js';
import { runTool, resolveDefaults } from './run.js';

import { CTA_KEYS, primaryCta, secondaryCta } from './ctas.js';

export { CTA_KEYS };

const DASHES = new RegExp('[' + [0x2012, 0x2013, 0x2014, 0x2015].map((c) => String.fromCharCode(c)).join('') + ']');

function textOf(tool) {
  return [tool.title, tool.description, tool.h1, tool.intro, tool.answer, ...(tool.method || []), ...(tool.limits || []), ...faqFor(tool.slug).flatMap((f) => [f.q, f.a])].join(' ');
}

// Slug index of the registry, built once: the per tool checks stay constant
// time, so the gate is linear in the number of tools (it runs on every build).
export function registryIndex(pageTools = PAGE_TOOLS, toolkitSlugs = TOOL_SLUGS) {
  const slugCount = new Map();
  for (const t of pageTools) slugCount.set(t.slug, (slugCount.get(t.slug) || 0) + 1);
  return { slugCount, toolkit: new Set(toolkitSlugs) };
}
let defaultIndex = null;

// ctx: { places, today, index }: places is the place index for tools that
// need it; index is registryIndex() of the registry the tool belongs to.
export function checkTool(tool, ctx = {}) {
  const index = ctx.index || (defaultIndex ||= registryIndex());
  const checks = [];
  const add = (id, pass, detail = '') => checks.push({ id, pass: !!pass, detail });

  add('metadata.title', tool.title && tool.title.length <= 70, `${tool.title?.length ?? 0} chars`);
  add('metadata.description', tool.description && tool.description.length >= 70 && tool.description.length <= 170, `${tool.description?.length ?? 0} chars`);
  add('metadata.h1', !!tool.h1 && tool.h1 !== tool.title);
  add('slug.format', /^[a-z0-9]+(-[a-z0-9]+)*$/.test(tool.slug || ''));
  add('slug.unique', index.slugCount.get(tool.slug) === 1 && !index.toolkit.has(tool.slug), 'no collision with the published Toolkit');
  add('engine.known', !!ENGINE_GROUPS[tool.engineId] && !!ENGINE_FUNCTIONS[tool.engineId]?.[tool.fn]);
  add('engine.implemented', ENGINE_GROUPS[tool.engineId]?.status === 'IMPLEMENTED', ENGINE_GROUPS[tool.engineId]?.status);
  add('content.answer', (tool.answer || '').length >= 80);
  add('content.method', (tool.method || []).length >= 1);
  add('content.limits', (tool.limits || []).length >= 1);
  add('content.examples', (tool.examples || []).length >= 1);
  const faqIssues = faqProblems(faqFor(tool.slug));
  add('content.faq', faqIssues.length === 0, faqIssues.join('; '));
  add('content.noDashes', !DASHES.test(textOf(tool)), 'house style: no en or em dash');
  const unknown = (tool.sourceIds || []).filter((id) => !ENGINE_SOURCES[id]);
  add('sources.registered', unknown.length === 0, unknown.join(', '));
  add('sources.reusable', (tool.sourceIds || []).every((id) => ENGINE_SOURCES[id]?.commercialReuse), 'licence allows commercial reuse');
  add('cta.valid', CTA_KEYS.includes(tool.cta) && CTA_KEYS.includes(primaryCta(tool)) && CTA_KEYS.includes(secondaryCta(tool)) && secondaryCta(tool) !== primaryCta(tool), `${primaryCta(tool)} + ${secondaryCta(tool)}`);
  const dead = (tool.related || []).filter((s) => !index.slugCount.has(s) && !index.toolkit.has(s));
  add('links.related', dead.length === 0, dead.join(', '));
  add('risk.classified', ['low', 'regulated', 'health'].includes(tool.riskClass), tool.riskClass);
  add('risk.reviewed', tool.riskClass === 'low' || tool.domainReview === true, tool.riskClass === 'low' ? '' : 'needs a recorded domain review');

  let functional = { ok: false, errorCode: 'not_run' };
  if (!tool.needsPlaces || ctx.places) {
    const raw = resolveDefaults(tool, { today: ctx.today || '2026-12-16', localZone: 'Europe/Berlin' });
    try { functional = runTool(tool, raw, { places: ctx.places }); } catch (e) { functional = { ok: false, errorCode: e.message }; }
  }
  add('functional.defaults', functional.ok, functional.ok ? '' : functional.errorCode);
  add('functional.finite', functional.ok && Object.values(functional.values).every((v) => typeof v !== 'number' || Number.isFinite(v)));

  const passed = checks.every((c) => c.pass);
  return {
    id: tool.id, slug: tool.slug, status: tool.status, passed,
    failed: checks.filter((c) => !c.pass).map((c) => c.id),
    indexable: passed && tool.status === 'APPROVED',
    checks,
  };
}

export function runGate(ctx = {}) {
  const index = registryIndex();
  return PAGE_TOOLS.map((t) => checkTool(t, { ...ctx, index }));
}

// Registry-wide checks: ids unique, every MODE has a live parent.
export function checkRegistry(tools = ENGINE_TOOLS) {
  const problems = [];
  const ids = new Set();
  const withPage = new Set(tools.filter((p) => p.slug).map((p) => p.id));
  for (const t of tools) {
    if (ids.has(t.id)) problems.push(`duplicate id ${t.id}`);
    ids.add(t.id);
    if (t.status === 'MODE' && !withPage.has(t.parent)) problems.push(`${t.id}: parent ${t.parent} has no page`);
    if (t.status === 'BLOCKED' && !t.blocked) problems.push(`${t.id}: BLOCKED without a reason`);
  }
  return problems;
}
