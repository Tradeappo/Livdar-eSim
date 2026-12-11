// Regression check: current tree against the recorded baseline.
//
// The rule this enforces is the one that is easy to say and hard to keep during
// a redesign: the new front end may change how a page looks, and it may not
// change what a page is. Same URL, same title, same description, same H1, same
// canonical, same hreflang cluster, same x-default, same robots directive, same
// structured data shape, same membership in the sitemap.
//
// Anything that moves has to be declared. A field can only differ if it is
// listed in ALLOWED_DRIFT below with a reason, which turns "we changed this on
// purpose" into something written down rather than something remembered.

import { readFileSync, existsSync } from 'node:fs';
import { buildBaseline } from './seo-baseline.mjs';

const BASELINE_PATH = new URL('../reports/seo-baseline.json', import.meta.url);

// Deliberate, reviewed changes. Each entry names the paths and fields that are
// allowed to differ and why. An empty list means the integration is expected to
// be invisible to a crawler, which is the goal.
export const ALLOWED_DRIFT = [
  {
    fields: ['schema'],
    paths: ['*'],
    reason:
      'Existing visible content now declares the matching WebPage or Article entity; the home page also declares its already-visible FAQ. No Product or Offer claims were added.',
  },
  {
    fields: ['description'],
    paths: ['/de/esim/', '/de/regionen/', '/de/ratgeber/', '/ro/esim/', '/ro/regiuni/', '/ro/ghiduri/'],
    reason:
      'The three hub descriptions were hard coded in English in generateMetadata, so the German and Romanian hubs shipped an English description. Recorded as a known issue in the baseline and corrected in the market language.',
  },
  {
    fields: ['schema'],
    paths: ['/en/esim/', '/de/esim/', '/ro/esim/', '/en/regions/', '/de/regionen/', '/ro/regiuni/', '/en/guides/', '/de/ratgeber/', '/ro/ghiduri/'],
    reason:
      'The three hub types carried only a BreadcrumbList. They are lists of pages, so they now also declare a CollectionPage with an ItemList of the pages they actually link to. Only published URLs are listed, and no price or availability is attached, because there is no Offer on this site while the catalogue is illustrative.',
  },
  {
    fields: ['title', 'description'],
    paths: ['/ro/esim/egipt/', '/ro/regiuni/balkans/', '/ro/ghiduri/esim-vs-roaming/'],
    reason:
      'Romanian grammar correction only: "în afară X" is the adverb and was wrong before a noun; the preposition is "în afara X". The diacritic table had forced the adverb everywhere. Wording and meaning are otherwise unchanged.',
  },
  {
    fields: ['hreflang', 'xDefault'],
    paths: ['/ro/esim/egipt/'],
    reason:
      'Egypt now has English and German pages, so the Romanian page joins a three language cluster and x-default moves to the English page, the same rule every other destination cluster follows.',
  },
  {
    fields: ['hreflang', 'xDefault'],
    paths: ['/ro/esim/grecia/'],
    reason:
      'Greece now has an English page (lot P1-3), so the Romanian page joins a two language cluster and x-default moves to the English page, the same rule every other destination cluster follows.',
  },
  {
    fields: ['title', 'description'],
    paths: ['/en/', '/de/', '/ro/'],
    reason:
      'Brand repositioning (PR #58): LIVDAR is an Urban Life OS (Walking Tour, Pulse, Atlas, Travel, Relocation), not an eSIM shop. The three home pages now say so in their title and description; H1, canonical, hreflang and robots are unchanged.',
  },
  {
    fields: ['title'],
    paths: ['/es/salarios/alemania/', '/es/salarios/espana/', '/es/salarios/francia/', '/es/salarios/italia/', '/es/salarios/polonia/'],
    reason:
      'Spanish Atlas salary titles now state that the figures are in euros and give the earnings year (Eurostat gross and net), e.g. "Salario medio en Polonia en euros (2025): bruto y neto". The minimum wage is no longer named in the title because it is measured for a different year and Italy has none by law. H1, canonical, description and body are unchanged. Atlas pages are served from R2 models, so this drift reaches production only through a scoped R2 maintenance release.',
  },
  {
    fields: ['description'],
    paths: [
      '/en/salaries/austria/', '/en/salaries/denmark/', '/en/salaries/finland/', '/en/salaries/italy/', '/en/salaries/sweden/',
      '/de/gehaelter/daenemark/', '/es/salarios/italia/', '/fr/salaires/danemark/', '/fr/salaires/italie/', '/it/stipendi/austria/',
      '/it/stipendi/danimarca/', '/it/stipendi/italia/', '/pl/wynagrodzenia/dania/', '/pl/wynagrodzenia/szwecja/',
    ],
    reason:
      'Atlas salary descriptions no longer say the page shows a statutory minimum wage for countries whose salary data has none (Austria, Denmark, Finland, Italy, Sweden); the clause is dropped, the rest of the sentence is unchanged. Title, H1, canonical, hreflang, body and lastmod are unchanged. Atlas pages are served from R2 models, so this drift reaches production only through a scoped R2 maintenance release.',
  },
  {
    fields: ['title'],
    paths: [
      '/en/salaries/austria/', '/en/salaries/denmark/', '/en/salaries/finland/', '/en/salaries/italy/', '/en/salaries/sweden/',
      '/de/gehaelter/daenemark/', '/fr/salaires/danemark/', '/fr/salaires/italie/', '/it/stipendi/austria/',
      '/it/stipendi/danimarca/', '/it/stipendi/italia/', '/pl/wynagrodzenia/dania/', '/pl/wynagrodzenia/szwecja/',
    ],
    reason:
      'Atlas salary titles no longer name the minimum wage for countries whose salary data has none (Austria, Denmark, Finland, Italy, Sweden), e.g. "Average salary in Italy: gross and net pay" instead of "...: gross, net and the minimum wage". Titles of countries with a minimum wage are byte-identical; the Spanish titles (#93) already omit it. Description, H1, canonical, hreflang, body and lastmod are unchanged. Atlas pages are served from R2 models, so this drift reaches production only through a scoped R2 maintenance release.',
  },
  {
    fields: ['title'],
    paths: [
      '/de/gehaelter/deutschland/', '/de/gehaelter/polen/', '/de/gehaelter/spanien/', '/de/gehaelter/tschechien/', '/de/gehaelter/daenemark/',
    ],
    reason:
      'German Atlas salary titles state the year and the net and gross monthly pay from the page model, e.g. "Durchschnittsgehalt Tschechien 2025: 1.742 € netto, 2.231 € brutto" instead of "Durchschnittsgehalt Tschechien: brutto, netto und Mindestlohn". The figures are the same formatted values the description and the first paragraph already show. Other languages are byte-identical. Description, H1, canonical, hreflang, body and lastmod are unchanged. Atlas pages are served from R2 models, so this drift reaches production only through a scoped R2 maintenance release.',
  },
  {
    fields: ['title', 'description'],
    paths: ['/en/tools/compare-cities/', '/de/rechner/staedte-vergleich/', '/de/rechner/reisekosten-rechner/'],
    reason:
      'Truthfulness of three Atlas tool snippets. The city comparison has national price data only and no inputs, so its title and description now say the page shows national price levels (Eurostat, with their year) and a worked country comparison instead of city prices; the old description listed "Eurostat + World Bank + Eurostat". The German travel budget tool compares what an amount buys in another country on the Eurostat index; its title and description now say holiday budget estimate, not a business-travel expense calculator, and name Eurostat only. H1, body, facts, canonical, hreflang, sitemaps and lastmod are unchanged; /en/tools/travel-budget-calculator/ and the other languages are byte-identical. Atlas pages are served from R2 models, so this drift reaches production only through a scoped R2 maintenance release.',
  },
  {
    fields: ['title', 'description'],
    paths: ['/pt/custo-de-vida/portugal/'],
    reason:
      'The Portuguese Atlas cost of living page for Portugal states the gap to the EU average in its title and description, as the English titles do: "Custo de vida em Portugal: 15% abaixo da média da UE (2024)". The figure is computed by the model from the Eurostat price level index the page already shows; no monthly budget and no comparison with Brazil. Other Portuguese cost of living pages are byte-identical. H1, canonical, hreflang, body and lastmod are unchanged. Atlas pages are served from R2 models, so this drift reaches production only through a scoped R2 maintenance release.',
  },
  {
    fields: ['title', 'description'],
    paths: [
      '/en/tools/travel-budget-calculator/', '/fr/outils/budget-voyage/', '/ja/tool/travel-budget/',
      '/es/herramientas/calcular-presupuesto-de-viaje/', '/pt/ferramentas/quanto-custa-viajar/',
    ],
    reason:
      'Truthfulness of the travel budget tool snippets outside German (the German page was corrected in #98). The page compares what an amount buys in another country on the Eurostat national price level index; the old snippets said "built on measured data" and named "Eurostat + World Bank". Title and description now say indicative trip budget on national price levels (Eurostat, with the year of the index the page shows), not city prices. H1, body, facts, canonical, hreflang, sitemaps and lastmod are unchanged. Atlas pages are served from R2 models, so this drift reaches production only through a scoped R2 maintenance release.',
  },
  {
    fields: ['description'],
    paths: ['/en/esim/', '/de/esim/', '/ro/esim/'],
    reason:
      'Accuracy of the retired eSIM hub snippets (product retired in PR #58). The old descriptions claimed mobile data for "over 120 destinations" and coverage notes "before you buy", while the sitemaps list far fewer destination pages and every destination page says plans are not on sale. The descriptions now call the hub the legacy eSIM reference, state no destination count and say LIVDAR does not sell eSIM plans. Title, H1, canonical, hreflang, robots, sitemap membership and priority are unchanged; no page is removed, redirected or noindexed.',
  },
  {
    fields: ['h1'],
    paths: ['/en/', '/de/', '/ro/'],
    reason:
      'Accuracy of the home page H1 after the eSIM product was retired (PR #58). The visually hidden H1 said "Land connected, not looking for a counter" (and the de/ro equivalents), an eSIM purchase promise under the Urban Life OS title; LIVDAR sells no eSIM plans. The H1 now names LIVDAR as the Urban Life OS with Walking Tour, Pulse, Atlas, travel and relocation. Title, description, canonical, hreflang, robots, structured data shape and sitemap membership are unchanged; the WebPage schema name follows the H1 as before. No URL is removed, redirected or noindexed.',
  },
  {
    fields: ['title', 'description'],
    paths: ['/de/atlas/', '/en/atlas/', '/es/atlas/', '/fr/atlas/', '/it/atlas/', '/ja/atlas/', '/nl/atlas/', '/pl/atlas/', '/pt/atlas/'],
    reason:
      'The Atlas crawl directories had the literal "Livdar Atlas" as both title and meta description in every language. They now carry a localized title and a description of what the page is: the list of published Atlas pages in that language, grouped by topic (cost of living, tools, rankings, public holidays, the sections every served language publishes). One map in lib/atlas/directory-head.js feeds both app/[lang]/atlas/page.jsx and scripts/atlas/export-cloudflare.mjs. H1, body, canonical, hreflang, robots and sitemap membership are unchanged. The directories are served from R2 models, so this drift reaches production only through a scoped R2 maintenance release.',
  },
];

const COMPARED = [
  'locale',
  'type',
  'canonical',
  'title',
  'description',
  'h1',
  'ogType',
  'robots',
  'indexable',
  'xDefault',
  'inSitemap',
];

function allowedBy(drift, path, field) {
  return drift.some((d) => d.fields.includes(field) && (d.paths.includes('*') || d.paths.includes(path)));
}

// Declared paths the baseline does not record. A declaration for such a path gates nothing:
// the comparison only walks recorded pages, so a change there passes whether it is declared
// or not. Reported as information, not as a failure, because most of them are Atlas pages
// served from R2 page models, which are deliberately outside this baseline.
export function inertDeclarations(baselinePages, drift = ALLOWED_DRIFT) {
  const out = new Set();
  for (const d of drift) for (const p of d.paths) if (p !== '*' && !baselinePages[p]) out.add(p);
  return [...out].sort();
}

function compareClusters(a, b) {
  const ka = Object.keys(a || {}).sort();
  const kb = Object.keys(b || {}).sort();
  if (ka.join(',') !== kb.join(',')) return 'languages ' + ka.join(',') + ' -> ' + kb.join(',');
  for (const k of ka) {
    if (a[k] !== b[k]) return k + ' ' + a[k] + ' -> ' + b[k];
  }
  return null;
}

function compareSchema(a, b) {
  const shape = (s) => (s || []).map((x) => x.type + (x.items ? ':' + x.items : '')).sort().join(' + ');
  const sa = shape(a);
  const sb = shape(b);
  return sa === sb ? null : sa + ' -> ' + sb;
}

export function runRegression({ allowIndexingMismatch = false } = {}) {
  if (!existsSync(BASELINE_PATH)) {
    return { ok: false, failures: ['No baseline at reports/seo-baseline.json. Run node scripts/seo-baseline.mjs > reports/seo-baseline.json before changing templates.'], checked: 0 };
  }
  const before = JSON.parse(readFileSync(BASELINE_PATH, 'utf8'));
  return compareBaselines(before, buildBaseline(), { allowIndexingMismatch });
}

// The comparison itself, on two baseline objects, so it can be exercised without touching
// reports/ or the working tree.
export function compareBaselines(before, after, { allowIndexingMismatch = false, allowedDrift = ALLOWED_DRIFT } = {}) {
  const allowed = (path, field) => allowedBy(allowedDrift, path, field);
  const failures = [];
  const drifted = [];

  const indexingDiffers = before.indexable !== after.indexable;
  if (indexingDiffers && !allowIndexingMismatch) {
    failures.push(
      'Baseline was taken with indexing ' + (before.indexable ? 'on' : 'off') + ' and this tree has it ' +
        (after.indexable ? 'on' : 'off') + '. Comparing the two would report every robots directive as a regression. Re-take the baseline in the same environment.'
    );
    return { ok: false, failures, checked: 0, inert: inertDeclarations(before.pages, allowedDrift) };
  }

  // URLs are the part a redesign is most likely to break and the part that is
  // most expensive to break, so they are checked first and reported on their own.
  const beforePaths = Object.keys(before.pages);
  const afterPaths = Object.keys(after.pages);
  const removed = beforePaths.filter((p) => !after.pages[p]);
  const added = afterPaths.filter((p) => !before.pages[p]);
  removed.forEach((p) =>
    failures.push('URL disappeared: ' + p + ' (' + before.pages[p].type + '). It was indexable and in the sitemap, so this is a 404 for anything already linking to it.')
  );
  added.forEach((p) => drifted.push('New URL: ' + p + ' (' + after.pages[p].type + ')'));

  beforePaths
    .filter((p) => after.pages[p])
    .forEach((path) => {
      const a = before.pages[path];
      const b = after.pages[path];
      COMPARED.filter((field) => !(indexingDiffers && ['robots', 'indexable'].includes(field))).forEach((field) => {
        if (JSON.stringify(a[field]) === JSON.stringify(b[field])) return;
        const line = path + ' ' + field + ': ' + JSON.stringify(a[field]) + ' -> ' + JSON.stringify(b[field]);
        if (allowed(path, field)) drifted.push('allowed ' + line);
        else failures.push('Changed ' + line);
      });
      const cluster = compareClusters(a.hreflang, b.hreflang);
      if (cluster) {
        if (allowed(path, 'hreflang')) drifted.push('allowed ' + path + ' hreflang: ' + cluster);
        else failures.push('Changed ' + path + ' hreflang: ' + cluster);
      }
      const schema = compareSchema(a.schema, b.schema);
      if (schema) {
        if (allowed(path, 'schema')) drifted.push('allowed ' + path + ' schema: ' + schema);
        else failures.push('Changed ' + path + ' schema: ' + schema);
      }
    });

  return {
    ok: failures.length === 0,
    checked: beforePaths.length,
    removed: removed.length,
    added: added.length,
    failures,
    drifted,
    environmentNotes: indexingDiffers ? ['Indexability differs by deployment environment; robots and indexable fields were intentionally excluded from this preview comparison.'] : [],
    inert: inertDeclarations(before.pages, allowedDrift),
    baselineTakenAt: before.generatedAt,
  };
}

if (import.meta.url === 'file://' + process.argv[1]) {
  const r = runRegression();
  console.log('SEO regression: ' + r.checked + ' URL(s) compared against the baseline of ' + (r.baselineTakenAt || 'unknown'));
  if (r.drifted && r.drifted.length) {
    console.log('');
    console.log('Declared changes (' + r.drifted.length + '):');
    r.drifted.forEach((d) => console.log('  ' + d));
  }
  if (r.inert && r.inert.length) {
    console.log('');
    console.log(
      'Inert declarations: ' + r.inert.length + ' ALLOWED_DRIFT path(s) are not in the baseline, so changes there are not gated by this check' +
        ' (Atlas pages served from R2 page models are outside this baseline). Information only:'
    );
    r.inert.forEach((p) => console.log('  ' + p));
  }
  if (!r.ok) {
    console.log('');
    console.error('SEO REGRESSION: ' + r.failures.length + ' undeclared change(s)');
    r.failures.slice(0, 40).forEach((f) => console.error('  ' + f));
    if (r.failures.length > 40) console.error('  ... and ' + (r.failures.length - 40) + ' more');
    process.exit(1);
  }
  console.log('');
  console.log('No undeclared change. Every URL kept its title, description, H1, canonical, hreflang cluster, x-default, robots directive and structured data shape.');
}
