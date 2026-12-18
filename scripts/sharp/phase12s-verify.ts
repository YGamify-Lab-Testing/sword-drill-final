import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {makeBible} from "../../src/features/sharp/adapters/bible";
import {parseReferences} from "../../src/features/sharp/engine/retrieval/references";
import {retrieveCatalogRange} from "../../src/features/sharp/engine/reasoning/catalogStudy";
import {DYNAMIC_RESEARCH_INDEX} from "../../src/features/sharp/data/dynamicResearchIndex";
import {DYNAMIC_BENCHMARK,DYNAMIC_COMPARISONS} from "../../src/features/sharp/data/dynamicResearchBenchmark";
import {RESEARCH_DOSSIERS} from "../../src/features/sharp/data/researchDossiers";
import {SCRIPTURAL_ARGUMENTS} from "../../src/features/sharp/data/scripturalArguments";
import {adaptiveAnswer,createAdaptiveSession,runPhase12SAudit} from "../../src/features/sharp/engine/reasoning/adaptiveResearch";
const audit=runPhase12SAudit();assert.equal(audit.total,706);assert.equal(audit.passed,audit.total,JSON.stringify(audit.reports));
const reports=[];
for(const edition of ["KJV","ASV","WEB","YLT"]){
 const bible=makeBible(JSON.parse(readFileSync("public/bibles/"+edition.toLowerCase()+".json","utf8")),edition);
 const cache=new Map(),cached={...bible,get:p=>{const k=JSON.stringify([p.book,p.chapter,p.verse,p.endChapter,p.endVerse]);if(!cache.has(k))cache.set(k,bible.get(p));return cache.get(k);}};
 let studies=0,questions=0,comparisons=0,dossiers=0,recoveries=0,revisions=0,withheld=0,retries=0,citations=0;
 const run=q=>{const a=adaptiveAnswer(q,cached,parseReferences)!;const r=a.adaptiveResearch;assert.equal(r.status,"verified bounded research workflow",JSON.stringify({edition,q,gaps:r.gaps}));assert.ok(a.citations.length>0);assert.ok(a.citations.every(v=>v.translation===edition&&bible.validate(v)));assert.equal(new Set(a.citations.map(v=>v.id)).size,a.citations.length);assert.ok(r.tasks.every(t=>t.status==="verified"));
  const expected=new Set<string>();for(const t of r.tasks){if(t.key||t.kind==="passage"){const refs=t.key?DYNAMIC_RESEARCH_INDEX.find(x=>x.key===t.key)!.contexts:[t.reference];const ids=new Set<string>(refs.flatMap(ref=>{const v=retrieveCatalogRange(cached,ref,parseReferences);assert.ok(v,edition+" "+ref);return v.map(c=>c.id);}));assert.deepEqual(new Set(t.sourceIds),ids);}
   if(t.dependsOn)assert.deepEqual(new Set(t.sourceIds),new Set(r.tasks.find(s=>s.id===t.dependsOn)!.sourceIds));for(const id of t.sourceIds)expected.add(id);
  }
  assert.deepEqual(new Set(a.citations.map(v=>v.id)),expected);assert.deepEqual(new Set(r.ledger.map(v=>v.id)),expected);for(const v of r.ledger)assert.deepEqual(new Set(v.taskIds),new Set(r.tasks.filter(t=>t.sourceIds.includes(v.id)).map(t=>t.id)));
  citations+=a.citations.length;return a;
 };
 for(const row of DYNAMIC_RESEARCH_INDEX){const a=run("Adaptive study "+row.key);assert.equal(a.adaptiveResearch.tasks.length,2);studies++;}
 for(const [q,key] of DYNAMIC_BENCHMARK){const a=run("Adaptive question "+q);assert.ok(a.adaptiveResearch.tasks.some(t=>t.kind==="study"&&t.key===key));questions++;}
 for(const [q,l,r] of DYNAMIC_COMPARISONS){const a=run("Adaptive question "+q);assert.ok(a.adaptiveResearch.groups[0].steps.includes("study:"+l));assert.ok(a.adaptiveResearch.groups[1].steps.includes("study:"+r));comparisons++;}
 for(const d of RESEARCH_DOSSIERS){
  const plan=adaptiveAnswer("Adaptive plan "+d.id,cached,parseReferences)!;assert.equal(plan.citations.length,0);assert.equal(plan.adaptiveResearch.tasks.length,d.sections.length*2);
  const a=run("Adaptive dossier "+d.id);assert.equal(a.adaptiveResearch.synthesis?.text,d.synthesis);dossiers++;
  const key=d.sections[0].domain+":"+d.sections[0].id,b=run("Adaptive stress "+d.id+"; "+key);assert.deepEqual(a.citations,b.citations);assert.equal(b.adaptiveResearch.tasks.find(t=>t.id==="study:"+key)?.attempts,2);recoveries++;
  const id=a.adaptiveResearch.tasks[0].sourceIds[0],incomplete={...cached,get:p=>cached.get(p).filter(v=>v.id!==id)};
  const c=adaptiveAnswer("Adaptive dossier "+d.id,incomplete,parseReferences)!;assert.equal(c.adaptiveResearch.status,"incomplete research; synthesis withheld");assert.equal(c.adaptiveResearch.synthesis,null);assert.ok(c.adaptiveResearch.tasks.some(t=>t.status==="blocked"));assert.ok(c.citations.every(v=>v.id!==id));withheld++;
 }
 for(const a of SCRIPTURAL_ARGUMENTS)for(const id of a.studies){const r=run("Adaptive revise "+a.id+"; "+id).adaptiveResearch;assert.equal(r.revision?.original,"entailed");assert.equal(r.revision?.revised,"not entailed");assert.equal(r.revision?.thesisWithoutBridge,"not entailed");revisions++;}
 const direct=run("Adaptive question Romans 12:2");assert.equal(direct.citations.length,1);questions++;
 const session=createAdaptiveSession();let failed=false;const transient={...cached,get:p=>{if(!failed){failed=true;return [];}return cached.get(p);}};const a=adaptiveAnswer("Adaptive study theology:preexistence",transient,parseReferences,session)!;assert.equal(a.adaptiveResearch.status,"verified bounded research workflow");assert.equal(a.adaptiveResearch.tasks[0].attempts,2);retries++;
 const b=adaptiveAnswer("Adaptive retry",cached,parseReferences,session)!;assert.equal(b.adaptiveResearch.status,"verified bounded research workflow");assert.deepEqual(a.citations,b.citations);retries++;
 for(const q of ["Adaptive study unknown","Adaptive question John 1:1 and Hezekiah 1:1","Adaptive revise sabbath; mercy","Adaptive retry"]){const a=adaptiveAnswer(q,cached,parseReferences)!;assert.equal(a.citations.length,0);assert.equal(a.adaptiveResearch.synthesis,null);withheld++;}
 reports.push({edition,studies,questions,comparisons,dossiers,recoveries,revisions,withheld,retries,citations,distinctReferenceLookups:cache.size});
}
console.log("PHASE12S_VERIFICATION "+JSON.stringify({structural:audit.passed,stages:audit.reports.map(r=>({stage:r.stage,passed:r.passed,total:r.total})),reports}));
