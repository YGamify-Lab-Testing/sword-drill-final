# S.H.A.R.P. 2.0 architecture audit

Audit date: 2026-11-12. Source: `YGamify-Lab-Testing/sword-drill-final`, editable main application, not the recovered `sword-drill-duplicate-test` browser snapshot. No AGENTS.md was found in the applicable repository tree.

## Runtime and integration

React 19.2, Create React App/react-scripts 5, JavaScript/JSX, Tailwind 3, Lucide icons. Existing Jest/Testing Library via react-scripts. No TypeScript configuration at baseline. `App.js` controls navigation through `currentView`, not React Router. Its `sharp-assistant` view mounts `components/SharpAssistant.jsx`; `bible-reader`, `personal-verse-bank`, `greek-lexicon`, `hebrew-lexicon`, `tutorial`, and course screens are real integration points. `referenceNavigation.js` uses `pendingBibleReference` and returns home; App consumes that reference and opens its existing Bible reader. Reader supports initialReference and parallel translation controls.

The existing assistant contains a very large mixed presentation/answering implementation. It imports `answerWithSharpBrain`, Supabase conversation persistence and an HTML formatter. `sharpBrain` calls the old pipeline and `sharpKnowledgeBase`. The knowledge service can send queries to Supabase and optional configured embedding/rerank endpoints. The old localBibleProvider calls ESV API helpers before local files, regardless of its name. These imports are unsuitable for a strict local-only assistant. Preserve unrelated services for existing features; replace only the SHARP integration path with bounded, typed local modules and React text rendering.

## Authentication and privacy

Firebase Auth and Firestore are initialized in `services/firebase.js`. `dbService` accesses `users` and `userProgress`. App passes the current user ID and progress into SHARP. Existing assistant hydrates and saves conversation messages through Supabase. New SHARP sessions must not call these functions, index user progress/notes, or persist private questions. Reset the worker and conversation on identity changes. Public indexes can be shared by translation/version; conversation state cannot.

## Scripture and offline data

`public/bibles/{kjv,asv,web,ylt}.json` are existing complete translation download files. `offlineBibleService.js` stores them in IndexedDB database `SwordDrillBible`, store `translations`, with `{id,data,downloadedAt,...}` records. Reuse these files and storage, not new copies of Bible text. Public chapter files under `public/bible/<translation>/` support the reader. Inspect actual JSON at integration time: the README's example is not sufficient schema validation.

Offline download metadata identifies KJV, ASV, WEB and YLT; WEB is explicitly described as public domain. Existing files do not by themselves supply a complete territorial rights audit. New SHARP restricts its translation registry to reviewed, permitted local editions and displays provenance. No ESV/NIV/NLT text is imported from archived_data or fetched through Crossway. Unsupported selected translations require explicit user choice, never silent substitution. Any pack with uncertain licensing is excluded until reviewed.

`referenceParser.js` has useful book aliases and ordinals, including Apocrypha names, but accepts unvalidated books, lacks dataset verse-boundary checks, and returns one match. The reader parser has separate boundaries. Evaluate the MIT Bible Passage Reference Parser for multi-reference extraction and validate every result against the installed dataset; avoid broad parser false positives in ordinary prose.

Apocrypha, LXX, WLC and Sinaiticus have separate public collections and unlockable components. They must not be silently incorporated into the 66-book English collection or used to bypass unlocks. A repository interface must return explicit unavailable/unauthorized diagnostics for unsupported collections until edition rights, versification and access settings are registered.

## Knowledge and language resources

Existing `thematicCrossRefs.js`, `topicalChains.js`, `gospelHarmony.js`, `passageOutlines.js`, `ntUsesOT.js`, lessons, courses and quizzes are reusable sources. Theme descriptions and authored outlines contain theological interpretation; they are not scripture quotations. `biblicalContext.js` contains traditional authorship/date assertions without per-claim provenance and is not an authority for unqualified historical facts. Topic-reference relationships can be reused as labeled editorial links with exact verse validation. Course material requires explicit provenance/review before inclusion as factual evidence; unavailable packs need working diagnostics rather than fabricated lesson answers.

`src/data/strongs-master/strongs-master` contains Open Scriptures Greek and Hebrew dictionaries. Source headers state copyright 2009/2010 Open Scriptures, CC-BY-SA, derived from Strong's public-domain dictionaries. Preserve source headers/attribution and share-alike metadata for lexical derivatives. Entries contain real lemma, transliteration, Strong's definition and KJV usage glosses. Existing lexicon UI and Greek/Hebrew concordance services can be linked without claiming modern morphology or verse-specific senses not actually supplied. OpenGNT and morphhb have separate source datasets; do not infer occurrences or morphology from an English word alone.

## PWA and tests

`index.js` explicitly unregisters service workers because the previous build had no valid worker. Translation IndexedDB storage works independently, but an offline pack is not proof that the entire application shell boots offline. Preserve this distinction and document any shell-cache limitations. No large embedding model is bundled or approved. Lexical search must work without one; optional model adapters must have explicit availability/storage diagnostics.

The baseline App.test.js is the untouched CRA “learn react link” test and does not represent current app functionality. BibleReader.test.jsx has reader-specific coverage. Add dedicated engine, privacy, UI, offline and benchmark checks; report existing unrelated test failures separately. Benchmark results must be generated from actual installed data and labeled with host/hardware limitations.

## Implementation decisions

Introduce TypeScript boundaries for adapters, records, plans, claims, response validation, conversation state, graph traversal and optional semantic providers. Use MiniSearch BM25+ with weighted fields, prefix/fuzzy search, curated query expansion and rank fusion in a worker. Keep public index persistence separate from private session state. Reuse actual route callbacks and the reader, render quotations separately from commentary, and retain SHARP's native slate/amber branding. Missing lexicon alignment, unavailable translations, unreviewed history and unsupported app actions must be visible limitations, not hidden inference fallbacks.
