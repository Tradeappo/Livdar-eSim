// LIVDAR Tools: the registry.
//
// One entry per tool. Everything a tool page prints that is not computed lives
// here: the title, the description, the explanation, the method, the limits,
// the sources and where the tool leads inside LIVDAR. Routes, the hub, the
// sitemap entries, structured data and the tests all read this one list, so a
// tool cannot exist in one of them and be missing from another.
//
// Adding a tool: add an entry, add its calculator in lib/toolkit/calc/, add
// its interactive component in components/toolkit/tools/ and register it in
// components/toolkit/ToolIsland.jsx. Nothing else changes.
//
// The section is served at /en/toolkit/. It does not use /en/tools/, which
// belongs to the Atlas: that path is routed to the livdar-atlas Worker on
// livdar.com and its Atlas tools are already published and indexed there.

export const TOOLKIT_LOCALE = 'en';
export const TOOLKIT_SEGMENT = 'toolkit';
export const TOOLKIT_BASE = `/${TOOLKIT_LOCALE}/${TOOLKIT_SEGMENT}/`;
export const toolPath = (slug) => `${TOOLKIT_BASE}${slug}/`;

// The Toolkit hubs live in production, one per language. They are built and served by
// the livdar-toolkit Worker (the front Worker routes /<lang>/toolkit/ to it), not by
// this Next build, which still builds only the English hub above. Each language has its
// own sitemap there, /sitemap/<lang>-toolkit.xml. Listed here so the site footers, the
// sitemap index and robots.txt link every published hub and sitemap rather than English
// only: Google had found the localized Toolkit pages only through sitemaps submitted by
// hand, and no page it crawls linked them. A language is added here only once its hub
// answers 200 on livdar.com.
export const PUBLISHED_TOOLKIT_HUBS = {
  en: 'Free tools',
  de: 'Kostenlose Rechner',
  es: 'Calculadoras gratis',
  fr: 'Calculateurs gratuits',
  it: 'Calcolatori gratuiti',
  pl: 'Darmowe kalkulatory',
  pt: 'Calculadoras grátis',
  ja: '無料計算ツール',
  ko: '무료 계산기',
  id: 'Kalkulator gratis',
};
// The hub a footer links: the page's own language when it has one, otherwise the English hub,
// so every footer carries one plain link into the Toolkit.
export const toolkitHubLocale = (locale) => (PUBLISHED_TOOLKIT_HUBS[locale] ? locale : TOOLKIT_LOCALE);
export const toolkitHubPath = (locale) => `/${toolkitHubLocale(locale)}/${TOOLKIT_SEGMENT}/`;
export const toolkitHubLabel = (locale) => PUBLISHED_TOOLKIT_HUBS[toolkitHubLocale(locale)];
// The localized Toolkit sitemaps served by livdar-toolkit (en-toolkit is generated here too).
export const EXTERNAL_TOOLKIT_SITEMAP_IDS = Object.keys(PUBLISHED_TOOLKIT_HUBS).filter((l) => l !== TOOLKIT_LOCALE).map((l) => `${l}-${TOOLKIT_SEGMENT}`);

// Content last reviewed. Shown on every page and in dateModified.
export const REVIEWED = '2026-12-15';

// Links into LIVDAR. Only routes that answer 200 on livdar.com and do what the
// label says (checked 2026-12-15). The buttons on the pages come
// from lib/tools-engine/ctas.js, which also has /plan and the Atlas. /compare is a QA route.
export const LIVDAR = {
  walkingTour: { href: '/walking-tour', label: 'Watch walking tours', note: 'Street-level walking tours of the cities in LIVDAR.' },
  discover: { href: '/discover', label: 'Explore cities', note: 'Browse cities, neighbourhoods and what is on in LIVDAR.' },
  places: { href: '/live-places', label: 'Discover places', note: 'Cafes, parks, museums and everyday places, mapped from OpenStreetMap.' },
  move: { href: '/live-move', label: 'Plan getting around', note: 'Airports, rail and metro stations and official line status.' },
  jobs: { href: '/live-jobs', label: 'Explore jobs and mobility', note: 'Live job listings by city, with where each job can be done.' },
  atlas: { href: '/en/atlas/', label: 'Open the LIVDAR Atlas', note: 'City data: cost of living, salaries, weather and holidays.' },
  movingCost: { href: '/en/tools/moving-cost-calculator/', label: 'Estimate moving costs', note: 'The Atlas moving cost calculator.' },
  travelBudget: { href: '/en/tools/travel-budget-calculator/', label: 'Estimate a travel budget', note: 'The Atlas travel budget calculator.' },
  rentAfford: { href: '/en/tools/how-much-rent-can-i-afford/', label: 'Check how much rent you can afford', note: 'The Atlas rent affordability calculator.' },
  colCompare: { href: '/en/tools/cost-of-living-comparison/', label: 'Compare the cost of living', note: 'The Atlas cost of living comparison.' },
};

export const CATEGORIES = {
  travel: 'Travel planning',
  relocation: 'Relocation and living',
  work: 'Remote work',
};

export const TOOLS = [
  {
    slug: 'schengen-calculator',
    category: 'travel',
    name: 'Schengen 90/180 Calculator',
    title: 'Schengen Calculator: Count Your 90/180 Days | LIVDAR',
    description: 'Free Schengen 90/180 calculator. Add your stays, see the days used in any 180-day period, the last day you can stay and when days free up again.',
    h1: 'Schengen 90/180 day calculator',
    lead: 'Add the dates you entered and left the Schengen area. The calculator counts back 180 days from the date you choose and tells you how many of your 90 days are used, how long you can stay if you enter that day, and whether any past day went over the limit.',
    keywords: { primary: 'schengen calculator', secondary: ['schengen 90/180 calculator', 'schengen visa calculator', '90/180 rule calculator', 'how many days left in schengen'] },
    answer: 'Non-EU visitors may spend up to 90 days in any 180-day period in the 29 Schengen countries. To check a date, count every day you were in the area during that date and the 179 days before it, counting the entry and exit days as full days. If the count is 90 or less, the stay is within the rule.',
    method: [
      'The European Commission states the rule as "a maximum of 90 days within any 180-day period" and tells travellers to "count back 180 days from each day of your stay and ensure the total number does not exceed 90".',
      'The entry day and the exit day both count as days of stay. This is how the Council of the EU described the rule when Regulation (EU) No 610/2013 introduced it: "the date of entry shall be considered as the first day of stay" and "the date of exit shall be considered as the last day of stay".',
      'For the date you choose, the calculator counts the days of your stays that fall on that date or in the 179 days before it. Overlapping stays are merged so a day is never counted twice.',
      'To find how long you can stay, it adds days one at a time from the date you choose and stops on the first day that would take any 180-day period over 90. Every day of every stay you entered is also checked, so a past overstay is flagged.',
    ],
    limits: [
      'Only for short stays without a residence permit or long-stay (D) visa. Time spent under a residence permit or D visa is not counted under this rule and should not be entered.',
      'If your visa sticker authorises fewer than 90 days, that shorter limit applies. The Commission says not to use a 90/180 calculator in that case.',
      'Some countries have bilateral visa waiver agreements with individual Schengen states that can allow longer stays. They are not modelled here.',
      'Cyprus and Ireland are not part of the Schengen area, so days there do not belong in this calculator.',
      'The Entry/Exit System (EES) has been fully operational since 10 April 2026: it records the entries and exits of non-EU short-stay travellers electronically. The border guard and the EES record decide; this calculator is a planning aid.',
    ],
    sources: [
      { name: 'European Commission, short-stay calculator', url: 'https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/short-stay-calculator_en' },
      { name: 'European Commission, Schengen area (29 countries)', url: 'https://home-affairs.ec.europa.eu/policies/schengen/schengen-area_en' },
      { name: 'European Commission, border crossing and EES', url: 'https://home-affairs.ec.europa.eu/policies/schengen/border-crossing_en' },
      { name: 'Council of the EU press release 11300/13 on Regulation (EU) No 610/2013 (copy held by the Dutch Senate)', url: 'https://eerstekamer.nl/eu/documenteu/11300/13_council_adopts_technical/meta' },
    ],
    faq: [
      { q: 'Do the entry and exit days count as Schengen days?', a: 'Yes. Both the day you enter and the day you leave count as full days of stay, even if you arrive late in the evening or leave early in the morning.' },
      { q: 'Is the 180-day period fixed or rolling?', a: 'Rolling. For every day you are in the Schengen area, the 180-day period is that day and the 179 days before it. There is no fixed start date that resets.' },
      { q: 'Which countries are in the Schengen area?', a: 'Twenty-nine: 25 EU member states plus Iceland, Liechtenstein, Norway and Switzerland. Bulgaria and Romania were the most recent to join fully, on 1 January 2025. Cyprus and Ireland are EU members outside the Schengen area.' },
      { q: 'Does time in the UK, Ireland or Cyprus count?', a: 'No. None of them is in the Schengen area, so days there are not counted toward the 90 days.' },
      { q: 'Is this calculator official?', a: 'No. It applies the rule as the European Commission states it, but the official short-stay calculator is the Commission\'s, and the Entry/Exit System record and the border guard\'s decision prevail.' },
    ],
    examples: ['schengen-a', 'schengen-b'],
    related: ['long-weekend-planner', 'packing-list-generator', 'time-zone-overlap-calculator'],
    livdar: ['walkingTour', 'discover', 'move'],
    data: 'Local calculation in your browser. No data is sent anywhere.',
    cost: 'none',
  },
  {
    slug: 'long-weekend-planner',
    category: 'travel',
    name: 'Long Weekend and Bridge Day Planner',
    title: 'Long Weekends 2026 and 2027: Bridge Day Planner | LIVDAR',
    description: 'Find every long weekend in 2026 and 2027 and the bridge days that turn a few days of leave into the longest breaks. 40 calendars, public holiday data.',
    h1: 'Long weekend and bridge day planner',
    lead: 'Choose a country and a year. The planner lists every long weekend you get without taking leave, every bridge day that joins a public holiday to a weekend, and the best way to spend the leave days you have.',
    keywords: { primary: 'long weekends 2027', secondary: ['bridge days 2027', 'long weekends 2026', 'next long weekend', 'how to maximise annual leave 2027'] },
    answer: 'A bridge day is a working day between a public holiday and a weekend. Taking it as leave joins the two into one longer break: a Thursday holiday plus one day of leave on the Friday gives four days off in a row.',
    method: [
      'A day is off when it is a Saturday, a Sunday or a public holiday kept throughout the country you chose.',
      'For each public holiday that falls on a working day, the planner looks at every break around it that starts the day after a working day and ends the day before one, needs at most the leave you allow per break, and is at least three days long.',
      'Each break is scored by days off per day of leave. Breaks that need more leave for a shorter break are dropped.',
      'Your plan picks breaks that do not overlap, best ratio first, until your leave budget is spent.',
    ],
    limits: [
      'Regional holidays are left out: a German state, a Spanish region, a Swiss canton or a US state can add days that this planner does not know about.',
      'United States dates are federal holidays as observed by federal employees. Many private employers do not give all of them.',
      'Your employer may give extra days (24 or 31 December, for example) or require some leave to be booked at fixed times.',
      'Holidays that fall on a weekend are not moved to a weekday unless the official calendar moves them (the United Kingdom and the United States publish substitute days; most other countries do not).',
    ],
    sources: [
      { name: 'OpenHolidays data set (ODbL 1.0), compiled from official national sources', url: 'https://www.openholidaysapi.org/' },
      { name: 'GOV.UK bank holidays (Open Government Licence v3.0)', url: 'https://www.gov.uk/bank-holidays' },
      { name: 'U.S. Office of Personnel Management, federal holidays (5 U.S.C. 6103)', url: 'https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/' },
    ],
    faq: [
      { q: 'What is a bridge day?', a: 'A working day that sits between a public holiday and a weekend. Taking it off joins the holiday and the weekend into one break.' },
      { q: 'Which countries are covered?', a: 'Forty calendars: 36 European countries plus Mexico and South Africa from the OpenHolidays data set, the three UK bank holiday calendars from GOV.UK, and United States federal holidays.' },
      { q: 'Are regional holidays included?', a: 'No. Only holidays kept throughout the country are used, because a regional holiday only helps if you live in that region.' },
      { q: 'How is the best plan chosen?', a: 'Breaks are ranked by days off per day of leave, then by length. The planner takes the best one that fits your remaining leave and does not overlap a break already chosen, and repeats.' },
    ],
    examples: ['bridge-de', 'bridge-us'],
    related: ['packing-list-generator', 'where-to-go-by-weather', 'road-trip-fuel-cost-calculator'],
    livdar: ['walkingTour', 'discover', 'atlas'],
    data: 'Public holiday calendars for 2026 and 2027, stored with the page. No request is made while you use it.',
    cost: 'none',
  },
  {
    slug: 'time-zone-overlap-calculator',
    category: 'work',
    name: 'Time Zone Overlap Calculator',
    title: 'Time Zone Overlap Calculator for Remote Teams | LIVDAR',
    description: 'Find the working hours two or more time zones share on any date. Daylight saving time applied for that exact day, shown in every local time.',
    h1: 'Time zone overlap calculator',
    lead: 'Add each person or office with their time zone and working hours. The calculator finds the hours you all share on the date you choose, shows them in every local time and warns you when a clock change is coming.',
    keywords: { primary: 'time zone overlap calculator', secondary: ['working hours overlap', 'meeting time across time zones', 'remote team time zones', 'best time for meeting different time zones'] },
    answer: 'Convert each person\'s working day to UTC for the same date and keep the part everyone shares. London and New York, both working 09:00 to 17:00, share 3 hours for most of the year (14:00 to 17:00 in London, 09:00 to 12:00 in New York) and 4 hours in the few weeks of March and of October and November when only one of them has changed its clocks.',
    method: [
      'Each working day is converted to UTC with the IANA time zone database built into your browser, for the exact date you choose, so daylight saving time is applied correctly for that day.',
      'Working days are taken for the day before, the day itself and the day after in each person\'s time zone, so a team on both sides of the date line still finds the Monday evening and Tuesday morning they share.',
      'The overlap is the intersection of everyone\'s working hours, limited to the first person\'s local day.',
      'The calculator also looks 60 days ahead and tells you when any of the time zones changes its clocks.',
    ],
    limits: [
      'Public holidays and individual schedules are not known to the calculator.',
      'Time zone rules come from your browser. A rule change announced after your browser was last updated may not be reflected.',
      'Working hours that cross midnight (night shifts) are supported, but a working day longer than 24 hours is not.',
    ],
    sources: [
      { name: 'IANA Time Zone Database, as shipped in your browser through the ECMAScript Intl API', url: 'https://www.iana.org/time-zones' },
    ],
    faq: [
      { q: 'Does it handle daylight saving time?', a: 'Yes. The overlap is calculated for the date you choose, with each time zone\'s offset on that day. In March and in October or November, when Europe and North America change their clocks on different dates, the overlap changes for a few weeks, and the calculator warns you.' },
      { q: 'How much overlap does a remote team need?', a: 'There is no standard. Many teams aim for two to four shared hours for live meetings and work asynchronously the rest of the time. The calculator shows what you have so you can decide.' },
      { q: 'Can I plan across the date line?', a: 'Yes. Working days on the neighbouring dates are included, so Sydney\'s Tuesday morning can overlap San Francisco\'s Monday afternoon, and the result shows each local day.' },
    ],
    examples: ['tz-london-ny', 'tz-three'],
    related: ['schengen-calculator', 'commute-cost-calculator', 'moving-checklist-generator'],
    livdar: ['jobs', 'discover', 'walkingTour'],
    data: 'Local calculation in your browser with its built-in time zone database.',
    cost: 'none',
  },
  {
    slug: 'packing-list-generator',
    category: 'travel',
    name: 'Packing List Generator',
    title: 'Packing List Generator: A Checklist for Your Trip | LIVDAR',
    description: 'Make a packing checklist for your trip from its length, weather and type. Quantities follow how often you can do laundry. Tick items off as you pack.',
    h1: 'Packing list generator',
    lead: 'Tell the generator how long you are going for, what the weather will be like and what kind of trip it is. It builds a checklist with quantities, tells you why each item is there, and lets you tick items off as you pack.',
    keywords: { primary: 'packing list generator', secondary: ['travel packing list', 'packing checklist', 'what to pack for a 7 day trip', 'carry on packing list'] },
    answer: 'Pack clothes for the number of days until you can wash them, not for the length of the trip. For a week with no laundry that is seven sets of underwear and socks; with a washing machine, a two week trip packs like a one week trip.',
    method: [
      'Every item comes from a rule triggered by one of your answers, and the list shows which answer added it.',
      'Clothing counts follow the days until a wash: with laundry, at most seven days of clothes; without, one set per day, capped for cabin-bag-only trips.',
      'Trip type adds its own items (swimwear for a beach trip, a daypack for an outdoor trip, formal clothes for business).',
    ],
    limits: [
      'Airline baggage allowances and liquids rules vary by airline and airport. In the EU the usual cabin rule is containers of up to 100 ml in one transparent bag of about one litre, but some airports with new scanners allow more. Check with your airline and departure airport.',
      'Medical, visa and entry requirements depend on your destination and passport and are not checked here.',
    ],
    sources: [
      { name: 'Commission Implementing Regulation (EU) 2015/1998, aviation security (liquids)', url: 'https://eur-lex.europa.eu/eli/reg_impl/2015/1998/oj' },
    ],
    faq: [
      { q: 'How many outfits should I pack for a week?', a: 'Without laundry, one set of underwear and socks per day plus a spare, about one top per day and two or three bottoms. With access to a washing machine, pack for the days between washes instead.' },
      { q: 'Can I save my list?', a: 'Your ticks are kept in this browser only, on this device. Nothing is sent to LIVDAR. You can also print the list.' },
      { q: 'Where do power banks go?', a: 'In your hand luggage. Airlines do not allow spare lithium batteries in checked bags.' },
    ],
    examples: ['pack-city', 'pack-beach'],
    related: ['where-to-go-by-weather', 'long-weekend-planner', 'schengen-calculator'],
    livdar: ['walkingTour', 'discover', 'places'],
    data: 'Local rules in your browser. Ticks are stored only in this browser.',
    cost: 'none',
  },
  {
    slug: 'where-to-go-by-weather',
    category: 'travel',
    name: 'Destination Finder by Weather',
    title: 'Where to Go by Weather: Find Destinations by Month | LIVDAR',
    description: 'Pick a month, the temperature you want and how much rain you will put up with. See over 200 cities ranked by long-term climate averages, with each city\'s data.',
    h1: 'Where to go by weather: destination finder',
    lead: 'Choose the month you travel, the temperature range you enjoy and the most rain you will accept. The finder ranks over 200 cities by their climate averages for that month and links to each city\'s month-by-month weather page. Countries under severe official travel advice are left out.',
    keywords: { primary: 'where to go in january for warm weather', secondary: ['warm places to visit in february', 'where is warm in march', 'best places to travel by weather', 'vacation destination finder'] },
    answer: 'For warm weather in December to February, look south of about 25 degrees north or to the southern hemisphere: the finder ranks cities whose monthly mean temperature is in your range and whose monthly rainfall is under your limit.',
    method: [
      'Each city has twelve monthly averages of temperature and precipitation. Where a weather station with at least ten years of records stands within 25 km at a similar height, they are averages for 1991 to 2020 worked out from its daily records in NOAA GHCN-Daily.',
      'The other cities use NASA POWER climate normals for 2001 to 2020, for the model grid cell the city is in.',
      'A city scores 100 when its mean temperature is inside your range and its rainfall is at or under your limit. It loses 6 points per degree outside your range and 1 point per 5 mm of rain above your limit.',
      'Cities are ranked by score and then by how close the mean is to the middle of your range.',
      'The cities are the largest cities that have a published LIVDAR Atlas weather page, at most six per country.',
      'Countries are left out entirely when the US Department of State advises Level 3 (Reconsider travel) or Level 4 (Do not travel), or when the UK Foreign, Commonwealth and Development Office advises against all or all but essential travel to the whole country. Where the FCDO advises against travel to parts of a country only, its cities stay in the list with a notice and a link to that advice.',
    ],
    limits: [
      'A monthly mean is not a daytime high. A month with a 20 degree mean can reach the upper 20s in the afternoon and fall to the low teens at night.',
      'Climate averages describe a typical year, not a forecast for your trip.',
      'Cities without a suitable station use model grid cells tens of kilometres wide, so on coasts and in mountains the real figures can differ from the cell average.',
      'Travel advice is a dated snapshot of two governments\' advice and changes without notice. It does not cover entry rules, health requirements or the advice of your own government, which you should check before you book.',
    ],
    sources: [
      { name: 'NOAA Global Historical Climatology Network Daily, averages by LIVDAR', url: 'https://registry.opendata.aws/noaa-ghcn/' },
      { name: 'NASA Langley Research Center POWER Project, climatology 2001 to 2020', url: 'https://power.larc.nasa.gov/' },
      { name: 'US Department of State, travel advisories (public domain)', url: 'https://travel.state.gov/content/travel/en/traveladvisories/traveladvisories.html' },
      { name: 'UK FCDO foreign travel advice, Open Government Licence v3.0', url: 'https://www.gov.uk/foreign-travel-advice' },
    ],
    faq: [
      { q: 'Where is warm in January?', a: 'Set January and a range of, for example, 22 to 30 degrees. Tropical and southern hemisphere cities rank first; the finder shows each one\'s January mean and rainfall so you can compare.' },
      { q: 'Why does a city show less rain than I expected?', a: 'The figure is the average monthly total over many years, from a nearby weather station or, where there is none, a model grid cell. A city with short, heavy showers can have a modest monthly total.' },
      { q: 'Can I see Fahrenheit?', a: 'Yes. Switch the unit and the ranges and results are shown in degrees Fahrenheit.' },
    ],
    examples: ['weather-jan', 'weather-jul'],
    related: ['packing-list-generator', 'long-weekend-planner', 'road-trip-fuel-cost-calculator'],
    livdar: ['walkingTour', 'discover', 'atlas'],
    data: 'Climate averages and a dated snapshot of official travel advice, stored with the page. No request is made while you use it.',
    cost: 'none',
  },
  {
    slug: 'road-trip-fuel-cost-calculator',
    category: 'travel',
    name: 'Road Trip Fuel Cost Calculator',
    title: 'Road Trip Fuel Cost Calculator with EU Fuel Prices | LIVDAR',
    description: 'Work out the fuel cost of a road trip from distance, consumption and price. Prefill the average price of any EU country from the official Oil Bulletin.',
    h1: 'Road trip fuel cost calculator',
    lead: 'Enter the distance, your car\'s consumption and the fuel price. The calculator gives the fuel you will use, the cost, the cost per person and per 100 km. For EU countries you can start from the official national average price.',
    keywords: { primary: 'road trip fuel cost calculator', secondary: ['fuel cost calculator', 'trip cost calculator', 'petrol cost calculator', 'gas cost calculator for trip'] },
    answer: 'Fuel cost = distance x consumption / 100 x price per litre. A 500 km trip in a car that uses 6.5 litres per 100 km at 1.80 per litre needs 32.5 litres and costs 58.50.',
    method: [
      'Fuel used is the distance times the consumption (litres per 100 km) divided by 100. The cost is that amount times the price per litre.',
      'Miles, US and imperial miles per gallon and prices per gallon are converted with exact definitions: 1 mile = 1.609344 km, 1 US gallon = 3.785411784 litres, 1 imperial gallon = 4.54609 litres.',
      'Electric cars use kWh per 100 km and a price per kWh in the same formula.',
      'Tolls, parking and ferries you enter are added to the total, which is then divided by the number of people sharing.',
    ],
    limits: [
      'The EU prices are national averages including taxes from the European Commission Weekly Oil Bulletin for one week. They are not live pump prices; motorway stations often charge more.',
      'Real consumption depends on speed, load, terrain and air conditioning. Motorway driving at high speed can use noticeably more than the rated figure.',
      'Distance is not calculated for you: use the distance your route planner gives.',
    ],
    sources: [
      { name: 'European Commission, Weekly Oil Bulletin, prices with taxes (© European Union, CC BY 4.0)', url: 'https://energy.ec.europa.eu/data-and-analysis/weekly-oil-bulletin_en' },
    ],
    faq: [
      { q: 'How do I calculate fuel cost for a trip?', a: 'Multiply the distance in km by your consumption in litres per 100 km, divide by 100 to get the litres, then multiply by the price per litre.' },
      { q: 'Are the fuel prices live?', a: 'No. They are the national averages the European Commission published for one week, and the date is shown next to them. Change the price to what you see at the pump.' },
      { q: 'How do I convert mpg to litres per 100 km?', a: 'For US mpg, 235.215 divided by mpg. For imperial (UK) mpg, 282.481 divided by mpg. The calculator does this when you pick the unit.' },
    ],
    examples: ['fuel-eu', 'fuel-us'],
    related: ['commute-cost-calculator', 'trip-expense-splitter', 'long-weekend-planner'],
    livdar: ['move', 'walkingTour', 'travelBudget'],
    data: 'Local calculation. EU average prices stored with the page, dated.',
    cost: 'none',
  },
  {
    slug: 'trip-expense-splitter',
    category: 'travel',
    name: 'Trip Expense Splitter',
    title: 'Trip Expense Splitter: Who Owes Whom | LIVDAR',
    description: 'Split group trip costs fairly. Add who paid for what and who shared it; get each balance and the fewest simple payments to settle up. No sign-up.',
    h1: 'Trip expense splitter',
    lead: 'Add the people on the trip and every expense: who paid, how much, and who it was for. The splitter works out what each person paid and owes and the payments that settle everything.',
    keywords: { primary: 'split trip expenses calculator', secondary: ['trip expense splitter', 'group trip cost splitter', 'who owes who calculator', 'split travel costs with friends'] },
    answer: 'Add up what each person paid, subtract their share of every expense they took part in, and you have their balance. Those who are negative pay those who are positive; the balances always add up to zero.',
    method: [
      'Each expense is divided equally between the people who shared it, in whole cents. Any leftover cent goes to the first sharers so the parts add up exactly to the expense.',
      'A person\'s balance is what they paid minus the parts they owe.',
      'To settle, the person who owes most pays the person who is owed most, as much as one of them needs, and this repeats. This never takes more than one payment fewer than the number of people.',
    ],
    limits: [
      'All amounts must be in one currency. The splitter does not convert currencies.',
      'Unequal shares (one person had two nights, another had one) can be entered as separate expenses with different sharers.',
    ],
    sources: [],
    faq: [
      { q: 'How do I split costs when not everyone joined every activity?', a: 'For each expense, tick only the people who shared it. They split that expense equally; the others owe nothing for it.' },
      { q: 'Is my data saved?', a: 'The trip is kept in this browser only so you can come back to it. Nothing is sent to LIVDAR.' },
      { q: 'Is this the minimum number of payments?', a: 'It is never more than one fewer than the number of people, and usually fewer. Finding the absolute minimum is a hard problem in general; this method gives payments everyone can check by hand.' },
    ],
    examples: ['split-4'],
    related: ['road-trip-fuel-cost-calculator', 'rent-split-calculator', 'long-weekend-planner'],
    livdar: ['walkingTour', 'places', 'travelBudget'],
    data: 'Local calculation. Saved only in this browser.',
    cost: 'none',
  },
  {
    slug: 'rent-split-calculator',
    category: 'relocation',
    name: 'Rent Split Calculator',
    title: 'Rent Split Calculator: Split Rent by Room Size | LIVDAR',
    description: 'Split rent between flatmates by room size, equally, or with a premium for a private bathroom. Shares always add up to the rent. Free, no sign-up.',
    h1: 'Rent split calculator',
    lead: 'Enter the monthly rent and each bedroom: its size, how many people sleep in it and any extra it has, such as a private bathroom. The calculator gives each room and each person their share.',
    keywords: { primary: 'rent split calculator', secondary: ['split rent by room size', 'fair rent split calculator', 'how to split rent with roommates', 'rent calculator by square footage'] },
    answer: 'A common fair split prices the home per square metre: each person pays for their own bedroom\'s area, and the shared area (kitchen, living room, hallways) is divided equally between everyone.',
    method: [
      'Fixed extras (for example a private bathroom premium) come out of the rent first and are added back to the room that has them.',
      'By room size: if you know the home\'s total area, shared space is its total minus the bedrooms, and the rent is split in that proportion. Otherwise you set what share of the rent belongs to shared space.',
      'The shared part is divided equally between all people; the private part is divided between rooms by area. People sharing a room split its total equally.',
      'All amounts are in whole cents and any leftover cent is assigned so the shares add up exactly to the rent.',
    ],
    limits: [
      'Fairness is a choice, not a formula: light, noise, storage and who uses the living room are not measured here. Agree the method with your flatmates first.',
      'Bills and deposits are not included unless you add them to the rent.',
    ],
    sources: [],
    faq: [
      { q: 'What is the fairest way to split rent?', a: 'There is no single answer. Splitting by room size, with shared space split equally, is the most common method. Adjust with extras for features only one room has.' },
      { q: 'How should a couple sharing a room pay?', a: 'Enter their room with two people. The room pays for its own area once, and each of them pays an equal part of the shared space, so a couple pays more than a single person in the same room but less than two single rooms.' },
      { q: 'Can I use square feet?', a: 'Yes. Any unit works as long as all rooms use the same one.' },
    ],
    examples: ['rent-3'],
    related: ['moving-checklist-generator', 'commute-cost-calculator', 'trip-expense-splitter'],
    livdar: ['discover', 'rentAfford', 'places'],
    data: 'Local calculation in your browser.',
    cost: 'none',
  },
  {
    slug: 'commute-cost-calculator',
    category: 'relocation',
    name: 'Commute Cost Calculator',
    title: 'Commute Cost Calculator: Yearly Cost and Time | LIVDAR',
    description: 'Compare two commutes by yearly cost and hours: car, public transport, bike or walking. See what a cheaper flat further out really costs you in time.',
    h1: 'Commute cost and time calculator',
    lead: 'Describe two ways of getting to work, for example from two flats you are considering. The calculator gives the yearly cost, the hours spent and, if you want, the value of that time, side by side.',
    keywords: { primary: 'commute calculator', secondary: ['commute cost calculator', 'how much does my commute cost', 'commute time per year', 'car vs public transport cost'] },
    answer: 'A 30 minute commute each way, 5 days a week for 46 weeks, is 230 hours a year: almost 29 working days. The money side is the daily cost (fuel, parking and tolls, or fares) times the commuting days, or a monthly pass times 12.',
    method: [
      'Commuting days per year are days per week times working weeks per year (46 by default, after leave and holidays).',
      'Car: round trip distance times consumption divided by 100 times the fuel price, plus parking and tolls per day, plus any running cost per km you enter.',
      'Public transport: a monthly pass times 12, or a fare per journey times two journeys a day.',
      'Time: one-way minutes times two times the commuting days. If you enter what an hour of your time is worth to you, that value is shown separately.',
    ],
    limits: [
      'Car wear, insurance and depreciation are not guessed. Add your own cost per km if you know it.',
      'Fares and prices are what you enter. The calculator does not look up timetables or fares.',
    ],
    sources: [],
    faq: [
      { q: 'How do I compare a cheaper home further away?', a: 'Enter the commute from each home as option A and option B. Add the difference in yearly commute cost to the difference in rent, and look at the hours as well as the money.' },
      { q: 'How many working weeks should I use?', a: 'A year has 52 weeks. Subtract your annual leave and public holidays; 46 is typical for someone with five weeks of leave and about six public holidays.' },
    ],
    examples: ['commute-ab'],
    related: ['rent-split-calculator', 'road-trip-fuel-cost-calculator', 'moving-checklist-generator'],
    livdar: ['move', 'jobs', 'rentAfford'],
    data: 'Local calculation in your browser.',
    cost: 'none',
  },
  {
    slug: 'moving-checklist-generator',
    category: 'relocation',
    name: 'Moving Checklist Generator',
    title: 'Moving Checklist Generator: A Dated Moving Plan | LIVDAR',
    description: 'Get a moving checklist with a date on every task, built back from your moving day. Domestic or international, renting or selling, children, pets, car.',
    h1: 'Moving checklist generator',
    lead: 'Enter your moving date and a few facts about the move. The generator builds a dated checklist from twelve weeks before to a month after, marks anything already overdue and lets you tick tasks off.',
    keywords: { primary: 'moving checklist', secondary: ['moving abroad checklist', 'relocation checklist', 'moving timeline', 'international moving checklist'] },
    answer: 'Start about twelve weeks before you move: give notice or list your home, book movers, and for a move abroad check visas and passports first, because they take longest.',
    method: [
      'Each task has a lead time in days before (or after) the moving day. Its date is the moving day minus that lead time.',
      'Tasks appear only when your answers make them relevant: international moves add paperwork, banking and registration tasks; renting adds notice and deposit tasks; children, pets and a car add their own.',
      'Tasks dated before today are marked overdue so you can see what to do first.',
    ],
    limits: [
      'Visa, residence, tax and registration rules depend on the country and your passport. The checklist tells you what to check, not what the rules are.',
      'Lead times are typical planning margins, not legal deadlines. Your lease or local law may require longer notice.',
    ],
    sources: [],
    faq: [
      { q: 'How far in advance should I start planning a move?', a: 'Eight to twelve weeks for most moves, and longer for an international move that needs a visa.' },
      { q: 'What if my move is in less than two weeks?', a: 'The generator still builds the full list and marks earlier tasks as overdue, so you can see the urgent ones first.' },
    ],
    examples: ['move-intl'],
    related: ['commute-cost-calculator', 'rent-split-calculator', 'time-zone-overlap-calculator'],
    livdar: ['movingCost', 'discover', 'jobs'],
    data: 'Local rules in your browser. Ticks are stored only in this browser.',
    cost: 'none',
  },
];

export const TOOL_SLUGS = TOOLS.map((t) => t.slug);

export function getTool(slug) {
  return TOOLS.find((t) => t.slug === slug) || null;
}
