import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {makeBible} from "../../src/features/sharp/adapters/bible";
import {parseReferences} from "../../src/features/sharp/engine/retrieval/references";
import {CROSS_STUDIES} from "../../src/features/sharp/data/crossStudies";
import {buildCrossStudy,runCrossAudit} from "../../src/features/sharp/engine/reasoning/crossStudy";
const a=runCrossAudit();assert.equal(a.passed,a.total,JSON.stringify(a.cases.filter(c=>!c.pass)));
const reports=[];
for(const edition of ["KJV","ASV","WEB","YLT"]){
 const bible=makeBible(JSON.parse(readFileSync("public/bibles/"+edition.toLowerCase()+".json","utf8")),edition);let citations=0;
 for(const s of CROSS_STUDIES){const r=buildCrossStudy("Cross study "+s.id,bible,parseReferences);
  assert.equal(r.status,"research leads",JSON.stringify({edition,id:s.id,missing:r.missing}));
  assert.ok(r.sections.length>=2);assert.ok(r.citations.length>0);assert.ok(r.citations.every(c=>c.translation===edition&&bible.validate(c)));assert.equal(new Set(r.citations.map(c=>c.id)).size,r.citations.length);citations+=r.citations.length;
 }
 const fallback=buildCrossStudy("Cross study Numbers 6:25",bible,parseReferences);assert.ok(fallback.sections.some(s=>s.id==="history:ketef-hinnom"));assert.equal(buildCrossStudy("Cross study Atlantis",bible,parseReferences).status,"insufficient evidence");
 reports.push({edition,studies:CROSS_STUDIES.length,citations});
}
console.log("PHASE12H_VERIFICATION "+JSON.stringify({structural:a.passed,reports}));
