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
// model.links is the in-body related-links list; it is never a free-form field: see diffLinks().
export const FIELD_VOCABULARY=Object.freeze(["head.title","head.description","head.og.title","head.og.description","head.twitter.title","head.twitter.description","jsonld.WebPage.name","jsonld.WebPage.description","model.title","model.description","model.links"]);
// Internal-link swaps. A maintenance release may replace at most MAX_LINK_SWAPS_PER_PAGE entries of
// a page's model.links, and only the exact {from,to} href pairs the reviewed spec lists for that
// key. The list length, every entry's key set and every key other than href/text stay identical
// (so family/reason, i.e. the relation, is preserved). New hrefs are same-origin Atlas page paths
// in the source page's language that exist in the complete live inventory.
export const MAX_LINK_SWAPS_PER_PAGE=2;
// Release-wide cap: the total number of {from,to} pairs in one maintenance release (all pages).
// Upload allows up to 500 keys, so without this a release could carry up to 1,000 swaps with no
// expansion GO. Larger link programmes belong in a reviewed export/registry change, not maintenance.
export const MAX_LINK_SWAPS_PER_RELEASE=30;
// eSIM is a retired product: a swap may neither target an eSIM path nor touch a link flagged
// `esim` (the flag is a non-mutable key, so it would carry over to a non-eSIM target).
const esimPath=/^\/[a-z]{2}\/esims?\//;
const LINK_MUTABLE=Object.freeze(["href","text"]);
// Relative Atlas page path: /xx/segment/.../ only. No scheme, no //, no query or fragment,
// no dot segments, no whitespace, control or percent-encoded characters; trailing slash required.
export const linkPath=/^\/[a-z]{2}\/(?:[A-Za-z0-9_-]+\/)+$/;
const MAX_HREF=512,MAX_LINK_TEXT=300;
const langOf=p=>p.slice(1,3);
const pathOfKey=k=>k.slice("atlas/pages".length,-"model.json".length);
// Validates the spec's `links` map: {uploadKey:[{from,to},...]}; throws on anything else.
function validateLinkSpec(links,upload){
 if(!isObj(links)||!Object.keys(links).length)throw Error("Invalid link swap specification");
 const total=Object.values(links).reduce((n,p)=>n+(Array.isArray(p)?p.length:0),0);
 if(total>MAX_LINK_SWAPS_PER_RELEASE)throw Error("Link swaps per release exceed "+MAX_LINK_SWAPS_PER_RELEASE+": "+total);
 for(const [k,pairs] of Object.entries(links)){
  if(!upload.includes(k))throw Error("Link swap key is not in the reviewed upload scope: "+k);
  if(!Array.isArray(pairs)||pairs.length<1||pairs.length>MAX_LINK_SWAPS_PER_PAGE)throw Error("Link swaps per page must be 1.."+MAX_LINK_SWAPS_PER_PAGE+": "+k);
  const page=pathOfKey(k);
  for(const q of pairs){
   if(!isObj(q)||!same(Object.keys(q).sort(),["from","to"]))throw Error("Link swap must be exactly {from,to}: "+k);
   for(const h of [q.from,q.to])if(typeof h!=="string"||h.length>MAX_HREF||!linkPath.test(h))throw Error("Link swap href is not a relative Atlas page path: "+k);
   if(q.from===q.to)throw Error("Link swap does not change the href: "+k);
   if(langOf(q.to)!==langOf(page))throw Error("Link swap crosses languages: "+k);
   if(q.to===page)throw Error("Link swap is a self-link: "+k);
   if(esimPath.test(q.to))throw Error("Link swap targets a retired eSIM page: "+k);
  }
  if(new Set(pairs.map(q=>q.from)).size!==pairs.length||new Set(pairs.map(q=>q.to)).size!==pairs.length)throw Error("Duplicate link swap: "+k);
 }
}
// Compares model.links before/after against the exact listed pairs. Returns the change record or null.
function diffLinks(a,b,pairs,{pagePath,inventory,indexable},key){
 const la=values(a,"model.links"),lb=values(b,"model.links");
 if(la.length!==lb.length)throw Error("Link list added or removed: "+key);
 if(!la.length){if(pairs.length)throw Error("Link swap listed for a page without links: "+key);return null}
 const A=la[0],B=lb[0];
 if(!Array.isArray(A)||!Array.isArray(B))throw Error("Link list is not an array: "+key);
 if(A.length!==B.length)throw Error("Link list length changed: "+key);
 const used=new Set(),swaps=[];
 for(let i=0;i<A.length;i++){
  const o=A[i],n=B[i];
  if(same(o,n))continue;
  if(!isObj(o)||!isObj(n)||!same(Object.keys(o),Object.keys(n))||!Object.hasOwn(o,"href"))throw Error("Link entry shape changed: "+key+" at links["+i+"]");
  for(const k of Object.keys(o))if(!LINK_MUTABLE.includes(k)&&!same(o[k],n[k]))throw Error("Link entry field other than href/text changed: "+key+" at links["+i+"]."+k);
  if(Object.hasOwn(o,"esim")||Object.hasOwn(n,"esim"))throw Error("Link swap on an eSIM-flagged link is refused: "+key+" at links["+i+"]");
  const j=pairs.findIndex((q,x)=>!used.has(x)&&q.from===o.href&&q.to===n.href);
  if(j<0)throw Error("Unlisted link change: "+key+" at links["+i+"]");
  used.add(j);
  const h=n.href;
  if(typeof h!=="string"||h.length>MAX_HREF||!linkPath.test(h))throw Error("New link href is not a relative Atlas page path: "+key);
  if(langOf(h)!==langOf(pagePath))throw Error("New link href crosses languages: "+key);
  if(h===pagePath)throw Error("New link href is a self-link: "+key);
  if(esimPath.test(h))throw Error("New link href targets a retired eSIM page: "+key);
  if(!inventory.has(h))throw Error("New link target is not an existing Atlas page: "+key);
  if(!indexable.has(h))throw Error("New link target is not an indexable Atlas page: "+key);
  if(B.filter(x=>isObj(x)&&x.href===h).length!==1)throw Error("Duplicate link href after swap: "+key);
  if(Object.hasOwn(n,"text")&&(typeof n.text!=="string"||!n.text.trim()||n.text.length>MAX_LINK_TEXT||unsafeText.test(n.text)))throw Error("Link text is not plain text: "+key);
  swaps.push({index:i,from:o.href,to:h,text:Object.hasOwn(n,"text")?n.text:null});
 }
 if(swaps.length>MAX_LINK_SWAPS_PER_PAGE)throw Error("Too many link swaps: "+key);
 if(used.size!==pairs.length)throw Error("Listed link swap not applied exactly: "+key);
 return swaps.length?{field:"model.links",before:swaps.map(s=>s.from),after:swaps.map(s=>s.to+(s.text===null?"":" ("+s.text+")")),swaps}:null;
}
// A link target must be an indexable page by the export's own data: a page model whose path is
// the target, with kind data/hub/directory, a self canonical on https://livdar.com, no noindex
// (string or object robots on the record, head or model; noindex flags), no redirect fields or
// non-200 status, and listed as a <loc> in an exported sitemap. Anything unknown is refused.
const SITE="https://livdar.com";
const noindexIn=v=>typeof v==="string"?/\b(?:noindex|none)\b/i.test(v):isObj(v)?(v.index===false||v.noindex===true||noindexIn(v.googleBot)||noindexIn(v.content)):false;
export function isIndexableRecord(rec,path,sitemapLocs){
 if(!isObj(rec)||rec.path!==path||!["data","hub","directory"].includes(rec.kind))return false;
 if(!isObj(rec.head)||rec.head.canonical!==SITE+path)return false;
 for(const o of [rec,rec.head,isObj(rec.model)?rec.model:{}]){
  if(noindexIn(o.robots)||o.noindex===true||o.index===false)return false;
  for(const k of ["redirect","redirectTo","redirect_to","location"])if(o[k]!==undefined&&o[k]!==null)return false;
  if(o.status!==undefined&&o.status!==200)return false;
 }
 return sitemapLocs instanceof Set&&sitemapLocs.has(SITE+path);
}
// Live verification of swapped links, scoped to the rendered related-links list
// (components/atlas/AtlasPage.jsx: <ul className="atlas-links">). Navigation, CTA, breadcrumb
// or table links elsewhere on the page cannot satisfy it. Exactly one list must exist; every new
// href must be in it and every replaced href must be absent from it (unless the reviewed model
// still lists that href in another entry). Hrefs may be relative or https://livdar.com absolute.
const decodeHref=s=>String(s||"").replace(/&(?:amp|quot|apos|#39|#x27|#34|#x22|#x26);/gi,x=>({"&amp;":"&","&quot;":'"',"&apos;":"'","&#39;":"'","&#x27;":"'","&#34;":'"',"&#x22;":'"',"&#x26;":"&"})[x.toLowerCase()]).trim();
export function relatedLinkHrefs(html){
 const opens=[...String(html).matchAll(/<ul\b[^>]*\bclass=(?:"([^"]*)"|'([^']*)')[^>]*>/gi)].filter(m=>(m[1]??m[2]).split(/\s+/).includes("atlas-links"));
 if(opens.length!==1)return null;
 const start=opens[0].index+opens[0][0].length,end=html.indexOf("</ul>",start);
 if(end<0)return null;
 return [...html.slice(start,end).matchAll(/<a\b[^>]*\bhref=(?:"([^"]*)"|'([^']*)')/gi)].map(x=>{const h=decodeHref(x[1]??x[2]);return h.startsWith(SITE+"/")?h.slice(SITE.length):h});
}
export function relatedLinksMatch(html,swaps,afterHrefs){
 const got=relatedLinkHrefs(html);if(!got)return false;
 const have=new Set(got),keep=new Set(afterHrefs||[]);
 return swaps.every(s=>have.has(s.to)&&(keep.has(s.from)||!have.has(s.from)));
}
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
// links ({pairs,pagePath,inventory,indexable}) is required when fields includes model.links.
export function diffModel(beforeBody,afterBody,fields,key="model",links){
 const a=canonicalModel(beforeBody,key,"backup"),b=canonicalModel(afterBody,key,"export");
 if(!isObj(a)||!isObj(b))throw Error("Model is not an object: "+key);
 const changed=[];
 for(const f of fields){
  if(f==="model.links"){
   if(!Array.isArray(links?.pairs)||typeof links.pagePath!=="string"||!(links.inventory instanceof Set)||!(links.indexable instanceof Set))throw Error("Link swap context required: "+key);
   const c=diffLinks(a,b,links.pairs,links,key);if(c)changed.push(c);continue;
  }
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
 if(expect.fields.includes("model.links"))validateLinkSpec(expect.links,expect.upload);
 else if(Object.hasOwn(expect,"links"))throw Error("Link swaps require model.links in the field allowlist");
 const extra=Object.keys(expect).filter(k=>!["baseVersion","upload","delete","fields","note","links"].includes(k));
 if(extra.length)throw Error("Unknown release specification keys: "+extra.join(","));
 return expect;
}
export function prepare({expect,listing,exported,backups,previousManifest,exportManifest,now=new Date()}){
 validateSpec(expect);
 if(listing?.complete!==true||!isObj(listing.objects))throw Error("Incomplete bucket listing");
 const old=JSON.parse(previousManifest);
 if(old.schema!==2||old.version!==expect.baseVersion||digest(previousManifest)!==listing.objects["atlas/manifest.json"]?.etag)throw Error("Manifest backup does not match live");
 const exportedKeys=new Set(exported.map(p=>p.key));
 if(exportedKeys.size!==exported.length||exported.some(p=>!listing.objects[p.key]))throw Error("Export adds or duplicates objects");
 if(Object.keys(listing.objects).some(k=>(k.startsWith("atlas/pages/")||k.startsWith("atlas/sitemaps/"))&&!exportedKeys.has(k)))throw Error("Export omits live objects");
 const changed=exported.filter(p=>digest(p.body)!==listing.objects[p.key].etag);
 // Every live page that is also exported (live and export pages are equal sets at this point).
 const inventory=new Set(exported.map(p=>p.key).filter(k=>modelKey.test(k)&&Object.hasOwn(listing.objects,k)).map(pathOfKey));
 // Indexable link targets, judged from the exported records and sitemaps (only listed targets are parsed).
 const indexable=new Set();
 if(expect.fields.includes("model.links")){
  const byKey=new Map(exported.map(p=>[p.key,p.body]));
  const locs=new Set();
  for(const p of exported)if(p.key.startsWith("atlas/sitemaps/")&&typeof p.body==="string")for(const m of p.body.matchAll(/<loc>([^<]+)<\/loc>/g))locs.add(m[1].trim());
  for(const t of new Set(Object.values(expect.links).flat().map(q=>q.to))){
   const body=byKey.get("atlas/pages"+t+"model.json");if(typeof body!=="string")continue;
   let rec;try{rec=JSON.parse(body)}catch{continue}
   if(isIndexableRecord(rec,t,locs))indexable.add(t);
  }
 }
 if(!same(changed.map(p=>p.key).sort(),[...expect.upload].sort()))throw Error("Export differs from exact reviewed scope");
 const pairs=changed.map(p=>{
  const before=backups[p.key];if(typeof before!=="string"||digest(before)!==listing.objects[p.key].etag)throw Error("Missing or stale exact backup: "+p.key);
  const a=canonicalModel(before,p.key,"backup"),b=canonicalModel(p.body,p.key,"export");
  if(a.path!==b.path||p.key!=="atlas/pages"+b.path+"model.json"||a.kind!==b.kind||a.head?.canonical!==b.head?.canonical||b.head?.canonical!=="https://livdar.com"+b.path)throw Error("Unsafe page identity change: "+p.key);
  const fields=diffModel(before,p.body,expect.fields,p.key,expect.fields.includes("model.links")?{pairs:expect.links[p.key]||[],pagePath:b.path,inventory,indexable}:undefined);
  return {...p,before,oldHash:digest(before),newHash:digest(p.body),fields};
 }).sort((x,y)=>x.key<y.key?-1:x.key>y.key?1:0);
 const swapTotal=pairs.reduce((n,p)=>n+p.fields.filter(c=>c.field==="model.links").reduce((m,c)=>m+c.swaps.length,0),0);
 if(swapTotal>MAX_LINK_SWAPS_PER_RELEASE)throw Error("Link swaps per release exceed "+MAX_LINK_SWAPS_PER_RELEASE+": "+swapTotal);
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
