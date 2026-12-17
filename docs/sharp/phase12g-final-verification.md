# Phase 12G final verification — 2026-12-16

Verified Vercel preview: https://sword-drill-hsxh1icfn-ygamifys-projects.vercel.app (commit 848091eed2b27c1ebfc02c2e4837af372f92825d). Status READY; logged actual production parser and Bible adapter run.

- Structural audit: 200/200; 46 records.
- Each of KJV (31,102 verses), ASV (31,101), WEB (31,098), YLT (30,985): 74 unique ranges retrieved, no missing ranges, 46 record queries, 457 attached citations validated. Total 184 queries and 1,828 attached citation validations (not unique verses).
- OpenLXX checksum 5fcbaa2d640e853f773386f1b165bd2d597bfaf31b3f4360d9ba286b2be0211e; 55 source books, 29,389 source verse labels, 590,164 tokens with tags.
- Source URL audit: attempted direct retrieval of all 34 distinct prior catalog URLs; 33 opened and one ORACC page was indexed but direct retrieval did not work in the audit environment. Replaced that URL with the opened British Museum object interpretation via Google Arts & Culture; also replaced the broad Posen exile page for Assyrian deportation with the opened Ido Koch archaeological overview. The amended catalog has 35 distinct URLs (the Posen exile source remains on another record); all 35 have an opened public page in this audit. Accessibility can change; this is not a scholarly entailment audit of every statement.
- Independent human scholarly review remains outstanding.
- Browser regression: isolated QA preview commit cb8d424c5e593276a8cd53e4b4b0b42b74dd6902 was initiated to execute Playwright against a local fixture using the production worker. The initial browser launch failed because the build image lacks libnspr4.so. QA retry fc472a4396ff736ce2967ba1062f6cfd85e766e7 installs a pinned server-compatible Chromium only in temporary build storage. Do not interpret READY of the prior build as a browser pass.
- No production promotion.

Browser retry fc472a4 launched Chromium and installed KJV but failed waiting for an obsolete welcome question button. Restore application build command and isolate browser QA on a separate branch.
