import {RESEARCH_DOSSIERS,RESEARCH_DOMAINS} from "../../data/researchDossiers.js";
import {THEOLOGICAL_RECORDS} from "../../data/theologicalStudies.js";
import {HERMENEUTIC_RECORDS} from "../../data/hermeneuticStudies.js";
import {DISCOURSE_RECORDS} from "../../data/discourseStudies.js";
import {INTERTEXT_RECORDS} from "../../data/intertextStudies.js";
import {SENSE_RECORDS} from "../../data/semanticSenses.js";
import {GRAMMAR_RECORDS} from "../../data/semanticGrammar.js";
import {theologyAnswer} from "./theologicalInvestigation.js";
import {hermeneuticAnswer} from "./hermeneuticInvestigation.js";
import {discourseAnswer} from "./discourseInvestigation.js";
import {intertextAnswer} from "./intertextInvestigation.js";
import {semanticAnswer} from "./semanticInvestigation.js";
import {retrieveCatalogRange} from "./catalogStudy.js";
const normalize=s=>String(s??"").trim().replace(/[?.!]+$/,"").replace(/\s+/g," ").toLowerCase();
const adapters={
 theology:{catalog:THEOLOGICAL_RECORDS,answer:theologyAnswer,status:"indexed theological study"},
 hermeneutic:{catalog:HERMENEUTIC_RECORDS,answer:hermeneuticAnswer,status:"indexed hermeneutical study"},
 discourse:{catalog:DISCOURSE_RECORDS,answer:discourseAnswer,status:"indexed discourse study"},
 intertext:{catalog:INTERTEXT_RECORDS,answer:intertextAnswer,status:"indexed intertextual study"},
 semantic:{catalog:[...SENSE_RECORDS,...GRAMMAR_RECORDS],answer:semanticAnswer,status:"indexed research notes"}
};
const modes=["plan","dossier","evidence","compare","report","summary","next","previous"];
const qualification="Editorial research synthesis of exact indexed studies. Repeated citations are not independent corroboration. Selected contexts are not exhaustive and do not prove unrestricted theological entailment.";
const find=id=>RESEARCH_DOSSIERS.find(d=>[d.id,d.title].some(s=>normalize(s)===normalize(id)));
const key=s=>s.domain+":"+s.id;
export function resolve(section){
 const adapter=adapters[section.domain];const rows=adapter?.catalog.filter(r=>r.id===section.id)||[];
 if(rows.length!==1)return null;
 const row=rows[0],refs=row.contexts||[...(row.sourceContext||[]),...(row.targetContext||[])];
 const contexts=refs.length?refs:[row.context,row.relatedContext].filter(Boolean);
 if(!contexts.length)return null;
 return {adapter,row,contexts};
}
export const RESEARCH_EXAMPLES=["Research dossier preincarnate-son","Research plan new-covenant","Research evidence sabbath; theology:sabbath","Research compare preincarnate-son; theology:preexistence; semantic:logos-john","Research report faith-works"];
export function routeResearch(input){
 const q=normalize(input);if(!q.startsWith("research ")||q.length>500)return null;
 const match=q.match(/^research (plan|dossier|evidence|compare|report|summary|next|previous)(?:\s+(.+))?$/);
 return match?{mode:match[1],parts:match[2]?match[2].split(";").map(normalize):[]}:null;
}
export function planResearch(route,session){
 const {mode,parts}=route;let dossier,selected=[],index=-1;
 if(["summary","next","previous"].includes(mode)){
  if(parts.length||!session?.id)return null;dossier=find(session.id);if(!dossier)return null;
  if(mode==="summary")selected=dossier.sections;
  else {index=mode==="next"?session.index+1:session.index-1;if(index<0||index>=dossier.sections.length)return null;selected=[dossier.sections[index]];}
 }else{
  const arity=mode==="evidence"?2:mode==="compare"?3:1;
  if(parts.length!==arity||parts.some(p=>!p))return null;dossier=find(parts[0]);if(!dossier)return null;
  if(mode==="evidence"||mode==="compare"){
   selected=parts.slice(1).map(k=>dossier.sections.find(s=>key(s)===k));
   if(selected.some(s=>!s)||new Set(selected.map(key)).size!==selected.length)return null;
   index=mode==="evidence"?dossier.sections.indexOf(selected[0]):-1;
  }else selected=dossier.sections;
 }
 if(selected.some(s=>!resolve(s)))return null;
 return {mode,dossier,selected,index};
}
function expectedEvidence(contexts,bible,parse){
 if(!bible||!parse)return null;const map=new Map();
 for(const context of contexts){const verses=retrieveCatalogRange(bible,context,parse);if(!verses?.length)return null;
  for(const v of verses){if(v.translation!==bible.translation||!v.text?.trim()||!v.id||!bible.validate(v))return null;
   if(map.has(v.id)&&map.get(v.id).reference!==v.reference)return null;map.set(v.id,v);}
 }return map;
}
export function sectionAnswer(section,bible,parse){
 const r=resolve(section);if(!r)return null;
 const expected=expectedEvidence(r.contexts,bible,parse);if(!expected)return null;
 const a=r.adapter.answer(section.question,bible,parse),result=a?.[section.domain];
 if(result?.status!==r.adapter.status||result.missing?.length||result.records?.length!==1||result.records[0].id!==section.id||!a.citations?.length)return null;
 const ids=new Set(a.citations.map(c=>c.id));
 if(ids.size!==expected.size||ids.size!==a.citations.length||a.citations.some(c=>!expected.has(c.id)||c.translation!==bible.translation||!bible.validate(c)||expected.get(c.id).reference!==c.reference||expected.get(c.id).text!==c.text))return null;
 const row=result.records[0];
 return {key:key(section),domain:section.domain,id:section.id,title:row.title||[row.source,row.target].filter(Boolean).join(" → ")||row.reference,question:section.question,contexts:r.contexts,observations:row.observations||[row.observation],limit:row.limit||row.rule,classification:row.evidenceLabel||row.classification||row.sense||null,assessments:(row.assessments||[]).map(c=>({text:c.text,label:c.label,status:c.status})),sourceIds:[...ids],citations:[...expected.values()]};
}
export function ledgerFor(sections){
 const citations=new Map(),membership=new Map();for(const s of sections){for(const c of s.citations){
  if(citations.has(c.id)&&citations.get(c.id).reference!==c.reference)return null;
  citations.set(c.id,c);if(!membership.has(c.id))membership.set(c.id,new Set());membership.get(c.id).add(s.key);
 }}
 const ledger=[...citations.values()].map(v=>({id:v.id,reference:v.reference,translation:v.translation,sectionKeys:[...membership.get(v.id)]}));
 const overlap=ledger.filter(v=>v.sectionKeys.length>1).map(v=>v.id);
 return {citations:[...citations.values()],ledger,overlap,appearances:sections.reduce((n,s)=>n+s.sourceIds.length,0)};
}
export function createResearchSession(){
 let current=null;
 return {get:edition=>current?.edition===edition?{...current}:null,clear:()=>{current=null;},save:(edition,plan)=>{current={edition,id:plan.dossier.id,index:plan.index};}};
}
const format=(research)=>[
 research.title||"Research dossier","Status: "+research.status,...(research.question?[research.question]:[]),
 ...research.plan.map(s=>s.key+" — "+s.question),
 ...research.sections.flatMap(s=>[s.domain+" — "+s.title,...s.observations.filter(Boolean),...(s.classification?["Classification: "+s.classification]:[]),...s.assessments.map(a=>a.text+" — "+a.label),"Context: "+s.contexts.join("; "),"Limit: "+s.limit]),
 ...(research.synthesis?["Synthesis: "+research.synthesis,"Scope: "+research.limit]:[]),
 ...(research.ledger.length?["Evidence ledger: "+research.ledger.length+" distinct verse citations; "+research.appearances+" section appearances; "+research.overlap.length+" shared verses."]:[]),
 ...(research.mode==="report"?research.ledger.map(v=>v.reference+" ("+v.translation+") — "+v.sectionKeys.join(", ")):[]),
 ...research.missing,research.qualification].join("\n\n");
export function researchDossierAnswer(input,bible,parse,session){
 const route=routeResearch(input);if(!route)return null;
 const edition=bible?.translation,plan=planResearch(route,session?.get(edition)),research={mode:route.mode,status:"insufficient indexed evidence",id:null,title:"Research dossier",question:"",edition:edition||null,plan:[],sections:[],ledger:[],overlap:[],appearances:0,synthesis:null,limit:null,missing:[],qualification};
 let citations=[],suggestions=RESEARCH_EXAMPLES;
 if(!plan){research.missing.push("No exact dossier, section or follow-up matches. Use a listed dossier and section key. No claim assessed.");}
 else{
  const {dossier,selected}=plan;Object.assign(research,{id:dossier.id,title:dossier.title,question:dossier.question,plan:selected.map(s=>({key:key(s),domain:s.domain,question:s.question}))});
  suggestions=["Research dossier "+dossier.id,"Research report "+dossier.id,...dossier.sections.map(s=>"Research evidence "+dossier.id+"; "+key(s))];
  if(route.mode==="plan"){session?.clear();research.status="indexed research plan";research.qualification+=" A plan lists intended questions only; no evidence has been retrieved.";}
  else{
   const sections=selected.map(s=>sectionAnswer(s,bible,parse));
   if(sections.some(s=>!s)){research.status="context unavailable";research.missing=selected.filter((_,i)=>!sections[i]).map(s=>key(s)+": required exact evidence or edition unavailable");}
   else{
    const ledger=ledgerFor(sections);
    if(!ledger||ledger.citations.length>160){research.status="context unavailable";research.missing.push("Evidence identity or dossier size limit failed; narrow the research.");}
    else{
     research.status="verified indexed research";research.sections=sections.map(({citations,...s})=>s);research.ledger=ledger.ledger;research.overlap=ledger.overlap;research.appearances=ledger.appearances;citations=ledger.citations;
     if(["dossier","report","summary"].includes(route.mode)){research.synthesis=dossier.synthesis;research.limit=dossier.limit;}
     session?.save(edition,plan);
     if(plan.index+1<dossier.sections.length)suggestions.unshift("Research next");
     if(plan.index>0)suggestions.unshift("Research previous");
    }
   }
  }
 }
 // Failed explicit studies cannot leave an unrelated dossier as active context.
 if(research.status==="context unavailable"||research.status==="insufficient indexed evidence"&&!["next","previous"].includes(route.mode))session?.clear();
 return {text:format(research),citations,suggestions,researchDossier:research};
}
// Independent in-memory reference fixture built from catalog ranges; verifies
// plumbing and fail-closed behavior, not historical or theological entailment.
export function researchFixture(edition="fixture"){
 const verses=new Map();for(const d of RESEARCH_DOSSIERS)for(const s of d.sections)for(const context of resolve(s).contexts){
  const m=context.match(/^(.+) (\d+):(\d+)(?:-(\d+))?$/);if(!m)throw Error("Invalid catalog context "+context);
  for(let n=Number(m[3]);n<=Number(m[4]||m[3]);n++){const reference=m[1]+" "+m[2]+":"+n;verses.set(reference,{reference,id:edition+":"+reference,translation:edition,text:"fixture"});}
 }
 const bible={translation:edition,get:p=>{const v=verses.get(p.book+" "+p.chapter+":"+p.verse);return v?[v]:[];},validate:v=>verses.get(v.reference)===v};
 const parse=s=>{const m=s.match(/^(.+) (\d+):(\d+)$/);return m?[{book:m[1],chapter:Number(m[2]),verse:Number(m[3])}]:[];};
 return {verses,bible,parse};
}
export function runPhase12NAudit(){
 const reports=[];const run=(stage,fn)=>{const cases=[];const check=(name,f)=>{try{cases.push({name,pass:!!f()})}catch(e){cases.push({name,pass:false,error:String(e.message||e)})}};fn(check);reports.push({stage,total:cases.length,passed:cases.filter(c=>c.pass).length,cases});};
 const fixture=researchFixture(),{bible,parse}=fixture,ask=(q,s)=>researchDossierAnswer(q,bible,parse,s);
 run("12N.1 dossier catalog and routing",check=>{
  check("12 exact dossiers",()=>RESEARCH_DOSSIERS.length===12);
  check("five domains",()=>RESEARCH_DOMAINS.every(d=>RESEARCH_DOSSIERS.some(x=>x.sections.some(s=>s.domain===d))));
  for(const d of RESEARCH_DOSSIERS){
   check(d.id+" unique",()=>RESEARCH_DOSSIERS.filter(x=>x.id===d.id).length===1&&RESEARCH_DOSSIERS.filter(x=>normalize(x.title)===normalize(d.title)).length===1);
   check(d.id+" exact title",()=>planResearch(routeResearch("Research dossier "+d.title)).dossier===d);
   check(d.id+" distinct domain and section keys",()=>new Set(d.sections.map(s=>s.domain)).size>=2&&new Set(d.sections.map(key)).size===d.sections.length);
   check(d.id+" scope",()=>d.synthesis.length>30&&d.limit.length>25&&d.question.endsWith("?"));
  }
 });
 run("12N.2 decomposed research planning",check=>{
  for(const d of RESEARCH_DOSSIERS){
   const q="Research plan "+d.id;
   check(d.id+" plan exact sections",()=>{const a=researchDossierAnswer(q);return a.researchDossier.status==="indexed research plan"&&a.researchDossier.plan.length===d.sections.length&&!a.citations.length&&!a.researchDossier.synthesis&&!a.researchDossier.sections.length;});
   for(const s of d.sections)check(d.id+" resolves "+key(s),()=>!!resolve(s)&&resolve(s).contexts.every(c=>typeof c==="string"&&c.length>0));
  }
 });
 run("12N.3 validated evidence ledger",check=>{
  for(const d of RESEARCH_DOSSIERS){
   const a=ask("Research dossier "+d.id),r=a.researchDossier;
   check(d.id+" complete dossier",()=>r.status==="verified indexed research"&&r.sections.length===d.sections.length&&a.citations.length===r.ledger.length);
   check(d.id+" exact ledger membership",()=>a.citations.length>0&&new Set(a.citations.map(v=>v.id)).size===a.citations.length&&r.ledger.every(v=>v.sectionKeys.length>0&&r.sections.every(s=>s.sourceIds.includes(v.id)===v.sectionKeys.includes(s.key))));
   for(const s of d.sections)check(d.id+" "+key(s)+" exact passage context",()=>{const expected=expectedEvidence(resolve(s).contexts,bible,parse);const actual=r.sections.find(x=>x.key===key(s));return actual?.sourceIds.length===expected.size&&actual.sourceIds.every(id=>expected.has(id));});
  }
 });
 run("12N.4 bounded synthesis and evidence scopes",check=>{
  for(const d of RESEARCH_DOSSIERS){
   const a=ask("Research dossier "+d.id),r=a.researchDossier;
   check(d.id+" qualified synthesis",()=>r.synthesis===d.synthesis&&r.limit===d.limit&&r.qualification.includes("not independent corroboration"));
   check(d.id+" each section scoped",()=>r.sections.every(s=>s.observations.length>0&&s.limit?.length>15&&s.sourceIds.length>0));
   check(d.id+" scoped individual evidence",()=>{const s=d.sections[0],e=ask("Research evidence "+d.id+"; "+key(s)).researchDossier;return e.sections.length===1&&e.sections[0].key===key(s)&&e.synthesis===null&&e.limit===null;});
  }
 });
 run("12N.5 comparative overlap and missing evidence",check=>{
  for(const d of RESEARCH_DOSSIERS){
   const [s,t]=d.sections,a=ask("Research compare "+d.id+"; "+key(s)+"; "+key(t)),r=a.researchDossier;
   check(d.id+" overlap counted not duplicated",()=>{const [x,y]=r.sections;return r.status==="verified indexed research"&&r.sections.length===2&&r.overlap.length===x.sourceIds.filter(id=>y.sourceIds.includes(id)).length&&r.appearances===r.ledger.length+r.overlap.length&&!r.synthesis;});
   check(d.id+" missing context withheld",()=>{const f=researchFixture();const first=expectedEvidence(resolve(t).contexts,f.bible,f.parse).values().next().value;f.verses.delete(first.reference);const x=researchDossierAnswer("Research dossier "+d.id,f.bible,f.parse);return x.researchDossier.status==="context unavailable"&&!x.citations.length&&!x.researchDossier.synthesis&&!x.researchDossier.sections.length&&!x.researchDossier.ledger.length;});
   check(d.id+" wrong edition withheld",()=>{const x=researchDossierAnswer("Research dossier "+d.id,{...bible,translation:"other"},parse);return x.researchDossier.status==="context unavailable"&&!x.citations.length;});
  }
 });
 run("12N.6 scoped conversational follow-ups",check=>{
  for(const d of RESEARCH_DOSSIERS){
   const session=createResearchSession();
   check(d.id+" orphan follow-up refused",()=>ask("Research next",session).researchDossier.status==="insufficient indexed evidence");
   check(d.id+" session first section",()=>{ask("Research dossier "+d.id,session);const a=ask("Research next",session);return a.researchDossier.sections[0]?.key===key(d.sections[0]);});
   check(d.id+" next and previous",()=>{const a=ask("Research next",session),b=ask("Research previous",session);return a.researchDossier.sections[0]?.key===key(d.sections[1])&&b.researchDossier.sections[0]?.key===key(d.sections[0]);});
   check(d.id+" edition isolation",()=>!session.get("other"));
   check(d.id+" reset",()=>{session.clear();return !session.get(bible.translation)&&!ask("Research summary",session).citations.length;});
  }
  check("plan clears stale study",()=>{const s=createResearchSession();ask("Research dossier sabbath",s);ask("Research plan faith-works",s);return !s.get(bible.translation);});
  check("invalid explicit study clears stale study",()=>{const s=createResearchSession();ask("Research dossier sabbath",s);ask("Research dossier unknown",s);return !s.get(bible.translation);});
 });
 run("12N.7 reproducible research report",check=>{
  for(const d of RESEARCH_DOSSIERS){
   const a=ask("Research report "+d.id),b=ask("Research dossier "+d.id);
   check(d.id+" stable report and evidence",()=>a.researchDossier.status==="verified indexed research"&&a.researchDossier.synthesis===b.researchDossier.synthesis&&JSON.stringify(a.researchDossier.ledger)===JSON.stringify(b.researchDossier.ledger));
   check(d.id+" report has provenance",()=>a.researchDossier.ledger.length>0&&a.researchDossier.ledger.every(v=>a.text.includes(v.reference+" ("+v.translation+")")));
   check(d.id+" report qualification",()=>a.text.includes(d.limit)&&a.text.includes(qualification));
  }
 });
 run("12N.8 integrated research benchmark",check=>{
  for(const q of RESEARCH_EXAMPLES)check(q,()=>ask(q).researchDossier.status.startsWith("indexed")||ask(q).researchDossier.status==="verified indexed research");
  for(const q of ["Show John 1:1","Theology christology preexistence","Intertext theme new-covenant","Hermeneutic genre Psalms 23:1","Discourse speaker John 18:36","Semantic sense John 1:1; G3056","Cross study Nathan","Research graph Pilate"])check("preserve "+q,()=>routeResearch(q)===null);
  for(const q of ["Research dossier unknown","Research evidence sabbath; fake","Research dossier sabbath; faith-works","Research compare sabbath; theology:sabbath; theology:sabbath","Research compare sabbath; theology:sabbath; theology:abraham","Research report","Research next unknown"])check("reject "+q,()=>{const a=ask(q);return a.researchDossier.status==="insufficient indexed evidence"&&!a.citations.length;});
  check("invalid verse validation rejected",()=>!researchDossierAnswer("Research dossier sabbath",{...bible,validate:()=>false},parse).citations.length);
  check("no Bible rejected",()=>!researchDossierAnswer("Research dossier sabbath").citations.length);
  check("length guard",()=>routeResearch("Research dossier "+"x".repeat(501))===null);
  check("duplicate cross-domain citation actually occurs",()=>ask("Research dossier new-covenant").researchDossier.overlap.length>0);
  check("no report with incomplete evidence",()=>{const f=researchFixture();f.verses.delete("John 1:1");const r=researchDossierAnswer("Research report preincarnate-son",f.bible,f.parse).researchDossier;return r.status==="context unavailable"&&!r.synthesis&&!r.ledger.length;});
 });
 return {reports,total:reports.reduce((n,r)=>n+r.total,0),passed:reports.reduce((n,r)=>n+r.passed,0),kind:"Catalog, actual module composition, synthetic retrieval, scope, session and reporting checks; not independent scholarly validation."};
}
