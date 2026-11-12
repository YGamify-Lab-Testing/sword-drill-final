# S.H.A.R.P. 2.0 design

The integration replaces `components/SharpAssistant.jsx` with the feature chat component. Existing authentication, progress, courses, scores, and other assistants/services remain separate. This feature never imports the legacy remote answering or conversation persistence services.

## Request path

UI → dedicated Web Worker → normalization → context resolution → multi-intent classification → query plan → exact-reference lookup or BM25+/fuzzy/synonym retrieval → sourced answer plan → citation/source validation → text composition → UI.

The worker performs full-corpus indexing and retrieval away from the main UI thread. MiniSearch supplies BM25+ lexical search. Original-token and synonym result lists use reciprocal-rank fusion, with phrase and curated-topic signals. Twenty-five small, application-authored textual summaries help common questions; answers outside these topics can still retrieve all installed verses. Search results are explicitly labeled when reviewed explanatory evidence is insufficient. This is a deterministic retrieval assistant, not an unrestricted language model. It does not synthesize arbitrary scholarly commentary.

The reference parser extracts aliases, ranges, multiple references, ordinal books and chapter requests. The repository then validates book, chapter, start/end verse, collection and edition. Exact original verse strings are retained, including punctuation and paragraph markers. Answer plans distinguish scripture, textual summaries, editorial links, lexical information and app facts. A source-link check does not prove semantic entailment; reviewed records and human evaluation remain necessary.

## Conversation and actions

Each worker owns a bounded session: 24 messages, eight active references/topics, 180 previously shown evidence identifiers, and eight recent answer fingerprints/templates. Identity changes terminate the worker. Explicit clearing and translation changes reset conversation. Questions are not stored in IndexedDB, localStorage, Supabase, Firestore, logs, or an analytics request. Public Bible data and public serialized indexes may persist across sessions. The surrounding app still uses its normal Firebase services; that does not mean the whole app is network-free.

Context resolves a single known person's pronouns, ordered passage choices and adjacent verses. Explicit subjects override previous subjects; ambiguous people prompt clarification. “Another verse” excludes shown evidence, and can honestly report exhaustion. Explanation transformations retain the validated evidence. Rephrasing varies organization, not unsupported facts. Beginner mode gives reading steps while retaining the reviewed summary; it is not automatic vocabulary-level translation.

App help uses audited records and allowlisted route IDs. Buttons invoke existing App callbacks; scripture buttons pass both the reference and edition to the reader. Saved-verse navigation requires authentication. SHARP does not mutate progress, scores, purchases or accounts, execute message instructions, or unlock restricted collections.

## Installation and offline behavior

Only an explicit user action fetches a permitted edition from the application's own `/bibles/` files. Existing `SwordDrillBible/translations` records are reused. Serialized indexes live in `SwordDrillSharpPublicIndexes/indexes`, keyed by index version, translation and corpus version. Changes to normalization/ranking or corpus content require a version bump. Storage may be evicted; errors explain missing packs rather than using a remote fallback. Language dictionaries are separate dynamically imported application assets.

Optional shell caching registers `sharp-offline-sw.js`. It caches only the same-origin public root and static JS/CSS, never private API responses. Normal authentication still applies. Installed packs work without a network in an open app; offline reopening also depends on cached shell assets and the existing authenticated session. Offline login is not added.

## Local semantic model assessment

No model or vector pack is installed or silently downloaded. `adapters/semantic.ts` exposes an unavailable implementation and diagnostic; lexical retrieval works independently. A possible future option is Transformers.js feature extraction with `Xenova/all-MiniLM-L6-v2` (Apache-2.0). Its actual quantized model/tokenizer files, compatible verse-vector index, integrity/version manifest, storage budget, explicit download consent and hardware measurements must precede enablement. WebGPU availability varies; WASM CPU support would need its own performance and memory tests. No model latency, download size or accuracy is claimed from an unperformed test. No external inference fallback is allowed.

Primary implementation references: [MiniSearch](https://lucaong.github.io/minisearch/classes/MiniSearch.MiniSearch.html), [Bible Passage Reference Parser](https://github.com/openbibleinfo/Bible-Passage-Reference-Parser), [Transformers.js pipelines](https://huggingface.co/docs/transformers.js/pipelines), [WebGPU guide](https://huggingface.co/docs/transformers.js/main/guides/webgpu), [candidate model license/card](https://huggingface.co/Xenova/all-MiniLM-L6-v2).
