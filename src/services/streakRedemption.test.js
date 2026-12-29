import { reconcileRedemption, redeemStreak, getStreakRedemptionInfo, mergeRedemption, OFFER_WINDOW } from './streakRedemption.js';
import { dayKey, countStreak } from './streakDays.js';

const date = new Date(2026,11,28,12);
const makeDays = (length, endDaysAgo) => {
  const days = {};
  for (let i=0;i<length;i++) {
    const d = new Date(date);
    d.setDate(d.getDate()-endDaysAgo-i);
    days[dayKey(d)]={marked:true,quizzes:[]};
  }
  return days;
};
test('10-day streak lost on cold startup, even if saved count was overwritten',()=>{
  const days=makeDays(10,2);
  const state=reconcileRedemption({currentStreak:0},days,date);
  expect(state.lastKnownStreak).toBe(10);
  expect(state.currentStreak).toBe(0);
  expect(state.streakLostAt).toBe(date.getTime());
  expect(state.streakRedemptionGap).toBe('2026-12-27');
});
test('yesterday still qualifies; no false loss on first inactive day',()=>{
  const result=reconcileRedemption({currentStreak:10},makeDays(10,1),date);
  expect(result.currentStreak).toBe(10);
  expect(result.streakLostAt).toBeNull();
});
test('first quiz after a missed day does not hide the prior ten-day streak',()=>{
  const state=reconcileRedemption({}, {...makeDays(10,2), ...makeDays(1,0)}, date);
  expect(state.lastKnownStreak).toBe(10);
  expect(state.currentStreak).toBe(1);
});
test('redeem marks missing calendar dates without erasing existing records',()=>{
  const days=makeDays(10,2);
  const state=reconcileRedemption({},days,date);
  const result=redeemStreak({...state,totalPoints:600},days,date);
  expect(result.cost).toBe(200);
  expect(result.updates.totalPoints).toBe(400);
  expect(countStreak(result.updates.streakData,date)).toBe(12);
  expect(result.updates.streakData['2026-12-27'].redeemed).toBe(true);
  expect(reconcileRedemption(result.updates,result.updates.streakData,date).streakLostAt).toBeNull();
});
test('expiry does not reoffer the same historical break',()=>{
  const days=makeDays(10,2);
  const state=reconcileRedemption({},days,date);
  const expired=reconcileRedemption({...state,streakRedemptionOfferStartedAt:date.getTime()},days,new Date(date.getTime()+OFFER_WINDOW));
  expect(expired.streakLostAt).toBeNull();
  expect(reconcileRedemption(expired,days,new Date(date.getTime()+OFFER_WINDOW+1000)).streakLostAt).toBeNull();
});
test('repeat prices and rolling cap',()=>{
  const now=date.getTime();
  expect(getStreakRedemptionInfo({totalPoints:600,streakRedemptionHistory:[now-OFFER_WINDOW]},now).cost).toBe(300);
  expect(getStreakRedemptionInfo({totalPoints:600,streakRedemptionHistory:[now-OFFER_WINDOW,now-2*OFFER_WINDOW]},now).allowed).toBe(false);
});
test('newer resolved state beats stale pending cloud state',()=>{
  const pending=reconcileRedemption({},makeDays(10,2),date);
  const resolved={...pending,streakLostAt:null,lastKnownStreak:0,streakRedemptionHandledGap:pending.streakRedemptionGap,streakRedemptionUpdatedAt:date.getTime()+1000};
  expect(mergeRedemption(pending,resolved).streakLostAt).toBeNull();
});
