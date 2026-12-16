import {useState,useEffect,useRef,useCallback,useMemo} from 'react';
import {doc,onSnapshot,runTransaction} from 'firebase/firestore';
import {db,auth} from './firebase';
import {bankData,emptyBank,diffPersonalBank,applyBankOperations,mergeBankBatch} from './personalBankMerge';
const PREFIX='sd.personalBank.v1.';
const LEGACY=PREFIX+'legacy';
const read=key=>{try{return JSON.parse(window.localStorage.getItem(key)||'null');}catch(e){return null;}};
const write=(key,value)=>{try{window.localStorage.setItem(key,JSON.stringify(value));return true;}catch(e){return false;}};
const deviceId=()=>window.crypto?.randomUUID?.() || ('device-'+Date.now()+'-'+Math.random().toString(36).slice(2));
const hasBank=bank=>Boolean(bank?.personalMemoryVerses?.length||bank?.personalVerseGroups?.length||bank?.personalStudyPassages?.length||bank?.personalWorkspaceItems?.length||bank?.personalProphecyProgress?.recentIds?.length||bank?.personalKnowledgeProgress?.recentIds?.length||bank?.personalKnowledgeProgress?.assessment?.history?.length||Object.keys(bank?.personalKnowledgeProgress?.items||{}).length||Object.keys(bank?.personalKnowledgeProgress?.exams||{}).length||Object.keys(bank?.personalRecitationProgress||{}).length||Object.keys(bank?.personalVerseReviews||{}).length);
const newRecord=()=>({device:deviceId(),seq:0,base:{...emptyBank(),revision:0,ack:{}},pending:[],imported:false});
const load=scope=>read(PREFIX+scope)||newRecord();
const visible=record=>applyBankOperations(record.base,record.pending);
const snapshotBank=data=>data?.personalBankSync || {...bankData(data),revision:0,ack:{}};

export function usePersonalBankSync(uid) {
  const scope=uid?'account:'+uid:'guest';
  const [view,setView]=useState(()=>({scope,record:load(scope)}));
  const ref=useRef(view);
  const [status,setStatus]=useState(uid?'connecting':'local');
  const [storageIssue,setStorageIssue]=useState(false);
  const [legacy,setLegacy]=useState(()=>{
    const saved=read(LEGACY);
    if(saved)return saved;
    const bank=bankData(read('swordDrillProgress'));
    if(hasBank(bank))write(LEGACY,bank);
    return bank;
  });
  const commit=useCallback((nextScope,record)=>{
    if(ref.current.scope!==nextScope)return false;
    ref.current={scope:nextScope,record};
    const ok=write(PREFIX+nextScope,record);
    setStorageIssue(!ok);
    setView(ref.current);
    return ok;
  },[]);
  const enqueue=useCallback((ops,expectedScope,imported=false)=>{
    const current=ref.current;
    if(current.scope!==expectedScope||!ops.length)return false;
    let seq=current.record.seq;
    const stamped=ops.map(op=>({...op,seq:++seq}));
    const record={...current.record,seq,imported:imported||current.record.imported};
    if(expectedScope==='guest'){
      record.base={...applyBankOperations(record.base,stamped),revision:0,ack:{}};
      record.pending=[];
    }else record.pending=[...record.pending,...stamped];
    const ok=commit(expectedScope,record);
    if(expectedScope!=='guest')setStatus('pending');
    return ok;
  },[commit]);
  useEffect(()=>{
    if(ref.current.scope!==scope) {
      const record=load(scope);
      ref.current={scope,record};
      setView(ref.current);
      setStorageIssue(false);
    }
    if(!uid){setStatus('local');return undefined;}
    setStatus('connecting');
    const target=doc(db,'userProgress',uid);
    let stopped=false,busy=false,serverSeen=false;
    const isCurrent=()=>!stopped&&ref.current.scope===scope&&auth.currentUser?.uid===uid;
    const accept=remote=>{
      if(!isCurrent())return;
      const rec=ref.current.record;
      if((remote.revision||0)<(rec.base.revision||0))return;
      const ack=remote.ack?.[rec.device]||0;
      const pending=rec.pending.filter(op=>op.seq>ack);
      const next={...rec,base:remote,pending,seq:Math.max(rec.seq,ack)};
      if(JSON.stringify(next)!==JSON.stringify(rec))commit(scope,next);
      setStatus(pending.length?'pending':'synced');
    };
    const flush=async()=>{
      if(!isCurrent()||busy)return;
      const rec=ref.current.record;
      if(!rec.pending.length)return;
      if(window.navigator.onLine===false){setStatus('offline');return;}
      busy=true;setStatus('syncing');
      try{
        const remote=await runTransaction(db,async tx=>{
          const snap=await tx.get(target);
          if(!snap.exists())throw new Error('Account progress document unavailable');
          const before=snapshotBank(snap.data());
          const after=mergeBankBatch(before,rec.device,rec.pending);
          if(after!==before)tx.update(target,{personalBankSync:after});
          return after;
        });
        if(isCurrent()){serverSeen=true;accept(remote);}
      }catch(e){if(isCurrent()){setStatus(window.navigator.onLine===false?'offline':'error');}}
      finally{busy=false;}
    };
    const unsubscribe=onSnapshot(target,{includeMetadataChanges:true},snap=>{
      if(!isCurrent()||snap.metadata.fromCache||snap.metadata.hasPendingWrites)return;
      if(!snap.exists()){setStatus('error');return;}
      serverSeen=true;accept(snapshotBank(snap.data()));flush();
    },()=>{if(isCurrent())setStatus('error');});
    const retry=()=>{if(isCurrent()){if(window.navigator.onLine===false)setStatus('offline');else if(ref.current.record.pending.length)flush();else if(!serverSeen)setStatus('connecting');}};
    const offline=()=>{if(isCurrent())setStatus('offline');};
    const timer=window.setInterval(retry,2500);
    window.addEventListener('online',retry);window.addEventListener('offline',offline);window.addEventListener('focus',retry);
    retry();
    return()=>{stopped=true;unsubscribe();window.clearInterval(timer);window.removeEventListener('online',retry);window.removeEventListener('offline',offline);window.removeEventListener('focus',retry);};
  },[scope,uid,commit]);
  const record=view.scope===scope?view.record:newRecord();
  const bank=useMemo(()=>visible(record),[record]);
  const updateBank=useCallback((before,after,expectedScope)=>enqueue(diffPersonalBank(before,after),expectedScope),[enqueue]);
  const recordReview=useCallback((key,correct,attemptId,at,expectedScope)=>{
    const current=ref.current;
    if(current.scope!==expectedScope||!key)return;
    if(visible(current.record).personalVerseReviews[key]?.lastAttemptId===attemptId)return;
    enqueue([{kind:'review',key,correct,attemptId,at}],expectedScope);
  },[enqueue]);
  const recordPassageReview=useCallback((op,expectedScope)=>{
    if(ref.current.scope!==expectedScope)return;
    const bank=visible(ref.current.record);
    if(bank.personalPassageProgress[op.id]?.lastAttemptId===op.attemptId)return;
    enqueue([{...op,kind:'passageReview'}],expectedScope);
  },[enqueue]);
  const recordRecitation=useCallback((op,expectedScope)=>{
    if(ref.current.scope!==expectedScope)return false;
    return enqueue([{...op,kind:'recitationReview'}],expectedScope);
  },[enqueue]);
  const recordProphecy=useCallback((op,expectedScope)=>{
    if(ref.current.scope!==expectedScope)return false;
    const p=visible(ref.current.record).personalProphecyProgress;
    if(p.recentIds?.includes(op.attemptId))return true;
    return enqueue([{...op,kind:'prophecyReview'}],expectedScope);
  },[enqueue]);
  const recordKnowledge=useCallback((op,expectedScope)=>{
    if(ref.current.scope!==expectedScope)return false;
    if(visible(ref.current.record).personalKnowledgeProgress.recentIds?.includes(op.attemptId))return true;
    return enqueue([{...op,kind:'knowledgeReview'}],expectedScope);
  },[enqueue]);
  const guest=uid?visible(load('guest')):emptyBank();
  const importBank=applyBankOperations(guest,[{kind:'import',bank:legacy}]);
  const canImport=!record.imported&&hasBank(importBank);
  const importLocal=()=>{
    if(!canImport||!window.confirm('Import saved scriptures and review history from this device into '+(uid?'your signed-in account':'your local bank')+'?'))return;
    if(enqueue([{kind:'import',bank:importBank}],scope,true)&&hasBank(legacy)){
      write(LEGACY,emptyBank());setLegacy(emptyBank());
    }
  };
  return {bank,scope,status:view.scope===scope?status:'connecting',storageIssue,canImport,importLocal,updateBank,recordReview,recordPassageReview,recordRecitation,recordProphecy,recordKnowledge};
}
