// Serialises structured data for an inline <script type="application/ld+json">.
//
// JSON.stringify output is valid JSON but not safe inside an HTML script element: a string
// containing "</script>" or "<!--" would end or alter the element. Escaping <, >, & and the
// U+2028/U+2029 separators as JSON \uXXXX sequences keeps the text valid JSON that parses
// to exactly the same object, while no markup can appear in the serialised text.
const UNSAFE = new RegExp('[<>&' + String.fromCharCode(0x2028, 0x2029) + ']', 'g');

export function serializeJsonLd(data) {
  return JSON.stringify(data).replace(UNSAFE, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
}
