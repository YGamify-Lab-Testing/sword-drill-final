import React, { useCallback } from 'react';
import { Clock, Lightbulb } from 'lucide-react';
import './CoreQuizView.css';

// Declared at module scope so timer and answer updates never replace DOM controls.
// Blank slot component for click-to-choose
const DropZone = React.memo(({ index, value, onSelect, onRemove, isSelected, locked }) => {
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
        disabled={locked}
        aria-pressed={isSelected}
        className={`w-32 px-2 py-1 rounded border-2 text-center min-h-[2rem] flex items-center justify-center transition-colors ${
          value
            ? 'bg-amber-500 border-amber-400 text-slate-900 font-semibold cursor-pointer'
            : isSelected
            ? 'bg-green-600/30 border-green-400 border-dashed text-green-300 cursor-pointer'
            : 'bg-slate-700/50 border-slate-500 border-dashed text-slate-400 cursor-pointer'
        }`}
      >
        {value ? value.word : '___'}
      </button>
    </span>
  );
});

// Memoized WordBank component to prevent re-renders from timer
const WordBank = React.memo(({ wordBank, onWordClick, selectedBlankIndex, locked }) => {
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
            disabled={locked || selectedBlankIndex === null}
            className={`px-4 py-2 rounded-lg font-semibold select-none transition-colors shadow-md border ${
              selectedBlankIndex === null
                ? 'bg-slate-600 border-slate-500 text-slate-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-blue-600 to-blue-700 text-white border-blue-500 cursor-pointer'
            }`}
          >
            {wordItem.word}
          </button>
        ))}
      </div>
    </div>
  );
});

export default function CoreQuizView({
  quizState, setQuizState, quizTimer, hintCost, onPurchaseHint, onSubmit, onCancel,
  isSubmittingQuiz = false, answerLocked = false
}) {
  const quizId = quizState?.quizId;
  const locked = isSubmittingQuiz || answerLocked;

  const updateQuiz = useCallback((update) => {
    if (locked) return;
    setQuizState(prev => prev && prev.quizId === quizId ? update(prev) : prev);
  }, [setQuizState, quizId, locked]);

  const handleSelectBlank = useCallback((index) => {
    updateQuiz(prev => ({ ...prev, selectedBlankIndex: index }));
  }, [updateQuiz]);

  const handleWordClick = useCallback((wordItem) => {
    updateQuiz(prev => {
      if (prev.selectedBlankIndex === null || !prev.wordBank.some(w => w.id === wordItem.id)) return prev;
      const newAnswers = [...prev.userAnswers];
      newAnswers[prev.selectedBlankIndex] = wordItem;
      return {
        ...prev,
        userAnswers: newAnswers,
        wordBank: prev.wordBank.filter(w => w.id !== wordItem.id),
        selectedBlankIndex: null
      };
    });
  }, [updateQuiz]);

  const handleRemoveWord = useCallback((index) => {
    updateQuiz(prev => {
      const removedWordItem = prev.userAnswers[index];
      if (!removedWordItem) return prev;
      const newAnswers = [...prev.userAnswers];
      newAnswers[index] = null;
      return {
        ...prev,
        userAnswers: newAnswers,
        wordBank: [...prev.wordBank, removedWordItem].sort(() => Math.random() - 0.5),
        selectedBlankIndex: null
      };
    });
  }, [updateQuiz]);

  const handleMultipleChoiceSelect = (option) => {
    updateQuiz(prev => prev.type !== 'multiple-choice' || prev.userAnswer === option
      ? prev : { ...prev, userAnswer: option });
  };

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
            onClick={onPurchaseHint}
            disabled={locked}
            className="w-full mb-3 sm:mb-4 bg-gradient-to-r from-purple-600 to-purple-700 text-white font-semibold py-2.5 sm:py-3 px-3 sm:px-4 text-sm sm:text-base rounded-lg hover:from-purple-500 hover:to-purple-600 active:from-purple-700 active:to-purple-800 transition-all border border-purple-500 flex items-center justify-center gap-2 min-h-[44px]"
          >
            <Lightbulb size={18} className="sm:w-[20px] sm:h-[20px]" />
            Get Hint ({hintCost} points)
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
                        locked={locked}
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
                locked={locked}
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
            autoFocus
            aria-label="Scripture reference"
            type="text"
            inputMode="text"
            value={quizState.userAnswer || ''}
            onChange={(e) => {
              const value = e.target.value;
              updateQuiz(prev => ({ ...prev, userAnswer: value }));
            }}
            readOnly={locked}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            placeholder="Type the reference (e.g., John 3:16)..."
            className="w-full px-3 sm:px-4 py-3 sm:py-4 text-base sm:text-lg rounded-lg bg-slate-800 text-white border-2 border-slate-600 focus:border-amber-500 focus:outline-none min-h-[48px]"
            autoComplete="off"
          />
        )}

        {quizState.type === 'multiple-choice' && (
          <div className="space-y-2 sm:space-y-3">
            {quizState.options.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={quizState.userAnswer === option}
                disabled={locked}
                onClick={(e) => {
                  e.stopPropagation();
                  handleMultipleChoiceSelect(option);
                }}
                className={`sd-quiz-choice w-full p-3 sm:p-4 rounded-lg border-2 text-left text-sm sm:text-base min-h-[56px] ${
                  quizState.userAnswer === option
                    ? 'bg-amber-500 border-amber-400 text-slate-900 font-bold shadow-lg'
                    : 'bg-slate-700 border-slate-600 text-white'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onSubmit}
        onMouseDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        disabled={(() => {
          if (locked) return true;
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
        onClick={onCancel}
        disabled={locked}
        onMouseDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        className="w-full bg-slate-600 text-white font-bold py-3 text-base rounded-xl hover:bg-slate-500 active:bg-slate-400 transition-all min-h-[48px]"
      >
        Cancel
      </button>
    </div>
  );
}
