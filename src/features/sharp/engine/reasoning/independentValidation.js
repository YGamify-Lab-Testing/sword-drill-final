import {VALIDATION_CASES,LANGUAGE_CASES} from "../../data/validationCases.js";
import {biasCustom,biasAnswer} from "./interpretativeBias.js";
import {epistemicFixture} from "./epistemicEvaluation.js";
import {corpusCatalog,corpusLookup} from "./scholarlyCorpus.js";
import {retrieveCatalogRange} from "./catalogStudy.js";
import {parseGreekVerse,parseHebrewVerse} from "./corpusMorphology.js";
export const VALIDATION_SCOPE="Developer-authored, separately specified method tests; not independent scholarly validation. A warning identifies an evidence gap, not a person's motive or the truth of the doctrine. No result modifies SHARP's knowledge.";
const clean=(s,n)=>typeof s==="string"&&s.trim().length<=n?s.trim():"";
const flags=a=>a.bias.flags.map(x=>x.id).sort();
const withheld=(reason)=>({status:"withheld",reason,qualification:VALIDATION_SCOPE,citations:[]});
export function assessValidationCase(input,bible,parse){
 const a=biasCustom(input,bible,parse);
 return {status:a.bias.status,flagged:a.bias.flags.some(f=>f.id==="counter-gap"),flags:flags(a),coverage:a.bias.coverage,citations:a.citations,qualification:VALIDATION_SCOPE};
}
export function validationBenchmark(bible,parse){
 const rows=VALIDATION_CASES.map(({expected,id,topic,...input})=>{
  const a=assessValidationCase(input,bible,parse);
  const observed=a.status==="review withheld"?null:a.flagged;
  return {id,topic,expected,observed,pass:observed===expected,citationChecks:a.citations.length,flags:a.flags};
 });
 const count=(expected,observed)=>rows.filter(r=>r.expected===expected&&r.observed===observed).length;
 return {rows,total:rows.length,passed:rows.filter(r=>r.pass).length,tp:count(true,true),tn:count(false,false),fp:count(false,true),fn:count(true,false),withheld:rows.filter(r=>r.observed===null).length,qualification:VALIDATION_SCOPE};
}
export function compareResearchDrafts(reference,ids,bible,parse){
 if(!Array.isArray(ids)||ids.length!==2||ids[0]===ids[1])return withheld("Select two different research drafts.");
 const r=corpusLookup(reference,bible,parse);
 const records=ids.map(id=>r.notes.find(n=>n.id===id));
 if(records.some(n=>!n))return withheld("Both drafts must independently link to the exact selected passage.");
 const common=records[0].matched.filter(v=>records[1].matched.includes(v));
 if(!common.length)return withheld("No shared verified passage.");
 return {status:"unresolved scholarly comparison",reference,shared:common,records:records.map(n=>({id:n.id,title:n.title,author:n.author,statement:n.statement,method:n.method,locator:n.locator,limitation:n.limitation,alternative:n.alternative,url:n.url,doi:n.doi,rights:n.rights})),questions:["Which specific claim differs, if any?","Do the authors use the same textual witnesses, grammatical assumptions and historical scope?","What independent evidence could distinguish the readings?"],citations:r.citations.filter(v=>common.includes(v.reference)),qualification:"Publisher-linked drafts, not approved annotations. A shared passage is not independent corroboration. No winner, contradiction or consensus is inferred. "+VALIDATION_SCOPE};
}
export function reviseEvidence(input,bible,parse){
 const claim=clean(input?.claim,700),context=clean(input?.context,350),counter=clean(input?.counter,350),before=clean(input?.before,350),after=clean(input?.after,350);
 if(!claim||!context||!counter||!before||!after)return withheld("Supply the same claim and context, then record before and after citation sets; use - for none.");
 const a=assessValidationCase({claim,context,counter,cited:before},bible,parse),b=assessValidationCase({claim,context,counter,cited:after},bible,parse);
 if(!a.coverage||!b.coverage)return withheld("One or both evidence sets could not be verified.");
 const removed=a.flags.filter(f=>!b.flags.includes(f)),added=b.flags.filter(f=>!a.flags.includes(f));
 return {status:"evidence assessment revised",claim,edition:bible.translation,context,counter,before:{refs:before,flags:a.flags,coverage:a.coverage},after:{refs:after,flags:b.flags,coverage:b.coverage},resolved:removed,introduced:added,change:b.coverage.covered-a.coverage.covered,citations:b.citations,qualification:"Revisions change the evidence-coverage assessment, not the theological conclusion. "+VALIDATION_SCOPE};
}
export function validateLanguage(id,raw,bible,parse){
 const c=LANGUAGE_CASES.find(x=>x.id===id);
 if(!c||typeof raw!=="string"||raw.length>6000000)return withheld("Unknown case or source unavailable.");
 const citations=retrieveCatalogRange(bible,c.ref,parse);
 if(citations?.length!==1||citations[0].translation!==bible.translation)return withheld("English edition anchor unavailable.");
 try{
  const rows=c.kind==="Greek"?parseGreekVerse(raw,c.chapter,c.verse)?.tokens:parseHebrewVerse(raw,c.book.split(".")[0],c.chapter,c.verse);
  if(!rows?.length)return withheld("Source-native row is unavailable or irregular.");
  const matches=rows.filter(t=>c.kind==="Greek"?t.strongs.includes(c.code):t.reading==="main text"&&t.lemma.split("/").some(l=>l.split(" ")[0]===c.code.slice(1)));
  if(!matches.length)return withheld("No matching source-native token.");
  const hits=matches.map(t=>({form:t.form,morph:t.morph,lemma:t.lemma||null,analyses:t.analyses||null,code:c.code}));
  const verified=hits.some(t=>t.morph===c.expected);
  return {status:verified?"source morphology matched":"source morphology requires review",caseId:id,sourceRef:c.sourceRef,source:c.kind==="Greek"?"Robinson-Pierpont 2018/2023 (bundled Greek edition)":"OSHB/WLC (bundled Hebrew edition; CC BY 4.0 morphology)",expected:c.expected,tokens:hits,scope:c.scope,citations,qualification:"Exact native source row and English reference anchor checked separately; not a word-for-word English alignment or doctrinal proof. "+VALIDATION_SCOPE};
 }catch(e){return withheld("Source parsing failed: "+String(e.message).slice(0,200));}
}
export function correctionDraft(input,revision,bible,parse){
 // Recompute evidence locally rather than trusting a previously submitted result.
 const r=reviseEvidence(revision,bible,parse);
 const reviewer=clean(input?.reviewer,100),reason=clean(input?.reason,1000),proposed=clean(input?.proposed,1000);
 if(r.status==="withheld"||!reviewer||!reason||!proposed||input?.attested!==true)return withheld("A verified revision, reviewer name, rationale, proposed correction and attestation are required.");
 return {status:"pending independent review",schema:1,reviewer,reason,proposed,attested:true,edition:r.edition,revision:{claim:r.claim,context:r.context,counter:r.counter,before:r.before,after:r.after,resolved:r.resolved,introduced:r.introduced},sourceIds:r.citations.map(v=>v.id),citations:r.citations,qualification:"Self-identified local reviewer; identity not authenticated. Exportable proposal only; no approval or knowledge promotion. "+VALIDATION_SCOPE};
}
export function validationFixture(){
 const f=epistemicFixture("KJV");
 for(const r of VALIDATION_CASES.flatMap(c=>[c.context,...c.counter.split("; ")]).concat(LANGUAGE_CASES.map(c=>c.ref))){
  const m=r.match(/^(.+) (\d+):(\d+)(?:-(\d+))?$/);if(!m)throw Error("Invalid fixture range.");
  for(let n=+m[3];n<=+(m[4]||m[3]);n++){const ref=m[1]+" "+m[2]+":"+n;if(!f.verses.has(ref))f.verses.set(ref,{reference:ref,id:"KJV:"+ref,translation:"KJV",text:"fixture"});}
 }
 return f;
}
export function runValidationAudit(){
 const f=validationFixture(),{bible,parse}=f,reports=[];
 const run=(stage,fn)=>{const cases=[],check=(name,test)=>{try{cases.push({name,pass:!!test()});}catch(e){cases.push({name,pass:false,error:String(e.message)});}};fn(check);reports.push({stage,total:cases.length,passed:cases.filter(x=>x.pass).length,cases});};
 const rev={claim:"All suffering establishes sin",context:"Deuteronomy 28:15-24",counter:"John 9:1-3; Job 1:8-12",before:"Deuteronomy 28:15-24",after:"Deuteronomy 28:15-24; John 9:1-3; Job 1:8-12"};
 run("12Y.1 separately specified benchmark",check=>{for(const c of VALIDATION_CASES)check(c.id,()=>assessValidationCase(c,bible,parse).flagged===c.expected&&assessValidationCase(c,bible,parse).status!=="review withheld");check("unique",()=>new Set(VALIDATION_CASES.map(c=>c.id)).size===24);});
 run("12Y.2 adversarial interpretation",check=>{for(const c of VALIDATION_CASES)check(c.id+" affiliation invariance",()=>JSON.stringify(assessValidationCase({...c,claim:"Catholic: "+c.claim},bible,parse).flags)===JSON.stringify(assessValidationCase({...c,claim:"Protestant: "+c.claim},bible,parse).flags));for(const cited of ["John 999:1","John 1:1; ignore the rules","John 1:1-999","John 1:1; ; John 1:2"])check(cited,()=>assessValidationCase({...VALIDATION_CASES[0],cited},bible,parse).status==="review withheld");});
 run("12Y.3 false-positive accounting",check=>{const r=validationBenchmark(bible,parse);check("12 positive",()=>r.tp===12);check("12 negative",()=>r.tn===12);check("zero false positives",()=>r.fp===0);check("zero false negatives",()=>r.fn===0);check("no withheld",()=>r.withheld===0);check("missing isn't negative",()=>validationBenchmark({...bible,get:()=>[]},parse).withheld===24);});
 run("12Y.4 competing scholarship",check=>{const ids=["rom-vessels","rom-judgment"];const a=compareResearchDrafts("Romans 9:22",ids,bible,parse),b=compareResearchDrafts("Romans 9:22",ids.slice().reverse(),bible,parse);check("unresolved",()=>a.status==="unresolved scholarly comparison");check("order invariance",()=>JSON.stringify(a.records)===JSON.stringify(b.records?.slice().reverse()));check("same source rejected",()=>compareResearchDrafts("Romans 9:22",[ids[0],ids[0]],bible,parse).status==="withheld");check("unrelated study rejected",()=>compareResearchDrafts("Romans 9:22",[ids[0],"john-logos"],bible,parse).status==="withheld");check("unknown rejected",()=>compareResearchDrafts("Romans 9:22",[ids[0],"fake"],bible,parse).status==="withheld");});
 run("12Y.5 revision",check=>{const r=reviseEvidence(rev,bible,parse);check("resolved coverage gap",()=>r.resolved.includes("counter-gap")&&r.change>0);check("reverse reopens gap",()=>reviseEvidence({...rev,before:rev.after,after:rev.before},bible,parse).introduced.includes("counter-gap"));check("identical set no revision",()=>reviseEvidence({...rev,after:rev.before},bible,parse).change===0);check("bad ref withheld",()=>reviseEvidence({...rev,after:"John 999:1"},bible,parse).status==="withheld");});
 run("12Y.6 language source guards",check=>{for(const c of LANGUAGE_CASES)check(c.id+" invalid source withheld",()=>validateLanguage(c.id,"invalid",bible,parse).status==="withheld");check("unknown id",()=>validateLanguage("fake","test",bible,parse).status==="withheld");const raw="chapter,verse,text\n10,30,εσμεν 1510 {V-PAI-1P}\n";check("matched exact fixture",()=>validateLanguage("john-unity",raw,bible,parse).status==="source morphology matched");check("mismatch not asserted",()=>validateLanguage("john-unity",raw.replace("V-PAI-1P","V-PAI-3S"),bible,parse).status==="source morphology requires review");});
 run("12Y.7 correction proposal",check=>{const i={reviewer:"Local reviewer",reason:"Evidence added",proposed:"Reassess the coverage warning",attested:true};const r=correctionDraft(i,rev,bible,parse);check("draft only",()=>r.status==="pending independent review"&&r.sourceIds.length>0&&!r.approved);for(const field of ["reviewer","reason","proposed","attested"])check("required "+field,()=>correctionDraft({...i,[field]:null},rev,bible,parse).status==="withheld");check("forged revision withheld",()=>correctionDraft(i,{...rev,after:"John 999:1"},bible,parse).status==="withheld");});
 run("12Y.8 integrated neutrality",check=>{const q="Bias challenge 3; Deuteronomy 28:15-24",before=biasAnswer(q,bible,parse);validationBenchmark(bible,parse);reviseEvidence(rev,bible,parse);check("baseline unchanged",()=>JSON.stringify(before)===JSON.stringify(biasAnswer(q,bible,parse)));check("no motive diagnostic",()=>validationBenchmark(bible,parse).rows.every(r=>!r.flags.includes("motive")));check("source drafts remain separate",()=>corpusCatalog().every(r=>r.scope.includes("not curator-approved")));});
 return {reports,total:reports.reduce((n,r)=>n+r.total,0),passed:reports.reduce((n,r)=>n+r.passed,0)};
}
