#!/usr/bin/env node
// Strategic data gate: keeps LIVDAR's SEO strategy out of the public product.
//
// scripts/seo/sensitive-data-check.mjs catches research metrics (volumes, KD,
// CPC, traffic). This gate adds what is built on them: internal priority
// labels, commercial and demand scores, weights, demand floors and thresholds,
// score formulas and ranking files. It also scans what the build produces and
// what the public history holds, which the file check cannot see.
//
// Usage:
//   node scripts/security/strategic-data-gate.mjs              tracked files (strategy rules and the metric guard)
//   node scripts/security/strategic-data-gate.mjs --staged     files staged for commit
//   node scripts/security/strategic-data-gate.mjs --artifacts  built output: .next/static, .next/server, cloudflare/dist,
//                                                              .atlas-cloudflare-export, plus public source maps
//   node scripts/security/strategic-data-gate.mjs --history    read-only audit of the public history (counts only)
// Exit code 1 on findings (not for --history, which reports). It reads only;
// it never edits, rewrites or uploads anything, and never prints a figure.
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join, extname, relative } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const PENDING = JSON.parse(readFileSync(join(ROOT, 'scripts/security/strategic-baseline.json'), 'utf8')).paths;
export const isPending = (path, rule) => PENDING.some((p) => p.path === path && p.rule === rule && path.startsWith('lib/atlas/'));
const SELF = new Set(['scripts/security/strategic-baseline.json', 'scripts/security/strategic-data-gate.mjs', 'tests/strategic-data-gate.test.mjs', 'docs/seo-microtools/STRATEGIC_DATA_GATE.md']);
const TEXT = new Set(['.md', '.mdx', '.txt', '.html', '.csv', '.tsv', '.json', '.yml', '.yaml', '.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx', '.py']);

// Strategy rules. Each names something only a ranking or a scoring model has,
// so a unit ("volume in litres"), a tool's own maths or a test threshold passes.
export const RULES = [
  // An internal priority label stored as data: priority: 'P1', "priority": "P2".
  ['priority_label', /["']?priority["']?\s*:\s*["']P[0-9]["']/],
  // Weights, floors and thresholds of a demand or commercial model.
  ['strategy_weight', /\b(?:demand|volume|commercial|editorial|seo|opportunity|priority)[A-Za-z_]*(?:Weights?|Floors?|Thresholds?|Cutoffs?)\b\s*[:=]\s*[\d{[]/i],
  ['strategy_weight', /\b(?:demand|volume|commercial|editorial|opportunity|priority)_(?:weights?|floors?|thresholds?|cutoffs?)\b["']?\s*[:=]\s*[\d{[]/i],
  // A score formula written out: "Demand 30%", "Relevance 15 %", log10 of volume.
  ['score_formula', /\b(?:Demand|Traffic|Ease|Relevance|Feasibility|Commercial)\s*(?:weight\s*)?[:=]?\s*\d{1,2}\s*%/],
  ['score_formula', /log10\s*\([^)]*(?:volume|demand)/i],
  // A commercial or SEO score stored as data.
  ['strategy_score', /["']?(?:seo_?score|commercial_?score|opportunity_?score|strategic_?score|priority_?score|demand_?score)["']?\s*:\s*\d/i],
];
// Ranking documents by name: they belong in seo-data whatever they hold.
export const RANKING_FILE = /(?:^|\/)(?:STRATEGIC_ORDER|PUBLICATION_ORDER|CLASAMENT[^/]*|[^/]*ranking[-_]scores?[^/]*)\.(?:md|csv|json|xlsx)$/i;
// A table that ranks: a Rank or Priority column next to a Score column.
const RANK_HEADER = (cells) => cells.some((c) => /^(rank|priority|wave)$/i.test(c)) && cells.some((c) => /^(score|seo score|strategic score)$/i.test(c));

export function scanStrategy(path, text) {
  const out = [];
  const add = (rule, line) => out.push({ path, rule, line });
  if (RANKING_FILE.test(path)) add('ranking_file', 0);
  const ext = extname(path).toLowerCase();
  const lines = text.split('\n');
  if (ext === '.csv' || ext === '.tsv') {
    const header = (lines[0] || '').split(ext === '.tsv' ? '\t' : ',').map((h) => h.trim().replace(/^"|"$/g, ''));
    if (RANK_HEADER(header)) add('ranking_table', 1);
    if (header.some((h) => /^priority$/i.test(h)) && lines.slice(1).some((l) => /(^|,)"?P[0-9]"?(,|$)/.test(l))) add('priority_label', 1);
  }
  lines.forEach((line, i) => {
    if (/^\s*\|/.test(line)) {
      const cells = line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      if (RANK_HEADER(cells)) add('ranking_table', i + 1);
    }
    if (line.length > 4000) return; // minified bundles are checked below, by key
    for (const [rule, re] of RULES) if (re.test(line)) { add(rule, i + 1); break; }
  });
  return out;
}

// Keys that only research or strategy output carries, as they appear in a
// built bundle or an exported JSON (a number right after the key).
export const BUILT_KEY = /["']?\b(search_?volume|searchVolume|keyword_difficulty|avg_monthly_searches|monthly_searches|cpc|cost_per_click|etv|traffic_value|organic_traffic|clicks_(?:conservative|moderate|optimistic)|commercial_potential|demand_score|seo_score|score_general|rank_general|rank_volume|bestVolume|medianVolume|headVolume|competitorTraffic|domainRating)\b["']?\s*:\s*-?\d/;
const BUILT_PRIORITY = /["']?priority["']?\s*:\s*["']P[0-9]["']/;

function walk(dir, acc = []) {
  if (!existsSync(dir)) return acc;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p, acc); else acc.push(p);
  }
  return acc;
}

export function scanArtifacts(roots = ['.next/static', '.next/server', 'cloudflare/dist', '.atlas-cloudflare-export']) {
  const findings = [];
  let scanned = 0;
  for (const r of roots) {
    for (const abs of walk(join(ROOT, r))) {
      const rel = relative(ROOT, abs);
      const ext = extname(abs).toLowerCase();
      // Source maps served to browsers would publish the source with its comments.
      if (ext === '.map' && (rel.startsWith('.next/static') || rel.startsWith('cloudflare/dist') || rel.startsWith('.atlas-cloudflare-export'))) { findings.push({ path: rel, rule: 'public_source_map', line: 0 }); continue; }
      if (!['.js', '.mjs', '.json', '.html', '.rsc', '.txt', '.body'].includes(ext)) continue;
      const st = statSync(abs);
      if (st.size > 32 * 1024 * 1024) continue;
      const text = readFileSync(abs, 'utf8');
      scanned++;
      if (BUILT_KEY.test(text)) findings.push({ path: rel, rule: 'research_key_in_build', line: 0 });
      if (BUILT_PRIORITY.test(text)) findings.push({ path: rel, rule: 'priority_label_in_build', line: 0 });
      if (RANKING_FILE.test(rel)) findings.push({ path: rel, rule: 'ranking_file_in_build', line: 0 });
    }
  }
  return { scanned, findings };
}

// Read-only audit of what the public history holds: for each rule, the number
// of commits on the public remote branches whose diff adds a match, and the
// paths. Figures are never printed.
export function auditHistory() {
  const refs = execFileSync('git', ['for-each-ref', '--format=%(refname)', 'refs/remotes/origin'], { cwd: ROOT, encoding: 'utf8' }).split('\n').filter((r) => r && !r.endsWith('/HEAD'));
  const probes = [
    ['priority_label', "priority: 'P[0-9]'"],
    ['search_volume_key', '"search_?volume"[[:space:]]*:[[:space:]]*[0-9]'],
    ['keyword_difficulty_key', '"keyword_difficulty"[[:space:]]*:[[:space:]]*[0-9]'],
    ['cpc_key', '"cpc"[[:space:]]*:[[:space:]]*[0-9]'],
    ['searches_prose', '[0-9][0-9,.]* (monthly )?searches'],
    ['score_formula', '(Demand|Traffic|Ease|Relevance|Feasibility) [0-9]{1,2}%'],
    ['ranking_file', 'STRATEGIC_ORDER|PUBLICATION_ORDER|CLASAMENT'],
  ];
  const report = [];
  for (const [rule, re] of probes) {
    const out = execFileSync('git', ['log', ...refs, '-E', '-G', re, '--format=@%h', '--name-only'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
    const commits = out.split('\n').filter((l) => l.startsWith('@')).length;
    const paths = new Set(out.split('\n').filter((l) => l && !l.startsWith('@')));
    report.push({ rule, commits, paths: [...paths].sort() });
  }
  return report;
}

function listFiles(staged) {
  const args = staged ? ['diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z'] : ['ls-files', '-z'];
  return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).split('\0').filter(Boolean);
}

export function checkTracked({ staged = false, files } = {}) {
  const findings = [];
  for (const f of files || listFiles(staged)) {
    if (SELF.has(f) || f.startsWith('node_modules/') || f.startsWith('scripts/seo/') || f === 'tests/sensitive-seo-data.test.mjs') continue;
    if (RANKING_FILE.test(f)) { findings.push({ path: f, rule: 'ranking_file', line: 0 }); continue; }
    if (!TEXT.has(extname(f).toLowerCase())) continue;
    let text;
    try { text = staged ? execFileSync('git', ['show', ':' + f], { cwd: ROOT, encoding: 'utf8', maxBuffer: 128 * 1024 * 1024 }) : (existsSync(join(ROOT, f)) ? readFileSync(join(ROOT, f), 'utf8') : ''); } catch { continue; }
    if (text.length > 64 * 1024 * 1024) continue;
    // Live Atlas code the metric guard baselines is being moved by its owner;
    // the strategy rules still apply to it, and its findings are reported apart.
    for (const x of scanStrategy(f, text)) findings.push({ ...x, baselined: isPending(f, x.rule) });
  }
  return findings;
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const args = process.argv.slice(2);
  if (args.includes('--history')) {
    const rep = auditHistory();
    console.log('Public history audit (read-only, counts only):');
    for (const r of rep) console.log(`  ${r.rule}: ${r.commits} commit(s), ${r.paths.length} path(s)${r.paths.length ? ': ' + r.paths.slice(0, 12).join(', ') + (r.paths.length > 12 ? ', ...' : '') : ''}`);
    process.exit(0);
  }
  if (args.includes('--artifacts')) {
    const { scanned, findings } = scanArtifacts();
    for (const f of findings) console.log(`${f.path}: ${f.rule}`);
    console.log(`Strategic data gate, build output: ${scanned} files scanned, ${findings.length} finding(s).`);
    process.exit(findings.length ? 1 : 0);
  }
  const all = checkTracked({ staged: args.includes('--staged') });
  const hard = all.filter((f) => !f.baselined);
  for (const f of all) console.log(`${f.path}:${f.line} ${f.rule}${f.baselined ? ' (baselined Atlas path, owner is migrating it)' : ''}`);
  console.log(`Strategic data gate: ${hard.length} finding(s)${all.length > hard.length ? `, ${all.length - hard.length} on baselined Atlas paths` : ''}.`);
  process.exit(hard.length ? 1 : 0);
}
