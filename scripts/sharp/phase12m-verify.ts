import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {makeBible} from "../../src/features/sharp/adapters/bible";
import {parseReferences} from "../../src/features/sharp/engine/retrieval/references";
import {retrieveCatalogRange} from "../../src/features/sharp/engine/reasoning/catalogStudy";
import {THEOLOGICAL_RECORDS} from "../../src/features/sharp/data/theologicalStudies";
import {theologyAnswer,runPhase12MAudit,THEOLOGY_LABELS} from "../../src/features/sharp/engine/reasoning/theologicalInvestigation";
const audit=runPhase12MAudit();assert.equal(audit.total,291);assert.equal(audit.passed,audit.total,JSON.stringify(audit.reports));
const reports=[];
for(const edition of ["KJV","ASV","WEB","YLT"]){
 const bible=makeBible(JSON.parse(readFileSync("public/bibles/"+edition.toLowerCase()+".json","utf8")),edition);
 let queries=0,citations=0,withheld=0,assessments=0,links=0;
 const expectedById=new Map();
 for(const row of THEOLOGICAL_RECORDS){
  const expected=new Set(row.contexts.flatMap(ref=>{const verses=retrieveCatalogRange(bible,ref,parseReferences);assert.ok(verses,edition+" "+ref);return verses.map(v=>v.id);}));
  expectedById.set(row.id,expected);
  for(const [query,selected] of [["Theology "+row.kind+" "+row.id,row.candidates],["Theology "+row.kind+" "+row.title,row.candidates],...row.candidates.map(c=>["Theology assess "+row.id+"; "+c.id,[c]])] as const){
   const a=theologyAnswer(query as string,bible,parseReferences)!;
   assert.equal(a.theology.status,"indexed theological study",JSON.stringify({edition,query,missing:a.theology.missing}));
   assert.equal(a.theology.records.length,1);
   const r=a.theology.records[0];assert.equal(r.id,row.id);
   assert.deepEqual(new Set(a.citations.map(c=>c.id)),expected);assert.deepEqual(new Set(r.sourceIds),expected);
   assert.equal(a.citations.length,expected.size);
   assert.ok(a.citations.every(c=>c.translation===edition&&bible.validate(c)));
   assert.deepEqual(r.assessments.map(({id,text,status})=>({id,text,status})),selected);
   for(const c of r.assessments){assert.equal(c.label,THEOLOGY_LABELS[c.status]);assert.deepEqual(new Set(c.sourceIds),expected);assessments++;}
   queries++;citations+=a.citations.length;
  }
  for(const id of [[...expected][0],[...expected].at(-1)]){
   const incomplete={...bible,get:p=>bible.get(p).filter(v=>v.id!==id)};
   const a=theologyAnswer("Theology assess "+row.id+"; bounded",incomplete,parseReferences)!;
   assert.equal(a.theology.status,"context unavailable");assert.equal(a.theology.records.length,0);assert.equal(a.citations.length,0);withheld++;
  }
 }
 for(const row of THEOLOGICAL_RECORDS){
  for(const target of row.links){
   const a=theologyAnswer("Theology connect "+row.id+"; "+target,bible,parseReferences)!;
   assert.equal(a.theology.status,"indexed theological study",edition+" "+row.id+" "+target);
   const expected=new Set([...expectedById.get(row.id),...expectedById.get(target)]);
   assert.deepEqual(new Set(a.citations.map(c=>c.id)),expected);assert.deepEqual(new Set(a.theology.connection.sourceIds),expected);assert.ok(a.citations.every(c=>bible.validate(c)));
   // Verify withholding when either side loses a required verse.
   const removed=[...expectedById.get(target)][0];
   const incomplete={...bible,get:p=>bible.get(p).filter(v=>v.id!==removed)};
   const b=theologyAnswer("Theology connect "+row.id+"; "+target,incomplete,parseReferences)!;
   assert.equal(b.theology.status,"context unavailable");assert.equal(b.theology.connection,null);assert.equal(b.citations.length,0);withheld++;
   links++;citations+=a.citations.length;
  }
 }
 reports.push({edition,queries,citations,withheld,assessments,links});
}
console.log("PHASE12M_VERIFICATION "+JSON.stringify({structural:audit.passed,stages:audit.reports.map(r=>({stage:r.stage,passed:r.passed,total:r.total})),reports}));
