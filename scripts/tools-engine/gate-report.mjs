// Prints every engine tool page that fails a quality-gate check other than
// risk.reviewed (which only a recorded domain review can clear).
import { readFileSync } from 'node:fs';
import { runGate } from '../../lib/tools-engine/quality-gate.js';
import { placeIndex } from '../../lib/tools-engine/places.js';
const places = placeIndex(JSON.parse(readFileSync(new URL('../../public/toolkit/data/places.json', import.meta.url), 'utf8')));
const r = runGate({ places, today: '2026-12-16' });
const open = r.filter((x) => x.failed.some((f) => f !== 'risk.reviewed'));
const count = {};
for (const x of r) for (const f of x.failed) count[f] = (count[f] || 0) + 1;
console.log(`pages ${r.length}, failing a check ${r.filter((x) => x.failed.length).length}, by check`, count);
for (const x of open) console.log(x.status, x.slug, x.failed.join(','), x.checks.filter((c) => !c.pass).map((c) => c.detail).join(' | '));
process.exitCode = open.length ? 1 : 0;
