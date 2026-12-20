# Tool families

A family is a folder of related tools built and owned by one builder. Builders
work in parallel and never edit the same file: everything a family needs is in
its own folder and its own test file.

    lib/tools-engine/families/<family>/engines.js   export const ENGINES = { <ENGINE_GROUP>: { fnName } }
    lib/tools-engine/families/<family>/tools.js     export function TOOLS(currency) { return [ ...tool definitions ] }
                                                    export const ART = { '<slug>': ['concept', 'objects for the 3D illustration'] }
    tests/tools-engine-family-<family>.test.mjs     engine values checked by hand (exact numbers)

The two aggregators (`index.js` for tools and art, `engines.js` for engine
functions) list each family once; only the integrator edits them. After a
change to the FAMILIES list of `engines.js`, run
`node scripts/tools-engine/engine-loaders.mjs`: it regenerates
`engine-loaders.js`, which lets the browser load a family's engines only on
that family's pages (`tests/tools-engine-engine-split.test.mjs` fails while it
is stale).
`tests/tools-engine-families.test.mjs` checks every family tool automatically:
HOLD status, the quality gate, defaults and every example run without errors
or empty values, a registered engine function, an illustration brief, known
related slugs, unique ids and slugs, and no dash variants in any text.

Rules for every family tool (docs/seo-microtools/PRODUCT_STANDARDS.md):
- status HOLD; the owner approves publication.
- The tool first; answer, method, limits, examples and sources below; LIVDAR
  calls to action at the end (cta, cta2).
- Money fields use the shared `currency()` field; finance tools carry
  `simulation: true`; no per tool currency default.
- No research figures in this public repository.
- One tool per distinct function: no duplicate or variant pages.

## Unit presets and form bounds
- A unit select carries `presets: { <option>: { <field>: value } }` so that
  untouched defaults switch to sensible values when the reader changes the unit
  (lib/tools-engine/presets.js; values the reader typed are kept). The preset
  of the default option must equal the field defaults.
- Every min and max a number field shows must be accepted by the engine in
  every unit option. A field the engine checks against another field (trade in
  above price, fill above tank height) carries `crossCheck: true`.
- Both rules are checked by tests/tools-engine-families.test.mjs.
