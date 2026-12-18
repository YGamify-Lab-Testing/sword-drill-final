import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {makeBible} from "../../src/features/sharp/adapters/bible";
import {parseReferences} from "../../src/features/sharp/engine/retrieval/references";
import {retrieveCatalogRange} from "../../src/features/sharp/engine/reasoning/catalogStudy";
import {THEOLOGICAL_RECORDS} from "../../src/features/sharp/data/theologicalStudies";
import {SCRIPTURAL_ARGUMENTS} from "../../src/features/sharp/data/scripturalArguments";
import {scripturalArgumentAnswer,runPhase12PAudit} from "../../src/features/sharp/engine/reasoning/scripturalArgument";
const audit=runPhase12PAudit();assert.equal(audit.total,336);assert.equal(audit.passed,audit.total,JSON.stringify(audit.reports));
const reports=[];
for(const edition of ["KJV","ASV","WEB","YLT"]){
 const bible=makeBible(JSON.parse(readFileSync("public/bibles/"+edition.toLowerCase()+".json","utf8")),edition);
 const cache=new Map(),cached={...bible,get:p=>{const k=JSON.stringify([p.book,p.chapter,p.verse,p.endChapter,p.endVerse]);if(!cache.has(k))cache.set(k,bible.get(p));return cache.get(k);}};
 let cases=0,conditionals=0,challenges=0,custom=0,withheld=0,citations=0;
 const run=q=>{const a=scripturalArgumentAnswer(q,cached,parseReferences)!;const r=a.scripturalArgument;assert.equal(r.status,"evaluated indexed argument",JSON.stringify({edition,q,missing:r.missing}));assert.ok(a.citations.length>0);assert.ok(a.citations.every(c=>c.translation===edition&&bible.validate(c)));assert.equal(new Set(a.citations.map(c=>c.id)).size,a.citations.length);
  const expected=new Set<string>();for(const p of r.premises){if(!p.available){assert.equal(p.sourceIds.length,0);continue;}
   const row=THEOLOGICAL_RECORDS.find(x=>x.id===p.id)!;assert.equal(p.text,row.candidates[0].text);
   const ids=new Set<string>(row.contexts.flatMap(ref=>{const verses=retrieveCatalogRange(cached,ref,parseReferences);assert.ok(verses,edition+" "+ref);return verses.map(v=>v.id);}));
   assert.deepEqual(new Set(p.sourceIds),ids);for(const id of ids)expected.add(id);
  }
  assert.deepEqual(new Set(a.citations.map(c=>c.id)),expected);assert.deepEqual(new Set(r.ledger.map(v=>v.id)),expected);
  for(const v of r.ledger)assert.deepEqual(new Set(v.sectionKeys),new Set(r.premises.filter(p=>p.sourceIds.includes(v.id)).map(p=>"theology:"+p.id)));
  citations+=a.citations.length;return a;
 };
 for(const e of SCRIPTURAL_ARGUMENTS){
  const a=run("Argument case "+e.id),r=a.scripturalArgument;assert.equal(r.conclusion?.status,"entailed");assert.equal(r.thesis?.status,"not entailed");assert.equal(r.conditional,null);cases++;
  const c=run("Argument conditional "+e.id).scripturalArgument;assert.equal(c.conditional?.status,"entailed");assert.equal(c.conditional?.withoutBridge,"not entailed");conditionals++;
  for(const id of e.studies){const d=run("Argument challenge "+e.id+"; "+id).scripturalArgument;assert.equal(d.conclusion?.status,"not entailed");assert.equal(d.premises.find(p=>p.id===id)?.available,false);challenges++;}
  const missingId=a.citations[0].id;
  const incomplete={...cached,get:p=>cached.get(p).filter(v=>v.id!==missingId)};
  for(const mode of ["case","conditional"]){const m=scripturalArgumentAnswer("Argument "+mode+" "+e.id,incomplete,parseReferences)!;assert.equal(m.scripturalArgument.status,"context unavailable");assert.equal(m.citations.length,0);assert.equal(m.scripturalArgument.conclusion,null);assert.equal(m.scripturalArgument.conditional,null);withheld++;}
 }
 for(const q of ["Argument combine spirit-divine; spirit-person","Argument combine image; mercy; holiness; spirit-fruit"]){const r=run(q).scripturalArgument;assert.equal(r.conclusion?.status,"entailed");assert.equal(r.thesis,null);custom++;}
 for(const q of ["Argument case unindexed","Argument combine sabbath; sabbath","Argument challenge sabbath; incarnation"]){const a=scripturalArgumentAnswer(q,cached,parseReferences)!;assert.equal(a.citations.length,0);assert.equal(a.scripturalArgument.conclusion,null);withheld++;}
 reports.push({edition,cases,conditionals,challenges,custom,withheld,citations,distinctReferenceLookups:cache.size});
}
console.log("PHASE12P_VERIFICATION "+JSON.stringify({structural:audit.passed,stages:audit.reports.map(r=>({stage:r.stage,passed:r.passed,total:r.total})),reports}));
