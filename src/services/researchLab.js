import {normalizeArgument} from './researchIntelligence';
import {RESEARCH_LABS,SOURCE_TYPES} from '../data/researchLabCatalog';
const map=new Map(RESEARCH_LABS.map(l=>[l.id,l]));
const str=(v,n)=>String(v??'').trim().slice(0,n);
export const labById=id=>map.get(id)||null;
export function newLabProject(labId,caseId,id,at=Date.now()){
 const l=labById(labId);if(!l)return null;const c=l.cases.find(x=>x.id===caseId);
 return {id,type:'research-lab',version:1,labId,caseId:c?.id||'',title:c?.title||'',question:c?.question||'',reference:c?.reference||'',sections:Object.fromEntries(l.steps.map(s=>[s.key,''])),evidence:[],argument:normalizeArgument(),createdAt:at,updatedAt:at,reviewed:false};
}
export function normalizeLabProject(p,at=Date.now()){
 const l=labById(p?.labId);if(!l||p.type!=='research-lab'||typeof p.id!=='string'||!p.id||!Number.isFinite(at)||at<=0)return null;
 const sourceRows=Array.isArray(p.evidence)?p.evidence:[],used=new Set(),evidence=[];
 for(const e of sourceRows.slice(0,12)){const id=str(e?.id,120),citation=str(e?.citation,400),finding=str(e?.finding,1000);if(!id||used.has(id)||!citation||!finding)continue;used.add(id);evidence.push({id,type:SOURCE_TYPES.includes(e.type)?e.type:'Other',citation,finding,stance:['supports','challenges','context'].includes(e.stance)?e.stance:'context',checked:e.type!=='S.H.A.R.P. research lead'&&e.checked===true});}
 return {id:p.id,type:'research-lab',version:1,labId:l.id,caseId:l.cases.some(c=>c.id===p.caseId)?p.caseId:'',title:str(p.title,120),question:str(p.question,500),reference:str(p.reference,200),sections:Object.fromEntries(l.steps.map(s=>[s.key,str(p.sections?.[s.key],1500)])),evidence,argument:normalizeArgument(p.argument,evidence),createdAt:Number.isFinite(p.createdAt)?p.createdAt:at,updatedAt:at,reviewed:p.reviewed===true};
}
export function labReadiness(p){
 const l=labById(p?.labId);if(!l)return {done:0,total:0,ready:false,checks:[]};
 const ev=Array.isArray(p.evidence)?p.evidence.filter(e=>e.citation?.trim()&&e.finding?.trim()):[];
 const checks=[{label:'Title and research question',ok:Boolean(p.title?.trim()&&p.question?.trim())},...l.steps.map(s=>({label:s.label,ok:Boolean(p.sections?.[s.key]?.trim())})),{label:'At least two distinct cited sources',ok:new Set(ev.map(e=>e.citation.trim().toLowerCase())).size>=2},{label:'At least one independently checked source',ok:ev.some(e=>e.checked&&e.type!=='S.H.A.R.P. research lead')},{label:'Research limitations reviewed',ok:p.reviewed===true}];
 return {done:checks.filter(c=>c.ok).length,total:checks.length,ready:checks.every(c=>c.ok),checks};
}
export function researchPrompt(p){
 const l=labById(p?.labId);if(!l)return '';
 return ['Help me investigate this biblical research question without deciding the conclusion for me:',str(p.question,500),p.reference?'Reference: '+str(p.reference,200):'', 'Laboratory: '+l.title,'Distinguish explicit text, interpretation, alternative explanations and limitations. Cite verifiable sources; label uncertainty. Do not invent references.'].filter(Boolean).join('\n');
}
export function exportLabProject(p){
 const l=labById(p?.labId);if(!l)return '';
 return [p.title,'Sword Drill · '+l.title,'Private research draft — not instructor assessed', 'Research question: '+p.question,'Passage: '+(p.reference||'Not specified'),...l.steps.flatMap(s=>['',s.label,p.sections?.[s.key]||'[Not completed]']),'','Evidence register',...(p.evidence||[]).flatMap(e=>['',e.type+' | '+e.stance+' | '+(e.checked?'User checked':'Unverified'),e.citation,e.finding]),'','Argument map',...(p.argument?[p.argument.claim,...(p.argument.premises||[]).flatMap(x=>[x.kind+': '+x.statement,'Evidence: '+(x.sourceIds||[]).map(id=>p.evidence.find(e=>e.id===id)?.citation||id).join('; ')]),'Objection: '+p.argument.objection,'Response: '+p.argument.response,'Conclusion: '+p.argument.conclusion]:[]),'','Readiness checklist: '+labReadiness(p).done+'/'+labReadiness(p).total,'Checklist measures documentation, not accuracy or academic credit.'].join('\n');
}
