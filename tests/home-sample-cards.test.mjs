// The sample cards on /en/, /de/ and /ro/: every card says that it is a sample, and neither
// the server markup nor the served runtime names a provider, a price, a counter or a ranking.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import * as v41 from '../lib/v41-source.js';
import { V41_SAMPLE_COPY } from '../lib/content/v41-copy.js';

const PROVIDERS = /\b(airalo|saily|nomad|holafly|maya)\b/i;
const LOCALES = ['en', 'de', 'ro'];
const home = (l) => v41.applySampleCopy(v41.enhanceV41Markup(v41.V41_MARKETPLACE_MARKUP, l), l);
const runtime = v41.V41_INLINE_SCRIPTS.map((s) => v41.enhanceV41RuntimeSource(s)).join('\n');
const plans = () => {
  const row = runtime.match(/const plans=(\[.*?\]);\n/s);
  assert.ok(row, 'no sample rows in the runtime');
  return JSON.parse(row[1]);
};

test('every home markup edit still matches the artifact exactly once', () => {
  for (const l of LOCALES) {
    const html = v41.enhanceV41Markup(v41.V41_MARKETPLACE_MARKUP, l);
    for (const { from } of v41.V41_HOME_SAMPLE_EDITS) {
      assert.equal([...html.matchAll(new RegExp(from.source, 'g'))].length, 1, l + ' ' + from);
    }
  }
});

test('home markup: no provider, price field, counter or ranking; the sentence stands above the grid', () => {
  for (const l of LOCALES) {
    const html = home(l);
    const text = html.replace(/<style[\s\S]*?<\/style>/g, '');
    const c = V41_SAMPLE_COPY[l];
    assert.ok(!PROVIDERS.test(text), l + ' names a provider');
    for (const id of ['stories', 'filterProviders', 'filterProvider', 'filterPrice', 'dPrice']) assert.ok(!text.includes('id="' + id + '"'), l + ' #' + id);
    assert.doesNotMatch(text, /data-cat="under10"|value="price(Asc|Desc)"|data-i18n="detailPrice"|\d+ plans/, l);
    assert.match(text, /<p id="gridSub" style="margin:0" hidden=""><\/p>/, l);
    assert.ok(text.includes('<p class="samples-note" data-i18n="samplesIntro">' + c.i18n.samplesIntro + '</p>\n<div class="grid" id="grid"></div>'), l);
    for (const [attr, table] of [['data-i18n', c.i18n], ['data-final-i18n', c.final]]) {
      for (const [key, value] of Object.entries(table)) {
        if (key === 'sampleLabel') continue; // drawn by the runtime
        const found = [...text.matchAll(new RegExp(' ' + attr + '="' + key + '"[^>]*>([^<]*)<', 'g'))];
        assert.ok(found.length, l + ' ' + key + ' is not in the markup');
        for (const m of found) assert.equal(m[1], value, l + ' ' + key);
      }
    }
  }
});

test('runtime: the sample rows carry no provider and no price', () => {
  const rows = plans();
  assert.ok(rows.length > 50);
  for (const r of rows) {
    assert.deepEqual(Object.keys(r).filter((k) => /provider|price/i.test(k)), [], r.name);
    assert.ok(r.name && r.data && r.days && r.network && r.img, 'incomplete row ' + r.name);
  }
  assert.ok(!PROVIDERS.test(runtime), 'the runtime names a provider');
  assert.doesNotMatch(runtime, /\bp\.price|\bselected\.price|best\?\.|\bp\.provider\b|selected\.provider/);
});

test('runtime: cards and drawer show the label, never a rank; the advisor shows an estimate', () => {
  assert.ok(runtime.includes('function badge(){return t("sampleLabel")}'));
  assert.ok(runtime.includes('dProvider.textContent=t("sampleLabel");'));
  assert.doesNotMatch(runtime, /t\(["'](bestValue|travellerPick|topPick|premium|largeData|recommendationTitle)["']\)/);
  for (const c of Object.values(V41_SAMPLE_COPY)) {
    assert.ok(runtime.includes(JSON.stringify(c.i18n.sampleLabel)));
    assert.ok(runtime.includes(JSON.stringify(c.final.sortPopular)));
  }
});

const BUILT = new URL('../.next/server/app/', import.meta.url);
test('built home pages and llms.txt', { skip: !existsSync(new URL('en.html', BUILT)) && 'no build output' }, () => {
  for (const l of LOCALES) {
    const html = readFileSync(new URL(l + '.html', BUILT), 'utf8');
    assert.ok(!PROVIDERS.test(html), l + ' names a provider');
    assert.doesNotMatch(html, /\d+ (plans shown|Pläne angezeigt|planuri afișate)|[Bb]est value|(under|unter|sub) €\d/, l);
    assert.ok(html.includes(V41_SAMPLE_COPY[l].i18n.samplesIntro), l);
  }
  const llms = readFileSync(new URL('llms.txt.body', BUILT), 'utf8');
  assert.ok(!PROVIDERS.test(llms));
  assert.doesNotMatch(llms, /\d+ sample rows|supplier names are/);
});
