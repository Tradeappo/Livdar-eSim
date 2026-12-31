// The city weather copy, for a page whose temperature and rain come from a station.
//
// The packs describe a model cell and a twenty year average. Neither is true of a
// station average, which is a measurement and draws on ten to thirty years. Rather than keep a
// second copy of nine packs, the sentences that make those two claims are changed here,
// and the test fails if any wording about the cell or the twenty years is left standing.
//
// `swap` pairs are exact phrases. `method` replaces the sentence naming the source.

const PACK = {
  en: {
    swap: [['on twenty year normals', 'on 1991-2020 station averages'], ['same twenty year series', 'same series'], ['what twenty years averaged', 'what many years averaged'], ['the cell above ', ''], [' collects around ', ' gets around ']],
    method: ({ city, station, km, period, gridPeriod }) => 'Temperature and rain were measured at the ' + station + ' weather station, about ' + km + ' km from ' + city + ', and averaged here over ' + period + ' from the daily records published by NOAA (GHCN-Daily). At least ten years of records stand behind every month. Humidity and wind come from the NASA POWER grid cell for the city, for ' + gridPeriod + '.',
  },
  de: {
    swap: [['Zwanzigjahresmittel', 'Mittel 1991-2020'], ['Zwanzigjahresreihe', 'Messreihe'], ['zwanzig Jahren', 'vielen Jahren'], ['kommt die Zelle über ', 'kommt ']],
    method: ({ city, station, km, period, gridPeriod }) => 'Temperatur und Niederschlag wurden an der Wetterstation ' + station + ' gemessen, rund ' + km + ' km von ' + city + ' entfernt, und hier für ' + period + ' aus den täglichen Aufzeichnungen der NOAA (GHCN-Daily) gemittelt. Hinter jedem Monat stehen mindestens zehn Jahre. Luftfeuchte und Wind stammen aus der NASA-POWER-Gitterzelle der Stadt für ' + gridPeriod + '.',
  },
  es: {
    swap: [['edias de veinte años', 'edias de 1991-2020'], ['serie de veinte años', 'serie'], ['veinte años', 'muchos años'], ['En un año completo la celda sobre ', 'En un año completo '], [' recoge cerca de ', ' recibe cerca de ']],
    method: ({ city, station, km, period, gridPeriod }) => 'La temperatura y la lluvia se midieron en la estación meteorológica ' + station + ', a unos ' + km + ' km de ' + city + ', y se promediaron aquí para ' + period + ' a partir de los registros diarios que publica la NOAA (GHCN-Daily). Cada mes se apoya en al menos diez años de registros. La humedad y el viento proceden de la celda de NASA POWER de la ciudad, para ' + gridPeriod + '.',
  },
  fr: {
    swap: [['Normales sur vingt ans', 'Normales 1991-2020'], ['série de vingt ans', 'série'], ['moyenne de vingt ans', 'moyenne de nombreuses années'], ['la maille au-dessus de ', ''], ["la maille au-dessus d'", ''], [' recueille autour de ', ' reçoit autour de ']],
    method: ({ city, station, km, period, gridPeriod }) => 'La température et la pluie ont été mesurées à la station météo ' + station + ', à environ ' + km + ' km de ' + city + ', puis moyennées ici sur ' + period + ' à partir des relevés quotidiens publiés par la NOAA (GHCN-Daily). Chaque mois repose sur au moins dix ans de relevés. L\'humidité et le vent viennent de la maille NASA POWER de la ville, pour ' + gridPeriod + '.',
  },
  it: {
    swap: [['edie su venti anni', 'edie 1991-2020'], ['serie ventennale', 'serie'], ['vent\'anni', 'molti anni'], ['la cella sopra ', ''], [' raccoglie all\'incirca ', ' riceve all\'incirca ']],
    method: ({ city, station, km, period, gridPeriod }) => 'Temperatura e pioggia sono state misurate alla stazione meteo ' + station + ', a circa ' + km + ' km da ' + city + ', e la media ' + period + ' è calcolata qui dalle registrazioni giornaliere pubblicate dalla NOAA (GHCN-Daily). Ogni mese si basa su almeno dieci anni di dati. Umidità e vento vengono dalla cella NASA POWER della città, per ' + gridPeriod + '.',
  },
  nl: {
    swap: [['Twintigjarige gemiddelden', 'Gemiddelden 1991-2020'], ['twintigjarige reeks', 'reeks'], [', twintig jaar', ', 1991-2020'], ['over twintig jaar', 'over vele jaren'], ['vangt de cel boven ', 'krijgt ']],
    method: ({ city, station, km, period, gridPeriod }) => 'Temperatuur en regen zijn gemeten op weerstation ' + station + ', op ongeveer ' + km + ' km van ' + city + ', en hier gemiddeld over ' + period + ' uit de dagelijkse metingen die NOAA publiceert (GHCN-Daily). Achter elke maand staan minstens tien jaar metingen. Luchtvochtigheid en wind komen uit de NASA POWER-cel van de stad, voor ' + gridPeriod + '.',
  },
  pl: {
    swap: [['Dwudziestoletnie średnie', 'Średnie 1991-2020'], ['dwudziestoletniej serii', 'serii'], ['dwudziestu lat', 'wielu lat'], ['z 20 lat', '1991-2020'], ['komórka nad miastem ', 'miasto '], [' zbiera około ', ' otrzymuje około ']],
    method: ({ city, station, km, period, gridPeriod }) => 'Temperaturę i opady zmierzono na stacji meteorologicznej ' + station + ', około ' + km + ' km od miasta ' + city + ', a średnie za lata ' + period + ' obliczono tutaj z dziennych pomiarów publikowanych przez NOAA (GHCN-Daily). Za każdym miesiącem stoi co najmniej dziesięć lat pomiarów. Wilgotność i wiatr pochodzą z komórki siatki NASA POWER dla tego miasta, za lata ' + gridPeriod + '.',
  },
  pt: {
    swap: [['édias de vinte anos', 'édias de 1991-2020'], ['série de vinte anos', 'série'], ['vinte anos', 'muitos anos'], ['a célula sobre ', ''], [' recolhe perto de ', ' recebe perto de ']],
    method: ({ city, station, km, period, gridPeriod }) => 'A temperatura e a chuva foram medidas na estação meteorológica ' + station + ', a cerca de ' + km + ' km de ' + city + ', e a média de ' + period + ' foi calculada aqui a partir dos registos diários publicados pela NOAA (GHCN-Daily). Cada mês assenta em pelo menos dez anos de registos. A humidade e o vento vêm da célula NASA POWER da cidade, para ' + gridPeriod + '.',
  },
  ja: {
    swap: [['提供元の20年平均', '1991-2020年の平均'], ['同じ20年系列', '同じ系列'], ['20年間の平均', '長年の平均'], ['20年平均', '1991-2020年平均'], ['上空の格子で', 'で']],
    method: ({ city, station, km, period, gridPeriod }) => '気温と降水量は、' + city + 'から約' + km + 'kmにある気象観測所' + station + 'の観測値で、NOAAが公開する日別記録(GHCN-Daily)から' + period + 'の平均をここで計算した。どの月にも少なくとも10年分の記録がある。湿度と風は、この都市を含むNASA POWER格子の' + gridPeriod + 'の値である。',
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
