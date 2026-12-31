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
    fields: ['title', 'description', 'h1'],
    paths: [
      '/de/beste-reisezeit/costa-rica/', '/de/beste-reisezeit/japan/', '/de/beste-reisezeit/mexiko/',
      '/de/beste-reisezeit/thailand/', '/de/beste-reisezeit/vietnam/', '/de/lebenshaltungskosten/australien/',
      '/de/lebenshaltungskosten/bulgarien/', '/de/lebenshaltungskosten/daenemark/',
      '/de/lebenshaltungskosten/deutschland/', '/de/lebenshaltungskosten/griechenland/',
      '/de/lebenshaltungskosten/irland/', '/de/lebenshaltungskosten/italien/', '/de/lebenshaltungskosten/japan/',
      '/de/lebenshaltungskosten/kroatien/', '/de/lebenshaltungskosten/malta/',
      '/de/lebenshaltungskosten/niederlande/', '/de/lebenshaltungskosten/norwegen/',
      '/de/lebenshaltungskosten/oesterreich/', '/de/lebenshaltungskosten/polen/',
      '/de/lebenshaltungskosten/portugal/', '/de/lebenshaltungskosten/schweden/', '/de/lebenshaltungskosten/schweiz/',
      '/de/lebenshaltungskosten/spanien/', '/de/lebenshaltungskosten/thailand/',
      '/de/lebenshaltungskosten/tschechien/', '/de/lebenshaltungskosten/tuerkei/', '/de/lebenshaltungskosten/ungarn/',
      '/de/lebenshaltungskosten/vereinigte-staaten/', '/de/lebenshaltungskosten/zypern/',
      '/de/rangliste/guenstigste-laender-in-europa/', '/de/rangliste/guenstigste-laender-zum-leben/',
      '/de/rangliste/teuerste-laender-der-welt/', '/de/rechner/auswandern-kosten/', '/de/rechner/laendervergleich/',
      '/de/rechner/lebenshaltungskosten-rechner/', '/de/rechner/lebenshaltungskosten-vergleich/',
      '/de/rechner/reisekosten-rechner/', '/de/rechner/staedte-vergleich/', '/de/rechner/umzugskosten-rechner/',
      '/de/rechner/wie-viel-miete-kann-ich-mir-leisten/', '/de/rechner/wo-soll-ich-leben/',
      '/de/rechner/wohin-auswandern/', '/en/best-time-to-visit/costa-rica/', '/en/best-time-to-visit/croatia/',
      '/en/best-time-to-visit/greece/', '/en/best-time-to-visit/iceland/', '/en/best-time-to-visit/italy/',
      '/en/best-time-to-visit/japan/', '/en/best-time-to-visit/peru/', '/en/best-time-to-visit/portugal/',
      '/en/best-time-to-visit/spain/', '/en/best-time-to-visit/switzerland/', '/en/best-time-to-visit/thailand/',
      '/en/best-time-to-visit/tuerkiye/', '/en/best-time-to-visit/vietnam/',
      '/en/rankings/cheapest-countries-in-europe/', '/en/rankings/cheapest-countries-to-live-in/',
      '/en/rankings/most-expensive-countries-to-live-in/', '/en/tools/cost-of-moving-abroad/',
      '/en/tools/where-should-i-live/', '/en/tools/which-country-should-i-move-to/',
      '/es/clasificaciones/paises-mas-baratos-de-europa/', '/es/clasificaciones/paises-mas-baratos-para-vivir/',
      '/es/clasificaciones/paises-mas-caros-del-mundo/', '/es/coste-de-vida/alemania/',
      '/es/coste-de-vida/australia/', '/es/coste-de-vida/bulgaria/', '/es/coste-de-vida/chipre/',
      '/es/coste-de-vida/croacia/', '/es/coste-de-vida/dinamarca/', '/es/coste-de-vida/espana/',
      '/es/coste-de-vida/estados-unidos/', '/es/coste-de-vida/francia/', '/es/coste-de-vida/grecia/',
      '/es/coste-de-vida/irlanda/', '/es/coste-de-vida/islandia/', '/es/coste-de-vida/italia/',
      '/es/coste-de-vida/japon/', '/es/coste-de-vida/malta/', '/es/coste-de-vida/noruega/',
      '/es/coste-de-vida/paises-bajos/', '/es/coste-de-vida/polonia/', '/es/coste-de-vida/portugal/',
      '/es/coste-de-vida/rumania/', '/es/coste-de-vida/suecia/', '/es/coste-de-vida/suiza/',
      '/es/herramientas/comparar-ciudades/', '/es/herramientas/donde-alojarse/', '/es/herramientas/donde-emigrar/',
      '/es/herramientas/donde-vivir/', '/fr/classements/pays-les-moins-chers-deurope/',
      '/fr/classements/pays-les-moins-chers-pour-vivre/', '/fr/classements/pays-les-plus-chers-du-monde/',
      '/fr/cout-de-la-vie/albanie/', '/fr/cout-de-la-vie/allemagne/', '/fr/cout-de-la-vie/australie/',
      '/fr/cout-de-la-vie/autriche/', '/fr/cout-de-la-vie/bulgarie/', '/fr/cout-de-la-vie/croatie/',
      '/fr/cout-de-la-vie/danemark/', '/fr/cout-de-la-vie/espagne/', '/fr/cout-de-la-vie/france/',
      '/fr/cout-de-la-vie/grece/', '/fr/cout-de-la-vie/hongrie/', '/fr/cout-de-la-vie/irlande/',
      '/fr/cout-de-la-vie/islande/', '/fr/cout-de-la-vie/italie/', '/fr/cout-de-la-vie/japon/',
      '/fr/cout-de-la-vie/malte/', '/fr/cout-de-la-vie/maurice/', '/fr/cout-de-la-vie/norvege/',
      '/fr/cout-de-la-vie/pologne/', '/fr/cout-de-la-vie/portugal/', '/fr/cout-de-la-vie/roumanie/',
      '/fr/cout-de-la-vie/suisse/', '/fr/cout-de-la-vie/turquie/', '/fr/outils/comparateur-cout-de-la-vie/',
      '/fr/outils/cout-demenagement/', '/fr/outils/ou-dormir/', '/fr/outils/ou-sexpatrier/', '/fr/outils/ou-vivre/',
      '/fr/quand-partir/costa-rica/', '/fr/quand-partir/japon/', '/fr/quand-partir/mexique/',
      '/fr/quand-partir/thailande/', '/fr/quand-partir/viet-nam/', '/it/classifiche/paesi-dove-si-vive-con-poco/',
      '/it/costo-della-vita/albania/', '/it/costo-della-vita/australia/', '/it/costo-della-vita/bulgaria/',
      '/it/costo-della-vita/cina/', '/it/costo-della-vita/cipro/', '/it/costo-della-vita/croazia/',
      '/it/costo-della-vita/danimarca/', '/it/costo-della-vita/germania/', '/it/costo-della-vita/giappone/',
      '/it/costo-della-vita/grecia/', '/it/costo-della-vita/islanda/', '/it/costo-della-vita/italia/',
      '/it/costo-della-vita/malta/', '/it/costo-della-vita/norvegia/', '/it/costo-della-vita/polonia/',
      '/it/costo-della-vita/portogallo/', '/it/costo-della-vita/romania/', '/it/costo-della-vita/spagna/',
      '/it/costo-della-vita/svezia/', '/it/costo-della-vita/svizzera/', '/it/costo-della-vita/turchia/',
      '/it/costo-della-vita/ungheria/', '/it/quando-andare/vietnam/', '/it/strumenti/dove-trasferirsi-allestero/',
      '/it/strumenti/dove-vivere/', '/ja/ranking/cheapest-countries-europe/', '/ja/ranking/cheapest-countries/',
      '/ja/ranking/most-expensive-countries/', '/ja/seikatsuhi/australia/', '/ja/seikatsuhi/canada/',
      '/ja/seikatsuhi/czechia/', '/ja/seikatsuhi/denmark/', '/ja/seikatsuhi/france/', '/ja/seikatsuhi/germany/',
      '/ja/seikatsuhi/hungary/', '/ja/seikatsuhi/ireland/', '/ja/seikatsuhi/italy/', '/ja/seikatsuhi/malaysia/',
      '/ja/seikatsuhi/malta/', '/ja/seikatsuhi/netherlands/', '/ja/seikatsuhi/norway/', '/ja/seikatsuhi/philippines/',
      '/ja/seikatsuhi/poland/', '/ja/seikatsuhi/portugal/', '/ja/seikatsuhi/spain/', '/ja/seikatsuhi/sweden/',
      '/ja/seikatsuhi/switzerland/', '/ja/seikatsuhi/thailand/', '/ja/seikatsuhi/tuerkiye/',
      '/ja/seikatsuhi/united-kingdom/', '/ja/tool/cost-of-living-calculator/', '/ja/tool/destination-matcher/',
      '/ja/tool/moving-cost/', '/ja/tool/relocation-budget/', '/ja/tool/rent-affordability/',
      '/ja/tool/travel-budget/', '/ja/tool/where-should-i-live/', '/nl/kosten-van-levensonderhoud/curacao/',
      '/nl/kosten-van-levensonderhoud/denemarken/', '/nl/kosten-van-levensonderhoud/griekenland/',
      '/nl/kosten-van-levensonderhoud/malta/', '/nl/kosten-van-levensonderhoud/portugal/',
      '/nl/kosten-van-levensonderhoud/spanje/', '/nl/ranglijsten/duurste-landen-ter-wereld/',
      '/nl/ranglijsten/goedkoopste-landen-in-europa/', '/nl/ranglijsten/goedkoopste-landen-om-te-wonen/',
      '/nl/tools/naar-welk-land-emigreren/', '/nl/tools/salaris-calculator/', '/pl/kalkulatory/gdzie-mieszkac/',
      '/pl/kalkulatory/porownanie-miast/', '/pl/koszty-zycia/albania/', '/pl/koszty-zycia/australia/',
      '/pl/koszty-zycia/belgia/', '/pl/koszty-zycia/bulgaria/', '/pl/koszty-zycia/czechy/', '/pl/koszty-zycia/dania/',
      '/pl/koszty-zycia/francja/', '/pl/koszty-zycia/grecja/', '/pl/koszty-zycia/hiszpania/',
      '/pl/koszty-zycia/holandia/', '/pl/koszty-zycia/irlandia/', '/pl/koszty-zycia/japonia/',
      '/pl/koszty-zycia/malta/', '/pl/koszty-zycia/niemcy/', '/pl/koszty-zycia/norwegia/', '/pl/koszty-zycia/polska/',
      '/pl/koszty-zycia/portugalia/', '/pl/koszty-zycia/szwajcaria/', '/pl/koszty-zycia/szwecja/',
      '/pl/koszty-zycia/tajlandia/', '/pl/koszty-zycia/turcja/', '/pl/koszty-zycia/wlochy/',
      '/pl/rankingi/najdrozsze-kraje-swiata/', '/pl/rankingi/najtansze-kraje-do-zycia/',
      '/pl/rankingi/najtansze-kraje-w-europie/', '/pt/custo-de-vida/alemanha/', '/pt/custo-de-vida/argentina/',
      '/pt/custo-de-vida/brasil/', '/pt/custo-de-vida/bulgaria/', '/pt/custo-de-vida/canada/',
      '/pt/custo-de-vida/croacia/', '/pt/custo-de-vida/dinamarca/', '/pt/custo-de-vida/espanha/',
      '/pt/custo-de-vida/franca/', '/pt/custo-de-vida/grecia/', '/pt/custo-de-vida/irlanda/',
      '/pt/custo-de-vida/italia/', '/pt/custo-de-vida/japao/', '/pt/custo-de-vida/malta/',
      '/pt/custo-de-vida/noruega/', '/pt/custo-de-vida/paises-baixos/', '/pt/custo-de-vida/reino-unido/',
      '/pt/custo-de-vida/suecia/', '/pt/custo-de-vida/suica/', '/pt/custo-de-vida/turquia/',
      '/pt/custo-de-vida/uruguai/', '/pt/ferramentas/calculadora-de-salario/', '/pt/ferramentas/comparar-cidades/',
      '/pt/ferramentas/melhor-pais-para-morar/', '/pt/ferramentas/onde-morar/',
      '/pt/ferramentas/quanto-custa-morar-fora/', '/pt/rankings/paises-mais-baratos-da-europa/',
      '/pt/rankings/paises-mais-baratos-para-morar/', '/pt/rankings/paises-mais-caros-do-mundo/',
      '/pt/salarios/portugal/',
    ],
    reason:
      '31 December 2026: titles, descriptions and first sentences state the answer with its year and source; the best-time pages use every city of the country in the climate data instead of two to four; headings spelled as the language writes them. URLs unchanged.',
  },
  {
    fields: ['title', 'description'],
    paths: [
      '/de/wetter/acapulco/', '/de/wetter/alexandria/', '/de/wetter/bingoel/', '/de/wetter/bolu/',
      '/de/wetter/chihuahua/', '/de/wetter/denizli/', '/de/wetter/ecatepec-de-morelos/', '/de/wetter/genf/',
      '/de/wetter/iskenderun/', '/de/wetter/monterrey/', '/de/wetter/oujda/', '/de/wetter/samsun/',
      '/de/wetter/sanl-urfa/', '/de/wetter/siirt/', '/de/wetter/sivas/', '/de/wetter/soledad-de-graciano-sanchez/',
      '/de/wetter/tapachula/', '/de/wetter/tuxtla-gutierrez/', '/de/wetter/van/', '/de/wetter/victoria-de-durango/',
      '/de/wetter/zagreb/', '/en/weather/ajaccio/', '/en/weather/alexandria/', '/en/weather/almaty/',
      '/en/weather/anaheim/', '/en/weather/anchorage/', '/en/weather/antioch/', '/en/weather/asheville/',
      '/en/weather/ashgabat/', '/en/weather/astana/', '/en/weather/atlixco/', '/en/weather/bakersfield/',
      '/en/weather/baltimore/', '/en/weather/beaverton/', '/en/weather/beijing/', '/en/weather/beirut/',
      '/en/weather/bellingham/', '/en/weather/bend/', '/en/weather/bengaluru/', '/en/weather/berwyn/',
      '/en/weather/bhayandar/', '/en/weather/bingoel/', '/en/weather/bolu/', '/en/weather/brest/',
      '/en/weather/budapest/', '/en/weather/burnaby/', '/en/weather/camarillo/', '/en/weather/carlsbad/',
      '/en/weather/carson-city/', '/en/weather/castro-valley/', '/en/weather/cathedral-city/', '/en/weather/chico/',
      '/en/weather/chihuahua-city/', '/en/weather/chino-hills/', '/en/weather/ciudad-de-huajuapan-de-leon/',
      '/en/weather/clovis/', '/en/weather/coimbatore/', '/en/weather/colorado-springs/', '/en/weather/columbia/',
      '/en/weather/delano/', '/en/weather/duluth/', '/en/weather/durango/', '/en/weather/eugene/',
      '/en/weather/flagstaff/', '/en/weather/frontera/', '/en/weather/ganzhou/', '/en/weather/geneva/',
      '/en/weather/gilroy/', '/en/weather/grosseto/', '/en/weather/guaymas/', '/en/weather/guilin/',
      '/en/weather/higashihiroshima/', '/en/weather/hohhot/', '/en/weather/idaho-falls/', '/en/weather/iwata/',
      '/en/weather/jinan/', '/en/weather/kamagaya/', '/en/weather/kazan/', '/en/weather/kharkiv/',
      '/en/weather/krasnoyarsk/', '/en/weather/kyiv/', '/en/weather/lahore/', '/en/weather/lanzhou/',
      '/en/weather/lazaro-cardenas/', '/en/weather/ljubljana/', '/en/weather/lowestoft/', '/en/weather/matehuala/',
      '/en/weather/matsusaka/', '/en/weather/menifee/', '/en/weather/midland/', '/en/weather/minsk/',
      '/en/weather/mississauga/', '/en/weather/missoula/', '/en/weather/montemorelos/', '/en/weather/moscow/',
      '/en/weather/multan/', '/en/weather/nassau/', '/en/weather/nizhny-novgorod/', '/en/weather/novosibirsk/',
      '/en/weather/nuevo-casas-grandes/', '/en/weather/oslo/', '/en/weather/oujda/', '/en/weather/ourense/',
      '/en/weather/oxnard/', '/en/weather/patna/', '/en/weather/ponferrada/', '/en/weather/port-elizabeth/',
      '/en/weather/porterville/', '/en/weather/portland/', '/en/weather/pune/', '/en/weather/quetta/',
      '/en/weather/racine/', '/en/weather/ratnagiri/', '/en/weather/redlands/', '/en/weather/rioverde/',
      '/en/weather/saint-petersburg/', '/en/weather/samara/', '/en/weather/samsun/', '/en/weather/sanliurfa/',
      '/en/weather/santa-catarina/', '/en/weather/sarajevo/', '/en/weather/shaoguan/', '/en/weather/siirt/',
      '/en/weather/sivas/', '/en/weather/soacha/', '/en/weather/soledad-de-graciano-sanchez/', '/en/weather/tabriz/',
      '/en/weather/tahara/', '/en/weather/taiyuan/', '/en/weather/takasaki/', '/en/weather/takayama/',
      '/en/weather/tapachula/', '/en/weather/tarbes/', '/en/weather/tashkent/', '/en/weather/tatebayashi/',
      '/en/weather/tecoman/', '/en/weather/thane/', '/en/weather/toyama/', '/en/weather/trondheim/',
      '/en/weather/tsuruga/', '/en/weather/tucson/', '/en/weather/tuxtla-gutierrez/', '/en/weather/ueruemqi/',
      '/en/weather/van/', '/en/weather/voronezh/', '/en/weather/wenzhou/', '/en/weather/winnipeg/',
      '/en/weather/xico/', '/en/weather/yaizu/', '/en/weather/yautepec/', '/en/weather/yekaterinburg/',
      '/en/weather/zacatecas-city/', '/en/weather/zagreb/', '/en/weather/zonguldak/', '/es/clima/ajaccio/',
      '/es/clima/alejandreta/', '/es/clima/alejandria/', '/es/clima/anaheim/', '/es/clima/anchorage/',
      '/es/clima/antioch/', '/es/clima/asahikawa/', '/es/clima/baden-baden/', '/es/clima/baltimore/',
      '/es/clima/beaverton/', '/es/clima/bend/', '/es/clima/bengaluru/', '/es/clima/bergen/', '/es/clima/berwyn/',
      '/es/clima/bingoel/', '/es/clima/bolu/', '/es/clima/brest/', '/es/clima/burnaby/', '/es/clima/cali/',
      '/es/clima/carson-city/', '/es/clima/cartagena-de-indias/', '/es/clima/catalina-foothills/', '/es/clima/chico/',
      '/es/clima/christchurch/', '/es/clima/clovis/', '/es/clima/coblenza/', '/es/clima/coimbatore/',
      '/es/clima/colorado-springs/', '/es/clima/columbia/', '/es/clima/delano/', '/es/clima/denver/',
      '/es/clima/duluth/', '/es/clima/elyria/', '/es/clima/eugene/', '/es/clima/fergana/', '/es/clima/flagstaff/',
      '/es/clima/friburgo-de-brisgovia/', '/es/clima/ginebra/', '/es/clima/gomel/', '/es/clima/higashihiroshima/',
      '/es/clima/iida/', '/es/clima/jarkov/', '/es/clima/joetsu/', '/es/clima/kamagaya/', '/es/clima/kanazawa/',
      '/es/clima/kaunas/', '/es/clima/konan/', '/es/clima/kota-kinabalu/', '/es/clima/kusatsu/', '/es/clima/kyiv/',
      '/es/clima/london/', '/es/clima/maguilov/', '/es/clima/marsella/', '/es/clima/matsumoto/',
      '/es/clima/matsusaka/', '/es/clima/minsk/', '/es/clima/miura/', '/es/clima/miyazaki/',
      '/es/clima/newcastle-upon-tyne/', '/es/clima/nis/', '/es/clima/nobeoka/', '/es/clima/obihiro/',
      '/es/clima/olympia/', '/es/clima/oslo/', '/es/clima/oujda/', '/es/clima/oxnard/', '/es/clima/patna/',
      '/es/clima/pune/', '/es/clima/quebec/', '/es/clima/racine/', '/es/clima/redlands/', '/es/clima/reutlingen/',
      '/es/clima/samsun/', '/es/clima/samut-prakan/', '/es/clima/san-pedro-sula/', '/es/clima/sanl-urfa/',
      '/es/clima/santa-cruz/', '/es/clima/sapporo/', '/es/clima/sendai/', '/es/clima/shibukawa/', '/es/clima/sivas/',
      '/es/clima/soacha/', '/es/clima/suzaka/', '/es/clima/tahara/', '/es/clima/takaishi/', '/es/clima/tampere/',
      '/es/clima/tarbes/', '/es/clima/taskent/', '/es/clima/tatebayashi/', '/es/clima/tegucigalpa/',
      '/es/clima/thane/', '/es/clima/tokushima/', '/es/clima/toyama/', '/es/clima/trondheim/', '/es/clima/tucson/',
      '/es/clima/van/', '/es/clima/vitebsk/', '/es/clima/winnipeg/', '/es/clima/wollongong/', '/es/clima/yaizu/',
      '/es/clima/zagreb/', '/fr/meteo/acapulco/', '/fr/meteo/ajaccio/', '/fr/meteo/aktioube/',
      '/fr/meteo/alexandrie/', '/fr/meteo/almaty/', '/fr/meteo/anaheim/', '/fr/meteo/anchorage/',
      '/fr/meteo/antioch/', '/fr/meteo/asahikawa/', '/fr/meteo/asheville/', '/fr/meteo/astana/',
      '/fr/meteo/bakersfield/', '/fr/meteo/baltimore/', '/fr/meteo/bangalore/', '/fr/meteo/beaverton/',
      '/fr/meteo/bend/', '/fr/meteo/bergen/', '/fr/meteo/berwyn/', '/fr/meteo/bingoel/', '/fr/meteo/bogota/',
      '/fr/meteo/bolu/', '/fr/meteo/budapest/', '/fr/meteo/burnaby/', '/fr/meteo/cali/', '/fr/meteo/carson-city/',
      '/fr/meteo/cartagena/', '/fr/meteo/catalina-foothills/', '/fr/meteo/chico/', '/fr/meteo/chihuahua/',
      '/fr/meteo/ciudad-victoria/', '/fr/meteo/clovis/', '/fr/meteo/coimbatore/', '/fr/meteo/colorado-springs/',
      '/fr/meteo/cordoba/', '/fr/meteo/delano/', '/fr/meteo/denizli/', '/fr/meteo/denver/', '/fr/meteo/duluth/',
      '/fr/meteo/durango/', '/fr/meteo/ecatepec-de-morelos/', '/fr/meteo/edesse/', '/fr/meteo/edmonton/',
      '/fr/meteo/eugene/', '/fr/meteo/ferghana/', '/fr/meteo/flagstaff/', '/fr/meteo/fremont/',
      '/fr/meteo/fribourg-en-brisgau/', '/fr/meteo/galveston/', '/fr/meteo/geneve/', '/fr/meteo/hanford/',
      '/fr/meteo/higashihiroshima/', '/fr/meteo/hillsboro/', '/fr/meteo/honolulu/', '/fr/meteo/iida/',
      '/fr/meteo/indio/', '/fr/meteo/iskenderun/', '/fr/meteo/joetsu/', '/fr/meteo/kamagaya/', '/fr/meteo/kaunas/',
      '/fr/meteo/kharkiv/', '/fr/meteo/kiev/', '/fr/meteo/kofu/', '/fr/meteo/konan/', '/fr/meteo/kota-kinabalu/',
      '/fr/meteo/kusatsu/', '/fr/meteo/lakewood/', '/fr/meteo/lancaster/', '/fr/meteo/lisbonne/', '/fr/meteo/london/',
      '/fr/meteo/los-mochis/', '/fr/meteo/louisville/', '/fr/meteo/matsumoto/', '/fr/meteo/matsusaka/',
      '/fr/meteo/matsuto/', '/fr/meteo/merced/', '/fr/meteo/millcreek/', '/fr/meteo/miyazaki/', '/fr/meteo/modesto/',
      '/fr/meteo/monterrey/', '/fr/meteo/morioka/', '/fr/meteo/mount-vernon/', '/fr/meteo/natori-shi/',
      '/fr/meteo/neuwied/', '/fr/meteo/new-bedford/', '/fr/meteo/newcastle-upon-tyne/', '/fr/meteo/nis/',
      '/fr/meteo/nobeoka/', '/fr/meteo/oaxaca/', '/fr/meteo/obihiro/', '/fr/meteo/offenbourg/', '/fr/meteo/olympia/',
      '/fr/meteo/oslo/', '/fr/meteo/oujda/', '/fr/meteo/oxnard/', '/fr/meteo/patna/', '/fr/meteo/petropavl/',
      '/fr/meteo/pocatello/', '/fr/meteo/portland/', '/fr/meteo/pune/', '/fr/meteo/quebec/', '/fr/meteo/racine/',
      '/fr/meteo/redding/', '/fr/meteo/redlands/', '/fr/meteo/redmond/', '/fr/meteo/reno/', '/fr/meteo/reutlingen/',
      '/fr/meteo/roanoke/', '/fr/meteo/roseville/', '/fr/meteo/salt-lake-city/', '/fr/meteo/samsun/',
      '/fr/meteo/samut-prakan/', '/fr/meteo/san-cristobal-de-las-casas/', '/fr/meteo/san-pedro-sula/',
      '/fr/meteo/santa-clarita/', '/fr/meteo/santa-cruz-de-tenerife/', '/fr/meteo/santa-cruz/', '/fr/meteo/sapporo/',
      '/fr/meteo/sendai/', '/fr/meteo/sivas/', '/fr/meteo/soledad-de-graciano-sanchez/', '/fr/meteo/spokane/',
      '/fr/meteo/suzaka/', '/fr/meteo/tachkent/', '/fr/meteo/tahara/', '/fr/meteo/takaishi/', '/fr/meteo/takasaki/',
      '/fr/meteo/tampere/', '/fr/meteo/tapachula/', '/fr/meteo/tarbes/', '/fr/meteo/tatebayashi/',
      '/fr/meteo/tegucigalpa/', '/fr/meteo/tehuacan/', '/fr/meteo/thane/', '/fr/meteo/tokushima/',
      '/fr/meteo/toyama/', '/fr/meteo/trondheim/', '/fr/meteo/tucson/', '/fr/meteo/turkestan/',
      '/fr/meteo/tuxtla-gutierrez/', '/fr/meteo/van/', '/fr/meteo/victoria/', '/fr/meteo/vigo/',
      '/fr/meteo/winnipeg/', '/fr/meteo/wollongong/', '/fr/meteo/yaizu/', '/fr/meteo/yakima/', '/fr/meteo/zagreb/',
      '/it/clima/alessandria-degitto/', '/it/clima/bangkok/', '/it/clima/delegazione-iztapalapa/', '/it/clima/oslo/',
      '/it/clima/sapporo/', '/it/clima/sendai/', '/ja/tenki/ajaccio/', '/ja/tenki/anaheim/', '/ja/tenki/anchorage/',
      '/ja/tenki/antioch/', '/ja/tenki/asahikawa/', '/ja/tenki/asheville/', '/ja/tenki/bakersfield/',
      '/ja/tenki/baltimore/', '/ja/tenki/beaverton/', '/ja/tenki/bellingham/', '/ja/tenki/bend/',
      '/ja/tenki/bengaluru/', '/ja/tenki/berwyn/', '/ja/tenki/bingoel/', '/ja/tenki/bolu/', '/ja/tenki/brentwood/',
      '/ja/tenki/camarillo/', '/ja/tenki/carlsbad/', '/ja/tenki/carson-city/', '/ja/tenki/chico/',
      '/ja/tenki/clovis/', '/ja/tenki/coimbatore/', '/ja/tenki/colorado-springs/', '/ja/tenki/cupertino/',
      '/ja/tenki/delano/', '/ja/tenki/denizli/', '/ja/tenki/duluth/', '/ja/tenki/elyria/', '/ja/tenki/eugene/',
      '/ja/tenki/flagstaff/', '/ja/tenki/frederick/', '/ja/tenki/freiburg/', '/ja/tenki/fremont/',
      '/ja/tenki/geneva/', '/ja/tenki/gilroy/', '/ja/tenki/grand-junction/', '/ja/tenki/hachinohe/',
      '/ja/tenki/hanford/', '/ja/tenki/higashihiroshima/', '/ja/tenki/hillsboro/', '/ja/tenki/hoboken/',
      '/ja/tenki/idaho-falls/', '/ja/tenki/indio/', '/ja/tenki/iwaki/', '/ja/tenki/iwata/', '/ja/tenki/kamagaya/',
      '/ja/tenki/kota-kinabalu/', '/ja/tenki/lancaster/', '/ja/tenki/louisville/', '/ja/tenki/madera/',
      '/ja/tenki/marseille/', '/ja/tenki/matsusaka/', '/ja/tenki/midland/', '/ja/tenki/missoula/',
      '/ja/tenki/miyazaki/', '/ja/tenki/modesto/', '/ja/tenki/newcastle-upon-tyne/', '/ja/tenki/oxnard/',
      '/ja/tenki/patna/', '/ja/tenki/porterville/', '/ja/tenki/portland/', '/ja/tenki/pune/', '/ja/tenki/racine/',
      '/ja/tenki/redlands/', '/ja/tenki/reno/', '/ja/tenki/salt-lake-city/', '/ja/tenki/samsun/',
      '/ja/tenki/samut-prakan/', '/ja/tenki/sanl-urfa/', '/ja/tenki/santa-cruz-de-tenerife/', '/ja/tenki/sapporo/',
      '/ja/tenki/siirt/', '/ja/tenki/sivas/', '/ja/tenki/spokane/', '/ja/tenki/tahara/', '/ja/tenki/takasaki/',
      '/ja/tenki/takayama/', '/ja/tenki/tarbes/', '/ja/tenki/tatebayashi/', '/ja/tenki/tokushima/',
      '/ja/tenki/tsuruga/', '/ja/tenki/tucson/', '/ja/tenki/van/', '/ja/tenki/vigo/', '/ja/tenki/wollongong/',
      '/ja/tenki/yaizu/', '/ja/tenki/yamato/', '/ja/tenki/yoshikawa/', '/nl/weer/alexandrie/', '/nl/weer/almaty/',
      '/nl/weer/anaheim/', '/nl/weer/anchorage/', '/nl/weer/antioch/', '/nl/weer/astana/', '/nl/weer/bakersfield/',
      '/nl/weer/baltimore/', '/nl/weer/bangkok/', '/nl/weer/beaverton/', '/nl/weer/bend/', '/nl/weer/bengaluru/',
      '/nl/weer/berwyn/', '/nl/weer/bogota/', '/nl/weer/burnaby/', '/nl/weer/cali/', '/nl/weer/carson-city/',
      '/nl/weer/castro-valley/', '/nl/weer/chihuahua/', '/nl/weer/clovis/', '/nl/weer/coimbatore/',
      '/nl/weer/colorado-springs/', '/nl/weer/delano/', '/nl/weer/duluth/', '/nl/weer/durango/',
      '/nl/weer/ecatepec-de-morelos/', '/nl/weer/edmonton/', '/nl/weer/eugene/', '/nl/weer/flagstaff/',
      '/nl/weer/geneve/', '/nl/weer/monterrey/', '/nl/weer/oslo/', '/nl/weer/oujda/', '/nl/weer/oxnard/',
      '/nl/weer/patna/', '/nl/weer/portland/', '/nl/weer/pune/', '/nl/weer/redlands/', '/nl/weer/samsun/',
      '/nl/weer/sanl-urfa/', '/nl/weer/sapporo/', '/nl/weer/sendai/', '/nl/weer/sivas/',
      '/nl/weer/soledad-de-graciano-sanchez/', '/nl/weer/tapachula/', '/nl/weer/tasjkent/', '/nl/weer/thane/',
      '/nl/weer/toyama/', '/nl/weer/trondheim/', '/nl/weer/tucson/', '/nl/weer/tuxtla-gutierrez/',
      '/nl/weer/winnipeg/', '/nl/weer/zagreb/', '/pl/klimat/ajaccio/', '/pl/klimat/aleksandria/',
      '/pl/klimat/anchorage/', '/pl/klimat/antioch/', '/pl/klimat/asheville/', '/pl/klimat/bakersfield/',
      '/pl/klimat/baltimore/', '/pl/klimat/bangkok/', '/pl/klimat/beaverton/', '/pl/klimat/bellingham/',
      '/pl/klimat/bend/', '/pl/klimat/bengaluru/', '/pl/klimat/berwyn/', '/pl/klimat/bingoel/', '/pl/klimat/brzesc/',
      '/pl/klimat/burnaby/', '/pl/klimat/cali/', '/pl/klimat/carson-city/', '/pl/klimat/chihuahua/',
      '/pl/klimat/clovis/', '/pl/klimat/coimbatore/', '/pl/klimat/colorado-springs/', '/pl/klimat/delano/',
      '/pl/klimat/duluth/', '/pl/klimat/durango/', '/pl/klimat/ecatepec-de-morelos/', '/pl/klimat/edmonton/',
      '/pl/klimat/eugene/', '/pl/klimat/flagstaff/', '/pl/klimat/genewa/', '/pl/klimat/higashihiroshima/',
      '/pl/klimat/kamagaya/', '/pl/klimat/madryt/', '/pl/klimat/matsusaka/', '/pl/klimat/midland/',
      '/pl/klimat/minsk/', '/pl/klimat/monterrey/', '/pl/klimat/oslo/', '/pl/klimat/oxnard/', '/pl/klimat/patna/',
      '/pl/klimat/portland/', '/pl/klimat/pune/', '/pl/klimat/racine/', '/pl/klimat/redlands/', '/pl/klimat/samsun/',
      '/pl/klimat/sanl-urfa/', '/pl/klimat/sapporo/', '/pl/klimat/sendai/', '/pl/klimat/sivas/', '/pl/klimat/soacha/',
      '/pl/klimat/soledad-de-graciano-sanchez/', '/pl/klimat/tahara/', '/pl/klimat/takasaki/', '/pl/klimat/tarbes/',
      '/pl/klimat/taszkent/', '/pl/klimat/tatebayashi/', '/pl/klimat/thane/', '/pl/klimat/toyama/',
      '/pl/klimat/trondheim/', '/pl/klimat/tucson/', '/pl/klimat/tuxtla-gutierrez/', '/pl/klimat/wadzda/',
      '/pl/klimat/winnipeg/', '/pl/klimat/yaizu/', '/pl/klimat/zagrzeb/', '/pt/clima/ajaccio/',
      '/pt/clima/alexandria/', '/pt/clima/anaheim/', '/pt/clima/anchorage/', '/pt/clima/antioch/',
      '/pt/clima/asheville/', '/pt/clima/bakersfield/', '/pt/clima/baltimore/', '/pt/clima/beaverton/',
      '/pt/clima/bellingham/', '/pt/clima/bend/', '/pt/clima/bengaluru/', '/pt/clima/berwyn/', '/pt/clima/bingoel/',
      '/pt/clima/bogota/', '/pt/clima/bolu/', '/pt/clima/burnaby/', '/pt/clima/carson-city/', '/pt/clima/chico/',
      '/pt/clima/chihuahua/', '/pt/clima/clovis/', '/pt/clima/coimbatore/', '/pt/clima/colorado-springs/',
      '/pt/clima/columbia/', '/pt/clima/delano/', '/pt/clima/duluth/', '/pt/clima/durango/', '/pt/clima/edmonton/',
      '/pt/clima/eugene/', '/pt/clima/flagstaff/', '/pt/clima/genebra/', '/pt/clima/higashihiroshima/',
      '/pt/clima/kamagaya/', '/pt/clima/matsusaka/', '/pt/clima/midland/', '/pt/clima/monterrei/', '/pt/clima/oslo/',
      '/pt/clima/oxnard/', '/pt/clima/patna/', '/pt/clima/portland/', '/pt/clima/pune/', '/pt/clima/racine/',
      '/pt/clima/redlands/', '/pt/clima/samsun/', '/pt/clima/sanl-urfa/', '/pt/clima/sapporo/', '/pt/clima/sendai/',
      '/pt/clima/sivas/', '/pt/clima/soledad-de-graciano-sanchez/', '/pt/clima/tahara/', '/pt/clima/takasaki/',
      '/pt/clima/tapachula/', '/pt/clima/tarbes/', '/pt/clima/tatebayashi/', '/pt/clima/thane/', '/pt/clima/toyama/',
      '/pt/clima/trondheim/', '/pt/clima/tsuruga/', '/pt/clima/tucson/', '/pt/clima/tuxtla-gutierrez/',
      '/pt/clima/ujda/', '/pt/clima/van/', '/pt/clima/winnipeg/', '/pt/clima/yaizu/',
    ],
    reason:
      'City weather: the figures come from the nearest weather station, because the model cell was far from it (Cali 7 degrees too cold). The snippet quotes the warmest and coldest month.',
  },
  {
    fields: ['title', 'description'],
    paths: [
      '/de/lebenshaltungskosten/bulgarien/', '/de/lebenshaltungskosten/daenemark/',
      '/de/lebenshaltungskosten/deutschland/', '/de/lebenshaltungskosten/griechenland/',
      '/de/lebenshaltungskosten/irland/', '/de/lebenshaltungskosten/italien/', '/de/lebenshaltungskosten/kroatien/',
      '/de/lebenshaltungskosten/malta/', '/de/lebenshaltungskosten/niederlande/',
      '/de/lebenshaltungskosten/norwegen/', '/de/lebenshaltungskosten/oesterreich/',
      '/de/lebenshaltungskosten/polen/', '/de/lebenshaltungskosten/portugal/', '/de/lebenshaltungskosten/schweden/',
      '/de/lebenshaltungskosten/schweiz/', '/de/lebenshaltungskosten/spanien/',
      '/de/lebenshaltungskosten/tschechien/', '/de/lebenshaltungskosten/tuerkei/', '/de/lebenshaltungskosten/ungarn/',
      '/de/lebenshaltungskosten/zypern/', '/de/rangliste/guenstigste-laender-in-europa/',
      '/en/cost-of-living/albania/', '/en/cost-of-living/croatia/', '/en/cost-of-living/cyprus/',
      '/en/cost-of-living/denmark/', '/en/cost-of-living/france/', '/en/cost-of-living/germany/',
      '/en/cost-of-living/greece/', '/en/cost-of-living/iceland/', '/en/cost-of-living/ireland/',
      '/en/cost-of-living/italy/', '/en/cost-of-living/malta/', '/en/cost-of-living/netherlands/',
      '/en/cost-of-living/norway/', '/en/cost-of-living/poland/', '/en/cost-of-living/portugal/',
      '/en/cost-of-living/spain/', '/en/cost-of-living/sweden/', '/en/cost-of-living/switzerland/',
      '/en/cost-of-living/tuerkiye/', '/en/rankings/cheapest-countries-in-europe/',
      '/es/clasificaciones/paises-mas-baratos-de-europa/', '/es/coste-de-vida/alemania/',
      '/es/coste-de-vida/bulgaria/', '/es/coste-de-vida/chipre/', '/es/coste-de-vida/croacia/',
      '/es/coste-de-vida/dinamarca/', '/es/coste-de-vida/espana/', '/es/coste-de-vida/francia/',
      '/es/coste-de-vida/grecia/', '/es/coste-de-vida/irlanda/', '/es/coste-de-vida/islandia/',
      '/es/coste-de-vida/italia/', '/es/coste-de-vida/malta/', '/es/coste-de-vida/noruega/',
      '/es/coste-de-vida/paises-bajos/', '/es/coste-de-vida/polonia/', '/es/coste-de-vida/portugal/',
      '/es/coste-de-vida/rumania/', '/es/coste-de-vida/suecia/', '/es/coste-de-vida/suiza/',
      '/fr/classements/pays-les-moins-chers-deurope/', '/fr/cout-de-la-vie/albanie/', '/fr/cout-de-la-vie/allemagne/',
      '/fr/cout-de-la-vie/autriche/', '/fr/cout-de-la-vie/bulgarie/', '/fr/cout-de-la-vie/croatie/',
      '/fr/cout-de-la-vie/danemark/', '/fr/cout-de-la-vie/espagne/', '/fr/cout-de-la-vie/france/',
      '/fr/cout-de-la-vie/grece/', '/fr/cout-de-la-vie/hongrie/', '/fr/cout-de-la-vie/irlande/',
      '/fr/cout-de-la-vie/islande/', '/fr/cout-de-la-vie/italie/', '/fr/cout-de-la-vie/malte/',
      '/fr/cout-de-la-vie/norvege/', '/fr/cout-de-la-vie/pologne/', '/fr/cout-de-la-vie/portugal/',
      '/fr/cout-de-la-vie/roumanie/', '/fr/cout-de-la-vie/suisse/', '/fr/cout-de-la-vie/turquie/',
      '/it/costo-della-vita/albania/', '/it/costo-della-vita/bulgaria/', '/it/costo-della-vita/cipro/',
      '/it/costo-della-vita/croazia/', '/it/costo-della-vita/danimarca/', '/it/costo-della-vita/germania/',
      '/it/costo-della-vita/grecia/', '/it/costo-della-vita/islanda/', '/it/costo-della-vita/italia/',
      '/it/costo-della-vita/malta/', '/it/costo-della-vita/norvegia/', '/it/costo-della-vita/polonia/',
      '/it/costo-della-vita/portogallo/', '/it/costo-della-vita/romania/', '/it/costo-della-vita/spagna/',
      '/it/costo-della-vita/svezia/', '/it/costo-della-vita/svizzera/', '/it/costo-della-vita/turchia/',
      '/it/costo-della-vita/ungheria/', '/ja/ranking/cheapest-countries-europe/', '/ja/seikatsuhi/czechia/',
      '/ja/seikatsuhi/denmark/', '/ja/seikatsuhi/france/', '/ja/seikatsuhi/germany/', '/ja/seikatsuhi/hungary/',
      '/ja/seikatsuhi/ireland/', '/ja/seikatsuhi/italy/', '/ja/seikatsuhi/malta/', '/ja/seikatsuhi/netherlands/',
      '/ja/seikatsuhi/norway/', '/ja/seikatsuhi/poland/', '/ja/seikatsuhi/portugal/', '/ja/seikatsuhi/spain/',
      '/ja/seikatsuhi/sweden/', '/ja/seikatsuhi/switzerland/', '/ja/seikatsuhi/tuerkiye/',
      '/nl/kosten-van-levensonderhoud/denemarken/', '/nl/kosten-van-levensonderhoud/griekenland/',
      '/nl/kosten-van-levensonderhoud/malta/', '/nl/kosten-van-levensonderhoud/portugal/',
      '/nl/kosten-van-levensonderhoud/spanje/', '/nl/ranglijsten/goedkoopste-landen-in-europa/',
      '/pl/koszty-zycia/albania/', '/pl/koszty-zycia/belgia/', '/pl/koszty-zycia/bulgaria/',
      '/pl/koszty-zycia/czechy/', '/pl/koszty-zycia/dania/', '/pl/koszty-zycia/francja/', '/pl/koszty-zycia/grecja/',
      '/pl/koszty-zycia/hiszpania/', '/pl/koszty-zycia/holandia/', '/pl/koszty-zycia/irlandia/',
      '/pl/koszty-zycia/malta/', '/pl/koszty-zycia/niemcy/', '/pl/koszty-zycia/norwegia/', '/pl/koszty-zycia/polska/',
      '/pl/koszty-zycia/portugalia/', '/pl/koszty-zycia/szwajcaria/', '/pl/koszty-zycia/szwecja/',
      '/pl/koszty-zycia/turcja/', '/pl/koszty-zycia/wlochy/', '/pl/rankingi/najtansze-kraje-w-europie/',
      '/pt/custo-de-vida/alemanha/', '/pt/custo-de-vida/bulgaria/', '/pt/custo-de-vida/croacia/',
      '/pt/custo-de-vida/dinamarca/', '/pt/custo-de-vida/espanha/', '/pt/custo-de-vida/franca/',
      '/pt/custo-de-vida/grecia/', '/pt/custo-de-vida/irlanda/', '/pt/custo-de-vida/italia/',
      '/pt/custo-de-vida/malta/', '/pt/custo-de-vida/noruega/', '/pt/custo-de-vida/paises-baixos/',
      '/pt/custo-de-vida/portugal/', '/pt/custo-de-vida/suecia/', '/pt/custo-de-vida/suica/',
      '/pt/custo-de-vida/turquia/', '/pt/rankings/paises-mais-baratos-da-europa/',
    ],
    reason:
      'Eurostat revised its 2025 price levels on 17 December 2026 (Greece 81.2, was 84; Norway 144.6, was 138.4) and now covers 39 countries. The title and description of these pages quote that figure.',
  },
  {
    fields: ['description'],
    paths: [
      '/de/stadtteile/berlin/', '/de/stadtteile/hamburg/', '/de/stadtteile/koeln/', '/de/stadtteile/london/',
      '/de/stadtteile/new-york/', '/en/where-to-stay/amsterdam/', '/en/where-to-stay/bangkok/',
      '/en/where-to-stay/barcelona/', '/en/where-to-stay/chicago/', '/en/where-to-stay/london/',
      '/en/where-to-stay/madrid/', '/en/where-to-stay/montreal/', '/en/where-to-stay/new-york/',
      '/en/where-to-stay/paris/', '/en/where-to-stay/tokyo/', '/es/zonas/barcelona/', '/es/zonas/londres/',
      '/es/zonas/madrid/', '/es/zonas/nueva-york/', '/es/zonas/paris/', '/fr/ou-loger/barcelone/',
      '/fr/ou-loger/londres/', '/fr/ou-loger/new-york/', '/fr/ou-loger/paris/', '/it/zone/londra/',
      '/it/zone/napoli/', '/it/zone/new-york/', '/it/zone/parigi/', '/nl/stadsdelen/amsterdam/',
      '/nl/stadsdelen/barcelona/', '/nl/stadsdelen/londen/', '/nl/stadsdelen/parijs/', '/pl/dzielnice-miasta/gdansk/',
      '/pl/dzielnice-miasta/nowy-jork/', '/pl/dzielnice-miasta/paryz/', '/pl/dzielnice-miasta/wroclaw/',
      '/pt/onde-ficar/londres/', '/pt/onde-ficar/nova-york/', '/pt/onde-ficar/paris/', '/pt/onde-ficar/sao-paulo/',
    ],
    reason:
      'Where to stay pages: the description named "neighbouring places" (Bonn on the Köln page). It now gives the nearest districts with their distance, and the count of districts that are in the city.',
  },
  {
    fields: ['title'],
    paths: [
      '/fr/ou-loger/barcelone/', '/fr/ou-loger/londres/', '/fr/ou-loger/new-york/', '/fr/ou-loger/paris/',
    ],
    reason:
      'French district pages: a spelling error in the title (quelle distance).',
  },
  {
    fields: ['title', 'description'],
    paths: [
      '/de/rangliste/guenstigste-laender-zum-leben/', '/de/rangliste/teuerste-laender-der-welt/',
      '/en/cost-of-living/vietnam/', '/en/rankings/cheapest-countries-to-live-in/',
      '/en/rankings/most-expensive-countries-to-live-in/', '/es/clasificaciones/paises-mas-baratos-para-vivir/',
      '/es/clasificaciones/paises-mas-caros-del-mundo/', '/fr/classements/pays-les-moins-chers-pour-vivre/',
      '/fr/classements/pays-les-plus-chers-du-monde/', '/it/classifiche/paesi-dove-si-vive-con-poco/',
      '/ja/ranking/cheapest-countries/', '/ja/ranking/most-expensive-countries/',
      '/nl/kosten-van-levensonderhoud/curacao/', '/nl/ranglijsten/duurste-landen-ter-wereld/',
      '/nl/ranglijsten/goedkoopste-landen-om-te-wonen/', '/pl/rankingi/najdrozsze-kraje-swiata/',
      '/pl/rankingi/najtansze-kraje-do-zycia/', '/pt/rankings/paises-mais-baratos-para-morar/',
      '/pt/rankings/paises-mais-caros-do-mundo/',
    ],
    reason:
      'The two world price lists: their descriptions now carry the top three figures and the real number of countries and territories (the old text said Sudan came first and 199 countries for 2025). Vietnam and Curacao: the year or value of their own figure changed with the new World Bank read.',
  },
  {
    fields: ['title', 'description', 'h1'],
    paths: [
      '/de/feiertage/baden-wuerttemberg/', '/de/feiertage/bayern/', '/de/feiertage/berlin/',
      '/de/feiertage/brandenburg/', '/de/feiertage/deutschland/', '/de/feiertage/frankreich/',
      '/de/feiertage/hessen/', '/de/feiertage/italien/', '/de/feiertage/niederlande/', '/de/feiertage/niedersachsen/',
      '/de/feiertage/nordrhein-westfalen/', '/de/feiertage/oesterreich/', '/de/feiertage/saarland/',
      '/de/feiertage/sachsen-anhalt/', '/de/feiertage/sachsen/', '/de/feiertage/schweiz/',
      '/de/feiertage/thueringen/', '/en/public-holidays/germany/', '/en/public-holidays/south-africa/',
      '/en/public-holidays/spain/', '/es/dias-festivos/andalucia/', '/es/dias-festivos/asturias/',
      '/es/dias-festivos/canarias/', '/es/dias-festivos/cantabria/', '/es/dias-festivos/castilla-la-mancha/',
      '/es/dias-festivos/castilla-y-leon/', '/es/dias-festivos/catalunya/', '/es/dias-festivos/comunidad-de-madrid/',
      '/es/dias-festivos/comunidad-foral-de-navarra/', '/es/dias-festivos/comunidad-valenciana/',
      '/es/dias-festivos/espana/', '/es/dias-festivos/extremadura/', '/es/dias-festivos/francia/',
      '/es/dias-festivos/galicia/', '/es/dias-festivos/illes-balears/', '/es/dias-festivos/mexico/',
      '/es/dias-festivos/region-de-murcia/', '/fr/jours-feries/belgique/', '/fr/jours-feries/france/',
      '/fr/jours-feries/geneve/', '/fr/jours-feries/guadeloupe/', '/fr/jours-feries/luxembourg/',
      '/it/giorni-festivi/francia/', '/it/giorni-festivi/italia/', '/it/giorni-festivi/lombardia/',
      '/it/giorni-festivi/svizzera/', '/ja/holidays/france/', '/ja/holidays/germany/', '/nl/feestdagen/belgie/',
      '/nl/feestdagen/duitsland/', '/nl/feestdagen/nederland/', '/pl/dni-wolne-od-pracy/niemcy/',
      '/pl/dni-wolne-od-pracy/polska/', '/pt/feriados/mexico/', '/pt/feriados/portugal/',
    ],
    reason:
      'The public holiday pages turn from 2026 to 2027: the year in the title, description, H1, table, breadcrumb, FAQ and structured data, with the dates of 2027 (OpenHolidays; Spain from BOE-A-2026-21254; one day each for Italy and South Africa from the official text). The region titles and descriptions compare with the days kept nationwide, not with "the rest of the country", which was wrong wherever other regions have days of their own. URL, canonical, robots, hreflang and sitemap membership are unchanged; lastmod is the day of the edit (lib/atlas/page-updates.js). Atlas pages are served from R2 models, so this reaches production only through the regular R2 export and sitemap release.',
  },
  {
    fields: ['editorialWords'],
    paths: ['/en/privacy/', '/en/cookies/', '/de/datenschutz/', '/de/cookies/', '/ro/confidentialitate/', '/ro/cookie-uri/'],
    reason:
      'Google Tag Manager now loads only after statistics consent on every page. The privacy policies in en, de and ro describe exactly that instead of the cookieless pings of the advanced Consent Mode setup and name the providers that deliver fonts, photos and a script; the cookie policies say when a withdrawal takes effect. Only their body word counts change. Title, description, H1, canonical, hreflang, robots, structured data shape and sitemap membership are unchanged; lastmod moves to the release day.',
  },
  {
    fields: ['description'],
    paths: ['/en/cookies/', '/de/cookies/', '/ro/cookie-uri/'],
    reason:
      'Correction of 28 December 2026: the Livdar app on the same host sets two more necessary cookies of its own (livdar_session for optional accounts, livdar_media for the answer about outside videos), so the cookie policy descriptions no longer say that one cookie is necessary: "Three are necessary, the rest exist only if you allow them." (de "Drei sind notwendig, der Rest nur mit Ihrer Zustimmung.", ro "Trei sunt necesare, restul există doar dacă le permiți."). The Open Graph, Twitter and WebPage JSON-LD descriptions derive from the same field. Body word counts of the six policy pages change under the entry above. Title, H1, canonical, hreflang, robots, structured data shape and sitemap membership are unchanged; lastmod moves to the release day.',
  },
  {
    fields: ['title', 'description'],
    paths: [
      '/en/esim/turkey/', '/en/esim/japan/', '/en/esim/united-states/', '/en/esim/united-arab-emirates/',
      '/en/esim/thailand/', '/en/esim/united-kingdom/', '/en/esim/switzerland/', '/en/esim/bali/',
      '/en/esim/morocco/', '/en/esim/egypt/', '/en/esim/albania/', '/en/esim/canada/', '/en/esim/vietnam/',
      '/en/esim/mexico/', '/en/esim/india/', '/en/esim/indonesia/', '/en/esim/spain/', '/en/esim/greece/',
      '/en/esim/italy/', '/de/esim/tuerkei/', '/de/esim/japan/', '/de/esim/usa/',
      '/de/esim/vereinigte-arabische-emirate/', '/de/esim/thailand/', '/de/esim/grossbritannien/',
      '/de/esim/schweiz/', '/de/esim/bali/', '/de/esim/marokko/', '/de/esim/aegypten/', '/de/esim/albanien/',
      '/de/esim/kanada/', '/de/esim/vietnam/', '/de/esim/mexiko/', '/de/esim/indien/', '/de/esim/indonesien/',
      '/ro/esim/turcia/', '/ro/esim/grecia/', '/ro/esim/emiratele-arabe-unite/', '/ro/esim/marea-britanie/',
      '/ro/esim/statele-unite/', '/ro/esim/egipt/', '/ro/esim/thailanda/', '/ro/esim/bali/',
      '/ro/esim/maroc/', '/ro/esim/albania/',
    ],
    reason:
      'The eSIM offer is retired (#123 and #124 removed plan slots and the availability button), but the 45 destination titles and descriptions still sold the product ("fast data, no paperwork", "A travel eSIM is the one that skips the paperwork"). Each page now has its own factual title and description, marked as a retired reference in the page language ("Japan: mobile data without a local line (retired eSIM)", "Türkei: Roaming-Kosten und IMEI-Regel (eSIM-Archiv)", "Turcia: roaming, regula IMEI și acoperire (arhivă eSIM)"), summarising topics the page body already covers (registration rules, roaming, coverage, networks from the fact bar) and ending "Nothing is sold here." / "Hier wird nichts verkauft." / "Aici nu se vinde nimic." No prices, volumes, new carriers or coverage claims. OpenGraph and Twitter title/description, the Article JSON-LD description and the eSIM hub directory cards derive from these fields and follow. URL, canonical, robots, hreflang, H1, body, sitemap membership and lastmod are unchanged.',
  },
  {
    fields: ['title', 'description', 'h1'],
    paths: ['/es/salarios/italia/'],
    reason:
      'Answer-first copy for a country without a statutory minimum wage. Title "Salario medio en Italia (2025) y sin salario mínimo legal", H1 "Salario medio y salario mínimo en Italia" and the description now say first that Italy has no statutory minimum wage and that wage floors are set by sector in collective agreements (CCNL), followed by the Eurostat 2025 gross and net figures. The claim is sourced to Eurostat, Minimum wage statistics (no national minimum wage in Denmark, Italy, Austria, Finland and Sweden as of 1 July 2026), which is added to the page sources. Body: the first paragraph carries the dated answer, the separate no-minimum paragraph is dropped, and two questions are prepended to the FAQ. The new H1 is also the derived text of the seven related links and one call to action that point at this page. Supersedes the earlier title and description declarations for this path. URL, canonical, hreflang and sitemap membership are unchanged, and the generator leaves lastmod unchanged (it is the cohort live date). Atlas pages are served from R2 models, so this drift reaches production only through an R2 release; because the body changes, docs/atlas-r2-maintenance.md treats it as a material edit whose release sets lastmod on the actual release day.',
  },
  {
    fields: ['title'],
    // /es/salarios/italia/ moved to its own entry above (answer-first no-minimum-wage copy).
    paths: ['/es/salarios/alemania/', '/es/salarios/espana/', '/es/salarios/francia/', '/es/salarios/polonia/'],
    reason:
      'Spanish Atlas salary titles now state that the figures are in euros and give the earnings year (Eurostat gross and net), e.g. "Salario medio en Polonia en euros (2025): bruto y neto". The minimum wage is not named in these titles because it is measured for a different year than the earnings. H1, canonical, description and body are unchanged. Atlas pages are served from R2 models, so this drift reaches production only through a scoped R2 maintenance release.',
  },
  {
    fields: ['description'],
    paths: [
      '/en/salaries/austria/', '/en/salaries/denmark/', '/en/salaries/finland/', '/en/salaries/italy/', '/en/salaries/sweden/',
      '/de/gehaelter/daenemark/', '/fr/salaires/danemark/', '/fr/salaires/italie/', '/it/stipendi/austria/',
      '/it/stipendi/danimarca/', '/it/stipendi/italia/', '/pl/wynagrodzenia/dania/', '/pl/wynagrodzenia/szwecja/',
    ],
    // /es/salarios/italia/ moved to its own entry above (answer-first no-minimum-wage copy).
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
    fields: ['title', 'description'],
    paths: [
      '/en/cost-of-living/albania/', '/en/cost-of-living/croatia/', '/en/cost-of-living/cyprus/',
      '/en/cost-of-living/denmark/', '/en/cost-of-living/france/', '/en/cost-of-living/germany/',
      '/en/cost-of-living/greece/', '/en/cost-of-living/iceland/', '/en/cost-of-living/ireland/',
      '/en/cost-of-living/italy/', '/en/cost-of-living/japan/', '/en/cost-of-living/malta/',
      '/en/cost-of-living/netherlands/', '/en/cost-of-living/norway/', '/en/cost-of-living/poland/',
      '/en/cost-of-living/portugal/', '/en/cost-of-living/spain/', '/en/cost-of-living/sweden/',
      '/en/cost-of-living/switzerland/', '/en/cost-of-living/tuerkiye/', '/pt/custo-de-vida/portugal/',
    ],
    reason:
      'Country price levels refreshed from Eurostat prc_ppp_ind (discontinued, reference year 2024) to its successor prc_ppp_ind_1 (COICOP 2018 analytical categories, Eurostat update 2026-07-09, reference year 2025). These titles state the gap to the EU average and the year, so both move with the data, e.g. "Cost of living in Greece: 16% below EU average (2025)". The figures are computed by the existing model from the ingested index; no new claim. H1, canonical, hreflang and sitemap membership are unchanged. Atlas pages are served from R2 models, so this drift reaches production only through an R2 release; because the body changes as well, it is a material edit whose release sets lastmod on the actual release day.',
  },
  {
    fields: ['description'],
    paths: [
      '/de/lebenshaltungskosten/bulgarien/', '/de/lebenshaltungskosten/daenemark/',
      '/de/lebenshaltungskosten/deutschland/', '/de/lebenshaltungskosten/griechenland/',
      '/de/lebenshaltungskosten/irland/', '/de/lebenshaltungskosten/italien/',
      '/de/lebenshaltungskosten/japan/', '/de/lebenshaltungskosten/kroatien/',
      '/de/lebenshaltungskosten/malta/', '/de/lebenshaltungskosten/niederlande/',
      '/de/lebenshaltungskosten/norwegen/', '/de/lebenshaltungskosten/oesterreich/',
      '/de/lebenshaltungskosten/polen/', '/de/lebenshaltungskosten/portugal/',
      '/de/lebenshaltungskosten/schweden/', '/de/lebenshaltungskosten/schweiz/',
      '/de/lebenshaltungskosten/spanien/', '/de/lebenshaltungskosten/tschechien/',
      '/de/lebenshaltungskosten/tuerkei/', '/de/lebenshaltungskosten/ungarn/',
      '/de/lebenshaltungskosten/vereinigte-staaten/', '/de/lebenshaltungskosten/zypern/',
      '/de/rangliste/guenstigste-laender-in-europa/', '/de/rechner/reisekosten-rechner/',
      '/de/rechner/staedte-vergleich/', '/en/rankings/cheapest-countries-in-europe/',
      '/en/tools/compare-cities/', '/en/tools/travel-budget-calculator/',
      '/es/clasificaciones/paises-mas-baratos-de-europa/', '/es/coste-de-vida/alemania/',
      '/es/coste-de-vida/bulgaria/', '/es/coste-de-vida/chipre/', '/es/coste-de-vida/croacia/',
      '/es/coste-de-vida/dinamarca/', '/es/coste-de-vida/espana/', '/es/coste-de-vida/estados-unidos/',
      '/es/coste-de-vida/francia/', '/es/coste-de-vida/grecia/', '/es/coste-de-vida/irlanda/',
      '/es/coste-de-vida/islandia/', '/es/coste-de-vida/italia/', '/es/coste-de-vida/japon/',
      '/es/coste-de-vida/malta/', '/es/coste-de-vida/noruega/', '/es/coste-de-vida/paises-bajos/',
      '/es/coste-de-vida/polonia/', '/es/coste-de-vida/portugal/', '/es/coste-de-vida/rumania/',
      '/es/coste-de-vida/suecia/', '/es/coste-de-vida/suiza/',
      '/es/herramientas/calcular-presupuesto-de-viaje/', '/fr/classements/pays-les-moins-chers-deurope/',
      '/fr/cout-de-la-vie/albanie/', '/fr/cout-de-la-vie/allemagne/', '/fr/cout-de-la-vie/autriche/',
      '/fr/cout-de-la-vie/bulgarie/', '/fr/cout-de-la-vie/croatie/', '/fr/cout-de-la-vie/danemark/',
      '/fr/cout-de-la-vie/espagne/', '/fr/cout-de-la-vie/france/', '/fr/cout-de-la-vie/grece/',
      '/fr/cout-de-la-vie/hongrie/', '/fr/cout-de-la-vie/irlande/', '/fr/cout-de-la-vie/islande/',
      '/fr/cout-de-la-vie/italie/', '/fr/cout-de-la-vie/japon/', '/fr/cout-de-la-vie/malte/',
      '/fr/cout-de-la-vie/norvege/', '/fr/cout-de-la-vie/pologne/', '/fr/cout-de-la-vie/portugal/',
      '/fr/cout-de-la-vie/roumanie/', '/fr/cout-de-la-vie/suisse/', '/fr/cout-de-la-vie/turquie/',
      '/fr/outils/budget-voyage/', '/it/costo-della-vita/albania/', '/it/costo-della-vita/bulgaria/',
      '/it/costo-della-vita/cipro/', '/it/costo-della-vita/croazia/', '/it/costo-della-vita/danimarca/',
      '/it/costo-della-vita/germania/', '/it/costo-della-vita/giappone/', '/it/costo-della-vita/grecia/',
      '/it/costo-della-vita/islanda/', '/it/costo-della-vita/italia/', '/it/costo-della-vita/malta/',
      '/it/costo-della-vita/norvegia/', '/it/costo-della-vita/polonia/', '/it/costo-della-vita/portogallo/',
      '/it/costo-della-vita/romania/', '/it/costo-della-vita/spagna/', '/it/costo-della-vita/svezia/',
      '/it/costo-della-vita/svizzera/', '/it/costo-della-vita/turchia/', '/it/costo-della-vita/ungheria/',
      '/ja/ranking/cheapest-countries-europe/', '/ja/seikatsuhi/czechia/', '/ja/seikatsuhi/denmark/',
      '/ja/seikatsuhi/france/', '/ja/seikatsuhi/germany/', '/ja/seikatsuhi/hungary/',
      '/ja/seikatsuhi/ireland/', '/ja/seikatsuhi/italy/', '/ja/seikatsuhi/malta/',
      '/ja/seikatsuhi/netherlands/', '/ja/seikatsuhi/norway/', '/ja/seikatsuhi/poland/',
      '/ja/seikatsuhi/portugal/', '/ja/seikatsuhi/spain/', '/ja/seikatsuhi/sweden/',
      '/ja/seikatsuhi/switzerland/', '/ja/seikatsuhi/tuerkiye/', '/ja/seikatsuhi/united-kingdom/',
      '/ja/tool/travel-budget/', '/nl/kosten-van-levensonderhoud/denemarken/',
      '/nl/kosten-van-levensonderhoud/griekenland/', '/nl/kosten-van-levensonderhoud/malta/',
      '/nl/kosten-van-levensonderhoud/portugal/', '/nl/kosten-van-levensonderhoud/spanje/',
      '/nl/ranglijsten/goedkoopste-landen-in-europa/', '/pl/koszty-zycia/albania/',
      '/pl/koszty-zycia/belgia/', '/pl/koszty-zycia/bulgaria/', '/pl/koszty-zycia/czechy/',
      '/pl/koszty-zycia/dania/', '/pl/koszty-zycia/francja/', '/pl/koszty-zycia/grecja/',
      '/pl/koszty-zycia/hiszpania/', '/pl/koszty-zycia/holandia/', '/pl/koszty-zycia/irlandia/',
      '/pl/koszty-zycia/japonia/', '/pl/koszty-zycia/malta/', '/pl/koszty-zycia/niemcy/',
      '/pl/koszty-zycia/norwegia/', '/pl/koszty-zycia/polska/', '/pl/koszty-zycia/portugalia/',
      '/pl/koszty-zycia/szwajcaria/', '/pl/koszty-zycia/szwecja/', '/pl/koszty-zycia/turcja/',
      '/pl/koszty-zycia/wlochy/', '/pl/rankingi/najtansze-kraje-w-europie/', '/pt/custo-de-vida/alemanha/',
      '/pt/custo-de-vida/bulgaria/', '/pt/custo-de-vida/croacia/', '/pt/custo-de-vida/dinamarca/',
      '/pt/custo-de-vida/espanha/', '/pt/custo-de-vida/franca/', '/pt/custo-de-vida/grecia/',
      '/pt/custo-de-vida/irlanda/', '/pt/custo-de-vida/italia/', '/pt/custo-de-vida/japao/',
      '/pt/custo-de-vida/malta/', '/pt/custo-de-vida/noruega/', '/pt/custo-de-vida/paises-baixos/',
      '/pt/custo-de-vida/reino-unido/', '/pt/custo-de-vida/suecia/', '/pt/custo-de-vida/suica/',
      '/pt/custo-de-vida/turquia/', '/pt/rankings/paises-mais-baratos-da-europa/',
    ],
    reason:
      'Same Eurostat prc_ppp_ind_1 (2025) refresh: these descriptions quote the price level value and its year (and, for the travel budget, city comparison and ranking pages, the Eurostat year), which move with the data. Titles, H1, canonical, hreflang and sitemap membership are unchanged. Atlas pages are served from R2 models, so this drift reaches production only through an R2 release.',
  },
  {
    fields: ['title', 'description', 'h1'],
    paths: [
      '/ro/ghiduri/esim-vs-roaming/', '/ro/ghiduri/how-esim-works/', '/ro/regiuni/caribbean/',
      '/ro/regiuni/central-america/', '/ro/regiuni/balkans/',
    ],
    reason:
      'Romanian orthography in head fields that the body-copy passes (#131, #132) deferred because they are indexed. esim-vs-roaming: title "vacanță ta" -> "vacanța ta" (definite after the possessive) and description "nu este la limita" -> "nu este la limită" (the adverbial phrase "at the limit"). how-esim-works: description "și greșeală pe care" -> "și greșeala pe care" (definite before the relative clause). caribbean: title "fiecare insula" -> "fiecare insulă" (indefinite after "fiecare"). central-america: description "pe sosea" -> "pe șosea" (missing diacritic). balkans: H1 "eSIM pentru Balcanii" -> "eSIM pentru Balcani" (indefinite after a preposition) and title "eSIM Balcanii:" -> "eSIM Balcani:", the same bare-noun label the sibling titles use ("eSIM Caraibe:"). Meaning, wording and length are otherwise unchanged; OpenGraph/Twitter and the WebPage JSON-LD name follow the title/H1. URL, canonical, hreflang, robots, sitemap membership and lastmod are unchanged.',
  },
  // The #109 Atlas directory title/description change (/{lang}/atlas/) is no longer declared
  // here: the nine directories are recorded in the baseline with their current heads, so any
  // further change to them must be declared again.
  // Likewise, the entries for recorded pages (site-wide schema, the eSIM/region/guide hubs,
  // the Romanian grammar and hreflang fixes, and the home page title/description/H1) were
  // removed after the baseline was re-taken in #112: it already records those heads, so any
  // further change to those pages must be declared again. The entries above cover Atlas
  // pages served from R2 page models, which this baseline does not record.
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
