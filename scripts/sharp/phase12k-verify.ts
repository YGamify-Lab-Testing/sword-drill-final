import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {makeBible} from "../../src/features/sharp/adapters/bible";
import {parseReferences} from "../../src/features/sharp/engine/retrieval/references";
import {INTERTEXT_RECORDS} from "../../src/features/sharp/data/intertextStudies";
import {intertextAnswer,runPhase12KAudit,INTERTEXT_CLASSES} from "../../src/features/sharp/engine/reasoning/intertextInvestigation";
import {retrieveCatalogRange} from "../../src/features/sharp/engine/reasoning/catalogStudy";
const audit=runPhase12KAudit();assert.equal(audit.total,280);assert.equal(audit.passed,audit.total,JSON.stringify(audit.reports));
const reports=[];
for(const edition of ["KJV","ASV","WEB","YLT"]){
 const bible=makeBible(JSON.parse(readFileSync("public/bibles/"+edition.toLowerCase()+".json","utf8")),edition);
 let queries=0,citations=0,withheld=0;
 const expectedIds=refs=>new Set(refs.flatMap(ref=>{const verses=retrieveCatalogRange(bible,ref,parseReferences);assert.ok(verses,edition+" "+ref);return verses.map(v=>v.id);}));
 for(const row of INTERTEXT_RECORDS){
  const source=expectedIds(row.sourceContext),target=expectedIds(row.targetContext),expected=new Set([...source,...target]);
  for(const q of ["Intertext "+row.kind+" "+row.id,"Intertext compare "+row.source+"; "+row.target,"Intertext evidence "+row.id]){
   const r=intertextAnswer(q,bible,parseReferences);
   assert.equal(r.intertext.status,"indexed intertextual study",JSON.stringify({edition,q,missing:r.intertext.missing}));
   assert.equal(r.intertext.records.length,1);const item=r.intertext.records[0];assert.equal(item.id,row.id);assert.equal(item.evidenceLabel,INTERTEXT_CLASSES[row.evidence]);
   assert.ok(r.citations.some(c=>c.reference===row.source)&&r.citations.some(c=>c.reference===row.target));
   assert.ok(r.citations.every(c=>c.translation===edition&&bible.validate(c)));
   assert.equal(r.citations.length,expected.size);assert.deepEqual(new Set(r.citations.map(c=>c.id)),expected);
   assert.deepEqual(new Set(item.sourceIds),source);assert.deepEqual(new Set(item.targetIds),target);
   queries++;citations+=r.citations.length;
  }
  for(const anchor of [row.source,row.target]){
   const incomplete={...bible,get:p=>bible.get(p).filter(v=>v.reference!==anchor)};
   const r=intertextAnswer("Intertext "+row.kind+" "+row.id,incomplete,parseReferences);
   assert.equal(r.intertext.status,"context unavailable");assert.equal(r.intertext.records.length,0);assert.equal(r.citations.length,0);withheld++;
  }
 }
 const multi=intertextAnswer("Intertext allusion Mark 14:62",bible,parseReferences);
 assert.equal(multi.intertext.records.length,2);assert.equal(multi.intertext.status,"indexed intertextual study");assert.equal(new Set(multi.citations.map(v=>v.id)).size,multi.citations.length);assert.ok(multi.citations.every(c=>bible.validate(c)&&c.translation===edition));queries++;citations+=multi.citations.length;
 reports.push({edition,queries,citations,withheld});
}
console.log("PHASE12K_VERIFICATION "+JSON.stringify({structural:audit.passed,stages:audit.reports.map(r=>({stage:r.stage,passed:r.passed,total:r.total})),reports}));
