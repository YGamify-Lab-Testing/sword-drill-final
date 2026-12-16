import {gradeRecitation,updateRecitationProgress} from './oralRecitation';
test('ignores punctuation and capitalization, not word changes',()=>{
 expect(gradeRecitation('The LORD is my shepherd; I shall not want.','the Lord is my shepherd i shall not want')).toMatchObject({accuracy:100,correct:9});
 expect(gradeRecitation('The LORD is my shepherd','The Lord is my keeper')).toMatchObject({accuracy:80,substituted:1});
});
test('counts omissions and extra words independently',()=>{
 expect(gradeRecitation('one two three four','one three four')).toMatchObject({accuracy:75,omitted:1});
 expect(gradeRecitation('one two three four','one two extra three four')).toMatchObject({accuracy:75,extra:1});
 expect(gradeRecitation('one two three four','one three two four').possibleMisplaced).toBeGreaterThan(0);
});
test('empty transcript is zero, extra words cannot yield negative score, huge inputs are rejected',()=>{
 expect(gradeRecitation('one two','')).toMatchObject({accuracy:0,omitted:2});
 expect(gradeRecitation('one','one two three')).toMatchObject({accuracy:0});
 expect(gradeRecitation('x '.repeat(2501),'x')).toBeNull();
});
test('confirmed scores are separate by mode; replay and older completion cannot roll back latest score',()=>{
 const op={id:'verse:john',mode:'master',accuracy:90,at:100,attemptId:'a'};
 const p=updateRecitationProgress({},op);
 expect(updateRecitationProgress(p,op)).toBe(p);
 const q=updateRecitationProgress(p,{...op,accuracy:100,at:50,attemptId:'b'});
 expect(q[op.id].master).toMatchObject({attempts:2,best:100,last:90,lastAt:100});
 const r=updateRecitationProgress(q,{...op,mode:'guided',accuracy:100,attemptId:'c'});
 expect(r[op.id].guided.best).toBe(100);
 expect(r[op.id].master.last).toBe(90);
});
