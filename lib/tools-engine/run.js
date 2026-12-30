// Running a tool: validate the form values against the tool's input schema,
// map them to the engine function's input (a transform, when the form and the
// engine speak differently), run the pure engine function, and return a
// CalculationResult. The browser, the worked examples and the tests all go
// through runWith (./run-core.js), so they cannot disagree; runTool resolves
// the engine function from the full registry.

import { engineFunction } from './engines/index.js';
import { runWith } from './run-core.js';

export { TRANSFORMS, resolveDefaults, runWith, resultFor, outputFor } from './run-core.js';

export function runTool(tool, raw, ctx) {
  if (!tool.fn) throw new Error(`tool ${tool.id} has no engine function`);
  return runWith(engineFunction(tool.engineId, tool.fn), tool, raw, ctx);
}
