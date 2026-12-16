// Presentation copy for LIVDAR Tools: the short card title and line, the one
// sentence shown above each tool, the search keywords and the accent colour.
// SEO copy (title, description, H1, lead, answer) stays in
// lib/toolkit/registry.js and is unchanged by the interface.

export const TOOL_UI = {
  'schengen-calculator': { short: 'Schengen 90/180', line: 'Days left', intro: 'Add your trips and see how many of your 90 days are left.', color: '#4f46e5', keywords: 'visa schengen 90 180 days stay europe eu travel passport' },
  'long-weekend-planner': { short: 'Long weekends', line: 'Bridge days', intro: 'Find the leave days that turn public holidays into long weekends.', color: '#7c3aed', keywords: 'holiday public holidays bridge day leave vacation calendar weekend' },
  'time-zone-overlap-calculator': { short: 'Time zones', line: 'Shared hours', intro: 'See the working hours that two or more time zones share.', color: '#4f46e5', keywords: 'timezone time zone overlap meeting remote work hours clock' },
  'packing-list-generator': { short: 'Packing list', line: 'Trip checklist', intro: 'Get a packing checklist for your trip length, weather and type.', color: '#7c3aed', keywords: 'pack packing luggage suitcase checklist trip' },
  'where-to-go-by-weather': { short: 'Weather finder', line: 'Where to go', intro: 'Find cities with the weather you want in the month you travel.', color: '#2563eb', keywords: 'climate weather temperature rain destination month warm sun' },
  'road-trip-fuel-cost-calculator': { short: 'Fuel cost', line: 'Road trip fuel', intro: 'Work out the fuel cost of a drive and what each person pays.', color: '#059669', keywords: 'petrol diesel gas fuel car drive road trip price electric' },
  'trip-expense-splitter': { short: 'Split expenses', line: 'Who owes whom', intro: 'Add who paid what and get the fewest payments to settle up.', color: '#0d9488', keywords: 'split bill expenses group friends money settle splitter' },
  'rent-split-calculator': { short: 'Rent split', line: 'Fair room shares', intro: 'Split the rent fairly by room size, or equally.', color: '#2563eb', keywords: 'rent flatmates roommates room apartment share split' },
  'commute-cost-calculator': { short: 'Commute cost', line: 'Cost and time', intro: 'Compare two ways to commute by yearly cost and time.', color: '#0891b2', keywords: 'commute transport train car bike work travel cost' },
  'moving-checklist-generator': { short: 'Moving checklist', line: 'Dated plan', intro: 'Get a dated checklist from today to moving day.', color: '#b45309', keywords: 'move moving relocation house checklist plan boxes' },
};

// Links into the LIVDAR app always go to the public site, also from a Vercel
// preview, whose own copies of these routes are not the product.
export const LIVDAR_ORIGIN = 'https://livdar.com';
export const appUrl = (path) => LIVDAR_ORIGIN + path;

// The app sections the tools lead to. Every route checked on livdar.com
// (2026-12-16) in light and dark mode: it answers 200 and works. Left out:
// /transit (no timetable connected yet), /watch (videos can be unavailable),
// /plan (needs a model key), /book (commercial bookings are off).
export const APP_LINKS = {
  walkingTour: { path: '/walking-tour', label: 'Walking Tour', line: 'Video city walks', art: 'walkingTour' },
  discover: { path: '/discover', label: 'Explore cities', line: 'City guides', art: 'discover' },
  neighbourhoods: { path: '/local', label: 'Local life', line: 'Neighbourhoods', art: 'neighbourhoods' },
  move: { path: '/live-move', label: 'Transport', line: 'Getting around', art: 'move' },
  jobs: { path: '/live-jobs', label: 'Jobs', line: 'Live listings', art: 'jobs' },
  places: { path: '/live-places', label: 'Places', line: 'Cafes and parks', art: 'places' },
};
export const APP_ORDER = ['walkingTour', 'discover', 'neighbourhoods', 'move', 'jobs', 'places'];

