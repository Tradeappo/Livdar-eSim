// The LIVDAR mark in the Toolkit top bar leads to the hub in the page's language, as
// the menu and the search button already do. Before, it led to the English hub from
// every localized page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../components/toolkit/ToolkitHeader.jsx', import.meta.url), 'utf8');
const header = src.slice(src.indexOf('export default function ToolkitHeader('));

test('the LIVDAR mark of the top bar leads to the hub of the page language', () => {
  assert.match(header, /const hub = lang === 'en' \? TOOLKIT_BASE : `\/\$\{lang\}\/toolkit\/`;/);
  assert.match(header, /<Brand href=\{hub\} \/>/);
  assert.doesNotMatch(header, /<Brand \/>/);
});
