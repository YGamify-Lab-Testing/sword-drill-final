import { THEMATIC_CROSS_REFS } from "../../../data/thematicCrossRefs";
import { TOPICAL_CHAINS } from "../../../data/topicalChains";
import { ANCHOR_RECORDS } from "../data/anchors";
import { APP_RECORDS } from "./commands";
import { GraphEdge, KnowledgeRecord, CrossReferenceRepository } from "../types";
import { tokens } from "../engine/normalize";
const provenance = {
  sourceId: "sword-drill-curated-topics",
  sourceVersion: "repository-2026-10-21",
  path: "src/data/thematicCrossRefs.js",
  license:
    "Existing application editorial collection; source text is not scripture",
  reviewStatus: "editorial" as const,
};
export const TOPICS: KnowledgeRecord[] = [
  ...ANCHOR_RECORDS,
  ...Object.entries(
    THEMATIC_CROSS_REFS as Record<
      string,
      { description: string; verses: string[] }
    >,
  ).map(([topic, record]) => ({
    id: `topic:${topic}`,
    type: "topic" as const,
    title: topic.replace(/-/g, " "),
    text: record.description,
    keywords: tokens(topic),
    references: record.verses,
    topicIds: [topic],
    entityIds: [],
    interpretationLabel:
      "Existing Sword Drill editorial topic association; not a doctrinal conclusion or proof",
    provenance,
  })),
  ...Object.entries(
    TOPICAL_CHAINS as Record<
      string,
      { title: string; description: string; verses: { ref: string }[] }
    >,
  ).map(([topic, record]) => ({
    id: `chain:${topic}`,
    type: "study" as const,
    title: record.title,
    text: record.description,
    keywords: tokens(record.title),
    references: record.verses.map((v) => v.ref),
    topicIds: [topic],
    entityIds: [],
    interpretationLabel: "Existing Sword Drill study-chain organization",
    provenance: { ...provenance, path: "src/data/topicalChains.js" },
  })),
];
export const KNOWLEDGE = [...TOPICS, ...APP_RECORDS];
export function makeGraph(
  records: KnowledgeRecord[],
): CrossReferenceRepository & { edges: GraphEdge[] } {
  const byId = new Map(records.map((r) => [r.id, r])),
    edges: GraphEdge[] = [];
  for (const r of records)
    for (const ref of r.references) {
      const id = `reference:${ref}`;
      if (!byId.has(id))
        byId.set(id, {
          ...r,
          id,
          type: "topic",
          title: ref,
          text: "Editorially related passage",
          references: [ref],
        });
      edges.push({
        from: r.id,
        to: id,
        relation: "cross_references",
        provenance: r.provenance,
        explicit: false,
      });
    }
  return {
    edges,
    traverse(ids, depth = 1, limit = 12) {
      const visited = new Set(ids),
        result: KnowledgeRecord[] = [];
      let frontier = ids;
      for (
        let d = 0;
        d < Math.min(depth, 2) && result.length < Math.min(limit, 24);
        d++
      ) {
        const next: string[] = [];
        for (const edge of edges)
          if (frontier.includes(edge.from) && !visited.has(edge.to)) {
            visited.add(edge.to);
            const record = byId.get(edge.to);
            if (record) {
              result.push(record);
              next.push(record.id);
            }
            if (result.length >= Math.min(limit, 24)) break;
          }
        frontier = next;
      }
      return result;
    },
  };
}
export const STUDY_DIAGNOSTICS = [
  "Course lessons are not blanket-indexed as factual evidence: lesson provenance/review is required. Existing reviewed topic chains are available.",
  "A local sentence-embedding model is not installed. BM25+, fuzzy matching, synonyms and reference lookup remain available.",
  "Original-language occurrence alignment and detailed morphology are not inferred from dictionary glosses.",
];
