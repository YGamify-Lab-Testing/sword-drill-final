import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ArrowLeft, BookOpen, Lightbulb, RefreshCw } from 'lucide-react';
import { effectivePracticeLevel, parsePracticeReference, practiceDifficulty, practiceReferences } from '../services/scripturePracticeProfile';
import ScriptureLevelSettings from './ScriptureLevelSettings';
import {
  MASTERY_MODES, MASTERY_TARGET, FIRST_BATCH, NEXT_BATCH, masteryCatalog, masteryStorageKey,
  loadMastery, saveMastery, masteryCell, verseMastered, reviewDue, activeReferences,
  recordMasteryAttempt, masteryTaskList, masterySummary
} from '../services/practiceMastery';

export const BOOK_GROUPS = [
  ['Law', 'Genesis|Exodus|Leviticus|Numbers|Deuteronomy'],
  ['Old Testament history', 'Joshua|Judges|Ruth|1 Samuel|2 Samuel|1 Kings|2 Kings|1 Chronicles|2 Chronicles|Ezra|Nehemiah|Esther'],
  ['Poetry and wisdom', 'Job|Psalms|Proverbs|Ecclesiastes|Song of Solomon'],
  ['Major Prophets', 'Isaiah|Jeremiah|Lamentations|Ezekiel|Daniel'],
  ['Minor Prophets', 'Hosea|Joel|Amos|Obadiah|Jonah|Micah|Nahum|Habakkuk|Zephaniah|Haggai|Zechariah|Malachi'],
  ['Gospels', 'Matthew|Mark|Luke|John'],
  ['New Testament history', 'Acts'],
  ['Letters', 'Romans|1 Corinthians|2 Corinthians|Galatians|Ephesians|Philippians|Colossians|1 Thessalonians|2 Thessalonians|1 Timothy|2 Timothy|Titus|Philemon|Hebrews|James|1 Peter|2 Peter|1 John|2 John|3 John|Jude'],
  ['Prophecy', 'Revelation']
].map(([name, books]) => ({ name, books: books.split('|') }));
export const BOOKS = BOOK_GROUPS.flatMap(group => group.books);
const REFERENCES = practiceReferences('Beginner', 'choice');
const MODES = [
  ['book', 'Book Order', 'Learn which book comes before or after.'],
  ['fill', 'Fill in the Blank', 'Complete missing words at your practice level.'],
  ['choice', 'Multiple Choice', 'Match a verse to its reference.'],
  ['recall', 'Reference Recall', 'Remember the book, chapter and verse.'],
  ['scramble', 'Verse Scramble', 'Put the words back in order.'],
  ['basics', 'Bible Basics', 'Learn how to navigate Scripture.'],
  ['tips', 'Memory Tips', 'Build habits that help Scripture stick.']
];
const TIPS = [
  ['Read, cover, recall', 'Read a short verse aloud, hide it, then say it from memory. Compare with the text and repeat.'],
  ['Small chunks', 'Learn one phrase at a time. Join two phrases once each feels familiar.'],
  ['Spaced review', 'Review a verse later today, tomorrow, in three days and next week. Bring difficult verses back sooner.'],
  ['Reference first', 'Say the book, chapter and verse before and after reciting the passage.'],
  ['Understand the context', 'Read the surrounding passage. Ask who is speaking, to whom, and why. Meaning helps memory.'],
  ['First-letter cues', 'Write the first letter of each word as a cue, then gradually remove the cues.'],
  ['Book families', 'Learn books in groups: Law, history, poetry, prophets, Gospels, Acts, letters and Revelation. Recite one group in order.'],
  ['Practice without pressure', 'Use a consistent translation, keep sessions short, and revisit the verses you find difficult. Mistakes are opportunities to learn.']
];
const BASICS = [
  { prompt: 'In John 3:16, what does the number 3 mean?', answer: 'Chapter', options: ['Book', 'Chapter', 'Verse', 'Page'], hints: ['A reference points to a location.', 'The first number comes before the colon.', 'It identifies a division within a book.'], explanation: 'John is the book, 3 is the chapter and 16 is the verse.' },
  { prompt: 'Which part of John 3:16 identifies the individual verse?', answer: '16', options: ['John', '3', '16', '3:16'], hints: ['Look for the colon.', 'The verse number follows the chapter.', 'It is the number after the colon.'], explanation: 'John 3:16 means chapter 3, verse 16 of the Gospel of John.' },
  { prompt: 'Which group contains Matthew, Mark, Luke and John?', answer: 'Gospels', options: ['Law', 'Gospels', 'Poetry', 'Prophets'], hints: ['These books are in the New Testament.', 'They describe the life and ministry of Jesus.', 'They are the first four books of the New Testament.'], explanation: 'The four Gospels open the New Testament.' },
  { prompt: 'Which book is the first book of the Bible?', answer: 'Genesis', options: ['Exodus', 'Matthew', 'Genesis', 'Psalms'], hints: ['It is in the Old Testament.', 'It begins with creation.', 'Its name refers to beginnings.'], explanation: 'Genesis is the first book of the traditional 66-book Bible order.' },
  { prompt: 'What does Romans 8:1–2 ask you to read?', answer: 'Chapter 8, verses 1 and 2', options: ['Chapters 1 and 2', 'Chapter 8, verses 1 and 2', 'Page 8', 'Verse 8 only'], hints: ['Romans is the book.', '8 is the chapter number.', 'The dash indicates a range of verses.'], explanation: 'A verse range includes the consecutive verses from its first to last number.' },
  { prompt: 'Which habit helps you understand a verse in context?', answer: 'Read the surrounding passage', options: ['Ignore the chapter', 'Read the surrounding passage', 'Only recall the first word', 'Change the wording'], hints: ['A verse is part of a larger passage.', 'Find out who is speaking and why.', 'Read before and after the verse.'], explanation: 'Context helps you understand what Scripture is saying, not just remember isolated words.' }
];
export function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
export const normalize = text => String(text || '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const choices = (answer, pool, count = 4, nearby = []) => {
  const distinct = new Map();
  pool.forEach(word => {
    if (normalize(word) !== normalize(answer)) distinct.set(normalize(word), word);
  });
  const preferred = [...new Set(nearby.map(normalize))].filter(key => distinct.has(key)).map(key => distinct.get(key));
  const remaining = [...distinct.values()].filter(value => !preferred.includes(value));
  return shuffle([answer, ...[...shuffle(preferred), ...shuffle(remaining)].slice(0, count - 1)]);
};
export function matchesAnswer(mode, input, expected) {
  if (mode === 'recall' || mode === 'choice') {
    const actual = parsePracticeReference(input), correct = parsePracticeReference(expected);
    if (!actual || !correct) return false;
    const book = value => normalize(value).replace(/^psalms$/, 'psalm');
    return book(actual.book) === book(correct.book) && actual.chapter === correct.chapter && actual.start === correct.start && actual.end === correct.end;
  }
  return normalize(input) === normalize(expected);
}
export function bookQuestion(books, index, level = 'Beginner') {
  const pivot = books[index];
  const before = index === books.length - 1 || (index > 0 && Math.random() < 0.5);
  const target = books[index + (before ? -1 : 1)];
  const pos = BOOKS.indexOf(target);
  const group = BOOK_GROUPS.find(g => g.books.includes(target));
  return {
    prompt: 'Which book comes immediately ' + (before ? 'before ' : 'after ') + pivot + '?',
    answer: target, options: choices(target, books.length >= practiceDifficulty(level).choices ? books : BOOKS, practiceDifficulty(level).choices, level === 'Beginner' ? [] : BOOKS.slice(Math.max(0, pos - 3), pos + 4)),
    hints: [pos < 39 ? 'Old Testament.' : 'New Testament.', 'Book family: ' + group.name + '.', 'Book ' + (pos + 1) + ' of 66; starts with ' + target.slice(0, 1) + '.'],
    explanation: BOOKS.slice(Math.max(0, pos - 1), pos + 2).join(' → ')
  };
}
export function verseQuestion(mode, reference, info, level = 'Beginner', pool = REFERENCES) {
  const text = info.text.trim();
  const tokens = text.split(/\s+/);
  const { book, chapter, start, end } = parsePracticeReference(reference);
  const config = practiceDifficulty(level);
  const number = start === end ? String(start) : start + '–' + end;
  const closeRefs = level === 'Beginner' ? [] : pool.filter(ref => parsePracticeReference(ref)?.book === book);
  const base = { reference, text, translation: info.translation, explanation: 'Read the verse aloud, then say its reference.' };
  if (mode === 'choice' || mode === 'recall') return {
    ...base, prompt: mode === 'choice' ? 'Choose the reference for this verse.' : 'Type the book, chapter and verse.',
    passage: text, answer: reference, options: mode === 'choice' ? choices(reference, pool, config.choices, closeRefs) : undefined,
    hints: [BOOKS.indexOf(book === 'Psalm' ? 'Psalms' : book) < 39 ? 'Old Testament.' : 'New Testament.', 'Book: ' + book + '.', 'Chapter: ' + chapter + '; ' + (start === end ? 'verse number ends in ' + number.slice(-1) : 'a range of ' + (end - start + 1) + ' verses beginning with ' + start) + '.']
  };
  if (mode === 'scramble') {
    const words = tokens.map((word, id) => ({ word, id }));
    let scrambled = shuffle(words);
    if (scrambled.length > 1 && scrambled.every((w, i) => w.word === words[i].word)) scrambled = [...scrambled.slice(1), scrambled[0]];
    return { ...base, prompt: 'Tap the words in the original order.', answer: text, words: scrambled,
      hints: ['First word: ' + tokens[0], 'Opening phrase: ' + tokens.slice(0, Math.ceil(tokens.length / 3)).join(' '), 'Ending phrase: ' + tokens.slice(-Math.ceil(tokens.length / 3)).join(' ')] };
  }
  const viable = tokens.map((word, index) => ({ word, index })).filter(x => normalize(x.word).length > 3);
  const candidates = viable.length ? viable : [{ word: tokens[0], index: 0 }];
  const missing = shuffle(candidates).slice(0, config.blanks).sort((a,b) => a.index - b.index);
  const blanks = missing.map(item => item.word);
  const positions = new Map(missing.map((item, i) => [item.index, i + 1]));
  const bank = [...tokens, 'faith', 'hope', 'love', 'truth', 'peace', 'life', 'grace'];
  return { ...base, prompt: 'Complete the passage with ' + (blanks.length === 1 ? 'one missing word.' : blanks.length + ' missing words.'), passage: tokens.map((word, i) => positions.has(i) ? '[' + positions.get(i) + '] _____' : word).join(' '),
    answer: blanks.join(' / '), blanks, blankOptions: blanks.map(word => choices(word, bank, config.choices)),
    hints: ['Letter counts: ' + blanks.map(word => normalize(word).length).join(', ') + '.', 'First letters: ' + blanks.map(word => normalize(word).slice(0, 1).toUpperCase()).join(', ') + '.', 'Word endings: ' + blanks.map(word => normalize(word).slice(-2)).join(', ') + '.'] };
}

const panel = 'bg-slate-800 border border-slate-600 rounded-xl p-4 sm:p-5';
const neutral = 'rounded-lg border border-slate-500 bg-slate-700 px-4 py-3 text-slate-100 hover:bg-slate-600 disabled:opacity-50';
const primary = 'rounded-lg bg-teal-600 px-4 py-3 font-semibold text-white hover:bg-teal-500 disabled:opacity-50';

const SKILL_NAMES = { fill: 'Fill in the Blank', choice: 'Multiple Choice', recall: 'Reference Recall', scramble: 'Verse Scramble' };
const SKILL_SHORT = { fill: 'Fill', choice: 'Choice', recall: 'Recall', scramble: 'Scramble' };

function MasteryOverview({ state, catalog, level, translation, onContinue, onReview, onDrill, onStudy, storageUnavailable }) {
  const summary = masterySummary(state, catalog);
  const active = activeReferences(state, catalog);
  const learning = active.filter(ref => !verseMastered(state, ref));
  const mastered = active.filter(ref => verseMastered(state, ref));
  function renderVerse(reference) {
    const complete = verseMastered(state, reference);
    const due = MASTERY_MODES.some(kind => reviewDue(masteryCell(state, reference, kind)));
    return <article key={reference} className="rounded-xl border border-slate-600 bg-slate-900/60 p-3 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="font-bold text-white">{reference}</h4>
          <p className={'text-xs ' + (due ? 'text-amber-200' : complete ? 'text-emerald-300' : 'text-slate-300')}>{due ? 'Review recommended' : complete ? 'Mastered' : 'Learning'}</p>
        </div>
        <button type="button" className="rounded-lg border border-slate-500 px-3 py-2 text-sm text-teal-200 min-h-[44px]" onClick={() => onStudy(reference)}>Study verse</button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {MASTERY_MODES.map(kind => {
          const cell = masteryCell(state, reference, kind);
          const skillDue = reviewDue(cell);
          const done = cell.correct >= MASTERY_TARGET;
          return <button type="button" key={kind} onClick={() => onDrill(kind, reference)}
            aria-label={reference + ', ' + SKILL_NAMES[kind] + ': ' + cell.correct + ' of ' + MASTERY_TARGET + (skillDue ? ', review recommended' : '')}
            className={'min-h-[52px] rounded-lg border p-2 text-left text-xs ' + (skillDue ? 'border-amber-500 bg-amber-900/30 text-amber-100' : done ? 'border-emerald-600 bg-emerald-900/30 text-emerald-200' : 'border-slate-600 bg-slate-800 text-slate-100')}>
            <span className="block font-semibold">{SKILL_SHORT[kind]}</span>
            <span className="block mt-1">{cell.correct}/{MASTERY_TARGET}{skillDue ? ' · Review' : done ? ' · Done' : ''}</span>
          </button>;
        })}
      </div>
    </article>;
  }
  return <div className={panel + ' space-y-4'} data-tutorial="practice-mastery">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="text-xl font-bold text-amber-200">Practice Mastery</h3>
      <span className="text-xs text-slate-300">{level} · {translation}</span>
    </div>
    <div className="grid grid-cols-2 gap-3">
      <div className="rounded-lg bg-slate-900 p-3"><p className="text-xs text-slate-300">Verses mastered</p><p className="text-2xl font-bold text-emerald-300">{summary.mastered}/{summary.unlocked}</p></div>
      <div className="rounded-lg bg-slate-900 p-3"><p className="text-xs text-slate-300">Correct repetitions</p><p className="text-2xl font-bold text-amber-200">{summary.correct}/{summary.goal}</p></div>
    </div>
    <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden" role="progressbar" aria-label="Mastery repetitions" aria-valuemin={0} aria-valuemax={Math.max(1, summary.goal)} aria-valuenow={summary.correct}>
      <div className="h-full bg-amber-500 transition-all" style={{ width: (summary.goal ? summary.correct / summary.goal * 100 : 0) + '%' }} />
    </div>
    <p className="text-sm text-slate-300">Start with {FIRST_BATCH} verses. Get each of the four quizzes right {MASTERY_TARGET} times without hints, retries or Solve to master them. When your entire set is mastered, {NEXT_BATCH} more verses unlock. Earlier verses stay available for review.</p>
    {summary.remaining > 0 ? <p className="text-sm text-amber-200 font-semibold">Next unlock: {Math.min(NEXT_BATCH, summary.remaining)} more {Math.min(NEXT_BATCH, summary.remaining) === 1 ? 'verse' : 'verses'} when this set is mastered.</p> : <p className="text-sm text-emerald-300">{summary.mastered === summary.unlocked ? 'Your entire level is mastered! Keep reviewing to retain it.' : 'All verses in this level are unlocked. Finish mastering the remaining verses.'}</p>}
    {storageUnavailable && <p role="status" className="text-sm text-amber-200">Progress cannot be saved on this device right now. You can still practice during this session.</p>}
    <div className="flex flex-wrap gap-2">
      <button type="button" disabled={!active.length} className={primary + ' flex-1 min-h-[44px]'} onClick={onContinue}>Continue mastery</button>
      {mastered.length > 0 && <button type="button" className={neutral + ' min-h-[44px]'} onClick={onReview}>Review mastered verses{summary.due ? ' (' + summary.due + ' skills due)' : ''}</button>}
    </div>
    {learning.length > 0 && <div className="space-y-2"><h4 className="font-semibold text-slate-100">Current verses to learn</h4>{learning.map(renderVerse)}</div>}
    {mastered.length > 0 && <details className="space-y-2"><summary className="cursor-pointer py-2 text-teal-200 font-semibold">Mastered verses ({mastered.length}){summary.due ? ' · Review available' : ''}</summary>{mastered.map(renderVerse)}</details>}
  </div>;
}

export default function BeginnerPractice({ onBack, resolveVerse, translation, initialMode = null, profile, earnedLevel = 'Beginner', onSaveLevel, isGuided = false, masteryOwner = 'guest', smartStart = false }) {
  const level = isGuided ? 'Beginner' : effectivePracticeLevel(profile, earnedLevel);
  const catalog = useMemo(() => masteryCatalog(level, practiceReferences(level, 'scramble')), [level]);
  const storageKey = masteryStorageKey(masteryOwner, level, translation);
  const [mastery, setMastery] = useState(() => loadMastery(storageKey, catalog));
  const masteryRef = useRef(mastery);
  const [storageUnavailable, setStorageUnavailable] = useState(false);
  const [masteryResult, setMasteryResult] = useState('');
  const [practiceFlow, setPracticeFlow] = useState(null);
  const attempt = useRef({ assisted: false, answered: false });
  const lastMode = useRef(null);
  const lastTarget = useRef(null);
  const [mode, setMode] = useState(initialMode);
  const [question, setQuestion] = useState(() => initialMode === 'book' ? bookQuestion(BOOKS, 0) : null);
  const [answer, setAnswer] = useState('');
  const [placed, setPlaced] = useState([]);
  const [fillAnswers, setFillAnswers] = useState([]);
  const [hints, setHints] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [status, setStatus] = useState('');
  const [family, setFamily] = useState('all');
  const [showOrder, setShowOrder] = useState(false);
  const request = useRef(0);
  const lastRef = useRef(null);
  const smartStep = useRef(0);
  useEffect(() => () => { request.current++; }, []);
  async function next(kind, group = family, target = null, flow = null) {
    const id = ++request.current;
    // Selecting a known reference makes a reference-identification drill study-only.
    attempt.current = { assisted: Boolean(!isGuided && target && !flow && (kind === 'choice' || kind === 'recall')), answered: false };
    lastTarget.current = target;
    setPracticeFlow(flow);
    setMasteryResult('');
    setMode(kind); setQuestion(null); setAnswer(''); setPlaced([]); setFillAnswers([]); setHints(0); setFeedback(''); setStatus('');
    if (kind === 'tips') return;
    if (kind === 'book') {
      const pool = group === 'all' ? BOOKS : BOOK_GROUPS.find(g => g.name === group).books;
      const books = pool.length > 1 ? pool : BOOKS;
      setQuestion(bookQuestion(books, Math.floor(Math.random() * books.length), level));
      return;
    }
    if (kind === 'basics') {
      const pool = BASICS.filter(item => item.prompt !== lastRef.current);
      const item = pool[Math.floor(Math.random() * pool.length)];
      lastRef.current = item.prompt;
      setQuestion({ ...item, options: shuffle(item.options) }); return;
    }
    setStatus('Finding your verse…');
    const pool = isGuided ? practiceReferences(level, kind) : activeReferences(masteryRef.current, catalog);
    const candidates = target && pool.includes(target) ? [target] : isGuided
      ? shuffle(pool.filter(ref => ref !== lastRef.current))
      : masteryTaskList(masteryRef.current, catalog, { mode: kind, lastRef: lastRef.current, lastMode: lastMode.current, reviewOnly: flow === 'review' }).map(task => task.reference);
    for (const reference of candidates.slice(0, 12)) {
      try {
        const info = await resolveVerse(reference, translation);
        if (id !== request.current) return;
        if (!info?.text?.trim()) continue;
        // Every assigned reference must be answerable in all four modes. Do not skip
        // short verses or exclude longer passages from the scramble after assignment.
        if (kind === 'scramble' && info.text.trim().split(/\s+/).length < 2) continue;
        lastRef.current = reference;
        lastMode.current = kind;
        setQuestion(verseQuestion(kind, reference, info, level, pool)); setStatus(''); return;
      } catch (error) { if (id !== request.current) return; }
    }
    if (id === request.current) setStatus('Could not load ' + (target || 'an unlocked verse') + ' in this translation. Retry or choose another unlocked verse. Your progress is unchanged.');
  }
  function continueMastery(reviewOnly = false) {
    const tasks = masteryTaskList(masteryRef.current, catalog, { lastRef: lastRef.current, lastMode: lastMode.current, reviewOnly });
    const due = smartStart && !reviewOnly && smartStep.current++ % 3 === 2 ? tasks.find(item => item.due) : null;
    const task = due || tasks[0];
    if (task) next(task.mode, family, task.reference, reviewOnly ? 'review' : 'mixed');
  }
  useEffect(() => { if (smartStart && !isGuided) continueMastery(); /* start once per mounted smart session */
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [smartStart]);
  async function studyVerse(reference) {
    if (!activeReferences(masteryRef.current, catalog).includes(reference)) return;
    const id = ++request.current;
    setMode('study'); setQuestion(null); setStatus('Finding your verse…'); setMasteryResult(''); setFeedback('');
    lastTarget.current = reference;
    try {
      const info = await resolveVerse(reference, translation);
      if (id !== request.current) return;
      if (!info?.text?.trim()) throw new Error('Unavailable');
      setQuestion({ reference, text: info.text.trim(), translation: info.translation || translation });
      setStatus('');
    } catch (_) {
      if (id === request.current) setStatus('Could not load ' + reference + ' in this translation. Try again.');
    }
  }
  function returnToModes() { request.current++; setMode(null); setQuestion(null); setStatus(''); setPracticeFlow(null); }
  function persistAttempt(clean) {
    if (isGuided || !MASTERY_MODES.includes(mode) || !question?.reference) return;
    const before = masteryRef.current;
    const updated = recordMasteryAttempt(before, catalog, question.reference, mode, clean);
    if (updated !== before) {
      masteryRef.current = updated;
      setMastery(updated);
      if (!saveMastery(storageKey, updated)) setStorageUnavailable(true);
      if (clean) {
        const oldCount = masteryCell(before, question.reference, mode).correct;
        const count = masteryCell(updated, question.reference, mode).correct;
        const added = updated.unlocked - before.unlocked;
        const masteredNow = verseMastered(updated, question.reference) && !verseMastered(before, question.reference);
        setMasteryResult(added ? 'Mastery achieved! ' + added + ' more ' + (added === 1 ? 'verse unlocked.' : 'verses unlocked.') :
          masteredNow ? question.reference + ' mastered in all four quiz types!' :
          count > oldCount ? SKILL_NAMES[mode] + ': ' + count + '/' + MASTERY_TARGET + ' correct repetitions.' : 'Mastered skill reviewed successfully.');
      }
    }
  }
  function markAssisted() {
    if (!attempt.current.assisted) {
      attempt.current.assisted = true;
      persistAttempt(false);
    }
  }
  const locked = feedback === 'correct' || feedback === 'solved';
  const selected = mode === 'scramble' && question?.words ? placed.map(id => question.words.find(w => w.id === id).word).join(' ') : answer;
  const ready = mode === 'fill' ? Boolean(question?.blanks?.every((_, i) => fillAnswers[i])) :
    Boolean(selected.trim() && (mode !== 'scramble' || placed.length === question?.words?.length));
  function check() {
    if (!question || locked || !ready) return;
    const correct = mode === 'fill' ? question.blanks.every((word, i) => normalize(word) === normalize(fillAnswers[i])) :
      matchesAnswer(mode, selected, question.answer);
    if (correct) {
      if (!attempt.current.answered) {
        if (!attempt.current.assisted) persistAttempt(true);
        else if (!isGuided && MASTERY_MODES.includes(mode)) setMasteryResult('Good practice! Try a fresh question without help to earn a mastery repetition.');
        attempt.current.answered = true;
      }
    } else markAssisted();
    setFeedback(correct ? 'correct' : 'retry');
  }
  function solve() { if (!locked) { markAssisted(); setFeedback('solved'); } }
  function useHint() { if (!locked && hints < 3) { markAssisted(); setHints(n => Math.min(3, n + 1)); } }
  function retry() {
    // Replaying an answer already revealed is study, not another independent success.
    attempt.current.assisted = true;
    attempt.current.answered = true;
    setMasteryResult('This is a replay of a revealed answer, so it is practice only. Try a new question for mastery credit.');
    setAnswer(''); setPlaced([]); setFillAnswers([]); setFeedback(''); setHints(0);
  }
  return (
    <section className="space-y-4" data-no-pull-refresh data-practice-root>
      <button type="button" className="flex items-center gap-2 text-teal-200 py-2 font-semibold" onClick={mode ? returnToModes : onBack}><ArrowLeft size={18} /> {mode ? 'All practice drills' : 'Back to Practice Center'}</button>
      <div className={panel}>
        <h2 className="text-2xl font-bold text-teal-200 flex items-center gap-2"><BookOpen size={24} /> {smartStart ? 'Smart Practice' : 'Memory Verse Practice'}</h2>
        <p className="text-slate-300 mt-2">Learn God's Word at your own pace. Always available — no timer, points, penalties, daily limits or cooldowns.</p>
      </div>
      {!mode && !isGuided && onSaveLevel && <ScriptureLevelSettings profile={profile} earnedLevel={earnedLevel} onSave={onSaveLevel} compact />}
      {mode && <p className="text-sm text-teal-200">Practice difficulty: {level}</p>}
      {!mode && !isGuided && <MasteryOverview state={mastery} catalog={catalog} level={level} translation={translation}
        storageUnavailable={storageUnavailable} onContinue={() => continueMastery()} onReview={() => continueMastery(true)}
        onDrill={(kind, reference) => next(kind, family, reference)} onStudy={studyVerse} />}
      {mode === 'study' && question && <div className={panel + ' space-y-4'}>
        <h3 className="text-xl font-bold text-amber-200">{question.reference}</h3>
        <p className="text-lg text-white leading-relaxed">{question.text}</p>
        <p className="text-sm text-slate-300">{question.translation} · Read aloud, cover the verse, then recite it before practicing.</p>
        <div className="grid grid-cols-2 gap-2">{MASTERY_MODES.map(kind => <button type="button" key={kind} className={neutral} onClick={() => next(kind, family, question.reference)}>{SKILL_NAMES[kind]}</button>)}</div>
      </div>}
      {!mode && !isGuided && <h3 className="px-1 font-semibold text-slate-100">Practice drills</h3>}
      {!mode && <div className="space-y-2" data-tutorial="practice-drills">{MODES.map(([id, title, description]) => <button type="button" key={id} data-tutorial={'practice-drill-' + id} onClick={() => next(id)} className="w-full text-left rounded-xl border border-slate-600 bg-slate-800 p-4 hover:border-teal-400"><div className="font-semibold text-white">{title}</div><div className="mt-1 text-sm text-slate-300">{description}</div></button>)}</div>}
      {mode === 'tips' && <div className="space-y-3" data-tutorial="practice-tips">{TIPS.map(([title, tip]) => <article className={panel} key={title} data-tutorial={title === TIPS[0][0] ? 'practice-tip-example' : undefined}><h3 className="font-semibold text-teal-200">{title}</h3><p className="mt-2 text-slate-200">{tip}</p></article>)}</div>}
      {mode === 'book' && <div className={panel} data-tutorial="practice-book-family">
        <label className="block text-slate-200 mb-2" htmlFor="practice-family">Book family</label>
        <select id="practice-family" className="w-full rounded-lg bg-slate-700 text-white p-3" value={family} onChange={e => { setFamily(e.target.value); next('book', e.target.value); }}>
          <option value="all">All 66 books</option>{BOOK_GROUPS.filter(g => g.books.length > 1).map(g => <option key={g.name}>{g.name}</option>)}
        </select>
        <button type="button" className="text-teal-200 underline mt-3 min-h-[44px]" aria-expanded={showOrder} onClick={() => setShowOrder(!showOrder)}>{showOrder ? 'Hide' : 'Study'} the book order</button>
        {showOrder && BOOK_GROUPS.filter(g => family === 'all' || g.name === family).map(g => <div key={g.name} className="mt-3 text-sm"><h4 className="font-semibold text-teal-200">{g.name}</h4><p className="text-slate-300">{g.books.join(' → ')}</p></div>)}
      </div>}
      {!!status && <div className={panel} role="status"><p className="text-slate-200">{status}</p>{status.startsWith('Could not') && <button type="button" className={primary + ' mt-3'} onClick={() => mode === 'study' ? studyVerse(lastTarget.current) : next(mode, family, lastTarget.current, practiceFlow)}>Try again</button>}</div>}
      {question && mode !== 'study' && <div className={panel + ' space-y-4'} data-tutorial="practice-question">
        {!isGuided && lastTarget.current && !practiceFlow && (mode === 'choice' || mode === 'recall') && <p className="text-sm text-amber-200">This is a targeted review of a known reference. Use Continue mastery or a general reference drill for independent mastery credit.</p>}
        <h3 className="text-lg font-semibold text-white">{question.prompt}</h3>
        {question.reference && mode !== 'choice' && mode !== 'recall' && <p className="text-teal-200 font-semibold">{question.reference}</p>}
        {question.translation && <p className="text-xs text-slate-300">{question.translation}</p>}
        {question.passage && <p className="text-lg text-slate-100 leading-relaxed">{question.passage}</p>}
        {question.blankOptions && <div className="space-y-3">{question.blankOptions.map((options, i) => <div key={i}><p className="text-sm text-slate-300 mb-1">Blank {i + 1}</p><div className="flex flex-wrap gap-2">{options.map(word => <button type="button" key={word} aria-pressed={fillAnswers[i] === word} disabled={locked} className={neutral + (fillAnswers[i] === word ? ' ring-2 ring-teal-400' : '')} onClick={() => { setFillAnswers(prev => { const updated = [...prev]; updated[i] = word; return updated; }); setFeedback(''); }}>{word}</button>)}</div></div>)}</div>}
        {question.options && <div className="grid gap-2">{question.options.map(option => <button type="button" key={option} aria-pressed={answer === option} disabled={locked} onClick={() => { setAnswer(option); setFeedback(''); }} className={neutral + ' text-left ' + (answer === option ? 'ring-2 ring-teal-400' : '')}>{option}</button>)}</div>}
        {mode === 'recall' && <input aria-label="Verse reference" placeholder="Book chapter:verse (or verse range)" value={answer} disabled={locked} onChange={e => { setAnswer(e.target.value); setFeedback(''); }} className="w-full bg-slate-900 rounded-lg border border-slate-500 text-white p-3" />}
        {mode === 'scramble' && <div className="space-y-3">
          <div className="min-h-[56px] flex flex-wrap gap-2 p-2 bg-slate-900 rounded-lg" aria-label="Your verse">{placed.length ? placed.map(id => <button type="button" className={neutral} key={id} disabled={locked} onClick={() => { setPlaced(prev => prev.filter(i => i !== id)); setFeedback(''); }}>{question.words.find(w => w.id === id).word}</button>) : <span className="text-slate-400 p-2">Your words will appear here.</span>}</div>
          <div className="flex flex-wrap gap-2">{question.words.filter(w => !placed.includes(w.id)).map(w => <button type="button" className={neutral} key={w.id} disabled={locked} onClick={() => { setPlaced(prev => [...prev, w.id]); setFeedback(''); }}>{w.word}</button>)}</div>
          {!locked && !!placed.length && <button type="button" className="text-teal-200 underline" onClick={() => { setPlaced([]); setFeedback(''); }}>Clear words</button>}
        </div>}
        {!locked && <div className="flex flex-wrap gap-2" data-tutorial="practice-actions"><button type="button" className={primary} disabled={!ready} onClick={check}>Check answer</button><button type="button" data-tutorial="practice-hint" className={neutral} disabled={hints >= 3} onClick={useHint}><span className="flex items-center gap-2"><Lightbulb size={16} /> Hint ({3 - hints} left)</span></button><button type="button" data-tutorial="practice-solve" className={neutral} onClick={solve}>Solve</button></div>}
        {!!hints && <ol className="space-y-2 bg-slate-900 rounded-lg p-3 text-amber-100" aria-live="polite">{question.hints.slice(0, hints).map((hint, i) => <li key={i}>Hint {i + 1}: {hint}</li>)}</ol>}
        {feedback === 'retry' && <p role="status" className="text-amber-200">Not quite yet. Try again, use a hint, or reveal the answer. Nothing is lost.</p>}
        {locked && <div data-tutorial="practice-answer" className="rounded-lg bg-teal-900/40 border border-teal-600 p-4 space-y-2" role="status"><h4 className="font-bold text-teal-200">{feedback === 'correct' ? 'Well done!' : 'Let’s learn this one.'}</h4><p className="text-white font-semibold">{question.answer}</p>{question.text && <p className="text-slate-100">{question.text} — {question.reference} ({question.translation})</p>}<p className="text-slate-200 text-sm">{question.explanation}</p>{masteryResult && <p className="rounded-lg border border-amber-600 bg-amber-900/40 p-3 font-semibold text-amber-100">{masteryResult}</p>}{!isGuided && MASTERY_MODES.includes(mode) && feedback === 'solved' && <p className="text-sm text-slate-300">Revealing an answer is great for learning; it does not count toward mastery.</p>}<div className="flex flex-wrap gap-2 pt-2"><button type="button" className={primary} onClick={() => practiceFlow ? continueMastery(practiceFlow === 'review') : next(mode)}>Next question</button><button type="button" className={neutral} onClick={retry}><span className="flex items-center gap-2"><RefreshCw size={16} /> Practice again</span></button></div></div>}
      </div>}
    </section>
  );
}
