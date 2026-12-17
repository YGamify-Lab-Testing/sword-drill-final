// Executes real repository parser, Bible adapter and historical engine against local pack files.
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {makeBible} from "../../src/features/sharp/adapters/bible";
import {parseReferences} from "../../src/features/sharp/engine/retrieval/references";
import {retrieveCatalogRange} from "../../src/features/sharp/engine/reasoning/catalogStudy";
import {HISTORICAL_EVIDENCE} from "../../src/features/sharp/data/historicalEvidence";
import {historicalEvidenceAnswer,runHistoricalAudit} from "../../src/features/sharp/engine/reasoning/historicalEvidence";
const audit=runHistoricalAudit();
assert.equal(audit.passed,audit.total,JSON.stringify(audit.cases.filter(c=>!c.pass)));
const reports=[];
for(const edition of ["KJV","ASV","WEB","YLT"]){
 const bible=makeBible(JSON.parse(readFileSync("public/bibles/"+edition.toLowerCase()+".json","utf8")),edition);
 const refs=[...new Set(HISTORICAL_EVIDENCE.flatMap(r=>r.refs))];
 const missing=refs.filter(r=>!retrieveCatalogRange(bible,r,parseReferences));
 let questions=0, attached=0;
 for(const record of HISTORICAL_EVIDENCE){
  const result=historicalEvidenceAnswer("Historical evidence "+record.id,bible,parseReferences);
  assert.ok(result?.text.includes(record.title),record.id);
  assert.ok(result?.text.includes("Evidence class: "+record.evidenceClass),record.id);
  assert.ok(result?.citations.every(c=>c.translation===edition&&bible.validate(c)),record.id+" "+edition);
  const expected=new Set(record.refs.flatMap(ref=>retrieveCatalogRange(bible,ref,parseReferences)||[]).map(v=>v.id));
  assert.equal(result?.citations.length,Math.min(80,expected.size),record.id);
  if(record.refs.some(ref=>missing.includes(ref)))assert.ok(result?.text.includes("Context not fully retrieved"),record.id);
  attached+=result?.citations.length||0;questions++;
 }
 const summary={edition,verses:bible.verses.length,uniqueRanges:refs.length,missing,questions,attached};
 reports.push(summary);
 if(edition==="KJV")assert.deepEqual(missing,[],"KJV context range failure");
}
assert.ok(historicalEvidenceAnswer("Compare historical dates Exodus route; Persia")?.text.includes("date not assigned"));
assert.ok(historicalEvidenceAnswer("Historical evidence Atlantis")?.text.includes("coverage limitation"));
console.log("PHASE12G_VERIFICATION "+JSON.stringify({structural:audit.passed,records:HISTORICAL_EVIDENCE.length,reports}));
