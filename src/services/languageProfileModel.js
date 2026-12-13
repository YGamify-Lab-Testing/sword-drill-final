// Per-device contributions are cumulative and revisioned. Merge by revision, not by adding snapshots.
export const COURSES=['koineGreek','ancientHebrew','paleoHebrew','amharic','aramaic','greekI','greekII','hebrewI','hebrewII'];
export const SKILLS=['alphabet','vocabulary','grammar','sentence','morphology','forms','reading'];
const object=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
export const emptyProfile=()=>({version:1,devices:{}});
export const emptyDevice=()=>({revision:0,mastery:{},reviews:{},vocabulary:{}});
export function mergeProfiles(a,b){
 const devices={...object(a?.devices)};
 for(const [id,next] of Object.entries(object(b?.devices))){
   if(!/^[a-zA-Z0-9_-]{1,100}$/.test(id)||!Number.isFinite(next?.revision))continue;
   if(!devices[id]||next.revision>devices[id].revision)devices[id]=next;
 }
 return {version:1,devices};
}
export function recordAttempt(device,course,skill,correct,now=Date.now()){
 if(!COURSES.includes(course)||!SKILLS.includes(skill))return device;
 const mastery=object(device.mastery),courseData=object(mastery[course]),old=object(courseData[skill]);
 const revision=device.revision+1;
 const recent=[...(Array.isArray(old.recent)?old.recent:[]),{at:now,seq:revision,ok:correct?1:0}].slice(-30);
 return {...device,revision,mastery:{...mastery,[course]:{...courseData,[skill]:{attempts:(old.attempts||0)+1,correct:(old.correct||0)+(correct?1:0),recent,lastPracticed:now}}}};
}
export function aggregateMastery(profile,course){
 const out={};
 for(const [id,device] of Object.entries(object(profile?.devices))){
   for(const [skill,row] of Object.entries(object(device.mastery?.[course]))){
     if(!SKILLS.includes(skill))continue;
     const acc=out[skill]||(out[skill]={attempts:0,correct:0,events:[],lastPracticed:0});
     acc.attempts+=Number(row.attempts)||0;acc.correct+=Number(row.correct)||0;
     acc.lastPracticed=Math.max(acc.lastPracticed,Number(row.lastPracticed)||0);
     for(const event of (Array.isArray(row.recent)?row.recent:[]))if(event&&(event.ok===0||event.ok===1))acc.events.push({...event,id});
   }
 }
 for(const row of Object.values(out)){
   row.events.sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id)||a.seq-b.seq);
   row.recent=row.events.slice(-30).map(x=>x.ok);delete row.events;
 }
 return out;
}
export function putReview(device,course,unit,review){
 if(!COURSES.includes(course)||!/^[a-zA-Z0-9_-]{1,64}$/.test(String(unit)))return device;
 return {...device,revision:device.revision+1,reviews:{...object(device.reviews),[course]:{...object(device.reviews?.[course]),[String(unit)]:review}}};
}
export function readReview(profile,course,unit){
 let newest=null,source='';
 for(const [id,d] of Object.entries(object(profile?.devices))){const r=d.reviews?.[course]?.[String(unit)];if(r&&(!newest||r.completedAt>newest.completedAt||(r.completedAt===newest.completedAt&&id>source))){newest=r;source=id;}}
 return newest;
}
export function putVocabulary(device,code,row,now=Date.now()){
 if(!/^[HG]\d{1,6}$/.test(code))return device;
 return {...device,revision:device.revision+1,vocabulary:{...object(device.vocabulary),[code]:{at:now,deleted:!row,...(row?{row}: {})}}};
}
export function aggregateVocabulary(profile){
 const latest={};
 for(const [id,d] of Object.entries(object(profile?.devices))){for(const [code,entry] of Object.entries(object(d.vocabulary))){
   const old=latest[code];if(!old||entry.at>old.at||(entry.at===old.at&&id>old.id))latest[code]={...entry,id};
 }}
 return Object.values(latest).filter(x=>!x.deleted&&x.row).sort((a,b)=>b.at-a.at).slice(0,300).map(x=>x.row);
}
export function makeReview(prior,accuracy,now=Date.now()){
 const level=accuracy>=90?Math.min(5,(prior?.level||0)+1):accuracy>=80?Math.max(1,prior?.level||0):0;
 return {level,accuracy,reviewAt:now+[1,1,3,7,14,30][level]*86400000,completedAt:now};
}
