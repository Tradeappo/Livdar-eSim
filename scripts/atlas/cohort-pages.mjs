// A cohort, written as a manifest of URLs.
//
//   node scripts/atlas/cohort-pages.mjs                     cohort 001
//   node scripts/atlas/cohort-pages.mjs --write
//   node scripts/atlas/cohort-pages.mjs --cohort 002        cohort 002
//   node scripts/atlas/cohort-pages.mjs --cohort 002 --write
//
// A later cohort selects from what the earlier ones did not take. The
// exclusion is by family, entity and market rather than by path, because the
// path can change when a slug is reassigned and the identity of a page
// cannot. Selecting a page that is already in cohort 001 would publish one
// URL twice and make both cohorts unmeasurable.
//
// Every row is a page that passed all four eligibility conditions, carries a
// path, a canonical, an hreflang cluster and the provenance of the data it
// will render. Nothing here is published by running it; it produces the list
// that a publication run reads.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { eligiblePages, summary } from '../../lib/atlas/eligibility-pages.js';
import { policyModule } from '../../lib/atlas/policy.js';
import { researchWriteUrl } from '../../lib/atlas/research-store.js';
import { publicOutput } from '../../lib/atlas/public-output.js';
const { selectCohort, selectDiversified, cohortSummary, TARGET } = await policyModule('lib/atlas/cohort-pages.js');
import { atlasPath, clusterKey } from '../../lib/atlas/atlas-urls.js';
import { FAMILIES } from '../../lib/atlas/verticals.js';
import { TOOLS } from '../../lib/atlas/tools-queue.js';
import { RANKINGS } from '../../lib/atlas/rankings.js';

const ROOT = new URL('../../', import.meta.url);
const SITE = 'https://livdar.com';

export const pageKey = (p) => p.family + '|' + p.entity + '|' + p.market;

// The pages earlier cohorts already took. Reading them from the manifests
// rather than from a list kept here means the exclusion cannot drift from
// what was actually selected.
export function taken(before = []) {
  const keys = new Set();
  for (const id of before) {
    const u = new URL('data/atlas/cohorts/cohort-' + id + '.json', ROOT);
    if (!existsSync(u)) continue;
    for (const p of JSON.parse(readFileSync(u, 'utf8')).pages || []) keys.add(pageKey(p));
  }
  return keys;
}

export function build({ target = TARGET, cohort = '001', after = [], diversified = null } = {}) {
  const resolved = eligiblePages();
  const already = taken(after);
  const pool = resolved.pages.filter((p) => !already.has(pageKey(p)));
  // Cohort 001 is the control and is selected by the rule it was selected by.
  // Every later cohort is selected for surface spread first, because the
  // question the second cohort exists to answer is which part of the product
  // earns the strongest signal, and a cohort that carries two surfaces cannot
  // answer it however well it is balanced inside them.
  const spread = diversified ?? cohort !== '001';
  const picked = spread ? selectDiversified(pool, { target }) : selectCohort(pool, { target });
  const { selected, shortfall } = picked;
  const allocation = picked.allocation ?? null;
  const available = picked.available;

  // Paths first, because a page without one cannot be in a cohort and the
  // failure has to be loud rather than a silently shorter list.
  const rows = [];
  const withoutPath = [];
  for (const p of selected) {
    const a = atlasPath(p);
    if (!a) { withoutPath.push({ family: p.family, entity: p.entity, market: p.market }); continue; }
    // The family's sources and the page's own sources are different things
    // and both belong on the row. `tools.calculator` declares the cost of
    // living source, but the salary calculator computes against the salary
    // source, and a provenance block built from the family alone would credit
    // the wrong dataset.
    const tool = TOOLS.find((t) => t.id === p.entity && t.family === p.family);
    const ranking = RANKINGS.find((r) => r.id === p.entity && r.family === p.family);
    const own = (tool?.sources || ranking?.sources || []).filter((s) => !s.startsWith('none'));
    rows.push({
      ...p,
      dataSources: [...new Set([...(p.sources || []), ...own])].sort(),
      ...(ranking ? { rankingMeasure: ranking.measure, rankingUnit: ranking.unit, rankingPopulation: ranking.population } : {}),
      path: a.path,
      canonical: SITE + a.path,
      slugFrom: a.slugFrom,
      cluster: clusterKey(p),
      scope: FAMILIES[p.family].scope,
      minWords: FAMILIES[p.family].minWords ?? null,
      indexPolicy: FAMILIES[p.family].indexPolicy ?? 'always',
      aeo: FAMILIES[p.family].aeo ?? [],
      role: p.role ?? null,
    });
  }

  // Alternates, computed once over the selected set. A cluster with one
  // member is not an error; it means that page's siblings were not selected,
  // and the hreflang set has to reflect the cohort rather than the ambition.
  const clusters = new Map();
  for (const r of rows) {
    if (!clusters.has(r.cluster)) clusters.set(r.cluster, []);
    clusters.get(r.cluster).push(r);
  }
  for (const r of rows) {
    const siblings = clusters.get(r.cluster);
    const alternates = siblings
      .map((o) => ({ hreflang: o.language, href: o.canonical }))
      .sort((a, b) => a.hreflang.localeCompare(b.hreflang));
    // x-default points at English when English is in the cluster, because
    // that is the page a reader outside all nine markets is most likely to be
    // able to read. When it is not, the cluster has no default and says so
    // rather than nominating an arbitrary language.
    const english = siblings.find((o) => o.language === 'en');
    r.alternates = english ? [...alternates, { hreflang: 'x-default', href: english.canonical }] : alternates;
  }

  const duplicates = [];
  const seenPath = new Map();
  for (const r of rows) {
    if (seenPath.has(r.path)) duplicates.push({ path: r.path, a: seenPath.get(r.path), b: r.family + '/' + r.entity + '/' + r.market });
    seenPath.set(r.path, r.family + '/' + r.entity + '/' + r.market);
  }

  return {
    generatedAt: new Date().toISOString(),
    cohort,
    target,
    meaning: 'A cohort of the Atlas, selected from pages that are eligible rather than from families that could be. Eligible means four things at once: every source the family needs is built, the source covers this entity, a keyword for this entity in this market was measured with volume above zero, and the tool or ranking behind a global page can actually be computed.',
    selectedAfter: after,
    excluded: already.size,
    poolAfterExclusion: pool.length,
    eligible: summary(resolved),
    allocation, available, shortfall,
    // How the cohort was selected, and which pages are there to answer the
    // question rather than to fill the cohort to its size. A reader who
    // cannot tell the two apart will read the filler as part of the
    // experiment.
    selection: spread
      ? {
        rule: 'surface floors first, then a capped fill, then an uncapped fill only if the target is still short',
        floors: picked.floors,
        ceilings: picked.ceilings,
        surfacesShort: picked.surfacesShort,
        experimentalSubset: picked.experimental,
        filler: picked.filler,
        overCeiling: picked.overCeiling,
      }
      : { rule: 'equal share across families, surplus to whoever has room' },
    withoutPath, duplicates,
    summary: cohortSummary(rows),
    pages: rows,
  };
}

if (import.meta.url === 'file://' + process.argv[1]) {
  const i = process.argv.indexOf('--cohort');
  const cohort = i >= 0 ? process.argv[i + 1] : '001';
  // Every cohort before this one is excluded, so 003 would exclude 001 and
  // 002 without any further change here.
  const after = [];
  for (let n = 1; n < Number(cohort); n++) after.push(String(n).padStart(3, '0'));
  const c = build({ cohort, after });
  if (process.argv.includes('--write')) {
    mkdirSync(new URL('data/atlas/cohorts/', ROOT), { recursive: true });
    // The full manifest (bands, priorities, the selection quotas) is private; the
    // public tree gets the operational page list.
    writeFileSync(researchWriteUrl('data/atlas/cohorts/cohort-' + cohort + '.json'), JSON.stringify(c, null, 1) + '\n');
    writeFileSync(new URL('data/atlas/cohorts/cohort-' + cohort + '.json', ROOT), JSON.stringify(publicOutput(c), null, 1) + '\n');
  }
  const { pages, ...rest } = c;
  console.log(JSON.stringify({ ...rest, eligible: { eligiblePages: c.eligible.eligiblePages, families: c.eligible.families } }, null, 1));
}
