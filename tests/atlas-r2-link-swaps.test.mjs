// Mock-only (no network, no Cloudflare, synthetic paths): model.links swap rules in maintenance-core.
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {prepare,apply,digest,validateSpec,diffModel,describePlan,planMarkdown,MAX_LINK_SWAPS_PER_PAGE,MAX_LINK_SWAPS_PER_RELEASE,linkPath,isIndexableRecord,relatedLinkHrefs,relatedLinksMatch} from "../cloudflare/maintenance-core.mjs";

const M="atlas/manifest.json";
const P=s=>"/en/cost-of-living/"+s+"/";
const keyOf=p=>"atlas/pages"+p+"model.json";
const SRC=P("a"),DE="/de/lebenshaltungskosten/x/";
const pages=[SRC,P("b"),P("c"),P("d"),P("e"),P("f"),P("g"),DE];
const L=(s,reason="sibling")=>({href:P(s),text:"Cost of living "+s.toUpperCase(),family:"col.country",reason});
const base=()=>[L("b"),L("c"),L("d","fill")];
const rec=(path,links)=>({kind:"data",path,locale:path.slice(1,3),head:{canonical:"https://livdar.com"+path,title:"T "+path},model:{path,title:"T "+path,links}});
const old={schema:2,version:"20261130T145536Z",counts:{total:pages.length},locales:["de","en"],kinds:["data"],sitemaps:[],origin:"https://livdar.com",bytes:5000};
const prev=JSON.stringify(old);
const swapped=()=>{const l=base();l[0]=L("e");l[1]=L("f");return l};
const PAIRS=[{from:P("b"),to:P("e")},{from:P("c"),to:P("f")}];
const SM="atlas/sitemaps/atlas-test.xml";
const sitemapOf=paths=>'<?xml version="1.0" encoding="UTF-8"?>\n<urlset>'+paths.map(p=>"<url><loc>https://livdar.com"+p+"</loc></url>").join("")+"</urlset>\n";
// links: after-links of SRC; spec: function mutating the spec; target: function (path,record)=>record
// overriding a non-source page record; sitemap: the paths listed in the exported sitemap.
function fx({links=swapped(),body,spec,target,sitemap=pages}={}){
 const objects={[M]:prev,[SM]:sitemapOf(sitemap)};for(const p of pages){const r=rec(p,p===SRC?base():[]);objects[keyOf(p)]=JSON.stringify(p!==SRC&&target?target(p,r):r)}
 const list=pre=>({complete:true,objects:Object.fromEntries(Object.entries(objects).filter(([k])=>k.startsWith(pre)).map(([k,v])=>[k,{etag:digest(v)}]))});
 const after=body??JSON.stringify(rec(SRC,links));
 const expect={baseVersion:old.version,upload:[keyOf(SRC)],delete:[],fields:["model.links"],links:{[keyOf(SRC)]:PAIRS.map(q=>({...q}))}};
 if(spec)spec(expect);
 const params={expect,listing:list("atlas/"),exported:[...pages.map(p=>({key:keyOf(p),body:p===SRC?after:objects[keyOf(p)]})),{key:SM,body:objects[SM]}],backups:{[keyOf(SRC)]:objects[keyOf(SRC)]},previousManifest:prev,exportManifest:{...old,sourceCommit:"x"},now:new Date("2026-12-01T10:00:00Z")};
 const writes=[];const api={list:async p=>list(p),put:async(k,v)=>{writes.push(k);objects[k]=v}};
 return {objects,params,writes,api};
}
const refuse=(opts,re)=>{const f=fx(opts);assert.throws(()=>prepare(f.params),re);assert.deepEqual(f.writes,[])};

test("two relation-preserving swaps on one page pass; plan shows the exact pairs",async()=>{
 const f=fx(),p=prepare(f.params),d=describePlan(p);
 assert.equal(MAX_LINK_SWAPS_PER_PAGE,2);
 const c=d.objects[0].changed;assert.equal(c.length,1);assert.equal(c[0].field,"model.links");
 assert.deepEqual(c[0].swaps,[{index:0,from:P("b"),to:P("e"),text:"Cost of living E"},{index:1,from:P("c"),to:P("f"),text:"Cost of living F"}]);
 assert.deepEqual(c[0].before,[P("b"),P("c")]);
 const md=planMarkdown(d,{status:"DRY RUN PASS"});for(const s of [P("b"),P("e"),P("c"),P("f")])assert.ok(md.includes(s),s);
 const r=await apply(p,f.api);assert.equal(r.models,1);assert.deepEqual(f.writes,[keyOf(SRC),p.versionKey,M]);
});
test("one swap with a changed label passes; text-only and title changes are not implied",()=>{
 const f=fx({links:(()=>{const l=base();l[2]={...L("g","fill"),text:"Budget G"};return l})(),spec:e=>e.links[keyOf(SRC)]=[{from:P("d"),to:P("g")}]});
 assert.equal(prepare(f.params).pairs[0].fields[0].swaps[0].text,"Budget G");
 refuse({links:(()=>{const l=base();l[0]={...l[0],text:"Renamed"};return l})(),spec:e=>e.links[keyOf(SRC)]=[{from:P("d"),to:P("g")}]},/Unlisted link change/);
 refuse({body:JSON.stringify({...rec(SRC,swapped()),head:{canonical:"https://livdar.com"+SRC,title:"Changed"}})},/Non-allowlisted model change/);
});
test("more than two swaps per page refused (spec and diff)",()=>{
 refuse({links:[L("e"),L("f"),L("g","fill")],spec:e=>e.links[keyOf(SRC)].push({from:P("d"),to:P("g")})},/1\.\.2/);
 refuse({links:[L("e"),L("f"),L("g","fill")]},/Unlisted link change/);
 // diffModel itself also caps swaps even if handed an over-long pair list.
 const b0=JSON.stringify(rec(SRC,base())),b3=JSON.stringify(rec(SRC,[L("e"),L("f"),L("g","fill")]));
 assert.throws(()=>diffModel(b0,b3,["model.links"],"k",{pairs:[...PAIRS,{from:P("d"),to:P("g")}],pagePath:SRC,inventory:new Set(pages),indexable:new Set(pages)}),/Too many link swaps/);
});
test("list length change refused",()=>{
 refuse({links:[...swapped(),L("g")]},/length changed/);
 refuse({links:swapped().slice(0,2)},/length changed/);
 refuse({links:null},/not an array/);
});
test("unsafe or foreign hrefs refused in the spec and in the export",()=>{
 const bad=["https://evil.example/en/x/","//evil.example/en/x/","/en/cost-of-living/e/?q=1","/en/cost-of-living/e/#x","/en/cost-of-living/../e/","/en/cost-of-living/./e/","/en/cost-of-living/e","/en/cost of/e/","/en/cost-of-living/e/\n","/en/%2e%2e/e/","javascript:alert(1)","en/cost-of-living/e/","/EN/cost-of-living/e/","/en/"];
 for(const h of bad){
  assert.equal(linkPath.test(h),false,h);
  refuse({spec:e=>e.links[keyOf(SRC)][0].to=h},/relative Atlas page path/);
  const l=swapped();l[0]={...l[0],href:h};refuse({links:l},/Unlisted link change/);
 }
});
test("cross-language, missing target, self-link and duplicate refused",()=>{
 refuse({spec:e=>e.links[keyOf(SRC)][0].to=DE},/crosses languages/);
 {const l=swapped();l[0]={...l[0],href:DE};refuse({links:l},/Unlisted link change/)}
 // A target not in the live+export inventory (diff-level check).
 {const l=swapped();l[0]={...l[0],href:P("zz")};refuse({links:l,spec:e=>e.links[keyOf(SRC)][0].to=P("zz")},/not an existing Atlas page/)}
 refuse({spec:e=>e.links[keyOf(SRC)][0].to=SRC},/self-link/);
 {const l=swapped();l[0]={...l[0],href:SRC};refuse({links:l,spec:e=>e.links[keyOf(SRC)][0].to=SRC},/self-link/)}
 // Spec cannot name the same target twice; export cannot swap to an href already on the page.
 refuse({spec:e=>e.links[keyOf(SRC)][1].to=P("e")},/Duplicate link swap/);
 {const l=base();l[0]=L("d");refuse({links:l,spec:e=>e.links[keyOf(SRC)]=[{from:P("b"),to:P("d")}]},/Duplicate link href/)}
});
test("target page being added or not live is refused (inventory is the live listing)",()=>{
 const f=fx({spec:e=>e.links[keyOf(SRC)][0].to=P("h")});const l=swapped();l[0]=L("h");
 f.params.exported[0].body=JSON.stringify(rec(SRC,l));f.params.exported.push({key:keyOf(P("h")),body:JSON.stringify(rec(P("h"),[]))});
 assert.throws(()=>prepare(f.params),/adds/);
 // Direct diff check: inventory without the target refuses even if the pair is listed.
 const b0=JSON.stringify(rec(SRC,base())),b1=JSON.stringify(rec(SRC,swapped()));
 assert.throws(()=>diffModel(b0,b1,["model.links"],"k",{pairs:PAIRS,pagePath:SRC,inventory:new Set([P("e")]),indexable:new Set(pages)}),/not an existing Atlas page/);
 assert.equal(diffModel(b0,b1,["model.links"],"k",{pairs:PAIRS,pagePath:SRC,inventory:new Set([P("e"),P("f")]),indexable:new Set(pages)}).length,1);
 assert.throws(()=>diffModel(b0,b1,["model.links"],"k",{pairs:PAIRS,pagePath:SRC,inventory:new Set(pages)}),/context required/);
 assert.throws(()=>diffModel(b0,b1,["model.links"],"k"),/context required/);
});
test("extra unlisted change, unapplied listed swap and swap on an unlisted page refused",()=>{
 refuse({spec:e=>e.links[keyOf(SRC)]=[PAIRS[0]]},/Unlisted link change/);
 refuse({links:(()=>{const l=base();l[0]=L("e");return l})()},/not applied exactly/);
 refuse({links:base(),spec:e=>e.links[keyOf(SRC)]=[{from:P("b"),to:P("e")}]},/exact reviewed scope/);
 // Pair listed in reverse position order still matches by value; swapped from/to does not.
 refuse({spec:e=>e.links[keyOf(SRC)]=[{from:P("e"),to:P("b")},PAIRS[1]]},/Unlisted link change/);
 // A page in upload without a links entry may not change links at all.
 const f=fx({spec:e=>{e.upload.push(keyOf(P("b")));e.fields.push("head.title")}});
 f.params.backups[keyOf(P("b"))]=JSON.stringify(rec(P("b"),[]));
 f.params.exported[1].body=JSON.stringify({...rec(P("b"),[L("c")]),head:{canonical:"https://livdar.com"+P("b"),title:"New"}});
 assert.throws(()=>prepare(f.params),/Link list length changed/);
});
test("link entry shape, relation fields and label safety enforced",()=>{
 const mod=fn=>{const l=swapped();fn(l);return l};
 refuse({links:mod(l=>l[0]={...l[0],rel:"nofollow"})},/shape changed/);
 refuse({links:mod(l=>{delete l[0].reason})},/shape changed/);
 refuse({links:mod(l=>l[0]={href:l[0].href,family:l[0].family,reason:l[0].reason,text:l[0].text})},/shape changed/);
 refuse({links:mod(l=>l[0].reason="fill")},/other than href\/text/);
 refuse({links:mod(l=>l[0].family="weather")},/other than href\/text/);
 refuse({links:mod(l=>l[0]="/en/cost-of-living/e/")},/shape changed/);
 for(const t of ["","   ","a<b","</a><script>x</script>","x‮y","x​y","a\nb","x".repeat(301),7,null])refuse({links:mod(l=>l[0].text=t)},/plain text/);
});
test("spec shape: links require model.links, keys within upload, exact {from,to}",()=>{
 const s=(m)=>{const e={baseVersion:old.version,upload:[keyOf(SRC)],delete:[],fields:["model.links"],links:{[keyOf(SRC)]:[{from:P("b"),to:P("e")}]}};m(e);return ()=>validateSpec(e)};
 assert.ok(s(()=>{})());
 assert.throws(s(e=>delete e.links),/Invalid link swap/);
 assert.throws(s(e=>e.links={}),/Invalid link swap/);
 assert.throws(s(e=>e.links=[]),/Invalid link swap/);
 assert.throws(s(e=>e.fields=["head.title"]),/require model.links/);
 assert.throws(s(e=>e.links[keyOf(P("b"))]=[{from:P("c"),to:P("e")}]),/not in the reviewed upload/);
 assert.throws(s(e=>e.links[keyOf(SRC)]=[]),/1\.\.2/);
 assert.throws(s(e=>e.links[keyOf(SRC)]={from:P("b"),to:P("e")}),/1\.\.2/);
 assert.throws(s(e=>e.links[keyOf(SRC)][0].text="x"),/exactly \{from,to\}/);
 assert.throws(s(e=>e.links[keyOf(SRC)][0].to=P("b")),/does not change/);
 assert.throws(s(e=>e.links[keyOf(SRC)].push({from:P("b"),to:P("f")})),/Duplicate link swap/);
 assert.throws(s(e=>e.links[keyOf(SRC)][0].from=7),/relative Atlas page path/);
});
test("maintenance refusals unchanged with model.links: additions, deletions, sitemap/manifest inventory, lastmod, hreflang",()=>{
 {const f=fx();f.params.expect.delete=[keyOf(P("b"))];assert.throws(()=>prepare(f.params),/Invalid maintenance scope/)}
 {const f=fx();f.params.exported.splice(pages.length-1,1);assert.throws(()=>prepare(f.params),/omits/)}
 {const f=fx();f.params.exported.pop();assert.throws(()=>prepare(f.params),/omits/)}
 {const f=fx();f.params.exportManifest={...f.params.exportManifest,sitemaps:["x"]};assert.throws(()=>prepare(f.params),/inventory/)}
 {const f=fx();f.params.exportManifest={...f.params.exportManifest,counts:{total:pages.length+1}};assert.throws(()=>prepare(f.params),/inventory/)}
 refuse({body:JSON.stringify({...rec(SRC,swapped()),lastmod:"2026-12-01"})},/Non-allowlisted/);
 refuse({body:JSON.stringify({...rec(SRC,swapped()),head:{canonical:"https://livdar.com"+SRC,title:"T "+SRC,hreflang:{de:"https://livdar.com"+DE}}})},/Non-allowlisted/);
 refuse({body:JSON.stringify({...rec(SRC,swapped()),model:{...rec(SRC,swapped()).model,alternates:[DE]}})},/Non-allowlisted/);
});
test("listing.complete must be exactly true",()=>{
 for(const c of [1,"true",{},[1]]){const f=fx();f.params.listing.complete=c;assert.throws(()=>prepare(f.params),/Incomplete bucket listing/,String(c))}
});

// QA follow-ups on #79.
test("release-wide swap cap: spec total above MAX_LINK_SWAPS_PER_RELEASE refused, at the cap passes validation",()=>{
 assert.equal(MAX_LINK_SWAPS_PER_RELEASE,30);
 const spec=n=>{const upload=[],links={};for(let i=0;i<Math.ceil(n/2);i++){const k=keyOf(P("s"+i));upload.push(k);links[k]=[{from:P("x"+i),to:P("y"+i)},{from:P("u"+i),to:P("v"+i)}].slice(0,Math.min(2,n-2*i))}
  return {baseVersion:old.version,upload,delete:[],fields:["model.links"],links}};
 assert.ok(validateSpec(spec(30)));
 assert.throws(()=>validateSpec(spec(31)),/per release exceed 30: 31/);
 assert.throws(()=>validateSpec(spec(1000)),/per release exceed 30/);
 // Under the cap a real two-page release still passes prepare.
 const f=fx({spec:e=>{e.upload.push(keyOf(P("b")));e.links[keyOf(P("b"))]=[{from:P("c"),to:P("d")}]}});
 f.params.backups[keyOf(P("b"))]=JSON.stringify(rec(P("b"),[L("c")]));
 f.params.listing.objects[keyOf(P("b"))]={etag:digest(f.params.backups[keyOf(P("b"))])};
 f.params.exported[1].body=JSON.stringify(rec(P("b"),[L("d")]));
 assert.equal(prepare(f.params).pairs.length,2);
});
test("eSIM: swaps on esim-flagged links and swaps to eSIM paths are refused",()=>{
 const E={href:P("b"),text:"Travel data for B",esim:true};
 const b0=JSON.stringify(rec(SRC,[E,L("c")])),b1=JSON.stringify(rec(SRC,[{...E,href:P("e")},L("c")]));
 const ctx={pairs:[{from:P("b"),to:P("e")}],pagePath:SRC,inventory:new Set(pages),indexable:new Set(pages)};
 assert.throws(()=>diffModel(b0,b1,["model.links"],"k",ctx),/eSIM-flagged/);
 // Same with esim:false (the flag is a carried-over key, whatever its value).
 assert.throws(()=>diffModel(JSON.stringify(rec(SRC,[{...E,esim:false},L("c")])),JSON.stringify(rec(SRC,[{...E,esim:false,href:P("e")},L("c")])),["model.links"],"k",ctx),/eSIM-flagged/);
 // Through prepare: the backup's link carries the flag.
 {const f=fx();const l=base();l[0]={...l[0],esim:true};const before=JSON.stringify(rec(SRC,l));f.params.backups[keyOf(SRC)]=before;f.params.listing.objects[keyOf(SRC)]={etag:digest(before)};
  const a=swapped();a[0]={...a[0],esim:true};f.params.exported[0].body=JSON.stringify(rec(SRC,a));assert.throws(()=>prepare(f.params),/eSIM-flagged/)}
 for(const t of ["/en/esim/japan/","/en/esims/x/"])refuse({spec:e=>e.links[keyOf(SRC)][0].to=t},/retired eSIM/);
 // Unflagged links elsewhere in the list are unaffected.
 const c0=JSON.stringify(rec(SRC,[L("b"),E])),c1=JSON.stringify(rec(SRC,[L("e"),E]));
 assert.equal(diffModel(c0,c1,["model.links"],"k",ctx).length,1);
});
test("targets must be indexable by the export's own data",()=>{
 const tgt=P("e");const only=fn=>(p,r)=>p===tgt?fn(r):r;
 const cases=[
  r=>({...r,head:{...r.head,robots:"noindex, follow"}}),
  r=>({...r,head:{...r.head,robots:{index:false,follow:true}}}),
  r=>({...r,robots:"none"}),
  r=>({...r,model:{...r.model,noindex:true}}),
  r=>({...r,head:{...r.head,canonical:"https://livdar.com"+P("b")}}),
  r=>({...r,head:{...r.head,canonical:"https://example.com"+tgt}}),
  r=>({...r,redirect:P("b")}),
  r=>({...r,model:{...r.model,redirectTo:P("b")}}),
  r=>({...r,status:301}),
  r=>({...r,kind:"redirect"}),
  r=>({...r,path:P("b")}),
 ];
 for(const c of cases)refuse({target:only(c)},/not an indexable Atlas page/);
 // Not listed in any exported sitemap.
 refuse({sitemap:pages.filter(p=>p!==tgt)},/not an indexable Atlas page/);
 // Unparseable target record.
 {const f=fx();const i=f.params.exported.findIndex(p=>p.key===keyOf(tgt));f.params.exported[i].body="{";f.params.listing.objects[keyOf(tgt)]={etag:digest("{")};assert.throws(()=>prepare(f.params),/not an indexable/)}
 // Positive: index,follow robots and hub kind are fine.
 assert.ok(prepare(fx({target:only(r=>({...r,kind:"hub",head:{...r.head,robots:"index, follow"}}))}).params));
 const locs=new Set(["https://livdar.com"+tgt]);
 assert.equal(isIndexableRecord(rec(tgt,[]),tgt,locs),true);
 assert.equal(isIndexableRecord(rec(tgt,[]),tgt,undefined),false);
 assert.equal(isIndexableRecord(null,tgt,locs),false);
});
test("live check is scoped to ul.atlas-links: new href present, old href absent there",()=>{
 const page=(list,extra="")=>'<header><a href="/en/cost-of-living/e/">nav</a></header><main>'+extra+'<a class="cta" href="/en/cost-of-living/f/">cta</a>'
  +(list===null?"":'<ul class="atlas-links">'+list.map(h=>'<li><a href="'+h+'">x</a></li>').join("")+"</ul>")+'<ul><li><a href="/en/cost-of-living/b/">other</a></li></ul></main>';
 const sw=[{from:P("b"),to:P("e")},{from:P("c"),to:P("f")}],after=[P("e"),P("f"),P("d")];
 assert.deepEqual(relatedLinkHrefs(page([P("e"),"https://livdar.com"+P("f"),P("d")])),[P("e"),P("f"),P("d")]);
 assert.equal(relatedLinksMatch(page([P("e"),P("f"),P("d")]),sw,after),true);
 assert.equal(relatedLinksMatch(page([P("e"),"https://livdar.com"+P("f"),P("d")]),sw,after),true);
 // New hrefs only in nav/CTA (old list still served) do not satisfy it.
 assert.equal(relatedLinksMatch(page([P("b"),P("c"),P("d")]),sw,after),false);
 // New present but old still present in the list.
 assert.equal(relatedLinksMatch(page([P("e"),P("f"),P("d"),P("b")]),sw,after),false);
 // Old href elsewhere on the page (outside the list) is fine.
 assert.equal(relatedLinksMatch(page([P("e"),P("f"),P("d")],'<a href="'+P("c")+'">body</a>'),sw,after),true);
 // Old href legitimately still in the reviewed list (another entry) is allowed.
 assert.equal(relatedLinksMatch(page([P("e"),P("f"),P("b")]),sw,[P("e"),P("f"),P("b")]),true);
 // Missing or duplicated container fails closed.
 assert.equal(relatedLinksMatch(page(null),sw,after),false);
 assert.equal(relatedLinkHrefs(page([P("e")])+'<ul class="x atlas-links"></ul>'),null);
 assert.equal(relatedLinksMatch('<ul class="atlas-links"><li><a href="'+P("e")+'">',sw,after),false);
 // Class list match, not substring.
 assert.equal(relatedLinkHrefs('<ul class="atlas-links-old"><li><a href="/en/x/">x</a></li></ul>'),null);
 // The uploader uses the scoped check, not a page-wide href set.
 const u=readFileSync(new URL("../cloudflare/upload-r2.mjs",import.meta.url),"utf8");
 assert.match(u,/relatedLinksMatch\(html,c\.swaps,after\)/);
 assert.doesNotMatch(u,/matchAll\(\/<a\\b/);
});
