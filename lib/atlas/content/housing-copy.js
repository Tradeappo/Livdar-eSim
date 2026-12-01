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
    index: ({ c, index, above, rising, indexWhen, indexDataset }) => 'The rent index for ' + c + ' stood at ' + index + ' in ' + indexWhen + ', where the 2015 average is 100 (Eurostat ' + indexDataset + '). Rents paid were therefore ' + above + ' percent ' + (rising ? 'higher' : 'lower') + ' than in 2015. The index shows how rents in ' + c + ' have moved since 2015; it is not a rent level and cannot be compared with the index of another country.',
    burden: ({ c, burden, burdenWhen, burdenDataset }) => 'In ' + burdenWhen + ', ' + burden + ' percent of the population of ' + c + ' lived in a household where total housing costs exceeded 40 percent of disposable income (Eurostat housing cost overburden rate, ' + burdenDataset + '). The rate counts owners as well as tenants.',
    level: ({ level, levelYear, levelDataset }) => 'Housing, water and energy together have a price level of ' + level + ' where the EU average is 100, measured for ' + levelYear + ' (Eurostat ' + levelDataset + '). That category bundles rent with utilities and cannot be split, so it is not a price for rent alone.',
    noRentLevel: ({ c }) => 'This page gives no monthly rent figure for ' + c + '. Eurostat publishes no comparable rent level in euros and nothing below the country, and asking rents on property sites are advertised prices rather than rents paid. For a budget, start from actual rent offers in the city you are considering.',
    faq: ({ c, change, falling, changeWhen, changePrevious, changeDataset }) => [
      { q: 'How fast are rents rising in ' + c + '?', a: 'Rents paid ' + (falling ? 'fell' : 'rose') + ' ' + change + ' percent on average in ' + changeWhen + ' compared with ' + changePrevious + ', according to Eurostat ' + changeDataset + '.' },
      { q: 'How much is rent per month in ' + c + '?', a: 'This page cannot say. Eurostat publishes how rents have moved, not what they are in euros, and no comparable national or city rent level exists in its data.' },
    ],
  },
};

export const housingCopy = (language) => HOUSING[language] || null;
