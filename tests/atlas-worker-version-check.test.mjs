import test from "node:test";
import assert from "node:assert/strict";
import {checkVersion,expectedAnnotations} from "../cloudflare/version-check.mjs";

const id="0123abcd-4567-89ab-cdef-0123456789ab";
const commit="b87532e0123456789abcdef0123456789abcdef0";
const digest="a".repeat(64);
const raw=(over={})=>JSON.stringify({id,number:7,annotations:{"workers/tag":expectedAnnotations(commit,digest).tag,"workers/message":expectedAnnotations(commit,digest).message},...over});

test("annotations follow the upload job format",()=>{
 assert.deepEqual(expectedAnnotations(commit,digest),{tag:commit.slice(0,12),message:`commit ${commit} bundle ${"a".repeat(16)}`});
});

test("promote accepts the exact uploaded version",()=>{
 assert.equal(checkVersion({mode:"promote",versionId:id,expectedCommit:commit,expectedDigest:digest,raw:raw()}).verified,"annotations");
});

test("promote fails closed",()=>{
 const base={mode:"promote",versionId:id,expectedCommit:commit,expectedDigest:digest};
 assert.throws(()=>checkVersion({...base,expectedCommit:"",expectedDigest:"",raw:raw()}),/requires expected_commit/);
 assert.throws(()=>checkVersion({...base,expectedCommit:commit.slice(0,12),raw:raw()}),/40-character/);
 assert.throws(()=>checkVersion({...base,expectedDigest:"A".repeat(64),raw:raw()}),/64-character/);
 assert.throws(()=>checkVersion({...base,versionId:"latest",raw:raw()}),/UUID/);
 assert.throws(()=>checkVersion({...base,raw:""}),/JSON/);
 assert.throws(()=>checkVersion({...base,raw:"null"}),/no version object/);
 assert.throws(()=>checkVersion({...base,raw:raw({id:"ffffffff-4567-89ab-cdef-0123456789ab"})}),/different version id/);
 assert.throws(()=>checkVersion({...base,raw:raw({annotations:undefined})}),/tag/);
 assert.throws(()=>checkVersion({...base,raw:raw({annotations:{"workers/tag":commit.slice(0,12)}})}),/message/);
 assert.throws(()=>checkVersion({...base,expectedDigest:"b".repeat(64),raw:raw()}),/message/);
 assert.throws(()=>checkVersion({...base,expectedCommit:"c".repeat(40),raw:raw()}),/tag/);
});

test("rollback needs an existing version; pinned annotations are enforced when given",()=>{
 assert.equal(checkVersion({mode:"rollback",versionId:id,raw:JSON.stringify({id})}).verified,"exists");
 assert.throws(()=>checkVersion({mode:"rollback",versionId:id,raw:JSON.stringify({id:"x"})}),/different version id/);
 assert.throws(()=>checkVersion({mode:"rollback",versionId:id,expectedCommit:commit,expectedDigest:"",raw:raw()}),/64-character/);
 assert.throws(()=>checkVersion({mode:"rollback",versionId:id,expectedCommit:"d".repeat(40),expectedDigest:digest,raw:raw()}),/tag/);
});

test("other modes are refused",()=>{
 assert.throws(()=>checkVersion({mode:"upload",versionId:id,raw:raw()}),/unsupported mode/);
});
