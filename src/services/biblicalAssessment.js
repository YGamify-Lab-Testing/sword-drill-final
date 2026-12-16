import {ASSESSMENT_VERSION,DOMAINS,QUESTIONS} from '../data/biblicalAssessmentQuestions';
const MAX_HISTORY=12,PER_DOMAIN=4;
const ids=DOMAINS.map(d=>d.id);
export function shuffle(items,random=Math.random){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function buildAssessment(domain='all',random=Math.random){
 if(domain!=='all'&&!ids.includes(domain))return [];
 return shuffle(QUESTIONS.filter(q=>domain==='all'||q.domain===domain),random).map(q=>({...q,options:shuffle(q.options,random)}));
}
export function scoreAssessment(answers,domain='all'){
 const expected=QUESTIONS.filter(q=>domain==='all'||q.domain===domain);
 if(!expected.length||!Array.isArray(answers)||answers.length!==expected.length)return null;
 const map=new Map(answers.map(a=>[a.id,a.response]));if(map.size!==expected.length||expected.some(q=>!q.options.includes(map.get(q.id))))return null;
 const domains={};for(const q of expected){const d=domains[q.domain]||{correct:0,total:0};d.total++;d.correct+=Number(map.get(q.id)===q.answer);domains[q.domain]=d;}
 return {domains,correct:Object.values(domains).reduce((n,d)=>n+d.correct,0),total:expected.length};
}
const validAt=a=>Number.isFinite(a)&&a>0;
const validScore=s=>s&&s.total===PER_DOMAIN&&Number.isInteger(s.correct)&&s.correct>=0&&s.correct<=s.total;
const later=(a,b)=>!a?b:!b?a:(a.at>b.at||(a.at===b.at&&a.id>=b.id))?a:b;
function normalizeAttempt(a){
 if(!a||a.version!==ASSESSMENT_VERSION||typeof a.id!=='string'||!a.id||!validAt(a.at)||!['all',...ids].includes(a.domain))return null;
 const expected=a.domain==='all'?ids:[a.domain];
 if(!a.domains||Object.keys(a.domains).length!==expected.length||expected.some(id=>!validScore(a.domains[id])))return null;
 const domains=Object.fromEntries(expected.map(id=>[id,{correct:a.domains[id].correct,total:PER_DOMAIN}]));
 return {id:a.id,at:a.at,version:ASSESSMENT_VERSION,domain:a.domain,domains,correct:Object.values(domains).reduce((n,d)=>n+d.correct,0),total:expected.length*PER_DOMAIN};
}
export function mergeAssessment(a={},b={}){
 const all=[...(a.history||[]),...(b.history||[]),a.latestFull,b.latestFull,...Object.values(a.latestDomains||{}),...Object.values(b.latestDomains||{})].map(normalizeAttempt).filter(Boolean);
 const byId=new Map();for(const r of all)byId.set(r.id,later(byId.get(r.id),r));
 const rows=[...byId.values()].sort((x,y)=>y.at-x.at||y.id.localeCompare(x.id));
 const latestDomains={};let latestFull=null;
 for(const r of rows){if(r.domain==='all')latestFull=later(latestFull,r);for(const id of Object.keys(r.domains))latestDomains[id]=later(latestDomains[id],r);}
 return {history:rows.slice(0,MAX_HISTORY),latestFull,latestDomains};
}
export function updateAssessment(progress={},op){
 if(op.version!==ASSESSMENT_VERSION||typeof op.attemptId!=='string'||!op.attemptId||!validAt(op.at)||!['all',...ids].includes(op.domain))return progress;
 const score=scoreAssessment(op.answers,op.domain);if(!score)return progress;
 const r={id:op.attemptId,at:op.at,version:ASSESSMENT_VERSION,domain:op.domain,...score};
 return mergeAssessment(progress,{history:[r]});
}
export function assessmentProfile(progress={},now=Date.now()){
 const p=mergeAssessment(progress),full=p.latestFull;
 const rows=DOMAINS.map(d=>{const r=p.latestDomains[d.id],s=r?.domains[d.id];return {...d,score:s?Math.round(100*s.correct/s.total):null,correct:s?.correct??null,total:s?.total??0,at:r?.at??null,stale:Boolean(r&&now-r.at>90*86400000)};});
 const recommendations=[...rows].sort((a,b)=>(a.score===null?-1:a.score)-(b.score===null?-1:b.score)||Number(b.stale)-Number(a.stale)).filter(d=>d.score===null||d.score<80||d.stale).slice(0,3);
 return {rows,coverage:rows.filter(d=>d.score!==null).length,index:full?Math.round(100*full.correct/full.total):null,full,history:p.history,recommendations};
}
