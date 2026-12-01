// Fail-closed check of a Worker version before atlas-worker-release.yml moves traffic to it.
//
// The upload job tags every version it creates with
//   tag      = first 12 hex characters of the commit
//   message  = "commit <40-hex sha> bundle <first 16 hex of the worker.js sha256>"
// A promote is accepted only when `wrangler versions view <id> --json` returns that same id
// for the livdar-atlas Worker AND both annotations equal the expected commit and bundle
// digest exactly. A rollback must name an existing version; if the operator also passes the
// expected commit/digest they are enforced the same way.
//
//   node cloudflare/version-check.mjs <mode> <version-json-file>
//   env: VERSION_ID, EXPECTED_COMMIT, EXPECTED_BUNDLE_SHA256
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";

const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const SHA=/^[0-9a-f]{40}$/;
const DIGEST=/^[0-9a-f]{64}$/;

export const expectedAnnotations=(commit,digest)=>({
 tag:commit.slice(0,12),
 message:`commit ${commit} bundle ${digest.slice(0,16)}`,
});

export function checkVersion({mode,versionId,expectedCommit="",expectedDigest="",raw}){
 if(mode!=="promote"&&mode!=="rollback")throw Error(`unsupported mode ${JSON.stringify(mode)}`);
 if(!UUID.test(versionId||""))throw Error("version_id must be a Worker version UUID");
 const pinned=Boolean(expectedCommit||expectedDigest);
 if(mode==="promote"&&!pinned)throw Error("promote requires expected_commit and expected_bundle_sha256");
 if(pinned){
  if(!SHA.test(expectedCommit))throw Error("expected_commit must be a full 40-character lowercase commit sha");
  if(!DIGEST.test(expectedDigest))throw Error("expected_bundle_sha256 must be a 64-character lowercase sha256");
 }
 let v;
 try{v=JSON.parse(raw)}catch{throw Error("version lookup did not return JSON")}
 if(!v||typeof v!=="object"||Array.isArray(v))throw Error("version lookup returned no version object");
 if(v.id!==versionId)throw Error("version lookup returned a different version id");
 if(!pinned)return {versionId,verified:"exists"};
 const want=expectedAnnotations(expectedCommit,expectedDigest);
 const a=v.annotations&&typeof v.annotations==="object"?v.annotations:{};
 if(a["workers/tag"]!==want.tag)throw Error(`version tag ${JSON.stringify(a["workers/tag"]??null)} does not match expected ${want.tag}`);
 if(a["workers/message"]!==want.message)throw Error("version message does not match the expected commit and bundle digest");
 return {versionId,verified:"annotations",commit:expectedCommit,digest:expectedDigest};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
 const [mode,file]=process.argv.slice(2);
 try{
  const r=checkVersion({mode,versionId:process.env.VERSION_ID,expectedCommit:process.env.EXPECTED_COMMIT||"",expectedDigest:process.env.EXPECTED_BUNDLE_SHA256||"",raw:readFileSync(file,"utf8")});
  console.log(`version ${r.versionId} verified (${r.verified})`);
 }catch(e){console.error(`Refused: ${e.message}`);process.exit(1)}
}
