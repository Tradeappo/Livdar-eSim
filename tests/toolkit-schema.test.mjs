// LIVDAR Tools: every @id a toolkit page refers to in its JSON-LD is defined
// on the same page.

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { TOOLS, TOOLKIT_BASE, toolPath } from '../lib/toolkit/registry.js';
import { toolPageJsonLd, hubJsonLd } from '../lib/toolkit/schema.js';
import { SITE_URL } from '../lib/routes.js';

function ids(nodes) {
  const defined = new Set();
  const referenced = new Set();
  const walk = (v, top) => {
    if (Array.isArray(v)) return v.forEach((x) => walk(x, false));
    if (!v || typeof v !== 'object') return;
    const keys = Object.keys(v);
    if (typeof v['@id'] === 'string') (keys.length === 1 && !top ? referenced : defined).add(v['@id']);
    for (const k of keys) if (k !== '@id') walk(v[k], false);
  };
  nodes.forEach((n) => walk(n, true));
  return { defined, referenced };
}

const crumbsFor = (t) => [{ name: 'LIVDAR', path: '/' }, { name: 'Tools', path: TOOLKIT_BASE }, { name: t.name, path: toolPath(t.slug) }];

test('tool pages: no dangling @id; Organization and WebSite defined once', () => {
  for (const t of TOOLS) {
    const nodes = toolPageJsonLd(t, crumbsFor(t));
    const { defined, referenced } = ids(nodes);
    for (const r of referenced) assert.ok(defined.has(r), `${t.slug}: ${r} referenced but not defined`);
    assert.ok(referenced.has(`${SITE_URL}/#organization`) && referenced.has(`${SITE_URL}/#website`), t.slug);
    assert.equal(nodes.filter((n) => n['@type'] === 'Organization').length, 1, t.slug);
    assert.equal(nodes.filter((n) => n['@type'] === 'WebSite').length, 1, t.slug);
    assert.deepEqual(nodes.slice(0, 4).map((n) => n['@type']), ['WebApplication', 'WebPage', 'BreadcrumbList', 'FAQPage'], t.slug);
  }
});

test('hub: no dangling @id', () => {
  const nodes = hubJsonLd({ title: 'T', description: 'D' }, [{ name: 'LIVDAR', path: '/' }, { name: 'Tools', path: TOOLKIT_BASE }]);
  const { defined, referenced } = ids(nodes);
  for (const r of referenced) assert.ok(defined.has(r), `${r} referenced but not defined`);
  assert.equal(nodes[0]['@type'], 'CollectionPage');
});
