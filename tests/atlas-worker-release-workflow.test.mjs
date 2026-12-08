// Static guard for .github/workflows/atlas-worker-release.yml: every credentialed wrangler
// step must fail when wrangler fails (pipefail) and must refuse to run without the
// atlas-worker-production secrets, so a missing token can never be reported as success.
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const src=readFileSync(new URL("../.github/workflows/atlas-worker-release.yml",import.meta.url),"utf8");

// Minimal splitter (no YAML dependency): jobs are 2-space keys under `jobs:`, steps start
// with `      - ` inside a job.
function jobs(text){
 const body=text.slice(text.indexOf("\njobs:\n"));
 const out={};
 for(const part of body.split(/\n(?=  [a-z][\w-]*:\n)/).slice(1)){
  const name=part.match(/^  ([a-z][\w-]*):/)[1];
  out[name]=part.split(/\n(?=      - )/).slice(1);
 }
 return out;
}
const J=jobs(src);
const stepNamed=(job,re)=>{const s=J[job].find(x=>re.test(x));assert.ok(s,`step ${re} in ${job}`);return s;};
const credentialed=job=>J[job].filter(s=>/CLOUDFLARE_API_TOKEN: \$\{\{ secrets\./.test(s));
const GUARD=/if \[ -z "\$CLOUDFLARE_API_TOKEN" \] \|\| \[ -z "\$CLOUDFLARE_ACCOUNT_ID" \]; then\s+echo "atlas-worker-production environment secrets are missing[^"]*"; exit 1/;

test("the workflow has the upload and traffic jobs",()=>{
 assert.ok(J.upload?.length && J.traffic?.length);
});

test("upload step uses pipefail, the missing-secret guard and requires a Worker Version ID",()=>{
 const s=stepNamed("upload",/name: Upload a new version/);
 assert.match(s,/run: \|\n\s+set -o pipefail\n/);
 assert.match(s,GUARD);
 assert.ok(s.search(GUARD)<s.indexOf("versions upload"),"guard runs before wrangler");
 assert.match(s,/\| tee upload\.log/);
 assert.match(s,/if ! grep -E 'Worker Version ID' upload\.log[^\n]*; then\s+echo [^\n]*; exit 1/);
 assert.doesNotMatch(s,/Worker Version ID' upload\.log[^\n]*\|\| true/);
});

test("first credentialed traffic step has the missing-secret guard before wrangler",()=>{
 const [first]=credentialed("traffic");
 assert.match(first,/name: Confirm the version exists/);
 assert.match(first,GUARD);
 assert.ok(first.search(GUARD)<first.indexOf('"$WRANGLER"'));
});

test("every credentialed step in upload and traffic sets pipefail",()=>{
 const steps=[...credentialed("upload"),...credentialed("traffic")];
 assert.ok(steps.length>=5);
 for(const s of steps) assert.match(s,/run: \|\n\s+set -o pipefail\n/,s.split("\n")[0]);
});

test("no step anywhere pipes wrangler output without pipefail",()=>{
 for(const [job,steps] of Object.entries(J)) for(const s of steps){
  if(/"\$WRANGLER"[^\n]*(\\\n[^\n]*)*\|\s*(tee|grep)/.test(s)) assert.match(s,/set -o pipefail/,`${job}: ${s.split("\n")[0]}`);
 }
});

test("secret values are never echoed",()=>{
 assert.doesNotMatch(src,/echo[^\n]*\$\{?CLOUDFLARE_(API_TOKEN|ACCOUNT_ID)/);
 assert.doesNotMatch(src,/echo[^\n]*secrets\./);
});
