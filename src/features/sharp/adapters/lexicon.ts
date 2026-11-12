import { KnowledgeRecord, LexiconRepository } from "../types";
import { tokens } from "../engine/normalize";
export function makeLexicon(
  greek: Record<string, any>,
  hebrew: Record<string, any>,
): LexiconRepository {
  const records: KnowledgeRecord[] = Object.entries({
    ...greek,
    ...hebrew,
  }).map(([strong, r]) => ({
    id: `lexicon:${strong}`,
    type: "lexicon",
    title: `${strong} ${r.lemma || ""} ${r.translit || r.xlit || ""}`,
    text: String(r.strongs_def || r.kjv_def || "Definition unavailable").trim(),
    keywords: [
      strong,
      r.lemma || "",
      r.translit || r.xlit || "",
      r.kjv_def || "",
    ],
    references: [],
    topicIds: [],
    entityIds: [],
    provenance: {
      sourceId: "Open Scriptures Strong’s dictionaries",
      sourceVersion: strong.startsWith("G") ? "2009" : "2010",
      path: `src/data/strongs-master/strongs-master/${strong.startsWith("G") ? "greek/strongs-greek-dictionary.js" : "hebrew/strongs-hebrew-dictionary.js"}`,
      license:
        "CC-BY-SA; Open Scriptures, derived from Strong’s. Preserve attribution and share-alike for these entries.",
      reviewStatus: "source-transcription",
    },
  }));
  return {
    available: true,
    search(query) {
      const strong = /\b([GH])0*(\d{1,5})\b/i.exec(query);
      if (strong)
        return records.filter(
          (r) =>
            r.id === `lexicon:${strong[1].toUpperCase()}${Number(strong[2])}`,
        );
      const lower = query.toLowerCase();
      const special = /elohim/.test(lower)
        ? "H430"
        : /logos|greek.*\bword\b|\bword\b.*greek/.test(lower)
          ? "G3056"
          : null;
      if (special) return records.filter((r) => r.id === `lexicon:${special}`);
      const term = tokens(query)
        .filter(
          (t) =>
            ![
              "greek",
              "hebrew",
              "original",
              "language",
              "definition",
              "meaning",
              "word",
              "strongs",
              "study",
              "lookup",
            ].includes(t),
        )
        .at(-1);
      if (!term) return [];
      return records
        .filter(
          (r) =>
            r.title.toLowerCase().includes(term) ||
            r.keywords.some((k) =>
              k.toLowerCase().split(/[,; ]/).includes(term),
            ),
        )
        .slice(0, 5);
    },
  };
}
export const missingLexicon: LexiconRepository = {
  available: false,
  search: () => [],
};
