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
  const dateKey = personalReviewDay(now);
  const previousDay = previous.dailyHistory?.[dateKey] || {};
  const scheduledRecall = Boolean(previous.attempts && previous.nextReviewAt && advance);
  const dailyHistory = { ...previous.dailyHistory, [dateKey]: {
    attempts: (previousDay.attempts || 0) + 1,
    correct: (previousDay.correct || 0) + (correct ? 1 : 0),
    scheduledAttempts: (previousDay.scheduledAttempts || 0) + (scheduledRecall ? 1 : 0),
    scheduledCorrect: (previousDay.scheduledCorrect || 0) + (scheduledRecall && correct ? 1 : 0)
  }};
  return { ...progress, [key]: {
    dailyHistory,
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


// Use local calendar dates, including across daylight-saving transitions.
export function personalReviewDay(timestamp) {
  const date = new Date(timestamp);
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
}
function shiftReviewDay(timestamp, offset) {
  const date = new Date(timestamp);
  date.setHours(12,0,0,0);
  date.setDate(date.getDate()+offset);
  return personalReviewDay(date.getTime());
}
function percentage(n, d) { return d ? Math.round(100*n/d) : null; }

export function getPersonalMasteryAnalytics(verses = [], progress = {}, now = Date.now(), days = 7) {
  const stats = getPersonalReviewStats(verses, progress, now);
  const today = personalReviewDay(now);
  const daily = {};
  const activeDays = new Set();
  // Lifetime activity includes previously reviewed verses, even if removed from the bank.
  Object.values(progress).forEach(review => {
    if (!review) return;
    if (review.lastReviewAt && review.lastReviewAt <= now) activeDays.add(personalReviewDay(review.lastReviewAt));
    Object.entries(review.dailyHistory || {}).forEach(([day, entry]) => {
      if (day > today || !entry.attempts) return;
      activeDays.add(day);
      const sum = daily[day] || {attempts:0, correct:0, scheduledAttempts:0, scheduledCorrect:0};
      Object.keys(sum).forEach(key => { sum[key] += entry[key] || 0; });
      daily[day] = sum;
    });
  });
  let currentStreak = 0;
  let offset = activeDays.has(today) ? 0 : -1;
  while (activeDays.has(shiftReviewDay(now, offset))) { currentStreak++; offset--; }
  let bestStreak = 0, run = 0, previousDay = null;
  [...activeDays].sort().forEach(day => {
    const [y,m,d] = day.split('-').map(Number);
    const prior = shiftReviewDay(new Date(y,m-1,d,12).getTime(), -1);
    run = previousDay === prior ? run+1 : 1;
    bestStreak = Math.max(bestStreak, run);
    previousDay = day;
  });
  const range = Math.max(1, Math.min(30, days));
  const trend = Array.from({length:range}, (_,i) => {
    const day = shiftReviewDay(now, i-range+1);
    const entry = daily[day] || {attempts:0, correct:0, scheduledAttempts:0, scheduledCorrect:0};
    return {day, ...entry, accuracy:percentage(entry.correct,entry.attempts), retention:percentage(entry.scheduledCorrect,entry.scheduledAttempts)};
  });
  const totals = trend.reduce((sum,row) => ({
    attempts:sum.attempts+row.attempts, correct:sum.correct+row.correct,
    scheduledAttempts:sum.scheduledAttempts+row.scheduledAttempts, scheduledCorrect:sum.scheduledCorrect+row.scheduledCorrect
  }), {attempts:0,correct:0,scheduledAttempts:0,scheduledCorrect:0});
  const books = new Map();
  stats.rows.forEach(({verse,review,mastered,weak,due}) => {
    const book = verse.book || 'Unknown';
    const row = books.get(book) || {book,total:0,mastered:0,weak:0,due:0,attempts:0,correct:0};
    row.total++; row.mastered+=Number(mastered); row.weak+=Number(weak); row.due+=Number(due);
    row.attempts+=review.attempts||0; row.correct+=review.correct||0;
    books.set(book,row);
  });
  const bookRows = [...books.values()].map(row => ({...row, mastery:percentage(row.mastered,row.total),accuracy:percentage(row.correct,row.attempts)}));
  const practiced = bookRows.filter(row=>row.attempts>0);
  const strongest = [...practiced].sort((a,b)=>b.mastery-a.mastery || b.accuracy-a.accuracy || b.attempts-a.attempts || a.book.localeCompare(b.book))[0] || null;
  const weakest = [...practiced].sort((a,b)=>a.mastery-b.mastery || a.accuracy-b.accuracy || b.weak-a.weak || a.book.localeCompare(b.book))[0] || null;
  const levels = Array.from({length:6}, (_,stage)=>stats.rows.filter(row=>(row.review.stage||0)===stage).length);
  return {stats, currentStreak,bestStreak,activeDays:activeDays.size,trend,totals,
    accuracy:percentage(totals.correct,totals.attempts), retention:percentage(totals.scheduledCorrect,totals.scheduledAttempts),
    books:bookRows.sort((a,b)=>a.mastery-b.mastery || (a.accuracy??101)-(b.accuracy??101) || a.book.localeCompare(b.book)),
    strongest,weakest,levels,longTerm:levels[5]};
}
