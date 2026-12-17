import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {makeBible} from "../../src/features/sharp/adapters/bible";
import {parseReferences} from "../../src/features/sharp/engine/retrieval/references";
import {HERMENEUTIC_RECORDS} from "../../src/features/sharp/data/hermeneuticStudies";
import {hermeneuticAnswer,runPhase12LAudit,HERMENEUTIC_STATUS} from "../../src/features/sharp/engine/reasoning/hermeneuticInvestigation";
import {retrieveCatalogRange} from "../../src/features/sharp/engine/reasoning/catalogStudy";
const audit=runPhase12LAudit();assert.equal(audit.total,294);assert.equal(audit.passed,audit.total,JSON.stringify(audit.reports));
const reports=[];
for(const edition of ["KJV","ASV","WEB","YLT"]){
 const bible=makeBible(JSON.parse(readFileSync("public/bibles/"+edition.toLowerCase()+".json","utf8")),edition);
 let queries=0,citations=0,withheld=0,assessments=0;
 for(const row of HERMENEUTIC_RECORDS){
  const expected=new Set(row.contexts.flatMap(ref=>{const verses=retrieveCatalogRange(bible,ref,parseReferences);assert.ok(verses,edition+" "+ref);return verses.map(v=>v.id);}));
  for(const [query,selected] of [["Hermeneutic "+row.kind+" "+row.id,row.candidates],["Hermeneutic "+row.kind+" "+row.anchor,row.candidates],...row.candidates.map(c=>["Hermeneutic assess "+row.id+"; "+c.id,[c]])]){
   const r=hermeneuticAnswer(query,bible,parseReferences);assert.equal(r.hermeneutic.status,"indexed hermeneutical study",JSON.stringify({edition,query,missing:r.hermeneutic.missing}));
   assert.equal(r.hermeneutic.records.length,1);const item=r.hermeneutic.records[0];assert.equal(item.id,row.id);
   assert.ok(r.citations.some(c=>c.reference===row.anchor));assert.ok(r.citations.every(c=>c.translation===edition&&bible.validate(c)));
   assert.equal(r.citations.length,expected.size);assert.deepEqual(new Set(r.citations.map(c=>c.id)),expected);assert.deepEqual(new Set(item.sourceIds),expected);
   assert.deepEqual(item.assessments.map(({id,text,status})=>({id,text,status})),selected);
   for(const c of item.assessments){assert.equal(c.label,HERMENEUTIC_STATUS[c.status]);assert.deepEqual(new Set(c.sourceIds),expected);assessments++;}
   queries++;citations+=r.citations.length;
  }
  const another=[...expected].find(id=>id!==edition+":"+row.anchor);assert.ok(another);
  for(const removed of [edition+":"+row.anchor,another]){
   const incomplete={...bible,get:p=>bible.get(p).filter(v=>v.id!==removed)};
   const r=hermeneuticAnswer("Hermeneutic assess "+row.id+"; bounded",incomplete,parseReferences);
   assert.equal(r.hermeneutic.status,"context unavailable");assert.equal(r.hermeneutic.records.length,0);assert.equal(r.citations.length,0);withheld++;
  }
 }
 reports.push({edition,queries,citations,withheld,assessments});
}
console.log("PHASE12L_VERIFICATION "+JSON.stringify({structural:audit.passed,stages:audit.reports.map(r=>({stage:r.stage,passed:r.passed,total:r.total})),reports}));
