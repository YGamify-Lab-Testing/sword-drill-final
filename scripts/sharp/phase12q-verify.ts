import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {makeBible} from "../../src/features/sharp/adapters/bible";
import {parseReferences} from "../../src/features/sharp/engine/retrieval/references";
import {retrieveCatalogRange} from "../../src/features/sharp/engine/reasoning/catalogStudy";
import {DYNAMIC_RESEARCH_INDEX} from "../../src/features/sharp/data/dynamicResearchIndex";
import {SENSE_RECORDS} from "../../src/features/sharp/data/semanticSenses";
import {CONTEXT_FOCUS_CASES,CONTEXT_COMPARE_CASES} from "../../src/features/sharp/data/contextDimensions";
import {contextInferenceAnswer,runPhase12QAudit} from "../../src/features/sharp/engine/reasoning/contextInference";
const audit=runPhase12QAudit();assert.equal(audit.total,831);assert.equal(audit.passed,audit.total,JSON.stringify(audit.reports));
const reports=[];
for(const edition of ["KJV","ASV","WEB","YLT"]){
 const bible=makeBible(JSON.parse(readFileSync("public/bibles/"+edition.toLowerCase()+".json","utf8")),edition);
 const cache=new Map(),cached={...bible,get:p=>{const k=JSON.stringify([p.book,p.chapter,p.verse,p.endChapter,p.endVerse]);if(!cache.has(k))cache.set(k,bible.get(p));return cache.get(k);}};
 let exact=0,focus=0,occurrences=0,ambiguous=0,contrasts=0,comparisons=0,direct=0,withheld=0,citations=0;
 const run=q=>{const a=contextInferenceAnswer(q,cached,parseReferences)!;const r=a.contextInference;assert.ok(["indexed contextual evidence","multiple indexed occurrences; choose passage","requested Scripture only","partial contextual coverage"].includes(r.status),JSON.stringify({edition,q,status:r.status,missing:r.missing}));assert.ok(a.citations.length>0);assert.ok(a.citations.every(c=>c.translation===edition&&bible.validate(c)));assert.equal(new Set(a.citations.map(c=>c.id)).size,a.citations.length);
  const expected=new Set<string>();for(const s of r.sections){const refs=s.domain==="scripture"?s.contexts:DYNAMIC_RESEARCH_INDEX.find(x=>x.key===s.key)!.contexts;const ids=new Set<string>(refs.flatMap(ref=>{const verses=retrieveCatalogRange(cached,ref,parseReferences);assert.ok(verses,edition+" "+ref);return verses.map(v=>v.id);}));
   assert.deepEqual(new Set(s.sourceIds),ids);for(const id of ids)expected.add(id);
  }
  assert.deepEqual(new Set(a.citations.map(v=>v.id)),expected);assert.deepEqual(new Set(r.ledger.map(v=>v.id)),expected);
  for(const v of r.ledger)assert.deepEqual(new Set(v.sectionKeys),new Set(r.sections.filter(s=>s.sourceIds.includes(v.id)).map(s=>s.key)));
  citations+=a.citations.length;return a;
 };
 for(const row of DYNAMIC_RESEARCH_INDEX){const m=row.contexts[0].match(/^(.+) (\d+):(\d+)(?:-(\d+))?$/)!;const ref=m[1]+" "+m[2]+":"+m[3];const a=run("Context study "+row.key+"; "+ref);assert.equal(a.contextInference.groups[0].matches[0].key,row.key);exact++;}
 for(const [d,ref,key] of CONTEXT_FOCUS_CASES){const a=run("Context focus "+d+"; "+ref);assert.ok(a.contextInference.groups[0].matches.some(m=>m.key===key));assert.ok(a.contextInference.groups[0].matches.every(m=>m.dimensions.includes(d)));focus++;}
 for(const row of SENSE_RECORDS){const a=run("Context word "+row.code+"; "+row.reference);assert.equal(a.contextInference.groups[0].matches[0].key,"semantic:"+row.id);assert.ok(a.contextInference.sections.some(s=>s.classification===row.sense));occurrences++;}
 for(const code of new Set(SENSE_RECORDS.map(s=>s.code))){const rows=SENSE_RECORDS.filter(s=>s.code===code);const a=run("Context word "+code);assert.equal(a.contextInference.status,"multiple indexed occurrences; choose passage");assert.equal(a.contextInference.groups.length,rows.length);ambiguous++;
  const c=run("Context contrast "+code+"; "+rows[0].reference+"; "+rows[1].reference);assert.deepEqual(c.contextInference.comparison?.senses.map(s=>s.sense),rows.map(r=>r.sense));contrasts++;
 }
 for(const [a,b] of CONTEXT_COMPARE_CASES){const c=run("Context compare "+a+"; "+b);assert.equal(c.contextInference.comparison?.transfer,"not established by contextual overlap");assert.equal(c.contextInference.groups.length,2);comparisons++;}
 for(const q of ["Context passage Romans 12:2","Context focus speaker; Romans 12:2"]){const a=run(q);assert.equal(a.contextInference.status,"requested Scripture only");assert.equal(a.contextInference.sections.length,1);direct++;}
 for(const q of ["Context word G3056; John 1:2","Context word G4561; John 1:1","Context study theology:preexistence; Acts 17:22","Context compare John 1:1; John 1:1","Context passage Hezekiah 1:1","Context passage John 1:1-3"]){const a=contextInferenceAnswer(q,cached,parseReferences)!;assert.equal(a.citations.length,0);assert.equal(a.contextInference.sections.length,0);withheld++;}
 for(const [d,ref] of CONTEXT_FOCUS_CASES){const q="Context focus "+d+"; "+ref;const a=contextInferenceAnswer(q,cached,parseReferences)!;const id=a.citations.at(-1)!.id;const incomplete={...cached,get:p=>cached.get(p).filter(v=>v.id!==id)};const c=contextInferenceAnswer(q,incomplete,parseReferences)!;assert.equal(c.contextInference.status,"context unavailable",edition+" "+q);assert.equal(c.citations.length,0);assert.equal(c.contextInference.groups.length,0);withheld++;}
 reports.push({edition,exact,focus,occurrences,ambiguous,contrasts,comparisons,direct,withheld,citations,distinctReferenceLookups:cache.size});
}
console.log("PHASE12Q_VERIFICATION "+JSON.stringify({structural:audit.passed,stages:audit.reports.map(r=>({stage:r.stage,passed:r.passed,total:r.total})),reports}));
