import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {makeBible} from "../../src/features/sharp/adapters/bible";
import {parseReferences} from "../../src/features/sharp/engine/retrieval/references";
import {DYNAMIC_RESEARCH_INDEX} from "../../src/features/sharp/data/dynamicResearchIndex";
import {DYNAMIC_BENCHMARK,DYNAMIC_COMPARISONS} from "../../src/features/sharp/data/dynamicResearchBenchmark";
import {RESEARCH_DOSSIERS} from "../../src/features/sharp/data/researchDossiers";
import {EPISTEMIC_STUDIES,EPISTEMIC_CHALLENGES,EPISTEMIC_POSITIONS} from "../../src/features/sharp/data/epistemicCatalog";
import {SCRIPTURAL_ARGUMENTS} from "../../src/features/sharp/data/scripturalArguments";
import {integratedAnswer,runPhase12TAudit,verifyComposedEvidence} from "../../src/features/sharp/engine/reasoning/integratedAnswer";
const audit=runPhase12TAudit();assert.equal(audit.total,512);assert.equal(audit.passed,audit.total,JSON.stringify(audit.reports));
const reports=[];
for(const edition of ["KJV","ASV","WEB","YLT"]){
 const bible=makeBible(JSON.parse(readFileSync("public/bibles/"+edition.toLowerCase()+".json","utf8")),edition);
 const cache=new Map(),cached={...bible,get:p=>{const k=JSON.stringify([p.book,p.chapter,p.verse,p.endChapter,p.endVerse]);if(!cache.has(k))cache.set(k,bible.get(p));return cache.get(k);}};
 let studies=0,questions=0,comparisons=0,dossiers=0,claims=0,challenges=0,positions=0,argumentsTested=0,passages=0,withheld=0,citations=0,blocks=0;
 const run=q=>{const a=integratedAnswer("Answer "+q,cached,parseReferences)!;const r=a.integratedAnswer;assert.equal(r.status,"verified bounded answer",JSON.stringify({edition,q,gaps:r.gaps}));assert.ok(verifyComposedEvidence(a.citations,r.blocks,cached,parseReferences),q);assert.ok(a.text.startsWith(r.lead));assert.ok(a.citations.every(v=>v.translation===edition&&bible.validate(v)));citations+=a.citations.length;blocks+=r.blocks.length;return a;};
 for(const s of DYNAMIC_RESEARCH_INDEX){run("study "+s.key);studies++;}
 for(const [q] of DYNAMIC_BENCHMARK){run(q);questions++;}
 for(const [q] of DYNAMIC_COMPARISONS){assert.equal(run(q).integratedAnswer.groups.length,2);comparisons++;}
 for(const d of RESEARCH_DOSSIERS){const a=run("dossier "+d.id);assert.equal(a.integratedAnswer.lead,d.synthesis);dossiers++;
  const id=a.citations[0].id,broken={...cached,get:p=>cached.get(p).filter(v=>v.id!==id)};
  const b=integratedAnswer("Answer dossier "+d.id,broken,parseReferences)!;assert.equal(b.integratedAnswer.status,"answer withheld");assert.equal(b.citations.length,0);assert.equal(b.integratedAnswer.blocks.length,0);withheld++;
 }
 for(const s of EPISTEMIC_STUDIES)for(const c of s.candidates){const a=run("claim "+s.key+"; "+c.id);assert.ok(a.integratedAnswer.blocks[0].text.startsWith(c.text));claims++;}
 for(const c of EPISTEMIC_CHALLENGES){assert.ok(run("challenge "+c.id).integratedAnswer.lead.includes("No verdict"));challenges++;}
 for(const p of EPISTEMIC_POSITIONS){assert.ok(run("compare positions on "+p.topic).integratedAnswer.blocks.every(b=>b.role==="Competing reading (unranked)"));positions++;}
 for(const s of SCRIPTURAL_ARGUMENTS){assert.ok(run("argument conditional "+s.id).integratedAnswer.blocks.some(b=>b.role==="Hypothetical assumption (not established)"));argumentsTested++;}
 for(const q of ["John 1:1","Romans 12:2","John 1:1-3"]){const a=run(q);assert.ok(a.integratedAnswer.blocks.every(b=>b.role==="Scripture quotation"));passages++;}
 for(const q of ["study unknown","word G3056; Romans 12:2","word G3056","is it true that unicorns fly","John 1:1 and Hezekiah 1:1"]){const a=integratedAnswer("Answer "+q,cached,parseReferences)!;assert.equal(a.citations.length,0);assert.equal(a.integratedAnswer.blocks.length,0);withheld++;}
 reports.push({edition,studies,questions,comparisons,dossiers,claims,challenges,positions,argumentsTested,passages,withheld,citations,blocks,distinctReferenceLookups:cache.size});
}
console.log("PHASE12T_VERIFICATION "+JSON.stringify({structural:audit.passed,stages:audit.reports.map(r=>({stage:r.stage,passed:r.passed,total:r.total})),reports}));
