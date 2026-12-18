'use client';

// Slug to interactive tool. next/dynamic inside a client component gives each
// tool its own chunk, so a page downloads only its own tool and its own data
// (the climate table is not sent with the Schengen calculator). ssr stays on,
// so the tool's first state is in the server HTML.
import dynamic from 'next/dynamic';

const TOOLS = {
  'schengen-calculator': dynamic(() => import('./tools/SchengenTool.jsx')),
  'long-weekend-planner': dynamic(() => import('./tools/LongWeekendTool.jsx')),
  'time-zone-overlap-calculator': dynamic(() => import('./tools/TimeZoneTool.jsx')),
  'packing-list-generator': dynamic(() => import('./tools/PackingTool.jsx')),
  'where-to-go-by-weather': dynamic(() => import('./tools/WeatherFinderTool.jsx')),
  'road-trip-fuel-cost-calculator': dynamic(() => import('./tools/FuelTool.jsx')),
  'trip-expense-splitter': dynamic(() => import('./tools/ExpenseSplitTool.jsx')),
  'rent-split-calculator': dynamic(() => import('./tools/RentSplitTool.jsx')),
  'commute-cost-calculator': dynamic(() => import('./tools/CommuteTool.jsx')),
  'moving-checklist-generator': dynamic(() => import('./tools/MovingChecklistTool.jsx')),
};

export const ISLAND_SLUGS = Object.keys(TOOLS);

export default function ToolIsland({ slug, lang, l10n }) {
  const Tool = TOOLS[slug];
  if (!Tool) return null;
  return lang ? <Tool lang={lang} l10n={l10n} /> : <Tool />;
}
