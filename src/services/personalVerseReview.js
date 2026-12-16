// Personal memorization progress is translation-specific and shared across collections.
export const personalVerseKey = verse => JSON.stringify([
  verse.book, Number(verse.chapter), Number(verse.verse), verse.translation
]);
const DAY = 86400000;
const INTERVALS = [10 * 60000, DAY, 3 * DAY, 7 * DAY, 14 * DAY, 30 * DAY];

export function recordPersonalReview(progress = {}, key, correct, attemptId, now = Date.now()) {
  if (!key || typeof correct !== 'boolean') return progress;
  const previous = progress[key] || {};
  if (attemptId && previous.lastAttemptId === attemptId) return progress;
  const stage = Math.max(0, Math.min(5, previous.stage || 0));
  // Early practice counts toward accuracy but cannot accelerate the spaced schedule.
  const advance = !previous.nextReviewAt || now >= previous.nextReviewAt;
  const nextStage = correct ? (advance ? Math.min(5, stage + 1) : stage) : 0;
  const nextReviewAt = correct && !advance ? previous.nextReviewAt : now + INTERVALS[nextStage];
  return { ...progress, [key]: {
    stage: nextStage,
    attempts: (previous.attempts || 0) + 1,
    correct: (previous.correct || 0) + (correct ? 1 : 0),
    incorrect: (previous.incorrect || 0) + (correct ? 0 : 1),
    lastCorrect: correct,
    lastReviewAt: now,
    nextReviewAt,
    lastAttemptId: attemptId || null
  }};
}

export function getPersonalReviewStats(verses, progress = {}, now = Date.now()) {
  const unique = [...new Map(verses.map(v => [personalVerseKey(v), v])).values()];
  const rows = unique.map(verse => {
    const review = progress[personalVerseKey(verse)] || {};
    return { verse, review, mastered: (review.stage || 0) >= 3,
      due: !review.nextReviewAt || review.nextReviewAt <= now,
      weak: !!review.attempts && (review.lastCorrect === false || (review.incorrect || 0) > (review.correct || 0)) };
  });
  const mastered = rows.filter(row => row.mastered).length;
  const attempts = rows.reduce((sum, row) => sum + (row.review.attempts || 0), 0);
  const correct = rows.reduce((sum, row) => sum + (row.review.correct || 0), 0);
  const upcoming = rows.filter(row => !row.due).map(row => row.review.nextReviewAt);
  return { total: rows.length, mastered, percent: rows.length ? Math.round(100 * mastered / rows.length) : 0,
    due: rows.filter(row => row.due).length, weak: rows.filter(row => row.weak).length,
    attempts, accuracy: attempts ? Math.round(100 * correct / attempts) : null,
    nextReviewAt: upcoming.length ? Math.min(...upcoming) : null, rows };
}

export function choosePersonalReviewVerse(verses, progress = {}, now = Date.now(), random = Math.random) {
  if (!verses.length) return null;
  const rows = getPersonalReviewStats(verses, progress, now).rows;
  // Due weak items first, then any due items. If all are scheduled in the future,
  // allow optional practice, prioritizing the earliest review without advancing it.
  const weakDue = rows.filter(row => row.due && row.weak);
  const due = rows.filter(row => row.due);
  if (weakDue.length || due.length) {
    const pool = weakDue.length ? weakDue : due;
    return pool[Math.floor(random() * pool.length)].verse;
  }
  return [...rows].sort((a,b) => a.review.nextReviewAt - b.review.nextReviewAt)[0].verse;
}


// Daily queue is computed from saved verses, not group memberships, so shared
// scriptures appear once per translation. Misses become due again after 10 min.
export const DAILY_REVIEW_SCOPE = 'daily-review';
export function getDailyReviewQueue(verses = [], progress = {}, now = Date.now()) {
  const valid = verses.filter(v => v.reference && typeof v.text === 'string' && v.text.trim());
  const { rows } = getPersonalReviewStats(valid, progress, now);
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const reviewedToday = rows.filter(row => row.review.lastReviewAt >= start.getTime() && row.review.lastReviewAt <= now);
  const dueRows = rows.filter(row => row.due).sort((a, b) =>
    Number(b.weak) - Number(a.weak) ||
    (a.review.nextReviewAt || 0) - (b.review.nextReviewAt || 0) ||
    a.verse.reference.localeCompare(b.verse.reference));
  const cleared = reviewedToday.filter(row => !row.due).length;
  const next = rows.filter(row => !row.due).map(row => row.review.nextReviewAt);
  return {
    dueVerses: dueRows.map(row => row.verse),
    due: dueRows.length,
    weakDue: dueRows.filter(row => row.weak).length,
    newDue: dueRows.filter(row => !row.review.attempts).length,
    reviewedToday: reviewedToday.length,
    cleared,
    total: cleared + dueRows.length,
    percent: cleared + dueRows.length ? Math.round(100 * cleared / (cleared + dueRows.length)) : 0,
    nextReviewAt: next.length ? Math.min(...next) : null
  };
}
