// What the tool in the browser needs to speak the language of its page,
// without the language packs. The server page builds `l10n` with clientL10n
// (client.js) from the pack of its own language and passes it as a prop, so
// an English page loads no translation at all and a localized page loads only
// its own language, never the pages of another one.
import { PATTERNS } from './patterns.js';

export function assumptionIn(l10n, text) {
  if (!l10n) return text;
  if (l10n.assumptions[text]) return l10n.assumptions[text];
  for (const [re, fn] of PATTERNS[l10n.lang] || []) {
    const m = text.match(re);
    if (m) return fn(m);
  }
  return text;
}

export const messageIn = (l10n, code, english) => (l10n && l10n.messages[code]) || english;

// UI strings that take a value are sent as templates with {n}.
export const fill = (template, n) => String(template).replace('{n}', n);
