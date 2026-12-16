import {makeStudyPassage,passageKey,studyChunks,recallMatches,makeBlanks,updatePassageProgress,passageStats} from './passageStudy';
import {emptyBank,mergeBankBatch} from './personalBankMerge';
const verses=Array.from({length:9},(_,i)=>({verse:i+1,text:'This is verse '+(i+1)}));
const args={book:'John',chapter:1,translation:'ESV',verses,start:1,end:9};
test('complete chapters chunk in order and invalid gaps are rejected',()=>{
 const p=makeStudyPassage(args);
 expect(studyChunks(p).map(c=>c.length)).toEqual([4,4,1]);
 expect(makeStudyPassage({...args,verses:verses.filter(v=>v.verse!==4)})).toBeNull();
 expect(makeStudyPassage({...args,start:9,end:1})).toBeNull();
});
test('recall ignores case and punctuation but not missing or rearranged words',()=>{
 expect(recallMatches('In the beginning!','in the beginning')).toBe(true);
 expect(recallMatches('the beginning in','In the beginning')).toBe(false);
 expect(makeBlanks('In the beginning was the Word').some(w=>w.hidden)).toBe(true);
});
test('progress advances on success, not a missed answer, and does not replay',()=>{
 const p=makeStudyPassage(args),id=passageKey(p);
 const op={id,chunk:0,stage:0,correct:true,at:100,attemptId:'a'};
 const first=updatePassageProgress({},op);
 expect(passageStats(p,first).done).toBe(1);
 expect(updatePassageProgress(first,op)).toBe(first);
 expect(passageStats(p,updatePassageProgress(first,{...op,stage:1,correct:false,attemptId:'b'})).done).toBe(1);
});
test('cloud merge keeps concurrent chunk completions and removes deleted passages',()=>{
 const p=makeStudyPassage(args),id=passageKey(p);
 let bank=mergeBankBatch(emptyBank(),'device-a',[{kind:'addPassage',passage:p,seq:1}]);
 bank=mergeBankBatch(bank,'device-a',[{kind:'passageReview',id,chunk:0,stage:0,correct:true,at:100,attemptId:'a',seq:2}]);
 bank=mergeBankBatch(bank,'device-b',[{kind:'passageReview',id,chunk:1,stage:0,correct:true,at:101,attemptId:'b',seq:1}]);
 expect(passageStats(p,bank.personalPassageProgress).done).toBe(2);
 bank=mergeBankBatch(bank,'device-a',[{kind:'removePassage',id,seq:3}]);
 expect(bank.personalStudyPassages).toEqual([]);
 expect(bank.personalPassageProgress[id]).toBe(undefined);
});
