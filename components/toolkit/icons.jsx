// Duotone line icons for LIVDAR Tools. Inline SVG on a 24px grid: a soft
// filled shape (currentColor at low opacity) under a 1.8px stroke, so each
// icon reads clearly at small sizes. Decorative only (aria-hidden); the text
// next to each icon carries the meaning. No icon library, no network request.

const F = { fill: 'currentColor', fillOpacity: 0.18, stroke: 'none' };

const PATHS = {
  // Passport with a globe
  'schengen-calculator': (
    <>
      <rect x="5" y="2.5" width="14" height="19" rx="2.5" {...F} />
      <rect x="5" y="2.5" width="14" height="19" rx="2.5" />
      <circle cx="12" cy="10" r="3.6" />
      <path d="M8.4 10h7.2M12 6.4c1.1 1 1.6 2.3 1.6 3.6s-.5 2.6-1.6 3.6c-1.1-1-1.6-2.3-1.6-3.6s.5-2.6 1.6-3.6" />
      <path d="M9 17.5h6" />
    </>
  ),
  // Calendar with a star day
  'long-weekend-planner': (
    <>
      <path d="M3.5 9.5h17V18a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" {...F} />
      <rect x="3.5" y="5" width="17" height="15" rx="2" />
      <path d="M3.5 9.5h17M8 3v4M16 3v4" />
      <path d="m12 11.8.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z" />
    </>
  ),
  // Two overlapping clocks
  'time-zone-overlap-calculator': (
    <>
      <path d="M12 7.2a6 6 0 0 1 0 9.6 6 6 0 0 1 0-9.6Z" {...F} />
      <circle cx="9" cy="12" r="6" />
      <circle cx="15" cy="12" r="6" />
      <path d="M9 9v3l1.6 1.4M15 9v3l1.6 1.4" />
    </>
  ),
  // Suitcase with a check
  'packing-list-generator': (
    <>
      <rect x="3.5" y="7.5" width="17" height="12.5" rx="2.5" {...F} />
      <rect x="3.5" y="7.5" width="17" height="12.5" rx="2.5" />
      <path d="M9 7.5V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5v2" />
      <path d="m9.2 13.8 2 2 3.6-3.8" />
    </>
  ),
  // Sun behind a cloud
  'where-to-go-by-weather': (
    <>
      <circle cx="9" cy="8.5" r="3.3" {...F} />
      <circle cx="9" cy="8.5" r="3.3" />
      <path d="M9 2.5v1.3M3.2 8.5H1.9M4.9 4.4l.9.9M13.1 4.4l-.9.9" />
      <path d="M8 20.5h9.2a3.6 3.6 0 0 0 .3-7.2 5.2 5.2 0 0 0-9.9 1.3A3 3 0 0 0 8 20.5Z" fill="currentColor" fillOpacity="0.18" />
      <path d="M8 20.5h9.2a3.6 3.6 0 0 0 .3-7.2 5.2 5.2 0 0 0-9.9 1.3A3 3 0 0 0 8 20.5Z" />
    </>
  ),
  // Fuel pump with a drop
  'road-trip-fuel-cost-calculator': (
    <>
      <path d="M5 20V5.5A1.5 1.5 0 0 1 6.5 4h6A1.5 1.5 0 0 1 14 5.5V20z" {...F} />
      <path d="M5 20V5.5A1.5 1.5 0 0 1 6.5 4h6A1.5 1.5 0 0 1 14 5.5V20" />
      <path d="M3.5 20h12M7.5 8h4" />
      <path d="M14 10h1.5a1.5 1.5 0 0 1 1.5 1.5v4a1.3 1.3 0 0 0 2.6 0V8.2L17 5.5" />
      <path d="M9.5 11.5s-1.6 1.8-1.6 2.9a1.6 1.6 0 0 0 3.2 0c0-1.1-1.6-2.9-1.6-2.9Z" />
    </>
  ),
  // Receipt split in two
  'trip-expense-splitter': (
    <>
      <path d="M5.5 3.5h13v17l-2.2-1.3-2.1 1.3-2.2-1.3-2.2 1.3-2.1-1.3-2.2 1.3z" {...F} />
      <path d="M5.5 3.5h13v17l-2.2-1.3-2.1 1.3-2.2-1.3-2.2 1.3-2.1-1.3-2.2 1.3z" />
      <path d="M9 8h6M9 11.5h6" />
      <path d="M12 14.2v3M10.4 15.7H13.6" />
    </>
  ),
  // House with a key
  'rent-split-calculator': (
    <>
      <path d="M5.5 10v10h13V10L12 4.6z" {...F} />
      <path d="M3.5 11.5 12 4l8.5 7.5" />
      <path d="M5.5 10v10h13V10" />
      <path d="M12 10.5v9.5M5.5 15H12" />
    </>
  ),
  // Train front
  'commute-cost-calculator': (
    <>
      <rect x="6" y="3" width="12" height="13.5" rx="3.2" {...F} />
      <rect x="6" y="3" width="12" height="13.5" rx="3.2" />
      <path d="M6 10h12M9.4 13.3h.01M14.6 13.3h.01M10 6.2h4" />
      <path d="m8.5 16.5-2 4M15.5 16.5l2 4M7.5 19h9" />
    </>
  ),
  // Box with a check
  'moving-checklist-generator': (
    <>
      <path d="M3.5 8 12 4l8.5 4v8.5L12 20.5l-8.5-4z" {...F} />
      <path d="M3.5 8 12 4l8.5 4v8.5L12 20.5l-8.5-4z" />
      <path d="M3.5 8 12 12l8.5-4M12 12v8.5M7.7 6l8.5 4" />
    </>
  ),
  // Categories
  travel: (
    <path d="M10.2 20.5 12 15l5 4 1.2-.8-2.6-6.4 3.4-3.1a1.6 1.6 0 0 0-2.2-2.3l-3.1 3.4L7.3 7.2 6.5 8.4l4 5-5.5 1.8-1.2-1.4-1 .6 2 3.3 3.3 2 .6-1z" />
  ),
  relocation: (
    <>
      <path d="M3.5 11 12 4l8.5 7" />
      <path d="M5.5 9.5V20h13V9.5" />
      <path d="M10 20v-5.5h4V20" />
    </>
  ),
  work: (
    <>
      <rect x="4" y="5" width="16" height="11" rx="1.5" />
      <path d="M2.5 19.5h19" />
    </>
  ),
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </>
  ),
  atlas: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m15 9-2 4-4 2 2-4z" />
    </>
  ),
};

export default function ToolIcon({ name, size = 22, strokeWidth = 1.8 }) {
  const body = PATHS[name];
  if (!body) return null;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {body}
    </svg>
  );
}
