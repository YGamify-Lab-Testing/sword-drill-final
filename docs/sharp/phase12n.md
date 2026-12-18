# Phase 12N — Integrated biblical research dossiers

Phase 12N builds on 12G–12M. The eight-stage roadmap was defined here because no prior detailed 12N roadmap was located.

1. **12N.1:** exact dossier catalog and routing (12 dossiers; five existing methods).
2. **12N.2:** bounded research planning and decomposition into 35 existing study sections.
3. **12N.3:** citation ledger from actual existing modules, with exact range and edition validation.
4. **12N.4:** scoped editorial synthesis; no synthesized claim for a single section, comparison or incomplete dossier.
5. **12N.5:** comparison of section evidence, shared verse deduplication and fail-closed missing-context guards.
6. **12N.6:** explicit conversation-local follow-ups, edition isolation, initialization/reset cleanup and unrelated-question cleanup.
7. **12N.7:** reproducible research report with selected-edition citations, section membership and scope; existing chat copy/research notes remain available.
8. **12N.8:** integrated benchmark, route preservation and new live-edition build gate.

Commands: `Research dossier <ID/title>`, `Research plan <ID/title>`, `Research evidence <ID>; <domain:record-id>`, `Research compare <ID>; <domain:record-id>; <domain:record-id>`, `Research report <ID>`, `Research next`, `Research previous`, `Research summary`. The Knowledge Graph lab makes these available without memorizing command syntax.

A plan names questions without claiming evidence was retrieved. Existing theological, hermeneutic, semantic, discourse and intertext engines run on the selected edition. Every exact required context must be available and validated; returned IDs must equal the independently retrieved context set. Dossiers with missing or wrong-edition evidence withhold synthesis and citations, including reports. Shared verses are counted once, not as independent corroboration. Session state is in the worker only, is not persisted or shared across editions, and clears on unrelated questions.

351/351 structural and synthetic composition checks passed locally; live KJV, ASV, WEB and YLT checks run at the preview build gate. These are editorial research dossiers, not automated open-ended theological adjudication or independent scholarly validation. Interactive browser testing is separate. No new dependency or external inference service.
