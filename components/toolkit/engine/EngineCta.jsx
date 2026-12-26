'use client';

// The "Continue in LIVDAR" button of an engine tool. When the tool's place is
// one of the LIVDAR destinations, the button names it and, on livdar.com,
// stores it as the app's shared destination before the section opens, so the
// app shows that city (the app's own mechanism: destinationSync.js). On any
// other origin the link opens the section unchanged. The planner (/plan) takes
// its city from the address instead, so its link carries it on every origin.
//
// Analytics: internal_cta_click as on every Toolkit link; the destination is
// not sent, only whether one was passed.

import { useEffect, useState } from 'react';
import { pushEvent, EVENTS } from '../../../lib/analytics.js';
import { appUrl } from '../catalog.js';
import { APP_DESTINATION_KEY, APP_ORIGIN_HOST, ctaHref } from '../../../lib/tools-engine/destinations.js';

const TOOL_DESTINATION_EVENT = 'livdar:tool-destination';

export default function EngineCta({ slug, path, label, line, pagePath, inCity, secondary }) {
  const [place, setPlace] = useState(null);
  // The Atlas compares countries: a city means nothing to its hub.
  const dest = path.endsWith('/atlas/') ? null : place;
  useEffect(() => {
    const on = (e) => setPlace(e.detail?.destination || null);
    window.addEventListener(TOOL_DESTINATION_EVENT, on);
    return () => window.removeEventListener(TOOL_DESTINATION_EVENT, on);
  }, []);
  const onClick = () => {
    const passed = Boolean(dest && window.location.hostname === APP_ORIGIN_HOST);
    if (passed) {
      try { localStorage.setItem(APP_DESTINATION_KEY, dest); } catch { /* private mode: the section opens on its own city */ }
    }
    pushEvent(EVENTS.internalCtaClick, { tool_id: slug, surface: 'toolkit', cta_target: path, cta_label: label, cta_context: passed || (dest && path === '/plan') ? 'destination' : 'none', page_path: pagePath || '/en/toolkit/' + slug + '/' });
  };
  return (
    <p className="tk-engine-cta">
      <a className={secondary ? 'tk-btn tk-btn-ghost' : 'tk-btn'} href={appUrl(ctaHref(path, dest))} onClick={onClick}>{dest ? (inCity ? inCity.replace('{label}', label).replace('{city}', dest) : `${label} in ${dest}`) : label}</a>
      <span className="tk-hint">{line}</span>
    </p>
  );
}
