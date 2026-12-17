import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {makeBible} from "../../src/features/sharp/adapters/bible";
import {parseReferences} from "../../src/features/sharp/engine/retrieval/references";
import {corpusRequest,parseGreekVerse,parseHebrewVerse} from "../../src/features/sharp/engine/reasoning/corpusMorphology";
import {SENSE_RECORDS} from "../../src/features/sharp/data/semanticSenses";
import {IDIOM_RECORDS} from "../../src/features/sharp/data/semanticIdioms";
import {semanticAnswer,runPhase12IAudit} from "../../src/features/sharp/engine/reasoning/semanticInvestigation";
const a=runPhase12IAudit();assert.equal(a.total,162);assert.equal(a.passed,a.total,JSON.stringify(a.reports.flatMap(r=>r.cases.filter(c=>!c.pass))));
const files=new Map();let corpusOccurrences=0;
for(const r of SENSE_RECORDS){const req=corpusRequest("Corpus morphology "+r.reference);assert.ok(req?.source,r.id);const {source,chapter,verse}=req;let raw=files.get(source.file);if(!raw){raw=readFileSync("public/sharp-corpus/"+source.file,"utf8");files.set(source.file,raw);}
 const hits=source.kind==="greek"?parseGreekVerse(raw,chapter,verse)?.tokens?.filter(t=>t.strongs.includes(r.code)):parseHebrewVerse(raw,source.id,chapter,verse)?.filter(t=>t.lemma.split("/").some(x=>x.trim().split(" ")[0]===r.code.slice(1)));
 assert.ok(hits?.length,"Missing corpus occurrence: "+r.id+" "+r.reference+" "+r.code);corpusOccurrences++;
}
const reports=[];
for(const edition of ["KJV","ASV","WEB","YLT"]){const bible=makeBible(JSON.parse(readFileSync("public/bibles/"+edition.toLowerCase()+".json","utf8")),edition);let queries=0,citations=0;
 const qs=[...SENSE_RECORDS.map(r=>"Semantic sense "+r.reference+"; "+r.code),...IDIOM_RECORDS.map(r=>"Biblical idiom "+r.id+"; "+r.reference),...new Set(SENSE_RECORDS.map(r=>"Lemma profile "+r.code)),...new Set(SENSE_RECORDS.map(r=>r.code))].map(x=>/^[GH]\d+$/.test(x)?"Compare senses "+x+"; "+SENSE_RECORDS.filter(r=>r.code===x).map(r=>r.reference).join("; "):x);
 for(const q of qs){const r=semanticAnswer(q,bible,parseReferences);assert.ok(r?.semantic.records.length,q);assert.ok(!r.semantic.missing.length,JSON.stringify({edition,q,missing:r.semantic.missing}));assert.ok(r.citations.length&&r.citations.every(c=>c.translation===edition&&bible.validate(c)),q);assert.equal(new Set(r.citations.map(c=>c.id)).size,r.citations.length);queries++;citations+=r.citations.length;}
 reports.push({edition,queries,citations});
}
console.log("PHASE12I_VERIFICATION "+JSON.stringify({structural:a.passed,corpusOccurrences,reports}));
