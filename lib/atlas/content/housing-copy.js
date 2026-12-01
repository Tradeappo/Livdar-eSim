// Copy for the housing and rent section of the country cost of living pages
// (lib/atlas/atlas-model.js housingSection).
//
// Kept out of the nine language packs on purpose: the packs must have the same
// shape in every language (tests/atlas-content.test.mjs), and this section is
// written in English only for now. A language with no entry here simply gets
// no housing section, so its pages render exactly as before.
//
// Every figure arrives with its Eurostat dataset code and its exact period. No
// sentence here may state or imply a rent level in euros: none exists in the
// source, and the last paragraph says so.

const HOUSING = {
  en: {
    heading: ({ c }) => 'Housing and rent in ' + c,
    answer: ({ c, change, falling, changeWhen, changePrevious, changeDataset }) => 'Rents paid in ' + c + ' ' + (falling ? 'fell' : 'rose') + ' ' + change + ' percent on average in ' + changeWhen + ' compared with ' + changePrevious + ' (Eurostat ' + changeDataset + ', annual average rate of change of the harmonised consumer price index for actual rentals).',
    index: ({ c, above, rising, index, indexWhen, indexDataset }) => 'In ' + indexWhen + ' rents paid in ' + c + ' were ' + above + ' percent ' + (rising ? 'higher' : 'lower') + ' than their 2015 average (Eurostat ' + indexDataset + ', index ' + index + ' where 2015 = 100). The index shows how rents in ' + c + ' have moved since 2015; it gives no rent amount and cannot be compared with the index of another country.',
    burden: ({ c, burden, burdenWhen, burdenDataset }) => 'In ' + burdenWhen + ', ' + burden + ' percent of the population of ' + c + ' lived in a household where total housing costs exceeded 40 percent of disposable income (Eurostat housing cost overburden rate, ' + burdenDataset + '). The rate counts owners as well as tenants.',
    level: ({ level, levelYear, levelDataset }) => 'Housing, water and energy together have a price level of ' + level + ' where the EU average is 100, measured for ' + levelYear + ' (Eurostat ' + levelDataset + '). That category bundles rent with utilities and cannot be split, so it is not a price for rent alone.',
    noRentLevel: ({ c }) => 'The Eurostat series used here measure how rents move and are published only for ' + c + ' as a whole; they give no rent amount. For a budget, look at current rent offers in the city you are considering; they are advertised asking prices, which can differ from the rents sitting tenants pay.',
    faq: ({ c, change, falling, changeWhen, changePrevious, changeDataset }) => [
      { q: 'How fast are rents rising in ' + c + '?', a: 'Rents paid ' + (falling ? 'fell' : 'rose') + ' ' + change + ' percent on average in ' + changeWhen + ' compared with ' + changePrevious + ', according to Eurostat ' + changeDataset + '.' },
      { q: 'How much is rent per month in ' + c + '?', a: 'This page cannot say. The Eurostat series used here measure how rents move and are published only for the country as a whole; they give no rent amount.' },
    ],
    // Pages the section points to, by path. The label is the target page's
    // own heading, plus `inLanguage` when the page is in another language.
    // Spain links to the existing Spanish rent increase page rather than
    // answering that question here.
    links: ({ iso2 }) => [
      { href: '/en/tools/cost-of-moving-abroad/' },
      ...(iso2 === 'ES' ? [{ href: '/es/subida-del-alquiler/espana/', lang: 'es', inLanguage: 'in Spanish' }] : []),
    ],
  },
};

export const housingCopy = (language) => HOUSING[language] || null;
