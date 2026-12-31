// Pages whose own content or data was edited after their cohort went live, with the day of
// the edit. It becomes the <lastmod> of the page (sitemap-pages.js) and of its R2 record.
// Only a material edit belongs here: a new link text or a new description does not
// (docs/atlas-r2-maintenance.md, docs/seo-scale-runbook.md).
export const CONTENT_UPDATES = Object.freeze([
  { at: '2026-12-31', what: 'public holidays: the 2027 dates', families: ['events.country-holidays', 'events.subdivision-holidays'] },
  { at: '2026-12-31', what: 'districts: places inside the city only, the twenty arrondissements of Paris', families: ['neighbourhoods.city-where-to-stay'] },
  { at: '2026-12-31', what: 'Eurostat price levels as revised on 17 December 2026', families: ['cost-of-living.country'], paths: [
    '/en/rankings/cheapest-countries-in-europe/',
    '/es/clasificaciones/paises-mas-baratos-de-europa/',
    '/pt/rankings/paises-mais-baratos-da-europa/',
    '/ja/ranking/cheapest-countries-europe/',
    '/pl/rankingi/najtansze-kraje-w-europie/',
    '/fr/classements/pays-les-moins-chers-deurope/',
    '/nl/ranglijsten/goedkoopste-landen-in-europa/',
    '/de/rangliste/guenstigste-laender-in-europa/',
  ] },
  { at: '2026-12-31', what: 'price levels: one rule for every country, World Bank read again', paths: [
    '/de/lebenshaltungskosten/australien/', '/de/lebenshaltungskosten/japan/', '/de/lebenshaltungskosten/thailand/',
    '/de/lebenshaltungskosten/vereinigte-staaten/', '/de/rangliste/guenstigste-laender-zum-leben/',
    '/de/rangliste/teuerste-laender-der-welt/', '/en/cost-of-living/australia/', '/en/cost-of-living/canada/',
    '/en/cost-of-living/china/', '/en/cost-of-living/colombia/', '/en/cost-of-living/costa-rica/',
    '/en/cost-of-living/japan/', '/en/cost-of-living/new-zealand/', '/en/cost-of-living/panama/',
    '/en/cost-of-living/puerto-rico/', '/en/cost-of-living/thailand/', '/en/cost-of-living/vietnam/',
    '/en/rankings/cheapest-countries-to-live-in/', '/en/rankings/most-expensive-countries-to-live-in/',
    '/en/tools/cost-of-living-calculator/', '/en/tools/cost-of-living-comparison/',
    '/en/tools/travel-budget-calculator/', '/en/tools/where-should-i-live/',
    '/en/tools/which-country-should-i-move-to/', '/es/clasificaciones/paises-mas-baratos-para-vivir/',
    '/es/clasificaciones/paises-mas-caros-del-mundo/', '/es/coste-de-vida/australia/',
    '/es/coste-de-vida/estados-unidos/', '/es/coste-de-vida/japon/',
    '/fr/classements/pays-les-moins-chers-pour-vivre/', '/fr/classements/pays-les-plus-chers-du-monde/',
    '/fr/cout-de-la-vie/australie/', '/fr/cout-de-la-vie/japon/', '/fr/cout-de-la-vie/maurice/',
    '/it/classifiche/paesi-dove-si-vive-con-poco/', '/it/costo-della-vita/australia/', '/it/costo-della-vita/cina/',
    '/it/costo-della-vita/giappone/', '/ja/ranking/cheapest-countries/', '/ja/ranking/most-expensive-countries/',
    '/ja/seikatsuhi/australia/', '/ja/seikatsuhi/canada/', '/ja/seikatsuhi/malaysia/', '/ja/seikatsuhi/philippines/',
    '/ja/seikatsuhi/thailand/', '/ja/seikatsuhi/united-kingdom/', '/ja/tool/cost-of-living-calculator/',
    '/ja/tool/destination-matcher/', '/ja/tool/travel-budget/', '/ja/tool/where-should-i-live/',
    '/nl/kosten-van-levensonderhoud/curacao/', '/nl/ranglijsten/duurste-landen-ter-wereld/',
    '/nl/ranglijsten/goedkoopste-landen-om-te-wonen/', '/pl/koszty-zycia/australia/', '/pl/koszty-zycia/japonia/',
    '/pl/koszty-zycia/tajlandia/', '/pl/rankingi/najdrozsze-kraje-swiata/', '/pl/rankingi/najtansze-kraje-do-zycia/',
    '/pt/custo-de-vida/argentina/', '/pt/custo-de-vida/brasil/', '/pt/custo-de-vida/canada/',
    '/pt/custo-de-vida/japao/', '/pt/custo-de-vida/reino-unido/', '/pt/custo-de-vida/uruguai/',
    '/pt/ferramentas/calculadora-custo-de-vida/', '/pt/ferramentas/melhor-pais-para-morar/',
    '/pt/ferramentas/onde-morar/', '/pt/ferramentas/quanto-custa-viajar/',
    '/pt/rankings/paises-mais-baratos-para-morar/', '/pt/rankings/paises-mais-caros-do-mundo/',
  ] },
]);

/** The day of the last material edit of a page, or null when it is as it was launched. */
export function updatedAt(page) {
  const days = CONTENT_UPDATES
    .filter((u) => (u.families || []).includes(page.family) || (u.paths || []).includes(page.path))
    .map((u) => u.at);
  return days.length ? days.sort().at(-1) : null;
}
