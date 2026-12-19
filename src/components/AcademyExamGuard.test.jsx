import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import AcademyExamGuard from './AcademyExamGuard';
import CourseWithFocus from './CourseWithFocus';

let hidden;
let focused;
const setFocus = (value, alsoVisibility = true) => {
  act(() => {
    focused = value;
    window.dispatchEvent(new Event(value ? 'focus' : 'blur'));
    if (alsoVisibility) {
      hidden = !value;
      document.dispatchEvent(new Event('visibilitychange'));
    }
  });
};
const begin = () => {
  const start = screen.getByRole('button', { name: 'Start Exam' });
  expect(start.disabled).toBe(true);
  screen.getAllByRole('checkbox').forEach(check => fireEvent.click(check));
  expect(start.disabled).toBe(false);
  fireEvent.click(start);
};

beforeEach(() => {
  hidden = false;
  focused = true;
  jest.spyOn(document, 'visibilityState', 'get').mockImplementation(() => hidden ? 'hidden' : 'visible');
  jest.spyOn(document, 'hasFocus').mockImplementation(() => focused);
});
afterEach(() => jest.restoreAllMocks());

test('course and ordinary quizzes are directly accessible, without focus checks', () => {
  const Learner = ({ title }) => <button>{title}</button>;
  render(<CourseWithFocus CourseComponent={Learner} courseProps={{ title: 'Read lesson or take unit quiz' }} />);
  expect(screen.getByRole('button', { name: 'Read lesson or take unit quiz' })).not.toBeNull();
  expect(screen.queryByText('Exam Integrity Checklist')).toBeNull();
  setFocus(false);
  expect(screen.getByRole('button', { name: 'Read lesson or take unit quiz' })).not.toBeNull();
});

test('checklist is mandatory each attempt, with no disclosure of exam questions', () => {
  const abort = jest.fn();
  const { rerender } = render(<AcademyExamGuard key="first" onAbort={abort}><p>Exam question</p></AcademyExamGuard>);
  expect(screen.queryByText('Exam question')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Back to Course' }));
  expect(abort).toHaveBeenCalledTimes(1);
  begin();
  expect(screen.getByText('Exam question')).not.toBeNull();
  rerender(<AcademyExamGuard key="second" onAbort={abort}><p>Exam question</p></AcademyExamGuard>);
  expect(screen.queryByText('Exam question')).toBeNull();
  expect(screen.getByRole('button', { name: 'Start Exam' }).disabled).toBe(true);
});

test('blur plus visibility loss counts once; third departure invalidates attempt', () => {
  const submit = jest.fn(), abort = jest.fn();
  render(<AcademyExamGuard onAbort={abort}><button onClick={submit}>Submit exam</button></AcademyExamGuard>);
  begin();
  const submitButton = screen.getByRole('button', { name: 'Submit exam' });
  setFocus(false);
  expect(screen.getByText('Exam paused')).not.toBeNull();
  expect(screen.getByText(/1\/2 interruptions/)).not.toBeNull();
  fireEvent.click(submitButton);
  expect(submit).not.toHaveBeenCalled();
  setFocus(true);
  expect(screen.queryByText('Exam paused')).toBeNull();
  setFocus(false);
  expect(screen.getByText(/2\/2 interruptions/)).not.toBeNull();
  setFocus(true);
  setFocus(false);
  expect(screen.queryByText('Submit exam')).toBeNull();
  expect(screen.getByText('Exam attempt ended')).not.toBeNull();
  setFocus(true);
  expect(screen.getByText('Exam attempt ended')).not.toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Back to Course' }));
  expect(abort).toHaveBeenCalledTimes(1);
});

test('submission stops focus monitoring and results remain available', () => {
  const { rerender } = render(<AcademyExamGuard completed={false} onAbort={() => {}}><p>Questions</p></AcademyExamGuard>);
  begin();
  rerender(<AcademyExamGuard completed onAbort={() => {}}><p>Exam results</p></AcademyExamGuard>);
  setFocus(false);
  expect(screen.getByText('Exam results')).not.toBeNull();
  expect(screen.queryByText('Exam paused')).toBeNull();
});
