import {
  MASTERY_MODES, MASTERY_TARGET, masteryCatalog, masteryStorageKey, newMastery,
  recordMasteryAttempt, masteryCell, masterySummary, masteryTaskList, verseMastered,
  restoreMastery, loadMastery, saveMastery, reviewDue, REVIEW_INTERVAL_MS
} from './practiceMastery';

const catalog = masteryCatalog('Beginner', [
  'Romans 3:23', 'Genesis 1:1', 'Psalm 23:1', '1 John 4:19',
  'John 11:35', 'Psalm 56:3', 'Philippians 4:13', 'Romans 8:1'
]);
const complete = (state, references) => references.reduce((current, reference) =>
  MASTERY_MODES.reduce((progress, mode) => {
    for (let rep = 0; rep < MASTERY_TARGET; rep++) progress = recordMasteryAttempt(progress, catalog, reference, mode, true, 1000 + rep);
    return progress;
  }, current), state);

test('locks the catalog behind three verses, then expands two at a time', () => {
  expect(catalog.slice(0, 3)).toEqual(['Psalm 23:1', '1 John 4:19', 'Genesis 1:1']);
  let state = newMastery(catalog);
  expect(masterySummary(state, catalog)).toMatchObject({ unlocked: 3, correct: 0, goal: 36 });
  expect(recordMasteryAttempt(state, catalog, catalog[3], 'fill', true)).toBe(state);
  state = complete(state, catalog.slice(0, 2));
  expect(state.unlocked).toBe(3);
  for (const mode of MASTERY_MODES.slice(0, 3)) {
    for (let i = 0; i < 3; i++) state = recordMasteryAttempt(state, catalog, catalog[2], mode, true);
  }
  for (let i = 0; i < 2; i++) state = recordMasteryAttempt(state, catalog, catalog[2], 'scramble', true);
  expect(verseMastered(state, catalog[2])).toBe(false);
  expect(state.unlocked).toBe(3);
  state = recordMasteryAttempt(state, catalog, catalog[2], 'scramble', true);
  expect(masterySummary(state, catalog)).toMatchObject({ unlocked: 5, mastered: 3, correct: 36, goal: 60 });
  expect(masteryTaskList(state, catalog)[0].reference).toBe(catalog[3]);
  state = complete(state, catalog.slice(3, 5));
  expect(state.unlocked).toBe(7);
  state = complete(state, catalog.slice(5, 7));
  expect(state.unlocked).toBe(8);
  state = complete(state, catalog.slice(7));
  expect(masterySummary(state, catalog)).toMatchObject({ unlocked: 8, mastered: 8, correct: 96, remaining: 0 });
});

test('assisted answers and non-verse drills do not advance mastery; reviews preserve earned credit', () => {
  let state = newMastery(catalog);
  expect(recordMasteryAttempt(state, catalog, catalog[0], 'fill', false)).toBe(state);
  expect(recordMasteryAttempt(state, catalog, catalog[0], 'book', true)).toBe(state);
  state = complete(state, catalog.slice(0, 3));
  state = recordMasteryAttempt(state, catalog, catalog[0], 'fill', false, 2000);
  expect(masteryCell(state, catalog[0], 'fill').correct).toBe(3);
  expect(reviewDue(masteryCell(state, catalog[0], 'fill'), 2000)).toBe(true);
  expect(masteryTaskList(state, catalog, { reviewOnly: true, now: 2000 })[0].reference).toBe(catalog[0]);
  state = recordMasteryAttempt(state, catalog, catalog[0], 'fill', true, 3000);
  expect(reviewDue(masteryCell(state, catalog[0], 'fill'), 3000)).toBe(false);
  expect(reviewDue(masteryCell(state, catalog[0], 'fill'), 3000 + REVIEW_INTERVAL_MS)).toBe(true);
  expect(state.unlocked).toBe(5);
});

test('persists independent account, difficulty and translation progress and rejects invalid unlocks', () => {
  const storage = new Map();
  const fake = { getItem: key => storage.get(key) || null, setItem: (key, value) => storage.set(key, value) };
  const key = masteryStorageKey('account1', 'Beginner', 'ESV');
  const state = complete(newMastery(catalog), catalog.slice(0, 3));
  expect(saveMastery(key, state, fake)).toBe(true);
  expect(loadMastery(key, catalog, fake)).toEqual(state);
  expect(loadMastery(masteryStorageKey('account2', 'Beginner', 'ESV'), catalog, fake).unlocked).toBe(3);
  expect(loadMastery(masteryStorageKey('account1', 'Beginner', 'KJV'), catalog, fake).unlocked).toBe(3);
  expect(loadMastery(masteryStorageKey('account1', 'Advanced', 'ESV'), catalog, fake).unlocked).toBe(3);
  expect(restoreMastery({ version: 1, unlocked: 8, progress: {} }, catalog).unlocked).toBe(3);
  expect(saveMastery(key, state, { setItem() { throw Error('Storage unavailable'); } })).toBe(false);
});
