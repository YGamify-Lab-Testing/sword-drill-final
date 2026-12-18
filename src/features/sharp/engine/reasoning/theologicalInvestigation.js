import {THEOLOGICAL_RECORDS,THEOLOGY_KINDS} from "../../data/theologicalStudies.js";
const norm=s=>String(s??"").trim().replace(/[?.!]+$/,"").replace(/\s+/g," ").toLowerCase();
const byId=id=>THEOLOGICAL_RECORDS.find(r=>r.id===id);
export const THEOLOGY_LABELS={"textually-supported":"Supported within selected passages","contradicted":"Conflicts with selected passages","not-established":"Not established by selected passages"};
export const THEOLOGY_EXAMPLES=["Theology concept holiness","Theology christology preexistence","Theology pneumatology spirit-person","Theology salvation grace-faith","Theology covenant new-covenant","Theology eschatology resurrection","Theology consistency sabbath-readings","Theology assess preexistence; alternative","Theology connect preexistence; incarnation"];
const natural={"was jesus a son before the incarnation":"preexistence","did jesus exist before the incarnation":"preexistence","is the holy spirit god":"spirit-divine","what is the new covenant":"new-covenant"};
export function routeTheology(input){
 const q=norm(input);if(q.length>500)return null;
 if(Object.hasOwn(natural,q)){const r=byId(natural[q]);return {kind:r.kind,parts:[r.id]};}
 const m=q.match(/^theology(?:\s+(\S+))?(?:\s+(.+))?$/);
 return m?{kind:m[1]||"",parts:(m[2]||"").split(";").map(norm)}:null;
}
function select(route){
 const {kind,parts}=route;if(parts.some(p=>!p))return [];
 if(kind==="connect"){
  if(parts.length!==2||parts[0]===parts[1])return [];
  const a=byId(parts[0]),b=byId(parts[1]);
  return a&&b&&(a.links.includes(b.id)||b.links.includes(a.id))?[a,b]:[];
 }
 if(kind==="assess"){
  const row=byId(parts[0]);return parts.length===2&&row?.candidates.some(c=>c.id===parts[1])?[row]:[];
 }
 if(!THEOLOGY_KINDS.includes(kind)||parts.length!==1)return [];
 const rows=THEOLOGICAL_RECORDS.filter(r=>r.kind===kind&&[r.id,r.title].some(x=>norm(x)===parts[0]));return rows.length===1?rows:[];
}
const range=/^([1-3]?\s*[A-Za-z][A-Za-z ]*?)\s+(\d+):(\d+)(?:-(\d+))?$/;
function expand(ref){
 const m=ref.match(range);if(!m)return [];
 const chapter=Number(m[2]),start=Number(m[3]),end=Number(m[4]||m[3]);
 if(chapter<1||start<1||end<start||end-start>79)return [];
 return Array.from({length:end-start+1},(_,i)=>({book:m[1],chapter,verse:start+i,reference:m[1]+" "+chapter+":"+(start+i)}));
}
function evidence(row,bible,parse){
 const collected=new Map();
 if(!bible||!parse)return null;
 for(const ref of row.contexts){
  const expected=expand(ref);if(!expected.length)return null;
  for(const p of expected){
   const resolved=parse(p.reference);if(resolved.length!==1||resolved[0].verse!==p.verse||resolved[0].chapter!==p.chapter||resolved[0].endChapter||resolved[0].book!==p.book)return null;
   const found=bible.get(resolved[0]);
   if(found.length!==1||!bible.validate(found[0])||found[0].reference!==p.reference||!found[0].text?.trim()||found[0].translation!==bible.translation)return null;
   if(collected.has(found[0].id)&&collected.get(found[0].id).reference!==p.reference)return null;
   collected.set(found[0].id,found[0]);
  }
 }
 return collected;
}
export function theologyAnswer(input,bible,parse){
 const route=routeTheology(input);if(!route)return null;
 const rows=select(route),result={kind:route.kind,status:"insufficient indexed evidence",records:[],missing:[],connection:null,qualification:"Curated passage-level observations and bounded example claims, not unrestricted theological adjudication. Citation availability is not proof of entailment. A thematic graph link is not a logical implication or denominational definition."};
 const sources=new Map(),records=[];
 if(!rows.length)result.missing.push("No exact indexed study, claim or concept link matches. No conclusion was drawn.");
 for(const row of rows){
  const local=evidence(row,bible,parse);if(!local){result.missing.push(row.id+": required passage context unavailable in selected edition");continue;}
  for(const [id,v] of local)sources.set(id,v);
  const {candidates,...base}=row,selected=route.kind==="assess"?candidates.filter(c=>c.id===route.parts[1]):candidates;
  records.push({...base,sourceIds:[...local.keys()],assessments:selected.map(c=>({...c,label:THEOLOGY_LABELS[c.status],sourceIds:[...local.keys()]}))});
 }
 // All-or-nothing for linked studies; never display an incomplete comparison.
 if(rows.length&&records.length===rows.length&&sources.size<=100){
  result.status="indexed theological study";result.records=records;
  if(route.kind==="connect")result.connection={from:rows[0].id,to:rows[1].id,type:"curated thematic relationship",sourceIds:[...sources.keys()]};
 }else{sources.clear();if(rows.length){result.status="context unavailable";if(records.length===rows.length)result.missing.push("Evidence limit exceeded.");}}
 return {text:["Biblical theological investigation","Status: "+result.status,...result.records.flatMap(r=>[r.title,r.observation,"Scope: "+r.limit,"Passages: "+r.contexts.join("; "),...r.assessments.map(c=>c.text+" — "+c.label)]),...(result.connection?["Connection: "+result.connection.from+" ↔ "+result.connection.to+" (thematic, not entailment)"]:[]),...result.missing,result.qualification].join("\n\n"),citations:[...sources.values()],suggestions:THEOLOGY_EXAMPLES,theology:result};
}
export function theologyFixture(rows=THEOLOGICAL_RECORDS){
 const verses=new Map();for(const row of rows)for(const ref of row.contexts)for(const p of expand(ref))verses.set(p.reference,{id:"fixture:"+p.reference,reference:p.reference,translation:"fixture",text:"fixture"});
 const bible={translation:"fixture",get:p=>{const v=verses.get(p.book+" "+p.chapter+":"+p.verse);return v?[v]:[];},validate:v=>verses.get(v.reference)===v};
 const parse=s=>{const m=s.match(range);return m?[{book:m[1],chapter:Number(m[2]),verse:Number(m[3])}]:[];};
 return {verses,bible,parse};
}
export function runPhase12MAudit(){
 const reports=[];const run=(stage,fn)=>{const cases=[];const check=(name,f)=>{try{cases.push({name,pass:!!f()})}catch{cases.push({name,pass:false})}};fn(check);reports.push({stage,total:cases.length,passed:cases.filter(c=>c.pass).length,cases});};
 THEOLOGY_KINDS.forEach((kind,i)=>run("12M."+(i+1)+" "+kind,check=>{
  const rows=THEOLOGICAL_RECORDS.filter(r=>r.kind===kind);check("four studies",()=>rows.length===4);
  for(const row of rows){
   const q="Theology "+kind+" "+row.id;
   check(row.id+" unique ID",()=>THEOLOGICAL_RECORDS.filter(x=>x.id===row.id).length===1&&row.stage==="12M."+(i+1));
   check(row.id+" valid thematic edges",()=>row.links.length>0&&new Set(row.links).size===row.links.length&&row.links.every(x=>x!==row.id&&!!byId(x)));
   check(row.id+" defined contexts",()=>row.contexts.every(x=>expand(x).length>0)&&row.observation.length>20&&row.limit.length>20);
   check(row.id+" validated evidence",()=>{const f=theologyFixture([row]),a=theologyAnswer(q,f.bible,f.parse);return a.theology.status==="indexed theological study"&&a.citations.length===f.verses.size&&a.theology.records[0].sourceIds.length===a.citations.length;});
   check(row.id+" title route",()=>select(routeTheology("Theology "+kind+" "+row.title))[0]===row);
   check(row.id+" distinct category",()=>select(routeTheology("Theology "+THEOLOGY_KINDS[(i+1)%7]+" "+row.id)).length===0);
   for(const c of row.candidates)check(row.id+" "+c.id+" scoped label",()=>{const f=theologyFixture([row]),a=theologyAnswer("Theology assess "+row.id+"; "+c.id,f.bible,f.parse),r=a.theology.records[0];return r.assessments.length===1&&r.assessments[0].status===c.status&&r.assessments[0].label===THEOLOGY_LABELS[c.status]&&r.assessments[0].sourceIds.length===a.citations.length;});
   check(row.id+" missing evidence withheld",()=>{const f=theologyFixture([row]);f.verses.delete([...f.verses.keys()].at(-1));const a=theologyAnswer(q,f.bible,f.parse);return a.theology.status==="context unavailable"&&!a.citations.length&&!a.theology.records.length;});
  }
 }));
 run("12M.8 integrated benchmark",check=>{
  const f=theologyFixture();
  for(const q of THEOLOGY_EXAMPLES)check(q,()=>theologyAnswer(q,f.bible,f.parse).theology.status==="indexed theological study");
  for(const q of ["Theology nonsense x","Theology assess preexistence; made-up claim","Theology connect holiness; spirit-person","Theology connect holiness; holiness","Theology","Theology concept holiness; mercy"])check("reject "+q,()=>{const a=theologyAnswer(q,f.bible,f.parse);return a.theology.status==="insufficient indexed evidence"&&!a.citations.length;});
  for(const q of ["Hermeneutic genre Psalms 23:1","Intertext quotation Matthew 4:4","Discourse quotation Mark 14:62","Semantic sense John 1:1; G3056","Corpus morphology John 1:1","Show John 1:1"])check("preserve "+q,()=>routeTheology(q)===null);
  for(const q of Object.keys(natural))check("natural "+q,()=>theologyAnswer(q,f.bible,f.parse).theology.status==="indexed theological study");
  const link="Theology connect preexistence; incarnation";
  check("link exact union",()=>{const a=theologyAnswer(link,f.bible,f.parse);return a.theology.records.length===2&&a.theology.connection.sourceIds.length===a.citations.length&&a.theology.records.every(r=>r.sourceIds.every(s=>a.theology.connection.sourceIds.includes(s)));});
  check("partial link withheld",()=>{const p=theologyFixture();p.verses.delete("Philippians 2:5");const a=theologyAnswer(link,p.bible,p.parse);return !a.theology.connection&&!a.citations.length&&!a.theology.records.length;});
  check("invalid citation withheld",()=>!theologyAnswer(THEOLOGY_EXAMPLES[0],{...f.bible,validate:()=>false},f.parse).citations.length);
  check("edition mismatch withheld",()=>!theologyAnswer(THEOLOGY_EXAMPLES[0],{...f.bible,translation:"wrong"},f.parse).citations.length);
  check("no Bible withheld",()=>!theologyAnswer(THEOLOGY_EXAMPLES[0]).citations.length);
  check("length guard",()=>routeTheology("Theology "+"x".repeat(501))===null);
  check("status distinction",()=>new Set(Object.values(THEOLOGY_LABELS)).size===3&&Object.keys(THEOLOGY_LABELS).every(s=>THEOLOGICAL_RECORDS.some(r=>r.candidates.some(c=>c.status===s))));
 });
 return {reports,total:reports.reduce((n,r)=>n+r.total,0),passed:reports.reduce((n,r)=>n+r.passed,0),kind:"Structural and synthetic retrieval checks, not independent scholarly validation."};
}
