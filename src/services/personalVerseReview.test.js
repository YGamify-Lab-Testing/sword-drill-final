import { personalVerseKey, recordPersonalReview, getPersonalReviewStats, choosePersonalReviewVerse } from './personalVerseReview';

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
