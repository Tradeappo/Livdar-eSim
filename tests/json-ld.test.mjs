// Inline JSON-LD must parse to the same object as before and must not be able to end its
// <script> element. Covers the serializer, a React server render of the same element the
// component prints, and every Atlas page model plus the site-wide schemas.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { serializeJsonLd } from '../lib/json-ld.js';
import { atlasSchema } from '../lib/atlas/schema.js';
import { pages } from '../lib/atlas/serve-pages.js';
import { organizationSchema, websiteSchema } from '../lib/seo.js';

const hostile = {
  '@context': 'https://schema.org',
  name: '</script><script>alert(1)</script>',
  description: 'a <!-- b --> & c > d \u2028 e \u2029 f </SCRIPT >',
  nested: [{ text: '<b>&amp;</b>' }, 1, true, null],
};

function render(data) {
  const html = renderToStaticMarkup(createElement('script', { type: 'application/ld+json', dangerouslySetInnerHTML: { __html: serializeJsonLd(data) } }));
  const m = html.match(/^<script type="application\/ld\+json">([\s\S]*)<\/script>$/);
  assert.ok(m, 'one script element');
  return m[1];
}

test('serialised JSON-LD parses to the identical object', () => {
  const out = serializeJsonLd(hostile);
  assert.deepEqual(JSON.parse(out), hostile);
  assert.deepEqual(JSON.parse(out), JSON.parse(JSON.stringify(hostile)));
});

test('no markup or separator characters can appear in the serialised text', () => {
  const out = serializeJsonLd(hostile);
  assert.doesNotMatch(out, /[<>&\u2028\u2029]/);
  assert.ok(!/<\/script/i.test(out));
  assert.ok(out.includes('\\u003c/script\\u003e'));
});

test('a server render keeps exactly one script element whose text parses back', () => {
  const text = render(hostile);
  assert.ok(!/<\/script/i.test(text));
  assert.deepEqual(JSON.parse(text), hostile);
});

test('the component uses the safe serialiser', () => {
  const src = readFileSync(new URL('../components/JsonLd.jsx', import.meta.url), 'utf8');
  assert.match(src, /__html: serializeJsonLd\(item\)/);
  assert.doesNotMatch(src, /__html: JSON\.stringify/);
});

test('real page schemas render to the same object as before', () => {
  const samples = [organizationSchema(), ...['en', 'de', 'ro'].map((l) => websiteSchema(l))];
  for (const model of pages()) samples.push(atlasSchema(model));
  assert.ok(samples.length > 1000, 'sample covers the Atlas page models');
  for (const data of samples) {
    const before = JSON.parse(JSON.stringify(data));
    assert.deepEqual(JSON.parse(render(data)), before);
  }
});
