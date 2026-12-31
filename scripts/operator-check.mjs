#!/usr/bin/env node
// Release check of the operator's details (lib/content/operator.js): in the
// finished build the three privacy pages name the operator, no other page does.
//   node --env-file=.env.production.local scripts/operator-check.mjs .next/server/app
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { OPERATOR } from '../lib/content/operator.js';

const dir = process.argv[2];
if (!dir || !OPERATOR) { console.error('STOP  needs the built folder and LIVDAR_OPERATOR'); process.exit(1); }
const marks = [OPERATOR.name, ...OPERATOR.details.map((d) => (typeof d.value === 'string' ? d.value : '')).filter((v) => /\d{5}/.test(v))];
const privacy = [], elsewhere = [], silent = [];
for (const e of readdirSync(dir, { recursive: true, withFileTypes: true })) {
  if (!e.isFile() || !/\.(html|js|mjs|json|txt|xml|rsc|body)$/.test(e.name)) continue;
  const f = join(e.parentPath, e.name), rel = relative(dir, f), text = readFileSync(f, 'utf8');
  const page = /(^|\/)(en|de|ro)\/(privacy|datenschutz|confidentialitate)(\/|\.|$)/.test(rel);
  const has = marks.some((m) => text.includes(m));
  if (page) { if (/\.html$/.test(rel)) (has ? privacy : silent).push(rel); }
  else if (has) elsewhere.push(rel);
}
console.log('privacy pages with the operator:', privacy.join(', ') || 'none');
if (silent.length) console.log('without:', silent.join(', '));
if (elsewhere.length) console.log('also in:', elsewhere.slice(0, 20).join(', '));
if (privacy.length !== 3 || silent.length || elsewhere.length) { console.error('STOP  the operator must stand on the three privacy pages and nowhere else'); process.exit(1); }
