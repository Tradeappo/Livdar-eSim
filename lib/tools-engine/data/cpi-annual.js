// Official yearly consumer price indexes for the Past prices mode of the
// inflation calculator (lib/tools-engine/engines/plan.js, inflation). The
// tool definition carries this module as its snapshot, so it loads only on
// that tool's pages. Downloaded on 2026-12-27 by scripts/tools-engine/cpi-annual.mjs
// (no key, account or payment); do not edit by hand, run the script.
//
// Each series names its office, dataset, series code, base, currency, page
// and licence, the years it covers (first, last) and one value per year,
// exactly as published:
// - kind 'level': the yearly average index, values[0] for the year first;
// - kind 'yoy': the yearly average against the year before (previous year =
//   100), as Statistics Poland publishes it; values[0] is for the year after
//   first, and the engine chains the values from first.
// Yearly update: see the header of the script.
export const CPI_ANNUAL = {
  downloaded: '2026-12-27',
  series: {
    usCpiU: {
      office: 'U.S. Bureau of Labor Statistics (BLS)',
      dataset: 'CPI for All Urban Consumers (CPI-U), U.S. city average, all items, not seasonally adjusted, annual average',
      code: 'CUUR0000SA0', base: '1982-84=100', currency: 'USD', kind: 'level',
      url: 'https://www.bls.gov/cpi/',
      licence: 'work of the US Government, not protected by copyright (17 U.S.C. 105)',
      first: 1913, last: 2025,
      values: [9.9, 10, 10.1, 10.9, 12.8, 15.1, 17.3, 20, 17.9, 16.8, 17.1, 17.1, 17.5, 17.7, 17.4, 17.1, 17.1, 16.7, 15.2, 13.7, 13, 13.4, 13.7, 13.9, 14.4, 14.1, 13.9, 14, 14.7, 16.3, 17.3, 17.6, 18, 19.5, 22.3, 24.1, 23.8, 24.1, 26, 26.5, 26.7, 26.9, 26.8, 27.2, 28.1, 28.9, 29.1, 29.6, 29.9, 30.2, 30.6, 31, 31.5, 32.4, 33.4, 34.8, 36.7, 38.8, 40.5, 41.8, 44.4, 49.3, 53.8, 56.9, 60.6, 65.2, 72.6, 82.4, 90.9, 96.5, 99.6, 103.9, 107.6, 109.6, 113.6, 118.3, 124, 130.7, 136.2, 140.3, 144.5, 148.2, 152.4, 156.9, 160.5, 163, 166.6, 172.2, 177.1, 179.9, 184, 188.9, 195.3, 201.6, 207.342, 215.303, 214.537, 218.056, 224.939, 229.594, 232.957, 236.736, 237.017, 240.007, 245.12, 251.107, 255.657, 258.811, 270.97, 292.655, 304.702, 313.689, 321.943],
    },
    eaHicp: {
      office: 'Eurostat',
      dataset: 'HICP annual data (prc_hicp_aind), all-items HICP, annual average index, euro area (changing composition)',
      code: 'prc_hicp_aind CP00 EA', base: '2015=100', currency: 'EUR', kind: 'level',
      url: 'https://ec.europa.eu/eurostat/databrowser/view/prc_hicp_aind/default/table?lang=en',
      licence: 'Eurostat copyright notice: reuse for commercial or non-commercial purposes authorised, source acknowledged',
      first: 1996, last: 2025,
      values: [71.74, 72.87, 73.67, 74.48, 76.05, 77.83, 79.58, 81.24, 82.98, 84.79, 86.64, 88.49, 91.38, 91.65, 93.14, 95.66, 98.05, 99.38, 99.81, 100, 100.23, 101.78, 103.56, 104.8, 105.06, 107.78, 116.82, 123.15, 126.07, 128.75],
    },
    frIpc: {
      office: 'INSEE',
      dataset: 'Indice annuel des prix à la consommation, base 2025, ensemble des ménages, France, ensemble',
      code: 'IDBANK 011814639', base: '2025=100', currency: 'EUR', kind: 'level',
      url: 'https://www.insee.fr/fr/statistiques/serie/011814639',
      licence: 'Licence Ouverte / Open Licence 2.0 (Etalab): free reuse, commercial included, with the source "Insee" and the update date',
      first: 1996, last: 2025,
      values: [63.46, 64.23, 64.65, 65, 66.08, 67.16, 68.46, 69.89, 71.39, 72.64, 73.85, 74.95, 77.06, 77.13, 78.31, 79.96, 81.52, 82.23, 82.65, 82.68, 82.83, 83.68, 85.23, 86.18, 86.59, 88.01, 92.61, 97.12, 99.07, 100],
    },
    frHicp: {
      office: 'Eurostat',
      dataset: 'HICP annual data (prc_hicp_aind), all-items HICP, annual average index, France',
      code: 'prc_hicp_aind CP00 FR', base: '2015=100', currency: 'EUR', kind: 'level',
      url: 'https://ec.europa.eu/eurostat/databrowser/view/prc_hicp_aind/default/table?lang=en',
      licence: 'Eurostat copyright notice: reuse for commercial or non-commercial purposes authorised, source acknowledged',
      first: 1996, last: 2025,
      values: [74.93, 75.88, 76.4, 76.83, 78.23, 79.62, 81.16, 82.93, 84.86, 86.47, 88.1, 89.52, 92.34, 92.44, 94.05, 96.2, 98.33, 99.31, 99.91, 100, 100.31, 101.47, 103.6, 104.95, 105.5, 107.68, 114.04, 120.5, 123.29, 124.43],
    },
    deVpi: {
      office: 'Statistisches Bundesamt (Destatis)',
      dataset: 'Verbraucherpreisindex für Deutschland, Jahresdurchschnitt (Statistischer Bericht Verbraucherpreisindex, Lange Reihen ab 1948; latest years from the table Verbraucherpreisindex und Inflationsrate)',
      code: 'Statistischer Bericht 5611103, sheet csv-611xx-01', base: '2020=100', currency: 'EUR', kind: 'level',
      url: 'https://www.destatis.de/DE/Themen/Wirtschaft/Preise/Verbraucherpreisindex/_inhalt.html',
      licence: 'Destatis copyright notice: reproduction and distribution, also in part, permitted with the source named',
      first: 1991, last: 2025,
      values: [61.9, 65, 67.9, 69.7, 71, 72, 73.4, 74, 74.5, 75.5, 77, 78.1, 78.9, 80.2, 81.5, 82.8, 84.7, 86.9, 87.2, 88.1, 90, 91.7, 93.1, 94, 94.5, 95, 96.4, 98.1, 99.5, 100, 103.1, 110.2, 116.7, 119.3, 121.9],
    },
    deHicp: {
      office: 'Eurostat',
      dataset: 'HICP annual data (prc_hicp_aind), all-items HICP, annual average index, Germany',
      code: 'prc_hicp_aind CP00 DE', base: '2015=100', currency: 'EUR', kind: 'level',
      url: 'https://ec.europa.eu/eurostat/databrowser/view/prc_hicp_aind/default/table?lang=en',
      licence: 'Eurostat copyright notice: reuse for commercial or non-commercial purposes authorised, source acknowledged',
      first: 1996, last: 2025,
      values: [75.7, 76.9, 77.3, 77.8, 78.9, 80.4, 81.5, 82.4, 83.8, 85.5, 87, 89, 91.4, 91.6, 92.7, 95, 97, 98.6, 99.3, 100, 100.4, 102.1, 104, 105.5, 105.8, 109.2, 118.7, 125.9, 129, 131.9],
    },
    itHicp: {
      office: 'Eurostat',
      dataset: 'HICP annual data (prc_hicp_aind), all-items HICP, annual average index, Italy',
      code: 'prc_hicp_aind CP00 IT', base: '2015=100', currency: 'EUR', kind: 'level',
      url: 'https://ec.europa.eu/eurostat/databrowser/view/prc_hicp_aind/default/table?lang=en',
      licence: 'Eurostat copyright notice: reuse for commercial or non-commercial purposes authorised, source acknowledged',
      first: 1996, last: 2025,
      values: [68.5, 69.8, 71.2, 72.3, 74.2, 75.9, 77.9, 80.1, 81.9, 83.7, 85.6, 87.3, 90.4, 91.1, 92.6, 95.3, 98.4, 99.7, 99.9, 100, 99.9, 101.3, 102.5, 103.2, 103, 105, 114.2, 120.9, 122.3, 124.3],
    },
    jpCpi: {
      office: 'Statistics Bureau of Japan (e-Stat)',
      dataset: '2025-base Consumer Price Index, long-term series, annual average, Japan, All items',
      code: 'item code 0001', base: '2025=100', currency: 'JPY', kind: 'level',
      url: 'https://www.stat.go.jp/data/cpi/1.html',
      licence: 'e-Stat terms of use (Government of Japan Standard Terms of Use 2.0, compatible with CC BY 4.0): commercial use permitted; numerical data not subject to copyright',
      first: 1970, last: 2025,
      values: [27.6, 29.4, 30.9, 34.5, 42.5, 47.4, 51.9, 56.1, 58.5, 60.7, 65.4, 68.5, 70.5, 71.7, 73.4, 74.9, 75.3, 75.4, 75.9, 77.7, 80.1, 82.7, 84.1, 85.2, 85.7, 85.7, 85.7, 87.3, 87.8, 87.5, 86.9, 86.3, 85.6, 85.3, 85.3, 85, 85.3, 85.3, 86.5, 85.3, 84.7, 84.5, 84.4, 84.7, 87.1, 87.7, 87.6, 88.1, 88.9, 89.3, 89.3, 89.1, 91.4, 94.3, 96.9, 100],
    },
    plCpi: {
      office: 'Statistics Poland (GUS)',
      dataset: 'Annual price indices of consumer goods and services since 1950, previous year = 100',
      code: 'Wskaźnik cen towarów i usług konsumpcyjnych, Polska', base: 'previous year=100', currency: 'PLN', kind: 'yoy',
      url: 'https://stat.gov.pl/obszary-tematyczne/ceny-handel/wskazniki-cen/wskazniki-cen-towarow-i-uslug-konsumpcyjnych-pot-inflacja-/roczne-wskazniki-cen-towarow-i-uslug-konsumpcyjnych/',
      licence: 'stat.gov.pl content under Creative Commons Attribution 4.0 International (CC BY 4.0)',
      first: 1949, last: 2025,
      values: [107.5, 109.6, 114.4, 141.9, 93.7, 97.6, 99, 105.4, 102.7, 101.1, 101.8, 100.7, 102.5, 100.8, 101.2, 100.9, 101.2, 101.5, 101.6, 101.4, 101.1, 99.9, 100, 102.8, 107.1, 103, 104.4, 104.9, 108.1, 107, 109.4, 121.2, 200.8, 122.1, 115, 115.1, 117.7, 125.2, 160.2, 351.1, 685.8, 170.3, 143, 135.3, 132.2, 127.8, 119.9, 114.9, 111.8, 107.3, 110.1, 105.5, 101.9, 100.8, 103.5, 102.1, 101, 102.5, 104.2, 103.5, 102.6, 104.3, 103.7, 100.9, 100, 99.1, 99.4, 102, 101.6, 102.3, 103.4, 105.1, 114.4, 111.4, 103.6, 103.6],
    },
    ptHicp: {
      office: 'Eurostat',
      dataset: 'HICP annual data (prc_hicp_aind), all-items HICP, annual average index, Portugal',
      code: 'prc_hicp_aind CP00 PT', base: '2015=100', currency: 'EUR', kind: 'level',
      url: 'https://ec.europa.eu/eurostat/databrowser/view/prc_hicp_aind/default/table?lang=en',
      licence: 'Eurostat copyright notice: reuse for commercial or non-commercial purposes authorised, source acknowledged',
      first: 1996, last: 2025,
      values: [66.9, 68.16, 69.67, 71.18, 73.18, 76.41, 79.24, 81.8, 83.85, 85.64, 88.25, 90.39, 92.78, 91.95, 93.22, 96.54, 99.22, 99.65, 99.5, 100, 100.64, 102.2, 103.4, 103.71, 103.58, 104.55, 113.03, 118.98, 122.15, 124.83],
    },
    esIpc: {
      office: 'Instituto Nacional de Estadística (INE)',
      dataset: 'Índice de Precios de Consumo, base 2025, índice general nacional, media anual',
      code: 'IPC318623 (table 76144)', base: '2025=100', currency: 'EUR', kind: 'level',
      url: 'https://www.ine.es/jaxiT3/Tabla.htm?t=76144',
      licence: 'INE legal notice: reuse of INE information, commercial or not, authorised with the source cited',
      first: 2002, last: 2025,
      values: [60.036, 61.861, 63.741, 65.888, 68.204, 70.105, 72.962, 72.752, 74.062, 76.429, 78.298, 79.401, 79.281, 78.885, 78.725, 80.265, 81.609, 82.18, 81.915, 84.448, 91.534, 94.768, 97.397, 100],
    },
    esHicp: {
      office: 'Eurostat',
      dataset: 'HICP annual data (prc_hicp_aind), all-items HICP, annual average index, Spain',
      code: 'prc_hicp_aind CP00 ES', base: '2015=100', currency: 'EUR', kind: 'level',
      url: 'https://ec.europa.eu/eurostat/databrowser/view/prc_hicp_aind/default/table?lang=en',
      licence: 'Eurostat copyright notice: reuse for commercial or non-commercial purposes authorised, source acknowledged',
      first: 1996, last: 2025,
      values: [64.93, 66.15, 67.31, 68.82, 71.22, 73.23, 75.86, 78.21, 80.6, 83.33, 86.29, 88.75, 92.41, 92.19, 94.08, 96.94, 99.31, 100.83, 100.63, 100, 99.66, 101.69, 103.46, 104.26, 103.91, 107.04, 115.95, 119.89, 123.33, 126.65],
    },
    ukCpi: {
      office: 'Office for National Statistics (ONS)',
      dataset: 'CPI index 00: all items, annual average (MM23)',
      code: 'D7BT', base: '2015=100', currency: 'GBP', kind: 'level',
      url: 'https://www.ons.gov.uk/economy/inflationandpriceindices/timeseries/d7bt/mm23',
      licence: 'Open Government Licence v3.0',
      first: 1988, last: 2025,
      values: [49.6, 52.2, 55.9, 60.1, 62.6, 64.2, 65.5, 67.2, 68.8, 70.1, 71.2, 72.1, 72.7, 73.6, 74.5, 75.5, 76.5, 78.1, 79.9, 81.8, 84.7, 86.6, 89.4, 93.4, 96.1, 98.5, 100, 100, 100.7, 103.4, 105.9, 107.8, 108.7, 111.6, 121.7, 130.5, 133.9, 138.4],
    },
    ukCpih: {
      office: 'Office for National Statistics (ONS)',
      dataset: 'CPIH index 00: all items, annual average (MM23)',
      code: 'L522', base: '2015=100', currency: 'GBP', kind: 'level',
      url: 'https://www.ons.gov.uk/economy/inflationandpriceindices/timeseries/l522/mm23',
      licence: 'Open Government Licence v3.0',
      first: 1988, last: 2025,
      values: [48.2, 51, 55.1, 59.2, 61.9, 63.5, 64.9, 66.6, 68.5, 70, 71.3, 72.6, 73.4, 74.6, 75.7, 76.7, 77.8, 79.4, 81.4, 83.3, 86.2, 87.9, 90.1, 93.6, 96, 98.2, 99.6, 100, 101, 103.6, 106, 107.8, 108.9, 111.6, 120.5, 128.6, 132.9, 138],
    },
  },
};
