import {INTERTEXT_RECORDS} from "../../data/intertextStudies";
import {retrieveCatalogRange} from "./catalogStudy";
const norm=s=>String(s??"").trim().replace(/[?.!]+$/,"").replace(/\s+/g," ").toLowerCase();
export const INTERTEXT_CLASSES={
 "explicit-named":"Named scriptural citation",
 "explicit-formula":"Scriptural quotation or command, source not named in immediate verse",
 "probable-allusion":"Probable allusion; editorial classification",
 "narrative-parallel":"Parallel account; not an assertion of dependence",
 "explicit-fulfillment":"Explicit fulfillment formula",
 "explicit-application":"Explicit scriptural application",
 "explicit-type":"Explicitly identified type",
 "explicit-analogy":"Explicit figurative analogy",
 "thematic-development":"Thematic development; may include direct citation"
};
const kinds=["quotation","allusion","parallel","fulfillment","typology","theme"];
export const INTERTEXT_EXAMPLES=["Intertext quotation Matthew 4:4","Intertext allusion Mark 14:62","Intertext parallel Matthew 3:16","Intertext fulfillment Matthew 1:22","Intertext typology Romans 5:14","Intertext theme Hebrews 8:8","Intertext evidence Mark 14:62","Intertext compare Daniel 7:13; Mark 14:62"];
export function routeIntertext(input){
 const q=norm(input);if(q.length>500)return null;
 const m=q.match(/^intertext (quotation|allusion|parallel|fulfillment|typology|theme|evidence|compare)\s+(.+)$/);
 if(m)return {kind:m[1],parts:m[2].split(";").map(norm)};
 // Natural-language templates are deliberately restricted to known exact endpoints.
 const n=q.match(/^what (?:scripture|passage) is (?:quoted|alluded to) in (.+)$/);
 if(n){const kind=q.includes("alluded to")?"allusion":"quotation";if(findRows({kind,parts:[n[1]]}).length)return {kind,parts:[n[1]]};}
 return null;
}
function findRows(route){
 const {kind,parts}=route;if(parts.some(p=>!p))return [];
 if(kind==="compare"){
  if(parts.length!==2||parts[0]===parts[1])return [];
  return INTERTEXT_RECORDS.filter(r=>[norm(r.source),norm(r.target)].every(x=>parts.includes(x)));
 }
 if(parts.length!==1)return [];
 const [selector]=parts;
 return INTERTEXT_RECORDS.filter(r=>(kind==="evidence"||r.kind===kind)&&([r.id,r.source,r.target].some(x=>norm(x)===selector)||(kind==="evidence"&&r.evidence===selector)));
}
export function intertextAnswer(input,bible,parse){
 const route=routeIntertext(input);if(!route)return null;
 const result={kind:route.kind,status:"insufficient indexed evidence",records:[],missing:[],qualification:"Selected, curated intertextual annotations. A textual parallel alone is not proof of literary dependence, prophecy, or doctrinal equivalence. Evidence classes are categorical, not confidence scores."};
 const rows=findRows(route),map=new Map();
 if(!rows.length)result.missing.push("No exact indexed relationship matches this request; no inference was made.");
 for(const row of rows){
  const local=new Map(),sourceIds=new Set(),targetIds=new Set(),missing=[];
  for(const [refs,ids] of [[row.sourceContext,sourceIds],[row.targetContext,targetIds]]){
   for(const ref of refs){
    const verses=bible&&parse?retrieveCatalogRange(bible,ref,parse):null;
    if(!verses){missing.push(ref);continue;}
    for(const v of verses){local.set(v.id,v);ids.add(v.id);}
   }
  }
  if(missing.length||!Array.from(sourceIds).some(id=>local.get(id)?.reference===row.source)||!Array.from(targetIds).some(id=>local.get(id)?.reference===row.target)){
   result.missing.push(row.id+": required source or target context unavailable"+(missing.length?": "+missing.join("; "):""));continue;
  }
  if(new Set([...map.keys(),...local.keys()]).size>80){result.missing.push(row.id+": evidence limit reached; narrow the request");continue;}
  for(const [id,v] of local)map.set(id,v);
  result.records.push({...row,evidenceLabel:INTERTEXT_CLASSES[row.evidence],sourceIds:[...sourceIds],targetIds:[...targetIds]});
 }
 if(rows.length)result.status=result.records.length===rows.length?"indexed intertextual study":result.records.length?"partial indexed evidence":"context unavailable";
 return {text:["Biblical intertextual investigation", "Status: "+result.status,...result.records.flatMap(r=>[r.source+" → "+r.target,r.evidenceLabel,r.observation,"Source/account A: "+r.sourceContext.join("; "),"Target/account B: "+r.targetContext.join("; "),"Limit: "+r.limit]),...result.missing,result.qualification].join("\n\n"),citations:[...map.values()],suggestions:INTERTEXT_EXAMPLES,intertext:result};
}
function fixture(rows){
 const verses=new Map();for(const row of rows)for(const ref of [...row.sourceContext,...row.targetContext]){
  const [,book,chapter,start,end]=ref.match(/^(.+) (\d+):(\d+)(?:-(\d+))?$/);
  for(let n=Number(start);n<=Number(end||start);n++){const reference=book+" "+chapter+":"+n;verses.set(reference,{id:"fixture:"+reference,reference,translation:"fixture",text:"fixture"});}
 }
 return {verses,bible:{get:p=>{const v=verses.get(p.book+" "+p.chapter+":"+p.verse);return v?[v]:[];},validate:v=>verses.get(v.reference)===v},parse:s=>{const m=s.match(/^(.+) (\d+):(\d+)$/);return m?[{book:m[1],chapter:Number(m[2]),verse:Number(m[3])}]:[];}};
}
export function runPhase12KAudit(){
 const reports=[];const run=(stage,fn)=>{const cases=[];const check=(name,f)=>{try{cases.push({name,pass:!!f()})}catch{cases.push({name,pass:false})}};fn(check);reports.push({stage,total:cases.length,passed:cases.filter(c=>c.pass).length,cases});};
 const expected={quotation:["explicit-named","explicit-formula"],allusion:["probable-allusion"],parallel:["narrative-parallel"],fulfillment:["explicit-fulfillment","explicit-application"],typology:["explicit-type","explicit-analogy"],theme:["thematic-development"]};
 for(const kind of kinds){const rows=INTERTEXT_RECORDS.filter(r=>r.kind===kind);run(rows[0]?.stage+" "+kind,check=>{
  check("four records",()=>rows.length===4);
  for(const row of rows){
   const query="Intertext "+kind+" "+row.id;
   check(row.id+" unique",()=>INTERTEXT_RECORDS.filter(r=>r.id===row.id).length===1);
   check(row.id+" category",()=>expected[kind].includes(row.evidence)&&!!INTERTEXT_CLASSES[row.evidence]);
   check(row.id+" exact ID route",()=>findRows(routeIntertext(query))[0]===row);
   check(row.id+" source endpoint",()=>findRows(routeIntertext("Intertext "+kind+" "+row.source)).includes(row));
   check(row.id+" target endpoint",()=>findRows(routeIntertext("Intertext "+kind+" "+row.target)).includes(row));
   check(row.id+" context and annotation",()=>row.source!==row.target&&row.sourceContext.length>0&&row.targetContext.length>0&&row.observation.length>20&&row.limit.length>20);
   check(row.id+" both evidence groups",()=>{const f=fixture([row]),a=intertextAnswer(query,f.bible,f.parse),r=a.intertext.records[0];return r.id===row.id&&a.citations.length===f.verses.size&&r.sourceIds.includes("fixture:"+row.source)&&r.targetIds.includes("fixture:"+row.target)&&r.sourceIds.every(id=>a.citations.some(c=>c.id===id))&&r.targetIds.every(id=>a.citations.some(c=>c.id===id));});
   check(row.id+" missing source withheld",()=>{const f=fixture([row]);f.verses.delete(row.source);const a=intertextAnswer(query,f.bible,f.parse);return a.intertext.status==="context unavailable"&&!a.citations.length&&!a.intertext.records.length;});
   check(row.id+" missing target withheld",()=>{const f=fixture([row]);f.verses.delete(row.target);const a=intertextAnswer(query,f.bible,f.parse);return a.intertext.status==="context unavailable"&&!a.citations.length&&!a.intertext.records.length;});
  }
 });}
 run("12K.7 evidence classification",check=>{
  for(const row of INTERTEXT_RECORDS)check(row.id+" evidence label",()=>{const f=fixture([row]);const a=intertextAnswer("Intertext evidence "+row.id,f.bible,f.parse);return a.intertext.records[0].evidence===row.evidence&&a.intertext.records[0].evidenceLabel===INTERTEXT_CLASSES[row.evidence];});
  for(const label of Object.keys(INTERTEXT_CLASSES))check("class filter "+label,()=>{const all=findRows({kind:"evidence",parts:[label]});return all.length>0&&all.every(r=>r.evidence===label);});
  check("allusions never direct quotation",()=>findRows({kind:"allusion",parts:["mark 14:62"]}).length===2&&findRows({kind:"quotation",parts:["mark 14:62"]}).length===0);
  check("strict fulfillment separate from application",()=>findRows({kind:"evidence",parts:["explicit-fulfillment"]}).every(r=>r.evidence==="explicit-fulfillment"));
 });
 run("12K.8 integrated routing",check=>{
  for(const q of INTERTEXT_EXAMPLES)check(q,()=>!!routeIntertext(q)&&intertextAnswer(q).intertext.status==="context unavailable");
  for(const q of ["Discourse quotation Mark 14:62","Semantic sense John 1:1; G3056","Corpus morphology John 1:1","Compare concepts son of man","What passage is quoted in John 99:99?"])check("preserve "+q,()=>routeIntertext(q)===null);
  for(const q of ["Intertext compare Daniel 7:13; John 1:1","Intertext compare Mark 14:62; Mark 14:62","Intertext compare Daniel 7:13","Intertext quotation Mark 14:62","Intertext allusion unknown"])check("unsupported "+q,()=>intertextAnswer(q).intertext.status==="insufficient indexed evidence"&&!intertextAnswer(q).citations.length);
  check("direction preserved on reverse query",()=>findRows(routeIntertext("Intertext compare Mark 14:62; Daniel 7:13"))[0].source==="Daniel 7:13");
  check("both Mark allusions",()=>{const rows=findRows(routeIntertext("Intertext allusion Mark 14:62"));const f=fixture(rows),a=intertextAnswer("Intertext allusion Mark 14:62",f.bible,f.parse);return a.intertext.records.length===2&&new Set(a.citations.map(v=>v.id)).size===a.citations.length;});
  check("partial evidence transparent",()=>{const rows=findRows(routeIntertext("Intertext allusion Mark 14:62"));const f=fixture(rows);f.verses.delete("Daniel 7:13");const a=intertextAnswer("Intertext allusion Mark 14:62",f.bible,f.parse);return a.intertext.status==="partial indexed evidence"&&a.intertext.records.length===1&&!a.citations.some(v=>v.reference.startsWith("Daniel "));});
  check("known natural query",()=>routeIntertext("What scripture is quoted in Matthew 4:4?")?.kind==="quotation");
  check("length guard",()=>routeIntertext("Intertext evidence "+"x".repeat(501))===null);
 });
 return {reports,total:reports.reduce((n,r)=>n+r.total,0),passed:reports.reduce((n,r)=>n+r.passed,0),kind:"Structural and synthetic retrieval checks; not independent scholarship or exhaustive intertextual discovery."};
}
