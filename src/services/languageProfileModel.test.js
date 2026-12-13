import {emptyDevice,mergeProfiles,recordAttempt,aggregateMastery,putVocabulary,aggregateVocabulary,putReview,readReview,makeReview} from './languageProfileModel';
test('merges device revisions without counting repeated uploads',()=>{
 const a=recordAttempt(emptyDevice(),'greekI','grammar',true,1);
 const b=recordAttempt(emptyDevice(),'greekI','grammar',false,2);
 let profile=mergeProfiles({devices:{a}},{devices:{b}});
 profile=mergeProfiles(profile,{devices:{a}});
 expect(aggregateMastery(profile,'greekI').grammar).toMatchObject({attempts:2,correct:1,recent:[1,0]});
 const newer=recordAttempt(a,'greekI','grammar',true,3);
 profile=mergeProfiles(mergeProfiles(profile,{devices:{a:newer}}),{devices:{a}});
 expect(aggregateMastery(profile,'greekI').grammar.attempts).toBe(3);
});
test('keeps latest 30 first attempts across devices',()=>{
 let a=emptyDevice(),b=emptyDevice();
 for(let i=0;i<40;i++){if(i%2)a=recordAttempt(a,'greekI','reading',true,i);else b=recordAttempt(b,'greekI','reading',false,i);}
 const result=aggregateMastery({devices:{a,b}},'greekI').reading;
 expect(result.attempts).toBe(40);expect(result.recent).toHaveLength(30);expect(result.correct).toBe(20);
});
test('newer deletion and review win over older device records',()=>{
 let a=putVocabulary(emptyDevice(),'G3056',{code:'G3056',lemma:'λόγος'},1);
 let b=putVocabulary(emptyDevice(),'G3056',null,2);
 a=putReview(a,'greekI','01',makeReview(null,100,1));
 b=putReview(b,'greekI','01',makeReview(null,70,2));
 const profile=mergeProfiles({devices:{a}},{devices:{b}});
 expect(aggregateVocabulary(profile)).toEqual([]);
 expect(readReview(profile,'greekI','01').accuracy).toBe(70);
});
