import { getUserData, addQuizResult, purchaseUnlockable, saveBonusQuizCompletion, saveStudyPlanEntry } from './dbService';
import { mergeQuizSettlement } from './quizSettlement';

const mockState = { record: null, writes: 0, nextBeforeCommit: null, queue: Promise.resolve() };
jest.mock('./firebase', () => ({ db: {} }));
jest.mock('firebase/firestore', () => {
  const apply = update => {
    mockState.record = {
      ...mockState.record,
      ...Object.fromEntries(Object.entries(update).map(([key, value]) => [
        key, value?.kind === 'arrayUnion' ? [...(mockState.record[key] || []), value.item] : value
      ]))
    };
    mockState.writes++;
  };
  return {
    doc: (_db, collection, id) => ({ collection, id }),
    FieldPath: class FieldPath { constructor(...segments) { this.segments = segments; } },
    getDoc: async () => ({ data: () => ({ name: 'Test user', totalPoints: 10 }) }),
    getDocFromServer: async () => ({ data: () => mockState.record }),
    arrayUnion: item => ({ kind: 'arrayUnion', item }),
    serverTimestamp: () => ({ kind: 'serverTimestamp' }),
    updateDoc: async (_ref, path, value) => {
      if (path.segments) {
        const [map, key] = path.segments;
        apply({ [map]: { ...mockState.record[map], [key]: value } });
      } else apply(path);
    },
    runTransaction: (_db, run) => {
      const job = mockState.queue.then(async () => {
        for (;;) {
          const snapshot = mockState.record;
          let update = null;
          const result = await run({
            get: async () => ({ exists: () => Boolean(snapshot), data: () => snapshot }),
            update: (_ref, patch) => { update = patch; }
          });
          if (mockState.nextBeforeCommit && update) {
            mockState.record = mockState.nextBeforeCommit(snapshot);
            mockState.nextBeforeCommit = null;
            continue; // Firestore retries against current state; tentative writes must not escape.
          }
          if (update) apply(update);
          return result;
        }
      });
      mockState.queue = job.catch(() => {});
      return job;
    }
  };
});

const uid = 'synthetic-account';
const reference = 'John 3:16';
const quiz = (overrides = {}) => ({
  type: 'multiple-choice', verseReference: reference, verseId: 'test-verse',
  correct: true, points: 10, timestamp: Date.now(), ...overrides
});
const previousQuiz = (points, index) => ({
  verseReference: 'Acts 1:' + index, type: 'fill-blank', correct: true,
  timestamp: Date.now() - 4 * 24 * 60 * 60 * 1000, points
});
const realDate = Date.now();
beforeEach(() => {
  mockState.record = {
    totalPoints: 4250, quizzesCompleted: 83, currentLevel: 'Advanced',
    achievements: ['prior-award'], newlyUnlockedAchievements: ['prior-award'],
    achievementClickHistory: { 'prior-award': 'viewed' },
    unlockables: { concordance: true }, talents: 8,
    quizHistory: [previousQuiz(15, 1), previousQuiz(15, 2), previousQuiz(15, 3)]
  };
  mockState.writes = 0;
  mockState.nextBeforeCommit = null;
  mockState.queue = Promise.resolve();
});

test.each([0, 3])('adds one validated amount to the wallet and lifetime counter with %i retained history entries', async n => {
  mockState.record.quizHistory = mockState.record.quizHistory.slice(0, n);
  const result = await addQuizResult(uid, quiz({
    points: 10, totalPoints: 999999, quizzesCompleted: 2, currentLevel: 'Beginner',
    achievements: ['made-up-award'], unlockables: { concordance: false }
  }));
  expect(result.success).toBe(true);
  expect(mockState.record).toMatchObject({
    totalPoints: 4260, quizzesCompleted: 84, quizSettlementRevision: 1,
    currentLevel: 'Advanced', achievements: ['prior-award'], unlockables: { concordance: true },
    achievementClickHistory: { 'prior-award': 'viewed' }, talents: 8
  });
  expect(result.validatedData).toMatchObject({ totalPoints: 4260, quizzesCompleted: 84, pointsAwarded: 10 });
  expect(mockState.record.quizHistory).toHaveLength(n + 1);
  expect(mockState.record.quizHistory[n]).toMatchObject({ reference, verseReference: reference, signed: true });
});

test('does not reconstruct previously spent points, and wrong-answer debit floors at zero', async () => {
  mockState.record.totalPoints = 5;
  const correct = await addQuizResult(uid, quiz());
  expect(correct.validatedData.totalPoints).toBe(15);
  mockState.record.quizHistory = [];
  const incorrect = await addQuizResult(uid, quiz({ correct: false, points: -30, type: 'reference-recall' }));
  expect(incorrect.validatedData.totalPoints).toBe(0);
  expect(mockState.record.quizzesCompleted).toBe(85);
  expect(mockState.record.streakData[incorrect.validatedData.event.dateKey].quizzes).toHaveLength(2);
});

test('retries against the latest wallet and progression without replay or double credit', async () => {
  mockState.nextBeforeCommit = current => ({
    ...current, totalPoints: 5, quizzesCompleted: 90, currentLevel: 'Elite',
    achievements: [...current.achievements, 'other-device-award']
  });
  const result = await addQuizResult(uid, quiz());
  expect(mockState.writes).toBe(1);
  expect(result.validatedData).toMatchObject({ totalPoints: 15, quizzesCompleted: 91, currentLevel: 'Elite' });
  expect(mockState.record.achievements).toEqual(['prior-award', 'other-device-award']);
});

test('uses the established point cap and rejects duplicates / invalid timestamps without cloud writes', async () => {
  const first = await addQuizResult(uid, quiz({ points: 500 }));
  expect(first.validatedData.pointsAwarded).toBe(100);
  expect((await addQuizResult(uid, quiz())).success).toBe(false);
  expect((await addQuizResult(uid, quiz({ timestamp: 'invalid' }))).success).toBe(false);
  expect((await addQuizResult(uid, quiz({ timestamp: realDate + 6 * 60 * 1000 }))).success).toBe(false);
  expect(mockState.writes).toBe(1);
});

test('a quiz cannot roll back another verse or replace earned mastery with a stale client map', async () => {
  const priorMastery = {
    correctCount: 12, incorrectCount: 0,
    quizTypes: Object.fromEntries(['fill-blank', 'multiple-choice', 'reference-recall', 'verse-scramble'].map(type => [type, { correct: 3, incorrect: 0 }]))
  };
  mockState.record.versesMemorized = 4;
  mockState.record.verseProgress = { [reference]: priorMastery, 'John 1:1': { correctCount: 34 } };
  await addQuizResult(uid, quiz({ correct: false, points: -14, verseProgress: {} }));
  expect(mockState.record.versesMemorized).toBe(3);
  expect(mockState.record.verseProgress[reference].quizTypes['multiple-choice']).toEqual({ correct: 3, incorrect: 1 });
  expect(mockState.record.verseProgress['John 1:1']).toEqual({ correctCount: 34 });
});

test('legacy bonus awards settle once even on retry, and still record a detailed day entry', async () => {
  const payload = { type: 'spelling-bee', attemptId: 'bonus-test-001', correct: true, points: 90 };
  const [first, second] = await Promise.all([saveBonusQuizCompletion(uid, payload), saveBonusQuizCompletion(uid, payload)]);
  expect(first.validatedData).toMatchObject({ totalPoints: 4340, quizzesCompleted: 84, pointsAwarded: 90 });
  expect(second.duplicate).toBe(true);
  expect(mockState.record.quizHistory).toHaveLength(3);
  expect(Object.values(mockState.record.streakData)[0].quizzes).toHaveLength(1);
  expect((await saveBonusQuizCompletion(uid, { ...payload, attemptId: 'bonus-test-002', points: 101 })).success).toBe(false);
  expect(mockState.writes).toBe(1);
});

test('zero-point completions and personal daily cap count once, and study-plan toggles do not count at all', async () => {
  const day = new Date().toLocaleDateString('en-CA');
  mockState.record.personalVerseDetectiveCompletions = { [day]: 3 };
  const result = await saveBonusQuizCompletion(uid, {
    attemptId: 'bonus-test-003', type: 'personal-verse-detective', points: 5,
    reference, correct: true
  });
  expect(result.validatedData).toMatchObject({ totalPoints: 4250, quizzesCompleted: 84, pointsAwarded: 0 });
  await saveStudyPlanEntry(uid, 'topic.one', { completed: 123 });
  await saveStudyPlanEntry(uid, 'topic.two', { completed: null });
  expect(mockState.record.studyPlanProgress).toEqual({ 'topic.one': { completed: 123 }, 'topic.two': { completed: null } });
  expect(mockState.record.quizzesCompleted).toBe(84);
  expect(mockState.record.totalPoints).toBe(4250);
});

test('atomic purchase decreases the current wallet without erasing a parallel quiz award', async () => {
  await Promise.all([addQuizResult(uid, quiz()), purchaseUnlockable(uid, 'course', 200)]);
  expect(mockState.record.totalPoints).toBe(4060);
  expect(mockState.record.quizzesCompleted).toBe(84);
  expect(mockState.record.unlockables.course).toBe(true);
});

test('a late UI response cannot revert a newer settlement or an intervening wallet change', () => {
  const initial = { totalPoints: 4250, quizzesCompleted: 83, currentLevel: 'Advanced', quizSettledBalance: 4250 };
  const second = { totalPoints: 4270, quizzesCompleted: 85, currentLevel: 'Intermediate', quizSettlementRevision: 2 };
  const first = { totalPoints: 4260, quizzesCompleted: 84, currentLevel: 'Beginner', quizSettlementRevision: 1 };
  const afterSecond = mergeQuizSettlement(initial, second, 4250);
  expect(mergeQuizSettlement(afterSecond, first, 4250)).toBe(afterSecond);
  expect(afterSecond).toMatchObject({ totalPoints: 4270, currentLevel: 'Advanced' });
  const afterSpend = mergeQuizSettlement({ ...initial, totalPoints: 3250 }, first, 4250);
  expect(afterSpend).toMatchObject({ totalPoints: 3250, currentLevel: 'Advanced', quizzesCompleted: 84 });
});


test('initial account progress uses the fresh server wallet, not a cache or the historical sum', async () => {
  const result = await getUserData(uid);
  expect(result.user.totalPoints).toBe(10); // Deliberately older synthetic data.
  expect(result.progress.totalPoints).toBe(4250);
  expect(result.progress.quizzesCompleted).toBe(83);
});

test('retains a fractional spendable value and refuses to replace malformed stored totals', async () => {
  mockState.record.totalPoints = 4250.5;
  const valid = await addQuizResult(uid, quiz());
  expect(valid.validatedData.totalPoints).toBe(4260.5);
  mockState.record = { ...mockState.record, quizHistory: [], totalPoints: 'requires-recovery' };
  const corrupt = await addQuizResult(uid, quiz());
  expect(corrupt.success).toBe(false);
  expect(mockState.record.totalPoints).toBe('requires-recovery');
  expect(mockState.writes).toBe(1);
});
