// The city weather copy, for a page whose temperature and rain come from a station.
//
// The packs describe a model cell and a twenty year average. Neither is true of a WMO
// station normal, which is a measurement averaged over thirty years. Rather than keep a
// second copy of nine packs, the sentences that make those two claims are changed here,
// and the test fails if any wording about the cell or the twenty years is left standing.
//
// `swap` pairs are exact phrases. `method` replaces the sentence naming the source.

const PACK = {
  en: {
    swap: [['twenty year', 'thirty year'], ['twenty years', 'thirty years'], ['the cell above ', ''], [' collects around ', ' gets around ']],
    method: ({ city, station, km, period, gridPeriod }) => 'Temperature and rain were measured at the ' + station + ' weather station, about ' + km + ' km from ' + city + ', and are the official WMO averages for ' + period + '. Humidity and wind come from the NASA POWER grid cell for the city, for ' + gridPeriod + '.',
  },
  de: {
    swap: [['Zwanzigjahres', 'Dreißigjahres'], ['zwanzig Jahren', 'dreißig Jahren'], ['kommt die Zelle über ', 'kommt ']],
    method: ({ city, station, km, period, gridPeriod }) => 'Temperatur und Niederschlag wurden an der Wetterstation ' + station + ' gemessen, rund ' + km + ' km von ' + city + ' entfernt, und sind die offiziellen WMO-Mittelwerte für ' + period + '. Luftfeuchte und Wind stammen aus der NASA-POWER-Gitterzelle der Stadt für ' + gridPeriod + '.',
  },
  es: {
    swap: [['veinte años', 'treinta años'], ['En un año completo la celda sobre ', 'En un año completo '], [' recoge cerca de ', ' recibe cerca de ']],
    method: ({ city, station, km, period, gridPeriod }) => 'La temperatura y la lluvia se midieron en la estación meteorológica ' + station + ', a unos ' + km + ' km de ' + city + ', y son los promedios oficiales de la OMM para ' + period + '. La humedad y el viento proceden de la celda de NASA POWER de la ciudad, para ' + gridPeriod + '.',
  },
  fr: {
    swap: [['vingt ans', 'trente ans'], ['la maille au-dessus de ', ''], [' recueille autour de ', ' reçoit autour de ']],
    method: ({ city, station, km, period, gridPeriod }) => 'La température et la pluie ont été mesurées à la station météo ' + station + ', à environ ' + km + ' km de ' + city + ', et sont les moyennes officielles de l\'OMM pour ' + period + '. L\'humidité et le vent viennent de la maille NASA POWER de la ville, pour ' + gridPeriod + '.',
  },
  it: {
    swap: [['venti anni', 'trent\'anni'], ['vent\'anni', 'trent\'anni'], ['ventennale', 'trentennale'], ['la cella sopra ', ''], [' raccoglie all\'incirca ', ' riceve all\'incirca ']],
    method: ({ city, station, km, period, gridPeriod }) => 'Temperatura e pioggia sono state misurate alla stazione meteo ' + station + ', a circa ' + km + ' km da ' + city + ', e sono le medie ufficiali OMM per ' + period + '. Umidità e vento vengono dalla cella NASA POWER della città, per ' + gridPeriod + '.',
  },
  nl: {
    swap: [['Twintigjarige', 'Dertigjarige'], ['twintigjarige', 'dertigjarige'], ['twintig jaar', 'dertig jaar'], ['vangt de cel boven ', 'krijgt ']],
    method: ({ city, station, km, period, gridPeriod }) => 'Temperatuur en regen zijn gemeten op weerstation ' + station + ', op ongeveer ' + km + ' km van ' + city + ', en zijn de officiële WMO-gemiddelden voor ' + period + '. Luchtvochtigheid en wind komen uit de NASA POWER-cel van de stad, voor ' + gridPeriod + '.',
  },
  pl: {
    swap: [['Dwudziestoletnie', 'Trzydziestoletnie'], ['dwudziestoletniej', 'trzydziestoletniej'], ['dwudziestu lat', 'trzydziestu lat'], ['z 20 lat', 'z 30 lat'], ['komórka nad miastem ', 'miasto '], [' zbiera około ', ' otrzymuje około ']],
    method: ({ city, station, km, period, gridPeriod }) => 'Temperaturę i opady zmierzono na stacji meteorologicznej ' + station + ', około ' + km + ' km od miasta ' + city + '; są to oficjalne średnie WMO za lata ' + period + '. Wilgotność i wiatr pochodzą z komórki siatki NASA POWER dla tego miasta, za lata ' + gridPeriod + '.',
  },
  pt: {
    swap: [['vinte anos', 'trinta anos'], ['a célula sobre ', ''], [' recolhe perto de ', ' recebe perto de ']],
    method: ({ city, station, km, period, gridPeriod }) => 'A temperatura e a chuva foram medidas na estação meteorológica ' + station + ', a cerca de ' + km + ' km de ' + city + ', e são as médias oficiais da OMM para ' + period + '. A humidade e o vento vêm da célula NASA POWER da cidade, para ' + gridPeriod + '.',
  },
  ja: {
    swap: [['提供元の20年平均', '30年平均'], ['20年', '30年'], ['二十年', '三十年'], ['上空の格子で', 'で']],
    method: ({ city, station, km, period, gridPeriod }) => '気温と降水量は、' + city + 'から約' + km + 'kmにある気象観測所' + station + 'の観測値で、WMOの公式平年値(' + period + ')である。湿度と風は、この都市を含むNASA POWER格子の' + gridPeriod + 'の値である。',
  },
};

const dropLast = (s) => s.replace(/(?<=[.。])\s*[^.。]*[.。]$/, '');

/** The pack's city weather copy with the grid's claims replaced, or null for a language not written yet. */
export function stationCopy(language, cp, caution) {
  const p = PACK[language];
  if (!p) return null;
  const swap = (s) => p.swap.reduce((t, [a, b]) => t.split(a).join(b), s);
  return {
    ...cp,
    title: (v) => swap(cp.title(v)),
    description: (v) => swap(cp.description(v)),
    // The last sentence of each says the figures are the model's and share one series.
    answer: (v) => dropLast(cp.answer(v)),
    humid: (v) => dropLast(cp.humid(v)),
    rain: (v) => swap(cp.rain(v)),
    faq: (v) => cp.faq(v).map((q) => ({ ...q, a: swap(q.a) })),
    method: p.method,
    caution: swap(dropLast(caution)),
  };
}
