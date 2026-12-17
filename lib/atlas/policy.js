// The Atlas editorial and commercial policy, read from the private store.
//
// Which families matter most, the weights that turn a family's judgement into
// a ranking, the demand floors, the monetisation and publication scoring, and
// the selection logic are commercial decisions. They live in the private
// Tradeappo/seo-data repository (data-research/atlas-raw/policy and
// data-research/atlas-raw/lib/atlas), never in this public tree.
//
// The public application needs only their operational outputs, which are
// committed as sanitized flags:
//
//   data/atlas/family-gates.json   per family: the market gate ('research' or
//                                  'active'), which decides where a family is
//                                  enumerated
//   data/atlas/demand-flags.json   per page: whether it clears its family's
//                                  demand floor
//
// Both are written by seo-data scripts/atlas_public_flags.mjs. Everything else
// here needs SEO_DATA_DIR and throws with a clear message without it. This
// module is for Node scripts and tests: nothing under app/ imports it.

import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { researchUrl, requireResearch } from './research-store.js';
import { FAMILIES } from './verticals.js';
import { rootFrom } from './repo-root.js';

const ROOT = rootFrom(import.meta.url);
const POLICY = 'policy/atlas-policy.json';

export const hasPolicy = () => researchUrl(POLICY) !== null;

let cache = null;
export function policy() {
  if (!cache) cache = JSON.parse(readFileSync(requireResearch(POLICY), 'utf8'));
  return cache;
}

let gatesCache = null;
function gates() {
  if (!gatesCache) {
    const u = new URL('data/atlas/family-gates.json', ROOT);
    gatesCache = existsSync(u) ? JSON.parse(readFileSync(u, 'utf8')).families : {};
  }
  return gatesCache;
}

export const resetPolicyCaches = () => { cache = null; gatesCache = null; };

// The editorial priority of a family: 'high', 'medium' or 'low'. Private.
export function priorityOf(family) {
  const p = policy();
  return (p.families[family] && p.families[family].priority) || p.verticalPriority[FAMILIES[family].vertical] || 'medium';
}

// The market gate as the policy computes it. A family that is not low
// priority is enumerated in every researched market; a low priority one only
// where a market is active, unless it has produced measured demand.
export function computedMarketGate(family) {
  if (priorityOf(family) !== 'low') return 'research';
  return FAMILIES[family].evidenceState === 'measured' ? 'research' : 'active';
}

// The market gate the application uses: the committed flag. It never reads
// the policy, so the inventory is the same with or without SEO_DATA_DIR, and
// seo-data's flags check fails if the two ever disagree.
export function marketGateOf(family) {
  const g = gates()[family];
  if (!g) throw new Error('no market gate committed for ' + family + ': regenerate data/atlas/family-gates.json with seo-data scripts/atlas_public_flags.mjs');
  return g.marketGate;
}

export const priorWeights = () => policy().priorWeights;

// The family-level prior that ranks candidates until measurement replaces it.
export function familyPrior(family) {
  const f = policy().families[family] || {};
  let total = 0;
  for (const [k, w] of Object.entries(priorWeights())) total += w * (f[k] == null ? 0.5 : f[k]);
  return Math.round(total * 1000) / 1000;
}

export function familyPolicy(family) {
  return policy().families[family] || {};
}

export function familiesByPriority() {
  const out = Object.fromEntries(policy().priorities.map((p) => [p, []]));
  for (const f of Object.keys(FAMILIES)) out[priorityOf(f)].push(f);
  return out;
}

export const floors = () => policy().floors;

// A private module from data-research/atlas-raw/lib/atlas. Those modules reach
// the public ones through LIVDAR_ESIM, which is set here to this checkout so
// both sides share one instance of every public module.
export async function policyModule(rel) {
  if (!process.env.LIVDAR_ESIM) process.env.LIVDAR_ESIM = fileURLToPath(ROOT);
  return import(requireResearch(rel).href);
}

