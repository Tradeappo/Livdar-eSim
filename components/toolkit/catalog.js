// Presentation-only copy for LIVDAR Tools cards: a short title, a very short
// line and an icon colour per tool. Used by the hub, the tool page header and
// the related-tools cards. Tool names, H1s, descriptions, metadata and JSON-LD
// stay in lib/toolkit/registry.js and are not changed by anything here.

export const TOOL_UI = {
  'schengen-calculator': { short: 'Schengen 90/180', line: 'Days used and days left', color: '#4f46e5', keywords: 'visa schengen 90 180 days stay europe eu travel' },
  'long-weekend-planner': { short: 'Long weekends', line: 'Best bridge days to book', color: '#e11d48', keywords: 'holiday public holidays bridge day leave vacation calendar' },
  'time-zone-overlap-calculator': { short: 'Time zone overlap', line: 'Shared working hours', color: '#db2777', keywords: 'timezone meeting remote work hours clock' },
  'packing-list-generator': { short: 'Packing list', line: 'A checklist for your trip', color: '#7c3aed', keywords: 'pack luggage suitcase checklist trip' },
  'where-to-go-by-weather': { short: 'Weather finder', line: 'Where to go, by month', color: '#0284c7', keywords: 'climate weather temperature rain destination month warm sun' },
  'road-trip-fuel-cost-calculator': { short: 'Fuel cost', line: 'Road trip fuel, EU prices', color: '#059669', keywords: 'petrol diesel gas fuel car drive road trip price' },
  'trip-expense-splitter': { short: 'Expense splitter', line: 'Who owes whom', color: '#0d9488', keywords: 'split bill expenses group friends money settle' },
  'rent-split-calculator': { short: 'Rent split', line: 'Fair shares by room size', color: '#2563eb', keywords: 'rent flatmates roommates room apartment share' },
  'commute-cost-calculator': { short: 'Commute cost', line: 'Yearly cost and time', color: '#0891b2', keywords: 'commute transport train car bike work travel cost' },
  'moving-checklist-generator': { short: 'Moving checklist', line: 'A dated plan to moving day', color: '#475569', keywords: 'move relocation house checklist plan' },
};

export const CATEGORY_UI = {
  travel: { color: '#4f46e5' },
  relocation: { color: '#2563eb' },
  work: { color: '#db2777' },
};
