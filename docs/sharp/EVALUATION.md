# Evaluation — 2026-11-12

Run `npm run sharp:typecheck`, `npm run sharp:test` and `npm run sharp:benchmark` from the repository root. The benchmark exits unsuccessfully when a recorded retrieval, intent or abstention expectation fails and writes all per-case results to `benchmark-results.json`. Do not replace measured results with hand-entered passing statistics.

## Automated engine checks

14 regression tests pass against the actual installed KJV corpus. They cover parser aliases/ranges, invalid references and text, fuzzy/synonym retrieval, multiple intents, pronouns/subject corrections/ordered references, evidence exclusion, rephrasing/depth, missing editions, real Unicode lexical entries and attribution, unsupported assertions, command authorization, network-forbidden retrieval, bounded isolated sessions, graph traversal and evidence identifiers. BibleReader suite: 11 tests pass, including a new initial-citation rendering check using the actual Exodus chapter file. That check exposed and fixed an existing bug where an initial reference selected a chapter without loading its text.

The benchmark contains 232 authored cases: 132 exact lookups across all 66 books, 50 topic/paraphrase cases, 20 ambiguity/adversarial cases, 10 app requests, 10 conversation cases and 10 language/comparison cases. Cases and reviewed summaries were developed together; this is a regression set, not an independent blind evaluation. Exact lookup cases dominate it. Wider paraphrase, neutral expert review and device testing are still needed before claiming general question-answering accuracy.

Measured desktop run: Windows x64, Node 24.20.0, AMD Ryzen 5 PRO 6650U, 12 logical cores. Concurrent build activity can affect timing. See the generated JSON for exact timestamps and values.

| Measure                                   | Observed                   | Meaning / limit                                                                                          |
| ----------------------------------------- | -------------------------- | -------------------------------------------------------------------------------------------------------- |
| Gold reference hit among first five       | 191/191                    | At least one listed gold reference retrieved; does not establish a complete answer                       |
| Gold-reference overlap precision          | 50.89%                     | Incomplete gold-set proxy; not expert-judged evidence precision                                          |
| Exact citation validation                 | 505/505                    | Displayed text, identity and edition match source data                                                   |
| Claims with valid source identifiers      | 94/94                      | Source linking, not independent semantic entailment review                                               |
| Recorded intent expectations              | 142/142                    | Single expected tag checked, not exhaustive multilabel accuracy                                          |
| Follow-up gold-reference hit              | 9/9 scored cases           | Limited conversation fixtures                                                                            |
| Expected unsupported/ambiguous abstention | 20/20                      | Tested negative cases only                                                                               |
| Non-abstention on other cases             | 100%                       | Coverage proxy, not completeness                                                                         |
| Distinct response-text ratio              | 24.14%                     | Mechanical variety is limited, particularly exact lookup introductions                                   |
| Index initialization                      | 9.43 seconds               | Desktop Node; not a mobile or cached-browser promise                                                     |
| Response p50 / p95 / maximum              | 9.96 / 275.72 / 1929.11 ms | Desktop retrieval/composition, excluding pack download                                                   |
| Sampled peak JS heap                      | 245.22 MiB                 | Whole benchmark process including two editions and both lexicons; not a mobile-worker memory measurement |

The early evaluation found wrong entity/topic prioritization, an incorrect birth follow-up, unsupported lottery search results and an app-help intent miss. Ranking now weights explicit query terms above expanded synonyms, weak anchors are excluded, subject changes/corrections are resolved, and unsupported external predictions abstain. The failures were corrected in code, not hidden by deleting cases.

## Browser verification

Chromium ran the real SharpChat component, hook, worker engine and storage modules in an isolated read-only integration harness outside the repository. The harness substituted only the worker asset URL while bundling the same source modules; account props and navigation callbacks were fixtures. It did not add an authentication bypass to the application.

Verified: explicit KJV installation into IndexedDB; 31,102-verse worker search; rendered reviewed summary and exact quotations; citation callback carrying `Exodus 3:10` and its edition; successful `Explain John 1:1` after the browser went offline; **zero requests during that offline question**; zero external requests or page errors; no horizontal overflow at 390×844. This is component-to-worker integration, not a claim that an authenticated production account flow or offline login was tested. Shell reopening, storage eviction and low-memory mobile hardware require additional platform checks.

The repeatable `npm run sharp:browser` check additionally uses the actual CRA-emitted worker and its dynamic dictionary chunks, with only the component's worker URL pointed at that build. It passed real G3056/λόγος loading, clearing memory followed by an ambiguous-pronoun clarification, citation edition callbacks, offline question privacy, and both 390×844 and 844×390 layouts. Results are recorded in `browser-results.json`. Normal account authentication and the rest of App are not replaced or bypassed in the shipped code.

Production compilation passed with legacy application warnings. Measured emitted sizes before the final reader fix: main app 8,608,126 bytes (1,825,700 gzip), SHARP worker entry 74,777 bytes (27,401 gzip), separate shared/search and dictionary chunks. The full app remains large; these are total artifact sizes, not a measured baseline-to-feature increase. Bible corpus files are explicit pack downloads, not embedded into the worker. The worker entry alone does not represent total loaded dependency/memory cost.

## Limits and release notes

No semantic model was installed, so no model storage/latency benefit is asserted. No expert review establishes exhaustive theological completeness. Opposing positions, historical scholarship, detailed morphology and course indexing remain explicit missing-data diagnostics. Existing legacy remote services remain for other app paths; the new SHARP path does not import or call them. A desktop browser viewport check is not physical-phone performance testing.

The legacy dependency installation reports 69 audit findings. This task does not force-upgrade the CRA/Firebase application stack; a separate dependency remediation review is required. The original App.test.js still contains the obsolete CRA “learn react” expectation and is not useful application coverage. Reader and new feature checks are reported separately.
