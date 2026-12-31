// Pages whose own content or data was edited after their cohort went live, with the day of
// the edit. It becomes the <lastmod> of the page (sitemap-pages.js) and of its R2 record.
// Only a material edit belongs here: a new link text or a new description does not
// (docs/atlas-r2-maintenance.md, docs/seo-scale-runbook.md).
export const CONTENT_UPDATES = Object.freeze([
  { at: '2026-12-31', what: 'best time to visit: every city of the country in the data, not two to four; rain counts up to 278 mm', families: ['weather.country-best-time'] },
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
  // The cities whose model figures were far from the nearest weather station.
  { at: '2026-12-31', what: 'city weather from the nearest station', families: ['weather.city-month'], entities: [
    113646, 162183, 276781, 298117, 298333, 300619, 300822, 311111, 317109, 321082, 361058, 472045, 498817, 499099,
    520555, 524901, 551487, 598316, 610611, 620127, 625144, 625665, 627907, 629634, 634963, 703448, 706483, 737022,
    740264, 750516, 787657, 964420, 1167528, 1169825, 1172451, 1254661, 1258338, 1259229, 1260086, 1273865, 1276014,
    1277333, 1486209, 1496747, 1502026, 1512569, 1514019, 1517945, 1520172, 1526273, 1526384, 1529102, 1606590,
    1609350, 1733432, 1791388, 1793511, 1795874, 1804430, 1805753, 1809498, 1810638, 1816670, 1848188, 1848774,
    1849592, 1849876, 1850158, 1850559, 1850892, 1851002, 1851125, 1851259, 1851357, 1852595, 1855095, 1856717,
    1857470, 1857519, 1858067, 1858836, 1859100, 1860243, 1861171, 1861864, 1907309, 2036892, 2111149, 2111669,
    2111834, 2112539, 2128295, 2128815, 2130203, 2130629, 2171507, 2192362, 2267057, 2511174, 2540483, 2641673,
    2643490, 2660646, 2847736, 2857798, 2863840, 2886946, 2925177, 2953504, 2973385, 2995469, 3038334, 3054643,
    3105976, 3113236, 3114965, 3117735, 3133880, 3143244, 3161732, 3175786, 3186886, 3191281, 3196359, 3514321,
    3514519, 3515001, 3516109, 3516266, 3519537, 3520235, 3522507, 3523011, 3526683, 3527023, 3529612, 3530240,
    3530580, 3532592, 3533462, 3571824, 3600949, 3601782, 3667905, 3687238, 3687925, 3688689, 3979844, 3980180,
    3982213, 3982912, 3984583, 3994616, 3995465, 3996387, 3997479, 4005143, 4011743, 4014338, 4026082, 4299276,
    4347778, 4355585, 4453066, 4575352, 4692883, 4782167, 4884597, 4945121, 4975802, 5024719, 5099133, 5127835,
    5153207, 5268249, 5288786, 5294810, 5318313, 5323810, 5324200, 5325738, 5330642, 5333180, 5334223, 5334928,
    5335006, 5336269, 5336545, 5338122, 5341145, 5342485, 5350734, 5352214, 5355180, 5359446, 5364940, 5369568,
    5372205, 5372253, 5373900, 5380184, 5384471, 5386754, 5388881, 5393049, 5393052, 5417598, 5419384, 5423573,
    5501344, 5511077, 5526337, 5570160, 5596475, 5604045, 5666639, 5713376, 5713587, 5725846, 5731371, 5778352,
    5780993, 5786899, 5800420, 5805687, 5808079, 5811696, 5816605, 5856195, 5879400, 5911606, 5946768, 6058560,
    6075357, 6174041, 6183235, 6325494, 6825489, 11468431, 11611478, 11611627, 11611942,
  ] },
]);

/** The day of the last material edit of a page, or null when it is as it was launched. */
export function updatedAt(page) {
  const days = CONTENT_UPDATES
    .filter((u) => ((u.families || []).includes(page.family) && (!u.entities || u.entities.includes(Number(page.entity)))) || (u.paths || []).includes(page.path))
    .map((u) => u.at);
  return days.length ? days.sort().at(-1) : null;
}
