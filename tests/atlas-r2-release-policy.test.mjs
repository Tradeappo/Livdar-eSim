// Mock-only: no network, no Cloudflare, no private data. Synthetic GO exists only in this test.
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {classifyRelease,authorizeRelease} from "../cloudflare/release-policy.mjs";
import {digest} from "../cloudflare/maintenance-core.mjs";

const M="atlas/manifest.json",S="atlas/sitemaps/en.xml";
const keyOf=p=>"atlas/pages"+p+"model.json";
const paths=["/en/cost-of-living/a/","/en/cost-of-living/b/"];
const mk=(p,t)=>JSON.stringify({kind:"data",path:p,head:{canonical:"https://livdar.com"+p,title:t}});
const old={schema:2,version:"20261130T145536Z",counts:{total:2}};
function fx(){
 const objects={[M]:JSON.stringify(old),[S]:"<urlset/>","atlas/manifests/20261130T145536Z.json":"{}"};
 for(const p of paths)objects[keyOf(p)]=mk(p,"Old");
 return {listing:{complete:true,objects:Object.fromEntries(Object.entries(objects).map(([k,v])=>[k,{etag:digest(v)}]))},
  exported:[...paths.map(p=>({key:keyOf(p),body:mk(p,"New")})),{key:S,body:"<urlset/>"}],
  previousManifest:JSON.stringify(old),exportManifest:{...old},expect:{baseVersion:old.version,upload:paths.map(keyOf),delete:[],fields:["head.title"]}};
}
const NEW="/en/cost-of-living/new/";
const grow=f=>{f.exported.push({key:keyOf(NEW),body:mk(NEW,"N")});f.exportManifest={...old,counts:{total:3}};return f};

// Synthetic private-gate fixtures (never real config).
const now=Date.parse("2026-11-30T18:00:00Z"),at="2026-11-30T17:00:00Z";
const commit="a".repeat(40),version="20261130T145536Z";
const proposal={kind:"cohort",id:"cohort-005"};
const go={verdict:"GO",holds:[],stops:[],generatedAt:at,measurementAt:at,searchWindow:{end:"2026-11-28"},
 proposed:{cohort:"cohort-005",pages:1,sourceCommit:commit,baseVersion:version,checkedAt:at}};
const deps=report=>({readReport:async()=>{if(report instanceof Error)throw report;return report},readVersion:async()=>version,readCommit:()=>commit,readStatus:()=>"",now:()=>now});

test("classification: maintenance, expansion, deletion, mixed",()=>{
 assert.equal(classifyRelease(fx()).kind,"maintenance");
 const e=classifyRelease(grow(fx()));assert.equal(e.kind,"expansion");assert.deepEqual(e.added,[keyOf(NEW)]);assert.equal(e.addedPages,1);
 {const f=fx();f.exported.push({key:"atlas/sitemaps/new.xml",body:"x"});assert.equal(classifyRelease(f).kind,"expansion")}
 {const f=fx();f.exportManifest={...old,counts:{total:3}};assert.equal(classifyRelease(f).kind,"expansion")}
 {const f=fx();f.exported.shift();assert.equal(classifyRelease(f).kind,"deletion")}
 {const f=fx();f.expect.delete=[keyOf(paths[0])];assert.equal(classifyRelease(f).kind,"deletion")}
 {const f=fx();f.expect.delete="x";assert.equal(classifyRelease(f).kind,"deletion")}
 {const f=grow(fx());f.exported.shift();f.exportManifest={...old};assert.equal(classifyRelease(f).kind,"mixed")}
});
test("classification fails closed on incomplete listing or malformed counts",()=>{
 for(const mod of [f=>f.listing.complete=false,f=>delete f.listing.objects,f=>f.previousManifest="{",f=>f.exportManifest={},f=>f.exportManifest={counts:{total:"3"}},f=>f.exported=[{}]]){
  const f=fx();mod(f);assert.throws(()=>classifyRelease(f),/refused/,String(mod));
 }
});
test("maintenance is allowed under HOLD and never reads the private decision",async()=>{
 const r=await authorizeRelease(classifyRelease(fx()),{requireExpansion:async()=>{throw Error("must not be called")}});
 assert.deepEqual(r,{kind:"maintenance",go:false});
});
test("expansion requires the fresh exact private GO",async()=>{
 const c=classifyRelease(grow(fx()));
 assert.deepEqual(await authorizeRelease(c,{proposal,gateDeps:deps(go)}),{kind:"expansion",go:true});
 const refuse=(report,re,p=proposal)=>assert.rejects(authorizeRelease(c,{proposal:p,gateDeps:deps(report)}),re);
 await refuse({...go,verdict:"HOLD"},/GO required/);
 await refuse({...go,verdict:"STOP"},/GO required/);
 await refuse({...go,holds:["pending"]},/GO required/);
 await refuse(Error("not found"),/private decision unavailable/);
 await refuse({...go,generatedAt:"2026-11-01T00:00:00Z"},/stale/);
 await refuse({...go,searchWindow:{end:"2026-11-01"}},/stale search window/);
 await refuse({...go,proposed:{...go.proposed,pages:2}},/exact release/);
 await refuse(null,/GO required/);
 await refuse("GO",/GO required/);
 await refuse({verdict:"GO"},/GO required/);
 await refuse(go,/explicit cohort\/registry proposal/,null);
 await refuse(go,/explicit cohort\/registry proposal/,{kind:"maintenance",id:"x"});
});
test("deletion and mixed releases are refused here; retire stays on the registry path",async()=>{
 const f=fx();f.exported.shift();
 await assert.rejects(authorizeRelease(classifyRelease(f),{proposal,gateDeps:deps(go)}),/retire path/);
 const m=grow(fx());m.exported.shift();m.exportManifest={...old};
 await assert.rejects(authorizeRelease(classifyRelease(m),{proposal,gateDeps:deps(go)}),/mixed/);
 await assert.rejects(authorizeRelease(undefined),/mixed or unknown/);
 const r=readFileSync(new URL("../scripts/atlas/registry.mjs",import.meta.url),"utf8");
 assert.match(r,/if \(cmd === 'publish-lot'\) \{[\s\S]*?await requireExpansion/);
 const w=readFileSync(new URL("../.github/workflows/atlas-publish.yml",import.meta.url),"utf8");
 assert.match(w,/if: inputs\.action != 'retire'/);
});
test("uploader authorizes before prepare and before any write; spec still declares no expansion",()=>{
 const u=readFileSync(new URL("../cloudflare/upload-r2.mjs",import.meta.url),"utf8");
 const a=u.indexOf("await authorizeRelease(classifyRelease(");
 assert.ok(a>0);assert.ok(a<u.indexOf("const plan=prepare("));assert.ok(a<u.indexOf("await apply("));
 assert.doesNotMatch(u,/authorizeRelease\([^)]*proposal/);
});

// #78 security-qa LOW follow-ups.
test("removal classification uses the same plain prefixes as prepare()",()=>{
 for(const odd of ["atlas/pages/en/x/other.json","atlas/pages/readme","atlas/sitemaps/nested/x.xml"]){
  const f=fx();f.listing.objects[odd]={etag:"x"};
  const c=classifyRelease(f);assert.equal(c.kind,"deletion",odd);assert.deepEqual(c.removed,[odd]);
 }
 const f=fx();f.listing.objects["atlas/manifests/x.json"]={etag:"x"};assert.equal(classifyRelease(f).kind,"maintenance");
});
test("listing.complete must be exactly true",()=>{
 for(const c of [1,"true",{},[1],"yes"]){const f=fx();f.listing.complete=c;assert.throws(()=>classifyRelease(f),/incomplete bucket listing/,String(c))}
 {const f=fx();f.listing.objects=[];assert.throws(()=>classifyRelease(f),/incomplete bucket listing/)}
});
test("expansion authorized only when the private gate returns exactly true",async()=>{
 const c=classifyRelease(grow(fx()));
 for(const v of [undefined,null,"GO",1,{},{go:true},"true"])
  await assert.rejects(authorizeRelease(c,{proposal,requireExpansion:async()=>v}),/did not return an explicit authorization/,String(v));
 assert.deepEqual(await authorizeRelease(c,{proposal,requireExpansion:async()=>true}),{kind:"expansion",go:true});
});
