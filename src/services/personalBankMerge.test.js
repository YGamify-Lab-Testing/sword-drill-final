import {emptyBank,diffPersonalBank,applyBankOperations,mergeBankBatch} from './personalBankMerge';
import {personalVerseKey} from './personalVerseReview';
const a={book:'John',chapter:1,verse:1,translation:'ESV',reference:'John 1:1',text:'Verse A'};
const b={book:'Romans',chapter:8,verse:28,translation:'ESV',reference:'Romans 8:28',text:'Verse B'};
const ka=personalVerseKey(a),kb=personalVerseKey(b);
const initial={...emptyBank(),personalMemoryVerses:[a,b],personalVerseGroups:[{id:'g',name:'Faith',verseKeys:[ka]}],revision:0,ack:{}};
test('separate device changes merge without replacing unrelated verses or groups',()=>{
  const rename=diffPersonalBank(initial,{...initial,personalVerseGroups:[{id:'g',name:'Hope',verseKeys:[ka]}]});
  const member=diffPersonalBank(initial,{...initial,personalVerseGroups:[{id:'g',name:'Faith',verseKeys:[ka,kb]}]});
  let result=mergeBankBatch(initial,'one',rename.map((op,i)=>({...op,seq:i+1})));
  result=mergeBankBatch(result,'two',member.map((op,i)=>({...op,seq:i+1})));
  expect(result.personalVerseGroups).toEqual([{id:'g',name:'Hope',verseKeys:[ka,kb]}]);
});
test('deletion survives stale membership and rename edits; removing a verse clears group membership',()=>{
  const removed=applyBankOperations(initial,[{kind:'deleteGroup',id:'g'},{kind:'renameGroup',id:'g',name:'Old'},{kind:'member',id:'g',key:kb,add:true}]);
  expect(removed.personalVerseGroups).toEqual([]);
  expect(removed.personalMemoryVerses).toEqual([a,b]);
  const v=applyBankOperations(initial,[{kind:'removeVerse',key:ka},{kind:'member',id:'g',key:ka,add:true}]);
  expect(v.personalVerseGroups[0].verseKeys).toEqual([]);
});
test('replayed transaction does not double count; delayed review keeps newer schedule',()=>{
  const op={kind:'review',key:ka,correct:true,attemptId:'one-1',at:2000000000000,seq:1};
  const first=mergeBankBatch(initial,'one',[op]);
  expect(mergeBankBatch(first,'one',[op])).toBe(first);
  const later=mergeBankBatch(first,'two',[{...op,correct:false,attemptId:'two-1',at:op.at-1000}]);
  expect(later.personalVerseReviews[ka]).toMatchObject({attempts:2,correct:1,incorrect:1,lastReviewAt:op.at,stage:1});
});
test('legacy import deduplicates existing verses and leaves unrelated cloud records intact',()=>{
  const result=applyBankOperations(initial,[{kind:'import',bank:{personalMemoryVerses:[a],personalVerseGroups:[{id:'other',name:'Christ',verseKeys:[ka]}]}}]);
  expect(result.personalMemoryVerses).toEqual([a,b]);
  expect(result.personalVerseGroups.length).toBe(2);
});
