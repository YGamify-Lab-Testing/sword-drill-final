import AcademyExamGuard from './AcademyExamGuard';
import {getAcademyCourse} from '../services/academyCourseInfo';
import React, { useState, useEffect, useRef } from 'react';
import { BookOpen, ChevronRight, Lock, CheckCircle, Star, Trophy, Crown, ArrowLeft, Scroll, Shield } from 'lucide-react';
import { updateUserProgress } from '../services/dbService';
import { getLocalChapterRange } from '../services/localBibleProvider';
import {
  FINAL_EXAM_NOVEL_RATIO,
  FINAL_EXAM_PASS_PERCENT,
  FINAL_EXAM_TOTAL_QUESTIONS
} from '../services/finalExamBuilder';

const academyInfo = getAcademyCourse('kings-of-israel-course');

const KingsOfIsraelCourse = ({ onComplete, onCancel, userId, userData, setUserData }) => {
  const [selectedLevel, setSelectedLevel] = useState(null);
  const [currentKingIndex, setCurrentKingIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [kingsData, setKingsData] = useState({ beginner: [], intermediate: [], advanced: [] });
  const [completedKings, setCompletedKings] = useState({ beginner: [], intermediate: [], advanced: [] });
  const [finalExamQuestions, setFinalExamQuestions] = useState([]);
  const [examAttempt, setExamAttempt] = useState(0);
  const [showFinalExam, setShowFinalExam] = useState(false);
  const [finalExamAnswers, setFinalExamAnswers] = useState({});
  const [finalExamSubmitted, setFinalExamSubmitted] = useState(false);
  const [finalExamScore, setFinalExamScore] = useState(0);
  const [finalExamPassed, setFinalExamPassed] = useState(false);
  const [examCompleted, setExamCompleted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [showQuizResults, setShowQuizResults] = useState(false);
  const [shuffledOptions, setShuffledOptions] = useState({});
  const [isStudyMode, setIsStudyMode] = useState(true);
  const [scripturePassage, setScripturePassage] = useState(null);
  const [loadingPassage, setLoadingPassage] = useState(false);

  // Use ref to track if we've loaded initial data to prevent auto-save on mount
  const hasLoadedInitialData = useRef(false);
  const firebaseDataLoaded = useRef(false);
  const isInitialSave = useRef(true);

  // Load progress from Firebase/localStorage on mount
  useEffect(() => {
    if (hasLoadedInitialData.current) return;

    console.log('🔄 [KingsOfIsrael] Initial load - checking userData:', userData?.kingsOfIsraelProgress);

    // Priority 1: Load from Firebase if available
    if (userData?.kingsOfIsraelProgress) {
      const firebaseProgress = userData.kingsOfIsraelProgress;
      const hasAnyProgress =
        (firebaseProgress.beginner && firebaseProgress.beginner.length > 0) ||
        (firebaseProgress.intermediate && firebaseProgress.intermediate.length > 0) ||
        (firebaseProgress.advanced && firebaseProgress.advanced.length > 0);

      console.log('📊 [KingsOfIsrael] Loading from Firebase:', firebaseProgress, 'Has progress:', hasAnyProgress);
      const normalizedProgress = {
        beginner: firebaseProgress.beginner || [],
        intermediate: firebaseProgress.intermediate || [],
        advanced: firebaseProgress.advanced || [],
        examCompleted: !!firebaseProgress.examCompleted
      };
      setCompletedKings({
        beginner: normalizedProgress.beginner,
        intermediate: normalizedProgress.intermediate,
        advanced: normalizedProgress.advanced
      });
      setExamCompleted(normalizedProgress.examCompleted);
      firebaseDataLoaded.current = true;
      hasLoadedInitialData.current = true;
      return;
    }

    // Priority 2: Load from localStorage if no Firebase data
    const localSaved = localStorage.getItem('kingsOfIsraelProgress');
    if (localSaved) {
      try {
        const localProgress = JSON.parse(localSaved);
        console.log('💾 [KingsOfIsrael] Loading from localStorage:', localProgress);
        const normalizedProgress = {
          beginner: localProgress.beginner || [],
          intermediate: localProgress.intermediate || [],
          advanced: localProgress.advanced || [],
          examCompleted: !!localProgress.examCompleted
        };
        setCompletedKings({
          beginner: normalizedProgress.beginner,
          intermediate: normalizedProgress.intermediate,
          advanced: normalizedProgress.advanced
        });
        setExamCompleted(normalizedProgress.examCompleted);
        hasLoadedInitialData.current = true;

        // Auto-sync to Firebase if user is logged in
        if (userId && setUserData && updateUserProgress) {
          console.log('🔄 [KingsOfIsrael] Auto-syncing localStorage to Firebase');
          setUserData(prev => ({
            ...prev,
            kingsOfIsraelProgress: normalizedProgress
          }));
          updateUserProgress(userId, { kingsOfIsraelProgress: normalizedProgress })
            .then(() => console.log('✅ [KingsOfIsrael] Auto-sync complete'))
            .catch(err => console.error('❌ [KingsOfIsrael] Auto-sync failed:', err));
        }
        return;
      } catch (e) {
        console.error('❌ [KingsOfIsrael] Error parsing localStorage:', e);
      }
    }

    // Priority 3: No data anywhere, mark as loaded with empty state
    console.log('ℹ️ [KingsOfIsrael] No existing progress found, starting fresh');
    hasLoadedInitialData.current = true;
  }, [userData, userId, setUserData]);

  // Sync when Firebase data changes after initial load
  useEffect(() => {
    if (!hasLoadedInitialData.current) return;
    if (!userData?.kingsOfIsraelProgress) return;
    if (firebaseDataLoaded.current) return; // Don't sync if we already loaded from Firebase

    console.log('🔄 [KingsOfIsrael] Syncing updated Firebase data:', userData.kingsOfIsraelProgress);
    const normalizedProgress = {
      beginner: userData.kingsOfIsraelProgress.beginner || [],
      intermediate: userData.kingsOfIsraelProgress.intermediate || [],
      advanced: userData.kingsOfIsraelProgress.advanced || [],
      examCompleted: !!userData.kingsOfIsraelProgress.examCompleted
    };
    setCompletedKings({
      beginner: normalizedProgress.beginner,
      intermediate: normalizedProgress.intermediate,
      advanced: normalizedProgress.advanced
    });
    setExamCompleted(normalizedProgress.examCompleted);
  }, [userData?.kingsOfIsraelProgress]);

  // Save progress whenever completedKings changes (but not on initial load)
  useEffect(() => {
    if (!hasLoadedInitialData.current) {
      console.log('⏭️ [KingsOfIsrael] Skipping save - initial data not loaded yet');
      return;
    }
    if (isInitialSave.current) {
      isInitialSave.current = false;
      return;
    }

    console.log('💾 [KingsOfIsrael] Saving progress:', completedKings);
    const progressPayload = {
      ...completedKings,
      examCompleted
    };
    localStorage.setItem('kingsOfIsraelProgress', JSON.stringify(progressPayload));

    if (userId && setUserData && updateUserProgress) {
      console.log('☁️ [KingsOfIsrael] Syncing to Firebase');
      setUserData(prev => ({
        ...prev,
        kingsOfIsraelProgress: progressPayload
      }));

      updateUserProgress(userId, { kingsOfIsraelProgress: progressPayload })
        .then(() => console.log('✅ [KingsOfIsrael] Firebase save complete'))
        .catch(err => console.error('❌ [KingsOfIsrael] Firebase save failed:', err));
    }
  }, [completedKings, examCompleted, userId, setUserData]);

  // Shuffle array helper
  const shuffleArray = (array) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const buildFinalExamQuestions = (levels) => {
    const quizPool = [];
    const novelPool = [];
    const allKings = [];
    const allEvents = [];
    const allScriptures = [];
    const allVerdicts = [];
    const allProphets = [];

    levels.forEach(level => {
      level.forEach(king => {
        if (!king?.king) return;
        allKings.push(king);
        if (Array.isArray(king.keyEvents)) allEvents.push(...king.keyEvents.filter(Boolean));
        if (king.scripture) allScriptures.push(king.scripture);
        if (king.verdict) allVerdicts.push(king.verdict);
        if (Array.isArray(king.prophets)) allProphets.push(...king.prophets.filter(Boolean));

        if (!Array.isArray(king.questions)) return;
        king.questions.forEach(q => {
          if (!q?.question || !Array.isArray(q.options) || q.options.length < 2) return;
          quizPool.push({
            question: `${king.king}: ${q.question}`,
            options: q.options,
            answer: q.answer
          });
        });
      });
    });

    const unique = (values, current) => Array.from(new Set(values.filter(Boolean))).filter(v => v !== current);

    const buildOptions = (correct, distractorPool) => {
      const distractors = shuffleArray(unique(distractorPool, correct)).slice(0, 3);
      while (distractors.length < 3) {
        distractors.push(`Not ${correct}`);
      }
      return shuffleArray([correct, ...distractors]);
    };

    allKings.forEach(king => {
      if (king.reign) {
        const options = buildOptions(king.king, allKings.map(k => k.king));
        novelPool.push({
          question: `Which king reigned during ${king.reign}?`,
          options,
          answer: king.king
        });
      }

      if (king.scripture) {
        const options = buildOptions(king.scripture, allScriptures);
        novelPool.push({
          question: `Which Scripture range is associated with ${king.king}?`,
          options,
          answer: king.scripture
        });
      }

      if (king.verdict) {
        const options = buildOptions(king.verdict, allVerdicts);
        novelPool.push({
          question: `What is the biblical verdict for ${king.king}?`,
          options,
          answer: king.verdict
        });
      }

      if (Array.isArray(king.keyEvents)) {
        king.keyEvents.slice(0, 2).forEach(event => {
          const options = buildOptions(event, allEvents);
          novelPool.push({
            question: `Which event is associated with ${king.king}?`,
            options,
            answer: event
          });
        });
      }

      if (Array.isArray(king.prophets) && king.prophets.length > 0) {
        king.prophets.slice(0, 1).forEach(prophet => {
          const options = buildOptions(prophet, allProphets.length > 0 ? allProphets : ['Ahijah', 'Elijah', 'Elisha', 'Isaiah']);
          novelPool.push({
            question: `Which prophet is associated with ${king.king}?`,
            options,
            answer: prophet
          });
        });
      }
    });

    const fillPool = (pool, count) => {
      if (!Array.isArray(pool) || pool.length === 0 || count <= 0) return [];
      const out = [];
      while (out.length < count) {
        const batch = shuffleArray(pool).map(item => ({ ...item, options: shuffleArray(item.options) }));
        for (let i = 0; i < batch.length && out.length < count; i += 1) {
          out.push(batch[i]);
        }
      }
      return out;
    };

    const novelTarget = Math.round(FINAL_EXAM_TOTAL_QUESTIONS * FINAL_EXAM_NOVEL_RATIO);
    const quizTarget = FINAL_EXAM_TOTAL_QUESTIONS - novelTarget;
    const selectedQuiz = fillPool(quizPool, quizTarget);
    const selectedNovel = fillPool(novelPool.length > 0 ? novelPool : quizPool, novelTarget);
    return shuffleArray([...selectedQuiz, ...selectedNovel]);
  };

  // Auto-resume: Start at first incomplete level when course loads
  useEffect(() => {
    if (!isLoading && selectedLevel === null && kingsData.beginner.length > 0) {
      // Find first incomplete level
      const beginnerComplete = completedKings.beginner.length === kingsData.beginner.length && kingsData.beginner.length > 0;
      const intermediateComplete = completedKings.intermediate.length === kingsData.intermediate.length && kingsData.intermediate.length > 0;

      if (!beginnerComplete) {
        setSelectedLevel('beginner');
        // Set to first incomplete king in beginner level
        setCurrentKingIndex(completedKings.beginner.length);
      } else if (!intermediateComplete && beginnerComplete) {
        setSelectedLevel('intermediate');
        // Set to first incomplete king in intermediate level
        setCurrentKingIndex(completedKings.intermediate.length);
      } else if (beginnerComplete && intermediateComplete) {
        setSelectedLevel('advanced');
        // Set to first incomplete king in advanced level
        setCurrentKingIndex(completedKings.advanced.length);
      }
    }
  }, [isLoading, kingsData, completedKings]);

  useEffect(() => {
    // Load all three levels (support subdirectory deploys via PUBLIC_URL)
    const base = process.env.PUBLIC_URL || '';
    const loadJson = async (path) => {
      const res = await fetch(`${base}${path}`);
      if (!res.ok) {
        throw new Error(`Failed to load ${path} (${res.status})`);
      }
      // Guard against HTML fallback responses
      const text = await res.text();
      try {
        return JSON.parse(text);
      } catch (e) {
        throw new Error(`Invalid JSON in ${path}`);
      }
    };

    Promise.all([
      loadJson('/kings_of_israel_course/beginner.json'),
      loadJson('/kings_of_israel_course/intermediate.json'),
      loadJson('/kings_of_israel_course/advanced.json')
    ]).then(([beginner, intermediate, advanced]) => {
      setKingsData({ beginner, intermediate, advanced });
      setFinalExamQuestions(buildFinalExamQuestions([beginner, intermediate, advanced]));
      setIsLoading(false);
    }).catch(err => {
      console.error('Error loading Kings of Israel data:', err);
      setLoadError(err.message);
      setIsLoading(false);
    });
  }, []);

  // Load scripture passage when king changes
  useEffect(() => {
    if (!selectedLevel || !kingsData[selectedLevel]?.[currentKingIndex]) {
      setScripturePassage(null);
      return;
    }

    const currentKing = kingsData[selectedLevel][currentKingIndex];
    if (!currentKing.scripture) return;

    setLoadingPassage(true);
    getLocalChapterRange('ESV', currentKing.scripture)
      .then(result => {
        if (result) {
          setScripturePassage(result);
        } else {
          setScripturePassage(null);
        }
        setLoadingPassage(false);
      })
      .catch(err => {
        console.error('Error loading scripture passage:', err);
        setScripturePassage(null);
        setLoadingPassage(false);
      });
  }, [selectedLevel, currentKingIndex, kingsData, userData?.simplifiedMode]);

  // Check if a level is unlocked
  const isLevelUnlocked = (level) => {
    if (level === 'beginner') return true;
    if (level === 'intermediate') return completedKings.beginner.length >= 10;
    if (level === 'advanced') return completedKings.intermediate.length >= 10;
    return false;
  };

  // Get level progress
  const getLevelProgress = (level) => {
    const total = kingsData[level]?.length || 0;
    const completed = completedKings[level]?.length || 0;
    console.log(`📊 [getLevelProgress] Level: ${level}, Completed: ${completed}, Total: ${total}, Array:`, completedKings[level]);
    return { completed, total, percentage: total > 0 ? (completed / total) * 100 : 0 };
  };

  const allLevelsComplete = ['beginner', 'intermediate', 'advanced'].every(level => {
    const total = kingsData[level]?.length || 0;
    const completed = completedKings[level]?.length || 0;
    return total > 0 && completed === total;
  });

  const handleKingComplete = () => {
    const currentKing = kingsData[selectedLevel][currentKingIndex];
    if (!completedKings[selectedLevel].includes(currentKingIndex)) {
      setCompletedKings(prev => ({
        ...prev,
        [selectedLevel]: [...prev[selectedLevel], currentKingIndex]
      }));
    }

    // Move to next king or complete level
    if (currentKingIndex < kingsData[selectedLevel].length - 1) {
      setCurrentKingIndex(currentKingIndex + 1);
      setShowAnswer(false);
    } else {
      // Level complete
      alert(`🎉 ${selectedLevel.charAt(0).toUpperCase() + selectedLevel.slice(1)} Level Complete!\n\nYou've learned about all ${kingsData[selectedLevel].length} kings!`);
      onComplete({ type: 'level', level: selectedLevel, kings: kingsData[selectedLevel].length });
      setSelectedLevel(null);
      setCurrentKingIndex(0);
    }
  };

  const handlePrevious = () => {
    if (currentKingIndex > 0) {
      setCurrentKingIndex(currentKingIndex - 1);
      setShowAnswer(false);
    }
  };

  const handleBackToLevels = () => {
    setSelectedLevel(null);
    setCurrentKingIndex(0);
    setShowAnswer(false);
    setCurrentQuestionIndex(0);
    setQuizAnswers({});
    setShowQuizResults(false);
    setShuffledOptions({});
    setIsStudyMode(true);
    setShowFinalExam(false);
    setFinalExamAnswers({});
    setFinalExamSubmitted(false);
    setFinalExamScore(0);
    setFinalExamPassed(false);
  };

  const handleStartFinalExam = () => {
    setExamAttempt(attempt => attempt + 1);
    setFinalExamQuestions(buildFinalExamQuestions([kingsData.beginner, kingsData.intermediate, kingsData.advanced]));
    setShowFinalExam(true);
    setFinalExamAnswers({});
    setFinalExamSubmitted(false);
    setFinalExamScore(0);
    setFinalExamPassed(false);
  };

  const handleFinalExamSubmit = () => {
    if (finalExamQuestions.length === 0) return;
    const score = finalExamQuestions.reduce((total, question, index) => {
      return total + (finalExamAnswers[index] === question.answer ? 1 : 0);
    }, 0);
    const passScore = Math.ceil((FINAL_EXAM_PASS_PERCENT / 100) * finalExamQuestions.length);
    const passed = score >= passScore;
    setFinalExamScore(score);
    setFinalExamPassed(passed);
    setFinalExamSubmitted(true);
    if (passed) {
      setExamCompleted(true);
      onComplete({ type: 'course', courseId: 'kingsOfIsrael' });
    }
  };

  // Level selection view
  if (!selectedLevel) {
    if (showFinalExam) {
      const passScore = Math.ceil((FINAL_EXAM_PASS_PERCENT / 100) * finalExamQuestions.length);
      const answeredCount = Object.keys(finalExamAnswers).length;

      return (
        <AcademyExamGuard key={examAttempt} completed={finalExamSubmitted} onAbort={handleBackToLevels}>
        <div className="min-h-screen bg-gradient-to-br from-amber-900 via-yellow-900 to-orange-900 p-1 sm:p-2">
          <div className="max-w-4xl mx-auto">
            <div className="p-2 sm:p-3 md:p-4">
              <div className="flex items-center justify-between mb-6">
                <button
                  onClick={handleBackToLevels}
                  className="flex items-center gap-2 text-amber-200 hover:text-white transition-colors"
                >
                  <ArrowLeft size={20} />
                  Back to Levels
                </button>
                {examCompleted && (
                  <div className="flex items-center gap-2 text-green-300 font-semibold">
                    <CheckCircle size={20} />
                    Final Exam Passed
                  </div>
                )}
              </div>

              <div className="bg-gradient-to-br from-amber-600/20 to-orange-600/20 rounded-xl p-6 mb-6">
                <div className="flex items-start gap-3">
                  <Trophy className="text-amber-300 flex-shrink-0" size={32} />
                  <div>
                    <h1 className="text-3xl font-bold text-amber-300 mb-2">Final Exam</h1>
                    <p className="text-slate-200 text-sm">
                      {finalExamQuestions.length} questions with a {Math.round((1 - FINAL_EXAM_NOVEL_RATIO) * 100)}/{Math.round(FINAL_EXAM_NOVEL_RATIO * 100)} review/new mix. Pass by scoring at least {passScore} ({FINAL_EXAM_PASS_PERCENT}%).
                    </p>
                  </div>
                </div>
              </div>

              {finalExamQuestions.length === 0 ? (
                <div className="bg-slate-800/50 rounded-xl p-6 text-center text-slate-200">
                  Final exam questions are still loading. Please try again in a moment.
                </div>
              ) : (
                <>
                  <div className="space-y-6">
                    {finalExamQuestions.map((question, index) => (
                      <div key={index} className="bg-slate-800/50 rounded-xl p-6">
                        <div className="text-slate-400 text-xs mb-2">Question {index + 1}</div>
                        <h3 className="text-white text-lg mb-4">{question.question}</h3>
                        <div className="space-y-3">
                          {question.options.map((option, optionIndex) => {
                            const isSelected = finalExamAnswers[index] === option;
                            const isCorrect = option === question.answer;
                            const showResult = finalExamSubmitted;

                            return (
                              <button
                                key={optionIndex}
                                onClick={() => {
                                  if (!finalExamSubmitted) {
                                    setFinalExamAnswers(prev => ({
                                      ...prev,
                                      [index]: option
                                    }));
                                  }
                                }}
                                disabled={finalExamSubmitted}
                                className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                                  showResult
                                    ? isSelected
                                      ? isCorrect
                                        ? 'bg-green-600 border-green-400 text-white'
                                        : 'bg-red-600 border-red-400 text-white'
                                      : isCorrect
                                      ? 'bg-green-600/30 border-green-400 text-white'
                                      : 'bg-slate-700 border-slate-600 text-slate-400'
                                    : isSelected
                                    ? 'bg-amber-600 border-amber-400 text-white'
                                    : 'bg-slate-700 border-slate-600 text-white hover:border-amber-500'
                                }`}
                              >
                                {option}
                                {showResult && isCorrect && ' ✓'}
                                {showResult && isSelected && !isCorrect && ' ✗'}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-8">
                    {!finalExamSubmitted ? (
                      <button
                        onClick={handleFinalExamSubmit}
                        disabled={answeredCount < finalExamQuestions.length}
                        className={`w-full font-bold py-4 px-6 rounded-xl transition-all ${
                          answeredCount >= finalExamQuestions.length
                            ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white'
                            : 'bg-slate-700 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        Submit Final Exam
                      </button>
                    ) : (
                      <div className="bg-slate-800/50 rounded-xl p-6 text-center">
                        <Trophy className="text-amber-300 mx-auto mb-3" size={48} />
                        <h3 className="text-2xl font-bold text-white mb-2">Final Exam Results</h3>
                        <p className="text-amber-200 text-lg mb-3">
                          Score: {finalExamScore} / {finalExamQuestions.length} (Pass {passScore}+)
                        </p>
                        <p className={`text-sm mb-4 ${finalExamPassed ? 'text-green-300' : 'text-red-300'}`}>
                          {finalExamPassed
                            ? 'Excellent work. You have completed the Kings of Israel course.'
                            : 'Review the material and try again to earn a passing score.'}
                        </p>
                        {!finalExamPassed && (
                          <button
                            onClick={handleStartFinalExam}
                            className="bg-slate-600 hover:bg-slate-500 text-white font-semibold py-2 px-4 rounded-lg transition-all"
                          >
                            Retake Exam
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
        </AcademyExamGuard>
      );
    }

    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-900 via-yellow-900 to-orange-900 p-1 sm:p-2">
        <div className="max-w-4xl mx-auto">
          <div className="p-2 sm:p-3 md:p-4">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <Crown className="text-amber-400" size={40} />
                <div>
                  <h1 className="text-3xl font-bold text-amber-400">{academyInfo.title}</h1>
                  <p className="text-slate-300 text-sm mt-1">{academyInfo.scope} · {academyInfo.format}</p><p className="text-slate-300 text-sm mt-1">{academyInfo.description}</p><p className="text-slate-300 text-sm mt-1">{academyInfo.prerequisites}</p>
                </div>
              </div>
              <button
                onClick={onCancel}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <ArrowLeft size={28} />
              </button>
            </div>

            {/* Overview */}
            <div className="bg-gradient-to-br from-amber-600/20 to-orange-600/20 rounded-xl p-6 mb-8">
              <div className="flex items-start gap-1 sm:p-2">
                <Shield className="text-amber-400 flex-shrink-0" size={32} />
                <div>
                  <h3 className="text-xl font-bold text-amber-300 mb-2">About This Course</h3>
                  <p className="text-slate-200 text-sm mb-2">
                    Master the chronology of the Kings of Israel and Judah through three progressive levels:
                  </p>
                  <ul className="text-slate-300 text-sm space-y-1 ml-4">
                    <li>• <strong>Beginner:</strong> Study detailed history and answer 5 quiz questions per king</li>
                    <li>• <strong>Intermediate:</strong> Discover which prophets ministered during each reign</li>
                    <li>• <strong>Advanced:</strong> Deep dive into prophetic ministry with harder questions</li>
                  </ul>
                </div>
              </div>

              {/* Final Exam */}
              <div
                onClick={() => allLevelsComplete && handleStartFinalExam()}
                className={`p-4 sm:p-6 rounded-xl border-2 transition-all ${
                  allLevelsComplete
                    ? 'bg-gradient-to-r from-amber-600/20 to-orange-600/20 border-amber-500/50 hover:border-amber-400 cursor-pointer'
                    : 'bg-slate-700/30 border-slate-600 opacity-50 cursor-not-allowed'
                }`}
              >
                <div className="flex items-start sm:items-center justify-between mb-3 gap-3">
                  <div className="flex items-start sm:items-center gap-3 flex-1 min-w-0">
                    {allLevelsComplete ? (
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-amber-600 flex items-center justify-center flex-shrink-0">
                        <Trophy className="text-white" size={20} />
                      </div>
                    ) : (
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-slate-600 flex items-center justify-center flex-shrink-0">
                        <Lock className="text-slate-400" size={20} />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg sm:text-xl font-bold text-white mb-1">Final Exam</h3>
                      <p className="text-xs sm:text-sm text-slate-300">{FINAL_EXAM_TOTAL_QUESTIONS} questions across all levels ({Math.round((1 - FINAL_EXAM_NOVEL_RATIO) * 100)}% review, {Math.round(FINAL_EXAM_NOVEL_RATIO * 100)}% new)</p>
                    </div>
                  </div>
                  {allLevelsComplete && (
                    examCompleted ? (
                      <div className="flex items-center gap-2 text-green-300 font-semibold">
                        <CheckCircle size={20} />
                        Completed
                      </div>
                    ) : (
                      <ChevronRight className="text-amber-400 flex-shrink-0 hidden sm:block" size={28} />
                    )
                  )}
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div className="text-xs sm:text-sm text-slate-300">
                    {allLevelsComplete
                      ? `${finalExamQuestions.length} questions • Pass ${Math.ceil((FINAL_EXAM_PASS_PERCENT / 100) * finalExamQuestions.length)}+`
                      : 'Complete all levels to unlock'}
                  </div>
                  {allLevelsComplete && (
                    <div className="w-full sm:w-1/3 bg-slate-700 rounded-full h-2">
                      <div
                        className="bg-amber-500 h-2 rounded-full transition-all"
                        style={{ width: examCompleted ? '100%' : '0%' }}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Levels */}
            <div className="space-y-4">
              {/* Beginner */}
              <div
                onClick={() => isLevelUnlocked('beginner') && setSelectedLevel('beginner')}
                className={`p-4 sm:p-6 rounded-xl border-2 transition-all ${
                  isLevelUnlocked('beginner')
                    ? 'bg-gradient-to-r from-green-600/20 to-emerald-600/20 border-green-500/50 hover:border-green-400 cursor-pointer'
                    : 'bg-slate-700/30 border-slate-600 opacity-50 cursor-not-allowed'
                }`}
              >
                <div className="flex items-start sm:items-center justify-between mb-3 gap-3">
                  <div className="flex items-start sm:items-center gap-3 flex-1 min-w-0">
                    {isLevelUnlocked('beginner') ? (
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-green-600 flex items-center justify-center flex-shrink-0">
                        <BookOpen className="text-white" size={20} />
                      </div>
                    ) : (
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-slate-600 flex items-center justify-center flex-shrink-0">
                        <Lock className="text-slate-400" size={20} />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg sm:text-xl font-bold text-white mb-1">Beginner Level</h3>
                      <p className="text-xs sm:text-sm text-slate-300">Study each king's history and pass quizzes (5 questions each)</p>
                    </div>
                  </div>
                  {isLevelUnlocked('beginner') && <ChevronRight className="text-green-400 flex-shrink-0 hidden sm:block" size={28} />}
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div className="text-xs sm:text-sm text-slate-300">
                    {getLevelProgress('beginner').completed} / {getLevelProgress('beginner').total} Kings Learned
                  </div>
                  <div className="w-full sm:w-1/3 bg-slate-700 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full transition-all"
                      style={{ width: `${getLevelProgress('beginner').percentage}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Intermediate */}
              <div
                onClick={() => isLevelUnlocked('intermediate') && setSelectedLevel('intermediate')}
                className={`p-4 sm:p-6 rounded-xl border-2 transition-all ${
                  isLevelUnlocked('intermediate')
                    ? 'bg-gradient-to-r from-blue-600/20 to-cyan-600/20 border-blue-500/50 hover:border-blue-400 cursor-pointer'
                    : 'bg-slate-700/30 border-slate-600 opacity-50 cursor-not-allowed'
                }`}
              >
                <div className="flex items-start sm:items-center justify-between mb-3 gap-3">
                  <div className="flex items-start sm:items-center gap-3 flex-1 min-w-0">
                    {isLevelUnlocked('intermediate') ? (
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0">
                        <Scroll className="text-white" size={20} />
                      </div>
                    ) : (
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-slate-600 flex items-center justify-center flex-shrink-0">
                        <Lock className="text-slate-400" size={20} />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg sm:text-xl font-bold text-white mb-1">Intermediate Level</h3>
                      <p className="text-xs sm:text-sm text-slate-300">Learn which prophets served during each reign</p>
                    </div>
                  </div>
                  {isLevelUnlocked('intermediate') && <ChevronRight className="text-blue-400 flex-shrink-0 hidden sm:block" size={28} />}
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div className="text-xs sm:text-sm text-slate-300">
                    {isLevelUnlocked('intermediate') ? `${getLevelProgress('intermediate').completed} / ${getLevelProgress('intermediate').total} Kings Learned` : 'Complete 10 beginner kings to unlock'}
                  </div>
                  {isLevelUnlocked('intermediate') && (
                    <div className="w-full sm:w-1/3 bg-slate-700 rounded-full h-2">
                      <div
                        className="bg-blue-500 h-2 rounded-full transition-all"
                        style={{ width: `${getLevelProgress('intermediate').percentage}%` }}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Advanced */}
              <div
                onClick={() => isLevelUnlocked('advanced') && setSelectedLevel('advanced')}
                className={`p-4 sm:p-6 rounded-xl border-2 transition-all ${
                  isLevelUnlocked('advanced')
                    ? 'bg-gradient-to-r from-purple-600/20 to-teal-600/20 border-purple-500/50 hover:border-purple-400 cursor-pointer'
                    : 'bg-slate-700/30 border-slate-600 opacity-50 cursor-not-allowed'
                }`}
              >
                <div className="flex items-start sm:items-center justify-between mb-3 gap-3">
                  <div className="flex items-start sm:items-center gap-3 flex-1 min-w-0">
                    {isLevelUnlocked('advanced') ? (
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-purple-600 flex items-center justify-center flex-shrink-0">
                        <Trophy className="text-white" size={20} />
                      </div>
                    ) : (
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-slate-600 flex items-center justify-center flex-shrink-0">
                        <Lock className="text-slate-400" size={20} />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg sm:text-xl font-bold text-white mb-1">Advanced Level</h3>
                      <p className="text-xs sm:text-sm text-slate-300">Study prophetic ministry and pass harder quizzes (5 questions each)</p>
                    </div>
                  </div>
                  {isLevelUnlocked('advanced') && <ChevronRight className="text-purple-400 flex-shrink-0 hidden sm:block" size={28} />}
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div className="text-xs sm:text-sm text-slate-300">
                    {isLevelUnlocked('advanced') ? `${getLevelProgress('advanced').completed} / ${getLevelProgress('advanced').total} Kings Learned` : 'Complete 10 intermediate kings to unlock'}
                  </div>
                  {isLevelUnlocked('advanced') && (
                    <div className="w-full sm:w-1/3 bg-slate-700 rounded-full h-2">
                      <div
                        className="bg-purple-500 h-2 rounded-full transition-all"
                        style={{ width: `${getLevelProgress('advanced').percentage}%` }}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Learning view - Beginner: Detailed with Quiz, Others: Flashcard style
  if (selectedLevel && kingsData[selectedLevel]?.length > 0) {
    const currentKing = kingsData[selectedLevel][currentKingIndex];
    const levelColors = {
      beginner: { bg: 'from-green-900', border: 'border-green-500', text: 'text-green-400' },
      intermediate: { bg: 'from-blue-900', border: 'border-blue-500', text: 'text-blue-400' },
      advanced: { bg: 'from-purple-900', border: 'border-purple-500', text: 'text-purple-400' }
    };
    const colors = levelColors[selectedLevel];

    // BEGINNER LEVEL: Detailed study with quiz questions
    if (selectedLevel === 'beginner') {
      const currentQuestion = currentKing.questions?.[currentQuestionIndex];
      const score = Object.values(quizAnswers).filter(a => a.correct).length;

      // Generate shuffle key for current question
      const shuffleKey = `${currentKingIndex}-${currentQuestionIndex}`;

      // Shuffle options if not already shuffled for this question
      if (currentQuestion && !shuffledOptions[shuffleKey]) {
        const newShuffled = { ...shuffledOptions };
        newShuffled[shuffleKey] = shuffleArray(currentQuestion.options);
        setShuffledOptions(newShuffled);
      }

      // Get shuffled options for current question
      const displayOptions = shuffledOptions[shuffleKey] || currentQuestion?.options || [];

      return (
        <div className={`min-h-screen bg-gradient-to-br ${colors.bg} via-slate-900 to-slate-900 p-4`}>
          <div className="max-w-4xl mx-auto">
            <div className="p-2 sm:p-3 md:p-4">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <button
                  onClick={handleBackToLevels}
                  className={`flex items-center gap-2 ${colors.text} hover:opacity-80 transition-colors`}
                >
                  <ArrowLeft size={20} />
                  Back to Levels
                </button>
                <div className={`${colors.text} font-bold`}>
                  King {currentKingIndex + 1} / {kingsData[selectedLevel].length}
                </div>
              </div>

              {/* King Title */}
              <div className="text-center mb-8">
                <Crown className={`${colors.text} mx-auto mb-4`} size={64} />
                <h1 className="text-5xl font-bold text-white mb-2">{currentKing.king}</h1>
                <p className="text-2xl text-amber-400">{currentKing.reign}</p>
              </div>

              {/* King Details */}
              <div className="space-y-6 mb-8">
                {/* Description */}
                <div className="bg-slate-700/50 rounded-xl p-6">
                  <h3 className="text-xl font-bold text-green-300 mb-3 flex items-center gap-2">
                    <BookOpen size={24} />
                    About This King
                  </h3>
                  <p className="text-slate-200 text-base sm:text-lg leading-relaxed">{currentKing.description}</p>
                </div>

                {/* Key Events */}
                {currentKing.keyEvents && (
                  <div className="bg-slate-700/50 rounded-xl p-6">
                    <h3 className="text-xl font-bold text-green-300 mb-3 flex items-center gap-2">
                      <Star size={24} />
                      Key Events
                    </h3>
                    <ul className="space-y-2">
                      {currentKing.keyEvents.map((event, i) => (
                        <li key={i} className="text-slate-200 flex items-start gap-2">
                          <span className="text-green-400 mt-1">•</span>
                          <span>{event}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Scripture & Verdict */}
                <div className="grid grid-cols-2 gap-1 sm:p-2">
                  <div className="bg-slate-700/50 rounded-xl p-2">
                    <h4 className="text-sm font-bold text-green-300 mb-2">Scripture Reference</h4>
                    <p className="text-slate-200">{currentKing.scripture}</p>
                  </div>
                  <div className="bg-slate-700/50 rounded-xl p-2">
                    <h4 className="text-sm font-bold text-green-300 mb-2">God's Verdict</h4>
                    <p className="text-slate-200">{currentKing.verdict}</p>
                  </div>
                </div>

                {/* Full Scripture Passage */}
                {loadingPassage ? (
                  <div className="bg-slate-700/50 rounded-xl p-6 text-center">
                    <p className="text-slate-400">Loading scripture passage...</p>
                  </div>
                ) : scripturePassage ? (
                  <div className="bg-slate-700/50 rounded-xl p-6">
                    <h3 className="text-xl font-bold text-green-300 mb-3 flex items-center gap-2">
                      <Scroll size={24} />
                      Full Scripture Passage ({currentKing.scripture})
                    </h3>
                    <div className="max-h-96 overflow-y-auto bg-slate-800/50 rounded-lg p-2">
                      <p className="text-slate-200 text-sm sm:text-base leading-relaxed whitespace-pre-line font-serif">
                        {scripturePassage.text}
                      </p>
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Quiz Section */}
              {!showQuizResults && currentQuestion && (
                <div className="bg-gradient-to-br from-amber-900/30 to-orange-900/30 rounded-xl p-6 mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-2xl font-bold text-amber-300">
                      Question {currentQuestionIndex + 1} of 5
                    </h3>
                    <span className="text-slate-300">
                      Score: {score} / {currentQuestionIndex}
                    </span>
                  </div>

                  <p className="text-xl text-white mb-6">{currentQuestion.question}</p>

                  <div className="space-y-3">
                    {displayOptions.map((option, i) => {
                      const isSelected = quizAnswers[currentQuestionIndex]?.selected === option;
                      const isCorrect = option === currentQuestion.answer;
                      const showResult = quizAnswers[currentQuestionIndex] !== undefined;

                      return (
                        <button
                          key={i}
                          onClick={() => {
                            if (!showResult) {
                              setQuizAnswers(prev => ({
                                ...prev,
                                [currentQuestionIndex]: {
                                  selected: option,
                                  correct: isCorrect
                                }
                              }));
                            }
                          }}
                          disabled={showResult}
                          className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                            showResult
                              ? isSelected
                                ? isCorrect
                                  ? 'bg-green-600 border-green-400 text-white'
                                  : 'bg-red-600 border-red-400 text-white'
                                : isCorrect
                                ? 'bg-green-600/30 border-green-400 text-white'
                                : 'bg-slate-700 border-slate-600 text-slate-400'
                              : isSelected
                              ? 'bg-amber-600 border-amber-400 text-white'
                              : 'bg-slate-700 border-slate-600 text-white hover:border-amber-500'
                          }`}
                        >
                          {option}
                          {showResult && isCorrect && ' ✓'}
                          {showResult && isSelected && !isCorrect && ' ✗'}
                        </button>
                      );
                    })}
                  </div>

                  {quizAnswers[currentQuestionIndex] && (
                    <div className="mt-6">
                      <button
                        onClick={() => {
                          if (currentQuestionIndex < 4) {
                            setCurrentQuestionIndex(currentQuestionIndex + 1);
                          } else {
                            setShowQuizResults(true);
                          }
                        }}
                        className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-bold py-3 px-6 rounded-lg transition-all"
                      >
                        {currentQuestionIndex < 4 ? 'Next Question' : 'See Results'}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Quiz Results */}
              {showQuizResults && (
                <div className="bg-gradient-to-br from-amber-900/30 to-orange-900/30 rounded-xl p-6 mb-6 text-center">
                  <Trophy className="text-amber-400 mx-auto mb-4" size={64} />
                  <h3 className="text-3xl font-bold text-white mb-2">Quiz Complete!</h3>
                  <p className="text-2xl text-amber-300 mb-6">
                    You scored {score} out of 5
                  </p>
                  <p className="text-slate-300 mb-6">
                    {score === 5 ? '🎉 Perfect! You mastered this king!' :
                     score >= 4 ? '👑 Great job! You know this king well!' :
                     score >= 4 ? '👍 Good effort! Review the details and try again.' :
                     '📚 Keep studying! Review the material above.'}
                  </p>
                  <div className="flex gap-1 sm:p-2">
                    <button
                      onClick={() => {
                        setCurrentQuestionIndex(0);
                        setQuizAnswers({});
                        setShowQuizResults(false);
                        // Clear shuffled options for this king to get new shuffle
                        const newShuffled = { ...shuffledOptions };
                        for (let i = 0; i < 5; i++) {
                          delete newShuffled[`${currentKingIndex}-${i}`];
                        }
                        setShuffledOptions(newShuffled);
                      }}
                      className="flex-1 bg-slate-600 hover:bg-slate-500 text-white font-bold py-3 px-6 rounded-lg transition-all"
                    >
                      Retake Quiz
                    </button>
                    <button
                      onClick={async () => {
                        console.log(`🎯 Quiz Results - Score: ${score}/5, King Index: ${currentKingIndex}, Level: beginner`);
                        console.log(`📋 Current completedKings.beginner:`, completedKings.beginner);

                        let updatedCompletedKings = completedKings;

                        if (score >= 4) {
                          console.log('✅ Score >= 4, checking if already completed...');
                          // Mark as completed and move to next
                          if (!completedKings.beginner.includes(currentKingIndex)) {
                            console.log('➕ Adding king to completed list');
                            updatedCompletedKings = {
                              ...completedKings,
                              beginner: [...completedKings.beginner, currentKingIndex]
                            };

                            // Save immediately to localStorage and Firebase
                            localStorage.setItem('kingsOfIsraelProgress', JSON.stringify({ ...updatedCompletedKings, examCompleted }));
                            console.log('💾 Saved to localStorage immediately');
                            console.log('💾 localStorage data:', JSON.stringify(updatedCompletedKings));

                            setCompletedKings(updatedCompletedKings);
                            console.log('📝 Updated completedKings state with:', updatedCompletedKings);

                            // Save to Firebase synchronously before navigation
                            if (userId && setUserData && updateUserProgress) {
                              console.log('☁️ Saving to Firebase immediately before navigation');
                              setUserData(prev => ({
                                ...prev,
                                kingsOfIsraelProgress: { ...updatedCompletedKings, examCompleted }
                              }));

                              try {
                                await updateUserProgress(userId, {
                                  kingsOfIsraelProgress: { ...updatedCompletedKings, examCompleted }
                                });
                                console.log('✅ Successfully saved to Firebase before navigation');
                              } catch (err) {
                                console.error('❌ Error saving to Firebase:', err);
                              }
                            }
                          } else {
                            console.log('ℹ️ King already in completed list');
                          }
                        } else {
                          console.log('❌ Score < 4, not marking as completed');
                        }

                        if (currentKingIndex < kingsData.beginner.length - 1) {
                          setCurrentKingIndex(currentKingIndex + 1);
                          setCurrentQuestionIndex(0);
                          setQuizAnswers({});
                          setShowQuizResults(false);
                        } else {
                          alert(`🎉 Beginner Level Complete!\n\nYou've learned about all ${kingsData.beginner.length} kings!`);
                          onComplete({ type: 'level', level: 'beginner', kings: kingsData.beginner.length });
                          setSelectedLevel(null);
                          setCurrentKingIndex(0);
                          setCurrentQuestionIndex(0);
                          setQuizAnswers({});
                          setShowQuizResults(false);
                        }
                      }}
                      disabled={score < 4}
                      className={`flex-1 ${
                        score >= 4
                          ? 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500'
                          : 'bg-slate-700 cursor-not-allowed opacity-50'
                      } text-white font-bold py-3 px-6 rounded-lg transition-all flex items-center justify-center gap-2`}
                    >
                      {currentKingIndex === kingsData.beginner.length - 1 ? (
                        <>
                          <Trophy size={20} />
                          Complete Level
                        </>
                      ) : (
                        <>
                          Next King
                          <ChevronRight size={20} />
                        </>
                      )}
                    </button>
                  </div>
                  {score < 4 && (
                    <p className="text-yellow-300 text-sm mt-4">
                      You need to score at least 4 out of 5 to continue.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    // ADVANCED LEVEL: Prophet-focused with quiz questions
    if (selectedLevel === 'advanced') {
      const currentQuestion = currentKing.questions?.[currentQuestionIndex];
      const score = Object.values(quizAnswers).filter(a => a.correct).length;

      // Generate shuffle key for current question
      const shuffleKey = `${currentKingIndex}-${currentQuestionIndex}`;

      // Shuffle options if not already shuffled for this question
      if (currentQuestion && !shuffledOptions[shuffleKey]) {
        const newShuffled = { ...shuffledOptions };
        newShuffled[shuffleKey] = shuffleArray(currentQuestion.options);
        setShuffledOptions(newShuffled);
      }

      // Get shuffled options for current question
      const displayOptions = shuffledOptions[shuffleKey] || currentQuestion?.options || [];

      return (
        <div className={`min-h-screen bg-gradient-to-br ${colors.bg} via-slate-900 to-slate-900 p-4`}>
          <div className="max-w-4xl mx-auto">
            <div className="p-2 sm:p-3 md:p-4">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <button
                  onClick={handleBackToLevels}
                  className={`flex items-center gap-2 ${colors.text} hover:opacity-80 transition-colors`}
                >
                  <ArrowLeft size={20} />
                  Back to Levels
                </button>
                <div className={`${colors.text} font-bold`}>
                  King {currentKingIndex + 1} / {kingsData[selectedLevel].length}
                </div>
              </div>

              {/* King Title */}
              <div className="text-center mb-8">
                <Crown className={`${colors.text} mx-auto mb-4`} size={64} />
                <h1 className="text-5xl font-bold text-white mb-2">{currentKing.king}</h1>
                <p className="text-2xl text-amber-400">{currentKing.reign}</p>
                {currentKing.prophets && currentKing.prophets.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2 justify-center">
                    {currentKing.prophets.map((prophet, i) => (
                      <span key={i} className="bg-purple-600 text-white px-4 py-2 rounded-full text-lg font-semibold">
                        Prophet: {prophet}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* King Details - Prophet Focused - Only show in study mode */}
              {isStudyMode && (
                <div className="space-y-6 mb-8">
                  {/* Description */}
                  <div className="bg-slate-700/50 rounded-xl p-6">
                    <h3 className="text-xl font-bold text-purple-300 mb-3 flex items-center gap-2">
                      <Scroll size={24} />
                      Prophetic Ministry During This Reign
                    </h3>
                    <p className="text-slate-200 text-base sm:text-lg leading-relaxed">{currentKing.description}</p>
                  </div>

                  {/* Prophetic Details */}
                  {currentKing.propheticDetails && (
                    <div className="bg-slate-700/50 rounded-xl p-6">
                      <h3 className="text-xl font-bold text-purple-300 mb-3 flex items-center gap-2">
                        <Star size={24} />
                        Key Prophetic Events
                      </h3>
                      <ul className="space-y-2">
                        {currentKing.propheticDetails.map((detail, i) => (
                          <li key={i} className="text-slate-200 flex items-start gap-2">
                            <span className="text-purple-400 mt-1">•</span>
                            <span>{detail}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Scripture */}
                  <div className="bg-slate-700/50 rounded-xl p-2">
                    <h4 className="text-sm font-bold text-purple-300 mb-2">Scripture Reference</h4>
                    <p className="text-slate-200">{currentKing.scripture}</p>
                  </div>

                  {/* Full Scripture Passage */}
                  {loadingPassage ? (
                    <div className="bg-slate-700/50 rounded-xl p-6 text-center">
                      <p className="text-slate-400">Loading scripture passage...</p>
                    </div>
                  ) : scripturePassage ? (
                    <div className="bg-slate-700/50 rounded-xl p-6">
                      <h3 className="text-xl font-bold text-purple-300 mb-3 flex items-center gap-2">
                        <Scroll size={24} />
                        Full Scripture Passage ({currentKing.scripture})
                      </h3>
                      <div className="max-h-96 overflow-y-auto bg-slate-800/50 rounded-lg p-2">
                        <p className="text-slate-200 text-sm sm:text-base leading-relaxed whitespace-pre-line font-serif">
                          {scripturePassage.text}
                        </p>
                      </div>
                    </div>
                  ) : null}

                  {/* Start Quiz Button */}
                  <div className="text-center">
                    <button
                      onClick={() => setIsStudyMode(false)}
                      className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold py-4 px-8 rounded-xl transition-all transform hover:scale-105"
                    >
                      Start Quiz
                    </button>
                  </div>
                </div>
              )}

              {/* Quiz Section - Only show in quiz mode */}
              {!isStudyMode && !showQuizResults && currentQuestion && (
                <div className="bg-gradient-to-br from-amber-900/30 to-orange-900/30 rounded-xl p-6 mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-2xl font-bold text-amber-300">
                      Question {currentQuestionIndex + 1} of 5
                    </h3>
                    <span className="text-slate-300">
                      Score: {score} / {currentQuestionIndex}
                    </span>
                  </div>

                  <p className="text-xl text-white mb-6">{currentQuestion.question}</p>

                  <div className="space-y-3">
                    {displayOptions.map((option, i) => {
                      const isSelected = quizAnswers[currentQuestionIndex]?.selected === option;
                      const isCorrect = option === currentQuestion.answer;
                      const showResult = quizAnswers[currentQuestionIndex] !== undefined;

                      return (
                        <button
                          key={i}
                          onClick={() => {
                            if (!showResult) {
                              setQuizAnswers(prev => ({
                                ...prev,
                                [currentQuestionIndex]: {
                                  selected: option,
                                  correct: isCorrect
                                }
                              }));
                            }
                          }}
                          disabled={showResult}
                          className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                            showResult
                              ? isSelected
                                ? isCorrect
                                  ? 'bg-green-600 border-green-400 text-white'
                                  : 'bg-red-600 border-red-400 text-white'
                                : isCorrect
                                ? 'bg-green-600/30 border-green-400 text-white'
                                : 'bg-slate-700 border-slate-600 text-slate-400'
                              : isSelected
                              ? 'bg-amber-600 border-amber-400 text-white'
                              : 'bg-slate-700 border-slate-600 text-white hover:border-amber-500'
                          }`}
                        >
                          {option}
                          {showResult && isCorrect && ' ✓'}
                          {showResult && isSelected && !isCorrect && ' ✗'}
                        </button>
                      );
                    })}
                  </div>

                  {quizAnswers[currentQuestionIndex] && (
                    <div className="mt-6">
                      <button
                        onClick={() => {
                          if (currentQuestionIndex < 4) {
                            setCurrentQuestionIndex(currentQuestionIndex + 1);
                          } else {
                            setShowQuizResults(true);
                          }
                        }}
                        className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold py-3 px-6 rounded-lg transition-all"
                      >
                        {currentQuestionIndex < 4 ? 'Next Question' : 'See Results'}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Quiz Results */}
              {!isStudyMode && showQuizResults && (
                <div className="bg-gradient-to-br from-amber-900/30 to-orange-900/30 rounded-xl p-6 mb-6 text-center">
                  <Trophy className="text-amber-400 mx-auto mb-4" size={64} />
                  <h3 className="text-3xl font-bold text-white mb-2">Quiz Complete!</h3>
                  <p className="text-2xl text-amber-300 mb-6">
                    You scored {score} out of 5
                  </p>
                  <p className="text-slate-300 mb-6">
                    {score === 5 ? '🎉 Perfect! You mastered the prophetic ministry during this reign!' :
                     score >= 4 ? '👑 Excellent! You understand the prophetic context well!' :
                     score >= 4 ? '👍 Good effort! Review the prophetic details and try again.' :
                     '📚 Keep studying! Review the prophetic ministry section above.'}
                  </p>
                  <div className="flex gap-1 sm:p-2">
                    <button
                      onClick={() => {
                        setCurrentQuestionIndex(0);
                        setQuizAnswers({});
                        setShowQuizResults(false);
                        setIsStudyMode(true);
                        // Clear shuffled options for this king to get new shuffle
                        const newShuffled = { ...shuffledOptions };
                        for (let i = 0; i < 5; i++) {
                          delete newShuffled[`${currentKingIndex}-${i}`];
                        }
                        setShuffledOptions(newShuffled);
                      }}
                      className="flex-1 bg-slate-600 hover:bg-slate-500 text-white font-bold py-3 px-6 rounded-lg transition-all"
                    >
                      Study Again
                    </button>
                    <button
                      onClick={async () => {
                        if (score >= 4) {
                          // Mark as completed and move to next
                          if (!completedKings.advanced.includes(currentKingIndex)) {
                            const updatedCompletedKings = {
                              ...completedKings,
                              advanced: [...completedKings.advanced, currentKingIndex]
                            };

                            // Save immediately to localStorage and Firebase
                            localStorage.setItem('kingsOfIsraelProgress', JSON.stringify({ ...updatedCompletedKings, examCompleted }));
                            console.log('💾 [Advanced] Saved to localStorage immediately');

                            setCompletedKings(updatedCompletedKings);

                            // Save to Firebase synchronously before navigation
                            if (userId && setUserData && updateUserProgress) {
                              console.log('☁️ [Advanced] Saving to Firebase immediately before navigation');
                              setUserData(prev => ({
                                ...prev,
                                kingsOfIsraelProgress: { ...updatedCompletedKings, examCompleted }
                              }));

                              try {
                                await updateUserProgress(userId, {
                                  kingsOfIsraelProgress: { ...updatedCompletedKings, examCompleted }
                                });
                                console.log('✅ [Advanced] Successfully saved to Firebase before navigation');
                              } catch (err) {
                                console.error('❌ [Advanced] Error saving to Firebase:', err);
                              }
                            }
                          }

                          if (currentKingIndex < kingsData.advanced.length - 1) {
                            setCurrentKingIndex(currentKingIndex + 1);
                            setCurrentQuestionIndex(0);
                            setQuizAnswers({});
                            setShowQuizResults(false);
                            setIsStudyMode(true);
                          } else {
                            alert(`🎉 Advanced Level Complete!\n\nYou've mastered the prophetic ministry of all ${kingsData.advanced.length} kings!`);
                            onComplete({ type: 'level', level: 'advanced', kings: kingsData.advanced.length });
                            setSelectedLevel(null);
                            setCurrentKingIndex(0);
                            setCurrentQuestionIndex(0);
                            setQuizAnswers({});
                            setShowQuizResults(false);
                            setIsStudyMode(true);
                          }
                        }
                      }}
                      disabled={score < 4}
                      className={`flex-1 ${
                        score >= 4
                          ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500'
                          : 'bg-slate-700 cursor-not-allowed opacity-50'
                      } text-white font-bold py-3 px-6 rounded-lg transition-all flex items-center justify-center gap-2`}
                    >
                      {currentKingIndex === kingsData.advanced.length - 1 ? (
                        <>
                          <Trophy size={20} />
                          Complete Level
                        </>
                      ) : (
                        <>
                          Next King
                          <ChevronRight size={20} />
                        </>
                      )}
                    </button>
                  </div>
                  {score < 4 && (
                    <p className="text-yellow-300 text-sm mt-4">
                      You need to score at least 4 out of 5 to continue.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    // INTERMEDIATE LEVEL: Event-focused with quiz questions
    if (selectedLevel === 'intermediate') {
      const currentQuestion = currentKing.questions?.[currentQuestionIndex];
      const score = Object.values(quizAnswers).filter(a => a.correct).length;

      // Generate shuffle key for current question
      const shuffleKey = `${currentKingIndex}-${currentQuestionIndex}`;

      // Shuffle options if not already shuffled for this question
      if (currentQuestion && !shuffledOptions[shuffleKey]) {
        const newShuffled = { ...shuffledOptions };
        newShuffled[shuffleKey] = shuffleArray(currentQuestion.options);
        setShuffledOptions(newShuffled);
      }

      // Get shuffled options for current question
      const displayOptions = shuffledOptions[shuffleKey] || currentQuestion?.options || [];

      return (
        <div className={`min-h-screen bg-gradient-to-br ${colors.bg} via-slate-900 to-slate-900 p-4`}>
          <div className="max-w-4xl mx-auto">
            <div className="p-2 sm:p-3 md:p-4">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <button
                  onClick={handleBackToLevels}
                  className={`flex items-center gap-2 ${colors.text} hover:opacity-80 transition-colors`}
                >
                  <ArrowLeft size={20} />
                  Back to Levels
                </button>
                <div className={`${colors.text} font-bold`}>
                  King {currentKingIndex + 1} / {kingsData[selectedLevel].length}
                </div>
              </div>

              {/* King Title */}
              <div className="text-center mb-8">
                <Crown className={`${colors.text} mx-auto mb-4`} size={64} />
                <h1 className="text-5xl font-bold text-white mb-2">{currentKing.king}</h1>
                <p className="text-2xl text-amber-400">{currentKing.reign}</p>
                {currentKing.prophets && currentKing.prophets.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2 justify-center">
                    {currentKing.prophets.map((prophet, i) => (
                      <span key={i} className="bg-blue-600 text-white px-4 py-2 rounded-full text-lg font-semibold">
                        Prophet: {prophet}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* King Details - Event Focused - Only show in study mode */}
              {isStudyMode && (
                <div className="space-y-6 mb-8">
                  {/* Description */}
                  <div className="bg-slate-700/50 rounded-xl p-6">
                    <h3 className="text-xl font-bold text-blue-300 mb-3 flex items-center gap-2">
                      <Scroll size={24} />
                      Historical Overview
                    </h3>
                    <p className="text-slate-200 text-base sm:text-lg leading-relaxed">{currentKing.description}</p>
                  </div>

                  {/* Key Events */}
                  {currentKing.keyEvents && (
                    <div className="bg-slate-700/50 rounded-xl p-6">
                      <h3 className="text-xl font-bold text-blue-300 mb-3 flex items-center gap-2">
                        <Star size={24} />
                        Key Events
                      </h3>
                      <ul className="space-y-2">
                        {currentKing.keyEvents.map((event, i) => (
                          <li key={i} className="text-slate-200 flex items-start gap-2">
                            <span className="text-blue-400 mt-1">•</span>
                            <span>{event}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Scripture */}
                  <div className="bg-slate-700/50 rounded-xl p-2">
                    <h4 className="text-sm font-bold text-blue-300 mb-2">Scripture Reference</h4>
                    <p className="text-slate-200">{currentKing.scripture}</p>
                  </div>

                  {/* Full Scripture Passage */}
                  {loadingPassage ? (
                    <div className="bg-slate-700/50 rounded-xl p-6 text-center">
                      <p className="text-slate-400">Loading scripture passage...</p>
                    </div>
                  ) : scripturePassage ? (
                    <div className="bg-slate-700/50 rounded-xl p-6">
                      <h3 className="text-xl font-bold text-blue-300 mb-3 flex items-center gap-2">
                        <Scroll size={24} />
                        Full Scripture Passage ({currentKing.scripture})
                      </h3>
                      <div className="max-h-96 overflow-y-auto bg-slate-800/50 rounded-lg p-2">
                        <p className="text-slate-200 text-sm sm:text-base leading-relaxed whitespace-pre-line font-serif">
                          {scripturePassage.text}
                        </p>
                      </div>
                    </div>
                  ) : null}

                  {/* Start Quiz Button */}
                  <div className="text-center">
                    <button
                      onClick={() => setIsStudyMode(false)}
                      className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold py-4 px-8 rounded-xl transition-all transform hover:scale-105"
                    >
                      Start Quiz
                    </button>
                  </div>
                </div>
              )}

              {/* Quiz Section - Only show in quiz mode */}
              {!isStudyMode && !showQuizResults && currentQuestion && (
                <div className="bg-gradient-to-br from-amber-900/30 to-orange-900/30 rounded-xl p-6 mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-2xl font-bold text-amber-300">
                      Question {currentQuestionIndex + 1} of 5
                    </h3>
                    <span className="text-slate-300">
                      Score: {score} / {currentQuestionIndex}
                    </span>
                  </div>

                  <p className="text-xl text-white mb-6">{currentQuestion.question}</p>

                  <div className="space-y-3">
                    {displayOptions.map((option, i) => {
                      const isSelected = quizAnswers[currentQuestionIndex]?.selected === option;
                      const isCorrect = option === currentQuestion.answer;
                      const showResult = quizAnswers[currentQuestionIndex] !== undefined;

                      return (
                        <button
                          key={i}
                          onClick={() => {
                            if (!showResult) {
                              setQuizAnswers(prev => ({
                                ...prev,
                                [currentQuestionIndex]: {
                                  selected: option,
                                  correct: isCorrect
                                }
                              }));
                            }
                          }}
                          disabled={showResult}
                          className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                            showResult
                              ? isSelected
                                ? isCorrect
                                  ? 'bg-green-600 border-green-400 text-white'
                                  : 'bg-red-600 border-red-400 text-white'
                                : isCorrect
                                ? 'bg-green-600/30 border-green-400 text-white'
                                : 'bg-slate-700 border-slate-600 text-slate-400'
                              : isSelected
                              ? 'bg-amber-600 border-amber-400 text-white'
                              : 'bg-slate-700 border-slate-600 text-white hover:border-amber-500'
                          }`}
                        >
                          {option}
                          {showResult && isCorrect && ' ✓'}
                          {showResult && isSelected && !isCorrect && ' ✗'}
                        </button>
                      );
                    })}
                  </div>

                  {quizAnswers[currentQuestionIndex] && (
                    <div className="mt-6">
                      <button
                        onClick={() => {
                          if (currentQuestionIndex < 4) {
                            setCurrentQuestionIndex(currentQuestionIndex + 1);
                          } else {
                            setShowQuizResults(true);
                          }
                        }}
                        className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold py-3 px-6 rounded-lg transition-all"
                      >
                        {currentQuestionIndex < 4 ? 'Next Question' : 'See Results'}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Quiz Results */}
              {!isStudyMode && showQuizResults && (
                <div className="bg-gradient-to-br from-amber-900/30 to-orange-900/30 rounded-xl p-6 mb-6 text-center">
                  <Trophy className="text-amber-400 mx-auto mb-4" size={64} />
                  <h3 className="text-3xl font-bold text-white mb-2">Quiz Complete!</h3>
                  <p className="text-2xl text-amber-300 mb-6">
                    You scored {score} out of 5
                  </p>
                  <p className="text-slate-300 mb-6">
                    {score === 5 ? '🎉 Perfect! You mastered the events of this reign!' :
                     score >= 4 ? '👑 Excellent! You understand the key events well!' :
                     score >= 4 ? '👍 Good effort! Review the events and try again.' :
                     '📚 Keep studying! Review the events section above.'}
                  </p>
                  <div className="flex gap-1 sm:p-2">
                    <button
                      onClick={() => {
                        setCurrentQuestionIndex(0);
                        setQuizAnswers({});
                        setShowQuizResults(false);
                        setIsStudyMode(true);
                        // Clear shuffled options for this king to get new shuffle
                        const newShuffled = { ...shuffledOptions };
                        for (let i = 0; i < 5; i++) {
                          delete newShuffled[`${currentKingIndex}-${i}`];
                        }
                        setShuffledOptions(newShuffled);
                      }}
                      className="flex-1 bg-slate-600 hover:bg-slate-500 text-white font-bold py-3 px-6 rounded-lg transition-all"
                    >
                      Study Again
                    </button>
                    <button
                      onClick={async () => {
                        if (score >= 4) {
                          // Mark as completed and move to next
                          if (!completedKings.intermediate.includes(currentKingIndex)) {
                            const updatedCompletedKings = {
                              ...completedKings,
                              intermediate: [...completedKings.intermediate, currentKingIndex]
                            };

                            // Save immediately to localStorage and Firebase
                            localStorage.setItem('kingsOfIsraelProgress', JSON.stringify({ ...updatedCompletedKings, examCompleted }));
                            console.log('💾 [Intermediate] Saved to localStorage immediately');

                            setCompletedKings(updatedCompletedKings);

                            // Save to Firebase synchronously before navigation
                            if (userId && setUserData && updateUserProgress) {
                              console.log('☁️ [Intermediate] Saving to Firebase immediately before navigation');
                              setUserData(prev => ({
                                ...prev,
                                kingsOfIsraelProgress: { ...updatedCompletedKings, examCompleted }
                              }));

                              try {
                                await updateUserProgress(userId, {
                                  kingsOfIsraelProgress: { ...updatedCompletedKings, examCompleted }
                                });
                                console.log('✅ [Intermediate] Successfully saved to Firebase before navigation');
                              } catch (err) {
                                console.error('❌ [Intermediate] Error saving to Firebase:', err);
                              }
                            }
                          }

                          if (currentKingIndex < kingsData.intermediate.length - 1) {
                            setCurrentKingIndex(currentKingIndex + 1);
                            setCurrentQuestionIndex(0);
                            setQuizAnswers({});
                            setShowQuizResults(false);
                            setIsStudyMode(true);
                          } else {
                            alert(`🎉 Intermediate Level Complete!\n\nYou've mastered the events of all ${kingsData.intermediate.length} kings!`);
                            onComplete({ type: 'level', level: 'intermediate', kings: kingsData.intermediate.length });
                            setSelectedLevel(null);
                            setCurrentKingIndex(0);
                            setCurrentQuestionIndex(0);
                            setQuizAnswers({});
                            setShowQuizResults(false);
                            setIsStudyMode(true);
                          }
                        }
                      }}
                      disabled={score < 4}
                      className={`flex-1 ${
                        score >= 4
                          ? 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500'
                          : 'bg-slate-700 cursor-not-allowed opacity-50'
                      } text-white font-bold py-3 px-6 rounded-lg transition-all flex items-center justify-center gap-2`}
                    >
                      {currentKingIndex === kingsData.intermediate.length - 1 ? (
                        <>
                          <Trophy size={20} />
                          Complete Level
                        </>
                      ) : (
                        <>
                          Next King
                          <ChevronRight size={20} />
                        </>
                      )}
                    </button>
                  </div>
                  {score < 4 && (
                    <p className="text-yellow-300 text-sm mt-4">
                      You need to score at least 4 out of 5 to continue.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-900 via-yellow-900 to-orange-900 flex items-center justify-center">
        <div className="text-white text-2xl">Loading...</div>
      </div>
    );
  }

  // Error state
  if (loadError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-900 via-yellow-900 to-orange-900 flex items-center justify-center p-1 sm:p-2">
        <div className="p-4 sm:p-6 md:p-8 max-w-md">
          <h2 className="text-2xl font-bold text-red-400 mb-4">Error Loading Course</h2>
          <p className="text-white mb-4">{loadError}</p>
          <button
            onClick={onCancel}
            className="w-full bg-slate-600 hover:bg-slate-500 text-white font-bold py-3 px-6 rounded-xl transition-all"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // Should not reach here
  return null;
};

export default KingsOfIsraelCourse;

