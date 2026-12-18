import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {makeBible} from "../../src/features/sharp/adapters/bible";
import {parseReferences} from "../../src/features/sharp/engine/retrieval/references";
import {integratedAnswer} from "../../src/features/sharp/engine/reasoning/integratedAnswer";
import {VALIDATION_CASES,LANGUAGE_CASES} from "../../src/features/sharp/data/validationCases";
import {runValidationAudit,validationBenchmark,assessValidationCase,compareResearchDrafts,reviseEvidence,validateLanguage,correctionDraft} from "../../src/features/sharp/engine/reasoning/independentValidation";
const audit=runValidationAudit();assert.equal(audit.passed,audit.total,JSON.stringify(audit.reports.filter(r=>r.passed!==r.total)));assert.equal(audit.total,84);
const reports=[];
for(const edition of ["KJV","ASV","WEB","YLT"]){
 const bible=makeBible(JSON.parse(readFileSync("public/bibles/"+edition.toLowerCase()+".json","utf8")),edition),cache=new Map();
 const cached={...bible,get:p=>{const k=JSON.stringify([p.book,p.chapter,p.verse,p.endChapter,p.endVerse]);if(!cache.has(k))cache.set(k,bible.get(p));return cache.get(k);}};
 const before=integratedAnswer("Answer John 1:1",cached,parseReferences),report=validationBenchmark(cached,parseReferences);assert.equal(report.passed,24,edition+" "+JSON.stringify(report.rows.filter(r=>!r.pass)));assert.equal(report.fp,0);assert.equal(report.fn,0);assert.equal(report.withheld,0);
 let citations=0;
 const verify=a=>{assert.ok(a.citations.every(v=>v.translation===edition&&bible.validate(v)));assert.equal(new Set(a.citations.map(v=>v.id)).size,a.citations.length);citations+=a.citations.length;};
 for(const c of VALIDATION_CASES)verify(assessValidationCase(c,cached,parseReferences));
 const drafts=compareResearchDrafts("Romans 9:22",["rom-vessels","rom-judgment"],cached,parseReferences);assert.equal(drafts.status,"unresolved scholarly comparison");verify(drafts);
 const rev={claim:"All suffering establishes sin",context:"Deuteronomy 28:15-24",counter:"John 9:1-3; Job 1:8-12",before:"Deuteronomy 28:15-24",after:"Deuteronomy 28:15-24; John 9:1-3; Job 1:8-12"};
 const revised=reviseEvidence(rev,cached,parseReferences);assert.equal(revised.status,"evidence assessment revised");assert.ok(revised.resolved.includes("counter-gap"));verify(revised);
 const draft=correctionDraft({reviewer:"Test reviewer",reason:"Evidence added",proposed:"Revise evidence warning",attested:true},rev,cached,parseReferences);assert.equal(draft.status,"pending independent review");verify(draft);
 let language=0;
 for(const c of LANGUAGE_CASES){const a=validateLanguage(c.id,readFileSync("public/sharp-corpus/"+c.book,"utf8"),cached,parseReferences);assert.equal(a.status,"source morphology matched",edition+" "+c.id+" "+JSON.stringify(a));verify(a);language++;}
 assert.deepEqual(integratedAnswer("Answer John 1:1",cached,parseReferences),before);
 reports.push({edition,benchmark:report.passed,tp:report.tp,tn:report.tn,fp:report.fp,fn:report.fn,withheld:report.withheld,citations,language,revision:true,correctionDraft:true,baselineUnchanged:true});
}
const app=readFileSync("src/App.js","utf8"),notes=readFileSync("src/components/SwordDrillWhatsNew.jsx","utf8");
for(const route of ["sharp-assistant","prophecy-mastery","academy-workspace","biblical-encyclopedia","research-lab","personal-verse-bank","bible-geoguesser","analytics"])assert.ok(app.includes("currentView === '"+route+"'")||app.includes('currentView === "'+route+'"'),route);
assert.ok(app.includes("WhatsNewTeaser")&&app.includes("SwordDrillWhatsNew")&&app.includes("currentView === 'whats-new'")&&notes.includes("Bug fixes &amp; reliability"));
console.log("PHASE12Y_VERIFICATION "+JSON.stringify({structural:audit.passed,stages:audit.reports.map(r=>({stage:r.stage,passed:r.passed,total:r.total})),reports,releaseNavigation:true}));
