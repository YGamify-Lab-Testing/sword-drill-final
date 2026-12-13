import React from 'react';
import { render, screen, cleanup } from '@testing-library/react';
import BibleReader, { parseBibleReference, normalizeSpokenReference } from './BibleReader';
import exodus from '../../public/bible/kjv/Exodus.json';

const books = [
  { name: 'John', abbr: 'Jn', chapters: 21 },
  { name: '1 Corinthians', abbr: '1Cor', chapters: 16 },
  { name: 'Song of Solomon', abbr: 'Song', chapters: 8 }
];

test('an initial SHARP citation loads the selected edition and chapter text', async () => {
  const originalFetch = global.fetch;
  global.fetch = jest.fn().mockResolvedValue({ok:true,headers:{get:()=> 'application/json'},json:async()=>exodus});
  try {
    render(<BibleReader selectedTranslation="KJV" initialReference="Exodus 3:10" userData={{simplifiedMode:false}} />);
    await screen.findByText(exodus.chapters['3']['10'].replace(/^¶\s*/, ''));
    expect(global.fetch).toHaveBeenCalledWith('/bible/kjv/Exodus.json');
  } finally {cleanup();global.fetch=originalFetch;}
});

describe('parseBibleReference', () => {
  test.each([
    ['John 3:16', 'John', 3, 16, 16],
    ['Jn 3', 'John', 3, null, null],
    ['1 Corinthians 13:4-7', '1 Corinthians', 13, 4, 7],
    ['1Cor 13:4', '1 Corinthians', 13, 4, 4],
    ['Song of Solomon 2:1', 'Song of Solomon', 2, 1, 1]
  ])('parses %s', (reference, book, chapter, verse, endVerse) => {
    expect(parseBibleReference(reference, books)).toMatchObject({
      book: expect.objectContaining({ name: book }),
      chapter,
      verse,
      endVerse
    });
  });

  test.each(['', 'John', 'John 99:1', 'John 3:9-4', 'Unknown 1:1'])(
    'rejects invalid reference %s',
    (reference) => {
      expect(parseBibleReference(reference, books)).toBeNull();
    }
  );
});


test.each([
 ['John chapter three verse sixteen', 'john 3:16'],
 ['First Corinthians thirteen four through seven', '1 corinthians 13:4-7'],
 ['Psalm one hundred and nineteen verse one hundred five', 'psalm 119:105'],
 ['John 3 16', 'john 3:16'],
 ['Song of Solomon chapter two verse one', 'song of solomon 2:1']
])('normalizes spoken reference %s', (spoken, expected) => {
 expect(normalizeSpokenReference(spoken)).toBe(expected);
});
