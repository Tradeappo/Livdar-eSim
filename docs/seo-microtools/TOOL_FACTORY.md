# Tool factory: families of declarative tools

LIVDAR Tools grows by family, not page by page. A family has a factory that turns a short spec into a complete engine tool. The factory generates the inputs, outputs, table, method, sources, metadata defaults and engine function. A person (or an agent) writes only what differs between tools: the description, the worked answer, the limits, the examples and the CTA choice. Each page therefore keeps its own substance, and its structure, calculation and checks come from one place.

## Layout of a family

| Path | Content | Owner |
|---|---|---|
| `lib/tools-engine/families/<family>.js` | The factory: `build<Family>Tool(spec)`, the engine of one spec, `<family>Tools(specs)`, `<family>Functions(specs)` | one session |
| `lib/tools-engine/families/<family>-specs/*.js` | The specs, split into files so that parallel writers never edit the same file | one writer per file |
| `lib/tools-engine/families/<family>-specs/index.js` | Concatenates the spec files | family owner |
| `lib/tools-engine/i18n/families/<family>.js` | Localized pages: `{ lang: { englishSlug: entry } }`, the same entry shape as `i18n/de.js` | one writer |
| `lib/tools-engine/i18n/families/index.js` | `FAMILIES` array: merges every family file into the language packs (`i18n/client.js`) | shared, one line per family |
| `tests/tools-engine-<family>-family.test.mjs` | Gate, factor and reference checks over every spec at once | family owner |

The tools are registered in `lib/tools-engine/tools.js` (`...<family>Tools(SPECS)`) and their functions in `lib/tools-engine/engines/index.js` under the engine group they belong to.

## Converter family (`convert`, ID prefix V)

- One spec per measured unit pair, on the existing `UNITS` engine tables (`engines/units.js`). Temperature uses the affine table in `families/convert.js`.
- The first method line is computed from the unit table. A page can therefore never state a factor that the engine does not use, and a test checks this for every spec.
- The title is generated and falls back to a shorter form when it would exceed 70 characters.
- Defaults that differ per market come from the localized entry (`defaults: { from: 'ps' }`). One tool then serves "hp to kW" in English and "PS in kW" in German without a second tool.

## Adding tools with parallel writers

1. The family owner fixes the list of IDs, slugs, unit codes and the example IDs of every tool that will be localized. Translators key their examples on those IDs.
2. Each writer edits only its own spec file and checks it on its own: `node scripts/tools-engine/check-family.mjs lib/tools-engine/families/convert-specs/<file>.js`. The checker runs the quality gate, every example, the dash rule and the slug check without writing anything.
3. Writers do not run generators, the full test suite or builds. The integrator runs those once, after all files are in (see `PRODUCT_STANDARDS.md` for the order of the generators).
4. One consolidated push, one preview, independent validation by the other session.

## What does not count as a tool

Translations and localized pages are pages, not tools. A family only adds a spec for a distinct intent that is supported by the existing measured research. A unit pair already served by another tool is not added a second time, and a pair whose answer depends on density (grams to cups of flour) belongs to a tool that asks for the ingredient, not to this family.
