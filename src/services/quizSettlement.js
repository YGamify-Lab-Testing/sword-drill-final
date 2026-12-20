const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Elite'];

export const progressInteger = (value, fallback = 0) => {
  if (value == null || (typeof value !== 'number' && typeof value !== 'string') || (typeof value === 'string' && !value.trim())) return fallback;
  const number = Number(value);
  return Number.isSafeInteger(number) && number >= 0 ? number : fallback;
};

export const progressBalance = (value, fallback = 0) => {
  if (value == null || (typeof value !== 'number' && typeof value !== 'string') || (typeof value === 'string' && !value.trim())) return fallback;
  const amount = Number(value);
  return Number.isFinite(amount) && amount >= 0 && amount <= Number.MAX_SAFE_INTEGER ? amount : fallback;
};

export const knownProgressLevel = (stored, alternate = 'Beginner') => {
  if (!stored) return LEVELS.includes(alternate) ? alternate : 'Beginner';
  if (!LEVELS.includes(stored)) return stored; // Do not replace an existing unknown/legacy rank.
  return LEVELS[Math.max(LEVELS.indexOf(stored), LEVELS.indexOf(alternate))];
};

export const submissionTime = (value) => {
  const parsed = typeof value === 'number' ? value :
    typeof value?.toMillis === 'function' ? value.toMillis() :
      value instanceof Date ? value.getTime() :
        Number.isFinite(value?.seconds) ? value.seconds * 1000 + Math.floor((value.nanoseconds || 0) / 1000000) :
        typeof value === 'string' ? (/^\d+$/u.test(value) ? Number(value) : Date.parse(value)) : NaN;
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
};

export const normalizedValidationHistory = (history) => history.flatMap(event => {
  const timestamp = submissionTime(event?.timestamp);
  if (!timestamp) return [];
  return [{ ...event, timestamp, reference: event.reference || event.verseReference }];
});

export const quizSettlementTotals = (previous, validatedDelta) => {
  const totalPoints = Math.max(0, progressBalance(previous.totalPoints, previous.totalPoints == null ? 0 : NaN) + validatedDelta);
  const quizzesCompleted = progressInteger(previous.quizzesCompleted, previous.quizzesCompleted == null ? 0 : NaN) + 1;
  const quizSettlementRevision = progressInteger(previous.quizSettlementRevision, previous.quizSettlementRevision == null ? 0 : NaN) + 1;
  // Refuse to overwrite an explicit balance/count if the stored value is malformed.
  if (!Number.isFinite(totalPoints) || totalPoints > Number.MAX_SAFE_INTEGER ||
      !Number.isSafeInteger(quizzesCompleted) || !Number.isSafeInteger(quizSettlementRevision)) {
    throw new Error('Stored quiz progress could not be safely updated.');
  }
  return { totalPoints, quizzesCompleted, quizSettlementRevision };
};

export const recordVerseAttempt = (previous, type, correct, timestamp) => {
  const correctCount = progressInteger(previous?.correctCount) + (correct ? 1 : 0);
  const incorrectCount = progressInteger(previous?.incorrectCount) + (correct ? 0 : 1);
  const previousType = previous?.quizTypes?.[type];
  const lastReview = Math.max(submissionTime(previous?.lastReview) || 0, timestamp);
  const intervals = [1, 3, 7, 14, 30, 90];
  const level = Math.max(0, Math.min(correctCount, intervals.length - 1) - (incorrectCount > 0 ? 1 : 0));
  return {
    ...previous,
    correctCount,
    incorrectCount,
    lastReview,
    nextReview: lastReview + intervals[level] * 24 * 60 * 60 * 1000,
    quizTypes: {
      ...previous?.quizTypes,
      [type]: {
        correct: progressInteger(previousType?.correct) + (correct ? 1 : 0),
        incorrect: progressInteger(previousType?.incorrect) + (correct ? 0 : 1)
      }
    },
    quizCooldowns: {
      ...previous?.quizCooldowns,
      [type]: Math.max(submissionTime(previous?.quizCooldowns?.[type]) || 0, timestamp + 12 * 60 * 60 * 1000)
    }
  };
};

export const isMasteredQuizVerse = (progress) => {
  const correct = progressInteger(progress?.correctCount);
  const attempted = correct + progressInteger(progress?.incorrectCount);
  const successfulTypes = Object.values(progress?.quizTypes || {}).filter(qt => qt?.correct >= 3 && qt.incorrect === 0).length;
  return attempted > 0 && correct / attempted >= 0.9 && correct >= 5 && successfulTypes >= 4;
};

export const countMasteredQuizVerses = (verseProgress) => Object.values(verseProgress || {}).filter(isMasteredQuizVerse).length;

export const unionQuizAwards = (...values) => [...new Set(values.flatMap(value => Array.isArray(value) ? value : []))];

export const mergeQuizSettlement = (previous, settled, balanceBeforeRequest) => {
  if (progressInteger(settled.quizSettlementRevision) <= progressInteger(previous.quizSettlementRevision)) return previous;
  // A later purchase or other local wallet change must not be reverted by an older response.
  // If preceding quiz settlements are the only changes, the newer authoritative balance can apply.
  const canReconcileBalance = previous.totalPoints === balanceBeforeRequest ||
    previous.totalPoints === previous.quizSettledBalance;
  return {
    ...previous,
    totalPoints: canReconcileBalance ? settled.totalPoints : previous.totalPoints,
    quizSettledBalance: canReconcileBalance ? settled.totalPoints : null,
    quizzesCompleted: Math.max(progressInteger(previous.quizzesCompleted), settled.quizzesCompleted),
    quizSettlementRevision: settled.quizSettlementRevision,
    currentLevel: knownProgressLevel(previous.currentLevel, settled.currentLevel),
    achievements: unionQuizAwards(previous.achievements, settled.achievements),
    newlyUnlockedAchievements: unionQuizAwards(previous.newlyUnlockedAchievements, settled.newlyUnlockedAchievements),
    ...(settled.unlockables ? {
      unlockables: {
        ...previous.unlockables,
        ...Object.fromEntries(Object.entries(settled.unlockables).filter(([, unlocked]) => unlocked === true))
      }
    } : {}),
    ...(settled.verseAttempt ? {
      verseProgress: { ...previous.verseProgress, [settled.verseAttempt.reference]: settled.verseAttempt.progress },
      versesMemorized: progressInteger(settled.versesMemorized)
    } : {}),
    longestStreak: Math.max(progressInteger(previous.longestStreak), progressInteger(settled.longestStreak))
  };
};
