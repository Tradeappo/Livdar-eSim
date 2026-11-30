// Expansion only. Maintenance, drafting, retirement and live measurement do not
// need a GO. Read the authoritative private report from main, never a caller's
// local JSON or a bare verdict flag. This is a CLI policy, not an R2 IAM boundary.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const DAY = 86400000;
const SHA = /^[a-f0-9]{40}$/;
const VERSION = /^\d{8}T\d{6}Z$/;
const REPORT = 'repos/Tradeappo/seo-data/contents/data/livdar-atlas/scale-decision.json?ref=main';
const LIVE = 'https://livdar.com/en/cost-of-living/greece/';

export function validateDecision(report, request, now = Date.now()) {
  const fresh = value => {
    const t = Date.parse(value);
    return Number.isFinite(t) && t <= now && now - t <= 3 * DAY;
  };
  if (report?.verdict !== 'GO' || !Array.isArray(report.holds) || report.holds.length ||
      !Array.isArray(report.stops) || report.stops.length)
    throw Error('Atlas expansion refused: authoritative GO required');
  if (!fresh(report.generatedAt) || !fresh(report.measurementAt) ||
      !fresh(report.proposed?.checkedAt))
    throw Error('Atlas expansion refused: stale or missing decision evidence');
  const end = Date.parse(report.searchWindow?.end);
  if (!Number.isFinite(end) || end > now || now - end > 7 * DAY)
    throw Error('Atlas expansion refused: stale search window');
  const p = report.proposed;
  const kind = p.kind ?? 'cohort';
  const id = kind === 'registry' ? p.lot : p.cohort;
  if (!['cohort', 'registry'].includes(request.kind) || kind !== request.kind ||
      id !== request.id || !SHA.test(request.sourceCommit || '') ||
      p.sourceCommit !== request.sourceCommit ||
      !VERSION.test(request.baseVersion || '') || p.baseVersion !== request.baseVersion ||
      !Number.isSafeInteger(request.pages) || request.pages < 1 || p.pages !== request.pages)
    throw Error('Atlas expansion refused: proposal does not match exact release');
  return true;
}

function git(args) {
  return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', timeout: 10000, stdio: ['ignore', 'pipe', 'ignore'] }).trim();
}
function readPrivate() {
  const encoded = execFileSync('gh', ['api', REPORT, '--jq', '.content'], {
    cwd: ROOT, encoding: 'utf8', timeout: 20000, maxBuffer: 1024 * 1024,
    stdio: ['ignore', 'pipe', 'ignore'],
  });
  return JSON.parse(Buffer.from(encoded, 'base64').toString('utf8'));
}
async function liveVersion() {
  const response = await fetch(LIVE, { method: 'HEAD', redirect: 'error',
    signal: AbortSignal.timeout(15000), headers: { 'Cache-Control': 'no-cache' } });
  if (response.status !== 200) throw Error('live version unavailable');
  return response.headers.get('x-atlas-version');
}

export async function requireExpansion({kind, id, pages}, {
  readReport = readPrivate, readVersion = liveVersion,
  readCommit = () => git(['rev-parse', 'HEAD']),
  readStatus = () => git(['status', '--porcelain', '--untracked-files=normal']),
  now = () => Date.now(),
} = {}) {
  let report;
  try { report = await readReport(); }
  catch { throw Error('Atlas expansion refused: authoritative private decision unavailable'); }
  // Reject HOLD and STOP even if checkout/network prerequisites are absent.
  if (report?.verdict !== 'GO')
    throw Error('Atlas expansion refused: authoritative GO required');
  let sourceCommit, baseVersion;
  try {
    sourceCommit = readCommit();
    if (readStatus()) throw Error('dirty checkout');
    baseVersion = await readVersion();
    if (readCommit() !== sourceCommit || readStatus()) throw Error('checkout changed');
  } catch { throw Error('Atlas expansion refused: clean reviewed checkout and current live version required'); }
  return validateDecision(report, {kind, id, pages, sourceCommit, baseVersion}, now());
}
