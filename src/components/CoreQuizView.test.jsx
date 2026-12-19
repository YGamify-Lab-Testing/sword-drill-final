import React, { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import CoreQuizView from './CoreQuizView';

const referenceQuiz = {
  quizId: 1, type: 'reference-recall', question: 'For God so loved the world...',
  verse: { reference: 'John 3:16' }, answer: 'John 3:16', userAnswer: ''
};
const choiceQuiz = {
  quizId: 2, type: 'multiple-choice', question: 'For God so loved the world...',
  verse: { reference: 'John 3:16' }, correctAnswer: 'John 3:16',
  options: ['Genesis 1:1', 'John 3:16', 'Psalm 23:1'], userAnswer: null
};

function Harness({ initialQuiz = referenceQuiz, elapsed = 0, locked = false, onSubmit = () => {} }) {
  const [quizState, setQuizState] = useState(initialQuiz);
  return <CoreQuizView key={quizState.quizId} quizState={quizState} setQuizState={setQuizState}
    quizTimer={elapsed} hintCost={20} onPurchaseHint={() => {}} onCancel={() => {}}
    onSubmit={onSubmit} answerLocked={locked} />;
}

test('reference input preserves the DOM node, focus, text and caret on timer and answer updates', () => {
  const { rerender } = render(<Harness />);
  const input = screen.getByRole('textbox', { name: 'Scripture reference' });
  input.focus();
  fireEvent.change(input, { target: { value: 'John 3:' } });
  expect(input).toHaveFocus();
  input.setSelectionRange(6, 6);
  rerender(<Harness elapsed={1} />);
  expect(screen.getByRole('textbox')).toBe(input);
  expect(input).toHaveFocus();
  expect(input).toHaveValue('John 3:');
  expect(input.selectionStart).toBe(6);
  fireEvent.change(input, { target: { value: 'John 3:16–17' } });
  rerender(<Harness elapsed={2} />);
  expect(screen.getByRole('textbox')).toBe(input);
  expect(input).toHaveValue('John 3:16–17');
  input.blur();
  rerender(<Harness elapsed={3} />);
  expect(input).not.toHaveFocus();
});

test('multiple choice starts unselected, keeps stable buttons on every tick, and allows a deliberate selection change', () => {
  const onSubmit = jest.fn();
  const { rerender } = render(<Harness initialQuiz={choiceQuiz} onSubmit={onSubmit} />);
  const first = screen.getByRole('button', { name: 'Genesis 1:1' });
  const second = screen.getByRole('button', { name: 'John 3:16' });
  const third = screen.getByRole('button', { name: 'Psalm 23:1' });
  for (const button of [first, second, third]) expect(button).toHaveAttribute('aria-pressed', 'false');
  const submit = screen.getByRole('button', { name: 'Submit Answer' });
  expect(submit).toBeDisabled();
  rerender(<Harness initialQuiz={choiceQuiz} elapsed={1} onSubmit={onSubmit} />);
  expect(screen.getByRole('button', { name: 'Genesis 1:1' })).toBe(first);
  expect(first).toHaveAttribute('aria-pressed', 'false');
  fireEvent.click(second);
  expect(second).toHaveAttribute('aria-pressed', 'true');
  expect(first).toHaveAttribute('aria-pressed', 'false');
  rerender(<Harness initialQuiz={choiceQuiz} elapsed={2} onSubmit={onSubmit} />);
  expect(screen.getByRole('button', { name: 'John 3:16' })).toBe(second);
  expect(second).toHaveAttribute('aria-pressed', 'true');
  fireEvent.click(third);
  expect(third).toHaveAttribute('aria-pressed', 'true');
  expect(second).toHaveAttribute('aria-pressed', 'false');
  expect(submit).toBeEnabled();
  fireEvent.click(submit);
  expect(onSubmit).toHaveBeenCalledTimes(1);
  rerender(<Harness initialQuiz={choiceQuiz} locked elapsed={3} onSubmit={onSubmit} />);
  expect(submit).toBeDisabled();
  fireEvent.click(first);
  expect(first).toHaveAttribute('aria-pressed', 'false');
  expect(third).toHaveAttribute('aria-pressed', 'true');
});

test('fill-in-the-blank keeps its slot and word bank intact while the timer changes', () => {
  const quiz = { quizId: 3, type: 'fill-blank', question: 'Walk by ___BLANK___',
    userAnswers: [null], selectedBlankIndex: null,
    wordBank: [{ id: 'faith', word: 'faith' }, { id: 'sight', word: 'sight' }] };
  const { rerender } = render(<Harness initialQuiz={quiz} />);
  const blank = screen.getByRole('button', { name: '___' });
  const faith = screen.getByRole('button', { name: 'faith' });
  expect(faith).toBeDisabled();
  fireEvent.click(blank);
  expect(blank).toHaveAttribute('aria-pressed', 'true');
  expect(faith).toBeEnabled();
  rerender(<Harness initialQuiz={quiz} elapsed={1} />);
  expect(screen.getByRole('button', { name: '___' })).toBe(blank);
  expect(screen.getByRole('button', { name: 'faith' })).toBe(faith);
  fireEvent.click(faith);
  expect(screen.getByRole('button', { name: 'faith' })).toBe(blank);
  expect(screen.getByRole('button', { name: 'Submit Answer' })).toBeEnabled();
  fireEvent.click(blank);
  expect(screen.getByRole('button', { name: '___' })).toBe(blank);
  expect(screen.getByRole('button', { name: 'Submit Answer' })).toBeDisabled();
});
