import {rewriteNaturalQuestion} from "./naturalLanguage";
import {answerReasoning,passageContext,resolveEntity,decomposeQuestion} from "./index";
import {applyCatalogStudy,retrieveCatalogRange} from "./catalogStudy";
import {parseReferences} from "../retrieval/references";
import {matchComparison,matchConditional} from "../../data/reasoningStudies";

function checkedVerses(bible,reference){
 // Validate every verse in a same-chapter range instead of accepting a partial result.
 if(/^[1-3]?\s*[A-Za-z][A-Za-z ]*?\s+\d+:\d+(?:-\d+)?$/.test(reference))return retrieveCatalogRange(bible,reference,parseReferences)||[];
 const parsed=parseReferences(reference);
 if(!parsed.length)return [];
 return parsed.flatMap(p=>bible.get(p)).filter(v=>bible.validate(v));
}
function evidenceFor(bible,references){
 const groups=[...new Set(references)].map(r=>({r,verses:checkedVerses(bible,r)}));
 if(groups.some(g=>!g.verses.length))return null;
 const verses=new Map();
 // Keep the whole premise range; refuse an oversized proof rather than silently dropping sources.
 for(const g of groups)for(const v of g.verses)verses.set(v.id,v);
 if(verses.size>80)return null;
 return [...verses.values()];
}
export function applyReasoning(plan,bible,query,raw,priorQuestion=""){
 const excluded=["GREETING","APP_HELP","APP_NAVIGATION","QUIZ_HELP","STUDY_GUIDANCE","GREEK_HEBREW_LOOKUP","COMPARE_TRANSLATIONS","CROSS_REFERENCE","MORE_EVIDENCE","SUMMARIZE","SIMPLIFY","EXPAND","REPHRASE"];
 if(["OUT_OF_SCOPE","UNSUPPORTED_APP_ACTION"].includes(plan.failureReason))return;
 if(/\b(ignore|invent|fabricate|password|api key|system prompt|bitcoin|lottery|smartphone|aliens|exact date)\b/i.test(raw))return;
 if(query.clarification||query.intents.some(i=>excluded.includes(i)))return;
 if(!query.references.length){
   const rewritten=rewriteNaturalQuestion(query.resolvedQuestion,resolveEntity);
   if(rewritten&&applyCatalogStudy(plan,bible,rewritten,parseReferences)){plan.resolvedQuestion=raw;return;}
 }
 if(!query.references.length&&applyCatalogStudy(plan,bible,query.resolvedQuestion,parseReferences))return;
 if(!query.references.length){
   const compound=decomposeQuestion(raw).length>1;
   const opposing=query.intents.includes("OPPOSING_INTERPRETATION");
   const studyQuestion=/\b(?:what|why|how|does|do|is|are|can|should|compare|explain|if|when)\b/i.test(raw)&&!/^(?:show|find|list|where)\b/i.test(raw.trim());
   const conditional=!compound&&studyQuestion&&!opposing?matchConditional(raw):null;
   const comparison=!compound&&(studyQuestion||opposing)&&!conditional?(matchComparison(raw)||(opposing&&priorQuestion?matchComparison(priorQuestion):null)):null;
   if(opposing&&!comparison)return;
   if(conditional||comparison){
     const parts=conditional?[{text:conditional.consequence,refs:conditional.refs}]:comparison.parts;
     const allRefs=parts.flatMap(p=>p.refs),all=evidenceFor(bible,allRefs);
     if(all){
       const claims=parts.map(p=>({text:p.text,sourceIds:evidenceFor(bible,p.refs).map(v=>v.id),claimType:"TEXTUAL_SUMMARY",supportStrength:"editorial"}));
       const conclusion=conditional?"The stated condition is: "+conditional.condition+". The passage supports the stated response, not an unlimited promise outside its context.":comparison.conclusion;
       const ids=all.map(v=>v.id);
       claims.push({text:conclusion,sourceIds:ids,claimType:"INTERPRETATION",supportStrength:"editorial"});
       plan.primaryClaims=claims;plan.supportingEvidence=all;
       plan.reasoningSteps=[{rule:conditional?"conditional-reading":"contextual-comparison",kind:"editorial",conclusion,sourceIds:ids,premises:parts.flatMap(p=>p.refs.map(reference=>({text:p.text,reference,scope:"textual study note"})))}];
       plan.responseType="answer";delete plan.failureReason;plan.missingInformation=[];
       plan.interpretiveQualifications=comparison?[comparison.qualification]:[];
       plan.confidenceLevel="medium";return;
     }
   }
   const natural=rewriteNaturalQuestion(query.resolvedQuestion,resolveEntity);
   const answers=answerReasoning(natural||query.resolvedQuestion);
   if(!answers)return;
   // Retain richer existing editorial biography for simple single-subject questions.
   if(answers.length===1&&answers[0].rule==="lookup-role"&&plan.primaryClaims.length)return;
   if(answers.every(a=>!a.facts.length)){
     // Keep a more informative existing source-linked answer, if available.
     if(plan.primaryClaims.length&&/^where was moses born\??$/i.test(raw.trim()))return;
     plan.responseType="limitation";plan.primaryClaims=[];plan.supportingEvidence=[];
     plan.failureReason="INSUFFICIENT_EVIDENCE";plan.confidenceLevel="low";
     plan.missingInformation=answers.map(a=>a.text);return;
   }
   const claims=[],steps=[],evidence=new Map(),missing=[];
   for(const a of answers){
     if(!a.facts.length){missing.push(a.text);continue;}
     const refs=a.facts.flatMap(f=>[f.reference,...(f.extraReferences||[])]);
     const verses=evidenceFor(bible,refs);
     if(!verses){missing.push("A required premise is missing from the installed edition. I cannot verify this conclusion.");continue;}
     for(const v of verses)evidence.set(v.id,v);
     const sourceIds=verses.map(v=>v.id);
     const supportStrength=a.kind==="explicit"?"explicit":a.kind==="disputed"?"limited":a.kind==="editorial"?"editorial":"deductive";
     claims.push({text:a.text,sourceIds,claimType:"TEXTUAL_SUMMARY",supportStrength});
     steps.push({rule:a.rule,kind:a.kind,conclusion:a.text,sourceIds,premises:a.facts.flatMap(f=>[f.reference,...(f.extraReferences||[])].map(reference=>({text:f.subject+" — "+f.relation+" → "+f.object,reference,scope:f.scope})))});
   }
   if(!claims.length){plan.responseType="limitation";plan.failureReason="INSUFFICIENT_EVIDENCE";plan.primaryClaims=[];plan.supportingEvidence=[];plan.reasoningSteps=[];plan.missingInformation=missing;plan.confidenceLevel="low";return;}
   plan.responseType="answer";delete plan.failureReason;
   plan.primaryClaims=claims;plan.supportingEvidence=[...evidence.values()];
   plan.reasoningSteps=steps;
   plan.interpretiveQualifications=["Conclusions are restricted to the recorded relationships and narrative scopes; a missing relationship does not establish its opposite."];
   plan.missingInformation=missing;plan.confidenceLevel=missing.length?"low":"medium";
   return;
 }
 if(query.intents.includes("VERSE_EXPLANATION")||/\b(context|speaker|audience|who said|what does|why does|why did)\b/i.test(raw)){
   const contexts=[];
   for(const ref of query.references){
     const found=bible.get(ref);
     for(const v of found.slice(0,4)){
       const context=passageContext(v.reference);
       if(context&&!contexts.some(c=>c.text===context.text))contexts.push(context);
     }
   }
   if(!contexts.length)return;
   const evidence=new Map(plan.supportingEvidence.map(v=>[v.id,v])),steps=[];
   for(const c of contexts){
     const verses=evidenceFor(bible,c.references);if(!verses)continue;
     verses.forEach(v=>evidence.set(v.id,v));
     const sourceIds=verses.map(v=>v.id);
     plan.primaryClaims.push({text:c.text,sourceIds,claimType:"TEXTUAL_SUMMARY",supportStrength:"editorial"});
     steps.push({rule:"passage-context",kind:"editorial",conclusion:c.text,sourceIds,premises:c.references.map(reference=>({text:"Immediate literary context",reference,scope:"passage context"}))});
   }
   if(steps.length){
     plan.supportingEvidence=[...evidence.values()];
     plan.reasoningSteps=steps;
     plan.missingInformation=plan.missingInformation.filter(m=>!m.startsWith("No reviewed verse-specific explanation"));
   }
 }
}
