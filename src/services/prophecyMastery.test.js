import {CHRISTOLOGICAL_PROPHECIES} from '../data/christologicalProphecies';
import {buildSession,masteryStats,answerCorrect,updateProphecyProgress} from './prophecyMastery';
import {emptyBank,mergeBankBatch} from './personalBankMerge';
const at=1000000,id=CHRISTOLOGICAL_PROPHECIES[0].id;
const op={type:'answer',id,skill:'match',correct:true,at,attemptId:'a'};
test('all quiz modes generate distinct options and valid answers',()=>{
 expect(masteryStats({},at).due).toBe(36);
 for(const mode of ['match','identify','evidence','exam','review']){
 const questions=buildSession(mode,{},'all',36,at);
 expect(questions.every(q=>q.options.includes(q.answer)&&new Set(q.options).size===4&&q.options.length===4)).toBe(true);
 }
 const q=buildSession('exam',{},'all',20,at);
 expect(new Set(q.map(x=>x.id)).size).toBe(20);
 expect(new Set(q.map(x=>x.skill)).size).toBe(3);
});
test('chronology requires exact broad-stage ordering',()=>{
 const q=buildSession('chronology',{},'all',10,at)[0];
 expect(answerCorrect(q,q.answer)).toBe(true);
 expect(answerCorrect(q,[...q.answer].reverse())).toBe(false);
});
test('schedule rejects duplicate and early advancement, handles delayed and wrong answers',()=>{
 const state=updateProphecyProgress({},op);
 expect(updateProphecyProgress(state,op)).toBe(state);
 expect(updateProphecyProgress(state,{...op,at:at+1,attemptId:'b'}).items[id].stage).toBe(1);
 expect(updateProphecyProgress(state,{...op,at:at-1,attemptId:'c',correct:false}).items[id].stage).toBe(1);
 expect(updateProphecyProgress(state,{...op,at:at+1,attemptId:'d',correct:false}).items[id].stage).toBe(0);
 expect(buildSession('review',state,'all',36,at).some(q=>q.id===id)).toBe(false);
});
test('mastery requires spaced stage and all three skills, exam scores persist',()=>{
 let state=updateProphecyProgress({},op);
 for(const skill of ['identify','evidence','match'])state=updateProphecyProgress(state,{...op,skill,at:state.items[id].nextAt,attemptId:'spaced-'+skill});
 expect(masteryStats(state,at).mastered).toBe(1);
 expect(updateProphecyProgress(state,{type:'exam',correct:16,total:20,at,attemptId:'exam'}).exam.best).toBe(80);
});
test('independent device operations merge and replay is idempotent',()=>{
 let b=mergeBankBatch(emptyBank(),'a',[{...op,kind:'prophecyReview',seq:1}]);
 b=mergeBankBatch(b,'b',[{...op,kind:'prophecyReview',attemptId:'other',skill:'identify',at:at+1,seq:1}]);
 expect(b.personalProphecyProgress.items[id].attempts).toBe(2);
 expect(mergeBankBatch(b,'a',[{...op,kind:'prophecyReview',seq:1}])).toBe(b);
});
