import {CHRISTOLOGICAL_PROPHECIES,PROPHECY_STAGES,PROPHECY_KINDS} from '../data/christologicalProphecies';
export const MODES=['match','identify','evidence','chronology','exam','review'];
const SKILLS=['match','identify','evidence'];
const DAY=86400000,intervals=[0,600000,DAY,3*DAY,7*DAY,14*DAY,30*DAY];
const ids=new Set(CHRISTOLOGICAL_PROPHECIES.map(p=>p.id));
export function shuffle(items,random=Math.random){
 const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;
}
const label=(p,field)=>p[field].join('; ');
export function makeQuestion(p,mode,random=Math.random){
 if(mode==='evidence')return {id:p.id,skill:mode,prompt:'Which evidence category best describes this study?',clue:p.title+' — '+label(p,'ot')+' → '+label(p,'nt'),answer:p.kind,options:shuffle(PROPHECY_KINDS,random),study:p};
 const field=mode==='identify'?'ot':'nt',other=field==='ot'?'nt':'ot';
 const answer=label(p,field);
 const distractors=shuffle(CHRISTOLOGICAL_PROPHECIES.filter(x=>x.id!==p.id&&!x[field].some(r=>p[field].includes(r))),random).map(x=>label(x,field));
 return {id:p.id,skill:mode,prompt:field==='ot'?'Identify the Old Testament passage(s) in this study.':'Match the Old Testament passage(s) to the New Testament connection.',clue:p.title+' — '+label(p,other),answer,options:shuffle([answer,...[...new Set(distractors)].slice(0,3)],random),study:p};
}
export function chronologyQuestion(random=Math.random){
 const studies=PROPHECY_STAGES.map(stage=>shuffle(CHRISTOLOGICAL_PROPHECIES.filter(p=>p.stage===stage),random)[0]);
 return {id:'chronology',skill:'chronology',prompt:'Arrange these studies by their assigned life/ministry stage, from origins to exaltation.',clue:'One study per stage. This tests the collection’s broad sequence, not exact historical dates.',answer:studies.map(p=>p.id),options:shuffle(studies.map(p=>({id:p.id,title:p.title})),random),studies};
}
export function masteryStats(progress={},now=Date.now()){
 const records=progress.items||{};
 const rows=CHRISTOLOGICAL_PROPHECIES.map(p=>{const r=records[p.id]||{};return {study:p,record:r,mastered:(r.stage||0)>=4&&SKILLS.every(k=>(r.skills?.[k]?.correct||0)>0),due:!r.nextAt||r.nextAt<=now};});
 const attempts=rows.reduce((n,r)=>n+(r.record.attempts||0),0),correct=rows.reduce((n,r)=>n+(r.record.correct||0),0);
 return {rows,total:rows.length,mastered:rows.filter(r=>r.mastered).length,due:rows.filter(r=>r.due).length,attempts,accuracy:attempts?Math.round(100*correct/attempts):null};
}
export function buildSession(mode,progress={},stage='all',length=10,now=Date.now(),random=Math.random){
 if(!MODES.includes(mode))return [];
 if(mode==='chronology')return Array.from({length:Math.min(5,length)},()=>chronologyQuestion(random));
 const pool=masteryStats(progress,now).rows.filter(r=>stage==='all'||r.study.stage===stage);
 let rows=shuffle(mode==='review'?pool.filter(r=>r.due):pool,random);
 if(mode==='review'||mode==='exam')rows.sort((a,b)=>Number(b.due)-Number(a.due)||(a.record.stage||0)-(b.record.stage||0)||(a.record.nextAt||0)-(b.record.nextAt||0));
 return rows.slice(0,Math.max(1,Math.min(36,length))).map((r,i)=>{
 let skill=mode;
 if(mode==='review'||mode==='exam')skill=[...SKILLS].sort((a,b)=>(r.record.skills?.[a]?.correct||0)-(r.record.skills?.[b]?.correct||0)||(r.record.skills?.[a]?.attempts||0)-(r.record.skills?.[b]?.attempts||0))[0];
 // Rotate unpracticed exam skills rather than presenting only matching.
 if(mode==='exam'&&!r.record.attempts)skill=SKILLS[i%SKILLS.length];
 return makeQuestion(r.study,skill,random);
 });
}
export function answerCorrect(q,answer){return Array.isArray(q.answer)?Array.isArray(answer)&&q.answer.length===answer.length&&q.answer.every((v,i)=>v===answer[i]):q.answer===answer;}
export function updateProphecyProgress(progress={},op){
 if(!op.attemptId||!Number.isFinite(op.at)||op.at<=0)return progress;
 if((progress.recentIds||[]).includes(op.attemptId))return progress;
 const recentIds=[...(progress.recentIds||[]),op.attemptId].slice(-120);
 if(op.type==='exam'){
 if(!Number.isInteger(op.total)||op.total<1||op.total>36||!Number.isInteger(op.correct)||op.correct<0||op.correct>op.total)return progress;
 const old=progress.exam||{},percent=Math.round(100*op.correct/op.total),latest=op.at>=(old.lastAt||0);
 return {...progress,recentIds,exam:{attempts:(old.attempts||0)+1,best:Math.max(old.best||0,percent),last:latest?percent:old.last,lastAt:latest?op.at:old.lastAt}};
 }
 if(typeof op.correct!=='boolean')return progress;
 if(op.type==='chronology'){
 const old=progress.chronology||{};return {...progress,recentIds,chronology:{attempts:(old.attempts||0)+1,correct:(old.correct||0)+Number(op.correct)}};
 }
 if(op.type!=='answer'||!ids.has(op.id)||!SKILLS.includes(op.skill))return progress;
 const old=progress.items?.[op.id]||{},prior=old.skills?.[op.skill]||{},late=op.at<(old.lastAt||0);
 let stage=old.stage||0,nextAt=old.nextAt||0;
 if(!late){if(!op.correct){stage=0;nextAt=op.at+intervals[1];}else if(!old.nextAt||op.at>=old.nextAt){stage=Math.min(6,stage+1);nextAt=op.at+intervals[stage];}}
 const record={...old,stage,nextAt,lastAt:Math.max(old.lastAt||0,op.at),attempts:(old.attempts||0)+1,correct:(old.correct||0)+Number(op.correct),skills:{...old.skills,[op.skill]:{attempts:(prior.attempts||0)+1,correct:(prior.correct||0)+Number(op.correct)}}};
 return {...progress,recentIds,items:{...progress.items,[op.id]:record}};
}
// Legacy/guest imports cannot reconstruct shared attempt history. Preserve highest recorded totals, not sums.
export function mergeProphecyProgress(a={},b={}){
 const items={...a.items};
 for(const [id,r] of Object.entries(b.items||{})){
 if(!ids.has(id))continue;const old=items[id];if(!old){items[id]=r;continue;}
 const latest=(old.lastAt||0)>=(r.lastAt||0)?old:r,skills={...old.skills};
 for(const [k,v] of Object.entries(r.skills||{})){if(SKILLS.includes(k))skills[k]={attempts:Math.max(skills[k]?.attempts||0,v.attempts||0),correct:Math.max(skills[k]?.correct||0,v.correct||0)};}
 items[id]={...latest,attempts:Math.max(old.attempts||0,r.attempts||0),correct:Math.max(old.correct||0,r.correct||0),skills};
 }
 const ea=a.exam||{},eb=b.exam||{},latest=(ea.lastAt||0)>=(eb.lastAt||0)?ea:eb;
 return {items,exam:{...latest,attempts:Math.max(ea.attempts||0,eb.attempts||0),best:Math.max(ea.best||0,eb.best||0)},chronology:{attempts:Math.max(a.chronology?.attempts||0,b.chronology?.attempts||0),correct:Math.max(a.chronology?.correct||0,b.chronology?.correct||0)},recentIds:[...new Set([...(a.recentIds||[]),...(b.recentIds||[])])].slice(-120)};
}
