import {RESEARCH_DOSSIERS} from "../../data/researchDossiers.js";
import {DYNAMIC_RESEARCH_INDEX} from "../../data/dynamicResearchIndex.js";
import {DYNAMIC_BENCHMARK,DYNAMIC_COMPARISONS} from "../../data/dynamicResearchBenchmark.js";
import {SCRIPTURAL_ARGUMENTS} from "../../data/scripturalArguments.js";
import {rankResearch,routeDynamicResearch,dynamicResearchFixture} from "./dynamicResearch.js";
import {sectionAnswer} from "./researchDossier.js";
import {retrieveCatalogRange} from "./catalogStudy.js";
import {epistemicAnswer} from "./epistemicEvaluation.js";
import {contextInferenceAnswer} from "./contextInference.js";
import {scripturalArgumentAnswer} from "./scripturalArgument.js";
const norm=s=>String(s??"").trim().toLowerCase();
const lookup=key=>DYNAMIC_RESEARCH_INDEX.find(r=>r.key===key);
const find=id=>RESEARCH_DOSSIERS.find(d=>d.id===norm(id));
const argumentFor=id=>SCRIPTURAL_ARGUMENTS.find(a=>a.id===id);
const scope="Bounded local research over indexed studies, not unrestricted theological inference. A complete plan means its selected tasks were verified, not that all biblical evidence was considered. Retries never turn missing passages into support; user assumptions and hypothetical bridges remain separate from Scripture.";
export const ADAPTIVE_EXAMPLES=["Adaptive plan preincarnate-son","Adaptive dossier preincarnate-son","Adaptive question What does G3056 mean in John 1:1?","Adaptive stress preincarnate-son; theology:preexistence","Adaptive revise preincarnate-son; incarnation","Adaptive retry"];
export function createAdaptiveSession(){
 let current=null;
 return {clear:()=>{current=null;},save:(edition,input)=>{current={edition,input};},get:edition=>current?.edition===edition?current.input:null};
}
export function routeAdaptive(input,session,edition){
 const raw=String(input??"").trim();if(!/^adaptive(?:\s|$)/i.test(raw))return null;
 const fail=error=>({error});if(raw.length>510)return fail("Research request exceeds length limit.");
 if(/^adaptive retry$/i.test(raw)){const prior=session?.get(edition);if(!prior)return fail("No previous adaptive investigation for this edition.");const r=routeAdaptive(prior);return {...r,retry:true};}
 const m=raw.match(/^adaptive\s+(plan|dossier|study|question|stress|revise)\s+(.+)$/i);if(!m)return fail("Use Adaptive plan, dossier, study, question, stress, revise or retry.");
 const mode=norm(m[1]),q=m[2].trim();
 if(mode==="question")return {mode,query:q,input:raw};
 const p=q.split(";").map(norm);if(p.some(x=>!x)||p.length!==(mode==="stress"||mode==="revise"?2:1))return fail("Invalid selectors.");
 if(mode==="study"){const row=lookup(p[0]);return row?{mode,row,input:raw}:fail("Unknown exact study.");}
 if(mode==="revise"){const a=argumentFor(p[0]);return a&&a.studies.includes(p[1])?{mode,argument:a,omit:p[1],input:raw}:fail("Choose an exact argument and one of its premises.");}
 const dossier=find(p[0]);if(!dossier)return fail("Unknown indexed dossier.");
 if(mode==="stress"&&!dossier.sections.some(s=>s.domain+":"+s.id===p[1]))return fail("Deferred study must belong to the selected dossier.");
 return {mode,dossier,defer:mode==="stress"?p[1]:null,input:raw};
}
const firstRef=r=>{const m=r.contexts[0].match(/^(.+ \d+:\d+)(?:-\d+)?$/);return m?.[1];};
const step=(id,kind,label,extra={})=>({id,kind,label,...extra});
export function planAdaptive(route,parse){
 if(route.error)return {error:route.error};
 const initial=[],groups=[],used=new Set();
 const add=(s)=>{if(!used.has(s.id)){used.add(s.id);initial.push(s);}return s.id;};
 const study=(row)=>add(step("study:"+row.key,"study",row.title,{key:row.key}));
 const passage=ref=>add(step("passage:"+ref.reference,"passage",ref.reference,{reference:ref.reference}));
 let title=route.dossier?.title||route.row?.title||route.argument?.title||route.query;
 if(route.mode==="revise"){
  groups.push({label:title,steps:[add(step("argument:original","argument","Original bounded argument",{command:"Argument case "+route.argument.id})),add(step("argument:conditional","argument","Explicit hypothetical bridge",{command:"Argument conditional "+route.argument.id})),add(step("argument:revised","argument","Withdraw one premise",{command:"Argument challenge "+route.argument.id+"; "+route.omit}))]});
 }else if(route.dossier){
  groups.push({label:title,steps:route.dossier.sections.map(s=>study(lookup(s.domain+":"+s.id)))});
 }else if(route.row)groups.push({label:title,steps:[study(route.row)]});
 else{
  const q=routeDynamicResearch("Research question "+route.query);if(q?.error||!q?.parts?.length||q.parts.length>2||q.parts.some(p=>!p.trim()))return {error:q?.error||"Specify one question or two comparison topics."};
  for(const label of q.parts){
   const p=rankResearch(label,parse);if(p.error||!p.candidates.length&&!p.refs.length)return {error:label+": "+(p.error||"No sufficiently specific indexed research lead.")};
   groups.push({label,steps:[...p.candidates.map(c=>study(c.row)),...p.refs.map(passage)]});
  }
 }
 if(initial.length>12)return {error:"Research plan exceeds initial task budget."};
 const anticipated=initial.filter(s=>s.kind==="study").map(s=>followup(s));
 return {title,groups,initial,anticipated};
}
function followup(s){
 const row=lookup(s.key);
 if(["theology","hermeneutic"].includes(row.domain))return step("review:"+s.key,"review","Assess claims: "+row.title,{key:s.key,dependsOn:s.id,command:"Epistemic review "+s.key});
 return step("context:"+s.key,"context","Validate context: "+row.title,{key:s.key,dependsOn:s.id,command:"Context study "+s.key+"; "+firstRef(row)});
}
function expectedStudy(row,bible,parse){
 const expected=new Map();for(const ref of row.contexts){const verses=retrieveCatalogRange(bible,ref,parse);if(!verses?.length)return null;for(const v of verses)expected.set(v.id,v);}return expected;
}
function validCitations(citations,bible){
 return citations?.length>0&&new Set(citations.map(c=>c.id)).size===citations.length&&citations.every(c=>c.id&&c.translation===bible.translation&&c.text?.trim()&&bible.validate(c));
}
function evidenceSame(citations,expected){
 return !!expected&&citations.length===expected.size&&citations.every(c=>{const v=expected.get(c.id);return v&&v.reference===c.reference&&v.translation===c.translation&&v.text===c.text;});
}
function execute(s,bible,parse){
 if(!bible||!parse)return null;
 if(s.kind==="study"){
  const row=lookup(s.key),a=sectionAnswer(row,bible,parse);if(!a||!validCitations(a.citations,bible))return null;
  return {citations:a.citations,summary:{observations:a.observations.filter(Boolean),classification:a.classification,limit:a.limit,assessments:[]}};
 }
 if(s.kind==="passage"){
  const citations=retrieveCatalogRange(bible,s.reference,parse);if(!validCitations(citations,bible))return null;
  return {citations,summary:{observations:[],limit:"Requested Scripture only; no interpretation inferred.",assessments:[]}};
 }
 if(s.kind==="review"){
  const a=epistemicAnswer(s.command,bible,parse);if(a?.epistemic.status!=="indexed claim assessment"||!validCitations(a.citations,bible)||!evidenceSame(a.citations,expectedStudy(lookup(s.key),bible,parse)))return null;
  return {citations:a.citations,summary:{observations:[],assessments:a.epistemic.claims.map(c=>({text:c.text,assessment:c.assessment,form:c.form})),limit:a.epistemic.scope}};
 }
 if(s.kind==="context"){
  const a=contextInferenceAnswer(s.command,bible,parse),r=a?.contextInference;if(r?.status!=="indexed contextual evidence"||!validCitations(a.citations,bible)||!evidenceSame(a.citations,expectedStudy(lookup(s.key),bible,parse))||r.groups[0]?.matches[0]?.key!==s.key)return null;
  return {citations:a.citations,summary:{observations:[],assessments:[],relationship:r.groups[0].matches[0].relationship,limit:"Context check: "+r.groups[0].coverage+". "+r.qualification}};
 }
 const a=scripturalArgumentAnswer(s.command,bible,parse),r=a?.scripturalArgument;if(r?.status!=="evaluated indexed argument"||!validCitations(a.citations,bible))return null;
 return {citations:a.citations,summary:{observations:[],assessments:[],conclusion:r.conclusion?.status,thesis:r.thesis?.status,conditional:r.conditional?.status||null,assumption:r.conditional?.assumption||null,omitted:r.challenge?.omitted||null,limit:r.qualification}};
}
function ledgerOf(tasks){
 const map=new Map(),membership=new Map();
 for(const t of tasks)for(const c of t.citations){
  if(map.has(c.id)){const v=map.get(c.id);if(v.reference!==c.reference||v.text!==c.text||v.translation!==c.translation)return null;}
  map.set(c.id,c);if(!membership.has(c.id))membership.set(c.id,new Set());membership.get(c.id).add(t.id);
 }
 if(map.size>240)return null;
 const ledger=[...map.values()].map(c=>({id:c.id,reference:c.reference,translation:c.translation,taskIds:[...membership.get(c.id)]}));
 return {citations:[...map.values()],ledger,shared:ledger.filter(c=>c.taskIds.length>1).map(c=>c.id)};
}
export function adaptiveAnswer(input,bible,parse,session){
 const route=routeAdaptive(input,session,bible?.translation);if(!route)return null;
 const r={status:"insufficient indexed evidence",mode:route.mode||null,title:"Adaptive biblical research",edition:bible?.translation||null,groups:[],tasks:[],trace:[],gaps:[],ledger:[],shared:[],synthesis:null,revision:null,qualification:scope};
 let citations=[],suggestions=ADAPTIVE_EXAMPLES;
 const plan=planAdaptive(route,parse);
 if(plan.error){r.gaps.push(plan.error);session?.clear();}
 else{
  r.title=plan.title;r.groups=plan.groups;
  if(route.mode==="plan"){
   r.status="planned; not executed";r.tasks=[...plan.initial,...plan.anticipated].map(s=>({...s,status:"pending",attempts:0,sourceIds:[]}));session?.clear();
   suggestions=["Adaptive dossier "+route.dossier.id];
  }else{
   const tasks=new Map(),results=new Map(),log=(s,event,attempt)=>r.trace.push({task:s.id,event,attempt});
   const register=s=>tasks.set(s.id,{...s,status:"pending",attempts:0,sourceIds:[]});
   const attempt=s=>{
    const t=tasks.get(s.id);t.attempts++;
    if(route.defer===s.key&&s.kind==="study"&&t.attempts===1&&!route.retry){t.status="deferred";log(s,"simulated first-pass deferral",t.attempts);return;}
    let a=null;try{a=execute(s,bible,parse);}catch{/* Failure is reported without fabricated evidence. */}
    if(a){t.status="verified";t.sourceIds=a.citations.map(c=>c.id);t.summary=a.summary;results.set(s.id,{id:s.id,citations:a.citations});log(s,"verified",t.attempts);}
    else{t.status="unavailable";log(s,"required evidence or module unavailable",t.attempts);}
   };
   const runBatch=batch=>{for(const s of batch){register(s);attempt(s);}for(const s of batch){if(tasks.get(s.id).status!=="verified"){log(s,"retry scheduled",tasks.get(s.id).attempts);attempt(s);}}};
   runBatch(plan.initial);
   // Follow-ups are selected only after retrieval, not after a failed study.
   const next=[];
   for(const s of plan.initial.filter(s=>s.kind==="study")){
    const f=followup(s);if(tasks.get(s.id).status==="verified")next.push(f);else{register(f);tasks.get(f.id).status="blocked";log(f,"blocked by missing prerequisite",0);}
   }
   runBatch(next);
   if(tasks.size>24){r.gaps.push("Task budget exceeded.");}
   r.tasks=[...tasks.values()];
   for(const t of r.tasks.filter(t=>t.status!=="verified"))r.gaps.push(t.id+": "+t.status);
   // Check every verified task has source identity and its dependency has exactly
   // the same verse set. No cross-stage corroboration by repeated citations.
   for(const t of r.tasks.filter(t=>t.status==="verified"&&t.dependsOn)){
    const base=tasks.get(t.dependsOn),a=results.get(t.id),b=results.get(base.id);
    if(base.status!=="verified"||!evidenceSame(a.citations,new Map(b.citations.map(c=>[c.id,c]))))r.gaps.push(t.id+": dependency evidence mismatch");
   }
   const ledger=ledgerOf(r.tasks.filter(t=>results.has(t.id)).map(t=>results.get(t.id)));
   if(!ledger){r.gaps.push("Evidence identity or size check failed.");r.tasks=r.tasks.map(t=>({...t,status:"withheld",sourceIds:[],summary:null}));}
   else{r.ledger=ledger.ledger;r.shared=ledger.shared;citations=ledger.citations;}
   if(r.gaps.length)r.status="incomplete research; synthesis withheld";
   else{
    r.status="verified bounded research workflow";
    if(route.mode==="revise"){
     const original=tasks.get("argument:original").summary,conditional=tasks.get("argument:conditional").summary,revised=tasks.get("argument:revised").summary;
     if(original.conclusion!=="entailed"||original.thesis!=="not entailed"||conditional.conditional!=="entailed"||!conditional.assumption||revised.conclusion!=="not entailed"||revised.omitted!==route.omit){r.status="incomplete research; synthesis withheld";r.gaps.push("Argument revision invariant failed.");}
     else r.revision={original:original.conclusion,conditional:conditional.conditional,thesisWithoutBridge:original.thesis,assumption:conditional.assumption,withdrawn:route.omit,revised:revised.conclusion,scope:"Hypothetical bridge is not established. A missing premise is not false; the revision demonstrates only modeled non-entailment."};
    }else{
     r.synthesis=route.dossier?{text:route.dossier.synthesis,limit:route.dossier.limit,kind:"existing curated dossier synthesis"}:{text:"Selected indexed research leads and exact passages were checked. No new interpretive conclusion is inferred.",limit:"Review each finding and its scope; relevance is not proof of entailment.",kind:"research summary only"};
    }
   }
   session?.save(bible?.translation,route.input);suggestions=["Adaptive retry",...(route.dossier?["Adaptive dossier "+route.dossier.id,...(argumentFor(route.dossier.id)?["Adaptive revise "+route.dossier.id+"; "+argumentFor(route.dossier.id).studies[0]]:[])]:[])];
  }
 }
 const text=[r.title,"Status: "+r.status,...r.tasks.flatMap(t=>[t.label+" — "+t.status+" ("+t.attempts+" attempts)",...(t.summary?.observations||[]),...(t.summary?.assessments||[]).map(a=>a.text+" — "+a.assessment),...(t.summary?.limit?[t.summary.limit]:[])]),...r.gaps,...(r.synthesis?[r.synthesis.kind+": "+r.synthesis.text,r.synthesis.limit]:[]),...(r.revision?["Original bounded conclusion: "+r.revision.original,"Hypothetical bridge: "+r.revision.assumption,"Thesis without bridge: "+r.revision.thesisWithoutBridge,"Withdrawn premise: "+r.revision.withdrawn,"Revised conclusion: "+r.revision.revised,r.revision.scope]:[]),...(r.ledger.length?["Evidence ledger: "+r.ledger.length+" distinct verses; "+r.shared.length+" shared."]:[]),scope].join("\n\n");
 return {text,citations,suggestions,adaptiveResearch:r};
}

export function runPhase12SAudit(){
 const reports=[],run=(stage,fn)=>{const cases=[];const check=(name,f)=>{try{cases.push({name,pass:!!f()});}catch(e){cases.push({name,pass:false,error:String(e.message||e)});}};fn(check);reports.push({stage,total:cases.length,passed:cases.filter(c=>c.pass).length,cases});};
 const {bible,parse}=dynamicResearchFixture(),ask=(q,s)=>adaptiveAnswer(q,bible,parse,s);
 run("12S.1 bounded research planning",check=>{
  for(const d of RESEARCH_DOSSIERS){
   const a=ask("Adaptive plan "+d.id),r=a.adaptiveResearch;
   check(d.id+" exact dossier plan",()=>r.status==="planned; not executed"&&r.groups[0].steps.length===d.sections.length&&r.tasks.length===d.sections.length*2);
   check(d.id+" plan has no evidence",()=>!a.citations.length&&!r.ledger.length&&!r.synthesis&&r.tasks.every(t=>t.attempts===0&&t.status==="pending"&&!t.sourceIds.length));
   check(d.id+" dependency links",()=>r.tasks.filter(t=>t.dependsOn).every(t=>r.tasks.some(s=>s.id===t.dependsOn&&s.kind==="study")));
  }
  for(const row of DYNAMIC_RESEARCH_INDEX)check(row.key+" exact study plan",()=>{const p=planAdaptive(routeAdaptive("Adaptive study "+row.key),parse);return p.initial.length===1&&p.initial[0].key===row.key&&p.anticipated[0].dependsOn===p.initial[0].id;});
 });
 run("12S.2 natural question decomposition and scope",check=>{
  for(const [q,k] of DYNAMIC_BENCHMARK){const a=ask("Adaptive question "+q),r=a.adaptiveResearch;check(q,()=>r.status==="verified bounded research workflow"&&r.tasks.some(t=>t.kind==="study"&&t.key===k&&t.status==="verified")&&r.synthesis.kind==="research summary only");}
  for(const [q,left,right] of DYNAMIC_COMPARISONS){const r=ask("Adaptive question "+q).adaptiveResearch;check(q+" separate groups",()=>r.groups.length===2&&r.groups[0].steps.includes("study:"+left)&&r.groups[1].steps.includes("study:"+right));}
  check("direct unindexed scripture only",()=>{const a=ask("Adaptive question Romans 12:2"),r=a.adaptiveResearch;return a.citations.length===1&&r.tasks.length===1&&r.tasks[0].kind==="passage"&&r.synthesis.kind==="research summary only";});
 });
 run("12S.3 adaptive tool selection and dependency verification",check=>{
  for(const row of DYNAMIC_RESEARCH_INDEX){
   const a=ask("Adaptive study "+row.key),r=a.adaptiveResearch,[base,next]=r.tasks;
   check(row.key+" two verified stages",()=>r.status==="verified bounded research workflow"&&r.tasks.length===2&&base.kind==="study"&&next.dependsOn===base.id&&next.status==="verified");
   check(row.key+" correct module selected",()=>next.kind===(["theology","hermeneutic"].includes(row.domain)?"review":"context"));
   check(row.key+" identical evidence sets",()=>base.sourceIds.length===next.sourceIds.length&&base.sourceIds.every(id=>next.sourceIds.includes(id))&&a.citations.length===base.sourceIds.length);
  }
 });
 run("12S.4 gap detection, genuine retry and simulated recovery",check=>{
  for(const d of RESEARCH_DOSSIERS){
   const a=ask("Adaptive dossier "+d.id),first=d.sections[0].domain+":"+d.sections[0].id;
   const b=ask("Adaptive stress "+d.id+"; "+first),r=b.adaptiveResearch,t=r.tasks.find(t=>t.id==="study:"+first);
   check(d.id+" retry visible",()=>t.attempts===2&&t.status==="verified"&&r.trace.some(x=>x.task===t.id&&x.event==="simulated first-pass deferral")&&r.trace.some(x=>x.task===t.id&&x.event==="retry scheduled"));
   check(d.id+" recovery exact same evidence",()=>r.status==="verified bounded research workflow"&&JSON.stringify(a.citations)===JSON.stringify(b.citations)&&r.synthesis.text===a.adaptiveResearch.synthesis.text);
   const f=dynamicResearchFixture(),id=a.adaptiveResearch.tasks[0].sourceIds[0],ref=a.citations.find(c=>c.id===id).reference;
   f.verses.delete(ref);const c=adaptiveAnswer("Adaptive dossier "+d.id,f.bible,f.parse),x=c.adaptiveResearch;
   check(d.id+" actual omission blocks synthesis",()=>x.status==="incomplete research; synthesis withheld"&&!x.synthesis&&x.gaps.length&&x.tasks.some(t=>t.status==="unavailable"&&t.attempts===2)&&x.tasks.some(t=>t.status==="blocked"&&t.attempts===0)&&c.citations.every(v=>f.bible.validate(v)));
  }
  check("transient retrieval retry recovers",()=>{const f=dynamicResearchFixture();let failed=false;const b={...f.bible,get:p=>{if(!failed){failed=true;return [];}return f.bible.get(p);}};const r=adaptiveAnswer("Adaptive study theology:preexistence",b,f.parse).adaptiveResearch;return r.status==="verified bounded research workflow"&&r.tasks[0].attempts===2&&r.tasks[1].attempts===1;});
 });
 run("12S.5 cross-stage provenance and synthesis guard",check=>{
  for(const d of RESEARCH_DOSSIERS){
   const a=ask("Adaptive dossier "+d.id),r=a.adaptiveResearch;
   check(d.id+" exact task ledger",()=>r.ledger.length===a.citations.length&&new Set(a.citations.map(c=>c.id)).size===a.citations.length&&r.ledger.every(v=>r.tasks.every(t=>t.sourceIds.includes(v.id)===v.taskIds.includes(t.id))));
   check(d.id+" shared sources deduplicated",()=>r.shared.length===r.ledger.filter(v=>v.taskIds.length>1).length);
   check(d.id+" no generated synthesis",()=>r.synthesis.text===d.synthesis&&r.synthesis.limit===d.limit&&r.synthesis.kind==="existing curated dossier synthesis");
  }
  check("wrong edition no synthesis",()=>{const a=adaptiveAnswer("Adaptive dossier sabbath",{...bible,translation:"wrong"},parse);return !a.citations.length&&!a.adaptiveResearch.synthesis&&a.adaptiveResearch.status==="incomplete research; synthesis withheld";});
 });
 run("12S.6 assumption revision and self-checking",check=>{
  for(const a of SCRIPTURAL_ARGUMENTS)for(const id of a.studies){
   const q="Adaptive revise "+a.id+"; "+id,x=ask(q),r=x.adaptiveResearch;
   check(q+" three models",()=>r.tasks.length===3&&r.tasks.every(t=>t.status==="verified")&&r.revision.original==="entailed"&&r.revision.conditional==="entailed"&&r.revision.thesisWithoutBridge==="not entailed");
   check(q+" qualified revised result",()=>r.revision.revised==="not entailed"&&r.revision.withdrawn===id&&r.revision.assumption===a.bridge&&!r.synthesis&&r.revision.scope.includes("not established"));
  }
  check("missing original evidence blocks revision",()=>{const f=dynamicResearchFixture(),q="Adaptive revise preincarnate-son; incarnation",a=ask(q);f.verses.delete(a.citations[0].reference);const b=adaptiveAnswer(q,f.bible,f.parse);return !b.adaptiveResearch.revision&&b.adaptiveResearch.status==="incomplete research; synthesis withheld";});
 });
 run("12S.7 edition-bound session and safe route boundaries",check=>{
  const session=createAdaptiveSession();
  check("orphan retry refused",()=>!ask("Adaptive retry",session).citations.length);
  check("retry re-executes exact plan",()=>{const a=ask("Adaptive dossier faith-works",session),b=ask("Adaptive retry",session);return JSON.stringify(a.citations)===JSON.stringify(b.citations)&&b.adaptiveResearch.status==="verified bounded research workflow";});
  check("different edition retry refused",()=>{const f=dynamicResearchFixture("other");return !adaptiveAnswer("Adaptive retry",f.bible,f.parse,session).citations.length;});
  check("retry recovers after actual data restored",()=>{const f=dynamicResearchFixture(),s=createAdaptiveSession(),first=f.verses.get("John 1:1");f.verses.delete("John 1:1");const a=adaptiveAnswer("Adaptive dossier preincarnate-son",f.bible,f.parse,s);f.verses.set("John 1:1",first);const b=adaptiveAnswer("Adaptive retry",f.bible,f.parse,s);return !a.adaptiveResearch.synthesis&&b.adaptiveResearch.status==="verified bounded research workflow";});
  check("plan clears active investigation",()=>{ask("Adaptive dossier sabbath",session);ask("Adaptive plan sabbath",session);return !session.get(bible.translation);});
  for(const q of ["Adaptive","Adaptive study unknown","Adaptive dossier unknown","Adaptive stress sabbath; semantic:logos-john","Adaptive revise sabbath; mercy","Adaptive question compare Sabbath versus unknown unicorn teleportation","Adaptive question John 1:1 and Hezekiah 1:1","Adaptive question "+ "x".repeat(511)])check(q.slice(0,70),()=>!ask(q).citations.length&&!ask(q).adaptiveResearch.synthesis);
  for(const q of ["Research question John 1:1","Context passage John 1:1","Epistemic review theology:sabbath","Argument case sabbath","Adaptiveology sabbath"])check("preserve "+q,()=>routeAdaptive(q)===null);
 });
 run("12S.8 reproducible end-to-end investigation",check=>{
  for(const q of ADAPTIVE_EXAMPLES.filter(q=>q!=="Adaptive retry")){
   const a=ask(q),b=ask(q);
   check(q+" stable output",()=>JSON.stringify(a)===JSON.stringify(b));
   check(q+" source validation",()=>a.citations.every(v=>bible.validate(v))&&a.adaptiveResearch.ledger.length===a.citations.length);
   check(q+" audit trail",()=>a.adaptiveResearch.tasks.every(t=>t.attempts===0||a.adaptiveResearch.trace.some(x=>x.task===t.id&&x.attempt===t.attempts)));
   check(q+" qualification",()=>a.text.includes(scope));
  }
 });
 return {reports,total:reports.reduce((n,r)=>n+r.total,0),passed:reports.reduce((n,r)=>n+r.passed,0),kind:"Bounded task planning, actual module composition, transient retry, simulated deferral, persistent missing evidence, assumption revision and provenance checks. Does not establish independent theological accuracy."};
}
