import {GRAMMAR_RECORDS} from "../../data/semanticGrammar";
import {morphologyLookup} from "./morphology";
const norm=s=>String(s??"").trim().toLowerCase().replace(/\s+/g," ");
export function findGrammar(query){const q=norm(query);return GRAMMAR_RECORDS.filter(r=>q&&(norm(r.id)===q||norm(r.reference)===q));}
export function runGrammarAudit(){const cases=[];const check=(name,f)=>{try{cases.push({name,pass:!!f()})}catch{cases.push({name,pass:false})}};
for(const r of GRAMMAR_RECORDS){check(r.id+" id",()=>findGrammar(r.id)[0]===r);check(r.id+" reference",()=>findGrammar(r.reference).length===1);check(r.id+" morphology anchors",()=>r.codes.every(c=>morphologyLookup(r.reference,c).length>0));check(r.id+" explicit limits",()=>r.limit.length>45);check(r.id+" contextual reference",()=>r.context.split(":")[0]===r.reference.split(":")[0]);}
check("unknown",()=>findGrammar("John 99:99").length===0);check("empty",()=>findGrammar("").length===0);check("no substring",()=>findGrammar("John").length===0);check("unique ids",()=>new Set(GRAMMAR_RECORDS.map(r=>r.id)).size===GRAMMAR_RECORDS.length);
return {total:cases.length,passed:cases.filter(c=>c.pass).length,cases};}
