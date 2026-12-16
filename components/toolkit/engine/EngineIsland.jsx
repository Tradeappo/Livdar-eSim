'use client';

// Loads the engine tool in its own chunk, so the ten published tool pages,
// which share this route, never download the engine or its registry.
import dynamic from 'next/dynamic';

const EngineTool = dynamic(() => import('./EngineTool.jsx'));

export default function EngineIsland({ slug }) {
  return <EngineTool slug={slug} />;
}
