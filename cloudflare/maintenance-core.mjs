// Maintenance-only policy. No additions or deletions. The backup must match live etags.
import {createHash} from "node:crypto";
export const digest=body=>createHash("md5").update(body).digest("hex");
export const versionPattern=/^\d{8}T\d{6}Z$/;
export const modelKey=/^atlas\/pages\/[a-z]{2}\/(?:[A-Za-z0-9_-]+\/)+model\.json$/;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function prepare({expect,listing,exported,backups,previousManifest,exportManifest,now=new Date()}){
 if(!expect||!versionPattern.test(expect.baseVersion||"")||!Array.isArray(expect.upload)||expect.upload.length<1||expect.upload.length>500||new Set(expect.upload).size!==expect.upload.length||expect.upload.some(k=>!modelKey.test(k))||!Array.isArray(expect.delete)||expect.delete.length)throw Error("Invalid maintenance scope");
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
  const a=JSON.parse(before),b=JSON.parse(p.body);
  if(a.path!==b.path||p.key!=="atlas/pages"+b.path+"model.json"||a.kind!==b.kind||a.head?.canonical!==b.head?.canonical||b.head?.canonical!=="https://livdar.com"+b.path)throw Error("Unsafe page identity change: "+p.key);
  return {...p,before,oldHash:digest(before),newHash:digest(p.body)};
 });
 for(const k of ["counts","locales","kinds","sitemaps","origin"])if(!same(old[k],exportManifest[k]))throw Error("Maintenance changes manifest inventory: "+k);
 const version=now.toISOString().replace(/[-:]/g,"").slice(0,15)+"Z";
 if(version===old.version||listing.objects["atlas/manifests/"+version+".json"])throw Error("Manifest version collision");
 const next={...old,version,createdAt:now.toISOString(),bytes:old.bytes+pairs.reduce((n,p)=>n+Buffer.byteLength(p.body)-Buffer.byteLength(p.before),0),maintenance:{sourceCommit:exportManifest.sourceCommit,baseVersion:old.version,objects:pairs.length,kind:"scoped-maintenance"}};
 return {pairs,old,previousManifest,next,nextBody:JSON.stringify(next),versionKey:"atlas/manifests/"+version+".json"};
}
// Only overwrite an object if its current hash is the expected old or new hash.
// A concurrent release is a refusal, not permission to overwrite someone else's changes.
export async function apply(plan,api,{verifyLive=async()=>{}}={}){
 const hash=async key=>(await api.list(key)).objects[key]?.etag;
 const oldManifestHash=digest(plan.previousManifest),newManifestHash=digest(plan.nextBody);
 const attempted=[];let versioned=false,flipped=false;
 const requireManifest=async()=>{if(await hash("atlas/manifest.json")!==oldManifestHash)throw Error("Concurrent manifest change")};
 const write=async(key,body)=>{await api.put(key,body);if(await hash(key)!==digest(body))throw Error("Readback mismatch: "+key)};
 await requireManifest();
 for(const p of plan.pairs)if(await hash(p.key)!==p.oldHash)throw Error("Model drift before release: "+p.key);
 try{
  for(const p of plan.pairs){await requireManifest();if(await hash(p.key)!==p.oldHash)throw Error("Concurrent model change");attempted.push(p);await write(p.key,p.body)}
  await requireManifest();if(await hash(plan.versionKey))throw Error("Concurrent version collision");await write(plan.versionKey,plan.nextBody);versioned=true;
  await requireManifest();await write("atlas/manifest.json",plan.nextBody);flipped=true;
  await verifyLive(plan);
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
