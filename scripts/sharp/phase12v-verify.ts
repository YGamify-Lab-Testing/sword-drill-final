import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {makeBible} from "../../src/features/sharp/adapters/bible";
import {parseReferences} from "../../src/features/sharp/engine/retrieval/references";
import {integratedAnswer} from "../../src/features/sharp/engine/reasoning/integratedAnswer";
import {SOURCE_FIXTURE,REVIEW_FIXTURE} from "../../src/features/sharp/engine/reasoning/theologicalSourceReview";
import {SCHOLARLY_REGISTRY,EVIDENCE_KINDS,discoverRegistrySource,refreshScholarlyDOI,normalizeScholarlyRecord,emptyScholarlyPack,approveScholarlyAnnotation,scholarlyPackView,scholarlyComparison,rollbackScholarlyPack,reconcileScholarlyMetadata,withdrawScholarlyAnnotation,importScholarlyDrafts,lookupScholarlyEvidence,auditScholarlyPack,runScholarlyAudit} from "../../src/features/sharp/engine/reasoning/scholarlyLearning";
async function main(){
 const today="2026-12-18",audit=runScholarlyAudit();assert.equal(audit.total,89);assert.equal(audit.passed,audit.total,JSON.stringify(audit.reports));
 let networkChecks=0;
 for(const s of SCHOLARLY_REGISTRY){
  const a=await discoverRegistrySource(s.id,{today,since:"2026-11-01",fetcher:async (url,opts)=>{const u=new URL(url);assert.equal(u.origin,"https://api.crossref.org");assert.equal(u.pathname,"/works");assert.equal(u.searchParams.get("filter"),"issn:"+s.issn+",from-index-date:2026-11-01,until-index-date:2026-12-18");assert.equal(u.searchParams.get("rows"),"20");assert.equal(opts.credentials,"omit");assert.equal(opts.redirect,"error");assert.ok(!u.searchParams.get("select")!.includes("abstract"));return {ok:true,text:async()=>JSON.stringify({message:{"total-results":22,items:[{...SOURCE_FIXTURE.message.items[0],ISSN:[s.issn]}, {...SOURCE_FIXTURE.message.items[1],ISSN:["0000-0000"]}]}})} as Response;}});
  assert.equal(a.candidates.length,1);assert.equal(a.limited,true);networkChecks++;
 }
 const c=await refreshScholarlyDOI("10.99999/example-a",{today,fetcher:async(url,opts)=>{const u=new URL(url);assert.equal(u.origin,"https://api.crossref.org");assert.equal(decodeURIComponent(u.pathname),"/works/10.99999/example-a");assert.equal(opts.redirect,"error");return {ok:true,text:async()=>JSON.stringify({message:SOURCE_FIXTURE.message.items[0]})} as Response;}});
 assert.equal(c.doi,"10.99999/example-a");networkChecks++;
 await assert.rejects(refreshScholarlyDOI("https://example.com",{today,fetcher:async()=>{throw Error("should not fetch");}}));networkChecks++;
 await assert.rejects(refreshScholarlyDOI(c.doi,{today,fetcher:async()=>({ok:true,text:async()=>JSON.stringify({message:SOURCE_FIXTURE.message.items[1]})} as Response)}));networkChecks++;
 await assert.rejects(discoverRegistrySource("jbl",{today,fetcher:async()=>({ok:false,status:429} as Response)}));networkChecks++;
 const reports=[];
 for(const edition of ["KJV","ASV","WEB","YLT"]){
  const bible=makeBible(JSON.parse(readFileSync("public/bibles/"+edition.toLowerCase()+".json","utf8")),edition);
  const cache=new Map(),cached={...bible,get:p=>{const k=JSON.stringify([p.book,p.chapter,p.verse,p.endChapter,p.endVerse]);if(!cache.has(k))cache.set(k,bible.get(p));return cache.get(k);}};
  const other=normalizeScholarlyRecord(SOURCE_FIXTURE.message.items[1],today)!;
  const details={rights:"original-paraphrase",rightsNote:"Synthetic test paraphrase.",evidenceKind:"literary-context",evidenceNote:"Synthetic test rationale.",attested:true};
  let approvals=0,lookups=0,withheld=0,comparisons=0,citations=0,rollbacks=0;
  const before=integratedAnswer("Answer John 1:1",cached,parseReferences);
  for(const kind of EVIDENCE_KINDS){
   const pack=approveScholarlyAnnotation(emptyScholarlyPack(),c,REVIEW_FIXTURE,{...details,evidenceKind:kind},cached,parseReferences,today);approvals++;
   const a=lookupScholarlyEvidence(pack,"John 1:1",cached,parseReferences,today);
   assert.equal(a.notes.length,1);assert.equal(a.notes[0].evidenceKind,kind);assert.equal(a.citations.length,2);assert.ok(a.citations.every(v=>v.translation===edition&&bible.validate(v)));citations+=a.citations.length;lookups++;
   assert.equal(auditScholarlyPack(pack,cached,parseReferences,today).eligible,1);
   assert.equal(importScholarlyDrafts(JSON.stringify(pack))[0].status,"unapproved imported draft");
   assert.equal(lookupScholarlyEvidence(pack,"Romans 12:2",cached,parseReferences,today).notes.length,0);withheld++;
   const p2=approveScholarlyAnnotation(pack,other,{...REVIEW_FIXTURE,method:"canonical"},details,cached,parseReferences,today);approvals++;
   const [left,right]=scholarlyPackView(p2).active;assert.equal(scholarlyComparison(left,right).shared!.length,2);comparisons++;
   const rolled=rollbackScholarlyPack(p2,1,today);assert.equal(scholarlyPackView(rolled).active.length,1);rollbacks++;
   const held=reconcileScholarlyMetadata(p2,{...c,updateNotice:true},today);assert.equal(scholarlyPackView(held).active.length,1);
   assert.equal(scholarlyPackView(rollbackScholarlyPack(held,1,today)).active.length,0);rollbacks++;
   assert.equal(lookupScholarlyEvidence(rollbackScholarlyPack(held,1,today),"John 1:1",cached,parseReferences,today).notes.length,0);withheld++;
   const broken={...cached,get:p=>cached.get(p).filter(v=>v.reference!=="John 1:14")};
   assert.equal(auditScholarlyPack(pack,broken,parseReferences,today).withheld,1);withheld++;
   const w=withdrawScholarlyAnnotation(pack,left.key,today);assert.equal(scholarlyPackView(w).active.length,0);
   assert.deepEqual(integratedAnswer("Answer John 1:1",cached,parseReferences),before,"Knowledge layer must not change Scripture answer");
  }
  reports.push({edition,approvals,lookups,withheld,comparisons,citations,rollbacks,baselineUnchanged:true});
 }
 console.log("PHASE12V_VERIFICATION "+JSON.stringify({structural:audit.passed,networkContractTests:networkChecks,registry:SCHOLARLY_REGISTRY.length,stages:audit.reports.map(s=>({stage:s.stage,passed:s.passed,total:s.total})),reports}));
}
main().catch(e=>{console.error(e);process.exitCode=1;});
