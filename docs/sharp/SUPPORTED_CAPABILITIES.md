# Using S.H.A.R.P. 2.0

Open the existing S.H.A.R.P. assistant in Sword Drill. Choose KJV, ASV, WEB or YLT and explicitly install/open its local pack. Other app-wide edition preferences are not silently changed. Initial indexing can take several seconds; it runs in a worker and is cached when storage permits.

Try:

- “John chapter 3 verse 16” or “Compare John 1:1 and Genesis 1:1.”
- “Who was Moses?” followed by “Where was he born?”
- “Where does Jesus say I am the resurrection?”
- “Find a verse about being born again.”
- “Make it shorter,” “Make it easier to understand,” or “Explain again differently.”
- “Show another verse” or “Explain the second one.”
- “How do I change translations?” and use the navigation button.

Click a citation to open the existing reader in that citation's edition. Use explanation depth, copy, suggestions and clear-memory controls. Questions and conversation are session-only. Opening another edition starts a new conversation. In Knowledge packs, explicitly install a second edition before comparison; load the real Greek/Hebrew dictionaries for “G3056,” “Elohim,” or “What is the Greek word for Word?” Exact dictionary entries are separate from English verses.

The complete installed English collection is searchable. Reviewed explanatory coverage is narrower (25 topic summaries plus editorial study links). The assistant can show related search evidence without claiming to have answered every premise. It asks for clarification when references or pronouns are ambiguous, and reports unavailable evidence. The intent classifier recognizes multiple intents, but recognizing a request does not guarantee the knowledge needed to fulfill every part.

Not provided: unrestricted generated conversation; exhaustive historical scholarship; reviewed opposing positions; verse-aligned morphology; automatic Greek/Hebrew sense disambiguation; blanket course/question indexing; Apocrypha/unlockable-corpus access; local embeddings; remote inference; score/account/purchase mutations. Rephrasing preserves the same reviewed claims and changes presentation. It does not invent an alternative theological explanation. Beginner mode retains the reviewed text with reading guidance rather than promising automatic reading-level rewriting.

Installed packs work offline while the app is open. The optional shell cache helps reopening but still requires the normal cached authenticated session; it does not add offline login. Browser storage may be cleared or evicted. The public shell can be several MB and language dictionaries about 3 MB. The UI shows Bible pack sizes before download. Do not describe the entire surrounding Firebase application as offline-only.

## Developer commands

```powershell
npm install --legacy-peer-deps
npm run sharp:typecheck
npm run sharp:test
npm run sharp:benchmark
npm start
npm run build
npx playwright install chromium
npm run sharp:browser
```

The benchmark writes measured results to `docs/sharp/benchmark-results.json`. The browser check requires a finished production build and Playwright Chromium; it tests the real emitted worker with read-only account/navigation fixtures and writes `browser-results.json`. You can point `SHARP_CHROMIUM_PATH` at an existing compatible Chromium installation. These commands run from the repository root. No AI service credentials are required for SHARP.
