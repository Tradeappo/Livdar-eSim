// R2 write-boundary release classification. Binds the R2 release path to the same private
// expansion decision as the registry and cohort CLIs (scripts/atlas/private-publication-gate.mjs).
//
//   maintenance  existing objects only: no page/sitemap key added or removed, unchanged
//                manifest inventory, empty delete list. Allowed under HOLD (no GO needed);
//                maintenance-core.prepare() still enforces the exact field allowlist.
//   expansion    any new page or sitemap object, or a larger manifest page count. Requires the
//                authoritative private GO for an explicit {kind,id} proposal with the exact
//                number of new pages; missing, stale, HOLD, STOP or malformed -> refused.
//   deletion     any removed object or non-empty delete list. Never released here: retirement
//                stays on the existing registry retire path (atlas-publish action=retire).
//   mixed        additions and deletions together. Always refused.
//
// A GO is necessary, not sufficient: the current uploader (cloudflare/upload-r2.mjs) is
// maintenance-only and prepare() still refuses additions after authorization. Any future
// expansion uploader must call authorizeRelease() before its first write.
import {requireExpansion as defaultRequireExpansion} from "../scripts/atlas/private-publication-gate.mjs";

const PAGE=/^atlas\/pages\/.+\/model\.json$/;
const SITEMAP=/^atlas\/sitemaps\/[^/]+$/;
const served=k=>PAGE.test(k)||SITEMAP.test(k);
const total=m=>m?.counts?.total;

export function classifyRelease({listing,exported,previousManifest,exportManifest,expect}){
 if(!listing?.complete||!listing.objects||typeof listing.objects!=="object")throw Error("Release refused: incomplete bucket listing");
 if(!Array.isArray(exported)||exported.some(p=>typeof p?.key!=="string"))throw Error("Release refused: malformed export");
 let old;try{old=typeof previousManifest==="string"?JSON.parse(previousManifest):previousManifest}catch{old=null}
 const before=total(old),after=total(exportManifest);
 if(!Number.isSafeInteger(before)||!Number.isSafeInteger(after)||before<0||after<0)throw Error("Release refused: manifest page counts missing or malformed");
 const live=Object.keys(listing.objects).filter(served);
 const exportedKeys=new Set(exported.map(p=>p.key));
 const added=[...exportedKeys].filter(k=>!Object.hasOwn(listing.objects,k)).sort();
 const removed=live.filter(k=>!exportedKeys.has(k)).sort();
 const declaredDeletes=Array.isArray(expect?.delete)?expect.delete:(expect&&Object.hasOwn(expect,"delete")?["<malformed>"]:[]);
 const addedPages=added.filter(k=>PAGE.test(k)).length;
 const grows=addedPages>0||added.length>0||after>before;
 const shrinks=removed.length>0||declaredDeletes.length>0||after<before;
 const kind=grows&&shrinks?"mixed":grows?"expansion":shrinks?"deletion":"maintenance";
 return {kind,added,removed,addedPages:Math.max(addedPages,after-before),countBefore:before,countAfter:after};
}

// deps.requireExpansion is injectable for tests only; production uses the #77 private gate.
export async function authorizeRelease(classification,{proposal,requireExpansion=defaultRequireExpansion,gateDeps}={}){
 const c=classification;
 if(c?.kind==="maintenance")return {kind:"maintenance",go:false};
 if(c?.kind==="deletion")throw Error("Release refused: deletions are not released through R2 maintenance; use the registry retire path");
 if(c?.kind!=="expansion")throw Error("Release refused: mixed or unknown release kind");
 if(!proposal||!["cohort","registry"].includes(proposal.kind)||typeof proposal.id!=="string"||!proposal.id)
  throw Error("Atlas expansion refused: explicit cohort/registry proposal required");
 await requireExpansion({kind:proposal.kind,id:proposal.id,pages:c.addedPages},gateDeps);
 return {kind:"expansion",go:true};
}
