import {RESEARCH_CASES} from '../data/researchIntelligenceCases';
const text=(v,max)=>String(v??'').trim().slice(0,max);
export function normalizeArgument(input={},evidence=[]){
 const valid=new Set(evidence.map(e=>e.id)),seen=new Set(),premises=[];
 for(const p of (Array.isArray(input.premises)?input.premises:[]).slice(0,8)){const id=text(p?.id,120),statement=text(p?.statement,700);if(!id||seen.has(id))continue;seen.add(id);premises.push({id,statement,kind:['observation','inference','assumption'].includes(p.kind)?p.kind:'inference',sourceIds:[...new Set(Array.isArray(p.sourceIds)?p.sourceIds:[])].filter(x=>valid.has(x)).slice(0,12)});}
 return {claim:text(input.claim,700),premises,objection:text(input.objection,1000),response:text(input.response,1000),conclusion:text(input.conclusion,1000)};
}
export function evidenceLevel(e){
 if(e?.type==='S.H.A.R.P. research lead')return 'research lead';
 if(!e?.citation?.trim()||!e?.finding?.trim())return 'incomplete';
 if(!e.checked)return 'unverified';
 if(['Scripture','Manuscript / edition','Primary historical source'].includes(e.type))return 'user-checked primary source';
 if(['Secondary scholarship','Lexicon / grammar'].includes(e.type))return 'user-checked secondary or reference source';
 return 'user-checked other source';
}
export function critiqueArgument(argument={},evidence=[]){
 const a=normalizeArgument(argument,evidence),rows=a.premises.filter(p=>p.statement),byId=new Map(evidence.map(e=>[e.id,e])),issues=[];
 const mapped=rows.map(p=>{const sources=p.sourceIds.map(id=>byId.get(id)).filter(Boolean),checked=sources.filter(e=>evidenceLevel(e).startsWith('user-checked')),support=checked.filter(e=>e.stance==='supports'),counter=checked.filter(e=>e.stance==='challenges');
 let status='No linked evidence';if(sources.length)status='Linked but not independently checked';if(checked.length)status='Checked source linked; relevance not established';if(support.length)status='User-designated supporting evidence';if(counter.length)status='User-designated counterevidence present';
 if(!sources.length)issues.push({code:'unlinked',premiseId:p.id,message:'Premise has no linked source: '+p.statement});else if(!checked.length)issues.push({code:'unchecked',premiseId:p.id,message:'No independently checked source linked: '+p.statement});if(counter.length)issues.push({code:'counter',premiseId:p.id,message:'Address the linked counterevidence: '+p.statement});if(p.kind==='assumption')issues.push({code:'assumption',premiseId:p.id,message:'Explain or test this assumption: '+p.statement});
 return {...p,status,sources:sources.map(e=>({id:e.id,citation:e.citation,level:evidenceLevel(e),stance:e.stance}))};});
 if(!a.claim)issues.push({code:'claim',message:'State a specific claim.'});if(!rows.length)issues.push({code:'premises',message:'Add at least one explicit premise.'});if(!a.objection)issues.push({code:'objection',message:'State a serious alternative or objection.'});if(a.objection&&!a.response)issues.push({code:'response',message:'Respond to the stated objection.'});if(!a.conclusion)issues.push({code:'conclusion',message:'State the conclusion and its limits.'});
 if(rows.length&&rows.every(p=>p.kind!=='observation'))issues.push({code:'observation',message:'Separate textual observations from inference and assumption.'});
 return {argument:a,premises:mapped,issues,linked:rows.filter(p=>p.sourceIds.length).length,total:rows.length,limitation:'This is a deterministic documentation critique. It does not establish source authenticity, entailment, theological truth or argument validity.'};
}
export function critiqueProject(p){
 const ev=Array.isArray(p?.evidence)?p.evidence:[],levels=ev.map(e=>({id:e.id,citation:e.citation,level:evidenceLevel(e),stance:e.stance})),issues=[];
 if(!ev.length)issues.push('No evidence recorded.');
 if(ev.some(e=>e.type==='S.H.A.R.P. research lead'))issues.push('Trace S.H.A.R.P. leads to original sources.');
 if(!ev.some(e=>evidenceLevel(e)==='user-checked primary source'))issues.push('Add and independently check a primary source when relevant.');
 if(!ev.some(e=>e.stance==='challenges'))issues.push('Look for serious counterevidence; do not invent it if none is found.');
 const citations=ev.map(e=>text(e.citation,400).toLowerCase()).filter(Boolean);if(new Set(citations).size!==citations.length)issues.push('Duplicate citation labels are not independent sources.');
 if(!p?.reviewed)issues.push('Review limitations and alternatives.');
 return {levels,issues,argument:critiqueArgument(p?.argument,ev),cases:RESEARCH_CASES.filter(c=>c.refs.some(r=>r.split(':')[0]===String(p?.reference||'').split(':')[0])).map(c=>c.id)};
}
export function assessWitnessRows(rows=[]){
 const available=rows.filter(r=>r.status==='available'&&r.text?.trim()),missing=rows.filter(r=>r.status!=='available'||!r.text?.trim());
 return {available:available.length,missing:missing.map(r=>r.label),notes:[...(available.length<2?['Fewer than two readings are available; no comparison conclusion is possible.']:['Compare actual readings, language, editions and verse boundaries. Translation differences alone are not textual variants.']),...(missing.length?['Locked or unavailable data is not evidence of omission.']:[]),'Do not rank readings by age alone; consider external and internal evidence.']};
}
