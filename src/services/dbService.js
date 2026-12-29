import { doc, getDoc, getDocFromServer, updateDoc, arrayUnion, serverTimestamp, runTransaction, FieldPath } from 'firebase/firestore';
import { db } from './firebase';
import { inactivityAssessment } from './activityClock';
import { redemptionFields, mergeRedemption, reconcileRedemption, redeemStreak } from './streakRedemption';
import { dayKey, mergeStreakData, streakFromHistory, countStreak, longestStreak } from './streakDays';
import {
  validateQuizSubmission,
  calculateValidatedPoints,
  signEvent,
  RATE_LIMITS
} from '../core/core/antiCheat/index.js';
import { checkForNewAchievements } from '../core/core/achievements/index.js';
import { checkLevelProgression } from '../core/core/levels/index.js';
import {
  progressInteger, progressBalance, knownProgressLevel, submissionTime, normalizedValidationHistory,
  quizSettlementTotals, recordVerseAttempt, countMasteredQuizVerses, isMasteredQuizVerse, unionQuizAwards
} from './quizSettlement';

export const getUserData = async (userId) => {
  try {
    console.log('[dbService] getUserData called for userId:', userId);
    const [userDoc, progressDoc] = await Promise.all([
      getDoc(doc(db, 'users', userId)),
      getDocFromServer(doc(db, 'userProgress', userId))
    ]);
    const progressData = progressDoc.data();
    return {
      success: true,
      user: userDoc.data(),
      progress: progressData
    };
  } catch (error) {
    console.error('[dbService] getUserData FAILED:', error);
    return { success: false, error: error.message };
  }
};

export const updateUserProgress = async (userId, data) => {
  try {
    await updateDoc(doc(db, 'userProgress', userId), data);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Do not let a late sync from another tab overwrite a newer redemption or expiry.
export const syncAccountRedemption = async (userId, localState, localDays) => {
  try {
    const ref = doc(db, 'userProgress', userId);
    return await runTransaction(db, async tx => {
      const snap = await tx.get(ref);
      if (!snap.exists()) return {success:false};
      const current = snap.data();
      const days = mergeStreakData(current.streakData, localDays);
      const fields = redemptionFields(reconcileRedemption(mergeRedemption(localState,current),days));
      tx.update(ref,fields);
      return {success:true,fields};
    });
  } catch (_) { return {success:false}; }
};

// Redeem once against the current cloud balance, history and loss record.
export const redeemAccountStreak = async (userId, localRedemption, localDays) => {
  try {
    const ref = doc(db, 'userProgress', userId);
    return await runTransaction(db, async tx => {
      const snap = await tx.get(ref);
      if (!snap.exists()) return {error:'Progress account not found.'};
      const current = snap.data();
      const days = mergeStreakData(current.streakData, localDays);
      const merged = {...current,...mergeRedemption(localRedemption,current)};
      const reconciled = {...merged,...reconcileRedemption(merged,days)};
      const result = redeemStreak(reconciled,days);
      if (result.error) return result;
      tx.update(ref,{...result.updates,longestStreak:Math.max(current.longestStreak||0,result.updates.currentStreak)});
      return result;
    });
  } catch (error) {
    return {error:'Could not save streak redemption. Please try again.'};
  }
};

// Atomically settle a genuine absence using the latest cloud activity and account-scoped local evidence.
export const recordAppActivity = async (userId, previousLocalActivity, graceDays, dailyPoints) => {
  try {
    const ref = doc(db, 'userProgress', userId);
    return await runTransaction(db, async tx => {
      const snapshot = await tx.get(ref);
      if (!snapshot.exists()) return { success: false, error: 'Progress account not found.' };
      const result = inactivityAssessment(snapshot.data(), Date.now(), previousLocalActivity, graceDays, dailyPoints);
      const updates = { lastActivityDate: serverTimestamp(), lastActiveDate: serverTimestamp() };
      if (result.deducted > 0) {
        updates.totalPoints = result.totalPoints;
        updates.lastInactivityPenalty = { points: result.deducted, days: result.decayDays, previousActivityAt: result.last, appliedAt: serverTimestamp() };
      }
      tx.update(ref, updates);
      return { success: true, ...result };
    });
  } catch (error) {
    console.warn('[Activity] Unable to sync foreground visit:', error);
    return { success: false, error: error.message };
  }
};

const addAttemptToStreak = (streakData, event) => {
  const entry = { ...event, timestamp: new Date(event.timestamp).toISOString() };
  const prior = streakData?.[event.dateKey];
  return mergeStreakData(streakData, {
    [event.dateKey]: {
      marked: event.correct,
      quizCount: Math.max(progressInteger(prior?.quizCount), prior?.quizzes?.length || 0) + 1,
      quizzes: [entry]
    }
  });
};

const STANDARD_QUIZZES = new Set(['fill-blank', 'multiple-choice', 'reference-recall', 'verse-scramble']);

export const addQuizResult = async (userId, quizData) => {
  try {
    const reference = typeof quizData.verseReference === 'string' ? quizData.verseReference.trim() : '';
    const type = typeof quizData.type === 'string' ? quizData.type.trim() : '';
    const timestamp = submissionTime(quizData.timestamp);
    if (!userId || !reference || !STANDARD_QUIZZES.has(type) || !timestamp || typeof quizData.correct !== 'boolean' ||
        !Number.isSafeInteger(quizData.points)) {
      return { success: false, error: 'Invalid quiz submission.' };
    }
    const candidate = { type, reference, timestamp };
    const ref = doc(db, 'userProgress', userId);
    return await runTransaction(db, async tx => {
      const snapshot = await tx.get(ref);
      if (!snapshot.exists()) return { success: false, error: 'Progress account not found.' };
      const current = snapshot.data();
      const history = Array.isArray(current.quizHistory) ? current.quizHistory : [];
      const validationHistory = normalizedValidationHistory(history);
      const validation = validateQuizSubmission({ ...candidate, answer: quizData.answer }, validationHistory);
      if (!validation.valid) {
        return { success: false, error: validation.errors.join('; '), validationErrors: validation.errors };
      }

      // Funding a correct answer and an incorrect-answer debit both go through the existing validator.
      // An incorrect answer cannot turn into a positive reward, or vice versa.
      const maxPenalty = RATE_LIMITS.MAX_POINTS_PER_QUIZ;
      const requested = quizData.correct ? Math.max(0, quizData.points) : Math.max(-maxPenalty, Math.min(0, quizData.points));
      const pointsValidation = calculateValidatedPoints(candidate, requested, validationHistory);
      if (pointsValidation.denied) {
        return { success: false, error: pointsValidation.errors.join('; ') };
      }
      const points = pointsValidation.points;
      if (!Number.isSafeInteger(points) || points > RATE_LIMITS.MAX_POINTS_PER_QUIZ || points < -maxPenalty ||
          (!quizData.correct && points > 0) || (quizData.correct && points < 0)) {
        return { success: false, error: 'Invalid validated quiz reward.' };
      }

      const signedEvent = signEvent({
        ...candidate,
        verseId: quizData.verseId ?? reference,
        verseReference: reference,
        correct: quizData.correct,
        dateKey: dayKey(timestamp),
        points
      });

      // History is a validation/audit log, not the wallet or lifetime quiz counter.
      // Purchases, other rewards, penalties, and older completions may not be in it.
      const totals = quizSettlementTotals(current, points);
      const streakData = addAttemptToStreak(
        mergeStreakData(current.streakData, streakFromHistory(history)),
        { type, verseReference: reference, correct: quizData.correct, dateKey: signedEvent.dateKey, timestamp, points }
      );
      const currentStreak = countStreak(streakData);
      const priorVerse = current.verseProgress?.[reference];
      const progress = recordVerseAttempt(priorVerse, type, quizData.correct, timestamp);
      const verseProgress = { ...current.verseProgress, [reference]: progress };
      const previousMastered = progressInteger(current.versesMemorized, countMasteredQuizVerses(current.verseProgress));
      const versesMemorized = Math.max(0, previousMastered +
        Number(isMasteredQuizVerse(progress)) - Number(isMasteredQuizVerse(priorVerse)));
      const baseLevel = knownProgressLevel(current.currentLevel);
      const projected = { ...current, ...totals, currentStreak, versesMemorized, currentLevel: baseLevel };
      const newAwards = checkForNewAchievements(projected);
      const achievements = unionQuizAwards(current.achievements, newAwards);
      const advancement = checkLevelProgression({ ...projected, achievements });
      const currentLevel = advancement.canLevelUp ? knownProgressLevel(baseLevel, advancement.nextLevel) : baseLevel;
      const newlyUnlockedAchievements = unionQuizAwards(current.newlyUnlockedAchievements, newAwards);
      const unlockables = { ...current.unlockables };
      if (totals.totalPoints >= 5000) unlockables.lxx = true;
      if (totals.totalPoints >= 7500) unlockables.masoretic = true;
      if (totals.totalPoints >= 10000) unlockables.sinaiticus = true;
      const updates = {
        ...totals, streakData, currentStreak,
        longestStreak: Math.max(progressInteger(current.longestStreak), longestStreak(streakData)),
        currentLevel, achievements, newlyUnlockedAchievements, versesMemorized, unlockables,
        verseProgress,
        quizHistory: arrayUnion(signedEvent),
        lastActiveDate: serverTimestamp(), lastActivityDate: serverTimestamp(), lastValidatedAt: serverTimestamp()
      };
      tx.update(ref, updates);
      return {
        success: true,
        validatedData: {
          ...totals, currentStreak, longestStreak: updates.longestStreak, streakData, currentLevel, achievements,
          newlyUnlockedAchievements, newAwards, unlockables, versesMemorized, pointsAwarded: points,
          verseAttempt: { reference, progress }, event: signedEvent,
          diminishingMultiplier: pointsValidation.diminishingMultiplier
        }
      };
    });
  } catch (error) {
    console.error('[dbService] Quiz save failed:', error);
    return { success: false, error: error.message };
  }
};

// Bounds are the existing modes' maximum scores (including their bonuses), not new awards.
const LEGACY_BONUS_QUIZZES = new Map([
  ['spelling-bee', [0, 100]], ['words-of-jesus', [0, 50]], ['book-order', [0, 150]],
  ['storyline-quiz', [0, 630]], ['sword-drill-ultimate', [0, 75]],
  ['verse-detective', [-50, 350]], ['personal-verse-detective', [-10, 5]], ['bible-trivia', [0, 600]]
]);

// These modes already award their mode-specific score (not the standard per-verse
// formula). Preserve that single award and log a distinct receipt for retry safety.
export const saveBonusQuizCompletion = async (userId, { attemptId, type, reference, correct, points, trackStreak = true }) => {
  try {
    const bounds = LEGACY_BONUS_QUIZZES.get(type);
    if (!bounds || !/^[a-z0-9-]{8,100}$/u.test(attemptId) || typeof correct !== 'boolean' ||
        !Number.isSafeInteger(points) || points < bounds[0] || points > bounds[1] ||
        (!correct && points > 0) || (correct && points < 0)) {
      return { success: false, error: 'Invalid bonus quiz result.' };
    }
    const timestamp = Date.now();
    const ref = doc(db, 'userProgress', userId);
    return await runTransaction(db, async tx => {
      const snapshot = await tx.get(ref);
      if (!snapshot.exists()) return { success: false, error: 'Progress account not found.' };
      const current = snapshot.data();
      const receipts = Array.isArray(current.bonusQuizReceipts) ? current.bonusQuizReceipts : [];
      const existing = receipts.find(receipt => receipt.attemptId === attemptId);
      if (existing) return {
        success: true,
        duplicate: true,
        validatedData: {
          totalPoints: progressBalance(current.totalPoints), quizzesCompleted: progressInteger(current.quizzesCompleted),
          quizSettlementRevision: progressInteger(current.quizSettlementRevision), streakData: current.streakData || {},
          currentStreak: progressInteger(current.currentStreak), longestStreak: progressInteger(current.longestStreak),
          currentLevel: current.currentLevel, pointsAwarded: existing.points
        }
      };

      const day = dayKey(timestamp);
      const event = { type, reference: reference || 'N/A', verseReference: reference || 'N/A', correct, points, timestamp, dateKey: day };
      const streakData = trackStreak ? addAttemptToStreak(current.streakData, event) : (current.streakData || {});
      const totals = quizSettlementTotals(current, points);
      const currentStreak = trackStreak ? countStreak(streakData) : progressInteger(current.currentStreak);
      const updates = {
        ...totals, streakData, currentStreak,
        longestStreak: Math.max(progressInteger(current.longestStreak), longestStreak(streakData)),
        bonusQuizReceipts: [...receipts.slice(-249), { attemptId, type, points, timestamp }],
        lastActivityDate: serverTimestamp(), lastActiveDate: serverTimestamp()
      };
      if (type === 'verse-detective' || type === 'personal-verse-detective') {
        updates.verseDetectiveCompleted = progressInteger(current.verseDetectiveCompleted) + 1;
        updates.verseDetectiveCorrect = progressInteger(current.verseDetectiveCorrect) + (correct ? 1 : 0);
        if (type === 'personal-verse-detective') {
          const counts = current.personalVerseDetectiveCompletions || {};
          // Keep the existing daily cap in the settlement when two devices finish together.
          if (progressInteger(counts[day]) >= 3 && points > 0) {
            event.points = 0;
            updates.totalPoints = progressBalance(current.totalPoints);
            updates.bonusQuizReceipts[updates.bonusQuizReceipts.length - 1].points = 0;
            updates.streakData = addAttemptToStreak(current.streakData, event);
          }
          updates.personalVerseDetectiveCompletions = { ...counts, [day]: progressInteger(counts[day]) + 1 };
        }
      }
      tx.update(ref, updates);
      const { bonusQuizReceipts, lastActiveDate, lastActivityDate, ...display } = updates;
      return {
        success: true,
        validatedData: { ...display, currentLevel: current.currentLevel, pointsAwarded: bonusQuizReceipts[bonusQuizReceipts.length - 1].points }
      };
    });
  } catch (error) {
    console.error('[dbService] Bonus quiz save failed:', error);
    return { success: false, error: error.message };
  }
};

export const saveStudyPlanEntry = async (userId, planId, planEntry) => {
  try {
    if (typeof planId !== 'string' || !planId.trim()) return { success: false, error: 'Invalid study plan.' };
    await updateDoc(doc(db, 'userProgress', userId), new FieldPath('studyPlanProgress', planId), planEntry);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Secure unlockable purchase with server-side validation
 * Supports dual currency (points + talents)
 */
export const purchaseUnlockable = async (userId, unlockableId, pointsCost, talentsCost = 0) => {
  try {
    console.log('[dbService] purchaseUnlockable:', { userId, unlockableId, pointsCost, talentsCost });

    // Get existing data from DB (this IS the server-side truth)
    const ref = doc(db, 'userProgress', userId);
    return await runTransaction(db, async tx => {
      const snapshot = await tx.get(ref);
      if (!snapshot.exists()) return { success: false, error: 'Progress account not found.' };
      const existingData = snapshot.data();
      const dbPoints = existingData.totalPoints || 0;
      const dbTalents = existingData.talents || 0;

      // Validate: user has enough points and talents in the DB
      if (pointsCost > dbPoints) {
        console.warn('[dbService] Purchase validation FAILED: insufficient points', { need: pointsCost, have: dbPoints });
        return {
          success: false,
          error: `Insufficient points: need ${pointsCost}, have ${dbPoints}`
        };
      }

      if (talentsCost > dbTalents) {
        console.warn('[dbService] Purchase validation FAILED: insufficient talents', { need: talentsCost, have: dbTalents });
        return {
          success: false,
          error: `Insufficient talents: need ${talentsCost}, have ${dbTalents}`
        };
      }

      const remainingPoints = dbPoints - pointsCost;
      const remainingTalents = dbTalents - talentsCost;

      // Update unlockables and deduct currency
      const updatedUnlockables = {
        ...(existingData.unlockables || {}),
        [unlockableId]: true
      };

      // Track purchase in history for transaction tracking
      const purchaseRecord = {
        unlockableId: unlockableId,
        pointsCost,
        talentsCost,
        timestamp: Date.now(),
        pointsAfter: remainingPoints,
        talentsAfter: remainingTalents
      };

      const updateData = {
        unlockables: updatedUnlockables,
        totalPoints: remainingPoints,
        lastPurchaseTimestamp: serverTimestamp(),
        purchaseHistory: arrayUnion(purchaseRecord)
      };

      // Only update talents field if talents were used
      if (talentsCost > 0) {
        updateData.talents = remainingTalents;
      }

      tx.update(ref, updateData);

      return {
        success: true,
        validatedData: {
          unlockables: updatedUnlockables,
          totalPoints: remainingPoints,
          talents: remainingTalents
        }
      };
    });
  } catch (error) {
    console.error('[dbService] Purchase FAILED:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Validate and record verse-of-day read
 * Prevents repeated claims
 */
export const recordVerseOfDayRead = async (userId) => {
  try {
    return await runTransaction(db, async tx => {
      const ref = doc(db, 'userProgress', userId);
      const snapshot = await tx.get(ref);
      const data = snapshot.data() || {};
      const today = dayKey();
      const lastRead = data.lastVerseOfDayRead;
      const priorDay = lastRead ? dayKey(lastRead) : null;
      const days = mergeStreakData(data.streakData, streakFromHistory(data.quizHistory || []),
        priorDay ? { [priorDay]: { marked: true, verseOfDayRead: true } } : {},
        { [today]: { marked: true, verseOfDayRead: true } });
      const currentStreak = countStreak(days);
      tx.update(ref, { streakData: days, currentStreak,
        longestStreak: Math.max(data.longestStreak || 0, longestStreak(days)),
        lastActiveDate: serverTimestamp(), lastActivityDate: serverTimestamp(),
        ...(priorDay === today ? {} : { lastVerseOfDayRead: serverTimestamp() }) });
      return { success: true, currentStreak, streakData: days };
    });
  } catch (error) {
    console.error('[dbService] Verse-of-day record FAILED:', error);
    return { success: false, error: error.message };
  }
};

// Save geography rewards atomically, preserving previously spent points.
export const saveGeoExpedition = async (userId, result, localDays) => {
  try {
    const { score, sessionId, mode } = result;
    if (!Number.isInteger(score) || score < 0 || score > 5000 ||
        !/^geo-\d+-[a-z0-9]+$/.test(sessionId) || !['map','trivia'].includes(mode)) {
      return {success:false,error:'Invalid expedition result.'};
    }
    const timestamp = Date.now(), type = 'bible-geoguesser';
    const ref = doc(db, 'userProgress', userId);
    return await runTransaction(db, async tx => {
      const snapshot = await tx.get(ref);
      if (!snapshot.exists()) return {success:false,error:'Progress account not found.'};
      const data = snapshot.data(), history = data.quizHistory || [];
      const prior = history.find(q => q.type === type && q.reference === sessionId);
      if (prior) return {success:true, points:prior.points, event:prior, totalPoints:data.totalPoints || 0, quizzesCompleted:data.quizzesCompleted || 0, streakData:data.streakData || {}, longestStreak:data.longestStreak || 0};
      const input = {type, reference:sessionId, timestamp};
      const validation = calculateValidatedPoints(input, Math.floor(score/100), history);
      if (validation.denied) return {success:false,error:validation.errors.join('; ')};
      const event = signEvent({type, reference:sessionId, verseId:sessionId, verseReference:sessionId, correct:score>0, timestamp, dateKey:dayKey(timestamp), points:validation.points, score, mode});
      const days = mergeStreakData(mergeStreakData(data.streakData, localDays), streakFromHistory([event]));
      const totalPoints = (Number(data.totalPoints)||0) + validation.points;
      const quizzesCompleted = (Number(data.quizzesCompleted)||0) + 1;
      const longest = Math.max(data.longestStreak || 0, longestStreak(days));
      tx.update(ref,{quizHistory:arrayUnion(event),totalPoints,quizzesCompleted,streakData:days,currentStreak:countStreak(days),longestStreak:longest,lastActiveDate:serverTimestamp(), lastActivityDate: serverTimestamp(),lastValidatedAt:serverTimestamp()});
      return {success:true,points:validation.points,event,totalPoints,quizzesCompleted,streakData:days,longestStreak:longest};
    });
  } catch (err) {
    console.error('Geography expedition save failed:',err);
    return {success:false,error:'Unable to save rewards. Check your connection.'};
  }
};
