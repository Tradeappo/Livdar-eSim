'use client';

// Loads the engine tool in its own chunk, so the ten published tool pages,
// which share this route, never download the engine. The tool definition comes
// from the server page (`def`), so no page downloads the registry.
import dynamic from 'next/dynamic';

const EngineTool = dynamic(() => import('./EngineTool.jsx'));
const Cta = dynamic(() => import('./EngineCta.jsx'));

export default function EngineIsland({ slug, lang, def, l10n, initial }) {
  return <EngineTool slug={slug} lang={lang} def={def} l10n={l10n} initial={initial} />;
}

// The LIVDAR button of an engine tool, in its own chunk for the same reason.
export function EngineCtaIsland(props) {
  return <Cta {...props} />;
}
