// Internal links for the Atlas cohort.
//
// Two rules, and the first one is the reason this module exists at all: a
// link is only ever emitted to a page that is in the set being published. A
// programmatic site that links to what it intends to build produces a
// thousand soft 404s on the day it launches, and nothing about the crawl
// after that is measurable.
//
// The second rule is that the anchor is the target page's own heading. That
// makes the anchor correct in the reader's language without a single string
// of link copy being written, and it makes the anchor describe the page it
// points at rather than the page it sits on.
//
// Links stay inside one language. A reader on the Polish page is not served
// by a link to an English one, hreflang already says the alternates exist,
// and cross language internal links dilute the signal that each language is
// its own site section.

const MAX_LINKS = 8;

// What each family links to, and how many of each. The quota is the part that
// matters. A plain priority order fills the whole block from the first kind
// that has enough pages, which is how a hundred country pages ended up with
// links out and none coming back: every one of them spent its eight slots on
// the same three rankings and five tools.
const WANTS = {
  'cost-of-living.country': [['same-entity-other-family', 1], ['sibling-entities', 4], ['rankings', 2], ['tools', 2]],
  'work.country-salaries': [['same-entity-other-family', 1], ['sibling-entities', 4], ['tools', 2], ['rankings', 1]],
  'rankings.index': [['ranked-entities', 5], ['other-rankings', 2], ['tools', 2]],
  'tools.calculator': [['tools', 3], ['rankings', 2], ['sibling-entities', 3]],
  'tools.cost-calculator': [['tools', 3], ['rankings', 2], ['sibling-entities', 3]],
  'tools.cost-comparison': [['tools', 3], ['rankings', 2], ['sibling-entities', 3]],
  'tools.matcher': [['tools', 3], ['rankings', 2], ['sibling-entities', 3]],
  // The ring comes first here and takes most of the block, because it is the
  // only kind that guarantees the family cannot orphan itself: every page
  // links to the siblings that follow it, so every page receives as many as
  // it gives. Adding the family without a quota left it on the fill path,
  // where all seventeen English pages linked to the same first few and eight
  // of them received nothing at all, which is the orphan problem this table
  // exists to prevent.
  'weather.country-best-time': [['sibling-entities', 5], ['same-entity-other-family', 1], ['rankings', 1], ['tools', 1]],
  // The first city family. Its entity is a city and every other family in the
  // cohort is about a country, so `same-entity-other-family` will find nothing
  // for it and the ring has to carry the whole block. The quota says so
  // explicitly rather than letting the fill path discover it.
  'neighbourhoods.city-where-to-stay': [['sibling-entities', 6], ['tools', 1], ['rankings', 1]],
  // Country first, then the family ring. The country block is the useful one
  // and the ring is the one that makes orphans impossible, so both are here:
  // a city in a country with no other page in the cohort still receives
  // sibling links from the ring that follows it.
  'weather.city-month': [['country-siblings', 5], ['sibling-entities', 3], ['tools', 1], ['rankings', 1]],
  // A country family, so the same entity carries a cost of living page and a
  // best time page and this links to both. The ring still takes most of the
  // block, because it is what stops a family orphaning itself.
  'events.country-holidays': [['sibling-entities', 5], ['same-entity-other-family', 2], ['tools', 1]],
  // The regions of one country are each other's closest neighbours, and the
  // ring is what carries them, because no other family in the cohort has a
  // region as its entity.
  'events.subdivision-holidays': [['sibling-entities', 7], ['tools', 1]],
  // A city and an activity. The ring carries most of it for the same reason as
  // the district pages: the entity is a city, and the other city family in the
  // cohort keys on the city alone rather than on the pair, so an exact entity
  // match finds nothing. The tool link is the one that is not a ring link,
  // because a reader deciding when to run is one step from the matcher.
  'sport.city-season': [['sibling-entities', 6], ['tools', 1], ['rankings', 1]],
  // A country family, so the same country carries a cost of living page, a
  // salary page and often a holiday page, and this links to them. The ring is
  // small because there are only five of these pages and a ring of five would
  // otherwise be the whole block.
  'rents.country-inflation': [['same-entity-other-family', 3], ['sibling-entities', 3], ['tools', 2]],
};

// A family with no quota falls through to the fill path, and the fill path
// links every page to the same first few. That is how a family silently
// orphans itself, so the cohort builder asks this first.
export const familiesWithoutQuota = (families) => families.filter((f) => !WANTS[f]);

// Build an index the resolvers can ask questions of, once per cohort rather
// than once per page.
export function index(models) {
  const byLanguage = new Map();
  for (const m of models) {
    if (!byLanguage.has(m.locale)) byLanguage.set(m.locale, { all: [], byFamily: new Map(), byEntity: new Map() });
    const b = byLanguage.get(m.locale);
    b.all.push(m);
    if (!b.byFamily.has(m.family)) b.byFamily.set(m.family, []);
    b.byFamily.get(m.family).push(m);
    if (!b.byEntity.has(m.entity)) b.byEntity.set(m.entity, []);
    b.byEntity.get(m.entity).push(m);
  }
  return byLanguage;
}

// Sort a candidate list and start it just after the page doing the linking,
// wrapping at the end. Every page then sees a different slice of the same
// order, which is what spreads inbound links evenly instead of piling them
// all onto whichever page happens to sort first.
function ring(list, model) {
  const sorted = list.slice().sort((a, b) => a.path.localeCompare(b.path));
  const i = sorted.findIndex((m) => m.path.localeCompare(model.path) > 0);
  const at = i < 0 ? 0 : i;
  return sorted.slice(at).concat(sorted.slice(0, at)).filter((m) => m.path !== model.path);
}

function resolve(kind, model, bucket, rankedEntities) {
  const notSelf = (m) => m.path !== model.path;
  switch (kind) {
    case 'same-entity-other-family':
      return (bucket.byEntity.get(model.entity) || []).filter(notSelf);
    case 'rankings':
    case 'other-rankings':
      return ring(bucket.byFamily.get('rankings.index') || [], model);
    case 'tools':
      return ring(bucket.all.filter((m) => m.family.startsWith('tools.')), model);
    // The other cities of the SAME COUNTRY, which is the link a reader of a
    // city weather page actually wants: whoever is reading about Valencia in
    // March is choosing between Spanish cities, not working through every city
    // in the cohort alphabetically. It rings inside the country for the same
    // reason sibling-entities rings inside the family, so a country's pages
    // cannot orphan each other; a country with one page in the cohort gets
    // nothing from this kind and falls through to the next quota.
    case 'country-siblings':
      return ring((bucket.byFamily.get(model.family) || [])
        .filter((m) => m.iso2 && model.iso2 && m.iso2 === model.iso2), model);
    case 'sibling-entities':
      // Each page links to the siblings that follow it, so every page in a
      // family receives as many sibling links as it gives. That is what makes
      // a family provably free of orphans rather than orphan-free by luck.
      return ring(bucket.byFamily.get(model.family) || [], model);
    case 'ranked-entities': {
      // The countries the ranking actually names, in the order it names them,
      // so the link block reads as the top of the list rather than a random
      // handful of pages that happen to exist.
      const wanted = rankedEntities.get(model.path) || [];
      const out = [];
      for (const iso2 of wanted) {
        for (const m of bucket.byEntity.get(iso2) || []) if (notSelf(m)) out.push(m);
      }
      return out;
    }
    default:
      return [];
  }
}

// Which countries each ranking page names, taken from the rendered table so
// that the links and the list cannot disagree.
export function rankedEntitiesOf(models, isoOf) {
  const map = new Map();
  for (const m of models) {
    if (m.family !== 'rankings.index' || !m.table) continue;
    map.set(m.path, m.table.rows.slice(0, 10).map((r) => isoOf(r.cells[1], m.locale)).filter(Boolean));
  }
  return map;
}

export function linksFor(model, byLanguage, rankedEntities) {
  const bucket = byLanguage.get(model.locale);
  if (!bucket) return [];
  const seen = new Set([model.path]);
  const out = [];
  for (const [kind, quota] of WANTS[model.family] || []) {
    let taken = 0;
    for (const target of resolve(kind, model, bucket, rankedEntities)) {
      if (taken >= quota || out.length >= MAX_LINKS) break;
      if (seen.has(target.path)) continue;
      seen.add(target.path);
      out.push({ href: target.path, text: target.h1, family: target.family, reason: kind });
      taken++;
    }
  }
  // Any slots a kind could not fill go to whatever else exists in the
  // language, so a thin family does not produce a page with two links.
  //
  // The fill is a ring for the same reason every other kind is one. Walking
  // `bucket.all` in its own order sent every fill slot in a language to
  // whichever page happened to sort first, and the page nobody's quota
  // reached stayed at zero inbound links: the only English holiday page in
  // the cohort was an orphan for exactly that reason.
  if (out.length < MAX_LINKS) {
    for (const target of ring(bucket.all, model)) {
      if (out.length >= MAX_LINKS) break;
      if (seen.has(target.path)) continue;
      seen.add(target.path);
      out.push({ href: target.path, text: target.h1, family: target.family, reason: 'fill' });
    }
  }
  return out;
}

// Links a page section asks for (today only the housing section of the
// English cost of living pages). The section renderer prints plain text and
// cannot carry an inline link, so they take the first related link slots. A
// target that is not a page in this set is dropped rather than linked, and the
// page keeps at most MAX_LINKS links in all. A page in another language is
// labelled as such in the visible text and keeps `lang` on the link record.
export function withSectionLinks(model, links, byPath) {
  const asked = (model.sections || []).flatMap((s) => s.links || []);
  if (!asked.length) return links;
  const pinned = [];
  for (const l of asked) {
    const target = byPath.get(l.href);
    if (!target || target.path === model.path || pinned.some((p) => p.href === l.href)) continue;
    pinned.push({
      href: target.path,
      text: target.h1 + (l.lang && l.lang !== model.locale && l.inLanguage ? ' (' + l.inLanguage + ')' : ''),
      family: target.family,
      reason: l.reason || 'section',
      ...(l.lang && l.lang !== model.locale ? { lang: l.lang } : {}),
    });
  }
  const rest = links.filter((l) => !pinned.some((p) => p.href === l.href));
  return [...pinned, ...rest].slice(0, MAX_LINKS);
}

// The other pages about the same country, or the same city, in the same language. A reader of
// what Norway costs wants to know what people earn there, and that page may be of another
// cohort, so these resolve against every published page. They come first, in this order.
const COUNTRY = ['cost-of-living.country', 'work.country-salaries', 'weather.country-best-time', 'events.country-holidays', 'rents.country-inflation'];
const CITY = ['neighbourhoods.city-where-to-stay', 'weather.city-month', 'sport.city-season'];
const placeKey = (m) => (COUNTRY.includes(m.family) ? 'country|' + m.entity : CITY.includes(m.family) ? 'city|' + String(m.entity).split(':')[0] : null);

export function placeIndex(models) {
  const out = new Map();
  for (const m of models) {
    const k = placeKey(m) && m.locale + '|' + placeKey(m);
    if (!k) continue;
    if (!out.has(k)) out.set(k, []);
    out.get(k).push(m);
  }
  const order = [...COUNTRY, ...CITY];
  for (const list of out.values()) list.sort((a, b) => order.indexOf(a.family) - order.indexOf(b.family) || a.path.localeCompare(b.path));
  return out;
}

export function withPlaceLinks(model, links, places) {
  const same = (placeKey(model) && places.get(model.locale + '|' + placeKey(model)) || []).filter((m) => m.path !== model.path)
    .slice(0, 4).map((m) => ({ href: m.path, text: m.h1, family: m.family, reason: 'same-place' }));
  if (!same.length) return links;
  const rest = links.filter((l) => !same.some((s) => s.href === l.href));
  // A link that only filled an empty slot gives way first, then the last of the others.
  const kept = [...rest.filter((l) => l.reason !== 'fill'), ...rest.filter((l) => l.reason === 'fill')].slice(0, MAX_LINKS - same.length);
  return [...same, ...kept];
}

// Attach links to every model in one pass, and report the pages that ended up
// with none. An orphan is a real finding rather than a cosmetic one: a page
// nothing links to is a page a crawler reaches only from the sitemap.
// `alsoPublished` is the pages of the other cohorts, the same list wireCta
// takes. Only section links resolve against it: the related link quotas stay
// within the set, as before.
export function wire(models, isoOf, { alsoPublished = [] } = {}) {
  const byLanguage = index(models);
  const ranked = rankedEntitiesOf(models, isoOf);
  const byPath = new Map(alsoPublished.map((m) => [m.path, m]));
  for (const m of models) byPath.set(m.path, m);
  const places = placeIndex([...byPath.values()]);
  for (const m of models) m.links = withSectionLinks(m, withPlaceLinks(m, linksFor(m, byLanguage, ranked), places), byPath);
  const inbound = new Map(models.map((m) => [m.path, 0]));
  for (const m of models) for (const l of m.links) if (inbound.has(l.href)) inbound.set(l.href, inbound.get(l.href) + 1);
  return {
    orphans: [...inbound].filter(([, n]) => n === 0).map(([p]) => p),
    noOutbound: models.filter((m) => !m.links.length).map((m) => m.path),
    inbound: Object.fromEntries(inbound),
  };
}
