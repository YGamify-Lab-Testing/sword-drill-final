import {adaptiveAnswer} from "./adaptiveResearch.js";
import {epistemicAnswer,epistemicFixture} from "./epistemicEvaluation.js";
import {contextInferenceAnswer} from "./contextInference.js";
import {scripturalArgumentAnswer} from "./scripturalArgument.js";
import {retrieveCatalogRange} from "./catalogStudy.js";
import {extractResearchRefs} from "./dynamicResearch.js";
import {DYNAMIC_RESEARCH_INDEX} from "../../data/dynamicResearchIndex.js";
import {DYNAMIC_BENCHMARK,DYNAMIC_COMPARISONS} from "../../data/dynamicResearchBenchmark.js";
import {RESEARCH_DOSSIERS} from "../../data/researchDossiers.js";
import {EPISTEMIC_STUDIES,EPISTEMIC_CHALLENGES,EPISTEMIC_POSITIONS} from "../../data/epistemicCatalog.js";
import {SCRIPTURAL_ARGUMENTS} from "../../data/scripturalArguments.js";

const norm=s=>String(s??"").trim().toLowerCase().replace(/\s+/g," ").replace(/[?.!]$/,"");
const scope="Local, deterministic composition of selected reviewed studies. Citation checks establish verse identity and availability, not independent interpretive truth. An indexed finding need not settle the question; unindexed claims are not judged.";
export const INTEGRATED_EXAMPLES=["Was Jesus a son before incarnation?","What does G3056 mean in John 1:1?","Compare G3056 in John 1:1 versus G3056 in Luke 8:11","Compare positions on Sabbath","Dossier preincarnate-son","Argument conditional preincarnate-son","John 1:1"];
export function routeIntegrated(input,parse){
 const raw=String(input??"").trim();if(!/^(?:integrated answer|answer)(?:\s|$)/i.test(raw))return null;
 const q=raw.replace(/^(?:integrated answer|answer)\s*/i,"").trim();
 if(!q||q.length>470)return {error:"Ask one bounded question (up to 470 characters)."};
 const directive=q.match(/^(study|dossier|passage|claim|challenge|positions|word|contrast|argument)\s+(.+)$/i);
 if(directive){
  const [,kind,value]=directive,k=norm(kind);
  if(k==="passage")return {method:"scripture",query:value};
  if(k==="study"||k==="dossier")return {method:"adaptive",command:"Adaptive "+k+" "+value};
  if(k==="word"||k==="contrast")return {method:"lexical",command:"Context "+k+" "+value};
  if(k==="argument")return {method:"argument",command:"Argument "+value};
  return {method:"epistemic",command:"Epistemic "+(k==="positions"?"compare":k)+" "+value};
 }
 const positions=q.match(/^compare (?:positions|readings) (?:on|about) (.+)$/i);
 if(positions)return {method:"epistemic",command:"Epistemic compare "+positions[1]};
 const challenge=q.match(/^(?:is it true that|evaluate (?:the )?claim|test (?:the )?claim)\s+(.+)$/i);
 if(challenge){const c=EPISTEMIC_CHALLENGES.find(c=>norm(c.claim)===norm(challenge[1]));return c?{method:"epistemic",command:"Epistemic challenge "+c.id}:{error:"No exact reviewed claim matched; no verdict assigned."};}
 const lexical=q.match(/^what does (?:Hebrew |Greek )?([GH]\d+) mean in (.+?)[?.!]?$/i);
 if(lexical)return {method:"lexical",command:"Context word "+lexical[1]+"; "+lexical[2]};
 const contrast=q.match(/^compare ([GH]\d+) in (.+?) (?:versus|vs\.?|with) ([GH]\d+) in (.+?)[?.!]?$/i);
 if(contrast&&norm(contrast[1])===norm(contrast[3]))return {method:"lexical",command:"Context contrast "+contrast[1]+"; "+contrast[2]+"; "+contrast[4]};
 const refs=extractResearchRefs(q,parse);
 if(!refs.error&&refs.refs?.length===1&&!refs.remainder.trim())return {method:"scripture",query:refs.refs[0].reference};
 return {method:"adaptive",command:"Adaptive question "+q};
}
const setEqual=(a,b)=>a.length===b.length&&new Set(a).size===a.length&&a.every(x=>b.includes(x));
export function verifyComposedEvidence(citations,blocks,bible,parse){
 if(!citations.length||citations.length>240||!blocks.length||blocks.length>120||new Set(citations.map(v=>v.id)).size!==citations.length)return false;
 const map=new Map(citations.map(v=>[v.id,v]));
 for(const v of citations){
  if(!v.id||v.translation!==bible.translation||!v.text?.trim()||!bible.validate(v))return false;
  const fresh=retrieveCatalogRange(bible,v.reference,parse);
  if(fresh?.length!==1||!["id","reference","translation","text"].every(k=>fresh[0][k]===v[k]))return false;
 }
 return blocks.every(b=>b.role&&b.text?.trim()&&b.limit?.trim()&&b.sourceIds?.length&&new Set(b.sourceIds).size===b.sourceIds.length&&b.sourceIds.every(id=>map.has(id)))&&setEqual([...new Set(blocks.flatMap(b=>b.sourceIds))],[...map.keys()]);
}
export function integratedAnswer(input,bible,parse){
 const route=routeIntegrated(input,parse);if(!route)return null;
 const r={status:"answer withheld",method:route.method||null,edition:bible?.translation||null,lead:"I could not establish a bounded answer from the selected local evidence.",blocks:[],groups:[],gaps:[],qualification:scope};
 let citations=[],blocks=[],groups=[],lead="";
 const add=(role,text,sourceIds,limit,group)=>blocks.push({role,text,sourceIds:[...new Set(sourceIds)],limit,group});
 try{
 if(route.error)r.gaps.push(route.error);
 else if(route.method==="scripture"){
  const p=extractResearchRefs(route.query,parse);
  if(p.error||p.refs?.length!==1||p.remainder.trim())r.gaps.push("Specify one exact same-chapter passage.");
  else{
   const ref=p.refs[0].reference;citations=retrieveCatalogRange(bible,ref,parse)||[];
   const expected=p.refs[0].end-p.refs[0].start+1;
   if(citations.length!==expected)r.gaps.push("Requested passage unavailable.");
   else{lead=citations.map(v=>v.text).join(" ");groups=[ref];for(const v of citations)add("Scripture quotation",v.text,[v.id],"Exact selected edition; no interpretation inferred.",ref);}
  }
 }else if(route.method==="adaptive"){
  const a=adaptiveAnswer(route.command,bible,parse),x=a.adaptiveResearch;citations=a.citations;
  if(x.status!=="verified bounded research workflow"||!x.synthesis)r.gaps.push(...x.gaps,"Required research workflow did not complete.");
  else{
   groups=x.groups.map(g=>g.label);
   if(x.synthesis.kind==="existing curated dossier synthesis"){lead=x.synthesis.text;add("Reviewed synthesis",lead,citations.map(v=>v.id),x.synthesis.limit,x.title);}
   for(const g of x.groups)for(const id of g.steps){
    const t=x.tasks.find(t=>t.id===id);
    if(t.kind==="passage"){for(const v of citations.filter(v=>t.sourceIds.includes(v.id)))add("Scripture quotation",v.text,[v.id],"Exact requested verse; no interpretation inferred.",g.label);continue;}
    for(const o of t.summary.observations)add("Reviewed textual observation",o,t.sourceIds,t.summary.limit,g.label);
    const review=x.tasks.find(s=>s.dependsOn===id&&s.kind==="review");
    for(const c of review?.summary.assessments||[])add("Reviewed claim assessment",c.text+" — "+c.assessment,review.sourceIds,review.summary.limit,g.label);
   }
   if(!lead)lead=groups.length>1?"Compare the selected findings below separately; the reviewed material does not establish equivalence or a winning interpretation.":blocks.filter(b=>b.role==="Reviewed textual observation"||b.role==="Scripture quotation").slice(0,2).map(b=>b.text).join(" ");
   if(!lead)r.gaps.push("No directly displayable reviewed observations.");
  }
 }else if(route.method==="lexical"){
  const a=contextInferenceAnswer(route.command,bible,parse),x=a.contextInference;citations=a.citations;
  if(x.status!=="indexed contextual evidence")r.gaps.push(...x.missing,x.status);
  else{
   groups=x.groups.map(g=>g.reference);
   for(const g of x.groups){
    const s=x.sections.find(s=>s.key===g.matches[0].key);
    for(const o of s.observations)add("Reviewed lexical observation",o,s.sourceIds,s.limit,g.reference);
    const d=x.sections.find(s=>s.key==="passage:"+g.reference);
    if(d)for(const v of citations.filter(v=>d.sourceIds.includes(v.id)))add("Scripture quotation",v.text,[v.id],d.limit,g.reference);
   }
   lead=x.comparison?x.comparison.transfer:blocks.filter(b=>b.role==="Reviewed lexical observation").map(b=>b.text).join(" ");
   if(x.comparison)add("Reviewed lexical comparison",lead,citations.map(v=>v.id),x.qualification,groups.join(" / "));
  }
 }else if(route.method==="epistemic"){
  const a=epistemicAnswer(route.command,bible,parse),x=a.epistemic;citations=a.citations;
  if(!x.coverage?.complete||!["indexed claim assessment","counterevidence investigation","competing readings; unresolved"].includes(x.status))r.gaps.push(...x.missing,x.status);
  else{
   groups=x.groups.map(g=>g.label||g.role);
   if(x.status==="indexed claim assessment"){
    for(const c of x.claims)add("Reviewed claim assessment",c.text+" — "+c.assessment,c.sourceIds,c.qualification,x.title);
    lead=blocks.map(b=>b.text).join(" ");
   }else if(x.comparison){
    lead=x.comparison.verdict;
    for(const g of x.groups)add("Competing reading (unranked)",g.label,g.sourceIds,x.scope,g.label);
   }else{
    lead="Potential counterevidence and qualifying context are indexed for this claim. No verdict is assigned.";
    for(const g of x.groups)add("Research lead",g.role,g.sourceIds,x.scope,g.role);
   }
  }
 }else{
  const a=scripturalArgumentAnswer(route.command,bible,parse),x=a.scripturalArgument;citations=a.citations;
  if(x.status!=="evaluated indexed argument")r.gaps.push(...x.missing,x.status);
  else{
   groups=[x.title];
   for(const p of x.premises.filter(p=>p.available))add("Reviewed premise",p.text,p.sourceIds,p.limit,x.title);
   const ids=citations.map(v=>v.id);
   lead="Modeled conjunction: "+x.conclusion.status+". "+(x.thesis?"Broader thesis without an additional bridge: "+x.thesis.status+".":"");
   add("Formal model result",lead,ids,x.qualification,x.title);
   if(x.conditional)add("Hypothetical assumption (not established)","Assume: "+x.conditional.assumption+". Conditional result: "+x.conditional.status,ids,x.conditional.scope,x.title);
  }
 }
 if(!r.gaps.length&&lead&&verifyComposedEvidence(citations,blocks,bible,parse)){r.status="verified bounded answer";r.lead=lead;r.blocks=blocks;r.groups=groups;}
 else if(!r.gaps.length)r.gaps.push("Final evidence identity, completeness or composition check failed.");
 }catch{r.gaps.push("A required local research or validation step failed.");}
 if(r.status!=="verified bounded answer")citations=[];
 const refs=new Map(citations.map(v=>[v.id,v.reference]));
 const text=[r.lead,...r.blocks.map(b=>b.role+": "+b.text+" ["+b.sourceIds.map(id=>refs.get(id)).join("; ")+"]\nScope: "+b.limit),...r.gaps,scope].join("\n\n");
 return {text,citations,suggestions:INTEGRATED_EXAMPLES.map(q=>"Answer "+q),integratedAnswer:r};
}

export function runPhase12TAudit(){
 const reports=[],run=(stage,fn)=>{const cases=[];const check=(name,f)=>{try{cases.push({name,pass:!!f()});}catch(e){cases.push({name,pass:false,error:String(e.message||e)});}};fn(check);reports.push({stage,total:cases.length,passed:cases.filter(c=>c.pass).length,cases});};
 const {bible,parse}=epistemicFixture(),ask=q=>integratedAnswer("Answer "+q,bible,parse),ok=a=>a.integratedAnswer.status==="verified bounded answer"&&a.citations.length>0;
 run("12T.1 automatic method routing",check=>{
  for(const [q,m] of [[INTEGRATED_EXAMPLES[0],"adaptive"],[INTEGRATED_EXAMPLES[1],"lexical"],[INTEGRATED_EXAMPLES[2],"lexical"],[INTEGRATED_EXAMPLES[3],"epistemic"],[INTEGRATED_EXAMPLES[4],"adaptive"],[INTEGRATED_EXAMPLES[5],"argument"],[INTEGRATED_EXAMPLES[6],"scripture"]])check(q,()=>routeIntegrated("Answer "+q,parse).method===m&&ok(ask(q)));
  for(const q of ["Adaptive question John 1:1","Context word G3056","Research question John 1:1","Answerology"])check(q,()=>routeIntegrated(q,parse)===null);
 });
 run("12T.2 study composition",check=>{for(const s of DYNAMIC_RESEARCH_INDEX)check(s.key,()=>{const a=ask("study "+s.key);return ok(a)&&a.integratedAnswer.blocks.some(b=>b.role==="Reviewed textual observation")&&a.text.startsWith(a.integratedAnswer.lead);});});
 run("12T.3 natural questions and comparisons",check=>{
  for(const [q] of DYNAMIC_BENCHMARK)check(q,()=>ok(ask(q)));
  for(const [q] of DYNAMIC_COMPARISONS)check(q,()=>{const a=ask(q);return ok(a)&&a.integratedAnswer.groups.length===2;});
 });
 run("12T.4 dossiers and scope",check=>{for(const d of RESEARCH_DOSSIERS)check(d.id,()=>{const a=ask("dossier "+d.id);return ok(a)&&a.integratedAnswer.lead===d.synthesis&&a.integratedAnswer.blocks[0].limit===d.limit;});});
 run("12T.5 claims, competing readings and conditional logic",check=>{
  for(const s of EPISTEMIC_STUDIES)for(const c of s.candidates)check(s.key+" "+c.id,()=>{const a=ask("claim "+s.key+"; "+c.id);return ok(a)&&a.integratedAnswer.blocks.length===1&&a.integratedAnswer.blocks[0].text.startsWith(c.text);});
  for(const p of EPISTEMIC_POSITIONS)check(p.topic,()=>{const a=ask("compare positions on "+p.topic);return ok(a)&&a.integratedAnswer.blocks.every(b=>b.role==="Competing reading (unranked)");});
  for(const c of EPISTEMIC_CHALLENGES)check(String(c.id),()=>{const a=ask("challenge "+c.id);return ok(a)&&a.integratedAnswer.lead.includes("No verdict");});
  for(const s of SCRIPTURAL_ARGUMENTS)check(s.id,()=>{const a=ask("argument conditional "+s.id);return ok(a)&&a.integratedAnswer.blocks.some(b=>b.role==="Hypothetical assumption (not established)"&&b.text.includes(s.bridge));});
 });
 run("12T.6 final evidence verification",check=>{
  for(const s of DYNAMIC_RESEARCH_INDEX)check(s.key,()=>{const a=ask("study "+s.key);return verifyComposedEvidence(a.citations,a.integratedAnswer.blocks,bible,parse);});
  const a=ask("dossier preincarnate-son"),b=a.integratedAnswer.blocks,v=a.citations;
  check("forged ID",()=>!verifyComposedEvidence(v,[{...b[0],sourceIds:["fake"]},...b.slice(1)],bible,parse));
  check("duplicate citation",()=>!verifyComposedEvidence([...v,v[0]],b,bible,parse));
  check("changed text",()=>!verifyComposedEvidence([{...v[0],text:"altered"},...v.slice(1)],b,bible,parse));
  check("wrong edition",()=>!verifyComposedEvidence([{...v[0],translation:"wrong"},...v.slice(1)],b,bible,parse));
 });
 run("12T.7 fail-closed responses",check=>{
  for(const d of RESEARCH_DOSSIERS)check(d.id+" missing evidence",()=>{const f=epistemicFixture(),v=ask("dossier "+d.id).citations[0];f.verses.delete(v.reference);const a=integratedAnswer("Answer dossier "+d.id,f.bible,f.parse);return !a.citations.length&&!a.integratedAnswer.blocks.length&&a.integratedAnswer.status==="answer withheld";});
  for(const q of ["","dossier unknown","study unknown","word G3056; Romans 12:2","word G3056","is it true that unicorns fly","John 1:1 and Hezekiah 1:1","argument nonsense","x".repeat(480)])check(q.slice(0,60),()=>{const a=ask(q);return !a.citations.length&&!a.integratedAnswer.blocks.length;});
 });
 run("12T.8 reproducibility and answer-first ordering",check=>{
  for(const q of INTEGRATED_EXAMPLES){const a=ask(q);check(q+" deterministic",()=>JSON.stringify(a)===JSON.stringify(ask(q)));check(q+" answer first",()=>ok(a)&&a.text.startsWith(a.integratedAnswer.lead)&&a.text.includes(scope));}
 });
 return {reports,total:reports.reduce((n,r)=>n+r.total,0),passed:reports.reduce((n,r)=>n+r.passed,0)};
}
