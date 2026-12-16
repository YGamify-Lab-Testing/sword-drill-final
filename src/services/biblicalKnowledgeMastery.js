import {recordAdvanced,mergeAdvanced} from './advancedAssessment';
import {updateAssessment,mergeAssessment} from './biblicalAssessment';
import {KNOWLEDGE_STUDIES,DOMAINS} from '../data/biblicalKnowledgeStudies';
const EXAM_DOMAINS=['all',...DOMAINS,'comprehensive','timeline','genealogy','manuscripts','geography'];
export const SKILLS=['identify','source','context'];
export const MODES=[...SKILLS,'exam','review'];
const DAY=86400000, intervals=[0,600000,DAY,3*DAY,7*DAY,14*DAY,30*DAY];
const ids=new Set(KNOWLEDGE_STUDIES.map(s=>s.id));
export function shuffle(items,random=Math.random){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function makeQuestion(study,skill,random=Math.random){
 const field={identify:'title',source:'source',context:'context'}[skill];
 if(!field)return null;
 const answer=study[field],pool=KNOWLEDGE_STUDIES.filter(s=>s.domain===study.domain&&s.id!==study.id&&s[field]!==answer).map(s=>s[field]);
 const options=shuffle([answer,...shuffle([...new Set(pool)],random).slice(0,3)],random);
 return {id:study.id,study,skill,answer,options,prompt:skill==='identify'?'Identify the subject.':skill==='source'?(study.domain===DOMAINS[2]?'Identify its witness or collection label.':'Which passage is the focus of this study?'):'Which contextual statement belongs to this subject?',clue:skill==='identify'?study.clue:study.title};
}
export function knowledgeStats(progress={},now=Date.now(),domain='all'){
 const rows=KNOWLEDGE_STUDIES.filter(s=>domain==='all'||s.domain===domain).map(study=>{const record=progress.items?.[study.id]||{};return {study,record,due:!record.nextAt||record.nextAt<=now,mastered:(record.stage||0)>=4&&SKILLS.every(k=>(record.skills?.[k]?.correct||0)>0)};});
 const attempts=rows.reduce((n,r)=>n+(r.record.attempts||0),0),correct=rows.reduce((n,r)=>n+(r.record.correct||0),0);
 return {rows,total:rows.length,mastered:rows.filter(r=>r.mastered).length,due:rows.filter(r=>r.due).length,attempts,accuracy:attempts?Math.round(100*correct/attempts):null};
}
export function buildKnowledgeSession(mode,progress={},domain='all',length=10,now=Date.now(),random=Math.random){
 if(!MODES.includes(mode)||!Number.isFinite(length)||length<1)return [];
 let rows=shuffle(knowledgeStats(progress,now,domain).rows.filter(r=>mode!=='review'||r.due),random);
 if(mode==='exam'||mode==='review')rows.sort((a,b)=>Number(b.due)-Number(a.due)||(a.record.stage||0)-(b.record.stage||0)||(a.record.attempts? a.record.correct/a.record.attempts:0)-(b.record.attempts?b.record.correct/b.record.attempts:0));
 return rows.slice(0,Math.min(20,Math.floor(length))).map((r,i)=>{
 let skill=mode;
 if(mode==='exam'||mode==='review')skill=!r.record.attempts?SKILLS[i%SKILLS.length]:[...SKILLS].sort((a,b)=>(r.record.skills?.[a]?.correct||0)-(r.record.skills?.[b]?.correct||0)||(r.record.skills?.[a]?.attempts||0)-(r.record.skills?.[b]?.attempts||0))[0];
 return makeQuestion(r.study,skill,random);
 });
}
export function updateKnowledgeProgress(progress={},op){
 if(typeof op.attemptId!=='string'||!op.attemptId||!Number.isFinite(op.at)||op.at<=0||(progress.recentIds||[]).includes(op.attemptId))return progress;
 const recentIds=[...(progress.recentIds||[]),op.attemptId].slice(-160);
 if(op.type==='advancedAssessment'){
 const previous=progress.advancedAssessment||{};const advancedAssessment=recordAdvanced(previous,op);if(advancedAssessment===previous)return progress;
 return {...progress,recentIds,advancedAssessment};
 }
 if(op.type==='assessment'){
 const previous=progress.assessment||{};const assessment=updateAssessment(previous,op);if(assessment===previous)return progress;
 if(!assessment.history?.length)return progress;
 return {...progress,recentIds,assessment};
 }
 if(op.type==='exam'){
 if(!Number.isInteger(op.total)||op.total<1||op.total>20||!Number.isInteger(op.correct)||op.correct<0||op.correct>op.total||!EXAM_DOMAINS.includes(op.domain))return progress;
 const old=progress.exams?.[op.domain]||{},percent=Math.round(100*op.correct/op.total),latest=op.at>=(old.lastAt||0);
 return {...progress,recentIds,exams:{...progress.exams,[op.domain]:{attempts:(old.attempts||0)+1,best:Math.max(old.best||0,percent),last:latest?percent:old.last,lastAt:latest?op.at:old.lastAt}}};
 }
 if(op.type!=='answer'||typeof op.correct!=='boolean'||!ids.has(op.id)||!SKILLS.includes(op.skill))return progress;
 const old=progress.items?.[op.id]||{},prior=old.skills?.[op.skill]||{},late=op.at<(old.lastAt||0);
 let stage=old.stage||0,nextAt=old.nextAt||0;
 if(!late){if(!op.correct){stage=0;nextAt=op.at+intervals[1];}else if(!nextAt||op.at>=nextAt){stage=Math.min(6,stage+1);nextAt=op.at+intervals[stage];}}
 const record={stage,nextAt,lastAt:Math.max(old.lastAt||0,op.at),attempts:(old.attempts||0)+1,correct:(old.correct||0)+Number(op.correct),skills:{...old.skills,[op.skill]:{attempts:(prior.attempts||0)+1,correct:(prior.correct||0)+Number(op.correct)}}};
 return {...progress,recentIds,items:{...progress.items,[op.id]:record}};
}
export function mergeKnowledgeProgress(a={},b={}){
 const items={...a.items},exams={...a.exams};
 for(const [id,r] of Object.entries(b.items||{})){if(!ids.has(id))continue;const old=items[id];if(!old){items[id]=r;continue;}const latest=(old.lastAt||0)>=(r.lastAt||0)?old:r,skills={...old.skills};for(const k of SKILLS){const v=r.skills?.[k];if(v)skills[k]={attempts:Math.max(skills[k]?.attempts||0,v.attempts||0),correct:Math.max(skills[k]?.correct||0,v.correct||0)};}items[id]={...latest,attempts:Math.max(old.attempts||0,r.attempts||0),correct:Math.max(old.correct||0,r.correct||0),skills};}
 for(const [domain,r] of Object.entries(b.exams||{})){if(!EXAM_DOMAINS.includes(domain))continue;const old=exams[domain]||{},latest=(old.lastAt||0)>=(r.lastAt||0)?old:r;exams[domain]={...latest,attempts:Math.max(old.attempts||0,r.attempts||0),best:Math.max(old.best||0,r.best||0)};}
 return {items,exams,assessment:mergeAssessment(a.assessment||{},b.assessment||{}),advancedAssessment:mergeAdvanced(a.advancedAssessment||{},b.advancedAssessment||{}),recentIds:[...new Set([...(a.recentIds||[]),...(b.recentIds||[])])].slice(-160)};
}
