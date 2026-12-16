// Romanian orthography guard for the visible RO copy in lib/content/ro.
//
// The patterns below are forms confirmed wrong in context and fixed in the
// orthography pass (missing diacritics, wrong verb form, wrong article). Each one
// is written narrowly so it cannot match a correct sentence: for example
// "a două" is only flagged before "este" or "țară" (the ordinal is "a doua"),
// because "a două" is valid as a genitive ("a două numere"). Only string values
// are scanned; object keys, sectionOrder ids and slugs are left alone because
// they are identifiers, not copy.
import test from 'node:test';
import assert from 'node:assert/strict';
import { compatibility } from '../lib/content/ro/compatibility.js';
import { destinations } from '../lib/content/ro/destinations.js';
import { guides } from '../lib/content/ro/guides.js';
import { legal } from '../lib/content/ro/legal.js';
import { regions } from '../lib/content/ro/regions.js';

// Letter-aware word boundaries: JavaScript \b treats ă, â, î, ș, ț as non-word.
const B = '(?<!\\p{L})';
const E = '(?!\\p{L})';
const rx = (src) => new RegExp(B + src + E, 'u');

export const DENYLIST = [
  { name: 'îți da (verb: îți dă)', re: rx('[îÎ]ți da (?:internet|număr|un număr)') },
  { name: 'a două as ordinal (a doua)', re: rx('[aA] două(?=:| este| țară)') },
  { name: 'l-ar rezolvă (l-ar rezolva)', re: rx('l-ar rezolvă') },
  { name: 'urmatoare without diacritics', re: rx('urmatoar\\p{L}*') },
  { name: 'calatori without diacritics', re: rx('calatori\\p{L}*') },
  { name: 'consimtamant without diacritics', re: /consimtam/iu },
  { name: 'cu/lângă ține (pronoun: tine)', re: rx('(?:cu|lângă) ține') },
  { name: 'cea mai frecvența (adjective: frecventă)', re: rx('cea mai frecvența') },
  { name: 'diferență where the definite article is required', re: rx('(?:merită|sugerează|decât|iar|zile|Oceania,|Sheikh,) diferență') },
  { name: 'graniță where the definite article is required', re: rx('(?:La graniță (?:cu|următoare)|trece automat graniță)') },
  { name: 'pe pista where the indefinite is required', re: rx('pe pista(?=\\.| merită)') },
  { name: 'din fabrica (noun: fabrică)', re: rx('setările din fabrica') },
  { name: 'fața de (preposition: față de)', re: rx('(?:decalaj|Marrakech) fața de') },
  { name: 'în fața at end of clause (în față)', re: /(?<!\p{L})în fața(?=[,.])/u },
  { name: 'coadă where the definite article is required', re: rx('(?:merită coadă|iar coadă)') },
  { name: 'cartelă where the definite article is required', re: rx('(?:pe cartelă obișnuită|înlocuiește cartelă ta|(?:Aici|unde|bine|decât|oraș,|călătorie:) cartelă locală|Când cartelă thailandeză|^Cartelă locală este)') },
];

function strings(value, path, out) {
  if (typeof value === 'string') out.push({ path, text: value });
  else if (Array.isArray(value)) value.forEach((v, i) => strings(v, `${path}[${i}]`, out));
  else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) strings(v, `${path}.${k}`, out);
  }
  return out;
}

export function violations(modules) {
  const found = [];
  for (const [name, mod] of Object.entries(modules)) {
    for (const { path, text } of strings(mod, name, [])) {
      for (const { name: rule, re } of DENYLIST) {
        const m = text.match(re);
        if (m) found.push(`${path}: ${rule}: "${m[0]}"`);
      }
    }
  }
  return found;
}

test('RO content has no confirmed-wrong orthography forms', () => {
  const found = violations({ compatibility, destinations, guides, legal, regions });
  assert.deepEqual(found, []);
});

test('denylist catches each wrong form and leaves the corrected forms alone', () => {
  const wrong = [
    'Un eSIM de călătorie îți da internet.',
    'A două: ai depășit limita.',
    'ca și cum l-ar rezolvă.',
    'la urmatoarea călătorie',
    'din toată calatoria',
    'consimtamantul',
    'gigabaiții cu ține',
    'cea mai frecvența greșeală',
    'merită diferență de preț',
    'La graniță următoare',
    'rulează pe pista.',
    'setările din fabrica.',
    'decalaj fața de roaming',
    'coadă la taxi în fața, nu',
    'iar coadă este',
    'rămâne pe cartelă obișnuită',
  ];
  for (const s of wrong) {
    assert.ok(DENYLIST.some(({ re }) => re.test(s)), `not caught: ${s}`);
  }
  const right = [
    'Un eSIM de călătorie îți dă internet.',
    'A doua: ai depășit limita.',
    'suma a două numere',
    'La două este discutabil.',
    'ca și cum l-ar rezolva.',
    'la următoarea călătorie',
    'din toată călătoria',
    'gigabaiții cu tine',
    'Ține linia oprită.',
    'cea mai frecventă greșeală',
    'o diferență de preț',
    'merită diferența de preț',
    'Îl pornești când atinge avionul pista.',
    'pe pista de biciclete',
    'Fabrica nu mai produce.',
    'cumperi la fața locului',
    'fața de masă',
    'în fața hotelului',
    'fără coadă',
    'rămâne pe cartela obișnuită',
    'ia cartelă locală',
  ];
  for (const s of right) {
    assert.ok(!DENYLIST.some(({ re }) => re.test(s)), `false positive: ${s}`);
  }
});
