import { personalVerseKey, recordPersonalReview, personalReviewDay } from './personalVerseReview';

import { passageKey, updatePassageProgress } from './passageStudy';
import { updateRecitationProgress } from './oralRecitation';
import {updateKnowledgeProgress,mergeKnowledgeProgress} from './biblicalKnowledgeMastery';
import {updateProphecyProgress,mergeProphecyProgress} from './prophecyMastery';

export const emptyBank = () => ({personalMemoryVerses:[],personalVerseGroups:[],personalVerseReviews:{},personalStudyPassages:[],personalPassageProgress:{},personalRecitationProgress:{},personalWorkspaceItems:[],personalProphecyProgress:{},personalKnowledgeProgress:{}});
export const bankData = source => ({
  personalMemoryVerses: Array.isArray(source?.personalMemoryVerses) ? source.personalMemoryVerses : [],
  personalVerseGroups: Array.isArray(source?.personalVerseGroups) ? source.personalVerseGroups : [],
  personalVerseReviews: source?.personalVerseReviews || {},
  personalStudyPassages: Array.isArray(source?.personalStudyPassages) ? source.personalStudyPassages : [],
  personalPassageProgress: source?.personalPassageProgress || {},
  personalRecitationProgress: source?.personalRecitationProgress || {},
  personalWorkspaceItems: Array.isArray(source?.personalWorkspaceItems)?source.personalWorkspaceItems:[],
  personalProphecyProgress:source?.personalProphecyProgress||{},
  personalKnowledgeProgress:source?.personalKnowledgeProgress||{}
});
const mapVerses = verses => new Map(verses.map(v=>[personalVerseKey(v),v]));
const mapGroups = groups => new Map(groups.map(g=>[g.id,g]));
export function diffPersonalBank(before,after) {
  const old = bankData(before), next = bankData(after), ops=[];
  const oldV=mapVerses(old.personalMemoryVerses), newV=mapVerses(next.personalMemoryVerses);
  const oldG=mapGroups(old.personalVerseGroups), newG=mapGroups(next.personalVerseGroups);
  newV.forEach((v,k)=>{if(!oldV.has(k))ops.push({kind:'addVerse',verse:v});});
  oldV.forEach((v,k)=>{if(!newV.has(k))ops.push({kind:'removeVerse',key:k});});
  newG.forEach((g,id)=>{
    const prev=oldG.get(id);
    if(!prev){ops.push({kind:'createGroup',group:{id,name:g.name,verseKeys:g.verseKeys||[]}});return;}
    if(prev.name!==g.name)ops.push({kind:'renameGroup',id,name:g.name});
    const prior=new Set(prev.verseKeys||[]), later=new Set(g.verseKeys||[]);
    later.forEach(key=>{if(!prior.has(key))ops.push({kind:'member',id,key,add:true});});
    prior.forEach(key=>{if(!later.has(key))ops.push({kind:'member',id,key,add:false});});
  });
  oldG.forEach((g,id)=>{if(!newG.has(id))ops.push({kind:'deleteGroup',id});});
  const oldP=new Map(old.personalStudyPassages.map(p=>[passageKey(p),p])), newP=new Map(next.personalStudyPassages.map(p=>[passageKey(p),p]));
  newP.forEach((p,id)=>{if(!oldP.has(id))ops.push({kind:'addPassage',passage:p});else if(oldP.get(id).name!==p.name)ops.push({kind:'renamePassage',id,name:p.name});});
  oldP.forEach((p,id)=>{if(!newP.has(id))ops.push({kind:'removePassage',id});});
  const oldW=new Map(old.personalWorkspaceItems.map(v=>[v.id,v])),newW=new Map(next.personalWorkspaceItems.map(v=>[v.id,v]));
  newW.forEach((v,id)=>{if(JSON.stringify(oldW.get(id))!==JSON.stringify(v))ops.push({kind:'workspaceUpsert',item:v});});
  oldW.forEach((v,id)=>{if(!newW.has(id))ops.push({kind:'workspaceRemove',id});});
  return ops;
}

function mergeLegacyReview(a,b) {
  if(!a)return b;
  if(!b)return a;
  const newest=(a.lastReviewAt||0)>=(b.lastReviewAt||0)?a:b;
  const dailyHistory={...a.dailyHistory};
  Object.entries(b.dailyHistory||{}).forEach(([day,row])=>{
    const prior=dailyHistory[day]||{};
    dailyHistory[day]=Object.fromEntries(['attempts','correct','scheduledAttempts','scheduledCorrect'].map(k=>[k,Math.max(prior[k]||0,row[k]||0)]));
  });
  return {...newest,attempts:Math.max(a.attempts||0,b.attempts||0),correct:Math.max(a.correct||0,b.correct||0),incorrect:Math.max(a.incorrect||0,b.incorrect||0),dailyHistory};
}
function addReview(progress,op) {
  const previous=progress[op.key];
  if(previous?.lastAttemptId===op.attemptId)return progress;
  // Delayed offline attempts still count, but cannot roll back a newer schedule.
  if(previous?.lastReviewAt>op.at) {
    const day=personalReviewDay(op.at), old=previous.dailyHistory?.[day]||{};
    return {...progress,[op.key]:{...previous,attempts:(previous.attempts||0)+1,correct:(previous.correct||0)+Number(op.correct),incorrect:(previous.incorrect||0)+Number(!op.correct),dailyHistory:{...previous.dailyHistory,[day]:{...old,attempts:(old.attempts||0)+1,correct:(old.correct||0)+Number(op.correct),scheduledAttempts:old.scheduledAttempts||0,scheduledCorrect:old.scheduledCorrect||0}}}};
  }
  return recordPersonalReview(progress,op.key,op.correct,op.attemptId,op.at);
}
export function applyBankOperations(source,ops) {
  const bank=bankData(source);
  let verses=mapVerses(bank.personalMemoryVerses), groups=mapGroups(bank.personalVerseGroups), reviews={...bank.personalVerseReviews};
  const passages=new Map(bank.personalStudyPassages.map(p=>[passageKey(p),p]));
  let passageProgress={...bank.personalPassageProgress};
  let recitationProgress={...bank.personalRecitationProgress};
  let prophecyProgress=bank.personalProphecyProgress,knowledgeProgress=bank.personalKnowledgeProgress;
  const workspace=new Map(bank.personalWorkspaceItems.map(v=>[v.id,v]));
  for(const op of ops) {
    switch(op.kind) {
      case 'addVerse': {const k=personalVerseKey(op.verse);if(!verses.has(k))verses.set(k,op.verse);break;}
      case 'removeVerse': verses.delete(op.key);groups.forEach((g,id)=>groups.set(id,{...g,verseKeys:(g.verseKeys||[]).filter(k=>k!==op.key)}));break;
      case 'createGroup': if(!groups.has(op.group.id))groups.set(op.group.id,{...op.group,verseKeys:(op.group.verseKeys||[]).filter(k=>verses.has(k))});break;
      case 'renameGroup': if(groups.has(op.id))groups.set(op.id,{...groups.get(op.id),name:op.name});break;
      case 'deleteGroup': groups.delete(op.id);break;
      case 'member': if(groups.has(op.id)){const g=groups.get(op.id), keys=new Set(g.verseKeys||[]);if(op.add&&verses.has(op.key))keys.add(op.key);else if(!op.add)keys.delete(op.key);groups.set(op.id,{...g,verseKeys:[...keys]});}break;
      case 'review': reviews=addReview(reviews,op);break;
      case 'addPassage': {const id=passageKey(op.passage);if(!passages.has(id))passages.set(id,op.passage);break;}
      case 'renamePassage': if(passages.has(op.id))passages.set(op.id,{...passages.get(op.id),name:op.name});break;
      case 'removePassage': passages.delete(op.id);delete passageProgress[op.id];break;
      case 'workspaceUpsert': {const old=workspace.get(op.item.id);if(!old||(op.item.updatedAt||0)>=(old.updatedAt||0))workspace.set(op.item.id,op.item);break;}
      case 'workspaceRemove': workspace.delete(op.id);break;
      case 'knowledgeReview': knowledgeProgress=updateKnowledgeProgress(knowledgeProgress,op);break;
      case 'prophecyReview': prophecyProgress=updateProphecyProgress(prophecyProgress,op);break;
      case 'recitationReview': recitationProgress=updateRecitationProgress(recitationProgress,op);break;
      case 'passageReview': if(passages.has(op.id))passageProgress=updatePassageProgress(passageProgress,op);break;
      case 'import': {
        const legacy=bankData(op.bank);
        prophecyProgress=mergeProphecyProgress(prophecyProgress,legacy.personalProphecyProgress);
        knowledgeProgress=mergeKnowledgeProgress(knowledgeProgress,legacy.personalKnowledgeProgress);
        legacy.personalWorkspaceItems.forEach(v=>{if(!workspace.has(v.id))workspace.set(v.id,v);});
        Object.entries(legacy.personalRecitationProgress).forEach(([id,modes])=>{const merged={...recitationProgress[id]};Object.entries(modes).forEach(([mode,v])=>{const prior=merged[mode];merged[mode]=prior?{...((prior.lastAt||0)>=(v.lastAt||0)?prior:v),attempts:Math.max(prior.attempts||0,v.attempts||0),best:Math.max(prior.best||0,v.best||0)}:v;});recitationProgress[id]=merged;});
        legacy.personalMemoryVerses.forEach(v=>{const k=personalVerseKey(v);if(!verses.has(k))verses.set(k,v);});
        legacy.personalVerseGroups.forEach(g=>{if(!groups.has(g.id))groups.set(g.id,{...g,verseKeys:(g.verseKeys||[]).filter(k=>verses.has(k))});});
        Object.entries(legacy.personalVerseReviews).forEach(([k,v])=>{reviews[k]=mergeLegacyReview(reviews[k],v);});
        legacy.personalStudyPassages.forEach(p=>{const id=passageKey(p);if(!passages.has(id))passages.set(id,p);});
        Object.entries(legacy.personalPassageProgress).forEach(([id,v])=>{if(!passages.has(id))return;const prior=passageProgress[id];if(!prior){passageProgress[id]=v;return;}const stages={...prior.stages};Object.entries(v.stages||{}).forEach(([k,n])=>{stages[k]=Math.max(stages[k]||0,n);});const newest=(prior.lastReviewAt||0)>=(v.lastReviewAt||0)?prior:v;passageProgress[id]={...newest,stages,attempts:Math.max(prior.attempts||0,v.attempts||0),correct:Math.max(prior.correct||0,v.correct||0)};});break;
      }
      default: break;
    }
  }
  return {personalMemoryVerses:[...verses.values()],personalVerseGroups:[...groups.values()],personalVerseReviews:reviews,personalStudyPassages:[...passages.values()],personalPassageProgress:passageProgress,personalRecitationProgress:recitationProgress,personalWorkspaceItems:[...workspace.values()],personalProphecyProgress:prophecyProgress,personalKnowledgeProgress:knowledgeProgress};
}
export function mergeBankBatch(remote,device,ops) {
  const current=remote||{};
  const last=current.ack?.[device]||0;
  const unseen=ops.filter(op=>op.seq>last).sort((a,b)=>a.seq-b.seq);
  if(!unseen.length)return current;
  return {...applyBankOperations(current,unseen),revision:(current.revision||0)+1,ack:{...current.ack,[device]:unseen[unseen.length-1].seq}};
}
