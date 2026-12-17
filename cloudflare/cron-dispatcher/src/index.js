// One Cron Trigger for the whole portfolio.
//
// The Workers Free plan allows 5 Cron Triggers per account, and the portfolio's Vercel
// projects declare more scheduled jobs than that. This Worker runs every minute on a single
// trigger and calls each job whose schedule matches the current UTC minute, the same way
// Vercel Cron does: a GET with `Authorization: Bearer <CRON_SECRET>` and the user agent
// `vercel-cron/1.0`, so the existing route handlers need no change.
//
// JOBS is a JSON array kept in a Worker variable (not in this public repository):
//   [{ "name": "invoices", "url": "https://app.example/api/cron/invoices",
//      "schedule": "17 * * * *", "secret": "CRON_SECRET_APP" }]
// `secret` names a Worker secret holding that project's CRON_SECRET.
//
// Cost: 1,440 invocations a day, inside the Free plan's 100,000 daily requests; each one
// only waits on fetch, so CPU stays far below the 10 ms limit.

export function parseField(field, min, max) {
  const out = new Set();
  for (const part of field.split(',')) {
    const [range, stepRaw] = part.split('/');
    const step = stepRaw === undefined ? 1 : Number(stepRaw);
    if (!Number.isInteger(step) || step < 1) throw new Error(`bad step in "${field}"`);
    let lo; let hi;
    if (range === '*') { lo = min; hi = max; } else if (range.includes('-')) {
      [lo, hi] = range.split('-').map(Number);
    } else {
      lo = Number(range);
      hi = stepRaw === undefined ? lo : max;
    }
    if (!Number.isInteger(lo) || !Number.isInteger(hi) || lo < min || hi > max || lo > hi) {
      throw new Error(`bad range in "${field}"`);
    }
    for (let v = lo; v <= hi; v += step) out.add(v);
  }
  return out;
}

// Standard 5-field cron in UTC. Day-of-month and day-of-week follow the usual rule: when
// both are restricted, either may match.
export function matches(schedule, date) {
  const f = schedule.trim().split(/\s+/);
  if (f.length !== 5) throw new Error(`expected 5 fields: "${schedule}"`);
  const [mi, ho, dom, mon, dow] = f;
  const minute = parseField(mi, 0, 59).has(date.getUTCMinutes());
  const hour = parseField(ho, 0, 23).has(date.getUTCHours());
  const month = parseField(mon, 1, 12).has(date.getUTCMonth() + 1);
  const dowSet = parseField(dow.replace(/\b7\b/g, '0'), 0, 6);
  const domHit = parseField(dom, 1, 31).has(date.getUTCDate());
  const dowHit = dowSet.has(date.getUTCDay());
  const day = dom === '*' || dow === '*' ? domHit && dowHit : domHit || dowHit;
  return minute && hour && month && day;
}

export function dueJobs(jobs, date) {
  return jobs.filter((j) => {
    try { return matches(j.schedule, date); } catch { return false; }
  });
}

async function runJob(job, env) {
  const headers = { 'user-agent': 'vercel-cron/1.0' };
  const secret = job.secret ? env[job.secret] : undefined;
  if (secret) headers.authorization = `Bearer ${secret}`;
  const t0 = Date.now();
  try {
    const res = await fetch(job.url, { headers, signal: AbortSignal.timeout(25_000) });
    await res.body?.cancel();
    return { job: job.name, status: res.status, ms: Date.now() - t0 };
  } catch (e) {
    return { job: job.name, status: 0, error: String(e && e.name), ms: Date.now() - t0 };
  }
}

export default {
  async scheduled(controller, env, ctx) {
    let jobs = [];
    try { jobs = JSON.parse(env.JOBS || '[]'); } catch { console.log('JOBS is not valid JSON'); return; }
    const due = dueJobs(jobs, new Date(controller.scheduledTime));
    if (!due.length) return;
    ctx.waitUntil(Promise.all(due.map((j) => runJob(j, env))).then((r) => {
      // Job names and status codes only: no URLs, no secrets.
      console.log(JSON.stringify(r));
    }));
  },
  async fetch() {
    return new Response('Not found', { status: 404 });
  },
};
