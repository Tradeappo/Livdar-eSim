// The Romanian privacy page must state the same consent facts as the English one:
// what the analytics cookies are for, and how consent is withdrawn (the footer link
// reopens the banner: see components/ConsentBanner.jsx).
// Romanian copy must use diacritics in "consimțământ".
import test from 'node:test';
import assert from 'node:assert/strict';
import { legal as ro } from '../lib/content/ro/legal.js';


const analiza = ro.privacy.sections.analiza.body.join(' ');

test('RO analytics section explains the purpose of the analytics cookies', () => {
  assert.match(analiza, /pentru a recunoaște o sesiune/);
});

// Since strict consent the banner can be reopened from the footer link on every page
// (components/ConsentBanner.jsx, #cookie-settings), which is how withdrawal is described.
test('RO analytics section describes withdrawal via the footer link that reopens the banner', () => {
  assert.match(analiza, /retrage oricând din linkul "Alegerea ta despre cookie-uri" din josul fiecărei pagini/);
  assert.match(analiza, /deschide din nou bannerul/);
  assert.match(analiza, /articolului 6 alineatul 1 litera a/);
});

test('RO legal copy has no "consimtamant" without diacritics', () => {
  const all = JSON.stringify(ro);
  assert.doesNotMatch(all, /consimtam/i);
  assert.doesNotMatch(all, /urmatoarea/);
});
