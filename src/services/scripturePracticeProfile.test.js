import { PLACEMENT_QUESTIONS, SCRIPTURE_LEVELS, effectivePracticeLevel, mergePracticeProfile, parsePracticeReference, practiceDifficulty, practiceReferences, recommendPracticeLevel } from './scripturePracticeProfile';
import { BOOKS, bookQuestion, matchesAnswer, verseQuestion } from '../components/BeginnerPractice';

test('placement is three optional self-report questions with four starting levels', () => {
  expect(PLACEMENT_QUESTIONS).toHaveLength(3);
  SCRIPTURE_LEVELS.forEach((level, i) => expect(recommendPracticeLevel([i,i,i])).toBe(level));
  expect(recommendPracticeLevel([1,2])).toBeNull();
  expect(recommendPracticeLevel([4,3,2])).toBeNull();
});

test('automatic selection follows earned level while explicit preferences override it', () => {
  expect(effectivePracticeLevel(null,'Advanced')).toBe('Advanced');
  expect(effectivePracticeLevel({ level:'Auto', updatedAt:1 },'Elite')).toBe('Elite');
  expect(effectivePracticeLevel({ level:'Beginner', updatedAt:2 },'Elite')).toBe('Beginner');
  expect(mergePracticeProfile({level:'Elite',updatedAt:2},{level:'Auto',updatedAt:3})).toEqual({level:'Auto',updatedAt:3});
});

test.each(SCRIPTURE_LEVELS)('%s has a valid pool, adaptive blanks and three hints', level => {
  const pool = practiceReferences(level, 'choice');
  expect(pool.length).toBeGreaterThan(7);
  expect(pool.every(ref => Boolean(parsePracticeReference(ref)))).toBe(true);
  const sample = {text:'These seven meaningful words describe knowledge wisdom faithfulness understanding today.', translation:'TEST'};
  const q = verseQuestion('fill', pool[0], sample, level, pool);
  expect(q.blanks).toHaveLength(practiceDifficulty(level).blanks);
  expect(q.hints).toHaveLength(3);
  q.blankOptions.forEach((options,i) => expect(options).toContain(q.blanks[i]));
  ['choice','recall','scramble'].forEach(mode => expect(verseQuestion(mode,pool[0],sample,level,pool).hints).toHaveLength(3));
  BOOKS.forEach((_, index) => {
    const question = bookQuestion(BOOKS,index,level);
    expect(question.options).toContain(question.answer);
    expect(Math.abs(BOOKS.indexOf(question.answer)-index)).toBe(1);
  });
});

test('range answers require the exact chapter and complete verse range', () => {
  expect(matchesAnswer('recall','John 3:16–17','John 3:16-17')).toBe(true);
  expect(matchesAnswer('recall','John 31:6','John 3:16')).toBe(false);
  expect(matchesAnswer('choice','John 3:16','John 3:16-17')).toBe(false);
});
