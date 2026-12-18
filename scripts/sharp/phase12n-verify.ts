import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {makeBible} from "../../src/features/sharp/adapters/bible";
import {parseReferences} from "../../src/features/sharp/engine/retrieval/references";
import {RESEARCH_DOSSIERS} from "../../src/features/sharp/data/researchDossiers";
import {researchDossierAnswer,createResearchSession,runPhase12NAudit} from "../../src/features/sharp/engine/reasoning/researchDossier";
import {retrieveCatalogRange} from "../../src/features/sharp/engine/reasoning/catalogStudy";
import {theologyAnswer} from "../../src/features/sharp/engine/reasoning/theologicalInvestigation";
import {hermeneuticAnswer} from "../../src/features/sharp/engine/reasoning/hermeneuticInvestigation";
import {discourseAnswer} from "../../src/features/sharp/engine/reasoning/discourseInvestigation";
import {intertextAnswer} from "../../src/features/sharp/engine/reasoning/intertextInvestigation";
import {semanticAnswer} from "../../src/features/sharp/engine/reasoning/semanticInvestigation";

const audit=runPhase12NAudit();assert.equal(audit.total,351);assert.equal(audit.passed,audit.total,JSON.stringify(audit.reports));
const adapters={theology:theologyAnswer,hermeneutic:hermeneuticAnswer,discourse:discourseAnswer,intertext:intertextAnswer,semantic:semanticAnswer};
const reports=[];
for(const edition of ["KJV","ASV","WEB","YLT"]){
 const bible=makeBible(JSON.parse(readFileSync("public/bibles/"+edition.toLowerCase()+".json","utf8")),edition);
 let dossiers=0,sections=0,comparisons=0,reportQueries=0,followups=0,withheld=0,citations=0,shared=0;
 const run=(q,session?)=>{const a=researchDossierAnswer(q,bible,parseReferences,session)!;assert.equal(a.researchDossier.status,"verified indexed research",JSON.stringify({edition,q,missing:a.researchDossier.missing}));assert.ok(a.citations.every(c=>c.translation===edition&&bible.validate(c)));assert.equal(new Set(a.citations.map(c=>c.id)).size,a.citations.length);citations+=a.citations.length;return a;};
 for(const d of RESEARCH_DOSSIERS){
  const a=run("Research dossier "+d.id),r=a.researchDossier;dossiers++;shared+=r.overlap.length;
  assert.equal(r.synthesis,d.synthesis);assert.equal(r.sections.length,d.sections.length);
  const expected=new Set(),members=new Map();
  for(const s of d.sections){
   const key=s.domain+":"+s.id,actual=r.sections.find(x=>x.key===key)!;assert.ok(actual);
   const direct=adapters[s.domain](s.question,bible,parseReferences)!;
   const refs=new Set(actual.contexts.flatMap(ref=>{const verses=retrieveCatalogRange(bible,ref,parseReferences);assert.ok(verses,edition+" "+ref);return verses.map(v=>v.id);}));
   assert.deepEqual(new Set(direct.citations.map(v=>v.id)),refs);assert.deepEqual(new Set(actual.sourceIds),refs);
   for(const id of refs){expected.add(id);if(!members.has(id))members.set(id,new Set());members.get(id).add(key);}
   const single=run("Research evidence "+d.id+"; "+key);sections++;assert.deepEqual(new Set(single.citations.map(c=>c.id)),refs);assert.equal(single.researchDossier.synthesis,null);
  }
  assert.deepEqual(new Set(a.citations.map(c=>c.id)),expected);
  assert.equal(r.ledger.length,expected.size);for(const v of r.ledger)assert.deepEqual(new Set(v.sectionKeys),members.get(v.id));
  assert.deepEqual(new Set(r.overlap),new Set([...members].filter(([,m])=>m.size>1).map(([id])=>id)));
  assert.equal(r.appearances,[...members.values()].reduce((n,m)=>n+m.size,0));
  const report=run("Research report "+d.id);reportQueries++;assert.deepEqual(report.researchDossier.ledger,r.ledger);assert.ok(r.ledger.every(v=>report.text.includes(v.reference+" ("+edition+")")));
  for(let i=0;i<r.sections.length;i++)for(let j=i+1;j<r.sections.length;j++){
   const x=r.sections[i],y=r.sections[j],c=run("Research compare "+d.id+"; "+x.key+"; "+y.key);comparisons++;
   assert.deepEqual(new Set(c.citations.map(v=>v.id)),new Set([...x.sourceIds,...y.sourceIds]));
   assert.deepEqual(new Set(c.researchDossier.overlap),new Set(x.sourceIds.filter(id=>y.sourceIds.includes(id))));assert.equal(c.researchDossier.synthesis,null);
  }
  const session=createResearchSession();run("Research dossier "+d.id,session);
  for(const s of r.sections){const next=run("Research next",session);followups++;assert.equal(next.researchDossier.sections[0].key,s.key);}
  const boundary=researchDossierAnswer("Research next",bible,parseReferences,session)!;assert.equal(boundary.researchDossier.status,"insufficient indexed evidence");assert.equal(boundary.citations.length,0);
  const summary=run("Research summary",session);followups++;assert.deepEqual(summary.researchDossier.ledger,r.ledger);
  session.clear();assert.equal(researchDossierAnswer("Research next",bible,parseReferences,session)!.citations.length,0);
  for(const removed of [a.citations[0].id,a.citations.at(-1)!.id]){
   const incomplete={...bible,get:p=>bible.get(p).filter(v=>v.id!==removed)};
   const failed=researchDossierAnswer("Research report "+d.id,incomplete,parseReferences)!;
   assert.equal(failed.researchDossier.status,"context unavailable");assert.equal(failed.citations.length,0);assert.equal(failed.researchDossier.synthesis,null);assert.equal(failed.researchDossier.ledger.length,0);withheld++;
  }
 }
 reports.push({edition,dossiers,sections,comparisons,reportQueries,followups,withheld,citations,shared});
}
console.log("PHASE12N_VERIFICATION "+JSON.stringify({structural:audit.passed,stages:audit.reports.map(r=>({stage:r.stage,passed:r.passed,total:r.total})),reports}));
