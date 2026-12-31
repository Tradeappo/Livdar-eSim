// "à qu'elle distance", "le tabl'eau", "De qu'elle année": a search and replace had put an
// apostrophe into French words, in titles and in the FAQ markup of the stored pages.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const WRONG = /(?:^|[\s"(])(?:[àÀ]|[Dd]e|[Pp]our|et|laqu'elle|quoi) ?qu'elle (?:distance|année|est sa)|laqu'elle|tabl'eau|au-dessus de [AEIOUÉÈÎÔ]|(?:dit|peuvent|sont) (?:elles?|ils) |[Ee]st ce la /;

test('the French pages are free of the broken words, stored and in the language pack', () => {
  let n = 0;
  for (const c of ['001', '002', '003', '004']) {
    for (const p of JSON.parse(readFileSync(new URL('../data/atlas/cohorts/cohort-' + c + '-pages.json', import.meta.url), 'utf8')).pages) {
      if (p.locale !== 'fr') continue;
      n++;
      const hit = JSON.stringify(p).match(WRONG);
      assert.equal(hit, null, p.path + ': ' + hit?.[0]);
    }
  }
  assert.ok(n > 200, n + ' French pages');
  const pack = readFileSync(new URL('../lib/atlas/content/lang/fr.js', import.meta.url), 'utf8').replaceAll("\\'", "'");
  assert.equal(pack.match(WRONG)?.[0], undefined);
});
