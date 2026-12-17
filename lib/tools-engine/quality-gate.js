// Quality gate for engine tools.
//
// A tool is indexable only when every check passes AND its status is APPROVED.
// HOLD and BLOCKED tools still run the gate so a preview shows what is left to
// do, but `indexable` stays false for them whatever the checks say. The gate
// never changes a status: approval is a human decision recorded in tools.js.

import { TOOL_SLUGS } from '../toolkit/registry.js';
import { ENGINE_TOOLS, PAGE_TOOLS } from './tools.js';
import { ENGINE_GROUPS, ENGINE_FUNCTIONS } from './engines/index.js';
import { ENGINE_SOURCES } from './sources.js';
import { runTool, resolveDefaults } from './run.js';

import { secondaryCta } from './ctas.js';

export const CTA_KEYS = ['pulse', 'areas', 'work', 'stay', 'move', 'walkingTour'];
const DASHES = new RegExp('[' + [0x2012, 0x2013, 0x2014, 0x2015].map((c) => String.fromCharCode(c)).join('') + ']');

function textOf(tool) {
  return [tool.title, tool.description, tool.h1, tool.intro, tool.answer, ...(tool.method || []), ...(tool.limits || [])].join(' ');
}

// ctx: { places, today }: places is the place index for tools that need it.
export function checkTool(tool, ctx = {}) {
  const checks = [];
  const add = (id, pass, detail = '') => checks.push({ id, pass: !!pass, detail });

  add('metadata.title', tool.title && tool.title.length <= 70, `${tool.title?.length ?? 0} chars`);
  add('metadata.description', tool.description && tool.description.length >= 70 && tool.description.length <= 170, `${tool.description?.length ?? 0} chars`);
  add('metadata.h1', !!tool.h1 && tool.h1 !== tool.title);
  add('slug.format', /^[a-z0-9]+(-[a-z0-9]+)*$/.test(tool.slug || ''));
  add('slug.unique', PAGE_TOOLS.filter((t) => t.slug === tool.slug).length === 1 && !TOOL_SLUGS.includes(tool.slug), 'no collision with the published Toolkit');
  add('engine.known', !!ENGINE_GROUPS[tool.engineId] && !!ENGINE_FUNCTIONS[tool.engineId]?.[tool.fn]);
  add('engine.implemented', ENGINE_GROUPS[tool.engineId]?.status === 'IMPLEMENTED', ENGINE_GROUPS[tool.engineId]?.status);
  add('content.answer', (tool.answer || '').length >= 80);
  add('content.method', (tool.method || []).length >= 1);
  add('content.limits', (tool.limits || []).length >= 1);
  add('content.examples', (tool.examples || []).length >= 1);
  add('content.noDashes', !DASHES.test(textOf(tool)), 'house style: no en or em dash');
  const unknown = (tool.sourceIds || []).filter((id) => !ENGINE_SOURCES[id]);
  add('sources.registered', unknown.length === 0, unknown.join(', '));
  add('sources.reusable', (tool.sourceIds || []).every((id) => ENGINE_SOURCES[id]?.commercialReuse), 'licence allows commercial reuse');
  add('cta.valid', CTA_KEYS.includes(tool.cta) && CTA_KEYS.includes(secondaryCta(tool)) && secondaryCta(tool) !== tool.cta, `${tool.cta} + ${secondaryCta(tool)}`);
  const dead = (tool.related || []).filter((s) => !PAGE_TOOLS.some((t) => t.slug === s) && !TOOL_SLUGS.includes(s));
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
  return PAGE_TOOLS.map((t) => checkTool(t, ctx));
}

// Registry-wide checks: ids unique, every MODE has a live parent.
export function checkRegistry() {
  const problems = [];
  const ids = new Set();
  for (const t of ENGINE_TOOLS) {
    if (ids.has(t.id)) problems.push(`duplicate id ${t.id}`);
    ids.add(t.id);
    if (t.status === 'MODE' && !ENGINE_TOOLS.some((p) => p.id === t.parent && p.slug)) problems.push(`${t.id}: parent ${t.parent} has no page`);
    if (t.status === 'BLOCKED' && !t.blocked) problems.push(`${t.id}: BLOCKED without a reason`);
  }
  return problems;
}
