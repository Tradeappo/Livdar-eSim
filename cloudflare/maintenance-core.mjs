// Maintenance-only policy. No additions or deletions. The backup must match live etags.
import {createHash} from "node:crypto";
export const digest=body=>createHash("md5").update(body).digest("hex");
export const versionPattern=/^\d{8}T\d{6}Z$/;
export const modelKey=/^atlas\/pages\/[a-z]{2}\/(?:[A-Za-z0-9_-]+\/)+model\.json$/;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const isObj=v=>v!==null&&typeof v==="object"&&!Array.isArray(v);
// The only model fields a maintenance release may change. The release spec names a subset in
// `fields`; every other byte of the model (after JSON parsing) must be identical, fail closed.
// jsonld.WebPage.* means the name/description of the @graph node(s) whose @type is "WebPage".
export const FIELD_VOCABULARY=Object.freeze(["head.title","head.description","head.og.title","head.og.description","head.twitter.title","head.twitter.description","jsonld.WebPage.name","jsonld.WebPage.description","model.title","model.description"]);
// Derived fields must carry exactly the value of their source field after the change.
const DERIVED={"head.og.title":"head.title","head.twitter.title":"head.title","jsonld.WebPage.name":"head.title","model.title":"head.title","head.og.description":"head.description","head.twitter.description":"head.description","jsonld.WebPage.description":"head.description","model.description":"head.description"};
// Allowlisted values are printed in HTML (title, meta) and inside JSON-LD script elements:
// refuse control characters, angle brackets, zero-width/bidi controls and line/paragraph separators.
// Cc control, Cf format (zero-width, bidi, soft hyphen, TAG), Cs lone surrogates, Co private use,
// Cn unassigned, Zl/Zp line and paragraph separators.
export const unsafeText=/[<>\p{Cc}\p{Cf}\p{Cs}\p{Co}\p{Cn}\p{Zl}\p{Zp}]/u;
// Page models are stored as compact JSON.stringify output; anything else (duplicate keys,
// padding, reordering by hand) would make reviewed bytes differ from parsed content.
export const MAX_MODEL_BYTES=262144;
function canonicalModel(body,key,label){
 if(typeof body!=="string"||Buffer.byteLength(body)>MAX_MODEL_BYTES)throw Error("Model too large or not text: "+label+" "+key);
 let parsed;try{parsed=JSON.parse(body)}catch{throw Error("Model is not JSON: "+label+" "+key)}
 if(JSON.stringify(parsed)!==body)throw Error("Model is not canonical JSON: "+label+" "+key);
 return parsed;
}
// Returns [{holder,prop}] for every place a field lives in a model.
function locate(model,field){
 if(field.startsWith("jsonld.WebPage.")){const prop=field.slice(15);const g=model?.jsonld?.["@graph"];return Array.isArray(g)?g.filter(n=>isObj(n)&&n["@type"]==="WebPage"&&Object.hasOwn(n,prop)).map(holder=>({holder,prop})):[]}
 const parts=field.split("."),prop=parts.pop();let holder=model;
 for(const k of parts){if(!isObj(holder)||!Object.hasOwn(holder,k))return [];holder=holder[k]}
 return isObj(holder)&&Object.hasOwn(holder,prop)?[{holder,prop}]:[];
}
const values=(model,field)=>locate(model,field).map(({holder,prop})=>holder[prop]);
// First differing structural path (no values), for an actionable refusal message.
function firstDiff(a,b,path="$"){
 if(same(a,b))return null;
 if(Array.isArray(a)&&Array.isArray(b)){if(a.length!==b.length)return path+".length";for(let i=0;i<a.length;i++){const d=firstDiff(a[i],b[i],path+"["+i+"]");if(d)return d}return path}
 if(isObj(a)&&isObj(b)){const ka=Object.keys(a),kb=Object.keys(b);if(!same(ka,kb))return path+"{keys}";for(const k of ka){const d=firstDiff(a[k],b[k],path+"."+k);if(d)return d}return path}
 return path;
}
// Compares two page models: only the allowlisted fields may differ, they must stay strings in
// the same places, and derived fields must equal their source. Returns the changed fields.
export function diffModel(beforeBody,afterBody,fields,key="model"){
 const a=canonicalModel(beforeBody,key,"backup"),b=canonicalModel(afterBody,key,"export");
 if(!isObj(a)||!isObj(b))throw Error("Model is not an object: "+key);
 const changed=[];
 for(const f of fields){
  const va=values(a,f),vb=values(b,f);
  if(va.length!==vb.length)throw Error("Allowlisted field added or removed: "+key+" "+f);
  if(vb.some(v=>typeof v!=="string"||!v.trim()||v.length>1000||unsafeText.test(v)))throw Error("Allowlisted field is not plain text: "+key+" "+f);
  if(!same(va,vb))changed.push({field:f,before:va.length===1?va[0]:va,after:vb.length===1?vb[0]:vb});
 }
 for(const [f,src] of Object.entries(DERIVED)){if(!fields.includes(f)&&!fields.includes(src))continue;const s=values(b,src);if(s.length!==1)throw Error("Source field missing for derived check: "+key+" "+src);if(values(b,f).some(v=>v!==s[0]))throw Error("Derived field does not match "+src+": "+key+" "+f)}
 const strip=m=>{for(const f of fields)for(const {holder,prop} of locate(m,f))holder[prop]=null;return m};
 const d=firstDiff(strip(a),strip(b));
 if(d)throw Error("Non-allowlisted model change: "+key+" at "+d);
 if(!changed.length)throw Error("No allowlisted field changed: "+key);
 return changed;
}
export function validateSpec(expect){
 if(!isObj(expect)||!versionPattern.test(expect.baseVersion||"")||!Array.isArray(expect.upload)||expect.upload.length<1||expect.upload.length>500||expect.upload.some(k=>typeof k!=="string"||!modelKey.test(k))||new Set(expect.upload).size!==expect.upload.length||!Array.isArray(expect.delete)||expect.delete.length)throw Error("Invalid maintenance scope");
 if(!Array.isArray(expect.fields)||expect.fields.length<1||new Set(expect.fields).size!==expect.fields.length||expect.fields.some(f=>!FIELD_VOCABULARY.includes(f)))throw Error("Invalid maintenance field allowlist");
 if(Object.hasOwn(expect,"note")&&(typeof expect.note!=="string"||expect.note.length>500))throw Error("Invalid release note");
 const extra=Object.keys(expect).filter(k=>!["baseVersion","upload","delete","fields","note"].includes(k));
 if(extra.length)throw Error("Unknown release specification keys: "+extra.join(","));
 return expect;
}
export function prepare({expect,listing,exported,backups,previousManifest,exportManifest,now=new Date()}){
 validateSpec(expect);
 if(!listing?.complete||!listing.objects)throw Error("Incomplete bucket listing");
 const old=JSON.parse(previousManifest);
 if(old.schema!==2||old.version!==expect.baseVersion||digest(previousManifest)!==listing.objects["atlas/manifest.json"]?.etag)throw Error("Manifest backup does not match live");
 const exportedKeys=new Set(exported.map(p=>p.key));
 if(exportedKeys.size!==exported.length||exported.some(p=>!listing.objects[p.key]))throw Error("Export adds or duplicates objects");
 if(Object.keys(listing.objects).some(k=>(k.startsWith("atlas/pages/")||k.startsWith("atlas/sitemaps/"))&&!exportedKeys.has(k)))throw Error("Export omits live objects");
 const changed=exported.filter(p=>digest(p.body)!==listing.objects[p.key].etag);
 if(!same(changed.map(p=>p.key).sort(),[...expect.upload].sort()))throw Error("Export differs from exact reviewed scope");
 const pairs=changed.map(p=>{
  const before=backups[p.key];if(typeof before!=="string"||digest(before)!==listing.objects[p.key].etag)throw Error("Missing or stale exact backup: "+p.key);
  const a=canonicalModel(before,p.key,"backup"),b=canonicalModel(p.body,p.key,"export");
  if(a.path!==b.path||p.key!=="atlas/pages"+b.path+"model.json"||a.kind!==b.kind||a.head?.canonical!==b.head?.canonical||b.head?.canonical!=="https://livdar.com"+b.path)throw Error("Unsafe page identity change: "+p.key);
  const fields=diffModel(before,p.body,expect.fields,p.key);
  return {...p,before,oldHash:digest(before),newHash:digest(p.body),fields};
 }).sort((x,y)=>x.key<y.key?-1:x.key>y.key?1:0);
 for(const k of ["counts","locales","kinds","sitemaps","origin"])if(!same(old[k],exportManifest[k]))throw Error("Maintenance changes manifest inventory: "+k);
 const version=now.toISOString().replace(/[-:]/g,"").slice(0,15)+"Z";
 if(version===old.version||listing.objects["atlas/manifests/"+version+".json"])throw Error("Manifest version collision");
 const next={...old,version,createdAt:now.toISOString(),bytes:old.bytes+pairs.reduce((n,p)=>n+Buffer.byteLength(p.body)-Buffer.byteLength(p.before),0),maintenance:{sourceCommit:exportManifest.sourceCommit,baseVersion:old.version,objects:pairs.length,kind:"scoped-maintenance"}};
 return {pairs,old,previousManifest,next,nextBody:JSON.stringify(next),versionKey:"atlas/manifests/"+version+".json",manifestEtag:listing.objects["atlas/manifest.json"].etag};
}
// Deterministic, public-only description of a plan: keys sorted, hashes, versions and the
// changed allowlisted page-head fields. Never includes credentials or private metrics.
export function describePlan(plan){
 return {baseVersion:plan.old.version,nextVersion:plan.next.version,versionKey:plan.versionKey,liveManifestEtag:plan.manifestEtag,nextManifestMd5:digest(plan.nextBody),deletes:0,
  objects:plan.pairs.map(p=>({key:p.key,oldMd5:p.oldHash,newMd5:p.newHash,changed:p.fields}))};
}
const cell=v=>String(Array.isArray(v)?v.join(" | "):v).replace(/[|\r\n]/g," ").slice(0,300);
export function planMarkdown(desc,{status,error,requested}={}){
 const l=["## Atlas R2 maintenance: "+status,""];
 if(error)l.push("Error: `"+String(error).replace(/[`\r\n]/g," ")+"`","");
 if(!desc)return l.concat("No plan was prepared (refused before any write).",...(Array.isArray(requested)?["","Requested keys:",...[...requested].map(String).sort().map(k=>"- `"+k.replace(/[`\r\n]/g," ")+"`")]:[]),"").join("\n");
 l.push("- Base version: `"+desc.baseVersion+"`","- Next version: `"+desc.nextVersion+"` (`"+desc.versionKey+"`)","- Live manifest etag: `"+desc.liveManifestEtag+"`","- Next manifest md5: `"+desc.nextManifestMd5+"`","- Objects: "+desc.objects.length+", deletes: 0","","| Key | Old md5 | New md5 | Changed fields |","|---|---|---|---|");
 for(const o of desc.objects)l.push("| `"+o.key+"` | `"+o.oldMd5+"` | `"+o.newMd5+"` | "+o.changed.map(c=>c.field+": "+cell(c.before)+" -> "+cell(c.after)).join("<br>")+" |");
 l.push("","Recovery: restore each key whose current md5 equals New md5 from data/atlas/r2-maintenance/backups/"+desc.baseVersion+"/, then restore atlas/manifest.json from the same backup only if its md5 equals Next manifest md5.","");
 return l.join("\n");
}
// Only overwrite an object if its current hash is the expected old or new hash.
// A concurrent release is a refusal, not permission to overwrite someone else's changes.
// deadlineMs bounds writes plus live verification so that a slow release rolls back and
// reports inside the job instead of being killed by the runner timeout with no rollback.
export async function apply(plan,api,{verifyLive=async()=>{},deadlineMs=20*60*1000,clock=Date.now}={}){
 const until=clock()+deadlineMs;
 const inTime=()=>{if(clock()>until)throw Error("Release deadline exceeded")};
 const hash=async key=>(await api.list(key)).objects[key]?.etag;
 const oldManifestHash=digest(plan.previousManifest),newManifestHash=digest(plan.nextBody);
 const attempted=[];let versioned=false,flipped=false;
 const requireManifest=async()=>{if(await hash("atlas/manifest.json")!==oldManifestHash)throw Error("Concurrent manifest change")};
 const write=async(key,body)=>{await api.put(key,body);if(await hash(key)!==digest(body))throw Error("Readback mismatch: "+key)};
 await requireManifest();
 for(const p of plan.pairs)if(await hash(p.key)!==p.oldHash)throw Error("Model drift before release: "+p.key);
 try{
  for(const p of plan.pairs){inTime();await requireManifest();if(await hash(p.key)!==p.oldHash)throw Error("Concurrent model change");attempted.push(p);await write(p.key,p.body)}
  inTime();await requireManifest();if(await hash(plan.versionKey))throw Error("Concurrent version collision");await write(plan.versionKey,plan.nextBody);versioned=true;
  inTime();await requireManifest();await write("atlas/manifest.json",plan.nextBody);flipped=true;
  let timer;
  try{await Promise.race([verifyLive(plan,{until}),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error("Release deadline exceeded during live verification")),Math.max(0,until-clock()))})])}
  finally{clearTimeout(timer)}
  return {ok:true,version:plan.next.version,models:attempted.length};
 }catch(e){
  const failed=[];let manifest;
  try{manifest=await hash("atlas/manifest.json")}catch{manifest=null}
  if(manifest===oldManifestHash||manifest===newManifestHash){
   for(const p of attempted.reverse())try{const current=await hash(p.key);if(current===p.newHash)await write(p.key,p.before);else if(current!==p.oldHash)throw Error("Concurrent model drift")}catch{failed.push(p.key)}
   if(!failed.length&&manifest===newManifestHash)try{await write("atlas/manifest.json",plan.previousManifest)}catch{failed.push("atlas/manifest.json")}
  }else failed.push("atlas/manifest.json: unknown current version");
  throw Error("Maintenance failed: "+e.message+"; rollback "+(failed.length?"INCOMPLETE ("+failed.join(", ")+")":"verified")+(versioned||flipped?"; versioned history retained":""));
 }
}
