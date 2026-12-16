import { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Search, X, Columns, BookOpen, Mic, MicOff } from 'lucide-react';
import { simplifyText } from '../services/simplifiedMode';
import { getKjvStrongsChapter } from '../services/kjvStrongsProvider';
import { ESV_TRANSLATION, getEsvChapter, searchEsv } from '../services/esvApiService';
import AddVerseConfirmation from './AddVerseConfirmation';
import {makeStudyPassage,passageKey} from '../services/passageStudy';
import {localBibleBookUrl} from '../services/localBibleProvider';
import { saveVocabulary, readVocabulary } from '../services/languageVocabulary';

export const parseBibleReference = (reference, bibleBooks) => {
  const match = String(reference || '').trim().match(/^([1-3]?\s*[A-Za-z][A-Za-z\s]*?)\s+(\d+)(?::(\d+))?(?:\s*-\s*(\d+))?\s*$/i);
  if (!match) return null;

  const bookName = match[1].replace(/\s+/g, ' ').trim().toLowerCase();
  const book = bibleBooks.find((candidate) => {
    const name = candidate.name.toLowerCase();
    const abbreviation = candidate.abbr.toLowerCase();
    return name === bookName || abbreviation === bookName || name.startsWith(bookName);
  });
  if (!book) return null;

  const chapter = Number(match[2]);
  const verse = match[3] ? Number(match[3]) : null;
  const endVerse = match[4] ? Number(match[4]) : verse;
  if (chapter < 1 || chapter > book.chapters || (verse !== null && verse < 1) || (endVerse !== null && endVerse < verse)) {
    return null;
  }

  return { book, chapter, verse, endVerse };
};

// Convert common dictated Bible references without changing the normal typed parser.
export function normalizeSpokenReference(value) {
  const units = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
  const tens = ['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
  let text = String(value || '').toLowerCase().trim()
    .replace(/^(?:please\s+)?(?:look up|find|open|go to|read)\s+/, '')
    .replace(/^(?:first|1st)\s+/, '1 ').replace(/^(?:second|2nd)\s+/, '2 ').replace(/^(?:third|3rd)\s+/, '3 ')
    .replace(/\b(?:through|thru|to)\b/g, '-').replace(/\bcolon\b/g, ':').replace(/[,.!?]/g, ' ');
  text = text.replace(/\b(one|two|three|four|five|six|seven|eight|nine)\s+hundred(?:\s+and)?(?:\s+(?:(?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:[- ](?:one|two|three|four|five|six|seven|eight|nine))?|(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen)))?\b/g, phrase => {
    const words = phrase.replace(/-/g,' ').split(/\s+/).filter(w=>w!=='and'); return String(units.indexOf(words[0])*100+words.slice(2).reduce((n,w)=>n+(tens.includes(w)?tens.indexOf(w)*10:Math.max(0,units.indexOf(w))),0));
  });
  text = text.replace(/\b(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:[- ](one|two|three|four|five|six|seven|eight|nine))?\b/g, (_,t,u)=>String(tens.indexOf(t)*10+(u?units.indexOf(u):0)));
  text = text.replace(new RegExp('\\b('+units.join('|')+')\\b','g'), w=>String(units.indexOf(w)));
  text = text.replace(/\bchapters?\s*/g,' ').replace(/\s+verses?\s*/g, ':').replace(/\s*:\s*/g,':').replace(/\s*-\s*/g,'-').replace(/\s+/g,' ').trim();
  return text.replace(/^(.*?\s\d+)\s+(\d+)(?=-|$)/,'$1:$2');
}

const BibleReader = ({ selectedTranslation = ESV_TRANSLATION, initialReference = null, userData, onUpdateUserData, userId, onOpenStudyBank }) => {
  const [selectedBook, setSelectedBook] = useState(null);
  const [selectedChapter, setSelectedChapter] = useState(1);
  const [chapterContent, setChapterContent] = useState([]);
  const [chapterError,setChapterError]=useState('');
  const [secondaryError,setSecondaryError]=useState('');
  const [searchError,setSearchError]=useState('');
  const primaryRequest=useRef(0), secondaryRequest=useRef(0), searchRequest=useRef(0);
  const [bookInput, setBookInput] = useState('');
  const [quickReference, setQuickReference] = useState('');
  const [voiceListening, setVoiceListening] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState('');
  const recognitionRef = useRef(null);
  const voiceTimerRef = useRef(null);
  useEffect(() => () => {
    clearTimeout(voiceTimerRef.current);
    const recognition = recognitionRef.current;
    recognitionRef.current = null;
    if (recognition) {
      recognition.onstart = recognition.onaudiostart = recognition.onresult =
        recognition.onerror = recognition.onend = null;
      try { recognition.abort(); } catch (_) {}
    }
  }, []);
  const [filteredBooks, setFilteredBooks] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchMode, setSearchMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState('');
  const strongsCache = useRef({});
  const [strongsPopover, setStrongsPopover] = useState(null);
  const [vocabularyStatus,setVocabularyStatus]=useState('');

  // Track if this is the initial load
  const isInitialLoad = useRef(true);

  // Parallel view states
  const [parallelMode, setParallelMode] = useState(false);
  const [secondaryTranslation, setSecondaryTranslation] = useState(ESV_TRANSLATION);
  const [secondaryChapterContent, setSecondaryChapterContent] = useState([]);
  const [loadingSecondary, setLoadingSecondary] = useState(false);

  // Verse range selection states
  const [startVerse, setStartVerse] = useState('');
  const [endVerse, setEndVerse] = useState('');
  const [filteredVerses, setFilteredVerses] = useState([]);

  // Add verse confirmation modal state
  const [pendingVerse, setPendingVerse] = useState(null);
  const [showAddVerseConfirmation, setShowAddVerseConfirmation] = useState(false);
  const [studyDraft,setStudyDraft]=useState(null);
  const [studyError,setStudyError]=useState('');

  // Scroll position tracking
  const contentRef = useRef(null);
  const hasRestoredScroll = useRef(false);

  const activeTranslation = String(selectedTranslation || ESV_TRANSLATION).toUpperCase();

  const getStrongsEntry = (code) => {
    if (!code) return null;
    const key = code.toUpperCase();
    if (strongsCache.current[key]) return strongsCache.current[key];
    try {
      const isHebrew = key.startsWith('H');
      const dict = isHebrew
        ? require('../data/strongs-master/strongs-master/hebrew/strongs-hebrew-dictionary.js')
        : require('../data/strongs-master/strongs-master/greek/strongs-greek-dictionary.js');
      const entry = dict[key] || dict[key.replace(/^[HG]/, '')] || null;
      strongsCache.current[key] = entry;
      return entry;
    } catch (err) {
      console.error('Failed to load Strong\'s entry', err);
      return null;
    }
  };

  const renderStrongsTokens = (tokens = []) => {
    return (
      <span className="inline-flex flex-wrap gap-2">
        {tokens.map((tok, idx) => (
          <span
            key={`${tok.word}-${tok.strongs}-${idx}`}
            className="group inline-flex flex-col items-center leading-tight cursor-pointer transition-colors"
            title={tok.strongs}
            onClick={() => {
              const entry = getStrongsEntry(tok.strongs);
              setVocabularyStatus('');
              setStrongsPopover({
                lemma: entry?.lemma || '', pronunciation: entry?.pron || '', reference: selectedBook ? selectedBook.name+' '+selectedChapter : '',
                code: tok.strongs,
                def: entry?.strongs_def || 'Definition not available',
                usage: entry?.kjv_def || '',
                translit: entry?.translit || entry?.lemma || ''
              });
            }}
          >
            <span className="text-emerald-400 text-[10px] font-semibold leading-none transition-colors group-hover:text-red-400">
              {tok.strongs}
            </span>
            <span className="text-slate-200">{tok.word}</span>
          </span>
        ))}
      </span>
    );
  };

  // Bible book structure with chapter counts
  const bibleBooks = [
    // Old Testament
    { name: 'Genesis', abbr: 'Gen', chapters: 50 },
    { name: 'Exodus', abbr: 'Exod', chapters: 40 },
    { name: 'Leviticus', abbr: 'Lev', chapters: 27 },
    { name: 'Numbers', abbr: 'Num', chapters: 36 },
    { name: 'Deuteronomy', abbr: 'Deut', chapters: 34 },
    { name: 'Joshua', abbr: 'Josh', chapters: 24 },
    { name: 'Judges', abbr: 'Judg', chapters: 21 },
    { name: 'Ruth', abbr: 'Ruth', chapters: 4 },
    { name: '1 Samuel', abbr: '1Sam', chapters: 31 },
    { name: '2 Samuel', abbr: '2Sam', chapters: 24 },
    { name: '1 Kings', abbr: '1Kgs', chapters: 22 },
    { name: '2 Kings', abbr: '2Kgs', chapters: 25 },
    { name: '1 Chronicles', abbr: '1Chr', chapters: 29 },
    { name: '2 Chronicles', abbr: '2Chr', chapters: 36 },
    { name: 'Ezra', abbr: 'Ezra', chapters: 10 },
    { name: 'Nehemiah', abbr: 'Neh', chapters: 13 },
    { name: 'Esther', abbr: 'Esth', chapters: 10 },
    { name: 'Job', abbr: 'Job', chapters: 42 },
    { name: 'Psalms', abbr: 'Ps', chapters: 150 },
    { name: 'Proverbs', abbr: 'Prov', chapters: 31 },
    { name: 'Ecclesiastes', abbr: 'Eccl', chapters: 12 },
    { name: 'Song of Solomon', abbr: 'Song', chapters: 8 },
    { name: 'Isaiah', abbr: 'Isa', chapters: 66 },
    { name: 'Jeremiah', abbr: 'Jer', chapters: 52 },
    { name: 'Lamentations', abbr: 'Lam', chapters: 5 },
    { name: 'Ezekiel', abbr: 'Ezek', chapters: 48 },
    { name: 'Daniel', abbr: 'Dan', chapters: 12 },
    { name: 'Hosea', abbr: 'Hos', chapters: 14 },
    { name: 'Joel', abbr: 'Joel', chapters: 3 },
    { name: 'Amos', abbr: 'Amos', chapters: 9 },
    { name: 'Obadiah', abbr: 'Obad', chapters: 1 },
    { name: 'Jonah', abbr: 'Jonah', chapters: 4 },
    { name: 'Micah', abbr: 'Mic', chapters: 7 },
    { name: 'Nahum', abbr: 'Nah', chapters: 3 },
    { name: 'Habakkuk', abbr: 'Hab', chapters: 3 },
    { name: 'Zephaniah', abbr: 'Zeph', chapters: 3 },
    { name: 'Haggai', abbr: 'Hag', chapters: 2 },
    { name: 'Zechariah', abbr: 'Zech', chapters: 14 },
    { name: 'Malachi', abbr: 'Mal', chapters: 4 },
    // New Testament
    { name: 'Matthew', abbr: 'Matt', chapters: 28 },
    { name: 'Mark', abbr: 'Mark', chapters: 16 },
    { name: 'Luke', abbr: 'Luke', chapters: 24 },
    { name: 'John', abbr: 'John', chapters: 21 },
    { name: 'Acts', abbr: 'Acts', chapters: 28 },
    { name: 'Romans', abbr: 'Rom', chapters: 16 },
    { name: '1 Corinthians', abbr: '1Cor', chapters: 16 },
    { name: '2 Corinthians', abbr: '2Cor', chapters: 13 },
    { name: 'Galatians', abbr: 'Gal', chapters: 6 },
    { name: 'Ephesians', abbr: 'Eph', chapters: 6 },
    { name: 'Philippians', abbr: 'Phil', chapters: 4 },
    { name: 'Colossians', abbr: 'Col', chapters: 4 },
    { name: '1 Thessalonians', abbr: '1Thess', chapters: 5 },
    { name: '2 Thessalonians', abbr: '2Thess', chapters: 3 },
    { name: '1 Timothy', abbr: '1Tim', chapters: 6 },
    { name: '2 Timothy', abbr: '2Tim', chapters: 4 },
    { name: 'Titus', abbr: 'Titus', chapters: 3 },
    { name: 'Philemon', abbr: 'Phlm', chapters: 1 },
    { name: 'Hebrews', abbr: 'Heb', chapters: 13 },
    { name: 'James', abbr: 'Jas', chapters: 5 },
    { name: '1 Peter', abbr: '1Pet', chapters: 5 },
    { name: '2 Peter', abbr: '2Pet', chapters: 3 },
    { name: '1 John', abbr: '1John', chapters: 5 },
    { name: '2 John', abbr: '2John', chapters: 1 },
    { name: '3 John', abbr: '3John', chapters: 1 },
    { name: 'Jude', abbr: 'Jude', chapters: 1 },
    { name: 'Revelation', abbr: 'Rev', chapters: 22 },
  ];

  // Topic-based search keywords
  const topicKeywords = {
    'Love': ['love', 'beloved', 'charity'],
    'Faith': ['faith', 'believe', 'trust'],
    'Hope': ['hope', 'trust', 'confidence'],
    'Peace': ['peace', 'rest', 'calm'],
    'Prayer': ['pray', 'prayer', 'supplication'],
    'Salvation': ['salvation', 'saved', 'redemption', 'redeemed'],
    'Grace': ['grace', 'mercy', 'merciful'],
    'Wisdom': ['wisdom', 'wise', 'understanding'],
    'Joy': ['joy', 'joyful', 'rejoice', 'gladness'],
    'Strength': ['strength', 'strong', 'mighty', 'power'],
    'Forgiveness': ['forgive', 'forgiveness', 'pardon'],
    'Comfort': ['comfort', 'console', 'encourage'],
    'Righteousness': ['righteous', 'righteousness', 'just', 'justice'],
    'Heaven': ['heaven', 'heavenly', 'eternal life'],
    'Holy Spirit': ['spirit', 'holy spirit', 'comforter'],
  };

  // Filter books based on search input
  useEffect(() => {
    if (bookInput.trim() === '') {
      setFilteredBooks([]);
      setShowSuggestions(false);
    } else {
      const filtered = bibleBooks.filter(book =>
        book.name.toLowerCase().includes(bookInput.toLowerCase()) ||
        book.abbr.toLowerCase().includes(bookInput.toLowerCase())
      );
      setFilteredBooks(filtered);
      setShowSuggestions(filtered.length > 0);
    }
  }, [bookInput]);

  // Filter verses based on range selection
  useEffect(() => {
    if (chapterContent.length === 0) {
      setFilteredVerses([]);
      return;
    }

    // If no range specified, show all verses
    if (!startVerse && !endVerse) {
      setFilteredVerses(chapterContent);
      return;
    }

    const start = startVerse ? parseInt(startVerse) : 1;
    const end = endVerse ? parseInt(endVerse) : chapterContent.length;

    const filtered = chapterContent.filter(verse =>
      verse.verse >= start && verse.verse <= end
    );
    setFilteredVerses(filtered);
  }, [chapterContent, startVerse, endVerse]);

  // Parse and navigate to initial reference (e.g., "John 3:16")
  // Only applies if explicitly provided, otherwise use saved passage
  useEffect(() => {
    if (initialReference && bibleBooks.length > 0 && isInitialLoad.current) {
      const parsed = parseBibleReference(initialReference, bibleBooks);
      if (parsed) {
        setSelectedBook(parsed.book);
        setSelectedChapter(parsed.chapter);
        setBookInput(parsed.book.name);
        loadChapter(parsed.book, parsed.chapter);
        isInitialLoad.current = false;
      }
    } else if (!initialReference && isInitialLoad.current && bibleBooks.length > 0) {
      // Load saved passage on initial mount if no initialReference provided
      const saved = localStorage.getItem('bibleReaderLastPassage');
      if (saved) {
        try {
          const { bookName, chapter } = JSON.parse(saved);
          const book = bibleBooks.find(b => b.name === bookName);
          if (book) {
            console.log('📖 [BibleReader] Restoring last passage:', bookName, chapter);
            setSelectedBook(book);
            setSelectedChapter(chapter);
            // Auto-load the chapter content when restoring from localStorage
            loadChapter(book, chapter);
            if (parallelMode) {
              loadSecondaryChapter(book, chapter, secondaryTranslation);
            }
          }
        } catch (e) {
          console.error('Error restoring saved passage:', e);
        }
      }
      isInitialLoad.current = false;
    }
  }, [initialReference, bibleBooks, parallelMode, secondaryTranslation]);

  // Save current passage to localStorage whenever book or chapter changes
  useEffect(() => {
    if (selectedBook && selectedChapter) {
      const passageData = {
        bookName: selectedBook.name,
        chapter: selectedChapter
      };
      localStorage.setItem('bibleReaderLastPassage', JSON.stringify(passageData));
      console.log('💾 [BibleReader] Saved passage:', selectedBook.name, selectedChapter);
    }
  }, [selectedBook, selectedChapter]);

  // Restore scroll position after chapter content loads
  useEffect(() => {
    if (contentRef.current && selectedBook && chapterContent.length > 0 && !hasRestoredScroll.current) {
      const scrollKey = `bibleScroll_${selectedBook.name}_${selectedChapter}`;
      const savedScroll = localStorage.getItem(scrollKey);
      if (savedScroll) {
        // Use setTimeout to ensure DOM is fully rendered
        setTimeout(() => {
          if (contentRef.current) {
            contentRef.current.scrollTop = parseInt(savedScroll);
            console.log('📜 [BibleReader] Restored scroll position:', savedScroll);
          }
        }, 100);
      }
      hasRestoredScroll.current = true;
    }
  }, [selectedBook, selectedChapter, chapterContent]);

  const loadChapter = async (book, chapter) => {
    const requestId=++primaryRequest.current;
    const update=verses=>{if(requestId===primaryRequest.current)setChapterContent(verses);};
    const finish=()=>{if(requestId===primaryRequest.current)setLoading(false);};
    setChapterError('');setChapterContent([]);
    // Save current scroll position before loading new chapter
    if (contentRef.current && selectedBook) {
      const scrollKey = `bibleScroll_${selectedBook.name}_${selectedChapter}`;
      localStorage.setItem(scrollKey, contentRef.current.scrollTop.toString());
    }

    // Reset scroll restoration flag for new chapter
    hasRestoredScroll.current = false;

    setLoading(true);
    try {
      if (activeTranslation === ESV_TRANSLATION) {
        const esvVerses = await getEsvChapter(book.name, chapter);
        update(esvVerses);
        finish();
        return;
      }

      if (activeTranslation === 'KJV_STRONGS') {
        const verses = await getKjvStrongsChapter(book.name, chapter);
        if (verses && verses.length > 0) {
          update(verses);
        } else {
          update([
            { verse: 1, text: `No Strong's data for ${book.name} ${chapter}` }
          ]);
        }
        finish();
        return;
      }
      // Load from local Bible files using the validated translation
      // Files are named by book name (e.g., Genesis.json)
      // Using process.env.PUBLIC_URL to ensure correct path in all environments
      const url = localBibleBookUrl(activeTranslation,book.name);
      console.log('Fetching:', url);

      const response = await fetch(url);
      console.log('Response status:', response.status, response.statusText);

      if (response.ok) {
        const contentType = response.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
          throw new Error(`Expected JSON but got ${contentType}. File may not exist at ${url}`);
        }

        const data = await response.json();
        console.log('Loaded book data:', data.book, 'Chapters:', Object.keys(data.chapters).length);

        // Structure: { "book": "Genesis", "chapters": { "1": { "1": "verse text", "2": "verse text" } } }
        const chapterData = data.chapters[chapter.toString()];
        if (chapterData) {
          // Convert object to array format and remove paragraph markers
          const verses = Object.entries(chapterData).map(([verseNum, text]) => {
            // Remove paragraph marker at the beginning
            let cleanedText = text.replace(/^¶\s*/, '');

            // Apply simplified mode if enabled
            if (userData?.simplifiedMode) {
              cleanedText = simplifyText(cleanedText, activeTranslation);
            }

            return {
              verse: parseInt(verseNum),
              text: cleanedText
            };
          });
          console.log(`Loaded ${verses.length} verses for chapter ${chapter}`);
          update(verses);
        } else {
          console.error(`Chapter ${chapter} not found in ${book.name}`);
          update([
            { verse: 1, text: `Chapter ${chapter} not found in ${book.name}. Available chapters: ${Object.keys(data.chapters).join(', ')}` }
          ]);
        }
      } else {
        console.error('Failed to fetch:', response.status, response.statusText);
        update([
          { verse: 1, text: `${book.name} not found in ${activeTranslation}. Status: ${response.status}` }
        ]);
      }
    } catch (error) {
      console.error('Error loading chapter:', error);
      if(requestId===primaryRequest.current){setChapterError(error.message||'Unable to load chapter.');update([]);}
    }
    finish();
  };

  const loadSecondaryChapter = async (book, chapter, translation) => {
    const requestId=++secondaryRequest.current;
    const update=verses=>{if(requestId===secondaryRequest.current)setSecondaryChapterContent(verses);};
    const finish=()=>{if(requestId===secondaryRequest.current)setLoadingSecondary(false);};
    setSecondaryError('');setSecondaryChapterContent([]);
    setLoadingSecondary(true);
    try {
      if (translation === ESV_TRANSLATION) {
        const esvVerses = await getEsvChapter(book.name, chapter);
        update(esvVerses);
        finish();
        return;
      }

      if (translation === 'KJV_STRONGS') {
        const verses = await getKjvStrongsChapter(book.name, chapter);
        if (verses && verses.length > 0) {
          update(verses);
        } else {
          update([
            { verse: 1, text: `No Strong's data for ${book.name} ${chapter}` }
          ]);
        }
        finish();
        return;
      }
      const url = localBibleBookUrl(translation,book.name);
      console.log('Fetching secondary translation:', url);

      const response = await fetch(url);

      if (response.ok) {
        const contentType = response.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
          throw new Error(`Expected JSON but got ${contentType}. File may not exist at ${url}`);
        }

        const data = await response.json();
        const chapterData = data.chapters[chapter.toString()];

        if (chapterData) {
          const verses = Object.entries(chapterData).map(([verseNum, text]) => {
            // Remove paragraph marker at the beginning
            let cleanedText = text.replace(/^¶\s*/, '');

            // Apply simplified mode if enabled
            if (userData?.simplifiedMode) {
              cleanedText = simplifyText(cleanedText, translation);
            }

            return {
              verse: parseInt(verseNum),
              text: cleanedText
            };
          });
          update(verses);
        } else {
          console.error(`Chapter ${chapter} not found in ${book.name} (${translation})`);
          update([
            { verse: 1, text: `Chapter ${chapter} not found in ${book.name}` }
          ]);
        }
      } else {
        console.error('Failed to fetch secondary translation:', response.status, response.statusText);
        update([
          { verse: 1, text: `${book.name} not found in ${translation}. Status: ${response.status}` }
        ]);
      }
    } catch (error) {
      console.error('Error loading secondary chapter:', error);
      if(requestId===secondaryRequest.current){setSecondaryError(error.message||'Unable to load chapter.');update([]);}
    }
    finish();
  };

  const handleBookSelect = (book) => {
    setSelectedBook(book);
    setSelectedChapter(1);
    setBookInput(book.name);
    setShowSuggestions(false);
    loadChapter(book, 1);
    if (parallelMode) {
      loadSecondaryChapter(book, 1, secondaryTranslation);
    }
  };

  const handleChapterChange = (newChapter) => {
    if (selectedBook && newChapter >= 1 && newChapter <= selectedBook.chapters) {
      setSelectedChapter(newChapter);
      loadChapter(selectedBook, newChapter);
      if (parallelMode) {
        loadSecondaryChapter(selectedBook, newChapter, secondaryTranslation);
      }
    }
  };

  const navigateQuickReference = (reference) => {
    const parsed = parseBibleReference(reference, bibleBooks);
    if (!parsed) return false;
    const { book, chapter: chapterNum, verse: verseNum, endVerse } = parsed;
    setQuickReference('');
    setSelectedBook(book);
    setBookInput(book.name);
    setSelectedChapter(chapterNum);
    setStartVerse(verseNum ? String(verseNum) : '');
    setEndVerse(endVerse ? String(endVerse) : '');
    loadChapter(book, chapterNum);
    if (parallelMode) {
      loadSecondaryChapter(book, chapterNum, secondaryTranslation);
    }
    setSearchMode(false);
    return true;
  };

  const handleQuickReferenceGo = () => {
    if (!navigateQuickReference(quickReference)) setVoiceStatus('Enter a valid reference, such as John 3:16.');
    else setVoiceStatus('');
  };

  const startVoiceLookup = () => {
    if (recognitionRef.current) {
      clearTimeout(voiceTimerRef.current);
      try { recognitionRef.current.stop(); } catch (_) {}
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceStatus('Voice lookup is unavailable in this browser. You can still use your keyboard microphone or type a reference.');
      return;
    }
    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 3;
    let pending = null;
    let completed = false;
    let heard = false;

    const isCurrent = () => recognitionRef.current === recognition;
    const clearPendingTimer = () => {
      clearTimeout(voiceTimerRef.current);
      voiceTimerRef.current = null;
    };
    const openReference = (reference) => {
      if (!isCurrent() || completed || !reference) return false;
      if (!navigateQuickReference(reference)) return false;
      completed = true;
      clearPendingTimer();
      recognitionRef.current = null;
      setVoiceListening(false);
      setVoiceStatus('Opened ' + reference + '.');
      // Abort after navigation so late browser events cannot reopen a different verse.
      try { recognition.abort(); } catch (_) {}
      return true;
    };

    setVoiceListening(true);
    setVoiceStatus('Starting microphone…');
    const markListening = () => {
      if (isCurrent() && !heard) setVoiceStatus('Listening… Say a book, chapter and verse.');
    };
    recognition.onstart = recognition.onaudiostart = markListening;
    recognition.onresult = (event) => {
      if (!isCurrent() || completed) return;
      clearPendingTimer();
      const results = Array.from(event.results || []);
      const result = results[results.length - 1];
      if (!result) return;
      heard = true;
      // Most engines replace interim hypotheses rather than appending them.
      const prefix = results.slice(0, -1).map(item => item[0]?.transcript || '').join(' ');
      const alternatives = Array.from(result).map(item =>
        normalizeSpokenReference((prefix + ' ' + item.transcript).trim())
      );
      const primary = alternatives[0] || '';
      const allFinal = results.every(item => item.isFinal);
      const match = allFinal
        ? alternatives.find(reference => parseBibleReference(reference, bibleBooks))
        : (parseBibleReference(primary, bibleBooks) ? primary : null);
      pending = match || null;
      setQuickReference(primary);
      if (allFinal && match && openReference(match)) return;
      if (allFinal) {
        setVoiceStatus('Reference not recognized. Edit the text or tap the microphone to try again.');
        return;
      }
      setVoiceStatus('Listening… ' + primary);
      // A chapter alone may be the beginning of a verse request. Only fast-track
      // a complete verse/range after a short quiet interval to allow corrections.
      const parsed = match && parseBibleReference(match, bibleBooks);
      if (parsed && parsed.verse !== null) {
        voiceTimerRef.current = setTimeout(() => {
          if (pending === match) openReference(match);
        }, 500);
      }
    };
    recognition.onerror = (event) => {
      if (!isCurrent() || completed) return;
      clearPendingTimer();
      pending = null;
      recognitionRef.current = null;
      setVoiceListening(false);
      setVoiceStatus(event.error === 'not-allowed' || event.error === 'service-not-allowed'
        ? 'Microphone access is blocked. Allow speech recognition in your browser settings or type your reference.'
        : event.error === 'network'
          ? 'Speech recognition network unavailable. Try again or type your reference.'
          : 'Voice lookup could not hear a reference. Try again or type it.');
    };
    recognition.onend = () => {
      if (!isCurrent() || completed) return;
      clearPendingTimer();
      if (pending && openReference(pending)) return;
      recognitionRef.current = null;
      setVoiceListening(false);
      setVoiceStatus(previous => previous.startsWith('Listening') || previous.startsWith('Starting')
        ? (heard ? 'Reference not recognized. Edit the text or try again.' : 'No reference heard. Tap the microphone to try again.')
        : previous);
    };
    // Start inside the original tap, without awaiting permission checks or network calls.
    try { recognition.start(); }
    catch (_) {
      clearPendingTimer();
      recognitionRef.current = null;
      setVoiceListening(false);
      setVoiceStatus('Voice lookup could not start. Try typing your reference.');
    }
  };

  const performSearch = async (query) => {
    if (!query.trim()) return;

    const requestId=++searchRequest.current;
    setSearching(true);setSearchError('');setSearchResults([]);
    if(activeTranslation===ESV_TRANSLATION){
      try{
        const data=await searchEsv(query);
        const results=(data.results||[]).map(row=>{const parsed=parseBibleReference(row.reference,bibleBooks);return parsed?.verse&&row.content?{book:parsed.book.name,chapter:parsed.chapter,verse:parsed.verse,text:row.content,bookData:parsed.book}:null;}).filter(Boolean);
        if(requestId===searchRequest.current)setSearchResults(results);
      }catch(error){if(requestId===searchRequest.current)setSearchError(error.message||'ESV search unavailable.');}
      finally{if(requestId===searchRequest.current)setSearching(false);}
      return;
    }

    const results = [];
    const searchTerms = query.toLowerCase().split(' ').filter(term => term.length > 2);

    try {
      for (const book of bibleBooks) {
        if (activeTranslation === 'KJV_STRONGS') {
          for (let ch = 1; ch <= book.chapters; ch++) {
            const verses = await getKjvStrongsChapter(book.name, ch);
            if (!verses || verses.length === 0) continue;

            verses.forEach(v => {
              const cleanedText = (v.text || '').toLowerCase();
              if (searchTerms.every(term => cleanedText.includes(term))) {
                results.push({
                  book: book.name,
                  chapter: ch,
                  verse: v.verse,
                  text: v.text,
                  bookData: book
                });
              }
            });
          }
          continue;
        }
        const url = localBibleBookUrl(activeTranslation,book.name);

        try {
          const response = await fetch(url);
          if (response.ok) {
            const data = await response.json();

            for (const [chapterNum, verses] of Object.entries(data.chapters)) {
              for (const [verseNum, verseText] of Object.entries(verses)) {
                const cleanedText = verseText.replace(/^¶\s*/, '').toLowerCase();

                if (searchTerms.every(term => cleanedText.includes(term))) {
                  results.push({
                    book: book.name,
                    chapter: parseInt(chapterNum),
                    verse: parseInt(verseNum),
                    text: verseText.replace(/^¶\s*/, ''),
                    bookData: book
                  });
                }
              }
            }
          }
        } catch (error) {
          console.error(`Error searching ${book.name}:`, error);
        }
      }

      setSearchResults(results.slice(0, 100));
    } catch (error) {
      console.error('Search error:', error);
    }
    setSearching(false);
  };

  const handleSearch = () => {
    performSearch(searchQuery);
  };

  const handleTopicSearch = (topic) => {
    setSelectedTopic(topic);
    const keywords = topicKeywords[topic];
    if (keywords && keywords.length > 0) {
      setSearchQuery(keywords[0]);
      performSearch(keywords.join(' OR '));
    }
  };

  const navigateToVerse = (result) => {
    setSelectedBook(result.bookData);
    setSelectedChapter(result.chapter);
    setBookInput(result.book);
    setSearchMode(false);
    setSearchResults([]);
    loadChapter(result.bookData, result.chapter);
    if (parallelMode) {
      loadSecondaryChapter(result.bookData, result.chapter, secondaryTranslation);
    }
  };

  const toggleSearchMode = () => {
    setSearchMode(!searchMode);
    if (!searchMode) {
      setSearchQuery('');
      setSearchResults([]);
      setSelectedTopic('');
    }
  };

  const toggleParallelMode = () => {
    const newParallelMode = !parallelMode;
    setParallelMode(newParallelMode);

    // Load secondary translation if turning on parallel mode and a book is selected
    if (newParallelMode && selectedBook) {
      loadSecondaryChapter(selectedBook, selectedChapter, secondaryTranslation);
    }
  };

  const handleSecondaryTranslationChange = (translation) => {
    if (translation === 'KJV_STRONGS' && !userData?.unlockables?.kjvStrongs) {
      alert("Unlock KJV w/ Strong's before using it as a parallel translation.");
      return;
    }
    setSecondaryTranslation(translation);

    // Reload secondary chapter with new translation if in parallel mode
    if (parallelMode && selectedBook) {
      loadSecondaryChapter(selectedBook, selectedChapter, translation);
    }
  };

  const openStudyDraft=()=>{
    const nums=chapterContent.map(v=>Number(v.verse)).filter(n=>Number.isInteger(n)&&n>0);
    if(!selectedBook||!nums.length||loading||chapterError||activeTranslation==='KJV_STRONGS')return;
    const first=Math.min(...nums),last=Math.max(...nums);
    const from=Number(startVerse)||first,to=Number(endVerse)|| (startVerse?from:last);
    setStudyDraft({book:selectedBook.name,chapter:selectedChapter,translation:activeTranslation,verses:chapterContent,start:from,end:to,first,last,name:''});
    setStudyError('');
  };
  const saveStudyDraft=()=>{
    if(!studyDraft||!onUpdateUserData||!userData)return;
    const passage=makeStudyPassage(studyDraft);
    if(!passage){setStudyError('Choose a complete, valid verse range. Missing or unavailable verses cannot be saved.');return;}
    const existing=userData.personalStudyPassages||[];
    if(existing.some(p=>passageKey(p)===passageKey(passage))){setStudyError('This passage and translation are already saved.');return;}
    onUpdateUserData({...userData,personalStudyPassages:[...existing,passage]});
    setStudyDraft(null);
    onOpenStudyBank?.();
  };

  const showAddVerseModal = (verse) => {
    setPendingVerse(verse);
    setShowAddVerseConfirmation(true);
  };

  const confirmAddVerse = () => {
    if (!pendingVerse || !userData || !onUpdateUserData) return;

    if (activeTranslation === 'KJV_STRONGS') {
      window.alert('KJV w/ Strong\'s cannot be saved to the Personal Verse Bank. Please switch to KJV (or another translation) before adding.');
      setShowAddVerseConfirmation(false);
      setPendingVerse(null);
      return;
    }

    const verseReference = `${selectedBook.name} ${selectedChapter}:${pendingVerse.verse}`;
    const personalVerse = {
      reference: verseReference,
      text: pendingVerse.text,
      book: selectedBook.name,
      chapter: selectedChapter,
      verse: pendingVerse.verse,
      translation: activeTranslation,
      dateAdded: new Date().toISOString()
    };

    // Initialize personalMemoryVerses if it doesn't exist
    const currentVerses = userData.personalMemoryVerses || [];

    // Add the verse
    const updatedVerses = [...currentVerses, personalVerse];
    onUpdateUserData({
      ...userData,
      personalMemoryVerses: updatedVerses
    });

    // Close modal and reset
    setShowAddVerseConfirmation(false);
    setPendingVerse(null);
  };

  const cancelAddVerse = () => {
    setShowAddVerseConfirmation(false);
    setPendingVerse(null);
  };

  const isVerseInBank = (verse) => {
    if (!userData || !userData.personalMemoryVerses) return false;

    return userData.personalMemoryVerses.some(v =>
      v.book === selectedBook.name &&
      v.chapter === selectedChapter &&
      v.verse === verse.verse &&
      v.translation === activeTranslation
    );
  };

  // State for collapsible advanced features
  const [showAdvancedFeatures, setShowAdvancedFeatures] = useState(false);

  return (
    <div className="w-full">
      {/* Clean Header - YouVersion Style */}
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <BookOpen size={20} className="text-amber-400 flex-shrink-0" />
          <span className="text-white font-semibold text-base truncate">
            {selectedBook ? `${selectedBook.name} ${selectedChapter}` : 'Bible Reader'}
          </span>
          <span className="text-slate-400 text-sm flex-shrink-0">{activeTranslation}</span>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={toggleParallelMode}
            className={`p-2 rounded-lg transition-all ${
              parallelMode
                ? 'bg-emerald-500/20 text-emerald-400'
                : 'text-slate-400 hover:text-white hover:bg-slate-700'
            }`}
            title="Parallel View"
          >
            <Columns size={20} />
          </button>
          <button
            onClick={toggleSearchMode}
            className={`p-2 rounded-lg transition-all ${
              searchMode
                ? 'bg-amber-500/20 text-amber-400'
                : 'text-slate-400 hover:text-white hover:bg-slate-700'
            }`}
            title="Search Bible"
          >
            <Search size={20} />
          </button>
        </div>
      </div>

      {(activeTranslation===ESV_TRANSLATION||(parallelMode&&secondaryTranslation===ESV_TRANSLATION))&&<p className="text-xs text-slate-400 mb-2">Scripture from the ESV® Bible, © 2001 by Crossway. All rights reserved. <a href="https://www.esv.org/" target="_blank" rel="noreferrer" className="underline">ESV.org</a></p>}
      {/* Quick reference jump */}
      <div className="mb-3 flex items-center gap-2">
        <input
          type="text"
          value={quickReference}
          onChange={(e) => setQuickReference(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') handleQuickReferenceGo(); }}
          placeholder="Jump to reference (e.g., John 3:16)"
          className="flex-1 min-w-0 px-3 py-2 bg-slate-700 text-white border border-slate-600 rounded-lg focus:border-emerald-500 focus:outline-none text-sm"
        />
        <button type="button" onClick={startVoiceLookup} aria-label={voiceListening ? 'Stop voice lookup' : 'Speak Bible reference'} aria-pressed={voiceListening} title="Speak Bible reference" className={`shrink-0 min-w-[44px] min-h-[44px] rounded-lg flex items-center justify-center border ${voiceListening ? 'bg-red-700 border-red-400 text-white animate-pulse' : 'bg-slate-700 border-amber-500/60 text-amber-300 hover:bg-slate-600'}`}>
          {voiceListening ? <MicOff size={20}/> : <Mic size={20}/>}
        </button>
        <button
          onClick={handleQuickReferenceGo}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg transition-all text-sm"
        >
          Go
        </button>
      </div>

      {voiceStatus && <p role="status" aria-live="polite" className="text-xs text-amber-300 mb-3">{voiceStatus}</p>}

      {/* Collapsible Advanced Features */}
      <div className="mb-3">
        <button
          onClick={() => setShowAdvancedFeatures(!showAdvancedFeatures)}
          className="w-full text-left px-3 py-2 bg-slate-800/50 hover:bg-slate-700/50 rounded-lg border border-slate-600 transition-all flex items-center justify-between text-sm"
        >
          <span className="text-slate-300">Advanced Features</span>
          <ChevronRight
            size={16}
            className={`text-slate-400 transition-transform ${showAdvancedFeatures ? 'rotate-90' : ''}`}
          />
        </button>

        {showAdvancedFeatures && (
          <div className="mt-2 p-3 bg-slate-800/30 rounded-lg border border-slate-600 space-y-3">
            {/* Parallel Translation Selector */}
            {parallelMode && !searchMode && (
              <div>
                <label className="block text-slate-300 text-xs font-semibold mb-1">
                  Translation
                </label>
                <select value={secondaryTranslation} onChange={e=>handleSecondaryTranslationChange(e.target.value)} className="w-full px-3 py-2 bg-slate-700 text-slate-200 border border-slate-600 rounded-lg text-sm">{['ESV','KJV','ASV','WEB','YLT'].map(t=><option key={t} value={t}>{t}</option>)}</select>
              </div>
            )}

            {/* Verse Range Filter */}
            {selectedBook && chapterContent.length > 0 && (
              <div>
                <label className="block text-slate-300 text-xs font-semibold mb-1">
                  Verse Range Filter
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    max={chapterContent.length}
                    value={startVerse}
                    onChange={(e) => setStartVerse(e.target.value)}
                    placeholder="From"
                    className="w-20 px-2 py-1 bg-slate-700 text-white border border-slate-600 rounded text-center text-sm"
                  />
                  <span className="text-slate-400 text-xs">to</span>
                  <input
                    type="number"
                    min={startVerse || "1"}
                    max={chapterContent.length}
                    value={endVerse}
                    onChange={(e) => setEndVerse(e.target.value)}
                    placeholder="To"
                    className="w-20 px-2 py-1 bg-slate-700 text-white border border-slate-600 rounded text-center text-sm"
                  />
                  {(startVerse || endVerse) && (
                    <button
                      onClick={() => {
                        setStartVerse('');
                        setEndVerse('');
                      }}
                      className="px-2 py-1 bg-slate-600 hover:bg-slate-700 text-white rounded text-xs"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <div className="mt-1 text-slate-400 text-xs">
                  Showing {filteredVerses.length} of {chapterContent.length} verses
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Search Interface */}
      {searchMode ? (
        <div className="space-y-4">
          {/* Keyword Search */}
          <div>
            <label className="block text-slate-300 text-sm font-semibold mb-2">
              Search by Keyword
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Enter keywords (e.g., faith love hope)..."
                className="flex-1 px-4 py-3 rounded-lg bg-slate-800 text-white border border-slate-600 focus:border-amber-500 focus:outline-none"
              />
              <button
                onClick={handleSearch}
                disabled={searching || !searchQuery.trim()}
                className="px-6 py-3 bg-amber-500 text-slate-900 rounded-lg hover:bg-amber-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
              >
                {searching ? 'Searching...' : 'Search'}
              </button>
            </div>
          </div>

          {/* Topic Search */}
          <div>
            <label className="block text-slate-300 text-sm font-semibold mb-2">
              Or Search by Topic
            </label>
            <div className="grid grid-cols-3 gap-2">
              {Object.keys(topicKeywords).map((topic) => (
                <button
                  key={topic}
                  onClick={() => handleTopicSearch(topic)}
                  className={`px-3 py-2 rounded-lg text-sm transition-all ${
                    selectedTopic === topic
                      ? 'bg-emerald-500 text-white'
                      : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>

          {/* Search Results */}
          {searching ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-400 mx-auto mb-4"></div>
              <p className="text-slate-400">Searching entire Bible...</p>
            </div>
          ) : searchError ? (<div role="alert" className="p-4 rounded-lg bg-slate-800 text-amber-300">{searchError}</div>) : searchResults.length > 0 ? (
            <div className="bg-slate-800/50 rounded-lg p-4 max-h-96 overflow-y-auto">
              <h3 className="text-lg font-bold text-amber-400 mb-4 sticky top-0 bg-slate-800 pb-2 border-b border-slate-700 z-10">
                Found {searchResults.length} verses {searchResults.length === 100 && '(showing first 100)'}
              </h3>
              <div className="space-y-3">
                {searchResults.map((result, index) => (
                  <div
                    key={index}
                    onClick={() => navigateToVerse(result)}
                    className="p-3 bg-slate-700/50 rounded-lg hover:bg-slate-600/50 cursor-pointer transition-all"
                  >
                    <div className="flex items-baseline gap-2 mb-1">
                      <span className="text-amber-400 font-bold text-sm">
                        {result.book} {result.chapter}:{result.verse}
                      </span>
                    </div>
                    <p className="text-slate-200 text-sm leading-relaxed">
                      {result.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : searchQuery && !searching ? (
            <div className="text-center py-12 text-slate-400">
              <Search size={48} className="mx-auto mb-3 opacity-50" />
              <p>No results found. Try different keywords.</p>
            </div>
          ) : null}
        </div>
      ) : (
        <>
          {/* Compact Book Selection */}
          <div className="mb-3">
            <div className="relative">
              <input
                type="text"
                value={bookInput}
                onChange={(e) => setBookInput(e.target.value)}
                onFocus={() => bookInput && setShowSuggestions(true)}
                placeholder="Select a book..."
                className="w-full px-3 py-2 rounded-lg bg-slate-700 text-white border border-slate-600 focus:border-emerald-500 focus:outline-none text-sm"
              />

              {/* Book Suggestions Dropdown */}
              {showSuggestions && filteredBooks.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-slate-800 border border-slate-600 rounded-lg shadow-xl max-h-60 overflow-y-auto">
                  {filteredBooks.map((book) => (
                    <button
                      key={book.abbr}
                      onClick={() => handleBookSelect(book)}
                      className="w-full text-left px-3 py-2 hover:bg-slate-700 transition-all border-b border-slate-700 last:border-0 text-sm"
                    >
                      <span className="text-white font-semibold">{book.name}</span>
                      <span className="text-slate-400 text-xs ml-2">({book.chapters} chapters)</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Compact Chapter Navigation */}
          {selectedBook && (
            <div className="flex items-center gap-2 mb-3">
              <button
                onClick={() => handleChapterChange(selectedChapter - 1)}
                disabled={selectedChapter === 1}
                className="p-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                aria-label="Previous chapter"
              >
                <ChevronLeft size={18} />
              </button>

              <select
                value={selectedChapter}
                onChange={(e) => handleChapterChange(parseInt(e.target.value))}
                className="flex-1 px-3 py-2 bg-slate-700 text-white border border-slate-600 rounded-lg focus:border-amber-500 focus:outline-none text-sm"
              >
                {Array.from({ length: selectedBook.chapters }, (_, i) => i + 1).map(ch => (
                  <option key={ch} value={ch}>
                    {selectedBook.name} {ch}
                  </option>
                ))}
              </select>

              <button
                onClick={() => handleChapterChange(selectedChapter + 1)}
                disabled={selectedChapter === selectedBook.chapters}
                className="p-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                aria-label="Next chapter"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          )}

          {selectedBook&&!loading&&!chapterError&&chapterContent.length>0&&activeTranslation!=='KJV_STRONGS'&&onUpdateUserData&&<button type="button" onClick={openStudyDraft} className="w-full mb-3 rounded-lg bg-cyan-900/60 border border-cyan-700 text-cyan-100 font-semibold p-3 flex items-center justify-center gap-2"><BookOpen size={18}/> Save passage or chapter for study</button>}
          {/* Chapter Content */}
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-400 mx-auto mb-4"></div>
              <p className="text-slate-400">Loading chapter...</p>
            </div>
          ) : chapterError ? (<div role="alert" className="p-4 rounded-lg bg-slate-800 space-y-3"><p className="text-amber-300">{chapterError}</p><button className="bg-emerald-600 rounded-lg px-4 py-2 text-white" onClick={()=>loadChapter(selectedBook,selectedChapter)}>Retry chapter</button>{activeTranslation===ESV_TRANSLATION&&<a className="block text-sm text-sky-300 underline" href={'https://www.esv.org/'+encodeURIComponent(selectedBook.name+' '+selectedChapter)+'/'} target="_blank" rel="noreferrer">Read this passage on ESV.org</a>}</div>) : selectedBook && chapterContent.length > 0 ? (
            <div ref={contentRef} className="relative max-h-[70vh] overflow-y-auto overflow-x-hidden">
              {/* Removed sticky header - book/chapter shown in top navigation */}

              {parallelMode ? (
                // Parallel View Layout
                <div className="space-y-6 px-1">
                  {loadingSecondary ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-400 mx-auto mb-2"></div>
                      <p className="text-slate-400 text-sm">Loading secondary translation...</p>
                    </div>
                  ) : secondaryError ? (<div role="alert" className="p-3 text-amber-300">{secondaryError}<button className="ml-2 underline" onClick={()=>loadSecondaryChapter(selectedBook,selectedChapter,secondaryTranslation)}>Retry</button></div>) : (
                    filteredVerses.map((verse, index) => {
                      const secondaryVerse = secondaryChapterContent.find(v => v.verse === verse.verse);
                      const inBank = isVerseInBank(verse);

                      return (
                        <div
                          key={index}
                          className="group grid grid-cols-1 md:grid-cols-2 gap-4 pb-4 border-b border-slate-700/50 last:border-0"
                          onDoubleClick={() => {
                            if (!inBank && activeTranslation !== 'KJV_STRONGS') {
                              showAddVerseModal(verse);
                            }
                          }}
                        >
                          {/* Primary Translation */}
                          <div className="flex gap-2">
                            <span className="text-slate-400 font-semibold text-sm mt-1 flex-shrink-0">
                              {verse.verse}
                            </span>
                            <div className="text-slate-100 leading-relaxed text-base flex-1">
                              {activeTranslation === 'KJV_STRONGS' && verse.tokens
                                ? renderStrongsTokens(verse.tokens)
                                : verse.text}
                            </div>
                          </div>

                          {/* Secondary Translation */}
                          <div className="flex gap-2 md:border-l md:border-slate-600 md:pl-4">
                            <span className="text-slate-400 font-semibold text-sm mt-1 flex-shrink-0 md:hidden">
                              {verse.verse}
                            </span>
                            <div className="text-slate-300 leading-relaxed text-base flex-1">
                              {secondaryTranslation === 'KJV_STRONGS' && secondaryVerse?.tokens
                                ? renderStrongsTokens(secondaryVerse.tokens)
                                : (secondaryVerse ? secondaryVerse.text : '...')}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              ) : (
                // Single View Layout - Full Width YouVersion Style
                <div className="space-y-5 px-2">
                  {filteredVerses.map((verse, index) => {
                    const inBank = isVerseInBank(verse);

                    return (
                      <div
                        key={index}
                        className="group relative"
                        onDoubleClick={() => {
                          if (!inBank && activeTranslation !== 'KJV_STRONGS') {
                            showAddVerseModal(verse);
                          }
                        }}
                      >
                        <div className="flex gap-3 items-start">
                          <span className="text-slate-400 font-semibold text-sm mt-1 flex-shrink-0">
                            {verse.verse}
                          </span>
                          <p className="text-slate-100 leading-relaxed text-base flex-1">
                            {activeTranslation === 'KJV_STRONGS' && verse.tokens
                              ? renderStrongsTokens(verse.tokens)
                              : verse.text}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400">
              <div className="text-6xl mb-3">📖</div>
              <p>Type a book name above to start reading</p>
            </div>
          )}
        </>
      )}
      {strongsPopover && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto" onClick={() => setStrongsPopover(null)}>
          <div className="bg-slate-800 border border-emerald-500/50 rounded-xl p-4 max-w-lg w-full max-h-[80vh] overflow-y-auto shadow-2xl my-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-2">
              <div className="text-amber-400 font-bold text-lg">{strongsPopover.code}</div>
              <button onClick={() => setStrongsPopover(null)} className="text-slate-300 hover:text-white transition-colors">
                <X size={18} />
              </button>
            </div>
            {strongsPopover.lemma && <div dir="auto" className="text-3xl font-serif text-white mb-2">{strongsPopover.lemma}</div>}
            {strongsPopover.pronunciation && <div className="text-xs text-slate-400 mb-1">Dictionary pronunciation: {strongsPopover.pronunciation}</div>}
            {strongsPopover.translit && <div className="text-slate-200 text-sm mb-1">Translit: {strongsPopover.translit}</div>}
            <div className="text-slate-100 text-base mb-2">{strongsPopover.def}</div>
            <p className="text-xs text-slate-400 mb-3">Dictionary gloss, not contextual parsing. Strong’s numbers alone do not identify an inflected form.</p>
            {strongsPopover.lemma && strongsPopover.def !== 'Definition not available' && <button className="w-full rounded-lg bg-emerald-600 text-white font-bold p-3 mb-2" onClick={()=>{const ok=saveVocabulary(userId,{...strongsPopover,definition:strongsPopover.def});setVocabularyStatus(ok?'Saved to language practice':'Could not save this word');}}>{readVocabulary(userId).some(x=>x.code===strongsPopover.code)?'Saved · update vocabulary card':'Add to language vocabulary'}</button>}
            {vocabularyStatus&&<p role="status" className="text-sm text-emerald-300 mb-2">{vocabularyStatus}</p>}
            {strongsPopover.usage && (
              <div className="text-slate-300 text-sm">
                <span className="font-semibold text-emerald-300">Usage: </span>
                {strongsPopover.usage}
              </div>
            )}
          </div>
        </div>
      )}
      {studyDraft&&<div role="dialog" aria-modal="true" aria-label="Save study passage" className="fixed inset-0 z-[10020] bg-black/80 p-4 flex items-center justify-center"><div className="bg-slate-800 border border-cyan-700 rounded-xl p-4 w-full max-w-md max-h-[85vh] overflow-y-auto space-y-3">
        <h2 className="font-bold text-xl text-white">Save study passage</h2><p className="text-sm text-cyan-200">{studyDraft.book} {studyDraft.chapter} · {studyDraft.translation}</p>
        <button type="button" className="p-3 rounded bg-slate-700 w-full text-white" onClick={()=>setStudyDraft(d=>({...d,start:d.first,end:d.last}))}>Select entire chapter</button>
        <div className="grid grid-cols-2 gap-2">{[['start','First verse'],['end','Last verse']].map(([k,label])=><label key={k} className="text-sm text-slate-200">{label}<input type="number" min={studyDraft.first} max={studyDraft.last} value={studyDraft[k]} onChange={e=>setStudyDraft(d=>({...d,[k]:e.target.value}))} className="block w-full bg-slate-900 rounded p-3 text-white"/></label>)}</div>
        <label className="block text-sm text-slate-200">Custom name (optional)<input maxLength={80} value={studyDraft.name} onChange={e=>setStudyDraft(d=>({...d,name:e.target.value}))} placeholder="e.g. The Good Shepherd" className="block w-full bg-slate-900 rounded p-3 text-white"/></label>
        {studyError&&<p role="alert" className="text-amber-300 text-sm">{studyError}</p>}
        <div className="flex gap-2"><button type="button" onClick={()=>setStudyDraft(null)} className="flex-1 p-3 bg-slate-700 rounded text-white">Cancel</button><button type="button" onClick={saveStudyDraft} className="flex-1 p-3 bg-cyan-700 rounded text-white font-bold">Save & study</button></div>
      </div></div>}
      {showAddVerseConfirmation && pendingVerse && (
        <AddVerseConfirmation
          verse={{
            ...pendingVerse,
            book: selectedBook.name,
            chapter: selectedChapter
          }}
          onConfirm={confirmAddVerse}
          onCancel={cancelAddVerse}
        />
      )}
    </div>
  );
};

export default BibleReader;






