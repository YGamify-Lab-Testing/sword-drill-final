# Knowledge records and source review

Types are defined in `src/features/sharp/types/index.ts`. A knowledge record requires stable `id`, `type`, `title`, `text`, `keywords`, `references`, `topicIds`, `entityIds` and `provenance`. Provenance includes `sourceId`, `sourceVersion`, repository `path`, `license` and `reviewStatus`. Interpretations additionally need an explicit label; their associations are not scripture facts.

Example (editorial aid, not a Bible quotation):

```json
{
  "id": "topic:example",
  "type": "topic",
  "title": "A reviewed study topic",
  "text": "An attributed summary supported by the listed passages.",
  "keywords": ["example"],
  "references": ["John 1:1"],
  "topicIds": ["example"],
  "entityIds": [],
  "provenance": {
    "sourceId": "named-review-collection",
    "sourceVersion": "1.0.0",
    "path": "path/to/source",
    "license": "Verified permission",
    "reviewStatus": "editorial"
  }
}
```

Scripture adds canonical `book`, numeric `chapter`/`verse`, `reference`, and `translation`. Its text must come unchanged from the installed repository and pass exact text/identity validation. Never paste new scripture into topic records. Current Bible source files are existing `public/bibles/{kjv,asv,web,ylt}.json` at baseline commit `5e3f7ca2a5e9108cc648970156ad10a3731f6771`. `makeBible` checks registered edition identity, public-domain metadata, corpus shape and verse boundaries. The registry is an allowlist, not a general rights determination; KJV territorial rights require care outside public-domain jurisdictions.

Current source classes:

| Source                                     | Treatment                                                                                                       |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| Existing KJV, ASV, WEB, YLT files          | Exact scripture, public-domain metadata retained; explicit edition selection                                    |
| `anchors.ts`                               | Original reviewed textual summaries, not verbatim scripture or independent historical scholarship               |
| `thematicCrossRefs.js`, `topicalChains.js` | Existing application editorial associations; graph edges are labeled non-explicit                               |
| Audited `commands.ts`                      | Application facts tied to actual routes and authorization                                                       |
| Open Scriptures Greek/Hebrew dictionaries  | Original lemma/gloss/transliteration, 2009/2010 Open Scriptures attribution, CC-BY-SA; source headers preserved |

Claims contain `text`, `sourceIds`, `claimType` and `supportStrength`; validation removes claims with missing evidence. Graph edges retain provenance and an explicit/editorial flag. Traversal is bounded to two levels and 24 records. Dictionary glosses cannot establish morphology, occurrence alignment or every context-specific sense.

To extend: establish redistribution rights and access restrictions; add versioned provenance; validate real references against each edition; review factual versus interpretive wording; add independent benchmark questions and negative cases; bump relevant index versions; measure pack size and browser performance. Courses, disputed historical assertions, opposing theological positions, unlockable corpora and models require their own reviewed adapters and data. Missing prerequisites are reported rather than populated with invented content.
