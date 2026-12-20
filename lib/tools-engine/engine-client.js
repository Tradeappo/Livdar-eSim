// The browser's way to the engine function of a tool. The core functions
// (lib/tools-engine/engines and the converters) are bundled with the form; a
// family's functions arrive in that family's own chunk, loaded on demand, so a
// page downloads its own family's engines and not every family's.

import { CORE_ENGINE_FUNCTIONS } from './engines/core-functions.js';
import { FAMILY_OF, LOADERS } from './families/engine-loaders.js';

const loaded = {};

// The function, if it is ready now (core, or its family already loaded).
export function engineNow(tool) {
  const core = CORE_ENGINE_FUNCTIONS[tool.engineId]?.[tool.fn];
  if (core) return core;
  const family = FAMILY_OF[`${tool.engineId}.${tool.fn}`];
  return family && loaded[family] ? loaded[family].ENGINES[tool.engineId][tool.fn] : null;
}

// The function, loading its family's chunk first if needed.
export async function loadEngine(tool) {
  const now = engineNow(tool);
  if (now) return now;
  const family = FAMILY_OF[`${tool.engineId}.${tool.fn}`];
  if (!family) throw new Error(`no engine function ${tool.engineId}.${tool.fn}`);
  loaded[family] = await LOADERS[family]();
  return engineNow(tool);
}
