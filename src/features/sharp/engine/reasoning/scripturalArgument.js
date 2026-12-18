import {SCRIPTURAL_ARGUMENTS} from "../../data/scripturalArguments.js";
import {THEOLOGICAL_RECORDS} from "../../data/theologicalStudies.js";
import {DYNAMIC_RESEARCH_INDEX} from "../../data/dynamicResearchIndex.js";
import {sectionAnswer,ledgerFor} from "./researchDossier.js";
import {dynamicResearchFixture} from "./dynamicResearch.js";
const atom=/^!?[A-Z][A-Z0-9_]{0,20}$/;
const opposite=a=>a.startsWith("!")?a.slice(1):"!"+a;
const clause=(ifAtoms,then)=>({if:ifAtoms,then});
const symbols=xs=>xs.map(x=>x.replace(/^!/,""));
// Exhaustive, bounded Boolean semantics for conjunction premises and Horn-style
// implications with explicit negative literals. Never interprets missing as false.
export function analyzePremises(premises,rules,goal){
 if(!Array.isArray(premises)||!Array.isArray(rules)||!Array.isArray(goal)||!goal.length||premises.length>8||rules.length>8||goal.length>8)throw Error("Argument bounds exceeded");
 const literals=[...premises,...goal];
 for(const r of rules){if(!Array.isArray(r.if)||!r.if.length||r.if.length>8)throw Error("Invalid antecedent");literals.push(...r.if,r.then);}
 if(literals.some(x=>typeof x!=="string"||!atom.test(x)))throw Error("Invalid literal");
 const names=[...new Set(symbols(literals))].sort();if(names.length>10)throw Error("Maximum ten symbols");
 let models=0,support=0,against=0,countermodel=null,witness=null;
 for(let i=0;i<2**names.length;i++){
  const m=Object.fromEntries(names.map((n,j)=>[n,Boolean(i&(1<<j))]));
  const holds=a=>a.startsWith("!")?!m[a.slice(1)]:m[a];
  if(!premises.every(holds)||!rules.every(r=>!r.if.every(holds)||holds(r.then)))continue;
  models++;if(goal.every(holds)){support++;witness??=m;}else{against++;countermodel??=m;}
 }
 return {status:!models?"inconsistent":!against?"entailed":!support?"contradicted":"not entailed",models,support,against,countermodel,witness};
}
export function minimalSupports(premises,rules,goal){
 if(analyzePremises(premises,rules,goal).status!=="entailed")return [];
 const unique=[...new Set(premises)],sets=[];
 for(let mask=0;mask<2**unique.length;mask++){
  const subset=unique.filter((_,i)=>mask&(1<<i));
  if(analyzePremises(subset,rules,goal).status==="entailed")sets.push(subset);
 }
 return sets.filter(s=>!sets.some(t=>t.length<s.length&&t.every(x=>s.includes(x))));
}
const normalize=x=>String(x??"").trim().toLowerCase();
export function routeArgument(input){
 const raw=String(input??"").trim();if(!/^argument(?:\s|$)/i.test(raw))return null;
 if(raw.length>500)return {error:"Argument command exceeds 500 characters."};
 const m=raw.match(/^argument\s+(case|conditional|challenge|combine)\s+(.+)$/i);
 if(!m)return {error:"Use Argument case, conditional, challenge or combine."};
 const mode=normalize(m[1]),parts=m[2].split(";").map(normalize);
 if(parts.some(x=>!x))return {error:"Empty argument selector."};
 if(mode==="combine"){
  if(parts.length<2||parts.length>4||new Set(parts).size!==parts.length||parts.some(id=>!THEOLOGICAL_RECORDS.some(r=>r.id===id)))return {error:"Choose 2–4 distinct indexed theological study IDs."};
  return {mode,entry:{id:"custom",title:"Custom Scripture argument",studies:parts,thesis:null,bridge:null}};
 }
 const e=SCRIPTURAL_ARGUMENTS.find(x=>x.id===parts[0]);
 if(!e||parts.length!==(mode==="challenge"?2:1))return {error:"Unknown argument or unexpected selector."};
 const omit=mode==="challenge"?parts[1]:null;
 if(omit&&!e.studies.includes(omit))return {error:"Challenge must name a premise in this case."};
 return {mode,entry:e,omit};
}
const qualification="Logical validity is conditional on curated premise interpretations. Citation validation establishes exact verse identity, not independent proof of the interpretation. Hypothetical bridges and countermodels are not Scripture claims or historical scenarios. Overlapping verses are not independent corroboration.";
export const ARGUMENT_EXAMPLES=["Argument case preincarnate-son","Argument conditional preincarnate-son","Argument challenge preincarnate-son; incarnation","Argument combine spirit-person; spirit-divine"];
export function scripturalArgumentAnswer(input,bible,parse){
 const route=routeArgument(input);if(!route)return null;
 const result={status:"insufficient indexed evidence",mode:route.mode||null,title:"Scriptural argument",edition:bible?.translation||null,premises:[],conclusion:null,thesis:null,conditional:null,challenge:null,ledger:[],overlap:[],missing:[],qualification};
 let citations=[],suggestions=ARGUMENT_EXAMPLES;
 if(route.error)result.missing.push(route.error);
 else{
  const e=route.entry,active=e.studies.filter(id=>id!==route.omit);
  const sections=active.map(id=>sectionAnswer(DYNAMIC_RESEARCH_INDEX.find(r=>r.key==="theology:"+id),bible,parse));
  const bounded=sections.map(s=>s?.assessments.find(a=>a.status==="textually-supported"));
  if(sections.some(s=>!s)||bounded.some(a=>!a)){result.status="context unavailable";result.missing=active.filter((id,i)=>!sections[i]||!bounded[i]).map(id=>id+": required context unavailable");}
  else{
   const ledger=ledgerFor(sections);
   if(!ledger||ledger.citations.length>160){result.status="context unavailable";result.missing.push("Evidence budget or identity check failed.");}
   else{
    const all=e.studies.map((id,i)=>({id,atom:"P"+(i+1)})),available=all.filter(x=>active.includes(x.id)),known=available.map(x=>x.atom),goal=all.map(x=>x.atom);
    result.title=e.title;result.status="evaluated indexed argument";
    result.premises=all.map(p=>{const i=active.indexOf(p.id),s=sections[i];return {...p,available:i>=0,text:i>=0?bounded[i].text:THEOLOGICAL_RECORDS.find(r=>r.id===p.id).candidates.find(c=>c.id==="bounded").text,sourceIds:s?.sourceIds||[],contexts:s?.contexts||[],limit:s?.limit||null};});
    result.conclusion={text:"All listed bounded observations hold together.",goal,...analyzePremises(known,[],goal),minimalSupports:minimalSupports(known,[],goal)};
    result.ledger=ledger.ledger;result.overlap=ledger.overlap;citations=ledger.citations;
    if(e.thesis){
     result.thesis={text:e.thesis,...analyzePremises(known,[],["T"])};
     if(route.mode==="conditional"){
      const hypothetical=clause(goal,"T");
      result.conditional={assumption:e.bridge,rule:hypothetical,...analyzePremises(known,[hypothetical],["T"]),withoutBridge:result.thesis.status,minimalSupports:minimalSupports(known,[hypothetical],["T"]),scope:"Hypothetical only: the bridge is not established by the selected passages."};
     }
     suggestions=["Argument case "+e.id,"Argument conditional "+e.id,...e.studies.map(id=>"Argument challenge "+e.id+"; "+id)];
    }
    result.challenge={omitted:route.omit||null,denials:available.map(p=>({atom:p.atom,...analyzePremises(known,[],[opposite(p.atom)])})),sensitivity:known.map(p=>({removed:p,...analyzePremises(known.filter(x=>x!==p),[],goal)})),conflict:analyzePremises([...known,opposite(known[0])],[],goal).status};
   }
  }
 }
 const formatModel=m=>m?Object.entries(m).map(([k,v])=>k+"="+(v?"true":"false")).join(", "):"none";
 const text=[result.title,"Status: "+result.status,...result.premises.map(p=>p.atom+" — "+p.text+(p.available?" (indexed premise)":" (withheld for challenge)")+ (p.limit?"\nScope: "+p.limit:"")),...(result.conclusion?[result.conclusion.text+" — "+result.conclusion.status,"Minimal premise sets: "+result.conclusion.minimalSupports.map(s=>s.join(" + ")).join("; "),"Countermodel: "+formatModel(result.conclusion.countermodel)]:[]),...(result.thesis?[result.thesis.text+" — "+result.thesis.status,"Countermodel: "+formatModel(result.thesis.countermodel)]:[]),...(result.conditional?["ASSUMED bridge (not proven): "+result.conditional.assumption,"Conditional result: "+result.conditional.status,result.conditional.scope]:[]),...(result.challenge?["Premise withdrawal: "+result.challenge.sensitivity.map(s=>s.removed+" → "+s.status).join("; "),"Explicit contradiction test: "+result.challenge.conflict]:[]),...(result.ledger.length?["Evidence: "+result.ledger.length+" distinct verses; "+result.overlap.length+" shared."]:[]),...result.missing,qualification].join("\n\n");
 return {text,citations,suggestions,scripturalArgument:result};
}

export function runPhase12PAudit(){
 const reports=[],run=(stage,fn)=>{const cases=[];const check=(name,f)=>{try{cases.push({name,pass:!!f()});}catch(e){cases.push({name,pass:false,error:String(e.message||e)});}};fn(check);reports.push({stage,total:cases.length,passed:cases.filter(x=>x.pass).length,cases});};
 const {bible,parse}=dynamicResearchFixture(),ask=q=>scripturalArgumentAnswer(q,bible,parse),get=e=>ask("Argument case "+e.id).scripturalArgument;
 run("12P.1 indexed premise catalog",check=>{
  check("unique case identifiers",()=>SCRIPTURAL_ARGUMENTS.length===12&&new Set(SCRIPTURAL_ARGUMENTS.map(e=>e.id)).size===12);
  for(const e of SCRIPTURAL_ARGUMENTS){
   check(e.id+" distinct premises",()=>e.studies.length>=2&&new Set(e.studies).size===e.studies.length);
   check(e.id+" curated bounded source",()=>e.studies.every(id=>THEOLOGICAL_RECORDS.find(r=>r.id===id)?.candidates.filter(c=>c.status==="textually-supported").length===1));
   check(e.id+" explicit thesis and bridge",()=>e.thesis.length>20&&e.bridge.length>20&&e.thesis!==e.bridge);
  }
 });
 run("12P.2 multi-premise inference",check=>{
  for(const [p,r,g,s] of [
   [["A","B"],[clause(["A","B"],"C")],["C"],"entailed"],
   [["A"],[clause(["A","B"],"C")],["C"],"not entailed"],
   [["A","B"],[clause(["A","B"],"C"),clause(["C"],"D")],["D"],"entailed"],
   [["C"],[clause(["A","B"],"C")],["A"],"not entailed"],
   [["!C"],[clause(["A","B"],"C")],["A","B"],"contradicted"],
   [["!A"],[clause(["A"],"B")],["!B"],"not entailed"],
   [["A","!A"],[],["B"],"inconsistent"],
   [["A"],[clause(["A"],"!A")],["B"],"inconsistent"],
   [[],[clause(["A"],"B"),clause(["B"],"A")],["A"],"not entailed"],
   [["A","B"],[],["A","B"],"entailed"],
   [["A","!B"],[],["A","B"],"contradicted"],
   [["A"],[],["!A"],"contradicted"]
  ])check(JSON.stringify([p,r,g]),()=>analyzePremises(p,r,g).status===s);
  check("invalid input rejected",()=>{try{analyzePremises(["?"],[],["B"]);return false;}catch{return true;}});
  check("multiple minimal supports",()=>JSON.stringify(minimalSupports(["A","B"],[clause(["A"],"C"),clause(["B"],"C")],["C"]))===JSON.stringify([["A"],["B"]]));
  for(const e of SCRIPTURAL_ARGUMENTS)check(e.id+" conjunction and minimal support",()=>{const r=get(e).conclusion;return r.status==="entailed"&&r.minimalSupports.length===1&&r.minimalSupports[0].length===e.studies.length;});
 });
 run("12P.3 source provenance and exact evidence",check=>{
  for(const e of SCRIPTURAL_ARGUMENTS){
   const a=ask("Argument case "+e.id),r=a.scripturalArgument;
   check(e.id+" full evidence",()=>r.status==="evaluated indexed argument"&&r.premises.length===e.studies.length&&a.citations.length>0&&a.citations.every(c=>bible.validate(c)));
   check(e.id+" exact ledger",()=>new Set(a.citations.map(c=>c.id)).size===a.citations.length&&r.ledger.length===a.citations.length&&r.ledger.every(v=>r.premises.every(p=>p.sourceIds.includes(v.id)===v.sectionKeys.includes("theology:"+p.id))));
   check(e.id+" overlap",()=>r.overlap.length===r.ledger.filter(v=>v.sectionKeys.length>1).length);
   for(const p of r.premises)check(e.id+" "+p.id+" exact claim",()=>p.text===THEOLOGICAL_RECORDS.find(x=>x.id===p.id).candidates[0].text&&p.sourceIds.length>0&&p.limit?.length>10);
  }
 });
 run("12P.4 conditional bridge and scope",check=>{
  for(const e of SCRIPTURAL_ARGUMENTS){
   const r=ask("Argument conditional "+e.id).scripturalArgument;
   check(e.id+" thesis not entailed without bridge",()=>r.thesis.status==="not entailed"&&r.thesis.countermodel.T===false&&r.thesis.witness.T===true);
   check(e.id+" conditional entailment",()=>r.conditional.status==="entailed"&&r.conditional.withoutBridge==="not entailed"&&r.conditional.scope.includes("not established"));
   check(e.id+" bridge is not evidence",()=>r.premises.every(p=>p.atom!=="T")&&r.conditional.rule.then==="T"&&r.conditional.minimalSupports[0].length===r.premises.length);
   check(e.id+" no implicit bridge",()=>get(e).conditional===null);
  }
 });
 run("12P.5 counterarguments and countermodels",check=>{
  for(const e of SCRIPTURAL_ARGUMENTS){
   const r=get(e);
   check(e.id+" denials contradicted",()=>r.challenge.denials.every(d=>d.status==="contradicted"));
   check(e.id+" contradiction blocks conclusion",()=>r.challenge.conflict==="inconsistent");
   for(const id of e.studies){
    const a=ask("Argument challenge "+e.id+"; "+id),x=a.scripturalArgument,p=x.premises.find(p=>p.id===id);
    check(e.id+" challenge "+id,()=>x.conclusion.status==="not entailed"&&!p.available&&p.sourceIds.length===0&&x.conclusion.countermodel[p.atom]===false&&x.premises.filter(p=>p.available).every(p=>x.conclusion.countermodel[p.atom]===true)&&!x.conclusion.minimalSupports.length);
   }
   check(e.id+" all sensitivity tests",()=>r.challenge.sensitivity.every(x=>x.status==="not entailed"&&x.countermodel[x.removed]===false));
  }
 });
 run("12P.6 evidence failure and edition isolation",check=>{
  for(const e of SCRIPTURAL_ARGUMENTS){
   for(const mode of ["case","conditional"]){
    const f=dynamicResearchFixture(),a=scripturalArgumentAnswer("Argument "+mode+" "+e.id,f.bible,f.parse);f.verses.delete(a.citations[0].reference);
    const b=scripturalArgumentAnswer("Argument "+mode+" "+e.id,f.bible,f.parse),r=b.scripturalArgument;
    check(e.id+" "+mode+" missing source withheld",()=>r.status==="context unavailable"&&!b.citations.length&&!r.conclusion&&!r.thesis&&!r.conditional&&!r.ledger.length);
   }
   check(e.id+" edition mismatch",()=>{const a=scripturalArgumentAnswer("Argument case "+e.id,{...bible,translation:"wrong"},parse);return !a.citations.length&&a.scripturalArgument.status==="context unavailable";});
  }
 });
 run("12P.7 command routing and custom arguments",check=>{
  for(const q of ARGUMENT_EXAMPLES)check(q,()=>ask(q).scripturalArgument.status==="evaluated indexed argument");
  for(const q of ["Argument","Argument case bad","Argument challenge sabbath; bad","Argument combine sabbath; sabbath","Argument combine sabbath","Argument combine image; unknown","Argument conditional sabbath; mercy","Argument combine image; mercy; holiness; spirit-fruit; kingdom"])check(q,()=>!ask(q).citations.length&&!ask(q).scripturalArgument.conclusion);
  for(const q of ["Research question Sabbath","Theology covenant sabbath","Deduce: A; A -> B; therefore B","Show John 1:1"])check("preserves "+q,()=>routeArgument(q)===null);
  check("custom four distinct",()=>{const a=ask("Argument combine image; mercy; holiness; spirit-fruit");return a.scripturalArgument.premises.length===4&&a.scripturalArgument.conclusion.status==="entailed"&&!a.scripturalArgument.thesis;});
 });
 run("12P.8 end-to-end reproducibility",check=>{
  for(const e of SCRIPTURAL_ARGUMENTS){
   const a=ask("Argument case "+e.id),b=ask("Argument case "+e.id);
   check(e.id+" deterministic result",()=>JSON.stringify(a)===JSON.stringify(b));
   check(e.id+" textual disclosure",()=>a.text.includes(qualification)&&a.text.includes("not entailed")&&a.text.includes("Minimal premise sets"));
   check(e.id+" all premises traceable",()=>a.scripturalArgument.premises.every(p=>p.sourceIds.every(id=>a.citations.some(c=>c.id===id))));
  }
 });
 return {reports,total:reports.reduce((n,r)=>n+r.total,0),passed:reports.reduce((n,r)=>n+r.passed,0),kind:"Structural, Boolean validity, provenance, refusal and deterministic integration checks; not independent biblical interpretation review."};
}
