import { activityTimestamp, latestActivityAt, inactivityAssessment } from './activityClock';
const day=86400000, now=Date.UTC(2026,11,18,18);
const old={lastActivityDate:now-5*day,totalPoints:100};
test('daily verse and legacy cloud activity override stale quiz timestamp',()=>{
 expect(inactivityAssessment({...old,lastVerseOfDayRead:{seconds:now/1000}},now,0).deducted).toBe(0);
 expect(inactivityAssessment({...old,lastActiveDate:new Date(now-day)},now,0).deducted).toBe(0);
 expect(inactivityAssessment({...old,lastCourseLocation:{updatedAt:now-day}},now,0).deducted).toBe(0);
});
test('recent offline activity and frequent visits protect the balance',()=>{
 expect(inactivityAssessment(old,now,now-day).deducted).toBe(0);
 expect(inactivityAssessment({...old,lastActivityDate:now-2*day},now,0).deducted).toBe(0);
});
test('three elapsed days starts existing decay; repeat settlement cannot charge twice',()=>{
 expect(inactivityAssessment({...old,lastActivityDate:now-3*day},now,0).deducted).toBe(5);
 const first=inactivityAssessment(old,now,0);
 expect(first.deducted).toBe(15);
 expect(inactivityAssessment({...old,lastActivityDate:now,totalPoints:first.totalPoints},now,0).deducted).toBe(0);
 expect(inactivityAssessment({...old,totalPoints:2},now,0).deducted).toBe(2);
});
test('missing and invalid history do not deduct; timestamps normalize',()=>{
 expect(inactivityAssessment({totalPoints:100},now,0).deducted).toBe(0);
 expect(latestActivityAt({lastActivityDate:now+day,lastVerseOfDayRead:'invalid'},now)).toBe(0);
 expect(activityTimestamp(new Date(now).toISOString())).toBe(now);
 expect(activityTimestamp({toMillis:()=>now})).toBe(now);
 expect(activityTimestamp({seconds:now/1000,nanoseconds:0})).toBe(now);
});