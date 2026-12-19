import { doc, getDoc, updateDoc, arrayUnion, serverTimestamp, runTransaction } from 'firebase/firestore';
import { db } from './firebase';
import { inactivityAssessment } from './activityClock';
import { dayKey, mergeStreakData, streakFromHistory, countStreak, longestStreak } from './streakDays';
import {
  validateQuizSubmission,
  calculateValidatedPoints,
  recomputeTotalPoints,
  signEvent,
  validateCooldown,
  RATE_LIMITS
} from '../core/core/antiCheat/index.js';

export const getUserData = async (userId) => {
  try {
    console.log('[dbService] getUserData called for userId:', userId);
    const userDoc = await getDoc(doc(db, 'users', userId));
    const progressDoc = await getDoc(doc(db, 'userProgress', userId));

    const progressData = progressDoc.data();
    console.log('[dbService] Retrieved progress data from Firebase:', progressData);
    console.log('[dbService] Achievements in retrieved data:', progressData?.achievements);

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

export const addQuizResult = async (userId, quizData) => {
  try {
    console.log('[dbService] addQuizResult called with userId:', userId);
    console.log('[dbService] quizData.achievements:', quizData.achievements);

    // SECURITY: Get existing quiz history for validation
    const userDoc = await getDoc(doc(db, 'userProgress', userId));
    const existingData = userDoc.data() || {};
    const existingQuizHistory = existingData.quizHistory || [];

    // SERVER-SIDE VALIDATION: Validate quiz submission
    const validation = validateQuizSubmission(
      {
        type: quizData.type,
        reference: quizData.verseReference,
        answer: quizData.answer,
        timestamp: quizData.timestamp
      },
      existingQuizHistory
    );

    if (!validation.valid) {
      console.warn('[dbService] Quiz validation FAILED:', validation.errors);
      return {
        success: false,
        error: validation.errors.join('; '),
        validationErrors: validation.errors
      };
    }

    // SERVER-SIDE VALIDATION: Calculate validated points (don't trust client)
    const pointsValidation = calculateValidatedPoints(
      {
        type: quizData.type,
        reference: quizData.verseReference,
        timestamp: quizData.timestamp
      },
      quizData.points, // base points from client
      existingQuizHistory
    );

    if (pointsValidation.denied) {
      console.warn('[dbService] Points calculation denied:', pointsValidation.errors);
      return {
        success: false,
        error: pointsValidation.errors.join('; ')
      };
    }

    // Use validated points, not client-sent points
    const validatedPoints = pointsValidation.points;

    console.log('[dbService] Points validation:', {
      clientSent: quizData.points,
      validated: validatedPoints,
      diminishingMultiplier: pointsValidation.diminishingMultiplier
    });

    // Sign the quiz event with server timestamp
    const signedEvent = signEvent({
      verseId: quizData.verseId,
      verseReference: quizData.verseReference,
      type: quizData.type,
      correct: quizData.correct,
      timestamp: quizData.timestamp,
      dateKey: dayKey(quizData.timestamp) || dayKey(),
      points: validatedPoints // Use validated points
    });

    // RECOMPUTE totals from history (don't trust client)
    const updatedHistory = [...existingQuizHistory, signedEvent];
    const streakData = mergeStreakData(existingData.streakData, streakFromHistory(updatedHistory));
    const recomputedStreak = {
      streakData,
      currentStreak: countStreak(streakData),
      longestStreak: longestStreak(streakData)
    };
    const recomputedTotalPoints = recomputeTotalPoints(updatedHistory);

    const updateData = {
      quizHistory: arrayUnion(signedEvent),
      quizzesCompleted: updatedHistory.length,
      totalPoints: recomputedTotalPoints, // Use recomputed total
      currentStreak: recomputedStreak.currentStreak, // Use recomputed streak
      longestStreak: Math.max(
        recomputedStreak.longestStreak,
        existingData.longestStreak || 0
      ),
      streakData: recomputedStreak.streakData, // Use recomputed streak data
      lastActiveDate: serverTimestamp(), lastActivityDate: serverTimestamp(),
      lastValidatedAt: serverTimestamp() // Track when last validated
    };

    // Include achievements if present (trust client for achievements)
    if (quizData.achievements !== undefined) {
      updateData.achievements = quizData.achievements;
      console.log('[dbService] Adding achievements to updateData:', quizData.achievements);
    } else {
      console.log('[dbService] WARNING: quizData.achievements is undefined!');
    }

    // Include other progress fields if present (these are OK to trust)
    if (quizData.versesMemorized !== undefined) {
      updateData.versesMemorized = quizData.versesMemorized;
    }
    if (quizData.verseProgress !== undefined) {
      updateData.verseProgress = quizData.verseProgress;
    }
    if (quizData.unlockables !== undefined) {
      updateData.unlockables = quizData.unlockables;
    }
    if (quizData.newlyUnlockedAchievements !== undefined) {
      updateData.newlyUnlockedAchievements = quizData.newlyUnlockedAchievements;
    }
    if (quizData.achievementClickHistory !== undefined) {
      updateData.achievementClickHistory = quizData.achievementClickHistory;
    }
    if (quizData.studyPlanProgress !== undefined) {
      updateData.studyPlanProgress = quizData.studyPlanProgress;
    }
    if (quizData.currentLevel !== undefined) {
      updateData.currentLevel = quizData.currentLevel;
    }

    console.log('[dbService] Final updateData being sent to Firebase:', updateData);
    await updateDoc(doc(db, 'userProgress', userId), updateData);
    console.log('[dbService] Firebase update successful');

    // Return validated/recomputed values to client
    return {
      success: true,
      validatedData: {
        totalPoints: recomputedTotalPoints,
        currentStreak: recomputedStreak.currentStreak,
        longestStreak: updateData.longestStreak,
        streakData: recomputedStreak.streakData,
        pointsAwarded: validatedPoints,
        diminishingMultiplier: pointsValidation.diminishingMultiplier,
        quizzesCompleted: updatedHistory.length,
        currentLevel: updateData.currentLevel // Include level if provided
      }
    };
  } catch (error) {
    console.error('[dbService] Firebase update FAILED:', error);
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
    const userDoc = await getDoc(doc(db, 'userProgress', userId));
    const existingData = userDoc.data() || {};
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

    await updateDoc(doc(db, 'userProgress', userId), updateData);

    return {
      success: true,
      validatedData: {
        unlockables: updatedUnlockables,
        totalPoints: remainingPoints,
        talents: remainingTalents
      }
    };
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
