// Where commercial keyword research lives, and what the public tree keeps of it.
//
// Search volumes, keyword difficulty, costs per click, SERP and competitor
// exports are commercial research. They live in the PRIVATE repository
// Tradeappo/seo-data, under data-research/atlas-raw/, with the same relative
// paths they used to have here (data/atlas/measurements/..., data/atlas/serp/...).
//
// This repository is public. It keeps only data/atlas/research-flags.json, a
// sanitized file that seo-data's scripts/atlas_public_flags.mjs writes. That
// file holds operational facts and nothing else: which page was measured with
// demand, whether the page meets its family's demand floor, whether its result
// page was looked at, and when. No volume, difficulty, cost or competitor is in it.
//
// Research and planning code (measurement, prioritisation, SERP analysis,
// cohort selection) needs the raw files. It finds them through SEO_DATA_DIR,
// the path of a local seo-data checkout. Without it, researchRoot() returns null
// and those tools say so, while the site build and its tests run on the flags.

import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { rootFrom } from './repo-root.js';

const ROOT = rootFrom(import.meta.url);

// The raw research root as a file URL ending in a slash, or null.
export function researchRoot() {
  const dir = process.env.SEO_DATA_DIR;
  if (!dir) return null;
  const raw = resolve(dir, 'data-research/atlas-raw');
  return existsSync(raw) ? pathToFileURL(raw + '/') : null;
}

export const hasResearch = () => researchRoot() !== null;

// The private copy of a path that used to live in this tree, or null.
export function researchUrl(rel) {
  const root = researchRoot();
  if (!root) return null;
  const u = new URL(rel, root);
  return existsSync(u) ? u : null;
}

// The message a research tool prints when it is run without the private data.
export const NO_RESEARCH = 'Commercial keyword research is private (Tradeappo/seo-data, data-research/atlas-raw). Set SEO_DATA_DIR to a local seo-data checkout to run this.';

export function requireResearch(rel) {
  const u = researchUrl(rel);
  if (!u) throw new Error(NO_RESEARCH + ' Missing: ' + rel);
  return u;
}

let flagsCache = null;
export function researchFlags() {
  if (flagsCache) return flagsCache;
  const u = new URL('data/atlas/research-flags.json', ROOT);
  flagsCache = existsSync(u) ? JSON.parse(readFileSync(u, 'utf8')) : { measured: [], demand: {}, serpMeasured: [] };
  return flagsCache;
}

export const resetResearchCaches = () => { flagsCache = null; };

export function readResearchJson(rel) {
  return JSON.parse(readFileSync(requireResearch(rel), 'utf8'));
}

// Where a research tool writes a new measurement: the private checkout only.
// There is no fallback to this tree, so a measurement can never be written
// into the public repository again.
export function researchWriteUrl(rel) {
  const root = researchRoot();
  if (!root) throw new Error(NO_RESEARCH);
  const u = new URL(rel, root);
  mkdirSync(new URL('./', u), { recursive: true });
  return u;
}
