import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, BookOpen, Lightbulb, RefreshCw } from 'lucide-react';
import { effectivePracticeLevel, parsePracticeReference, practiceDifficulty, practiceReferences } from '../services/scripturePracticeProfile';
import ScriptureLevelSettings from './ScriptureLevelSettings';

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

export default function BeginnerPractice({ onBack, resolveVerse, translation, initialMode = null, profile, earnedLevel = 'Beginner', onSaveLevel, isGuided = false }) {
  const level = isGuided ? 'Beginner' : effectivePracticeLevel(profile, earnedLevel);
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
  useEffect(() => () => { request.current++; }, []);
  async function next(kind, group = family) {
    const id = ++request.current;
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
    const pool = practiceReferences(level, kind);
    const candidates = shuffle(pool.filter(ref => ref !== lastRef.current));
    for (const reference of candidates.slice(0, 12)) {
      try {
        const info = await resolveVerse(reference, translation);
        if (id !== request.current) return;
        if (!info?.text?.trim()) continue;
        if (kind === 'scramble') {
          const count = info.text.trim().split(/\s+/).length;
          if (count < 3 || count > practiceDifficulty(level).maxScrambleWords) continue;
        }
        lastRef.current = reference;
        setQuestion(verseQuestion(kind, reference, info, level, pool)); setStatus(''); return;
      } catch (error) { if (id !== request.current) return; }
    }
    if (id === request.current) setStatus('Could not load a verse in this translation. Try again or practice book order.');
  }
  function returnToModes() { request.current++; setMode(null); setQuestion(null); setStatus(''); }
  const locked = feedback === 'correct' || feedback === 'solved';
  const selected = mode === 'scramble' && question?.words ? placed.map(id => question.words.find(w => w.id === id).word).join(' ') : answer;
  const ready = mode === 'fill' ? Boolean(question?.blanks?.every((_, i) => fillAnswers[i])) :
    Boolean(selected.trim() && (mode !== 'scramble' || placed.length === question?.words?.length));
  function check() {
    if (!question || locked || !ready) return;
    const correct = mode === 'fill' ? question.blanks.every((word, i) => normalize(word) === normalize(fillAnswers[i])) :
      matchesAnswer(mode, selected, question.answer);
    setFeedback(correct ? 'correct' : 'retry');
  }
  function solve() { setFeedback('solved'); }
  function retry() { setAnswer(''); setPlaced([]); setFillAnswers([]); setFeedback(''); setHints(0); }
  return (
    <section className="space-y-4" data-no-pull-refresh data-practice-root>
      <button type="button" className="flex items-center gap-2 text-teal-200 py-2 font-semibold" onClick={mode ? returnToModes : onBack}><ArrowLeft size={18} /> {mode ? 'All practice drills' : 'Back to Main Quizzes'}</button>
      <div className={panel}>
        <h2 className="text-2xl font-bold text-teal-200 flex items-center gap-2"><BookOpen size={24} /> Practice Mode</h2>
        <p className="text-slate-300 mt-2">Learn God's Word at your own pace. Always available — no timer, points, penalties, daily limits or cooldowns.</p>
      </div>
      {!mode && !isGuided && onSaveLevel && <ScriptureLevelSettings profile={profile} earnedLevel={earnedLevel} onSave={onSaveLevel} compact />}
      {mode && <p className="text-sm text-teal-200">Practice difficulty: {level}</p>}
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
      {!!status && <div className={panel} role="status"><p className="text-slate-200">{status}</p>{status.startsWith('Could not') && <button type="button" className={primary + ' mt-3'} onClick={() => next(mode)}>Try again</button>}</div>}
      {question && <div className={panel + ' space-y-4'} data-tutorial="practice-question">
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
        {!locked && <div className="flex flex-wrap gap-2" data-tutorial="practice-actions"><button type="button" className={primary} disabled={!ready} onClick={check}>Check answer</button><button type="button" data-tutorial="practice-hint" className={neutral} disabled={hints >= 3} onClick={() => setHints(n => Math.min(3, n + 1))}><span className="flex items-center gap-2"><Lightbulb size={16} /> Hint ({3 - hints} left)</span></button><button type="button" data-tutorial="practice-solve" className={neutral} onClick={solve}>Solve</button></div>}
        {!!hints && <ol className="space-y-2 bg-slate-900 rounded-lg p-3 text-amber-100" aria-live="polite">{question.hints.slice(0, hints).map((hint, i) => <li key={i}>Hint {i + 1}: {hint}</li>)}</ol>}
        {feedback === 'retry' && <p role="status" className="text-amber-200">Not quite yet. Try again, use a hint, or reveal the answer. Nothing is lost.</p>}
        {locked && <div data-tutorial="practice-answer" className="rounded-lg bg-teal-900/40 border border-teal-600 p-4 space-y-2" role="status"><h4 className="font-bold text-teal-200">{feedback === 'correct' ? 'Well done!' : 'Let’s learn this one.'}</h4><p className="text-white font-semibold">{question.answer}</p>{question.text && <p className="text-slate-100">{question.text} — {question.reference} ({question.translation})</p>}<p className="text-slate-200 text-sm">{question.explanation}</p><div className="flex flex-wrap gap-2 pt-2"><button type="button" className={primary} onClick={() => next(mode)}>Next question</button><button type="button" className={neutral} onClick={retry}><span className="flex items-center gap-2"><RefreshCw size={16} /> Practice again</span></button></div></div>}
      </div>}
    </section>
  );
}
