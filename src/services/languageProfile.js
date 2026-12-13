import {useEffect,useState} from 'react';
import {doc,onSnapshot,runTransaction} from 'firebase/firestore';
import {auth,db} from './firebase';
import {COURSES,SKILLS,emptyProfile,emptyDevice,mergeProfiles,recordAttempt,aggregateMastery,putReview,readReview,putVocabulary,aggregateVocabulary,makeReview} from './languageProfileModel';

const localKey=uid=>'language-cloud-v1:'+JSON.stringify(uid||'guest');
const cache=new Map(),listeners=new Map(),sessions=new Map();
const account=uid=>uid||'guest';
const safeRead=key=>{try{return JSON.parse(localStorage.getItem(key)||'null');}catch{return null;}};
const identifier=()=>(typeof window!=='undefined'&&window.crypto?.randomUUID?.())||'device-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
const notify=uid=>{for(const fn of listeners.get(account(uid))||[])fn();};
function persist(uid,state){cache.set(account(uid),state);try{localStorage.setItem(localKey(uid),JSON.stringify({id:state.id,profile:state.profile,ack:state.ack}));state.durable=true;}catch{state.durable=false;}return state;}
function migrate(uid){
 const owner=account(uid),id=identifier();let device=emptyDevice();
 for(const course of COURSES){
   const legacy=safeRead('language-mastery-v1:'+JSON.stringify([owner,course]))||{};
   const skills={};
   for(const skill of SKILLS){const row=legacy[skill];if(!row||!(row.attempts>0))continue;
     const recent=(Array.isArray(row.recent)?row.recent:[]).slice(-30),at=Number(row.lastPracticed)||0;
     skills[skill]={attempts:Number(row.attempts)||0,correct:Number(row.correct)||0,lastPracticed:at,recent:recent.map((ok,i)=>({ok:ok?1:0,at:at-recent.length+i+1,seq:i}))};
   }
   if(Object.keys(skills).length)device.mastery[course]=skills;
 }
 // Import only records explicitly owned by this account; guest progress is not silently reassigned.
 try{for(let i=0;i<localStorage.length;i++){
   const key=localStorage.key(i);if(!key?.startsWith('language-practice-v2:'))continue;
   const [ownerId,course,unit]=JSON.parse(key.slice('language-practice-v2:'.length));
   if(ownerId!==owner||!COURSES.includes(course))continue;
   const row=safeRead(key);if(row&&Number.isFinite(row.completedAt)&&Number.isFinite(row.reviewAt))device=putReview(device,course,unit,row);
 }}catch{}
 const legacyVocabulary=safeRead('language-vocabulary-v1:'+JSON.stringify(owner));
 for(const row of (Array.isArray(legacyVocabulary)?legacyVocabulary:[])){
   if(row&&/^[HG]\d{1,6}$/.test(row.code)&&row.lemma&&row.definition)device=putVocabulary(device,row.code,row,Number(row.savedAt)||0);
 }
 if(Object.keys(device.mastery).length&&device.revision===0)device.revision=1;
 return {id,profile:{version:1,devices:{[id]:device}},ack:0,status:uid?'Connecting':'On this device',durable:true};
}
function stateFor(uid){
 const owner=account(uid),stored=safeRead(localKey(uid)),existing=cache.get(owner);
 if(existing){
   if(stored?.id===existing.id){existing.profile=mergeProfiles(existing.profile,stored.profile);existing.ack=Math.max(existing.ack,stored.ack||0);}
   return existing;
 }
 const state=stored?.id&&stored.profile?.devices?.[stored.id]?{...stored,status:uid?'Connecting':'On this device',durable:true}:migrate(uid);
 return persist(uid,state);
}
function status(uid,label){const state=stateFor(uid);if(state.status!==label){state.status=label;notify(uid);}}
function own(state){return state.profile.devices[state.id]||emptyDevice();}
function pending(state){return own(state).revision>state.ack;}
function mutate(uid,fn){
 const s=stateFor(uid),device=fn(own(s),s.profile);
 if(device===own(s))return false;
 s.profile=mergeProfiles(s.profile,{devices:{[s.id]:device}});persist(uid,s);s.status=uid?'Sync pending':'On this device';notify(uid);
 sessions.get(account(uid))?.schedule();
 return s.durable;
}
export function profileMastery(uid,course){return aggregateMastery(stateFor(uid).profile,course);}
export function profileReview(uid,course,unit){return readReview(stateFor(uid).profile,course,unit);}
export function profileVocabulary(uid){return aggregateVocabulary(stateFor(uid).profile);}
export function saveProfileAttempt(uid,course,skill,correct){return mutate(uid,d=>recordAttempt(d,course,skill,correct));}
export function saveProfileReview(uid,course,unit,accuracy){return mutate(uid,(d,p)=>putReview(d,course,unit,makeReview(readReview(p,course,unit),accuracy)));}
export function saveProfileVocabulary(uid,row){return mutate(uid,d=>putVocabulary(d,row.code,row));}
export function deleteProfileVocabulary(uid,code){return mutate(uid,d=>putVocabulary(d,code,null));}
export function startLanguageProfileSync(uid){
 if(!uid)return ()=>{};
 const owner=account(uid);
 if(sessions.has(owner))return ()=>{};
 const ref=doc(db,'userProgress',uid);let stopped=false,busy=false,timer=null,listenTimer=null,unsubscribe=null,loaded=false;
 const schedule=(delay=1200)=>{if(stopped)return;clearTimeout(timer);timer=setTimeout(flush,delay);};
 const flush=async()=>{
   if(stopped||busy||auth.currentUser?.uid!==uid)return;
   const s=stateFor(uid);
   if(!pending(s))return;
   if(typeof navigator!=='undefined'&&!navigator.onLine){status(uid,'Offline · sync pending');return;}
   busy=true;status(uid,'Syncing');
   const id=s.id,device=own(s);
   try{
     const remote=await runTransaction(db,async tx=>{
       if(stopped||auth.currentUser?.uid!==uid)throw Error('Account session changed');
       const snap=await tx.get(ref);
       if(stopped||auth.currentUser?.uid!==uid)throw Error('Account session changed');
       if(!snap.exists())throw Error('User progress not initialized');
       const old=snap.data().languageLearningProfile||emptyProfile();
       const next=mergeProfiles(old,{devices:{[id]:device}});
       if(!old.devices?.[id]||old.devices[id].revision<device.revision)tx.update(ref,{languageLearningProfile:next});
       return next;
     });
     const current=stateFor(uid);current.profile=mergeProfiles(current.profile,remote);current.ack=Math.max(current.ack,remote.devices?.[id]?.revision||0);persist(uid,current);
     if(!stopped){status(uid,pending(current)?'Sync pending':'Cloud synced');notify(uid);if(pending(current))schedule(100);}
   }catch(e){if(!stopped){status(uid,'Sync unavailable · retrying');schedule(15000);}}
   finally{busy=false;}
 };
 sessions.set(owner,{schedule});
 const listen=()=>{
 if(stopped||auth.currentUser?.uid!==uid)return;
 clearTimeout(listenTimer);unsubscribe?.();
 unsubscribe=onSnapshot(ref,{includeMetadataChanges:true},snap=>{
   if(stopped||auth.currentUser?.uid!==uid)return;
   const s=stateFor(uid),remote=snap.data()?.languageLearningProfile;
   if(remote){s.profile=mergeProfiles(s.profile,remote);if(!snap.metadata.fromCache&&!snap.metadata.hasPendingWrites)s.ack=Math.max(s.ack,remote.devices?.[s.id]?.revision||0);persist(uid,s);}
   if(!snap.metadata.fromCache)loaded=true;
   status(uid,pending(s)?'Sync pending':!navigator.onLine?'Offline · saved on device':loaded?'Cloud synced':'Connecting');notify(uid);
   if(pending(s))schedule();
 },()=>{if(!stopped){status(uid,'Sync unavailable · retrying');schedule(15000);listenTimer=setTimeout(listen,15000);}});
 };
 listen();
 const online=()=>{if(!stopped){status(uid,'Connecting');listen();schedule(0);}};
 const offline=()=>status(uid,'Offline · saved on device');
 const storage=e=>{if(e.key===localKey(uid)){stateFor(uid);notify(uid);schedule();}};
 const visibility=()=>{if(document.visibilityState==='visible')schedule(0);};
 window.addEventListener('online',online);window.addEventListener('offline',offline);window.addEventListener('storage',storage);document.addEventListener('visibilitychange',visibility);
 const retry=setInterval(()=>{if(pending(stateFor(uid)))schedule(0);},30000);
 schedule(0);
 return ()=>{stopped=true;clearTimeout(timer);clearTimeout(listenTimer);clearInterval(retry);unsubscribe?.();sessions.delete(owner);window.removeEventListener('online',online);window.removeEventListener('offline',offline);window.removeEventListener('storage',storage);document.removeEventListener('visibilitychange',visibility);};
}
export function useLanguageProfile(uid){
 const [,refresh]=useState(0);
 useEffect(()=>{const owner=account(uid),fn=()=>refresh(n=>n+1);if(!listeners.has(owner))listeners.set(owner,new Set());listeners.get(owner).add(fn);fn();return()=>{listeners.get(owner)?.delete(fn);};},[uid]);
 const s=stateFor(uid);
 return {status:s.durable?s.status:'Device storage unavailable · keep app open',pending:pending(s),signedIn:!!uid};
}
