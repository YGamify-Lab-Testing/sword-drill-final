import {DYNAMIC_RESEARCH_INDEX} from "../../data/dynamicResearchIndex.js";
import {SENSE_RECORDS} from "../../data/semanticSenses.js";
import {CONTEXT_DIMENSIONS,contextDimensions,CONTEXT_FOCUS_CASES,CONTEXT_COMPARE_CASES} from "../../data/contextDimensions.js";
import {sectionAnswer,ledgerFor} from "./researchDossier.js";
import {extractResearchRefs,dynamicResearchFixture} from "./dynamicResearch.js";
import {retrieveCatalogRange} from "./catalogStudy.js";
const range=/^(.+) (\d+):(\d+)(?:-(\d+))?$/;
const normalize=s=>String(s??"").trim().toLowerCase();
const validCode=s=>/^[gh]0*\d{1,5}$/i.test(s)?s[0].toUpperCase()+Number(s.slice(1)):null;
const dimensions=new Set(CONTEXT_DIMENSIONS.map(x=>x[0]));
const indexed=DYNAMIC_RESEARCH_INDEX.map(r=>({...r,dimensions:contextDimensions(r),anchors:r.anchors.filter(a=>range.test(a))}));
const contains=(s,r)=>{const m=s.match(range);return !!m&&m[1]===r.book&&Number(m[2])===r.chapter&&Number(m[3])<=r.start&&Number(m[4]||m[3])>=r.end;};
export function exactContextRef(text,parse){
 const p=extractResearchRefs(text,parse);
 if(p.error||p.refs?.length!==1||p.remainder.trim()||p.refs[0].start!==p.refs[0].end)return null;
 return p.refs[0];
}
export function contextMatches(ref,dimension=null){
 return indexed.filter(r=>(!dimension||r.dimensions.includes(dimension))&&r.contexts.some(c=>contains(c,ref))).map(row=>({row,relationship:row.anchors.some(a=>contains(a,ref))?"exact anchor":"within indexed context"})).sort((a,b)=>Number(b.relationship==="exact anchor")-Number(a.relationship==="exact anchor")||a.row.key.localeCompare(b.row.key));
}
const occurrence=(code,ref)=>indexed.filter(r=>r.kind==="lexical"&&r.codes.includes(code)&&(!ref||r.anchors.includes(ref.reference)));
export const CONTEXT_EXAMPLES=["Context passage John 1:14","Context focus speaker; John 18:36","Context focus covenant; Exodus 31:13","Context word G3056","Context word G3056; John 1:1","Context contrast G3056; John 1:1; Luke 8:11","Context compare Jeremiah 31:31; Hebrews 8:8"];
export function routeContext(input,parse){
 const raw=String(input??"").trim();if(!/^context(?:\s|$)/i.test(raw))return null;
 const fail=error=>({error});if(raw.length>500)return fail("Context command exceeds 500 characters.");
 const m=raw.match(/^context\s+(passage|focus|study|word|contrast|compare)\s+(.+)$/i);
 if(!m)return fail("Use Context passage, focus, study, word, contrast or compare.");
 const mode=normalize(m[1]),p=m[2].split(";").map(s=>s.trim());if(p.some(x=>!x))return fail("Empty selector.");
 const ref=s=>exactContextRef(s,parse);
 if(mode==="passage"||mode==="compare"){
  if(p.length!==(mode==="passage"?1:2))return fail("Specify one or two exact single-verse references.");
  const refs=p.map(ref);if(refs.some(r=>!r)||refs.length===2&&refs[0].reference===refs[1].reference)return fail("Use distinct canonical single-verse references.");
  return {mode,refs};
 }
 if(mode==="focus"||mode==="study"){
  if(p.length!==2||!ref(p[1]))return fail("Specify a dimension or study key followed by one exact single-verse reference.");
  const selector=normalize(p[0]);if(mode==="focus"&&!dimensions.has(selector)||mode==="study"&&!indexed.some(r=>r.key===selector))return fail("Unknown dimension or study key.");
  return {mode,selector,refs:[ref(p[1])]};
 }
 const code=validCode(p[0]);if(!code||mode==="word"&&p.length>2||mode==="contrast"&&p.length!==3)return fail("Use one Strong’s number and, for contrast, two distinct exact verse references.");
 const refs=p.slice(1).map(ref);if(refs.some(r=>!r)||refs.length===2&&refs[0].reference===refs[1].reference)return fail("Invalid or duplicate occurrence references.");
 return {mode,code,refs};
}
const qualification="Indexed contexts are selected editorial research notes, not exhaustive interpretation. An exact anchor identifies the study's focal verse; a containing context is only relevant background and does not establish the speaker, referent or meaning of each verse. Shared terms, verses and themes do not prove identical meanings or applications. Citation validation is not independent scholarly verification.";
const direct=(ref,bible,parse)=>{
 const verses=bible&&retrieveCatalogRange(bible,ref.reference,parse);
 if(!verses?.length||verses.some(v=>v.translation!==bible.translation||!v.text?.trim()||!v.id||!bible.validate(v)))return null;
 return {key:"passage:"+ref.reference,domain:"scripture",title:ref.reference,contexts:[ref.reference],sourceIds:verses.map(v=>v.id),citations:verses,observations:[],limit:"Requested verse only; no independent contextual annotation inferred.",dimensions:[],classification:null};
};
export function contextInferenceAnswer(input,bible,parse){
 const route=routeContext(input,parse);if(!route)return null;
 const r={mode:route.mode||null,status:"insufficient indexed evidence",edition:bible?.translation||null,groups:[],sections:[],ledger:[],overlap:[],comparison:null,missing:[],qualification};
 let citations=[],suggestions=CONTEXT_EXAMPLES;
 if(route.error)r.missing.push(route.error);
 else{
  let groups=[];
  if(route.mode==="word"&&!route.refs.length){
   groups=occurrence(route.code).map(row=>({reference:row.anchors[0],matches:[{row,relationship:"exact anchor"}]}));
   if(!groups.length)r.missing.push("No indexed occurrence for this Strong’s number; this is not evidence of absence from Scripture.");
  }else{
   groups=route.refs.map(ref=>{
    let matches=contextMatches(ref,route.mode==="focus"?route.selector:null);
    if(route.mode==="study")matches=matches.filter(m=>m.row.key===route.selector);
    if(["word","contrast"].includes(route.mode))matches=occurrence(route.code,ref).map(row=>({row,relationship:"exact anchor"}));
    return {reference:ref.reference,ref,matches};
   });
   if(["word","contrast","study"].includes(route.mode)&&groups.some(g=>g.matches.length!==1))r.missing.push("The exact requested study or lexical occurrence is not indexed at this verse. No meaning transferred from a nearby verse.");
  }
  if(!r.missing.length){
   const unique=new Map();for(const g of groups)for(const m of g.matches)unique.set(m.row.key,m.row);
   if(unique.size>18)r.missing.push("Too many context studies; select a focus or an exact study.");
   else{
    const sections=[...unique.values()].map(row=>{const s=sectionAnswer(row,bible,parse);return s?{...s,dimensions:row.dimensions,anchors:row.anchors}:null;});
    const directSections=groups.filter(g=>g.ref).map(g=>direct(g.ref,bible,parse));
    if(sections.some(s=>!s)||directSections.some(s=>!s)){r.status="context unavailable";r.missing.push("Required exact passage or study context unavailable in selected edition. No contextual conclusion returned.");}
    else{
     const ledger=ledgerFor([...directSections,...sections]);
     if(!ledger||ledger.citations.length>200){r.status="context unavailable";r.missing.push("Evidence budget or identity validation failed; narrow the focus.");}
     else{
      r.groups=groups.map(g=>({reference:g.reference,matches:g.matches.map(m=>({key:m.row.key,relationship:m.relationship,dimensions:m.row.dimensions})),coverage:g.matches.length?g.matches.some(m=>m.relationship==="exact anchor")?"exact indexed anchor":"related context only":"no indexed annotation"}));
      r.sections=[...directSections,...sections].map(({citations,...s})=>s);r.ledger=ledger.ledger;r.overlap=ledger.overlap;citations=ledger.citations;
      r.status=!sections.length?"requested Scripture only":route.mode==="word"&&!route.refs.length&&groups.length>1?"multiple indexed occurrences; choose passage":groups.every(g=>g.matches.length)?"indexed contextual evidence":"partial contextual coverage";
      if(route.mode==="compare"||route.mode==="contrast"){
       const [a,b]=r.groups,keysA=a.matches.map(m=>m.key),keysB=b.matches.map(m=>m.key);
       r.comparison={sharedStudyKeys:keysA.filter(k=>keysB.includes(k)),leftOnly:keysA.filter(k=>!keysB.includes(k)),rightOnly:keysB.filter(k=>!keysA.includes(k)),transfer:"not established by contextual overlap",code:route.code||null,senses:[]};
       if(route.mode==="contrast"){
        r.comparison.senses=groups.map(g=>{const row=SENSE_RECORDS.find(s=>s.id===g.matches[0].row.id);return {reference:row.reference,code:row.code,lemma:row.lemma,sense:row.sense};});
        r.comparison.transfer=r.comparison.senses[0].sense===r.comparison.senses[1].sense?"same indexed sense label; wider transfer not established":"distinct indexed sense labels; do not assume equivalent meaning";
       }
      }
      if(route.mode==="word"&&!route.refs.length)suggestions=groups.map(g=>"Context word "+route.code+"; "+g.reference);
      else suggestions=[...new Set(groups.flatMap(g=>["Context passage "+g.reference,...g.matches.map(m=>"Context study "+m.row.key+"; "+g.reference)]))].slice(0,12);
     }
    }
   }
  }
 }
 const text=["Biblical contextual inference","Status: "+r.status,...r.groups.flatMap(g=>[g.reference+" — "+g.coverage,...g.matches.map(m=>m.key+" — "+m.relationship)]),...r.sections.filter(s=>s.domain!=="scripture").flatMap(s=>[s.title+(s.classification?" — "+s.classification:""),...s.observations.filter(Boolean),...s.assessments.map(a=>a.text+" — "+a.label),"Scope: "+s.limit]),...(r.comparison?[...r.comparison.senses.map(s=>s.reference+" — "+s.lemma+": "+s.sense),"Shared indexed studies: "+r.comparison.sharedStudyKeys.length,"Transfer assessment: "+r.comparison.transfer]:[]),...(r.ledger.length?["Evidence ledger: "+r.ledger.length+" distinct verses; "+r.overlap.length+" shared."]:[]),...r.missing,qualification].join("\n\n");
 return {text,citations,suggestions,contextInference:r};
}

export function runPhase12QAudit(){
 const reports=[],run=(stage,fn)=>{const cases=[];const check=(name,f)=>{try{cases.push({name,pass:!!f()});}catch(e){cases.push({name,pass:false,error:String(e.message||e)});}};fn(check);reports.push({stage,total:cases.length,passed:cases.filter(c=>c.pass).length,cases});};
 const {bible,parse}=dynamicResearchFixture(),ask=q=>contextInferenceAnswer(q,bible,parse);
 const first=row=>{const m=row.contexts[0].match(range);return m[1]+" "+m[2]+":"+m[3];};
 run("12Q.1 context index and anchor identity",check=>{
  check("110 unique studies",()=>indexed.length===110&&new Set(indexed.map(r=>r.key)).size===110);
  check("all fifteen dimensions populated",()=>CONTEXT_DIMENSIONS.every(([d])=>indexed.some(r=>r.dimensions.includes(d))));
  for(const row of indexed){
   check(row.key+" dimension and range validity",()=>row.dimensions.length&&row.dimensions.every(d=>dimensions.has(d))&&row.contexts.every(c=>range.test(c)));
   check(row.key+" containing context membership",()=>contextMatches(exactContextRef(first(row),parse)).some(m=>m.row.key===row.key));
   for(const anchor of row.anchors)check(row.key+" anchor "+anchor,()=>contextMatches(exactContextRef(anchor,parse)).some(m=>m.row.key===row.key&&m.relationship==="exact anchor"));
  }
 });
 run("12Q.2 speaker, audience, referent and discourse",check=>{
  for(const [d,ref,key] of CONTEXT_FOCUS_CASES.filter(([d])=>["speaker","audience","referent","sequence","argument","condition","theme"].includes(d))){
   const a=ask("Context focus "+d+"; "+ref),r=a.contextInference;
   check(d+" "+ref+" intended study",()=>r.groups[0].matches.some(m=>m.key===key&&m.relationship==="exact anchor"));
   check(d+" "+ref+" only selected dimension",()=>r.groups[0].matches.every(m=>m.dimensions.includes(d)));
   check(d+" "+ref+" contextual evidence",()=>r.sections.some(s=>s.key===key&&s.observations.length&&s.limit));
  }
  check("neighbor speaker not assigned exact anchor",()=>{const r=ask("Context focus speaker; John 18:35").contextInference;return r.groups[0].coverage==="related context only"&&r.groups[0].matches.every(m=>m.relationship==="within indexed context");});
  check("unindexed speaker no attribution",()=>{const r=ask("Context focus speaker; Romans 12:2").contextInference;return r.status==="requested Scripture only"&&!r.groups[0].matches.length&&r.sections.every(s=>s.domain==="scripture");});
 });
 run("12Q.3 genre, setting and covenantal scope",check=>{
  for(const [d,ref,key] of CONTEXT_FOCUS_CASES.filter(([d])=>["genre","function","setting","covenant","theology"].includes(d))){
   const a=ask("Context focus "+d+"; "+ref),r=a.contextInference;
   check(d+" "+ref+" matching annotation",()=>r.groups[0].matches.some(m=>m.key===key));
   check(d+" "+ref+" no other dimension",()=>r.groups[0].matches.every(m=>m.dimensions.includes(d)));
   check(d+" "+ref+" scope retained",()=>r.sections.filter(s=>s.domain!=="scripture").every(s=>s.limit?.length>10));
  }
  check("theology without anchor is context only",()=>ask("Context study theology:preexistence; John 17:5").contextInference.groups[0].coverage==="related context only");
  check("unrelated study rejected",()=>!ask("Context study theology:preexistence; Acts 17:22").citations.length);
 });
 run("12Q.4 occurrence-level semantic disambiguation",check=>{
  for(const row of SENSE_RECORDS){
   const a=ask("Context word "+row.code+"; "+row.reference),r=a.contextInference;
   check(row.id+" exact lexical occurrence",()=>r.status==="indexed contextual evidence"&&r.groups[0].matches.length===1&&r.groups[0].matches[0].key==="semantic:"+row.id);
   check(row.id+" exact lexical label",()=>r.sections.some(s=>s.key==="semantic:"+row.id&&s.classification===row.sense));
  }
  for(const code of new Set(SENSE_RECORDS.map(r=>r.code))){
   const rows=SENSE_RECORDS.filter(r=>r.code===code),a=ask("Context word "+code),r=a.contextInference;
   check(code+" ambiguous without reference",()=>r.status==="multiple indexed occurrences; choose passage"&&r.groups.length===rows.length&&r.groups.every(g=>g.matches.length===1));
   const c=ask("Context contrast "+code+"; "+rows[0].reference+"; "+rows[1].reference).contextInference;
   check(code+" contextual contrast",()=>c.comparison.senses.length===2&&c.comparison.senses.every((s,i)=>s.sense===rows[i].sense)&&c.comparison.transfer.includes("not assume"));
  }
  check("neighbor cannot inherit lexical occurrence",()=>!ask("Context word G3056; John 1:2").citations.length);
  check("different number refused",()=>!ask("Context word G4561; John 1:1").citations.length);
  check("unknown code refused",()=>!ask("Context word H99999").citations.length);
  check("grammar separate from lexical",()=>{const r=ask("Context focus grammar; John 1:1").contextInference;return r.groups[0].matches.every(m=>m.key==="semantic:word-john");});
 });
 run("12Q.5 cross-passage context and transfer guards",check=>{
  for(const [a,b] of CONTEXT_COMPARE_CASES){
   const r=ask("Context compare "+a+"; "+b).contextInference;
   check(a+" vs "+b+" distinct groups",()=>r.groups.length===2&&r.groups[0].reference===a&&r.groups[1].reference===b);
   check(a+" vs "+b+" exact shared study membership",()=>{const keys=r.groups.map(g=>g.matches.map(m=>m.key));return JSON.stringify(r.comparison.sharedStudyKeys)===JSON.stringify(keys[0].filter(k=>keys[1].includes(k)))&&r.comparison.leftOnly.every(k=>!keys[1].includes(k))&&r.comparison.rightOnly.every(k=>!keys[0].includes(k));});
   check(a+" vs "+b+" no assumed transfer",()=>r.comparison.transfer==="not established by contextual overlap");
  }
  check("partial comparison does not extrapolate",()=>{const r=ask("Context compare John 1:1; Romans 12:2").contextInference;return r.status==="partial contextual coverage"&&r.groups[1].coverage==="no indexed annotation"&&r.comparison.sharedStudyKeys.length===0;});
 });
 run("12Q.6 exact evidence and edition safeguards",check=>{
  for(const row of indexed){
   const q="Context study "+row.key+"; "+first(row),a=ask(q),r=a.contextInference;
   check(row.key+" exact evidence union",()=>{const ids=new Set(row.contexts.flatMap(c=>retrieveCatalogRange(bible,c,parse).map(v=>v.id)));return a.citations.length===ids.size&&a.citations.every(v=>ids.has(v.id)&&bible.validate(v))&&r.sections.find(s=>s.key===row.key).sourceIds.length===ids.size;});
   check(row.key+" correct ledger membership",()=>r.ledger.every(v=>r.sections.every(s=>s.sourceIds.includes(v.id)===v.sectionKeys.includes(s.key)))&&r.ledger.length===a.citations.length);
   check(row.key+" missing context fails closed",()=>{const f=dynamicResearchFixture();f.verses.delete(a.citations.at(-1).reference);const x=contextInferenceAnswer(q,f.bible,f.parse);return !x.citations.length&&!x.contextInference.sections.length&&!x.contextInference.groups.length;});
  }
  check("wrong edition fails closed",()=>!contextInferenceAnswer("Context passage John 1:1",{...bible,translation:"wrong"},parse).citations.length);
  check("missing comparison context fails closed",()=>{const f=dynamicResearchFixture();f.verses.delete("Luke 8:12");const a=contextInferenceAnswer("Context contrast G3056; John 1:1; Luke 8:11",f.bible,f.parse);return a.contextInference.status==="context unavailable"&&!a.citations.length&&!a.contextInference.comparison;});
 });
 run("12Q.7 command boundaries and refusal",check=>{
  for(const q of CONTEXT_EXAMPLES)check(q,()=>ask(q).citations.length>0);
  for(const q of ["Context","Context passage John 1:1-3","Context passage John 1:1 and Matthew 1:1","Context passage Hezekiah 1:1","Context focus unknown; John 1:1","Context study theology:unknown; John 1:1","Context word G3056; John 1:1; Luke 8:11","Context contrast G3056; John 1:1; John 1:1","Context compare John 1:1; John 1:1","Context word nonsense","Context passage "+ "x".repeat(501)])check(q.slice(0,65),()=>!ask(q).citations.length&&!ask(q).contextInference.sections.length);
  for(const q of ["Contextual grammar John 1:1","Research question John 1:1","Argument case sabbath","Discourse speaker John 18:36","Theology covenant sabbath"])check("preserve "+q,()=>routeContext(q,parse)===null);
  check("alias canonicalized",()=>exactContextRef("Jn 1:1",parse)?.reference==="John 1:1");
 });
 run("12Q.8 integrated reproducibility",check=>{
  for(const q of CONTEXT_EXAMPLES){
   const a=ask(q),b=ask(q);
   check(q+" deterministic",()=>JSON.stringify(a)===JSON.stringify(b));
   check(q+" source identity",()=>a.citations.every(c=>bible.validate(c))&&a.contextInference.ledger.length===a.citations.length&&new Set(a.citations.map(c=>c.id)).size===a.citations.length);
   check(q+" qualification retained",()=>a.text.includes(qualification)&&a.contextInference.sections.filter(s=>s.domain!=="scripture").every(s=>s.limit));
  }
 });
 return {reports,total:reports.reduce((n,r)=>n+r.total,0),passed:reports.reduce((n,r)=>n+r.passed,0),kind:"Catalog coverage, exact anchors, occurrence identity, contextual routing, missing evidence and reproducibility fixture checks; not independently reviewed historical interpretation."};
}
