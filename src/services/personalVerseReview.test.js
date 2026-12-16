import { personalVerseKey, recordPersonalReview, getPersonalReviewStats, choosePersonalReviewVerse, getDailyReviewQueue, getPersonalMasteryAnalytics } from './personalVerseReview';

const DAY = 86400000;
const start = 1700000000000;
const a = {book:'John', chapter:1, verse:1, translation:'ESV', reference:'John 1:1'};
const b = {...a, translation:'KJV'};
const key = personalVerseKey(a);

test('early correct practice cannot accelerate mastery; spaced successes can', () => {
  let progress = recordPersonalReview({}, key, true, 'a', start);
  expect(progress[key]).toMatchObject({stage:1, nextReviewAt:start+DAY});
  progress = recordPersonalReview(progress, key, true, 'b', start+1000);
  expect(progress[key]).toMatchObject({stage:1, attempts:2, nextReviewAt:start+DAY});
  progress = recordPersonalReview(progress, key, true, 'c', start+DAY);
  expect(progress[key].stage).toBe(2);
  progress = recordPersonalReview(progress, key, true, 'd', start+4*DAY);
  expect(getPersonalReviewStats([a,b], progress, start+4*DAY)).toMatchObject({mastered:1,total:2,percent:50,due:1});
});

test('incorrect recall resets the schedule and duplicate submission does not count twice', () => {
  let progress = recordPersonalReview({}, key, false, 'a', start);
  expect(progress[key]).toMatchObject({stage:0, nextReviewAt:start+600000, incorrect:1});
  expect(recordPersonalReview(progress,key,false,'a',start+1)).toBe(progress);
  expect(getPersonalReviewStats([a],progress,start)).toMatchObject({weak:1,due:0,accuracy:0});
});

test('weak due verses precede new verses, and selection never leaves supplied group', () => {
  const progress = recordPersonalReview({},key,false,'a',start);
  expect(choosePersonalReviewVerse([a,b],progress,start+600000,()=>0)).toEqual(a);
  expect(choosePersonalReviewVerse([b],progress,start+600000,()=>0)).toEqual(b);
  expect(choosePersonalReviewVerse([],progress,start)).toBeNull();
});


test('daily queue deduplicates shared verses, includes translations independently, and never includes future reviews', () => {
  const x = {...a,text:'First'};
  const y = {...b,text:'Second'};
  const later = recordPersonalReview({},personalVerseKey(x),true,'x',start);
  expect(getDailyReviewQueue([x,x,y],later,start)).toMatchObject({due:1,cleared:1,reviewedToday:1,percent:50,dueVerses:[y]});
  expect(getDailyReviewQueue([x,x,y],later,start+DAY).dueVerses).toHaveLength(2);
});

test('missed scriptures return after ten minutes and weak due scriptures take priority', () => {
  const x = {...a,text:'First'};
  const y = {...b,text:'Second'};
  const miss = recordPersonalReview({},personalVerseKey(y),false,'y',start);
  expect(getDailyReviewQueue([x,y],miss,start).dueVerses).toEqual([x]);
  const retry = getDailyReviewQueue([x,y],miss,start+600000);
  expect(retry.dueVerses).toEqual([y,x]);
  expect(retry.weakDue).toBe(1);
  expect(retry.cleared).toBe(0);
});


test('analytics records real review days, retains streak through yesterday, and separates scheduled recall', () => {
  const t = new Date(2026,11,10,12).getTime();
  let p = recordPersonalReview({}, key, true, 'first', t);
  p = recordPersonalReview(p,key,true,'early',t+1000);
  p = recordPersonalReview(p,key,false,'due',t+DAY);
  const result = getPersonalMasteryAnalytics([a,a,b],p,t+2*DAY,7);
  expect(result).toMatchObject({currentStreak:2,bestStreak:2,activeDays:2,accuracy:67,retention:0,totals:{attempts:3,correct:2,scheduledAttempts:1,scheduledCorrect:0}});
  expect(result.stats.total).toBe(2);
  expect(result.trend[6].retention).toBeNull();
  expect(getPersonalMasteryAnalytics([a],p,t+3*DAY).currentStreak).toBe(0);
});

test('legacy totals are preserved without inventing historical chart data', () => {
  const p = {[key]:{stage:5,attempts:8,correct:7,incorrect:1,lastReviewAt:start}};
  const result = getPersonalMasteryAnalytics([a,b],p,start,7);
  expect(result.stats).toMatchObject({attempts:8,accuracy:88,mastered:1});
  expect(result).toMatchObject({longTerm:1,retention:null,accuracy:null,activeDays:1});
  expect(result.totals.attempts).toBe(0);
  expect(result.strongest.book).toBe('John');
});
