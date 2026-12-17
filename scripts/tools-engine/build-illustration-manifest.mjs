// Writes docs/seo-microtools/ILLUSTRATION_MANIFEST.csv and .md: one 3D
// illustration brief per engine tool page, in the style of the 13 approved
// Toolkit illustrations. One image per tool, reused by every geographic and
// language variant of that tool. Run: node scripts/tools-engine/build-illustration-manifest.mjs
import { writeFileSync } from 'node:fs';
import { PAGE_TOOLS } from '../../lib/tools-engine/tools.js';
import { ART } from '../../components/toolkit/catalog.js';
import { LOCALIZED_PAGES, localizedPath } from '../../lib/tools-engine/i18n/index.js';

// Localized pages reuse the image of their English tool, by English slug.
const LOCAL = (slug) => LOCALIZED_PAGES.filter((p) => p.enSlug === slug).map((p) => localizedPath(p.lang, p.slug));
const reuseNote = (slug, base) => (LOCAL(slug).length ? `${base}; reused by ${LOCAL(slug).join(' ')}` : base);

const root = new URL('../../', import.meta.url);
const STYLE = 'Glossy 3D clay-render icon in the style of the approved LIVDAR Toolkit art: soft rounded forms, matte-satin plastic, gentle studio light from the top left, soft contact shadow under the objects, LIVDAR green (#0E7A4F to #22C55E) as the accent colour with warm neutrals, three-quarter view, no text, letters or digits on any surface, no logos or brands, no people\'s faces, transparent background';
const SIZE = { master: '1200x900 PNG, transparent', web: '400x300 WebP (alpha), under 20 KB', display: 'w: 200, h: 150 (CSS px, shown at up to 200 px wide)' };

// slug: [concept, objects]
const C = {
  'flight-distance-calculator': ['Distance between two airports', 'a small white airliner flying along a dotted arc between two green map pins on a tilted mini globe'],
  'nearest-airport-finder': ['Closest airport to a place', 'a green map pin with a radar-style ring around it and a tiny control tower beside it'],
  'walking-time-calculator': ['Time on foot', 'a green sneaker stepping beside a round stopwatch'],
  'time-zone-converter': ['Converting clock times', 'two round wall clocks showing different hands, joined by a curved green arrow'],
  'flight-arrival-time-calculator': ['Local arrival time', 'a landing airliner above a round clock with a small sun and moon on its rim'],
  'days-between-dates-calculator': ['Counting days', 'two desk calendar pages with green rings joined by a bracket'],
  'business-days-calculator': ['Working days only', 'a calendar grid with five green squares and two grey ones, a small briefcase in front'],
  'work-hours-calculator': ['Hours worked', 'a punch clock card standing beside a round clock'],
  'salary-converter': ['Pay per hour, month, year', 'a stack of coins, a small banknote and a circular arrow'],
  'pay-raise-calculator': ['Pay rise', 'a coin stack with a green upward arrow'],
  'overtime-calculator': ['Overtime pay', 'a clock with an extra green segment and a coin'],
  'rent-increase-calculator': ['Rent going up', 'a small house with a green upward arrow on its roof'],
  'move-in-cost-calculator': ['Cash to move in', 'an open door with a key and a coin stack'],
  'ev-vs-petrol-cost-calculator': ['Electric against petrol', 'a green charging plug and a fuel nozzle facing each other over a balance'],
  'fuel-range-calculator': ['How far a tank goes', 'a fuel gauge with a needle near full and a road curving away'],
  'carpool-cost-calculator': ['Sharing a car', 'a compact car with three seat markers and coins split into three'],
  'mileage-reimbursement-calculator': ['Mileage claim', 'a car odometer and a receipt with a green tick'],
  'electricity-cost-calculator': ['Electricity cost', 'a plug, a light bulb and a coin'],
  'tip-calculator': ['Tipping', 'a restaurant bill tray with coins and a small green percent badge drawn as a shape, not a character'],
  'per-diem-calculator': ['Daily travel allowance', 'a calendar page with a coin on it and a small suitcase'],
  'study-abroad-budget-calculator': ['Studying abroad', 'a graduation cap on a stack of books with a small globe'],
  'medical-travel-budget-planner': ['Medical trip logistics', 'a suitcase with a green cross tag and a calendar (keep neutral, no medical procedure shown)'],
  'treatment-quote-comparison': ['Comparing quotes', 'two quote sheets side by side with a green check on one'],
  'points-value-calculator': ['Points value', 'a loyalty card with star shapes turning into coins'],
  'cruise-drink-package-calculator': ['Drink package', 'a small cruise ship with a cocktail glass and a coin'],
  'gpa-calculator': ['Grade average', 'a report card with green bars and a pencil'],
  'sunrise-sunset-calculator': ['Sunrise and sunset', 'a half sun rising over a small hill with a clock face behind'],
  'hiking-time-calculator': ['Hiking time', 'a mountain with a winding path, a boot and a stopwatch'],
  'cycling-time-calculator': ['Cycling time', 'a city bike beside a stopwatch'],
  'driving-time-calculator': ['Driving time', 'a car on a short road with a clock above it'],
  'car-cost-per-km-calculator': ['Cost of a car per km', 'a car with a coin stack and a road marker post'],
  'car-rental-cost-calculator': ['Car rental cost', 'a car key on a tag with a coin and a calendar'],
  'parking-cost-calculator': ['Parking cost', 'a parking meter beside a small car'],
  'ev-charging-time-calculator': ['Charging time', 'an electric car at a charging post with a battery icon filling green'],
  'ev-range-calculator': ['Electric range', 'a battery shape with a road extending from it'],
  'taxi-fare-calculator': ['Taxi fare', 'a taxi roof light and a fare meter'],
  'hotel-cost-calculator': ['Hotel cost', 'a hotel bell, a room key and a coin'],
  'pass-break-even-calculator': ['Is the pass worth it', 'a transit pass card on a balance with single tickets on the other pan'],
  'currency-exchange-cost-calculator': ['Exchange cost', 'two banknotes of different colours with circular arrows between them'],
  'money-transfer-comparison': ['Sending money abroad', 'a paper plane carrying a coin between two small houses'],
  'mortgage-calculator': ['Mortgage', 'a house on a calendar with a coin stack'],
  'rental-yield-calculator': ['Rental yield', 'a house with a green growing bar chart beside it'],
  'freelance-rate-calculator': ['Freelance day rate', 'a laptop with a coin and a calendar'],
  'equity-vesting-calculator': ['Vesting schedule', 'a staircase of share certificates rising, with a green check'],
  'bonus-proration-calculator': ['Prorated bonus', 'a gift box with a pie-chart ribbon'],
  'leave-accrual-calculator': ['Holiday days building up', 'a beach umbrella beside a calendar filling green'],
  'retirement-runway-calculator': ['How long savings last', 'a piggy bank on a runway with a small plane'],
  'fire-calculator': ['Financial independence target', 'a flag on top of a coin mountain'],
  'date-calculator': ['Add or subtract days', 'a calendar with plus and minus buttons as shapes'],
  'celsius-to-fahrenheit': ['Two temperature scales', 'a rounded thermometer with a green bulb between a small sun and a snowflake'],
  'km-to-miles': ['Distance on a road sign', 'a blank green road sign on a short post beside a winding road segment with a dashed centre line'],
  'cm-to-inches': ['Measuring a length', 'a curled green tape measure next to a folding ruler, no markings or digits'],
  'kg-to-lbs': ['Weighing a suitcase', 'a hand-held luggage scale lifting a small suitcase'],
  'liters-to-gallons': ['Fuel volume', 'a green fuel canister next to a round measuring jug'],
  'kph-to-mph': ['Speed on a dial', 'a rounded car speedometer dial with a green needle, no numbers'],
  'psi-to-bar': ['Tyre pressure', 'a car tyre with a small round pressure gauge attached to its valve'],
  'feels-like-temperature-calculator': ['Feels-like temperature', 'a thermometer beside a small sun and a curl of wind'],
  'square-feet-to-square-meters': ['Floor area', 'a small floor plan of a flat with a measuring tape along one wall'],
  'power-bank-wh-calculator': ['Power bank on a plane', 'a power bank with a lightning bolt and a small airliner'],
  'driving-side-by-country': ['Driving side', 'a two-lane road seen from above with one car on the left lane and one on the right, split by a dashed line'],
  'travel-adapter-checker': ['Travel adapter', 'a wall socket and a travel adapter with interchangeable plug pins'],
  'baggage-size-calculator': ['Bag size check', 'a cabin suitcase inside a green sizer frame'],
  'road-trip-budget-calculator': ['Road trip budget', 'a small convertible with a suitcase and a coin stack'],
  'cruise-budget-calculator': ['Cruise budget', 'a white cruise ship on a wave with a coin'],
  'destination-wedding-budget-calculator': ['Destination wedding budget', 'a two-tier cake with a palm leaf and a coin'],
  'relocation-budget-calculator': ['Relocation budget', 'moving boxes with a small globe and a coin'],
  'international-school-cost-calculator': ['International school cost', 'a school building with a globe on its roof and a coin'],
  'pet-travel-cost-calculator': ['Travelling with a pet', 'a pet carrier with a paw tag and a coin'],
  'camping-trip-budget-calculator': ['Camping budget', 'a small tent, a campfire and a coin'],
  'ski-trip-budget-calculator': ['Ski trip budget', 'crossed skis on a snowy peak with a coin'],
  'theme-park-budget-calculator': ['Theme park budget', 'a ferris wheel and a ticket with a coin'],
  'conference-trip-budget-calculator': ['Conference trip budget', 'a lanyard badge, a laptop bag and a coin'],
  'team-retreat-budget-calculator': ['Team retreat budget', 'a cabin in the trees with several chairs around a table and a coin'],
  'flight-cost-calculator': ['Total flight cost', 'a plane ticket with a suitcase tag and coins'],
  'when-to-leave-for-the-airport-calculator': ['When to leave for the airport', 'a front door, an alarm clock and a small airliner'],
  'layover-calculator': ['Layover', 'two airliners at gates with an hourglass between them'],
  'sightseeing-day-planner': ['Sightseeing day', 'a city map with three pins and a clock'],
  'days-abroad-calculator': ['Days abroad', 'a passport with a calendar and stamps drawn as plain shapes'],
  'payment-plan-calculator': ['Payment plan', 'a calendar with coins on several days'],
  'travel-mode-comparison': ['Train, plane or bus', 'a train, a plane and a bus side by side on a podium'],
  'rent-vs-commute-calculator': ['Rent against commute', 'a house and a train on a balance'],
  'accommodation-cost-comparison': ['Hotel or apartment', 'a hotel building and an apartment block on a balance'],
  'refundable-vs-non-refundable-calculator': ['Refundable or not', 'two tickets, one with a green circular arrow'],
  'savings-goal-calculator': ['Savings goal', 'a piggy bank with a target flag'],
  'travel-budget-pace-calculator': ['Budget pace', 'a wallet on a progress track with a speedometer'],
  'quote-comparison-calculator': ['Comparing quotes', 'three quote sheets with a green check on one'],
  'city-comparison-scorecard': ['City scorecard', 'two small city skylines with a scorecard between them'],
  'moving-volume-calculator': ['Moving volume', 'a moving van with stacked boxes and a measuring cube'],
  'rent-vs-buy-calculator': ['Rent or buy', 'a key and a house on a balance'],
  'heating-cost-calculator': ['Heating cost', 'a radiator with a thermometer and a coin'],
  'inflation-calculator': ['Inflation', 'a shopping basket with a green upward arrow'],
  'job-offer-comparison': ['Job offers', 'two briefcases on a balance'],
  'contractor-vs-employee-calculator': ['Contractor or employee', 'a hard hat and an office badge on a balance'],
  'flight-emissions-calculator': ['Flight emissions', 'an airliner with a soft grey cloud and a green leaf'],
  'pet-crate-size-calculator': ['Pet crate size', 'a pet crate with a measuring tape'],
  'pack-weight-calculator': ['Pack weight', 'a hiking backpack on a luggage scale'],
  'travel-data-usage-calculator': ['Mobile data abroad', 'a phone with signal bars and a small SIM card'],
  'airport-information-lookup': ['Airport facts', 'a control tower beside a runway strip with a mountain behind'],
  'total-travel-time-calculator': ['Total journey time', 'two airliners on a dotted path with a stopwatch'],
  'road-trip-planner': ['Road trip by days', 'a winding road with three map pins and a car'],
  'bike-commute-savings-calculator': ['Bike savings', 'a bike with a piggy bank in its basket'],
  'vat-refund-calculator': ['VAT refund', 'a shopping bag with a receipt and a coin coming back'],
  'travel-expense-report-calculator': ['Expense report', 'a stack of receipts on a clipboard with a green check'],
  'bill-split-by-income-calculator': ['Split by income', 'a house over two coin stacks of different heights'],
  'itinerary-overlap-checker': ['Itinerary clashes', 'two overlapping calendar cards with a small warning triangle shape'],
  'emergency-contact-card-generator': ['Emergency card', 'a wallet card with a green cross and a phone handset shape'],
  'accessible-travel-checklist': ['Accessible travel', 'a wheelchair beside a suitcase and a checklist'],
  'baby-travel-checklist': ['Travelling with a baby', 'a folded stroller, a baby bottle and a suitcase'],
  'flight-delay-compensation-calculator': ['Flight delay compensation', 'a departure board shape with an airliner and a coin'],
  'passport-validity-checker': ['Passport validity', 'a closed passport with a calendar and a green check'],
  'eu-duty-free-allowance-checker': ['Duty-free allowance', 'a duty-free bag with a wine bottle and a carton shape'],
  'cash-declaration-checker': ['Cash declaration', 'a stack of banknotes with a customs form and a pen'],
  'baggage-claim-deadline-calculator': ['Baggage claim deadline', 'a suitcase on a carousel with a calendar'],
};

const rows = [];
for (const [slug, a] of Object.entries(ART)) if (!PAGE_TOOLS.some((t) => t.slug === slug)) rows.push({ id: '', slug, name: slug, status: 'EXISTING', concept: 'Approved illustration, keep as is', description: '', file: a.src.replace(/^\//, 'public/'), size: `${a.w}x${a.h} WebP (existing)`, display: `w: ${a.w}, h: ${a.h}`, integration: 'Already in ART (components/toolkit/catalog.js)', reuse: reuseNote(slug, 'yes') });
for (const t of PAGE_TOOLS) {
  const c = C[t.slug];
  if (!c) throw new Error(`no concept for ${t.slug}`);
  rows.push({
    id: t.id, slug: t.slug, name: t.name, status: t.status, concept: c[0],
    description: `${STYLE}. Subject: ${c[1]}. Compose the objects in a 4:3 frame, centred, filling about 80% of the width, with 8% clear margin.`,
    file: `public/toolkit/art/${t.slug}.webp`, size: `master ${SIZE.master}; web ${SIZE.web}`, display: SIZE.display,
    integration: `components/toolkit/catalog.js ART: '${t.slug}': { src: '/toolkit/art/${t.slug}.webp', w: 200, h: 150 } (used by ToolCard and ToolPage)`,
    reuse: reuseNote(t.slug, 'yes: one image for every geographic and language variant of the tool'),
  });
}
const cols = ['id', 'slug', 'name', 'status', 'concept', 'description', 'file', 'size', 'display', 'integration', 'reuse'];
const q = (v) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
writeFileSync(new URL('docs/seo-microtools/ILLUSTRATION_MANIFEST.csv', root), [cols.join(','), ...rows.map((r) => cols.map((c) => q(r[c] ?? '')).join(','))].join('\n') + '\n');

const md = [
  '# Illustration manifest',
  '',
  'Generated by `scripts/tools-engine/build-illustration-manifest.mjs`. One illustration per tool; geographic and language variants reuse it (no image per city, country or language).',
  '',
  `Existing approved illustrations kept as they are: ${rows.filter((r) => r.status === 'EXISTING').length + PAGE_TOOLS.filter((t) => ART[t.slug]).length}. New illustrations needed: ${PAGE_TOOLS.filter((t) => !ART[t.slug]).length} (one per engine tool page).`,
  '',
  '## Common specification',
  '',
  `- Style: ${STYLE}.`,
  `- Master: ${SIZE.master}. Web file: ${SIZE.web}. Display box: ${SIZE.display}.`,
  '- File: `public/toolkit/art/<slug>.webp`. Integration: add the line given per tool to `ART` in `components/toolkit/catalog.js`; ToolCard and ToolPage pick it up by slug. A tool without art keeps the current text-only card.',
  '- Alt text: empty (decorative); the card and page carry the tool name.',
  '- No text, digits, flags, brands, logos, real places or faces in any image, so one image works in every language and for every place.',
  '',
  '## Per tool',
  '',
  '| ID | Tool | Status | Concept | Subject (3D objects) | File |',
  '|---|---|---|---|---|---|',
  ...PAGE_TOOLS.map((t) => `| ${t.id} | ${t.name} | ${t.status} | ${C[t.slug][0]} | ${C[t.slug][1]} | \`public/toolkit/art/${t.slug}.webp\` |`),
  '',
  '## Localized pages (no new image)',
  '',
  `${LOCALIZED_PAGES.length} localized pages (preview only) reuse the image of their English tool: no image per language. Where the English tool has no image yet, the localized page shows none until it is made.`,
  '',
  '| Localized page | English tool | Image |',
  '|---|---|---|',
  ...LOCALIZED_PAGES.map((p) => `| \`${localizedPath(p.lang, p.slug)}\` | ${p.enSlug} | ${ART[p.enSlug] ? `\`${ART[p.enSlug].src.replace(/^\//, 'public/')}\` (existing)` : `\`public/toolkit/art/${p.enSlug}.webp\` (to be made)`} |`),
  '',
];
writeFileSync(new URL('docs/seo-microtools/ILLUSTRATION_MANIFEST.md', root), md.join('\n'));
console.log('rows', rows.length);
