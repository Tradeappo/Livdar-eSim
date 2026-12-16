// sectionOrder must name the keys of the sections object exactly.
//
// The page renderer (app/[lang]/[...slug]/page.jsx) walks `sectionOrder` and
// looks each entry up in `sections`; an entry with no matching key is skipped
// without any error. A Romanian diacritic pass once rewrote order entries such
// as 'numar' into 'număr' while the keys stayed ASCII, and those sections
// vanished from the live /ro/ pages (including part of the privacy policy).
//
// 'intro' and 'faq' are the only allowed non-section entries: they are position
// markers for the top-level `intro` and `faq` fields, which the renderer draws
// outside `sections`. When one is used, the field it points to must exist.
import test from 'node:test';
import assert from 'node:assert/strict';

const LOCALES = ['en', 'de', 'ro'];
const MARKERS = new Set(['intro', 'faq']);

async function entriesFor(locale) {
  const out = [];
  const { destinations } = await import('../lib/content/' + locale + '/destinations.js');
  const { guides } = await import('../lib/content/' + locale + '/guides.js');
  const { legal } = await import('../lib/content/' + locale + '/legal.js');
  const { regions } = await import('../lib/content/' + locale + '/regions.js');
  const { compatibility } = await import('../lib/content/' + locale + '/compatibility.js');
  for (const [type, table] of Object.entries({ destinations, guides, legal, regions })) {
    for (const [id, entry] of Object.entries(table)) out.push({ where: locale + ':' + type + ':' + id, entry });
  }
  out.push({ where: locale + ':compatibility', entry: compatibility });
  return out;
}

for (const locale of LOCALES) {
  test(locale + ': every sectionOrder entry resolves and every section is ordered', async () => {
    const entries = await entriesFor(locale);
    let checked = 0;
    const problems = [];
    for (const { where, entry } of entries) {
      if (!entry || !entry.sections || !Array.isArray(entry.sectionOrder)) continue;
      checked += 1;
      const keys = Object.keys(entry.sections);
      const order = entry.sectionOrder;
      const dupes = order.filter((k, i) => order.indexOf(k) !== i);
      if (dupes.length) problems.push(where + ': duplicate sectionOrder entries ' + JSON.stringify(dupes));
      for (const k of order) {
        if (keys.includes(k)) continue;
        if (MARKERS.has(k)) {
          const field = entry[k];
          if (!Array.isArray(field) || field.length === 0) {
            problems.push(where + ': marker "' + k + '" in sectionOrder but no top-level ' + k + ' content');
          }
          continue;
        }
        problems.push(where + ': sectionOrder entry "' + k + '" has no section (rendered as nothing)');
      }
      for (const k of keys) {
        if (!order.includes(k)) problems.push(where + ': section "' + k + '" is never rendered (missing from sectionOrder)');
      }
    }
    assert.ok(checked > 0, 'no content entries with sectionOrder found for ' + locale);
    assert.deepEqual(problems, []);
  });
}
