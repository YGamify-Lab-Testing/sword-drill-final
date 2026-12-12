import { countStreak, mergeStreakData, streakFromHistory, longestStreak } from './streakDays';
const now = new Date(2026, 11, 12, 12);
test('legacy boolean records and yesterday grace', () => {
  expect(countStreak({'2026-12-11':true,'2026-12-10':true},now)).toBe(2);
});
test('a stale false day cannot erase a correct day', () => {
  expect(countStreak(mergeStreakData({'2026-12-12':true},{'2026-12-12':{marked:false}}),now)).toBe(1);
});
test('incorrect answers, duplicate answers and missed days', () => {
  expect(countStreak({'2026-12-12':false},now)).toBe(0);
  expect(countStreak({'2026-12-10':true},now)).toBe(0);
  expect(countStreak(streakFromHistory([{correct:true,dateKey:'2026-12-12'},{correct:true,dateKey:'2026-12-12'}]),now)).toBe(1);
});
test('Firestore timestamps and longest streak', () => {
  expect(countStreak(streakFromHistory([{correct:true,timestamp:{seconds:now.getTime()/1000}}]),now)).toBe(1);
  expect(longestStreak({'2026-12-12':true,'2026-12-11':true,'2026-12-09':true})).toBe(2);
});
