import { countStreak, dayKey, mergeStreakData } from './streakDays.js';

export const OFFER_WINDOW = 24 * 60 * 60 * 1000;
const RECOVERY_DAYS = 7; // Only recover a recent, evidenced missed streak.
const ms = value => typeof value?.toMillis === 'function' ? value.toMillis() :
  typeof value?.seconds === 'number' ? value.seconds * 1000 : Number(value) || 0;
export const redemptionFields = progress => ({
  streakLostAt: ms(progress?.streakLostAt) || null,
  lastKnownStreak: Number(progress?.lastKnownStreak) || 0,
  streakRedemptionOfferStartedAt: ms(progress?.streakRedemptionOfferStartedAt) || null,
  streakRedemptionGap: progress?.streakRedemptionGap || null,
  streakRedemptionHandledGap: progress?.streakRedemptionHandledGap || null,
  streakRedemptionUpdatedAt: ms(progress?.streakRedemptionUpdatedAt),
  streakRedemptionHistory: [...new Set((progress?.streakRedemptionHistory || []).map(ms).filter(Boolean))].sort((a,b) => a-b)
});
export function mergeRedemption(local, remote) {
  const a = redemptionFields(local), b = redemptionFields(remote);
  const selected = a.streakRedemptionUpdatedAt > b.streakRedemptionUpdatedAt ? a :
    b.streakRedemptionUpdatedAt > a.streakRedemptionUpdatedAt ? b :
    (a.streakLostAt || 0) > (b.streakLostAt || 0) ? a : b;
  return {...selected,
    streakRedemptionHandledGap: [a.streakRedemptionHandledGap,b.streakRedemptionHandledGap].filter(Boolean).sort().pop() || null,
    streakRedemptionHistory: [...new Set([...a.streakRedemptionHistory,...b.streakRedemptionHistory])].sort((x,y)=>x-y)};
}
function offset(date, days) {
  const d = new Date(date); d.setHours(12,0,0,0); d.setDate(d.getDate()+days); return d;
}
function previousRun(raw, now) {
  const days = mergeStreakData(raw);
  let cursor = offset(now, 0);
  if (!days[dayKey(cursor)]?.marked) cursor = offset(cursor,-1);
  while (days[dayKey(cursor)]?.marked) cursor = offset(cursor,-1);
  // If today/yesterday's active run exists, walk over its preceding gap.
  let gap = null;
  for (let i=0; i<=RECOVERY_DAYS; i++) {
    if (days[dayKey(cursor)]?.marked) {
      const length = countStreak(days,cursor);
      return {gap,length};
    }
    gap = dayKey(cursor);
    cursor = offset(cursor,-1);
  }
  return null;
}
export function reconcileRedemption(progress, days, now = new Date()) {
  const fields = redemptionFields(progress);
  const currentStreak = countStreak(days, now);
  const time = now.getTime();
  const prior = previousRun(days, now);
  if (fields.streakLostAt && fields.lastKnownStreak > 0) {
    // Remote activity may have closed the gap; do not offer a streak that is intact.
    const repaired = fields.streakRedemptionGap && (fields.streakRedemptionGap <= (fields.streakRedemptionHandledGap || "") || (currentStreak >= fields.lastKnownStreak && mergeStreakData(days)[fields.streakRedemptionGap]?.marked));
    const expired = fields.streakRedemptionOfferStartedAt && time - fields.streakRedemptionOfferStartedAt >= OFFER_WINDOW;
    if (repaired || expired) return {...fields,currentStreak,streakLostAt:null,lastKnownStreak:0,
      streakRedemptionOfferStartedAt:null,streakRedemptionGap:null,
      streakRedemptionHandledGap:fields.streakRedemptionGap || prior?.gap || fields.streakRedemptionHandledGap,
      streakRedemptionUpdatedAt:time};
    return {...fields,currentStreak};
  }
  if (!prior?.length || !prior.gap || (fields.streakRedemptionHandledGap && prior.gap <= fields.streakRedemptionHandledGap)) return {...fields,currentStreak};
  const age = Math.round((Date.parse(dayKey(now)+'T12:00:00Z') - Date.parse(prior.gap+'T12:00:00Z')) / OFFER_WINDOW);
  // A day is not missed until its local calendar day is over.
  if (age < 1 || age > RECOVERY_DAYS) return {...fields,currentStreak};
  return {...fields,currentStreak,streakLostAt:time,lastKnownStreak:prior.length,
    streakRedemptionGap:prior.gap,streakRedemptionOfferStartedAt:null,streakRedemptionUpdatedAt:time};
}
export function getStreakRedemptionInfo(progress, now = Date.now()) {
  const history = redemptionFields(progress).streakRedemptionHistory.filter(t => t <= now && now - t < 30 * OFFER_WINDOW);
  const recentCount = history.length;
  if (recentCount >= 2) return {allowed:false, reason:'limit', recentCount, unlocksAt:history[recentCount-2] + 30*OFFER_WINDOW};
  const lastRedemption = history[recentCount-1] || null;
  const isQuickRepeat = lastRedemption !== null && now-lastRedemption < 8*OFFER_WINDOW;
  const cost = Math.max(1,Math.floor((Number(progress.totalPoints)||0)/(isQuickRepeat?2:3)));
  return {allowed:true,cost,isQuickRepeat,recentCount,lastRedemption};
}
export function redeemStreak(progress, rawDays, now = new Date()) {
  const fields = redemptionFields(progress), time = now.getTime();
  if (!fields.streakLostAt || !fields.lastKnownStreak) return {error:'No streak available to redeem.'};
  if (fields.streakRedemptionOfferStartedAt && time-fields.streakRedemptionOfferStartedAt >= OFFER_WINDOW) return {error:'24-hour redemption window expired.'};
  const info = getStreakRedemptionInfo(progress,time);
  if (!info.allowed) return {error:'Redemption limit reached (2 per rolling 30 days).'};
  if ((Number(progress.totalPoints)||0) < info.cost) return {error:'Not enough points to redeem streak.'};
  const streakData = mergeStreakData(rawDays);
  // Preserve existing activity. Fill the gap and restore the actual prior run.
  const first = fields.streakRedemptionGap ? new Date(fields.streakRedemptionGap+'T12:00:00') : offset(now,1-fields.lastKnownStreak);
  const earliest = fields.streakRedemptionGap ? offset(first,-fields.lastKnownStreak) : first;
  for(let cursor=offset(now,0), i=0; dayKey(cursor)>=dayKey(earliest) && i<4000; cursor=offset(cursor,-1),i++) {
    const key=dayKey(cursor);
    if (!streakData[key]?.marked) streakData[key]={...streakData[key],marked:true,redeemed:true};
  }
  return {cost:info.cost,updates:{...fields,streakData,currentStreak:countStreak(streakData,now),totalPoints:Number(progress.totalPoints)-info.cost,
    streakLostAt:null,lastKnownStreak:0,streakRedemptionOfferStartedAt:null,streakRedemptionGap:null,
    streakRedemptionHandledGap:fields.streakRedemptionGap || fields.streakRedemptionHandledGap,
    streakRedemptionUpdatedAt:time,streakRedemptionHistory:[...fields.streakRedemptionHistory,time]}};
}
