'use client';

// Loads the engine tool in its own chunk, so the ten published tool pages,
// which share this route, never download the engine or its registry.
import dynamic from 'next/dynamic';

const EngineTool = dynamic(() => import('./EngineTool.jsx'));
const Cta = dynamic(() => import('./EngineCta.jsx'));

export default function EngineIsland({ slug, lang }) {
  return <EngineTool slug={slug} lang={lang} />;
}

// The LIVDAR button of an engine tool, in its own chunk for the same reason.
export function EngineCtaIsland(props) {
  return <Cta {...props} />;
}
