// Owner approvals of engine tools, by slug, with the approval date.
// A tool listed here is APPROVED: routed in production, indexed, in the hub
// and in the sitemap (routing.js, hub.js, lib/toolkit/sitemap.js all read
// the status). Only the owner approves; scripts/tools-engine/approve.mjs
// checks a tool and writes its line here. Tools approved inline in their
// spec (status 'APPROVED') do not need a line.
export const APPROVALS = {
};
