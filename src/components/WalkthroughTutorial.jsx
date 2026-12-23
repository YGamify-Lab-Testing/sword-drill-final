import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

/**
 * Interactive Walkthrough Tutorial Component
 *
 * Provides a step-by-step guided tour of the app with spotlights on key features.
 * Shows gray overlay on background except for the highlighted element.
 * Includes back, forward, and exit navigation.
 *
 * @param {Function} onClose - Callback to close the walkthrough
 * @param {Function} onComplete - Callback when walkthrough is finished
 * @param {Function} onNavigate - Callback to navigate to different views (currentView setter)
 * @param {Function} onOpenMenu - Callback to open the menu
 * @param {boolean} mandatory - If true, tutorial cannot be exited early
 */
const WalkthroughTutorial = ({ onClose, onComplete, onNavigate, onOpenMenu, mandatory = false, topic = null }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [spotlightPosition, setSpotlightPosition] = useState(null);
  const overlayRef = useRef(null);

  // Tutorial steps - each highlights a specific feature
  const allSteps = [
    {
      id: 'welcome',
      title: 'Welcome to Sword Drill!',
      description: 'Welcome to your journey of mastering God\'s Word! This tutorial will show you all the amazing features available to help you learn and memorize Scripture. Let\'s start by going to the home page!',
      selector: null, // No spotlight for welcome
      position: 'center',
      navigate: 'home' // Go to home page
    },
    {
      id: 'points-display',
      title: 'Your Points & Progress',
      description: 'Track your progress here! You earn points for correct answers, maintaining streaks, and completing challenges. Points unlock new features and show how far you\'ve come in your Scripture mastery journey.',
      selector: '[data-tutorial="points-display"]',
      position: 'top',
      navigate: 'home'
    },
    {
      id: 'streak-counter',
      title: 'Daily Streak',
      description: 'Your streak shows how many consecutive days you\'ve practiced! Maintaining a streak multiplies your points and unlocks special rewards. Come back daily to keep it going!',
      selector: '[data-tutorial="streak"]',
      position: 'top',
      navigate: 'home'
    },
    {
      id: 'currencies',
      title: 'Understanding Currencies',
      description: 'Sword Drill uses five currencies. Next, you\'ll see each one explained individually so you know exactly how to earn and use them.',
      selector: '[data-tutorial="currencies"]',
      position: 'top',
      navigate: 'home'
    },
    {
      id: 'currency-points',
      title: 'Currency: Points',
      description: 'Points are your main spendable currency. Earn them from quizzes, streaks, and rewards. Use them for unlocks, power-ups, and streak redemption.',
      selector: '[data-tutorial="points-display"]',
      position: 'top',
      navigate: 'home'
    },
    {
      id: 'currency-manna',
      title: 'Currency: Manna',
      description: 'Manna is a daily-reset resource. It is for short-term daily rewards and redemptions, so use it before the reset.',
      selector: '[data-tutorial="currency-manna"]',
      position: 'top',
      navigate: 'home'
    },
    {
      id: 'currency-talents',
      title: 'Currency: Talents',
      description: 'Talents are your long-term investment currency. Convert and grow value over time in the Points Bank.',
      selector: '[data-tutorial="currency-talents"]',
      position: 'top',
      navigate: 'home'
    },
    {
      id: 'currency-keys',
      title: 'Currency: Keys of Understanding',
      description: 'Keys reward perseverance through mistakes. They can be redeemed and are designed to encourage learning, not perfection.',
      selector: '[data-tutorial="currency-keys"]',
      position: 'top',
      navigate: 'home'
    },
    {
      id: 'currency-scrolls',
      title: 'Currency: Scrolls',
      description: 'Scrolls are permanent progression boosts earned from course completion. They increase your ongoing points performance.',
      selector: '[data-tutorial="currency-scrolls"]',
      position: 'top',
      navigate: 'home'
    },
    {
      id: 'menu-button',
      title: 'Main Menu',
      description: 'Tap this button to access all features! The menu contains practice modes, study tools, courses, store, and settings. Everything you need is just a tap away.',
      selector: '[data-tutorial="menu-button"]',
      position: 'left',
      navigate: 'home'
    },
    {
      id: 'verse-of-day',
      title: 'Verse of the Day',
      description: 'Get daily inspiration with a specially selected verse! You can share these verses with friends, save them to your personal collection, or use them as daily meditation.',
      selector: '[data-tutorial="verse-of-day"]',
      position: 'center',
      navigate: 'home'
    },
    {
      id: 'practice-mode',
      title: 'Practice Mode',
      description: 'Start here if you are new to Scripture or want to review. This is an unlimited, untimed learning area with no points gained or lost. Try it before the scored Main Quizzes.',
      selector: '[data-tutorial="practice-mode"]',
      position: 'top',
      navigate: 'home'
    },
    {
      id: 'practice-level-setting',
      title: 'Your Scripture memorization level',
      description: 'Choose Beginner, Intermediate, Advanced or Elite, follow your earned Sword Drill level, or take the three-question self-assessment. Practice difficulty changes without changing scored progress.',
      selector: '[data-tutorial="practice-level-setting"]',
      position: 'top',
      navigate: 'beginner-practice'
    },
    {
      id: 'practice-mastery',
      title: 'Master a few verses at a time',
      description: 'Study your first three verses. Earn three independent correct answers in each of the four quiz types for every verse. When all are mastered, two more unlock. Continue mastery picks the skills that need the most practice.',
      selector: '[data-tutorial="practice-mastery"] h3',
      position: 'bottom',
      navigate: 'beginner-practice'
    },
    {
      id: 'practice-drills',
      title: 'Choose a practice drill',
      description: 'Learn book order and Bible basics, or practice the four main quiz styles. Every drill is available without level requirements.',
      selector: '[data-tutorial="practice-drill-book"]',
      position: 'bottom',
      navigate: 'beginner-practice'
    },
    {
      id: 'practice-book-family',
      title: 'Learn the book order',
      description: 'Choose a book family or all 66 books. Tap Study the book order to review the sequence before answering. Try it now.',
      selector: '[data-tutorial="practice-book-family"]',
      position: 'bottom',
      navigate: 'practice-guide-book'
    },
    {
      id: 'practice-hint',
      title: 'Three free hints',
      description: 'Tap Hint to reveal a clue. Each question has three progressive hints, and they never cost points. Assisted answers help you learn but do not count toward mastery. Try a hint on the example question.',
      selector: '[data-tutorial="practice-hint"]',
      position: 'top',
      navigate: 'practice-guide-hint'
    },
    {
      id: 'practice-solve',
      title: 'Solve and learn',
      description: 'Tap Solve to see the correct answer and explanation. Use Practice again to learn the revealed answer or Next question to make an independent attempt. No points or attempts are lost; Solve and replays do not earn mastery credit.',
      selector: '[data-tutorial="practice-solve"], [data-tutorial="practice-answer"]',
      position: 'top',
      navigate: 'practice-guide-solve'
    },
    {
      id: 'practice-tips',
      title: 'Memory tips',
      description: 'Use read-cover-recall, small chunks, spaced reviews and reference cues. Read the example tip, then explore the rest in Practice Mode.',
      selector: '[data-tutorial="practice-tip-example"]',
      position: 'bottom',
      navigate: 'practice-guide-tips'
    },
    {
      id: 'quiz-modes',
      title: 'Main Quizzes',
      description: 'When you feel ready, use Main Quizzes. These scored activities have normal points, daily attempt limits and progression. Practice Mode is separate.',
      selector: '[data-tutorial="main-quizzes-heading"]',
      position: 'center',
      navigate: 'home'
    },
    {
      id: 'quiz-fill-blank',
      title: 'Quiz: Fill in the Blank',
      description: 'You memorize by typing missing words from Scripture text. This is strong for exact recall and spelling precision.',
      selector: '[data-tutorial="quiz-fill-blank"]',
      position: 'center',
      navigate: 'home'
    },
    {
      id: 'quiz-multiple-choice',
      title: 'Quiz: Multiple Choice',
      description: 'You select the correct answer from options. Great for recognition speed, confidence building, and broad review.',
      selector: '[data-tutorial="quiz-multiple-choice"]',
      position: 'center',
      navigate: 'home'
    },
    {
      id: 'quiz-reference-recall',
      title: 'Quiz: Reference Recall',
      description: 'You connect verse content with the correct book/chapter/verse reference. This trains Scripture location memory.',
      selector: '[data-tutorial="quiz-reference-recall"]',
      position: 'center',
      navigate: 'home'
    },
    {
      id: 'quiz-verse-scramble',
      title: 'Quiz: Verse Scramble',
      description: 'You reorder scrambled words into the correct verse. This reinforces sequence memory and attention to phrasing.',
      selector: '[data-tutorial="quiz-verse-scramble"]',
      position: 'center',
      navigate: 'home'
    },
    {
      id: 'quiz-verse-detective',
      title: 'Quiz: Verse Detective',
      description: 'You detect textual mistakes or context clues. This sharpens close reading and detail-level understanding.',
      selector: '[data-tutorial="quiz-verse-detective"]',
      position: 'center',
      navigate: 'home'
    },
    {
      id: 'quiz-practice-review',
      title: 'Quiz: Practice Review',
      description: 'You revisit weak or missed content to improve retention. This is your reinforcement loop for long-term mastery.',
      selector: '[data-tutorial="quiz-practice-review"]',
      position: 'center',
      navigate: 'home',
      openMenu: true
    },
    {
      id: 'verse-bank',
      title: 'Personal Verse Bank',
      description: 'Save your favorite verses here! Build your own collection of meaningful scriptures and practice them anytime. This is your personal library of verses that speak to your heart.',
      selector: '[data-tutorial="verse-bank"]',
      position: 'center',
      navigate: 'home'
    },
    {
      id: 'daily-rewards',
      title: 'Daily Rewards',
      description: 'Open the daily chest for amazing rewards! Come back every day to collect Manna, Talents, power-ups, and special bonuses. The chest resets daily, so don\'t miss out!',
      selector: '[data-tutorial="daily-rewards"]',
      position: 'right',
      navigate: 'home',
      openMenu: true
    },
    {
      id: 'academy',
      title: 'Sword Drill Academy',
      description: 'Take your learning to the next level! The Academy offers comprehensive courses on Biblical history, theology, archaeology, and more. Complete courses to earn certificates and deepen your understanding of Scripture.',
      selector: '[data-tutorial="academy"]',
      position: 'right',
      navigate: 'home',
      openMenu: true
    },
    {
      id: 'points-bank',
      title: 'Points Bank Exchange',
      description: 'Invest your points wisely! Convert points to Talents (which grow 2% per week over 25 days), redeem Keys of Understanding, and track all your transactions. This is where you manage your spiritual economy and grow your resources!',
      selector: '[data-tutorial="points-bank"]',
      position: 'right',
      navigate: 'home',
      openMenu: true
    },
    {
      id: 'store',
      title: 'Power-Up Shop',
      description: 'Spend your hard-earned points here! Unlock power-ups like Double Points, Streak Freeze, and other boosts. The more you practice, the more you can unlock!',
      selector: '[data-tutorial="powerup-menu"]',
      position: 'right',
      navigate: 'home',
      openMenu: true
    },
    {
      id: 'settings',
      title: 'Settings & Customization',
      description: 'Customize your experience! Adjust sound settings, download Bibles for offline use, and personalize your username.',
      selector: '[data-tutorial="settings-menu"]',
      position: 'right',
      navigate: 'home',
      openMenu: true
    },
    {
      id: 'completion',
      title: 'You\'re Ready!',
      description: 'You now know all the features of Sword Drill! Start your journey by memorizing today\'s verse. Remember: consistency is key. Practice daily, maintain your streak, and watch your Scripture knowledge grow. May God bless your studies!',
      selector: null,
      position: 'center',
      navigate: 'home'
    }
  ];

  const practiceIds = ['practice-mode', 'practice-level-setting', 'practice-mastery', 'practice-drills', 'practice-book-family', 'practice-hint', 'practice-solve', 'practice-tips', 'quiz-modes'];
  const tutorialSteps = topic === 'practice' ? allSteps.filter(step => practiceIds.includes(step.id)) : allSteps;
  const currentStepData = tutorialSteps[currentStep];

  // Handle navigation when step changes
  useEffect(() => {
    if (currentStepData.navigate && onNavigate) {
      // Navigate to the specified view (don't close tutorial help - we want walkthrough to persist)
      onNavigate(currentStepData.navigate);
    }

    // Open menu if this step requires it
    if (onOpenMenu) {
      if (!currentStepData.openMenu) onOpenMenu(false);
      else {
        const timer = setTimeout(() => onOpenMenu(true), 150);
        return () => clearTimeout(timer);
      }
    }
  }, [currentStep, currentStepData.navigate, currentStepData.openMenu, onNavigate, onOpenMenu]);

  // Calculate spotlight position when step changes
  useEffect(() => {
    setSpotlightPosition(null);

    const updatePosition = () => {
      if (currentStepData.selector) {
        const element = document.querySelector(currentStepData.selector);
        if (element) {
          const rect = element.getBoundingClientRect();
          setSpotlightPosition({
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height
          });
        } else {
          setSpotlightPosition(null);
        }
      } else {
        setSpotlightPosition(null);
      }
    };

    // Keep interactive practice spotlights aligned as hints/answers appear.
    let observer;
    let positionTimeout;
    // Retry briefly to survive route/menu transitions and animations
    let attempts = 0;
    const maxAttempts = 15;
    const interval = setInterval(() => {
      attempts += 1;
      if (!currentStepData.selector) {
        setSpotlightPosition(null);
        clearInterval(interval);
        return;
      }
      const element = document.querySelector(currentStepData.selector);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        positionTimeout = setTimeout(updatePosition, 220);
        const practiceRoot = element.closest('[data-practice-root]');
        if (practiceRoot && typeof MutationObserver !== 'undefined') {
          observer = new MutationObserver(updatePosition);
          observer.observe(practiceRoot, { childList: true, subtree: true, characterData: true });
        }
        clearInterval(interval);
      } else if (attempts >= maxAttempts) {
        setSpotlightPosition(null);
        clearInterval(interval);
      }
    }, 120);

    // Update position on scroll and resize
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);

    return () => {
      clearInterval(interval);
      clearTimeout(positionTimeout);
      observer?.disconnect();
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [currentStep, currentStepData.selector]);

  const handleNext = () => {
    if (currentStep < tutorialSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      if (onComplete) onComplete();
      else onClose();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleExit = () => {
    if (mandatory) return;
    if (window.confirm('Are you sure you want to exit the tutorial?')) {
      onClose();
    }
  };

  // Get tooltip position based on step preference
  const getTooltipPosition = () => {
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;

    // On phones, use a viewport-safe bottom sheet. Trying to place a ~400px
    // card beside a spotlight can produce negative coordinates on narrow screens.
    if (viewportWidth < 640) {
      if (currentStepData.id === 'menu-button' && spotlightPosition) {
        return {
          top: `${spotlightPosition.top + spotlightPosition.height + 12}px`,
          right: '12px',
          bottom: 'auto',
          left: '12px',
          width: 'auto',
          maxHeight: `calc(100dvh - ${spotlightPosition.top + spotlightPosition.height + 24}px)`,
          overflowY: 'auto',
          transform: 'none'
        };
      }

      const showAboveSpotlight = spotlightPosition && spotlightPosition.top > viewportHeight * 0.48;
      return {
        top: showAboveSpotlight ? 'max(12px, env(safe-area-inset-top))' : 'auto',
        right: '12px',
        bottom: showAboveSpotlight ? 'auto' : 'max(12px, env(safe-area-inset-bottom))',
        left: '12px',
        width: 'auto',
        maxHeight: spotlightPosition ? Math.max(160, showAboveSpotlight ? spotlightPosition.top - 24 : viewportHeight - spotlightPosition.top - spotlightPosition.height - 24) + 'px' : 'calc(100dvh - 24px)',
        overflowY: 'auto',
        transform: 'none'
      };
    }

    if (!spotlightPosition) {
      return {
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)'
      };
    }

    const padding = 20;
    // Calculate available space in each direction
    const spaceAbove = spotlightPosition.top;
    const spaceBelow = viewportHeight - (spotlightPosition.top + spotlightPosition.height);
    const spaceLeft = spotlightPosition.left;
    const spaceRight = viewportWidth - (spotlightPosition.left + spotlightPosition.width);

    let position = currentStepData.position;

    // Auto-adjust position if preferred position doesn't have enough space
    if (position === 'top' && spaceAbove < 250) {
      position = 'bottom';
    }
    if (position === 'bottom' && spaceBelow < 250) {
      position = 'top';
    }
    if (position === 'left' && spaceLeft < 450) {
      position = 'right';
    }
    if (position === 'right' && spaceRight < 450) {
      position = 'left';
    }

    switch (position) {
      case 'top':
        return {
          bottom: viewportHeight - spotlightPosition.top + padding,
          left: Math.max(10, Math.min(viewportWidth - 410, spotlightPosition.left + spotlightPosition.width / 2 - 200)),
          transform: 'none'
        };
      case 'bottom':
        return {
          top: spotlightPosition.top + spotlightPosition.height + padding,
          left: Math.max(10, Math.min(viewportWidth - 410, spotlightPosition.left + spotlightPosition.width / 2 - 200)),
          transform: 'none'
        };
      case 'left':
        return {
          top: Math.max(10, Math.min(viewportHeight - 250, spotlightPosition.top + spotlightPosition.height / 2 - 125)),
          right: viewportWidth - spotlightPosition.left + padding,
          transform: 'none'
        };
      case 'right':
        return {
          top: Math.max(10, Math.min(viewportHeight - 250, spotlightPosition.top + spotlightPosition.height / 2 - 125)),
          left: spotlightPosition.left + spotlightPosition.width + padding,
          transform: 'none'
        };
      default: // center
        return {
          top: spotlightPosition.top + spotlightPosition.height + padding,
          left: Math.max(10, Math.min(viewportWidth - 410, spotlightPosition.left + spotlightPosition.width / 2 - 200)),
          transform: 'none'
        };
    }
  };

  return (
    <div className="fixed inset-0 z-[10000] pointer-events-none">
      {/* Gray overlay with spotlight cutout */}
      <div
        ref={overlayRef}
        className="absolute inset-0 bg-black/80 transition-all duration-300"
        style={{
          clipPath: spotlightPosition
            ? `polygon(
                0 0,
                0 100%,
                ${spotlightPosition.left}px 100%,
                ${spotlightPosition.left}px ${spotlightPosition.top}px,
                ${spotlightPosition.left + spotlightPosition.width}px ${spotlightPosition.top}px,
                ${spotlightPosition.left + spotlightPosition.width}px ${spotlightPosition.top + spotlightPosition.height}px,
                ${spotlightPosition.left}px ${spotlightPosition.top + spotlightPosition.height}px,
                ${spotlightPosition.left}px 100%,
                100% 100%,
                100% 0
              )`
            : 'none'
        }}
      />

      {/* Spotlight highlight border */}
      {spotlightPosition && (
        <div
          className="absolute pointer-events-none transition-all duration-300 z-10"
          style={{
            top: spotlightPosition.top - 4,
            left: spotlightPosition.left - 4,
            width: spotlightPosition.width + 8,
            height: spotlightPosition.height + 8,
            border: '4px solid #f59e0b',
            borderRadius: '12px',
            boxShadow: '0 0 0 4px rgba(245, 158, 11, 0.3), 0 0 30px rgba(245, 158, 11, 0.6)',
            animation: 'pulse-border 2s ease-in-out infinite'
          }}
        />
      )}

      {/* Tutorial tooltip */}
      <div
        className="absolute bg-gradient-to-br from-slate-800 via-slate-900 to-slate-800 border-2 border-amber-500/50 rounded-2xl shadow-2xl shadow-amber-500/20 max-w-md w-11/12 sm:w-96 transition-all duration-300 pointer-events-auto z-20"
        style={getTooltipPosition()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-600 to-orange-600 p-4 rounded-t-xl border-b-2 border-amber-500/30 flex items-center justify-between">
          <div className="flex-1">
            <h3 className="text-xl font-bold text-white">{currentStepData.title}</h3>
            <p className="text-amber-100 text-xs mt-1">
              Step {currentStep + 1} of {tutorialSteps.length}
            </p>
          </div>
          {!mandatory && (
            <button
              onClick={handleExit}
              className="text-white/80 hover:text-white transition-colors ml-2"
              aria-label="Exit tutorial"
            >
              <X size={24} />
            </button>
          )}
        </div>

        {/* Content */}
        <div className="p-6">
          <p className="text-slate-200 leading-relaxed">
            {currentStepData.description}
          </p>
        </div>

        {/* Navigation */}
        <div className="px-6 pb-6">
          {/* Progress dots */}
          <div className="flex flex-wrap justify-center gap-1.5 mb-4">
            {tutorialSteps.map((_, index) => (
              <div
                key={index}
                className={`h-2 rounded-full transition-all duration-300 ${
                  index === currentStep
                    ? 'w-6 bg-amber-500'
                    : index < currentStep
                    ? 'w-2 bg-green-500'
                    : 'w-2 bg-slate-600'
                }`}
              />
            ))}
          </div>

          {/* Navigation buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleBack}
              disabled={currentStep === 0}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-slate-700 hover:bg-slate-600 disabled:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all flex-1"
            >
              <ChevronLeft size={20} />
              Back
            </button>
            <button
              onClick={handleNext}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-semibold rounded-lg transition-all flex-1"
            >
              {currentStep === tutorialSteps.length - 1 ? (
                <>
                  Finish
                  <X size={20} />
                </>
              ) : (
                <>
                  Next
                  <ChevronRight size={20} />
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes pulse-border {
          0%, 100% {
            box-shadow: 0 0 0 4px rgba(245, 158, 11, 0.3), 0 0 30px rgba(245, 158, 11, 0.6);
          }
          50% {
            box-shadow: 0 0 0 8px rgba(245, 158, 11, 0.2), 0 0 40px rgba(245, 158, 11, 0.8);
          }
        }
      `}</style>
    </div>
  );
};

export default WalkthroughTutorial;
