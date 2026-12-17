import test from 'node:test';
import assert from 'node:assert/strict';
import { buildLlmsText } from '../app/llms.txt/route.js';
import { routes, absolute, SITE_URL, WALKING_TOUR_PATH, EXTERNAL_SURFACES } from '../lib/routes.js';
import { contentLocales, publishedDestinationIds, publishedGuideSlugs, publishedRegionIds } from '../lib/content/index.js';
import { getDestination } from '../lib/destinations.js';
import { isAtlasPath } from '../lib/atlas/atlas-edge.js';

// /llms.txt is the file answer engines read to learn what LIVDAR is, and until now nothing
// guarded it. The URL lists in it are generated from the route registry, but the prose was
// written out by hand, and the two drifted: the file said "Walking Tour: self-guided city
// walks. In development, not yet published on livdar.com." and told engines not to describe
// Walking Tour as available, while the worker was already answering 200 on
// WALKING_TOUR_PATH and the site chrome was linking it. Our own GEO artifact was asking
// answer engines not to mention the product LIVDAR is built around.
//
// So this file asserts that the availability prose is generated from the same registry as
// the links: flip EXTERNAL_SURFACES and the sentence has to follow. A second hand-written
// copy of the sentence cannot pass.

const PUBLISHED = Object.values(EXTERNAL_SURFACES).filter((s) => s.published);
const UNPUBLISHED = Object.values(EXTERNAL_SURFACES).filter((s) => !s.published);

// Every path the registry can produce, plus the surfaces that are not pages of this app.
// A URL in llms.txt that is not in here is a link the router cannot serve.
function registryPaths() {
  const paths = new Set(['/sitemap.xml', WALKING_TOUR_PATH]);
  for (const surface of Object.values(EXTERNAL_SURFACES)) if (surface.path) paths.add(surface.path);
  for (const locale of contentLocales()) {
    for (const key of ['home', 'esimHub', 'regionsHub', 'guidesHub', 'compareHub', 'compatibility', 'privacy', 'cookies']) {
      paths.add(routes[key](locale));
    }
    for (const id of publishedDestinationIds(locale)) {
      const destination = getDestination(id);
      if (destination) paths.add(routes.destination(locale, destination));
    }
    for (const id of publishedRegionIds(locale)) paths.add(routes.region(locale, id));
    for (const slug of publishedGuideSlugs(locale)) paths.add(routes.guide(locale, slug));
  }
  return paths;
}

// Absolute livdar.com URLs in the emitted file, with the sentence punctuation that can
// follow one ("...: legal.", "...,") trimmed off.
function emittedPaths(text) {
  const matches = text.match(new RegExp(SITE_URL.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[^\\s]*', 'g')) || [];
  return matches.map((url) => url.slice(SITE_URL.length).replace(/[.,:;)]+$/, ''));
}

test('every URL /llms.txt emits resolves to a route the registry knows', () => {
  const known = registryPaths();
  for (const full of [false, true]) {
    const text = buildLlmsText({ full });
    const paths = emittedPaths(text);
    assert.ok(paths.length > 40, 'llms.txt emitted almost no URLs (full: ' + full + ')');
    for (const path of paths) {
      assert.ok(known.has(path) || isAtlasPath(path),
        'llms.txt links ' + SITE_URL + path + ', which is not a registry route (full: ' + full + ')');
    }
  }
});

test('/llms.txt lists the published Walking Tour URL', () => {
  for (const full of [false, true]) {
    const text = buildLlmsText({ full });
    assert.ok(text.includes(absolute(WALKING_TOUR_PATH)),
      'llms.txt does not list ' + absolute(WALKING_TOUR_PATH) + ' (full: ' + full + ')');
    assert.match(text, /- Walking Tour: [^\n]*self-guided city walks/);
  }
});

test('the availability sentence of each product is derived from the route registry', () => {
  const surface = EXTERNAL_SURFACES.walkingTour;
  assert.equal(surface.path, WALKING_TOUR_PATH, 'Walking Tour is no longer the registry path');
  assert.equal(surface.published, true,
    'the registry says Walking Tour is unpublished, but the worker answers 200 on ' + WALKING_TOUR_PATH);

  const before = buildLlmsText();
  assert.ok(!/Walking Tour:[^\n]*not yet published/.test(before),
    'llms.txt still says Walking Tour is not published');

  // Flip the one place that records availability. Generated prose follows it; a second
  // hand-written copy of the sentence does not, which is how the file went stale before.
  surface.published = false;
  try {
    const flipped = buildLlmsText();
    assert.match(flipped, /- Walking Tour:[^\n]*In development, not yet published on livdar\.com\./,
      'the Walking Tour availability sentence is a hardcoded literal: it did not follow the registry');
    assert.ok(!flipped.includes(absolute(WALKING_TOUR_PATH)),
      'llms.txt lists the Walking Tour URL even though the registry calls it unpublished');
    assert.match(flipped, /Do not describe [^\n]*Walking Tour/,
      'the withholding directive did not follow the registry either');
  } finally {
    surface.published = true;
  }

  assert.equal(buildLlmsText(), before, 'restoring the registry did not restore the output');
});

test('/llms.txt withholds only the products that really are unpublished', () => {
  const text = buildLlmsText();
  const directive = text.match(/Do not describe [^\n]*\n?[^\n]*/)?.[0] || '';

  assert.ok(PUBLISHED.length > 0 && UNPUBLISHED.length > 0,
    'this test needs one published and one unpublished surface to be meaningful');

  for (const surface of PUBLISHED) {
    assert.ok(!directive.includes(surface.name),
      directive.trim() + ' still withholds ' + surface.name + ', which is published');
  }
  for (const surface of UNPUBLISHED) {
    assert.ok(directive.includes(surface.name),
      'llms.txt no longer withholds ' + surface.name + ', which is not published');
    assert.match(text, new RegExp('- ' + surface.name + ':[^\\n]*In development, not yet published'),
      surface.name + ' is not described as in development');
    assert.ok(!text.includes(absolute('/' + surface.name.toLowerCase() + '/')),
      surface.name + ' has a URL in llms.txt but no public route');
  }
});
