import { startLanguageProfileSync } from './services/languageProfile';
import { signUp, signIn, signInWithGoogle, signOut, onAuthChange, resetPassword } from './services/authService';
import { getUserData, addQuizResult, updateUserProgress, purchaseUnlockable, recordVerseOfDayRead, saveGeoExpedition } from './services/dbService';
import { simplifyText, TRANSLATION_STYLES, getComparisonLabel, isSimplificationRecommended } from './services/simplifiedMode';
import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { normalizeStreakData, mergeStreakData, streakFromHistory, countStreak } from './services/streakDays';
import {
  Trophy,
  Book,
  Calendar,
  Menu,
  X,
  LogOut,
  User,
  Settings,
  Flame,
  BarChart,
  TrendingUp,
  TrendingDown,
  Sword,
  GraduationCap,
  Lightbulb,
  Lock,
  Unlock,
  BookOpen,
  Scroll,
  Clock,
  Crown,
  RefreshCw,
  Heart,
  HelpCircle,
  Search,
  CheckCircle,
  Users,
  Wind,
  Wallet,
  Activity,
  Plus,
  FileText,
  AlertTriangle,
  Coins,
  Shield,
  ChevronDown,
  ChevronUp,
  MapPin,
  Sparkles,
  Gift,
  Award,
  Scale,
  ArrowLeft
} from 'lucide-react';
import BibleGeoGuesser from './components/BibleGeoGuesser';
import VerseScrambleQuiz from './components/VerseScrambleQuiz';
import BookOrderQuiz from './components/BookOrderQuiz';
import SwordDrillUltimate from './components/SwordDrillUltimate';
import BiblicalSpellingBee from './components/BiblicalSpellingBee';
import BiblicalBloodlines from './components/BiblicalBloodlines';
import BiblicalOrNah from './components/BiblicalOrNah';
import WordsOfJesus from './components/WordsOfJesus';
import StorylineQuiz from './components/StorylineQuiz';
import StableInput from './components/StableInput';
import CorrectToast from './components/CorrectToast';
import IncorrectToast from './components/IncorrectToast';
import GenericToast from './components/GenericToast';
import KoineGreekCourse from './components/KoineGreekCourse';
import AncientHebrewCourse from './components/AncientHebrewCourse';
import PaleoHebrewCourse from './components/PaleoHebrewCourse';
import AmharicCourse from './components/AmharicCourse';
import AramaicCourse from './components/AramaicCourse';
import HermeneuticsCourse from './components/HermeneuticsCourse';
import ApologeticsCourse from './components/ApologeticsCourse';
import BiblicalCanonCourse from './components/BiblicalCanonCourse';
import WorldReligionsCourse from './components/WorldReligionsCourse';
import DemonologyCourse from './components/DemonologyCourse';
import MosaicLawCourse from './components/MosaicLawCourse';
import BiblicalFeastDaysCourse from './components/BiblicalFeastDaysCourse';
import SecondTempleJudaismCourse from './components/SecondTempleJudaismCourse';
import PneumatologyCourse from './components/PneumatologyCourse';
import ChristologyCourse from './components/ChristologyCourse';
import BiblicalHermeneuticsCourse from './components/BiblicalHermeneuticsCourse';
import BiblicalExegeticalMethodsCourse from './components/BiblicalExegeticalMethodsCourse';
import TargumReader from './components/TargumReader';
import LearningPlan from './components/LearningPlan';
import DualCalendarDisplay from './components/DualCalendarDisplay';
import TutorialHelp from './components/TutorialHelp';
import WalkthroughTutorial from './components/WalkthroughTutorial';
import HebrewCalendarModal from './components/HebrewCalendarModal';
import ActivityCalendarModal from './components/ActivityCalendarModal';
import BibleReader from './components/BibleReader';
import PersonalVerseBank, { getPersonalQuizVerses } from './components/PersonalVerseBank';
import { personalVerseKey, choosePersonalReviewVerse, DAILY_REVIEW_SCOPE } from './services/personalVerseReview';
import { usePersonalBankSync } from './services/usePersonalBankSync';
import LoadingScreen from './components/LoadingScreen';
import BibleTrivia from './components/BibleTrivia';
import ChurchHistoryCourse from './components/ChurchHistoryCourse';
import KingsOfIsraelCourse from './components/KingsOfIsraelCourse';
import TextualCriticismCourse from './components/TextualCriticismCourse';
import BiblicalArchaeologyCourse from './components/BiblicalArchaeologyCourse';
import OldTestamentSurveyCourse from './components/OldTestamentSurveyCourse';
import NewTestamentSurveyCourse from './components/NewTestamentSurveyCourse';
import TextualTransmissionCourse from './components/TextualTransmissionCourse';
import BiblicalEthicsCourse from './components/BiblicalEthicsCourse';
import PhilosophyAssociateCourse from './components/PhilosophyAssociateCourse';
import ArgumentationCourse from './components/ArgumentationCourse';
import EschatologyCourse from './components/EschatologyCourse';
import CapstoneCourse from './components/CapstoneCourse';
import GreekICourse from './components/GreekICourse';
import HebrewICourse from './components/HebrewICourse';
import GreekIICourse from './components/GreekIICourse';
import HebrewIICourse from './components/HebrewIICourse';
import DiplomaCapstoneCourse from './components/DiplomaCapstoneCourse';
import WhyChristCourse from './components/WhyChristCourse';
import UnlockableLXX from './components/UnlockableLXX';
import UnlockableSinaiticus from './components/UnlockableSinaiticus';
import UnlockableMasoretic from './components/UnlockableMasoretic';
import UnlockableEliChallenge from './components/UnlockableEliChallenge';
import BibleWordSearch from './components/BibleWordSearch';
import GreekLexicon from './components/GreekLexicon';
import HebrewLexicon from './components/HebrewLexicon';
import VerseShareModal from './components/VerseShareModal';
import BibleDownloadManager from './components/BibleDownloadManager';
import EnhancedReviewModal from './components/EnhancedReviewModal';
import EnhancedReviewMultipleChoice from './components/EnhancedReviewMultipleChoice';
import { getRandomMemoryTip } from './data/memoryTips';
import { getAllReferencesForDifficulty } from './data/versesByDifficulty';
import { DAILY_VERSES_POOL } from './dailyVerses';
import { getLocalVerseByReference, getLocalVersesRange } from './services/localBibleProvider';
import { recordQuizAttempt } from './services/quizTracker';
import PracticeReview from './components/PracticeReview';
import SpiritualGiftsExam from './components/SpiritualGiftsExam';
import DailyMissionBoard from './components/DailyMissionBoard';
import ChallengeLadders from './components/ChallengeLadders';
import StreakChests from './components/StreakChests';
import FreeDailyChests from './components/FreeDailyChests';
import DailyChestsPage from './components/DailyChestsPage';
import BiblicalCrossword from './components/BiblicalCrossword';
import SharpAssistant from './components/SharpAssistant';
import SwordDrillWhatsNew, { WhatsNewTeaser } from './components/SwordDrillWhatsNew';
import MyLibrary from './components/MyLibrary';
import FocusCovenant from './components/FocusCovenant';
import FocusPauseOverlay from './components/FocusPauseOverlay';
import GuidedAccessInstructions from './components/GuidedAccessInstructions';
import FocusScoreResults from './components/FocusScoreResults';
import useFocusTracking from './hooks/useFocusTracking';
import StreakRedemptionOffer from './components/StreakRedemptionOffer';
import CourseWithFocus from './components/CourseWithFocus';
import { FocusProvider } from './contexts/FocusContext';
import AcademyAbout from './components/AcademyAbout';
import AcademyWorkspace from './components/AcademyWorkspace';
import {admissionBlock} from './services/academyWorkspace';
import CORE from "./core/core/index.js";

const {
  // Achievements
  ACHIEVEMENT_TIERS,
  ACHIEVEMENTS,
  ACHIEVEMENT_CONDITIONS,
  checkForNewAchievements,

  // Points
  POINT_SYSTEM,
  QUIZ_POINTS,
  calculateQuizPoints,
  getBonusPoints,
  getPenaltyPoints,

  // Levels
  LEVEL_REQUIREMENTS,
  checkLevelProgression,
  getLevelRequirements,
  getAllLevels,
  getNextLevel,

  // Quiz
  getQuizDifficulty,
  getTimeThreshold,
  getTimeLimit,
  getFillBlankConfig,
  getMultipleChoiceConfig,
  isTooFast,
  deservesSpeedBonus,
  getTimeScoreMultiplier,

  // Validation
  matchBiblicalReference,
  validateFillBlank,
  validateMultipleFillBlanks,
  validateMultipleChoice,
  calculateSimilarity,
  isCloseAnswer,

  // Verses
  DEFAULT_VERSE_FALLBACK,
  VERSE_DATABASE,
  getDailyVerse,
  getRandomVerse,
  getVerseByReference,
  getRandomVerses,
  verseExists,
  getTotalVerseCount,
  getVersePoolStats
} = CORE;
// Firebase Integration Note:
// In production, you'll need to:
// 1. Install: npm install firebase
// 2. Import Firebase services from './services/firebase'
// 3. Import auth functions from './services/authService'
// 4. Import db functions from './services/dbService'
// For now, this is a demo version with simulated Firebase calls

// Note: DEFAULT_VERSE_FALLBACK, VERSE_DATABASE, and ACHIEVEMENT_TIERS
// are now imported from './core' (private submodule)

// Local date string helper (YYYY-MM-DD in local time, not UTC)
const localDateString = (date = new Date()) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

// Normalize Firestore/Date/number timestamps to epoch ms
const normalizeTimestampValue = (ts) => {
  if (!ts) return null;
  if (typeof ts.toDate === 'function') return ts.toDate().getTime();
  if (typeof ts === 'object' && ts.seconds !== undefined) {
    return ts.seconds * 1000 + Math.floor((ts.nanoseconds || 0) / 1e6);
  }
  const num = Number(ts);
  return Number.isFinite(num) ? num : null;
};

const WEEK_MS = 7 * 86400000;
const DEFAULT_TALENTS_WEEKLY_GROWTH = 0.02;

const getConversionAmountPoints = (conversion = {}) => {
  const amount = Number(conversion.amount ?? conversion.pointsInvested ?? 0);
  return Number.isFinite(amount) ? Math.max(0, amount) : 0;
};

const getConversionGrowthRate = (conversion = {}) => {
  const rate = Number(conversion.growthRate);
  return Number.isFinite(rate) && rate >= 0 ? rate : DEFAULT_TALENTS_WEEKLY_GROWTH;
};

const calculateConversionTalentsValue = (conversion = {}, now = Date.now()) => {
  const startedAt = Number(conversion.startedAt);
  const safeStartedAt = Number.isFinite(startedAt) ? startedAt : now;
  const elapsedMs = Math.max(0, now - safeStartedAt);
  const weeksElapsed = elapsedMs / WEEK_MS;
  const initialTalents = getConversionAmountPoints(conversion) / 500;
  const growthRate = getConversionGrowthRate(conversion);
  const grown = initialTalents * Math.pow(1 + growthRate, weeksElapsed);
  return parseFloat(Math.max(initialTalents, grown).toFixed(2));
};

// Point Economy Constants
const ECONOMY = {
  MISSED_DAY_TAX: 10, // Daily upkeep if no activity
  HINT_COST: 3, // Cost per hint
  SKIP_COST: 50, // Cost to skip a question
  RETRY_PENALTY: 0.5, // Multiply reward by this per retry
  TIME_DECAY_DAYS: 3, // Days before decay starts
  TIME_DECAY_AMOUNT: 5, // Points lost per day of inactivity
  WRONG_ANSWER_PENALTY: 5, // Small deduction per wrong answer
  RAPID_FIRE_WINDOW: 3000, // 3 seconds
  RAPID_FIRE_PENALTY: 15, // Extra penalty for rapid wrong answers

  POWER_UPS: {
    DOUBLE_POINTS: { cost: 100, duration: 600000, multiplier: 2, name: 'Double Points' }, // 10 min
    STREAK_FREEZE: { cost: 150, duration: 86400000, name: 'Streak Freeze' }, // 24 hours
    EXTRA_TIME: { cost: 50, duration: 600000, extraTime: 60, name: 'Extra Time' }, // 10 min, +60sec
    POINT_SHIELD: { cost: 200, duration: 1800000, name: 'Point Shield' }, // 30 min, no penalties
    STREAK_REDEMPTION: { name: 'Streak Redemption', special: true }, // Cost is dynamic: 1/3 pts (or 1/2 if repeated < 8 days); max 2 redemptions per 30 days
    ATTEMPT_RESET: { name: 'Attempt Reset', baseCost: 50 } // Dynamic cost: 50 pts (1st), 100 pts (2nd); max 2/day
  }
};

const SUPPORTED_TRANSLATIONS = ['ESV','KJV','ASV','WEB','YLT'];
const normalizeTranslation = (t) => {
  const raw = (t || '').toUpperCase().trim();
  const normalized = raw.replace(/[\s-]+/g, '_');
  return SUPPORTED_TRANSLATIONS.includes(normalized) ? normalized : 'ESV';
};

// Calculate active boost multiplier
const getActiveBoostMultiplier = (activeBoosts) => {
  let multiplier = 1;
  const now = Date.now();

  activeBoosts.forEach(boost => {
    if (boost.expiresAt > now && boost.multiplier) {
      multiplier *= boost.multiplier;
    }
  });

  return multiplier;
};

// Calculate multiplier for Keys of Understanding (e.g., temporary boosts)
const getKeysBoostMultiplier = (activeBoosts) => {
  const now = Date.now();
  let multiplier = 1;

  (activeBoosts || []).forEach(boost => {
    if (boost.type === 'KEYS_BOOST' && boost.expiresAt > now && boost.keysMultiplier) {
      multiplier *= boost.keysMultiplier;
    }
  });

  return multiplier;
};

// Check if point shield is active
const hasPointShield = (activeBoosts) => {
  const now = Date.now();
  return activeBoosts.some(boost => boost.type === 'POINT_SHIELD' && boost.expiresAt > now);
};

// Note: LEVEL_REQUIREMENTS, ACHIEVEMENTS, POINT_SYSTEM, and QUIZ_POINTS
// are now imported from './core' (private submodule)

// Progress Meters Component
const ProgressMeters = ({ userData, isEliChallenge = false }) => {
  // Ensure currentLevel is a string, not an object
  let currentLevel = userData.currentLevel || 'Beginner';
  if (typeof currentLevel === 'object') {
    currentLevel = 'Beginner'; // Fallback if corrupted
  }
  const requirements = LEVEL_REQUIREMENTS[currentLevel];
  const nextLevel = requirements?.nextLevel;
  const progressRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Small delay to trigger animation after component mounts
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 100);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    if (progressRef.current) {
      observer.observe(progressRef.current);
    }

    return () => {
      clearTimeout(timer);
      if (progressRef.current) {
        observer.unobserve(progressRef.current);
      }
    };
  }, []);

  if (!nextLevel && !isEliChallenge) {
    // Max level reached (but not in Eli Challenge mode)
    return (
      <div className="bg-gradient-to-br from-purple-900/30 to-indigo-900/30 border-2 border-purple-500/50 rounded-2xl p-6">
        <div className="text-center">
          <h3 className="text-2xl font-bold text-amber-400 mb-2 flex items-center justify-center gap-2">
            <Trophy size={28} />
            Elite Master Achieved! 
          </h3>
          <p className="text-slate-300">You've reached the highest level!</p>
        </div>
      </div>
    );
  }

  // Special display for Eli Challenge mode
  if (isEliChallenge) {
    return (
      <div className="relative bg-gradient-to-br from-amber-900/40 to-yellow-900/40 border-2 border-amber-500/70 rounded-2xl p-6 overflow-hidden">
        {/* Pulsing amber background effect */}
        <div className="absolute inset-0 bg-amber-500/20 animate-pulse"></div>

        <div className="relative z-10">
          <h3 className="text-xl font-bold text-amber-300 mb-2 flex items-center justify-center gap-2">
            <Flame size={24} className="text-amber-400 animate-pulse" />
            Eli Challenge Mode
            <Flame size={24} className="text-amber-400 animate-pulse" />
          </h3>
          <p className="text-center text-amber-200 text-sm mb-6 font-semibold">
            Ultimate Biblical Mastery
          </p>

          <div className="space-y-5">
            {/* All three meters filled and pulsing amber */}
            {[
              { icon: Book, label: 'Verses Mastered', color: 'amber' },
              { icon: Trophy, label: 'Quizzes Completed', color: 'amber' },
              { icon: Flame, label: 'Streak Days', color: 'amber' }
            ].map(({ icon: Icon, label, color }, index) => (
              <div key={label}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-amber-200 text-sm font-semibold flex items-center gap-2">
                    <Icon size={16} className="text-amber-400" />
                    {label}
                  </span>
                  <span className="text-amber-200 text-sm font-bold"></span>
                </div>
                <div className="relative h-8 bg-slate-800/80 rounded-full border-2 border-amber-600/50 overflow-hidden shadow-inner">
                  <div
                    className="absolute inset-y-0 left-0 bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-400 rounded-full animate-pulse"
                    style={{
                      width: '100%',
                      boxShadow: '0 0 30px rgba(245, 158, 11, 0.8)',
                      transition: 'none'
                    }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-white/30 to-transparent"></div>
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 text-center">
            <p className="text-amber-200 text-sm font-bold animate-pulse">
               ALL LIMITS REMOVED 
            </p>
          </div>
        </div>
      </div>
    );
  }

  const versesProgress = Math.min(userData.versesMemorized, requirements.versesMastered);
  const versesPercent = requirements.versesMastered > 0 ? (versesProgress / requirements.versesMastered) * 100 : 0;

  const quizzesProgress = Math.min(userData.quizzesCompleted, requirements.quizzesCompleted);
  const quizzesPercent = requirements.quizzesCompleted > 0 ? (quizzesProgress / requirements.quizzesCompleted) * 100 : 0;

  const streakProgress = Math.min(userData.currentStreak, requirements.streakDays);
  const streakPercent = requirements.streakDays > 0 ? (streakProgress / requirements.streakDays) * 100 : 0;

  return (
    <div ref={progressRef} className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border-2 border-amber-500/30 rounded-2xl p-6">
      <h3 className="text-xl font-bold text-amber-400 mb-2 flex items-center justify-center gap-2">
        <TrendingUp size={24} />
        Progress to {nextLevel}
      </h3>
      <p className="text-center text-slate-400 text-sm mb-6">
        Current Level: <span className="text-amber-400 font-semibold">{currentLevel} {ACHIEVEMENT_TIERS[currentLevel].icon}</span>
      </p>

      <div className="space-y-5">
        {/* Verses Mastered Meter */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-slate-300 text-sm font-semibold flex items-center gap-2">
              <Book size={16} className="text-red-400" />
              Verses Mastered
            </span>
            <span className="text-slate-300 text-sm font-bold">
              {versesProgress}/{requirements.versesMastered}
            </span>
          </div>
          <div className="relative h-8 bg-slate-800 rounded-full border-2 border-slate-700 overflow-hidden shadow-inner">
            <div
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-red-600 via-red-500 to-red-400 rounded-full"
              style={{
                width: isVisible ? `${versesPercent}%` : '0%',
                transition: 'width 1.5s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: versesPercent > 0 ? '0 0 20px rgba(239, 68, 68, 0.6)' : 'none'
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-white/20 to-transparent"></div>
            </div>
          </div>
        </div>

        {/* Quizzes Completed Meter */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-slate-300 text-sm font-semibold flex items-center gap-2">
              <Trophy size={16} className="text-blue-400" />
              Quizzes Completed
            </span>
            <span className="text-slate-300 text-sm font-bold">
              {quizzesProgress}/{requirements.quizzesCompleted}
            </span>
          </div>
          <div className="relative h-8 bg-slate-800 rounded-full border-2 border-slate-700 overflow-hidden shadow-inner">
            <div
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-blue-600 via-blue-500 to-blue-400 rounded-full"
              style={{
                width: isVisible ? `${quizzesPercent}%` : '0%',
                transition: 'width 1.5s cubic-bezier(0.4, 0, 0.2, 1) 0.2s',
                boxShadow: quizzesPercent > 0 ? '0 0 20px rgba(59, 130, 246, 0.6)' : 'none'
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-white/20 to-transparent"></div>
            </div>
          </div>
        </div>

        {/* Streak Days Meter */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-slate-300 text-sm font-semibold flex items-center gap-2">
              <Flame size={16} className="text-green-400" />
              Streak Days
            </span>
            <span className="text-slate-300 text-sm font-bold">
              {streakProgress}/{requirements.streakDays}
            </span>
          </div>
          <div className="relative h-8 bg-slate-800 rounded-full border-2 border-slate-700 overflow-hidden shadow-inner">
            <div
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-green-600 via-green-500 to-green-400 rounded-full"
              style={{
                width: isVisible ? `${streakPercent}%` : '0%',
                transition: 'width 1.5s cubic-bezier(0.4, 0, 0.2, 1) 0.4s',
                boxShadow: streakPercent > 0 ? '0 0 20px rgba(34, 197, 94, 0.6)' : 'none'
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-white/20 to-transparent"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Overall Progress Message */}
      {versesPercent === 100 && quizzesPercent === 100 && streakPercent === 100 && (
        <div className="mt-4 bg-gradient-to-r from-amber-500/20 to-yellow-500/20 border-2 border-amber-400/50 rounded-lg p-3 text-center">
          <p className="text-amber-400 font-bold text-sm animate-pulse">
             Ready to level up! Complete one more quiz to advance to {nextLevel}!
          </p>
        </div>
      )}
    </div>
  );
};

// Use the same dated records as Firebase, including legacy boolean records.
const readStreakData = () => {
  try {
    const readings = JSON.parse(localStorage.getItem('verseOfDayRead') || '{}');
    const readingDays = Object.fromEntries(Object.entries(readings).filter(([date, read]) => read === true && /^\d{4}-\d{2}-\d{2}$/.test(date)).map(([date]) => [date, { marked: true, verseOfDayRead: true }]));
    return mergeStreakData(JSON.parse(localStorage.getItem('streakData') || '{}'), readingDays);
  }
  catch (_) { return {}; }
};

const calculateCurrentStreak = () => countStreak(readStreakData());

// Helper function to calculate mastered verses count (requires 4+ quiz types mastered)
const calculateMasteredVerses = (verseProgress) => {
  if (!verseProgress || typeof verseProgress !== 'object') return 0;

  return Object.values(verseProgress).filter(progress => {
    const correctCount = progress.correctCount || 0;
    const incorrectCount = progress.incorrectCount || 0;
    const totalAttempts = correctCount + incorrectCount;
    const accuracy = totalAttempts > 0 ? (correctCount / totalAttempts) * 100 : 0;

    // Count successful quiz types
    const quizTypes = progress.quizTypes || {};
    const successfulQuizTypes = Object.values(quizTypes).filter(qt =>
      qt.correct >= 3 && qt.incorrect === 0
    ).length;

    // Verse is mastered if: 90%+ accuracy, 5+ correct, AND 4+ quiz types mastered
    return accuracy >= 90 && correctCount >= 5 && successfulQuizTypes >= 4;
  }).length;
};

// Helper function to update streak data after quiz completion
const updateStreakData = (isCorrect, quizType, reference, points) => {
  const today = new Date();
  const dateString = localDateString(today);
  const streakData = readStreakData();

  // Create detailed quiz entry
  const quizEntry = {
    verseReference: reference || 'N/A',
    type: quizType,
    correct: isCorrect,
    points: points,
    timestamp: today.toISOString(),
    dateKey: dateString
  };

  // Initialize or update day's data
  if (!streakData[dateString]) {
    streakData[dateString] = {
      marked: isCorrect, // Only mark as completed if correct
      quizCount: 1,
      quizzes: [quizEntry],
      timestamp: today.toISOString()
    };
  } else {
    // Update existing day
    streakData[dateString].quizCount = (streakData[dateString].quizCount || 0) + 1;
    if (isCorrect) {
      streakData[dateString].marked = true; // Mark as complete on first correct answer
    }
    // Add quiz to the day's quiz array
    if (!streakData[dateString].quizzes) {
      streakData[dateString].quizzes = [];
    }
    streakData[dateString].quizzes.push(quizEntry);
  }

  // Save to localStorage
  localStorage.setItem('streakData', JSON.stringify(streakData));

  // Return updated streak count if quiz was correct
  if (isCorrect) {
    return calculateCurrentStreak();
  }
  return calculateCurrentStreak(); // Incorrect answers never erase a marked day.
};

// Daily quiz limiter - 5 quizzes per quiz type per day
const DAILY_QUIZ_LIMIT = 5;

const getDailyQuizCounts = () => {
  const today = localDateString();
  const dailyQuizData = JSON.parse(localStorage.getItem('dailyQuizCounts') || '{}');

  // Clean up old data (keep only today's data)
  const cleanData = dailyQuizData[today] || {};
  localStorage.setItem('dailyQuizCounts', JSON.stringify({ [today]: cleanData }));

  return cleanData;
};

const incrementQuizCount = (quizType) => {
  const today = localDateString();
  const dailyQuizData = JSON.parse(localStorage.getItem('dailyQuizCounts') || '{}');

  if (!dailyQuizData[today]) {
    dailyQuizData[today] = {};
  }

  if (!dailyQuizData[today][quizType]) {
    dailyQuizData[today][quizType] = 0;
  }

  dailyQuizData[today][quizType]++;

  // Clean up old dates
  const cleanData = { [today]: dailyQuizData[today] };
  localStorage.setItem('dailyQuizCounts', JSON.stringify(cleanData));

  return dailyQuizData[today][quizType];
};

const canTakeQuiz = (quizType) => {
  const counts = getDailyQuizCounts();
  const currentCount = counts[quizType] || 0;
  return currentCount < DAILY_QUIZ_LIMIT;
};

const getRemainingQuizzes = (quizType) => {
  const counts = getDailyQuizCounts();
  const currentCount = counts[quizType] || 0;
  return Math.max(0, DAILY_QUIZ_LIMIT - currentCount);
};

// --- Attempt Reset powerup helpers ---
const ATTEMPT_RESET_COSTS = [50, 100]; // 1st purchase: 50 pts, 2nd: 100 pts (max 2/day)
const CORE_QUIZ_TYPES = ['fill-blank', 'multiple-choice', 'reference-recall', 'verse-scramble', 'verse-detective'];

const getAttemptResetPurchasesToday = () => {
  const today = localDateString();
  const data = JSON.parse(localStorage.getItem('attemptResetPurchases') || '{}');
  return data[today] || 0;
};

// Returns cost of next Attempt Reset, or null if daily limit (2) reached
const getAttemptResetCost = () => {
  const purchases = getAttemptResetPurchasesToday();
  return purchases < ATTEMPT_RESET_COSTS.length ? ATTEMPT_RESET_COSTS[purchases] : null;
};

const incrementAttemptResetPurchases = () => {
  const today = localDateString();
  const data = JSON.parse(localStorage.getItem('attemptResetPurchases') || '{}');
  const newCount = (data[today] || 0) + 1;
  localStorage.setItem('attemptResetPurchases', JSON.stringify({ [today]: newCount }));
};

// Resets all core quiz type counts so user gets their 5 attempts back
const resetAllDailyAttempts = () => {
  const today = localDateString();
  localStorage.setItem('dailyQuizCounts', JSON.stringify({ [today]: {} }));
};

const hasEarlyBirdRewardToday = () => !!localStorage.getItem(`earlyBirdReset_${localDateString()}`);
const claimEarlyBirdReward = () => localStorage.setItem(`earlyBirdReset_${localDateString()}`, '1');

// --- Streak Redemption dynamic pricing ---
const STREAK_REDEMPTION_WINDOW = 30 * 24 * 60 * 60 * 1000; // 30 days
const STREAK_REDEMPTION_REPEAT_THRESHOLD = 8 * 24 * 60 * 60 * 1000; // 8 days

/**
 * Returns redemption eligibility, cost, and context for the Streak Redemption powerup.
 * Cost = 1/3 of current points (first/spaced redemption) or 1/2 (repeat within 8 days).
 * Blocked entirely after 2 redemptions in the last 30 days.
 */
const getStreakRedemptionInfo = (userData) => {
  const now = Date.now();
  const history = (userData.streakRedemptionHistory || [])
    .map(t => (typeof t?.toMillis === 'function' ? t.toMillis() : Number(t)))
    .filter(Boolean);

  const recentRedemptions = history.filter(t => now - t < STREAK_REDEMPTION_WINDOW);
  const recentCount = recentRedemptions.length;

  if (recentCount >= 2) {
    // Find when the oldest of the two most recent will expire from the 30-day window
    const sorted = [...recentRedemptions].sort((a, b) => a - b);
    const oldestRecent = sorted[sorted.length - 2] ?? sorted[0];
    const unlocksAt = oldestRecent + STREAK_REDEMPTION_WINDOW;
    return { allowed: false, reason: 'limit', recentCount, unlocksAt };
  }

  const lastRedemption = recentRedemptions.length > 0 ? Math.max(...recentRedemptions) : null;
  const isQuickRepeat = lastRedemption !== null && (now - lastRedemption < STREAK_REDEMPTION_REPEAT_THRESHOLD);
  const currentPoints = userData.totalPoints || 0;
  const cost = Math.max(1, isQuickRepeat
    ? Math.floor(currentPoints / 2)
    : Math.floor(currentPoints / 3));

  return { allowed: true, cost, isQuickRepeat, recentCount, lastRedemption };
};

// Helper function to check and apply inactivity penalties
const calculateInactivityPenalty = () => {
  const lastActivityDate = localStorage.getItem('lastActivityDate');
  if (!lastActivityDate) return 0;

  const today = new Date();
  const lastActivity = new Date(lastActivityDate);
  const daysSinceActivity = Math.floor((today - lastActivity) / (1000 * 60 * 60 * 24));

  if (daysSinceActivity > 1 && daysSinceActivity <= 7) {
    return POINT_SYSTEM.PENALTIES.inactiveDay * (daysSinceActivity - 1);
  } else if (daysSinceActivity > 7) {
    return POINT_SYSTEM.PENALTIES.inactiveDay * 7; // Max 7 days penalty
  }

  return 0;
};

// Helper function to award bonus points
const awardBonusPoints = (bonusType, multiplier = 1) => {
  const bonusPoints = POINT_SYSTEM.BONUSES[bonusType];
  return bonusPoints ? bonusPoints * multiplier : 0;
};

// Helper function to check if a course section has been completed and award points (one-time only)
const awardCourseSectionPoints = (userData, setUserData, courseName, sectionId, sectionTitle) => {
  const sectionKey = `${courseName}:${sectionId}`;
  const completedSections = userData.completedCourseSections || {};

  // Check if this section has already been completed
  if (completedSections[sectionKey]) {
    return {
      pointsEarned: 0,
      isFirstCompletion: false,
      message: ` ${sectionTitle} Complete!\n\nYou've already earned points for this section.\nYou can repeat it anytime for practice!`
    };
  }

  // First time completing this section - award 100 points and 1 Scroll
  const pointsEarned = POINT_SYSTEM.BONUSES.courseLesson; // 100 points
  const scrollsEarned = 1; // 1 Scroll per section

  // Mark section as completed
  setUserData(prev => ({
    ...prev,
    completedCourseSections: {
      ...(prev.completedCourseSections || {}),
      [sectionKey]: {
        completedAt: new Date().toISOString(),
        title: sectionTitle
      }
    },
    totalPoints: prev.totalPoints + pointsEarned,
    scrolls: (prev.scrolls || 0) + scrollsEarned
  }));

  const scrollsBoost = Math.min((userData.scrolls || 0) + scrollsEarned, 100);
  return {
    pointsEarned,
    isFirstCompletion: true,
    message: ` ${sectionTitle} Complete!\n\n+${pointsEarned} points earned!\n+${scrollsEarned} 📜 Scroll\n\nGreat work on completing this lesson!\n\nScrolls Bonus: +${scrollsBoost}% points on all quizzes!\nNew Balance: ${userData.totalPoints + pointsEarned} points`
  };
};

// Note: checkForNewAchievements now imported from './core' (private submodule)

// Local persistence helpers for guest/offline progress
const PROGRESS_STORAGE_KEY = 'swordDrillProgress';
const LAST_TRANSLATION_KEY = 'lastSelectedTranslation';
const ONBOARDING_TUTORIAL_COMPLETED_KEY = 'sd_onboarding_tutorial_completed_v1';

const saveProgressToLocalStorage = (progress) => {
  try {
    // Normalize timestamps before saving
    const payload = {
      ...progress,
      lastVerseOfDayRead: normalizeTimestampValue(progress.lastVerseOfDayRead),
      mannaLastUpdated: normalizeTimestampValue(progress.mannaLastUpdated),
      keysLastReset: normalizeTimestampValue(progress.keysLastReset),
      lastActivityDate: normalizeTimestampValue(progress.lastActivityDate)
    };
    // Remove large/transient fields that don't belong in localStorage
    delete payload.quizHistory;
    // Personal Bank uses a separate account-scoped cache and cloud queue.
    delete payload.personalMemoryVerses;
    delete payload.personalVerseGroups;
    delete payload.personalVerseReviews;
    delete payload.personalBankSync;
    delete payload.personalStudyPassages;
    delete payload.personalPassageProgress;
    delete payload.personalRecitationProgress;
    delete payload.personalWorkspaceItems;
    delete payload.personalProphecyProgress;
    delete payload.personalKnowledgeProgress;

    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(payload));
  } catch (error) {
    console.error('[LocalStorage] Failed to save progress', error);
  }
};

const loadProgressFromLocalStorage = () => {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (error) {
    console.error('[LocalStorage] Failed to parse saved progress', error);
    return null;
  }
};

const isProgressPayloadEmpty = (value) => {
  if (value === null || value === undefined) return true;
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value !== 'object') {
    if (typeof value === 'boolean') return value === false;
    if (typeof value === 'number') return value === 0;
    if (typeof value === 'string') return value.trim().length === 0;
    return !value;
  }

  const keys = Object.keys(value);
  if (keys.length === 0) return true;
  return keys.every((k) => isProgressPayloadEmpty(value[k]));
};

const buildCourseProgressBackfill = (mergedProgress = {}, remoteProgress = {}) => {
  const updates = {};
  const progressKeyPattern = /Progress$/;
  const keys = new Set([...Object.keys(mergedProgress || {}), ...Object.keys(remoteProgress || {})]);

  keys.forEach((key) => {
    if (!progressKeyPattern.test(key)) return;
    const mergedValue = mergedProgress?.[key];
    const remoteValue = remoteProgress?.[key];

    if (!mergedValue || typeof mergedValue !== 'object') return;
    if (!isProgressPayloadEmpty(mergedValue) && isProgressPayloadEmpty(remoteValue)) {
      updates[key] = mergedValue;
    }
  });

  return updates;
};

const extractCourseProgressFields = (progress = {}) => {
  const out = {};
  Object.entries(progress || {}).forEach(([key, value]) => {
    if (/Progress$/u.test(key) && value && typeof value === 'object') {
      out[key] = value;
    }
  });
  return out;
};

// Merge local (offline/guest) progress with remote (Firebase) progress
const mergeProgressRecords = (localProgress = {}, remoteProgress = {}, localStreakValue = 0) => {
  const isEmptyProgressValue = (value) => {
    if (value === null || value === undefined) return true;
    if (Array.isArray(value)) return value.length === 0;
    if (typeof value !== 'object') {
      if (typeof value === 'boolean') return value === false;
      if (typeof value === 'number') return value === 0;
      if (typeof value === 'string') return value.trim().length === 0;
      return !value;
    }

    const keys = Object.keys(value);
    if (keys.length === 0) return true;
    return keys.every((k) => isEmptyProgressValue(value[k]));
  };

  const mergeCourseProgressValue = (localValue, remoteValue) => {
    if (localValue === undefined) return remoteValue;
    if (remoteValue === undefined) return localValue;

    const localEmpty = isEmptyProgressValue(localValue);
    const remoteEmpty = isEmptyProgressValue(remoteValue);

    if (remoteEmpty && !localEmpty) return localValue;
    if (localEmpty && !remoteEmpty) return remoteValue;

    if (Array.isArray(localValue) && Array.isArray(remoteValue)) {
      const merged = [...localValue, ...remoteValue];
      const seen = new Set();
      return merged.filter((item) => {
        const key = item && typeof item === 'object'
          ? JSON.stringify(item)
          : `${typeof item}:${String(item)}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    }

    if (
      localValue &&
      remoteValue &&
      typeof localValue === 'object' &&
      typeof remoteValue === 'object' &&
      !Array.isArray(localValue) &&
      !Array.isArray(remoteValue)
    ) {
      const merged = {};
      const keys = new Set([...Object.keys(localValue), ...Object.keys(remoteValue)]);
      keys.forEach((key) => {
        merged[key] = mergeCourseProgressValue(localValue[key], remoteValue[key]);
      });
      return merged;
    }

    return remoteValue;
  };

  const normalizeQuizHistory = (arr = []) => {
    return arr.map(q => {
      const ts = q.timestamp || q.ts || q.date;
      const d = ts ? new Date(ts) : null;
      const dateKey = q.dateKey || (d && !isNaN(d) ? localDateString(d) : null);
      return { ...q, dateKey };
    });
  };

  const achievements = Array.from(new Set([
    ...(remoteProgress.achievements || []),
    ...(localProgress.achievements || [])
  ]));

  const newlyUnlockedAchievements = Array.from(new Set([
    ...(remoteProgress.newlyUnlockedAchievements || []),
    ...(localProgress.newlyUnlockedAchievements || [])
  ]));

  const achievementClickHistory = {
    ...(localProgress.achievementClickHistory || {}),
    ...(remoteProgress.achievementClickHistory || {})
  };

  // Merge ALL unlockables (not just hardcoded ones) - includes courses, translations, etc.
  const unlockables = {
    ...(localProgress.unlockables || {}),
    ...(remoteProgress.unlockables || {}),
    // Ensure default unlockables exist
    lxx: (localProgress.unlockables?.lxx || remoteProgress.unlockables?.lxx) || false,
    masoretic: (localProgress.unlockables?.masoretic || remoteProgress.unlockables?.masoretic) || false,
    sinaiticus: (localProgress.unlockables?.sinaiticus || remoteProgress.unlockables?.sinaiticus) || false,
    smithDictionary: (localProgress.unlockables?.smithDictionary || remoteProgress.unlockables?.smithDictionary) || false,
    bloodlines: (localProgress.unlockables?.bloodlines || remoteProgress.unlockables?.bloodlines) || false,
    kjvStrongs: (localProgress.unlockables?.kjvStrongs || remoteProgress.unlockables?.kjvStrongs) || false,
    bookOfEnoch: (localProgress.unlockables?.bookOfEnoch || remoteProgress.unlockables?.bookOfEnoch) || false,
    bookOfJubilees: (localProgress.unlockables?.bookOfJubilees || remoteProgress.unlockables?.bookOfJubilees) || false
  };

  // Merge quiz history (local + remote)
  const quizHistory = [
    ...normalizeQuizHistory(localProgress.quizHistory || []),
    ...normalizeQuizHistory(remoteProgress.quizHistory || [])
  ];

  const verseProgress = {
    ...(localProgress.verseProgress || {}),
    ...(remoteProgress.verseProgress || {})
  };

  const currentStreak = Math.max(
    localStreakValue || 0,
    remoteProgress.currentStreak || 0,
    localProgress.currentStreak || 0,
    calculateCurrentStreak()
  );

  // Merge investments (prefer remote, fallback to local)
  const investments = remoteProgress.investments ?? localProgress.investments ?? [];

  // Merge purchase history (combine both local and remote)
  const purchaseHistory = [
    ...(localProgress.purchaseHistory || []),
    ...(remoteProgress.purchaseHistory || [])
  ];

  // Merge hint purchases (combine both local and remote)
  const hintPurchases = [
    ...(localProgress.hintPurchases || []),
    ...(remoteProgress.hintPurchases || [])
  ];

  // Merge active boosts (prefer remote, fallback to local)
  const activeBoosts = remoteProgress.activeBoosts ?? localProgress.activeBoosts ?? [];

  // Account created (prefer remote, fallback to local, default to now)
  const accountCreated = remoteProgress.accountCreated || localProgress.accountCreated || Date.now();

  // Merge last course location (prefer the most recent updatedAt timestamp)
  const lastCourseLocation = (() => {
    const localLoc = localProgress.lastCourseLocation;
    const remoteLoc = remoteProgress.lastCourseLocation;
    if (localLoc && remoteLoc) {
      const localTime = localLoc.updatedAt || 0;
      const remoteTime = remoteLoc.updatedAt || 0;
      return localTime >= remoteTime ? localLoc : remoteLoc;
    }
    return localLoc || remoteLoc || null;
  })();

  // Merge spiritual gifts exam results (prefer remote, fallback to local)
  const spiritualGiftsResults = remoteProgress.spiritualGiftsResults || localProgress.spiritualGiftsResults || null;

  // Merge completed courses array (combine both)
  const completedCourses = Array.from(new Set([
    ...(localProgress.completedCourses || []),
    ...(remoteProgress.completedCourses || [])
  ]));

  // Dynamically merge ALL course progress keys (any key ending in "Progress")
  // This ensures new courses are automatically preserved without needing manual additions
  const allCourseProgress = {};
  const progressKeyPattern = /Progress$/;
  const allKeys = new Set([...Object.keys(localProgress), ...Object.keys(remoteProgress)]);
  allKeys.forEach(key => {
    if (!progressKeyPattern.test(key)) return;

    const localValue = localProgress[key];
    const remoteValue = remoteProgress[key];
    const hasObjectValue =
      (localValue && typeof localValue === 'object') ||
      (remoteValue && typeof remoteValue === 'object');

    if (hasObjectValue) {
      allCourseProgress[key] = mergeCourseProgressValue(localValue, remoteValue);
    }
  });

  // Merge verse-of-day read timestamp (newest wins)
  const remoteLastVerse = normalizeTimestampValue(remoteProgress.lastVerseOfDayRead);
  const localLastVerse = normalizeTimestampValue(localProgress.lastVerseOfDayRead);
  const lastVerseOfDayRead = Math.max(remoteLastVerse || 0, localLastVerse || 0) || null;
  const normalizedMannaLastUpdated = normalizeTimestampValue(remoteProgress.mannaLastUpdated) || normalizeTimestampValue(localProgress.mannaLastUpdated) || null;
  const normalizedKeysLastReset = normalizeTimestampValue(remoteProgress.keysLastReset) || normalizeTimestampValue(localProgress.keysLastReset) || null;
  const lastActivityDate = normalizeTimestampValue(remoteProgress.lastActivityDate) || normalizeTimestampValue(localProgress.lastActivityDate) || Date.now();

  const manna = remoteProgress.manna ?? localProgress.manna ?? 0;
  const mannaEarningActive = remoteProgress.mannaEarningActive ?? localProgress.mannaEarningActive ?? false;
  const mannaRedemptionsToday = remoteProgress.mannaRedemptionsToday ?? localProgress.mannaRedemptionsToday ?? 0;
  const talents = Math.max(localProgress.talents || 0, remoteProgress.talents || 0);
  const mergedTalentConversions = [
    ...(Array.isArray(remoteProgress.talentsConversions) ? remoteProgress.talentsConversions : []),
    ...(Array.isArray(localProgress.talentsConversions) ? localProgress.talentsConversions : [])
  ];
  const talentsConversions = Array.from(
    new Map(
      mergedTalentConversions
        .filter((conversion) => conversion && conversion.id)
        .map((conversion) => [conversion.id, conversion])
    ).values()
  );
  const keys = Math.max(localProgress.keys || 0, remoteProgress.keys || 0);
  const currentIncorrectStreak = remoteProgress.currentIncorrectStreak ?? localProgress.currentIncorrectStreak ?? 0;
  const scrolls = Math.max(localProgress.scrolls || 0, remoteProgress.scrolls || 0);
  const usernameChangeCount = remoteProgress.usernameChangeCount ?? localProgress.usernameChangeCount ?? 0;

  const lastSelected = (() => {
    try { return localStorage.getItem(LAST_TRANSLATION_KEY); } catch (_) { return null; }
  })();
  const preferredTranslation = normalizeTranslation(
    lastSelected ||
    remoteProgress.selectedTranslation ||
    localProgress.selectedTranslation ||
    'ESV'
  );
    const safeTranslation = preferredTranslation;

    return {
      // Spread all course progress first (so explicit fields below can override if needed)
      ...allCourseProgress,
      name: remoteProgress.name || localProgress.name || 'Guest',
    versesMemorized: Math.max(localProgress.versesMemorized || 0, remoteProgress.versesMemorized || 0),
    quizzesCompleted: Math.max(localProgress.quizzesCompleted || 0, remoteProgress.quizzesCompleted || 0),
    currentStreak,
    // Points are spendable currency; prefer remote when available to avoid inflating from stale local cache.
    totalPoints: remoteProgress.totalPoints ?? localProgress.totalPoints ?? 0,
    achievements,
    selectedTranslation: safeTranslation,
    includeApocrypha: remoteProgress.includeApocrypha ?? localProgress.includeApocrypha ?? false,
    verseProgress,
    // Preserve the Personal Bank across login hydration.
    personalMemoryVerses: localProgress.personalMemoryVerses ?? remoteProgress.personalMemoryVerses ?? [],
    personalVerseGroups: localProgress.personalVerseGroups ?? remoteProgress.personalVerseGroups ?? [],
    personalVerseReviews: localProgress.personalVerseReviews ?? remoteProgress.personalVerseReviews ?? {},
    currentLevel: remoteProgress.currentLevel || localProgress.currentLevel || 'Beginner',
    lastCourseLocation,
    unlockables,
    spiritualGiftsResults,
    lastVerseOfDayRead,
    newlyUnlockedAchievements,
    achievementClickHistory,
    quizHistory,
    purchaseHistory,
    hintPurchases,
    investments,
    activeBoosts,
    accountCreated,
    completedCourses,
    scrolls,
    talents,
    talentsConversions,
    manna,
    mannaLastUpdated: normalizedMannaLastUpdated || Date.now(),
    mannaEarningActive,
    mannaRedemptionsToday,
    keys,
    keysLastReset: normalizedKeysLastReset || Date.now(),
    currentIncorrectStreak,
    usernameChangeCount,
    lastActivityDate
    };
  };

const SwordDrillApp = () => {
  // Course admission costs (1 Talent = 500 Points)
  const COURSE_ADMISSION = {
    'greek-course': { talents: 1, points: 300, name: 'Biblical Greek Survey (Koine)', icon: GraduationCap, color: 'indigo', description: 'Optional review of Greek I–II topics; not a prerequisite or degree credit' },
    'hebrew-course': { talents: 1, points: 300, name: 'Biblical Hebrew Survey', icon: GraduationCap, color: 'amber', description: 'Optional review of Hebrew I–II topics; not a prerequisite or degree credit' },
    'paleo-hebrew-course': { talents: 1, points: 300, name: 'Paleo-Hebrew', icon: Scroll, color: 'orange', description: 'Ancient Script & Symbols' },
    'amharic-course': { talents: 1, points: 300, name: 'አማርኛ Amharic', icon: BookOpen, color: 'emerald', description: 'Ethiopian Language & Dictionary' },
    'aramaic-course': { talents: 1, points: 300, name: 'ܐܪܡܝܐ Aramaic', icon: Book, color: 'cyan', description: 'Language of Jesus' },
    'hermeneutics-course': { talents: 1, points: 300, name: 'Hermeneutics', icon: Lightbulb, color: 'teal', description: 'Biblical Interpretation' },
    'church-history-course': { talents: 1, points: 300, name: 'Church History', icon: Book, color: 'purple', description: 'From Genesis to Early Church' },
    'kings-of-israel-course': { talents: 1, points: 300, name: 'Kings of Israel', icon: Crown, color: 'blue', description: 'Rulers & Prophets' },
    'textual-criticism-course': { talents: 1, points: 300, name: 'Textual Criticism', icon: Search, color: 'slate', description: 'Manuscript Analysis' },
    'apologetics-course': { talents: 1, points: 300, name: 'Apologetics', icon: Shield, color: 'indigo', description: 'Defending the Faith' },
    'biblical-canon-course': { talents: 2, points: 0, name: 'Biblical Canons', icon: BookOpen, color: 'violet', description: 'Scripture Canon History' },
    'biblical-archaeology-course': { talents: 2, points: 0, name: 'Biblical Archaeology', icon: MapPin, color: 'amber', description: 'Archaeological Evidence & Antiquity' },
    'world-religions-course': { talents: 2, points: 0, courseNumber: 'BIB 310', name: 'World Religions', icon: Scroll, color: 'amber', description: 'Origins, claims, and biblical evaluation', credits: 3 },
    // Associate-Level Courses with Academic Course Numbers
    'biblical-hermeneutics-course': { talents: 2, points: 0, courseNumber: 'BIB 101', name: 'Biblical Hermeneutics', icon: Lightbulb, color: 'purple', description: 'Principles of Biblical Interpretation', credits: 3 },
    'biblical-exegetical-methods-course': { talents: 2, points: 0, courseNumber: 'BIB 102', name: 'Exegetical Methods', icon: BookOpen, color: 'emerald', description: 'Methods of Biblical Exegesis', credits: 3 },
    'old-testament-survey-course': { talents: 2, points: 0, courseNumber: 'BIB 110', name: 'Old Testament Survey', icon: BookOpen, color: 'orange', description: 'Overview of OT Books & Themes', credits: 3 },
    'new-testament-survey-course': { talents: 2, points: 0, courseNumber: 'BIB 120', name: 'New Testament Survey', icon: BookOpen, color: 'blue', description: 'Overview of NT Books & Themes', credits: 3 },
    'second-temple-judaism-course': { talents: 2, points: 0, courseNumber: 'BIB 210', name: 'Second Temple Judaism', icon: BookOpen, color: 'blue', description: 'Judaism from Exile to AD 70', credits: 3 },
    'biblical-archaeology-associate-course': { talents: 2, points: 0, courseNumber: 'BIB 220', name: 'Biblical Archaeology', icon: MapPin, color: 'yellow', description: 'Archaeological Evidence & History', credits: 3 },
    'textual-transmission-course': { talents: 2, points: 0, courseNumber: 'BIB 230', name: 'Textual Transmission & Manuscripts', icon: Scroll, color: 'emerald', description: 'Manuscripts & Biblical Transmission', credits: 3 },
    'feast-days-course': { talents: 1, points: 0, courseNumber: 'BIB 215', name: 'Biblical Feast Days', icon: Calendar, color: 'purple', description: 'Sacred Times & Appointed Feasts', credits: 0, isElective: true },
    'mosaic-law-course': { talents: 2, points: 0, courseNumber: 'BIB 240', name: 'Mosaic Law', icon: Scroll, color: 'yellow', description: 'Torah: Covenant & Commandments', credits: 3 },
    'christology-course': { talents: 2, points: 0, courseNumber: 'BIB 250', name: 'Christology', icon: Crown, color: 'amber', description: 'Doctrine of Christ & His Nature', credits: 3 },
    'pneumatology-course': { talents: 2, points: 0, courseNumber: 'BIB 260', name: 'Pneumatology', icon: Flame, color: 'cyan', description: 'Doctrine of the Holy Spirit', credits: 3 },
    'demonology-course': { talents: 2, points: 0, courseNumber: 'BIB 270', name: 'Demonology', icon: Shield, color: 'red', description: 'NT Demonology Survey + Exegesis', credits: 3 },
    'biblical-ethics-course': { talents: 2, points: 0, courseNumber: 'BIB 280', name: 'Biblical Ethics', icon: Scale, color: 'rose', description: 'Moral Principles & Christian Living', credits: 3 },
    'philosophy-associate-course': { talents: 2, points: 0, courseNumber: 'PHIL 290', name: 'Biblical Philosophy', icon: Lightbulb, color: 'violet', description: 'Faith, Reason, Metaphysics & Ethics', credits: 3 },
    'argumentation-course': { talents: 2, points: 0, courseNumber: 'PHIL 291', name: 'Christian Argumentation', icon: Shield, color: 'blue', description: 'Logic, Fallacies & Apologetics Application', credits: 3 },
    'eschatology-course': { talents: 2, points: 0, courseNumber: 'THEO 290', name: 'Biblical Eschatology', icon: Sparkles, color: 'amber', description: 'Last Things: Kingdom, Resurrection & New Creation', credits: 3 },
    'capstone-course': { talents: 3, points: 0, courseNumber: 'BIB 299', name: 'Capstone Seminar', icon: GraduationCap, color: 'indigo', description: 'Integrative Research Paper & Final Project', credits: 3 },
    // Biblical Languages (Associate-Appropriate)
    'greek-i-course': { talents: 2, points: 0, courseNumber: 'GREK 101', name: 'Biblical Greek I', icon: BookOpen, color: 'indigo', description: 'Foundations of New Testament Koine Greek · choose Greek I or Hebrew I for the Associate requirement', credits: 3 },
    'greek-ii-course': { talents: 2, points: 0, courseNumber: 'GREK 102', name: 'Biblical Greek II', icon: BookOpen, color: 'indigo', description: 'Intermediate grammar & New Testament reading · requires Greek I', credits: 3 },
    'hebrew-i-course': { talents: 2, points: 0, courseNumber: 'HEBR 101', name: 'Biblical Hebrew I', icon: BookOpen, color: 'amber', description: 'Foundations of Biblical Hebrew · choose Hebrew I or Greek I for the Associate requirement', credits: 3 },
    'hebrew-ii-course': { talents: 2, points: 0, courseNumber: 'HEBR 102', name: 'Biblical Hebrew II', icon: BookOpen, color: 'amber', description: 'Intermediate grammar & Hebrew Bible reading · requires Hebrew I', credits: 3 },
    'why-christ-course': { talents: 0, points: 0, name: 'Why Christ?', icon: BookOpen, color: 'amber', description: 'Diploma elective · Mercy, Torah, diaspora, and Messiah', isElective: true },
    'diploma-capstone-course': { talents: 4, points: 0, name: 'Diploma Capstone', icon: GraduationCap, color: 'amber', description: 'Advanced Research Paper & Thesis' }
  };

  // Ancient Manuscripts Pricing (flexible payment options)
  const MANUSCRIPT_PRICING = {
    'lxx': {
      name: 'Septuagint (LXX)',
      description: 'Ancient Greek Old Testament (285-132 BC)',
      color: 'purple',
      options: [
        { points: 5000, talents: 0, label: '5000 points' },
        { points: 2500, talents: 5, label: '2500 pts + 5 Talents' },
        { points: 0, talents: 10, label: '10 Talents' }
      ]
    },
    'masoretic': {
      name: 'Masoretic Text (WLC)',
      description: 'Westminster Leningrad Codex (1008 AD)',
      color: 'amber',
      options: [
        { points: 7500, talents: 0, label: '7500 points' },
        { points: 3750, talents: 7.5, label: '3750 pts + 7.5 Talents' },
        { points: 0, talents: 15, label: '15 Talents' }
      ]
    },
    'sinaiticus': {
      name: 'Codex Sinaiticus',
      description: '4th Century Greek Bible (330-360 AD)',
      color: 'blue',
      options: [
        { points: 10000, talents: 0, label: '10000 points' },
        { points: 5000, talents: 10, label: '5000 pts + 10 Talents' },
        { points: 0, talents: 20, label: '20 Talents' }
      ]
    }
  };

  // Course Completion Badges - Unique medals for each course
  const COURSE_BADGES = {
    'greek-course': {
      id: 'greek-course',
      name: 'Greek Survey Scholar',
      symbol: 'Ω',
      emoji: '🏛️',
      color: 'indigo',
      gradient: 'from-indigo-600 to-purple-600',
      borderColor: 'border-indigo-500',
      textColor: 'text-indigo-400',
      glowColor: 'shadow-indigo-500/50',
      description: 'Completed the Biblical Greek survey',
      achievement: 'Passed the optional Greek survey'
    },
    'hebrew-course': {
      id: 'hebrew-course',
      name: 'Hebrew Survey Scholar',
      symbol: 'א',
      emoji: '📜',
      color: 'amber',
      gradient: 'from-amber-600 to-orange-600',
      borderColor: 'border-amber-500',
      textColor: 'text-amber-400',
      glowColor: 'shadow-amber-500/50',
      description: 'Completed the Biblical Hebrew survey',
      achievement: 'Passed the optional Hebrew survey'
    },
    'paleo-hebrew-course': {
      id: 'paleo-hebrew-course',
      name: 'Ancient Script Sage',
      symbol: '𐤀',
      emoji: '🗿',
      color: 'orange',
      gradient: 'from-orange-600 to-red-600',
      borderColor: 'border-orange-500',
      textColor: 'text-orange-400',
      glowColor: 'shadow-orange-500/50',
      description: 'Mastered Paleo-Hebrew',
      achievement: 'Completed all lessons in Paleo-Hebrew Script'
    },
    'amharic-course': {
      id: 'amharic-course',
      name: 'Ethiopian Linguist',
      symbol: 'አ',
      emoji: '🇪🇹',
      color: 'emerald',
      gradient: 'from-emerald-600 to-teal-600',
      borderColor: 'border-emerald-500',
      textColor: 'text-emerald-400',
      glowColor: 'shadow-emerald-500/50',
      description: 'Mastered Amharic',
      achievement: 'Completed all lessons in Amharic Language'
    },
    'aramaic-course': {
      id: 'aramaic-course',
      name: 'Aramaic Master',
      symbol: 'ܐ',
      emoji: '🕊️',
      color: 'cyan',
      gradient: 'from-cyan-600 to-blue-600',
      borderColor: 'border-cyan-500',
      textColor: 'text-cyan-400',
      glowColor: 'shadow-cyan-500/50',
      description: 'Mastered Aramaic',
      achievement: 'Completed all lessons in the Language of Jesus'
    },
    'hermeneutics-course': {
      id: 'hermeneutics-course',
      name: 'Hermeneutics Scholar',
      symbol: '⚖️',
      emoji: '📖',
      color: 'teal',
      gradient: 'from-teal-600 to-cyan-600',
      borderColor: 'border-teal-500',
      textColor: 'text-teal-400',
      glowColor: 'shadow-teal-500/50',
      description: 'Master of Biblical Interpretation',
      achievement: 'Completed all Hermeneutics lessons'
    },
    'church-history-course': {
      id: 'church-history-course',
      name: 'Church Historian',
      symbol: '⛪',
      emoji: '📚',
      color: 'purple',
      gradient: 'from-purple-600 to-indigo-600',
      borderColor: 'border-purple-500',
      textColor: 'text-purple-400',
      glowColor: 'shadow-purple-500/50',
      description: 'Master of Church History',
      achievement: 'Completed all Church History lessons'
    },
    'kings-of-israel-course': {
      id: 'kings-of-israel-course',
      name: 'Royal Chronicler',
      symbol: '👑',
      emoji: '⚔️',
      color: 'blue',
      gradient: 'from-blue-600 to-indigo-600',
      borderColor: 'border-blue-500',
      textColor: 'text-blue-400',
      glowColor: 'shadow-blue-500/50',
      description: 'Expert on Israel\'s Kings',
      achievement: 'Completed all Kings of Israel lessons'
    },
    'textual-criticism-course': {
      id: 'textual-criticism-course',
      name: 'Manuscript Scholar',
      symbol: '🔍',
      emoji: '📃',
      color: 'slate',
      gradient: 'from-slate-600 to-gray-600',
      borderColor: 'border-slate-500',
      textColor: 'text-slate-400',
      glowColor: 'shadow-slate-500/50',
      description: 'Master of Textual Criticism',
      achievement: 'Completed all Textual Criticism lessons'
    },
    'apologetics-course': {
      id: 'apologetics-course',
      name: 'Defender of Faith',
      symbol: '🛡️',
      emoji: '⚔️',
      color: 'indigo',
      gradient: 'from-indigo-600 to-blue-600',
      borderColor: 'border-indigo-500',
      textColor: 'text-indigo-400',
      glowColor: 'shadow-indigo-500/50',
      description: 'Master Apologist',
      achievement: 'Completed all Apologetics lessons'
    },
    'biblical-canon-course': {
      id: 'biblical-canon-course',
      name: 'Canon Authority',
      symbol: '📜',
      emoji: '✨',
      color: 'violet',
      gradient: 'from-violet-600 to-purple-600',
      borderColor: 'border-violet-500',
      textColor: 'text-violet-400',
      glowColor: 'shadow-violet-500/50',
      description: 'Master of Biblical Canon',
      achievement: 'Completed all Biblical Canon lessons'
    },
    'biblical-archaeology-course': {
      id: 'biblical-archaeology-course',
      name: 'Master Archaeologist',
      symbol: '⛏️',
      emoji: '🏛️',
      color: 'amber',
      gradient: 'from-amber-600 to-orange-600',
      borderColor: 'border-amber-500',
      textColor: 'text-amber-400',
      glowColor: 'shadow-amber-500/50',
      description: 'Biblical Archaeology Scholar',
      achievement: 'Completed all Biblical Archaeology lessons'
    },
    'world-religions-course': {
      id: 'world-religions-course',
      name: 'World Religions Scholar',
      symbol: 'ðŸŒ',
      emoji: 'ðŸ—ºï¸',
      color: 'amber',
      gradient: 'from-amber-600 to-orange-600',
      borderColor: 'border-amber-500',
      textColor: 'text-amber-400',
      glowColor: 'shadow-amber-500/50',
      description: 'Comparative Religion Scholar',
      achievement: 'Completed all World Religions lessons'
    },
    'demonology-course': {
      id: 'demonology-course',
      name: 'Spiritual Warfare Scholar',
      symbol: '🛡️',
      emoji: '⚔️',
      color: 'red',
      gradient: 'from-red-600 to-orange-600',
      borderColor: 'border-red-500',
      textColor: 'text-red-400',
      glowColor: 'shadow-red-500/50',
      description: 'NT Demonology Expert',
      achievement: 'Completed all Demonology lessons (Associate Level)'
    },
    'feast-days-course': {
      id: 'feast-days-course',
      name: 'Keeper of Appointed Times',
      symbol: '📅',
      description: 'Completed Biblical Feast Days course',
      achievement: 'Completed all Feast Days lessons'
    },
    'mosaic-law-course': {
      id: 'mosaic-law-course',
      name: 'Torah Scholar',
      symbol: '📜',
      emoji: '⚖️',
      color: 'yellow',
      gradient: 'from-yellow-600 to-amber-600',
      borderColor: 'border-yellow-500',
      textColor: 'text-yellow-400',
      glowColor: 'shadow-yellow-500/50',
      description: 'Mosaic Law Expert',
      achievement: 'Completed all Mosaic Law lessons (Associate Level)'
    },
    'second-temple-judaism-course': {
      id: 'second-temple-judaism-course',
      name: 'Second Temple Scholar',
      symbol: '🏛️',
      emoji: '⛪',
      color: 'blue',
      gradient: 'from-blue-600 to-indigo-600',
      borderColor: 'border-blue-500',
      textColor: 'text-blue-400',
      glowColor: 'shadow-blue-500/50',
      description: 'Second Temple Judaism Expert',
      achievement: 'Completed all Second Temple Judaism lessons (Associate Level)'
    },
    'pneumatology-course': {
      id: 'pneumatology-course',
      name: 'Spirit Scholar',
      symbol: '🕊️',
      emoji: '🔥',
      color: 'cyan',
      gradient: 'from-cyan-600 to-blue-600',
      borderColor: 'border-cyan-500',
      textColor: 'text-cyan-400',
      glowColor: 'shadow-cyan-500/50',
      description: 'Pneumatology Expert',
      achievement: 'Completed all Pneumatology lessons (Associate Level)'
    },
    'christology-course': {
      id: 'christology-course',
      name: 'Christology Scholar',
      symbol: '👑',
      emoji: '✝️',
      color: 'amber',
      gradient: 'from-amber-600 to-yellow-600',
      borderColor: 'border-amber-500',
      textColor: 'text-amber-400',
      glowColor: 'shadow-amber-500/50',
      description: 'Christology Expert',
      achievement: 'Completed all Christology lessons (Associate Level)'
    },
    'biblical-hermeneutics-course': {
      id: 'biblical-hermeneutics-course',
      name: 'Hermeneutics Scholar',
      symbol: '💡',
      emoji: '📖',
      color: 'purple',
      gradient: 'from-purple-600 to-violet-600',
      borderColor: 'border-purple-500',
      textColor: 'text-purple-400',
      glowColor: 'shadow-purple-500/50',
      description: 'Biblical Hermeneutics Expert',
      achievement: 'Completed all Biblical Hermeneutics lessons (Associate Level)'
    },
    'biblical-exegetical-methods-course': {
      id: 'biblical-exegetical-methods-course',
      name: 'Exegesis Scholar',
      symbol: '📚',
      emoji: '🔍',
      color: 'emerald',
      gradient: 'from-emerald-600 to-green-600',
      borderColor: 'border-emerald-500',
      textColor: 'text-emerald-400',
      glowColor: 'shadow-emerald-500/50',
      description: 'Biblical Exegetical Methods Expert',
      achievement: 'Completed all Biblical Exegetical Methods lessons (Associate Level)'
    },
    'old-testament-survey-course': {
      id: 'old-testament-survey-course',
      name: 'OT Survey Scholar',
      symbol: '📖',
      emoji: '🕎',
      color: 'orange',
      gradient: 'from-orange-600 to-amber-600',
      borderColor: 'border-orange-500',
      textColor: 'text-orange-400',
      glowColor: 'shadow-orange-500/50',
      description: 'Old Testament Survey Expert',
      achievement: 'Completed all Old Testament Survey lessons (Associate Level)'
    },
    'new-testament-survey-course': {
      id: 'new-testament-survey-course',
      name: 'NT Survey Scholar',
      symbol: '✝️',
      emoji: '📘',
      color: 'blue',
      gradient: 'from-blue-600 to-indigo-600',
      borderColor: 'border-blue-500',
      textColor: 'text-blue-400',
      glowColor: 'shadow-blue-500/50',
      description: 'New Testament Survey Expert',
      achievement: 'Completed all New Testament Survey lessons (Associate Level)'
    },
    'textual-transmission-course': {
      id: 'textual-transmission-course',
      name: 'Textual Scholar',
      symbol: '📜',
      emoji: '🔬',
      color: 'emerald',
      gradient: 'from-emerald-600 to-teal-600',
      borderColor: 'border-emerald-500',
      textColor: 'text-emerald-400',
      glowColor: 'shadow-emerald-500/50',
      description: 'Textual Transmission Expert',
      achievement: 'Completed all Textual Transmission lessons (Associate Level)'
    },
    'biblical-archaeology-course': {
      id: 'biblical-archaeology-course',
      name: 'Archaeology Scholar',
      symbol: '🏛️',
      emoji: '⛏️',
      color: 'yellow',
      gradient: 'from-yellow-600 to-amber-600',
      borderColor: 'border-yellow-500',
      textColor: 'text-yellow-400',
      glowColor: 'shadow-yellow-500/50',
      description: 'Biblical Archaeology Expert',
      achievement: 'Completed all Biblical Archaeology lessons (Associate Level)'
    },
    'biblical-ethics-course': {
      id: 'biblical-ethics-course',
      name: 'Ethics Scholar',
      symbol: '⚖️',
      emoji: '❤️',
      color: 'rose',
      gradient: 'from-rose-600 to-pink-600',
      borderColor: 'border-rose-500',
      textColor: 'text-rose-400',
      glowColor: 'shadow-rose-500/50',
      description: 'Biblical Ethics Expert',
      achievement: 'Completed all Biblical Ethics lessons (Associate Level)'
    },
    'philosophy-associate-course': {
      id: 'philosophy-associate-course',
      name: 'Philosopher-Theologian',
      symbol: '🔭',
      emoji: '💡',
      color: 'violet',
      gradient: 'from-violet-600 to-purple-600',
      borderColor: 'border-violet-500',
      textColor: 'text-violet-400',
      glowColor: 'shadow-violet-500/50',
      description: 'Master of Biblical Philosophy',
      achievement: 'Completed all Biblical Philosophy lessons (Associate Level)'
    },
    'argumentation-course': {
      id: 'argumentation-course',
      name: 'Logician of the Faith',
      symbol: '⚔️',
      emoji: '🔷',
      color: 'blue',
      gradient: 'from-blue-600 to-cyan-600',
      borderColor: 'border-blue-500',
      textColor: 'text-blue-400',
      glowColor: 'shadow-blue-500/50',
      description: 'Master of Christian Argumentation',
      achievement: 'Completed all Christian Argumentation & Logic lessons (Associate Level)'
    },
    'eschatology-course': {
      id: 'eschatology-course',
      name: 'Herald of Last Things',
      symbol: '🌅',
      emoji: '⚡',
      color: 'amber',
      gradient: 'from-amber-600 to-orange-600',
      borderColor: 'border-amber-500',
      textColor: 'text-amber-400',
      glowColor: 'shadow-amber-500/50',
      description: 'Scholar of Biblical Eschatology',
      achievement: 'Completed all Biblical Eschatology lessons (Associate Level)'
    },
    'greek-i-course': {
      id: 'greek-i-course',
      name: 'Greek I Scholar',
      symbol: 'Ω',
      emoji: '🏛️',
      color: 'indigo',
      gradient: 'from-indigo-600 to-purple-600',
      borderColor: 'border-indigo-500',
      textColor: 'text-indigo-400',
      glowColor: 'shadow-indigo-500/50',
      description: 'Koine Greek I Expert',
      achievement: 'Completed all Koine Greek I lessons (Associate Level)'
    },
    'greek-ii-course': {
      id: 'greek-ii-course',
      name: 'Greek II Scholar',
      symbol: 'Î©Î©',
      emoji: 'ðŸ“˜',
      color: 'indigo',
      gradient: 'from-indigo-600 to-purple-600',
      borderColor: 'border-indigo-500',
      textColor: 'text-indigo-400',
      glowColor: 'shadow-indigo-500/50',
      description: 'Koine Greek II Expert',
      achievement: 'Completed all Koine Greek II lessons (Associate Level)'
    },
    'hebrew-i-course': {
      id: 'hebrew-i-course',
      name: 'Hebrew I Scholar',
      symbol: 'א',
      emoji: '✡️',
      color: 'amber',
      gradient: 'from-amber-600 to-yellow-600',
      borderColor: 'border-amber-500',
      textColor: 'text-amber-400',
      glowColor: 'shadow-amber-500/50',
      description: 'Biblical Hebrew I Expert',
      achievement: 'Completed all Biblical Hebrew I lessons (Associate Level)'
    },
    'hebrew-ii-course': {
      id: 'hebrew-ii-course',
      name: 'Hebrew II Scholar',
      symbol: '××',
      emoji: 'ðŸ“œ',
      color: 'amber',
      gradient: 'from-amber-600 to-yellow-600',
      borderColor: 'border-amber-500',
      textColor: 'text-amber-400',
      glowColor: 'shadow-amber-500/50',
      description: 'Biblical Hebrew II Expert',
      achievement: 'Completed all Biblical Hebrew II lessons (Associate Level)'
    },
    'capstone-course': {
      id: 'capstone-course',
      name: 'Associate Graduate',
      symbol: '🎓',
      emoji: '🏆',
      color: 'indigo',
      gradient: 'from-indigo-600 to-purple-600',
      borderColor: 'border-indigo-500',
      textColor: 'text-indigo-400',
      glowColor: 'shadow-indigo-500/50',
      description: 'Capstone Project Complete',
      achievement: 'Completed the Associate Level Capstone (Research Paper)'
    },
    'diploma-capstone-course': {
      id: 'diploma-capstone-course',
      name: 'Diploma Graduate',
      symbol: '🏅',
      emoji: '🎖️',
      color: 'amber',
      gradient: 'from-amber-600 to-orange-600',
      borderColor: 'border-amber-500',
      textColor: 'text-amber-400',
      glowColor: 'shadow-amber-500/50',
      description: 'Diploma Capstone Complete',
      achievement: 'Completed the Diploma Level Capstone (Advanced Research Paper)'
    }
  };

  const [currentView, setCurrentView] = useState('home');
  const pullStart = useRef(null);
  const headerRef = useRef(null);
  const [pullDistance, setPullDistance] = useState(0);
  const [pullRefreshing, setPullRefreshing] = useState(false);
  const onPullStart = (e) => {
    pullStart.current = null;
    if (currentView !== 'home' || showMenu || pullRefreshing || e.touches.length !== 1 || window.scrollY > 1 || e.target.closest('button,input,textarea,select,[role="dialog"],[data-no-pull-refresh]')) return;
    pullStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, distance: 0 };
  };
  const onPullMove = (e) => {
    const start = pullStart.current;
    if (!start) return;
    if (e.touches.length !== 1) { pullStart.current = null; setPullDistance(0); return; }
    const dy = e.touches[0].clientY - start.y;
    const dx = e.touches[0].clientX - start.x;
    if (window.scrollY > 1 || Math.abs(dx) > Math.max(20, dy)) {
      pullStart.current = null; setPullDistance(0); return;
    }
    start.distance = Math.max(0, Math.min(110, dy * 0.55));
    setPullDistance(start.distance);
  };
  const onPullEnd = () => {
    const ready = (pullStart.current?.distance || 0) >= 65;
    pullStart.current = null;
    if (ready) {
      setPullRefreshing(true);
      // Allow the loading indicator to paint before starting navigation.
      window.setTimeout(() => window.location.reload(), 650);
    } else { setPullDistance(0); }
  };
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showWalkthrough, setShowWalkthrough] = useState(false);
  const [isMandatoryWalkthrough, setIsMandatoryWalkthrough] = useState(false);
  const [showCoursesDropdown, setShowCoursesDropdown] = useState(false);
  const [showAssociateCourses, setShowAssociateCourses] = useState(false);
  const [showDiplomaCourses, setShowDiplomaCourses] = useState(false);
  const [expandedMenuSections, setExpandedMenuSections] = useState({
    train: true,
    study: true,
    dailyRewards: true,
    plansCalendar: true,
    achievementsRewards: true,
    profileProgress: true,
    tutorialHelp: true,
    settings: true
  });
  const [verseDetectiveData, setVerseDetectiveData] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const languageProfileUid = currentUser?.uid;
  useEffect(() => startLanguageProfileSync(languageProfileUid), [languageProfileUid]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSuccess, setResetSuccess] = useState(false);
  const [showHebrewCalendar, setShowHebrewCalendar] = useState(false);
  const [showActivityCalendar, setShowActivityCalendar] = useState(false);
  const [showBibleReader, setShowBibleReader] = useState(false);
  const [showCurrencyInfo, setShowCurrencyInfo] = useState(null); // Track which currency info modal to show (points, manna, talents, keys, scrolls)
  const [showPersonalQuizModal, setShowPersonalQuizModal] = useState(false);
  const [personalQuizGroupId, setPersonalQuizGroupId] = useState(null);
  const [dailyReviewMode, setDailyReviewMode] = useState(null);
  const [openStudyInitially,setOpenStudyInitially]=useState(false);
  const [initialResearchNote,setInitialResearchNote]=useState(null);
  const [initialSharpPrompt,setInitialSharpPrompt]=useState(null);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [hasHydratedProgress, setHasHydratedProgress] = useState(false);
  const [bibleStudyPlans, setBibleStudyPlans] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [showPlanDetail, setShowPlanDetail] = useState(false);
  const [planVerseTexts, setPlanVerseTexts] = useState([]);
  const [planVerseLoading, setPlanVerseLoading] = useState(false);
  const [planVerseError, setPlanVerseError] = useState('');
  const [currentDayIndex, setCurrentDayIndex] = useState(0);
  const [dayVerseText, setDayVerseText] = useState('');

  // Purchase confirmation modal
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [purchaseModalData, setPurchaseModalData] = useState(null);

  // Verse sharing
  const [showShareModal, setShowShareModal] = useState(false);
  const [verseToShare, setVerseToShare] = useState(null);

  // Secret Early Bird reward modal
  const [showEarlyBirdReward, setShowEarlyBirdReward] = useState(false);

  // Achievement unlock states
  const [showAchievementUnlock, setShowAchievementUnlock] = useState(null);
  const [hasUnviewedAchievements, setHasUnviewedAchievements] = useState(
    localStorage.getItem('hasUnviewedAchievements') === 'true'
  );
  const [achievementsLastViewed, setAchievementsLastViewed] = useState(
    localStorage.getItem('achievementsLastViewed') || null
  );

  const [baseUserData, setUserData] = useState({
    name: 'Guest',
    versesMemorized: 0,
    quizzesCompleted: 0,
    currentStreak: 0, // Will be loaded from localStorage in useEffect to prevent bouncing
    streakLostAt: null, // Timestamp when streak was lost (for 24-hour redemption window)
    streakRedemptionOfferStartedAt: null, // Starts when redemption offer is shown first time
    lastKnownStreak: 0, // Store the streak value before it was lost
    totalPoints: 0,
    achievements: [],
    selectedTranslation: 'ESV',
    includeApocrypha: false,
    simplifiedMode: false, // Modernize archaic language in public domain translations
    verseProgress: {}, // NEW: Track progress for each verse
    currentLevel: 'Beginner', // Track user's current level
    lastCourseLocation: null, // Track last course/lesson visited for resume
    completedCourseSections: {}, // Track completed course sections for one-time 100pt rewards
    unlockables: {
      lxx: false,        // Septuagint (Greek OT) - Unlock at 5000 pts
      masoretic: false,  // Masoretic Text (Hebrew OT) - Unlock at 7500 pts
      sinaiticus: false, // Codex Sinaiticus - Unlock at 10000 pts
      targumJonathan: false, // Targum Jonathan (Prophets) - Unlock at 6000 pts
      targumOnkelos: false, // Targum Onkelos (Torah) - Unlock at 6000 pts
      smithDictionary: false, // Smith's Bible Dictionary - Unlock at 500 pts
      bloodlines: false, // Bible Bloodlines unlock
      kjvStrongs: false // KJV with Strong's numbers (interlinear)
    },
    spiritualGiftsResults: null,
    kingsOfIsraelProgress: { beginner: [], intermediate: [], advanced: [] },
    ancientHebrewProgress: { beginner: [], intermediate: [], advanced: [] },
    hermeneuticsProgress: { beginner: [], intermediate: [], advanced: [] },
    koineGreekProgress: { completedLessons: { beginner: [], intermediate: [], advanced: [] } },
    amharicProgress: { completedLessons: { level1: [], level2: [], level3: [] }, completedLevels: [] },
    geezProgress: { completedLessons: { level1: [], level2: [], level3: [] }, completedLevels: [] },
    aramaicProgress: { completedLessons: { level1: [], level2: [], level3: [] }, completedLevels: [] },
    paleoHebrewProgress: { completedLessons: { level1: [], level2: [], level3: [] } },
    churchHistoryProgress: { completedLessons: { beginner: [], intermediate: [], advanced: [] } },
    textualCriticismProgress: { completedModules: [], quizScores: {} },
    lastVerseOfDayRead: null,
    newlyUnlockedAchievements: [], // Track achievements unlocked in current session
    achievementClickHistory: {}, // Track when achievements were clicked/viewed
    quizHistory: [], // Track individual quiz attempts (for calendar)
    soundSettings: {
      enabled: true,
      volume: 0.5, // 0 to 1
      musicEnabled: true,
      musicVolume: 0.3 // 0 to 1
    },
    studyPlanProgress: {}, // Track Bible study plan progress: { planId: { started: timestamp, completed: timestamp | null } }
    personalVerseDetectiveCompletions: {}, // Track daily completions: { 'YYYY-MM-DD': count }
    verseDetectiveCompleted: 0, // Total Verse Detective quizzes completed
    verseDetectiveCorrect: 0, // Total Verse Detective quizzes answered correctly
    wordsOfJesusCompleted: 0, // Total Words of Jesus quizzes completed
    wordsOfJesusCorrect: 0, // Total Words of Jesus questions answered correctly
    crosswordProgress: { beginner: [], intermediate: [], advanced: [], elite: [] }, // Track completed crossword puzzles

    // Point Economy System
    lastActivityDate: Date.now(), // Track last activity for decay
    activeBoosts: [], // Array of active boosts: { type, expiresAt, multiplier }
    retryCount: 0, // Track retries for current quiz
    wrongAnswerCount: 0, // Track wrong answers for penalties
    lastWrongAnswerTime: 0, // Track rapid-fire wrong answers
    streakProtectionActive: false, // Streak freeze purchased

    // Manna System (Daily-Only Currency)
    manna: 0, // Daily currency that resets at midnight
    mannaLastUpdated: Date.now(), // Track when manna was last updated for 24-hour expiry
    mannaEarningActive: false, // Track if user has activated Manna earning for the day
    mannaRedemptionsToday: 0, // Track how many points redeemed from Manna today (max 200)
    streakProtectionExpiresAt: null, // When streak protection expires

    // Talents System (Long-term Investment Currency)
    talents: 0, // Talents currency (gold bars)
    talentsConversions: [], // Array of active conversions: { amount, startedAt, completesAt, growthRate }

    // Keys of Understanding System (Special Reward Currency)
    keys: 0, // Keys of Understanding - earned through perseverance during struggles
    keysLastReset: Date.now(), // Track when keys were last reset for Sabbath reset
    currentIncorrectStreak: 0, // Track consecutive incorrect answers for Keys rewards
    keysEarnedToday: 0, // Track keys earned today for daily cap (resets daily)
    keysLastDailyReset: Date.now(), // Track when keys earned today was last reset

    // Scrolls System (Permanent Points Multiplier)
    scrolls: 0, // Scrolls - earned by completing course sections, provides 1% points boost per scroll (max 100 for boost, but can go above 100)

    // Username Change Tracking
    usernameChangeCount: 0 // Track number of times username has been changed (first change is free, subsequent cost 150 points)
  });

  const personalBankSync = usePersonalBankSync(currentUser?.uid);
  const userData = useMemo(() => ({...baseUserData, ...personalBankSync.bank}), [baseUserData, personalBankSync.bank]);
  const updatePersonalBank = next => personalBankSync.updateBank(personalBankSync.bank, next, personalBankSync.scope);

  // Utility function to play cha-ching sound when spending points
  const playChaChing = () => {
    if (userData.soundSettings?.enabled !== false) {
      const audio = new Audio(`${process.env.PUBLIC_URL || ''}/cha ching.mp3`);
      audio.volume = userData.soundSettings?.volume || 0.5;
      audio.play().catch(err => console.log('Audio play prevented:', err));
    }
  };


  const [quizState, setQuizState] = useState(null);
  const [quizTimer, setQuizTimer] = useState(0);
  const referenceInputRef = useRef(null);
  const bibleReaderScrollRef = useRef(null);
  const [verseOfDay, setVerseOfDay] = useState(null);
  const [verseOfDayRead, setVerseOfDayRead] = useState(false);
  const syncVerseOfDayReadState = useCallback((progress) => {
    const todayString = localDateString();
    const verseReadData = JSON.parse(localStorage.getItem('verseOfDayRead') || '{}');
    const remoteMs = normalizeTimestampValue(progress?.lastVerseOfDayRead);
    if (remoteMs) {
      const date = localDateString(new Date(remoteMs));
      verseReadData[date] = true;
      localStorage.setItem('verseOfDayRead', JSON.stringify(verseReadData));
    }
    const days = readStreakData();
    localStorage.setItem('streakData', JSON.stringify(days));
    const streak = countStreak(days);
    setUserData(prev => prev.currentStreak === streak ? prev : { ...prev, currentStreak: streak });
    const remoteToday = remoteMs ? localDateString(new Date(remoteMs)) === todayString : false;
    const alreadyRead = verseReadData[todayString] === true || remoteToday;

    if (alreadyRead) {
      if (!verseReadData[todayString]) {
        verseReadData[todayString] = true;
        localStorage.setItem('verseOfDayRead', JSON.stringify(verseReadData));
      }
      setVerseOfDayRead(true);
    } else {
      setVerseOfDayRead(false);
    }
  }, []);
  const [showCorrectToast, setShowCorrectToast] = useState(false);
  const [showIncorrectToast, setShowIncorrectToast] = useState(false);
  const [toastPoints, setToastPoints] = useState(0);
  const [isSubmittingQuiz, setIsSubmittingQuiz] = useState(false);
  const [showGenericToast, setShowGenericToast] = useState(false);
  const [genericToastMessage, setGenericToastMessage] = useState('');
  const [genericToastType, setGenericToastType] = useState('success');
  const timerIntervalRef = useRef(null);

  // Focus Integrity System
  const [showFocusCovenant, setShowFocusCovenant] = useState(false);
  const [showGuidedAccess, setShowGuidedAccess] = useState(false);
  const [examMode, setExamMode] = useState(false);
  const [focusEnabled, setFocusEnabled] = useState(false);
  const [showFocusScore, setShowFocusScore] = useState(false);
  const [pendingQuizType, setPendingQuizType] = useState(null);

  // Streak Redemption System
  const [showStreakRedemption, setShowStreakRedemption] = useState(false);

  // First-run onboarding: require walkthrough once, then persist completion.
  useEffect(() => {
    if (!isLoggedIn || isInitialLoading) return;
    const completed = localStorage.getItem(ONBOARDING_TUTORIAL_COMPLETED_KEY) === 'true';
    if (!completed) {
      setCurrentView('home');
      setShowMenu(false);
      setIsMandatoryWalkthrough(true);
      setShowWalkthrough(true);
    }
  }, [isLoggedIn, isInitialLoading]);

  const handleWalkthroughComplete = () => {
    localStorage.setItem(ONBOARDING_TUTORIAL_COMPLETED_KEY, 'true');
    setIsMandatoryWalkthrough(false);
    setShowWalkthrough(false);
  };

  const handleWalkthroughClose = () => {
    if (isMandatoryWalkthrough) return;
    setShowWalkthrough(false);
  };

  // Monitor for streak loss and show redemption offer
  useEffect(() => {
    const SIX_HOURS = 6 * 60 * 60 * 1000;
    const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000;

    if (userData.streakLostAt && userData.lastKnownStreak > 0) {
      const now = Date.now();
      const offerStateKey = `streakRedemptionOfferState_${userData.streakLostAt}`;
      const parsedState = JSON.parse(localStorage.getItem(offerStateKey) || '{}');
      const firstShownAt = Number(userData.streakRedemptionOfferStartedAt || parsedState.firstShownAt || 0);
      const lastShownAt = Number(parsedState.lastShownAt || 0);
      const shownCount = Number(parsedState.shownCount || 0);

      // Once the offer has shown the first time, redemption expires 24 hours later.
      if (firstShownAt && now - firstShownAt >= TWENTY_FOUR_HOURS) {
        setShowStreakRedemption(false);
        setUserData(prev => ({
          ...prev,
          streakLostAt: null,
          lastKnownStreak: 0,
          streakRedemptionOfferStartedAt: null
        }));
        localStorage.removeItem(offerStateKey);
        localStorage.removeItem(`streakRedemptionDismissCount_${userData.streakLostAt}`);
        localStorage.removeItem(`streakRedemptionDismissed_${userData.streakLostAt}`);
        return;
      }

      const canShowByCount = shownCount < 3;
      const canShowByCooldown = !lastShownAt || (now - lastShownAt >= SIX_HOURS);

      // Show at most once every 6 hours and no more than 3 times in the 24-hour window.
      if (!showStreakRedemption && canShowByCount && canShowByCooldown) {
        const timer = setTimeout(() => {
          const shownNow = Date.now();
          const effectiveFirstShownAt = firstShownAt || shownNow;
          const nextState = {
            firstShownAt: effectiveFirstShownAt,
            lastShownAt: shownNow,
            shownCount: shownCount + 1
          };
          localStorage.setItem(offerStateKey, JSON.stringify(nextState));
          if (!userData.streakRedemptionOfferStartedAt) {
            setUserData(prev => ({
              ...prev,
              streakRedemptionOfferStartedAt: effectiveFirstShownAt
            }));
          }
          setShowStreakRedemption(true);
        }, 2000);
        return () => clearTimeout(timer);
      }
    }
  }, [userData.streakLostAt, userData.lastKnownStreak, userData.streakRedemptionOfferStartedAt, showStreakRedemption]);

  // Manna 24-Hour Expiry System
  useEffect(() => {
    const checkMannaExpiry = () => {
      if (!userData.mannaLastUpdated) {
        // Initialize if not set
        setUserData(prev => ({
          ...prev,
          mannaLastUpdated: Date.now()
        }));
        return;
      }

      const now = Date.now();
      const lastUpdate = userData.mannaLastUpdated;

      // Check if we've crossed midnight (new day)
      const lastUpdateDate = new Date(lastUpdate);
      const currentDate = new Date(now);

      const lastDay = lastUpdateDate.toLocaleDateString();
      const currentDay = currentDate.toLocaleDateString();

      // If it's a new day, reset Manna to 0
      if (lastDay !== currentDay) {
        console.log('New day detected - resetting Manna from', userData.manna, 'to 0');
        setUserData(prev => ({
          ...prev,
          manna: 0,
          mannaLastUpdated: now,
          mannaEarningActive: false,
          mannaRedemptionsToday: 0
        }));

        // Sync to Firebase
        if (currentUser?.uid) {
          updateUserProgress(currentUser.uid, {
            manna: 0,
            mannaLastUpdated: now,
            mannaEarningActive: false,
            mannaRedemptionsToday: 0
          }).catch(err => console.error('Error resetting Manna:', err));
        }
      }
    };

    // Check Keys Sabbath reset and daily keysEarnedToday reset
    const checkKeysReset = () => {
      const now = new Date();
      const lastResetDate = userData.keysLastReset ? new Date(userData.keysLastReset) : null;
      const lastDailyResetDate = userData.keysLastDailyReset ? new Date(userData.keysLastDailyReset) : null;

      // Check if today is Sabbath (Saturday)
      const isSabbatToday = now.getDay() === 6;

      // Check if a day has passed - reset keysEarnedToday
      if (lastDailyResetDate) {
        const isSameDay = now.toDateString() === lastDailyResetDate.toDateString();
        if (!isSameDay && userData.keysEarnedToday > 0) {
          console.log('Day passed - resetting keysEarnedToday from', userData.keysEarnedToday, 'to 0');
          setUserData(prev => ({
            ...prev,
            keysEarnedToday: 0,
            keysLastDailyReset: now.getTime()
          }));

          // Sync to Firebase
          if (currentUser?.uid) {
            updateUserProgress(currentUser.uid, {
              keysEarnedToday: 0,
              keysLastDailyReset: now.getTime()
            }).catch(err => console.error('Error resetting keysEarnedToday:', err));
          }
        }
      }

      // Check if it's Sabbath and keys haven't been reset this Sabbath yet
      if (isSabbatToday && lastResetDate) {
        const wasLastResetThisSabbath = lastResetDate.getDay() === 6 &&
                                        now.toDateString() === lastResetDate.toDateString();

        // Only reset if last reset was NOT today (this Sabbath)
        if (!wasLastResetThisSabbath) {
          console.log('Sabbath arrived - resetting Keys from', userData.keys, 'to 0');
          console.log('Keys can be earned again immediately after reset');

          setUserData(prev => ({
            ...prev,
            keys: 0,
            keysLastReset: now.getTime(),
            currentIncorrectStreak: 0,
            keysEarnedToday: 0,
            keysLastDailyReset: now.getTime()
          }));

          // Sync to Firebase
          if (currentUser?.uid) {
            updateUserProgress(currentUser.uid, {
              keys: 0,
              keysLastReset: now.getTime(),
              currentIncorrectStreak: 0,
              keysEarnedToday: 0,
              keysLastDailyReset: now.getTime()
            }).catch(err => console.error('Error resetting Keys on Sabbath:', err));
          }
        }
      } else if (isSabbatToday && !lastResetDate) {
        // First time setup - mark that we've done the Sabbath reset for today
        setUserData(prev => ({
          ...prev,
          keysLastReset: now.getTime()
        }));

        if (currentUser?.uid) {
          updateUserProgress(currentUser.uid, {
            keysLastReset: now.getTime()
          }).catch(err => console.error('Error initializing keysLastReset:', err));
        }
      }
    };

    // Check on mount and every 15 minutes (for more responsive Sabbath reset)
    checkMannaExpiry();
    checkKeysReset();
    const interval = setInterval(() => {
      checkMannaExpiry();
      checkKeysReset();
    }, 15 * 60 * 1000); // Check every 15 minutes

    return () => clearInterval(interval);
  }, [userData.manna, userData.mannaLastUpdated, userData.keys, userData.keysLastReset, userData.keysLastDailyReset, userData.keysEarnedToday, currentUser?.uid]);

  // Use focus tracking hook
  const focusTracking = useFocusTracking(focusEnabled && quizState !== null, examMode);

  // Enhanced Review Modal and Memory Tips
  const [showEnhancedReview, setShowEnhancedReview] = useState(false);
  const [failedQuizData, setFailedQuizData] = useState(null);
  const [showMemoryTip, setShowMemoryTip] = useState(false);
  const [memoryTip, setMemoryTip] = useState(null);
  const [showCorrectAnswerModal, setShowCorrectAnswerModal] = useState(false);
  const [correctAnswerData, setCorrectAnswerData] = useState(null);

  // Track previous level for level-up detection
  const previousLevelRef = useRef(userData.currentLevel);
  const hasRestoredLastCourseRef = useRef(false);

  // Reuse preloaded answer audio so a quiz tap never has to create a new media element.
  const answerAudioRef = useRef({});
  const soundSettingsRef = useRef(userData.soundSettings);
  useEffect(() => {
    soundSettingsRef.current = userData.soundSettings;
  }, [userData.soundSettings]);
  useEffect(() => {
    if (typeof Audio === 'undefined') return;
    const paths = {
      correct: '/ytmp3free.cc_correct-answer-sound-effect-no-copyright-youtubemp3free.org.mp3',
      incorrect: '/feud buzzer.mp3'
    };
    const sounds = {};
    for (const [type, path] of Object.entries(paths)) {
      try {
        const audio = new Audio(`${process.env.PUBLIC_URL || ''}${path}`);
        audio.preload = 'auto';
        sounds[type] = audio;
        audio.load();
      } catch (_) { /* Audio is optional. */ }
    }
    answerAudioRef.current = sounds;
    return () => {
      Object.values(sounds).forEach(audio => audio.pause());
      answerAudioRef.current = {};
    };
  }, []);

  // Stable callbacks for VerseScrambleQuiz - must be declared before any early returns
  const handleVerseScrambleComplete = useCallback((result) => {
    console.log('[handleVerseScrambleComplete] Called with result:', result);

    // Start feedback inside the user's submit gesture, before the deferred result handling.
    if (typeof result.isCorrect === 'boolean') playSound(result.isCorrect ? 'correct' : 'incorrect');

    // Capture the current quiz state before updating
    setQuizState(prev => {
      console.log('[handleVerseScrambleComplete] Previous state:', prev);
      console.log('[handleVerseScrambleComplete] prev.verse:', prev?.verse);
      if (!prev) {
        console.error('[handleVerseScrambleComplete] No previous state!');
        return null;
      }

      const updatedState = {
        ...prev,
        userAnswer: result.userAnswer,
        timeTaken: result.timeTaken
      };
      console.log('[handleVerseScrambleComplete] Updated state:', updatedState);
      console.log('[handleVerseScrambleComplete] updatedState.verse:', updatedState.verse);

      // Call submitQuiz with the updated state in the next tick
      // This ensures the state is updated before submitQuiz runs
      setTimeout(() => {
        console.log('[handleVerseScrambleComplete] About to call submitQuiz');
        console.log('[handleVerseScrambleComplete] Passing updatedState:', updatedState);
        if (typeof submitQuiz === 'function') {
          // Change view to home first so toasts show on home screen
          setCurrentView('home');
          // Then submit after a brief delay, passing updatedState as forcedQuizState
          setTimeout(() => {
            submitQuiz(result.isCorrect, result.timeTaken, updatedState, typeof result.isCorrect === 'boolean');
          }, 50);
        }
      }, 0);

      return updatedState;
    });
  }, []);

  const handleVerseScrambleSkip = useCallback(() => {
    setQuizState(null);
    setCurrentView('start');
  }, []);

  // Persist last course location for resume-on-refresh
  const persistCourseLocation = useCallback((location) => {
    if (!location || !location.courseId) return;
    const payload = { ...location, updatedAt: Date.now() };

    setUserData(prev => ({
      ...prev,
      lastCourseLocation: payload
    }));

    try {
      localStorage.setItem('lastCourseLocation', JSON.stringify(payload));
    } catch (e) {
      console.error('Failed to persist last course location locally', e);
    }

    if (currentUser?.uid) {
      updateUserProgress(currentUser.uid, { lastCourseLocation: payload }).catch(err =>
        console.error('Error saving last course location to Firebase:', err)
      );
    }
  }, [currentUser]);

// Load guest/local progress on first render before auth resolves
  useEffect(() => {
    const savedProgress = loadProgressFromLocalStorage();
    const localStreak = calculateCurrentStreak();

    if (savedProgress) {
      setUserData((prev) => ({
        ...prev,
        ...savedProgress,
        currentStreak: localStreak // Always use calculated streak, not saved one
      }));
    } else {
      // Even if no saved progress, update streak
      setUserData(prev => ({
        ...prev,
        currentStreak: localStreak
      }));
    }

    // Restore last selected translation for guests/offline
    const lastTranslation = localStorage.getItem(LAST_TRANSLATION_KEY);
    if (lastTranslation) {
      setUserData(prev => ({ ...prev, selectedTranslation: normalizeTranslation(lastTranslation) }));
    }
    setHasHydratedProgress(true);

    // Set up focus listener to recalculate when user returns to app
    const handleFocus = () => {
      const currentCalculatedStreak = calculateCurrentStreak();
      setUserData(prev => {
        // Detect if streak was just lost
        if (prev.currentStreak > 0 && currentCalculatedStreak === 0 && !prev.streakLostAt) {
          return {
            ...prev,
            currentStreak: currentCalculatedStreak,
            streakLostAt: Date.now(),
            streakRedemptionOfferStartedAt: null,
            lastKnownStreak: prev.currentStreak
          };
        }
        return {
          ...prev,
          currentStreak: currentCalculatedStreak
        };
      });
    };

    const onVisible = () => { if (document.visibilityState === 'visible') handleFocus(); };
    const onStorage = (event) => { if (event.key === 'streakData') handleFocus(); };
    window.addEventListener('focus', handleFocus);
    window.addEventListener('storage', onStorage);
    document.addEventListener('visibilitychange', onVisible);
    let lastDay = localDateString();
    const dayTimer = setInterval(() => {
      const day = localDateString();
      if (day !== lastDay) { lastDay = day; handleFocus(); }
    }, 30000);
    return () => {
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('storage', onStorage);
      document.removeEventListener('visibilitychange', onVisible);
      clearInterval(dayTimer);
    };
  }, []);

useEffect(() => {
  // Disable browser scroll restoration to prevent auto-scrolling to middle
  if ('scrollRestoration' in window.history) {
    window.history.scrollRestoration = 'manual';
  }

  const verse = getDailyVerse(new Date());
  setVerseOfDay(verse);
  syncVerseOfDayReadState();

  // Firebase auth listener
  const unsubscribe = onAuthChange(async (user) => {
    if (user) {
      setCurrentUser(user);
      console.log('[App.js] Loading user data from Firebase for user:', user.uid);
      const result = await getUserData(user.uid);
      console.log('[App.js] getUserData result:', result);
    if (result.success && result.user && result.progress) {
      console.log('[App.js] Achievements from Firebase:', result.progress.achievements);

      // Use the higher value between localStorage and Firebase for streak
      const localStreak = calculateCurrentStreak();
      const firebaseStreak = result.progress.currentStreak || 0;
      const mergedStreak = Math.max(localStreak, firebaseStreak);

      const verseProgressData = result.progress.verseProgress || {};
        const loadedUserData = {
          name: result.progress.name || result.user.name || 'User',
          versesMemorized: calculateMasteredVerses(verseProgressData),
          quizzesCompleted: result.progress.quizzesCompleted || 0,
          currentStreak: mergedStreak,
          totalPoints: result.progress.totalPoints || 0,
          achievements: Array.isArray(result.progress.achievements) ? result.progress.achievements : [],
          selectedTranslation: normalizeTranslation(result.progress.selectedTranslation || result.user.selectedTranslation || 'ESV'),
          includeApocrypha: result.user.includeApocrypha || false,
          verseProgress: verseProgressData,
          currentLevel: result.progress.currentLevel || 'Beginner',
          personalMemoryVerses: result.progress.personalMemoryVerses,
          personalVerseGroups: result.progress.personalVerseGroups,
          personalVerseReviews: result.progress.personalVerseReviews,
          ...extractCourseProgressFields(result.progress),
          unlockables: result.progress.unlockables || { lxx: false, masoretic: false, sinaiticus: false, smithDictionary: false, bloodlines: false, kjvStrongs: false },
          newlyUnlockedAchievements: result.progress.newlyUnlockedAchievements || [],
          achievementClickHistory: result.progress.achievementClickHistory || {},
          quizHistory: result.progress.quizHistory || [],
          investments: result.progress.investments || [],
          purchaseHistory: result.progress.purchaseHistory || [],
          hintPurchases: result.progress.hintPurchases || [],
          activeBoosts: result.progress.activeBoosts || [],
          spiritualGiftsResults: result.progress.spiritualGiftsResults || null,
          kingsOfIsraelProgress: result.progress.kingsOfIsraelProgress || { beginner: [], intermediate: [], advanced: [] },
          ancientHebrewProgress: result.progress.ancientHebrewProgress || { beginner: [], intermediate: [], advanced: [] },
          hermeneuticsProgress: result.progress.hermeneuticsProgress || { beginner: [], intermediate: [], advanced: [] },
          koineGreekProgress: result.progress.koineGreekProgress || { completedLessons: { beginner: [], intermediate: [], advanced: [] } },
          amharicProgress: result.progress.amharicProgress || { completedLessons: { level1: [], level2: [], level3: [] }, completedLevels: [] },
          geezProgress: result.progress.geezProgress || { completedLessons: { level1: [], level2: [], level3: [] }, completedLevels: [] },
          aramaicProgress: result.progress.aramaicProgress || { completedLessons: { level1: [], level2: [], level3: [] }, completedLevels: [] },
          paleoHebrewProgress: result.progress.paleoHebrewProgress || { completedLessons: { level1: [], level2: [], level3: [] } },
          churchHistoryProgress: result.progress.churchHistoryProgress || { completedLessons: { beginner: [], intermediate: [], advanced: [] } },
          textualCriticismProgress: result.progress.textualCriticismProgress || { completedModules: [], quizScores: {} },
          lastCourseLocation: result.progress.lastCourseLocation || null,
          lastVerseOfDayRead: normalizeTimestampValue(result.progress.lastVerseOfDayRead),
          accountCreated: result.progress.accountCreated || result.user.accountCreated || Date.now(),
          scrolls: result.progress.scrolls || 0,
          talents: result.progress.talents || 0,
          talentsConversions: result.progress.talentsConversions || [],
          manna: result.progress.manna || 0,
          mannaLastUpdated: normalizeTimestampValue(result.progress.mannaLastUpdated) || Date.now(),
          mannaEarningActive: result.progress.mannaEarningActive || false,
          mannaRedemptionsToday: result.progress.mannaRedemptionsToday || 0,
          keys: result.progress.keys || 0,
          keysLastReset: normalizeTimestampValue(result.progress.keysLastReset) || Date.now(),
          currentIncorrectStreak: result.progress.currentIncorrectStreak || 0,
          usernameChangeCount: result.progress.usernameChangeCount || 0,
          lastActivityDate: normalizeTimestampValue(result.progress.lastActivityDate) || Date.now()
        };
        const localSavedProgress = loadProgressFromLocalStorage() || {};
        const mergedProgress = mergeProgressRecords(localSavedProgress, loadedUserData, localStreak);

        // CRITICAL FIX: Use HIGHEST streak across all devices
        // This prevents device drift and ensures consistency
        console.log(' Sync Strategy: Using highest streak from any source');
        console.log(' Firebase streak:', firebaseStreak, '| Local calc:', localStreak, '| Using:', mergedStreak);
        console.log(' Firebase points:', result.progress.totalPoints, '| Local:', mergedProgress.totalPoints);

        // Always use the merged streak (highest value)
        mergedProgress.currentStreak = mergedStreak;
        mergedProgress.totalPoints = result.progress.totalPoints || 0; // Firebase is authoritative

        // Rebuild streakData from Firebase + quizHistory + existing localStorage and persist
        const existingStreak = normalizeStreakData(JSON.parse(localStorage.getItem('streakData') || '{}'));
        const firebaseStreakData = normalizeStreakData(result.progress.streakData || {});
        const quizHistory = mergedProgress.quizHistory || [];
        // Merge Firebase streakData with local, preferring Firebase data for conflicts
        const rebuilt = mergeStreakData(existingStreak, firebaseStreakData, streakFromHistory(quizHistory));
        localStorage.setItem('streakData', JSON.stringify(rebuilt));

        // IMPORTANT: Recalculate streak AFTER merging streakData
        // The merged data might have more days marked than either source alone
        const recalculatedStreak = calculateCurrentStreak();
        mergedProgress.currentStreak = recalculatedStreak;

        console.log('[App.js] Setting userData with merged achievements:', mergedProgress.achievements);
        console.log(' Final values - Streak:', mergedProgress.currentStreak, '(recalculated:', recalculatedStreak, ') | Points:', mergedProgress.totalPoints);

        // If recalculated streak is higher, sync back to Firebase
        if (recalculatedStreak !== firebaseStreak || JSON.stringify(firebaseStreakData) !== JSON.stringify(rebuilt)) {
          console.log(' Recalculated streak higher - syncing to Firebase:', recalculatedStreak);
          updateUserProgress(user.uid, {
            currentStreak: recalculatedStreak,
            streakData: rebuilt
          }).catch(err => console.error('Error syncing recalculated streak:', err));
        }

        // Backfill recovered local course progress to Firebase when remote is empty/missing.
        const courseProgressBackfill = buildCourseProgressBackfill(mergedProgress, result.progress || {});
        if (Object.keys(courseProgressBackfill).length > 0) {
          console.log(' Syncing recovered course progress to Firebase:', Object.keys(courseProgressBackfill));
          updateUserProgress(user.uid, courseProgressBackfill).catch(err =>
            console.error('Error syncing recovered course progress:', err)
          );
        }

        setUserData(mergedProgress);
        setIsLoggedIn(true);
      }
    } else {
      setCurrentUser(null);
      setIsLoggedIn(false);
    }
  });
  
  return () => unsubscribe();
}, [syncVerseOfDayReadState]);

// Restore last visited course on refresh
useEffect(() => {
  if (!hasHydratedProgress || hasRestoredLastCourseRef.current) return;
  const storedLocation = userData.lastCourseLocation || (() => {
    try {
      return JSON.parse(localStorage.getItem('lastCourseLocation'));
    } catch (_) {
      return null;
    }
  })();

  if (storedLocation?.courseId) {
    setCurrentView(storedLocation.courseId);
    hasRestoredLastCourseRef.current = true;
  }
}, [hasHydratedProgress, userData.lastCourseLocation]);

// Scroll to top when view changes (except Bible Reader which manages its own scroll)
useEffect(() => {
  // Use setTimeout to ensure this happens after any other scroll restoration
  const scrollTimer = setTimeout(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, 0);

  return () => clearTimeout(scrollTimer);
}, [currentView]);

// Set loading to false after initial setup
useEffect(() => {
  // Simulate minimum loading time for better UX
  const timer = setTimeout(() => {
    setIsInitialLoading(false);
  }, 2400); // 8 stages  300ms = 2400ms

  return () => clearTimeout(timer);
}, []);

// Persist progress locally so achievements survive refresh for guest/offline users
useEffect(() => {
  if (!hasHydratedProgress) return;
  saveProgressToLocalStorage(userData);
}, [userData, hasHydratedProgress]);

// Keep verse-of-day read state in sync across devices
useEffect(() => {
  if (!hasHydratedProgress) return;
  syncVerseOfDayReadState(userData);
}, [userData.lastVerseOfDayRead, hasHydratedProgress, syncVerseOfDayReadState]);

// Allow page pinch only in Biblical Bloodlines; GeoGuessr handles map pinch internally.
useEffect(() => {
  const viewport = document.querySelector('meta[name="viewport"]');
  const allowPageZoom = currentView === 'biblical-bloodlines';
  viewport?.setAttribute('content', allowPageZoom
    ? 'width=device-width, initial-scale=1, maximum-scale=5, user-scalable=yes, viewport-fit=cover'
    : 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover');
  if (allowPageZoom) return;
  const preventPinch = (event) => {
    if (event.touches?.length > 1 || event.type.startsWith('gesture')) {
      if (event.cancelable) event.preventDefault();
    }
  };
  const options = { passive: false, capture: true };
  document.addEventListener('touchmove', preventPinch, options);
  document.addEventListener('gesturestart', preventPinch, options);
  document.addEventListener('gesturechange', preventPinch, options);
  return () => {
    document.removeEventListener('touchmove', preventPinch, options);
    document.removeEventListener('gesturestart', preventPinch, options);
    document.removeEventListener('gesturechange', preventPinch, options);
  };
}, [currentView]);

// Check for time decay and missed day tax on app load
useEffect(() => {
  if (!hasHydratedProgress || !isLoggedIn) return;

  const now = Date.now();
  const lastActivity = userData.lastActivityDate || now;
  const daysSinceActivity = Math.floor((now - lastActivity) / 86400000); // days

  if (daysSinceActivity >= ECONOMY.TIME_DECAY_DAYS) {
    const decayDays = daysSinceActivity - ECONOMY.TIME_DECAY_DAYS + 1;
    const decayPenalty = decayDays * ECONOMY.TIME_DECAY_AMOUNT;

    if (decayPenalty > 0 && userData.totalPoints > 0) {
      const newPoints = Math.max(0, userData.totalPoints - decayPenalty);

      setUserData(prev => ({
        ...prev,
        totalPoints: newPoints,
        lastActivityDate: now
      }));

      if (currentUser?.uid) {
        updateUserProgress(currentUser.uid, {
          totalPoints: newPoints,
          lastActivityDate: now
        });
      }

      showToast(`⏰ ${decayPenalty} points deducted due to ${decayDays} day(s) of inactivity`, 'error');
    }
  }

  // Clean up expired boosts
  if (userData.activeBoosts && userData.activeBoosts.length > 0) {
    const activeBoosts = userData.activeBoosts.filter(boost => boost.expiresAt > now);
    if (activeBoosts.length !== userData.activeBoosts.length) {
      setUserData(prev => ({ ...prev, activeBoosts }));
    }
  }
}, [hasHydratedProgress, isLoggedIn]);

// Timer effect for quizzes (except verse-scramble which manages its own timer)
useEffect(() => {
  if (currentView === 'quiz' && quizState && quizState.type !== 'verse-scramble') {
    // Start timer - will only restart when quizId changes (new quiz)
    setQuizTimer(0);
    timerIntervalRef.current = setInterval(() => {
      setQuizTimer(prev => prev + 1);
    }, 1000);
  } else {
    // Stop timer
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
  }

  return () => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
    }
  };
}, [currentView, quizState?.quizId]); // Only restart timer when quiz ID changes

// Level-up celebration effect (confetti + sound)
useEffect(() => {
  const currentLevel = userData.currentLevel;
  const previousLevel = previousLevelRef.current;

  // Check if level changed and it's an actual level up (not initial load or level down)
  if (currentLevel && previousLevel && currentLevel !== previousLevel) {
    const levelOrder = ['Beginner', 'Intermediate', 'Advanced', 'Elite'];
    const currentIndex = levelOrder.indexOf(currentLevel);
    const previousIndex = levelOrder.indexOf(previousLevel);

    // Only celebrate if it's a level up (not down)
    if (currentIndex > previousIndex && currentIndex !== -1) {
      // Trigger confetti
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#fbbf24', '#f59e0b', '#d97706', '#ffffff']
      });

      // Additional confetti burst after delay
      setTimeout(() => {
        confetti({
          particleCount: 50,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ['#fbbf24', '#f59e0b', '#d97706']
        });
      }, 250);

      setTimeout(() => {
        confetti({
          particleCount: 50,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ['#fbbf24', '#f59e0b', '#d97706']
        });
      }, 400);

      // Play yay sound effect
      try {
        const yaySound = new Audio(`${process.env.PUBLIC_URL}/ytmp3free.cc_yay-sound-effect-lucas-arpon-tv-youtubemp3free.org (mp3cut.net).mp3`);
        const soundSettings = userData.soundSettings || { enabled: true, volume: 0.5 };
        if (soundSettings.enabled) {
          yaySound.volume = soundSettings.volume || 0.5;
          yaySound.play().catch(err => console.log('Could not play yay sound:', err));
        }
      } catch (err) {
        console.log('Error playing yay sound:', err);
      }

      // Show toast notification
      showToast(` Level Up! You're now ${currentLevel}!`, 'success');
    }

    // Update the previous level ref
    previousLevelRef.current = currentLevel;
  }
}, [userData.currentLevel]);

// Background music effect for Sword Drill Ultimate
useEffect(() => {
  if (currentView === 'sword-drill-ultimate') {
    // Start background music when entering Sword Drill Ultimate
    playBackgroundMusic();
  } else {
    // Fade out music when leaving Sword Drill Ultimate
    if (backgroundMusicRef) {
      fadeOutMusic();
    }
  }

  // Cleanup on unmount
  return () => {
    if (backgroundMusicRef) {
      fadeOutMusic();
    }
  };
}, [currentView]);

// Handle pending Bible reference from lexicon
const [pendingReference, setPendingReference] = useState(null);
const [sharpReaderTranslation, setSharpReaderTranslation] = useState(null);
useEffect(() => { if (currentView !== 'bible-reader') setSharpReaderTranslation(null); }, [currentView]);
useEffect(() => {
  const pendingRef = localStorage.getItem('pendingBibleReference');
  if (pendingRef && currentView === 'home') {
    localStorage.removeItem('pendingBibleReference');
    setPendingReference(pendingRef);
    setCurrentView('bible-reader');
  }
}, [currentView]);

// Load Bible Study Plans from JSON
useEffect(() => {
  fetch(`${process.env.PUBLIC_URL || ''}/advanced_bible_plans_multiscripture.json`)
    .then(response => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    })
    .then(data => {
      console.log('Bible study plans loaded:', data.length, 'plans');
      setBibleStudyPlans(data);
    })
    .catch(error => {
      console.error('Error loading bible study plans:', error);
      setBibleStudyPlans([]);
    });
}, []);

// Load verse texts for the currently selected plan
useEffect(() => {
  if (!showPlanDetail || !selectedPlan) return;
  let cancelled = false;

  const loadPlanVerses = async () => {
    setPlanVerseLoading(true);
    setPlanVerseError('');
    try {
      // Check if this is a new format plan (has days array)
      if (selectedPlan.days) {
        // For new format, load the current day's verse
        const currentDay = selectedPlan.days[currentDayIndex];
        if (currentDay && currentDay.passage) {
          // Extract the scripture reference from passage (format: "{{translation}}: Reference")
          const passageMatch = currentDay.passage.match(/:\s*(.+)$/);
          if (passageMatch) {
            const reference = passageMatch[1].trim();
            const resolved = await resolveVerseText(reference, userData.selectedTranslation, { simplifiedMode: userData.simplifiedMode });
            if (!cancelled) {
              setDayVerseText(resolved?.text || `[${reference} - Unable to load verse text]`);
            }
          } else {
            if (!cancelled) {
              setDayVerseText('');
            }
          }
        } else {
          if (!cancelled) {
            setDayVerseText('');
          }
        }
      } else {
        // Old format - load all scriptures
        const scriptures = Array.isArray(selectedPlan.scriptures) ? selectedPlan.scriptures : [];
        const results = await Promise.all(scriptures.map(async (scripture) => {
          // Strip any AUTO prefixes or markers from references
          const ref = (scripture.reference || '').replace(/^AUTO[^A-Za-z0-9]*\s*/i, '').trim();
          const resolved = await resolveVerseText(ref, userData.selectedTranslation, { simplifiedMode: userData.simplifiedMode });
          return {
            reference: ref,
            text: resolved?.text || '',
            translation: resolved?.translation || userData.selectedTranslation,
            note: scripture.note || ''
          };
        }));
        if (!cancelled) setPlanVerseTexts(results);
      }
    } catch (err) {
      console.error('Error loading plan verses', err);
      if (!cancelled) {
        setPlanVerseError('Unable to load verses for this plan right now.');
        if (!selectedPlan.days) {
          setPlanVerseTexts([]);
        }
      }
    } finally {
      if (!cancelled) setPlanVerseLoading(false);
    }
  };

  loadPlanVerses();
  return () => { cancelled = true; };
}, [showPlanDetail, selectedPlan, userData.selectedTranslation, currentDayIndex]);

// Handle verse of the day read checkbox
const handleVerseOfDayRead = async () => {
  if (verseOfDayRead) return; // Already marked as read today

  const todayString = localDateString();
  const verseReadData = JSON.parse(localStorage.getItem('verseOfDayRead') || '{}');

  // Mark today as read
  verseReadData[todayString] = true;
  localStorage.setItem('verseOfDayRead', JSON.stringify(verseReadData));
  setVerseOfDayRead(true);
  const days = readStreakData();
  localStorage.setItem('streakData', JSON.stringify(days));
  const currentStreak = countStreak(days);

  // Award points
  const pointsEarned = awardBonusPoints('verseOfDayChecked');
  const newTotalPoints = userData.totalPoints + pointsEarned;
  const now = Date.now();

  setUserData(prev => ({
    ...prev,
    totalPoints: newTotalPoints,
    lastVerseOfDayRead: now,
    currentStreak
  }));

  if (currentUser?.uid) {
    try {
      await recordVerseOfDayRead(currentUser.uid);
      await updateUserProgress(currentUser.uid, { totalPoints: newTotalPoints });
    } catch (err) {
      console.error('[VerseOfDay] Failed to sync read status:', err);
    }
  }

  showToast(`Verse of the Day marked as read!\n\n+${pointsEarned} points earned!\n\nNew Balance: ${newTotalPoints} points`, 'success');
};


const completeLogin = async (user) => {
  const data = await getUserData(user.uid);
  if (data.success && data.user && data.progress) {
    // Use the higher value between localStorage and Firebase for streak
    const localStreak = calculateCurrentStreak();
    const firebaseStreak = data.progress.currentStreak || 0;

    const verseProgressData = data.progress.verseProgress || {};

    // Restore streakData from Firebase to localStorage
    const existingStreak = normalizeStreakData(JSON.parse(localStorage.getItem('streakData') || '{}'));
    const firebaseStreakData = normalizeStreakData(data.progress.streakData || {});
    const mergedStreakData = mergeStreakData(existingStreak, firebaseStreakData, streakFromHistory(data.progress.quizHistory || []));
    localStorage.setItem('streakData', JSON.stringify(mergedStreakData));

    // IMPORTANT: Recalculate streak AFTER merging streakData
    const recalculatedStreak = calculateCurrentStreak();

    const mergedUserData = mergeProgressRecords(
      loadProgressFromLocalStorage() || {},
      {
        name: data.user.name || 'User',
        versesMemorized: calculateMasteredVerses(verseProgressData),
        quizzesCompleted: data.progress.quizzesCompleted || 0,
        currentStreak: Math.max(recalculatedStreak, firebaseStreak),
        totalPoints: data.progress.totalPoints || 0,
        achievements: Array.isArray(data.progress.achievements) ? data.progress.achievements : [],
        selectedTranslation: normalizeTranslation(data.progress.selectedTranslation || data.user.selectedTranslation || 'ESV'),
        includeApocrypha: data.user.includeApocrypha || false,
        verseProgress: verseProgressData,
        currentLevel: data.progress.currentLevel || 'Beginner',
        personalMemoryVerses: data.progress.personalMemoryVerses,
        personalVerseGroups: data.progress.personalVerseGroups,
        personalVerseReviews: data.progress.personalVerseReviews,
        ...extractCourseProgressFields(data.progress),
        unlockables: data.progress.unlockables || { lxx: false, masoretic: false, sinaiticus: false, smithDictionary: false, bloodlines: false, kjvStrongs: false },
        newlyUnlockedAchievements: data.progress.newlyUnlockedAchievements || [],
        achievementClickHistory: data.progress.achievementClickHistory || {},
        quizHistory: data.progress.quizHistory || [],
        lastVerseOfDayRead: normalizeTimestampValue(data.progress.lastVerseOfDayRead)
      },
      Math.max(recalculatedStreak, firebaseStreak)
    );

    // CRITICAL FIX: Use HIGHEST streak from any source (including recalculated)
    const finalStreak = recalculatedStreak;
    console.log(' Sign-in Sync: Using highest streak from any source');
    console.log(' Firebase streak:', firebaseStreak, '| Recalculated from merged data:', recalculatedStreak, '| Using:', finalStreak);
    mergedUserData.currentStreak = finalStreak;
    mergedUserData.totalPoints = data.progress.totalPoints || 0; // Firebase is authoritative

    // If recalculated streak is higher, sync it back to Firebase
    if (recalculatedStreak !== firebaseStreak || JSON.stringify(firebaseStreakData) !== JSON.stringify(mergedStreakData)) {
      console.log(' Recalculated streak higher - syncing to Firebase:', recalculatedStreak);
      updateUserProgress(user.uid, {
        currentStreak: recalculatedStreak,
        streakData: mergedStreakData
      }).catch(err => console.error('Error syncing streak to Firebase:', err));
    }

    // Backfill recovered local course progress to Firebase when remote is empty/missing.
    const courseProgressBackfill = buildCourseProgressBackfill(mergedUserData, data.progress || {});
    if (Object.keys(courseProgressBackfill).length > 0) {
      console.log(' Sign-in backfill for recovered course progress:', Object.keys(courseProgressBackfill));
      updateUserProgress(user.uid, courseProgressBackfill).catch(err =>
        console.error('Error syncing recovered course progress during sign-in:', err)
      );
    }

    setUserData(mergedUserData);
    setIsLoggedIn(true);
  }
};

const handleSignIn = async (e) => {
  e.preventDefault();
  setError('');
  setLoading(true);
  
  const result = await signIn(email, password);
  if (result.success) {
    await completeLogin(result.user);
  } else {
    setError(result.error);
  }
  setLoading(false);
};

const handleGoogleSignIn = async () => {
  setError('');
  setLoading(true);

  const result = await signInWithGoogle();
  if (result.success) {
    await completeLogin(result.user);
  } else {
    setError(result.error);
  }
  setLoading(false);
};

  const handleSignUp = async (e) => {
  e.preventDefault();
  setError('');
  setLoading(true);

  const result = await signUp(email, password, name);
  if (result.success) {
    setUserData({
      name,
      versesMemorized: 0,
      quizzesCompleted: 0,
      currentStreak: 0,
      totalPoints: 0,
      achievements: [],
      selectedTranslation: 'ESV',
      includeApocrypha: false,
      verseProgress: {},
      currentLevel: 'Beginner',
      unlockables: { lxx: false, masoretic: false, sinaiticus: false, smithDictionary: false, bloodlines: false, kjvStrongs: false },
      spiritualGiftsResults: null,
      kingsOfIsraelProgress: { beginner: [], intermediate: [], advanced: [] },
      ancientHebrewProgress: { beginner: [], intermediate: [], advanced: [] },
      hermeneuticsProgress: { beginner: [], intermediate: [], advanced: [] },
      lastVerseOfDayRead: null
    });
    setIsLoggedIn(true);
  } else {
    setError(result.error);
  }
  setLoading(false);
};

const handlePasswordReset = async (e) => {
  e.preventDefault();
  setError('');
  setLoading(true);

  const result = await resetPassword(resetEmail);
  if (result.success) {
    setResetSuccess(true);
    setResetEmail('');
  } else {
    setError(result.error);
  }
  setLoading(false);
};

const handleSignOut = async () => {
  await signOut();
  setIsLoggedIn(false);
  setCurrentUser(null);
  setEmail('');
  setPassword('');
  setName('');
};

const shouldReviewVerse = (verseId, verseProgress) => {
  if (!verseProgress[verseId]) return true; // New verse, should review
  
  const progress = verseProgress[verseId];
  const now = Date.now();
  
  // If last review was less than the review interval, skip it
  if (progress.nextReview && now < progress.nextReview) {
    return false;
  }
  
  return true;
};

const calculateNextReview = (correctCount, incorrectCount) => {
  // Spaced repetition intervals (in days)
  const intervals = [1, 3, 7, 14, 30, 90]; // 1 day, 3 days, 1 week, 2 weeks, 1 month, 3 months
  
  const totalCorrect = correctCount;
  const level = Math.min(totalCorrect, intervals.length - 1);
  
  // If any incorrect, reduce level
  const adjustedLevel = incorrectCount > 0 ? Math.max(0, level - 1) : level;
  
  const daysUntilReview = intervals[adjustedLevel];
  return Date.now() + (daysUntilReview * 24 * 60 * 60 * 1000);
};

// Cooldown to avoid seeing the same verse for the same quiz type too soon
const QUIZ_TYPE_COOLDOWN_HOURS = {
  'fill-blank': 12,
  'multiple-choice': 12,
  'reference-recall': 12,
  'verse-scramble': 12,
  'book-order': 12,
  'sword-drill-ultimate': 12
};

const getQuizCooldownMs = (quizType) => {
  const hours = QUIZ_TYPE_COOLDOWN_HOURS[quizType] ?? 12;
  return hours * 60 * 60 * 1000;
};

  const recordLocalPurchase = (unlockableId, cost, type = 'purchase') => ({
    unlockableId,
    cost,
    timestamp: Date.now(),
    type
  });

  // Handle course access with admission payment
  const handleCourseAccess = (courseId) => {
    if(courseId==='why-christ-course'){setCurrentView(courseId);setShowMenu(false);return;}
    const prerequisite=admissionBlock(courseId,userData);
    if(prerequisite){showToast(prerequisite,'error');return;}
    const course = COURSE_ADMISSION[courseId];
  if (!course) {
    setCurrentView(courseId);
    setShowMenu(false);
    return;
  }

  const unlockKey = `course_${courseId}`;
  if (userData.unlockables?.[unlockKey]) {
    // Already unlocked
    setCurrentView(courseId);
    setShowMenu(false);
    return;
  }

  // Check available currencies (1 Talent = 500 Points)
  const currentPoints = userData.totalPoints || 0;
  const currentTalents = userData.talents || 0;
  const requiredTalents = course.talents || 0;
  const requiredPoints = course.points || 0;

  // Convert total wealth to points for comparison (Talents * 500 + Points)
  const totalWealthInPoints = (currentTalents * 500) + currentPoints;
  const totalCostInPoints = (requiredTalents * 500) + requiredPoints;

  // Need to pay admission
  if (totalWealthInPoints >= totalCostInPoints) {
    setPurchaseModalData({
      name: course.name,
      talents: requiredTalents,
      points: requiredPoints,
      icon: course.icon,
      color: course.color,
      description: course.description,
      isAdmission: true,
      hasTalents: currentTalents > 0,
      currentPoints,
      currentTalents,
      onConfirm: (useTalents = false) => {
          playChaChing();

          // Calculate payment breakdown with new dual-currency system
          // Students can pay with ANY combination of Talents and Points
          let pointsUsed = 0;
          let talentsUsed = 0;

          if (useTalents) {
            // Prefer using Talents first, then Points
            // Pay required Talents first
            talentsUsed = Math.min(requiredTalents, currentTalents);
            const remainingTalentsNeeded = requiredTalents - talentsUsed;

            // If we don't have enough Talents, convert points to cover shortage
            if (remainingTalentsNeeded > 0) {
              const pointsForMissingTalents = remainingTalentsNeeded * 500;
              pointsUsed = pointsForMissingTalents + requiredPoints;
            } else if (currentTalents > requiredTalents) {
              // We have extra Talents, can use them instead of points
              const extraTalents = currentTalents - requiredTalents;
              const pointsWeCanCoverWithTalents = Math.floor(requiredPoints / 500);
              const talentsToUseForPoints = Math.min(extraTalents, pointsWeCanCoverWithTalents);
              talentsUsed += talentsToUseForPoints;
              pointsUsed = requiredPoints - (talentsToUseForPoints * 500);
            } else {
              // Exact Talents, pay required Points
              pointsUsed = requiredPoints;
            }
          } else {
            // Pay with points only (convert Talents requirement to points)
            pointsUsed = totalCostInPoints;
          }

          if (currentUser?.uid) {
            purchaseUnlockable(currentUser.uid, unlockKey, pointsUsed, talentsUsed).then(result => {
              if (result.success && result.validatedData) {
                setUserData(prev => ({
                  ...prev,
                  totalPoints: result.validatedData.totalPoints,
                  talents: result.validatedData.talents !== undefined ? result.validatedData.talents : (prev.talents || 0) - talentsUsed,
                  unlockables: result.validatedData.unlockables,
                  purchaseHistory: [...(prev.purchaseHistory || []), recordLocalPurchase(unlockKey, totalCostInPoints, 'course')]
                }));
                const paymentMsg = talentsUsed > 0 ? `\n\n-${talentsUsed} Talents${pointsUsed > 0 ? ` -${pointsUsed} points` : ''}` : `\n\n-${pointsUsed} points`;
                showToast(`${course.name} unlocked! Welcome to class!${paymentMsg}`, 'success');
                setCurrentView(courseId);
                setShowMenu(false);
              } else {
              showToast(result.error || 'Failed to unlock course', 'error');
            }
          }).catch(err => {
            showToast('Error: ' + err.message, 'error');
          });
          } else {
            // Offline/guest unlock
            setUserData(prev => ({
              ...prev,
              totalPoints: Math.max(0, prev.totalPoints - pointsUsed),
              talents: Math.max(0, (prev.talents || 0) - talentsUsed),
              unlockables: { ...(prev.unlockables || {}), [unlockKey]: true },
              purchaseHistory: [...(prev.purchaseHistory || []), recordLocalPurchase(unlockKey, course.cost, 'course')]
            }));
            const paymentMsg = talentsUsed > 0 ? `\n\n-${talentsUsed} Talents${pointsUsed > 0 ? ` -${pointsUsed} points` : ''}` : `\n\n-${pointsUsed} points`;
            showToast(`${course.name} unlocked! Welcome to class!${paymentMsg}`, 'success');
            setCurrentView(courseId);
            setShowMenu(false);
          }
        setShowPurchaseModal(false);
      }
    });
    setShowPurchaseModal(true);
  } else {
    const shortageInPoints = totalCostInPoints - totalWealthInPoints;
    const costDisplay = requiredPoints > 0
      ? `${requiredTalents} Talent${requiredTalents !== 1 ? 's' : ''} + ${requiredPoints} Points`
      : `${requiredTalents} Talent${requiredTalents !== 1 ? 's' : ''}`;
    showToast(`Need ${shortageInPoints} more points to access ${course.name}\n\nCost: ${costDisplay}\nYou have: ${currentPoints} points + ${currentTalents} Talents`, 'error');
  }
};

const isVerseOnCooldown = (verseId, quizType, verseProgress) => {
  const cooldowns = verseProgress?.[verseId]?.quizCooldowns;
  if (!cooldowns || !cooldowns[quizType]) return false;
  return Date.now() < cooldowns[quizType];
};

const levelToDifficulty = (level = 'Beginner') => {
  switch (level) {
    case 'Beginner':
      return 'Beginner';
    case 'Intermediate':
      return 'Intermediate';
    case 'Advanced':
    case 'Elite':
      return 'Advanced';
    case 'Eli Challenge':
      return 'Eli Challenge';
    default:
      return 'Beginner';
  }
};

// Helper function to strip verse numbers from the beginning of verse text
const stripVerseNumbers = (text) => {
  if (!text) return text;
  // Remove leading verse numbers in multiple formats:
  // - "1 ", "12 ", "23 " (simple verse numbers)
  // - "3:16 " (reference-style)
  // - "23. " (verse with period)
  // - "23." at the very beginning
  let cleaned = text;

  // Remove patterns like "23. " or "23 " from the start
  cleaned = cleaned.replace(/^\d+\.\s*/, '');
  cleaned = cleaned.replace(/^\d+(?::\d+)?\s+/, '');

  return cleaned.trim();
};

const resolveVerseText = async (reference, translationPref, options = {}) => {
  const preferred = normalizeTranslation(translationPref || 'ESV');
  // 1) Try local corpus (handles ranges)
  const localRange = await getLocalVersesRange(preferred, reference, options);
  if (localRange) return { text: stripVerseNumbers(localRange.text), translation: localRange.translation || preferred };
  const local = await getLocalVerseByReference(preferred, reference, options);
  if (local) return { text: stripVerseNumbers(local.text), translation: local.translation || preferred };

  // Never substitute another version or quiz a placeholder as scripture.
  throw new Error('Scripture unavailable in '+preferred+': '+reference);
};

const pickCuratedReference = (quizType, userData, usePersonalVerses = false) => {
  // If using personal verses, pick from personal verse bank
  if (usePersonalVerses) {
    const personalVerses = userData.personalMemoryVerses || [];
    if (personalVerses.length === 0) return DEFAULT_VERSE_FALLBACK.reference;

    // Filter out verses on cooldown
    const eligible = personalVerses.filter(v => !isVerseOnCooldown(v.reference, quizType, userData.verseProgress));
    const pool = eligible.length > 0 ? eligible : personalVerses;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    return picked ? picked.reference : DEFAULT_VERSE_FALLBACK.reference;
  }

  const difficulty = levelToDifficulty(userData.currentLevel);
  const refs = getAllReferencesForDifficulty(difficulty);
  if (!refs || refs.length === 0) return DEFAULT_VERSE_FALLBACK.reference;

  // filter out cooldown references for this quiz type
  const eligible = refs.filter(ref => !isVerseOnCooldown(ref, quizType, userData.verseProgress));
  const pool = eligible.length > 0 ? eligible : refs; // if all on cooldown, allow full list
  const picked = pool[Math.floor(Math.random() * pool.length)];
  return picked || DEFAULT_VERSE_FALLBACK.reference;
};
  // Start quiz with covenant
  const startQuizWithCovenant = (type, usePersonalVerses = false) => {
    setPendingQuizType({ type, usePersonalVerses });

    // Check if covenant was shown in the last hour
    const lastCovenantTime = localStorage.getItem('lastFocusCovenantTime');
    const oneHourInMs = 60 * 60 * 1000;

    if (lastCovenantTime) {
      const timeSinceLastCovenant = Date.now() - parseInt(lastCovenantTime);
      if (timeSinceLastCovenant < oneHourInMs) {
        // Skip covenant, go straight to guided access
        setShowGuidedAccess(true);
        return;
      }
    }

    // Show covenant if more than 1 hour has passed or never shown
    setShowFocusCovenant(true);
  };

  const handleCovenantAccept = () => {
    // Save timestamp when covenant is accepted
    localStorage.setItem('lastFocusCovenantTime', Date.now().toString());
    setShowFocusCovenant(false);
    setShowGuidedAccess(true);
  };

  const handleGuidedAccessConfirm = () => {
    setShowGuidedAccess(false);
    setFocusEnabled(true);
    if (pendingQuizType) {
      startQuiz(pendingQuizType.type, pendingQuizType.usePersonalVerses);
    }
  };

  const handleGuidedAccessSkip = () => {
    setShowGuidedAccess(false);
    setFocusEnabled(true);
    if (pendingQuizType) {
      startQuiz(pendingQuizType.type, pendingQuizType.usePersonalVerses);
    }
  };

  // Streak Redemption Handlers
  const handleStreakRedemption = () => {
    const REDEMPTION_COST = 2000;
    const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000;

    if (userData.totalPoints < REDEMPTION_COST) {
      showToast('Not enough points to redeem streak!', 'error');
      return;
    }

    if (!userData.streakLostAt || !userData.lastKnownStreak) {
      showToast('No streak available to redeem!', 'error');
      return;
    }

    const redemptionWindowStart = Number(userData.streakRedemptionOfferStartedAt || 0);
    if (redemptionWindowStart && Date.now() - redemptionWindowStart >= TWENTY_FOUR_HOURS) {
      showToast('24-hour redemption window expired!', 'error');
      return;
    }

    // Clean up dismissal tracking for this redeemed streak.
    const dismissalCountKey = `streakRedemptionDismissCount_${userData.streakLostAt}`;
    const offerStateKey = `streakRedemptionOfferState_${userData.streakLostAt}`;
    localStorage.removeItem(dismissalCountKey);
    localStorage.removeItem(offerStateKey);
    // Backward-compatible cleanup for older key format.
    localStorage.removeItem(`streakRedemptionDismissed_${userData.streakLostAt}`);

    // Restore streak by backdating today's streak record
    const todayDate = new Date();
    todayDate.setHours(0, 0, 0, 0);
    const todayString = localDateString(todayDate);

    const streakData = readStreakData();
    for (let i = 0; i < userData.lastKnownStreak; i++) {
      const date = new Date(todayDate);
      date.setDate(date.getDate() - i);
      const key = localDateString(date);
      streakData[key] = { ...(streakData[key] || {}), marked: true };
    }
    localStorage.setItem('streakData', JSON.stringify(streakData));

    // Recalculate streak
    const restoredStreak = calculateCurrentStreak();

    // Update user data with functional math to avoid stale-state point drift.
    setUserData(prev => {
      const currentPoints = Number(prev.totalPoints) || 0;
      return {
        ...prev,
        currentStreak: restoredStreak,
        totalPoints: Math.max(0, currentPoints - REDEMPTION_COST),
        streakLostAt: null, // Clear the lost timestamp
        streakRedemptionOfferStartedAt: null,
        lastKnownStreak: 0 // Reset
      };
    });

    if (currentUser?.uid) {
      updateUserProgress(currentUser.uid, { currentStreak: restoredStreak, streakData, totalPoints: Math.max(0, userData.totalPoints - REDEMPTION_COST), streakLostAt: null, streakRedemptionOfferStartedAt: null, lastKnownStreak: 0 });
    }
    setShowStreakRedemption(false);
    showToast(`🔥 Streak Restored!\n\nYour ${restoredStreak}-day streak has been redeemed!\n\n-${REDEMPTION_COST} points`, 'success');
  };

  const handleMannaRedemption = () => {
    const MANNA_COST = 10; // 10 Manna
    const POINTS_REWARD = 5; // 5 points
    const MAX_DAILY_REDEMPTIONS = 200; // Max 200 points per day

    const currentManna = userData.manna || 0;
    const currentRedemptions = userData.mannaRedemptionsToday || 0;

    // Check if user has enough Manna
    if (currentManna < MANNA_COST) {
      showToast('Not enough Manna! You need 10 Manna to redeem 5 points.', 'error');
      return;
    }

    // Check if user has reached daily redemption limit
    if (currentRedemptions >= MAX_DAILY_REDEMPTIONS) {
      showToast('Daily redemption limit reached! You can redeem up to 200 points per day.', 'error');
      return;
    }

    // Calculate new values
    const newManna = currentManna - MANNA_COST;
    const newPoints = userData.totalPoints + POINTS_REWARD;
    const newRedemptions = currentRedemptions + POINTS_REWARD;

    // Create transaction record for manna redemption
    const mannaTransaction = {
      timestamp: Date.now(),
      points: POINTS_REWARD,
      type: 'manna_redemption',
      mannaCost: MANNA_COST
    };

    // Update user data
    const updates = {
      manna: newManna,
      totalPoints: newPoints,
      mannaRedemptionsToday: newRedemptions,
      quizHistory: [...(userData.quizHistory || []), mannaTransaction]
    };

    setUserData(prev => ({
      ...prev,
      ...updates
    }));

    // Sync to Firebase
    if (currentUser?.uid) {
      updateUserProgress(currentUser.uid, updates).catch(err =>
        console.error('Error syncing Manna redemption:', err)
      );
    }

    const remaining = MAX_DAILY_REDEMPTIONS - newRedemptions;
    showToast(`🌾 Manna Redeemed!\n\n+${POINTS_REWARD} points\n-${MANNA_COST} Manna\n\n${remaining} points remaining today`, 'success');
  };

  const handleKeysRedemption = () => {
    const POINTS_PER_KEY = 2; // 2 points per key
    const currentKeys = userData.keys || 0;

    // Check if user has any keys
    if (currentKeys === 0) {
      showToast('You don\'t have any Keys of Understanding to redeem!', 'error');
      return;
    }

    // Convert all keys to points
    const pointsEarned = currentKeys * POINTS_PER_KEY;
    const newPoints = userData.totalPoints + pointsEarned;

    // Create transaction record for keys redemption
    const keysTransaction = {
      timestamp: Date.now(),
      points: pointsEarned,
      type: 'keys_redemption',
      keysRedeemed: currentKeys
    };

    // Update user data
    const updates = {
      keys: 0,
      totalPoints: newPoints,
      quizHistory: [...(userData.quizHistory || []), keysTransaction]
    };

    setUserData(prev => ({
      ...prev,
      ...updates
    }));

    // Sync to Firebase
    if (currentUser?.uid) {
      updateUserProgress(currentUser.uid, updates).catch(err =>
        console.error('Error syncing Keys redemption:', err)
      );
    }

    playChaChing();
    showToast(`🔑 Keys of Understanding Redeemed!\n\n+${pointsEarned} points\n-${currentKeys} Keys\n\nYour perseverance has been rewarded!`, 'success');
  };

  const handleManuscriptPurchase = (manuscriptId, option) => {
    const pointsCost = option.points || 0;
    const talentsCost = option.talents || 0;
    const currentPoints = userData.totalPoints || 0;
    const currentTalents = userData.talents || 0;

    // Check if user has enough currency
    if (currentPoints < pointsCost) {
      showToast(`Need ${pointsCost} points to purchase with this option`, 'error');
      return;
    }

    if (currentTalents < talentsCost) {
      showToast(`Need ${talentsCost.toFixed(2)} Talents to purchase with this option`, 'error');
      return;
    }

    const manuscript = MANUSCRIPT_PRICING[manuscriptId];
    if (!manuscript) return;

    // Confirm purchase
    const confirmMessage = talentsCost > 0 && pointsCost > 0
      ? `Unlock ${manuscript.name} for ${pointsCost} points + ${talentsCost} Talents?`
      : talentsCost > 0
      ? `Unlock ${manuscript.name} for ${talentsCost} Talents?`
      : `Unlock ${manuscript.name} for ${pointsCost} points?`;

    if (window.confirm(confirmMessage)) {
      playChaChing();

      if (currentUser?.uid) {
        // Purchase with points and/or talents
        purchaseUnlockable(currentUser.uid, manuscriptId, pointsCost).then(result => {
          if (result.success && result.validatedData) {
            // Also deduct talents if needed
            const updates = {
              totalPoints: result.validatedData.totalPoints,
              talents: parseFloat((currentTalents - talentsCost).toFixed(2)),
              unlockables: result.validatedData.unlockables,
              purchaseHistory: [
                ...(userData.purchaseHistory || []),
                {
                  timestamp: Date.now(),
                  cost: pointsCost,
                  talentsCost: talentsCost,
                  unlockableId: manuscriptId,
                  type: 'manuscript'
                }
              ]
            };

            setUserData(prev => ({
              ...prev,
              ...updates
            }));

            // Sync talents deduction to Firebase
            if (talentsCost > 0 && currentUser?.uid) {
              updateUserProgress(currentUser.uid, { talents: updates.talents }).catch(err =>
                console.error('Error syncing talent deduction:', err)
              );
            }

            showToast(`📜 ${manuscript.name} unlocked!`, 'success');
          } else {
            showToast(result.error || 'Failed to unlock', 'error');
          }
        });
      }
    }
  };

  const handleTalentsConversion = (amount) => {
    const CONVERSION_DAYS = 25; // 25 days to convert
    const WEEKLY_GROWTH = 0.02; // 2% per week

    // Check if user has enough points
    if (userData.totalPoints < amount) {
      showToast('Not enough points for this conversion!', 'error');
      return;
    }

    const now = Date.now();
    const completesAt = now + (CONVERSION_DAYS * 86400000); // 25 days in milliseconds

    // Deduct points
    const newPoints = userData.totalPoints - amount;

    // Create new conversion
    const newConversion = {
      id: `talent_${now}`,
      amount,
      pointsInvested: amount,
      startedAt: now,
      completesAt,
      growthRate: WEEKLY_GROWTH,
      status: 'converting'
    };

    // Update conversions array
    const newConversions = [...(userData.talentsConversions || []), newConversion];

    // Create transaction record for Points Bank history
    const talentTransaction = {
      timestamp: now,
      cost: amount,
      unlockableId: 'talent_conversion',
      type: 'talent_conversion'
    };

    // Update user data
    const updates = {
      totalPoints: newPoints,
      talentsConversions: newConversions,
      purchaseHistory: [...(userData.purchaseHistory || []), talentTransaction]
    };

    setUserData(prev => ({
      ...prev,
      ...updates
    }));

    // Sync to Firebase
    if (currentUser?.uid) {
      updateUserProgress(currentUser.uid, updates).catch(err =>
        console.error('Error syncing Talents conversion:', err)
      );
    }

    playChaChing();
    const talentsAmount = (amount / 500).toFixed(2); // 500 points = 1 Talent
    showToast(`Transferring ${amount} points to ${talentsAmount} Talent${parseFloat(talentsAmount) !== 1 ? 's' : ''}!\n\nConversion will complete in ${CONVERSION_DAYS} days.\nGrowth rate: ${(WEEKLY_GROWTH * 100).toFixed(0)}% per week`, 'success');
  };

  const handleTalentsCollect = (conversionId) => {
    const conversion = userData.talentsConversions?.find(c => c.id === conversionId);
    if (!conversion) return;

    const now = Date.now();
    const initialTalents = parseFloat((getConversionAmountPoints(conversion) / 500).toFixed(2));
    const talentsEarned = calculateConversionTalentsValue(conversion, now);

    // Update conversions to mark as collected
    const newConversions = userData.talentsConversions.filter(c => c.id !== conversionId);

    // Create transaction record for talent collection - this is an income transaction
    const talentCollectionTransaction = {
      timestamp: now,
      points: 0, // Not adding points, but documenting the talent collection
      unlockableId: 'talent_collection',
      type: 'talent_collection',
      talentsEarned: talentsEarned,
      initialAmount: conversion.amount
    };

    // Update user data
    const updates = {
      talents: parseFloat(((userData.talents || 0) + talentsEarned).toFixed(2)),
      talentsConversions: newConversions,
      quizHistory: [...(userData.quizHistory || []), talentCollectionTransaction]
    };

    setUserData(prev => ({
      ...prev,
      ...updates
    }));

    // Sync to Firebase
    if (currentUser?.uid) {
      updateUserProgress(currentUser.uid, updates).catch(err =>
        console.error('Error collecting Talents:', err)
      );
    }

    const growth = (talentsEarned - initialTalents).toFixed(2);
    const growthRatePct = (getConversionGrowthRate(conversion) * 100).toFixed(0);
    showToast(`Talents Collected!\n\n+${talentsEarned} Talents\nGrowth: +${growth} from ${growthRatePct}% weekly returns`, 'success');
  };

  const startQuiz = async (type, usePersonalVerses = false, groupId = null) => {
    // Check daily quiz limit (skip for personal verses - they're practice and award minimal points)
    if (!usePersonalVerses && !canTakeQuiz(type)) {
      const remaining = getRemainingQuizzes(type);
      showToast(`Daily limit reached!\n\nYou've completed ${DAILY_QUIZ_LIMIT} ${type} quizzes today.\nCome back tomorrow for more!`, 'error');
      return;
    }

    // Reset focus tracking for new quiz
    focusTracking.reset();

    setLoading(true);

    try {
      const preferredTranslation = normalizeTranslation(userData.selectedTranslation || 'ESV');
      const quizTranslation = preferredTranslation;
      // Pick a curated reference based on level, avoiding quiz-type cooldowns
      const personalPool = usePersonalVerses ? getPersonalQuizVerses(userData, groupId).filter(v => v.reference && typeof v.text === 'string' && v.text.trim()) : [];
      if (usePersonalVerses && !personalPool.length) {
        showToast(groupId === DAILY_REVIEW_SCOPE ? 'All caught up! No scriptures are due right now.' : 'No saved verses in this collection. Add verses before starting a quiz.', 'warning');
        setLoading(false);
        return;
      }
      const isDailyReview = usePersonalVerses && groupId === DAILY_REVIEW_SCOPE;
      if (isDailyReview) setDailyReviewMode(type);
      const pickedPersonal = usePersonalVerses ? (isDailyReview ? personalPool[0] : choosePersonalReviewVerse(personalPool, userData.personalVerseReviews)) : null;
      const reference = pickedPersonal ? pickedPersonal.reference : pickCuratedReference(type, userData, false);
      const verseTextInfo = pickedPersonal
        ? { text: stripVerseNumbers(pickedPersonal.text), translation: pickedPersonal.translation || quizTranslation }
        : await resolveVerseText(reference, quizTranslation, { simplifiedMode: userData.simplifiedMode });
    const normalizedQuizTranslation = verseTextInfo.translation || quizTranslation || 'ESV';

    let verse = {
      id: reference,
      reference,
      text: verseTextInfo.text,
      translation: normalizedQuizTranslation,
      ...(pickedPersonal ? { personalReviewKey: personalVerseKey(pickedPersonal), personalBankScope: personalBankSync.scope, dailyReview: isDailyReview } : {})
    };

    const words = verse.text.split(' ');

    if (type === 'fill-blank') {
      // Calculate difficulty based on quizzes completed
      // 0-20 quizzes: 3 blanks (beginner)
      // 21-50 quizzes: 4 blanks (intermediate)
      // 51-100 quizzes: 5 blanks (advanced)
      // 101-200 quizzes: 6 blanks (expert)
      // 200+ quizzes: 7 blanks (master)
      const quizzesCompleted = userData.quizzesCompleted || 0;
      let numBlanks = 3;
      if (quizzesCompleted > 200) numBlanks = 7;
      else if (quizzesCompleted > 100) numBlanks = 6;
      else if (quizzesCompleted > 50) numBlanks = 5;
      else if (quizzesCompleted > 20) numBlanks = 4;

      // Filter out articles and common words
      const articles = ['a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'be', 'been', 'has', 'have', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should'];

      // Get indices of meaningful words (not articles)
      const meaningfulIndices = [];
      words.forEach((word, index) => {
        const cleanWord = word.toLowerCase().replace(/[.,;:!?]/g, '');
        if (!articles.includes(cleanWord) && cleanWord.length > 2) {
          meaningfulIndices.push(index);
        }
      });

      // Select random meaningful words to blank out
      const actualBlanks = Math.min(numBlanks, meaningfulIndices.length);
      const selectedPairs = [];

      // Shuffle and select indices, keeping word/index pairs together
      const shuffled = [...meaningfulIndices].sort(() => Math.random() - 0.5);
      for (let i = 0; i < actualBlanks; i++) {
        const idx = shuffled[i];
        selectedPairs.push({ idx, word: words[idx] });
      }

      // Sort selections to keep blank order consistent with verse order
      selectedPairs.sort((a, b) => a.idx - b.idx);
      const selectedIndices = selectedPairs.map(p => p.idx);
      const blankAnswers = selectedPairs.map(p => p.word);

      // Create the question with blanks - use placeholder that we'll replace in UI
      const questionWords = [...words];
      selectedIndices.forEach((idx) => {
        questionWords[idx] = '___BLANK___';
      });

      // Create word bank with distractors
      const distractorWords = [];
      const allMeaningfulWords = words.filter((word, idx) => {
        const cleanWord = word.toLowerCase().replace(/[.,;:!?]/g, '');
        return !articles.includes(cleanWord) && cleanWord.length > 2 && !selectedIndices.includes(idx);
      });

      // Add 2-4 distractor words from the verse
      const numDistractors = Math.min(Math.floor(actualBlanks * 0.5) + 2, allMeaningfulWords.length);
      const shuffledDistractors = [...allMeaningfulWords].sort(() => Math.random() - 0.5);
      for (let i = 0; i < numDistractors; i++) {
        distractorWords.push(shuffledDistractors[i]);
      }

      // Create word bank items with unique IDs to handle duplicates
      const wordBankItems = [];
      blankAnswers.forEach((word, idx) => {
        wordBankItems.push({ word, id: `correct-${idx}` });
      });
      distractorWords.forEach((word, idx) => {
        wordBankItems.push({ word, id: `distractor-${idx}` });
      });

      // Shuffle word bank
      const shuffledWordBank = wordBankItems.sort(() => Math.random() - 0.5);

      setQuizState({
        quizId: Date.now(), // Unique ID to prevent timer reset on answer changes
        type: 'fill-blank',
        verse: { ...verse, text: verse.text },
        question: questionWords.join(' '),
        answer: blankAnswers.join(', '),
        blankWords: blankAnswers,
        blankIndices: selectedIndices,
        wordBank: shuffledWordBank,
        userAnswers: Array(actualBlanks).fill(null),
        selectedBlankIndex: null,
        isPersonalVerse: usePersonalVerses,
      });
    } else if (type === 'multiple-choice') {
      const correctAnswer = verse.reference;

      // Parse the correct reference to get book, chapter, verse
      const parseReference = (ref) => {
        const match = ref.match(/^((?:\d\s)?[A-Za-z]+)\s+(\d+):(\d+)$/);
        if (match) {
          return { book: match[1], chapter: parseInt(match[2]), verse: parseInt(match[3]) };
        }
        return null;
      };

      const correct = parseReference(correctAnswer);
      const wrongAnswers = [];

      // Define book groups
      const GOSPELS = ['Matthew', 'Mark', 'Luke', 'John'];
      const isGospel = correct && GOSPELS.includes(correct.book);

      // NT verses that quote OT (for trick questions)
      const NT_QUOTES_OT = [
        { nt: 'Matthew 4:4', ot: 'Deuteronomy 8:3' },
        { nt: 'Matthew 4:7', ot: 'Deuteronomy 6:16' },
        { nt: 'Matthew 4:10', ot: 'Deuteronomy 6:13' },
        { nt: 'Matthew 21:13', ot: 'Isaiah 56:7' },
        { nt: 'Mark 12:29-30', ot: 'Deuteronomy 6:4-5' },
        { nt: 'Luke 4:18', ot: 'Isaiah 61:1' },
        { nt: 'John 6:31', ot: 'Psalm 78:24' },
        { nt: 'Romans 3:10', ot: 'Psalm 14:1' },
        { nt: 'Hebrews 1:5', ot: 'Psalm 2:7' },
        { nt: 'James 2:8', ot: 'Leviticus 19:18' }
      ];

      if (correct) {
        // Randomly choose answer pattern
        let pattern = Math.random();

        if (isGospel) {
          // GOSPEL PATTERN: All 4 Gospels as options, only one correct
          wrongAnswers.length = 0;
          const otherGospels = GOSPELS.filter(g => g !== correct.book);

          otherGospels.forEach(gospel => {
            const randomChapter = Math.floor(Math.random() * 20) + 1;
            const randomVerse = Math.floor(Math.random() * 30) + 1;
            wrongAnswers.push(`${gospel} ${randomChapter}:${randomVerse}`);
          });
        } else if (pattern < 0.2) {
          // 20% chance: NT-quotes-OT TRICK QUESTION
          // Check if current verse is part of NT-OT pairs
          const quotePair = NT_QUOTES_OT.find(pair =>
            pair.nt === correctAnswer || pair.ot === correctAnswer
          );

          if (quotePair) {
            // Include both NT and OT as options to create confusion
            const pairedRef = correctAnswer === quotePair.nt ? quotePair.ot : quotePair.nt;
            wrongAnswers.push(pairedRef);

            // Add two more from same testament as correct answer
            const sameTestamentBooks = correctAnswer.includes('Matthew') || correctAnswer.includes('Mark') ||
                                       correctAnswer.includes('Luke') || correctAnswer.includes('John') ||
                                       correctAnswer.includes('Acts') || correctAnswer.includes('Romans') ||
                                       correctAnswer.includes('Corinthians') || correctAnswer.includes('Galatians') ||
                                       correctAnswer.includes('Ephesians') || correctAnswer.includes('Philippians') ||
                                       correctAnswer.includes('Colossians') || correctAnswer.includes('Thessalonians') ||
                                       correctAnswer.includes('Timothy') || correctAnswer.includes('Titus') ||
                                       correctAnswer.includes('Philemon') || correctAnswer.includes('Hebrews') ||
                                       correctAnswer.includes('James') || correctAnswer.includes('Peter') ||
                                       correctAnswer.includes('John') || correctAnswer.includes('Jude') ||
                                       correctAnswer.includes('Revelation');

            if (sameTestamentBooks) {
              // NT books for additional options
              const ntBooks = ['Acts 1:8', 'Romans 8:28', '1 Corinthians 13:13', 'Ephesians 2:8', 'Philippians 4:13'];
              const filtered = ntBooks.filter(ref => ref !== correctAnswer && ref !== pairedRef);
              wrongAnswers.push(...filtered.slice(0, 2));
            } else {
              // OT books for additional options
              const otBooks = ['Genesis 1:1', 'Exodus 20:3', 'Psalm 23:1', 'Proverbs 3:5', 'Isaiah 40:31'];
              const filtered = otBooks.filter(ref => ref !== correctAnswer && ref !== pairedRef);
              wrongAnswers.push(...filtered.slice(0, 2));
            }
          } else {
            // Fallback to standard pattern if not a quote pair
            pattern = 0.5; // Use standard pattern
          }
        }

        if (pattern >= 0.2 && pattern < 0.5 && !isGospel) {
          // 30% chance: ODD ONE OUT - Correct answer from different book, 3 wrong from same book
          const wrongBookOptions = ['Genesis', 'Exodus', 'Psalms', 'Proverbs', 'Isaiah', 'Matthew', 'John', 'Romans', 'Ephesians'];
          const wrongBook = wrongBookOptions.find(book => book !== correct.book) || 'Genesis';

          // Generate 3 references from the same wrong book
          for (let i = 0; i < 3; i++) {
            const randomChapter = Math.floor(Math.random() * 20) + 1;
            const randomVerse = Math.floor(Math.random() * 30) + 1;
            wrongAnswers.push(`${wrongBook} ${randomChapter}:${randomVerse}`);
          }
        } else if (!isGospel && wrongAnswers.length === 0) {
          // 50% chance: STANDARD PATTERN - Varied mix (default behavior)
          // Generate 2 close wrong answers (same book or nearby verses)
          // Close answer 1: Same book, different chapter
          const nearbyChapter = correct.chapter + (Math.random() > 0.5 ? 1 : -1);
          const nearbyVerse = Math.floor(Math.random() * 20) + 1;
          wrongAnswers.push(`${correct.book} ${Math.max(1, nearbyChapter)}:${nearbyVerse}`);

          // Close answer 2: Same book, same chapter, different verse
          const differentVerse = correct.verse + (Math.random() > 0.5 ? 3 : -3);
          wrongAnswers.push(`${correct.book} ${correct.chapter}:${Math.max(1, differentVerse)}`);

          // Far answer: Completely different book
          const farBooks = ['Genesis 1:1', 'Exodus 20:3', 'Leviticus 19:18', 'Deuteronomy 6:5',
                            'Joshua 1:9', '1 Samuel 16:7', 'Job 19:25', 'Psalm 23:1', 'Psalm 119:105',
                            'Proverbs 3:5', 'Isaiah 40:31', 'Jeremiah 29:11', 'Daniel 3:17',
                            'Matthew 5:14', 'Matthew 28:19', 'Mark 10:45', 'Luke 6:31', 'John 1:1', 'John 14:6',
                            'Acts 1:8', 'Romans 3:23', 'Romans 8:28', '1 Corinthians 13:13',
                            'Galatians 5:22', 'Ephesians 6:11', 'Philippians 4:13',
                            'Colossians 3:23', '1 Thessalonians 5:16', 'Hebrews 11:1', 'James 1:2',
                            '1 Peter 5:7', '1 John 4:8', 'Revelation 21:4'];

          const farOptions = farBooks.filter(ref => {
            const farRef = parseReference(ref);
            return farRef && farRef.book !== correct.book;
          });

          if (farOptions.length > 0) {
            wrongAnswers.push(farOptions[Math.floor(Math.random() * farOptions.length)]);
          } else {
            wrongAnswers.push('Genesis 1:1');
          }
        }
      } else {
        // Fallback if parsing fails
        wrongAnswers.push('John 1:1', 'Genesis 1:1', 'Psalm 119:105');
      }

      // Filter out any duplicates or the correct answer
      const uniqueWrongAnswers = [...new Set(wrongAnswers)].filter(r => r !== correctAnswer);
      const allAnswers = [correctAnswer, ...uniqueWrongAnswers.slice(0, 3)].sort(() => Math.random() - 0.5);

      // Strip verse numbers from the text (e.g., "1 In the beginning..." -> "In the beginning...")
      const cleanedText = verse.text.replace(/^\d+\s+/, '');

      setQuizState({
        quizId: Date.now(), // Unique ID to prevent timer reset on answer changes
        type: 'multiple-choice',
        verse: { ...verse, text: verse.text },
        question: cleanedText,
        correctAnswer,
        // Options remain references; strip verse numbers for display only
        options: allAnswers,
        userAnswer: null,
        isPersonalVerse: usePersonalVerses,
      });
    } else if (type === 'reference-recall') {
      setQuizState({
        quizId: Date.now(), // Unique ID to prevent timer reset on answer changes
        type: 'reference-recall',
        verse: { ...verse, text: verse.text },
        question: verse.text,
        answer: verse.reference,
        userAnswer: '',
        isPersonalVerse: usePersonalVerses,
      });
    } else if (type === 'verse-scramble') {
      // Build a stable, pre-shuffled word bank for verse scramble
      const words = (verse.text || '')
        .split(' ')
        .filter(word => !/^\d+[.:,;]?$/u.test(word.trim()));
      const wordObjects = words.map((word, idx) => ({
        id: `word-${idx}`,
        word
      }));
      const scrambled = [...wordObjects].sort(() => Math.random() - 0.5);

      setQuizState({
        quizId: Date.now(), // Unique ID to prevent timer reset on answer changes
        type: 'verse-scramble',
        verse: { ...verse, text: verse.text },
        question: verse.text,
        answer: verse.text,
        userAnswer: '',
        scrambledWords: scrambled,
        isPersonalVerse: usePersonalVerses
      });
    }

    setCurrentView('quiz');
  } catch (error) {
    console.error('Error loading verse:', error);
    showToast('Error loading verse. Please try again.', 'error');
  }

  setLoading(false);
};

// Start Verse Detective quiz
const startVerseDetective = async () => {
  // Check daily quiz limit
  if (!canTakeQuiz('verse-detective')) {
    showToast(`Daily limit reached!\n\nYou've completed ${DAILY_QUIZ_LIMIT} verse-detective quizzes today.\nCome back tomorrow for more!`, 'error');
    return;
  }

  setLoading(true);

  try {
    // Pick a curated reference based on level
    const reference = pickCuratedReference('verse-detective', userData, false);
    const detectiveTranslation = normalizeTranslation(userData.selectedTranslation || 'ESV');
    const verseTextInfo = await resolveVerseText(reference, detectiveTranslation, { simplifiedMode: userData.simplifiedMode });
    const verse = {
      id: reference,
      reference,
      text: verseTextInfo.text,
      translation: verseTextInfo.translation || detectiveTranslation || 'ESV'
    };

    // Generate wrong references using advanced multiple-choice logic
    const parseReference = (ref) => {
      const match = ref.match(/^((?:\d\s)?[A-Za-z]+)\s+(\d+):(\d+)$/);
      if (match) {
        return { book: match[1], chapter: parseInt(match[2]), verse: parseInt(match[3]) };
      }
      return null;
    };

    const correctAnswer = verse.reference;
    const correct = parseReference(correctAnswer);
    const wrongReferences = [];

    // Define book groups
    const GOSPELS = ['Matthew', 'Mark', 'Luke', 'John'];
    const isGospel = correct && GOSPELS.includes(correct.book);

    // NT verses that quote OT (for trick questions)
    const NT_QUOTES_OT = [
      { nt: 'Matthew 4:4', ot: 'Deuteronomy 8:3' },
      { nt: 'Matthew 4:7', ot: 'Deuteronomy 6:16' },
      { nt: 'Matthew 4:10', ot: 'Deuteronomy 6:13' },
      { nt: 'Matthew 21:13', ot: 'Isaiah 56:7' },
      { nt: 'Mark 12:29-30', ot: 'Deuteronomy 6:4-5' },
      { nt: 'Luke 4:18', ot: 'Isaiah 61:1' },
      { nt: 'John 6:31', ot: 'Psalm 78:24' },
      { nt: 'Romans 3:10', ot: 'Psalm 14:1' },
      { nt: 'Hebrews 1:5', ot: 'Psalm 2:7' },
      { nt: 'James 2:8', ot: 'Leviticus 19:18' }
    ];

    if (correct) {
      // Randomly choose answer pattern
      let pattern = Math.random();

      if (isGospel) {
        // GOSPEL PATTERN: All 4 Gospels as options, only one correct
        wrongReferences.length = 0;
        const otherGospels = GOSPELS.filter(g => g !== correct.book);

        otherGospels.forEach(gospel => {
          const randomChapter = Math.floor(Math.random() * 20) + 1;
          const randomVerse = Math.floor(Math.random() * 30) + 1;
          wrongReferences.push(`${gospel} ${randomChapter}:${randomVerse}`);
        });
      } else if (pattern < 0.2) {
        // 20% chance: NT-quotes-OT TRICK QUESTION
        const quotePair = NT_QUOTES_OT.find(pair =>
          pair.nt === correctAnswer || pair.ot === correctAnswer
        );

        if (quotePair) {
          // Include both NT and OT as options to create confusion
          const pairedRef = correctAnswer === quotePair.nt ? quotePair.ot : quotePair.nt;
          wrongReferences.push(pairedRef);

          // Add two more from same testament as correct answer
          const sameTestamentBooks = correctAnswer.includes('Matthew') || correctAnswer.includes('Mark') ||
                                     correctAnswer.includes('Luke') || correctAnswer.includes('John') ||
                                     correctAnswer.includes('Acts') || correctAnswer.includes('Romans') ||
                                     correctAnswer.includes('Corinthians') || correctAnswer.includes('Galatians') ||
                                     correctAnswer.includes('Ephesians') || correctAnswer.includes('Philippians') ||
                                     correctAnswer.includes('Colossians') || correctAnswer.includes('Thessalonians') ||
                                     correctAnswer.includes('Timothy') || correctAnswer.includes('Titus') ||
                                     correctAnswer.includes('Philemon') || correctAnswer.includes('Hebrews') ||
                                     correctAnswer.includes('James') || correctAnswer.includes('Peter') ||
                                     correctAnswer.includes('John') || correctAnswer.includes('Jude') ||
                                     correctAnswer.includes('Revelation');

          if (sameTestamentBooks) {
            // NT books for additional options
            const ntBooks = ['Acts 1:8', 'Romans 8:28', '1 Corinthians 13:13', 'Ephesians 2:8', 'Philippians 4:13'];
            const filtered = ntBooks.filter(ref => ref !== correctAnswer && ref !== pairedRef);
            wrongReferences.push(...filtered.slice(0, 2));
          } else {
            // OT books for additional options
            const otBooks = ['Genesis 1:1', 'Exodus 20:3', 'Psalm 23:1', 'Proverbs 3:5', 'Isaiah 40:31'];
            const filtered = otBooks.filter(ref => ref !== correctAnswer && ref !== pairedRef);
            wrongReferences.push(...filtered.slice(0, 2));
          }
        } else {
          // Fallback to standard pattern if not a quote pair
          pattern = 0.5; // Use standard pattern
        }
      }

      if (pattern >= 0.2 && pattern < 0.5 && !isGospel) {
        // 30% chance: ODD ONE OUT - Correct answer from different book, 3 wrong from same book
        const wrongBookOptions = ['Genesis', 'Exodus', 'Psalms', 'Proverbs', 'Isaiah', 'Matthew', 'John', 'Romans', 'Ephesians'];
        const wrongBook = wrongBookOptions.find(book => book !== correct.book) || 'Genesis';

        // Generate 3 references from the same wrong book
        for (let i = 0; i < 3; i++) {
          const randomChapter = Math.floor(Math.random() * 20) + 1;
          const randomVerse = Math.floor(Math.random() * 30) + 1;
          wrongReferences.push(`${wrongBook} ${randomChapter}:${randomVerse}`);
        }
      } else if (!isGospel && wrongReferences.length === 0) {
        // 50% chance: STANDARD PATTERN - Varied mix (default behavior)
        // Generate 2 close wrong answers (same book or nearby verses)
        // Close answer 1: Same book, different chapter
        const nearbyChapter = correct.chapter + (Math.random() > 0.5 ? 1 : -1);
        const nearbyVerse = Math.floor(Math.random() * 20) + 1;
        wrongReferences.push(`${correct.book} ${Math.max(1, nearbyChapter)}:${nearbyVerse}`);

        // Close answer 2: Same book, same chapter, different verse
        const differentVerse = correct.verse + (Math.random() > 0.5 ? 3 : -3);
        wrongReferences.push(`${correct.book} ${correct.chapter}:${Math.max(1, differentVerse)}`);

        // Far answer: Completely different book
        const farBooks = ['Genesis 1:1', 'Exodus 20:3', 'Leviticus 19:18', 'Deuteronomy 6:5',
                          'Joshua 1:9', '1 Samuel 16:7', 'Job 19:25', 'Psalm 23:1', 'Psalm 119:105',
                          'Proverbs 3:5', 'Isaiah 40:31', 'Jeremiah 29:11', 'Daniel 3:17',
                          'Matthew 5:14', 'Matthew 28:19', 'Mark 10:45', 'Luke 6:31', 'John 1:1', 'John 14:6',
                          'Acts 1:8', 'Romans 3:23', 'Romans 8:28', '1 Corinthians 13:13',
                          'Galatians 5:22', 'Ephesians 6:11', 'Philippians 4:13',
                          'Colossians 3:23', '1 Thessalonians 5:16', 'Hebrews 11:1', 'James 1:2',
                          '1 Peter 5:7', '1 John 4:8', 'Revelation 21:4'];

        const farOptions = farBooks.filter(ref => {
          const farRef = parseReference(ref);
          return farRef && farRef.book !== correct.book;
        });

        if (farOptions.length > 0) {
          wrongReferences.push(farOptions[Math.floor(Math.random() * farOptions.length)]);
        } else {
          wrongReferences.push('Genesis 1:1');
        }
      }
    } else {
      // Fallback if parsing fails
      wrongReferences.push('John 1:1', 'Genesis 1:1', 'Psalm 119:105');
    }

    // Filter out duplicates and correct answer
    const uniqueWrongReferences = [...new Set(wrongReferences)].filter(r => r !== verse.reference).slice(0, 3);

    // Set verse detective data and switch to view
    setVerseDetectiveData({
      verse,
      wrongReferences: uniqueWrongReferences,
      canEarnPoints: true,
      isPersonalVerse: false
    });

    setCurrentView('verse-detective');
  } catch (error) {
    console.error('Error loading Verse Detective:', error);
    showToast('Error loading Verse Detective. Please try again.', 'error');
  }

  setLoading(false);
};

// Start Personal Verse Detective quiz
const startPersonalVerseDetective = async (groupId = null) => {
  setLoading(true);

  try {
    const personalVerses = getPersonalQuizVerses(userData, groupId).filter(v => v.reference && typeof v.text === 'string' && v.text.trim());

    if (personalVerses.length === 0) {
      showToast(groupId === DAILY_REVIEW_SCOPE ? 'All caught up! No scriptures are due right now.' : 'No saved verses in this collection. Add verses before starting a quiz.', 'warning');
      setLoading(false);
      return;
    }

    // Check daily completion limit (3 per day with points)
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    const completionsToday = userData.personalVerseDetectiveCompletions?.[today] || 0;
    const canEarnPoints = completionsToday < 3;

    // Pick a random personal verse
    const isDailyReview = groupId === DAILY_REVIEW_SCOPE;
    if (isDailyReview) setDailyReviewMode('verse-detective');
    const randomVerse = isDailyReview ? personalVerses[0] : choosePersonalReviewVerse(personalVerses, userData.personalVerseReviews);
    const reference = randomVerse.reference;

    const verseTextInfo = { text: stripVerseNumbers(randomVerse.text), translation: randomVerse.translation || 'ESV' };
    const verse = {
      id: reference,
      reference,
      text: verseTextInfo.text,
      translation: verseTextInfo.translation || 'ESV',
      personalReviewKey: personalVerseKey(randomVerse),
      personalBankScope: personalBankSync.scope,
      dailyReview: isDailyReview
    };

    // Generate wrong references using advanced multiple-choice logic
    const parseReference = (ref) => {
      const match = ref.match(/^((?:\d\s)?[A-Za-z]+)\s+(\d+):(\d+)$/);
      if (match) {
        return { book: match[1], chapter: parseInt(match[2]), verse: parseInt(match[3]) };
      }
      return null;
    };

    const correctAnswer = verse.reference;
    const correct = parseReference(correctAnswer);
    const wrongReferences = [];

    // Define book groups
    const GOSPELS = ['Matthew', 'Mark', 'Luke', 'John'];
    const isGospel = correct && GOSPELS.includes(correct.book);

    // NT verses that quote OT (for trick questions)
    const NT_QUOTES_OT = [
      { nt: 'Matthew 4:4', ot: 'Deuteronomy 8:3' },
      { nt: 'Matthew 4:7', ot: 'Deuteronomy 6:16' },
      { nt: 'Matthew 4:10', ot: 'Deuteronomy 6:13' },
      { nt: 'Matthew 21:13', ot: 'Isaiah 56:7' },
      { nt: 'Mark 12:29-30', ot: 'Deuteronomy 6:4-5' },
      { nt: 'Luke 4:18', ot: 'Isaiah 61:1' },
      { nt: 'John 6:31', ot: 'Psalm 78:24' },
      { nt: 'Romans 3:10', ot: 'Psalm 14:1' },
      { nt: 'Hebrews 1:5', ot: 'Psalm 2:7' },
      { nt: 'James 2:8', ot: 'Leviticus 19:18' }
    ];

    if (correct) {
      // Randomly choose answer pattern
      let pattern = Math.random();

      if (isGospel) {
        // GOSPEL PATTERN: All 4 Gospels as options, only one correct
        wrongReferences.length = 0;
        const otherGospels = GOSPELS.filter(g => g !== correct.book);

        otherGospels.forEach(gospel => {
          const randomChapter = Math.floor(Math.random() * 20) + 1;
          const randomVerse = Math.floor(Math.random() * 30) + 1;
          wrongReferences.push(`${gospel} ${randomChapter}:${randomVerse}`);
        });
      } else if (pattern < 0.2) {
        // 20% chance: NT-quotes-OT TRICK QUESTION
        const quotePair = NT_QUOTES_OT.find(pair =>
          pair.nt === correctAnswer || pair.ot === correctAnswer
        );

        if (quotePair) {
          // Include both NT and OT as options to create confusion
          const pairedRef = correctAnswer === quotePair.nt ? quotePair.ot : quotePair.nt;
          wrongReferences.push(pairedRef);

          // Add two more from same testament as correct answer
          const sameTestamentBooks = correctAnswer.includes('Matthew') || correctAnswer.includes('Mark') ||
                                     correctAnswer.includes('Luke') || correctAnswer.includes('John') ||
                                     correctAnswer.includes('Acts') || correctAnswer.includes('Romans') ||
                                     correctAnswer.includes('Corinthians') || correctAnswer.includes('Galatians') ||
                                     correctAnswer.includes('Ephesians') || correctAnswer.includes('Philippians') ||
                                     correctAnswer.includes('Colossians') || correctAnswer.includes('Thessalonians') ||
                                     correctAnswer.includes('Timothy') || correctAnswer.includes('Titus') ||
                                     correctAnswer.includes('Philemon') || correctAnswer.includes('Hebrews') ||
                                     correctAnswer.includes('James') || correctAnswer.includes('Peter') ||
                                     correctAnswer.includes('John') || correctAnswer.includes('Jude') ||
                                     correctAnswer.includes('Revelation');

          if (sameTestamentBooks) {
            // NT books for additional options
            const ntBooks = ['Acts 1:8', 'Romans 8:28', '1 Corinthians 13:13', 'Ephesians 2:8', 'Philippians 4:13'];
            const filtered = ntBooks.filter(ref => ref !== correctAnswer && ref !== pairedRef);
            wrongReferences.push(...filtered.slice(0, 2));
          } else {
            // OT books for additional options
            const otBooks = ['Genesis 1:1', 'Exodus 20:3', 'Psalm 23:1', 'Proverbs 3:5', 'Isaiah 40:31'];
            const filtered = otBooks.filter(ref => ref !== correctAnswer && ref !== pairedRef);
            wrongReferences.push(...filtered.slice(0, 2));
          }
        } else {
          // Fallback to standard pattern if not a quote pair
          pattern = 0.5; // Use standard pattern
        }
      }

      if (pattern >= 0.2 && pattern < 0.5 && !isGospel) {
        // 30% chance: ODD ONE OUT - Correct answer from different book, 3 wrong from same book
        const wrongBookOptions = ['Genesis', 'Exodus', 'Psalms', 'Proverbs', 'Isaiah', 'Matthew', 'John', 'Romans', 'Ephesians'];
        const wrongBook = wrongBookOptions.find(book => book !== correct.book) || 'Genesis';

        // Generate 3 references from the same wrong book
        for (let i = 0; i < 3; i++) {
          const randomChapter = Math.floor(Math.random() * 20) + 1;
          const randomVerse = Math.floor(Math.random() * 30) + 1;
          wrongReferences.push(`${wrongBook} ${randomChapter}:${randomVerse}`);
        }
      } else if (!isGospel && wrongReferences.length === 0) {
        // 50% chance: STANDARD PATTERN - Varied mix (default behavior)
        // Generate 2 close wrong answers (same book or nearby verses)
        // Close answer 1: Same book, different chapter
        const nearbyChapter = correct.chapter + (Math.random() > 0.5 ? 1 : -1);
        const nearbyVerse = Math.floor(Math.random() * 20) + 1;
        wrongReferences.push(`${correct.book} ${Math.max(1, nearbyChapter)}:${nearbyVerse}`);

        // Close answer 2: Same book, same chapter, different verse
        const differentVerse = correct.verse + (Math.random() > 0.5 ? 3 : -3);
        wrongReferences.push(`${correct.book} ${correct.chapter}:${Math.max(1, differentVerse)}`);

        // Far answer: Completely different book
        const farBooks = ['Genesis 1:1', 'Exodus 20:3', 'Leviticus 19:18', 'Deuteronomy 6:5',
                          'Joshua 1:9', '1 Samuel 16:7', 'Job 19:25', 'Psalm 23:1', 'Psalm 119:105',
                          'Proverbs 3:5', 'Isaiah 40:31', 'Jeremiah 29:11', 'Daniel 3:17',
                          'Matthew 5:14', 'Matthew 28:19', 'Mark 10:45', 'Luke 6:31', 'John 1:1', 'John 14:6',
                          'Acts 1:8', 'Romans 3:23', 'Romans 8:28', '1 Corinthians 13:13',
                          'Galatians 5:22', 'Ephesians 6:11', 'Philippians 4:13',
                          'Colossians 3:23', '1 Thessalonians 5:16', 'Hebrews 11:1', 'James 1:2',
                          '1 Peter 5:7', '1 John 4:8', 'Revelation 21:4'];

        const farOptions = farBooks.filter(ref => {
          const farRef = parseReference(ref);
          return farRef && farRef.book !== correct.book;
        });

        if (farOptions.length > 0) {
          wrongReferences.push(farOptions[Math.floor(Math.random() * farOptions.length)]);
        } else {
          wrongReferences.push('Genesis 1:1');
        }
      }
    } else {
      // Fallback if parsing fails
      wrongReferences.push('John 1:1', 'Genesis 1:1', 'Psalm 119:105');
    }

    // Filter out duplicates and correct answer
    const uniqueWrongReferences = [...new Set(wrongReferences)].filter(r => r !== verse.reference).slice(0, 3);

    // Set verse detective data with personal verse flag
    setVerseDetectiveData({
      verse,
      wrongReferences: uniqueWrongReferences,
      isPersonalVerse: true,
      personalReviewAttemptId: 'detective-' + Date.now() + '-' + Math.random().toString(36).slice(2),
      canEarnPoints,
      completionsToday
    });

    setCurrentView('verse-detective');
  } catch (error) {
    console.error('Error loading Personal Verse Detective:', error);
    showToast('Error loading Personal Verse Detective. Please try again.', 'error');
  }

  setLoading(false);
};

// Background music reference for Sword Drill Ultimate
let backgroundMusicRef = null;

// Play answer audio synchronously from the grading event.
const playSound = (soundType) => {
  try {
    const settings = soundSettingsRef.current || { enabled: true, volume: 0.5 };
    if (settings.enabled === false) return;
    const paths = {
      correct: '/ytmp3free.cc_correct-answer-sound-effect-no-copyright-youtubemp3free.org.mp3',
      incorrect: '/feud buzzer.mp3',
      achievement: '/ytmp3free.cc_congratulations-sound-effects-free-audio-youtubemp3free.org.mp3'
    };
    if (!paths[soundType]) return;
    const isAnswer = soundType === 'correct' || soundType === 'incorrect';
    const audio = answerAudioRef.current[soundType] || new Audio(`${process.env.PUBLIC_URL || ''}${paths[soundType]}`);
    if (isAnswer) {
      answerAudioRef.current[soundType] = audio;
      // Do not let a previous answer sound overlap the next one.
      Object.values(answerAudioRef.current).forEach(previous => {
        previous.pause();
        try { previous.currentTime = 0; } catch (_) {}
      });
    }
    audio.volume = Math.max(0, Math.min(1, Number.isFinite(settings.volume) ? settings.volume : 0.5));
    audio.play().catch(err => console.log('Audio play failed:', err));
  } catch (error) {
    console.log('Error playing sound:', error);
  }
};

// Show generic toast notification
const showToast = (message, type = 'success') => {
  setGenericToastMessage(message);
  setGenericToastType(type);
  setShowGenericToast(true);
  setTimeout(() => {
    setShowGenericToast(false);
  }, 3000);
};

// Play background music for Sword Drill Ultimate
const playBackgroundMusic = () => {
  try {
    const soundSettings = userData?.soundSettings || { musicEnabled: true, musicVolume: 0.3 };

    // Check if music is enabled
    if (!soundSettings.musicEnabled) return;

    // Stop any existing background music
    if (backgroundMusicRef) {
      fadeOutMusic();
      return;
    }

    const musicPath = `${process.env.PUBLIC_URL}/ytmp3free.cc_best-cinematic-action-beats-inspiring-no-copyright-background-music-youtubemp3free.org.mp3`;
    backgroundMusicRef = new Audio(musicPath);
    backgroundMusicRef.volume = soundSettings.musicVolume; // Use user's music volume
    backgroundMusicRef.loop = true; // Loop the music
    backgroundMusicRef.play().catch(err => {
      console.log('Background music play failed:', err);
      backgroundMusicRef = null;
    });
  } catch (error) {
    console.log('Error playing background music:', error);
    backgroundMusicRef = null;
  }
};

// Fade out background music
let fadeIntervalId = null;
const fadeOutMusic = () => {
  const audio = backgroundMusicRef;
  if (!audio) return;

  // Clear any existing fade interval
  if (fadeIntervalId) {
    clearInterval(fadeIntervalId);
    fadeIntervalId = null;
  }

  const fadeInterval = 50; // ms between volume decreases
  const fadeStep = 0.05; // amount to decrease volume each step

  fadeIntervalId = setInterval(() => {
    // Guard against audio being cleared elsewhere
    if (!audio || !backgroundMusicRef) {
      clearInterval(fadeIntervalId);
      fadeIntervalId = null;
      backgroundMusicRef = null;
      return;
    }

    if (audio.volume > fadeStep) {
      audio.volume = Math.max(0, audio.volume - fadeStep);
    } else {
      // Ensure audio is fully stopped
      audio.volume = 0;
      audio.pause();
      audio.currentTime = 0;
      backgroundMusicRef = null;
      clearInterval(fadeIntervalId);
      fadeIntervalId = null;
    }
  }, fadeInterval);
};

// Note: matchBiblicalReference now imported from './core' (private submodule)

const formatUserAnswerForReview = (state) => {
  if (!state) return '';

  if (Array.isArray(state.userAnswers)) {
    return state.userAnswers
      .map((answer) => {
        if (!answer) return '';
        if (typeof answer === 'string') return answer.trim();
        if (typeof answer === 'object') {
          return String(answer.word ?? answer.text ?? '').trim();
        }
        return String(answer).trim();
      })
      .filter(Boolean)
      .join(', ');
  }

  if (state.userAnswer === null || state.userAnswer === undefined) return '';
  if (typeof state.userAnswer === 'object') {
    return String(state.userAnswer.word ?? state.userAnswer.text ?? '').trim();
  }

  return String(state.userAnswer).trim();
};


const submitQuiz = async (isCorrectOverride, timeTakenOverride, forcedQuizState = null, feedbackAlreadyPlayed = false) => {
  if (isSubmittingQuiz) return;
  setIsSubmittingQuiz(true);
  try {
  // Guard: if React passes a click event, prevent default and ignore the override
  if (isCorrectOverride && typeof isCorrectOverride === 'object' && 'preventDefault' in isCorrectOverride) {
    try { isCorrectOverride.preventDefault(); } catch (_) {}
    isCorrectOverride = undefined;
  }
  const effectiveQuizState = forcedQuizState || quizState;
  const quizType = effectiveQuizState?.type;
  const quizVerse = effectiveQuizState?.verse;
  if (!effectiveQuizState || !effectiveQuizState.verse) {
    console.error('[submitQuiz] quizState or quizState.verse is null:', effectiveQuizState);
    // If verse scramble sent a payload, retry once with that payload
    if (forcedQuizState) {
      console.error('[submitQuiz] forcedQuizState missing verse, aborting submit.');
      return;
    }
    // As a last resort, bail gracefully
    return;
  }
  // Only honor boolean overrides; everything else falls back to normal grading
  let isCorrect = typeof isCorrectOverride === 'boolean' ? isCorrectOverride : undefined;
  if (isCorrect === undefined) {
    if (effectiveQuizState.type === 'fill-blank') {
      // For multiple blanks with word objects
      if (effectiveQuizState.userAnswers) {
        const correctAnswers = effectiveQuizState.blankWords.map(w => w.toLowerCase().replace(/[.,;:!?]/g, ''));
        const userAnswersClean = effectiveQuizState.userAnswers.map(a => {
        if (!a) return '';
        // Handle both string and object formats
        const word = typeof a === 'string' ? a : a.word;
        return word.toLowerCase().trim().replace(/[.,;:!?]/g, '');
        });

      // Check if all answers match
      isCorrect = userAnswersClean.length === correctAnswers.length &&
                  userAnswersClean.every((ans, idx) => ans === correctAnswers[idx]);
      } else {
        // Old single-blank format
        isCorrect = effectiveQuizState.userAnswer.toLowerCase().trim() === effectiveQuizState.answer.toLowerCase().trim();
      }
    } else if (effectiveQuizState.type === 'reference-recall') {
      // Use fuzzy matching for biblical references
      isCorrect = matchBiblicalReference(effectiveQuizState.userAnswer, effectiveQuizState.answer);
    } else {
      isCorrect = effectiveQuizState.userAnswer === effectiveQuizState.correctAnswer;
    }
  }

  // Play immediately after grading, before scoring, achievements or persistence.
  if (!feedbackAlreadyPlayed) playSound(isCorrect ? 'correct' : 'incorrect');
  if (effectiveQuizState.isPersonalVerse && quizVerse.personalReviewKey) {
    const reviewedAt = Date.now();
    const attemptId = 'quiz-' + effectiveQuizState.quizId;
    personalBankSync.recordReview(quizVerse.personalReviewKey, Boolean(isCorrect), attemptId, reviewedAt, quizVerse.personalBankScope);
  }

  // Calculate points using new point system
  const userLevel = userData.currentLevel || 'Beginner';
  const quizTime = typeof timeTakenOverride === 'number'
    ? timeTakenOverride
    : (typeof effectiveQuizState?.timeTaken === 'number' ? effectiveQuizState.timeTaken : quizTimer);
  const isPerfect = isCorrect; // For now, single question = perfect if correct

  // Get current verse progress for penalty calculation
  const verseId = quizVerse.reference;
  const currentProgress = userData.verseProgress[verseId] || {
    correctCount: 0,
    incorrectCount: 0,
    lastReview: null,
    nextReview: null,
    quizTypes: {}
  };

  let points = calculateQuizPoints(effectiveQuizState.type, isCorrect, userLevel, quizTime, isPerfect, currentProgress, effectiveQuizState.isPersonalVerse);

  // Store the base points for calculating penalty (75% of what would have been gained)
  const basePointsIfCorrect = calculateQuizPoints(effectiveQuizState.type, true, userLevel, quizTime, isPerfect, currentProgress, effectiveQuizState.isPersonalVerse);

  // Apply retry penalty
  const retryCount = userData.retryCount || 0;
  if (retryCount > 0) {
    points = Math.floor(points * Math.pow(ECONOMY.RETRY_PENALTY, retryCount));
  }

  // Apply boost multiplier if active
  const boostMultiplier = getActiveBoostMultiplier(userData.activeBoosts || []);
  if (boostMultiplier > 1 && isCorrect) {
    points = Math.floor(points * boostMultiplier);
  }

  // Wrong answer penalties (only if no point shield active)
  let wrongAnswerPenalty = 0;
  let keysEarned = 0;
  if (!isCorrect && !hasPointShield(userData.activeBoosts || [])) {
    // Deduct 75% of what they would have gained if correct
    wrongAnswerPenalty = Math.floor(basePointsIfCorrect * 0.75);

    // Check for rapid-fire wrong answer - add additional penalty
    const now = Date.now();
    const lastWrong = userData.lastWrongAnswerTime || 0;
    if (now - lastWrong < ECONOMY.RAPID_FIRE_WINDOW) {
      wrongAnswerPenalty += ECONOMY.RAPID_FIRE_PENALTY;
    }

    // Update last wrong answer time and increment incorrect streak
    const newIncorrectStreak = (userData.currentIncorrectStreak || 0) + 1;

    // Award Keys of Understanding for perseverance during struggles
    // NEW LOGIC: Earn 1 key for every 2 consecutive incorrect answers with daily cap and balance limit
    const KEYS_DAILY_CAP = 15; // Daily cap: 10-20 keys (set to 15)
    const KEYS_BALANCE_LIMIT = 50; // No keys if balance exceeds this
    const keysEarnedToday = userData.keysEarnedToday || 0;
    const currentKeys = userData.keys || 0;

    if (newIncorrectStreak % 2 === 0 && newIncorrectStreak > 0 && keysEarnedToday < KEYS_DAILY_CAP && currentKeys < KEYS_BALANCE_LIMIT) {
      const keysBoost = getKeysBoostMultiplier(userData.activeBoosts || []);
      keysEarned = Math.max(1, Math.floor(1 * (keysBoost || 1)));
    }

    setUserData(prev => ({
      ...prev,
      lastWrongAnswerTime: now,
      wrongAnswerCount: (prev.wrongAnswerCount || 0) + 1,
      currentIncorrectStreak: newIncorrectStreak,
      keys: (prev.keys || 0) + keysEarned,
      keysEarnedToday: (prev.keysEarnedToday || 0) + keysEarned
    }));

    points -= wrongAnswerPenalty;
  } else if (isCorrect) {
    // Reset incorrect streak on correct answer
    setUserData(prev => ({
      ...prev,
      currentIncorrectStreak: 0
    }));
  }

  // Check for first quiz of day bonus (use local date to avoid UTC drift)
  const todayString = localDateString(new Date());
  const lastQuizDate = localStorage.getItem('lastQuizDate');
  const isFirstQuizToday = lastQuizDate !== todayString;

  if (isCorrect && isFirstQuizToday) {
    points += awardBonusPoints('firstQuizOfDay');
    localStorage.setItem('lastQuizDate', todayString);
  }

  // Check for streak bonus (daily streak maintained)
  let currentStreakValue = calculateCurrentStreak();
  // Preserve existing streak on incorrect attempts (don't drop streak until a day passes)
  if (!isCorrect) {
    currentStreakValue = calculateCurrentStreak();
  }
  if (isCorrect && currentStreakValue > 0) {
    points += awardBonusPoints('dailyStreakMaintained', Math.min(currentStreakValue, 10)); // Cap at 10x
  }

  // Apply inactivity penalty (only on first quiz after inactivity, and only on incorrect answers)
  // Correct answers should never result in negative points - that's too punishing for returning users
  const inactivityPenalty = calculateInactivityPenalty();
  if (inactivityPenalty < 0 && isFirstQuizToday && !isCorrect) {
    points += inactivityPenalty; // Penalty is negative, only on wrong answers
  }

  // Apply Scrolls multiplier (max 100 scrolls for 100% boost, but only if earning points)
  if (points > 0 && userData.scrolls > 0) {
    const scrollsMultiplier = Math.min(userData.scrolls || 0, 100) / 100; // 1% per scroll, max 100%
    const scrollsBonus = Math.floor(points * scrollsMultiplier);
    points += scrollsBonus;
  }

  // Update last activity date and reset retry count
  localStorage.setItem('lastActivityDate', new Date().toISOString());

  let newQuizzesCompleted = userData.quizzesCompleted + 1;
  let newTotalPoints = Math.max(0, userData.totalPoints + points); // Can't go below 0

  // Reset retry count after submission
  setUserData(prev => ({
    ...prev,
    retryCount: 0,
    lastActivityDate: Date.now()
  }));

  // STREAK TRACKING: Track all quiz attempts (correct and incorrect)
  // Store detailed quiz information for calendar view
  const today = new Date();
  const dateString = localDateString(today);
  const streakData = readStreakData();

  // Create detailed quiz entry
  const quizEntry = {
    verseReference: effectiveQuizState.verse.reference,
    type: effectiveQuizState.type,
    correct: isCorrect,
    points: points,
    timestamp: today.toISOString(),
    dateKey: localDateString(today)
  };

  // Increment daily quiz counter for this quiz type (skip for personal verses - they're practice)
  if (!effectiveQuizState.isPersonalVerse) {
    incrementQuizCount(effectiveQuizState.type);

    // Secret "Early Bird" reward: used up ALL core quiz type attempts before 3pm → free Attempt Reset
    const nowHour = new Date().getHours();
    if (nowHour < 15 && !hasEarlyBirdRewardToday()) {
      const counts = getDailyQuizCounts();
      const allExhausted = CORE_QUIZ_TYPES.every(t => (counts[t] || 0) >= DAILY_QUIZ_LIMIT);
      if (allExhausted) {
        claimEarlyBirdReward();
        resetAllDailyAttempts();
        setShowEarlyBirdReward(true);
      }
    }
  }

  // Initialize or update day's data
  if (!streakData[dateString]) {
    streakData[dateString] = {
      marked: isCorrect, // Only mark as completed if correct
      quizCount: 1,
      quizzes: [quizEntry],
      timestamp: today.toISOString()
    };
  } else {
    // Update existing day
    streakData[dateString].quizCount = (streakData[dateString].quizCount || 0) + 1;
    if (isCorrect) {
      streakData[dateString].marked = true; // Mark as complete on first correct answer
    }
    // Add quiz to the day's quiz array
    if (!streakData[dateString].quizzes) {
      streakData[dateString].quizzes = [];
    }
    streakData[dateString].quizzes.push(quizEntry);
  }

  // Save to localStorage
  localStorage.setItem('streakData', JSON.stringify(streakData));
  // Also append to local quizHistory for calendar/streak recovery
  if (isCorrect) {
    const updatedQuizHistory = [
      ...(userData.quizHistory || []),
      { ...quizEntry }
    ];
    setUserData(prev => ({ ...prev, quizHistory: updatedQuizHistory }));
  }

  // Recalculate current streak (counts consecutive days with completed quizzes)
  if (isCorrect) {
    currentStreakValue = calculateCurrentStreak();

    // Update userData with new streak (will be synced to Firebase below)
    setUserData(prev => ({
      ...prev,
      currentStreak: currentStreakValue
    }));
  }

  // Update verse progress with spaced repetition
  // Note: verseId and currentProgress already declared above for point calculation

  // Track progress by quiz type
  if (!currentProgress.quizTypes[quizType]) {
    currentProgress.quizTypes[quizType] = { correct: 0, incorrect: 0 };
  }
  
  if (isCorrect) {
    currentProgress.correctCount++;
    currentProgress.quizTypes[quizType].correct++;
  } else {
    currentProgress.incorrectCount++;
    currentProgress.quizTypes[quizType].incorrect++;
  }

  // Set quiz-type-specific cooldown to avoid immediate repeats
  if (!currentProgress.quizCooldowns) {
    currentProgress.quizCooldowns = {};
  }
  currentProgress.quizCooldowns[quizType] = Date.now() + getQuizCooldownMs(quizType);
  
  currentProgress.lastReview = Date.now();
  currentProgress.nextReview = calculateNextReview(
    currentProgress.correctCount,
    currentProgress.incorrectCount
  );
  
  const newVerseProgress = {
    ...userData.verseProgress,
    [verseId]: currentProgress
  };

  // Calculate verses mastered (requires 4+ quiz types mastered)
  const newVersesMastered = calculateMasteredVerses(newVerseProgress);

  // Prepare updated user data for achievement checking
  const updatedUserDataForChecking = {
    ...userData,
    quizzesCompleted: newQuizzesCompleted,
    totalPoints: newTotalPoints,
    versesMemorized: newVersesMastered,
    currentStreak: currentStreakValue
  };

  // Check for new achievements using the new system
  const newlyUnlockedIds = checkForNewAchievements(updatedUserDataForChecking);
  const previousAchievements = Array.isArray(userData.achievements) ? userData.achievements : [];
  const newAchievements = [...previousAchievements, ...newlyUnlockedIds];

  console.log('[Achievement Persistence Debug]');
  console.log('Previous achievements:', previousAchievements);
  console.log('Newly unlocked IDs:', newlyUnlockedIds);
  console.log('Combined achievements:', newAchievements);

  // Check for level progression
  const levelProgressionResult = checkLevelProgression({
    ...updatedUserDataForChecking,
    achievements: newAchievements
  });

  // Determine actual level (advance if eligible, otherwise keep current)
  let newLevel = levelProgressionResult.canLevelUp && levelProgressionResult.nextLevel
    ? levelProgressionResult.nextLevel
    : (userData.currentLevel || 'Beginner');

  console.log('[Level Progression Debug]');
  console.log('Current level:', userData.currentLevel);
  console.log('Can level up:', levelProgressionResult.canLevelUp);
  console.log('Next level:', levelProgressionResult.nextLevel);
  console.log('New level:', newLevel);

  // Auto-unlock translations based on points
  const updatedUnlockables = { ...userData.unlockables };
  if (newTotalPoints >= 5000 && !updatedUnlockables.lxx) {
    updatedUnlockables.lxx = true;
  }
  if (newTotalPoints >= 7500 && !updatedUnlockables.masoretic) {
    updatedUnlockables.masoretic = true;
  }
  if (newTotalPoints >= 10000 && !updatedUnlockables.sinaiticus) {
    updatedUnlockables.sinaiticus = true;
  }

  // Update newly unlocked achievements list
  const updatedNewlyUnlocked = [...(userData.newlyUnlockedAchievements || []), ...newlyUnlockedIds];

  // Award 1 Manna per quiz completion if Morning Blessing is activated
  let newManna = userData.manna || 0;
  if (userData.mannaEarningActive) {
    newManna += 1;
  }

  const newQuizData = {
    quizzesCompleted: newQuizzesCompleted,
    totalPoints: newTotalPoints,
    manna: newManna,
    achievements: newAchievements,
    verseProgress: newVerseProgress,
    versesMemorized: newVersesMastered,
    currentStreak: currentStreakValue,
    currentLevel: newLevel, // Update level based on progression
    unlockables: updatedUnlockables,
    newlyUnlockedAchievements: updatedNewlyUnlocked,
    achievementClickHistory: userData.achievementClickHistory || {},
    // Include keys-related fields for cross-device sync
    keys: userData.keys || 0,
    keysEarnedToday: userData.keysEarnedToday || 0,
    currentIncorrectStreak: userData.currentIncorrectStreak || 0
  };

  console.log('[Quiz Data to Save]', newQuizData);

  // Update UI immediately with client-calculated data (don't wait for Firebase)
  setUserData(prev => ({
    ...prev,
    ...newQuizData
  }));

  // Save to Firebase in the background (non-blocking for responsive UI)
  if (currentUser) {
    console.log('[Firebase] Saving quiz result with achievements:', newAchievements);
    addQuizResult(currentUser.uid, {
      verseId: quizVerse.id,
      verseReference: verseId,
      type: quizType,
      correct: isCorrect,
      timestamp: today,
      dateKey: dateString,
      points: points,
      currentStreak: currentStreakValue,
      streakData: streakData,
      ...newQuizData
    }).then(saveResult => {
      console.log('[Firebase] Save result:', saveResult);
      // SECURITY: Reconcile with server-validated data if available
      if (saveResult.success && saveResult.validatedData) {
        console.log('[Security] Using server-validated points:', saveResult.validatedData);
        const mergedDays = mergeStreakData(readStreakData(), saveResult.validatedData.streakData);
        localStorage.setItem('streakData', JSON.stringify(mergedDays));
        const validatedStreak = countStreak(mergedDays);
        setUserData(prev => ({
          ...prev,
          totalPoints: saveResult.validatedData.totalPoints ?? prev.totalPoints,
          currentStreak: validatedStreak,
          quizzesCompleted: saveResult.validatedData.quizzesCompleted ?? prev.quizzesCompleted,
          currentLevel: saveResult.validatedData.currentLevel || prev.currentLevel
        }));
      }
    }).catch(err => {
      console.error('[Firebase] Save result failed, local data retained:', err);
    });
  }

  // Show achievement unlock notifications
  if (newlyUnlockedIds.length > 0) {
    // Play congratulations sound (only once even if multiple achievements unlocked)
    try {
      const congratsSound = new Audio(`${process.env.PUBLIC_URL}/ytmp3free.cc_congratulations-sound-effects-free-audio-youtubemp3free.org.mp3`);
      const soundSettings = userData.soundSettings || { enabled: true, volume: 0.5 };
      if (soundSettings.enabled) {
        congratsSound.volume = soundSettings.volume || 0.5;
        congratsSound.play().catch(err => console.log('Could not play congratulations sound:', err));
      }
    } catch (err) {
      console.log('Error playing congratulations sound:', err);
    }

    // Find the first achievement to display
    const allAchievements = [];
    Object.entries(ACHIEVEMENTS).forEach(([tier, achievements]) => {
      achievements.forEach(achievement => {
        allAchievements.push({ ...achievement, tier });
      });
    });

    const firstUnlockedAchievement = allAchievements.find(a => a.id === newlyUnlockedIds[0]);
    if (firstUnlockedAchievement) {
      setShowAchievementUnlock(firstUnlockedAchievement);
      setHasUnviewedAchievements(true);
      localStorage.setItem('hasUnviewedAchievements', 'true');

      // Play achievement sound
      playSound('achievement');

      // Auto-hide after 5 seconds
      setTimeout(() => {
        setShowAchievementUnlock(null);
      }, 5000);
    }
  }

  if (isCorrect) {
    // Build detailed point breakdown message
    let message = ` Correct!\n\n`;
    const basePoints = POINT_SYSTEM.BASE_QUIZ_POINTS[quizType] || 10;
    const levelMultiplier = POINT_SYSTEM.DIFFICULTY_MULTIPLIERS[userLevel]?.multiplier || 1.0;

    message += ` Points Breakdown:\n`;
    message += `  Base: ${basePoints} pts\n`;
    message += `  Level (${userLevel}): ${levelMultiplier} = ${Math.floor(basePoints * levelMultiplier)} pts\n`;

    if (isFirstQuizToday) {
      message += `   First Quiz Today: +${POINT_SYSTEM.BONUSES.firstQuizOfDay} pts\n`;
    }

    if (currentStreakValue > 0) {
      const streakBonus = POINT_SYSTEM.BONUSES.dailyStreakMaintained * Math.min(currentStreakValue, 10);
      message += `   Streak Bonus (${currentStreakValue} days): +${streakBonus} pts\n`;
    }

    if (inactivityPenalty < 0) {
      message += `  Welcome back! Inactivity penalty waived for correct answer\n`;
    }

    message += `\n Total: ${points > 0 ? '+' : ''}${points} points`;
    message += `\n New Balance: ${newTotalPoints} points`;

    const progress = currentProgress.quizTypes[quizType];
    if (progress.correct >= 3 && progress.incorrect === 0) {
      message += `\n\n Mastered this verse! You won't see it again for a while.`;
    }

    // Show toast notification instead of alert
    setToastPoints(points);
    setShowCorrectToast(true);
    setTimeout(() => {
      setShowCorrectToast(false);
      setCurrentView(quizVerse.dailyReview ? 'personal-verse-bank' : 'home');
      setQuizState(null);
    }, 2300);
  } else {
    // Get penalty based on user's current level
    const basePenalty =
      POINT_SYSTEM.PENALTIES?.incorrectAnswer?.[userLevel] ??
      POINT_SYSTEM.PENALTIES?.incorrectAnswer?.Beginner ??
      -10;
    const penalty = Number.isFinite(basePenalty) ? basePenalty : -10;

    // Prepare memory tip for later
    const tip = getRandomMemoryTip();
    setMemoryTip(tip);

    // Store penalty for toast (to be shown after modal) — use full deduction (points), not just base penalty
    setToastPoints(points);

    // Store correct answer data for modal
    setCorrectAnswerData({
      question: effectiveQuizState.question,
      correctAnswer: effectiveQuizState.answer || effectiveQuizState.correctAnswer,
      userAnswer: formatUserAnswerForReview(effectiveQuizState),
      type: effectiveQuizState.type,
      verse: effectiveQuizState.verse,
      verseText: quizVerse.text,
      verseReference: quizVerse.reference,
      dailyReview: Boolean(quizVerse.dailyReview)
    });

    // Show correct answer modal FIRST (before toast)
    setShowCorrectAnswerModal(true);
  }
  } finally {
    setIsSubmittingQuiz(false);
  }
};

  // Enhanced Review Modal handlers
  const handleEnhancedReviewComplete = (result) => {
    // Award bonus points for completing the enhanced review
    const bonusPoints = result.pointsEarned || 0;
    if (bonusPoints > 0) {
      setUserData(prev => ({
        ...prev,
        totalPoints: prev.totalPoints + bonusPoints
      }));
    }

    // Show memory tip after enhanced review
    const tip = getRandomMemoryTip();
    setMemoryTip(tip);

    setShowEnhancedReview(false);
    setFailedQuizData(null);

    // Show memory tip
    setShowMemoryTip(true);
    setTimeout(() => {
      setShowMemoryTip(false);
      setCurrentView('home');
      setQuizState(null);
    }, 5000);
  };

  const handleEnhancedReviewSkip = () => {
    // Show memory tip after skipping
    const tip = getRandomMemoryTip();
    setMemoryTip(tip);

    setShowEnhancedReview(false);
    setFailedQuizData(null);

    // Show memory tip
    setShowMemoryTip(true);
    setTimeout(() => {
      setShowMemoryTip(false);
      setCurrentView('home');
      setQuizState(null);
    }, 5000);
  };


  const HomeView = () => {
    // Check for active boosts
    const activeBoosts = (userData.activeBoosts || []).filter(b => b.expiresAt > Date.now());
    const hasActiveBoosts = activeBoosts.length > 0;

    return (
    <div className="space-y-6">
      {/* Active Boosts Display */}
      {hasActiveBoosts && (
        <div className="bg-gradient-to-r from-purple-900/40 to-teal-900/40 border-2 border-purple-500/50 rounded-2xl p-4 animate-pulse-glow">
          <div className="flex items-center gap-2 mb-3">
            <Crown size={24} className="text-yellow-400 animate-bounce" />
            <h3 className="text-lg font-bold text-purple-300">Active Boosts</h3>
          </div>
          <div className="space-y-2">
            {activeBoosts.map((boost, idx) => {
              const timeLeft = Math.ceil((boost.expiresAt - Date.now()) / 60000); // minutes
              const boostInfo = ECONOMY.POWER_UPS[boost.type];
              return (
                <div
                  key={idx}
                  className="flex items-center justify-between bg-purple-800/30 rounded-lg p-3 border border-purple-600/40"
                >
                  <div className="flex items-center gap-2">
                    {boost.type === 'DOUBLE_POINTS' && <TrendingUp size={18} className="text-green-400" />}
                    {boost.type === 'STREAK_FREEZE' && <Flame size={18} className="text-blue-400" />}
                    {boost.type === 'EXTRA_TIME' && <Clock size={18} className="text-amber-400" />}
                    {boost.type === 'POINT_SHIELD' && <Lock size={18} className="text-emerald-400" />}
                    <span className="text-white font-semibold">{boostInfo?.name || boost.type}</span>
                    {boost.multiplier && (
                      <span className="text-green-400 text-sm font-bold animate-pulse">
                        {boost.multiplier}x Points!
                      </span>
                    )}
                  </div>
                  <span className="text-purple-300 text-sm">
                    {timeLeft}m left
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Welcome Message */}
      <div className="text-center mb-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-400">
          Welcome, {userData.name || 'Scholar'}!
        </h1>
      </div>

      <WhatsNewTeaser onOpen={() => setCurrentView('whats-new')} />

      {verseOfDay && (
        <div className="bg-gradient-to-br from-amber-500/10 to-amber-600/10 border-2 border-amber-500/30 rounded-2xl p-4 sm:p-6" data-tutorial="verse-of-day">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2">
              <Calendar className="text-amber-400" size={20} />
              <h2 className="text-lg sm:text-xl font-bold text-amber-400">Verse of the Day</h2>
            </div>
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={verseOfDayRead}
                  onChange={handleVerseOfDayRead}
                  className="w-5 h-5 min-w-[20px] min-h-[20px] rounded border-2 border-amber-500 bg-slate-800 checked:bg-amber-500 checked:border-amber-500 cursor-pointer transition-all"
                  disabled={verseOfDayRead}
                />
                <span className={`text-sm font-semibold ${verseOfDayRead ? 'text-green-400' : 'text-amber-400 group-hover:text-amber-300'} transition-colors`}>
                  {verseOfDayRead ? ' Read' : 'Mark as Read'}
                </span>
              </label>
            </div>
          </div>
          <p className="text-white text-base sm:text-lg mb-3 leading-relaxed">{verseOfDay.text}</p>
          <div className="flex items-center justify-between">
            <p className="text-amber-300 font-semibold text-sm sm:text-base"> {verseOfDay.reference}</p>
            <button
              onClick={() => {
                setVerseToShare({ text: verseOfDay.text, reference: verseOfDay.reference });
                setShowShareModal(true);
              }}
              className="flex items-center gap-2 px-3 py-1.5 bg-amber-600/20 hover:bg-amber-600/40 border border-amber-500/50 hover:border-amber-400 rounded-lg transition-all text-amber-300 hover:text-amber-200 text-sm"
            >
              <span className="text-base">📤</span>
              Share
            </button>
          </div>
        </div>
      )}

      {/* Bible Reader Button */}
      <button
        type="button"
        style={{ touchAction: 'manipulation' }}
        onClick={() => { pullStart.current = null; setPullDistance(0); setPendingReference(null); setSharpReaderTranslation(null); setCurrentView('bible-reader'); }}
        className="w-full bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-700 hover:to-yellow-700 active:from-amber-800 active:to-yellow-800 text-white p-3 sm:p-4 rounded-xl border-2 border-amber-500 hover:border-amber-400 transition-all shadow-lg min-h-[64px]"
      >
        <div className="font-bold text-base sm:text-lg flex items-center justify-center gap-2">
          <span className="text-xl sm:text-2xl">📖</span>
          Open Bible Reader
        </div>
        <div className="text-amber-100 text-xs sm:text-sm">
          Read Bible by selected translation
        </div>
      </button>

      {/* Personal Verse Bank Button */}
      <button
        onClick={() => setCurrentView('personal-verse-bank')}
        className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 active:from-cyan-800 active:to-blue-800 text-white p-3 sm:p-4 rounded-xl border-2 border-cyan-500 hover:border-cyan-400 transition-all shadow-lg min-h-[64px]"
        data-tutorial="verse-bank"
      >
        <div className="font-bold text-base sm:text-lg flex items-center justify-center gap-2">
          <span className="text-xl sm:text-2xl"></span>
          Personal Verse Bank
        </div>
        <div className="text-cyan-100 text-xs sm:text-sm">
          Your Memory Verses  {(userData.personalMemoryVerses || []).length} verses saved
        </div>
      </button>

      <div className="grid grid-cols-2 gap-3 sm:gap-4" data-tutorial="currencies">
        <div className="bg-slate-700/50 rounded-xl p-3 sm:p-4 border border-slate-600">
          <div className="text-amber-400 text-2xl sm:text-3xl font-bold">{userData.versesMemorized}</div>
          <div className="text-slate-300 text-xs sm:text-sm">Verses Memorized</div>
        </div>
        <div className="bg-slate-700/50 rounded-xl p-3 sm:p-4 border border-slate-600" data-tutorial="streak">
          <div className="flex items-center gap-2">
            {(() => {
              const currentStreak = userData.currentStreak || 0;
              console.log(' Streak Debug:', { currentStreak, type: typeof currentStreak });

              if (currentStreak === 0) {
                return (
                  <>
                    <span className="shivering-ice text-2xl">🧊</span>
                    <span className="text-cyan-400 text-3xl font-bold">0</span>
                  </>
                );
              }

              // Determine flame colors based on streak milestones (every 10 days)
              let outerColor, middleColor, innerColor, textColor;

              if (currentStreak >= 50) {
                // Smoky gray flame with white and blue accents (50+ days)
                outerColor = "#6b7280"; // gray-500 (smoky)
                middleColor = "#e0f2fe"; // blue-50 (light blue/white accent)
                innerColor = "#bfdbfe"; // blue-200 (blue accent)
                textColor = "text-slate-300";
              } else if (currentStreak >= 40) {
                // White, blue and yellow flame (40-49 days)
                outerColor = "#fef3c7"; // amber-100 (white-yellow)
                middleColor = "#93c5fd"; // blue-300
                innerColor = "#fde047"; // yellow-300
                textColor = "text-blue-300";
              } else if (currentStreak >= 30) {
                // Purple flame (30-39 days)
                outerColor = "#7c3aed"; // violet-600
                middleColor = "#a78bfa"; // violet-400
                innerColor = "#c4b5fd"; // violet-300
                textColor = "text-violet-400";
              } else if (currentStreak >= 20) {
                // Blue flame (20-29 days)
                outerColor = "#1d4ed8"; // blue-700
                middleColor = "#3b82f6"; // blue-500
                innerColor = "#60a5fa"; // blue-400
                textColor = "text-blue-400";
              } else if (currentStreak >= 10) {
                // Green flame (10-19 days)
                outerColor = "#15803d"; // green-700
                middleColor = "#22c55e"; // green-500
                innerColor = "#4ade80"; // green-400
                textColor = "text-green-400";
              } else {
                // Red/Orange flame (1-9 days)
                outerColor = "#dc2626"; // red-600
                middleColor = "#f97316"; // orange-500
                innerColor = "#fbbf24"; // amber-400
                textColor = "text-orange-400";
              }

              return (
                <>
                  <div className="relative inline-block" style={{ width: '24px', height: '32px' }}>
                    {/* Outer layer */}
                    <svg
                      width="24"
                      height="32"
                      viewBox="0 0 24 32"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="absolute inset-0 animate-flame-outer"
                    >
                      <path
                        d="M12 2C10 5 8 8 8 12C8 13.5 8.5 15 9.5 16.5C8 15.5 6.5 13.5 6.5 11C4 14 3 18 3 22C3 27.5 7 32 12 32C17 32 21 27.5 21 22C21 17 19 13 16.5 10C17 13 16.5 16 14.5 18C15 15 14 11 12 2Z"
                        fill={outerColor}
                        opacity="0.9"
                      />
                    </svg>
                    {/* Middle layer */}
                    <svg
                      width="20"
                      height="28"
                      viewBox="0 0 20 28"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="absolute animate-flame-middle"
                      style={{ left: '2px', top: '2px', animationDelay: '0.1s' }}
                    >
                      <path
                        d="M10 1C8.5 3.5 7 6 7 9C7 10.5 7.5 11.5 8 12.5C7 12 6 10.5 6 9C4 11.5 3 14 3 17.5C3 22 6.5 26 10 26C13.5 26 17 22 17 17.5C17 13.5 15.5 10.5 13.5 8C14 10.5 13.5 12.5 12 14C12.5 11.5 11.5 8 10 1Z"
                        fill={middleColor}
                        opacity="0.85"
                      />
                    </svg>
                    {/* Inner layer */}
                    <svg
                      width="14"
                      height="22"
                      viewBox="0 0 14 22"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="absolute animate-flame-inner"
                      style={{ left: '5px', top: '6px', animationDelay: '0.2s' }}
                    >
                      <path
                        d="M7 1C6 2.5 5 4.5 5 6.5C5 7.5 5.5 8.5 6 9C5.5 8.5 5 7.5 5 6.5C3.5 8.5 3 10.5 3 13C3 16.866 5.134 20 7 20C8.866 20 12 16.866 12 13C12 10 11 8 9.5 6.5C10 8 9.5 9.5 8.5 10.5C9 8.5 8 5.5 7 1Z"
                        fill={innerColor}
                        opacity="0.95"
                      />
                    </svg>
                  </div>
                  <span className={`text-3xl font-bold ${textColor}`}>{currentStreak}</span>
                </>
              );
            })()}
          </div>
          <div className="text-slate-300 text-sm">Day Streak</div>
        </div>
        <div className="bg-slate-700/50 rounded-xl p-4 border border-slate-600">
          <div className="text-amber-400 text-3xl font-bold">{userData.quizzesCompleted}</div>
          <div className="text-slate-300 text-sm">Quizzes Completed</div>
        </div>
        <div
          className="bg-slate-700/50 rounded-xl p-4 border border-slate-600 cursor-pointer hover:bg-slate-700/70 transition-all"
          onClick={() => setShowCurrencyInfo('points')}
          data-tutorial="points-display"
        >
          <div className="text-amber-400 text-3xl font-bold">{userData.totalPoints}</div>
          <div className="text-slate-300 text-sm">Total Points</div>
        </div>
        <div
          className="bg-gradient-to-br from-amber-900/40 to-orange-900/40 rounded-xl p-4 border-2 border-amber-500/50 cursor-pointer hover:from-amber-900/50 hover:to-orange-900/50 transition-all"
          onClick={() => setShowCurrencyInfo('manna')}
          data-tutorial="currency-manna"
        >
          <div className="text-amber-300 text-3xl font-bold flex items-center gap-2">
            <img src={`${process.env.PUBLIC_URL || ''}/manna 4.png`} alt="Manna" width="35" height="35" className="inline-block" />
            <span>{userData.manna || 0}</span>
          </div>
          <div className="text-amber-200 text-sm font-semibold">Manna (Daily)</div>
          <div className="text-amber-300/70 text-xs mt-1">Resets at midnight</div>
          {(userData.manna || 0) >= 10 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleMannaRedemption();
              }}
              disabled={(userData.mannaRedemptionsToday || 0) >= 200}
              className="mt-3 w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 disabled:from-slate-600 disabled:to-slate-700 disabled:text-slate-400 text-white text-xs font-bold py-2 px-3 rounded-lg transition-all"
            >
              {(userData.mannaRedemptionsToday || 0) >= 200 ? 'Daily Limit Reached' : 'Redeem 10 for 5 pts'}
            </button>
          )}
          {(userData.mannaRedemptionsToday || 0) > 0 && (userData.mannaRedemptionsToday || 0) < 200 && (
            <div className="mt-2 text-center text-amber-400 text-xs">
              {200 - (userData.mannaRedemptionsToday || 0)} pts left today
            </div>
          )}
        </div>
        <div
          className="bg-gradient-to-br from-yellow-900/40 to-amber-900/40 rounded-xl p-4 border-2 border-yellow-600/50 cursor-pointer hover:from-yellow-900/50 hover:to-amber-900/50 transition-all"
          onClick={() => setShowCurrencyInfo('talents')}
          data-tutorial="currency-talents"
        >
          <div className="text-yellow-300 text-3xl font-bold flex items-center gap-2">
            <img src={`${process.env.PUBLIC_URL || ''}/new bag.png`} alt="Talents" width="35" height="35" className="inline-block" />
            <span>{userData.talents || 0}</span>
          </div>
          <div className="text-yellow-200 text-sm font-semibold">Talents</div>
          <div className="text-yellow-300/70 text-xs mt-1">Long-term investment</div>
        </div>
        <div
          className="bg-gradient-to-br from-cyan-900/40 to-blue-900/40 rounded-xl p-4 border-2 border-cyan-600/50 cursor-pointer hover:from-cyan-900/50 hover:to-blue-900/50 transition-all"
          onClick={() => setShowCurrencyInfo('keys')}
          data-tutorial="currency-keys"
        >
          <div className="text-cyan-300 text-3xl font-bold flex items-center gap-2">
            <span>🔑</span>
            <span>{userData.keys || 0}</span>
          </div>
          <div className="text-cyan-200 text-sm font-semibold">Keys of Understanding</div>
          <div className="text-cyan-300/70 text-xs mt-1">1 key/2 wrongs • Daily cap • 2pts/key</div>
        </div>
        <div
          className="bg-gradient-to-br from-purple-900/40 to-indigo-900/40 rounded-xl p-4 border-2 border-purple-600/50 cursor-pointer hover:from-purple-900/50 hover:to-indigo-900/50 transition-all"
          onClick={() => setShowCurrencyInfo('scrolls')}
          data-tutorial="currency-scrolls"
        >
          <div className="text-purple-300 text-3xl font-bold flex items-center gap-2">
            <img src={`${process.env.PUBLIC_URL || ''}/new scrolls.png`} alt="Scroll" width="32" height="32" className="inline-block" />
            <span>{userData.scrolls || 0}</span>
          </div>
          <div className="text-purple-200 text-sm font-semibold">Scrolls</div>
          <div className="text-purple-300/70 text-xs mt-1">+{Math.min((userData.scrolls || 0), 100)}% points boost</div>
        </div>
      </div>

      {/* Memory Meters - Level Progress */}
      <ProgressMeters userData={userData} isEliChallenge={quizState?.mode === 'eli-challenge'} />

      {/* Streak Reward Chests */}
      <div className="mb-6">
        <StreakChests
          userData={userData}
          setUserData={setUserData}
          showToast={showToast}
        />
      </div>


      <div>
        <h3 className="text-lg sm:text-xl font-bold text-amber-400 mb-3 sm:mb-4">Start Training</h3>
        <div className="space-y-2 sm:space-y-3" data-tutorial="quiz-modes">
          <button
  onClick={() => startQuiz('fill-blank')}
  disabled={loading || !canTakeQuiz('fill-blank')}
  className="w-full bg-slate-700 hover:bg-slate-600 active:bg-slate-500 text-white p-3 sm:p-4 rounded-xl border border-slate-600 hover:border-amber-500 transition-all text-left disabled:opacity-50 min-h-[64px] sm:min-h-[72px]"
  data-tutorial="quiz-fill-blank"
>
  <div className="flex items-center justify-between gap-2">
    <div className="font-bold text-base sm:text-lg">Fill in the Blank</div>
    <div className={`text-xs font-semibold whitespace-nowrap ${getRemainingQuizzes('fill-blank') === 0 ? 'text-red-400' : 'text-green-400'}`}>
      {getRemainingQuizzes('fill-blank')}/{DAILY_QUIZ_LIMIT}
    </div>
  </div>
  <div className="text-slate-300 text-xs sm:text-sm mt-1">
    Complete verses with {
      userData.quizzesCompleted > 200 ? '7' :
      userData.quizzesCompleted > 100 ? '6' :
      userData.quizzesCompleted > 50 ? '5' :
      userData.quizzesCompleted > 20 ? '4' : '3'
    } missing words
  </div>
</button>
          <button
            onClick={() => startQuiz('multiple-choice')}
            disabled={loading || !canTakeQuiz('multiple-choice')}
            data-tutorial="quiz-multiple-choice"
  className="w-full bg-slate-700 hover:bg-slate-600 active:bg-slate-500 text-white p-3 sm:p-4 rounded-xl border border-slate-600 hover:border-amber-500 transition-all text-left disabled:opacity-50 min-h-[64px] sm:min-h-[72px]"
          >
  <div className="flex items-center justify-between gap-2">
    <div className="font-bold text-base sm:text-lg">{loading ? '⏳ Loading...' : 'Multiple Choice'}</div>
    <div className={`text-xs font-semibold whitespace-nowrap ${getRemainingQuizzes('multiple-choice') === 0 ? 'text-red-400' : 'text-green-400'}`}>
      {getRemainingQuizzes('multiple-choice')}/{DAILY_QUIZ_LIMIT}
    </div>
  </div>
            <div className="text-slate-400 text-xs sm:text-sm mt-1">Identify the correct reference</div>
          </button>
          <button
            onClick={() => startQuiz('reference-recall')}
            disabled={loading || !canTakeQuiz('reference-recall')}
            data-tutorial="quiz-reference-recall"
  className="w-full bg-slate-700 hover:bg-slate-600 active:bg-slate-500 text-white p-3 sm:p-4 rounded-xl border border-slate-600 hover:border-amber-500 transition-all text-left disabled:opacity-50 min-h-[64px] sm:min-h-[72px]"
          >
  <div className="flex items-center justify-between gap-2">
    <div className="font-bold text-base sm:text-lg">Reference Recall</div>
    <div className={`text-xs font-semibold whitespace-nowrap ${getRemainingQuizzes('reference-recall') === 0 ? 'text-red-400' : 'text-green-400'}`}>
      {getRemainingQuizzes('reference-recall')}/{DAILY_QUIZ_LIMIT}
    </div>
  </div>
            <div className="text-slate-400 text-xs sm:text-sm mt-1">Name the verse reference</div>
          </button>

          <button
            onClick={() => startQuiz('verse-scramble')}
            disabled={loading || !canTakeQuiz('verse-scramble')}
            data-tutorial="quiz-verse-scramble"
            className="w-full bg-slate-700 hover:bg-slate-600 active:bg-slate-500 text-white p-3 sm:p-4 rounded-xl border border-slate-600 hover:border-amber-500 transition-all text-left disabled:opacity-50 min-h-[64px] sm:min-h-[72px]"
          >
  <div className="flex items-center justify-between gap-2">
    <div className="font-bold text-base sm:text-lg">Verse Scramble</div>
    <div className={`text-xs font-semibold whitespace-nowrap ${getRemainingQuizzes('verse-scramble') === 0 ? 'text-red-400' : 'text-green-400'}`}>
      {getRemainingQuizzes('verse-scramble')}/{DAILY_QUIZ_LIMIT}
    </div>
  </div>
            <div className="text-slate-400 text-sm">Unscramble the words of the verse</div>
          </button>

          {/* Special Quizzes Section */}
          <h3 className="text-lg sm:text-xl font-bold text-amber-400 mt-6 mb-3 sm:mb-4">Special Quizzes</h3>
          <button
            onClick={startVerseDetective}
            disabled={loading || !canTakeQuiz('verse-detective')}
            data-tutorial="quiz-verse-detective"
            className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white p-4 rounded-xl border border-emerald-500 hover:border-emerald-400 transition-all text-left disabled:opacity-50 shadow-lg"
          >
            <div className="flex items-center justify-between">
              <div className="font-bold text-lg">Verse Detective</div>
              <div className={`text-xs font-semibold ${getRemainingQuizzes('verse-detective') === 0 ? 'text-red-400' : 'text-emerald-200'}`}>
                {getRemainingQuizzes('verse-detective')}/{DAILY_QUIZ_LIMIT} left
              </div>
            </div>
            <div className="text-emerald-100 text-sm">Uncover the mystery verse through clues</div>
          </button>
          <button
            onClick={() => setCurrentView('book-order-quiz')}
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white p-4 rounded-xl border border-purple-500 hover:border-purple-400 transition-all text-left disabled:opacity-50 shadow-lg"
          >
            <div className="font-bold text-lg"> Book Order Challenge</div>
            <div className="text-purple-100 text-sm">Name the books before and after  Timed</div>
          </button>
          <button
            onClick={() => {
              // Play sword scrape sound
              try {
                const swordSound = new Audio(`${process.env.PUBLIC_URL}/sword scrape.mp3`);
                const soundSettings = userData.soundSettings || { enabled: true, volume: 0.5 };
                if (soundSettings.enabled) {
                  swordSound.volume = soundSettings.volume || 0.5;
                  swordSound.play().catch(err => console.log('Could not play sword sound:', err));
                }
              } catch (err) {
                console.log('Error playing sword sound:', err);
              }
              setCurrentView('sword-drill-ultimate');
            }}
            disabled={loading}
            className="w-full bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-600 hover:via-yellow-600 hover:to-amber-700 text-slate-900 p-5 rounded-xl border-4 border-amber-400 hover:border-yellow-300 transition-all text-left disabled:opacity-50 shadow-2xl shimmer-border"
          >
            <div className="font-bold text-xl flex items-center gap-2">
              <Sword size={24} className="text-amber-900" />
              Sword Drill Ultimate
            </div>
            <div className="text-amber-900 font-semibold text-sm">Book Order + Verse Scramble  Ranked Grading</div>
          </button>
          <button
            onClick={() => setCurrentView('bonus-quizzes')}
            disabled={loading}
            className="w-full bg-gradient-to-r from-red-700 to-red-800 hover:from-red-800 hover:to-red-900 text-white p-4 rounded-xl border-2 border-red-600 hover:border-red-500 transition-all text-left disabled:opacity-50 shadow-lg"
          >
            <div className="font-bold text-lg flex items-center gap-2">
              <Trophy size={20} />
              Bonus Quizzes
            </div>
            <div className="text-red-100 text-sm">Spelling Bee  Bible Trivia  Extra Points!</div>
          </button>
        </div>
      </div>
    </div>
    );
  };

  // Blank slot component for click-to-choose
  const DropZone = React.memo(({ index, value, onSelect, onRemove, isSelected }) => {
    const handleClick = (e) => {
      e.stopPropagation();
      if (value) {
        // If there's a value, remove it
        onRemove(index);
      } else {
        // If empty, select this blank to fill
        onSelect(index);
      }
    };

    return (
      <span className="inline-block relative mx-1">
        <sup className={`text-xs absolute -top-3 left-1 font-bold ${isSelected ? 'text-green-400' : 'text-amber-400'}`}>
          {index + 1}
        </sup>
        <button
          type="button"
          onClick={handleClick}
          className={`w-32 px-2 py-1 rounded border-2 text-center min-h-[2rem] flex items-center justify-center transition-all ${
            value
              ? 'bg-amber-500 border-amber-400 text-slate-900 font-semibold cursor-pointer hover:bg-amber-600'
              : isSelected
              ? 'bg-green-600/30 border-green-400 border-dashed text-green-300 cursor-pointer animate-pulse'
              : 'bg-slate-700/50 border-slate-500 border-dashed text-slate-400 cursor-pointer hover:border-amber-400'
          }`}
        >
          {value ? value.word : '___'}
        </button>
      </span>
    );
  });

  // Memoized WordBank component to prevent re-renders from timer
  const WordBank = React.memo(({ wordBank, onWordClick, selectedBlankIndex }) => {
    return (
      <div className="mt-6 p-4 bg-slate-800/50 rounded-lg border border-slate-600">
        <div className="text-amber-400 text-sm font-semibold mb-3">
          {selectedBlankIndex !== null ?
            `Word Bank - Click a word to fill blank #${selectedBlankIndex + 1}` :
            'Word Bank - Click a blank number above, then choose a word'}
        </div>
        <div className="flex flex-wrap gap-2">
          {wordBank.map((wordItem) => (
            <button
              key={wordItem.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onWordClick(wordItem);
              }}
              disabled={selectedBlankIndex === null}
              className={`px-4 py-2 rounded-lg font-semibold select-none transition-all shadow-md border ${
                selectedBlankIndex === null
                  ? 'bg-slate-600 border-slate-500 text-slate-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-600 to-blue-700 text-white border-blue-500 cursor-pointer hover:from-blue-500 hover:to-blue-600 hover:scale-105'
              }`}
            >
              {wordItem.word}
            </button>
          ))}
        </div>
      </div>
    );
  }, (prevProps, nextProps) => {
    // Only re-render if wordBank array or selectedBlankIndex changes
    return JSON.stringify(prevProps.wordBank) === JSON.stringify(nextProps.wordBank) &&
           prevProps.selectedBlankIndex === nextProps.selectedBlankIndex;
  });

  const QuizView = () => {
    // Click-to-choose handlers
    const handleSelectBlank = useCallback((index) => {
      console.log('[DEBUG] Blank selected:', index);
      setQuizState(prev => ({
        ...prev,
        selectedBlankIndex: index
      }));
    }, []);

    const handleWordClick = useCallback((wordItem) => {
      console.log('[DEBUG] Word clicked:', wordItem);
      setQuizState(prev => {
        console.log('[DEBUG] Current selectedBlankIndex:', prev.selectedBlankIndex);
        if (prev.selectedBlankIndex === null) {
          console.log('[DEBUG] No blank selected, ignoring word click');
          return prev;
        }

        const newAnswers = [...prev.userAnswers];
        newAnswers[prev.selectedBlankIndex] = wordItem;
        console.log('[DEBUG] Updated userAnswers:', newAnswers);

        // Remove this specific item from word bank by ID
        const newWordBank = prev.wordBank.filter(w => w.id !== wordItem.id);

        const newState = {
          ...prev,
          userAnswers: newAnswers,
          wordBank: newWordBank,
          selectedBlankIndex: null // Clear selection after placing word
        };
        console.log('[DEBUG] New quiz state:', newState);
        return newState;
      });
    }, []);

    const handleRemoveWord = useCallback((index) => {
      setQuizState(prev => {
        const removedWordItem = prev.userAnswers[index];
        if (!removedWordItem) return prev;

        const newAnswers = [...prev.userAnswers];
        newAnswers[index] = null;

        const newWordBank = [...prev.wordBank, removedWordItem].sort(() => Math.random() - 0.5);

        return {
          ...prev,
          userAnswers: newAnswers,
          wordBank: newWordBank,
          selectedBlankIndex: null // Clear selection when removing a word
        };
      });
    }, []);

    const handleMultipleChoiceSelect = (option) => {
      if (isSubmittingQuiz) return;
      setQuizState(prev => {
        if (!prev || prev.type !== 'multiple-choice') return prev;
        if (prev.userAnswer === option) return prev;
        return { ...prev, userAnswer: option };
      });
    };

    // Debug: Log submit button state
    useEffect(() => {
      if (quizState?.type === 'fill-blank' && quizState?.userAnswers) {
        const isDisabled = !quizState.userAnswers || quizState.userAnswers.some(a => !a);
        console.log('[DEBUG] Submit button disabled?', isDisabled);
        console.log('[DEBUG] userAnswers:', quizState.userAnswers);
        console.log('[DEBUG] Check each answer:', quizState.userAnswers.map((a, i) => ({ index: i, value: a, isFalsy: !a })));
      }
    }, [quizState?.userAnswers]);

    // Note: Verse Scramble is now rendered at top level to prevent re-render issues

    if (!quizState) return null;

    return (
      <div
        className="space-y-4 sm:space-y-6"
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-br from-slate-700 to-slate-800 rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-amber-500/30">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-4 mb-3 sm:mb-4">
            <div className="text-amber-400 font-bold text-sm sm:text-base">
              {quizState.type === 'fill-blank' && 'Fill in the Blank'}
              {quizState.type === 'multiple-choice' && 'Multiple Choice'}
              {quizState.type === 'reference-recall' && 'Reference Recall'}
            </div>
            <div className="flex items-center gap-2 text-white bg-slate-900/50 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg border border-slate-600">
              <Clock size={16} className="text-amber-400 sm:w-[18px] sm:h-[18px]" />
              <span className="font-mono font-bold text-sm sm:text-base">
                {Math.floor(quizTimer / 60)}:{(quizTimer % 60).toString().padStart(2, '0')}
              </span>
            </div>
          </div>

          {/* Hint System */}
          {!quizState.hintUsed && (
            <button
              type="button"
              onClick={() => {
                const hintCost = ECONOMY.HINT_COST;
                if (userData.totalPoints < hintCost) {
                  showToast(`Not enough points for a hint! (Cost: ${hintCost} points)`, 'error');
                  return;
                }

                // Play cha-ching sound
                playChaChing();

                // Deduct points
                const newTotalPoints = userData.totalPoints - hintCost;

                // Track hint purchase
                const hintPurchase = {
                  timestamp: Date.now(),
                  cost: hintCost,
                  quizType: quizState.type
                };

                const updatedHintPurchases = [...(userData.hintPurchases || []), hintPurchase];

                setUserData(prev => ({
                  ...prev,
                  totalPoints: newTotalPoints,
                  hintPurchases: updatedHintPurchases
                }));

                // Update Firebase
                if (currentUser?.uid) {
                  updateUserProgress(currentUser.uid, {
                    totalPoints: newTotalPoints,
                    hintPurchases: updatedHintPurchases
                  }).catch(err => console.error('Error updating points:', err));
                }

                // Generate hint based on quiz type
                let hint = '';
                if (quizState.type === 'fill-blank') {
                  // Show first letter of first blank answer
                  if (quizState.answers && quizState.answers[0]) {
                    const firstAnswer = quizState.answers[0];
                    hint = ` Hint: First word starts with "${firstAnswer.charAt(0).toUpperCase()}"`;
                  } else if (quizState.answer) {
                    hint = ` Hint: Answer starts with "${quizState.answer.charAt(0).toUpperCase()}"`;
                  }
                } else if (quizState.type === 'multiple-choice') {
                  // Eliminate one wrong answer
                  const wrongOptions = quizState.options.filter(opt => opt !== quizState.correctAnswer);
                  if (wrongOptions.length > 0) {
                    const eliminate = wrongOptions[Math.floor(Math.random() * wrongOptions.length)];
                    hint = ` Hint: It's NOT "${eliminate.replace(/:\d+$/, '')}"`;
                  }
                } else if (quizState.type === 'reference-recall') {
                  // Show the book name
                  const bookMatch = quizState.answer.match(/^([1-3]?\s*[A-Za-z]+)/);
                  if (bookMatch) {
                    hint = ` Hint: The book is ${bookMatch[1]}`;
                  }
                }

                setQuizState(prev => ({
                  ...prev,
                  hintUsed: true,
                  hintText: hint
                }));

                showToast(`Hint purchased for ${hintCost} points!`, 'info');
              }}
              className="w-full mb-3 sm:mb-4 bg-gradient-to-r from-purple-600 to-purple-700 text-white font-semibold py-2.5 sm:py-3 px-3 sm:px-4 text-sm sm:text-base rounded-lg hover:from-purple-500 hover:to-purple-600 active:from-purple-700 active:to-purple-800 transition-all border border-purple-500 flex items-center justify-center gap-2 min-h-[44px]"
            >
              <Lightbulb size={18} className="sm:w-[20px] sm:h-[20px]" />
              Get Hint ({ECONOMY.HINT_COST} points)
            </button>
          )}

          {/* Show hint if used */}
          {quizState.hintUsed && quizState.hintText && (
            <div className="mb-3 sm:mb-4 p-3 sm:p-4 bg-purple-900/40 border border-purple-600/50 rounded-lg text-purple-200 text-sm sm:text-base">
              {quizState.hintText}
            </div>
          )}

          {/* Question with drop zones for fill-blank */}
          {quizState.type === 'fill-blank' && quizState.userAnswers ? (
            <>
              <div className="text-white text-base sm:text-lg mb-4 sm:mb-6 leading-relaxed">
                {(() => {
                  let blankCounter = 0;
                  return quizState.question.split(' ').map((word, idx) => {
                    if (word === '___BLANK___') {
                      const currentBlankIndex = blankCounter;
                      blankCounter++;
                      return (
                        <DropZone
                          key={`blank-${currentBlankIndex}`}
                          index={currentBlankIndex}
                          value={quizState.userAnswers[currentBlankIndex]}
                          onSelect={handleSelectBlank}
                          onRemove={handleRemoveWord}
                          isSelected={quizState.selectedBlankIndex === currentBlankIndex}
                        />
                      );
                    }
                    return <span key={`word-${idx}`}>{word} </span>;
                  });
                })()}
              </div>

              {/* Word Bank */}
              {quizState.wordBank && quizState.wordBank.length > 0 && (
                <WordBank
                  wordBank={quizState.wordBank}
                  onWordClick={handleWordClick}
                  selectedBlankIndex={quizState.selectedBlankIndex}
                />
              )}

              {/* Placed Words - Click to Remove */}
              {quizState.userAnswers.some(a => a) && (
                <div className="mt-4 text-xs text-slate-400 text-center">
                  Click on a placed word to remove it
                </div>
              )}
            </>
          ) : quizState.type === 'fill-blank' ? (
            <div className="text-white text-lg mb-6 leading-relaxed">
              {quizState.question}
            </div>
          ) : (
            <div className="text-white text-lg mb-6 leading-relaxed">
              {quizState.question}
            </div>
          )}

          {quizState.type === 'reference-recall' && (
            <input
              ref={(el) => {
                // Focus only once when the input first appears, not on every render
                if (el && !el.dataset.hasFocused) {
                  el.focus();
                  el.dataset.hasFocused = 'true';
                }
              }}
              key={`reference-recall-${quizState.quizId}`}
              type="text"
              inputMode="text"
              value={quizState.userAnswer || ''}
              onChange={(e) => setQuizState(prev => ({ ...prev, userAnswer: e.target.value }))}
              placeholder="Type the reference (e.g., John 3:16)..."
              className="w-full px-3 sm:px-4 py-3 sm:py-4 text-base sm:text-lg rounded-lg bg-slate-800 text-white border-2 border-slate-600 focus:border-amber-500 focus:outline-none min-h-[48px]"
              autoComplete="off"
            />
          )}

          {quizState.type === 'multiple-choice' && (
            <div className="space-y-2 sm:space-y-3">
              {quizState.options.map((option, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleMultipleChoiceSelect(option);
                  }}
                  onMouseEnter={(e) => e.stopPropagation()}
                  onTouchStart={(e) => e.stopPropagation()}
                  className={`w-full p-3 sm:p-4 rounded-lg border-2 text-left text-sm sm:text-base focus:outline-none focus-visible:outline-none min-h-[56px] transition-all ${
                    quizState.userAnswer === option
                      ? 'bg-amber-500 border-amber-400 text-slate-900 font-bold shadow-lg'
                      : 'bg-slate-700 border-slate-600 text-white hover:bg-slate-600 active:bg-slate-500'
                  }`}
                >
                  {option.replace(/:\\d+$/, '')}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={submitQuiz}
          onMouseDown={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
          disabled={(() => {
            if (isSubmittingQuiz) return true;
            if (quizState.type === 'fill-blank') {
              return !quizState.userAnswers || quizState.userAnswers.some(a => !a);
            }
            if (quizState.type === 'multiple-choice') {
              return quizState.userAnswer === null || quizState.userAnswer === undefined;
            }
            if (quizState.type === 'reference-recall') {
              return !String(quizState.userAnswer || '').trim();
            }
            return !quizState.userAnswer;
          })()}
          className="w-full bg-gradient-to-r from-amber-500 to-amber-600 text-slate-900 font-bold py-3 sm:py-4 text-base sm:text-lg rounded-xl hover:from-amber-600 hover:to-amber-700 active:from-amber-700 active:to-amber-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed min-h-[52px]"
        >
          {isSubmittingQuiz ? 'Submitting...' : 'Submit Answer'}
        </button>

        <button
          type="button"
          onClick={() => {
            setCurrentView('home');
            setQuizState(null);
          }}
          onMouseDown={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
          className="w-full bg-slate-600 text-white font-bold py-3 text-base rounded-xl hover:bg-slate-500 active:bg-slate-400 transition-all min-h-[48px]"
        >
          Cancel
        </button>
      </div>
    );
  };

  const AchievementsView = () => {
    const [achievementFilter, setAchievementFilter] = useState('all');
    const [tierFilter, setTierFilter] = useState('all');
    const unlockedAchievements = Array.isArray(userData.achievements) ? userData.achievements : [];
    const newlyUnlocked = userData.newlyUnlockedAchievements || [];
    const clickHistory = userData.achievementClickHistory || {};

    console.log('[AchievementsView] userData.achievements:', userData.achievements);
    console.log('[AchievementsView] unlockedAchievements:', unlockedAchievements);

    // Flatten all achievements with tier info
    const allAchievements = [];
    Object.entries(ACHIEVEMENTS).forEach(([tier, achievements]) => {
      achievements.forEach(achievement => {
        const isUnlocked = unlockedAchievements.includes(achievement.id);
        const isNew = newlyUnlocked.includes(achievement.id) && !clickHistory[achievement.id];
        allAchievements.push({
          ...achievement,
          tier,
          isUnlocked,
          isNew
        });
      });
    });

    // Apply filters
    let filteredAchievements = allAchievements;

    if (achievementFilter === 'locked') {
      filteredAchievements = filteredAchievements.filter(a => !a.isUnlocked);
    } else if (achievementFilter === 'unlocked') {
      filteredAchievements = filteredAchievements.filter(a => a.isUnlocked);
    }

    if (tierFilter !== 'all') {
      filteredAchievements = filteredAchievements.filter(a => a.tier === tierFilter);
    }

    // Sort: newly unlocked first, then unlocked, then locked
    filteredAchievements.sort((a, b) => {
      if (a.isNew && !b.isNew) return -1;
      if (!a.isNew && b.isNew) return 1;
      if (a.isUnlocked && !b.isUnlocked) return -1;
      if (!a.isUnlocked && b.isUnlocked) return 1;
      return 0;
    });

    // Count achievements by status
    const totalCount = allAchievements.length;
    const unlockedCount = allAchievements.filter(a => a.isUnlocked).length;
    const lockedCount = totalCount - unlockedCount;

    // Count by tier
    const tierCounts = {};
    Object.keys(ACHIEVEMENTS).forEach(tier => {
      tierCounts[tier] = allAchievements.filter(a => a.tier === tier).length;
    });

    const handleAchievementClick = (achievementId) => {
      if (newlyUnlocked.includes(achievementId) && !clickHistory[achievementId]) {
        const updatedHistory = {
          ...clickHistory,
          [achievementId]: new Date().toISOString()
        };
        setUserData(prev => ({
          ...prev,
          achievementClickHistory: updatedHistory
        }));
      }
    };

    return (
      <div className="space-y-6">
        <div className="text-center mb-6">
          <span className="text-6xl block mb-2"></span>
          <h2 className="text-2xl font-bold text-amber-400">Achievements</h2>
          <p className="text-slate-300">
            Unlocked {unlockedCount} of {totalCount} achievements
          </p>
        </div>

        {/* Filter Buttons */}
        <div className="space-y-3">
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setAchievementFilter('all')}
              className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                achievementFilter === 'all'
                  ? 'bg-amber-500 text-slate-900'
                  : 'bg-slate-700 text-white hover:bg-slate-600'
              }`}
            >
              All ({totalCount})
            </button>
            <button
              onClick={() => setAchievementFilter('unlocked')}
              className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                achievementFilter === 'unlocked'
                  ? 'bg-amber-500 text-slate-900'
                  : 'bg-slate-700 text-white hover:bg-slate-600'
              }`}
            >
              Unlocked ({unlockedCount})
            </button>
            <button
              onClick={() => setAchievementFilter('locked')}
              className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                achievementFilter === 'locked'
                  ? 'bg-amber-500 text-slate-900'
                  : 'bg-slate-700 text-white hover:bg-slate-600'
              }`}
            >
              Locked ({lockedCount})
            </button>
          </div>

          {/* Tier Filters */}
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setTierFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                tierFilter === 'all'
                  ? 'bg-slate-600 text-white'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              All Tiers
            </button>
            {Object.keys(ACHIEVEMENTS).map(tier => (
              <button
                key={tier}
                onClick={() => setTierFilter(tier)}
                className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                  tierFilter === tier
                    ? 'bg-slate-600 text-white'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                }`}
              >
                {tier} ({tierCounts[tier]})
              </button>
            ))}
          </div>
        </div>

        {/* Achievement Cards */}
        <div className="grid grid-cols-1 gap-3">
          {filteredAchievements.map((achievement) => (
            <div
              key={achievement.id}
              onClick={() => handleAchievementClick(achievement.id)}
              className={`rounded-lg p-4 border-2 transition-all cursor-pointer relative ${
                achievement.isUnlocked
                  ? achievement.isNew
                    ? 'bg-amber-500/20 border-amber-500 animate-shimmer-border'
                    : 'bg-amber-500/10 border-amber-500/50'
                  : 'bg-slate-800/30 border-slate-700 opacity-50'
              }`}
            >
              {achievement.isNew && (
                <div className="absolute top-2 right-2 bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-900 text-xs font-bold px-2 py-1 rounded-full animate-pulse">
                  NEW!
                </div>
              )}
              <div className="flex items-center gap-3">
                <div className={`text-4xl ${achievement.isUnlocked ? '' : 'grayscale opacity-50'}`}>
                  {achievement.icon}
                </div>
                <div className="flex-1">
                  <div className={`font-bold text-lg ${achievement.isUnlocked ? 'text-amber-400' : 'text-slate-400'}`}>
                    {achievement.name}
                  </div>
                  <div className="text-sm text-slate-400 mt-1">
                    {achievement.type === 'quiz_count' && `Complete ${achievement.value} quizzes`}
                    {achievement.type === 'streak' && `Reach a ${achievement.value} day streak`}
                    {achievement.type === 'verse_mastered' && `Master ${achievement.value} verses`}
                    {achievement.type === 'points' && `Earn ${achievement.value} points`}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    {achievement.tier}  {achievement.id}
                  </div>
                </div>
                <div className={`text-3xl ${achievement.isUnlocked ? 'text-amber-400' : 'text-slate-600'}`}>
                  {achievement.isUnlocked ? '' : ''}
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredAchievements.length === 0 && (
          <div className="text-center py-12 text-slate-400">
            <p>No achievements match your filters</p>
          </div>
        )}

        {/* Course Completion Badges Section */}
        <div className="mt-12 pt-8 border-t-2 border-amber-500/30">
          <div className="text-center mb-6">
            <span className="text-6xl block mb-2">🎓</span>
            <h2 className="text-2xl font-bold text-amber-400">Course Mastery Badges</h2>
            <p className="text-slate-300">
              Earn unique medals for completing courses
            </p>
          </div>

          {/* Course Badges Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.values(COURSE_BADGES).map((badge) => {
              const isCompleted = userData.completedCourses?.includes(badge.id) || false;

              return (
                <div
                  key={badge.id}
                  className={`relative rounded-xl p-6 border-2 transition-all ${
                    isCompleted
                      ? `bg-gradient-to-br ${badge.gradient} ${badge.borderColor} shadow-lg ${badge.glowColor}`
                      : 'bg-slate-800/30 border-slate-700 opacity-60'
                  }`}
                >
                  {/* Medal Design */}
                  <div className="flex flex-col items-center mb-4">
                    {/* Badge Circle */}
                    <div className={`relative w-24 h-24 rounded-full flex items-center justify-center mb-3 ${
                      isCompleted
                        ? `bg-gradient-to-br ${badge.gradient} shadow-xl ${badge.glowColor} border-4 ${badge.borderColor}`
                        : 'bg-slate-700 border-4 border-slate-600'
                    }`}>
                      {/* Symbol */}
                      <div className={`text-5xl font-bold ${isCompleted ? 'text-white' : 'text-slate-500'}`}>
                        {badge.symbol}
                      </div>

                      {/* Lock overlay for incomplete */}
                      {!isCompleted && (
                        <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center">
                          <Lock size={32} className="text-slate-400" />
                        </div>
                      )}
                    </div>

                    {/* Emoji Icon */}
                    <div className={`text-3xl ${isCompleted ? '' : 'grayscale opacity-50'}`}>
                      {badge.emoji}
                    </div>
                  </div>

                  {/* Badge Info */}
                  <div className="text-center">
                    <h3 className={`font-bold text-lg mb-1 ${
                      isCompleted ? 'text-white' : 'text-slate-400'
                    }`}>
                      {badge.name}
                    </h3>
                    <p className={`text-sm mb-2 ${
                      isCompleted ? 'text-white/80' : 'text-slate-500'
                    }`}>
                      {badge.description}
                    </p>
                    <p className={`text-xs ${
                      isCompleted ? 'text-white/60' : 'text-slate-600'
                    }`}>
                      {badge.achievement}
                    </p>
                  </div>

                  {/* Completion Status */}
                  <div className="mt-4 text-center">
                    {isCompleted ? (
                      <div className="flex items-center justify-center gap-2 text-white font-bold">
                        <CheckCircle size={20} />
                        <span>Completed</span>
                      </div>
                    ) : (
                      <div className="text-slate-500 text-sm">
                        Complete course to unlock
                      </div>
                    )}
                  </div>

                  {/* Shine effect for completed badges */}
                  {isCompleted && (
                    <div className="absolute top-0 right-0 p-2">
                      <span className="text-yellow-300 animate-pulse">✨</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Progress Stats */}
          <div className="mt-6 bg-slate-800/50 rounded-lg p-4 border border-slate-700">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Trophy size={24} className="text-amber-400" />
                <div>
                  <div className="font-semibold text-slate-200">Course Mastery Progress</div>
                  <div className="text-sm text-slate-400">
                    {(userData.completedCourses?.length || 0)} of {Object.keys(COURSE_BADGES).length} courses completed
                  </div>
                </div>
              </div>
              <div className="text-3xl font-bold text-amber-400">
                {Math.round(((userData.completedCourses?.length || 0) / Object.keys(COURSE_BADGES).length) * 100)}%
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-3 w-full bg-slate-700 rounded-full h-3 overflow-hidden">
              <div
                className="bg-gradient-to-r from-amber-500 to-yellow-500 h-full transition-all duration-500"
                style={{ width: `${((userData.completedCourses?.length || 0) / Object.keys(COURSE_BADGES).length) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    );
  };

  const MasteryView = () => {
    const [masteryFilter, setMasteryFilter] = useState('All');

    // Calculate mastery statistics
    const progressData = userData?.verseProgress || {};
    const verseStats = Object.entries(progressData).map(([reference, progress]) => {
      const correctCount = progress.correctCount || 0;
      const incorrectCount = progress.incorrectCount || 0;
      const totalAttempts = correctCount + incorrectCount;
      const accuracy = totalAttempts > 0 ? (correctCount / totalAttempts) * 100 : 0;

      // Count how many different quiz types have been successfully completed for this verse
      const quizTypes = progress.quizTypes || {};
      const successfulQuizTypes = Object.values(quizTypes).filter(qt =>
        qt.correct >= 3 && qt.incorrect === 0
      ).length;

      // Determine mastery level
      let masteryLevel = 'Learning';
      let masteryColor = 'text-slate-400';
      let bgColor = 'bg-slate-700/50';

      // Mastered: 90%+ accuracy, 5+ correct, AND completed 4+ different quiz types successfully
      if (accuracy >= 90 && progress.correctCount >= 5 && successfulQuizTypes >= 4) {
        masteryLevel = 'Mastered';
        masteryColor = 'text-green-400';
        bgColor = 'bg-green-500/10';
      } else if (accuracy >= 70 && progress.correctCount >= 3) {
        masteryLevel = 'Proficient';
        masteryColor = 'text-amber-400';
        bgColor = 'bg-amber-500/10';
      } else if (accuracy < 50 && totalAttempts >= 3) {
        masteryLevel = 'Struggling';
        masteryColor = 'text-red-400';
        bgColor = 'bg-red-500/10';
      }

      return {
        reference,
        accuracy: Math.round(accuracy),
        totalAttempts,
        correct: correctCount,
        incorrect: incorrectCount,
        masteryLevel,
        masteryColor,
        bgColor,
        lastReview: progress.lastReview,
        quizTypes: progress.quizTypes,
        successfulQuizTypes: successfulQuizTypes
      };
    });
    
    // Filter by mastery level
    const filteredStats = masteryFilter === 'All'
      ? verseStats
      : verseStats.filter(v => v.masteryLevel === masteryFilter);

    // Sort by accuracy (struggling first, then learning, then proficient, then mastered)
    const sortedStats = filteredStats.sort((a, b) => a.accuracy - b.accuracy);

    // Calculate overall statistics
    const totalVerses = verseStats.length;
    const masteredCount = verseStats.filter(v => v.masteryLevel === 'Mastered').length;
    const proficientCount = verseStats.filter(v => v.masteryLevel === 'Proficient').length;
    const learningCount = verseStats.filter(v => v.masteryLevel === 'Learning').length;
    const strugglingCount = verseStats.filter(v => v.masteryLevel === 'Struggling').length;
    
    const overallAccuracy = totalVerses > 0 
      ? Math.round(verseStats.reduce((sum, v) => sum + v.accuracy, 0) / totalVerses)
      : 0;

    return (
      <div className="space-y-6">
        <div className="text-center">
          <BarChart className="mx-auto text-amber-400 mb-2" size={48} />
          <h2 className="text-2xl font-bold text-amber-400">Mastery List</h2>
          <p className="text-slate-300">Track your progress on each verse</p>
        </div>

        {/* Filter Buttons */}
        <div className="bg-slate-800/50 border border-slate-600 rounded-xl p-4">
          <h3 className="text-sm font-bold text-white mb-3">Filter by Level</h3>
          <div className="grid grid-cols-5 gap-2">
            {['All', 'Mastered', 'Proficient', 'Learning', 'Struggling'].map((filter) => (
              <button
                key={filter}
                onClick={() => setMasteryFilter(filter)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                  masteryFilter === filter
                    ? filter === 'All' ? 'bg-amber-500 text-slate-900' :
                      filter === 'Mastered' ? 'bg-green-500 text-white' :
                      filter === 'Proficient' ? 'bg-amber-500 text-slate-900' :
                      filter === 'Struggling' ? 'bg-red-500 text-white' :
                      'bg-slate-600 text-white'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
          {masteryFilter !== 'All' && (
            <p className="text-xs text-slate-400 mt-2">
              Showing {sortedStats.length} of {totalVerses} verses
            </p>
          )}
        </div>

        {/* Overall Statistics */}
        <div className="bg-gradient-to-br from-amber-500/10 to-amber-600/10 border-2 border-amber-500/30 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-amber-400 mb-4">Overall Progress</h3>
          
          <div className="mb-4">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-white font-bold">Overall Accuracy</span>
              <span className="text-amber-400 font-bold">{overallAccuracy}%</span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-4 overflow-hidden">
              <div
                className="bg-gradient-to-r from-amber-500 to-amber-600 h-full transition-all duration-1000 ease-out"
                style={{
                  width: `${overallAccuracy}%`,
                  animation: 'slideIn 1s ease-out'
                }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-3">
              <div className="text-2xl font-bold text-green-400">{masteredCount}</div>
              <div className="text-xs text-green-300">Mastered</div>
            </div>
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3">
              <div className="text-2xl font-bold text-amber-400">{proficientCount}</div>
              <div className="text-xs text-amber-300">Proficient</div>
            </div>
            <div className="bg-slate-700/50 border border-slate-600 rounded-lg p-3">
              <div className="text-2xl font-bold text-slate-300">{learningCount}</div>
              <div className="text-xs text-slate-400">Learning</div>
            </div>
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
              <div className="text-2xl font-bold text-red-400">{strugglingCount}</div>
              <div className="text-xs text-red-300">Struggling</div>
            </div>
          </div>
        </div>

        {/* Verse List */}
        {totalVerses === 0 ? (
          <div className="bg-slate-700/50 rounded-xl p-8 border border-slate-600 text-center">
            <div className="text-4xl mb-3"></div>
            <p className="text-slate-300">Complete some quizzes to see your verse mastery progress!</p>
          </div>
        ) : (
          <div className="space-y-3">
            <h3 className="text-lg font-bold text-white">Your Verses</h3>
            {sortedStats.map((verse) => (
              <div 
                key={verse.reference}
                className={`${verse.bgColor} border border-slate-600 rounded-xl p-4`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="font-bold text-white text-lg">{verse.reference}</div>
                    <div className={`text-sm font-semibold ${verse.masteryColor}`}>
                      {verse.masteryLevel}
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      Quiz Types: {verse.successfulQuizTypes}/4 mastered
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-2xl font-bold ${verse.masteryColor}`}>
                      {verse.accuracy}%
                    </div>
                    <div className="text-xs text-slate-400">
                      {verse.correct} / {verse.incorrect}
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden mb-3">
                  <div 
                    className={`h-full transition-all duration-500 ${
                      verse.masteryLevel === 'Mastered' ? 'bg-gradient-to-r from-green-500 to-green-600' :
                      verse.masteryLevel === 'Proficient' ? 'bg-gradient-to-r from-amber-500 to-amber-600' :
                      verse.masteryLevel === 'Struggling' ? 'bg-gradient-to-r from-red-500 to-red-600' :
                      'bg-gradient-to-r from-slate-500 to-slate-600'
                    }`}
                    style={{ width: `${verse.accuracy}%` }}
                  />
                </div>

                {/* Quiz Type Breakdown */}
                <div className="grid grid-cols-3 gap-2 text-xs">
                  {Object.entries(verse.quizTypes || {}).map(([type, stats]) => {
                    const typeAccuracy = stats.correct + stats.incorrect > 0
                      ? Math.round((stats.correct / (stats.correct + stats.incorrect)) * 100)
                      : 0;
                    return (
                      <div key={type} className="bg-slate-800/50 rounded px-2 py-1">
                        <div className="text-slate-400 truncate">
                          {type === 'fill-blank' ? '️ Fill' : 
                           type === 'multiple-choice' ? ' Choice' : 
                           ' Recall'}
                        </div>
                        <div className="text-white font-bold">{typeAccuracy}%</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const AnalyticsView = () => {
    const verseProgress = userData?.verseProgress || {};
    const entries = Object.entries(verseProgress);
    const totals = entries.reduce((acc, [, progress]) => {
      const correct = progress?.correctCount || 0;
      const incorrect = progress?.incorrectCount || 0;
      const attempts = correct + incorrect;
      const masteredVerse =
        attempts > 0 && correct >= 3 && correct / attempts >= 0.9 ? 1 : 0;
      acc.correct += correct;
      acc.incorrect += incorrect;
      acc.mastered += masteredVerse;
      if (attempts > 0) {
        acc.attemptedVerses += 1;
      }

      const quizTypes = progress?.quizTypes || {};
      Object.entries(acc.types).forEach(([type]) => {
        const stats = quizTypes[type] || {};
        acc.types[type] += (stats.correct || 0) + (stats.incorrect || 0);
      });

      return acc;
    }, {
      correct: 0,
      incorrect: 0,
      mastered: 0,
      attemptedVerses: 0,
      types: {
        'fill-blank': 0,
        'multiple-choice': 0,
        'reference-recall': 0
      }
    });

    const totalAttempts = totals.correct + totals.incorrect;
    const accuracy =
      totalAttempts > 0 ? Math.round((totals.correct / totalAttempts) * 100) : 0;
    const trackedVerses = entries.length;
    const masteryRate =
      trackedVerses > 0 ? Math.round((totals.mastered / trackedVerses) * 100) : 0;
    const topVerses = entries
      .map(([reference, progress]) => {
        const correct = progress?.correctCount || 0;
        const incorrect = progress?.incorrectCount || 0;
        const attempts = correct + incorrect;
        const accuracyRate =
          attempts > 0 ? Math.round((correct / attempts) * 100) : 0;
        return {
          reference,
          accuracy: accuracyRate,
          attempts,
          lastReview: progress?.lastReview
        };
      })
      .filter((verse) => verse.attempts > 0)
      .sort((a, b) => b.accuracy - a.accuracy || b.attempts - a.attempts)
      .slice(0, 4);

    const trendData = entries
      .map(([reference, progress]) => {
        const correct = progress?.correctCount || 0;
        const incorrect = progress?.incorrectCount || 0;
        const attempts = correct + incorrect;
        return {
          reference,
          accuracy: attempts > 0 ? Math.round((correct / attempts) * 100) : 0,
          lastReview: progress?.lastReview
        };
      })
      .filter((verse) => verse.lastReview)
      .sort((a, b) => new Date(a.lastReview) - new Date(b.lastReview))
      .slice(-6);

    const overallRadius = 48;
    const circumference = 2 * Math.PI * overallRadius;
    const accuracyOffset = Math.max(0, circumference * (1 - accuracy / 100));
    const consistencyRatio = Math.min((userData.currentStreak || 0) / 30, 1);
    const consistencyOffset = circumference * (1 - consistencyRatio);
    const masteryOffset = circumference * (1 - masteryRate / 100);

    const linePoints = trendData.length > 1
      ? trendData
          .map((point, index) => {
            const x = (index / (trendData.length - 1)) * 100;
            const y = 100 - point.accuracy;
            return `${x},${y}`;
          })
          .join(' ')
      : '';

    return (
      <div className="space-y-6">
        <div className="text-center">
          <TrendingUp className="mx-auto text-amber-400 mb-2" size={48} />
          <h2 className="text-2xl font-bold text-amber-400">Analytics</h2>
          <p className="text-slate-300">See how your training compares across all quizzes.</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="bg-slate-700/50 rounded-xl border border-slate-600 p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-xs uppercase text-slate-400">Accuracy</p>
                <p className="text-3xl font-bold text-white">{accuracy}%</p>
              </div>
              <BarChart className="text-amber-400" size={32} />
            </div>
            <p className="text-slate-400 text-sm">
              {totalAttempts} attempts logged across {trackedVerses} tracked verse
              {trackedVerses === 1 ? '' : 's'}.
            </p>
            <p className="text-slate-400 text-sm">
              Mastery rate: {masteryRate}% ({totals.mastered} verses mastered)
            </p>
          </div>

          <div className="bg-slate-700/50 rounded-xl border border-slate-600 p-5 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs uppercase text-slate-400">Quizzes Completed</p>
                <p className="text-3xl font-bold text-white">{userData.quizzesCompleted}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-400">Total Points</p>
                <p className="text-2xl font-bold text-amber-400">{userData.totalPoints}</p>
              </div>
            </div>
            <div className="space-y-2 text-xs text-slate-300">
              {Object.entries(totals.types).map(([type, value]) => (
                <div key={type} className="flex items-center justify-between">
                  <span>
                    {type === 'fill-blank'
                      ? 'Fill in the Blank'
                      : type === 'multiple-choice'
                        ? 'Multiple Choice'
                        : 'Reference Recall'}
                  </span>
                  <span>{value} attempts</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="bg-slate-700/50 rounded-xl border border-slate-600 p-5 text-center" style={{ animation: 'fadeInUp 0.6s ease-out' }}>
            <svg className="mx-auto mb-3" width="120" height="120" viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r={overallRadius}
                stroke="rgba(148, 163, 184, 0.25)"
                strokeWidth="10"
                fill="none"
              />
              <circle
                cx="60"
                cy="60"
                r={overallRadius}
                stroke="url(#accuracyGradient)"
                strokeWidth="10"
                strokeDasharray={circumference}
                strokeDashoffset={accuracyOffset}
                fill="none"
                strokeLinecap="round"
                transform="rotate(-90 60 60)"
                style={{
                  transition: 'stroke-dashoffset 1.5s ease-out',
                  animation: 'drawCircle 1.5s ease-out'
                }}
              />
              <defs>
                <linearGradient id="accuracyGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#f97316" />
                </linearGradient>
              </defs>
            </svg>
            <div className="text-sm uppercase tracking-widest text-slate-400">Accuracy</div>
            <div className="text-3xl font-bold text-white" style={{ animation: 'countUp 0.8s ease-out 0.5s both' }}>{accuracy}%</div>
            <p className="text-slate-400 text-xs mt-1">
              {totalAttempts} attempts across {trackedVerses} verses
            </p>
          </div>
          <div className="bg-slate-700/50 rounded-xl border border-slate-600 p-5 text-center" style={{ animation: 'fadeInUp 0.6s ease-out 0.2s both' }}>
            <svg className="mx-auto mb-3" width="120" height="120" viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r={overallRadius}
                stroke="rgba(148, 163, 184, 0.25)"
                strokeWidth="10"
                fill="none"
              />
              <circle
                cx="60"
                cy="60"
                r={overallRadius}
                stroke="#34d399"
                strokeWidth="10"
                strokeDasharray={circumference}
                strokeDashoffset={consistencyOffset}
                fill="none"
                strokeLinecap="round"
                transform="rotate(-90 60 60)"
                style={{
                  transition: 'stroke-dashoffset 1.5s ease-out 0.3s',
                  animation: 'drawCircle 1.5s ease-out 0.3s'
                }}
              />
            </svg>
            <div className="text-sm uppercase tracking-widest text-slate-400">Consistency</div>
            <div className="text-3xl font-bold text-white" style={{ animation: 'countUp 0.8s ease-out 0.8s both' }}>{userData.currentStreak || 0}d</div>
            <p className="text-slate-400 text-xs mt-1">Based on 30-day streak goal</p>
          </div>
          <div className="bg-slate-700/50 rounded-xl border border-slate-600 p-5 text-center" style={{ animation: 'fadeInUp 0.6s ease-out 0.4s both' }}>
            <svg className="mx-auto mb-3" width="120" height="120" viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r={overallRadius}
                stroke="rgba(148, 163, 184, 0.25)"
                strokeWidth="10"
                fill="none"
              />
              <circle
                cx="60"
                cy="60"
                r={overallRadius}
                stroke="#a855f7"
                strokeWidth="10"
                strokeDasharray={circumference}
                strokeDashoffset={masteryOffset}
                fill="none"
                strokeLinecap="round"
                transform="rotate(-90 60 60)"
                style={{
                  transition: 'stroke-dashoffset 1.5s ease-out 0.6s',
                  animation: 'drawCircle 1.5s ease-out 0.6s'
                }}
              />
            </svg>
            <div className="text-sm uppercase tracking-widest text-slate-400">Mastery Rate</div>
            <div className="text-3xl font-bold text-white" style={{ animation: 'countUp 0.8s ease-out 1.1s both' }}>{masteryRate}%</div>
            <p className="text-slate-400 text-xs mt-1">{totals.mastered} mastered verses</p>
          </div>
        </div>

        <div className="bg-slate-700/40 border border-slate-600 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase text-slate-400">Accuracy Trend</p>
              <p className="text-lg font-semibold text-white">Recent Practice</p>
            </div>
            <span className="text-xs text-slate-400">
              {trendData.length} checkpoints
            </span>
          </div>
          {trendData.length > 0 ? (
            <div className="flex items-end justify-between gap-2 h-40">
              {trendData.map((point, index) => {
                const maxAccuracy = Math.max(...trendData.map(p => p.accuracy), 1);
                const heightPercent = (point.accuracy / maxAccuracy) * 100;
                const colorClass =
                  point.accuracy >= 90 ? 'from-green-500 to-emerald-600' :
                  point.accuracy >= 70 ? 'from-amber-500 to-yellow-600' :
                  point.accuracy >= 50 ? 'from-orange-500 to-orange-600' :
                  'from-red-500 to-red-600';

                return (
                  <div key={index} className="flex-1 flex flex-col items-center gap-2">
                    <div className="relative w-full flex items-end" style={{ height: '120px' }}>
                      <div
                        className={`w-full bg-gradient-to-t ${colorClass} rounded-t-lg transition-all duration-500 relative group cursor-pointer`}
                        style={{
                          height: `${heightPercent}%`,
                          animation: `growBar 0.8s ease-out ${index * 0.1}s both`
                        }}
                      >
                        {/* Tooltip on hover */}
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-slate-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                          {point.accuracy}%
                        </div>
                        {/* Shine effect */}
                        <div className="absolute inset-0 bg-gradient-to-t from-transparent via-white/20 to-transparent rounded-t-lg opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      </div>
                    </div>
                    <div className="text-xs text-slate-400 truncate w-full text-center">
                      {point.reference.split(' ')[0]}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="h-40 flex items-center justify-center">
              <p className="text-slate-400 text-sm">
                Not enough review history yet to show a trend.
              </p>
            </div>
          )}
        </div>

        <div className="bg-slate-700/50 rounded-xl border border-slate-600 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-white">Top Verses</h3>
            <span className="text-slate-400 text-xs">{topVerses.length} tracked</span>
          </div>
          {topVerses.length === 0 ? (
            <p className="text-slate-300 text-sm">
              Complete some quizzes to surface which verses you master the most.
            </p>
          ) : (
            <div className="space-y-3">
              {topVerses.map((verse) => (
                <div
                  key={verse.reference}
                  className="bg-slate-800/60 rounded-lg p-3 border border-slate-700"
                >
                  <div className="font-semibold text-white">{verse.reference}</div>
                  <div className="flex flex-wrap justify-between text-xs text-slate-400">
                    <span>Accuracy {verse.accuracy}%</span>
                    <span>{verse.attempts} attempts</span>
                  </div>
                  {verse.lastReview && (
                    <div className="text-xs text-slate-500 mt-1">
                      Last reviewed {new Date(verse.lastReview).toLocaleDateString()}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  // Points Bank Exchange View Component
  const PointsBankExchangeView = () => {
    const [showInvestmentModal, setShowInvestmentModal] = useState(false);
    const [investmentAmount, setInvestmentAmount] = useState('');
    const [investmentDays, setInvestmentDays] = useState(30);
    const [expandedInvestment, setExpandedInvestment] = useState(null);
    const [showWithdrawalModal, setShowWithdrawalModal] = useState(false);
    const [selectedInvestment, setSelectedInvestment] = useState(null);

    // Calculate user activity metrics for ROI
    const calculateActivityMetrics = () => {
      const quizHistory = userData.quizHistory || [];
      const totalQuizzes = quizHistory.length;
      const currentStreak = userData.currentStreak || 0;

      // Calculate days since account creation
      const accountCreated = userData.accountCreated || Date.now();
      const daysSinceCreation = Math.max(1, Math.floor((Date.now() - accountCreated) / 86400000));

      // Calculate average quizzes per day
      const avgQuizzesPerDay = totalQuizzes / daysSinceCreation;

      // Activity score (0-100)
      const streakScore = Math.min(currentStreak * 2, 40); // Max 40 points from streak
      const quizScore = Math.min(avgQuizzesPerDay * 20, 40); // Max 40 points from quiz rate
      const totalScore = Math.min(streakScore + quizScore + 20, 100); // +20 base

      return {
        totalQuizzes,
        currentStreak,
        daysSinceCreation,
        avgQuizzesPerDay,
        activityScore: totalScore
      };
    };

    // Calculate ROI based on lock period and activity
    const calculateROI = (days, activityScore) => {
      // Base ROI: 2% per week (0.2857% per day)
      let baseROI = (days / 7) * 2;

      // Activity bonus: 0-50% additional based on activity score
      const activityBonus = (activityScore / 100) * 50;

      // Time bonus: Longer locks get better rates
      let timeMultiplier = 1;
      if (days >= 90) timeMultiplier = 1.5;
      else if (days >= 60) timeMultiplier = 1.3;
      else if (days >= 30) timeMultiplier = 1.15;
      else if (days >= 14) timeMultiplier = 1.05;

      return (baseROI + activityBonus) * timeMultiplier;
    };

  const metrics = calculateActivityMetrics();
  const roi = calculateROI(investmentDays, metrics.activityScore);

  // Normalize timestamps from numbers, strings, Date objects, or Firestore Timestamps
  const normalizeTimestamp = (value) => {
      if (!value) return Date.now();
      if (typeof value === 'number') return value;
      if (typeof value === 'string') {
        const d = new Date(value);
        if (!isNaN(d)) return d.getTime();
      }
      if (typeof value === 'object') {
        if (typeof value.toDate === 'function') {
          const d = value.toDate();
          if (!isNaN(d)) return d.getTime();
        }
        if (value.seconds !== undefined) {
          return (value.seconds * 1000) + Math.floor((value.nanoseconds || 0) / 1_000_000);
        }
      }
      return Date.now();
    };

    // Helper to push normalized transactions with signed deltas
    const pushTransaction = (list, entry) => {
      const delta = entry.delta || 0;
      list.push({
        ...entry,
        delta,
        amount: Math.abs(delta),
        type: delta > 0 ? 'earn' : delta < 0 ? (entry.type || 'spend') : (entry.type || 'neutral')
      });
    };

    // Get all transactions from quiz history and purchases
    const getTransactions = () => {
      const transactions = [];

      // Add ALL quiz results (both correct and incorrect)
      (userData.quizHistory || []).forEach(quiz => {
        if (quiz.timestamp || quiz.ts || quiz.date) {
          const timestamp = normalizeTimestamp(quiz.timestamp || quiz.ts || quiz.date);

          // Handle manna redemption transactions
          if (quiz.type === 'manna_redemption') {
            pushTransaction(transactions, {
              id: `manna_${timestamp}`,
              date: timestamp,
              delta: quiz.points || 0,
              description: `🌾 Manna → Points (${quiz.mannaCost || 0} Manna)`,
              category: 'currency_exchange'
            });
          }
          // Handle keys redemption transactions
          else if (quiz.type === 'keys_redemption') {
            pushTransaction(transactions, {
              id: `keys_${timestamp}`,
              date: timestamp,
              delta: quiz.points || 0,
              description: `🔑 Keys → Points (${quiz.keysRedeemed || 0} Keys)`,
              category: 'currency_exchange'
            });
          }
          // Handle talent collection transactions
          else if (quiz.type === 'talent_collection') {
            pushTransaction(transactions, {
              id: `talent_collect_${timestamp}`,
              date: timestamp,
              delta: 0, // No points change, just documenting
              description: `💎 Collected ${quiz.talentsEarned || 0} Talents (from ${quiz.initialAmount || 0} pts)`,
              category: 'currency_exchange'
            });
          }
          // Handle regular quiz transactions
          else if (quiz.points !== undefined) {
            const points = Number(quiz.points) || 0;
            const description = quiz.type ? `Quiz: ${quiz.type}` : 'Quiz';

            pushTransaction(transactions, {
              id: `quiz_${timestamp}_${quiz.type || 'quiz'}`,
              date: timestamp,
              delta: points,
              description,
              category: 'quiz'
            });
          }
        }
      });

      // Add purchases/unlockables/powerups from purchase history
      (userData.purchaseHistory || []).forEach(purchase => {
        if (purchase.cost) {
          const timestamp = normalizeTimestamp(purchase.timestamp);

          // Handle talent conversion transactions
          if (purchase.type === 'talent_conversion') {
            const talentsAmount = (purchase.cost / 500).toFixed(2);
            pushTransaction(transactions, {
              id: `talent_convert_${timestamp}`,
              date: timestamp,
              delta: -(purchase.cost || 0),
              description: `💎 Points → Talents (${talentsAmount} Talents converting)`,
              category: 'currency_exchange',
              type: 'transfer',
              isTransfer: true
            });
          } else {
            const label = (purchase.unlockableId || 'purchase')
              .replace(/_/g, ' ')
              .replace(/course /gi, 'Course ');

            pushTransaction(transactions, {
              id: `purchase_${timestamp}_${purchase.unlockableId || 'item'}`,
              date: timestamp,
              delta: -(purchase.cost || 0),
              description: `Purchase: ${label}`,
              category: purchase.type || 'purchase'
            });
          }
        }
      });

      // Add hint purchases
      (userData.hintPurchases || []).forEach(hint => {
        if (hint.cost) {
          const timestamp = normalizeTimestamp(hint.timestamp);
          pushTransaction(transactions, {
            id: `hint_${timestamp}`,
            date: timestamp,
            delta: -(hint.cost || 0),
            description: `Hint purchased: ${hint.quizType || 'quiz'}`,
            category: 'hint'
          });
        }
      });

      // Add investments
      (userData.investments || []).forEach(inv => {
        const start = normalizeTimestamp(inv.startDate);
        pushTransaction(transactions, {
          id: `invest_${start}_${inv.id || ''}`,
          date: start,
          delta: -(inv.amount || 0),
          description: `Investment locked for ${inv.lockDays} days`,
          category: 'investment',
          type: 'transfer',
          isTransfer: true
        });

        if (inv.status === 'matured' && inv.withdrawnDate) {
          const withdrawn = normalizeTimestamp(inv.withdrawnDate);
          pushTransaction(transactions, {
            id: `withdraw_${withdrawn}_${inv.id || ''}`,
            date: withdrawn,
            delta: Math.floor(inv.amount * (1 + inv.roi / 100)),
            description: `Investment matured (+${inv.roi.toFixed(1)}% ROI)`,
            category: 'investment'
          });
        } else if (inv.status === 'withdrawn_early' && inv.withdrawnDate) {
          const withdrawn = normalizeTimestamp(inv.withdrawnDate);
          pushTransaction(transactions, {
            id: `withdraw_early_${withdrawn}_${inv.id || ''}`,
            date: withdrawn,
            delta: -Math.floor(inv.amount * 0.5),
            description: `Early withdrawal penalty (-50%)`,
            category: 'investment',
            type: 'penalty'
          });
        }
      });

      // Sort by date descending
      const seen = new Set();
      const deduped = transactions.filter(t => {
        const key = `${t.id || t.description}-${t.date}-${t.delta}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });

      return deduped.sort((a, b) => b.date - a.date);
    };

    const transactions = getTransactions();

    // Calculate totals
  const totals = transactions.reduce(
    (acc, t) => {
      if (t.delta > 0) acc.totalEarned += t.delta;
      if (t.delta < 0 && !t.isTransfer) acc.totalSpent += Math.abs(t.delta);
      return acc;
      },
      { totalEarned: 0, totalSpent: 0 }
    );

    const activeInvestments = (userData.investments || []).filter(inv => inv.status === 'active');
    const totalInvested = activeInvestments.reduce((sum, inv) => inv.amount + sum, 0);
    // Inferred earnings (spent + balance + active transfers) to guard against missing history
    const inferredEarned = totals.totalSpent + (userData.totalPoints || 0) + totalInvested;
    const displayEarned = Math.max(totals.totalEarned, inferredEarned);

    const handleCreateInvestment = () => {
      const amount = parseInt(investmentAmount);

      if (!amount || amount < 100) {
        showToast('Minimum investment: 100 points', 'error');
        return;
      }

      if (amount > userData.totalPoints) {
        showToast('Insufficient points', 'error');
        return;
      }

      // Play cha-ching sound
      playChaChing();

      const newInvestment = {
        id: `inv_${Date.now()}`,
        amount,
        lockDays: investmentDays,
        startDate: Date.now(),
        maturityDate: Date.now() + (investmentDays * 86400000),
        roi: calculateROI(investmentDays, metrics.activityScore),
        status: 'active',
        activityScoreAtCreation: metrics.activityScore
      };

      const updatedPoints = userData.totalPoints - amount;
      const updatedInvestments = [...(userData.investments || []), newInvestment];

      setUserData(prev => ({
        ...prev,
        totalPoints: updatedPoints,
        investments: updatedInvestments
      }));

      // Save to Firebase
      if (currentUser?.uid) {
        updateUserProgress(currentUser.uid, {
          totalPoints: updatedPoints,
          investments: updatedInvestments
        });
      }

      showToast(` ${amount} points invested for ${investmentDays} days!`, 'success');
      setShowInvestmentModal(false);
      setInvestmentAmount('');
    };

    const handleWithdrawInvestment = (investment, isEarly) => {
      const now = Date.now();
      const isMatured = now >= investment.maturityDate;

      let pointsReturned;
      let updatedInvestment;

      if (isMatured) {
        // Full return + ROI
        pointsReturned = Math.floor(investment.amount * (1 + investment.roi / 100));
        updatedInvestment = { ...investment, status: 'matured', withdrawnDate: now };
        showToast(` Investment matured! +${Math.floor(investment.amount * investment.roi / 100)} bonus points!`, 'success');
      } else {
        // 50% penalty for early withdrawal
        pointsReturned = Math.floor(investment.amount * 0.5);
        updatedInvestment = { ...investment, status: 'withdrawn_early', withdrawnDate: now };
        showToast(`️ Early withdrawal: 50% penalty applied`, 'error');
      }

      const updatedInvestments = userData.investments.map(inv =>
        inv.id === investment.id ? updatedInvestment : inv
      );
      const updatedPoints = userData.totalPoints + pointsReturned;

      setUserData(prev => ({
        ...prev,
        totalPoints: updatedPoints,
        investments: updatedInvestments
      }));

      // Save to Firebase
      if (currentUser?.uid) {
        updateUserProgress(currentUser.uid, {
          totalPoints: updatedPoints,
          investments: updatedInvestments
        });
      }

      setShowWithdrawalModal(false);
      setSelectedInvestment(null);
    };

    return (
      <div className="space-y-6 pb-20">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="flex items-center justify-center gap-3 mb-2">
            <span className="text-5xl">💫</span>
            <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">
              Points Bank Exchange
            </h2>
          </div>
          <p className="text-slate-300">Manage your points, track transactions, and grow your wealth</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gradient-to-br from-emerald-900/40 to-green-900/40 rounded-xl p-4 border border-emerald-700/50">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp size={20} className="text-emerald-400" />
              <div className="text-xs text-emerald-300 font-semibold">Total Earned</div>
            </div>
            <div className="text-2xl font-bold text-emerald-400">{displayEarned.toLocaleString()}</div>
            <div className="text-xs text-slate-400 mt-1">All-time earnings</div>
          </div>

          <div className="bg-gradient-to-br from-red-900/40 to-indigo-900/40 rounded-xl p-4 border border-red-700/50">
            <div className="flex items-center gap-2 mb-2">
              <TrendingDown size={20} className="text-red-400" />
              <div className="text-xs text-red-300 font-semibold">Total Spent</div>
            </div>
            <div className="text-2xl font-bold text-red-400">{totals.totalSpent.toLocaleString()}</div>
            <div className="text-xs text-slate-400 mt-1">Purchases & investments</div>
          </div>

          <div className="bg-gradient-to-br from-amber-900/40 to-orange-900/40 rounded-xl p-4 border border-amber-700/50">
            <div className="flex items-center gap-2 mb-2">
              <Wallet size={20} className="text-amber-400" />
              <div className="text-xs text-amber-300 font-semibold">Current Balance</div>
            </div>
            <div className="text-2xl font-bold text-amber-400">{userData.totalPoints?.toLocaleString()}</div>
            <div className="text-xs text-slate-400 mt-1">Available now</div>
          </div>

          <div className="bg-gradient-to-br from-purple-900/40 to-indigo-900/40 rounded-xl p-4 border border-purple-700/50">
            <div className="flex items-center gap-2 mb-2">
              <Lock size={20} className="text-purple-400" />
              <div className="text-xs text-purple-300 font-semibold">Invested</div>
            </div>
            <div className="text-2xl font-bold text-purple-400">{totalInvested.toLocaleString()}</div>
            <div className="text-xs text-slate-400 mt-1">{activeInvestments.length} active</div>
          </div>

          <div className="bg-gradient-to-br from-yellow-900/40 to-amber-900/40 rounded-xl p-4 border-2 border-yellow-600/50 col-span-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 mb-2">
                <img src={`${process.env.PUBLIC_URL || ''}/new bag.png`} alt="Talents" width="26" height="26" className="inline-block" />
                <div className="text-xs text-yellow-300 font-semibold">Talents Balance</div>
              </div>
              <div className="text-3xl font-bold text-yellow-400">{(userData.talents || 0).toLocaleString()}</div>
            </div>
            <div className="text-xs text-slate-400 mt-1">Premium currency with 2% weekly growth</div>
          </div>
        </div>

        {/* Activity Score */}
        <div className="bg-gradient-to-br from-blue-900/40 to-cyan-900/40 rounded-xl p-6 border border-blue-700/50">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-bold text-blue-300 flex items-center gap-2">
                <Activity size={24} />
                Activity Score
              </h3>
              <p className="text-slate-400 text-sm">Higher activity = better investment returns</p>
            </div>
            <div className="text-4xl font-bold text-blue-400">{Math.round(metrics.activityScore)}</div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Current Streak:</span>
              <span className="text-white font-semibold">{metrics.currentStreak} days</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Total Quizzes:</span>
              <span className="text-white font-semibold">{metrics.totalQuizzes}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Avg Quizzes/Day:</span>
              <span className="text-white font-semibold">{metrics.avgQuizzesPerDay.toFixed(1)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Days Active:</span>
              <span className="text-white font-semibold">{metrics.daysSinceCreation}</span>
            </div>
          </div>

          {/* Activity Bar */}
          <div className="mt-4">
            <div className="w-full bg-slate-700 rounded-full h-3 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-500"
                style={{ width: `${metrics.activityScore}%` }}
              />
            </div>
          </div>
        </div>

        {/* Talents Section */}
        <div className="bg-gradient-to-br from-yellow-900/40 to-amber-900/40 rounded-xl p-6 border-2 border-yellow-600/50">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl font-bold text-yellow-300 flex items-center gap-2">
                <img src={`${process.env.PUBLIC_URL || ''}/new bag.png`} alt="Talents" width="31" height="31" className="inline-block" />
                Talents
              </h3>
              <p className="text-slate-400 text-sm">Long-term investment with 2% weekly growth</p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-yellow-400">{userData.talents || 0}</div>
              <div className="text-xs text-slate-400">Available Talents</div>
            </div>
          </div>

          {/* Conversion Options */}
          <div className="mb-4">
            <h4 className="text-sm font-bold text-yellow-300 mb-3">Convert Points to Talents</h4>
            <div className="grid grid-cols-2 gap-2">
              {[500, 1000, 2500, 5000].map(amount => (
                <button
                  key={amount}
                  onClick={() => handleTalentsConversion(amount)}
                  disabled={userData.totalPoints < amount}
                  className="bg-gradient-to-r from-yellow-600 to-amber-600 hover:from-yellow-500 hover:to-amber-500 disabled:from-slate-700 disabled:to-slate-800 disabled:text-slate-500 text-white font-bold py-3 px-4 rounded-lg transition-all"
                >
                  <div className="text-lg">{amount}</div>
                  <div className="text-xs opacity-80">points</div>
                </button>
              ))}
            </div>
            <div className="mt-3 bg-yellow-900/30 rounded-lg p-3 border border-yellow-600/30">
              <div className="text-xs text-yellow-200 space-y-1">
                <div className="flex items-start gap-2">
                  <span>•</span>
                  <span>Conversion takes 25 days</span>
                </div>
                <div className="flex items-start gap-2">
                  <span>•</span>
                  <span>Earns 2% per week (vs points' 2.5% per month)</span>
                </div>
                <div className="flex items-start gap-2">
                  <span>•</span>
                  <span>Can be used to purchase courses</span>
                </div>
              </div>
            </div>
          </div>

          {/* Active Conversions */}
          {(userData.talentsConversions || []).length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-yellow-300 mb-2">Active Conversions</h4>
              {userData.talentsConversions.map(conversion => {
                const now = Date.now();
                const timeRemaining = conversion.completesAt - now;
                const daysRemaining = Math.max(0, Math.ceil(timeRemaining / 86400000));
                const isComplete = timeRemaining <= 0;
                const pointsAmount = getConversionAmountPoints(conversion);
                const currentValue = calculateConversionTalentsValue(conversion, now).toFixed(2);

                return (
                  <div
                    key={conversion.id}
                    className={`bg-slate-700/50 rounded-lg p-3 border ${
                      isComplete ? 'border-emerald-500/50' : 'border-yellow-600/30'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {isComplete ? (
                          <CheckCircle size={18} className="text-emerald-400" />
                        ) : (
                          <Clock size={18} className="text-yellow-400" />
                        )}
                        <div>
                          <div className="text-white font-semibold text-sm">
                            {pointsAmount} points → {currentValue} Talent{parseFloat(currentValue) !== 1 ? 's' : ''}
                          </div>
                          <div className="text-xs text-slate-400">
                            {isComplete ? 'Ready to collect!' : `${daysRemaining} days remaining`}
                          </div>
                        </div>
                      </div>
                      {isComplete && (
                        <button
                          onClick={() => handleTalentsCollect(conversion.id)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1 px-3 rounded-lg transition-all text-sm"
                        >
                          Collect
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Keys of Understanding Section */}
        <div className="bg-gradient-to-br from-cyan-900/40 to-blue-900/40 rounded-xl p-6 border-2 border-cyan-600/50">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl font-bold text-cyan-300 flex items-center gap-2">
                <span className="text-2xl">🔑</span>
                Keys of Understanding
              </h3>
              <p className="text-slate-400 text-sm">Rewarded for perseverance during struggles</p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-cyan-400">{userData.keys || 0}</div>
              <div className="text-xs text-slate-400">Available Keys</div>
            </div>
          </div>

          <div className="bg-cyan-900/30 rounded-lg p-4 border border-cyan-600/30 mb-4">
            <div className="text-sm text-cyan-200 space-y-2">
              <div className="flex items-start gap-2">
                <span>•</span>
                <span><strong>How to earn:</strong> Get 1 key for every 2 consecutive incorrect quiz answers</span>
              </div>
              <div className="flex items-start gap-2">
                <span>•</span>
                <span><strong>Daily cap:</strong> Maximum 15 keys earned per day</span>
              </div>
              <div className="flex items-start gap-2">
                <span>•</span>
                <span><strong>Balance limit:</strong> No keys earned if you have 50+ keys</span>
              </div>
              <div className="flex items-start gap-2">
                <span>•</span>
                <span><strong>Value:</strong> Each key is worth 2 points when redeemed</span>
              </div>
              <div className="flex items-start gap-2">
                <span>•</span>
                <span><strong>Reset:</strong> Keys reset to 0 every Sabbath (Saturday), but you can earn more immediately</span>
              </div>
              <div className="flex items-start gap-2">
                <span>•</span>
                <span><strong>Purpose:</strong> Rewards perseverance while preventing exploitation</span>
              </div>
            </div>
          </div>

          {(userData.keys || 0) > 0 && (
            <button
              onClick={handleKeysRedemption}
              className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold py-3 px-4 rounded-lg transition-all flex items-center justify-center gap-2"
            >
              <span>🔑</span>
              <span>Redeem All Keys ({userData.keys} × 2pts = {(userData.keys || 0) * 2} pts)</span>
            </button>
          )}

          {(userData.keys || 0) === 0 && (
            <div className="text-center text-slate-400 text-sm py-3">
              You don't have any keys yet. Keep practicing to earn them!
            </div>
          )}
        </div>

        {/* Investment Section */}
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-6 border border-amber-700/50">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-amber-300 flex items-center gap-2">
              <TrendingUp size={24} />
              Investments
            </h3>
            <button
              onClick={() => setShowInvestmentModal(true)}
              className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-bold py-2 px-4 rounded-lg transition-all flex items-center gap-2"
            >
              <Plus size={18} />
              New Investment
            </button>
          </div>

          {/* Active Investments */}
          {activeInvestments.length > 0 ? (
            <div className="space-y-3">
              {activeInvestments.map(investment => {
                const now = Date.now();
                const timeRemaining = investment.maturityDate - now;
                const daysRemaining = Math.max(0, Math.ceil(timeRemaining / 86400000));
                const isMatured = timeRemaining <= 0;
                const projectedReturn = Math.floor(investment.amount * (1 + investment.roi / 100));

                return (
                  <div
                    key={investment.id}
                    className={`bg-slate-700/50 rounded-lg p-4 border ${
                      isMatured ? 'border-emerald-500/50' : 'border-amber-600/30'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {isMatured ? (
                          <CheckCircle size={20} className="text-emerald-400" />
                        ) : (
                          <Clock size={20} className="text-amber-400" />
                        )}
                        <div>
                          <div className="text-white font-semibold">
                            {investment.amount.toLocaleString()} pts
                          </div>
                          <div className="text-xs text-slate-400">
                            {isMatured ? 'Matured - Ready to withdraw!' : `${daysRemaining} days remaining`}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedInvestment(investment);
                          setShowWithdrawalModal(true);
                        }}
                        className={`${
                          isMatured
                            ? 'bg-emerald-600 hover:bg-emerald-700'
                            : 'bg-red-600 hover:bg-red-700'
                        } text-white font-bold py-2 px-3 rounded-lg transition-all text-sm`}
                      >
                        {isMatured ? 'Withdraw' : 'Early Exit'}
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div className="bg-slate-800/50 rounded p-2">
                        <div className="text-slate-400">ROI</div>
                        <div className="text-amber-400 font-bold">{investment.roi.toFixed(1)}%</div>
                      </div>
                      <div className="bg-slate-800/50 rounded p-2">
                        <div className="text-slate-400">Lock Period</div>
                        <div className="text-white font-bold">{investment.lockDays}d</div>
                      </div>
                      <div className="bg-slate-800/50 rounded p-2">
                        <div className="text-slate-400">Returns</div>
                        <div className="text-emerald-400 font-bold">
                          {projectedReturn.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-slate-400">
              <Lock size={48} className="mx-auto mb-2 opacity-50" />
              <p>No active investments</p>
              <p className="text-sm">Start investing to earn passive points!</p>
            </div>
          )}
        </div>

        {/* Transaction History */}
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-6 border border-slate-700">
          <h3 className="text-lg font-bold text-slate-300 flex items-center gap-2 mb-4">
            <FileText size={24} />
            Transaction History
          </h3>

          {transactions.length > 0 ? (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {transactions.slice(0, 50).map(transaction => (
                <div
                  key={transaction.id}
                  className="bg-slate-700/30 rounded-lg p-3 flex items-center justify-between hover:bg-slate-700/50 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">{transaction.icon}</div>
                    <div>
                      <div className="text-white text-sm font-medium">{transaction.description}</div>
                      <div className="text-slate-400 text-xs">
                        {new Date(transaction.date).toLocaleDateString()} at{' '}
                        {new Date(transaction.date).toLocaleTimeString()}
                      </div>
                    </div>
                  </div>
                  <div
                    className={`font-bold text-lg ${
                      transaction.delta > 0
                        ? 'text-emerald-400'
                        : transaction.delta < 0
                        ? 'text-red-400'
                        : 'text-slate-400'
                    }`}
                  >
                    {transaction.delta > 0 ? '+' : transaction.delta < 0 ? '-' : '0 '}
                    {transaction.amount}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-slate-400">
              <FileText size={48} className="mx-auto mb-2 opacity-50" />
              <p>No transactions yet</p>
            </div>
          )}
        </div>

        {/* Investment Modal */}
        {showInvestmentModal && (
          <div
            className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
            onClick={() => setShowInvestmentModal(false)}
          >
            <div
              className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl max-w-md w-full p-6 border-2 border-amber-500/50"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-amber-400 flex items-center gap-2">
                    <TrendingUp size={28} />
                    New Investment
                  </h2>
                  <p className="text-slate-400 text-sm mt-1">Lock points to earn interest</p>
                </div>
                <button
                  onClick={() => setShowInvestmentModal(false)}
                  className="text-slate-400 hover:text-white transition-all"
                >
                  <X size={24} />
                </button>
              </div>

              {/* Amount Input */}
              <div className="mb-4">
                <label className="text-slate-300 text-sm font-semibold mb-2 block">
                  Investment Amount
                </label>
                <input
                  type="number"
                  value={investmentAmount}
                  onChange={(e) => setInvestmentAmount(e.target.value)}
                  placeholder="Min: 100 points"
                  className="w-full px-4 py-3 rounded-lg bg-slate-700 text-white border border-slate-600 focus:border-amber-500 focus:outline-none text-lg font-semibold"
                />
                <div className="text-xs text-slate-400 mt-1">
                  Available: {userData.totalPoints?.toLocaleString()} pts
                </div>
              </div>

              {/* Lock Period Selector */}
              <div className="mb-6">
                <label className="text-slate-300 text-sm font-semibold mb-2 block">
                  Lock Period
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[7, 14, 30, 60, 90].map(days => (
                    <button
                      key={days}
                      onClick={() => setInvestmentDays(days)}
                      className={`py-2 px-3 rounded-lg font-semibold text-sm transition-all ${
                        investmentDays === days
                          ? 'bg-amber-600 text-white'
                          : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                      }`}
                    >
                      {days} days
                    </button>
                  ))}
                </div>
              </div>

              {/* ROI Calculation */}
              <div className="bg-gradient-to-br from-blue-900/40 to-cyan-900/40 rounded-xl p-4 mb-6 border border-blue-700/50">
                <div className="text-center">
                  <div className="text-slate-400 text-sm mb-1">Projected ROI</div>
                  <div className="text-4xl font-bold text-blue-400 mb-2">
                    {roi.toFixed(1)}%
                  </div>
                  {investmentAmount && parseInt(investmentAmount) >= 100 && (
                    <div className="text-slate-300 text-sm">
                      You'll receive:{' '}
                      <span className="text-emerald-400 font-bold">
                        {Math.floor(parseInt(investmentAmount) * (1 + roi / 100)).toLocaleString()}
                      </span>{' '}
                      pts
                    </div>
                  )}
                </div>
                <div className="mt-3 pt-3 border-t border-blue-700/30 text-xs text-slate-400">
                  <div className="flex justify-between mb-1">
                    <span>Activity Bonus:</span>
                    <span className="text-blue-400">+{((metrics.activityScore / 100) * 50).toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Time Multiplier:</span>
                    <span className="text-blue-400">
                      {investmentDays >= 90 ? '1.5x' :
                       investmentDays >= 60 ? '1.3x' :
                       investmentDays >= 30 ? '1.15x' :
                       investmentDays >= 14 ? '1.05x' : '1.0x'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Warning */}
              <div className="bg-red-900/20 border border-red-700/50 rounded-lg p-3 mb-6">
                <div className="flex items-start gap-2">
                  <AlertTriangle size={18} className="text-red-400 mt-0.5" />
                  <div className="text-xs text-red-300">
                    <div className="font-semibold mb-1">Early Withdrawal Penalty</div>
                    <div>Withdrawing before maturity will result in a <span className="font-bold">50% loss</span> of your investment.</div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <button
                  onClick={() => setShowInvestmentModal(false)}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 px-4 rounded-lg transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateInvestment}
                  disabled={!investmentAmount || parseInt(investmentAmount) < 100}
                  className="flex-1 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 disabled:from-slate-600 disabled:to-slate-600 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-all"
                >
                  Confirm Investment
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Withdrawal Modal */}
        {showWithdrawalModal && selectedInvestment && (
          <div
            className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
            onClick={() => setShowWithdrawalModal(false)}
          >
            <div
              className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl max-w-md w-full p-6 border-2 border-amber-500/50"
              onClick={(e) => e.stopPropagation()}
            >
              {(() => {
                const now = Date.now();
                const isMatured = now >= selectedInvestment.maturityDate;
                const pointsIfWithdraw = isMatured
                  ? Math.floor(selectedInvestment.amount * (1 + selectedInvestment.roi / 100))
                  : Math.floor(selectedInvestment.amount * 0.5);

                return (
                  <>
                    <div className="flex justify-between items-start mb-6">
                      <div>
                        <h2 className={`text-2xl font-bold flex items-center gap-2 ${
                          isMatured ? 'text-emerald-400' : 'text-red-400'
                        }`}>
                          {isMatured ? <CheckCircle size={28} /> : <AlertTriangle size={28} />}
                          {isMatured ? 'Withdraw Investment' : 'Early Withdrawal'}
                        </h2>
                        <p className="text-slate-400 text-sm mt-1">
                          {isMatured ? 'Congratulations! Your investment has matured.' : 'Warning: Early withdrawal penalty applies'}
                        </p>
                      </div>
                      <button
                        onClick={() => setShowWithdrawalModal(false)}
                        className="text-slate-400 hover:text-white transition-all"
                      >
                        <X size={24} />
                      </button>
                    </div>

                    <div className="bg-slate-700/50 rounded-xl p-4 mb-6">
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-slate-400">Original Investment:</span>
                        <span className="text-white font-bold text-lg">
                          {selectedInvestment.amount.toLocaleString()} pts
                        </span>
                      </div>
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-slate-400">ROI Rate:</span>
                        <span className="text-amber-400 font-bold">
                          {selectedInvestment.roi.toFixed(1)}%
                        </span>
                      </div>
                      <div className="flex justify-between items-center pt-3 border-t border-slate-600">
                        <span className="text-slate-300 font-semibold">You'll Receive:</span>
                        <span className={`font-bold text-2xl ${
                          isMatured ? 'text-emerald-400' : 'text-red-400'
                        }`}>
                          {pointsIfWithdraw.toLocaleString()} pts
                        </span>
                      </div>
                      {isMatured && (
                        <div className="text-emerald-400 text-sm text-center mt-2">
                          +{(pointsIfWithdraw - selectedInvestment.amount).toLocaleString()} bonus points! 
                        </div>
                      )}
                      {!isMatured && (
                        <div className="text-red-400 text-sm text-center mt-2">
                          -{(selectedInvestment.amount - pointsIfWithdraw).toLocaleString()} points lost due to penalty
                        </div>
                      )}
                    </div>

                    {!isMatured && (
                      <div className="bg-red-900/20 border border-red-700/50 rounded-lg p-4 mb-6">
                        <div className="flex items-start gap-2">
                          <AlertTriangle size={20} className="text-red-400 mt-0.5" />
                          <div className="text-sm text-red-300">
                            <div className="font-semibold mb-2">Are you sure?</div>
                            <div>You're withdrawing <span className="font-bold">
                              {Math.ceil((selectedInvestment.maturityDate - now) / 86400000)} days early
                            </span>. You'll lose <span className="font-bold">50%</span> of your investment.</div>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="flex gap-3">
                      <button
                        onClick={() => setShowWithdrawalModal(false)}
                        className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 px-4 rounded-lg transition-all"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleWithdrawInvestment(selectedInvestment, !isMatured)}
                        className={`flex-1 ${
                          isMatured
                            ? 'bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700'
                            : 'bg-gradient-to-r from-red-600 to-indigo-600 hover:from-red-700 hover:to-indigo-700'
                        } text-white font-bold py-3 px-4 rounded-lg transition-all`}
                      >
                        {isMatured ? 'Collect Returns' : 'Withdraw Anyway'}
                      </button>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        )}
      </div>
    );
  };

  // Reusable Bible Study Plans Section Component
  const BibleStudyPlansSection = ({ folder, title, description, userData, setUserData, colorScheme = 'blue' }) => {
    const [plans, setPlans] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);

    // Define color schemes
    const colors = {
      blue: {
        gradient: 'from-blue-900/40 to-indigo-900/40',
        border: 'border-blue-700/50',
        title: 'text-blue-300',
        count: 'text-blue-400',
        focus: 'focus:border-blue-500'
      },
      red: {
        gradient: 'from-red-900/50 to-indigo-800/50',
        border: 'border-red-500/60',
        title: 'text-red-200',
        count: 'text-indigo-300',
        focus: 'focus:border-red-400'
      }
    };

    const scheme = colors[colorScheme] || colors.blue;

    useEffect(() => {
      // Load plans from the specified folder
      const manifestPath = `${process.env.PUBLIC_URL}/bible_study_plans/${folder}/manifest.json`;
      console.log(`[BibleStudyPlansSection] Loading manifest from: ${manifestPath}`);

      fetch(manifestPath)
        .then(res => {
          if (!res.ok) {
            throw new Error(`Failed to fetch manifest (${res.status})`);
          }
          return res.json();
        })
        .then(fileList => {
          console.log(`[BibleStudyPlansSection] Loaded ${fileList.length} plan files from ${folder} manifest`);
          const promises = fileList.map((filename, index) =>
            fetch(`${process.env.PUBLIC_URL}/bible_study_plans/${folder}/${filename}`)
              .then(r => {
                if (!r.ok) {
                  throw new Error(`Failed to fetch ${filename} (${r.status})`);
                }
                return r.json();
              })
              .then(planData => ({
                ...planData,
                id: `${folder}_${index}`,
                filename: filename,
                topic: planData.title,
                theme: `${planData.days.length} day study plan`
              }))
          );
          return Promise.all(promises);
        })
        .then(loadedPlans => {
          console.log(`[BibleStudyPlansSection] Successfully loaded ${loadedPlans.length} plans from ${folder}`);
          setPlans(loadedPlans);
          setLoading(false);
        })
        .catch(error => {
          console.error(`[BibleStudyPlansSection] Error loading ${folder} plans:`, error);
          setPlans([]);
          setLoading(false);
        });
    }, [folder]);

    const displayedPlans = searchTerm
      ? plans.filter(plan =>
          plan.topic?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          plan.theme?.toLowerCase().includes(searchTerm.toLowerCase())
        )
      : plans;

    if (loading) {
      return (
        <div className={`bg-gradient-to-br ${scheme.gradient} rounded-xl p-6 border ${scheme.border}`}>
          <div className="text-slate-300">Loading plans...</div>
        </div>
      );
    }

    return (
      <div className={`bg-gradient-to-br ${scheme.gradient} rounded-xl p-6 border ${scheme.border}`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className={`text-lg font-bold ${scheme.title} flex items-center gap-2`}>
            <Scroll size={24} />
            {title}
          </h3>
          <span className={`${scheme.count} font-bold text-sm`}>{plans.length} Plans</span>
        </div>
        <p className="text-slate-300 text-sm mb-4">{description}</p>

        {/* Search */}
        <div className="mb-4">
          <input
            type="text"
            value={searchTerm}
            placeholder="Search topics..."
            className={`w-full px-4 py-3 rounded-lg bg-slate-800 text-white border border-slate-600 ${scheme.focus} focus:outline-none`}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Plans Grid */}
        <div className="grid grid-cols-2 gap-3 max-h-96 overflow-y-auto">
          {displayedPlans.map(plan => {
            const planProgress = userData.studyPlanProgress?.[plan.id];
            const isCompleted = planProgress?.completed;
            const isInProgress = planProgress?.started && !planProgress?.completed;

            return (
              <button
                key={plan.id}
                onClick={() => {
                  setPlanVerseTexts([]);
                  setPlanVerseError('');
                  setPlanVerseLoading(true);
                  setSelectedPlan(plan);
                  setShowPlanDetail(true);
                  setCurrentDayIndex(0);

                  // Mark as started
                  if (!planProgress?.started) {
                    setUserData(prev => ({
                      ...prev,
                      studyPlanProgress: {
                        ...prev.studyPlanProgress,
                        [plan.id]: {
                          started: Date.now(),
                          completed: null
                        }
                      }
                    }));
                  }
                }}
                className={`bg-slate-700/50 hover:bg-slate-600/50 border ${
                  isCompleted
                    ? 'border-emerald-500/50 hover:border-emerald-400'
                    : isInProgress
                    ? 'border-amber-500/50 hover:border-amber-400'
                    : 'border-blue-600/30 hover:border-blue-500'
                } rounded-lg p-3 text-left transition-all relative`}
              >
                {isCompleted && (
                  <div className="absolute top-2 right-2">
                    <CheckCircle size={16} className="text-emerald-400" />
                  </div>
                )}
                {isInProgress && !isCompleted && (
                  <div className="absolute top-2 right-2 flex items-center gap-1">
                    <Clock size={14} className="text-amber-400" />
                  </div>
                )}
                <div className="text-blue-400 font-bold text-sm mb-1 pr-6">{plan.topic}</div>
                <div className="text-slate-400 text-xs line-clamp-2">{plan.theme}</div>
                {isCompleted && (
                  <div className="mt-2 text-xs text-emerald-400 font-semibold"> Completed</div>
                )}
                {isInProgress && !isCompleted && (
                  <div className="mt-2 text-xs text-amber-400 font-semibold">⏱ In Progress</div>
                )}
              </button>
            );
          })}
        </div>

        {displayedPlans.length === 0 && (
          <div className="text-center text-slate-400 text-sm">No plans found</div>
        )}
      </div>
    );
  };

  const PowerUpShopView = () => {
    const purchasePowerUp = (powerUpType) => {
      const powerUp = ECONOMY.POWER_UPS[powerUpType];

      // Special handling for Streak Redemption (dynamic cost, max 2 per 30 days)
      if (powerUpType === 'STREAK_REDEMPTION') {
        const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000;

        if (!userData.streakLostAt || !userData.lastKnownStreak) {
          showToast('❌ No lost streak to redeem!', 'error');
          return;
        }

        const redemptionWindowStart = Number(userData.streakRedemptionOfferStartedAt || 0);
        if (redemptionWindowStart && (Date.now() - redemptionWindowStart >= TWENTY_FOUR_HOURS)) {
          showToast('❌ 24-hour redemption window expired!', 'error');
          return;
        }

        const redemptionInfo = getStreakRedemptionInfo(userData);
        if (!redemptionInfo.allowed) {
          const daysUntilUnlock = Math.ceil((redemptionInfo.unlocksAt - Date.now()) / (24 * 60 * 60 * 1000));
          showToast(`❌ Limit reached! You've used Streak Redemption twice this month. Available again in ~${daysUntilUnlock} day${daysUntilUnlock !== 1 ? 's' : ''}.`, 'error');
          return;
        }

        const { cost, isQuickRepeat } = redemptionInfo;
        if (userData.totalPoints < cost) {
          showToast(`Not enough points! Need ${cost.toLocaleString()} points (${isQuickRepeat ? '½' : '⅓'} of your balance).`, 'error');
          return;
        }

        // Restore the streak
        playChaChing();
        const newPoints = userData.totalPoints - cost;
        const restoredStreak = userData.lastKnownStreak;

        // Mark streak days in localStorage including TODAY
        const streakData = readStreakData();
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const todayString = localDateString(today);
        streakData[todayString] = { marked: true, quizCount: (streakData[todayString]?.quizCount || 0) + 1, quizzes: streakData[todayString]?.quizzes || [] };

        for (let i = 1; i < restoredStreak; i++) {
          const date = new Date(today);
          date.setDate(today.getDate() - i);
          const dateString = localDateString(date);
          streakData[dateString] = { ...(streakData[dateString] || {}), marked: true };
        }
        localStorage.setItem('streakData', JSON.stringify(streakData));

        // Record this redemption timestamp in history
        const updatedRedemptionHistory = [...(userData.streakRedemptionHistory || []), Date.now()];

        const updatedData = {
          ...userData,
          currentStreak: countStreak(streakData),
          streakData,
          totalPoints: newPoints,
          streakLostAt: null,
          streakRedemptionOfferStartedAt: null,
          lastKnownStreak: 0,
          streakRedemptionHistory: updatedRedemptionHistory
        };

        setUserData(updatedData);
        localStorage.removeItem(`streakRedemptionOfferState_${userData.streakLostAt}`);

        if (currentUser?.uid) {
          updateUserProgress(currentUser.uid, updatedData);
        }

        showToast(`🔥 ${restoredStreak}-day streak restored! (-${cost.toLocaleString()} pts)`, 'success');
        return;
      }

      // Special handling for Attempt Reset (dynamic cost, max 2/day)
      if (powerUpType === 'ATTEMPT_RESET') {
        const cost = getAttemptResetCost();
        if (cost === null) {
          showToast('Daily limit reached! Attempt Reset can only be purchased twice per day.', 'error');
          return;
        }
        if (userData.totalPoints < cost) {
          showToast(`Not enough points! Need ${cost} points.`, 'error');
          return;
        }
        playChaChing();
        const newPoints = userData.totalPoints - cost;
        incrementAttemptResetPurchases();
        resetAllDailyAttempts();
        setUserData(prev => ({ ...prev, totalPoints: newPoints }));
        if (currentUser?.uid) {
          updateUserProgress(currentUser.uid, { totalPoints: newPoints });
        }
        showToast('🔄 Attempt Reset! All quiz attempts restored to 5/5!', 'success');
        return;
      }

      if (userData.totalPoints < powerUp.cost) {
        showToast(`Not enough points! Need ${powerUp.cost} points.`, 'error');
        return;
      }

      // Check if this boost is already active
      const isActive = (userData.activeBoosts || []).some(
        b => b.type === powerUpType && b.expiresAt > Date.now()
      );

      if (isActive) {
        showToast(`${powerUp.name} is already active!`, 'error');
        return;
      }

      // Play purchase sound
      playChaChing();

      // Deduct points and add boost
      const newPoints = userData.totalPoints - powerUp.cost;
      const newBoost = {
        type: powerUpType,
        expiresAt: Date.now() + powerUp.duration,
        multiplier: powerUp.multiplier,
        purchasedAt: Date.now()
      };

      const updatedBoosts = [...(userData.activeBoosts || []), newBoost];
      const purchaseRecord = {
        unlockableId: `powerup_${powerUpType.toLowerCase()}`,
        cost: powerUp.cost,
        timestamp: Date.now(),
        type: 'powerup'
      };
      const updatedPurchaseHistory = [...(userData.purchaseHistory || []), purchaseRecord];

      setUserData(prev => ({
        ...prev,
        totalPoints: newPoints,
        activeBoosts: updatedBoosts,
        purchaseHistory: updatedPurchaseHistory
      }));

      if (currentUser?.uid) {
        updateUserProgress(currentUser.uid, {
          totalPoints: newPoints,
          activeBoosts: updatedBoosts,
          purchaseHistory: updatedPurchaseHistory
        });
      }

      showToast(` ${powerUp.name} activated for ${Math.ceil(powerUp.duration / 60000)} minutes!`, 'success');
    };

    return (
      <div className="space-y-6">
        <div className="bg-gradient-to-br from-purple-900/40 to-teal-900/40 rounded-2xl p-6 border-2 border-purple-500/50" data-tutorial="store">
          <div className="flex items-center gap-3 mb-2">
            <Crown size={32} className="text-yellow-400" />
            <h2 className="text-2xl font-bold text-purple-200">Power-Up Shop</h2>
          </div>
          <p className="text-purple-300 text-sm mb-4">
            Purchase temporary boosts to enhance your quiz performance
          </p>
          <div className="bg-slate-800/50 rounded-lg p-3 border border-purple-600/30">
            <div className="text-amber-400 font-bold text-lg">
              Your Points: {userData.totalPoints.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Power-Ups Grid */}
        <div className="grid grid-cols-1 gap-4">
          {/* Double Points */}
          <div className="bg-gradient-to-br from-green-900/40 to-emerald-900/40 rounded-xl p-6 border-2 border-green-600/50">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <TrendingUp size={28} className="text-green-400" />
                <div>
                  <h3 className="text-xl font-bold text-green-300">Double Points</h3>
                  <p className="text-green-200 text-sm">Earn 2x points on all quizzes</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-amber-400 font-bold text-lg">{ECONOMY.POWER_UPS.DOUBLE_POINTS.cost} pts</div>
                <div className="text-green-300 text-xs">10 minutes</div>
              </div>
            </div>
            <button
              onClick={() => purchasePowerUp('DOUBLE_POINTS')}
              disabled={userData.totalPoints < ECONOMY.POWER_UPS.DOUBLE_POINTS.cost ||
                (userData.activeBoosts || []).some(b => b.type === 'DOUBLE_POINTS' && b.expiresAt > Date.now())}
              className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-bold py-3 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {(userData.activeBoosts || []).some(b => b.type === 'DOUBLE_POINTS' && b.expiresAt > Date.now())
                ? ' Active'
                : 'Purchase'}
            </button>
          </div>

          {/* Streak Freeze */}
          <div className="bg-gradient-to-br from-blue-900/40 to-cyan-900/40 rounded-xl p-6 border-2 border-blue-600/50">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <Flame size={28} className="text-blue-400" />
                <div>
                  <h3 className="text-xl font-bold text-blue-300">Streak Freeze</h3>
                  <p className="text-blue-200 text-sm">Protect your streak for 24 hours</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-amber-400 font-bold text-lg">{ECONOMY.POWER_UPS.STREAK_FREEZE.cost} pts</div>
                <div className="text-blue-300 text-xs">24 hours</div>
              </div>
            </div>
            <button
              onClick={() => purchasePowerUp('STREAK_FREEZE')}
              disabled={userData.totalPoints < ECONOMY.POWER_UPS.STREAK_FREEZE.cost ||
                (userData.activeBoosts || []).some(b => b.type === 'STREAK_FREEZE' && b.expiresAt > Date.now())}
              className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold py-3 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {(userData.activeBoosts || []).some(b => b.type === 'STREAK_FREEZE' && b.expiresAt > Date.now())
                ? ' Active'
                : 'Purchase'}
            </button>
          </div>

          {/* Extra Time */}
          <div className="bg-gradient-to-br from-amber-900/40 to-orange-900/40 rounded-xl p-6 border-2 border-amber-600/50">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <Clock size={28} className="text-amber-400" />
                <div>
                  <h3 className="text-xl font-bold text-amber-300">Extra Time</h3>
                  <p className="text-amber-200 text-sm">+60 seconds on timed quizzes</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-amber-400 font-bold text-lg">{ECONOMY.POWER_UPS.EXTRA_TIME.cost} pts</div>
                <div className="text-amber-300 text-xs">10 minutes</div>
              </div>
            </div>
            <button
              onClick={() => purchasePowerUp('EXTRA_TIME')}
              disabled={userData.totalPoints < ECONOMY.POWER_UPS.EXTRA_TIME.cost ||
                (userData.activeBoosts || []).some(b => b.type === 'EXTRA_TIME' && b.expiresAt > Date.now())}
              className="w-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold py-3 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {(userData.activeBoosts || []).some(b => b.type === 'EXTRA_TIME' && b.expiresAt > Date.now())
                ? ' Active'
                : 'Purchase'}
            </button>
          </div>

          {/* Point Shield */}
          <div className="bg-gradient-to-br from-emerald-900/40 to-teal-900/40 rounded-xl p-6 border-2 border-emerald-600/50">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <Lock size={28} className="text-emerald-400" />
                <div>
                  <h3 className="text-xl font-bold text-emerald-300">Point Shield</h3>
                  <p className="text-emerald-200 text-sm">No point penalties for wrong answers</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-amber-400 font-bold text-lg">{ECONOMY.POWER_UPS.POINT_SHIELD.cost} pts</div>
                <div className="text-emerald-300 text-xs">30 minutes</div>
              </div>
            </div>
            <button
              onClick={() => purchasePowerUp('POINT_SHIELD')}
              disabled={userData.totalPoints < ECONOMY.POWER_UPS.POINT_SHIELD.cost ||
                (userData.activeBoosts || []).some(b => b.type === 'POINT_SHIELD' && b.expiresAt > Date.now())}
              className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold py-3 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {(userData.activeBoosts || []).some(b => b.type === 'POINT_SHIELD' && b.expiresAt > Date.now())
                ? ' Active'
                : 'Purchase'}
            </button>
          </div>

          {/* Attempt Reset */}
          {(() => {
            const purchasesToday = getAttemptResetPurchasesToday();
            const cost = getAttemptResetCost();
            const maxedOut = cost === null;
            const canAfford = !maxedOut && userData.totalPoints >= cost;
            return (
              <div className={`bg-gradient-to-br from-violet-900/40 to-purple-900/40 rounded-xl p-6 border-2 border-violet-600/50 ${maxedOut ? 'opacity-60' : ''}`}>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <RefreshCw size={28} className={maxedOut ? 'text-slate-500' : 'text-violet-400'} />
                    <div>
                      <h3 className={`text-xl font-bold ${maxedOut ? 'text-slate-400' : 'text-violet-300'}`}>Attempt Reset</h3>
                      <p className={`text-sm ${maxedOut ? 'text-slate-500' : 'text-violet-200'}`}>Reset all verse quiz attempts to 5/5</p>
                      {!maxedOut && purchasesToday === 1 && (
                        <p className="text-amber-400 text-xs mt-1 font-semibold">1 use remaining today</p>
                      )}
                      {maxedOut && (
                        <p className="text-red-400 text-xs mt-1 font-semibold">Daily limit reached (2/2)</p>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`font-bold text-lg ${maxedOut ? 'text-slate-500' : 'text-amber-400'}`}>
                      {maxedOut ? '—' : `${cost} pts`}
                    </div>
                    <div className={`text-xs ${maxedOut ? 'text-slate-600' : 'text-violet-300'}`}>
                      {purchasesToday === 0 ? '1st use · 2nd: 100 pts' : purchasesToday === 1 ? '2nd use (last)' : 'Sold out today'}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => purchasePowerUp('ATTEMPT_RESET')}
                  disabled={!canAfford}
                  className={`w-full font-bold py-3 rounded-lg transition-all ${
                    canAfford
                      ? 'bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white'
                      : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {maxedOut ? 'Daily Limit Reached' : !canAfford ? 'Not Enough Points' : 'Purchase'}
                </button>
              </div>
            );
          })()}

          {/* Streak Redemption */}
          {(() => {
            const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000;
            const hasLostStreak = !!(userData.streakLostAt && userData.lastKnownStreak);
            const redemptionWindowStart = Number(userData.streakRedemptionOfferStartedAt || 0);
            const elapsed = hasLostStreak
              ? (redemptionWindowStart ? (Date.now() - redemptionWindowStart) : 0)
              : TWENTY_FOUR_HOURS;
            const windowExpired = elapsed >= TWENTY_FOUR_HOURS;
            const hoursLeft = !windowExpired ? Math.floor((TWENTY_FOUR_HOURS - elapsed) / (60 * 60 * 1000)) : 0;
            const minutesLeft = !windowExpired ? Math.floor(((TWENTY_FOUR_HOURS - elapsed) % (60 * 60 * 1000)) / (60 * 1000)) : 0;

            const redemptionInfo = getStreakRedemptionInfo(userData);
            const monthlyLimitHit = !redemptionInfo.allowed;
            const isAvailable = hasLostStreak && !windowExpired && !monthlyLimitHit;
            const { cost, isQuickRepeat, recentCount } = redemptionInfo.allowed
              ? redemptionInfo
              : { cost: 0, isQuickRepeat: false, recentCount: 2 };
            const canAfford = isAvailable && userData.totalPoints >= cost;

            const daysUntilUnlock = monthlyLimitHit
              ? Math.ceil((redemptionInfo.unlocksAt - Date.now()) / (24 * 60 * 60 * 1000))
              : 0;

            return (
              <div className={`bg-gradient-to-br ${isAvailable ? 'from-red-900/40 to-orange-900/40 border-red-600/50' : 'from-slate-900/40 to-slate-800/40 border-slate-700/50'} rounded-xl p-6 border-2 ${!isAvailable ? 'opacity-60' : ''}`}>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <Flame size={28} className={isAvailable ? 'text-red-400' : 'text-slate-500'} />
                    <div>
                      <h3 className={`text-xl font-bold ${isAvailable ? 'text-red-300' : 'text-slate-400'}`}>Streak Redemption</h3>
                      <p className={`text-sm ${isAvailable ? 'text-red-200' : 'text-slate-500'}`}>
                        {hasLostStreak ? `Restore your ${userData.lastKnownStreak}-day streak` : 'Available when streak is lost'}
                      </p>
                      {isAvailable && (
                        <p className="text-green-400 text-xs mt-1 font-semibold">⏰ {hoursLeft}h {minutesLeft}m remaining</p>
                      )}
                      {isAvailable && isQuickRepeat && (
                        <p className="text-amber-400 text-xs mt-1 font-semibold">⚠️ Repeat within 8 days — costs ½ of your points</p>
                      )}
                      {hasLostStreak && windowExpired && (
                        <p className="text-red-400 text-xs mt-1 font-semibold">❌ 24hr window expired</p>
                      )}
                      {monthlyLimitHit && (
                        <p className="text-red-400 text-xs mt-1 font-semibold">🚫 Monthly limit (2/2) — resets in ~{daysUntilUnlock}d</p>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`font-bold text-lg ${isAvailable ? 'text-amber-400' : 'text-slate-500'}`}>
                      {isAvailable ? `${cost.toLocaleString()} pts` : '—'}
                    </div>
                    <div className={`text-xs ${isAvailable ? 'text-red-300' : 'text-slate-500'}`}>
                      {isAvailable
                        ? (isQuickRepeat ? '½ of your points' : '⅓ of your points')
                        : `${recentCount}/2 used this month`}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => purchasePowerUp('STREAK_REDEMPTION')}
                  disabled={!canAfford}
                  className={`w-full font-bold py-3 rounded-lg transition-all ${
                    canAfford
                      ? 'bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white'
                      : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {monthlyLimitHit
                    ? 'Monthly Limit Reached'
                    : !hasLostStreak
                    ? 'No Lost Streak'
                    : windowExpired
                    ? 'Window Expired'
                    : !canAfford
                    ? 'Not Enough Points'
                    : `Redeem for ${cost.toLocaleString()} pts`}
                </button>
              </div>
            );
          })()}
        </div>

        {/* Permanent Unlockables Section */}
        <div className="bg-gradient-to-br from-slate-900/60 to-slate-800/60 rounded-2xl p-6 border-2 border-amber-500/50 mt-6">
          <div className="flex items-center gap-3 mb-4">
            <BookOpen size={28} className="text-amber-400" />
            <h2 className="text-2xl font-bold text-amber-300">Ancient Manuscripts</h2>
          </div>
          <p className="text-slate-300 text-sm mb-4">
            Unlock access to ancient biblical manuscripts for scholarly study
          </p>

          <div className="space-y-4">
            {/* Septuagint (LXX) */}
            <div className={`bg-gradient-to-br from-purple-900/30 to-indigo-900/30 rounded-xl p-4 border-2 ${
              !userData.unlockables?.lxx
                ? 'border-amber-500 animate-shimmer-border'
                : 'border-purple-600/30'
            }`}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-purple-300">Septuagint (LXX)</h3>
                    {!userData.unlockables?.lxx && <Lock size={14} className="text-amber-400" />}
                  </div>
                  <p className="text-purple-200 text-sm mt-1">Ancient Greek Old Testament (285-132 BC)</p>
                </div>
              </div>
              {userData.unlockables?.lxx ? (
                <div className="bg-purple-600/20 text-purple-300 font-semibold py-2 px-4 rounded-lg text-center">
                  ✓ Unlocked
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-slate-400 text-xs mb-2">Choose payment option:</p>
                  {MANUSCRIPT_PRICING.lxx.options.map((option, idx) => {
                    const canAfford = (userData.totalPoints || 0) >= option.points && (userData.talents || 0) >= option.talents;
                    return (
                      <button
                        key={idx}
                        onClick={() => handleManuscriptPurchase('lxx', option)}
                        disabled={!canAfford}
                        className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold py-2 px-4 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Masoretic (WLC) */}
            <div className={`bg-gradient-to-br from-amber-900/30 to-orange-900/30 rounded-xl p-4 border-2 ${
              !userData.unlockables?.masoretic
                ? 'border-amber-500 animate-shimmer-border'
                : 'border-amber-600/30'
            }`}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-amber-300">Masoretic Text (WLC)</h3>
                    {!userData.unlockables?.masoretic && <Lock size={14} className="text-amber-400" />}
                  </div>
                  <p className="text-amber-200 text-sm mt-1">Westminster Leningrad Codex (1008 AD)</p>
                </div>
              </div>
              {userData.unlockables?.masoretic ? (
                <div className="bg-amber-600/20 text-amber-300 font-semibold py-2 px-4 rounded-lg text-center">
                  ✓ Unlocked
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-slate-400 text-xs mb-2">Choose payment option:</p>
                  {MANUSCRIPT_PRICING.masoretic.options.map((option, idx) => {
                    const canAfford = (userData.totalPoints || 0) >= option.points && (userData.talents || 0) >= option.talents;
                    return (
                      <button
                        key={idx}
                        onClick={() => handleManuscriptPurchase('masoretic', option)}
                        disabled={!canAfford}
                        className="w-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold py-2 px-4 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Codex Sinaiticus */}
            <div className={`bg-gradient-to-br from-blue-900/30 to-cyan-900/30 rounded-xl p-4 border-2 ${
              !userData.unlockables?.sinaiticus
                ? 'border-amber-500 animate-shimmer-border'
                : 'border-blue-600/30'
            }`}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-blue-300">Codex Sinaiticus</h3>
                    {!userData.unlockables?.sinaiticus && <Lock size={14} className="text-amber-400" />}
                  </div>
                  <p className="text-blue-200 text-sm mt-1">4th Century Greek Bible (330-360 AD)</p>
                </div>
              </div>
              {userData.unlockables?.sinaiticus ? (
                <div className="bg-blue-600/20 text-blue-300 font-semibold py-2 px-4 rounded-lg text-center">
                  ✓ Unlocked
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-slate-400 text-xs mb-2">Choose payment option:</p>
                  {MANUSCRIPT_PRICING.sinaiticus.options.map((option, idx) => {
                    const canAfford = (userData.totalPoints || 0) >= option.points && (userData.talents || 0) >= option.talents;
                    return (
                      <button
                        key={idx}
                        onClick={() => handleManuscriptPurchase('sinaiticus', option)}
                        disabled={!canAfford}
                        className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold py-2 px-4 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Targum Jonathan - Aramaic Prophets */}
            <div className={`bg-gradient-to-br from-cyan-900/30 to-teal-900/30 rounded-xl p-4 border-2 ${
              !userData.unlockables?.targumJonathan && userData.totalPoints >= 6000
                ? 'border-amber-500 animate-shimmer-border'
                : 'border-cyan-600/30'
            }`}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-cyan-300">Targum Jonathan</h3>
                    {!userData.unlockables?.targumJonathan && <Lock size={14} className="text-amber-400" />}
                  </div>
                  <p className="text-cyan-200 text-sm mt-1">Aramaic Prophets Translation (Nevi&apos;im)</p>
                </div>
                <div className="text-amber-400 font-bold text-lg">6000 pts</div>
              </div>
              {userData.unlockables?.targumJonathan ? (
                <div className="space-y-2">
                  <button
                    onClick={() => setCurrentView('targum-jonathan-reader')}
                    className="w-full bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white font-bold py-2 rounded-lg transition-all flex items-center justify-center gap-2"
                  >
                    <BookOpen size={18} />
                    Read in App
                  </button>
                  <a
                    href={`${process.env.PUBLIC_URL}/The-Targum-of-Jonathan-Ben-Uzziel.pdf`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-center text-cyan-200 hover:text-cyan-100 underline text-sm py-1"
                  >
                    View PDF
                  </a>
                </div>
              ) : (
                <button
                  onClick={() => {
                    if (userData.totalPoints >= 6000) {
                      if (window.confirm('Unlock Targum Jonathan (Aramaic Prophets) for 6000 points?')) {
                        playChaChing();
                        if (currentUser?.uid) {
                          purchaseUnlockable(currentUser.uid, 'targumJonathan', 6000).then(result => {
                            if (result.success && result.validatedData) {
                              setUserData(prev => ({
                                ...prev,
                                totalPoints: result.validatedData.totalPoints,
                                unlockables: result.validatedData.unlockables,
                                purchaseHistory: [...(prev.purchaseHistory || []), recordLocalPurchase('targumJonathan', 6000, 'unlockable')]
                              }));
                              showToast(' Targum Jonathan unlocked!', 'success');
                            } else {
                              showToast(result.error || 'Failed to unlock', 'error');
                            }
                          });
                        }
                      }
                    } else {
                      showToast('Need 6000 points to unlock Targum Jonathan', 'error');
                    }
                  }}
                  disabled={userData.totalPoints < 6000}
                  className="w-full bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white font-bold py-2 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Purchase
                </button>
              )}
            </div>

            {/* Targum Onkelos - Aramaic Torah (Second file) */}
            <div className={`bg-gradient-to-br from-teal-900/30 to-emerald-900/30 rounded-xl p-4 border-2 ${
              !userData.unlockables?.targumOnkelos && userData.totalPoints >= 6000
                ? 'border-amber-500 animate-shimmer-border'
                : 'border-teal-600/30'
            }`}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-teal-300">Targum Onkelos</h3>
                    {!userData.unlockables?.targumOnkelos && <Lock size={14} className="text-amber-400" />}
                  </div>
                  <p className="text-teal-200 text-sm mt-1">Aramaic Torah Translation (Pentateuch)</p>
                </div>
                <div className="text-amber-400 font-bold text-lg">6000 pts</div>
              </div>
              {userData.unlockables?.targumOnkelos ? (
                <div className="space-y-2">
                  <button
                    onClick={() => setCurrentView('targum-onkelos-reader')}
                    className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-bold py-2 rounded-lg transition-all flex items-center justify-center gap-2"
                  >
                    <BookOpen size={18} />
                    Read in App
                  </button>
                  <a
                    href={`${process.env.PUBLIC_URL}/targumjonathant00churgoog.pdf`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-center text-teal-200 hover:text-teal-100 underline text-sm py-1"
                  >
                    View PDF
                  </a>
                </div>
              ) : (
                <button
                  onClick={() => {
                    if (userData.totalPoints >= 6000) {
                      if (window.confirm('Unlock Targum Onkelos (Aramaic Torah) for 6000 points?')) {
                        playChaChing();
                        if (currentUser?.uid) {
                          purchaseUnlockable(currentUser.uid, 'targumOnkelos', 6000).then(result => {
                            if (result.success && result.validatedData) {
                              setUserData(prev => ({
                                ...prev,
                                totalPoints: result.validatedData.totalPoints,
                                unlockables: result.validatedData.unlockables,
                                purchaseHistory: [...(prev.purchaseHistory || []), recordLocalPurchase('targumOnkelos', 6000, 'unlockable')]
                              }));
                              showToast(' Targum Onkelos unlocked!', 'success');
                            } else {
                              showToast(result.error || 'Failed to unlock', 'error');
                            }
                          });
                        }
                      }
                    } else {
                      showToast('Need 6000 points to unlock Targum Onkelos', 'error');
                    }
                  }}
                  disabled={userData.totalPoints < 6000}
                  className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-bold py-2 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Purchase
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Translation Upgrades */}
        <div className="bg-gradient-to-br from-slate-900/60 to-slate-800/60 rounded-2xl p-6 border-2 border-emerald-500/40 mt-6">
          <div className="flex items-center gap-3 mb-4">
            <BookOpen size={28} className="text-emerald-400" />
            <h2 className="text-2xl font-bold text-emerald-300">Translation Upgrades</h2>
          </div>
          <p className="text-slate-300 text-sm mb-4">
            Unlock study-friendly translations with inline Strong&apos;s numbers
          </p>

          <div className={`bg-gradient-to-br from-emerald-900/30 to-cyan-900/30 rounded-xl p-4 border-2 ${
            !userData.unlockables?.kjvStrongs && userData.totalPoints >= 1000
              ? 'border-amber-500 animate-shimmer-border'
              : 'border-emerald-600/30'
          }`}>
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-emerald-300">KJV w/ Strong&apos;s</h3>
                  {!userData.unlockables?.kjvStrongs && <Lock size={14} className="text-amber-400" />}
                </div>
                <p className="text-emerald-200 text-sm mt-1">Interlinear KJV with inline Strong&apos;s numbers</p>
              </div>
              <div className="text-amber-400 font-bold text-lg">1000 pts</div>
            </div>
            {userData.unlockables?.kjvStrongs ? (
              <div className="space-y-2">
                <div className="bg-emerald-600/20 text-emerald-200 font-semibold py-2 px-4 rounded-lg text-center">
                   Unlocked - Available in Bible Reader
                </div>
                <div className="bg-slate-700/50 rounded-lg p-3 border border-slate-600">
                  <p className="text-xs text-slate-300 mb-2">
                    <strong>Advanced:</strong> Download SWORD Bible module for use with external apps
                  </p>
                  <a
                    href={`${process.env.PUBLIC_URL}/KJV Strong`}
                    download
                    className="block text-center bg-slate-600 hover:bg-slate-500 text-white text-sm font-semibold py-2 px-3 rounded transition-all"
                  >
                    Download SWORD Module
                  </a>
                </div>
              </div>
            ) : (
              <button
                onClick={() => {
                  if (userData.totalPoints >= 1000) {
                    if (window.confirm("Unlock KJV w/ Strong's interlinear for 1000 points?")) {
                      playChaChing();
                      if (currentUser?.uid) {
                        purchaseUnlockable(currentUser.uid, 'kjvStrongs', 1000).then(result => {
                          if (result.success && result.validatedData) {
                            setUserData(prev => ({
                              ...prev,
                              totalPoints: result.validatedData.totalPoints,
                              unlockables: result.validatedData.unlockables,
                              purchaseHistory: [...(prev.purchaseHistory || []), recordLocalPurchase('kjvStrongs', 1000, 'unlockable')]
                            }));
                            showToast("KJV w/ Strong's unlocked!", 'success');
                          } else {
                            showToast(result.error || 'Failed to unlock', 'error');
                          }
                        }).catch(err => showToast(err.message || 'Failed to unlock', 'error'));
                      }
                    }
                  } else {
                    showToast("Need 1000 points to unlock KJV w/ Strong's", 'error');
                  }
                }}
                disabled={userData.totalPoints < 1000}
                className="w-full bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-bold py-2 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Purchase
              </button>
            )}
          </div>
        </div>

        <button
          onClick={() => setCurrentView('home')}
          className="w-full bg-slate-600 hover:bg-slate-500 text-white font-bold py-3 rounded-xl transition-all mt-6"
        >
          Back to Home
        </button>
      </div>
    );
  };

  const SmithDictionaryView = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [entries, setEntries] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [resultsToShow, setResultsToShow] = useState(50);

    const normalizeKey = useCallback((text) => (text || '').toString().toLowerCase().replace(/[^a-z]/g, ''), []);

    const loadSmithDictionary = useCallback(async () => {
      setLoading(true);
      setError(null);
      try {
        const base = process.env.PUBLIC_URL || '';
        const res = await fetch(`${base}/dictionaries/smiths.json`, { cache: 'no-cache' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const raw = await res.json();
        const mapped = Object.keys(raw || {}).map(key => {
          const entry = raw[key] || {};
          const term = entry.headword || key;
          const def = entry.def || entry.definition || '';
          const normalized = normalizeKey(term);
          return {
            key,
            term,
            def,
            pos: entry.pos || null,
            normalized,
            lower: (term || '').toLowerCase(),
            defLower: (def || '').toLowerCase()
          };
        }).filter(e => e.term && e.def);

        mapped.sort((a, b) => a.normalized.localeCompare(b.normalized) || a.term.localeCompare(b.term));
        setEntries(mapped);
      } catch (err) {
        setError(err.message || 'Failed to load Smith\'s Bible Dictionary');
      } finally {
        setLoading(false);
      }
    }, [normalizeKey]);

    useEffect(() => {
      loadSmithDictionary();
    }, [loadSmithDictionary]);

    useEffect(() => {
      // Reset pagination whenever the query changes
      setResultsToShow(50);
    }, [searchTerm]);

    const filteredEntries = useMemo(() => {
      if (!searchTerm) return entries;
      const query = searchTerm.toLowerCase();
      const normalizedQuery = normalizeKey(searchTerm);
      return entries.filter(entry => {
        if (entry.lower.startsWith(query) || (normalizedQuery && entry.normalized.startsWith(normalizedQuery))) return true;
        if (entry.lower.includes(query) || (normalizedQuery && entry.normalized.includes(normalizedQuery))) return true;
        return entry.defLower.includes(query);
      });
    }, [entries, searchTerm, normalizeKey]);

    const visibleEntries = useMemo(
      () => filteredEntries.slice(0, resultsToShow),
      [filteredEntries, resultsToShow]
    );

    return (
      <div className="space-y-6">
        <div className="bg-gradient-to-br from-blue-900/40 to-cyan-900/40 rounded-2xl p-6 border-2 border-blue-600/50">
          <div className="flex items-center gap-3 mb-2">
            <BookOpen size={32} className="text-blue-400" />
            <h2 className="text-2xl font-bold text-blue-200">Smith's Bible Dictionary</h2>
          </div>
          <p className="text-blue-300 text-sm mb-4">
            Comprehensive reference for biblical terms, people, and places. Search the full Smith's catalog.
          </p>

          {/* Search Bar */}
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search dictionary entries..."
            className="w-full px-4 py-3 rounded-lg bg-slate-800 text-white border border-blue-600/30 focus:border-blue-500 focus:outline-none"
          />
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 mt-3">
            <span className="bg-blue-500/10 border border-blue-500/30 px-3 py-1 rounded-full">
              {loading ? 'Loading entries...' : `Loaded ${entries.length.toLocaleString()} entries`}
            </span>
            {searchTerm && (
              <span className="bg-cyan-500/10 border border-cyan-500/30 px-3 py-1 rounded-full">
                {filteredEntries.length} match{filteredEntries.length === 1 ? '' : 'es'}
              </span>
            )}
            {error && (
              <button
                onClick={loadSmithDictionary}
                className="bg-red-500/10 border border-red-500/40 px-3 py-1 rounded-full text-red-200 hover:bg-red-500/20 transition-all"
              >
                Reload dictionary
              </button>
            )}
          </div>
        </div>

        {/* Dictionary Entries */}
        <div className="space-y-3">
          {loading && entries.length === 0 && (
            <div className="text-slate-400 text-center py-10">Loading Smith's Bible Dictionary...</div>
          )}

          {!loading && filteredEntries.length === 0 && (
            <div className="text-center text-slate-400 py-8">
              No entries found for "{searchTerm || 'your query'}"
            </div>
          )}

          {visibleEntries.length > 0 && (
            visibleEntries.map((entry, idx) => (
              <div
                key={idx}
                className="bg-slate-800/50 rounded-xl p-5 border border-slate-600 hover:border-blue-500/50 transition-all"
              >
                <h3 className="text-xl font-bold text-blue-300 mb-1">{entry.term}</h3>
                {entry.pos && <p className="text-xs uppercase tracking-wide text-blue-200 mb-2">{entry.pos}</p>}
                <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">{entry.def}</p>
              </div>
            ))
          )}
        </div>

        {filteredEntries.length > visibleEntries.length && (
          <button
            onClick={() => setResultsToShow(prev => Math.min(prev + 50, filteredEntries.length))}
            className="w-full bg-slate-700 hover:bg-slate-600 text-white font-semibold py-3 rounded-xl transition-all"
          >
            Load {Math.min(50, filteredEntries.length - visibleEntries.length)} more results
          </button>
        )}

        <button
          onClick={() => setCurrentView('home')}
          className="w-full bg-slate-600 hover:bg-slate-500 text-white font-bold py-3 rounded-xl transition-all"
        >
          Back to Home
        </button>
      </div>
    );
  };

  // Learning Plans View - Shows custom user learning plans
  const LearningPlansView = () => {
    return (
      <div className="space-y-6">
        <div className="text-center mb-6">
          <GraduationCap className="mx-auto text-indigo-400 mb-2" size={48} />
          <h2 className="text-2xl font-bold text-indigo-400">Learning Plans</h2>
          <p className="text-slate-300">Create and manage your personalized Bible study learning plans</p>
        </div>

        {/* Learning Plan Component */}
        <LearningPlan
          userData={userData}
          onUpdatePlan={(plans) => {
            // Handle plan updates
            console.log('Learning plans updated:', plans);
          }}
        />
      </div>
    );
  };

  // Bible Study Plans View - Shows all 3 Bible study plan sections
  const BibleStudyPlansView = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const displayedPlans = searchTerm
      ? bibleStudyPlans.filter(plan =>
          plan.topic.toLowerCase().includes(searchTerm.toLowerCase()) ||
          plan.theme.toLowerCase().includes(searchTerm.toLowerCase())
        )
      : bibleStudyPlans;

    return (
      <div className="space-y-6">
        <div className="text-center mb-6">
          <BookOpen className="mx-auto text-green-400 mb-2" size={48} />
          <h2 className="text-2xl font-bold text-green-400">Bible Study Plans</h2>
          <p className="text-slate-300">Structured Bible study plans from 1 day to 10+ days</p>
        </div>

        {/* Mini Bible Study Plans */}
        <div className="bg-gradient-to-br from-green-900/40 to-emerald-900/40 rounded-xl p-6 border border-green-700/50">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-green-300 flex items-center gap-2">
              <BookOpen size={24} />
              Mini Bible Study Plans
            </h3>
            <span className="text-green-400 font-bold text-sm">{bibleStudyPlans.length} Plans</span>
          </div>
          <p className="text-slate-300 text-sm mb-4">
            Explore {bibleStudyPlans.length} topical mini Bible study plans with scripture readings, reflection questions, and prayers.
          </p>

          {/* Search and filter */}
          <div className="mb-4">
            <input
              type="text"
              value={searchTerm}
              placeholder="Search topics (e.g., Faith, Prayer, Love...)"
              className="w-full px-4 py-3 rounded-lg bg-slate-800 text-white border border-slate-600 focus:border-green-500 focus:outline-none"
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Plans Grid */}
          <div className="grid grid-cols-2 gap-3 max-h-96 overflow-y-auto">
            {displayedPlans.map(plan => {
              const planProgress = userData.studyPlanProgress?.[plan.id];
              const isCompleted = planProgress?.completed;
              const isInProgress = planProgress?.started && !planProgress?.completed;

              return (
                <button
                  key={plan.id}
                  onClick={() => {
                    setPlanVerseTexts([]);
                    setPlanVerseError('');
                    setPlanVerseLoading(true);
                    setSelectedPlan(plan);
                    setShowPlanDetail(true);
                    setCurrentDayIndex(0);

                    // Mark as started if not already
                    if (!planProgress?.started) {
                      setUserData(prev => ({
                        ...prev,
                        studyPlanProgress: {
                          ...prev.studyPlanProgress,
                          [plan.id]: {
                            started: Date.now(),
                            completed: null
                          }
                        }
                      }));
                    }
                  }}
                  className={`bg-slate-700/50 hover:bg-slate-600/50 border ${
                    isCompleted
                      ? 'border-emerald-500/50 hover:border-emerald-400'
                      : isInProgress
                      ? 'border-amber-500/50 hover:border-amber-400'
                      : 'border-green-600/30 hover:border-green-500'
                  } rounded-lg p-3 text-left transition-all relative`}
                >
                  {isCompleted && (
                    <div className="absolute top-2 right-2">
                      <CheckCircle size={16} className="text-emerald-400" />
                    </div>
                  )}
                  {isInProgress && !isCompleted && (
                    <div className="absolute top-2 right-2 flex items-center gap-1">
                      <Clock size={14} className="text-amber-400" />
                    </div>
                  )}
                  <div className="text-green-400 font-bold text-sm mb-1 pr-6">{plan.topic}</div>
                  <div className="text-slate-400 text-xs line-clamp-2">{plan.theme}</div>
                  {isCompleted && (
                    <div className="mt-2 text-xs text-emerald-400 font-semibold"> Completed</div>
                  )}
                  {isInProgress && !isCompleted && (
                    <div className="mt-2 text-xs text-amber-400 font-semibold">⏱ In Progress</div>
                  )}
                </button>
              );
            })}
          </div>

          {displayedPlans.length > 20 && (
            <div className="text-center text-slate-400 text-sm mt-3">
              +{displayedPlans.length - 20} more plans available
            </div>
          )}
        </div>

        {/* Bible Study Plans (3-5 day plans) */}
        <BibleStudyPlansSection
          folder="short"
          title="Bible Study Plans"
          description="Focused 3-5 day Bible study plans for deeper topical exploration"
          userData={userData}
          setUserData={setUserData}
        />

        {/* Comprehensive Bible Plans (7-10 day plans) */}
        <BibleStudyPlansSection
          folder="comprehensive"
          title="Comprehensive Bible Plans"
          description="In-depth 7-10 day Bible study plans for thorough biblical exploration"
          userData={userData}
          setUserData={setUserData}
          colorScheme="red"
        />
      </div>
    );
  };

  const CalendarView = () => {
    return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <Calendar className="mx-auto text-amber-400 mb-2" size={48} />
        <h2 className="text-2xl font-bold text-amber-400">Activity Calendar</h2>
        <p className="text-slate-300">Track your progress and biblical dates</p>
      </div>

      {/* Dual Calendar Display */}
      <DualCalendarDisplay
        showHebrewCalendar={true}
        onRomanDateClick={() => setShowActivityCalendar(true)}
        onHebrewDateClick={() => setShowHebrewCalendar(true)}
        className="space-y-3"
      />

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-4 mt-6">
        <div className="bg-slate-700/50 rounded-xl p-4 border border-slate-600">
          <div className="flex items-center gap-2">
            {(() => {
              const currentStreak = userData.currentStreak || 0;

              return currentStreak > 0 ? (
                <>
                  <Flame className="text-orange-500" size={24} />
                  <span className="text-amber-400 text-3xl font-bold">{currentStreak}</span>
                </>
              ) : (
                <>
                  <span className="shivering-ice text-3xl">🧊</span>
                  <span className="text-cyan-400 text-3xl font-bold">0</span>
                </>
              );
            })()}
          </div>
          <div className="text-slate-300 text-sm">Day Streak</div>
        </div>
        <div className="bg-slate-700/50 rounded-xl p-4 border border-slate-600">
          <div className="text-amber-400 text-3xl font-bold">{userData.quizzesCompleted}</div>
          <div className="text-slate-300 text-sm">Total Quizzes</div>
        </div>
      </div>

      {/* Information Cards */}
      <div className="bg-gradient-to-br from-blue-900/40 to-purple-900/40 rounded-xl p-6 border border-blue-700/50">
        <h3 className="text-lg font-bold text-blue-300 mb-3">Hebrew Calendar</h3>
        <p className="text-slate-300 text-sm mb-3">
          Track biblical feast days and Hebrew dates alongside the Gregorian calendar.
        </p>
        <button
          onClick={() => setShowHebrewCalendar(true)}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-all"
        >
          View Hebrew Calendar
        </button>
      </div>

      <div className="bg-gradient-to-br from-amber-900/40 to-orange-900/40 rounded-xl p-6 border border-amber-700/50">
        <h3 className="text-lg font-bold text-amber-300 mb-3">Activity Tracking</h3>
        <p className="text-slate-300 text-sm mb-3">
          See your quiz activity throughout the month and maintain your streak.
        </p>
        <button
          onClick={() => setShowActivityCalendar(true)}
          className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-3 px-4 rounded-lg transition-all"
        >
          View Activity Calendar
        </button>
      </div>
    </div>
    );
  };

  const SettingsView = () => {
    const soundSettings = userData.soundSettings || { enabled: true, volume: 0.5, musicEnabled: true, musicVolume: 0.3 };
    const [editingUsername, setEditingUsername] = useState(false);
    const [newUsername, setNewUsername] = useState(userData.name || '');

    const updateSoundSettings = (updates) => {
      setUserData({
        ...userData,
        soundSettings: {
          ...soundSettings,
          ...updates
        }
      });
    };

    const handleUsernameChange = () => {
      if (!newUsername.trim()) {
        showToast('Username cannot be empty!', 'error');
        return;
      }

      const trimmedUsername = newUsername.trim();
      const changeCount = userData.usernameChangeCount || 0;
      const USERNAME_CHANGE_COST = 150;

      // Check if this is not the first change and user has enough points
      if (changeCount > 0 && userData.totalPoints < USERNAME_CHANGE_COST) {
        showToast(`Not enough points! Username change costs ${USERNAME_CHANGE_COST} points.\n\nCurrent balance: ${userData.totalPoints} points`, 'error');
        return;
      }

      // Deduct points if not first change
      const pointsToDeduct = changeCount > 0 ? USERNAME_CHANGE_COST : 0;
      const newPoints = userData.totalPoints - pointsToDeduct;

      const updates = {
        name: trimmedUsername,
        usernameChangeCount: changeCount + 1
      };

      if (pointsToDeduct > 0) {
        updates.totalPoints = newPoints;
      }

      setUserData({
        ...userData,
        ...updates
      });

      // Save to Firebase
      if (currentUser?.uid) {
        updateUserProgress(currentUser.uid, updates)
          .then(() => {
            if (pointsToDeduct > 0) {
              showToast(`✅ Username updated to "${trimmedUsername}"!\n\n-${pointsToDeduct} points\nNew balance: ${newPoints} points`, 'success');
            } else {
              showToast(`✅ Username updated to "${trimmedUsername}"!\n\n(First change is free! Future changes cost ${USERNAME_CHANGE_COST} points)`, 'success');
            }
            setEditingUsername(false);
          })
          .catch((err) => {
            console.error('Error updating username:', err);
            showToast('Failed to update username', 'error');
          });
      } else {
        if (pointsToDeduct > 0) {
          showToast(`✅ Username updated to "${trimmedUsername}"!\n\n-${pointsToDeduct} points\nNew balance: ${newPoints} points`, 'success');
        } else {
          showToast(`✅ Username updated to "${trimmedUsername}"!\n\n(First change is free! Future changes cost ${USERNAME_CHANGE_COST} points)`, 'success');
        }
        setEditingUsername(false);
      }
    };

    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-amber-400" data-tutorial="settings">Settings</h2>

        {/* Sound Settings */}
        <div className="bg-slate-700/50 rounded-xl p-4 border border-slate-600">
          <h3 className="text-white font-bold mb-4 flex items-center gap-2">
            <span className="text-xl"></span>
            Sound Settings
          </h3>

          {/* Enable Sound Effects */}
          <div className="mb-4">
            <label className="flex items-center justify-between mb-2">
              <span className="text-white font-semibold">Sound Effects</span>
              <input
                type="checkbox"
                checked={soundSettings.enabled}
                onChange={(e) => updateSoundSettings({ enabled: e.target.checked })}
                className="w-6 h-6 rounded bg-slate-800 border-slate-600 text-amber-500 focus:ring-amber-500"
              />
            </label>
            <p className="text-slate-400 text-xs">Play sounds for correct/incorrect answers</p>
          </div>

          {/* Sound Effects Volume */}
          {soundSettings.enabled && (
            <div className="mb-4">
              <label className="block text-white font-semibold mb-2">
                Sound Effects Volume: {Math.round(soundSettings.volume * 100)}%
              </label>
              <input
                type="range"
                min="0"
                max="100"
                value={soundSettings.volume * 100}
                onChange={(e) => updateSoundSettings({ volume: parseInt(e.target.value) / 100 })}
                className="w-full h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
            </div>
          )}

          {/* Enable Background Music */}
          <div className="mb-4">
            <label className="flex items-center justify-between mb-2">
              <span className="text-white font-semibold">Background Music</span>
              <input
                type="checkbox"
                checked={soundSettings.musicEnabled}
                onChange={(e) => updateSoundSettings({ musicEnabled: e.target.checked })}
                className="w-6 h-6 rounded bg-slate-800 border-slate-600 text-amber-500 focus:ring-amber-500"
              />
            </label>
            <p className="text-slate-400 text-xs">Play music during Sword Drill Ultimate</p>
          </div>

          {/* Background Music Volume */}
          {soundSettings.musicEnabled && (
            <div>
              <label className="block text-white font-semibold mb-2">
                Music Volume: {Math.round(soundSettings.musicVolume * 100)}%
              </label>
              <input
                type="range"
                min="0"
                max="100"
                value={soundSettings.musicVolume * 100}
                onChange={(e) => updateSoundSettings({ musicVolume: parseInt(e.target.value) / 100 })}
                className="w-full h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
            </div>
          )}
        </div>

        <div className="bg-slate-700/50 rounded-xl p-4 border border-slate-600">
          <label className="block text-white font-bold mb-3">Bible Translation</label>
          <select
            value={normalizeTranslation(userData.selectedTranslation)}
            onChange={(e) => {
              const next = normalizeTranslation(e.target.value);
                setUserData({ ...userData, selectedTranslation: next });
                try { localStorage.setItem(LAST_TRANSLATION_KEY, next); } catch (_) {}
                if (currentUser?.uid) {
                  updateUserProgress(currentUser.uid, { selectedTranslation: next });
                }
            }}
            className="w-full px-4 py-3 rounded-lg bg-slate-800 text-white border border-slate-600 focus:border-amber-500 focus:outline-none"
          >
            <option value="ESV">English Standard Version (ESV)</option>
            <option value="KJV">King James Version (KJV)</option>
            <option value="ASV">American Standard Version (ASV)</option>
            <option value="WEB">World English Bible (WEB)</option>
            <option value="YLT">Young’s Literal Translation (YLT)</option>
          </select>
          <p className="text-slate-400 text-xs mt-2">
            ESV uses the Crossway API for approved features. KJV, ASV, WEB and YLT use the bundled public-domain scripture text.
          </p>

          {/* Translation Style Info */}
          {TRANSLATION_STYLES[userData.selectedTranslation?.toUpperCase()] && (
            <div className="mt-3 p-3 bg-slate-800/50 rounded-lg border border-slate-600/50">
              <div className="text-xs text-amber-400 font-semibold mb-1">
                {TRANSLATION_STYLES[userData.selectedTranslation.toUpperCase()].style}
              </div>
              <div className="text-xs text-slate-400">
                {TRANSLATION_STYLES[userData.selectedTranslation.toUpperCase()].comparable}
              </div>
            </div>
          )}
        </div>

        {/* Simplified mode is disabled while Scripture is sourced from Crossway ESV. */}
        <div className="hidden">
          <label className="flex items-center justify-between">
            <div>
              <span className="text-white font-bold">Simplified Mode</span>
              {isSimplificationRecommended(userData.selectedTranslation) && (
                <span className="ml-2 text-xs bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full border border-amber-500/30">
                  Recommended
                </span>
              )}
            </div>
            <input
              type="checkbox"
              checked={userData.simplifiedMode}
              onChange={(e) => setUserData({...userData, simplifiedMode: e.target.checked})}
              className="w-6 h-6 rounded bg-slate-800 border-slate-600 text-amber-500 focus:ring-amber-500"
            />
          </label>
          <p className="text-slate-400 text-sm mt-2">
            Modernize archaic language: "thee/thou"  "you", "hath"  "has", etc.
          </p>
          {userData.selectedTranslation?.toUpperCase() === 'ASV' && userData.simplifiedMode && (
            <p className="text-amber-400 text-xs mt-2 italic">
              Also converts "Jehovah"  "LORD"
            </p>
          )}
        </div>

        <div className="bg-slate-700/50 rounded-xl p-4 border border-slate-600">
          <label className="flex items-center justify-between">
            <span className="text-white font-bold">Include Apocrypha</span>
            <input
              type="checkbox"
              checked={userData.includeApocrypha}
              onChange={(e) => setUserData({...userData, includeApocrypha: e.target.checked})}
              className="w-6 h-6 rounded bg-slate-800 border-slate-600 text-amber-500 focus:ring-amber-500"
            />
          </label>
          <p className="text-slate-400 text-sm mt-2">
            Include verses from the Apocrypha in your training
          </p>
        </div>

        {/* Username Settings */}
        <div className="bg-slate-700/50 rounded-xl p-4 border border-slate-600">
          <h3 className="text-white font-bold mb-3">Username</h3>
          {!editingUsername ? (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-slate-300 text-lg">{userData.name || 'Scholar'}</span>
                <button
                  onClick={() => {
                    setNewUsername(userData.name || '');
                    setEditingUsername(true);
                  }}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-bold py-2 px-4 rounded-lg transition-all"
                >
                  Edit
                </button>
              </div>
              <p className="text-slate-400 text-xs">This name appears on your profile and welcome messages</p>
              {(userData.usernameChangeCount || 0) > 0 && (
                <p className="text-amber-400 text-xs mt-2">
                  💡 Next username change costs 150 points (Changes made: {userData.usernameChangeCount})
                </p>
              )}
            </div>
          ) : (
            <div>
              <input
                type="text"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                placeholder="Enter your username"
                maxLength={20}
                className="w-full px-4 py-3 rounded-lg bg-slate-800 text-white border border-slate-600 focus:border-amber-500 focus:outline-none mb-3"
              />
              <div className="flex gap-2">
                <button
                  onClick={handleUsernameChange}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-lg transition-all"
                >
                  Save {(userData.usernameChangeCount || 0) > 0 ? '(150 pts)' : '(Free)'}
                </button>
                <button
                  onClick={() => {
                    setEditingUsername(false);
                    setNewUsername(userData.name || '');
                  }}
                  className="flex-1 bg-slate-600 hover:bg-slate-700 text-white font-bold py-2 px-4 rounded-lg transition-all"
                >
                  Cancel
                </button>
              </div>
              <p className="text-slate-400 text-xs mt-2">
                Max 20 characters • {(userData.usernameChangeCount || 0) === 0 ? 'First change is FREE!' : 'Cost: 150 points'}
              </p>
            </div>
          )}
        </div>

        {/* Offline Bible Downloads */}
        {false && <BibleDownloadManager />}

       <div className="bg-slate-700/50 rounded-xl p-4 border border-slate-600">
        <h3 className="text-white font-bold mb-2">About</h3>
        <p className="text-slate-400 text-sm">Sword Drill v2.5</p>
        <p className="text-slate-400 text-sm">Gamified Bible Memorization</p>
        <p className="text-slate-400 text-sm mt-2">Cloud-synced with secure authentication</p>
      </div>

      {/* Made by YGamify */}
      <div className="text-center py-4">
        <p className="text-slate-500 text-sm">Made by YGamify</p>
      </div>
    </div>
    );
  };

  const DonateAndSupportView = () => {
    return (
      <div className="space-y-6 pb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-amber-400">Donate & Support</h2>
          <button
            onClick={() => setCurrentView('home')}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <X size={28} />
          </button>
        </div>

        {/* Donation Section */}
        <div className="bg-gradient-to-br from-amber-500/10 to-amber-600/10 border-2 border-amber-500/30 rounded-2xl p-6">
          <div className="text-center mb-4">
            <div className="text-4xl mb-3">🙏</div>
            <h3 className="text-2xl font-bold text-amber-400 mb-2">Support This Ministry</h3>
          </div>

          <div className="bg-slate-800/50 rounded-xl p-4 mb-4">
            <p className="text-slate-200 text-sm leading-relaxed mb-4">
              <span className="font-bold text-amber-400">Fuel the Fire of the Word</span>
            </p>
            <p className="text-slate-300 text-sm leading-relaxed mb-3">
              Every gift given to Sword Drill carries eternal impact. Your donation helps place Bibles into the hands of those seeking the light of God, bring aid to those in need, and keep this app alive for every soul hungry to know His Word.
            </p>
            <p className="text-slate-300 text-sm leading-relaxed mb-3">
              When you give, you're not just supporting an app – you're helping to ignite faith, spread hope, and equip believers with the Sword of the Spirit across the world.
            </p>
            <p className="text-slate-300 text-sm leading-relaxed">
              Together, we stand as torchbearers for the Kingdom – letting His Word cut through darkness and bring life to those who long for it. ⚔️
            </p>
          </div>

          {/* PayPal Donation Button */}
          <a
            href="https://www.paypal.com/paypalme/ychristdonations"
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-bold py-4 px-6 rounded-xl transition-all transform hover:scale-105 text-center shadow-lg mb-3"
          >
            Donate via PayPal
          </a>

          {/* Stripe Donation Button */}
          <button
            onClick={() => {
              const stripePaymentLink = process.env.REACT_APP_STRIPE_PAYMENT_LINK;
              if (stripePaymentLink && !stripePaymentLink.includes('YOUR_PAYMENT_LINK_HERE')) {
                // Open Stripe Payment Link in new tab
                window.open(stripePaymentLink, '_blank', 'noopener,noreferrer');
              } else {
                showToast('⚠️ Stripe Payment Link not configured yet. Please set up your payment link in the .env file.', 'error');
              }
            }}
            className="block w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white font-bold py-4 px-6 rounded-xl transition-all transform hover:scale-105 text-center shadow-lg"
          >
            Donate via Credit Card (Stripe)
          </button>

          <p className="text-center text-slate-400 text-xs mt-3">
            ychristdonations@gmail.com
          </p>
        </div>

        {/* Feedback Section */}
        <div className="bg-gradient-to-br from-blue-500/10 to-indigo-600/10 border-2 border-blue-500/30 rounded-2xl p-6">
          <div className="text-center mb-4">
            <div className="text-4xl mb-3">💬</div>
            <h3 className="text-2xl font-bold text-blue-400 mb-2">We Value Your Feedback!</h3>
          </div>

          <div className="bg-slate-800/50 rounded-xl p-4">
            <p className="text-slate-200 text-sm leading-relaxed mb-4">
              Your ideas and suggestions help us make Sword Drill better for everyone. We're constantly improving and adding new features based on user feedback.
            </p>
            <p className="text-slate-300 text-sm leading-relaxed mb-4">
              If you have feedback or ideas that would make the app better, please email us at:
            </p>
            <a
              href="mailto:support@sworddrill.app"
              className="block w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold py-4 px-6 rounded-xl transition-all transform hover:scale-105 text-center shadow-lg"
            >
              📧 support@sworddrill.app
            </a>
            <p className="text-center text-slate-400 text-xs mt-3">
              We will get back with you ASAP!
            </p>
          </div>
        </div>

        {/* Made by YGamify */}
        <div className="text-center py-4">
          <p className="text-slate-500 text-sm">Made by YGamify</p>
        </div>
      </div>
    );
  };

  const BonusQuizzesView = () => (
    <div className="space-y-6 min-h-[70vh] flex flex-col">
      <div className="flex items-center justify-between mb-2 sm:mb-4 sticky top-0 bg-slate-900/90 backdrop-blur-md z-10 py-3 -mx-4 px-4 sm:static sm:py-0 sm:px-0">
        <h2 className="text-lg sm:text-xl font-bold text-amber-400">Bonus Quizzes</h2>
        <button
          onClick={() => setCurrentView('home')}
          className="text-slate-400 hover:text-white transition-colors"
        >
          <X size={28} />
        </button>
      </div>

      <div className="bg-gradient-to-br from-teal-500/10 to-indigo-500/10 border-2 border-teal-500/30 rounded-2xl p-6">
        <div className="text-center">
          <div className="text-5xl mb-3"></div>
          <h3 className="text-xl font-bold text-teal-400 mb-2">Earn Extra Points!</h3>
          <p className="text-slate-300 text-sm">
            Challenge yourself with these special quizzes and earn bonus points toward your progression!
          </p>
        </div>
      </div>

      <div className="space-y-4 overflow-y-auto -mx-1 px-1 pb-4" style={{ maxHeight: 'calc(100vh - 200px)' }}>
        <button onClick={() => setCurrentView('bible-geoguesser')} className="w-full bg-gradient-to-r from-amber-800 to-teal-800 text-white p-4 rounded-xl border-2 border-amber-500 text-left shadow-lg">
          <div className="font-bold text-lg flex items-center gap-2"><MapPin size={22}/> Bible GeoGuesser <span className="text-xs text-amber-200">NEW</span></div>
          <div className="text-sm text-amber-100">40 biblical locations • Geography trivia • Pin the location • Bonus points</div>
        </button>
        <button
          onClick={() => setCurrentView('challenge-ladders')}
          disabled={loading}
          className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white p-4 rounded-xl border-2 border-amber-400 hover:border-amber-300 transition-all text-left disabled:opacity-50 shadow-lg animate-pulse hover:animate-none"
        >
          <div className="font-bold text-lg flex items-center gap-2">
            <Trophy size={20} />
            🎯 Challenge Ladders
            <span className="text-amber-200 text-sm">⭐ NEW!</span>
          </div>
          <div className="text-amber-50 text-sm font-semibold">Themed ladders  Escalating timers  Earn exclusive badges!</div>
        </button>
        <button
          onClick={() => setCurrentView('spelling-bee')}
          disabled={loading}
          className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white p-4 rounded-xl border-2 border-indigo-400 hover:border-indigo-300 transition-all text-left disabled:opacity-50 shadow-lg"
        >
          <div className="font-bold text-lg">Biblical Anagrams</div>
          <div className="text-indigo-100 text-sm">Unscramble biblical words  Timed  Hints available</div>
        </button>
        <button
          onClick={() => setCurrentView('bible-trivia')}
          disabled={loading}
          className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white p-4 rounded-xl border-2 border-yellow-400 hover:border-yellow-300 transition-all text-left disabled:opacity-50 shadow-lg animate-pulse hover:animate-none"
        >
          <div className="font-bold text-lg flex items-center gap-2">
            <Trophy size={20} />
            Bible Trivia Challenge - BONUS POINTS!
          </div>
          <div className="text-yellow-50 text-sm font-semibold">750+ Questions  3 Levels  Extra Points!</div>
        </button>
        <button
          onClick={() => setCurrentView('biblical-or-nah')}
          disabled={loading}
          className="w-full bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-white p-4 rounded-xl border-2 border-cyan-400 hover:border-cyan-300 transition-all text-left disabled:opacity-50 shadow-lg"
        >
          <div className="font-bold text-lg flex items-center gap-2">
             Biblical or Nah?
            <span className="text-cyan-200 text-sm"> NEW!</span>
          </div>
          <div className="text-cyan-100 text-sm">200+ phrases  Is it really in the Bible?  Test your knowledge!</div>
        </button>
        <button
          onClick={() => setCurrentView('words-of-jesus')}
          disabled={loading}
          className="w-full bg-gradient-to-r from-purple-600 to-teal-600 hover:from-purple-500 hover:to-teal-500 text-white p-4 rounded-xl border-2 border-purple-400 hover:border-purple-300 transition-all text-left disabled:opacity-50 shadow-lg"
        >
          <div className="font-bold text-lg flex items-center gap-2">
            ️ Words of Jesus or Not?
            <span className="text-purple-200 text-sm"> FAST-PACED</span>
          </div>
          <div className="text-purple-100 text-sm">Time-based quiz  30 seconds  Can you identify Jesus' words?</div>
        </button>
        <button
          onClick={() => setCurrentView('word-search')}
          disabled={loading}
          className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white p-4 rounded-xl border-2 border-emerald-400 hover:border-emerald-300 transition-all text-left disabled:opacity-50 shadow-lg"
        >
          <div className="font-bold text-lg flex items-center gap-2">
             Bible Word Search Journey
            <span className="text-emerald-200 text-sm">⭐ 250 PUZZLES</span>
          </div>
          <div className="text-emerald-100 text-sm">Glowing orb checkpoints  Hints with points  Time bonuses  Progress tracking</div>
        </button>
        <button
          onClick={() => setCurrentView('storyline-quiz')}
          disabled={loading}
          className="w-full bg-gradient-to-r from-purple-500 to-teal-500 hover:from-purple-600 hover:to-teal-600 text-white p-4 rounded-xl border-2 border-purple-400 hover:border-purple-300 transition-all text-left disabled:opacity-50 shadow-lg"
        >
          <div className="font-bold text-lg flex items-center gap-2">
             Storyline Quiz
            <span className="text-purple-200 text-sm"> NEW!</span>
          </div>
          <div className="text-purple-100 text-sm">Put biblical events in order  Chronological challenges  Gospels included  Timed</div>
        </button>
        <button
          onClick={() => setCurrentView('crossword')}
          disabled={loading}
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white p-4 rounded-xl border-2 border-blue-400 hover:border-blue-300 transition-all text-left disabled:opacity-50 shadow-lg"
        >
          <div className="font-bold text-lg flex items-center gap-2">
            📊 Biblical Crosswords
            <span className="text-blue-200 text-sm">⭐ 400 PUZZLES</span>
          </div>
          <div className="text-blue-100 text-sm">4 difficulty levels • Progressive unlocking • Earn points per puzzle</div>
        </button>
      </div>
    </div>
  );


  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900 p-4">
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@700;900&display=swap');

          .sword-drill-title {
            font-family: 'Cinzel', serif;
            font-weight: 900;
            letter-spacing: 4px;
            text-transform: uppercase;
            position: relative;
            display: inline-block;
            background: linear-gradient(180deg, #FCD34D 0%, #F59E0B 50%, #D97706 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            filter: drop-shadow(0 0 10px rgba(251, 191, 36, 0.3)) drop-shadow(2px 2px 3px rgba(0, 0, 0, 0.8));
          }

        `}</style>
        <div className="bg-slate-700 rounded-2xl p-8 max-w-md w-full shadow-2xl border border-amber-500/20">
          <div className="text-center mb-8">
            <div className="text-6xl mb-4">️</div>
            <div className="mb-2">
              <h1 className="text-5xl font-bold sword-drill-title">
                Sword Drill
              </h1>
            </div>
            <p className="text-amber-200">Gamified Bible Memorization</p>
          </div>
          
          <form onSubmit={isSignUp ? handleSignUp : handleSignIn} className="space-y-4">
            {isSignUp && (
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-lg bg-slate-800 text-white border border-slate-600 focus:border-amber-500 focus:outline-none"
              />
            )}
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-lg bg-slate-800 text-white border border-slate-600 focus:border-amber-500 focus:outline-none"
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full px-4 py-3 rounded-lg bg-slate-800 text-white border border-slate-600 focus:border-amber-500 focus:outline-none"
            />
            
            {error && (
              <div className="bg-red-500/10 border border-red-500 rounded-lg p-3 text-red-400 text-sm">
                {error}
              </div>
            )}
            
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-amber-500 to-amber-600 text-slate-900 font-bold py-3 rounded-lg hover:from-amber-600 hover:to-amber-700 transition-all disabled:opacity-50"
            >
              {loading ? 'Loading...' : (isSignUp ? 'Create Account' : 'Sign In')}
            </button>

            {!isSignUp && (
              <div className="flex items-center gap-3">
                <div className="h-px bg-slate-600 flex-1" />
                <span className="text-slate-400 text-xs uppercase tracking-wide">or</span>
                <div className="h-px bg-slate-600 flex-1" />
              </div>
            )}

            {!isSignUp && (
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full bg-slate-800 text-white font-semibold py-3 rounded-lg border border-slate-600 hover:border-amber-400 hover:text-amber-200 transition-all disabled:opacity-50"
              >
                Continue with Google
              </button>
            )}
            
            <button
              type="button"
              onClick={() => {
                setIsSignUp(!isSignUp);
                setError('');
              }}
              className="w-full bg-slate-600 text-white font-bold py-3 rounded-lg hover:bg-slate-500 transition-all"
            >
              {isSignUp ? 'Already have an account? Sign In' : 'Need an account? Sign Up'}
            </button>
          </form>

          {!isSignUp && (
            <div className="text-center mt-4">
              <button
                type="button"
                onClick={() => {
                  setShowForgotPassword(true);
                  setError('');
                  setResetSuccess(false);
                }}
                className="text-amber-400 hover:text-amber-300 text-sm underline transition-all"
              >
                Forgot Password?
              </button>
            </div>
          )}

          <div className="text-center mt-4 text-slate-400 text-xs">
            Need help? Contact <a className="text-amber-300 hover:text-amber-200 underline" href="mailto:ygamify.help@gmail.com">ygamify.help@gmail.com</a>
          </div>
        </div>

        {/* Forgot Password Modal */}
        {showForgotPassword && (
          <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={() => !resetSuccess && setShowForgotPassword(false)}>
            <div className="bg-slate-700 rounded-2xl p-8 max-w-md w-full shadow-2xl border border-amber-500/20" onClick={(e) => e.stopPropagation()}>
              {!resetSuccess ? (
                <>
                  <div className="text-center mb-6">
                    <div className="text-5xl mb-3"></div>
                    <h2 className="text-2xl font-bold text-amber-400 mb-2">Reset Password</h2>
                    <p className="text-slate-300 text-sm">
                      Enter your email address and we'll send you a link to reset your password.
                    </p>
                  </div>

                  <form onSubmit={handlePasswordReset} className="space-y-4">
                    <input
                      type="email"
                      placeholder="Email Address"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      required
                      className="w-full px-4 py-3 rounded-lg bg-slate-800 text-white border border-slate-600 focus:border-amber-500 focus:outline-none"
                    />

                    {error && (
                      <div className="bg-red-500/10 border border-red-500 rounded-lg p-3 text-red-400 text-sm">
                        {error}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-gradient-to-r from-amber-500 to-amber-600 text-slate-900 font-bold py-3 rounded-lg hover:from-amber-600 hover:to-amber-700 transition-all disabled:opacity-50"
                    >
                      {loading ? 'Sending...' : 'Send Reset Link'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setShowForgotPassword(false);
                        setResetEmail('');
                        setError('');
                      }}
                      className="w-full bg-slate-600 text-white font-bold py-3 rounded-lg hover:bg-slate-500 transition-all"
                    >
                      Cancel
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <div className="text-center">
                    <div className="text-6xl mb-4"></div>
                    <h2 className="text-2xl font-bold text-emerald-400 mb-3">Email Sent!</h2>
                    <p className="text-slate-300 mb-6">
                      We've sent a password reset link to your email address. Please check your inbox and follow the instructions to reset your password.
                    </p>
                    <button
                      onClick={() => {
                        setShowForgotPassword(false);
                        setResetSuccess(false);
                        setError('');
                      }}
                      className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-bold py-3 rounded-lg hover:from-emerald-600 hover:to-emerald-700 transition-all"
                    >
                      Back to Sign In
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Show loading screen on initial load
  if (isInitialLoading) {
    return <LoadingScreen onComplete={() => setIsInitialLoading(false)} />;
  }

  // Prepare data for SharpAssistant
  const verseHistory = userData.quizHistory || [];
  const currentQuizStats = {
    correct: userData.quizzesCompleted || 0,
    total: userData.quizzesCompleted > 0 ? Math.ceil(userData.quizzesCompleted * 0.8) : 0,
    accuracy: 0,
  };
  const todaysQuizzesCount = 0; // TODO: Track this properly

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-slate-800 to-slate-900 pb-0"
      style={{ overscrollBehavior: 'none', paddingTop: 0 }}
      onTouchStart={onPullStart}
      onTouchMove={onPullMove}
      onTouchEnd={onPullEnd}
      onTouchCancel={() => { pullStart.current = null; setPullDistance(0); }}
    >
      {(pullDistance > 8 || pullRefreshing) && (
        <div role="status" aria-live="polite" style={{ top: (headerRef.current?.getBoundingClientRect().bottom || 120) + 10, zIndex: 10005 }} className="fixed left-1/2 -translate-x-1/2 bg-slate-900 text-amber-300 border border-amber-500 rounded-full px-4 py-2 shadow-lg text-sm pointer-events-none flex items-center gap-2 whitespace-nowrap">
          <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" className={pullRefreshing ? 'animate-spin shrink-0' : 'shrink-0'} style={pullRefreshing ? undefined : { transform: 'rotate(' + Math.min(360, pullDistance * 5) + 'deg)' }}>
            {Array.from({ length: 12 }, (_, i) => (
              <line key={i} x1="12" y1="2" x2="12" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity={(i + 1) / 12} transform={'rotate(' + (i * 30) + ' 12 12)'} />
            ))}
          </svg>
          <span>{pullRefreshing ? 'Refreshing…' : pullDistance >= 65 ? 'Release to refresh' : 'Pull down to refresh'}</span>
        </div>
      )}
      <CorrectToast points={toastPoints} show={showCorrectToast} />
      <IncorrectToast show={showIncorrectToast} points={toastPoints} />
      <GenericToast show={showGenericToast} message={genericToastMessage} type={genericToastType} onClose={() => setShowGenericToast(false)} />
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@700;900&display=swap');

        .sword-drill-title {
          font-family: 'Cinzel', serif;
          font-weight: 900;
          letter-spacing: 4px;
          text-transform: uppercase;
          position: relative;
          display: inline-block;
          background: linear-gradient(180deg, #FCD34D 0%, #F59E0B 50%, #D97706 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          filter: drop-shadow(0 0 10px rgba(251, 191, 36, 0.3)) drop-shadow(2px 2px 3px rgba(0, 0, 0, 0.8));
        }

        @keyframes shimmer {
          0% {
            border-color: rgba(251, 191, 36, 0.3);
            box-shadow: 0 0 5px rgba(251, 191, 36, 0.2);
          }
          50% {
            border-color: rgba(251, 191, 36, 1);
            box-shadow: 0 0 20px rgba(251, 191, 36, 0.6), 0 0 30px rgba(251, 191, 36, 0.4);
          }
          100% {
            border-color: rgba(251, 191, 36, 0.3);
            box-shadow: 0 0 5px rgba(251, 191, 36, 0.2);
          }
        }

        .shimmer-border {
          animation: shimmer 2s ease-in-out infinite;
        }

        @keyframes locked-shimmer {
          0% {
            border-color: rgba(251, 191, 36, 0.2);
            box-shadow: 0 0 3px rgba(251, 191, 36, 0.1);
          }
          50% {
            border-color: rgba(251, 191, 36, 0.6);
            box-shadow: 0 0 15px rgba(251, 191, 36, 0.4), 0 0 25px rgba(251, 191, 36, 0.2);
          }
          100% {
            border-color: rgba(251, 191, 36, 0.2);
            box-shadow: 0 0 3px rgba(251, 191, 36, 0.1);
          }
        }

        .locked-pulse {
          animation: locked-shimmer 2.5s ease-in-out infinite;
        }
      `}</style>

      <div
        ref={headerRef}
        data-no-pull-refresh="true"
        className="bg-slate-900 border-b border-amber-500/30 fixed top-0 left-0 right-0 z-[10001] shadow-lg"
        style={{
          paddingTop: 'calc(max(env(safe-area-inset-top, 0px), var(--safe-top-fallback, 0px)) + 8px)',
          paddingBottom: '8px',
          paddingLeft: 'max(env(safe-area-inset-left, 0px), 16px)',
          paddingRight: 'max(env(safe-area-inset-right, 0px), 16px)'
        }}
      >
        <div className="max-w-2xl mx-auto flex items-center justify-between min-h-[48px]">
          <div className="flex items-center gap-2 sm:gap-3">
            <div>
              <h1
                className="font-bold sword-drill-title"
                style={{ fontSize: 'clamp(20px, 5vw, 32px)', lineHeight: 1.1 }}
              >
                Sword Drill
              </h1>
            </div>
          </div>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); pullStart.current = null; setPullDistance(0); setShowMenu(open => !open); }}
            onTouchStart={(e) => { e.stopPropagation(); pullStart.current = null; }}
            onTouchEnd={(e) => e.stopPropagation()}
            style={{ touchAction: 'manipulation', pointerEvents: 'auto' }}
            className="relative z-10 text-amber-400 hover:text-amber-300 active:text-amber-200 transition-colors rounded-full p-2 sm:p-3 min-w-[48px] min-h-[48px] flex items-center justify-center cursor-pointer"
            aria-expanded={showMenu}
            aria-controls="sword-drill-navigation"
            aria-label={showMenu ? 'Close menu' : 'Open menu'}
            data-tutorial="menu-button"
          >
            {showMenu ? <X size={24} className="sm:w-[26px] sm:h-[26px]" /> : <Menu size={24} className="sm:w-[26px] sm:h-[26px]" />}
          </button>
        </div>
      </div>

      {showMenu && (
        <div data-no-pull-refresh="true" className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[10000]" onClick={() => setShowMenu(false)}>
          <div
            id="sword-drill-navigation" role="navigation" aria-label="Main menu"
            className="absolute right-0 top-0 h-full w-80 max-w-[100vw] bg-slate-800 border-l border-slate-700 p-6 overflow-y-auto shadow-2xl animate-slide-in-right"
            style={{
              scrollbarWidth: 'thin',
              scrollbarColor: '#2d2d2d #0a0a0a',
              paddingTop: 'calc(4rem + env(safe-area-inset-top, 0px))',
              paddingRight: 'calc(1.5rem + env(safe-area-inset-right, 0px))',
              paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom, 0px))'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 pb-6 border-b border-slate-700">
              <div className="text-amber-400 text-base sm:text-lg font-bold mb-4 truncate">
                Welcome, {userData.name || 'Scholar'}!
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <div className="bg-slate-700/60 border border-slate-600 rounded-lg p-2 shadow-sm">
                  <div className="text-xs text-slate-300 flex items-center gap-2">
                    <span className="text-amber-300 text-lg">{'\u2B50'}</span>
                    <span className="font-semibold">Points</span>
                  </div>
                  <div className="text-white text-lg font-bold">{(userData.totalPoints || 0).toLocaleString()}</div>
                </div>
                <div className="bg-slate-700/60 border border-slate-600 rounded-lg p-2 shadow-sm">
                  <div className="text-xs text-slate-300 flex items-center gap-2">
                    <img src={`${process.env.PUBLIC_URL || ''}/new bag.png`} alt="Talents" width="22" height="22" className="inline-block" />
                    <span className="font-semibold">Talents</span>
                  </div>
                  <div className="text-white text-lg font-bold">{(userData.talents || 0).toLocaleString()}</div>
                </div>
                <div className="bg-slate-700/60 border border-slate-600 rounded-lg p-2 shadow-sm">
                  <div className="text-xs text-slate-300 flex items-center gap-2">
                    <img src={`${process.env.PUBLIC_URL || ''}/manna 4.png`} alt="Manna" width="22" height="22" className="inline-block" />
                    <span className="font-semibold">Manna</span>
                  </div>
                  <div className="text-white text-lg font-bold">{(userData.manna || 0).toLocaleString()}</div>
                </div>
                <div className="bg-slate-700/60 border border-slate-600 rounded-lg p-2 shadow-sm">
                  <div className="text-xs text-slate-300 flex items-center gap-2">
                    <span className="text-cyan-200 text-lg">{'\uD83D\uDD11'}</span>
                    <span className="font-semibold">Keys</span>
                  </div>
                  <div className="text-white text-lg font-bold">{(userData.keys || 0).toLocaleString()}</div>
                </div>
                <div className="bg-slate-700/60 border border-slate-600 rounded-lg p-2 shadow-sm">
                  <div className="text-xs text-slate-300 flex items-center gap-2">
                    <img src={`${process.env.PUBLIC_URL || ''}/new scrolls.png`} alt="Scroll" width="20" height="16" className="inline-block" />
                    <span className="font-semibold">Scrolls</span>
                  </div>
                  <div className="text-white text-lg font-bold">{(userData.scrolls || 0).toLocaleString()}</div>
                </div>
                <div className="bg-slate-700/60 border border-slate-600 rounded-lg p-2 shadow-sm">
                  <div className="text-xs text-slate-300 flex items-center gap-2">
                    <span className="text-orange-400 text-lg">🔥</span>
                    <span className="font-semibold">Streak</span>
                  </div>
                  <div className="text-white text-lg font-bold">{userData.currentStreak || 0}</div>
                </div>
              </div>
            </div>
            <nav className="space-y-2">
              {/* HOME */}
              <button
                onClick={() => {
                  setCurrentView('home');
                  setShowMenu(false);
                }}
                className="w-full text-left px-4 py-3 rounded-lg text-white font-semibold bg-gradient-to-r from-slate-700 to-slate-600 hover:from-slate-600 hover:to-slate-500 transition-all flex items-center gap-3"
              >
                <Book size={20} /> Home
              </button>

              <button type="button" onClick={()=>{setCurrentView('whats-new');setShowMenu(false);}} className="w-full text-left px-4 py-3 rounded-lg text-teal-200 font-semibold bg-teal-900/30 border border-teal-700 flex items-center gap-3">What’s New · Feature highlights</button>

              {/* TRAIN - Practice Review, Personal Verse Bank, and Spiritual Gifts Exam */}
              <div className="pt-2">
                <button
                  onClick={() => setExpandedMenuSections(prev => ({ ...prev, train: !prev.train }))}
                  className="w-full text-xs font-bold text-amber-400 uppercase tracking-wider px-4 py-2 flex items-center justify-between hover:bg-slate-700/30 rounded transition-all"
                >
                  <span>Train</span>
                  {expandedMenuSections.train ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
                {expandedMenuSections.train && (
                <div className="space-y-1">
                  <button
                    onClick={() => {
                      setCurrentView('practice-review');
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-4 py-3 rounded-lg text-slate-200 hover:bg-gradient-to-r hover:from-orange-600/20 hover:to-red-600/20 transition-all flex items-center gap-3"
                    data-tutorial="quiz-practice-review"
                  >
                    <RefreshCw size={18} className="text-orange-400" /> Practice Review
                  </button>
                  <button
                    onClick={() => {
                      setCurrentView('personal-verses');
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-4 py-3 rounded-lg text-slate-200 hover:bg-gradient-to-r hover:from-teal-600/20 hover:to-indigo-600/20 transition-all flex items-center gap-3"
                  >
                    <Heart size={18} className="text-teal-400" /> Personal Verse Bank
                  </button>
                  <button
                    onClick={() => {
                      setCurrentView('spiritual-gifts-exam');
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-4 py-3 rounded-lg text-slate-200 hover:bg-gradient-to-r hover:from-cyan-600/20 hover:to-blue-600/20 transition-all flex items-center gap-3"
                  >
                    <Wind size={18} className="text-cyan-400" /> Spiritual Gifts Exam
                  </button>
                </div>
                )}
              </div>

              {/* STUDY - Bible Reader, Lexicons, Dictionary, Bloodlines, Courses */}
              <div className="pt-3">
                <button
                  onClick={() => setExpandedMenuSections(prev => ({ ...prev, study: !prev.study }))}
                  className="w-full text-xs font-bold text-amber-400 uppercase tracking-wider px-4 py-2 flex items-center justify-between hover:bg-slate-700/30 rounded transition-all"
                >
                  <span>Study</span>
                  {expandedMenuSections.study ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
                {expandedMenuSections.study && (
                <div className="space-y-1">
                  <button
                    onClick={() => {
                      setCurrentView('bible-reader');
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-4 py-3 rounded-lg text-slate-200 hover:bg-gradient-to-r hover:from-emerald-600/20 hover:to-teal-600/20 transition-all flex items-center gap-3"
                  >
                    <span className="text-emerald-400 text-lg">📖</span> Bible Reader
                  </button>
                  <button
                    onClick={() => {
                      setCurrentView('greek-lexicon');
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-4 py-3 rounded-lg text-slate-200 hover:bg-gradient-to-r hover:from-indigo-600/20 hover:to-purple-600/20 transition-all flex items-center gap-3"
                  >
                    <span className="text-indigo-400 text-xl font-bold">Ω</span> Greek Lexicon
                  </button>
                  <button
                    onClick={() => {
                      setCurrentView('hebrew-lexicon');
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-4 py-3 rounded-lg text-slate-200 hover:bg-gradient-to-r hover:from-amber-600/20 hover:to-orange-600/20 transition-all flex items-center gap-3"
                  >
                    <span className="text-amber-400 text-xl font-bold">א</span> Hebrew Lexicon
                  </button>
                  <button
                    onClick={() => {
                      if (!userData.unlockables?.smithDictionary) {
                        if (userData.totalPoints >= 500) {
                          if (window.confirm('Unlock Smith\'s Bible Dictionary for 500 points?')) {
                            playChaChing();
                            if (currentUser?.uid) {
                              purchaseUnlockable(currentUser.uid, 'smithDictionary', 500).then(result => {
                                if (result.success && result.validatedData) {
                                  setUserData(prev => ({
                                    ...prev,
                                    totalPoints: result.validatedData.totalPoints,
                                    unlockables: result.validatedData.unlockables,
                                    purchaseHistory: [...(prev.purchaseHistory || []), recordLocalPurchase('smithDictionary', 500, 'unlockable')]
                                  }));
                                  showToast(' Smith\'s Bible Dictionary unlocked!', 'success');
                                  setCurrentView('smith-dictionary');
                                  setShowMenu(false);
                                } else {
                                  showToast(result.error || 'Failed to unlock dictionary', 'error');
                                }
                              }).catch(err => {
                                showToast('Error: ' + err.message, 'error');
                              });
                            }
                          }
                        } else {
                          showToast('Need 500 points to unlock Smith\'s Bible Dictionary', 'error');
                        }
                      } else {
                        setCurrentView('smith-dictionary');
                        setShowMenu(false);
                      }
                    }}
                    className={`w-full text-left px-4 py-3 rounded-lg text-slate-200 hover:bg-gradient-to-r hover:from-blue-600/20 hover:to-cyan-600/20 transition-all flex items-center gap-3 ${!userData.unlockables?.smithDictionary ? 'locked-pulse' : ''}`}
                  >
                    <BookOpen size={18} className="text-blue-400" />
                    <div className="flex-1">
                      <div className="font-semibold text-sm flex items-center gap-2">
                        Smith's Dictionary
                        {!userData.unlockables?.smithDictionary && <Lock size={12} className="text-amber-400" />}
                      </div>
                      <div className="text-xs text-slate-400">
                        {userData.unlockables?.smithDictionary ? 'Bible Reference' : '500 pts to unlock'}
                      </div>
                    </div>
                  </button>
                  <button
                    onClick={() => {
                      const isUnlocked = userData.unlockables?.bloodlines;
                      if (!isUnlocked) {
                        if (userData.totalPoints >= 500) {
                          setPurchaseModalData({
                            name: 'Biblical Bloodlines',
                            cost: 500,
                            icon: Users,
                            color: 'amber',
                            description: 'Interactive Family Trees',
                            onConfirm: () => {
                              playChaChing();
                              if (currentUser?.uid) {
                              purchaseUnlockable(currentUser.uid, 'bloodlines', 500).then(result => {
                                if (result.success && result.validatedData) {
                                  setUserData(prev => ({
                                    ...prev,
                                    totalPoints: result.validatedData.totalPoints,
                                    unlockables: result.validatedData.unlockables,
                                    purchaseHistory: [...(prev.purchaseHistory || []), recordLocalPurchase('bloodlines', 500, 'unlockable')]
                                  }));
                                  showToast(' Biblical Bloodlines unlocked!', 'success');
                                  setCurrentView('biblical-bloodlines');
                                  setShowMenu(false);
                                } else {
                                    showToast(result.error || 'Failed to unlock Biblical Bloodlines', 'error');
                                  }
                                }).catch(err => {
                                  showToast('Error: ' + err.message, 'error');
                                });
                              } else {
                                // Offline/guest unlock
                                setUserData(prev => ({
                                  ...prev,
                                  totalPoints: Math.max(0, prev.totalPoints - 500),
                                  unlockables: { ...(prev.unlockables || {}), bloodlines: true },
                                  purchaseHistory: [...(prev.purchaseHistory || []), recordLocalPurchase('bloodlines', 500, 'unlockable')]
                                }));
                                showToast(' Biblical Bloodlines unlocked!', 'success');
                                setCurrentView('biblical-bloodlines');
                                setShowMenu(false);
                              }
                              setShowPurchaseModal(false);
                            }
                          });
                          setShowPurchaseModal(true);
                        } else {
                          showToast('Need 500 points to unlock Biblical Bloodlines', 'error');
                        }
                      } else {
                        setCurrentView('biblical-bloodlines');
                        setShowMenu(false);
                      }
                    }}
                    className={`w-full text-left px-4 py-3 rounded-lg text-slate-200 hover:bg-gradient-to-r hover:from-amber-600/20 hover:to-orange-600/20 transition-all flex items-center gap-3 ${!userData.unlockables?.bloodlines ? 'locked-pulse' : ''}`}
                  >
                    <Users size={18} className="text-amber-400" />
                    <div className="flex-1">
                      <div className="font-semibold text-sm flex items-center gap-2">
                        Biblical Bloodlines
                        {!userData.unlockables?.bloodlines && <Lock size={12} className="text-amber-400" />}
                      </div>
                      <div className="text-xs text-slate-400">
                        {userData.unlockables?.bloodlines ? 'Interactive Family Trees' : '500 pts to unlock'}
                      </div>
                    </div>
                  </button>
                  <button
                    onClick={() => {
                      setCurrentView('bible-study-plans');
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-4 py-3 rounded-lg text-slate-200 hover:bg-gradient-to-r hover:from-green-600/20 hover:to-emerald-600/20 transition-all flex items-center gap-3"
                  >
                    <Scroll size={18} className="text-green-400" />
                    <div className="flex-1">
                      <div className="font-semibold text-sm">Bible Study Plans</div>
                      <div className="text-xs text-slate-400">1-10 day structured plans</div>
                    </div>
                  </button>
                  <button
                    onClick={() => {
                      setCurrentView('my-library');
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-4 py-3 rounded-lg text-slate-200 hover:bg-gradient-to-r hover:from-purple-600/20 hover:to-pink-600/20 transition-all flex items-center gap-3"
                  >
                    <Book size={18} className="text-purple-400" />
                    <div className="flex-1">
                      <div className="font-semibold text-sm">My Library</div>
                      <div className="text-xs text-slate-400">Apocrypha & ancient texts</div>
                    </div>
                  </button>

                  {/* Sword Drill Academy */}
                  <div className="border-t border-slate-700 pt-2">
                    <button
                      onClick={() => setShowCoursesDropdown(!showCoursesDropdown)}
                      className="w-full text-left px-4 py-3 rounded-lg text-slate-200 hover:bg-gradient-to-r hover:from-indigo-600/20 hover:to-purple-600/20 transition-all flex items-center gap-3 border-2 border-red-500"
                      data-tutorial="academy"
                    >
                      <img src={`${process.env.PUBLIC_URL || ''}/neon sword.png`} alt="Academy" width="24" height="24" className="inline-block" />
                      <div className="flex-1">
                        <div className="font-semibold text-sm">Sword Drill Academy</div>
                        <div className="text-xs text-slate-400">Courses & Training</div>
                      </div>
                      <span className="text-slate-400">{showCoursesDropdown ? '▼' : '▶'}</span>
                    </button>

                    {showCoursesDropdown && (
                      <div className="ml-4 mt-1 space-y-2 border-l-2 border-amber-500/30 pl-2">
                        <button type="button" onClick={()=>{setInitialResearchNote(null);setCurrentView('academy-workspace');setShowMenu(false);}} className="w-full text-left px-3 py-3 rounded-lg border border-cyan-600 bg-cyan-900/30 text-cyan-200 font-semibold">Learning Workspace · Transcript, research & groups</button>
                        <button type="button" onClick={()=>{setInitialResearchNote(null);setCurrentView('biblical-encyclopedia');setShowMenu(false);}} className="w-full text-left px-3 py-3 rounded-lg border border-amber-600 bg-amber-900/30 text-amber-200 font-semibold">Biblical Encyclopedia · Christological Prophecies Fulfilled</button>
                        <button type="button" onClick={()=>{setInitialResearchNote(null);setCurrentView('prophecy-mastery');setShowMenu(false);}} className="w-full text-left px-3 py-3 rounded-lg border border-amber-600 bg-amber-900/30 text-amber-200 font-semibold">Christological Prophecy Mastery · Challenges & Exams</button>
                        <button type="button" onClick={()=>{setInitialResearchNote(null);setCurrentView('knowledge-mastery');setShowMenu(false);}} className="w-full text-left px-3 py-3 rounded-lg border border-cyan-600 bg-cyan-900/30 text-cyan-200 font-semibold">Biblical Knowledge Mastery · Five domains</button>
                        <button type="button" onClick={()=>{setInitialResearchNote(null);setCurrentView('knowledge-integration');setShowMenu(false);}} className="w-full text-left px-3 py-3 rounded-lg border border-cyan-600 bg-cyan-900/30 text-cyan-200 font-semibold">Integrated Biblical Challenges · Comprehensive Exam</button>
                        <button type="button" onClick={()=>{setInitialResearchNote(null);setCurrentView('biblical-assessment');setShowMenu(false);}} className="w-full text-left px-3 py-3 rounded-lg border border-cyan-600 bg-cyan-900/30 text-cyan-200 font-semibold">Biblical Intelligence Assessment Center · BKI</button>
                        <button type="button" onClick={()=>{setInitialResearchNote(null);setCurrentView('research-lab');setShowMenu(false);}} className="w-full text-left px-3 py-3 rounded-lg border border-cyan-600 bg-cyan-900/30 text-cyan-200 font-semibold">Advanced Biblical Research Laboratory</button>
                        {/* About Academy */}
                        <button
                          onClick={() => {
                            setCurrentView('academy-about');
                            setShowMenu(false);
                          }}
                          className="w-full text-left px-3 py-2 rounded-lg text-slate-200 hover:bg-gradient-to-r hover:from-amber-600/20 hover:to-orange-600/20 transition-all flex items-center gap-2 border border-amber-500/30"
                        >
                          <BookOpen size={16} className="text-amber-400" />
                          <div className="flex-1">
                            <div className="text-sm font-semibold">About the Academy</div>
                            <div className="text-xs text-slate-400">Program overview & graduation</div>
                          </div>
                        </button>

                        {/* Associate Level Section */}
                        <div className="mt-2">
                          <button
                            onClick={() => setShowAssociateCourses(!showAssociateCourses)}
                            className="w-full text-left px-3 py-2 rounded-lg text-slate-200 bg-gradient-to-r from-blue-600/10 to-indigo-600/10 hover:from-blue-600/20 hover:to-indigo-600/20 border border-blue-500/30 transition-all flex items-center gap-2"
                          >
                            <GraduationCap size={16} className="text-blue-400" />
                            <div className="flex-1">
                              <div className="text-sm font-semibold text-blue-300">Associate Level</div>
                              <div className="text-xs text-slate-400">Languages & Biblical Studies</div>
                            </div>
                            <span className="text-slate-400 text-xs">{showAssociateCourses ? '▼' : '▶'}</span>
                          </button>

                          {showAssociateCourses && (
                            <div className="ml-3 mt-1 space-y-2 border-l-2 border-blue-500/30 pl-2">
                              {/* Biblical Languages */}
                              <div className="mt-2">
                                <div className="px-3 py-1 text-xs font-bold text-indigo-400 uppercase tracking-wider">
                                  Biblical Languages
                                </div>
                                <p className="px-3 py-1 text-xs text-slate-300">Choose Greek I or Hebrew I for the Associate requirement. Continue to II after passing I.</p>
                                {[
                                  { title: 'Biblical Greek (Koine)', ids: ['greek-i-course', 'greek-ii-course'] },
                                  { title: 'Biblical Hebrew', ids: ['hebrew-i-course', 'hebrew-ii-course'] },
                                  { title: 'Optional surveys & review', ids: ['greek-course', 'hebrew-course'] },
                                  { title: 'Specialized language electives', ids: ['paleo-hebrew-course', 'aramaic-course', 'amharic-course'] }
                                ].map(group => (
                                  <div key={group.title} className="space-y-1 mb-3">
                                    <div className="px-3 pt-2 text-xs font-semibold text-slate-300">{group.title}</div>
                                    {group.ids.map(courseId => {
                                      const course = COURSE_ADMISSION[courseId];
                                      const isUnlocked = userData.unlockables?.[`course_${courseId}`];
                                      const prerequisite = admissionBlock(courseId, userData);
                                      return (
                                        <button
                                          key={courseId}
                                          onClick={() => handleCourseAccess(courseId)}
                                          className={`w-full text-left px-3 py-2 rounded-lg text-slate-200 hover:bg-slate-700/50 transition-all ${!isUnlocked ? 'locked-pulse' : ''}`}
                                        >
                                          <div className="text-xs flex items-center gap-2">
                                            {course.name}
                                            {!isUnlocked && <Lock size={9} className="text-amber-400" />}
                                          </div>
                                          <div className="text-[10px] text-slate-400">{course.description}</div>
                                          {prerequisite && <div className="text-[10px] text-amber-300">{prerequisite}</div>}
                                          {!isUnlocked && <div className="text-[10px] text-slate-400">{course.points > 0 ? `${course.talents}T + ${course.points}pts` : `${course.talents} Talent${course.talents !== 1 ? 's' : ''}`}</div>}
                                        </button>
                                      );
                                    })}
                                  </div>
                                ))}
                              </div>

                              {/* Biblical Studies - Associate */}
                              <div className="mt-2">
                                <div className="px-3 py-1 text-xs font-bold text-blue-400 uppercase tracking-wider">
                                  Biblical Studies
                                </div>
                                <div className="space-y-1">
                                  {['biblical-hermeneutics-course','biblical-exegetical-methods-course','old-testament-survey-course','new-testament-survey-course','second-temple-judaism-course','biblical-archaeology-associate-course','textual-transmission-course','mosaic-law-course','christology-course','pneumatology-course','demonology-course','biblical-ethics-course','philosophy-associate-course','argumentation-course','eschatology-course','feast-days-course','capstone-course'].map(courseId => {
                                    const course = COURSE_ADMISSION[courseId];
                                    const isUnlocked = userData.unlockables?.[`course_${courseId}`];
                                    return (
                                      <button
                                        key={courseId}
                                        onClick={() => handleCourseAccess(courseId)}
                                        className={`w-full text-left px-3 py-2 rounded-lg text-slate-200 hover:bg-slate-700/50 transition-all ${!isUnlocked ? 'locked-pulse' : ''}`}
                                      >
                                        <div className="flex-1">
                                          <div className="text-xs flex items-center gap-2">
                                            {course.name}
                                            {!isUnlocked && <Lock size={9} className="text-amber-400" />}
                                          </div>
                                          <div className="text-[10px] text-slate-400">
                                            {isUnlocked ? course.description : (course.points > 0 ? `${course.talents}T + ${course.points}pts` : `${course.talents} Talent${course.talents !== 1 ? 's' : ''}`)}
                                          </div>
                                        </div>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* Historical Studies */}
                              <div className="mt-2">
                                <div className="px-3 py-1 text-xs font-bold text-emerald-400 uppercase tracking-wider">
                                  Historical Studies
                                </div>
                                <div className="space-y-1">
                                  {['church-history-course', 'kings-of-israel-course'].map(courseId => {
                                    const course = COURSE_ADMISSION[courseId];
                                    const isUnlocked = userData.unlockables?.[`course_${courseId}`];
                                    return (
                                      <button
                                        key={courseId}
                                        onClick={() => handleCourseAccess(courseId)}
                                        className={`w-full text-left px-3 py-2 rounded-lg text-slate-200 hover:bg-slate-700/50 transition-all ${!isUnlocked ? 'locked-pulse' : ''}`}
                                      >
                                        <div className="flex-1">
                                          <div className="text-xs flex items-center gap-2">
                                            {course.name}
                                            {!isUnlocked && <Lock size={9} className="text-amber-400" />}
                                          </div>
                                          <div className="text-[10px] text-slate-400">
                                            {isUnlocked ? course.description : (course.points > 0 ? `${course.talents}T + ${course.points}pts` : `${course.talents} Talent${course.talents !== 1 ? 's' : ''}`)}
                                          </div>
                                        </div>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Diploma Level Section */}
                        <div className="mt-2">
                          <button
                            onClick={() => setShowDiplomaCourses(!showDiplomaCourses)}
                            className="w-full text-left px-3 py-2 rounded-lg text-slate-200 bg-gradient-to-r from-amber-600/10 to-orange-600/10 hover:from-amber-600/20 hover:to-orange-600/20 border border-amber-500/30 transition-all flex items-center gap-2"
                          >
                            <Award size={16} className="text-amber-400" />
                            <div className="flex-1">
                              <div className="text-sm font-semibold text-amber-300">Diploma Level</div>
                              <div className="text-xs text-slate-400">Advanced Biblical Studies</div>
                            </div>
                            <span className="text-slate-400 text-xs">{showDiplomaCourses ? '▼' : '▶'}</span>
                          </button>

                          {showDiplomaCourses && (
                            <div className="ml-3 mt-1 space-y-2 border-l-2 border-amber-500/30 pl-2">
                              {/* Biblical Studies - Diploma */}
                              <div className="mt-2">
                                <div className="px-3 py-1 text-xs font-bold text-amber-400 uppercase tracking-wider">
                                  Advanced Biblical Studies
                                </div>
                                <div className="space-y-1">
                                  {['hermeneutics-course', 'textual-criticism-course', 'biblical-canon-course', 'apologetics-course', 'biblical-archaeology-course', 'world-religions-course','why-christ-course','diploma-capstone-course'].map(courseId => {
                                    const course = COURSE_ADMISSION[courseId];
                                    const isUnlocked = courseId === 'why-christ-course' || userData.unlockables?.[`course_${courseId}`];
                                    return (
                                      <button
                                        key={courseId}
                                        onClick={() => handleCourseAccess(courseId)}
                                        className={`w-full text-left px-3 py-2 rounded-lg text-slate-200 hover:bg-slate-700/50 transition-all ${!isUnlocked ? 'locked-pulse' : ''}`}
                                      >
                                        <div className="flex-1">
                                          <div className="text-xs flex items-center gap-2">
                                            {course.name}
                                            {!isUnlocked && <Lock size={9} className="text-amber-400" />}
                                          </div>
                                          <div className="text-[10px] text-slate-400">
                                            {isUnlocked ? course.description : (course.points > 0 ? `${course.talents}T + ${course.points}pts` : `${course.talents} Talent${course.talents !== 1 ? 's' : ''}`)}
                                          </div>
                                        </div>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                )}
              </div>

              {/* PLANS & CALENDAR */}
              <div className="pt-3">
                <button
                  onClick={() => setExpandedMenuSections(prev => ({ ...prev, plansCalendar: !prev.plansCalendar }))}
                  className="w-full text-xs font-bold text-amber-400 uppercase tracking-wider px-4 py-2 flex items-center justify-between hover:bg-slate-700/30 rounded transition-all"
                >
                  <span>Plans & Calendar</span>
                  {expandedMenuSections.plansCalendar ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
                {expandedMenuSections.plansCalendar && (
                <div className="space-y-1">
                  <button
                    onClick={() => {
                      setCurrentView('learning-plan');
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-4 py-3 rounded-lg text-slate-200 hover:bg-gradient-to-r hover:from-indigo-600/20 hover:to-purple-600/20 transition-all flex items-center gap-3"
                  >
                    <GraduationCap size={18} className="text-indigo-400" /> Learning Plans
                  </button>
                  <button
                    onClick={() => {
                      setCurrentView('calendar');
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-4 py-3 rounded-lg text-slate-200 hover:bg-gradient-to-r hover:from-blue-600/20 hover:to-cyan-600/20 transition-all flex items-center gap-3"
                  >
                    <Calendar size={18} className="text-blue-400" /> Activity Calendar
                  </button>
                </div>
                )}
              </div>

              {/* DAILY REWARDS */}
              <div className="pt-3">
                <button
                  onClick={() => setExpandedMenuSections(prev => ({ ...prev, dailyRewards: !prev.dailyRewards }))}
                  className="w-full text-xs font-bold text-amber-400 uppercase tracking-wider px-4 py-2 flex items-center justify-between hover:bg-slate-700/30 rounded transition-all"
                >
                  <span>Daily Rewards</span>
                  {expandedMenuSections.dailyRewards ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
                {expandedMenuSections.dailyRewards && (
                <div className="space-y-1">
                  <button
                    onClick={() => {
                      setCurrentView('daily-chest');
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-4 py-3 rounded-lg text-slate-200 hover:bg-gradient-to-r hover:from-amber-600/20 hover:to-yellow-600/20 transition-all flex items-center gap-3"
                    data-tutorial="daily-rewards"
                  >
                    <span className="text-lg">🎁</span> Daily Rewards
                  </button>
                </div>
                )}
              </div>

              {/* ACHIEVEMENTS & REWARDS */}
              <div className="pt-3">
                <button
                  onClick={() => setExpandedMenuSections(prev => ({ ...prev, achievementsRewards: !prev.achievementsRewards }))}
                  className="w-full text-xs font-bold text-amber-400 uppercase tracking-wider px-4 py-2 flex items-center justify-between hover:bg-slate-700/30 rounded transition-all"
                >
                  <span>Achievements & Rewards</span>
                  {expandedMenuSections.achievementsRewards ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
                {expandedMenuSections.achievementsRewards && (
                <div className="space-y-1">
                  <button
                    onClick={() => {
                      setCurrentView('achievements');
                      setShowMenu(false);
                      setHasUnviewedAchievements(false);
                      localStorage.setItem('hasUnviewedAchievements', 'false');
                      localStorage.setItem('achievementsLastViewed', new Date().toISOString());
                    }}
                    className="w-full text-left px-4 py-3 rounded-lg text-slate-200 hover:bg-gradient-to-r hover:from-amber-600/20 hover:to-yellow-600/20 transition-all flex items-center gap-3 relative"
                  >
                    <Trophy size={18} className="text-amber-400" /> Achievements & Badges
                    {hasUnviewedAchievements && (
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 bg-gradient-to-r from-amber-500 to-yellow-500 text-black text-xs font-bold px-2 py-1 rounded-full animate-pulse shadow-lg">
                        NEW
                      </span>
                    )}
                  </button>
                  <button
                    onClick={() => {
                      setCurrentView('powerup-shop');
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-4 py-3 rounded-lg text-slate-200 hover:bg-gradient-to-r hover:from-purple-600/20 hover:to-teal-600/20 transition-all flex items-center gap-3 relative"
                    data-tutorial="powerup-menu"
                  >
                    <Crown size={18} className="text-purple-400" /> Power-Ups & Unlockables
                    {(userData.activeBoosts || []).filter(b => b.expiresAt > Date.now()).length > 0 && (
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 bg-gradient-to-r from-purple-500 to-teal-500 text-white text-xs font-bold px-2 py-1 rounded-full animate-pulse shadow-lg">
                        {(userData.activeBoosts || []).filter(b => b.expiresAt > Date.now()).length}
                      </span>
                    )}
                  </button>
                  <button
                    onClick={() => {
                      setCurrentView('mastery');
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-4 py-3 rounded-lg text-slate-200 hover:bg-gradient-to-r hover:from-green-600/20 hover:to-emerald-600/20 transition-all flex items-center gap-3"
                  >
                    <Flame size={18} className="text-green-400" /> Streak Milestones
                  </button>
                </div>
                )}
              </div>

              {/* PROFILE & PROGRESS */}
              <div className="pt-3">
                <button
                  onClick={() => setExpandedMenuSections(prev => ({ ...prev, profileProgress: !prev.profileProgress }))}
                  className="w-full text-xs font-bold text-amber-400 uppercase tracking-wider px-4 py-2 flex items-center justify-between hover:bg-slate-700/30 rounded transition-all"
                >
                  <span>Profile & Progress</span>
                  {expandedMenuSections.profileProgress ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
                {expandedMenuSections.profileProgress && (
                <div className="space-y-1">
                  <button
                    onClick={() => {
                      setCurrentView('analytics');
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-4 py-3 rounded-lg text-slate-200 hover:bg-gradient-to-r hover:from-cyan-600/20 hover:to-blue-600/20 transition-all flex items-center gap-3"
                  >
                    <TrendingUp size={18} className="text-cyan-400" /> Level Progress & XP
                  </button>
                  <button
                    onClick={() => {
                      setCurrentView('mastery');
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-4 py-3 rounded-lg text-slate-200 hover:bg-gradient-to-r hover:from-teal-600/20 hover:to-cyan-600/20 transition-all flex items-center gap-3"
                  >
                    <BarChart size={18} className="text-teal-400" /> Points Log & Stats
                  </button>
                  <button
                    onClick={() => {
                      setCurrentView('points-bank');
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-4 py-3 rounded-lg text-slate-200 hover:bg-gradient-to-r hover:from-amber-600/20 hover:to-orange-600/20 transition-all flex items-center gap-3"
                    data-tutorial="points-bank"
                  >
                    <span className="text-lg">💫</span>
                    <div className="flex-1">
                      <div className="font-semibold text-sm">Points Bank Exchange</div>
                      <div className="text-xs text-slate-400">Investments & transactions</div>
                    </div>
                  </button>
                </div>
                )}
              </div>

              {/* TUTORIAL & HELP */}
              <div className="pt-3">
                <button
                  onClick={() => setExpandedMenuSections(prev => ({ ...prev, tutorialHelp: !prev.tutorialHelp }))}
                  className="w-full text-xs font-bold text-amber-400 uppercase tracking-wider px-4 py-2 flex items-center justify-between hover:bg-slate-700/30 rounded transition-all"
                >
                  <span>Tutorial & Help</span>
                  {expandedMenuSections.tutorialHelp ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
                {expandedMenuSections.tutorialHelp && (
                <div className="space-y-1">
                  <button
                    onClick={() => {
                      setCurrentView('sharp-assistant');
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-4 py-3 rounded-lg text-slate-200 hover:bg-gradient-to-r hover:from-indigo-600/20 hover:to-purple-600/20 transition-all flex items-center gap-3 border-2 border-cyan-500"
                  >
                    <img src={`${process.env.PUBLIC_URL || ''}/sharp icon.png`} alt="SHARP" width="27" height="27" className="inline-block" />
                    <div>
                      <div className="font-semibold text-sm">SHARP Assistant</div>
                      <div className="text-xs text-slate-400">Ask biblical questions</div>
                    </div>
                  </button>
                  <button
                    onClick={() => {
                      setCurrentView('tutorial');
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-4 py-3 rounded-lg text-slate-200 hover:bg-gradient-to-r hover:from-blue-600/20 hover:to-purple-600/20 transition-all flex items-center gap-3"
                  >
                    <HelpCircle size={18} className="text-blue-400" /> Tutorials & Help
                  </button>
                </div>
                )}
              </div>

              {/* SETTINGS */}
              <div className="pt-3">
                <button
                  onClick={() => setExpandedMenuSections(prev => ({ ...prev, settings: !prev.settings }))}
                  className="w-full text-xs font-bold text-amber-400 uppercase tracking-wider px-4 py-2 flex items-center justify-between hover:bg-slate-700/30 rounded transition-all"
                >
                  <span>Settings</span>
                  {expandedMenuSections.settings ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
                {expandedMenuSections.settings && (
                <div className="space-y-1">
                  <button
                    onClick={() => {
                      setCurrentView('settings');
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-4 py-3 rounded-lg text-slate-200 hover:bg-gradient-to-r hover:from-slate-600/20 hover:to-slate-500/20 transition-all flex items-center gap-3"
                    data-tutorial="settings-menu"
                  >
                    <Settings size={18} className="text-slate-400" /> Account & Preferences
                  </button>
                </div>
                )}
              </div>

              {/* Donate & Support Section */}
              <div className="border-t border-slate-700 pt-2 mt-2">
                <button
                  onClick={() => {
                    setCurrentView('donate-support');
                    setShowMenu(false);
                  }}
                  className="w-full text-left px-4 py-3 rounded-lg text-slate-200 hover:bg-gradient-to-r hover:from-amber-600/20 hover:to-orange-600/20 transition-all flex items-center gap-3"
                >
                  <span className="text-xl">🤝🏽</span>
                  <div>
                    <div className="font-semibold text-sm">Donate & Support</div>
                    <div className="text-xs text-slate-400">Help spread God's Word</div>
                  </div>
                </button>
              </div>
            </nav>

            {/* Sign Out Button */}
            <div className="mt-6 pt-6 border-t border-slate-700">
              <button
                onClick={() => handleSignOut()}
                className="w-full text-left px-4 py-3 rounded-lg text-red-400 hover:bg-gradient-to-r hover:from-red-600/20 hover:to-indigo-600/20 transition-all flex items-center gap-3"
              >
                <LogOut size={20} /> Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      <div
        className="max-w-2xl mx-auto px-3 sm:px-4 md:px-6"
        style={{
          paddingTop: 'calc(max(env(safe-area-inset-top, 0px), var(--safe-top-fallback, 0px)) + 80px)',
          paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 60px)'
        }}
      >
        {currentView === 'home' && HomeView()}
        {currentView === 'whats-new' && <SwordDrillWhatsNew onBack={()=>setCurrentView('home')} onNavigate={view=>{setInitialResearchNote(null);setInitialSharpPrompt(null);setShowMenu(false);setCurrentView(view);}} />}
        {currentView === 'quiz' && quizState?.type === 'verse-scramble' && (
          <VerseScrambleQuiz
            key={`verse-scramble-${quizState.verse.reference}`}
            verse={quizState.verse}
            scramble={quizState.scrambledWords}
            onComplete={handleVerseScrambleComplete}
            onSkip={handleVerseScrambleSkip}
          />
        )}
        {currentView === 'quiz' && quizState?.type !== 'verse-scramble' && <QuizView />}
        {currentView === 'daily-chest' && (
          <DailyChestsPage
            onCancel={() => setCurrentView('home')}
            userData={userData}
            setUserData={setUserData}
            userId={currentUser?.uid}
            showToast={showToast}
            onNavigate={(view) => {
              setCurrentView(view);
            }}
            onStartQuiz={(action) => {
              if (action === 'start-verse-detective') {
                startVerseDetective();
              } else if (action === 'start-word-search') {
                setCurrentView('word-search');
              } else if (action === 'start-storyline') {
                setCurrentView('storyline-quiz');
              } else if (action === 'start-biblical-or-nah') {
                setCurrentView('biblical-or-nah');
              } else {
                console.warn('Unknown quiz action:', action);
                setCurrentView('home');
              }
            }}
          />
        )}
        {currentView === 'achievements' && <AchievementsView />}
        {currentView === 'analytics' && <AnalyticsView />}
        {currentView === 'mastery' && <MasteryView />}
        {currentView === 'points-bank' && <PointsBankExchangeView />}
        {currentView === 'powerup-shop' && <PowerUpShopView />}
        {currentView === 'smith-dictionary' && <SmithDictionaryView />}
        {currentView === 'learning-plan' && <LearningPlansView />}
        {currentView === 'bible-study-plans' && <BibleStudyPlansView />}
        {(currentView === 'academy-workspace'||currentView === 'biblical-encyclopedia'||currentView === 'prophecy-mastery'||currentView === 'knowledge-mastery'||currentView === 'knowledge-integration'||currentView === 'biblical-assessment'||currentView === 'research-lab'||currentView === 'encyclopedia-timeline'||currentView === 'encyclopedia-manuscripts') && <AcademyWorkspace key={personalBankSync.scope+':'+currentView} initialTab={['knowledge-integration','biblical-assessment','research-lab','encyclopedia-timeline','encyclopedia-manuscripts'].includes(currentView)?currentView:currentView==='knowledge-mastery'?'knowledge-mastery':currentView==='prophecy-mastery'?'prophecy-mastery':currentView==='biblical-encyclopedia'?'encyclopedia':'academy'} onProphecyReview={op=>personalBankSync.recordProphecy(op,personalBankSync.scope)} onKnowledgeReview={op=>personalBankSync.recordKnowledge(op,personalBankSync.scope)} onResearchAsk={prompt=>{setInitialSharpPrompt({prompt,scope:personalBankSync.scope});setCurrentView('sharp-assistant');setShowMenu(false);}} userId={currentUser?.uid} initialNote={initialResearchNote?.scope===personalBankSync.scope?initialResearchNote:null} userData={userData} syncStatus={personalBankSync.status} onUpdate={updatePersonalBank} onCourse={handleCourseAccess} onNavigate={view=>{const unlocks={'biblical-bloodlines':'bloodlines','unlockable-lxx':'lxx','unlockable-sinaiticus':'sinaiticus','unlockable-masoretic':'masoretic'};if(unlocks[view]&&!userData.unlockables?.[unlocks[view]]){showToast('Unlock this resource from the normal app menu first.','error');return;}setInitialResearchNote(null);setCurrentView(view);setShowMenu(false);}} onReference={ref=>{setPendingReference(ref);setSharpReaderTranslation(null);setCurrentView('bible-reader');}} onBack={()=>{setInitialResearchNote(null);setCurrentView('home');}} />}
        {currentView === 'academy-about' && (
          <AcademyAbout onBack={() => setCurrentView('academy-workspace')} />
        )}
        {currentView === 'bible-reader' && (
          <div className="space-y-4">
            <button
              onClick={() => {
                setCurrentView('home');
                setPendingReference(null);
              }}
              className="flex items-center gap-2 bg-slate-700 hover:bg-amber-600 text-white font-semibold px-4 py-2 rounded-lg border border-slate-600 hover:border-amber-400 transition-all"
            >
              <ArrowLeft size={18} />
              <span>Back to Home</span>
            </button>
            <BibleReader
              userId={currentUser?.uid}
              selectedTranslation={normalizeTranslation(sharpReaderTranslation || userData.selectedTranslation)}
              initialReference={pendingReference}
              userData={userData}
              onUpdateUserData={updatePersonalBank}
              onOpenStudyBank={()=>{setOpenStudyInitially(true);setCurrentView('personal-verse-bank');}}
              onResearchNote={note=>{setInitialResearchNote({...note,scope:personalBankSync.scope});setCurrentView('academy-workspace');}}
            />
          </div>
        )}
        {currentView === 'my-library' && (
          <MyLibrary
            userData={userData}
            onPurchaseBook={(bookId, cost, bookTitle) => {
              playChaChing();
              if (currentUser?.uid) {
                purchaseUnlockable(currentUser.uid, bookId, cost).then(result => {
                  if (result.success && result.validatedData) {
                    setUserData(prev => ({
                      ...prev,
                      totalPoints: result.validatedData.totalPoints,
                      unlockables: result.validatedData.unlockables,
                      purchaseHistory: [...(prev.purchaseHistory || []), {
                        item: bookId,
                        cost: cost,
                        type: 'book',
                        timestamp: new Date().toISOString()
                      }]
                    }));
                    showToast(` ${bookTitle} unlocked!`, 'success');
                  } else {
                    showToast(result.error || 'Failed to unlock book', 'error');
                  }
                }).catch(err => {
                  showToast('Error: ' + err.message, 'error');
                });
              }
            }}
            playChaChing={playChaChing}
            showToast={showToast}
          />
        )}
        {currentView === 'calendar' && <CalendarView />}
        {currentView === 'settings' && <SettingsView />}
        {currentView === 'donate-support' && <DonateAndSupportView />}
        {currentView === 'sharp-assistant' && (
          <SharpAssistant key={personalBankSync.scope} initialPrompt={initialSharpPrompt?.scope===personalBankSync.scope?initialSharpPrompt.prompt:''} onConsumePrompt={()=>setInitialSharpPrompt(null)}
            onResearchNote={note=>{setInitialResearchNote({...note,scope:personalBankSync.scope});setCurrentView('academy-workspace');}}
            onBack={() => setCurrentView('home')}
            onNavigate={setCurrentView}
            onOpenScripture={(citation) => {
              setSharpReaderTranslation(citation.translation);
              setPendingReference(citation.reference);
              setCurrentView('bible-reader');
            }}
            userData={userData}
            userId={currentUser?.uid || null}
          />
        )}
        {currentView === 'tutorial' && (
          <TutorialHelp
            onBack={() => setCurrentView('home')}
            onNavigate={setCurrentView}
            onStartWalkthrough={() => {
              setIsMandatoryWalkthrough(false);
              setShowWalkthrough(true);
            }}
          />
        )}
        {currentView === 'bonus-quizzes' && <BonusQuizzesView />}
        {currentView === 'bible-geoguesser' && (
          <BibleGeoGuesser
            onBack={() => setCurrentView('bonus-quizzes')}
            onFeedback={correct => playSound(correct ? 'correct' : 'incorrect')}
            onComplete={async (result) => {
              if (!currentUser?.uid) return {success:false,error:'Sign in to save expedition rewards.'};
              const saved = await saveGeoExpedition(currentUser.uid, result, readStreakData());
              if (!saved.success) return saved;
              const days = mergeStreakData(readStreakData(), saved.streakData);
              localStorage.setItem('streakData', JSON.stringify(days));
              setUserData(prev => ({
                ...prev,
                totalPoints: saved.totalPoints,
                quizzesCompleted: saved.quizzesCompleted,
                currentStreak: countStreak(days),
                longestStreak: Math.max(prev.longestStreak || 0, saved.longestStreak),
                quizHistory: [...(prev.quizHistory || []).filter(q => q.reference !== saved.event.reference), saved.event]
              }));
              return {success:true,points:saved.points};
            }}
          />
        )}
        {currentView === 'spelling-bee' && (
          <BiblicalSpellingBee
            onComplete={(results) => {
              // Calculate points for Spelling Bee
              const pointsEarned = results.score;
              const isCorrect = results.score > 0;

              // Update streak data
              const newStreak = updateStreakData(isCorrect, 'spelling-bee', 'N/A', pointsEarned);
              const newTotalPoints = Math.max(0, userData.totalPoints + pointsEarned);
              const newQuizzesCompleted = userData.quizzesCompleted + 1;

              // Update user data
              setUserData(prev => ({
                ...prev,
                totalPoints: newTotalPoints,
                quizzesCompleted: newQuizzesCompleted,
                currentStreak: newStreak !== null ? newStreak : prev.currentStreak
              }));

              // Save to Firebase if logged in
              if (currentUser?.uid) {
                updateUserProgress(currentUser.uid, {
                  totalPoints: newTotalPoints,
                  quizzesCompleted: newQuizzesCompleted,
                  currentStreak: newStreak !== null ? newStreak : userData.currentStreak,
                  streakData: readStreakData(),
                  keys: userData.keys || 0,
                  keysEarnedToday: userData.keysEarnedToday || 0,
                  currentIncorrectStreak: userData.currentIncorrectStreak || 0
                }).catch(err => console.error('Error updating progress:', err));
              }

              // Save quiz results to Firebase if logged in
              if (currentUser?.uid) {
                addQuizResult(currentUser.uid, {
                  type: 'spelling-bee',
                  score: results.score,
                  questionsAnswered: results.questionsAnswered,
                  bestStreak: results.bestStreak,
                  hintsUsed: results.hintsUsed,
                  points: pointsEarned,
                  timestamp: new Date().toISOString()
                }).catch(err => console.error('Error saving spelling bee result:', err));
              }

              showToast(` Spelling Bee Complete!\n\nScore: ${results.score}\n+${pointsEarned} points\n\n New Balance: ${newTotalPoints} points`, 'success');
              setCurrentView('home');
            }}
            onCancel={() => setCurrentView('home')}
          />
        )}
        {currentView === 'challenge-ladders' && (
          <ChallengeLadders
            onBack={() => setCurrentView('bonus-quizzes')}
            userData={userData}
            setUserData={setUserData}
            onStartQuiz={(ladderInfo) => {
              // Start a ladder challenge quiz
              console.log('Starting ladder challenge:', ladderInfo);
              showToast(`Challenge started!\n\nTime limit: ${ladderInfo.timeLimit}s\nPoints reward: ${ladderInfo.pointReward}`, 'success');
              // You can integrate this with the quiz system
            }}
          />
        )}
        {currentView === 'biblical-or-nah' && (
          <BiblicalOrNah
            onBack={() => setCurrentView('bonus-quizzes')}
            userId={currentUser?.uid}
            userData={userData}
            setUserData={setUserData}
          />
        )}
        {currentView === 'words-of-jesus' && (
          <WordsOfJesus
            onComplete={(results) => {
              // Calculate points for Words of Jesus quiz
              const pointsEarned = results.score;
              const isCorrect = results.correctAnswers > 0;

              // Update streak data
              const newStreak = updateStreakData(isCorrect, 'words-of-jesus', 'N/A', pointsEarned);
              const newTotalPoints = Math.max(0, userData.totalPoints + pointsEarned);
              const newQuizzesCompleted = userData.quizzesCompleted + 1;

              // Update user data
              setUserData(prev => ({
                ...prev,
                totalPoints: newTotalPoints,
                quizzesCompleted: newQuizzesCompleted,
                currentStreak: newStreak !== null ? newStreak : prev.currentStreak,
                wordsOfJesusCompleted: (prev.wordsOfJesusCompleted || 0) + 1,
                wordsOfJesusCorrect: (prev.wordsOfJesusCorrect || 0) + results.correctAnswers
              }));

              // Save to Firebase if logged in
              if (currentUser?.uid) {
                updateUserProgress(currentUser.uid, {
                  totalPoints: newTotalPoints,
                  quizzesCompleted: newQuizzesCompleted,
                  currentStreak: newStreak !== null ? newStreak : userData.currentStreak,
                  streakData: readStreakData(),
                  keys: userData.keys || 0,
                  keysEarnedToday: userData.keysEarnedToday || 0,
                  currentIncorrectStreak: userData.currentIncorrectStreak || 0
                }).catch(err => console.error('Error updating progress:', err));
              }

              // Save quiz results to Firebase if logged in
              if (currentUser?.uid) {
                addQuizResult(currentUser.uid, {
                  type: 'words-of-jesus',
                  score: results.score,
                  correctAnswers: results.correctAnswers,
                  totalQuestions: results.totalQuestions,
                  accuracy: results.accuracy,
                  timeUsed: results.timeUsed,
                  points: pointsEarned,
                  timestamp: new Date().toISOString()
                }).catch(err => console.error('Error saving Words of Jesus result:', err));
              }

              showToast(`️ Words of Jesus Quiz Complete!\n\nScore: ${results.score} points\nAccuracy: ${results.accuracy}%\n\n New Balance: ${userData.totalPoints + pointsEarned} points`, 'success');
              setCurrentView('home');
            }}
            onCancel={() => setCurrentView('home')}
          />
        )}
        {currentView === 'word-search' && (
          <BibleWordSearch
            onBack={() => setCurrentView('bonus-quizzes')}
            userId={currentUser?.uid}
            userData={userData}
            setUserData={setUserData}
          />
        )}
        {currentView === 'crossword' && (
          <BiblicalCrossword
            onBack={() => setCurrentView('bonus-quizzes')}
            userId={currentUser?.uid}
            userData={userData}
            setUserData={setUserData}
          />
        )}
        {currentView === 'book-order-quiz' && (
          <BookOrderQuiz
            onComplete={(results) => {
              // Calculate points for Book Order quiz
              const userLevel = userData.currentLevel || 'Beginner';
              const levelMultiplier = POINT_SYSTEM.DIFFICULTY_MULTIPLIERS[userLevel]?.multiplier || 1.0;
              const rawPoints = results.pointsEarned ?? results.score ?? 0;
              const pointsEarned = Math.max(0, Math.floor(rawPoints * levelMultiplier));
              const isCorrect = results.score > 0;

              // Update streak data
              const newStreak = updateStreakData(isCorrect, 'book-order', 'N/A', pointsEarned);
              const newTotalPoints = Math.max(0, userData.totalPoints + pointsEarned);
              const newQuizzesCompleted = userData.quizzesCompleted + 1;

              // Update user data
              setUserData(prev => ({
                ...prev,
                totalPoints: newTotalPoints,
                quizzesCompleted: newQuizzesCompleted,
                currentStreak: newStreak !== null ? newStreak : prev.currentStreak
              }));

              // Save to Firebase if logged in
              if (currentUser?.uid) {
                updateUserProgress(currentUser.uid, {
                  totalPoints: newTotalPoints,
                  quizzesCompleted: newQuizzesCompleted,
                  currentStreak: newStreak !== null ? newStreak : userData.currentStreak,
                  streakData: readStreakData(),
                  keys: userData.keys || 0,
                  keysEarnedToday: userData.keysEarnedToday || 0,
                  currentIncorrectStreak: userData.currentIncorrectStreak || 0
                }).catch(err => console.error('Error updating progress:', err));
              }

              // Save quiz results
              if (results.score > 0 && currentUser?.uid) {
                addQuizResult(currentUser.uid, {
                  type: 'book-order',
                  score: results.score,
                  questionsAnswered: results.questionsAnswered,
                  bestStreak: results.bestStreak,
                  points: pointsEarned,
                  timestamp: new Date().toISOString()
                }).catch(err => console.error('Error saving book order result:', err));
              }

              showToast(` Book Order Quiz Complete!\n\nScore: ${results.score} pts\n+${pointsEarned} points\n\n New Balance: ${userData.totalPoints + pointsEarned} points`, 'success');
              setCurrentView('home');
            }}
            onCancel={() => setCurrentView('home')}
          />
        )}
        {currentView === 'storyline-quiz' && (
          <StorylineQuiz
            userLevel={userData.currentLevel || 'Beginner'}
            onComplete={(results) => {
              // Calculate points for Storyline Quiz
              const pointsEarned = results.score || 0;
              const isCorrect = results.score > 0;

              // Update streak data
              const newStreak = updateStreakData(isCorrect, 'storyline-quiz', results.packId || 'N/A', pointsEarned);
              const newTotalPoints = Math.max(0, userData.totalPoints + pointsEarned);
              const newQuizzesCompleted = userData.quizzesCompleted + 1;

              // Update user data
              setUserData(prev => ({
                ...prev,
                totalPoints: newTotalPoints,
                quizzesCompleted: newQuizzesCompleted,
                currentStreak: newStreak !== null ? newStreak : prev.currentStreak
              }));

              // Save to Firebase if logged in
              if (currentUser?.uid) {
                updateUserProgress(currentUser.uid, {
                  totalPoints: newTotalPoints,
                  quizzesCompleted: newQuizzesCompleted,
                  currentStreak: newStreak !== null ? newStreak : userData.currentStreak,
                  streakData: readStreakData(),
                  keys: userData.keys || 0,
                  keysEarnedToday: userData.keysEarnedToday || 0,
                  currentIncorrectStreak: userData.currentIncorrectStreak || 0
                }).catch(err => console.error('Error updating progress:', err));
              }

              // Save quiz results to Firebase if logged in
              if (currentUser?.uid) {
                addQuizResult(currentUser.uid, {
                  type: 'storyline-quiz',
                  packId: results.packId,
                  score: results.score,
                  perfect: results.perfect,
                  timeLeft: results.timeLeft,
                  points: pointsEarned,
                  timestamp: new Date().toISOString()
                }).catch(err => console.error('Error saving storyline result:', err));
              }

              showToast(` Storyline Quiz Complete!\n\nScore: ${results.score} points\n${results.perfect ? ' Perfect Order!' : ''}\n\n New Balance: ${userData.totalPoints + pointsEarned} points`, 'success');
            }}
            onBack={() => setCurrentView('bonus-quizzes')}
          />
        )}
        {currentView === 'sword-drill-ultimate' && (
          <SwordDrillUltimate
            userLevel={userData.currentLevel || 'Beginner'}
            verseProgress={userData.verseProgress || {}}
            getLocalVerseByReference={(ref) => getLocalVerseByReference(normalizeTranslation(userData.selectedTranslation), ref)}
            onComplete={(results) => {
              // Fade out background music
              fadeOutMusic();

              // Calculate points for Sword Drill Ultimate
              const userLevel = userData.currentLevel || 'Beginner';
              const basePoints = POINT_SYSTEM.BASE_QUIZ_POINTS['sword-drill-ultimate'] || 50;
              const levelMultiplier = POINT_SYSTEM.DIFFICULTY_MULTIPLIERS[userLevel]?.multiplier || 1.0;
              const pointsEarned = Math.floor(basePoints * levelMultiplier * (results.score / 100));
              const isCorrect = results.score > 0;

              // Update streak data
              const newStreak = updateStreakData(isCorrect, 'sword-drill-ultimate', 'N/A', pointsEarned);
              const newTotalPoints = Math.max(0, userData.totalPoints + pointsEarned);
              const newQuizzesCompleted = userData.quizzesCompleted + 1;

              // Update user data
              setUserData(prev => ({
                ...prev,
                totalPoints: newTotalPoints,
                quizzesCompleted: newQuizzesCompleted,
                currentStreak: newStreak !== null ? newStreak : prev.currentStreak
              }));

              // Save to Firebase if logged in
              if (currentUser?.uid) {
                updateUserProgress(currentUser.uid, {
                  totalPoints: newTotalPoints,
                  quizzesCompleted: newQuizzesCompleted,
                  currentStreak: newStreak !== null ? newStreak : userData.currentStreak,
                  streakData: readStreakData(),
                  keys: userData.keys || 0,
                  keysEarnedToday: userData.keysEarnedToday || 0,
                  currentIncorrectStreak: userData.currentIncorrectStreak || 0
                }).catch(err => console.error('Error updating progress:', err));
              }

              // Save quiz results
              if (results.score > 0 && currentUser?.uid) {
                addQuizResult(currentUser.uid, {
                  type: 'sword-drill-ultimate',
                  score: results.score,
                  grade: results.grade,
                  details: results.details,
                  points: pointsEarned,
                  timestamp: new Date().toISOString()
                }).catch(err => console.error('Error saving Sword Drill result:', err));
              }

              showToast(`️ Sword Drill Ultimate Complete!\n\nGrade: ${results.grade}\nScore: ${results.score}%\n+${pointsEarned} points\n\n New Balance: ${userData.totalPoints + pointsEarned} points`, 'success');
              setCurrentView('home');
            }}
            onCancel={() => {
              // Fade out background music on cancel
              fadeOutMusic();
              setCurrentView('home');
            }}
          />
        )}
        {currentView === 'verse-detective' && verseDetectiveData && (
          <EnhancedReviewMultipleChoice
            verse={verseDetectiveData.verse.text}
            reference={verseDetectiveData.verse.reference}
            correctReference={verseDetectiveData.verse.reference}
            wrongReferences={verseDetectiveData.wrongReferences}
            isPersonalVerse={verseDetectiveData.isPersonalVerse}
            onComplete={(results) => {
            const isPersonal = verseDetectiveData.isPersonalVerse;
            const canEarn = verseDetectiveData.canEarnPoints;
            let pointsEarned = results.pointsEarned || 0;
            const newQuizzesCompleted = (userData.quizzesCompleted || 0) + 1;
            let updatedVerseDetectiveCompleted = (userData.verseDetectiveCompleted || 0) + 1;
            let updatedVerseDetectiveCorrect = (userData.verseDetectiveCorrect || 0) + (results.success ? 1 : 0);
            let updatedCompletions = null;
            let newStreakValue = userData.currentStreak || 0;

            // Cap points for personal verses
            if (isPersonal) {
              if (canEarn && results.success) {
                // Personal verses award max 5 points
                  pointsEarned = Math.min(5, Math.max(0, pointsEarned));
                } else if (!canEarn && results.success) {
                  // Over daily limit - no points
                  pointsEarned = 0;
                } else if (!results.success) {
                  // Wrong answer penalty capped at -10 for personal verses
                  pointsEarned = -10;
                }

              // Update daily completion count
              const today = new Date().toISOString().split('T')[0];
              updatedCompletions = { ...(userData.personalVerseDetectiveCompletions || {}) };
              updatedCompletions[today] = (updatedCompletions[today] || 0) + 1;

              // Update streak data
              const newStreak = updateStreakData(results.success, 'personal-verse-detective', results.reference, pointsEarned);
              newStreakValue = newStreak !== null ? newStreak : userData.currentStreak;

              personalBankSync.recordReview(verseDetectiveData.verse.personalReviewKey, Boolean(results.success) && !(results.hintsUsed > 0), verseDetectiveData.personalReviewAttemptId, Date.now(), verseDetectiveData.verse.personalBankScope);
              setUserData(prev => ({
                ...prev,
                totalPoints: Math.max(0, prev.totalPoints + pointsEarned),
                quizzesCompleted: newQuizzesCompleted,
                currentStreak: newStreakValue,
                personalVerseDetectiveCompletions: updatedCompletions,
                verseDetectiveCompleted: updatedVerseDetectiveCompleted,
                verseDetectiveCorrect: updatedVerseDetectiveCorrect
              }));
            } else {
              // Regular verse detective
              // Update streak data
              const newStreak = updateStreakData(results.success, 'verse-detective', results.reference, pointsEarned);
              newStreakValue = newStreak !== null ? newStreak : userData.currentStreak;

              setUserData(prev => ({
                ...prev,
                totalPoints: Math.max(0, prev.totalPoints + pointsEarned),
                quizzesCompleted: newQuizzesCompleted,
                currentStreak: newStreakValue,
                verseDetectiveCompleted: updatedVerseDetectiveCompleted,
                verseDetectiveCorrect: updatedVerseDetectiveCorrect
              }));
            }

            const newTotalPoints = Math.max(0, userData.totalPoints + pointsEarned);
            if (currentUser?.uid) {
              updateUserProgress(currentUser.uid, {
                totalPoints: newTotalPoints,
                quizzesCompleted: newQuizzesCompleted,
                currentStreak: newStreakValue,
                streakData: readStreakData(),
                verseDetectiveCompleted: updatedVerseDetectiveCompleted,
                verseDetectiveCorrect: updatedVerseDetectiveCorrect,
                keys: userData.keys || 0,
                keysEarnedToday: userData.keysEarnedToday || 0,
                currentIncorrectStreak: userData.currentIncorrectStreak || 0,
                ...(updatedCompletions ? { personalVerseDetectiveCompletions: updatedCompletions } : {})
              }).catch(err => console.error('Error updating progress (verse detective):', err));
            }

              // Save quiz results
              if ((results.success || pointsEarned !== 0) && currentUser?.uid) {
                addQuizResult(currentUser.uid, {
                  type: isPersonal ? 'personal-verse-detective' : 'verse-detective',
                  reference: results.reference,
                  success: results.success,
                  points: pointsEarned,
                  completionTime: results.completionTime,
                  hintsUsed: results.hintsUsed,
                  timestamp: new Date().toISOString()
                }).catch(err => console.error('Error saving verse detective result:', err));
              }

              // Show completion message
              let message = ` ${isPersonal ? 'Personal' : ''} Verse Detective Complete!\n\n${results.success ? ' Case Solved!' : ' Incorrect'}`;
              if (pointsEarned !== 0) {
                message += `\n${pointsEarned > 0 ? '+' : ''}${pointsEarned} points`;
              } else if (isPersonal && !canEarn && results.success) {
                message += `\n Daily limit reached (3/3)\nNo points awarded, but great practice!`;
              }
              message += `\n\n New Balance: ${Math.max(0, userData.totalPoints + pointsEarned)} points`;

              if (isPersonal && canEarn && results.success) {
                const completionsAfter = (verseDetectiveData.completionsToday || 0) + 1;
                message += `\n\n Personal Verse Detective: ${completionsAfter}/3 today`;
              }

              showToast(message, 'success');
              setVerseDetectiveData(null);
              setCurrentView(verseDetectiveData.verse.dailyReview ? 'personal-verse-bank' : 'home');
            }}
            onSkip={() => {
              setVerseDetectiveData(null);
              setCurrentView(verseDetectiveData.verse.dailyReview ? 'personal-verse-bank' : 'home');
            }}
            userPoints={userData.totalPoints}
            isPaidMode={true}
            completionHistory={[]}
            onPurchaseHint={(cost) => {
              playChaChing();
              const hintPurchase = {
                timestamp: Date.now(),
                cost: cost,
                quizType: 'verse-detective'
              };
              setUserData(prev => ({
                ...prev,
                totalPoints: Math.max(0, prev.totalPoints - cost),
                hintPurchases: [...(prev.hintPurchases || []), hintPurchase]
              }));
              if (currentUser?.uid) {
                updateUserProgress(currentUser.uid, {
                  totalPoints: Math.max(0, userData.totalPoints - cost),
                  hintPurchases: [...(userData.hintPurchases || []), hintPurchase]
                }).catch(err => console.error('Error updating hint purchase:', err));
              }
            }}
          />
        )}
        {currentView === 'greek-course' && (
          <CourseWithFocus
            CourseComponent={KoineGreekCourse}
            courseProps={{
              onComplete: (results) => {
                console.log('Greek course results:', results);

                // Award points for course completion
                let pointsEarned = 0;
                if (results.type === 'lesson') {
                  pointsEarned = awardBonusPoints('courseLesson');
                  showToast(` Lesson Complete!\n\n+${pointsEarned} points earned!\n\nGreat work on completing this lesson!`, 'success');

                  // Track lesson completion
                  recordQuizAttempt({
                    verseReference: results.lessonTitle || 'Greek Lesson',
                    type: 'greek-lesson',
                    correct: true,
                    points: pointsEarned
                  });
                } else if (results.type === 'level') {
                  pointsEarned = awardBonusPoints('courseLevel');
                  showToast(` Level Complete!\n\n+${pointsEarned} points earned!\n\nYou've mastered this level!`, 'success');

                  // Track level completion
                  recordQuizAttempt({
                    verseReference: results.levelTitle || 'Greek Level',
                    type: 'greek-level',
                    correct: true,
                    points: pointsEarned
                  });
                } else if (results.type === 'course') {
                  pointsEarned = awardBonusPoints('courseComplete');
                  showToast(` Course Complete!\n\n+${pointsEarned} points earned!\n\nCongratulations on completing the Greek course!`, 'success');

                  // Track course completion
                  recordQuizAttempt({
                    verseReference: 'Greek Course',
                    type: 'greek-course',
                    correct: true,
                    points: pointsEarned
                  });
                }

                setUserData(prev => ({
                  ...prev,
                  totalPoints: prev.totalPoints + pointsEarned
                }));

                setCurrentView('home');
              },
              onCancel: () => setCurrentView('home'),
              userId: currentUser?.uid,
              userData: userData,
              setUserData: setUserData,
              initialLocation: userData.lastCourseLocation,
              onLocationChange: persistCourseLocation
            }}
            courseName="koine-greek"
            isExam={false}
            onExit={() => setCurrentView('home')}
          />
        )}
        {currentView === 'hebrew-course' && (
          <CourseWithFocus
            CourseComponent={AncientHebrewCourse}
            courseProps={{
              onComplete: (results) => {
                console.log('Hebrew course results:', results);

                // Award points for course completion
                let pointsEarned = 0;
                if (results.type === 'lesson') {
                  pointsEarned = awardBonusPoints('courseLesson');
                  showToast(` Lesson Complete!\n\n+${pointsEarned} points earned!\n\nGreat work on completing this lesson!`, 'success');

                  // Track lesson completion
                  recordQuizAttempt({
                    verseReference: results.lessonTitle || 'Hebrew Lesson',
                    type: 'hebrew-lesson',
                    correct: true,
                    points: pointsEarned
                  });
                } else if (results.type === 'level') {
                  pointsEarned = awardBonusPoints('courseLevel');
                  showToast(` Level Complete!\n\n+${pointsEarned} points earned!\n\nYou've mastered this level!`, 'success');

                  // Track level completion
                  recordQuizAttempt({
                    verseReference: results.levelTitle || 'Hebrew Level',
                    type: 'hebrew-level',
                    correct: true,
                    points: pointsEarned
                  });
                } else if (results.type === 'course') {
                  pointsEarned = awardBonusPoints('courseComplete');
                  showToast(` Course Complete!\n\n+${pointsEarned} points earned!\n\nCongratulations on completing the Hebrew course!`, 'success');

                  // Track course completion
                  recordQuizAttempt({
                    verseReference: 'Hebrew Course',
                    type: 'hebrew-course',
                    correct: true,
                    points: pointsEarned
                  });
                }

                setUserData(prev => ({
                  ...prev,
                  totalPoints: prev.totalPoints + pointsEarned
                }));

                setCurrentView('home');
              },
              onCancel: () => setCurrentView('home'),
              userId: currentUser?.uid,
              userData: userData,
              setUserData: setUserData,
              initialLocation: userData.lastCourseLocation,
              onLocationChange: persistCourseLocation
            }}
            courseName="ancient-hebrew"
            isExam={false}
            onExit={() => setCurrentView('home')}
          />
        )}
        {currentView === 'paleo-hebrew-course' && (
          <CourseWithFocus
            CourseComponent={PaleoHebrewCourse}
            courseProps={{
              onComplete: (results) => {
                console.log('Paleo Hebrew course results:', results);

                // Award points for course completion
                let pointsEarned = 0;
                if (results.type === 'lesson') {
                  pointsEarned = awardBonusPoints('courseLesson');
                  showToast(` Lesson Complete!\n\n+${pointsEarned} points earned!\n\nGreat work on completing this lesson!`, 'success');

                  // Track lesson completion
                  recordQuizAttempt({
                    verseReference: results.lessonTitle || 'Paleo Hebrew Lesson',
                    type: 'paleo-hebrew-lesson',
                    correct: true,
                    points: pointsEarned
                  });
                } else if (results.type === 'level') {
                  pointsEarned = awardBonusPoints('courseLevel');
                  showToast(` Level Complete!\n\n+${pointsEarned} points earned!\n\nYou've mastered this level!`, 'success');

                  // Track level completion
                  recordQuizAttempt({
                    verseReference: results.levelTitle || 'Paleo Hebrew Level',
                    type: 'paleo-hebrew-level',
                    correct: true,
                    points: pointsEarned
                  });
                } else if (results.type === 'course') {
                  pointsEarned = awardBonusPoints('courseComplete');
                  showToast(` Course Complete!\n\n+${pointsEarned} points earned!\n\nCongratulations on completing the Paleo Hebrew course!`, 'success');

                  // Track course completion
                  recordQuizAttempt({
                    verseReference: 'Paleo Hebrew Course',
                    type: 'paleo-hebrew-course',
                    correct: true,
                    points: pointsEarned
                  });
                }

                setUserData(prev => ({
                  ...prev,
                  totalPoints: prev.totalPoints + pointsEarned
                }));

                setCurrentView('home');
              },
              onCancel: () => setCurrentView('home'),
              userId: currentUser?.uid,
              userData: userData,
              setUserData: setUserData,
              initialLocation: userData.lastCourseLocation,
              onLocationChange: persistCourseLocation
            }}
            courseName="paleo-hebrew"
            isExam={false}
            onExit={() => setCurrentView('home')}
          />
        )}
        {currentView === 'amharic-course' && (
          <CourseWithFocus
            CourseComponent={AmharicCourse}
            courseProps={{
              onComplete: (results) => {
                console.log('Amharic course results:', results);

                // Award 100 points for lessons, quiz, and levels
                const pointsEarned = results.points || 100;

                if (results.type === 'lesson') {
                  showToast(` Amharic Lesson Complete!\n\n+${pointsEarned} points earned!\n\n mastery in progress!`, 'success');
                } else if (results.type === 'level') {
                  showToast(` Level Complete!\n\n+${pointsEarned} points earned!\n\n! (Success!) You've mastered ${results.levelTitle}!`, 'success');
                } else if (results.type === 'quiz') {
                  showToast(` Quiz Complete!\n\n+${pointsEarned} points earned!\n\nScore: ${results.score}%`, 'success');
                }

                setUserData(prev => ({
                  ...prev,
                  totalPoints: prev.totalPoints + pointsEarned
                }));

                // Track completion
                recordQuizAttempt({
                  verseReference: `Amharic ${results.type}`,
                  type: 'amharic-course',
                  correct: true,
                  points: pointsEarned
                });
              },
              onCancel: () => setCurrentView('home'),
              userId: currentUser?.uid,
              userData: userData,
              setUserData: setUserData,
              initialLocation: userData.lastCourseLocation,
              onLocationChange: persistCourseLocation
            }}
            courseName="amharic"
            isExam={false}
            onExit={() => setCurrentView('home')}
          />
        )}
        {currentView === 'aramaic-course' && (
          <CourseWithFocus
            CourseComponent={AramaicCourse}
            courseProps={{
              onComplete: (results) => {
                console.log('Aramaic course results:', results);

                // Award 100 points for lessons and levels
                const pointsEarned = results.points || 100;

                if (results.type === 'lesson') {
                  showToast(` Aramaic Lesson Complete!\n\n+${pointsEarned} points earned!\n\nܐܪܡܝܐ - The language of Jesus!`, 'success');
                } else if (results.type === 'level') {
                  showToast(` Level Complete!\n\n+${pointsEarned} points earned!\n\nܫܦܝܪ! (Excellent!) You've mastered ${results.levelTitle}!`, 'success');
                }

                setUserData(prev => ({
                  ...prev,
                  totalPoints: prev.totalPoints + pointsEarned
                }));

                // Track completion
                recordQuizAttempt({
                  verseReference: `Aramaic ${results.type}`,
                  type: 'aramaic-course',
                  correct: true,
                  points: pointsEarned
                });
              },
              onCancel: () => setCurrentView('home'),
              userId: currentUser?.uid,
              userData: userData,
              setUserData: setUserData,
              initialLocation: userData.lastCourseLocation,
              onLocationChange: persistCourseLocation
            }}
            courseName="aramaic"
            isExam={false}
            onExit={() => setCurrentView('home')}
          />
        )}
        {currentView === 'hermeneutics-course' && (
          <CourseWithFocus
            CourseComponent={HermeneuticsCourse}
            courseProps={{
              onComplete: (results) => {
                console.log('Hermeneutics course results:', results);

                // Award points for course completion
                if (results.type === 'lesson') {
                  // Use the new one-time reward system for lessons
                  const result = awardCourseSectionPoints(
                    userData,
                    setUserData,
                    'hermeneutics',
                    `${results.level}-${results.lessonId}`,
                    results.lessonTitle
                  );
                  showToast(result.message, 'success');
                } else if (results.type === 'course-level') {
                  const pointsEarned = awardBonusPoints('courseLevel');
                  showToast(` Level Complete!\n\n+${pointsEarned} points earned!\n\nYou've mastered this level!`, 'success');
                  setUserData(prev => ({
                    ...prev,
                    totalPoints: prev.totalPoints + pointsEarned
                  }));
                } else if (results.type === 'course') {
                  const pointsEarned = awardBonusPoints('courseComplete');
                  showToast(` Course Complete!\n\n+${pointsEarned} points earned!\n\nCongratulations on completing the Hermeneutics course!`, 'success');
                  setUserData(prev => ({
                    ...prev,
                    totalPoints: prev.totalPoints + pointsEarned
                  }));
                }

                // Don't navigate away, stay in the course
              },
              onCancel: () => setCurrentView('home'),
              userId: currentUser?.uid,
              userData: userData,
              setUserData: setUserData
            }}
            courseName="hermeneutics"
            isExam={false}
            onExit={() => setCurrentView('home')}
          />
        )}
        {currentView === 'kings-of-israel-course' && (
          <CourseWithFocus
            CourseComponent={KingsOfIsraelCourse}
            courseProps={{
              onComplete: (results) => {
                console.log('Kings of Israel course results:', results);

                // Award points for completing kings
                let pointsEarned = 0;
                if (results.type === 'level') {
                  pointsEarned = awardBonusPoints('courseLevel');
                  const levelName = results.level.charAt(0).toUpperCase() + results.level.slice(1);
                  showToast(` ${levelName} Level Complete!\n\n+${pointsEarned} points earned!\n\nYou've learned about ${results.kings} kings of Israel!`, 'success');
                }

                setUserData(prev => ({
                  ...prev,
                  totalPoints: prev.totalPoints + pointsEarned,
                  quizzesCompleted: prev.quizzesCompleted + 1
                }));

                setCurrentView('home');
              },
              onCancel: () => setCurrentView('home'),
              userId: currentUser?.uid,
              userData: userData,
              setUserData: setUserData
            }}
            courseName="kings-of-israel"
            isExam={false}
            onExit={() => setCurrentView('home')}
          />
        )}
        {currentView === 'church-history-course' && (
          <CourseWithFocus
            CourseComponent={ChurchHistoryCourse}
            courseProps={{
              onComplete: (results) => {
                console.log('Church History course results:', results);

                // Award points for course completion
                let pointsEarned = 0;
                if (results.type === 'lesson') {
                  pointsEarned = awardBonusPoints('courseLesson');
                  showToast(` Lesson Complete!\n\n+${pointsEarned} points earned!\n\nGreat work on completing this lesson!`, 'success');
                } else if (results.type === 'level') {
                  pointsEarned = awardBonusPoints('courseLevel');
                  showToast(` Level Complete!\n\n+${pointsEarned} points earned!\n\nYou've mastered this level!`, 'success');
                } else if (results.type === 'course') {
                  pointsEarned = awardBonusPoints('courseComplete');
                  showToast(` Course Complete!\n\n+${pointsEarned} points earned!\n\nCongratulations on completing the Church History & Bible Culture course!`, 'success');
                }

                setUserData(prev => ({
                  ...prev,
                  totalPoints: prev.totalPoints + pointsEarned
                }));

                setCurrentView('home');
              },
              onCancel: () => setCurrentView('home'),
              userId: currentUser?.uid,
              userData: userData,
              setUserData: setUserData
            }}
            courseName="church-history"
            isExam={false}
            onExit={() => setCurrentView('home')}
          />
        )}
        {currentView === 'textual-criticism-course' && (
          <CourseWithFocus
            CourseComponent={TextualCriticismCourse}
            courseProps={{
              onComplete: (results) => {
                console.log('Textual Criticism course results:', results);

                // Award points for course completion
                let pointsEarned = 0;
                if (results.type === 'module') {
                  pointsEarned = awardBonusPoints('courseLesson');
                  showToast(` Module Complete!\n\n+${pointsEarned} points earned!\n\nGreat work on completing this module!`, 'success');
                } else if (results.type === 'course') {
                  pointsEarned = awardBonusPoints('courseComplete');
                  showToast(` Course Complete!\n\n+${pointsEarned} points earned!\n\nCongratulations on completing the Textual Criticism course!`, 'success');
                }

                setUserData(prev => ({
                  ...prev,
                  totalPoints: prev.totalPoints + pointsEarned
                }));

                setCurrentView('home');
              },
              onCancel: () => setCurrentView('home'),
              userId: currentUser?.uid,
              userData: userData,
              setUserData: setUserData
            }}
            courseName="textual-criticism"
            isExam={false}
            onExit={() => setCurrentView('home')}
          />
        )}
        {currentView === 'apologetics-course' && (
          <CourseWithFocus
            CourseComponent={ApologeticsCourse}
            courseProps={{
              onComplete: (results) => {
                console.log('Apologetics course results:', results);

                // Award points for lesson completion
                const pointsEarned = awardBonusPoints('courseLesson');
                showToast(` Lesson Complete!\n\n+${pointsEarned} points earned!\n\nGreat work on completing this apologetics lesson!`, 'success');

                setUserData(prev => ({
                  ...prev,
                  totalPoints: prev.totalPoints + pointsEarned
                }));

                // Don't navigate away, stay in course
              },
              onCancel: () => setCurrentView('home'),
              userId: currentUser?.uid,
              userData: userData,
              setUserData: setUserData
            }}
            courseName="apologetics"
            isExam={false}
            onExit={() => setCurrentView('home')}
          />
        )}
        {currentView === 'biblical-canon-course' && (
          <CourseWithFocus
            CourseComponent={BiblicalCanonCourse}
            courseProps={{
              onComplete: (results) => {
                console.log('Biblical Canon course results:', results);

                // Award points for lesson completion
                const pointsEarned = awardBonusPoints('courseLesson');
                showToast(` Lesson Complete!\n\n+${pointsEarned} points earned!\n\nGreat work on completing this Biblical Canon lesson!`, 'success');

                setUserData(prev => ({
                  ...prev,
                  totalPoints: prev.totalPoints + pointsEarned
                }));

                // Don't navigate away, stay in course
              },
              onCancel: () => setCurrentView('home'),
              userId: currentUser?.uid,
              userData: userData,
              setUserData: setUserData
            }}
            courseName="biblical-canon"
            isExam={false}
            onExit={() => setCurrentView('home')}
          />
        )}
        {currentView === 'world-religions-course' && (
          <CourseWithFocus
            CourseComponent={WorldReligionsCourse}
            courseProps={{
              onComplete: (results) => {
                console.log('World Religions course results:', results);

                const pointsEarned = awardBonusPoints('courseLesson');
                showToast(` Lesson Complete!\n\n+${pointsEarned} points earned!\n\nGreat work on completing this World Religions lesson!`, 'success');

                setUserData(prev => ({
                  ...prev,
                  totalPoints: prev.totalPoints + pointsEarned
                }));
              },
              onCancel: () => setCurrentView('home'),
              userId: currentUser?.uid,
              userData: userData,
              setUserData: setUserData
            }}
            courseName="world-religions"
            isExam={false}
            onExit={() => setCurrentView('home')}
          />
        )}
        {currentView === 'biblical-archaeology-course' && (
          <CourseWithFocus
            CourseComponent={BiblicalArchaeologyCourse}
            courseProps={{
              onComplete: (results) => {
                console.log('Biblical Archaeology course results:', results);

                // Award points for lesson completion
                const pointsEarned = awardBonusPoints('courseLesson');
                showToast(` Lesson Complete!\n\n+${pointsEarned} points earned!\n\nGreat work on completing this Biblical Archaeology lesson!`, 'success');

                setUserData(prev => ({
                  ...prev,
                  totalPoints: prev.totalPoints + pointsEarned
                }));

                // Don't navigate away, stay in course
              },
              onCancel: () => setCurrentView('home'),
              userId: currentUser?.uid,
              userData: userData,
              setUserData: setUserData
            }}
            courseName="biblical-archaeology"
            isExam={false}
            onExit={() => setCurrentView('home')}
          />
        )}
        {currentView === 'demonology-course' && (
          <CourseWithFocus
            CourseComponent={DemonologyCourse}
            courseProps={{
              onComplete: (results) => {
                console.log('Demonology course results:', results);

                // Award points for lesson completion
                const pointsEarned = awardBonusPoints('courseLesson');
                showToast(` Lesson Complete!\n\n+${pointsEarned} points earned!\n\nGreat work on completing this Demonology lesson!`, 'success');

                setUserData(prev => ({
                  ...prev,
                  totalPoints: prev.totalPoints + pointsEarned
                }));

                // Don't navigate away, stay in course
              },
              onCancel: () => setCurrentView('home'),
              userId: currentUser?.uid,
              userData: userData,
              setUserData: setUserData
            }}
            courseName="demonology"
            isExam={false}
            onExit={() => setCurrentView('home')}
          />
        )}
        {currentView === 'mosaic-law-course' && (
          <CourseWithFocus
            CourseComponent={MosaicLawCourse}
            courseProps={{
              onComplete: (results) => {
                console.log('Mosaic Law course results:', results);

                // Award points for lesson completion
                const pointsEarned = awardBonusPoints('courseLesson');
                showToast(` Lesson Complete!\n\n+${pointsEarned} points earned!\n\nGreat work on completing this Mosaic Law lesson!`, 'success');

                setUserData(prev => ({
                  ...prev,
                  totalPoints: prev.totalPoints + pointsEarned
                }));

                // Don't navigate away, stay in course
              },
              onCancel: () => setCurrentView('home'),
              userId: currentUser?.uid,
              userData: userData,
              setUserData: setUserData
            }}
            courseName="mosaic-law"
            isExam={false}
            onExit={() => setCurrentView('home')}
          />
        )}
        {currentView === 'feast-days-course' && (
          <CourseWithFocus
            CourseComponent={BiblicalFeastDaysCourse}
            courseProps={{
              onComplete: (results) => {
                console.log('Feast Days course results:', results);

                // Award points for lesson completion
                const pointsEarned = awardBonusPoints('courseLesson');
                showToast(` Lesson Complete!\n\n+${pointsEarned} points earned!\n\nGreat work on completing this Feast Days lesson!`, 'success');

                setUserData(prev => ({
                  ...prev,
                  totalPoints: prev.totalPoints + pointsEarned
                }));

                // Don't navigate away, stay in course
              },
              onCancel: () => setCurrentView('home'),
              userId: currentUser?.uid,
              userData: userData,
              setUserData: setUserData
            }}
            courseName="feast-days"
            isExam={false}
            onExit={() => setCurrentView('home')}
          />
        )}
        {currentView === 'second-temple-judaism-course' && (
          <CourseWithFocus
            CourseComponent={SecondTempleJudaismCourse}
            courseProps={{
              onComplete: (results) => {
                console.log('Second Temple Judaism course results:', results);
                const pointsEarned = awardBonusPoints('courseLesson');
                showToast(` Lesson Complete!\n\n+${pointsEarned} points earned!\n\nGreat work on completing this Second Temple Judaism lesson!`, 'success');
                setUserData(prev => ({ ...prev, totalPoints: prev.totalPoints + pointsEarned }));
              },
              onCancel: () => setCurrentView('home'),
              userId: currentUser?.uid,
              userData: userData,
              setUserData: setUserData
            }}
            courseName="second-temple-judaism"
            isExam={false}
            onExit={() => setCurrentView('home')}
          />
        )}
        {currentView === 'pneumatology-course' && (
          <CourseWithFocus
            CourseComponent={PneumatologyCourse}
            courseProps={{
              onComplete: (results) => {
                const pointsEarned = awardBonusPoints('courseLesson');
                showToast(` Lesson Complete!\n\n+${pointsEarned} points earned!\n\nGreat work on completing this Pneumatology lesson!`, 'success');
                setUserData(prev => ({ ...prev, totalPoints: prev.totalPoints + pointsEarned }));
              },
              onCancel: () => setCurrentView('home'),
              userId: currentUser?.uid,
              userData: userData,
              setUserData: setUserData
            }}
            courseName="pneumatology"
            isExam={false}
            onExit={() => setCurrentView('home')}
          />
        )}
        {currentView === 'christology-course' && (
          <CourseWithFocus
            CourseComponent={ChristologyCourse}
            courseProps={{
              onComplete: (results) => {
                const pointsEarned = awardBonusPoints('courseLesson');
                showToast(` Lesson Complete!\n\n+${pointsEarned} points earned!\n\nGreat work on completing this Christology lesson!`, 'success');
                setUserData(prev => ({ ...prev, totalPoints: prev.totalPoints + pointsEarned }));
              },
              onCancel: () => setCurrentView('home'),
              userId: currentUser?.uid,
              userData: userData,
              setUserData: setUserData
            }}
            courseName="christology"
            isExam={false}
            onExit={() => setCurrentView('home')}
          />
        )}
        {currentView === 'biblical-hermeneutics-course' && (
          <CourseWithFocus
            CourseComponent={BiblicalHermeneuticsCourse}
            courseProps={{
              onComplete: (results) => {
                const pointsEarned = awardBonusPoints('courseLesson');
                showToast(` Lesson Complete!\n\n+${pointsEarned} points earned!\n\nGreat work on completing this Biblical Hermeneutics lesson!`, 'success');
                setUserData(prev => ({ ...prev, totalPoints: prev.totalPoints + pointsEarned }));
              },
              onCancel: () => setCurrentView('home'),
              userId: currentUser?.uid,
              userData: userData,
              setUserData: setUserData
            }}
            courseName="biblical-hermeneutics"
            isExam={false}
            onExit={() => setCurrentView('home')}
          />
        )}
        {currentView === 'biblical-exegetical-methods-course' && (
          <CourseWithFocus
            CourseComponent={BiblicalExegeticalMethodsCourse}
            courseProps={{
              onComplete: (results) => {
                const pointsEarned = awardBonusPoints('courseLesson');
                showToast(` Lesson Complete!\n\n+${pointsEarned} points earned!\n\nGreat work on completing this Biblical Exegetical Methods lesson!`, 'success');
                setUserData(prev => ({ ...prev, totalPoints: prev.totalPoints + pointsEarned }));
              },
              onCancel: () => setCurrentView('home'),
              userId: currentUser?.uid,
              userData: userData,
              setUserData: setUserData
            }}
            courseName="biblical-exegetical-methods"
            isExam={false}
            onExit={() => setCurrentView('home')}
          />
        )}
        {currentView === 'old-testament-survey-course' && (
          <CourseWithFocus
            CourseComponent={OldTestamentSurveyCourse}
            courseProps={{
              onComplete: (results) => {
                const pointsEarned = awardBonusPoints('courseLesson');
                showToast(` Lesson Complete!\n\n+${pointsEarned} points earned!\n\nGreat work on completing this Old Testament Survey lesson!`, 'success');
                setUserData(prev => ({ ...prev, totalPoints: prev.totalPoints + pointsEarned }));
              },
              onCancel: () => setCurrentView('home'),
              userId: currentUser?.uid,
              userData: userData,
              setUserData: setUserData
            }}
            courseName="old-testament-survey"
            isExam={false}
            onExit={() => setCurrentView('home')}
          />
        )}
        {currentView === 'new-testament-survey-course' && (
          <CourseWithFocus
            CourseComponent={NewTestamentSurveyCourse}
            courseProps={{
              onComplete: (results) => {
                const pointsEarned = awardBonusPoints('courseLesson');
                showToast(` Lesson Complete!\n\n+${pointsEarned} points earned!\n\nGreat work on completing this New Testament Survey lesson!`, 'success');
                setUserData(prev => ({ ...prev, totalPoints: prev.totalPoints + pointsEarned }));
              },
              onCancel: () => setCurrentView('home'),
              userId: currentUser?.uid,
              userData: userData,
              setUserData: setUserData
            }}
            courseName="new-testament-survey"
            isExam={false}
            onExit={() => setCurrentView('home')}
          />
        )}
        {currentView === 'textual-transmission-course' && (
          <CourseWithFocus
            CourseComponent={TextualTransmissionCourse}
            courseProps={{
              onComplete: (results) => {
                const pointsEarned = awardBonusPoints('courseLesson');
                showToast(` Lesson Complete!\n\n+${pointsEarned} points earned!\n\nGreat work on completing this Textual Transmission lesson!`, 'success');
                setUserData(prev => ({ ...prev, totalPoints: prev.totalPoints + pointsEarned }));
              },
              onCancel: () => setCurrentView('home'),
              userId: currentUser?.uid,
              userData: userData,
              setUserData: setUserData
            }}
            courseName="textual-transmission"
            isExam={false}
            onExit={() => setCurrentView('home')}
          />
        )}
        {currentView === 'biblical-archaeology-associate-course' && (
          <CourseWithFocus
            CourseComponent={BiblicalArchaeologyCourse}
            courseProps={{
              onComplete: (results) => {
                const pointsEarned = awardBonusPoints('courseLesson');
                showToast(` Lesson Complete!\n\n+${pointsEarned} points earned!\n\nGreat work on completing this Biblical Archaeology lesson!`, 'success');
                setUserData(prev => ({ ...prev, totalPoints: prev.totalPoints + pointsEarned }));
              },
              onCancel: () => setCurrentView('home'),
              userId: currentUser?.uid,
              userData: userData,
              setUserData: setUserData
            }}
            courseName="biblical-archaeology"
            isExam={false}
            onExit={() => setCurrentView('home')}
          />
        )}
        {currentView === 'biblical-ethics-course' && (
          <CourseWithFocus
            CourseComponent={BiblicalEthicsCourse}
            courseProps={{
              onComplete: (results) => {
                const pointsEarned = awardBonusPoints('courseLesson');
                showToast(` Lesson Complete!\n\n+${pointsEarned} points earned!\n\nGreat work on completing this Biblical Ethics lesson!`, 'success');
                setUserData(prev => ({ ...prev, totalPoints: prev.totalPoints + pointsEarned }));
              },
              onCancel: () => setCurrentView('home'),
              userId: currentUser?.uid,
              userData: userData,
              setUserData: setUserData
            }}
            courseName="biblical-ethics"
            isExam={false}
            onExit={() => setCurrentView('home')}
          />
        )}
        {currentView === 'philosophy-associate-course' && (
          <CourseWithFocus
            CourseComponent={PhilosophyAssociateCourse}
            courseProps={{
              onComplete: (results) => {
                const pointsEarned = awardBonusPoints('courseLesson');
                showToast(` Lesson Complete!\n\n+${pointsEarned} points earned!\n\nGreat work on completing this Biblical Philosophy lesson!`, 'success');
                setUserData(prev => ({ ...prev, totalPoints: prev.totalPoints + pointsEarned }));
              },
              onCancel: () => setCurrentView('home'),
              userId: currentUser?.uid,
              userData: userData,
              setUserData: setUserData
            }}
            courseName="philosophy-associate"
            isExam={false}
            onExit={() => setCurrentView('home')}
          />
        )}
        {currentView === 'argumentation-course' && (
          <CourseWithFocus
            CourseComponent={ArgumentationCourse}
            courseProps={{
              onComplete: (results) => {
                const pointsEarned = awardBonusPoints('courseLesson');
                showToast(` Lesson Complete!\n\n+${pointsEarned} points earned!\n\nGreat work on completing this Christian Argumentation lesson!`, 'success');
                setUserData(prev => ({ ...prev, totalPoints: prev.totalPoints + pointsEarned }));
              },
              onCancel: () => setCurrentView('home'),
              userId: currentUser?.uid,
              userData: userData,
              setUserData: setUserData
            }}
            courseName="argumentation"
            isExam={false}
            onExit={() => setCurrentView('home')}
          />
        )}
        {currentView === 'eschatology-course' && (
          <CourseWithFocus
            CourseComponent={EschatologyCourse}
            courseProps={{
              onComplete: (results) => {
                const pointsEarned = awardBonusPoints('courseLesson');
                showToast(` Lesson Complete!\n\n+${pointsEarned} points earned!\n\nGreat work on completing this Biblical Eschatology lesson!`, 'success');
                setUserData(prev => ({ ...prev, totalPoints: prev.totalPoints + pointsEarned }));
              },
              onCancel: () => setCurrentView('home'),
              userId: currentUser?.uid,
              userData: userData,
              setUserData: setUserData
            }}
            courseName="eschatology"
            isExam={false}
            onExit={() => setCurrentView('home')}
          />
        )}
        {currentView === 'greek-i-course' && (
          <CourseWithFocus
            CourseComponent={GreekICourse}
            courseProps={{
              onComplete: (results) => {
                const pointsEarned = awardBonusPoints('courseLesson');
                showToast(` Lesson Complete!\n\n+${pointsEarned} points earned!\n\nGreat work on completing this Greek I lesson!`, 'success');
                setUserData(prev => ({ ...prev, totalPoints: prev.totalPoints + pointsEarned }));
              },
              onCancel: () => setCurrentView('home'),
              userId: currentUser?.uid,
              userData: userData,
              setUserData: setUserData
            }}
            courseName="greek-i"
            isExam={false}
            onExit={() => setCurrentView('home')}
          />
        )}
        {currentView === 'greek-ii-course' && (
          <CourseWithFocus
            CourseComponent={GreekIICourse}
            courseProps={{
              onComplete: (results) => {
                const pointsEarned = awardBonusPoints('courseLesson');
                showToast(` Lesson Complete!\n\n+${pointsEarned} points earned!\n\nGreat work on completing this Greek II lesson!`, 'success');
                setUserData(prev => ({ ...prev, totalPoints: prev.totalPoints + pointsEarned }));
              },
              onCancel: () => setCurrentView('home'),
              userId: currentUser?.uid,
              userData: userData,
              setUserData: setUserData
            }}
            courseName="greek-ii"
            isExam={false}
            onExit={() => setCurrentView('home')}
          />
        )}
        {currentView === 'hebrew-i-course' && (
          <CourseWithFocus
            CourseComponent={HebrewICourse}
            courseProps={{
              onComplete: (results) => {
                const pointsEarned = awardBonusPoints('courseLesson');
                showToast(` Lesson Complete!\n\n+${pointsEarned} points earned!\n\nGreat work on completing this Hebrew I lesson!`, 'success');
                setUserData(prev => ({ ...prev, totalPoints: prev.totalPoints + pointsEarned }));
              },
              onCancel: () => setCurrentView('home'),
              userId: currentUser?.uid,
              userData: userData,
              setUserData: setUserData
            }}
            courseName="hebrew-i"
            isExam={false}
            onExit={() => setCurrentView('home')}
          />
        )}
        {currentView === 'hebrew-ii-course' && (
          <CourseWithFocus
            CourseComponent={HebrewIICourse}
            courseProps={{
              onComplete: (results) => {
                const pointsEarned = awardBonusPoints('courseLesson');
                showToast(` Lesson Complete!\n\n+${pointsEarned} points earned!\n\nGreat work on completing this Hebrew II lesson!`, 'success');
                setUserData(prev => ({ ...prev, totalPoints: prev.totalPoints + pointsEarned }));
              },
              onCancel: () => setCurrentView('home'),
              userId: currentUser?.uid,
              userData: userData,
              setUserData: setUserData
            }}
            courseName="hebrew-ii"
            isExam={false}
            onExit={() => setCurrentView('home')}
          />
        )}
        {currentView === 'capstone-course' && (
          <CourseWithFocus
            CourseComponent={CapstoneCourse}
            courseProps={{
              onComplete: (results) => {
                const pointsEarned = awardBonusPoints('courseLesson');
                showToast(` Lesson Complete!\n\n+${pointsEarned} points earned!\n\nGreat work on completing this Capstone lesson!`, 'success');
                setUserData(prev => ({ ...prev, totalPoints: prev.totalPoints + pointsEarned }));
              },
              onCancel: () => setCurrentView('home'),
              userId: currentUser?.uid,
              userData: userData,
              setUserData: setUserData
            }}
            courseName="capstone"
            isExam={false}
            onExit={() => setCurrentView('home')}
          />
        )}
        {currentView === 'why-christ-course' && (
          <CourseWithFocus CourseComponent={WhyChristCourse} courseProps={{onComplete: (results) => { showToast(results?.type === 'course' ? 'Why Christ? final exam passed!' : 'Why Christ? unit quiz passed!', 'success'); }, onCancel: () => setCurrentView('home'), userId: currentUser?.uid, userData, setUserData}} courseName="why-christ" isExam={false} onExit={() => setCurrentView('home')} />
        )}
        {currentView === 'diploma-capstone-course' && (
          <CourseWithFocus
            CourseComponent={DiplomaCapstoneCourse}
            courseProps={{
              onComplete: (results) => {
                const pointsEarned = awardBonusPoints('courseLesson');
                showToast(` Lesson Complete!\n\n+${pointsEarned} points earned!\n\nGreat work on completing this Diploma Capstone lesson!`, 'success');
                setUserData(prev => ({ ...prev, totalPoints: prev.totalPoints + pointsEarned }));
              },
              onCancel: () => setCurrentView('home'),
              userId: currentUser?.uid,
              userData: userData,
              setUserData: setUserData
            }}
            courseName="diploma-capstone"
            isExam={false}
            onExit={() => setCurrentView('home')}
          />
        )}
        {currentView === 'targum-jonathan-reader' && (
          <TargumReader
            onBack={() => setCurrentView('home')}
            userData={userData}
            targumType="jonathan"
          />
        )}
        {currentView === 'targum-onkelos-reader' && (
          <TargumReader
            onBack={() => setCurrentView('home')}
            userData={userData}
            targumType="onkelos"
          />
        )}
        {currentView === 'practice-review' && (
          <PracticeReview
            onClose={() => setCurrentView('home')}
            userData={userData}
            showToast={showToast}
            onUpdateUserData={setUserData}
          />
        )}
        {currentView === 'spiritual-gifts-exam' && (
          <SpiritualGiftsExam
            onBack={() => setCurrentView('home')}
            userId={currentUser?.uid}
            userData={userData}
            setUserData={setUserData}
          />
        )}
        {currentView === 'bible-trivia' && (
          <BibleTrivia
            userLevel={userData.currentLevel}
            onOpenBibleReader={() => setCurrentView('home')}
            onComplete={(results) => {
              console.log('Bible Trivia results:', results);

              // Calculate bonus points for trivia
              const baseBonusPerCorrect = POINT_SYSTEM.BONUSES.bonusTrivia;
              const difficultyMultiplier = results.bonusMultiplier; // 1.0, 1.5, or 2.0

              // Base points: correct answers * base bonus * difficulty
              let pointsEarned = Math.floor(results.score * baseBonusPerCorrect * difficultyMultiplier);

              // Perfect score bonus: +50% if all correct
              if (results.isPerfect) {
                const perfectBonus = Math.floor(pointsEarned * 0.5);
                pointsEarned += perfectBonus;
              }

              // Streak bonus: +5 points per max streak
              const streakBonus = results.maxStreak * 5;
              pointsEarned += streakBonus;

              // Speed bonus: +10 points per fast answer (answered in under 5 seconds)
              const speedBonus = results.fastAnswers * 10;
              pointsEarned += speedBonus;

              // Update user data
              const newTotalPoints = Math.max(0, userData.totalPoints + pointsEarned);
              const newQuizzesCompleted = (userData.quizzesCompleted || 0) + 1;
              setUserData(prev => ({
                ...prev,
                totalPoints: newTotalPoints,
                quizzesCompleted: newQuizzesCompleted
              }));

              // Persist to Firebase
              if (currentUser?.uid) {
                updateUserProgress(currentUser.uid, {
                  totalPoints: newTotalPoints,
                  quizzesCompleted: newQuizzesCompleted,
                  keys: userData.keys || 0,
                  keysEarnedToday: userData.keysEarnedToday || 0,
                  currentIncorrectStreak: userData.currentIncorrectStreak || 0
                }).catch(err => console.error('Error updating progress (bible trivia):', err));
              }

              // Save quiz results
              if (results.score > 0) {
                if (currentUser?.uid) {
                  addQuizResult(currentUser.uid, {
                    type: 'bible-trivia',
                    difficulty: results.difficulty,
                    score: results.score,
                    total: results.total,
                    percentage: results.percentage,
                    maxStreak: results.maxStreak,
                    fastAnswers: results.fastAnswers,
                    points: pointsEarned,
                    timestamp: new Date().toISOString()
                  }).catch(err => console.error('Error saving Bible Trivia result:', err));
                }

                // Track in calendar
                recordQuizAttempt({
                  verseReference: 'Bible Trivia',
                  type: 'trivia',
                  correct: results.score > 0,
                  points: pointsEarned
                });
              }

              // Create detailed results message
              let message = ` Bible Trivia Complete!\n\n`;
              message += ` Results:\n`;
              message += `  Difficulty: ${results.difficulty.charAt(0).toUpperCase() + results.difficulty.slice(1)}\n`;
              message += `  Score: ${results.score}/${results.total} (${results.percentage}%)\n`;
              message += `  Best Streak: ${results.maxStreak}\n`;
              message += `  Fast Answers: ${results.fastAnswers}\n\n`;

              message += ` Bonus Points Breakdown:\n`;
              message += `  Base (${results.score}  ${baseBonusPerCorrect}  ${difficultyMultiplier}x): ${Math.floor(results.score * baseBonusPerCorrect * difficultyMultiplier)} pts\n`;

              if (results.isPerfect) {
                message += `   Perfect Score Bonus: +${Math.floor(results.score * baseBonusPerCorrect * difficultyMultiplier * 0.5)} pts\n`;
              }
              if (streakBonus > 0) {
                message += `   Streak Bonus: +${streakBonus} pts\n`;
              }
              if (speedBonus > 0) {
                message += `   Speed Bonus: +${speedBonus} pts\n`;
              }

              message += `\n Total Bonus: +${pointsEarned} points`;
              message += `\n New Balance: ${userData.totalPoints + pointsEarned} points`;

              showToast(message, 'success');
              setCurrentView('home');
            }}
          />
        )}
        {currentView === 'biblical-bloodlines' && (
          <BiblicalBloodlines
            onClose={() => setCurrentView('home')}
          />
        )}
        {currentView === 'unlockable-lxx' && (
          <UnlockableLXX onBack={() => setCurrentView('home')} />
        )}
        {currentView === 'unlockable-masoretic' && (
          <UnlockableMasoretic onBack={() => setCurrentView('home')} />
        )}
        {currentView === 'unlockable-sinaiticus' && (
          <UnlockableSinaiticus onBack={() => setCurrentView('home')} />
        )}
        {currentView === 'unlockable-eli-challenge' && (
          <UnlockableEliChallenge
            onBack={() => setCurrentView('home')}
            onStartChallenge={() => {
              setQuizState({
                mode: 'eli-challenge',
                currentVerseIndex: 0,
                score: 0,
                consecutiveCorrect: 0,
                selectedAnswers: []
              });
              setCurrentView('quiz');
            }}
            isUnlocked={(() => {
              // Check if all Elite achievements are unlocked
              const eliteAchievements = ACHIEVEMENT_CONDITIONS.elite;
              const eliteKeys = Object.keys(eliteAchievements);
              const allEliteUnlocked = eliteKeys.every(key =>
                userData.achievements && userData.achievements.includes(eliteAchievements[key].name)
              );
              return allEliteUnlocked;
            })()}
          />
        )}
        {currentView === 'personal-verse-bank' && (
          <PersonalVerseBank
            onBack={() => setCurrentView('home')}
            userData={userData}
            onUpdateUserData={updatePersonalBank}
            bankSyncStatus={personalBankSync.status}
            bankStorageIssue={personalBankSync.storageIssue}
            canImportLocalBank={personalBankSync.canImport}
            onImportLocalBank={personalBankSync.importLocal}
            openStudyInitially={openStudyInitially}
            onPassageReview={op=>personalBankSync.recordPassageReview(op,personalBankSync.scope)}
            onRecitationReview={op=>personalBankSync.recordRecitation(op,personalBankSync.scope)}
            onOpenReader={()=>{setOpenStudyInitially(false);setPendingReference(null);setCurrentView('bible-reader');}}
            dailyReviewMode={dailyReviewMode}
            onContinueDailyReview={() => dailyReviewMode === 'verse-detective'
              ? startPersonalVerseDetective(DAILY_REVIEW_SCOPE)
              : dailyReviewMode ? startQuiz(dailyReviewMode, true, DAILY_REVIEW_SCOPE) : setShowPersonalQuizModal(true)}
            onStartPersonalQuiz={(groupId = null) => {
              setPersonalQuizGroupId(groupId);
              setShowPersonalQuizModal(true);
            }}
          />
        )}
        {currentView === 'greek-lexicon' && (
          <GreekLexicon onResearchNote={note=>{setInitialResearchNote({...note,scope:personalBankSync.scope});setCurrentView('academy-workspace');}} onBack={() => setCurrentView('home')} />
        )}
        {currentView === 'hebrew-lexicon' && (
          <HebrewLexicon onResearchNote={note=>{setInitialResearchNote({...note,scope:personalBankSync.scope});setCurrentView('academy-workspace');}} onBack={() => setCurrentView('home')} />
        )}
      </div>

      {/* Calendar Modals */}
      {showHebrewCalendar && (
        <HebrewCalendarModal onClose={() => setShowHebrewCalendar(false)} />
      )}
      {showActivityCalendar && (
        <ActivityCalendarModal
          onClose={() => setShowActivityCalendar(false)}
          userData={userData}
        />
      )}

      {/* Bible Study Plan Detail Modal */}
      {showPlanDetail && selectedPlan && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-2 sm:p-4" onClick={() => setShowPlanDetail(false)}>
          <div className="bg-slate-800 rounded-xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col" onClick={(e) => e.stopPropagation()}>
            {/* Fixed Header */}
            <div className="flex justify-between items-center p-4 sm:p-6 bg-slate-800 border-b border-slate-700 flex-shrink-0">
              <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                <BookOpen className="text-green-400 flex-shrink-0" size={28} />
                <h2 className="text-lg sm:text-2xl font-bold text-green-400 truncate">{selectedPlan.topic}</h2>
              </div>
              <button onClick={() => setShowPlanDetail(false)} className="text-white hover:text-green-400 transition-all ml-2 flex-shrink-0">
                <X size={24} />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="overflow-y-auto p-4 sm:p-6 flex-1">

            <div className="space-y-6">
              {/* Theme */}
              <div className="bg-gradient-to-br from-green-900/40 to-emerald-900/40 rounded-xl p-4 border border-green-700/50">
                <h3 className="text-green-300 font-bold mb-2">Theme</h3>
                <p className="text-slate-300 text-sm">{selectedPlan.theme}</p>
              </div>

              {/* Check if this is a new format plan (has days array) or old format (has questions/scriptures) */}
              {selectedPlan.days ? (
                /* New format - show one day at a time */
                <div className="space-y-4">
                  {(() => {
                    const currentDay = selectedPlan.days[currentDayIndex];
                    const passageMatch = currentDay.passage.match(/:\s*(.+)$/);
                    const reference = passageMatch ? passageMatch[1].trim() : currentDay.passage;

                    return (
                      <>
                        <div className="flex items-center justify-between bg-blue-900/40 rounded-lg p-3 border border-blue-700/50">
                          <h3 className="text-blue-400 font-bold">Day {currentDay.day} of {selectedPlan.days.length}</h3>
                          <div className="flex gap-2">
                            <button
                              onClick={() => setCurrentDayIndex(prev => Math.max(0, prev - 1))}
                              disabled={currentDayIndex === 0}
                              className="px-3 py-1 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed rounded text-sm font-semibold transition-all"
                            >
                               Previous
                            </button>
                            <button
                              onClick={() => setCurrentDayIndex(prev => Math.min(selectedPlan.days.length - 1, prev + 1))}
                              disabled={currentDayIndex === selectedPlan.days.length - 1}
                              className="px-3 py-1 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed rounded text-sm font-semibold transition-all"
                            >
                              Next 
                            </button>
                          </div>
                        </div>

                        <div className="bg-slate-700/50 rounded-xl p-4 border border-slate-600">
                          <h4 className="text-blue-400 font-bold mb-3 flex items-center gap-2">
                            <Scroll size={20} />
                            Scripture Reading
                          </h4>
                          <div className="bg-slate-800 rounded-lg p-4 border border-slate-600 mb-4">
                            <div className="text-blue-300 font-semibold mb-2">{reference}</div>
                            {planVerseLoading ? (
                              <p className="text-slate-400 italic">Loading verse...</p>
                            ) : dayVerseText ? (
                              <p className="text-slate-200 leading-relaxed">{dayVerseText}</p>
                            ) : (
                              <p className="text-slate-400 italic">Scripture reference: {reference}</p>
                            )}
                          </div>
                        </div>

                        <div className="bg-purple-900/40 rounded-xl p-4 border border-purple-700/50">
                          <h4 className="text-purple-300 font-bold mb-2">Overview</h4>
                          <p className="text-slate-300">{currentDay.overview}</p>
                        </div>

                        <div className="bg-green-900/40 rounded-xl p-4 border border-green-700/50">
                          <h4 className="text-green-300 font-bold mb-2 flex items-center gap-2">
                            <Lightbulb size={18} />
                            Reflection
                          </h4>
                          <p className="text-slate-300 italic">{currentDay.reflection}</p>
                        </div>

                        <div className="bg-amber-900/40 rounded-xl p-4 border border-amber-700/50">
                          <h4 className="text-amber-300 font-bold mb-2">Prayer</h4>
                          <p className="text-slate-300 italic">{currentDay.prayer}</p>
                          <p className="text-slate-400 italic text-sm mt-2">— Amen/Shalom</p>
                        </div>
                      </>
                    );
                  })()}
                </div>
              ) : (
                /* Old format - show traditional sections */
                <>
                  <div className="bg-slate-700/50 rounded-xl p-4 border border-slate-600">
                    <h3 className="text-amber-400 font-bold mb-2">Overview</h3>
                    <p className="text-slate-300 text-sm">{selectedPlan.overview}</p>
                  </div>

                  {/* Scriptures */}
                  <div className="bg-slate-700/50 rounded-xl p-4 border border-slate-600">
                    <h3 className="text-blue-400 font-bold mb-3 flex items-center gap-2">
                      <Scroll size={20} />
                      Scripture Readings
                    </h3>
                    <div className="space-y-3">
                      {planVerseLoading ? (
                        <p className="text-slate-300 text-sm">Loading verses for this plan...</p>
                      ) : planVerseError ? (
                        <p className="text-indigo-300 text-sm">{planVerseError}</p>
                      ) : planVerseTexts.length > 0 ? (
                        planVerseTexts.map((verse, index) => (
                          <div key={index} className="bg-slate-800 rounded-lg p-3 border border-slate-600">
                            <div className="flex items-center justify-between mb-1">
                              <div className="text-blue-300 font-semibold">
                                {(verse.reference || '').replace(/^AUTO[^A-Za-z0-9]*\s*/i, '')}
                              </div>
                            </div>
                            <p className="text-slate-200 text-sm leading-relaxed">{verse.text}</p>
                          </div>
                        ))
                      ) : (
                        <p className="text-slate-300 text-sm">No scriptures listed for this plan.</p>
                      )}
                    </div>
                  </div>

                  {/* Questions */}
                  {selectedPlan.questions && selectedPlan.questions.length > 0 && (
                    <div className="bg-slate-700/50 rounded-xl p-4 border border-slate-600">
                      <h3 className="text-purple-400 font-bold mb-3 flex items-center gap-2">
                        <Lightbulb size={20} />
                        Reflection Questions
                      </h3>
                      <ul className="space-y-2">
                        {selectedPlan.questions.map((question, index) => (
                          <li key={index} className="text-slate-300 text-sm flex gap-2">
                            <span className="text-purple-400 font-bold">{index + 1}.</span>
                            <span>{question}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Reflection */}
                  {selectedPlan.reflection && (
                    <div className="bg-gradient-to-br from-purple-900/40 to-teal-900/40 rounded-xl p-4 border border-purple-700/50">
                      <h3 className="text-purple-300 font-bold mb-2">Daily Reflection</h3>
                      <p className="text-slate-300 text-sm italic">{selectedPlan.reflection}</p>
                    </div>
                  )}

                  {/* Prayer */}
                  {selectedPlan.prayer && (
                    <div className="bg-gradient-to-br from-amber-900/40 to-orange-900/40 rounded-xl p-4 border border-amber-700/50">
                      <h3 className="text-amber-300 font-bold mb-2">Prayer</h3>
                      <p className="text-slate-300 text-sm italic">{selectedPlan.prayer}</p>
                      <p className="text-slate-400 italic text-sm mt-2">— Amen/Shalom</p>
                    </div>
                  )}
                </>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3">
                {!userData.studyPlanProgress?.[selectedPlan.id]?.completed && (
                  <button
                    onClick={() => {
                      const updatedProgress = {
                        ...userData.studyPlanProgress,
                        [selectedPlan.id]: {
                          started: userData.studyPlanProgress?.[selectedPlan.id]?.started || Date.now(),
                          completed: Date.now()
                        }
                      };

                      setUserData(prev => ({
                        ...prev,
                        studyPlanProgress: updatedProgress
                      }));

                      // Save to database
                      if (userData && userData.uid) {
                        addQuizResult(userData.uid, {
                          studyPlanProgress: updatedProgress,
                          verseId: 'study-plan',
                          verseReference: `Study Plan: ${selectedPlan.topic}`,
                          type: 'study-plan-complete',
                          correct: true,
                          timestamp: new Date().toISOString(),
                          points: 0,
                          quizzesCompleted: userData.quizzesCompleted,
                          totalPoints: userData.totalPoints
                        });
                      }

                      showToast(' Bible study plan marked as complete!', 'success');
                    }}
                    className="flex-1 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white font-bold py-3 px-6 rounded-lg transition-all flex items-center justify-center gap-2"
                  >
                    <CheckCircle size={20} />
                    Mark as Complete
                  </button>
                )}
                {userData.studyPlanProgress?.[selectedPlan.id]?.completed && (
                  <button
                    onClick={() => {
                      const updatedProgress = {
                        ...userData.studyPlanProgress,
                        [selectedPlan.id]: {
                          ...userData.studyPlanProgress[selectedPlan.id],
                          completed: null
                        }
                      };

                      setUserData(prev => ({
                        ...prev,
                        studyPlanProgress: updatedProgress
                      }));

                      // Save to database
                      if (userData && userData.uid) {
                        addQuizResult(userData.uid, {
                          studyPlanProgress: updatedProgress,
                          verseId: 'study-plan',
                          verseReference: `Study Plan: ${selectedPlan.topic}`,
                          type: 'study-plan-incomplete',
                          correct: false,
                          timestamp: new Date().toISOString(),
                          points: 0,
                          quizzesCompleted: userData.quizzesCompleted,
                          totalPoints: userData.totalPoints
                        });
                      }
                    }}
                    className="flex-1 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white font-bold py-3 px-6 rounded-lg transition-all flex items-center justify-center gap-2"
                  >
                    <RefreshCw size={20} />
                    Mark as Incomplete
                  </button>
                )}
                <button
                  onClick={() => setShowPlanDetail(false)}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 px-6 rounded-lg transition-all"
                >
                  Close
                </button>
              </div>
            </div>
            </div>
          </div>
        </div>
      )}

      {/* Currency Info Modal */}
      {showCurrencyInfo && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowCurrencyInfo(null)}>
          <div
            className="bg-slate-900/95 backdrop-blur-md border-2 border-slate-700 rounded-2xl max-w-md w-full max-h-[80vh] overflow-y-auto p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <div className="flex justify-end mb-4">
              <button
                onClick={() => setShowCurrencyInfo(null)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            {/* Content based on currency type */}
            {showCurrencyInfo === 'points' && (
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-5xl">💰</span>
                  <h2 className="text-3xl font-bold text-amber-400">Points</h2>
                </div>
                <div className="space-y-3 text-slate-300">
                  <p className="leading-relaxed">
                    <span className="font-semibold text-amber-400">Points</span> are the primary currency in Sword Drill. Earn them by:
                  </p>
                  <ul className="list-disc list-inside space-y-2 ml-2">
                    <li>Completing quizzes and getting correct answers</li>
                    <li>Maintaining your daily streak</li>
                    <li>Completing courses and lessons</li>
                    <li>Reading the Verse of the Day</li>
                    <li>Redeeming other currencies (Manna, Keys, Talents)</li>
                  </ul>
                  <p className="leading-relaxed mt-4">
                    <span className="font-semibold text-amber-400">Use points to:</span>
                  </p>
                  <ul className="list-disc list-inside space-y-2 ml-2">
                    <li>Purchase courses and study materials</li>
                    <li>Buy power-ups and boosts</li>
                    <li>Unlock premium features</li>
                    <li>Convert to Talents for long-term growth</li>
                  </ul>
                </div>
              </div>
            )}

            {showCurrencyInfo === 'manna' && (
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <img src={`${process.env.PUBLIC_URL || ''}/manna 4.png`} alt="Manna" width="70" height="70" className="inline-block" />
                  <h2 className="text-3xl font-bold text-amber-300">Manna</h2>
                </div>
                <div className="space-y-3 text-slate-300">
                  <p className="leading-relaxed">
                    <span className="font-semibold text-amber-300">Manna</span> is a daily-only currency that resets every 24 hours at midnight.
                  </p>
                  <p className="leading-relaxed">
                    <span className="font-semibold text-amber-300">How to earn:</span>
                  </p>
                  <ul className="list-disc list-inside space-y-2 ml-2">
                    <li>Activate Manna earning from Daily Rewards</li>
                    <li>Earn 1 Manna for each correct quiz answer</li>
                    <li>Use it before midnight or it expires!</li>
                  </ul>
                  <p className="leading-relaxed mt-4">
                    <span className="font-semibold text-amber-300">Redemption:</span>
                  </p>
                  <ul className="list-disc list-inside space-y-2 ml-2">
                    <li>Redeem 10 Manna for 5 points</li>
                    <li>Maximum 200 points can be earned daily from Manna</li>
                    <li>Encourages daily engagement and study</li>
                  </ul>
                </div>
              </div>
            )}

            {showCurrencyInfo === 'talents' && (
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <img src={`${process.env.PUBLIC_URL || ''}/new bag.png`} alt="Talents" width="70" height="70" className="inline-block" />
                  <h2 className="text-3xl font-bold text-yellow-300">Talents</h2>
                </div>
                <div className="space-y-3 text-slate-300">
                  <p className="leading-relaxed">
                    <span className="font-semibold text-yellow-300">Talents</span> are a long-term investment currency inspired by the Parable of the Talents.
                  </p>
                  <p className="leading-relaxed">
                    <span className="font-semibold text-yellow-300">How it works:</span>
                  </p>
                  <ul className="list-disc list-inside space-y-2 ml-2">
                    <li>Convert points to Talents in the Points Bank Exchange</li>
                    <li>Conversions take 25 days to mature</li>
                    <li>Earn 2% growth per week during the conversion period</li>
                    <li>Collect matured Talents to use or reinvest</li>
                  </ul>
                  <p className="leading-relaxed mt-4">
                    <span className="font-semibold text-yellow-300">Benefits:</span>
                  </p>
                  <ul className="list-disc list-inside space-y-2 ml-2">
                    <li>Use Talents to purchase courses at discounted rates</li>
                    <li>Grow your wealth over time through compound growth</li>
                    <li>Rewards patience and long-term commitment</li>
                  </ul>
                </div>
              </div>
            )}

            {showCurrencyInfo === 'keys' && (
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-5xl">🔑</span>
                  <h2 className="text-3xl font-bold text-cyan-300">Keys of Understanding</h2>
                </div>
                <div className="space-y-3 text-slate-300">
                  <p className="leading-relaxed">
                    <span className="font-semibold text-cyan-300">Keys of Understanding</span> reward perseverance through struggles and mistakes.
                  </p>
                  <p className="leading-relaxed">
                    <span className="font-semibold text-cyan-300">How to earn:</span>
                  </p>
                  <ul className="list-disc list-inside space-y-2 ml-2">
                    <li>Earn 1 Key for every 2 consecutive incorrect quiz answers</li>
                    <li>Daily cap: Maximum 15 Keys earned per day</li>
                    <li>Balance limit: No Keys earned if you already have 50+ Keys</li>
                    <li>Encourages learning from mistakes without exploitation</li>
                    <li>Rewards persistence during difficult material</li>
                  </ul>
                  <p className="leading-relaxed mt-4">
                    <span className="font-semibold text-cyan-300">Important notes:</span>
                  </p>
                  <ul className="list-disc list-inside space-y-2 ml-2">
                    <li>Keys reset to 0 every Sabbath (Saturday), but you can earn more immediately</li>
                    <li>Each Key is worth 2 points when redeemed</li>
                    <li>Daily earning limit resets at midnight</li>
                    <li>Redeem in the Points Bank Exchange before Sabbath reset</li>
                  </ul>
                </div>
              </div>
            )}

            {showCurrencyInfo === 'scrolls' && (
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <img src={`${process.env.PUBLIC_URL || ''}/new scrolls.png`} alt="Scroll" width="60" height="48" className="inline-block" />
                  <h2 className="text-3xl font-bold text-purple-300">Scrolls</h2>
                </div>
                <div className="space-y-3 text-slate-300">
                  <p className="leading-relaxed">
                    <span className="font-semibold text-purple-300">Scrolls</span> provide a permanent points multiplier for all quiz activities.
                  </p>
                  <p className="leading-relaxed">
                    <span className="font-semibold text-purple-300">How to earn:</span>
                  </p>
                  <ul className="list-disc list-inside space-y-2 ml-2">
                    <li>Earn 1 Scroll for completing each course section</li>
                    <li>First-time completion only (one scroll per section)</li>
                    <li>Encourages comprehensive study across all courses</li>
                  </ul>
                  <p className="leading-relaxed mt-4">
                    <span className="font-semibold text-purple-300">Benefits:</span>
                  </p>
                  <ul className="list-disc list-inside space-y-2 ml-2">
                    <li>Each Scroll provides +1% bonus points on all quizzes</li>
                    <li>Maximum 100% bonus (from 100 scrolls)</li>
                    <li>Scrolls NEVER expire or reset - they're permanent!</li>
                    <li>Can earn unlimited scrolls, but only first 100 count toward boost</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      )}


      {/* Personal Quiz Selection Modal */}
      {showPersonalQuizModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={() => setShowPersonalQuizModal(false)}>
          <div className="bg-slate-800 rounded-xl max-w-2xl w-full max-h-[90dvh] overflow-y-auto p-4 sm:p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  <span className="text-3xl"></span>
                  {personalQuizGroupId === DAILY_REVIEW_SCOPE ? 'Daily Review' : 'Personal Verse Quiz'}
                </h2>
                <p className="text-slate-400 text-sm mt-1">
                  {personalQuizGroupId === DAILY_REVIEW_SCOPE ? 'Due across all collections' : personalQuizGroupId === null ? 'All personal verses' : personalQuizGroupId === 'ungrouped' ? 'Ungrouped verses' : (userData.personalVerseGroups || []).find(g => g.id === personalQuizGroupId)?.name || 'Unavailable group'} · {getPersonalQuizVerses(userData, personalQuizGroupId).length} verses
                </p>
              </div>
              <button onClick={() => setShowPersonalQuizModal(false)} className="text-white hover:text-cyan-400 transition-all">
                <X size={24} />
              </button>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => {
                  setShowPersonalQuizModal(false);
                  startQuiz('fill-blank', true, personalQuizGroupId);
                }}
                disabled={loading || !getPersonalQuizVerses(userData, personalQuizGroupId).length}
                className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white p-4 rounded-xl border-2 border-cyan-500 hover:border-cyan-400 transition-all text-left disabled:opacity-50"
              >
                <div className="font-bold text-lg">Fill in the Blank</div>
                <div className="text-cyan-100 text-sm">Complete missing words from your personal verses</div>
              </button>

              <button
                onClick={() => {
                  setShowPersonalQuizModal(false);
                  startQuiz('multiple-choice', true, personalQuizGroupId);
                }}
                disabled={loading || !getPersonalQuizVerses(userData, personalQuizGroupId).length}
                className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white p-4 rounded-xl border-2 border-cyan-500 hover:border-cyan-400 transition-all text-left disabled:opacity-50"
              >
                <div className="font-bold text-lg">Multiple Choice</div>
                <div className="text-cyan-100 text-sm">Identify the correct reference for your verses</div>
              </button>

              <button
                onClick={() => {
                  setShowPersonalQuizModal(false);
                  startQuiz('reference-recall', true, personalQuizGroupId);
                }}
                disabled={loading || !getPersonalQuizVerses(userData, personalQuizGroupId).length}
                className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white p-4 rounded-xl border-2 border-cyan-500 hover:border-cyan-400 transition-all text-left disabled:opacity-50"
              >
                <div className="font-bold text-lg">Reference Recall</div>
                <div className="text-cyan-100 text-sm">Name the verse reference from memory</div>
              </button>

              <button
                onClick={() => {
                  setShowPersonalQuizModal(false);
                  startQuiz('verse-scramble', true, personalQuizGroupId);
                }}
                disabled={loading || !getPersonalQuizVerses(userData, personalQuizGroupId).length}
                className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white p-4 rounded-xl border-2 border-cyan-500 hover:border-cyan-400 transition-all text-left disabled:opacity-50"
              >
                <div className="font-bold text-lg">Verse Scramble</div>
                <div className="text-cyan-100 text-sm">Unscramble the words to rebuild your verses</div>
              </button>

              <button
                onClick={() => {
                  setShowPersonalQuizModal(false);
                  startPersonalVerseDetective(personalQuizGroupId);
                }}
                disabled={loading || !getPersonalQuizVerses(userData, personalQuizGroupId).length}
                className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white p-4 rounded-xl border-2 border-emerald-500 hover:border-emerald-400 transition-all text-left disabled:opacity-50"
              >
                <div className="font-bold text-lg"> Verse Detective</div>
                <div className="text-emerald-100 text-sm">Solve clues to identify your verses  5 points  -10 penalty  Limited to 3 completions per day</div>
              </button>

            </div>
          </div>
        </div>
      )}

      {/* Purchase Confirmation Modal */}
      {showPurchaseModal && purchaseModalData && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={() => setShowPurchaseModal(false)}>
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl max-w-md w-full p-6 border-2 border-amber-500/50" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-3">
                {(() => {
                  const IconComponent = purchaseModalData.icon;
                  return <IconComponent size={32} className={`text-${purchaseModalData.color}-400`} />;
                })()}
                <div>
                  <h2 className="text-xl font-bold text-white">
                    {purchaseModalData.isAdmission ? 'Pay Admission' : 'Unlock Feature'}
                  </h2>
                  <p className="text-slate-400 text-sm">{purchaseModalData.name}</p>
                </div>
              </div>
              <button onClick={() => setShowPurchaseModal(false)} className="text-slate-400 hover:text-white transition-all">
                <X size={24} />
              </button>
            </div>

            <div className="bg-slate-700/50 rounded-xl p-4 mb-6 border border-slate-600">
              <p className="text-slate-300 text-sm mb-3">{purchaseModalData.description}</p>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-sm">Cost:</span>
                <span className="text-amber-400 text-2xl font-bold">
                  {purchaseModalData.talents > 0 && purchaseModalData.points > 0
                    ? `${purchaseModalData.talents}T + ${purchaseModalData.points} pts`
                    : purchaseModalData.talents > 0
                      ? `${purchaseModalData.talents} Talent${purchaseModalData.talents !== 1 ? 's' : ''}`
                      : `${purchaseModalData.points || purchaseModalData.cost || 0} pts`}
                </span>
              </div>
              <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-600">
                <span className="text-slate-400 text-sm">Your Points:</span>
                <span className="text-white text-lg font-semibold">{userData.totalPoints || 0} pts</span>
              </div>
              {(purchaseModalData.hasTalents || purchaseModalData.talents > 0) && (
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-600">
                  <span className="text-slate-400 text-sm">Your Talents:</span>
                  <span className="text-yellow-400 text-lg font-semibold flex items-center gap-1">
                    <img src={`${process.env.PUBLIC_URL || ''}/new bag.png`} alt="Talents" width="22" height="22" className="inline-block" />
                    {purchaseModalData.currentTalents || userData.talents || 0}
                  </span>
                </div>
              )}
              {(() => {
                const totalCost = ((purchaseModalData.talents || 0) * 500) + (purchaseModalData.points || purchaseModalData.cost || 0);
                const totalWealth = (userData.totalPoints || 0) + ((userData.talents || 0) * 500);
                const remaining = totalWealth - totalCost;
                return (
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-600">
                    <span className="text-slate-400 text-sm">After Purchase:</span>
                    <span className={`text-lg font-semibold ${remaining >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {Math.max(0, remaining)} pts equivalent
                    </span>
                  </div>
                );
              })()}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowPurchaseModal(false)}
                className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 px-4 rounded-lg transition-all"
              >
                Cancel
              </button>
              {(purchaseModalData.hasTalents || purchaseModalData.talents > 0) ? (
                <>
                  <button
                    onClick={() => purchaseModalData.onConfirm(false)}
                    disabled={(userData.totalPoints || 0) < (((purchaseModalData.talents || 0) * 500) + (purchaseModalData.points || purchaseModalData.cost || 0))}
                    className="flex-1 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 disabled:from-slate-600 disabled:to-slate-700 disabled:text-slate-400 text-white font-bold py-3 px-4 rounded-lg transition-all"
                  >
                    Pay with Points
                  </button>
                  <button
                    onClick={() => purchaseModalData.onConfirm(true)}
                    className="flex-1 bg-gradient-to-r from-yellow-600 to-amber-600 hover:from-yellow-700 hover:to-amber-700 text-white font-bold py-3 px-4 rounded-lg transition-all flex items-center justify-center gap-1"
                  >
                    <img src={`${process.env.PUBLIC_URL || ''}/new bag.png`} alt="Talents" width="22" height="22" className="inline-block" />
                    <span>Use Talents</span>
                  </button>
                </>
              ) : (
                <button
                  onClick={() => purchaseModalData.onConfirm(false)}
                  className="flex-1 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-bold py-3 px-4 rounded-lg transition-all"
                >
                  {purchaseModalData.isAdmission ? 'Pay & Enter' : 'Unlock'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Early Bird Secret Reward Modal */}
      {showEarlyBirdReward && (
        <div className="fixed inset-0 z-[10020] flex items-center justify-center p-4 bg-black/80">
          <div className="bg-gradient-to-br from-amber-900 via-yellow-900 to-orange-900 rounded-2xl p-8 border-4 border-amber-400 shadow-2xl max-w-md w-full text-center animate-fade-in">
            <div className="text-7xl mb-4">🌅</div>
            <h2 className="text-3xl font-bold text-amber-300 mb-2">Secret Reward Unlocked!</h2>
            <p className="text-amber-100 text-lg font-semibold mb-1">Early Bird Achievement</p>
            <p className="text-yellow-200 text-sm mb-6">
              You used all your quiz attempts before 3:00 PM — incredible dedication! Your efforts have been rewarded.
            </p>
            <div className="bg-black/30 rounded-xl p-4 border-2 border-amber-500/50 mb-6">
              <div className="flex items-center justify-center gap-3 mb-2">
                <RefreshCw size={28} className="text-violet-300" />
                <span className="text-2xl font-bold text-white">Attempt Reset</span>
              </div>
              <p className="text-amber-200 text-sm">All verse quiz attempts have been restored to 5/5 — completely free!</p>
            </div>
            <button
              onClick={() => setShowEarlyBirdReward(false)}
              className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white font-bold text-lg rounded-xl transition-all"
            >
              Amazing! Keep Going 🔥
            </button>
          </div>
        </div>
      )}

      {/* Achievement Unlock Notification */}
      {showAchievementUnlock && (
        <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
          <div className="achievement-unlock-notification bg-gradient-to-br from-amber-500 via-yellow-500 to-amber-600 rounded-2xl p-8 border-4 border-amber-300 shadow-2xl max-w-md animate-achievement-unlock pointer-events-auto">
            <div className="text-center">
              <div className="text-6xl mb-4 animate-bounce">{showAchievementUnlock.icon || ''}</div>
              <div className="text-2xl font-bold text-slate-900 mb-2">Achievement Unlocked!</div>
              <div className="text-xl font-semibold text-slate-800">{showAchievementUnlock.name}</div>
              <div className="mt-4 text-sm text-slate-700">
                {showAchievementUnlock.type === 'quiz_count' && `Complete ${showAchievementUnlock.value} quizzes`}
                {showAchievementUnlock.type === 'streak' && `Reach a ${showAchievementUnlock.value} day streak`}
                {showAchievementUnlock.type === 'verse_mastered' && `Master ${showAchievementUnlock.value} verses`}
                {showAchievementUnlock.type === 'points' && `Earn ${showAchievementUnlock.value} points`}
                {(!showAchievementUnlock.type || !['quiz_count', 'streak', 'verse_mastered', 'points'].includes(showAchievementUnlock.type)) && (showAchievementUnlock.description || 'Achievement completed!')}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Review Modal for Failed Fill-in-Blank Quizzes */}
      {showEnhancedReview && failedQuizData && (
        <EnhancedReviewModal
          verse={failedQuizData.verse}
          reference={failedQuizData.reference}
          onComplete={handleEnhancedReviewComplete}
          onSkip={handleEnhancedReviewSkip}
          userPoints={userData.totalPoints}
          isCommonVerse={false}
          isPaidMode={true}
          completionHistory={[]}
          onPurchaseHint={(cost) => {
            playChaChing();
            const hintPurchase = {
              timestamp: Date.now(),
              cost: cost,
              quizType: 'enhanced-review'
            };
            setUserData(prev => ({
              ...prev,
              totalPoints: Math.max(0, prev.totalPoints - cost),
              hintPurchases: [...(prev.hintPurchases || []), hintPurchase]
            }));
            if (currentUser?.uid) {
              updateUserProgress(currentUser.uid, {
                totalPoints: Math.max(0, userData.totalPoints - cost),
                hintPurchases: [...(userData.hintPurchases || []), hintPurchase]
              }).catch(err => console.error('Error updating hint purchase:', err));
            }
          }}
        />
      )}

      {/* Correct Answer Modal - Shows after incorrect answer */}
      {showCorrectAnswerModal && correctAnswerData && (
        <div className="fixed inset-0 z-[10010] flex items-start sm:items-center justify-center bg-black/80 p-3 pt-24 sm:p-4 overflow-y-auto">
          <div className="relative bg-gradient-to-br from-red-900 via-slate-900 to-blue-900 rounded-2xl p-6 sm:p-8 border-2 border-red-500/50 shadow-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto animate-fade-in mt-0 sm:my-4">
            {/* Close Button */}
            <button
              onClick={() => {
                setShowCorrectAnswerModal(false);
                if (correctAnswerData.dailyReview) {
                  setCurrentView('personal-verse-bank');
                  setQuizState(null);
                  return;
                }
                // Show incorrect toast after modal
                setShowIncorrectToast(true);
                setTimeout(() => {
                  setShowIncorrectToast(false);
                  // Then show memory tip modal
                  setShowMemoryTip(true);
                  setTimeout(() => {
                    setShowMemoryTip(false);
                    setCurrentView('home');
                    setQuizState(null);
                  }, 5000);
                }, 2000); // Show incorrect toast for 2 seconds
              }}
              className="absolute top-3 right-3 z-10 p-2 hover:bg-white/10 rounded-lg transition-colors"
              aria-label="Close"
            >
              <X className="text-white" size={24} />
            </button>

            <div className="text-center mb-6">
              <div className="text-5xl mb-4">❌</div>
              <h3 className="text-2xl font-bold text-red-300 mb-2">Incorrect Answer</h3>
              <p className="text-slate-300 text-sm">Review the correct verse below</p>
            </div>

            {/* Verse Display - Highlighted */}
            <div className="bg-gradient-to-br from-amber-900/40 to-amber-800/40 rounded-xl p-5 border-2 border-amber-500/50 mb-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="text-2xl">📖</div>
                <p className="text-amber-300 font-bold text-lg">{correctAnswerData.verseReference}</p>
              </div>
              <p className="text-white text-base leading-relaxed italic">
                "{correctAnswerData.verseText}"
              </p>
            </div>

            {/* Answer Comparison */}
            <div className="space-y-3">
              <div className="bg-green-900/30 rounded-lg p-4 border border-green-700/50">
                <p className="text-xs text-green-300 uppercase tracking-wide mb-1">Correct Answer</p>
                <p className="text-green-200 text-lg font-bold">{correctAnswerData.correctAnswer}</p>
              </div>

              {correctAnswerData.userAnswer && (
                <div className="bg-red-900/30 rounded-lg p-4 border border-red-700/50">
                  <p className="text-xs text-red-300 uppercase tracking-wide mb-1">Your Answer</p>
                  <p className="text-red-200 text-lg font-bold">{correctAnswerData.userAnswer}</p>
                </div>
              )}
            </div>

            <div className="mt-6 text-center text-slate-400 text-sm">
              Click the X button above to continue
            </div>
          </div>
        </div>
      )}

      {/* Memory Tip Modal */}
      {showMemoryTip && memoryTip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="bg-gradient-to-br from-indigo-900 via-purple-900 to-teal-900 rounded-2xl p-8 border-2 border-purple-500/50 shadow-2xl max-w-lg w-full animate-fade-in">
            <div className="text-center">
              <div className="text-5xl mb-4">💡</div>
              <h3 className="text-2xl font-bold text-purple-200 mb-4">Memory Tip</h3>
              <p className="text-white text-lg leading-relaxed mb-2">
                {typeof memoryTip === 'string' ? memoryTip : memoryTip.tip}
              </p>
              {typeof memoryTip === 'object' && memoryTip.example && (
                <p className="text-purple-300 text-sm italic mt-4">Example: {memoryTip.example}</p>
              )}
              <button
                onClick={() => {
                  setShowMemoryTip(false);
                  setCurrentView('home');
                  setQuizState(null);
                }}
                className="mt-6 px-6 py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-lg transition-all"
              >
                Got it!
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Focus Covenant Modal */}
      {showFocusCovenant && (
        <FocusCovenant
          onAccept={handleCovenantAccept}
          onCancel={() => {
            setShowFocusCovenant(false);
            setPendingQuizType(null);
          }}
          mode="quiz"
        />
      )}

      {/* Guided Access Instructions */}
      {showGuidedAccess && (
        <GuidedAccessInstructions
          onConfirm={handleGuidedAccessConfirm}
          onSkip={handleGuidedAccessSkip}
        />
      )}

      {/* Streak Redemption Offer */}
      {showStreakRedemption && userData.streakLostAt && (
        <StreakRedemptionOffer
          userData={userData}
          onPurchase={handleStreakRedemption}
          onDismiss={() => {
            setShowStreakRedemption(false);
          }}
        />
      )}

      {/* Focus Pause Overlay */}
      {focusEnabled && !focusTracking.hasFocus && quizState && (
        <div onClick={() => window.focus()}>
          <FocusPauseOverlay
            focusBreaks={focusTracking.focusBreakCount}
            secondsAway={focusTracking.totalSecondsAway}
            examMode={examMode}
          />
        </div>
      )}

      {/* Verse Share Modal */}
      <VerseShareModal
        verse={verseToShare}
        show={showShareModal}
        onClose={() => {
          setShowShareModal(false);
          setVerseToShare(null);
        }}
      />

      {/* Interactive Walkthrough Tutorial */}
      {showWalkthrough && (
        <WalkthroughTutorial
          mandatory={isMandatoryWalkthrough}
          onClose={handleWalkthroughClose}
          onComplete={handleWalkthroughComplete}
          onNavigate={setCurrentView}
          onOpenMenu={setShowMenu}
        />
      )}
    </div>
  );
};

export default SwordDrillApp;
