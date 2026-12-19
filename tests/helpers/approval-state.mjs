// Approval state for tests that pin a tool to HOLD.
//
// A tool leaves HOLD in one of two ways: inline (status 'APPROVED' in its spec, the 22
// Wave 0 tools) or by an owner approval recorded by scripts/tools-engine/approve.mjs in
// lib/tools-engine/approvals.js. Tests that say "this batch stays HOLD" mean "it is not
// published without an approval", so a recorded approval satisfies them; anything else
// (an inline flip, a status typo) still fails. This keeps a publication wave a single
// approve.mjs run plus regenerated docs, without editing dozens of tests.
import { APPROVALS } from '../../lib/tools-engine/approvals.js';
import { PAGE_TOOLS } from '../../lib/tools-engine/tools.js';

export const RECORDED_APPROVALS = Object.keys(APPROVALS);
export const isRecordedApproval = (t) => !!t && t.status === 'APPROVED' && Object.hasOwn(APPROVALS, t.slug);
/** HOLD, or APPROVED through a recorded owner approval. */
export const heldOrRecorded = (t) => !!t && (t.status === 'HOLD' || isRecordedApproval(t));
/** Every APPROVED engine page tool: the inline ones plus the recorded approvals. */
export const APPROVED_TOOL_COUNT = PAGE_TOOLS.filter((t) => t.status === 'APPROVED').length;
