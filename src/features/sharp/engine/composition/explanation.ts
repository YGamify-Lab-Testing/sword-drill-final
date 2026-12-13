import { AnswerPlan, BibleRepository, KnowledgeRecord, Scripture } from "../../types";
import { TOPICS } from "../../adapters/knowledge";
import { tokens, stem } from "../normalize";
import { parseReferences } from "../retrieval/references";

const explanatory = /\b(what|why|how|explain|meaning|mean|teach|understand|describe|is|are|does|do|did|was|were|can|should)\b/i;
const narrowQuestion = /\b(why|when|where|who|how many|how long|how old|exact|date|which person)\b/i;
const conceptWords = (text: string) => tokens(text).map(stem).filter(t=>!["biblical","christian","teach","understand","describe","definition","concept","explain","meaning","should","can","would","could","about","tell"].includes(t));
export function matchEditorialTopic(question: string, records: KnowledgeRecord[]): KnowledgeRecord | undefined {
  if(narrowQuestion.test(question))return undefined;
  const q=new Set(conceptWords(question));
  if(!q.size)return undefined;
  return records.filter(r=>r.id.startsWith("topic:")&&r.text.trim().length>12)
    .filter(r=>{const words=conceptWords(r.title);return words.length>0&&words.every(w=>q.has(w))&&[...q].every(w=>words.includes(w));})
    .sort((a,b)=>conceptWords(b.title).length-conceptWords(a.title).length)[0];
}
export function addGroundedExplanation(plan: AnswerPlan,bible: BibleRepository): void {
  if(!["answer","search"].includes(plan.responseType)||plan.primaryClaims.length||!explanatory.test(plan.resolvedQuestion))return;
  if(plan.userIntent.some(i=>["MORE_EVIDENCE","CROSS_REFERENCE","COMPARE_TRANSLATIONS","GREEK_HEBREW_LOOKUP"].includes(i)))return;
  const passages=plan.supportingEvidence.filter((r):r is Scripture=>r.type==="scripture"&&bible.validate(r as Scripture));
  const topic=plan.userIntent.includes("VERSE_LOOKUP")?undefined:matchEditorialTopic(plan.resolvedQuestion,TOPICS);
  if(topic){
    const groups=topic.references.map(ref=>parseReferences(ref).flatMap(p=>bible.get(p)).filter(v=>bible.validate(v)));
    const sources: Scripture[]=[];
    for(let offset=0;offset<5;offset++)for(const group of groups)if(group[offset]&&sources.length<8)sources.push(group[offset]);
    if(sources.length){
      plan.supportingEvidence=[topic,...new Map(sources.map(v=>[v.id,v])).values()];
      plan.primaryClaims=[{text:"A biblical study of "+topic.title+" centers on this theme: "+topic.text.replace(/\.$/,"")+". This is an editorial summary, not a quotation or a definitive resolution of every theological question.",sourceIds:[topic.id,...sources.map(v=>v.id)],claimType:"INTERPRETATION",supportStrength:"editorial"}];
      plan.responseType="answer";plan.confidenceLevel="medium";return;
    }
  }
  if(!passages.length)return;
  // When no authored explanation matches, provide limited textual observations,
  // not a made-up paraphrase or a conclusion based only on keyword overlap.
  const exact=plan.userIntent.includes("VERSE_LOOKUP");
  const terms=new Set(conceptWords(plan.resolvedQuestion));
  const matching=exact?passages.slice(0,2):passages.filter(v=>conceptWords(v.text).some(t=>terms.has(t))).slice(0,2);
  if(!matching.length)return;
  const description=exact
    ? "The requested passage says the following. I can identify its wording, but the installed study notes do not establish a fuller interpretation of your question."
    : "The closest textual evidence addresses part of your question, but it does not establish a complete answer. Here is what can be verified in the selected translation.";
  plan.primaryClaims=[{text:description,sourceIds:matching.map(v=>v.id),claimType:"TEXTUAL_SUMMARY",supportStrength:"limited"},...matching.map(v=>({text:v.reference+" states: “"+v.text+"”",sourceIds:[v.id],claimType:"DIRECT_SCRIPTURE" as const,supportStrength:"explicit" as const}))];
  plan.confidenceLevel="low";
}
