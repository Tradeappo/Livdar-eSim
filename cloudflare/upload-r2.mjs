// Authenticated exact-diff maintenance; probe and dry-run never write.
import {readFile,appendFile} from "node:fs/promises";
import {join} from "node:path";
import {prepare,apply,validateSpec,describePlan,planMarkdown,versionPattern,relatedLinksMatch} from "./maintenance-core.mjs";
import {classifyRelease,authorizeRelease} from "./release-policy.mjs";
const origin="https://livdar-atlas-staging.reee4603.workers.dev";
if(process.env.ATLAS_INGEST_URL&&process.env.ATLAS_INGEST_URL.replace(/\/$/,"")!==origin)throw Error("Unexpected ingest origin");
const token=process.env.ATLAS_INGEST_TOKEN;
if(!token)throw Error("ATLAS_INGEST_TOKEN missing in GitHub environment");
const arg=n=>{const i=process.argv.indexOf("--"+n);return i>=0?process.argv[i+1]:null};
const probe=process.argv.includes("--probe"),dry=process.argv.includes("--dry-run");
async function request(path,init={}){
 const r=await fetch(origin+path,{...init,redirect:"error",signal:AbortSignal.timeout(20000),headers:{...(init.headers||{}),authorization:"Bearer "+token}});
 if(!r.ok)throw Error("Ingest HTTP "+r.status);
 // Never echo a response body: it could reflect request data.
 const text=await r.text();try{return JSON.parse(text)}catch{throw Error("Ingest returned a non-JSON response")}
}
const api={
 async list(prefix="atlas/"){const r=await request("/__ingest?prefix="+encodeURIComponent(prefix));if(!r.complete||!r.objects)throw Error("Incomplete ingest listing");return r},
 async put(key,body){const r=await request("/__ingest",{method:"POST",headers:{"content-type":"application/x-ndjson"},body:JSON.stringify({key,body,contentType:"application/json; charset=utf-8"})});if(r.written!==1||r.errors?.length)throw Error("Ingest rejected object")}
};
// Preflight failures (health, listing) are recorded in the step summary too; no plan exists yet.
let health,listing;
try{
 health=await request("/__health");
 if(health.environment!=="staging"||health.indexable!==false||!health.ingestEnabled||!health.dataReady||!versionPattern.test(health.version))throw Error("Staging ingest not ready");
 listing=await api.list();
 if(!listing.objects["atlas/manifest.json"])throw Error("Manifest missing");
}catch(e){
 const md=planMarkdown(null,{status:"FAILED (preflight, no writes)",error:e.message});
 if(process.env.GITHUB_STEP_SUMMARY)try{await appendFile(process.env.GITHUB_STEP_SUMMARY,md+"\n")}catch{}
 console.error(e.message);process.exit(1);
}
if(probe){console.log(JSON.stringify({probe:"PASS",version:health.version,objects:listing.count}));process.exit(0)}
const spec=arg("expect");if(spec!=="data/atlas/r2-maintenance/release.json")throw Error("Reviewed release specification required");
// Public-only run record for the GitHub step summary, written on success AND failure so a
// failed or INCOMPLETE run can be recovered from the logged keys and hashes.
let desc=null,requested=null;
async function summary(status,error){
 const md=planMarkdown(desc,{status,error:error?.message,requested});
 if(process.env.GITHUB_STEP_SUMMARY)try{await appendFile(process.env.GITHUB_STEP_SUMMARY,md+"\n")}catch{}
 if(desc)console.log(JSON.stringify({status,plan:desc}));
}
const decode=s=>String(s||"").replace(/&(?:amp|quot|apos|lt|gt|#39|#x27|#34|#x22|#x26);/gi,x=>({"&amp;":"&","&quot;":'"',"&apos;":"'","&lt;":"<","&gt;":">","&#39;":"'","&#x27;":"'","&#34;":'"',"&#x22;":'"',"&#x26;":"&"})[x.toLowerCase()]||x).replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Number(n))).trim();
async function verifyLive(p,{until=Infinity}={}){
 // Manifest is cached for up to one minute at the edge. apply() also enforces the deadline.
 for(let attempt=0;attempt<4;attempt++){
  if(attempt)await new Promise(r=>setTimeout(r,25000));
  if(Date.now()>until)throw Error("Release deadline exceeded during live verification");
  let valid=true;
  for(const item of p.pairs){if(Date.now()>until)throw Error("Release deadline exceeded during live verification");const m=JSON.parse(item.body);const r=await fetch(m.head.canonical,{redirect:"error",signal:AbortSignal.timeout(15000),headers:{"user-agent":"PortfolioSEOAudit/1.0"}});const html=await r.text();const title=decode(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]);const tags=[...html.matchAll(/<meta\b[^>]*>/gi)].map(x=>x[0]);const desc=tags.find(t=>/\bname=["']description["']/i.test(t))?.match(/\bcontent=(?:"([^"]*)"|'([^']*)')/i);const robots=tags.find(t=>/\bname=["']robots["']/i.test(t))||"";const canon=[...html.matchAll(/<link\b[^>]*>/gi)].map(x=>x[0]).find(t=>/\brel=["']canonical["']/i.test(t))?.match(/\bhref=(?:"([^"]*)"|'([^']*)')/i);if(r.status!==200||r.headers.get("x-atlas-version")!==p.next.version||title!==m.head.title||decode(desc?.[1]??desc?.[2])!==m.head.description||decode(canon?.[1]??canon?.[2])!==m.head.canonical||/\bnoindex\b/i.test(robots+" "+(r.headers.get("x-robots-tag")||""))){valid=false;break}
   // Swapped internal links: checked only inside the rendered related-links list (ul.atlas-links);
   // each new href present and each replaced href absent there (see relatedLinksMatch).
   const after=Array.isArray(m.model?.links)?m.model.links.map(x=>x?.href):[];
   if(item.fields.some(c=>c.field==="model.links"&&!relatedLinksMatch(html,c.swaps,after))){valid=false;break}}
  if(valid)return;
 }
 throw Error("Public HTML did not match expected release");
}
async function run(){
 const raw=JSON.parse(await readFile(spec,"utf8"));if(Array.isArray(raw?.upload))requested=raw.upload;
 const expect=validateSpec(raw);
 if(expect.baseVersion!==health.version)throw Error("Stale release specification: baseVersion is not the live version");
 const dir=arg("dir")||".atlas-cloudflare-export",backupDir=join("data/atlas/r2-maintenance/backups",expect.baseVersion);
 const index=JSON.parse(await readFile(join(dir,"upload-index.json"),"utf8"));
 const exportManifest=JSON.parse(await readFile(join(dir,"manifest.json"),"utf8"));
 const exported=[];
 for(const e of Object.values(index.objects)){if(typeof e.key!=="string"||!(/^(pages\/[a-z]{2}\/(?:[A-Za-z0-9_-]+\/)+model\.json|sitemaps\/[A-Za-z0-9_-]+\.xml)$/.test(e.key)))throw Error("Unexpected export object key");exported.push({key:"atlas/"+e.key,body:await readFile(join(dir,e.key),"utf8")})}
 const backups={};for(const key of expect.upload)backups[key]=await readFile(join(backupDir,key),"utf8");
 const previousManifest=await readFile(join(backupDir,"atlas/manifest.json"),"utf8");
 // Write-boundary policy: page additions need the private GO (none is declared by a
 // maintenance spec, so expansion is refused here); deletions stay on the retire path.
 await authorizeRelease(classifyRelease({listing,exported,previousManifest,exportManifest,expect}));
 const plan=prepare({expect,listing,exported,backups,previousManifest,exportManifest});
 desc=describePlan(plan);
 if(dry){await summary("DRY RUN PASS (next version is recomputed at apply time)");return}
 console.log(JSON.stringify({status:"APPLYING",plan:desc}));
 const result=await apply(plan,api,{verifyLive});
 await summary("APPLIED AND VERIFIED LIVE");console.log(JSON.stringify(result));
}
try{await run()}catch(e){await summary(/INCOMPLETE/.test(e.message)?"FAILED - ROLLBACK INCOMPLETE":"FAILED",e);console.error(e.message);process.exit(1)}
