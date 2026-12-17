import { DISCOURSE_RECORDS } from "../../data/discourseStudies";
import { retrieveCatalogRange } from "./catalogStudy";
const normalize = s => String(s??"").trim().replace(/[?.!]+$/,"").replace(/\s+/g," ").toLowerCase();
export const DISCOURSE_EXAMPLES = ["Discourse speaker John 18:36","Discourse referent Galatians 3:16","Discourse sequence Mark 5:35","Discourse argument 1 Corinthians 15:14","Discourse condition Ezekiel 18:21","Discourse quotation Mark 14:62","Discourse theme John 20:31"];
const modes=["speaker","referent","sequence","argument","condition","quotation","theme"];
export function routeDiscourse(input) {
 const q=normalize(input);
 if(q.length>500)return null;
 const m=q.match(/^discourse\s+(speaker|referent|sequence|argument|condition|quotation|theme)\s+(.+)$/);
 if(m)return {kind:m[1],selector:m[2]};
 const patterns=[["speaker",/^who (?:is speaking|speaks) in (.+)$/],["sequence",/^what is the narrative sequence in (.+)$/],["argument",/^what is the argument in (.+)$/],["condition",/^what are the conditions in (.+)$/],["quotation",/^what is quoted or alluded to in (.+)$/],["theme",/^what is the theme of (.+)$/]];
 for(const [kind,re] of patterns){const n=q.match(re);if(n&&findRecord(kind,n[1]))return {kind,selector:n[1]};}
 return null;
}
function findRecord(kind,selector){
 const matches=DISCOURSE_RECORDS.filter(r=>r.kind===kind&&[r.id,r.anchor,r.title].some(x=>normalize(x)===normalize(selector)));
 return matches.length===1?matches[0]:null;
}
export function discourseAnswer(input,bible,parse){
 const route=routeDiscourse(input);if(!route)return null;
 const result={kind:route.kind,status:"insufficient indexed evidence",records:[],missing:[],qualification:"Curated passage-level discourse annotations, not an automatic pronoun resolver, complete commentary or doctrinal verdict."};
 const row=findRecord(route.kind,route.selector),map=new Map();
 if(!row)result.missing.push("No exact indexed discourse study. No conclusion was drawn about that passage.");
 else {
   for(const ref of row.contexts){
     const verses=bible&&parse?retrieveCatalogRange(bible,ref,parse):null;
     if(!verses)result.missing.push("Required context not fully available: "+ref);
     else for(const v of verses)map.set(v.id,v);
   }
   if(!result.missing.length&&(![...map.values()].some(v=>v.reference===row.anchor)||map.size>80))result.missing.push("Anchor missing or evidence limit exceeded.");
   if(result.missing.length){map.clear();result.status="context unavailable";}
   else{result.status="indexed discourse study";result.records.push(row);}
 }
 return {text:["Biblical discourse: "+route.kind,"Status: "+result.status,...result.records.flatMap(r=>[r.title+" — "+r.anchor,...r.observations,"Context: "+r.contexts.join("; "),"Limit: "+r.limit]),...result.missing,result.qualification].join("\n\n"),citations:[...map.values()],suggestions:DISCOURSE_EXAMPLES,discourse:result};
}
// Isolated fixture exercises the real range-retrieval path; live edition tests run separately.
function fixture(row){
 const verses=new Map();
 for(const ref of row.contexts){
   const [,book,chapter,start,end]=ref.match(/^(.+) (\d+):(\d+)(?:-(\d+))?$/);
   for(let n=Number(start);n<=Number(end||start);n++){const reference=book+" "+chapter+":"+n;verses.set(reference,{id:"fixture:"+reference,reference,translation:"fixture",text:"fixture"});}
 }
 return {bible:{get:p=>{const v=verses.get(p.book+" "+p.chapter+":"+p.verse);return v?[v]:[];},validate:v=>verses.get(v.reference)===v},parse:s=>{const m=s.match(/^(.+) (\d+):(\d+)$/);return m?[{book:m[1],chapter:Number(m[2]),verse:Number(m[3])}]:[];},verses};
}
export function runPhase12JAudit(){
 const reports=[];const run=(stage,fn)=>{const cases=[];const check=(name,f)=>{try{cases.push({name,pass:!!f()})}catch{cases.push({name,pass:false})}};fn(check);reports.push({stage,total:cases.length,passed:cases.filter(c=>c.pass).length,cases});};
 for(const kind of modes){const rows=DISCOURSE_RECORDS.filter(r=>r.kind===kind);run(rows[0]?.stage+" "+kind,check=>{
  check("two indexed records",()=>rows.length===2);
  for(const row of rows){const q="Discourse "+kind+" "+row.id;
   check(row.id+" exact ID",()=>findRecord(kind,row.id)===row);
   check(row.id+" exact anchor",()=>findRecord(kind,row.anchor)===row);
   check(row.id+" unique",()=>DISCOURSE_RECORDS.filter(r=>r.id===row.id).length===1);
   check(row.id+" annotations",()=>row.observations.length===2&&row.limit.length>15&&row.contexts.length>0);
   check(row.id+" verified fixture",()=>{const f=fixture(row),a=discourseAnswer(q,f.bible,f.parse);return a.discourse.records[0]===row&&a.citations.length===f.verses.size&&a.citations.some(v=>v.reference===row.anchor);});
   check(row.id+" missing context withheld",()=>{const f=fixture(row);f.verses.delete([...f.verses.keys()].pop());const a=discourseAnswer(q,f.bible,f.parse);return a.discourse.status==="context unavailable"&&!a.citations.length&&!a.discourse.records.length;});
   check(row.id+" wrong category",()=>!findRecord(modes.find(m=>m!==kind),row.id));
  }
 });}
 run("12J.8 integrated routing",check=>{
  for(const q of DISCOURSE_EXAMPLES)check(q,()=>!!routeDiscourse(q)&&discourseAnswer(q).discourse.status==="context unavailable");
  for(const q of ["Explain John 1:1","Semantic sense John 1:1; G3056","Corpus morphology John 10:30","Who is speaking in John 99:99?","Cross study Nathan"])check("preserve "+q,()=>routeDiscourse(q)===null);
  for(const q of ["Discourse speaker unknown","Discourse quotation John 1:1","Discourse theme John 20:31; John 1:1"])check("unknown "+q,()=>discourseAnswer(q).discourse.status==="insufficient indexed evidence"&&!discourseAnswer(q).citations.length);
  check("natural indexed question",()=>routeDiscourse("Who is speaking in John 18:36?")?.kind==="speaker");
  check("length bound",()=>routeDiscourse("Discourse theme "+"x".repeat(501))===null);
 });
 return {reports,total:reports.reduce((n,r)=>n+r.total,0),passed:reports.reduce((n,r)=>n+r.passed,0),kind:"Structural and synthetic retrieval checks; not scholarly validation or open-ended comprehension."};
}
