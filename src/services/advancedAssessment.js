import {ADVANCED_QUESTIONS,ADVANCED_DOMAINS,CONCEPTS} from '../data/advancedAssessmentQuestions';
export const ADVANCED_VERSION=2,DOMAIN_LENGTH=8;
const domains=ADVANCED_DOMAINS.map(d=>d.id),byId=new Map(ADVANCED_QUESTIONS.map(q=>[q.id,q])),ids=new Set(CONCEPTS.map(c=>c.id)),DAY=86400000;
const clean=s=>String(s??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[–—]/g,'-').replace(/[’']/g,'').replace(/\s+/g,' ').trim().replace(/\s*([-:])\s*/g,'$1').replace(/^([123])\s*(?=[a-z])/,'$1 ');
export function gradeAdvanced(q,r){return Boolean(q&&typeof r==='string'&&(q.format==='choice'?r===q.answer:[q.answer,...q.aliases].some(x=>clean(x)===clean(r))));}
function shuffle(a,random){const out=[...a];for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
const validTime=x=>Number.isFinite(x)&&x>0;
const latest=(a,b)=>!a?b:!b?a:(a.at>b.at||(a.at===b.at&&a.id>=b.id))?a:b;
export function selectAdvanced({domain,mode='adaptive',answers=[],progress={},random=Math.random,now=Date.now()}){
 if(!domains.includes(domain)||answers.length>=DOMAIN_LENGTH)return null;
 const used=new Set(answers.map(a=>byId.get(a.id)?.conceptId)),last=byId.get(answers[answers.length-1]?.id);
 let level=1;if(mode==='benchmark')level=Math.floor(answers.length/2);else if(last)level=Math.max(0,Math.min(3,last.difficulty+(gradeAdvanced(last,answers[answers.length-1].response)?1:-1)));
 else {const s=progress.latestDomains?.[domain]?.domains?.[domain];if(s)level=s.correct/s.total>=.75?2:s.correct/s.total<.5?0:1;}
 const format=mode==='benchmark'?answers.length%2===0?'choice':'written':answers.length%3===2?'written':'choice';
 const seen=q=>progress.exposure?.[q.conceptId],rank=q=>!seen(q)?0:now-seen(q).lastAt>=7*DAY?1:2;
 const pool=shuffle(ADVANCED_QUESTIONS.filter(q=>q.domain===domain&&!used.has(q.conceptId)),random).sort((a,b)=>Math.abs(a.difficulty-level)-Math.abs(b.difficulty-level)||Number(a.format!==format)-Number(b.format!==format)||rank(a)-rank(b)||(seen(a)?.lastAt||0)-(seen(b)?.lastAt||0));
 return pool[0]?{...pool[0],options:shuffle(pool[0].options,random)}:null;
}
export function scoreAdvanced(answers,domain,mode,exposure={},at=Date.now()){
 if(!['benchmark','adaptive'].includes(mode)||!['all',...domains].includes(domain)||mode==='adaptive'&&domain==='all'||!Array.isArray(answers))return null;
 const expected=domain==='all'?domains:[domain],n=expected.length*DOMAIN_LENGTH;if(answers.length!==n)return null;
 const groups={},seen=new Set();let freshTotal=0,freshCorrect=0,retentionTotal=0,retentionCorrect=0;
 for(const a of answers){const q=byId.get(a?.id);if(!q||!expected.includes(q.domain)||seen.has(q.conceptId)||typeof a.response!=='string'||a.response.length>180||q.format==='choice'&&!q.options.includes(a.response)&&a.response!=='')return null;seen.add(q.conceptId);
 const g=groups[q.domain]||{correct:0,total:0,freshCorrect:0,freshTotal:0,retentionCorrect:0,retentionTotal:0,levels:[0,0,0,0],formats:{choice:0,written:0}};groups[q.domain]=g;const correct=Number(gradeAdvanced(q,a.response));g.correct+=correct;g.total++;g.levels[q.difficulty]++;g.formats[q.format]++;
 const previous=exposure[q.conceptId];if(!previous){g.freshTotal++;g.freshCorrect+=correct;freshTotal++;freshCorrect+=correct;}else if(at-previous.lastAt>=7*DAY&&previous.correct===true){g.retentionTotal++;g.retentionCorrect+=correct;retentionTotal++;retentionCorrect+=correct;}}
 if(expected.some(d=>groups[d]?.total!==DOMAIN_LENGTH))return null;
 if(mode==='benchmark'&&expected.some(d=>groups[d].levels.some(n=>n!==2)||groups[d].formats.choice!==4||groups[d].formats.written!==4))return null;
 return {domains:groups,total:n,correct:Object.values(groups).reduce((n,g)=>n+g.correct,0),freshTotal,freshCorrect,retentionTotal,retentionCorrect};
}
const count=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max;
function validRow(r){if(!r||r.version!==2||typeof r.id!=='string'||!r.id||!validTime(r.at)||!['all',...domains].includes(r.domain)||!['benchmark','adaptive'].includes(r.mode)||r.mode==='adaptive'&&r.domain==='all')return false;const ds=r.domain==='all'?domains:[r.domain];return r.total===ds.length*DOMAIN_LENGTH&&count(r.correct,r.total)&&count(r.freshTotal,r.total)&&count(r.freshCorrect,r.freshTotal)&&count(r.retentionTotal,r.total)&&count(r.retentionCorrect,r.retentionTotal)&&r.domains&&Object.keys(r.domains).length===ds.length&&ds.every(d=>{const g=r.domains[d];return g?.total===DOMAIN_LENGTH&&count(g.correct,g.total)&&count(g.freshTotal,g.total)&&count(g.freshCorrect,g.freshTotal)&&count(g.retentionTotal,g.total)&&count(g.retentionCorrect,g.retentionTotal);});}
export function mergeAdvanced(a={},b={}){
 const all=[...(a.history||[]),...(b.history||[]),a.latestFull,b.latestFull,...Object.values(a.latestDomains||{}),...Object.values(b.latestDomains||{})].filter(validRow),map=new Map();for(const r of all)map.set(r.id,latest(map.get(r.id),r));const rows=[...map.values()].sort((x,y)=>y.at-x.at||y.id.localeCompare(x.id));let latestFull=null;const latestDomains={};
 for(const r of rows){if(r.domain==='all'&&r.mode==='benchmark')latestFull=latest(latestFull,r);for(const d of Object.keys(r.domains))latestDomains[d]=latest(latestDomains[d],r);}
 const exposure={};for(const source of [a.exposure||{},b.exposure||{}])for(const [id,r] of Object.entries(source)){if(!ids.has(id)||!validTime(r?.lastAt)||!validTime(r?.firstAt)||r.firstAt>r.lastAt||typeof r.correct!=='boolean'||typeof r.attemptId!=='string')continue;const old=exposure[id];const newer=!old||r.lastAt>old.lastAt||r.lastAt===old.lastAt&&r.attemptId>old.attemptId?r:old;exposure[id]={...newer,firstAt:Math.min(old?.firstAt||r.firstAt,r.firstAt)};}
 return {history:rows.slice(0,24),latestFull,latestDomains,exposure};
}
export function recordAdvanced(progress={},op){
 if(op.version!==2||!validTime(op.at)||typeof op.attemptId!=='string'||!op.attemptId)return progress;
 if((progress.history||[]).some(r=>r.id===op.attemptId)||progress.latestFull?.id===op.attemptId||Object.values(progress.latestDomains||{}).some(r=>r.id===op.attemptId))return progress;
 const score=scoreAdvanced(op.answers,op.domain,op.mode,progress.exposure,op.at);if(!score)return progress;
 const exposure={};for(const a of op.answers){const q=byId.get(a.id),old=progress.exposure?.[q.conceptId];exposure[q.conceptId]={firstAt:Math.min(old?.firstAt||op.at,op.at),lastAt:op.at,attemptId:op.attemptId,correct:gradeAdvanced(q,a.response)};}
 return mergeAdvanced(progress,{history:[{id:op.attemptId,at:op.at,version:2,domain:op.domain,mode:op.mode,...score}],exposure});
}
export function advancedProfile(progress={},now=Date.now()){
 const p=mergeAdvanced(progress),full=p.latestFull;
 const rows=ADVANCED_DOMAINS.map(d=>{const r=p.latestDomains[d.id],g=r?.domains[d.id],seen=CONCEPTS.filter(c=>c.domain===d.id&&p.exposure[c.id]);return {...d,score:g?Math.round(100*g.correct/g.total):null,at:r?.at||null,seen:seen.length,due:seen.filter(c=>now-p.exposure[c.id].lastAt>=7*DAY).length,mode:r?.mode||null};});
 const priority=[...rows].sort((a,b)=>(a.score??-1)-(b.score??-1)||b.due-a.due).filter(d=>d.score===null||d.score<80||d.due>0).slice(0,3);
 return {rows,priority,full,index:full?Math.round(100*full.correct/full.total):null,history:p.history,seen:Object.keys(p.exposure).length};
}
