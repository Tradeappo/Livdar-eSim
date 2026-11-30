import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateDecision, requireExpansion } from '../scripts/atlas/private-publication-gate.mjs';
const now = Date.parse('2026-11-30T18:00:00Z');
const at = '2026-11-30T17:00:00Z';
const req = {kind:'cohort',id:'cohort-005',pages:100,sourceCommit:'a'.repeat(40),baseVersion:'20261130T145536Z'};
const go = {verdict:'GO',holds:[],stops:[],generatedAt:at,measurementAt:at,searchWindow:{end:'2026-11-28'},proposed:{cohort:req.id,pages:req.pages,sourceCommit:req.sourceCommit,baseVersion:req.baseVersion,checkedAt:at}};
test('only fresh exact GO authorizes expansion',()=>{
  assert.equal(validateDecision(go,req,now),true);
  for(const verdict of ['HOLD','STOP',undefined]) assert.throws(()=>validateDecision({...go,verdict},req,now));
  assert.throws(()=>validateDecision({...go,holds:['pending']},req,now));
  assert.throws(()=>validateDecision({...go,stops:['failure']},req,now));
  for(const field of ['generatedAt','measurementAt']) for(const value of [undefined,'2026-11-01','2026-12-01']) assert.throws(()=>validateDecision({...go,[field]:value},req,now));
  assert.throws(()=>validateDecision({...go,proposed:{...go.proposed,checkedAt:'2026-11-01'}},req,now));
  assert.throws(()=>validateDecision({...go,searchWindow:{end:'2026-11-01'}},req,now));
  for(const [field,value] of Object.entries({id:'cohort-006',pages:99,sourceCommit:'b'.repeat(40),baseVersion:'20261130T145537Z',kind:'registry'})) assert.throws(()=>validateDecision(go,{...req,[field]:value},now));
});
test('registry needs its own exact proposal',()=>{
  const r={...req,kind:'registry',id:'lot-001'};
  const d={...go,proposed:{...go.proposed,kind:'registry',lot:r.id}};
  assert.equal(validateDecision(d,r,now),true);
  assert.throws(()=>validateDecision(go,r,now));
});
test('private read denied, HOLD, dirty checkout and stale version all fail closed',async()=>{
  const d={readReport:async()=>go,readVersion:async()=>req.baseVersion,readCommit:()=>req.sourceCommit,readStatus:()=>'',now:()=>now};
  assert.equal(await requireExpansion(req,d),true);
  await assert.rejects(requireExpansion(req,{...d,readReport:async()=>{throw Error('denied')}}),/private decision unavailable/);
  await assert.rejects(requireExpansion(req,{...d,readReport:async()=>({...go,verdict:'HOLD'}),readVersion:async()=>{throw Error('must not fetch')}}),/GO required/);
  await assert.rejects(requireExpansion(req,{...d,readStatus:()=> 'dirty'}),/clean reviewed checkout/);
  await assert.rejects(requireExpansion(req,{...d,readVersion:async()=>null}),/exact release/);
});
test('both CLI expansion guards precede writes; retirement and live measurement are not gated',()=>{
  const c=readFileSync(new URL('../scripts/atlas/cohort-publish.mjs',import.meta.url),'utf8');
  const r=readFileSync(new URL('../scripts/atlas/registry.mjs',import.meta.url),'utf8');
  assert.match(c,/if \(to === 'published'\) await requireExpansion/);
  assert.ok(c.indexOf('await requireExpansion')<c.indexOf('written = writeEntries'));
  assert.ok(r.indexOf('await requireExpansion')<r.indexOf("setState(reg, key, 'published'"));
  assert.match(r,/e\.lot !== lot\.id/);
});
