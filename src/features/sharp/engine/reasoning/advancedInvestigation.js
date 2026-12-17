import {deduceChain,runDeductionAudit} from "./deductiveChain";
import {investigateConflict,CONFLICT_STUDIES,runConflictAudit} from "./conflictInvestigation";
import {evaluateHypotheses,HYPOTHESIS_STUDIES,runHypothesisAudit} from "./hypothesisInvestigation";
import {crossStudyAnswer,resolveCrossStudy,runCrossAudit} from "./crossStudy";
import {retrieveCatalogRange} from "./catalogStudy";

const norm=s=>String(s??"").trim().replace(/\s+/g," ").replace(/[?.!]+$/,"");
const examples=["Deduce: A; A -> B; B -> C; therefore C","Investigate contradiction suffering","Compare hypotheses Nathan","Investigate evidence for Pontius Pilate"];
export function routeAdvanced(input){
 const q=norm(input);if(q.length>2000)return null;
 const d=q.match(/^(?:deduce|trace deduction):\s*(.*)$/i);
 if(d)return {kind:"deduction",query:d[1]};
 const c=q.match(/^(?:investigate contradiction|compare claims|is there a contradiction (?:in|about|regarding))\s+(.+)$/i);
 if(c)return {kind:"conflict",query:c[1].toLowerCase()};
 const h=q.match(/^(?:compare hypotheses|evaluate hypotheses|which hypothesis best explains)\s+(.+)$/i);
 if(h)return {kind:"hypothesis",query:h[1].toLowerCase()};
 const x=q.match(/^(?:investigate (?:the )?evidence (?:for|about)|what evidence is there (?:for|about)|how do (?:history and scripture|scripture and history) relate to)\s+(.+)$/i);
 if(x)return {kind:"cross",query:x[1]};
 return null;
}
export function parseDeduction(input){
 const parts=input.split(";").map(p=>p.trim().toUpperCase());
 if(parts.length<2||parts.length>61||parts.some(p=>!p))throw Error("Separate premises and rules with semicolons; end with therefore X.");
 const last=parts.pop().match(/^THEREFORE\s+(!?[A-Z][A-Z0-9_]{0,39})$/);
 if(!last)throw Error("End the argument with therefore X.");
 const premises=[],rules=[];
 for(const p of parts){
  const r=p.match(/^(!?[A-Z][A-Z0-9_]{0,39}(?:\s*&\s*!?[A-Z][A-Z0-9_]{0,39})*)\s*->\s*(!?[A-Z][A-Z0-9_]{0,39})$/);
  if(r)rules.push({id:"R"+(rules.length+1),if:r[1].split(/\s*&\s*/),then:r[2]});
  else if(/^!?[A-Z][A-Z0-9_]{0,39}$/.test(p))premises.push(p);
  else throw Error("Use explicit symbols, conjunctions and directed rules, such as A & B -> C. Free-text premises are not inferred.");
 }
 return deduceChain(premises,rules,last[1]);
}
function findStudy(rows,q){const a=rows.filter(s=>s.id===q||s.title.toLowerCase()===q);return a.length===1?a[0]:null;}
function context(refs,bible,parse){const m=new Map(),missing=[];for(const ref of refs){const vs=bible&&parse?retrieveCatalogRange(bible,ref,parse):null;if(!vs){missing.push(ref);continue;}for(const v of vs)m.set(v.id,v);}return {citations:[...m.values()].slice(0,80),missing};}
export function advancedAnswer(input,bible,parse){
 const r=routeAdvanced(input);if(!r)return null;
 const respond=(lines,citations=[],analysis=null)=>({text:lines.filter(Boolean).join("\n\n"),citations,suggestions:examples,researchAnalysis:analysis});
 if(r.kind==="deduction"){
  try{const a=parseDeduction(r.query);return respond(["Multi-step deduction","Result: "+a.status,"Goal: "+a.goal,...a.proof.map(s=>s.kind==="premise"?"Supplied premise: "+s.atom:"Rule "+s.rule+": "+s.parents.join(" & ")+" -> "+s.atom),a.conflict?"Conflicting propositions: "+a.conflict.join(" / "):"",a.qualification],[],a);}catch(e){return respond(["Deduction could not be evaluated.",e.message,"No premises were invented."]);}
 }
 if(r.kind==="cross"){return crossStudyAnswer("Cross study "+r.query,bible,parse);}
 if(r.kind==="conflict"){
  const s=findStudy(CONFLICT_STUDIES,r.query);if(!s)return respond(["No matching curated contradiction investigation.","Try suffering, Nathan or resurrection. No contradiction or reconciliation has been inferred."]);
  const a=investigateConflict(s.a,s.b),c=context(s.refs,bible,parse);return respond([s.title,"Result: "+a.status,"Claim A: "+s.a.subject+" — "+(s.a.affirmed?"affirms ":"denies ")+s.a.predicate+" ["+s.a.source+"]","Claim B: "+s.b.subject+" — "+(s.b.affirmed?"affirms ":"denies ")+s.b.predicate+" ["+s.b.source+"]",a.differences.length?"Differing scope: "+a.differences.join(", "):"",s.note,a.qualification,...c.missing.map(x=>"Context unavailable: "+x)],c.citations,a);
 }
 const s=findStudy(HYPOTHESIS_STUDIES,r.query);if(!s)return respond(["No matching curated hypothesis investigation.","Try suffering or Nathan. No ranking has been inferred."]);
 const a=evaluateHypotheses(s.observations,s.hypotheses),c=context(s.observations.map(o=>o.source),bible,parse);
 return respond([s.title,"Result: "+a.status,...s.observations.map(o=>o.source+" — "+o.text),...a.rows.map(x=>x.name+": "+x.supports+" supporting, "+x.conflicts+" conflicting, "+x.mixed+" mixed, "+x.unknown+" unknown groups."),"Undominated hypotheses: "+a.frontier.join("; "),s.note,a.qualification,...c.missing.map(x=>"Context unavailable: "+x)],c.citations,a);
}
export function runLanguageInvestigationAudit(){
 const cases=[];const check=(name,f)=>{try{cases.push({name,pass:!!f()})}catch{cases.push({name,pass:false})}};
 for(const [q,k] of [["Deduce: A; therefore A","deduction"],["Trace deduction: A; therefore A","deduction"],["Investigate contradiction suffering","conflict"],["Compare claims Nathan","conflict"],["Is there a contradiction in resurrection?","conflict"],["Compare hypotheses Nathan","hypothesis"],["Evaluate hypotheses suffering","hypothesis"],["Which hypothesis best explains suffering?","hypothesis"],["Investigate evidence for Pilate","cross"],["What evidence is there for Pontius Pilate?","cross"],["How do history and scripture relate to Jehu?","cross"],["How do scripture and history relate to exile?","cross"]])check("route "+q,()=>routeAdvanced(q)?.kind===k);
 for(const q of ["Explain John 1:1","Cross study Nathan","Historical evidence Pilate","What is faith?","Who was Moses?","Deduce something","Compare LXX and MT Deuteronomy 32:8"])check("preserve existing route "+q,()=>routeAdvanced(q)===null);
 check("chain",()=>advancedAnswer("Deduce: A; A -> B; B -> C; therefore C").researchAnalysis.status==="entailed");
 check("conjunction",()=>advancedAnswer("Deduce: A; B; A & B -> C; therefore C").researchAnalysis.status==="entailed");
 check("unknown",()=>advancedAnswer("Deduce: A; A -> B; therefore C").researchAnalysis.status==="not established");
 check("opposite",()=>advancedAnswer("Deduce: !A; therefore A").researchAnalysis.status==="opposite entailed");
 check("contradiction",()=>advancedAnswer("Deduce: A; !A; therefore B").researchAnalysis.status==="inconsistent premises");
 check("malformed",()=>advancedAnswer("Deduce: A; C").text.includes("could not be evaluated"));
 check("no arbitrary English rules",()=>advancedAnswer("Deduce: Jesus is God; therefore A").text.includes("No premises were invented"));
 check("unknown conflict",()=>advancedAnswer("Investigate contradiction Atlantis").text.includes("No matching"));
 check("unknown hypothesis",()=>advancedAnswer("Compare hypotheses Atlantis").text.includes("No matching"));
 check("curated conflict",()=>advancedAnswer("Investigate contradiction suffering").researchAnalysis.status==="logical contradiction if labels hold");
 check("scope differences",()=>advancedAnswer("Compare claims Nathan").researchAnalysis.status==="scope differs");
 check("hypothesis tie",()=>advancedAnswer("Compare hypotheses Nathan").researchAnalysis.frontier.length===2);
 check("hypothesis conditional",()=>advancedAnswer("Compare hypotheses suffering").researchAnalysis.frontier.length===1);
 check("cross exact",()=>advancedAnswer("What evidence is there for Pontius Pilate?").research.title.includes("Pontius Pilate"));
 check("cross unknown",()=>advancedAnswer("Investigate evidence for Atlantis").research.status==="insufficient evidence");
 check("length limit",()=>routeAdvanced("Deduce: "+"A".repeat(2001))===null);
 check("missing edition disclosed",()=>advancedAnswer("Compare hypotheses suffering").text.includes("Context unavailable"));
 return {total:cases.length,passed:cases.filter(c=>c.pass).length,cases};
}
export function runPhase12HAudit(){const reports=[["12H.1–3 cross study",runCrossAudit()],["12H.4 deduction",runDeductionAudit()],["12H.5 contradiction",runConflictAudit()],["12H.6 hypothesis",runHypothesisAudit()],["12H.7 investigation routing",runLanguageInvestigationAudit()]].map(([stage,r])=>({stage,...r}));return {total:reports.reduce((n,r)=>n+r.total,0),passed:reports.reduce((n,r)=>n+r.passed,0),reports,kind:"Deterministic structural checks, not scholarly truth evaluation or full browser regression."};}
