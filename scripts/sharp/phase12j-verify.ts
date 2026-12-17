import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {makeBible} from "../../src/features/sharp/adapters/bible";
import {parseReferences} from "../../src/features/sharp/engine/retrieval/references";
import {DISCOURSE_RECORDS} from "../../src/features/sharp/data/discourseStudies";
import {discourseAnswer,runPhase12JAudit} from "../../src/features/sharp/engine/reasoning/discourseInvestigation";
import {retrieveCatalogRange} from "../../src/features/sharp/engine/reasoning/catalogStudy";
const audit=runPhase12JAudit();assert.equal(audit.total,122);assert.equal(audit.passed,audit.total,JSON.stringify(audit.reports));
const reports=[];
for(const edition of ["KJV","ASV","WEB","YLT"]){
 const bible=makeBible(JSON.parse(readFileSync("public/bibles/"+edition.toLowerCase()+".json","utf8")),edition);
 let queries=0,citations=0,withheld=0;
 for(const row of DISCOURSE_RECORDS){
  const expected=new Set(row.contexts.flatMap(ref=>{const verses=retrieveCatalogRange(bible,ref,parseReferences);assert.ok(verses,edition+" "+ref);return verses.map(v=>v.id);}));
  for(const selector of [row.id,row.anchor]){
   const q="Discourse "+row.kind+" "+selector;
   const r=discourseAnswer(q,bible,parseReferences);
   assert.equal(r.discourse.status,"indexed discourse study",JSON.stringify({edition,q,missing:r.discourse.missing}));
   assert.equal(r.discourse.records[0].id,row.id);assert.ok(r.citations.some(c=>c.reference===row.anchor));
   assert.ok(r.citations.every(c=>c.translation===edition&&bible.validate(c)));
   assert.equal(r.citations.length,expected.size);assert.deepEqual(new Set(r.citations.map(c=>c.id)),expected);
   queries++;citations+=r.citations.length;
  }
  const anchor=row.anchor;const incomplete={...bible,get:p=>bible.get(p).filter(v=>v.reference!==anchor)};
  const r=discourseAnswer("Discourse "+row.kind+" "+row.id,incomplete,parseReferences);
  assert.equal(r.discourse.status,"context unavailable");assert.equal(r.discourse.records.length,0);assert.equal(r.citations.length,0);withheld++;
 }
 reports.push({edition,queries,citations,withheld});
}
console.log("PHASE12J_VERIFICATION "+JSON.stringify({structural:audit.passed,stages:audit.reports.map(r=>({stage:r.stage,passed:r.passed,total:r.total})),reports}));
