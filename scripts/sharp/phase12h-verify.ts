import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {makeBible} from "../../src/features/sharp/adapters/bible";
import {parseReferences} from "../../src/features/sharp/engine/retrieval/references";
import {CROSS_STUDIES} from "../../src/features/sharp/data/crossStudies";
import {buildCrossStudy,runCrossAudit} from "../../src/features/sharp/engine/reasoning/crossStudy";
import {advancedAnswer,runPhase12HAudit} from "../../src/features/sharp/engine/reasoning/advancedInvestigation";
import {CONFLICT_STUDIES} from "../../src/features/sharp/engine/reasoning/conflictInvestigation";
import {HYPOTHESIS_STUDIES} from "../../src/features/sharp/engine/reasoning/hypothesisInvestigation";
const a=runCrossAudit();assert.equal(a.passed,a.total,JSON.stringify(a.cases.filter(c=>!c.pass)));
const integrated=runPhase12HAudit();assert.equal(integrated.total,181);assert.equal(integrated.passed,integrated.total,JSON.stringify(integrated.reports.flatMap(r=>r.cases.filter(c=>!c.pass))));
const reports=[];
for(const edition of ["KJV","ASV","WEB","YLT"]){
 const bible=makeBible(JSON.parse(readFileSync("public/bibles/"+edition.toLowerCase()+".json","utf8")),edition);let citations=0;
 for(const s of CROSS_STUDIES){const r=buildCrossStudy("Cross study "+s.id,bible,parseReferences);
  assert.equal(r.status,"research leads",JSON.stringify({edition,id:s.id,missing:r.missing}));
  assert.ok(r.sections.length>=2);assert.ok(r.citations.length>0);assert.ok(r.citations.every(c=>c.translation===edition&&bible.validate(c)));assert.equal(new Set(r.citations.map(c=>c.id)).size,r.citations.length);citations+=r.citations.length;
 }
 const fallback=buildCrossStudy("Cross study Numbers 6:25",bible,parseReferences);assert.ok(fallback.sections.some(s=>s.id==="history:ketef-hinnom"));assert.equal(buildCrossStudy("Cross study Atlantis",bible,parseReferences).status,"insufficient evidence");
 let advancedQueries=0,advancedCitations=0;
 for(const q of [...CONFLICT_STUDIES.map(s=>"Investigate contradiction "+s.id),...HYPOTHESIS_STUDIES.map(s=>"Compare hypotheses "+s.id),"What evidence is there for Pontius Pilate?"]){const r=advancedAnswer(q,bible,parseReferences);assert.ok(r&&r.citations.length>0,q);assert.ok(r.citations.every(c=>c.translation===edition&&bible.validate(c)),q);assert.ok(!r.text.includes("Context unavailable:"),q);assert.equal(new Set(r.citations.map(c=>c.id)).size,r.citations.length);advancedQueries++;advancedCitations+=r.citations.length;}
 for(const [q,status] of [["Deduce: A; A -> B; B -> C; therefore C","entailed"],["Deduce: A; !A; therefore B","inconsistent premises"],["Deduce: A; therefore B","not established"]]){const r=advancedAnswer(q,bible,parseReferences);assert.equal(r.researchAnalysis.status,status);assert.equal(r.citations.length,0);advancedQueries++;}
 reports.push({edition,studies:CROSS_STUDIES.length,citations,advancedQueries,advancedCitations});
}
console.log("PHASE12H_VERIFICATION "+JSON.stringify({structural:a.passed,integrated:integrated.passed,stages:integrated.reports.map(r=>({stage:r.stage,passed:r.passed,total:r.total})),reports}));
