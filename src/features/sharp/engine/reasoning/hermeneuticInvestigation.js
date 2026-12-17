import {HERMENEUTIC_RECORDS} from "../../data/hermeneuticStudies";
import {retrieveCatalogRange} from "./catalogStudy";
const norm=s=>String(s??"").trim().replace(/[?.!]+$/,"").replace(/\s+/g," ").toLowerCase();
const kinds=["genre","function","covenant","context","framework","prooftext"];
export const HERMENEUTIC_STATUS={"textually-supported":"Supported by the selected passages","contradicted":"Conflicts with the selected passages","not-established":"Not established by the selected passages"};
export const HERMENEUTIC_EXAMPLES=["Hermeneutic genre Psalms 23:1","Hermeneutic function Judges 6:37","Hermeneutic covenant Exodus 31:13","Hermeneutic context Philippians 4:13","Hermeneutic framework Colossians 2:16","Hermeneutic prooftext Matthew 7:1","Hermeneutic assess philippians-strength; overreach"];
export function routeHermeneutic(input){
 const q=norm(input);if(q.length>500)return null;
 const m=q.match(/^hermeneutic (genre|function|covenant|context|framework|prooftext|assess)\s+(.+)$/);
 if(m)return {kind:m[1],parts:m[2].split(";").map(norm)};
 const n=q.match(/^what (?:is the genre of|is the context of) (.+)$/);
 if(n){const kind=q.includes("genre of")?"genre":"context";if(findRows({kind,parts:[n[1]]}).length)return {kind,parts:[n[1]]};}
 return null;
}
function findRows(route){
 const {kind,parts}=route;if(parts.some(p=>!p)||parts.length!==(kind==="assess"?2:1))return [];
 if(kind==="assess"&&!["bounded","overreach"].includes(parts[1]))return [];
 const matches=HERMENEUTIC_RECORDS.filter(r=>(kind==="assess"||r.kind===kind)&&[r.id,r.anchor,r.title].some(x=>norm(x)===parts[0]));
 return kind==="assess"&&matches.length!==1?[]:matches;
}
export function hermeneuticAnswer(input,bible,parse){
 const route=routeHermeneutic(input);if(!route)return null;
 const result={kind:route.kind,status:"insufficient indexed evidence",records:[],missing:[],qualification:"Curated passage-level observations and example claims, not unrestricted interpretation, automatic fallacy detection or a final doctrinal verdict. Assessment labels concern only the selected contexts and exact indexed claim."};
 const rows=findRows(route),map=new Map();
 if(!rows.length)result.missing.push("No exact indexed study or candidate matches. An unmatched claim has not been assessed.");
 for(const row of rows){
  const local=new Map(),missing=[];
  for(const ref of row.contexts){
   const verses=bible&&parse?retrieveCatalogRange(bible,ref,parse):null;
   if(!verses)missing.push(ref);else for(const v of verses)local.set(v.id,v);
  }
  if(missing.length||![...local.values()].some(v=>v.reference===row.anchor)){result.missing.push(row.id+": required context unavailable"+(missing.length?": "+missing.join("; "):""));continue;}
  if(new Set([...map.keys(),...local.keys()]).size>80){result.missing.push(row.id+": evidence limit reached");continue;}
  for(const [id,v] of local)map.set(id,v);
  const {candidates,...base}=row;
  const selected=route.kind==="assess"?candidates.filter(c=>c.id===route.parts[1]):candidates;
  result.records.push({...base,assessments:selected.map(c=>({...c,label:HERMENEUTIC_STATUS[c.status],sourceIds:[...local.keys()]})),sourceIds:[...local.keys()]});
 }
 if(rows.length)result.status=result.records.length===rows.length?"indexed hermeneutical study":result.records.length?"partial indexed evidence":"context unavailable";
 return {text:["Biblical hermeneutical investigation","Status: "+result.status,...result.records.flatMap(r=>[r.title+" — "+r.anchor,"Classification: "+r.classification,r.observation,"Interpretive rule: "+r.rule,"Context: "+r.contexts.join("; "),...r.assessments.map(a=>a.text+" — "+a.label)]),...result.missing,result.qualification].join("\n\n"),citations:[...map.values()],suggestions:HERMENEUTIC_EXAMPLES,hermeneutic:result};
}
function fixture(rows){
 const verses=new Map();for(const row of rows)for(const ref of row.contexts){
  const [,book,chapter,start,end]=ref.match(/^(.+) (\d+):(\d+)(?:-(\d+))?$/);
  for(let n=Number(start);n<=Number(end||start);n++){const reference=book+" "+chapter+":"+n;verses.set(reference,{id:"fixture:"+reference,reference,translation:"fixture",text:"fixture"});}
 }
 return {verses,bible:{get:p=>{const v=verses.get(p.book+" "+p.chapter+":"+p.verse);return v?[v]:[];},validate:v=>verses.get(v.reference)===v},parse:s=>{const m=s.match(/^(.+) (\d+):(\d+)$/);return m?[{book:m[1],chapter:Number(m[2]),verse:Number(m[3])}]:[];}};
}
export function runPhase12LAudit(){
 const reports=[];const run=(stage,fn)=>{const cases=[];const check=(name,f)=>{try{cases.push({name,pass:!!f()})}catch{cases.push({name,pass:false})}};fn(check);reports.push({stage,total:cases.length,passed:cases.filter(c=>c.pass).length,cases});};
 for(const kind of kinds){const rows=HERMENEUTIC_RECORDS.filter(r=>r.kind===kind);run(rows[0]?.stage+" "+kind,check=>{
  check("four records",()=>rows.length===4);
  for(const row of rows){
   const q="Hermeneutic "+kind+" "+row.id;
   check(row.id+" unique",()=>HERMENEUTIC_RECORDS.filter(r=>r.id===row.id).length===1);
   check(row.id+" exact anchor",()=>findRows(routeHermeneutic("Hermeneutic "+kind+" "+row.anchor)).includes(row));
   check(row.id+" exact ID",()=>findRows(routeHermeneutic(q))[0]===row);
   check(row.id+" distinct category",()=>!findRows(routeHermeneutic("Hermeneutic "+kinds.find(k=>k!==kind)+" "+row.id)).length);
   check(row.id+" scoped notes",()=>row.contexts.length>0&&row.classification.length>4&&row.observation.length>20&&row.rule.length>20);
   check(row.id+" evidence attached",()=>{const f=fixture([row]),a=hermeneuticAnswer(q,f.bible,f.parse),r=a.hermeneutic.records[0];return r.id===row.id&&a.citations.length===f.verses.size&&r.sourceIds.includes("fixture:"+row.anchor)&&r.assessments.length===2&&r.assessments.every(c=>c.sourceIds.length===a.citations.length);});
   check(row.id+" missing anchor withheld",()=>{const f=fixture([row]);f.verses.delete(row.anchor);const a=hermeneuticAnswer(q,f.bible,f.parse);return a.hermeneutic.status==="context unavailable"&&!a.citations.length&&!a.hermeneutic.records.length;});
   check(row.id+" missing surrounding context withheld",()=>{const f=fixture([row]);f.verses.delete([...f.verses.keys()].find(x=>x!==row.anchor));const a=hermeneuticAnswer(q,f.bible,f.parse);return a.hermeneutic.status==="context unavailable"&&!a.citations.length&&!a.hermeneutic.records.length;});
  }
 });}
 run("12L.7 evidence assessment",check=>{
  for(const row of HERMENEUTIC_RECORDS){
   for(const candidate of row.candidates)check(row.id+" "+candidate.id,()=>{const f=fixture([row]),a=hermeneuticAnswer("Hermeneutic assess "+row.id+"; "+candidate.id,f.bible,f.parse),r=a.hermeneutic.records[0];return r.assessments.length===1&&r.assessments[0].text===candidate.text&&r.assessments[0].status===candidate.status&&r.assessments[0].label===HERMENEUTIC_STATUS[candidate.status]&&r.assessments[0].sourceIds.length===a.citations.length;});
   check(row.id+" distinct candidate classifications",()=>row.candidates.length===2&&row.candidates[0].status==="textually-supported"&&["not-established","contradicted"].includes(row.candidates[1].status));
  }
  check("not established is not contradiction",()=>HERMENEUTIC_STATUS["not-established"]!==HERMENEUTIC_STATUS.contradicted);
  check("all three classifications represented",()=>Object.keys(HERMENEUTIC_STATUS).every(s=>HERMENEUTIC_RECORDS.some(r=>r.candidates.some(c=>c.status===s))));
 });
 run("12L.8 integrated routing",check=>{
  for(const q of HERMENEUTIC_EXAMPLES)check(q,()=>!!routeHermeneutic(q)&&hermeneuticAnswer(q).hermeneutic.status==="context unavailable");
  for(const q of ["Intertext quotation Matthew 4:4","Discourse quotation Mark 14:62","Semantic sense John 1:1; G3056","Corpus morphology John 1:1","What is the context of John 99:99?"])check("preserve "+q,()=>routeHermeneutic(q)===null);
  for(const q of ["Hermeneutic genre unknown","Hermeneutic assess sabbath-readings","Hermeneutic assess sabbath-readings; any arbitrary claim","Hermeneutic assess unknown; bounded","Hermeneutic context Philippians 4:13; John 1:1"])check("unsupported "+q,()=>hermeneuticAnswer(q).hermeneutic.status==="insufficient indexed evidence"&&!hermeneuticAnswer(q).citations.length);
  check("natural known genre",()=>routeHermeneutic("What is the genre of Psalms 23:1?")?.kind==="genre");
  check("natural known context",()=>routeHermeneutic("What is the context of Philippians 4:13?")?.kind==="context");
  check("assessment no Bible withheld",()=>hermeneuticAnswer("Hermeneutic assess sabbath-readings; bounded").hermeneutic.records.length===0);
  check("invalid citation withheld",()=>{const r=HERMENEUTIC_RECORDS[0],f=fixture([r]);f.bible.validate=()=>false;return hermeneuticAnswer("Hermeneutic genre "+r.id,f.bible,f.parse).citations.length===0;});
  check("length guard",()=>routeHermeneutic("Hermeneutic genre "+"x".repeat(501))===null);
 });
 return {reports,total:reports.reduce((n,r)=>n+r.total,0),passed:reports.reduce((n,r)=>n+r.passed,0),kind:"Structural, candidate-label and synthetic retrieval checks; not a scholarly validation or unrestricted interpretation engine."};
}
