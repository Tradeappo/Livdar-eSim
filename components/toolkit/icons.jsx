// Small line icons for the LIVDAR Tools hub. Inline SVG, 24px grid, drawn with
// currentColor so they follow the theme; decorative only (aria-hidden), the
// text next to each icon carries the meaning. No icon library, no request.

const PATHS = {
  // Tools
  'schengen-calculator': (
    <>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <circle cx="12" cy="10" r="3.2" />
      <path d="M8.8 10h6.4M12 6.8c1 .9 1.4 2 1.4 3.2s-.4 2.3-1.4 3.2c-1-.9-1.4-2-1.4-3.2s.4-2.3 1.4-3.2" />
      <path d="M9 17h6" />
    </>
  ),
  'long-weekend-planner': (
    <>
      <rect x="3.5" y="5" width="17" height="15" rx="2" />
      <path d="M3.5 9.5h17M8 3v4M16 3v4" />
      <path d="M8 13.5h2M14 13.5h2M8 16.5h8" />
    </>
  ),
  'time-zone-overlap-calculator': (
    <>
      <circle cx="9" cy="12" r="6" />
      <circle cx="15" cy="12" r="6" />
      <path d="M9 9v3l1.5 1.5" />
    </>
  ),
  'packing-list-generator': (
    <>
      <rect x="4" y="7.5" width="16" height="12" rx="2" />
      <path d="M9 7.5V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5v2" />
      <path d="M4 12.5h16M10 12.5v2M14 12.5v2" />
    </>
  ),
  'where-to-go-by-weather': (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M9 2.5v1.2M3.5 8H2.3M4.9 3.9l.9.9M13.1 3.9l-.9.9" />
      <path d="M8 20h9a3.5 3.5 0 0 0 .3-7 5 5 0 0 0-9.6 1.3A2.9 2.9 0 0 0 8 20Z" />
    </>
  ),
  'road-trip-fuel-cost-calculator': (
    <>
      <path d="M5 20V5.5A1.5 1.5 0 0 1 6.5 4h6A1.5 1.5 0 0 1 14 5.5V20" />
      <path d="M3.5 20h12M7.5 8h4" />
      <path d="M14 10h1.5a1.5 1.5 0 0 1 1.5 1.5v4a1.3 1.3 0 0 0 2.6 0V8.2L17 5.5" />
    </>
  ),
  'trip-expense-splitter': (
    <>
      <path d="M6 3.5h12v17l-2-1.3-2 1.3-2-1.3-2 1.3-2-1.3-2 1.3z" />
      <path d="M9 8h6M9 11.5h6M9 15h3.5" />
    </>
  ),
  'rent-split-calculator': (
    <>
      <path d="M3.5 11 12 4l8.5 7" />
      <path d="M5.5 9.5V20h13V9.5" />
      <path d="M12 11v9M5.5 14.5H12" />
    </>
  ),
  'commute-cost-calculator': (
    <>
      <rect x="6" y="3.5" width="12" height="13" rx="3" />
      <path d="M6 10.5h12M9.5 13.5h.01M14.5 13.5h.01" />
      <path d="m8.5 16.5-2 4M15.5 16.5l2 4" />
    </>
  ),
  'moving-checklist-generator': (
    <>
      <path d="M3.5 8 12 4l8.5 4v8.5L12 20.5l-8.5-4z" />
      <path d="M3.5 8 12 12l8.5-4M12 12v8.5" />
      <path d="m14.5 15 1.5 1.5 3-3" />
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
  atlas: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m15 9-2 4-4 2 2-4z" />
    </>
  ),
};

export default function ToolIcon({ name, size = 22 }) {
  const body = PATHS[name];
  if (!body) return null;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {body}
    </svg>
  );
}
