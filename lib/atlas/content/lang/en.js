// English copy for the Atlas families.
//
// Every string here is either a label or a sentence whose shape is fixed and
// whose numbers come from the store. Nothing is a translation of another
// language file: each pack was written in its own language against the same
// list of things a page has to say, which is why the German moving calculator
// is not a German sentence about an English page.
//
// The rule about dashes applies to all of it. Only the plain hyphen appears.

const ordinal = (n) => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');

// The country as the first word of a snippet.
const CAP = (x) => x.charAt(0).toUpperCase() + x.slice(1);

const PACK = {
  language: 'en',
  // The heading for each URL section of the Atlas, used by the crawl directory at
  // /{lang}/atlas/. Keyed by the group keys of ATLAS_SEGMENTS in atlas-urls.js, so every
  // section the Atlas can publish has a name written for a reader rather than derived from
  // a slug: a slug carries no accents by design, and "Dias festivos" in a heading is a
  // spelling mistake even though it is a correct URL.
  sections: {
    'cost-of-living': 'Cost of living',
    'salaries': 'Salaries',
    'tools': 'Tools and calculators',
    'rankings': 'Rankings',
    'best-time': 'Best time to visit',
    'city-weather': 'Weather by month',
    'where-to-stay': 'Where to stay',
    'rent-increase': 'Rent increases',
    'sport': 'Sport',
    'holidays': 'Public holidays',
  },
  ui: {
    home: 'Livdar',
    atAGlance: 'At a glance',
    sources: 'Sources',
    questions: 'Questions',
    related: 'Related pages',
    method: 'How this was measured',
    measure: 'Measure',
    value: 'Value',
    unit: 'Unit',
    year: 'Year',
    source: 'Source',
    country: 'Country',
    rank: 'Rank',
    crumbs: 'Breadcrumb',
    volume: 'Volume',
    distance: 'Distance',
    estimate: 'Estimate',
    updated: (d) => 'Checked ' + d,
    notAQuote: 'These are measured figures, not an offer or a quote.',
  },
  units: {
    'index-eu27-100': 'index, EU average = 100',
    'ratio-us-1': 'ratio, United States = 1',
    'eur-month': 'euro per month',
    percent: 'percent',
  },
  basket: {
    A01: 'Actual individual consumption (goods and services households use, whoever pays)',
    A0101: 'Food and soft drinks',
    A0102: 'Alcohol and tobacco',
    A0103: 'Clothing and shoes',
    A0104: 'Housing, water and energy',
    A0105: 'Furniture and household goods',
    A0106: 'Health',
    A0107: 'Transport',
    A0108: 'Information and communication (devices, phone, internet)',
    A0109: 'Recreation, sport and culture',
    A0110: 'Education',
    A0111: 'Restaurants and accommodation',
    A0112: 'Other goods and services',
    GDP: 'Whole economy price level',
    PRICE_LEVEL: 'Whole economy price level',
  },
  salary: {
    grossMonthly: 'Average gross monthly pay',
    netMonthly: 'Average net monthly pay',
    minimumWageMonthly: 'Statutory monthly minimum wage',
    taxWedge: 'Taken in tax and contributions',
  },
  col: {
    heading: ({ kwHeading }) => kwHeading,
    // The gap to the reference in the title, with the data year when the
    // whole title still fits in 60 characters, and without it when not.
    // The gap to the reference basket is the answer a searcher is after.
    gap: (g) => (g.ref === 'eu'
      ? (g.pct === 0 ? 'level with EU average' : Math.abs(g.pct) + '% ' + (g.pct > 0 ? 'above' : 'below') + ' EU average')
      : (g.pct === 0 ? 'level with US prices' : Math.abs(g.pct) + '% ' + (g.pct > 0 ? 'above' : 'below') + ' US prices')),
    title: (h, g) => {
      if (!g) return h + ': what the price level actually says';
      const short = h + ': ' + PACK.col.gap(g);
      const long = short + ' (' + g.year + ')';
      return long.length <= 60 ? long : short;
    },
    h1: (h) => h,
    description: ({ c, named, value, year, ref, pct }) => {
      if (typeof pct !== 'number') return 'What ' + c + ' costs, measured rather than estimated: the price level is ' + value + ', recorded for ' + year + ', with the category breakdown and the source behind every figure.';
      const who = named || c;
      const gap = ref === 'eu'
        ? (pct === 0 ? 'level with the EU average' : Math.abs(pct) + '% ' + (pct > 0 ? 'above' : 'below') + ' the EU average')
        : (pct === 0 ? 'level with US prices' : Math.abs(pct) + '% ' + (pct > 0 ? 'above' : 'below') + ' US prices');
      const scale = ref === 'eu' ? 'EU = 100' : 'US = 1';
      return 'Prices in ' + who + ' are ' + gap + ': price level ' + value + ' (' + scale + ') for ' + year + ', with the official source behind every figure.';
    },
    answerIndex: ({ c, value, diff, year }) => diff === 0
      ? c + ' sits exactly on the European Union average: its price level is ' + value + ' where the average is 100, measured for ' + year + '.'
      : c + ' is ' + Math.abs(diff) + ' percent ' + (diff > 0 ? 'more' : 'less') + ' expensive than the European Union average: the price level there is ' + value + ' where the average is 100, measured for ' + year + ' by Eurostat.',
    answerRatio: ({ c, value, pct, year }) => c + ' is roughly ' + Math.abs(pct) + ' percent ' + (pct > 0 ? 'more' : 'less') + ' expensive than the United States: its price level is ' + value + ' with the United States at 1, measured for ' + year + ' from World Bank data.',
    extremes: ({ cheap, dear }) => 'The spread inside the basket is wider than the headline suggests. ' + dear.label + ' is the most expensive category at ' + dear.value + ', and ' + cheap.label + ' the least at ' + cheap.value + '.',
    inflation: ({ c, pct, year, drift }) => Math.abs(pct) < 1
      ? c + ': prices were close to flat over the year to ' + year + ', changing by ' + pct + ' percent.'
      : c + ': prices rose ' + pct + ' percent over the year to ' + year + (drift === false ? '.' : ', so the figures above will have drifted a little since they were recorded.'),
    deflation: ({ c, pct, year }) => c + ': prices fell ' + Math.abs(pct) + ' percent over the year to ' + year + ', which is unusual and worth reading alongside the headline.',
    noInflation: ({ c }) => 'No annual inflation series covers ' + c + ' in this source, so there is no way to say from here how far the figure has drifted since it was recorded.',
    coverage: {
      'full-basket': 'Twelve spending categories are published for this country, so the breakdown below is measured rather than inferred from the headline.',
      'headline-only': 'Only the headline price level is published for this country. The twelve category breakdown exists for the European Union members and not for this one, and nothing here fills that gap with an estimate.',
      'ratio-only': 'This country is covered by the World Bank ratio rather than by the European price level index. It is a coarser measure on a different scale, and it cannot be compared with a figure quoted on the European index.',
    },
    rank: ({ c, rank, of }) => c + ' is the ' + (rank === 1 ? '' : ordinal(rank) + ' ') + 'cheapest of the ' + of + ' countries this source measures on the same scale, which places it in the ' + (rank * 2 <= of ? 'cheaper' : 'dearer') + ' half of that group.',
    neighbours: ({ cheaper, cheaperValue, dearer, dearerValue, rank, of }) => 'On the same scale it sits between ' + cheaper + ' at ' + cheaperValue + ' and ' + dearer + ' at ' + dearerValue + ', which is the company that a rank of ' + rank + ' out of ' + of + ' puts it in.',
    neighboursCheapest: ({ dearer, dearerValue, of }) => 'Nothing measured on this scale is cheaper. The next country up is ' + dearer + ' at ' + dearerValue + ', out of ' + of + ' measured the same way.',
    neighboursDearest: ({ cheaper, cheaperValue, of }) => 'Nothing measured on this scale is more expensive. The next country down is ' + cheaper + ' at ' + cheaperValue + ', out of ' + of + ' measured the same way.',
    caution: 'A price level is not a budget. It compares a standard basket between countries and takes no account of what you earn, of the difference between the capital and a small town, or of what a newcomer pays for rent as opposed to what a sitting tenant pays. Read it as a starting point for a comparison, not as a figure to plan around.',
    comparableWith: (n) => 'Directly comparable with ' + n + ' other countries measured on the same scale.',
    faq: ({ c, value, unit, year }) => [
      { q: c + ': is it an expensive country to live in?', a: 'Measured against the reference this figure uses, the price level is ' + value + ' for ' + year + '. That is the whole answer this page can give honestly, because a price level says what a basket costs and not what your life costs.' },
      { q: 'What year is this figure from?', a: 'It describes ' + year + ', the latest year in the source when we last read it. Price level statistics are annual and the latest year can still be revised, so read it as a figure for ' + year + ', not for today.' },
      { q: 'Can I compare this with another country here?', a: 'Only with countries measured on the same scale. This one is quoted as ' + unit + ', and a country quoted on the other scale is not comparable with it without a conversion nobody has measured.' },
    ],
  },
  salaryPage: {
    heading: ({ kwHeading }) => kwHeading,
    title: (h, { minimum = false } = {}) => h + (minimum ? ': gross, net and the minimum wage' : ': gross and net pay'),
    h1: (h) => h,
    description: ({ c, net, year, minimum = false }) => 'What ' + c + ' pays, from the official European earnings series: net pay averages ' + net + ' euro a month for ' + year + ', shown next to gross pay' + (minimum ? ' and the statutory minimum' : '') + '.',
    answer: ({ c, net, gross, year }) => c + ' pays ' + gross + ' euro a month on average before tax and ' + net + ' euro after, measured for ' + year + '. Both figures describe a single person without children on the average wage, which is the case the source publishes.',
    answerNetOnly: ({ c, net, year }) => c + ' pays ' + net + ' euro a month net on average, measured for ' + year + '.',
    wedge: ({ c, pct }) => c + ' takes about ' + pct + ' percent of a gross wage in income tax and social contributions, which is the gap between the two figures above rather than a rate anybody is charged.',
    minimumWage: ({ value, year }) => 'The statutory minimum wage is ' + value + ' euro a month for ' + year + '.',
    noMinimumWage: ({ c }) => c + ' has no statutory minimum wage set in law. Pay floors there are set by collective agreement per sector, so there is no single national number to quote.',
    rank: ({ c, rank, of, median }) => c + ' ranks ' + rank + ' of ' + of + ' countries in the series on net pay, where the middle country is at ' + median + ' euro a month.',
    purchasingPower: ({ c, level, unit, year }) => 'Pay only means something next to prices. The same source puts the price level in ' + c + ' at ' + level + ' on the ' + unit + ' for ' + year + ', so a wage that looks high or low against its neighbours may not be once the cost of the basket is put beside it.',
    neighbours: ({ c, above, aboveValue, below, belowValue }) => 'On the same series ' + c + ' sits between ' + above + ' at ' + aboveValue + ' and ' + below + ' at ' + belowValue + ', which is what a rank on its own does not tell you.',
    neighboursEnd: ({ c, other, otherValue, end }) => end === 'top' ? c + ' is at the top of this series, with ' + other + ' at ' + otherValue + ' directly below it.' : c + ' is at the bottom of this series, with ' + other + ' at ' + otherValue + ' directly above it.',
    vsMedian: ({ c, pct, above, median, of }) => 'That puts ' + c + ' about ' + pct + ' percent ' + (above ? 'above' : 'below') + ' the median of these ' + of + ' countries, which is ' + median + ' a month.',
    caution: 'An average is not a typical salary. It is pulled upward by high earners, it says nothing about any particular job, and it is worth reading next to the cost of living rather than on its own.',
    faq: ({ c, net, year }) => [
      { q: 'Is this before or after tax?', a: 'Both are shown. Gross is before income tax and social contributions, net is after, and the difference between them is the wedge figure on this page.' },
      { q: 'Does this mean I would earn ' + net + ' euro a month in ' + c + '?', a: 'No. This is the average for a single person on the average wage in ' + year + '. What any individual earns depends on the occupation, the sector, the region and the employer, none of which this series splits out.' },
    ],
  },
  ranking: {
    title: (name, n) => name + ': ' + n + ' ranked by price level',
    h1: (name) => name,
    description: ({ name, top, n, year }) => name + ': ' + top + '. Eurostat price levels of ' + n + ' countries for ' + year + ', EU average = 100.',
    answer: ({ first, firstValue, n, year, unit }) => first + ' comes top of this list at ' + firstValue + ', out of ' + n + ' countries measured on the same scale for ' + year + ' by Eurostat. The measure is a price level quoted as ' + unit + '.',
    method: ({ measure, unit, n, claims }) => 'The list sorts on one measure, ' + measure + ', quoted as ' + unit + ', and it covers ' + n + ' of the roughly ' + claims + ' countries it claims. Nothing is blended: a list that mixed two price measures on two scales would be ordering two different things and would put currency regimes at the top rather than cheap countries.',
    caution: 'A price level is not a cost of living for a person. It compares a standard basket across countries and takes no account of what you earn, where you live inside the country, or what you actually buy.',
    faq: ({ n, unit }) => [
      { q: 'Why are some countries missing?', a: 'Because they are not measured on this scale. ' + n + ' countries carry a value for this measure, and adding a country from the other scale would break the ordering rather than extend it.' },
      { q: 'What does the number mean?', a: 'It is a price level quoted as ' + unit + '. A country at twice another country is roughly twice as expensive for the same standard basket.' },
    ],
  },
  tool: {
    title: (name) => name + ': built on measured data',
    h1: (name) => name,
    description: ({ name, sources }) => name + ' from Livdar, computed against ' + sources + ' rather than crowd submitted figures, with every input and assumption shown.',
    // Snippets for tools whose generic one would promise too much (see toolModel).
    // The two country filters: what the form asks for and what it searches.
    filter: {
      title: ({ name, n }) => { const q = name + ' quiz: ' + n + ' countries'; return (q + ' by price and climate').length <= 62 ? q + ' by price and climate' : q; },
      description: ({ n, src }) => 'Set a price level and the number of mild months you want and see which of ' + n + ' countries fit. ' + src + ' prices and NASA climate averages, not opinions.',
      intro: ({ n, src }) => 'Set the highest price level you accept and how many comfortable months a year you want. The tool lists which of ' + n + ' countries fit, on ' + src + ' price levels and NASA POWER climate averages, with average net pay where Eurostat publishes it.',
    },
    meta: {
      // The page compares what an amount buys in two countries on national price
      // levels (Eurostat index). It is an indicative trip budget, not city prices.
      'travel-budget': {
        title: () => 'Travel budget calculator: what your money buys abroad',
        description: ({ year, unit }) => 'An indicative holiday budget: what an amount buys in another country, estimated from national price levels (' + (unit === 'ratio-us-1' ? 'Eurostat and World Bank' : 'Eurostat' + (year ? ', ' + year : '')) + '), not city prices.',
      },
      // Price data exists for countries only, not for cities, and the page has
      // no inputs: a table of national price levels and one worked example.
      'city-comparison': {
        title: ({ name }) => name + ': national price levels, not city prices',
        description: ({ year }) => 'Livdar holds no city price data. This page shows national price levels (Eurostat' + (year ? ', ' + year : '') + ') and a worked country comparison instead of city prices.',
      },
    },
    intro: ({ name, sources }) => name + ' here is computed against ' + sources + '. The inputs are shown, the assumptions are written down, and the result is a range rather than a single number wherever the underlying data supports only a range.',
    method: ({ sources }) => 'The method is not a secret and not a model anybody has to trust. The tool reads the published values from ' + sources + ', applies the arithmetic the page describes, and shows the year of every value it used, so a reader who disagrees with the answer can see exactly which number they disagree with.',
    exampleCompare: ({ a, b, pct, year }) => 'Worked example: ' + a + ' against ' + b + '. The same standard basket costs about ' + Math.abs(pct) + ' percent ' + (pct > 0 ? 'more' : 'less') + ' in the first, on the ' + year + ' figures.',
    exampleSalary: ({ c, gross, net, pct, year }) => 'Worked example: ' + c + ' in ' + year + '. Gross pay of ' + gross + ' euro a month leaves ' + net + ' euro after tax and contributions, a gap of ' + pct + ' percent.',
    exampleRange: ({ low, high }) => 'Worked example: a two bedroom home moved five hundred kilometres comes out between ' + low + ' and ' + high + ' euro, and the tool says which assumptions produced each end of that range.',
    exampleMatch: ({ total, kept }) => 'Worked example: of ' + total + ' countries in the store, ' + kept + ' come in under the European Union average price level. That is the kind of filter the matcher applies, and it never returns a country the source does not cover.',
    refresh: ({ sources, year }) => 'The figures behind this tool describe ' + year + ' and they change when ' + sources + ' publishes, not when this page is edited. That is why the year appears next to every value rather than in the small print: a tool whose data is a year old and says so is more useful than one that looks current and is not.',
    inputs: 'What it asks for',
    covers: ({ n }) => 'It covers ' + n + ' countries, which is exactly the set the source measures and no more.',
    coversLeft: ({ n, left }) => 'It covers ' + n + ' countries and territories. For ' + left + ' more there is no reliable figure, so they are left out.',
    limits: 'What it will not do',
    limitsText: 'It will not invent a figure for a country the source does not cover, it will not convert between two measures that were never measured on the same scale, and it will not present an estimate as a quote.',
    faq: ({ name, sources }) => [
      { q: 'Where do the numbers come from?', a: name + ' computes against ' + sources + '. Every figure it uses carries the institution that published it and the year it describes.' },
      { q: 'Is the result a quote?', a: 'No. It is an estimate from published statistics, and it says which statistics and for which year. Anything binding has to come from whoever is going to charge you.' },
    ],
  },
  bestTime: {
    h1From: ({ c }) => 'Best time to visit ' + c,
    title: (h, months) => (months ? h + ': ' + months : h),
    h1: (h) => h,
    description: ({ c, months, cities }) => 'When to go to ' + c + ': ' + months + ' score best across ' + cities + ' cities, with the month by month figures and the places where the country disagrees with itself.',
    answer: ({ c, to, months, cities, period }) => CAP(months) + ' are the best months to visit ' + c + ', on the average weather of ' + period + ' in ' + cities + ' cities (NASA POWER). That is an average of real places, because no figure for the whole country exists.',
    answerOneCity: ({ c, city, months, period }) => 'One city in ' + c + ' carries climate normals here, ' + city + ', and on the ' + period + ' figures its best months are ' + months + '. Read it as an answer for ' + city + ' rather than for every part of the country.',
    unanimous: ({ month, cities }) => 'All ' + cities + ' cities put ' + month + ' among their own best months, so this is one of the rare countries where the answer holds wherever you go.',
    agreement: ({ month, pct, cities }) => pct + ' percent of the ' + cities + ' cities rank ' + month + ' among their own best four. The rest do not, which is the first sign that this is not one climate.',
    divided: ({ c, month, spread, warm, cool }) => 'The widest disagreement is ' + month + ', where the cities sit ' + spread + ' points apart: ' + warm + ' scores best and ' + cool + ' worst in the same month. A single best time for ' + c + ' hides that gap, and for part of the country it would be the wrong answer.',
    notDivided: ({ c }) => 'The cities in ' + c + ' stay close to one another all year, so one answer for the country is honest here rather than a simplification.',
    worst: ({ months, reason }) => 'The months to avoid are ' + months + ', and what decides it is ' + reason + '.',
    numbers: ({ month, temp, rain, lowCity, low, highCity, high }) => 'The numbers behind that: ' + month + ' averages ' + temp + ' degrees across the cities, from ' + lowCity + ' at ' + low + ' to ' + highCity + ' at ' + high + ', and brings about ' + rain + ' mm of rain.',
    numbersOneCity: ({ month, city, temp, rain }) => 'The numbers behind that: ' + month + ' in ' + city + ' averages ' + temp + ' degrees and brings about ' + rain + ' mm of rain.',
    reasons: { cold: 'the cold', hot: 'the heat', rain: 'the rain', humidity: 'the humidity', 'nothing much': 'nothing in particular' },
    manyCities: ({ n }) => 'all ' + n + ' of the country in our data, each counted once',
    method: ({ period, cityList }) => 'Each month is scored on its mean temperature, its rainfall and its humidity, taken from the provider twenty year normals for ' + period + '. The cities are ' + cityList + '. The comfort bands and the penalties are fixed and published, so a reader who disagrees with the ranking can see exactly which part of it they disagree with.',
    notTypicalDay: 'The source publishes a monthly mean and, separately, the highest and lowest values it recorded in twenty years. Those extremes are not a typical afternoon or a typical night, so nothing here is quoted as one. This page does not say what the daytime high usually is, because this source cannot say it.',
    caution: 'Normals are not a forecast. They describe what twenty years averaged to, and any single year can sit well outside them. They also describe a model grid cell of roughly fifty kilometres rather than a weather station, so a coastal city and the sea beside it share one figure.',
    table: { best: 'Best months', month: 'Month', score: 'Score', temp: 'Mean temperature', rain: 'Rainfall', spread: 'Spread between cities' },
    faq: ({ c, months, period, cities, worst }) => [
      { q: 'When is the best time to visit ' + c + '?', a: months + ', on the ' + period + ' normals averaged across ' + cities + ' cities. The month by month scores are on this page, so the ranking can be checked rather than taken on trust.' },
      { q: 'Which month should be avoided?', a: worst + ' scores lowest across the same cities. That is an average: a country whose cities disagree will have somewhere that is pleasant in its worst month.' },
      { q: 'Is this a forecast?', a: 'No. These are twenty year normals for ' + period + '. They say what the month has usually been, not what it will be, and a single year can differ a great deal.' },
    ],
  },
  toolTables: {
    rentCaption: 'What a monthly income leaves for rent',
    rentIncome: 'Monthly income',
    rentAt30: 'At 30 percent',
    rentAt35: 'At 35 percent',
    exampleRent: ({ income, at30, at35 }) => 'On ' + income + ' a month, in whatever currency you are paid, the thirty percent rule leaves ' + at30 + ' for rent and the thirty five percent ceiling leaves ' + at35 + '. Both are the same proportion in every country, which is why no currency is named.',
    stayCaption: ({ city }) => 'The districts of ' + city + ', by distance from the centre',
    exampleStay: ({ city, count, central, km }) => city + ' is held here as ' + count + ' districts, ' + central + ' of them within ' + km + ' km of the centre, and the tool orders them by that distance or by the distance from whichever one you name as your anchor.',
  },
  areas: {
    h1: ({ city }) => 'Where to stay in ' + city,
    title: ({ city }) => 'Where to stay in ' + city + ': the districts, measured from the centre',
    description: ({ city, count, central, km, top }) => 'The ' + count + ' districts of ' + city + ' by distance from the centre: ' + top + '. ' + central + ' lie within ' + km + ' km. Each with its direction and residents.',
    answer: ({ city, count, central, km, nearest, nearestKm, span, farthest }) => 'This page names ' + count + ' districts of ' + city + ', and ' + central + ' of them lie within ' + km + ' km of the centre. The closest is ' + nearest + ', ' + nearestKm + ' km away. The furthest is ' + farthest + ', at ' + span + ' km.',
    centralList: ({ names, km }) => 'Within ' + km + ' km of the centre, at most about an hour on foot: ' + names + '.',
    outerList: ({ names, from, to }) => 'Further out, ' + (from === to ? 'about ' + from : 'between ' + from + ' and ' + to) + ' km from the centre: ' + names + '.',
    biggest: ({ name, people }) => 'The largest by population is ' + name + ', with about ' + people + ' residents.',
    leaning: ({ compass, n, count }) => 'Of the ' + count + ' places, ' + n + ' lie ' + compass + ' of the centre.',
    compass: { north: 'north', 'north east': 'north east', east: 'east', 'south east': 'south east', south: 'south', 'south west': 'south west', west: 'west', 'north west': 'north west' },
    method: ({ city, count, maxKm }) => 'Each place here is recorded in GeoNames below city level, lies within ' + maxKm + ' km of the centre and belongs to ' + city + ' by its administrative code. ' + count + ' qualified; neighbouring towns are left out. The centre is the point GeoNames gives for the city, and distances are in a straight line.',
    caution: 'This says where the districts are, not which one is better. Coverage below city level is uneven between countries, so there may be districts this page cannot name. No rent, noise or safety figures exist in this programme yet, and none are implied here.',
    table: { district: 'District', distance: 'From the centre', direction: 'Direction', population: 'Residents', unknown: 'not recorded' },
    facts: { districts: 'Districts named', central: 'Close to the centre', span: 'Furthest out', largest: 'Largest by population' },
    faq: ({ city, count, central, km, nearest, nearestKm, none }) => [
      { q: 'Which part of ' + city + ' is most central?', a: nearest + ', ' + nearestKm + ' km from the centre point, is the closest of the ' + count + ' districts named here' + (none ? '; the source records none nearer.' : '.') + ' ' + central + ' of them are within ' + km + ' km. The table has every distance.' },
      { q: 'Does this say which district is best?', a: 'No. It says where each one is and how big it is. Rent, noise and safety are what would decide better, and this programme has no measured source for any of them yet.' },
      { q: 'Are these all the districts of ' + city + '?', a: 'Not necessarily. The places come from a global gazetteer whose coverage below city level differs from country to country, so this is what can be named with a source behind it rather than a complete list.' },
    ],
  },
  rent: {
    h1: ({ c, year }) => 'Rent increases in ' + c + ' in ' + year,
    title: ({ c, year }) => 'Rent increases in ' + c + ', ' + year + ': the published index and where it ranks',
    description: ({ c, change, above, year }) => 'Rents paid in ' + c + ' rose ' + change + ' percent over the year to ' + year + ' and stand ' + above + ' percent above their 2015 level, with thirty six countries ranked beside it.',
    answer: ({ c, change, above, year }) => 'Rents paid in ' + c + ' rose ' + change + ' percent in the year to ' + year + '. On the same index they now stand ' + above + ' percent above where they were in 2015, which is the base the series is built on.',
    rank: ({ c, rank, of, faster, slower }) => 'That puts ' + c + ' ' + rank + ' of the ' + of + ' countries this series covers, counting from the fastest. ' + faster + ' rose faster and ' + slower + ' rose more slowly.',
    extremes: ({ fastest, fastestPct, slowest, slowestPct, median, medianPct }) => 'The fastest in the set is ' + fastest + ' at ' + fastestPct + ' percent, which is an inflation figure rather than a housing one and is worth reading as the outlier it is. The slowest is ' + slowest + ' at ' + slowestPct + ', and the middle country is ' + median + ' at ' + medianPct + '.',
    method: ({ c, year }) => 'The figures are the harmonised index of consumer prices for actual rentals for housing, published for ' + c + ' with 2015 as 100, read at ' + year + '. It measures the rents households actually pay, which includes sitting tenancies, and it is the same definition in every country in the table.',
    caution: 'This is a movement and not a price. Eurostat publishes no rent level in euros for any of these countries, and the housing price index that exists instead bundles rent with water and energy and cannot be split, so nothing here says what a flat costs. Nothing here is below the country either: a national figure says little about one city, and asking rents on a marketplace are advertised prices rather than rents paid.',
    table: { country: 'Country', change: 'Change over the year', index: 'Index, 2015 = 100', year: 'Year' },
    facts: { change: 'Change over the year', above: 'Above the 2015 level', rank: 'Rank, fastest first', source: 'Series' },
    faq: ({ c, change, above, rank, of, year }) => [
      { q: 'How much did rents rise in ' + c + '?', a: 'By ' + change + ' percent in the year to ' + year + ', on the harmonised rent index. Over the whole period since 2015 they are ' + above + ' percent higher.' },
      { q: 'Is that a lot?', a: 'It is ' + rank + ' of ' + of + ' countries counting from the fastest, so the ranking in the table answers it better than the number alone. Half the set moved by more than the middle figure and half by less.' },
      { q: 'What does rent actually cost there?', a: 'This page cannot say. The published series is an index of how rents have moved, not a level in euros, and no comparable level exists for these countries. A figure invented to fill that gap would be the one thing worth less than leaving it out.' },
    ],
  },
  sport: {
    activity: { running: 'Running', cycling: 'Cycling', hiking: 'Hiking', swimming: 'Swimming' },
    h1: ({ activity, city }) => activity + ' in ' + city,
    title: ({ activity, city }) => activity + ' in ' + city + ': the months the weather allows it',
    description: ({ activity, city, good, low, high }) => activity + ' in ' + city + ' month by month: ' + good + ' of the twelve sit in the ' + low + ' to ' + high + ' degree band this page uses, with the mean temperature, the rain and the wind behind each one.',
    answer: ({ activity, city, good, low, high, season }) => 'Of the twelve months measured over twenty years in ' + city + ', ' + good + ' fall inside the ' + low + ' to ' + high + ' degree band used here for ' + activity + '. The longest run of them is ' + season + '.',
    noneAnswer: ({ activity, city, low, high, hottest, hottestC }) => 'No month in ' + city + ' sits inside the ' + low + ' to ' + high + ' degree band this page uses for ' + activity + '. The mean runs to ' + hottestC + ' degrees in ' + hottest + ', which is the problem rather than the rain.',
    why: {
      running: ({ hardAbove }) => 'The band sits low because running makes its own heat: a mean above ' + hardAbove + ' degrees turns an easy hour into a hard one even in dry air, and the same month is comfortable for walking.',
      cycling: ({ hardAbove, windAbove }) => 'The band sits higher than for running because moving air does the cooling, and wind is the one thing that costs more on a bicycle than on foot: a mean above ' + windAbove + ' metres a second is a headwind half the time. Heat becomes the problem past ' + hardAbove + ' degrees.',
      hiking: ({ hardAbove }) => 'The band is wide because walking generates little heat and a long day outdoors is mostly about not being caught in the worst of it. Past ' + hardAbove + ' degrees the shade and the water carried stop being optional.',
      swimming: ({ low }) => 'The band is only about the air: below ' + low + ' degrees of monthly mean, getting out of the water is the unpleasant part. The water temperature is what would really decide it and this source does not hold it.',
    },
    hottest: ({ month, c }) => 'The warmest month is ' + month + ', at a mean of ' + c + ' degrees.',
    coldest: ({ month, c }) => 'The coldest is ' + month + ', at ' + c + '.',
    wettest: ({ month, mm, driest, driestMm }) => 'Rain is heaviest in ' + month + ', about ' + mm + ' mm across the month, and lightest in ' + driest + ' at ' + driestMm + ' mm.',
    windiest: ({ month, ms }) => 'The windiest month is ' + month + ', averaging ' + ms + ' metres a second.',
    windyMonths: ({ names, above }) => 'Above ' + above + ' metres a second, which is where a headwind starts to decide the route: ' + names + '.',
    method: ({ city, period, low, high }) => 'The figures are monthly means for ' + city + ' over ' + period + ', read from one satellite reanalysis cell. The ' + low + ' to ' + high + ' degree band is a stated convention rather than a measurement, and it is the only judgement on this page.',
    caution: 'This page says when, not where. It names no route, trail, pool, gym or club, because the dataset that holds those is not built here. There is no water temperature, no gradient and no surface in this source either, so a comfortable month is about the air and nothing else.',
    table: { month: 'Month', temp: 'Mean temperature', rain: 'Rain', wind: 'Wind', fit: 'In the band', yes: 'yes', no: 'no' },
    facts: { good: 'Months in the band', season: 'Longest run', hottest: 'Warmest month', band: 'Band used' },
    faq: ({ activity, city, good, season, low, high }) => [
      { q: 'When is the best time for ' + activity.toLowerCase() + ' in ' + city + '?', a: good > 0 ? 'The longest comfortable run is ' + season + ', on the ' + low + ' to ' + high + ' degree band this page states. The table gives every month, so a different band can be read off it.' : 'No month falls inside the band used here. The table gives every month so the least bad one can be picked deliberately.' },
      { q: 'Does this list routes?', a: 'No. It says which months are comfortable and nothing about where to go. Routes, trails and pools need a dataset this programme has not been able to build, and inventing a route list would be worse than leaving it out.' },
      { q: 'Where do the temperatures come from?', a: 'From monthly climate normals published by NASA POWER, averaged over twenty years and read at one grid cell for the city. They are means for the whole day and month, not daytime highs.' },
    ],
  },
  holidays: {
    h1: ({ c, year }) => c + ': public holidays in ' + year,
    title: ({ c, year }) => c + ': public holidays in ' + year + ', and which ones fall where',
    description: ({ c, year, n, everywhere }) => 'The ' + n + ' public holidays in ' + c + ' for ' + year + ', ' + (everywhere === n ? 'all' : everywhere + ' of them') + ' kept across the whole country, each with its date, the day of the week it lands on and where it applies.',
    answer: ({ c, year, everywhere, regional }) => c + ' keeps ' + everywhere + ' public holidays throughout the country in ' + year + ', and a further ' + regional + ' that apply only in named regions. The difference matters: the second group is a working day for most of the country.',
    onlyEverywhere: ({ c, year, everywhere }) => c + ' keeps ' + everywhere + ' public holidays in ' + year + ' and every one of them applies across the whole country, with no regional days on top.',
    weekend: ({ year, lost, everywhere, names }) => lost + ' of the ' + everywhere + ' fall on a Saturday or a Sunday in ' + year + ': ' + names + '. Whether you get another day off in return depends on the law of the country and on your contract.',
    weekendOne: ({ year, everywhere, names }) => 'One of the ' + everywhere + ' falls on a weekend in ' + year + ', ' + names + '. Whether you get another day off in return depends on the law of the country and on your contract.',
    noWeekend: ({ year }) => 'Not one of them falls on a weekend in ' + year + ', which is as good as this calendar gets.',
    longWeekend: ({ n, names }) => n + ' land on a Monday or a Friday and make a long weekend without spending a day of leave: ' + names + '.',
    longWeekendOne: ({ names }) => 'One of them lands on a Monday or a Friday and makes a long weekend without spending a day of leave: ' + names + '.',
    noLongWeekend: () => 'None of them lands on a Monday or a Friday, so none of them makes a long weekend on its own.',
    regionalList: ({ n, regions, names }) => 'The ' + n + ' regional days are kept in ' + regions + ' regions between them, and include ' + names + '. Whether any of them applies depends on where in the country you are, not on which company you work for.',
    busiest: ({ month, n }) => month + ' carries ' + n + ' of them, more than any other month of the year.',
    nextYear: ({ year }) => 'The same source already carries ' + year + ', so next year dates are known rather than guessed.',
    methodOfficial: ({ authority }) => 'The dates are read from the official text itself: ' + authority + '. Days are named in this language where the text or the source has that name and in English otherwise.',
    officialDay: ({ authority }) => 'On this page, a day the aggregation does not carry yet was added from the official text: ' + authority + '.',
    method: ({ c }) => 'The dates come from an openly licensed aggregation of official national publications. A day is counted here only when it is a public holiday: a day an employer may grant rather than a day the country stops is left out. Days are named in this language where the source has that name and in English otherwise. Whether a day applies everywhere is read from whether the source attaches any region to it, not from which parliament passed it, because in ' + c + ' as in several countries here the two answers differ.',
    caution: 'A public holiday is not a promise that everything is shut, and it is not the same thing as a day off work in every contract. Dates more than a year or two ahead can still move, because some of them are fixed by decree each year rather than by the calendar.',
    table: { date: 'Date', day: 'Day', name: 'Holiday', where: 'Where it applies', everywhere: 'the whole country' },
    days: { monday: 'Monday', tuesday: 'Tuesday', wednesday: 'Wednesday', thursday: 'Thursday', friday: 'Friday', saturday: 'Saturday', sunday: 'Sunday' },
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    facts: { everywhere: 'Kept everywhere', regional: 'Regional only', weekend: 'On a weekend', longWeekend: 'Make a long weekend' },
    regionH1: ({ r, year }) => r + ': public holidays in ' + year,
    regionTitle: ({ r, year }) => r + ': public holidays in ' + year + ', and how many beyond the national ones',
    regionDescription: ({ r, year, applies, extra }) => 'The ' + applies + ' public holidays kept in ' + r + ' in ' + year + ', ' + (extra ? extra + ' of them on top of the ones kept nationwide' : 'the same list kept nationwide') + ', each with its date and the day it falls on.',
    regionAnswer: ({ r, year, applies, countryDays, extra, names }) => extra
      ? r + ' keeps ' + applies + ' public holidays in ' + year + ', which is ' + extra + ' more than the ' + countryDays + ' the whole country keeps. The extra ones are ' + names + '.'
      : r + ' keeps the same ' + applies + ' public holidays as the rest of the country in ' + year + ', with none of its own on top.',
    regionRank: ({ r, rank, of, most, mostDays, fewest, fewestDays }) => 'Of the ' + of + ' regions, ' + r + ' comes ' + rank + '. ' + most + ' has the most at ' + mostDays + ' and ' + fewest + ' the fewest at ' + fewestDays + '.',
    regionSameAs: ({ names }) => 'Exactly the same list is kept in ' + names + ', so moving between them changes nothing about the calendar.',
    regionUnique: ({ r }) => 'No other region in the country keeps exactly this list, so ' + r + ' is the only place with this combination.',
    regionStretch: ({ days, from, to }) => 'The longest stretch without one runs ' + days + ' days, from the holiday ' + from + ' to the next one ' + to + '. That is the part of the year worth booking leave in rather than waiting for a day off.',
    regionEmptyMonths: ({ n, names, nForm }) => (n === 1 ? 'One month has none at all: ' + names + '.' : n + ' months have none at all: ' + names + '.'),
    regionInsideOne: () => 'One further day is kept in one place inside the region rather than across it, so it is not counted here.',
    regionInside: ({ n }) => n + ' further days are kept in individual places inside the region rather than across it, so they are not counted here.',
    regionFaq: ({ r, year, applies, extra }) => [
      { q: 'How many public holidays does ' + r + ' have in ' + year + '?', a: applies + ' in total' + (extra ? ', which is ' + extra + ' more than the whole country keeps' : ', the same as nationwide') + '. The dated list is on this page.' },
      { q: 'Why does this differ from the national list?', a: 'Because the days are not all set nationally. Some are set by the region, and which ones apply depends on where you are rather than who you work for.' },
    ],
    faq: ({ c, year, everywhere, regional }) => [
      { q: 'How many public holidays does ' + c + ' have in ' + year + '?', a: everywhere + ' apply across the whole country' + (regional ? ', and ' + regional + ' more apply only in particular regions' : '') + '. The dated list is on this page, so the count can be checked rather than taken on trust.' },
      { q: 'Are the shops shut on all of them?', a: 'That is a separate question and this page does not answer it. Opening hours on a public holiday are set locally and by trade, and no measured source for them exists here.' },
      { q: 'Can these dates change?', a: 'The fixed ones do not. The movable ones follow Easter and are as certain as the calendar, and a few are set by decree each year, which is why this page states the year it is describing.' },
    ],
  },

  // Weather in one city, month by month. The source publishes a monthly mean
  // and, separately, the highest and lowest value in twenty years, so this page
  // may state a monthly average and may never state a typical afternoon high.
  // The caveat sentence is the best time pack's, because it is the same caveat
  // about the same numbers and two wordings of it would be two claims.
  cityWeather: {
    h1: ({ city }) => 'Weather in ' + city + ', month by month',
    title: ({ city }) => 'Weather in ' + city + ': month by month averages',
    description: ({ city, warm, warmT, cool, coolT }) => city + ' through the year: ' + warm + ' averages ' + warmT + ' degrees, ' + cool + ' ' + coolT + ', on twenty year normals, with every month and its rainfall.',
    answer: ({ city, period, warm, warmT, cool, coolT, swing }) => 'Across the ' + period + ' normals, the warmest month in ' + city + ' is ' + warm + ' at ' + warmT + ' degrees and the coldest is ' + cool + ' at ' + coolT + ', a swing of ' + swing + ' degrees over the year. Those are monthly averages for the model cell the city sits in, not readings from a weather station in it.',
    rain: ({ city, wet, wetMm, dry, dryMm, year }) => 'Rain is heaviest in ' + wet + ', about ' + wetMm + ' mm, and lightest in ' + dry + ' at roughly ' + dryMm + ' mm. Over a full year the cell above ' + city + ' collects around ' + year + ' mm.',
    mild: ({ months, lo, hi }) => 'The months whose average sits between ' + lo + ' and ' + hi + ' degrees are ' + months + '. That band is this page\'s own definition of mild and is stated so you can disagree with it rather than guess at it.',
    mildNone: ({ city, lo, hi }) => 'No month in ' + city + ' averages between ' + lo + ' and ' + hi + ' degrees, so the year does not pass through what this page calls mild at all.',
    humid: ({ city, rhMonth, rh, windMonth, wind }) => 'Humidity peaks in ' + rhMonth + ' at ' + rh + ' percent, and the windiest month is ' + windMonth + ' at ' + wind + ' metres per second. Both are monthly means from the same twenty year series as the temperatures.',
    method: ({ city, period, lat, lon }) => 'Every figure here comes from one NASA POWER grid cell, at ' + lat + ', ' + lon + ', covering ' + city + ' on the ' + period + ' climatology. One cell, one period and one provider for every month, which is what makes the twelve rows comparable with each other.',
    season: ({ months, share }) => 'Rainfall is not spread evenly: ' + share + ' per cent of the year total falls in ' + months + '.',
    freeze: ({ n, months }) => (n === 1 ? 'One month averages below freezing: ' : n + ' months average below freezing: ') + months + '.',
    heat: ({ n, months }) => (n === 1 ? 'One month averages 28 degrees or more: ' : n + ' months average 28 degrees or more: ') + months + '.',
    table: { month: 'Month', temp: 'Mean temperature', rain: 'Rainfall', humidity: 'Humidity' },
    facts: { warmest: 'Warmest month', coldest: 'Coldest month', wettest: 'Wettest month', driest: 'Driest month' },
    faq: ({ city, warm, cool, wet, period }) => [
      { q: 'What is the warmest month in ' + city + '?', a: warm + ', on the ' + period + ' monthly averages.' },
      { q: 'What is the coldest month in ' + city + '?', a: cool + ', on the same twenty year series.' },
      { q: 'When does it rain most in ' + city + '?', a: wet + ' carries the highest monthly total in the ' + period + ' normals.' },
    ],
  },
};

export default PACK;
