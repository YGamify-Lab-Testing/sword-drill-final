# SHARP 3 expansion — review and release gates

## Current status
64 editorial draft Q&A records; none are independently approved. 40 rule-based interpretive safeguards (not a general deductive proof engine). 1,000 benchmark definitions, with category-specific counts. Production deployment remains unchanged. The existing corpus and reasoning modules are not replaced.

## Fact review
Each draft must be independently checked against its full reference context and an identified edition. Correct or reject unclear questions, ambiguous answers, and source mismatches. Record the reviewer, review date, evidence locator and rationale. Count only unique approved claims; do not count paraphrases, raw verses or automated extraction as independent review. Add 436 further unique candidates at minimum. Keep pending claims out of the runtime knowledge pack until approved. Independently adjudicate benchmark gold labels, including alternate valid references and multiple correct answers. A term match is a diagnostic proxy only, not proof of answer quality.

## External sources (integration not yet performed)
- STEP Bible TAHOT and TAGNT, TEHMC and Greek morphology codes: https://github.com/STEPBible/STEPBible-Data — CC BY 4.0, preserve attribution, edition and pinned source revision; exclude AI-generated synonym descriptions.
- Open Scriptures Hebrew Bible: https://github.com/openscriptures/morphhb — verify attribution and distinguish text license from morphology annotations. Do not mix verse numbering across editions.
- Codex Sinaiticus Project: https://codexsinaiticus.org/en/project/transcription_download.aspx — transcription XML is CC BY-NC-SA 3.0; link to the manuscript, do not redistribute its transcription in this donation-enabled app without clearance. Store witness, folio/column, reading, editorial notes, lacunae, edition and provenance only when rights permit.
- Encyclopaedia Iranica, Cyrus IV: https://www.iranicaonline.org/articles/cyrus-iv/ — historical reference for Cyrus Cylinder; paraphrase narrowly and do not treat the inscription as evidence of the specific decree in Ezra without additional evidence.

## Data acceptance gates
Morphology: verify token counts, lemma, original form, morphology code, language, edition, verse mapping, source revision and license. Do not infer parsing from Strong's numbers. Manuscripts: explicit witness IDs, reading versus lacuna, corrected hands, source locator, verse alignment and license clearance. Historical records: citation, date range, uncertainty and distinction between primary evidence and inference.

## Quality gates
Run typecheck, tests, 1,000-case benchmark, production build and browser smoke. Check per-category failures rather than hiding them in aggregate retrieval metrics. Browser smoke is a fixture-based Chromium check, not full cross-browser or authenticated production validation. Expand separately to Firefox, WebKit, mobile, keyboard accessibility, offline persistence, and real account flows. Do not promote before review and successful checks.
