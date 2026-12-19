// One clock for all inactivity checks; understand both legacy Firestore fields.
export const activityTimestamp = value => {
  if (value == null) return 0;
  try {
    const ms = typeof value.toMillis === 'function' ? value.toMillis()
      : typeof value.toDate === 'function' ? value.toDate().getTime()
      : typeof value === 'object' && value.seconds != null
        ? Number(value.seconds) * 1000 + Math.floor(Number(value.nanoseconds || 0) / 1e6)
        : typeof value === 'string' && !/^\d+$/.test(value) ? Date.parse(value)
        : Number(value);
    return Number.isFinite(ms) && ms > 0 ? ms : 0;
  } catch (_) { return 0; }
};
export const latestActivityAt = (progress = {}, now = Date.now(), ...additional) =>
  Math.max(0, ...[progress.lastActivityDate, progress.lastActiveDate,
    progress.lastVerseOfDayRead, progress.lastCourseLocation?.updatedAt, ...additional]
    .map(activityTimestamp).filter(ms => ms <= now + 60000).map(ms => Math.min(ms, now)));

export function inactivityAssessment(progress, now, previousLocalActivity, graceDays = 3, dailyPoints = 5) {
  const last = latestActivityAt(progress, now, previousLocalActivity);
  // No trustworthy activity history means no deduction.
  const elapsedDays = last ? Math.max(0, Math.floor((now - last) / 86400000)) : 0;
  const decayDays = Math.max(0, elapsedDays - graceDays + 1);
  const balance = Math.max(0, Number(progress.totalPoints) || 0);
  const deducted = Math.min(balance, decayDays * dailyPoints);
  return { last, decayDays, deducted, totalPoints: balance - deducted };
}
