import { toolkitPublic } from '../../lib/toolkit/public-base.js';
// Presentation copy for LIVDAR Tools: the card title and line from the
// approved Toolkit design, the one sentence shown above each tool, the search
// keywords and the accent colour. SEO copy (title, description, H1, lead,
// answer) stays in lib/toolkit/registry.js and is unchanged by the interface.

export const TOOL_UI = {
  'schengen-calculator': { short: 'Schengen Calculator', line: '90/180 days', intro: 'Add your trips and see how many of your 90 days are left.', color: '#087953', keywords: 'visa schengen 90 180 days stay europe eu travel passport entry exit' },
  'long-weekend-planner': { short: 'Long Weekends', line: 'Find your next break', intro: 'Find the leave days that turn public holidays into long weekends.', color: '#087953', keywords: 'holiday public holidays bridge day leave vacation calendar weekend break' },
  'time-zone-overlap-calculator': { short: 'Time Zone Overlap', line: 'Find shared working hours', intro: 'See the working hours that two or more time zones share.', color: '#087953', keywords: 'timezone time zone overlap meeting remote work hours clock jobs' },
  'packing-list-generator': { short: 'Packing List', line: 'Never forget an essential', intro: 'Get a packing checklist for your trip length, weather and type.', color: '#087953', keywords: 'pack packing luggage suitcase checklist trip essentials' },
  'where-to-go-by-weather': { short: 'Weather Finder', line: 'Find your ideal climate', intro: 'Find cities with the weather you want in the month you travel.', color: '#087953', keywords: 'climate weather temperature rain sun destination month warm' },
  'road-trip-fuel-cost-calculator': { short: 'Fuel Cost', line: 'Trip & fuel estimate', intro: 'Work out the fuel cost of a drive and what each person pays.', color: '#087953', keywords: 'petrol diesel gasoline gas fuel car drive road trip price electric' },
  'trip-expense-splitter': { short: 'Expense Splitter', line: 'Split trip expenses', intro: 'Add who paid what and get the fewest payments to settle up.', color: '#087953', keywords: 'split bill expenses budget group friends money settle' },
  'rent-split-calculator': { short: 'Rent Split', line: 'Share rent fairly', intro: 'Split the rent fairly by room size, or equally.', color: '#087953', keywords: 'rent flatmates roommates room house apartment share split' },
  'commute-cost-calculator': { short: 'Commute Cost', line: 'Compare daily travel costs', intro: 'Compare two ways to commute by yearly cost and time.', color: '#087953', keywords: 'commute transport bus train car bike work travel cost' },
  'moving-checklist-generator': { short: 'Moving Checklist', line: 'Plan your move', intro: 'Get a dated checklist from today to moving day.', color: '#087953', keywords: 'move moving relocation house checklist plan boxes packing' },
};

// The hub's groups, in the order of the approved design. Presentation only:
// the registry categories (used by the structured data) are unchanged. The
// first row of each original group is the approved design as it was; engine
// tools join as subgroups and as new groups. A tool that is not routed in the
// current build (not approved) is left out by the hub, so production lists
// approved tools only.
export const HUB_GROUPS = [
  { key: 'travel', label: 'Travel planning', layout: 'row', tools: ['schengen-calculator', 'long-weekend-planner', 'packing-list-generator', 'where-to-go-by-weather'],
    subgroups: [
      { key: 'flights', label: 'Flights & airports', tools: ['flight-distance-calculator', 'nearest-airport-finder', 'flight-arrival-time-calculator'] },
      { key: 'trip-money', label: 'Trip money', tools: ['tip-calculator', 'points-value-calculator', 'cruise-drink-package-calculator'] },
    ] },
  { key: 'living', label: 'Living & relocation', layout: 'three', tools: ['rent-split-calculator', 'moving-checklist-generator', 'trip-expense-splitter'],
    subgroups: [
      { key: 'home', label: 'Home & bills', tools: ['rent-increase-calculator', 'move-in-cost-calculator', 'electricity-cost-calculator'] },
      { key: 'study', label: 'Study abroad', tools: ['study-abroad-budget-calculator', 'gpa-calculator'] },
    ] },
  { key: 'transport', label: 'Transport & mobility', layout: 'lower', tools: ['road-trip-fuel-cost-calculator', 'commute-cost-calculator'],
    subgroups: [
      { key: 'driving', label: 'Driving & walking', tools: ['ev-vs-petrol-cost-calculator', 'fuel-range-calculator', 'carpool-cost-calculator', 'walking-time-calculator'] },
    ] },
  { key: 'remote', label: 'Remote work', layout: 'lower', tools: ['time-zone-overlap-calculator'],
    subgroups: [
      { key: 'time', label: 'Time & dates', tools: ['time-zone-converter', 'days-between-dates-calculator', 'business-days-calculator', 'work-hours-calculator'] },
      { key: 'pay', label: 'Pay', tools: ['salary-converter', 'pay-raise-calculator', 'overtime-calculator'] },
    ] },
];

// Search words for the engine tools (their names and lines come from the
// engine registry).
export const ENGINE_KEYWORDS = {
  'flight-distance-calculator': 'flight distance miles km airport plane how far',
  'nearest-airport-finder': 'airport near me closest nearest fly',
  'flight-arrival-time-calculator': 'flight arrival landing local time time zone',
  'tip-calculator': 'tip gratuity restaurant bill split',
  'points-value-calculator': 'points miles award redemption value cents',
  'cruise-drink-package-calculator': 'cruise drink package beverage break even',
  'rent-increase-calculator': 'rent increase percent landlord',
  'move-in-cost-calculator': 'move in deposit advance rent fees cash',
  'electricity-cost-calculator': 'electricity bill kwh energy power',
  'study-abroad-budget-calculator': 'study abroad student budget tuition',
  'gpa-calculator': 'gpa grade average credits weighted',
  'ev-vs-petrol-cost-calculator': 'electric car ev petrol gasoline diesel charging',
  'fuel-range-calculator': 'fuel range tank mpg km',
  'carpool-cost-calculator': 'carpool ride share fuel split',
  'walking-time-calculator': 'walking time walk pace km miles',
  'time-zone-converter': 'time zone converter clock dst',
  'days-between-dates-calculator': 'days between dates count calendar',
  'business-days-calculator': 'business working days weekdays holidays',
  'work-hours-calculator': 'work hours shift break timesheet',
  'salary-converter': 'salary hourly annual monthly pay wage',
  'pay-raise-calculator': 'raise salary increase percent',
  'overtime-calculator': 'overtime pay time and a half',
};

// The illustrations of the approved design (supplied by the owner with it),
// transparent WebP files under public/toolkit/art/, loaded from TOOLKIT_PUBLIC_BASE.
export const ART = {
  hero: { src: toolkitPublic('art/hero.webp'), w: 281, h: 220 },
  walkingTour: { src: toolkitPublic('art/walking-tour.webp'), w: 122, h: 105 },
  explore: { src: toolkitPublic('art/explore.webp'), w: 142, h: 117 },
  'schengen-calculator': { src: toolkitPublic('art/schengen-calculator.webp'), w: 199, h: 146 },
  'long-weekend-planner': { src: toolkitPublic('art/long-weekend-planner.webp'), w: 193, h: 141 },
  'packing-list-generator': { src: toolkitPublic('art/packing-list-generator.webp'), w: 152, h: 140 },
  'where-to-go-by-weather': { src: toolkitPublic('art/where-to-go-by-weather.webp'), w: 157, h: 136 },
  'rent-split-calculator': { src: toolkitPublic('art/rent-split-calculator.webp'), w: 134, h: 94 },
  'moving-checklist-generator': { src: toolkitPublic('art/moving-checklist-generator.webp'), w: 117, h: 106 },
  'trip-expense-splitter': { src: toolkitPublic('art/trip-expense-splitter.webp'), w: 104, h: 106 },
  'road-trip-fuel-cost-calculator': { src: toolkitPublic('art/road-trip-fuel-cost-calculator.webp'), w: 196, h: 93 },
  'commute-cost-calculator': { src: toolkitPublic('art/commute-cost-calculator.webp'), w: 167, h: 81 },
  'time-zone-overlap-calculator': { src: toolkitPublic('art/time-zone-overlap-calculator.webp'), w: 161, h: 106 },
};

// Links into the LIVDAR app always go to the public site, also from a Vercel
// preview, whose own copies of these routes are not the product.
export const LIVDAR_ORIGIN = 'https://livdar.com';
export const appUrl = (path) => LIVDAR_ORIGIN + path;

// The two quick cards of the approved design. Both routes are LIVDAR app
// pages checked on livdar.com (2026-12-16): they answer 200 and work.
export const QUICK_LINKS = [
  { key: 'walkingTour', path: '/walking-tour', label: 'Walking Tour', line: 'Explore cities on video', art: 'walkingTour' },
  { key: 'explore', path: '/discover', label: 'Explore Cities', line: 'Discover local life', art: 'explore' },
];

// The LIVDAR app's own bottom navigation, as it is on livdar.com
// (#livdar-restored-bottom-nav in /livdar/index.html): same five sections,
// same order, same labels, same icons (viewBox 0 0 40 40). The app opens a
// section from the address hash (#pulse, #areas, #work, #stay, #move).
export const APP_TABS = [
  { tab: 'Pulse', path: '/#pulse', icon: '<rect height="24" rx="4" width="30" x="5" y="8"></rect><path d="M17 14 27 20 17 26Z" fill="currentColor" stroke="none"></path>' },
  { tab: 'Areas', path: '/#areas', icon: '<circle cx="20" cy="20" r="15"></circle><path d="m25 13-4 11-9 4 4-11z"></path><circle cx="20" cy="20" fill="currentColor" r="1" stroke="none"></circle>' },
  { tab: 'Work', path: '/#work', icon: '<rect height="23" rx="3" width="30" x="5" y="13"></rect><path d="M14 13V9a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v4M5 22h30M17 20v5h6v-5"></path>' },
  { tab: 'Stay', path: '/#stay', icon: '<path d="m4 19 16-14 16 14M8 16v19h24V16M17 35V24h7v11"></path>' },
  { tab: 'Move', path: '/#move', icon: '<path d="M20 3.5c1.1 0 1.8 1.1 1.8 2.5v10.1l12.4 7.5c.8.5 1.3 1.2 1.3 2.2v2.1l-13.7-4.3v8.2l4.2 3.2v2l-6-1.8-6 1.8v-2l4.2-3.2v-8.2L4.5 27.9v-2.1c0-1 .5-1.7 1.3-2.2l12.4-7.5V6c0-1.4.7-2.5 1.8-2.5Z"></path>' },
];
