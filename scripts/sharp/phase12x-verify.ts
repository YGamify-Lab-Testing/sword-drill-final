import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {makeBible} from "../../src/features/sharp/adapters/bible";
import {parseReferences} from "../../src/features/sharp/engine/retrieval/references";
import {integratedAnswer} from "../../src/features/sharp/engine/reasoning/integratedAnswer";
import {EPISTEMIC_STUDIES,EPISTEMIC_CHALLENGES,EPISTEMIC_POSITIONS} from "../../src/features/sharp/data/epistemicCatalog";
import {biasAnswer,biasCustom,biasTranslations,runBiasAudit} from "../../src/features/sharp/engine/reasoning/interpretativeBias";
const audit=runBiasAudit();assert.equal(audit.total,433);assert.equal(audit.passed,audit.total,JSON.stringify(audit.reports.filter(x=>x.passed!==x.total)));
const editions=["KJV","ASV","WEB","YLT"];
const bibles=editions.map(edition=>makeBible(JSON.parse(readFileSync("public/bibles/"+edition.toLowerCase()+".json","utf8")),edition));
const reports=[];
for(const bible of bibles){
 const edition=bible.translation,cache=new Map(), cached={...bible,get:p=>{const k=JSON.stringify([p.book,p.chapter,p.verse,p.endChapter,p.endVerse]);if(!cache.has(k))cache.set(k,bible.get(p));return cache.get(k);}};
 const before=integratedAnswer("Answer John 1:1",cached,parseReferences);
 let claims=0,challenges=0,comparisons=0,contexts=0,citations=0,withheld=0,counterarguments=0,historical=0;
 const ask=(q)=>biasAnswer(q,cached,parseReferences)!;
 const checkEvidence=(a)=>{const ids=new Set(a.citations.map(v=>v.id));assert.equal(ids.size,a.citations.length);assert.ok(a.citations.every(v=>v.translation===edition&&bible.validate(v)));assert.ok(a.bias.flags.every(f=>f.sourceIds.every(id=>ids.has(id))));assert.ok(a.bias.counterarguments.every(q=>q.sourceIds.every(id=>ids.has(id))));citations+=a.citations.length;counterarguments+=a.bias.counterarguments.length;};
 for(const s of EPISTEMIC_STUDIES){
  for(const c of s.candidates){const a=ask("Bias review "+s.key+"; "+c.id+"; "+s.contexts[0]);assert.equal(a.bias.status,"indexed method review",s.key+" "+JSON.stringify(a.bias.missing));assert.equal(a.bias.coverage.covered>0,true);assert.equal(a.bias.flags.some(f=>f.id==="claim-scope"),c.status!=="textually-supported");checkEvidence(a);claims++;}
  const all=ask("Bias review "+s.key+"; "+s.candidates[0].id+"; "+s.contexts.join("; "));assert.equal(all.bias.status,"indexed method review",s.key+" "+JSON.stringify(all.bias.missing));assert.equal(all.bias.coverage.missingRanges.length,0,s.key);checkEvidence(all);contexts++;
  const h=ask("Bias historical "+s.key+"; unqualified-transfer");assert.ok(h.bias.flags.some(f=>f.id==="historical-transfer"));checkEvidence(h);historical++;
 }
 for(const c of EPISTEMIC_CHALLENGES){const a=ask("Bias challenge "+c.id+"; "+c.context[0]);assert.equal(a.bias.status,"counterevidence review");assert.ok(a.bias.flags.some(f=>f.id==="counter-gap"),c.claim);checkEvidence(a);challenges++;}
 for(const p of EPISTEMIC_POSITIONS){
  const a=ask("Bias compare "+p.topic+"; contextual; tradition-only"),b=ask("Bias compare "+p.topic+"; tradition-only; contextual");assert.deepEqual(a.bias.flags,b.bias.flags);assert.ok(a.bias.flags.some(f=>f.id==="asymmetry"));checkEvidence(a);checkEvidence(b);comparisons++;
 }
 for(const q of ["Bias claim this denomination must always be wrong; John 1:1","Bias challenge 3; John 999:1","Bias review theology:preexistence; bounded; John 1:1; bogus","Bias compare Godhead; label; label"]){const a=ask(q);assert.equal(a.bias.status,"review withheld");assert.equal(a.citations.length,0);withheld++;}
 const custom=biasCustom({claim:"A user's claim",cited:"John 1:1",context:"John 1:1-3",counter:"John 1:14"},cached,parseReferences);assert.equal(custom.bias.status,"user-declared method review");assert.ok(custom.bias.flags.some(f=>f.id==="counter-gap"));checkEvidence(custom);
 const broken={...cached,get:p=>cached.get(p).filter(v=>v.reference!=="John 9:1")};assert.equal(biasAnswer("Bias challenge 3; Deuteronomy 28:15-24",broken,parseReferences).citations.length,0);withheld++;
 assert.deepEqual(integratedAnswer("Answer John 1:1",cached,parseReferences),before);
 reports.push({edition,claims,challenges,comparisons,contexts,historical,citations,withheld,counterarguments,baselineUnchanged:true});
}
let translationComparisons=0,differing=0,translationWithheld=0;
for(let i=0;i<bibles.length;i++)for(let j=i+1;j<bibles.length;j++){
 for(const ref of ["John 1:1","Romans 9:22","John 1:18","1 Timothy 6:10"]){
  const a=biasTranslations(ref,bibles[i],bibles[j],parseReferences),b=biasTranslations(ref,bibles[j],bibles[i],parseReferences);
  assert.equal(a.bias.status,"wording compared",ref);assert.deepEqual(a.bias.comparison.left,b.bias.comparison.right);assert.deepEqual(a.bias.comparison.right,b.bias.comparison.left);assert.equal(a.bias.comparison.same,b.bias.comparison.same);assert.deepEqual(a.bias.flags,b.bias.flags);assert.equal(a.citations.length,0);assert.equal(a.bias.comparison.reference,ref);translationComparisons++;if(!a.bias.comparison.same)differing++;
 }
}
for(const ref of ["John 999:1","John 1:1-2","John 1:1; John 1:2"]){assert.equal(biasTranslations(ref,bibles[0],bibles[1],parseReferences).bias.status,"review withheld");translationWithheld++;}
assert.ok(differing>0);
console.log("PHASE12X_VERIFICATION "+JSON.stringify({structural:audit.passed,stages:audit.reports.map(s=>({stage:s.stage,passed:s.passed,total:s.total})),translationComparisons,differing,translationWithheld,reports}));
