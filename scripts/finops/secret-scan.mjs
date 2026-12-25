#!/usr/bin/env node
// Secret scan for tracked files. The repository is public, so a committed credential is
// exposed the moment it is pushed. This runs in CI on every pull request and push to main
// and fails on a match. It prints the file, line and rule name only, never the matched
// value, so the Actions log (also public) cannot leak what it found.
//
// Usage: node scripts/finops/secret-scan.mjs
// Exit codes: 0 clean, 1 at least one finding, 2 the scan could not run.

import { execFileSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';

export const RULES = [
  { name: 'github-token', re: /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{60,})\b/ },
  { name: 'stripe-live-key', re: /\b(?:sk|rk)_live_[A-Za-z0-9]{20,}\b/ },
  { name: 'stripe-webhook-secret', re: /\bwhsec_[A-Za-z0-9]{24,}\b/ },
  { name: 'aws-access-key', re: /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/ },
  { name: 'google-api-key', re: /\bAIza[0-9A-Za-z_-]{35}\b/ },
  { name: 'slack-token', re: /\bxox[abposr]-[A-Za-z0-9-]{10,}\b/ },
  { name: 'anthropic-key', re: /\bsk-ant-[A-Za-z0-9_-]{20,}\b/ },
  { name: 'openai-key', re: /\bsk-(?:proj-|svcacct-)?[A-Za-z0-9_-]{20,}T3BlbkFJ[A-Za-z0-9_-]{20,}\b/ },
  { name: 'vercel-token', re: /\bvc[pkia]_[A-Za-z0-9]{40,}\b/ },
  { name: 'cloudflare-token-assignment', re: /\bCLOUDFLARE_API_TOKEN\s*[:=]\s*['"]?[A-Za-z0-9_-]{40}\b/ },
  { name: 'generic-bearer-literal', re: /\bAuthorization['"]?\s*[:=]\s*['"]Bearer [A-Za-z0-9._-]{32,}['"]/ },
];

// Files that legitimately contain pattern-shaped text: this scanner and its test.
const ALLOW = new Set(['scripts/finops/secret-scan.mjs', 'tests/finops-secret-scan.test.mjs']);
const MAX_BYTES = 2 * 1024 * 1024;

// A PEM header alone is common in setup docs; only a header followed by key material
// counts: the next line is base64, or the same line continues as an escaped JSON string.
const PEM_HEADER = /-----BEGIN (?:RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY(?: BLOCK)?-----/;
const PEM_INLINE = /-----BEGIN [A-Z ]*PRIVATE KEY[A-Z ]*-----\\n[A-Za-z0-9+/=]{40,}/;
const BASE64_LINE = /^\s*[A-Za-z0-9+/=]{40,}\s*$/;

export function scanText(text) {
  const findings = [];
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i += 1) {
    if (PEM_HEADER.test(lines[i]) && (PEM_INLINE.test(lines[i]) || BASE64_LINE.test(lines[i + 1] ?? ''))) {
      findings.push({ line: i + 1, rule: 'private-key-block' });
    }
    for (const rule of RULES) {
      if (rule.re.test(lines[i])) findings.push({ line: i + 1, rule: rule.name });
    }
  }
  return findings;
}

function trackedFiles() {
  return execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
    .split('\0')
    .filter(Boolean);
}

function main() {
  let files;
  try {
    files = trackedFiles();
  } catch {
    console.error('secret-scan: git ls-files failed; nothing scanned.');
    return 2;
  }
  let scanned = 0;
  const out = [];
  for (const file of files) {
    if (ALLOW.has(file)) continue;
    let st;
    try { st = statSync(file); } catch { continue; } // deleted in the working tree
    if (!st.isFile() || st.size > MAX_BYTES) continue;
    const buf = readFileSync(file);
    if (buf.includes(0)) continue; // binary
    scanned += 1;
    for (const f of scanText(buf.toString('utf8'))) out.push(`${file}:${f.line} ${f.rule}`);
  }
  if (out.length) {
    console.error(`secret-scan: ${out.length} possible secret(s) in ${scanned} files (values not shown):`);
    for (const line of out) console.error('  ' + line);
    console.error('Remove the value, rotate it at its provider, and keep it in a secret store.');
    return 1;
  }
  console.log(`secret-scan: ${scanned} tracked files clean.`);
  return 0;
}

if (import.meta.url === `file://${process.argv[1]}`) process.exit(main());
