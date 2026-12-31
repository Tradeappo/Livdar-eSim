// Pages whose own content or data was edited after their cohort went live, with the day of
// the edit. It becomes the <lastmod> of the page (sitemap-pages.js) and of its R2 record.
// Only a material edit belongs here: a new link text or a new description does not
// (docs/atlas-r2-maintenance.md, docs/seo-scale-runbook.md).
export const CONTENT_UPDATES = Object.freeze([
  { at: '2026-12-31', what: 'public holidays: the 2027 dates', families: ['events.country-holidays', 'events.subdivision-holidays'] },
]);

/** The day of the last material edit of a page, or null when it is as it was launched. */
export function updatedAt(page) {
  const days = CONTENT_UPDATES
    .filter((u) => (u.families || []).includes(page.family) || (u.paths || []).includes(page.path))
    .map((u) => u.at);
  return days.length ? days.sort().at(-1) : null;
}
