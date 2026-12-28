// Family m1abroad: tool definitions (owned by its builder).
//
// An IBAN check, a phone number in international form, the roaming data an EU
// plan must include, and a salary at another country's prices. Ids use the MD
// prefix, batch 41. Every table is dated and cited in the tool's sources. HOLD
// until the owner approves them. No research figures here (this repository is
// public).
//
// `privateInput` keeps the tool box out of session recordings: an IBAN or a
// phone number is personal data.

import { schemaField as f } from '../../core.js';
import { COUNTRIES } from '../../data/countries.js';
import { PHONES } from '../../data/phones.js';
import { FX_RATES } from '../../data/fx-rates.js';
import { REGION_CURRENCY } from '../../currencies.js';
import { IBAN_FORMATS, NAMES, PPP } from './data.js';

const SWIFT = { name: 'SWIFT IBAN Registry, release 103, September 2026: length and structure by country (read on 28 December 2026)', url: 'https://www.swift.com/standards/data-standards/iban' };
const IBAN_DATA = { name: 'IBAN formats, open data set built from the registry (read on 28 December 2026)', url: 'https://datahub.io/core/iban-formats' };
const LIBPHONE = { name: 'libphonenumber, numbering plan data by country, Apache 2.0 (read on 28 December 2026)', url: 'https://github.com/google/libphonenumber' };
const YOUR_EUROPE = { name: 'European Union, Your Europe: roaming, fair use and data limits (read on 28 December 2026)', url: 'https://europa.eu/youreurope/citizens/consumers/internet-telecoms/mobile-roaming-costs/' };
const ROAMING_LAW = { name: 'Regulation (EU) 2022/612 on roaming, Article 11: maximum wholesale charges for data', url: 'https://eur-lex.europa.eu/eli/reg/2022/612/oj/eng' };
const BEREC = { name: 'BEREC Guidelines on retail roaming, June 2026: open data bundles and worked examples (read on 28 December 2026)', url: 'https://www.berec.europa.eu/index%2ephp/system/files/2026-06/BoR%20%2826%29%2069_Retail%20Roaming%20Guidelines.pdf' };
const WORLD_BANK = { name: 'World Bank, PPP conversion factor for private consumption (PA.NUS.PRVT.PP), 2025, updated 11 November 2026, CC BY 4.0', url: 'https://data.worldbank.org/indicator/PA.NUS.PRVT.PP' };
const ECB = { name: `European Central Bank reference rates of ${FX_RATES.date}`, url: FX_RATES.url };

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const common = { status: 'HOLD', researchDecision: 'ROUND_M_2026_12_28_ABROAD', riskClass: 'low', batch: 41, engineId: 'EVERYDAY', family: 'm1abroad', sourceIds: [], reviewed: '2026-12-28' };
const stat = (path, format, label) => ({ path, format, label });
const when = (field, ...values) => ({ showWhen: { field, in: values } });

const nameOf = (iso) => NAMES[iso] || COUNTRIES[iso][0];
const namesOf = (table) => Object.fromEntries(Object.keys(table).map((iso) => [iso, nameOf(iso)]));
const optionsOf = (names) => Object.entries(names).map(([value, label]) => ({ value, label })).sort((a, b) => a.label.localeCompare(b.label, 'en'));

const PHONE_NAMES = namesOf(PHONES);
const PPP_NAMES = namesOf(PPP);
const PHONE_OPTIONS = optionsOf(PHONE_NAMES);
const PPP_OPTIONS = optionsOf(PPP_NAMES);

export function TOOLS() {
  return [
    {
      ...common, id: 'MD001', slug: 'iban-checker', fn: 'm1Iban', category: 'finance', privateInput: true,
      transform: 'snapshot', snapshot: { formats: IBAN_FORMATS, names: namesOf(IBAN_FORMATS) },
      cta: 'move', cta2: 'work', sources: [SWIFT, IBAN_DATA],
      name: 'IBAN Checker', line: 'Catch a wrong or missing character before you pay',
      title: 'IBAN Checker: Validate an IBAN Before You Pay | LIVDAR',
      description: 'Check an IBAN for 89 countries: length, pattern and check digits. See what is wrong, the bank code and the IBAN in groups of four. Nothing leaves your browser.',
      h1: 'IBAN checker',
      intro: 'Paste the IBAN from an invoice, a rental contract or your new employer\'s form. The check runs in your browser: the number is not sent or stored.',
      terms: {
        characters: 'Not valid: a character that does not belong', start: 'Not an IBAN', country: 'Not valid: no such country code',
        length: 'Not valid: wrong length', structure: 'Not valid: a character in the wrong place', checksum: 'Not valid: the check digits do not match',
      },
      inputs: [
        f('iban', 'text', { label: 'IBAN', default: 'GB29 NWBK 6016 1331 9268 19', maxLength: 60, placeholder: 'GB29 NWBK 6016 1331 9268 19' }),
      ],
      output: {
        headline: { path: 'verdict', format: 'text', label: 'Result', ifNull: 'why' },
        stats: [
          stat('detail', 'text', 'What is wrong'), stat('country', 'text', 'Country'), stat('lengthText', 'text', 'Length'),
          stat('printed', 'text', 'For paper, in groups of four'), stat('electronic', 'text', 'For online forms'),
          stat('bankCode', 'text', 'Bank code'), stat('sepa', 'text', 'In the SEPA euro payment area'),
        ],
      },
      answer: 'An IBAN is checked in three steps: the length fixed for its country, the pattern of letters and digits, and two check digits. Move the first four characters to the end, turn letters into numbers (A = 10 to Z = 35) and divide by 97: a correct IBAN leaves a remainder of 1. GB29 NWBK 6016 1331 9268 19 has the 22 characters a British IBAN needs and leaves 1.',
      method: [
        'Spaces, dots and dashes are removed and letters become capitals. The first two letters give the country.',
        'The number of characters and the place of letters and digits are compared with the IBAN Registry of SWIFT, which covers 89 countries.',
        'The check digits follow ISO 7064 MOD 97-10: the rearranged number divided by 97 must leave 1. This finds every single wrong character and almost every swap of two neighbours.',
      ],
      limits: [
        'A valid IBAN is well formed. It does not prove that the account exists, is open or belongs to the person you want to pay; ask your bank for its payee name check.',
        'Some countries, such as Spain, France, Italy and Belgium, put a second check inside the account number. It is not tested here, but the two IBAN check digits already catch every single wrong character.',
        'If an IBAN arrives by email or changes suddenly, call the person on a number you already know before you pay.',
        'Some countries have a further check inside the account number. It is not tested here.',
      ],
      examples: [
        { id: 'gb', title: 'A British IBAN', input: { iban: 'GB29 NWBK 6016 1331 9268 19' } },
        { id: 'de', title: 'A German IBAN with two digits swapped', input: { iban: 'DE89 3704 0044 0532 0310 00' } },
        { id: 'fr', title: 'A French IBAN with one character missing', input: { iban: 'FR14 2004 1010 0505 0001 3M02 60' } },
      ],
      related: ['money-transfer-comparison', 'currency-exchange-cost-calculator', 'relocation-budget-calculator'],
    },
    {
      ...common, id: 'MD002', slug: 'international-phone-number-converter', fn: 'm1Phone', category: 'travel', privateInput: true,
      transform: 'snapshot', snapshot: { phones: PHONES, names: PHONE_NAMES },
      cta: 'move', cta2: 'stay', sources: [LIBPHONE],
      name: 'International Phone Number Converter', line: 'The country code, the zero to drop and how to dial',
      title: 'International Phone Number Converter: How to Dial | LIVDAR',
      description: 'Turn a local phone number into its international form, with the right country code and without the extra zero, and see how to dial it from any country.',
      h1: 'International phone number converter',
      intro: 'Type a hotel, landlord or office number the way it is written locally, and pick its country and the country you call from. You get the form to save in your phone and to use in messaging apps.',
      terms: {
        letters: 'Type the digits instead of letters', code: 'No country has this code', short: 'Too short: the area code may be missing',
        long: 'Too long for this country', length: 'Not a length this country uses',
        fifteen: 'Leave out the 15 and type 9 before the area code',
      },
      inputs: [
        f('number', 'text', { label: 'Phone number', default: '020 7946 0958', maxLength: 40, placeholder: '020 7946 0958' }),
        f('country', 'select', { label: 'The number is in', default: 'GB', options: PHONE_OPTIONS }),
        f('from', 'select', { label: 'You call from', default: 'US', options: PHONE_OPTIONS }),
      ],
      output: {
        headline: { path: 'international', format: 'text', label: 'International number', ifNull: 'why' },
        stats: [
          stat('countryName', 'text', 'Country'), stat('mobile', 'text', 'Dial from a mobile'), stat('landline', 'text', 'Dial from a landline'),
          stat('national', 'text', 'Dial inside the country'), stat('whatsapp', 'text', 'WhatsApp chat link'), stat('link', 'text', 'Link for a web page or email'),
          stat('note', 'text', 'Good to know'),
        ],
      },
      answer: 'Write a plus sign, the country code and the number without the zero used at home: the London number 020 7946 0958 becomes +44 2079460958. The plus works from any mobile. From a landline replace it with the exit code of the country you are in: 011 from the United States, 00 from most of Europe.',
      method: [
        'The digit dialled only inside the country is dropped: 0 in most countries, 06 in Hungary, 8 in Russia. Countries without one, such as Italy, Spain or Poland, keep the whole number.',
        'A number that already starts with a plus sign or 00 is read by its country code. A zero left in by mistake, as in +44 (0)20, is taken out.',
        'The length is compared with the lengths used in that country, from the numbering data of libphonenumber.',
      ],
      limits: [
        'The length is checked, not whether the number is in use. The WhatsApp link opens a chat only if that number has an account.',
        'Short numbers, emergency numbers and many free or premium numbers do not work from abroad and are not covered.',
        'Calling a foreign number can cost more than your plan includes. What you type stays in your browser.',
      ],
      examples: [
        { id: 'london', title: 'A London number, called from the United States', input: { number: '020 7946 0958', country: 'GB', from: 'US' } },
        { id: 'rome', title: 'A Rome landline, called from Germany', input: { number: '06 6982 1234', country: 'IT', from: 'DE' } },
        { id: 'zero', title: 'A number with an extra zero in brackets', input: { number: '+49 (0)30 901820', country: 'DE', from: 'FR' } },
      ],
      related: ['world-clock', 'emergency-contact-card-generator', 'time-zone-converter'],
    },
    {
      ...common, id: 'MD003', slug: 'eu-roaming-data-calculator', fn: 'm1Roaming', category: 'travel',
      cta: 'stay', cta2: 'pulse', sources: [YOUR_EUROPE, ROAMING_LAW, BEREC],
      name: 'EU Roaming Data Calculator', line: 'How much of your data plan you can use in the EU',
      title: 'EU Roaming Data Calculator: Your Fair Use Limit | LIVDAR',
      description: 'Work out how many GB your EU mobile plan must let you use abroad at home prices in 2027, and what the extra data can cost if you go over the limit.',
      h1: 'EU roaming data calculator',
      intro: 'A plan from an EU country works in the other EU countries at home prices, but unlimited and very cheap data can have a roaming limit. Enter your plan to see the least your operator must include.',
      terms: {
        twice: 'Twice the price without VAT, divided by the EU data price', full: 'All the data of your plan: no lower roaming limit is allowed',
        prepaidCap: 'Your credit without VAT, divided by the EU data price', prepaidFree: 'What your credit buys at home: no lower roaming limit is allowed',
      },
      inputs: [
        f('plan', 'select', { label: 'Your plan', default: 'unlimited', options: opts([['unlimited', 'Contract with unlimited data'], ['limited', 'Contract with a set amount of data'], ['prepaid', 'Prepaid card, paid per GB']]) }),
        f('price', 'number', { label: 'Price per month, VAT included', suffix: '€', default: 25, exclusiveMin: 0, max: 10000, ...when('plan', 'unlimited', 'limited'), hint: 'The SIM only price, without the instalments for a phone' }),
        f('gb', 'number', { label: 'Data in the plan', suffix: 'GB', default: 100, exclusiveMin: 0, max: 100000, ...when('plan', 'limited') }),
        f('credit', 'number', { label: 'Credit left on the card', suffix: '€', default: 20, exclusiveMin: 0, max: 10000, ...when('plan', 'prepaid') }),
        f('pricePerGb', 'number', { label: 'Price of 1 GB at home, VAT included', suffix: '€', default: 1, min: 0, max: 1000, ...when('plan', 'prepaid') }),
        f('vatPct', 'number', { label: 'VAT in the price', suffix: '%', default: 20, min: 0, max: 30, hint: 'For example 19 in Germany, 20 in France, 21 in Spain, 22 in Italy' }),
        f('need', 'number', { label: 'Data you expect to use abroad', suffix: 'GB', default: 30, min: 0, max: 10000 }),
      ],
      output: {
        headline: stat('allowance', 'gb', 'Data your plan must include abroad, at least'),
        stats: [
          stat('rule', 'term', 'How it is set'), stat('left', 'gb', 'Left after your trip'), stat('over', 'gb', 'Over the limit'),
          stat('extra', 'money', 'Most the extra data can cost, VAT included'), stat('unit', 'money', 'Your price per GB without VAT'),
          stat('priceNet', 'money', 'Plan price without VAT'), stat('capWithVat', 'money', 'Highest price of an extra GB, VAT included'),
        ],
      },
      answer: 'For an unlimited plan divide the price without VAT by the EU wholesale price of data, €1 per GB from 1 January 2027, and double it. A plan of €25 a month with 20% VAT costs €20.83 without it, so it must include at least 41.7 GB a month in other EU countries. Data beyond that can cost at most €1 per GB plus VAT.',
      method: [
        'Unlimited data: GB abroad = 2 x price without VAT / €1.',
        'A set amount of data: if a GB costs you €1 or more without VAT, all of it works abroad. If it costs less, the operator may apply the same formula, never above what your plan holds at home.',
        'Prepaid: if a GB costs you less than €1 without VAT, GB abroad = credit left without VAT / €1. Otherwise the credit is used at the home price.',
        'Extra data costs at most €1 per GB plus VAT. The cap was €1.10 in 2026 and stays at €1 from 2027.',
      ],
      limits: [
        'This is the legal minimum. Many operators include more; the figure that counts is in your contract, and you must get a message when you reach it.',
        'It covers the EU, Iceland, Liechtenstein, Norway, Moldova and Ukraine. The United Kingdom, Switzerland, Turkey and the Western Balkans are not included unless your operator adds them.',
        'Roaming at home prices is for travel. If over four months you are abroad more than at home and use more data there, the operator can ask you to explain and then charge extra.',
        'If you pay in another currency, convert the price to euro first.',
      ],
      examples: [
        { id: 'unlimited', title: 'Unlimited data for €25 a month', input: { plan: 'unlimited', price: 25, vatPct: 20, need: 30 } },
        { id: 'cheap', title: '100 GB for €12 a month in Italy', input: { plan: 'limited', price: 12, gb: 100, vatPct: 22, need: 25 } },
        { id: 'prepaid', title: 'Prepaid card with €20 left', input: { plan: 'prepaid', credit: 20, pricePerGb: 1, vatPct: 21, need: 10 } },
      ],
      related: ['travel-data-usage-calculator', 'power-bank-wh-calculator', 'etias-eta-checker'],
    },
    {
      ...common, id: 'MD004', slug: 'purchasing-power-parity-calculator', fn: 'm1Ppp', category: 'finance',
      transform: 'snapshot', snapshot: {
        ppp: PPP, names: PPP_NAMES, currency: Object.fromEntries(Object.keys(PPP).map((iso) => [iso, REGION_CURRENCY[iso]])),
        fx: { base: FX_RATES.base, rates: FX_RATES.rates }, compare: ['US', 'GB', 'DE', 'FR', 'ES', 'PT', 'PL', 'RO', 'AE', 'IN', 'TH', 'MX'],
      },
      cta: 'move', cta2: 'work', sources: [WORLD_BANK, ECB],
      name: 'Purchasing Power Parity Calculator', line: 'What your salary is worth at another country\'s prices',
      title: 'Purchasing Power Parity (PPP) Calculator for Salaries | LIVDAR',
      description: 'See the salary that buys the same in another country, from World Bank price data for 82 countries, next to what the exchange rate alone would give.',
      h1: 'Purchasing power parity calculator',
      intro: 'A salary converted at the exchange rate says little about the life it pays for. Enter a salary and two countries to see the amount that buys the same goods and services there.',
      inputs: [
        f('amount', 'number', { label: 'Salary, in the currency of the first country', default: 60000, exclusiveMin: 0, max: 1e12 }),
        f('from', 'select', { label: 'You are paid in', default: 'US', options: PPP_OPTIONS }),
        f('to', 'select', { label: 'You compare with', default: 'ES', options: PPP_OPTIONS }),
      ],
      output: {
        headline: stat('equal', 'text', 'Salary that buys the same there'),
        stats: [
          stat('exchanged', 'text', 'At the exchange rate'), stat('level', 'text', 'Prices there'),
          stat('dollars', 'text', 'In US prices'), stat('factor', 'text', 'Price ratio'),
        ],
        table: { path: 'rows', columns: [{ path: 'country', label: 'Country' }, { path: 'equal', label: 'Salary that buys the same', format: 'text' }] },
      },
      answer: 'Divide the salary by the PPP factor of the country it is paid in and multiply by the factor of the other one. For $60,000 in the United States (factor 1) and Spain (0.607856), 60,000 x 0.607856 is about €36,471: that salary buys in Spain what $60,000 buys in the United States.',
      method: [
        'Equal salary = salary / PPP factor of the first country x PPP factor of the second. The factor is the local money needed to buy what one dollar buys in the United States.',
        'The factors are those of the World Bank for household spending in 2025, so they cover food, rent, transport, services and other everyday prices.',
        `The exchange rate figure uses the reference rates of the European Central Bank of ${FX_RATES.date}. It is left out for currencies the bank does not publish.`,
      ],
      limits: [
        'The factors are national averages for one year. A capital or a tourist town can be much dearer than the country, and rent is where cities differ most.',
        'Salaries are compared before or after tax, as you enter them. Taxes, social contributions and what they pay for differ between countries.',
        'Where prices rise fast, as in Turkey or Egypt, a 2025 factor is soon too low.',
      ],
      examples: [
        { id: 'us-es', title: '$60,000 in the United States, compared with Spain', input: { amount: 60000, from: 'US', to: 'ES' } },
        { id: 'in-de', title: '2,000,000 rupees in India, compared with Germany', input: { amount: 2000000, from: 'IN', to: 'DE' } },
        { id: 'gb-pt', title: '£3,000 a month in the United Kingdom, compared with Portugal', input: { amount: 3000, from: 'GB', to: 'PT' } },
      ],
      related: ['job-offer-comparison', 'relocation-budget-calculator', 'city-comparison-scorecard'],
    },
  ];
}

export const ART = {
  'iban-checker': ['checking a bank account number', 'a bank card and a paper form under a magnifying glass, beside a small stack of coins'],
  'international-phone-number-converter': ['calling a number in another country', 'a telephone handset with a coiled cord beside a globe'],
  'eu-roaming-data-calculator': ['using a phone plan abroad', 'a smartphone beside a passport and a small suitcase'],
  'purchasing-power-parity-calculator': ['what the same salary buys in two countries', 'a balance with coins on one pan and a grocery bag on the other'],
};
