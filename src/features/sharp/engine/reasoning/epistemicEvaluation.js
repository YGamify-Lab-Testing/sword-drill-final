import {EPISTEMIC_STUDIES,EPISTEMIC_CHALLENGES,EPISTEMIC_POSITIONS} from "../../data/epistemicCatalog.js";
import {DYNAMIC_RESEARCH_INDEX} from "../../data/dynamicResearchIndex.js";
import {sectionAnswer} from "./researchDossier.js";
import {retrieveCatalogRange} from "./catalogStudy.js";
import {dynamicResearchFixture} from "./dynamicResearch.js";
const norm=s=>String(s??"").trim().toLowerCase().replace(/\s+/g," ");
const qualification="Editorial scope and stance labels describe selected passages only. Exact citation retrieval does not verify an interpretation. Missing evidence is not negative evidence; repeated verses and overlapping ranges are not independent corroboration. No numerical probability or doctrinal verdict is inferred.";
const statusLabel={"textually-supported":"supported within selected context","contradicted":"conflicts with selected context","not-established":"not established by selected context"};
export const EPISTEMIC_EXAMPLES=["Epistemic review theology:preexistence","Epistemic claim hermeneutic:wealth-warning; overreach","Epistemic omit theology:preexistence; John 1:1-3","Epistemic challenge 3","Epistemic weigh 3; counter; support","Epistemic compare Sabbath"];
export function routeEpistemic(input){
 const raw=String(input??"").trim();if(!/^epistemic(?:\s|$)/i.test(raw))return null;
 const fail=error=>({error});if(raw.length>500)return fail("Command exceeds 500 characters.");
 const m=raw.match(/^epistemic\s+(review|claim|omit|challenge|weigh|compare)\s+(.+)$/i);if(!m)return fail("Use Epistemic review, claim, omit, challenge, weigh or compare.");
 const mode=norm(m[1]),p=m[2].split(";").map(norm);
 if(p.some(x=>!x)||p.length!==(mode==="weigh"?3:["claim","omit"].includes(mode)?2:1))return fail("Wrong number of selectors.");
 if(mode==="challenge"||mode==="weigh"){
  if(mode==="weigh"&&p.slice(1).some(x=>!["support","counter","context","unassessed"].includes(x)))return fail("Use support, counter, context or unassessed as user-assigned labels.");
  const matches=EPISTEMIC_CHALLENGES.filter(c=>String(c.id)===p[0]||norm(c.claim)===p[0]);return matches.length===1?{mode,challenge:matches[0],stances:mode==="weigh"?p.slice(1):null}:fail("No exact indexed challenge; no verdict on unmatched claims.");
 }
 if(mode==="compare"){
  const matches=EPISTEMIC_POSITIONS.filter(c=>norm(c.topic)===p[0]);return matches.length===1?{mode,position:matches[0]}:fail("No exact indexed competing-reading topic.");
 }
 const study=EPISTEMIC_STUDIES.find(x=>x.key===p[0]);if(!study)return fail("No exact indexed claim study.");
 const candidate=mode==="claim"?study.candidates.find(c=>c.id===p[1]):null;
 const omit=mode==="omit"?study.contexts.find(r=>norm(r)===p[1]):null;
 if(mode==="claim"&&!candidate||mode==="omit"&&!omit)return fail("Unknown candidate or required context range.");
 return {mode,study,candidate,omit};
}
const ranges=(bible,parse,ref)=>{
 if(!bible||!parse)return null;const v=retrieveCatalogRange(bible,ref,parse);
 return v?.length&&v.every(c=>c.id&&c.translation===bible.translation&&c.text?.trim()&&bible.validate(c))?v:null;
};
// Ledger tracks exact verse identity and memberships, not independent evidence weights.
// Duplicate verse IDs with conflicting text/ref/edition invalidate the entire record.
export function evidenceCoverage(groups,bible,parse,omitted=null){
 const uniqueRefs=[...new Set(groups.flatMap(g=>g.refs))],chunks=new Map(),missing=[];
 for(const ref of uniqueRefs){
  if(ref===omitted)continue;
  const v=ranges(bible,parse,ref);if(v)chunks.set(ref,v);else missing.push(ref);
 }
 if(missing.length)return {missing,complete:false,groups:[],citations:[],ledger:[],shared:[]};
 const excluded=new Set();
 if(omitted){
  // A deliberate omission removes the whole range, even from overlapping contexts.
  const v=ranges(bible,parse,omitted);if(!v)return {missing:[omitted],complete:false,groups:[],citations:[],ledger:[],shared:[]};
  for(const c of v)excluded.add(c.id);
 }
 const map=new Map(),members=new Map(),result=[];
 for(const g of groups){
  const ids=new Set(),removed=new Set();
  for(const ref of g.refs){
   if(ref===omitted){for(const id of excluded)removed.add(id);continue;}
   for(const c of chunks.get(ref)){
    if(excluded.has(c.id)){removed.add(c.id);continue;}
    const v=map.get(c.id);
    if(v&&(v.reference!==c.reference||v.text!==c.text||v.translation!==c.translation))return {missing:["Conflicting citation identity"],complete:false,groups:[],citations:[],ledger:[],shared:[]};
    map.set(c.id,c);ids.add(c.id);if(!members.has(c.id))members.set(c.id,new Set());members.get(c.id).add(g.id);
   }
  }
  result.push({...g,sourceIds:[...ids],removedVerseCount:removed.size,complete:!removed.size});
 }
 if(map.size>200)return {missing:["Evidence budget exceeded; narrow scope"],complete:false,groups:[],citations:[],ledger:[],shared:[]};
 const ledger=[...map.values()].map(c=>({id:c.id,reference:c.reference,translation:c.translation,groupIds:[...members.get(c.id)]}));
 return {missing:[],complete:!omitted,groups:result,citations:[...map.values()],ledger,shared:ledger.filter(x=>x.groupIds.length>1).map(x=>x.id),omittedVerseCount:excluded.size,requiredRanges:uniqueRefs.length,retrievedRanges:uniqueRefs.length-(omitted?1:0)};
}
// Non-compensatory evidence posture: missing context blocks a conclusion, and
// competing support/counter labels cannot be resolved by counting passages.
export function evidencePosture(complete,stances){
 if(!complete)return "withheld: required context incomplete";
 if(!Array.isArray(stances)||stances.some(s=>!["support","counter","context","unassessed"].includes(s)))throw Error("Invalid stance");
 const support=stances.includes("support"),counter=stances.includes("counter");
 return support&&counter?"mixed evidence; unresolved":support?"bounded support":counter?"potential counterevidence":"insufficient to establish claim";
}
export function epistemicAnswer(input,bible,parse){
 const route=routeEpistemic(input);if(!route)return null;
 const r={mode:route.mode||null,status:"insufficient indexed evidence",title:"Evidence evaluation",edition:bible?.translation||null,claims:[],groups:[],ledger:[],shared:[],coverage:null,scope:null,comparison:null,missing:[],qualification};
 let citations=[],suggestions=EPISTEMIC_EXAMPLES,groups=[];
 if(route.error)r.missing.push(route.error);
 else{
  const {study,challenge,position,omit,candidate}=route;
  if(study){
   r.title=study.title;r.scope=study.scope;
   groups=study.contexts.map((ref,i)=>({id:"context-"+(i+1),role:"required study context",refs:[ref]}));
   suggestions=["Epistemic review "+study.key,...study.candidates.map(c=>"Epistemic claim "+study.key+"; "+c.id),...study.contexts.map(ref=>"Epistemic omit "+study.key+"; "+ref)];
  }else if(challenge){
   r.title=challenge.claim;r.scope=challenge.limit;
   groups=[{id:"challenge",role:"potential counterevidence",refs:challenge.challenge},{id:"context",role:"related or qualifying context",refs:challenge.context}];
  }else{
   r.title=position.topic;r.scope=position.limit;
   groups=[{id:"reading-a",role:"passages associated with first reading",label:position.a,refs:position.ar},{id:"reading-b",role:"passages associated with second reading",label:position.b,refs:position.br}];
  }
  const cov=evidenceCoverage(groups,bible,parse,omit);
  if(cov.missing.length){r.status="context unavailable";r.missing=cov.missing;}
  else{
   let validated=null;
   if(study&&!omit)validated=sectionAnswer(DYNAMIC_RESEARCH_INDEX.find(x=>x.key===study.key),bible,parse);
   if(study&&!omit&&(!validated||validated.sourceIds.length!==cov.citations.length||validated.sourceIds.some(id=>!cov.citations.some(c=>c.id===id))||validated.assessments.length!==study.candidates.length||study.candidates.some(c=>!validated.assessments.some(a=>a.text===c.text&&a.status===c.status)))){
    r.status="context unavailable";r.missing.push("Source study or claim assessment could not be validated.");
   }else{
    r.groups=cov.groups;r.ledger=cov.ledger;r.shared=cov.shared;citations=cov.citations;
    r.coverage={complete:cov.complete,requiredRanges:cov.requiredRanges,retrievedRanges:cov.retrievedRanges,omittedRange:omit||null,omittedVerseCount:cov.omittedVerseCount,distinctVerses:cov.ledger.length,scope:"Completeness of selected study ranges only, not the whole biblical corpus."};
    if(study){
     r.status=omit?"assessment withheld: simulated missing context":"indexed claim assessment";
     r.claims=(candidate?[candidate]:study.candidates).map(c=>({id:c.id,text:c.text,form:c.form,assessment:omit?null:statusLabel[c.status],posture:evidencePosture(cov.complete,omit?[]:[c.status==="textually-supported"?"support":c.status==="contradicted"?"counter":"context"]),sourceIds:omit?[]:validated.sourceIds,qualification:omit?"Context deliberately omitted; no assessment assigned.":study.scope}));
    }else if(challenge){
     r.status=route.mode==="weigh"?"user-labeled evidence evaluation":"counterevidence investigation";
     if(route.stances)r.groups=r.groups.map((g,i)=>({...g,userStance:route.stances[i]}));
     r.claims=[{id:String(challenge.id),text:challenge.claim,form:"candidate assertion to test",assessment:null,posture:evidencePosture(true,route.stances||["counter","context"]),sourceIds:route.stances?cov.citations.map(c=>c.id):cov.groups[0].sourceIds,qualification:challenge.limit+(route.stances?" Labels were supplied by the user and are not verified interpretations.":"")}];
    }else{
     r.status="competing readings; unresolved";
     r.comparison={a:position.a,b:position.b,sharedVerseIds:cov.shared,onlyA:cov.groups[0].sourceIds.filter(x=>!cov.shared.includes(x)),onlyB:cov.groups[1].sourceIds.filter(x=>!cov.shared.includes(x)),verdict:"No reading ranked or treated as a contradiction merely because emphasis differs."};
    }
   }
  }
 }
 const text=["Scriptural evidence evaluation",r.title,"Status: "+r.status,...r.claims.flatMap(c=>[c.text,"Claim form: "+c.form,"Assessment: "+(c.assessment||"not assigned"),"Evidence posture: "+c.posture,c.qualification]),...r.groups.map(g=>g.role+(g.label?" — "+g.label:"")+": "+g.refs.join("; ")+(g.userStance?" — user label: "+g.userStance:"")+(!g.complete?" (incomplete)":"")),...(r.coverage?["Coverage: "+r.coverage.retrievedRanges+"/"+r.coverage.requiredRanges+" required ranges; "+r.coverage.distinctVerses+" distinct verses; "+r.shared.length+" shared.",r.coverage.scope]:[]),...(r.comparison?[r.comparison.verdict]:[]),...(r.scope?["Scope and interpretive limitation: "+r.scope]:[]),...r.missing,qualification].join("\n\n");
 return {text,citations,suggestions,epistemic:r};
}
// Extend fixture to exact existing challenge and position ranges (no synthetic scholarly claims).
export function epistemicFixture(edition="fixture"){
 const f=dynamicResearchFixture(edition);
 for(const ref of [...EPISTEMIC_CHALLENGES.flatMap(c=>[...c.challenge,...c.context]),...EPISTEMIC_POSITIONS.flatMap(p=>[...p.ar,...p.br])]){
  const m=ref.match(/^(.+) (\d+):(\d+)(?:-(\d+))?$/);if(!m)throw Error("Invalid range "+ref);
  const book=m[1]==="Psalm"?"Psalms":m[1];for(let n=Number(m[3]);n<=Number(m[4]||m[3]);n++){const reference=book+" "+m[2]+":"+n;if(!f.verses.has(reference))f.verses.set(reference,{id:edition+":"+reference,translation:edition,reference,text:"fixture"});}
 }
 return f;
}

export function runPhase12RAudit(){
 const reports=[],run=(stage,fn)=>{const cases=[];const check=(name,f)=>{try{cases.push({name,pass:!!f()});}catch(e){cases.push({name,pass:false,error:String(e.message||e)});}};fn(check);reports.push({stage,total:cases.length,passed:cases.filter(c=>c.pass).length,cases});};
 const {bible,parse}=epistemicFixture(),ask=q=>epistemicAnswer(q,bible,parse);
 run("12R.1 claim identity and epistemic classification",check=>{
  check("52 distinct studies",()=>EPISTEMIC_STUDIES.length===52&&new Set(EPISTEMIC_STUDIES.map(s=>s.key)).size===52);
  check("104 candidate claims",()=>EPISTEMIC_STUDIES.flatMap(s=>s.candidates).length===104);
  check("all four claim forms",()=>new Set(EPISTEMIC_STUDIES.flatMap(s=>s.candidates.map(c=>c.form))).size===4);
  for(const s of EPISTEMIC_STUDIES){
   check(s.key+" exact indexed study",()=>DYNAMIC_RESEARCH_INDEX.some(r=>r.key===s.key)&&s.scope.length>10);
   check(s.key+" distinct labels and IDs",()=>s.candidates.length===2&&s.candidates[0].status==="textually-supported"&&s.candidates[1].status!=="textually-supported"&&s.candidates[0].id!==s.candidates[1].id);
  }
 });
 run("12R.2 exact assessments and scoped uncertainty",check=>{
  for(const s of EPISTEMIC_STUDIES){
   const a=ask("Epistemic review "+s.key),r=a.epistemic;
   check(s.key+" all exact claims",()=>r.status==="indexed claim assessment"&&r.claims.length===2&&r.claims.every((c,i)=>c.text===s.candidates[i].text&&c.assessment===statusLabel[s.candidates[i].status]&&c.form===s.candidates[i].form));
   for(const c of s.candidates){
    const x=ask("Epistemic claim "+s.key+"; "+c.id).epistemic;
    check(s.key+" "+c.id+" isolated assessment",()=>x.claims.length===1&&x.claims[0].text===c.text&&x.claims[0].assessment===statusLabel[c.status]&&x.claims[0].qualification===s.scope);
   }
  }
  check("not established distinct from contradicted",()=>statusLabel["not-established"]!==statusLabel.contradicted);
 });
 run("12R.3 provenance and deduplicated evidence coverage",check=>{
  for(const s of EPISTEMIC_STUDIES){
   const a=ask("Epistemic review "+s.key),r=a.epistemic;
   check(s.key+" exact passage union",()=>{const refs=new Set(s.contexts.flatMap(c=>ranges(bible,parse,c).map(v=>v.id)));return a.citations.length===refs.size&&a.citations.every(v=>refs.has(v.id)&&bible.validate(v));});
   check(s.key+" exact membership",()=>r.ledger.every(v=>r.groups.every(g=>g.sourceIds.includes(v.id)===v.groupIds.includes(g.id)))&&r.shared.length===r.ledger.filter(v=>v.groupIds.length>1).length);
   check(s.key+" completeness scoped",()=>r.coverage.complete&&r.coverage.requiredRanges===new Set(s.contexts).size&&r.coverage.retrievedRanges===r.coverage.requiredRanges&&r.claims.every(c=>c.sourceIds.length===a.citations.length));
  }
  check("overlap counted once",()=>{const a=evidenceCoverage([{id:"a",refs:["John 1:1-3"]},{id:"b",refs:["John 1:2-3"]}],bible,parse);return a.citations.length===3&&a.shared.length===2;});
 });
 run("12R.4 deliberate omission and missing evidence",check=>{
  for(const s of EPISTEMIC_STUDIES){
   for(const ref of s.contexts){
    const a=ask("Epistemic omit "+s.key+"; "+ref),r=a.epistemic,ids=new Set(ranges(bible,parse,ref).map(v=>v.id));
    check(s.key+" omission "+ref,()=>r.status==="assessment withheld: simulated missing context"&&!r.coverage.complete&&r.coverage.omittedRange===ref&&r.coverage.omittedVerseCount===ids.size&&a.citations.every(v=>!ids.has(v.id))&&r.claims.every(c=>c.assessment===null&&!c.sourceIds.length&&c.posture.startsWith("withheld")));
   }
   check(s.key+" missing context fail closed",()=>{const f=epistemicFixture();const a=ask("Epistemic review "+s.key);f.verses.delete(a.citations.at(-1).reference);const b=epistemicAnswer("Epistemic review "+s.key,f.bible,f.parse);return b.epistemic.status==="context unavailable"&&!b.citations.length&&!b.epistemic.claims.length&&!b.epistemic.coverage;});
  }
  check("overlapping omitted range cannot re-enter",()=>{const c=evidenceCoverage([{id:"a",refs:["John 1:1-3"]},{id:"b",refs:["John 1:2-3"]}],bible,parse,"John 1:2-3");return c.citations.length===1&&c.citations[0].reference==="John 1:1"&&c.groups.every(g=>!g.complete);});
  check("wrong edition withheld",()=>!epistemicAnswer("Epistemic review theology:preexistence",{...bible,translation:"wrong"},parse).citations.length);
 });
 run("12R.5 counterevidence and conflicting evidence",check=>{
  check("50 unique investigation IDs",()=>EPISTEMIC_CHALLENGES.length===50&&new Set(EPISTEMIC_CHALLENGES.map(c=>c.id)).size===50);
  for(const c of EPISTEMIC_CHALLENGES){
   const a=ask("Epistemic challenge "+c.id),r=a.epistemic;
   check(c.id+" correct evidence roles",()=>r.status==="counterevidence investigation"&&r.groups.length===2&&r.groups[0].role==="potential counterevidence"&&r.groups[1].role==="related or qualifying context"&&JSON.stringify(r.groups[0].refs)===JSON.stringify(c.challenge)&&JSON.stringify(r.groups[1].refs)===JSON.stringify(c.context));
   check(c.id+" no verdict by citation",()=>r.claims[0].text===c.claim&&r.claims[0].assessment===null&&r.scope===c.limit);
   check(c.id+" user labels mixed remain unresolved",()=>{const x=ask("Epistemic weigh "+c.id+"; counter; support").epistemic;return x.status==="user-labeled evidence evaluation"&&x.claims[0].posture==="mixed evidence; unresolved"&&x.claims[0].assessment===null&&x.groups[0].userStance==="counter"&&x.claims[0].qualification.includes("supplied by the user");});
  }
  for(const [complete,stances,expected] of [[false,["support"],"withheld: required context incomplete"],[true,["support","counter","support"],"mixed evidence; unresolved"],[true,["counter"],"potential counterevidence"],[true,["support"],"bounded support"],[true,["context","unassessed"],"insufficient to establish claim"],[true,[],"insufficient to establish claim"]])check(JSON.stringify(stances)+" "+complete,()=>evidencePosture(complete,stances)===expected);
 });
 run("12R.6 competing readings and unresolved assumptions",check=>{
  for(const p of EPISTEMIC_POSITIONS){
   const a=ask("Epistemic compare "+p.topic),r=a.epistemic;
   check(p.topic+" correct two readings",()=>r.status==="competing readings; unresolved"&&r.comparison.a===p.a&&r.comparison.b===p.b&&r.scope===p.limit&&!r.claims.length);
   check(p.topic+" overlap and distinct membership",()=>r.comparison.sharedVerseIds.length===r.groups[0].sourceIds.filter(id=>r.groups[1].sourceIds.includes(id)).length&&r.comparison.onlyA.length+r.comparison.onlyB.length+r.shared.length===a.citations.length);
   check(p.topic+" no ranking",()=>r.comparison.verdict.includes("No reading ranked")&&a.text.includes(p.limit));
   check(p.topic+" missing evidence withheld",()=>{const f=epistemicFixture();f.verses.delete(a.citations[0].reference);const b=epistemicAnswer("Epistemic compare "+p.topic,f.bible,f.parse);return !b.citations.length&&!b.epistemic.comparison&&b.epistemic.status==="context unavailable";});
  }
 });
 run("12R.7 explicit commands and unsupported assertions",check=>{
  for(const q of EPISTEMIC_EXAMPLES)check(q,()=>ask(q).epistemic.status!=="insufficient indexed evidence");
  for(const q of ["Epistemic","Epistemic claim theology:mercy; invented","Epistemic review theology:unknown","Epistemic omit theology:mercy; John 1:1","Epistemic challenge 999","Epistemic compare unknown","Epistemic weigh 3; false; support","Epistemic weigh 3; support","Epistemic review "+ "x".repeat(501)])check(q.slice(0,70),()=>!ask(q).citations.length&&!ask(q).epistemic.claims.length);
  for(const q of ["Evidence lab","Context passage John 1:1","Argument case sabbath","Theology covenant sabbath","Research dossier faith-works"])check("preserve "+q,()=>routeEpistemic(q)===null);
  check("exact natural challenge selector",()=>routeEpistemic("Epistemic challenge "+EPISTEMIC_CHALLENGES[2].claim).challenge.id===3);
 });
 run("12R.8 reproducibility and integration",check=>{
  for(const q of EPISTEMIC_EXAMPLES){
   const a=ask(q),b=ask(q);
   check(q+" deterministic",()=>JSON.stringify(a)===JSON.stringify(b));
   check(q+" exact evidence identity",()=>a.citations.every(v=>bible.validate(v))&&a.epistemic.ledger.length===a.citations.length&&new Set(a.citations.map(v=>v.id)).size===a.citations.length);
   check(q+" scope",()=>a.text.includes(qualification)&&a.epistemic.scope?.length>10);
  }
 });
 return {reports,total:reports.reduce((n,r)=>n+r.total,0),passed:reports.reduce((n,r)=>n+r.passed,0),kind:"Structural, exact citation, deliberate omission, conflict-label and reproducibility checks. Claim-form classifications and source stance labels are editorial, not independent scholarly adjudication."};
}
