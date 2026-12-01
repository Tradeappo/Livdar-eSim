import test from "node:test";
import assert from "node:assert/strict";
import {prepare,apply,digest,modelKey,validateSpec,unsafeText,diffModel,describePlan,planMarkdown,FIELD_VOCABULARY} from "../cloudflare/maintenance-core.mjs";
const key="atlas/pages/en/cost-of-living/example/model.json",manifest="atlas/manifest.json",path="/en/cost-of-living/example/";
const old={schema:2,version:"20261130T145536Z",counts:{total:1},locales:["en"],kinds:["data"],sitemaps:[],origin:"https://livdar.com",bytes:300};
const previousManifest=JSON.stringify(old);
const before=JSON.stringify({kind:"data",path,head:{canonical:"https://livdar.com"+path,title:"Old"}});
const body=JSON.stringify({kind:"data",path,head:{canonical:"https://livdar.com"+path,title:"New"}});
function fixture(){const objects={[manifest]:previousManifest,[key]:before};const list=prefix=>({complete:true,objects:Object.fromEntries(Object.entries(objects).filter(([k])=>k.startsWith(prefix)).map(([k,v])=>[k,{etag:digest(v)}]))});const params={expect:{baseVersion:old.version,upload:[key],delete:[],fields:["head.title"]},listing:list("atlas/"),exported:[{key,body}],backups:{[key]:before},previousManifest,exportManifest:{...old,sourceCommit:"abc"},now:new Date("2026-11-30T15:00:00Z")};const writes=[];const api={list:async p=>list(p),put:async(k,v)=>{writes.push(k);objects[k]=v}};return {objects,params,writes,api}}
test("exact maintenance, manifest last",async()=>{const f=fixture(),p=prepare(f.params);const r=await apply(p,f.api);assert.equal(r.models,1);assert.deepEqual(f.writes,[key,p.versionKey,manifest]);assert.equal(f.objects[key],body);assert.equal(JSON.parse(f.objects[manifest]).version,p.next.version)});
test("stale backup, additions, deletion, incomplete listing and scope drift fail closed",()=>{for(const modify of [p=>p.backups[key]="bad",p=>p.expect.delete=[key],p=>p.listing.complete=false,p=>p.expect.upload=[],p=>p.exported.push({key:"atlas/pages/en/new/model.json",body}),p=>p.exportManifest.counts={total:2},p=>p.expect.baseVersion="20261129T145536Z"]){const f=fixture();modify(f.params);assert.throws(()=>prepare(f.params));assert.deepEqual(f.writes,[])}});
test("failed live verification restores exact objects and previous manifest",async()=>{const f=fixture(),p=prepare(f.params);await assert.rejects(apply(p,f.api,{verifyLive:async()=>{throw Error("live fail")}}),/rollback verified/);assert.equal(f.objects[key],before);assert.equal(f.objects[manifest],previousManifest)});
test("failed write that committed remotely still rolls back",async()=>{const f=fixture(),p=prepare(f.params);const put=f.api.put;let once=true;f.api.put=async(k,v)=>{await put(k,v);if(once){once=false;throw Error("connection lost")}};await assert.rejects(apply(p,f.api),/rollback verified/);assert.equal(f.objects[key],before);assert.equal(f.objects[manifest],previousManifest)});
test("concurrent change refuses without writing",async()=>{const f=fixture(),p=prepare(f.params);f.objects[key]="concurrent";await assert.rejects(apply(p,f.api),/drift/);assert.equal(f.writes.length,0)});

// Negative, mock-only cases (no network, no Cloudflare). Three-page fixture.
const M="atlas/manifest.json";
const mk=(path,title)=>JSON.stringify({kind:"data",path,head:{canonical:"https://livdar.com"+path,title}});
const paths=["/en/cost-of-living/a/","/en/cost-of-living/b/","/en/cost-of-living/c/"];
const keyOf=p=>"atlas/pages"+p+"model.json";
const old3={schema:2,version:"20261130T145536Z",counts:{total:3},locales:["en"],kinds:["data"],sitemaps:[],origin:"https://livdar.com",bytes:900};
const prev=JSON.stringify(old3);
function fx(){const objects={[M]:prev};for(const p of paths)objects[keyOf(p)]=mk(p,"Old");
 const list=pre=>({complete:true,objects:Object.fromEntries(Object.entries(objects).filter(([k])=>k.startsWith(pre)).map(([k,v])=>[k,{etag:digest(v)}]))});
 const params={expect:{baseVersion:old3.version,upload:paths.map(keyOf),delete:[],fields:["head.title"]},listing:list("atlas/"),exported:paths.map(p=>({key:keyOf(p),body:mk(p,"New")})),backups:Object.fromEntries(paths.map(p=>[keyOf(p),objects[keyOf(p)]])),previousManifest:prev,exportManifest:{...old3,sourceCommit:"x"},now:new Date("2026-11-30T16:00:00Z")};
 const writes=[];const api={list:async p=>list(p),put:async(k,v)=>{writes.push(k);objects[k]=v}};return {objects,params,writes,api,list};}
test("allowlist escapes rejected by modelKey",()=>{for(const k of ["atlas/pages/en/../x/model.json","atlas/pages/en/./x/model.json","atlas/pagesX/en/x/model.json","atlas/pages/en/x/model.json.evil","atlas/pages/en/x/model.json/","atlas/manifest.json","atlas/sitemaps/en.xml","atlas/pages/en/model.json","atlas/pages/EN/x/model.json","atlas/pages/en/x%2F..%2F/model.json","/atlas/pages/en/x/model.json","atlas/pages/en/x/model.json\n"]){assert.equal(modelKey.test(k),false,k)}});
test("escape key in expect.upload throws",()=>{const f=fx();f.params.expect.upload=["atlas/pages/en/../x/model.json"];assert.throws(()=>prepare(f.params),/Invalid maintenance scope/)});
test("duplicate upload key throws",()=>{const f=fx();f.params.expect.upload=[keyOf(paths[0]),keyOf(paths[0])];assert.throws(()=>prepare(f.params))});
test("non-array delete / any delete throws",()=>{for(const d of [undefined,null,"x",[keyOf(paths[0])]]){const f=fx();f.params.expect.delete=d;assert.throws(()=>prepare(f.params))}});
test("new key in export throws",()=>{const f=fx();f.params.exported.push({key:"atlas/pages/en/new/model.json",body:mk("/en/new/","N")});assert.throws(()=>prepare(f.params),/adds/)});
test("export omitting a live page throws",()=>{const f=fx();f.params.exported.pop();f.params.expect.upload.pop();assert.throws(()=>prepare(f.params),/omits/)});
test("unexpected extra changed page throws",()=>{const f=fx();f.params.expect.upload=[keyOf(paths[0])];assert.throws(()=>prepare(f.params),/exact reviewed scope/)});
test("wrong expected version throws",()=>{const f=fx();f.params.expect.baseVersion="20261130T145537Z";assert.throws(()=>prepare(f.params),/Manifest backup/)});
test("manifest backup bytes mismatch throws",()=>{const f=fx();f.params.previousManifest=JSON.stringify({...old3,bytes:1});f.params.expect.baseVersion=old3.version;assert.throws(()=>prepare(f.params))});
test("missing backup throws",()=>{const f=fx();delete f.params.backups[keyOf(paths[1])];assert.throws(()=>prepare(f.params),/Missing or stale/)});
test("canonical/path identity change throws",()=>{const f=fx();f.params.exported[0].body=JSON.stringify({kind:"data",path:paths[0],head:{canonical:"https://evil.example"+paths[0]}});assert.throws(()=>prepare(f.params),/identity/)});
test("inventory change throws",()=>{const f=fx();f.params.exportManifest={...f.params.exportManifest,sitemaps:["x"]};assert.throws(()=>prepare(f.params),/inventory/)});
test("partial upload failure on 2nd model rolls back 1st and 2nd, no manifest write",async()=>{const f=fx();const p=prepare(f.params);const put=f.api.put;let n=0;f.api.put=async(k,v)=>{n++;if(n===2)throw Error("boom");return put(k,v)};await assert.rejects(apply(p,f.api),/rollback verified/);for(const q of paths)assert.equal(f.objects[keyOf(q)],mk(q,"Old"));assert.equal(f.objects[M],prev);assert.ok(!f.writes.includes(M))});
test("failure writing manifest.json rolls back models",async()=>{const f=fx();const p=prepare(f.params);const put=f.api.put;f.api.put=async(k,v)=>{if(k===M)throw Error("boom");return put(k,v)};await assert.rejects(apply(p,f.api),/rollback verified/);for(const q of paths)assert.equal(f.objects[keyOf(q)],mk(q,"Old"));assert.equal(f.objects[M],prev)});
test("concurrent manifest change mid-run: no blind rollback, reported INCOMPLETE",async()=>{const f=fx();const p=prepare(f.params);const put=f.api.put;let n=0;f.api.put=async(k,v)=>{await put(k,v);if(++n===1)f.objects[M]=JSON.stringify({...old3,version:"20261130T170000Z"})};await assert.rejects(apply(p,f.api),/INCOMPLETE/);assert.equal(f.objects[keyOf(paths[0])],mk(paths[0],"New"))});
test("rollback restore failing reports INCOMPLETE",async()=>{const f=fx();const p=prepare(f.params);const put=f.api.put;let live=true;f.api.put=async(k,v)=>{if(!live&&v.includes('"Old"'))throw Error("restore fail");return put(k,v)};await assert.rejects(apply(p,f.api,{verifyLive:async()=>{live=false;throw Error("live")}}),/INCOMPLETE/)});
test("version collision refused",()=>{const f=fx();f.params.listing.objects["atlas/manifests/20261130T160000Z.json"]={etag:"x"};assert.throws(()=>prepare(f.params),/collision/)});
test("upload >500 refused",()=>{const f=fx();f.params.expect.upload=Array.from({length:501},(_,i)=>"atlas/pages/en/p"+i+"/model.json");assert.throws(()=>prepare(f.params),/Invalid/)});

test("spec field allowlist is required, known and unique; unknown spec keys refused",()=>{
 const base={baseVersion:"20261130T145536Z",upload:["atlas/pages/en/a/model.json"],delete:[]};
 for(const fields of [undefined,[],["head.robots"],["body"],["head.title","head.title"],"head.title",["head.canonical"],["path"]])assert.throws(()=>validateSpec({...base,fields}),/allowlist/);
 assert.throws(()=>validateSpec({...base,fields:["head.title"],retire:["x"]}),/Unknown/);
 assert.throws(()=>validateSpec({...base,fields:["head.title"],upload:[7]}),/Invalid maintenance scope/);
 assert.throws(()=>validateSpec({...base,fields:[...FIELD_VOCABULARY]}),/Invalid link swap/);
 assert.ok(validateSpec({...base,fields:[...FIELD_VOCABULARY],links:{"atlas/pages/en/a/model.json":[{from:"/en/b/",to:"/en/c/"}]}}));
});
test("non-allowlisted field change inside an in-scope model is refused (deep diff)",()=>{
 const mods=[m=>m.head.robots="noindex",m=>m.head.hreflang={de:"https://evil.example/"},m=>m.body=[{p:"injected"}],m=>m.cohort="999",m=>m.head.title2="x",m=>{m.lastmod="2030-01-01"},m=>{delete m.locale},m=>{m.jsonld["@graph"][1].name="X"},m=>{m.jsonld["@graph"][0].url="https://evil.example/"}];
 for(const mod of mods){
  const f=fx();const m=JSON.parse(mk(paths[0],"New"));m.locale="en";m.jsonld={"@graph":[{"@type":"WebPage",name:"New",url:"u"},{"@type":"BreadcrumbList",name:"b"}]};
  const b=JSON.parse(mk(paths[0],"Old"));b.locale="en";b.jsonld={"@graph":[{"@type":"WebPage",name:"Old",url:"u"},{"@type":"BreadcrumbList",name:"b"}]};
  const ob=JSON.stringify(b);f.objects[keyOf(paths[0])]=ob;f.params.listing=f.list("atlas/");f.params.backups[keyOf(paths[0])]=ob;
  mod(m);f.params.exported[0].body=JSON.stringify(m);f.params.expect.fields=["head.title","jsonld.WebPage.name"];
  assert.throws(()=>prepare(f.params),/Non-allowlisted|Derived|added or removed/,String(mod));assert.deepEqual(f.writes,[]);
 }
});
test("allowlisted field outside the spec allowlist is refused",()=>{const m=t=>JSON.stringify({kind:"data",path:"/en/x/",head:{canonical:"c",title:t,description:"D"}});assert.throws(()=>diffModel(m("Old"),m("New"),["head.description"]),/Non-allowlisted model change: .* at \$\.head\.title/);const f=fx();f.params.expect.fields=["head.description"];assert.throws(()=>prepare(f.params),/Source field missing/)});
test("allowlisted field must stay non-empty plain text",()=>{for(const t of ["",{x:1},"a\nb",null]){const f=fx();f.params.exported[0].body=JSON.stringify({kind:"data",path:paths[0],head:{canonical:"https://livdar.com"+paths[0],title:t}});assert.throws(()=>prepare(f.params),/plain text|added or removed/)}});
test("derived OG/Twitter/JSON-LD fields must change with the source field",()=>{
 const mod=(t,og)=>JSON.stringify({kind:"data",path:"/en/x/",head:{canonical:"c",title:t,og:{title:og},twitter:{title:t}},jsonld:{"@graph":[{"@type":"WebPage",name:t}]}});
 const all=["head.title","head.og.title","head.twitter.title","jsonld.WebPage.name"];
 assert.deepEqual(diffModel(mod("Old","Old"),mod("New","New"),all).map(c=>c.field),all);
 assert.throws(()=>diffModel(mod("Old","Old"),mod("New","Old"),all),/Derived/);
 assert.throws(()=>diffModel(mod("Old","Old"),mod("New","New"),["head.title"]),/Non-allowlisted/);
 assert.throws(()=>diffModel(mod("Old","Old"),mod("Old","Old"),all),/No allowlisted field changed/);
});
test("plan description is deterministic, sorted and public-only",()=>{
 const f=fx();f.params.expect.upload.reverse();f.params.exported.reverse();const p=prepare(f.params);const d=describePlan(p);
 assert.deepEqual(d.objects.map(o=>o.key),paths.map(keyOf).sort());
 assert.equal(d.baseVersion,old3.version);assert.equal(d.nextVersion,"20261130T160000Z");assert.equal(d.liveManifestEtag,digest(prev));assert.equal(d.deletes,0);
 assert.deepEqual(d.objects[0].changed,[{field:"head.title",before:"Old",after:"New"}]);assert.equal(d.objects[0].oldMd5,digest(mk(paths[0],"Old")));assert.equal(d.objects[0].newMd5,digest(mk(paths[0],"New")));
 assert.equal(JSON.stringify(describePlan(prepare(fx().params))),JSON.stringify(d));
 const md=planMarkdown(d,{status:"FAILED - ROLLBACK INCOMPLETE",error:"Maintenance failed: x; rollback INCOMPLETE (k)"});
 for(const s of [old3.version,"20261130T160000Z",keyOf(paths[0]),digest(mk(paths[0],"Old")),"INCOMPLETE","Recovery"])assert.ok(md.includes(s),s);
 assert.match(planMarkdown(null,{status:"FAILED",error:"Invalid maintenance scope",requested:["b","a"]}),/Requested keys:\n- `a`\n- `b`/);
});

test("allowlisted values refuse markup, invisible, bidi and separator characters",()=>{
 const mod=t=>JSON.stringify({kind:"data",path:"/en/x/",head:{canonical:"c",title:t},jsonld:{"@graph":[{"@type":"WebPage",name:t}]}});
 const bad=["</script><script>alert(1)</script>","a<b","a>b","\u0000","\u0085","ok\u0000",...["200b","200c","200d","200e","200f","202a","202b","202c","202d","202e","2066","2067","2068","2069","2028","2029","feff"].map(h=>"x"+String.fromCharCode(parseInt(h,16))+"y")];
 for(const t of bad){assert.ok(unsafeText.test(t),JSON.stringify(t));assert.throws(()=>diffModel(mod("Old"),mod(t),["head.title","jsonld.WebPage.name"]),/plain text/,JSON.stringify(t))}
 for(const t of ["Cost of living in Zürich & Genève: 2026 budget","Lebenshaltungskosten \u2014 Oslo","Coût d'la vie \"Athènes\""])assert.deepEqual(diffModel(mod("Old"),mod(t),["head.title","jsonld.WebPage.name"]).length,2);
});
test("release note must be a short string",()=>{
 const base={baseVersion:"20261130T145536Z",upload:["atlas/pages/en/a/model.json"],delete:[],fields:["head.title"]};
 assert.ok(validateSpec({...base,note:"PR #71 metadata"}));
 for(const note of [1,null,{},["x"],"x".repeat(501)])assert.throws(()=>validateSpec({...base,note}),/note/);
});

// Adversarial follow-ups: unicode classes, canonical bytes, size, missing source, deadline.
test("format, private-use, unassigned and surrogate characters are refused; diacritics accepted",()=>{
 const mod=t=>JSON.stringify({kind:"data",path:"/en/x/",head:{canonical:"c",title:t}});
 for(const cp of [0xad,0x61c,0x2060,0x2061,0x2064,0x180e,0xe0001,0xe0041,0xe000,0xf8ff,0x378,0xd800,0xdc00,0x85,0x2028,0x2029,0x202e,0x2066])
  {const t="a"+String.fromCodePoint(cp)+"b";assert.ok(unsafeText.test(t),cp.toString(16));assert.throws(()=>diffModel(mod("Old"),mod(t),["head.title"]),/plain text/,cp.toString(16))}
 for(const t of ["Zürich, Genève, Kraków, São Paulo","東京の生活費 2026","Coût de la vie à « Athènes » \u2014 l'été","Cost of living: \"budget\" & rent","ﬁ ligature ½"])assert.equal(unsafeText.test(t),false,t);
});
test("non-canonical, duplicate-key, padded or oversized model bytes are refused",()=>{
 const good=JSON.stringify({kind:"data",path:"/en/x/",head:{canonical:"c",title:"New"}}),old0=JSON.stringify({kind:"data",path:"/en/x/",head:{canonical:"c",title:"Old"}});
 for(const after of [good+" ",good+"\n"," "+good,JSON.stringify(JSON.parse(good),null,1),good.replace('"kind":"data"','"kind":"data","kind":"data"'),good.replace('{"kind"','{"kind":"x","kind"'),good.replace("New","N\\u0065w")])
  assert.throws(()=>diffModel(old0,after,["head.title"]),/canonical|not JSON/,after);
 assert.throws(()=>diffModel(old0+" ",good,["head.title"]),/canonical/);
 const big=JSON.stringify({kind:"data",path:"/en/x/",head:{canonical:"c",title:"New"},pad:"x".repeat(270000)}),bigOld=JSON.stringify({kind:"data",path:"/en/x/",head:{canonical:"c",title:"Old"},pad:"x".repeat(270000)});
 assert.throws(()=>diffModel(bigOld,big,["head.title"]),/too large/);
 assert.equal(diffModel(old0,good,["head.title"]).length,1);
});
test("derived check refuses when the source field is missing",()=>{
 const m=(og)=>JSON.stringify({kind:"data",path:"/en/x/",head:{canonical:"c",og:{title:og}}});
 assert.throws(()=>diffModel(m("Old"),m("New"),["head.og.title"]),/Source field missing/);
});
test("deadline exceeded during writes rolls back without flipping the manifest",async()=>{
 const f=fx();const p=prepare(f.params);let t=0;const clock=()=>t;const put=f.api.put;f.api.put=async(k,v)=>{await put(k,v);t+=1000};
 await assert.rejects(apply(p,f.api,{deadlineMs:1500,clock}),/deadline exceeded.*rollback verified/);
 for(const q of paths)assert.equal(f.objects[keyOf(q)],mk(q,"Old"));assert.equal(f.objects[M],prev);assert.ok(!f.writes.includes(M));
});
test("slow live verification hits the global deadline and rolls back",async()=>{
 const f=fx();const p=prepare(f.params);let seen;
 await assert.rejects(apply(p,f.api,{deadlineMs:50,verifyLive:async(_,o)=>{seen=o;await new Promise(()=>{})}}),/deadline exceeded during live verification; rollback verified/);
 assert.ok(Number.isFinite(seen.until));for(const q of paths)assert.equal(f.objects[keyOf(q)],mk(q,"Old"));assert.equal(f.objects[M],prev);
});
