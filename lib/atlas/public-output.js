// What may be written into the public tree.
//
// Reports and manifests in this repository carry operational facts: which
// pages exist, which passed QA, which are published, which are eligible. The
// editorial priority of a family, its prior, the value band of a page, an
// opportunity or monetisation score and the quotas a cohort was selected
// against are commercial policy, and live in the private seo-data
// repository. A writer that produces both keeps the full version there
// (research-store researchWriteUrl) and passes the public copy through
// publicOutput(), which drops those keys wherever they appear.
//
// scripts/seo/sensitive-data-check.mjs refuses any of these keys in JSON
// under data/atlas and reports/atlas, so a writer that forgets fails the
// commit rather than leaking quietly.

export const POLICY_KEYS = Object.freeze([
  'priority', 'prior', 'priorities', 'byPriority', 'highShare',
  'band', 'valueBands', 'opportunity', 'opportunities',
  'monetisationScore', 'expectedValue', 'queueScore', 'evidenceWeight', 'valueWeight',
  'selection',
]);

const SET = new Set(POLICY_KEYS);

export function publicOutput(value) {
  if (Array.isArray(value)) return value.map(publicOutput);
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) if (!SET.has(k)) out[k] = publicOutput(v);
    return out;
  }
  return value;
}
