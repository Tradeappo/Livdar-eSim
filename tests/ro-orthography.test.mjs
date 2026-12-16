// Romanian orthography guard for the visible RO copy in lib/content/ro.
//
// The patterns below are forms confirmed wrong in context and fixed in the
// orthography pass (missing diacritics, wrong verb form, wrong article). The
// Romanian home page copy (home.ro in lib/content/home.js) is scanned too; the
// other home locales are not Romanian and are left out. Each one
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
import { home } from '../lib/content/home.js';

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
  // Second pass. These rules once skipped title, metaDescription and h1 because
  // a few indexed head fields were still wrong; those were corrected with their
  // own SEO drift declaration, so every rule now covers head fields as well.
  { name: 'țară where the definite article is required (țara)', re: rx('(?:(?:în|din|pentru) țară (?:în care|aceea|respectivă)|acoperă(?: bine)? țară|cu țară de origine|ai schimbat țară|că țară este)') },
  { name: 'o săptămâna (indefinite: săptămână)', re: rx('[oO] (?:singură )?săptămâna') },
  { name: 'sta as third person (stă)', re: rx('(?:sau|nu) sta (?:un|săptămâni|în)') },
  { name: 'insula after fiecare/o (insulă)', re: rx('(?:[fF]iecare|[oO]) insula') },
  { name: 'check-în (English loan: check-in)', re: /check-în/u },
  { name: 'afară as preposition (afara)', re: rx('(?:din|prin) afară (?:UE|zonei|ei)') },
  { name: 'că where the comparison or purpose ca is meant', re: rx('(?:că să|regulă că în|tehnic că zeci|Și că peste tot)') },
  { name: 'Balcanii after prin/din (Balcani)', re: rx('(?:(?:prin|din) Balcanii(?! de)|Turcia și Balcanii în)') },
  { name: 'definite -a after o where the indefinite -ă is required', re: rx('o (?:perioada|cifra|bariera|escapada|broșura|mașina|tableta|caracteristica|politica|persoana)') },
  { name: 'definite -a where the indefinite -ă is required', re: rx('(?:la limita(?=\\.)|pe tableta|cea mai (?:importanța|mare suprafața)|mai puțină concurența|are legătura cu|de legătura|zi întreaga|scurtă durata|nu o scuza|altă socoteala|factura surpriza|fiecare seara|obișnuite de vara|pași de casa|pe autostrada|wifi la vila|Variabila,|(?:informația|una) (?:critica|tehnica)|în zona, |pentru statistica și)') },
  { name: 'indefinite -ă where the definite -a is required', re: rx('(?:de piață pe care|s-a produs problemă|se termină vacanță|Greșeală pe care)') },
  { name: 'infinitive written as third person, or the reverse', re: rx('(?:a mută|a descarcă|putem identifică|Da-i un|care înșira|să între|ar reaparea|a trai)') },
  { name: 'missing diacritics', re: rx('(?:afisa|improvizeaza|ambitios|teapa|sosea|Timisoara|Bucuresti|Pasul asta)') },
];

const HEAD_FIELD = /\.(?:title|metaDescription|h1)$/;

// Exact wrong forms that were live in indexed head fields (title, meta
// description, H1) and in the home page cards. Checked separately so a
// regression in a head field is named as such.
export const HEAD_WRONG = [
  'pentru vacanță ta',
  'nu este la limita.',
  'și greșeală pe care',
  'fiecare insula',
  'pe sosea',
  'eSIM pentru Balcanii',
  'eSIM Balcanii',
  'acoperă țară',
  'nu reclama',
  'gigabaiții cu ține',
  'îți da internet',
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
  const found = violations({ compatibility, destinations, guides, legal, regions, 'home.ro': home.ro });
  assert.deepEqual(found, []);
});

test('the home.ro scan reaches the card bodies', () => {
  const texts = strings(home.ro, 'home.ro', []).map(({ text }) => text);
  assert.ok(texts.some((t) => t.includes('gigabaiții cu tine')));
  assert.ok(texts.some((t) => t.includes('Un eSIM de date îți dă internet')));
  // The guard trips if either corrected form comes back in the home copy.
  const regressed = { 'home.ro': texts.map((t) => t.replace('cu tine', 'cu ține').replace('îți dă internet', 'îți da internet')) };
  assert.equal(violations(regressed).length, 2);
});

test('RO head fields and home cards carry none of the corrected wrong forms', () => {
  const found = [];
  const heads = strings({ compatibility, destinations, guides, legal, regions }, 'ro', []).filter(({ path }) => HEAD_FIELD.test(path));
  const cards = strings(home.ro, 'home.ro', []);
  for (const { path, text } of [...heads, ...cards]) {
    for (const wrong of HEAD_WRONG) if (text.includes(wrong)) found.push(`${path}: "${wrong}"`);
  }
  assert.ok(heads.length > 0);
  assert.deepEqual(found, []);
  assert.equal(regions.balkans.h1, 'eSIM pentru Balcani');
  assert.equal(regions.caribbean.title, 'eSIM Caraibe: fiecare insulă, altă rețea');
  assert.equal(guides['esim-vs-roaming'].title, 'eSIM sau roaming: socoteala care decide pentru vacanța ta');
});

test('denylist catches each wrong form and leaves the corrected forms alone', () => {
  const wrong = [
    'Un eSIM de călătorie îți da internet.',
    'Un eSIM de date îți da internet, nu un număr local.',
    'îți iei gigabaiții cu ține.',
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
    'internet în țară în care mergi',
    'Trei rețele acoperă țară:',
    'pentru țară aceea',
    'ai schimbat țară.',
    'pleci o săptămâna într-un hotel',
    'O singură săptămâna poate',
    'merge des sau sta săptămâni',
    'nu sta în calea numărului',
    'Fiecare insula înseamnă',
    'de pe o insula pe alta',
    'check-în la hotel',
    'partea din afară UE',
    'prin afară ei.',
    'revine de unul nou, că să știm',
    'o regulă că în Uniune',
    'Și că peste tot:',
    'o rută prin Balcanii,',
    'Turcia și Balcanii în aceeași vacanță',
    'pe o perioada lungă',
    'o tableta doar cu wifi',
    'cea mai importanța informație',
    'nu este de obicei la limita.',
    'se termină vacanță,',
    's-a produs problemă.',
    'și a mută consumul',
    'nu te putem identifică',
    'Da-i un nume',
    'să între în funcțiune',
    'merge pe sosea',
  ];
  for (const s of wrong) {
    assert.ok(DENYLIST.some(({ re }) => re.test(s)), `not caught: ${s}`);
  }
  const right = [
    'Un eSIM de călătorie îți dă internet.',
    'Un eSIM de date îți dă internet, nu un număr local.',
    'îți iei gigabaiții cu tine.',
    'Îți ține locul.',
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
    'internet în țara în care mergi',
    'să ieși din țară.',
    'Albania este țară candidată',
    'paginile de țară respective',
    'Depinde de țară și de rețea.',
    'o schimbare de țară',
    'O țară, două săptămâni',
    'pleci o săptămână într-un hotel',
    'Doar dacă săptămâna aceea trece granițe.',
    'poți sta liniștit',
    'pe toată insula',
    'cumperi pentru insula aceea',
    'check-in la hotel',
    'Restul continentului este afară,',
    'Dacă o singură țară este în afară, cumperi',
    'în afara UE',
    'ca să știm',
    'Am aflat că în Uniune nu plătești.',
    'arată ca o cutie',
    'o rută prin Balcani,',
    'Balcanii sunt exemplul cel mai clar',
    'pachete pentru Balcanii de Vest',
    'pe o perioadă lungă',
    'perioada de garanție',
    'cea mai importantă informație',
    'la limită.',
    'limita de utilizare',
    'unde se termină vacanța,',
    's-a produs problema.',
    'și a muta consumul',
    'Dă-i un nume',
    'să intre în funcțiune',
    'între țări',
    'pe șosea',
  ];
  for (const s of right) {
    assert.ok(!DENYLIST.some(({ re }) => re.test(s)), `false positive: ${s}`);
  }
});
