import { getAllReferencesForDifficulty } from '../data/versesByDifficulty';

export const SCRIPTURE_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Elite'];
export const PRACTICE_LEVEL_OPTIONS = ['Auto', ...SCRIPTURE_LEVELS];
export const LEVEL_DESCRIPTIONS = {
  Auto: 'Follow your earned Sword Drill level automatically.',
  Beginner: 'Learn familiar short verses, basic references and book order.',
  Intermediate: 'Build recall with less familiar verses and short passages.',
  Advanced: 'Practice deeper passages, multiple missing words and precise references.',
  Elite: 'Challenge yourself with advanced passages, more blanks and closer distractors.'
};
export const PLACEMENT_QUESTIONS = [
  { prompt: 'How familiar are you with the books of the Bible?', options: [
    'I am just beginning.', 'I know some books and can find familiar passages.', 'I can locate most books without checking the contents.', 'I know the book order and can find passages confidently.'
  ]},
  { prompt: 'How comfortable are you reciting Scripture from memory?', options: [
    'I am learning my first verses.', 'I can recall several familiar verses with a little help.', 'I can recite many verses and some longer passages.', 'I can accurately recite many passages with little or no help.'
  ]},
  { prompt: 'How well can you match a verse to its book, chapter and verse?', options: [
    'I am still learning how references work.', 'I recognize some well-known references.', 'I can recall many exact references and their surrounding context.', 'I can usually recall precise references and distinguish similar passages.'
  ]}
];
export function normalizePracticeProfile(value) {
  if (!value || !PRACTICE_LEVEL_OPTIONS.includes(value.level)) return null;
  return { level: value.level, updatedAt: Number.isFinite(value.updatedAt) && value.updatedAt >= 0 ? value.updatedAt : 0 };
}
export function mergePracticeProfile(local, remote) {
  const a = normalizePracticeProfile(local), b = normalizePracticeProfile(remote);
  return a && (!b || a.updatedAt > b.updatedAt) ? a : b;
}
export function effectivePracticeLevel(profile, earnedLevel = 'Beginner') {
  const saved = normalizePracticeProfile(profile);
  if (saved && saved.level !== 'Auto') return saved.level;
  return SCRIPTURE_LEVELS.includes(earnedLevel) ? earnedLevel : earnedLevel === 'Eli Challenge' ? 'Elite' : 'Beginner';
}
export function recommendPracticeLevel(answers) {
  if (!Array.isArray(answers) || answers.length !== PLACEMENT_QUESTIONS.length ||
    answers.some(answer => !Number.isInteger(answer) || answer < 0 || answer > 3)) return null;
  // Conservative, self-reported starting suggestion; not a mastery examination.
  const mean = answers.reduce((sum, value) => sum + value, 0) / answers.length;
  return SCRIPTURE_LEVELS[Math.min(3, Math.floor(mean + 0.25))];
}
export const parsePracticeReference = value => {
  const match = String(value || '').trim().match(/^(.+?)\s*(\d+)\s*:\s*(\d+)(?:\s*[-–—]\s*(\d+))?$/u);
  if (!match) return null;
  const [, book, chapter, start, end] = match;
  const numbers = [Number(chapter), Number(start), Number(end || start)];
  if (numbers.some(n => !Number.isSafeInteger(n) || n < 1) || numbers[2] < numbers[1]) return null;
  return { book, chapter: numbers[0], start: numbers[1], end: numbers[2] };
};
export function practiceReferences(level, mode) {
  const difficulty = level === 'Elite' ? 'Advanced' : level;
  const references = [...new Set(getAllReferencesForDifficulty(difficulty))].filter(reference => {
    const parts = parsePracticeReference(reference);
    if (!parts) return false;
    const span = parts.end - parts.start + 1;
    return span <= (level === 'Beginner' ? 1 : level === 'Intermediate' ? 2 : level === 'Advanced' ? 3 : 4);
  });
  // Elite uses the existing advanced catalog; prefer longer passages where practical.
  if (level === 'Elite' && mode !== 'scramble') {
    const longer = references.filter(ref => parsePracticeReference(ref).end > parsePracticeReference(ref).start);
    if (longer.length >= 8) return longer;
  }
  return references;
}
export function practiceDifficulty(level) {
  const index = Math.max(0, SCRIPTURE_LEVELS.indexOf(level));
  return { blanks: index + 1, choices: index === 0 ? 3 : index === 1 ? 4 : index === 2 ? 5 : 6, maxScrambleWords: [24, 32, 40, 48][index] };
}
