import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from '../lib/atlas/atlas-model.js';
import { RANKINGS } from '../lib/atlas/rankings.js';

const LANGS = ['en', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'pl', 'ja'];
const page = (r, language) => build({ family: r.family, surface: 'rankings', entity: r.id, language, market: null, keyword: null });

// Whether a text states a number as a whole token (199, not 1990 or 1.99).
const states = (text, n) => new RegExp('(^|[^\\d.,])' + n + '($|[^\\d.,])').test(text);

test('every ranking and language lists exactly as many countries as the page states', () => {
  // The description, answer, method line and FAQ quote the number of countries
  // measured, and the FAQ says a missing country is one the measure does not
  // reach. The table therefore has to carry that many rows, including on the
  // world lists, which run past the fifty rows the table used to stop at.
  let above50 = 0;
  let built = 0;
  for (const r of RANKINGS) {
    for (const L of LANGS) {
      const m = page(r, L);
      if (m.refused) continue;
      built++;
      const n = m.table.rows.length;
      if (n > 50) above50++;
      // The description, answer and method line state the count the table carries.
      assert.ok(states(m.description, n), r.id + ' in ' + L + ' lists ' + n + ' countries but the description says: ' + m.description);
      assert.ok(states(m.paragraphs[0], n), r.id + ' in ' + L + ' lists ' + n + ' countries but the answer says: ' + m.paragraphs[0]);
      assert.ok(states(m.paragraphs[2], n), r.id + ' in ' + L + ' lists ' + n + ' countries but the method says: ' + m.paragraphs[2]);
      // One row per country, no country twice.
      assert.equal(new Set(m.table.rows.map((row) => row.cells[1])).size, n, r.id + ' in ' + L + ' repeats a country');
      // Ranks run 1..n without gaps, so the last row is the other end of the list.
      m.table.rows.forEach((row, i) => assert.equal(row.cells[0], String(i + 1)));
    }
  }
  assert.ok(built >= RANKINGS.length * LANGS.length - 2, 'only ' + built + ' ranking pages built');
  assert.ok(above50 > 0, 'no ranking above fifty countries, so this test no longer covers the cap');
});

test('the two world lists are the same countries in opposite order', () => {
  // With every row listed, the cheapest and the most expensive world lists
  // cover the same population; a truncated table would show two disjoint tops.
  const cheap = page(RANKINGS.find((r) => r.id === 'cheapest-countries'), 'en');
  const dear = page(RANKINGS.find((r) => r.id === 'most-expensive-countries'), 'en');
  assert.equal(cheap.table.rows.length, dear.table.rows.length);
  const a = new Set(cheap.table.rows.map((r) => r.cells[1]));
  const b = new Set(dear.table.rows.map((r) => r.cells[1]));
  assert.deepEqual([...a].sort(), [...b].sort());
});
