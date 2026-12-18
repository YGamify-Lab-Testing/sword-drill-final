import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {makeBible} from "../../src/features/sharp/adapters/bible";
import {parseReferences} from "../../src/features/sharp/engine/retrieval/references";
import {retrieveCatalogRange} from "../../src/features/sharp/engine/reasoning/catalogStudy";
import {DYNAMIC_RESEARCH_INDEX} from "../../src/features/sharp/data/dynamicResearchIndex";
import {DYNAMIC_BENCHMARK,DYNAMIC_COMPARISONS} from "../../src/features/sharp/data/dynamicResearchBenchmark";
import {dynamicResearchAnswer,runPhase12OAudit} from "../../src/features/sharp/engine/reasoning/dynamicResearch";
const audit=runPhase12OAudit();assert.equal(audit.total,438);assert.equal(audit.passed,audit.total,JSON.stringify(audit.reports));
const reports=[];
for(const edition of ["KJV","ASV","WEB","YLT"]){
 const bible=makeBible(JSON.parse(readFileSync("public/bibles/"+edition.toLowerCase()+".json","utf8")),edition);
 let exact=0,natural=0,comparisons=0,passages=0,withheld=0,citations=0;
 // Cache exact repository get results per parsed reference for this audit only.
 // Every distinct query is still retrieved through and validated by the real edition adapter.
 const cache=new Map();
 const cached={...bible,get:p=>{const k=JSON.stringify([p.book,p.chapter,p.verse,p.endChapter,p.endVerse]);if(!cache.has(k))cache.set(k,bible.get(p));return cache.get(k);}};
 const run=q=>{const a=dynamicResearchAnswer(q,cached,parseReferences)!;const r=a.dynamicResearch;assert.ok(["indexed research leads","requested Scripture only"].includes(r.status),JSON.stringify({edition,q,status:r.status,missing:r.missing}));
  assert.ok(a.citations.length>0);assert.ok(a.citations.every(c=>c.translation===edition&&bible.validate(c)));assert.equal(new Set(a.citations.map(c=>c.id)).size,a.citations.length);
  assert.deepEqual(new Set(r.ledger.map(v=>v.id)),new Set(a.citations.map(v=>v.id)));
  for(const v of r.ledger)assert.deepEqual(new Set(v.sectionKeys),new Set(r.sections.filter(s=>s.sourceIds.includes(v.id)).map(s=>s.key)));
  citations+=a.citations.length;return a;};
 for(const row of DYNAMIC_RESEARCH_INDEX){
  const a=run("Research study "+row.key),r=a.dynamicResearch;
  const expected=new Set(row.contexts.flatMap(ref=>{const v=retrieveCatalogRange(cached,ref,parseReferences);assert.ok(v,edition+" "+row.key+" "+ref);return v.map(x=>x.id);}));
  assert.equal(r.sections.length,1);assert.equal(r.sections[0].key,row.key);assert.deepEqual(new Set(a.citations.map(c=>c.id)),expected);exact++;
 }
 for(const [q,key] of DYNAMIC_BENCHMARK){
  const a=run("Research question "+q);assert.ok(a.dynamicResearch.sections.some(s=>s.key===key),JSON.stringify({edition,q,key,actual:a.dynamicResearch.sections.map(s=>s.key)}));natural++;
  for(const s of a.dynamicResearch.sections.filter(s=>s.domain!=="scripture"))assert.ok(DYNAMIC_RESEARCH_INDEX.some(r=>r.key===s.key));
 }
 for(const [q,left,right] of DYNAMIC_COMPARISONS){
  const a=run("Research question "+q),r=a.dynamicResearch;
  assert.equal(r.groups.length,2);assert.ok(r.groups[0].keys.includes(left),edition+" "+q+" left");assert.ok(r.groups[1].keys.includes(right),edition+" "+q+" right");comparisons++;
 }
 for(const [q,expected] of [["Romans 12:2",["Romans 12:2"]],["Romans 12:1-3",["Romans 12:1","Romans 12:2","Romans 12:3"]],["context of Romans 12:2",["Romans 12:1","Romans 12:2","Romans 12:3","Romans 12:4"]],["Rom 12:2",["Romans 12:2"]]]){
  const a=run("Research question "+q);assert.equal(a.dynamicResearch.status,"requested Scripture only");assert.deepEqual(a.citations.map(c=>c.reference),expected);assert.equal(a.dynamicResearch.sections[0].observations.length,0);passages++;
 }
 for(const q of ["Research question John 999:999","Research question Hezekiah 1:1","Research question John 1:1 and Hezekiah 1:1","Research question compare Sabbath versus unknown unicorns","Research question no invisible unicorn teleportation","Research study theology:invented","Research question compare Sabbath versus","Research question John 1:1-2:2"]){
  const a=dynamicResearchAnswer(q,cached,parseReferences)!;assert.equal(a.citations.length,0,edition+" "+q);assert.equal(a.dynamicResearch.sections.length,0);withheld++;
 }
 for(const [q] of DYNAMIC_BENCHMARK.slice(0,12)){
  const a=dynamicResearchAnswer("Research question "+q,cached,parseReferences)!;const removed=a.citations[0].id;
  const incomplete={...cached,get:p=>cached.get(p).filter(v=>v.id!==removed)};
  const b=dynamicResearchAnswer("Research question "+q,incomplete,parseReferences)!;
  assert.equal(b.dynamicResearch.status,"context unavailable",edition+" "+q);assert.equal(b.citations.length,0);assert.equal(b.dynamicResearch.ledger.length,0);withheld++;
 }
 reports.push({edition,exact,natural,comparisons,passages,withheld,citations,distinctReferenceLookups:cache.size});
}
console.log("PHASE12O_VERIFICATION "+JSON.stringify({structural:audit.passed,stages:audit.reports.map(r=>({stage:r.stage,passed:r.passed,total:r.total})),reports}));
