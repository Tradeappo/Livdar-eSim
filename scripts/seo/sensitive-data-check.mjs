#!/usr/bin/env node
// Keeps commercial SEO research out of this public repository.
//
// Search volumes, keyword difficulty, CPC, traffic estimates and projections,
// competitor traffic and the prioritization built on them belong to the private
// seo-data repository. This check fails when a tracked (or staged) file carries
// such figures, outside the paths listed in sensitive-data-baseline.json.
//
// The baseline lists only what live Atlas code and workflows read today (moving
// it would break the build). Anything new, anywhere else, fails.
//
// Usage:
//   node scripts/seo/sensitive-data-check.mjs            all tracked files
//   node scripts/seo/sensitive-data-check.mjs --staged   files staged for commit (pre-commit hook)
//   node scripts/seo/sensitive-data-check.mjs a.md b.json
// Exit code 1 on findings. It reads files only; it never edits or uploads.
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join, extname } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const BASELINE = JSON.parse(readFileSync(join(ROOT, 'scripts/seo/sensitive-data-baseline.json'), 'utf8'));

// Files that describe the rules themselves.
const SELF = new Set(['scripts/seo/sensitive-data-check.mjs', 'scripts/seo/sensitive-data-baseline.json', 'tests/sensitive-seo-data.test.mjs']);
const TEXT = new Set(['.md', '.mdx', '.txt', '.html', '.csv', '.tsv', '.json', '.yml', '.yaml', '.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx', '.py']);
const CODE = new Set(['.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx', '.py']);
const MAX_BYTES = 64 * 1024 * 1024;

// Metric names as they appear in research exports (JSON keys, CSV or TSV headers).
const METRIC_KEY = /^(search_?volume|searchvolume|volume|monthly_searches|avg_monthly_searches|keyword_difficulty|kd|difficulty|cpc|cost_per_click|etv|traffic|organic_traffic|traffic_value|clicks_(conservative|moderate|optimistic)|competition_index)$/i;
// Commercial prioritization columns: they fail even without a keyword column.
const COMMERCIAL_KEY = /^(score_general|rank_general|rank_volume|rank_clicks\w*|commercial_potential|conversion_potential|demand_score|volume_global\w*|volume_by_\w+|clicks_\w+|traffic_potential)$/i;
const COMMERCIAL_TITLE = /^(commercial potential|conversion potential|demand score|rank by volume|global volume|estimated clicks|traffic potential)$/i;
// Competitor and research metrics whose names are unambiguous: they fail on
// their own, with or without a keyword next to them.
const RESEARCH_KEY = /^(domainRating|domain_rating|organicTraffic|organic_traffic|organicKeywords|organic_keywords|referringDomains|referring_domains|bestVolume|medianVolume|headVolume|competitorTraffic|searchVolume|search_volume|commonKeywordsTop|addressableVolume|rawDedupVolume|commercialVolume|medianCpcUsd|medianCpcCents)$/;
// Figures that read as research in code comments and string literals too.
const CODE_PROSE = [
  ['searches_count', /\b\d[\d,.]*\s*[kKmM]?\s+(?:monthly\s+)?searches\b/],
  ['difficulty_figure', /\bat\s+difficulty\s+\d/i],
  ['visits_figure', /\btakes\s+\d[\d,]*\s+visits\b/i],
];
const KEYWORD_KEY = /^(keyword|keywords|query|term|primary_keyword|search_term)$/i;

// Figures in prose. Each needs a number next to the metric, so "volume" as a
// unit dimension or "Ahrefs" as a provider name never matches on its own.
const PROSE = [
  ['searches_count', /\b\d[\d,.]*\s*[kKmM]?\s+(?:monthly\s+)?searches\b/],
  ['searches_a_month', /\bsearches\s+(?:a|per)\s+month\b/i],
  ['search_volume_figure', /\b(?:search\s+volume|monthly\s+searches|volume)\s*(?:of|is|was|:|=)?\s*~?\d[\d,.]*\s*[kKmM]?\b/i],
  ['kd_figure', /\bKD\s*(?:of|is|was|:|=)?\s*\d{1,3}\b/],
  // A separator is required, so a classification code such as Eurostat's CPC1 never matches.
  ['cpc_figure', /\bCPC(?:\s+(?:of|is|was)\s+|\s*[:=]\s*|\s+)(?:USD|EUR|\$|€)?\s*\d/],
  ['etv_figure', /\bETV\s*(?:of|is|was|:|=)?\s*\d/i],
  ['traffic_projection', /\b(?:projected|estimated|expected)\s+(?:monthly\s+)?(?:traffic|visits|clicks)\s*(?:of|is|:|=)?\s*~?\d/i],
];
// A markdown table whose header names a research metric and whose rows carry digits.
const TABLE_HEADER = /^\s*\|.*\b(volume|search volume|KD|keyword difficulty|CPC|searches|ETV|traffic)\b.*\|\s*$/i;

export function scanText(path, text) {
  const ext = extname(path).toLowerCase();
  const findings = [];
  const add = (rule, line, sample) => findings.push({ path, rule, line, sample: String(sample).trim().slice(0, 160) });

  // Structured exports: a keyword column or key next to a metric with a number.
  if (ext === '.csv' || ext === '.tsv') {
    const header = (text.split('\n')[0] || '').split(ext === '.tsv' ? '\t' : ',').map((h) => h.trim().replace(/^"|"$/g, ''));
    if (header.some((h) => KEYWORD_KEY.test(h)) && header.some((h) => METRIC_KEY.test(h))) add('research_table', 1, header.join(','));
    else if (header.some((h) => COMMERCIAL_KEY.test(h))) add('commercial_columns', 1, header.filter((h) => COMMERCIAL_KEY.test(h)).join(','));
  }
  if (ext === '.json') {
    const re = /"([A-Za-z_]+)"\s*:\s*(-?\d[\d.]*)/g; let m; const keys = new Set();
    while ((m = re.exec(text))) if (METRIC_KEY.test(m[1])) keys.add(m[1].toLowerCase());
    const hasKeyword = /"(keyword|query|term|primary_keyword|search_term)"\s*:\s*"/i.test(text);
    if (hasKeyword && keys.size) add('research_json', 0, 'keyword with ' + [...keys].join(', '));
    const research = new Set([...text.matchAll(/"([A-Za-z_]+)"\s*:\s*-?\d/g)].map((m) => m[1]).filter((k) => RESEARCH_KEY.test(k)));
    if (research.size) add('research_metrics', 0, [...research].join(', '));
    const commercial = [...text.matchAll(/"([A-Za-z_]+)"\s*:/g)].map((m) => m[1]).filter((k) => COMMERCIAL_KEY.test(k));
    if (commercial.length) add('commercial_keys', 0, [...new Set(commercial)].join(', '));
  }
  if (CODE.has(ext)) {
    // A literal dataset in code: a keyword string next to a metric number.
    const re = /['"]?(?:keyword|query|term)['"]?\s*:\s*['"][^'"\n]{2,80}['"]\s*,\s*['"]?(search_?volume|volume|kd|keyword_difficulty|cpc|etv)['"]?\s*:\s*\d/gi;
    const m = re.exec(text);
    if (m) add('research_literal', text.slice(0, m.index).split('\n').length, m[0]);
    const rk = /\b(bestVolume|medianVolume|headVolume|competitorTraffic|domainRating|organicTraffic|cpcAnchorUsd)\s*:\s*\d/.exec(text);
    if (rk) add('research_literal', text.slice(0, rk.index).split('\n').length, rk[0]);
    // The broad prose rules are for documents and data; in code only the
    // unambiguous research phrasings apply, so a unit or a salary example passes.
    text.split('\n').forEach((line, i) => {
      for (const [rule, re] of CODE_PROSE) if (re.test(line)) { add(rule, i + 1, line); break; }
    });
    return findings;
  }
  const lines = text.split('\n');
  const cells = (line) => line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
  const SEPARATOR = /^\s*\|[\s|:-]+\|\s*$/;
  let metricCols = null; // indexes of the columns whose header names a metric
  lines.forEach((line, i) => {
    if (/^\s*\|/.test(line)) {
      if (SEPARATOR.test(line)) { /* keep */ }
      else if (metricCols === null && cells(line).some((c) => COMMERCIAL_TITLE.test(c) || COMMERCIAL_KEY.test(c))) { add('commercial_columns', i + 1, line); metricCols = []; }
      else if (metricCols === null && TABLE_HEADER.test(line)) {
        const idx = cells(line).map((c, k) => (TABLE_HEADER.test('|' + c + '|') ? k : -1)).filter((k) => k >= 0);
        metricCols = idx.length ? idx : [];
      } else if (metricCols && metricCols.length) {
        const row = cells(line);
        if (metricCols.some((k) => /\d/.test(row[k] || ''))) add('research_md_table', i + 1, line);
      } else if (metricCols === null) metricCols = []; // a table without metric columns
    } else metricCols = null;
    for (const [rule, re] of PROSE) if (re.test(line)) { add(rule, i + 1, line); break; }
  });
  return findings;
}

export const isBaselined = (path) => BASELINE.paths.some((b) => (b.prefix ? path.startsWith(b.prefix) : path === b.path));

function listFiles(args) {
  if (args.includes('--staged')) {
    return execFileSync('git', ['diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z'], { cwd: ROOT, encoding: 'utf8' }).split('\0').filter(Boolean);
  }
  const explicit = args.filter((a) => !a.startsWith('--'));
  if (explicit.length) return explicit;
  return execFileSync('git', ['ls-files', '-z'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).split('\0').filter(Boolean);
}

export function check(files, { staged = false } = {}) {
  const findings = [];
  for (const f of files) {
    if (SELF.has(f) || isBaselined(f) || f.startsWith('node_modules/')) continue;
    if (!TEXT.has(extname(f).toLowerCase())) continue;
    let text;
    try {
      text = staged ? execFileSync('git', ['show', ':' + f], { cwd: ROOT, encoding: 'utf8', maxBuffer: MAX_BYTES * 2 }) : (existsSync(join(ROOT, f)) ? readFileSync(join(ROOT, f), 'utf8') : '');
    } catch { continue; }
    if (text.length > MAX_BYTES) { findings.push({ path: f, rule: 'too_large_to_scan', line: 0, sample: 'over 5 MB: keep research exports in seo-data' }); continue; }
    findings.push(...scanText(f, text));
  }
  return findings;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2);
  const findings = check(listFiles(args), { staged: args.includes('--staged') });
  if (findings.length) {
    console.error(`Sensitive SEO research data found in ${new Set(findings.map((f) => f.path)).size} file(s). It belongs in the private seo-data repository:`);
    for (const f of findings.slice(0, 50)) console.error(`  ${f.path}:${f.line} [${f.rule}] ${f.sample}`);
    if (findings.length > 50) console.error(`  ... and ${findings.length - 50} more`);
    console.error('Write "measured, see seo-data" instead of the figure. A path that live code must read goes in scripts/seo/sensitive-data-baseline.json, with the owner\'s approval.');
    process.exit(1);
  }
  console.log('Sensitive SEO data check: 0 findings.');
}
