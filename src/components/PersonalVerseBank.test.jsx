import { getPersonalQuizVerses, personalVerseKey } from './PersonalVerseBank';

const john = { book: 'John', chapter: 1, verse: 1, translation: 'ESV', reference: 'John 1:1', text: 'In the beginning was the Word.' };
const romans = { book: 'Romans', chapter: 8, verse: 28, translation: 'ESV', reference: 'Romans 8:28', text: 'And we know...' };
const johnKjv = { ...john, translation: 'KJV' };
const bank = {
  personalMemoryVerses: [john, romans, johnKjv],
  personalVerseGroups: [
    { id: 'christ', name: 'Christ', verseKeys: [personalVerseKey(john)] },
    { id: 'faith', name: 'Faith', verseKeys: [personalVerseKey(john), personalVerseKey(romans)] },
    { id: 'empty', name: 'Empty', verseKeys: ['missing'] }
  ]
};

test('uses only members of the selected group including exact translation', () => {
  expect(getPersonalQuizVerses(bank, 'christ')).toEqual([john]);
  expect(getPersonalQuizVerses(bank, 'faith')).toEqual([john, romans]);
});
test('all verses and ungrouped are independent scopes', () => {
  expect(getPersonalQuizVerses(bank)).toEqual([john, romans, johnKjv]);
  expect(getPersonalQuizVerses(bank, 'ungrouped')).toEqual([johnKjv]);
});
test('empty or deleted group never falls back to other verses', () => {
  expect(getPersonalQuizVerses(bank, 'empty')).toEqual([]);
  expect(getPersonalQuizVerses(bank, 'deleted')).toEqual([]);
  expect(getPersonalQuizVerses({}, 'christ')).toEqual([]);
});
