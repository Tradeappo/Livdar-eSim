// Family datafacts: tool definitions (owned by its builder).
// Tools built on a small, dated snapshot of free, authoritative public data
// (ids DF001 onwards). Sources, publishers, reuse terms and the date each
// table was read are listed at the top of engines.js. HOLD until the owner
// approves publication; tax, duty and legal rule tools are riskClass
// 'regulated' and also wait for a recorded domain review.

import { schemaField as f } from '../../core.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const COMMON = {
  status: 'HOLD', researchDecision: 'RECONCILIATION_2026_12_19_VALIDATED', riskClass: 'low',
  batch: 24, engineId: 'EVERYDAY', family: 'datafacts', sourceIds: [], sources: [],
};
const REGULATED = { ...COMMON, riskClass: 'regulated' };
const READ = 'Source and date: figures read on the official pages listed under Sources on 19 December 2026.';

const CURRENCY_TERMS = {
  EUR: 'Euro (EUR)', CHF: 'Swiss franc (CHF)', CZK: 'Czech koruna (CZK)', HUF: 'Hungarian forint (HUF)', GBP: 'Pound sterling (GBP)',
  USD: 'US dollar (USD)', CAD: 'Canadian dollar (CAD)', AUD: 'Australian dollar (AUD)', JPY: 'Japanese yen (JPY)', PLN: 'Polish zloty (PLN)',
  RON: 'Romanian leu (RON)', ALL: 'Albanian lek (ALL)', MKD: 'Macedonian denar (MKD)', RSD: 'Serbian dinar (RSD)', TRY: 'Turkish lira (TRY)',
  MDL: 'Moldovan leu (MDL)', UAH: 'Ukrainian hryvnia (UAH)',
};

// ---- DF002 data labels -------------------------------------------------------------
const PHOTO_COUNTRIES = [
  ['us', 'United States passport'], ['usvisa', 'United States visa'], ['uk', 'United Kingdom passport'], ['ca', 'Canada passport'],
  ['au', 'Australia passport'], ['nz', 'New Zealand passport'], ['fr', 'France passport and ID card'], ['de', 'Germany passport and ID card'],
  ['nl', 'Netherlands passport and ID card'], ['es', 'Spain passport'], ['jp', 'Japan passport'], ['kr', 'South Korea passport'],
  ['cn', 'China visa'], ['in', 'India passport'], ['sg', 'Singapore passport'], ['schengen', 'Schengen visa'],
];

// ---- DF003 data labels -------------------------------------------------------------
const VIGNETTE_COUNTRIES = [['at', 'Austria'], ['ch', 'Switzerland'], ['cz', 'Czechia'], ['si', 'Slovenia'], ['hu', 'Hungary'], ['sk', 'Slovakia']];

// ---- DF004 data labels -------------------------------------------------------------
const WAGE_COUNTRIES = [
  ['al', 'Albania'], ['au', 'Australia'], ['be', 'Belgium'], ['bg', 'Bulgaria'], ['ca', 'Canada (federal)'], ['hr', 'Croatia'], ['cy', 'Cyprus'],
  ['cz', 'Czechia'], ['ee', 'Estonia'], ['fr', 'France'], ['de', 'Germany'], ['gr', 'Greece'], ['hu', 'Hungary'], ['ie', 'Ireland'],
  ['jp', 'Japan (national weighted average)'], ['lv', 'Latvia'], ['lt', 'Lithuania'], ['lu', 'Luxembourg'], ['mt', 'Malta'], ['md', 'Moldova'],
  ['me', 'Montenegro'], ['nl', 'Netherlands'], ['mk', 'North Macedonia'], ['pl', 'Poland'], ['pt', 'Portugal'], ['ro', 'Romania'],
  ['rs', 'Serbia'], ['sk', 'Slovakia'], ['si', 'Slovenia'], ['es', 'Spain'], ['tr', 'Türkiye'], ['ua', 'Ukraine'],
  ['uk', 'United Kingdom (age 21 and over)'], ['us', 'United States (federal)'],
];

// ---- DF005 data labels -------------------------------------------------------------
const EU_COUNTRIES = [
  ['at', 'Austria'], ['be', 'Belgium'], ['bg', 'Bulgaria'], ['hr', 'Croatia'], ['cy', 'Cyprus'], ['cz', 'Czechia'], ['dk', 'Denmark'],
  ['ee', 'Estonia'], ['fi', 'Finland'], ['fr', 'France'], ['de', 'Germany'], ['gr', 'Greece'], ['hu', 'Hungary'], ['ie', 'Ireland'],
  ['it', 'Italy'], ['lv', 'Latvia'], ['lt', 'Lithuania'], ['lu', 'Luxembourg'], ['mt', 'Malta'], ['nl', 'Netherlands'], ['pl', 'Poland'],
  ['pt', 'Portugal'], ['ro', 'Romania'], ['sk', 'Slovakia'], ['si', 'Slovenia'], ['es', 'Spain'], ['se', 'Sweden'],
];

// ---- DF006 data labels -------------------------------------------------------------
const CITIES = [
  ['amsterdam', 'Amsterdam'], ['barcelona', 'Barcelona'], ['berlin', 'Berlin'], ['brussels', 'Brussels'], ['cologne', 'Cologne'],
  ['edinburgh', 'Edinburgh'], ['hamburg', 'Hamburg'], ['lisbon', 'Lisbon'], ['paris', 'Paris'], ['porto', 'Porto'], ['prague', 'Prague'],
  ['rome', 'Rome'], ['vienna', 'Vienna'],
];
const STAYS = [
  ['luxury', 'Hotel, 5 stars or luxury'], ['star4', 'Hotel, 4 stars'], ['star3', 'Hotel, 3 stars'], ['star2', 'Hotel, 2 stars'],
  ['star1', 'Hotel, 1 star'], ['bnb', 'Bed and breakfast or guest house'], ['rental', 'Holiday rental or apartment with no star rating'],
  ['hostel', 'Hostel'], ['camping', 'Campsite'],
];

export function TOOLS(currency) {
  return [
    {
      ...COMMON, id: 'DF001', category: 'finance', slug: 'gold-value-calculator', fn: 'dfGoldValue', simulation: true,
      sourceIds: ['nistUnits'], sources: [{ name: 'NIST Guide to the SI (Special Publication 811), Appendix B: troy ounce, pennyweight and grain', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' }],
      name: 'Gold Value Calculator', line: 'Melt value of gold, silver or platinum from weight, purity and price',
      title: 'Gold Value Calculator: Karat, Weight and Price per Gram | LIVDAR',
      description: 'Work out what gold, silver or platinum jewellery or bullion is worth from its weight in grams, troy ounces or tola, its karat or fineness and the price you enter.',
      h1: 'Gold value calculator',
      intro: 'Enter the weight, the purity stamped on the piece and today\'s price of the pure metal from your bank or dealer. The calculator never fetches a price: the result follows the price you type.',
      terms: {
        gold: 'Gold', silver: 'Silver', platinum: 'Platinum',
        k24: '24 karat (pure)', k22: '22 karat (916)', k21: '21 karat (875)', k18: '18 karat (750)', k14: '14 karat (585)', k10: '10 karat (417)', k9: '9 karat (375)',
        f999: '999 (fine)', f958: '958 (Britannia)', f950: '950', f925: '925 (sterling)', f900: '900 (coin)', f850: '850', f800: '800',
      },
      inputs: [
        f('metal', 'select', { label: 'Metal', default: 'gold', options: opts([['gold', 'Gold'], ['silver', 'Silver'], ['platinum', 'Platinum']]) }),
        f('weightUnit', 'select', {
          label: 'Weight in', default: 'g', options: opts([['g', 'grams'], ['ozt', 'troy ounces'], ['tola', 'tola'], ['dwt', 'pennyweight (dwt)'], ['kg', 'kilograms']]),
          presets: { g: { weight: 10 }, ozt: { weight: 1 }, tola: { weight: 1 }, dwt: { weight: 5 }, kg: { weight: 1 } },
        }),
        f('weight', 'number', { label: 'Weight', default: 10, exclusiveMin: 0, max: 100000, step: 0.01 }),
        f('purityUnit', 'select', {
          label: 'Purity given as', default: 'karat', options: opts([['karat', 'karat (K)'], ['fineness', 'fineness (parts per 1,000)'], ['pct', 'percent']]),
          presets: { karat: { purity: 18 }, fineness: { purity: 750 }, pct: { purity: 75 } },
        }),
        f('purity', 'number', { label: 'Purity', default: 18, exclusiveMin: 0, max: 1000, step: 0.1, crossCheck: true, hint: 'Up to 24 karat, 1,000 fineness or 100%: an 18K stamp is 750, sterling silver is 925' }),
        f('priceUnit', 'select', {
          label: 'Price of the pure metal per', default: 'g', options: opts([['g', 'gram'], ['ozt', 'troy ounce'], ['kg', 'kilogram']]),
          presets: { g: { price: 100 }, ozt: { price: 3110.35 }, kg: { price: 100000 } },
        }),
        f('price', 'number', { label: 'Price of the pure metal', default: 100, min: 0, max: 1e9, step: 0.01, hint: 'Today\'s spot or bank price for 24 karat gold or fine silver or platinum; the default is only an example' }),
        f('payoutPct', 'number', { label: 'A buyer offers', suffix: '% of the melt value', default: 100, min: 0, max: 100, advanced: true, hint: 'Leave at 100 for the melt value; enter a dealer\'s percentage to see the offer' }),
        currency(),
      ],
      output: {
        headline: { path: 'value', format: 'money', label: 'Melt value of the metal' },
        stats: [
          { path: 'pureGrams', format: 'num3', label: 'Pure metal content (g)' }, { path: 'pureOzt', format: 'num3', label: 'Pure metal content (troy oz)' },
          { path: 'purityPct', format: 'pct', label: 'Purity' }, { path: 'karat', format: 'num1', label: 'Karat equivalent' },
          { path: 'grams', format: 'num3', label: 'Weight of the piece (g)' }, { path: 'perGramItem', format: 'money', label: 'Value per gram of the piece' },
          { path: 'offer', format: 'money', label: 'Buyer\'s offer' }, { path: 'offerGap', format: 'money', label: 'Below the melt value by' },
        ],
        table: { path: 'purities', columns: [{ path: 'purity', label: 'Same weight at', format: 'term' }, { path: 'pure', label: 'Pure metal (g)', format: 'num3' }, { path: 'value', label: 'Melt value', format: 'money' }] },
      },
      answer: 'Gold value = weight x purity x price of pure gold. 10 g of 18 karat gold is 75% gold (18 / 24), so it holds 7.5 g of pure gold; at 100 per gram that is worth 750. 2 tola (23.33 g) of 22 karat gold at 9,000 per gram is worth 192,452.76.',
      method: [
        'Weight in grams: troy ounce 31.1034768 g, pennyweight 1.55517384 g, kilogram 1,000 g (NIST SP 811); tola 11.6638038 g, the traditional 180 grain unit.',
        'Purity: karat / 24, fineness / 1,000 or percent / 100. 18 karat = 0.75; 14 karat = 0.5833; sterling 925 = 0.925.',
        'Pure metal = weight in grams x purity. Price per gram = price per troy ounce / 31.1034768 or price per kilogram / 1,000.',
        'Melt value = pure metal x price per gram. A buyer\'s offer = melt value x the percentage you enter. The table repeats the value for common purities of the metal at the same weight.',
        'Source and date: unit definitions from NIST SP 811, read 19 December 2026. No metal price is stored: the price is yours.',
      ],
      limits: [
        'An estimate, not financial advice or a valuation. The melt value counts the metal only: craftsmanship, brand, stones and collector value are not included, and the weight of stones or other metals in a piece should be taken off first.',
        'Dealers pay less than the melt value to cover refining and margin, and sell coins and bars above it. Stamped purity can be lower in practice, and 22 karat in some markets is sold as 916 or 917. Tola and other traditional units can differ by region; check the scale your jeweller uses.',
      ],
      examples: [
        { id: 'ring', title: '10 g ring of 18 karat gold at 100 per gram', input: { metal: 'gold', weightUnit: 'g', weight: 10, purityUnit: 'karat', purity: 18, priceUnit: 'g', price: 100, payoutPct: 100 } },
        { id: 'sterling', title: '1 troy ounce of sterling silver at 30 per ounce, offered 80%', input: { metal: 'silver', weightUnit: 'ozt', weight: 1, purityUnit: 'fineness', purity: 925, priceUnit: 'ozt', price: 30, payoutPct: 80 } },
        { id: 'tola', title: '2 tola of 22 karat gold at 9,000 per gram', input: { metal: 'gold', weightUnit: 'tola', weight: 2, purityUnit: 'karat', purity: 22, priceUnit: 'g', price: 9000, payoutPct: 100 } },
      ],
      cta: 'pulse', cta2: 'areas', related: ['grams-to-ounces', 'currency-exchange-cost-calculator', 'unit-price-calculator', 'sales-tax-vat-calculator'],
    },
    {
      ...COMMON, id: 'DF002', category: 'travel', slug: 'passport-photo-size-by-country', fn: 'dfPassportPhoto',
      sources: [
        { name: 'US Department of State: passport photos and visa photo composition template', url: 'https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos/photo-composition-template.html' },
        { name: 'GOV.UK: passport photo requirements (Open Government Licence v3.0)', url: 'https://www.gov.uk/photos-for-passports/photo-requirements' },
        { name: 'Government of Canada: passport photos', url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/canadian-passports/photos.html' },
        { name: 'Australian Passport Office: passport photos', url: 'https://www.passports.gov.au/help/passport-photos' },
        { name: 'New Zealand Passports: passport photos', url: 'https://www.passports.govt.nz/passport-photos' },
        { name: 'Service-Public.fr: photo d\'identité', url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F10619' },
        { name: 'Bundesministerium des Innern: Passbild-Schablone', url: 'https://www.bmi.bund.de/SharedDocs/downloads/DE/veroeffentlichungen/themen/moderne-verwaltung/ausweise/passbild-schablone-erwachsene.pdf' },
        { name: 'Rijksoverheid: eisen pasfoto paspoort en ID-kaart', url: 'https://www.rijksoverheid.nl/themas/migratie-en-reizen/paspoort-en-identiteitskaart/eisen-pasfoto-paspoort-id-kaart' },
        { name: 'Ministerio del Interior: pasaporte, procedimiento de expedición', url: 'https://www.interior.gob.es/opencms/es/servicios-al-ciudadano/tramites-y-gestiones/pasaporte/procedimiento-de-expedicion/' },
        { name: 'Ministry of Foreign Affairs of Japan: passport photo standard', url: 'https://www.mofa.go.jp/mofaj/files/100171389.pdf' },
        { name: 'Ministry of Foreign Affairs of China: visa photo requirements', url: 'https://www.mfa.gov.cn/ce/ceau//eng/lsfw_12/vc/t1417900.htm' },
        { name: 'Passport Seva (India): application FAQ', url: 'https://www.passportindia.gov.in/psp/FaqApplicationForm' },
        { name: 'Immigration & Checkpoints Authority (Singapore)', url: 'https://www.ica.gov.sg/' },
      ],
      name: 'Passport Photo Size by Country', line: 'Photo size, head height and background for passports and visas, with pixels',
      title: 'Passport Photo Size by Country: mm, Pixels and Head Height | LIVDAR',
      description: 'Look up the official passport or visa photo size for 16 countries and documents in mm and inches, with pixels at 300 or 600 dpi, head height and background colour.',
      h1: 'Passport photo size by country',
      intro: 'Pick the country and document. The size, head height and background come from that government\'s own photo page; the pixels show how large to print or crop a digital photo.',
      terms: {
        ...Object.fromEntries(PHOTO_COUNTRIES),
        whiteOff: 'White or off-white, plain', creamGrey: 'Plain cream or light grey', whiteLight: 'Plain white or light coloured', whiteGrey: 'Plain white or light grey',
        lightNotWhite: 'Plain and light coloured, not white', plainGrey: 'Plain, one colour, light grey preferred', greyBlueWhite: 'Plain light grey, light blue or white',
        white: 'Plain white', plainWhite: 'Plain, white recommended', plainLight: 'Plain and light coloured',
        us600: 'Square JPEG of 600 x 600 to 1,200 x 1,200 pixels', uk600: 'At least 600 pixels wide and 750 pixels tall', kr413: '413 x 531 pixels recommended for online applications',
        nz80: 'The head, including hair, about 80% of the photo height', nl11: 'For applicants aged 11 and over; younger children 19 to 30 mm',
        range: 'Any size from the smaller to the larger figure is accepted',
      },
      inputs: [
        f('country', 'select', { label: 'Country and document', default: 'us', options: opts(PHOTO_COUNTRIES) }),
        f('dpi', 'select', { label: 'Print or scan resolution', default: '300', options: opts([['300', '300 dpi'], ['600', '600 dpi']]) }),
      ],
      output: {
        headline: { path: 'size', format: 'text', label: 'Photo size (width x height)' },
        stats: [
          { path: 'sizeIn', format: 'text', label: 'In inches' }, { path: 'px300', format: 'text', label: 'Pixels at 300 dpi' }, { path: 'px600', format: 'text', label: 'Pixels at 600 dpi' },
          { path: 'head', format: 'text', label: 'Head height, chin to crown' }, { path: 'headPx', format: 'text', label: 'Head height in pixels at the chosen dpi' },
          { path: 'headPct', format: 'text', label: 'Head height rule' }, { path: 'note', format: 'term', label: 'Note' },
          { path: 'bg', format: 'term', label: 'Background' }, { path: 'digital', format: 'term', label: 'Digital photo' }, { path: 'rangeNote', format: 'term', label: 'Size range' },
        ],
        table: { path: 'all', columns: [{ path: 'country', label: 'Country and document', format: 'term' }, { path: 'size', label: 'Size', format: 'text' }, { path: 'pixels', label: 'Pixels at the chosen dpi', format: 'text' }, { path: 'head', label: 'Head height', format: 'text' }, { path: 'bg', label: 'Background', format: 'term' }] },
      },
      answer: 'A US passport or visa photo is 2 x 2 inches (51 x 51 mm), 600 x 600 pixels at 300 dpi, with the head 25 to 35 mm from chin to crown on a white or off-white background. A UK passport photo is 35 x 45 mm, 413 x 531 pixels at 300 dpi, with a head of 29 to 34 mm on plain cream or light grey.',
      method: [
        'Pixels = millimetres / 25.4 x dots per inch, rounded to the nearest pixel: 35 mm at 300 dpi is 413 pixels, 45 mm is 531 pixels.',
        'The head height is measured from the bottom of the chin to the top of the head (the crown), as each page defines it. Where the rule is a share of the photo height (Schengen visa: 70% to 80%), the millimetres are that share of 45 mm.',
        READ,
      ],
      limits: [
        'Rules change and each office can reject a photo for reasons other than size: lighting, expression, glasses and age of the photo. Always check the official page before you print, and follow the template of the office or consulate you apply to.',
        'Rules for babies and young children are often looser. Several countries now take the photo at the appointment or need a digital code from an approved studio. Ireland, Italy, Brazil, Mexico and the Philippines are not listed because their official pages did not confirm every figure.',
      ],
      examples: [
        { id: 'us', title: 'US passport photo at 300 dpi', input: { country: 'us', dpi: '300' } },
        { id: 'uk', title: 'UK passport photo at 600 dpi', input: { country: 'uk', dpi: '600' } },
        { id: 'schengen', title: 'Schengen visa photo', input: { country: 'schengen', dpi: '300' } },
      ],
      cta: 'stay', cta2: 'pulse', related: ['passport-validity-checker', 'days-abroad-calculator', 'travel-adapter-checker'],
    },
    {
      ...REGULATED, id: 'DF003', category: 'travel', slug: 'motorway-vignette-checker', fn: 'dfVignette',
      sources: [
        { name: 'ASFINAG: vignette types, tariffs and validity, read on 27 December 2026', url: 'https://help.asfinag.at/vignette-und-streckenmaut/vignette/' },
        { name: 'Federal Office for Customs and Border Security (Switzerland): vignette FAQ, read on 27 December 2026', url: 'https://www.bazg.admin.ch/en/faq-vignette-and-e-vignette-purchase' },
        { name: 'SFDI (Czechia): electronic vignette price list, read on 27 December 2026', url: 'https://edalnice.gov.cz/en/price-list/index.html' },
        { name: 'SFDI (Czechia): e-vignette FAQ, validity from the day you choose, read on 27 December 2026', url: 'https://edalnice.gov.cz/en/faq' },
        { name: 'DARS (Slovenia): official e-vignette webshop', url: 'https://evinjeta.dars.si/en' },
        { name: 'Nemzeti Útdíjfizetési Szolgáltató (Hungary): e-vignette rates and validity, read on 27 December 2026', url: 'https://nemzetiutdij.hu/en/e-vignette/tolls/e-vignette-rates' },
        { name: 'NDS (Slovakia): types and prices of e-vignettes, read on 27 December 2026', url: 'https://eznamka.sk/en/evignettes/types-and-prices' },
      ],
      name: 'Motorway Vignette Checker', line: 'Which vignette you need and the cheapest one for your trip, in six countries',
      title: 'Motorway Vignette Checker: Austria, Switzerland, Czechia | LIVDAR',
      description: 'Find the cheapest motorway vignette for your trip in Austria, Switzerland, Czechia, Slovenia, Hungary or Slovakia, for a car or motorbike, at official prices.',
      h1: 'Motorway vignette checker',
      intro: 'Pick the country and how many days you will use its motorways, and the vehicle where the price differs. The checker compares the official passes and finds the cheapest way to cover the trip, in the local currency.',
      terms: {
        ...Object.fromEntries(VIGNETTE_COUNTRIES), ...CURRENCY_TERMS,
        d1: '1 day', d10: '10 days', d30: '30 days', w7: '7 days (weekly)', m1: '1 month', m2: '2 months', m6: '6 months', y: '1 year', yCh: 'Annual vignette (14 months, 1 December to 31 January)',
        yes: 'Yes, on motorways and expressways marked for the vignette', no: 'No: motorcycles are exempt here',
        atWait: 'Bought online as a private buyer, a 2 month or annual digital vignette is valid from the 18th day after purchase; buy it at a sales outlet to use it at once',
      },
      inputs: [
        f('country', 'select', { label: 'Country', default: 'at', options: opts(VIGNETTE_COUNTRIES) }),
        f('vehicle', 'select', { label: 'Vehicle', default: 'car', options: opts([['car', 'Passenger car up to 3.5 t'], ['moto', 'Motorcycle']]) }),
        f('days', 'integer', { label: 'Days on the motorway', suffix: 'days', default: 7, min: 1, max: 365, hint: 'From the first to the last day you drive on vignette roads, both included' }),
        // Empty by default: then the results stay those of the day count alone. Shown
        // only where the annual vignette runs for fixed dates (field-visibility.js).
        f('firstDay', 'date', { label: 'First day on vignette roads (optional)', required: false, advanced: true }),
      ],
      output: {
        headline: { path: 'total', format: 'num2', label: 'Cheapest cost for the trip (local currency)' },
        stats: [
          { path: 'cur', format: 'term', label: 'Currency' }, { path: 'needed', format: 'term', label: 'Vignette needed?' },
          { path: 'passes', format: 'int', label: 'Passes to buy' }, { path: 'singlePass', format: 'term', label: 'Cheapest single pass for the whole trip' },
          { path: 'single', format: 'num2', label: 'Price of that single pass' }, { path: 'saving', format: 'num2', label: 'Saved by combining shorter passes' },
          { path: 'annual', format: 'num2', label: 'Annual pass for comparison' }, { path: 'wait', format: 'term', label: 'Waiting period' },
          { path: 'shop', format: 'text', label: 'Official online shop' },
        ],
        table: {
          path: 'plan',
          columns: [
            { path: 'pass', label: 'Pass', format: 'term' }, { path: 'count', label: 'How many', format: 'int' }, { path: 'price', label: 'Price each', format: 'num2' }, { path: 'subtotal', label: 'Subtotal', format: 'num2' },
            // Only an annual vignette counted by its dates (a first day given) fills these.
            { path: 'from', label: 'Valid from', format: 'isoDate', hideEmpty: true }, { path: 'to', label: 'Valid until', format: 'isoDate', hideEmpty: true },
          ],
        },
      },
      answer: 'In Austria a car needs a vignette on motorways: for a 7 day trip the 10 day vignette at EUR 13.00 is the cheapest, and 25 days cost EUR 32.60 with a 2 month vignette instead of 39.00 for three 10 day ones. Switzerland sells only an annual vignette, at CHF 40, valid for 14 months from 1 December to 31 January: a trip from 30 November 2027 to 1 February 2028 needs the 2027 and 2028 vignettes, CHF 80. Motorcycles need no vignette in Czechia or Slovakia.',
      method: [
        'Each pass is counted by the shortest time it can last: a day pass 1 day, a weekly pass 7 days, the Hungarian month 29 days, the Austrian two months 60 days, the Slovenian month 28 days and six months 181 days, and a year 365 days. With a first day, the Austrian two months and the Hungarian month run to the same date two months or one month later, both days included (ASFINAG and nemzetiutdij.hu, read on 27 December 2026).',
        'Yearly vignettes in Austria, Switzerland and Hungary are valid for fixed dates instead: the vignette of a year runs from 1 December of the year before (Austria, Switzerland) or from 1 January of its year (Hungary, or from the day you buy it during that year) to 31 January of the year after. Czechia and Slovakia count their yearly vignette from the day you choose.',
        'With the first day under More options, each of those yearly vignettes counts only on its own dates, and passes for 2028 or later are priced at the 2027 rates. Without it, a year counts as 365 days, with a warning once the trip is longer than one vignette is sure to cover: 63 days in Austria and Switzerland (from 30 November), 32 days in Hungary (from 31 December).',
        'The cheapest cover is found by trying every combination of consecutive passes for the number of days (dynamic programming); on a tie the plan with fewer passes wins.',
        'Prices: ASFINAG tariffs from 1 January 2027 (only the digital vignette is sold from 1 December 2026), and the current price lists of the Swiss FOCBS, SFDI (standard fuel), DARS (class 2A cars, class 1 motorcycles), the Hungarian toll service (D1 cars, D1M motorcycles; annual national pass) and NDS.',
        'Source and date: prices read on the official pages listed under Sources from 19 to 24 December 2026, and again on 27 December 2026 for Austria, Switzerland, Czechia, Hungary and Slovakia, with their rules on when each vignette is valid.',
      ],
      limits: [
        'Prices change each year, usually on 1 January: check the official shop before you buy. Yearly vignettes in Austria, Switzerland and Hungary run for fixed dates ending on 31 January, not 365 days from purchase: give the first day to count them by those dates.',
        'Not legal advice. Some sections (tunnels and mountain passes such as the Brenner, Tauern or Karawanken) charge a separate toll, vehicles above 3.5 t use a distance based toll, Czechia gives reduced prices to some low emission vehicles, and each country lists its own exemptions. Buy only on the official shop or at official outlets: resellers add fees.',
        'Vans are not covered by the car price everywhere. In Slovenia a van that is 1.30 m or higher above the front axle can be in class 2B, which costs more than class 2A: look up the model on the DARS shop. In Hungary a van registered as a goods vehicle (category N1) needs the dearer D2 vignette. Motorhomes follow their own rules in some countries: check the class on the official shop.',
      ],
      examples: [
        { id: 'at7', title: 'A car in Austria for 7 days', input: { country: 'at', vehicle: 'car', days: 7 } },
        { id: 'hu20', title: 'A car in Hungary for 20 days', input: { country: 'hu', vehicle: 'car', days: 20 } },
        { id: 'si-moto', title: 'A motorcycle in Slovenia for 14 days', input: { country: 'si', vehicle: 'moto', days: 14 } },
        { id: 'ch-two-years', title: 'Switzerland from 30 November 2027 for 64 days', input: { country: 'ch', days: 64, firstDay: '2027-11-30' } },
      ],
      cta: 'stay', cta2: 'pulse', related: ['road-trip-budget-calculator', 'road-trip-planner', 'car-rental-cost-calculator', 'fuel-range-calculator'],
    },
    {
      ...REGULATED, id: 'DF004', category: 'work', slug: 'minimum-wage-by-country', fn: 'dfMinimumWage',
      sources: [
        { name: 'Eurostat: monthly minimum wages, bi-annual data (earn_mw_cur), 2026-S2', url: 'https://ec.europa.eu/eurostat/databrowser/view/earn_mw_cur/default/table' },
        { name: 'US Department of Labor: federal minimum wage', url: 'https://www.dol.gov/agencies/whd/minimum-wage' },
        { name: 'GOV.UK: National Minimum Wage and National Living Wage rates (Open Government Licence v3.0)', url: 'https://www.gov.uk/national-minimum-wage-rates' },
        { name: 'Government of Canada: federal minimum wage from 1 April 2026', url: 'https://www.canada.ca/en/employment-social-development/news/2026/03/government-of-canada-raises-the-federal-minimum-wage.html' },
        { name: 'Fair Work Commission: National Minimum Wage Order 2026', url: 'https://www.fwc.gov.au/hearings-decisions/major-cases/annual-wage-reviews/annual-wage-review-2026/national-minimum-wage' },
        { name: 'Ministry of Health, Labour and Welfare (Japan): FY2026 minimum wages', url: 'https://www.mhlw.go.jp/stf/newpage_75950.html' },
        { name: 'Gesetze im Internet: § 1 Fünfte Mindestlohnanpassungsverordnung (MiLoV5), 14.60 euros an hour from 1 January 2027, read on 27 December 2026', url: 'https://www.gesetze-im-internet.de/milov5/__1.html' },
        { name: 'Service-Public.fr: Smic, montants (vérifié le 1er décembre 2026; Décret n° 2026-1082 du 25 novembre 2026), 12.51 euros an hour, read on 27 December 2026', url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F2300' },
        { name: 'Rijksoverheid: Bedragen minimumloon 2027, 15.29 euros an hour from 1 January 2027 (21 and over), read on 27 December 2026', url: 'https://www.rijksoverheid.nl/onderwerpen/minimumloon/bedragen-minimumloon/bedragen-minimumloon-2027' },
        { name: 'Irish Statute Book: S.I. No. 533/2026, National Minimum Wage Order 2026, 14.94 euros an hour from 1 January 2027, read on 27 December 2026', url: 'https://www.irishstatutebook.ie/eli/2026/si/533/made/en/print' },
        { name: 'Dziennik Ustaw 2026 poz. 1213: Rozporządzenie Rady Ministrów z dnia 14 września 2026 r., 4,950 PLN a month from 1 January 2027, read on 27 December 2026', url: 'https://api.sejm.gov.pl/eli/acts/DU/2026/1213/text.pdf' },
        { name: 'BOE: Real Decreto 1013/2026, salario mínimo interprofesional para 2027 (1,286 euros a month, at least 18,004 a year, from 1 January 2027), read on 27 December 2026', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2026-24189' },
        { name: 'MPSV (Czechia): Minimální mzda, 24,900 CZK a month from 1 January 2027 (sdělení MPSV č. 171/2026 Sb.), read on 27 December 2026', url: 'https://www.mpsv.cz/web/cz/minimalni-mzda' },
        { name: 'Slov-Lex: Oznámenie MPSVR SR č. 233/2026 Z. z. o sumách minimálnych mzdových nárokov na rok 2027 (972 euros a month, level 1), read on 27 December 2026', url: 'https://static.slov-lex.sk/static/SK/ZZ/2026/233/20260923.print.html' },
        { name: 'Държавен вестник бр. 100 от 3.11.2026: Постановление № 235 от 29 октомври 2026 г. (Bulgaria, 660 euros a month from 1 January 2027), read on 27 December 2026', url: 'https://dv.parliament.bg/DVWeb/showMaterialDV.jsp?idMat=247238' },
        { name: 'Narodne novine 124/2026: Uredba o visini minimalne plaće za 2027. godinu (Croatia, 1,130.00 euros gross), read on 27 December 2026', url: 'https://narodne-novine.nn.hr/clanci/sluzbeni/2026_10_124_1481.html' },
        { name: 'Likumi.lv: Ministru kabineta noteikumi Nr. 656, version from 1 January 2027 (noteikumi Nr. 705 of 1 December 2026; Latvia, 820 euros), read on 27 December 2026', url: 'https://likumi.lv/ta/id/278067?version_date=01.01.2027' },
        { name: 'Ministry of Economic Affairs and Communications (Estonia): the Government approved 997 euros a month from 1 January 2027 (17 December 2026), read on 27 December 2026', url: 'https://mkm.ee/uudised/tootasu-alammaar-touseb-jaanuarist-997-euroni' },
        { name: 'Ministry of Labour and Social Security (Türkiye): minimum wage 1 January to 31 December 2027, 42,966.00 TRY gross, read on 27 December 2026', url: 'https://www.csgb.gov.tr/Media/5o0gwuqm/asgari-%C3%BCcret-2027.pdf' },
      ],
      name: 'Minimum Wage by Country', line: 'Statutory minimum wage per month, week and hour in 34 countries',
      title: 'Minimum Wage by Country: Monthly and Hourly, 2026 | LIVDAR',
      description: 'See the statutory national minimum wage of 34 countries per month, week, hour and year, in the national currency and in euros, for the weekly hours you work.',
      h1: 'Minimum wage by country',
      intro: 'Pick a country and enter your weekly hours. Monthly minimums (Eurostat) are turned into an hourly figure for your hours; hourly minimums (US, UK, Canada, Australia, Japan) into a monthly one.',
      terms: {
        ...Object.fromEntries(WAGE_COUNTRIES), ...CURRENCY_TERMS,
        month: 'A monthly amount (Eurostat, July 2026)', hour: 'An hourly rate set by law',
        eurostat: 'Eurostat, earn_mw_cur, July 2026', dol: 'US Department of Labor, since 24 July 2009', govuk: 'GOV.UK, from 1 April 2026', canada: 'Government of Canada, from 1 April 2026',
        fwc: 'Fair Work Commission, from 1 July 2026', mhlw: 'MHLW, weighted average of the prefectures, from October to December 2026',
        milov5: 'MiLoV5 (Germany), from 1 January 2027', smicDec2026: 'Décret 2026-1082 (France), from 1 December 2026', rijksoverheid: 'Rijksoverheid (Netherlands), from 1 January 2027',
        si533: 'S.I. No. 533/2026 (Ireland), from 1 January 2027', duPl2027: 'Dz.U. 2026 poz. 1213 (Poland), from 1 January 2027', rd1013: 'Real Decreto 1013/2026 (Spain), 18,004 a year over 12 months, from 1 January 2027',
        mpsvCz2027: 'Sdělení MPSV 171/2026 Sb. (Czechia), from 1 January 2027', skOzn2027: 'Oznámenie 233/2026 Z. z. (Slovakia), from 1 January 2027', bgPms2027: 'ПМС № 235/2026 (Bulgaria), from 1 January 2027',
        hrNn2027: 'NN 124/2026 (Croatia), from 1 January 2027', lvMk2027: 'MK noteikumi Nr. 705 (Latvia), from 1 January 2027', eeGov2027: 'Government of Estonia, 17 December 2026, from 1 January 2027', trCsgb2027: 'Ministry of Labour (Türkiye), gross, from 1 January 2027',
        nextRead: 'Newest rate published by the government', nextNone: 'No newer official rate read on 27 December 2026: the current figure',
      },
      inputs: [
        f('country', 'select', { label: 'Country', default: 'es', options: opts(WAGE_COUNTRIES) }),
        f('hours', 'number', { label: 'Hours worked per week', suffix: 'hours', default: 40, exclusiveMin: 0, max: 80, step: 0.5 }),
        f('rates', 'select', { label: 'Rates', default: 'current', advanced: true, options: opts([['current', 'Current figures (Eurostat July 2026 and the national hourly rates)'], ['next', 'Newest rates published by the governments (from 1 January 2027 where set)']]) }),
      ],
      output: {
        headline: { path: 'monthly', format: 'num2', label: 'Minimum wage per month (national currency)' },
        stats: [
          { path: 'cur', format: 'term', label: 'Currency' }, { path: 'hourly', format: 'num2', label: 'Per hour at your weekly hours' },
          { path: 'weekly', format: 'num2', label: 'Per week' }, { path: 'yearly', format: 'num2', label: 'Per year' },
          { path: 'basis', format: 'term', label: 'The law sets' }, { path: 'official', format: 'num2', label: 'Official figure' },
          { path: 'officialHours', format: 'num1', label: 'Weekly hours in the official figure' }, { path: 'officialWeekly', format: 'num2', label: 'Official weekly figure' },
          { path: 'eur', format: 'num2', label: 'Per month in euros (Eurostat)' }, { path: 'eurHourly', format: 'num2', label: 'Per hour in euros at your weekly hours' },
          { path: 'src', format: 'term', label: 'Source' },
          { path: 'from', format: 'isoDate', label: 'Rate valid from' }, { path: 'nextStatus', format: 'term', label: 'Newest rate' },
        ],
        table: { path: 'all', columns: [{ path: 'country', label: 'Country', format: 'term' }, { path: 'perMonth', label: 'Per month', format: 'num2' }, { path: 'perHour', label: 'Per hour', format: 'num2' }, { path: 'cur', label: 'Currency', format: 'text' }, { path: 'eur', label: 'Per month in EUR', format: 'num2' }, { path: 'from', label: 'Valid from', format: 'isoDate', hideEmpty: true }] },
      },
      answer: 'Spain\'s statutory minimum wage is EUR 1,425 a month in Eurostat\'s July 2026 data (14 payments a year spread over 12 months). At 40 hours a week that is 1,425 x 12 / 52 / 40 = EUR 8.22 an hour and EUR 17,100 a year. The US federal minimum is $7.25 an hour, or $1,256.67 a month at 40 hours.',
      method: [
        'Monthly to hourly: monthly x 12 / 52 / weekly hours. Hourly to monthly: hourly x weekly hours x 52 / 12. Week = month x 12 / 52; year = month x 12.',
        'Eurostat gives the gross monthly minimum on 1 July 2026; where it is paid more than 12 times a year (Spain, Portugal, Greece) Eurostat spreads it over 12 months. Non-euro countries also show Eurostat\'s euro figure.',
        'Hourly rates: US federal $7.25; UK National Living Wage (21 and over) £12.71; Canada federal $18.15; Australia $26.44 ($1,004.90 for a 38 hour week); Japan 1,177 yen, the national weighted average of prefectural minimums. Newest rates, if chosen (read on 27 December 2026): from 1 January 2027 Germany 14.60, the Netherlands 15.29 (21 and over) and Ireland 14.94 an hour; Poland 4,950 PLN, Czechia 24,900 CZK, Slovakia 972, Bulgaria 660, Croatia 1,130, Latvia 820, Estonia 997 and Türkiye 42,966 TRY gross a month; Spain 18,004 a year (1,286 x 14), shown over 12 months; France 12.51 an hour from 1 December 2026. Euro figures stay Eurostat\'s and are left out for these new rates.',
        READ,
      ],
      limits: [
        'Not legal or payroll advice. Many countries set the minimum per hour and assume their own standard week, so the hourly figure shown for a monthly minimum is only an equivalent at your hours. Lower rates for young workers, apprentices or trainees, and higher regional, state, provincial or sector minimums (US states, Canadian provinces, Japanese prefectures, collective agreements) are not shown.',
        'Austria, Denmark, Finland, Italy, Sweden, Norway, Iceland and Switzerland have no statutory national minimum in Eurostat; wages there are set by collective agreements. Rates change often: the UK rises to £13.21 on 1 April 2027 and most countries change on 1 January. The newest rates option holds the new rates read on 27 December 2026 for 13 countries; every other country keeps its current figure: its next rate was not yet set in an official text, the text could not be read on that date, or the rate is not set on the same basis as the figure shown.',
      ],
      examples: [
        { id: 'spain', title: 'Spain at 40 hours a week', input: { country: 'es', hours: 40 } },
        { id: 'uk', title: 'UK National Living Wage at 37.5 hours', input: { country: 'uk', hours: 37.5 } },
        { id: 'australia', title: 'Australia at 38 hours a week', input: { country: 'au', hours: 38 } },
      ],
      cta: 'work', cta2: 'move', related: ['salary-converter', 'part-time-salary-calculator', 'work-hours-calculator', 'prorated-salary-calculator'],
    },
    {
      ...REGULATED, id: 'DF005', category: 'finance', slug: 'eu-import-vat-calculator', fn: 'dfEuImport', simulation: true,
      sources: [
        { name: 'Your Europe (European Commission): VAT rates applied in EU member countries', url: 'https://europa.eu/youreurope/business/taxation/vat/vat-rules-rates/index_en.htm' },
        { name: 'European Commission: guidance on the temporary flat duty on low value imports (1 July 2026 to 1 July 2028)', url: 'https://taxation-customs.ec.europa.eu/news/guidance-and-legal-text-temporary-flat-fee-low-value-imports-which-will-apply-until-1-july-2028-2026-06-08_en' },
        { name: 'European Commission, Access2Markets: EUR 3 customs duty per item on low value e-commerce consignments', url: 'https://trade.ec.europa.eu/access-to-markets/en/news/eu-applies-eu3-customs-duty-item-low-value-e-commerce-consignments' },
        { name: 'European Commission: VAT One Stop Shop and Import One Stop Shop (IOSS)', url: 'https://vat-one-stop-shop.ec.europa.eu/one-stop-shop_en' },
      ],
      name: 'EU Import VAT Calculator', line: 'VAT and customs duty on an online order shipped into the EU',
      title: 'EU Import VAT and Customs Calculator for Online Orders | LIVDAR',
      description: 'Estimate the VAT and customs duty on an online order shipped into any EU country from outside the EU, with the EUR 3 duty on parcels up to EUR 150 and IOSS.',
      h1: 'EU import VAT and customs calculator',
      intro: 'Enter the price of the goods and the shipping in euros, the EU country it is delivered to, and whether the shop charged VAT at checkout (IOSS). Amounts are in euros because the EUR 150 limit is set in euros.',
      terms: {
        ...Object.fromEntries(EU_COUNTRIES),
        flat: 'Temporary flat duty: EUR 3 per kind of goods (value up to EUR 150)', rate: 'Duty rate you entered (value above EUR 150)',
        checkout: 'At checkout, charged by the seller (IOSS)', delivery: 'On import, usually collected by the carrier before delivery',
        iossOver: 'IOSS covers consignments up to EUR 150 only: above it VAT is paid on import',
        goods: 'Goods', shipping: 'Shipping and insurance', duty: 'Customs duty', vat: 'Import VAT', handling: 'Carrier handling fee', total: 'Total cost',
      },
      inputs: [
        f('country', 'select', { label: 'Delivered to', default: 'de', options: opts(EU_COUNTRIES) }),
        f('goods', 'number', { label: 'Price of the goods', suffix: 'EUR', default: 80, exclusiveMin: 0, max: 1e7, step: 0.01, hint: 'Without shipping: this is the value checked against EUR 150' }),
        f('shipping', 'number', { label: 'Shipping and insurance', suffix: 'EUR', default: 10, min: 0, max: 1e6, step: 0.01 }),
        f('vatMode', 'select', { label: 'VAT', default: 'import', options: opts([['import', 'Not charged by the shop: paid on delivery'], ['ioss', 'Charged by the shop at checkout (IOSS)']]) }),
        f('lines', 'integer', { label: 'Different kinds of goods in the parcel', default: 1, min: 1, max: 100, hint: 'For parcels up to EUR 150: the EUR 3 duty applies per kind of goods (tariff classification), not per piece' }),
        f('dutyPct', 'number', { label: 'Customs duty rate', suffix: '%', default: 0, min: 0, max: 100, step: 0.1, hint: 'Only for goods above EUR 150: look up the rate for your goods in the EU TARIC database' }),
        f('handling', 'number', { label: 'Carrier handling or clearance fee', suffix: 'EUR', default: 0, min: 0, max: 1e5, step: 0.01, advanced: true, hint: 'Some postal services and couriers charge a fee to collect VAT and duty' }),
      ],
      output: {
        headline: { path: 'total', format: 'num2', label: 'Total cost of the order (EUR)' },
        stats: [
          { path: 'vat', format: 'num2', label: 'Import VAT (EUR)' }, { path: 'vatRatePct', format: 'pct', label: 'Standard VAT rate' },
          { path: 'vatBase', format: 'num2', label: 'VAT charged on (EUR)' }, { path: 'when', format: 'term', label: 'VAT is paid' },
          { path: 'duty', format: 'num2', label: 'Customs duty (EUR)' }, { path: 'dutyRule', format: 'term', label: 'Duty rule' },
          { path: 'extra', format: 'num2', label: 'Taxes and fees on top of the price (EUR)' }, { path: 'extraPct', format: 'pct', label: 'On top of goods and shipping' },
          { path: 'iossNote', format: 'term', label: 'Note' },
        ],
        table: { path: 'rows', columns: [{ path: 'item', label: 'Item', format: 'term' }, { path: 'amount', label: 'EUR', format: 'num2' }] },
      },
      answer: 'Every import into the EU pays VAT from the first euro, and since 1 July 2026 parcels worth up to EUR 150 also pay a flat customs duty of EUR 3 per kind of goods. Goods of EUR 80 with EUR 10 shipping delivered to Germany pay 19% VAT on 93 (goods, shipping and the EUR 3 duty): 17.67, so the order costs 110.67.',
      method: [
        'Value up to EUR 150 (goods only, without shipping): customs duty = EUR 3 x kinds of goods, the temporary flat duty on distance sales from 1 July 2026 to 1 July 2028. Above EUR 150: duty = (goods + shipping) x the duty rate you enter.',
        'VAT paid on delivery: (goods + shipping + duty) x the standard VAT rate of the country. VAT charged at checkout under IOSS (only up to EUR 150): (goods + shipping) x the rate.',
        'Total = goods + shipping + duty + VAT + any carrier fee. Standard VAT rates: Your Europe table, last checked by the Commission on 13 July 2026.',
        READ,
      ],
      limits: [
        'An estimate, not customs or tax advice. The standard VAT rate is used: books, food, medicines and some other goods have reduced rates. Excise goods (alcohol, tobacco, fuel) are excluded: they owe excise duty as well.',
        'The customs value counts transport only to the EU border, so customs may use a lower base than the shipping you paid. Gifts between private persons, goods of EU origin under a trade agreement, bonded warehouse sales and the planned EU handling fee are not covered. Who pays the EUR 3 duty is set by the seller or carrier: it may be in the price already.',
      ],
      examples: [
        { id: 'de', title: 'EUR 80 order with EUR 10 shipping to Germany', input: { country: 'de', goods: 80, shipping: 10, vatMode: 'import', lines: 1, dutyPct: 0, handling: 0 } },
        { id: 'ioss', title: 'The same order to France with VAT paid at checkout', input: { country: 'fr', goods: 80, shipping: 10, vatMode: 'ioss', lines: 2, dutyPct: 0, handling: 0 } },
        { id: 'over150', title: 'EUR 400 order to Sweden at a 12% duty rate with a courier fee', input: { country: 'se', goods: 400, shipping: 25, vatMode: 'import', lines: 1, dutyPct: 12, handling: 15 } },
      ],
      cta: 'move', cta2: 'work', related: ['sales-tax-vat-calculator', 'eu-duty-free-allowance-checker', 'vat-refund-calculator', 'currency-exchange-cost-calculator'],
    },
    {
      ...REGULATED, id: 'DF006', category: 'travel', slug: 'city-tourist-tax-calculator', fn: 'dfCityTax',
      sources: [
        { name: 'Ville de Paris: taxe de séjour tariffs from 1 January 2026; the grid from 1 January 2027 is identical (read on 27 December 2026)', url: 'https://taxedesejour.paris.fr/' },
        { name: 'Gemeente Amsterdam: belastingtarieven 2026', url: 'https://www.amsterdam.nl/belastingen/belastingtarieven-2026/' },
        { name: 'Lokale regelgeving (overheid.nl): Amsterdam Verordening Toeristenbelasting 2024, text in force from 1 January 2027 (16%), read on 27 December 2026', url: 'https://lokaleregelgeving.overheid.nl/CVDR703815/2' },
        { name: 'Service Berlin: Übernachtungsteuer', url: 'https://service.berlin.de/dienstleistung/326105/' },
        { name: 'Agència Tributària de Catalunya: tourist tax rates from 1 April 2026', url: 'https://atc.gencat.cat/web/.content/atc_tributs/ieet/documents/IEET-info-rates-en.pdf' },
        { name: 'Agència Tributària de Catalunya: Llei 2/2026, one rate for Barcelona city from 1 April 2026, read on 27 December 2026', url: 'https://atc.gencat.cat/ca/agencia/noticies/detall-noticia/20260310-ieet-tarifes' },
        { name: 'Ajuntament de Barcelona: Ordenança fiscal 2.2, municipal surcharge (BOPB of 2 February 2026), 6 euros from 1 April 2027, read on 27 December 2026', url: 'https://ajuntament.barcelona.cat/hisenda/sites/default/files/normativa/2026-02/2.2-ordenanca-recarrec-turistic.pdf' },
        { name: 'Roma Capitale: contributo di soggiorno tariffs', url: 'https://www.comune.roma.it/web-resources/cms/documents/Nuove_tariffe_contributo_di_soggiorno_dal_01.10.2023_logo.pdf' },
        { name: 'Stadt Wien: Ortstaxe (5% to 30 June 2027, 8% from 1 July 2027, read again on 27 December 2026)', url: 'https://www.wien.gv.at/amtswege/ortstaxe' },
        { name: 'Prague City Hall: local tourist fee', url: 'https://sdileneubytovani.praha.eu/jnp/en/for_accommodation_providers/local_tourist_fee.html' },
        { name: 'Câmara Municipal de Lisboa: taxa municipal turística', url: 'https://www.lisboa.pt/' },
        { name: 'Câmara Municipal do Porto: taxa municipal turística', url: 'https://taxaturistica.cm-porto.pt/' },
        { name: 'City of Edinburgh Council: Edinburgh Visitor Levy', url: 'https://www.edinburgh.gov.uk/business/visitor-levy-edinburgh' },
        { name: 'Brussels Fiscality: tax on tourist accommodation from 1 January 2026', url: 'https://be.brussels/en/taxes-finances/tax-tourist-accommodation-establishments-higher-rates-1-january-2026' },
        { name: 'Stadt Köln: Kulturförderabgabe', url: 'https://www.stadt-koeln.de/artikel/73632/index.html' },
        { name: 'Hamburg: Kultur- und Tourismustaxe', url: 'https://www.hamburg.de/resource/blob/207440/6fd57cb518d0083a3c6a86815fcc1140/anmeldung-der-ktt-data.pdf' },
        { name: 'HmbGVBl. 2026 No. 9 of 17 March 2026: Drittes Gesetz zur Änderung kommunalabgabenrechtlicher Vorschriften of 4 March 2026, new bands from 1 January 2027, read on 27 December 2026', url: 'https://www.luewu.de/wp-content/uploads/2026/03/GVBL_HH_2026-9.pdf' },
      ],
      name: 'City Tourist Tax Calculator', line: 'The tourist tax for your stay in 13 European cities',
      title: 'City Tourist Tax Calculator: Paris, Rome, Barcelona and More | LIVDAR',
      description: 'Work out the tourist tax for a stay in Paris, Rome, Barcelona, Amsterdam, Berlin, Vienna, Prague, Lisbon, Edinburgh and more, by type of stay, nights and guests.',
      h1: 'City tourist tax calculator',
      intro: 'Pick the city and the type of accommodation, then enter the nights, the guests and the room price before VAT. The table shows what the same stay costs in tax in the other cities.',
      terms: {
        ...Object.fromEntries(CITIES), ...CURRENCY_TERMS,
        person: 'A fixed amount per guest per night', pct: 'A percentage of the room price per night', unit: 'A fixed amount per room per night',
        band: 'A fixed amount per guest per night, by price band', parisPct: '5% of the price per guest, plus the regional parts, capped at EUR 15.93',
        u18: 'Guests under 18 do not pay', u17: 'Guests aged 16 or under do not pay', u13: 'Children under 13 do not pay', u10: 'Children under 10 do not pay',
        none: 'No age exemption: the tax is on the price or on the room',
        exVat: 'The price before VAT', exVatBreakfast: 'The price before VAT and without breakfast', inclVat: 'The price including VAT (worked out here from the price before VAT plus 7%)',
        capped: 'Only the first nights are taxed in this city',
        nextRead: 'Newest rate published by the city or the region', nextNone: 'No newer official rate read on 27 December 2026: the current rate',
      },
      inputs: [
        f('city', 'select', { label: 'City', default: 'paris', options: opts(CITIES) }),
        f('stay', 'select', { label: 'Accommodation', default: 'star4', options: opts(STAYS) }),
        f('nights', 'integer', { label: 'Nights', default: 3, min: 1, max: 60 }),
        f('guests', 'integer', { label: 'Guests in the room', default: 2, min: 1, max: 20 }),
        f('exemptGuests', 'integer', { label: 'Of whom exempt', default: 0, min: 0, max: 19, crossCheck: true, hint: 'Usually children below the age the city sets: the result shows it' }),
        f('price', 'number', { label: 'Room price per night before VAT', default: 150, min: 0, max: 1e5, step: 0.01, hint: 'In the city\'s currency, without breakfast; used where the tax is a percentage or depends on the price' }),
        f('rates', 'select', { label: 'Rates', default: 'current', advanced: true, options: opts([['current', 'Current rates'], ['next', 'Newest rates published by the cities, with the date they apply from']]) }),
      ],
      output: {
        headline: { path: 'total', format: 'num2', label: 'Tourist tax for the stay (city\'s currency)' },
        stats: [
          { path: 'cur', format: 'term', label: 'Currency' }, { path: 'rule', format: 'term', label: 'How it is charged' },
          { path: 'perNight', format: 'num2', label: 'Tax per night for the room' }, { path: 'perPerson', format: 'num2', label: 'Per paying guest per night' },
          { path: 'ratePct', format: 'pct', label: 'Rate' }, { path: 'base', format: 'term', label: 'Worked out on' },
          { path: 'payers', format: 'int', label: 'Guests who pay' }, { path: 'taxedNights', format: 'int', label: 'Nights taxed' },
          { path: 'capNote', format: 'term', label: 'Cap' }, { path: 'exempt', format: 'term', label: 'Who is exempt' },
          { path: 'from', format: 'isoDate', label: 'Rate valid from' }, { path: 'nextStatus', format: 'term', label: 'Newest rate' },
        ],
        table: { path: 'compare', columns: [{ path: 'city', label: 'Same stay in', format: 'term' }, { path: 'total', label: 'Tax', format: 'num2' }, { path: 'cur', label: 'Currency', format: 'text' }, { path: 'rule', label: 'Charged as', format: 'term' }, { path: 'from', label: 'Valid from', format: 'isoDate', hideEmpty: true }] },
      },
      answer: 'In Paris a 4 star hotel charges a tourist tax of EUR 8.45 per adult per night in 2026 (the city\'s 2.60 plus the departmental and regional parts), so two adults pay 8.45 x 2 x 3 = EUR 50.70 for 3 nights. In Rome the same stay costs 7.50 x 2 x 3 = EUR 45.00.',
      method: [
        'Fixed rates: rate x guests who pay x nights, up to the city\'s cap (Barcelona, Lisbon and Porto 7 nights, Rome 10 and campsites 5). Prague charges CZK 50 per person per day except the first day, which equals one charge per night.',
        'Percentage rates: rate x room price per night x nights: Amsterdam 12.5%, Berlin 7.5%, Vienna 5% (from 1 July 2026), Edinburgh 5% (first 5 nights) and Cologne 5% of the price including 7% VAT.',
        'Brussels charges per room per night (EUR 5, EUR 4 for bed and breakfast, EUR 3 for campsites). Hamburg charges per guest per night by band of the net price per guest; from 1 January 2027 up to EUR 15 nothing, then EUR 0.80 up to 35, 1.50 up to 50, 3 up to 100, 4.50 up to 150, 6 up to 200 and 1.50 more per started EUR 50. Paris unclassified rentals pay 5% of the price per guest, times 3.25 for the added parts, at most EUR 15.93.',
        READ,
      ],
      limits: [
        'An estimate, not tax advice. Cities change their rates often. The newest rates option, read on 27 December 2026, gives Amsterdam 16% from 1 January 2027, Vienna 8% from 1 July 2027 (5% until 30 June 2027), Barcelona 1 euro more from 1 April 2027 (surcharge of 6 euros), Hamburg its new bands from 1 January 2027 and the Paris grid, unchanged in 2027; the other cities had published no newer rate that could be read. Paris palaces pay EUR 15.93, Paris campsites of 1 or 2 stars EUR 0.65, Barcelona cruise passengers and Rome youth hostels have their own rules, and Barcelona adds VAT on the tax.',
        'Exemptions beyond age (medical stays, disability, work or study stays, residents) are not applied: enter such guests as exempt. Venice charges day visitors a separate access fee on set days, and Florence, Budapest, Athens and Zurich are not listed because their official rates could not be confirmed.',
      ],
      examples: [
        { id: 'paris', title: 'Paris, 4 star hotel, 2 adults, 3 nights', input: { city: 'paris', stay: 'star4', nights: 3, guests: 2, exemptGuests: 0, price: 150 } },
        { id: 'barcelona', title: 'Barcelona holiday flat, family of 4 with 2 children, 10 nights', input: { city: 'barcelona', stay: 'rental', nights: 10, guests: 4, exemptGuests: 2, price: 180 } },
        { id: 'amsterdam', title: 'Amsterdam 3 star hotel at 140 a night, 4 nights', input: { city: 'amsterdam', stay: 'star3', nights: 4, guests: 2, exemptGuests: 0, price: 140 } },
      ],
      cta: 'stay', cta2: 'walkingTour', related: ['hotel-cost-calculator', 'travel-budget-pace-calculator', 'city-comparison-scorecard'],
    },
  ];
}

export const ART = {
  'gold-value-calculator': ['Value of gold jewellery from weight and purity', 'a small gold ring, a thin gold chain and a tiny gold bar on a jeweller\'s pocket scale, a loupe beside them'],
  'passport-photo-size-by-country': ['Official passport photo sizes', 'a blank passport photo frame with a head silhouette, a small ruler, a closed passport booklet and a pair of scissors'],
  'motorway-vignette-checker': ['Motorway vignettes for a road trip in central Europe', 'a small car on a curving motorway through green hills, a blank windscreen sticker shape and a road sign post with blank panels'],
  'minimum-wage-by-country': ['Minimum wages compared across countries', 'a desk clock, a small stack of coins and a pay envelope beside a tiny globe'],
  'eu-import-vat-calculator': ['VAT and customs on a parcel bought online', 'a cardboard parcel with a blank customs label, a small calculator and a delivery van'],
  'city-tourist-tax-calculator': ['Tourist tax for a city hotel stay', 'a hotel room key with a blank tag, a small suitcase, a bell on a reception desk and a tiny city skyline'],
};
