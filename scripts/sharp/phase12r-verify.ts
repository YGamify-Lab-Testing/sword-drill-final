import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {makeBible} from "../../src/features/sharp/adapters/bible";
import {parseReferences} from "../../src/features/sharp/engine/retrieval/references";
import {retrieveCatalogRange} from "../../src/features/sharp/engine/reasoning/catalogStudy";
import {EPISTEMIC_STUDIES,EPISTEMIC_CHALLENGES,EPISTEMIC_POSITIONS} from "../../src/features/sharp/data/epistemicCatalog";
import {epistemicAnswer,runPhase12RAudit} from "../../src/features/sharp/engine/reasoning/epistemicEvaluation";
const audit=runPhase12RAudit();assert.equal(audit.total,827);assert.equal(audit.passed,audit.total,JSON.stringify(audit.reports));
const reports=[];
for(const edition of ["KJV","ASV","WEB","YLT"]){
 const bible=makeBible(JSON.parse(readFileSync("public/bibles/"+edition.toLowerCase()+".json","utf8")),edition);
 const cache=new Map(),cached={...bible,get:p=>{const k=JSON.stringify([p.book,p.chapter,p.verse,p.endChapter,p.endVerse]);if(!cache.has(k))cache.set(k,bible.get(p));return cache.get(k);}};
 let studies=0,claims=0,omissions=0,challenges=0,mixed=0,comparisons=0,withheld=0,citations=0;
 const ids=ref=>{const verses=retrieveCatalogRange(cached,ref,parseReferences);assert.ok(verses,edition+" "+ref);return verses.map(v=>v.id);};
 const run=q=>{const a=epistemicAnswer(q,cached,parseReferences)!;const r=a.epistemic;
  assert.ok(["indexed claim assessment","assessment withheld: simulated missing context","counterevidence investigation","user-labeled evidence evaluation","competing readings; unresolved"].includes(r.status),JSON.stringify({edition,q,status:r.status,missing:r.missing}));
  assert.ok(a.citations.every(c=>c.translation===edition&&bible.validate(c)));assert.equal(new Set(a.citations.map(c=>c.id)).size,a.citations.length);
  const excluded=new Set<string>(r.coverage?.omittedRange?ids(r.coverage.omittedRange):[]),expected=new Set<string>();
  for(const g of r.groups){const groupIds=new Set<string>(g.refs.flatMap(ids).filter(id=>!excluded.has(id)));assert.deepEqual(new Set(g.sourceIds),groupIds);for(const id of groupIds)expected.add(id);}
  assert.deepEqual(new Set(a.citations.map(c=>c.id)),expected);assert.deepEqual(new Set(r.ledger.map(v=>v.id)),expected);
  for(const v of r.ledger)assert.deepEqual(new Set(v.groupIds),new Set(r.groups.filter(g=>g.sourceIds.includes(v.id)).map(g=>g.id)));
  citations+=a.citations.length;return a;
 };
 for(const s of EPISTEMIC_STUDIES){
  const a=run("Epistemic review "+s.key);assert.equal(a.epistemic.claims.length,2);assert.equal(a.epistemic.coverage?.complete,true);studies++;
  for(const c of s.candidates){const b=run("Epistemic claim "+s.key+"; "+c.id);assert.equal(b.epistemic.claims[0].text,c.text);assert.equal(b.epistemic.claims[0].id,c.id);claims++;}
  for(const ref of s.contexts){const b=run("Epistemic omit "+s.key+"; "+ref);assert.equal(b.epistemic.coverage?.complete,false);assert.equal(b.epistemic.coverage?.omittedRange,ref);assert.ok(b.epistemic.claims.every(c=>c.assessment===null&&c.sourceIds.length===0));omissions++;}
  const id=a.citations.at(-1)!.id,incomplete={...cached,get:p=>cached.get(p).filter(v=>v.id!==id)};
  const b=epistemicAnswer("Epistemic review "+s.key,incomplete,parseReferences)!;assert.equal(b.epistemic.status,"context unavailable");assert.equal(b.citations.length,0);assert.equal(b.epistemic.claims.length,0);withheld++;
 }
 for(const c of EPISTEMIC_CHALLENGES){const a=run("Epistemic challenge "+c.id);assert.equal(a.epistemic.claims[0].assessment,null);assert.equal(a.epistemic.claims[0].text,c.claim);challenges++;
  const b=run("Epistemic weigh "+c.id+"; counter; support");assert.equal(b.epistemic.claims[0].posture,"mixed evidence; unresolved");assert.equal(b.epistemic.claims[0].assessment,null);mixed++;
 }
 for(const p of EPISTEMIC_POSITIONS){const a=run("Epistemic compare "+p.topic);assert.equal(a.epistemic.comparison?.verdict,"No reading ranked or treated as a contradiction merely because emphasis differs.");assert.equal(a.epistemic.scope,p.limit);comparisons++;}
 for(const q of ["Epistemic challenge 999","Epistemic claim theology:mercy; invented","Epistemic compare unknown","Epistemic weigh 3; fake; support"]){const a=epistemicAnswer(q,cached,parseReferences)!;assert.equal(a.citations.length,0);assert.equal(a.epistemic.claims.length,0);withheld++;}
 reports.push({edition,studies,claims,omissions,challenges,mixed,comparisons,withheld,citations,distinctReferenceLookups:cache.size});
}
console.log("PHASE12R_VERIFICATION "+JSON.stringify({structural:audit.passed,stages:audit.reports.map(r=>({stage:r.stage,passed:r.passed,total:r.total})),reports}));
