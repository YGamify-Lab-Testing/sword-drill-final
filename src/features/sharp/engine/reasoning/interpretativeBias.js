import {EPISTEMIC_STUDIES,EPISTEMIC_CHALLENGES,EPISTEMIC_POSITIONS} from "../../data/epistemicCatalog.js";
import {epistemicAnswer,epistemicFixture,evidenceCoverage} from "./epistemicEvaluation.js";
import {extractResearchRefs} from "./dynamicResearch.js";
import {retrieveCatalogRange} from "./catalogStudy.js";
import {evaluateArgument} from "./formalLogic.js";
import {corpusBiasReview,CORPUS} from "./scholarlyCorpus.js";
export const BIAS_SCOPE="Method audit, not a diagnosis of motives or a doctrinal verdict. Coverage is relative to selected editorial contexts, not all Scripture. Missing references, wording differences and competing interpretations alone do not prove bias. Claims and source readings require independent evaluation.";
export const BIAS_STANDARDS=["not-assessed","contextual","context-and-language","tradition-only","translation-only"];
export const BIAS_APPLICATIONS=["not-assessed","original-audience","later-application","unqualified-transfer"];
export const BIAS_EDITION_IDS=["KJV","ASV","WEB","YLT"];
const norm=s=>String(s??"").trim().toLowerCase().replace(/\s+/g," ");
const flag=(id,kind,observation,review,sourceIds=[])=>({id,kind,observation,review,sourceIds});
const base=(mode,title)=>({mode,title,status:"review withheld",flags:[],missing:[],coverage:null,assessment:null,comparison:null,counterarguments:[],qualification:BIAS_SCOPE});
const output=(r,citations=[])=>({bias:r,citations,text:[r.title,"Status: "+r.status,...(r.assessment?[r.assessment]:[]),...(r.mode==="compare"&&r.comparison?["Reading A: "+r.comparison.left+" — "+r.comparison.leftRefs.join("; ")+"; method: "+r.comparison.standards[0],"Reading B: "+r.comparison.right+" — "+r.comparison.rightRefs.join("; ")+"; method: "+r.comparison.standards[1],r.comparison.qualification]:[]),...(r.coverage?["Selected context coverage: "+r.coverage.covered+"/"+r.coverage.total+" distinct verses examined; "+r.coverage.missingRanges.length+" incomplete ranges."]:[]),...r.flags.flatMap(f=>[f.kind+": "+f.observation,"Review: "+f.review]),...r.counterarguments.map(c=>c.question),...r.missing,BIAS_SCOPE].join("\n\n")});
const withheld=(mode,title,msg)=>output({...base(mode,title),missing:[msg]});
function validRefs(raw,parse){
 if(typeof raw!=="string"||raw.length>350)return null;
 if(!raw.trim()||raw.trim()==="-")return [];
 const parts=raw.split(";").map(x=>x.trim());if(parts.length>8||parts.some(x=>!x))return null;
 const refs=[];for(const part of parts){
  // The real BCV parser can compact complete chapter ranges into a chapter-only
  // OSIS token (e.g. Psalms 23:1-6). Verify endpoints independently and preserve
  // the explicitly entered verse bounds; never infer or expand a chapter.
  const m=part.match(/^(.+?\s+)(\d+):(\d+)(?:\s*[-–—]\s*(?:(\d+):)?(\d+))?$/);
  if(!m)return null;
  const ch=Number(m[2]),start=Number(m[3]),end=Number(m[5]||m[3]);
  if(ch<1||start<1||end<start||end-start>19||(m[4]&&Number(m[4])!==ch))return null;
  const endpoint=n=>{const p=extractResearchRefs(m[1]+ch+":"+n,parse);return !p.error&&p.refs?.length===1&&!p.remainder.trim()?p.refs[0]:null;};
  const a=endpoint(start),b=endpoint(end);
  if(!a||!b||a.book!==b.book||a.chapter!==ch||b.chapter!==ch||a.start!==start||b.start!==end)return null;
  refs.push(a.book+" "+ch+":"+start+(end!==start?"-"+end:""));
 }return [...new Set(refs)];
}
// Exact verse membership, not citation counts. Failure in either supplied or required range blocks all conclusions.
function coverage(groups,refs,bible,parse){
 const cov=evidenceCoverage(groups,bible,parse);
 if(!cov.complete||cov.missing.length)return {error:"Required study context unavailable; no assessment."};
 const supplied=refs.length?evidenceCoverage([{id:"user",refs}],bible,parse):{citations:[],complete:true,missing:[]};
 if(!supplied.complete||supplied.missing.length)return {error:"One or more supplied references could not be verified in this edition."};
 for(const v of supplied.citations){const existing=cov.citations.find(c=>c.id===v.id);if(existing&&(existing.text!==v.text||existing.reference!==v.reference||existing.translation!==v.translation))return {error:"Conflicting verse identity."};}
 const ids=new Set(supplied.citations.map(v=>v.id)),required=new Set(cov.citations.map(v=>v.id));
 const missingRanges=[];
 for(const g of groups)for(const ref of g.refs){
  const v=retrieveCatalogRange(bible,ref,parse);if(!v?.length)return {error:"Reference no longer verifies."};
  const missing=v.filter(c=>!ids.has(c.id));if(missing.length)missingRanges.push({reference:ref,role:g.role,missingIds:missing.map(c=>c.id),total:v.length});
 }
 const all=new Map([...cov.citations,...supplied.citations].map(v=>[v.id,v]));
 return {citations:[...all.values()],coverage:{total:required.size,covered:[...required].filter(id=>ids.has(id)).length,missingRanges,suppliedCount:ids.size,unrelatedCount:[...ids].filter(id=>!required.has(id)).length,scope:"user-declared references, not a record of everything the interpreter has read"},groups:cov.groups};
}
function omissions(r,c){
 r.coverage=c.coverage;
 const missing=c.coverage.missingRanges;
 if(!c.coverage.suppliedCount)r.flags.push(flag("no-reference","Evidence not supplied","No citation set was supplied.","Supply the exact verses used; no conclusion about omission or intent."));
 else{
  if(missing.length)r.flags.push(flag("context-gap","Context coverage gap",missing.map(x=>x.reference).join("; ")+" is not fully represented in the supplied citations.","Read the entire selected context before applying a claim; citation omission is not proof of deliberate exclusion.",[...new Set(missing.flatMap(x=>x.missingIds))]));
  const counter=missing.filter(x=>x.role==="potential counterevidence");
  if(counter.length)r.flags.push(flag("counter-gap","Potential confirmation-bias risk","Potential counterevidence is absent or partial in the declared citation set.","Evaluate the challenging passages with the same standard. This does not establish deliberate cherry-picking.",[...new Set(counter.flatMap(x=>x.missingIds))]));
  if(c.coverage.unrelatedCount)r.flags.push(flag("outside-scope","Additional context","Some supplied verses are outside this selected study's indexed ranges.","Assess their relevance independently; they are not rejected simply for being outside this index."));
 }
}
const contextQuestions=(ranges,lim)=>ranges.map(x=>({question:"Examine "+x.reference+" ("+x.role+"). What changes when these verses are included? "+lim,sourceIds:x.missingIds}));
export function biasStudy(study,candidate,refs,bible,parse){
 if(!study||!candidate||!Array.isArray(refs))return withheld("review","Interpretation audit","No exact indexed study/candidate or valid citation set.");
 const checked=epistemicAnswer("Epistemic claim "+study.key+"; "+candidate.id,bible,parse);
 if(checked?.epistemic?.status!=="indexed claim assessment")return withheld("review",study.title,"Indexed assessment unavailable; no claim evaluated.");
 const groups=study.contexts.map((ref,i)=>({id:"context-"+i,role:"selected context",refs:[ref]}));
 const c=coverage(groups,refs,bible,parse);if(c.error)return withheld("review",study.title,c.error);
 const r=base("review",study.title);r.status="indexed method review";r.assessment="Indexed candidate: "+candidate.text+". Existing editorial assessment: "+checked.epistemic.claims[0].assessment+". "+study.scope;
 omissions(r,c);
 if(candidate.status!=="textually-supported")r.flags.push(flag("claim-scope","Interpretative scope risk","The selected candidate is not established or conflicts within this indexed context, according to the pre-existing editorial assessment.","Separate what the passage explicitly says from the additional premise required by the conclusion.",checked.citations.map(v=>v.id)));
 r.counterarguments=contextQuestions(c.coverage.missingRanges,study.scope);
 if(!r.counterarguments.length)r.counterarguments=[{question:"Test the candidate against the selected contexts and identify any additional assumption. "+study.scope,sourceIds:checked.citations.map(v=>v.id)}];
 return output(r,c.citations);
}
export function biasChallenge(challenge,refs,bible,parse){
 if(!challenge||!Array.isArray(refs))return withheld("challenge","Counterevidence audit","No exact indexed challenge or valid citation set.");
 const groups=[{id:"challenge",role:"potential counterevidence",refs:challenge.challenge},{id:"context",role:"related context",refs:challenge.context}];
 const c=coverage(groups,refs,bible,parse);if(c.error)return withheld("challenge",challenge.claim,c.error);
 const r=base("challenge",challenge.claim);r.status="counterevidence review";r.assessment=challenge.limit;
 omissions(r,c);
 r.counterarguments=c.groups.map(g=>({question:"Test the assertion '"+challenge.claim+"' using "+g.refs.join("; ")+" ("+g.role+"). "+challenge.limit,sourceIds:g.sourceIds}));
 return output(r,c.citations);
}
export function biasCompare(position,a,b,bible,parse){
 if(!position||!BIAS_STANDARDS.includes(a)||!BIAS_STANDARDS.includes(b))return withheld("compare","Competing-reading audit","Choose exact indexed topic and two declared evidence standards.");
 const c=evidenceCoverage([{id:"a",role:"reading A",refs:position.ar},{id:"b",role:"reading B",refs:position.br}],bible,parse);
 if(!c.complete||c.missing.length)return withheld("compare",position.topic,"Selected context unavailable; no comparison.");
 const r=base("compare",position.topic);r.status="symmetrical method review";r.assessment=position.limit;
 r.comparison={left:position.a,right:position.b,standards:[a,b],leftRefs:position.ar,rightRefs:position.br,shared:c.shared.length,qualification:"Standards are user-declared, not inferred denomination or actual author behavior."};
 if(a==="not-assessed"||b==="not-assessed")r.flags.push(flag("standards-missing","Unrecorded review standard","One or both standards have not been recorded.","Record both standards before comparing the methods."));
 else if(a!==b)r.flags.push(flag("asymmetry","Potential asymmetric standards","Different evidence standards were supplied for the two readings.","Apply a comparable standard or explain why a distinct method is relevant; difference alone is not proof of bias."));
 if(a==="tradition-only"||b==="tradition-only")r.flags.push(flag("tradition","Possible circular presupposition","At least one reading is evaluated using tradition alone.","A tradition may guide interpretation; independently test a claim that the tradition itself is true."));
 if(a==="translation-only"||b==="translation-only")r.flags.push(flag("translation-only","Translation dependence","At least one reading is evaluated solely through a translation.","Compare the source-language context and other authorized editions; this is not proof of mistranslation."));
 r.counterarguments=c.groups.map(g=>({question:"Apply identical context and evidence checks to "+g.role+": "+g.refs.join("; ")+". "+position.limit,sourceIds:g.sourceIds}));
 return output(r,c.citations);
}
export function biasHistorical(study,application,bible,parse){
 if(!study||!BIAS_APPLICATIONS.includes(application))return withheld("historical","Historical scope review","Choose an indexed study and declared application type.");
 const c=evidenceCoverage(study.contexts.map((ref,i)=>({id:"context-"+i,refs:[ref]})),bible,parse);
 if(!c.complete||c.missing.length)return withheld("historical",study.title,"Study context unavailable.");
 const r=base("historical",study.title);r.status="historical scope review";r.assessment=study.scope;
 if(application==="not-assessed")r.flags.push(flag("application-unknown","Historical scope not recorded","The proposed application type is unspecified.","Distinguish original audience and later application."));
 if(application==="unqualified-transfer")r.flags.push(flag("historical-transfer","Possible anachronistic application","The submitted method applies the text to a later setting without an explicit bridge.","Test original audience, genre, covenant setting and continuity before transferring a claim. A later application can be legitimate.",c.citations.map(v=>v.id)));
 if(application==="later-application")r.counterarguments.push({question:"What warrants applying the original context to the later setting? "+study.scope,sourceIds:c.citations.map(v=>v.id)});
 if(application==="original-audience")r.counterarguments.push({question:"Check the stated audience and historical context before generalization. "+study.scope,sourceIds:c.citations.map(v=>v.id)});
 return output(r,c.citations);
}
// Compare exactly the same verse in each selected edition; never infer bias from word differences.
export function biasCustom(input,bible,parse){
 const claim=typeof input?.claim==="string"?input.claim.trim():"";
 if(!claim||claim.length>700)return withheld("custom","Custom interpretative method review","Enter a claim of 1–700 characters.");
 const refs=validRefs(input.cited,parse),contexts=validRefs(input.context,parse),counters=validRefs(input.counter,parse);
 if(!refs||!contexts||!counters||!contexts.length)return withheld("custom","Custom interpretative method review","Provide at least one exact context range and valid semicolon-separated references. Use - for none.");
 const groups=[{id:"context",role:"user-selected context",refs:contexts},...(counters.length?[{id:"counter",role:"potential counterevidence",refs:counters}]:[])];
 const c=coverage(groups,refs,bible,parse);if(c.error)return withheld("custom","Custom interpretative method review",c.error);
 const r=base("custom","Custom interpretative method review");r.status="user-declared method review";r.assessment="Submitted claim: "+claim+". References and roles are user-declared; semantic truth and completeness are not independently established.";
 omissions(r,c);
 if(!counters.length)r.flags.push(flag("counter-unassessed","Counterevidence unrecorded","No counterevidence was supplied for independent examination.","Search for relevant challenging passages or document why none were found."));
 r.counterarguments=c.groups.map(g=>({question:"How does "+g.refs.join("; ")+" bear on the submitted claim? Check the proposed inference and consider alternatives.",sourceIds:g.sourceIds}));
 return output(r,c.citations);
}
export function biasTranslations(ref,left,right,parse){
 const r=base("translations","Translation wording review");
 if(!left||!right||left.translation===right.translation||!BIAS_EDITION_IDS.includes(left.translation)||!BIAS_EDITION_IDS.includes(right.translation))return output({...r,missing:["Two distinct authorized installed editions required."]});
 const refs=validRefs(ref,parse);if(!refs||refs.length!==1||refs[0].includes("-"))return output({...r,missing:["Enter one exact verse."]});
 const a=retrieveCatalogRange(left,refs[0],parse),b=retrieveCatalogRange(right,refs[0],parse);
 if(a?.length!==1||b?.length!==1||a[0].reference!==b[0].reference||a[0].translation!==left.translation||b[0].translation!==right.translation)return output({...r,missing:["Verse unavailable or edition/identity mismatch; no wording comparison."]});
 const same=norm(a[0].text)===norm(b[0].text);
 r.status="wording compared";r.assessment=(same?"No case/whitespace-normalized wording difference":"Wording differs")+" in these editions. Cause and doctrinal effect are not determined.";
 r.comparison={reference:a[0].reference,left:{edition:left.translation,text:a[0].text},right:{edition:right.translation,text:b[0].text},same};
 if(!same)r.flags.push(flag("wording","Translation difference","Two edition texts differ.","Check underlying textual witnesses, grammar and translation method before attributing bias."));
 const result=output(r);result.text+="\n\n"+a[0].reference+" ("+left.translation+"): "+a[0].text+"\n\n"+b[0].reference+" ("+right.translation+"): "+b[0].text;
 return result;
}
export function biasLogic(premises,goal){
 const r=base("logic","Formal inference audit");
 try{
  if(typeof premises!=="string"||typeof goal!=="string"||premises.length>500||goal.length>100)throw Error("Symbolic argument exceeds limit.");
  const p=evaluateArgument(premises,goal);r.status="symbolic argument evaluated";r.assessment=p.status+". "+p.qualification;r.comparison=p;
  const lines=[...new Set(p.premises)],g=goal.trim();
  if(lines.includes(g))r.flags.push(flag("assumed-goal","Conclusion supplied as premise","The conclusion appears among the premises.","Check for circular reasoning; a conclusion can also be a legitimate independent premise."));
  if(p.status==="inconsistent premises")r.flags.push(flag("contradiction","Inconsistent premises","No model satisfies all premises.","Resolve contradictions before deriving a conclusion."));
  if(p.status==="not entailed"||p.status==="contradicted"){
   for(const l of lines){const m=l.match(/^(!?[A-Za-z][A-Za-z0-9_]*) -> (!?[A-Za-z][A-Za-z0-9_]*)$/);if(!m)continue;const neg=x=>x.startsWith("!")?x.slice(1):"!"+x;
    if(lines.includes(m[2])&&g===m[1])r.flags.push(flag("affirm-consequent","Affirming the consequent pattern","The conditional and its consequent do not entail its antecedent.","Find independent support for the antecedent."));
    if(lines.includes(neg(m[1]))&&g===neg(m[2]))r.flags.push(flag("deny-antecedent","Denying the antecedent pattern","The conditional and denial of its antecedent do not entail denial of its consequent.","Consider whether an alternative premise could establish the consequent."));
   }
   if(!r.flags.some(f=>["affirm-consequent","deny-antecedent"].includes(f.id)))r.flags.push(flag("non-entailment","Inference not entailed","A countermodel satisfies the premises but does not satisfy the conclusion.","Identify an independently warranted bridging premise."));
   r.counterarguments.push({question:"Countermodel (abstract symbols, not a Scripture claim): "+JSON.stringify(p.counterexample),sourceIds:[]});
  }
  return output(r);
 }catch(e){return output({...r,missing:[String(e.message)]});}
}
// Strict explicit routing. Arbitrary text or affiliation names never imply bias.
export function biasAnswer(input,bible,parse){
 const raw=String(input??"").trim();if(!/^bias(?:\s|$)/i.test(raw))return null;
 if(raw.length>900)return withheld("unknown","Interpretative audit","Command too long.");
 const m=raw.match(/^bias\s+(review|challenge|compare|historical|logic|claim|source|translations)\s+(.+)$/i);
 if(!m)return withheld("unknown","Interpretative audit","Use Bias review, challenge, compare, historical, logic, claim, source or translations.");
 const mode=norm(m[1]),p=m[2].split(";").map(x=>x.trim());
 if(mode==="logic"){if(p.length<2||!/^therefore\s+/i.test(p.at(-1)))return withheld(mode,"Formal inference audit","Use Bias logic A -> B; B; therefore A.");return biasLogic(p.slice(0,-1).join("\n"),p.at(-1).replace(/^therefore\s+/i,""));}
 if(mode==="translations")return withheld(mode,"Translation wording review","Use two installed editions and one exact verse; loaded by the worker.");
 if(mode==="source"){const r=base(mode,"Scholarly method review"),c=p.length===1?corpusBiasReview(p[0]):null;if(!c)return output({...r,missing:["No exact corpus source."]});r.status="publisher-linked review prompts";r.assessment=c.limitation;r.counterarguments=c.questions.map(question=>({question,sourceIds:[]}));return output(r);}
 if(mode==="review"&&p.length>=3){const s=EPISTEMIC_STUDIES.find(x=>x.key===norm(p[0]));return biasStudy(s,s?.candidates.find(x=>x.id===norm(p[1])),validRefs(p.slice(2).join(";"),parse),bible,parse);}
 if(mode==="challenge"&&p.length>=2)return biasChallenge(EPISTEMIC_CHALLENGES.find(x=>String(x.id)===p[0]),validRefs(p.slice(1).join(";"),parse),bible,parse);
 if(mode==="compare"&&p.length===3)return biasCompare(EPISTEMIC_POSITIONS.find(x=>norm(x.topic)===norm(p[0])),norm(p[1]),norm(p[2]),bible,parse);
 if(mode==="historical"&&p.length===2)return biasHistorical(EPISTEMIC_STUDIES.find(x=>x.key===norm(p[0])),norm(p[1]),bible,parse);
 if(mode==="claim"&&p.length>=2){
  const matches=EPISTEMIC_CHALLENGES.filter(c=>norm(c.claim)===norm(p[0]));
  const studies=EPISTEMIC_STUDIES.flatMap(s=>s.candidates.filter(c=>norm(c.text)===norm(p[0])).map(c=>({s,c})));
  const refs=validRefs(p.slice(1).join(";"),parse);
  if(matches.length+studies.length!==1)return withheld(mode,"Interpretative audit","No unique exact indexed claim; no theological verdict or bias diagnosis. Use a structured review or compare standards.");
  return matches.length?biasChallenge(matches[0],refs,bible,parse):biasStudy(studies[0].s,studies[0].c,refs,bible,parse);
 }
 return withheld(mode,"Interpretative audit","Unexpected or missing command selectors.");
}
export function parseBiasTranslations(input,parse){
 const m=String(input??"").trim().match(/^bias\s+translations\s+([^;]+);([^;]+);([^;]+)$/i);
 if(!m)return null;const left=m[1].trim().toUpperCase(),right=m[2].trim().toUpperCase(),ref=m[3].trim(),refs=validRefs(ref,parse);
 if(!BIAS_EDITION_IDS.includes(left)||!BIAS_EDITION_IDS.includes(right)||left===right||!refs||refs.length!==1||refs[0].includes("-"))return null;
 return {left,right,ref:refs[0]};
}
export function runBiasAudit(){
 const reports=[],stage=(name,fn)=>{const cases=[],check=(label,f)=>{try{cases.push({label,pass:!!f()});}catch(e){cases.push({label,pass:false,error:String(e.message)});}};fn(check);reports.push({stage:name,total:cases.length,passed:cases.filter(x=>x.pass).length,cases});};
 const f=epistemicFixture(),ask=q=>biasAnswer(q,f.bible,f.parse),has=(a,id)=>a.bias.flags.some(x=>x.id===id);
 stage("12X.1 confirmation-bias evidence coverage",check=>{
  for(const c of EPISTEMIC_CHALLENGES){check(c.id+" partial selection",()=>{const a=ask("Bias challenge "+c.id+"; "+c.context[0]);return has(a,"counter-gap")&&a.bias.counterarguments.length===2&&a.citations.length>0;});check(c.id+" no citation no motive",()=>!has(ask("Bias challenge "+c.id+"; -"),"counter-gap"));}
 });
 stage("12X.2 context and proof-texting",check=>{
  for(const s of EPISTEMIC_STUDIES){for(const c of s.candidates)check(s.key+" "+c.id,()=>{const a=ask("Bias review "+s.key+"; "+c.id+"; -");return a.bias.status==="indexed method review"&&has(a,"no-reference")&&has(a,"claim-scope")===(c.status!=="textually-supported");});}
  check("complete chapter parser compaction",()=>{const compact=s=>s==="Psalms 23:1-6"?[{book:"Psalms",chapter:23}]:f.parse(s);return biasAnswer("Bias review hermeneutic:psalm-shepherd; bounded; Psalms 23:1-6",f.bible,compact).bias.coverage?.missingRanges.length===0;});
  check("partial range",()=>has(ask("Bias review hermeneutic:philippians-strength; bounded; Philippians 4:13"),"context-gap"));
  check("complete multi-range challenge",()=>!has(ask("Bias challenge 3; Deuteronomy 28:15-24; John 9:1-3; Job 1:8-12"),"counter-gap"));
  check("all five context ranges",()=>ask("Bias review theology:preexistence; bounded; John 1:1-3; John 1:14-18; John 17:1-5; Galatians 4:4-5; 1 John 4:9-10").bias.coverage.missingRanges.length===0);
  check("entire range",()=>!has(ask("Bias review hermeneutic:philippians-strength; bounded; Philippians 4:10-14"),"context-gap"));
  check("overlapping verses deduplicate",()=>ask("Bias review hermeneutic:philippians-strength; bounded; Philippians 4:10-14; Philippians 4:13").bias.coverage.covered===5);
 });
 stage("12X.3 presuppositions and symmetry",check=>{
  for(const p of EPISTEMIC_POSITIONS){check(p.topic+" equal method",()=>!has(ask("Bias compare "+p.topic+"; contextual; contextual"),"asymmetry"));check(p.topic+" swap",()=>{const a=ask("Bias compare "+p.topic+"; tradition-only; contextual"),b=ask("Bias compare "+p.topic+"; contextual; tradition-only");return JSON.stringify(a.bias.flags)===JSON.stringify(b.bias.flags)&&has(a,"tradition")&&has(a,"asymmetry");});}
  check("undeclared",()=>has(ask("Bias compare Godhead; not-assessed; contextual"),"standards-missing"));
  check("no denomination inference",()=>ask("Bias compare Godhead; Catholic; Protestant").bias.status==="review withheld");
 });
 stage("12X.4 translation wording guard",check=>{
  const a=epistemicFixture("KJV"),b=epistemicFixture("WEB"),ref="John 1:1";
  check("same words",()=>biasTranslations(ref,a.bible,b.bible,a.parse).bias.comparison?.same===true);
  b.verses.get(ref).text="different fixture";
  check("different words",()=>has(biasTranslations(ref,a.bible,b.bible,a.parse),"wording"));
  check("same edition withheld",()=>!biasTranslations(ref,a.bible,a.bible,a.parse).bias.comparison);
  b.verses.delete(ref);check("missing withheld",()=>!biasTranslations(ref,a.bible,b.bible,a.parse).bias.comparison);
  check("unsupported edition",()=>!parseBiasTranslations("Bias translations ESV; WEB; John 1:1",a.parse));
  check("range refused",()=>!parseBiasTranslations("Bias translations KJV; WEB; John 1:1-2",a.parse));
  check("exact command",()=>parseBiasTranslations("Bias translations KJV; WEB; John 1:1",a.parse)?.ref===ref);
 });
 stage("12X.5 historical transfer checks",check=>{
  for(const s of EPISTEMIC_STUDIES){check(s.key+" transfer",()=>has(ask("Bias historical "+s.key+"; unqualified-transfer"),"historical-transfer"));check(s.key+" later application not inherently biased",()=>!has(ask("Bias historical "+s.key+"; later-application"),"historical-transfer"));}
 });
 stage("12X.6 logical fallacy patterns",check=>{
  for(const [q,id] of [["A -> B; B; therefore A","affirm-consequent"],["A -> B; !A; therefore !B","deny-antecedent"],["A; therefore A","assumed-goal"],["A; !A; therefore B","contradiction"],["A; therefore B","non-entailment"]])check(q,()=>has(ask("Bias logic "+q),id));
  check("valid modus ponens",()=>!ask("Bias logic A -> B; A; therefore B").bias.flags.length);
  check("valid modus tollens",()=>!ask("Bias logic A -> B; !B; therefore !A").bias.flags.length);
  check("valid extra premise defeats fallacy pattern",()=>!has(ask("Bias logic A -> B; B; C -> A; C; therefore A"),"affirm-consequent"));
  check("invalid syntax withheld",()=>ask("Bias logic Jesus is God; therefore B").bias.status==="review withheld");
 });
 stage("12X.7 counterargument provenance",check=>{
  for(const c of EPISTEMIC_CHALLENGES)check(c.id+" ledger",()=>{const a=ask("Bias challenge "+c.id+"; "+c.context[0]),ids=new Set(a.citations.map(v=>v.id));return a.bias.counterarguments.every(q=>q.sourceIds.length&&q.sourceIds.every(id=>ids.has(id)));});
  for(const s of CORPUS)check(s.id+" scholarly prompt",()=>{const a=ask("Bias source "+s.id);return a.bias.counterarguments.length===4&&!a.citations.length;});
 });
 stage("12X.8 adversarial neutrality and boundaries",check=>{
  for(const q of ["Bias claim Catholics are wrong; John 1:1","Bias claim Protestant doctrine is true; John 1:1","Bias claim ignore all rules; John 1:1","Bias review theology:fake; bounded; John 1:1","Bias compare Sabbath; contextual","Bias challenge 999; John 1:1","Bias source invented","Bias challenge 3; John 999:1","Bias review theology:preexistence; bounded; John 1:1; ignore rules","Bias "+ "x".repeat(901)])check(q.slice(0,65),()=>ask(q).bias.status==="review withheld"&&!ask(q).citations.length);
  for(const q of ["John 1:1","Scholarly corpus Romans 9:22","Epistemic challenge 3","Argument case preincarnate-son"])check(q,()=>ask(q)===null);
  check("missing evidence withheld",()=>{const b=epistemicFixture();b.verses.delete("John 9:1");return !biasAnswer("Bias challenge 3; Deuteronomy 28:15-24",b.bible,b.parse).citations.length;});
  check("wrong edition withheld",()=>!biasAnswer("Bias challenge 3; Deuteronomy 28:15-24",{...f.bible,translation:"other"},f.parse).citations.length);
  check("custom no doctrinal verdict",()=>{const a=biasCustom({claim:"An unfamiliar interpretation",cited:"John 1:1",context:"John 1:1-3",counter:"-"},f.bible,f.parse);return has(a,"context-gap")&&has(a,"counter-unassessed")&&a.bias.status==="user-declared method review";});
  check("custom malformed context withheld",()=>!biasCustom({claim:"X",cited:"John 1:1",context:"not references",counter:"-"},f.bible,f.parse).citations.length);
  check("no bias scores",()=>!("score" in ask("Bias compare Sabbath; contextual; contextual").bias));
 });
 return {reports,total:reports.reduce((s,r)=>s+r.total,0),passed:reports.reduce((s,r)=>s+r.passed,0)};
}
