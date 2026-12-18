import {integratedAnswer,routeIntegrated,verifyComposedEvidence} from "./integratedAnswer.js";
import {extractResearchRefs} from "./dynamicResearch.js";
import {epistemicFixture} from "./epistemicEvaluation.js";
import {DYNAMIC_RESEARCH_INDEX} from "../../data/dynamicResearchIndex.js";
import {DYNAMIC_BENCHMARK} from "../../data/dynamicResearchBenchmark.js";
const scope="Session memory stores only bounded questions and turn identifiers, not assumed facts. Each follow-up rechecks the selected edition. No cross-session or permanent memory.";
export const CONVERSATION_EXAMPLES=["Conversation ask What does G3056 mean in John 1:1?","Conversation what about Luke 8:11?","Conversation sources","Conversation claim 1","Conversation limits","Conversation compare with What does the seventh day Sabbath teach?","Conversation correct What is the New Covenant?","Conversation repeat","Conversation clear"];
export function createConversationSession(){
 let edition=null,turns=[],serial=0;
 return {clear:()=>{edition=null;turns=[];serial=0;},bind:e=>{if(edition!==e){edition=e;turns=[];serial=0;}},current:()=>turns.at(-1)||null,history:()=>turns.map(t=>({...t})),save:(query,mode,parent,compareFrom=null)=>{const t={id:++serial,query,mode,parent:parent||null,compareFrom};turns=[...turns,t].slice(-8);return t;},invalidate:()=>{turns=[];}};
}
const norm=s=>String(s??"").trim();
const successful=a=>a?.integratedAnswer?.status==="verified bounded answer";
export function conversationalAnswer(input,bible,parse,session){
 const raw=norm(input);if(!/^conversation(?:\s|$)/i.test(raw))return null;
 session.bind(bible?.translation);
 const q=raw.replace(/^conversation\s*/i,"").trim(),prior=session.current();
 const r={status:"clarification required",mode:null,edition:bible?.translation||null,question:q,resolvedQuery:null,priorTurn:prior?.id||null,turn:null,history:[],lead:"",blocks:[],gaps:[],qualification:scope};
 let citations=[],result=null;
 const finish=()=>{r.history=session.history();const refs=new Map(citations.map(v=>[v.id,v.reference]));return {text:[r.lead,...r.blocks.map(b=>b.role+": "+b.text+" ["+b.sourceIds.map(id=>refs.get(id)).join("; ")+"]\nScope: "+b.limit),...r.gaps,scope].filter(Boolean).join("\n\n"),citations,suggestions:CONVERSATION_EXAMPLES,conversation:r};};
 const fail=(message)=>{r.lead=message;r.gaps.push(message);return finish();};
 const ask=query=>integratedAnswer("Answer "+query,bible,parse);
 const comparePair=(left,right)=>{
   const a=ask(left),b=ask(right);
   if(!successful(a)||!successful(b))return null;
   const map=new Map();for(const v of [...a.citations,...b.citations]){const existing=map.get(v.id);if(existing&&["reference","text","translation"].some(k=>existing[k]!==v[k]))return null;map.set(v.id,v);}
   const blocks=[...a.integratedAnswer.blocks.map(x=>({...x,group:"Previous: "+x.group})),...b.integratedAnswer.blocks.map(x=>({...x,group:"New: "+x.group}))],sources=[...map.values()];
   if(!verifyComposedEvidence(sources,blocks,bible,parse))return null;
   return {citations:sources,integratedAnswer:{status:"verified bounded answer",blocks,lead:"Here are the previous and new findings separately. Shared verses do not establish identical meaning or resolve disagreement.",gaps:[]}};
 };

 if(q.length>470||!q)return fail("Use Conversation ask, what about, sources, claim, limits, compare with, correct, repeat, or clear.");
 if(/^clear$/i.test(q)){session.clear();r.status="cleared";r.mode="clear";r.lead="Conversation cleared.";r.priorTurn=null;return finish();}
 const cmd=q.match(/^(ask|correct|what about|compare with)\s+(.+)$/i);
 const follow=q.match(/^(sources|limits|repeat|claim\s+\d+)$/i);
 if(!cmd&&!follow)return fail("Please specify a question or a numbered finding; ambiguous follow-ups do not infer a referent.");
 if(!prior&&(!cmd||cmd[1].toLowerCase()!=="ask"))return fail("Start a conversation with an explicit question in the selected edition.");
 try{
 if(cmd){
  const mode=cmd[1].toLowerCase(),arg=cmd[2].trim();r.mode=mode;r.resolvedQuery=arg;
  if(mode==="what about"){
   // Carry forward a Strong's number only from a verified exact lexical occurrence.
   const last=routeIntegrated("Answer "+prior.query,parse),p=extractResearchRefs(arg.replace(/[?]$/,""),parse);
   const code=last?.method==="lexical"&&last.command.match(/^Context word ([GH]\d+);/i);
   if(code&&!p.error&&p.refs.length===1&&!p.remainder.trim()&&p.refs[0].start===p.refs[0].end)r.resolvedQuery="word "+code[1]+"; "+p.refs[0].reference;
   else if(!p.error&&p.refs.length===1&&!p.remainder.trim())r.resolvedQuery=p.refs[0].reference;
   else return fail("Specify an exact passage or use Conversation ask for a new explicit question; the previous interpretation is not transferred.");
  }
  if(mode==="compare with"){
   result=comparePair(prior.query,arg);
   if(!result)return fail("Both investigations must verify within the comparison budget; no conclusion assigned.");
   r.blocks=result.integratedAnswer.blocks;citations=result.citations;r.lead=result.integratedAnswer.lead;r.status="verified bounded conversation";
   r.turn=session.save(arg,mode,prior.id,prior.query);return finish();
  }
  result=ask(r.resolvedQuery);
  if(!successful(result)){if(mode==="ask"||mode==="correct")session.invalidate();return fail("The requested investigation could not be verified. "+(result?.integratedAnswer?.gaps||[]).join(" "));}
  r.turn=session.save(r.resolvedQuery,mode,mode==="ask"?null:prior.id);
 }else{
  r.mode=follow[1].toLowerCase();r.resolvedQuery=prior.compareFrom?prior.compareFrom+" versus "+prior.query:prior.query;result=prior.compareFrom?comparePair(prior.compareFrom,prior.query):ask(prior.query);
  if(!successful(result)){session.invalidate();return fail("Prior evidence no longer verifies; start a new investigation.");}
  if(r.mode.startsWith("claim ")){
   const n=Number(r.mode.slice(6));const block=result.integratedAnswer.blocks[n-1];
   if(!block)return fail("Choose a finding number between 1 and "+result.integratedAnswer.blocks.length+".");
   citations=result.citations.filter(c=>block.sourceIds.includes(c.id));
   if(!verifyComposedEvidence(citations,[block],bible,parse)){citations=[];return fail("Finding evidence failed validation.");}
   r.blocks=[block];r.lead=block.text;r.status="verified bounded conversation";return finish();
  }
  if(r.mode==="sources"){
   citations=result.citations;r.blocks=citations.map(v=>({role:"Scripture quotation",text:v.text,sourceIds:[v.id],group:v.reference,limit:"Retrieved again from the selected edition; not an independent endorsement of interpretation."}));
   // Source lists may contain up to 240 entries; verified 12T payload is already gated.
   r.lead="Verified Scripture sources for the previous question ("+citations.length+" distinct verses).";r.status="verified bounded conversation";return finish();
  }
  if(r.mode==="limits"){
   r.lead="Interpretive limits of the previous investigation.";r.blocks=result.integratedAnswer.blocks;r.status="verified bounded conversation";citations=result.citations;return finish();
  }
 }
 r.status="verified bounded conversation";r.lead=result.integratedAnswer.lead;r.blocks=result.integratedAnswer.blocks;citations=result.citations;
 }catch{citations=[];r.blocks=[];return fail("Local investigation failed; no new result was accepted.");}
 return finish();
}
export function runConversationAudit(run){
 const {bible,parse,verses}=epistemicFixture(),s=createConversationSession(),ask=q=>conversationalAnswer("Conversation "+q,bible,parse,s),ok=a=>a.conversation.status==="verified bounded conversation";
 run("12U.1 session and topic memory",check=>{
  for(const row of DYNAMIC_RESEARCH_INDEX)check(row.key,()=>{const a=ask("ask study "+row.key);return ok(a)&&a.conversation.history.at(-1).query==="study "+row.key&&a.conversation.history.length<=8;});
  check("clear",()=>ask("clear").conversation.history.length===0&&!s.current());
  check("orphan sources",()=>!ok(ask("sources")));
 });
 run("12U.2 conversational question routing",check=>{
  for(const [q] of DYNAMIC_BENCHMARK)check(q,()=>ok(ask("ask "+q)));
  check("carry exact lexical code",()=>{ask("ask What does G3056 mean in John 1:1?");const a=ask("what about Luke 8:11?");return ok(a)&&a.conversation.resolvedQuery==="word G3056; Luke 8:11"&&a.conversation.priorTurn===a.conversation.turn.parent;});
  check("no transfer to unindexed verse",()=>!ok(ask("what about Romans 12:2")));
  check("ambiguous followup",()=>!ok(ask("what about it")));
  check("unprefixed preserved",()=>conversationalAnswer("Answer John 1:1",bible,parse,s)===null);
 });
 run("12U.3 follow-up retrieval and numbered claims",check=>{
  for(const row of DYNAMIC_RESEARCH_INDEX){const a=ask("ask study "+row.key);check(row.key+" repeat",()=>JSON.stringify(a.citations)===JSON.stringify(ask("repeat").citations));check(row.key+" finding",()=>{const b=ask("claim 1");return ok(b)&&b.conversation.blocks.length===1&&b.citations.every(v=>a.conversation.blocks[0].sourceIds.includes(v.id));});}
  check("sources",()=>{const a=ask("sources");return ok(a)&&a.conversation.blocks.every(b=>b.role==="Scripture quotation");});
  check("limits",()=>ok(ask("limits")));
  check("unknown finding",()=>!ok(ask("claim 999")));
 });
 run("12U.4 comparison, revision and isolation",check=>{
  check("comparison",()=>{ask("ask study theology:preexistence");const a=ask("compare with study theology:incarnation");return ok(a)&&a.conversation.blocks.some(b=>b.group.startsWith("Previous:"))&&a.conversation.blocks.some(b=>b.group.startsWith("New:"));});
  check("comparison follow-up keeps displayed finding",()=>{const a=ask("repeat"),b=ask("claim 1");return ok(a)&&ok(b)&&a.conversation.blocks[0].text===b.conversation.blocks[0].text&&a.conversation.blocks[0].group===b.conversation.blocks[0].group;});
  check("correction",()=>{const a=ask("correct study theology:sabbath");return ok(a)&&s.current().query==="study theology:sabbath";});
  check("edition isolation",()=>{const f=epistemicFixture("different");return !ok(conversationalAnswer("Conversation repeat",f.bible,f.parse,s));});
  check("session isolation",()=>!ok(conversationalAnswer("Conversation sources",bible,parse,createConversationSession())));
  check("missing evidence cannot persist",()=>{const a=ask("ask study theology:preexistence"),v=a.citations[0];verses.delete(v.reference);const b=ask("repeat");verses.set(v.reference,v);return !ok(b)&&!b.citations.length&&!s.current();});
  check("failed correction invalidates",()=>{ask("ask John 1:1");ask("correct study nonsense");return !s.current();});
 });
}
